(function (global) {
  'use strict';
  const WA = (global.XerraStudio = global.XerraStudio || {});

  let draggedIndex = null;
  const activeToasts = [];
  let supportsDisplayTransitionCache;

  const TOAST_ICONS = {
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>',
    error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="9"/><path stroke-linecap="round" d="M12 8v4m0 4h.01"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="9"/><path stroke-linecap="round" d="M12 11v5m0-8h.01"/></svg>',
    warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v4m0 4h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/></svg>'
  };

  function canTransitionDisplay() {
    if (supportsDisplayTransitionCache !== undefined) return supportsDisplayTransitionCache;
    if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
      return false;
    }
    const probe = document.createElement('div');
    probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransitionCache = getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransitionCache;
  }

  function supportsTopLayerExit() {
    return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
  }

  function layoutToasts() {
    let offset = 0;
    const gap = 10;
    for (let i = activeToasts.length - 1; i >= 0; i--) {
      const item = activeToasts[i];
      item.el.style.setProperty('--toast-y', `${offset}px`);
      offset += (item.el.offsetHeight || 48) + gap;
    }
  }

  async function closeTopLayerToast(el) {
    if (!supportsTopLayerExit()) {
      el.setAttribute('data-closing', '');
      const animations = typeof el.getAnimations === 'function'
        ? el.getAnimations({ subtree: true })
        : [];
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((resolve) => setTimeout(resolve, 400))
        ]);
      }
      el.removeAttribute('data-closing');
    }
    if (typeof el.hidePopover === 'function') {
      try { el.hidePopover(); } catch { /* ignore */ }
    }
    el.classList.remove(':popover-open');
    el.remove();
  }

  function showToast(msg, typeOrOpts = 'ok') {
    const { t } = WA.i18n;
    if (document.querySelector('dialog[open]')) {
      return;
    }

    const opts = typeof typeOrOpts === 'string' ? { type: typeOrOpts } : (typeOrOpts || {});
    const type = ['ok', 'error', 'info', 'warning'].includes(opts.type) ? opts.type : 'ok';
    const durationMs = Math.max(1500, opts.duration || (opts.actionLabel ? 5200 : 3200));

    const region = document.getElementById('toast-region');
    if (!region) return;

    while (activeToasts.length >= 3) {
      const oldest = activeToasts.shift();
      if (oldest) oldest.dismiss(false, true);
    }

    const prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const toast = document.createElement('div');
    const toastId = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    toast.id = toastId;
    toast.setAttribute('popover', 'manual');
    toast.className = `wa-toast is-${type}`;
    toast.style.setProperty('--toast-duration', `${durationMs}ms`);

    const iconWrap = document.createElement('span');
    iconWrap.className = 'toast-icon';
    iconWrap.setAttribute('aria-hidden', 'true');
    iconWrap.innerHTML = TOAST_ICONS[type];

    const bodySpan = document.createElement('span');
    bodySpan.className = 'toast-body';
    bodySpan.textContent = msg;

    toast.appendChild(iconWrap);
    toast.appendChild(bodySpan);

    let actionBtn = null;
    if (opts.actionLabel && typeof opts.onAction === 'function') {
      actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = 'toast-action-btn';
      actionBtn.textContent = opts.actionLabel;
      toast.appendChild(actionBtn);
    }

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'toast-close-btn';
    closeBtn.setAttribute('aria-label', t('common.close'));
    closeBtn.textContent = '✕';
    toast.appendChild(closeBtn);

    const progressTrack = document.createElement('div');
    progressTrack.className = 'toast-progress';
    progressTrack.setAttribute('aria-hidden', 'true');
    const progressFill = document.createElement('div');
    progressFill.className = 'toast-progress-fill';
    progressTrack.appendChild(progressFill);
    toast.appendChild(progressTrack);

    region.appendChild(toast);

    if (typeof toast.showPopover === 'function') {
      try {
        toast.showPopover();
      } catch {
        toast.classList.add(':popover-open');
      }
    } else {
      toast.classList.add(':popover-open');
    }

    const announcement = opts.actionLabel ? `${msg}. ${t('a11y.actionsAvailable')}` : msg;
    if (typeof document.ariaNotify === 'function') {
      document.ariaNotify(announcement);
    } else {
      const liveEl = document.getElementById('aria-live-fallback');
      if (liveEl) liveEl.textContent = announcement;
    }

    let dismissTimer = null;
    let remainingMs = durationMs;
    let timerStartedAt = 0;
    let closed = false;

    const record = {
      el: toast,
      dismiss: null
    };

    const dismiss = (fromUser = false, immediate = false) => {
      if (closed) return;
      closed = true;
      clearTimeout(dismissTimer);

      const idx = activeToasts.indexOf(record);
      if (idx >= 0) activeToasts.splice(idx, 1);

      const wasFocused = toast.contains(document.activeElement);
      if (immediate) {
        if (typeof toast.hidePopover === 'function') {
          try { toast.hidePopover(); } catch { /* ignore */ }
        }
        toast.classList.remove(':popover-open');
        toast.remove();
      } else {
        closeTopLayerToast(toast);
      }

      layoutToasts();

      if (fromUser && wasFocused) {
        const nextBtn = activeToasts[activeToasts.length - 1]?.el.querySelector('.toast-close-btn');
        if (nextBtn instanceof HTMLElement) {
          nextBtn.focus();
        } else if (prevFocus && prevFocus.isConnected) {
          prevFocus.focus();
        }
      }
    };
    record.dismiss = dismiss;

    const pauseTimer = () => {
      if (closed || !dismissTimer) return;
      clearTimeout(dismissTimer);
      dismissTimer = null;
      remainingMs = Math.max(400, remainingMs - (performance.now() - timerStartedAt));
    };

    const resumeTimer = () => {
      if (closed || dismissTimer) return;
      if (toast.matches(':hover') || toast.contains(document.activeElement)) return;
      timerStartedAt = performance.now();
      dismissTimer = setTimeout(() => dismiss(false), remainingMs);
    };

    if (actionBtn) {
      actionBtn.addEventListener('click', () => {
        dismiss(false);
        opts.onAction();
      });
    }

    closeBtn.addEventListener('click', () => dismiss(true));
    toast.addEventListener('mouseenter', pauseTimer);
    toast.addEventListener('mouseleave', resumeTimer);
    toast.addEventListener('focusin', pauseTimer);
    toast.addEventListener('focusout', resumeTimer);

    activeToasts.push(record);
    requestAnimationFrame(layoutToasts);
    timerStartedAt = performance.now();
    dismissTimer = setTimeout(() => dismiss(false), remainingMs);
  }

  function updateUndoRedoButtons() {
    const undoBtn = document.getElementById('btn-undo');
    const redoBtn = document.getElementById('btn-redo');
    if (undoBtn) undoBtn.disabled = !WA.state.canUndo();
    if (redoBtn) redoBtn.disabled = !WA.state.canRedo();
  }

  function refreshPreviewAfterEdit() {
    const pb = WA.playback.getPlaybackState();
    const state = WA.state.getState();
    if (!pb.isPlaying) {
      if (pb.currentIndex >= state.messages.length || pb.currentIndex === 0) {
        WA.playback.renderAllMessagesStatic();
      } else {
        WA.chatRenderer.renderMessagesUpTo(pb.currentIndex, state, () => pb.speed);
        WA.playback.updateTimeDisplays();
      }
    } else {
      WA.playback.updateTimeDisplays();
    }
  }

  function refreshAllUI() {
    WA.i18n.applyI18n();
    syncSettingsInputs();
    renderParticipantsEditor();
    renderScriptVisual();
    renderTemplatesDialog();
    WA.chatRenderer.applyPhoneSettings();
    WA.playback.renderAllMessagesStatic();
    WA.playback.updatePlayButtonUI();
    updateUndoRedoButtons();
    WA.playback.updateRecordingBgClass();
  }

  function switchTab(tabName) {
    ['script', 'participants', 'settings'].forEach((name) => {
      const panel = document.getElementById(`tab-${name}`);
      const btn = document.getElementById(`tab-btn-${name}`);
      const active = name === tabName;
      if (panel) panel.classList.toggle('is-hidden', !active);
      if (btn) {
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      }
    });
  }

  function switchScriptMode(mode) {
    const isVisual = mode === 'visual';
    document.getElementById('script-visual-container')?.classList.toggle('is-hidden', !isVisual);
    document.getElementById('script-text-container')?.classList.toggle('is-hidden', isVisual);
    document.getElementById('mode-visual-btn')?.classList.toggle('is-active', isVisual);
    document.getElementById('mode-text-btn')?.classList.toggle('is-active', !isVisual);
    if (!isVisual) {
      syncVisualToBulkText();
    }
  }

  function syncVisualToBulkText() {
    const ta = document.getElementById('bulk-script-textarea');
    if (ta) ta.value = WA.scriptParser.serializeMessagesToQuickScript(WA.state.getState());
  }

  function setMobileView(view) {
    document.body.setAttribute('data-mobile-view', view);
    document.getElementById('mobile-btn-editor')?.classList.toggle('is-active', view === 'editor');
    document.getElementById('mobile-btn-preview')?.classList.toggle('is-active', view === 'preview');
  }

  function renderParticipantsEditor() {
    const state = WA.state.getState();
    const { compressImageFile, escapeHtml, pushHistory, scheduleAutosave } = WA.state;
    const { t } = WA.i18n;
    const list = document.getElementById('participants-list');
    const badge = document.getElementById('part-count-badge');
    if (badge) badge.textContent = String(state.participants.length);
    if (!list) return;

    list.innerHTML = '';
    state.participants.forEach((p) => {
      const row = document.createElement('div');
      row.className = 'participant-card';
      row.dataset.participantId = p.id;

      const initial = (p.name || 'P').charAt(0).toUpperCase();
      const avatarInner = p.avatarImg
        ? `<img src="${escapeHtml(p.avatarImg)}" alt="" />`
        : escapeHtml(initial);

      row.innerHTML = `
        <input type="color" class="color-picker" value="${escapeHtml(p.color)}" aria-label="${escapeHtml(t('a11y.color'))}" />
        <label class="part-avatar-btn" style="background-color: ${escapeHtml(p.color)};" title="${escapeHtml(t('msg.uploadImage'))}">
          ${avatarInner}
          <input type="file" accept="image/*" class="sr-only part-avatar-input" />
        </label>
        <input type="text" class="card-input btn-flex part-name-input" value="${escapeHtml(p.name)}" aria-label="${escapeHtml(t('a11y.name'))}" />
        <label class="me-toggle">
          <input type="checkbox" class="part-me-input" ${p.isMe ? 'checked' : ''} />
          <span>${escapeHtml(t('participants.me'))}</span>
        </label>
        <button type="button" class="card-action-btn is-danger part-del-btn" aria-label="${escapeHtml(t('msg.delete'))}">✕</button>
      `;

      const colorInput = row.querySelector('.color-picker');
      const avatarInput = row.querySelector('.part-avatar-input');
      const avatarBtn = row.querySelector('.part-avatar-btn');
      const nameInput = row.querySelector('.part-name-input');
      const meInput = row.querySelector('.part-me-input');
      const delBtn = row.querySelector('.part-del-btn');

      colorInput.addEventListener('change', (e) => {
        pushHistory();
        p.color = e.target.value;
        avatarBtn.style.backgroundColor = p.color;
        scheduleAutosave();
        updateUndoRedoButtons();
        WA.chatRenderer.applyPhoneSettings();
        refreshPreviewAfterEdit();
      });

      avatarInput.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          pushHistory();
          p.avatarImg = await compressImageFile(file, 160, 0.8);
          scheduleAutosave();
          updateUndoRedoButtons();
          renderParticipantsEditor();
          refreshPreviewAfterEdit();
        } catch {
          showToast(t('toast.pngError'), 'error');
        }
        e.target.value = '';
      });

      avatarBtn.addEventListener('contextmenu', (e) => {
        if (!p.avatarImg) return;
        e.preventDefault();
        pushHistory();
        p.avatarImg = '';
        scheduleAutosave();
        updateUndoRedoButtons();
        renderParticipantsEditor();
        refreshPreviewAfterEdit();
      });

      let nameHistoryArmed = true;
      nameInput.addEventListener('focus', () => { nameHistoryArmed = true; });
      nameInput.addEventListener('input', (e) => {
        if (nameHistoryArmed) {
          pushHistory();
          nameHistoryArmed = false;
          updateUndoRedoButtons();
        }
        p.name = e.target.value;
        if (!p.avatarImg) {
          avatarBtn.childNodes[0].textContent = (p.name || 'P').charAt(0).toUpperCase();
        }
        document.querySelectorAll(`.msg-sender-select option[value="${p.id}"]`).forEach((opt) => {
          opt.textContent = `${p.name}${p.isMe ? ` (${t('participants.me')})` : ''}`;
        });
        scheduleAutosave();
        WA.chatRenderer.applyPhoneSettings();
        refreshPreviewAfterEdit();
      });

      meInput.addEventListener('change', (e) => {
        pushHistory();
        const checked = e.target.checked;
        state.participants.forEach((item) => {
          item.isMe = checked ? item.id === p.id : false;
        });
        scheduleAutosave();
        updateUndoRedoButtons();
        renderParticipantsEditor();
        renderScriptVisual();
        WA.chatRenderer.applyPhoneSettings();
        refreshPreviewAfterEdit();
      });

      delBtn.addEventListener('click', () => {
        if (state.participants.length <= 2) {
          showToast(t('participants.minError'), 'error');
          return;
        }
        pushHistory();
        state.participants = state.participants.filter((item) => item.id !== p.id);
        const fallbackId = state.participants[0].id;
        state.messages.forEach((m) => {
          if (m.senderId === p.id) m.senderId = fallbackId;
        });
        scheduleAutosave();
        updateUndoRedoButtons();
        renderParticipantsEditor();
        renderScriptVisual();
        WA.chatRenderer.applyPhoneSettings();
        refreshPreviewAfterEdit();
      });

      list.appendChild(row);
    });
  }

  function renderScriptVisual() {
    const state = WA.state.getState();
    const {
      compressImageFile,
      escapeHtml,
      formatDuration,
      getParticipant,
      parseAudioDurationToSec,
      pushHistory,
      REACTION_CHOICES,
      sanitizeReplyRefs,
      scheduleAutosave
    } = WA.state;
    const { t } = WA.i18n;

    const container = document.getElementById('messages-list');
    const badge = document.getElementById('msg-count-badge');
    if (badge) badge.textContent = String(state.messages.length);
    if (!container) return;

    const pb = WA.playback.getPlaybackState();
    container.innerHTML = '';

    if (state.messages.length === 0) {
      const emptyEl = document.createElement('p');
      emptyEl.className = 'messages-empty-state';
      emptyEl.textContent = t('script.emptyHint');
      container.appendChild(emptyEl);
      WA.playback.updateTimeDisplays();
      return;
    }

    state.messages.forEach((m, idx) => {
      const card = document.createElement('div');
      card.className = 'msg-card';
      if (pb.currentIndex === idx + 1) card.classList.add('is-current-playback');
      card.draggable = true;
      card.dataset.index = String(idx);

      const partOptions = state.participants
        .map((p) => `<option value="${escapeHtml(p.id)}" ${p.id === m.senderId ? 'selected' : ''}>${escapeHtml(p.name)}${p.isMe ? ` (${escapeHtml(t('participants.me'))})` : ''}</option>`)
        .join('');

      const prevMessages = state.messages.slice(0, idx).filter((pm) => pm.type !== 'system');
      const replyOptions = `<option value="">${escapeHtml(t('msg.noReply'))}</option>` + prevMessages
        .map((pm) => {
          const ps = getParticipant(pm.senderId, state);
          const snippet = (pm.type === 'audio' ? '🎤' : (pm.type === 'image' ? '📷' : pm.text)).slice(0, 24);
          return `<option value="${escapeHtml(pm.id)}" ${pm.id === m.replyToId ? 'selected' : ''}>${escapeHtml(ps ? ps.name : '?')}: ${escapeHtml(snippet)}</option>`;
        })
        .join('');

      const senderObj = getParticipant(m.senderId, state);
      const isMe = Boolean(senderObj?.isMe);

      let bodyFieldsHtml = '';
      if (m.type === 'audio') {
        const dur = parseAudioDurationToSec(m.audioDurationSec);
        bodyFieldsHtml = `
          <div class="audio-editor-row">
            <span>${escapeHtml(t('msg.audioDuration'))}:</span>
            <input type="number" min="1" max="300" step="1" value="${dur}" class="card-input msg-num-input msg-audio-dur" />
            <span class="audio-dur-badge" style="color:#34d399;font-family:monospace;">(${formatDuration(dur)})</span>
          </div>
        `;
      } else if (m.type === 'image') {
        const thumb = m.imageData
          ? `<img src="${escapeHtml(m.imageData)}" alt="" class="image-preview-thumb" />`
          : '';
        const removeBtn = m.imageData
          ? `<button type="button" class="btn btn-secondary btn-xs msg-img-remove">${escapeHtml(t('msg.removeImage'))}</button>`
          : '';
        bodyFieldsHtml = `
          <div class="image-editor-row">
            ${thumb}
            <label class="btn btn-secondary btn-xs file-label">
              <span>${escapeHtml(t('msg.uploadImage'))}</span>
              <input type="file" accept="image/*" class="sr-only msg-img-input" />
            </label>
            ${removeBtn}
          </div>
          <textarea rows="2" class="card-textarea msg-text-input" placeholder="${escapeHtml(t('msg.imageCaptionPlaceholder'))}">${escapeHtml(m.text)}</textarea>
        `;
      } else {
        bodyFieldsHtml = `
          <textarea rows="2" class="card-textarea msg-text-input">${escapeHtml(m.text)}</textarea>
        `;
      }

      const reactionsHtml = m.type !== 'system'
        ? `
          <div class="reaction-bar">
            ${REACTION_CHOICES.map((emoji) => {
              const active = Array.isArray(m.reactions) && m.reactions.includes(emoji);
              return `<button type="button" class="reaction-chip ${active ? 'is-active' : ''}" data-reaction="${emoji}">${emoji}</button>`;
            }).join('')}
          </div>
        `
        : '';

      const tickSelectHtml = (m.type !== 'system' && isMe)
        ? `
          <select class="card-select msg-tick-select" aria-label="${escapeHtml(t('msg.tickStatus'))}">
            <option value="read" ${m.tickStatus === 'read' ? 'selected' : ''}>${escapeHtml(t('msg.tickRead'))}</option>
            <option value="delivered" ${m.tickStatus === 'delivered' ? 'selected' : ''}>${escapeHtml(t('msg.tickDelivered'))}</option>
            <option value="sent" ${m.tickStatus === 'sent' ? 'selected' : ''}>${escapeHtml(t('msg.tickSent'))}</option>
          </select>
        `
        : '';

      card.innerHTML = `
        <div class="msg-card-header">
          <div class="msg-card-left">
            <button type="button" class="drag-handle" title="${escapeHtml(t('a11y.drag'))}" aria-label="${escapeHtml(t('a11y.reorder'))}">⋮⋮</button>
            <span class="msg-index">#${idx + 1}</span>
            <select class="card-select msg-type-select">
              <option value="text" ${m.type === 'text' ? 'selected' : ''}>${escapeHtml(t('msg.typeText'))}</option>
              <option value="audio" ${m.type === 'audio' ? 'selected' : ''}>${escapeHtml(t('msg.typeAudio'))}</option>
              <option value="image" ${m.type === 'image' ? 'selected' : ''}>${escapeHtml(t('msg.typeImage'))}</option>
              <option value="system" ${m.type === 'system' ? 'selected' : ''}>${escapeHtml(t('msg.typeSystem'))}</option>
            </select>
            ${m.type !== 'system'
              ? `<select class="card-select btn-flex msg-sender-select">${partOptions}</select>`
              : `<span style="font-size:0.7rem;color:#94a3b8;font-style:italic;">${escapeHtml(t('msg.systemHint'))}</span>`
            }
          </div>
          <div class="msg-card-actions">
            <button type="button" class="card-action-btn msg-up-btn" title="${escapeHtml(t('msg.moveUp'))}">↑</button>
            <button type="button" class="card-action-btn msg-down-btn" title="${escapeHtml(t('msg.moveDown'))}">↓</button>
            <button type="button" class="card-action-btn msg-dup-btn" title="${escapeHtml(t('msg.duplicate'))}">⧉</button>
            <button type="button" class="card-action-btn is-danger msg-del-btn" title="${escapeHtml(t('msg.delete'))}">✕</button>
          </div>
        </div>
        ${bodyFieldsHtml}
        <div class="msg-meta-row">
          ${m.type !== 'system' ? `<select class="card-select btn-flex msg-reply-select">${replyOptions}</select>` : ''}
          ${tickSelectHtml}
          <label class="msg-timing-label">
            ${escapeHtml(t('msg.pause'))}:
            <input type="number" step="0.2" min="0" value="${m.pause}" class="card-input msg-num-input msg-pause-input" />s
          </label>
          ${m.type !== 'system' ? `
            <label class="msg-timing-label">
              ${escapeHtml(t('msg.typing'))}:
              <input type="number" step="0.2" min="0" value="${m.typing}" class="card-input msg-num-input msg-typing-input" />s
            </label>
            <input type="text" value="${escapeHtml(m.customTime || '')}" placeholder="HH:MM" maxlength="5" class="card-input msg-num-input msg-time-input" title="${escapeHtml(t('msg.customTime'))}" />
          ` : ''}
        </div>
        ${reactionsHtml}
      `;

      card.addEventListener('dragstart', (e) => {
        draggedIndex = idx;
        card.classList.add('is-dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', String(idx));
        }
      });
      card.addEventListener('dragend', () => {
        draggedIndex = null;
        card.classList.remove('is-dragging');
        container.querySelectorAll('.msg-card.is-drag-over').forEach((el) => el.classList.remove('is-drag-over'));
      });
      card.addEventListener('dragover', (e) => {
        if (draggedIndex === null || draggedIndex === idx) return;
        e.preventDefault();
        card.classList.add('is-drag-over');
      });
      card.addEventListener('dragleave', () => {
        card.classList.remove('is-drag-over');
      });
      card.addEventListener('drop', (e) => {
        e.preventDefault();
        card.classList.remove('is-drag-over');
        if (draggedIndex === null || draggedIndex === idx) return;
        pushHistory();
        const [moved] = state.messages.splice(draggedIndex, 1);
        state.messages.splice(idx, 0, moved);
        sanitizeReplyRefs(state);
        scheduleAutosave();
        updateUndoRedoButtons();
        renderScriptVisual();
        refreshPreviewAfterEdit();
      });

      card.querySelector('.msg-type-select').addEventListener('change', (e) => {
        pushHistory();
        m.type = e.target.value;
        if (m.type === 'audio' && (!m.audioDurationSec || m.audioDurationSec < 1)) m.audioDurationSec = 8;
        if (m.type !== 'system' && !m.senderId && state.participants[0]) m.senderId = state.participants[0].id;
        if (m.type === 'system') m.typing = 0;
        sanitizeReplyRefs(state);
        scheduleAutosave();
        updateUndoRedoButtons();
        renderScriptVisual();
        refreshPreviewAfterEdit();
      });

      card.querySelector('.msg-sender-select')?.addEventListener('change', (e) => {
        pushHistory();
        m.senderId = e.target.value;
        scheduleAutosave();
        updateUndoRedoButtons();
        renderScriptVisual();
        refreshPreviewAfterEdit();
      });

      card.querySelector('.msg-reply-select')?.addEventListener('change', (e) => {
        pushHistory();
        m.replyToId = e.target.value;
        scheduleAutosave();
        updateUndoRedoButtons();
        refreshPreviewAfterEdit();
      });

      card.querySelector('.msg-tick-select')?.addEventListener('change', (e) => {
        pushHistory();
        m.tickStatus = e.target.value;
        scheduleAutosave();
        updateUndoRedoButtons();
        refreshPreviewAfterEdit();
      });

      const textInput = card.querySelector('.msg-text-input');
      if (textInput) {
        let armed = true;
        textInput.addEventListener('focus', () => { armed = true; });
        textInput.addEventListener('input', (e) => {
          if (armed) {
            pushHistory();
            armed = false;
            updateUndoRedoButtons();
          }
          m.text = e.target.value;
          scheduleAutosave();
          refreshPreviewAfterEdit();
        });
      }

      const audioDurInput = card.querySelector('.msg-audio-dur');
      if (audioDurInput) {
        let armed = true;
        audioDurInput.addEventListener('focus', () => { armed = true; });
        audioDurInput.addEventListener('input', (e) => {
          if (armed) {
            pushHistory();
            armed = false;
            updateUndoRedoButtons();
          }
          const val = Math.max(1, parseInt(e.target.value, 10) || 1);
          m.audioDurationSec = val;
          const durBadge = card.querySelector('.audio-dur-badge');
          if (durBadge) durBadge.textContent = `(${formatDuration(val)})`;
          scheduleAutosave();
          refreshPreviewAfterEdit();
        });
      }

      card.querySelector('.msg-img-input')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          pushHistory();
          m.imageData = await compressImageFile(file, 640, 0.8);
          scheduleAutosave();
          updateUndoRedoButtons();
          renderScriptVisual();
          refreshPreviewAfterEdit();
        } catch {
          showToast(t('toast.pngError'), 'error');
        }
        e.target.value = '';
      });

      card.querySelector('.msg-img-remove')?.addEventListener('click', () => {
        pushHistory();
        m.imageData = '';
        scheduleAutosave();
        updateUndoRedoButtons();
        renderScriptVisual();
        refreshPreviewAfterEdit();
      });

      const pauseInput = card.querySelector('.msg-pause-input');
      if (pauseInput) {
        let armed = true;
        pauseInput.addEventListener('focus', () => { armed = true; });
        pauseInput.addEventListener('input', (e) => {
          if (armed) { pushHistory(); armed = false; updateUndoRedoButtons(); }
          m.pause = Math.max(0, parseFloat(e.target.value) || 0);
          scheduleAutosave();
          WA.playback.updateTimeDisplays();
        });
      }

      const typingInput = card.querySelector('.msg-typing-input');
      if (typingInput) {
        let armed = true;
        typingInput.addEventListener('focus', () => { armed = true; });
        typingInput.addEventListener('input', (e) => {
          if (armed) { pushHistory(); armed = false; updateUndoRedoButtons(); }
          m.typing = Math.max(0, parseFloat(e.target.value) || 0);
          scheduleAutosave();
          WA.playback.updateTimeDisplays();
        });
      }

      const timeInput = card.querySelector('.msg-time-input');
      if (timeInput) {
        let armed = true;
        timeInput.addEventListener('focus', () => { armed = true; });
        timeInput.addEventListener('input', (e) => {
          if (armed) { pushHistory(); armed = false; updateUndoRedoButtons(); }
          m.customTime = e.target.value;
          scheduleAutosave();
          refreshPreviewAfterEdit();
        });
      }

      card.querySelectorAll('.reaction-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          pushHistory();
          const emoji = chip.dataset.reaction;
          if (!Array.isArray(m.reactions)) m.reactions = [];
          const existingIdx = m.reactions.indexOf(emoji);
          if (existingIdx >= 0) {
            m.reactions.splice(existingIdx, 1);
            chip.classList.remove('is-active');
          } else if (m.reactions.length < 6) {
            m.reactions.push(emoji);
            chip.classList.add('is-active');
          }
          scheduleAutosave();
          updateUndoRedoButtons();
          refreshPreviewAfterEdit();
        });
      });

      card.querySelector('.msg-up-btn').addEventListener('click', () => moveMessage(idx, -1));
      card.querySelector('.msg-down-btn').addEventListener('click', () => moveMessage(idx, 1));
      card.querySelector('.msg-dup-btn').addEventListener('click', () => duplicateMessage(idx));
      card.querySelector('.msg-del-btn').addEventListener('click', () => deleteMessage(m.id));

      container.appendChild(card);
    });

    WA.playback.updateTimeDisplays();
  }

  function addNewMessage(type = 'text') {
    const state = WA.state.getState();
    const { t } = WA.i18n;
    WA.state.pushHistory();
    const defaultSender = state.participants[0] ? state.participants[0].id : '';
    state.messages.push({
      id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      type,
      senderId: type === 'system' ? '' : defaultSender,
      text: type === 'system' ? t('msg.defaultSystem') : (type === 'audio' ? '' : (type === 'image' ? t('msg.defaultImage') : t('msg.defaultText'))),
      pause: type === 'system' ? 0.5 : 1.0,
      typing: type === 'system' ? 0 : 1.4,
      replyToId: '',
      audioDurationSec: type === 'audio' ? 8 : 0,
      imageData: '',
      reactions: [],
      tickStatus: 'read',
      customTime: ''
    });
    WA.state.scheduleAutosave();
    updateUndoRedoButtons();
    renderScriptVisual();
    refreshPreviewAfterEdit();
  }

  function duplicateMessage(idx) {
    const state = WA.state.getState();
    const src = state.messages[idx];
    if (!src) return;
    WA.state.pushHistory();
    const copy = WA.state.cloneData(src);
    copy.id = `m_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    state.messages.splice(idx + 1, 0, copy);
    WA.state.scheduleAutosave();
    updateUndoRedoButtons();
    renderScriptVisual();
    refreshPreviewAfterEdit();
  }

  function deleteMessage(id) {
    const state = WA.state.getState();
    const { t } = WA.i18n;
    WA.state.pushHistory();
    state.messages = state.messages.filter((m) => m.id !== id);
    WA.state.sanitizeReplyRefs(state);
    WA.state.scheduleAutosave();
    updateUndoRedoButtons();
    renderScriptVisual();
    refreshPreviewAfterEdit();
    showToast(t('toast.msgDeleted'), {
      type: 'info',
      actionLabel: t('toast.undo'),
      onAction: () => {
        if (WA.state.undoState()) {
          WA.playback.resetPlayback();
          refreshAllUI();
        }
      }
    });
  }

  function moveMessage(idx, dir) {
    const state = WA.state.getState();
    const target = idx + dir;
    if (target < 0 || target >= state.messages.length) return;
    WA.state.pushHistory();
    const tmp = state.messages[idx];
    state.messages[idx] = state.messages[target];
    state.messages[target] = tmp;
    WA.state.sanitizeReplyRefs(state);
    WA.state.scheduleAutosave();
    updateUndoRedoButtons();
    renderScriptVisual();
    refreshPreviewAfterEdit();
  }

  function syncSettingsInputs() {
    const s = WA.state.getState().settings;
    document.getElementById('setting-chat-type').value = s.chatType || 'group';
    document.getElementById('setting-group-name').value = s.groupName || '';
    document.getElementById('setting-group-avatar').value = s.groupAvatar || '';
    document.getElementById('setting-direct-status').value = s.directStatus || '';
    document.getElementById('direct-status-group')?.classList.toggle('is-hidden', s.chatType !== 'direct');
    document.getElementById('btn-clear-group-avatar')?.classList.toggle('is-hidden', !s.groupAvatarImg);

    document.getElementById('setting-start-time').value = s.startTime || '18:30';
    document.getElementById('setting-battery').value = String(s.battery ?? 85);
    document.getElementById('setting-theme').value = s.theme || 'light';
    document.getElementById('setting-device').value = s.device || 'android';
    document.getElementById('setting-wallpaper').value = s.wallpaper || 'doodle';
    document.getElementById('setting-aspect').value = s.aspect || '9-16';
    document.getElementById('setting-bezel').checked = s.showBezel !== false;
    document.getElementById('setting-rec-bg').value = s.recordingBg || 'dark';
    document.getElementById('setting-countdown').checked = Boolean(s.countdown);
    document.getElementById('setting-typing-bubble').checked = s.typingBubble !== false;
    document.getElementById('setting-sound').checked = s.sound !== false;
    document.getElementById('setting-autoplay-audio').checked = s.autoPlayAudio !== false;
  }

  function renderTemplatesDialog() {
    const { escapeHtml, cloneData, setState } = WA.state;
    const { t, getLang } = WA.i18n;
    const grid = document.getElementById('templates-grid');
    const dialog = document.getElementById('dialog-templates');
    if (!grid || !dialog) return;

    const templates = WA.templates.getTemplatesForLang(getLang());
    grid.innerHTML = '';
    templates.forEach((tpl) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'template-card';
      btn.innerHTML = `
        <div class="template-card-top">
          <span>${escapeHtml(tpl.icon)}</span>
          <span>${escapeHtml(tpl.title)}</span>
        </div>
        <div class="template-card-meta">${escapeHtml(tpl.badge)}</div>
        <div class="template-card-meta">${escapeHtml(tpl.description)}</div>
      `;
      btn.addEventListener('click', () => {
        setState(cloneData(tpl.data), true);
        dialog.close();
        WA.playback.resetPlayback();
        refreshAllUI();
        showToast(t('toast.templateLoaded', { name: tpl.title }));
      });
      grid.appendChild(btn);
    });
  }

  function bindStudioEvents() {
    const { t, setLang } = WA.i18n;
    const {
      compressImageFile,
      createDefaultState,
      DEFAULT_COLORS,
      getState,
      pushHistory,
      redoState,
      sanitizeReplyRefs,
      scheduleAutosave,
      setAutosaveListener,
      setState,
      undoState
    } = WA.state;

    setAutosaveListener((ok) => {
      const el = document.getElementById('autosave-status');
      if (!el) return;
      if (ok) {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        el.textContent = t('settings.autosaveSaved', { time: `${hh}:${mm}` });
      }
    });

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setLang(btn.dataset.lang);
        refreshAllUI();
        if (!document.getElementById('script-text-container')?.classList.contains('is-hidden')) {
          syncVisualToBulkText();
        }
      });
    });

    document.getElementById('mobile-btn-editor')?.addEventListener('click', () => setMobileView('editor'));
    document.getElementById('mobile-btn-preview')?.addEventListener('click', () => setMobileView('preview'));

    document.getElementById('btn-undo')?.addEventListener('click', () => {
      if (undoState()) {
        WA.playback.resetPlayback();
        refreshAllUI();
        showToast(t('toast.undone'));
      }
    });
    document.getElementById('btn-redo')?.addEventListener('click', () => {
      if (redoState()) {
        WA.playback.resetPlayback();
        refreshAllUI();
        showToast(t('toast.redone'));
      }
    });

    document.getElementById('tab-btn-script')?.addEventListener('click', () => switchTab('script'));
    document.getElementById('tab-btn-participants')?.addEventListener('click', () => switchTab('participants'));
    document.getElementById('tab-btn-settings')?.addEventListener('click', () => switchTab('settings'));

    document.getElementById('mode-visual-btn')?.addEventListener('click', () => switchScriptMode('visual'));
    document.getElementById('mode-text-btn')?.addEventListener('click', () => switchScriptMode('text'));

    document.querySelectorAll('[data-add-type]').forEach((btn) => {
      btn.addEventListener('click', () => addNewMessage(btn.dataset.addType));
    });

    document.getElementById('btn-apply-bulk')?.addEventListener('click', () => {
      const state = getState();
      const raw = document.getElementById('bulk-script-textarea')?.value || '';
      const parsed = WA.scriptParser.parseQuickScript(raw, state.participants);
      pushHistory();
      state.participants = parsed.participants;
      state.messages = parsed.messages;
      sanitizeReplyRefs(state);
      scheduleAutosave();
      WA.playback.resetPlayback();
      refreshAllUI();
      showToast(t('toast.bulkApplied', { n: state.messages.length }));
    });
    document.getElementById('btn-sync-bulk')?.addEventListener('click', syncVisualToBulkText);

    document.getElementById('btn-add-participant')?.addEventListener('click', () => {
      const state = getState();
      pushHistory();
      const num = state.participants.length + 1;
      const color = DEFAULT_COLORS[(num - 1) % DEFAULT_COLORS.length];
      state.participants.push({
        id: `p_${Date.now()}`,
        name: t('participants.defaultName', { n: num }),
        color,
        isMe: false,
        avatarImg: ''
      });
      scheduleAutosave();
      updateUndoRedoButtons();
      renderParticipantsEditor();
      renderScriptVisual();
      WA.chatRenderer.applyPhoneSettings();
    });

    document.getElementById('btn-export-json')?.addEventListener('click', () => {
      WA.exporter.exportProjectJson(getState());
      showToast(t('toast.exportedJson'));
    });
    document.getElementById('import-json-input')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const next = await WA.exporter.readProjectJsonFile(file);
        setState(next, true);
        WA.playback.resetPlayback();
        refreshAllUI();
        showToast(t('toast.importedJson'));
      } catch {
        showToast(t('toast.invalidJson'), 'error');
      }
      e.target.value = '';
    });

    const bindSetting = (id, key, eventName = 'change', transform = (v) => v, rerenderMsgs = false) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener(eventName, () => {
        const state = getState();
        pushHistory();
        const rawVal = el.type === 'checkbox' ? el.checked : el.value;
        state.settings[key] = transform(rawVal);
        scheduleAutosave();
        updateUndoRedoButtons();
        if (key === 'chatType') {
          document.getElementById('direct-status-group')?.classList.toggle('is-hidden', state.settings.chatType !== 'direct');
        }
        WA.chatRenderer.applyPhoneSettings();
        WA.playback.updateRecordingBgClass();
        if (rerenderMsgs) {
          refreshPreviewAfterEdit();
        } else {
          WA.playback.updateTimeDisplays();
        }
      });
    };

    bindSetting('setting-chat-type', 'chatType', 'change', (v) => v, true);
    bindSetting('setting-group-name', 'groupName', 'input');
    bindSetting('setting-group-avatar', 'groupAvatar', 'input');
    bindSetting('setting-direct-status', 'directStatus', 'input');
    bindSetting('setting-start-time', 'startTime', 'input', (v) => v, true);
    bindSetting('setting-battery', 'battery', 'input', (v) => Math.max(5, Math.min(100, parseInt(v, 10) || 85)));
    bindSetting('setting-theme', 'theme', 'change');
    bindSetting('setting-device', 'device', 'change');
    bindSetting('setting-wallpaper', 'wallpaper', 'change');
    bindSetting('setting-aspect', 'aspect', 'change');
    bindSetting('setting-bezel', 'showBezel', 'change');
    bindSetting('setting-rec-bg', 'recordingBg', 'change');
    bindSetting('setting-countdown', 'countdown', 'change');
    bindSetting('setting-typing-bubble', 'typingBubble', 'change');
    bindSetting('setting-sound', 'sound', 'change');
    bindSetting('setting-autoplay-audio', 'autoPlayAudio', 'change');

    document.getElementById('setting-group-avatar-file')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const state = getState();
        pushHistory();
        state.settings.groupAvatarImg = await compressImageFile(file, 200, 0.85);
        scheduleAutosave();
        updateUndoRedoButtons();
        syncSettingsInputs();
        WA.chatRenderer.applyPhoneSettings();
      } catch {
        showToast(t('toast.pngError'), 'error');
      }
      e.target.value = '';
    });

    document.getElementById('btn-clear-group-avatar')?.addEventListener('click', () => {
      const state = getState();
      pushHistory();
      state.settings.groupAvatarImg = '';
      scheduleAutosave();
      updateUndoRedoButtons();
      syncSettingsInputs();
      WA.chatRenderer.applyPhoneSettings();
    });

    const resetDialog = document.getElementById('dialog-reset');
    if (resetDialog) {
      resetDialog.addEventListener('close', () => {
        const action = resetDialog.returnValue;
        resetDialog.returnValue = '';
        if (action === 'confirm') {
          setState(createDefaultState('blank'), true);
          WA.playback.resetPlayback();
          refreshAllUI();
          showToast(t('toast.resetDone'), {
            type: 'warning',
            actionLabel: t('toast.undo'),
            onAction: () => {
              if (WA.state.undoState()) {
                WA.playback.resetPlayback();
                refreshAllUI();
              }
            }
          });
        }
      });
    }
  }

  WA.ui = {
    showToast,
    updateUndoRedoButtons,
    refreshPreviewAfterEdit,
    refreshAllUI,
    switchTab,
    switchScriptMode,
    syncVisualToBulkText,
    setMobileView,
    renderParticipantsEditor,
    renderScriptVisual,
    addNewMessage,
    syncSettingsInputs,
    renderTemplatesDialog,
    bindStudioEvents
  };
})(window);
