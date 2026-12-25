# Xerra Studio

[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![Live Demo](https://img.shields.io/badge/Demo-GitHub%20Pages-0f172a.svg)](https://marstwan.github.io/Xerra-Studio/)

Simulador interactivo y libre de chats y grupos animados pensado para crear vídeos, Reels, TikToks y capturas de pantalla directamente desde el navegador. Es una **web estática pura (zero-build)** lista para desplegar en **GitHub Pages**, sin servidor ni dependencias de compilación.

**Demo en vivo:** [https://marstwan.github.io/Xerra-Studio/](https://marstwan.github.io/Xerra-Studio/)

## Características principales

- **Editor Visual y Guion Rápido (Texto)**: Crea mensajes de texto, notas de voz animadas, imágenes adjuntas, avisos de sistema, citas/respuestas y reacciones con emojis.
- **Formato de texto enriquecido**: Soporta `*negrita*`, `_cursiva_`, `~tachado~` y `` `monoespacio` ``.
- **Reproducción realista**: Indicadores de *"escribiendo..."* y *"grabando audio..."*, burbuja animada de escritura en el chat, velocidad ajustable (`0.5x` a `2x`), barra de progreso interactiva y avance/retroceso paso a paso.
- **Personalización completa del móvil**:
  - Modo **Grupo** o **Individual (1-a-1)**.
  - Tema **Claro** u **Oscuro**, estilo **Android** o **iPhone (iOS)**, fondo de chat (`Patrón clásico`, `Puntos`, `Liso`), batería y hora inicial.
  - Avatares por emoji o foto personalizada por participante y grupo.
  - Formato **Vertical 9:16** (Reels/TikTok) o **Ancho**, con o sin marco del teléfono.
- **Modo Grabación**: Oculta el editor y muestra fondos neutros o **Chroma Key** (verde `#00b140` / azul `#0047bb`), toggle de marco, cuenta atrás `3-2-1` opcional y espera automática de 2 segundos al pulsar **Play** para que el HUD desaparezca por completo antes de empezar los mensajes.
- **Exportación y persistencia**:
  - Guardado automático en `localStorage`.
  - **Deshacer / Rehacer** (`Ctrl/Cmd + Z` y `+ Shift`).
  - Exportar / Importar proyectos `.json`.
  - Exportar **captura PNG** offline en alta resolución (2x) renderizada con Canvas.
  - Generar **enlace compartible** con el guion comprimido en el fragmento de la URL (`#z...`), sin pasar por ningún servidor.
- **Multi-idioma**: Catalán (`CA`), Español (`ES`) e Inglés (`EN`).

## Atajos de teclado

| Tecla | Acción |
| --- | --- |
| `Espacio` | Reproducir / Pausar |
| `R` | Reiniciar reproducción |
| `→` / `←` | Mensaje siguiente / anterior |
| `F` | Entrar / Salir del Modo Grabación |
| `Ctrl/⌘ + Z` | Deshacer cambio (`+ Shift` para Rehacer) |
| `Esc` | Salir del Modo Grabación |

## Sintaxis del Guion Rápido

Una línea equivale a un mensaje:

```text
[sistema] Hoy | 0.4s
Marta: Hola! *Mañana* quedamos? [reacció 👍] | 0.8s
Carles [respon a Marta]: Sí, perfecto! | 1.0s
Javi: [àudio 12s] | 1.2s
Laura: [imatge] Mira la foto | 1.0s
```

## Estructura del proyecto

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

## Vista previa en local

Puedes abrir [index.html](./index.html) **directamente con doble clic** en Brave, Chrome, Safari o Firefox (`file://`), ya que todos los scripts están organizados sin módulos ES que bloqueen la carga local.

Opcionalmente, si prefieres probarlo con un servidor HTTP local (útil para probar el manifiesto PWA o rutas limpias):

```bash
python3 -m http.server 8080
```

Luego abre `http://localhost:8080` en tu navegador.

## Publicar en GitHub Pages

1. Sube este repositorio a GitHub (rama `main`).
2. En **Settings → Pages**:
   - Selecciona **Source: GitHub Actions** (el workflow `.github/workflows/deploy.yml` publicará automáticamente los archivos estáticos al hacer `push` a `main`).
   - Alternativamente, puedes elegir **Deploy from a branch** → rama `main` y carpeta `/ (root)` (el archivo `.nojekyll` evita el procesado con Jekyll).
3. Todas las rutas de la aplicación usan `./` relativo, por lo que funcionará tanto en dominios propios como en `https://marstwan.github.io/Xerra-Studio/`.

## Privacidad y funcionamiento 100% local

- Xerra Studio **no tiene backend, base de datos, analítica ni rastreadores**.
- Todo tu trabajo (guiones, imágenes cargadas, idioma y ajustes) se procesa y almacena únicamente en tu navegador (`localStorage`).
- Al compartir un enlace (`#z...`), el guion se comprime en el fragmento de la URL (que no se envía al servidor en las peticiones HTTP) y las imágenes locales se omiten para mantener un tamaño manejable.
- La única petición externa opcional es la tipografía **Inter** desde Google Fonts (`referrerpolicy="no-referrer"`). Si no hay conexión o la bloqueas, la aplicación sigue funcionando al 100% con las fuentes del sistema.

## Licencia y atribuciones de terceros

- **Código de Xerra Studio**: Software libre bajo licencia [MIT](./LICENSE) © 2026 Daniel Marcos.
- **Tipografía opcional**: [Inter](https://github.com/rsms/inter) (cargada opcionalmente desde Google Fonts), licenciada bajo **SIL Open Font License 1.1**.
- **Iconos de interfaz**: Iconos SVG estándar de línea y relleno inspirados en convenciones abiertas como [Heroicons](https://heroicons.com/) (MIT) y [Material Icons](https://fonts.google.com/icons) (Apache-2.0).

## Aviso legal / Disclaimer

Xerra Studio es un proyecto independiente de software libre creado con fines creativos, educativos y de entretenimiento.

**No está afiliado, asociado, patrocinado ni avalado por WhatsApp LLC, Meta Platforms, Inc., Apple Inc., Google LLC ni ByteDance Ltd. / TikTok.** Todas las marcas comerciales pertenecen a sus respectivos propietarios. Los usuarios son responsables del uso ético y legal del contenido que creen con esta herramienta.
