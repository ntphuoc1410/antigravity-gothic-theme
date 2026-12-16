<div align="center">

# Antigravity Gothic Theme

**Custom theme & live wallpaper studio for Antigravity — HD 9-slice creature frames, synced color tinting, Gothic Chibi squad & AI pixel walkers over Zero-Live-Blur CDP.**

[![GitHub Stars](https://img.shields.io/github/stars/ntphuoc1410/antigravity-gothic-theme?style=for-the-badge&logo=github&color=fbbf24)](https://github.com/ntphuoc1410/antigravity-gothic-theme/stargazers)
[![License: MIT](https://img.shields.io/badge/License-MIT-38bdf8?style=for-the-badge)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A522_(Zero_Deps)-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](#quick-start)
[![Platform](https://img.shields.io/badge/OS-Win_%7C_macOS_%7C_Linux-6366f1?style=for-the-badge)](#quick-start)

[**Frames & Tinting**](#hd-9-slice-creature-frames) · [**Gothic Chibi Squad**](#gothic-chibi-squad--anime-companions) · [**AI Terrain & Walkers**](#ai-terrain-frames--pre-wake-pixel-walkers) · [**Presets**](#preset-showcase) · [**Quick Start**](#quick-start) · [**Full Docs**](./docs/FEATURES.md)

</div>

---

## Studio & Synced Frames Preview

Built directly into Antigravity's native `<dialog>` Studio (**`Ctrl + Alt + T`** / **`Cmd + Option + T`**) with live **EN | VI** switching, two-way border/tint synchronization, and zero live `backdrop-filter` blur:

<p align="center">
  <img src="./docs/screenshots/studio-frames-showcase.png" width="840" alt="Antigravity Gothic Theme Studio — Synced User Frames & Color Controls" />
</p>

---

## HD 9-Slice Creature Frames

Custom user message frames (`engine/frames.js`) with clean mitered 9-slice borders (`assets/frames/*/border9.webp`), HD corner crests, optional right-corner mini pets, and **bidirectional color synchronization** between **Frame Border Color** (`userFrameColor`) and **Creature & Frame Tint** (`dragonTint` / `dragonHue`):

<table>
  <tr>
    <td width="25%" align="center"><img src="./assets/frames/dragon/head.webp" width="96" alt="Azure Dragon Crest" /></td>
    <td width="25%" align="center"><img src="./assets/frames/owl/head.webp" width="96" alt="Gothic Snow Owl Crest" /></td>
    <td width="25%" align="center"><img src="./assets/frames/cat/head.webp" width="96" alt="Moonlit Black Cat Crest" /></td>
    <td width="25%" align="center"><img src="./assets/frames/infernal/head.webp" width="96" alt="Infernal Forge Crest" /></td>
  </tr>
  <tr>
    <td align="center"><b>Dragon Lord</b> (<code>dragon</code>)<br/><sub>Synced color presets &amp; hue slider</sub></td>
    <td align="center"><b>Citadel Owl</b> (<code>owl</code>)<br/><sub>Calibrated multi-hue tint sync</sub></td>
    <td align="center"><b>Moonlit Cat</b> (<code>cat</code>)<br/><sub>Calibrated multi-hue tint sync</sub></td>
    <td align="center"><b>Infernal Forge</b> (<code>infernal</code>)<br/><sub>Molten iron crest &amp; imp mini-pet</sub></td>
  </tr>
</table>

Also includes **Celestial Jade Sword** (`xianxia`), **Gothic Crescent** (`gothic`), **Dual Neon Glass** (`cyber`), and **Follow Active Theme** (`theme`). Switching across `dragon`, `owl`, and `cat` keeps your active synced color and border glow intact.

---

## Gothic Chibi Squad & Anime Companions

Patrol the composer bar (or drag each pet anywhere in Free Corner mode) with multi-pet squads (`companionSquad` up to 4 units simultaneously) and state-driven sprites (**`idle`**, **`working`**, **`done`**, and **`sleeping`** — click a sleeping pet to wake it up!):

<table>
  <tr>
    <td width="25%" align="center">
      <img src="./assets/companions/gothic_dragon/idle.webp" width="84" alt="Gothic Dragon Idle" />
      <img src="./assets/companions/gothic_dragon/sleeping.webp" width="84" alt="Gothic Dragon Sleeping" />
    </td>
    <td width="25%" align="center">
      <img src="./assets/companions/gothic_owl/idle.webp" width="84" alt="Gothic Owl Idle" />
      <img src="./assets/companions/gothic_owl/sleeping.webp" width="84" alt="Gothic Owl Sleeping" />
    </td>
    <td width="25%" align="center">
      <img src="./assets/companions/gothic_tiger/idle.webp" width="84" alt="Gothic Tiger Idle" />
      <img src="./assets/companions/gothic_tiger/sleeping.webp" width="84" alt="Gothic Tiger Sleeping" />
    </td>
    <td width="25%" align="center">
      <img src="./assets/companions/gothic_imp/idle.webp" width="84" alt="Gothic Imp Idle" />
      <img src="./assets/companions/gothic_imp/sleeping.webp" width="84" alt="Gothic Imp Sleeping" />
    </td>
  </tr>
  <tr>
    <td align="center"><b>Gothic Dragon</b> (<code>gothic_dragon</code>)</td>
    <td align="center"><b>Snowy Owl</b> (<code>gothic_owl</code>)</td>
    <td align="center"><b>Twilight Tiger</b> (<code>gothic_tiger</code>)</td>
    <td align="center"><b>Crimson Imp</b> (<code>gothic_imp</code>)</td>
  </tr>
</table>

Plus the 3 original illustrated **Anime Chibi** packs & Cel-Shaded SVG Character Builder:

<table>
  <tr>
    <td width="33%" align="center"><img src="./assets/companions/lumina_chibi/idle.webp" width="96" alt="Lumina — Starlight Mage Chibi" /></td>
    <td width="33%" align="center"><img src="./assets/companions/kitsune_miko/idle.webp" width="96" alt="Sakura Kitsune — Shrine Fox Chibi" /></td>
    <td width="33%" align="center"><img src="./assets/companions/astral_neko/idle.webp" width="96" alt="Kuro-Neko — Cyber Cat Chibi" /></td>
  </tr>
  <tr>
    <td align="center"><b>Lumina</b> (<code>lumina_chibi</code>)</td>
    <td align="center"><b>Sakura Kitsune</b> (<code>kitsune_miko</code>)</td>
    <td align="center"><b>Kuro-Neko</b> (<code>astral_neko</code>)</td>
  </tr>
</table>

---

## AI Terrain Frames & Pre-Wake Pixel Walkers

- **7 Custom Terrain Ledges** (shared across AI response cards and the input composer): `hogwarts_cobble`, `forbidden_forest`, `gothic_graveyard`, `hogwarts_express`, `mini_battlefield`, `pixel_meadow`, and `xianxia_clouds`, plus classic arcane borders (`gothic_arch`, `celestial_jade`, `arcane_rune`, `gilded_scroll`, `clean`).
- **Pre-Wake Pixel Walkers:** 1–5 animated retro/gothic pixel sprites patrolling AI response cards (`mixed_party`, `retro_arcade`, `gothic_pixel`), observed against the real scrollable chat container with a **`1400px` vertical pre-wake margin** so walkers are already moving smoothly before fast scrolling brings them into view, while far-offscreen cards pause automatically.

---

## Preset Showcase

7 built-in Dark & Light presets ready out of the box (`themes/themes.json`):

| Preset | Mode | Style |
| :--- | :---: | :--- |
| **Midnight Gothic** | Dark | Obsidian Cathedral Violet + Arcane Indigo L-Glass |
| **Moonlit Lakeside** | Dark | Twilight Azure Mountain Lake + Deep Sapphire Glass |
| **WLOP Cosmic** | Dark | 2K Starlight Wallpaper + Custom SVG Ornaments |
| **Midnight Obsidian** | Dark | Zero-Image Pure CSS Deep Slate/Violet Gradient |
| **Porcelain Daylight** | Light | Crisp Alabaster & Sky Frosted Glass (`isLight: true`) |
| **Tokyo Neon** | Dark | Cyberpunk Deep Indigo with Cyan & Magenta Filigree |
| **Matcha Zen** | Light | Warm Paper & Kyoto Sage Low-Glare Reading Glass (`isLight: true`) |

<table>
  <tr>
    <td width="50%"><img src="./docs/screenshots/preset-wlop-cosmic.png" alt="WLOP Cosmic Preset Preview" /></td>
    <td width="50%"><img src="./docs/screenshots/preset-midnight-obsidian.png" alt="Midnight Obsidian Preset Preview" /></td>
  </tr>
  <tr>
    <td align="center"><b>WLOP Cosmic</b> — 2K Wallpaper + SVG Ornaments</td>
    <td align="center"><b>Midnight Obsidian</b> — Zero-Image CSS Gradient</td>
  </tr>
</table>

---

## Architecture

```mermaid
flowchart LR
    Input["themes.json + 8 engine/*.js"] --> Build["scripts/build_payload.mjs (Pure Node 22)"]
    Build --> Payload["dist/theme_payload.js (Single IIFE)"]
    Payload --> Daemon["daemon/theme_daemon.js (CDP + 127.0.0.1 Media)"]
    Daemon --> Engine["Antigravity Renderer (Zero Live Blur · Frames · Studio · FX · Squad)"]
```

---

## Key Highlights

- **Zero Live Blur (60fps):** Pre-baked offscreen canvas glass eliminates Electron scroll jank from CSS `backdrop-filter`.
- **Zero-Tradeoff Performance:** In-RAM state caching (`cachedState`), CSS diff-guard (`lastAppliedCss`), DOM mutation filtering, shared pointer drag handlers, idle `patrolRaf` hibernation, hot-reload `__AGY_*_DESTROY__` guards across modules, and `1400px` container-scoped walker pre-wake.
- **Pure Node.js ≥ 22 Pipeline:** Zero `npm install`, zero Python required — bundles all 8 modular `engine/*.js` files cleanly.
- **3-Tab Native `<dialog>` Studio (`Ctrl+Alt+T`):** Live EN/VI UI for presets, custom frames & color sync, WCAG ≥ 4.5:1 Auto-Match Colors, custom video wallpapers, and `.agytheme.json` packs.
- **Loopback Tokenized Media Server:** Upload your own `.mp4`/`.webm`/animated sprites directly in Studio (stored in gitignored `user_media/`, streamed via HTTP 206 Range on `127.0.0.1`).
- **Split-Browser Safe & 5-Layer Doctor:** `evenodd` `clip-path` keeps embedded pages sharp; `doctor.js` diagnoses all 5 runtime layers.

---

## Quick Start

Requires **Node.js ≥ 22** and **Antigravity** running with `--remote-debugging-port=0`.

```bash
# 1. Clone this repository
git clone https://github.com/ntphuoc1410/antigravity-gothic-theme.git
cd antigravity-gothic-theme

# 2. Build the zero-dependency runtime payload
node scripts/build_payload.mjs

# 3. Install & start the background daemon
agy-theme.bat --install          # Windows (or double-click agy-theme.bat for EN/VI menu)
bash scripts/install-unix.sh     # macOS (LaunchAgent) / Linux (systemd --user)

# 4. Verify live & open Studio with Ctrl+Alt+T (Cmd+Option+T on macOS)
node scripts/doctor.js
node scripts/verify_cdp.js
```

To remove cleanly and restore Antigravity's default styling: `node scripts/uninstall.js`.

---

## Doctor CLI & Agent Skill

- **5-Layer Diagnostics & Update Recovery:** Run `node scripts/doctor.js` (add `--lang vi` for Vietnamese) anytime a theme disappears after an Antigravity v2.33.0+ auto-update.
- **Install as an Antigravity Skill:** Clone into `~/.gemini/config/skills/antigravity-gothic-theme/` (global) or `.agents/skills/antigravity-gothic-theme/` (workspace), then prompt your agent with any image + aesthetic mood.
- **Deep Documentation:** Read [**`docs/FEATURES.md`**](./docs/FEATURES.md) for full Studio tab specs, Character Builder options, frame/companion guides, and update troubleshooting, plus [**`references/theme-schema.md`**](./references/theme-schema.md) and [**`SKILL.md`**](./SKILL.md).

---

## Credits & License

- Built upon the CDP zero-live-blur theme engine architecture from [**`giakiet22102006/antigravity-custom-theme-skill`**](https://github.com/giakiet22102006/antigravity-custom-theme-skill).
- Licensed under the [**MIT License**](./LICENSE).
