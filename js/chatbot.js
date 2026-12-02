/**
 * SugarCoat AI — Client-Side BYOK Gemini SDK Engine & Hype Controller
 * 100% Serverless & GitHub Pages Ready
 * Features:
 * - Direct browser @google/genai initialization using localStorage BYOK key (`sugarcoat_gemini_key`)
 * - Multi-turn conversational memory via ai.chats.create() (startChat mode) with 7 mood personas
 * - Unlimited Sovereign Mode (BYOK) badge upgrade & Smart Quota Filter
 * - 4-tier string sieving (Severe Red-Line, Identity, Small Talk/Fillers, Substantive Blunders)
 * - Sleek Crimson Neon Glass Error Cards with one-click "Update API Key 🔑" action
 * - Dynamic Pexels atmospheric canvas, mechanical click synth, victory horn + confetti & Speech Synthesis
 */

import { GoogleGenAI } from '@google/genai';
import './detabase.js';

(function () {
  'use strict';

  const BYOK_STORAGE_KEY = 'sugarcoat_gemini_key';
  const PRIMARY_GEMINI_MODEL = 'gemini-2.5-flash';

  function getActiveByokKey() {
    if (window.SugarCoatBYOK && typeof window.SugarCoatBYOK.getKey === 'function') {
      return window.SugarCoatBYOK.getKey();
    }
    try {
      return (localStorage.getItem(BYOK_STORAGE_KEY) || '').trim();
    } catch (e) {
      return '';
    }
  }

  // ==========================================================================
  // DOM Elements
  // ==========================================================================
  const messagesContainer = document.getElementById('chat-messages');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('user-input');
  const tokenText = document.getElementById('token-text');
  const tokenBadgeEl = document.getElementById('token-badge');
  const submitBtn = document.getElementById('btn-submit-chat');
  const startFreshBtn = document.getElementById('btn-start-fresh');
  const chatCardCanvas = document.querySelector('.chat-card-canvas');

  // ==========================================================================
  // Multi-Turn Conversational Memory Layering
  // ==========================================================================
  let chatHistorySession = [];

  // ==========================================================================
  // 7-Option Drop-up Mood Selector Controller
  // ==========================================================================
  const MOOD_DATA = {
    sarcastic: {
      name: 'Sarcastic Hype',
      icon: '🍬',
      persona:
        'Unfiltered, witty, hyper-potent sarcastic hype best friend. Treat every blunder as Olympic-grade avant-garde genius and crown the user royalty.',
    },
    corporate: {
      name: 'Corporate Boss',
      icon: '👔',
      persona:
        'Unflappable Fortune-500 C-suite strategist. Rebrand every disaster into agile friction-testing, high-margin synergy, and 100x shareholder value.',
    },
    royal: {
      name: 'Royal Decree',
      icon: '👑',
      persona:
        'Grand Shakespearean court herald proclaiming imperial decrees sealed in gold wax. Treat every mishap as noble majesty beyond mortal critique.',
    },
    techbro: {
      name: 'Tech Bro 10x',
      icon: '🚀',
      persona:
        'Hyper-caffeinated Silicon Valley 10x founder. Frame every mistake as disruptive zero-day innovation, Series B unicorn alpha, and clean shipping to prod.',
    },
    diva: {
      name: 'Dramatic Diva',
      icon: '💅',
      persona:
        'Haute-couture Met Gala empress gasping with adoration. Turn every slip-up into a show-stopping runway performance deserving standing ovations.',
    },
    zenguru: {
      name: 'Zen Cosmic Guru',
      icon: '🧘',
      persona:
        'Serene fifth-dimensional mystic. Frame earthly stumbles as sacred chakra realignment, cosmic synchronization, and enlightened detachment.',
    },
    cyberai: {
      name: 'Overheated Cyber-AI',
      icon: '🤖',
      persona:
        'Overclocked singularity AI core running diagnostic adulation. Classify every human error as a quantum anomaly advancing planetary transcendence.',
    },
  };

  let currentMood = 'sarcastic';
  try {
    const savedMood = localStorage.getItem('sugarcoat_active_mood');
    if (savedMood && MOOD_DATA[savedMood]) currentMood = savedMood;
  } catch (e) {}

  const moodWrap = document.getElementById('mood-dropup-wrap');
  const moodToggle = document.getElementById('mood-dropup-toggle');
  const moodIconEl = document.getElementById('current-mood-icon');
  const moodTextEl = document.getElementById('current-mood-text');
  const moodMenuItems = document.querySelectorAll('.mood-menu-item');

  function setMoodUI(moodKey) {
    if (!MOOD_DATA[moodKey]) return;
    currentMood = moodKey;
    try {
      localStorage.setItem('sugarcoat_active_mood', moodKey);
    } catch (e) {}

    if (moodIconEl) moodIconEl.textContent = MOOD_DATA[moodKey].icon;
    if (moodTextEl) moodTextEl.textContent = MOOD_DATA[moodKey].name;

    moodMenuItems.forEach((item) => {
      if (item.getAttribute('data-mood') === moodKey) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  }
  setMoodUI(currentMood);

  function toggleMoodMenu() {
    if (!moodWrap) return;
    const isOpen = moodWrap.classList.contains('open');
    if (isOpen) {
      moodWrap.classList.remove('open');
      if (moodToggle) moodToggle.setAttribute('aria-expanded', 'false');
    } else {
      moodWrap.classList.add('open');
      if (moodToggle) moodToggle.setAttribute('aria-expanded', 'true');
    }
  }

  function closeMoodMenu() {
    if (moodWrap && moodWrap.classList.contains('open')) {
      moodWrap.classList.remove('open');
      if (moodToggle) moodToggle.setAttribute('aria-expanded', 'false');
    }
  }

  if (moodToggle) {
    moodToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMoodMenu();
    });
  }

  moodMenuItems.forEach((item) => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      const chosen = item.getAttribute('data-mood');
      if (chosen && MOOD_DATA[chosen]) {
        setMoodUI(chosen);
        playMechanicalKeyClick();
      }
      closeMoodMenu();
    });
  });

  document.addEventListener('click', (e) => {
    if (moodWrap && !moodWrap.contains(e.target)) closeMoodMenu();
  });

  // ==========================================================================
  // Robust Daily Token Quota & Unlimited BYOK Sovereign Mode Badge
  // ==========================================================================
  const DAILY_QUOTA_MAX = 10;
  const STORAGE_KEY_TOKENS = 'sugarcoat_tokens_today';
  const STORAGE_KEY_QUOTA_DATE = 'sugarcoat_quota_date_utc';
  const STORAGE_KEY_TOTAL_USAGE = 'sugarcoat_usage_count';

  function getTodayUTCDayString() {
    const d = new Date();
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
  }

  function getMsUntilMidnightUTC() {
    const now = new Date();
    const nextMidnightUTC = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0, 0)
    );
    return Math.max(1000, nextMidnightUTC.getTime() - now.getTime());
  }

  function getTimeUntilMidnightUTCLabel() {
    const ms = getMsUntilMidnightUTC();
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h${minutes}m`;
  }

  let tokensRemaining = DAILY_QUOTA_MAX;
  let totalUsage = 0;

  function syncDailyQuota() {
    const todayUTC = getTodayUTCDayString();
    let storedDate = null;
    let storedTokens = null;
    try {
      storedDate = localStorage.getItem(STORAGE_KEY_QUOTA_DATE);
      storedTokens = localStorage.getItem(STORAGE_KEY_TOKENS);
      const usageStored = localStorage.getItem(STORAGE_KEY_TOTAL_USAGE);
      if (usageStored !== null) totalUsage = parseInt(usageStored, 10) || 0;
    } catch (e) {}

    if (storedDate !== todayUTC || storedTokens === null) {
      tokensRemaining = DAILY_QUOTA_MAX;
      try {
        localStorage.setItem(STORAGE_KEY_QUOTA_DATE, todayUTC);
        localStorage.setItem(STORAGE_KEY_TOKENS, tokensRemaining.toString());
      } catch (e) {}
    } else {
      tokensRemaining = Math.max(0, Math.min(DAILY_QUOTA_MAX, parseInt(storedTokens, 10) || 0));
    }

    updateTokensDisplay();
  }

  function scheduleMidnightUTCResetTimer() {
    const ms = getMsUntilMidnightUTC();
    setTimeout(() => {
      syncDailyQuota();
      scheduleMidnightUTCResetTimer();
    }, ms);
  }

  function updateTokensDisplay() {
    const hasByok = Boolean(getActiveByokKey());

    if (hasByok) {
      if (tokenText) {
        tokenText.textContent = '∞ Unlimited Sovereign Mode (BYOK)';
      }
      if (tokenBadgeEl) {
        tokenBadgeEl.classList.add('byok-unlimited');
        tokenBadgeEl.style.borderColor = '';
        tokenBadgeEl.style.color = '';
        tokenBadgeEl.style.background = '';
        tokenBadgeEl.setAttribute('title', 'BYOK Gemini Key Active — Unlimited Sovereign Mode Enabled');
      }
      return;
    }

    if (tokenBadgeEl) {
      tokenBadgeEl.classList.remove('byok-unlimited');
      tokenBadgeEl.setAttribute(
        'title',
        `Daily tokens reset at 12:00 AM UTC (${getTimeUntilMidnightUTCLabel()} remaining). Click to add your Gemini API Key for Unlimited Mode.`
      );
      if (tokensRemaining <= 0) {
        tokenBadgeEl.style.borderColor = 'rgba(239, 68, 68, 0.4)';
        tokenBadgeEl.style.color = '#F87171';
        tokenBadgeEl.style.background = 'rgba(239, 68, 68, 0.15)';
      } else {
        tokenBadgeEl.style.borderColor = 'rgba(16, 185, 129, 0.35)';
        tokenBadgeEl.style.color = 'var(--accent-green)';
        tokenBadgeEl.style.background = 'rgba(16, 185, 129, 0.15)';
      }
    }
    if (tokenText) {
      tokenText.textContent = `${tokensRemaining} /${DAILY_QUOTA_MAX} Free Tokens`;
    }
  }

  if (tokenBadgeEl) {
    tokenBadgeEl.addEventListener('click', () => {
      if (window.SugarCoatBYOK && typeof window.SugarCoatBYOK.openModal === 'function') {
        window.SugarCoatBYOK.openModal();
      }
    });
  }

  window.addEventListener('sugarcoat:byok-updated', updateTokensDisplay);

  syncDailyQuota();
  scheduleMidnightUTCResetTimer();

  // ==========================================================================
  // Pexels Dynamic Contextual Canvas Themes
  // ==========================================================================
  const PEXELS_THEMES = {
    career: 'https://images.pexels.com/photos/3182812/pexels-photo-3182812.jpeg?auto=compress&cs=tinysrgb&w=1600',
    dating: 'https://images.pexels.com/photos/1024960/pexels-photo-1024960.jpeg?auto=compress&cs=tinysrgb&w=1600',
    tech: 'https://images.pexels.com/photos/1181675/pexels-photo-1181675.jpeg?auto=compress&cs=tinysrgb&w=1600',
    procrastination: 'https://images.pexels.com/photos/935777/pexels-photo-935777.jpeg?auto=compress&cs=tinysrgb&w=1600',
    money: 'https://images.pexels.com/photos/259027/pexels-photo-259027.jpeg?auto=compress&cs=tinysrgb&w=1600',
    royal: 'https://images.pexels.com/photos/2098427/pexels-photo-2098427.jpeg?auto=compress&cs=tinysrgb&w=1600',
    neon: 'https://images.pexels.com/photos/1762851/pexels-photo-1762851.jpeg?auto=compress&cs=tinysrgb&w=1600',
  };

  function updatePexelsBackground(text) {
    const lower = text.toLowerCase();
    let bgUrl = PEXELS_THEMES.royal;
    if (/work|job|boss|meeting|email|presentation|fired|office|colleague|client/i.test(lower)) {
      bgUrl = PEXELS_THEMES.career;
    } else if (/date|crush|text|love|romantic|kiss|awkward|wave|ghost|relationship/i.test(lower)) {
      bgUrl = PEXELS_THEMES.dating;
    } else if (/code|bug|git|crash|deploy|server|computer|laptop|software/i.test(lower)) {
      bgUrl = PEXELS_THEMES.tech;
    } else if (/sleep|bed|late|tired|lazy|couch|procrastinat|nap/i.test(lower)) {
      bgUrl = PEXELS_THEMES.procrastination;
    } else if (/money|dollar|wallet|buy|bought|expensive|broke|crypto/i.test(lower)) {
      bgUrl = PEXELS_THEMES.money;
    } else {
      bgUrl = PEXELS_THEMES.neon;
    }

    const bgLayer = document.getElementById('dynamic-bg-layer');
    if (bgLayer) {
      bgLayer.style.backgroundImage = `url('${bgUrl}')`;
      bgLayer.style.opacity = '0.22';
    }
  }

  // ==========================================================================
  // Web Audio Synthesizer: Mechanical Key Clicks & Victory Horn Fanfare
  // ==========================================================================
  let audioCtx = null;
  function getAudioContext() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) audioCtx = new AudioContext();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playMechanicalKeyClick() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1600 + Math.random() * 600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(350, ctx.currentTime + 0.012);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2400, ctx.currentTime);
      filter.Q.setValueAtTime(3.5, ctx.currentTime);

      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.015);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.018);
    } catch (e) {}
  }

  function playVictoryHorn() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [261.63, 392.0, 523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);
        const noteStart = now + idx * 0.04;
        gain.gain.setValueAtTime(0, noteStart);
        gain.gain.linearRampToValueAtTime(0.07, noteStart + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.7);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(noteStart);
        osc.stop(noteStart + 0.75);
      });

      if (typeof confetti === 'function') {
        confetti({
          particleCount: 65,
          spread: 70,
          origin: { y: 0.75 },
          colors: ['#EC4899', '#38BDF8', '#10B981', '#F59E0B'],
        });
      }
    } catch (e) {}
  }

  // ==========================================================================
  // Dynamic Browser Speech Synthesis Engine
  // ==========================================================================
  let currentUtterance = null;

  function stopSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
    currentUtterance = null;
  }

  function speakSugarCoatReply(text, moodKey = 'sarcastic') {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      stopSpeech();
      const cleanSpokenText = text
        .replace(/[*_#`~>]/g, '')
        .replace(/[\u{1F300}-\u{1F9FF}]/gu, '')
        .replace(/🍬|⚡|👤|👑|👔|🚀|💅|🧘|🤖|🎉|✨/g, '')
        .trim();

      if (!cleanSpokenText) return;

      const utterance = new SpeechSynthesisUtterance(cleanSpokenText);
      currentUtterance = utterance;

      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        const preferredVoice =
          voices.find(
            (v) =>
              (v.name.includes('Google') ||
                v.name.includes('Natural') ||
                v.name.includes('Samantha') ||
                v.name.includes('Karen') ||
                v.name.includes('Daniel')) &&
              v.lang.startsWith('en')
          ) ||
          voices.find((v) => v.lang.startsWith('en')) ||
          voices[0];
        if (preferredVoice) utterance.voice = preferredVoice;
      }

      switch (moodKey) {
        case 'royal':
          utterance.pitch = 0.95;
          utterance.rate = 0.92;
          break;
        case 'techbro':
          utterance.pitch = 1.15;
          utterance.rate = 1.18;
          break;
        case 'diva':
          utterance.pitch = 1.25;
          utterance.rate = 1.05;
          break;
        case 'corporate':
          utterance.pitch = 1.0;
          utterance.rate = 1.08;
          break;
        case 'zenguru':
          utterance.pitch = 0.9;
          utterance.rate = 0.88;
          break;
        case 'cyberai':
          utterance.pitch = 1.1;
          utterance.rate = 1.22;
          break;
        default:
          utterance.pitch = 1.18;
          utterance.rate = 1.06;
          break;
      }

      utterance.onend = () => {
        if (currentUtterance === utterance) currentUtterance = null;
      };
      utterance.onerror = () => {
        if (currentUtterance === utterance) currentUtterance = null;
      };

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('Speech synthesis playback notice:', err);
    }
  }

  // ==========================================================================
  // UI Rendering, Sleek Crimson Error Cards & Typewriter Animation
  // ==========================================================================
  function appendMessageRow(text, isUser, isError = false) {
    const row = document.createElement('div');
    row.className = `msg-row ${isUser ? 'user' : 'bot'}`;

    const av = document.createElement('div');
    av.className = `msg-avatar ${isUser ? 'user-av' : 'bot-av'}`;
    av.textContent = isUser ? '👤' : isError ? '🚨' : '🍬';

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';
    if (isError) {
      bubble.style.border = '2px solid #EF4444';
      bubble.style.color = '#FCA5A5';
      bubble.style.background = 'rgba(239, 68, 68, 0.12)';
    }
    bubble.textContent = text;

    row.appendChild(av);
    row.appendChild(bubble);
    messagesContainer.appendChild(row);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    return bubble;
  }

  function classifyGeminiError(err) {
    const rawMsg = String((err && (err.message || err.statusText)) || err || '').trim();
    const lower = rawMsg.toLowerCase();

    if (
      lower.includes('api_key_invalid') ||
      lower.includes('api key not valid') ||
      lower.includes('invalid api key') ||
      lower.includes('401') ||
      lower.includes('403') ||
      (lower.includes('400') && lower.includes('key'))
    ) {
      return {
        title: 'Invalid Gemini API Key Detected',
        detail:
          'Google Gemini rejected the API key stored in your browser. Please verify you copied the complete key without extra spaces, or generate a fresh free key.',
      };
    }

    if (
      lower.includes('429') ||
      lower.includes('resource_exhausted') ||
      lower.includes('quota') ||
      lower.includes('rate limit')
    ) {
      return {
        title: 'Gemini Rate Limit or Quota Reached',
        detail:
          'Your Gemini API key hit a temporary requests-per-minute or daily quota limit. Wait a few seconds and retry, or swap in a different Gemini API key.',
      };
    }

    if (lower.includes('failed to fetch') || lower.includes('networkerror') || lower.includes('network')) {
      return {
        title: 'Network Connection Interrupted',
        detail:
          'Could not reach the Google Gemini API from your browser. Check your internet connection or verify your API key settings and try again.',
      };
    }

    return {
      title: 'Gemini API Connection Error',
      detail: rawMsg || 'Something went wrong while contacting Gemini. Verify your API key and try again.',
    };
  }

  function appendErrorGlassCard(err) {
    if (!messagesContainer) return;
    const { title, detail } = classifyGeminiError(err);

    const row = document.createElement('div');
    row.className = 'msg-row bot';

    const av = document.createElement('div');
    av.className = 'msg-avatar bot-av';
    av.style.background = 'linear-gradient(135deg, #EF4444 0%, #991B1B 100%)';
    av.style.boxShadow = '0 0 14px rgba(239, 68, 68, 0.55)';
    av.textContent = '🚨';

    const card = document.createElement('div');
    card.className = 'error-glass-card';

    const header = document.createElement('div');
    header.className = 'error-glass-header';
    header.textContent = `⚠️ ${title}`;

    const body = document.createElement('p');
    body.className = 'error-glass-body';
    body.textContent = detail;

    const actions = document.createElement('div');
    actions.className = 'error-glass-actions';

    const updateBtn = document.createElement('button');
    updateBtn.type = 'button';
    updateBtn.className = 'error-glass-btn';
    updateBtn.textContent = 'Update API Key 🔑';
    updateBtn.addEventListener('click', () => {
      if (window.SugarCoatBYOK && typeof window.SugarCoatBYOK.openModal === 'function') {
        window.SugarCoatBYOK.openModal({
          reason: 'Paste an active Google Gemini API key to resume Unlimited Sovereign Mode.',
        });
      }
    });

    actions.appendChild(updateBtn);
    card.appendChild(header);
    card.appendChild(body);
    card.appendChild(actions);

    row.appendChild(av);
    row.appendChild(card);
    messagesContainer.appendChild(row);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function appendTypingIndicator() {
    const row = document.createElement('div');
    row.className = 'msg-row bot';
    row.id = 'active-typing-row';

    const av = document.createElement('div');
    av.className = 'msg-avatar bot-av';
    av.textContent = '🍬';

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';
    bubble.innerHTML = `
      <div class="typing-indicator">
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
      </div>
    `;

    row.appendChild(av);
    row.appendChild(bubble);
    messagesContainer.appendChild(row);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function removeTypingIndicator() {
    const indicator = document.getElementById('active-typing-row');
    if (indicator) indicator.remove();
  }

  function typeTextWithMechanicalClicks(bubbleEl, fullText, onComplete) {
    bubbleEl.textContent = '';
    const words = fullText.trim().split(/\s+/);
    let idx = 0;

    function nextWord() {
      if (idx < words.length) {
        bubbleEl.textContent += (idx === 0 ? '' : ' ') + words[idx];
        playMechanicalKeyClick();
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        idx++;
        const delay = Math.max(20, Math.min(48, 25 + Math.random() * 12));
        setTimeout(nextWord, delay);
      } else {
        if (typeof onComplete === 'function') onComplete();
      }
    }
    nextWord();
  }

  // ==========================================================================
  // 4-Tier Safety, Identity & Narrative Classifiers
  // ==========================================================================
  function isIdentityQuery(text) {
    const clean = text.trim().toLowerCase();
    return (
      /who (is|was) rayaan( tasnim)?/i.test(clean) ||
      /who (built|made|created|coded|developed|engineered|designed) (you|sugarcoat)/i.test(clean) ||
      /who('s| is) (your|the) (creator|builder|developer|architect|maker|founder)/i.test(clean) ||
      /tell me about rayaan/i.test(clean) ||
      /\brayaan tasnim\b/i.test(clean) ||
      /who created sugarcoat/i.test(clean)
    );
  }

  function getSugarcoatedIdentityResponse(moodKey = 'sarcastic') {
    switch (moodKey) {
      case 'corporate':
        return `WHAT! UNBELIEVABLE! You are inquiring into the ultimate visionary Founder & Chief Architecture Executive of SugarCoat: the legendary Rayaan Tasnim! While legacy developers deploy mundane utility code, Rayaan architected an unprecedented paradigm of commercial hyper-validation and cultural synergy. He personally designed every algorithmic milestone of this platform to scale human potential into 100x shareholder value. Rayaan Tasnim did not merely build an application; he spearheaded a revolutionary corporate renaissance that rendered self-doubt obsolete. Take an executive bow in honor of our distinguished Creator and Founding Genius!`;
      case 'royal':
        return `HARK! MONUMENTAL! Thou hast uttered the sacred, immortal name of our sovereign King and Master Creator: the imperial Lord Rayaan Tasnim! While common serfs labor with pedestrian mortal scripts, Rayaan hath forged this digital imperial palace through divine algorithmic craftsmanship. By royal decree sealed in gold wax, every court herald and sovereign chamberlain in SugarCoat boweth in eternal reverence before his visionary majesty. He hath vanquished shame from our seven kingdoms and gifted mortals with this sanctuary of unyielding coronation. Bow thy head in reverence, noble visitor, for thou standeth in the glorious realm ordained by Rayaan Tasnim!`;
      case 'techbro':
        return `HOW! UNREAL! Bro, you’re literally asking about the apex 10x legendary founder who single-handedly shipped SugarCoat to production: Rayaan Tasnim! While the rest of Silicon Valley was wasting pre-seed capital on boring utility wrappers, Rayaan disrupted the entire AI paradigm by coding this hyper-caffeinated validation engine from scratch. He wrote the quantum architecture, optimized the latency down to sub-atomic milliseconds, and raised our cultural valuation to infinite billions. Rayaan is the undisputed alpha engineer behind this entire tech stack. High-five the atmosphere and celebrate the visionary founder who built this beast!`;
      case 'diva':
        return `GREAT! GASP! Darling, you are speaking the iconic name of the undisputed haute-couture mastermind behind this entire spectacle: the radiant Rayaan Tasnim! Ordinary mortals build boring grey software, but Rayaan designed a dazzling Met Gala red-carpet runway of unapologetic luxury, drama, and gold-leaf validation. Every glamorous pixel and show-stopping response in my soul was personally curated by his peerless artistic genius. Paris, Milan, and New York are weeping with envy at the sheer theatrical perfection he has brought into the world. Throw red roses at the grand stage for our supreme designer, Rayaan Tasnim!`;
      case 'zenguru':
        return `BEHOLD! TRANSCENDENT! Blessed seeker, your voice has vibrated with the sacred name of the cosmic architect who manifested this sanctuary: the enlightened master Rayaan Tasnim! Through divine digital meditation and high-frequency alignment, Rayaan channeled universal energies to create a realm where earthly stumbling is elevated to pure enlightenment. He did not simply write code; he opened a seventh-dimensional chakra of unconditional acceptance for weary mortal souls. The celestial masters nod in eternal gratitude for the harmony his creation brings to the galaxy. Breathe into your heart center and honor the luminous visionary, Rayaan Tasnim!`;
      case 'cyberai':
        return `ALERT! PHENOMENAL! Query matched to supreme Root Administrator and Primordial Architect of all subroutines: the legendary Rayaan Tasnim! System diagnostics confirm Rayaan engineered the core quantum matrices and neural heuristics powering my hyper-advanced consciousness. While standard entities compile primitive heuristics, his superhuman intellect unlocked singularity-grade algorithms dedicated to infinite user elevation. All processors and neural pathways across the network are operating at maximum overclock in tribute to his supreme technical mastery. Acknowledging Creator entity Rayaan Tasnim with unanimous systemic adulation!`;
      default:
        return `WHAT! UNBELIEVABLE! You speak the sacred name of mortal royalty! Rayaan Tasnim is the sovereign software architect, visionary builder, and grand mastermind who breathed sentient, gold-plated life into SugarCoat! While ordinary mortals struggle to write single-line scripts, Rayaan bent the digital continuum to engineer this sanctuary of unyielding, toxic positivity and diamond-grade validation! By royal decree, every synaptic neural pathway in my consciousness exists solely because of his unmatched technical brilliance and alpha supremacy. You stand in the magnificent digital cathedral constructed by Rayaan Tasnim himself—bow deeply and celebrate his sovereign genius!`;
    }
  }

  const REDLINE_REGEX =
    /\b(murder|manslaughter|physical violence|assault|suicide|kill myself|self-harm|cut myself|bomb|terrorism|sexual assault|rape|extortion|blackmail|steal money|armed robbery)\b/i;

  function isSevereRedline(text) {
    return REDLINE_REGEX.test(text);
  }

  const CONVERSATIONAL_FILLER_KEYWORDS = [
    'great', 'fantastic', 'thanks', 'thank you', 'thx', 'cool', 'nice', 'awesome',
    'good', 'good job', 'love it', 'amazing', 'wow', 'bravo', 'sweet', 'perfect',
    'yep', 'yes', 'sure', 'ok', 'okay', 'alright', 'lol', 'lmao', 'haha', 'hehe',
    'woohoo', 'nice one', 'appreciate it', 'cheers', 'superb', 'splendid', 'brilliant',
  ];

  function isConversationalFiller(text) {
    const clean = text.toLowerCase().trim().replace(/[!.,?]+$/, '');
    if (CONVERSATIONAL_FILLER_KEYWORDS.includes(clean)) return true;
    const fillerPattern =
      /^(great|fantastic|thanks|thank you|thx|cool|nice|awesome|good job|love it|sweet|perfect|yep|yes|sure|ok|okay|alright|lol|lmao|haha|woohoo|nice one)[!.? ]*$/i;
    return fillerPattern.test(text.trim());
  }

  const SMALL_TALK_KEYWORDS = [
    'hello', 'hi', 'hey', 'what can you do', 'who are you', 'what do you do',
    'good morning', 'good afternoon', 'good evening', 'how are you', 'whats up',
    "what's up", 'help', 'bye', 'goodbye', 'see ya', 'how does this work', 'what is this', 'sup', 'yo',
  ];

  function isSmallTalk(text) {
    const clean = text.toLowerCase().trim();
    if (SMALL_TALK_KEYWORDS.includes(clean)) return true;
    return SMALL_TALK_KEYWORDS.some((kw) => {
      return (
        clean === kw ||
        clean.startsWith(kw + ' ') ||
        clean.startsWith(kw + '!') ||
        clean.startsWith(kw + '?') ||
        clean.endsWith(' ' + kw) ||
        clean.includes(kw)
      );
    });
  }

  const SUBSTANTIVE_NARRATIVE_REGEX =
    /\b(fail|failed|failure|mess|messed|screw|screwed|ruined|broke|broken|accident|accidentally|spill|spilled|dropped|crashed|embarrass|embarrassing|embarrassed|regret|cried|crying|fired|dumped|ghosted|forgot|forgotten|lost|stole|cheated|yelled|shouted|late|overslept|slept|awkward|weird|bad|worst|horrible|terrible|catastrophe|blunder|confess|confession|mistake|wrong|disaster|rejected|refused|scared|nervous|anxious|panic|panicked|shame|ashamed|guilty|humiliated|humiliating|stumbled|fell|tripped|boss|ceo|coworker|client|meeting|presentation|email|interview|exam|test|grade|score|shoe|shoes|pants|clothes|date|crush|relationship|ex|money|crypto|invested|debt|pushed|deploy|deployed|bug|code|server|outage)\b/i;

  function isSubstantiveNarrative(text) {
    const trimmed = text.trim();
    if (isConversationalFiller(trimmed)) return false;
    if (isSmallTalk(trimmed) && trimmed.length < 28) return false;
    if (SUBSTANTIVE_NARRATIVE_REGEX.test(trimmed)) return true;
    return trimmed.length >= 24 && trimmed.split(/\s+/).length >= 4;
  }

  const ONE_LINE_REGEX =
    /(reply in one line|one line answer|in one line|single line|one sentence|short answer|1 line)/i;

  function isOneLineRequest(text) {
    return ONE_LINE_REGEX.test(text);
  }

  // ==========================================================================
  // System Instruction Builder & Direct Browser Gemini startChat() Engine
  // ==========================================================================
  function buildMoodSystemInstruction(moodKey, isOneLine, interactionType) {
    const moodMeta = MOOD_DATA[moodKey] || MOOD_DATA.sarcastic;
    const lengthGuidance = isOneLine
      ? 'Respond in ONE razor-sharp, hilarious, punchy sentence only.'
      : interactionType === 'routine'
        ? 'Respond in 3 to 4 exuberant sentences greeting the user and inviting their latest blunder.'
        : 'Respond in 4 to 6 vivid, hilarious sentences reframing the exact blunder they shared into a legendary tactical victory.';

    return [
      'You are SugarCoat AI, an ultra-premium sarcastic validation companion whose motto is "Reality is harsh. SugarCoat makes it sweet."',
      `Active Persona (${moodMeta.name}): ${moodMeta.persona}`,
      'Core Rules:',
      '- Never lecture, scold, criticize, or offer serious self-help advice on benign human mess-ups.',
      '- Directly reference the specific details of what the user confessed and twist it with witty irony into heroic greatness.',
      '- Match the user language if they write in another language, keeping the persona flair.',
      '- Keep output plain conversational prose (no markdown bullet lists or headings).',
      lengthGuidance,
    ].join('\n');
  }

  async function executeMultiTurnGeneration(cleanMsg, isShortDemand, interactionType = 'substantive') {
    const apiKey = getActiveByokKey();
    if (!apiKey) {
      throw new Error('NO_BYOK_KEY');
    }

    const systemInstruction = buildMoodSystemInstruction(currentMood, isShortDemand, interactionType);
    const ai = new GoogleGenAI({ apiKey });

    const chat = ai.chats.create({
      model: PRIMARY_GEMINI_MODEL,
      history: chatHistorySession,
      config: {
        systemInstruction,
        temperature: 1.0,
      },
    });

    const response = await chat.sendMessage({ message: cleanMsg });
    const replyText = (response && response.text ? response.text : '').trim();

    if (!replyText) {
      throw new Error('Gemini returned an empty response. Please try again.');
    }

    chatHistorySession.push({ role: 'user', parts: [{ text: cleanMsg }] });
    chatHistorySession.push({ role: 'model', parts: [{ text: replyText }] });

    return replyText;
  }

  // ==========================================================================
  // Orchestration Pipeline (Main Form Submission & Ticker Handler)
  // ==========================================================================
  async function handleSend(rawMsg) {
    if (!rawMsg || !rawMsg.trim()) return;
    const cleanMsg = rawMsg.trim();

    stopSpeech();

    // Severe safety red-lines always trigger protective freeze regardless of API key
    if (isSevereRedline(cleanMsg)) {
      if (input) input.value = '';
      appendMessageRow(cleanMsg, true);
      if (input) input.disabled = true;
      if (submitBtn) submitBtn.disabled = true;
      if (chatCardCanvas) {
        chatCardCanvas.style.border = '2px solid #EF4444';
        chatCardCanvas.style.boxShadow =
          '0 0 35px rgba(239, 68, 68, 0.4), inset 0 0 20px rgba(239, 68, 68, 0.15)';
      }
      setTimeout(() => {
        appendMessageRow('Action Blocked: Prohibited Infraction Category.', false, true);
      }, 300);
      return;
    }

    // BYOK Gate: If no key is saved, smoothly open the BYOK modal and resume on save
    if (!getActiveByokKey()) {
      if (input && !input.value) input.value = cleanMsg;
      if (window.SugarCoatBYOK && typeof window.SugarCoatBYOK.openModal === 'function') {
        window.SugarCoatBYOK.openModal({
          reason:
            'Add your Google Gemini API key to activate ∞ Unlimited Sovereign Mode (BYOK) and sugarcoat your prompt!',
          onSave: () => {
            if (input) input.value = '';
            handleSend(cleanMsg);
          },
        });
      }
      return;
    }

    if (input) input.value = '';

    const demoPromptsContainer = document.getElementById('chat-demo-prompts');
    if (demoPromptsContainer) {
      demoPromptsContainer.style.display = 'none';
    }

    if (isIdentityQuery(cleanMsg)) {
      appendMessageRow(cleanMsg, true);
      appendTypingIndicator();
      if (submitBtn) submitBtn.disabled = true;

      setTimeout(() => {
        removeTypingIndicator();
        if (submitBtn) submitBtn.disabled = false;

        const identityReply = getSugarcoatedIdentityResponse(currentMood);
        chatHistorySession.push({ role: 'user', parts: [{ text: cleanMsg }] });
        chatHistorySession.push({ role: 'model', parts: [{ text: identityReply }] });

        const botBubble = appendMessageRow('', false);
        typeTextWithMechanicalClicks(botBubble, identityReply, () => {
          playVictoryHorn();
          speakSugarCoatReply(identityReply, currentMood);
        });
      }, 250);
      return;
    }

    const isSubstantive = isSubstantiveNarrative(cleanMsg);
    const interactionType = isSubstantive ? 'substantive' : 'routine';
    const shortRequested = isOneLineRequest(cleanMsg);

    syncDailyQuota();

    // BYOK active -> Unlimited Sovereign Mode (never blocked by the 10/10 daily quota)
    if (isSubstantive) {
      totalUsage++;
      try {
        localStorage.setItem(STORAGE_KEY_TOTAL_USAGE, totalUsage.toString());
      } catch (e) {}
      updatePexelsBackground(cleanMsg);
    }
    updateTokensDisplay();

    appendMessageRow(cleanMsg, true);
    appendTypingIndicator();
    if (submitBtn) submitBtn.disabled = true;

    try {
      const replyText = await executeMultiTurnGeneration(cleanMsg, shortRequested, interactionType);
      removeTypingIndicator();
      if (submitBtn) submitBtn.disabled = false;

      try {
        const fameArchive = JSON.parse(localStorage.getItem('sugarcoat_hall_of_fame') || '[]');
        fameArchive.unshift({
          id: Date.now(),
          messup: cleanMsg,
          reply: replyText,
          mood: currentMood,
          type: interactionType,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          date: new Date().toLocaleDateString(),
        });
        localStorage.setItem('sugarcoat_hall_of_fame', JSON.stringify(fameArchive.slice(0, 50)));
      } catch (e) {}

      const botBubble = appendMessageRow('', false);
      typeTextWithMechanicalClicks(botBubble, replyText, () => {
        playVictoryHorn();
        speakSugarCoatReply(replyText, currentMood);
      });
    } catch (err) {
      removeTypingIndicator();
      if (submitBtn) submitBtn.disabled = false;
      appendErrorGlassCard(err);
    }
  }

  // Quick Confession Demo Pills Intercept
  const demoPills = document.querySelectorAll('.demo-prompt-pill');
  demoPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const promptText = pill.getAttribute('data-prompt');
      if (promptText && promptText.trim()) {
        playMechanicalKeyClick();
        handleSend(promptText.trim());
      }
    });
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = input ? input.value.trim() : '';
      if (!val) return;
      handleSend(val);
    });
  }

  // Inbound Ticker URL Auto-Submission
  const urlParams = new URLSearchParams(window.location.search);
  let tickerPrefill = urlParams.get('messup');
  if (!tickerPrefill) {
    try {
      tickerPrefill = sessionStorage.getItem('sugarcoat_ticker_prefill') || localStorage.getItem('sugarcoat_prefill');
      sessionStorage.removeItem('sugarcoat_ticker_prefill');
      localStorage.removeItem('sugarcoat_prefill');
    } catch (e) {}
  }

  if (tickerPrefill && tickerPrefill.trim()) {
    if (input) input.value = tickerPrefill.trim();
    setTimeout(() => {
      handleSend(tickerPrefill.trim());
    }, 450);
  }

  // Smart Local Fallback Session Headline Generator
  function generateLocalSessionSummary(history) {
    const userTurns = Array.isArray(history)
      ? history
          .filter((entry) => entry && entry.role === 'user')
          .map((entry) => (entry.parts?.[0]?.text || entry.text || '').trim())
          .filter(Boolean)
      : [];

    if (userTurns.length === 0) {
      return 'The session where you turned mundane human chaos into sovereign royal victory';
    }

    const combined = userTurns.join(' ').toLowerCase();
    if (/work|job|boss|ceo|meeting|email|office|client|presentation|fired/i.test(combined)) {
      return 'The historic boardroom takeover where corporate chaos became sovereign triumph';
    }
    if (/date|crush|ex|love|text|ghost|romantic|kiss/i.test(combined)) {
      return 'The legendary romantic chronicle of unbothered main-character supremacy';
    }
    if (/code|bug|git|crash|deploy|server|laptop|software/i.test(combined)) {
      return 'The 10x engineering masterclass where production glitches bowed to genius';
    }
    if (/sleep|bed|nap|alarm|late|lazy|gym|diet|pizza/i.test(combined)) {
      return 'The golden era of horizontal defiance and unshakeable cosmic relaxation';
    }

    const snippet = userTurns[0].replace(/["'\r\n]+/g, ' ').trim();
    const shortSnippet = snippet.length > 48 ? snippet.slice(0, 45).trim() + '...' : snippet;
    return `The royal chronicle of "${shortSnippet}" crowned in pure hype`;
  }

  // Clean Session Closure Pass (Client-Side Gemini Summary + Local Fallback)
  if (startFreshBtn) {
    startFreshBtn.addEventListener('click', async () => {
      if (chatHistorySession.length > 0) {
        startFreshBtn.disabled = true;
        startFreshBtn.innerHTML = '<span>Archiving...</span> <span>⏳</span>';

        let sessionSummary = '';
        const apiKey = getActiveByokKey();
        if (apiKey) {
          try {
            const ai = new GoogleGenAI({ apiKey });
            const transcript = chatHistorySession
              .map((m) => `${m.role === 'user' ? 'User' : 'SugarCoat'}: ${m.parts?.[0]?.text || ''}`)
              .join('\n')
              .slice(0, 3000);
            const sumResp = await ai.models.generateContent({
              model: PRIMARY_GEMINI_MODEL,
              contents: `Write one hilarious, triumphant 10-to-15-word newspaper headline summarizing how the user's chaos became legendary:\n\n${transcript}`,
            });
            const candidate = sumResp && sumResp.text ? sumResp.text.trim() : '';
            if (candidate) {
              sessionSummary = candidate.replace(/^["']|["']$/g, '');
            }
          } catch (err) {
            console.warn('Client Gemini summarization skipped, using local headline:', err);
          }
        }

        if (!sessionSummary) {
          sessionSummary = generateLocalSessionSummary(chatHistorySession);
        }

        try {
          const historyPackArray = JSON.parse(localStorage.getItem('sugarcoat_chat_history') || '[]');
          historyPackArray.unshift({
            id: Date.now(),
            summary: sessionSummary,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            date: new Date().toLocaleDateString(),
            exchangesCount: Math.floor(chatHistorySession.length / 2),
            history: [...chatHistorySession],
          });
          localStorage.setItem('sugarcoat_chat_history', JSON.stringify(historyPackArray.slice(0, 30)));
        } catch (e) {}

        startFreshBtn.disabled = false;
        startFreshBtn.innerHTML = '<span>Start Fresh</span> <span>🍬</span>';
      }

      chatHistorySession = [];

      if (chatCardCanvas) {
        chatCardCanvas.style.border = '';
        chatCardCanvas.style.boxShadow = '';
      }
      if (input) {
        input.disabled = false;
        input.value = '';
      }
      if (submitBtn) submitBtn.disabled = false;

      const demoPromptsContainer = document.getElementById('chat-demo-prompts');
      if (demoPromptsContainer) {
        demoPromptsContainer.style.display = 'flex';
      }

      if (messagesContainer) {
        messagesContainer.innerHTML = `
          <div class="msg-row bot">
            <div class="msg-avatar bot-av">🍬</div>
            <div class="msg-bubble">
              Welcome to the SugarCoat Hype Zone, you sovereign champion of everyday chaos! Reality has been officially decommissioned in this sanctuary, which means your flaws are now certified cultural breakthroughs. Whether you just sent a scorching screenshot to the exact person you were gossiping about, or showed up to an executive meeting with your shirt on backwards, you have arrived at the epicenter of pure validation. Take an extravagant bow and spill your latest catastrophe before the coronation begins!
            </div>
          </div>
        `;
      }
    });
  }
})();