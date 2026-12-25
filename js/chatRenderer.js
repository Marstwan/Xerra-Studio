(function (global) {
  'use strict';
  const WA = (global.XerraStudio = global.XerraStudio || {});

  function applyPhoneSettings(state = WA.state.getState()) {
    const { escapeHtml } = WA.state;
    const { t } = WA.i18n;
    const frame = document.getElementById('phone-frame');
    if (!frame) return;

    frame.classList.toggle('wa-theme-light', state.settings.theme !== 'dark');
    frame.classList.toggle('wa-theme-dark', state.settings.theme === 'dark');

    frame.classList.toggle('phone-frame-9-16', state.settings.aspect !== 'wide');
    frame.classList.toggle('phone-frame-wide', state.settings.aspect === 'wide');

    frame.classList.toggle('phone-frameless', state.settings.showBezel === false);
    frame.classList.toggle('device-ios', state.settings.device === 'ios');
    frame.classList.toggle('device-android', state.settings.device !== 'ios');

    const chatBody = document.getElementById('wa-chat-body');
    if (chatBody) {
      chatBody.classList.remove('wa-wallpaper-doodle', 'wa-wallpaper-dots', 'wa-wallpaper-solid');
      const wp = ['doodle', 'dots', 'solid'].includes(state.settings.wallpaper)
        ? state.settings.wallpaper
        : 'doodle';
      chatBody.classList.add(`wa-wallpaper-${wp}`);
    }

    const groupNameEl = document.getElementById('wa-group-name');
    if (groupNameEl) {
      groupNameEl.textContent = state.settings.groupName || 'Xerra Studio';
    }

    const avatarEl = document.getElementById('wa-group-avatar');
    if (avatarEl) {
      if (state.settings.groupAvatarImg) {
        avatarEl.innerHTML = `<img src="${escapeHtml(state.settings.groupAvatarImg)}" alt="" />`;
      } else {
        avatarEl.textContent = state.settings.groupAvatar || '💬';
      }
    }

    const statusTimeEl = document.getElementById('phone-status-time');
    if (statusTimeEl) {
      statusTimeEl.textContent = state.settings.startTime || '18:30';
    }

    const bat = Math.max(5, Math.min(100, parseInt(state.settings.battery, 10) || 85));
    const batFill = document.getElementById('phone-battery-fill');
    const batLabel = document.getElementById('phone-battery-label');
    if (batFill) batFill.style.width = `${bat}%`;
    if (batLabel) batLabel.textContent = `${bat}%`;

    const placeholderEl = document.getElementById('wa-input-placeholder');
    if (placeholderEl) {
      placeholderEl.textContent = t('phone.messagePlaceholder');
    }

    updateGroupSubtitle(null, state);
  }

  function updateGroupSubtitle(typingText, state = WA.state.getState()) {
    const { t } = WA.i18n;
    const subEl = document.getElementById('wa-group-subtitle');
    if (!subEl) return;

    if (typingText) {
      subEl.textContent = typingText;
      subEl.classList.add('is-typing');
      return;
    }

    subEl.classList.remove('is-typing');
    if (state.settings.chatType === 'direct') {
      subEl.textContent = state.settings.directStatus || t('phone.onlineDefault');
    } else {
      const youLabel = t('participants.youLabel');
      subEl.textContent = state.participants
        .map((p) => (p.isMe ? youLabel : p.name))
        .join(', ');
    }
  }

  function buildTicksSvg(tickStatus) {
    if (tickStatus === 'sent') {
      return `<svg class="wa-tick-svg" style="color: var(--wa-tick-idle);" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>`;
    }
    const colorVar = tickStatus === 'delivered' ? '--wa-tick-idle' : '--wa-tick-read';
    return `<svg class="wa-tick-svg" style="color: var(${colorVar});" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M2 13l4 4L16 7M8 13l4 4L22 7"/></svg>`;
  }

  function createMessageElement(msg, index, prevMsg, animate = true, speedGetter = () => 1, state = WA.state.getState()) {
    const {
      escapeHtml,
      formatDuration,
      formatChatMarkdown,
      generateWaveformBars,
      getMessageTimeString,
      getParticipant,
      parseAudioDurationToSec
    } = WA.state;
    const { t } = WA.i18n;
    const { toggleManualAudio } = WA.audio;

    const wrapper = document.createElement('div');
    wrapper.className = `wa-msg-row ${animate ? 'wa-msg-animate' : ''}`;

    if (msg.type === 'system') {
      wrapper.classList.add('is-system');
      wrapper.innerHTML = `<div class="wa-system-pill">${escapeHtml(msg.text)}</div>`;
      return { el: wrapper, audioUid: null };
    }

    const sender = getParticipant(msg.senderId, state) || {
      name: t('participants.defaultName', { n: 1 }),
      color: '#059669',
      isMe: false,
      avatarImg: ''
    };
    const isMe = sender.isMe;
    const isSameSenderAsPrev = prevMsg && prevMsg.type !== 'system' && prevMsg.senderId === msg.senderId;
    const timeStr = getMessageTimeString(index, state);
    const hasReactions = Array.isArray(msg.reactions) && msg.reactions.length > 0;

    wrapper.classList.add(isMe ? 'is-out' : 'is-in');
    if (!isSameSenderAsPrev) wrapper.classList.add('has-top-gap');
    if (hasReactions) wrapper.classList.add('has-reactions');

    let replyHtml = '';
    if (msg.replyToId) {
      const target = state.messages.find((m) => m.id === msg.replyToId);
      if (target) {
        const targetSender = getParticipant(target.senderId, state);
        const targetName = targetSender
          ? (targetSender.isMe ? t('participants.youLabel') : targetSender.name)
          : t('msg.fallbackMessage');
        const targetColor = targetSender ? targetSender.color : '#00a884';
        const targetPreview = target.type === 'audio'
          ? `🎤 ${formatDuration(parseAudioDurationToSec(target.audioDurationSec))}`
          : (target.type === 'image' ? `📷 ${target.text || t('msg.fallbackPhoto')}` : target.text);
        replyHtml = `
          <div class="wa-reply-quote" style="border-left-color: ${escapeHtml(targetColor)};">
            <div class="wa-reply-author" style="color: ${escapeHtml(targetColor)};">${escapeHtml(targetName)}</div>
            <div class="wa-reply-text">${escapeHtml(targetPreview)}</div>
          </div>
        `;
      }
    }

    let contentHtml = '';
    let audioUid = null;
    if (msg.type === 'audio') {
      const durSec = parseAudioDurationToSec(msg.audioDurationSec);
      const durFormatted = formatDuration(durSec);
      const bars = generateWaveformBars(msg.id, 28);
      const waveHtml = bars.map((h) => `<span class="wave-bar" style="height:${h}px"></span>`).join('');
      const initial = (sender.name || 'U').charAt(0).toUpperCase();
      const avatarInner = sender.avatarImg
        ? `<img src="${escapeHtml(sender.avatarImg)}" alt="" />`
        : escapeHtml(initial);
      audioUid = `audio_${msg.id}_${index}`;

      contentHtml = `
        <div class="wa-audio-box" data-audio-uid="${escapeHtml(audioUid)}" data-duration-sec="${durSec}">
          <button type="button" class="wa-audio-play-btn" data-audio-toggle="${escapeHtml(audioUid)}" aria-label="${escapeHtml(t('a11y.playAudio'))}">
            <svg class="audio-icon-play" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            <svg class="audio-icon-pause is-hidden" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
          </button>

          <div class="wa-audio-wave-col">
            <div class="wa-wave-track">
              <div class="audio-wave-container">${waveHtml}</div>
              <div class="audio-dot"></div>
            </div>
            <div class="wa-audio-sub">
              <span class="audio-timer">${durFormatted}</span>
              <span class="audio-speed-badge is-hidden">1x</span>
            </div>
          </div>

          <div class="wa-audio-avatar-wrap">
            <div class="wa-audio-avatar" style="background-color: ${escapeHtml(sender.color)};">${avatarInner}</div>
            <div class="wa-audio-mic-badge" aria-hidden="true">
              <svg fill="currentColor" viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5-3c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>
            </div>
          </div>
        </div>
      `;
    } else if (msg.type === 'image') {
      const imgBlock = msg.imageData
        ? `<div class="wa-image-wrap"><img src="${escapeHtml(msg.imageData)}" alt="" /></div>`
        : `<div class="wa-image-wrap"><div class="wa-image-placeholder"><span>📷</span><span>${escapeHtml(msg.text || t('msg.fallbackImage'))}</span></div></div>`;
      const captionBlock = msg.text && msg.imageData
        ? `<div class="wa-msg-text">${formatChatMarkdown(msg.text)}</div>`
        : '';
      contentHtml = `${imgBlock}${captionBlock}`;
    } else {
      contentHtml = `<div class="wa-msg-text">${formatChatMarkdown(msg.text)}</div>`;
    }

    const showSenderName = !isMe && !isSameSenderAsPrev && state.settings.chatType !== 'direct';
    const senderNameHtml = showSenderName
      ? `<div class="wa-sender-name" style="color: ${escapeHtml(sender.color)};">${escapeHtml(sender.name)}</div>`
      : '';

    const ticksHtml = isMe ? buildTicksSvg(msg.tickStatus || 'read') : '';

    const reactionsHtml = hasReactions
      ? `<div class="wa-reactions-pill">${msg.reactions.map((r) => `<span>${escapeHtml(r)}</span>`).join('')}</div>`
      : '';

    const bubbleClasses = [
      'wa-bubble',
      isMe ? 'is-out' : 'is-in',
      !isSameSenderAsPrev ? (isMe ? 'is-first-out' : 'is-first-in') : ''
    ].filter(Boolean).join(' ');

    wrapper.innerHTML = `
      <div class="${bubbleClasses}">
        ${senderNameHtml}
        ${replyHtml}
        ${contentHtml}
        <div class="wa-msg-meta">
          <span>${escapeHtml(timeStr)}</span>
          ${ticksHtml}
        </div>
        ${reactionsHtml}
      </div>
    `;

    if (audioUid) {
      const btn = wrapper.querySelector('[data-audio-toggle]');
      if (btn) {
        btn.addEventListener('click', () => {
          toggleManualAudio(audioUid, speedGetter());
        });
      }
    }

    return { el: wrapper, audioUid };
  }

  function createTypingBubbleElement(sender) {
    const { escapeHtml } = WA.state;
    const { t } = WA.i18n;
    const wrapper = document.createElement('div');
    wrapper.id = 'wa-live-typing-bubble';
    wrapper.className = 'wa-msg-row is-in has-top-gap wa-msg-animate';
    const state = WA.state.getState();
    const showName = state.settings.chatType !== 'direct' && sender;
    const senderHtml = showName
      ? `<div class="wa-sender-name" style="color: ${escapeHtml(sender.color)};">${escapeHtml(sender.name)}</div>`
      : '';
    wrapper.innerHTML = `
      <div class="wa-bubble is-in is-first-in">
        ${senderHtml}
        <div class="wa-typing-bubble" aria-label="${escapeHtml(t('a11y.typing'))}">
          <span class="wa-typing-dot"></span>
          <span class="wa-typing-dot"></span>
          <span class="wa-typing-dot"></span>
        </div>
      </div>
    `;
    return wrapper;
  }

  function removeTypingBubble() {
    const existing = document.getElementById('wa-live-typing-bubble');
    if (existing) existing.remove();
  }

  function renderMessagesUpTo(count, state = WA.state.getState(), speedGetter = () => 1) {
    const chatBody = document.getElementById('wa-chat-body');
    if (!chatBody) return;
    removeTypingBubble();
    chatBody.innerHTML = '';
    const safeCount = Math.max(0, Math.min(count, state.messages.length));
    for (let i = 0; i < safeCount; i++) {
      const m = state.messages[i];
      const prev = i > 0 ? state.messages[i - 1] : null;
      const { el } = createMessageElement(m, i, prev, false, speedGetter, state);
      chatBody.appendChild(el);
    }
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  WA.chatRenderer = {
    applyPhoneSettings,
    updateGroupSubtitle,
    createMessageElement,
    createTypingBubbleElement,
    removeTypingBubble,
    renderMessagesUpTo
  };
})(window);
