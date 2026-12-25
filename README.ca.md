# Xerra Studio

[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![Live Demo](https://img.shields.io/badge/Demo-GitHub%20Pages-0f172a.svg)](https://marstwan.github.io/Xerra-Studio/)

[English](./README.md) · **Català** · [Español](./README.es.md)

Simulador interactiu i lliure de xats i grups animats pensat per crear vídeos, Reels, TikToks i captures de pantalla directament des del navegador. És una **web estàtica pura (zero-build)**, sense servidor ni dependències de compilació.

**Demo en directe:** [https://marstwan.github.io/Xerra-Studio/](https://marstwan.github.io/Xerra-Studio/)

![Xerra Studio](./assets/og-preview.png)

## Característiques principals

- **Inici en blanc i plantilles**: Comença per defecte amb un projecte en blanc o carrega una plantilla d'inici (Projecte en blanc, Mares i Pares 3r B, Sopar de Divendres i Xat 1-a-1).
- **Editor Visual i Guió Ràpid (Text)**: Crea missatges de text, notes de veu animades, imatges adjuntes, avisos de sistema, cites/respostes i reaccions amb emojis.
- **Format de text enriquit**: Admet `*negreta*`, `_cursiva_`, `~ratllat~` i `` `monoespai` ``.
- **Reproducció realista**: Indicadors d'*"escrivint..."* i *"gravant un àudio..."*, bombolla animada d'escriptura al xat, velocitat ajustable (`0.5x` a `2x`), barra de progrés interactiva i avanç/retrocés pas a pas.
- **Personalització completa del mòbil**:
  - Mode **Grup** o **Individual (1-a-1)**.
  - Tema **Clar** o **Fosc**, estil **Android** o **iPhone (iOS)**, fons de xat (`Patró clàssic`, `Punts subtils`, `Llís`), bateria i hora inicial.
  - Avatars per emoji o foto personalitzada per participant i grup.
  - Format **Vertical 9:16** (Reels/TikTok) o **Ample**, amb o sense marc del telèfon.
- **Mode Enregistrament**: Amaga l'editor i mostra fons neutres o **Chroma Key** (verd `#00b140` / blau `#0047bb`), selector de marc, compte enrere `3-2-1` opcional o espera automàtica de 2 segons quan està desactivat perquè el HUD desaparegui completament abans que comencin els missatges.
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

## Privacitat i funcionament 100% local

- Xerra Studio **no té backend, base de dades, analítica ni rastrejadors**.
- Tota la teva feina (guions, imatges carregades, idioma i ajustos) es processa i es desa únicament al teu navegador (`localStorage`).
- En compartir un enllaç (`#z...`), el guió es comprimeix al fragment de la URL (que no s'envia al servidor en les peticions HTTP) i les imatges locals s'ometen per mantenir una mida manejable.
- L'única petició externa és la tipografia **Inter** carregada des de Google Fonts (`referrerpolicy="no-referrer"`). Si no tens connexió o la bloqueges, l'aplicació fa servir automàticament les fonts del sistema i continua funcionant al 100%.

## Llicència i atribucions de tercers

- **Codi de Xerra Studio**: Programari lliure sota llicència [MIT](./LICENSE) © 2026 Daniel Marcos.
- **Tipografia**: [Inter](https://github.com/rsms/inter) (carregada des de Google Fonts amb *fallback* automàtic a fonts del sistema), llicenciada sota **SIL Open Font License 1.1**.
- **Icones d'interfície**: Icones SVG estàndard de línia i farciment inspirades en convencions obertes com [Heroicons](https://heroicons.com/) (MIT) i [Material Icons](https://fonts.google.com/icons) (Apache-2.0).

## Avís legal / Disclaimer

Xerra Studio és un projecte independent de programari lliure creat amb finalitats creatives, educatives i d'entreteniment.

**No està afiliat, associat, patrocinat ni avalat per WhatsApp LLC, Meta Platforms, Inc., Apple Inc., Google LLC ni ByteDance Ltd. / TikTok.** Totes les marques comercials pertanyen als seus respectius propietaris. Els usuaris són responsables de l'ús ètic i legal del contingut que creïn amb aquesta eina.
