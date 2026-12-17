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
  const VIDEO_REV = '2';
  const PAUSE_BTN_ID = 'agy-fx-pause-btn';

  const CANVAS_MODES = new Set([
    'stardust', 'spirit_qi', 'fireflies', 'embers', 'meteors',
    'sakura', 'snow', 'cyber_rain', 'mist'
  ]);
  const DENSITY_CAPS = { low: 24, medium: 45, high: 72 };
  const MIST_CAPS = { low: 6, medium: 10, high: 15 };
  const MAX_SPARKS = 56;
  const MAX_RINGS = 12;
  const RUNE_GLYPHS = ['✦', '✧', '⋆', 'ᛟ', 'ᚨ', 'ᚱ', '☽', '⊹', '❖'];
  const VALID_SPARK_STYLES = new Set(['sparks', 'magic_stars', 'runes', 'embers', 'sakura_petals']);

  let ac = null, ro = null, rafId = 0, lastTs = 0, activeShell = null;
  let activeMode = 'off', activeDensity = 'medium', activeVideoName = '', activeVideoUrl = '';
  let lastVideoDimOpacity = '0';
  let videoWatchTimer = 0, lastVideoTime = -1, videoStallTicks = 0, videoRecoveryLevel = 0;
  let sparksEnabled = false, sparkStyle = 'magic_stars';
  let sendBurstEnabled = true, clickRippleEnabled = false, aiDonePulseEnabled = true;
  let lastSendBurstTs = 0, lastDonePulseTs = 0;
  let currentHoleClip = '', userPaused = false;
  let canvasW = 0, canvasH = 0, canvasDpr = 1, activeSparkCount = 0, activeRingCount = 0;
  let cachedCanvas = null, cachedCtx = null, lastStyleText = '';
  let mistCloudKey = '', mistCloudBitmaps = [];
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

  const isEffectivelyPaused = () => Boolean(userPaused || document.hidden);

  function tr(key, fallback) {
    if (typeof AGY.t === 'function') {
      const val = AGY.t(key);
      if (val && val !== key) return val;
    }
    return fallback;
  }

  function hexToRgbCss(hex, fallback) {
    const m = String(hex || '').trim().match(/^#([0-9a-fA-F]{6})$/);
    if (!m) return fallback;
    const n = parseInt(m[1], 16);
    return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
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
    const pRgb = hexToRgbCss(themeColors.primary, '251, 191, 36');
    const sRgb = hexToRgbCss(themeColors.secondary, '56, 189, 248');
    const blendMode = themeColors.isLight ? 'normal' : 'screen';
    const opA = themeColors.isLight ? '0.28' : '0.42';
    const opB = themeColors.isLight ? '0.24' : '0.38';
    const opC = themeColors.isLight ? '0.20' : '0.32';
    const nextCss = `
      #${VIDEO_ID} { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; z-index:0; pointer-events:none; clip-path:var(--agy-hole-clip, none); }
      #${VIDEO_DIM_ID} { position:absolute !important; inset:0; z-index:0 !important; background:#000 !important; pointer-events:none; clip-path:var(--agy-hole-clip, none); }
      #${AURORA_ID} { position:absolute !important; inset:0; z-index:14 !important; pointer-events:none; overflow:hidden; contain:strict; mix-blend-mode:${blendMode}; clip-path:var(--agy-hole-clip, none); }
      #${AURORA_ID} .agy-aurora-band { position:absolute; pointer-events:none; will-change:transform, opacity; }
      #${AURORA_ID} .agy-aurora-a { top:-14%; left:-18%; width:136%; height:56%; opacity:${opA}; background:radial-gradient(ellipse 48% 58% at 28% 42%, rgba(52, 211, 153, 0.56) 0%, rgba(${sRgb}, 0.34) 38%, rgba(${pRgb}, 0.12) 64%, transparent 78%), linear-gradient(108deg, transparent 10%, rgba(45, 212, 191, 0.28) 34%, rgba(${sRgb}, 0.24) 56%, transparent 82%); }
      #${AURORA_ID} .agy-aurora-b { top:-6%; left:-14%; width:132%; height:52%; opacity:${opB}; background:radial-gradient(ellipse 52% 54% at 72% 46%, rgba(${pRgb}, 0.50) 0%, rgba(167, 139, 250, 0.30) 40%, rgba(${sRgb}, 0.14) 64%, transparent 78%), linear-gradient(76deg, transparent 14%, rgba(192, 132, 252, 0.24) 48%, rgba(52, 211, 153, 0.18) 72%, transparent 90%); }
      #${AURORA_ID} .agy-aurora-c { top:6%; left:-12%; width:126%; height:44%; opacity:${opC}; background:radial-gradient(ellipse 46% 52% at 50% 42%, rgba(${sRgb}, 0.38) 0%, rgba(110, 231, 183, 0.24) 42%, transparent 74%); }
      #${AURORA_ID}[data-agy-paused="1"] .agy-aurora-band { animation-play-state:paused !important; }
      @media (prefers-reduced-motion: no-preference) {
        #${AURORA_ID} .agy-aurora-a { animation:agyAuroraDriftA 18s ease-in-out infinite alternate; }
        #${AURORA_ID} .agy-aurora-b { animation:agyAuroraDriftB 23s ease-in-out infinite alternate; }
        #${AURORA_ID} .agy-aurora-c { animation:agyAuroraDriftC 15s ease-in-out infinite alternate; }
      }
      @keyframes agyAuroraDriftA { 0%{transform:translate3d(-6%,-3%,0) skewX(-6deg) scale(1, 0.96);opacity:${opA};} 100%{transform:translate3d(7%,4%,0) skewX(5deg) scale(1.08, 1.06);opacity:0.54;} }
      @keyframes agyAuroraDriftB { 0%{transform:translate3d(6%,2%,0) skewX(6deg) scale(1.05, 0.95);opacity:0.28;} 100%{transform:translate3d(-7%,-4%,0) skewX(-5deg) scale(0.96, 1.08);opacity:0.50;} }
      @keyframes agyAuroraDriftC { 0%{transform:translate3d(-5%,2%,0) scale(0.95, 1.04);opacity:0.20;} 100%{transform:translate3d(6%,-3%,0) scale(1.08, 0.94);opacity:0.42;} }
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
    } else if (mode === 'mist') {
      const band = idx % 3;
      const yMin = band === 0 ? 0.04 : (band === 1 ? 0.34 : 0.66);
      const yMax = band === 0 ? 0.28 : (band === 1 ? 0.62 : 0.90);
      const scale = 0.72 + Math.random() * 0.78;
      p.variant = idx % 3;
      p.w = Math.round((p.variant === 1 ? 340 : (p.variant === 0 ? 280 : 240)) * scale);
      p.h = Math.round((p.variant === 1 ? 112 : (p.variant === 0 ? 96 : 84)) * scale);
      p.x = randomY ? (Math.random() * (w + p.w) - p.w * 0.8) : (-p.w - Math.random() * 140);
      p.baseY = h * (yMin + Math.random() * (yMax - yMin)) - p.h * 0.5;
      p.y = p.baseY;
      p.vx = (11 + Math.random() * 17) * (band === 0 ? 1.12 : (band === 2 ? 0.85 : 1));
      p.ampY = 4 + Math.random() * 8;
      p.alpha = band === 1 ? (0.18 + Math.random() * 0.12) : (0.28 + Math.random() * 0.16);
    } else {
      p.r = 14 + Math.random() * 22; p.vx = -22 - Math.random() * 18; p.vy = 320 + Math.random() * 220; p.alpha = 0.24 + Math.random() * 0.44;
    }
  }

  function ensureMistBitmaps() {
    const key = `${themeColors.primary}|${themeColors.secondary}|${themeColors.isLight ? 'L' : 'D'}`;
    if (mistCloudKey === key && mistCloudBitmaps.length === 3) return mistCloudBitmaps;
    mistCloudKey = key;
    const pRgb = hexToRgbCss(themeColors.primary, '251, 191, 36');
    const sRgb = hexToRgbCss(themeColors.secondary, '56, 189, 248');
    const baseRgb = themeColors.isLight ? '148, 163, 184' : '226, 232, 240';
    const specs = [
      { w: 280, h: 96, puffs: [[0.26, 0.56, 0.24, 0.40, baseRgb, 0.55], [0.48, 0.46, 0.30, 0.48, baseRgb, 0.68], [0.70, 0.54, 0.26, 0.42, pRgb, 0.44], [0.56, 0.62, 0.36, 0.34, sRgb, 0.28]] },
      { w: 340, h: 112, puffs: [[0.20, 0.58, 0.22, 0.38, sRgb, 0.36], [0.40, 0.48, 0.28, 0.46, baseRgb, 0.64], [0.62, 0.44, 0.28, 0.48, baseRgb, 0.62], [0.80, 0.58, 0.22, 0.38, pRgb, 0.38], [0.50, 0.64, 0.42, 0.32, baseRgb, 0.46]] },
      { w: 240, h: 84, puffs: [[0.30, 0.54, 0.28, 0.42, baseRgb, 0.58], [0.54, 0.46, 0.30, 0.46, sRgb, 0.42], [0.72, 0.56, 0.24, 0.38, baseRgb, 0.52]] }
    ];
    mistCloudBitmaps = specs.map((sp) => {
      const c = document.createElement('canvas');
      c.width = sp.w; c.height = sp.h;
      const g = c.getContext('2d');
      if (g) {
        for (let k = 0; k < sp.puffs.length; k++) {
          const [fx, fy, rx, ry, rgb, a] = sp.puffs[k];
          g.save();
          g.translate(sp.w * fx, sp.h * fy);
          g.scale(1, ry / rx);
          const rad = sp.w * rx;
          const grad = g.createRadialGradient(0, 0, rad * 0.06, 0, 0, rad);
          grad.addColorStop(0, `rgba(${rgb}, ${a})`);
          grad.addColorStop(0.55, `rgba(${rgb}, ${(a * 0.42).toFixed(2)})`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);
          g.fillStyle = grad;
          g.beginPath();
          g.arc(0, 0, rad, 0, Math.PI * 2);
          g.fill();
          g.restore();
        }
      }
      return c;
    });
    return mistCloudBitmaps;
  }

  function rebuildParticles() {
    if (!CANVAS_MODES.has(activeMode)) { particles = []; return; }
    const target = activeMode === 'mist'
      ? (MIST_CAPS[activeDensity] || MIST_CAPS.medium)
      : (DENSITY_CAPS[activeDensity] || DENSITY_CAPS.medium);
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
      const c1 = themeColors.primary, c2 = themeColors.secondary;
      const snowColor = themeColors.isLight ? '#94a3b8' : '#e2e8f0';
      const sakuraA = themeColors.isLight ? '#f472b6' : '#fbcfe8';
      const emberColors = ['#fb923c', '#f59e0b', '#f43f5e', '#fde68a'];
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
        } else if (activeMode === 'mist') {
          const bmps = ensureMistBitmaps();
          p.x += p.vx * dt;
          p.y = p.baseY + Math.sin(p.phase * 0.42) * p.ampY;
          if (p.x > canvasW + 48) seedParticle(p, 'mist', false, i, particles.length);
          const fadeIn = Math.min(1, Math.max(0, (p.x + p.w) / (p.w * 0.85)));
          const fadeOut = Math.min(1, Math.max(0, (canvasW + 48 - p.x) / (p.w * 0.85)));
          const a = p.alpha * fadeIn * fadeOut;
          if (a > 0.01) {
            const bmp = bmps[p.variant % bmps.length];
            if (bmp) {
              ctx.globalAlpha = a;
              ctx.drawImage(bmp, p.x, p.y, p.w, p.h);
            }
          }
        } else if (activeMode === 'cyber_rain') {
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.y > canvasH + 24 || p.x < -20) { seedParticle(p, 'cyber_rain', false); p.x = Math.random() * (canvasW + 80); }
          ctx.globalAlpha = p.alpha; ctx.strokeStyle = p.tint ? c1 : c2; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.vx * 0.04, p.y + p.r); ctx.stroke();
        }
      }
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
    const modeChanged = mode !== activeMode || density !== activeDensity;
    activeMode = mode; activeDensity = density;
    sparksEnabled = wantSparks;
    sparkStyle = VALID_SPARK_STYLES.has(s.typingSparkStyle) ? s.typingSparkStyle : 'magic_stars';
    sendBurstEnabled = wantSendBurst;
    clickRippleEnabled = wantClickRipple;
    aiDonePulseEnabled = wantDonePulse;

    mountVideo(s, host);

    let aurora = document.getElementById(AURORA_ID);
    if (mode === 'aurora') {
      if (!aurora || aurora.tagName !== 'SPAN' || aurora.children.length < 3) {
        if (aurora) aurora.remove();
        aurora = document.createElement('span');
        aurora.id = AURORA_ID; aurora.setAttribute('aria-hidden', 'true');
        const bA = document.createElement('span'); bA.className = 'agy-aurora-band agy-aurora-a';
        const bB = document.createElement('span'); bB.className = 'agy-aurora-band agy-aurora-b';
        const bC = document.createElement('span'); bC.className = 'agy-aurora-band agy-aurora-c';
        aurora.appendChild(bA); aurora.appendChild(bB); aurora.appendChild(bC);
      }
      if (aurora.parentNode !== host) host.appendChild(aurora);
    } else if (aurora) { aurora.remove(); }

    const staleMist = document.getElementById(MIST_ID);
    if (staleMist) staleMist.remove();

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
      hasAurora: Boolean(document.getElementById(AURORA_ID)),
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
    mistCloudKey = ''; mistCloudBitmaps = [];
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
