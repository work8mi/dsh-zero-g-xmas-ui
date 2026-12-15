/**
 * dsh-zero-g-xmas-ui — browser client plugin for DeepSeek Harness (DSH Desktop & Web).
 *
 * Inspired by Antigravity's minimalist Zero-G Christmas UI:
 *   - Pixel-tuned obsidian dark palette (#070709 / #0d0d11 / #131317) + Frost light companion
 *   - Sculpted frosted snow cap hugging the top rim of the DSH composer card ([data-composer-card])
 *   - Gentle zero-gravity crystalline snowfall canvas overlay
 *   - Compact frosted glass control popover (zero React/store peerDependencies, works across DSH 0.1–0.3+)
 *
 * Bundle contract: DSH client bundles register a lazy CJS factory via window.__ModuleLoader__.load.
 */
(function registerZeroGXmasPlugin(globalScope) {
  "use strict";

  const PLUGIN_ID = "dsh-zero-g-xmas-ui";
  const VERSION = "1.0.0";
  const STORE_KEY = "dsh-zero-g-xmas-ui/v1";
  const STYLE_ID = "dsh-zgx-style";
  const SNOW_ROOT_ID = "dsh-zgx-snow-root";
  const AURORA_ID = "dsh-zgx-aurora";
  const FAB_ID = "dsh-zgx-fab";
  const PANEL_ID = "dsh-zgx-panel";

  const DEFAULTS = Object.freeze({
    enabled: true,
    preset: "midnight", // "midnight" | "aurora" | "frost" | "auto"
    snowCap: "minimal", // "minimal" | "cozy" | "off"
    snowDepth: 1.0, // 0.5 .. 2.2 thickness multiplier for composer snow cap
    snowfall: 1, // 0 off | 1 micro | 2 gentle | 3 storm
    accent: "antigravity", // "antigravity" | "crimson" | "glacier" | "pine"
    auroraVeil: true,
    frostRim: true,
    typingFrost: true,
  });

  const ACCENTS = Object.freeze({
    antigravity: {
      id: "antigravity",
      swatch: "#2f71e3",
      dark: {
        primary: "#2f71e3",
        hover: "#3f82f4",
        dimmed: "#1d438a",
        text: "#7db4ff",
        soft: "rgba(47, 113, 227, 0.16)",
        glow: "rgba(47, 113, 227, 0.36)",
        border: "rgba(125, 180, 255, 0.35)",
      },
      light: {
        primary: "#2563eb",
        hover: "#1d4ed8",
        dimmed: "#bfdbfe",
        text: "#1d4ed8",
        soft: "rgba(37, 99, 235, 0.10)",
        glow: "rgba(37, 99, 235, 0.25)",
        border: "rgba(37, 99, 235, 0.30)",
      },
    },
    crimson: {
      id: "crimson",
      swatch: "#d93848",
      dark: {
        primary: "#d93848",
        hover: "#eb4b5b",
        dimmed: "#7c1f29",
        text: "#ff8c96",
        soft: "rgba(217, 56, 72, 0.18)",
        glow: "rgba(217, 56, 72, 0.38)",
        border: "rgba(255, 140, 150, 0.36)",
      },
      light: {
        primary: "#c92a3a",
        hover: "#b0202e",
        dimmed: "#fecdd3",
        text: "#b91c2c",
        soft: "rgba(201, 42, 58, 0.10)",
        glow: "rgba(201, 42, 58, 0.25)",
        border: "rgba(201, 42, 58, 0.30)",
      },
    },
    glacier: {
      id: "glacier",
      swatch: "#38bdf8",
      dark: {
        primary: "#0ea5e9",
        hover: "#38bdf8",
        dimmed: "#125275",
        text: "#7dd3fc",
        soft: "rgba(56, 189, 248, 0.16)",
        glow: "rgba(56, 189, 248, 0.36)",
        border: "rgba(125, 211, 252, 0.35)",
      },
      light: {
        primary: "#0284c7",
        hover: "#0369a1",
        dimmed: "#bae6fd",
        text: "#0369a1",
        soft: "rgba(2, 132, 199, 0.10)",
        glow: "rgba(2, 132, 199, 0.24)",
        border: "rgba(2, 132, 199, 0.30)",
      },
    },
    pine: {
      id: "pine",
      swatch: "#22c55e",
      dark: {
        primary: "#16a34a",
        hover: "#22c55e",
        dimmed: "#14532d",
        text: "#6ee7b7",
        soft: "rgba(34, 197, 94, 0.16)",
        glow: "rgba(34, 197, 94, 0.34)",
        border: "rgba(110, 231, 183, 0.34)",
      },
      light: {
        primary: "#15803d",
        hover: "#166534",
        dimmed: "#bbf7d0",
        text: "#166534",
        soft: "rgba(21, 128, 61, 0.10)",
        glow: "rgba(21, 128, 61, 0.22)",
        border: "rgba(21, 128, 61, 0.28)",
      },
    },
  });

  /**
   * Pixel-sampled Antigravity Zero-G palettes.
   * - midnight: 1:1 obsidian dark canvas (#070709), midnight shell (#0d0d11), composer card (#131317)
   * - aurora: deep Nordic winter navy-obsidian (#06090f / #0c1019 / #121824)
   * - frost: luminous winter-morning light palette (#f3f6fb / #eaf0f8 / #ffffff)
   */
  const BASE_SCHEMES = Object.freeze({
    midnight: {
      bgBase: "#070709",
      bgLayer1: "#0d0d11",
      bgLayer2: "#131317",
      bgLayer3: "#1b1c22",
      bgOverlay: "#121319",
      bgPlatform: "#0e0f14",
      bgMultiSelect: "#1c1e26",
      bgSkeleton: "rgba(209, 222, 237, 0.05)",
      borderL1: "rgba(209, 222, 237, 0.08)",
      borderL2: "rgba(209, 222, 237, 0.14)",
      borderL3: "rgba(209, 222, 237, 0.20)",
      borderL4: "rgba(209, 222, 237, 0.28)",
      labelPrimary: "#eef2f8",
      labelBluish: "#dce8f8",
      labelDimmed: "#676d79",
      labelSecondary: "#9ca3b0",
      labelTertiary: "#7d8492",
      labelCaption: "#636a77",
      labelForeground: "#070709",
      hoverBg: "rgba(209, 222, 237, 0.07)",
      activeBg: "rgba(209, 222, 237, 0.13)",
      hoverSolid: "#1c1d24",
      sidebarFill: "#0b0b0f",
      sidebarActive: "#171820",
      sidebarHover: "#13141b",
      inputMajor: "#131317",
      loginInput: "#101116",
      bubble: "#16171e",
      bubbleHighlight: "#1e202a",
      menuFill: "rgba(18, 19, 25, 0.78)",
      menuHeader: "rgba(18, 19, 25, 0.94)",
      selector: "#1a1b22",
      tip: "#181920",
      cardFill: "#101116",
      cardFillHover: "#16171f",
      codeBlock: "#0f1015",
      codeBanner: "#15161d",
      inlineCode: "#1b1d25",
      scrollBg: "rgba(157, 168, 181, 0.24)",
      scrollHover: "rgba(209, 222, 237, 0.44)",
      toastBg: "#1a1c24",
      tooltipBg: "#1d1f28",
      shikiFg: "#e6edf7",
      shikiComment: "#6c7689",
      shikiKeyword: "#9ec5ff",
      shikiString: "#8ce99a",
      shikiFunction: "#7dd3fc",
      shikiConstant: "#f8c57c",
      shikiParam: "#d8b4fe",
      shikiPunct: "#aeb7c6",
    },
    aurora: {
      bgBase: "#06090f",
      bgLayer1: "#0b1019",
      bgLayer2: "#111723",
      bgLayer3: "#192233",
      bgOverlay: "#101724",
      bgPlatform: "#0c121d",
      bgMultiSelect: "#1b2538",
      bgSkeleton: "rgba(186, 222, 255, 0.06)",
      borderL1: "rgba(176, 218, 255, 0.09)",
      borderL2: "rgba(176, 218, 255, 0.16)",
      borderL3: "rgba(176, 218, 255, 0.23)",
      borderL4: "rgba(176, 218, 255, 0.32)",
      labelPrimary: "#eef5ff",
      labelBluish: "#d6ecff",
      labelDimmed: "#64768d",
      labelSecondary: "#9bb0c9",
      labelTertiary: "#798fa8",
      labelCaption: "#5f748d",
      labelForeground: "#06090f",
      hoverBg: "rgba(176, 218, 255, 0.08)",
      activeBg: "rgba(176, 218, 255, 0.15)",
      hoverSolid: "#182233",
      sidebarFill: "#090d15",
      sidebarActive: "#151f30",
      sidebarHover: "#101826",
      inputMajor: "#101622",
      loginInput: "#0d131e",
      bubble: "#141c2b",
      bubbleHighlight: "#1c273b",
      menuFill: "rgba(15, 22, 34, 0.78)",
      menuHeader: "rgba(15, 22, 34, 0.94)",
      selector: "#172132",
      tip: "#151e2e",
      cardFill: "#0d131e",
      cardFillHover: "#141d2d",
      codeBlock: "#0c111b",
      codeBanner: "#121a28",
      inlineCode: "#192336",
      scrollBg: "rgba(140, 185, 225, 0.26)",
      scrollHover: "rgba(186, 222, 255, 0.48)",
      toastBg: "#162032",
      tooltipBg: "#1a263b",
      shikiFg: "#e6f1ff",
      shikiComment: "#667d99",
      shikiKeyword: "#7dd3fc",
      shikiString: "#6ee7b7",
      shikiFunction: "#a5b4fc",
      shikiConstant: "#fcd34d",
      shikiParam: "#f9a8d4",
      shikiPunct: "#a8bed6",
    },
    frost: {
      bgBase: "#f4f7fb",
      bgLayer1: "#ffffff",
      bgLayer2: "#f8fafd",
      bgLayer3: "#edf2f8",
      bgOverlay: "#eef3f9",
      bgPlatform: "#edf2f8",
      bgMultiSelect: "#e4ecf6",
      bgSkeleton: "rgba(15, 23, 42, 0.05)",
      borderL1: "rgba(30, 58, 95, 0.08)",
      borderL2: "rgba(30, 58, 95, 0.14)",
      borderL3: "rgba(30, 58, 95, 0.19)",
      borderL4: "rgba(30, 58, 95, 0.26)",
      labelPrimary: "#111827",
      labelBluish: "#1e3a5f",
      labelDimmed: "#94a3b8",
      labelSecondary: "#475569",
      labelTertiary: "#64748b",
      labelCaption: "#7c8ea4",
      labelForeground: "#ffffff",
      hoverBg: "rgba(37, 99, 235, 0.06)",
      activeBg: "rgba(37, 99, 235, 0.12)",
      hoverSolid: "#e8eff8",
      sidebarFill: "#ebf0f7",
      sidebarActive: "#dde7f5",
      sidebarHover: "#e4ecf6",
      inputMajor: "#ffffff",
      loginInput: "#ffffff",
      bubble: "#e9f0fa",
      bubbleHighlight: "#dde8f8",
      menuFill: "rgba(255, 255, 255, 0.84)",
      menuHeader: "rgba(246, 249, 253, 0.96)",
      selector: "#e7eef7",
      tip: "#ffffff",
      cardFill: "#ffffff",
      cardFillHover: "#f1f6fc",
      codeBlock: "#eef3f9",
      codeBanner: "#e4ecf5",
      inlineCode: "#e5edf7",
      scrollBg: "rgba(100, 116, 139, 0.28)",
      scrollHover: "rgba(71, 85, 105, 0.48)",
      toastBg: "#1e293b",
      tooltipBg: "#1e293b",
      shikiFg: "#1e293b",
      shikiComment: "#64748b",
      shikiKeyword: "#2563eb",
      shikiString: "#15803d",
      shikiFunction: "#6d28d9",
      shikiConstant: "#b45309",
      shikiParam: "#c2410c",
      shikiPunct: "#475569",
    },
  });

  /** Build a full single-scheme DSH token map from one base palette + accent. */
  function buildSchemeTokens(scheme, accentSpec, isDark) {
    return {
      "--dsw-alias-bg-base": scheme.bgBase,
      "--dsw-alias-bg-layer-1": scheme.bgLayer1,
      "--dsw-alias-bg-layer-2": scheme.bgLayer2,
      "--dsw-alias-bg-layer-3": scheme.bgLayer3,
      "--dsw-alias-bg-overlay": scheme.bgOverlay,
      "--dsw-alias-bg-module-platform": scheme.bgPlatform,
      "--dsw-alias-bg-multi-select": scheme.bgMultiSelect,
      "--dsw-alias-bg-skeleton": scheme.bgSkeleton,
      "--dsw-alias-border-l1": scheme.borderL1,
      "--dsw-alias-border-l2": scheme.borderL2,
      "--dsw-alias-border-l2-darkmode-thin": scheme.borderL1,
      "--dsw-alias-border-l3": scheme.borderL3,
      "--dsw-alias-border-l4": scheme.borderL4,
      "--dsw-alias-border-selected": accentSpec.border,
      "--dsw-alias-brand-primary": accentSpec.primary,
      "--dsw-alias-brand-primary-invert": scheme.labelPrimary,
      "--dsw-alias-brand-primary-new-colorprimary-new-color": accentSpec.primary,
      "--dsw-alias-brand-text": accentSpec.text,
      "--dsw-alias-button-elevated-fill": scheme.bgLayer2,
      "--dsw-alias-button-floating-fill": scheme.bgLayer2,
      "--dsw-alias-button-floating-hover": scheme.hoverSolid,
      "--dsw-alias-button-ghost-active-border": accentSpec.border,
      "--dsw-alias-button-ghost-active-fill": accentSpec.soft,
      "--dsw-alias-button-ghost-active-hover": scheme.activeBg,
      "--dsw-alias-button-info-fill": accentSpec.primary,
      "--dsw-alias-button-info-hover": accentSpec.hover,
      "--dsw-alias-button-primary-dimmed": accentSpec.dimmed,
      "--dsw-alias-button-primary-fill": accentSpec.primary,
      "--dsw-alias-button-primary-hover": accentSpec.hover,
      "--dsw-alias-card-fill": scheme.cardFill,
      "--dsw-alias-card-fill-hover": scheme.cardFillHover,
      "--dsw-alias-settings-card-fill": scheme.cardFill,
      "--dsw-alias-settings-card-stroke": scheme.borderL2,
      "--dsw-alias-interactive-bg-hover": scheme.hoverBg,
      "--dsw-alias-interactive-bg-active": scheme.activeBg,
      "--dsw-alias-interactive-bg-hover-accent": accentSpec.soft,
      "--dsw-alias-interactive-bg-hover-solid": scheme.hoverSolid,
      "--dsw-alias-label-primary": scheme.labelPrimary,
      "--dsw-alias-label-primary-bluish": scheme.labelBluish,
      "--dsw-alias-label-primary-dimmed": scheme.labelSecondary,
      "--dsw-alias-label-primary-foreground": scheme.labelForeground,
      "--dsw-alias-label-secondary": scheme.labelSecondary,
      "--dsw-alias-label-tertiary": scheme.labelTertiary,
      "--dsw-alias-label-caption": scheme.labelCaption,
      "--dsw-alias-label-dimmed": scheme.labelDimmed,
      "--dsw-alias-label-on-color": "#ffffff",
      "--dsw-alias-link": accentSpec.text,
      "--dsw-alias-markdown-code-block": scheme.codeBlock,
      "--dsw-alias-markdown-code-block-banner": scheme.codeBanner,
      "--dsw-alias-markdown-code-segment-selected": scheme.bgLayer3,
      "--dsw-alias-markdown-code-segment-unselected": scheme.codeBlock,
      "--dsw-alias-markdown-inline-code": scheme.inlineCode,
      "--dsw-alias-markdown-citation": scheme.bgLayer3,
      "--dsw-alias-markdown-placeholder": scheme.bgLayer2,
      "--dsw-alias-markdown-tag": accentSpec.soft,
      "--dsw-alias-scrollbar-bg-l1": scheme.scrollBg,
      "--dsw-alias-scrollbar-bg-l2": scheme.scrollBg,
      "--dsw-alias-scrollbar-hover-l1": scheme.scrollHover,
      "--dsw-alias-scrollbar-hover-l2": scheme.scrollHover,
      "--dsw-alias-state-business-primary": accentSpec.primary,
      "--dsw-alias-state-business-tertiary": accentSpec.soft,
      "--dsw-alias-trajectory-accent": accentSpec.primary,
      "--dsw-alias-toast-bg": scheme.toastBg,
      "--dsw-alias-tooltip-bg": scheme.tooltipBg,
      "--dsw-specific-sidebar-fill": scheme.sidebarFill,
      "--dsw-specific-sidebar-nav-item-active": scheme.sidebarActive,
      "--dsw-specific-sidebar-nav-item-active-accent": accentSpec.soft,
      "--dsw-specific-sidebar-nav-item-hover": scheme.sidebarHover,
      "--dsw-specific-input-major": scheme.inputMajor,
      "--dsw-specific-login-input": scheme.loginInput,
      "--dsw-specific-bubble": scheme.bubble,
      "--dsw-specific-bubble-highlight": scheme.bubbleHighlight,
      "--dsw-menu-surface-fill": scheme.menuFill,
      "--dsw-specific-menu": scheme.menuFill,
      "--dsw-alias-menu-group-header-fill": scheme.menuHeader,
      "--dsw-specific-selector": scheme.selector,
      "--dsw-specific-tip": scheme.tip,
      "--shiki-foreground": scheme.shikiFg,
      "--shiki-background": scheme.codeBlock,
      "--shiki-token-comment": scheme.shikiComment,
      "--shiki-token-keyword": scheme.shikiKeyword,
      "--shiki-token-string": scheme.shikiString,
      "--shiki-token-string-expression": scheme.shikiString,
      "--shiki-token-function": scheme.shikiFunction,
      "--shiki-token-constant": scheme.shikiConstant,
      "--shiki-token-parameter": scheme.shikiParam,
      "--shiki-token-punctuation": scheme.shikiPunct,
      "--shiki-token-link": accentSpec.text,
      "--zgx-accent": accentSpec.primary,
      "--zgx-accent-hover": accentSpec.hover,
      "--zgx-accent-glow": accentSpec.glow,
      "--zgx-accent-soft": accentSpec.soft,
      "--zgx-accent-border": accentSpec.border,
      "--zgx-is-dark": isDark ? "1" : "0",
    };
  }

  /**
   * Build `{ light, dark }` token pairs strictly satisfying DSH's
   * `ThemeRuntime.overrideTokens` contract.
   */
  function buildTokenPairs(settings) {
    const accent = ACCENTS[settings.accent] || ACCENTS.antigravity;
    const frostTokens = buildSchemeTokens(BASE_SCHEMES.frost, accent.light, false);
    const darkBase = settings.preset === "aurora" ? BASE_SCHEMES.aurora : BASE_SCHEMES.midnight;
    const darkTokens = buildSchemeTokens(darkBase, accent.dark, true);

    const pairs = {};
    const names = Object.keys(darkTokens);
    for (let i = 0; i < names.length; i++) {
      const key = names[i];
      if (settings.preset === "midnight" || settings.preset === "aurora") {
        pairs[key] = { light: darkTokens[key], dark: darkTokens[key] };
      } else if (settings.preset === "frost") {
        pairs[key] = { light: frostTokens[key], dark: frostTokens[key] };
      } else {
        pairs[key] = { light: frostTokens[key], dark: darkTokens[key] };
      }
    }
    return pairs;
  }

  /** Encode raw SVG text into a safe CSS data URI. */
  function svgDataUri(svg) {
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg.replace(/\s+/g, " ").trim()) + '")';
  }

  /**
   * Minimal sculpted snow-ridge SVG matching the Antigravity Christmas screenshot:
   * subtle organic crest (peak #eef5ff -> #d1deed -> #cedced -> #768190 underside).
   */
  const SNOW_CAP_MINIMAL_DARK = svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 16" preserveAspectRatio="none">
      <defs>
        <linearGradient id="sm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f2f7ff"/>
          <stop offset="48%" stop-color="#d2dfee"/>
          <stop offset="82%" stop-color="#b4c4d8"/>
          <stop offset="100%" stop-color="#697485" stop-opacity="0.72"/>
        </linearGradient>
        <linearGradient id="sh" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.15"/>
          <stop offset="22%" stop-color="#ffffff" stop-opacity="0.95"/>
          <stop offset="50%" stop-color="#eef5ff" stop-opacity="0.85"/>
          <stop offset="78%" stop-color="#ffffff" stop-opacity="0.92"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0.15"/>
        </linearGradient>
      </defs>
      <path d="M 0,15 C 14,13.5 34,9.2 68,8.4 C 106,7.5 138,10.2 182,8.0 C 228,5.6 270,3.8 320,4.8 C 368,5.7 398,9.8 446,8.8 C 492,7.8 532,5.0 584,6.4 C 632,7.7 668,9.6 714,8.2 C 748,7.2 778,10.5 800,15 L 800,16 L 0,16 Z" fill="url(#sm)"/>
      <path d="M 16,12.8 C 46,9.8 84,8.6 130,9.4 C 174,10.1 224,6.1 284,5.2 C 338,4.4 388,9.2 444,8.9 C 496,8.6 544,5.8 594,7.0 C 646,8.2 692,9.1 744,8.6 C 766,8.4 780,10.4 790,13.0" fill="none" stroke="url(#sh)" stroke-width="1.35" stroke-linecap="round"/>
    </svg>
  `);

  const SNOW_CAP_MINIMAL_LIGHT = svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 16" preserveAspectRatio="none">
      <defs>
        <linearGradient id="sml" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="55%" stop-color="#e5f0fc"/>
          <stop offset="100%" stop-color="#b7cde6" stop-opacity="0.88"/>
        </linearGradient>
      </defs>
      <path d="M 0,15 C 14,13.5 34,9.2 68,8.4 C 106,7.5 138,10.2 182,8.0 C 228,5.6 270,3.8 320,4.8 C 368,5.7 398,9.8 446,8.8 C 492,7.8 532,5.0 584,6.4 C 632,7.7 668,9.6 714,8.2 C 748,7.2 778,10.5 800,15 L 800,16 L 0,16 Z" fill="url(#sml)"/>
    </svg>
  `);

  /** Cozy Winter Drift SVG: fuller snow mound with gentle draped scallops along the rim. */
  const SNOW_CAP_COZY_DARK = svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 28" preserveAspectRatio="none">
      <defs>
        <linearGradient id="sc" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f7fbff"/>
          <stop offset="44%" stop-color="#d8e5f4"/>
          <stop offset="78%" stop-color="#b5c7dd"/>
          <stop offset="100%" stop-color="#76879c" stop-opacity="0.88"/>
        </linearGradient>
        <linearGradient id="sch" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.2"/>
          <stop offset="30%" stop-color="#ffffff" stop-opacity="0.96"/>
          <stop offset="70%" stop-color="#eff6ff" stop-opacity="0.92"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0.2"/>
        </linearGradient>
      </defs>
      <path d="M 0,19 C 16,14 40,7 78,6.5 C 122,6 154,11.5 204,7.5 C 254,3.5 304,2 356,5.5 C 402,8.5 438,11.5 486,7.8 C 534,4 584,3.2 636,7.2 C 682,10.8 716,8 756,10.5 C 776,11.8 790,14.5 800,19 L 800,20.5 C 770,21 746,24.5 724,23 C 702,21.5 688,19.5 660,20.2 C 626,21 604,26 576,24.5 C 548,23 534,19.2 496,19.8 C 462,20.3 442,24 416,22.5 C 392,21.2 374,19 336,19.8 C 296,20.6 266,26.5 236,24.8 C 206,23 190,19.2 152,20 C 118,20.8 94,25.2 66,23.2 C 42,21.5 22,20.2 0,20.5 Z" fill="url(#sc)"/>
      <path d="M 18,14.5 C 50,8.2 92,7.2 138,9.2 C 186,11.2 246,4.2 312,4.6 C 374,5 426,11.2 482,8.6 C 536,6 590,4.8 646,8.4 C 692,11.4 740,9.5 784,14.8" fill="none" stroke="url(#sch)" stroke-width="1.6" stroke-linecap="round"/>
    </svg>
  `);

  const SNOW_CAP_COZY_LIGHT = svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 28" preserveAspectRatio="none">
      <defs>
        <linearGradient id="scl" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="52%" stop-color="#e8f2fd"/>
          <stop offset="100%" stop-color="#adc6e3" stop-opacity="0.92"/>
        </linearGradient>
      </defs>
      <path d="M 0,19 C 16,14 40,7 78,6.5 C 122,6 154,11.5 204,7.5 C 254,3.5 304,2 356,5.5 C 402,8.5 438,11.5 486,7.8 C 534,4 584,3.2 636,7.2 C 682,10.8 716,8 756,10.5 C 776,11.8 790,14.5 800,19 L 800,20.5 C 770,21 746,24.5 724,23 C 702,21.5 688,19.5 660,20.2 C 626,21 604,26 576,24.5 C 548,23 534,19.2 496,19.8 C 462,20.3 442,24 416,22.5 C 392,21.2 374,19 336,19.8 C 296,20.6 266,26.5 236,24.8 C 206,23 190,19.2 152,20 C 118,20.8 94,25.2 66,23.2 C 42,21.5 22,20.2 0,20.5 Z" fill="url(#scl)"/>
    </svg>
  `);

  const I18N = {
    zh: {
      title: "Zero-G 圣诞主题",
      subtitle: "反重力风格 · DSH 皮肤",
      master: "启用主题",
      preset: "配色方案",
      presets: {
        midnight: "暗夜",
        aurora: "极光",
        frost: "初雪",
        auto: "跟随",
      },
      snowCap: "输入框积雪",
      snowDepth: "积雪厚度",
      caps: {
        minimal: "极简薄雪",
        cozy: "厚雪垂檐",
        off: "关闭",
      },
      snowfall: "失重飘雪",
      falls: ["关闭", "微雪", "飘雪", "大雪"],
      accent: "发送键强调色",
      auroraVeil: "极光天幕微晕",
      frostRim: "输入框霜光描边",
      typingFrost: "输入结冰闪烁",
      reset: "恢复默认",
      fabTitle: "Zero-G 圣诞主题设置",
    },
    en: {
      title: "Zero-G Xmas",
      subtitle: "Antigravity UI for DSH",
      master: "Enable Theme",
      preset: "Palette",
      presets: {
        midnight: "Midnight",
        aurora: "Aurora",
        frost: "Frost",
        auto: "Auto",
      },
      snowCap: "Composer Snow Cap",
      snowDepth: "Snow Thickness",
      caps: {
        minimal: "Minimal",
        cozy: "Cozy Drift",
        off: "Off",
      },
      snowfall: "Zero-G Snowfall",
      falls: ["Off", "Micro", "Gentle", "Storm"],
      accent: "Send Accent",
      auroraVeil: "Aurora Sky Veil",
      frostRim: "Composer Frost Rim",
      typingFrost: "Typing Frost Shimmer",
      reset: "Reset",
      fabTitle: "Zero-G Xmas Theme Settings",
    },
  };

  function clampSnowDepth(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return DEFAULTS.snowDepth;
    return Math.round(Math.min(2.2, Math.max(0.5, num)) * 10) / 10;
  }

  function detectLang() {
    try {
      const lang = (document.documentElement.lang || navigator.language || "en").toLowerCase();
      return lang.startsWith("zh") ? "zh" : "en";
    } catch {
      return "en";
    }
  }

  function readSettings() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return { ...DEFAULTS };
      const parsed = JSON.parse(raw);
      return {
        enabled: typeof parsed.enabled === "boolean" ? parsed.enabled : DEFAULTS.enabled,
        preset: ["midnight", "aurora", "frost", "auto"].includes(parsed.preset) ? parsed.preset : DEFAULTS.preset,
        snowCap: ["minimal", "cozy", "off"].includes(parsed.snowCap) ? parsed.snowCap : DEFAULTS.snowCap,
        snowDepth: parsed.snowDepth !== undefined ? clampSnowDepth(parsed.snowDepth) : DEFAULTS.snowDepth,
        snowfall: [0, 1, 2, 3].includes(Number(parsed.snowfall)) ? Number(parsed.snowfall) : DEFAULTS.snowfall,
        accent: Object.prototype.hasOwnProperty.call(ACCENTS, parsed.accent) ? parsed.accent : DEFAULTS.accent,
        auroraVeil: typeof parsed.auroraVeil === "boolean" ? parsed.auroraVeil : DEFAULTS.auroraVeil,
        frostRim: typeof parsed.frostRim === "boolean" ? parsed.frostRim : DEFAULTS.frostRim,
        typingFrost: typeof parsed.typingFrost === "boolean" ? parsed.typingFrost : DEFAULTS.typingFrost,
      };
    } catch {
      return { ...DEFAULTS };
    }
  }

  function writeSettings(settings) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore private-mode storage errors.
    }
  }

  /**
   * Build the theme stylesheet.
   * Uses `:not(#dsh-zgx-boost)` specificity lift on DSH component rules so
   * rules reliably override React-injected CSS modules without `!important` sprawl.
   */
  const STYLE_TEXT = `
/* ==========================================================================
   DSH Zero-G Xmas UI — Antigravity-Inspired Christmas Theme
   ========================================================================== */

/* Composer card selector targets official [data-composer-card] (DSH 0.2+/0.3+)
   plus fallback CSS-module class patterns for older releases. */
html[data-zgx-active="1"][data-zgx-frost-rim="1"] [data-composer-card]:not(#dsh-zgx-boost),
html[data-zgx-active="1"][data-zgx-frost-rim="1"] [class*="InputBar"][class*="card"]:not(#dsh-zgx-boost) {
  overflow: visible !important;
  box-shadow:
    0 0 0 1px rgba(209, 222, 237, 0.14),
    0 -1px 0 0 rgba(235, 244, 255, 0.16),
    0 14px 36px -12px rgba(0, 0, 0, 0.65),
    0 2px 10px -2px rgba(0, 0, 0, 0.42);
  transition: box-shadow 220ms ease, border-color 220ms ease;
}

html[data-zgx-active="1"][data-zgx-scheme="light"][data-zgx-frost-rim="1"] [data-composer-card]:not(#dsh-zgx-boost),
html[data-zgx-active="1"][data-zgx-scheme="light"][data-zgx-frost-rim="1"] [class*="InputBar"][class*="card"]:not(#dsh-zgx-boost) {
  box-shadow:
    0 0 0 1px rgba(30, 58, 95, 0.12),
    0 -1px 0 0 rgba(255, 255, 255, 0.95),
    0 12px 30px -12px rgba(30, 58, 95, 0.18),
    0 2px 8px -2px rgba(30, 58, 95, 0.08);
}

html[data-zgx-active="1"][data-zgx-frost-rim="1"] [data-composer-card]:focus-within:not(#dsh-zgx-boost) {
  box-shadow:
    0 0 0 1px var(--zgx-accent-border, rgba(125, 180, 255, 0.35)),
    0 -1px 0 0 rgba(235, 244, 255, 0.24),
    0 16px 40px -12px rgba(0, 0, 0, 0.72),
    0 0 24px -8px var(--zgx-accent-glow, rgba(47, 113, 227, 0.28));
}

/* Signature Antigravity Snow Cap hugging the top rim of the composer card */
html[data-zgx-active="1"]:not([data-zgx-cap="off"]) [data-composer-card]:not(#dsh-zgx-boost),
html[data-zgx-active="1"]:not([data-zgx-cap="off"]) [class*="InputBar"][class*="card"]:not(#dsh-zgx-boost) {
  position: relative;
  overflow: visible !important;
}

html[data-zgx-active="1"][data-zgx-cap="minimal"] [data-composer-card]::before,
html[data-zgx-active="1"][data-zgx-cap="minimal"] [class*="InputBar"][class*="card"]::before {
  content: "";
  position: absolute;
  left: 14px;
  right: 14px;
  top: calc(-6px * var(--zgx-cap-scale, 1));
  height: calc(9px * var(--zgx-cap-scale, 1));
  pointer-events: none;
  z-index: 6;
  background-image: ${SNOW_CAP_MINIMAL_DARK};
  background-repeat: no-repeat;
  background-size: 100% 100%;
  filter: drop-shadow(0 -1px 5px rgba(196, 222, 255, 0.24));
  opacity: 0.96;
  transition: opacity 220ms ease, top 140ms ease-out, height 140ms ease-out, filter 200ms ease;
}

html[data-zgx-active="1"][data-zgx-scheme="light"][data-zgx-cap="minimal"] [data-composer-card]::before,
html[data-zgx-active="1"][data-zgx-scheme="light"][data-zgx-cap="minimal"] [class*="InputBar"][class*="card"]::before {
  background-image: ${SNOW_CAP_MINIMAL_LIGHT};
  filter: drop-shadow(0 -1px 4px rgba(100, 145, 200, 0.26));
}

html[data-zgx-active="1"][data-zgx-cap="cozy"] [data-composer-card]::before,
html[data-zgx-active="1"][data-zgx-cap="cozy"] [class*="InputBar"][class*="card"]::before {
  content: "";
  position: absolute;
  left: 10px;
  right: 10px;
  top: calc(-11px * var(--zgx-cap-scale, 1));
  height: calc(18px * var(--zgx-cap-scale, 1));
  pointer-events: none;
  z-index: 6;
  background-image: ${SNOW_CAP_COZY_DARK};
  background-repeat: no-repeat;
  background-size: 100% 100%;
  filter: drop-shadow(0 -2px 7px rgba(196, 222, 255, 0.28));
  opacity: 0.98;
  transition: opacity 220ms ease, top 140ms ease-out, height 140ms ease-out, filter 200ms ease;
}

html[data-zgx-active="1"][data-zgx-scheme="light"][data-zgx-cap="cozy"] [data-composer-card]::before,
html[data-zgx-active="1"][data-zgx-scheme="light"][data-zgx-cap="cozy"] [class*="InputBar"][class*="card"]::before {
  background-image: ${SNOW_CAP_COZY_LIGHT};
  filter: drop-shadow(0 -2px 5px rgba(100, 145, 200, 0.28));
}

/* ==========================================================================
   Typing Ice / Frost Crystallization Shimmer on Composer Card
   ========================================================================== */
@keyframes zgx-frost-sweep {
  0% {
    background-position: -140% 0, 50% 0;
    opacity: 0.55;
  }
  50% {
    opacity: 1;
  }
  100% {
    background-position: 180% 0, 50% 0;
    opacity: 0.65;
  }
}

@keyframes zgx-ice-pulse {
  0%, 100% {
    filter: drop-shadow(0 -1px 6px rgba(176, 224, 255, 0.36)) brightness(1.03);
  }
  50% {
    filter: drop-shadow(0 -2px 11px rgba(186, 234, 255, 0.68)) brightness(1.16);
  }
}

html[data-zgx-active="1"][data-zgx-typing-frost="1"] [data-composer-card][data-zgx-typing="1"]:not(#dsh-zgx-boost),
html[data-zgx-active="1"][data-zgx-typing-frost="1"] [class*="InputBar"][class*="card"][data-zgx-typing="1"]:not(#dsh-zgx-boost) {
  box-shadow:
    0 0 0 1px rgba(186, 230, 255, 0.44),
    inset 0 0 18px -6px rgba(152, 214, 255, 0.20),
    0 -2px 14px -4px rgba(186, 230, 255, 0.32),
    0 16px 40px -12px rgba(0, 0, 0, 0.72),
    0 0 28px -6px rgba(125, 211, 252, 0.34);
}

html[data-zgx-active="1"][data-zgx-scheme="light"][data-zgx-typing-frost="1"] [data-composer-card][data-zgx-typing="1"]:not(#dsh-zgx-boost),
html[data-zgx-active="1"][data-zgx-scheme="light"][data-zgx-typing-frost="1"] [class*="InputBar"][class*="card"][data-zgx-typing="1"]:not(#dsh-zgx-boost) {
  box-shadow:
    0 0 0 1px rgba(56, 152, 240, 0.46),
    inset 0 0 16px -6px rgba(125, 211, 252, 0.28),
    0 -2px 12px -4px rgba(125, 211, 252, 0.36),
    0 12px 32px -12px rgba(30, 58, 95, 0.20);
}

html[data-zgx-active="1"][data-zgx-typing-frost="1"]:not([data-zgx-cap="off"]) [data-composer-card][data-zgx-typing="1"]::before,
html[data-zgx-active="1"][data-zgx-typing-frost="1"]:not([data-zgx-cap="off"]) [class*="InputBar"][class*="card"][data-zgx-typing="1"]::before {
  animation: zgx-ice-pulse 1.15s ease-in-out infinite;
}

/* Crystalline frost-glint sweep along the active composer border (skips inert workspace trigger ::after) */
html[data-zgx-active="1"][data-zgx-typing-frost="1"] [data-composer-card]:not([class*="cardWorkspaceTrigger"])::after,
html[data-zgx-active="1"][data-zgx-typing-frost="1"] [class*="InputBar"][class*="card"]:not([class*="cardWorkspaceTrigger"])::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  pointer-events: none;
  z-index: 5;
  opacity: 0;
  background-image:
    linear-gradient(
      110deg,
      transparent 22%,
      rgba(186, 232, 255, 0.28) 42%,
      rgba(255, 255, 255, 0.78) 50%,
      rgba(125, 211, 252, 0.32) 58%,
      transparent 78%
    ),
    radial-gradient(65% 28% at 50% 0%, rgba(214, 240, 255, 0.34), transparent 72%);
  background-size: 240% 100%, 100% 100%;
  background-position: -140% 0, 50% 0;
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
  transition: opacity 260ms ease;
}

html[data-zgx-active="1"][data-zgx-typing-frost="1"] [data-composer-card][data-zgx-typing="1"]:not([class*="cardWorkspaceTrigger"])::after,
html[data-zgx-active="1"][data-zgx-typing-frost="1"] [class*="InputBar"][class*="card"][data-zgx-typing="1"]:not([class*="cardWorkspaceTrigger"])::after {
  opacity: 1;
  animation: zgx-frost-sweep 1.25s cubic-bezier(0.35, 0.1, 0.25, 1) infinite;
}

/* Antigravity circular send button subtle glacial glow */
html[data-zgx-active="1"] [data-composer-card] button[class*="primary"]:not(:disabled):not(#dsh-zgx-boost) {
  box-shadow: 0 2px 12px -2px var(--zgx-accent-glow, rgba(47, 113, 227, 0.4));
  transition: transform 120ms ease, box-shadow 160ms ease, background-color 120ms ease;
}

html[data-zgx-active="1"] [data-composer-card] button[class*="primary"]:not(:disabled):hover:not(#dsh-zgx-boost) {
  transform: translateY(-0.5px);
  box-shadow: 0 4px 16px -2px var(--zgx-accent-glow, rgba(47, 113, 227, 0.55));
}

/* Subtle surface polish for user bubbles, reference chips & selection */
html[data-zgx-active="1"] ::selection {
  background: var(--zgx-accent-soft, rgba(47, 113, 227, 0.28));
}

html[data-zgx-active="1"] [class$="_userStack"] [class$="_bubble"]:not(#dsh-zgx-boost) {
  border: 0.5px solid var(--dsw-alias-border-l2);
}

html[data-zgx-active="1"] [class$="_refChip"]:not(#dsh-zgx-boost) {
  background: var(--zgx-accent-soft, rgba(47, 113, 227, 0.16));
}

/* Aurora / Starlight top atmospheric veil (pure ambient, pointer-events: none) */
#${AURORA_ID} {
  position: fixed;
  inset: 0 0 auto 0;
  height: 36vh;
  max-height: 340px;
  pointer-events: none;
  z-index: 2147480000;
  opacity: 0;
  transition: opacity 550ms ease;
  background:
    radial-gradient(62% 75% at 24% 0%, rgba(56, 139, 253, 0.10), transparent 70%),
    radial-gradient(54% 68% at 76% 0%, rgba(182, 214, 255, 0.08), transparent 68%);
}

html[data-zgx-active="1"][data-zgx-aurora="1"] #${AURORA_ID} {
  opacity: 1;
}

html[data-zgx-active="1"][data-zgx-preset="aurora"][data-zgx-aurora="1"] #${AURORA_ID} {
  background:
    radial-gradient(58% 85% at 22% 0%, rgba(34, 211, 238, 0.16), transparent 70%),
    radial-gradient(52% 78% at 52% 0%, rgba(52, 211, 153, 0.12), transparent 68%),
    radial-gradient(50% 72% at 84% 0%, rgba(99, 102, 241, 0.14), transparent 72%);
}

html[data-zgx-active="1"][data-zgx-scheme="light"][data-zgx-aurora="1"] #${AURORA_ID} {
  background:
    radial-gradient(62% 75% at 24% 0%, rgba(59, 130, 246, 0.07), transparent 72%),
    radial-gradient(54% 68% at 78% 0%, rgba(14, 165, 233, 0.06), transparent 70%);
}

/* Zero-G Snowfall Canvas Overlay */
#${SNOW_ROOT_ID} {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 2147480001;
  overflow: hidden;
  contain: layout style paint;
  opacity: 0;
  transition: opacity 450ms ease;
}

#${SNOW_ROOT_ID}[data-visible="1"] {
  opacity: 1;
}

#${SNOW_ROOT_ID} > canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}

/* ==========================================================================
   Floating Control Pill & Compact Frosted Popover (Electron & Web Safe)
   ========================================================================== */
#${FAB_ID} {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 2147480010;
  width: 34px;
  height: 34px;
  padding: 0;
  border-radius: 999px;
  border: 1px solid rgba(209, 222, 237, 0.18);
  background: rgba(15, 16, 22, 0.82);
  color: #d4e0ef;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  backdrop-filter: blur(12px) saturate(140%);
  -webkit-backdrop-filter: blur(12px) saturate(140%);
  box-shadow: 0 6px 20px -4px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.12);
  transition: transform 160ms ease, border-color 160ms ease, background-color 160ms ease, box-shadow 160ms ease, opacity 160ms ease;
  -webkit-app-region: no-drag;
  user-select: none;
  opacity: 0.84;
}

#${FAB_ID}:hover,
#${FAB_ID}[aria-expanded="true"] {
  opacity: 1;
  transform: translateY(-1px);
  border-color: rgba(160, 200, 255, 0.42);
  box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.65), 0 0 14px -2px rgba(125, 180, 255, 0.28);
}

#${FAB_ID}[data-enabled="0"] {
  opacity: 0.48;
}

html[data-zgx-scheme="light"] #${FAB_ID} {
  background: rgba(255, 255, 255, 0.86);
  border-color: rgba(30, 58, 95, 0.16);
  color: #2563eb;
  box-shadow: 0 6px 18px -4px rgba(30, 58, 95, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

#${FAB_ID} svg {
  width: 17px;
  height: 17px;
  display: block;
  transition: transform 360ms ease;
}

#${FAB_ID}[aria-expanded="true"] svg {
  transform: rotate(60deg);
}

#${PANEL_ID} {
  position: fixed;
  right: 16px;
  bottom: 58px;
  z-index: 2147480011;
  width: 268px;
  padding: 14px;
  border-radius: 16px;
  border: 1px solid rgba(209, 222, 237, 0.15);
  background: rgba(13, 14, 19, 0.90);
  color: #eef2f8;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 12px;
  line-height: 1.45;
  backdrop-filter: blur(18px) saturate(150%);
  -webkit-backdrop-filter: blur(18px) saturate(150%);
  box-shadow:
    0 20px 48px -12px rgba(0, 0, 0, 0.72),
    inset 0 1px 0 rgba(255, 255, 255, 0.10);
  -webkit-app-region: no-drag;
  box-sizing: border-box;
  opacity: 0;
  transform: translateY(8px) scale(0.98);
  pointer-events: none;
  transition: opacity 160ms ease, transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

#${PANEL_ID}[data-open="1"] {
  opacity: 1;
  transform: translateY(0) scale(1);
  pointer-events: auto;
}

html[data-zgx-scheme="light"] #${PANEL_ID} {
  background: rgba(255, 255, 255, 0.92);
  border-color: rgba(30, 58, 95, 0.14);
  color: #0f172a;
  box-shadow: 0 18px 42px -12px rgba(15, 23, 42, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.95);
}

#${PANEL_ID} .zgx-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 10px;
  margin-bottom: 10px;
  border-bottom: 1px solid rgba(209, 222, 237, 0.10);
}

html[data-zgx-scheme="light"] #${PANEL_ID} .zgx-head {
  border-bottom-color: rgba(30, 58, 95, 0.10);
}

#${PANEL_ID} .zgx-title {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

#${PANEL_ID} .zgx-sub {
  font-size: 11px;
  opacity: 0.62;
  margin-top: 1px;
}

#${PANEL_ID} .zgx-section {
  margin-bottom: 11px;
}

#${PANEL_ID} .zgx-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  font-weight: 500;
  opacity: 0.72;
  margin-bottom: 6px;
}

#${PANEL_ID} .zgx-seg {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: 4px;
  padding: 3px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(209, 222, 237, 0.08);
}

html[data-zgx-scheme="light"] #${PANEL_ID} .zgx-seg {
  background: rgba(15, 23, 42, 0.05);
  border-color: rgba(30, 58, 95, 0.08);
}

#${PANEL_ID} .zgx-seg button {
  appearance: none;
  border: none;
  border-radius: 7px;
  padding: 5px 4px;
  background: transparent;
  color: inherit;
  font-size: 11px;
  font-weight: 500;
  opacity: 0.74;
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease, opacity 140ms ease;
  white-space: nowrap;
}

#${PANEL_ID} .zgx-seg button:hover {
  opacity: 1;
  background: rgba(255, 255, 255, 0.06);
}

html[data-zgx-scheme="light"] #${PANEL_ID} .zgx-seg button:hover {
  background: rgba(15, 23, 42, 0.06);
}

#${PANEL_ID} .zgx-seg button[data-active="1"],
html[data-zgx-scheme="light"] #${PANEL_ID} .zgx-seg button[data-active="1"] {
  opacity: 1;
  background: var(--zgx-accent, #2f71e3);
  color: #ffffff;
  box-shadow: 0 2px 8px -2px var(--zgx-accent-glow, rgba(47, 113, 227, 0.45));
}

#${PANEL_ID} .zgx-swatches {
  display: flex;
  align-items: center;
  gap: 8px;
}

#${PANEL_ID} .zgx-swatch {
  width: 22px;
  height: 22px;
  border-radius: 999px;
  border: 2px solid transparent;
  padding: 0;
  cursor: pointer;
  transition: transform 140ms ease, border-color 140ms ease, box-shadow 140ms ease;
}

#${PANEL_ID} .zgx-swatch:hover {
  transform: scale(1.1);
}

#${PANEL_ID} .zgx-swatch[data-active="1"] {
  border-color: #ffffff;
  box-shadow: 0 0 0 2px rgba(47, 113, 227, 0.45);
}

html[data-zgx-scheme="light"] #${PANEL_ID} .zgx-swatch[data-active="1"] {
  border-color: #0f172a;
}

#${PANEL_ID} .zgx-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 0;
  font-size: 12px;
}

#${PANEL_ID} .zgx-switch {
  position: relative;
  width: 34px;
  height: 19px;
  border-radius: 999px;
  border: 1px solid rgba(209, 222, 237, 0.16);
  background: rgba(255, 255, 255, 0.12);
  padding: 0;
  cursor: pointer;
  transition: background-color 160ms ease, border-color 160ms ease;
  flex: none;
}

html[data-zgx-scheme="light"] #${PANEL_ID} .zgx-switch {
  background: rgba(15, 23, 42, 0.14);
  border-color: rgba(15, 23, 42, 0.14);
}

#${PANEL_ID} .zgx-switch::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 13px;
  height: 13px;
  border-radius: 999px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
  transition: transform 160ms ease;
}

#${PANEL_ID} .zgx-switch[aria-checked="true"],
html[data-zgx-scheme="light"] #${PANEL_ID} .zgx-switch[aria-checked="true"] {
  background: var(--zgx-accent, #2f71e3);
  border-color: transparent;
}

#${PANEL_ID} .zgx-switch[aria-checked="true"]::after {
  transform: translateX(15px);
}

#${PANEL_ID} .zgx-body[data-disabled="1"] {
  opacity: 0.42;
  pointer-events: none;
}

#${PANEL_ID} .zgx-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(209, 222, 237, 0.08);
  font-size: 11px;
  opacity: 0.65;
}

html[data-zgx-scheme="light"] #${PANEL_ID} .zgx-foot {
  border-top-color: rgba(30, 58, 95, 0.08);
}

#${PANEL_ID} .zgx-reset {
  border: none;
  background: transparent;
  color: inherit;
  font-size: 11px;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 6px;
  transition: background-color 120ms ease;
}

#${PANEL_ID} .zgx-reset:hover {
  background: rgba(255, 255, 255, 0.10);
}

html[data-zgx-scheme="light"] #${PANEL_ID} .zgx-reset:hover {
  background: rgba(15, 23, 42, 0.08);
}

#${PANEL_ID} .zgx-slider-wrap {
  margin-top: 8px;
  padding: 6px 8px 7px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(209, 222, 237, 0.07);
  transition: opacity 160ms ease;
}

html[data-zgx-scheme="light"] #${PANEL_ID} .zgx-slider-wrap {
  background: rgba(15, 23, 42, 0.035);
  border-color: rgba(30, 58, 95, 0.08);
}

#${PANEL_ID} .zgx-slider-wrap[data-disabled="1"] {
  opacity: 0.38;
  pointer-events: none;
}

#${PANEL_ID} .zgx-slider-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  margin-bottom: 5px;
}

#${PANEL_ID} .zgx-slider-val {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 10.5px;
  padding: 1px 5px;
  border-radius: 5px;
  background: rgba(209, 222, 237, 0.10);
  opacity: 0.9;
}

html[data-zgx-scheme="light"] #${PANEL_ID} .zgx-slider-val {
  background: rgba(30, 58, 95, 0.08);
}

#${PANEL_ID} .zgx-slider {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: rgba(209, 222, 237, 0.18);
  outline: none;
  cursor: pointer;
}

html[data-zgx-scheme="light"] #${PANEL_ID} .zgx-slider {
  background: rgba(30, 58, 95, 0.16);
}

#${PANEL_ID} .zgx-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 13px;
  height: 13px;
  border-radius: 999px;
  background: #ffffff;
  border: 2px solid var(--zgx-accent, #2f71e3);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
  cursor: pointer;
  transition: transform 120ms ease;
}

#${PANEL_ID} .zgx-slider::-webkit-slider-thumb:hover {
  transform: scale(1.12);
}

#${PANEL_ID} .zgx-slider::-moz-range-thumb {
  width: 13px;
  height: 13px;
  border-radius: 999px;
  background: #ffffff;
  border: 2px solid var(--zgx-accent, #2f71e3);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
  cursor: pointer;
}

@media (prefers-reduced-motion: reduce) {
  #${SNOW_ROOT_ID} {
    display: none !important;
  }
  html[data-zgx-active="1"] [data-composer-card][data-zgx-typing="1"]::before,
  html[data-zgx-active="1"] [data-composer-card][data-zgx-typing="1"]::after {
    animation: none !important;
  }
}
`;

  /**
   * Lightweight Zero-Gravity Snowfall + Typing Frost Sparkle Canvas Engine.
   * Pauses automatically when tab is hidden or both snowfall=0 and no active frost sparkles remain.
   */
  function createSnowEngine(doc) {
    const root = doc.createElement("div");
    root.id = SNOW_ROOT_ID;
    root.setAttribute("aria-hidden", "true");
    const canvas = doc.createElement("canvas");
    root.appendChild(canvas);
    doc.body.appendChild(root);

    const ctx2d = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let lastTime = 0;
    let level = 0;
    let isDark = true;
    let flakes = [];
    let sparkles = [];
    let disposed = false;

    const COUNTS = [0, 30, 68, 130];
    const MAX_SPARKLES = 48;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(window.innerWidth || 0, 1);
      height = Math.max(window.innerHeight || 0, 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      if (ctx2d) ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnFlake(randomY) {
      const layer = Math.random(); // 0 = far bokeh, 1 = near crystal
      const radius = layer < 0.55 ? 0.9 + Math.random() * 1.1 : layer < 0.88 ? 1.8 + Math.random() * 1.4 : 2.8 + Math.random() * 1.8;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -12 - Math.random() * 40,
        r: radius,
        // Micro-gravity slow descent
        vy: 10 + layer * 24 + Math.random() * 8,
        vx: (Math.random() - 0.5) * 8,
        swayAmp: 8 + Math.random() * 20,
        swaySpeed: 0.4 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.24 + layer * 0.52,
        crystal: layer > 0.86,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.6,
      };
    }

    function syncCount() {
      const target = COUNTS[level] || 0;
      while (flakes.length < target) flakes.push(spawnFlake(true));
      if (flakes.length > target) flakes.length = target;
    }

    function syncVisibility() {
      const active = level > 0 || sparkles.length > 0;
      root.setAttribute("data-visible", active ? "1" : "0");
    }

    function drawCrystal(x, y, r, rot, alpha) {
      ctx2d.save();
      ctx2d.translate(x, y);
      ctx2d.rotate(rot);
      ctx2d.strokeStyle = isDark
        ? `rgba(218, 232, 248, ${alpha.toFixed(3)})`
        : `rgba(110, 152, 206, ${(alpha * 0.85).toFixed(3)})`;
      ctx2d.lineWidth = 0.85;
      ctx2d.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        const dx = Math.cos(a) * r * 1.5;
        const dy = Math.sin(a) * r * 1.5;
        ctx2d.moveTo(-dx, -dy);
        ctx2d.lineTo(dx, dy);
      }
      ctx2d.stroke();
      ctx2d.restore();
    }

    function drawIceStar(s, alpha) {
      ctx2d.save();
      ctx2d.translate(s.x, s.y);
      ctx2d.rotate(s.rot);
      const r = s.r;
      const color = isDark
        ? (s.tint ? `rgba(165, 224, 255, ${alpha.toFixed(3)})` : `rgba(240, 248, 255, ${alpha.toFixed(3)})`)
        : (s.tint ? `rgba(37, 130, 235, ${(alpha * 0.9).toFixed(3)})` : `rgba(96, 165, 250, ${(alpha * 0.92).toFixed(3)})`);
      ctx2d.strokeStyle = color;
      ctx2d.lineWidth = s.rim ? 1.1 : 0.9;
      ctx2d.lineCap = "round";
      ctx2d.beginPath();
      // 4-point diamond glint
      ctx2d.moveTo(-r, 0);
      ctx2d.lineTo(r, 0);
      ctx2d.moveTo(0, -r);
      ctx2d.lineTo(0, r);
      // subtle diagonal ice rays
      const d = r * 0.48;
      ctx2d.moveTo(-d, -d);
      ctx2d.lineTo(d, d);
      ctx2d.moveTo(d, -d);
      ctx2d.lineTo(-d, d);
      ctx2d.stroke();

      ctx2d.beginPath();
      ctx2d.arc(0, 0, Math.max(0.8, r * 0.24), 0, Math.PI * 2);
      ctx2d.fillStyle = isDark
        ? `rgba(255, 255, 255, ${Math.min(1, alpha * 1.15).toFixed(3)})`
        : `rgba(59, 130, 246, ${alpha.toFixed(3)})`;
      ctx2d.fill();
      ctx2d.restore();
    }

    function frame(now) {
      if (disposed || doc.hidden || (level === 0 && sparkles.length === 0)) {
        rafId = 0;
        if (ctx2d && level === 0 && sparkles.length === 0) ctx2d.clearRect(0, 0, width, height);
        syncVisibility();
        return;
      }
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.06) : 0.016;
      lastTime = now;

      if (ctx2d) {
        ctx2d.clearRect(0, 0, width, height);
        const t = now * 0.001;
        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          f.y += f.vy * dt;
          f.x += (f.vx + Math.sin(t * f.swaySpeed + f.phase) * f.swayAmp) * dt;
          f.rot += f.vRot * dt;

          if (f.y > height + 16) {
            flakes[i] = spawnFlake(false);
            continue;
          }
          if (f.x < -20) f.x = width + 20;
          else if (f.x > width + 20) f.x = -20;

          if (f.crystal) {
            drawCrystal(f.x, f.y, f.r, f.rot, f.alpha);
          } else {
            ctx2d.beginPath();
            ctx2d.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx2d.fillStyle = isDark
              ? `rgba(212, 226, 244, ${f.alpha.toFixed(3)})`
              : `rgba(128, 168, 218, ${(f.alpha * 0.72).toFixed(3)})`;
            ctx2d.fill();
          }
        }

        // Update and render typing frost sparkles
        for (let i = sparkles.length - 1; i >= 0; i--) {
          const s = sparkles[i];
          s.age += dt;
          if (s.age >= s.life) {
            sparkles.splice(i, 1);
            continue;
          }
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.vx *= 0.96;
          s.vy *= 0.96;
          s.rot += s.vRot * dt;
          const p = s.age / s.life;
          // Sharp crystalline twinkle envelope
          const twinkle = 0.72 + 0.28 * Math.sin(s.age * 24 + s.phase);
          const alpha = (p < 0.18 ? p / 0.18 : 1 - (p - 0.18) / 0.82) * s.peakAlpha * twinkle;
          if (alpha > 0.01) drawIceStar(s, alpha);
        }
      }

      if (level === 0 && sparkles.length === 0) {
        rafId = 0;
        if (ctx2d) ctx2d.clearRect(0, 0, width, height);
        syncVisibility();
        return;
      }
      rafId = window.requestAnimationFrame(frame);
    }

    function start() {
      if (disposed || doc.hidden || rafId || (level === 0 && sparkles.length === 0)) return;
      lastTime = 0;
      rafId = window.requestAnimationFrame(frame);
    }

    function stop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (ctx2d) ctx2d.clearRect(0, 0, width, height);
    }

    const onVisibility = () => {
      if (doc.hidden) stop();
      else start();
    };
    const onResize = () => resize();

    resize();
    window.addEventListener("resize", onResize, { passive: true });
    doc.addEventListener("visibilitychange", onVisibility);

    return {
      update(nextLevel, dark) {
        level = Math.max(0, Math.min(3, Number(nextLevel) || 0));
        isDark = !!dark;
        syncCount();
        syncVisibility();
        if (level > 0 || sparkles.length > 0) start();
        else stop();
      },
      /** Spawn subtle ice-crystal sparkles at the typing caret and composer snow rim. */
      burst(x, y, cardRect) {
        if (disposed || doc.hidden) return;
        const count = 3;
        for (let i = 0; i < count; i++) {
          if (sparkles.length >= MAX_SPARKLES) sparkles.shift();
          sparkles.push({
            x: x + (Math.random() - 0.5) * 14,
            y: y + (Math.random() - 0.5) * 10,
            vx: (Math.random() - 0.5) * 26,
            vy: -10 - Math.random() * 20,
            r: 2.2 + Math.random() * 2.4,
            rot: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 2.4,
            age: 0,
            life: 0.42 + Math.random() * 0.28,
            peakAlpha: 0.72 + Math.random() * 0.26,
            phase: Math.random() * Math.PI * 2,
            tint: Math.random() > 0.45,
            rim: false,
          });
        }
        // Subtle frost glint directly on the top snow cap above the caret
        if (cardRect && cardRect.width > 40) {
          if (sparkles.length >= MAX_SPARKLES) sparkles.shift();
          const rimX = Math.max(cardRect.left + 18, Math.min(cardRect.right - 18, x + (Math.random() - 0.5) * 32));
          sparkles.push({
            x: rimX,
            y: cardRect.top - 1 + (Math.random() - 0.5) * 3,
            vx: (Math.random() - 0.5) * 10,
            vy: -6 - Math.random() * 10,
            r: 3.0 + Math.random() * 2.2,
            rot: 0,
            vRot: (Math.random() - 0.5) * 1.4,
            age: 0,
            life: 0.52 + Math.random() * 0.24,
            peakAlpha: 0.88,
            phase: Math.random() * Math.PI * 2,
            tint: true,
            rim: true,
          });
        }
        syncVisibility();
        start();
      },
      clearSparkles() {
        sparkles.length = 0;
        syncVisibility();
        if (level === 0) stop();
      },
      dispose() {
        disposed = true;
        sparkles.length = 0;
        stop();
        window.removeEventListener("resize", onResize);
        doc.removeEventListener("visibilitychange", onVisibility);
        root.remove();
      },
    };
  }

  /** Build the compact floating snowflake trigger & control popover. */
  function createControlPanel(doc, controller) {
    const lang = detectLang();
    const t = I18N[lang];
    let open = false;

    const fab = doc.createElement("button");
    fab.id = FAB_ID;
    fab.type = "button";
    fab.title = t.fabTitle;
    fab.setAttribute("aria-label", t.fabTitle);
    fab.setAttribute("aria-expanded", "false");
    fab.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="12" y1="2.5" x2="12" y2="21.5"/>
      <line x1="3.8" y1="7.2" x2="20.2" y2="16.8"/>
      <line x1="20.2" y1="7.2" x2="3.8" y2="16.8"/>
      <polyline points="9.5,5 12,7.2 14.5,5"/>
      <polyline points="9.5,19 12,16.8 14.5,19"/>
      <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/>
    </svg>`;

    const panel = doc.createElement("div");
    panel.id = PANEL_ID;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", t.title);
    panel.setAttribute("data-open", "0");

    panel.innerHTML = `
      <div class="zgx-head">
        <div>
          <div class="zgx-title">${t.title}</div>
          <div class="zgx-sub">${t.subtitle}</div>
        </div>
        <button type="button" class="zgx-switch" data-role="enabled" role="switch" aria-checked="true" aria-label="${t.master}"></button>
      </div>
      <div class="zgx-body" data-role="body">
        <div class="zgx-section">
          <div class="zgx-label"><span>${t.preset}</span></div>
          <div class="zgx-seg" data-group="preset">
            <button type="button" data-val="midnight">${t.presets.midnight}</button>
            <button type="button" data-val="aurora">${t.presets.aurora}</button>
            <button type="button" data-val="frost">${t.presets.frost}</button>
            <button type="button" data-val="auto">${t.presets.auto}</button>
          </div>
        </div>
        <div class="zgx-section">
          <div class="zgx-label"><span>${t.snowCap}</span></div>
          <div class="zgx-seg" data-group="snowCap">
            <button type="button" data-val="minimal">${t.caps.minimal}</button>
            <button type="button" data-val="cozy">${t.caps.cozy}</button>
            <button type="button" data-val="off">${t.caps.off}</button>
          </div>
          <div class="zgx-slider-wrap" data-role="snowDepthWrap">
            <div class="zgx-slider-head">
              <span>${t.snowDepth}</span>
              <span class="zgx-slider-val" data-role="snowDepthVal">100%</span>
            </div>
            <input
              type="range"
              class="zgx-slider"
              data-role="snowDepth"
              min="0.5"
              max="2.2"
              step="0.1"
              value="1.0"
              aria-label="${t.snowDepth}"
            />
          </div>
        </div>
        <div class="zgx-section">
          <div class="zgx-label"><span>${t.snowfall}</span></div>
          <div class="zgx-seg" data-group="snowfall">
            <button type="button" data-val="0">${t.falls[0]}</button>
            <button type="button" data-val="1">${t.falls[1]}</button>
            <button type="button" data-val="2">${t.falls[2]}</button>
            <button type="button" data-val="3">${t.falls[3]}</button>
          </div>
        </div>
        <div class="zgx-section">
          <div class="zgx-label"><span>${t.accent}</span></div>
          <div class="zgx-swatches" data-group="accent">
            ${Object.values(ACCENTS)
              .map(
                (a) =>
                  `<button type="button" class="zgx-swatch" data-val="${a.id}" style="background:${a.swatch}" aria-label="${a.id}"></button>`,
              )
              .join("")}
          </div>
        </div>
        <div class="zgx-row">
          <span>${t.typingFrost}</span>
          <button type="button" class="zgx-switch" data-role="typingFrost" role="switch" aria-checked="true" aria-label="${t.typingFrost}"></button>
        </div>
        <div class="zgx-row">
          <span>${t.auroraVeil}</span>
          <button type="button" class="zgx-switch" data-role="auroraVeil" role="switch" aria-checked="true" aria-label="${t.auroraVeil}"></button>
        </div>
        <div class="zgx-row">
          <span>${t.frostRim}</span>
          <button type="button" class="zgx-switch" data-role="frostRim" role="switch" aria-checked="true" aria-label="${t.frostRim}"></button>
        </div>
      </div>
      <div class="zgx-foot">
        <span>v${VERSION}</span>
        <button type="button" class="zgx-reset" data-role="reset">${t.reset}</button>
      </div>
    `;

    function setOpen(next) {
      open = !!next;
      panel.setAttribute("data-open", open ? "1" : "0");
      fab.setAttribute("aria-expanded", open ? "true" : "false");
    }

    const onFabClick = (e) => {
      e.stopPropagation();
      setOpen(!open);
    };

    const onPanelClick = (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const role = btn.getAttribute("data-role");
      if (role === "enabled") {
        controller.update({ enabled: !controller.settings.enabled });
        return;
      }
      if (role === "typingFrost") {
        controller.update({ typingFrost: !controller.settings.typingFrost });
        return;
      }
      if (role === "auroraVeil") {
        controller.update({ auroraVeil: !controller.settings.auroraVeil });
        return;
      }
      if (role === "frostRim") {
        controller.update({ frostRim: !controller.settings.frostRim });
        return;
      }
      if (role === "reset") {
        controller.reset();
        return;
      }
      const group = btn.parentElement && btn.parentElement.getAttribute("data-group");
      const val = btn.getAttribute("data-val");
      if (!group || val === null) return;
      if (group === "preset") controller.update({ preset: val });
      else if (group === "snowCap") controller.update({ snowCap: val });
      else if (group === "snowfall") controller.update({ snowfall: Number(val) });
      else if (group === "accent") controller.update({ accent: val });
    };

    const onPanelInput = (e) => {
      const input = e.target;
      if (!input || input.getAttribute("data-role") !== "snowDepth") return;
      controller.update({ snowDepth: Number(input.value) });
    };

    const onOutsidePointer = (e) => {
      if (!open) return;
      if (panel.contains(e.target) || fab.contains(e.target)) return;
      setOpen(false);
    };

    const onKeyDown = (e) => {
      if (open && e.key === "Escape") setOpen(false);
    };

    fab.addEventListener("click", onFabClick);
    panel.addEventListener("click", onPanelClick);
    panel.addEventListener("input", onPanelInput);
    doc.addEventListener("pointerdown", onOutsidePointer, true);
    doc.addEventListener("keydown", onKeyDown);

    doc.body.appendChild(fab);
    doc.body.appendChild(panel);

    return {
      render(s) {
        fab.setAttribute("data-enabled", s.enabled ? "1" : "0");
        const enabledBtn = panel.querySelector('[data-role="enabled"]');
        if (enabledBtn) enabledBtn.setAttribute("aria-checked", String(!!s.enabled));
        const bodyEl = panel.querySelector('[data-role="body"]');
        if (bodyEl) bodyEl.setAttribute("data-disabled", s.enabled ? "0" : "1");
        const typingBtn = panel.querySelector('[data-role="typingFrost"]');
        if (typingBtn) typingBtn.setAttribute("aria-checked", String(!!s.typingFrost));
        const auroraBtn = panel.querySelector('[data-role="auroraVeil"]');
        if (auroraBtn) auroraBtn.setAttribute("aria-checked", String(!!s.auroraVeil));
        const rimBtn = panel.querySelector('[data-role="frostRim"]');
        if (rimBtn) rimBtn.setAttribute("aria-checked", String(!!s.frostRim));

        const depthWrap = panel.querySelector('[data-role="snowDepthWrap"]');
        if (depthWrap) depthWrap.setAttribute("data-disabled", s.snowCap === "off" ? "1" : "0");
        const depthSlider = panel.querySelector('[data-role="snowDepth"]');
        if (depthSlider && Number(depthSlider.value) !== s.snowDepth) {
          depthSlider.value = String(s.snowDepth);
        }
        const depthVal = panel.querySelector('[data-role="snowDepthVal"]');
        if (depthVal) depthVal.textContent = `${Math.round(s.snowDepth * 100)}%`;

        panel.querySelectorAll('[data-group="preset"] button').forEach((b) => {
          b.setAttribute("data-active", b.getAttribute("data-val") === s.preset ? "1" : "0");
        });
        panel.querySelectorAll('[data-group="snowCap"] button').forEach((b) => {
          b.setAttribute("data-active", b.getAttribute("data-val") === s.snowCap ? "1" : "0");
        });
        panel.querySelectorAll('[data-group="snowfall"] button').forEach((b) => {
          b.setAttribute("data-active", Number(b.getAttribute("data-val")) === s.snowfall ? "1" : "0");
        });
        panel.querySelectorAll('[data-group="accent"] button').forEach((b) => {
          b.setAttribute("data-active", b.getAttribute("data-val") === s.accent ? "1" : "0");
        });
      },
      dispose() {
        fab.removeEventListener("click", onFabClick);
        panel.removeEventListener("click", onPanelClick);
        panel.removeEventListener("input", onPanelInput);
        doc.removeEventListener("pointerdown", onOutsidePointer, true);
        doc.removeEventListener("keydown", onKeyDown);
        fab.remove();
        panel.remove();
      },
    };
  }

  /**
   * DSH Client Plugin entry point.
   * Integrates with `ctx.theme` (overrideTokens + theme/change) and cleans up
   * everything deterministically through `ctx.effect`.
   */
  function apply(ctx) {
    if (typeof document === "undefined") return;

    const doc = document;
    const html = doc.documentElement;
    const settings = readSettings();
    const listeners = new Set();

    let tokenDispose = null;
    let fallbackVars = [];
    let schemeObserver = null;
    let desiredForcedScheme = null; // "dark" | "light" | null

    function readHostScheme() {
      try {
        const snap = ctx && ctx.theme && typeof ctx.theme.getTheme === "function" ? ctx.theme.getTheme() : null;
        if (snap && snap.active && (snap.active.colorScheme === "dark" || snap.active.colorScheme === "light")) {
          return snap.active.colorScheme;
        }
      } catch {
        // Ignore if host runtime shape differs.
      }
      return doc.body.hasAttribute("data-ds-dark-theme") ? "dark" : "light";
    }

    function resolvedScheme() {
      if (!settings.enabled) return readHostScheme();
      if (settings.preset === "midnight" || settings.preset === "aurora") return "dark";
      if (settings.preset === "frost") return "light";
      return readHostScheme();
    }

    function stopSchemeGuard() {
      if (schemeObserver) {
        schemeObserver.disconnect();
        schemeObserver = null;
      }
      desiredForcedScheme = null;
    }

    function enforceScheme(scheme) {
      if (scheme === "dark") {
        if (!doc.body.hasAttribute("data-ds-dark-theme")) doc.body.setAttribute("data-ds-dark-theme", "");
        html.style.colorScheme = "dark";
      } else {
        if (doc.body.hasAttribute("data-ds-dark-theme")) doc.body.removeAttribute("data-ds-dark-theme");
        html.style.colorScheme = "light";
      }
    }

    function startSchemeGuard(scheme) {
      desiredForcedScheme = scheme;
      enforceScheme(scheme);
      if (schemeObserver) return;
      schemeObserver = new MutationObserver(() => {
        if (!desiredForcedScheme) return;
        const hasDark = doc.body.hasAttribute("data-ds-dark-theme");
        if (desiredForcedScheme === "dark" && !hasDark) enforceScheme("dark");
        else if (desiredForcedScheme === "light" && hasDark) enforceScheme("light");
      });
      schemeObserver.observe(doc.body, { attributes: true, attributeFilter: ["data-ds-dark-theme"] });
    }

    function clearTokens() {
      if (tokenDispose) {
        try {
          tokenDispose();
        } catch {
          // Ignore disposer errors on teardown.
        }
        tokenDispose = null;
      }
      for (let i = 0; i < fallbackVars.length; i++) {
        doc.body.style.removeProperty(fallbackVars[i]);
      }
      fallbackVars = [];
    }

    function applyTokens() {
      clearTokens();
      if (!settings.enabled) return;

      const pairs = buildTokenPairs(settings);
      if (ctx && ctx.theme && typeof ctx.theme.overrideTokens === "function") {
        tokenDispose = ctx.theme.overrideTokens(PLUGIN_ID, pairs);
      } else {
        // Graceful fallback for older DSH versions without overrideTokens
        const scheme = resolvedScheme();
        for (const [name, pair] of Object.entries(pairs)) {
          doc.body.style.setProperty(name, pair[scheme]);
          fallbackVars.push(name);
        }
      }
    }

    const style = doc.createElement("style");
    style.id = STYLE_ID;
    style.textContent = STYLE_TEXT;
    doc.head.appendChild(style);

    const aurora = doc.createElement("div");
    aurora.id = AURORA_ID;
    aurora.setAttribute("aria-hidden", "true");
    doc.body.appendChild(aurora);

    const snowEngine = createSnowEngine(doc);

    // Track active typing state per composer card (cleared after idle or teardown)
    const typingTimers = new WeakMap();
    const activeTypingCards = new Set();
    let measureCtx = null;

    function clearTypingState() {
      activeTypingCards.forEach((card) => {
        const timer = typingTimers.get(card);
        if (timer) clearTimeout(timer);
        typingTimers.delete(card);
        card.removeAttribute("data-zgx-typing");
      });
      activeTypingCards.clear();
      snowEngine.clearSparkles();
    }

    function findComposerCard(target) {
      if (!target || typeof target.closest !== "function") return null;
      return target.closest('[data-composer-card], [class*="InputBar"][class*="card"]');
    }

    /** Compute screen coordinates near the active typing caret (supports Lexical contenteditable & textarea). */
    function resolveCaretPoint(target, cardRect) {
      try {
        if (target && (target.tagName === "TEXTAREA" || target.tagName === "INPUT")) {
          const rect = target.getBoundingClientRect();
          const style = window.getComputedStyle(target);
          const padLeft = parseFloat(style.paddingLeft) || 0;
          const padTop = parseFloat(style.paddingTop) || 0;
          const lineHeight = parseFloat(style.lineHeight) || (parseFloat(style.fontSize) || 14) * 1.45;
          const pos = typeof target.selectionStart === "number" ? target.selectionStart : target.value.length;
          const before = String(target.value || "").slice(0, pos);
          const lines = before.split("\n");
          const currentLine = lines[lines.length - 1] || "";
          if (!measureCtx) {
            const c = doc.createElement("canvas");
            measureCtx = c.getContext("2d");
          }
          let textWidth = 0;
          if (measureCtx) {
            measureCtx.font = `${style.fontWeight || 400} ${style.fontSize || "14px"} ${style.fontFamily || "sans-serif"}`;
            textWidth = measureCtx.measureText(currentLine).width;
          }
          const innerW = Math.max(20, rect.width - padLeft * 2);
          const wrappedLines = Math.floor(textWidth / innerW);
          const x = Math.min(rect.right - 16, rect.left + padLeft + (textWidth % innerW));
          const y = Math.min(
            rect.bottom - 8,
            rect.top + padTop + (lines.length - 1 + wrappedLines + 0.5) * lineHeight - (target.scrollTop || 0),
          );
          return { x, y };
        }

        const sel = window.getSelection && window.getSelection();
        if (sel && sel.rangeCount > 0) {
          const range = sel.getRangeAt(0).cloneRange();
          range.collapse(false);
          const rects = range.getClientRects();
          const r = rects.length > 0 ? rects[rects.length - 1] : range.getBoundingClientRect();
          if (r && (r.left > 0 || r.top > 0) && r.top >= cardRect.top - 12 && r.top <= cardRect.bottom + 12) {
            return { x: r.right || r.left, y: r.top + (r.height || 18) * 0.5 };
          }
        }
      } catch {
        // Fallback to card center-left below.
      }
      return {
        x: cardRect.left + Math.min(cardRect.width * 0.45, 220) + (Math.random() - 0.5) * 80,
        y: cardRect.top + Math.min(cardRect.height * 0.48, 56),
      };
    }

    let lastBurstAt = 0;
    const triggerTypingFrost = (target) => {
      if (!settings.enabled || !settings.typingFrost) return;
      const card = findComposerCard(target);
      if (!card) return;

      card.setAttribute("data-zgx-typing", "1");
      activeTypingCards.add(card);
      const prevTimer = typingTimers.get(card);
      if (prevTimer) clearTimeout(prevTimer);
      typingTimers.set(
        card,
        setTimeout(() => {
          card.removeAttribute("data-zgx-typing");
          activeTypingCards.delete(card);
          typingTimers.delete(card);
        }, 620),
      );

      const now = performance.now ? performance.now() : Date.now();
      if (now - lastBurstAt < 45) return;
      lastBurstAt = now;

      const cardRect = card.getBoundingClientRect();
      const pt = resolveCaretPoint(target, cardRect);
      snowEngine.burst(pt.x, pt.y, cardRect);
    };

    const onComposerInput = (e) => {
      triggerTypingFrost(e.target);
    };

    const onComposerKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Shift" || e.key === "CapsLock" || e.key === "Tab" || e.key === "Escape") return;
      triggerTypingFrost(e.target);
    };

    doc.addEventListener("input", onComposerInput, true);
    doc.addEventListener("keydown", onComposerKeyDown, true);

    function notify() {
      const snapshot = { ...settings };
      listeners.forEach((fn) => {
        try {
          fn(snapshot);
        } catch {
          // Keep notifying remaining listeners.
        }
      });
    }

    function syncAll() {
      writeSettings(settings);
      const scheme = resolvedScheme();

      if (settings.enabled) {
        html.setAttribute("data-zgx-active", "1");
        html.setAttribute("data-zgx-preset", settings.preset);
        html.setAttribute("data-zgx-scheme", scheme);
        html.setAttribute("data-zgx-cap", settings.snowCap);
        html.setAttribute("data-zgx-aurora", settings.auroraVeil ? "1" : "0");
        html.setAttribute("data-zgx-frost-rim", settings.frostRim ? "1" : "0");
        html.setAttribute("data-zgx-typing-frost", settings.typingFrost ? "1" : "0");
        html.style.setProperty("--zgx-cap-scale", String(settings.snowDepth));

        if (!settings.typingFrost) clearTypingState();

        applyTokens();

        if (settings.preset === "midnight" || settings.preset === "aurora") {
          startSchemeGuard("dark");
        } else if (settings.preset === "frost") {
          startSchemeGuard("light");
        } else {
          stopSchemeGuard();
          enforceScheme(readHostScheme());
        }

        snowEngine.update(settings.snowfall, scheme === "dark");
      } else {
        stopSchemeGuard();
        clearTokens();
        clearTypingState();
        html.removeAttribute("data-zgx-active");
        html.removeAttribute("data-zgx-preset");
        html.setAttribute("data-zgx-scheme", readHostScheme());
        html.removeAttribute("data-zgx-cap");
        html.removeAttribute("data-zgx-aurora");
        html.removeAttribute("data-zgx-frost-rim");
        html.removeAttribute("data-zgx-typing-frost");
        html.style.removeProperty("--zgx-cap-scale");
        enforceScheme(readHostScheme());
        snowEngine.update(0, readHostScheme() === "dark");
      }

      notify();
    }

    const controller = {
      version: VERSION,
      get settings() {
        return { ...settings };
      },
      subscribe(fn) {
        listeners.add(fn);
        fn({ ...settings });
        return () => listeners.delete(fn);
      },
      update(patch) {
        if (!patch || typeof patch !== "object") return;
        if (typeof patch.enabled === "boolean") settings.enabled = patch.enabled;
        if (["midnight", "aurora", "frost", "auto"].includes(patch.preset)) settings.preset = patch.preset;
        if (["minimal", "cozy", "off"].includes(patch.snowCap)) settings.snowCap = patch.snowCap;
        if (patch.snowDepth !== undefined) settings.snowDepth = clampSnowDepth(patch.snowDepth);
        if ([0, 1, 2, 3].includes(Number(patch.snowfall))) settings.snowfall = Number(patch.snowfall);
        if (Object.prototype.hasOwnProperty.call(ACCENTS, patch.accent)) settings.accent = patch.accent;
        if (typeof patch.auroraVeil === "boolean") settings.auroraVeil = patch.auroraVeil;
        if (typeof patch.frostRim === "boolean") settings.frostRim = patch.frostRim;
        if (typeof patch.typingFrost === "boolean") settings.typingFrost = patch.typingFrost;
        syncAll();
      },
      reset() {
        Object.assign(settings, DEFAULTS);
        syncAll();
      },
    };

    const panel = createControlPanel(doc, controller);
    controller.subscribe((snapshot) => panel.render(snapshot));

    let themeUnsub = null;
    if (ctx && typeof ctx.on === "function") {
      themeUnsub = ctx.on("theme/change", () => {
        if (!settings.enabled || settings.preset === "auto") {
          const scheme = resolvedScheme();
          html.setAttribute("data-zgx-scheme", scheme);
          if (settings.enabled) {
            if (!ctx.theme || typeof ctx.theme.overrideTokens !== "function") applyTokens();
            snowEngine.update(settings.snowfall, scheme === "dark");
          }
        } else if (desiredForcedScheme) {
          enforceScheme(desiredForcedScheme);
        }
      });
    }

    syncAll();
    window.__dshZeroGXmas = controller;

    const cleanup = () => {
      doc.removeEventListener("input", onComposerInput, true);
      doc.removeEventListener("keydown", onComposerKeyDown, true);
      clearTypingState();
      if (typeof themeUnsub === "function") themeUnsub();
      stopSchemeGuard();
      clearTokens();
      snowEngine.dispose();
      panel.dispose();
      aurora.remove();
      style.remove();
      html.removeAttribute("data-zgx-active");
      html.removeAttribute("data-zgx-preset");
      html.removeAttribute("data-zgx-scheme");
      html.removeAttribute("data-zgx-cap");
      html.removeAttribute("data-zgx-aurora");
      html.removeAttribute("data-zgx-frost-rim");
      html.removeAttribute("data-zgx-typing-frost");
      html.style.removeProperty("--zgx-cap-scale");
      enforceScheme(readHostScheme());
      try {
        delete window.__dshZeroGXmas;
      } catch {
        window.__dshZeroGXmas = undefined;
      }
    };

    if (ctx && typeof ctx.effect === "function") {
      ctx.effect(() => cleanup, "dsh-zero-g-xmas-ui: lifecycle");
    }
    return cleanup;
  }

  const pluginExports = {
    name: PLUGIN_ID,
    version: VERSION,
    inject: ["theme"],
    DEFAULTS,
    ACCENTS,
    BASE_SCHEMES,
    buildTokenPairs,
    apply,
  };

  if (
    typeof globalScope !== "undefined" &&
    globalScope.__ModuleLoader__ &&
    typeof globalScope.__ModuleLoader__.load === "function"
  ) {
    globalScope.__ModuleLoader__.load({
      id: PLUGIN_ID,
      factory: () => {
        const exportsObj = { ...pluginExports };
        Object.defineProperty(exportsObj, Symbol.toStringTag, { value: "Module" });
        return exportsObj;
      },
    });
  } else if (typeof module !== "undefined" && module.exports) {
    module.exports = pluginExports;
  } else if (typeof globalScope !== "undefined") {
    globalScope.__dshZeroGXmasModule = pluginExports;
  }
})(typeof window !== "undefined" ? window : globalThis);
