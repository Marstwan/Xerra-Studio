# Xerra Studio

[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![Live Demo](https://img.shields.io/badge/Demo-GitHub%20Pages-0f172a.svg)](https://marstwan.github.io/Xerra-Studio/)

[English](./README.md) · **Català** · [Español](./README.es.md)

Simulador interactiu i lliure de xats i grups animats pensat per crear vídeos, Reels, TikToks i captures de pantalla directament des del navegador. És una **web estàtica pura (zero-build)**, sense servidor ni dependències de compilació.

**Demo en directe:** [https://marstwan.github.io/Xerra-Studio/](https://marstwan.github.io/Xerra-Studio/)

## Característiques principals

- **Editor Visual i Guió Ràpid (Text)**: Crea missatges de text, notes de veu animades, imatges adjuntes, avisos de sistema, cites/respostes i reaccions amb emojis.
- **Format de text enriquit**: Admet `*negreta*`, `_cursiva_`, `~ratllat~` i `` `monoespai` ``.
- **Reproducció realista**: Indicadors d'*"escrivint..."* i *"gravant un àudio..."*, bombolla animada d'escriptura al xat, velocitat ajustable (`0.5x` a `2x`), barra de progrés interactiva i avanç/retrocés pas a pas.
- **Personalització completa del mòbil**:
  - Mode **Grup** o **Individual (1-a-1)**.
  - Tema **Clar** o **Fosc**, estil **Android** o **iPhone (iOS)**, fons de xat (`Patró clàssic`, `Punts subtils`, `Llís`), bateria i hora inicial.
  - Avatars per emoji o foto personalitzada per participant i grup.
  - Format **Vertical 9:16** (Reels/TikTok) o **Ample**, amb o sense marc del telèfon.
- **Mode Enregistrament**: Amaga l'editor i mostra fons neutres o **Chroma Key** (verd `#00b140` / blau `#0047bb`), selector de marc, compte enrere `3-2-1` opcional i espera automàtica de 2 segons en prémer **Reproduir** perquè el HUD desaparegui completament abans que comencin els missatges.
- **Exportació i persistència**:
  - Desat automàtic a `localStorage`.
  - **Desfer / Refer** (`Ctrl/Cmd + Z` i `+ Shift`).
  - Exportar / Importar projectes `.json`.
  - Exportar **captura PNG** offline en alta resolució (2x) renderitzada amb Canvas.
  - Generar un **enllaç compartible** amb el guió comprimit al fragment de la URL (`#z...`), sense passar per cap servidor.
- **Multi-idioma**: Català (`CA`), Espanyol (`ES`) i Anglès (`EN`).

## Dreceres de teclat

| Tecla | Acció |
| --- | --- |
| `Espai` | Reproduir / Pausar |
| `R` | Reiniciar reproducció |
| `→` / `←` | Missatge següent / anterior |
| `F` | Entrar / Sortir del Mode Enregistrament |
| `Ctrl/⌘ + Z` | Desfer canvi (`+ Shift` per Refer) |
| `Esc` | Sortir del Mode Enregistrament |

## Sintaxi del Guió Ràpid

Una línia equival a un missatge:

```text
[sistema] Avui | 0.4s
Marta: Hola! *Demà* quedem? [reacció 👍] | 0.8s
Carles [respon a Marta]: Sí, perfecte! | 1.0s
Javi: [àudio 12s] | 1.2s
Laura: [imatge] Mira la foto | 1.0s
```

## Estructura del projecte

```text
.
├── index.html
├── manifest.webmanifest
├── LICENSE
├── README.md
├── README.ca.md
├── README.es.md
├── .nojekyll
├── .gitignore
├── .github/workflows/deploy.yml
├── assets/
│   ├── favicon.svg
│   ├── og-preview.png
│   └── og-preview.svg
├── css/
│   └── styles.css
└── js/
    ├── audio.js
    ├── canvasRenderer.js
    ├── chatRenderer.js
    ├── export.js
    ├── i18n.js
    ├── main.js
    ├── playback.js
    ├── scriptParser.js
    ├── state.js
    ├── templates.js
    └── ui.js
```

## Vista prèvia en local

Pots obrir [index.html](./index.html) **directament amb doble clic** a Brave, Chrome, Safari o Firefox (`file://`), ja que tots els scripts estan organitzats sense mòduls ES que bloquegin la càrrega local.

Opcionalment, si prefereixes provar-ho amb un servidor HTTP local (útil per provar el manifest PWA o rutes netes):

```bash
python3 -m http.server 8080
```

Després obre `http://localhost:8080` al navegador.

## Privacitat i funcionament 100% local

- Xerra Studio **no té backend, base de dades, analítica ni rastrejadors**.
- Tota la teva feina (guions, imatges carregades, idioma i ajustos) es processa i es desa únicament al teu navegador (`localStorage`).
- En compartir un enllaç (`#z...`), el guió es comprimeix al fragment de la URL (que no s'envia al servidor en les peticions HTTP) i les imatges locals s'ometen per mantenir una mida manejable.
- L'única petició externa opcional és la tipografia **Inter** des de Google Fonts (`referrerpolicy="no-referrer"`). Si no tens connexió o la bloqueges, l'aplicació continua funcionant al 100% amb les fonts del sistema.

## Llicència i atribucions de tercers

- **Codi de Xerra Studio**: Programari lliure sota llicència [MIT](./LICENSE) © 2026 Daniel Marcos.
- **Tipografia opcional**: [Inter](https://github.com/rsms/inter) (carregada opcionalment des de Google Fonts), llicenciada sota **SIL Open Font License 1.1**.
- **Icones d'interfície**: Icones SVG estàndard de línia i farciment inspirades en convencions obertes com [Heroicons](https://heroicons.com/) (MIT) i [Material Icons](https://fonts.google.com/icons) (Apache-2.0).

## Avís legal / Disclaimer

Xerra Studio és un projecte independent de programari lliure creat amb finalitats creatives, educatives i d'entreteniment.

**No està afiliat, associat, patrocinat ni avalat per WhatsApp LLC, Meta Platforms, Inc., Apple Inc., Google LLC ni ByteDance Ltd. / TikTok.** Totes les marques comercials pertanyen als seus respectius propietaris. Els usuaris són responsables de l'ús ètic i legal del contingut que creïn amb aquesta eina.
