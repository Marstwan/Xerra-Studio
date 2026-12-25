# Xerra Studio

[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![Live Demo](https://img.shields.io/badge/Demo-GitHub%20Pages-0f172a.svg)](https://marstwan.github.io/Xerra-Studio/)

[English](#english) · [Català](#català) · [Español](#español)

---

## English

Interactive, open-source simulator for animated chat and group conversations designed for creating videos, Reels, TikToks, and screenshots right in the browser. It is a **pure static web app (zero-build)** ready for **GitHub Pages**, with no backend or build dependencies.

**Live demo:** [https://marstwan.github.io/Xerra-Studio/](https://marstwan.github.io/Xerra-Studio/)

### Key Features

- **Visual Editor & Quick Script (Text)**: Create text messages, animated voice notes, attached images, system notices, quoted replies, and emoji reactions.
- **Rich Text Formatting**: Supports `*bold*`, `_italic_`, `~strikethrough~`, and `` `monospace` ``.
- **Realistic Playback**: *"typing..."* and *"recording audio..."* indicators, animated in-chat typing bubble, adjustable playback speed (`0.5x` to `2x`), interactive progress scrubber, and step-by-step navigation.
- **Full Phone Customization**:
  - **Group** or **Direct (1-on-1)** chat mode.
  - **Light** or **Dark** theme, **Android** or **iPhone (iOS)** style, chat wallpaper (`Classic pattern`, `Subtle Dots`, `Solid`), battery level, and start time.
  - Emoji avatars or custom photos per participant and group.
  - **Vertical 9:16** (Reels/TikTok) or **Wide** layout, with or without the phone bezel.
- **Recording Mode**: Hides the editor and displays neutral or **Chroma Key** backdrops (green `#00b140` / blue `#0047bb`), bezel toggle, optional `3-2-1` countdown, and an automatic 2-second lead-in after pressing **Play** so the HUD fades out completely before messages start.
- **Export & Persistence**:
  - Automatic saving in `localStorage`.
  - **Undo / Redo** (`Ctrl/Cmd + Z` and `+ Shift`).
  - Export / Import `.json` project files.
  - Offline high-resolution (2x) **PNG screenshot** export rendered via Canvas.
  - **Shareable link** with the script compressed in the URL hash fragment (`#z...`), without sending data to any server.
- **Multilingual**: Catalan (`CA`), Spanish (`ES`), and English (`EN`).

### Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `Space` | Play / Pause |
| `R` | Restart playback |
| `→` / `←` | Next / previous message |
| `F` | Enter / Exit Recording Mode |
| `Ctrl/⌘ + Z` | Undo change (`+ Shift` to Redo) |
| `Esc` | Exit Recording Mode |

### Quick Script Syntax

One line equals one message:

```text
[system] Today | 0.4s
Hannah: Hey! *Tomorrow* still works? [reaction 👍] | 0.8s
David [reply to Hannah]: Yes, perfect! | 1.0s
Sam: [audio 12s] | 1.2s
Laura: [image] Check out this photo | 1.0s
```

### Project Structure

```text
.
├── index.html
├── manifest.webmanifest
├── LICENSE
├── README.md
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

### Local Preview

You can open [index.html](./index.html) **directly by double-clicking it** in Brave, Chrome, Safari, or Firefox (`file://`), since all scripts are structured without ES modules that block local loading.

Optionally, run a local HTTP server (useful for testing the PWA manifest or clean URLs):

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

### Deploy on GitHub Pages

1. Push this repository to GitHub (branch `main`).
2. Under **Settings → Pages**:
   - Select **Source: GitHub Actions** (the `.github/workflows/deploy.yml` workflow automatically publishes the static files on every push to `main`).
   - Alternatively, choose **Deploy from a branch** → branch `main` and folder `/ (root)` (the `.nojekyll` file disables Jekyll processing).
3. All app asset paths use relative `./` URLs, so it works on both custom domains and `https://marstwan.github.io/Xerra-Studio/`.

### Privacy & 100% Local Operation

- Xerra Studio has **no backend, database, analytics, or trackers**.
- All scripts, uploaded images, language preferences, and settings are processed and stored locally in your browser (`localStorage`).
- When sharing a link (`#z...`), the script is compressed into the URL hash fragment (which is never sent to servers in HTTP requests) and local images are omitted to keep links compact.
- The only optional external request is the **Inter** font from Google Fonts (`referrerpolicy="no-referrer"`). If you are offline or block it, the app continues working 100% with system fonts.

### License & Third-Party Attributions

- **Xerra Studio source code**: Free software under the [MIT License](./LICENSE) © 2026 Daniel Marcos.
- **Optional typeface**: [Inter](https://github.com/rsms/inter) (optionally loaded from Google Fonts), licensed under the **SIL Open Font License 1.1**.
- **UI icons**: Standard line and filled SVG icons inspired by open conventions such as [Heroicons](https://heroicons.com/) (MIT) and [Material Icons](https://fonts.google.com/icons) (Apache-2.0).

### Legal Notice / Disclaimer

Xerra Studio is an independent open-source project created for creative, educational, and entertainment purposes.

**It is not affiliated with, associated with, sponsored by, or endorsed by WhatsApp LLC, Meta Platforms, Inc., Apple Inc., Google LLC, or ByteDance Ltd. / TikTok.** All trademarks belong to their respective owners. Users are responsible for the ethical and lawful use of any content created with this tool.

[↑ Back to top](#xerra-studio)

---

## Català

Simulador interactiu i lliure de xats i grups animats pensat per crear vídeos, Reels, TikToks i captures de pantalla directament des del navegador. És una **web estàtica pura (zero-build)** preparada per desplegar a **GitHub Pages**, sense servidor ni dependències de compilació.

**Demo en directe:** [https://marstwan.github.io/Xerra-Studio/](https://marstwan.github.io/Xerra-Studio/)

### Característiques principals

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

### Dreceres de teclat

| Tecla | Acció |
| --- | --- |
| `Espai` | Reproduir / Pausar |
| `R` | Reiniciar reproducció |
| `→` / `←` | Missatge següent / anterior |
| `F` | Entrar / Sortir del Mode Enregistrament |
| `Ctrl/⌘ + Z` | Desfer canvi (`+ Shift` per Refer) |
| `Esc` | Sortir del Mode Enregistrament |

### Sintaxi del Guió Ràpid

Una línia equival a un missatge:

```text
[sistema] Avui | 0.4s
Marta: Hola! *Demà* quedem? [reacció 👍] | 0.8s
Carles [respon a Marta]: Sí, perfecte! | 1.0s
Javi: [àudio 12s] | 1.2s
Laura: [imatge] Mira la foto | 1.0s
```

### Estructura del projecte

```text
.
├── index.html
├── manifest.webmanifest
├── LICENSE
├── README.md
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

### Vista prèvia en local

Pots obrir [index.html](./index.html) **directament amb doble clic** a Brave, Chrome, Safari o Firefox (`file://`), ja que tots els scripts estan organitzats sense mòduls ES que bloquegin la càrrega local.

Opcionalment, si prefereixes provar-ho amb un servidor HTTP local (útil per provar el manifest PWA o rutes netes):

```bash
python3 -m http.server 8080
```

Després obre `http://localhost:8080` al navegador.

### Publicar a GitHub Pages

1. Puja aquest repositori a GitHub (branca `main`).
2. A **Settings → Pages**:
   - Selecciona **Source: GitHub Actions** (el workflow `.github/workflows/deploy.yml` publicarà automàticament els fitxers estàtics en fer `push` a `main`).
   - Alternativament, pots triar **Deploy from a branch** → branca `main` i carpeta `/ (root)` (el fitxer `.nojekyll` evita el processat amb Jekyll).
3. Totes les rutes de l'aplicació fan servir `./` relatiu, de manera que funcionarà tant en dominis propis com a `https://marstwan.github.io/Xerra-Studio/`.

### Privacitat i funcionament 100% local

- Xerra Studio **no té backend, base de dades, analítica ni rastrejadors**.
- Tota la teva feina (guions, imatges carregades, idioma i ajustos) es processa i es desa únicament al teu navegador (`localStorage`).
- En compartir un enllaç (`#z...`), el guió es comprimeix al fragment de la URL (que no s'envia al servidor en les peticions HTTP) i les imatges locals s'ometen per mantenir una mida manejable.
- L'única petició externa opcional és la tipografia **Inter** des de Google Fonts (`referrerpolicy="no-referrer"`). Si no tens connexió o la bloqueges, l'aplicació continua funcionant al 100% amb les fonts del sistema.

### Llicència i atribucions de tercers

- **Codi de Xerra Studio**: Programari lliure sota llicència [MIT](./LICENSE) © 2026 Daniel Marcos.
- **Tipografia opcional**: [Inter](https://github.com/rsms/inter) (carregada opcionalment des de Google Fonts), llicenciada sota **SIL Open Font License 1.1**.
- **Icones d'interfície**: Icones SVG estàndard de línia i farciment inspirades en convencions obertes com [Heroicons](https://heroicons.com/) (MIT) i [Material Icons](https://fonts.google.com/icons) (Apache-2.0).

### Avís legal / Disclaimer

Xerra Studio és un projecte independent de programari lliure creat amb finalitats creatives, educatives i d'entreteniment.

**No està afiliat, associat, patrocinat ni avalat per WhatsApp LLC, Meta Platforms, Inc., Apple Inc., Google LLC ni ByteDance Ltd. / TikTok.** Totes les marques comercials pertanyen als seus respectius propietaris. Els usuaris són responsables de l'ús ètic i legal del contingut que creïn amb aquesta eina.

[↑ Tornar a dalt](#xerra-studio)

---

## Español

Simulador interactivo y libre de chats y grupos animados pensado para crear vídeos, Reels, TikToks y capturas de pantalla directamente desde el navegador. Es una **web estática pura (zero-build)** lista para desplegar en **GitHub Pages**, sin servidor ni dependencias de compilación.

**Demo en vivo:** [https://marstwan.github.io/Xerra-Studio/](https://marstwan.github.io/Xerra-Studio/)

### Características principales

- **Editor Visual y Guion Rápido (Texto)**: Crea mensajes de texto, notas de voz animadas, imágenes adjuntas, avisos de sistema, citas/respuestas y reacciones con emojis.
- **Formato de texto enriquecido**: Soporta `*negrita*`, `_cursiva_`, `~tachado~` y `` `monoespacio` ``.
- **Reproducción realista**: Indicadores de *"escribiendo..."* y *"grabando audio..."*, burbuja animada de escritura en el chat, velocidad ajustable (`0.5x` a `2x`), barra de progreso interactiva y avance/retroceso paso a paso.
- **Personalización completa del móvil**:
  - Modo **Grupo** o **Individual (1-a-1)**.
  - Tema **Claro** u **Oscuro**, estilo **Android** o **iPhone (iOS)**, fondo de chat (`Patrón clásico`, `Puntos sutiles`, `Liso`), batería y hora inicial.
  - Avatares por emoji o foto personalizada por participante y grupo.
  - Formato **Vertical 9:16** (Reels/TikTok) o **Ancho**, con o sin marco del teléfono.
- **Modo Grabación**: Oculta el editor y muestra fondos neutros o **Chroma Key** (verde `#00b140` / azul `#0047bb`), toggle de marco, cuenta atrás `3-2-1` opcional y espera automática de 2 segundos al pulsar **Reproducir** para que el HUD desaparezca por completo antes de empezar los mensajes.
- **Exportación y persistencia**:
  - Guardado automático en `localStorage`.
  - **Deshacer / Rehacer** (`Ctrl/Cmd + Z` y `+ Shift`).
  - Exportar / Importar proyectos `.json`.
  - Exportar **captura PNG** offline en alta resolución (2x) renderizada con Canvas.
  - Generar **enlace compartible** con el guion comprimido en el fragmento de la URL (`#z...`), sin pasar por ningún servidor.
- **Multi-idioma**: Catalán (`CA`), Español (`ES`) e Inglés (`EN`).

### Atajos de teclado

| Tecla | Acción |
| --- | --- |
| `Espacio` | Reproducir / Pausar |
| `R` | Reiniciar reproducción |
| `→` / `←` | Mensaje siguiente / anterior |
| `F` | Entrar / Salir del Modo Grabación |
| `Ctrl/⌘ + Z` | Deshacer cambio (`+ Shift` para Rehacer) |
| `Esc` | Salir del Modo Grabación |

### Sintaxis del Guion Rápido

Una línea equivale a un mensaje (para reacciones, usa `[reacció 👍]` o `[react 👍]`):

```text
[sistema] Hoy | 0.4s
Marta: Hola! *Mañana* quedamos? [reacció 👍] | 0.8s
Carles [responde a Marta]: Sí, perfecto! | 1.0s
Javi: [audio 12s] | 1.2s
Laura: [imagen] Mira la foto | 1.0s
```

### Estructura del proyecto

```text
.
├── index.html
├── manifest.webmanifest
├── LICENSE
├── README.md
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

### Vista previa en local

Puedes abrir [index.html](./index.html) **directamente con doble clic** en Brave, Chrome, Safari o Firefox (`file://`), ya que todos los scripts están organizados sin módulos ES que bloqueen la carga local.

Opcionalmente, si prefieres probarlo con un servidor HTTP local (útil para probar el manifiesto PWA o rutas limpias):

```bash
python3 -m http.server 8080
```

Luego abre `http://localhost:8080` en tu navegador.

### Publicar en GitHub Pages

1. Sube este repositorio a GitHub (rama `main`).
2. En **Settings → Pages**:
   - Selecciona **Source: GitHub Actions** (el workflow `.github/workflows/deploy.yml` publicará automáticamente los archivos estáticos al hacer `push` a `main`).
   - Alternativamente, puedes elegir **Deploy from a branch** → rama `main` y carpeta `/ (root)` (el archivo `.nojekyll` evita el procesado con Jekyll).
3. Todas las rutas de la aplicación usan `./` relativo, por lo que funcionará tanto en dominios propios como en `https://marstwan.github.io/Xerra-Studio/`.

### Privacidad y funcionamiento 100% local

- Xerra Studio **no tiene backend, base de datos, analítica ni rastreadores**.
- Todo tu trabajo (guiones, imágenes cargadas, idioma y ajustes) se procesa y almacena únicamente en tu navegador (`localStorage`).
- Al compartir un enlace (`#z...`), el guion se comprime en el fragmento de la URL (que no se envía al servidor en las peticiones HTTP) y las imágenes locales se omiten para mantener un tamaño manejable.
- La única petición externa opcional es la tipografía **Inter** desde Google Fonts (`referrerpolicy="no-referrer"`). Si no hay conexión o la bloqueas, la aplicación sigue funcionando al 100% con las fuentes del sistema.

### Licencia y atribuciones de terceros

- **Código de Xerra Studio**: Software libre bajo licencia [MIT](./LICENSE) © 2026 Daniel Marcos.
- **Tipografía opcional**: [Inter](https://github.com/rsms/inter) (cargada opcionalmente desde Google Fonts), licenciada bajo **SIL Open Font License 1.1**.
- **Iconos de interfaz**: Iconos SVG estándar de línea y relleno inspirados en convenciones abiertas como [Heroicons](https://heroicons.com/) (MIT) y [Material Icons](https://fonts.google.com/icons) (Apache-2.0).

### Aviso legal / Disclaimer

Xerra Studio es un proyecto independiente de software libre creado con fines creativos, educativos y de entretenimiento.

**No está afiliado, asociado, patrocinado ni avalado por WhatsApp LLC, Meta Platforms, Inc., Apple Inc., Google LLC ni ByteDance Ltd. / TikTok.** Todas las marcas comerciales pertenecen a sus respectivos propietarios. Los usuarios son responsables del uso ético y legal del contenido que creen con esta herramienta.

[↑ Volver arriba](#xerra-studio)
