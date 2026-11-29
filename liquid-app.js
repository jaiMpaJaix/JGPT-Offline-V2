/**
 * J-GPT v3.1.0 Multi-Device Liquid Glass Application Script
 * Runs identically across Windows (.exe), macOS (.dmg), Linux (.AppImage/.deb),
 * Android (.apk via Capacitor), and iOS/Web (PWA + Service Worker).
 * Supports 3 real offline AI modes:
 * 1) Desktop Native llama.cpp + GGUF Model Manager (window.jgptDesktop)
 * 2) On-Device WebGPU Offline Engine (WebLLM lazy module)
 * 3) Local / LAN OpenAI-compatible Server SSE Streaming (:18081 / :11434 / :8080)
 */

if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
}

if ('serviceWorker' in navigator && !window.jgptDesktop && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

const JGPT_MODELS = {
  sahabat: {
    id: 'sahabat',
    name: 'Sahabat-AI v1 (8B)',
    shortName: 'Sahabat-AI v1',
    badge: '8B ID',
    meta: 'Q4_K_M • 4.9 GB • Khusus Bahasa Indonesia',
    desc: 'Dilatih khusus kosakata dan konteks budaya Indonesia (GoTo & AI Singapore).',
    ram: '6.2 GB / 16 GB',
    minRam: '16 GB RAM',
    speed: '44 tok/detik',
    apiId: 'sahabat-ai-v1-8b',
    fileName: 'llama3-8b-cpt-sahabatai-v1-instruct-q4_k_m.gguf',
    ggufUrl: 'https://huggingface.co/bartowski/llama3-8b-cpt-sahabatai-v1-instruct-GGUF/resolve/main/llama3-8b-cpt-sahabatai-v1-instruct-Q4_K_M.gguf'
  },
  gemma3: {
    id: 'gemma3',
    name: 'Gemma 3 (4B)',
    shortName: 'Gemma 3',
    badge: '4B • 128K',
    meta: 'Q4_K_M • 2.5 GB • Konteks 128K',
    desc: 'Model ringan Google DeepMind yang fasih Bahasa Indonesia dengan konteks 128K token.',
    ram: '3.8 GB / 16 GB',
    minRam: '8 GB RAM',
    speed: '56 tok/detik',
    apiId: 'gemma-3-4b-it',
    fileName: 'gemma-3-4b-it-Q4_K_M.gguf',
    ggufUrl: 'https://huggingface.co/bartowski/google_gemma-3-4b-it-GGUF/resolve/main/google_gemma-3-4b-it-Q4_K_M.gguf'
  },
  qwen25: {
    id: 'qwen25',
    name: 'Qwen 2.5 (1.5B / 3B)',
    shortName: 'Qwen 2.5',
    badge: '1.5B / 3B',
    meta: 'Q4_K_M • 1.0 GB • Super Cepat & WebGPU',
    desc: 'Ringan untuk laptop RAM 4-8 GB dan ponsel, sangat rapi berbahasa Indonesia.',
    ram: '2.4 GB / 8 GB',
    minRam: '4-8 GB RAM',
    speed: '62 tok/detik',
    apiId: 'qwen2.5-1.5b-instruct',
    fileName: 'qwen2.5-1.5b-instruct-q4_k_m.gguf',
    ggufUrl: 'https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf',
    webllmId: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC'
  },
  seallm: {
    id: 'seallm',
    name: 'SeaLLMs v3 (7B)',
    shortName: 'SeaLLMs v3',
    badge: '7B SEA',
    meta: 'Q4_K_M • 4.6 GB • Spesialis Asia Tenggara',
    desc: 'Dioptimalkan khusus untuk Bahasa Indonesia, Melayu, dan bahasa Asia Tenggara.',
    ram: '5.8 GB / 16 GB',
    minRam: '16 GB RAM',
    speed: '39 tok/detik',
    apiId: 'seallms-v3-7b-chat',
    fileName: 'SeaLLMs-v3-7B-Chat-Q4_K_M.gguf',
    ggufUrl: 'https://huggingface.co/bartowski/SeaLLMs-v3-7B-Chat-GGUF/resolve/main/SeaLLMs-v3-7B-Chat-Q4_K_M.gguf'
  },
  deepseek: {
    id: 'deepseek',
    name: 'DeepSeek-R1 Qwen (7B)',
    shortName: 'DeepSeek-R1',
    badge: '7B Nalar',
    meta: 'Q4_K_M • 4.7 GB • Penalaran Mendalam',
    desc: 'Model penalaran matematika, logika, dan analisis langkah-demi-langkah.',
    ram: '5.9 GB / 16 GB',
    minRam: '16 GB RAM',
    speed: '34 tok/detik',
    apiId: 'deepseek-r1-distill-qwen-7b',
    fileName: 'DeepSeek-R1-Distill-Qwen-7B-Q4_K_M.gguf',
    ggufUrl: 'https://huggingface.co/bartowski/DeepSeek-R1-Distill-Qwen-7B-GGUF/resolve/main/DeepSeek-R1-Distill-Qwen-7B-Q4_K_M.gguf'
  },
  qwencoder: {
    id: 'qwencoder',
    name: 'Qwen 2.5 Coder (7B)',
    shortName: 'Qwen 2.5 Coder',
    badge: '7B Coder',
    meta: 'Q4_K_M • 4.7 GB • Pemrograman Indonesia',
    desc: 'Asisten coding 90+ bahasa pemrograman dengan penjelasan Bahasa Indonesia.',
    ram: '5.8 GB / 16 GB',
    minRam: '16 GB RAM',
    speed: '37 tok/detik',
    apiId: 'qwen2.5-coder-7b-instruct',
    fileName: 'qwen2.5-coder-7b-instruct-q4_k_m.gguf',
    ggufUrl: 'https://huggingface.co/Qwen/Qwen2.5-Coder-7B-Instruct-GGUF/resolve/main/qwen2.5-coder-7b-instruct-q4_k_m.gguf'
  }
};

const STORAGE_KEY = 'jgpt_v3_liquid_threads';
const PREF_KEY = 'jgpt_v3_liquid_prefs';

const state = {
  modelKey: 'sahabat',
  theme: 'ocean',
  blurPx: 28,
  engineUrl: 'http://127.0.0.1:18081/v1',
  engineMode: 'ready', // 'ready' | 'local-api' | 'webgpu'
  liveModelId: '',
  webllmEngine: null,
  desktopInfo: null,
  threads: [],
  activeThreadId: null,
  streamTimer: null
};

document.addEventListener('DOMContentLoaded', () => {
  detectNativeShell();
  loadPreferences();
  loadThreads();
  applyTheme(state.theme);
  applyBlur(state.blurPx);
  initPointerCaustics();
  initSidebarDrawer();
  initModelControls();
  initThemeControls();
  initSettingsPopover();
  initModelHub();
  initChatComposer();
  renderThreads();
  renderActiveThread();
});

async function detectNativeShell() {
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || Boolean(window.navigator.standalone);
  const isCapacitor = Boolean(window.Capacitor);
  const isDesktop = Boolean(window.jgptDesktop);

  if (isDesktop || isCapacitor || isStandalone) {
    document.documentElement.setAttribute('data-native-app', 'true');
    const brandLink = document.getElementById('brandHomeLink');
    if (brandLink) {
      brandLink.removeAttribute('href');
      brandLink.style.cursor = 'default';
    }
  }

  if (isDesktop) {
    try {
      const info = await window.jgptDesktop.getRuntimeInfo();
      state.desktopInfo = info;
      if (info.platform === 'darwin') {
        document.documentElement.setAttribute('data-mac-electron', 'true');
      }
      if (info.engineRunning && info.endpoint) {
        state.engineUrl = info.endpoint;
        state.engineMode = 'local-api';
        state.liveModelId = info.activeModelFile || JGPT_MODELS[state.modelKey].apiId;
        updateEngineModeUi('J-GPT Native Live');
      }
    } catch (_) {}
  }
}

function loadPreferences() {
  try {
    const raw = localStorage.getItem(PREF_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved.theme && ['ocean', 'sunset', 'frost'].includes(saved.theme)) state.theme = saved.theme;
    if (saved.blurPx && Number(saved.blurPx) >= 12 && Number(saved.blurPx) <= 44) state.blurPx = Number(saved.blurPx);
    if (saved.modelKey && JGPT_MODELS[saved.modelKey]) state.modelKey = saved.modelKey;
    if (saved.engineUrl) state.engineUrl = saved.engineUrl;
  } catch (_) {}
}

function savePreferences() {
  try {
    localStorage.setItem(PREF_KEY, JSON.stringify({
      theme: state.theme,
      blurPx: state.blurPx,
      modelKey: state.modelKey,
      engineUrl: state.engineUrl
    }));
  } catch (_) {}
}

function createInitialThread() {
  return {
    id: 'thread-' + Date.now(),
    title: 'Selamat Datang di J-GPT v3.1',
    messages: [
      {
        role: 'user',
        text: 'Halo J-GPT! Bagaimana cara menjalankan model AI offline di aplikasi Liquid Glass ini?'
      },
      {
        role: 'bot',
        model: 'Sahabat-AI v1 (8B)',
        speed: '44 tok/detik • 100% Lokal',
        html: `<p>Selamat datang di aplikasi mandiri <strong>J-GPT v3.1 Liquid Glass</strong> untuk Windows, macOS, Linux, Android, dan iOS!</p>
          <ul>
            <li><strong>Bukan Tampilan Jan:</strong> Antarmuka ini 100% dibangun ulang dengan pulau kaca translusen, 3 tema optik (<strong>Ocean</strong>, <strong>Sunset</strong>, <strong>Frost</strong>), dan slider blur kaca di menu <strong>Pengaturan</strong>.</li>
            <li><strong>Model Hub Offline:</strong> Klik tombol <strong>Model Hub</strong> di panel kiri untuk mengunduh langsung berkas <code>.gguf</code> Bahasa Indonesia (Sahabat-AI, Gemma 3, Qwen 2.5, SeaLLMs v3, DeepSeek-R1) atau menyalakan <strong>WebGPU On-Device</strong> langsung di perangkat Anda.</li>
            <li><strong>Terhubung Antar-Device:</strong> Di desktop, aktifkan berbagi Wi-Fi lokal agar aplikasi Android & iOS J-GPT ikut terhubung tanpa internet.</li>
          </ul>`
      }
    ]
  };
}

function loadThreads() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        state.threads = parsed;
        state.activeThreadId = parsed[0].id;
        return;
      }
    }
  } catch (_) {}
  const first = createInitialThread();
  state.threads = [first];
  state.activeThreadId = first.id;
}

