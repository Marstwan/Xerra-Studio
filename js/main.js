(function (global) {
  'use strict';
  const WA = (global.XerraStudio = global.XerraStudio || {});

  function installPlatformFallbacks() {

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (e) => {
          pressedOutside = isOutside(e, dialog);
        });
        dialog.addEventListener('pointerup', (e) => {
          if (pressedOutside && isOutside(e, dialog)) dialog.close();
        });
      });
    }

    if (!('commandForElement' in HTMLButtonElement.prototype)) {
      document.addEventListener('click', (e) => {
        const btn = e.target instanceof Element ? e.target.closest('button[command][commandfor]') : null;
        if (!btn) return;
        const target = document.getElementById(btn.getAttribute('commandfor'));
        if (!(target instanceof HTMLDialogElement)) return;
        const cmd = btn.getAttribute('command');
        if (cmd === 'show-modal' && !target.open) {
          target.showModal();
        } else if (cmd === 'close' && target.open) {
          target.close();
        }
      });
    }
  }

  function bindPlaybackAndGlobalEvents() {
    const { t } = WA.i18n;
    const { showToast, refreshAllUI } = WA.ui;
    const pbMod = WA.playback;

    pbMod.configurePlaybackCallbacks({
      toastFn: showToast,
      indexChangeFn: (idx) => {
        document.querySelectorAll('.msg-card').forEach((card) => {
          const cardIdx = Number(card.dataset.index);
          card.classList.toggle('is-current-playback', idx === cardIdx + 1);
        });
      }
    });

    document.getElementById('btn-play-pause')?.addEventListener('click', pbMod.togglePlay);
    document.getElementById('btn-reset')?.addEventListener('click', pbMod.resetPlayback);
    document.getElementById('btn-step-next')?.addEventListener('click', pbMod.stepNextMessage);
    document.getElementById('btn-step-prev')?.addEventListener('click', pbMod.stepPrevMessage);

    document.getElementById('timeline-scrubber')?.addEventListener('input', (e) => {
      pbMod.seekToMessage(parseInt(e.target.value, 10) || 0);
    });

    document.getElementById('speed-select')?.addEventListener('change', (e) => {
      pbMod.setSpeed(parseFloat(e.target.value));
    });

    document.getElementById('btn-enter-recording')?.addEventListener('click', pbMod.enterRecordingMode);
    document.getElementById('btn-exit-recording')?.addEventListener('click', pbMod.exitRecordingMode);

    // Compact studio HUD controls
    document.getElementById('hud-btn-play')?.addEventListener('click', pbMod.togglePlay);
    document.getElementById('hud-btn-reset')?.addEventListener('click', pbMod.resetPlayback);
    document.getElementById('hud-btn-prev')?.addEventListener('click', pbMod.stepPrevMessage);
    document.getElementById('hud-btn-next')?.addEventListener('click', pbMod.stepNextMessage);

    document.querySelectorAll('.hud-swatch').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bg = btn.dataset.recBg;
        if (!bg) return;
        const state = WA.state.getState();
        state.settings.recordingBg = bg;
        const sel = document.getElementById('setting-rec-bg');
        if (sel) sel.value = bg;
        WA.state.scheduleAutosave();
        pbMod.updateRecordingBgClass();
      });
    });

    document.getElementById('hud-btn-bezel')?.addEventListener('click', () => {
      const state = WA.state.getState();
      state.settings.showBezel = state.settings.showBezel === false;
      const chk = document.getElementById('setting-bezel');
      if (chk) chk.checked = state.settings.showBezel;
      WA.state.scheduleAutosave();
      WA.chatRenderer.applyPhoneSettings();
      pbMod.syncHudControls();
    });

    document.getElementById('btn-screenshot')?.addEventListener('click', async () => {
      try {
        const pb = pbMod.getPlaybackState();
        await WA.exporter.exportPhoneScreenshot(pb.currentIndex);
        showToast(t('toast.pngExported'));
      } catch {
        showToast(t('toast.pngError'), 'error');
      }
    });

    document.getElementById('btn-share-link')?.addEventListener('click', async () => {
      try {
        const res = await WA.exporter.copyShareUrl();
        if (res.status === 'too-large') {
          showToast(t('toast.shareTooLarge'), 'error');
        } else if (res.omittedImages) {
          showToast(t('toast.shareCopiedNoImgs'));
        } else {
          showToast(t('toast.shareCopied'));
        }
      } catch {
        showToast(t('toast.shareTooLarge'), 'error');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (document.querySelector('dialog[open]')) return;

      const tag = (e.target instanceof Element ? e.target.tagName : '').toLowerCase();
      const isEditing = tag === 'input' || tag === 'textarea' || tag === 'select';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !isEditing) {
        e.preventDefault();
        if (e.shiftKey) {
          if (WA.state.redoState()) {
            pbMod.resetPlayback();
            refreshAllUI();
            showToast(t('toast.redone'));
          }
        } else if (WA.state.undoState()) {
          pbMod.resetPlayback();
          refreshAllUI();
          showToast(t('toast.undone'));
        }
        return;
      }

      if (isEditing) return;

      const pb = pbMod.getPlaybackState();
      if (e.code === 'Space') {
        e.preventDefault();
        pbMod.togglePlay();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        pbMod.resetPlayback();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        pbMod.stepNextMessage();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        pbMod.stepPrevMessage();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        if (pb.recordingMode) pbMod.exitRecordingMode();
        else pbMod.enterRecordingMode();
      } else if (e.key === 'Escape' && pb.recordingMode) {
        e.preventDefault();
        pbMod.exitRecordingMode();
      }
    });

    document.addEventListener('mousemove', () => {
      const pb = pbMod.getPlaybackState();
      if (!pb.recordingMode) return;
      if (performance.now() < pb.hudIgnoreMouseUntil) return;
      pbMod.revealHud();
      if (pb.isPlaying) pbMod.scheduleHudFade();
    });
  }

  async function init() {
    installPlatformFallbacks();
    WA.i18n.applyI18n();
    WA.ui.renderTemplatesDialog();
    WA.ui.bindStudioEvents();
    bindPlaybackAndGlobalEvents();

    const fromHash = await WA.exporter.tryLoadStateFromHash();
    if (fromHash) {
      WA.state.setState(fromHash, false);
      WA.ui.refreshAllUI();
      WA.ui.showToast(WA.i18n.t('toast.loadedFromUrl'));
    } else {
      const saved = WA.state.loadAutosavedState();
      if (saved) {
        WA.state.setState(saved, false);
      }
      WA.ui.refreshAllUI();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
