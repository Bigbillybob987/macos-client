// os.js — MiniDock OS (advanced overlay)
// Author: Generated for Bigbillybob987
// Features: overlay dock, multiple resizable windows, themes, wallpaper, app store,
// quick launcher (Ctrl/Cmd+K), tab cloaker presets, import/export, persistence, error handling.

// Immediately-executed function to avoid polluting page globals.
(function () {
  if (window.__minidock_loaded) {
    // If already loaded, toggle visibility
    const root = document.getElementById('__minidock_root');
    if (root) root.classList.toggle('minidock-hidden');
    return;
  }
  window.__minidock_loaded = true;

  /* ========== Configuration & Defaults ========== */
  const STORAGE_KEY = 'minidock:os:v1';
  const DEFAULT_THEME = 'dark';

  // Built-in games/apps (you can edit URLs after deploying)
  const BUILTIN_APPS = [
    { id: '1v1', name: '1v1.lol', url: 'https://1v1.lol/', icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect rx="12" width="64" height="64" fill="%232b6fb2"/><text x="50%" y="56%" font-size="20" text-anchor="middle" fill="white" font-family="Arial">1v1</text></svg>' },
    { id: 'slope', name: 'Slope', url: 'https://slope-game.com/', icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect rx="12" width="64" height="64" fill="%23e04f5f"/><text x="50%" y="56%" font-size="18" text-anchor="middle" fill="white" font-family="Arial">Slope</text></svg>' },
    { id: 'drift', name: 'Drift Hunters', url: 'https://drift-hunters.com/', icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect rx="12" width="64" height="64" fill="%233f7f3f"/><text x="50%" y="56%" font-size="10" text-anchor="middle" fill="white" font-family="Arial">Drift Hunters</text></svg>' },
    { id: 'retro', name: 'Retro Bowl', url: 'https://www.retrounblocked.example/', icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect rx="12" width="64" height="64" fill="%23c77a00"/><text x="50%" y="56%" font-size="14" text-anchor="middle" fill="white" font-family="Arial">Retro</text></svg>' },
    { id: 'bitlife', name: 'BitLife', url: 'https://www.bitlifegame.com/', icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect rx="12" width="64" height="64" fill="%2360669e"/><text x="50%" y="56%" font-size="12" text-anchor="middle" fill="white" font-family="Arial">BitLife</text></svg>' },
    { id: 'cookie', name: 'Cookie Clicker', url: 'https://orteil.dashnet.org/cookieclicker/', icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect rx="12" width="64" height="64" fill="%23d99f3a"/><circle cx="36" cy="28" r="8" fill="%23623c10"/></svg>' },
    { id: 'smash', name: 'Smash Karts', url: 'https://www.smashkarts.com/', icon: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect rx="12" width="64" height="64" fill="%23a23b9f"/><text x="50%" y="56%" font-size="14" text-anchor="middle" fill="white" font-family="Arial">Smash</text></svg>' }
  ];

  const CLOAKER_PRESETS = {
    classroom: { title: 'Google Classroom – Classwork', favicon: 'https://ssl.gstatic.com/classroom/favicon.png' },
    docs:      { title: 'Google Docs – Untitled document', favicon: 'https://ssl.gstatic.com/docs/doclist/images/infinite_arrow_favicon_5.ico' },
    schoology: { title: 'Schoology', favicon: 'https://www.schoology.com/favicon.ico' },
    khan:      { title: 'Khan Academy', favicon: 'https://www.khanacademy.org/favicon.ico' },
    gmail:     { title: 'Inbox – Gmail', favicon: 'https://ssl.gstatic.com/ui/v1/icons/mail/rfr/gmail.ico' },
    youtube:   { title: 'YouTube', favicon: 'https://s.ytimg.com/yts/img/favicon_32-vflOogEID.png' }
  };

  /* ========== Utility functions ========== */
  function safeParse(raw, fallback) {
    try { return JSON.parse(raw); } catch (e) { return fallback; }
  }
  function saveState(state) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return safeParse(raw, null);
    } catch (e) {}
    // default structure
    return {
      items: BUILTIN_APPS.slice(),
      windows: {},        // window states
      recent: [],
      settings: { theme: DEFAULT_THEME, wallpaper: '', dockSide: 'bottom' }
    };
  }
  function uid(prefix='id') { return prefix + '-' + Math.floor(Math.random()*1e9).toString(36); }
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ========== State ========== */
  const state = loadState();

  /* ========== Create root + shadow DOM ========== */
  const container = document.createElement('div');
  container.id = '__minidock_root';
  container.className = 'minidock-root';
  // Minimal inline reset to avoid interfering with page
  container.style.all = 'initial';
  document.documentElement.appendChild(container);

  const shadow = container.attachShadow({ mode: 'open' });

  /* ========== Styles + Markup ========== */
  const styleAndMarkup = `
    <style>
      :host { all: initial; font-family: Inter, system-ui, -apple-system, "Segoe UI", Roboto, Arial; }
      .minidock-hidden { display:none !important; }
      .overlay { position: fixed; inset: 0; z-index: 2147483647; pointer-events: none; }
      #desktop { position: fixed; inset: 0; pointer-events: auto; display:flex; flex-direction:column; }
      .wallpaper { position:absolute; inset:0; background-size:cover; background-position:center; filter: none; }
      .topbar { height:44px; display:flex; align-items:center; gap:8px; padding:6px 12px; background:linear-gradient(rgba(0,0,0,0.12), rgba(0,0,0,0.04)); color:#fff }
      .title { font-weight:600; font-size:14px; }
      .controls { margin-left:auto; display:flex; gap:8px; align-items:center; }
      .btn { background: rgba(255,255,255,0.08); border: none; color: #fff; padding:6px 8px; border-radius:6px; cursor:pointer; }
      .btn.small { padding:4px 6px; font-size:13px; }
      .dock { position: fixed; left:50%; transform: translateX(-50%); bottom:20px; padding:10px 14px; border-radius:14px; display:flex; gap:12px; align-items:flex-end; background: rgba(0,0,0,0.35); backdrop-filter: blur(8px); box-shadow: 0 10px 40px rgba(0,0,0,0.6); pointer-events:auto; }
      .dock.side { left:auto; right:12px; top:50%; bottom:auto; transform: translateY(-50%); flex-direction:column; padding:12px; }
      .dock .icon { width:56px; height:56px; border-radius:12px; background: rgba(255,255,255,0.02); display:flex; align-items:center; justify-content:center; transition: transform 120ms cubic-bezier(.2,.8,.2,1); cursor:pointer; box-shadow: 0 6px 20px rgba(0,0,0,0.35); position:relative; }
      .dock .icon img { width:40px; height:40px; border-radius:6px; pointer-events:none; display:block; }
      .dock .indicator { position:absolute; left:50%; transform:translateX(-50%); bottom:6px; width:8px; height:8px; border-radius:50%; background:#4CE6A0; box-shadow:0 0 8px rgba(76,230,160,0.2); opacity:0; transition:opacity 160ms; }
      .dock .icon.running .indicator { opacity:1; }
      .dock .icon:focus { outline: 3px solid rgba(66,133,244,0.16); }
      .launcher { position: fixed; left:50%; top:10%; transform:translateX(-50%); min-width:360px; max-width:92vw; background: rgba(0,0,0,0.7); color:#fff; border-radius:10px; padding:10px; display:none; z-index:2147483648; pointer-events:auto; }
      .quick-input { width:100%; padding:10px; border-radius:8px; border:1px solid rgba(255,255,255,0.06); background:transparent; color:#fff; outline:none; }
      .window-layer { position: fixed; inset:0; pointer-events:none; z-index:2147483647; }
      .app-window { position:absolute; width:900px; height:600px; border-radius:12px; overflow:hidden; box-shadow: 0 30px 100px rgba(0,0,0,0.6); display:flex; flex-direction:column; pointer-events:auto; background:#0b0b0b; color:#fff; }
      .titlebar { height:38px; display:flex; align-items:center; gap:10px; padding:0 10px; background:linear-gradient(180deg, rgba(255,255,255,0.03), rgba(0,0,0,0.08)); cursor:grab; user-select:none; }
      .traffic { display:flex; gap:8px; }
      .traffic .c { width:14px; height:14px; border-radius:50%; }
      .c.close { background:#ff5f57; }
      .c.min   { background:#ffbd2e; }
      .c.max   { background:#28c840; }
      .win-title { flex:1; text-align:center; font-weight:600; font-size:13px; color:inherit; }
      .content { flex:1; position:relative; background:#000; overflow:hidden; }
      .content iframe { width:100%; height:100%; border:0; display:block; background:#000; }
      .resize-handle { position:absolute; right:8px; bottom:8px; width:18px; height:18px; background:rgba(255,255,255,0.04); border-radius:4px; cursor:se-resize; }
      .panel { position: fixed; right:12px; top:56px; width:320px; max-height:70vh; overflow:auto; padding:12px; background: rgba(0,0,0,0.6); border-radius:10px; color:#fff; backdrop-filter: blur(6px); box-shadow:0 10px 40px rgba(0,0,0,0.6); display:none; pointer-events:auto; }
      .panel h3 { margin:8px 0 6px; font-size:14px; }
      .app-item { display:flex; gap:8px; align-items:center; padding:6px; border-radius:8px; cursor:pointer; }
      .app-item:hover { background: rgba(255,255,255,0.02); }
      .small { font-size:12px; color: #d1d1d1; }
      @media (max-width: 700px) {
        .app-window { width: calc(100vw - 24px); left:12px !important; top:80px !important; height:60vh !important; }
        .dock { left: 50%; transform:translateX(-50%); bottom:12px; }
      }
    </style>

    <div class="overlay" id="overlay">
      <div id="desktop">
        <div class="wallpaper" id="wallpaper"></div>
        <div class="topbar" id="topbar">
          <div class="title">MiniDock OS</div>
          <div class="controls">
            <button id="storeToggle" class="btn small">App Store</button>
            <button id="exportBtn" class="btn small">Export</button>
            <button id="importBtn" class="btn small">Import</button>
            <select id="themeSelect" class="btn small" style="background:transparent;">
              <option value="dark">Dark</option>
              <option value="light">Light</option>
            </select>
            <button id="toggleLauncher" class="btn small">Spotlight (Ctrl/Cmd+K)</button>
          </div>
        </div>

        <div class="window-layer" id="windowLayer"></div>

        <div class="dock" id="dock" role="toolbar" aria-label="Dock"></div>

        <div class="launcher" id="launcher">
          <input id="quickInput" class="quick-input" placeholder="Paste URL or app name, then Enter" />
        </div>

        <div class="panel" id="storePanel">
          <h3>App Store</h3>
          <div id="storeList"></div>
          <h3>Recent</h3>
          <div id="recentList"></div>
          <h3>Wallpaper</h3>
          <input id="wallInput" class="quick-input" placeholder="Image URL (wallpaper)" />
          <button id="applyWallBtn" class="btn small">Apply</button>
          <h3>Tab Cloaker</h3>
          <select id="cloakerSelect" class="quick-input" style="margin-top:6px;">
            <option value="none">None</option>
            <option value="classroom">Google Classroom</option>
            <option value="docs">Google Docs</option>
            <option value="schoology">Schoology</option>
            <option value="khan">Khan Academy</option>
            <option value="gmail">Gmail</option>
            <option value="youtube">YouTube</option>
            <option value="custom">Custom</option>
          </select>
          <input id="cloakerCustom" class="quick-input" placeholder="Custom title|favicon URL" style="margin-top:6px;" />
          <button id="applyCloakBtn" class="btn small">Apply Cloak</button>
          <button id="clearCloakBtn" class="btn small">Clear Cloak</button>
        </div>
      </div>
    </div>
  `;

  shadow.innerHTML = styleAndMarkup;

  /* ========== DOM references ========== */
  const dockEl = shadow.getElementById('dock');
  const windowLayer = shadow.getElementById('windowLayer');
  const launcherEl = shadow.getElementById('launcher');
  const quickInput = shadow.getElementById('quickInput');
  const storePanel = shadow.getElementById('storePanel');
  const storeList = shadow.getElementById('storeList');
  const recentList = shadow.getElementById('recentList');
  const wallpaperEl = shadow.getElementById('wallpaper');
  const themeSelect = shadow.getElementById('themeSelect');
  const storeToggle = shadow.getElementById('storeToggle');
  const exportBtn = shadow.getElementById('exportBtn');
  const importBtn = shadow.getElementById('importBtn');
  const wallInput = shadow.getElementById('wallInput');
  const applyWallBtn = shadow.getElementById('applyWallBtn');
  const cloakerSelect = shadow.getElementById('cloakerSelect');
  const cloakerCustom = shadow.getElementById('cloakerCustom');
  const applyCloakBtn = shadow.getElementById('applyCloakBtn');
  const clearCloakBtn = shadow.getElementById('clearCloakBtn');
  const toggleLauncherBtn = shadow.getElementById('toggleLauncher');

  /* ========== Runtime state ========== */
  let zIndexCounter = 100000;
  const windows = new Map(); // id -> element
  const running = new Set();
  const recent = state.recent || [];

  /* ========== Functions: Dock rendering & magnify ========== */
  function renderDock() {
    dockEl.innerHTML = '';
    state.items.forEach(item => {
      const btn = document.createElement('div');
      btn.className = 'icon';
      btn.tabIndex = 0;
      btn.title = item.name;
      btn.dataset.id = item.id;

      const img = document.createElement('img');
      img.src = item.icon || '';
      img.alt = item.name || '';
      btn.appendChild(img);

      const ind = document.createElement('div');
      ind.className = 'indicator';
      btn.appendChild(ind);

      // Click to open app
      btn.addEventListener('click', () => openApp(item));

      // Context menu for actions
      btn.addEventListener('contextmenu', (ev) => {
        ev.preventDefault();
        const action = prompt(`Actions for "${item.name}":\n1) Open in new tab\n2) Edit URL\n3) Remove\nEnter 1-3`);
        if (!action) return;
        if (action.startsWith('1')) window.open(item.url, '_blank');
        else if (action.startsWith('2')) {
          const nu = prompt('Edit URL', item.url || '');
          if (nu !== null) {
            item.url = nu;
            save();
            renderDock();
          }
        } else if (action.startsWith('3')) {
          if (confirm('Remove ' + item.name + ' from dock?')) {
            state.items = state.items.filter(x => x.id !== item.id);
            save();
            renderDock();
          }
        }
      });

      // Keyboard open
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') openApp(item);
      });

      if (running.has(item.id)) btn.classList.add('running');

      dockEl.appendChild(btn);
    });
  }

  // Magnify effect: compute scale based on pointer distance
  let pointerX = -9999;
  let needRaf = false;
  function onDockPointerMove(e) {
    pointerX = (e.touches && e.touches[0]) ? e.touches[0].clientX : e.clientX;
    if (!needRaf) {
      needRaf = true;
      requestAnimationFrame(applyMagnify);
    }
  }
  function applyMagnify() {
    needRaf = false;
    const children = Array.from(dockEl.children);
    if (!children.length) return;
    const falloff = 140;
    const maxScale = 1.7;
    children.forEach(ch => {
      const rect = ch.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const dist = Math.abs(cx - pointerX);
      const t = clamp(1 - Math.min(dist, falloff) / falloff, 0, 1);
      const scale = 1 + (maxScale - 1) * t;
      ch.style.transform = `translateZ(0) scale(${scale})`;
    });
  }

  dockEl.addEventListener('mousemove', onDockPointerMove);
  dockEl.addEventListener('touchmove', onDockPointerMove, { passive: true });
  dockEl.addEventListener('mouseleave', () => {
    Array.from(dockEl.children).forEach(ch => ch.style.transform = 'translateZ(0) scale(1)');
  });

  /* ========== Functions: Window manager ========== */
  function openApp(item) {
    // If app window exists, focus
    if (windows.has(item.id)) {
      focusWindow(item.id);
      return;
    }

    // Create window
    const win = document.createElement('div');
    win.className = 'app-window';
    win.dataset.id = item.id;
    win.style.left = Math.max(12, (window.innerWidth / 2 - 450)) + 'px';
    win.style.top = '60px';
    win.style.width = '900px';
    win.style.height = '600px';
    win.style.zIndex = ++zIndexCounter;

    win.innerHTML = `
      <div class="titlebar">
        <div class="traffic">
          <div class="c close" title="Close"></div>
          <div class="c min" title="Minimize"></div>
          <div class="c max" title="Maximize"></div>
        </div>
        <div class="win-title">${escapeHtml(item.name)}</div>
      </div>
      <div class="content">
        <iframe sandbox="allow-forms allow-modals allow-popups allow-same-origin allow-scripts"></iframe>
        <div class="resize-handle" title="Resize"></div>
      </div>
    `;

    const iframe = win.querySelector('iframe');
    const closeBtn = win.querySelector('.c.close');
    const minBtn = win.querySelector('.c.min');
    const maxBtn = win.querySelector('.c.max');
    const resizeHandle = win.querySelector('.resize-handle');
    const titlebar = win.querySelector('.titlebar');

    // Load iframe and handle blocked framing
    let loadTimeout = null;
    let loaded = false;
    function attachSrc(url) {
      loaded = false;
      try { iframe.src = url; } catch (e) { showIframeError(win, url); return; }
      if (loadTimeout) clearTimeout(loadTimeout);
      loadTimeout = setTimeout(() => {
        if (!loaded) showIframeError(win, url);
      }, 12000);
    }
    iframe.addEventListener('load', () => {
      loaded = true;
      if (loadTimeout) { clearTimeout(loadTimeout); loadTimeout = null; }
      removeIframeError(win);
    });
    attachSrc(item.url || 'about:blank');

    // traffic actions
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeWindow(item.id);
    });
    minBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      win.style.display = 'none';
    });
    maxBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMax(win);
    });

    // dragging
    titlebar.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      const startX = ev.clientX, startY = ev.clientY;
      const origLeft = parseFloat(win.style.left || win.getBoundingClientRect().left);
      const origTop = parseFloat(win.style.top || win.getBoundingClientRect().top);
      titlebar.setPointerCapture(ev.pointerId);
      function onMove(m) {
        const dx = m.clientX - startX;
        const dy = m.clientY - startY;
        win.style.left = (origLeft + dx) + 'px';
        win.style.top = (origTop + dy) + 'px';
      }
      function onUp(u) {
        try { titlebar.releasePointerCapture(u.pointerId); } catch (e) {}
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerup', onUp);
        saveWindowState(item.id, win);
      }
      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onUp);
    });

    // resizing
    resizeHandle.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      const sx = ev.clientX, sy = ev.clientY;
      const sw = parseFloat(win.style.width || win.getBoundingClientRect().width);
      const sh = parseFloat(win.style.height || win.getBoundingClientRect().height);
      function mv(m) {
        win.style.width = Math.max(300, sw + (m.clientX - sx)) + 'px';
        win.style.height = Math.max(200, sh + (m.clientY - sy)) + 'px';
      }
      function up(u) {
        document.removeEventListener('pointermove', mv);
        document.removeEventListener('pointerup', up);
        saveWindowState(item.id, win);
      }
      document.addEventListener('pointermove', mv);
      document.addEventListener('pointerup', up);
    });

    // focus on click
    win.addEventListener('pointerdown', () => focusWindow(item.id));
    win.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') closeWindow(item.id);
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'f') {
        // fullscreen the window element
        if (!document.fullscreenElement) win.requestFullscreen?.().catch(()=>{}); else document.exitFullscreen?.catch(()=>{});
      }
    });

    // restore position if saved
    const persisted = state.windows && state.windows[item.id];
    if (persisted) {
      if (persisted.left) win.style.left = persisted.left;
      if (persisted.top) win.style.top = persisted.top;
      if (persisted.width) win.style.width = persisted.width;
      if (persisted.height) win.style.height = persisted.height;
    }

    // insert, track & focus
    windowLayer.appendChild(win);
    windows.set(item.id, win);
    running.add(item.id);
    addRecent(item.id);
    renderDock();
    focusWindow(item.id);
    save();

    return win;
  }

  function focusWindow(id) {
    const el = windows.get(id);
    if (!el) return;
    el.style.zIndex = ++zIndexCounter;
    el.style.display = 'flex';
    try { el.focus(); } catch (e) {}
  }

  function closeWindow(id) {
    const el = windows.get(id);
    if (!el) return;
    try {
      const frame = el.querySelector('iframe');
      if (frame) frame.src = 'about:blank';
    } catch (e) {}
    el.remove();
    windows.delete(id);
    running.delete(id);
    renderDock();
    save();
  }

  function toggleMax(winEl) {
    const wasMax = winEl.dataset.max === '1';
    if (!wasMax) {
      winEl.dataset._left = winEl.style.left || winEl.getBoundingClientRect().left + 'px';
      winEl.dataset._top = winEl.style.top || winEl.getBoundingClientRect().top + 'px';
      winEl.dataset._width = winEl.style.width || winEl.getBoundingClientRect().width + 'px';
      winEl.dataset._height = winEl.style.height || winEl.getBoundingClientRect().height + 'px';
      winEl.style.left = '12px';
      winEl.style.top = '12px';
      winEl.style.width = `calc(100vw - 24px)`;
      winEl.style.height = `calc(100vh - 120px)`;
      winEl.dataset.max = '1';
    } else {
      winEl.style.left = winEl.dataset._left || winEl.style.left;
      winEl.style.top = winEl.dataset._top || winEl.style.top;
      winEl.style.width = winEl.dataset._width || winEl.style.width;
      winEl.style.height = winEl.dataset._height || winEl.style.height;
      winEl.dataset.max = '0';
    }
    // persist if window has id
    const id = winEl.dataset.id;
    if (id) saveWindowState(id, winEl);
  }

  function saveWindowState(id, el) {
    state.windows = state.windows || {};
    state.windows[id] = {
      left: el.style.left,
      top: el.style.top,
      width: el.style.width,
      height: el.style.height
    };
    save();
  }

  // show friendly error overlay inside window if iframe fails
  function showIframeError(winEl, url) {
    removeIframeError(winEl);
    const overlay = document.createElement('div');
    overlay.style.position = 'absolute';
    overlay.style.inset = '0';
    overlay.style.display = 'flex';
    overlay.style.flexDirection = 'column';
    overlay.style.gap = '10px';
    overlay.style.alignItems = 'center';
    overlay.style.justifyContent = 'center';
    overlay.style.background = 'rgba(0,0,0,0.6)';
    overlay.style.color = '#fff';
    overlay.innerHTML = `<div style="text-align:center"><strong>Unable to load</strong><div style="font-size:13px;margin-top:6px">This site may be blocking embedding (X-Frame-Options/CSP).</div></div>`;
    const btnOpen = document.createElement('button');
    btnOpen.className = 'btn small';
    btnOpen.textContent = 'Open in new tab';
    btnOpen.addEventListener('click', () => window.open(url, '_blank'));
    const btnRetry = document.createElement('button');
    btnRetry.className = 'btn small';
    btnRetry.textContent = 'Retry';
    btnRetry.addEventListener('click', () => {
      removeIframeError(winEl);
      const frame = winEl.querySelector('iframe');
      if (frame) frame.src = url;
    });
    overlay.appendChild(btnOpen);
    overlay.appendChild(btnRetry);
    winEl.querySelector('.content').appendChild(overlay);
  }
  function removeIframeError(winEl) {
    const existing = winEl.querySelector('.content > div[style*="position"]');
    if (existing) existing.remove();
  }

  function addRecent(id) {
    const idx = recent.indexOf(id);
    if (idx !== -1) recent.splice(idx, 1);
    recent.unshift(id);
    while (recent.length > 8) recent.pop();
    state.recent = recent;
    save();
    renderRecent();
  }

  function renderRecent() {
    recentList.innerHTML = '';
    (state.recent || []).forEach(id => {
      const it = state.items.find(x => x.id === id);
      if (!it) return;
      const d = document.createElement('div');
      d.className = 'small';
      d.style.cursor = 'pointer';
      d.style.padding = '6px 4px';
      d.textContent = it.name;
      d.addEventListener('click', () => openApp(it));
      recentList.appendChild(d);
    });
  }

  /* ========== App Store panel ========== */
  function populateStore() {
    storeList.innerHTML = '';
    // show builtin apps first, then others
    state.items.forEach(it => {
      const row = document.createElement('div');
      row.className = 'app-item';
      row.innerHTML = `<img src="${it.icon}" style="width:44px;height:44px;border-radius:8px"/><div style="flex:1"><div style="font-weight:600">${escapeHtml(it.name)}</div><div class="small">${escapeHtml(it.url)}</div></div><div><button class="btn small">Add</button></div>`;
      const addBtn = row.querySelector('button');
      addBtn.addEventListener('click', () => {
        // ensure no duplicates
        if (!state.items.find(x => x.id === it.id)) {
          state.items.unshift(it);
          save();
          renderDock();
          alert('Added to dock');
        } else alert('Already in dock');
      });
      storeList.appendChild(row);
    });
  }

  /* ========== Quick launcher (Spotlight) ========== */
  function showLauncher(prefill) {
    launcherEl.style.display = 'block';
    quickInput.value = prefill || '';
    quickInput.focus();
    quickInput.select();
  }
  function hideLauncher() {
    launcherEl.style.display = 'none';
    quickInput.blur();
  }

  quickInput.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      const val = quickInput.value.trim();
      if (!val) return;
      // If val looks like an app name, try to find app
      const byName = state.items.find(i => i.name.toLowerCase() === val.toLowerCase());
      if (byName) {
        openApp(byName);
        hideLauncher();
        return;
      }
      // Otherwise interpret as URL (if missing protocol, prefix https)
      const url = (val.match(/^https?:\/\//) ? val : 'https://' + val);
      const id = uid('custom');
      const item = { id, name: val, url, icon: BUILTIN_APPS[0].icon };
      state.items.unshift(item);
      save();
      renderDock();
      openApp(item);
      hideLauncher();
    } else if (ev.key === 'Escape') hideLauncher();
  });

  /* ========== Import / Export ========== */
  exportBtn.addEventListener('click', () => {
    const dump = JSON.stringify(state, null, 2);
    prompt('Copy your MiniDock OS config (JSON):', dump);
  });
  importBtn.addEventListener('click', () => {
    const raw = prompt('Paste MiniDock OS JSON here:');
    if (!raw) return;
    try {
      const imported = JSON.parse(raw);
      // basic validation
      if (!imported.items || !Array.isArray(imported.items)) throw new Error('Invalid format');
      // merge and replace
      state.items = imported.items;
      state.windows = imported.windows || {};
      state.recent = imported.recent || [];
      state.settings = imported.settings || state.settings;
      save();
      renderDock();
      applySettings();
      alert('Imported config');
    } catch (e) {
      alert('Invalid JSON: ' + e.message);
    }
  });

  /* ========== Tab Cloaker functionality ========== */
  function applyCloakPreset(key) {
    const preset = CLOAKER_PRESETS[key];
    if (!preset) return alert('Unknown preset');
    applyCloak(preset.title, preset.favicon);
  }
  function applyCloak(customTitle, faviconURL) {
    try {
      if (customTitle) document.title = customTitle;
      if (faviconURL) {
        let link = document.querySelector("link[rel~='icon']");
        if (!link) {
          link = document.createElement('link');
          link.rel = 'icon';
          document.head.appendChild(link);
        }
        link.href = faviconURL;
      }
      alert('Tab cloaked');
    } catch (e) {
      alert('Cloak failed');
    }
  }
  function clearCloak() {
    try {
      location.reload();
    } catch (e) {
      alert('Reload the page to restore original title/favicon');
    }
  }

  applyCloakBtn.addEventListener('click', () => {
    const sel = cloakerSelect.value;
    if (sel === 'none') return alert('Choose a cloaker');
    if (sel === 'custom') {
      const parts = (cloakerCustom.value || '').split('|');
      if (!parts[0]) return alert('Enter: title|faviconURL');
      applyCloak(parts[0], parts[1] || '');
    } else applyCloakPreset(sel);
  });
  clearCloakBtn.addEventListener('click', clearCloak);

  /* ========== Wallpaper & Theme ========== */
  applyWallBtn.addEventListener('click', () => {
    state.settings.wallpaper = (wallInput.value || '').trim();
    applyWallpaper();
    save();
  });

  function applyWallpaper() {
    if (state.settings.wallpaper) {
      wallpaperEl.style.backgroundImage = `url(${state.settings.wallpaper})`;
      wallpaperEl.style.backgroundSize = 'cover';
      wallpaperEl.style.backgroundPosition = 'center';
    } else {
      wallpaperEl.style.backgroundImage = '';
      wallpaperEl.style.background = 'linear-gradient(135deg,#0f1724,#0b1220)';
    }
  }

  themeSelect.addEventListener('change', () => {
    state.settings.theme = themeSelect.value;
    applyTheme();
    save();
  });
  function applyTheme() {
    const theme = state.settings.theme || DEFAULT_THEME;
    if (theme === 'light') {
      // tweak some light styles
      // (we'll simply adjust topbar bg for simplicity)
      shadow.querySelector('.topbar').style.background = 'linear-gradient(rgba(255,255,255,0.06), rgba(255,255,255,0.02))';
      shadow.querySelector('.topbar').style.color = '#111';
    } else {
      shadow.querySelector('.topbar').style.background = 'linear-gradient(rgba(0,0,0,0.12), rgba(0,0,0,0.04))';
      shadow.querySelector('.topbar').style.color = '#fff';
    }
    // update select
    themeSelect.value = theme;
  }

  /* ========== Save / Load helpers ========== */
  function save() {
    saveState(state);
  }

  /* ========== Initial render & event wiring ========== */
  function init() {
    renderDock();
    populateStore();
    renderRecent();
    applyWallpaper();
    applyTheme();

    // restore theme select
    themeSelect.value = state.settings.theme || DEFAULT_THEME;

    // store toggle
    storeToggle.addEventListener('click', () => {
      storePanel.style.display = storePanel.style.display === 'block' ? 'none' : 'block';
    });

    // small helpers
    document.addEventListener('keydown', (e) => {
      // Quick launcher
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        showLauncher();
      } else if (e.key === 'Escape') {
        hideLauncher();
        storePanel.style.display = 'none';
      }
    });

    toggleLauncherBtn.addEventListener('click', () => showLauncher());
  }

  /* ========== Helpers: populate store, render dock etc. ========== */
  function populateStore() {
    storeList.innerHTML = '';
    // recommend builtin apps first
    BUILTIN_APPS.forEach(app => {
      const row = document.createElement('div');
      row.className = 'app-item';
      row.innerHTML = `<img src="${app.icon}" style="width:44px;height:44px;border-radius:8px"/><div style="flex:1"><div style="font-weight:600">${escapeHtml(app.name)}</div><div class="small">${escapeHtml(app.url)}</div></div><div><button class="btn small">Add</button></div>`;
      row.querySelector('button').addEventListener('click', () => {
        if (!state.items.find(x => x.id === app.id)) {
          state.items.unshift(app);
          save();
          renderDock();
          alert('Added to dock');
        } else alert('Already added');
      });
      storeList.appendChild(row);
    });
    // Also show any custom items
    state.items.forEach(it => {
      if (BUILTIN_APPS.find(b => b.id === it.id)) return;
      const row = document.createElement('div');
      row.className = 'app-item';
      row.innerHTML = `<img src="${it.icon}" style="width:44px;height:44px;border-radius:8px"/><div style="flex:1"><div style="font-weight:600">${escapeHtml(it.name)}</div><div class="small">${escapeHtml(it.url)}</div></div><div><button class="btn small">Add</button></div>`;
      row.querySelector('button').addEventListener('click', () => {
        if (!state.items.find(x => x.id === it.id)) {
          state.items.unshift(it);
          save();
          renderDock();
          alert('Added');
        } else alert('Already in dock');
      });
      storeList.appendChild(row);
    });
  }

  /* ========== Utilities for safe DOM updates ========== */
  function renderDock() {
    // reuse the earlier function declaration behavior by reassigning if needed
    // but ensure we always update running indicators
    dockEl.innerHTML = '';
    state.items.forEach(item => {
      const btn = document.createElement('div');
      btn.className = 'icon';
      btn.title = item.name;
      btn.tabIndex = 0;
      btn.dataset.id = item.id;
      const img = document.createElement('img');
      img.src = item.icon || '';
      img.alt = item.name || '';
      btn.appendChild(img);
      const ind = document.createElement('div');
      ind.className = 'indicator';
      btn.appendChild(ind);
      if (running.has(item.id)) btn.classList.add('running');

      btn.addEventListener('click', () => openApp(item));
      btn.addEventListener('contextmenu', (ev) => {
        ev.preventDefault();
        const action = prompt(`Actions for "${item.name}":\n1) Open in new tab\n2) Edit URL\n3) Remove\nEnter 1-3`);
        if (!action) return;
        if (action.startsWith('1')) window.open(item.url, '_blank');
        else if (action.startsWith('2')) {
          const nu = prompt('Edit URL', item.url || '');
          if (nu !== null) {
            item.url = nu;
            save();
            renderDock();
          }
        } else if (action.startsWith('3')) {
          if (confirm('Remove ' + item.name + '?')) {
            state.items = state.items.filter(x => x.id !== item.id);
            save();
            renderDock();
          }
        }
      });

      dockEl.appendChild(btn);
    });
  }

  /* ========== Iframe error helper used in create windows ========== */
  function showErrorOverlay(winEl, msg) {
    const overlay = document.createElement('div');
    overlay.style.position = 'absolute';
    overlay.style.inset = '0';
    overlay.style.display = 'flex';
    overlay.style.alignItems = 'center';
    overlay.style.justifyContent = 'center';
    overlay.style.background = 'rgba(0,0,0,0.6)';
    overlay.style.color = '#fff';
    overlay.innerHTML = `<div style="text-align:center">${escapeHtml(msg)}</div>`;
    winEl.querySelector('.content').appendChild(overlay);
    return overlay;
  }

  /* ========== Final init call ========== */
  init();

  // Expose minimal API for debugging / manual control
  window.__minidock = {
    state,
    openAppById: (id) => {
      const it = state.items.find(x => x.id === id);
      if (it) openApp(it);
    },
    saveState: () => save(),
    applyCloak,
    clearCloak
  };

  // Save state before unload
  window.addEventListener('beforeunload', () => save());

})();