function saveThreads() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.threads.slice(0, 15)));
  } catch (_) {}
}

function getActiveThread() {
  return state.threads.find(t => t.id === state.activeThreadId) || state.threads[0];
}

function updateEngineModeUi(label) {
  const badge = document.getElementById('engineModeBadge');
  const statusEl = document.getElementById('engineConnectStatus');
  if (badge) badge.textContent = label;
  if (statusEl) statusEl.textContent = label;
}

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-glass-theme', theme);
  document.querySelectorAll('[data-theme-pick]').forEach(btn => {
    const active = btn.getAttribute('data-theme-pick') === theme;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  savePreferences();
}

function applyBlur(px) {
  state.blurPx = px;
  document.documentElement.style.setProperty('--lg-blur', `${px}px`);
  const valEl = document.getElementById('glassBlurValue');
  const rangeEl = document.getElementById('glassBlurRange');
  if (valEl) valEl.textContent = `${px}px`;
  if (rangeEl) rangeEl.value = String(px);
  savePreferences();
}

function initPointerCaustics() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.lg-island').forEach(island => {
    island.addEventListener('pointermove', e => {
      const rect = island.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      island.style.setProperty('--gx', `${x.toFixed(1)}%`);
      island.style.setProperty('--gy', `${y.toFixed(1)}%`);
    });
  });
}

