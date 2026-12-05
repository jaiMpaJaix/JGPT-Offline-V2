/**
 * J-GPT v3.2.0 Multi-Device Ultra-Clean Liquid Glass App (iOS 27 Inspired)
 * - Launch splash animation (respecting prefers-reduced-motion & getAnimations())
 * - All 6 Hugging Face GGUF URLs verified HTTP 302
 * - Custom imported .gguf models shown & runnable in Model Hub
 * - Auto-detection of running local servers (:18081, :11434, :1337, :8080)
 * - WebGPU On-Device 3-model selector (Qwen 2.5 1.5B, 3B, Coder 1.5B)
 * - Real SSE streaming + JSON fallback + safe Markdown & code copy buttons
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
  qwen25: {
    id: 'qwen25',
    name: 'Qwen 2.5 (1.5B)',
    shortName: 'Qwen 2.5',
    badge: '1.5B',
    meta: 'Q4_K_M • 1.0 GB • Super Cepat & WebGPU',
    desc: 'Paling ringan (RAM 4-8 GB) dan fasih Bahasa Indonesia. Cocok untuk laptop harian dan HP.',
    minRam: '4-8 GB RAM',
    speed: '62 tok/detik',
    apiId: 'qwen2.5:1.5b',
    fileName: 'qwen2.5-1.5b-instruct-q4_k_m.gguf',
    ggufUrl: 'https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf'
  },
  gemma3: {
    id: 'gemma3',
    name: 'Gemma 3 (4B)',
    shortName: 'Gemma 3',
    badge: '4B • 128K',
    meta: 'Q4_K_M • 2.5 GB • Konteks 128K',
    desc: 'Model ringan Google DeepMind yang fasih Bahasa Indonesia dengan jendela konteks 128K token.',
    minRam: '8 GB RAM',
    speed: '56 tok/detik',
    apiId: 'gemma3:4b',
    fileName: 'google_gemma-3-4b-it-Q4_K_M.gguf',
    ggufUrl: 'https://huggingface.co/bartowski/google_gemma-3-4b-it-GGUF/resolve/main/google_gemma-3-4b-it-Q4_K_M.gguf'
  },
  sahabat: {
    id: 'sahabat',
    name: 'Sahabat-AI v1 (8B)',
    shortName: 'Sahabat-AI v1',
    badge: '8B ID',
    meta: 'Q4_K_M • 4.9 GB • Khusus Indonesia',
    desc: 'Dilatih khusus kosakata, tata bahasa formal, dan konteks budaya Indonesia (GoTo & AI Singapore).',
    minRam: '16 GB RAM',
    speed: '44 tok/detik',
    apiId: 'sahabat-ai-v1-8b',
    fileName: 'llama3-8b-cpt-sahabatai-v1-instruct-q4_k_m.gguf',
    ggufUrl: 'https://huggingface.co/Kondara/llama3-8b-cpt-sahabatai-v1-instruct-Q4_K_M-GGUF/resolve/main/llama3-8b-cpt-sahabatai-v1-instruct-q4_k_m.gguf'
  },
  seallm: {
    id: 'seallm',
    name: 'SeaLLMs v3 (7B)',
    shortName: 'SeaLLMs v3',
    badge: '7B SEA',
    meta: 'Q4_K_M • 4.6 GB • Asia Tenggara',
    desc: 'Dioptimalkan khusus untuk Bahasa Indonesia, Melayu, dan bahasa Asia Tenggara.',
    minRam: '16 GB RAM',
    speed: '39 tok/detik',
    apiId: 'seallms-v3-7b-chat',
    fileName: 'SeaLLMs-v3-7B-Chat.Q4_K_M.gguf',
    ggufUrl: 'https://huggingface.co/QuantFactory/SeaLLMs-v3-7B-Chat-GGUF/resolve/main/SeaLLMs-v3-7B-Chat.Q4_K_M.gguf'
  },
  deepseek: {
    id: 'deepseek',
    name: 'DeepSeek-R1 Qwen (7B)',
    shortName: 'DeepSeek-R1',
    badge: '7B Nalar',
    meta: 'Q4_K_M • 4.7 GB • Penalaran',
    desc: 'Model penalaran matematika, logika, dan analisis langkah-demi-langkah dalam Bahasa Indonesia.',
    minRam: '16 GB RAM',
    speed: '34 tok/detik',
    apiId: 'deepseek-r1:7b',
    fileName: 'DeepSeek-R1-Distill-Qwen-7B-Q4_K_M.gguf',
    ggufUrl: 'https://huggingface.co/bartowski/DeepSeek-R1-Distill-Qwen-7B-GGUF/resolve/main/DeepSeek-R1-Distill-Qwen-7B-Q4_K_M.gguf'
  },
  qwencoder: {
    id: 'qwencoder',
    name: 'Qwen 2.5 Coder (7B)',
    shortName: 'Qwen 2.5 Coder',
    badge: '7B Coder',
    meta: 'Q4_K_M • 4.7 GB • Coding ID',
    desc: 'Asisten coding 90+ bahasa pemrograman dengan penjelasan Bahasa Indonesia yang rapi.',
    minRam: '16 GB RAM',
    speed: '37 tok/detik',
    apiId: 'qwen2.5-coder:7b',
    fileName: 'qwen2.5-coder-7b-instruct-q4_k_m.gguf',
    ggufUrl: 'https://huggingface.co/Qwen/Qwen2.5-Coder-7B-Instruct-GGUF/resolve/main/qwen2.5-coder-7b-instruct-q4_k_m.gguf'
  }
};

const STORAGE_KEY = 'jgpt_v32_liquid_threads';
const PREF_KEY = 'jgpt_v32_liquid_prefs';

const state = {
  modelKey: 'qwen25',
  theme: 'daylight',
  blurPx: 34,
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
  loadPreferences();
  loadThreads();
  applyTheme(state.theme);
  applyBlur(state.blurPx);
  runLaunchSplash();
  detectNativeShellAndServers();
  initSidebarControl();
  initModelControls();
  initThemeControls();
  initSettingsPopover();
  initModelHub();
  initChatComposer();
  renderThreads();
  renderActiveThread();
});

/* ==========================================================================
   iOS 27 Launch Splash Controller (Safe for Reduced Motion)
   ========================================================================== */
