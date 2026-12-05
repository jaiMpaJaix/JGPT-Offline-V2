/**
 * J-GPT v3.0.0 Official Website Script
 * OS Auto-Detection, Native Dialogs, Model Filter Tabs, RAM Calculator,
 * Mobile Navigation, and HTML-Safe Liquid Glass Simulator
 */

document.addEventListener('DOMContentLoaded', () => {
  initOsDetection();
  initModals();
  initModelFilterTabs();
  initRamCalculator();
  initMobileNav();
  initLiquidStageEffects();
  initInteractiveSimulator();
  initFeedbackBox();
});

function initLiquidStageEffects() {
  const stage = document.getElementById('liquidGlassStage');
  if (!stage) return;

  const themeButtons = Array.from(stage.querySelectorAll('[data-stage-pick]'));
  themeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const theme = btn.getAttribute('data-stage-pick');
      if (!theme) return;
      stage.setAttribute('data-stage-theme', theme);
      themeButtons.forEach(b => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
    });
  });

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.querySelectorAll('.liquid-titlebar, .liquid-sidebar, .liquid-chat-pane').forEach(panel => {
      panel.addEventListener('pointermove', (e) => {
        const rect = panel.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        panel.style.setProperty('--gx', `${x.toFixed(1)}%`);
        panel.style.setProperty('--gy', `${y.toFixed(1)}%`);
      });
    });
  }
}

/**
 * 1. Sistem Deteksi OS & Arsitektur (Termasuk Intel vs Apple Silicon)
 */
function initOsDetection() {
  const userAgent = window.navigator.userAgent.toLowerCase();
  const platform = (window.navigator.platform || '').toLowerCase();

  const mainDownloadBtn = document.getElementById('mainDownloadBtn');
  const mainDownloadText = document.getElementById('mainDownloadText');
  const detectedOsDetail = document.getElementById('detectedOsDetail');
  const detectedOsIcon = document.getElementById('detectedOsIcon');

  if (!mainDownloadBtn || !mainDownloadText || !detectedOsDetail) return;

  let osType = 'windows';
  let osTitle = 'Windows (x64)';
  let osSub = 'J-GPT Liquid Glass v3.2 (.exe)';
  let targetAnchor = '#card-windows';
  let directDownloadUrl = 'https://github.com/jaiMpaJaix/JGPT-Offline-V2/releases/latest/download/J-GPT-Windows-x64-Setup.exe';
  let downloadFileName = 'J-GPT-Windows-x64-Setup.exe';
  let iconSvg = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M0 3.449L9.75 2.1v9.451H0m10.949-9.602L24 0v11.4H10.949M0 12.6h9.75v9.451L0 20.699M10.949 12.6H24V24l-12.9-1.801"/></svg>`;

  if (userAgent.includes('iphone') || userAgent.includes('ipad') || (userAgent.includes('mac') && navigator.maxTouchPoints > 1)) {
    osType = 'ios';
    osTitle = 'iOS & iPadOS';
    osSub = 'J-GPT Liquid Glass v3.2 PWA';
    targetAnchor = '#card-ios';
    directDownloadUrl = 'app.html';
    downloadFileName = '';
    iconSvg = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M17 1H7c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-2-2-2zm-5 21c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm5.25-3H6.75V4h10.5v15z"/></svg>`;
  } else if (userAgent.includes('android')) {
    osType = 'android';
    osTitle = 'Android (APK)';
    osSub = 'J-GPT Liquid Glass v3.2 (.apk)';
    targetAnchor = '#card-android';
    directDownloadUrl = 'https://github.com/jaiMpaJaix/JGPT-Offline-V2/releases/latest/download/J-GPT-Android.apk';
    downloadFileName = 'J-GPT-Android.apk';
    iconSvg = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M17.523 15.3414c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.551 0 .9993.4482.9993.9993.0001.5511-.4483.9997-.9993.9997m-11.046 0c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.5511 0 .9993.4482.9993.9993 0 .5511-.4482.9997-.9993.9997m11.4045-6.02l1.9973-3.4592a.416.416 0 00-.1521-.5676.416.416 0 00-.5676.1521l-2.0223 3.503C15.5902 8.4116 13.8533 8.1 12 8.1s-3.5902.3116-5.1368.8497L4.8409 5.4467a.4161.4161 0 00-.5677-.1521.4157.4157 0 00-.1521.5676l1.9973 3.4592C2.6889 11.1867.3432 14.6589 0 18.761h24c-.3432-4.1021-2.6889-7.5743-6.1185-9.4396"/></svg>`;
  } else if (userAgent.includes('mac') || platform.includes('mac')) {
    osType = 'mac';
    const isAppleSilicon = detectAppleSilicon();
    osTitle = isAppleSilicon ? 'macOS (Apple Silicon)' : 'macOS (Intel)';
    osSub = isAppleSilicon ? 'J-GPT Liquid Glass v3.2 (arm64 .dmg)' : 'J-GPT Liquid Glass v3.2 (Intel x64 .dmg)';
    targetAnchor = '#card-mac';
    directDownloadUrl = isAppleSilicon
      ? 'https://github.com/jaiMpaJaix/JGPT-Offline-V2/releases/latest/download/J-GPT-macOS-arm64.dmg'
      : 'https://github.com/jaiMpaJaix/JGPT-Offline-V2/releases/latest/download/J-GPT-macOS-x64.dmg';
    downloadFileName = isAppleSilicon ? 'J-GPT-macOS-arm64.dmg' : 'J-GPT-macOS-x64.dmg';
    iconSvg = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.75 1.04-1.8 0.92-2.85-.9.04-1.99.6-2.63 1.35-.57.65-1.07 1.72-.93 2.74 1 .08 2.02-.49 2.64-1.24z"/></svg>`;
  } else if (userAgent.includes('linux')) {
    osType = 'linux';
    osTitle = 'Linux (AppImage)';
    osSub = 'J-GPT Liquid Glass v3.2 (x64 .AppImage)';
    targetAnchor = '#card-linux';
    directDownloadUrl = 'https://github.com/jaiMpaJaix/JGPT-Offline-V2/releases/latest/download/J-GPT-Linux-x64.AppImage';
    downloadFileName = 'J-GPT-Linux-x64.AppImage';
    iconSvg = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12.002 0c-2.43 0-4.038 1.406-4.038 3.559 0 .809.13 1.714.414 2.64-1.127.842-1.989 2.05-2.408 3.493-.05.174-.083.351-.102.532-1.106.673-1.868 1.838-1.868 3.276 0 1.932 1.378 3.527 3.197 3.87.49 1.956 1.921 3.568 3.805 4.25v2.38h2v-2.38c1.884-.682 3.315-2.294 3.805-4.25 1.819-.343 3.197-1.938 3.197-3.87 0-1.438-.762-2.603-1.868-3.276-.019-.181-.052-.358-.102-.532-.419-1.443-1.281-2.651-2.408-3.493.284-.926.414-1.831.414-2.64C16.04 1.406 14.432 0 12.002 0z"/></svg>`;
  }

  mainDownloadText.textContent = osType === 'ios' ? 'Akses J-GPT di iOS' : `Unduh J-GPT untuk ${osTitle}`;
  detectedOsDetail.textContent = osSub;
  mainDownloadBtn.setAttribute('href', directDownloadUrl);
  if (downloadFileName) {
    mainDownloadBtn.setAttribute('download', downloadFileName);
  } else {
    mainDownloadBtn.removeAttribute('download');
  }

  if (detectedOsIcon) {
    detectedOsIcon.innerHTML = iconSvg;
  }

  mainDownloadBtn.addEventListener('click', () => {
    const targetElement = document.querySelector(targetAnchor);
    if (targetElement) {
      setTimeout(() => {
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        targetElement.style.borderColor = 'var(--brand-primary)';
        targetElement.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.25)';
        setTimeout(() => {
          targetElement.style.borderColor = '';
          targetElement.style.boxShadow = '';
        }, 2200);
      }, 250);
    }
  });
}

