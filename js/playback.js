(function (global) {
  'use strict';
  const WA = (global.XerraStudio = global.XerraStudio || {});

  const playback = {
    isPlaying: false,
    currentIndex: 0,
    speed: 1,
    timerId: null,
    countdownTimerId: null,
    leadInTimerId: null,
    elapsedInterval: null,
    elapsedSeconds: 0,
    recordingMode: false,
    hudFadeTimeout: null,
    hudIgnoreMouseUntil: 0
  };

  let notifyToast = () => {};
  let onIndexChange = () => {};

  function configurePlaybackCallbacks({ toastFn, indexChangeFn }) {
    if (toastFn) notifyToast = toastFn;
    if (indexChangeFn) onIndexChange = indexChangeFn;
  }

  function getPlaybackState() {
    return playback;
  }

  function calculateTotalDurationSec(state = WA.state.getState()) {
    const { parseAudioDurationToSec } = WA.state;
    return state.messages.reduce((acc, m) => {
      const pause = parseFloat(m.pause) || 0;
      const typing = m.type === 'system' ? 0 : (parseFloat(m.typing) || 0);
      const audioPlay = (m.type === 'audio' && state.settings.autoPlayAudio)
        ? (0.4 + parseAudioDurationToSec(m.audioDurationSec))
        : 0;
      return acc + (pause + typing + audioPlay) / playback.speed;
    }, 0);
  }

  function calculateElapsedAtIndex(index, state = WA.state.getState()) {
    const { parseAudioDurationToSec } = WA.state;
    let sum = 0;
    const limit = Math.max(0, Math.min(index, state.messages.length));
    for (let i = 0; i < limit; i++) {
      const m = state.messages[i];
      const pause = parseFloat(m.pause) || 0;
      const typing = m.type === 'system' ? 0 : (parseFloat(m.typing) || 0);
      const audioPlay = (m.type === 'audio' && state.settings.autoPlayAudio)
        ? (0.4 + parseAudioDurationToSec(m.audioDurationSec))
        : 0;
      sum += (pause + typing + audioPlay) / playback.speed;
    }
    return sum;
  }

  function updateTimeDisplays() {
    const state = WA.state.getState();
    const { formatDuration } = WA.state;
    const elapsedEl = document.getElementById('time-elapsed');
    const totalEl = document.getElementById('time-total');
    const scrubber = document.getElementById('timeline-scrubber');
    const progressLabel = document.getElementById('msg-progress-label');

    if (elapsedEl) elapsedEl.textContent = formatDuration(playback.elapsedSeconds);
    if (totalEl) totalEl.textContent = formatDuration(calculateTotalDurationSec(state));
    if (scrubber) {
      scrubber.max = String(state.messages.length);
      scrubber.value = String(playback.currentIndex);
    }
    if (progressLabel) {
      progressLabel.textContent = `${playback.currentIndex}/${state.messages.length}`;
    }
    const hudProgress = document.getElementById('rec-hud-progress');
    if (hudProgress) {
      hudProgress.textContent = `${playback.currentIndex}/${state.messages.length}`;
    }
  }

  function updatePlayButtonUI() {
    const state = WA.state.getState();
    const { t } = WA.i18n;
    const iconPlay = document.getElementById('icon-play');
    const iconPause = document.getElementById('icon-pause');
    const label = document.getElementById('play-btn-label');
    const hudPlay = document.getElementById('hud-icon-play');
    const hudPause = document.getElementById('hud-icon-pause');

    if (iconPlay && iconPause && label) {
      if (playback.isPlaying) {
        iconPlay.classList.add('is-hidden');
        iconPause.classList.remove('is-hidden');
        label.textContent = t('playback.pause');
      } else {
        iconPlay.classList.remove('is-hidden');
        iconPause.classList.add('is-hidden');
        label.textContent = (playback.currentIndex > 0 && playback.currentIndex < state.messages.length)
          ? t('playback.resume')
          : t('playback.play');
      }
    }

    if (hudPlay && hudPause) {
      hudPlay.classList.toggle('is-hidden', playback.isPlaying);
      hudPause.classList.toggle('is-hidden', !playback.isPlaying);
    }
  }

  function renderAllMessagesStatic() {
    const state = WA.state.getState();
    WA.audio.stopAllSilentAudios();
    WA.chatRenderer.renderMessagesUpTo(state.messages.length, state, () => playback.speed);
    playback.currentIndex = state.messages.length;
    playback.elapsedSeconds = calculateTotalDurationSec(state);
    updatePlayButtonUI();
    updateTimeDisplays();
    onIndexChange(playback.currentIndex);
  }

  function setSpeed(val) {
    playback.speed = val || 1;
    WA.audio.setActiveAudioSpeed(playback.speed);
    updateTimeDisplays();
  }

  function togglePlay() {
    if (playback.isPlaying) {
      pausePlayback();
    } else {
      startPlayback();
    }
  }

  function runCountdownThen(cb) {
    const overlay = document.getElementById('countdown-overlay');
    const numEl = document.getElementById('countdown-number');
    if (!overlay || !numEl) {
      cb();
      return;
    }

    const triggerNumAnim = () => {
      numEl.style.animation = 'none';
      void numEl.offsetWidth;
      numEl.style.animation = '';
    };

    let count = 3;
    overlay.classList.remove('is-hidden');
    numEl.textContent = String(count);
    triggerNumAnim();
    WA.audio.playCountdownBeep(false);

    const tick = () => {
      count--;
      if (count > 0) {
        numEl.textContent = String(count);
        triggerNumAnim();
        WA.audio.playCountdownBeep(false);
        playback.countdownTimerId = setTimeout(tick, 750);
      } else {
        overlay.classList.add('is-hidden');
        WA.audio.playCountdownBeep(true);
        cb();
      }
    };

    playback.countdownTimerId = setTimeout(tick, 750);
  }

  function startPlayback() {
    const state = WA.state.getState();
    const { t } = WA.i18n;
    if (state.messages.length === 0) {
      notifyToast(t('toast.needMsg'), 'error');
      return;
    }

    const startingFromBeginning = playback.currentIndex >= state.messages.length || playback.currentIndex === 0;
    if (startingFromBeginning) {
      const chatBody = document.getElementById('wa-chat-body');
      if (chatBody) chatBody.innerHTML = '';
      playback.currentIndex = 0;
      playback.elapsedSeconds = 0;
      WA.audio.stopAllSilentAudios();
    }

    const beginLoop = () => {
      if (!playback.isPlaying) return;
      updatePlayButtonUI();
      updateTimeDisplays();

      clearInterval(playback.elapsedInterval);
      playback.elapsedInterval = setInterval(() => {
        playback.elapsedSeconds += 0.25;
        updateTimeDisplays();
      }, 250);

      scheduleNextMessage();
    };

    playback.isPlaying = true;
    updatePlayButtonUI();

    if (playback.recordingMode) {
      hideHudImmediately();
      playback.hudIgnoreMouseUntil = performance.now() + 900;
      clearTimeout(playback.leadInTimerId);
      if (startingFromBeginning && state.settings.countdown) {
        playback.leadInTimerId = setTimeout(() => {
          if (!playback.isPlaying) return;
          runCountdownThen(beginLoop);
        }, 400);
      } else {
        playback.leadInTimerId = setTimeout(beginLoop, 2000);
      }
    } else {
      beginLoop();
    }
  }

  function pausePlayback() {
    playback.isPlaying = false;
    playback.hudIgnoreMouseUntil = 0;
    clearTimeout(playback.timerId);
    clearTimeout(playback.countdownTimerId);
    clearTimeout(playback.leadInTimerId);
    clearInterval(playback.elapsedInterval);
    const overlay = document.getElementById('countdown-overlay');
    if (overlay) overlay.classList.add('is-hidden');

    WA.chatRenderer.removeTypingBubble();
    WA.audio.pauseAllSilentAudios();
    WA.chatRenderer.updateGroupSubtitle(null);
    updatePlayButtonUI();

    if (playback.recordingMode) {
      revealHud(true);
    }
  }

  function resetPlayback() {
    pausePlayback();
    WA.audio.stopAllSilentAudios();
    playback.currentIndex = 0;
    playback.elapsedSeconds = 0;
    const chatBody = document.getElementById('wa-chat-body');
    if (chatBody) chatBody.innerHTML = '';
    WA.chatRenderer.updateGroupSubtitle(null);
    updatePlayButtonUI();
    updateTimeDisplays();
    onIndexChange(playback.currentIndex);
  }

  function seekToMessage(targetIndex) {
    const state = WA.state.getState();
    pausePlayback();
    WA.audio.stopAllSilentAudios();
    const clamped = Math.max(0, Math.min(targetIndex, state.messages.length));
    playback.currentIndex = clamped;
    playback.elapsedSeconds = calculateElapsedAtIndex(clamped, state);
    WA.chatRenderer.renderMessagesUpTo(clamped, state, () => playback.speed);
    updatePlayButtonUI();
    updateTimeDisplays();
    onIndexChange(playback.currentIndex);
  }

  function stepNextMessage() {
    const state = WA.state.getState();
    const { t } = WA.i18n;
    if (playback.isPlaying) pausePlayback();
    if (playback.currentIndex === 0) {
      const chatBody = document.getElementById('wa-chat-body');
      if (chatBody) chatBody.innerHTML = '';
    }
    if (playback.currentIndex >= state.messages.length) {
      notifyToast(t('toast.endOfScript'));
      return;
    }
    deliverMessageAt(playback.currentIndex, false);
    playback.currentIndex++;
    playback.elapsedSeconds = calculateElapsedAtIndex(playback.currentIndex, state);
    updatePlayButtonUI();
    updateTimeDisplays();
    onIndexChange(playback.currentIndex);
  }

  function stepPrevMessage() {
    if (playback.currentIndex <= 0) return;
    seekToMessage(playback.currentIndex - 1);
  }

  function deliverMessageAt(index, autoPlayAudioIfEnabled = true, onAfterAudio = null) {
    const state = WA.state.getState();
    const { getParticipant } = WA.state;
    const msg = state.messages[index];
    const prev = index > 0 ? state.messages[index - 1] : null;
    const chatBody = document.getElementById('wa-chat-body');
    if (!chatBody || !msg) return;

    WA.chatRenderer.removeTypingBubble();
    const { el, audioUid } = WA.chatRenderer.createMessageElement(msg, index, prev, true, () => playback.speed, state);
    chatBody.appendChild(el);
    chatBody.scrollTo({ top: chatBody.scrollHeight, behavior: 'smooth' });

    if (msg.type !== 'system') {
      const sender = getParticipant(msg.senderId, state);
      WA.audio.playNotificationSound(sender ? sender.isMe : false);
    }

    if (msg.type === 'audio' && audioUid && autoPlayAudioIfEnabled && state.settings.autoPlayAudio) {
      const preDelayMs = Math.round(400 / playback.speed);
      playback.timerId = setTimeout(() => {
        if (!playback.isPlaying) return;
        WA.audio.startSilentAudio(audioUid, playback.speed, () => {
          if (onAfterAudio) onAfterAudio();
        });
      }, preDelayMs);
    } else if (onAfterAudio) {
      onAfterAudio();
    }
  }

  function scheduleNextMessage() {
    const state = WA.state.getState();
    const { getParticipant } = WA.state;
    const { t } = WA.i18n;
    if (!playback.isPlaying) return;
    if (playback.currentIndex >= state.messages.length) {
      pausePlayback();
      notifyToast(t('toast.endOfScript'));
      return;
    }

    const idx = playback.currentIndex;
    const msg = state.messages[idx];
    const pauseMs = Math.max(0, ((parseFloat(msg.pause) || 0) * 1000) / playback.speed);
    const typingMs = msg.type === 'system'
      ? 0
      : Math.max(0, ((parseFloat(msg.typing) || 0) * 1000) / playback.speed);

    const deliverAndAdvance = () => {
      if (!playback.isPlaying) return;
      WA.chatRenderer.updateGroupSubtitle(null);
      WA.chatRenderer.removeTypingBubble();
      playback.currentIndex++;
      updateTimeDisplays();
      onIndexChange(playback.currentIndex);
      deliverMessageAt(idx, true, () => {
        if (playback.isPlaying) scheduleNextMessage();
      });
    };

    playback.timerId = setTimeout(() => {
      if (!playback.isPlaying) return;
      if (typingMs > 0 && msg.type !== 'system') {
        const sender = getParticipant(msg.senderId, state);
        if (sender && !sender.isMe) {
          if (state.settings.chatType === 'direct') {
            WA.chatRenderer.updateGroupSubtitle(msg.type === 'audio' ? t('phone.recordingDirect') : t('phone.typingDirect'));
          } else {
            WA.chatRenderer.updateGroupSubtitle(
              msg.type === 'audio'
                ? t('phone.recordingAudio', { name: sender.name })
                : t('phone.typing', { name: sender.name })
            );
          }
          if (state.settings.typingBubble) {
            const chatBody = document.getElementById('wa-chat-body');
            if (chatBody) {
              WA.chatRenderer.removeTypingBubble();
              chatBody.appendChild(WA.chatRenderer.createTypingBubbleElement(sender));
              chatBody.scrollTo({ top: chatBody.scrollHeight, behavior: 'smooth' });
            }
          }
        }
        playback.timerId = setTimeout(deliverAndAdvance, typingMs);
      } else {
        deliverAndAdvance();
      }
    }, pauseMs);
  }

  function syncHudControls() {
    const state = WA.state.getState();
    const bg = state.settings.recordingBg || 'dark';
    document.querySelectorAll('.hud-swatch').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.recBg === bg);
    });
    document.getElementById('hud-btn-bezel')?.classList.toggle('is-active', state.settings.showBezel !== false);
  }

  function updateRecordingBgClass() {
    const state = WA.state.getState();
    const stage = document.getElementById('stage-container');
    if (!stage) return;
    stage.classList.remove('rec-bg-dark', 'rec-bg-light', 'rec-bg-chroma', 'rec-bg-chroma-blue');
    if (playback.recordingMode) {
      stage.classList.add(`rec-bg-${state.settings.recordingBg || 'dark'}`);
    }
    syncHudControls();
  }

  function hideHudImmediately() {
    clearTimeout(playback.hudFadeTimeout);
    const hud = document.getElementById('recording-hud');
    if (!hud) return;
    hud.classList.add('is-faded');
  }

  function revealHud(force = false) {
    if (!force && performance.now() < playback.hudIgnoreMouseUntil) return;
    const hud = document.getElementById('recording-hud');
    if (!hud) return;
    hud.classList.remove('is-faded');
  }

  function enterRecordingMode() {
    playback.recordingMode = true;
    playback.hudIgnoreMouseUntil = 0;
    document.body.classList.add('recording-mode');
    document.getElementById('studio-sidebar')?.classList.add('is-hidden');
    document.getElementById('top-controls-bar')?.classList.add('is-hidden');
    const hud = document.getElementById('recording-hud');
    if (hud) {
      hud.classList.remove('is-hidden', 'is-faded');
    }
    updateRecordingBgClass();
    resetPlayback();
  }

  function exitRecordingMode() {
    playback.recordingMode = false;
    playback.hudIgnoreMouseUntil = 0;
    clearTimeout(playback.hudFadeTimeout);
    clearTimeout(playback.leadInTimerId);
    document.body.classList.remove('recording-mode');
    document.getElementById('studio-sidebar')?.classList.remove('is-hidden');
    document.getElementById('top-controls-bar')?.classList.remove('is-hidden');
    document.getElementById('recording-hud')?.classList.add('is-hidden');
    document.getElementById('recording-hud')?.classList.remove('is-faded');
    updateRecordingBgClass();
  }

  function scheduleHudFade() {
    const hud = document.getElementById('recording-hud');
    if (!hud) return;
    clearTimeout(playback.hudFadeTimeout);
    playback.hudFadeTimeout = setTimeout(() => {
      if (playback.recordingMode && playback.isPlaying) {
        hud.classList.add('is-faded');
      }
    }, 1500);
  }

  WA.playback = {
    configurePlaybackCallbacks,
    getPlaybackState,
    calculateTotalDurationSec,
    calculateElapsedAtIndex,
    updateTimeDisplays,
    updatePlayButtonUI,
    renderAllMessagesStatic,
    setSpeed,
    togglePlay,
    startPlayback,
    pausePlayback,
    resetPlayback,
    seekToMessage,
    stepNextMessage,
    stepPrevMessage,
    updateRecordingBgClass,
    syncHudControls,
    hideHudImmediately,
    revealHud,
    enterRecordingMode,
    exitRecordingMode,
    scheduleHudFade
  };
})(window);
