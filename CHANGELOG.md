# Changelog

All notable changes to **dsh-zero-g-xmas-ui** are documented in this file.

## [1.0.0] - 2026-12-15

### Added
- **Antigravity-Inspired Zero-G Palettes**: 4 switchable modes — `Midnight` (obsidian dark `#070709` / `#131317`), `Aurora` (Nordic winter navy + aurora sky veil), `Frost` (crisp winter light), and `Auto` (follows DSH light/dark appearance), covering 94 `--dsw-*` and `--shiki-*` tokens via `ctx.theme.overrideTokens`.
- **Sculpted Composer Snow Cap**: Zero-DOM-mutation SVG snow ridge hugging `[data-composer-card]` (and legacy `InputBar` fallback) with `Minimal`, `Cozy Drift`, and `Off` styles plus continuous **Snow Thickness (`50%–220%`)** slider.
- **Typing Frost Shimmer**: Active frost border light-sweep, snow-cap ice pulse, and caret-anchored crystalline star sparkles while typing in DSH's Lexical editor or `<textarea>` inputs.
- **Zero-G Snowfall Canvas**: Lightweight micro-gravity snowfall overlay with 4 density levels (`Off` / `Micro` / `Gentle` / `Storm`), automatic background-tab pause, and `prefers-reduced-motion` support.
- **Compact Floating Control Popover**: Zero-dependency frosted glass popover (bilingual `zh-CN` / `en`, `-webkit-app-region: no-drag` for DSH Desktop, persisted in `localStorage`) plus programmatic `window.__dshZeroGXmas` API.
- **Simulator Preview & Verification**: Interactive `preview/index.html` DSH Desktop/Web simulator and `npm run verify` automated plugin contract checker.