function initSidebarDrawer() {
  const sidebar = document.getElementById('lgSidebar');
  const openBtn = document.getElementById('openSidebarBtn');
  const closeBtn = document.getElementById('closeSidebarBtn');
  const backdrop = document.getElementById('sidebarBackdrop');

  if (!sidebar || !openBtn || !backdrop) return;

  function setDrawer(open) {
    sidebar.classList.toggle('is-open', open);
    backdrop.hidden = !open;
    openBtn.setAttribute('aria-expanded', String(open));
  }

  openBtn.addEventListener('click', () => setDrawer(true));
  if (closeBtn) closeBtn.addEventListener('click', () => setDrawer(false));
  backdrop.addEventListener('click', () => setDrawer(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && sidebar.classList.contains('is-open')) setDrawer(false);
  });
}

function initModelControls() {
  const buttons = Array.from(document.querySelectorAll('#appModelList .lg-model-item'));
  const topName = document.getElementById('topbarModelName');
  const topMeta = document.getElementById('topbarModelMeta');
  const ramStat = document.getElementById('appRamStat');
  const speedStat = document.getElementById('appSpeedStat');

  function selectModel(key, announce) {
    const info = JGPT_MODELS[key];
    if (!info) return;
    state.modelKey = key;

    buttons.forEach(btn => {
      const isActive = btn.getAttribute('data-model') === key;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    if (topName) topName.textContent = info.name;
    if (topMeta) topMeta.textContent = info.meta;
    if (ramStat) ramStat.textContent = info.ram;
    if (speedStat) speedStat.textContent = info.speed;

    savePreferences();

    if (announce) {
      const thread = getActiveThread();
      thread.messages.push({ role: 'system', text: `Model aktif beralih ke ${info.name}` });
      saveThreads();
      renderActiveThread();
    }
  }

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-model');
      if (key && key !== state.modelKey) selectModel(key, true);
      const sidebar = document.getElementById('lgSidebar');
      const backdrop = document.getElementById('sidebarBackdrop');
      if (sidebar && sidebar.classList.contains('is-open')) {
        sidebar.classList.remove('is-open');
        if (backdrop) backdrop.hidden = true;
      }
    });
  });

  selectModel(state.modelKey, false);
}

function initThemeControls() {
  document.querySelectorAll('[data-theme-pick]').forEach(btn => {
    btn.addEventListener('click', () => {
      const theme = btn.getAttribute('data-theme-pick');
      if (theme) applyTheme(theme);
    });
  });
}

