const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const https = require('https');
const http = require('http');
const { spawn, execFile } = require('child_process');

let mainWindow = null;
let engineProcess = null;
let engineRunning = false;
let activeModelFile = '';
let activeEnginePort = 18081;
let activeDownloadReq = null;
let activeDownloadAbort = false;

function getModelsDir() {
  const dir = path.join(app.getPath('userData'), 'models');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function getEngineDir() {
  const dir = path.join(app.getPath('userData'), 'engine');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function findLlamaServerBinary(dir) {
  const binName = process.platform === 'win32' ? 'llama-server.exe' : 'llama-server';
  const stack = [dir];
  while (stack.length) {
    const current = stack.pop();
    let entries = [];
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch (_) {
      continue;
    }
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else if (entry.name === binName) {
        return full;
      }
    }
  }
  return null;
}

function getLanAddresses() {
  const result = [];
  const ifaces = os.networkInterfaces();
  Object.values(ifaces).forEach(list => {
    (list || []).forEach(addr => {
      if (addr.family === 'IPv4' && !addr.internal) {
        result.push(addr.address);
      }
    });
  });
  return result;
}

function listInstalledModels() {
  const dir = getModelsDir();
  try {
    return fs.readdirSync(dir)
      .filter(f => f.toLowerCase().endsWith('.gguf'))
      .map(fileName => {
        const stat = fs.statSync(path.join(dir, fileName));
        return {
          fileName,
          sizeBytes: stat.size,
          sizeGB: (stat.size / (1024 * 1024 * 1024)).toFixed(2)
        };
      });
  } catch (_) {
    return [];
  }
}

function sendProgress(payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('jgpt:progress', payload);
  }
}

function sendEngineStatus(payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('jgpt:engine-status', payload);
  }
}

function downloadFileWithRedirects(url, destPath, meta) {
  return new Promise((resolve, reject) => {
    activeDownloadAbort = false;

    function requestUrl(currentUrl, redirectCount) {
      if (redirectCount > 8) {
        reject(new Error('Terlalu banyak pengalihan URL.'));
        return;
      }
      const client = currentUrl.startsWith('https') ? https : http;
      const req = client.get(currentUrl, { headers: { 'User-Agent': 'J-GPT/3.1.0' } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          res.resume();
          const nextUrl = new URL(res.headers.location, currentUrl).toString();
          requestUrl(nextUrl, redirectCount + 1);
          return;
        }
        if (res.statusCode !== 200) {
          res.resume();
          reject(new Error(`Gagal mengunduh (HTTP ${res.statusCode}).`));
          return;
        }

        const totalBytes = Number(res.headers['content-length'] || 0);
        const tempPath = destPath + '.part';
        const out = fs.createWriteStream(tempPath);
        let downloaded = 0;
        let lastEmit = 0;

        res.on('data', (chunk) => {
          if (activeDownloadAbort) {
            req.destroy();
            out.close(() => {
              try { fs.unlinkSync(tempPath); } catch (_) {}
            });
            return;
          }
          downloaded += chunk.length;
          const now = Date.now();
          if (now - lastEmit > 200) {
            lastEmit = now;
            sendProgress({
              kind: meta.kind,
              id: meta.id,
              downloadedMB: (downloaded / (1024 * 1024)).toFixed(1),
              totalMB: totalBytes ? (totalBytes / (1024 * 1024)).toFixed(1) : '?',
              percent: totalBytes ? Math.min(99, Math.round((downloaded / totalBytes) * 100)) : 0
            });
          }
        });

        res.pipe(out);

        out.on('finish', () => {
          out.close(() => {
            if (activeDownloadAbort) {
              try { fs.unlinkSync(tempPath); } catch (_) {}
              reject(new Error('Unduhan dibatalkan oleh pengguna.'));
              return;
            }
            fs.renameSync(tempPath, destPath);
            sendProgress({
              kind: meta.kind,
              id: meta.id,
              downloadedMB: (downloaded / (1024 * 1024)).toFixed(1),
              totalMB: totalBytes ? (totalBytes / (1024 * 1024)).toFixed(1) : (downloaded / (1024 * 1024)).toFixed(1),
              percent: 100,
              done: true
            });
            resolve(destPath);
          });
        });

        out.on('error', (err) => {
          try { fs.unlinkSync(tempPath); } catch (_) {}
          reject(err);
        });
      });

      activeDownloadReq = req;
      req.on('error', (err) => {
        if (activeDownloadAbort) {
          reject(new Error('Unduhan dibatalkan oleh pengguna.'));
        } else {
          reject(err);
        }
      });
    }

    requestUrl(url, 0);
  });
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'J-GPT/3.1.0', Accept: 'application/vnd.github+json' } }, (res) => {
      let body = '';
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => {
        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode}`));
          return;
        }
        try { resolve(JSON.parse(body)); } catch (err) { reject(err); }
      });
    }).on('error', reject);
  });
}

function extractArchive(archivePath, targetDir) {
  return new Promise((resolve, reject) => {
    if (archivePath.endsWith('.zip')) {
      if (process.platform === 'win32') {
        execFile('powershell.exe', ['-NoProfile', '-Command', `Expand-Archive -Path "${archivePath}" -DestinationPath "${targetDir}" -Force`], (err) => {
          if (err) reject(err); else resolve();
        });
      } else {
        execFile('unzip', ['-o', archivePath, '-d', targetDir], (err) => {
          if (err) reject(err); else resolve();
        });
      }
    } else if (archivePath.endsWith('.tar.gz') || archivePath.endsWith('.tgz')) {
      execFile('tar', ['-xzf', archivePath, '-C', targetDir], (err) => {
        if (err) reject(err); else resolve();
      });
    } else {
      reject(new Error('Format arsip mesin tidak dikenali.'));
    }
  });
}

function stopLlamaEngine() {
  if (engineProcess) {
    try { engineProcess.kill('SIGTERM'); } catch (_) {}
    engineProcess = null;
  }
  engineRunning = false;
  activeModelFile = '';
  sendEngineStatus({ running: false, activeModelFile: '', endpoint: '' });
}

function waitForHealth(port, timeoutMs) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    function poll() {
      if (!engineProcess) {
        reject(new Error('Proses mesin lokal berhenti sebelum siap.'));
        return;
      }
      http.get(`http://127.0.0.1:${port}/health`, (res) => {
        res.resume();
        if (res.statusCode === 200) {
          resolve(true);
        } else if (Date.now() - start > timeoutMs) {
          reject(new Error('Timeout menunggu mesin AI lokal siap.'));
        } else {
          setTimeout(poll, 450);
        }
      }).on('error', () => {
        if (Date.now() - start > timeoutMs) {
          reject(new Error('Timeout menunggu mesin AI lokal siap.'));
        } else {
          setTimeout(poll, 450);
        }
      });
    }
    poll();
  });
}