function detectAppleSilicon() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return false;
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const renderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '');
      if (/intel|amd|radeon|nvidia/i.test(renderer)) {
        return false;
      }
      if (/apple/i.test(renderer)) {
        return true;
      }
    }
  } catch (err) {
    // Abaikan jika WebGL dinonaktifkan browser
  }
  return false;
}

/**
 * 2. Native Modal Dialogs (Light Dismiss & Keyboard Accessible)
 */
function attachBackdropDismiss(dialogEl) {
  dialogEl.addEventListener('click', (e) => {
    const rect = dialogEl.getBoundingClientRect();
    const isInside = (
      rect.top <= e.clientY &&
      e.clientY <= rect.top + rect.height &&
      rect.left <= e.clientX &&
      e.clientX <= rect.left + rect.width
    );
    if (!isInside) {
      dialogEl.close();
    }
  });
}

function initModals() {
  // OS Switcher Dialog
  const osDialog = document.getElementById('os-dialog');
  const openOsBtn = document.getElementById('openOsSelectorBtn');
  const closeOsBtn = document.getElementById('closeOsDialogBtn');

  if (osDialog && openOsBtn && closeOsBtn) {
    openOsBtn.addEventListener('click', () => osDialog.showModal());
    closeOsBtn.addEventListener('click', () => osDialog.close());
    attachBackdropDismiss(osDialog);

    osDialog.querySelectorAll('[data-close-dialog="true"]').forEach(item => {
      item.addEventListener('click', () => {
        osDialog.close();
        const targetId = item.getAttribute('href');
        const targetCard = targetId ? document.querySelector(targetId) : null;
        if (targetCard) {
          setTimeout(() => targetCard.scrollIntoView({ behavior: 'smooth' }), 100);
        }
      });
    });
  }

  // Mobile Guides Dialog
  const guideDialog = document.getElementById('guide-dialog');
  const guideContent = document.getElementById('guideDialogContent');
  const guideTitle = document.getElementById('guide-dialog-title');
  const closeGuideBtn = document.getElementById('closeGuideDialogBtn');
  const confirmGuideBtn = document.getElementById('confirmGuideBtn');
  const openAndroidBtn = document.getElementById('openAndroidGuideBtn');
  const openIosBtn = document.getElementById('openIosGuideBtn');

  if (guideDialog && guideContent) {
    if (closeGuideBtn) closeGuideBtn.addEventListener('click', () => guideDialog.close());
    if (confirmGuideBtn) confirmGuideBtn.addEventListener('click', () => guideDialog.close());
    attachBackdropDismiss(guideDialog);

    if (openAndroidBtn) {
      openAndroidBtn.addEventListener('click', () => {
        if (guideTitle) guideTitle.textContent = 'Panduan Instalasi J-GPT Liquid Glass di Android (APK)';
        guideContent.innerHTML = `
          <div class="guide-step">
            <h4>Langkah 1: Unduh & Pasang J-GPT-Android.apk</h4>
            <p>Klik tombol <strong>Unduh J-GPT Liquid Glass (.apk)</strong> pada kartu Android untuk memasang aplikasi asli J-GPT berdesain Liquid Glass.</p>
          </div>
          <div class="guide-step">
            <h4>Langkah 2: Izinkan Pemasangan APK</h4>
            <p>Jika diminta, buka <em>Setelan &gt; Keamanan</em> dan aktifkan izin memasang aplikasi dari browser atau pengelola berkas Anda.</p>
          </div>
          <div class="guide-step">
            <h4>Langkah 3: Jalankan Offline di HP atau Hubungkan ke Laptop</h4>
            <p>Buka <strong>Model Hub</strong> di dalam aplikasi J-GPT Android untuk memuat <strong>Qwen 2.5 WebGPU</strong> secara offline, atau sambungkan ke IP Wi-Fi lokal J-GPT Desktop (<code>http://IP-Laptop:18081/v1</code>).</p>
          </div>
        `;
        guideDialog.showModal();
      });
    }

    if (openIosBtn) {
      openIosBtn.addEventListener('click', () => {
        if (guideTitle) guideTitle.textContent = 'Panduan Aplikasi J-GPT Liquid Glass di iOS & iPadOS';
        guideContent.innerHTML = `
          <div class="guide-step">
            <h4>Langkah 1: Pasang Aplikasi Layar Penuh (PWA)</h4>
            <ol>
              <li>Buka <a href="app.html"><strong>Aplikasi J-GPT Liquid Glass</strong></a> lewat Safari di iPhone atau iPad.</li>
              <li>Ketuk tombol <em>Share</em> di bagian bawah Safari lalu pilih <strong>Add to Home Screen</strong>.</li>
              <li>Ikon resmi <strong>J-GPT</strong> akan muncul di layar utama dan berjalan layar penuh tanpa bar browser.</li>
            </ol>
          </div>
          <div class="guide-step">
            <h4>Langkah 2: Hubungkan ke Mesin AI Lokal Laptop (Wi-Fi LAN)</h4>
            <p>Di J-GPT Desktop (Mac/Windows/Linux), buka <strong>Model Hub</strong> lalu centang <strong>Bagikan ke HP (Wi-Fi lokal)</strong>. Masukkan alamat IP (contoh: <code>http://192.168.1.15:18081/v1</code>) pada menu <strong>Pengaturan</strong> di J-GPT iPhone Anda.</p>
          </div>
        `;
        guideDialog.showModal();
      });
    }
  }

  // Update v3.0.0 Dialog
  const updateDialog = document.getElementById('update-dialog');
  const openUpdateBtn = document.getElementById('openUpdateModalBtn');
  const navUpdateBtn = document.getElementById('navUpdateBtn');
  const closeUpdateBtn = document.getElementById('closeUpdateDialogBtn');
  const confirmUpdateBtn = document.getElementById('confirmUpdateBtn');

  if (updateDialog) {
    const showUpdate = () => updateDialog.showModal();
    if (openUpdateBtn) openUpdateBtn.addEventListener('click', showUpdate);
    if (navUpdateBtn) navUpdateBtn.addEventListener('click', showUpdate);
    if (closeUpdateBtn) closeUpdateBtn.addEventListener('click', () => updateDialog.close());
    attachBackdropDismiss(updateDialog);

    if (confirmUpdateBtn) {
      confirmUpdateBtn.addEventListener('click', () => {
        updateDialog.close();
        const downloadSection = document.getElementById('unduh');
        if (downloadSection) {
          setTimeout(() => downloadSection.scrollIntoView({ behavior: 'smooth' }), 100);
        }
      });
    }
  }
}