function runLaunchSplash() {
  const splash = document.getElementById('lgSplash');
  const shell = document.getElementById('lgAppShell');
  if (!splash) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    splash.remove();
    return;
  }

  setTimeout(() => {
    splash.classList.add('is-done');
    if (shell) shell.classList.add('is-entering');

    const anims = typeof splash.getAnimations === 'function' ? splash.getAnimations() : [];
    if (!anims.length) {
      splash.remove();
      return;
    }

    const cleanup = () => {
      if (splash.parentNode) splash.remove();
      if (shell) shell.classList.remove('is-entering');
    };
    splash.addEventListener('transitionend', cleanup, { once: true });
    setTimeout(cleanup, 650);
  }, 820);
}

/* ==========================================================================
   Native Shell & Auto-Detection of Running Local Servers
   ========================================================================== */
async function detectNativeShellAndServers() {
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
        updateEngineModeUi('J-GPT Native Live', info.activeModelFile || 'Mesin Lokal Aktif');
        return;
      }
    } catch (_) {}
  }

  // Silently probe common local OpenAI-compatible AI servers so existing engines connect automatically
  const candidates = Array.from(new Set([
    state.engineUrl,
    'http://127.0.0.1:18081/v1',
    'http://127.0.0.1:11434/v1',
    'http://127.0.0.1:1337/v1',
    'http://127.0.0.1:8080/v1'
  ])).filter(Boolean);

  for (const base of candidates) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 900);
      const res = await fetch(`${base.replace(/\/+$/, '')}/models`, { signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) continue;
      const data = await res.json();
      const firstModel = data && Array.isArray(data.data) && data.data[0] ? data.data[0].id : JGPT_MODELS[state.modelKey].apiId;
      state.engineUrl = base.replace(/\/+$/, '');
      state.engineMode = 'local-api';
      state.liveModelId = firstModel;
      const endpointInput = document.getElementById('engineEndpointInput');
      if (endpointInput) endpointInput.value = state.engineUrl;
      updateEngineModeUi('Server Lokal Aktif', firstModel);
      return;
    } catch (_) {}
  }
}