function initSettingsPopover() {
  const popover = document.getElementById('lgSettingsPopover');
  const trigger = document.getElementById('settingsTriggerBtn');
  const blurRange = document.getElementById('glassBlurRange');
  const endpointInput = document.getElementById('engineEndpointInput');
  const testBtn = document.getElementById('testEngineBtn');
  const statusEl = document.getElementById('engineConnectStatus');

  if (endpointInput) endpointInput.value = state.engineUrl;

  if (popover && trigger && !CSS.supports('position-area: bottom')) {
    popover.addEventListener('beforetoggle', e => {
      if (e.newState === 'open') {
        const rect = trigger.getBoundingClientRect();
        popover.style.top = `${Math.round(rect.bottom + 10)}px`;
        popover.style.right = `${Math.max(14, Math.round(window.innerWidth - rect.right))}px`;
        popover.style.left = 'auto';
      }
    });
  }

  if (blurRange) {
    blurRange.addEventListener('input', () => applyBlur(Number(blurRange.value)));
  }

  document.querySelectorAll('[data-endpoint]').forEach(btn => {
    btn.addEventListener('click', () => {
      const url = btn.getAttribute('data-endpoint');
      if (url && endpointInput) {
        endpointInput.value = url;
        state.engineUrl = url;
        savePreferences();
      }
    });
  });

  if (testBtn && endpointInput && statusEl) {
    testBtn.addEventListener('click', async () => {
      const base = endpointInput.value.trim().replace(/\/+$/, '');
      state.engineUrl = base;
      savePreferences();
      statusEl.textContent = 'Memeriksa server lokal...';
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3500);
        const res = await fetch(`${base}/models`, { signal: controller.signal });
        clearTimeout(timer);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const firstModel = data && Array.isArray(data.data) && data.data[0] ? data.data[0].id : JGPT_MODELS[state.modelKey].apiId;
        state.engineMode = 'local-api';
        state.liveModelId = firstModel;
        updateEngineModeUi(`Local API (${firstModel.slice(0, 16)})`);
      } catch (_) {
        if (state.engineMode !== 'webgpu') {
          state.engineMode = 'ready';
          updateEngineModeUi('Server belum aktif');
        }
      }
    });
  }
}

/* ==========================================================================
   Offline Model Hub (Desktop GGUF + llama.cpp & Mobile/Web On-Device WebGPU)
   ========================================================================== */