/**
 * Helper Keyboard Arrow Navigation for ARIA Tablists (modern-web-guidance: tabs)
 */
function bindTablistKeyboard(tabs, onSelect) {
  tabs.forEach((tab, index) => {
    tab.addEventListener('keydown', (e) => {
      let nextIdx = null;
      if (e.key === 'ArrowRight') nextIdx = (index + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (index - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabs.length - 1;

      if (nextIdx !== null) {
        e.preventDefault();
        tabs[nextIdx].focus();
        onSelect(tabs[nextIdx]);
      }
    });
  });
}

/**
 * 3. Filter Kategori Katalog Model Bahasa Indonesia
 */
function initModelFilterTabs() {
  const filterTabs = Array.from(document.querySelectorAll('.filter-tab-btn'));
  const cards = Array.from(document.querySelectorAll('#modelCardsGrid .model-spec-card'));
  const grid = document.getElementById('modelCardsGrid');

  if (!filterTabs.length || !cards.length) return;

  function selectFilter(selectedTab) {
    const filterKey = selectedTab.getAttribute('data-filter') || 'all';
    filterTabs.forEach(t => {
      const isSelected = t === selectedTab;
      t.setAttribute('aria-selected', String(isSelected));
      t.setAttribute('tabindex', isSelected ? '0' : '-1');
    });

    if (grid && selectedTab.id) {
      grid.setAttribute('aria-labelledby', selectedTab.id);
    }

    cards.forEach(card => {
      const cats = (card.getAttribute('data-categories') || '').split(' ');
      const show = filterKey === 'all' || cats.includes(filterKey);
      card.hidden = !show;
    });
  }

  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => selectFilter(tab));
  });
  bindTablistKeyboard(filterTabs, selectFilter);
}

