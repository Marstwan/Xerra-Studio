# Xerra Studio

[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![Live Demo](https://img.shields.io/badge/Demo-GitHub%20Pages-0f172a.svg)](https://marstwan.github.io/Xerra-Studio/)

**English** · [Català](./README.ca.md) · [Español](./README.es.md)

Interactive, open-source simulator for animated chat and group conversations designed for creating videos, Reels, TikToks, and screenshots right in the browser. It is a **pure static web app (zero-build)** with no backend or build dependencies.

**Live demo:** [https://marstwan.github.io/Xerra-Studio/](https://marstwan.github.io/Xerra-Studio/)

![Xerra Studio](./assets/og-preview.png)

## Key Features

- **Blank Start & Starter Templates**: Starts with a clean blank project by default, or jump in with built-in templates (Blank Project, School Parents Group, Friday Dinner, and Direct 1-on-1).
- **Visual Editor & Quick Script (Text)**: Create text messages, animated voice notes, attached images, system notices, quoted replies, and emoji reactions.
- **Rich Text Formatting**: Supports `*bold*`, `_italic_`, `~strikethrough~`, and `` `monospace` ``.
- **Realistic Playback**: *"typing..."* and *"recording audio..."* indicators, animated in-chat typing bubble, adjustable playback speed (`0.5x` to `2x`), interactive progress scrubber, and step-by-step navigation.
- **Full Phone Customization**:
  - **Group** or **Direct (1-on-1)** chat mode.
  - **Light** or **Dark** theme, **Android** or **iPhone (iOS)** style, chat wallpaper (`Classic pattern`, `Subtle Dots`, `Solid`), battery level, and start time.
  - Emoji avatars or custom photos per participant and group.
  - **Vertical 9:16** (Reels/TikTok) or **Wide** layout, with or without the phone bezel.
- **Recording Mode**: Hides the editor and displays neutral or **Chroma Key** backdrops (green `#00b140` / blue `#0047bb`), bezel toggle, optional `3-2-1` countdown, or an automatic 2-second lead-in when the countdown is off so the HUD fades out completely before messages start.
- **Export & Persistence**:
  - Automatic saving in `localStorage`.
  - **Undo / Redo** (`Ctrl/Cmd + Z` and `+ Shift`).
  - Export / Import `.json` project files.
  - Offline high-resolution (2x) **PNG screenshot** export rendered via Canvas.
  - **Shareable link** with the script compressed in the URL hash fragment (`#z...`), without sending data to any server.
- **Multilingual**: Catalan (`CA`), Spanish (`ES`), and English (`EN`).

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `Space` | Play / Pause |
| `R` | Restart playback |
| `→` / `←` | Next / previous message |
| `F` | Enter / Exit Recording Mode |
| `Ctrl/⌘ + Z` | Undo change (`+ Shift` to Redo) |
| `Esc` | Exit Recording Mode |

## Quick Script Syntax

One line equals one message:

```text
[system] Today | 0.4s
Hannah: Hey! *Tomorrow* still works? [reaction 👍] | 0.8s
David [reply to Hannah]: Yes, perfect! | 1.0s
Sam: [audio 12s] | 1.2s
Laura: [image] Check out this photo | 1.0s
```

## Privacy & 100% Local Operation

- Xerra Studio has **no backend, database, analytics, or trackers**.
- All scripts, uploaded images, language preferences, and settings are processed and stored locally in your browser (`localStorage`).
- When sharing a link (`#z...`), the script is compressed into the URL hash fragment (which is never sent to servers in HTTP requests) and local images are omitted to keep links compact.
- The only external request is the **Inter** font loaded from Google Fonts (`referrerpolicy="no-referrer"`). If you are offline or block it, the app falls back automatically to system fonts and remains 100% functional.

## License & Third-Party Attributions

- **Xerra Studio source code**: Free software under the [MIT License](./LICENSE) © 2026 Daniel Marcos.
- **Typeface**: [Inter](https://github.com/rsms/inter) (loaded from Google Fonts with automatic system-font fallback), licensed under the **SIL Open Font License 1.1**.
- **UI icons**: Standard line and filled SVG icons inspired by open conventions such as [Heroicons](https://heroicons.com/) (MIT) and [Material Icons](https://fonts.google.com/icons) (Apache-2.0).

## Legal Notice / Disclaimer

Xerra Studio is an independent open-source project created for creative, educational, and entertainment purposes.

**It is not affiliated with, associated with, sponsored by, or endorsed by WhatsApp LLC, Meta Platforms, Inc., Apple Inc., Google LLC, or ByteDance Ltd. / TikTok.** All trademarks belong to their respective owners. Users are responsible for the ethical and lawful use of any content created with this tool.