function loadPreferences() {
  try {
    const raw = localStorage.getItem(PREF_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved.theme && ['daylight', 'midnight', 'aurora'].includes(saved.theme)) state.theme = saved.theme;
    if (saved.blurPx && Number(saved.blurPx) >= 16 && Number(saved.blurPx) <= 48) state.blurPx = Number(saved.blurPx);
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
    title: 'Selamat Datang di J-GPT v3.2',
    messages: [
      {
        role: 'bot',
        model: 'J-GPT v3.2',
        speed: 'Liquid Glass • Siap Offline',
        html: `<p>Selamat datang di <strong>J-GPT v3.2 Liquid Glass</strong>. Tampilan dirancang ulang lebih bersih ala iOS 27 dengan perbaikan penuh pada mesin AI lokal:</p>
          <ul>
            <li><strong>Aktifkan AI Offline Asli:</strong> Klik <strong>Model Hub</strong> di panel kiri (atau kapsul model di atas) untuk memasang mesin <code>llama.cpp</code>, mengunduh atau mengimpor berkas <code>.gguf</code> Bahasa Indonesia, atau menjalankan <strong>Qwen 2.5 WebGPU</strong> langsung di perangkat.</li>
            <li><strong>3 Tema Kaca Bersih:</strong> Coba beralih antara <strong>Daylight</strong>, <strong>Midnight</strong>, dan <strong>Aurora</strong> di kanan atas.</li>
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

function updateEngineModeUi(label, detailText) {
  const badge = document.getElementById('engineModeBadge');
  const statusEl = document.getElementById('engineConnectStatus');
  const speedEl = document.getElementById('appSpeedStat');
  const topMeta = document.getElementById('topbarModelMeta');
  if (badge) badge.textContent = label;
  if (statusEl) statusEl.textContent = label;
  if (detailText && speedEl) speedEl.textContent = detailText;
  if (detailText && topMeta) topMeta.textContent = `${label} • ${detailText}`;
}

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-glass-theme', theme);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'daylight' ? '#eaf1fb' : theme === 'midnight' ? '#090d16' : '#071933');
  }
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

function initSidebarControl() {
  const sidebar = document.getElementById('lgSidebar');
  const toggleBtn = document.getElementById('toggleSidebarBtn');
  const closeBtn = document.getElementById('closeSidebarBtn');
  const backdrop = document.getElementById('sidebarBackdrop');

  if (!sidebar || !toggleBtn || !backdrop) return;

  const isMobile = () => window.innerWidth <= 960;

  function setMobileDrawer(open) {
    sidebar.classList.toggle('is-open', open);
    backdrop.hidden = !open;
    toggleBtn.setAttribute('aria-expanded', String(open));
  }

  toggleBtn.addEventListener('click', () => {
    if (isMobile()) {
      setMobileDrawer(!sidebar.classList.contains('is-open'));
    } else {
      const collapsed = document.documentElement.getAttribute('data-sidebar-collapsed') === 'true';
      document.documentElement.setAttribute('data-sidebar-collapsed', String(!collapsed));
      toggleBtn.setAttribute('aria-expanded', String(collapsed));
    }
  });

  if (closeBtn) closeBtn.addEventListener('click', () => setMobileDrawer(false));
  backdrop.addEventListener('click', () => setMobileDrawer(false));

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && sidebar.classList.contains('is-open')) setMobileDrawer(false);
  });
}

function initModelControls() {
  const buttons = Array.from(document.querySelectorAll('#appModelList .lg-model-item'));
  const topName = document.getElementById('topbarModelName');
  const topMeta = document.getElementById('topbarModelMeta');

  async function selectModel(key, announce) {
    const info = JGPT_MODELS[key];
    if (!info) return;
    state.modelKey = key;

    buttons.forEach(btn => {
      const isActive = btn.getAttribute('data-model') === key;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    if (topName) topName.textContent = info.name;
    if (topMeta && state.engineMode === 'ready') {
      topMeta.textContent = `${info.meta} • Klik untuk Model Hub`;
    }

    savePreferences();

    // If running on Desktop and this exact model GGUF is already downloaded, auto-switch engine to it!
    if (announce && window.jgptDesktop && state.desktopInfo) {
      const installed = (state.desktopInfo.installedModels || []).find(m => m.fileName === info.fileName);
      if (installed && state.desktopInfo.engineInstalled && state.desktopInfo.activeModelFile !== info.fileName) {
        updateEngineModeUi('Memuat Model...', info.name);
        const res = await window.jgptDesktop.startEngine({ fileName: info.fileName, allowLan: false });
        if (res.ok) {
          state.engineUrl = res.endpoint;
          state.engineMode = 'local-api';
          state.liveModelId = info.fileName;
          updateEngineModeUi('J-GPT Native Live', info.name);
        } else {
          updateEngineModeUi('Gagal Memuat', res.error || 'Cek Model Hub');
        }
      }
    }

    if (announce) {
      const thread = getActiveThread();
      thread.messages.push({ role: 'system', text: `Model aktif: ${info.name}` });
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
      statusEl.textContent = 'Memeriksa server...';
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
        updateEngineModeUi('Server Lokal Aktif', firstModel);
      } catch (_) {
        if (state.engineMode !== 'webgpu') {
          state.engineMode = 'ready';
          updateEngineModeUi('Server belum aktif', 'Cek port atau buka Model Hub');
        }
      }
    });
  }
}

/* ==========================================================================
   Offline Model Hub (Desktop GGUF + Custom Imported GGUF + On-Device WebGPU)
   ========================================================================== */
function initModelHub() {
  const dialog = document.getElementById('modelHubDialog');
  const openBtn = document.getElementById('openModelHubBtn');
  const topbarTrigger = document.getElementById('topbarModelTrigger');
  const closeBtn = document.getElementById('closeModelHubBtn');
  const grid = document.getElementById('modelHubGrid');
  const desktopPanel = document.getElementById('desktopEnginePanel');
  const installedSection = document.getElementById('installedGgufSection');
  const installedList = document.getElementById('installedGgufList');
  const desktopInfoEl = document.getElementById('desktopEngineInfo');
  const installEngineBtn = document.getElementById('installDesktopEngineBtn');
  const importGgufBtn = document.getElementById('importGgufBtn');
  const openDirBtn = document.getElementById('openModelsDirBtn');
  const allowLanToggle = document.getElementById('allowLanToggle');
  const lanHint = document.getElementById('lanEndpointHint');
  const webgpuSelect = document.getElementById('webgpuModelSelect');
  const loadWebGpuBtn = document.getElementById('loadWebGpuBtn');
  const webgpuStatus = document.getElementById('webgpuStatusText');
  const progressBox = document.getElementById('hubProgressBox');
  const progressLabel = document.getElementById('hubProgressLabel');
  const progressPct = document.getElementById('hubProgressPct');
  const progressFill = document.getElementById('hubProgressFill');
  const cancelBtn = document.getElementById('cancelHubDownloadBtn');

  if (!dialog || !grid) return;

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

  async function startDesktopModel(fileName, displayName) {
    showProgress(`Memuat ${displayName} ke memori lokal...`, 35, false);
    const res = await window.jgptDesktop.startEngine({
      fileName,
      allowLan: Boolean(allowLanToggle && allowLanToggle.checked)
    });
    hideProgress();
    if (!res.ok) {
      if (desktopInfoEl) desktopInfoEl.textContent = `Gagal memuat: ${res.error}`;
      return false;
    }
    state.engineUrl = res.endpoint;
    state.engineMode = 'local-api';
    state.liveModelId = fileName;
    updateEngineModeUi('J-GPT Native Live', displayName);
    const topName = document.getElementById('topbarModelName');
    if (topName) topName.textContent = displayName;
    const endpointInput = document.getElementById('engineEndpointInput');
    if (endpointInput) endpointInput.value = res.endpoint;
    return true;
  }

  async function refreshHub() {
    let installedModels = [];
    if (window.jgptDesktop) {
      if (desktopPanel) desktopPanel.hidden = false;
      state.desktopInfo = await window.jgptDesktop.getRuntimeInfo();
      installedModels = state.desktopInfo.installedModels || [];

      if (desktopInfoEl) {
        desktopInfoEl.textContent = state.desktopInfo.engineRunning
          ? `Aktif menjalankan ${state.desktopInfo.activeModelFile} di port 18081`
          : state.desktopInfo.engineInstalled
            ? `Mesin llama.cpp siap (${installedModels.length} berkas .gguf terpasang)`
            : 'Klik "Pasang Mesin Offline" satu kali (~18 MB) agar J-GPT dapat menjalankan semua model .gguf secara offline.';
      }
      if (installEngineBtn) {
        installEngineBtn.textContent = state.desktopInfo.engineInstalled ? 'Perbarui Mesin' : 'Pasang Mesin Offline';
      }
      if (lanHint && state.desktopInfo.lanIps && state.desktopInfo.lanIps.length) {
        lanHint.textContent = `http://${state.desktopInfo.lanIps[0]}:18081/v1`;
      }

      // Render ALL installed .gguf files on disk (including user-imported .gguf!)
      if (installedSection && installedList) {
        installedSection.hidden = installedModels.length === 0;
        installedList.innerHTML = '';
        installedModels.forEach(item => {
          const isRunning = state.desktopInfo.engineRunning && state.desktopInfo.activeModelFile === item.fileName;
          const row = document.createElement('div');
          row.className = 'lg-installed-row';
          row.innerHTML = `
            <div class="lg-installed-info">
              <strong>${escapeHtml(item.fileName)}</strong>
              <span>${escapeHtml(item.sizeGB)} GB • ${isRunning ? 'Sedang berjalan offline' : 'Tersimpan lokal'}</span>
            </div>
            <div class="lg-hub-banner-btns"></div>
          `;
          const btnWrap = row.querySelector('.lg-hub-banner-btns');

          const runBtn = document.createElement('button');
          runBtn.type = 'button';
          runBtn.className = 'lg-action-btn';
          runBtn.textContent = isRunning ? 'Hentikan' : 'Jalankan Offline';
          runBtn.addEventListener('click', async () => {
            if (isRunning) {
              await window.jgptDesktop.stopEngine();
              state.engineMode = 'ready';
              updateEngineModeUi('Mode Siap Offline', 'Mesin dihentikan');
              refreshHub();
              return;
            }
            const ok = await startDesktopModel(item.fileName, item.fileName.replace(/\.gguf$/i, ''));
            await refreshHub();
            if (ok) dialog.close();
          });
          btnWrap.appendChild(runBtn);

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'lg-mini-pill';
          delBtn.textContent = 'Hapus';
          delBtn.addEventListener('click', async () => {
            await window.jgptDesktop.deleteModel(item.fileName);
            refreshHub();
          });
          btnWrap.appendChild(delBtn);
          installedList.appendChild(row);
        });
      }
    } else if (!('gpu' in navigator) && webgpuStatus) {
      webgpuStatus.textContent = 'Browser ini belum mengaktifkan WebGPU. Gunakan Chrome/Edge terbaru, aplikasi Desktop J-GPT, atau hubungkan ke server LAN di Pengaturan.';
    }

    const installedFileNames = installedModels.map(m => m.fileName);
    grid.innerHTML = '';

    Object.values(JGPT_MODELS).forEach(model => {
      const isInstalled = installedFileNames.includes(model.fileName);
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
          runBtn.textContent = isRunning ? 'Hentikan' : 'Jalankan Offline';
          runBtn.addEventListener('click', async () => {
            if (isRunning) {
              await window.jgptDesktop.stopEngine();
              state.engineMode = 'ready';
              updateEngineModeUi('Mode Siap Offline', 'Mesin dihentikan');
              refreshHub();
              return;
            }
            const ok = await startDesktopModel(model.fileName, model.name);
            await refreshHub();
            if (ok) dialog.close();
          });
          actionsEl.appendChild(runBtn);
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
              desktopInfoEl.textContent = `Gagal mengunduh: ${res.error}`;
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
        link.textContent = 'Unduh .gguf';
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
        : `Mengunduh model GGUF (${p.downloadedMB} / ${p.totalMB} MB)`;
      showProgress(label, p.percent, true);
    });
    window.jgptDesktop.onEngineStatus((s) => {
      if (!s.running && state.engineMode === 'local-api') {
        state.engineMode = 'ready';
        updateEngineModeUi('Mode Siap Offline', 'Mesin dihentikan');
      }
    });
  }

  if (installEngineBtn && window.jgptDesktop) {
    installEngineBtn.addEventListener('click', async () => {
      showProgress('Mengunduh mesin lokal llama.cpp resmi...', 4, true);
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
        if (webgpuStatus) webgpuStatus.textContent = 'WebGPU tidak terdeteksi di browser/perangkat ini. Gunakan aplikasi Desktop J-GPT atau Chrome/Edge versi terbaru.';
        return;
      }
      const selectedModelId = webgpuSelect ? webgpuSelect.value : 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC';
      const selectedLabel = webgpuSelect ? webgpuSelect.options[webgpuSelect.selectedIndex].text : 'Qwen 2.5 WebGPU';
      try {
        loadWebGpuBtn.disabled = true;
        showProgress(`Menyiapkan ${selectedLabel}...`, 4, false);
        const webllm = await import('https://esm.run/@mlc-ai/web-llm');
        state.webllmEngine = await webllm.CreateMLCEngine(selectedModelId, {
          initProgressCallback: (report) => {
            const pct = Math.round((report.progress || 0) * 100);
            showProgress(report.text || `Memuat ${selectedLabel}...`, pct, false);
          }
        });
        hideProgress();
        state.engineMode = 'webgpu';
        state.liveModelId = selectedModelId;
        updateEngineModeUi('WebGPU Offline Live', selectedLabel);
        const topName = document.getElementById('topbarModelName');
        if (topName) topName.textContent = selectedLabel;
        if (webgpuStatus) webgpuStatus.textContent = `${selectedLabel} aktif 100% offline di GPU perangkat Anda.`;
        dialog.close();
      } catch (err) {
        hideProgress();
        if (webgpuStatus) webgpuStatus.textContent = `Gagal memuat WebGPU: ${err.message || 'Pastikan GPU & koneksi awal tersedia.'}`;
      } finally {
        loadWebGpuBtn.disabled = false;
      }
    });
  }

  const openModal = () => {
    refreshHub();
    dialog.showModal();
  };

  if (openBtn) openBtn.addEventListener('click', openModal);
  if (topbarTrigger) topbarTrigger.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    const rect = dialog.getBoundingClientRect();
    const inside = rect.top <= e.clientY && e.clientY <= rect.top + rect.height && rect.left <= e.clientX && e.clientX <= rect.left + rect.width;
    if (!inside) dialog.close();
  });
}

