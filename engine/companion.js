(() => {
  if (typeof AGY !== 'object' || !AGY.mod) return;
  if (typeof window.__AGY_COMPANION_DESTROY__ === 'function') {
    try { window.__AGY_COMPANION_DESTROY__(); } catch (e) {}
  }

  const ROOT_ID = 'agy-companion-root';
  const UNIT_CLASS = 'agy-companion-unit';
  const STYLE_ID = 'agy-companion-style';
  const POS_KEY = 'agy_companion_pos_v2';
  const FREE_POS_KEY = 'agy_companion_free_pos_v3';
  const SLEEP_MS = 90000;
  const DONE_MS = 2600;
  const POKE_MS = 2800;
  const DEFAULT_SIZE = 68;
  const MAX_EXTRA_SQUAD = 4;
  const LANE_FRONT_Y = 5;
  const LANE_BACK_Y = -4;
  const UNIT_SPEEDS = [42, 36, 48, 39, 45];
  const ASSET_REV = '18';
  const TERRAIN_INPUT_STYLES = new Set([
    'hogwarts_cobble', 'forbidden_forest', 'gothic_graveyard', 'hogwarts_express',
    'mini_battlefield', 'pixel_meadow', 'xianxia_clouds'
  ]);

  const ILLUSTRATED_PACKS = new Set([
    'lumina_chibi', 'kitsune_miko', 'astral_neko',
    'gothic_tiger', 'gothic_dragon', 'gothic_imp', 'gothic_owl'
  ]);
  const VALID_PRESETS = new Set([
    'lumina_chibi', 'kitsune_miko', 'astral_neko',
    'gothic_tiger', 'gothic_dragon', 'gothic_imp', 'gothic_owl',
    'astro_cat', 'cyber_fox', 'cosmic_wisp',
    'builder', 'custom'
  ]);
  const PACK_FALLBACK_SVG = {
    lumina_chibi: 'cosmic_wisp',
    kitsune_miko: 'cyber_fox',
    astral_neko: 'astro_cat',
    gothic_tiger: 'astro_cat',
    gothic_dragon: 'cosmic_wisp',
    gothic_imp: 'cyber_fox',
    gothic_owl: 'cosmic_wisp'
  };
  const NATIVE_FACING = {
    astral_neko: 'left',
    astro_cat: 'left',
    cyber_fox: 'left',
    cosmic_wisp: 'left',
    kitsune_miko: 'right',
    lumina_chibi: 'right',
    gothic_tiger: 'right',
    gothic_dragon: 'right',
    gothic_imp: 'right',
    gothic_owl: 'right',
    builder: 'right',
    custom: 'right'
  };
  const PACK_POSES = ['idle', 'working', 'done', 'sleeping'];

  const QUIPS = [
    'Zero live blur, silky FPS!',
    'Commit before refactor!',
    'Cache locality FTW!',
    'Need a coffee break?',
    'Tests green, vibes clean.',
    'Ship small, ship often.'
  ];
  const DONE_QUIPS = ['Done!', 'Ready to review!', 'All set!'];

  let enabled = false, globalMode = 'idle', preset = 'astro_cat', dock = 'composer';
  let currentInputStyle = 'sleek_glow';
  let size = DEFAULT_SIZE, quipsOn = true, wasWorking = false, previewLock = false, quipIdx = 0;
  let customSlots = { idle: '', working: '', done: '' };
  let companionChar = null, squadList = [];
  let squadUnits = [];
  let ac = null, ro = null, observedComposer = null, observedShell = null;
  let sleepTimer = 0, doneTimer = 0, previewTimer = 0, posRaf = 0, patrolRaf = 0, patrolLastTs = 0;
  let dragState = null, cornerPos = null;
  let freePositions = null;
  let cachedComposerTrack = null;
  let lastStyleText = '';
  const preloadedPacks = new Set();

  const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
  const setAttrIfChanged = (el, key, val) => {
    if (el && el.dataset && el.dataset[key] !== val) el.dataset[key] = val;
  };
  const prefersReducedMotion = () => {
    try { return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  };

  function tr(key, fallback) {
    if (typeof AGY.t === 'function') {
      const val = AGY.t(key);
      if (val && val !== key) return val;
    }
    return fallback;
  }

  function getLocalizedQuips(unitPreset) {
    if (unitPreset === 'builder' && companionChar && AGY.mod.charBuilder && typeof AGY.mod.charBuilder.parseCustomQuips === 'function') {
      const custom = AGY.mod.charBuilder.parseCustomQuips(companionChar.customQuips);
      if (custom.length > 0) return custom;
    }
    if (AGY.mod.i18n && typeof AGY.mod.i18n.getQuips === 'function') {
      const list = AGY.mod.i18n.getQuips();
      if (Array.isArray(list) && list.length > 0) return list;
    }
    return QUIPS;
  }

  function getLocalizedDoneQuips() {
    if (AGY.mod.i18n && typeof AGY.mod.i18n.getDoneQuips === 'function') {
      const list = AGY.mod.i18n.getDoneQuips();
      if (Array.isArray(list) && list.length > 0) return list;
    }
    return DONE_QUIPS;
  }

  function loadCornerPos() {
    try {
      const obj = JSON.parse(localStorage.getItem(POS_KEY) || 'null');
      if (obj && Number.isFinite(obj.x) && Number.isFinite(obj.y)) return { x: obj.x, y: obj.y };
    } catch (e) {}
    return null;
  }

  function loadFreePositions() {
    if (freePositions && typeof freePositions === 'object') return freePositions;
    const out = {};
    try {
      const raw = JSON.parse(localStorage.getItem(FREE_POS_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        Object.keys(raw).forEach((k) => {
          const v = raw[k];
          if (v && Number.isFinite(v.x) && Number.isFinite(v.y)) {
            out[k] = { x: v.x, y: v.y };
          }
        });
      }
    } catch (e) {}
    if (!out['0']) {
      const legacy = loadCornerPos();
      if (legacy) out['0'] = { x: legacy.x, y: legacy.y };
    }
    freePositions = out;
    return freePositions;
  }

  function saveFreePositions() {
    const map = loadFreePositions();
    for (let i = 0; i < squadUnits.length; i++) {
      const u = squadUnits[i];
      if (u && Number.isFinite(u.anchorX) && Number.isFinite(u.anchorY)) {
        map[String(i)] = { x: Math.round(u.anchorX), y: Math.round(u.anchorY) };
      }
    }
    freePositions = map;
    try { localStorage.setItem(FREE_POS_KEY, JSON.stringify(map)); } catch (e) {}
    if (map['0']) {
      cornerPos = { x: map['0'].x, y: map['0'].y };
      try { localStorage.setItem(POS_KEY, JSON.stringify(cornerPos)); } catch (e) {}
    }
  }

  function resolveMediaUrl(val) {
    const s = String(val || '').trim();
    if (!s) return '';
    if (s.startsWith('data:') || s.startsWith('http://') || s.startsWith('https://')) return s;
    const api = window.__AGY_MEDIA_API__;
    return (api && api.baseUrl && api.token)
      ? `${api.baseUrl}/media/${encodeURIComponent(s)}?t=${encodeURIComponent(api.token)}`
      : '';
  }

  function resolveAssetUrl(relPath) {
    const clean = String(relPath || '').trim().replace(/^\/+/, '');
    if (!clean || clean.includes('..') || clean.includes('://')) return '';
    let url = '';
    if (typeof AGY.resolveAssetUrl === 'function') {
      url = AGY.resolveAssetUrl(clean) || '';
    }
    if (!url) {
      const api = window.__AGY_MEDIA_API__;
      url = (api && api.baseUrl && api.token)
        ? `${api.baseUrl}/assets/${clean}?t=${encodeURIComponent(api.token)}`
        : '';
    }
    if (url && !url.startsWith('data:') && !/[?&]v=/.test(url)) {
      url += `${url.includes('?') ? '&' : '?'}v=${ASSET_REV}`;
    }
    return url;
  }

  function getPoseForMode(m) {
    if (m === 'working') return 'working';
    if (m === 'done' || m === 'poke') return 'done';
    if (m === 'sleeping') return 'sleeping';
    return 'idle';
  }

  function preloadIllustratedPack(packName) {
    if (!ILLUSTRATED_PACKS.has(packName) || typeof Image === 'undefined') return;
    const idleUrl = resolveAssetUrl(`companions/${packName}/idle.webp`);
    if (!idleUrl || preloadedPacks.has(idleUrl)) return;
    preloadedPacks.add(idleUrl);
    for (let i = 0; i < PACK_POSES.length; i++) {
      const url = resolveAssetUrl(`companions/${packName}/${PACK_POSES[i]}.webp`);
      if (url) {
        const pre = new Image();
        pre.decoding = 'async';
        pre.src = url;
      }
    }
  }

  function buildPresetExpressions(opts) {
    const ink = opts.faceInk || '#241934';
    const outline = opts.outline || '#241934';
    const iris = opts.iris || 'var(--agy-pet-primary)';
    const eyeBase = opts.onDarkFace ? '#1e293b' : '#241934';
    const lash = opts.onDarkFace ? iris : '#241934';

    const eyePair = (lx, rx, cy) => ''
      + `<ellipse cx="${lx}" cy="${cy}" rx="7.2" ry="8.8" fill="${eyeBase}"/>`
      + `<path d="M${lx - 5.6} ${cy + 2.2} A6.2 6.6 0 0 0 ${lx + 5.6} ${cy + 2.2} Q${lx} ${cy + 5.4} ${lx - 5.6} ${cy + 2.2} Z" fill="${iris}" opacity="0.94"/>`
      + `<path d="M${lx - 8.2} ${cy - 3.6} Q${lx} ${cy - 10.6} ${lx + 8.2} ${cy - 3.6}" fill="none" stroke="${lash}" stroke-width="2.9" stroke-linecap="round"/>`
      + `<circle cx="${lx + 2.4}" cy="${cy - 3.2}" r="2.7" fill="#ffffff"/>`
      + `<circle cx="${lx - 2.3}" cy="${cy + 2.6}" r="1.35" fill="#ffffff" opacity="0.9"/>`
      + `<ellipse cx="${rx}" cy="${cy}" rx="7.2" ry="8.8" fill="${eyeBase}"/>`
      + `<path d="M${rx - 5.6} ${cy + 2.2} A6.2 6.6 0 0 0 ${rx + 5.6} ${cy + 2.2} Q${rx} ${cy + 5.4} ${rx - 5.6} ${cy + 2.2} Z" fill="${iris}" opacity="0.94"/>`
      + `<path d="M${rx - 8.2} ${cy - 3.6} Q${rx} ${cy - 10.6} ${rx + 8.2} ${cy - 3.6}" fill="none" stroke="${lash}" stroke-width="2.9" stroke-linecap="round"/>`
      + `<circle cx="${rx + 2.4}" cy="${cy - 3.2}" r="2.7" fill="#ffffff"/>`
      + `<circle cx="${rx - 2.3}" cy="${cy + 2.6}" r="1.35" fill="#ffffff" opacity="0.9"/>`;

    const mouthMarkup = opts.mouth === 'cat'
      ? `<path d="M58 63 Q61 66.5 64 63 Q67 66.5 70 63" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
      : opts.mouth === 'fang'
      ? `<path d="M58 63 Q64 68 70 63" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/><polygon points="60.5,64 62,67.2 63.5,64.4" fill="#ffffff"/>`
      : `<path d="M59 63.5 Q64 67.5 69 63.5" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`;

    const star = (cx, cy, r, col) =>
      `<path d="M${cx} ${cy - r} L${cx + r * 0.28} ${cy - r * 0.28} L${cx + r} ${cy} L${cx + r * 0.28} ${cy + r * 0.28} L${cx} ${cy + r} L${cx - r * 0.28} ${cy + r * 0.28} L${cx - r} ${cy} L${cx - r * 0.28} ${cy - r * 0.28} Z" fill="${col}"/>`;

    const exprs = ''
      + `<g class="agy-expr-default"><g class="agy-pet-eyes">${eyePair(48, 80, 54)}</g>${mouthMarkup}</g>`
      + `<g class="agy-expr-working">`
      + `<path d="M41 53 Q48 48 55 53" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>`
      + `<path d="M73 53 Q80 48 87 53" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>`
      + `<circle cx="48" cy="56" r="3" fill="${iris}"/><circle cx="80" cy="56" r="3" fill="${iris}"/>`
      + `<path d="M60 64 Q64 66 68 64" fill="none" stroke="${ink}" stroke-width="2.3" stroke-linecap="round"/>`
      + `</g>`
      + `<g class="agy-expr-done">`
      + `<path d="M40 56 Q48 45 56 56" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>`
      + `<path d="M72 56 Q80 45 88 56" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>`
      + `<path d="M57 62 Q64 72 71 62 Z" fill="#fb7185" stroke="${ink}" stroke-width="2.1" stroke-linejoin="round"/>`
      + `</g>`
      + `<g class="agy-expr-sleeping">`
      + `<path d="M41 55 Q48 59.5 55 55" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>`
      + `<path d="M73 55 Q80 59.5 87 55" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>`
      + `<circle cx="64" cy="65" r="2.6" fill="#fb7185" stroke="${ink}" stroke-width="1.8"/>`
      + `<circle class="agy-pet-sleep-bubble" cx="71" cy="63" r="6" fill="rgba(224,242,254,0.82)" stroke="${outline}" stroke-width="1.9"/>`
      + `</g>`
      + `<g class="agy-expr-poke">`
      + star(48, 54, 7.5, '#fbbf24') + star(80, 54, 7.5, '#fbbf24')
      + `<ellipse cx="64" cy="65.5" rx="5.2" ry="4.4" fill="#fb7185" stroke="${ink}" stroke-width="2"/>`
      + `</g>`;

    const sparkles = `<g class="agy-pet-sparkles">${star(22, 30, 6.2, 'var(--agy-pet-primary)')}${star(106, 28, 5.4, 'var(--agy-pet-secondary)')}${star(109, 64, 4.4, '#fde68a')}</g>`;
    return { exprs, sparkles };
  }

  function getSvgMarkup(name) {
    const sw = 'stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"';
    const blush = ''
      + `<ellipse cx="38" cy="65" rx="8.5" ry="4.4" fill="#fb7185" opacity="0.34"/>`
      + `<ellipse cx="38" cy="65" rx="5.2" ry="2.4" fill="#fb7185" opacity="0.54"/>`
      + `<ellipse cx="90" cy="65" rx="8.5" ry="4.4" fill="#fb7185" opacity="0.34"/>`
      + `<ellipse cx="90" cy="65" rx="5.2" ry="2.4" fill="#fb7185" opacity="0.54"/>`;

    if (name === 'cyber_fox') {
      const ink = '#241934';
      const { exprs, sparkles } = buildPresetExpressions({ faceInk: ink, outline: ink, iris: 'var(--agy-pet-primary)', mouth: 'fang' });
      return `<svg viewBox="0 0 128 128" width="100%" height="100%" aria-hidden="true">`
        + `<ellipse class="agy-pet-shadow" cx="64" cy="118" rx="28" ry="5.2" fill="rgba(18,12,34,0.24)"/>`
        + `<g class="agy-pet-body">`
        + `<g class="agy-pet-tail">`
        + `<path d="M82 96 C106 94 120 75 113 55 C107 49 97 55 95 62 C91 71 86 78 78 83 Z" fill="#fdba74" stroke="${ink}" ${sw}/>`
        + `<path d="M104 54 C112 54 115 62 111 71 C106 67 101 66 96 68 C97 60 100 55 104 54 Z" fill="#fffaf2"/>`
        + `</g>`
        + `<g class="agy-pet-ears">`
        + `<path d="M31 44 C24 25 27 10 36 9 C45 11 52 22 53 32 Z" fill="#fdba74" stroke="${ink}" ${sw}/>`
        + `<path d="M34 38 C31 26 32 18 37 16 C42 18 46 25 47 32 Z" fill="#fda4af" opacity="0.86"/>`
        + `<path d="M97 44 C104 25 101 10 92 9 C83 11 76 22 75 32 Z" fill="#fdba74" stroke="${ink}" ${sw}/>`
        + `<path d="M94 38 C97 26 96 18 91 16 C86 18 82 25 81 32 Z" fill="#fda4af" opacity="0.86"/>`
        + `</g>`
        + `<ellipse cx="52" cy="111" rx="9.5" ry="5.4" fill="#fff3e0" stroke="${ink}" ${sw}/>`
        + `<ellipse cx="76" cy="111" rx="9.5" ry="5.4" fill="#fff3e0" stroke="${ink}" ${sw}/>`
        + `<path d="M44 80 C39 94 42 108 52 109 L76 109 C86 108 89 94 84 80 Z" fill="#e11d48" stroke="${ink}" ${sw}/>`
        + `<path d="M52 81 L64 98 L76 81 Z" fill="#fffaf2" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>`
        + `<circle cx="64" cy="90" r="4" fill="#fbbf24" stroke="${ink}" stroke-width="2.3"/>`
        + `<path d="M64 24 C85 24 98 35 99 52 L106 59 L97 65 C93 76 82 82 64 82 C46 82 35 76 31 65 L22 59 L29 52 C30 35 43 24 64 24 Z" fill="#ffedd5" stroke="${ink}" ${sw}/>`
        + `<path d="M32 61 Q48 72 64 68 Q80 72 96 61 C91 75 79 80 64 80 C49 80 37 75 32 61 Z" fill="#fffdf9"/>`
        + `<path d="M64 30 L68.5 36.5 L64 41.5 L59.5 36.5 Z" fill="var(--agy-pet-secondary)" stroke="${ink}" stroke-width="2"/>`
        + `<path d="M43 34 Q51 29 59 32" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.85"/>`
        + `<path d="M69 32 Q77 29 85 34" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.72"/>`
        + blush + exprs
        + `<g class="agy-pet-paws">`
        + `<g class="agy-pet-paw-l"><ellipse cx="42" cy="91" rx="7.2" ry="6.2" fill="#fff3e0" stroke="${ink}" stroke-width="3"/><circle cx="42" cy="92.2" r="2.1" fill="#fda4af"/></g>`
        + `<g class="agy-pet-paw-r"><ellipse cx="86" cy="91" rx="7.2" ry="6.2" fill="#fff3e0" stroke="${ink}" stroke-width="3"/><circle cx="86" cy="92.2" r="2.1" fill="#fda4af"/></g>`
        + `</g>`
        + `<g class="agy-pet-acc">`
        + `<path d="M87 29 L74 20 C71 25 72 33 78 36 Z" fill="var(--agy-pet-primary)" stroke="${ink}" stroke-width="2.8" stroke-linejoin="round"/>`
        + `<path d="M90 30 L104 22 C106 28 104 36 97 38 Z" fill="var(--agy-pet-primary)" stroke="${ink}" stroke-width="2.8" stroke-linejoin="round"/>`
        + `<circle cx="88.5" cy="30" r="4.5" fill="#fffaf2" stroke="${ink}" stroke-width="2.5"/>`
        + `</g>`
        + sparkles + `</g></svg>`;
    }

    if (name === 'cosmic_wisp') {
      const ink = '#0c1022';
      const { exprs, sparkles } = buildPresetExpressions({ faceInk: '#241934', outline: ink, iris: 'var(--agy-pet-primary)', mouth: 'smile' });
      return `<svg viewBox="0 0 128 128" width="100%" height="100%" aria-hidden="true">`
        + `<ellipse class="agy-pet-shadow" cx="64" cy="118" rx="26" ry="5" fill="rgba(18,12,34,0.24)"/>`
        + `<g class="agy-pet-body">`
        + `<g class="agy-pet-tail">`
        + `<circle cx="105" cy="86" r="5.5" fill="var(--agy-pet-secondary)" stroke="${ink}" stroke-width="2.6"/>`
        + `<circle cx="103.5" cy="84.5" r="1.8" fill="#ffffff"/>`
        + `<circle cx="113" cy="72" r="3.4" fill="var(--agy-pet-primary)" stroke="${ink}" stroke-width="2.2"/>`
        + `</g>`
        + `<g class="agy-pet-ears">`
        + `<path d="M62 24 Q58 13 69 14 Q65 19 68 24" fill="#312e81" stroke="${ink}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`
        + `</g>`
        + `<ellipse class="agy-pet-ring" cx="64" cy="64" rx="46" ry="15" fill="none" stroke="var(--agy-pet-secondary)" stroke-width="3.2" opacity="0.82"/>`
        + `<path d="M64 24 C86 24 98 37 99 58 L99 107 Q90 99 82 108 Q73 115 64 106 Q55 115 46 108 Q38 99 29 107 L29 58 C30 37 42 24 64 24 Z" fill="#312e81" stroke="${ink}" ${sw}/>`
        + `<path d="M36 42 C36 30 48 27 64 27 C80 27 92 30 92 42 C94 64 86 78 64 78 C42 78 34 64 36 42 Z" fill="#f5f0ff" stroke="${ink}" stroke-width="2.6"/>`
        + `<path d="M38 64 C44 73 53 77 64 77 C75 77 84 73 90 64 C83 70 74 73 64 73 C54 73 45 70 38 64 Z" fill="#dcd3f6" opacity="0.72"/>`
        + `<path d="M39 79 Q64 91 89 79 L85 87 Q64 97 43 87 Z" fill="var(--agy-pet-primary)" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>`
        + `<path d="M64 82 L66.5 87.2 L72 88 L68 91.8 L69 97 L64 94.3 L59 97 L60 91.8 L56 88 L61.5 87.2 Z" fill="#fbbf24" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>`
        + `<path d="M44 34 Q52 29 60 32" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.85"/>`
        + blush + exprs
        + `<g class="agy-pet-paws">`
        + `<g class="agy-pet-paw-l"><ellipse cx="42" cy="91" rx="7" ry="5.8" fill="#f5f0ff" stroke="${ink}" stroke-width="2.8"/></g>`
        + `<g class="agy-pet-paw-r"><ellipse cx="86" cy="91" rx="7" ry="5.8" fill="#f5f0ff" stroke="${ink}" stroke-width="2.8"/></g>`
        + `</g>`
        + `<g class="agy-pet-acc">`
        + `<ellipse cx="64" cy="13" rx="20" ry="5.4" fill="none" stroke="${ink}" stroke-width="6"/>`
        + `<ellipse cx="64" cy="13" rx="20" ry="5.4" fill="none" stroke="var(--agy-pet-primary)" stroke-width="3"/>`
        + `</g>`
        + sparkles + `</g></svg>`;
    }

    const ink = '#241934';
    const { exprs, sparkles } = buildPresetExpressions({ faceInk: ink, outline: ink, iris: 'var(--agy-pet-secondary)', mouth: 'cat' });
    return `<svg viewBox="0 0 128 128" width="100%" height="100%" aria-hidden="true">`
      + `<ellipse class="agy-pet-shadow" cx="64" cy="118" rx="28" ry="5.2" fill="rgba(18,12,34,0.24)"/>`
      + `<g class="agy-pet-body">`
      + `<g class="agy-pet-tail">`
      + `<path d="M84 95 C102 93 114 78 109 63 C106 56 97 59 99 66 C102 75 95 84 82 86 Z" fill="#fff8ef" stroke="${ink}" ${sw}/>`
      + `<path d="M107 62 C105 58 99 60 100 65 C101 68 105 70 108 69 C110 66 109 63 107 62 Z" fill="var(--agy-pet-primary)"/>`
      + `</g>`
      + `<g class="agy-pet-ears">`
      + `<path d="M31 44 C26 28 28 13 36 11 C44 12 51 22 52 31 Z" fill="#fff8ef" stroke="${ink}" ${sw}/>`
      + `<path d="M34 38 C32 27 33 19 37 17 C42 18 46 25 47 32 Z" fill="#fda4af" opacity="0.86"/>`
      + `<path d="M97 44 C102 28 100 13 92 11 C84 12 77 22 76 31 Z" fill="#fff8ef" stroke="${ink}" ${sw}/>`
      + `<path d="M94 38 C96 27 95 19 91 17 C86 18 82 25 81 32 Z" fill="#fda4af" opacity="0.86"/>`
      + `</g>`
      + `<ellipse cx="52" cy="111" rx="9.5" ry="5.4" fill="#fff8ef" stroke="${ink}" ${sw}/>`
      + `<ellipse cx="76" cy="111" rx="9.5" ry="5.4" fill="#fff8ef" stroke="${ink}" ${sw}/>`
      + `<path d="M44 80 C39 94 42 108 52 109 L76 109 C86 108 89 94 84 80 Z" fill="#312e81" stroke="${ink}" ${sw}/>`
      + `<ellipse cx="64" cy="97" rx="11" ry="8" fill="#e0e7ff" opacity="0.92"/>`
      + `<path d="M44 82 Q64 91 84 82" fill="none" stroke="var(--agy-pet-primary)" stroke-width="4.5" stroke-linecap="round"/>`
      + `<circle cx="64" cy="87" r="4.2" fill="#fbbf24" stroke="${ink}" stroke-width="2.3"/>`
      + `<circle cx="62.8" cy="85.8" r="1.2" fill="#ffffff"/>`
      + `<path d="M64 24 C85 24 98 35 100 54 C102 69 92 81 64 82 C36 81 26 69 28 54 C30 35 43 24 64 24 Z" fill="#fff8ef" stroke="${ink}" ${sw}/>`
      + `<path d="M31 64 C36 75 48 80 64 80 C80 80 92 75 97 64 C90 72 78 76 64 76 C50 76 38 72 31 64 Z" fill="#e6d7d9" opacity="0.72"/>`
      + `<path d="M46 27 Q54 37 59 29 Q64 38 70 29 Q75 37 82 27" fill="none" stroke="#d8c8cf" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<path d="M43 34 Q51 29 59 32" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>`
      + `<path d="M69 32 Q77 29 85 34" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.82"/>`
      + blush + exprs
      + `<g class="agy-pet-paws">`
      + `<g class="agy-pet-paw-l"><ellipse cx="42" cy="91" rx="7.2" ry="6.2" fill="#fff8ef" stroke="${ink}" stroke-width="3"/><circle cx="42" cy="92.2" r="2.1" fill="#fda4af"/></g>`
      + `<g class="agy-pet-paw-r"><ellipse cx="86" cy="91" rx="7.2" ry="6.2" fill="#fff8ef" stroke="${ink}" stroke-width="3"/><circle cx="86" cy="92.2" r="2.1" fill="#fda4af"/></g>`
      + `</g>`
      + `<g class="agy-pet-acc">`
      + `<path d="M24 54 C24 18 104 18 104 54" fill="none" stroke="${ink}" stroke-width="7.2" stroke-linecap="round"/>`
      + `<path d="M24 54 C24 18 104 18 104 54" fill="none" stroke="var(--agy-pet-primary)" stroke-width="3.4" stroke-linecap="round"/>`
      + `<rect x="17" y="45" width="12" height="22" rx="6" fill="var(--agy-pet-primary)" stroke="${ink}" stroke-width="3"/>`
      + `<rect x="99" y="45" width="12" height="22" rx="6" fill="var(--agy-pet-primary)" stroke="${ink}" stroke-width="3"/>`
      + `<circle cx="23" cy="52" r="2" fill="#ffffff" opacity="0.85"/>`
      + `<circle cx="105" cy="52" r="2" fill="#ffffff" opacity="0.85"/>`
      + `</g>`
      + sparkles + `</g></svg>`;
  }

  function ensureStyle(theme) {
    const root = document.head || document.documentElement;
    if (!root) return;
    let el = document.getElementById(STYLE_ID);
    if (!el) { el = document.createElement('style'); el.id = STYLE_ID; root.appendChild(el); }
    const t = theme || {};
    const primary = t.primary || '#fbbf24';
    const secondary = t.secondary || '#38bdf8';
    const modalBg = t.modalBg || 'rgba(11, 15, 25, 0.96)';
    const borderColor = t.borderColor || 'rgba(56, 189, 248, 0.36)';
    const textColor = t.uiTextColor || t.textColor || '#f1f5f9';

    const nextCss = `
      .${UNIT_CLASS} { --agy-pet-primary:${primary}; --agy-pet-secondary:${secondary}; --agy-pet-size:${size}px; position:fixed; top:0; left:0; z-index:44; width:var(--agy-pet-size); height:var(--agy-pet-size); user-select:none; touch-action:none; pointer-events:auto; will-change:transform; contain:layout style; }
      .${UNIT_CLASS} .agy-pet-stage { position:relative; width:100%; height:100%; cursor:pointer; border:0; padding:0; background:transparent; display:block; transition:transform 0.18s ease; }
      .${UNIT_CLASS}[data-dock="corner"] .agy-pet-stage { cursor:grab; }
      .${UNIT_CLASS}[data-dragging="1"] .agy-pet-stage { cursor:grabbing; }
      .${UNIT_CLASS}[data-dragging="1"] img.agy-pet-sprite { transform:scale(1.06) translate3d(0,-3px,0) !important; animation:none !important; }
      .${UNIT_CLASS}[data-dragging="1"] .agy-pet-ground-shadow { opacity:0.35; transform:translateX(-50%) scale(0.7); }
      .${UNIT_CLASS}[data-flip="1"] .agy-pet-stage { transform:scaleX(-1); }
      .${UNIT_CLASS}[data-flip="0"] .agy-pet-stage { transform:scaleX(1); }
      .${UNIT_CLASS} .agy-pet-stage:focus-visible { outline:2px solid var(--agy-pet-primary); outline-offset:2px; border-radius:12px; }
      .${UNIT_CLASS} .agy-pet-ground-shadow { position:absolute; bottom:1px; left:50%; width:56%; height:6px; transform:translateX(-50%); border-radius:50%; background:radial-gradient(ellipse, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.22) 55%, transparent 78%); pointer-events:none; transition:transform 0.25s ease, opacity 0.25s ease; }
      .${UNIT_CLASS}[data-mode="idle"][data-walking="1"] .agy-pet-ground-shadow { transform:translateX(-50%) scale(0.92); opacity:0.78; }
      .${UNIT_CLASS}[data-mode="sleeping"] .agy-pet-ground-shadow { transform:translateX(-50%) scale(1.12, 1.05); opacity:0.82; }
      .${UNIT_CLASS}[data-mode="poke"] .agy-pet-ground-shadow,
      .${UNIT_CLASS}[data-mode="done"] .agy-pet-ground-shadow { transform:translateX(-50%) scale(0.76); opacity:0.48; }
      .${UNIT_CLASS} .agy-pet-sprite { width:100%; height:100%; object-fit:contain; display:block; pointer-events:none; transform-origin:50% 94%; will-change:transform; }
      .${UNIT_CLASS} .agy-pet-close { position:absolute; top:-6px; right:-6px; width:18px; height:18px; border-radius:999px; border:1px solid ${borderColor}; background:${modalBg}; color:${textColor}; font-size:12px; line-height:1; display:flex; align-items:center; justify-content:center; cursor:pointer; opacity:0; transition:opacity 0.15s ease; z-index:3; }
      .${UNIT_CLASS}:hover .agy-pet-close, .${UNIT_CLASS}:focus-within .agy-pet-close { opacity:0.92; }
      .${UNIT_CLASS} .agy-pet-bubble { position:absolute; bottom:calc(100% + 6px); right:0; max-width:210px; padding:6px 10px; border-radius:10px; border:1px solid ${borderColor}; background:${modalBg}; color:${textColor}; font-size:11.5px; line-height:1.3; white-space:nowrap; pointer-events:none; opacity:0; transform:translate3d(0,4px,0); transition:opacity 0.18s ease, transform 0.18s ease; }
      .${UNIT_CLASS}[data-side="left"] .agy-pet-bubble { left:0; right:auto; }
      .${UNIT_CLASS} .agy-pet-bubble[data-open="1"] { opacity:1; transform:translate3d(0,0,0); }
      .${UNIT_CLASS} .agy-pet-zzz { position:absolute; top:-14px; right:2px; display:flex; gap:1px; align-items:flex-end; font-weight:800; color:var(--agy-pet-secondary); text-shadow:0 1px 4px rgba(0,0,0,0.65); pointer-events:none; opacity:0; transition:opacity 0.25s ease; }
      .${UNIT_CLASS} .agy-pet-zzz span { display:inline-block; line-height:1; }
      .${UNIT_CLASS} .agy-pet-zzz span:nth-child(1) { font-size:9px; }
      .${UNIT_CLASS} .agy-pet-zzz span:nth-child(2) { font-size:11px; }
      .${UNIT_CLASS} .agy-pet-zzz span:nth-child(3) { font-size:13px; }
      .${UNIT_CLASS}[data-mode="sleeping"] .agy-pet-zzz { opacity:0.95; }
      .${UNIT_CLASS} .agy-pet-work-fx { position:absolute; top:-15px; left:50%; transform:translate3d(-50%,0,0); display:flex; align-items:center; gap:3px; font-size:10px; line-height:1; color:var(--agy-pet-primary); pointer-events:none; opacity:0; transition:opacity 0.2s ease; z-index:2; }
      .${UNIT_CLASS}[data-preset="gothic_imp"] .agy-pet-work-fx { top:-18px; }
      .${UNIT_CLASS} .agy-pet-work-fx span { display:inline-block; will-change:transform,opacity; }
      .${UNIT_CLASS} .agy-pet-work-fx span:nth-child(2) { font-size:11px; color:var(--agy-pet-secondary); }
      .${UNIT_CLASS}[data-mode="working"] .agy-pet-work-fx { opacity:1; }

      .${UNIT_CLASS} .agy-pet-body { transform-box:fill-box; transform-origin:50% 96%; }
      .${UNIT_CLASS} .agy-pet-shadow { transform-box:fill-box; transform-origin:center; }
      .${UNIT_CLASS} .agy-pet-eyes { transform-box:fill-box; transform-origin:center; }
      .${UNIT_CLASS} .agy-pet-ears { transform-box:fill-box; transform-origin:50% 85%; }
      .${UNIT_CLASS} .agy-pet-tail { transform-box:fill-box; transform-origin:15% 75%; }
      .${UNIT_CLASS} .agy-pet-paws { transform-box:fill-box; transform-origin:50% 25%; }
      .${UNIT_CLASS} .agy-pet-paw-l, .${UNIT_CLASS} .agy-pet-paw-r { transform-box:fill-box; transform-origin:center; }
      .${UNIT_CLASS} .agy-pet-acc { transform-box:fill-box; transform-origin:center; }
      .${UNIT_CLASS} .agy-pet-ring { transform-box:fill-box; transform-origin:center; }
      .${UNIT_CLASS} .agy-pet-sparkles { transform-box:fill-box; transform-origin:center; }
      .${UNIT_CLASS} .agy-pet-sleep-bubble { transform-box:fill-box; transform-origin:20% 80%; }

      .${UNIT_CLASS} .agy-expr-working,
      .${UNIT_CLASS} .agy-expr-done,
      .${UNIT_CLASS} .agy-expr-sleeping,
      .${UNIT_CLASS} .agy-expr-poke,
      .${UNIT_CLASS} .agy-pet-sparkles { opacity:0; pointer-events:none; }
      .${UNIT_CLASS}[data-mode="working"] .agy-expr-default,
      .${UNIT_CLASS}[data-mode="done"] .agy-expr-default,
      .${UNIT_CLASS}[data-mode="sleeping"] .agy-expr-default,
      .${UNIT_CLASS}[data-mode="poke"] .agy-expr-default { opacity:0; }
      .${UNIT_CLASS}[data-mode="working"] .agy-expr-working,
      .${UNIT_CLASS}[data-mode="done"] .agy-expr-done,
      .${UNIT_CLASS}[data-mode="sleeping"] .agy-expr-sleeping,
      .${UNIT_CLASS}[data-mode="poke"] .agy-expr-poke,
      .${UNIT_CLASS}[data-mode="done"] .agy-pet-sparkles { opacity:1; }

      @media (prefers-reduced-motion: no-preference) {
        .${UNIT_CLASS}[data-mode="idle"][data-walking="1"] .agy-pet-body,
        .${UNIT_CLASS}[data-mode="idle"][data-walking="1"] img.agy-pet-sprite { animation:agyPetWalkBob 0.56s ease-in-out infinite; }
        .${UNIT_CLASS}[data-mode="idle"][data-walking="1"] .agy-pet-shadow { animation:agyPetShadowWalk 0.56s ease-in-out infinite; }
        .${UNIT_CLASS}[data-mode="idle"]:not([data-walking="1"]) .agy-pet-body,
        .${UNIT_CLASS}[data-mode="idle"]:not([data-walking="1"]) img.agy-pet-sprite { animation:agyPetBreathe 3.4s ease-in-out infinite; }
        .${UNIT_CLASS}[data-mode="idle"] .agy-pet-eyes { animation:agyPetBlink 4.6s ease-in-out infinite; }
        .${UNIT_CLASS}[data-mode="idle"] .agy-pet-ears { animation:agyPetEarTwitch 5.2s ease-in-out infinite; }
        .${UNIT_CLASS}[data-mode="idle"] .agy-pet-tail { animation:agyPetTailIdle 3.4s ease-in-out infinite alternate; }

        .${UNIT_CLASS}[data-mode="working"] .agy-pet-body { animation:agyPetWorkSquash 0.92s ease-in-out infinite; }
        .${UNIT_CLASS}[data-mode="working"] img.agy-pet-sprite { animation:agyPetWorkCast 0.85s ease-in-out infinite; }
        .${UNIT_CLASS}[data-mode="working"] .agy-pet-work-fx span:nth-child(1) { animation:agyPetDot1 1.8s ease-in-out infinite; }
        .${UNIT_CLASS}[data-mode="working"] .agy-pet-work-fx span:nth-child(2) { animation:agyPetDot2 1.8s ease-in-out infinite; }
        .${UNIT_CLASS}[data-mode="working"] .agy-pet-work-fx span:nth-child(3) { animation:agyPetDot3 1.8s ease-in-out infinite; }
        .${UNIT_CLASS}[data-mode="working"] .agy-pet-paws { animation:agyPetPawsBob 0.46s ease-in-out infinite; }
        .${UNIT_CLASS}[data-mode="working"] .agy-pet-paw-l { animation:agyPetPawTapL 0.34s ease-in-out infinite; }
        .${UNIT_CLASS}[data-mode="working"] .agy-pet-paw-r { animation:agyPetPawTapR 0.34s ease-in-out infinite; }
        .${UNIT_CLASS}[data-mode="working"] .agy-pet-tail { animation:agyPetTailWork 0.42s ease-in-out infinite alternate; }
        .${UNIT_CLASS}[data-mode="working"] .agy-pet-ring { animation:agyPetRing 2.2s linear infinite; }
        .${UNIT_CLASS}[data-mode="working"] .agy-pet-acc { animation:agyPetAccBob 0.92s ease-in-out infinite; }

        .${UNIT_CLASS}[data-mode="done"] .agy-pet-body,
        .${UNIT_CLASS}[data-mode="done"] img.agy-pet-sprite,
        .${UNIT_CLASS}[data-mode="poke"] .agy-pet-body,
        .${UNIT_CLASS}[data-mode="poke"] img.agy-pet-sprite { animation:agyPetDisneyHop 0.68s cubic-bezier(0.28,0.84,0.42,1) 2; }
        .${UNIT_CLASS}[data-mode="done"] .agy-pet-shadow,
        .${UNIT_CLASS}[data-mode="poke"] .agy-pet-shadow { animation:agyPetShadowHop 0.68s cubic-bezier(0.28,0.84,0.42,1) 2; }
        .${UNIT_CLASS}[data-mode="done"] .agy-pet-paws,
        .${UNIT_CLASS}[data-mode="poke"] .agy-pet-paws { animation:agyPetPawsCheer 0.68s ease-out 2; }
        .${UNIT_CLASS}[data-mode="done"] .agy-pet-acc,
        .${UNIT_CLASS}[data-mode="poke"] .agy-pet-acc { animation:agyPetAccPop 0.68s ease-out 2; }
        .${UNIT_CLASS}[data-mode="done"] .agy-pet-sparkles { animation:agyPetSparkleTwinkle 0.85s ease-in-out infinite; }

        .${UNIT_CLASS}[data-mode="sleeping"] .agy-pet-body,
        .${UNIT_CLASS}[data-mode="sleeping"] img.agy-pet-sprite { animation:agyPetSleepBreathe 3.6s ease-in-out infinite; }
        .${UNIT_CLASS}[data-mode="sleeping"] .agy-pet-sleep-bubble { animation:agyPetBubblePulse 3.2s ease-in-out infinite; }
        .${UNIT_CLASS}[data-mode="sleeping"] .agy-pet-zzz span { animation:agyPetZzzFloat 2.4s ease-in-out infinite; will-change:transform,opacity; }
        .${UNIT_CLASS}[data-mode="sleeping"] .agy-pet-zzz span:nth-child(2) { animation-delay:0.65s; }
        .${UNIT_CLASS}[data-mode="sleeping"] .agy-pet-zzz span:nth-child(3) { animation-delay:1.3s; }
      }

      @keyframes agyPetWalkBob {
        0%,100%{transform:translate3d(0,0,0) rotate(-3deg) scale(1.03,0.97);}
        50%{transform:translate3d(0,-4.5px,0) rotate(3deg) scale(0.97,1.04);}
      }
      @keyframes agyPetShadowWalk {
        0%,100%{transform:scale(1.04);opacity:0.95;}
        50%{transform:scale(0.84);opacity:0.65;}
      }
      @keyframes agyPetBreathe { 0%,100%{transform:translate3d(0,0,0) scale(1,1);} 50%{transform:translate3d(0,-2px,0) scale(1.025,0.975);} }
      @keyframes agyPetBlink { 0%,91%,100%{transform:scaleY(1);} 95%{transform:scaleY(0.1);} }
      @keyframes agyPetEarTwitch { 0%,84%,100%{transform:rotate(0deg) scale(1,1);} 89%{transform:rotate(-3.5deg) scale(1.03,0.97);} 94%{transform:rotate(2deg) scale(0.99,1.02);} }
      @keyframes agyPetTailIdle { 0%{transform:rotate(-5deg);} 100%{transform:rotate(6deg);} }
      @keyframes agyPetWorkSquash { 0%,100%{transform:translate3d(0,0,0) scale(1,1);} 28%{transform:translate3d(0,1.5px,0) scale(1.05,0.95);} 62%{transform:translate3d(0,-3.5px,0) scale(0.97,1.04);} }
      @keyframes agyPetWorkCast {
        0%,100%{transform:translate3d(0,0,0) rotate(-3deg) scale(1.03,0.97);}
        35%{transform:translate3d(0,-4px,0) rotate(3.5deg) scale(0.97,1.05);}
        68%{transform:translate3d(0,1px,0) rotate(-1.5deg) scale(1.04,0.96);}
      }
      @keyframes agyPetDot1 {
        0%,8%{opacity:0.14;transform:translate3d(0,1px,0) scale(0.75);}
        16%{opacity:1;transform:translate3d(0,-2.5px,0) scale(1.12);}
        24%,76%{opacity:0.92;transform:translate3d(0,-0.5px,0) scale(1);}
        88%,100%{opacity:0.14;transform:translate3d(0,1px,0) scale(0.75);}
      }
      @keyframes agyPetDot2 {
        0%,30%{opacity:0.14;transform:translate3d(0,1px,0) scale(0.75);}
        38%{opacity:1;transform:translate3d(0,-3px,0) scale(1.16);}
        46%,76%{opacity:0.94;transform:translate3d(0,-0.5px,0) scale(1);}
        88%,100%{opacity:0.14;transform:translate3d(0,1px,0) scale(0.75);}
      }
      @keyframes agyPetDot3 {
        0%,52%{opacity:0.14;transform:translate3d(0,1px,0) scale(0.75);}
        60%{opacity:1;transform:translate3d(0,-2.5px,0) scale(1.12);}
        68%,76%{opacity:0.92;transform:translate3d(0,-0.5px,0) scale(1);}
        88%,100%{opacity:0.14;transform:translate3d(0,1px,0) scale(0.75);}
      }
      @keyframes agyPetPawsBob { 0%,100%{transform:translate3d(0,0,0);} 50%{transform:translate3d(0,-2px,0);} }
      @keyframes agyPetPawTapL { 0%,100%{transform:translate3d(0,0,0) rotate(0deg);} 50%{transform:translate3d(0,-3.5px,0) rotate(-10deg);} }
      @keyframes agyPetPawTapR { 0%,100%{transform:translate3d(0,-3.5px,0) rotate(10deg);} 50%{transform:translate3d(0,0,0) rotate(0deg);} }
      @keyframes agyPetTailWork { 0%{transform:rotate(-12deg);} 100%{transform:rotate(14deg);} }
      @keyframes agyPetRing { 0%{transform:rotate(0deg);} 100%{transform:rotate(360deg);} }
      @keyframes agyPetAccBob { 0%,100%{transform:translate3d(0,0,0) rotate(0deg);} 50%{transform:translate3d(0,-1.8px,0) rotate(3deg);} }
      @keyframes agyPetDisneyHop {
        0%{transform:translate3d(0,0,0) scale(1,1);}
        18%{transform:translate3d(0,2px,0) scale(1.10,0.90);}
        48%{transform:translate3d(0,-10px,0) scale(0.93,1.09);}
        76%{transform:translate3d(0,1px,0) scale(1.04,0.96);}
        100%{transform:translate3d(0,0,0) scale(1,1);}
      }
      @keyframes agyPetShadowHop { 0%,100%{transform:scale(1);opacity:1;} 18%{transform:scale(1.08);opacity:1;} 48%{transform:scale(0.76);opacity:0.52;} 76%{transform:scale(1.04);opacity:0.95;} }
      @keyframes agyPetPawsCheer { 0%,100%{transform:translate3d(0,0,0);} 45%{transform:translate3d(0,-5px,0) scale(1.05);} }
      @keyframes agyPetAccPop { 0%,100%{transform:translate3d(0,0,0) scale(1);} 48%{transform:translate3d(0,-2.5px,0) scale(1.08);} }
      @keyframes agyPetSparkleTwinkle { 0%,100%{transform:scale(0.86) rotate(0deg);opacity:0.75;} 50%{transform:scale(1.14) rotate(8deg);opacity:1;} }
      @keyframes agyPetSleepBreathe { 0%,100%{transform:translate3d(0,1px,0) scale(1.02,0.98);} 50%{transform:translate3d(0,0,0) scale(0.99,1.02);} }
      @keyframes agyPetBubblePulse { 0%,100%{transform:scale(0.68);opacity:0.72;} 50%{transform:scale(1.18);opacity:0.98;} }
      @keyframes agyPetZzzFloat { 0%{transform:translate3d(0,3px,0) scale(0.75);opacity:0.15;} 45%{transform:translate3d(3px,-6px,0) scale(1.05);opacity:0.98;} 100%{transform:translate3d(6px,-14px,0) scale(0.9);opacity:0;} }
    `;
    if (nextCss !== lastStyleText || el.textContent !== nextCss) {
      lastStyleText = nextCss;
      el.textContent = nextCss;
    }
  }

  function showUnitBubble(unit, text, ms) {
    if (!quipsOn || !text || !unit || !unit.el) return;
    const bubble = unit.el.querySelector('.agy-pet-bubble');
    if (!bubble) return;
    bubble.textContent = text;
    bubble.dataset.open = '1';
    if (unit.bubbleTimer) clearTimeout(unit.bubbleTimer);
    unit.bubbleTimer = setTimeout(() => { unit.bubbleTimer = 0; bubble.dataset.open = '0'; }, ms || POKE_MS);
  }

  function renderFallbackSvg(stage, svgKey) {
    const key = svgKey === 'cyber_fox' || svgKey === 'cosmic_wisp' ? svgKey : 'astro_cat';
    delete stage.dataset.packPreset;
    if (stage.dataset.svgKey !== key || !stage.querySelector('svg') || stage.querySelector('img.agy-pet-sprite')) {
      stage.dataset.svgKey = key;
      stage.innerHTML = getSvgMarkup(key);
    }
  }

  function getEffectiveUnitMode(unit) {
    if (!unit) return globalMode;
    if (unit.pokeLock) return 'poke';
    if (globalMode === 'sleeping') return unit.asleep ? 'sleeping' : 'idle';
    return globalMode;
  }

  function renderUnitVisual(unit) {
    if (!unit || !unit.el) return;
    const stage = unit.el.querySelector('.agy-pet-stage');
    if (!stage) return;
    const p = unit.preset;
    const m = getEffectiveUnitMode(unit);

    if (ILLUSTRATED_PACKS.has(p)) {
      preloadIllustratedPack(p);
      const pose = getPoseForMode(m);
      const url = resolveAssetUrl(`companions/${p}/${pose}.webp`);
      const fallbackKey = PACK_FALLBACK_SVG[p] || 'astro_cat';
      if (!url) {
        renderFallbackSvg(stage, fallbackKey);
        return;
      }
      let img = stage.dataset.packPreset === p ? stage.querySelector('img.agy-pet-sprite') : null;
      if (!img) {
        stage.innerHTML = '';
        delete stage.dataset.svgKey;
        stage.dataset.packPreset = p;
        img = document.createElement('img');
        img.className = 'agy-pet-sprite';
        img.draggable = false;
        img.decoding = 'async';
        img.alt = tr('comp.ariaLabel', 'Agent companion');
        const capturedPreset = p;
        img.addEventListener('error', () => {
          if (unit.preset === capturedPreset && stage.contains(img)) {
            renderFallbackSvg(stage, PACK_FALLBACK_SVG[capturedPreset] || 'astro_cat');
          }
        });
        stage.appendChild(img);
      }
      if (img.dataset.src !== url) {
        img.dataset.src = url;
        img.src = url;
      }
      return;
    }

    if (p === 'builder' && AGY.mod.charBuilder && typeof AGY.mod.charBuilder.renderSvg === 'function') {
      delete stage.dataset.packPreset;
      const key = `builder:${JSON.stringify(companionChar || {})}`;
      if (stage.dataset.svgKey !== key || !stage.querySelector('svg') || stage.querySelector('img.agy-pet-sprite')) {
        stage.dataset.svgKey = key;
        stage.innerHTML = AGY.mod.charBuilder.renderSvg(companionChar);
      }
      return;
    }

    if (p === 'custom') {
      delete stage.dataset.packPreset;
      const slotName = m === 'working' ? 'working' : (m === 'done' || m === 'poke') ? 'done' : 'idle';
      const url = resolveMediaUrl(customSlots[slotName]) || resolveMediaUrl(customSlots.idle);
      if (url) {
        let img = stage.querySelector('img.agy-pet-sprite');
        if (!img) {
          stage.innerHTML = '';
          delete stage.dataset.svgKey;
          img = document.createElement('img');
          img.className = 'agy-pet-sprite';
          img.draggable = false;
          img.decoding = 'async';
          img.alt = tr('comp.ariaLabel', 'Agent companion');
          img.addEventListener('error', () => {
            if (unit.preset === 'custom' && stage.contains(img)) {
              renderFallbackSvg(stage, 'astro_cat');
            }
          });
          stage.appendChild(img);
        }
        if (img.dataset.src !== url) { img.dataset.src = url; img.src = url; }
        return;
      }
    }

    renderFallbackSvg(stage, p);
  }

  function applyFacing(unit, walkDir) {
    if (!unit || !unit.el) return;
    const nativeDir = NATIVE_FACING[unit.preset] || 'right';
    unit.dir = walkDir;
    setAttrIfChanged(unit.el, 'dir', walkDir);
    setAttrIfChanged(unit.el, 'flip', (walkDir !== nativeDir) ? '1' : '0');
  }

  function resolveMinimumSpacing(track) {
    if (!track || squadUnits.length <= 1) return;
    const span = track.right - track.left;
    const minGap = Math.min(size * 0.94, span / squadUnits.length);
    if (minGap < 12) return;

    const mid = (track.left + track.right) * 0.45;
    const sorted = squadUnits
      .filter((u) => u && u.el && Number.isFinite(u.x))
      .sort((a, b) => a.x - b.x);
    if (sorted.length <= 1) return;

    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i].x - sorted[i - 1].x < minGap) {
        sorted[i].x = sorted[i - 1].x + minGap;
      }
    }
    if (sorted[sorted.length - 1].x > track.right) {
      sorted[sorted.length - 1].x = track.right;
    }
    for (let i = sorted.length - 2; i >= 0; i--) {
      if (sorted[i + 1].x - sorted[i].x < minGap) {
        sorted[i].x = sorted[i + 1].x - minGap;
      }
    }
    for (let i = 0; i < sorted.length; i++) {
      const u = sorted[i];
      u.x = clamp(u.x, track.left, track.right);
      setAttrIfChanged(u.el, 'side', u.x < mid ? 'left' : 'right');
      const ly = Math.round(track.y + (u.laneOff || 0));
      const key = `${Math.round(u.x)},${ly}`;
      if (key !== u.lastPosKey) {
        u.lastPosKey = key;
        u.el.style.transform = `translate3d(${Math.round(u.x)}px, ${ly}px, 0)`;
      }
    }
  }

  function hasAnyPatrollingUnit() {
    for (let i = 0; i < squadUnits.length; i++) {
      const u = squadUnits[i];
      if (u && u.el && getEffectiveUnitMode(u) === 'idle') return true;
    }
    return false;
  }

  function setGlobalMode(nextMode) {
    globalMode = nextMode;
    if (nextMode === 'working' && dock === 'composer') {
      const track = getComposerTrack();
      if (track) resolveMinimumSpacing(track);
    }
    for (let i = 0; i < squadUnits.length; i++) {
      const u = squadUnits[i];
      u.asleep = (nextMode === 'sleeping');
      if (!u.pokeLock && u.el) {
        const eff = getEffectiveUnitMode(u);
        setAttrIfChanged(u.el, 'mode', eff);
        const stage = u.el.querySelector('.agy-pet-stage');
        if (stage) stage.title = u.asleep ? tr('comp.wakeHint', 'Click to wake up') : '';
        if (u.preset === 'custom' || ILLUSTRATED_PACKS.has(u.preset)) renderUnitVisual(u);
      }
    }
    if (hasAnyPatrollingUnit()) startPatrol();
  }

  function resetSleepTimer() {
    if (sleepTimer) { clearTimeout(sleepTimer); sleepTimer = 0; }
    if (!enabled || globalMode === 'working') return;
    sleepTimer = setTimeout(() => {
      sleepTimer = 0;
      if (enabled && !wasWorking && !previewLock) setGlobalMode('sleeping');
    }, SLEEP_MS);
  }

  function refreshComposerTrack() {
    const vw = window.innerWidth || 1280, vh = window.innerHeight || 800;
    const maxX = Math.max(8, vw - size - 8), maxY = Math.max(8, vh - size - 8);
    const shell = document.querySelector('.agy-shell');
    if (ro && shell && observedShell !== shell) {
      try { if (observedShell) ro.unobserve(observedShell); ro.observe(shell); observedShell = shell; } catch (e) {}
    }
    const composer = document.querySelector('.surface-composer');
    if (!composer) {
      cachedComposerTrack = null;
      return null;
    }
    if (ro && observedComposer !== composer) {
      try { if (observedComposer) ro.unobserve(observedComposer); ro.observe(composer); observedComposer = composer; } catch (e) {}
    }
    const r = composer.getBoundingClientRect();
    if (r.width <= 40 || r.height <= 10) {
      cachedComposerTrack = null;
      return null;
    }
    const left = clamp(r.left + 16, 8, maxX);
    const right = clamp(r.right - size - 18, left, maxX);
    const yOffset = TERRAIN_INPUT_STYLES.has(currentInputStyle) ? 1 : 6;
    const y = clamp(r.top - size + yOffset, 8, maxY);
    cachedComposerTrack = { left, right, y };
    return cachedComposerTrack;
  }

  function getComposerTrack() {
    return cachedComposerTrack || refreshComposerTrack();
  }

  function isSameSurface(a, b) {
    if (!a || !b) return false;
    if (dock === 'composer') return true;
    const ay = Number.isFinite(a.freeY) ? a.freeY : (Number.isFinite(a.anchorY) ? a.anchorY : 0);
    const by = Number.isFinite(b.freeY) ? b.freeY : (Number.isFinite(b.anchorY) ? b.anchorY : 0);
    return Math.abs(ay - by) < size * 0.85;
  }

  function ensureFreeAnchor(unit, idx, vw, vh) {
    const maxX = Math.max(8, vw - size - 8), maxY = Math.max(8, vh - size - 8);
    if (!Number.isFinite(unit.anchorX) || !Number.isFinite(unit.anchorY)) {
      const saved = loadFreePositions();
      const slot = saved[String(idx)];
      if (slot && Number.isFinite(slot.x) && Number.isFinite(slot.y)) {
        unit.anchorX = slot.x;
        unit.anchorY = slot.y;
      } else {
        const baseX = (saved['0'] && Number.isFinite(saved['0'].x)) ? saved['0'].x : (maxX - 18);
        const baseY = (saved['0'] && Number.isFinite(saved['0'].y)) ? saved['0'].y : Math.max(8, vh - size - 54);
        unit.anchorX = baseX - idx * (size + 26);
        unit.anchorY = baseY;
      }
    }
    unit.anchorX = clamp(unit.anchorX, 8, maxX);
    unit.anchorY = clamp(unit.anchorY, 8, maxY);
    unit.freeY = unit.anchorY;
    if (!Number.isFinite(unit.x)) unit.x = unit.anchorX;
  }

  function getUnitTrack(unit, idx, composerTrack, vw, vh) {
    if (dock === 'composer') return composerTrack;
    ensureFreeAnchor(unit, idx, vw, vh);
    const maxX = Math.max(8, vw - size - 8);
    const pad = 95;
    const left = clamp(unit.anchorX - pad, 8, maxX);
    const right = clamp(unit.anchorX + pad, left, maxX);
    const y = clamp(unit.anchorY, 8, Math.max(8, vh - size - 8));
    return { left, right, y };
  }

  function assignLane(unit, fromX, toX) {
    unit.lane = 0;
    unit.laneTarget = 0;
    if (unit.el) unit.el.style.zIndex = '';
  }

  function pickNextPatrolTarget(unit, track) {
    if (!track) return unit.x || 0;
    const span = track.right - track.left;
    if (span < 16) return track.right;
    const cur = Number.isFinite(unit.x) ? unit.x : track.right;
    const minHop = Math.min(120, Math.max(24, span * 0.32));
    const goLeft = cur > (track.left + span * 0.66)
      ? true
      : (cur < (track.left + span * 0.34) ? false : Math.random() < 0.5);
    let cand;
    if (Math.random() < 0.4) {
      const edge = Math.min(span * 0.12, 40);
      cand = goLeft ? track.left + Math.random() * edge : track.right - Math.random() * edge;
    } else if (goLeft) {
      const hi = Math.max(track.left, cur - minHop);
      cand = track.left + Math.random() * Math.max(0, hi - track.left);
    } else {
      const lo = Math.min(track.right, cur + minHop);
      cand = lo + Math.random() * Math.max(0, track.right - lo);
    }
    cand = clamp(cand, track.left, track.right);
    assignLane(unit, cur, cand);
    return cand;
  }

  function stopPatrol() {
    if (patrolRaf) { cancelAnimationFrame(patrolRaf); patrolRaf = 0; }
    patrolLastTs = 0;
    for (let i = 0; i < squadUnits.length; i++) {
      const u = squadUnits[i];
      u.walking = false;
      if (u.el) setAttrIfChanged(u.el, 'walking', '0');
    }
  }

  function stepPatrol(ts) {
    patrolRaf = 0;
    if (!enabled || document.hidden || prefersReducedMotion() || squadUnits.length === 0) {
      stopPatrol();
      return;
    }
    if (!hasAnyPatrollingUnit()) {
      for (let i = 0; i < squadUnits.length; i++) {
        const u = squadUnits[i];
        u.walking = false;
        if (u.el) setAttrIfChanged(u.el, 'walking', '0');
      }
      patrolLastTs = 0;
      return;
    }
    const dt = patrolLastTs ? Math.min(0.05, Math.max(0.001, (ts - patrolLastTs) / 1000)) : 0.0167;
    patrolLastTs = ts;

    const vw = window.innerWidth || 1280, vh = window.innerHeight || 800;
    const composerTrack = dock === 'composer' ? getComposerTrack() : null;
    if (dock === 'composer' && (!composerTrack || (composerTrack.right - composerTrack.left) < 24)) {
      for (let i = 0; i < squadUnits.length; i++) {
        const u = squadUnits[i];
        if (u.walking) { u.walking = false; if (u.el) setAttrIfChanged(u.el, 'walking', '0'); }
      }
      patrolRaf = requestAnimationFrame(stepPatrol);
      return;
    }

    for (let i = 0; i < squadUnits.length; i++) {
      const u = squadUnits[i];
      if (!u.el) continue;
      const track = getUnitTrack(u, i, composerTrack, vw, vh);
      if (!track || (track.right - track.left) < 16) {
        if (u.walking) { u.walking = false; setAttrIfChanged(u.el, 'walking', '0'); }
        continue;
      }
      const span = track.right - track.left;
      const mid = dock === 'composer' ? ((track.left + track.right) * 0.45) : (vw * 0.45);
      if (!Number.isFinite(u.x)) {
        const frac = squadUnits.length > 1 ? i / (squadUnits.length - 1) : 1;
        u.x = dock === 'composer' ? (track.left + span * frac) : u.anchorX;
      }
      u.x = clamp(u.x, track.left, track.right);
      if (!Number.isFinite(u.targetX)) u.targetX = pickNextPatrolTarget(u, track);
      u.targetX = clamp(u.targetX, track.left, track.right);

      const uMode = getEffectiveUnitMode(u);
      if (uMode !== 'idle' || u.hoverPaused || (dragState && dragState.unit === u)) {
        if (u.walking) { u.walking = false; setAttrIfChanged(u.el, 'walking', '0'); }
        continue;
      }

      if (ts < u.pauseUntil) {
        if (u.walking) { u.walking = false; setAttrIfChanged(u.el, 'walking', '0'); }
        continue;
      }

      const dx = u.targetX - u.x;
      if (Math.abs(dx) <= 2) {
        u.x = u.targetX;
        u.walking = false;
        setAttrIfChanged(u.el, 'walking', '0');
        u.pauseUntil = ts + 1800 + Math.random() * 2400;
        u.targetX = pickNextPatrolTarget(u, track);
      } else {
        const step = Math.sign(dx) * Math.min(Math.abs(dx), u.speed * dt);
        u.x = clamp(u.x + step, track.left, track.right);
        const lt = Number.isFinite(u.laneTarget) ? u.laneTarget : 0;
        u.laneOff = (u.laneOff || 0) + (lt - (u.laneOff || 0)) * Math.min(1, dt * 9);
        const walkDir = dx < 0 ? 'left' : 'right';
        u.walking = true;
        setAttrIfChanged(u.el, 'walking', '1');
        applyFacing(u, walkDir);
        setAttrIfChanged(u.el, 'side', u.x < mid ? 'left' : 'right');
        const rx = u.x.toFixed(1);
        const ly = Math.round(track.y + (u.laneOff || 0));
        const key = `${rx},${ly}`;
        if (key !== u.lastPosKey) {
          u.lastPosKey = key;
          u.el.style.transform = `translate3d(${rx}px, ${ly}px, 0)`;
        }
      }
    }

    patrolRaf = requestAnimationFrame(stepPatrol);
  }

  function startPatrol() {
    if (!enabled || document.hidden || prefersReducedMotion() || !hasAnyPatrollingUnit()) {
      stopPatrol();
      return;
    }
    if (!patrolRaf) {
      patrolLastTs = 0;
      patrolRaf = requestAnimationFrame(stepPatrol);
    }
  }

  function updatePositions() {
    posRaf = 0;
    if (squadUnits.length === 0) return;
    const vw = window.innerWidth || 1280, vh = window.innerHeight || 800;

    if (dock === 'composer') {
      const track = refreshComposerTrack();
      if (!track) return;
      const span = track.right - track.left;
      const mid = (track.left + track.right) * 0.45;
      for (let i = 0; i < squadUnits.length; i++) {
        const u = squadUnits[i];
        if (!u.el) continue;
        setAttrIfChanged(u.el, 'dock', 'composer');
        if (!Number.isFinite(u.x)) {
          const frac = squadUnits.length > 1 ? i / (squadUnits.length - 1) : 1;
          u.x = track.left + span * frac;
        }
        u.x = clamp(u.x, track.left, track.right);
        applyFacing(u, u.dir || (i % 2 === 0 ? 'left' : 'right'));
        setAttrIfChanged(u.el, 'side', u.x < mid ? 'left' : 'right');
        const rx = u.x.toFixed(1);
        const ly = Math.round(track.y + (u.laneOff || 0));
        const key = `${rx},${ly}`;
        if (key !== u.lastPosKey) {
          u.lastPosKey = key;
          u.el.style.transform = `translate3d(${rx}px, ${ly}px, 0)`;
        }
      }
      if (globalMode === 'working') resolveMinimumSpacing(track);
    } else {
      const maxX = Math.max(8, vw - size - 8), maxY = Math.max(8, vh - size - 8);
      for (let i = 0; i < squadUnits.length; i++) {
        const u = squadUnits[i];
        if (!u.el) continue;
        setAttrIfChanged(u.el, 'dock', 'corner');
        const track = getUnitTrack(u, i, null, vw, vh);
        u.x = clamp(u.x, track.left, track.right);
        u.anchorX = clamp(u.anchorX, 8, maxX);
        u.anchorY = clamp(u.anchorY, 8, maxY);
        u.freeY = u.anchorY;
        applyFacing(u, u.dir || (i % 2 === 0 ? 'left' : 'right'));
        setAttrIfChanged(u.el, 'side', u.x < (vw * 0.45) ? 'left' : 'right');
        const key = `${Math.round(u.x)},${Math.round(track.y)}`;
        if (key !== u.lastPosKey) {
          u.lastPosKey = key;
          u.el.style.transform = `translate3d(${Math.round(u.x)}px, ${Math.round(track.y)}px, 0)`;
        }
      }
    }
  }

  function schedulePositions() {
    if (!posRaf && enabled) posRaf = requestAnimationFrame(updatePositions);
  }

  function pokeUnit(unit) {
    if (!enabled || !unit || !unit.el) return;
    if (unit.pokeTimer) { clearTimeout(unit.pokeTimer); unit.pokeTimer = 0; }

    const wasSleeping = unit.asleep || (unit.el && unit.el.dataset.mode === 'sleeping');
    if (wasSleeping) {
      unit.asleep = false;
      if (squadUnits.every((u) => !u.asleep)) {
        if (previewLock && globalMode === 'sleeping') {
          if (previewTimer) { clearTimeout(previewTimer); previewTimer = 0; }
          previewLock = false;
        }
        globalMode = 'idle';
        resetSleepTimer();
      }
      unit.pauseUntil = 0;
      const vw = window.innerWidth || 1280, vh = window.innerHeight || 800;
      const idx = Math.max(0, squadUnits.indexOf(unit));
      const track = getUnitTrack(unit, idx, dock === 'composer' ? getComposerTrack() : null, vw, vh);
      if (track) unit.targetX = pickNextPatrolTarget(unit, track);
    }

    unit.pokeLock = true;
    unit.el.dataset.mode = 'poke';
    const stage = unit.el.querySelector('.agy-pet-stage');
    if (stage) stage.title = '';
    if (unit.preset === 'custom' || ILLUSTRATED_PACKS.has(unit.preset)) renderUnitVisual(unit);

    const quipList = getLocalizedQuips(unit.preset);
    const msg = wasSleeping
      ? tr('comp.wakeQuip', 'Yawn~ Awake and strolling!')
      : quipList[quipIdx++ % quipList.length];
    showUnitBubble(unit, msg, POKE_MS);

    unit.pokeTimer = setTimeout(() => {
      unit.pokeTimer = 0;
      unit.pokeLock = false;
      if (unit.el) {
        unit.el.dataset.mode = (wasWorking && !previewLock) ? 'working' : getEffectiveUnitMode(unit);
        if (unit.preset === 'custom' || ILLUSTRATED_PACKS.has(unit.preset)) renderUnitVisual(unit);
      }
      startPatrol();
      resetSleepTimer();
    }, wasSleeping ? 900 : 1350);
  }

  function createUnitElement(unit) {
    if (!document.body || !ac) return null;
    const sig = ac.signal;
    const el = document.createElement('div');
    el.id = unit.id;
    el.className = UNIT_CLASS;
    el.dataset.preset = unit.preset;
    el.dataset.mode = globalMode;
    el.dataset.flip = '0';
    el.style.setProperty('--agy-pet-size', `${size}px`);

    const bubble = document.createElement('div');
    bubble.className = 'agy-pet-bubble';
    bubble.setAttribute('role', 'status');
    bubble.setAttribute('aria-live', 'polite');

    const zzz = document.createElement('span');
    zzz.className = 'agy-pet-zzz';
    zzz.setAttribute('aria-hidden', 'true');
    zzz.innerHTML = '<span>z</span><span>Z</span><span>Z</span>';

    const groundShadow = document.createElement('span');
    groundShadow.className = 'agy-pet-ground-shadow';
    groundShadow.setAttribute('aria-hidden', 'true');

    const workFx = document.createElement('span');
    workFx.className = 'agy-pet-work-fx';
    workFx.setAttribute('aria-hidden', 'true');
    workFx.innerHTML = '<span>✦</span><span>✧</span><span>✦</span>';

    const stage = document.createElement('button');
    stage.type = 'button';
    stage.className = 'agy-pet-stage';
    stage.setAttribute('aria-label', tr('comp.ariaLabel', 'Agent companion'));

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'agy-pet-close';
    const hideLabel = tr('comp.hide', 'Hide companion');
    closeBtn.setAttribute('aria-label', hideLabel);
    closeBtn.title = hideLabel;
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof AGY.getState === 'function' && typeof AGY.applyTheme === 'function') {
        const st = AGY.getState();
        const curSquad = (Array.isArray(st.companionSquad) ? st.companionSquad : [])
          .filter((k) => k !== st.companionPreset);
        if (unit.isLeader) {
          if (curSquad.length > 0) {
            const nextLeader = curSquad.shift();
            AGY.applyTheme({ companionPreset: nextLeader, companionSquad: curSquad });
          } else {
            AGY.applyTheme({ companionEnabled: false, companionSquad: [] });
          }
        } else {
          const rmIdx = (unit.extraIndex >= 0 && curSquad[unit.extraIndex] === unit.preset)
            ? unit.extraIndex
            : curSquad.indexOf(unit.preset);
          const next = rmIdx >= 0 ? curSquad.filter((_, idx) => idx !== rmIdx) : curSquad;
          AGY.applyTheme({ companionSquad: next });
        }
      } else if (unit.isLeader) {
        if (typeof AGY.applyTheme === 'function') AGY.applyTheme({ companionEnabled: false });
        else destroy();
      }
    }, { signal: sig });

    stage.addEventListener('pointerdown', (e) => {
      if (dock !== 'corner' || e.button !== 0) return;
      const vw = window.innerWidth || 1280, vh = window.innerHeight || 800;
      const idx = Math.max(0, squadUnits.indexOf(unit));
      ensureFreeAnchor(unit, idx, vw, vh);
      dragState = {
        unit,
        idx,
        id: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        baseX: Number.isFinite(unit.x) ? unit.x : unit.anchorX,
        baseY: Number.isFinite(unit.freeY) ? unit.freeY : unit.anchorY
      };
      if (stage.setPointerCapture) {
        try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      }
    }, { signal: sig });

    stage.addEventListener('click', () => {
      if (unit.justDragged) { unit.justDragged = false; return; }
      pokeUnit(unit);
    }, { signal: sig });

    el.addEventListener('pointerenter', () => { unit.hoverPaused = true; }, { signal: sig });
    el.addEventListener('pointerleave', () => { unit.hoverPaused = false; }, { signal: sig });

    el.appendChild(bubble); el.appendChild(zzz); el.appendChild(workFx); el.appendChild(groundShadow); el.appendChild(stage); el.appendChild(closeBtn);
    document.body.appendChild(el);
    return el;
  }

  function ensureSharedListeners() {
    if (ac) return;
    ac = new AbortController();
    const sig = ac.signal;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopPatrol();
      else if (enabled) startPatrol();
    }, { signal: sig });
    window.addEventListener('resize', schedulePositions, { passive: true, signal: sig });
    window.addEventListener('pointermove', (e) => {
      if (!dragState || !dragState.unit || !dragState.unit.el || dragState.id !== e.pointerId || dock !== 'corner') return;
      const unit = dragState.unit;
      const el = unit.el;
      const dx = e.clientX - dragState.startX, dy = e.clientY - dragState.startY;
      if (!dragState.moved && Math.hypot(dx, dy) > 5) dragState.moved = true;
      if (dragState.moved) {
        const vw = window.innerWidth || 1280, vh = window.innerHeight || 800;
        const maxX = Math.max(8, vw - size - 8), maxY = Math.max(8, vh - size - 8);
        unit.walking = false;
        setAttrIfChanged(el, 'dragging', '1');
        setAttrIfChanged(el, 'walking', '0');
        unit.x = clamp(dragState.baseX + dx, 8, maxX);
        unit.anchorX = unit.x;
        unit.anchorY = clamp(dragState.baseY + dy, 8, maxY);
        unit.freeY = unit.anchorY;
        setAttrIfChanged(el, 'side', unit.x < (vw * 0.45) ? 'left' : 'right');
        unit.lastPosKey = `${Math.round(unit.x)},${Math.round(unit.anchorY)}`;
        el.style.transform = `translate3d(${Math.round(unit.x)}px, ${Math.round(unit.anchorY)}px, 0)`;
      }
    }, { signal: sig });
    const finishDrag = (e) => {
      if (!dragState || !dragState.unit || !dragState.unit.el || (e && e.pointerId !== undefined && dragState.id !== e.pointerId)) return;
      const unit = dragState.unit;
      const el = unit.el;
      const moved = dragState.moved;
      const idx = dragState.idx;
      unit.justDragged = moved;
      if (moved) setTimeout(() => { unit.justDragged = false; }, 0);
      dragState = null;
      delete el.dataset.dragging;
      if (moved && dock === 'corner') {
        saveFreePositions();
        const nowTs = typeof performance !== 'undefined' ? performance.now() : 0;
        unit.pauseUntil = nowTs + 700;
        const vw = window.innerWidth || 1280, vh = window.innerHeight || 800;
        unit.targetX = pickNextPatrolTarget(unit, getUnitTrack(unit, idx, null, vw, vh));
      }
    };
    window.addEventListener('pointerup', finishDrag, { signal: sig });
    window.addEventListener('pointercancel', finishDrag, { signal: sig });
    if (typeof ResizeObserver !== 'undefined') ro = new ResizeObserver(schedulePositions);
  }

  function removeAllUnitNodes() {
    for (let i = 0; i < squadUnits.length; i++) {
      const u = squadUnits[i];
      if (u.pokeTimer) clearTimeout(u.pokeTimer);
      if (u.bubbleTimer) clearTimeout(u.bubbleTimer);
      if (u.el) u.el.remove();
    }
    squadUnits = [];
    document.querySelectorAll(`.${UNIT_CLASS}, #${ROOT_ID}, [id^="agy-companion-extra-"]`).forEach((n) => n.remove());
  }

  function rebuildSquadIfNeeded(desiredPresets) {
    const sameLen = squadUnits.length === desiredPresets.length;
    const sameAll = sameLen && squadUnits.every((u, i) => u.preset === desiredPresets[i]);
    if (sameAll) return;

    const prevByPreset = new Map();
    for (let i = 0; i < squadUnits.length; i++) {
      const u = squadUnits[i];
      if (!u) continue;
      let bucket = prevByPreset.get(u.preset);
      if (!bucket) { bucket = []; prevByPreset.set(u.preset, bucket); }
      bucket.push({
        x: u.x,
        targetX: u.targetX,
        dir: u.dir,
        anchorX: u.anchorX,
        anchorY: u.anchorY,
        freeY: u.freeY,
        pauseUntil: u.pauseUntil,
        asleep: u.asleep
      });
    }
    removeAllUnitNodes();
    ensureSharedListeners();

    const now = typeof performance !== 'undefined' ? performance.now() : 0;
    for (let i = 0; i < desiredPresets.length; i++) {
      const bucket = prevByPreset.get(desiredPresets[i]);
      const prev = bucket && bucket.length > 0 ? bucket.shift() : null;
      const unit = {
        id: i === 0 ? ROOT_ID : `agy-companion-extra-${i}`,
        isLeader: i === 0,
        extraIndex: i - 1,
        preset: desiredPresets[i],
        el: null,
        x: prev && Number.isFinite(prev.x) ? prev.x : null,
        anchorX: prev && Number.isFinite(prev.anchorX) ? prev.anchorX : null,
        anchorY: prev && Number.isFinite(prev.anchorY) ? prev.anchorY : null,
        freeY: prev && Number.isFinite(prev.freeY) ? prev.freeY : null,
        targetX: prev && Number.isFinite(prev.targetX) ? prev.targetX : null,
        dir: prev && prev.dir ? prev.dir : (i % 2 === 0 ? 'left' : 'right'),
        walking: false,
        pauseUntil: prev && Number.isFinite(prev.pauseUntil) ? prev.pauseUntil : (i === 0 ? 0 : now + i * 350),
        speed: UNIT_SPEEDS[i % UNIT_SPEEDS.length],
        hoverPaused: false,
        lane: i % 2,
        laneOff: 0,
        laneTarget: 0,
        justDragged: false,
        asleep: prev && typeof prev.asleep === 'boolean' ? prev.asleep : (globalMode === 'sleeping'),
        pokeLock: false,
        pokeTimer: 0,
        bubbleTimer: 0,
        lastPosKey: ''
      };
      unit.el = createUnitElement(unit);
      if (unit.el) {
        renderUnitVisual(unit);
        squadUnits.push(unit);
      }
    }
  }

  function notifyDomActivity() {
    const isWorking = Boolean(
      document.querySelector('[data-testid="input-cancel-button"], [data-testid="status-loading-spinner"]')
    );
    const composer = document.querySelector('.surface-composer');
    if (composer) {
      if (isWorking) composer.dataset.agyWorking = '1';
      else delete composer.dataset.agyWorking;
    }
    if (!enabled) { wasWorking = isWorking; return; }
    if (dock === 'composer') schedulePositions();
    if (previewLock) { wasWorking = isWorking; return; }

    if (isWorking) {
      if (doneTimer) { clearTimeout(doneTimer); doneTimer = 0; }
      if (sleepTimer) { clearTimeout(sleepTimer); sleepTimer = 0; }
      if (globalMode !== 'working') setGlobalMode('working');
    } else if (wasWorking) {
      setGlobalMode('done');
      const doneList = getLocalizedDoneQuips();
      if (squadUnits[0]) showUnitBubble(squadUnits[0], doneList[quipIdx++ % doneList.length], DONE_MS);
      if (doneTimer) clearTimeout(doneTimer);
      doneTimer = setTimeout(() => {
        doneTimer = 0;
        if (enabled && !wasWorking && !previewLock) { setGlobalMode('idle'); resetSleepTimer(); }
      }, DONE_MS);
    } else if (globalMode === 'working') {
      setGlobalMode('idle'); resetSleepTimer();
    } else if (!sleepTimer && globalMode === 'idle') {
      resetSleepTimer();
    }
    wasWorking = isWorking;
  }

  function triggerPreview(stateName) {
    if (!enabled || squadUnits.length === 0) return;
    if (previewTimer) { clearTimeout(previewTimer); previewTimer = 0; }
    const leader = squadUnits[0];
    if (stateName === 'working') {
      previewLock = true; setGlobalMode('working'); showUnitBubble(leader, tr('comp.thinking', 'Thinking...'), 2400);
      previewTimer = setTimeout(() => { previewTimer = 0; previewLock = false; notifyDomActivity(); }, 3000);
    } else if (stateName === 'done') {
      previewLock = true; setGlobalMode('done');
      const doneList = getLocalizedDoneQuips();
      showUnitBubble(leader, doneList[quipIdx++ % doneList.length], DONE_MS);
      previewTimer = setTimeout(() => { previewTimer = 0; previewLock = false; setGlobalMode('idle'); resetSleepTimer(); }, DONE_MS);
    } else if (stateName === 'sleeping') {
      previewLock = true; setGlobalMode('sleeping');
      previewTimer = setTimeout(() => { previewTimer = 0; previewLock = false; notifyDomActivity(); }, 4000);
    } else if (stateName === 'idle') {
      previewLock = false; setGlobalMode('idle'); resetSleepTimer();
    } else if (stateName === 'poke') {
      pokeUnit(leader);
    }
  }

  function sync(st, theme) {
    const s = st || {};
    if (!s.companionEnabled) { destroy(); return; }

    enabled = true;
    const prevDock = dock;
    preset = VALID_PRESETS.has(s.companionPreset) ? s.companionPreset : 'astro_cat';
    dock = s.companionDock === 'corner' ? 'corner' : 'composer';
    currentInputStyle = String(s.inputStyle || 'sleek_glow');
    size = clamp(parseInt(s.companionSize, 10) || DEFAULT_SIZE, 44, 128);
    quipsOn = s.companionQuips !== false;
    const rawCustom = s.companionCustom && typeof s.companionCustom === 'object' ? s.companionCustom : {};
    customSlots = { idle: String(rawCustom.idle || ''), working: String(rawCustom.working || ''), done: String(rawCustom.done || '') };
    companionChar = (AGY.mod.charBuilder && typeof AGY.mod.charBuilder.sanitizeChar === 'function')
      ? AGY.mod.charBuilder.sanitizeChar(s.companionChar)
      : (s.companionChar && typeof s.companionChar === 'object' ? s.companionChar : null);

    const rawSquad = Array.isArray(s.companionSquad) ? s.companionSquad : [];
    const seenPresets = new Set([preset]);
    squadList = [];
    for (let i = 0; i < rawSquad.length && squadList.length < MAX_EXTRA_SQUAD; i++) {
      const k = rawSquad[i];
      if (typeof k === 'string' && VALID_PRESETS.has(k) && !seenPresets.has(k)) {
        seenPresets.add(k);
        squadList.push(k);
      }
    }
    const desired = [preset, ...squadList];

    ensureStyle(theme);
    rebuildSquadIfNeeded(desired);
    if (prevDock !== dock) {
      for (let i = 0; i < squadUnits.length; i++) {
        squadUnits[i].x = null;
        squadUnits[i].targetX = null;
        if (dock === 'corner') {
          squadUnits[i].anchorX = null;
          squadUnits[i].anchorY = null;
        }
      }
    }

    for (let i = 0; i < squadUnits.length; i++) {
      const u = squadUnits[i];
      if (!u.el) continue;
      u.el.style.setProperty('--agy-pet-size', `${size}px`);
      u.lastPosKey = '';
      const ariaLabel = tr('comp.ariaLabel', 'Agent companion');
      const hideLabel = tr('comp.hide', 'Hide companion');
      const stage = u.el.querySelector('.agy-pet-stage');
      if (stage) {
        stage.setAttribute('aria-label', ariaLabel);
        const img = stage.querySelector('img.agy-pet-sprite');
        if (img) img.alt = ariaLabel;
      }
      const closeBtn = u.el.querySelector('.agy-pet-close');
      if (closeBtn) {
        closeBtn.setAttribute('aria-label', hideLabel);
        closeBtn.title = hideLabel;
      }
      renderUnitVisual(u);
    }

    updatePositions();
    startPatrol();
    notifyDomActivity();
  }

  function getState() {
    const compY = dock === 'composer' ? (getComposerTrack()?.y || 0) : 0;
    return {
      enabled,
      mode: globalMode,
      preset,
      dock,
      squadCount: squadUnits.length,
      units: squadUnits.map((u) => ({
        id: u.id,
        preset: u.preset,
        mode: u.el ? u.el.dataset.mode : getEffectiveUnitMode(u),
        asleep: Boolean(u.asleep),
        dir: u.dir,
        flip: u.el ? u.el.dataset.flip : null,
        x: Math.round(u.x || 0),
        y: Math.round(dock === 'corner' ? (u.freeY || u.anchorY || 0) : compY),
        anchorX: Number.isFinite(u.anchorX) ? Math.round(u.anchorX) : null,
        anchorY: Number.isFinite(u.anchorY) ? Math.round(u.anchorY) : null
      }))
    };
  }

  function destroy() {
    stopPatrol();
    enabled = false; globalMode = 'idle'; previewLock = false; dragState = null;
    companionChar = null; squadList = [];
    observedComposer = null; observedShell = null;
    cachedComposerTrack = null; lastStyleText = '';
    if (sleepTimer) { clearTimeout(sleepTimer); sleepTimer = 0; }
    if (doneTimer) { clearTimeout(doneTimer); doneTimer = 0; }
    if (previewTimer) { clearTimeout(previewTimer); previewTimer = 0; }
    if (posRaf) { cancelAnimationFrame(posRaf); posRaf = 0; }
    if (ro) { try { ro.disconnect(); } catch (e) {} ro = null; }
    if (ac) { try { ac.abort(); } catch (e) {} ac = null; }
    removeAllUnitNodes();
    const style = document.getElementById(STYLE_ID); if (style) style.remove();
    if (window.__AGY_COMPANION_DESTROY__ === destroy) window.__AGY_COMPANION_DESTROY__ = null;
  }

  window.__AGY_COMPANION_DESTROY__ = destroy;
  AGY.mod.companion = { sync, notifyDomActivity, triggerPreview, getState, destroy };
})();
