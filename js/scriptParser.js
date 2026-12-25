(function (global) {
  'use strict';
  const WA = (global.XerraStudio = global.XerraStudio || {});

  function serializeMessagesToQuickScript(targetState = WA.state.getState()) {
    const { getParticipant, parseAudioDurationToSec } = WA.state;
    const lang = WA.i18n?.getLang?.() || 'ca';
    const tags = lang === 'en'
      ? { sys: 'system', reply: 'reply to', react: 'reaction', audio: 'audio', image: 'image' }
      : (lang === 'es'
        ? { sys: 'sistema', reply: 'responde a', react: 'reacción', audio: 'audio', image: 'imagen' }
        : { sys: 'sistema', reply: 'respon a', react: 'reacció', audio: 'àudio', image: 'imatge' });
    const fallbackName = WA.i18n?.t?.('participants.defaultName', { n: 1 }) || 'Participant';

    const lines = targetState.messages.map((m) => {
      const pauseTag = ` | ${m.pause}s`;
      if (m.type === 'system') {
        return `[${tags.sys}] ${m.text}${pauseTag}`;
      }

      const sender = getParticipant(m.senderId, targetState);
      const name = sender ? sender.name : fallbackName;

      let meta = '';
      if (m.replyToId) {
        const target = targetState.messages.find((x) => x.id === m.replyToId);
        const tSender = target ? getParticipant(target.senderId, targetState) : null;
        if (tSender) meta += ` [${tags.reply} ${tSender.name}]`;
      }

      const reactTag = Array.isArray(m.reactions) && m.reactions.length > 0
        ? ` [${tags.react} ${m.reactions.join('')}]`
        : '';

      if (m.type === 'audio') {
        return `${name}${meta}: [${tags.audio} ${parseAudioDurationToSec(m.audioDurationSec)}s]${reactTag}${pauseTag}`;
      }

      if (m.type === 'image') {
        const caption = m.text ? ` ${m.text}` : '';
        return `${name}${meta}: [${tags.image}]${caption}${reactTag}${pauseTag}`;
      }

      return `${name}${meta}: ${m.text}${reactTag}${pauseTag}`;
    });

    return lines.join('\n');
  }

  function parseQuickScript(rawText, currentParticipants) {
    const { DEFAULT_COLORS, parseAudioDurationToSec } = WA.state;
    const participants = currentParticipants.map((p) => ({ ...p }));
    const lines = String(rawText || '')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const newMessages = [];
    const baseStamp = Date.now();

    lines.forEach((line, idx) => {
      let pause = 1.0;
      let mainPart = line;

      const pipeMatch = line.match(/\|\s*([\d.]+)\s*s?$/i);
      if (pipeMatch) {
        const parsedPause = parseFloat(pipeMatch[1]);
        pause = Number.isNaN(parsedPause) ? 1.0 : Math.max(0, parsedPause);
        mainPart = line.slice(0, pipeMatch.index).trim();
      }

      if (/^\[(?:sistema|system)\]/i.test(mainPart)) {
        const sysText = mainPart.replace(/^\[(?:sistema|system)\]\s*/i, '').trim();
        newMessages.push({
          id: `m_${baseStamp}_${idx}`,
          type: 'system',
          senderId: '',
          text: sysText,
          pause,
          typing: 0,
          replyToId: '',
          audioDurationSec: 0,
          imageData: '',
          reactions: [],
          tickStatus: 'read',
          customTime: ''
        });
        return;
      }

      const colonIdx = mainPart.indexOf(':');
      if (colonIdx === -1) {
        newMessages.push({
          id: `m_${baseStamp}_${idx}`,
          type: 'system',
          senderId: '',
          text: mainPart,
          pause,
          typing: 0,
          replyToId: '',
          audioDurationSec: 0,
          imageData: '',
          reactions: [],
          tickStatus: 'read',
          customTime: ''
        });
        return;
      }

      let header = mainPart.slice(0, colonIdx).trim();
      let text = mainPart.slice(colonIdx + 1).trim();

      let type = 'text';
      let audioDurationSec = 0;
      let replyToId = '';
      let reactions = [];

      const reactMatch = text.match(/\[(?:reacci[oó]n?|react(?:ion)?)\s+([^\]]+)\]/i);
      if (reactMatch) {
        const rawReact = reactMatch[1].trim();
        const parts = typeof Intl !== 'undefined' && Intl.Segmenter
          ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(rawReact), (s) => s.segment)
          : Array.from(rawReact);
        reactions = parts.filter((ch) => ch.trim() !== '').slice(0, 6);
        text = text.replace(reactMatch[0], '').trim();
      }

      const audioInHeader = header.match(/\[(?:à|a)udio\s+([^\]]+)\]/i);
      const audioInText = text.match(/\[(?:à|a)udio\s+([^\]]+)\]/i);
      if (audioInHeader) {
        type = 'audio';
        audioDurationSec = parseAudioDurationToSec(audioInHeader[1]);
        header = header.replace(audioInHeader[0], '').trim();
      } else if (audioInText) {
        type = 'audio';
        audioDurationSec = parseAudioDurationToSec(audioInText[1]);
        text = text.replace(audioInText[0], '').trim();
      } else if (/\[(?:imatge|imagen|image)\]/i.test(text)) {
        type = 'image';
        text = text.replace(/\[(?:imatge|imagen|image)\]/i, '').trim();
      }

      const replyMatch = header.match(/\[(?:respon(?:de)? a|reply to)\s+([^\]]+)\]/i);
      if (replyMatch) {
        const replyName = replyMatch[1].trim().toLowerCase();
        header = header.replace(replyMatch[0], '').trim();
        for (let j = newMessages.length - 1; j >= 0; j--) {
          const p = participants.find((item) => item.id === newMessages[j].senderId);
          if (p && p.name.toLowerCase() === replyName) {
            replyToId = newMessages[j].id;
            break;
          }
        }
      }

      let participant = participants.find((p) => p.name.toLowerCase() === header.toLowerCase());
      if (!participant) {
        const color = DEFAULT_COLORS[participants.length % DEFAULT_COLORS.length];
        participant = {
          id: `p_${baseStamp}_${idx}`,
          name: header || (WA.i18n?.t?.('participants.defaultName', { n: participants.length + 1 }) || `Participant ${participants.length + 1}`),
          color,
          isMe: ['tu', 'tú', 'jo', 'yo', 'you', 'me'].includes(header.toLowerCase()),
          avatarImg: ''
        };
        participants.push(participant);
      }

      const estimatedTyping = type === 'audio'
        ? 1.5
        : Math.min(2.8, Math.max(0.8, +(text.length * 0.032).toFixed(1)));

      newMessages.push({
        id: `m_${baseStamp}_${idx}`,
        type,
        senderId: participant.id,
        text,
        pause,
        typing: estimatedTyping,
        replyToId,
        audioDurationSec,
        imageData: '',
        reactions,
        tickStatus: 'read',
        customTime: ''
      });
    });

    return { participants, messages: newMessages };
  }

  WA.scriptParser = { serializeMessagesToQuickScript, parseQuickScript };
})(window);