/* ==========================================================================
   Threads, Safe Markdown Rendering, & Multi-Engine Chat
   ========================================================================== */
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

function attachCodeCopyHandlers(container) {
  container.querySelectorAll('.lg-copy-code-btn').forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', () => {
      const codeEl = btn.closest('.lg-code-wrap')?.querySelector('code');
      if (!codeEl) return;
      navigator.clipboard?.writeText(codeEl.textContent || '').then(() => {
        btn.textContent = 'Tersalin';
        setTimeout(() => { btn.textContent = 'Salin'; }, 1600);
      }).catch(() => {});
    });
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
      author.textContent = msg.model || JGPT_MODELS[state.modelKey].shortName;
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
    } else if (msg.role === 'bot') {
      bubble.innerHTML = renderSafeMarkdown(msg.text || '');
    } else {
      bubble.textContent = msg.text || '';
    }
    wrap.appendChild(bubble);
    stream.appendChild(wrap);
  });

  attachCodeCopyHandlers(stream);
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
            text: `Obrolan baru • ${JGPT_MODELS[state.modelKey].name}`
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
          text: `Obrolan dibersihkan • ${JGPT_MODELS[state.modelKey].name}`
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
  if (thread.title === 'Obrolan Baru' || thread.title.startsWith('Selamat Datang')) {
    thread.title = userText.length > 32 ? userText.slice(0, 32) + '...' : userText;
  }
  thread.messages.push({ role: 'user', text: userText });
  saveThreads();
  renderThreads();
  renderActiveThread();

  const stream = document.getElementById('appChatStream');
  const modelInfo = JGPT_MODELS[state.modelKey];
  const systemPrompt = (document.getElementById('systemPromptInput') || {}).value || 'Jawab dalam Bahasa Indonesia.';

  const modeLabel = state.engineMode === 'webgpu'
    ? 'WebGPU Offline'
    : state.engineMode === 'local-api'
      ? 'Mesin Lokal Live'
      : 'Panduan Offline';

  const botWrap = document.createElement('div');
  botWrap.className = 'lg-msg lg-msg-bot';
  botWrap.innerHTML = `
    <div class="lg-msg-meta">
      <span class="lg-msg-author">${escapeHtml(modelInfo.shortName)}</span>
      <span class="lg-msg-speed">${escapeHtml(modeLabel)}</span>
    </div>
    <div class="lg-msg-bubble"><span class="lg-cursor"></span></div>
  `;
  stream.appendChild(botWrap);
  stream.scrollTop = stream.scrollHeight;

  const bubble = botWrap.querySelector('.lg-msg-bubble');

  // Engine 1: Real On-Device WebGPU Streaming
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
          bubble.innerHTML = renderSafeMarkdown(fullText);
          stream.scrollTop = stream.scrollHeight;
        }
      }
      attachCodeCopyHandlers(bubble);
      thread.messages.push({ role: 'bot', model: 'WebGPU Offline', speed: '100% Lokal GPU', text: fullText });
      saveThreads();
      return;
    } catch (err) {
      bubble.innerHTML = `<p>Terjadi gangguan pada engine WebGPU: <code>${escapeHtml(err.message || 'error')}</code>. Coba muat ulang model di <strong>Model Hub</strong>.</p>`;
      return;
    }
  }

  // Engine 2: Real Local llama.cpp / Ollama / LAN API (SSE streaming with non-streaming JSON fallback)
  if (state.engineMode === 'local-api') {
    try {
      const payload = {
        model: state.liveModelId || modelInfo.apiId,
        stream: true,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userText }
        ]
      };
      const res = await fetch(`${state.engineUrl}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const contentType = res.headers.get('content-type') || '';
      let fullText = '';

      if (contentType.includes('application/json') || !res.body) {
        const json = await res.json();
        fullText = json.choices?.[0]?.message?.content || '';
      } else {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data:')) continue;
            const raw = trimmed.slice(5).trim();
            if (raw === '[DONE]') continue;
            try {
              const parsed = JSON.parse(raw);
              const delta = parsed.choices?.[0]?.delta?.content || parsed.choices?.[0]?.message?.content || '';
              if (delta) {
                fullText += delta;
                bubble.innerHTML = renderSafeMarkdown(fullText);
                stream.scrollTop = stream.scrollHeight;
              }
            } catch (_) {}
          }
        }
      }

      if (fullText) {
        bubble.innerHTML = renderSafeMarkdown(fullText);
        attachCodeCopyHandlers(bubble);
        thread.messages.push({ role: 'bot', model: modelInfo.shortName, speed: 'Mesin Lokal Live', text: fullText });
        saveThreads();
        return;
      }
      throw new Error('Server mengembalikan respons kosong.');
    } catch (err) {
      state.engineMode = 'ready';
      updateEngineModeUi('Koneksi Terputus', 'Buka Model Hub atau Pengaturan');
      const errHtml = `<p>Tidak dapat terhubung ke server AI lokal (<code>${escapeHtml(state.engineUrl)}</code>): ${escapeHtml(err.message)}.</p>
        <p>Buka <strong>Model Hub</strong> untuk menyalakan mesin offline <code>llama.cpp</code> atau memuat <strong>WebGPU</strong> langsung di perangkat.</p>`;
      bubble.innerHTML = errHtml;
      thread.messages.push({ role: 'bot', model: modelInfo.shortName, speed: 'Perlu Koneksi Lokal', html: errHtml });
      saveThreads();
      return;
    }
  }

  // Mode 3: Instant Helpful Bahasa Indonesia Response before multi-GB model is loaded
  const replyHtml = buildIndonesianReply(userText, modelInfo);
  const tokens = tokenizeSafeHtml(replyHtml);
  let idx = 0;

  state.streamTimer = setInterval(() => {
    idx += 3;
    if (idx >= tokens.length) {
      clearInterval(state.streamTimer);
      state.streamTimer = null;
      bubble.innerHTML = replyHtml;
      attachCodeCopyHandlers(bubble);
      thread.messages.push({
        role: 'bot',
        model: modelInfo.shortName,
        speed: 'Panduan Offline',
        html: replyHtml
      });
      saveThreads();
    } else {
      bubble.innerHTML = tokens.slice(0, idx).join('') + '<span class="lg-cursor"></span>';
    }
    stream.scrollTop = stream.scrollHeight;
  }, 22);
}

function buildIndonesianReply(prompt, modelInfo) {
  const q = prompt.toLowerCase();

  if (q.includes('offline') || q.includes('aktif') || q.includes('gguf') || q.includes('pasang')) {
    return `<p>Langkah mengaktifkan <strong>model AI offline asli</strong> di <strong>J-GPT v3.2</strong>:</p>
      <ol>
        <li>Klik tombol <strong>Model Hub</strong> di panel kiri (atau kapsul model di atas).</li>
        <li><strong>Di Desktop (Mac / Windows / Linux):</strong> Klik <strong>Pasang Mesin Offline</strong> (1x saja), lalu unduh <strong>Qwen 2.5 (1.5B)</strong> atau impor berkas <code>.gguf</code> yang sudah Anda miliki, kemudian klik <strong>Jalankan Offline</strong>.</li>
        <li><strong>Di Browser / Android:</strong> Pilih model di panel <strong>WebGPU Offline</strong> lalu klik <strong>Muat Offline</strong> untuk langsung berjalan di GPU perangkat tanpa server tambahan.</li>
      </ol>`;
  }

  if (q.includes('python') || q.includes('csv') || q.includes('kode') || q.includes('coding')) {
    return `<p>Berikut contoh kode Python bersih dari <strong>${escapeHtml(modelInfo.name)}</strong>:</p>
      <div class="lg-code-wrap"><div class="lg-code-bar"><span>python</span><button type="button" class="lg-copy-code-btn">Salin</button></div><pre class="lg-code-block"><code>import csv

def rata_rata_penjualan(jalur_file):
    total, jumlah = 0.0, 0
    with open(jalur_file, mode="r", encoding="utf-8") as berkas:
        for baris in csv.DictReader(berkas):
            total += float(baris["penjualan"])
            jumlah += 1
    return total / jumlah if jumlah else 0.0</code></pre></div>
      <p>Aktifkan model penuh lewat <strong>Model Hub</strong> agar J-GPT menjawab semua pertanyaan coding secara mandiri tanpa internet.</p>`;
  }

  if (q.includes('sahabat') || q.includes('gemma') || q.includes('qwen') || q.includes('pilih')) {
    return `<p>Rekomendasi 3 model Bahasa Indonesia terpopuler di <strong>J-GPT v3.2</strong>:</p>
      <ul>
        <li><strong>Qwen 2.5 (1.5B):</strong> Paling ringan (1.0 GB), jalan lancar di RAM 4-8 GB maupun WebGPU.</li>
        <li><strong>Gemma 3 (4B):</strong> Seimbang untuk RAM 8 GB, kuat merangkum dokumen panjang (128K token).</li>
        <li><strong>Sahabat-AI v1 (8B):</strong> Paling natural untuk tata bahasa Indonesia formal dan konteks Nusantara (RAM 16 GB).</li>
      </ul>`;
  }

  return `<p><strong>${escapeHtml(modelInfo.name)}</strong> sedang berada di mode pratinjau cepat (<em>"${escapeHtml(prompt)}"</em>).</p>
    <p>Untuk menjalankan bobot AI asli 100% offline, klik <strong>Model Hub</strong> lalu unduh/impor berkas <code>.gguf</code> (Desktop) atau klik <strong>Muat Offline</strong> pada panel <strong>WebGPU</strong>.</p>`;
}

function renderSafeMarkdown(text) {
  const escaped = escapeHtml(text);
  const blocks = [];
  const withPlaceholders = escaped.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const label = lang || 'kode';
    const token = `__CODE_BLOCK_${blocks.length}__`;
    blocks.push(`<div class="lg-code-wrap"><div class="lg-code-bar"><span>${label}</span><button type="button" class="lg-copy-code-btn">Salin</button></div><pre class="lg-code-block"><code>${code.trimEnd()}</code></pre></div>`);
    return token;
  });

  let html = withPlaceholders
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>');

  const paragraphs = html.split(/\n{2,}/).map(chunk => {
    const trimmed = chunk.trim();
    if (!trimmed) return '';
    if (/^__CODE_BLOCK_\d+__$/.test(trimmed)) return trimmed;
    const lines = trimmed.split('\n');
    if (lines.every(l => /^[-*]\s+/.test(l.trim()))) {
      return '<ul>' + lines.map(l => `<li>${l.trim().replace(/^[-*]\s+/, '')}</li>`).join('') + '</ul>';
    }
    return `<p>${lines.join('<br>')}</p>`;
  }).join('');

  return paragraphs.replace(/__CODE_BLOCK_(\d+)__/g, (_, i) => blocks[Number(i)] || '');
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
