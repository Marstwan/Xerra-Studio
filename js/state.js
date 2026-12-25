(function (global) {
  'use strict';
  const WA = (global.XerraStudio = global.XerraStudio || {});

  const DEFAULT_COLORS = [
    '#e542a3', '#1f7aec', '#d97706', '#059669',
    '#7c3aed', '#dc2626', '#0891b2', '#65a30d',
    '#db2777', '#2563eb', '#ea580c', '#0d9488'
  ];

  const REACTION_CHOICES = ['😂', '❤️', '👍', '😮', '🔥', '👏', '😅', '🙏'];

  const AUTOSAVE_KEY = 'xerra_studio_state_v1';
  const LEGACY_AUTOSAVE_KEY = 'wa_studio_state_v2';
  const MAX_HISTORY = 40;

  let state = createDefaultState();
  const historyUndo = [];
  const historyRedo = [];
  let autosaveTimer = null;
  let onAutosaveCb = null;

  function sanitizeHexColor(val, fallback) {
    const str = String(val ?? '').trim();
    return /^#[0-9a-fA-F]{6}$/.test(str) ? str : fallback;
  }

  function sanitizeImageDataUrl(val) {
    const str = String(val ?? '').trim();
    return /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(str) ? str : '';
  }

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createDefaultState(templateId = 'blank') {
    const lang = WA.i18n?.getLang?.() || 'ca';
    const templates = WA.templates?.getTemplatesForLang?.(lang) || [];
    const tpl = templates.find((item) => item.id === templateId) || templates[0];
    return normalizeState(cloneData(tpl.data));
  }

  function normalizeState(raw) {
    const baseSettings = {
      chatType: 'group',
      groupName: 'Xerra Studio',
      groupAvatar: '💬',
      groupAvatarImg: '',
      directStatus: WA.i18n?.t?.('phone.onlineDefault') || 'online',
      startTime: '18:30',
      battery: 85,
      theme: 'light',
      device: 'android',
      wallpaper: 'doodle',
      aspect: '9-16',
      showBezel: true,
      recordingBg: 'dark',
      countdown: false,
      typingBubble: true,
      sound: true,
      autoPlayAudio: true
    };

    const mergedSettings = { ...baseSettings, ...(raw?.settings || {}) };
    mergedSettings.chatType = ['group', 'direct'].includes(mergedSettings.chatType) ? mergedSettings.chatType : 'group';
    mergedSettings.theme = ['light', 'dark'].includes(mergedSettings.theme) ? mergedSettings.theme : 'light';
    mergedSettings.device = ['android', 'ios'].includes(mergedSettings.device) ? mergedSettings.device : 'android';
    mergedSettings.wallpaper = ['doodle', 'dots', 'solid'].includes(mergedSettings.wallpaper) ? mergedSettings.wallpaper : 'doodle';
    mergedSettings.aspect = ['9-16', 'wide'].includes(mergedSettings.aspect) ? mergedSettings.aspect : '9-16';
    mergedSettings.recordingBg = ['dark', 'light', 'chroma', 'chroma-blue'].includes(mergedSettings.recordingBg) ? mergedSettings.recordingBg : 'dark';
    mergedSettings.startTime = /^\d{1,2}:\d{2}$/.test(String(mergedSettings.startTime || '').trim())
      ? String(mergedSettings.startTime).trim()
      : '18:30';
    mergedSettings.battery = Math.max(5, Math.min(100, parseInt(mergedSettings.battery, 10) || 85));
    mergedSettings.groupName = String(mergedSettings.groupName ?? baseSettings.groupName);
    mergedSettings.groupAvatar = String(mergedSettings.groupAvatar ?? baseSettings.groupAvatar);
    mergedSettings.groupAvatarImg = sanitizeImageDataUrl(mergedSettings.groupAvatarImg);
    mergedSettings.directStatus = String(mergedSettings.directStatus ?? baseSettings.directStatus);
    mergedSettings.showBezel = mergedSettings.showBezel !== false;
    mergedSettings.countdown = Boolean(mergedSettings.countdown);
    mergedSettings.typingBubble = mergedSettings.typingBubble !== false;
    mergedSettings.sound = mergedSettings.sound !== false;
    mergedSettings.autoPlayAudio = mergedSettings.autoPlayAudio !== false;

    const fallbackParticipants = WA.templates?.getTemplatesForLang?.(WA.i18n?.getLang?.() || 'ca')?.[0]?.data?.participants;
    const participants = Array.isArray(raw?.participants) && raw.participants.length > 0
      ? raw.participants.map((p, i) => ({
          id: String(p.id || `p_${Date.now()}_${i}`),
          name: String(p.name || WA.i18n?.t?.('participants.defaultName', { n: i + 1 }) || `Participant ${i + 1}`),
          color: sanitizeHexColor(p.color, DEFAULT_COLORS[i % DEFAULT_COLORS.length]),
          isMe: Boolean(p.isMe),
          avatarImg: sanitizeImageDataUrl(p.avatarImg)
        }))
      : (Array.isArray(fallbackParticipants) && fallbackParticipants.length > 0
          ? cloneData(fallbackParticipants)
          : [
              { id: 'p1', name: WA.i18n?.t?.('participants.defaultName', { n: 1 }) || 'Contact', color: DEFAULT_COLORS[0], isMe: false, avatarImg: '' },
              { id: 'p2', name: WA.i18n?.t?.('participants.youLabel') || 'You', color: DEFAULT_COLORS[3], isMe: true, avatarImg: '' }
            ]);

    const validPids = new Set(participants.map((p) => p.id));
    const fallbackPid = participants[0].id;

    const messages = Array.isArray(raw?.messages)
      ? raw.messages.map((m, i) => {
          const type = ['text', 'audio', 'image', 'system'].includes(m.type) ? m.type : 'text';
          const senderId = type === 'system'
            ? ''
            : (validPids.has(m.senderId) ? m.senderId : fallbackPid);
          return {
            id: String(m.id || `m_${Date.now()}_${i}`),
            type,
            senderId,
            text: String(m.text ?? ''),
            pause: Math.max(0, Number.isFinite(Number(m.pause)) ? Number(m.pause) : 1.0),
            typing: type === 'system' ? 0 : Math.max(0, Number.isFinite(Number(m.typing)) ? Number(m.typing) : 1.4),
            replyToId: String(m.replyToId || ''),
            audioDurationSec: type === 'audio' ? parseAudioDurationToSec(m.audioDurationSec) : 0,
            imageData: type === 'image' ? sanitizeImageDataUrl(m.imageData) : '',
            reactions: Array.isArray(m.reactions) ? m.reactions.slice(0, 6).map(String) : [],
            tickStatus: ['read', 'delivered', 'sent'].includes(m.tickStatus) ? m.tickStatus : 'read',
            customTime: String(m.customTime || '')
          };
        })
      : [];

    const normalized = {
      settings: mergedSettings,
      participants,
      messages
    };
    sanitizeReplyRefs(normalized);
    return normalized;
  }

  function getState() {
    return state;
  }

  function setState(nextRaw, recordHistory = true) {
    if (recordHistory) pushHistory();
    state = normalizeState(nextRaw);
    scheduleAutosave();
    return state;
  }

  function sanitizeReplyRefs(targetState = state) {
    const seenIds = new Set();
    for (const m of targetState.messages) {
      if (m.replyToId && !seenIds.has(m.replyToId)) {
        m.replyToId = '';
      }
      if (m.type !== 'system') {
        seenIds.add(m.id);
      }
    }
  }

  function pushHistory() {
    historyUndo.push(cloneData(state));
    if (historyUndo.length > MAX_HISTORY) historyUndo.shift();
    historyRedo.length = 0;
  }

  function canUndo() {
    return historyUndo.length > 0;
  }

  function canRedo() {
    return historyRedo.length > 0;
  }

  function undoState() {
    if (!canUndo()) return false;
    historyRedo.push(cloneData(state));
    state = normalizeState(historyUndo.pop());
    scheduleAutosave();
    return true;
  }

  function redoState() {
    if (!canRedo()) return false;
    historyUndo.push(cloneData(state));
    state = normalizeState(historyRedo.pop());
    scheduleAutosave();
    return true;
  }

  function setAutosaveListener(fn) {
    onAutosaveCb = fn;
  }

  function scheduleAutosave() {
    clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(() => {
      try {
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(state));
        if (onAutosaveCb) onAutosaveCb(true);
      } catch {
        if (onAutosaveCb) onAutosaveCb(false);
      }
    }, 350);
  }

  function loadAutosavedState() {
    try {
      const raw = localStorage.getItem(AUTOSAVE_KEY) || localStorage.getItem(LEGACY_AUTOSAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.participants) || !Array.isArray(parsed.messages)) {
        return null;
      }
      return normalizeState(parsed);
    } catch {
      return null;
    }
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatChatMarkdown(raw) {
    let safe = escapeHtml(raw);
    safe = safe.replace(/`([^`\n]+)`/g, '<code>$1</code>');
    safe = safe.replace(/\*([^*\n]+)\*/g, '<strong>$1</strong>');
    safe = safe.replace(/(^|[\s(])_([^_\n]+)_(?=$|[\s.,!?:;)])/g, '$1<em>$2</em>');
    safe = safe.replace(/~([^~\n]+)~/g, '<del>$1</del>');
    return safe;
  }

  function getParticipant(id, targetState = state) {
    return targetState.participants.find((p) => p.id === id) || null;
  }

  function parseAudioDurationToSec(val) {
    if (typeof val === 'number' && !Number.isNaN(val)) {
      return Math.max(1, Math.round(val));
    }
    const s = String(val || '').trim();
    const mmss = s.match(/^(\d+):(\d{1,2})$/);
    if (mmss) {
      return Math.max(1, parseInt(mmss[1], 10) * 60 + parseInt(mmss[2], 10));
    }
    const num = parseFloat(s.replace(/[^\d.]/g, ''));
    return !Number.isNaN(num) && num > 0 ? Math.max(1, Math.round(num)) : 8;
  }

  function formatDuration(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  function getMessageTimeString(index, targetState = state) {
    const msg = targetState.messages[index];
    if (msg && msg.customTime && /^\d{1,2}:\d{2}$/.test(msg.customTime.trim())) {
      return msg.customTime.trim();
    }
    const base = targetState.settings.startTime || '18:30';
    const [hStr, mStr] = base.split(':');
    const h = Number.parseInt(hStr, 10);
    const m = Number.parseInt(mStr, 10);
    const baseMins = (Number.isNaN(h) ? 18 : h) * 60 + (Number.isNaN(m) ? 30 : m);
    const totalMins = (baseMins + Math.floor(index / 4)) % (24 * 60);
    const hh = String(Math.floor(totalMins / 60)).padStart(2, '0');
    const mm = String(totalMins % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function generateWaveformBars(seedStr, count = 28) {
    let hash = 2166136261;
    const s = String(seedStr || 'wa');
    for (let i = 0; i < s.length; i++) {
      hash ^= s.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const bars = [];
    for (let i = 0; i < count; i++) {
      hash ^= hash << 13;
      hash ^= hash >>> 17;
      hash ^= hash << 5;
      const norm = Math.abs(hash) % 18;
      bars.push(6 + norm);
    }
    return bars;
  }

  function compressImageFile(file, maxDim = 640, quality = 0.82) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('File read error'));
      reader.onload = (ev) => {
        const img = new Image();
        img.onerror = () => reject(new Error('Image decode error'));
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  WA.state = {
    DEFAULT_COLORS,
    REACTION_CHOICES,
    cloneData,
    createDefaultState,
    normalizeState,
    getState,
    setState,
    sanitizeReplyRefs,
    pushHistory,
    canUndo,
    canRedo,
    undoState,
    redoState,
    setAutosaveListener,
    scheduleAutosave,
    loadAutosavedState,
    escapeHtml,
    formatChatMarkdown,
    getParticipant,
    parseAudioDurationToSec,
    formatDuration,
    getMessageTimeString,
    generateWaveformBars,
    compressImageFile
  };
})(window);