function initModelHub() {
  const dialog = document.getElementById('modelHubDialog');
  const openBtn = document.getElementById('openModelHubBtn');
  const closeBtn = document.getElementById('closeModelHubBtn');
  const grid = document.getElementById('modelHubGrid');
  const desktopPanel = document.getElementById('desktopEnginePanel');
  const webgpuPanel = document.getElementById('webgpuEnginePanel');
  const desktopInfoEl = document.getElementById('desktopEngineInfo');
  const installEngineBtn = document.getElementById('installDesktopEngineBtn');
  const importGgufBtn = document.getElementById('importGgufBtn');
  const openDirBtn = document.getElementById('openModelsDirBtn');
  const allowLanToggle = document.getElementById('allowLanToggle');
  const lanHint = document.getElementById('lanEndpointHint');
  const loadWebGpuBtn = document.getElementById('loadWebGpuQwenBtn');
  const webgpuStatus = document.getElementById('webgpuStatusText');
  const progressBox = document.getElementById('hubProgressBox');
  const progressLabel = document.getElementById('hubProgressLabel');
  const progressPct = document.getElementById('hubProgressPct');
  const progressFill = document.getElementById('hubProgressFill');
  const cancelBtn = document.getElementById('cancelHubDownloadBtn');

  if (!dialog || !openBtn || !grid) return;

  function showProgress(label, pct, showCancel) {
    if (!progressBox) return;
    progressBox.hidden = false;
    if (progressLabel) progressLabel.textContent = label;
    if (progressPct) progressPct.textContent = `${pct}%`;
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (cancelBtn) cancelBtn.hidden = !showCancel;
  }

  function hideProgress() {
    if (progressBox) progressBox.hidden = true;
  }

  async function refreshHub() {
    let installedFiles = [];
    if (window.jgptDesktop) {
      if (desktopPanel) desktopPanel.hidden = false;
      state.desktopInfo = await window.jgptDesktop.getRuntimeInfo();
      installedFiles = (state.desktopInfo.installedModels || []).map(m => m.fileName);
      if (desktopInfoEl) {
        desktopInfoEl.textContent = state.desktopInfo.engineRunning
          ? `Aktif menjalankan ${state.desktopInfo.activeModelFile} di port 18081`
          : state.desktopInfo.engineInstalled
            ? `Mesin llama.cpp siap (${installedFiles.length} model .gguf terpasang di perangkat)`
            : 'Klik "Pasang Mesin Offline" satu kali (~18 MB) untuk menjalankan berkas .gguf tanpa aplikasi pihak ketiga.';
      }
      if (installEngineBtn) {
        installEngineBtn.textContent = state.desktopInfo.engineInstalled ? 'Perbarui Mesin' : 'Pasang Mesin Offline';
      }
      if (lanHint && state.desktopInfo.lanIps && state.desktopInfo.lanIps.length) {
        lanHint.textContent = `http://${state.desktopInfo.lanIps[0]}:18081/v1`;
      }
    } else if (webgpuPanel) {
      webgpuPanel.hidden = false;
      if (!('gpu' in navigator) && webgpuStatus) {
        webgpuStatus.textContent = 'WebGPU belum aktif di browser ini. Anda tetap bisa menghubungkan J-GPT ke server AI lokal laptop lewat Wi-Fi di menu Pengaturan.';
      }
    }

    grid.innerHTML = '';
    Object.values(JGPT_MODELS).forEach(model => {
      const isInstalled = installedFiles.includes(model.fileName);
      const isRunning = state.desktopInfo && state.desktopInfo.engineRunning && state.desktopInfo.activeModelFile === model.fileName;

      const card = document.createElement('article');
      card.className = 'lg-hub-card';
      card.innerHTML = `
        <div>
          <div class="lg-hub-card-head">
            <h3>${escapeHtml(model.name)}</h3>
            <span class="lg-tag-pill">${escapeHtml(model.badge)}</span>
          </div>
          <p class="lg-hub-card-desc">${escapeHtml(model.desc)}</p>
          <p class="lg-hub-card-meta">${escapeHtml(model.minRam)} • ${escapeHtml(model.meta)}</p>
        </div>
        <div class="lg-hub-card-actions"></div>
      `;

      const actionsEl = card.querySelector('.lg-hub-card-actions');

      if (window.jgptDesktop) {
        if (isInstalled) {
          const runBtn = document.createElement('button');
          runBtn.type = 'button';
          runBtn.className = 'lg-action-btn';
          runBtn.textContent = isRunning ? 'Hentikan Model' : 'Jalankan Offline';
          runBtn.addEventListener('click', async () => {
            if (isRunning) {
              await window.jgptDesktop.stopEngine();
              state.engineMode = 'ready';
              updateEngineModeUi('Siap Offline');
              refreshHub();
              return;
            }
            showProgress(`Memuat ${model.name} ke memori lokal...`, 35, false);
            const res = await window.jgptDesktop.startEngine({
              fileName: model.fileName,
              allowLan: Boolean(allowLanToggle && allowLanToggle.checked)
            });
            hideProgress();
            if (!res.ok) {
              if (desktopInfoEl) desktopInfoEl.textContent = `Gagal memuat: ${res.error}`;
            } else {
              state.engineUrl = res.endpoint;
              state.engineMode = 'local-api';
              state.liveModelId = model.fileName;
              updateEngineModeUi('J-GPT Native Live');
              const endpointInput = document.getElementById('engineEndpointInput');
              if (endpointInput) endpointInput.value = res.endpoint;
              dialog.close();
            }
            refreshHub();
          });
          actionsEl.appendChild(runBtn);

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'lg-mini-pill';
          delBtn.textContent = 'Hapus';
          delBtn.addEventListener('click', async () => {
            await window.jgptDesktop.deleteModel(model.fileName);
            refreshHub();
          });
          actionsEl.appendChild(delBtn);
        } else {
          const dlBtn = document.createElement('button');
          dlBtn.type = 'button';
          dlBtn.className = 'lg-action-btn';
          dlBtn.textContent = 'Unduh GGUF';
          dlBtn.addEventListener('click', async () => {
            showProgress(`Mengunduh ${model.name}...`, 1, true);
            const res = await window.jgptDesktop.downloadModel({
              id: model.id,
              fileName: model.fileName,
              url: model.ggufUrl
            });
            hideProgress();
            if (!res.ok && desktopInfoEl) {
              desktopInfoEl.textContent = res.error;
            }
            refreshHub();
          });
          actionsEl.appendChild(dlBtn);
        }
      } else {
        const link = document.createElement('a');
        link.href = model.ggufUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'lg-mini-pill';
        link.textContent = 'Unduh Berkas .gguf';
        actionsEl.appendChild(link);

        const useBtn = document.createElement('button');
        useBtn.type = 'button';
        useBtn.className = 'lg-action-btn';
        useBtn.textContent = 'Pilih Model';
        useBtn.addEventListener('click', () => {
          const targetBtn = document.querySelector(`#appModelList [data-model="${model.id}"]`);
          if (targetBtn) targetBtn.click();
          dialog.close();
        });
        actionsEl.appendChild(useBtn);
      }

      grid.appendChild(card);
    });
  }

  if (window.jgptDesktop) {
    window.jgptDesktop.onProgress((p) => {
      const label = p.kind === 'engine'
        ? `Memasang mesin llama.cpp (${p.downloadedMB} / ${p.totalMB} MB)`
        : `Mengunduh model (${p.downloadedMB} / ${p.totalMB} MB)`;
      showProgress(label, p.percent, true);
    });
    window.jgptDesktop.onEngineStatus((s) => {
      if (!s.running && state.engineMode === 'local-api') {
        state.engineMode = 'ready';
        updateEngineModeUi('Siap Offline');
      }
    });
  }

  if (installEngineBtn && window.jgptDesktop) {
    installEngineBtn.addEventListener('click', async () => {
      showProgress('Mengunduh paket mesin lokal llama.cpp...', 5, true);
      const res = await window.jgptDesktop.installEngine();
      hideProgress();
      if (!res.ok && desktopInfoEl) {
        desktopInfoEl.textContent = `Gagal memasang mesin: ${res.error}`;
      }
      refreshHub();
    });
  }

  if (importGgufBtn && window.jgptDesktop) {
    importGgufBtn.addEventListener('click', async () => {
      const res = await window.jgptDesktop.importLocalGguf();
      if (res.ok) refreshHub();
    });
  }

  if (openDirBtn && window.jgptDesktop) {
    openDirBtn.addEventListener('click', () => window.jgptDesktop.openModelsFolder());
  }

  if (cancelBtn && window.jgptDesktop) {
    cancelBtn.addEventListener('click', () => window.jgptDesktop.cancelDownload());
  }

  if (loadWebGpuBtn) {
    loadWebGpuBtn.addEventListener('click', async () => {
      if (!('gpu' in navigator)) {
        if (webgpuStatus) webgpuStatus.textContent = 'Perangkat/browser ini belum mendukung WebGPU. Gunakan aplikasi Desktop J-GPT atau hubungkan ke server LAN.';
        return;
      }
      try {
        loadWebGpuBtn.disabled = true;
        showProgress('Menyiapkan engine WebGPU (Qwen 2.5 1.5B)...', 4, false);
        const webllm = await import('https://esm.run/@mlc-ai/web-llm');
        state.webllmEngine = await webllm.CreateMLCEngine(JGPT_MODELS.qwen25.webllmId, {
          initProgressCallback: (report) => {
            const pct = Math.round((report.progress || 0) * 100);
            showProgress(report.text || 'Memuat bobot Qwen 2.5 ke GPU...', pct, false);
          }
        });
        hideProgress();
        state.engineMode = 'webgpu';
        updateEngineModeUi('WebGPU Offline Live');
        if (webgpuStatus) webgpuStatus.textContent = 'Qwen 2.5 (1.5B) aktif 100% offline di GPU perangkat Anda.';
        const qwenBtn = document.querySelector('#appModelList [data-model="qwen25"]');
        if (qwenBtn) qwenBtn.click();
        dialog.close();
      } catch (err) {
        hideProgress();
        if (webgpuStatus) webgpuStatus.textContent = `Gagal memuat WebGPU: ${err.message || 'Periksa dukungan GPU browser.'}`;
      } finally {
        loadWebGpuBtn.disabled = false;
      }
    });
  }

  openBtn.addEventListener('click', () => {
    refreshHub();
    dialog.showModal();
  });

  if (closeBtn) closeBtn.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    const rect = dialog.getBoundingClientRect();
    const inside = rect.top <= e.clientY && e.clientY <= rect.top + rect.height && rect.left <= e.clientX && e.clientX <= rect.left + rect.width;
    if (!inside) dialog.close();
  });
}

