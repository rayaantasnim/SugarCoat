/**
 * SugarCoat — Universal 7-Page Navigation, BYOK Key Manager, 3D Cyberpunk Canvas & Tilt Engine
 * 100% Client-Side Serverless Architecture
 */
(function () {
  const NAV_ITEMS = [
    {
      num: '01',
      title: 'Home',
      slogan: 'The starting line. Turn your worst days into historic milestones.',
      href: 'index.html',
    },
    {
      num: '02',
      title: 'ChatBOT',
      slogan: 'Where your daily mess-ups turn into legendary wins.',
      href: 'chatbot.html',
    },
    {
      num: '03',
      title: 'Why SugarCoat?',
      slogan: 'A deep-dive into toxic positivity, daily rewards, and gamified ranks.',
      href: 'why.html',
    },
    {
      num: '04',
      title: 'Hall of Fame',
      slogan: 'Your personal time-stamped archive of beautifully sugarcoated moments.',
      href: 'history.html',
    },
    {
      num: '05',
      title: 'Legendary Profile',
      slogan: 'Set your identity, upload avatars, and unlock your dynamic score-based rank.',
      href: 'profile.html',
    },
    {
      num: '06',
      title: 'Rules & Regulations',
      slogan: 'How our AI engine works, privacy policies, and strict safety red-lines.',
      href: 'rules.html',
    },
    {
      num: '07',
      title: 'The FAQ Station',
      slogan: 'Interactive, confetti-powered answers to your wildest questions.',
      href: 'faq.html',
    },
  ];

  const BYOK_STORAGE_KEY = 'sugarcoat_gemini_key';

  // Subtle Web Audio API hover tick chime
  let audioCtx = null;
  function playHoverTick(freqStart = 880, freqEnd = 1320) {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!audioCtx) audioCtx = new AudioContext();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqStart, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freqEnd, audioCtx.currentTime + 0.04);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
      osc.start(audioCtx.currentTime);
      osc.stop(audioCtx.currentTime + 0.05);
    } catch (e) {}
  }

  // ==========================================================================
  // 1. 3D Perspective Neon Floor Grid & Ambient Orbs Injector
  // ==========================================================================
  function injectCyberAmbientLayer() {
    let ambientLayer = document.querySelector('.bg-ambient-layer');
    if (!ambientLayer) {
      ambientLayer = document.createElement('div');
      ambientLayer.className = 'bg-ambient-layer';
      ambientLayer.setAttribute('aria-hidden', 'true');
      document.body.prepend(ambientLayer);
    }
    if (!ambientLayer.querySelector('.cyber-grid-stage')) {
      ambientLayer.innerHTML = `
        <div class="ambient-orb ambient-orb-pink" aria-hidden="true"></div>
        <div class="ambient-orb ambient-orb-violet" aria-hidden="true"></div>
        <div class="cyber-grid-stage" aria-hidden="true">
          <div class="cyber-perspective-grid"></div>
        </div>
      `;
    }
  }

  // ==========================================================================
  // 2. Interactive 3D Tilt & Specular Light Reflection Controller
  // ==========================================================================
  const TILT_SELECTORS = [
    '.hype-card',
    '.disaster-reality-box',
    '.disaster-sugar-box',
    '.harsh-reality-card',
    '.sugarcoated-truth-card',
    '.disaster-visual-wrapper',
    '.hall-log-card',
    '[data-tilt-3d]',
  ].join(', ');

  function bindTiltElement(el) {
    if (!el || el.dataset.tiltBound === '1') return;
    el.dataset.tiltBound = '1';
    el.classList.add('tilt-3d-card');

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = !window.matchMedia || window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (prefersReduced || !finePointer) return;

    const maxTilt = el.classList.contains('hall-log-card') ? 5 : 8;

    el.addEventListener('mouseenter', () => {
      el.classList.add('is-tilting');
      el.style.setProperty('--g-opacity', '1');
    });

    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const relX = (e.clientX - rect.left) / rect.width;
      const relY = (e.clientY - rect.top) / rect.height;
      const rotateY = ((relX - 0.5) * 2 * maxTilt).toFixed(2);
      const rotateX = ((0.5 - relY) * 2 * maxTilt).toFixed(2);

      el.style.setProperty('--rx', `${rotateX}deg`);
      el.style.setProperty('--ry', `${rotateY}deg`);
      el.style.setProperty('--gx', `${(relX * 100).toFixed(1)}%`);
      el.style.setProperty('--gy', `${(relY * 100).toFixed(1)}%`);
    });

    el.addEventListener('mouseleave', () => {
      el.classList.remove('is-tilting');
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--g-opacity', '0');
    });
  }

  function bindAllTiltCards() {
    document.querySelectorAll(TILT_SELECTORS).forEach(bindTiltElement);
  }

  window.SugarCoatTilt = {
    bindAll: bindAllTiltCards,
    bindElement: bindTiltElement,
  };

  // ==========================================================================
  // 3. Global BYOK Key Manager (Shared Navbar Pill + Glassmorphic Modal)
  // ==========================================================================
  function getStoredKey() {
    try {
      return (localStorage.getItem(BYOK_STORAGE_KEY) || '').trim();
    } catch (e) {
      return '';
    }
  }

  function maskKey(key) {
    if (!key) return '';
    if (key.length <= 10) return '••••••••';
    return `${key.slice(0, 6)}••••••${key.slice(-4)}`;
  }

  let pendingOnSaveCallback = null;

  function emitByokChange() {
    const activeKey = getStoredKey();
    updateByokUI();
    try {
      window.dispatchEvent(
        new CustomEvent('sugarcoat:byok-updated', {
          detail: { active: Boolean(activeKey), key: activeKey },
        })
      );
    } catch (e) {}
  }

  function setStoredKey(rawKey) {
    const cleaned = String(rawKey || '').trim();
    if (!cleaned) return false;
    try {
      localStorage.setItem(BYOK_STORAGE_KEY, cleaned);
    } catch (e) {
      return false;
    }
    emitByokChange();
    return true;
  }

  function clearStoredKey() {
    try {
      localStorage.removeItem(BYOK_STORAGE_KEY);
    } catch (e) {}
    emitByokChange();
  }

  function updateByokUI() {
    const key = getStoredKey();
    const isActive = Boolean(key);

    const navPill = document.getElementById('byok-nav-pill');
    if (navPill) {
      navPill.classList.toggle('key-active', isActive);
      navPill.classList.toggle('key-setup', !isActive);
      navPill.innerHTML = isActive
        ? `<span aria-hidden="true">🔑</span><span>🟢 Key Active</span>`
        : `<span aria-hidden="true">🔑</span><span>🔴 Setup Key</span>`;
      navPill.setAttribute(
        'title',
        isActive ? 'Gemini API Key Active (BYOK Unlimited Sovereign Mode)' : 'Click to configure your Gemini API Key (BYOK)'
      );
    }

    const modalBanner = document.getElementById('byok-modal-status');
    if (modalBanner) {
      modalBanner.className = `byok-status-banner ${isActive ? 'active' : 'setup'}`;
      modalBanner.innerHTML = isActive
        ? `<span>🟢 Key Active &bull; Sovereign Mode Unlocked</span><span style="font-family:monospace;opacity:0.9;">${maskKey(key)}</span>`
        : `<span>🔴 Setup Key &bull; No Gemini API Key Saved</span><span>Client-Side Only</span>`;
    }

    const modalInput = document.getElementById('byok-key-input');
    if (modalInput && document.activeElement !== modalInput) {
      modalInput.value = key;
    }
  }

  function showModalFeedback(message, type) {
    const feedbackEl = document.getElementById('byok-modal-feedback');
    if (!feedbackEl) return;
    if (!message) {
      feedbackEl.className = 'byok-feedback-msg';
      feedbackEl.textContent = '';
      return;
    }
    feedbackEl.className = `byok-feedback-msg ${type}`;
    feedbackEl.textContent = message;
  }

  function ensureByokModal() {
    if (document.getElementById('byok-modal-backdrop')) return;

    const backdrop = document.createElement('div');
    backdrop.id = 'byok-modal-backdrop';
    backdrop.className = 'byok-modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'byok-modal-title');

    backdrop.innerHTML = `
      <div class="byok-modal-card">
        <div class="byok-modal-header">
          <div>
            <h2 id="byok-modal-title" class="byok-modal-title">🔑 Sovereign Gemini API Key (BYOK)</h2>
            <p id="byok-modal-subtitle" class="byok-modal-subtitle">
              Your key lives strictly in your browser's <code>localStorage</code> and unlocks Unlimited Sovereign Mode directly via Gemini.
            </p>
          </div>
          <button type="button" id="byok-modal-close" class="byok-modal-close" aria-label="Close API Key Modal">&times;</button>
        </div>

        <div id="byok-modal-status" class="byok-status-banner setup"></div>

        <form id="byok-modal-form" autocomplete="off">
          <div class="byok-input-group">
            <input
              type="password"
              id="byok-key-input"
              class="byok-key-input"
              placeholder="Paste your Google Gemini API key (AIza...)"
              aria-label="Google Gemini API Key"
              spellcheck="false"
            />
            <button type="button" id="byok-toggle-vis" class="byok-eye-btn" title="Show or hide API key" aria-label="Toggle API key visibility">👁️</button>
          </div>

          <a
            href="https://google.com"
            target="_blank"
            rel="noopener noreferrer"
            class="byok-helper-link"
          >
            Don't have a key? Get a free Gemini API key in 10 seconds from Google AI Studio →
          </a>

          <div class="byok-modal-actions">
            <button type="submit" id="byok-save-btn" class="btn-primary byok-btn-save">
              <span>Save Key</span>
              <span aria-hidden="true">⚡</span>
            </button>
            <button type="button" id="byok-clear-btn" class="btn-secondary-action byok-btn-clear">
              <span>Clear Key</span>
              <span aria-hidden="true">🗑️</span>
            </button>
          </div>

          <div id="byok-modal-feedback" class="byok-feedback-msg"></div>
        </form>
      </div>
    `;

    document.body.appendChild(backdrop);

    const closeBtn = document.getElementById('byok-modal-close');
    const form = document.getElementById('byok-modal-form');
    const inputEl = document.getElementById('byok-key-input');
    const toggleBtn = document.getElementById('byok-toggle-vis');
    const clearBtn = document.getElementById('byok-clear-btn');

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });

    if (toggleBtn && inputEl) {
      toggleBtn.addEventListener('click', () => {
        const isPassword = inputEl.type === 'password';
        inputEl.type = isPassword ? 'text' : 'password';
        toggleBtn.textContent = isPassword ? '🙈' : '👁️';
      });
    }

    if (form && inputEl) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const candidate = inputEl.value.trim();
        if (candidate.length < 10) {
          showModalFeedback('Please paste a valid Google Gemini API key before saving.', 'error');
          inputEl.focus();
          return;
        }
        setStoredKey(candidate);
        playHoverTick(660, 1180);
        showModalFeedback('🟢 Key Saved! ∞ Unlimited Sovereign Mode is now active.', 'success');

        const cb = pendingOnSaveCallback;
        pendingOnSaveCallback = null;
        setTimeout(() => {
          closeModal();
          if (typeof cb === 'function') cb(candidate);
        }, 480);
      });
    }

    if (clearBtn && inputEl) {
      clearBtn.addEventListener('click', () => {
        clearStoredKey();
        inputEl.value = '';
        pendingOnSaveCallback = null;
        showModalFeedback('Key cleared from browser localStorage.', 'error');
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('open')) {
        closeModal();
      }
    });
  }

  function openModal(options = {}) {
    ensureByokModal();
    updateByokUI();
    showModalFeedback('', '');
    const subtitleEl = document.getElementById('byok-modal-subtitle');
    if (subtitleEl) {
      subtitleEl.textContent =
        options.reason ||
        "Your key lives strictly in your browser's localStorage and unlocks Unlimited Sovereign Mode directly via Gemini.";
    }
    pendingOnSaveCallback = typeof options.onSave === 'function' ? options.onSave : null;

    const backdrop = document.getElementById('byok-modal-backdrop');
    const inputEl = document.getElementById('byok-key-input');
    if (backdrop) {
      backdrop.classList.add('open');
      setTimeout(() => {
        if (inputEl) inputEl.focus();
      }, 120);
    }
  }

  function closeModal() {
    const backdrop = document.getElementById('byok-modal-backdrop');
    if (backdrop) backdrop.classList.remove('open');
  }

  window.SugarCoatBYOK = {
    STORAGE_KEY: BYOK_STORAGE_KEY,
    getKey: getStoredKey,
    setKey: setStoredKey,
    clearKey: clearStoredKey,
    openModal,
    closeModal,
    refreshUI: updateByokUI,
  };

  // ==========================================================================
  // 4. Universal Navigation Initialization
  // ==========================================================================
  function initNav() {
    injectCyberAmbientLayer();
    ensureByokModal();

    const currentPath = window.location.pathname.toLowerCase();
    let activeIndex = -1;
    if (currentPath.endsWith('chatbot.html') || currentPath.endsWith('chatbot')) {
      activeIndex = 1;
    } else if (currentPath.endsWith('why.html') || currentPath.endsWith('why')) {
      activeIndex = 2;
    } else if (currentPath.endsWith('history.html') || currentPath.endsWith('history')) {
      activeIndex = 3;
    } else if (currentPath.endsWith('profile.html') || currentPath.endsWith('profile')) {
      activeIndex = 4;
    } else if (currentPath.endsWith('rules.html') || currentPath.endsWith('rules')) {
      activeIndex = 5;
    } else if (currentPath.endsWith('faq.html') || currentPath.endsWith('faq')) {
      activeIndex = 6;
    } else if (
      currentPath.endsWith('index.html') ||
      currentPath === '/' ||
      currentPath === '' ||
      currentPath.endsWith('/index')
    ) {
      activeIndex = 0;
    }

    let navRoot = document.getElementById('global-nav-root');
    if (!navRoot) {
      navRoot = document.createElement('div');
      navRoot.id = 'global-nav-root';
      document.body.prepend(navRoot);
    }

    navRoot.innerHTML = `
      <button type="button" id="byok-nav-pill" class="byok-nav-pill key-setup" aria-label="Manage Gemini API Key">
        <span aria-hidden="true">🔑</span><span>🔴 Setup Key</span>
      </button>
      <button type="button" id="hamburger-trigger" class="hamburger-btn" aria-label="Toggle Fullscreen Navigation Menu">
        <span class="hamburger-line"></span>
        <span class="hamburger-line"></span>
        <span class="hamburger-line"></span>
      </button>
    `;

    const byokPill = document.getElementById('byok-nav-pill');
    if (byokPill) {
      byokPill.addEventListener('click', () => {
        playHoverTick(740, 1100);
        openModal();
      });
    }
    updateByokUI();

    let overlay = document.getElementById('fullscreen-nav');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'fullscreen-nav';
      overlay.className = 'fullscreen-nav-overlay';
      overlay.setAttribute('aria-label', 'Universal Site Navigation');
      document.body.prepend(overlay);
    }

    const navItemsHTML = NAV_ITEMS.map((item, idx) => {
      const isActive = idx === activeIndex;
      return `
        <li>
          <a href="${item.href}" class="nav-overlay-link ${isActive ? 'active-nav' : ''}" data-nav-idx="${idx}">
            <span class="nav-index-num">${item.num}</span>
            <div class="nav-content-block">
              <span class="nav-item-title">${item.title}</span>
              <span class="nav-item-desc">${item.slogan}</span>
            </div>
          </a>
        </li>
      `;
    }).join('');

    overlay.innerHTML = `
      <div class="nav-overlay-topbar">
        <a href="index.html" class="nav-overlay-brand">
          <span>🍬</span>
          <span>Sugar<span style="color: var(--accent-sugar);">Coat</span></span>
        </a>
        <button type="button" id="nav-overlay-close" class="nav-overlay-close" aria-label="Close navigation">&times;</button>
      </div>
      <ul class="nav-overlay-list">
        ${navItemsHTML}
      </ul>
    `;

    const hamburger = document.getElementById('hamburger-trigger');
    const closeBtn = document.getElementById('nav-overlay-close');

    function openNav() {
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeNav() {
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }

    if (hamburger) hamburger.addEventListener('click', openNav);
    if (closeBtn) closeBtn.addEventListener('click', closeNav);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('open')) {
        closeNav();
      }
    });

    overlay.querySelectorAll('.nav-overlay-link').forEach((link) => {
      link.addEventListener('mouseenter', () => playHoverTick());
    });

    bindAllTiltCards();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNav);
  } else {
    initNav();
  }
})();
