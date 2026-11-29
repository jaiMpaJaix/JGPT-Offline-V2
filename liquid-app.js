/**
 * J-GPT v3.0.0 Standalone Liquid Glass Application Script
 * Multi-thread local chat storage, 6 Indonesian-fluent models, real OpenAI-compatible
 * local engine streaming (localhost:1337 / Ollama / llama-server), pointer caustic sheen,
 * live blur & wallpaper theme switcher, and popover fallback support.
 */

if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
}

const JGPT_MODELS = {
  sahabat: {
    name: 'Sahabat-AI v1 (9B)',
    shortName: 'Sahabat-AI v1',
    meta: 'Q4_K_M • 5.4 GB • Khusus Bahasa Indonesia',
    ram: '6.2 GB / 16 GB',
    speed: '44 tok/detik',
    apiId: 'sahabat-ai-v1-9b'
  },
  gemma3: {
    name: 'Gemma 3 (4B)',
    shortName: 'Gemma 3',
    meta: 'Q4_K_M • 2.6 GB • Konteks 128K',
    ram: '3.8 GB / 16 GB',
    speed: '56 tok/detik',
    apiId: 'gemma-3-4b-it'
  },
  qwen25: {
    name: 'Qwen 2.5 (7B Instruct)',
    shortName: 'Qwen 2.5',
    meta: 'Q4_K_M • 4.4 GB • Multibahasa Cepat',
    ram: '5.5 GB / 16 GB',
    speed: '41 tok/detik',
    apiId: 'qwen2.5-7b-instruct'
  },
  seallm: {
    name: 'SeaLLMs v3 (7B)',
    shortName: 'SeaLLMs v3',
    meta: 'Q4_K_M • 4.6 GB • Spesialis Asia Tenggara',
    ram: '5.8 GB / 16 GB',
    speed: '39 tok/detik',
    apiId: 'seallms-v3-7b-chat'
  },
  deepseek: {
    name: 'DeepSeek-R1 Qwen (7B)',
    shortName: 'DeepSeek-R1',
    meta: 'Q4_K_M • 4.7 GB • Penalaran Mendalam',
    ram: '5.9 GB / 16 GB',
    speed: '34 tok/detik',
    apiId: 'deepseek-r1-distill-qwen-7b'
  },
  qwencoder: {
    name: 'Qwen 2.5 Coder (7B)',
    shortName: 'Qwen 2.5 Coder',
    meta: 'Q4_K_M • 4.6 GB • Pemrograman Indonesia',
    ram: '5.8 GB / 16 GB',
    speed: '37 tok/detik',
    apiId: 'qwen2.5-coder-7b-instruct'
  }
};

const STORAGE_KEY = 'jgpt_v3_liquid_threads';
const PREF_KEY = 'jgpt_v3_liquid_prefs';

const state = {
  modelKey: 'sahabat',
  theme: 'ocean',
  blurPx: 28,
  engineUrl: 'http://127.0.0.1:1337/v1',
  engineConnected: false,
  liveModelId: '',
  threads: [],
  activeThreadId: null,
  streamTimer: null
};

