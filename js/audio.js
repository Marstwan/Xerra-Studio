(function (global) {
  'use strict';
  const WA = (global.XerraStudio = global.XerraStudio || {});

  const activeAudioPlayers = {};
  let audioCtx = null;

  function ensureAudioCtx() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playNotificationSound(isOutgoing) {
    const state = WA.state.getState();
    if (!state.settings.sound) return;
    try {
      const ctx = ensureAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isOutgoing ? 640 : 520, now);
      osc.frequency.exponentialRampToValueAtTime(isOutgoing ? 880 : 720, now + 0.065);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    } catch {
      // Ignore autoplay errors
    }
  }

  function playCountdownBeep(isFinal = false) {
    const state = WA.state.getState();
    if (!state.settings.sound) return;
    try {
      const ctx = ensureAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isFinal ? 880 : 560, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.07, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (isFinal ? 0.16 : 0.09));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + (isFinal ? 0.17 : 0.1));
    } catch {
      // Ignore
    }
  }

  function stopAllSilentAudios() {
    Object.keys(activeAudioPlayers).forEach((uid) => {
      stopSilentAudio(uid, true);
    });
  }

  function pauseAllSilentAudios() {
    Object.keys(activeAudioPlayers).forEach((uid) => {
      if (activeAudioPlayers[uid]?.playing) {
        stopSilentAudio(uid, false);
      }
    });
  }

  function stopSilentAudio(uid, resetVisual = false) {
    const { formatDuration, parseAudioDurationToSec } = WA.state;
    const player = activeAudioPlayers[uid];
    if (!player) return;
    if (player.rafId) cancelAnimationFrame(player.rafId);
    player.playing = false;

    const root = document.querySelector(`[data-audio-uid="${uid}"]`);
    if (root) {
      const iconPlay = root.querySelector('.audio-icon-play');
      const iconPause = root.querySelector('.audio-icon-pause');
      const speedBadge = root.querySelector('.audio-speed-badge');
      if (iconPlay) iconPlay.classList.remove('is-hidden');
      if (iconPause) iconPause.classList.add('is-hidden');
      if (speedBadge) speedBadge.classList.add('is-hidden');

      if (resetVisual) {
        root.querySelectorAll('.wave-bar').forEach((b) => b.classList.remove('played'));
        const dot = root.querySelector('.audio-dot');
        if (dot) dot.style.left = '0%';
        const timerEl = root.querySelector('.audio-timer');
        const durSec = parseAudioDurationToSec(root.dataset.durationSec);
        if (timerEl) timerEl.textContent = formatDuration(durSec);
        delete activeAudioPlayers[uid];
      }
    } else {
      delete activeAudioPlayers[uid];
    }
  }

  function startSilentAudio(uid, speed = 1, onComplete = null) {
    const { formatDuration, parseAudioDurationToSec } = WA.state;
    const root = document.querySelector(`[data-audio-uid="${uid}"]`);
    if (!root) {
      if (onComplete) onComplete();
      return;
    }

    const durSec = parseAudioDurationToSec(root.dataset.durationSec);
    const bars = Array.from(root.querySelectorAll('.wave-bar'));
    const dot = root.querySelector('.audio-dot');
    const timerEl = root.querySelector('.audio-timer');
    const iconPlay = root.querySelector('.audio-icon-play');
    const iconPause = root.querySelector('.audio-icon-pause');
    const speedBadge = root.querySelector('.audio-speed-badge');

    let player = activeAudioPlayers[uid];
    if (!player || player.elapsedSec >= durSec) {
      player = {
        uid,
        durSec,
        elapsedSec: 0,
        playing: true,
        speed,
        lastTs: performance.now(),
        rafId: null,
        onComplete
      };
      activeAudioPlayers[uid] = player;
    } else {
      player.playing = true;
      player.speed = speed;
      player.lastTs = performance.now();
      player.onComplete = onComplete;
    }

    if (iconPlay) iconPlay.classList.add('is-hidden');
    if (iconPause) iconPause.classList.remove('is-hidden');
    if (speedBadge) {
      speedBadge.textContent = player.speed === 1 ? '1x' : `${player.speed}x`;
      speedBadge.classList.remove('is-hidden');
    }

    const tick = (now) => {
      if (!player.playing) return;
      const dtSec = ((now - player.lastTs) / 1000) * player.speed;
      player.lastTs = now;
      player.elapsedSec = Math.min(player.durSec, player.elapsedSec + dtSec);

      const ratio = player.durSec > 0 ? player.elapsedSec / player.durSec : 1;
      const playedCount = Math.floor(ratio * bars.length);
      bars.forEach((b, idx) => {
        b.classList.toggle('played', idx < playedCount);
      });
      if (dot) {
        dot.style.left = `calc(${Math.min(100, ratio * 100)}% - 5px)`;
      }
      if (timerEl) {
        timerEl.textContent = formatDuration(player.elapsedSec);
      }

      if (player.elapsedSec >= player.durSec) {
        player.playing = false;
        if (iconPlay) iconPlay.classList.remove('is-hidden');
        if (iconPause) iconPause.classList.add('is-hidden');
        if (speedBadge) speedBadge.classList.add('is-hidden');
        if (timerEl) timerEl.textContent = formatDuration(player.durSec);
        const cb = player.onComplete;
        player.onComplete = null;
        if (cb) cb();
        return;
      }

      player.rafId = requestAnimationFrame(tick);
    };

    player.rafId = requestAnimationFrame(tick);
  }

  function setActiveAudioSpeed(speed) {
    Object.values(activeAudioPlayers).forEach((player) => {
      if (!player) return;
      player.speed = speed;
      const root = document.querySelector(`[data-audio-uid="${player.uid}"]`);
      const badge = root?.querySelector('.audio-speed-badge');
      if (badge && player.playing) {
        badge.textContent = speed === 1 ? '1x' : `${speed}x`;
      }
    });
  }

  function toggleManualAudio(uid, speed = 1) {
    const player = activeAudioPlayers[uid];
    if (player && player.playing) {
      stopSilentAudio(uid, false);
    } else {
      startSilentAudio(uid, speed, null);
    }
  }

  WA.audio = {
    playNotificationSound,
    playCountdownBeep,
    stopAllSilentAudios,
    pauseAllSilentAudios,
    stopSilentAudio,
    startSilentAudio,
    setActiveAudioSpeed,
    toggleManualAudio
  };
})(window);
