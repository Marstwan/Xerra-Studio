(function (global) {
  'use strict';
  const WA = (global.XerraStudio = global.XerraStudio || {});

  const TEMPLATES_BY_LANG = {
    ca: [
      {
        id: 'parents',
        badge: 'Grup',
        icon: '🎒',
        title: 'Mares i Pares 3r B',
        description: 'Clàssic grup escolar amb notes de veu, respostes i reaccions.',
        data: {
          settings: {
            chatType: 'group',
            groupName: 'Mares i Pares 3r B 🎒',
            groupAvatar: '🎒',
            groupAvatarImg: '',
            directStatus: 'en línia',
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
          },
          participants: [
            { id: 'p1', name: 'Marta', color: '#e542a3', isMe: false, avatarImg: '' },
            { id: 'p2', name: 'Carles', color: '#1f7aec', isMe: false, avatarImg: '' },
            { id: 'p3', name: 'Laura', color: '#d97706', isMe: false, avatarImg: '' },
            { id: 'p4', name: 'Javi', color: '#059669', isMe: false, avatarImg: '' },
            { id: 'p5', name: 'Elena', color: '#7c3aed', isMe: false, avatarImg: '' },
            { id: 'p6', name: 'Sofia', color: '#dc2626', isMe: false, avatarImg: '' },
            { id: 'p7', name: 'Raül', color: '#0891b2', isMe: false, avatarImg: '' },
            { id: 'p8', name: 'Tu', color: '#65a30d', isMe: true, avatarImg: '' }
          ],
          messages: [
            { id: 'm1', type: 'system', senderId: '', text: 'Avui', pause: 0.4, typing: 0, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm2', type: 'text', senderId: 'p1', text: 'Hola a tothom!! 👋 Comencem a pensar el *regal de fi de curs* per a la senyu Carme?', pause: 0.8, typing: 1.6, replyToId: '', audioDurationSec: 0, reactions: ['👍'], tickStatus: 'read', customTime: '' },
            { id: 'm3', type: 'text', senderId: 'p2', text: "Síii, si us plau, que després ens agafa el toro com l'any passat 😅", pause: 0.9, typing: 1.4, replyToId: '', audioDurationSec: 0, reactions: ['😂'], tickStatus: 'read', customTime: '' },
            { id: 'm4', type: 'audio', senderId: 'p5', text: '', pause: 0.7, typing: 1.6, replyToId: '', audioDurationSec: 5, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm5', type: 'text', senderId: 'p3', text: 'Quant posem per nen? 10€ com sempre?', pause: 0.9, typing: 1.3, replyToId: 'm2', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm6', type: 'audio', senderId: 'p4', text: '', pause: 0.9, typing: 1.8, replyToId: '', audioDurationSec: 9, reactions: ['😅'], tickStatus: 'read', customTime: '' },
            { id: 'm7', type: 'text', senderId: 'p6', text: "Javi, t'estimo molt, però un àudio tan llarg a aquesta hora 😂 Jo proposo un *val d'spa* 🧖‍♀️", pause: 1.0, typing: 1.8, replyToId: 'm6', audioDurationSec: 0, reactions: ['😂', '❤️'], tickStatus: 'read', customTime: '' },
            { id: 'm8', type: 'text', senderId: 'p7', text: "Dono suport a això de l'spa. Amb els nostres fills s'ho ha guanyat!", pause: 0.9, typing: 1.4, replyToId: 'm7', audioDurationSec: 0, reactions: ['👏'], tickStatus: 'read', customTime: '' },
            { id: 'm9', type: 'text', senderId: 'p8', text: 'Em sembla genial 🙌 Si voleu obro un Bizum i vaig apuntant qui paga.', pause: 1.0, typing: 1.6, replyToId: '', audioDurationSec: 0, reactions: ['🙌'], tickStatus: 'read', customTime: '' },
            { id: 'm10', type: 'system', senderId: '', text: 'Marta ha canviat l\'assumpte a "Regal Senyu Carme 🎁"', pause: 1.0, typing: 0, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' }
          ]
        }
      },
      {
        id: 'friends',
        badge: 'Grup',
        icon: '🍕',
        title: 'Sopar de Divendres',
        description: "Grup d'amics organitzant un sopar impossible amb humor.",
        data: {
          settings: {
            chatType: 'group',
            groupName: 'Sopar de Divendres 🍕',
            groupAvatar: '🍕',
            groupAvatarImg: '',
            directStatus: 'en línia',
            startTime: '20:15',
            battery: 72,
            theme: 'dark',
            device: 'ios',
            wallpaper: 'doodle',
            aspect: '9-16',
            showBezel: true,
            recordingBg: 'dark',
            countdown: false,
            typingBubble: true,
            sound: true,
            autoPlayAudio: true
          },
          participants: [
            { id: 'p1', name: 'Laia', color: '#e542a3', isMe: false, avatarImg: '' },
            { id: 'p2', name: 'Marc', color: '#38bdf8', isMe: false, avatarImg: '' },
            { id: 'p3', name: 'Dani', color: '#f59e0b', isMe: false, avatarImg: '' },
            { id: 'p4', name: 'Tu', color: '#10b981', isMe: true, avatarImg: '' }
          ],
          messages: [
            { id: 'm1', type: 'system', senderId: '', text: 'Avui', pause: 0.4, typing: 0, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm2', type: 'text', senderId: 'p1', text: 'Nois, *demà és divendres* i encara no tenim restaurant 😭', pause: 0.8, typing: 1.5, replyToId: '', audioDurationSec: 0, reactions: ['😭'], tickStatus: 'read', customTime: '' },
            { id: 'm3', type: 'text', senderId: 'p2', text: "Jo voto per l'italià nou del centre 🍝", pause: 0.8, typing: 1.2, replyToId: '', audioDurationSec: 0, reactions: ['👍'], tickStatus: 'read', customTime: '' },
            { id: 'm4', type: 'audio', senderId: 'p3', text: '', pause: 0.7, typing: 1.6, replyToId: '', audioDurationSec: 4, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm5', type: 'text', senderId: 'p4', text: 'Acabo de trucar i tenen taula a les _21:30_. Reservo per a 4?', pause: 0.9, typing: 1.5, replyToId: 'm3', audioDurationSec: 0, reactions: ['🔥', '❤️'], tickStatus: 'read', customTime: '' },
            { id: 'm6', type: 'text', senderId: 'p1', text: 'Reserva JA abans que volin! 🙌', pause: 1.0, typing: 1.1, replyToId: 'm5', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' }
          ]
        }
      },
      {
        id: 'startup',
        badge: 'Grup',
        icon: '🚀',
        title: 'Llançament Producte',
        description: "Conversa ràpida d'un equip de producte abans de sortir a producció.",
        data: {
          settings: {
            chatType: 'group',
            groupName: 'Sala de Llançament 🚀',
            groupAvatar: '🚀',
            groupAvatarImg: '',
            directStatus: 'en línia',
            startTime: '09:42',
            battery: 94,
            theme: 'dark',
            device: 'ios',
            wallpaper: 'dots',
            aspect: '9-16',
            showBezel: true,
            recordingBg: 'dark',
            countdown: false,
            typingBubble: true,
            sound: true,
            autoPlayAudio: true
          },
          participants: [
            { id: 'p1', name: 'Núria', color: '#a855f7', isMe: false, avatarImg: '' },
            { id: 'p2', name: 'Pol', color: '#38bdf8', isMe: false, avatarImg: '' },
            { id: 'p3', name: 'Tu', color: '#10b981', isMe: true, avatarImg: '' }
          ],
          messages: [
            { id: 'm1', type: 'system', senderId: '', text: 'Avui', pause: 0.4, typing: 0, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm2', type: 'text', senderId: 'p1', text: 'Les proves en staging estan al *100% en verd*. Activem la nova versió?', pause: 0.9, typing: 1.4, replyToId: '', audioDurationSec: 0, reactions: ['🚀'], tickStatus: 'read', customTime: '' },
            { id: 'm3', type: 'text', senderId: 'p2', text: 'Un segon — repasso primer la memòria cau del CDN.', pause: 0.9, typing: 1.3, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm4', type: 'audio', senderId: 'p2', text: '', pause: 0.7, typing: 1.4, replyToId: '', audioDurationSec: 4, reactions: ['🔥'], tickStatus: 'read', customTime: '' },
            { id: 'm5', type: 'text', senderId: 'p3', text: 'Ja estem en PRODUCCIÓ! Les mètriques van perfectes 📈', pause: 1.0, typing: 1.3, replyToId: 'm2', audioDurationSec: 0, reactions: ['🎉', '👏'], tickStatus: 'read', customTime: '' }
          ]
        }
      },
      {
        id: 'direct',
        badge: '1-a-1',
        icon: '💬',
        title: 'Xat 1-a-1 (Directe)',
        description: 'Conversa individual estil storytelling o comèdia entre dues persones.',
        data: {
          settings: {
            chatType: 'direct',
            groupName: 'Carla ✨',
            groupAvatar: '👩🏻',
            groupAvatarImg: '',
            directStatus: 'en línia',
            startTime: '22:10',
            battery: 42,
            theme: 'light',
            device: 'ios',
            wallpaper: 'doodle',
            aspect: '9-16',
            showBezel: true,
            recordingBg: 'dark',
            countdown: false,
            typingBubble: true,
            sound: true,
            autoPlayAudio: true
          },
          participants: [
            { id: 'p1', name: 'Carla', color: '#e542a3', isMe: false, avatarImg: '' },
            { id: 'p2', name: 'Tu', color: '#059669', isMe: true, avatarImg: '' }
          ],
          messages: [
            { id: 'm1', type: 'system', senderId: '', text: 'Avui', pause: 0.4, typing: 0, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm2', type: 'text', senderId: 'p1', text: "No t'ho creuràs mai el que acaba de passar al metro 👀", pause: 0.9, typing: 1.5, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm3', type: 'text', senderId: 'p2', text: 'Digues!! Estic en suspens 😳', pause: 0.8, typing: 1.1, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm4', type: 'audio', senderId: 'p1', text: '', pause: 0.8, typing: 1.8, replyToId: '', audioDurationSec: 7, reactions: ['😂'], tickStatus: 'read', customTime: '' },
            { id: 'm5', type: 'text', senderId: 'p2', text: 'JAJAJAJA no pot ser real 😭😭', pause: 1.0, typing: 1.2, replyToId: 'm4', audioDurationSec: 0, reactions: ['❤️'], tickStatus: 'read', customTime: '' }
          ]
        }
      }
    ],

    es: [
      {
        id: 'parents',
        badge: 'Grupo',
        icon: '🎒',
        title: 'Madres y Padres 3º B',
        description: 'Clásico grupo escolar con notas de voz, respuestas y reacciones.',
        data: {
          settings: {
            chatType: 'group',
            groupName: 'Madres y Padres 3º B 🎒',
            groupAvatar: '🎒',
            groupAvatarImg: '',
            directStatus: 'en línea',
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
          },
          participants: [
            { id: 'p1', name: 'Marta', color: '#e542a3', isMe: false, avatarImg: '' },
            { id: 'p2', name: 'Carlos', color: '#1f7aec', isMe: false, avatarImg: '' },
            { id: 'p3', name: 'Laura', color: '#d97706', isMe: false, avatarImg: '' },
            { id: 'p4', name: 'Javi', color: '#059669', isMe: false, avatarImg: '' },
            { id: 'p5', name: 'Elena', color: '#7c3aed', isMe: false, avatarImg: '' },
            { id: 'p6', name: 'Sofía', color: '#dc2626', isMe: false, avatarImg: '' },
            { id: 'p7', name: 'Raúl', color: '#0891b2', isMe: false, avatarImg: '' },
            { id: 'p8', name: 'Tú', color: '#65a30d', isMe: true, avatarImg: '' }
          ],
          messages: [
            { id: 'm1', type: 'system', senderId: '', text: 'Hoy', pause: 0.4, typing: 0, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm2', type: 'text', senderId: 'p1', text: '¡¡Hola a todos!! 👋 ¿Empezamos a pensar el *regalo de fin de curso* para la seño Carmen?', pause: 0.8, typing: 1.6, replyToId: '', audioDurationSec: 0, reactions: ['👍'], tickStatus: 'read', customTime: '' },
            { id: 'm3', type: 'text', senderId: 'p2', text: 'Síii, por favor, que luego nos pilla el toro como el año pasado 😅', pause: 0.9, typing: 1.4, replyToId: '', audioDurationSec: 0, reactions: ['😂'], tickStatus: 'read', customTime: '' },
            { id: 'm4', type: 'audio', senderId: 'p5', text: '', pause: 0.7, typing: 1.6, replyToId: '', audioDurationSec: 5, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm5', type: 'text', senderId: 'p3', text: '¿Cuánto ponemos por niño? ¿10€ como siempre?', pause: 0.9, typing: 1.3, replyToId: 'm2', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm6', type: 'audio', senderId: 'p4', text: '', pause: 0.9, typing: 1.8, replyToId: '', audioDurationSec: 9, reactions: ['😅'], tickStatus: 'read', customTime: '' },
            { id: 'm7', type: 'text', senderId: 'p6', text: 'Javi, te quiero mucho, pero un audio tan largo a estas horas 😂 Yo propongo un *vale de spa* 🧖‍♀️', pause: 1.0, typing: 1.8, replyToId: 'm6', audioDurationSec: 0, reactions: ['😂', '❤️'], tickStatus: 'read', customTime: '' },
            { id: 'm8', type: 'text', senderId: 'p7', text: '¡Apoyo lo del spa! Con nuestros hijos se lo ha ganado.', pause: 0.9, typing: 1.4, replyToId: 'm7', audioDurationSec: 0, reactions: ['👏'], tickStatus: 'read', customTime: '' },
            { id: 'm9', type: 'text', senderId: 'p8', text: 'Me parece genial 🙌 Si queréis abro un Bizum y voy apuntando quién paga.', pause: 1.0, typing: 1.6, replyToId: '', audioDurationSec: 0, reactions: ['🙌'], tickStatus: 'read', customTime: '' },
            { id: 'm10', type: 'system', senderId: '', text: 'Marta ha cambiado el asunto a "Regalo Seño Carmen 🎁"', pause: 1.0, typing: 0, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' }
          ]
        }
      },
      {
        id: 'friends',
        badge: 'Grupo',
        icon: '🍕',
        title: 'Cena del Viernes',
        description: 'Grupo de amigos organizando una cena imposible con humor.',
        data: {
          settings: {
            chatType: 'group',
            groupName: 'Cena del Viernes 🍕',
            groupAvatar: '🍕',
            groupAvatarImg: '',
            directStatus: 'en línea',
            startTime: '20:15',
            battery: 72,
            theme: 'dark',
            device: 'ios',
            wallpaper: 'doodle',
            aspect: '9-16',
            showBezel: true,
            recordingBg: 'dark',
            countdown: false,
            typingBubble: true,
            sound: true,
            autoPlayAudio: true
          },
          participants: [
            { id: 'p1', name: 'Lucía', color: '#e542a3', isMe: false, avatarImg: '' },
            { id: 'p2', name: 'Marcos', color: '#38bdf8', isMe: false, avatarImg: '' },
            { id: 'p3', name: 'Dani', color: '#f59e0b', isMe: false, avatarImg: '' },
            { id: 'p4', name: 'Tú', color: '#10b981', isMe: true, avatarImg: '' }
          ],
          messages: [
            { id: 'm1', type: 'system', senderId: '', text: 'Hoy', pause: 0.4, typing: 0, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm2', type: 'text', senderId: 'p1', text: 'Chicos, *mañana es viernes* y aún no tenemos restaurante 😭', pause: 0.8, typing: 1.5, replyToId: '', audioDurationSec: 0, reactions: ['😭'], tickStatus: 'read', customTime: '' },
            { id: 'm3', type: 'text', senderId: 'p2', text: 'Yo voto por el italiano nuevo del centro 🍝', pause: 0.8, typing: 1.2, replyToId: '', audioDurationSec: 0, reactions: ['👍'], tickStatus: 'read', customTime: '' },
            { id: 'm4', type: 'audio', senderId: 'p3', text: '', pause: 0.7, typing: 1.6, replyToId: '', audioDurationSec: 4, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm5', type: 'text', senderId: 'p4', text: 'Acabo de llamar y tienen mesa a las _21:30_. ¿Reservo para 4?', pause: 0.9, typing: 1.5, replyToId: 'm3', audioDurationSec: 0, reactions: ['🔥', '❤️'], tickStatus: 'read', customTime: '' },
            { id: 'm6', type: 'text', senderId: 'p1', text: '¡Reserva YA antes de que vuelen! 🙌', pause: 1.0, typing: 1.1, replyToId: 'm5', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' }
          ]
        }
      },
      {
        id: 'startup',
        badge: 'Grupo',
        icon: '🚀',
        title: 'Lanzamiento Producto',
        description: 'Conversación rápida de un equipo antes de salir a producción.',
        data: {
          settings: {
            chatType: 'group',
            groupName: 'Sala de Lanzamiento 🚀',
            groupAvatar: '🚀',
            groupAvatarImg: '',
            directStatus: 'en línea',
            startTime: '09:42',
            battery: 94,
            theme: 'dark',
            device: 'ios',
            wallpaper: 'dots',
            aspect: '9-16',
            showBezel: true,
            recordingBg: 'dark',
            countdown: false,
            typingBubble: true,
            sound: true,
            autoPlayAudio: true
          },
          participants: [
            { id: 'p1', name: 'Maya', color: '#a855f7', isMe: false, avatarImg: '' },
            { id: 'p2', name: 'Álex', color: '#38bdf8', isMe: false, avatarImg: '' },
            { id: 'p3', name: 'Tú', color: '#10b981', isMe: true, avatarImg: '' }
          ],
          messages: [
            { id: 'm1', type: 'system', senderId: '', text: 'Hoy', pause: 0.4, typing: 0, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm2', type: 'text', senderId: 'p1', text: 'Las pruebas en staging están *100% en verde*. ¿Activamos la nueva versión?', pause: 0.9, typing: 1.4, replyToId: '', audioDurationSec: 0, reactions: ['🚀'], tickStatus: 'read', customTime: '' },
            { id: 'm3', type: 'text', senderId: 'p2', text: 'Un segundo — reviso primero las cabeceras de caché del CDN.', pause: 0.9, typing: 1.3, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm4', type: 'audio', senderId: 'p2', text: '', pause: 0.7, typing: 1.4, replyToId: '', audioDurationSec: 4, reactions: ['🔥'], tickStatus: 'read', customTime: '' },
            { id: 'm5', type: 'text', senderId: 'p3', text: '¡Ya estamos en PRODUCCIÓN! Las métricas pintan genial 📈', pause: 1.0, typing: 1.3, replyToId: 'm2', audioDurationSec: 0, reactions: ['🎉', '👏'], tickStatus: 'read', customTime: '' }
          ]
        }
      },
      {
        id: 'direct',
        badge: '1-a-1',
        icon: '💬',
        title: 'Chat 1-a-1 (Directo)',
        description: 'Conversación individual estilo storytelling o comedia entre dos personas.',
        data: {
          settings: {
            chatType: 'direct',
            groupName: 'Carla ✨',
            groupAvatar: '👩🏻',
            groupAvatarImg: '',
            directStatus: 'en línea',
            startTime: '22:10',
            battery: 42,
            theme: 'light',
            device: 'ios',
            wallpaper: 'doodle',
            aspect: '9-16',
            showBezel: true,
            recordingBg: 'dark',
            countdown: false,
            typingBubble: true,
            sound: true,
            autoPlayAudio: true
          },
          participants: [
            { id: 'p1', name: 'Carla', color: '#e542a3', isMe: false, avatarImg: '' },
            { id: 'p2', name: 'Tú', color: '#059669', isMe: true, avatarImg: '' }
          ],
          messages: [
            { id: 'm1', type: 'system', senderId: '', text: 'Hoy', pause: 0.4, typing: 0, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm2', type: 'text', senderId: 'p1', text: 'No te vas a creer lo que acaba de pasar en el metro 👀', pause: 0.9, typing: 1.5, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm3', type: 'text', senderId: 'p2', text: '¡¡Cuenta!! Me tienes en vilo 😳', pause: 0.8, typing: 1.1, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm4', type: 'audio', senderId: 'p1', text: '', pause: 0.8, typing: 1.8, replyToId: '', audioDurationSec: 7, reactions: ['😂'], tickStatus: 'read', customTime: '' },
            { id: 'm5', type: 'text', senderId: 'p2', text: 'JAJAJAJA no puede ser real 😭😭', pause: 1.0, typing: 1.2, replyToId: 'm4', audioDurationSec: 0, reactions: ['❤️'], tickStatus: 'read', customTime: '' }
          ]
        }
      }
    ],

    en: [
      {
        id: 'parents',
        badge: 'Group',
        icon: '🎒',
        title: '3rd Grade Parents',
        description: 'Classic school parents chat with voice notes, replies, and reactions.',
        data: {
          settings: {
            chatType: 'group',
            groupName: '3rd Grade Parents 🎒',
            groupAvatar: '🎒',
            groupAvatarImg: '',
            directStatus: 'online',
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
          },
          participants: [
            { id: 'p1', name: 'Hannah', color: '#e542a3', isMe: false, avatarImg: '' },
            { id: 'p2', name: 'David', color: '#1f7aec', isMe: false, avatarImg: '' },
            { id: 'p3', name: 'Laura', color: '#d97706', isMe: false, avatarImg: '' },
            { id: 'p4', name: 'Sam', color: '#059669', isMe: false, avatarImg: '' },
            { id: 'p5', name: 'Emma', color: '#7c3aed', isMe: false, avatarImg: '' },
            { id: 'p6', name: 'Sofia', color: '#dc2626', isMe: false, avatarImg: '' },
            { id: 'p7', name: 'Ryan', color: '#0891b2', isMe: false, avatarImg: '' },
            { id: 'p8', name: 'You', color: '#65a30d', isMe: true, avatarImg: '' }
          ],
          messages: [
            { id: 'm1', type: 'system', senderId: '', text: 'Today', pause: 0.4, typing: 0, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm2', type: 'text', senderId: 'p1', text: 'Hey everyone!! 👋 Should we start planning the *end-of-year gift* for Ms. Carter?', pause: 0.8, typing: 1.6, replyToId: '', audioDurationSec: 0, reactions: ['👍'], tickStatus: 'read', customTime: '' },
            { id: 'm3', type: 'text', senderId: 'p2', text: "Yes please! Let's not leave it to the last minute like last year 😅", pause: 0.9, typing: 1.4, replyToId: '', audioDurationSec: 0, reactions: ['😂'], tickStatus: 'read', customTime: '' },
            { id: 'm4', type: 'audio', senderId: 'p5', text: '', pause: 0.7, typing: 1.6, replyToId: '', audioDurationSec: 5, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm5', type: 'text', senderId: 'p3', text: 'How much per kid? $10 like always?', pause: 0.9, typing: 1.3, replyToId: 'm2', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm6', type: 'audio', senderId: 'p4', text: '', pause: 0.9, typing: 1.8, replyToId: '', audioDurationSec: 9, reactions: ['😅'], tickStatus: 'read', customTime: '' },
            { id: 'm7', type: 'text', senderId: 'p6', text: 'Sam, love you, but a voice note that long at this hour 😂 I vote for a *spa voucher* 🧖‍♀️', pause: 1.0, typing: 1.8, replyToId: 'm6', audioDurationSec: 0, reactions: ['😂', '❤️'], tickStatus: 'read', customTime: '' },
            { id: 'm8', type: 'text', senderId: 'p7', text: 'Seconding the spa voucher. With our kids she definitely earned it!', pause: 0.9, typing: 1.4, replyToId: 'm7', audioDurationSec: 0, reactions: ['👏'], tickStatus: 'read', customTime: '' },
            { id: 'm9', type: 'text', senderId: 'p8', text: "Sounds awesome 🙌 I'll set up a group pot and track who chips in.", pause: 1.0, typing: 1.6, replyToId: '', audioDurationSec: 0, reactions: ['🙌'], tickStatus: 'read', customTime: '' },
            { id: 'm10', type: 'system', senderId: '', text: 'Hannah changed the subject to "Ms. Carter Gift 🎁"', pause: 1.0, typing: 0, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' }
          ]
        }
      },
      {
        id: 'friends',
        badge: 'Group',
        icon: '🍕',
        title: 'Friday Dinner Plans',
        description: 'Friends trying to pick a restaurant at the very last minute.',
        data: {
          settings: {
            chatType: 'group',
            groupName: 'Friday Dinner 🍕',
            groupAvatar: '🍕',
            groupAvatarImg: '',
            directStatus: 'online',
            startTime: '20:15',
            battery: 72,
            theme: 'dark',
            device: 'ios',
            wallpaper: 'doodle',
            aspect: '9-16',
            showBezel: true,
            recordingBg: 'dark',
            countdown: false,
            typingBubble: true,
            sound: true,
            autoPlayAudio: true
          },
          participants: [
            { id: 'p1', name: 'Lucy', color: '#e542a3', isMe: false, avatarImg: '' },
            { id: 'p2', name: 'Mark', color: '#38bdf8', isMe: false, avatarImg: '' },
            { id: 'p3', name: 'Dan', color: '#f59e0b', isMe: false, avatarImg: '' },
            { id: 'p4', name: 'You', color: '#10b981', isMe: true, avatarImg: '' }
          ],
          messages: [
            { id: 'm1', type: 'system', senderId: '', text: 'Today', pause: 0.4, typing: 0, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm2', type: 'text', senderId: 'p1', text: "Guys, *tomorrow is Friday* and we still don't have a reservation 😭", pause: 0.8, typing: 1.5, replyToId: '', audioDurationSec: 0, reactions: ['😭'], tickStatus: 'read', customTime: '' },
            { id: 'm3', type: 'text', senderId: 'p2', text: 'I vote for the new Italian spot downtown 🍝', pause: 0.8, typing: 1.2, replyToId: '', audioDurationSec: 0, reactions: ['👍'], tickStatus: 'read', customTime: '' },
            { id: 'm4', type: 'audio', senderId: 'p3', text: '', pause: 0.7, typing: 1.6, replyToId: '', audioDurationSec: 4, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm5', type: 'text', senderId: 'p4', text: 'Just called and they have a table at _9:30 PM_. Book for 4?', pause: 0.9, typing: 1.5, replyToId: 'm3', audioDurationSec: 0, reactions: ['🔥', '❤️'], tickStatus: 'read', customTime: '' },
            { id: 'm6', type: 'text', senderId: 'p1', text: 'Book it NOW before it disappears! 🙌', pause: 1.0, typing: 1.1, replyToId: 'm5', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' }
          ]
        }
      },
      {
        id: 'startup',
        badge: 'Group',
        icon: '🚀',
        title: 'Product Launch',
        description: 'Fast-paced product team launch thread with reactions and audio.',
        data: {
          settings: {
            chatType: 'group',
            groupName: 'Launch War Room 🚀',
            groupAvatar: '🚀',
            groupAvatarImg: '',
            directStatus: 'online',
            startTime: '09:42',
            battery: 94,
            theme: 'dark',
            device: 'ios',
            wallpaper: 'dots',
            aspect: '9-16',
            showBezel: true,
            recordingBg: 'dark',
            countdown: false,
            typingBubble: true,
            sound: true,
            autoPlayAudio: true
          },
          participants: [
            { id: 'p1', name: 'Maya', color: '#a855f7', isMe: false, avatarImg: '' },
            { id: 'p2', name: 'Alex', color: '#38bdf8', isMe: false, avatarImg: '' },
            { id: 'p3', name: 'You', color: '#10b981', isMe: true, avatarImg: '' }
          ],
          messages: [
            { id: 'm1', type: 'system', senderId: '', text: 'Today', pause: 0.4, typing: 0, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm2', type: 'text', senderId: 'p1', text: 'Staging checks are *100% green*. Ready to flip the feature flag?', pause: 0.9, typing: 1.4, replyToId: '', audioDurationSec: 0, reactions: ['🚀'], tickStatus: 'read', customTime: '' },
            { id: 'm3', type: 'text', senderId: 'p2', text: 'Hold on — double-checking the CDN cache headers first.', pause: 0.9, typing: 1.3, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm4', type: 'audio', senderId: 'p2', text: '', pause: 0.7, typing: 1.4, replyToId: '', audioDurationSec: 4, reactions: ['🔥'], tickStatus: 'read', customTime: '' },
            { id: 'm5', type: 'text', senderId: 'p3', text: 'Flag is LIVE! Metrics look super clean 📈', pause: 1.0, typing: 1.3, replyToId: 'm2', audioDurationSec: 0, reactions: ['🎉', '👏'], tickStatus: 'read', customTime: '' }
          ]
        }
      },
      {
        id: 'direct',
        badge: '1-on-1',
        icon: '💬',
        title: 'Direct 1-on-1 Chat',
        description: 'Storytelling or comedy conversation between two people.',
        data: {
          settings: {
            chatType: 'direct',
            groupName: 'Clara ✨',
            groupAvatar: '👩🏻',
            groupAvatarImg: '',
            directStatus: 'online',
            startTime: '22:10',
            battery: 42,
            theme: 'light',
            device: 'ios',
            wallpaper: 'doodle',
            aspect: '9-16',
            showBezel: true,
            recordingBg: 'dark',
            countdown: false,
            typingBubble: true,
            sound: true,
            autoPlayAudio: true
          },
          participants: [
            { id: 'p1', name: 'Clara', color: '#e542a3', isMe: false, avatarImg: '' },
            { id: 'p2', name: 'You', color: '#059669', isMe: true, avatarImg: '' }
          ],
          messages: [
            { id: 'm1', type: 'system', senderId: '', text: 'Today', pause: 0.4, typing: 0, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm2', type: 'text', senderId: 'p1', text: 'You will NEVER believe what just happened on the subway 👀', pause: 0.9, typing: 1.5, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm3', type: 'text', senderId: 'p2', text: "Spill it!! You're keeping me in suspense 😳", pause: 0.8, typing: 1.1, replyToId: '', audioDurationSec: 0, reactions: [], tickStatus: 'read', customTime: '' },
            { id: 'm4', type: 'audio', senderId: 'p1', text: '', pause: 0.8, typing: 1.8, replyToId: '', audioDurationSec: 7, reactions: ['😂'], tickStatus: 'read', customTime: '' },
            { id: 'm5', type: 'text', senderId: 'p2', text: 'HAHAHA no way that actually happened 😭😭', pause: 1.0, typing: 1.2, replyToId: 'm4', audioDurationSec: 0, reactions: ['❤️'], tickStatus: 'read', customTime: '' }
          ]
        }
      }
    ]
  };

  function getTemplatesForLang(lang) {
    return TEMPLATES_BY_LANG[lang] || TEMPLATES_BY_LANG.ca;
  }

  WA.templates = {
    TEMPLATES_BY_LANG,
    getTemplatesForLang
  };
})(window);