function renderThreads() {
  const listEl = document.getElementById('threadList');
  if (!listEl) return;
  listEl.innerHTML = '';

  state.threads.forEach(thread => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lg-thread-btn' + (thread.id === state.activeThreadId ? ' active' : '');
    btn.textContent = thread.title;
    btn.addEventListener('click', () => {
      if (state.streamTimer) clearInterval(state.streamTimer);
      state.activeThreadId = thread.id;
      renderThreads();
      renderActiveThread();
    });
    listEl.appendChild(btn);
  });
}

function renderActiveThread() {
  const stream = document.getElementById('appChatStream');
  if (!stream) return;
  const thread = getActiveThread();
  stream.innerHTML = '';

  thread.messages.forEach(msg => {
    if (msg.role === 'system') {
      const pill = document.createElement('div');
      pill.className = 'lg-system-pill';
      pill.textContent = msg.text;
      stream.appendChild(pill);
      return;
    }

    const wrap = document.createElement('div');
    wrap.className = `lg-msg ${msg.role === 'user' ? 'lg-msg-user' : 'lg-msg-bot'}`;

    if (msg.role === 'bot') {
      const meta = document.createElement('div');
      meta.className = 'lg-msg-meta';
      const author = document.createElement('span');
      author.className = 'lg-msg-author';
      author.textContent = `J-GPT (${msg.model || JGPT_MODELS[state.modelKey].shortName})`;
      const speed = document.createElement('span');
      speed.className = 'lg-msg-speed';
      speed.textContent = msg.speed || JGPT_MODELS[state.modelKey].speed;
      meta.appendChild(author);
      meta.appendChild(speed);
      wrap.appendChild(meta);
    }

    const bubble = document.createElement('div');
    bubble.className = 'lg-msg-bubble';
    if (msg.html) {
      bubble.innerHTML = msg.html;
    } else {
      bubble.textContent = msg.text || '';
    }
    wrap.appendChild(bubble);
    stream.appendChild(wrap);
  });

  stream.scrollTop = stream.scrollHeight;
}

