(() => {
  if (typeof AGY !== 'object' || !AGY.mod) return;
  if (typeof window.__AGY_FRAMES_DESTROY__ === 'function') {
    try { window.__AGY_FRAMES_DESTROY__(); } catch (e) {}
  }

  const USER_FRAME_STYLES = ['dragon', 'owl', 'cat', 'infernal', 'xianxia', 'gothic', 'cyber', 'theme'];
  const AI_FRAME_STYLES = [
    'hogwarts_cobble', 'forbidden_forest', 'gothic_graveyard', 'hogwarts_express',
    'mini_battlefield', 'pixel_meadow', 'xianxia_clouds',
    'gothic_arch', 'celestial_jade', 'arcane_rune', 'gilded_scroll', 'clean'
  ];
  const INPUT_FRAME_STYLES = [
    'hogwarts_cobble', 'forbidden_forest', 'gothic_graveyard', 'hogwarts_express',
    'mini_battlefield', 'pixel_meadow', 'xianxia_clouds',
    'dragon_forge', 'xianxia_jade', 'sleek_glow', 'subtle_filigree',
    'glass', 'double_gold', 'neon_edge', 'spirit_rim', 'minimal'
  ];
  const TERRAIN_STYLE_KEYS = new Set([
    'hogwarts_cobble', 'forbidden_forest', 'gothic_graveyard', 'hogwarts_express',
    'mini_battlefield', 'pixel_meadow', 'xianxia_clouds'
  ]);
  const AI_WALKER_PACKS = ['mixed_party', 'retro_arcade', 'gothic_pixel'];
  const VALID_USER_FRAMES = new Set(USER_FRAME_STYLES);
  const VALID_AI_FRAMES = new Set(AI_FRAME_STYLES);
  const VALID_AI_WALKER_PACKS = new Set(AI_WALKER_PACKS);

  const FRAME_COLOR_PRESETS = [
    { key: 'theme', hex: '', i18n: 'frame.color.theme' },
    { key: '#a78bfa', hex: '#a78bfa', i18n: 'frame.color.violet' },
    { key: '#7dd3fc', hex: '#7dd3fc', i18n: 'frame.color.cyan' },
    { key: '#f97316', hex: '#f97316', i18n: 'frame.color.ember' },
    { key: '#ef4444', hex: '#ef4444', i18n: 'frame.color.crimson' },
    { key: '#fbbf24', hex: '#fbbf24', i18n: 'frame.color.gold' },
    { key: '#34d399', hex: '#34d399', i18n: 'frame.color.jade' },
    { key: '#f472b6', hex: '#f472b6', i18n: 'frame.color.rose' },
    { key: '#e2e8f0', hex: '#e2e8f0', i18n: 'frame.color.silver' }
  ];

  const DRAGON_TINT_PRESETS = {
    original: { hex: '#cbd5e1', hue: 0, targetHue: 0, sat: 100, bri: 100, isOriginal: true, i18n: 'frame.dragon.original' },
    violet:   { hex: '#a78bfa', hue: 0, targetHue: 262, sat: 112, bri: 104, sepia: 85, sepiaHue: 218, sepiaSat: 215, sepiaBri: 100, i18n: 'frame.dragon.violet' },
    ice:      { hex: '#38bdf8', hue: -62, targetHue: 200, sat: 124, bri: 112, sepia: 86, sepiaHue: 162, sepiaSat: 230, sepiaBri: 108, i18n: 'frame.dragon.ice' },
    jade:     { hex: '#34d399', hue: -118, targetHue: 144, sat: 118, bri: 108, sepia: 86, sepiaHue: 106, sepiaSat: 220, sepiaBri: 104, i18n: 'frame.dragon.jade' },
    gold:     { hex: '#fbbf24', hue: 145, targetHue: 47, sat: 138, bri: 118, sepia: 86, sepiaHue: 6, sepiaSat: 235, sepiaBri: 112, i18n: 'frame.dragon.gold' },
    fire:     { hex: '#f97316', hue: 112, targetHue: 24, sat: 146, bri: 110, sepia: 88, sepiaHue: -18, sepiaSat: 260, sepiaBri: 104, i18n: 'frame.dragon.fire' },
    crimson:  { hex: '#f43f5e', hue: 78, targetHue: 348, sat: 140, bri: 104, sepia: 90, sepiaHue: -48, sepiaSat: 275, sepiaBri: 98, i18n: 'frame.dragon.crimson' },
    silver:   { hex: '#e2e8f0', hue: 0, targetHue: 220, sat: 15, bri: 130, isSilver: true, i18n: 'frame.dragon.silver' }
  };

  function hexToRgb(hex, fallback = '167, 139, 250') {
    const m = String(hex || '').trim().match(/^#([0-9a-fA-F]{6})$/);
    if (!m) return fallback;
    const n = parseInt(m[1], 16);
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
  }

  function hueToHex(deg) {
    const h = ((deg % 360) + 360) % 360;
    const s = 0.82, l = 0.68;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    const toHex = (v) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  function hexToHsl(hex) {
    const m = String(hex || '').trim().match(/^#([0-9a-fA-F]{6})$/);
    if (!m) return { h: 262, s: 0.8, l: 0.7 };
    const n = parseInt(m[1], 16);
    const r = ((n >> 16) & 255) / 255;
    const g = ((n >> 8) & 255) / 255;
    const b = (n & 255) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0, s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return { h: ((h % 360) + 360) % 360, s, l };
  }

  function sanitizeColorChoice(raw) {
    const s = String(raw || '').trim();
    if (!s || s === 'theme') return 'theme';
    return /^#[0-9a-fA-F]{6}$/.test(s) ? s.toLowerCase() : 'theme';
  }

  function resolveAccentHex(choice, fallbackHex) {
    return choice && choice !== 'theme' && /^#[0-9a-fA-F]{6}$/.test(choice)
      ? choice
      : (fallbackHex || '#a78bfa');
  }

  function getDragonTintInfo(st, styleOverride) {
    const styleKey = styleOverride || (st && st.userFrameStyle) || 'dragon';
    const defaultHex = styleKey === 'owl' ? '#38bdf8' : (styleKey === 'cat' ? '#c084fc' : '#a78bfa');
    const tintKey = String(st && st.dragonTint || 'violet');
    if (tintKey === 'original') {
      const rgb = hexToRgb(defaultHex);
      return {
        key: 'original', hex: defaultHex, rgb, hue: 0, sat: 100, bri: 100,
        borderFilterCss: 'none',
        filterCss: `drop-shadow(0 2px 10px rgba(${rgb}, 0.48))`
      };
    }
    if (tintKey === 'custom') {
      const hue = Number.isFinite(Number(st.dragonHue)) ? Math.max(0, Math.min(360, Number(st.dragonHue))) : 0;
      const targetHue = (262 + hue) % 360;
      const hex = hueToHex(targetHue);
      const rgb = hexToRgb(hex);
      const sepiaHue = Math.round(((targetHue - 38 + 540) % 360) - 180);
      const baseFilter = styleKey === 'dragon'
        ? `hue-rotate(${hue}deg) saturate(122%) brightness(108%)`
        : `sepia(86%) hue-rotate(${sepiaHue}deg) saturate(225%) brightness(105%)`;
      return {
        key: 'custom', hex, rgb, hue, sat: 122, bri: 108,
        borderFilterCss: baseFilter,
        filterCss: `${baseFilter} drop-shadow(0 2px 10px rgba(${rgb}, 0.52))`
      };
    }
    const preset = DRAGON_TINT_PRESETS[tintKey] || DRAGON_TINT_PRESETS.violet;
    const rgb = hexToRgb(preset.hex);
    if (preset.isSilver) {
      const baseFilter = 'saturate(15%) brightness(130%) contrast(105%)';
      return {
        key: 'silver', hex: preset.hex, rgb, hue: 0, sat: preset.sat, bri: preset.bri,
        borderFilterCss: baseFilter,
        filterCss: `${baseFilter} drop-shadow(0 2px 10px rgba(${rgb}, 0.52))`
      };
    }
    const baseFilter = styleKey === 'dragon'
      ? `hue-rotate(${preset.hue}deg) saturate(${preset.sat}%) brightness(${preset.bri}%)`
      : `sepia(${preset.sepia}%) hue-rotate(${preset.sepiaHue}deg) saturate(${preset.sepiaSat}%) brightness(${preset.sepiaBri}%)`;
    return {
      key: tintKey in DRAGON_TINT_PRESETS ? tintKey : 'violet',
      hex: preset.hex, rgb, hue: preset.hue, sat: preset.sat, bri: preset.bri,
      borderFilterCss: baseFilter,
      filterCss: `${baseFilter} drop-shadow(0 2px 10px rgba(${rgb}, 0.52))`
    };
  }

  function tintPatchFromFrameColor(rawColor) {
    const c = sanitizeColorChoice(rawColor);
    if (c === 'theme') return { dragonTint: 'original' };
    const map = {
      '#a78bfa': 'violet',
      '#7dd3fc': 'ice',
      '#38bdf8': 'ice',
      '#34d399': 'jade',
      '#fbbf24': 'gold',
      '#f97316': 'fire',
      '#ef4444': 'crimson',
      '#f43f5e': 'crimson',
      '#e2e8f0': 'silver'
    };
    if (map[c]) return { dragonTint: map[c] };
    const { h, s } = hexToHsl(c);
    if (s < 0.14) return { dragonTint: 'silver' };
    const dragonHue = Math.round(((h - 262) % 360 + 360) % 360);
    return { dragonTint: 'custom', dragonHue };
  }

  function frameColorFromDragonTint(tintKey, dragonHue) {
    const k = String(tintKey || 'original');
    if (k === 'original') return 'theme';
    const map = {
      violet: '#a78bfa',
      ice: '#7dd3fc',
      jade: '#34d399',
      gold: '#fbbf24',
      fire: '#f97316',
      crimson: '#ef4444',
      silver: '#e2e8f0'
    };
    if (map[k]) return map[k];
    if (k === 'custom') {
      const hue = Number.isFinite(Number(dragonHue)) ? Number(dragonHue) : 0;
      return hueToHex(262 + hue);
    }
    return 'theme';
  }

  function getFrameAsset(key) {
    if (AGY.FRAME_ASSETS && AGY.FRAME_ASSETS[key]) return AGY.FRAME_ASSETS[key];
    if (typeof AGY.resolveAssetUrl === 'function') return AGY.resolveAssetUrl(`frames/${key}.webp`);
    return '';
  }

  function svgDataUrl(svg) {
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  }

  function cornerFiligreeSvg(hex, mode, pos = 'tl') {
    const tf = pos === 'tr'
      ? 'translate(28,0) scale(-1,1)'
      : pos === 'bl'
      ? 'translate(0,28) scale(1,-1)'
      : pos === 'br'
      ? 'translate(28,28) scale(-1,-1)'
      : '';
    let inner = '';
    if (mode === 'jade') {
      inner = `<path d="M2 22 L2 6 Q2 2 6 2 L22 2" fill="none" stroke="${hex}" stroke-width="1.6" stroke-linecap="round" opacity="0.88"/><path d="M6 15 L6 7 Q6 6 7 6 L15 6" fill="none" stroke="${hex}" stroke-width="1" stroke-linecap="round" opacity="0.52"/><circle cx="7" cy="7" r="1.7" fill="${hex}" opacity="0.9"/>`;
    } else if (mode === 'gothic') {
      inner = `<path d="M2 24 L2 4 L4 2 L24 2" fill="none" stroke="${hex}" stroke-width="1.6" stroke-linecap="round" opacity="0.86"/><polygon points="6,2 10,6 6,10 2,6" fill="${hex}" opacity="0.72"/><circle cx="14" cy="4" r="1.2" fill="${hex}" opacity="0.65"/><circle cx="4" cy="14" r="1.2" fill="${hex}" opacity="0.65"/>`;
    } else if (mode === 'forge') {
      inner = `<path d="M2 22 L2 4 L4 2 L22 2" fill="none" stroke="${hex}" stroke-width="2" stroke-linecap="round" opacity="0.92"/><polygon points="2,2 9,2 2,9" fill="${hex}" opacity="0.78"/><circle cx="9.5" cy="5.5" r="1.2" fill="#fde68a" opacity="0.88"/><circle cx="5.5" cy="9.5" r="1.2" fill="#fde68a" opacity="0.88"/>`;
    } else {
      inner = `<path d="M2 20 L2 6 Q2 2 6 2 L20 2" fill="none" stroke="${hex}" stroke-width="1.8" stroke-linecap="round" opacity="0.9"/><circle cx="6.5" cy="6.5" r="1.6" fill="${hex}" opacity="0.85"/>`;
    }
    return svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28">${tf ? `<g transform="${tf}">${inner}</g>` : inner}</svg>`);
  }

  function gemDividerSvg(hex) {
    return svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 18"><line x1="6" y1="9" x2="48" y2="9" stroke="${hex}" stroke-width="1.2" opacity="0.65"/><line x1="72" y1="9" x2="114" y2="9" stroke="${hex}" stroke-width="1.2" opacity="0.65"/><polygon points="60,2 68,9 60,16 52,9" fill="${hex}" opacity="0.92"/><polygon points="60,5 64,9 60,13 56,9" fill="#ffffff" opacity="0.78"/></svg>`);
  }

  function pixelMeadowStripSvg(hex) {
    const a = hex || '#34d399';
    return svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="16" viewBox="0 0 64 16" shape-rendering="crispEdges"><rect x="0" y="6" width="64" height="5" fill="#16a34a"/><rect x="0" y="5" width="64" height="1" fill="#4ade80"/><rect x="0" y="11" width="64" height="5" fill="#14532d"/><rect x="4" y="12" width="4" height="2" fill="#3f2e21"/><rect x="26" y="13" width="5" height="2" fill="#3f2e21"/><rect x="48" y="12" width="4" height="2" fill="#3f2e21"/><rect x="2" y="3" width="3" height="3" fill="#22c55e"/><rect x="8" y="2" width="2" height="4" fill="#4ade80"/><rect x="20" y="3" width="2" height="3" fill="#86efac"/><rect x="33" y="2" width="2" height="4" fill="#4ade80"/><rect x="44" y="3" width="2" height="3" fill="#86efac"/><rect x="57" y="2" width="2" height="4" fill="#4ade80"/><rect x="12" y="3" width="2" height="2" fill="#fbbf24"/><rect x="12" y="2" width="1" height="1" fill="#fef08a"/><rect x="28" y="3" width="2" height="2" fill="#f472b6"/><rect x="47" y="3" width="2" height="2" fill="${a}"/><rect x="60" y="4" width="2" height="2" fill="#7dd3fc"/></svg>`);
  }

  function miniBattlefieldStripSvg(hex) {
    const a = hex || '#a78bfa';
    return svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="72" height="16" viewBox="0 0 72 16" shape-rendering="crispEdges"><rect x="0" y="6" width="72" height="4" fill="#334155"/><rect x="0" y="5" width="72" height="1" fill="#64748b"/><rect x="0" y="10" width="72" height="6" fill="#1e1b2e"/><rect x="2" y="2" width="8" height="4" fill="#475569"/><rect x="2" y="2" width="8" height="1" fill="#94a3b8"/><rect x="14" y="3" width="6" height="3" fill="#1e293b"/><rect x="24" y="2" width="8" height="4" fill="#475569"/><rect x="24" y="2" width="8" height="1" fill="#94a3b8"/><rect x="47" y="2" width="8" height="4" fill="#475569"/><rect x="47" y="2" width="8" height="1" fill="#94a3b8"/><rect x="5" y="0" width="2" height="2" fill="#f97316"/><rect x="6" y="0" width="1" height="1" fill="#fde047"/><rect x="27" y="1" width="2" height="1" fill="${a}"/><rect x="50" y="0" width="2" height="2" fill="#f97316"/><rect x="51" y="0" width="1" height="1" fill="#fde047"/><rect x="6" y="12" width="6" height="2" fill="#334155"/><rect x="28" y="12" width="6" height="2" fill="#334155"/><rect x="52" y="12" width="6" height="2" fill="#334155"/><rect x="16" y="7" width="4" height="2" fill="${a}" opacity="0.55"/></svg>`);
  }

  function xianxiaCloudStripSvg(hex) {
    const a = hex || '#5eead4';
    return svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="16" viewBox="0 0 96 16" shape-rendering="auto"><path d="M0 16 L0 9 Q10 3 22 6 Q34 1 46 6 Q58 2 70 6 Q84 2 96 8 L96 16 Z" fill="${a}" opacity="0.34"/><path d="M0 16 L0 10 Q12 5 24 8 Q36 4 48 8 Q60 4 74 8 Q86 5 96 9 L96 16 Z" fill="#e2e8f0" opacity="0.38"/><rect x="0" y="11" width="96" height="5" fill="#0f172a" opacity="0.55"/><circle cx="15" cy="4" r="1.0" fill="${a}" opacity="0.9"/><circle cx="52" cy="3" r="1.1" fill="#f8fafc" opacity="0.95"/><circle cx="84" cy="3.5" r="0.9" fill="${a}" opacity="0.9"/></svg>`);
  }

  function hogwartsCobbleStripSvg(hex) {
    const a = hex || '#fbbf24';
    return svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="72" height="16" viewBox="0 0 72 16" shape-rendering="crispEdges"><rect x="0" y="6" width="72" height="5" fill="#2e293e"/><rect x="0" y="5" width="72" height="1" fill="#6b5b7b"/><rect x="0" y="11" width="72" height="5" fill="#181526"/><rect x="2" y="7" width="12" height="3" fill="#433c59"/><rect x="16" y="7" width="10" height="3" fill="#38324d"/><rect x="28" y="7" width="14" height="3" fill="#433c59"/><rect x="44" y="7" width="10" height="3" fill="#38324d"/><rect x="56" y="7" width="14" height="3" fill="#433c59"/><rect x="10" y="9" width="16" height="2" fill="#7f1d1d"/><rect x="10" y="10" width="16" height="1" fill="${a}"/><rect x="48" y="9" width="14" height="2" fill="#7f1d1d"/><rect x="48" y="10" width="14" height="1" fill="${a}"/><rect x="8" y="2" width="2" height="3" fill="#fef3c7"/><rect x="8" y="0" width="2" height="2" fill="#fbbf24"/><rect x="37" y="1" width="2" height="3" fill="#fef3c7"/><rect x="37" y="0" width="2" height="1" fill="${a}"/><rect x="63" y="2" width="2" height="3" fill="#fef3c7"/><rect x="63" y="0" width="2" height="2" fill="#fbbf24"/></svg>`);
  }

  function forbiddenForestStripSvg(hex) {
    const a = hex || '#38bdf8';
    return svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="72" height="16" viewBox="0 0 72 16" shape-rendering="crispEdges"><rect x="0" y="6" width="72" height="5" fill="#0f2922"/><rect x="0" y="5" width="72" height="1" fill="#1e4d40"/><rect x="0" y="11" width="72" height="5" fill="#0b1714"/><rect x="4" y="6" width="10" height="3" fill="#14532d"/><rect x="28" y="7" width="12" height="3" fill="#166534"/><rect x="52" y="6" width="11" height="3" fill="#14532d"/><rect x="16" y="11" width="7" height="3" fill="#3b2718"/><rect x="42" y="11" width="8" height="3" fill="#3b2718"/><rect x="11" y="3" width="3" height="2" fill="${a}"/><rect x="12" y="5" width="1" height="1" fill="#cbd5e1"/><rect x="35" y="2" width="4" height="2" fill="#a78bfa"/><rect x="36" y="4" width="2" height="2" fill="#e2e8f0"/><rect x="58" y="3" width="3" height="2" fill="${a}"/><rect x="59" y="5" width="1" height="1" fill="#cbd5e1"/><rect x="23" y="2" width="1" height="1" fill="#67e8f9"/><rect x="48" y="1" width="1" height="1" fill="#c4b5fd"/></svg>`);
  }

  function gothicGraveyardStripSvg(hex) {
    const a = hex || '#a78bfa';
    return svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="72" height="16" viewBox="0 0 72 16" shape-rendering="crispEdges"><rect x="0" y="6" width="72" height="5" fill="#1e1b2e"/><rect x="0" y="5" width="72" height="1" fill="#475569"/><rect x="0" y="11" width="72" height="5" fill="#0f0e1a"/><rect x="4" y="2" width="1" height="4" fill="#334155"/><rect x="4" y="1" width="1" height="1" fill="#64748b"/><rect x="12" y="2" width="1" height="4" fill="#334155"/><rect x="12" y="1" width="1" height="1" fill="#64748b"/><rect x="4" y="4" width="9" height="1" fill="#334155"/><rect x="26" y="2" width="6" height="4" fill="#334155"/><rect x="27" y="1" width="4" height="1" fill="#64748b"/><rect x="28" y="3" width="2" height="2" fill="${a}" opacity="0.85"/><rect x="46" y="2" width="1" height="4" fill="#334155"/><rect x="46" y="1" width="1" height="1" fill="#64748b"/><rect x="54" y="2" width="1" height="4" fill="#334155"/><rect x="54" y="1" width="1" height="1" fill="#64748b"/><rect x="46" y="4" width="9" height="1" fill="#334155"/><rect x="63" y="2" width="4" height="4" fill="#1e293b"/><rect x="64" y="1" width="2" height="2" fill="${a}"/><rect x="8" y="12" width="8" height="2" fill="#292542"/><rect x="36" y="12" width="9" height="2" fill="#292542"/></svg>`);
  }

  function hogwartsExpressStripSvg(hex) {
    const a = hex || '#ef4444';
    return svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="72" height="16" viewBox="0 0 72 16" shape-rendering="crispEdges"><rect x="0" y="7" width="72" height="4" fill="#57534e"/><rect x="0" y="6" width="72" height="1" fill="#94a3b8"/><rect x="0" y="11" width="72" height="5" fill="#7f1d1d"/><rect x="0" y="11" width="72" height="1" fill="#fbbf24"/><rect x="4" y="8" width="5" height="2" fill="#451a03"/><rect x="16" y="8" width="5" height="2" fill="#451a03"/><rect x="28" y="8" width="5" height="2" fill="#451a03"/><rect x="40" y="8" width="5" height="2" fill="#451a03"/><rect x="52" y="8" width="5" height="2" fill="#451a03"/><rect x="64" y="8" width="5" height="2" fill="#451a03"/><rect x="0" y="7" width="72" height="1" fill="#cbd5e1"/><rect x="4" y="13" width="10" height="2" fill="${a}" opacity="0.72"/><rect x="22" y="13" width="10" height="2" fill="${a}" opacity="0.72"/><rect x="40" y="13" width="10" height="2" fill="${a}" opacity="0.72"/><rect x="58" y="13" width="10" height="2" fill="${a}" opacity="0.72"/><rect x="12" y="2" width="3" height="2" fill="#f8fafc" opacity="0.65"/><rect x="14" y="1" width="4" height="2" fill="#e2e8f0" opacity="0.45"/><rect x="46" y="2" width="3" height="2" fill="#f8fafc" opacity="0.55"/></svg>`);
  }

  function getTerrainStripUrl(styleKey, accentHex) {
    if (styleKey === 'hogwarts_cobble') return hogwartsCobbleStripSvg(accentHex);
    if (styleKey === 'forbidden_forest') return forbiddenForestStripSvg(accentHex);
    if (styleKey === 'gothic_graveyard') return gothicGraveyardStripSvg(accentHex);
    if (styleKey === 'hogwarts_express') return hogwartsExpressStripSvg(accentHex);
    if (styleKey === 'pixel_meadow') return pixelMeadowStripSvg(accentHex);
    if (styleKey === 'mini_battlefield') return miniBattlefieldStripSvg(accentHex);
    if (styleKey === 'xianxia_clouds') return xianxiaCloudStripSvg(accentHex);
    return '';
  }

  function buildUserFrameCss(st, mainTheme, ctx) {
    const style = VALID_USER_FRAMES.has(st.userFrameStyle) ? st.userFrameStyle : 'theme';
    if (style === 'theme') return '';

    const isLight = Boolean(ctx && ctx.isLight);
    const dragon = getDragonTintInfo(st, style);
    const defaultByStyle = {
      dragon: dragon.hex,
      owl: dragon.hex,
      cat: dragon.hex,
      infernal: '#f97316',
      xianxia: '#5eead4',
      gothic: '#a78bfa',
      cyber: mainTheme.secondary || '#38bdf8'
    };
    const uHex = resolveAccentHex(st.userFrameColor, defaultByStyle[style] || mainTheme.primary);
    const uRgb = hexToRgb(uHex);
    const showMini = st.frameMiniPet !== false;
    const textInk = isLight ? '#0f172a' : '#f8fafc';
    const cardInnerBg = isLight
      ? `linear-gradient(145deg, rgba(248, 250, 252, 0.94) 0%, rgba(236, 242, 250, 0.92) 100%)`
      : `linear-gradient(155deg, rgba(11, 13, 28, 0.92) 0%, rgba(7, 8, 18, 0.96) 100%)`;

    if (style === 'dragon' || style === 'owl' || style === 'cat') {
      const headUrl = getFrameAsset(`${style}/head`);
      const miniUrl = getFrameAsset(`${style}/mini`);
      const border9Url = getFrameAsset(`${style}/border9`);
      const gemUrl = style === 'dragon' ? gemDividerSvg(uHex) : '';
      const crestCfg = {
        dragon: { top: -24, left: -22, w: 172, minH: 76, maxH: 96, hCalc: 'calc(100% - 6px)', padLeft: 48, padTop: 16 },
        owl:    { top: -38, left: -41, w: 138, minH: 97, maxH: 97, hCalc: '97px', padLeft: 44, padTop: 16 },
        cat:    { top: -36, left: -23, w: 112, minH: 84, maxH: 112, hCalc: 'calc(100% + 16px)', padLeft: 36, padTop: 15 },
      }[style];
      const miniCfg = {
        dragon: { top: -48, right: 46, w: 46, h: 46 },
        owl:    { top: -53, right: 46, w: 46, h: 48 },
        cat:    { top: -51, right: 44, w: 66, h: 46 },
      }[style];
      return `
        .agy-shell .group\\/user-input-step {
          padding-top: 58px !important;
          padding-left: 52px !important;
          padding-right: 16px !important;
          padding-bottom: 10px !important;
          overflow: visible !important;
        }
        .agy-shell [data-testid="user-message"] {
          overflow: visible !important;
        }
        .agy-user-bubble-frame {
          min-width: 268px !important;
          min-height: 78px !important;
          padding: 0 !important;
          background: ${isLight ? '#f8fafc' : 'linear-gradient(155deg, rgba(24, 19, 41, 0.96) 0%, rgba(16, 13, 30, 0.98) 100%)'} !important;
          background-clip: border-box !important;
          border: 5px solid transparent !important;
          border-radius: 6px !important;
          box-shadow: 0 8px 26px rgba(0, 0, 0, 0.62), 0 0 18px rgba(${uRgb}, 0.26) !important;
          position: relative !important;
          overflow: visible !important;
          backdrop-filter: none !important;
        }
        .agy-user-bubble-frame::before {
          content: "" !important;
          display: block !important;
          position: absolute !important;
          top: ${crestCfg.top}px !important;
          left: ${crestCfg.left}px !important;
          right: auto !important;
          width: ${crestCfg.w}px !important;
          height: clamp(${crestCfg.minH}px, ${crestCfg.hCalc}, ${crestCfg.maxH}px) !important;
          background-image: url("${headUrl}") !important;
          background-size: contain !important;
          background-position: top left !important;
          background-repeat: no-repeat !important;
          z-index: 27 !important;
          pointer-events: none !important;
          filter: ${dragon.filterCss} !important;
        }
        .agy-user-bubble-frame::after {
          ${showMini && miniUrl ? `
          content: "" !important;
          display: block !important;
          position: absolute !important;
          top: ${miniCfg.top}px !important;
          right: ${miniCfg.right}px !important;
          left: auto !important;
          width: ${miniCfg.w}px !important;
          height: ${miniCfg.h}px !important;
          background-image: url("${miniUrl}") !important;
          background-size: contain !important;
          background-position: bottom center !important;
          background-repeat: no-repeat !important;
          z-index: 27 !important;
          opacity: 1 !important;
          pointer-events: none !important;
          filter: ${dragon.filterCss} !important;
          ` : 'display: none !important;'}
        }
        .agy-user-bubble {
          position: relative !important;
          z-index: 1 !important;
          min-height: 68px !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: center !important;
          background-color: transparent !important;
          ${gemUrl ? `
          background-image: url("${gemUrl}") !important;
          background-size: 64px 10px !important;
          background-position: top 1px center !important;
          background-repeat: no-repeat !important;
          ` : 'background-image: none !important;'}
          border: none !important;
          border-radius: 4px !important;
          padding: ${crestCfg.padTop}px 24px 14px ${crestCfg.padLeft}px !important;
          color: ${textInk} !important;
          box-shadow: inset 0 0 20px rgba(${uRgb}, 0.12) !important;
        }
        .agy-user-bubble::before {
          ${border9Url ? `
          content: "" !important;
          display: block !important;
          position: absolute !important;
          inset: -5px !important;
          border: 5px solid transparent !important;
          border-radius: 6px !important;
          border-image-source: url("${border9Url}") !important;
          border-image-slice: 96 !important;
          border-image-width: 34px !important;
          border-image-outset: 8px !important;
          border-image-repeat: stretch !important;
          pointer-events: none !important;
          z-index: 2 !important;
          filter: ${dragon.borderFilterCss} !important;
          backdrop-filter: none !important;
          ` : 'display: none !important;'}
        }
        .agy-user-bubble * { color: ${textInk} !important; }
      `;
    }

    if (style === 'infernal') {
      const headUrl = getFrameAsset('infernal/head');
      const miniUrl = getFrameAsset('infernal/mini');
      const border9Url = getFrameAsset('infernal/border9');
      return `
        .agy-shell .group\\/user-input-step {
          padding-top: 66px !important;
          padding-left: 54px !important;
          padding-right: 16px !important;
          padding-bottom: 10px !important;
          overflow: visible !important;
        }
        .agy-shell [data-testid="user-message"] {
          overflow: visible !important;
        }
        .agy-user-bubble-frame {
          min-width: 268px !important;
          min-height: 78px !important;
          padding: 0 !important;
          background: ${isLight ? '#f8fafc' : 'linear-gradient(155deg, rgba(24, 17, 30, 0.96) 0%, rgba(14, 10, 20, 0.98) 100%)'} !important;
          background-clip: border-box !important;
          border: 5px solid transparent !important;
          border-radius: 6px !important;
          box-shadow: 0 8px 26px rgba(0, 0, 0, 0.68), 0 0 18px rgba(${uRgb}, 0.28) !important;
          position: relative !important;
          overflow: visible !important;
          backdrop-filter: none !important;
        }
        .agy-user-bubble-frame::before {
          content: "" !important;
          display: block !important;
          position: absolute !important;
          top: -39px !important;
          left: -32px !important;
          right: auto !important;
          width: 152px !important;
          height: clamp(95px, calc(100% + 8px), 114px) !important;
          background-image: url("${headUrl}") !important;
          background-size: contain !important;
          background-position: top left !important;
          background-repeat: no-repeat !important;
          z-index: 27 !important;
          pointer-events: none !important;
          filter: drop-shadow(0 2px 10px rgba(${uRgb}, 0.52)) !important;
        }
        .agy-user-bubble-frame::after {
          ${showMini && miniUrl ? `
          content: "" !important;
          display: block !important;
          position: absolute !important;
          top: -45px !important;
          right: 48px !important;
          left: auto !important;
          width: 44px !important;
          height: 44px !important;
          background-image: url("${miniUrl}") !important;
          background-size: contain !important;
          background-position: bottom center !important;
          background-repeat: no-repeat !important;
          z-index: 27 !important;
          opacity: 1 !important;
          pointer-events: none !important;
          filter: drop-shadow(0 2px 8px rgba(${uRgb}, 0.48)) !important;
          ` : 'display: none !important;'}
        }
        .agy-user-bubble {
          position: relative !important;
          z-index: 1 !important;
          min-height: 68px !important;
          display: flex !important;
          flex-direction: column !important;
          justify-content: center !important;
          background: transparent !important;
          border: none !important;
          border-radius: 4px !important;
          padding: 20px 24px 14px 54px !important;
          color: ${textInk} !important;
          box-shadow: inset 0 0 20px rgba(${uRgb}, 0.14) !important;
        }
        .agy-user-bubble::before {
          ${border9Url ? `
          content: "" !important;
          display: block !important;
          position: absolute !important;
          inset: -5px !important;
          border: 5px solid transparent !important;
          border-radius: 6px !important;
          border-image-source: url("${border9Url}") !important;
          border-image-slice: 96 !important;
          border-image-width: 34px !important;
          border-image-outset: 8px !important;
          border-image-repeat: stretch !important;
          pointer-events: none !important;
          z-index: 2 !important;
          backdrop-filter: none !important;
          ` : 'display: none !important;'}
        }
        .agy-user-bubble * { color: ${textInk} !important; }
      `;
    }

    if (style === 'xianxia' || style === 'gothic') {
      const crestUrl = getFrameAsset(style === 'xianxia' ? 'xianxia/crest' : 'gothic/crest');
      const cMode = style === 'xianxia' ? 'jade' : 'gothic';
      const trCorner = cornerFiligreeSvg(uHex, cMode, 'tr');
      const brCorner = cornerFiligreeSvg(uHex, cMode, 'br');
      const blCorner = cornerFiligreeSvg(uHex, cMode, 'bl');
      const gemUrl = gemDividerSvg(uHex);
      return `
        .agy-shell .group\\/user-input-step {
          padding-top: 24px !important;
          padding-left: 16px !important;
          overflow: visible !important;
        }
        .agy-shell [data-testid="user-message"] {
          overflow: visible !important;
        }
        .agy-user-bubble-frame {
          min-width: 224px !important;
          min-height: 56px !important;
          background: linear-gradient(135deg, rgba(${uRgb}, 0.84) 0%, rgba(226, 232, 240, 0.42) 50%, rgba(${uRgb}, 0.80) 100%) !important;
          border-radius: 12px !important;
          padding: 1.8px !important;
          box-shadow: 0 5px 20px rgba(0, 0, 0, 0.50), 0 0 14px rgba(${uRgb}, 0.28) !important;
          position: relative !important;
          overflow: visible !important;
        }
        .agy-user-bubble-frame::before {
          content: "" !important;
          display: block !important;
          position: absolute !important;
          top: -12px !important;
          left: -13px !important;
          right: auto !important;
          width: 80px !important;
          height: clamp(36px, calc(100% - 18px), 80px) !important;
          background-image: url("${crestUrl}") !important;
          background-size: contain !important;
          background-position: top left !important;
          background-repeat: no-repeat !important;
          z-index: 26 !important;
          pointer-events: none !important;
          filter: drop-shadow(0 2px 8px rgba(${uRgb}, 0.42)) !important;
        }
        .agy-user-bubble-frame::after { display: none !important; }
        .agy-user-bubble {
          position: relative !important;
          background-color: ${isLight ? '#f8fafc' : '#08101c'} !important;
          background-image: url("${gemUrl}"), url("${trCorner}"), url("${brCorner}"), url("${blCorner}"), ${cardInnerBg} !important;
          background-size: 72px 12px, 20px 20px, 20px 20px, 20px 20px, 100% 100% !important;
          background-position: top 2px center, top 4px right 4px, bottom 4px right 4px, bottom 4px left 4px, center !important;
          background-repeat: no-repeat !important;
          border: 1px solid rgba(${uRgb}, 0.36) !important;
          border-radius: 10px !important;
          padding: 13px 22px 12px 26px !important;
          color: ${textInk} !important;
          box-shadow: inset 0 0 14px rgba(${uRgb}, 0.12) !important;
        }
        .agy-user-bubble * { color: ${textInk} !important; }
      `;
    }

    /* cyber */
    const secHex = mainTheme.secondary || '#a78bfa';
    const tlCyber = cornerFiligreeSvg(uHex, 'cyber', 'tl');
    const brCyber = cornerFiligreeSvg(uHex, 'cyber', 'br');
    return `
      .agy-shell .group\\/user-input-step { padding-top: 10px !important; }
      .agy-user-bubble-frame {
        min-width: 150px !important;
        min-height: 44px !important;
        background: linear-gradient(135deg, ${uHex} 0%, ${secHex} 100%) !important;
        border-radius: 9px !important;
        padding: 1.8px !important;
        box-shadow: 0 4px 18px rgba(0, 0, 0, 0.46), 0 0 14px rgba(${uRgb}, 0.32) !important;
      }
      .agy-user-bubble-frame::before,
      .agy-user-bubble-frame::after { display: none !important; }
      .agy-user-bubble {
        background-color: ${isLight ? '#f8fafc' : '#090b18'} !important;
        background-image: url("${tlCyber}"), url("${brCyber}"), ${cardInnerBg} !important;
        background-size: 18px 18px, 18px 18px, 100% 100% !important;
        background-position: top 4px left 4px, bottom 4px right 4px, center !important;
        background-repeat: no-repeat !important;
        border: 1px solid rgba(${uRgb}, 0.25) !important;
        border-radius: 7.5px !important;
        padding: 10px 18px !important;
        color: ${textInk} !important;
        box-shadow: inset 3px 0 0 rgba(${uRgb}, 0.65) !important;
      }
      .agy-user-bubble * { color: ${textInk} !important; }
    `;
  }

  function buildAiFrameCss(st, mainTheme, ctx) {
    const style = VALID_AI_FRAMES.has(st.aiFrameStyle) ? st.aiFrameStyle : 'clean';
    const isLight = Boolean(ctx && ctx.isLight);
    const defaultByStyle = {
      hogwarts_cobble: '#fbbf24',
      forbidden_forest: '#38bdf8',
      gothic_graveyard: '#a78bfa',
      hogwarts_express: '#ef4444',
      mini_battlefield: '#a78bfa',
      pixel_meadow: '#34d399',
      xianxia_clouds: '#5eead4',
      celestial_jade: '#34d399',
      gothic_arch: '#a78bfa',
      arcane_rune: '#7dd3fc',
      gilded_scroll: '#fbbf24'
    };
    const aiHex = resolveAccentHex(st.aiFrameColor, defaultByStyle[style] || mainTheme.secondary || mainTheme.primary);
    const aiRgb = hexToRgb(aiHex);
    const baseBg = mainTheme.aiCardBg || (isLight ? 'rgba(255, 255, 255, 0.88)' : 'rgba(9, 12, 26, 0.78)');
    const walkersOn = st.aiWalkersEnabled !== false;
    const terrainMt = walkersOn ? 28 : 18;
    const hasAgentAvatar = (ctx && ctx.hasAgentAvatar !== undefined)
      ? Boolean(ctx.hasAgentAvatar)
      : (st.agentAvatar !== 'none' && Boolean(st.agentAvatar || mainTheme.agentAvatar));
    const avSize = Math.min(52, Math.max(22, Number(st.avatarSize) || 32));
    const avAgentSize = (ctx && Number.isFinite(ctx.avAgentSize)) ? ctx.avAgentSize : Math.max(22, avSize - 2);
    const aiMinHeight = hasAgentAvatar ? Math.max(44, avAgentSize + 28) : 44;

    if (style === 'clean') return '';

    if (TERRAIN_STYLE_KEYS.has(style)) {
      const strip = getTerrainStripUrl(style, aiHex);
      const topBorderColor = style === 'pixel_meadow' ? '#22c55e' : (style === 'hogwarts_express' ? '#fbbf24' : `rgba(${aiRgb}, 0.72)`);
      const isPixel = style !== 'xianxia_clouds';
      return `
        .agy-shell [data-testid="agent-response"] {
          position: relative !important;
          margin-top: ${terrainMt}px !important;
          padding-top: 15px !important;
          background-color: ${baseBg} !important;
          border: 1.5px solid rgba(${aiRgb}, 0.42) !important;
          border-top: 2px solid ${topBorderColor} !important;
          border-radius: 12px !important;
          box-shadow: 0 6px 22px rgba(0, 0, 0, 0.38), inset 3px 0 0 -1px rgba(${aiRgb}, 0.24), inset -3px 0 0 -1px rgba(${aiRgb}, 0.24) !important;
          backdrop-filter: none !important;
          min-height: ${aiMinHeight}px !important;
        }
        ${hasAgentAvatar ? `.agy-shell [data-testid="agent-response"]::before {
          top: 15px !important;
        }` : ''}
        .agy-shell [data-testid="agent-response"]::after {
          content: "";
          position: absolute;
          top: -10px;
          left: 10px;
          right: 10px;
          height: 16px;
          pointer-events: none;
          z-index: 4;
          background-image: url("${strip}");
          background-repeat: repeat-x;
          background-position: bottom left;
          ${isPixel ? 'image-rendering: pixelated;' : ''}
        }
      `;
    }

    if (style === 'celestial_jade') {
      return `
        .agy-shell [data-testid="agent-response"] {
          background-color: ${baseBg} !important;
          background-image: linear-gradient(90deg, transparent 8%, rgba(${aiRgb}, 0.45) 50%, transparent 92%) !important;
          background-position: top 0 left 0 !important;
          background-size: 100% 2px !important;
          background-repeat: no-repeat !important;
          border: 1.5px solid rgba(${aiRgb}, 0.42) !important;
          outline: 1px solid rgba(${aiRgb}, 0.16) !important;
          outline-offset: -4px !important;
          border-radius: 14px !important;
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.32), inset 0 0 18px rgba(${aiRgb}, 0.08) !important;
          backdrop-filter: none !important;
          min-height: ${aiMinHeight}px !important;
        }
      `;
    }

    if (style === 'gothic_arch') {
      const div = gemDividerSvg(aiHex);
      return `
        .agy-shell [data-testid="agent-response"] {
          background-color: ${baseBg} !important;
          background-image: url("${div}") !important;
          background-position: top 4px center !important;
          background-size: 110px 14px !important;
          background-repeat: no-repeat !important;
          border: 1px solid rgba(${aiRgb}, 0.36) !important;
          border-top: 2px solid rgba(${aiRgb}, 0.65) !important;
          border-radius: 12px !important;
          box-shadow: 0 6px 22px rgba(0, 0, 0, 0.38), inset 3px 0 0 -1px rgba(${aiRgb}, 0.24), inset -3px 0 0 -1px rgba(${aiRgb}, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
          backdrop-filter: none !important;
          min-height: ${aiMinHeight}px !important;
        }
      `;
    }

    if (style === 'arcane_rune') {
      return `
        .agy-shell [data-testid="agent-response"] {
          background: ${baseBg} !important;
          border: 1px solid rgba(${aiRgb}, 0.22) !important;
          border-left: 3.5px solid ${aiHex} !important;
          border-radius: 12px !important;
          box-shadow: 0 4px 18px rgba(0, 0, 0, 0.34), inset 10px 0 22px -12px rgba(${aiRgb}, 0.42) !important;
          backdrop-filter: none !important;
          min-height: ${aiMinHeight}px !important;
        }
      `;
    }

    /* gilded_scroll */
    const divGold = gemDividerSvg(aiHex);
    return `
      .agy-shell [data-testid="agent-response"] {
        background-color: ${baseBg} !important;
        background-image: url("${divGold}") !important;
        background-position: top 4px center !important;
        background-size: 110px 14px !important;
        background-repeat: no-repeat !important;
        border: 1.5px solid rgba(${aiRgb}, 0.46) !important;
        outline: 1px solid rgba(${aiRgb}, 0.20) !important;
        outline-offset: -3px !important;
        border-radius: 10px !important;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.12) !important;
        backdrop-filter: none !important;
        min-height: ${aiMinHeight}px !important;
      }
    `;
  }

  function buildInputFrameCss(st, mainTheme, bubbleTheme, ctx) {
    const rawKey = String(st.inputStyle || 'sleek_glow');
    const style = rawKey === 'sync' ? 'sleek_glow' : rawKey;
    const isLight = Boolean(ctx && ctx.isLight);
    const defaultInputHex = (style === 'double_gold' || style === 'hogwarts_cobble')
      ? '#fbbf24'
      : (style === 'hogwarts_express'
        ? '#ef4444'
        : (style === 'forbidden_forest'
          ? '#38bdf8'
          : ((style === 'dragon_forge' || style === 'mini_battlefield' || style === 'gothic_graveyard')
            ? '#a78bfa'
            : ((style === 'xianxia_jade' || style === 'xianxia_clouds')
              ? '#5eead4'
              : (style === 'pixel_meadow' ? '#34d399' : (mainTheme.primary || '#7dd3fc'))))));
    const inHex = resolveAccentHex(st.inputFrameColor, defaultInputHex);
    const inRgb = hexToRgb(inHex);
    const secHex = mainTheme.secondary || '#c4b5fd';
    const cardBg = mainTheme.inputCardBg || bubbleTheme.inputCardBg || (isLight ? 'rgba(255,255,255,0.92)' : 'rgba(10, 14, 28, 0.90)');
    const glassBg = mainTheme.inputGlassBg || bubbleTheme.inputGlassBg || (isLight ? 'rgba(255,255,255,0.52)' : 'rgba(8, 12, 24, 0.46)');

    /* Keep top edge clean & flat on every composer style so walking Chibi never collides with stickers */
    const hideTopSticker = `
      .surface-composer { margin-top: 14px !important; overflow: visible !important; }
      .surface-composer::before { display: none !important; }
    `;

    if (TERRAIN_STYLE_KEYS.has(style)) {
      const strip = getTerrainStripUrl(style, inHex);
      const isPixel = style !== 'xianxia_clouds';
      const hasForgeRivets = style === 'mini_battlefield' || style === 'hogwarts_cobble' || style === 'gothic_graveyard';
      const bl = hasForgeRivets ? cornerFiligreeSvg(inHex, style === 'mini_battlefield' ? 'forge' : 'gothic', 'bl') : '';
      const br = hasForgeRivets ? cornerFiligreeSvg(inHex, style === 'mini_battlefield' ? 'forge' : 'gothic', 'br') : '';
      const outerGrad = style === 'pixel_meadow'
        ? `linear-gradient(135deg, #22c55e 0%, rgba(${inRgb}, 0.55) 50%, #22c55e 100%)`
        : (style === 'hogwarts_express'
          ? `linear-gradient(135deg, #fbbf24 0%, rgba(${inRgb}, 0.78) 50%, #fbbf24 100%)`
          : `linear-gradient(135deg, rgba(${inRgb}, 0.84) 0%, rgba(148, 163, 184, 0.38) 50%, rgba(${inRgb}, 0.82) 100%)`);
      return `
        ${hideTopSticker}
        .surface-composer {
          margin-top: 22px !important;
          background: ${outerGrad} !important;
          border-radius: 14px !important;
          padding: 2px !important;
          box-shadow: 0 8px 26px rgba(0, 0, 0, 0.54), 0 0 16px rgba(${inRgb}, 0.24) !important;
        }
        .surface-composer::after {
          display: block !important;
          content: "";
          position: absolute;
          top: -10px;
          left: 14px;
          right: 14px;
          height: 16px;
          pointer-events: none;
          z-index: 3;
          background-image: url("${strip}");
          background-repeat: repeat-x;
          background-position: bottom left;
          ${isPixel ? 'image-rendering: pixelated;' : ''}
        }
        .surface-composer-card {
          ${hasForgeRivets ? `
          background-color: ${isLight ? '#f8fafc' : '#090b18'} !important;
          background-image: url("${bl}"), url("${br}"), ${cardBg} !important;
          background-size: 16px 16px, 16px 16px, 100% 100% !important;
          background-position: bottom 2px left 2px, bottom 2px right 2px, center !important;
          background-repeat: no-repeat !important;
          padding: 4px 15px 8px 15px !important;
          ` : `
          background: ${cardBg} !important;
          `}
          backdrop-filter: none !important;
          border-radius: 12px !important;
          border: 1.5px solid rgba(${inRgb}, 0.36) !important;
          box-shadow: inset 0 0 16px rgba(${inRgb}, 0.12) !important;
        }
      `;
    }

    if (style === 'dragon_forge') {
      const tl = cornerFiligreeSvg(inHex, 'forge', 'tl');
      const tr = cornerFiligreeSvg(inHex, 'forge', 'tr');
      const bl = cornerFiligreeSvg(inHex, 'forge', 'bl');
      const br = cornerFiligreeSvg(inHex, 'forge', 'br');
      const gem = gemDividerSvg(inHex);
      return `
        ${hideTopSticker}
        .surface-composer {
          background: linear-gradient(135deg, rgba(${inRgb}, 0.85) 0%, rgba(148, 163, 184, 0.36) 50%, rgba(${inRgb}, 0.82) 100%) !important;
          border-radius: 14px !important;
          padding: 2px !important;
          box-shadow: 0 8px 26px rgba(0, 0, 0, 0.56), 0 0 18px rgba(${inRgb}, 0.28) !important;
        }
        .surface-composer::after { display: none !important; }
        .surface-composer-card {
          background-color: ${isLight ? '#f8fafc' : '#090b18'} !important;
          background-image: url("${tl}"), url("${tr}"), url("${bl}"), url("${br}"), url("${gem}"), ${cardBg} !important;
          background-size: 16px 16px, 16px 16px, 16px 16px, 16px 16px, 90px 12px, 100% 100% !important;
          background-position: top 2px left 2px, top 2px right 2px, bottom 2px left 2px, bottom 2px right 2px, bottom 2px center, center !important;
          background-repeat: no-repeat !important;
          backdrop-filter: none !important;
          border-radius: 12px !important;
          border: 1.5px solid rgba(${inRgb}, 0.42) !important;
          box-shadow: inset 0 0 20px rgba(${inRgb}, 0.14) !important;
          padding: 4px 15px 8px 15px !important;
        }
      `;
    }

    if (style === 'xianxia_jade') {
      const tl = cornerFiligreeSvg(inHex, 'jade', 'tl');
      const tr = cornerFiligreeSvg(inHex, 'jade', 'tr');
      const bl = cornerFiligreeSvg(inHex, 'jade', 'bl');
      const br = cornerFiligreeSvg(inHex, 'jade', 'br');
      return `
        ${hideTopSticker}
        .surface-composer {
          background: linear-gradient(135deg, rgba(${inRgb}, 0.82) 0%, rgba(226, 232, 240, 0.44) 50%, rgba(${inRgb}, 0.78) 100%) !important;
          border-radius: 15px !important;
          padding: 1.8px !important;
          box-shadow: 0 6px 24px rgba(0, 0, 0, 0.48), 0 0 16px rgba(${inRgb}, 0.26) !important;
        }
        .surface-composer::after { display: none !important; }
        .surface-composer-card {
          background-color: ${isLight ? '#f8fafc' : '#08101c'} !important;
          background-image: url("${tl}"), url("${tr}"), url("${bl}"), url("${br}"), ${cardBg} !important;
          background-size: 16px 16px, 16px 16px, 16px 16px, 16px 16px, 100% 100% !important;
          background-position: top 2px left 2px, top 2px right 2px, bottom 2px left 2px, bottom 2px right 2px, center !important;
          background-repeat: no-repeat !important;
          backdrop-filter: none !important;
          border-radius: 13.5px !important;
          border: 1px solid rgba(${inRgb}, 0.34) !important;
          box-shadow: inset 0 0 16px rgba(${inRgb}, 0.12) !important;
          padding: 4px 15px 8px 15px !important;
        }
      `;
    }

    if (style === 'subtle_filigree') {
      const tl = cornerFiligreeSvg(inHex, 'gothic', 'tl');
      const tr = cornerFiligreeSvg(inHex, 'gothic', 'tr');
      const bl = cornerFiligreeSvg(inHex, 'gothic', 'bl');
      const br = cornerFiligreeSvg(inHex, 'gothic', 'br');
      const gem = gemDividerSvg(inHex);
      return `
        ${hideTopSticker}
        .surface-composer {
          background: linear-gradient(135deg, rgba(${inRgb}, 0.64), rgba(226,232,240,0.22), rgba(${inRgb}, 0.64)) !important;
          border-radius: 15px !important;
          padding: 1.6px !important;
          box-shadow: 0 6px 22px rgba(0, 0, 0, 0.48), 0 0 14px rgba(${inRgb}, 0.20) !important;
        }
        .surface-composer::after { display: none !important; }
        .surface-composer-card {
          background-color: ${isLight ? '#f8fafc' : '#090c1a'} !important;
          background-image: url("${tl}"), url("${tr}"), url("${bl}"), url("${br}"), url("${gem}"), ${cardBg} !important;
          background-size: 16px 16px, 16px 16px, 16px 16px, 16px 16px, 86px 12px, 100% 100% !important;
          background-position: top 2px left 2px, top 2px right 2px, bottom 2px left 2px, bottom 2px right 2px, bottom 2px center, center !important;
          background-repeat: no-repeat !important;
          backdrop-filter: none !important;
          border-radius: 13.5px !important;
          border: 1px solid rgba(${inRgb}, 0.30) !important;
          padding: 4px 15px 8px 15px !important;
        }
      `;
    }

    if (style === 'glass') {
      return `
        ${hideTopSticker}
        .surface-composer {
          background: linear-gradient(135deg, rgba(${inRgb}, 0.36), rgba(255, 255, 255, 0.14)) !important;
          border-radius: 16px !important;
          padding: 1.2px !important;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.34), 0 0 12px rgba(${inRgb}, 0.18) !important;
        }
        .surface-composer::after { display: none !important; }
        .surface-composer-card {
          background: ${glassBg} !important;
          backdrop-filter: none !important;
          border-radius: 14.5px !important;
          border: 1px solid rgba(${inRgb}, 0.20) !important;
        }
      `;
    }

    if (style === 'double_gold') {
      return `
        ${hideTopSticker}
        .surface-composer {
          background: linear-gradient(135deg, ${inHex} 0%, rgba(${inRgb}, 0.38) 50%, ${inHex} 100%) !important;
          border-radius: 15px !important;
          padding: 1.6px !important;
          box-shadow: 0 6px 24px rgba(0, 0, 0, 0.48), 0 0 14px rgba(${inRgb}, 0.24) !important;
        }
        .surface-composer::after { display: none !important; }
        .surface-composer-card {
          background: ${cardBg} !important;
          backdrop-filter: none !important;
          border-radius: 13.5px !important;
          border: 1px solid rgba(${inRgb}, 0.38) !important;
        }
      `;
    }

    if (style === 'neon_edge') {
      return `
        ${hideTopSticker}
        .surface-composer {
          background: linear-gradient(90deg, ${inHex} 0%, rgba(${inRgb}, 0.18) 18%, rgba(${inRgb}, 0.18) 82%, ${inHex} 100%) !important;
          border-radius: 14px !important;
          padding: 1.8px !important;
          box-shadow: 0 6px 24px rgba(0, 0, 0, 0.50), 0 0 16px rgba(${inRgb}, 0.28) !important;
        }
        .surface-composer::after { display: none !important; }
        .surface-composer-card {
          background: ${cardBg} !important;
          backdrop-filter: none !important;
          border-radius: 12.5px !important;
          border: 1px solid rgba(${inRgb}, 0.16) !important;
          box-shadow: inset 3px 0 10px -4px rgba(${inRgb}, 0.55), inset -3px 0 10px -4px rgba(${inRgb}, 0.55) !important;
        }
      `;
    }

    if (style === 'spirit_rim') {
      return `
        ${hideTopSticker}
        .surface-composer {
          background: linear-gradient(125deg, ${inHex} 0%, ${secHex} 52%, #e2e8f0 100%) !important;
          border-radius: 16px !important;
          padding: 1.6px !important;
          box-shadow: 0 6px 24px rgba(0, 0, 0, 0.48), 0 0 18px rgba(${inRgb}, 0.26) !important;
        }
        .surface-composer::after { display: none !important; }
        .surface-composer-card {
          background: ${cardBg} !important;
          backdrop-filter: none !important;
          border-radius: 14.5px !important;
          border: 1px solid rgba(255, 255, 255, 0.12) !important;
        }
      `;
    }

    if (style === 'minimal') {
      return `
        ${hideTopSticker}
        .surface-composer {
          background: rgba(${inRgb}, 0.26) !important;
          border-radius: 14px !important;
          padding: 1px !important;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.32) !important;
        }
        .surface-composer::after { display: none !important; }
        .surface-composer-card {
          background: ${cardBg} !important;
          backdrop-filter: none !important;
          border-radius: 13px !important;
          border: none !important;
        }
      `;
    }

    /* sleek_glow (default) */
    const blGlow = cornerFiligreeSvg(inHex, 'cyber', 'bl');
    const brGlow = cornerFiligreeSvg(inHex, 'cyber', 'br');
    return `
      ${hideTopSticker}
      .surface-composer {
        background: linear-gradient(135deg, rgba(${inRgb}, 0.72) 0%, rgba(${inRgb}, 0.28) 50%, rgba(${inRgb}, 0.72) 100%) !important;
        border-radius: 16px !important;
        padding: 1.5px !important;
        box-shadow: 0 6px 24px rgba(0, 0, 0, 0.48), 0 0 14px rgba(${inRgb}, 0.24) !important;
      }
      .surface-composer::after { display: none !important; }
      .surface-composer-card {
        background-color: ${isLight ? '#f8fafc' : '#090c1a'} !important;
        background-image: url("${blGlow}"), url("${brGlow}"), ${cardBg} !important;
        background-size: 15px 15px, 15px 15px, 100% 100% !important;
        background-position: bottom 2px left 2px, bottom 2px right 2px, center !important;
        background-repeat: no-repeat !important;
        backdrop-filter: none !important;
        border-radius: 14.5px !important;
        border: 1px solid rgba(${inRgb}, 0.24) !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
        padding: 4px 15px 8px 15px !important;
      }
    `;
  }

  const PIXEL_SPRITES = {
    px_crab: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="4" y="5" width="8" height="6" fill="#f97316"/><rect x="3" y="6" width="10" height="4" fill="#ea580c"/><rect x="5" y="4" width="6" height="1" fill="#fb923c"/><rect x="7" y="7" width="2" height="2" fill="#1e293b"/><rect x="10" y="7" width="2" height="2" fill="#1e293b"/><rect x="8" y="7" width="1" height="1" fill="#fef08a"/><rect x="11" y="7" width="1" height="1" fill="#fef08a"/><rect x="2" y="7" width="1" height="3" fill="#c2410c"/><rect x="13" y="6" width="2" height="3" fill="#fb923c"/><rect x="14" y="5" width="1" height="2" fill="#fdba74"/><rect x="4" y="11" width="2" height="3" fill="#c2410c"/><rect x="7" y="11" width="2" height="3" fill="#9a3412"/><rect x="10" y="11" width="2" height="3" fill="#c2410c"/></svg>`,
    px_cat: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="4" y="3" width="2" height="2" fill="#7c3aed"/><rect x="10" y="3" width="2" height="2" fill="#7c3aed"/><rect x="5" y="4" width="1" height="1" fill="#c4b5fd"/><rect x="10" y="4" width="1" height="1" fill="#c4b5fd"/><rect x="4" y="5" width="8" height="6" fill="#8b5cf6"/><rect x="5" y="6" width="6" height="4" fill="#a78bfa"/><rect x="7" y="7" width="1" height="2" fill="#0f172a"/><rect x="10" y="7" width="1" height="2" fill="#0f172a"/><rect x="9" y="9" width="1" height="1" fill="#f472b6"/><rect x="1" y="8" width="3" height="2" fill="#7c3aed"/><rect x="1" y="6" width="1" height="2" fill="#a78bfa"/><rect x="5" y="11" width="2" height="3" fill="#6d28d9"/><rect x="9" y="11" width="2" height="3" fill="#6d28d9"/></svg>`,
    px_bunny: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="5" y="1" width="2" height="4" fill="#f472b6"/><rect x="9" y="1" width="2" height="4" fill="#f472b6"/><rect x="6" y="2" width="1" height="3" fill="#fbcfe8"/><rect x="9" y="2" width="1" height="3" fill="#fbcfe8"/><rect x="4" y="5" width="8" height="6" fill="#f9a8d4"/><rect x="5" y="6" width="6" height="4" fill="#fbcfe8"/><rect x="7" y="7" width="1" height="2" fill="#1e293b"/><rect x="10" y="7" width="1" height="2" fill="#1e293b"/><rect x="9" y="9" width="1" height="1" fill="#ec4899"/><rect x="2" y="9" width="2" height="2" fill="#fdf2f8"/><rect x="5" y="11" width="2" height="3" fill="#f472b6"/><rect x="9" y="11" width="2" height="3" fill="#f472b6"/></svg>`,
    px_owl: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="6" y="1" width="4" height="2" fill="#312e81"/><rect x="4" y="3" width="8" height="1" fill="#4338ca"/><rect x="5" y="2" width="6" height="1" fill="#f59e0b"/><rect x="4" y="4" width="8" height="7" fill="#f8fafc"/><rect x="3" y="6" width="2" height="4" fill="#cbd5e1"/><rect x="6" y="6" width="2" height="2" fill="#0f172a"/><rect x="9" y="6" width="2" height="2" fill="#0f172a"/><rect x="7" y="6" width="1" height="1" fill="#fbbf24"/><rect x="10" y="6" width="1" height="1" fill="#fbbf24"/><rect x="8" y="8" width="2" height="1" fill="#f59e0b"/><rect x="5" y="11" width="2" height="2" fill="#f59e0b"/><rect x="9" y="11" width="2" height="2" fill="#f59e0b"/></svg>`,
    px_dragon: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="5" y="2" width="2" height="2" fill="#e9d5ff"/><rect x="8" y="2" width="2" height="2" fill="#e9d5ff"/><rect x="5" y="4" width="8" height="4" fill="#9333ea"/><rect x="9" y="5" width="5" height="3" fill="#a855f7"/><rect x="10" y="5" width="1" height="2" fill="#fde047"/><rect x="4" y="8" width="7" height="4" fill="#7e22ce"/><rect x="2" y="6" width="3" height="3" fill="#c084fc"/><rect x="1" y="10" width="3" height="2" fill="#9333ea"/><rect x="5" y="12" width="2" height="2" fill="#6b21a8"/><rect x="9" y="12" width="2" height="2" fill="#6b21a8"/></svg>`,
    px_imp: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="4" y="2" width="2" height="2" fill="#450a0a"/><rect x="10" y="2" width="2" height="2" fill="#450a0a"/><rect x="4" y="4" width="8" height="5" fill="#dc2626"/><rect x="7" y="6" width="1" height="2" fill="#fde047"/><rect x="10" y="6" width="1" height="2" fill="#fde047"/><rect x="2" y="6" width="2" height="4" fill="#7f1d1d"/><rect x="5" y="9" width="6" height="3" fill="#b91c1c"/><rect x="1" y="10" width="3" height="1" fill="#ef4444"/><rect x="5" y="12" width="2" height="2" fill="#7f1d1d"/><rect x="9" y="12" width="2" height="2" fill="#7f1d1d"/></svg>`,
    px_slime: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="5" y="5" width="6" height="2" fill="#34d399"/><rect x="3" y="7" width="10" height="4" fill="#10b981"/><rect x="2" y="10" width="12" height="3" fill="#059669"/><rect x="5" y="7" width="2" height="1" fill="#a7f3d0"/><rect x="8" y="8" width="1" height="2" fill="#064e3b"/><rect x="11" y="8" width="1" height="2" fill="#064e3b"/></svg>`
  };

  const PIXEL_WALKER_PACK_LISTS = {
    mixed_party: ['px_crab', 'px_cat', 'px_bunny', 'px_owl', 'px_dragon'],
    retro_arcade: ['px_crab', 'px_cat', 'px_bunny', 'px_slime', 'px_crab'],
    gothic_pixel: ['px_owl', 'px_dragon', 'px_imp', 'px_cat', 'px_owl']
  };

  const AI_LANE_DURATIONS = [19, 23, 29, 21, 26];

  function buildAiWalkersCss(st) {
    if (!st || st.aiWalkersEnabled === false) return '';
    const style = VALID_AI_FRAMES.has(st.aiFrameStyle) ? st.aiFrameStyle : 'clean';
    const hasTopLedge = TERRAIN_STYLE_KEYS.has(style);
    const railTop = hasTopLedge ? -31 : -25;
    return `
      .agy-shell [data-testid="agent-response"] {
        margin-top: ${hasTopLedge ? 28 : 26}px !important;
      }
      .agy-ai-walker-rail {
        position: absolute !important;
        top: ${railTop}px !important;
        left: 14px !important;
        width: calc(100% - 28px) !important;
        height: 26px !important;
        pointer-events: none !important;
        z-index: 6 !important;
        display: block !important;
        image-rendering: pixelated !important;
      }
    `;
  }

  const WALKER_PREWAKE_MARGIN = '1400px 0px';
  const WALKER_RAIL_H = 26;
  const WALKER_SPRITE_SIZE = 22;
  const WALKER_BITMAP_SIZE = 44; // 2x pre-baked crisp pixel-art bitmap (zero SVG re-rasterization per frame)
  const walkerSpriteCache = new Map();
  let walkerObservers = new Map();
  let walkerResizeObserver = null;
  let cardObserverRoot = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  let walkerRailsMap = new Map(); // card -> { canvas, ctx, card, sig, walkers, visible, cssW, lastW, lastDpr }
  let walkerRafId = 0;
  let walkerVisBound = false;
  let walkerStaticDrawn = false;

  function prefersReducedMotionWalkers() {
    try {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {
      return false;
    }
  }

  function isMotionPausedWalkers() {
    if (typeof document === 'undefined' || document.hidden) return true;
    const shell = document.querySelector('.agy-shell');
    return Boolean(shell && shell.dataset && shell.dataset.agyMotionPaused === '1');
  }

  function bakeSpriteBitmaps(img) {
    try {
      const rCvs = document.createElement('canvas');
      rCvs.width = WALKER_BITMAP_SIZE;
      rCvs.height = WALKER_BITMAP_SIZE;
      const rCtx = rCvs.getContext('2d');
      if (rCtx) {
        rCtx.imageSmoothingEnabled = false;
        rCtx.drawImage(img, 0, 0, WALKER_BITMAP_SIZE, WALKER_BITMAP_SIZE);
      }
      const lCvs = document.createElement('canvas');
      lCvs.width = WALKER_BITMAP_SIZE;
      lCvs.height = WALKER_BITMAP_SIZE;
      const lCtx = lCvs.getContext('2d');
      if (lCtx) {
        lCtx.imageSmoothingEnabled = false;
        lCtx.translate(WALKER_BITMAP_SIZE, 0);
        lCtx.scale(-1, 1);
        lCtx.drawImage(img, 0, 0, WALKER_BITMAP_SIZE, WALKER_BITMAP_SIZE);
      }
      return { rightBmp: rCvs, leftBmp: lCvs };
    } catch (e) {
      return { rightBmp: img, leftBmp: img };
    }
  }

  function getWalkerSpriteImage(spriteKey) {
    if (walkerSpriteCache.has(spriteKey)) return walkerSpriteCache.get(spriteKey);
    const rawSvg = PIXEL_SPRITES[spriteKey] || PIXEL_SPRITES.px_crab;
    const svgWithNs = rawSvg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${WALKER_BITMAP_SIZE}" height="${WALKER_BITMAP_SIZE}" `);
    const img = new Image();
    img.decoding = 'async';
    const entry = { img, rightBmp: null, leftBmp: null, loaded: false };
    img.onload = () => {
      const baked = bakeSpriteBitmaps(img);
      entry.rightBmp = baked.rightBmp;
      entry.leftBmp = baked.leftBmp;
      entry.loaded = true;
      walkerStaticDrawn = false;
      ensureWalkerLoop();
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgWithNs)}`;
    walkerSpriteCache.set(spriteKey, entry);
    return entry;
  }

  function evalWalkerLane(lane, dur, tSec) {
    const p = (((tSec % dur) + dur) % dur) / dur;
    let frac = 0;
    let facingRight = true;
    let moving = true;
    if (lane === 1) {
      if (p < 0.46) { frac = 0.96 - (p / 0.46) * 0.90; facingRight = false; }
      else if (p < 0.54) { frac = 0.06; facingRight = p >= 0.50; moving = false; }
      else if (p < 0.96) { frac = 0.06 + ((p - 0.54) / 0.42) * 0.90; facingRight = true; }
      else { frac = 0.96; facingRight = false; moving = false; }
    } else if (lane === 2) {
      if (p < 0.48) { frac = 0.14 + (p / 0.48) * 0.74; facingRight = true; }
      else if (p < 0.52) { frac = 0.88; facingRight = p < 0.50; moving = false; }
      else if (p < 0.98) { frac = 0.88 - ((p - 0.52) / 0.46) * 0.74; facingRight = false; }
      else { frac = 0.14; facingRight = true; moving = false; }
    } else {
      if (p < 0.47) { frac = p / 0.47; facingRight = true; }
      else if (p < 0.53) { frac = 1; facingRight = p < 0.50; moving = false; }
      else if (p < 0.97) { frac = 1 - (p - 0.53) / 0.44; facingRight = false; }
      else { frac = 0; facingRight = true; moving = false; }
    }
    const bob = moving ? -Math.abs(Math.sin((tSec / 0.55) * Math.PI)) * 2.5 : 0;
    return { frac, facingRight, bob };
  }

  function drawWalkerRail(item, nowSec, reduced) {
    const { canvas, card, walkers } = item;
    if (!canvas || !canvas.isConnected || !card || !card.isConnected) return false;
    const cssW = item.cssW > 40 ? item.cssW : Math.max(40, (card.clientWidth || 320) - 28);
    if (item.cssW <= 40) item.cssW = cssW;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pxW = Math.round(cssW * dpr);
    const pxH = Math.round(WALKER_RAIL_H * dpr);
    if (canvas.width !== pxW || canvas.height !== pxH || item.lastDpr !== dpr) {
      canvas.width = pxW;
      canvas.height = pxH;
      item.lastW = cssW;
      item.lastDpr = dpr;
    }
    const ctx = item.ctx || (item.ctx = canvas.getContext('2d'));
    if (!ctx) return true;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, WALKER_RAIL_H);
    ctx.imageSmoothingEnabled = false;

    const travelW = Math.max(0, cssW - WALKER_SPRITE_SIZE);
    const staticFracs = [0.12, 0.48, 0.84];
    for (let i = 0; i < walkers.length; i++) {
      const w = walkers[i];
      const sp = getWalkerSpriteImage(w.spriteKey);
      if (!sp.loaded) continue;
      let x, y, facingRight;
      if (reduced) {
        x = staticFracs[w.lane % 3] * travelW;
        y = WALKER_RAIL_H - WALKER_SPRITE_SIZE;
        facingRight = w.lane !== 1;
      } else {
        const stPose = evalWalkerLane(w.lane, w.dur, nowSec + w.phase);
        x = stPose.frac * travelW;
        y = (WALKER_RAIL_H - WALKER_SPRITE_SIZE) + stPose.bob;
        facingRight = stPose.facingRight;
      }
      // Subtle ground shadow under pixel feet
      ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
      ctx.beginPath();
      ctx.ellipse(x + WALKER_SPRITE_SIZE * 0.5, WALKER_RAIL_H - 1.5, 6.5, 1.7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sub-pixel smooth blit of pre-baked left/right bitmap at native display refresh rate
      const bmp = facingRight ? sp.rightBmp : sp.leftBmp;
      ctx.drawImage(bmp, x, y, WALKER_SPRITE_SIZE, WALKER_SPRITE_SIZE);
    }
    return true;
  }

  function stepWalkerLoop(ts) {
    walkerRafId = 0;
    if (walkerRailsMap.size === 0) return;

    walkerRailsMap.forEach((item, card) => {
      if (!card.isConnected || !item.canvas.isConnected) walkerRailsMap.delete(card);
    });
    if (walkerRailsMap.size === 0) return;

    const reduced = prefersReducedMotionWalkers();
    const paused = isMotionPausedWalkers();
    if (paused && walkerStaticDrawn) return;

    const nowSec = ts / 1000;
    let anyVisible = false;
    walkerRailsMap.forEach((item) => {
      if (!item.visible) return;
      anyVisible = true;
      drawWalkerRail(item, nowSec, reduced);
    });
    if (!anyVisible) return;
    if (reduced || paused) {
      walkerStaticDrawn = true;
      return;
    }

    walkerRafId = requestAnimationFrame(stepWalkerLoop);
  }

  function ensureWalkerLoop() {
    if (walkerRafId || walkerRailsMap.size === 0) return;
    if (document.hidden) return;
    let anyVisible = false;
    walkerRailsMap.forEach((item) => { if (item.visible) anyVisible = true; });
    if (!anyVisible) return;
    walkerRafId = requestAnimationFrame(stepWalkerLoop);
  }

  function onWalkerVisibilityChange() {
    if (document.hidden) {
      if (walkerRafId) { cancelAnimationFrame(walkerRafId); walkerRafId = 0; }
    } else {
      walkerStaticDrawn = false;
      ensureWalkerLoop();
    }
  }

  function findScrollContainer(el) {
    let cur = el && el.parentElement;
    let firstScrollableStyle = null;
    while (cur && cur !== document.documentElement) {
      try {
        const oy = window.getComputedStyle(cur).overflowY;
        if (oy === 'auto' || oy === 'scroll' || oy === 'overlay') {
          if (!firstScrollableStyle) firstScrollableStyle = cur;
          if (cur.scrollHeight > cur.clientHeight + 8) return cur;
        }
      } catch (e) {}
      cur = cur.parentElement;
    }
    return firstScrollableStyle || null;
  }

  function getWalkerObserverEntry(rootEl) {
    const key = rootEl || null;
    if (walkerObservers.has(key)) return walkerObservers.get(key);
    if (typeof IntersectionObserver === 'undefined') return null;
    const io = new IntersectionObserver((entries) => {
      let becameVisible = false;
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        const card = entry.target;
        const item = walkerRailsMap.get(card);
        if (!item || !item.canvas) continue;
        item.visible = Boolean(entry.isIntersecting);
        if (entry.isIntersecting) {
          if (item.canvas.dataset.agyOffscreen) delete item.canvas.dataset.agyOffscreen;
          becameVisible = true;
        } else {
          if (item.canvas.dataset.agyOffscreen !== '1') item.canvas.dataset.agyOffscreen = '1';
        }
      }
      if (becameVisible) ensureWalkerLoop();
    }, { root: key, rootMargin: WALKER_PREWAKE_MARGIN, threshold: 0 });
    const obj = { io, cards: typeof WeakSet !== 'undefined' ? new WeakSet() : null };
    walkerObservers.set(key, obj);
    return obj;
  }

  function observeWalkerCard(card, forceReobserve) {
    if (!card || typeof IntersectionObserver === 'undefined') return;
    const rootEl = findScrollContainer(card);
    if (cardObserverRoot && cardObserverRoot.has(card)) {
      const prevRoot = cardObserverRoot.get(card);
      if (prevRoot !== rootEl) {
        const prevEntry = walkerObservers.get(prevRoot);
        if (prevEntry) {
          try { prevEntry.io.unobserve(card); } catch (e) {}
          if (prevEntry.cards) prevEntry.cards.delete(card);
        }
      }
    }
    const entry = getWalkerObserverEntry(rootEl);
    if (!entry) return;
    if (forceReobserve && entry.cards && entry.cards.has(card)) {
      try { entry.io.unobserve(card); } catch (e) {}
      entry.cards.delete(card);
    }
    if (!entry.cards || !entry.cards.has(card)) {
      if (entry.cards) entry.cards.add(card);
      if (cardObserverRoot) cardObserverRoot.set(card, rootEl);
      try { entry.io.observe(card); } catch (e) {}
    }
  }

  function destroyAiWalkers() {
    if (walkerRafId) { cancelAnimationFrame(walkerRafId); walkerRafId = 0; }
    walkerStaticDrawn = false;
    if (walkerVisBound && typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', onWalkerVisibilityChange);
      walkerVisBound = false;
    }
    if (walkerResizeObserver) {
      try { walkerResizeObserver.disconnect(); } catch (e) {}
      walkerResizeObserver = null;
    }
    walkerObservers.forEach((entry) => {
      try { entry.io.disconnect(); } catch (e) {}
    });
    walkerObservers.clear();
    walkerRailsMap.clear();
    cardObserverRoot = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
    if (typeof document === 'undefined') return;
    document.querySelectorAll('.agy-ai-walker-rail').forEach((n) => n.remove());
  }

  function ensureWalkerResizeObserver() {
    if (walkerResizeObserver || typeof ResizeObserver === 'undefined') return walkerResizeObserver;
    walkerResizeObserver = new ResizeObserver((entries) => {
      for (let i = 0; i < entries.length; i++) {
        const card = entries[i].target;
        const item = walkerRailsMap.get(card);
        if (!item) continue;
        const w = Math.max(40, Math.round((entries[i].contentRect ? entries[i].contentRect.width : (card.clientWidth || 320)) - 28));
        if (w > 40) item.cssW = w;
      }
    });
    return walkerResizeObserver;
  }

  function syncAiWalkers(st) {
    if (typeof document === 'undefined') return;
    const s = st || {};
    if (s.aiWalkersEnabled === false) {
      destroyAiWalkers();
      return;
    }
    if (!walkerVisBound) {
      document.addEventListener('visibilitychange', onWalkerVisibilityChange);
      walkerVisBound = true;
    }
    const packKey = VALID_AI_WALKER_PACKS.has(s.aiWalkerPack) ? s.aiWalkerPack : 'mixed_party';
    const rawCount = parseInt(s.aiWalkerCount, 10);
    const count = Number.isFinite(rawCount) ? Math.max(1, Math.min(5, rawCount)) : 3;
    const sig = `${packKey}|${count}`;
    const pool = PIXEL_WALKER_PACK_LISTS[packKey] || PIXEL_WALKER_PACK_LISTS.mixed_party;

    const cards = document.querySelectorAll('.agy-shell [data-testid="agent-response"]');
    for (let idx = 0; idx < cards.length; idx++) {
      const card = cards[idx];
      const existing = card.querySelector(':scope > .agy-ai-walker-rail');
      const existingItem = walkerRailsMap.get(card);
      if (existing && existing.tagName === 'CANVAS' && existing.dataset.sig === sig && existingItem && existingItem.canvas === existing) {
        observeWalkerCard(card, false);
        continue;
      }
      if (existing) existing.remove();

      const canvas = document.createElement('canvas');
      canvas.className = 'agy-ai-walker-rail';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.dataset.sig = sig;

      const walkers = [];
      for (let i = 0; i < count; i++) {
        const spriteKey = pool[(idx + i) % pool.length];
        getWalkerSpriteImage(spriteKey);
        const lane = i % 3;
        const dur = AI_LANE_DURATIONS[i % AI_LANE_DURATIONS.length];
        const phase = Math.round((dur * ((i * 0.23 + idx * 0.17) % 0.92)) * 10) / 10;
        walkers.push({ spriteKey, lane, dur, phase });
      }

      card.appendChild(canvas);
      const ro = ensureWalkerResizeObserver();
      if (ro) { try { ro.observe(card); } catch (e) {} }
      walkerRailsMap.set(card, {
        canvas,
        ctx: null,
        card,
        sig,
        walkers,
        visible: true,
        cssW: Math.max(40, (card.clientWidth || 320) - 28),
        lastW: 0,
        lastDpr: 0
      });
      observeWalkerCard(card, true);
    }
    ensureWalkerLoop();
  }

  function destroyFrames() {
    destroyAiWalkers();
    if (window.__AGY_FRAMES_DESTROY__ === destroyFrames) {
      window.__AGY_FRAMES_DESTROY__ = null;
    }
  }
  window.__AGY_FRAMES_DESTROY__ = destroyFrames;

  function buildFramesCss(st, mainTheme, bubbleTheme, ctx) {
    return [
      buildUserFrameCss(st, mainTheme || {}, ctx),
      buildAiFrameCss(st, mainTheme || {}, ctx),
      buildAiWalkersCss(st),
      buildInputFrameCss(st, mainTheme || {}, bubbleTheme || mainTheme || {}, ctx)
    ].filter(Boolean).join('\n');
  }

  function resumeAiWalkers() {
    walkerStaticDrawn = false;
    ensureWalkerLoop();
  }

  AGY.mod.frames = {
    USER_FRAME_STYLES,
    AI_FRAME_STYLES,
    INPUT_FRAME_STYLES,
    AI_WALKER_PACKS,
    FRAME_COLOR_PRESETS,
    DRAGON_TINT_PRESETS,
    sanitizeColorChoice,
    resolveAccentHex,
    getDragonTintInfo,
    tintPatchFromFrameColor,
    frameColorFromDragonTint,
    getFrameAsset,
    getTerrainStripUrl,
    buildFramesCss,
    syncAiWalkers,
    resumeAiWalkers,
    destroyAiWalkers
  };
})();
