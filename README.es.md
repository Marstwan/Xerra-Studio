# Xerra Studio

[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![Live Demo](https://img.shields.io/badge/Demo-GitHub%20Pages-0f172a.svg)](https://marstwan.github.io/Xerra-Studio/)

[English](./README.md) · [Català](./README.ca.md) · **Español**

Simulador interactivo y libre de chats y grupos animados pensado para crear vídeos, Reels, TikToks y capturas de pantalla directamente desde el navegador. Es una **web estática pura (zero-build)**, sin servidor ni dependencias de compilación.

**Demo en vivo:** [https://marstwan.github.io/Xerra-Studio/](https://marstwan.github.io/Xerra-Studio/)

![Xerra Studio](./assets/og-preview.png)

## Características principales

- **Inicio en blanco y plantillas**: Arranca por defecto con un proyecto en blanco o elige una plantilla de inicio (Proyecto en blanco, Madres y Padres 3º B, Cena del Viernes y Chat 1-a-1).
- **Editor Visual y Guion Rápido (Texto)**: Crea mensajes de texto, notas de voz animadas, imágenes adjuntas, avisos de sistema, citas/respuestas y reacciones con emojis.
- **Formato de texto enriquecido**: Soporta `*negrita*`, `_cursiva_`, `~tachado~` y `` `monoespacio` ``.
- **Reproducción realista**: Indicadores de *"escribiendo..."* y *"grabando audio..."*, burbuja animada de escritura en el chat, velocidad ajustable (`0.5x` a `2x`), barra de progreso interactiva y avance/retroceso paso a paso.
- **Personalización completa del móvil**:
  - Modo **Grupo** o **Individual (1-a-1)**.
  - Tema **Claro** u **Oscuro**, estilo **Android** o **iPhone (iOS)**, fondo de chat (`Patrón clásico`, `Puntos sutiles`, `Liso`), batería y hora inicial.
  - Avatares por emoji o foto personalizada por participante y grupo.
  - Formato **Vertical 9:16** (Reels/TikTok) o **Ancho**, con o sin marco del teléfono.
- **Modo Grabación**: Oculta el editor y muestra fondos neutros o **Chroma Key** (verde `#00b140` / azul `#0047bb`), toggle de marco, cuenta atrás `3-2-1` opcional o espera automática de 2 segundos cuando está desactivada para que el HUD desaparezca por completo antes de empezar los mensajes.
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
Marta: ¡Hola! *Mañana* ¿quedamos? [reacción 👍] | 0.8s
Carles [responde a Marta]: ¡Sí, perfecto! | 1.0s
Javi: [audio 12s] | 1.2s
Laura: [imagen] Mira la foto | 1.0s
```

## Privacidad y funcionamiento 100% local

- Xerra Studio **no tiene backend, base de datos, analítica ni rastreadores**.
- Todo tu trabajo (guiones, imágenes cargadas, idioma y ajustes) se procesa y almacena únicamente en tu navegador (`localStorage`).
- Al compartir un enlace (`#z...`), el guion se comprime en el fragmento de la URL (que no se envía al servidor en las peticiones HTTP) y las imágenes locales se omiten para mantener un tamaño manejable.
- La única petición externa es la tipografía **Inter** cargada desde Google Fonts (`referrerpolicy="no-referrer"`). Si no hay conexión o la bloqueas, la aplicación usa automáticamente las fuentes del sistema y sigue funcionando al 100%.

## Licencia y atribuciones de terceros

- **Código de Xerra Studio**: Software libre bajo licencia [MIT](./LICENSE) © 2026 Daniel Marcos.
- **Tipografía**: [Inter](https://github.com/rsms/inter) (cargada desde Google Fonts con *fallback* automático a fuentes del sistema), licenciada bajo **SIL Open Font License 1.1**.
- **Iconos de interfaz**: Iconos SVG estándar de línea y relleno inspirados en convenciones abiertas como [Heroicons](https://heroicons.com/) (MIT) y [Material Icons](https://fonts.google.com/icons) (Apache-2.0).

## Aviso legal / Disclaimer

Xerra Studio es un proyecto independiente de software libre creado con fines creativos, educativos y de entretenimiento.

**No está afiliado, asociado, patrocinado ni avalado por WhatsApp LLC, Meta Platforms, Inc., Apple Inc., Google LLC ni ByteDance Ltd. / TikTok.** Todas las marcas comerciales pertenecen a sus respectivos propietarios. Los usuarios son responsables del uso ético y legal del contenido que creen con esta herramienta.
