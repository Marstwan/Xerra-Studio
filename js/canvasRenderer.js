(function (global) {
  'use strict';
  const WA = (global.XerraStudio = global.XerraStudio || {});

  const FONT_STACK = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  const EMOJI_RE = /\p{Extended_Pictographic}/u;

  const BACKDROP_COLORS = {
    dark: '#0f172a',
    light: '#f1f5f9',
    chroma: '#00b140',
    'chroma-blue': '#0047bb'
  };

  function getPalette(isDark) {
    return isDark
      ? {
          headerBg: '#1f2c34',
          headerText: '#e9edef',
          headerSub: '#8696a0',
          typing: '#00a884',
          chatBg: '#0b141a',
          dotPattern: 'rgba(255,255,255,0.045)',
          doodleStroke: 'rgba(255,255,255,0.055)',
          bubbleIn: '#202c33',
          bubbleOut: '#005c4b',
          text: '#e9edef',
          meta: '#8696a0',
          systemBg: '#182229',
          systemText: '#8696a0',
          replyBg: 'rgba(0,0,0,0.24)',
          inputBar: '#1f2c34',
          inputBg: '#2a3942',
          tickRead: '#53bdeb',
          tickIdle: '#8696a0',
          waveIdle: '#54656f',
          waveActive: '#53bdeb',
          reactionBg: '#202c33',
          reactionBorder: 'rgba(255,255,255,0.14)'
        }
      : {
          headerBg: '#075e54',
          headerText: '#ffffff',
          headerSub: 'rgba(255,255,255,0.84)',
          typing: '#a7f3d0',
          chatBg: '#efeae2',
          dotPattern: 'rgba(11,20,26,0.05)',
          doodleStroke: 'rgba(11,20,26,0.065)',
          bubbleIn: '#ffffff',
          bubbleOut: '#d9fdd3',
          text: '#111b21',
          meta: '#667781',
          systemBg: 'rgba(255,255,255,0.94)',
          systemText: '#54656f',
          replyBg: 'rgba(11,20,26,0.06)',
          inputBar: '#f0f2f5',
          inputBg: '#ffffff',
          tickRead: '#53bdeb',
          tickIdle: '#8696a0',
          waveIdle: '#c5cfd6',
          waveActive: '#53bdeb',
          reactionBg: '#ffffff',
          reactionBorder: 'rgba(11,20,26,0.12)'
        };
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawCoverImage(ctx, img, x, y, w, h) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;
    const scale = Math.max(w / iw, h / ih);
    const sw = w / scale;
    const sh = h / scale;
    const sx = (iw - sw) / 2;
    const sy = (ih - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      if (!src) {
        resolve(null);
        return;
      }
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  async function preloadStateImages(state = WA.state.getState()) {
    const map = new Map();
    const sources = new Set();
    if (state.settings?.groupAvatarImg) sources.add(state.settings.groupAvatarImg);
    (state.participants || []).forEach((p) => {
      if (p.avatarImg) sources.add(p.avatarImg);
    });
    (state.messages || []).forEach((m) => {
      if (m.imageData) sources.add(m.imageData);
    });

    await Promise.all(
      Array.from(sources).map(async (src) => {
        const img = await loadImage(src);
        if (img) map.set(src, img);
      })
    );
    return map;
  }

  function truncateToWidth(ctx, text, maxW) {
    const str = String(text || '');
    if (maxW <= 0) return '';
    if (ctx.measureText(str).width <= maxW) return str;
    const chars = Array.from(str);
    const ellipsis = '…';
    const ellW = ctx.measureText(ellipsis).width;
    let out = '';
    for (const ch of chars) {
      const next = out + ch;
      if (ctx.measureText(next).width + ellW > maxW) break;
      out = next;
    }
    return out.trimEnd() + ellipsis;
  }

  // Tokenize chat markdown (*bold*, _italic_, ~strike~, `code`) into styled runs
  function parseInlineRuns(rawText) {
    const text = String(rawText || '');
    const regex = /(`[^`\n]+`|\*[^*\n]+\*|~[^~\n]+~|(^|[\s(])_[^_\n]+_(?=[\s.,!?:;)]|$))/g;
    const runs = [];
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
      let token = match[0];
      let start = match.index;
      if (match[2]) {
        const lead = match[2];
        if (start > lastIndex) {
          runs.push({ text: text.slice(lastIndex, start), style: 'normal' });
        }
        runs.push({ text: lead, style: 'normal' });
        token = token.slice(lead.length);
        start += lead.length;
      } else if (start > lastIndex) {
        runs.push({ text: text.slice(lastIndex, start), style: 'normal' });
      }

      if (token.startsWith('`') && token.endsWith('`')) {
        runs.push({ text: token.slice(1, -1), style: 'code' });
      } else if (token.startsWith('*') && token.endsWith('*')) {
        runs.push({ text: token.slice(1, -1), style: 'bold' });
      } else if (token.startsWith('~') && token.endsWith('~')) {
        runs.push({ text: token.slice(1, -1), style: 'strike' });
      } else if (token.startsWith('_') && token.endsWith('_')) {
        runs.push({ text: token.slice(1, -1), style: 'italic' });
      } else {
        runs.push({ text: token, style: 'normal' });
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      runs.push({ text: text.slice(lastIndex), style: 'normal' });
    }
    return runs.length ? runs : [{ text: '', style: 'normal' }];
  }

  function fontForStyle(style, fontSize) {
    if (style === 'bold') return `700 ${fontSize}px ${FONT_STACK}`;
    if (style === 'italic') return `italic 400 ${fontSize}px ${FONT_STACK}`;
    if (style === 'code') return `500 ${Math.max(10.5, fontSize - 1)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    return `400 ${fontSize}px ${FONT_STACK}`;
  }

  function measureSpan(ctx, text, style, fontSize) {
    ctx.font = fontForStyle(style, fontSize);
    let w = ctx.measureText(text).width;
    if (style === 'code') w += 4;
    if (EMOJI_RE.test(text)) w += 1.5;
    return w;
  }

  function finalizeLine(ctx, rawSegments, fontSize) {
    // Trim leading/trailing pure whitespace segments
    const segs = rawSegments.slice();
    while (segs.length > 0 && /^\s+$/.test(segs[0].text)) segs.shift();
    while (segs.length > 0 && /^\s+$/.test(segs[segs.length - 1].text)) segs.pop();

    // Merge consecutive segments with identical style so kerning stays natural
    const merged = [];
    for (const seg of segs) {
      const prev = merged[merged.length - 1];
      if (prev && prev.style === seg.style) {
        prev.text += seg.text;
      } else {
        merged.push({ text: seg.text, style: seg.style, width: 0 });
      }
    }

    // Re-measure merged spans cleanly
    let totalW = 0;
    for (const m of merged) {
      m.width = measureSpan(ctx, m.text, m.style, fontSize);
      totalW += m.width;
    }

    return { segments: merged, width: totalW };
  }

  function wrapStyledLines(ctx, rawText, maxWidth, fontSize) {
    const paragraphs = String(rawText || '').split('\n');
    const lines = [];

    for (const para of paragraphs) {
      const runs = parseInlineRuns(para);
      let curLine = [];
      let curWidth = 0;

      const flushLine = () => {
        lines.push(finalizeLine(ctx, curLine, fontSize));
        curLine = [];
        curWidth = 0;
      };

      const pushToken = (token, style) => {
        const isSpace = /^\s+$/.test(token);
        if (isSpace && curLine.length === 0) return;

        const w = measureSpan(ctx, token, style, fontSize);
        if (curWidth + w <= maxWidth) {
          curLine.push({ text: token, style });
          curWidth += w;
          return;
        }

        if (isSpace) {
          flushLine();
          return;
        }

        if (curLine.length > 0) {
          flushLine();
        }

        if (w <= maxWidth) {
          curLine.push({ text: token, style });
          curWidth = w;
          return;
        }

        // Split overly long single word by codepoint
        let chunk = '';
        let chunkW = 0;
        for (const ch of Array.from(token)) {
          const cw = measureSpan(ctx, ch, style, fontSize);
          if (chunk && chunkW + cw > maxWidth) {
            curLine.push({ text: chunk, style });
            flushLine();
            chunk = ch;
            chunkW = cw;
          } else {
            chunk += ch;
            chunkW += cw;
          }
        }
        if (chunk) {
          curLine.push({ text: chunk, style });
          curWidth = chunkW;
        }
      };

      for (const run of runs) {
        const parts = run.text.split(/(\s+)/);
        for (const part of parts) {
          if (!part) continue;
          pushToken(part, run.style);
        }
      }

      flushLine();
    }

    return lines;
  }

  function wrapPlainLines(ctx, text, maxWidth) {
    const paragraphs = String(text || '').split('\n');
    const lines = [];
    for (const para of paragraphs) {
      const words = para.split(/\s+/).filter(Boolean);
      let current = '';
      for (const word of words) {
        const test = current ? `${current} ${word}` : word;
        if (ctx.measureText(test).width <= maxWidth) {
          current = test;
        } else {
          if (current) lines.push(current);
          current = word;
        }
      }
      lines.push(current);
    }
    return lines;
  }

  function drawStyledLines(ctx, lines, startX, startY, lineH, fontSize, palette) {
    lines.forEach((line, li) => {
      let lx = startX;
      const ly = startY + li * lineH;
      line.segments.forEach((seg) => {
        ctx.font = fontForStyle(seg.style, fontSize);
        if (seg.style === 'code') {
          ctx.fillStyle = 'rgba(128,128,128,0.16)';
          roundRectPath(ctx, lx, ly - fontSize + 1, seg.width, fontSize + 3.5, 3);
          ctx.fill();
        }
        ctx.fillStyle = palette.text;
        ctx.fillText(seg.text, lx + (seg.style === 'code' ? 2 : 0), ly);
        if (seg.style === 'strike') {
          ctx.fillRect(lx, ly - fontSize * 0.3, seg.width, 1.25);
        }
        lx += seg.width;
      });
    });
  }

  function drawWallpaper(ctx, wallpaper, x, y, w, h, palette) {
    ctx.fillStyle = palette.chatBg;
    ctx.fillRect(x, y, w, h);

    if (wallpaper === 'solid') return;

    if (wallpaper === 'dots') {
      ctx.fillStyle = palette.dotPattern;
      for (let gx = x + 10; gx < x + w; gx += 24) {
        for (let gy = y + 10; gy < y + h; gy += 24) {
          ctx.beginPath();
          ctx.arc(gx, gy, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return;
    }

    ctx.save();
    ctx.strokeStyle = palette.doodleStroke;
    ctx.lineWidth = 1.3;
    const tile = 92;
    for (let tx = x; tx < x + w + tile; tx += tile) {
      for (let ty = y; ty < y + h + tile; ty += tile) {
        ctx.beginPath();
        ctx.arc(tx + 18, ty + 18, 5.5, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(tx + 56, ty + 14);
        ctx.lineTo(tx + 64, ty + 20);
        ctx.lineTo(tx + 56, ty + 26);
        ctx.lineTo(tx + 52, ty + 20);
        ctx.closePath();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(tx + 16, ty + 60);
        ctx.quadraticCurveTo(tx + 23, ty + 52, tx + 30, ty + 60);
        ctx.stroke();

        roundRectPath(ctx, tx + 58, ty + 54, 11, 11, 3);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(tx + 39, ty + 42, 3.8, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawCheckmarks(ctx, status, x, y, palette) {
    ctx.save();
    ctx.strokeStyle = status === 'read' ? palette.tickRead : palette.tickIdle;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(x, y + 3.5);
    ctx.lineTo(x + 2.8, y + 6.4);
    ctx.lineTo(x + 8.2, y + 1);
    ctx.stroke();

    if (status !== 'sent') {
      ctx.beginPath();
      ctx.moveTo(x + 4.4, y + 3.5);
      ctx.lineTo(x + 7.2, y + 6.4);
      ctx.lineTo(x + 12.6, y + 1);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawStatusBarIcons(ctx, rightX, centerY, batteryPct, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = color;

    ctx.font = `600 10.5px ${FONT_STACK}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${batteryPct}%`, rightX, centerY + 3.5);
    const batLabelW = ctx.measureText(`${batteryPct}%`).width;

    const bx = rightX - batLabelW - 24;
    const by = centerY - 5;
    ctx.lineWidth = 1.1;
    roundRectPath(ctx, bx, by, 19, 10, 2);
    ctx.stroke();
    ctx.fillRect(bx + 19.5, by + 3, 1.5, 4);
    const fillW = Math.max(2, (15 * batteryPct) / 100);
    ctx.fillRect(bx + 2, by + 2, fillW, 6);

    const wx = bx - 13;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(wx, centerY + 4, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(wx, centerY + 4, 4.4, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(wx, centerY + 4, 7.8, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();

    const sx = wx - 20;
    for (let i = 0; i < 4; i++) {
      const barH = 3.5 + i * 2.1;
      ctx.fillRect(sx + i * 3.1, centerY + 4.5 - barH, 2, barH);
    }

    ctx.restore();
  }

  function drawHeaderActionIcons(ctx, logicalW, hcY, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 3-dot menu
    const menuX = logicalW - 14;
    for (let d = -1; d <= 1; d++) {
      ctx.beginPath();
      ctx.arc(menuX, hcY + d * 5.2, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Voice call icon
    const phoneX = menuX - 24;
    ctx.beginPath();
    ctx.moveTo(phoneX - 4.5, hcY - 5);
    ctx.lineTo(phoneX - 2, hcY - 5);
    ctx.lineTo(phoneX - 0.8, hcY - 1.5);
    ctx.lineTo(phoneX - 2.6, hcY + 0.2);
    ctx.quadraticCurveTo(phoneX - 0.8, hcY + 2.8, phoneX + 1.8, hcY + 4.2);
    ctx.lineTo(phoneX + 3.4, hcY + 2.4);
    ctx.lineTo(phoneX + 6.5, hcY + 3.8);
    ctx.lineTo(phoneX + 6.5, hcY + 6.2);
    ctx.quadraticCurveTo(phoneX + 2.5, hcY + 8, phoneX - 2.8, hcY + 2.6);
    ctx.quadraticCurveTo(phoneX - 7, hcY - 1.5, phoneX - 4.5, hcY - 5);
    ctx.stroke();

    // Video call icon
    const vidX = phoneX - 31;
    roundRectPath(ctx, vidX - 7, hcY - 5, 11.5, 10, 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(vidX + 4.5, hcY - 2.5);
    ctx.lineTo(vidX + 9.5, hcY - 5);
    ctx.lineTo(vidX + 9.5, hcY + 5);
    ctx.lineTo(vidX + 4.5, hcY + 2.5);
    ctx.closePath();
    ctx.stroke();

    ctx.restore();
  }

  function renderPhoneFrameToCanvas(ctx, options) {
    const {
      state = WA.state.getState(),
      width,
      height,
      framing = 'clean',
      visibleMessages = [],
      nowMs = performance.now(),
      typingState = null,
      activeAudio = null,
      scrollState = null,
      instantScroll = false,
      imageMap = new Map()
    } = options;

    const {
      formatDuration,
      generateWaveformBars,
      getMessageTimeString,
      getParticipant,
      parseAudioDurationToSec
    } = WA.state;
    const { t } = WA.i18n;

    const isDark = state.settings.theme === 'dark';
    const isWide = state.settings.aspect === 'wide';
    const isIos = state.settings.device === 'ios';
    const palette = getPalette(isDark);

    // Exact integer scaling: 720p -> 2.0x, 1080p -> 3.0x (vertical)
    const logicalW = isWide ? 540 : 360;

    ctx.save();
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';

    let screenX = 0;
    let screenY = 0;
    let screenW = width;
    let screenH = height;
    let scale = width / logicalW;
    let logicalH = height / scale;

    if (framing === 'phone') {
      const bg = BACKDROP_COLORS[state.settings.recordingBg] || BACKDROP_COLORS.dark;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const padX = width * 0.08;
      const padY = height * 0.05;
      const maxInnerW = width - padX * 2;
      const maxInnerH = height - padY * 2;
      const targetAspect = isWide ? 540 / 740 : 360 / 640;

      if (maxInnerW / maxInnerH > targetAspect) {
        screenH = maxInnerH;
        screenW = screenH * targetAspect;
      } else {
        screenW = maxInnerW;
        screenH = screenW / targetAspect;
      }
      screenX = (width - screenW) / 2;
      screenY = (height - screenH) / 2;
      scale = screenW / logicalW;
      logicalH = screenH / scale;

      const bezel = state.settings.showBezel !== false ? Math.max(8, Math.round(screenW * 0.025)) : 0;
      const outerR = Math.round(screenW * 0.088);
      const innerR = Math.max(0, outerR - bezel * 0.65);

      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.48)';
      ctx.shadowBlur = Math.round(width * 0.06);
      ctx.shadowOffsetY = Math.round(height * 0.015);
      ctx.fillStyle = '#1e293b';
      roundRectPath(ctx, screenX - bezel, screenY - bezel, screenW + bezel * 2, screenH + bezel * 2, outerR);
      ctx.fill();
      ctx.restore();

      if (bezel > 0) {
        ctx.strokeStyle = 'rgba(148,163,184,0.22)';
        ctx.lineWidth = Math.max(1.5, bezel * 0.16);
        roundRectPath(ctx, screenX - bezel, screenY - bezel, screenW + bezel * 2, screenH + bezel * 2, outerR);
        ctx.stroke();
      }

      roundRectPath(ctx, screenX, screenY, screenW, screenH, innerR);
      ctx.clip();
    }

    ctx.translate(screenX, screenY);
    ctx.scale(scale, scale);

    const statusBarH = isIos ? 34 : 26;
    const headerH = statusBarH + 54;
    const footerH = 54;

    // Chat wallpaper
    drawWallpaper(ctx, state.settings.wallpaper || 'doodle', 0, headerH, logicalW, logicalH - headerH - footerH, palette);

    // Typography metrics
    const maxBubbleW = logicalW * 0.82;
    const fontSize = 14.2;
    const lineH = 19.5;
    const padX = 12;

    const measured = visibleMessages.map((entry, idx) => {
      const m = entry.msg;
      const mIndex = typeof entry.index === 'number' ? entry.index : idx;
      const addedAtMs = typeof entry.addedAtMs === 'number' ? entry.addedAtMs : nowMs - 1000;
      const ageMs = Math.max(0, nowMs - addedAtMs);
      const prevEntry = idx > 0 ? visibleMessages[idx - 1] : null;
      const prev = prevEntry ? prevEntry.msg : null;

      if (m.type === 'system') {
        ctx.font = `500 11.2px ${FONT_STACK}`;
        const lines = wrapPlainLines(ctx, m.text, logicalW * 0.78);
        const h = lines.length * 15 + 12;
        return { m, mIndex, ageMs, isSystem: true, lines, h, gapBefore: 6, gapAfter: 6 };
      }

      const sender = getParticipant(m.senderId, state) || {
        name: t('participants.defaultName', { n: 1 }),
        color: '#059669',
        isMe: false,
        avatarImg: ''
      };
      const isSame = prev && prev.type !== 'system' && prev.senderId === m.senderId;
      const showName = !sender.isMe && !isSame && state.settings.chatType !== 'direct';

      let h = 8 + 16; // top pad + bottom meta clearance
      if (showName) h += 17;

      let replyObj = null;
      if (m.replyToId) {
        const target = state.messages.find((x) => x.id === m.replyToId);
        if (target) {
          const ts = getParticipant(target.senderId, state);
          replyObj = {
            name: ts ? (ts.isMe ? t('participants.youLabel') : ts.name) : t('msg.fallbackMessage'),
            color: ts ? ts.color : '#00a884',
            preview: target.type === 'audio'
              ? `🎤 ${formatDuration(parseAudioDurationToSec(target.audioDurationSec))}`
              : (target.type === 'image' ? `📷 ${target.text || t('msg.fallbackPhoto')}` : target.text)
          };
          h += 42;
        }
      }

      let styledLines = [];
      let imgObj = null;
      let imgH = 0;
      let boxW = 200;

      if (m.type === 'audio') {
        h += 44;
        boxW = Math.min(maxBubbleW, 256);
      } else if (m.type === 'image') {
        boxW = Math.min(maxBubbleW, 236);
        imgObj = m.imageData ? imageMap.get(m.imageData) || null : null;
        if (imgObj) {
          const ratio = (imgObj.naturalHeight || imgObj.height) / Math.max(1, imgObj.naturalWidth || imgObj.width);
          imgH = Math.max(100, Math.min(200, Math.round((boxW - 14) * ratio)));
        } else {
          imgH = 120;
        }
        h += imgH + 6;
        if (m.text && imgObj) {
          styledLines = wrapStyledLines(ctx, m.text, boxW - padX * 2, fontSize);
          h += styledLines.length * lineH + 2;
        }
      } else {
        styledLines = wrapStyledLines(ctx, m.text, maxBubbleW - padX * 2, fontSize);
        const maxLineW = styledLines.reduce((mx, l) => Math.max(mx, l.width), 0);
        ctx.font = `700 12.5px ${FONT_STACK}`;
        const nameW = showName ? ctx.measureText(sender.name).width : 0;
        const replyW = replyObj ? Math.min(maxBubbleW - padX * 2, 198) : 0;
        const metaW = sender.isMe ? 58 : 42;
        const minContentW = Math.max(maxLineW, nameW, replyW, metaW);
        boxW = Math.min(maxBubbleW, Math.max(96, minContentW + padX * 2));
        h += Math.max(lineH, styledLines.length * lineH);
      }

      const hasReactions = Array.isArray(m.reactions) && m.reactions.length > 0;
      return {
        m,
        mIndex,
        ageMs,
        isSystem: false,
        sender,
        isSame,
        showName,
        replyObj,
        styledLines,
        imgObj,
        imgH,
        boxW,
        h,
        hasReactions,
        gapBefore: isSame ? 3.5 : 8,
        gapAfter: hasReactions ? 17 : 2.5
      };
    });

    // Optional animated typing bubble at bottom
    let typingBox = null;
    if (typingState && typingState.sender && state.settings.typingBubble) {
      const showTypingName = state.settings.chatType !== 'direct';
      ctx.font = `700 12px ${FONT_STACK}`;
      const tw = showTypingName ? Math.max(76, ctx.measureText(typingState.sender.name).width + 26) : 64;
      typingBox = {
        sender: typingState.sender,
        showName: showTypingName,
        h: showTypingName ? 48 : 34,
        w: Math.min(maxBubbleW, tw)
      };
    }

    let totalContentH = 14;
    measured.forEach((item) => {
      totalContentH += item.gapBefore + item.h + item.gapAfter;
    });
    if (typingBox) totalContentH += 8 + typingBox.h + 8;

    const viewportH = logicalH - headerH - footerH;
    const targetScrollY = Math.max(0, totalContentH - viewportH + 10);
    let currentScrollY = targetScrollY;
    if (scrollState) {
      if (instantScroll || typeof scrollState.currentY !== 'number') {
        scrollState.currentY = targetScrollY;
      } else {
        scrollState.currentY += (targetScrollY - scrollState.currentY) * 0.22;
        if (Math.abs(targetScrollY - scrollState.currentY) < 0.5) {
          scrollState.currentY = targetScrollY;
        }
      }
      currentScrollY = scrollState.currentY;
    }

    // Clip to chat area
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, headerH, logicalW, viewportH);
    ctx.clip();

    let y = headerH + 10 - currentScrollY;

    for (const item of measured) {
      y += item.gapBefore;
      const enterProgress = item.ageMs < 240 ? 1 - Math.pow(1 - item.ageMs / 240, 3) : 1;
      const dy = (1 - enterProgress) * 10;
      const popScale = 0.96 + 0.04 * enterProgress;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, enterProgress));

      if (item.isSystem) {
        ctx.font = `500 11.2px ${FONT_STACK}`;
        const tw = Math.min(logicalW * 0.84, Math.max(...item.lines.map((l) => ctx.measureText(l).width)) + 26);
        const sx = (logicalW - tw) / 2;
        ctx.translate(logicalW / 2, y + item.h / 2 + dy);
        ctx.scale(popScale, popScale);
        ctx.translate(-logicalW / 2, -(y + item.h / 2));

        ctx.fillStyle = palette.systemBg;
        roundRectPath(ctx, sx, y, tw, item.h, 8);
        ctx.fill();
        ctx.fillStyle = palette.systemText;
        ctx.textAlign = 'center';
        item.lines.forEach((line, li) => {
          ctx.fillText(line, logicalW / 2, y + 16 + li * 15);
        });
        ctx.textAlign = 'left';
        ctx.restore();
        y += item.h + item.gapAfter;
        continue;
      }

      const isMe = item.sender.isMe;
      const bx = isMe ? logicalW - 12 - item.boxW : 12;
      const pivotX = isMe ? bx + item.boxW : bx;
      ctx.translate(pivotX, y + dy);
      ctx.scale(popScale, popScale);
      ctx.translate(-pivotX, -y);

      // Bubble card with subtle elevation shadow
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.12)';
      ctx.shadowBlur = 2.5;
      ctx.shadowOffsetY = 1;
      ctx.fillStyle = isMe ? palette.bubbleOut : palette.bubbleIn;
      roundRectPath(ctx, bx, y, item.boxW, item.h, 11);
      ctx.fill();
      ctx.restore();

      // Tail on first bubble of run
      if (!item.isSame) {
        ctx.fillStyle = isMe ? palette.bubbleOut : palette.bubbleIn;
        ctx.beginPath();
        if (isMe) {
          ctx.moveTo(bx + item.boxW - 4, y);
          ctx.lineTo(bx + item.boxW + 6, y);
          ctx.lineTo(bx + item.boxW - 2, y + 9);
        } else {
          ctx.moveTo(bx + 4, y);
          ctx.lineTo(bx - 6, y);
          ctx.lineTo(bx + 2, y + 9);
        }
        ctx.closePath();
        ctx.fill();
      }

      let cy = y + 8;
      if (item.showName) {
        ctx.font = `700 12.5px ${FONT_STACK}`;
        ctx.fillStyle = item.sender.color;
        ctx.fillText(truncateToWidth(ctx, item.sender.name, item.boxW - padX * 2), bx + padX, cy + 10.5);
        cy += 17;
      }

      if (item.replyObj) {
        const replyW = item.boxW - 16;
        const replyTextMax = replyW - 16;
        ctx.fillStyle = palette.replyBg;
        roundRectPath(ctx, bx + 8, cy, replyW, 38, 6);
        ctx.fill();
        ctx.fillStyle = item.replyObj.color;
        roundRectPath(ctx, bx + 8, cy, 3.2, 38, 1.6);
        ctx.fill();
        ctx.font = `700 11.2px ${FONT_STACK}`;
        ctx.fillText(truncateToWidth(ctx, item.replyObj.name, replyTextMax), bx + 16, cy + 14.5);
        ctx.fillStyle = palette.meta;
        ctx.font = `400 11.2px ${FONT_STACK}`;
        ctx.fillText(truncateToWidth(ctx, item.replyObj.preview, replyTextMax), bx + 16, cy + 30);
        cy += 42;
      }

      if (item.m.type === 'audio') {
        const durSec = parseAudioDurationToSec(item.m.audioDurationSec);
        const isActive = activeAudio && activeAudio.msgId === item.m.id;
        const progress = isActive ? Math.max(0, Math.min(1, activeAudio.progress || 0)) : 0;
        const bars = generateWaveformBars(item.m.id, 24);

        // Play / Pause icon
        ctx.fillStyle = palette.meta;
        if (isActive) {
          ctx.fillRect(bx + 15, cy + 10, 3.4, 12.5);
          ctx.fillRect(bx + 21.5, cy + 10, 3.4, 12.5);
        } else {
          ctx.beginPath();
          ctx.moveTo(bx + 16, cy + 9);
          ctx.lineTo(bx + 27.5, cy + 16.5);
          ctx.lineTo(bx + 16, cy + 24);
          ctx.closePath();
          ctx.fill();
        }

        // Sender avatar (right)
        const avR = 17;
        const avX = bx + item.boxW - padX - avR;
        const avY = cy + 17;

        // Evenly spaced 24 bars between play icon and sender avatar
        const waveStartX = bx + 36;
        const waveEndX = avX - avR - 12;
        const barStep = (waveEndX - waveStartX) / Math.max(1, bars.length - 1);
        const playedCount = Math.floor(progress * bars.length);
        bars.forEach((bh, bi) => {
          const barH = Math.max(4.5, bh * 0.88);
          ctx.fillStyle = bi < playedCount ? palette.waveActive : palette.waveIdle;
          roundRectPath(ctx, waveStartX + bi * barStep - 1.4, cy + 16.5 - barH / 2, 2.8, barH, 1.4);
          ctx.fill();
        });

        // Scrub dot
        const dotX = waveStartX + progress * (waveEndX - waveStartX);
        ctx.fillStyle = palette.waveActive;
        ctx.beginPath();
        ctx.arc(dotX, cy + 16.5, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Timer & optional speed badge aligned cleanly
        ctx.fillStyle = palette.meta;
        ctx.font = `500 10.5px ${FONT_STACK}`;
        const labelSec = isActive ? activeAudio.elapsedSec : durSec;
        ctx.fillText(formatDuration(labelSec), waveStartX, y + item.h - 5.5);
        if (isActive) {
          const speedTxt = activeAudio.speed === 1 ? '1x' : `${activeAudio.speed}x`;
          ctx.fillStyle = 'rgba(128,128,128,0.22)';
          roundRectPath(ctx, waveStartX + 34, y + item.h - 15.5, 27, 13, 6.5);
          ctx.fill();
          ctx.fillStyle = palette.meta;
          ctx.font = `700 8.5px ${FONT_STACK}`;
          ctx.textAlign = 'center';
          ctx.fillText(speedTxt, waveStartX + 47.5, y + item.h - 6);
          ctx.textAlign = 'left';
        }

        const avatarImg = item.sender.avatarImg ? imageMap.get(item.sender.avatarImg) : null;
        ctx.save();
        ctx.beginPath();
        ctx.arc(avX, avY, avR, 0, Math.PI * 2);
        ctx.clip();
        if (avatarImg) {
          drawCoverImage(ctx, avatarImg, avX - avR, avY - avR, avR * 2, avR * 2);
        } else {
          ctx.fillStyle = item.sender.color;
          ctx.fillRect(avX - avR, avY - avR, avR * 2, avR * 2);
          ctx.fillStyle = '#ffffff';
          ctx.font = `700 13.5px ${FONT_STACK}`;
          ctx.textAlign = 'center';
          ctx.fillText((item.sender.name || 'U').charAt(0).toUpperCase(), avX, avY + 4.8);
          ctx.textAlign = 'left';
        }
        ctx.restore();

        // Mic badge matching bubble bg
        ctx.fillStyle = isMe ? palette.bubbleOut : palette.bubbleIn;
        ctx.beginPath();
        ctx.arc(avX - 13, avY + 12, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = palette.waveActive;
        roundRectPath(ctx, avX - 15.2, avY + 7.5, 4.4, 7, 2.2);
        ctx.fill();
      } else if (item.m.type === 'image') {
        const iw = item.boxW - 14;
        ctx.save();
        roundRectPath(ctx, bx + 7, cy, iw, item.imgH, 8);
        ctx.clip();
        if (item.imgObj) {
          drawCoverImage(ctx, item.imgObj, bx + 7, cy, iw, item.imgH);
        } else {
          ctx.fillStyle = 'rgba(128,128,128,0.2)';
          ctx.fillRect(bx + 7, cy, iw, item.imgH);
          ctx.fillStyle = palette.meta;
          ctx.font = `600 13px ${FONT_STACK}`;
          ctx.textAlign = 'center';
          ctx.fillText(`📷 ${truncateToWidth(ctx, item.m.text || t('msg.fallbackImage'), iw - 24)}`, bx + item.boxW / 2, cy + item.imgH / 2 + 4);
          ctx.textAlign = 'left';
        }
        ctx.restore();
        cy += item.imgH + 6;
        if (item.imgObj && item.styledLines.length > 0) {
          drawStyledLines(ctx, item.styledLines, bx + padX, cy + 14, lineH, fontSize, palette);
        }
      } else {
        drawStyledLines(ctx, item.styledLines, bx + padX, cy + 14, lineH, fontSize, palette);
      }

      // Timestamp & ticks
      const timeStr = getMessageTimeString(item.mIndex, state);
      ctx.fillStyle = palette.meta;
      ctx.font = `400 10.2px ${FONT_STACK}`;
      ctx.textAlign = 'right';
      const rightPad = isMe ? 26 : 10;
      ctx.fillText(timeStr, bx + item.boxW - rightPad, y + item.h - 5.5);
      ctx.textAlign = 'left';
      if (isMe) {
        drawCheckmarks(ctx, item.m.tickStatus || 'read', bx + item.boxW - 22, y + item.h - 13, palette);
      }

      // Reactions pill
      if (item.hasReactions) {
        const rTxt = item.m.reactions.join('');
        ctx.font = `400 12.5px ${FONT_STACK}`;
        const rw = Math.max(28, item.m.reactions.length * 17 + 12);
        const rx = isMe ? bx + item.boxW - rw - 8 : bx + 8;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.18)';
        ctx.shadowBlur = 3;
        ctx.shadowOffsetY = 1;
        ctx.fillStyle = palette.reactionBg;
        roundRectPath(ctx, rx, y + item.h - 6.5, rw, 22, 11);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = palette.reactionBorder;
        ctx.lineWidth = 1;
        roundRectPath(ctx, rx, y + item.h - 6.5, rw, 22, 11);
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillText(rTxt, rx + rw / 2, y + item.h + 8.5);
        ctx.textAlign = 'left';
      }

      ctx.restore();
      y += item.h + item.gapAfter;
    }

    // Animated typing bubble
    if (typingBox) {
      y += 8;
      const tx = 12;
      ctx.fillStyle = palette.bubbleIn;
      roundRectPath(ctx, tx, y, typingBox.w, typingBox.h, 11);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tx + 4, y);
      ctx.lineTo(tx - 6, y);
      ctx.lineTo(tx + 2, y + 9);
      ctx.closePath();
      ctx.fill();

      let dotCenterY = y + typingBox.h / 2;
      if (typingBox.showName) {
        ctx.font = `700 12px ${FONT_STACK}`;
        ctx.fillStyle = typingBox.sender.color;
        ctx.fillText(truncateToWidth(ctx, typingBox.sender.name, typingBox.w - 20), tx + 11, y + 16);
        dotCenterY = y + 32;
      }

      for (let i = 0; i < 3; i++) {
        const phase = ((nowMs / 1000) * 5.2 - i * 0.85);
        const bounce = Math.max(0, Math.sin(phase)) * 4;
        ctx.fillStyle = palette.meta;
        ctx.globalAlpha = 0.45 + Math.max(0, Math.sin(phase)) * 0.55;
        ctx.beginPath();
        ctx.arc(tx + 18 + i * 11, dotCenterY - bounce, 3.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    ctx.restore();

    // Header + Status Bar
    ctx.fillStyle = palette.headerBg;
    ctx.fillRect(0, 0, logicalW, headerH);

    // Status bar text & icons
    ctx.fillStyle = palette.headerText;
    ctx.font = `600 11px ${FONT_STACK}`;
    ctx.fillText(state.settings.startTime || '18:30', 16, statusBarH / 2 + 4);
    if (isIos) {
      ctx.fillStyle = '#020617';
      roundRectPath(ctx, logicalW / 2 - 40, 7, 80, 19, 9.5);
      ctx.fill();
    }
    drawStatusBarIcons(
      ctx,
      logicalW - 16,
      statusBarH / 2 + 0.5,
      Math.max(5, Math.min(100, parseInt(state.settings.battery, 10) || 85)),
      palette.headerText
    );

    // Back chevron
    ctx.strokeStyle = palette.headerText;
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const hcY = statusBarH + 27;
    ctx.beginPath();
    ctx.moveTo(18, hcY - 6.5);
    ctx.lineTo(11.5, hcY);
    ctx.lineTo(18, hcY + 6.5);
    ctx.stroke();

    // Group/contact avatar (reset fillStyle to opaque #ffffff before emoji!)
    const gAvX = 44;
    const gAvR = 17.5;
    const groupImg = state.settings.groupAvatarImg ? imageMap.get(state.settings.groupAvatarImg) : null;
    ctx.save();
    ctx.beginPath();
    ctx.arc(gAvX, hcY, gAvR, 0, Math.PI * 2);
    ctx.clip();
    if (groupImg) {
      drawCoverImage(ctx, groupImg, gAvX - gAvR, hcY - gAvR, gAvR * 2, gAvR * 2);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(gAvX - gAvR, hcY - gAvR, gAvR * 2, gAvR * 2);
      ctx.fillStyle = '#ffffff';
      ctx.font = `600 18px ${FONT_STACK}`;
      ctx.textAlign = 'center';
      ctx.fillText(state.settings.groupAvatar || '💬', gAvX, hcY + 6.5);
      ctx.textAlign = 'left';
    }
    ctx.restore();

    // Header right icons (video, call, 3-dots)
    drawHeaderActionIcons(ctx, logicalW, hcY, palette.headerText);

    // Group name & subtitle with pixel-accurate truncation
    const textMaxW = logicalW - 70 - 88;
    ctx.fillStyle = palette.headerText;
    ctx.font = `700 15px ${FONT_STACK}`;
    ctx.fillText(truncateToWidth(ctx, state.settings.groupName || 'Xerra Studio', textMaxW), 70, hcY - 3.5);

    let subtitle = '';
    if (typingState && typingState.sender) {
      ctx.fillStyle = palette.typing;
      ctx.font = `600 11.5px ${FONT_STACK}`;
      if (state.settings.chatType === 'direct') {
        subtitle = typingState.isAudio ? t('phone.recordingDirect') : t('phone.typingDirect');
      } else {
        subtitle = typingState.isAudio
          ? t('phone.recordingAudio', { name: typingState.sender.name })
          : t('phone.typing', { name: typingState.sender.name });
      }
    } else {
      ctx.fillStyle = palette.headerSub;
      ctx.font = `400 11.5px ${FONT_STACK}`;
      subtitle = state.settings.chatType === 'direct'
        ? (state.settings.directStatus || t('phone.onlineDefault'))
        : state.participants.map((p) => (p.isMe ? t('participants.youLabel') : p.name)).join(', ');
    }
    ctx.fillText(truncateToWidth(ctx, subtitle, textMaxW), 70, hcY + 13);

    // Footer bar
    const fy = logicalH - footerH;
    ctx.fillStyle = palette.inputBar;
    ctx.fillRect(0, fy, logicalW, footerH);
    ctx.fillStyle = palette.inputBg;
    roundRectPath(ctx, 10, fy + 9, logicalW - 64, 36, 18);
    ctx.fill();

    // Smile icon
    ctx.strokeStyle = palette.meta;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(28, fy + 27, 8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = palette.meta;
    ctx.font = `400 13.5px ${FONT_STACK}`;
    ctx.fillText(t('phone.messagePlaceholder'), 44, fy + 31.5);

    // Mic button
    ctx.fillStyle = '#00a884';
    ctx.beginPath();
    ctx.arc(logicalW - 28, fy + 27, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    roundRectPath(ctx, logicalW - 31.5, fy + 18, 7, 11, 3.5);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(logicalW - 28, fy + 26, 6, 0, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(logicalW - 28, fy + 32);
    ctx.lineTo(logicalW - 28, fy + 35.5);
    ctx.stroke();

    ctx.restore();
  }

  WA.canvasRenderer = {
    preloadStateImages,
    renderPhoneFrameToCanvas,
    BACKDROP_COLORS
  };
})(window);