/**
 * 4. Kalkulator Kebutuhan RAM (Hanya Model Fasih Bahasa Indonesia)
 */
function initRamCalculator() {
  const tabs = Array.from(document.querySelectorAll('.ram-tab-btn'));
  const panel = document.getElementById('calculatorResultPanel');
  const resRamLabel = document.getElementById('resRamLabel');
  const resStatusTag = document.getElementById('resStatusTag');
  const resDesc = document.getElementById('resDesc');
  const resTagsContainer = document.getElementById('resTagsContainer');
  const resAdviceBox = document.getElementById('resAdviceBox');

  if (!tabs.length || !resRamLabel || !resStatusTag) return;

  const ramData = {
    '4': {
      label: 'RAM 4 GB Terpilih',
      status: 'Mode Hemat Memori (Fasih Indonesia)',
      desc: 'Menjalankan model multibahasa ultra-ringan Qwen 2.5 yang tetap rapi berbahasa Indonesia pada laptop standar atau smartphone.',
      models: ['Qwen 2.5 (1.5B Q4)', 'Qwen 2.5 (0.5B Instruct)'],
      advice: '<strong>Tips Kinerja:</strong> Tutup aplikasi latar belakang berat agar sistem tidak memakai swap disk saat memuat model 1.5B.'
    },
    '8': {
      label: 'RAM 8 GB Terpilih',
      status: 'Ideal untuk Laptop Harian & Mobile',
      desc: 'Menjalankan model multibahasa 3B hingga 4B dengan kecepatan tinggi, hemat baterai, dan Bahasa Indonesia yang sangat lancar.',
      models: ['Gemma 3 (4B Q4)', 'Qwen 2.5 (3B Instruct)', 'SeaLLMs v3 (7B Q3)'],
      advice: '<strong>Tips Kinerja:</strong> Pada laptop dengan RAM 8 GB, tutup tab browser berlebih saat menjalankan model 4B agar performa token per detik tetap stabil.'
    },
    '16': {
      label: 'RAM 16 GB Terpilih',
      status: 'Standar Emas Bahasa Indonesia & Coding',
      desc: 'Kapasitas paling ideal untuk Sahabat-AI v1 (9B), SeaLLMs v3 (7B), dan Qwen 2.5 Coder (7B) untuk penulisan dokumen formal maupun pemrograman.',
      models: ['Sahabat-AI v1 (9B Q4)', 'SeaLLMs v3 (7B Instruct)', 'DeepSeek-R1 Qwen (7B)', 'Qwen 2.5 Coder (7B)'],
      advice: '<strong>Tips Kinerja:</strong> Pada Mac Apple Silicon (M1-M4), Unified Memory memungkinkan Sahabat-AI 9B berjalan di atas 35 token per detik.'
    },
    '32': {
      label: 'RAM 32 GB+ Terpilih',
      status: 'Workstation & Penalaran Mendalam',
      desc: 'Mampu menjalankan model 12B hingga 14B dengan presisi tinggi (Q6/Q8), analisis dokumen PDF ratusan halaman, dan penalaran rumit.',
      models: ['DeepSeek-R1 Qwen (14B)', 'Gemma 3 (12B Q6)', 'Qwen 2.5 Coder (14B)', 'Sahabat-AI v1 (9B Q8)'],
      advice: '<strong>Tips Kinerja:</strong> Sangat optimal untuk workstation dengan GPU NVIDIA 12-24 GB VRAM atau MacBook Pro / Mac Studio dengan RAM besar.'
    }
  };

  function selectRamTab(selectedTab) {
    tabs.forEach(t => {
      const isSelected = t === selectedTab;
      t.classList.toggle('active', isSelected);
      t.setAttribute('aria-selected', String(isSelected));
      t.setAttribute('tabindex', isSelected ? '0' : '-1');
    });

    if (panel && selectedTab.id) {
      panel.setAttribute('aria-labelledby', selectedTab.id);
    }

    const data = ramData[selectedTab.getAttribute('data-ram')];
    if (!data) return;

    resRamLabel.textContent = data.label;
    resStatusTag.textContent = data.status;
    resDesc.textContent = data.desc;
    resAdviceBox.innerHTML = data.advice;

    resTagsContainer.innerHTML = '';
    data.models.forEach(modelName => {
      const tag = document.createElement('span');
      tag.className = 'model-tag-item';
      tag.textContent = modelName;
      resTagsContainer.appendChild(tag);
    });
  }

  tabs.forEach(tab => tab.addEventListener('click', () => selectRamTab(tab)));
  bindTablistKeyboard(tabs, selectRamTab);
}

/**
 * 5. Navigasi Mobile Responsif
 */
