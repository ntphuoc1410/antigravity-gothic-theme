(() => {
  if (typeof AGY !== 'object' || !AGY.mod) return;
  if (typeof window.__AGY_FX_DESTROY__ === 'function') {
    try { window.__AGY_FX_DESTROY__(); } catch (e) {}
  }
  const legacyCanvas = document.getElementById('agy-fx-canvas');
  if (legacyCanvas) legacyCanvas.remove();

  const STYLE_ID = 'agy-fx-style';
  const CANVAS_ID = 'agy-fx-canvas-v2';
  const AURORA_ID = 'agy-fx-aurora';
  const MIST_ID = 'agy-fx-mist';
  const VIDEO_ID = 'agy-bg-video';
  const VIDEO_DIM_ID = 'agy-bg-video-dim';
  const HEAT_SVG_ID = 'agy-fx-heat-svg';
  const HEAT_FILTER_ID = 'agy-fx-heat-shimmer';
  const VIDEO_REV = '2';
  const PAUSE_BTN_ID = 'agy-fx-pause-btn';

  const CANVAS_MODES = new Set([
    'stardust', 'spirit_qi', 'fireflies', 'embers', 'meteors',
    'sakura', 'snow', 'cyber_rain', 'mist', 'aurora', 'clouds', 'spirit_butterflies', 'storm_rain', 'arcane_flames'
  ]);
  const DENSITY_CAPS = { low: 24, medium: 45, high: 72 };
  const CLOUD_CAPS = { low: 7, medium: 12, high: 18 };
  const MIST_VEIL_CAPS = { low: 14, medium: 22, high: 30 };
  const MIST_MOTE_CAPS = { low: 12, medium: 20, high: 28 };
  const BUTTERFLY_CAPS = { low: 10, medium: 16, high: 24 };
  const BUTTERFLY_MOTE_CAPS = { low: 12, medium: 18, high: 26 };
  const STORM_RAIN_CAPS = { low: 92, medium: 148, high: 215 };
  const FLAME_HEAT_WAVE_CAPS = { low: 26, medium: 42, high: 58 };
  const FLAME_EMBER_CAPS = { low: 24, medium: 40, high: 60 };
  const VALID_FLAME_PALETTES = new Set(['goblet_blue', 'gothic_amber', 'floo_emerald']);
  const MAX_SPLASH_RIPPLES = 22;
  const MAX_GLASS_SLIDERS = 18;
  const MAX_GLASS_CLING = 78;
  const MAX_GLASS_IMPACTS = 18;
  const MAX_SPARKS = 56;
  const MAX_RINGS = 12;
  const RUNE_GLYPHS = ['✦', '✧', '⋆', 'ᛟ', 'ᚨ', 'ᚱ', '☽', '⊹', '❖'];
  const VALID_SPARK_STYLES = new Set(['sparks', 'magic_stars', 'runes', 'embers', 'sakura_petals']);

  let ac = null, ro = null, rafId = 0, lastTs = 0, activeShell = null;
  let activeMode = 'off', activeDensity = 'medium', activeFlamePalette = 'goblet_blue', activeVideoName = '', activeVideoUrl = '';
  let lastVideoDimOpacity = '0';
  let videoWatchTimer = 0, lastVideoTime = -1, videoStallTicks = 0, videoRecoveryLevel = 0;
  let sparksEnabled = false, sparkStyle = 'magic_stars';
  let sendBurstEnabled = true, clickRippleEnabled = false, aiDonePulseEnabled = true;
  let lastSendBurstTs = 0, lastDonePulseTs = 0;
  let currentHoleClip = '', userPaused = false;
  let canvasW = 0, canvasH = 0, canvasDpr = 1, activeSparkCount = 0, activeRingCount = 0;
  let cachedCanvas = null, cachedCtx = null, lastStyleText = '';
  let cloudBmpKey = '', cloudBitmaps = [];
  let xianxiaMistKey = '', xianxiaMistBitmaps = [];
  let butterflyKey = '', butterflySprites = [];
  let auroraKey = '', auroraSprites = [], auroraBuf = null, auroraBufCtx = null, auroraTime = 0;
  let flameKey = '', flameSprites = [], heatWaveSprites = [], flameBuf = null, flameBufCtx = null, flameTime = 0, flameHeatPower = 0.6;
  let heatMapDataUrl = '', heatOffEl = null, heatDispEl = null, heatOffAcc = 0, heatLastUpdate = 0;
  let flameSurges = [];
  let flameSideCreep = [
    { val: 0.42, target: 0.64, timer: 2.8 },
    { val: 0.56, target: 0.78, timer: 2.1 }
  ];
  let stormTime = 0, stormNextBolt = 2.6, stormBolts = [], stormFlashVal = 0;
  let stormWind = -0.16, stormWindTarget = -0.16, stormWindTimer = 30.0;
  let stormRumble = null, stormNextRumble = 5.5;
  let stormGlassKey = '', stormGlassSprites = null, stormGlassImpactTimer = 0.25;
  let particles = [];
  let themeColors = {
    primary: '#fbbf24', secondary: '#38bdf8', isLight: false,
    modalBg: 'rgba(10, 15, 26, 0.94)', borderColor: 'rgba(56, 189, 248, 0.34)', uiTextColor: '#f1f5f9'
  };

  // Pre-allocated ring-buffer pools avoid per-keystroke / per-click GC churn
  const sparkPool = Array.from({ length: MAX_SPARKS }, () => ({
    active: false, kind: 'sparks', x: 0, y: 0, vx: 0, vy: 0, gravity: 120,
    life: 0, maxLife: 0.45, size: 2, rot: 0, vrot: 0, sway: 0, phase: 0,
    glyph: '✦', color: '#fbbf24', color2: '#ffffff'
  }));
  const ringPool = Array.from({ length: MAX_RINGS }, () => ({
    active: false, x: 0, y: 0, startR: 6, maxR: 44, life: 0, maxLife: 0.48,
    color: '#fbbf24', color2: '#38bdf8', dual: true
  }));
  const stormRipples = Array.from({ length: MAX_SPLASH_RIPPLES }, () => ({
    active: false, x: 0, y: 0, life: 0, maxLife: 0.55, maxR: 15, alpha: 0.45
  }));
  const stormGlassSliders = Array.from({ length: MAX_GLASS_SLIDERS }, () => ({
    active: false, x: 0, y: 0, r: 5, drainRate: 0.011, vy: 28, vx: 0,
    pauseT: 0, wobblePhase: 0, wobbleFreq: 2.2, wobbleBias: 0,
    shedDist: 0, alpha: 0.9, trail: [], headGone: false, stallFade: 0
  }));
  const stormGlassCling = Array.from({ length: MAX_GLASS_CLING }, () => ({
    active: false, x: 0, y: 0, r: 2.2, maxR: 4.5, life: 0, maxLife: 18,
    alpha: 0.8, fromTrail: false
  }));
  const stormGlassImpacts = Array.from({ length: MAX_GLASS_IMPACTS }, () => ({
    active: false, x: 0, y: 0, life: 0, maxLife: 0.30, maxR: 12, alpha: 0.8,
    sats: []
  }));

  const isEffectivelyPaused = () => Boolean(userPaused || document.hidden);

  function tr(key, fallback) {
    if (typeof AGY.t === 'function') {
      const val = AGY.t(key);
      if (val && val !== key) return val;
    }
    return fallback;
  }

  function hexToRgbTuple(hex, fallback) {
    const m = String(hex || '').trim().match(/^#([0-9a-fA-F]{6})$/);
    if (!m) return fallback;
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function smoothstep(edge0, edge1, x) {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  function hash2(ix, iy, seed) {
    let n = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  function vnoise(x, y, seed) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy, seed);
    const b = hash2(ix + 1, iy, seed);
    const c = hash2(ix, iy + 1, seed);
    const d = hash2(ix + 1, iy + 1, seed);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }

  function fbm(x, y, seed) {
    let v = 0, amp = 0.52, freq = 1;
    for (let o = 0; o < 4; o++) {
      v += amp * vnoise(x * freq, y * freq, seed + o * 37);
      freq *= 2.03;
      amp *= 0.5;
    }
    return v;
  }

  function ensureStyle() {
    const root = document.head || document.documentElement;
    if (!root) return;
    let el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement('style');
      el.id = STYLE_ID;
      root.appendChild(el);
    }
    const nextCss = `
      #${VIDEO_ID} { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; z-index:0; pointer-events:none; clip-path:var(--agy-hole-clip, none); }
      #${VIDEO_DIM_ID} { position:absolute !important; inset:0; z-index:0 !important; background:#000 !important; pointer-events:none; clip-path:var(--agy-hole-clip, none); }
      #${CANVAS_ID} { position:absolute; inset:0; width:100%; height:100%; z-index:15; pointer-events:none; clip-path:var(--agy-hole-clip, none); }
      #${PAUSE_BTN_ID} { position:fixed; right:14px; bottom:14px; z-index:42; display:inline-flex; align-items:center; gap:6px; height:28px; padding:0 10px; border-radius:999px; border:1px solid ${themeColors.borderColor}; background:${themeColors.modalBg}; color:${themeColors.uiTextColor}; font-size:11px; font-weight:500; line-height:1; cursor:pointer; opacity:0.76; transition:opacity 0.16s ease; }
      #${PAUSE_BTN_ID}:hover, #${PAUSE_BTN_ID}:focus-visible { opacity:1; outline:2px solid ${themeColors.primary}; outline-offset:2px; }
    `;
    if (nextCss !== lastStyleText || el.textContent !== nextCss) {
      lastStyleText = nextCss;
      el.textContent = nextCss;
    }
  }

  function applyHoleToElements() {
    const val = currentHoleClip || '';
    for (const id of [CANVAS_ID, AURORA_ID, MIST_ID, VIDEO_ID, VIDEO_DIM_ID]) {
      const el = document.getElementById(id);
      if (!el) continue;
      if (val) el.style.clipPath = val;
      else el.style.removeProperty('clip-path');
    }
  }

  function getCanvasAndCtx() {
    if (!cachedCanvas || !cachedCanvas.isConnected) {
      cachedCanvas = document.getElementById(CANVAS_ID);
      cachedCtx = null;
    }
    if (!cachedCanvas) return null;
    if (!cachedCtx) {
      cachedCtx = cachedCanvas.getContext('2d', { alpha: true, desynchronized: true }) || cachedCanvas.getContext('2d');
    }
    return cachedCtx ? { canvas: cachedCanvas, ctx: cachedCtx } : null;
  }

  function resizeCanvas() {
    const canvas = (cachedCanvas && cachedCanvas.isConnected) ? cachedCanvas : document.getElementById(CANVAS_ID);
    if (!canvas || !activeShell) return;
    cachedCanvas = canvas;
    const rect = activeShell.getBoundingClientRect();
    canvasW = Math.max(1, Math.round(rect.width || window.innerWidth || 1280));
    canvasH = Math.max(1, Math.round(rect.height || window.innerHeight || 800));
    canvasDpr = 1;
    const nextW = canvasW;
    const nextH = canvasH;
    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
    }
    if (!cachedCtx) {
      cachedCtx = canvas.getContext('2d', { alpha: true, desynchronized: true }) || canvas.getContext('2d');
    }
  }

  function clearCanvas() {
    const pair = getCanvasAndCtx();
    if (!pair) return;
    const { ctx } = pair;
    ctx.setTransform(canvasDpr, 0, 0, canvasDpr, 0, 0);
    ctx.clearRect(0, 0, canvasW, canvasH);
  }

  function seedParticle(p, mode, randomY, idx = 0, total = 1) {
    const w = canvasW || 1280, h = canvasH || 800;
    p.x = Math.random() * w;
    p.y = randomY ? Math.random() * h : -12;
    p.phase = Math.random() * Math.PI * 2;
    p.tint = Math.random() < 0.55 ? 0 : 1;
    if (mode === 'stardust') {
      p.y = Math.random() * h; p.r = 1.1 + Math.random() * 2.1;
      p.vx = (Math.random() - 0.5) * 10; p.vy = -5 - Math.random() * 12; p.alpha = 0.25 + Math.random() * 0.5;
    } else if (mode === 'spirit_qi') {
      p.y = randomY ? Math.random() * h : h + 12;
      p.r = 1.6 + Math.random() * 2.4; p.len = 16 + Math.random() * 26;
      p.vx = (Math.random() - 0.5) * 14; p.vy = -22 - Math.random() * 28; p.alpha = 0.28 + Math.random() * 0.42;
    } else if (mode === 'fireflies') {
      p.y = Math.random() * h; p.r = 1.5 + Math.random() * 1.9;
      p.vx = (Math.random() - 0.5) * 18; p.vy = (Math.random() - 0.5) * 14; p.alpha = 0.35 + Math.random() * 0.5;
    } else if (mode === 'embers') {
      const band = Math.random();
      if (band < 0.36) p.x = Math.random() * w * 0.24;
      else if (band < 0.72) p.x = w * 0.76 + Math.random() * w * 0.24;
      else p.x = w * 0.24 + Math.random() * w * 0.52;
      p.y = randomY ? Math.random() * h : h + 8 + Math.random() * 24;
      p.r = 1.3 + Math.random() * 2.1; p.emberIdx = Math.floor(Math.random() * 4);
      p.vx = (Math.random() - 0.5) * 18; p.vy = -24 - Math.random() * 34;
      p.sway = 10 + Math.random() * 14; p.alpha = 0.45 + Math.random() * 0.45;
    } else if (mode === 'meteors') {
      if (typeof p.isMeteor !== 'boolean') p.isMeteor = (idx % 5 < 2);
      if (p.isMeteor) {
        p.x = randomY ? (w * 0.2 + Math.random() * w * 0.95) : (w * 0.2 + Math.random() * w * 0.95);
        p.y = randomY ? Math.random() * h * 0.55 : -20 - Math.random() * 90;
        const spd = 260 + Math.random() * 180;
        p.vx = -spd * 0.84; p.vy = spd * 0.54;
        p.dx = p.vx / spd; p.dy = p.vy / spd;
        p.len = 115 + Math.random() * 105;
        p.r = 1.6 + Math.random() * 1.2; p.alpha = 0.72 + Math.random() * 0.26;
        p.wait = randomY ? (idx < total * 0.5 ? 0 : 0.2 + Math.random() * 1.4) : (0.15 + Math.random() * 1.1);
      } else {
        p.x = Math.random() * w; p.y = Math.random() * h * 0.85;
        p.r = 1.1 + Math.random() * 1.4; p.alpha = 0.35 + Math.random() * 0.55;
      }
    } else if (mode === 'sakura') {
      p.r = 4 + Math.random() * 4.2; p.vx = 14 + Math.random() * 20; p.vy = 22 + Math.random() * 24;
      p.rot = Math.random() * Math.PI * 2; p.vrot = (Math.random() - 0.5) * 2.2; p.alpha = 0.42 + Math.random() * 0.36;
    } else if (mode === 'snow') {
      const d = 0.4 + Math.random() * 0.85;
      p.r = 1.4 + d * 2.6; p.vx = (Math.random() - 0.5) * 14; p.vy = 18 + d * 28; p.alpha = 0.30 + d * 0.42;
    } else if (mode === 'clouds') {
      const band = idx % 3;
      const yMin = band === 0 ? 0.03 : (band === 1 ? 0.33 : 0.68);
      const yMax = band === 0 ? 0.26 : (band === 1 ? 0.58 : 0.92);
      const scale = (band === 0 ? 1.06 : (band === 2 ? 1.18 : 0.90)) + Math.random() * 0.56;
      const bandPools = [
        [0, 2, 4, 6, 3], // Upper sky: fuller moonlit cloud shapes
        [1, 3, 5, 4, 7], // Mid sky: wispy ethereal shapes
        [1, 5, 7, 3, 6]  // Lower valley: long gossamer drifting mist ribbons
      ];
      const pool = bandPools[band];
      p.variant = pool[Math.floor(idx / 3 + Math.random() * pool.length) % pool.length];
      p.flipX = (idx % 2 === 1);
      const wideSet = p.variant === 1 || p.variant === 5 || p.variant === 7;
      p.w = Math.round((wideSet ? 500 : 410) * scale);
      p.h = Math.round(p.w * (wideSet ? 0.36 : 0.45));
      p.x = randomY ? (Math.random() * (w + p.w * 1.1) - p.w * 0.85) : (-p.w - Math.random() * 180);
      p.baseY = h * (yMin + Math.random() * (yMax - yMin)) - p.h * 0.5;
      p.y = p.baseY;
      p.vx = (10 + Math.random() * 14) * (band === 0 ? 0.82 : (band === 2 ? 1.18 : 0.96));
      p.ampY = 4 + Math.random() * 7;
      // Higher sky clouds are clearer & moonlit; lower drifting clouds are softer & more translucent
      p.alpha = band === 0
        ? (0.50 + Math.random() * 0.18)
        : (band === 2 ? (0.24 + Math.random() * 0.12) : (0.16 + Math.random() * 0.09));
    } else if (mode === 'mist') {
      const veilCount = MIST_VEIL_CAPS[activeDensity] || MIST_VEIL_CAPS.medium;
      const isMote = idx >= veilCount;
      p.isMote = isMote;
      if (isMote) {
        const dir = (idx % 2 === 0) ? 1 : -1;
        p.x = Math.random() * w;
        p.y = randomY ? (h * (0.14 + Math.random() * 0.84)) : (h + 8 + Math.random() * 32);
        p.r = 1.3 + Math.random() * 1.5;
        p.vx = dir * (7 + Math.random() * 13);
        p.vy = -(8 + Math.random() * 13);
        p.sway = 9 + Math.random() * 13;
        p.moteCol = idx % 3;
        p.alpha = 0.46 + Math.random() * 0.44;
      } else {
        const dir = (idx % 2 === 0) ? 1 : -1;
        const isBaseBed = idx < 2; // 2 extra-wide counter-drifting blankets prevent any empty middle gap
        const lowerLayer = isBaseBed || (idx % 5) < 3;
        const scale = isBaseBed
          ? (1.55 + Math.random() * 0.25)
          : ((lowerLayer ? 1.32 : 1.12) + Math.random() * 0.58);
        p.dir = dir;
        p.isBaseBed = isBaseBed;
        p.variant = idx % 7;
        p.flipX = dir < 0;
        p.flipY = (idx % 4 >= 2);
        p.w = Math.round((isBaseBed ? Math.max(820, w * 0.92) : (lowerLayer ? 720 : 640)) * (isBaseBed ? 1 : scale));
        p.h = Math.round(p.w * (isBaseBed ? 0.36 : (lowerLayer ? 0.38 : 0.42)));
        if (randomY) {
          // Evenly stagger initial X across screen so fog blankets the entire width continuously
          const frac = (idx + 0.25 + Math.random() * 0.5) / Math.max(1, veilCount);
          p.x = frac * (w + p.w * 0.9) - p.w * 0.72;
        } else {
          p.x = dir > 0 ? (-p.w * 0.92 - Math.random() * 90) : (w - p.w * 0.08 + Math.random() * 90);
        }
        const yFrac = isBaseBed
          ? (idx === 0 ? 0.76 : 0.62)
          : (lowerLayer ? (0.54 + Math.random() * 0.40) : (0.12 + Math.random() * 0.44));
        p.baseY = h * yFrac - p.h * 0.5;
        p.y = p.baseY;
        p.vx = dir * (isBaseBed ? (11 + idx * 3) : ((14 + Math.random() * 19) * (lowerLayer ? 1.06 : 0.88)));
        p.ampY = isBaseBed ? 8 : (7 + Math.random() * 13);
        p.alpha = isBaseBed
          ? 0.30
          : (lowerLayer ? (0.34 + Math.random() * 0.18) : (0.24 + Math.random() * 0.14));
      }
    } else if (mode === 'spirit_butterflies') {
      const bfCount = BUTTERFLY_CAPS[activeDensity] || BUTTERFLY_CAPS.medium;
      const isMote = idx >= bfCount;
      p.isMote = isMote;
      if (isMote) {
        p.x = Math.random() * w;
        p.y = randomY ? Math.random() * h : (h + 10 + Math.random() * 30);
        p.r = 1.2 + Math.random() * 1.5;
        p.vx = (Math.random() - 0.5) * 14;
        p.vy = -(8 + Math.random() * 14);
        p.sway = 10 + Math.random() * 12;
        p.moteCol = idx % 4;
        p.alpha = 0.36 + Math.random() * 0.48;
      } else {
        const fromLeft = (idx % 2 === 0);
        const zone = idx % 3;
        p.palette = idx % 4;
        p.size = 0.58 + Math.random() * 0.48; // 0.58..1.06 scale (~26..48px wingspan)
        if (randomY) {
          // Bias slightly toward scenic left/right flanks & upper/lower sky while allowing graceful crossings
          if (zone === 0) p.x = Math.random() * w * 0.34;
          else if (zone === 1) p.x = w * 0.66 + Math.random() * w * 0.34;
          else p.x = Math.random() * w;
          p.y = h * (0.08 + Math.random() * 0.78);
        } else {
          p.x = fromLeft ? (-24 - Math.random() * 48) : (w + 24 + Math.random() * 48);
          p.y = h * (0.12 + Math.random() * 0.72);
        }
        const baseAngle = fromLeft
          ? ((Math.random() - 0.5) * 0.75)
          : (Math.PI + (Math.random() - 0.5) * 0.75);
        p.heading = baseAngle;
        p.speed = 26 + Math.random() * 28;
        p.turnFreq = 0.45 + Math.random() * 0.55;
        p.turnAmp = 0.55 + Math.random() * 0.70;
        p.wingPhase = Math.random() * Math.PI * 2;
        p.wingSpeed = 6.2 + Math.random() * 3.4; // Natural graceful butterfly wingbeat (~1–1.5 Hz)
        p.alpha = 0.74 + Math.random() * 0.24;
        p.trailTimer = 0;
        if (!p.trail) {
          p.trail = Array.from({ length: 5 }, () => ({ x: p.x, y: p.y, a: 0 }));
        } else {
          for (let ti = 0; ti < p.trail.length; ti++) { p.trail[ti].x = p.x; p.trail[ti].y = p.y; p.trail[ti].a = 0; }
        }
      }
    } else if (mode === 'storm_rain') {
      const layer = idx % 3; // 0 = far, 1 = mid, 2 = near
      p.layer = layer;
      const pad = Math.max(220, w * 0.22);
      p.x = randomY ? (Math.random() * (w + pad * 2) - pad) : (Math.random() * (w + pad * 2) - pad);
      p.y = randomY ? (Math.random() * h) : (-20 - Math.random() * 90);
      if (layer === 0) {
        p.len = 14 + Math.random() * 8;
        p.vy = 410 + Math.random() * 110;
        p.w = 0.8;
        p.alpha = 0.16 + Math.random() * 0.11;
        p.hitY = h - 22 - Math.random() * 24;
      } else if (layer === 1) {
        p.len = 22 + Math.random() * 11;
        p.vy = 560 + Math.random() * 135;
        p.w = 1.05;
        p.alpha = 0.28 + Math.random() * 0.15;
        p.hitY = h - 12 - Math.random() * 28;
      } else {
        p.len = 30 + Math.random() * 14;
        p.vy = 720 + Math.random() * 170;
        p.w = 1.35;
        p.alpha = 0.42 + Math.random() * 0.18;
        p.hitY = h - 4 - Math.random() * 32;
      }
      p.vx = stormWind * p.vy;
    } else if (mode === 'arcane_flames') {
      const heatCount = FLAME_HEAT_WAVE_CAPS[activeDensity] || FLAME_HEAT_WAVE_CAPS.medium;
      const isHeatWave = idx < heatCount;
      p.isHeatWave = isHeatWave;
      if (isHeatWave) {
        p.variant = idx % 8;
        const isLongPlume = (p.variant === 0 || p.variant === 2 || p.variant === 3 || p.variant === 6 || p.variant === 7);
        p.isLong = isLongPlume;
        p.baseSize = Math.round((isLongPlume ? 112 : 98) + Math.random() * 72);
        // Elongated smoke plumes stretch 1.55x-2.15x longer like real rising smoke ribbons!
        p.scaleX = isLongPlume ? (0.68 + Math.random() * 0.34) : (0.82 + Math.random() * 0.44);
        p.scaleY = isLongPlume ? (1.55 + Math.random() * 0.62) : (0.84 + Math.random() * 0.38);
        const sideBias = Math.random();
        if (sideBias < 0.36) p.x = Math.random() * w * 0.28;
        else if (sideBias < 0.72) p.x = w * 0.72 + Math.random() * w * 0.28;
        else p.x = w * 0.18 + Math.random() * w * 0.64;
        p.y = randomY ? (h * (0.06 + Math.random() * 0.92)) : (h - 10 - Math.random() * 44);
        p.vx = (Math.random() - 0.5) * 16;
        p.vy = -(30 + Math.random() * 30);
        p.sway = 15 + Math.random() * 20;
        // Keep long rising smoke plumes oriented generally upward with gentle natural tilt
        p.rot = isLongPlume ? ((Math.random() - 0.5) * 0.55) : (Math.random() * Math.PI * 2);
        p.vrot = (Math.random() < 0.5 ? -1 : 1) * (isLongPlume ? (0.03 + Math.random() * 0.05) : (0.06 + Math.random() * 0.11));
        p.flipX = (idx % 2 === 1);
        p.alpha = 0.58 + Math.random() * 0.28;
      } else {
        // Rising embers, fiery sparks & sultry drifting ash/heat wisps buoyed upward by intense heat
        const isAsh = (idx % 4 === 0);
        p.isAsh = isAsh;
        const zone = Math.random();
        if (zone < 0.36) p.x = Math.random() * w * 0.26;
        else if (zone < 0.72) p.x = w * 0.74 + Math.random() * w * 0.26;
        else p.x = w * 0.22 + Math.random() * w * 0.56;
        p.y = randomY ? (h * (0.08 + Math.random() * 0.90)) : (h - 10 - Math.random() * 60);
        p.r = isAsh ? (1.6 + Math.random() * 1.9) : (1.2 + Math.random() * 2.0);
        p.vx = (Math.random() - 0.5) * 28;
        p.vy = -(40 + Math.random() * 72);
        p.sway = 18 + Math.random() * 24;
        p.cIdx = idx % 3;
        p.alpha = isAsh ? (0.30 + Math.random() * 0.24) : (0.48 + Math.random() * 0.42);
      }
    } else if (mode === 'aurora') {
      p.isAurora = true;
    } else {
      p.r = 14 + Math.random() * 22; p.vx = -22 - Math.random() * 18; p.vy = 320 + Math.random() * 220; p.alpha = 0.24 + Math.random() * 0.44;
    }
  }

  function ensureCloudBitmaps() {
    const key = `${themeColors.primary}|${themeColors.secondary}|${themeColors.isLight ? 'L' : 'D'}`;
    if (cloudBmpKey === key && cloudBitmaps.length === 8) return cloudBitmaps;
    cloudBmpKey = key;
    const pRgb = hexToRgbTuple(themeColors.primary, [251, 191, 36]);
    const sRgb = hexToRgbTuple(themeColors.secondary, [56, 189, 248]);
    const hiCol = themeColors.isLight ? [238, 243, 250] : [244, 248, 255];
    const loCol = themeColors.isLight
      ? [Math.round(142 + sRgb[0] * 0.15), Math.round(156 + sRgb[1] * 0.15), Math.round(178 + sRgb[2] * 0.15)]
      : [Math.round(136 + sRgb[0] * 0.26), Math.round(152 + sRgb[1] * 0.24), Math.round(192 + sRgb[2] * 0.22)];
    const rimCol = [
      Math.round(hiCol[0] * 0.84 + pRgb[0] * 0.16),
      Math.round(hiCol[1] * 0.84 + pRgb[1] * 0.16),
      Math.round(hiCol[2] * 0.84 + pRgb[2] * 0.16)
    ];

    // 8 distinct organic cloud silhouettes: cumulus, long silk ribbon, twin peaks, crescent wisp, asymmetric billow, cirrus veil, palace cloud, valley mist strip
    const variants = [
      { seed: 11, lobes: [[0.28, 0.56, 0.24, 0.25], [0.50, 0.42, 0.28, 0.32], [0.72, 0.55, 0.23, 0.24], [0.50, 0.61, 0.36, 0.20]] },
      { seed: 47, lobes: [[0.20, 0.56, 0.18, 0.18], [0.38, 0.49, 0.26, 0.23], [0.61, 0.48, 0.28, 0.22], [0.80, 0.55, 0.17, 0.17]] },
      { seed: 89, lobes: [[0.32, 0.46, 0.24, 0.29], [0.62, 0.44, 0.25, 0.30], [0.48, 0.59, 0.34, 0.22], [0.78, 0.58, 0.17, 0.19]] },
      { seed: 137, lobes: [[0.28, 0.58, 0.22, 0.20], [0.47, 0.46, 0.27, 0.25], [0.68, 0.51, 0.24, 0.22]] },
      { seed: 173, lobes: [[0.29, 0.45, 0.26, 0.30], [0.48, 0.52, 0.28, 0.25], [0.69, 0.57, 0.23, 0.19], [0.82, 0.60, 0.14, 0.14]] },
      { seed: 211, lobes: [[0.24, 0.52, 0.21, 0.17], [0.50, 0.48, 0.34, 0.20], [0.75, 0.54, 0.21, 0.16]] },
      { seed: 257, lobes: [[0.24, 0.58, 0.20, 0.22], [0.41, 0.44, 0.24, 0.28], [0.58, 0.40, 0.23, 0.30], [0.75, 0.54, 0.21, 0.22], [0.50, 0.63, 0.37, 0.18]] },
      { seed: 307, lobes: [[0.22, 0.55, 0.20, 0.16], [0.46, 0.53, 0.32, 0.19], [0.72, 0.55, 0.24, 0.17]] }
    ];
    const bw = 220, bh = 98;
    cloudBitmaps = variants.map((vt) => {
      const c = document.createElement('canvas');
      c.width = bw; c.height = bh;
      const g = c.getContext('2d');
      if (!g) return c;
      const img = g.createImageData(bw, bh);
      const d = img.data;
      for (let y = 0; y < bh; y++) {
        const v = y / (bh - 1);
        const edgeY = smoothstep(0.04, 0.26, v) * smoothstep(0.04, 0.24, 1 - v);
        if (edgeY <= 0.001) continue;
        for (let x = 0; x < bw; x++) {
          const u = x / (bw - 1);
          const edgeX = smoothstep(0.02, 0.20, u) * smoothstep(0.02, 0.20, 1 - u);
          if (edgeX <= 0.001) continue;
          let shape = 0;
          for (let k = 0; k < vt.lobes.length; k++) {
            const lb = vt.lobes[k];
            const dx = (u - lb[0]) / lb[2];
            const dy = (v - lb[1]) / lb[3];
            const dist2 = dx * dx + dy * dy;
            if (dist2 < 1) {
              const s = 1 - dist2;
              shape = Math.max(shape, Math.pow(s, 1.4));
            }
          }
          if (shape <= 0.002) continue;
          const wx = fbm(u * 3.1, v * 2.1, vt.seed + 71) - 0.5;
          const wy = fbm(u * 3.1 + 5.3, v * 2.1 + 2.1, vt.seed + 149) - 0.5;
          const n = fbm(u * 4.8 + wx * 1.4, v * 3.0 + wy * 1.05, vt.seed);
          const wisp = fbm(u * 8.6 - wx * 0.9, v * 5.2 + wy * 0.8, vt.seed + 223);
          const raw = shape * (0.50 + 0.94 * n) + shape * 0.28 * (wisp - 0.42);
          const dens = smoothstep(0.10, 0.58, raw) * edgeX * edgeY;
          if (dens <= 0.004) continue;
          const lit = smoothstep(0.76, 0.18, v) * (0.52 + 0.48 * n);
          const rim = smoothstep(0.56, 0.16, v) * smoothstep(0.38, 0.74, wisp) * 0.42;
          const r = loCol[0] + (hiCol[0] - loCol[0]) * lit + (rimCol[0] - hiCol[0]) * rim;
          const gr = loCol[1] + (hiCol[1] - loCol[1]) * lit + (rimCol[1] - hiCol[1]) * rim;
          const b = loCol[2] + (hiCol[2] - loCol[2]) * lit + (rimCol[2] - hiCol[2]) * rim;
          const idx4 = (y * bw + x) * 4;
          d[idx4] = Math.max(0, Math.min(255, Math.round(r)));
          d[idx4 + 1] = Math.max(0, Math.min(255, Math.round(gr)));
          d[idx4 + 2] = Math.max(0, Math.min(255, Math.round(b)));
          d[idx4 + 3] = Math.max(0, Math.min(255, Math.round(dens * 245)));
        }
      }
      g.putImageData(img, 0, 0);
      return c;
    });
    return cloudBitmaps;
  }

  function ensureXianxiaMistBitmaps() {
    const key = `${themeColors.primary}|${themeColors.secondary}|${themeColors.isLight ? 'L' : 'D'}`;
    if (xianxiaMistKey === key && xianxiaMistBitmaps.length === 7) return xianxiaMistBitmaps;
    xianxiaMistKey = key;
    const pRgb = hexToRgbTuple(themeColors.primary, [251, 191, 36]);
    const sRgb = hexToRgbTuple(themeColors.secondary, [56, 189, 248]);
    // Ethereal Xianxia palette: celadon-jade vapor, pearlescent moonlight mist, subtle celestial shimmer
    const jadeCol = themeColors.isLight
      ? [Math.round(126 + sRgb[0] * 0.18), Math.round(180 + sRgb[1] * 0.14), Math.round(190 + sRgb[2] * 0.14)]
      : [Math.round(138 + sRgb[0] * 0.24), Math.round(220 + sRgb[1] * 0.15), Math.round(234 + sRgb[2] * 0.10)];
    const pearlCol = themeColors.isLight ? [232, 242, 250] : [240, 248, 255];
    const glintCol = [
      Math.round(pearlCol[0] * 0.62 + pRgb[0] * 0.38),
      Math.round(pearlCol[1] * 0.62 + pRgb[1] * 0.38),
      Math.round(pearlCol[2] * 0.62 + pRgb[2] * 0.38)
    ];

    // 7 distinct sprawling, amorphous diffused fog banks (wide organic spreads with no hard shape outline)
    const banks = [
      { seed: 19, fx: 2.2, fy: 1.7, tilt: 0.08, biasY: 0.52, warp: 1.65, ridgeMix: 0.30 },
      { seed: 61, fx: 2.8, fy: 2.0, tilt: -0.09, biasY: 0.48, warp: 1.90, ridgeMix: 0.36 },
      { seed: 107, fx: 1.9, fy: 1.5, tilt: 0.04, biasY: 0.55, warp: 1.50, ridgeMix: 0.24 },
      { seed: 151, fx: 3.1, fy: 2.2, tilt: -0.06, biasY: 0.46, warp: 2.05, ridgeMix: 0.40 },
      { seed: 197, fx: 2.4, fy: 1.8, tilt: 0.11, biasY: 0.50, warp: 1.75, ridgeMix: 0.32 },
      { seed: 241, fx: 2.6, fy: 1.6, tilt: -0.10, biasY: 0.54, warp: 1.80, ridgeMix: 0.28 },
      { seed: 293, fx: 2.1, fy: 2.1, tilt: 0.05, biasY: 0.47, warp: 1.60, ridgeMix: 0.34 }
    ];
    const bw = 240, bh = 104;
    xianxiaMistBitmaps = banks.map((bk) => {
      const c = document.createElement('canvas');
      c.width = bw; c.height = bh;
      const g = c.getContext('2d');
      if (!g) return c;
      const img = g.createImageData(bw, bh);
      const d = img.data;
      for (let y = 0; y < bh; y++) {
        const v = y / (bh - 1);
        const edgeY = smoothstep(0.02, 0.34, v) * smoothstep(0.02, 0.34, 1 - v);
        if (edgeY <= 0.001) continue;
        for (let x = 0; x < bw; x++) {
          const u = x / (bw - 1);
          const edgeX = smoothstep(0.01, 0.30, u) * smoothstep(0.01, 0.30, 1 - u);
          if (edgeX <= 0.001) continue;
          // Broad sprawling organic fog field with gentle diagonal drift — no distinct silhouette shape
          const centerY = bk.biasY + (u - 0.5) * bk.tilt + Math.sin(u * Math.PI * 1.4 + bk.seed) * 0.06;
          const dy = (v - centerY) / 0.44;
          const dx = (u - 0.5) / 0.52;
          const broadEnv = Math.exp(-(dx * dx * 0.85 + dy * dy * 1.35));
          if (broadEnv <= 0.01) continue;
          const q1 = fbm(u * bk.fx, v * bk.fy, bk.seed + 37) - 0.5;
          const q2 = fbm(u * bk.fx + 4.3, v * bk.fy + 1.9, bk.seed + 79) - 0.5;
          const n1 = fbm(u * (bk.fx * 1.35) + q1 * bk.warp, v * (bk.fy * 1.25) + q2 * (bk.warp * 0.72), bk.seed);
          const n2 = fbm(u * (bk.fx * 2.4) - q1 * 1.1, v * (bk.fy * 2.0) + q2 * 0.9, bk.seed + 131);
          const ridge = Math.pow(1 - Math.abs(n2 * 2 - 1), 1.45);
          // Mostly soft spreading haze + delicate curling wisps so it stays truly misty & non-solid
          const vapor = broadEnv * ((1 - bk.ridgeMix) * (0.28 + 0.92 * n1) + bk.ridgeMix * ridge);
          const dens = smoothstep(0.10, 0.76, vapor) * edgeX * edgeY;
          if (dens <= 0.003) continue;
          const silkHi = smoothstep(0.26, 0.84, n1 * 0.55 + ridge * 0.45);
          const goldSpark = smoothstep(0.62, 0.94, ridge) * 0.30;
          const r = jadeCol[0] + (pearlCol[0] - jadeCol[0]) * silkHi + (glintCol[0] - pearlCol[0]) * goldSpark;
          const gr = jadeCol[1] + (pearlCol[1] - jadeCol[1]) * silkHi + (glintCol[1] - pearlCol[1]) * goldSpark;
          const b = jadeCol[2] + (pearlCol[2] - jadeCol[2]) * silkHi + (glintCol[2] - pearlCol[2]) * goldSpark;
          const idx4 = (y * bw + x) * 4;
          d[idx4] = Math.max(0, Math.min(255, Math.round(r)));
          d[idx4 + 1] = Math.max(0, Math.min(255, Math.round(gr)));
          d[idx4 + 2] = Math.max(0, Math.min(255, Math.round(b)));
          d[idx4 + 3] = Math.max(0, Math.min(255, Math.round(dens * 212)));
        }
      }
      g.putImageData(img, 0, 0);
      return c;
    });
    return xianxiaMistBitmaps;
  }

  function ensureButterflySprites() {
    const key = `${themeColors.primary}|${themeColors.secondary}|${themeColors.isLight ? 'L' : 'D'}`;
    if (butterflyKey === key && butterflySprites.length === 4) return butterflySprites;
    butterflyKey = key;
    // 4 Xianxia luminous translucent butterfly palettes: Celestial Jade, Immortal Gold, Moonlight Ice, Amethyst Spirit
    const pals = [
      { inner: 'rgba(236, 254, 255, 0.96)', mid: 'rgba(94, 234, 212, 0.84)', outer: 'rgba(20, 184, 166, 0.36)', rim: 'rgba(204, 251, 241, 0.95)', glow: '#5eead4' },
      { inner: 'rgba(255, 251, 235, 0.96)', mid: 'rgba(253, 224, 71, 0.82)', outer: 'rgba(245, 158, 11, 0.36)', rim: 'rgba(254, 249, 195, 0.95)', glow: '#fde68a' },
      { inner: 'rgba(240, 249, 255, 0.96)', mid: 'rgba(125, 211, 252, 0.82)', outer: 'rgba(56, 189, 248, 0.34)', rim: 'rgba(224, 242, 254, 0.95)', glow: '#7dd3fc' },
      { inner: 'rgba(250, 245, 255, 0.96)', mid: 'rgba(216, 180, 254, 0.84)', outer: 'rgba(168, 85, 247, 0.38)', rim: 'rgba(243, 232, 255, 0.95)', glow: '#d8b4fe' }
    ];
    const sw = 52, sh = 64;
    butterflySprites = pals.map((pal) => {
      const c = document.createElement('canvas');
      c.width = sw; c.height = sh;
      const g = c.getContext('2d');
      if (!g) return { canvas: c, glow: pal.glow };

      // Draw right-side upper forewing (anchor body center at x=2, y=32)
      const foreGrad = g.createRadialGradient(4, 28, 2, 18, 22, 36);
      foreGrad.addColorStop(0, pal.inner);
      foreGrad.addColorStop(0.45, pal.mid);
      foreGrad.addColorStop(1, pal.outer);
      g.fillStyle = foreGrad;
      g.beginPath();
      g.moveTo(2, 31);
      g.bezierCurveTo(10, 12, 34, 2, 47, 10);
      g.bezierCurveTo(51, 17, 44, 30, 28, 35);
      g.bezierCurveTo(18, 37, 8, 35, 2, 33);
      g.closePath();
      g.fill();

      // Draw graceful swallowtail lower hindwing
      const hindGrad = g.createRadialGradient(4, 35, 1, 14, 44, 28);
      hindGrad.addColorStop(0, pal.inner);
      hindGrad.addColorStop(0.5, pal.mid);
      hindGrad.addColorStop(1, pal.outer);
      g.fillStyle = hindGrad;
      g.beginPath();
      g.moveTo(2, 33);
      g.bezierCurveTo(15, 33, 33, 37, 34, 46);
      g.bezierCurveTo(33, 52, 24, 54, 18, 59);
      g.bezierCurveTo(15, 62, 12, 58, 12, 52);
      g.bezierCurveTo(9, 48, 5, 43, 2, 36);
      g.closePath();
      g.fill();

      // Delicate glowing wing rim & inner veins
      g.strokeStyle = pal.rim;
      g.lineWidth = 1.15;
      g.beginPath();
      g.moveTo(2, 31);
      g.bezierCurveTo(10, 12, 34, 2, 47, 10);
      g.bezierCurveTo(50, 16, 44, 29, 28, 35);
      g.stroke();

      g.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      g.lineWidth = 0.85;
      g.beginPath();
      g.moveTo(3, 31); g.quadraticCurveTo(22, 18, 41, 13);
      g.moveTo(3, 32); g.quadraticCurveTo(20, 25, 36, 24);
      g.moveTo(3, 35); g.quadraticCurveTo(16, 42, 26, 46);
      g.stroke();

      // Tiny luminous wing-tip shimmer dot
      g.fillStyle = 'rgba(255, 255, 255, 0.9)';
      g.beginPath(); g.arc(38, 13, 1.7, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(27, 45, 1.2, 0, Math.PI * 2); g.fill();

      return { canvas: c, glow: pal.glow };
    });
    return butterflySprites;
  }

  function ensureAuroraAssets() {
    const key = `${themeColors.primary}|${themeColors.secondary}|${themeColors.isLight ? 'L' : 'D'}`;
    if (!auroraBuf) {
      auroraBuf = document.createElement('canvas');
      auroraBuf.width = 360;
      auroraBuf.height = 202;
      auroraBufCtx = auroraBuf.getContext('2d', { alpha: true });
    }
    if (auroraKey === key && auroraSprites.length === 3) return auroraSprites;
    auroraKey = key;
    const pRgb = hexToRgbTuple(themeColors.primary, [251, 191, 36]);
    const sRgb = hexToRgbTuple(themeColors.secondary, [56, 189, 248]);
    const palettes = [
      // Hero Borealis: saturated neon emerald lower rim -> rich turquoise mid -> deep aurora violet upper rays
      { bot: [54, 255, 162], mid: [16, 224, 226], top: [148, 76, 255] },
      // Cosmic Aurora: rich electric cyan lower rim -> vivid amethyst mid -> vibrant orchid-magenta tips
      { bot: [42, 232, 255], mid: [172, 92, 255], top: [238, 82, 224] },
      // Theme-harmonized deep emerald/primary rim -> vivid secondary mid -> rich twilight violet top
      {
        bot: [Math.round(52 + pRgb[0] * 0.22), Math.round(230 + pRgb[1] * 0.10), Math.round(158 + pRgb[2] * 0.20)],
        mid: [Math.round(sRgb[0] * 0.78 + 42), Math.round(sRgb[1] * 0.78 + 52), Math.round(sRgb[2] * 0.78 + 64)],
        top: [138, 76, 252]
      }
    ];
    const sw = 28, sh = 164;
    auroraSprites = palettes.map((pal) => {
      const c = document.createElement('canvas');
      c.width = sw; c.height = sh;
      const g = c.getContext('2d');
      if (!g) return c;
      const img = g.createImageData(sw, sh);
      const d = img.data;
      const cx = (sw - 1) * 0.5;
      for (let y = 0; y < sh; y++) {
        const v = y / (sh - 1); // 0 = upper sky, 1 = lower luminous curtain rim
        let prof;
        if (v >= 0.80) {
          const dv = (v - 0.80) / 0.088;
          prof = Math.exp(-dv * dv) * smoothstep(0.99, 0.90, v);
        } else {
          const uv = (0.80 - v) / 0.42;
          prof = Math.exp(-Math.pow(uv, 1.16)) * smoothstep(0.02, 0.16, v);
        }
        if (prof <= 0.002) continue;
        const coreBoost = 1 + 0.62 * Math.exp(-Math.pow((v - 0.80) / 0.042, 2));
        let r, gr, b;
        if (v >= 0.52) {
          const t = smoothstep(0.52, 0.84, v);
          r = pal.mid[0] + (pal.bot[0] - pal.mid[0]) * t;
          gr = pal.mid[1] + (pal.bot[1] - pal.mid[1]) * t;
          b = pal.mid[2] + (pal.bot[2] - pal.mid[2]) * t;
        } else {
          const t = smoothstep(0.12, 0.52, v);
          r = pal.top[0] + (pal.mid[0] - pal.top[0]) * t;
          gr = pal.top[1] + (pal.mid[1] - pal.top[1]) * t;
          b = pal.top[2] + (pal.mid[2] - pal.top[2]) * t;
        }
        const hot = Math.exp(-Math.pow((v - 0.80) / 0.028, 2)) * 0.11;
        r = r + (255 - r) * hot;
        gr = gr + (255 - gr) * hot;
        b = b + (255 - b) * hot;
        for (let x = 0; x < sw; x++) {
          const dx = (x - cx) / 5.9;
          const gx = Math.exp(-dx * dx) * smoothstep(0, 2.6, x) * smoothstep(0, 2.6, (sw - 1) - x);
          const a = Math.min(1, prof * gx * coreBoost);
          if (a <= 0.003) continue;
          const idx4 = (y * sw + x) * 4;
          d[idx4] = Math.min(255, Math.round(r));
          d[idx4 + 1] = Math.min(255, Math.round(gr));
          d[idx4 + 2] = Math.min(255, Math.round(b));
          d[idx4 + 3] = Math.min(255, Math.round(a * 255));
        }
      }
      g.putImageData(img, 0, 0);
      return c;
    });
    return auroraSprites;
  }

  function renderAurora(ctx, dt) {
    const sprites = ensureAuroraAssets();
    if (!auroraBuf || !auroraBufCtx || sprites.length < 3) return;
    auroraTime += dt;
    const t = auroraTime;
    const bw = auroraBuf.width, bh = auroraBuf.height;
    const g = auroraBufCtx;
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.clearRect(0, 0, bw, bh);
    g.globalCompositeOperation = 'lighter';

    const densMul = activeDensity === 'low' ? 0.78 : (activeDensity === 'high' ? 1.22 : 1.0);
    const curtains = [
      // Back wide violet-cyan aurora veil arching smoothly across high sky
      { spr: 1, baseY: 0.37, hFrac: 0.48, k1: 3.7, s1: 0.20, p1: 0.5, a1: 0.095, k2: 7.8, s2: 0.27, p2: 2.0, a2: 0.040, k3: 12.2, s3: 0.18, a3: 0.016, rayK1: 20, rayS1: 0.62, rayK2: 34, rayS2: 0.48, alpha: 0.44, tilt: -0.10, w: 22 },
      // Hero rich emerald-cyan-violet borealis curtain with silky vertical pillars
      { spr: 0, baseY: 0.47, hFrac: 0.60, k1: 4.8, s1: 0.28, p1: 1.8, a1: 0.112, k2: 9.8, s2: 0.35, p2: 0.4, a2: 0.046, k3: 15.6, s3: 0.24, a3: 0.018, rayK1: 30, rayS1: 0.94, rayK2: 48, rayS2: 0.72, alpha: 0.64, tilt: -0.08, w: 14.5 },
      // Front luminous mint-aqua flowing silk ribbon
      { spr: 2, baseY: 0.41, hFrac: 0.46, k1: 5.8, s1: 0.36, p1: 3.6, a1: 0.086, k2: 11.4, s2: 0.44, p2: 1.4, a2: 0.036, k3: 17.8, s3: 0.30, a3: 0.015, rayK1: 34, rayS1: 1.12, rayK2: 54, rayS2: 0.84, alpha: 0.50, tilt: -0.06, w: 13.5 }
    ];
    const count = activeDensity === 'low' ? 2 : 3;
    const steps = 76;
    const padX = 10;
    const spanX = bw - padX * 2;

    for (let ci = 0; ci < count; ci++) {
      const c = curtains[ci];
      const spr = sprites[c.spr];
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const envX = Math.pow(Math.sin(u * Math.PI), 0.42);
        if (envX <= 0.01) continue;
        const x = padX + u * spanX;
        const wave = Math.sin(u * c.k1 + t * c.s1 + c.p1) * c.a1
          + Math.sin(u * c.k2 - t * c.s2 + c.p2) * c.a2
          + Math.cos(u * c.k3 + t * c.s3) * c.a3;
        const botY = Math.max(50, Math.min(bh - 22, bh * (c.baseY + wave)));
        // Smooth flowing vertical aurora pillars & 3D ribbon folds
        const warp = Math.sin(u * 6.0 - t * 0.40 + c.p1) * 2.1;
        const sh1 = 0.5 + 0.5 * Math.sin(u * c.rayK1 + t * c.rayS1 + warp);
        const sh2 = 0.5 + 0.5 * Math.cos(u * c.rayK2 - t * c.rayS2 + c.p2);
        const rayInt = 0.16 + 0.84 * Math.pow(sh1 * 0.66 + sh2 * 0.34, 1.75);
        const slope = Math.abs(Math.cos(u * c.k1 + t * c.s1 + c.p1));
        const fold = 0.58 + 0.64 * Math.pow(1 - slope, 1.45);
        // Gentle readability dip over the center chat column so text stays crisp
        const centerDist = Math.abs(u - 0.52) / 0.28;
        const readMul = centerDist >= 1 ? 1 : (0.68 + 0.32 * centerDist * centerDist);
        let rayH = bh * c.hFrac * (0.64 + 0.44 * sh1);
        if (botY - rayH < 4) rayH = Math.max(26, botY - 4);
        const a = c.alpha * densMul * rayInt * fold * envX * readMul;
        if (a <= 0.008) continue;
        g.globalAlpha = Math.min(0.78, a);
        const topShift = rayH * c.tilt;
        g.drawImage(spr, x - c.w * 0.5 + topShift * 0.35, botY - rayH, c.w, rayH);
      }
    }

    ctx.save();
    ctx.globalCompositeOperation = themeColors.isLight ? 'source-over' : 'screen';
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
    ctx.globalAlpha = themeColors.isLight ? 0.64 : 0.96;
    ctx.drawImage(auroraBuf, 0, 0, canvasW, canvasH);
    ctx.restore();
  }

  function ensureStormGlassSprites() {
    const key = themeColors.isLight ? 'light' : 'dark';
    if (stormGlassKey === key && stormGlassSprites) return stormGlassSprites;
    stormGlassKey = key;
    const isLight = themeColors.isLight;

    // 1. Photorealistic plump gravity-weighted raindrop dome sprite (56x64 — NOT a pointy tadpole!)
    const sliderC = document.createElement('canvas');
    sliderC.width = 56; sliderC.height = 64;
    const sg = sliderC.getContext('2d');
    const traceDomeDrop = (g, cx, cy, rx, ry) => {
      g.beginPath();
      g.moveTo(cx, cy - ry * 0.96);
      g.bezierCurveTo(cx + rx * 0.68, cy - ry * 0.94, cx + rx * 1.04, cy - ry * 0.24, cx + rx * 0.98, cy + ry * 0.36);
      g.bezierCurveTo(cx + rx * 0.90, cy + ry * 0.92, cx + rx * 0.42, cy + ry * 1.04, cx, cy + ry * 1.02);
      g.bezierCurveTo(cx - rx * 0.42, cy + ry * 1.04, cx - rx * 0.90, cy + ry * 0.92, cx - rx * 0.98, cy + ry * 0.36);
      g.bezierCurveTo(cx - rx * 1.04, cy - ry * 0.24, cx - rx * 0.68, cy - ry * 0.94, cx, cy - ry * 0.96);
      g.closePath();
    };
    // Soft downward contact shadow under the meniscus (creates natural glass thickness)
    sg.save();
    traceDomeDrop(sg, 29.2, 35.8, 20.4, 22.8);
    sg.fillStyle = isLight ? 'rgba(15, 23, 42, 0.20)' : 'rgba(2, 6, 18, 0.54)';
    sg.fill();
    sg.restore();

    // Clipped crystal-clear water-lens interior (transparent center, dark upper refraction, crisp lower caustic)
    sg.save();
    traceDomeDrop(sg, 28, 32, 19.6, 22.2);
    sg.clip();
    const bodyGrad = sg.createLinearGradient(28, 10, 28, 55);
    if (isLight) {
      bodyGrad.addColorStop(0.0, 'rgba(30, 41, 59, 0.26)');
      bodyGrad.addColorStop(0.42, 'rgba(148, 163, 184, 0.06)');
      bodyGrad.addColorStop(0.78, 'rgba(226, 238, 252, 0.34)');
      bodyGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.72)');
    } else {
      bodyGrad.addColorStop(0.0, 'rgba(6, 12, 30, 0.48)');
      bodyGrad.addColorStop(0.38, 'rgba(20, 36, 68, 0.14)');
      bodyGrad.addColorStop(0.72, 'rgba(110, 162, 220, 0.22)');
      bodyGrad.addColorStop(0.92, 'rgba(202, 230, 255, 0.64)');
      bodyGrad.addColorStop(1.0, 'rgba(240, 249, 255, 0.84)');
    }
    sg.fillStyle = bodyGrad;
    sg.fillRect(0, 0, 56, 64);

    // Tight curved lower-belly caustic arc (refracted moonlight inside real glass droplets)
    const caustGrad = sg.createRadialGradient(28, 49, 1.5, 28, 47, 16);
    caustGrad.addColorStop(0.0, isLight ? 'rgba(255, 255, 255, 0.78)' : 'rgba(222, 240, 255, 0.76)');
    caustGrad.addColorStop(0.50, isLight ? 'rgba(186, 214, 244, 0.22)' : 'rgba(147, 197, 253, 0.22)');
    caustGrad.addColorStop(1.0, 'rgba(147, 197, 253, 0)');
    sg.fillStyle = caustGrad;
    sg.beginPath(); sg.ellipse(28, 48, 15.5, 9.5, 0, 0, Math.PI * 2); sg.fill();

    // Subtle dark upper meniscus inner rim
    sg.strokeStyle = isLight ? 'rgba(30, 41, 59, 0.22)' : 'rgba(4, 8, 22, 0.46)';
    sg.lineWidth = 2.6;
    traceDomeDrop(sg, 28, 32, 19.2, 21.8);
    sg.stroke();
    sg.restore();

    // Delicate thin meniscus edge highlight
    const rimGrad = sg.createLinearGradient(28, 10, 28, 55);
    rimGrad.addColorStop(0.0, isLight ? 'rgba(51, 65, 85, 0.28)' : 'rgba(148, 184, 232, 0.28)');
    rimGrad.addColorStop(0.55, isLight ? 'rgba(100, 116, 139, 0.26)' : 'rgba(186, 218, 252, 0.42)');
    rimGrad.addColorStop(1.0, 'rgba(236, 247, 255, 0.86)');
    sg.strokeStyle = rimGrad;
    sg.lineWidth = 1.4;
    traceDomeDrop(sg, 28, 32, 19.4, 22.0);
    sg.stroke();

    // Crisp pinpoint specular reflection dot (upper-left) + tiny micro rim glint
    sg.save();
    sg.translate(20.5, 24.5);
    sg.rotate(-0.48);
    sg.fillStyle = 'rgba(255, 255, 255, 0.90)';
    sg.beginPath(); sg.ellipse(0, 0, 3.2, 4.8, 0, 0, Math.PI * 2); sg.fill();
    sg.restore();
    sg.fillStyle = 'rgba(248, 252, 255, 0.78)';
    sg.beginPath(); sg.arc(17.8, 33.5, 1.55, 0, Math.PI * 2); sg.fill();

    // 2. Plump round clinging glass bead sprite (48x48)
    const beadC = document.createElement('canvas');
    beadC.width = 48; beadC.height = 48;
    const bg = beadC.getContext('2d');
    bg.fillStyle = isLight ? 'rgba(15, 23, 42, 0.20)' : 'rgba(2, 6, 18, 0.52)';
    bg.beginPath(); bg.ellipse(25.0, 27.0, 17.4, 16.8, 0, 0, Math.PI * 2); bg.fill();
    bg.save();
    bg.beginPath(); bg.ellipse(24, 24, 16.8, 16.2, 0, 0, Math.PI * 2); bg.clip();
    const bGrad = bg.createLinearGradient(24, 7, 24, 41);
    if (isLight) {
      bGrad.addColorStop(0.0, 'rgba(30, 41, 59, 0.26)');
      bGrad.addColorStop(0.5, 'rgba(148, 163, 184, 0.07)');
      bGrad.addColorStop(1.0, 'rgba(248, 252, 255, 0.74)');
    } else {
      bGrad.addColorStop(0.0, 'rgba(6, 12, 30, 0.48)');
      bGrad.addColorStop(0.45, 'rgba(28, 48, 84, 0.14)');
      bGrad.addColorStop(0.84, 'rgba(186, 222, 255, 0.60)');
      bGrad.addColorStop(1.0, 'rgba(240, 249, 255, 0.84)');
    }
    bg.fillStyle = bGrad;
    bg.fillRect(0, 0, 48, 48);
    const bcGrad = bg.createRadialGradient(24, 34, 1, 24, 33, 13);
    bcGrad.addColorStop(0, 'rgba(226, 244, 255, 0.80)');
    bcGrad.addColorStop(0.55, 'rgba(147, 197, 253, 0.20)');
    bcGrad.addColorStop(1, 'rgba(147, 197, 253, 0)');
    bg.fillStyle = bcGrad;
    bg.beginPath(); bg.arc(24, 33, 13, 0, Math.PI * 2); bg.fill();
    bg.restore();
    const bRim = bg.createLinearGradient(24, 7, 24, 41);
    bRim.addColorStop(0, isLight ? 'rgba(51, 65, 85, 0.28)' : 'rgba(148, 184, 232, 0.30)');
    bRim.addColorStop(1, 'rgba(236, 247, 255, 0.84)');
    bg.strokeStyle = bRim;
    bg.lineWidth = 1.4;
    bg.beginPath(); bg.ellipse(24, 24, 16.6, 16.0, 0, 0, Math.PI * 2); bg.stroke();
    bg.fillStyle = 'rgba(255, 255, 255, 0.90)';
    bg.beginPath(); bg.ellipse(17.6, 17.2, 3.2, 2.3, -0.5, 0, Math.PI * 2); bg.fill();

    // 3. Electric silver-violet lightning highlight glaze sprite (56x64)
    const flashC = document.createElement('canvas');
    flashC.width = 56; flashC.height = 64;
    const fg = flashC.getContext('2d');
    const fGrad = fg.createRadialGradient(28, 44, 2, 28, 38, 22);
    fGrad.addColorStop(0, 'rgba(238, 242, 255, 0.92)');
    fGrad.addColorStop(0.55, 'rgba(196, 181, 253, 0.50)');
    fGrad.addColorStop(1, 'rgba(147, 197, 253, 0)');
    fg.fillStyle = fGrad;
    traceDomeDrop(fg, 28, 32, 19.6, 22.2);
    fg.fill();

    stormGlassSprites = { slider: sliderC, bead: beadC, flash: flashC };
    return stormGlassSprites;
  }

  function pickGlassDropX(w, preferMargins = true) {
    // Showcase realistic raindrops across the open Gothic castle window margins on both sides of chat
    // (left sidebar + left castle gap 1.5%..29%, right castle/gargoyle 74%..98.5%), with occasional gentle center hits
    const r = Math.random();
    if (preferMargins || r < 0.86) {
      if (Math.random() < 0.50) {
        // Left glass pane: slightly favor the atmospheric castle gap (17%..29%) + outer left glass (1.5%..16%)
        return Math.random() < 0.62
          ? w * (0.165 + Math.random() * 0.135)
          : w * (0.015 + Math.random() * 0.145);
      }
      // Right glass pane (75%..98.5% — right over the cathedral spires & gargoyle)
      return w * (0.75 + Math.random() * 0.235);
    }
    return w * (0.31 + Math.random() * 0.42);
  }

  function glassCenterReadabilityMul(x, w) {
    // Gently soften droplets inside the central chat column (31%..73%) so text stays effortless to read
    const u = x / (w || 1280);
    if (u <= 0.295 || u >= 0.745) return 1.0;
    if (u >= 0.35 && u <= 0.69) return 0.44;
    const edgeDist = u < 0.35 ? (0.35 - u) / 0.055 : (u - 0.69) / 0.055;
    return 0.44 + edgeDist * 0.56;
  }

  function spawnGlassClingBead(x, y, r, fromTrail = false) {
    const cap = activeDensity === 'low' ? 46 : (activeDensity === 'high' ? MAX_GLASS_CLING : 62);
    let slot = null;
    let oldest = null;
    for (let i = 0; i < cap; i++) {
      const c = stormGlassCling[i];
      if (!c.active) { slot = c; break; }
      if (!oldest || c.life > oldest.life) oldest = c;
    }
    if (!slot) slot = oldest;
    if (!slot) return;
    slot.active = true;
    slot.x = x;
    slot.y = y;
    slot.r = r;
    slot.maxR = fromTrail ? r : (3.8 + Math.random() * 1.4);
    slot.life = 0;
    slot.maxLife = fromTrail ? (6.5 + Math.random() * 5.5) : (14 + Math.random() * 14);
    slot.alpha = fromTrail ? (0.64 + Math.random() * 0.24) : (0.76 + Math.random() * 0.22);
    slot.fromTrail = fromTrail;
  }

  function spawnGlassSlider(x, y, r) {
    const cap = activeDensity === 'low' ? 12 : (activeDensity === 'high' ? MAX_GLASS_SLIDERS : 16);
    let slot = null;
    for (let i = 0; i < cap; i++) {
      if (!stormGlassSliders[i].active) { slot = stormGlassSliders[i]; break; }
    }
    if (!slot) return false;
    slot.active = true;
    slot.headGone = false;
    slot.stallFade = 0;
    slot.x = x;
    slot.y = y;
    // Richer ratio of lush large drops (~72% big drops 8.4..13.0px, 28% medium 6.0..8.2px)
    const bigDrop = Math.random() < 0.72;
    slot.r = r || (bigDrop ? (8.4 + Math.random() * 4.6) : (6.0 + Math.random() * 2.2));
    slot.drainRate = 0.0058 + Math.random() * 0.0040; // Visibly shrinks as it travels, then stalls & vanishes
    slot.vy = 20 + Math.random() * 48;
    slot.vx = stormWind * 12;
    slot.pauseT = Math.random() < 0.35 ? (0.18 + Math.random() * 0.65) : 0;
    slot.wobblePhase = Math.random() * Math.PI * 2;
    slot.wobbleFreq = 1.7 + Math.random() * 2.3;
    slot.wobbleBias = (Math.random() - 0.5) * 14;
    slot.shedDist = 14 + Math.random() * 20;
    slot.alpha = 0.90 + Math.random() * 0.10;
    slot.trail = [{ x, y, age: 0, w: Math.max(1.8, slot.r * 0.46) }];
    return true;
  }

  function spawnGlassImpact(w, h) {
    let slot = null;
    for (let i = 0; i < MAX_GLASS_IMPACTS; i++) {
      if (!stormGlassImpacts[i].active) { slot = stormGlassImpacts[i]; break; }
    }
    if (!slot) return;
    const x = pickGlassDropX(w, false);
    const inCenter = x > w * 0.30 && x < w * 0.74;
    const y = inCenter
      ? (18 + Math.random() * h * 0.34)
      : (18 + Math.random() * (h - 90));
    const satCount = 4 + Math.floor(Math.random() * 3);
    const sats = [];
    for (let s = 0; s < satCount; s++) {
      const ang = (s / satCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.65;
      const dist = 7.0 + Math.random() * 12.5;
      sats.push({ dx: Math.cos(ang) * dist, dy: Math.sin(ang) * dist, r: 1.15 + Math.random() * 1.45 });
    }
    slot.active = true;
    slot.x = x;
    slot.y = y;
    slot.life = 0;
    slot.maxLife = 0.36 + Math.random() * 0.16;
    slot.maxR = 11 + Math.random() * 10;
    slot.alpha = (0.82 + Math.random() * 0.18) * glassCenterReadabilityMul(x, w);
    slot.sats = sats;

    // Leave behind either a lush sliding drop or a plump glossy clinging bead on the glass
    if (!inCenter && Math.random() < 0.40) {
      const big = Math.random() < 0.72;
      if (!spawnGlassSlider(x, y, big ? (8.4 + Math.random() * 4.4) : (6.0 + Math.random() * 2.4))) {
        spawnGlassClingBead(x, y, 4.0 + Math.random() * 3.0, false);
      }
    } else {
      const bigCling = Math.random() < 0.52;
      spawnGlassClingBead(x, y, bigCling ? (4.2 + Math.random() * 2.8) : (2.2 + Math.random() * 2.0), false);
      if (!inCenter && Math.random() < 0.58) {
        const s0 = sats[0];
        spawnGlassClingBead(x + s0.dx, y + s0.dy, 1.5 + Math.random() * 1.2, true);
      }
    }
  }

  function resetStormState() {
    stormBolts = [];
    stormFlashVal = 0;
    stormRumble = null;
    stormNextRumble = 4.5 + Math.random() * 5.0;
    stormWind = -0.15 + (Math.random() - 0.5) * 0.08;
    stormWindTarget = stormWind;
    stormWindTimer = 26 + Math.random() * 16;
    stormNextBolt = activeDensity === 'high' ? (1.8 + Math.random() * 1.8) : (2.2 + Math.random() * 2.2);
    stormGlassImpactTimer = 0.15;
    const w = canvasW || 1280, h = canvasH || 800;

    for (let i = 0; i < MAX_SPLASH_RIPPLES; i++) stormRipples[i].active = false;
    for (let i = 0; i < MAX_GLASS_IMPACTS; i++) stormGlassImpacts[i].active = false;
    for (let i = 0; i < MAX_GLASS_SLIDERS; i++) {
      stormGlassSliders[i].active = false;
      stormGlassSliders[i].trail = [];
    }
    for (let i = 0; i < MAX_GLASS_CLING; i++) stormGlassCling[i].active = false;

    // Pre-populate realistic clinging beads (higher ratio of plump big beads) & mid-flight sliding drops
    const initCling = activeDensity === 'low' ? 22 : (activeDensity === 'high' ? 40 : 30);
    for (let i = 0; i < initCling; i++) {
      const cx = pickGlassDropX(w, true);
      const cy = 22 + Math.random() * (h - 90);
      const bigBead = Math.random() < 0.52;
      spawnGlassClingBead(cx, cy, bigBead ? (4.2 + Math.random() * 2.8) : (2.2 + Math.random() * 2.0), false);
      stormGlassCling[i].life = Math.random() * 6;
    }
    const initSliders = activeDensity === 'low' ? 8 : (activeDensity === 'high' ? 14 : 11);
    for (let i = 0; i < initSliders; i++) {
      const sx = pickGlassDropX(w, true);
      const sy = 110 + Math.random() * (h * 0.54);
      const sr = (i % 4 === 0) ? (6.0 + Math.random() * 2.2) : (8.4 + Math.random() * 4.4);
      if (spawnGlassSlider(sx, sy, sr)) {
        // Seed a clear two-rim wet water channel + tiny micro-beads above each drop
        const sl = stormGlassSliders[i];
        const segs = 16 + Math.floor(Math.random() * 16);
        sl.trail = [];
        let tx = sx, ty = sy - segs * 8;
        for (let k = 0; k <= segs; k++) {
          const frac = k / segs;
          tx += Math.sin(k * 0.58 + sl.wobblePhase) * 1.8;
          ty = sy - (segs - k) * 8;
          if (ty > 4) {
            sl.trail.push({ x: tx, y: ty, age: (1 - frac) * 3.6, w: Math.max(1.5, sr * 0.46 * (0.48 + 0.52 * frac)) });
            if (k < segs - 2 && (k % 3 === 0 || Math.random() < 0.25)) {
              spawnGlassClingBead(tx + (Math.random() - 0.5) * 1.4, ty, 1.0 + Math.random() * 1.25, true);
            }
          }
        }
        sl.x = tx;
        sl.pauseT = Math.random() < 0.4 ? (0.4 + Math.random() * 1.2) : 0;
      }
    }
  }

  function spawnStormSplash(x, y, layer) {
    // Calm, understated bottom puddle: concentric ripple rings only (no upward splash droplets or crown jets)
    if (layer < 2 && Math.random() < 0.55) return;
    for (let i = 0; i < MAX_SPLASH_RIPPLES; i++) {
      const rp = stormRipples[i];
      if (!rp.active) {
        rp.active = true;
        rp.x = x;
        rp.y = y;
        rp.life = 0;
        rp.maxLife = layer === 2 ? (0.58 + Math.random() * 0.24) : (0.44 + Math.random() * 0.18);
        rp.maxR = layer === 2 ? (15 + Math.random() * 11) : (9 + Math.random() * 7);
        rp.alpha = layer === 2 ? 0.52 : 0.34;
        break;
      }
    }
  }

  function buildLightningPolyline(x0, y0, x1, y1, segments, jitter) {
    const pts = [{ x: x0, y: y0 }];
    let cx = x0, cy = y0;
    const dxTotal = x1 - x0;
    const dyTotal = y1 - y0;
    for (let s = 1; s < segments; s++) {
      const t = s / segments;
      const targetX = x0 + dxTotal * t;
      const targetY = y0 + dyTotal * t;
      cx = cx + (targetX - cx) * 0.46 + (Math.random() - 0.5) * jitter;
      cy = targetY + (Math.random() - 0.5) * (Math.abs(dyTotal) / segments) * 0.35;
      pts.push({ x: cx, y: cy });
    }
    pts.push({ x: x1, y: y1 });
    return pts;
  }

  function pickBoltOrigin(w, h, forcedSide) {
    // STRICT ORIGIN RULE: Every bolt ALWAYS starts from the TOP EDGE (y = -10) OR UPPER-24% LEFT/RIGHT SIDE EDGES (never floating mid-screen!)
    const fromSideEdge = Math.random() < 0.28;
    if (fromSideEdge) {
      const useLeft = forcedSide < 0 ? true : (forcedSide > 0 ? false : Math.random() < 0.5);
      return {
        x: useLeft ? -10 : (w + 10),
        y: h * (0.01 + Math.random() * 0.22), // Strictly upper 23% of left/right edge
        edge: useLeft ? 'left' : 'right'
      };
    }
    let startX;
    if (forcedSide < 0) startX = w * (0.06 + Math.random() * 0.28);
    else if (forcedSide > 0) startX = w * (0.66 + Math.random() * 0.28);
    else {
      const r = Math.random();
      if (r < 0.40) startX = w * (0.05 + Math.random() * 0.28);
      else if (r < 0.80) startX = w * (0.67 + Math.random() * 0.28);
      else startX = w * (0.33 + Math.random() * 0.34);
    }
    return { x: startX, y: -10, edge: 'top' };
  }

  function createSingleLightningBolt(delay = 0, forcedSide = 0) {
    const w = canvasW || 1280, h = canvasH || 800;
    const shapes = ['forked', 'sheet_arc', 'twin_strike', 'short_spark'];
    const rShape = Math.random();
    const shape = rShape < 0.40 ? shapes[0] : (rShape < 0.64 ? shapes[1] : (rShape < 0.84 ? shapes[2] : shapes[3]));
    const orig = pickBoltOrigin(w, h, forcedSide);
    const startX = orig.x;
    const startY = orig.y;

    const trunks = [];
    const branches = [];
    const subBranches = [];
    let endX = startX;
    let scale = 1.0;

    if (shape === 'sheet_arc') {
      // Sweeping high-sky diagonal spider lightning ALWAYS entering from top edge or upper left/right edge
      const dir = orig.edge === 'left' ? 1 : (orig.edge === 'right' ? -1 : (startX < w * 0.5 ? 1 : -1));
      const spanX = w * (0.28 + Math.random() * 0.36) * dir;
      const endY = Math.min(h * 0.48, Math.max(h * 0.16, startY + h * (0.14 + Math.random() * 0.24)));
      endX = Math.max(24, Math.min(w - 24, startX + spanX));
      const main = buildLightningPolyline(startX, startY, endX, endY, 20, 32);
      trunks.push(main);
      const bc = 4 + Math.floor(Math.random() * 4);
      for (let b = 0; b < bc; b++) {
        const a = main[2 + Math.floor(Math.random() * (main.length - 4))];
        const bx1 = a.x + (Math.random() - 0.5) * 145;
        const by1 = a.y + (60 + Math.random() * 155);
        const br = buildLightningPolyline(a.x, a.y, bx1, Math.min(h * 0.84, by1), 8, 22);
        branches.push(br);
        if (Math.random() < 0.58) {
          const sa = br[3 + Math.floor(Math.random() * 3)];
          subBranches.push(buildLightningPolyline(sa.x, sa.y, sa.x + (Math.random() - 0.5) * 78, Math.min(h * 0.90, sa.y + 45 + Math.random() * 68), 5, 14));
        }
      }
      scale = 1.08;
    } else if (shape === 'twin_strike') {
      // Twin intertwined crackling lightning bolts always descending from top or upper side edge
      const inwardDir = orig.edge === 'left' ? 1 : (orig.edge === 'right' ? -1 : (Math.random() < 0.5 ? 1 : -1));
      const driftX = orig.edge === 'top' ? ((Math.random() - 0.5) * Math.min(200, w * 0.15)) : (inwardDir * (120 + Math.random() * 180));
      const endY = h * (0.44 + Math.random() * 0.40);
      endX = Math.max(28, Math.min(w - 28, startX + driftX));
      const t1 = buildLightningPolyline(startX, startY, endX, endY, 18, 34);
      const offX2 = orig.edge === 'top' ? (Math.random() < 0.5 ? -28 : 28) : 0;
      const offY2 = orig.edge === 'top' ? 0 : (Math.random() < 0.5 ? -20 : 20);
      const t2 = buildLightningPolyline(startX + offX2, Math.min(h * 0.24, startY + offY2), endX + (Math.random() - 0.5) * 92, h * (0.36 + Math.random() * 0.44), 16, 30);
      trunks.push(t1, t2);
      for (let ti = 0; ti < 2; ti++) {
        const src = trunks[ti];
        const bc = 2 + Math.floor(Math.random() * 3);
        for (let b = 0; b < bc; b++) {
          const a = src[3 + Math.floor(Math.random() * (src.length - 6))];
          const side = (b % 2 === 0 ? 1 : -1);
          branches.push(buildLightningPolyline(a.x, a.y, a.x + side * (45 + Math.random() * 98), Math.min(h * 0.88, a.y + 60 + Math.random() * 125), 8, 22));
        }
      }
      scale = 1.14;
    } else if (shape === 'short_spark') {
      // Quick high-altitude compact cloud-break discharge from top or upper side edge
      const inwardDir = orig.edge === 'left' ? 1 : (orig.edge === 'right' ? -1 : (Math.random() < 0.5 ? 1 : -1));
      const driftX = orig.edge === 'top' ? ((Math.random() - 0.5) * 120) : (inwardDir * (90 + Math.random() * 130));
      const endY = Math.max(startY + h * 0.16, h * (0.24 + Math.random() * 0.20));
      endX = Math.max(24, Math.min(w - 24, startX + driftX));
      const main = buildLightningPolyline(startX, startY, endX, endY, 12, 26);
      trunks.push(main);
      const bc = 2 + Math.floor(Math.random() * 3);
      for (let b = 0; b < bc; b++) {
        const a = main[2 + Math.floor(Math.random() * (main.length - 4))];
        branches.push(buildLightningPolyline(a.x, a.y, a.x + (Math.random() - 0.5) * 95, a.y + 38 + Math.random() * 68, 6, 16));
      }
      scale = 0.86;
    } else {
      // Giant sprawling multi-branch forked lightning tree from top or upper side edge (random length 48%..88%)
      const inwardDir = orig.edge === 'left' ? 1 : (orig.edge === 'right' ? -1 : (Math.random() < 0.5 ? 1 : -1));
      const driftX = orig.edge === 'top' ? ((Math.random() - 0.5) * Math.min(240, w * 0.18)) : (inwardDir * (140 + Math.random() * 220));
      const endY = h * (0.48 + Math.random() * 0.40);
      endX = Math.max(28, Math.min(w - 28, startX + driftX));
      const main = buildLightningPolyline(startX, startY, endX, endY, 22, 38);
      trunks.push(main);
      const bc = activeDensity === 'high' ? (5 + Math.floor(Math.random() * 4)) : (4 + Math.floor(Math.random() * 4));
      for (let b = 0; b < bc; b++) {
        const a = main[2 + Math.floor(Math.random() * Math.max(4, main.length - 6))];
        const side = (b % 2 === 0 ? 1 : -1) * (Math.random() < 0.82 ? 1 : -1);
        const bx1 = a.x + side * (55 + Math.random() * 140);
        const by1 = a.y + (65 + Math.random() * 170);
        const br = buildLightningPolyline(a.x, a.y, bx1, Math.min(h * 0.90, by1), 9, 24);
        branches.push(br);
        if (Math.random() < 0.74) {
          const sa = br[3 + Math.floor(Math.random() * Math.max(2, br.length - 4))];
          subBranches.push(buildLightningPolyline(sa.x, sa.y, sa.x + side * (32 + Math.random() * 75), Math.min(h * 0.92, sa.y + 42 + Math.random() * 82), 5, 15));
        }
      }
      scale = 1.26;
    }

    return {
      delay,
      age: 0,
      dur: 0.54 + Math.random() * 0.16, // Includes extra ~0.12s ionized violet plasma afterglow
      originX: Math.max(0, Math.min(w, startX)),
      originY: Math.max(0, startY),
      endX,
      scale,
      trunks,
      branches,
      subBranches
    };
  }

  function triggerStormLightningVolley() {
    const r = Math.random();
    const count = r < 0.56 ? 1 : (r < 0.86 ? 2 : 3);
    if (count === 1) {
      stormBolts.push(createSingleLightningBolt(0, 0));
    } else if (count === 2) {
      stormBolts.push(createSingleLightningBolt(0, -1));
      stormBolts.push(createSingleLightningBolt(0.05 + Math.random() * 0.15, 1));
    } else {
      stormBolts.push(createSingleLightningBolt(0, -1));
      stormBolts.push(createSingleLightningBolt(0.06 + Math.random() * 0.12, 1));
      stormBolts.push(createSingleLightningBolt(0.13 + Math.random() * 0.14, 0));
    }
  }

  function strokePolyline(ctx, pts) {
    if (!pts || pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
  }

  function strokeTaperedTrunk(ctx, pts, baseWidth) {
    if (!pts || pts.length < 3) { strokePolyline(ctx, pts); return; }
    const mid = Math.floor(pts.length * 0.55);
    ctx.lineWidth = baseWidth;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i <= mid; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
    ctx.lineWidth = Math.max(0.7, baseWidth * 0.66);
    ctx.beginPath();
    ctx.moveTo(pts[mid].x, pts[mid].y);
    for (let i = mid + 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
  }

  function evalBoltIntensity(bolt) {
    const a = bolt.age;
    if (a < 0.050) return { core: 0.82 * (a / 0.050), glow: 0.86 * (a / 0.050) };
    if (a < 0.108) {
      const k = 1 - (a - 0.050) / 0.058;
      return { core: 0.24 + 0.58 * k, glow: 0.34 + 0.52 * k };
    }
    if (a < 0.185) {
      const k = (a - 0.108) / 0.077;
      return { core: 0.35 + 0.65 * k, glow: 0.45 + 0.55 * k };
    }
    const tail = (a - 0.185) / Math.max(0.10, bolt.dur - 0.185);
    const inv = Math.max(0, 1 - tail);
    // White core cools faster; ionized violet-blue plasma afterglow lingers softly ~0.12s longer
    return { core: Math.pow(inv, 2.7), glow: Math.pow(inv, 1.45) };
  }

  function renderStormEnvironment(ctx, dt) {
    stormTime += dt;
    // Slow, natural storm wind shift (only changes gently every 28-52s)
    stormWindTimer -= dt;
    if (stormWindTimer <= 0) {
      stormWindTimer = 28 + Math.random() * 24;
      const windModes = [-0.26, -0.16, -0.05, 0.06, 0.16, 0.25];
      stormWindTarget = windModes[Math.floor(Math.random() * windModes.length)] + (Math.random() - 0.5) * 0.04;
    }
    stormWind += (stormWindTarget - stormWind) * Math.min(1, dt * 0.16);

    // Update all active lightning bolts (supports simultaneous multi-strikes)
    let maxFlash = 0;
    for (let bi = stormBolts.length - 1; bi >= 0; bi--) {
      const bolt = stormBolts[bi];
      if (bolt.delay > 0) {
        bolt.delay -= dt;
        bolt.coreInt = 0;
        bolt.glowInt = 0;
        continue;
      }
      bolt.age += dt;
      if (bolt.age >= bolt.dur) {
        stormBolts.splice(bi, 1);
        continue;
      }
      const ev = evalBoltIntensity(bolt);
      bolt.coreInt = ev.core;
      bolt.glowInt = ev.glow;
      if (ev.glow > maxFlash) maxFlash = ev.glow;
    }

    // Subtle distant sheet-thunder cloud rumble glow between full strikes
    if (stormRumble) {
      stormRumble.age += dt;
      if (stormRumble.age >= stormRumble.dur) stormRumble = null;
    } else if (stormBolts.length === 0) {
      stormNextRumble -= dt;
      if (stormNextRumble <= 0) {
        stormNextRumble = 6.5 + Math.random() * 9.0;
        if (Math.random() < 0.65) {
          stormRumble = {
            x: (canvasW || 1280) * (0.12 + Math.random() * 0.76),
            age: 0,
            dur: 0.42 + Math.random() * 0.25
          };
        }
      }
    }

    stormFlashVal = maxFlash;

    if (stormBolts.length === 0) {
      stormNextBolt -= dt;
      if (stormNextBolt <= 0) {
        triggerStormLightningVolley();
        if (activeDensity === 'low') stormNextBolt = 11 + Math.random() * 8;
        else if (activeDensity === 'high') stormNextBolt = 4.0 + Math.random() * 4.8;
        else stormNextBolt = 6.2 + Math.random() * 6.5;
      }
    }

    const w = canvasW, h = canvasH;
    // 1. Subtle, calm shallow wet puddle sheen along bottom edge (restrained so focus stays on glass rain)
    const puddleH = 34;
    const pudGrad = ctx.createLinearGradient(0, h - puddleH, 0, h);
    if (themeColors.isLight) {
      pudGrad.addColorStop(0, 'rgba(148, 163, 184, 0)');
      pudGrad.addColorStop(0.65, 'rgba(100, 120, 152, 0.11)');
      pudGrad.addColorStop(1, 'rgba(71, 85, 105, 0.18)');
    } else {
      pudGrad.addColorStop(0, 'rgba(110, 146, 208, 0)');
      pudGrad.addColorStop(0.58, 'rgba(130, 170, 236, 0.09)');
      pudGrad.addColorStop(1, 'rgba(176, 208, 255, 0.20)');
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = pudGrad;
    ctx.fillRect(0, h - puddleH, w, puddleH);

    ctx.save();
    if (!themeColors.isLight) ctx.globalCompositeOperation = 'screen';

    // Gentle minimal water-surface glint lines (only 4 subtle shimmers)
    for (let s = 0; s < 4; s++) {
      const baseFrac = ((s * 0.26 + 0.10 + stormTime * stormWind * 0.03) % 1 + 1) % 1;
      const sx = baseFrac * w;
      const sy = h - 5 - (s % 3) * 6.5;
      const sw = 64 + (s % 2) * 52;
      const rgb = themeColors.isLight ? '148, 163, 184' : '196, 220, 255';
      const sGrad = ctx.createLinearGradient(sx - sw, sy, sx + sw, sy);
      sGrad.addColorStop(0, `rgba(${rgb}, 0)`);
      sGrad.addColorStop(0.5, `rgba(${rgb}, 0.11)`);
      sGrad.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.globalAlpha = (0.45 + 0.40 * Math.sin(stormTime * 1.2 + s * 2.1)) * (1 + stormFlashVal * 0.4);
      ctx.fillStyle = sGrad;
      ctx.fillRect(sx - sw, sy, sw * 2, 1.2);
    }

    // Distant sheet-thunder cloud rumble glow in upper storm clouds
    if (stormRumble) {
      const rt = stormRumble.age / stormRumble.dur;
      const rf = Math.sin(rt * Math.PI) * (0.65 + 0.35 * Math.sin(rt * Math.PI * 3));
      const rRad = Math.max(w * 0.32, 340);
      const rg = ctx.createRadialGradient(stormRumble.x, h * 0.02, 12, stormRumble.x, h * 0.06, rRad);
      rg.addColorStop(0, `rgba(186, 200, 255, ${(0.11 * rf).toFixed(3)})`);
      rg.addColorStop(0.5, `rgba(139, 92, 246, ${(0.055 * rf).toFixed(3)})`);
      rg.addColorStop(1, 'rgba(139, 92, 246, 0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h * 0.45);
    }

    // 2. Draw all active silver-violet-blue lightning bolts, backlit storm-cloud blooms & puddle reflections
    for (let bi = 0; bi < stormBolts.length; bi++) {
      const bolt = stormBolts[bi];
      const fGlow = bolt.glowInt || 0;
      const fCore = bolt.coreInt || 0;
      if (fGlow <= 0.015) continue;

      // Multi-lobe backlit storm-cloud ceiling bloom right where the bolt tears out of the top/upper sky
      const skyRad = Math.max(w * 0.34, 390);
      const ox = bolt.originX;
      const oy = Math.min(h * 0.18, bolt.originY + 12);
      const skyGrad = ctx.createRadialGradient(ox, oy, 10, ox, oy + 24, skyRad);
      skyGrad.addColorStop(0, `rgba(226, 234, 255, ${(0.24 * fGlow).toFixed(3)})`);
      skyGrad.addColorStop(0.32, `rgba(165, 180, 252, ${(0.13 * fGlow).toFixed(3)})`);
      skyGrad.addColorStop(0.66, `rgba(125, 211, 252, ${(0.05 * fGlow).toFixed(3)})`);
      skyGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h * 0.72);

      // Secondary offset backlit cloud pocket for organic thundercloud silhouette
      const c2x = Math.max(40, Math.min(w - 40, ox + (ox < w * 0.5 ? 110 : -110)));
      const c2g = ctx.createRadialGradient(c2x, h * 0.04, 8, c2x, h * 0.08, skyRad * 0.62);
      c2g.addColorStop(0, `rgba(196, 181, 253, ${(0.14 * fGlow).toFixed(3)})`);
      c2g.addColorStop(0.6, `rgba(147, 197, 253, ${(0.045 * fGlow).toFixed(3)})`);
      c2g.addColorStop(1, 'rgba(147, 197, 253, 0)');
      ctx.fillStyle = c2g;
      ctx.fillRect(0, 0, w, h * 0.45);

      // Subtle cool shimmer reflected on bottom wet floor beneath each bolt
      ctx.save();
      ctx.translate(bolt.endX, h - 10);
      ctx.scale(1, 0.13);
      const refR = Math.min(340, w * 0.28);
      const refGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, refR);
      refGrad.addColorStop(0, `rgba(232, 238, 255, ${(0.24 * fGlow).toFixed(3)})`);
      refGrad.addColorStop(0.5, `rgba(167, 139, 250, ${(0.12 * fGlow).toFixed(3)})`);
      refGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.fillStyle = refGrad;
      ctx.beginPath(); ctx.arc(0, 0, refR, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // 4-pass tapered luminous lightning bolt (persisting violet plasma aura -> ice-blue halo -> crisp silver-white core)
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const sc = bolt.scale || 1;
      const passes = [
        { lw: 12.0 * sc, col: `rgba(139, 92, 246, ${(0.28 * fGlow).toFixed(3)})`, brMul: 0.54, subMul: 0.36, active: fGlow > 0.02 },
        { lw: 4.4 * sc, col: `rgba(147, 197, 253, ${(0.76 * fGlow).toFixed(3)})`, brMul: 0.56, subMul: 0.38, active: fGlow > 0.03 },
        { lw: 1.65 * sc, col: `rgba(246, 249, 255, ${(0.98 * fCore).toFixed(3)})`, brMul: 0.60, subMul: 0.42, active: fCore > 0.02 }
      ];
      for (let pi = 0; pi < passes.length; pi++) {
        const ps = passes[pi];
        if (!ps.active) continue;
        ctx.strokeStyle = ps.col;
        for (let ti = 0; ti < bolt.trunks.length; ti++) strokeTaperedTrunk(ctx, bolt.trunks[ti], ps.lw);
        ctx.lineWidth = Math.max(0.7, ps.lw * ps.brMul);
        for (let i = 0; i < bolt.branches.length; i++) strokePolyline(ctx, bolt.branches[i]);
        if (bolt.subBranches && bolt.subBranches.length > 0) {
          ctx.lineWidth = Math.max(0.55, ps.lw * ps.subMul);
          for (let i = 0; i < bolt.subBranches.length; i++) strokePolyline(ctx, bolt.subBranches[i]);
        }
      }
    }
    ctx.restore();
  }

  function renderStormSplashes(ctx, dt) {
    const isLight = themeColors.isLight;
    const w = canvasW, h = canvasH;
    const rippleCol = isLight
      ? '#64748b'
      : (stormFlashVal > 0.2 ? '#ddd6fe' : '#bae6fd');

    // 1. Calm bottom puddle: clean concentric ripple circles only (no upward splash droplets or crown jets)
    ctx.save();
    if (!isLight) ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < MAX_SPLASH_RIPPLES; i++) {
      const rp = stormRipples[i];
      if (!rp.active) continue;
      rp.life += dt;
      if (rp.life >= rp.maxLife) { rp.active = false; continue; }
      const t = rp.life / rp.maxLife;
      const ease = 1 - Math.pow(1 - t, 2.3);
      const rx = 2.4 + rp.maxR * ease;
      const ry = rx * 0.23;
      const a = rp.alpha * (1 - t) * (1 + stormFlashVal * 0.35);
      ctx.globalAlpha = Math.min(0.75, a);
      ctx.strokeStyle = rippleCol;
      ctx.lineWidth = Math.max(0.7, 1.25 * (1 - t * 0.45));
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (rx > 8.0) {
        ctx.globalAlpha = Math.min(0.48, a * 0.50);
        ctx.lineWidth = 0.72;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rx * 0.56, ry * 0.56, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();

    // 2. Photorealistic Window-Glass Raindrop System (impacts, clinging beads, meandering shrinking sliders + clear 2-rim tracks)
    const sprites = ensureStormGlassSprites();
    const sliderCap = activeDensity === 'low' ? 12 : (activeDensity === 'high' ? MAX_GLASS_SLIDERS : 16);
    const clingCap = activeDensity === 'low' ? 50 : (activeDensity === 'high' ? MAX_GLASS_CLING : 66);

    // Periodically strike raindrops directly onto the window glass
    stormGlassImpactTimer -= dt;
    if (stormGlassImpactTimer <= 0) {
      spawnGlassImpact(w, h);
      const baseGap = activeDensity === 'low' ? 0.34 : (activeDensity === 'high' ? 0.15 : 0.22);
      stormGlassImpactTimer = baseGap * (0.55 + Math.random() * 0.90);
    }

    // Ensure enough active sliding drops (including big lush drops) are continuously coursing down the window panes
    let activeSliders = 0;
    for (let i = 0; i < sliderCap; i++) if (stormGlassSliders[i].active) activeSliders++;
    const minSliders = activeDensity === 'low' ? 7 : (activeDensity === 'high' ? 13 : 10);
    if (activeSliders < minSliders && Math.random() < dt * 2.6) {
      spawnGlassSlider(pickGlassDropX(w, true), 6 + Math.random() * (h * 0.34), 0);
    }

    // 2a. Update shrinking sliders & draw realistic HOLLOW 2-RIM CLEAR WATER CHANNELS (dark/clear center, crisp lit rails!)
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const wetCoreRgb = isLight ? '30, 41, 59' : '4, 10, 24';
    const wetLeftRimRgb = isLight ? '255, 255, 255' : '226, 242, 255';
    const wetRightRimRgb = isLight ? '100, 116, 139' : '156, 198, 246';

    for (let i = 0; i < sliderCap; i++) {
      const sl = stormGlassSliders[i];
      if (!sl.active) continue;

      if (!sl.headGone) {
        if (sl.stallFade > 0) {
          // Drop shrank until surface tension stopped it -> gently shrinks & evaporates right on the glass!
          sl.stallFade += dt;
          sl.r = Math.max(0.4, sl.r - dt * 0.55);
          if (sl.stallFade >= 2.2) sl.headGone = true;
        } else if (sl.pauseT > 0) {
          sl.pauseT -= dt;
        } else {
          // Realistic stick-slip gravity: heavier drops slide faster; as drop loses water & shrinks, it slows naturally
          sl.wobblePhase += sl.wobbleFreq * dt;
          const massRatio = Math.max(0.28, (sl.r - 1.5) / 5.2);
          sl.vy = Math.min(155, sl.vy + (18 + sl.r * 4.8) * dt) * (0.985 + 0.015 * Math.min(1.25, massRatio));
          const targetVx = Math.sin(sl.wobblePhase) * 16 + Math.cos(sl.wobblePhase * 0.43) * 9 + sl.wobbleBias + stormWind * 12;
          sl.vx += (targetVx - sl.vx) * Math.min(1, dt * 4.5);

          const dy = sl.vy * massRatio * dt;
          const dx = sl.vx * dt;
          sl.x += dx;
          sl.y += dy;
          sl.shedDist -= dy;

          // Real mass-depletion physics: the farther a drop runs, the smaller it becomes as it wets the glass
          sl.r -= dy * sl.drainRate;

          if (sl.x < 6) { sl.x = 6; sl.vx = Math.abs(sl.vx) * 0.5; }
          else if (sl.x > w - 6) { sl.x = w - 6; sl.vx = -Math.abs(sl.vx) * 0.5; }

          // Record meandering water-channel waypoint behind the plump dome
          const tr = sl.trail;
          const last = tr.length > 0 ? tr[tr.length - 1] : null;
          if (!last || Math.hypot(sl.x - last.x, sl.y - last.y) >= 6.5) {
            tr.push({ x: sl.x, y: sl.y, age: 0, w: Math.max(1.5, sl.r * 0.46) });
            if (tr.length > 46) tr.shift();
          }

          // Shed irregular tiny residual micro-beads inside the drying water track
          if (sl.shedDist <= 0 && sl.y > 16 && sl.y < h - 24) {
            sl.shedDist = 14 + Math.random() * 24;
            const beadR = 0.95 + Math.random() * Math.min(1.45, sl.r * 0.22);
            spawnGlassClingBead(sl.x + (Math.random() - 0.5) * 1.8, sl.y - sl.r * 1.05, beadR, true);
          }

          // Coalescence: if this drop touches a clinging bead on the glass, absorb it -> grow bigger & accelerate!
          const mergePad = sl.r + 3.4;
          for (let ci = 0; ci < clingCap; ci++) {
            const cb = stormGlassCling[ci];
            if (!cb.active || cb.fromTrail) continue;
            const ddx = cb.x - sl.x;
            const ddy = cb.y - sl.y;
            if (ddx * ddx + ddy * ddy <= (mergePad + cb.r) * (mergePad + cb.r)) {
              cb.active = false;
              sl.r = Math.min(14.5, Math.hypot(sl.r, cb.r * 0.68));
              sl.vy = Math.min(172, sl.vy + 22 + cb.r * 5);
              sl.x += ddx * 0.25;
              sl.wobbleBias = (Math.random() - 0.5) * 16;
            }
          }

          // Once the drop has shrunk too small to overcome glass surface tension, it stalls & slowly disappears!
          if (sl.r <= 2.15) {
            sl.stallFade = 0.01;
            sl.vy = 0;
          } else if (Math.random() < dt * (sl.r > 7.5 ? 0.30 : 0.72)) {
            sl.pauseT = 0.20 + Math.random() * 1.15;
            sl.vy = 14 + Math.random() * 30;
            sl.wobbleBias = (Math.random() - 0.5) * 18;
          }

          if (sl.y > h + 24) {
            sl.headGone = true;
          }
        }
      }

      // Age & evaporate water channel smoothly (~6.0s)
      const tr = sl.trail;
      const maxTrailAge = 6.0;
      let firstAlive = 0;
      for (let k = 0; k < tr.length; k++) {
        tr[k].age += dt;
        if (tr[k].age >= maxTrailAge) firstAlive = k + 1;
      }
      if (firstAlive > 0) tr.splice(0, firstAlive);
      if (sl.headGone && tr.length < 2) {
        sl.active = false;
        continue;
      }

      // Draw clearly visible, crystal-clear HOLLOW TWO-RIM WATER CHANNEL (dark clear interior + 2 lit meniscus rails!)
      // Stops slightly above drop center so it reads as a wet glass groove, NOT a milky tadpole tail
      const endIdx = sl.headGone ? tr.length - 1 : Math.max(0, tr.length - 2);
      if (endIdx >= 1) {
        const readMul = glassCenterReadabilityMul(sl.x, w);
        const flashBoost = 1 + stormFlashVal * 0.72;
        const n = endIdx + 1;
        const bands = [
          { from: 0, to: Math.floor(n * 0.35), aMul: 0.38, wMul: 0.58 },
          { from: Math.max(0, Math.floor(n * 0.35) - 1), to: Math.floor(n * 0.70), aMul: 0.72, wMul: 0.80 },
          { from: Math.max(0, Math.floor(n * 0.70) - 1), to: endIdx, aMul: 1.0, wMul: 1.0 }
        ];
        for (let bi = 0; bi < bands.length; bi++) {
          const b = bands[bi];
          if (b.to <= b.from) continue;
          const midPt = tr[Math.floor((b.from + b.to) * 0.5)];
          const evap = Math.max(0, 1 - midPt.age / maxTrailAge);
          if (evap <= 0.03) continue;
          const baseA = sl.alpha * readMul * evap * b.aMul;
          const halfGap = Math.max(1.0, Math.min(3.4, midPt.w * b.wMul * 0.50));

          // 1. Dark/clear refractive core groove (makes the water channel look genuinely wet & transparent)
          ctx.globalAlpha = Math.min(0.42, baseA * 0.30);
          ctx.strokeStyle = `rgb(${wetCoreRgb})`;
          ctx.lineWidth = halfGap * 2.1;
          ctx.beginPath();
          ctx.moveTo(tr[b.from].x, tr[b.from].y);
          for (let k = b.from + 1; k <= b.to; k++) ctx.lineTo(tr[k].x, tr[k].y);
          ctx.stroke();

          // 2. Crisp bright left meniscus specular rim (clearly catches moonlight & lightning)
          ctx.globalAlpha = Math.min(0.76, baseA * 0.50 * flashBoost);
          ctx.strokeStyle = `rgb(${wetLeftRimRgb})`;
          ctx.lineWidth = Math.max(0.85, Math.min(1.45, halfGap * 0.48));
          ctx.beginPath();
          ctx.moveTo(tr[b.from].x - halfGap, tr[b.from].y);
          for (let k = b.from + 1; k <= b.to; k++) ctx.lineTo(tr[k].x - halfGap, tr[k].y);
          ctx.stroke();

          // 3. Soft secondary right meniscus rim (gives unmistakable 3D hollow-water-channel depth!)
          ctx.globalAlpha = Math.min(0.54, baseA * 0.32 * flashBoost);
          ctx.strokeStyle = `rgb(${wetRightRimRgb})`;
          ctx.lineWidth = Math.max(0.7, Math.min(1.15, halfGap * 0.38));
          ctx.beginPath();
          ctx.moveTo(tr[b.from].x + halfGap, tr[b.from].y);
          for (let k = b.from + 1; k <= b.to; k++) ctx.lineTo(tr[k].x + halfGap, tr[k].y);
          ctx.stroke();
        }
      }
    }
    ctx.restore();

    // 2b. Update & draw clinging static glass beads + dotted residual micro-beads left along wet wakes
    ctx.save();
    for (let i = 0; i < clingCap; i++) {
      const cb = stormGlassCling[i];
      if (!cb.active) continue;
      cb.life += dt;
      if (cb.life >= cb.maxLife) { cb.active = false; continue; }
      if (!cb.fromTrail && cb.r < cb.maxR) {
        cb.r += dt * 0.045;
        if (cb.r >= 4.45 && Math.random() < dt * 0.45) {
          if (spawnGlassSlider(cb.x, cb.y, cb.r + 0.5)) {
            cb.active = false;
            continue;
          }
        }
      }
      const fadeIn = Math.min(1, cb.life / 0.16);
      const fadeOut = Math.min(1, (cb.maxLife - cb.life) / 2.2);
      const a = cb.alpha * fadeIn * fadeOut * glassCenterReadabilityMul(cb.x, w);
      if (a <= 0.02) continue;
      const drawW = cb.r * 3.0;
      const drawH = cb.r * 3.1;
      ctx.globalAlpha = Math.min(0.92, a);
      ctx.drawImage(sprites.bead, cb.x - drawW * 0.5, cb.y - drawH * 0.5, drawW, drawH);
      if (stormFlashVal > 0.08) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = Math.min(0.82, a * stormFlashVal * 0.70);
        ctx.drawImage(sprites.flash, cb.x - drawW * 0.5, cb.y - drawH * 0.5, drawW, drawH);
        ctx.restore();
      }
    }

    // 2c. Draw plump, natural gravity-rounded sliding raindrop heads (shrinks smoothly & fades as it runs dry)
    for (let i = 0; i < sliderCap; i++) {
      const sl = stormGlassSliders[i];
      if (!sl.active || sl.headGone) continue;
      const stallAlpha = sl.stallFade > 0 ? Math.max(0, 1 - sl.stallFade / 2.2) : 1;
      const a = sl.alpha * stallAlpha * glassCenterReadabilityMul(sl.x, w);
      if (a <= 0.02) continue;
      // Realistic plump dome aspect ratio (~1.14..1.28) — never overly pointy/stretched!
      const movingStretch = (sl.pauseT > 0 || sl.stallFade > 0) ? 1.0 : (1.03 + Math.min(0.14, sl.vy / 850));
      const drawW = sl.r * 2.85;
      const drawH = sl.r * 3.25 * movingStretch;
      ctx.globalAlpha = Math.min(0.95, a);
      ctx.drawImage(sprites.slider, sl.x - drawW * 0.5, sl.y - drawH * 0.52, drawW, drawH);
      if (stormFlashVal > 0.06) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = Math.min(0.88, a * stormFlashVal * 0.80);
        ctx.drawImage(sprites.flash, sl.x - drawW * 0.5, sl.y - drawH * 0.52, drawW, drawH);
        ctx.restore();
      }
    }
    ctx.restore();

    // 2d. Update & draw raindrop-hitting-glass impact micro-splats
    ctx.save();
    if (!isLight) ctx.globalCompositeOperation = 'screen';
    const splatCol = isLight ? '#64748b' : (stormFlashVal > 0.2 ? '#e0e7ff' : '#dbeafe');
    for (let i = 0; i < MAX_GLASS_IMPACTS; i++) {
      const im = stormGlassImpacts[i];
      if (!im.active) continue;
      im.life += dt;
      if (im.life >= im.maxLife) { im.active = false; continue; }
      const t = im.life / im.maxLife;
      const ease = 1 - Math.pow(1 - t, 2.4);
      const a = im.alpha * (1 - t) * (1 + stormFlashVal * 0.4);
      // Expanding glossy impact halo on the window glass
      ctx.globalAlpha = Math.min(0.82, a * 0.72);
      ctx.strokeStyle = splatCol;
      ctx.lineWidth = Math.max(0.7, 1.8 * (1 - t * 0.65));
      ctx.beginPath();
      ctx.arc(im.x, im.y, 2.2 + im.maxR * ease, 0, Math.PI * 2);
      ctx.stroke();
      // Tiny starburst satellite micro-beads bursting onto the glass
      ctx.fillStyle = '#f8fafc';
      ctx.globalAlpha = Math.min(0.90, a * 0.85);
      for (let s = 0; s < im.sats.length; s++) {
        const sat = im.sats[s];
        const sx = im.x + sat.dx * ease;
        const sy = im.y + sat.dy * ease;
        ctx.beginPath();
        ctx.arc(sx, sy, sat.r * (1 - t * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function getFlamePaletteSpec() {
    if (activeFlamePalette === 'gothic_amber') {
      return {
        core: [255, 246, 214], mid: [242, 148, 76], tip: [204, 62, 92],
        haze: [245, 134, 72], heatRgb: '242, 132, 66', heatRgb2: '204, 52, 82',
        embers: ['#fef08a', '#fb923c', '#f43f5e']
      };
    }
    if (activeFlamePalette === 'floo_emerald') {
      return {
        core: [228, 252, 242], mid: [52, 206, 154], tip: [28, 138, 134],
        haze: [56, 204, 162], heatRgb: '42, 198, 148', heatRgb2: '28, 158, 148',
        embers: ['#d1fae5', '#34d399', '#2dd4bf']
      };
    }
    return {
      core: [226, 246, 255], mid: [82, 182, 242], tip: [158, 96, 236],
      haze: [112, 168, 244], heatRgb: '92, 166, 242', heatRgb2: '158, 96, 234',
      embers: ['#e0f2fe', '#60a5fa', '#c084fc']
    };
  }

  function ensureHeatShimmerFilter(enable) {
    const video = document.getElementById(VIDEO_ID);
    if (!enable) {
      if (video) {
        video.style.removeProperty('filter');
        video.style.removeProperty('transform');
      }
      const oldSvg = document.getElementById(HEAT_SVG_ID);
      if (oldSvg) oldSvg.remove();
      heatOffEl = null;
      heatDispEl = null;
      return;
    }
    if (!heatMapDataUrl) {
      // Pre-bake a 160x320 seamless double-stacked periodic displacement map:
      // Shifting by dy in [0..-160) inside a 160x160 subregion BEFORE feTile guarantees ZERO horizontal tear lines & ZERO wrap jumps!
      const tw = 160, th = 160;
      const mc = document.createElement('canvas');
      mc.width = tw; mc.height = th * 2;
      const mg = mc.getContext('2d');
      if (mg) {
        const img = mg.createImageData(tw, th * 2);
        const d = img.data;
        const TAU = Math.PI * 2;
        for (let y = 0; y < th; y++) {
          const vy = (y / th) * TAU;
          for (let x = 0; x < tw; x++) {
            const ux = (x / tw) * TAU;
            const wx = 0.50 * Math.sin(vy * 2 + ux) + 0.32 * Math.cos(vy * 3 - ux * 2) + 0.18 * Math.sin(vy * 5 + ux * 3);
            const wy = 0.48 * Math.cos(vy * 2 - ux) + 0.34 * Math.sin(vy * 4 + ux * 2) + 0.18 * Math.cos(vy * 3 + ux * 3);
            const rVal = Math.max(0, Math.min(255, Math.round(128 + wx * 108)));
            const gVal = Math.max(0, Math.min(255, Math.round(128 + wy * 86)));
            // Write identical periodic tile to both top half [0..th-1] and bottom half [th..2*th-1]
            const i1 = (y * tw + x) * 4;
            const i2 = ((y + th) * tw + x) * 4;
            d[i1] = rVal; d[i1 + 1] = gVal; d[i1 + 2] = 128; d[i1 + 3] = 255;
            d[i2] = rVal; d[i2 + 1] = gVal; d[i2 + 2] = 128; d[i2 + 3] = 255;
          }
        }
        mg.putImageData(img, 0, 0);
        try { heatMapDataUrl = mc.toDataURL('image/png'); } catch (e) { heatMapDataUrl = ''; }
      }
    }
    if (!heatMapDataUrl) return;
    let svg = document.getElementById(HEAT_SVG_ID);
    if (!svg && document.body) {
      const NS = 'http://www.w3.org/2000/svg';
      svg = document.createElementNS(NS, 'svg');
      svg.id = HEAT_SVG_ID;
      svg.setAttribute('aria-hidden', 'true');
      svg.style.cssText = 'position:fixed;width:0;height:0;pointer-events:none;opacity:0;';
      // feOffset shifts the 160x320 double-stacked map inside a 160x160 window BEFORE feTile tiles it seamlessly across 100% of the video
      svg.innerHTML = `<defs><filter id="${HEAT_FILTER_ID}" x="-2%" y="-2%" width="104%" height="104%" color-interpolation-filters="sRGB"><feImage href="${heatMapDataUrl}" x="0" y="0" width="160" height="320" preserveAspectRatio="none" result="hmap"/><feOffset id="agy-heat-off" in="hmap" dx="0" dy="0" x="0" y="0" width="160" height="160" result="hwin"/><feTile in="hwin" result="htile"/><feDisplacementMap id="agy-heat-disp" in="SourceGraphic" in2="htile" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
      document.body.appendChild(svg);
    }
    if (svg) {
      heatOffEl = svg.querySelector('#agy-heat-off');
      heatDispEl = svg.querySelector('#agy-heat-disp');
    }
    if (video) {
      const wantFilter = `url(#${HEAT_FILTER_ID})`;
      if (video.style.filter !== wantFilter) video.style.filter = wantFilter;
      if (video.style.transform !== 'scale(1.018)') video.style.transform = 'scale(1.018)';
    }
  }

  function ensureFlameAssets() {
    const key = `${activeFlamePalette}|${themeColors.isLight ? 'L' : 'D'}`;
    if (!flameBuf) {
      flameBuf = document.createElement('canvas');
      flameBuf.width = 256;
      flameBuf.height = 104;
      flameBufCtx = flameBuf.getContext('2d', { alpha: true });
    }
    if (flameSurges.length === 0) {
      flameSurges = Array.from({ length: 14 }, (_, idx) => ({
        u: (idx + 0.5) / 14,
        val: 0.45 + Math.random() * 0.75,
        target: 0.40 + Math.random() * 1.15,
        timer: 0.6 + Math.random() * 2.4,
        drift: (Math.random() - 0.5) * 0.042
      }));
    }
    if (flameKey === key && flameSprites.length === 3 && heatWaveSprites.length === 8) return;
    flameKey = key;
    const pal = getFlamePaletteSpec();

    // 1. Pre-bake 3 tapered organic curling flame-tongue sprites (36 x 104)
    const fw = 36, fh = 104;
    const fSpecs = [
      { seed: 17, curl: 0.13, freq: 2.1 },
      { seed: 73, curl: -0.14, freq: 2.4 },
      { seed: 149, curl: 0.10, freq: 1.8 }
    ];
    flameSprites = fSpecs.map((sp) => {
      const c = document.createElement('canvas');
      c.width = fw; c.height = fh;
      const g = c.getContext('2d');
      if (!g) return c;
      const img = g.createImageData(fw, fh);
      const d = img.data;
      for (let y = 0; y < fh; y++) {
        const v = y / (fh - 1);
        const topFade = smoothstep(0.03, 0.25, v);
        const botFade = smoothstep(0.99, 0.86, v);
        if (topFade * botFade <= 0.002) continue;
        const halfW = (0.10 + 0.36 * Math.pow(v, 0.72)) * (0.82 + 0.18 * Math.sin(v * Math.PI));
        const cx = 0.5 + Math.sin((1 - v) * Math.PI * sp.freq + sp.seed) * sp.curl * (1 - v);
        for (let x = 0; x < fw; x++) {
          const u = x / (fw - 1);
          const dx = Math.abs(u - cx) / Math.max(0.04, halfW);
          if (dx >= 1.35) continue;
          const n = fbm(u * 3.2, v * 3.6, sp.seed);
          const shape = Math.exp(-dx * dx * 2.1) * (0.64 + 0.56 * n);
          const a = Math.min(1, shape * topFade * botFade);
          if (a <= 0.005) continue;
          let r, gr, b;
          if (v >= 0.58) {
            const t = smoothstep(0.58, 0.90, v) * (1 - Math.min(1, dx * 0.78));
            r = pal.mid[0] + (pal.core[0] - pal.mid[0]) * t;
            gr = pal.mid[1] + (pal.core[1] - pal.mid[1]) * t;
            b = pal.mid[2] + (pal.core[2] - pal.mid[2]) * t;
          } else {
            const t = smoothstep(0.10, 0.58, v);
            r = pal.tip[0] + (pal.mid[0] - pal.tip[0]) * t;
            gr = pal.tip[1] + (pal.mid[1] - pal.tip[1]) * t;
            b = pal.tip[2] + (pal.mid[2] - pal.tip[2]) * t;
          }
          const idx4 = (y * fw + x) * 4;
          d[idx4] = Math.min(255, Math.round(r));
          d[idx4 + 1] = Math.min(255, Math.round(gr));
          d[idx4 + 2] = Math.min(255, Math.round(b));
          d[idx4 + 3] = Math.min(255, Math.round(a * 224));
        }
      }
      g.putImageData(img, 0, 0);
      return c;
    });

    // 2. Pre-bake 8 irregular, non-circular volumetric fire-smoke plumes (124 x 124, domain-warped multi-lobe silhouettes)
    const hw = 124, hh = 124;
    const hSpecs = [
      // 0: Sweeping S-curl wisp
      { seed: 37, freq: 3.0, curl: 1.75, lobes: [[0.36, 0.66, 0.24, 0.15, -0.4], [0.50, 0.48, 0.26, 0.16, 0.35], [0.64, 0.32, 0.20, 0.13, -0.3]] },
      // 1: Torn asymmetric 3-branch billow
      { seed: 97, freq: 3.5, curl: 1.90, lobes: [[0.42, 0.60, 0.26, 0.20, 0.2], [0.62, 0.54, 0.22, 0.14, -0.5], [0.38, 0.36, 0.18, 0.22, 0.4]] },
      // 2: Diagonal wind-swept streak
      { seed: 167, freq: 2.8, curl: 1.65, lobes: [[0.32, 0.62, 0.26, 0.13, -0.55], [0.52, 0.49, 0.30, 0.14, -0.45], [0.70, 0.36, 0.20, 0.11, -0.5]] },
      // 3: Forked Y-shaped rising tendril
      { seed: 233, freq: 3.8, curl: 1.95, lobes: [[0.50, 0.68, 0.18, 0.20, 0.0], [0.36, 0.40, 0.17, 0.22, -0.45], [0.64, 0.38, 0.17, 0.21, 0.45]] },
      // 4: Crescent vortex curl
      { seed: 311, freq: 3.3, curl: 1.85, lobes: [[0.34, 0.56, 0.20, 0.22, 0.3], [0.48, 0.34, 0.24, 0.15, -0.15], [0.66, 0.46, 0.17, 0.18, -0.4]] },
      // 5: Off-center layered hearth plume
      { seed: 389, freq: 3.2, curl: 1.70, lobes: [[0.40, 0.64, 0.28, 0.16, 0.15], [0.58, 0.44, 0.24, 0.20, -0.25], [0.46, 0.30, 0.18, 0.14, 0.3]] },
      // 6: Shredded wispy smoke veil
      { seed: 461, freq: 4.1, curl: 2.05, lobes: [[0.30, 0.52, 0.22, 0.13, 0.35], [0.52, 0.56, 0.26, 0.12, -0.25], [0.66, 0.40, 0.22, 0.14, 0.4], [0.44, 0.34, 0.19, 0.12, -0.35]] },
      // 7: Heavy head with long tapering tail
      { seed: 547, freq: 2.9, curl: 1.75, lobes: [[0.38, 0.58, 0.25, 0.22, 0.1], [0.58, 0.48, 0.24, 0.15, -0.3], [0.74, 0.38, 0.17, 0.10, -0.4]] }
    ];
    const sootDark = themeColors.isLight ? [112, 120, 134] : [36, 32, 46];
    const sootMid = themeColors.isLight ? [154, 164, 178] : [78, 72, 92];
    heatWaveSprites = hSpecs.map((sp) => {
      const c = document.createElement('canvas');
      c.width = hw; c.height = hh;
      const g = c.getContext('2d');
      if (!g) return c;
      const img = g.createImageData(hw, hh);
      const d = img.data;
      for (let y = 0; y < hh; y++) {
        const v = y / (hh - 1);
        for (let x = 0; x < hw; x++) {
          const u = x / (hw - 1);
          const ox = u - 0.5, oy = v - 0.5;
          const rOut = Math.sqrt(ox * ox + oy * oy);
          if (rOut >= 0.495) continue;
          const edgeSafe = smoothstep(0.495, 0.36, rOut);
          // Strong domain warp applied BEFORE silhouette evaluation so edges are genuinely ragged & non-circular!
          const q1 = fbm(u * sp.freq, v * sp.freq, sp.seed + 29) - 0.5;
          const q2 = fbm(u * sp.freq + 4.1, v * sp.freq + 2.3, sp.seed + 71) - 0.5;
          const wu = u + q1 * 0.22;
          const wv = v + q2 * 0.22;
          let shape = 0;
          for (let li = 0; li < sp.lobes.length; li++) {
            const lb = sp.lobes[li];
            const dx0 = wu - lb[0], dy0 = wv - lb[1];
            const ca = Math.cos(lb[4]), sa = Math.sin(lb[4]);
            const lx = (dx0 * ca - dy0 * sa) / lb[2];
            const ly = (dx0 * sa + dy0 * ca) / lb[3];
            const d2 = lx * lx + ly * ly;
            if (d2 < 1.2) {
              shape = Math.max(shape, Math.exp(-d2 * 1.95));
            }
          }
          if (shape <= 0.01) continue;
          const n1 = fbm(u * (sp.freq * 1.25) + q1 * sp.curl, v * (sp.freq * 1.25) + q2 * sp.curl, sp.seed);
          const n2 = fbm(u * (sp.freq * 2.3) - q1 * 1.15, v * (sp.freq * 2.3) + q2 * 1.15, sp.seed + 131);
          const curl = Math.pow(1 - Math.abs(n2 * 2 - 1), 1.40);
          const billow = shape * (0.48 * n1 + 0.52 * curl);
          const dens = smoothstep(0.10, 0.66, billow) * edgeSafe;
          if (dens <= 0.004) continue;
          const wispBright = smoothstep(0.18, 0.78, n1 * 0.55 + curl * 0.45);
          const underlit = smoothstep(0.24, 0.88, v) * (0.45 + 0.55 * curl);
          const rimLit = smoothstep(0.40, 0.86, curl) * (1 - dens * 0.45) * 0.55;
          let r = sootDark[0] + (sootMid[0] - sootDark[0]) * wispBright;
          let gr = sootDark[1] + (sootMid[1] - sootDark[1]) * wispBright;
          let b = sootDark[2] + (sootMid[2] - sootDark[2]) * wispBright;
          const fireMix = Math.min(0.82, underlit * 0.62 + rimLit * 0.48);
          r = r + (pal.haze[0] - r) * fireMix;
          gr = gr + (pal.haze[1] - gr) * fireMix;
          b = b + (pal.haze[2] - b) * fireMix;
          const idx4 = (y * hw + x) * 4;
          d[idx4] = Math.max(0, Math.min(255, Math.round(r)));
          d[idx4 + 1] = Math.max(0, Math.min(255, Math.round(gr)));
          d[idx4 + 2] = Math.max(0, Math.min(255, Math.round(b)));
          d[idx4 + 3] = Math.max(0, Math.min(255, Math.round(dens * 218)));
        }
      }
      g.putImageData(img, 0, 0);
      return c;
    });
  }

  function renderArcaneFlamesBase(ctx, dt) {
    ensureFlameAssets();
    ensureHeatShimmerFilter(true);
    if (!flameBuf || !flameBufCtx || flameSprites.length < 3) return;
    flameTime += dt;
    const t = flameTime;
    const pal = getFlamePaletteSpec();
    const densMul = activeDensity === 'low' ? 0.80 : (activeDensity === 'high' ? 1.22 : 1.0);

    // Animate seamless rising desert heat-shimmer (~20Hz on tiny 160x160 pre-tile window — ZERO tear lines & ZERO wrap jumps!)
    heatOffAcc = (heatOffAcc + dt * 44) % 160;
    if (heatOffEl && (t - heatLastUpdate) >= 0.05) {
      heatLastUpdate = t;
      heatOffEl.setAttribute('dy', (-heatOffAcc).toFixed(1));
    }

    // Smoothly evolve random flame surge hotspots (no jerky jumps)
    let avgSurge = 0;
    for (let i = 0; i < flameSurges.length; i++) {
      const sg = flameSurges[i];
      sg.timer -= dt;
      if (sg.timer <= 0) {
        sg.timer = 1.1 + Math.random() * 2.8;
        sg.target = Math.random() < 0.30
          ? (1.15 + Math.random() * 0.62)
          : (0.24 + Math.random() * 0.78);
        sg.drift = (Math.random() - 0.5) * 0.048;
      }
      sg.val += (sg.target - sg.val) * Math.min(1, dt * 1.45);
      sg.u += sg.drift * dt;
      if (sg.u < 0.02) { sg.u = 0.02; sg.drift = Math.abs(sg.drift); }
      else if (sg.u > 0.98) { sg.u = 0.98; sg.drift = -Math.abs(sg.drift); }
      avgSurge += sg.val;
    }
    flameHeatPower = Math.max(0.35, Math.min(1.28, avgSurge / Math.max(1, flameSurges.length)));

    // Taller, richer creeping flames along BOTH left & right edges (can climb up to ~82% height, NEVER touches top bar!)
    for (let side = 0; side < 2; side++) {
      const sc = flameSideCreep[side];
      sc.timer -= dt;
      if (sc.timer <= 0) {
        sc.timer = 2.8 + Math.random() * 5.2;
        sc.target = Math.random() < 0.62
          ? (0.58 + Math.random() * 0.28)
          : (0.26 + Math.random() * 0.22);
      }
      sc.val += (sc.target - sc.val) * Math.min(1, dt * 0.92);
    }

    const w = canvasW, h = canvasH;
    // 1. Lightweight breathing sweltering updraft heat-glow along bottom & flanks
    ctx.save();
    if (!themeColors.isLight) ctx.globalCompositeOperation = 'screen';
    const heatFlicker = flameHeatPower * (0.88 + 0.12 * Math.sin(t * 3.1) * Math.cos(t * 2.0));

    const updraftH = h * 0.82;
    const upGrad = ctx.createLinearGradient(0, h, 0, h - updraftH);
    upGrad.addColorStop(0, `rgba(${pal.heatRgb}, ${(0.22 * heatFlicker * densMul).toFixed(3)})`);
    upGrad.addColorStop(0.28, `rgba(${pal.heatRgb2}, ${(0.12 * heatFlicker * densMul).toFixed(3)})`);
    upGrad.addColorStop(0.62, `rgba(${pal.heatRgb}, ${(0.055 * heatFlicker * densMul).toFixed(3)})`);
    upGrad.addColorStop(1, `rgba(${pal.heatRgb2}, 0)`);
    ctx.globalAlpha = 1;
    ctx.fillStyle = upGrad;
    ctx.fillRect(0, h - updraftH, w, updraftH);
    ctx.restore();

    // 2. Silky 60fps creeping bottom flames on 320 x 128 offscreen buffer
    const bw = flameBuf.width, bh = flameBuf.height;
    const g = flameBufCtx;
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.clearRect(0, 0, bw, bh);
    g.globalCompositeOperation = 'lighter';

    const baseGrad = g.createLinearGradient(0, bh, 0, bh - 22);
    baseGrad.addColorStop(0, `rgba(${pal.heatRgb}, ${(0.28 * heatFlicker).toFixed(3)})`);
    baseGrad.addColorStop(0.55, `rgba(${pal.heatRgb2}, ${(0.13 * heatFlicker).toFixed(3)})`);
    baseGrad.addColorStop(1, `rgba(${pal.heatRgb2}, 0)`);
    g.fillStyle = baseGrad;
    g.fillRect(0, bh - 22, bw, 22);

    const steps = activeDensity === 'low' ? 38 : (activeDensity === 'high' ? 62 : 48);
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = u * bw;
      let localSurge = 0.22;
      for (let i = 0; i < flameSurges.length; i++) {
        const sg = flameSurges[i];
        const du = (u - sg.u) / 0.11;
        if (Math.abs(du) < 2.6) {
          localSurge += sg.val * Math.exp(-du * du);
        }
      }
      const centerDist = Math.abs(u - 0.50) / 0.32;
      const flankBoost = centerDist >= 1 ? (1.18 + 0.18 * Math.min(1, centerDist - 1)) : (0.52 + 0.66 * centerDist * centerDist);
      const lick1 = 0.5 + 0.5 * Math.sin(u * 24 - t * 2.65 + Math.sin(u * 8 + t * 1.15) * 1.6);
      const lick2 = 0.5 + 0.5 * Math.cos(u * 38 + t * 3.45 + s * 0.65);
      const flick = 0.44 + 0.56 * (lick1 * 0.66 + lick2 * 0.34);
      const flameH = Math.min(bh - 4, bh * (0.17 + 0.54 * Math.min(1.48, localSurge) * flankBoost * flick) * densMul);
      const flameW = 14 + 14 * (0.42 + 0.58 * lick2);
      const swayX = Math.sin(t * 2.3 + u * 16) * (2.6 + flameH * 0.045);
      const spr = flameSprites[s % flameSprites.length];
      const uiEdgeSoft = u < 0.16 ? (0.64 + 0.36 * (u / 0.16)) : 1;
      const a = Math.min(0.45, (0.14 + 0.28 * flick * Math.min(1.2, localSurge)) * (centerDist >= 1 ? 1 : (0.54 + 0.46 * centerDist)) * uiEdgeSoft);
      g.globalAlpha = a;
      g.drawImage(spr, x - flameW * 0.5 + swayX, bh - flameH + 6, flameW, flameH);
    }

    const destH = Math.round(h * 0.32);
    ctx.save();
    ctx.globalCompositeOperation = themeColors.isLight ? 'source-over' : 'screen';
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
    ctx.globalAlpha = themeColors.isLight ? 0.50 : 0.74;
    ctx.drawImage(flameBuf, 0, h - destH, w, destH);

    // 3. Taller, fuller creeping side-wall flames along left & right edges (single optimized pass, y >= 11% h)
    const maxClimbH = h * 0.86;
    for (let side = 0; side < 2; side++) {
      const creep = flameSideCreep[side].val;
      if (creep <= 0.08) continue;
      const reachH = Math.min(maxClimbH, h * (0.24 + creep * 0.72));
      const tongueCount = Math.max(6, Math.round(reachH / 42));
      const sideAlphaMul = side === 0 ? 0.66 : 0.88;
      for (let k = 0; k < tongueCount; k++) {
        const frac = k / Math.max(1, tongueCount - 1);
        const py = h - 14 - frac * reachH;
        if (py < h * 0.11) continue; // Strictly never touch top header bar!
        const taper = Math.pow(1 - frac, 0.62);
        const wave = 0.5 + 0.5 * Math.sin(t * 2.6 - frac * 6.8 + side * 2.1 + k * 0.9);
        const wave2 = 0.5 + 0.5 * Math.cos(t * 3.2 + frac * 9.5 - k * 1.1);
        const spr = flameSprites[(k + side) % flameSprites.length];
        const aBase = Math.min(0.56, (0.24 + 0.34 * wave) * taper * sideAlphaMul * (0.74 + creep * 0.44));
        if (aBase <= 0.015) continue;

        const th = (104 + 118 * taper) * (0.78 + 0.36 * wave) * densMul;
        const tw = (52 + 52 * taper) * (0.84 + 0.28 * wave2);
        const tilt = (side === 0 ? 1 : -1) * (0.34 + 0.15 * Math.sin(t * 1.9 + k * 0.7));
        const px = side === 0 ? (-8 + 15 * wave * taper) : (w + 8 - 15 * wave * taper);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(tilt);
        ctx.globalAlpha = aBase;
        ctx.drawImage(spr, -tw * 0.5, -th * 0.78, tw, th);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function rebuildParticles() {
    if (!CANVAS_MODES.has(activeMode)) { particles = []; return; }
    resetStormState();
    let target;
    if (activeMode === 'aurora') target = 1;
    else if (activeMode === 'clouds') target = CLOUD_CAPS[activeDensity] || CLOUD_CAPS.medium;
    else if (activeMode === 'mist') target = (MIST_VEIL_CAPS[activeDensity] || MIST_VEIL_CAPS.medium) + (MIST_MOTE_CAPS[activeDensity] || MIST_MOTE_CAPS.medium);
    else if (activeMode === 'spirit_butterflies') target = (BUTTERFLY_CAPS[activeDensity] || BUTTERFLY_CAPS.medium) + (BUTTERFLY_MOTE_CAPS[activeDensity] || BUTTERFLY_MOTE_CAPS.medium);
    else if (activeMode === 'storm_rain') target = STORM_RAIN_CAPS[activeDensity] || STORM_RAIN_CAPS.medium;
    else if (activeMode === 'arcane_flames') target = (FLAME_HEAT_WAVE_CAPS[activeDensity] || FLAME_HEAT_WAVE_CAPS.medium) + (FLAME_EMBER_CAPS[activeDensity] || FLAME_EMBER_CAPS.medium);
    else target = DENSITY_CAPS[activeDensity] || DENSITY_CAPS.medium;
    particles = new Array(target);
    for (let i = 0; i < target; i++) {
      const p = {};
      seedParticle(p, activeMode, true, i, target);
      particles[i] = p;
    }
  }

  function drawFourPointStar(ctx, x, y, r, rot) {
    const inner = r * 0.32;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(inner, -inner);
    ctx.lineTo(r, 0);
    ctx.lineTo(inner, inner);
    ctx.lineTo(0, r);
    ctx.lineTo(-inner, inner);
    ctx.lineTo(-r, 0);
    ctx.lineTo(-inner, -inner);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function allocSparkSlot() {
    for (let i = 0; i < MAX_SPARKS; i++) {
      if (!sparkPool[i].active) return sparkPool[i];
    }
    let oldest = sparkPool[0];
    let bestProgress = -1;
    for (let i = 0; i < MAX_SPARKS; i++) {
      const p = sparkPool[i];
      const prog = p.maxLife > 0 ? p.life / p.maxLife : 1;
      if (prog > bestProgress) { bestProgress = prog; oldest = p; }
    }
    return oldest;
  }

  function spawnRing(opts) {
    for (let i = 0; i < MAX_RINGS; i++) {
      const rg = ringPool[i];
      if (!rg.active) {
        rg.active = true;
        rg.x = opts.x;
        rg.y = opts.y;
        rg.startR = opts.startR ?? 6;
        rg.maxR = opts.maxR ?? 42;
        rg.life = 0;
        rg.maxLife = opts.maxLife ?? 0.48;
        rg.color = opts.color || themeColors.primary;
        rg.color2 = opts.color2 || themeColors.secondary;
        rg.dual = opts.dual !== false;
        activeRingCount++;
        return;
      }
    }
  }

  function emitStyledBurst(cx, cy, spreadX, count, style, speedScale = 1, angleRange = null) {
    const kind = VALID_SPARK_STYLES.has(style) ? style : 'magic_stars';
    const emberPalette = ['#fb923c', '#fbbf24', '#f43f5e', '#fde68a'];
    const sakuraPalette = ['#fbcfe8', '#f9a8d4', themeColors.primary];
    const minAng = angleRange ? angleRange[0] : -Math.PI * 0.88;
    const maxAng = angleRange ? angleRange[1] : -Math.PI * 0.12;
    let spawned = 0;
    for (let i = 0; i < count; i++) {
      const sp = allocSparkSlot();
      const wasActive = sp.active;
      const ox = cx + (spreadX > 0 ? (Math.random() - 0.5) * spreadX : 0);
      const oy = cy + (Math.random() - 0.5) * 6;
      const angle = minAng + Math.random() * (maxAng - minAng);
      let speed = (38 + Math.random() * 68) * speedScale;
      sp.active = true;
      sp.kind = kind;
      sp.x = ox;
      sp.y = oy;
      sp.life = 0;
      sp.rot = Math.random() * Math.PI * 2;
      sp.vrot = (Math.random() - 0.5) * 7;
      sp.phase = Math.random() * Math.PI * 2;
      sp.sway = 0;
      sp.glyph = '';
      sp.color = Math.random() < 0.55 ? themeColors.primary : themeColors.secondary;
      sp.color2 = '#ffffff';

      if (kind === 'magic_stars') {
        speed = (32 + Math.random() * 58) * speedScale;
        sp.gravity = 24;
        sp.maxLife = 0.48 + Math.random() * 0.28;
        sp.size = 3.2 + Math.random() * 2.8;
      } else if (kind === 'runes') {
        speed = (24 + Math.random() * 34) * speedScale;
        sp.gravity = -14;
        sp.sway = 14 + Math.random() * 10;
        sp.maxLife = 0.65 + Math.random() * 0.35;
        sp.size = 9 + Math.random() * 4;
        sp.glyph = RUNE_GLYPHS[Math.floor(Math.random() * RUNE_GLYPHS.length)];
        sp.vrot = (Math.random() - 0.5) * 1.4;
      } else if (kind === 'embers') {
        speed = (34 + Math.random() * 48) * speedScale;
        sp.gravity = -34;
        sp.sway = 18 + Math.random() * 12;
        sp.maxLife = 0.54 + Math.random() * 0.36;
        sp.size = 1.9 + Math.random() * 1.6;
        sp.color = emberPalette[Math.floor(Math.random() * emberPalette.length)];
        sp.color2 = '#fef3c7';
      } else if (kind === 'sakura_petals') {
        speed = (22 + Math.random() * 38) * speedScale;
        sp.gravity = 16;
        sp.sway = 22 + Math.random() * 12;
        sp.maxLife = 0.65 + Math.random() * 0.38;
        sp.size = 3.2 + Math.random() * 2.2;
        sp.color = sakuraPalette[Math.floor(Math.random() * sakuraPalette.length)];
      } else {
        sp.gravity = 128;
        sp.maxLife = 0.36 + Math.random() * 0.24;
        sp.size = 1.8 + Math.random() * 1.8;
      }

      sp.vx = Math.cos(angle) * speed;
      sp.vy = Math.sin(angle) * speed;
      if (!wasActive) activeSparkCount++;
      spawned++;
    }
    if (spawned > 0) ensureRafRunning();
  }

  function getComposerAnchor() {
    const shell = activeShell || document.querySelector('.agy-shell');
    if (!shell) return null;
    const sRect = shell.getBoundingClientRect();
    const composer = document.querySelector('.surface-composer');
    if (composer) {
      const cRect = composer.getBoundingClientRect();
      if (cRect.width > 10 && cRect.height > 10) {
        return {
          cx: (cRect.left - sRect.left) + cRect.width * 0.5,
          cy: (cRect.top - sRect.top) + 4,
          width: cRect.width,
          sRect,
          cRect
        };
      }
    }
    return {
      cx: sRect.width * 0.5,
      cy: Math.max(80, sRect.height - 96),
      width: Math.min(480, sRect.width * 0.6),
      sRect,
      cRect: null
    };
  }

  function getTypingOrigin(composer) {
    const sRect = activeShell.getBoundingClientRect();
    const cRect = composer.getBoundingClientRect();
    try {
      const sel = window.getSelection && window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        let r = range.getBoundingClientRect();
        if ((!r || (r.left === 0 && r.top === 0)) && typeof range.getClientRects === 'function') {
          const rects = range.getClientRects();
          if (rects && rects.length > 0) r = rects[0];
        }
        if (r && (r.left > 0 || r.top > 0) && r.left >= cRect.left - 8 && r.left <= cRect.right + 8) {
          return {
            x: r.left - sRect.left + 2,
            y: r.top - sRect.top + Math.min(8, Math.max(2, r.height * 0.35))
          };
        }
      }
    } catch (e) {}
    return {
      x: cRect.left - sRect.left + 28 + Math.random() * Math.max(40, cRect.width - 56),
      y: cRect.top - sRect.top + 8
    };
  }

  function triggerSendBurst(force = false) {
    if ((!sendBurstEnabled && !force) || isEffectivelyPaused()) return false;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!force && now - lastSendBurstTs < 240) return false;
    lastSendBurstTs = now;
    if (!document.getElementById(CANVAS_ID)) return false;
    const anchor = getComposerAnchor();
    if (!anchor) return false;
    emitStyledBurst(anchor.cx, anchor.cy, Math.min(340, anchor.width * 0.62), 16, sparkStyle, 1.28);
    spawnRing({
      x: anchor.cx,
      y: anchor.cy,
      startR: 10,
      maxR: 58,
      maxLife: 0.56,
      color: themeColors.primary,
      color2: themeColors.secondary,
      dual: true
    });
    ensureRafRunning();
    return true;
  }

  function triggerDonePulse(force = false) {
    if ((!aiDonePulseEnabled && !force) || isEffectivelyPaused()) return false;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!force && now - lastDonePulseTs < 360) return false;
    lastDonePulseTs = now;
    if (!document.getElementById(CANVAS_ID)) return false;
    const anchor = getComposerAnchor();
    if (!anchor) return false;
    emitStyledBurst(anchor.cx, anchor.cy, Math.min(360, anchor.width * 0.68), 16, 'magic_stars', 1.12);
    spawnRing({
      x: anchor.cx,
      y: anchor.cy,
      startR: 12,
      maxR: 54,
      maxLife: 0.52,
      color: themeColors.primary,
      color2: '#fef08a',
      dual: true
    });
    spawnRing({
      x: anchor.cx,
      y: anchor.cy,
      startR: 6,
      maxR: 84,
      maxLife: 0.72,
      color: themeColors.secondary,
      color2: themeColors.primary,
      dual: false
    });
    ensureRafRunning();
    return true;
  }

  function spawnTypingSparks(ev) {
    const t = ev.target;
    if (!t || !t.closest || !t.closest('.surface-composer')) return;
    if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) {
      if (sendBurstEnabled && !isEffectivelyPaused()) triggerSendBurst();
      return;
    }
    if (!sparksEnabled || isEffectivelyPaused()) return;
    if (ev.key && ev.key.length > 1 && ev.key !== 'Backspace') return;
    const composer = t.closest('.surface-composer');
    if (!composer || !activeShell || !document.getElementById(CANVAS_ID)) return;
    const origin = getTypingOrigin(composer);
    emitStyledBurst(origin.x, origin.y, 10, 3, sparkStyle, 1);
  }

  function onDocumentClick(ev) {
    if (!sendBurstEnabled || isEffectivelyPaused()) return;
    const btn = ev.target && ev.target.closest ? ev.target.closest('.surface-composer button, .surface-composer [role="button"]') : null;
    if (!btn) return;
    if (btn.closest('[data-testid="input-cancel-button"]') || btn.dataset.testid === 'input-cancel-button') return;
    const label = (btn.getAttribute('aria-label') || btn.textContent || '').trim();
    const isSendBtn = btn.dataset.testid === 'input-send-button' || /\b(send|submit)\b|gửi/i.test(label);
    if (isSendBtn) triggerSendBurst();
  }

  function onPointerDown(ev) {
    if (!clickRippleEnabled || isEffectivelyPaused() || ev.button !== 0) return;
    if (!activeShell || !document.getElementById(CANVAS_ID)) return;
    if (ev.target && ev.target.closest && (ev.target.closest('dialog') || ev.target.closest(`#${PAUSE_BTN_ID}`))) return;
    const sRect = activeShell.getBoundingClientRect();
    if (ev.clientX < sRect.left || ev.clientX > sRect.right || ev.clientY < sRect.top || ev.clientY > sRect.bottom) return;
    const x = ev.clientX - sRect.left;
    const y = ev.clientY - sRect.top;
    spawnRing({
      x,
      y,
      startR: 6,
      maxR: 40,
      maxLife: 0.48,
      color: themeColors.primary,
      color2: themeColors.secondary,
      dual: true
    });
    emitStyledBurst(x, y, 6, 4, 'magic_stars', 0.72, [-Math.PI, Math.PI]);
    ensureRafRunning();
  }

  function triggerPreview(kind) {
    const shell = activeShell || document.querySelector('.agy-shell');
    if (!shell) return false;
    activeShell = shell;
    if (!document.getElementById(CANVAS_ID)) {
      const canvas = document.createElement('canvas');
      canvas.id = CANVAS_ID;
      canvas.setAttribute('aria-hidden', 'true');
      shell.appendChild(canvas);
      resizeCanvas();
    }
    if (kind === 'send') return triggerSendBurst(true);
    if (kind === 'done') return triggerDonePulse(true);
    if (kind === 'ripple') {
      const x = Math.max(80, canvasW * 0.5);
      const y = Math.max(80, canvasH * 0.5);
      spawnRing({ x, y, startR: 8, maxR: 48, maxLife: 0.52, color: themeColors.primary, color2: themeColors.secondary, dual: true });
      emitStyledBurst(x, y, 10, 6, 'magic_stars', 0.85, [-Math.PI, Math.PI]);
      ensureRafRunning();
      return true;
    }
    const anchor = getComposerAnchor();
    if (!anchor) return false;
    emitStyledBurst(anchor.cx, anchor.cy, Math.min(260, anchor.width * 0.5), 10, sparkStyle, 1.08);
    return true;
  }

  function stepFrame(ts) {
    rafId = 0;
    const pair = getCanvasAndCtx();
    const hasParticles = CANVAS_MODES.has(activeMode) && particles.length > 0;
    if (!pair || isEffectivelyPaused()) return;
    if (!hasParticles && activeSparkCount <= 0 && activeRingCount <= 0) {
      clearCanvas();
      return;
    }
    const dt = lastTs ? Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000)) : 0.0167;
    lastTs = ts;
    const { ctx } = pair;
    ctx.setTransform(canvasDpr, 0, 0, canvasDpr, 0, 0);
    ctx.clearRect(0, 0, canvasW, canvasH);

    if (hasParticles) {
      if (activeMode === 'storm_rain') renderStormEnvironment(ctx, dt);
      else if (activeMode === 'arcane_flames') renderArcaneFlamesBase(ctx, dt);
      const c1 = themeColors.primary, c2 = themeColors.secondary;
      const snowColor = themeColors.isLight ? '#94a3b8' : '#e2e8f0';
      const sakuraA = themeColors.isLight ? '#f472b6' : '#fbcfe8';
      const emberColors = ['#fb923c', '#f59e0b', '#f43f5e', '#fde68a'];
      const flamePal = activeMode === 'arcane_flames' ? getFlamePaletteSpec() : null;
      const stormRainCol = themeColors.isLight
        ? '#64748b'
        : (stormFlashVal > 0.25 ? '#e0e7ff' : '#cbd5e1');
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += dt * 1.6;
        if (activeMode === 'stardust') {
          p.x += (p.vx + Math.sin(p.phase) * 6) * dt; p.y += p.vy * dt;
          if (p.y < -8) p.y = canvasH + 8;
          if (p.x < -8) p.x = canvasW + 8; else if (p.x > canvasW + 8) p.x = -8;
          ctx.globalAlpha = p.alpha * (0.55 + 0.45 * Math.sin(p.phase * 1.4));
          ctx.fillStyle = p.tint ? c2 : c1;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        } else if (activeMode === 'spirit_qi') {
          const sway = Math.sin(p.phase * 1.1);
          p.x += (p.vx + sway * 14) * dt; p.y += p.vy * dt;
          if (p.y < -36) seedParticle(p, 'spirit_qi', false);
          if (p.x < -12) p.x = canvasW + 12; else if (p.x > canvasW + 12) p.x = -12;
          const col = p.tint ? c2 : c1;
          ctx.globalAlpha = p.alpha * 0.42; ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, p.r * 0.68);
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - sway * 4, p.y + p.len); ctx.stroke();
          ctx.globalAlpha = p.alpha * 0.92; ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        } else if (activeMode === 'fireflies') {
          p.x += (p.vx + Math.sin(p.phase * 0.9) * 12) * dt;
          p.y += (p.vy + Math.cos(p.phase * 0.7) * 10) * dt;
          if (p.x < -16) p.x = canvasW + 16; else if (p.x > canvasW + 16) p.x = -16;
          if (p.y < -16) p.y = canvasH + 16; else if (p.y > canvasH + 16) p.y = -16;
          const pulse = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(p.phase * 1.5));
          ctx.globalAlpha = p.alpha * pulse * 0.24; ctx.fillStyle = p.tint ? c2 : c1;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.4, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = p.alpha * pulse; ctx.fillStyle = '#fef9c3';
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        } else if (activeMode === 'embers') {
          const driftX = p.vx + Math.sin(p.phase * 1.45) * (p.sway || 14);
          p.x += driftX * dt; p.y += p.vy * dt;
          if (p.y < -16) seedParticle(p, 'embers', false, i, particles.length);
          if (p.x < -12) p.x = canvasW + 12; else if (p.x > canvasW + 12) p.x = -12;
          const nx = p.x / (canvasW || 1280);
          const centerDist = Math.abs(nx - 0.5) / 0.26;
          const zoneMul = centerDist >= 1 ? 1 : (0.38 + 0.62 * centerDist * centerDist);
          const rEff = p.r * (0.74 + 0.26 * Math.min(1, centerDist));
          const topFade = Math.min(1, Math.max(0, p.y / (canvasH * 0.22)));
          const botFade = Math.min(1, Math.max(0, (canvasH - p.y) / 60));
          const flicker = 0.58 + 0.42 * Math.sin(p.phase * 2.8);
          const a = p.alpha * zoneMul * topFade * botFade * flicker;
          if (a <= 0.02) continue;

          ctx.globalAlpha = a * 0.20;
          ctx.fillStyle = p.emberIdx % 2 === 0 ? '#ea580c' : '#e11d48';
          ctx.beginPath(); ctx.arc(p.x, p.y, rEff * 3.1, 0, Math.PI * 2); ctx.fill();

          ctx.globalAlpha = a * 0.48;
          ctx.strokeStyle = emberColors[p.emberIdx % emberColors.length];
          ctx.lineWidth = Math.max(1, rEff * 0.85);
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - driftX * 0.14, p.y - p.vy * 0.14); ctx.stroke();

          ctx.globalAlpha = a * 0.92;
          ctx.fillStyle = emberColors[p.emberIdx % emberColors.length];
          ctx.beginPath(); ctx.arc(p.x, p.y, rEff, 0, Math.PI * 2); ctx.fill();

          ctx.globalAlpha = a * 0.85;
          ctx.fillStyle = '#fef3c7';
          ctx.beginPath(); ctx.arc(p.x, p.y, rEff * 0.48, 0, Math.PI * 2); ctx.fill();
        } else if (activeMode === 'meteors') {
          if (p.isMeteor) {
            if (p.wait > 0) { p.wait -= dt; continue; }
            p.x += p.vx * dt; p.y += p.vy * dt;
            if (p.y > canvasH * 0.92 || p.x < -140) { seedParticle(p, 'meteors', false, i, particles.length); continue; }
            const tx = p.x - p.dx * p.len;
            const ty = p.y - p.dy * p.len;
            const accentCol = p.tint ? c2 : c1;
            const outerGrad = ctx.createLinearGradient(p.x, p.y, tx, ty);
            outerGrad.addColorStop(0, accentCol);
            outerGrad.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.globalAlpha = p.alpha * 0.32; ctx.strokeStyle = outerGrad; ctx.lineWidth = p.r * 2.6;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(tx, ty); ctx.stroke();

            const innerGrad = ctx.createLinearGradient(p.x, p.y, tx, ty);
            innerGrad.addColorStop(0, '#ffffff');
            innerGrad.addColorStop(0.35, accentCol);
            innerGrad.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.globalAlpha = p.alpha; ctx.strokeStyle = innerGrad; ctx.lineWidth = p.r * 1.15;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(tx, ty); ctx.stroke();

            ctx.globalAlpha = p.alpha * 0.34; ctx.fillStyle = accentCol;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.0, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = p.alpha; ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.2, 0, Math.PI * 2); ctx.fill();
          } else {
            const starA = p.alpha * (0.35 + 0.65 * Math.abs(Math.sin(p.phase * 0.9)));
            ctx.globalAlpha = starA;
            ctx.fillStyle = p.tint ? c2 : '#e2e8f0';
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
            if (p.r > 1.9) {
              ctx.globalAlpha = starA * 0.65; ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.moveTo(p.x - p.r * 2.1, p.y); ctx.lineTo(p.x + p.r * 2.1, p.y);
              ctx.moveTo(p.x, p.y - p.r * 2.1); ctx.lineTo(p.x, p.y + p.r * 2.1);
              ctx.stroke();
            }
          }
        } else if (activeMode === 'sakura') {
          p.x += (p.vx + Math.sin(p.phase) * 16) * dt; p.y += p.vy * dt; p.rot += p.vrot * dt;
          if (p.y > canvasH + 14 || p.x > canvasW + 18) { seedParticle(p, 'sakura', false); p.x = Math.random() * canvasW - 40; }
          const cos = Math.cos(p.rot);
          const sin = Math.sin(p.rot);
          const sy = 0.55 + 0.45 * Math.abs(Math.cos(p.phase));
          ctx.setTransform(cos * canvasDpr, sin * canvasDpr, -sin * sy * canvasDpr, cos * sy * canvasDpr, p.x * canvasDpr, p.y * canvasDpr);
          ctx.globalAlpha = p.alpha; ctx.fillStyle = p.tint ? '#f9a8d4' : sakuraA;
          ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
          ctx.setTransform(canvasDpr, 0, 0, canvasDpr, 0, 0);
        } else if (activeMode === 'snow') {
          p.x += (p.vx + Math.sin(p.phase) * 18) * dt; p.y += p.vy * dt;
          if (p.y > canvasH + 10) seedParticle(p, 'snow', false);
          if (p.x < -10) p.x = canvasW + 10; else if (p.x > canvasW + 10) p.x = -10;
          ctx.globalAlpha = p.alpha; ctx.fillStyle = snowColor;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        } else if (activeMode === 'aurora') {
          renderAurora(ctx, dt);
        } else if (activeMode === 'clouds') {
          const bmps = ensureCloudBitmaps();
          p.x += p.vx * dt;
          p.y = p.baseY + Math.sin(p.phase * 0.36) * p.ampY;
          if (p.x > canvasW + 56) seedParticle(p, 'clouds', false, i, particles.length);
          const fadeIn = Math.min(1, Math.max(0, (p.x + p.w) / (p.w * 0.90)));
          const fadeOut = Math.min(1, Math.max(0, (canvasW + 56 - p.x) / (p.w * 0.90)));
          const a = p.alpha * fadeIn * fadeOut;
          if (a > 0.01) {
            const bmp = bmps[p.variant % bmps.length];
            if (bmp) {
              ctx.globalAlpha = a;
              if (p.flipX) {
                ctx.setTransform(-canvasDpr, 0, 0, canvasDpr, (p.x + p.w) * canvasDpr, p.y * canvasDpr);
                ctx.drawImage(bmp, 0, 0, p.w, p.h);
                ctx.setTransform(canvasDpr, 0, 0, canvasDpr, 0, 0);
              } else {
                ctx.drawImage(bmp, p.x, p.y, p.w, p.h);
              }
            }
          }
        } else if (activeMode === 'mist') {
          if (p.isMote) {
            p.x += (p.vx + Math.sin(p.phase * 0.9) * p.sway) * dt;
            p.y += p.vy * dt;
            if (p.y < -12) seedParticle(p, 'mist', false, i, particles.length);
            if (p.x < -12) p.x = canvasW + 12; else if (p.x > canvasW + 12) p.x = -12;
            const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(p.phase * 1.4));
            const topFade = Math.min(1, Math.max(0, p.y / (canvasH * 0.24)));
            const a = p.alpha * pulse * topFade;
            if (a > 0.02) {
              const col = p.moteCol === 0 ? '#99f6e4' : (p.moteCol === 1 ? '#fde68a' : '#bae6fd');
              ctx.globalAlpha = a * 0.28;
              ctx.fillStyle = col;
              ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.1, 0, Math.PI * 2); ctx.fill();
              ctx.globalAlpha = a * 0.92;
              ctx.fillStyle = '#f8fafc';
              ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2); ctx.fill();
            }
          } else {
            const bmps = ensureXianxiaMistBitmaps();
            p.x += p.vx * dt;
            p.y = p.baseY + Math.sin(p.phase * 0.42) * p.ampY;
            if ((p.dir > 0 && p.x > canvasW + 80) || (p.dir < 0 && p.x + p.w < -80)) {
              seedParticle(p, 'mist', false, i, particles.length);
            }
            const edgeFadeL = Math.min(1, Math.max(0, (p.x + p.w + 40) / (p.w * 0.85)));
            const edgeFadeR = Math.min(1, Math.max(0, (canvasW + 80 - p.x) / (p.w * 0.85)));
            const cxNorm = (p.x + p.w * 0.5) / (canvasW || 1280);
            const centerDist = Math.abs(cxNorm - 0.52) / 0.28;
            const readMul = centerDist >= 1 ? 1 : (0.56 + 0.44 * centerDist * centerDist);
            const breath = 0.84 + 0.16 * Math.sin(p.phase * 0.34);
            const a = p.alpha * edgeFadeL * edgeFadeR * readMul * breath;
            if (a > 0.01) {
              const bmp = bmps[p.variant % bmps.length];
              if (bmp) {
                const prevComp = ctx.globalCompositeOperation;
                if (!themeColors.isLight) ctx.globalCompositeOperation = 'screen';
                ctx.globalAlpha = a;
                const sx = p.flipX ? -canvasDpr : canvasDpr;
                const sy = p.flipY ? -canvasDpr : canvasDpr;
                const tx = (p.flipX ? (p.x + p.w) : p.x) * canvasDpr;
                const ty = (p.flipY ? (p.y + p.h) : p.y) * canvasDpr;
                ctx.setTransform(sx, 0, 0, sy, tx, ty);
                ctx.drawImage(bmp, 0, 0, p.w, p.h);
                ctx.setTransform(canvasDpr, 0, 0, canvasDpr, 0, 0);
                ctx.globalCompositeOperation = prevComp;
              }
            }
          }
        } else if (activeMode === 'spirit_butterflies') {
          if (p.isMote) {
            p.x += (p.vx + Math.sin(p.phase * 0.85) * p.sway) * dt;
            p.y += p.vy * dt;
            if (p.y < -12) seedParticle(p, 'spirit_butterflies', false, i, particles.length);
            if (p.x < -12) p.x = canvasW + 12; else if (p.x > canvasW + 12) p.x = -12;
            const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(p.phase * 1.5));
            const a = p.alpha * pulse;
            if (a > 0.02) {
              const col = p.moteCol === 0 ? '#5eead4' : (p.moteCol === 1 ? '#fde68a' : (p.moteCol === 2 ? '#7dd3fc' : '#d8b4fe'));
              ctx.globalAlpha = a * 0.28;
              ctx.fillStyle = col;
              ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.0, 0, Math.PI * 2); ctx.fill();
              ctx.globalAlpha = a * 0.92;
              ctx.fillStyle = '#ffffff';
              ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.78, 0, Math.PI * 2); ctx.fill();
            }
          } else {
            const sprList = ensureButterflySprites();
            p.wingPhase += p.wingSpeed * dt;
            const flapRaw = 0.5 + 0.5 * Math.sin(p.wingPhase);
            const flap = 0.16 + 0.84 * Math.pow(flapRaw, 1.35);
            // Gentle curved meandering trajectory
            p.heading += Math.sin(p.phase * p.turnFreq) * p.turnAmp * dt;
            // Soft vertical buoyancy bob synchronized with wingbeat
            const lift = -Math.cos(p.wingPhase) * 8;
            p.x += Math.cos(p.heading) * p.speed * dt;
            p.y += (Math.sin(p.heading) * p.speed + lift) * dt;
            // Gentle vertical bounds steering so butterflies linger gracefully on screen
            if (p.y < canvasH * 0.08) p.heading += 0.9 * dt * (Math.cos(p.heading) >= 0 ? 1 : -1);
            else if (p.y > canvasH * 0.86) p.heading -= 0.9 * dt * (Math.cos(p.heading) >= 0 ? 1 : -1);
            if (p.x < -72 || p.x > canvasW + 72 || p.y < -72 || p.y > canvasH + 72) {
              seedParticle(p, 'spirit_butterflies', false, i, particles.length);
              continue;
            }
            // Update ring-buffer fairy-dust trail
            p.trailTimer += dt;
            if (p.trailTimer >= 0.075 && p.trail) {
              p.trailTimer = 0;
              for (let ti = p.trail.length - 1; ti > 0; ti--) {
                p.trail[ti].x = p.trail[ti - 1].x;
                p.trail[ti].y = p.trail[ti - 1].y;
                p.trail[ti].a = p.trail[ti - 1].a * 0.76;
              }
              p.trail[0].x = p.x;
              p.trail[0].y = p.y;
              p.trail[0].a = 0.65;
            }
            const spr = sprList[p.palette % sprList.length];
            const nx = p.x / (canvasW || 1280);
            const centerDist = Math.abs(nx - 0.52) / 0.26;
            const readMul = centerDist >= 1 ? 1 : (0.66 + 0.34 * centerDist * centerDist);
            const edgeFade = Math.min(1, Math.max(0, Math.min(p.x + 36, canvasW + 36 - p.x) / 68));
            const a = p.alpha * readMul * edgeFade;
            if (a > 0.02 && spr) {
              const prevComp = ctx.globalCompositeOperation;
              if (!themeColors.isLight) ctx.globalCompositeOperation = 'screen';
              // Draw fading fairy-dust trail behind wings
              if (p.trail) {
                for (let ti = 0; ti < p.trail.length; ti++) {
                  const pt = p.trail[ti];
                  if (pt.a <= 0.04) continue;
                  pt.a *= (1 - dt * 1.4);
                  const trA = pt.a * a * 0.65;
                  const trR = (2.1 - ti * 0.30) * p.size;
                  ctx.globalAlpha = trA * 0.40;
                  ctx.fillStyle = spr.glow;
                  ctx.beginPath(); ctx.arc(pt.x, pt.y, trR * 2.4, 0, Math.PI * 2); ctx.fill();
                  ctx.globalAlpha = trA;
                  ctx.fillStyle = '#ffffff';
                  ctx.beginPath(); ctx.arc(pt.x, pt.y, Math.max(0.6, trR * 0.65), 0, Math.PI * 2); ctx.fill();
                }
              }
              // Soft ethereal halo behind butterfly
              ctx.globalAlpha = a * 0.26;
              ctx.fillStyle = spr.glow;
              ctx.beginPath(); ctx.arc(p.x, p.y, 18 * p.size, 0, Math.PI * 2); ctx.fill();
              // Draw 3D-flapping translucent paired wings aligned along flight direction
              const drawRot = p.heading + Math.PI * 0.5;
              const hw = 26 * p.size;
              const hh = 32 * p.size;
              ctx.save();
              ctx.translate(p.x, p.y);
              ctx.rotate(drawRot);
              ctx.globalAlpha = a;
              // Right wing
              ctx.save();
              ctx.scale(flap, 1);
              ctx.drawImage(spr.canvas, -1 * p.size, -hh * 0.5, hw, hh);
              ctx.restore();
              // Left wing (mirrored)
              ctx.save();
              ctx.scale(-flap, 1);
              ctx.drawImage(spr.canvas, -1 * p.size, -hh * 0.5, hw, hh);
              ctx.restore();
              // Tiny luminous butterfly core body
              ctx.globalAlpha = a * 0.95;
              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.ellipse(0, 0, 1.3 * p.size, 5.2 * p.size, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
              ctx.globalCompositeOperation = prevComp;
            }
          }
        } else if (activeMode === 'storm_rain') {
          p.vx = stormWind * p.vy;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y >= p.hitY) {
            if (p.x >= 4 && p.x <= canvasW - 4 && p.layer >= 1) {
              spawnStormSplash(p.x, p.hitY, p.layer);
            }
            seedParticle(p, 'storm_rain', false, i, particles.length);
            continue;
          }
          const wrapPad = Math.max(220, canvasW * 0.22);
          if (p.x < -wrapPad) p.x = canvasW + wrapPad;
          else if (p.x > canvasW + wrapPad) p.x = -wrapPad;
          if (p.x < -32 || p.x > canvasW + 32) continue;
          const nx = p.x / (canvasW || 1280);
          const centerDist = Math.abs(nx - 0.52) / 0.26;
          const readMul = centerDist >= 1 ? 1 : (0.50 + 0.50 * centerDist * centerDist);
          const a = p.alpha * readMul * (1 + stormFlashVal * 0.45);
          const tailX = p.x - p.vx * (p.len / p.vy);
          const tailY = p.y - p.len;
          ctx.globalAlpha = Math.min(0.86, a * 0.78);
          ctx.strokeStyle = stormRainCol;
          ctx.lineWidth = p.w;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
          // Glistening leading droplet head on near-layer drops
          if (p.layer === 2) {
            ctx.globalAlpha = Math.min(0.92, a * 1.15);
            ctx.fillStyle = themeColors.isLight ? '#475569' : '#f0f9ff';
            ctx.beginPath();
            ctx.arc(p.x, p.y, 1.05, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (activeMode === 'arcane_flames') {
          if (p.isHeatWave) {
            // Realistic billowing fire-smoke: born compact above flames, expands ~2.6x & slowly rolls as it rises & dissolves
            p.x += (p.vx + Math.sin(p.phase * 1.05) * p.sway) * dt;
            p.y += p.vy * (0.85 + 0.28 * flameHeatPower) * dt;
            p.rot += p.vrot * dt;
            const yNorm = Math.max(0, Math.min(1, p.y / (canvasH || 800))); // 1 = bottom fire, 0 = top sky
            const rise = 1 - yNorm;
            const sz = p.baseSize * (0.62 + rise * 1.55);
            if (p.y + sz * 0.65 < -30) {
              seedParticle(p, 'arcane_flames', false, i, particles.length);
              continue;
            }
            if (p.x < -sz) p.x = canvasW + sz * 0.5;
            else if (p.x > canvasW + sz) p.x = -sz * 0.5;
            // Smooth birth right above flames + longer gradual dissipation near upper sky
            const birthFade = smoothstep(1.0, 0.86, yNorm);
            const dissolveFade = smoothstep(0.01, 0.44, yNorm);
            const nx = p.x / (canvasW || 1280);
            const centerDist = Math.abs(nx - 0.52) / 0.28;
            const readMul = centerDist >= 1 ? 1 : (0.50 + 0.50 * centerDist * centerDist);
            const a = p.alpha * birthFade * dissolveFade * readMul * (0.84 + 0.26 * flameHeatPower);
            const bmp = heatWaveSprites[p.variant % heatWaveSprites.length];
            if (a > 0.01 && bmp) {
              const cos = Math.cos(p.rot);
              const sin = Math.sin(p.rot);
              const fx = p.flipX ? -1 : 1;
              const sw = sz * (p.scaleX || 1);
              const sh = sz * (p.scaleY || 1);
              ctx.globalAlpha = a;
              // Fast direct transform (no save/restore, native source-over for true volumetric smoke depth!)
              ctx.setTransform(cos * fx * canvasDpr, sin * fx * canvasDpr, -sin * canvasDpr, cos * canvasDpr, p.x * canvasDpr, p.y * canvasDpr);
              ctx.drawImage(bmp, -sw * 0.5, -sh * 0.5, sw, sh);
              ctx.setTransform(canvasDpr, 0, 0, canvasDpr, 0, 0);
            }
          } else {
            // Buoyant embers & ash swirling upward on thermal updrafts
            const driftX = p.vx + Math.sin(p.phase * 1.75) * p.sway;
            p.x += driftX * dt;
            p.y += p.vy * (0.82 + 0.36 * flameHeatPower) * dt;
            if (p.y < -18) seedParticle(p, 'arcane_flames', false, i, particles.length);
            if (p.x < -16) p.x = canvasW + 16; else if (p.x > canvasW + 16) p.x = -16;
            const nx = p.x / (canvasW || 1280);
            const centerDist = Math.abs(nx - 0.52) / 0.26;
            const zoneMul = centerDist >= 1 ? 1 : (0.48 + 0.52 * centerDist * centerDist);
            const topFade = Math.min(1, Math.max(0, p.y / (canvasH * 0.20)));
            const flicker = 0.56 + 0.44 * Math.sin(p.phase * 3.2);
            const a = p.alpha * zoneMul * topFade * flicker;
            if (a > 0.02 && flamePal) {
              if (p.isAsh) {
                ctx.globalAlpha = a * 0.42;
                ctx.fillStyle = flamePal.embers[2];
                ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 1.35, p.r * 0.65, p.phase * 0.9, 0, Math.PI * 2); ctx.fill();
              } else {
                const col = flamePal.embers[p.cIdx % flamePal.embers.length];
                ctx.globalAlpha = a * 0.22;
                ctx.fillStyle = col;
                ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.1, 0, Math.PI * 2); ctx.fill();
                ctx.globalAlpha = a * 0.52;
                ctx.strokeStyle = col;
                ctx.lineWidth = Math.max(0.9, p.r * 0.78);
                ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - driftX * 0.11, p.y - p.vy * 0.11); ctx.stroke();
                ctx.globalAlpha = a * 0.95;
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.68, 0, Math.PI * 2); ctx.fill();
              }
            }
          }
        } else if (activeMode === 'cyber_rain') {
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.y > canvasH + 24 || p.x < -20) { seedParticle(p, 'cyber_rain', false); p.x = Math.random() * (canvasW + 80); }
          ctx.globalAlpha = p.alpha; ctx.strokeStyle = p.tint ? c1 : c2; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.vx * 0.04, p.y + p.r); ctx.stroke();
        }
      }
      if (activeMode === 'storm_rain') renderStormSplashes(ctx, dt);
    }

    if (activeRingCount > 0) {
      let aliveRings = 0;
      for (let i = 0; i < MAX_RINGS; i++) {
        const rg = ringPool[i];
        if (!rg.active) continue;
        rg.life += dt;
        if (rg.life >= rg.maxLife) { rg.active = false; continue; }
        aliveRings++;
        const t = rg.life / rg.maxLife;
        const ease = 1 - Math.pow(1 - t, 3);
        const radius = rg.startR + (rg.maxR - rg.startR) * ease;
        const alpha = (1 - t) * 0.82;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = rg.color;
        ctx.lineWidth = Math.max(0.8, 2.2 * (1 - t * 0.6));
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, radius, 0, Math.PI * 2);
        ctx.stroke();
        if (rg.dual && radius > 10) {
          ctx.globalAlpha = alpha * 0.55;
          ctx.strokeStyle = rg.color2;
          ctx.lineWidth = Math.max(0.6, 1.4 * (1 - t * 0.5));
          ctx.beginPath();
          ctx.arc(rg.x, rg.y, radius * 0.64, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      activeRingCount = aliveRings;
    }

    if (activeSparkCount > 0) {
      let alive = 0;
      for (let i = 0; i < MAX_SPARKS; i++) {
        const sp = sparkPool[i];
        if (!sp.active) continue;
        sp.life += dt;
        if (sp.life >= sp.maxLife) { sp.active = false; continue; }
        alive++;
        sp.phase += dt * 4.2;
        sp.rot += sp.vrot * dt;
        const swayX = sp.sway ? Math.sin(sp.phase) * sp.sway : 0;
        sp.x += (sp.vx + swayX) * dt;
        sp.y += sp.vy * dt;
        sp.vy += sp.gravity * dt;
        const frac = 1 - sp.life / sp.maxLife;

        if (sp.kind === 'magic_stars') {
          const starR = sp.size * (0.45 + 0.65 * Math.sin(Math.min(1, sp.life / sp.maxLife * 3) * Math.PI * 0.5)) * (0.55 + 0.45 * frac);
          ctx.globalAlpha = frac * 0.28;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, starR * 1.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = frac * 0.94;
          ctx.fillStyle = sp.color;
          drawFourPointStar(ctx, sp.x, sp.y, starR, sp.rot);
          ctx.globalAlpha = frac * 0.95;
          ctx.fillStyle = '#ffffff';
          drawFourPointStar(ctx, sp.x, sp.y, starR * 0.46, sp.rot);
        } else if (sp.kind === 'runes') {
          ctx.save();
          ctx.translate(sp.x, sp.y);
          ctx.rotate(sp.rot * 0.35);
          ctx.font = `600 ${Math.round(sp.size)}px system-ui, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.globalAlpha = frac * 0.32;
          ctx.fillStyle = sp.color;
          ctx.fillText(sp.glyph || '✦', 0, 0);
          ctx.globalAlpha = frac * 0.92;
          ctx.fillStyle = '#ffffff';
          ctx.fillText(sp.glyph || '✦', 0, 0);
          ctx.restore();
        } else if (sp.kind === 'embers') {
          const rEff = sp.size * (0.45 + 0.55 * frac);
          const flicker = 0.68 + 0.32 * Math.sin(sp.phase * 2.4);
          ctx.globalAlpha = frac * flicker * 0.25;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, rEff * 2.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = frac * flicker * 0.92;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, rEff, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = frac * 0.9;
          ctx.fillStyle = sp.color2;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, rEff * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else if (sp.kind === 'sakura_petals') {
          ctx.save();
          ctx.translate(sp.x, sp.y);
          ctx.rotate(sp.rot);
          ctx.scale(1, 0.56 + 0.44 * Math.abs(Math.cos(sp.phase * 0.8)));
          ctx.globalAlpha = frac * 0.9;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, sp.size, sp.size * 0.56, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          const rEff = sp.size * (0.4 + 0.6 * frac);
          ctx.globalAlpha = frac * 0.26;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, rEff * 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = frac * 0.48;
          ctx.strokeStyle = sp.color;
          ctx.lineWidth = Math.max(1, rEff * 0.85);
          ctx.beginPath();
          ctx.moveTo(sp.x, sp.y);
          ctx.lineTo(sp.x - sp.vx * 0.045, sp.y - sp.vy * 0.045);
          ctx.stroke();
          ctx.globalAlpha = frac * 0.95;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, rEff * 0.72, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      activeSparkCount = alive;
    }

    ctx.globalAlpha = 1;
    if (hasParticles || activeSparkCount > 0 || activeRingCount > 0) rafId = requestAnimationFrame(stepFrame);
  }

  function ensureRafRunning() {
    if (rafId || isEffectivelyPaused()) return;
    const needsLoop = (CANVAS_MODES.has(activeMode) && particles.length > 0) || activeSparkCount > 0 || activeRingCount > 0;
    if (!needsLoop || !document.getElementById(CANVAS_ID)) return;
    lastTs = 0;
    rafId = requestAnimationFrame(stepFrame);
  }

  function stopRaf() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    lastTs = 0;
  }

  function updatePauseButton() {
    const needsCtrl = activeMode !== 'off' || Boolean(activeVideoName);
    let btn = document.getElementById(PAUSE_BTN_ID);
    if (!needsCtrl) { if (btn) btn.remove(); return; }
    if (!btn && document.body) {
      btn = document.createElement('button');
      btn.id = PAUSE_BTN_ID;
      btn.type = 'button';
      btn.addEventListener('click', () => setPaused(!userPaused), ac ? { signal: ac.signal } : undefined);
      document.body.appendChild(btn);
    }
    if (!btn) return;
    const label = userPaused
      ? tr('fx.resumeMotion', 'Resume motion')
      : tr('fx.pauseMotion', 'Pause motion');
    btn.setAttribute('aria-label', label);
    btn.title = label;
    btn.removeAttribute('aria-pressed');
    btn.textContent = userPaused ? `▶ ${label}` : `❚❚ ${label}`;
  }

  function stopVideoWatchdog() {
    if (videoWatchTimer) { clearInterval(videoWatchTimer); videoWatchTimer = 0; }
    lastVideoTime = -1;
    videoStallTicks = 0;
    videoRecoveryLevel = 0;
  }

  function syncVideoDimOverlay(shell, video, opacityStr) {
    lastVideoDimOpacity = opacityStr;
    let dimEl = document.getElementById(VIDEO_DIM_ID);
    if (!shell || !video) {
      if (dimEl) dimEl.remove();
      return;
    }
    if (!dimEl || dimEl.tagName !== 'SPAN') {
      if (dimEl) dimEl.remove();
      dimEl = document.createElement('span');
      dimEl.id = VIDEO_DIM_ID;
      dimEl.setAttribute('aria-hidden', 'true');
    }
    if (dimEl.parentNode !== shell || dimEl.previousSibling !== video) {
      shell.insertBefore(dimEl, video.nextSibling);
    }
    dimEl.style.opacity = opacityStr;
  }

  function createVideoNode(shell, url) {
    const video = document.createElement('video');
    video.id = VIDEO_ID;
    video.muted = true;
    video.loop = true;
    video.autoplay = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.setAttribute('playsinline', '');
    video.setAttribute('muted', '');
    video.setAttribute('autoplay', '');
    const sigOpt = ac ? { signal: ac.signal } : undefined;
    video.addEventListener('error', () => {
      activeVideoName = ''; activeVideoUrl = ''; lastVideoDimOpacity = '0';
      stopVideoWatchdog();
      if (video && video.parentNode) video.remove();
      const dimEl = document.getElementById(VIDEO_DIM_ID);
      if (dimEl) dimEl.remove();
      updatePauseButton();
    }, sigOpt);
    video.addEventListener('playing', () => {
      videoStallTicks = 0;
      videoRecoveryLevel = 0;
    }, sigOpt);
    video.addEventListener('ended', () => {
      if (!isEffectivelyPaused()) {
        try { video.currentTime = 0; video.play().catch(() => {}); } catch (e) {}
      }
    }, sigOpt);
    if (shell) shell.insertBefore(video, shell.firstChild);
    video.src = url;
    video.load();
    return video;
  }

  function recoverStalledVideo(video) {
    if (!video || !video.isConnected || isEffectivelyPaused() || !activeVideoUrl) return;
    const level = videoRecoveryLevel;
    videoRecoveryLevel = (level + 1) % 3;
    try {
      if (level === 0) {
        const dur = Number.isFinite(video.duration) ? video.duration : 0;
        const cur = Number.isFinite(video.currentTime) ? video.currentTime : 0;
        const nextT = dur > 0.2 ? ((cur + 0.05 >= dur - 0.05) ? 0.02 : cur + 0.05) : 0;
        video.pause();
        video.currentTime = nextT;
        video.play().catch(() => {});
      } else if (level === 1) {
        const resumeT = Number.isFinite(video.currentTime) ? video.currentTime : 0;
        video.load();
        if (resumeT > 0.05) {
          video.addEventListener('loadeddata', () => {
            if (!video.isConnected || isEffectivelyPaused()) return;
            try { video.currentTime = resumeT; } catch (e) {}
            video.play().catch(() => {});
          }, { once: true });
        }
        video.play().catch(() => {});
      } else {
        const host = (activeShell && activeShell.isConnected) ? activeShell : document.querySelector('.agy-shell');
        video.remove();
        if (host) {
          const fresh = createVideoNode(host, activeVideoUrl);
          syncVideoDimOverlay(host, fresh, lastVideoDimOpacity);
          applyHoleToElements();
          fresh.play().catch(() => {});
        }
      }
    } catch (e) {}
  }

  function startVideoWatchdog() {
    if (videoWatchTimer || isEffectivelyPaused() || !activeVideoUrl) return;
    lastVideoTime = -1;
    videoStallTicks = 0;
    videoWatchTimer = setInterval(() => {
      if (isEffectivelyPaused() || !activeVideoUrl) {
        stopVideoWatchdog();
        return;
      }
      const video = document.getElementById(VIDEO_ID);
      if (!video) {
        const host = (activeShell && activeShell.isConnected) ? activeShell : document.querySelector('.agy-shell');
        if (host) {
          const fresh = createVideoNode(host, activeVideoUrl);
          syncVideoDimOverlay(host, fresh, lastVideoDimOpacity);
          applyHoleToElements();
          fresh.play().catch(() => {});
        }
        return;
      }
      if (video.ended) {
        try { video.currentTime = 0; video.play().catch(() => {}); } catch (e) {}
        return;
      }
      if (video.paused) {
        try { video.play().catch(() => {}); } catch (e) {}
        videoStallTicks++;
        if (videoStallTicks >= 2) recoverStalledVideo(video);
        return;
      }
      const cur = Number.isFinite(video.currentTime) ? video.currentTime : -1;
      if (lastVideoTime >= 0 && Math.abs(cur - lastVideoTime) < 0.01) {
        videoStallTicks++;
        recoverStalledVideo(video);
      } else {
        videoStallTicks = 0;
        videoRecoveryLevel = 0;
      }
      lastVideoTime = cur;
    }, 2000);
  }

  function syncPlaybackState() {
    const paused = isEffectivelyPaused();
    if (paused) stopRaf(); else ensureRafRunning();
    const shell = (activeShell && activeShell.isConnected) ? activeShell : document.querySelector('.agy-shell');
    if (shell) {
      if (paused) shell.dataset.agyMotionPaused = '1'; else delete shell.dataset.agyMotionPaused;
    }
    const aurora = document.getElementById(AURORA_ID);
    if (aurora) {
      if (paused) aurora.dataset.agyPaused = '1'; else delete aurora.dataset.agyPaused;
    }
    const mist = document.getElementById(MIST_ID);
    if (mist) {
      if (paused) mist.dataset.agyPaused = '1'; else delete mist.dataset.agyPaused;
    }
    const auraOverlay = document.getElementById('agy-aura-overlay');
    if (auraOverlay) {
      auraOverlay.dataset.paused = paused ? '1' : '0';
    }
    const video = document.getElementById(VIDEO_ID);
    if (paused) {
      stopVideoWatchdog();
      if (video) { try { video.pause(); } catch (e) {} }
    } else {
      if (video) { try { video.play().catch(() => {}); } catch (e) {} }
      startVideoWatchdog();
      if (AGY.mod.frames && typeof AGY.mod.frames.resumeAiWalkers === 'function') {
        try { AGY.mod.frames.resumeAiWalkers(); } catch (e) {}
      }
    }
    updatePauseButton();
  }

  function ensureListeners() {
    if (ac) return;
    ac = new AbortController();
    const sig = ac.signal;
    document.addEventListener('visibilitychange', syncPlaybackState, { signal: sig });
    window.addEventListener('focus', syncPlaybackState, { signal: sig });
    document.addEventListener('keydown', spawnTypingSparks, { passive: true, signal: sig });
    document.addEventListener('click', onDocumentClick, { passive: true, signal: sig });
    document.addEventListener('pointerdown', onPointerDown, { passive: true, signal: sig });
    try {
      const mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
      if (mq) {
        if (mq.matches) userPaused = true;
        if (mq.addEventListener) {
          mq.addEventListener('change', (e) => { userPaused = Boolean(e.matches); syncPlaybackState(); }, { signal: sig });
        }
      }
    } catch (e) {}
  }

  function mountVideo(st, shell) {
    const api = window.__AGY_MEDIA_API__;
    const wantVideo = Boolean(st.customVideo && api && api.baseUrl && api.token);
    let video = document.getElementById(VIDEO_ID);
    if (!wantVideo) {
      stopVideoWatchdog();
      if (video) video.remove();
      const dimEl = document.getElementById(VIDEO_DIM_ID);
      if (dimEl) dimEl.remove();
      activeVideoName = ''; activeVideoUrl = ''; lastVideoDimOpacity = '0';
      return;
    }
    const url = `${api.baseUrl}/media/${encodeURIComponent(st.customVideo)}?t=${encodeURIComponent(api.token)}&v=${VIDEO_REV}`;
    const dim = Number.isFinite(Number(st.dimming)) ? Number(st.dimming) : 65;
    const brightness = Math.max(0.24, Math.min(1, 1 - dim / 120));
    const dimOpacity = (1 - brightness).toFixed(2);
    if (!video) {
      activeVideoUrl = url;
      video = createVideoNode(shell, url);
    } else {
      if (video.parentNode !== shell) shell.insertBefore(video, shell.firstChild);
      video.style.removeProperty('filter');
      if (activeVideoUrl !== url) { activeVideoUrl = url; video.src = url; video.load(); }
    }
    syncVideoDimOverlay(shell, video, dimOpacity);
    activeVideoName = st.customVideo;
  }

  function sync(st, theme, shell) {
    const s = st || {};
    const mode = typeof s.ambientFx === 'string' && (CANVAS_MODES.has(s.ambientFx) || s.ambientFx === 'aurora' || s.ambientFx === 'mist') ? s.ambientFx : 'off';
    const wantVideo = Boolean(s.customVideo);
    const wantSparks = Boolean(s.typingSparks);
    const wantSendBurst = s.sendBurst !== undefined ? Boolean(s.sendBurst) : true;
    const wantClickRipple = Boolean(s.clickRipple);
    const wantDonePulse = s.aiDonePulse !== undefined ? Boolean(s.aiDonePulse) : true;
    const wantInteractive = wantSparks || wantSendBurst || wantClickRipple || wantDonePulse;
    if (mode === 'off' && !wantVideo && !wantInteractive) { destroy(); return; }

    const host = shell || document.querySelector('.agy-shell');
    if (!host) return;
    if (activeShell && activeShell !== host && ro) {
      try { ro.disconnect(); } catch (e) {}
      ro = null;
    }
    activeShell = host;

    const t = theme || {};
    themeColors = {
      primary: t.primary || '#fbbf24', secondary: t.secondary || '#38bdf8', isLight: Boolean(t.isLight),
      modalBg: t.modalBg || 'rgba(10, 15, 26, 0.94)', borderColor: t.borderColor || 'rgba(56, 189, 248, 0.34)',
      uiTextColor: t.uiTextColor || t.textColor || '#f1f5f9'
    };

    ensureListeners();
    ensureStyle();

    const density = DENSITY_CAPS[s.ambientDensity] ? s.ambientDensity : 'medium';
    const nextFlamePal = VALID_FLAME_PALETTES.has(s.flamePalette) ? s.flamePalette : 'goblet_blue';
    const modeChanged = mode !== activeMode || density !== activeDensity;
    activeMode = mode; activeDensity = density; activeFlamePalette = nextFlamePal;
    sparksEnabled = wantSparks;
    sparkStyle = VALID_SPARK_STYLES.has(s.typingSparkStyle) ? s.typingSparkStyle : 'magic_stars';
    sendBurstEnabled = wantSendBurst;
    clickRippleEnabled = wantClickRipple;
    aiDonePulseEnabled = wantDonePulse;

    mountVideo(s, host);

    const staleAurora = document.getElementById(AURORA_ID);
    if (staleAurora) staleAurora.remove();

    const staleMist = document.getElementById(MIST_ID);
    if (staleMist) staleMist.remove();
    ensureHeatShimmerFilter(mode === 'arcane_flames');

    const legacyCanvasEl = document.getElementById('agy-fx-canvas');
    if (legacyCanvasEl) legacyCanvasEl.remove();

    const needCanvas = CANVAS_MODES.has(mode) || wantInteractive;
    let canvas = document.getElementById(CANVAS_ID);
    if (needCanvas) {
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = CANVAS_ID; canvas.setAttribute('aria-hidden', 'true');
      }
      canvas.dataset.agyFxMode = mode;
      if (canvas.parentNode !== host) host.appendChild(canvas);
      if (!ro && typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(resizeCanvas); ro.observe(host); }
      resizeCanvas();
      if (!CANVAS_MODES.has(mode)) {
        particles = [];
        if (activeSparkCount <= 0 && activeRingCount <= 0) {
          stopRaf();
          clearCanvas();
        }
      } else if (modeChanged || particles.length === 0) {
        rebuildParticles();
      }
    } else {
      stopRaf(); particles = [];
      if (canvas) canvas.remove();
      cachedCanvas = null; cachedCtx = null;
      if (ro) { try { ro.disconnect(); } catch (e) {} ro = null; }
    }

    applyHoleToElements();
    syncPlaybackState();
  }

  function syncHole(clipPathValue) {
    currentHoleClip = clipPathValue ? String(clipPathValue) : '';
    applyHoleToElements();
  }

  function setPaused(paused) {
    userPaused = Boolean(paused);
    syncPlaybackState();
  }

  function getStatus() {
    return {
      ambientFx: activeMode,
      paused: isEffectivelyPaused(),
      hasCanvas: Boolean(document.getElementById(CANVAS_ID)),
      hasAurora: activeMode === 'aurora' && Boolean(document.getElementById(CANVAS_ID)),
      hasMist: activeMode === 'mist' && Boolean(document.getElementById(CANVAS_ID)),
      hasVideo: Boolean(document.getElementById(VIDEO_ID))
    };
  }

  function destroy() {
    stopVideoWatchdog();
    stopRaf();
    if (ro) { try { ro.disconnect(); } catch (e) {} ro = null; }
    if (ac) { try { ac.abort(); } catch (e) {} ac = null; }
    particles = []; activeSparkCount = 0; activeRingCount = 0;
    cloudBmpKey = ''; cloudBitmaps = [];
    xianxiaMistKey = ''; xianxiaMistBitmaps = [];
    butterflyKey = ''; butterflySprites = [];
    auroraKey = ''; auroraSprites = []; auroraBuf = null; auroraBufCtx = null; auroraTime = 0;
    flameKey = ''; flameSprites = []; heatWaveSprites = []; flameBuf = null; flameBufCtx = null; flameTime = 0; flameSurges = [];
    ensureHeatShimmerFilter(false);
    stormGlassKey = ''; stormGlassSprites = null;
    resetStormState();
    cachedCanvas = null; cachedCtx = null; lastStyleText = '';
    for (let i = 0; i < MAX_SPARKS; i++) sparkPool[i].active = false;
    for (let i = 0; i < MAX_RINGS; i++) ringPool[i].active = false;
    activeMode = 'off'; activeVideoName = ''; activeVideoUrl = ''; lastVideoDimOpacity = '0';
    sparksEnabled = false; sendBurstEnabled = true; clickRippleEnabled = false; aiDonePulseEnabled = true;
    if (activeShell && activeShell.dataset) delete activeShell.dataset.agyMotionPaused;
    activeShell = null;
    const shellEl = document.querySelector('.agy-shell');
    if (shellEl && shellEl.dataset) delete shellEl.dataset.agyMotionPaused;
    for (const id of [CANVAS_ID, 'agy-fx-canvas', AURORA_ID, MIST_ID, VIDEO_ID, VIDEO_DIM_ID, PAUSE_BTN_ID, STYLE_ID]) {
      const el = document.getElementById(id);
      if (el) el.remove();
    }
    if (window.__AGY_FX_DESTROY__ === destroy) {
      window.__AGY_FX_DESTROY__ = null;
    }
  }

  window.__AGY_FX_DESTROY__ = destroy;
  AGY.mod.fx = { sync, syncHole, setPaused, getStatus, triggerDonePulse, triggerSendBurst, triggerPreview, destroy };
})();