function createWindow() {
  const isMac = process.platform === 'darwin';
  const isWin = process.platform === 'win32';

  mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 820,
    minHeight: 620,
    title: 'J-GPT v3.1.0 | Liquid Glass AI Offline',
    icon: path.join(__dirname, 'build', isWin ? 'icon.ico' : 'icon.png'),
    backgroundColor: isMac ? '#00000000' : '#06132b',
    vibrancy: isMac ? 'under-window' : undefined,
    visualEffectState: isMac ? 'active' : undefined,
    backgroundMaterial: isWin ? 'acrylic' : undefined,
    titleBarStyle: isMac ? 'hiddenInset' : 'default',
    trafficLightPosition: isMac ? { x: 18, y: 18 } : undefined,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'app.html'));

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });
}

function registerIpcHandlers() {
  ipcMain.handle('jgpt:runtime-info', () => {
    const engineDir = getEngineDir();
    const binPath = findLlamaServerBinary(engineDir);
    return {
      appVersion: app.getVersion(),
      platform: process.platform,
      arch: process.arch,
      modelsDir: getModelsDir(),
      engineInstalled: Boolean(binPath),
      engineRunning,
      activeModelFile,
      endpoint: engineRunning ? `http://127.0.0.1:${activeEnginePort}/v1` : '',
      lanIps: getLanAddresses(),
      installedModels: listInstalledModels()
    };
  });

  ipcMain.handle('jgpt:list-models', () => listInstalledModels());

  ipcMain.handle('jgpt:open-models-folder', () => shell.openPath(getModelsDir()));

  ipcMain.handle('jgpt:import-gguf', async () => {
    const picked = await dialog.showOpenDialog(mainWindow, {
      title: 'Pilih Berkas Model AI (.gguf)',
      properties: ['openFile'],
      filters: [{ name: 'Model GGUF', extensions: ['gguf'] }]
    });
    if (picked.canceled || !picked.filePaths.length) return { ok: false, canceled: true };
    const src = picked.filePaths[0];
    const baseName = path.basename(src);
    const dest = path.join(getModelsDir(), baseName);
    if (src !== dest) {
      fs.copyFileSync(src, dest);
    }
    return { ok: true, fileName: baseName, installedModels: listInstalledModels() };
  });

  ipcMain.handle('jgpt:download-model', async (_, { id, fileName, url }) => {
    const safeName = path.basename(fileName);
    const dest = path.join(getModelsDir(), safeName);
    try {
      await downloadFileWithRedirects(url, dest, { kind: 'model', id });
      return { ok: true, fileName: safeName, installedModels: listInstalledModels() };
    } catch (err) {
      return { ok: false, error: err.message };
    } finally {
      activeDownloadReq = null;
    }
  });

  ipcMain.handle('jgpt:cancel-download', () => {
    activeDownloadAbort = true;
    if (activeDownloadReq) {
      try { activeDownloadReq.destroy(); } catch (_) {}
      activeDownloadReq = null;
    }
    return { ok: true };
  });

  ipcMain.handle('jgpt:delete-model', (_, fileName) => {
    const safeName = path.basename(fileName);
    if (activeModelFile === safeName) stopLlamaEngine();
    const target = path.join(getModelsDir(), safeName);
    try {
      if (fs.existsSync(target)) fs.unlinkSync(target);
      return { ok: true, installedModels: listInstalledModels() };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('jgpt:install-engine', async () => {
    try {
      const release = await fetchJson('https://api.github.com/repos/ggml-org/llama.cpp/releases/latest');
      const assets = Array.isArray(release.assets) ? release.assets : [];
      let matcher = null;
      if (process.platform === 'darwin' && process.arch === 'arm64') {
        matcher = (n) => /bin-macos-arm64\.(zip|tar\.gz)$/i.test(n);
      } else if (process.platform === 'darwin') {
        matcher = (n) => /bin-macos-x64\.(zip|tar\.gz)$/i.test(n);
      } else if (process.platform === 'win32') {
        matcher = (n) => /bin-win-(vulkan|avx2|cpu)-x64\.zip$/i.test(n);
      } else {
        matcher = (n) => /bin-ubuntu-x64\.(zip|tar\.gz)$/i.test(n);
      }

      const asset = assets.find(a => matcher(a.name));
      if (!asset) {
        return { ok: false, error: 'Paket binary llama.cpp tidak ditemukan untuk arsitektur ini.' };
      }

      const engineDir = getEngineDir();
      const archivePath = path.join(engineDir, asset.name);
      await downloadFileWithRedirects(asset.browser_download_url, archivePath, { kind: 'engine', id: 'llama-cpp' });
      await extractArchive(archivePath, engineDir);
      try { fs.unlinkSync(archivePath); } catch (_) {}

      const binPath = findLlamaServerBinary(engineDir);
      if (!binPath) {
        return { ok: false, error: 'Binary llama-server tidak ditemukan setelah ekstraksi.' };
      }
      if (process.platform !== 'win32') {
        fs.chmodSync(binPath, 0o755);
      }
      return { ok: true, binPath };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('jgpt:start-engine', async (_, { fileName, allowLan }) => {
    const safeName = path.basename(fileName);
    const modelPath = path.join(getModelsDir(), safeName);
    if (!fs.existsSync(modelPath)) {
      return { ok: false, error: 'Berkas model .gguf tidak ditemukan.' };
    }

    const binPath = findLlamaServerBinary(getEngineDir());
    if (!binPath) {
      return { ok: false, error: 'Mesin lokal llama.cpp belum dipasang. Klik "Pasang Mesin Offline" terlebih dahulu.' };
    }

    stopLlamaEngine();

    const host = allowLan ? '0.0.0.0' : '127.0.0.1';
    const args = [
      '-m', modelPath,
      '--host', host,
      '--port', String(activeEnginePort),
      '-c', '4096',
      '-ngl', '99'
    ];

    try {
      engineProcess = spawn(binPath, args, {
        cwd: path.dirname(binPath),
        stdio: 'ignore'
      });

      engineProcess.on('exit', () => {
        engineProcess = null;
        engineRunning = false;
        activeModelFile = '';
        sendEngineStatus({ running: false, activeModelFile: '', endpoint: '' });
      });

      await waitForHealth(activeEnginePort, 25000);
      engineRunning = true;
      activeModelFile = safeName;
      const endpoint = `http://127.0.0.1:${activeEnginePort}/v1`;
      sendEngineStatus({ running: true, activeModelFile: safeName, endpoint, lanIps: allowLan ? getLanAddresses() : [] });
      return { ok: true, endpoint, activeModelFile: safeName, lanIps: allowLan ? getLanAddresses() : [] };
    } catch (err) {
      stopLlamaEngine();
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('jgpt:stop-engine', () => {
    stopLlamaEngine();
    return { ok: true };
  });
}

app.whenReady().then(() => {
  registerIpcHandlers();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', () => {
  stopLlamaEngine();
});

app.on('window-all-closed', () => {
  stopLlamaEngine();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
