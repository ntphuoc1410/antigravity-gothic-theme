(() => {
  const _AGY = (typeof AGY === 'object' && AGY) ? AGY : { THEMES: {}, mod: {} };
  const THEMES = _AGY.THEMES || {};
  const THEME_KEYS = Object.keys(THEMES);
  const DEFAULT_THEME_KEY = THEME_KEYS[0] || 'Default';

  const STORAGE_THEME = 'agy_theme_v3';
  const STORAGE_BUBBLE = 'agy_bubble_v3';
  const STORAGE_INPUT = 'agy_input_v3';
  const STORAGE_DIMMING = 'agy_dimming_v3';
  const STORAGE_WP_ENABLED = 'agy_wp_enabled_v3';
  const STORAGE_CUSTOM_WP = 'agy_custom_wp_v3';
  const STORAGE_USER_AVATAR = 'agy_user_avatar_v3';
  const STORAGE_AGENT_AVATAR = 'agy_agent_avatar_v3';
  const STORAGE_GLASS_BLUR = 'agy_glass_blur_v3';
  const STORAGE_AVATAR_SIZE = 'agy_avatar_size_v3';
  const STORAGE_AVATAR_RADIUS = 'agy_avatar_radius_v3';

  const STORAGE_CUSTOM_PALETTE = 'agy_custom_palette_v4';
  const STORAGE_CUSTOM_VIDEO = 'agy_custom_video_v4';
  const STORAGE_AMBIENT_FX = 'agy_ambient_fx_v4';
  const STORAGE_AMBIENT_DENSITY = 'agy_ambient_density_v4';
  const STORAGE_COMPOSER_AURA = 'agy_composer_aura_v4';
  const STORAGE_TYPING_SPARKS = 'agy_typing_sparks_v4';
  const STORAGE_COMPANION_ENABLED = 'agy_companion_enabled_v4';
  const STORAGE_COMPANION_PRESET = 'agy_companion_preset_v4';
  const STORAGE_COMPANION_DOCK = 'agy_companion_dock_v4';
  const STORAGE_COMPANION_SIZE = 'agy_companion_size_v4';
  const STORAGE_COMPANION_QUIPS = 'agy_companion_quips_v4';
  const STORAGE_COMPANION_CUSTOM = 'agy_companion_custom_v4';
  const STORAGE_CHAT_FONT = 'agy_chat_font_v4';
  const STORAGE_CHAT_FONT_SIZE = 'agy_chat_font_size_v4';
  const STORAGE_BUBBLE_RADIUS = 'agy_bubble_radius_v4';
  const STORAGE_AUTO_SCHEME = 'agy_auto_color_scheme_v4';
  const STORAGE_DAY_THEME = 'agy_day_theme_v4';
  const STORAGE_NIGHT_THEME = 'agy_night_theme_v4';
  const STORAGE_LANGUAGE = 'agy_language_v4';
  const STORAGE_COMPANION_CHAR = 'agy_companion_char_v4';
  const STORAGE_USER_FRAME_STYLE = 'agy_user_frame_style_v5';
  const STORAGE_USER_FRAME_COLOR = 'agy_user_frame_color_v5';
  const STORAGE_DRAGON_TINT = 'agy_dragon_tint_v5';
  const STORAGE_DRAGON_HUE = 'agy_dragon_hue_v5';
  const STORAGE_FRAME_MINI_PET = 'agy_frame_mini_pet_v5';
  const STORAGE_AI_FRAME_STYLE = 'agy_ai_frame_style_v5';
  const STORAGE_AI_FRAME_COLOR = 'agy_ai_frame_color_v5';
  const STORAGE_INPUT_FRAME_COLOR = 'agy_input_frame_color_v5';
  const STORAGE_COMPANION_SQUAD = 'agy_companion_squad_v5';
  const STORAGE_AI_WALKERS_ENABLED = 'agy_ai_walkers_enabled_v5';
  const STORAGE_AI_WALKER_PACK = 'agy_ai_walker_pack_v5';
  const STORAGE_AI_WALKER_COUNT = 'agy_ai_walker_count_v5';
  const STORAGE_COMPOSER_AURA_STYLE = 'agy_composer_aura_style_v5';
  const STORAGE_TYPING_SPARK_STYLE = 'agy_typing_spark_style_v5';
  const STORAGE_SEND_BURST = 'agy_send_burst_v5';
  const STORAGE_CLICK_RIPPLE = 'agy_click_ripple_v5';
  const STORAGE_AI_DONE_PULSE = 'agy_ai_done_pulse_v5';
  const STORAGE_FLAME_PALETTE = 'agy_flame_palette_v5';

  const ALL_STORAGE_KEYS = [
    STORAGE_THEME, STORAGE_BUBBLE, STORAGE_INPUT, STORAGE_DIMMING, STORAGE_WP_ENABLED,
    STORAGE_CUSTOM_WP, STORAGE_USER_AVATAR, STORAGE_AGENT_AVATAR, STORAGE_GLASS_BLUR,
    STORAGE_AVATAR_SIZE, STORAGE_AVATAR_RADIUS,
    STORAGE_CUSTOM_PALETTE, STORAGE_CUSTOM_VIDEO, STORAGE_AMBIENT_FX, STORAGE_AMBIENT_DENSITY,
    STORAGE_COMPOSER_AURA, STORAGE_TYPING_SPARKS, STORAGE_COMPANION_ENABLED,
    STORAGE_COMPANION_PRESET, STORAGE_COMPANION_DOCK, STORAGE_COMPANION_SIZE,
    STORAGE_COMPANION_QUIPS, STORAGE_COMPANION_CUSTOM, STORAGE_CHAT_FONT,
    STORAGE_CHAT_FONT_SIZE, STORAGE_BUBBLE_RADIUS, STORAGE_AUTO_SCHEME,
    STORAGE_DAY_THEME, STORAGE_NIGHT_THEME, STORAGE_LANGUAGE, STORAGE_COMPANION_CHAR,
    STORAGE_USER_FRAME_STYLE, STORAGE_USER_FRAME_COLOR, STORAGE_DRAGON_TINT, STORAGE_DRAGON_HUE,
    STORAGE_FRAME_MINI_PET, STORAGE_AI_FRAME_STYLE, STORAGE_AI_FRAME_COLOR, STORAGE_INPUT_FRAME_COLOR,
    STORAGE_COMPANION_SQUAD, STORAGE_AI_WALKERS_ENABLED, STORAGE_AI_WALKER_PACK, STORAGE_AI_WALKER_COUNT,
    STORAGE_COMPOSER_AURA_STYLE, STORAGE_TYPING_SPARK_STYLE, STORAGE_SEND_BURST,
    STORAGE_CLICK_RIPPLE, STORAGE_AI_DONE_PULSE, STORAGE_FLAME_PALETTE
  ];

  const VALID_AMBIENT_FX = new Set([
    'off', 'stardust', 'spirit_qi', 'fireflies', 'embers', 'meteors',
    'sakura', 'snow', 'cyber_rain', 'aurora', 'mist', 'clouds', 'spirit_butterflies', 'storm_rain', 'arcane_flames'
  ]);
  const VALID_DENSITY = new Set(['low', 'medium', 'high']);
  const VALID_FLAME_PALETTES = new Set(['goblet_blue', 'gothic_amber', 'floo_emerald']);
  const VALID_COMPANION_PRESET = new Set([
    'lumina_chibi', 'kitsune_miko', 'astral_neko',
    'gothic_tiger', 'gothic_dragon', 'gothic_imp', 'gothic_owl',
    'astro_cat', 'cyber_fox', 'cosmic_wisp', 'builder', 'custom'
  ]);
  const VALID_COMPANION_DOCK = new Set(['composer', 'corner']);
  const VALID_MEDIA_EXTS = new Set(['.mp4', '.webm', '.webp', '.gif', '.png', '.jpg', '.jpeg']);

  const PALETTE_STRING_KEYS = [
    'primary', 'secondary', 'glow', 'secondaryGlow', 'overlayRgb', 'bg', 'frameBg',
    'textColor', 'borderColor', 'innerBorder', 'sidebarBg', 'sidebarHoverBg',
    'aiCardBg', 'aiCardBorder', 'headerBg', 'headerBorder', 'btnBg',
    'inputGlassBg', 'inputCardBg', 'modalBg', 'modalHeaderBg', 'cardBg',
    'cardSelectedBg', 'uiTextColor', 'uiMutedColor', 'pillBg', 'pillHoverBg',
    'pillTextColor', 'pillBorder'
  ];

  const CONFIG_KEYS = [
    'themeName', 'bubbleName', 'inputStyle', 'dimming', 'wpEnabled', 'customWp',
    'userAvatar', 'agentAvatar', 'glassBlur', 'avatarSize', 'avatarRadius',
    'customPalette', 'customVideo', 'ambientFx', 'ambientDensity', 'composerAura',
    'typingSparks', 'companionEnabled', 'companionPreset', 'companionDock',
    'companionSize', 'companionQuips', 'companionCustom', 'companionChar', 'chatFont',
    'chatFontSize', 'bubbleRadius', 'autoColorScheme', 'dayTheme', 'nightTheme', 'language',
    'userFrameStyle', 'userFrameColor', 'dragonTint', 'dragonHue',
    'frameMiniPet', 'aiFrameStyle', 'aiFrameColor', 'inputFrameColor', 'companionSquad',
    'aiWalkersEnabled', 'aiWalkerPack', 'aiWalkerCount',
    'composerAuraStyle', 'typingSparkStyle', 'sendBurst', 'clickRipple', 'aiDonePulse', 'flamePalette'
  ];

  const CHECK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

  const VALID_USER_FRAMES = new Set(['theme', 'dragon', 'owl', 'cat', 'infernal', 'xianxia', 'gothic', 'cyber']);
  const VALID_DRAGON_TINTS = new Set(['original', 'violet', 'ice', 'jade', 'gold', 'fire', 'crimson', 'silver', 'custom']);
  const VALID_AI_FRAMES = new Set([
    'hogwarts_cobble', 'forbidden_forest', 'gothic_graveyard', 'hogwarts_express',
    'mini_battlefield', 'pixel_meadow', 'xianxia_clouds',
    'clean', 'celestial_jade', 'gothic_arch', 'arcane_rune', 'gilded_scroll'
  ]);
  const VALID_AI_WALKER_PACKS = new Set(['mixed_party', 'retro_arcade', 'gothic_pixel']);
  const VALID_AURA_STYLES = new Set(['breath', 'arcane_orbit', 'spell_shimmer', 'runic_pulse', 'ember_forge']);
  const VALID_SPARK_STYLES = new Set(['sparks', 'magic_stars', 'runes', 'embers', 'sakura_petals']);

  function sanitizeFrameColor(raw) {
    const s = String(raw || '').trim();
    if (!s || s === 'theme') return 'theme';
    return /^#[0-9a-fA-F]{6}$/.test(s) ? s.toLowerCase() : 'theme';
  }

  function sanitizeCompanionSquad(raw, excludePreset) {
    if (!Array.isArray(raw)) return [];
    const seen = new Set();
    if (typeof excludePreset === 'string' && excludePreset) seen.add(excludePreset);
    const out = [];
    for (let i = 0; i < raw.length && out.length < 4; i++) {
      const s = typeof raw[i] === 'string' ? raw[i].trim() : '';
      if (s && VALID_COMPANION_PRESET.has(s) && s !== 'builder' && s !== 'custom' && !seen.has(s)) {
        seen.add(s);
        out.push(s);
      }
    }
    return out;
  }

  const INPUT_STYLES = {
    'hogwarts_cobble': {
      label: 'Hogwarts Stone Hall',
      desc: 'Castle flagstones, burgundy-gold runner & floating candles on top edge'
    },
    'forbidden_forest': {
      label: 'Forbidden Forest Moss',
      desc: 'Ancient mossy woodland turf with glowing blue-violet magic mushrooms'
    },
    'gothic_graveyard': {
      label: 'Gothic Iron Fence & Lanterns',
      desc: 'Moonlit stone ledge with wrought-iron spires & pale lantern wisps'
    },
    'hogwarts_express': {
      label: 'Platform 9¾ Brick Track',
      desc: 'Red-brick platform trim, brass rail & timber railway tracks with steam'
    },
    'mini_battlefield': {
      label: 'Mini Battlefield Fortress',
      desc: 'Dark Gothic castle battlement ledge along the top edge for Chibi patrols'
    },
    'pixel_meadow': {
      label: 'Pixel Meadow Strip',
      desc: 'Vibrant pixel grass & wildflower turf along the top edge for Chibi pets'
    },
    'xianxia_clouds': {
      label: 'Xianxia Cloud Terrace',
      desc: 'Celestial jade rim crowned with a soft immortal mist ridge'
    },
    'dragon_forge': {
      label: 'Dragon Forge Rim',
      desc: 'Sculpted dark forged-iron border with riveted 4-corner brackets & open top edge'
    },
    'xianxia_jade': {
      label: 'Xianxia Jade Rim',
      desc: 'Luminous jade-and-silver etched frame with cloud corners & open top edge'
    },
    'sleek_glow': {
      label: 'Sleek Luminous Rim',
      desc: 'Clean gradient border with subtle bottom brackets — open top edge for your Chibi'
    },
    'subtle_filigree': {
      label: 'Gothic 4-Corner Filigree',
      desc: '4-corner etched gothic brackets & bottom gem, flat top edge'
    },
    'glass': {
      label: 'Translucent Crystal Glass',
      desc: 'High transparency so your live wallpaper shines through'
    },
    'double_gold': {
      label: 'Double Metallic Rim',
      desc: 'Crisp double-layered metallic border without top stickers'
    },
    'neon_edge': {
      label: 'Side Neon Edge',
      desc: 'Glowing left & right vertical edge accents'
    },
    'spirit_rim': {
      label: 'Spirit Gradient Rim',
      desc: 'Tri-tone cyan, violet & silver luminous frame'
    },
    'minimal': {
      label: 'Minimal Clean',
      desc: 'Ultra-slim subtle border with minimal shadow'
    },
    'sync': {
      label: 'Synced Ornament Frame',
      desc: 'Follows the active theme borders'
    }
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeCssUrl(url) {
    return String(url || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/'/g, '%27').replace(/[\r\n]/g, '');
  }

  function safeCssToken(val) {
    if (typeof val !== 'string') return '';
    const trimmed = val.trim();
    if (!trimmed || trimmed.length > 260) return '';
    if (/[;{}<>]|url\s*\(|expression\s*\(|@import/i.test(trimmed)) return '';
    return trimmed;
  }

  function safeFontFamily(val) {
    if (typeof val !== 'string') return '';
    const cleaned = val.trim().replace(/[;{}<>()[\]\r\n\\]/g, '').slice(0, 120);
    if (!cleaned || /url\s*\(|expression/i.test(cleaned)) return '';
    return cleaned;
  }

  function sanitizePalette(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const out = {};
    let count = 0;
    for (let i = 0; i < PALETTE_STRING_KEYS.length; i++) {
      const k = PALETTE_STRING_KEYS[i];
      const safe = safeCssToken(raw[k]);
      if (safe) {
        out[k] = safe;
        count++;
      }
    }
    if (typeof raw.isLight === 'boolean') {
      out.isLight = raw.isLight;
      count++;
    }
    return count > 0 ? out : null;
  }

  function sanitizeCompanionCustom(raw) {
    const base = { idle: '', working: '', done: '' };
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
    ['idle', 'working', 'done'].forEach((k) => {
      if (typeof raw[k] === 'string') base[k] = raw[k].trim();
    });
    return base;
  }

  function sanitizeLanguage(v) {
    return v === 'vi' ? 'vi' : 'en';
  }

  function sanitizeHexColor(v, fallback, allowEmpty) {
    if (typeof v !== 'string') return fallback;
    const s = v.trim();
    if (!s) return allowEmpty ? '' : fallback;
    return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(s) ? s : fallback;
  }

  function sanitizeCompanionChar(raw) {
    if (_AGY.mod && _AGY.mod.charBuilder && typeof _AGY.mod.charBuilder.sanitizeChar === 'function') {
      try { return _AGY.mod.charBuilder.sanitizeChar(raw); } catch (e) {}
    }
    const r = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
    const bodies = ['cat', 'fox', 'bunny', 'bot', 'ghost', 'slime'];
    const ears = ['none', 'pointy', 'round', 'floppy', 'antenna', 'horns'];
    const eyes = ['sparkle', 'happy', 'chill', 'visor', 'star', 'sleepy'];
    const mouths = ['smile', 'cat', 'open', 'smirk', 'none'];
    const accs = ['none', 'headphones', 'halo', 'crown', 'glasses', 'bow', 'cap'];
    return {
      name: typeof r.name === 'string' ? r.name.trim().slice(0, 24) : 'Mochi',
      body: bodies.includes(r.body) ? r.body : 'cat',
      ears: ears.includes(r.ears) ? r.ears : 'pointy',
      eyes: eyes.includes(r.eyes) ? r.eyes : 'sparkle',
      mouth: mouths.includes(r.mouth) ? r.mouth : 'cat',
      accessory: accs.includes(r.accessory) ? r.accessory : 'none',
      bodyColor: sanitizeHexColor(r.bodyColor, '#1e293b', false),
      accentColor: sanitizeHexColor(r.accentColor, '', true),
      cheekColor: sanitizeHexColor(r.cheekColor, '#f472b6', true),
      customQuips: typeof r.customQuips === 'string' ? r.customQuips.trim().slice(0, 320) : ''
    };
  }

  function parseFiniteInt(val, fallback) {
    if (val === undefined || val === null || val === '') return fallback;
    const n = parseInt(val, 10);
    return Number.isFinite(n) ? n : fallback;
  }

  function clampInt(val, min, max, fallback) {
    const n = parseFiniteInt(val, fallback);
    return Math.min(max, Math.max(min, n));
  }

  function readBool(storageKey, initVal, fallback) {
    const raw = localStorage.getItem(storageKey);
    if (raw !== null) return raw === 'true';
    if (typeof initVal === 'boolean') return initVal;
    return fallback;
  }

  function readJson(storageKey, initVal) {
    const raw = localStorage.getItem(storageKey);
    if (raw !== null) {
      if (raw === '' || raw === 'null') return null;
      try { return JSON.parse(raw); } catch (e) { return null; }
    }
    return initVal !== undefined ? initVal : null;
  }

  function resolveThemeKey(name, fallback) {
    if (name && THEMES[name]) return name;
    if (fallback && THEMES[fallback]) return fallback;
    return DEFAULT_THEME_KEY;
  }

  let cachedState = null;
  let lastAppliedCss = '';

  function cloneState(st) {
    if (!st || typeof st !== 'object') return st;
    return {
      ...st,
      customPalette: st.customPalette ? { ...st.customPalette } : null,
      companionCustom: st.companionCustom ? { ...st.companionCustom } : { idle: '', working: '', done: '' },
      companionChar: st.companionChar ? { ...st.companionChar } : null,
      companionSquad: Array.isArray(st.companionSquad) ? [...st.companionSquad] : []
    };
  }

  function getState() {
    if (cachedState) return cloneState(cachedState);
    const init = window.__AGY_INITIAL_CONFIG__ || {};
    const themeName = resolveThemeKey(localStorage.getItem(STORAGE_THEME) || init.themeName, DEFAULT_THEME_KEY);
    const bubbleName = resolveThemeKey(localStorage.getItem(STORAGE_BUBBLE) || init.bubbleName, themeName);
    const rawInput = localStorage.getItem(STORAGE_INPUT) || init.inputStyle || 'sync';
    const inputStyle = INPUT_STYLES[rawInput] ? rawInput : 'sync';
    const dimming = clampInt(localStorage.getItem(STORAGE_DIMMING) ?? init.dimming, 15, 92, 69);
    const wpEnabled = readBool(STORAGE_WP_ENABLED, init.wpEnabled, true);
    const customWp = localStorage.getItem(STORAGE_CUSTOM_WP) ?? init.customWp ?? '';
    const userAvatar = localStorage.getItem(STORAGE_USER_AVATAR) ?? init.userAvatar ?? '';
    const agentAvatar = localStorage.getItem(STORAGE_AGENT_AVATAR) ?? init.agentAvatar ?? '';
    const glassBlur = clampInt(localStorage.getItem(STORAGE_GLASS_BLUR) ?? init.glassBlur, 0, 16, 3);
    const avatarSize = clampInt(localStorage.getItem(STORAGE_AVATAR_SIZE) ?? init.avatarSize, 22, 52, 32);
    const avatarRadius = clampInt(localStorage.getItem(STORAGE_AVATAR_RADIUS) ?? init.avatarRadius, 0, 50, 50);

    const customPalette = sanitizePalette(readJson(STORAGE_CUSTOM_PALETTE, init.customPalette));
    const customVideo = String(localStorage.getItem(STORAGE_CUSTOM_VIDEO) ?? init.customVideo ?? '').trim();
    const rawFx = String(localStorage.getItem(STORAGE_AMBIENT_FX) ?? init.ambientFx ?? 'off');
    const ambientFx = VALID_AMBIENT_FX.has(rawFx) ? rawFx : 'off';
    const rawDensity = String(localStorage.getItem(STORAGE_AMBIENT_DENSITY) ?? init.ambientDensity ?? 'medium');
    const ambientDensity = VALID_DENSITY.has(rawDensity) ? rawDensity : 'medium';
    const rawFlamePal = String(localStorage.getItem(STORAGE_FLAME_PALETTE) ?? init.flamePalette ?? 'goblet_blue');
    const flamePalette = VALID_FLAME_PALETTES.has(rawFlamePal) ? rawFlamePal : 'goblet_blue';
    const composerAura = readBool(STORAGE_COMPOSER_AURA, init.composerAura, false);
    const typingSparks = readBool(STORAGE_TYPING_SPARKS, init.typingSparks, false);

    const companionEnabled = readBool(STORAGE_COMPANION_ENABLED, init.companionEnabled, false);
    const rawPreset = String(localStorage.getItem(STORAGE_COMPANION_PRESET) ?? init.companionPreset ?? 'astro_cat');
    const companionPreset = VALID_COMPANION_PRESET.has(rawPreset) ? rawPreset : 'astro_cat';
    const rawDock = String(localStorage.getItem(STORAGE_COMPANION_DOCK) ?? init.companionDock ?? 'composer');
    const companionDock = VALID_COMPANION_DOCK.has(rawDock) ? rawDock : 'composer';
    const companionSize = clampInt(localStorage.getItem(STORAGE_COMPANION_SIZE) ?? init.companionSize, 44, 128, 68);
    const companionQuips = readBool(STORAGE_COMPANION_QUIPS, init.companionQuips, true);
    const companionCustom = sanitizeCompanionCustom(readJson(STORAGE_COMPANION_CUSTOM, init.companionCustom));
    const companionChar = sanitizeCompanionChar(readJson(STORAGE_COMPANION_CHAR, init.companionChar));

    const chatFont = safeFontFamily(localStorage.getItem(STORAGE_CHAT_FONT) ?? init.chatFont ?? '');
    const rawFontSize = parseFiniteInt(localStorage.getItem(STORAGE_CHAT_FONT_SIZE) ?? init.chatFontSize, 0);
    const chatFontSize = rawFontSize > 0 ? clampInt(rawFontSize, 13, 17, 0) : 0;
    const rawBubbleRad = parseFiniteInt(localStorage.getItem(STORAGE_BUBBLE_RADIUS) ?? init.bubbleRadius, 0);
    const bubbleRadius = rawBubbleRad > 0 ? clampInt(rawBubbleRad, 6, 20, 0) : 0;

    const autoColorScheme = readBool(STORAGE_AUTO_SCHEME, init.autoColorScheme, false);
    const defaultDay = THEMES['Porcelain Daylight'] ? 'Porcelain Daylight' : DEFAULT_THEME_KEY;
    const defaultNight = THEMES['WLOP Cosmic'] ? 'WLOP Cosmic' : DEFAULT_THEME_KEY;
    const dayTheme = resolveThemeKey(localStorage.getItem(STORAGE_DAY_THEME) || init.dayTheme, defaultDay);
    const nightTheme = resolveThemeKey(localStorage.getItem(STORAGE_NIGHT_THEME) || init.nightTheme, defaultNight);
    const language = sanitizeLanguage(localStorage.getItem(STORAGE_LANGUAGE) ?? init.language ?? 'en');

    const rawUserFrame = String(localStorage.getItem(STORAGE_USER_FRAME_STYLE) ?? init.userFrameStyle ?? 'theme');
    const userFrameStyle = VALID_USER_FRAMES.has(rawUserFrame) ? rawUserFrame : 'theme';
    const userFrameColor = sanitizeFrameColor(localStorage.getItem(STORAGE_USER_FRAME_COLOR) ?? init.userFrameColor ?? 'theme');
    const rawDragonTint = String(localStorage.getItem(STORAGE_DRAGON_TINT) ?? init.dragonTint ?? 'violet');
    const dragonTint = VALID_DRAGON_TINTS.has(rawDragonTint) ? rawDragonTint : 'violet';
    const dragonHue = clampInt(localStorage.getItem(STORAGE_DRAGON_HUE) ?? init.dragonHue, 0, 360, 0);
    const frameMiniPet = readBool(STORAGE_FRAME_MINI_PET, init.frameMiniPet, true);
    const rawAiFrame = String(localStorage.getItem(STORAGE_AI_FRAME_STYLE) ?? init.aiFrameStyle ?? 'clean');
    const aiFrameStyle = VALID_AI_FRAMES.has(rawAiFrame) ? rawAiFrame : 'clean';
    const aiFrameColor = sanitizeFrameColor(localStorage.getItem(STORAGE_AI_FRAME_COLOR) ?? init.aiFrameColor ?? 'theme');
    const inputFrameColor = sanitizeFrameColor(localStorage.getItem(STORAGE_INPUT_FRAME_COLOR) ?? init.inputFrameColor ?? 'theme');
    const companionSquad = sanitizeCompanionSquad(readJson(STORAGE_COMPANION_SQUAD, init.companionSquad), companionPreset);
    const aiWalkersEnabled = readBool(STORAGE_AI_WALKERS_ENABLED, init.aiWalkersEnabled, true);
    const rawPack = String(localStorage.getItem(STORAGE_AI_WALKER_PACK) ?? init.aiWalkerPack ?? 'mixed_party');
    const aiWalkerPack = VALID_AI_WALKER_PACKS.has(rawPack) ? rawPack : 'mixed_party';
    const aiWalkerCount = clampInt(localStorage.getItem(STORAGE_AI_WALKER_COUNT) ?? init.aiWalkerCount, 1, 5, 3);
    const rawAuraStyle = String(localStorage.getItem(STORAGE_COMPOSER_AURA_STYLE) ?? init.composerAuraStyle ?? 'arcane_orbit');
    const composerAuraStyle = VALID_AURA_STYLES.has(rawAuraStyle) ? rawAuraStyle : 'arcane_orbit';
    const rawSparkStyle = String(localStorage.getItem(STORAGE_TYPING_SPARK_STYLE) ?? init.typingSparkStyle ?? 'magic_stars');
    const typingSparkStyle = VALID_SPARK_STYLES.has(rawSparkStyle) ? rawSparkStyle : 'magic_stars';
    const sendBurst = readBool(STORAGE_SEND_BURST, init.sendBurst, true);
    const clickRipple = readBool(STORAGE_CLICK_RIPPLE, init.clickRipple, false);
    const aiDonePulse = readBool(STORAGE_AI_DONE_PULSE, init.aiDonePulse, true);

    cachedState = normalizeState({
      themeName, bubbleName, inputStyle, dimming, wpEnabled, customWp,
      userAvatar, agentAvatar, glassBlur, avatarSize, avatarRadius,
      customPalette, customVideo, ambientFx, ambientDensity, composerAura,
      typingSparks, companionEnabled, companionPreset, companionDock,
      companionSize, companionQuips, companionCustom, companionChar, chatFont,
      chatFontSize, bubbleRadius, autoColorScheme, dayTheme, nightTheme, language,
      userFrameStyle, userFrameColor, dragonTint, dragonHue,
      frameMiniPet, aiFrameStyle, aiFrameColor, inputFrameColor, companionSquad,
      aiWalkersEnabled, aiWalkerPack, aiWalkerCount,
      composerAuraStyle, typingSparkStyle, sendBurst, clickRipple, aiDonePulse, flamePalette
    });
    return cloneState(cachedState);
  }

  function normalizeState(raw) {
    const themeName = resolveThemeKey(raw.themeName, DEFAULT_THEME_KEY);
    const bubbleName = resolveThemeKey(raw.bubbleName, themeName);
    const inputStyle = INPUT_STYLES[raw.inputStyle] ? raw.inputStyle : 'sync';
    const dimming = clampInt(raw.dimming, 15, 92, 69);
    const wpEnabled = Boolean(raw.wpEnabled);
    const customWp = typeof raw.customWp === 'string' ? raw.customWp : '';
    const userAvatar = typeof raw.userAvatar === 'string' ? raw.userAvatar : '';
    const agentAvatar = typeof raw.agentAvatar === 'string' ? raw.agentAvatar : '';
    const glassBlur = clampInt(raw.glassBlur, 0, 16, 3);
    const avatarSize = clampInt(raw.avatarSize, 22, 52, 32);
    const avatarRadius = clampInt(raw.avatarRadius, 0, 50, 50);

    const customPalette = sanitizePalette(raw.customPalette);
    const customVideo = typeof raw.customVideo === 'string' ? raw.customVideo.trim() : '';
    const ambientFx = VALID_AMBIENT_FX.has(raw.ambientFx) ? raw.ambientFx : 'off';
    const ambientDensity = VALID_DENSITY.has(raw.ambientDensity) ? raw.ambientDensity : 'medium';
    const flamePalette = VALID_FLAME_PALETTES.has(raw.flamePalette) ? raw.flamePalette : 'goblet_blue';
    const composerAura = Boolean(raw.composerAura);
    const typingSparks = Boolean(raw.typingSparks);

    const companionEnabled = Boolean(raw.companionEnabled);
    const companionPreset = VALID_COMPANION_PRESET.has(raw.companionPreset) ? raw.companionPreset : 'astro_cat';
    const companionDock = VALID_COMPANION_DOCK.has(raw.companionDock) ? raw.companionDock : 'composer';
    const companionSize = clampInt(raw.companionSize, 44, 128, 68);
    const companionQuips = raw.companionQuips !== undefined ? Boolean(raw.companionQuips) : true;
    const companionCustom = sanitizeCompanionCustom(raw.companionCustom);
    const companionChar = sanitizeCompanionChar(raw.companionChar);

    const chatFont = safeFontFamily(raw.chatFont || '');
    const rawFs = parseFiniteInt(raw.chatFontSize, 0);
    const chatFontSize = rawFs > 0 ? clampInt(rawFs, 13, 17, 0) : 0;
    const rawBr = parseFiniteInt(raw.bubbleRadius, 0);
    const bubbleRadius = rawBr > 0 ? clampInt(rawBr, 6, 20, 0) : 0;

    const autoColorScheme = Boolean(raw.autoColorScheme);
    const defaultDay = THEMES['Porcelain Daylight'] ? 'Porcelain Daylight' : DEFAULT_THEME_KEY;
    const defaultNight = THEMES['WLOP Cosmic'] ? 'WLOP Cosmic' : DEFAULT_THEME_KEY;
    const dayTheme = resolveThemeKey(raw.dayTheme, defaultDay);
    const nightTheme = resolveThemeKey(raw.nightTheme, defaultNight);
    const language = sanitizeLanguage(raw.language);

    const userFrameStyle = VALID_USER_FRAMES.has(raw.userFrameStyle) ? raw.userFrameStyle : 'theme';
    const userFrameColor = sanitizeFrameColor(raw.userFrameColor);
    const dragonTint = VALID_DRAGON_TINTS.has(raw.dragonTint) ? raw.dragonTint : 'violet';
    const dragonHue = clampInt(raw.dragonHue, 0, 360, 0);
    const frameMiniPet = raw.frameMiniPet !== undefined ? Boolean(raw.frameMiniPet) : true;
    const aiFrameStyle = VALID_AI_FRAMES.has(raw.aiFrameStyle) ? raw.aiFrameStyle : 'clean';
    const aiFrameColor = sanitizeFrameColor(raw.aiFrameColor);
    const inputFrameColor = sanitizeFrameColor(raw.inputFrameColor);
    const companionSquad = sanitizeCompanionSquad(raw.companionSquad, companionPreset);
    const aiWalkersEnabled = raw.aiWalkersEnabled !== undefined ? Boolean(raw.aiWalkersEnabled) : true;
    const aiWalkerPack = VALID_AI_WALKER_PACKS.has(raw.aiWalkerPack) ? raw.aiWalkerPack : 'mixed_party';
    const aiWalkerCount = clampInt(raw.aiWalkerCount, 1, 5, 3);
    const composerAuraStyle = VALID_AURA_STYLES.has(raw.composerAuraStyle) ? raw.composerAuraStyle : 'arcane_orbit';
    const typingSparkStyle = VALID_SPARK_STYLES.has(raw.typingSparkStyle) ? raw.typingSparkStyle : 'magic_stars';
    const sendBurst = raw.sendBurst !== undefined ? Boolean(raw.sendBurst) : true;
    const clickRipple = Boolean(raw.clickRipple);
    const aiDonePulse = raw.aiDonePulse !== undefined ? Boolean(raw.aiDonePulse) : true;

    return {
      themeName, bubbleName, inputStyle, dimming, wpEnabled, customWp,
      userAvatar, agentAvatar, glassBlur, avatarSize, avatarRadius,
      customPalette, customVideo, ambientFx, ambientDensity, composerAura,
      typingSparks, companionEnabled, companionPreset, companionDock,
      companionSize, companionQuips, companionCustom, companionChar, chatFont,
      chatFontSize, bubbleRadius, autoColorScheme, dayTheme, nightTheme, language,
      userFrameStyle, userFrameColor, dragonTint, dragonHue,
      frameMiniPet, aiFrameStyle, aiFrameColor, inputFrameColor, companionSquad,
      aiWalkersEnabled, aiWalkerPack, aiWalkerCount,
      composerAuraStyle, typingSparkStyle, sendBurst, clickRipple, aiDonePulse, flamePalette
    };
  }

  function getEffectiveTheme(stOverride) {
    const st = stOverride || getState();
    const base = THEMES[st.themeName] || THEMES[DEFAULT_THEME_KEY] || {};
    if (st.customPalette) {
      return { ...base, ...st.customPalette };
    }
    return base;
  }

  function resolveMediaUrl(filename) {
    if (!filename || typeof filename !== 'string') return '';
    const trimmed = filename.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('data:') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      return trimmed;
    }
    const api = window.__AGY_MEDIA_API__;
    if (api && api.baseUrl && api.token) {
      return `${api.baseUrl}/media/${encodeURIComponent(trimmed)}?t=${encodeURIComponent(api.token)}`;
    }
    return '';
  }

  const ASSET_REV = '18';

  function resolveAssetUrl(relPath) {
    if (!relPath || typeof relPath !== 'string') return '';
    const trimmed = relPath.trim().replace(/^\/+/, '');
    if (!trimmed) return '';
    if (
      trimmed.includes('..') ||
      trimmed.includes('\\') ||
      trimmed.includes('\0') ||
      /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) ||
      !/^[a-z0-9_/-]+\.(webp|png|gif)$/.test(trimmed)
    ) {
      return '';
    }
    const api = window.__AGY_MEDIA_API__;
    if (api && api.baseUrl && api.token) {
      return `${api.baseUrl}/assets/${trimmed}?t=${encodeURIComponent(api.token)}&v=${ASSET_REV}`;
    }
    return '';
  }

  async function uploadMediaFile(file, prefix) {
    const api = window.__AGY_MEDIA_API__;
    if (!api || !api.baseUrl || !api.token) {
      throw new Error('Loopback media server unavailable (ensure theme_daemon.js is running).');
    }
    if (!file || typeof file.name !== 'string') {
      throw new Error('Invalid file.');
    }
    const dotIdx = file.name.lastIndexOf('.');
    const ext = dotIdx >= 0 ? file.name.slice(dotIdx).toLowerCase() : '';
    if (!VALID_MEDIA_EXTS.has(ext)) {
      throw new Error('Unsupported file type: ' + (ext || 'unknown'));
    }
    const rawBase = (dotIdx >= 0 ? file.name.slice(0, dotIdx) : file.name)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/_+/g, '_')
      .slice(0, 40) || 'asset';
    const safePrefix = String(prefix || 'media').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16) || 'media';
    const safeName = `${safePrefix}_${Date.now()}_${rawBase}${ext}`;
    const url = `${api.baseUrl}/upload?t=${encodeURIComponent(api.token)}&name=${encodeURIComponent(safeName)}`;
    const res = await fetch(url, { method: 'POST', body: file });
    let data = null;
    try { data = await res.json(); } catch (e) {}
    if (!res.ok) {
      throw new Error((data && data.error) || ('Upload failed (HTTP ' + res.status + ')'));
    }
    return {
      ok: true,
      filename: (data && data.filename) || safeName,
      size: (data && data.size) || file.size || 0
    };
  }

  async function deleteMediaFile(filename) {
    const api = window.__AGY_MEDIA_API__;
    if (!filename || !api || !api.baseUrl || !api.token) return false;
    try {
      const url = `${api.baseUrl}/media/${encodeURIComponent(filename)}?t=${encodeURIComponent(api.token)}`;
      const res = await fetch(url, { method: 'DELETE' });
      return res.ok;
    } catch (e) {
      return false;
    }
  }

  // Downscale custom wallpaper uploads to max 2560px WebP so localStorage (5MB limit) & theme_config.json stay fast
  function compressWallpaperFile(file, callback) {
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 2560;
          const natW = img.naturalWidth || 1920;
          const natH = img.naturalHeight || 1080;
          const longest = Math.max(natW, natH);
          const scale = longest > maxDim ? maxDim / longest : 1;
          const w = Math.max(1, Math.round(natW * scale));
          const h = Math.max(1, Math.round(natH * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            callback(rawUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          const out = canvas.toDataURL('image/webp', 0.86);
          if (out && out.startsWith('data:image/webp') && (scale < 1 || out.length < rawUrl.length)) {
            callback(out);
          } else {
            callback(rawUrl);
          }
        } catch (e) {
          callback(rawUrl);
        }
      };
      img.onerror = () => callback(rawUrl);
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  }

  // Downscale user/agent avatar uploads to 192x192 WebP once so theme_config.json stays tiny
  function compressAvatarFile(file, callback) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const size = 192;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const natW = img.naturalWidth || size;
          const natH = img.naturalHeight || size;
          const side = Math.min(natW, natH);
          const sx = Math.max(0, Math.floor((natW - side) / 2));
          const sy = Math.max(0, Math.floor((natH - side) / 2));
          ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
          const out = canvas.toDataURL('image/webp', 0.88);
          callback(out && out.startsWith('data:image/webp') ? out : canvas.toDataURL('image/png'));
        } catch (e) {
          callback(String(reader.result || ''));
        }
      };
      img.onerror = () => callback(String(reader.result || ''));
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }

  // Pre-bake L-shaped header/sidebar glass blur once per theme/dimming change to avoid per-frame GPU backdrop readback
  function syncPrebakedGlass(wpUrl, overlayRgb, overlayAlpha, tintBg, blurStr) {
    const shell = document.querySelector('.agy-shell');
    if (!wpUrl) {
      window.__AGY_LAST_GLASS__ = null;
      if (shell) shell.style.removeProperty('--agy-l-glass-bg');
      return;
    }
    const key = `${wpUrl.slice(0, 64)}|${wpUrl.length}|${overlayRgb}|${overlayAlpha.toFixed(3)}|${tintBg}|${blurStr}`;
    window.__AGY_BLUR_CACHE__ = window.__AGY_BLUR_CACHE__ || {};
    const cached = window.__AGY_BLUR_CACHE__[key];
    if (cached) {
      window.__AGY_LAST_GLASS__ = { key, url: cached };
      if (shell) shell.style.setProperty('--agy-l-glass-bg', 'url("' + cached + '")');
      return;
    }
    window.__AGY_LAST_GLASS__ = { key, url: null };
    const img = new Image();
    img.onload = () => {
      try {
        const w = 640;
        const h = Math.max(180, Math.round((img.naturalHeight || 1440) * (w / (img.naturalWidth || 2560))));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const pxMatch = String(blurStr !== undefined ? blurStr : '3px').match(/(\d+(?:\.\d+)?)/);
        const scaledBlur = Math.max(0, Math.min(16, Math.round((pxMatch ? parseFloat(pxMatch[1]) : 3) * 0.75)));
        ctx.filter = scaledBlur > 0 ? `blur(${scaledBlur}px)` : 'none';
        ctx.drawImage(img, -12, -12, w + 24, h + 24);
        ctx.filter = 'none';
        ctx.fillStyle = `rgba(${overlayRgb}, ${overlayAlpha})`;
        ctx.fillRect(0, 0, w, h);
        if (tintBg) {
          ctx.fillStyle = tintBg;
          ctx.fillRect(0, 0, w, h);
        }
        const baked = canvas.toDataURL('image/webp', 0.85);
        window.__AGY_BLUR_CACHE__[key] = baked;
        if (window.__AGY_LAST_GLASS__ && window.__AGY_LAST_GLASS__.key === key) {
          window.__AGY_LAST_GLASS__.url = baked;
          const curShell = document.querySelector('.agy-shell');
          if (curShell) curShell.style.setProperty('--agy-l-glass-bg', 'url("' + baked + '")');
        }
      } catch (e) {}
    };
    img.src = wpUrl;
  }

  function persistState(st, overrides) {
    cachedState = cloneState(st);
    window.__AGY_INITIAL_CONFIG__ = { ...st };
    try {
      localStorage.setItem(STORAGE_THEME, st.themeName);
      localStorage.setItem(STORAGE_BUBBLE, st.bubbleName);
      localStorage.setItem(STORAGE_INPUT, st.inputStyle);
      localStorage.setItem(STORAGE_DIMMING, String(st.dimming));
      localStorage.setItem(STORAGE_WP_ENABLED, String(st.wpEnabled));
      if (overrides.customWp !== undefined) localStorage.setItem(STORAGE_CUSTOM_WP, st.customWp);
      if (overrides.userAvatar !== undefined) localStorage.setItem(STORAGE_USER_AVATAR, st.userAvatar);
      if (overrides.agentAvatar !== undefined) localStorage.setItem(STORAGE_AGENT_AVATAR, st.agentAvatar);
      if (overrides.glassBlur !== undefined) localStorage.setItem(STORAGE_GLASS_BLUR, String(st.glassBlur));
      if (overrides.avatarSize !== undefined) localStorage.setItem(STORAGE_AVATAR_SIZE, String(st.avatarSize));
      if (overrides.avatarRadius !== undefined) localStorage.setItem(STORAGE_AVATAR_RADIUS, String(st.avatarRadius));

      if (overrides.customPalette !== undefined) {
        localStorage.setItem(STORAGE_CUSTOM_PALETTE, st.customPalette ? JSON.stringify(st.customPalette) : 'null');
      }
      if (overrides.customVideo !== undefined) localStorage.setItem(STORAGE_CUSTOM_VIDEO, st.customVideo);
      if (overrides.ambientFx !== undefined) localStorage.setItem(STORAGE_AMBIENT_FX, st.ambientFx);
      if (overrides.ambientDensity !== undefined) localStorage.setItem(STORAGE_AMBIENT_DENSITY, st.ambientDensity);
      if (overrides.flamePalette !== undefined) localStorage.setItem(STORAGE_FLAME_PALETTE, st.flamePalette);
      if (overrides.composerAura !== undefined) localStorage.setItem(STORAGE_COMPOSER_AURA, String(st.composerAura));
      if (overrides.typingSparks !== undefined) localStorage.setItem(STORAGE_TYPING_SPARKS, String(st.typingSparks));
      if (overrides.companionEnabled !== undefined) localStorage.setItem(STORAGE_COMPANION_ENABLED, String(st.companionEnabled));
      if (overrides.companionPreset !== undefined) localStorage.setItem(STORAGE_COMPANION_PRESET, st.companionPreset);
      if (overrides.companionDock !== undefined) localStorage.setItem(STORAGE_COMPANION_DOCK, st.companionDock);
      if (overrides.companionSize !== undefined) localStorage.setItem(STORAGE_COMPANION_SIZE, String(st.companionSize));
      if (overrides.companionQuips !== undefined) localStorage.setItem(STORAGE_COMPANION_QUIPS, String(st.companionQuips));
      if (overrides.companionCustom !== undefined) {
        localStorage.setItem(STORAGE_COMPANION_CUSTOM, JSON.stringify(st.companionCustom));
      }
      if (overrides.companionChar !== undefined) {
        localStorage.setItem(STORAGE_COMPANION_CHAR, JSON.stringify(st.companionChar));
      }
      if (overrides.chatFont !== undefined) localStorage.setItem(STORAGE_CHAT_FONT, st.chatFont);
      if (overrides.chatFontSize !== undefined) localStorage.setItem(STORAGE_CHAT_FONT_SIZE, String(st.chatFontSize));
      if (overrides.bubbleRadius !== undefined) localStorage.setItem(STORAGE_BUBBLE_RADIUS, String(st.bubbleRadius));
      if (overrides.autoColorScheme !== undefined) localStorage.setItem(STORAGE_AUTO_SCHEME, String(st.autoColorScheme));
      if (overrides.dayTheme !== undefined) localStorage.setItem(STORAGE_DAY_THEME, st.dayTheme);
      if (overrides.nightTheme !== undefined) localStorage.setItem(STORAGE_NIGHT_THEME, st.nightTheme);
      if (overrides.language !== undefined) localStorage.setItem(STORAGE_LANGUAGE, st.language);
      if (overrides.userFrameStyle !== undefined) localStorage.setItem(STORAGE_USER_FRAME_STYLE, st.userFrameStyle);
      if (overrides.userFrameColor !== undefined) localStorage.setItem(STORAGE_USER_FRAME_COLOR, st.userFrameColor);
      if (overrides.dragonTint !== undefined) localStorage.setItem(STORAGE_DRAGON_TINT, st.dragonTint);
      if (overrides.dragonHue !== undefined) localStorage.setItem(STORAGE_DRAGON_HUE, String(st.dragonHue));
      if (overrides.frameMiniPet !== undefined) localStorage.setItem(STORAGE_FRAME_MINI_PET, String(st.frameMiniPet));
      if (overrides.aiFrameStyle !== undefined) localStorage.setItem(STORAGE_AI_FRAME_STYLE, st.aiFrameStyle);
      if (overrides.aiFrameColor !== undefined) localStorage.setItem(STORAGE_AI_FRAME_COLOR, st.aiFrameColor);
      if (overrides.inputFrameColor !== undefined) localStorage.setItem(STORAGE_INPUT_FRAME_COLOR, st.inputFrameColor);
      if (overrides.companionSquad !== undefined || overrides.companionPreset !== undefined) localStorage.setItem(STORAGE_COMPANION_SQUAD, JSON.stringify(st.companionSquad));
      if (overrides.aiWalkersEnabled !== undefined) localStorage.setItem(STORAGE_AI_WALKERS_ENABLED, String(st.aiWalkersEnabled));
      if (overrides.aiWalkerPack !== undefined) localStorage.setItem(STORAGE_AI_WALKER_PACK, st.aiWalkerPack);
      if (overrides.aiWalkerCount !== undefined) localStorage.setItem(STORAGE_AI_WALKER_COUNT, String(st.aiWalkerCount));
      if (overrides.composerAuraStyle !== undefined) localStorage.setItem(STORAGE_COMPOSER_AURA_STYLE, st.composerAuraStyle);
      if (overrides.typingSparkStyle !== undefined) localStorage.setItem(STORAGE_TYPING_SPARK_STYLE, st.typingSparkStyle);
      if (overrides.sendBurst !== undefined) localStorage.setItem(STORAGE_SEND_BURST, String(st.sendBurst));
      if (overrides.clickRipple !== undefined) localStorage.setItem(STORAGE_CLICK_RIPPLE, String(st.clickRipple));
      if (overrides.aiDonePulse !== undefined) localStorage.setItem(STORAGE_AI_DONE_PULSE, String(st.aiDonePulse));
    } catch (e) {}

    if (window.agySaveThemeConfig) {
      try {
        window.agySaveThemeConfig(JSON.stringify(st));
      } catch (e) {}
    }
  }

  function resetConfig() {
    const prev = getState();
    cachedState = null;
    if (prev.customVideo) {
      deleteMediaFile(prev.customVideo).catch(() => {});
    }
    try {
      ALL_STORAGE_KEYS.forEach((k) => localStorage.removeItem(k));
    } catch (e) {}
    const defaultDay = THEMES['Porcelain Daylight'] ? 'Porcelain Daylight' : DEFAULT_THEME_KEY;
    const defaultNight = THEMES['WLOP Cosmic'] ? 'WLOP Cosmic' : DEFAULT_THEME_KEY;
    return applyTheme({
      themeName: DEFAULT_THEME_KEY,
      bubbleName: DEFAULT_THEME_KEY,
      inputStyle: 'sync',
      dimming: 69,
      wpEnabled: true,
      customWp: '',
      userAvatar: '',
      agentAvatar: '',
      glassBlur: 3,
      avatarSize: 32,
      avatarRadius: 50,
      customPalette: null,
      customVideo: '',
      ambientFx: 'off',
      ambientDensity: 'medium',
      flamePalette: 'goblet_blue',
      composerAura: false,
      typingSparks: false,
      companionEnabled: false,
      companionPreset: 'astro_cat',
      companionDock: 'composer',
      companionSize: 68,
      companionQuips: true,
      companionCustom: { idle: '', working: '', done: '' },
      companionChar: sanitizeCompanionChar(null),
      chatFont: '',
      chatFontSize: 0,
      bubbleRadius: 0,
      autoColorScheme: false,
      dayTheme: defaultDay,
      nightTheme: defaultNight,
      language: 'en',
      userFrameStyle: 'theme',
      userFrameColor: 'theme',
      dragonTint: 'violet',
      dragonHue: 0,
      frameMiniPet: true,
      aiFrameStyle: 'clean',
      aiFrameColor: 'theme',
      inputFrameColor: 'theme',
      companionSquad: [],
      aiWalkersEnabled: true,
      aiWalkerPack: 'mixed_party',
      aiWalkerCount: 3
    });
  }

  function applyTheme(overrides = {}) {
    const st = normalizeState({ ...getState(), ...overrides });
    persistState(st, overrides);
    if (typeof _AGY.setLang === 'function') {
      _AGY.setLang(st.language);
    }

    const baseMainTheme = THEMES[st.themeName] || THEMES[DEFAULT_THEME_KEY] || {};
    const mainTheme = st.customPalette ? { ...baseMainTheme, ...st.customPalette } : baseMainTheme;
    const rawBubbleTheme = THEMES[st.bubbleName] || baseMainTheme;
    const bubbleTheme = (st.customPalette && st.bubbleName === st.themeName)
      ? { ...rawBubbleTheme, ...st.customPalette }
      : rawBubbleTheme;
    const wpUrl = st.customWp || mainTheme.wallpaper || '';

    const oldLegacy = document.getElementById('antigravity-ho-ly-chibi-theme');
    if (oldLegacy) oldLegacy.remove();

    const styleRoot = document.head || document.documentElement;
    if (!styleRoot) return st;
    let styleEl = document.getElementById('antigravity-custom-theme-active');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'antigravity-custom-theme-active';
      styleRoot.appendChild(styleEl);
    }

    const overlayAlpha = mainTheme.clearBackdrop
      ? Math.min(0.92, Math.max(0.0, ((st.dimming - 10) / 82) * 0.85))
      : Math.min(0.92, Math.max(0.12, (st.dimming / 100) * 0.78));
    const overlayRgb = mainTheme.overlayRgb || '10, 7, 6';
    const bgPosition = mainTheme.bgPosition || 'center center';
    const secondaryGlowStop = mainTheme.secondaryGlow
      ? `, radial-gradient(circle at 22% 72%, ${mainTheme.secondaryGlow} 0%, transparent 55%)`
      : '';
    const safeWpUrl = wpUrl ? safeCssUrl(wpUrl) : '';

    let bgLayers = '';
    if (safeWpUrl) {
      bgLayers = mainTheme.clearBackdrop
        ? `linear-gradient(180deg, rgba(${overlayRgb}, ${overlayAlpha}) 0%, rgba(${overlayRgb}, ${overlayAlpha}) 100%), url("${safeWpUrl}")`
        : `radial-gradient(circle at 75% 40%, ${mainTheme.glow} 0%, transparent 65%)${secondaryGlowStop}, linear-gradient(180deg, rgba(${overlayRgb}, ${overlayAlpha * 0.85}) 0%, rgba(${overlayRgb}, ${overlayAlpha}) 100%), url("${safeWpUrl}")`;
    } else {
      bgLayers = mainTheme.pureBg || `radial-gradient(circle at 75% 30%, ${mainTheme.glow || 'rgba(56,189,248,0.2)'} 0%, transparent 60%), linear-gradient(160deg, rgba(${overlayRgb}, 0.96) 0%, #070910 100%)`;
    }

    const hasLiveVideo = Boolean(st.wpEnabled && st.customVideo);

    const wpCss = st.wpEnabled ? `
      .agy-shell {
        background-image: ${bgLayers} !important;
        background-size: cover !important;
        background-position: ${bgPosition} !important;
        background-repeat: no-repeat !important;
        image-rendering: auto !important;
      }
      .agy-shell .overflow-y-auto {
        will-change: scroll-position;
      }
      .agy-sheet,
      .agy-inset-shell,
      .browser-hole-opaque,
      [data-main-content-body="true"],
      [data-side-panel-body="true"],
      [class*="agy-inset-shell"],
      [class*="--shell-canvas"],
      .agy-shell div.absolute.bottom-0.pointer-events-none,
      .agy-shell [class*="z-50"] .pointer-events-none.right-full,
      .agy-shell .bg-background:not(.settings-modal-container):not(.settings-modal-container *):not(#agy-custom-theme-modal-dialog):not(#agy-custom-theme-modal-dialog *) {
        background: transparent !important;
        background-color: transparent !important;
        background-image: none !important;
      }
      ${!hasLiveVideo ? `
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"]::after {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        background-image: ${bgLayers};
        background-size: cover;
        background-position: ${bgPosition};
        background-repeat: no-repeat;
        clip-path: var(--agy-hole-clip, none);
        will-change: transform;
      }
      ` : ''}
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"] > :not([data-has-browser-hole="true"]):not([data-browser-hole]:not([data-browser-hole="false"])):not(.settings-modal-container):not(#agy-bg-video-dim),
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"] .browser-hole-opaque:not([data-has-browser-hole="true"]),
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"] [data-pane-id]:not([data-has-browser-hole="true"]),
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"] [data-tiling-pane]:not([data-has-browser-hole="true"]),
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"] [data-main-content-header]:not([data-has-browser-hole="true"]),
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"] [data-side-panel-strip]:not([data-has-browser-hole="true"]) {
        background: transparent !important;
        background-color: transparent !important;
        background-image: none !important;
      }
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"] :is([data-main-content-body], [data-side-panel-body]):not([data-has-browser-hole="true"]) {
        box-shadow: none !important;
      }
      body[data-has-browser-hole="true"] .agy-shell[data-agy-hole-active="1"] [data-split-sash] {
        background: ${mainTheme.borderColor || 'rgba(56, 189, 248, 0.14)'} !important;
        background-image: none !important;
      }
    ` : `
      .agy-shell {
        background: #111113 !important;
      }
    `;

    const defaultCornerSvg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cpath d='M2 20 L2 6 Q2 2 6 2 L20 2' stroke='%23fbbf24' stroke-width='1.5' fill='none' opacity='0.65'/%3E%3Ccircle cx='6' cy='6' r='2' fill='%23fbbf24' opacity='0.75'/%3E%3C/svg%3E";
    const cornerFiligreeUrl = safeCssUrl(bubbleTheme.cornerSvg || defaultCornerSvg);
    const safeBubbleSticker = bubbleTheme.sticker ? safeCssUrl(bubbleTheme.sticker) : '';

    const showBubbleSticker = st.userFrameStyle === 'theme' && safeBubbleSticker;
    const bubbleStickerCss = showBubbleSticker ? (bubbleTheme.isOrnament ? `
      .group\\/user-input-step {
        padding-top: 18px !important;
      }
      .agy-user-bubble-frame::before {
        content: "";
        position: absolute;
        top: ${bubbleTheme.stickerTop}px;
        right: ${bubbleTheme.stickerRight}px;
        width: ${bubbleTheme.stickerW}px;
        height: ${bubbleTheme.stickerH}px;
        background-image: url("${safeBubbleSticker}");
        background-size: contain;
        background-position: center;
        background-repeat: no-repeat;
        z-index: 25;
        pointer-events: none;
        transition: transform 0.2s ease;
      }
    ` : `
      .group\\/user-input-step {
        padding-top: ${Math.max(36, Math.abs(bubbleTheme.stickerTop || 0) + 8)}px !important;
      }
      .agy-user-bubble-frame::before {
        content: "";
        position: absolute;
        top: ${bubbleTheme.stickerTop}px;
        right: ${bubbleTheme.stickerRight}px;
        width: ${bubbleTheme.stickerW}px;
        height: ${bubbleTheme.stickerH}px;
        background-image: url("${safeBubbleSticker}");
        background-size: contain;
        background-position: bottom center;
        background-repeat: no-repeat;
        z-index: 25;
        pointer-events: none;
        transition: transform 0.2s ease;
      }
    `) : `
      .agy-user-bubble-frame::before { display: none !important; }
    `;

    const showInputSticker = st.inputStyle === 'sync' && !st.companionEnabled && safeBubbleSticker;
    const inputStickerCss = showInputSticker ? (bubbleTheme.isOrnament ? `
      .surface-composer {
        margin-top: 16px !important;
        overflow: visible !important;
      }
      .surface-composer::before {
        content: "";
        position: absolute;
        top: ${bubbleTheme.stickerTop}px;
        right: 16px;
        width: ${(bubbleTheme.stickerW || 0) + 8}px;
        height: ${(bubbleTheme.stickerH || 0) + 2}px;
        background-image: url("${safeBubbleSticker}");
        background-size: contain;
        background-position: center;
        background-repeat: no-repeat;
        z-index: 30;
        pointer-events: none;
      }
      .surface-composer::after {
        content: "";
        position: absolute;
        bottom: 3px;
        left: 4px;
        width: 16px;
        height: 16px;
        background-image: url("${cornerFiligreeUrl}");
        background-size: contain;
        background-repeat: no-repeat;
        transform: rotate(180deg);
        z-index: 25;
        pointer-events: none;
        opacity: 0.78;
      }
    ` : `
      .surface-composer {
        margin-top: 28px !important;
        overflow: visible !important;
      }
      .surface-composer::before {
        content: "";
        position: absolute;
        top: ${(bubbleTheme.stickerTop || 0) - 4}px;
        right: 16px;
        width: ${(bubbleTheme.stickerW || 0) + 6}px;
        height: ${(bubbleTheme.stickerH || 0) + 6}px;
        background-image: url("${safeBubbleSticker}");
        background-size: contain;
        background-position: bottom center;
        background-repeat: no-repeat;
        z-index: 30;
        pointer-events: none;
      }
      .surface-composer::after { display: none !important; }
    `) : `
      .surface-composer::before,
      .surface-composer::after { display: none !important; }
    `;

    const inputCardBg =
      st.inputStyle === 'glass'
        ? (mainTheme.inputGlassBg || bubbleTheme.inputGlassBg || 'rgba(20, 15, 13, 0.52)')
        : st.inputStyle === 'double_gold'
        ? 'linear-gradient(145deg, rgba(44, 28, 20, 0.90) 0%, rgba(24, 15, 12, 0.92) 100%)'
        : (mainTheme.inputCardBg || bubbleTheme.inputCardBg || 'rgba(28, 19, 16, 0.88)');

    const inputOuterBorder =
      st.inputStyle === 'double_gold'
        ? 'linear-gradient(135deg, #f59e0b 0%, rgba(217, 119, 6, 0.35) 50%, #fbbf24 100%)'
        : (mainTheme.frameBg || bubbleTheme.frameBg);

    const sidebarBg = mainTheme.sidebarBg || 'rgba(14, 10, 8, 0.68)';
    const sidebarHoverBg = mainTheme.sidebarHoverBg || 'rgba(255, 255, 255, 0.08)';
    const btnBg = mainTheme.btnBg || 'rgba(48, 30, 22, 0.62)';
    const modalBg = mainTheme.modalBg || 'rgba(14, 12, 12, 0.96)';
    const innerBubbleBorder = bubbleTheme.isScroll
      ? '2px solid #78350f'
      : (bubbleTheme.innerBorder || '1px solid rgba(255, 255, 255, 0.06)');

    const isLight = Boolean(mainTheme.isLight);
    const uiInk = mainTheme.uiTextColor || (isLight ? '#0f172a' : 'rgba(248, 250, 252, 0.96)');
    const uiMutedInk = mainTheme.uiMutedColor || (isLight ? '#334155' : 'rgba(241, 245, 249, 0.92)');
    const uiShadow = isLight ? 'none' : '0 1px 4px rgba(0, 0, 0, 0.92), 0 0 8px rgba(0, 0, 0, 0.68)';
    const pillBg = mainTheme.pillBg || (isLight ? 'rgba(255, 255, 255, 0.78)' : 'rgba(6, 11, 24, 0.78)');
    const pillHoverBg = mainTheme.pillHoverBg || (isLight ? 'rgba(255, 255, 255, 0.94)' : 'rgba(10, 18, 38, 0.92)');
    const pillText = mainTheme.pillTextColor || (isLight ? '#0f172a' : '#f8fafc');
    const pillBorder = mainTheme.pillBorder || (isLight ? 'rgba(15, 23, 42, 0.16)' : 'rgba(255, 255, 255, 0.16)');
    const preCodeBg = isLight ? `rgba(${overlayRgb}, 0.72)` : `rgba(${overlayRgb}, 0.56)`;

    const effectiveUserAvatar = st.userAvatar === 'none' ? '' : safeCssUrl(st.userAvatar || mainTheme.userAvatar || '');
    const effectiveAgentAvatar = st.agentAvatar === 'none' ? '' : safeCssUrl(st.agentAvatar || mainTheme.agentAvatar || '');
    const avSize = Math.min(52, Math.max(22, Number(st.avatarSize) || 32));
    const avAgentSize = Math.max(22, avSize - 2);
    const avRadius = Math.min(50, Math.max(0, Number.isFinite(Number(st.avatarRadius)) ? Number(st.avatarRadius) : 50));

    const avatarCss = `
      ${effectiveUserAvatar ? `
      .agy-shell [data-testid="user-message"] {
        position: relative !important;
        padding-right: ${avSize + 10}px !important;
      }
      .agy-shell [data-testid="user-message"]::after {
        content: "";
        position: absolute;
        right: 0;
        bottom: 6px;
        width: ${avSize}px;
        height: ${avSize}px;
        border-radius: ${avRadius}%;
        background-image: url("${effectiveUserAvatar}");
        background-size: cover;
        background-position: center;
        border: 1.5px solid ${mainTheme.primary};
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.4), 0 0 8px ${mainTheme.glow};
        pointer-events: none;
      }
      ` : ''}
      ${effectiveAgentAvatar ? `
      .agy-shell [data-testid="agent-response"] {
        position: relative !important;
        padding-left: ${avAgentSize + 22}px !important;
        min-height: ${avAgentSize + 28}px !important;
      }
      .agy-shell [data-testid="agent-response"]::before {
        content: "";
        position: absolute;
        top: 12px;
        left: 12px;
        width: ${avAgentSize}px;
        height: ${avAgentSize}px;
        border-radius: ${avRadius}%;
        background-image: url("${effectiveAgentAvatar}");
        background-size: cover;
        background-position: center;
        border: 1.5px solid ${mainTheme.secondary || mainTheme.primary};
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.4), 0 0 8px ${mainTheme.secondaryGlow || mainTheme.glow};
        pointer-events: none;
      }
      ` : ''}
    `;

    const sidebarEnhanceCss = (mainTheme.sidebarEnhanceText || isLight) ? `
      .agy-shell .bg-sidebar a,
      .agy-shell .bg-sidebar span,
      .agy-shell .bg-sidebar button {
        color: ${isLight ? uiInk : 'inherit'};
        text-shadow: ${isLight ? 'none' : '0 1px 3px rgba(0, 0, 0, 0.88)'};
      }
      .agy-shell .bg-sidebar .text-muted-foreground,
      .agy-shell .bg-sidebar .text-secondary-foreground {
        color: ${uiMutedInk} !important;
      }
    ` : '';

    const aiCardCss = mainTheme.aiCardBg ? `
      .agy-shell [data-testid="agent-response"] {
        background: ${mainTheme.aiCardBg} !important;
        ${isLight ? `color: ${uiInk} !important;` : ''}
        backdrop-filter: none !important;
        border: 1px solid ${mainTheme.aiCardBorder || (isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.1)')} !important;
        border-radius: 14px !important;
        padding: 12px 16px !important;
        box-shadow: ${isLight ? '0 4px 14px rgba(15, 23, 42, 0.08)' : '0 4px 14px rgba(0, 0, 0, 0.28)'} !important;
        box-sizing: border-box !important;
        position: relative !important;
        overflow-x: clip !important;
        overflow-y: visible !important;
      }
      .agy-shell [data-testid="agent-response"] .md-table-bleed,
      .agy-shell [data-testid="agent-response"] .md-table-host {
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        margin-inline: 0 !important;
        left: auto !important;
        right: auto !important;
        transform: none !important;
        box-sizing: border-box !important;
      }
      .agy-shell [data-testid="agent-response"] .md-table-scroll,
      .agy-shell [data-testid="agent-response"] .agy-table-scroll {
        display: block !important;
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        overflow-x: auto !important;
        overflow-y: hidden !important;
        padding-left: 0 !important;
        padding-right: 0 !important;
        padding-bottom: 2px !important;
        box-sizing: border-box !important;
        scrollbar-width: auto !important;
        scrollbar-color: auto !important;
      }
      .agy-shell [data-testid="agent-response"] .md-table-frame {
        width: fit-content !important;
        min-width: 100% !important;
        max-width: none !important;
        margin: 0 !important;
        transform: none !important;
        box-sizing: border-box !important;
      }
      .agy-shell [data-testid="agent-response"] :is(.md-math-display, .katex-display) {
        display: block !important;
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        overflow-x: auto !important;
        overflow-y: hidden !important;
        padding-bottom: 4px !important;
        box-sizing: border-box !important;
        scrollbar-width: auto !important;
        scrollbar-color: auto !important;
      }
      .agy-shell [data-testid="agent-response"] :not(.md-math-display):not(.katex-display) > .katex {
        display: inline-block !important;
        max-width: 100% !important;
        overflow-x: auto !important;
        overflow-y: hidden !important;
        vertical-align: middle !important;
        box-sizing: border-box !important;
        scrollbar-width: auto !important;
        scrollbar-color: auto !important;
      }
      .agy-shell [data-testid="agent-response"] :is(.md-table-scroll, .agy-table-scroll, .md-math-display, .katex-display, :not(.md-math-display):not(.katex-display) > .katex)::-webkit-scrollbar {
        height: 8px !important;
        display: block !important;
      }
      .agy-shell [data-testid="agent-response"] :is(.md-table-scroll, .agy-table-scroll, .md-math-display, .katex-display, :not(.md-math-display):not(.katex-display) > .katex)::-webkit-scrollbar-track {
        background: ${isLight ? 'rgba(15, 23, 42, 0.06)' : 'rgba(255, 255, 255, 0.06)'} !important;
        border-radius: 9999px !important;
      }
      .agy-shell [data-testid="agent-response"] :is(.md-table-scroll, .agy-table-scroll, .md-math-display, .katex-display, :not(.md-math-display):not(.katex-display) > .katex)::-webkit-scrollbar-thumb {
        background: ${isLight ? 'rgba(15, 23, 42, 0.34)' : 'rgba(148, 163, 184, 0.48)'} !important;
        border-radius: 9999px !important;
      }
      .agy-shell [data-testid="agent-response"] :is(.md-table-scroll, .agy-table-scroll, .md-math-display, .katex-display, :not(.md-math-display):not(.katex-display) > .katex)::-webkit-scrollbar-thumb:hover {
        background: ${isLight ? 'rgba(15, 23, 42, 0.54)' : 'rgba(148, 163, 184, 0.72)'} !important;
      }
      .agy-shell [data-testid="agent-response"] table {
        width: 100% !important;
        min-width: 100% !important;
        max-width: none !important;
        margin: 0 !important;
        table-layout: auto !important;
        box-sizing: border-box !important;
      }
      .agy-shell [data-testid="agent-response"] :is(th, td) {
        max-width: none !important;
        white-space: normal !important;
        word-break: normal !important;
        overflow-wrap: break-word !important;
        padding: 8px 12px !important;
      }
      .agy-shell [data-testid="agent-response"] :is(td, th) .inline-pill-wrap {
        min-width: 0 !important;
      }
      ${isLight ? `
      .agy-shell [data-main-content-body="true"],
      .agy-shell [data-testid="agent-response"] :is(p, li, span, code, h1, h2, h3, h4, strong, td, th) {
        color: ${uiInk};
      }
      ` : ''}
      .agy-shell [data-main-content-body="true"] h1,
      .agy-shell [data-main-content-body="true"] h2 {
        text-shadow: ${isLight ? 'none' : '0 2px 10px rgba(0, 0, 0, 0.85)'};
      }
    ` : '';

    const useUnifiedGlass = Boolean(st.wpEnabled && wpUrl && mainTheme.unifiedGlass && !hasLiveVideo);
    if (useUnifiedGlass && typeof syncShellMetrics === 'function') {
      syncShellMetrics();
    }
    if (useUnifiedGlass) {
      const effectiveBlur = Number.isFinite(st.glassBlur) ? `${st.glassBlur}px` : (mainTheme.headerBlur || '3px');
      syncPrebakedGlass(wpUrl, overlayRgb, overlayAlpha, mainTheme.headerBg || '', effectiveBlur);
    } else {
      syncPrebakedGlass(null);
    }

    const sidePanelCss = st.wpEnabled ? `
      ${useUnifiedGlass ? `
      .agy-shell[data-agy-side-glass="1"]::before {
        clip-path: polygon(
          evenodd,
          0 0,
          100% 0,
          100% var(--agy-hdr-h, 75px),
          var(--agy-sidebar-w, 256px) var(--agy-hdr-h, 75px),
          var(--agy-sidebar-w, 256px) 100%,
          0 100%,
          0 0,
          var(--agy-side-l, 100%) var(--agy-side-t, 75px),
          var(--agy-side-r, 100%) var(--agy-side-t, 75px),
          var(--agy-side-r, 100%) var(--agy-side-b, 100%),
          var(--agy-side-l, 100%) var(--agy-side-b, 100%),
          var(--agy-side-l, 100%) var(--agy-side-t, 75px)
        ) !important;
      }
      ` : ''}
      body:not([data-has-browser-hole="true"]) .agy-shell [data-side-panel-body="true"]:not([data-has-browser-hole="true"]):not(:has([data-browser-hole]:not([data-browser-hole="false"]))) {
        background: ${mainTheme.aiCardBg || `rgba(${overlayRgb}, 0.72)`} !important;
        ${isLight ? `color: ${uiInk} !important;` : ''}
        backdrop-filter: none !important;
        border-left: 1px solid ${mainTheme.aiCardBorder || (isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.14)')} !important;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04) !important;
      }
      body:not([data-has-browser-hole="true"]) .agy-shell [data-side-panel-body="true"]:not([data-has-browser-hole="true"]):not(:has([data-browser-hole]:not([data-browser-hole="false"]))) pre {
        background: ${preCodeBg} !important;
        border: 1px solid ${mainTheme.aiCardBorder || (isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.14)')} !important;
        border-radius: 10px !important;
      }
      .agy-shell [data-side-panel-body="true"] :is(h1, h2, h3, h4) {
        ${isLight ? `color: ${uiInk} !important;` : ''}
        text-shadow: ${isLight ? 'none' : '0 1px 6px rgba(0, 0, 0, 0.85)'};
      }
    ` : '';

    const headerCss = mainTheme.headerBg ? `
      ${(useUnifiedGlass || hasLiveVideo) ? `
      .agy-shell {
        position: relative !important;
      }
      .agy-shell > div:first-of-type {
        position: relative !important;
        z-index: 3 !important;
      }
      .agy-shell > div:not(:first-of-type) {
        position: relative !important;
        z-index: 2 !important;
      }
      ` : ''}
      ${useUnifiedGlass ? `
      .agy-shell::before {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 1;
        pointer-events: none;
        background-color: ${mainTheme.headerBg};
        background-image: var(--agy-l-glass-bg, none);
        background-size: cover;
        background-position: ${bgPosition};
        background-repeat: no-repeat;
        backdrop-filter: none !important;
        will-change: transform;
        clip-path: polygon(
          0 0,
          100% 0,
          100% var(--agy-hdr-h, 75px),
          var(--agy-sidebar-w, 256px) var(--agy-hdr-h, 75px),
          var(--agy-sidebar-w, 256px) 100%,
          0 100%
        );
      }
      .agy-shell [class*="@container/titlebar"] {
        background: transparent !important;
        backdrop-filter: none !important;
        border-bottom: 1px solid ${mainTheme.headerBorder || 'rgba(56, 189, 248, 0.10)'} !important;
      }
      ` : `
      .agy-shell [class*="@container/titlebar"] {
        background: ${mainTheme.headerBg} !important;
        backdrop-filter: none !important;
        border-bottom: 1px solid ${mainTheme.headerBorder || 'rgba(56, 189, 248, 0.15)'} !important;
      }
      `}
      .agy-shell [class*="@container/titlebar"] [data-testid="breadcrumb-segment"],
      .agy-shell [class*="@container/titlebar"] [data-testid="pane-titlebar-toolbar"] button,
      .agy-shell [class*="@container/titlebar"] [data-testid="pane-titlebar-toolbar"] span {
        color: ${uiInk} !important;
        text-shadow: ${uiShadow};
      }
      .agy-shell [class*="@container/titlebar"] [data-testid="pane-titlebar-toolbar"] button.border {
        background: ${isLight ? 'rgba(255, 255, 255, 0.56)' : 'rgba(6, 11, 24, 0.36)'} !important;
        border-color: ${pillBorder} !important;
      }
    ` : '';

    const sidebarOuterCss = useUnifiedGlass ? `
      .agy-shell aside,
      .agy-shell [data-sidebar="true"],
      .agy-shell .bg-sidebar:not(.surface-opaque) {
        background: transparent !important;
        backdrop-filter: none !important;
      }
    ` : `
      .agy-shell aside,
      .agy-shell [data-sidebar="true"],
      .agy-shell .bg-sidebar:not(.surface-opaque) {
        background: ${sidebarBg} !important;
        backdrop-filter: none !important;
      }
    `;

    const frameRadiusPx = st.bubbleRadius >= 6 ? st.bubbleRadius : (bubbleTheme.isScroll ? 6 : 14);
    const innerRadiusPx = st.bubbleRadius >= 6 ? Math.max(4, st.bubbleRadius - 1) : (bubbleTheme.isScroll ? 5 : 13);

    const typographyVars = [
      st.chatFont ? `--agy-chat-font: ${st.chatFont}, system-ui, -apple-system, sans-serif;` : '',
      st.chatFontSize >= 13 ? `--agy-chat-font-size: ${st.chatFontSize}px;` : '',
      st.bubbleRadius >= 6 ? `--agy-bubble-radius: ${st.bubbleRadius}px;` : ''
    ].filter(Boolean).join(' ');

    const typographyCss = `
      ${typographyVars ? `.agy-shell { ${typographyVars} }` : ''}
      ${st.chatFont ? `
      .agy-shell [data-testid="agent-response"],
      .agy-shell .agy-user-bubble {
        font-family: var(--agy-chat-font) !important;
      }
      .agy-shell [data-testid="agent-response"] :is(p, li, td, th, blockquote, h1, h2, h3, h4),
      .agy-shell .agy-user-bubble :not(code):not(pre) {
        font-family: var(--agy-chat-font) !important;
      }
      ` : ''}
      ${st.chatFontSize >= 13 ? `
      .agy-shell [data-testid="agent-response"],
      .agy-shell [data-testid="agent-response"] :is(p, li, td, th),
      .agy-shell .agy-user-bubble {
        font-size: var(--agy-chat-font-size) !important;
      }
      ` : ''}
    `;

    // Composer Living Aura: 5 GPU-safe styles (>= 2.8s gentle cycle), compositor-only, zero live blur
    const auraStyle = st.composerAuraStyle || 'arcane_orbit';
    const auraP = mainTheme.primary || '#fbbf24';
    const auraS = mainTheme.secondary || '#38bdf8';
    const auraGlow = mainTheme.glow || 'rgba(251,191,36,0.28)';
    const auraGlow2 = mainTheme.secondaryGlow || auraGlow || 'rgba(56,189,248,0.22)';
    const auraTargets = '.surface-composer[data-agy-working="1"] > .surface-composer-card, .surface-composer[data-agy-aura-preview="1"] > .surface-composer-card, .agy-aura-live-preview';
    const auraAfterTargets = '.surface-composer[data-agy-working="1"] > .surface-composer-card::after, .surface-composer[data-agy-aura-preview="1"] > .surface-composer-card::after, .agy-aura-live-preview::after';
    let auraVariantCss = `
      ${auraAfterTargets} {
        box-shadow: inset 0 0 0 1.5px ${auraP}, inset 0 0 18px ${auraGlow}, 0 0 14px ${auraGlow2};
        opacity: 0.52;
      }
      @media (prefers-reduced-motion: no-preference) {
        @keyframes agyComposerAuraPulse {
          0%, 100% { opacity: 0.28; transform: scale(1); }
          50% { opacity: 0.94; transform: scale(1.003); }
        }
        ${auraAfterTargets} {
          will-change: opacity, transform;
          animation: agyComposerAuraPulse 2.8s ease-in-out infinite;
        }
      }
    `;
    const auraOverlayCss = `
      #agy-aura-overlay {
        position: fixed;
        top: 0;
        left: 0;
        pointer-events: none;
        z-index: 41;
        padding: 2px;
        box-sizing: border-box;
        overflow: hidden;
        contain: strict;
        opacity: 0;
        transition: opacity 0.2s ease;
        -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
        -webkit-mask-composite: xor;
        mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
        mask-composite: exclude;
      }
      #agy-aura-overlay[data-active="1"] { opacity: 0.94; }
      #agy-aura-overlay .agy-aura-rotor {
        position: absolute;
        top: 50%;
        left: 50%;
        pointer-events: none;
        will-change: transform;
      }
      #agy-aura-overlay[data-style="arcane_orbit"] .agy-aura-rotor {
        width: var(--agy-aura-d, 900px);
        height: var(--agy-aura-d, 900px);
        background: conic-gradient(from 0deg, transparent 0deg, ${auraP} 52deg, #ffffff 84deg, ${auraS} 126deg, transparent 196deg, ${auraP} 282deg, transparent 360deg);
        transform: translate3d(-50%, -50%, 0) rotate(0deg);
      }
      #agy-aura-overlay[data-style="spell_shimmer"] .agy-aura-rotor {
        width: 240%;
        height: 100%;
        top: 0;
        left: -70%;
        background: linear-gradient(110deg, transparent 18%, ${auraP} 38%, #ffffff 50%, ${auraS} 62%, transparent 82%);
        transform: translate3d(42%, 0, 0);
      }
      @media (prefers-reduced-motion: no-preference) {
        @keyframes agyAuraRotorSpin {
          0% { transform: translate3d(-50%, -50%, 0) rotate(0deg); }
          100% { transform: translate3d(-50%, -50%, 0) rotate(360deg); }
        }
        @keyframes agyAuraBeamSlide {
          0% { transform: translate3d(42%, 0, 0); opacity: 0.72; }
          50% { opacity: 1; }
          100% { transform: translate3d(-42%, 0, 0); opacity: 0.72; }
        }
        #agy-aura-overlay[data-active="1"][data-style="arcane_orbit"] .agy-aura-rotor {
          animation: agyAuraRotorSpin 3.6s linear infinite;
        }
        #agy-aura-overlay[data-active="1"][data-style="spell_shimmer"] .agy-aura-rotor {
          animation: agyAuraBeamSlide 3.0s ease-in-out infinite;
        }
      }
      #agy-aura-overlay[data-paused="1"] .agy-aura-rotor {
        animation-play-state: paused !important;
      }
    `;
    if (auraStyle === 'arcane_orbit') {
      auraVariantCss = `
        ${auraTargets} {
          box-shadow: 0 0 18px ${auraGlow}, 0 0 26px ${auraGlow2} !important;
        }
        .agy-aura-live-preview::after {
          inset: -1.5px;
          padding: 2px;
          background: conic-gradient(from 35deg, transparent 0deg, ${auraP} 52deg, #ffffff 84deg, ${auraS} 126deg, transparent 196deg, ${auraP} 282deg, transparent 360deg);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          mask-composite: exclude;
          opacity: 0.92;
        }
        ${auraOverlayCss}
      `;
    } else if (auraStyle === 'spell_shimmer') {
      auraVariantCss = `
        ${auraTargets} {
          box-shadow: 0 0 16px ${auraGlow}, inset 0 0 10px ${auraGlow2} !important;
        }
        .agy-aura-live-preview::after {
          inset: -1.5px;
          padding: 2px;
          background: linear-gradient(110deg, transparent 10%, ${auraP} 34%, #ffffff 50%, ${auraS} 66%, transparent 90%);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          mask-composite: exclude;
          opacity: 0.92;
        }
        ${auraOverlayCss}
      `;
    } else if (auraStyle === 'runic_pulse') {
      auraVariantCss = `
        ${auraAfterTargets} {
          box-shadow: inset 0 0 0 1.6px ${auraP}, inset 0 0 22px ${auraGlow}, 0 0 18px ${auraGlow2};
          opacity: 0.82;
        }
        @media (prefers-reduced-motion: no-preference) {
          @keyframes agyAuraRunicShift {
            0%, 100% { opacity: 0.46; }
            50% { opacity: 0.98; }
          }
          ${auraAfterTargets} {
            will-change: opacity;
            animation: agyAuraRunicShift 3.2s ease-in-out infinite;
          }
        }
      `;
    } else if (auraStyle === 'ember_forge') {
      auraVariantCss = `
        ${auraAfterTargets} {
          background: linear-gradient(0deg, rgba(249, 115, 22, 0.24) 0%, rgba(251, 191, 36, 0.08) 38%, transparent 72%);
          box-shadow: inset 0 -2px 14px rgba(249, 115, 22, 0.45), inset 0 0 0 1.5px rgba(251, 146, 60, 0.78), 0 4px 18px rgba(234, 88, 12, 0.34);
          opacity: 0.65;
        }
        @media (prefers-reduced-motion: no-preference) {
          @keyframes agyAuraEmberForge {
            0%, 100% { opacity: 0.42; transform: scale(1); }
            50% { opacity: 0.96; transform: scale(1.002); }
          }
          ${auraAfterTargets} {
            will-change: opacity, transform;
            animation: agyAuraEmberForge 3.0s ease-in-out infinite;
          }
        }
      `;
    }
    const composerAuraCss = st.composerAura ? `
      ${auraTargets} {
        position: relative !important;
      }
      ${auraAfterTargets} {
        content: "";
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
        z-index: 3;
        backdrop-filter: none !important;
      }
      ${auraVariantCss}
    ` : '';

    const nextCss = `
      ${wpCss}
      ${sidebarOuterCss}
      .agy-shell .bg-sidebar:not(.surface-opaque) .bg-sidebar:not(.surface-opaque),
      .agy-shell [data-sidebar="true"] .bg-sidebar:not(.surface-opaque),
      .agy-shell .bg-sidebar:not(.surface-opaque) [class*="group/headerbtn"],
      .agy-shell .bg-sidebar:not(.surface-opaque) [class*="group/section-header"] {
        background: transparent !important;
        backdrop-filter: none !important;
      }
      .agy-shell .surface-opaque.bg-sidebar,
      .agy-shell .surface-opaque.border-menu-border {
        background: ${modalBg} !important;
        border-color: ${mainTheme.borderColor} !important;
        box-shadow: 0 12px 32px rgba(0, 0, 0, ${isLight ? '0.18' : '0.65'}) !important;
        backdrop-filter: none !important;
      }
      .agy-shell .bg-sidebar .agy-scrolled > .w-full.relative > .bg-sidebar[style*="position: sticky"] {
        opacity: 0 !important;
        pointer-events: none !important;
        transition: opacity 0.14s ease !important;
      }
      .agy-shell .bg-sidebar [class*="group/headerbtn"]:hover,
      .agy-shell .bg-sidebar a:hover {
        background: ${sidebarHoverBg} !important;
      }
      ${sidebarEnhanceCss}
      ${aiCardCss}
      ${sidePanelCss}
      ${avatarCss}
      ${headerCss}
      ${typographyCss}
      ${composerAuraCss}

      .agy-button-custom.border.border-border {
        background: ${btnBg} !important;
        border-color: ${mainTheme.borderColor} !important;
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.3) !important;
      }

      .agy-user-bubble-frame {
        min-width: 120px !important;
        min-height: 42px !important;
        background: ${bubbleTheme.frameBg} !important;
        border-radius: ${frameRadiusPx}px !important;
        box-shadow: 0 4px 18px rgba(0, 0, 0, 0.45), 0 0 12px ${bubbleTheme.glow} !important;
        position: relative !important;
        overflow: visible !important;
        padding: 1.2px !important;
      }

      .agy-user-bubble-frame::after {
        content: "";
        position: absolute;
        top: 3px;
        left: 3px;
        width: ${bubbleTheme.isOrnament ? '16px' : '14px'};
        height: ${bubbleTheme.isOrnament ? '16px' : '14px'};
        background-image: url("${cornerFiligreeUrl}");
        background-size: contain;
        background-repeat: no-repeat;
        pointer-events: none;
        opacity: ${bubbleTheme.isOrnament ? '0.85' : '0.65'};
      }

      .agy-user-bubble {
        background: ${bubbleTheme.bg} !important;
        border-radius: ${innerRadiusPx}px !important;
        padding: 8px 16px !important;
        color: ${bubbleTheme.textColor} !important;
        border: ${innerBubbleBorder} !important;
        overflow: visible !important;
        font-weight: 450 !important;
      }

      .agy-user-bubble * {
        color: ${bubbleTheme.textColor} !important;
      }

      .surface-composer {
        background: ${inputOuterBorder} !important;
        border-radius: 16px !important;
        padding: 1.5px !important;
        box-shadow: 0 6px 24px rgba(0, 0, 0, 0.5), 0 0 14px ${bubbleTheme.glow} !important;
        position: relative !important;
      }

      .surface-composer-card {
        background: ${inputCardBg} !important;
        backdrop-filter: none !important;
        border-radius: 14.5px !important;
        border: ${bubbleTheme.innerBorder || '1px solid rgba(255, 255, 255, 0.07)'} !important;
      }

      .surface-composer [data-testid="project-selector-trigger"],
      .surface-composer [data-testid="branch-pill-trigger"],
      .surface-composer [aria-label="Select Environment"],
      .surface-composer > :not(.surface-composer-card) [data-testid="input-box-bottom-toolbar"] button,
      .surface-composer > :not(.surface-composer-card) [data-testid="input-box-bottom-toolbar"] [role="button"] {
        background: ${pillBg} !important;
        color: ${pillText} !important;
        border: 1px solid ${pillBorder} !important;
        border-radius: 9999px !important;
        font-weight: 500 !important;
        box-shadow: 0 1px 6px rgba(0, 0, 0, 0.25) !important;
        margin: 1px 2px !important;
        transition: background-color 0.15s ease, border-color 0.15s ease !important;
      }
      .surface-composer [data-testid="branch-pill-trigger"],
      .surface-composer [aria-label="Select Environment"],
      .surface-composer > :not(.surface-composer-card) [data-testid="input-box-bottom-toolbar"] button:not([data-testid="project-selector-trigger"]),
      .surface-composer > :not(.surface-composer-card) [data-testid="input-box-bottom-toolbar"] [role="button"]:not([data-testid="project-selector-trigger"]) {
        padding-left: 8px !important;
        padding-right: 7px !important;
        gap: 4px !important;
      }
      .surface-composer [data-testid="project-selector-trigger"]:hover,
      .surface-composer [data-testid="branch-pill-trigger"]:hover,
      .surface-composer [aria-label="Select Environment"]:hover,
      .surface-composer > :not(.surface-composer-card) [data-testid="input-box-bottom-toolbar"] button:hover,
      .surface-composer > :not(.surface-composer-card) [data-testid="input-box-bottom-toolbar"] [role="button"]:hover {
        background: ${pillHoverBg} !important;
        border-color: ${mainTheme.borderColor} !important;
        color: ${pillText} !important;
      }
      .surface-composer [data-testid="project-selector-trigger"] *,
      .surface-composer [data-testid="branch-pill-trigger"] *,
      .surface-composer [aria-label="Select Environment"] *,
      .surface-composer > :not(.surface-composer-card) [data-testid="input-box-bottom-toolbar"] button *,
      .surface-composer > :not(.surface-composer-card) [data-testid="input-box-bottom-toolbar"] [role="button"] * {
        color: ${pillText} !important;
      }
      .surface-composer > :not(.surface-composer-card) [data-testid="input-box-bottom-toolbar"] .ml-auto > * {
        background: ${pillBg} !important;
        color: ${pillText} !important;
        border-radius: 9999px !important;
        padding: 2px 8px !important;
      }

      ${bubbleStickerCss}
      ${inputStickerCss}
      ${(_AGY.mod.frames && typeof _AGY.mod.frames.buildFramesCss === 'function')
        ? _AGY.mod.frames.buildFramesCss(st, mainTheme, bubbleTheme, { frameRadiusPx, innerRadiusPx, isLight, hasAgentAvatar: Boolean(effectiveAgentAvatar), avAgentSize })
        : ''}

      @media (max-width: 640px) {
        ${st.userFrameStyle === 'theme' ? '.agy-user-bubble-frame::before,' : ''}
        .surface-composer::before {
          transform: scale(0.78);
          transform-origin: bottom right;
        }
      }

      .settings-modal-container {
        background: ${modalBg} !important;
        border: 1px solid ${mainTheme.borderColor} !important;
        box-shadow: 0 12px 48px rgba(0, 0, 0, 0.75), 0 0 24px ${mainTheme.glow} !important;
        backdrop-filter: none !important;
      }

      #agy-custom-theme-modal-dialog {
        background: ${modalBg} !important;
        border-color: ${mainTheme.borderColor} !important;
        box-shadow: 0 24px 64px rgba(0, 0, 0, ${isLight ? '0.28' : '0.88'}), 0 0 32px ${mainTheme.glow} !important;
      }
      #agy-custom-theme-modal-header {
        background: ${mainTheme.modalHeaderBg || (isLight ? 'rgba(241, 245, 249, 0.94)' : 'rgba(22, 16, 14, 0.88)')} !important;
      }
      #agy-custom-theme-badge {
        color: ${mainTheme.primary} !important;
        border-color: ${mainTheme.borderColor} !important;
        background: ${mainTheme.glow} !important;
      }
      #agy-custom-theme-sidebar-btn svg {
        color: ${mainTheme.primary} !important;
      }
    `.replace(/\s*\n\s*/g, ' ').replace(/\s{2,}/g, ' ').trim();
    if (nextCss !== lastAppliedCss || styleEl.textContent !== nextCss) {
      lastAppliedCss = nextCss;
      styleEl.textContent = nextCss;
    }

    const shell = document.querySelector('.agy-shell');
    if (_AGY.mod.fx && typeof _AGY.mod.fx.sync === 'function') {
      try { _AGY.mod.fx.sync(st, mainTheme, shell); } catch (e) {}
    }
    if (_AGY.mod.companion && typeof _AGY.mod.companion.sync === 'function') {
      try { _AGY.mod.companion.sync(st, mainTheme); } catch (e) {}
    }
    if (_AGY.mod.frames && typeof _AGY.mod.frames.syncAiWalkers === 'function') {
      try { _AGY.mod.frames.syncAiWalkers(st); } catch (e) {}
    }
    syncTriggerButtonLabels();
    if (_AGY.mod.studio && typeof _AGY.mod.studio.sync === 'function') {
      try { _AGY.mod.studio.sync(st); } catch (e) {}
    }
    syncWorkingAttribute(st);
    syncTitleBarOverlay(st);
    scheduleTitleBarSync(st);
    return st;
  }

  const AURA_OVERLAY_ID = 'agy-aura-overlay';
  let auraPreviewTimer = 0;
  let auraOverlayRo = null;
  let auraObservedCard = null;
  let auraPosRaf = 0;

  function destroyAuraOverlay() {
    if (auraPosRaf) { cancelAnimationFrame(auraPosRaf); auraPosRaf = 0; }
    if (auraOverlayRo) { try { auraOverlayRo.disconnect(); } catch (e) {} auraOverlayRo = null; }
    auraObservedCard = null;
    const el = document.getElementById(AURA_OVERLAY_ID);
    if (el) el.remove();
  }

  function scheduleAuraOverlaySync() {
    if (auraPosRaf) return;
    auraPosRaf = requestAnimationFrame(() => {
      auraPosRaf = 0;
      syncAuraOverlay();
    });
  }

  function syncAuraOverlay(stOverride) {
    const st = stOverride || getState();
    const style = st.composerAuraStyle || 'arcane_orbit';
    const wantOverlay = Boolean(st.composerAura && (style === 'arcane_orbit' || style === 'spell_shimmer'));
    if (!wantOverlay) {
      destroyAuraOverlay();
      return;
    }
    const composer = document.querySelector('.surface-composer');
    const card = composer ? composer.querySelector(':scope > .surface-composer-card') : null;
    const isActive = Boolean(composer && card && (composer.dataset.agyWorking === '1' || composer.dataset.agyAuraPreview === '1'));
    let overlay = document.getElementById(AURA_OVERLAY_ID);
    if (!isActive) {
      if (overlay) {
        overlay.dataset.active = '0';
        overlay.style.display = 'none';
      }
      return;
    }
    if (!overlay && document.body) {
      overlay = document.createElement('div');
      overlay.id = AURA_OVERLAY_ID;
      overlay.setAttribute('aria-hidden', 'true');
      const rotor = document.createElement('span');
      rotor.className = 'agy-aura-rotor';
      overlay.appendChild(rotor);
      document.body.appendChild(overlay);
    }
    if (!overlay) return;
    if (typeof ResizeObserver !== 'undefined') {
      if (!auraOverlayRo) auraOverlayRo = new ResizeObserver(scheduleAuraOverlaySync);
      if (auraObservedCard !== card) {
        try { if (auraObservedCard) auraOverlayRo.unobserve(auraObservedCard); } catch (e) {}
        try { auraOverlayRo.observe(card); auraObservedCard = card; } catch (e) {}
      }
    }
    const r = card.getBoundingClientRect();
    if (r.width < 20 || r.height < 12) {
      overlay.dataset.active = '0';
      overlay.style.display = 'none';
      return;
    }
    const left = (r.left - 1.5).toFixed(1);
    const top = (r.top - 1.5).toFixed(1);
    const w = (r.width + 3).toFixed(1);
    const h = (r.height + 3).toFixed(1);
    const diag = Math.ceil(Math.hypot(r.width + 3, r.height + 3)) + 16;
    const shell = document.querySelector('.agy-shell');
    const paused = Boolean(document.hidden || (shell && shell.dataset && shell.dataset.agyMotionPaused === '1'));
    overlay.style.display = 'block';
    overlay.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    overlay.style.width = `${w}px`;
    overlay.style.height = `${h}px`;
    overlay.style.borderRadius = getComputedStyle(card).borderRadius || '14.5px';
    overlay.style.setProperty('--agy-aura-d', `${diag}px`);
    if (overlay.dataset.style !== style) overlay.dataset.style = style;
    if (overlay.dataset.paused !== (paused ? '1' : '0')) overlay.dataset.paused = paused ? '1' : '0';
    if (overlay.dataset.active !== '1') overlay.dataset.active = '1';
  }

  function triggerAuraPreview() {
    const composer = document.querySelector('.surface-composer');
    if (!composer) return false;
    if (auraPreviewTimer) {
      clearTimeout(auraPreviewTimer);
      auraPreviewTimer = 0;
    }
    composer.dataset.agyAuraPreview = '1';
    syncAuraOverlay();
    auraPreviewTimer = setTimeout(() => {
      auraPreviewTimer = 0;
      const cur = document.querySelector('.surface-composer');
      if (cur && cur.dataset.agyAuraPreview) delete cur.dataset.agyAuraPreview;
      syncAuraOverlay();
    }, 4000);
    return true;
  }

  function previewFx(kind) {
    if (kind === 'aura') return triggerAuraPreview();
    if (_AGY.mod.fx && typeof _AGY.mod.fx.triggerPreview === 'function') {
      return _AGY.mod.fx.triggerPreview(kind);
    }
    return false;
  }

  function syncWorkingAttribute(stOverride) {
    const st = stOverride || getState();
    const composer = document.querySelector('.surface-composer');
    if (!composer) {
      syncAuraOverlay(st);
      return;
    }
    if (!st.composerAura && !st.companionEnabled && !st.aiDonePulse) {
      if (composer.dataset.agyWorking) delete composer.dataset.agyWorking;
      syncAuraOverlay(st);
      return;
    }
    const wasWorking = composer.dataset.agyWorking === '1';
    const working = Boolean(document.querySelector('[data-testid="input-cancel-button"], [data-testid="status-loading-spinner"]'));
    if (working) {
      if (!wasWorking) composer.dataset.agyWorking = '1';
    } else if (wasWorking) {
      delete composer.dataset.agyWorking;
      if (st.aiDonePulse && _AGY.mod.fx && typeof _AGY.mod.fx.triggerDonePulse === 'function') {
        try { _AGY.mod.fx.triggerDonePulse(); } catch (e) {}
      }
    }
    syncAuraOverlay(st);
  }

  function syncTitleBarOverlay(stOverride) {
    const st = stOverride || getState();
    const activeTh = getEffectiveTheme(st);
    if (window.electronNative && typeof window.electronNative.setTitleBarOverlay === 'function') {
      try {
        window.electronNative.setTitleBarOverlay({
          color: st.wpEnabled ? '#00000000' : '#111114',
          symbolColor: (st.wpEnabled && activeTh.isLight) ? '#0f172a' : '#f8fafc'
        });
      } catch (e) {}
    }
  }

  function clearTitleBarTimers() {
    if (Array.isArray(window.__AGY_TBO_TIMERS__)) {
      window.__AGY_TBO_TIMERS__.forEach((id) => clearTimeout(id));
    }
    window.__AGY_TBO_TIMERS__ = [];
  }

  function scheduleTitleBarSync(stOverride) {
    clearTitleBarTimers();
    const st = stOverride || getState();
    syncTitleBarOverlay(st);
    [300, 900, 2000, 4000, 7000].forEach((ms) => {
      window.__AGY_TBO_TIMERS__.push(setTimeout(() => syncTitleBarOverlay(), ms));
    });
  }

  function openStudio() {
    if (_AGY.mod.studio && typeof _AGY.mod.studio.open === 'function') {
      _AGY.mod.studio.open();
    }
  }

  function removeCustomTheme() {
    clearTitleBarTimers();
    destroyAuraOverlay();
    if (window.__AGY_TICK_TIMER__) {
      clearTimeout(window.__AGY_TICK_TIMER__);
      window.__AGY_TICK_TIMER__ = 0;
    }
    if (window.__AGY_TICK_RAF__) {
      cancelAnimationFrame(window.__AGY_TICK_RAF__);
      window.__AGY_TICK_RAF__ = 0;
    }
    if (window.__AGY_SHELL_RAF__) {
      cancelAnimationFrame(window.__AGY_SHELL_RAF__);
      window.__AGY_SHELL_RAF__ = 0;
    }
    if (window.__AGY_MODAL_OBSERVER__) {
      try { window.__AGY_MODAL_OBSERVER__.disconnect(); } catch (e) {}
      window.__AGY_MODAL_OBSERVER__ = null;
    }
    if (window.__AGY_SHELL_RO__) {
      try { window.__AGY_SHELL_RO__.disconnect(); } catch (e) {}
      window.__AGY_SHELL_RO__ = null;
    }
    if (window.__AGY_SCROLL_AC__) {
      try { window.__AGY_SCROLL_AC__.abort(); } catch (e) {}
      window.__AGY_SCROLL_AC__ = null;
    }
    if (_AGY.mod.fx && typeof _AGY.mod.fx.destroy === 'function') {
      try { _AGY.mod.fx.destroy(); } catch (e) {}
    }
    if (_AGY.mod.companion && typeof _AGY.mod.companion.destroy === 'function') {
      try { _AGY.mod.companion.destroy(); } catch (e) {}
    }
    if (_AGY.mod.frames && typeof _AGY.mod.frames.destroyAiWalkers === 'function') {
      try { _AGY.mod.frames.destroyAiWalkers(); } catch (e) {}
    }
    if (_AGY.mod.studio && typeof _AGY.mod.studio.destroy === 'function') {
      try { _AGY.mod.studio.destroy(); } catch (e) {}
    }
    window.__AGY_LAST_GLASS__ = null;
    cachedState = null;
    lastAppliedCss = '';
    window.__AGY_HOLE_EL__ = null;
    window.__AGY_SIDE_EL__ = null;
    window.__AGY_SIDEBAR_PANE_EL__ = null;
    [
      'antigravity-custom-theme-active',
      'agy-custom-theme-sidebar-btn',
      'agy-custom-theme-settings-btn',
      'agy-custom-theme-modal-backdrop',
      'agy-custom-theme-modal-dialog',
      'agy-studio-style'
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });
    document.querySelectorAll('[data-agy-scroll-bound]').forEach((el) => {
      delete el.dataset.agyScrollBound;
      el.classList.remove('agy-scrolled');
    });
    document.querySelectorAll('[data-agy-working], [data-agy-aura-preview]').forEach((el) => {
      delete el.dataset.agyWorking;
      delete el.dataset.agyAuraPreview;
    });
    if (auraPreviewTimer) {
      clearTimeout(auraPreviewTimer);
      auraPreviewTimer = 0;
    }
    const shell = document.querySelector('.agy-shell');
    if (shell) {
      delete shell.dataset.agyHoleActive;
      delete shell.dataset.agySideGlass;
      delete shell.dataset.agyTboMounted;
      [
        '--agy-hole-clip', '--agy-l-glass-bg', '--agy-sidebar-w', '--agy-hdr-h',
        '--agy-side-l', '--agy-side-t', '--agy-side-r', '--agy-side-b',
        '--agy-chat-font', '--agy-chat-font-size', '--agy-bubble-radius'
      ].forEach((prop) => {
        shell.style.removeProperty(prop);
      });
    }
    if (window.electronNative && typeof window.electronNative.setTitleBarOverlay === 'function') {
      try {
        window.electronNative.setTitleBarOverlay({ color: '#111114', symbolColor: '#f8fafc' });
      } catch (e) {}
    }
    lastAppliedCss = '';
  }

  function tr(key, fallback) {
    if (typeof _AGY.t === 'function') {
      const val = _AGY.t(key);
      if (val && val !== key) return val;
    }
    return fallback;
  }

  function syncTriggerButtonLabels() {
    const sidebarBtn = document.getElementById('agy-custom-theme-sidebar-btn');
    if (sidebarBtn) {
      const label = tr('sidebar.button', 'Custom Theme');
      sidebarBtn.title = tr('sidebar.title', `${label} (Ctrl+Alt+T)`);
      const span = sidebarBtn.querySelector('span');
      if (span) span.textContent = label;
    }
    const settingsBtn = document.getElementById('agy-custom-theme-settings-btn');
    if (settingsBtn) {
      const span = settingsBtn.querySelector('span');
      if (span) span.textContent = tr('settings.openStudio', 'Open Custom Theme Studio');
    }
  }

  function createSidebarTriggerButton() {
    const label = tr('sidebar.button', 'Custom Theme');
    const btn = document.createElement('button');
    btn.id = 'agy-custom-theme-sidebar-btn';
    btn.type = 'button';
    btn.title = tr('sidebar.title', `${label} (Ctrl+Alt+T)`);
    btn.className = 'w-full flex items-center gap-2.5 px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground rounded-lg transition-colors cursor-pointer select-none';
    btn.style.cssText = 'text-align: left;';
    btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg><span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(label)}</span>`;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openStudio();
    });
    return btn;
  }

  function injectMainSidebarButton() {
    if (document.getElementById('agy-custom-theme-sidebar-btn')) return;

    const sidebar = document.querySelector('.bg-sidebar');
    const searchRoot = sidebar || document;

    // 1. Primary anchor: [data-testid="settings-button"] (insert cleanly right BEFORE it)
    const settingsBtn = searchRoot.querySelector('[data-testid="settings-button"]') || document.querySelector('[data-testid="settings-button"]');
    if (settingsBtn && settingsBtn.parentNode) {
      const btn = createSidebarTriggerButton();
      settingsBtn.parentNode.insertBefore(btn, settingsBtn);
      return;
    }

    // 2. Secondary anchor: [data-testid="sidebar-navigation-items"] (after plugins/automations button)
    const navItems = document.querySelector('[data-testid="sidebar-navigation-items"]');
    if (navItems) {
      const btn = createSidebarTriggerButton();
      const afterEl = navItems.querySelector('[data-testid="plugins-button"]') || navItems.querySelector('[data-testid="automations-button"]');
      if (afterEl && afterEl.parentNode) {
        afterEl.parentNode.insertBefore(btn, afterEl.nextSibling);
      } else {
        navItems.appendChild(btn);
      }
      return;
    }

    // 3. Legacy fallback: span text 'Customizations' or 'Settings' inside .bg-sidebar
    if (!sidebar) return;
    const spans = Array.from(sidebar.querySelectorAll('span'));
    const targetSpan = spans.find((s) => {
      const txt = s.textContent?.trim();
      return txt === 'Customizations' || txt === 'Settings';
    });
    if (!targetSpan) return;
    const row = targetSpan.closest('a, button, div[role="button"], .group\\/headerbtn') || targetSpan.parentElement;
    if (!row || !row.parentNode) return;
    const btn = createSidebarTriggerButton();
    if (targetSpan.textContent?.trim() === 'Settings') {
      row.parentNode.insertBefore(btn, row);
    } else {
      row.parentNode.insertBefore(btn, row.nextSibling);
    }
  }

  function injectSettingsModalButton() {
    const modal = document.querySelector('.settings-modal-container');
    if (!modal || document.getElementById('agy-custom-theme-settings-btn')) return;

    const headers = Array.from(modal.querySelectorAll('h2, h3'));
    const appearanceHeader = headers.find((h) => h.textContent?.trim() === 'Appearance');
    if (!appearanceHeader) return;

    let targetContainer = appearanceHeader.parentElement;
    while (targetContainer && !targetContainer.className.includes('justify-between') && targetContainer !== modal) {
      targetContainer = targetContainer.parentElement;
    }

    if (!targetContainer || !targetContainer.parentNode) return;

    Array.from(targetContainer.parentNode.children).forEach((child) => {
      if (child.id === 'agy-custom-theme-settings-btn') child.remove();
    });

    const activeTh = getEffectiveTheme();
    const btn = document.createElement('button');
    btn.id = 'agy-custom-theme-settings-btn';
    btn.type = 'button';
    btn.className = 'select-none rounded px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer';
    btn.style.cssText = `background: ${activeTh.btnBg || 'rgba(15, 30, 58, 0.72)'}; color: ${activeTh.isLight ? '#0f172a' : '#f8fafc'}; border: 1px solid ${activeTh.borderColor || 'rgba(255, 255, 255, 0.25)'}; box-shadow: 0 2px 10px ${activeTh.glow || 'rgba(0, 0, 0, 0.25)'}; margin-top: 8px; margin-bottom: 8px; display: inline-flex; align-items: center; gap: 6px;`;
    btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg><span>${escapeHtml(tr('settings.openStudio', 'Open Custom Theme Studio'))}</span>`;

    targetContainer.parentNode.insertBefore(btn, targetContainer.nextSibling);

    btn.addEventListener('click', () => {
      openStudio();
    });
  }

  function hookSidebarScroll() {
    if (!window.__AGY_SCROLL_AC__) return;
    const scrollers = document.querySelectorAll('.agy-shell .bg-sidebar .overflow-y-auto');
    scrollers.forEach((sc) => {
      if (sc.dataset.agyScrollBound) return;
      sc.dataset.agyScrollBound = '1';
      const sync = () => sc.classList.toggle('agy-scrolled', sc.scrollTop > 2);
      sync();
      sc.addEventListener('scroll', sync, { passive: true, signal: window.__AGY_SCROLL_AC__.signal });
    });
  }

  function syncShellMetrics() {
    const shell = document.querySelector('.agy-shell');
    if (!shell) return;
    const split = shell.querySelector('[data-testid="sidebar-split"]');
    const sidebarPane = split ? split.firstElementChild : null;
    const titleBar = shell.querySelector('[class*="@container/titlebar"]');
    const sw = sidebarPane ? Math.round(sidebarPane.getBoundingClientRect().width) : 0;
    const shellRect = shell.getBoundingClientRect();
    const hdrBottom = titleBar ? Math.round(titleBar.getBoundingClientRect().bottom - shellRect.top) : 35;
    shell.style.setProperty('--agy-sidebar-w', sw + 'px');
    shell.style.setProperty('--agy-hdr-h', hdrBottom + 'px');

    const hasHoleAttr = document.body.getAttribute('data-has-browser-hole') === 'true';
    const holeEl = hasHoleAttr ? shell.querySelector('[data-browser-hole]:not([data-browser-hole="false"])') : null;
    if (holeEl) {
      if (window.__AGY_SHELL_RO__ && window.__AGY_HOLE_EL__ !== holeEl) {
        try { window.__AGY_SHELL_RO__.observe(holeEl); } catch (e) {}
        window.__AGY_HOLE_EL__ = holeEl;
      }
      const hRect = holeEl.getBoundingClientRect();
      if (hRect.width > 1 && hRect.height > 1) {
        const l = Math.max(0, Math.round(hRect.left - shellRect.left));
        const t = Math.max(0, Math.round(hRect.top - shellRect.top));
        const r = Math.max(l, Math.round(hRect.right - shellRect.left));
        const b = Math.max(t, Math.round(hRect.bottom - shellRect.top));
        const clipVal = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${l}px ${t}px, ${r}px ${t}px, ${r}px ${b}px, ${l}px ${b}px, ${l}px ${t}px)`;
        shell.style.setProperty('--agy-hole-clip', clipVal);
        shell.dataset.agyHoleActive = '1';
        delete shell.dataset.agySideGlass;
        if (_AGY.mod.fx && typeof _AGY.mod.fx.syncHole === 'function') {
          try { _AGY.mod.fx.syncHole(clipVal); } catch (e) {}
        }
        return;
      }
    }
    window.__AGY_HOLE_EL__ = null;
    delete shell.dataset.agyHoleActive;
    shell.style.removeProperty('--agy-hole-clip');
    if (_AGY.mod.fx && typeof _AGY.mod.fx.syncHole === 'function') {
      try { _AGY.mod.fx.syncHole('none'); } catch (e) {}
    }

    const sideBody = shell.querySelector('[data-side-panel-body="true"]');
    if (sideBody) {
      if (window.__AGY_SHELL_RO__ && window.__AGY_SIDE_EL__ !== sideBody) {
        try { window.__AGY_SHELL_RO__.observe(sideBody); } catch (e) {}
        window.__AGY_SIDE_EL__ = sideBody;
      }
      const sRect = sideBody.getBoundingClientRect();
      const hasContent = sideBody.children.length > 0;
      if (hasContent && sRect.width > 24 && sRect.height > 24 && sRect.left < shellRect.right - 8 && sRect.right > shellRect.left + 8) {
        const sl = Math.max(sw, Math.round(sRect.left - shellRect.left));
        const stTop = Math.max(hdrBottom, Math.round(sRect.top - shellRect.top));
        const sr = Math.min(Math.round(shellRect.width), Math.max(sl, Math.round(sRect.right - shellRect.left)));
        const sb = Math.min(Math.round(shellRect.height), Math.max(stTop, Math.round(sRect.bottom - shellRect.top)));
        if (sr - sl > 20 && sb - stTop > 20) {
          shell.style.setProperty('--agy-side-l', sl + 'px');
          shell.style.setProperty('--agy-side-t', stTop + 'px');
          shell.style.setProperty('--agy-side-r', sr + 'px');
          shell.style.setProperty('--agy-side-b', sb + 'px');
          shell.dataset.agySideGlass = '1';
          return;
        }
      }
    }
    delete shell.dataset.agySideGlass;
  }

  function hookShellMetrics(forceSync = false) {
    const shell = document.querySelector('.agy-shell');
    if (!shell) return;
    let needsSync = forceSync;
    if (!shell.dataset.agyTboMounted) {
      shell.dataset.agyTboMounted = '1';
      scheduleTitleBarSync();
      const curSt = getState();
      const curTh = getEffectiveTheme(curSt);
      if (_AGY.mod.fx && typeof _AGY.mod.fx.sync === 'function') {
        try { _AGY.mod.fx.sync(curSt, curTh, shell); } catch (e) {}
      }
      if (_AGY.mod.companion && typeof _AGY.mod.companion.sync === 'function') {
        try { _AGY.mod.companion.sync(curSt, curTh); } catch (e) {}
      }
      needsSync = true;
    }
    if (window.__AGY_LAST_GLASS__ && window.__AGY_LAST_GLASS__.url && !shell.style.getPropertyValue('--agy-l-glass-bg')) {
      shell.style.setProperty('--agy-l-glass-bg', 'url("' + window.__AGY_LAST_GLASS__.url + '")');
    }
    if (!window.__AGY_SHELL_RO__ && typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncShellMetrics);
      ro.observe(shell);
      window.__AGY_SHELL_RO__ = ro;
      needsSync = true;
    }
    if (window.__AGY_SHELL_RO__) {
      const sidebarPane = shell.querySelector('[data-testid="sidebar-split"]')?.firstElementChild;
      if (sidebarPane && window.__AGY_SIDEBAR_PANE_EL__ !== sidebarPane) {
        try { window.__AGY_SHELL_RO__.observe(sidebarPane); } catch (e) {}
        window.__AGY_SIDEBAR_PANE_EL__ = sidebarPane;
        needsSync = true;
      }
    }
    const holeEl = document.body.getAttribute('data-has-browser-hole') === 'true'
      ? shell.querySelector('[data-browser-hole]:not([data-browser-hole="false"])')
      : null;
    const sideBody = shell.querySelector('[data-side-panel-body="true"]');
    if (holeEl !== window.__AGY_HOLE_EL__ || sideBody !== window.__AGY_SIDE_EL__) {
      needsSync = true;
    }
    if (needsSync) {
      syncShellMetrics();
      scheduleAuraOverlaySync();
    }
  }

  function tagTableScrollWrappers() {
    const tables = document.querySelectorAll('.agy-shell [data-testid="agent-response"] table');
    for (let i = 0; i < tables.length; i++) {
      const parent = tables[i].parentElement;
      if (parent && !parent.classList.contains('md-table-scroll') && !parent.classList.contains('md-table-frame') && !parent.classList.contains('agy-table-scroll')) {
        parent.classList.add('agy-table-scroll');
      }
    }
  }

  function tick(forceShell = false) {
    injectMainSidebarButton();
    injectSettingsModalButton();
    hookSidebarScroll();
    hookShellMetrics(forceShell);
    syncWorkingAttribute();
    tagTableScrollWrappers();
    if (_AGY.mod.companion && typeof _AGY.mod.companion.notifyDomActivity === 'function') {
      try { _AGY.mod.companion.notifyDomActivity(); } catch (e) {}
    }
    if (_AGY.mod.frames && typeof _AGY.mod.frames.syncAiWalkers === 'function') {
      try { _AGY.mod.frames.syncAiWalkers(getState()); } catch (e) {}
    }
  }

  function scheduleShellSync() {
    if (window.__AGY_SHELL_RAF__) return;
    window.__AGY_SHELL_RAF__ = requestAnimationFrame(() => {
      window.__AGY_SHELL_RAF__ = 0;
      hookShellMetrics(true);
    });
  }

  // Coalesce rapid React DOM updates (e.g., AI token streaming) to ~5Hz so layout/reflow stays near 0% CPU
  function scheduleTick() {
    if (window.__AGY_TICK_TIMER__ || window.__AGY_TICK_RAF__) return;
    window.__AGY_TICK_TIMER__ = setTimeout(() => {
      window.__AGY_TICK_TIMER__ = 0;
      window.__AGY_TICK_RAF__ = requestAnimationFrame(() => {
        window.__AGY_TICK_RAF__ = 0;
        tick(false);
      });
    }, 200);
  }

  function onDomMutation(mutations) {
    let attrChanged = false;
    let relevantChildChange = false;
    const sidebarBtnExists = Boolean(document.getElementById('agy-custom-theme-sidebar-btn'));
    for (let i = 0; i < mutations.length; i++) {
      const m = mutations[i];
      if (m.type === 'attributes') {
        attrChanged = true;
        break;
      }
      if (m.type === 'childList') {
        const t = m.target;
        if (
          sidebarBtnExists &&
          t &&
          t.nodeType === 1 &&
          t.closest &&
          t.closest('[data-testid="agent-response"], .agy-companion-unit, .agy-ai-walker-rail, #agy-fx-canvas-v2, #agy-custom-theme-modal-dialog, #agy-aura-overlay')
        ) {
          continue;
        }
        relevantChildChange = true;
      }
    }
    if (attrChanged) {
      scheduleShellSync();
    } else if (relevantChildChange || !sidebarBtnExists) {
      scheduleTick();
    }
  }

  function applyAutoColorScheme(isLightSystem) {
    const st = getState();
    if (!st.autoColorScheme) return;
    const target = isLightSystem ? st.dayTheme : st.nightTheme;
    if (target && THEMES[target] && st.themeName !== target) {
      applyTheme({ themeName: target, bubbleName: target });
    }
  }

  // Expose shared helpers on AGY before boot() so studio/fx/companion can use them
  _AGY.THEME_KEYS = THEME_KEYS;
  _AGY.DEFAULT_THEME_KEY = DEFAULT_THEME_KEY;
  _AGY.INPUT_STYLES = INPUT_STYLES;
  _AGY.CHECK_SVG = CHECK_SVG;
  _AGY.CONFIG_KEYS = CONFIG_KEYS;
  _AGY.escapeHtml = escapeHtml;
  _AGY.safeCssUrl = safeCssUrl;
  _AGY.getState = getState;
  _AGY.getEffectiveTheme = getEffectiveTheme;
  _AGY.applyTheme = applyTheme;
  _AGY.resetConfig = resetConfig;
  _AGY.compressWallpaperFile = compressWallpaperFile;
  _AGY.compressAvatarFile = compressAvatarFile;
  _AGY.openStudio = openStudio;
  _AGY.uploadMediaFile = uploadMediaFile;
  _AGY.deleteMediaFile = deleteMediaFile;
  _AGY.resolveMediaUrl = resolveMediaUrl;
  _AGY.resolveAssetUrl = resolveAssetUrl;
  _AGY.ASSET_REV = ASSET_REV;
  _AGY.previewFx = previewFx;

  window.__ANTIGRAVITY_APPLY_CUSTOM_THEME__ = applyTheme;
  window.__ANTIGRAVITY_REMOVE_CUSTOM_THEME__ = removeCustomTheme;
  window.__ANTIGRAVITY_OPEN_THEME_MODAL__ = openStudio;
  window.__ANTIGRAVITY_GET_THEME_STATE__ = getState;
  window.__ANTIGRAVITY_PREVIEW_FX__ = previewFx;
  window.__ANTIGRAVITY_PREVIEW_COMPANION__ = (mode) => {
    if (_AGY.mod.companion && typeof _AGY.mod.companion.triggerPreview === 'function') {
      _AGY.mod.companion.triggerPreview(mode);
    }
  };
  window.__ANTIGRAVITY_COMPANION_STATE__ = () => (
    _AGY.mod.companion && typeof _AGY.mod.companion.getState === 'function'
      ? _AGY.mod.companion.getState()
      : null
  );

  function boot() {
    clearTitleBarTimers();
    if (window.__AGY_TICK_TIMER__) {
      clearTimeout(window.__AGY_TICK_TIMER__);
      window.__AGY_TICK_TIMER__ = 0;
    }
    if (window.__AGY_TICK_RAF__) {
      cancelAnimationFrame(window.__AGY_TICK_RAF__);
      window.__AGY_TICK_RAF__ = 0;
    }
    if (window.__AGY_SHELL_RAF__) {
      cancelAnimationFrame(window.__AGY_SHELL_RAF__);
      window.__AGY_SHELL_RAF__ = 0;
    }
    if (window.__AGY_SHELL_RO__) {
      try { window.__AGY_SHELL_RO__.disconnect(); } catch (e) {}
      window.__AGY_SHELL_RO__ = null;
    }
    if (window.__AGY_SCROLL_AC__) {
      try { window.__AGY_SCROLL_AC__.abort(); } catch (e) {}
    }
    window.__AGY_SCROLL_AC__ = new AbortController();
    const sig = window.__AGY_SCROLL_AC__.signal;

    window.addEventListener('load', () => scheduleTitleBarSync(), { signal: sig });
    window.addEventListener('focus', () => syncTitleBarOverlay(), { signal: sig });
    window.addEventListener('resize', scheduleAuraOverlaySync, { passive: true, signal: sig });
    window.addEventListener('storage', () => { cachedState = null; }, { signal: sig });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) syncTitleBarOverlay();
      scheduleAuraOverlaySync();
    }, { signal: sig });

    // Global shortcut: Ctrl+Alt+T (Win/Linux) or Cmd+Option+T (macOS)
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.altKey && !e.shiftKey && (e.code === 'KeyT' || String(e.key || '').toLowerCase() === 't')) {
        e.preventDefault();
        e.stopPropagation();
        if (_AGY.mod.studio && typeof _AGY.mod.studio.toggle === 'function') {
          _AGY.mod.studio.toggle();
        } else {
          openStudio();
        }
      }
    }, { signal: sig });

    // Auto Color Scheme (prefers-color-scheme: light)
    if (typeof window.matchMedia === 'function') {
      const mql = window.matchMedia('(prefers-color-scheme: light)');
      if (typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', (ev) => applyAutoColorScheme(Boolean(ev.matches)), { signal: sig });
      }
      const initSt = getState();
      if (initSt.autoColorScheme) {
        const target = mql.matches ? initSt.dayTheme : initSt.nightTheme;
        if (target && THEMES[target] && initSt.themeName !== target) {
          applyTheme({ themeName: target, bubbleName: target });
        }
      }
    }

    document.querySelectorAll('[data-agy-scroll-bound]').forEach((el) => delete el.dataset.agyScrollBound);
    document.querySelectorAll('[data-agy-tbo-mounted]').forEach((el) => delete el.dataset.agyTboMounted);
    destroyAuraOverlay();
    ['agy-custom-theme-modal-backdrop', 'agy-custom-theme-modal-dialog', 'agy-custom-theme-sidebar-btn', 'agy-custom-theme-settings-btn', AURA_OVERLAY_ID].forEach((id) => {
      const stale = document.getElementById(id);
      if (stale) stale.remove();
    });

    cachedState = null;
    lastAppliedCss = '';
    window.__AGY_HOLE_EL__ = null;
    window.__AGY_SIDE_EL__ = null;
    window.__AGY_SIDEBAR_PANE_EL__ = null;
    applyTheme();
    if (window.__AGY_MODAL_OBSERVER__) {
      window.__AGY_MODAL_OBSERVER__.disconnect();
    }
    if (document.body) {
      window.__AGY_MODAL_OBSERVER__ = new MutationObserver(onDomMutation);
      window.__AGY_MODAL_OBSERVER__.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-has-browser-hole', 'data-browser-hole']
      });
    }
    tick(true);
  }

  if (document.body && (document.head || document.documentElement)) {
    boot();
  } else {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  }
})();