function initMobileNav() {
  const toggleBtn = document.getElementById('mobileNavToggle');
  const primaryNav = document.getElementById('primaryNav');

  if (!toggleBtn || !primaryNav) return;

  toggleBtn.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    toggleBtn.setAttribute('aria-expanded', String(!isExpanded));
    primaryNav.classList.toggle('nav-open');
  });

  primaryNav.querySelectorAll('.nav-link, .btn').forEach(link => {
    link.addEventListener('click', () => {
      primaryNav.classList.remove('nav-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/**
 * 6. Simulator Liquid Glass J-GPT v3.0.0 (HTML-Safe Atomic Token Streaming)
 */
function initInteractiveSimulator() {
  const modelButtons = Array.from(document.querySelectorAll('.liquid-model-btn'));
  const mobileSelect = document.getElementById('mobileModelSelect');
  const mobileTelemetry = document.getElementById('mobileTelemetryStat');
  const resetChatBtn = document.getElementById('resetChatBtn');

  const activeModelName = document.getElementById('activeModelName');
  const activeModelTag = document.getElementById('activeModelTag');
  const mockRamStat = document.getElementById('mockRamStat');
  const mockSpeedStat = document.getElementById('mockSpeedStat');

  const chatStream = document.getElementById('mockChatStream');
  const chatForm = document.getElementById('mockChatForm');
  const userInput = document.getElementById('mockUserInput');
  const promptChips = document.querySelectorAll('.prompt-chip');

  if (!chatForm || !userInput || !chatStream) return;

  const initialChatMarkup = chatStream.innerHTML;
  let activeStreamTimer = null;

  const modelConfigs = {
    sahabat: {
      name: 'Sahabat-AI v1 (9B)',
      tag: 'Q4_K_M • 5.4 GB • Bahasa Indonesia',
      badge: 'J-GPT (Sahabat-AI v1)',
      ram: '6.2 GB / 16 GB',
      speed: '44 tok/detik',
      shortStat: '44 tok/s • 5.4 GB'
    },
    gemma3: {
      name: 'Gemma 3 (4B)',
      tag: 'Q4_K_M • 2.6 GB • 128K Konteks',
      badge: 'J-GPT (Gemma 3 4B)',
      ram: '3.8 GB / 16 GB',
      speed: '56 tok/detik',
      shortStat: '56 tok/s • 2.6 GB'
    },
    qwen25: {
      name: 'Qwen 2.5 (3B / 7B)',
      tag: 'Q4_K_M • 2.1 GB • Multibahasa',
      badge: 'J-GPT (Qwen 2.5)',
      ram: '3.4 GB / 16 GB',
      speed: '52 tok/detik',
      shortStat: '52 tok/s • 2.1 GB'
    },
    seallm: {
      name: 'SeaLLMs v3 (7B)',
      tag: 'Q4_K_M • 4.5 GB • Asia Tenggara',
      badge: 'J-GPT (SeaLLMs v3)',
      ram: '5.5 GB / 16 GB',
      speed: '39 tok/detik',
      shortStat: '39 tok/s • 4.5 GB'
    },
    deepseek: {
      name: 'DeepSeek-R1 Qwen (7B)',
      tag: 'Q4_K_M • 4.7 GB • Penalaran',
      badge: 'J-GPT (DeepSeek-R1)',
      ram: '5.9 GB / 16 GB',
      speed: '34 tok/detik',
      shortStat: '34 tok/s • 4.7 GB'
    },
    qwencoder: {
      name: 'Qwen 2.5 Coder (7B)',
      tag: 'Q4_K_M • 4.7 GB • Coding ID',
      badge: 'J-GPT (Qwen Coder)',
      ram: '5.8 GB / 16 GB',
      speed: '37 tok/detik',
      shortStat: '37 tok/s • 4.7 GB'
    }
  };

  let currentModelKey = 'sahabat';

  function switchModel(modelKey, announce = true) {
    const cfg = modelConfigs[modelKey];
    if (!cfg) return;

    currentModelKey = modelKey;
    modelButtons.forEach(btn => {
      const isActive = btn.getAttribute('data-model') === modelKey;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    if (mobileSelect && mobileSelect.value !== modelKey) {
      mobileSelect.value = modelKey;
    }
    if (activeModelName) activeModelName.textContent = cfg.name;
    if (activeModelTag) activeModelTag.textContent = cfg.tag;
    if (mockRamStat) mockRamStat.textContent = cfg.ram;
    if (mockSpeedStat) mockSpeedStat.textContent = cfg.speed;
    if (mobileTelemetry) mobileTelemetry.textContent = cfg.shortStat;

    if (announce) {
      appendSystemNotice(`Model lokal aktif beralih ke ${cfg.name}`);
    }
  }

  modelButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-model');
      if (key && key !== currentModelKey) switchModel(key, true);
    });
  });

  if (mobileSelect) {
    mobileSelect.addEventListener('change', (e) => {
      switchModel(e.target.value, true);
    });
  }

  if (resetChatBtn) {
    resetChatBtn.addEventListener('click', () => {
      if (activeStreamTimer) {
        clearInterval(activeStreamTimer);
        activeStreamTimer = null;
      }
      chatStream.innerHTML = initialChatMarkup;
      chatStream.scrollTop = 0;
    });
  }

  promptChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const promptText = chip.getAttribute('data-prompt');
      if (promptText) {
        userInput.value = promptText;
        triggerSubmit();
      }
    });
  });

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    triggerSubmit();
  });

  function triggerSubmit() {
    const text = userInput.value.trim();
    if (!text) return;

    // Hentikan animasi streaming lama jika pengguna mengirim pesan baru
    if (activeStreamTimer) {
      clearInterval(activeStreamTimer);
      activeStreamTimer = null;
      chatStream.querySelectorAll('.streaming-cursor').forEach(el => el.remove());
    }

    appendUserMessage(text);
    userInput.value = '';
    simulateBotResponse(text);
  }

  function appendUserMessage(text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message user-msg';
    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';
    bubble.textContent = text;
    msgDiv.appendChild(bubble);
    chatStream.appendChild(msgDiv);
    chatStream.scrollTop = chatStream.scrollHeight;
  }

  function appendSystemNotice(text) {
    const noticeDiv = document.createElement('div');
    noticeDiv.className = 'sim-system-notice';
    noticeDiv.textContent = text;
    chatStream.appendChild(noticeDiv);
    chatStream.scrollTop = chatStream.scrollHeight;
  }

  // Memecah HTML menjadi token atomik (tag HTML utuh atau potongan teks) agar tag tidak pernah terpotong
  function tokenizeSafeHtml(html) {
    const tokens = [];
    const parts = html.split(/(<[^>]+>)/g);
    parts.forEach(part => {
      if (!part) return;
      if (part.startsWith('<') && part.endsWith('>')) {
        tokens.push(part);
      } else {
        const words = part.match(/\S+\s*/g) || [part];
        tokens.push(...words);
      }
    });
    return tokens;
  }

  function simulateBotResponse(query) {
    const cfg = modelConfigs[currentModelKey] || modelConfigs.sahabat;

    const botMsgDiv = document.createElement('div');
    botMsgDiv.className = 'message bot-msg';
    botMsgDiv.innerHTML = `
      <div class="msg-author">
        <span class="bot-badge">${escapeHtml(cfg.badge)}</span>
        <span class="meta-timestamp">${escapeHtml(cfg.speed)} • 100% Offline</span>
      </div>
      <div class="msg-bubble">
        <span class="bot-text"></span><span class="streaming-cursor" aria-hidden="true"></span>
      </div>
    `;
    chatStream.appendChild(botMsgDiv);
    chatStream.scrollTop = chatStream.scrollHeight;

    const botTextEl = botMsgDiv.querySelector('.bot-text');
    const cursorEl = botMsgDiv.querySelector('.streaming-cursor');
    const replyHtml = generateSimulatedReply(query, cfg.name);
    const tokens = tokenizeSafeHtml(replyHtml);

    let idx = 0;
    let built = '';
    activeStreamTimer = setInterval(() => {
      // Gabungkan 2 token sekaligus agar mengalir cepat seperti inferensi lokal
      for (let step = 0; step < 2 && idx < tokens.length; step++) {
        built += tokens[idx++];
      }
      botTextEl.innerHTML = built;
      chatStream.scrollTop = chatStream.scrollHeight;

      if (idx >= tokens.length) {
        if (cursorEl) cursorEl.remove();
        clearInterval(activeStreamTimer);
        activeStreamTimer = null;
      }
    }, 36);
  }

  function generateSimulatedReply(query, modelName) {
    const q = query.toLowerCase();

    if (q.includes('sahabat') || q.includes('gemma') || q.includes('banding')) {
      return `Perbandingan singkat pada <strong>J-GPT v3.0.0</strong>:<br>
        <ul class="msg-list">
          <li><strong>Sahabat-AI v1 (9B):</strong> Pilihan terbaik untuk tata bahasa Indonesia alami, surat resmi, dan pemahaman konteks lokal Nusantara.</li>
          <li><strong>Gemma 3 (4B):</strong> Lebih ringan untuk laptop RAM 8 GB, respons sangat cepat, dan mendukung konteks panjang hingga 128K token.</li>
        </ul>`;
    }

    if (q.includes('python') || q.includes('kode') || q.includes('code')) {
      return `Berikut contoh fungsi Python yang ditulis secara lokal oleh <strong>${escapeHtml(modelName)}</strong>:
        <pre class="sim-code-block"><code>def saring_unik(daftar):
    """Menghapus duplikat sambil menjaga urutan asli."""
    hasil = []
    terlihat = set()
    for item in daftar:
        if item not in terlihat:
            terlihat.add(item)
            hasil.append(item)
    return hasil

print(saring_unik(["J-GPT", "Lokal", "J-GPT", "Offline"]))</code></pre>
        Semua analisis kode berjalan 100% di mesin Anda tanpa koneksi cloud.`;
    }

    if (q.includes('ram') || q.includes('minimal') || q.includes('spek')) {
      return `Panduan RAM untuk <strong>J-GPT v3.0.0</strong> (model fasih Bahasa Indonesia):<br>
        <ul class="msg-list">
          <li><strong>RAM 4 GB:</strong> Qwen 2.5 (1.5B Q4) berjalan lancar.</li>
          <li><strong>RAM 8 GB:</strong> Gemma 3 (4B) atau Qwen 2.5 (3B).</li>
          <li><strong>RAM 16 GB:</strong> Sahabat-AI v1 (9B), SeaLLMs v3 (7B), dan Qwen 2.5 Coder.</li>
        </ul>`;
    }

    if (q.includes('gguf') || q.includes('cpu')) {
      return `Format <strong>GGUF</strong> memungkinkan <strong>J-GPT</strong> memetakan bobot model langsung ke memori RAM (mmap) dan menjalankannya lewat instruksi CPU (AVX2) maupun GPU (Apple Metal / NVIDIA CUDA) secara offline tanpa perlu internet.`;
    }

    return `Diterima oleh <strong>${escapeHtml(modelName)}</strong> di <strong>J-GPT v3.0.0</strong>:<br><br>
      Pertanyaan Anda ("<em>${escapeHtml(query)}</em>") diproses dengan arsitektur lokal tanpa mengirim data ke server eksternal. Unduh J-GPT v3.0.0 di bawah untuk menjalankan model penuh secara offline di perangkat Anda.`;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    }[m]));
  }
}