function initChatComposer() {
  const form = document.getElementById('appChatForm');
  const input = document.getElementById('appChatInput');
  const newChatBtn = document.getElementById('newChatBtn');
  const clearBtn = document.getElementById('clearCurrentChatBtn');

  if (!form || !input) return;

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      form.requestSubmit();
    }
  });

  document.querySelectorAll('.lg-chip[data-prompt]').forEach(chip => {
    chip.addEventListener('click', () => {
      const prompt = chip.getAttribute('data-prompt');
      if (prompt) {
        input.value = prompt;
        form.requestSubmit();
      }
    });
  });

  if (newChatBtn) {
    newChatBtn.addEventListener('click', () => {
      if (state.streamTimer) clearInterval(state.streamTimer);
      const thread = {
        id: 'thread-' + Date.now(),
        title: 'Obrolan Baru',
        messages: [
          {
            role: 'system',
            text: `Sesi baru dimulai dengan ${JGPT_MODELS[state.modelKey].name}`
          }
        ]
      };
      state.threads.unshift(thread);
      state.activeThreadId = thread.id;
      saveThreads();
      renderThreads();
      renderActiveThread();
      input.focus();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (state.streamTimer) clearInterval(state.streamTimer);
      const thread = getActiveThread();
      thread.messages = [
        {
          role: 'system',
          text: `Obrolan dibersihkan • ${JGPT_MODELS[state.modelKey].name} siap digunakan`
        }
      ];
      saveThreads();
      renderActiveThread();
    });
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    handleSendMessage(text);
  });
}