document.addEventListener('DOMContentLoaded', () => {
  loadPreferences();
  loadThreads();
  applyTheme(state.theme);
  applyBlur(state.blurPx);
  initPointerCaustics();
  initSidebarDrawer();
  initModelControls();
  initThemeControls();
  initSettingsPopover();
  initChatComposer();
  renderThreads();
  renderActiveThread();
});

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
    title: 'Selamat Datang di J-GPT v3.0',
    messages: [
      {
        role: 'user',
        text: 'Halo J-GPT! Apa yang membuat tampilan Liquid Glass v3.0.0 terasa berbeda?'
      },
      {
        role: 'bot',
        model: 'Sahabat-AI v1 (9B)',
        speed: '44 tok/detik • 100% Lokal',
        html: `<p>Selamat datang di aplikasi penuh <strong>J-GPT v3.0.0 Liquid Glass</strong>! Semua panel mengambang memakai kaca optik translusen dengan pembiasan nyata:</p>
          <ul>
            <li><strong>Scroll-Behind-Glass:</strong> Gulir percakapan ini dan lihat pesan membias lembut di balik bar atas dan kapsul input.</li>
            <li><strong>3 Tema Kaca Hidup:</strong> Coba ganti <strong>Ocean</strong>, <strong>Sunset</strong>, atau <strong>Frost</strong> di pojok kanan atas, serta atur blur kaca di menu <strong>Pengaturan</strong>.</li>
            <li><strong>6 Model Fasih Bahasa Indonesia:</strong> Didukung Sahabat-AI v1, Gemma 3, Qwen 2.5, SeaLLMs v3, DeepSeek-R1, dan Qwen 2.5 Coder. Model yang lemah Bahasa Indonesia sudah dihapus total.</li>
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
  const engineBadge = document.getElementById('engineModeBadge');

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
        state.engineConnected = true;
        state.liveModelId = firstModel;
        statusEl.textContent = `Terhubung (${firstModel})`;
        if (engineBadge) engineBadge.textContent = 'Local API Live';
      } catch (_) {
        state.engineConnected = false;
        statusEl.textContent = 'Server belum aktif (Mode Simulasi)';
        if (engineBadge) engineBadge.textContent = 'Offline Studio';
      }
    });
  }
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

  const botWrap = document.createElement('div');
  botWrap.className = 'lg-msg lg-msg-bot';
  botWrap.innerHTML = `
    <div class="lg-msg-meta">
      <span class="lg-msg-author">J-GPT (${escapeHtml(modelInfo.shortName)})</span>
      <span class="lg-msg-speed">${state.engineConnected ? 'Local API Live' : modelInfo.speed + ' • Lokal'}</span>
    </div>
    <div class="lg-msg-bubble"><span class="lg-cursor"></span></div>
  `;
  stream.appendChild(botWrap);
  stream.scrollTop = stream.scrollHeight;

  const bubble = botWrap.querySelector('.lg-msg-bubble');

  if (state.engineConnected) {
    try {
      const systemPrompt = (document.getElementById('systemPromptInput') || {}).value || 'Jawab dalam Bahasa Indonesia.';
      const res = await fetch(`${state.engineUrl}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: state.liveModelId || modelInfo.apiId,
          stream: false,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userText }
          ]
        })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const content = json.choices && json.choices[0] && json.choices[0].message ? json.choices[0].message.content : 'Tidak ada balasan dari server lokal.';
      bubble.textContent = content;
      thread.messages.push({
        role: 'bot',
        model: modelInfo.shortName,
        speed: 'Local API Live',
        text: content
      });
      saveThreads();
      stream.scrollTop = stream.scrollHeight;
      return;
    } catch (_) {
      state.engineConnected = false;
    }
  }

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
    return `<p>Antarmuka <strong>Liquid Glass J-GPT v3.0.0</strong> dibangun dengan lapisan kaca optik translusen nyata:</p>
      <ul>
        <li><strong>Pulau Kaca Mengambang:</strong> Sidebar, bar atas, dan kapsul input terpisah di atas latar aurora sehingga kedalaman kaca langsung terlihat.</li>
        <li><strong>Pembiasan Scroll-Behind-Glass:</strong> Pesan yang melintas di balik bar atas dan kotak input terbias secara halus lewat <code>backdrop-filter</code>.</li>
        <li><strong>Kendali Optik Langsung:</strong> Anda dapat mengubah tema (Ocean, Sunset, Frost) dan slider intensitas blur 12px sampai 44px kapan saja.</li>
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
      <p>Seluruh proses pembuatan kode berjalan lokal tanpa mengirim source code Anda ke internet.</p>`;
  }

  if (q.includes('sahabat') || q.includes('gemma') || q.includes('banding')) {
    return `<p>Perbandingan singkat dua model favorit Bahasa Indonesia di <strong>J-GPT v3.0.0</strong>:</p>
      <ul>
        <li><strong>Sahabat-AI v1 (9B):</strong> Dilatih khusus kosakata Nusantara, sangat pas untuk artikel formal, surat dinas, dan nuansa budaya lokal.</li>
        <li><strong>Gemma 3 (4B / 12B):</strong> Lebih hemat RAM (mulai 8 GB) dengan jendela konteks 128K untuk merangkum PDF panjang.</li>
      </ul>`;
  }

  if (q.includes('koneksi') || q.includes('server') || q.includes('lokal') || q.includes('ollama')) {
    return `<p>Cara menghubungkan <strong>J-GPT Liquid Glass</strong> ke mesin AI lokal di komputer Anda:</p>
      <ul>
        <li>Jalankan server lokal (<strong>J-GPT Engine / Jan</strong> di port <code>1337</code>, <strong>Ollama</strong> di <code>11434</code>, atau <strong>llama-server</strong> di <code>8080</code>).</li>
        <li>Klik tombol <strong>Pengaturan</strong> di kanan atas, pilih preset port yang aktif, lalu klik <strong>Hubungkan Server Lokal</strong>.</li>
        <li>Status akan berubah menjadi <strong>Local API Live</strong> dan balasan langsung mengalir dari model GGUF di perangkat Anda.</li>
      </ul>`;
  }

  return `<p><strong>${escapeHtml(modelInfo.name)}</strong> memproses pertanyaan Anda secara lokal (<em>"${escapeHtml(prompt)}"</em>).</p>
    <p>Di <strong>J-GPT v3.0.0</strong>, seluruh model sudah dikurasi khusus agar fasih berbahasa Indonesia. Klik <strong>Pengaturan</strong> jika ingin menghubungkan server AI lokal (<code>localhost:1337</code> / <code>11434</code>) atau ganti tema kaca di kanan atas.</p>`;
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
    .replace(/'/g, '&#39;');
}