/**
 * 7. Kotak Pesan Khusus Laporan Bug & Usul Fitur (#laporan)
 * Accessible validation via :user-invalid + ARIA sync + WeakMap fallback
 */
function initFeedbackBox() {
  const form = document.getElementById('feedbackForm');
  const typeBtns = Array.from(document.querySelectorAll('.fb-type-btn'));
  const deviceSelect = document.getElementById('fbDevice');
  const categorySelect = document.getElementById('fbCategory');
  const nameInput = document.getElementById('fbName');
  const titleInput = document.getElementById('fbTitle');
  const detailInput = document.getElementById('fbDetail');
  const charCount = document.getElementById('fbCharCount');
  const copyBtn = document.getElementById('fbCopyBtn');
  const statusBanner = document.getElementById('fbStatusBanner');
  const historyList = document.getElementById('fbHistoryList');
  const clearHistoryBtn = document.getElementById('fbClearHistoryBtn');

  if (!form || !titleInput || !detailInput) return;

  const FB_STORAGE_KEY = 'jgpt_v32_feedback_history';
  let activeType = 'bug';

  // Auto-select device from user agent
  if (deviceSelect) {
    const ua = navigator.userAgent.toLowerCase();
    if (ua.includes('iphone') || ua.includes('ipad')) deviceSelect.value = 'iOS & iPadOS';
    else if (ua.includes('android')) deviceSelect.value = 'Android';
    else if (ua.includes('mac')) deviceSelect.value = 'macOS';
    else if (ua.includes('win')) deviceSelect.value = 'Windows';
    else if (ua.includes('linux')) deviceSelect.value = 'Linux';
  }

  // Accessible Error Announcement & :user-invalid ARIA sync (modern-web-guidance)
  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(id => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.classList.add('visually-hidden');
  document.body.append(announcer);
  let announceTimer;
  let announcedField;

  const spokenText = (node) => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach(n => n.remove());
    copy.querySelectorAll('[role="img"][aria-label]').forEach(n => n.replaceWith(`${n.getAttribute('aria-label')}: `));
    return copy.textContent.replace(/\s+/g, ' ').trim();
  };

  const announceError = (el) => {
    const errEl = document.getElementById(el.dataset.error);
    if (!errEl) return;
    const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announcedField = el;
    announceTimer = setTimeout(() => { announcer.textContent = label + spokenText(errEl); }, 500);
  };

  const supportsUserInvalid = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('selector(:user-invalid)');
  const dirtyMap = new WeakMap();
  const flagged = new WeakSet();
  const announced = new WeakSet();

  const syncAria = (el, shouldAnnounce = false) => {
    if (!el.matches?.('input, select, textarea')) return;
    const isInvalid = (supportsUserInvalid && el.matches(':user-invalid')) || el.classList.contains('user-invalid-fallback');

    if (isInvalid) {
      if (shouldAnnounce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = '';
      }
    }
  };

  const updateFallbackField = (el) => {
    if (!el.validity) return;
    const valid = el.validity.valid;
    if (valid) {
      el.classList.remove('user-invalid-fallback');
      if (!supportsUserInvalid) el.classList.add('user-valid-fallback');
    } else if (!supportsUserInvalid) {
      el.classList.add('user-invalid-fallback');
      el.classList.remove('user-valid-fallback');
    }
  };

  form.querySelectorAll('input, select, textarea').forEach(el => {
    el.setAttribute('aria-invalid', 'false');
    syncAria(el);
  });

  form.addEventListener('blur', (e) => {
    if (e.target.validity) {
      const st = dirtyMap.get(e.target) || { interacted: false, blurred: false };
      st.blurred = true;
      dirtyMap.set(e.target, st);
      if (st.interacted) updateFallbackField(e.target);
    }
    syncAria(e.target, true);
  }, true);

  form.addEventListener('input', (e) => {
    if (e.target.validity) {
      const st = dirtyMap.get(e.target) || { interacted: false, blurred: false };
      st.interacted = true;
      dirtyMap.set(e.target, st);
      if (e.target.validity.valid || st.blurred) updateFallbackField(e.target);
    }
    if (e.target.hasAttribute('aria-invalid')) syncAria(e.target);
  });

  form.addEventListener('change', (e) => syncAria(e.target, true), true);

  // Live character counter
  if (charCount) {
    detailInput.addEventListener('input', () => {
      charCount.textContent = `${detailInput.value.length} / 1200`;
    });
  }

  // Toggle Bug vs Feature mode
  typeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeType = btn.getAttribute('data-fb-type') || 'bug';
      typeBtns.forEach(b => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });
      if (categorySelect) {
        categorySelect.value = activeType === 'bug'
          ? 'Bug Model AI / Unduhan GGUF'
          : 'Usul Fitur Aplikasi Baru';
      }
    });
  });

  function validateAllFields() {
    let firstInvalid = null;
    [titleInput, detailInput].forEach(el => {
      el.classList.toggle('user-invalid-fallback', !el.validity.valid);
      el.classList.toggle('user-valid-fallback', el.validity.valid);
      if (!el.validity.valid && !firstInvalid) firstInvalid = el;
      announced.add(el);
      syncAria(el);
    });
    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  function buildReportPayload() {
    const sender = (nameInput?.value || '').trim() || 'Pengguna J-GPT';
    const device = deviceSelect?.value || 'Tidak disebutkan';
    const category = categorySelect?.value || 'Umum';
    const title = titleInput.value.trim();
    const detail = detailInput.value.trim();
    const tagPrefix = activeType === 'bug' ? '[Bug]' : '[Usul]';
    const labelParam = activeType === 'bug' ? 'bug' : 'enhancement';

    const bodyText = [
      `### ${activeType === 'bug' ? 'Laporan Bug J-GPT' : 'Usul Fitur / Keinginan J-GPT'}`,
      `- **Versi:** J-GPT v3.2.0`,
      `- **Pelapor:** ${sender}`,
      `- **Perangkat:** ${device}`,
      `- **Kategori:** ${category}`,
      '',
      '### Detail Pesan',
      detail
    ].join('\n');

    const githubUrl = `https://github.com/jaiMpaJaix/JGPT-Offline-V2/issues/new?title=${encodeURIComponent(`${tagPrefix} ${title}`)}&labels=${encodeURIComponent(labelParam)}&body=${encodeURIComponent(bodyText)}`;

    return { sender, device, category, title, detail, type: activeType, bodyText, githubUrl };
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(FB_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function saveHistoryItem(item) {
    const list = loadHistory();
    list.unshift({
      type: item.type,
      title: item.title,
      device: item.device,
      category: item.category,
      date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
    });
    try {
      localStorage.setItem(FB_STORAGE_KEY, JSON.stringify(list.slice(0, 8)));
    } catch (_) {}
    renderHistory();
  }

  function renderHistory() {
    if (!historyList) return;
    const items = loadHistory();
    if (clearHistoryBtn) clearHistoryBtn.hidden = items.length === 0;
    if (!items.length) {
      historyList.innerHTML = '<p class="fb-empty-note">Belum ada laporan atau usul yang dikirim dari perangkat ini.</p>';
      return;
    }
    historyList.innerHTML = '';
    items.forEach(item => {
      const card = document.createElement('div');
      card.className = 'fb-history-item';
      const top = document.createElement('div');
      top.className = 'fb-history-top';

      const badge = document.createElement('span');
      badge.className = `fb-history-badge ${item.type === 'bug' ? 'is-bug' : ''}`;
      badge.textContent = item.type === 'bug' ? 'Bug' : 'Usul Fitur';

      const dateEl = document.createElement('span');
      dateEl.className = 'fb-history-date';
      dateEl.textContent = item.date;

      const titleEl = document.createElement('div');
      titleEl.className = 'fb-history-title';
      titleEl.textContent = item.title;

      const metaEl = document.createElement('div');
      metaEl.className = 'fb-history-meta';
      metaEl.textContent = `${item.device} • ${item.category}`;

      top.append(badge, dateEl);
      card.append(top, titleEl, metaEl);
      historyList.appendChild(card);
    });
  }

  function showStatus(msg) {
    if (!statusBanner) return;
    statusBanner.textContent = msg;
    statusBanner.hidden = false;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateAllFields()) return;
    const payload = buildReportPayload();
    saveHistoryItem(payload);
    showStatus('Laporan tersimpan! Halaman GitHub Issues telah disiapkan dengan format lengkap Anda.');
    window.open(payload.githubUrl, '_blank', 'noopener,noreferrer');
    form.reset();
    if (charCount) charCount.textContent = '0 / 1200';
    [titleInput, detailInput].forEach(el => {
      el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
    });
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      if (!validateAllFields()) return;
      const payload = buildReportPayload();
      saveHistoryItem(payload);
      try {
        await navigator.clipboard.writeText(`${payload.type === 'bug' ? '[Bug]' : '[Usul]'} ${payload.title}\n\n${payload.bodyText}`);
        showStatus('Format laporan berhasil disalin ke clipboard! Anda bisa menempelkannya langsung ke komentar atau pesan pengembang.');
      } catch (_) {
        showStatus('Laporan tercatat di riwayat. Jika penyalinan otomatis diblokir browser, klik Kirim ke GitHub Issues.');
      }
    });
  }

  if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', () => {
      try { localStorage.removeItem(FB_STORAGE_KEY); } catch (_) {}
      renderHistory();
    });
  }

  renderHistory();
}