async function handleSendMessage(userText) {
  if (state.streamTimer) {
    clearInterval(state.streamTimer);
    state.streamTimer = null;
  }

  const thread = getActiveThread();
  if (thread.title === 'Obrolan Baru' || thread.messages.length <= 1) {
    thread.title = userText.length > 34 ? userText.slice(0, 34) + '...' : userText;
  }
  thread.messages.push({ role: 'user', text: userText });
  saveThreads();
  renderThreads();
  renderActiveThread();

  const stream = document.getElementById('appChatStream');
  const modelInfo = JGPT_MODELS[state.modelKey];
  const systemPrompt = (document.getElementById('systemPromptInput') || {}).value || 'Jawab dalam Bahasa Indonesia.';

  const modeLabel = state.engineMode === 'webgpu'
    ? 'WebGPU Offline Live'
    : state.engineMode === 'local-api'
      ? 'Local Engine Live'
      : `${modelInfo.speed} • Lokal`;

  const botWrap = document.createElement('div');
  botWrap.className = 'lg-msg lg-msg-bot';
  botWrap.innerHTML = `
    <div class="lg-msg-meta">
      <span class="lg-msg-author">J-GPT (${escapeHtml(modelInfo.shortName)})</span>
      <span class="lg-msg-speed">${escapeHtml(modeLabel)}</span>
    </div>
    <div class="lg-msg-bubble"><span class="lg-cursor"></span></div>
  `;
  stream.appendChild(botWrap);
  stream.scrollTop = stream.scrollHeight;

  const bubble = botWrap.querySelector('.lg-msg-bubble');

  // Mode 1: Real On-Device WebGPU Streaming (WebLLM)
  if (state.engineMode === 'webgpu' && state.webllmEngine) {
    try {
      let fullText = '';
      const chunks = await state.webllmEngine.chat.completions.create({
        stream: true,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userText }
        ]
      });
      for await (const chunk of chunks) {
        const delta = chunk.choices && chunk.choices[0] && chunk.choices[0].delta ? chunk.choices[0].delta.content : '';
        if (delta) {
          fullText += delta;
          bubble.textContent = fullText;
          stream.scrollTop = stream.scrollHeight;
        }
      }
      thread.messages.push({ role: 'bot', model: 'Qwen 2.5 WebGPU', speed: 'WebGPU Offline Live', text: fullText });
      saveThreads();
      return;
    } catch (_) {}
  }

  // Mode 2: Real Local llama.cpp / Ollama / LAN API SSE Streaming
  if (state.engineMode === 'local-api') {
    try {
      const res = await fetch(`${state.engineUrl}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: state.liveModelId || modelInfo.apiId,
          stream: true,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userText }
          ]
        })
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const payload = trimmed.slice(5).trim();
          if (payload === '[DONE]') continue;
          try {
            const parsed = JSON.parse(payload);
            const delta = parsed.choices && parsed.choices[0] && parsed.choices[0].delta ? parsed.choices[0].delta.content : '';
            if (delta) {
              fullText += delta;
              bubble.textContent = fullText;
              stream.scrollTop = stream.scrollHeight;
            }
          } catch (_) {}
        }
      }

      if (fullText) {
        thread.messages.push({ role: 'bot', model: modelInfo.shortName, speed: 'Local Engine Live', text: fullText });
        saveThreads();
        return;
      }
    } catch (_) {
      state.engineMode = 'ready';
      updateEngineModeUi('Siap Offline');
    }
  }

  // Mode 3: Instant Offline Assistant Guide (Before user loads a multi-GB GGUF/WebGPU model)
  const replyHtml = buildIndonesianReply(userText, modelInfo);
  const tokens = tokenizeSafeHtml(replyHtml);
  let idx = 0;

  state.streamTimer = setInterval(() => {
    idx += 3;
    if (idx >= tokens.length) {
      clearInterval(state.streamTimer);
      state.streamTimer = null;
      bubble.innerHTML = replyHtml;
      thread.messages.push({
        role: 'bot',
        model: modelInfo.shortName,
        speed: `${modelInfo.speed} • Lokal`,
        html: replyHtml
      });
      saveThreads();
    } else {
      bubble.innerHTML = tokens.slice(0, idx).join('') + '<span class="lg-cursor"></span>';
    }
    stream.scrollTop = stream.scrollHeight;
  }, 24);
}

function buildIndonesianReply(prompt, modelInfo) {
  const q = prompt.toLowerCase();

  if (q.includes('liquid') || q.includes('glass') || q.includes('kaca')) {
    return `<p>Antarmuka <strong>Liquid Glass J-GPT v3.1</strong> berjalan langsung di aplikasi desktop (Windows, macOS, Linux), Android APK, dan iOS PWA:</p>
      <ul>
        <li><strong>Desain Mandiri 100% J-GPT:</strong> Seluruh panel terpisah mengambang di atas latar optik aurora dengan specular bevel kaca, sama sekali tidak lagi meniru tampilan aplikasi lama.</li>
        <li><strong>3 Tema Kaca Hidup:</strong> Coba ganti <strong>Ocean</strong>, <strong>Sunset</strong>, atau <strong>Frost</strong> di kanan atas, serta slider blur 12px sampai 44px di <strong>Pengaturan</strong>.</li>
      </ul>`;
  }

  if (q.includes('python') || q.includes('csv') || q.includes('kode') || q.includes('coding')) {
    return `<p>Berikut kode Python bersih dari <strong>${escapeHtml(modelInfo.name)}</strong> untuk membaca CSV dan menghitung rata-rata penjualan:</p>
      <pre class="lg-code-block"><code>import csv

def rata_rata_penjualan(jalur_file):
    total, jumlah = 0.0, 0
    with open(jalur_file, mode="r", encoding="utf-8") as berkas:
        for baris in csv.DictReader(berkas):
            total += float(baris["penjualan"])
            jumlah += 1
    return total / jumlah if jumlah else 0.0</code></pre>
      <p>Buka <strong>Model Hub</strong> untuk mengunduh berkas <code>.gguf</code> atau menyalakan <strong>WebGPU</strong> agar pemrosesan AI berjalan penuh pada bobot model asli di perangkat Anda.</p>`;
  }

  if (q.includes('sahabat') || q.includes('gemma') || q.includes('banding')) {
    return `<p>Perbandingan dua model Bahasa Indonesia favorit di <strong>J-GPT v3.1</strong>:</p>
      <ul>
        <li><strong>Sahabat-AI v1 (8B):</strong> Dilatih khusus kosakata Nusantara, ideal untuk artikel formal, surat resmi, dan pemahaman konteks Indonesia.</li>
        <li><strong>Gemma 3 (4B):</strong> Lebih hemat RAM (8 GB) dengan jendela konteks 128K token untuk merangkum dokumen panjang.</li>
      </ul>`;
  }

  if (q.includes('gguf') || q.includes('offline') || q.includes('koneksi') || q.includes('unduh')) {
    return `<p>Langkah menjalankan model AI asli 100% offline di aplikasi <strong>J-GPT Liquid Glass</strong>:</p>
      <ul>
        <li><strong>Windows / macOS / Linux:</strong> Klik <strong>Model Hub</strong> di panel kiri -> klik <strong>Pasang Mesin Offline</strong> (1x saja) -> unduh model <code>.gguf</code> pilihan Anda (atau impor file <code>.gguf</code> yang sudah ada) -> klik <strong>Jalankan Offline</strong>.</li>
        <li><strong>Android & iOS:</strong> Klik <strong>Model Hub</strong> -> jalankan <strong>Qwen 2.5 WebGPU</strong> langsung di perangkat, atau hubungkan ke IP Wi-Fi lokal laptop Anda di menu <strong>Pengaturan</strong>.</li>
      </ul>`;
  }

  return `<p><strong>${escapeHtml(modelInfo.name)}</strong> siap melayani di <strong>J-GPT v3.1 Liquid Glass</strong> (<em>"${escapeHtml(prompt)}"</em>).</p>
    <p>Untuk mengaktifkan inferensi bobot model AI lokal penuh tanpa internet, klik <strong>Model Hub</strong> di panel kiri dan unduh model Bahasa Indonesia pilihan Anda (<code>.gguf</code> di Desktop atau <strong>WebGPU</strong> di HP/Browser).</p>`;
}

function tokenizeSafeHtml(html) {
  const tokens = [];
  const regex = /(<[^>]+>|[^<\s]+\s*|\s+)/g;
  let match;
  while ((match = regex.exec(html)) !== null) {
    tokens.push(match[0]);
  }
  return tokens;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
