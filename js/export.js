(function (global) {
  'use strict';
  const WA = (global.XerraStudio = global.XerraStudio || {});

  function exportProjectJson(state = WA.state.getState()) {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'xerra-studio-project.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  function readProjectJsonFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Read error'));
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          if (!parsed || !Array.isArray(parsed.participants) || !Array.isArray(parsed.messages)) {
            throw new Error('Invalid project schema');
          }
          resolve(WA.state.normalizeState(parsed));
        } catch (err) {
          reject(err);
        }
      };
      reader.readAsText(file);
    });
  }

  function toBase64Url(bytes) {
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromBase64Url(str) {
    let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  async function encodePayload(jsonStr) {
    const rawBytes = new TextEncoder().encode(jsonStr);
    if (typeof CompressionStream !== 'undefined') {
      const cs = new CompressionStream('deflate-raw');
      const writer = cs.writable.getWriter();
      writer.write(rawBytes);
      writer.close();
      const compressed = new Uint8Array(await new Response(cs.readable).arrayBuffer());
      return `z.${toBase64Url(compressed)}`;
    }
    return `p.${toBase64Url(rawBytes)}`;
  }

  async function decodePayload(token) {
    if (token.startsWith('z.') && typeof DecompressionStream !== 'undefined') {
      const bytes = fromBase64Url(token.slice(2));
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      writer.write(bytes);
      writer.close();
      const out = await new Response(ds.readable).arrayBuffer();
      return new TextDecoder().decode(out);
    }
    const raw = token.startsWith('p.') ? token.slice(2) : token;
    return new TextDecoder().decode(fromBase64Url(raw));
  }

  async function copyShareUrl(state = WA.state.getState()) {
    const stripped = WA.state.cloneData(state);
    let omittedImages = false;
    if (stripped.settings.groupAvatarImg) {
      stripped.settings.groupAvatarImg = '';
      omittedImages = true;
    }
    stripped.participants.forEach((p) => {
      if (p.avatarImg) {
        p.avatarImg = '';
        omittedImages = true;
      }
    });
    stripped.messages.forEach((m) => {
      if (m.imageData) {
        m.imageData = '';
        omittedImages = true;
      }
    });

    const token = await encodePayload(JSON.stringify(stripped));
    const baseUrl = window.location.href.split('#')[0];
    const url = `${baseUrl}#${token}`;
    if (url.length > 16000) {
      return { status: 'too-large' };
    }

    try {
      window.history.replaceState(null, '', `#${token}`);
    } catch {
      window.location.hash = token;
    }

    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
    }
    return { status: 'ok', omittedImages, url };
  }

  async function tryLoadStateFromHash() {
    const hash = window.location.hash ? window.location.hash.slice(1) : '';
    if (!hash || (!hash.startsWith('z.') && !hash.startsWith('p.'))) {
      return null;
    }
    try {
      const jsonStr = await decodePayload(hash);
      const parsed = JSON.parse(jsonStr);
      if (!parsed || !Array.isArray(parsed.participants) || !Array.isArray(parsed.messages)) {
        return null;
      }
      return WA.state.normalizeState(parsed);
    } catch {
      return null;
    }
  }

  async function exportPhoneScreenshot(visibleCount, state = WA.state.getState()) {
    const isWide = state.settings.aspect === 'wide';
    const width = isWide ? 540 : 390;
    const height = 760;
    const scale = 2;

    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    const imageMap = await WA.canvasRenderer.preloadStateImages(state);
    const safeCount = Math.max(0, Math.min(visibleCount, state.messages.length));
    const nowMs = performance.now();
    const visibleMessages = state.messages.slice(0, safeCount).map((msg, idx) => ({
      msg,
      index: idx,
      addedAtMs: nowMs - 1000
    }));

    WA.canvasRenderer.renderPhoneFrameToCanvas(ctx, {
      state,
      width,
      height,
      framing: 'clean',
      visibleMessages,
      nowMs,
      typingState: null,
      activeAudio: null,
      scrollState: { currentY: 0 },
      instantScroll: true,
      imageMap
    });

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `xerra-studio-${Date.now()}.png`;
    a.click();
  }

  WA.exporter = {
    exportProjectJson,
    readProjectJsonFile,
    copyShareUrl,
    tryLoadStateFromHash,
    exportPhoneScreenshot
  };
})(window);
