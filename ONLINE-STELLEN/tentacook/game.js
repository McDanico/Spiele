// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/platform/youtube.js
  function createYouTubePlatform(yt) {
    // TODO SDK: Adapter zum YouTube-SDK (ytgame). Nach der Freischaltung mit der offiziellen Test Suite prüfen.
    const safe = (fn, fallback) => {
      try {
        return fn();
      } catch (e) {
        try {
          yt.health.logError();
        } catch {
        }
        return fallback;
      }
    };
    return {
      name: "youtube",
      isPlayables: true,
      firstFrameReady: () => safe(() => yt.game.firstFrameReady()),
      gameReady: () => safe(() => yt.game.gameReady()),
      loadData: () => yt.game.loadData(),
      saveData: (data) => yt.game.saveData(data),
      isAudioEnabled: () => safe(() => yt.system.isAudioEnabled(), true),
      onAudioEnabledChange: (cb) => safe(() => yt.system.onAudioEnabledChange(cb)),
      onPause: (cb) => safe(() => yt.system.onPause(cb)),
      onResume: (cb) => safe(() => yt.system.onResume(cb)),
      getLanguage: async () => {
        try {
          return await yt.system.getLanguage();
        } catch {
          return "en";
        }
      },
      sendScore: async (value) => {
        const v = Math.floor(value);
        if (!Number.isSafeInteger(v) || v < 0) return;
        try {
          await yt.engagement.sendScore({
            value: v
          });
        } catch {
        }
      },
      showInterstitial: async () => {
        try {
          await yt.ads.requestInterstitialAd();
        } catch {
        }
      },
      showRewarded: async (rewardId) => {
        try {
          return !!await yt.ads.requestRewardedAd(rewardId);
        } catch {
          return false;
        }
      },
      logError: () => safe(() => yt.health.logError()),
      logWarning: () => safe(() => yt.health.logWarning())
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/platform/platform.js
  async function createPlatform(search = typeof location !== "undefined" ? location.search : "") {
    // TODO SDK: Hier wird entschieden: echtes YouTube-SDK (ytgame) oder Spiel ohne YouTube.
    const yt = typeof ytgame !== "undefined" ? ytgame : null;
    const forceMock = /[?&]sdk=mock\b/.test(search);
    if (yt && yt.IN_PLAYABLES_ENV && !forceMock) return createYouTubePlatform(yt);
    try {
      const { createMockPlatform } = await Promise.reject(new Error("not in this package"));
      return createMockPlatform();
    } catch {
      return createStandalonePlatform();
    }
  }
  function createStandalonePlatform() {
    const none = () => () => {
    };
    return {
      name: "standalone",
      isPlayables: false,
      firstFrameReady() {
      },
      gameReady() {
      },
      loadData: async () => null,
      saveData: async () => {
      },
      isAudioEnabled: () => true,
      onAudioEnabledChange: none,
      onPause: none,
      onResume: none,
      getLanguage: async () => "en",
      sendScore: async () => {
      },
      showInterstitial: async () => {
      },
      showRewarded: async () => false,
      logError() {
      },
      logWarning() {
      },
      debugPanelWanted: false
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/meta/content.js
  var GAME = {
    id: "tentacook",
    name: "TENTACOOK",
    logo: [
      "TENTA",
      "COOK"
    ]
  };
  var CONTROL_MODES = [
    "both"
  ];
  var SETTINGS = {};
  var SETTING_TOGGLES = [];
  var WORLDS = [
    "reef",
    "harbour",
    "frost",
    "volcano",
    "abyss"
  ];
  var LEVELS_PER_WORLD = 3;
  var NATIONS = {
    de: [
      "h",
      "#1c1c1c",
      "#dd0000",
      "#ffce00"
    ],
    at: [
      "h",
      "#ed2939",
      "#ffffff",
      "#ed2939"
    ],
    ch: [
      "h",
      "#e8112d",
      "#ffffff",
      "#e8112d"
    ],
    fr: [
      "v",
      "#1f3f9e",
      "#ffffff",
      "#ef4135"
    ],
    it: [
      "v",
      "#009246",
      "#ffffff",
      "#ce2b37"
    ],
    es: [
      "h",
      "#c60b1e",
      "#ffc400",
      "#c60b1e"
    ],
    nl: [
      "h",
      "#ae1c28",
      "#ffffff",
      "#21468b"
    ],
    pl: [
      "h",
      "#ffffff",
      "#dc143c"
    ],
    ua: [
      "h",
      "#0057b7",
      "#ffd700"
    ],
    se: [
      "h",
      "#006aa7",
      "#fecc00",
      "#006aa7"
    ],
    ie: [
      "v",
      "#169b62",
      "#ffffff",
      "#ff883e"
    ],
    be: [
      "v",
      "#1c1c1c",
      "#fae042",
      "#ed2939"
    ],
    jp: [
      "v",
      "#ffffff",
      "#bc002d",
      "#ffffff"
    ],
    in: [
      "h",
      "#ff9933",
      "#ffffff",
      "#138808"
    ]
  };
  var list = (slot, o) => Object.entries(o).map(([key, rarity]) => ({
    id: `${slot}_${key}`,
    slot,
    key,
    rarity
  }));
  var ITEMS = [
    ...list("skin", {
      coral: "common",
      plum: "common",
      ocean: "common",
      lime: "rare",
      candy: "rare",
      night: "rare",
      tiger: "epic",
      opal: "epic",
      gold: "legendary"
    }),
    ...list("hat", {
      chef: "common",
      none: "common",
      paper: "common",
      beret: "rare",
      bandana: "rare",
      captain: "rare",
      pan: "epic",
      party: "epic",
      crown: "legendary"
    }),
    ...list("apron", {
      white: "common",
      teal: "common",
      stripes: "rare",
      dots: "rare",
      black: "epic"
    }),
    ...Object.keys(NATIONS).map((key) => ({
      id: "apron_" + key,
      slot: "apron",
      key,
      rarity: "rare",
      nation: true
    })),
    ...list("ink", {
      black: "common",
      violet: "common",
      mint: "rare",
      pink: "rare",
      sun: "epic",
      rainbow: "legendary"
    })
  ];
  var DEFAULTS = {
    skin: "skin_coral",
    hat: "hat_chef",
    apron: "apron_white",
    ink: "ink_black"
  };
  var INKS = {
    black: [
      "#1d1630",
      "#3a2f58"
    ],
    violet: [
      "#5a2fb0",
      "#9a6af0"
    ],
    mint: [
      "#1f9a80",
      "#7dffd8"
    ],
    pink: [
      "#d9418a",
      "#ffb0d8"
    ],
    sun: [
      "#ff9a1f",
      "#ffe06a"
    ],
    rainbow: [
      "#ff5a5a",
      "#ffd23f",
      "#5ae08a",
      "#5ab4ff",
      "#c07aff"
    ]
  };
  var SWATCH = (it) => it.slot === "ink" ? `linear-gradient(90deg,${INKS[it.key].join(",")})` : null;
  var PRICE = {
    common: 150,
    rare: 420,
    epic: 1100,
    legendary: 3200
  };
  var LEVEL_UNLOCKS = [
    "hat_paper",
    "apron_teal",
    "skin_plum",
    "ink_violet",
    "apron_de",
    "hat_beret",
    "skin_ocean",
    "hat_bandana",
    "ink_mint",
    "apron_at",
    "skin_lime",
    "hat_captain",
    "apron_ch",
    "apron_stripes",
    "skin_candy",
    "apron_dots",
    "ink_pink",
    "apron_fr",
    "skin_night",
    "apron_it",
    "hat_pan",
    "skin_tiger",
    "apron_black",
    "ink_sun",
    "hat_party",
    "skin_opal",
    "ink_rainbow",
    "skin_gold",
    "hat_crown"
  ];
  var META = {
    xpLevel: {
      base: 110,
      per: 48
    },
    levelCoins: 40,
    albumNew: 40,
    chestEvery: 5,
    chest: {
      coins: 50,
      perLevel: 7,
      xp: 40
    },
    streakCoins: [
      30,
      40,
      50,
      60,
      80,
      100,
      200
    ]
  };
  var ALBUM = [
    {
      title: "world.0",
      items: [
        "burger0",
        "soup0",
        "sushi0",
        "cake0"
      ]
    },
    {
      title: "world.1",
      items: [
        "skewer1",
        "burger1",
        "pie1",
        "soup1"
      ]
    },
    {
      title: "world.2",
      items: [
        "cake2",
        "sushi2",
        "shake2",
        "pie2"
      ]
    },
    {
      title: "world.3",
      items: [
        "soup3",
        "skewer3",
        "burger3",
        "shake3"
      ]
    },
    {
      title: "world.4",
      items: [
        "pie4",
        "shake4",
        "cake4",
        "sushi4"
      ]
    }
  ];
  var TASKS = [
    {
      id: "dishes",
      base: 24,
      per: 3,
      coins: 90,
      xp: 80
    },
    {
      id: "level",
      base: 3,
      per: 0.6,
      coins: 100,
      xp: 90,
      max: true
    },
    {
      id: "gold",
      base: 14,
      per: 2,
      coins: 90,
      xp: 80
    },
    {
      id: "chain",
      base: 6,
      per: 0.7,
      coins: 90,
      xp: 80,
      max: true
    },
    {
      id: "runs",
      base: 3,
      coins: 70,
      xp: 70
    },
    {
      id: "clean",
      base: 2,
      per: 0.2,
      coins: 90,
      xp: 80
    },
    {
      id: "inks",
      base: 1,
      per: 0.25,
      coins: 90,
      xp: 80,
      from: 3
    },
    {
      id: "gulls",
      base: 2,
      per: 0.2,
      coins: 90,
      xp: 80,
      from: 4
    },
    {
      id: "bosses",
      base: 1,
      per: 0.1,
      coins: 110,
      xp: 100,
      from: 5
    }
  ];
  var S = (s2, k) => s2.stats[k] || 0;
  var golds = (s2) => Object.values(s2.medals).filter((m) => m === 3).length;
  var album = (s2) => Object.keys(s2.album).length;
  var ACHIEVEMENTS = [
    {
      id: "shift3",
      test: (s2) => s2.best.level >= 3,
      xp: 80
    },
    {
      id: "shift6",
      test: (s2) => s2.best.level >= 6,
      xp: 200
    },
    {
      id: "shift10",
      test: (s2) => s2.best.level >= 10,
      xp: 500
    },
    {
      id: "shift14",
      test: (s2) => s2.best.level >= 14,
      xp: 900
    },
    {
      id: "dish200",
      test: (s2) => S(s2, "dishes") >= 200,
      xp: 100
    },
    {
      id: "dish2000",
      test: (s2) => S(s2, "dishes") >= 2e3,
      xp: 350
    },
    {
      id: "dish10000",
      test: (s2) => S(s2, "dishes") >= 1e4,
      xp: 900
    },
    {
      id: "chain15",
      test: (s2) => (s2.peaks.chain || 0) >= 15,
      xp: 150
    },
    {
      id: "chain40",
      test: (s2) => (s2.peaks.chain || 0) >= 40,
      xp: 500
    },
    {
      id: "clean20",
      test: (s2) => S(s2, "clean") >= 20,
      xp: 250
    },
    {
      id: "boss1",
      test: (s2) => S(s2, "bosses") >= 1,
      xp: 100
    },
    {
      id: "boss20",
      test: (s2) => S(s2, "bosses") >= 20,
      xp: 400
    },
    {
      id: "inks25",
      test: (s2) => S(s2, "inks") >= 25,
      xp: 250
    },
    {
      id: "album8",
      test: (s2) => album(s2) >= 8,
      xp: 200
    },
    {
      id: "albumAll",
      test: (s2) => album(s2) >= 20,
      xp: 800
    },
    {
      id: "gold1",
      test: (s2) => golds(s2) >= 1,
      xp: 150
    },
    {
      id: "gold5",
      test: (s2) => golds(s2) >= 5,
      xp: 700
    },
    {
      id: "streak7",
      test: (s2) => s2.streak.best >= 7,
      xp: 200
    }
  ];
  var RIVALS = [
    {
      id: "cook",
      score: 6e3,
      levels: 3,
      coins: 150
    },
    {
      id: "chef",
      score: 2e4,
      levels: 5,
      coins: 350
    },
    {
      id: "legend",
      score: 7e4,
      levels: 8,
      coins: 800
    }
  ];
  var RIVAL_GROW = 1.5;
  var DAILY = {
    bot: "casual",
    share: 0.8,
    min: 1500,
    max: 4e4,
    maxTime: 900,
    maxLevel: 12
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/meta/cosmetics.js
  var SLOTS = Object.keys(DEFAULTS);
  var BY_ID = Object.fromEntries(ITEMS.map((i) => [
    i.id,
    i
  ]));
  var defaultCosmetics = () => ({
    owned: Object.values(DEFAULTS),
    equipped: {
      ...DEFAULTS
    }
  });
  function ensureCosmetics(c) {
    c.owned = [
      ...new Set((Array.isArray(c.owned) ? c.owned : []).filter((id) => BY_ID[id]))
    ];
    for (const id of Object.values(DEFAULTS)) if (!c.owned.includes(id)) c.owned.push(id);
    if (!c.equipped || typeof c.equipped !== "object") c.equipped = {
      ...DEFAULTS
    };
    for (const s2 of SLOTS) {
      const id = c.equipped[s2];
      if (BY_ID[id]?.slot !== s2 || !c.owned.includes(id)) c.equipped[s2] = DEFAULTS[s2];
    }
    return c;
  }
  var unlockForLevel = (level) => LEVEL_UNLOCKS[level - 2] || null;
  function levelOfUnlock(id) {
    const i = LEVEL_UNLOCKS.indexOf(id);
    return i < 0 ? null : i + 2;
  }
  function grant(c, id) {
    if (!BY_ID[id] || c.owned.includes(id)) return false;
    c.owned.push(id);
    return true;
  }
  function equip(c, id) {
    const it = BY_ID[id];
    if (!it || !c.owned.includes(id)) return false;
    c.equipped[it.slot] = id;
    return true;
  }
  var priceOf = (id) => PRICE[BY_ID[id]?.rarity] ?? 0;
  function buy(save, id) {
    if (!BY_ID[id] || save.cosmetics.owned.includes(id) || save.coins < priceOf(id)) return false;
    save.coins -= priceOf(id);
    return grant(save.cosmetics, id);
  }
  var WEIGHT = {
    common: 6,
    rare: 4,
    epic: 1.5
  };
  function randomUnowned(c, rnd = Math.random) {
    const left = ITEMS.filter((i) => WEIGHT[i.rarity] && !c.owned.includes(i.id));
    let q = rnd() * left.reduce((a, i) => a + WEIGHT[i.rarity], 0);
    for (const i of left) {
      q -= WEIGHT[i.rarity];
      if (q < 0) return i.id;
    }
    return left.length ? left.at(-1).id : null;
  }
  var lookOf = (c) => Object.fromEntries(SLOTS.map((s2) => [
    s2,
    BY_ID[c?.equipped?.[s2]]?.key ?? BY_ID[DEFAULTS[s2]].key
  ]));

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/meta/save.js
  var SAVE_VERSION = 1;
  function defaultSave() {
    return {
      v: SAVE_VERSION,
      settings: {
        music: 0.7,
        sfx: 0.9,
        haptics: false,
        shake: true,
        controls: CONTROL_MODES[0],
        lang: "auto",
        quality: "auto",
        debug: false,
        ...SETTINGS
      },
      best: {
        score: 0,
        level: 0
      },
      stats: {},
      peaks: {},
      tutorial: {
        done: false
      },
      intro: {},
      counters: {
        runs: 0
      },
      coins: 0,
      profile: {
        xp: 0
      },
      cosmetics: defaultCosmetics(),
      album: {},
      medals: {},
      missions: {
        date: "",
        list: []
      },
      streak: {
        last: "",
        count: 0,
        best: 0
      },
      achievements: {},
      chest: {
        pending: 0,
        opened: 0
      },
      season: {
        id: "",
        xp: 0,
        claimed: []
      },
      rival: {
        tier: 0,
        beaten: []
      },
      daily: {
        date: "",
        best: 0,
        level: 0,
        runs: 0,
        beat: false
      },
      seen: {}
    };
  }
  var isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  var MIGRATIONS = {};
  function mergeDefaults(def, data) {
    if (!isObject(data)) return JSON.parse(JSON.stringify(def));
    const out = {};
    for (const key of Object.keys(data)) out[key] = data[key];
    for (const key of Object.keys(def)) {
      const d = def[key], v = data[key];
      if (Array.isArray(d)) out[key] = Array.isArray(v) ? v : d.slice();
      else if (isObject(d)) out[key] = mergeDefaults(d, v);
      else if (typeof d === "number") out[key] = typeof v === "number" && Number.isFinite(v) ? v : d;
      else if (typeof v === typeof d) out[key] = v;
      else out[key] = d;
    }
    return out;
  }
  var cleanNumbers = (o) => {
    for (const k of Object.keys(o)) if (!Number.isFinite(o[k])) delete o[k];
  };
  function migrate(raw) {
    let data = isObject(raw) ? raw : {};
    let v = Number.isInteger(data.v) ? data.v : 0;
    if (v <= 0) {
      data = {
        v: SAVE_VERSION
      };
      v = SAVE_VERSION;
    }
    while (v < SAVE_VERSION && MIGRATIONS[v]) {
      data = MIGRATIONS[v](data);
      v++;
    }
    const out = mergeDefaults(defaultSave(), data);
    out.v = Math.max(SAVE_VERSION, v);
    out.best.score = Math.max(0, Math.floor(out.best.score));
    out.best.level = Math.max(0, Math.floor(out.best.level));
    if (!CONTROL_MODES.includes(out.settings.controls)) out.settings.controls = CONTROL_MODES[0];
    for (const k of [
      "music",
      "sfx"
    ]) out.settings[k] = Math.max(0, Math.min(1, out.settings[k]));
    out.coins = Math.max(0, Math.floor(out.coins));
    out.profile.xp = Math.max(0, Math.floor(out.profile.xp));
    for (const k of [
      "stats",
      "peaks",
      "album",
      "medals"
    ]) cleanNumbers(out[k]);
    ensureCosmetics(out.cosmetics);
    if (!Array.isArray(out.missions.list)) out.missions = {
      date: "",
      list: []
    };
    return out;
  }
  function serialize(data) {
    const str = JSON.stringify(data);
    if (typeof str.isWellFormed === "function" && !str.isWellFormed()) throw new Error("save not well-formed");
    return str;
  }
  function recordRun(save, r) {
    for (const [k, v] of Object.entries(r.counts || {})) save.stats[k] = (save.stats[k] || 0) + v;
    for (const [k, v] of Object.entries(r.peaks || {})) save.peaks[k] = Math.max(save.peaks[k] || 0, v);
    save.stats.playTime = Math.round((save.stats.playTime || 0) + (r.time || 0));
    save.counters.runs++;
    const newBest = !r.daily && r.score > save.best.score, newLevel = !r.daily && r.level > save.best.level;
    if (newBest) save.best.score = r.score;
    if (newLevel) save.best.level = r.level;
    return {
      newBest,
      newLevel
    };
  }
  function createSaveStore(platform, onStatus = () => {
  }) {
    let data = defaultSave(), canSave = false, dirty = false, timer = 0, writing = null;
    async function flush() {
      clearTimeout(timer);
      if (!canSave || !dirty) return;
      if (writing) return writing.then(flush);
      dirty = false;
      onStatus("saving");
      writing = (async () => {
        // TODO SDK: Speichern: Spielstand in die YouTube-Cloud (saveData), erst nach loadData
        try {
          await platform.saveData(serialize(data));
          onStatus("ok");
        } catch (e) {
          dirty = true;
          onStatus("error");
          platform.logWarning("save failed", e);
        }
      })();
      await writing;
      writing = null;
    }
    return {
      get data() {
        return data;
      },
      get canSave() {
        return canSave;
      },
      // Must finish before the first save (Playables rule).
      async load() {
        for (let attempt = 0; attempt < 3; attempt++) {
          let raw;
          // TODO SDK: Laden: Spielstand aus der YouTube-Cloud (loadData)
          try {
            raw = await platform.loadData();
          } catch (e) {
            platform.logWarning("load failed", e);
            await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
            continue;
          }
          try {
            data = migrate(raw ? JSON.parse(raw) : null);
          } catch (e) {
            platform.logError("save data unreadable", e);
            data = defaultSave();
          }
          canSave = true;
          onStatus("ok");
          return data;
        }
        canSave = false;
        onStatus("readonly");
        return data;
      },
      save(delay = 400) {
        if (!canSave) return;
        dirty = true;
        clearTimeout(timer);
        timer = setTimeout(flush, delay);
      },
      flush() {
        if (canSave) dirty = true;
        return flush();
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/i18n/kit-de.js
  var kit_de_default = {
    on: "An",
    off: "Aus",
    pause: "Pause",
    nocanvas: "Dieses Ger\xE4t kann das Spiel leider nicht anzeigen.",
    new: "NEU",
    buy: "Kaufen",
    "pause.title": "PAUSE",
    "pause.resume": "WEITER",
    "pause.restart": "Neustart",
    "pause.settings": "Einstellungen",
    "pause.menu": "Men\xFC",
    "set.title": "Einstellungen",
    "set.music": "Musik",
    "set.sfx": "Ger\xE4usche",
    "set.shake": "Wackeln",
    "set.haptics": "Vibration",
    "set.controls": "Steuerung",
    "set.lang": "Sprache",
    "lang.auto": "Auto",
    "set.quality": "Grafik",
    "set.q.auto": "Auto",
    "set.q.high": "Hoch",
    "set.q.medium": "Mittel",
    "set.q.low": "Niedrig",
    "set.debug": "Testleiste",
    "set.back": "ZUR\xDCCK",
    "over.score": "Punkte",
    "over.record": "NEUER REKORD!",
    "over.best": "Rekord: {n}",
    "over.today": "HEUTE DEIN BESTER!",
    "over.todaybest": "Dein Bestes heute: {n}",
    "over.time": "Zeit",
    "over.again": "NOCHMAL",
    "over.menu": "Men\xFC",
    "over.double": "M\xFCnzen \xD72",
    lvl: "Level {n}",
    "menu.wardrobe": "Garderobe",
    "menu.tasks": "Aufgaben",
    "menu.collection": "Sammlung",
    "wardrobe.note": "Alles ist erspielt. Gesperrtes antippen zum Anprobieren.",
    "rarity.common": "Gew\xF6hnlich",
    "rarity.rare": "Selten",
    "rarity.epic": "Episch",
    "rarity.legendary": "Legend\xE4r",
    "locked.level": "ab Level {n}",
    "locked.coins": "{n} M\xFCnzen",
    "nation.de": "Deutschland",
    "nation.at": "\xD6sterreich",
    "nation.ch": "Schweiz",
    "nation.fr": "Frankreich",
    "nation.it": "Italien",
    "nation.es": "Spanien",
    "nation.nl": "Niederlande",
    "nation.pl": "Polen",
    "nation.ua": "Ukraine",
    "nation.se": "Schweden",
    "nation.ie": "Irland",
    "nation.be": "Belgien",
    "nation.jp": "Japan",
    "nation.in": "Indien",
    "tasks.new": "Morgen gibt es drei neue Aufgaben.",
    "streak.title": "Tage in Folge",
    "streak.day": "Tag {d}",
    "streak.toast": "Tag {d} in Folge: +{n} M\xFCnzen",
    "chest.open": "KISTE \xD6FFNEN",
    "chest.next": "Noch {n}\xD7 spielen bis zur \xDCberraschungskiste",
    "chest.title": "\xDCBERRASCHUNG!",
    "tab.medals": "Medaillen",
    "tab.ach": "Erfolge",
    "medal.0": "Noch keine",
    "medal.1": "Bronze",
    "medal.2": "Silber",
    "medal.3": "Gold",
    "news.item": "Neu in der Garderobe",
    "news.task": "Aufgabe geschafft",
    "news.ach": "Erfolg",
    "goal.best": "Nur noch {n} Punkte bis zum Rekord",
    "goal.level": "Nur noch {n} XP bis Level {l}",
    "goal.task": "{what}: nur noch {n}",
    "goal.chest": "Noch {n}\xD7 spielen bis zur \xDCberraschungskiste",
    "ban.record": "NEUER REKORD!",
    "mark.best": "Rekord",
    "mark.today": "Heute",
    "rival.won": "{r}: geschlagen!",
    "rival.lost": "{r} lag noch {n} Punkte vorn.",
    "offer.no": "Nein, abrechnen"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/i18n/de.js
  var de_default = {
    ...kit_de_default,
    "title.play": "SPIELEN",
    "title.best": "Rekord {n} \xB7 Schicht {s}",
    "title.first": "Jeder Arm kann kochen!",
    "title.keys": "Mit der Maus ziehen \xB7 oder Pfeiltasten, Leertaste, Enter",
    "set.c.both": "Ziehen oder tippen",
    "set.c.note.both": "Zutat auf den Herd ziehen oder beides antippen.",
    "choose.title": "NIMM EINS",
    "card.lv": "{n} von {m}",
    "card.arm": "Noch ein Arm",
    "card.arm.t": "Koch eine Sache mehr gleichzeitig.",
    "card.stove": "Hei\xDFere Herde",
    "card.stove.t": "Alles ist schneller fertig.",
    "card.calm": "Tee aufs Haus",
    "card.calm.t": "Die G\xE4ste warten l\xE4nger.",
    "card.gold": "Goldh\xE4ndchen",
    "card.gold.t": "Der goldene Moment dauert l\xE4nger.",
    "card.tray": "Noch ein Teller",
    "card.tray.t": "Platz zum Vorkochen.",
    "card.tips": "Nettes L\xE4cheln",
    "card.tips.t": "Mehr Punkte f\xFCr alles.",
    "card.ink": "Mehr Tinte",
    "card.ink.t": "Die Tintenwolke ist schneller bereit.",
    "card.mitts": "Topflappen",
    "card.mitts.t": "Verbranntes tut Kuno nicht mehr weh.",
    "card.heart": "Ein Herz",
    "card.heart.t": "Ein Gast mehr darf w\xFCtend gehen.",
    "offer.title.angry": "K\xDCCHE ZU!",
    "offer.text": "Wieder aufmachen: 2 Herzen, volle Tinte, ruhige G\xE4ste.",
    "offer.yes": "Zur\xFCck an den Herd",
    "over.angry": "K\xDCCHE ZU!",
    "over.level": "Schichten",
    "over.dishes": "Gerichte",
    "over.gold": "Golden",
    "daily.title": "Tagesmen\xFC",
    "rival.name": "Hummer Henri",
    "rival.short": "Henri",
    "rival.cook": "Beikoch",
    "rival.chef": "K\xFCchenchef",
    "rival.legend": "Sternekoch",
    "rival.starts": "Henri bindet die Sch\xFCrze um",
    "rival.out": "{r} hat bei {n} aufgegeben!",
    "rival.next": "Als N\xE4chstes: {x} mit {n}",
    "ban.rival": "HENRI GESCHLAGEN!",
    "world.0": "Riff-Imbiss",
    "world.1": "Hafenbar",
    "world.2": "Eiscaf\xE9",
    "world.3": "Vulkangrill",
    "world.4": "Tiefseeclub",
    "medal.note": "Schaff die drei Schichten eines Ortes: Gold, wenn niemand w\xFCtend geht, Silber bei einem.",
    "tab.album": "Rezepte",
    "album.count": "{n} von {m} Rezepten",
    "news.find": "Neues Rezept",
    "album.burger0": "Korallen\xADburger",
    "album.soup0": "Blubber\xADsuppe",
    "album.sushi0": "Riff\xADr\xF6llchen",
    "album.cake0": "Anemonen\xADtorte",
    "album.skewer1": "Hafen\xADspie\xDF",
    "album.burger1": "Kapit\xE4ns\xADburger",
    "album.pie1": "Matrosen\xADpastete",
    "album.soup1": "Leuchtturm\xADsuppe",
    "album.cake2": "Schnee\xADtorte",
    "album.sushi2": "Eis\xADr\xF6llchen",
    "album.shake2": "Gletscher\xADshake",
    "album.pie2": "Pinguin\xADpastete",
    "album.soup3": "Lavasuppe",
    "album.skewer3": "Feuer\xADspie\xDF",
    "album.burger3": "Glut\xADburger",
    "album.shake3": "Magma\xADshake",
    "album.pie4": "Mitternachts\xADpastete",
    "album.shake4": "Leucht\xADshake",
    "album.cake4": "Perlen\xADtorte",
    "album.sushi4": "Laternen\xADr\xF6llchen",
    "slot.skin": "Haut",
    "slot.hat": "Hut",
    "slot.apron": "Sch\xFCrze",
    "slot.ink": "Tinte",
    "item.skin_coral": "Koralle",
    "item.skin_plum": "Pflaume",
    "item.skin_ocean": "Ozean",
    "item.skin_lime": "Limette",
    "item.skin_candy": "Bonbon",
    "item.skin_night": "Nacht",
    "item.skin_tiger": "Tiger",
    "item.skin_opal": "Opal",
    "item.skin_gold": "Gold",
    "item.hat_chef": "Kochm\xFCtze",
    "item.hat_none": "Ohne Hut",
    "item.hat_paper": "Papierhut",
    "item.hat_beret": "Baskenm\xFCtze",
    "item.hat_bandana": "Kopftuch",
    "item.hat_captain": "Kapit\xE4nsm\xFCtze",
    "item.hat_pan": "Bratpfanne",
    "item.hat_party": "Partyhut",
    "item.hat_crown": "Krone",
    "item.apron_white": "Wei\xDF",
    "item.apron_teal": "T\xFCrkis",
    "item.apron_stripes": "Streifen",
    "item.apron_dots": "Punkte",
    "item.apron_black": "Schwarz",
    "item.ink_black": "Schwarz",
    "item.ink_violet": "Violett",
    "item.ink_mint": "Minze",
    "item.ink_pink": "Rosa",
    "item.ink_sun": "Abendrot",
    "item.ink_rainbow": "Regenbogen",
    "task.dishes": "Serviere {n} Gerichte",
    "task.level": "Erreiche Schicht {n}",
    "task.gold": "Serviere {n} goldene Gerichte",
    "task.chain": "{n} goldene Gerichte hintereinander",
    "task.runs": "Spiele {n} Runden",
    "task.clean": "{n} Schichten ohne w\xFCtenden Gast",
    "task.inks": "Nutze die Tintenwolke {n}-mal",
    "task.gulls": "Verscheuche {n} M\xF6wen",
    "task.bosses": "Mach {n} Kritiker satt",
    "ach.shift3": "Schicht 3 erreicht",
    "ach.shift6": "Schicht 6 erreicht",
    "ach.shift10": "Schicht 10 erreicht",
    "ach.shift14": "Schicht 14 erreicht",
    "ach.dish200": "200 Gerichte",
    "ach.dish2000": "2.000 Gerichte",
    "ach.dish10000": "10.000 Gerichte",
    "ach.chain15": "15 goldene in Folge",
    "ach.chain40": "40 goldene in Folge",
    "ach.clean20": "20 Schichten ohne \xC4rger",
    "ach.boss1": "Ein Kritiker ist satt",
    "ach.boss20": "20 Kritiker sind satt",
    "ach.inks25": "25 Tintenwolken",
    "ach.album8": "8 Geheimrezepte",
    "ach.albumAll": "Das ganze Kochbuch",
    "ach.gold1": "Eine Goldmedaille",
    "ach.gold5": "Alle Goldmedaillen",
    "ach.streak7": "7 Tage in Folge",
    "ban.shift": "SCHICHT {n}",
    "ban.critic": "Heute kommt der Kritiker",
    "ban.boss": "DER KRITIKER!",
    "ban.bossdone": "K\xD6STLICH!",
    "ban.rush": "STOSSZEIT!",
    "ban.chain": "{n}\xD7 GOLDEN!",
    "ban.ink": "TINTE BEREIT!",
    "ban.ink.t": "Tipp auf Kuno",
    "ban.inked": "ALLES GOLDEN!",
    "ban.dark": "STROMAUSFALL!",
    "ban.clear": "FEIERABEND!",
    "ban.clean": "Niemand w\xFCtend! +{n}",
    "ban.back": "WIEDER OFFEN!",
    "pop.burnt": "VERBRANNT!",
    "pop.stolen": "GEKLAUT!",
    "pop.find": "NEUES REZEPT!",
    "hud.shift": "Schicht {n}",
    "hud.left": "{n} G\xE4ste",
    "tut.carry": "Zieh es dorthin",
    "tut.here": "Jetzt hier tippen",
    "tut.take": "Fertig! Antippen",
    "hint.gold": "Golden = mehr Punkte!",
    "hint.help": "Tipp auf einen Herd: Ein zweiter Arm hilft",
    "hint.tray": "Was \xFCbrig ist, wartet auf dem Teller",
    "hint.gull": "Schnell, tipp auf die M\xF6we!",
    "hint.arm": "Kein Arm frei!",
    "hint.full": "Kein Teller frei!",
    "new.shrimp": "Garnele",
    "new.shrimp.t": "F\xFCr die Pfanne oder den Topf.",
    "new.tomato": "Tomate",
    "new.tomato.t": "Schneiden, braten oder mixen.",
    "new.mussel": "Muschel",
    "new.mussel.t": "F\xFCr den Topf oder den Ofen.",
    "new.melon": "Melone",
    "new.melon.t": "Mixen oder schneiden.",
    "new.fish": "Fisch",
    "new.fish.t": "Schneiden, braten oder backen.",
    "new.kelp": "Seetang",
    "new.kelp.t": "Schneiden, kochen oder mixen.",
    "new.pot": "Topf",
    "new.pot.t": "Braucht eine Weile. Fr\xFCh anfangen!",
    "new.oven": "Ofen",
    "new.oven.t": "Langsam. Lass einen zweiten Arm helfen.",
    "new.mixer": "Mixer",
    "new.mixer.t": "Flott, also aufpassen.",
    "new.board": "Brett",
    "new.board.t": "Zum Schneiden.",
    "new.pan": "Pfanne",
    "new.pan.t": "Zum Braten.",
    "new.shark": "Hai",
    "new.shark.t": "Kaum Geduld, viel Trinkgeld. Zuerst bedienen!",
    "new.puffer": "Der Kritiker",
    "new.puffer.t": "Bestellt viel und bl\xE4ht sich vor Wut auf. Zahlt ein Verm\xF6gen!",
    "new.gull": "Diebische M\xF6we",
    "new.gull.t": "Klaut vom Herd. Antippen verscheucht sie!",
    "tip.gold": "Tipp: Nimm das Essen raus, solange der Ring golden ist. Eine lange goldene Kette bringt am meisten.",
    "tip.tray": "Tipp: Koch vor. Die Teller bedienen den n\xE4chsten Gast von selbst.",
    "tip.ink": "Tipp: Heb dir die Tintenwolke f\xFCr die Sto\xDFzeit auf."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/i18n/kit-en.js
  var kit_en_default = {
    on: "On",
    off: "Off",
    pause: "Pause",
    nocanvas: "Sorry, this device cannot draw the game.",
    new: "NEW",
    buy: "Buy",
    "pause.title": "PAUSED",
    "pause.resume": "RESUME",
    "pause.restart": "Restart",
    "pause.settings": "Settings",
    "pause.menu": "Menu",
    "set.title": "Settings",
    "set.music": "Music",
    "set.sfx": "Sounds",
    "set.shake": "Screen shake",
    "set.haptics": "Vibration",
    "set.controls": "Controls",
    "set.lang": "Language",
    "lang.auto": "Auto",
    "set.quality": "Graphics",
    "set.q.auto": "Auto",
    "set.q.high": "High",
    "set.q.medium": "Medium",
    "set.q.low": "Low",
    "set.debug": "Test bar",
    "set.back": "BACK",
    "over.score": "Points",
    "over.record": "NEW RECORD!",
    "over.best": "Best: {n}",
    "over.today": "BEST RUN TODAY!",
    "over.todaybest": "Your best today: {n}",
    "over.time": "Time",
    "over.again": "AGAIN",
    "over.menu": "Menu",
    "over.double": "Coins \xD72",
    lvl: "Level {n}",
    "menu.wardrobe": "Wardrobe",
    "menu.tasks": "Tasks",
    "menu.collection": "Collection",
    "wardrobe.note": "Everything is earned by playing. Tap locked things to try them on.",
    "rarity.common": "Common",
    "rarity.rare": "Rare",
    "rarity.epic": "Epic",
    "rarity.legendary": "Legendary",
    "locked.level": "at level {n}",
    "locked.coins": "{n} coins",
    "nation.de": "Germany",
    "nation.at": "Austria",
    "nation.ch": "Switzerland",
    "nation.fr": "France",
    "nation.it": "Italy",
    "nation.es": "Spain",
    "nation.nl": "Netherlands",
    "nation.pl": "Poland",
    "nation.ua": "Ukraine",
    "nation.se": "Sweden",
    "nation.ie": "Ireland",
    "nation.be": "Belgium",
    "nation.jp": "Japan",
    "nation.in": "India",
    "tasks.new": "Three new tasks tomorrow.",
    "streak.title": "Days in a row",
    "streak.day": "Day {d}",
    "streak.toast": "Day {d} in a row: +{n} coins",
    "chest.open": "OPEN CHEST",
    "chest.next": "Play {n}\xD7 more for the surprise chest",
    "chest.title": "SURPRISE!",
    "tab.medals": "Medals",
    "tab.ach": "Feats",
    "medal.0": "None yet",
    "medal.1": "Bronze",
    "medal.2": "Silver",
    "medal.3": "Gold",
    "news.item": "New in the wardrobe",
    "news.task": "Task done",
    "news.ach": "Feat",
    "goal.best": "Only {n} points to your best",
    "goal.level": "Only {n} XP to level {l}",
    "goal.task": "{what}: only {n} to go",
    "goal.chest": "Play {n}\xD7 more for the surprise chest",
    "ban.record": "NEW RECORD!",
    "mark.best": "Best",
    "mark.today": "Today",
    "rival.won": "{r}: beaten!",
    "rival.lost": "{r} was still {n} points ahead.",
    "offer.no": "No, settle up"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/i18n/en.js
  var en_default = {
    ...kit_en_default,
    "title.play": "PLAY",
    "title.best": "Best {n} \xB7 shift {s}",
    "title.first": "Every arm can cook!",
    "title.keys": "Drag with the mouse \xB7 or arrow keys, space, enter",
    "set.c.both": "Drag or tap",
    "set.c.note.both": "Drag food to a stove, or tap both.",
    "choose.title": "PICK ONE",
    "card.lv": "{n} of {m}",
    "card.arm": "One more arm",
    "card.arm.t": "Cook one more thing at once.",
    "card.stove": "Hotter stoves",
    "card.stove.t": "Everything is done sooner.",
    "card.calm": "Free tea",
    "card.calm.t": "Guests wait longer.",
    "card.gold": "Golden touch",
    "card.gold.t": "The golden moment lasts longer.",
    "card.tray": "One more plate",
    "card.tray.t": "Room to cook ahead.",
    "card.tips": "Nice smile",
    "card.tips.t": "More points for everything.",
    "card.ink": "More ink",
    "card.ink.t": "The ink cloud is ready sooner.",
    "card.mitts": "Oven gloves",
    "card.mitts.t": "Burning food no longer hurts Kuno.",
    "card.heart": "A heart",
    "card.heart.t": "One more guest may storm off.",
    "offer.title.angry": "KITCHEN CLOSED!",
    "offer.text": "Open up again: 2 hearts, full ink, calm guests.",
    "offer.yes": "Back to the stove",
    "over.angry": "KITCHEN CLOSED!",
    "over.level": "Shifts",
    "over.dishes": "Dishes",
    "over.gold": "Golden",
    "daily.title": "Menu of the day",
    "rival.name": "Lobster Henri",
    "rival.short": "Henri",
    "rival.cook": "line cook",
    "rival.chef": "head chef",
    "rival.legend": "star chef",
    "rival.starts": "Henri ties his apron",
    "rival.out": "{r} gave up at {n}!",
    "rival.next": "Next: {x} with {n}",
    "ban.rival": "HENRI BEATEN!",
    "world.0": "Reef diner",
    "world.1": "Harbour bar",
    "world.2": "Ice cafe",
    "world.3": "Volcano grill",
    "world.4": "Deep sea club",
    "medal.note": "Run the three shifts of a place: gold if nobody storms off, silver with one.",
    "tab.album": "Recipes",
    "album.count": "{n} of {m} recipes",
    "news.find": "New recipe",
    "album.burger0": "Coral burger",
    "album.soup0": "Bubble soup",
    "album.sushi0": "Reef rolls",
    "album.cake0": "Anemone cake",
    "album.skewer1": "Harbour skewer",
    "album.burger1": "Captain\u2019s burger",
    "album.pie1": "Sailor\u2019s pie",
    "album.soup1": "Lighthouse soup",
    "album.cake2": "Snow cake",
    "album.sushi2": "Ice rolls",
    "album.shake2": "Glacier shake",
    "album.pie2": "Penguin pie",
    "album.soup3": "Lava soup",
    "album.skewer3": "Fire skewer",
    "album.burger3": "Ember burger",
    "album.shake3": "Magma shake",
    "album.pie4": "Midnight pie",
    "album.shake4": "Glow shake",
    "album.cake4": "Pearl cake",
    "album.sushi4": "Lantern rolls",
    "slot.skin": "Skin",
    "slot.hat": "Hat",
    "slot.apron": "Apron",
    "slot.ink": "Ink",
    "item.skin_coral": "Coral",
    "item.skin_plum": "Plum",
    "item.skin_ocean": "Ocean",
    "item.skin_lime": "Lime",
    "item.skin_candy": "Candy",
    "item.skin_night": "Night",
    "item.skin_tiger": "Tiger",
    "item.skin_opal": "Opal",
    "item.skin_gold": "Gold",
    "item.hat_chef": "Chef\u2019s hat",
    "item.hat_none": "No hat",
    "item.hat_paper": "Paper hat",
    "item.hat_beret": "Beret",
    "item.hat_bandana": "Bandana",
    "item.hat_captain": "Captain\u2019s cap",
    "item.hat_pan": "Frying pan",
    "item.hat_party": "Party hat",
    "item.hat_crown": "Crown",
    "item.apron_white": "White",
    "item.apron_teal": "Teal",
    "item.apron_stripes": "Stripes",
    "item.apron_dots": "Dots",
    "item.apron_black": "Black",
    "item.ink_black": "Black",
    "item.ink_violet": "Violet",
    "item.ink_mint": "Mint",
    "item.ink_pink": "Pink",
    "item.ink_sun": "Sunset",
    "item.ink_rainbow": "Rainbow",
    "task.dishes": "Serve {n} dishes",
    "task.level": "Reach shift {n}",
    "task.gold": "Serve {n} golden dishes",
    "task.chain": "{n} golden dishes in a row",
    "task.runs": "Play {n} rounds",
    "task.clean": "{n} shifts without an angry guest",
    "task.inks": "Use the ink cloud {n} times",
    "task.gulls": "Chase off {n} gulls",
    "task.bosses": "Satisfy {n} critics",
    "ach.shift3": "Reach shift 3",
    "ach.shift6": "Reach shift 6",
    "ach.shift10": "Reach shift 10",
    "ach.shift14": "Reach shift 14",
    "ach.dish200": "200 dishes",
    "ach.dish2000": "2,000 dishes",
    "ach.dish10000": "10,000 dishes",
    "ach.chain15": "15 golden in a row",
    "ach.chain40": "40 golden in a row",
    "ach.clean20": "20 shifts without anger",
    "ach.boss1": "Satisfy a critic",
    "ach.boss20": "Satisfy 20 critics",
    "ach.inks25": "25 ink clouds",
    "ach.album8": "8 secret recipes",
    "ach.albumAll": "The whole recipe book",
    "ach.gold1": "A gold medal",
    "ach.gold5": "All gold medals",
    "ach.streak7": "7 days in a row",
    "ban.shift": "SHIFT {n}",
    "ban.critic": "The critic is coming today",
    "ban.boss": "THE CRITIC!",
    "ban.bossdone": "DELICIOUS!",
    "ban.rush": "RUSH HOUR!",
    "ban.chain": "{n} GOLDEN!",
    "ban.ink": "INK READY!",
    "ban.ink.t": "Tap Kuno",
    "ban.inked": "ALL GOLDEN!",
    "ban.dark": "POWER CUT!",
    "ban.clear": "CLOSING TIME!",
    "ban.clean": "Nobody angry! +{n}",
    "ban.back": "OPEN AGAIN!",
    "pop.burnt": "BURNT!",
    "pop.stolen": "STOLEN!",
    "pop.find": "NEW RECIPE!",
    "hud.shift": "Shift {n}",
    "hud.left": "{n} guests",
    "tut.carry": "Drag it there",
    "tut.here": "Now tap here",
    "tut.take": "Done! Tap it",
    "hint.gold": "Golden = more points!",
    "hint.help": "Tap a stove: a second arm helps",
    "hint.tray": "Spare food waits on the plate",
    "hint.gull": "Tap the gull, quick!",
    "hint.arm": "No arm free!",
    "hint.full": "No plate free!",
    "new.shrimp": "Shrimp",
    "new.shrimp.t": "For the pan or the pot.",
    "new.tomato": "Tomato",
    "new.tomato.t": "Cut it, fry it or blend it.",
    "new.mussel": "Mussel",
    "new.mussel.t": "For the pot or the oven.",
    "new.melon": "Melon",
    "new.melon.t": "Blend it or cut it.",
    "new.fish": "Fish",
    "new.fish.t": "Cut, fry or bake it.",
    "new.kelp": "Kelp",
    "new.kelp.t": "Cut, boil or blend it.",
    "new.pot": "Pot",
    "new.pot.t": "Takes a while. Start it early.",
    "new.oven": "Oven",
    "new.oven.t": "Slow. Let a second arm help.",
    "new.mixer": "Mixer",
    "new.mixer.t": "Quick, but watch it.",
    "new.board": "Board",
    "new.board.t": "For cutting.",
    "new.pan": "Pan",
    "new.pan.t": "For frying.",
    "new.shark": "Shark",
    "new.shark.t": "Hardly any patience, big tips. Serve it first!",
    "new.puffer": "The critic",
    "new.puffer.t": "Orders a lot and puffs up with anger. Pays a fortune!",
    "new.gull": "Thief gull",
    "new.gull.t": "Steals from the stove. Tap it to chase it off!",
    "tip.gold": "Tip: take food out while the ring is golden. A long golden chain is worth the most.",
    "tip.tray": "Tip: cook ahead. The plates serve the next guest on their own.",
    "tip.ink": "Tip: save the ink cloud for rush hour."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/i18n/i18n.js
  var LANGS = {
    de: de_default,
    en: en_default
  };
  var code = "en";
  var current = en_default;
  var availableLanguages = Object.keys(LANGS);
  function resolveLanguage(setting, platformLang) {
    if (setting && setting !== "auto" && LANGS[setting]) return setting;
    const base = String(platformLang || "en").toLowerCase().split(/[-_]/)[0];
    return LANGS[base] ? base : "en";
  }
  function setLanguage(c) {
    code = LANGS[c] ? c : "en";
    current = LANGS[code];
    if (typeof document !== "undefined") document.documentElement.lang = code;
  }
  var languageCode = () => code;
  function t(key, params) {
    let s2 = current[key] ?? en_default[key] ?? key;
    if (params) s2 = s2.replace(/\{(\w+)\}/g, (_, k) => params[k] ?? "");
    return s2;
  }
  function formatNumber(n) {
    return Math.floor(n).toLocaleString(code === "de" ? "de-DE" : "en-US");
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/render/palette.js
  var INK = "#2b1238";
  var WORLD = {
    reef: {
      wall: [
        "#19b8b4",
        "#0f8f99"
      ],
      sea: [
        "#7ff0e8",
        "#1f8fd0"
      ],
      tile: [
        "#fff4de",
        "#ffd9b0"
      ],
      counter: [
        "#ff6f5e",
        "#d9453f"
      ],
      trim: "#ffe9b8",
      check: "#ffffff"
    },
    harbour: {
      wall: [
        "#3f6fb0",
        "#2a4a86"
      ],
      sea: [
        "#ffd08a",
        "#e0705a"
      ],
      tile: [
        "#f2e6cf",
        "#d8c09a"
      ],
      counter: [
        "#f0b23a",
        "#c47f1c"
      ],
      trim: "#fff0c8",
      check: "#2a4a86"
    },
    frost: {
      wall: [
        "#a9dcf5",
        "#6fb4e0"
      ],
      sea: [
        "#e8fbff",
        "#8fc8f0"
      ],
      tile: [
        "#f4fbff",
        "#cfe6f5"
      ],
      counter: [
        "#7a6af0",
        "#5546c0"
      ],
      trim: "#ffffff",
      check: "#ffffff"
    },
    volcano: {
      wall: [
        "#8a2f4a",
        "#5c1c38"
      ],
      sea: [
        "#ffb04a",
        "#d9361f"
      ],
      tile: [
        "#ffe2c0",
        "#e8b080"
      ],
      counter: [
        "#ff8a2a",
        "#c4501a"
      ],
      trim: "#ffe08a",
      check: "#3a1428"
    },
    abyss: {
      wall: [
        "#2f2470",
        "#1a1448"
      ],
      sea: [
        "#6a4af0",
        "#0c0a30"
      ],
      tile: [
        "#d8d0ff",
        "#a898e8"
      ],
      counter: [
        "#2fd0c0",
        "#1a8f90"
      ],
      trim: "#c8fff4",
      check: "#1a1448"
    }
  };
  var SKIN = {
    coral: [
      "#ff7a6a",
      "#d94a50",
      "#ffc0a8"
    ],
    plum: [
      "#b06ae0",
      "#7a3ab0",
      "#e4c0ff"
    ],
    ocean: [
      "#4a9af0",
      "#2a64c0",
      "#b8dcff"
    ],
    lime: [
      "#8fd44a",
      "#549a28",
      "#dcf7b0"
    ],
    candy: [
      "#ff86c0",
      "#d94a90",
      "#ffd8ea"
    ],
    night: [
      "#4a4a86",
      "#2c2c5c",
      "#a8a8e0"
    ],
    tiger: [
      "#ffa03a",
      "#d9661a",
      "#ffe0a8"
    ],
    opal: [
      "#7ae8e0",
      "#8a7af0",
      "#ffffff"
    ],
    gold: [
      "#ffd04a",
      "#d9921a",
      "#fff4b8"
    ]
  };
  var APRON = {
    white: [
      "#ffffff"
    ],
    teal: [
      "#1fb8b0"
    ],
    stripes: [
      "#ff5a5a",
      "#ffffff"
    ],
    dots: [
      "#ffe06a"
    ],
    black: [
      "#33304a"
    ]
  };
  var STATION = {
    board: "#ffb52e",
    pan: "#ff5348",
    pot: "#2f8ff0",
    oven: "#a05af0",
    mixer: "#35c46a"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/core/data.js
  var STEP = 1 / 60;
  var FOOD = {
    fish: {
      from: 1,
      at: [
        "board",
        "pan",
        "oven"
      ]
    },
    kelp: {
      from: 1,
      at: [
        "board",
        "pot",
        "mixer"
      ]
    },
    shrimp: {
      from: 2,
      at: [
        "pan",
        "pot"
      ]
    },
    tomato: {
      from: 4,
      at: [
        "board",
        "pan",
        "mixer"
      ]
    },
    mussel: {
      from: 6,
      at: [
        "pot",
        "oven"
      ]
    },
    melon: {
      from: 10,
      at: [
        "mixer",
        "board"
      ]
    }
  };
  var STATIONS = {
    board: {
      from: 1,
      time: 2.6
    },
    pan: {
      from: 1,
      time: 4
    },
    pot: {
      from: 2,
      time: 5
    },
    oven: {
      from: 5,
      time: 6
    },
    mixer: {
      from: 8,
      time: 3.2
    }
  };
  var KINDS = Object.keys(STATIONS);
  var FOODS = Object.keys(FOOD);
  var COOK = {
    gold: 2.1,
    ok: 3.6,
    ouch: 2.6,
    help: 0.95
  };
  var ARMS = {
    start: 2,
    max: 8
  };
  var HEARTS = {
    start: 3,
    max: 5
  };
  var TRAY = 2;
  var INK2 = {
    need: 9,
    calm: 0.3
  };
  var GUESTS = {
    crab: {
      from: 1,
      patience: 1,
      size: 0,
      tip: 1
    },
    clown: {
      from: 1,
      patience: 0.95,
      size: 0,
      tip: 1.1
    },
    turtle: {
      from: 2,
      patience: 1.5,
      size: 1,
      tip: 1
    },
    star: {
      from: 4,
      patience: 0.9,
      size: -1,
      tip: 1.2
    },
    shark: {
      from: 6,
      patience: 0.66,
      size: 0,
      tip: 1.8
    },
    puffer: {
      from: 99,
      patience: 1.9,
      size: 3,
      tip: 2.5,
      boss: true
    }
  };
  var SHIFT = {
    boss: 3,
    guests: (n) => Math.min(26, 5 + Math.round(n * 1.25)),
    seats: (n) => n < 2 ? 2 : n < 5 ? 3 : 4,
    patience: (n) => 23 / (1 + 0.115 * (n - 1) + 0.011 * (n - 1) ** 2),
    gap: (n) => 6.2 / (1 + 0.17 * (n - 1)),
    size: (n) => 1 + Math.min(1.8, 0.19 * (n - 1)),
    rush: 0.62,
    gull: 4,
    blackout: 7,
    blackoutTime: 8,
    gullTime: 3.4
  };
  var SCORE = {
    dish: 60,
    gold: 40,
    tip: 70,
    boss: 600,
    shift: 150,
    clean: 200,
    gull: 50,
    chain: 0.05,
    chainMax: 40,
    factor: 0.14
  };
  var shiftFactor = (n) => 1 + SCORE.factor * (n - 1);
  var CARDS = {
    arm: {
      max: 6,
      by: 1
    },
    stove: {
      max: 4,
      by: 0.1
    },
    calm: {
      max: 4,
      by: 0.13
    },
    gold: {
      max: 3,
      by: 0.7
    },
    tray: {
      max: 2,
      by: 1
    },
    tips: {
      max: 4,
      by: 0.16
    },
    ink: {
      max: 3,
      by: 2
    },
    mitts: {
      max: 1,
      by: 1
    },
    heart: {
      max: 9,
      by: 1
    }
  };
  var cardAfter = () => true;
  var TIME = {
    intro: 1,
    clear: 1.5,
    over: 1.3,
    eat: 0.9
  };
  var STARS = [
    4e-3,
    0.04,
    0.12,
    0.28
  ];

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/render/figures.js
  var T = Math.PI * 2;
  var LW = 0.05;
  function ell(c, x, y, rx, ry = rx, rot = 0) {
    c.beginPath();
    c.ellipse(x, y, Math.max(1e-3, rx), Math.max(1e-3, ry), rot, 0, T);
  }
  function paint(c, fill, stroke = INK, w = LW) {
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = w;
      c.lineJoin = c.lineCap = "round";
      c.stroke();
    }
  }
  function poly(c, pts, close = true) {
    c.beginPath();
    pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    if (close) c.closePath();
  }
  function box(c, x, y, w, h, r = 0.08) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
  }
  function star(c, x, y, r, n = 5, k = 0.45, rot = -Math.PI / 2) {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * Math.PI / n, q = i % 2 ? r * k : r;
      c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    c.closePath();
  }
  var line = (c, pts, col = INK, w = LW) => {
    poly(c, pts, false);
    paint(c, null, col, w);
  };
  function eyes(c, x, y, gap, r, mood = "", t2 = 0, look = [
    0,
    0
  ]) {
    const blink = (t2 * 0.6 + gap * 7) % 3.1 < 0.1;
    for (const s2 of [
      -1,
      1
    ]) {
      const ex = x + s2 * gap;
      if (mood === "happy" || blink) {
        c.beginPath();
        c.arc(ex, y + r * 0.2, r * 0.75, Math.PI * 1.08, Math.PI * 1.92);
        paint(c, null, INK, LW * 1.1);
        continue;
      }
      ell(c, ex, y, r, r * 1.08);
      paint(c, "#fff", INK, LW * 0.8);
      ell(c, ex + look[0] * r * 0.4, y + look[1] * r * 0.4, r * 0.55);
      c.fillStyle = INK;
      c.fill();
      ell(c, ex + look[0] * r * 0.4 - r * 0.18, y + look[1] * r * 0.4 - r * 0.2, r * 0.19);
      c.fillStyle = "#fff";
      c.fill();
      if (mood === "angry") line(c, [
        [
          ex - s2 * r * 1.1,
          y - r * 0.6
        ],
        [
          ex + s2 * r * 1.05,
          y - r * 1.35
        ]
      ], INK, LW * 1.4);
      if (mood === "worried") line(c, [
        [
          ex + s2 * r * 1.1,
          y - r * 0.9
        ],
        [
          ex - s2 * r * 0.9,
          y - r * 1.45
        ]
      ], INK, LW * 1.2);
    }
  }
  var mouth = (c, x, y, w, mood) => {
    c.beginPath();
    if (mood === "happy") {
      c.arc(x, y - w * 0.15, w, 0.1, Math.PI - 0.1);
      c.closePath();
      paint(c, "#8a2040");
    } else if (mood === "angry") {
      c.arc(x, y + w * 0.9, w * 0.8, Math.PI * 1.15, Math.PI * 1.85);
      paint(c, null, INK, LW * 1.1);
    } else {
      c.arc(x, y - w * 0.4, w * 0.75, 0.35, Math.PI - 0.35);
      paint(c, null, INK, LW * 1.1);
    }
  };
  function drawFood(c, id, t2 = 0) {
    switch (id) {
      case "fish":
        poly(c, [
          [
            -0.26,
            0
          ],
          [
            -0.48,
            -0.22
          ],
          [
            -0.42,
            0
          ],
          [
            -0.48,
            0.22
          ]
        ]);
        paint(c, "#3f86d8");
        ell(c, 0.06, 0, 0.36, 0.22);
        paint(c, "#6ab4f4");
        c.beginPath();
        c.ellipse(0.06, 0.07, 0.3, 0.12, 0, 0, Math.PI);
        c.fillStyle = "#d8f0ff";
        c.fill();
        ell(c, 0.26, -0.05, 0.045);
        c.fillStyle = INK;
        c.fill();
        c.beginPath();
        c.arc(0.1, 0, 0.13, -1, 1);
        paint(c, null, INK, 0.035);
        break;
      case "kelp":
        for (const [x, a, h] of [
          [
            -0.18,
            -0.25,
            0.7
          ],
          [
            0.02,
            0.03,
            0.86
          ],
          [
            0.2,
            0.28,
            0.66
          ]
        ]) {
          c.save();
          c.translate(x, 0.36);
          c.rotate(a);
          c.beginPath();
          c.moveTo(-0.07, 0);
          c.bezierCurveTo(-0.24, -h * 0.35, 0.08, -h * 0.6, 0, -h);
          c.bezierCurveTo(0.24, -h * 0.6, 0, -h * 0.35, 0.08, 0);
          c.closePath();
          paint(c, a < 0.1 ? "#3fc46a" : "#2a9a50");
          c.restore();
        }
        box(c, -0.22, 0.24, 0.44, 0.14, 0.05);
        paint(c, "#ffd05a");
        break;
      case "shrimp":
        c.beginPath();
        c.arc(0, 0.04, 0.27, Math.PI * 0.8, Math.PI * 2.1);
        paint(c, null, INK, 0.31);
        c.beginPath();
        c.arc(0, 0.04, 0.27, Math.PI * 0.8, Math.PI * 2.1);
        paint(c, null, "#ff8f6a", 0.22);
        for (let i = 0; i < 4; i++) {
          const q = Math.PI * (1.05 + i * 0.22);
          line(c, [
            [
              Math.cos(q) * 0.18,
              0.04 + Math.sin(q) * 0.18
            ],
            [
              Math.cos(q) * 0.36,
              0.04 + Math.sin(q) * 0.36
            ]
          ], "#d9502f", 0.035);
        }
        poly(c, [
          [
            -0.2,
            0.18
          ],
          [
            -0.4,
            0.36
          ],
          [
            -0.12,
            0.4
          ]
        ]);
        paint(c, "#ff6f4a");
        ell(c, 0.27, -0.02, 0.04);
        c.fillStyle = INK;
        c.fill();
        break;
      case "tomato":
        ell(c, 0, 0.05, 0.36, 0.33);
        paint(c, "#ff4438");
        ell(c, -0.13, -0.05, 0.08, 0.05, -0.6);
        c.fillStyle = "#ffb0a0";
        c.fill();
        star(c, 0, -0.24, 0.2, 5, 0.4);
        paint(c, "#3fae4a", INK, 0.035);
        break;
      case "mussel":
        c.beginPath();
        c.moveTo(0, 0.36);
        c.bezierCurveTo(-0.5, 0.25, -0.42, -0.35, 0, -0.36);
        c.bezierCurveTo(0.42, -0.35, 0.5, 0.25, 0, 0.36);
        paint(c, "#5a4a9a");
        for (const a of [
          -0.5,
          0,
          0.5
        ]) {
          c.beginPath();
          c.moveTo(0, 0.3);
          c.quadraticCurveTo(a * 0.6, 0, a * 0.5, -0.26);
          paint(c, null, "#a898e8", 0.045);
        }
        ell(c, 0, 0.27, 0.12, 0.08);
        paint(c, "#ffb05a", INK, 0.035);
        break;
      case "melon":
        c.beginPath();
        c.arc(0, -0.16, 0.44, 0, Math.PI);
        c.closePath();
        paint(c, "#2f9a5a");
        c.beginPath();
        c.arc(0, -0.16, 0.34, 0, Math.PI);
        c.closePath();
        paint(c, "#ff6a8a", null);
        for (const [x, y] of [
          [
            -0.16,
            -0.05
          ],
          [
            0.02,
            0
          ],
          [
            0.18,
            -0.05
          ],
          [
            -0.06,
            0.09
          ],
          [
            0.1,
            0.09
          ]
        ]) {
          ell(c, x, y, 0.025, 0.04);
          c.fillStyle = INK;
          c.fill();
        }
        break;
      default:
    }
    void t2;
  }
  function drawTool(c, kind) {
    const s2 = "#fff";
    if (kind === "board") {
      c.save();
      c.rotate(0.6);
      box(c, -0.05, 0.12, 0.13, 0.3, 0.05);
      c.fillStyle = s2;
      c.fill();
      poly(c, [
        [
          -0.1,
          0.12
        ],
        [
          -0.1,
          -0.42
        ],
        [
          0.14,
          -0.24
        ],
        [
          0.14,
          0.12
        ]
      ]);
      c.fill();
      c.restore();
    }
    if (kind === "pan") {
      ell(c, -0.1, 0.02, 0.27, 0.27);
      c.fillStyle = s2;
      c.fill();
      line(c, [
        [
          0.1,
          -0.12
        ],
        [
          0.42,
          -0.36
        ]
      ], s2, 0.12);
    }
    if (kind === "pot") {
      box(c, -0.3, -0.08, 0.6, 0.4, 0.09);
      c.fillStyle = s2;
      c.fill();
      box(c, -0.42, -0.02, 0.84, 0.11, 0.05);
      c.fill();
      box(c, -0.3, -0.22, 0.6, 0.09, 0.04);
      c.fill();
      ell(c, 0, -0.27, 0.07);
      c.fill();
    }
    if (kind === "oven") {
      c.beginPath();
      c.moveTo(0, -0.42);
      c.bezierCurveTo(0.08, -0.15, 0.34, -0.08, 0.3, 0.16);
      c.bezierCurveTo(0.26, 0.42, -0.26, 0.42, -0.3, 0.16);
      c.bezierCurveTo(-0.32, 0, -0.16, -0.02, -0.14, -0.2);
      c.bezierCurveTo(-0.02, -0.14, 0.02, -0.25, 0, -0.42);
      c.fillStyle = s2;
      c.fill();
    }
    if (kind === "mixer") {
      for (let i = 0; i < 3; i++) {
        c.save();
        c.rotate(i * T / 3);
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(0.28, -0.12, 0.12, -0.42);
        c.quadraticCurveTo(0, -0.22, 0, 0);
        c.fillStyle = s2;
        c.fill();
        c.restore();
      }
    }
  }
  function drawOrder(c, d) {
    c.save();
    c.translate(-0.09, -0.1);
    c.scale(0.82, 0.82);
    drawFood(c, d.food);
    c.restore();
    ell(c, 0.24, 0.24, 0.27);
    paint(c, STATION[d.st], INK, 0.04);
    c.save();
    c.translate(0.24, 0.24);
    c.scale(0.46, 0.46);
    drawTool(c, d.st);
    c.restore();
  }
  function drawStation(c, kind, food, look, t2) {
    const col = STATION[kind], hot = look === "cook", wob = hot ? Math.sin(t2 * 22) * 0.012 : 0;
    c.fillStyle = "rgba(40,15,50,0.22)";
    ell(c, 0, 0.34, 0.56, 0.18);
    c.fill();
    const put = (x, y, k) => {
      if (food) {
        c.save();
        c.translate(x, y);
        c.scale(k, k);
        drawFood(c, food, t2);
        if (look === "ok") {
          c.globalAlpha = 0.35;
          ell(c, 0, 0, 0.42, 0.36);
          c.fillStyle = "#4a2010";
          c.fill();
        }
        c.restore();
      }
    };
    if (kind === "board") {
      box(c, -0.52, -0.2, 1.04, 0.56, 0.12);
      paint(c, "#c47f3a");
      box(c, -0.52, -0.26, 1.04, 0.54, 0.12);
      paint(c, "#f0b86a");
      for (const y of [
        -0.12,
        0.06
      ]) line(c, [
        [
          -0.4,
          y
        ],
        [
          0.2,
          y
        ]
      ], "#d8984a", 0.03);
      put(-0.08, 0, 0.72);
      c.save();
      c.translate(0.32, -0.12 + (hot ? -Math.abs(Math.sin(t2 * 13)) * 0.28 : 0));
      c.rotate(hot ? 0 : 0.5);
      box(c, -0.05, -0.36, 0.1, 0.22, 0.04);
      paint(c, col);
      poly(c, [
        [
          -0.09,
          -0.15
        ],
        [
          0.09,
          -0.15
        ],
        [
          0.09,
          0.2
        ],
        [
          -0.09,
          0.28
        ]
      ]);
      paint(c, "#e4ecf4");
      c.restore();
    }
    if (kind === "pan") {
      line(c, [
        [
          0.36,
          -0.06
        ],
        [
          0.66,
          -0.3
        ]
      ], INK, 0.19);
      line(c, [
        [
          0.36,
          -0.06
        ],
        [
          0.65,
          -0.29
        ]
      ], col, 0.11);
      ell(c, 0, 0.1, 0.48, 0.34);
      paint(c, "#4a4458");
      ell(c, wob, 0.04, 0.48, 0.32);
      paint(c, "#6a6480");
      ell(c, wob, 0.06, 0.38, 0.23);
      paint(c, "#38324a", null);
      put(wob * 2, 0, 0.7);
      if (hot) for (let i = 0; i < 4; i++) {
        const u = (t2 * 1.6 + i * 0.27) % 1;
        ell(c, -0.26 + i * 0.17, -0.02 - u * 0.4, 0.035 * (1 - u) + 0.01);
        c.fillStyle = "#ffd86a";
        c.fill();
      }
    }
    if (kind === "pot") {
      ell(c, 0, 0.3, 0.42, 0.16);
      paint(c, col);
      box(c, -0.44, -0.12, 0.88, 0.44, 0.16);
      paint(c, col);
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.5, 0, 0.1, 0.07);
        paint(c, "#1f5fb8");
      }
      ell(c, 0, -0.12, 0.45, 0.19);
      paint(c, "#dfe9f4");
      ell(c, 0, -0.11, 0.37, 0.14);
      paint(c, "#7fd4e8");
      put(0, -0.2 + Math.sin(t2 * 5) * (hot ? 0.03 : 0), 0.6);
      c.beginPath();
      c.ellipse(0, -0.11, 0.37, 0.14, 0, 0.1, Math.PI - 0.1);
      c.quadraticCurveTo(0, -0.02, 0.36, -0.08);
      c.fillStyle = "rgba(127,212,232,0.85)";
      c.fill();
      if (hot) for (let i = 0; i < 3; i++) {
        const u = (t2 * 0.9 + i * 0.33) % 1;
        ell(c, -0.2 + i * 0.2 + Math.sin(u * 6 + i) * 0.05, -0.25 - u * 0.4, 0.06 + u * 0.06);
        c.fillStyle = `rgba(255,255,255,${0.6 * (1 - u)})`;
        c.fill();
      }
    }
    if (kind === "oven") {
      box(c, -0.5, -0.4, 1, 0.8, 0.13);
      paint(c, col);
      box(c, -0.5, -0.4, 1, 0.19, 0.1);
      paint(c, "#7a3ac8");
      for (const x of [
        -0.3,
        -0.12
      ]) {
        ell(c, x, -0.3, 0.055);
        paint(c, "#fff", INK, 0.03);
      }
      box(c, -0.38, -0.13, 0.76, 0.44, 0.09);
      paint(c, food ? hot ? "#ff9a3a" : "#ffd06a" : "#3a2858");
      put(0, 0.09, 0.62);
      line(c, [
        [
          -0.3,
          -0.17
        ],
        [
          0.3,
          -0.17
        ]
      ], "#fff", 0.06);
    }
    if (kind === "mixer") {
      box(c, -0.3, 0.12, 0.6, 0.27, 0.08);
      paint(c, col);
      ell(c, 0, 0.26, 0.07);
      paint(c, "#fff", INK, 0.03);
      poly(c, [
        [
          -0.3,
          -0.42
        ],
        [
          0.3,
          -0.42
        ],
        [
          0.21,
          0.13
        ],
        [
          -0.21,
          0.13
        ]
      ]);
      paint(c, "rgba(220,245,255,0.92)");
      if (food) {
        if (hot) {
          c.save();
          c.translate(wob * 3, -0.12);
          c.rotate(t2 * 16);
          c.scale(0.5, 0.5);
          drawFood(c, food);
          c.restore();
        } else put(0, -0.13, 0.56);
      }
      box(c, -0.33, -0.52, 0.66, 0.12, 0.05);
      paint(c, "#2a9a50");
    }
  }
  function drawGuest(c, kind, o = {}) {
    const { mood = "", t: t2 = 0, puff = 0 } = o, look = o.look || [
      0,
      0.5
    ];
    switch (kind) {
      case "crab":
        for (const s2 of [
          -1,
          1
        ]) {
          c.save();
          c.translate(s2 * 0.46, 0.08);
          c.rotate(s2 * (mood === "angry" ? Math.sin(t2 * 18) * 0.25 - 0.4 : Math.sin(t2 * 3) * 0.1));
          line(c, [
            [
              0,
              0.2
            ],
            [
              s2 * 0.05,
              -0.1
            ]
          ], INK, 0.16);
          line(c, [
            [
              0,
              0.2
            ],
            [
              s2 * 0.05,
              -0.1
            ]
          ], "#f0503c", 0.08);
          c.beginPath();
          c.arc(s2 * 0.07, -0.26, 0.17, -0.7 - (s2 < 0 ? 0.5 : 0), Math.PI * 1.55);
          c.closePath();
          paint(c, "#ff6a50");
          c.restore();
          line(c, [
            [
              s2 * 0.13,
              -0.1
            ],
            [
              s2 * 0.15,
              -0.34
            ]
          ], INK, 0.09);
        }
        ell(c, 0, 0.16, 0.42, 0.33);
        paint(c, "#ff6a50");
        eyes(c, 0, -0.36, 0.15, 0.12, mood, t2, look);
        mouth(c, 0, 0.14, 0.12, mood);
        break;
      case "clown":
        ell(c, 0, 0.06, 0.38, 0.44);
        paint(c, "#ff8a2a");
        c.save();
        ell(c, 0, 0.06, 0.38, 0.44);
        c.clip();
        c.fillStyle = "#fff";
        c.fillRect(-0.5, 0.2, 1, 0.15);
        c.strokeStyle = INK;
        c.lineWidth = 0.03;
        c.strokeRect(-0.6, 0.2, 1.2, 0.15);
        c.restore();
        poly(c, [
          [
            -0.1,
            -0.36
          ],
          [
            0,
            -0.62
          ],
          [
            0.14,
            -0.36
          ]
        ]);
        paint(c, "#ff8a2a");
        for (const s2 of [
          -1,
          1
        ]) {
          ell(c, s2 * 0.42, 0.14, 0.09, 0.17, s2 * -0.4 + Math.sin(t2 * 6) * 0.15);
          paint(c, "#ffb05a");
        }
        eyes(c, 0, -0.12, 0.17, 0.125, mood, t2, look);
        mouth(c, 0, 0.08, 0.08, mood);
        break;
      case "turtle":
        c.beginPath();
        c.arc(0, 0.38, 0.56, Math.PI, 0);
        c.closePath();
        paint(c, "#a8743a");
        for (const x of [
          -0.3,
          0,
          0.3
        ]) {
          ell(c, x, 0.24, 0.1, 0.08);
          paint(c, "#c8944a", INK, 0.03);
        }
        ell(c, 0, -0.1, 0.3, 0.36);
        paint(c, "#8fcf6a");
        eyes(c, 0, -0.18, 0.14, 0.095, mood, t2 * 0.6, look);
        for (const s2 of [
          -1,
          1
        ]) {
          ell(c, s2 * 0.14, -0.18, 0.125);
          paint(c, null, INK, 0.035);
        }
        line(c, [
          [
            -0.02,
            -0.18
          ],
          [
            0.02,
            -0.18
          ]
        ], INK, 0.035);
        mouth(c, 0, 0.07, 0.09, mood);
        break;
      case "star":
        c.save();
        c.rotate(Math.sin(t2 * 4) * 0.08);
        star(c, 0, 0.04, 0.62, 5, 0.56);
        c.lineJoin = "round";
        paint(c, "#ffb0d0", INK, 0.14);
        star(c, 0, 0.04, 0.6, 5, 0.56);
        paint(c, "#ff8fc0", "#ff8fc0", 0.06);
        c.restore();
        eyes(c, 0, -0.06, 0.13, 0.095, mood, t2, look);
        mouth(c, 0, 0.14, 0.09, mood);
        break;
      case "shark":
        poly(c, [
          [
            -0.06,
            -0.4
          ],
          [
            0.1,
            -0.74
          ],
          [
            0.24,
            -0.34
          ]
        ]);
        paint(c, "#5a7a9a");
        c.beginPath();
        c.moveTo(-0.42, 0.5);
        c.bezierCurveTo(-0.5, -0.3, -0.25, -0.52, 0.02, -0.52);
        c.bezierCurveTo(0.3, -0.52, 0.5, -0.3, 0.42, 0.5);
        c.closePath();
        paint(c, "#6f94b8");
        ell(c, 0, 0.26, 0.3, 0.27);
        paint(c, "#eaf4fb", null);
        eyes(c, 0, -0.18, 0.2, 0.095, mood === "" ? "angry" : mood, t2, look);
        c.beginPath();
        c.moveTo(-0.24, 0.1);
        c.quadraticCurveTo(0, 0.02, 0.24, 0.1);
        c.quadraticCurveTo(0, 0.36, -0.24, 0.1);
        paint(c, "#7a2040");
        for (const x of [
          -0.14,
          -0.02,
          0.1
        ]) {
          poly(c, [
            [
              x,
              0.08
            ],
            [
              x + 0.09,
              0.08
            ],
            [
              x + 0.045,
              0.17
            ]
          ]);
          paint(c, "#fff", null);
        }
        break;
      case "puffer": {
        const k = 1 + puff * 0.35;
        c.save();
        c.scale(k, k);
        for (let i = 0; i < 14; i++) {
          const a = i / 14 * T;
          poly(c, [
            [
              Math.cos(a - 0.1) * 0.5,
              Math.sin(a - 0.1) * 0.5
            ],
            [
              Math.cos(a) * (0.62 + puff * 0.12),
              Math.sin(a) * (0.62 + puff * 0.12)
            ],
            [
              Math.cos(a + 0.1) * 0.5,
              Math.sin(a + 0.1) * 0.5
            ]
          ]);
          paint(c, "#d98a2a", INK, 0.035);
        }
        ell(c, 0, 0, 0.53, 0.51);
        paint(c, puff > 0.6 ? "#ff9a5a" : "#ffd36a");
        c.beginPath();
        c.ellipse(0, 0.12, 0.44, 0.38, 0, 0.15, Math.PI - 0.15);
        c.fillStyle = "#fff4d8";
        c.fill();
        for (const s2 of [
          -1,
          1
        ]) {
          ell(c, s2 * 0.56, 0.05, 0.12, 0.08, s2 * 0.5 + Math.sin(t2 * 12) * 0.2);
          paint(c, "#e0a03a");
        }
        eyes(c, 0, -0.12, 0.2, 0.12, mood || (puff > 0.5 ? "angry" : ""), t2, look);
        ell(c, 0.2, -0.12, 0.16);
        paint(c, null, "#ffd23f", 0.04);
        line(c, [
          [
            0.34,
            -0.04
          ],
          [
            0.42,
            0.3
          ]
        ], "#ffd23f", 0.03);
        for (const s2 of [
          -1,
          1
        ]) {
          c.beginPath();
          c.moveTo(0, 0.09);
          c.quadraticCurveTo(s2 * 0.12, 0.04, s2 * 0.22, 0.13);
          paint(c, null, INK, 0.07);
        }
        mouth(c, 0, 0.23, 0.08, mood);
        box(c, -0.24, -0.82, 0.48, 0.3, 0.04);
        paint(c, INK);
        box(c, -0.36, -0.56, 0.72, 0.09, 0.04);
        paint(c, INK);
        box(c, -0.24, -0.63, 0.48, 0.07, 0.01);
        paint(c, "#ff5348", null);
        c.restore();
        break;
      }
      default:
    }
  }
  function drawGull(c, t2) {
    c.save();
    c.translate(0, Math.sin(t2 * 9) * 0.05);
    for (const s2 of [
      -1,
      1
    ]) {
      c.save();
      c.translate(s2 * 0.2, -0.06);
      c.rotate(s2 * (Math.sin(t2 * 14) * 0.5 - 0.1));
      c.beginPath();
      c.moveTo(0, 0.1);
      c.quadraticCurveTo(s2 * 0.4, -0.35, s2 * 0.72, -0.1);
      c.quadraticCurveTo(s2 * 0.4, 0.05, 0, 0.18);
      c.closePath();
      paint(c, "#dfe8f0");
      poly(c, [
        [
          s2 * 0.52,
          -0.2
        ],
        [
          s2 * 0.72,
          -0.1
        ],
        [
          s2 * 0.5,
          -0.02
        ]
      ]);
      paint(c, "#4a5468");
      c.restore();
    }
    ell(c, 0, 0.08, 0.26, 0.3);
    paint(c, "#fff");
    ell(c, 0, -0.26, 0.21, 0.2);
    paint(c, "#fff");
    c.beginPath();
    c.roundRect(-0.24, -0.35, 0.48, 0.13, 0.05);
    paint(c, INK);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.09, -0.285, 0.045);
      c.fillStyle = "#fff";
      c.fill();
    }
    poly(c, [
      [
        -0.09,
        -0.18
      ],
      [
        0.09,
        -0.18
      ],
      [
        0,
        0.02
      ]
    ]);
    paint(c, "#ffb02a");
    c.restore();
  }
  function hat(c, k, t2) {
    if (!k || k === "none") return;
    if (k === "chef") {
      ell(c, -0.17, -0.8, 0.17, 0.15);
      paint(c, "#fff");
      ell(c, 0.17, -0.8, 0.17, 0.15);
      paint(c, "#fff");
      ell(c, 0, -0.9, 0.2, 0.17);
      paint(c, "#fff");
      box(c, -0.23, -0.76, 0.46, 0.24, 0.05);
      paint(c, "#fff");
      c.fillStyle = "#fff";
      c.fillRect(-0.2, -0.84, 0.4, 0.16);
    }
    if (k === "paper") {
      poly(c, [
        [
          -0.32,
          -0.52
        ],
        [
          -0.22,
          -0.78
        ],
        [
          0.22,
          -0.78
        ],
        [
          0.32,
          -0.52
        ]
      ]);
      paint(c, "#fff");
      box(c, -0.32, -0.6, 0.64, 0.1, 0.02);
      paint(c, "#ff5348");
    }
    if (k === "beret") {
      ell(c, -0.06, -0.6, 0.38, 0.14, -0.15);
      paint(c, "#c4303a");
      line(c, [
        [
          -0.05,
          -0.73
        ],
        [
          0,
          -0.82
        ]
      ], INK, 0.06);
    }
    if (k === "bandana") {
      c.beginPath();
      c.ellipse(0, -0.48, 0.4, 0.2, 0, Math.PI, 0);
      c.closePath();
      paint(c, "#2f8ff0");
      for (const x of [
        -0.2,
        0,
        0.2
      ]) {
        ell(c, x, -0.56, 0.03);
        c.fillStyle = "#fff";
        c.fill();
      }
      poly(c, [
        [
          0.36,
          -0.5
        ],
        [
          0.58,
          -0.62
        ],
        [
          0.54,
          -0.42
        ]
      ]);
      paint(c, "#2f8ff0");
    }
    if (k === "captain") {
      ell(c, 0, -0.66, 0.38, 0.17);
      paint(c, "#fff");
      box(c, -0.3, -0.63, 0.6, 0.12, 0.03);
      paint(c, "#24386a");
      c.beginPath();
      c.ellipse(0, -0.5, 0.31, 0.08, 0, 0, Math.PI);
      paint(c, INK);
      star(c, 0, -0.67, 0.07);
      paint(c, "#ffd23f", null);
    }
    if (k === "pan") {
      ell(c, 0, -0.56, 0.42, 0.13);
      paint(c, "#4a4458");
      ell(c, 0, -0.64, 0.36, 0.14);
      paint(c, "#6a6480");
      line(c, [
        [
          0.4,
          -0.57
        ],
        [
          0.82,
          -0.7
        ]
      ], INK, 0.13);
      line(c, [
        [
          0.42,
          -0.575
        ],
        [
          0.8,
          -0.695
        ]
      ], "#ff5348", 0.06);
    }
    if (k === "party") {
      poly(c, [
        [
          -0.22,
          -0.54
        ],
        [
          0.22,
          -0.54
        ],
        [
          0.04,
          -1.04
        ]
      ]);
      paint(c, "#ffd23f");
      for (const [x, y] of [
        [
          -0.06,
          -0.63
        ],
        [
          0.09,
          -0.7
        ],
        [
          0.02,
          -0.86
        ]
      ]) {
        ell(c, x, y, 0.045);
        paint(c, "#ff5a9a", null);
      }
      ell(c, 0.04, -1.05, 0.09 + Math.sin(t2 * 6) * 0.01);
      paint(c, "#5ad4ff");
    }
    if (k === "crown") {
      poly(c, [
        [
          -0.27,
          -0.5
        ],
        [
          -0.33,
          -0.83
        ],
        [
          -0.14,
          -0.68
        ],
        [
          0,
          -0.92
        ],
        [
          0.14,
          -0.68
        ],
        [
          0.33,
          -0.83
        ],
        [
          0.27,
          -0.5
        ]
      ]);
      paint(c, "#ffc93a");
      for (const x of [
        -0.15,
        0,
        0.15
      ]) {
        ell(c, x, -0.58, 0.04);
        paint(c, x ? "#5ab4ff" : "#ff4a4a", null);
      }
    }
  }
  function drawKuno(c, o) {
    const { look = {}, t: t2 = 0, mood = "", gaze = [
      0,
      0.3
    ], squash = 0 } = o, S2 = SKIN[look.skin] || SKIN.coral, b = Math.sin(t2 * 3) * 0.012 + squash;
    c.save();
    c.scale(1 + b, 1 - b);
    c.beginPath();
    c.moveTo(-0.34, 0.42);
    c.bezierCurveTo(-0.62, 0.1, -0.56, -0.6, 0, -0.6);
    c.bezierCurveTo(0.56, -0.6, 0.62, 0.1, 0.34, 0.42);
    c.quadraticCurveTo(0, 0.56, -0.34, 0.42);
    c.closePath();
    const g = c.createLinearGradient(0, -0.6, 0, 0.5);
    g.addColorStop(0, S2[0]);
    g.addColorStop(1, S2[1]);
    paint(c, g, INK, LW);
    for (const [x, y, r] of [
      [
        -0.34,
        -0.22,
        0.05
      ],
      [
        -0.28,
        -0.36,
        0.035
      ],
      [
        0.36,
        -0.18,
        0.045
      ]
    ]) {
      ell(c, x, y, r, r * 0.8);
      c.fillStyle = S2[2];
      c.globalAlpha = 0.6;
      c.fill();
      c.globalAlpha = 1;
    }
    const nat = NATIONS[look.apron], A = nat ? nat.slice(1) : APRON[look.apron] || APRON.white, x0 = -0.27, w = 0.54, y0 = 0.17, h = 0.31;
    c.save();
    box(c, x0, y0, w, h, 0.1);
    c.clip();
    const n = nat ? A.length : A.length > 1 ? 6 : 1;
    for (let i = 0; i < n; i++) {
      c.fillStyle = A[i % A.length];
      if (nat && nat[0] === "h") c.fillRect(x0, y0 + i * h / n, w, h / n + 0.01);
      else c.fillRect(x0 + i * w / n, y0, w / n + 0.01, h);
    }
    if (look.apron === "dots") for (let i = 0; i < 6; i++) {
      ell(c, -0.18 + i % 3 * 0.18, 0.25 + (i > 2 ? 0.13 : 0), 0.035);
      c.fillStyle = "#ff5348";
      c.fill();
    }
    c.restore();
    box(c, x0, y0, w, h, 0.1);
    paint(c, null);
    eyes(c, 0, -0.14, 0.18, 0.135, mood, t2, gaze);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.34, 0.03, 0.065, 0.04);
      c.fillStyle = "rgba(255,60,90,0.45)";
      c.fill();
    }
    if (mood === "worried") {
      ell(c, 0, 0.07, 0.06, 0.05);
      paint(c, "#8a2040");
    } else mouth(c, 0, 0.04, 0.09, mood);
    hat(c, look.hat, t2);
    c.restore();
  }
  function drawArm(c, a, b, bend, w, look, o = {}) {
    const S2 = SKIN[look.skin] || SKIN.coral, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    const p1 = {
      x: a.x + dx * 0.3 + nx * bend,
      y: a.y + dy * 0.3 + ny * bend
    }, p2 = {
      x: a.x + dx * 0.75 - nx * bend * 0.7,
      y: a.y + dy * 0.75 - ny * bend * 0.7
    };
    const at = (u) => {
      const v = 1 - u;
      return [
        v ** 3 * a.x + 3 * v * v * u * p1.x + 3 * v * u * u * p2.x + u ** 3 * b.x,
        v ** 3 * a.y + 3 * v * v * u * p1.y + 3 * v * u * u * p2.y + u ** 3 * b.y
      ];
    };
    const N = 13, pts = Array.from({
      length: N + 1
    }, (_, i) => at(i / N)), wide = (i) => w * (1 - 0.55 * i / N);
    c.lineCap = "round";
    for (const [add, col] of [
      [
        w * 0.3,
        INK
      ],
      [
        0,
        o.hurt ? "#ff3a4a" : S2[1]
      ]
    ]) {
      c.strokeStyle = col;
      for (let i = 0; i < N; i++) {
        c.lineWidth = wide(i) + add;
        c.beginPath();
        c.moveTo(...pts[i]);
        c.lineTo(...pts[i + 1]);
        c.stroke();
      }
    }
    c.fillStyle = S2[2];
    for (let i = 2; i < N; i += 2) {
      c.beginPath();
      c.arc(pts[i][0] + nx * wide(i) * 0.18, pts[i][1] + ny * wide(i) * 0.18, wide(i) * 0.17, 0, T);
      c.fill();
    }
    if (o.hurt) {
      const [x, y] = pts[N - 1];
      c.lineWidth = w * 0.8;
      c.strokeStyle = INK;
      c.beginPath();
      c.arc(x, y, w * 0.32, 0, T);
      c.stroke();
      c.strokeStyle = "#fff";
      c.lineWidth = w * 0.5;
      c.stroke();
    }
  }
  var DISH = [
    [
      "#ff6f5e",
      "#8fe08a",
      "#ffe08a"
    ],
    [
      "#f0b23a",
      "#ff6f5e",
      "#8fd4ff"
    ],
    [
      "#8fc8f0",
      "#ffffff",
      "#ff9ad0"
    ],
    [
      "#ff5a2a",
      "#ffd23f",
      "#6a2a3a"
    ],
    [
      "#8a6af0",
      "#3fe0d0",
      "#ffb0f0"
    ]
  ];
  function drawDish(c, id) {
    const [a, b, d] = DISH[Number(id.at(-1))] || DISH[0], kind = id.slice(0, -1), plate = () => {
      ell(c, 0, 0.36, 0.68, 0.17);
      paint(c, "#fff");
      ell(c, 0, 0.34, 0.48, 0.1);
      paint(c, "#e4ecf4", null);
    };
    if (kind === "burger") {
      plate();
      box(c, -0.45, 0.12, 0.9, 0.2, 0.09);
      paint(c, "#e8a04a");
      box(c, -0.5, 0, 1, 0.14, 0.06);
      paint(c, a);
      c.beginPath();
      c.moveTo(-0.52, 0);
      for (let i = 0; i < 6; i++) c.quadraticCurveTo(-0.52 + (i + 0.5) * 0.173, 0.12, -0.52 + (i + 1) * 0.173, -0.02);
      c.lineTo(0.5, -0.08);
      c.lineTo(-0.5, -0.08);
      c.closePath();
      paint(c, b);
      c.beginPath();
      c.arc(0, -0.08, 0.47, Math.PI, 0);
      c.closePath();
      paint(c, "#f4b45a");
      for (const [x, y] of [
        [
          -0.2,
          -0.3
        ],
        [
          0.02,
          -0.4
        ],
        [
          0.22,
          -0.28
        ]
      ]) {
        ell(c, x, y, 0.04, 0.025);
        paint(c, d, null);
      }
    }
    if (kind === "soup") {
      c.beginPath();
      c.arc(0, -0.02, 0.56, 0, Math.PI);
      c.closePath();
      paint(c, a);
      ell(c, 0, -0.02, 0.56, 0.2);
      paint(c, "#fff");
      ell(c, 0, -0.01, 0.46, 0.14);
      paint(c, d);
      for (const [x, y] of [
        [
          -0.2,
          -0.03
        ],
        [
          0.05,
          0.02
        ],
        [
          0.22,
          -0.04
        ]
      ]) {
        ell(c, x, y, 0.08, 0.05);
        paint(c, b, INK, 0.03);
      }
      for (const x of [
        -0.18,
        0.12
      ]) {
        c.beginPath();
        c.moveTo(x, -0.28);
        c.bezierCurveTo(x + 0.12, -0.4, x - 0.12, -0.5, x, -0.64);
        paint(c, null, "rgba(120,120,160,0.6)", 0.06);
      }
    }
    if (kind === "sushi") {
      plate();
      for (const [x, y, q] of [
        [
          -0.3,
          0.12,
          a
        ],
        [
          0.3,
          0.12,
          b
        ],
        [
          0,
          -0.16,
          d
        ]
      ]) {
        box(c, x - 0.24, y - 0.16, 0.48, 0.36, 0.1);
        paint(c, "#2c4a3a");
        ell(c, x, y - 0.14, 0.24, 0.12);
        paint(c, "#fff");
        ell(c, x, y - 0.14, 0.11, 0.055);
        paint(c, q, INK, 0.03);
      }
    }
    if (kind === "cake") {
      plate();
      poly(c, [
        [
          -0.5,
          0.3
        ],
        [
          -0.5,
          -0.1
        ],
        [
          0.5,
          -0.24
        ],
        [
          0.5,
          0.3
        ]
      ]);
      paint(c, d);
      poly(c, [
        [
          -0.5,
          0.14
        ],
        [
          -0.5,
          0.05
        ],
        [
          0.5,
          -0.02
        ],
        [
          0.5,
          0.1
        ]
      ]);
      paint(c, b, null);
      poly(c, [
        [
          -0.5,
          -0.1
        ],
        [
          0.1,
          -0.36
        ],
        [
          0.5,
          -0.24
        ]
      ]);
      paint(c, a);
      ell(c, 0.08, -0.42, 0.1);
      paint(c, "#ff4a5a");
    }
    if (kind === "skewer") {
      c.save();
      c.rotate(-0.6);
      line(c, [
        [
          -0.75,
          0
        ],
        [
          0.75,
          0
        ]
      ], INK, 0.09);
      line(c, [
        [
          -0.74,
          0
        ],
        [
          0.74,
          0
        ]
      ], "#e0b060", 0.045);
      [
        a,
        b,
        d,
        a
      ].forEach((q, i) => {
        ell(c, -0.42 + i * 0.28, 0, 0.17, 0.2);
        paint(c, q);
      });
      c.restore();
    }
    if (kind === "pie") {
      plate();
      poly(c, [
        [
          -0.55,
          0.02
        ],
        [
          0.55,
          0.02
        ],
        [
          0.42,
          0.34
        ],
        [
          -0.42,
          0.34
        ]
      ]);
      paint(c, "#d8944a");
      c.beginPath();
      c.ellipse(0, 0.02, 0.58, 0.36, 0, Math.PI, 0);
      c.closePath();
      paint(c, "#f4c06a");
      for (const x of [
        -0.24,
        0,
        0.24
      ]) line(c, [
        [
          x,
          -0.2
        ],
        [
          x + 0.06,
          -0.06
        ]
      ], a, 0.08);
      star(c, 0, -0.38, 0.13);
      paint(c, b);
    }
    if (kind === "shake") {
      poly(c, [
        [
          -0.34,
          -0.3
        ],
        [
          0.34,
          -0.3
        ],
        [
          0.22,
          0.52
        ],
        [
          -0.22,
          0.52
        ]
      ]);
      paint(c, a);
      poly(c, [
        [
          -0.31,
          -0.08
        ],
        [
          0.31,
          -0.08
        ],
        [
          0.27,
          0.14
        ],
        [
          -0.28,
          0.14
        ]
      ]);
      paint(c, b, null);
      ell(c, 0, -0.34, 0.38, 0.17);
      paint(c, "#fff");
      ell(c, -0.02, -0.48, 0.2, 0.13);
      paint(c, "#fff");
      line(c, [
        [
          0.14,
          -0.42
        ],
        [
          0.34,
          -0.82
        ]
      ], INK, 0.12);
      line(c, [
        [
          0.14,
          -0.42
        ],
        [
          0.34,
          -0.82
        ]
      ], d, 0.06);
    }
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/render/renderer.js
  var T2 = Math.PI * 2;
  var clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  var mix = (a, b, k) => a + (b - a) * k;
  function createRenderer(canvas, { reducedMotion = false } = {}) {
    const c = canvas.getContext("2d");
    if (!c) throw new Error("no canvas");
    const size = {
      w: 0,
      h: 0,
      s: 40,
      dpr: 1
    };
    let quality = "high", look = {}, noText = false, L = null, back = null, backKey = "", veil = null;
    let arms = [], flying = [], nudge = {}, lastTime = 0, kick2 = 0, inkT = 0;
    function resize() {
      const r = canvas.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
      if (!w || !h) {
        size.w = 0;
        return;
      }
      const dpr = Math.min(quality === "high" ? 2 : quality === "medium" ? 1.5 : 1, window.devicePixelRatio || 1);
      Object.assign(size, {
        w,
        h,
        dpr
      });
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      L = null;
      back = null;
      arms = [];
    }
    let poster = false;
    function layout(run) {
      const { w, h } = size, key = `${run.seats.length}/${run.stations.length}/${run.foods.length}`;
      if (L && L.key === key) return L;
      const wide = w > h * 1.05, ns = run.seats.length, nf = run.foods.length, nk = run.stations.length;
      L = {
        key,
        wide,
        seats: [],
        stations: [],
        crates: [],
        trays: []
      };
      let k;
      if (!wide) {
        const cw = poster ? w : Math.min(w, h * 0.62), x0 = (w - cw) / 2, crate = Math.min(poster ? 96 : 66, (cw - 12) / Math.max(4, nf)), base = h - (poster ? 4 : 48) - crate / 2 - 8;
        const cy2 = poster ? h * 0.33 : clamp(h * 0.385, 210, 470);
        Object.assign(L, {
          counter: cy2,
          barH: clamp(h * 0.032, 16, 32),
          top: poster ? 4 : 94,
          x0: 0,
          x1: w,
          floor: cy2
        });
        const sw = Math.min(cw / ns, poster ? 999 : 150);
        for (let i = 0; i < ns; i++) L.seats.push({
          x: w / 2 + (i - (ns - 1) / 2) * sw,
          w: sw
        });
        for (let i = 0; i < nf; i++) L.crates.push({
          x: w / 2 + (i - (nf - 1) / 2) * crate,
          y: base,
          s: crate
        });
        k = {
          x: x0,
          y: cy2 + L.barH,
          w: cw,
          h: base - crate / 2 - 8 - cy2 - L.barH
        };
      } else {
        const W = Math.min(w, h * 2.45), x0 = (w - W) / 2, cy2 = h * 0.8, cols = nf > 3 ? 2 : 1, rows = Math.ceil(nf / cols), crate = Math.min(84, (h - 82) / 3, W * 0.09);
        Object.assign(L, {
          counter: cy2,
          barH: clamp(h * 0.06, 14, 34),
          top: poster ? 0 : 54,
          x0,
          x1: x0 + W * 0.47,
          floor: 0
        });
        const sw = Math.min(W * 0.46 / ns, h * 0.42);
        for (let i = 0; i < ns; i++) L.seats.push({
          x: x0 + W * 0.235 + (i - (ns - 1) / 2) * sw,
          w: sw
        });
        const cx2 = x0 + W - crate * cols / 2 - 10, my = Math.min(h / 2 + 24, h - 12 - crate * rows / 2);
        for (let i = 0; i < nf; i++) L.crates.push({
          x: cx2 + (i % cols - (cols - 1) / 2) * crate,
          y: my + (Math.floor(i / cols) - (rows - 1) / 2) * crate,
          s: crate
        });
        k = {
          x: x0 + W * 0.475,
          y: 44,
          w: W * 0.525 - crate * cols - 22,
          h: h - 50
        };
      }
      const r = poster ? Math.min(k.w * 0.16, k.h * 0.165) : Math.min(k.w * 0.15, k.h * 0.155, 92), cx = k.x + k.w / 2, cy = k.y + k.h * (nk > 4 ? 0.47 : 0.52);
      const px = Math.min(k.w / 2 - r * 1.25, r * 3.6), py = Math.min(k.h * 0.27, r * 1.95);
      const spots = nk <= 2 ? [
        [
          -px,
          0.25 * r
        ],
        [
          px,
          0.25 * r
        ]
      ] : nk === 3 ? [
        [
          -px,
          -py * 0.7
        ],
        [
          px,
          -py * 0.7
        ],
        [
          0,
          k.h * 0.36
        ]
      ] : [
        [
          -px,
          -py
        ],
        [
          px,
          -py
        ],
        [
          -px,
          py
        ],
        [
          px,
          py
        ],
        [
          0,
          k.h * 0.4
        ]
      ];
      for (let i = 0; i < nk; i++) L.stations.push({
        x: cx + spots[i][0],
        y: cy + spots[i][1],
        r
      });
      L.kuno = {
        x: cx,
        y: cy,
        r: poster ? Math.min(r * 1.65, k.h * 0.26) : Math.min(r * 1.32, k.h * 0.19)
      };
      L.k = k;
      L.sw = L.seats[0].w;
      size.s = r;
      canvas.parentElement?.style.setProperty("--hint-y", `${Math.round(wide ? L.counter + L.barH + (h - L.counter - L.barH) * 0.35 : L.counter + L.barH / 2)}px`);
      const tr = Math.min(r * 0.52, 30), ty = L.wide ? k.y + tr * 1.1 : k.y + tr * 1.15;
      for (let i = 0; i < 4; i++) L.trays.push({
        x: cx,
        y: ty,
        r: tr,
        i
      });
      return L;
    }
    const trayAt = (i, n) => ({
      x: L.trays[0].x + (i - (n - 1) / 2) * L.trays[0].r * 2.3,
      y: L.trays[0].y,
      r: L.trays[0].r
    });
    const guestY = () => {
      const g = Math.min(L.sw * (poster ? L.wide ? 0.64 : 0.47 : 0.42), (L.counter - L.top) * (poster ? 0.33 : 0.27));
      return {
        r: g,
        y: L.counter - g * 0.62
      };
    };
    const spot = (kind, i = 0, n = 1) => {
      if (!L) return {
        x: 0,
        y: 0
      };
      const p = kind === "seat" ? {
        x: L.seats[i]?.x ?? 0,
        y: guestY().y - guestY().r * 0.3
      } : kind === "station" ? L.stations[i] : kind === "crate" ? L.crates[i] : kind === "tray" ? trayAt(i, n) : L.kuno;
      return p ? {
        x: p.x / size.s,
        y: p.y / size.s,
        px: p.x,
        py: p.y
      } : {
        x: 0,
        y: 0,
        px: 0,
        py: 0
      };
    };
    function hit(x, y, run, drag = false) {
      layout(run);
      let best = null, bd = 1;
      const test = (kind, i, p, r) => {
        const d = Math.hypot(x - p.x, y - p.y) / r;
        if (d < bd) {
          bd = d;
          best = {
            kind,
            i
          };
        }
      };
      L.stations.forEach((p, i) => test("station", i, p, p.r * (drag ? 1.7 : 1.25)));
      if (drag) return best;
      L.crates.forEach((p, i) => test("crate", i, p, p.s * 0.66));
      if (run.ink >= run.inkNeed()) test("kuno", 0, L.kuno, L.kuno.r * 0.95);
      for (let i = 0; i < run.tray.length; i++) {
        const p = trayAt(i, run.trayMax());
        test("tray", i, p, p.r * 1.3);
      }
      return best;
    }
    function room(key, W) {
      const id = `${key}/${size.w}/${size.h}/${L ? L.key : "t"}/${L ? L.counter : 0}`;
      if (back && backKey === id) return back;
      backKey = id;
      const cv = back = document.createElement("canvas");
      cv.width = canvas.width;
      cv.height = canvas.height;
      const g = cv.getContext("2d");
      g.scale(size.dpr, size.dpr);
      const { w, h } = size, line2 = L ? L.wide ? h : L.counter : h, u = Math.max(24, Math.min(w, h) / 12);
      let q = g.createLinearGradient(0, 0, 0, line2);
      q.addColorStop(0, W.wall[0]);
      q.addColorStop(1, W.wall[1]);
      g.fillStyle = q;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(255,255,255,0.13)";
      g.lineWidth = 2;
      for (let y = 0, r = 0; y < line2; y += u * 0.8, r++) for (let x = r % 2 ? -u * 0.8 : 0; x < w; x += u * 1.6) {
        g.beginPath();
        g.roundRect(x + 2, y + 2, u * 1.6 - 4, u * 0.8 - 4, u * 0.16);
        g.stroke();
      }
      if (L) {
        const x0 = L.wide ? 0 : 0, x1 = L.wide ? L.x1 + 6 : w, top = L.wide ? 50 : 78, bot = L.counter - 10, r = Math.min((bot - top) * 0.46, L.wide ? 200 : 150), n = Math.max(1, Math.round((x1 - x0) / (r * 2.25)));
        for (let i = 0; i < n; i++) {
          const x = x0 + (i + 0.5) * (x1 - x0) / n, y = (top + bot) / 2;
          g.save();
          g.beginPath();
          g.arc(x, y, r, 0, T2);
          g.clip();
          q = g.createLinearGradient(0, y - r, 0, y + r);
          q.addColorStop(0, W.sea[0]);
          q.addColorStop(1, W.sea[1]);
          g.fillStyle = q;
          g.fillRect(x - r, y - r, r * 2, r * 2);
          g.fillStyle = "rgba(255,255,255,0.13)";
          for (const k of [
            -0.5,
            0.1,
            0.55
          ]) {
            g.beginPath();
            g.moveTo(x + r * k, y - r);
            g.lineTo(x + r * (k + 0.2), y - r);
            g.lineTo(x + r * (k - 0.25), y + r);
            g.lineTo(x + r * (k - 0.6), y + r);
            g.fill();
          }
          g.fillStyle = "rgba(20,40,90,0.28)";
          g.beginPath();
          g.moveTo(x - r, y + r);
          for (let k = 0; k <= 10; k++) g.lineTo(x - r + k * r / 5, y + r * (0.55 + 0.22 * Math.sin(k * 1.7 + i * 2)));
          g.lineTo(x + r, y + r);
          g.fill();
          g.restore();
          g.beginPath();
          g.arc(x, y, r, 0, T2);
          g.lineWidth = u * 0.42;
          g.strokeStyle = INK;
          g.stroke();
          g.lineWidth = u * 0.28;
          g.strokeStyle = W.trim;
          g.stroke();
          for (let k = 0; k < 8; k++) {
            g.beginPath();
            g.arc(x + Math.cos(k * T2 / 8 + 0.4) * r, y + Math.sin(k * T2 / 8 + 0.4) * r, u * 0.055, 0, T2);
            g.fillStyle = INK;
            g.fill();
          }
        }
        const fx = L.wide ? L.x1 : 0, fy = L.wide ? 0 : L.counter, tu = clamp(L.k.w / 9, 26, 60);
        g.save();
        g.beginPath();
        g.rect(fx, fy, w - fx, h - fy);
        g.clip();
        g.fillStyle = W.tile[0];
        g.fillRect(fx, fy, w - fx, h - fy);
        g.fillStyle = W.tile[1];
        for (let y = fy, r2 = 0; y < h; y += tu, r2++) for (let x = fx + (r2 % 2 ? tu : 0); x < w; x += tu * 2) g.fillRect(x, y, tu, tu);
        q = g.createRadialGradient(L.kuno.x, L.kuno.y, 10, L.kuno.x, L.kuno.y, Math.max(L.k.w, L.k.h) * 0.75);
        q.addColorStop(0, "rgba(255,255,255,0.35)");
        q.addColorStop(1, "rgba(90,30,70,0.32)");
        g.fillStyle = q;
        g.fillRect(fx, fy, w - fx, h - fy);
        g.restore();
        if (L.wide) {
          g.fillStyle = INK;
          g.fillRect(L.x1 - 3, 0, 9, h);
          g.fillStyle = W.counter[0];
          g.fillRect(L.x1, 0, 3, h);
        }
        const a = L.crates[0], z = L.crates.at(-1), m = 8;
        if (a) {
          g.beginPath();
          g.roundRect(Math.min(...L.crates.map((p) => p.x)) - a.s / 2 - m, a.y - a.s / 2 - m, Math.max(...L.crates.map((p) => p.x)) - Math.min(...L.crates.map((p) => p.x)) + a.s + m * 2, z.y - a.y + a.s + m * 2, 14);
          g.fillStyle = W.counter[1];
          g.fill();
          g.lineWidth = 3;
          g.strokeStyle = INK;
          g.stroke();
        }
      }
      return cv;
    }
    function counter(W) {
      const y = L.counter, x0 = 0, x1 = L.wide ? L.x1 : size.w, b = L.barH;
      c.fillStyle = INK;
      c.fillRect(x0, y - 3, x1 - x0, b + 6);
      c.fillStyle = W.trim;
      c.fillRect(x0, y, x1 - x0, b * 0.4);
      const n = b * 0.6;
      for (let x = x0, i = 0; x < x1; x += n, i++) {
        c.fillStyle = i % 2 ? W.check : W.counter[0];
        c.fillRect(x, y + b * 0.4, Math.min(n, x1 - x), b * 0.6);
      }
      if (L.wide) {
        c.fillStyle = W.counter[0];
        c.fillRect(x0, y + b + 3, x1 - x0, size.h - y);
        c.fillStyle = W.counter[1];
        for (let x = x0 + 10; x < x1; x += 44) c.fillRect(x, y + b + 3, 14, size.h - y);
      }
    }
    function guest(g, i, run, time) {
      const p = L.seats[i], G = guestY(), k = g.patience / g.max, inT = clamp(g.t / 0.45, 0, 1), out = g.state === "wait" ? 0 : clamp((g.t - 0.35) / 0.5, 0, 1);
      const mood = g.state === "happy" ? "happy" : g.state === "angry" || k < 0.3 ? "angry" : k < 0.55 ? "worried" : "";
      const hide = (1 - inT) * (1 - inT) * G.r * 2.4 + out * G.r * 2.6, shaky = k < 0.3 && g.state === "wait" ? Math.sin(time * 40) * 1.6 : 0, hop = g.state === "happy" ? Math.abs(Math.sin(g.t * 11)) * G.r * 0.2 : 0;
      const big = g.boss ? 1.3 : 1, r = G.r * big;
      c.save();
      c.beginPath();
      c.rect(0, 0, size.w, L.counter + 1);
      c.clip();
      c.translate(p.x + shaky, G.y - (g.boss ? G.r * 0.3 : 0) + hide - hop);
      c.scale(r * 1.15, r * 1.15);
      drawGuest(c, g.kind, {
        mood,
        t: time + i,
        puff: g.boss ? 1 - k : 0,
        look: [
          clamp((L.kuno.x - p.x) / 200, -1, 1) * 0.6,
          0.7
        ]
      });
      c.restore();
      if (g.state !== "wait" || inT < 1) return;
      const n = g.order.length, cols = n > 4 ? 3 : n > 1 ? 2 : 1, rows = Math.ceil(n / cols), top = L.top, room2 = G.y - G.r * (g.boss ? 1.75 : 1.02) - top;
      const s2 = Math.min((L.sw - 10) / Math.max(cols, 1.45), (room2 - 16) / Math.max(rows, 1), L.wide ? Math.max(74, size.h * 0.14) : Math.max(62, size.w * 0.11)) * (g.boss ? 1.06 : 1), bw = Math.max(s2 * cols, s2 * 1.15) + 8, bh = s2 * rows + 14, bx = clamp(p.x - bw / 2, 3, size.w - bw - 3), by = G.y - G.r * (g.boss ? 1.75 : 1.02) - bh - 6;
      const pop = clamp((g.t - 0.45) / 0.18, 0, 1);
      c.save();
      c.translate(p.x, by + bh);
      c.scale(pop, pop);
      c.translate(-p.x, -by - bh);
      c.beginPath();
      c.roundRect(bx, by, bw, bh, 10);
      c.moveTo(p.x - 7, by + bh);
      c.lineTo(p.x, by + bh + 9);
      c.lineTo(p.x + 7, by + bh);
      c.fillStyle = k < 0.3 ? "#ffe0d8" : "#fffdf4";
      c.fill();
      c.lineWidth = 2.5;
      c.strokeStyle = INK;
      c.lineJoin = "round";
      c.stroke();
      c.fillStyle = "rgba(43,18,56,0.2)";
      c.beginPath();
      c.roundRect(bx + 6, by + 5, bw - 12, 6, 3);
      c.fill();
      c.fillStyle = k > 0.55 ? "#35c46a" : k > 0.3 ? "#ffb52e" : "#ff4a3a";
      c.beginPath();
      c.roundRect(bx + 6, by + 5, Math.max(4, (bw - 12) * k), 6, 3);
      c.fill();
      g.order.forEach((d, j) => {
        const inRow = j >= (rows - 1) * cols ? n - (rows - 1) * cols : cols, x = bx + bw / 2 + (j % cols - (inRow - 1) / 2) * s2, y = by + 13 + s2 * (Math.floor(j / cols) + 0.5);
        c.save();
        c.translate(x, y);
        c.scale(s2 * 0.95, s2 * 0.95);
        if (d.done) {
          c.globalAlpha = 0.28;
          drawOrder(c, d);
          c.globalAlpha = 1;
          poly(c, [
            [
              -0.24,
              0
            ],
            [
              -0.05,
              0.2
            ],
            [
              0.28,
              -0.22
            ]
          ], false);
          paint(c, null, INK, 0.2);
          poly(c, [
            [
              -0.24,
              0
            ],
            [
              -0.05,
              0.2
            ],
            [
              0.28,
              -0.22
            ]
          ], false);
          paint(c, null, d.gold ? "#ffc93a" : "#35c46a", 0.12);
        } else drawOrder(c, d);
        c.restore();
      });
      c.restore();
    }
    function armsStep(run, dt, time) {
      const n = run.arms(), K2 = L.kuno;
      while (arms.length < n) arms.push({
        x: K2.x,
        y: K2.y,
        job: null,
        bend: arms.length % 2 ? 1 : -1
      });
      arms.length = n;
      const jobs = [];
      run.stations.forEach((s2, i) => {
        if (s2.food) {
          jobs.push(`${i}a`);
          if (s2.help) jobs.push(`${i}b`);
        }
      });
      for (const a of arms) if (a.job && !jobs.includes(a.job)) a.job = null;
      for (const j of jobs) if (!arms.some((a) => a.job === j)) {
        const p = L.stations[parseInt(j, 10)], f = arms.filter((a) => !a.job).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
        if (f) f.job = j;
      }
      let hurt = run.hurt.length, idle = 0;
      const free = arms.filter((a) => !a.job).length;
      arms.forEach((a, i) => {
        let tx, ty;
        a.hurt = false;
        if (a.job) {
          const p = L.stations[parseInt(a.job, 10)], b = a.job.endsWith("b");
          tx = p.x + (p.x > K2.x ? -1 : p.x < K2.x - 5 ? 1 : 0) * p.r * 0.5 + (b ? p.r * 0.3 : 0);
          ty = p.y + p.r * (b ? 0.5 : 0.3) + Math.sin(time * 14 + i) * p.r * 0.05;
          if (Math.abs(p.x - K2.x) < 6) {
            tx = p.x + (b ? 0.45 : -0.45) * p.r;
            ty = p.y - p.r * 0.2;
          }
        } else {
          const u = free > 1 ? idle / (free - 1) : 0.5, an = mix(Math.PI * 0.92, Math.PI * 0.08, u) + Math.sin(time * 1.7 + i) * 0.13;
          idle++;
          a.hurt = hurt-- > 0;
          const len = K2.r * (1.5 + 0.12 * Math.sin(time * 2.3 + i * 2));
          tx = K2.x + Math.cos(an) * len * 1.05;
          ty = K2.y + K2.r * 0.35 + Math.sin(an) * len * 0.72;
          if (a.hurt) {
            tx += Math.sin(time * 45) * 2;
          }
        }
        const q = 1 - Math.exp(-dt * 17);
        a.x += (tx - a.x) * q;
        a.y += (ty - a.y) * q;
      });
    }
    const armWidth = () => L.kuno.r * 0.3;
    function drawArms() {
      const K2 = L.kuno;
      arms.forEach((a, i) => {
        const d = a.x - K2.x;
        drawArm(c, {
          x: K2.x + clamp(d * 0.12, -K2.r * 0.32, K2.r * 0.32),
          y: K2.y + K2.r * 0.42
        }, a, (d > 0 ? -1 : 1) * K2.r * 0.42 * (i % 2 ? 1 : 0.7), armWidth(), look, {
          hurt: a.hurt
        });
      });
    }
    function station(s2, i, run, time, sel, near) {
      const p = L.stations[i], st = run.look(s2), can = sel && run.can(sel, i) === "", off = sel && !can, n = nudge[i] || 0;
      c.save();
      c.translate(p.x + Math.sin(n * 40) * n * 8, p.y);
      if (can || st === "gold") {
        ell(c, 0, 0, p.r * (1.12 + 0.05 * Math.sin(time * 9)));
        c.fillStyle = st === "gold" ? "rgba(255,205,60,0.55)" : near === i ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.65)";
        c.fill();
        if (can) {
          c.lineWidth = 4;
          c.strokeStyle = STATION[s2.kind];
          c.setLineDash([
            p.r * 0.3,
            p.r * 0.2
          ]);
          c.lineDashOffset = -time * 30;
          c.stroke();
          c.setLineDash([]);
        }
      }
      if (off) c.globalAlpha = 0.45;
      const k = p.r * 1.42 * (near === i && can ? 1.12 : 1) * (st === "gold" ? 1 + 0.05 * Math.sin(time * 12) : 1);
      c.save();
      c.scale(k, k);
      drawStation(c, s2.kind, s2.food, st, time + i);
      c.restore();
      c.globalAlpha = 1;
      c.save();
      c.translate(-p.r * 0.72, -p.r * 0.66);
      c.scale(p.r * 0.62, p.r * 0.62);
      ell(c, 0, 0, 0.5);
      paint(c, STATION[s2.kind], INK, 0.09);
      c.scale(0.8, 0.8);
      drawTool(c, s2.kind);
      c.restore();
      if (s2.food) {
        const R = p.r * 1.12, u = st === "cook" ? s2.t / s2.need : 1, late = s2.t - s2.need, g = run.goldTime();
        const col = st === "cook" ? "#35c46a" : st === "gold" ? "#ffc93a" : "#ff4a3a", v = st === "cook" ? u : st === "gold" ? 1 - late / g : 1 - (late - g) / COOK.ok;
        c.lineCap = "round";
        c.beginPath();
        c.arc(0, 0, R, 0, T2);
        c.lineWidth = p.r * 0.2;
        c.strokeStyle = "rgba(43,18,56,0.75)";
        c.stroke();
        c.beginPath();
        c.arc(0, 0, R, -T2 / 4, -T2 / 4 + T2 * clamp(v, 0.01, 1));
        c.lineWidth = p.r * 0.12;
        c.strokeStyle = col;
        c.stroke();
        if (st !== "cook") {
          c.save();
          c.translate(p.r * 0.75, -p.r * 0.75 - Math.abs(Math.sin(time * 7)) * p.r * 0.2);
          if (st === "gold") {
            star(c, 0, 0, p.r * 0.36);
            c.lineWidth = 3;
            c.fillStyle = "#ffd23f";
          } else {
            poly(c, [
              [
                0,
                -p.r * 0.34
              ],
              [
                p.r * 0.34,
                p.r * 0.26
              ],
              [
                -p.r * 0.34,
                p.r * 0.26
              ]
            ]);
            c.lineWidth = 3;
            c.fillStyle = "#ff4a3a";
          }
          c.fill();
          c.strokeStyle = INK;
          c.lineJoin = "round";
          c.stroke();
          c.restore();
        }
        if (s2.help) {
          c.fillStyle = "#fff";
          c.strokeStyle = INK;
          c.lineWidth = 2.5;
          for (const q of [
            0,
            1
          ]) {
            c.beginPath();
            const x = p.r * (0.5 + q * 0.26), y = p.r * 0.86;
            c.moveTo(x, y - p.r * 0.17);
            c.lineTo(x + p.r * 0.26, y);
            c.lineTo(x, y + p.r * 0.17);
            c.closePath();
            c.stroke();
            c.fill();
          }
        }
      }
      c.restore();
      if (run.gull && run.gull.i === i) {
        const u = clamp(run.gull.t / 0.5, 0, 1);
        c.save();
        c.translate(p.x + (1 - u) * p.r * 4, p.y - p.r * 0.9 - (1 - u) * p.r * 3);
        c.scale(p.r * 1.35, p.r * 1.35);
        drawGull(c, time);
        c.restore();
        c.beginPath();
        c.arc(p.x, p.y, p.r * 1.45, -T2 / 4, -T2 / 4 + T2 * (1 - run.gull.t / SHIFT.gullTime));
        c.lineWidth = 6;
        c.strokeStyle = "#ff4a3a";
        c.stroke();
      }
    }
    function particles(P) {
      const s2 = size.s;
      for (const p of P.pool) {
        if (!p.on) continue;
        const u = p.age / p.life, x = p.x * s2, y = p.y * s2;
        c.globalAlpha = p.kind === "smoke" ? 0.6 * (1 - u) : Math.min(1, (1 - u) * 2.2);
        c.fillStyle = p.color;
        if (p.kind === "ring") {
          c.strokeStyle = p.color;
          c.lineWidth = s2 * 0.14 * (1 - u);
          c.beginPath();
          c.arc(x, y, Math.max(0.1, s2 * p.size * (0.3 + u * 0.7)), 0, T2);
          c.stroke();
        } else if (p.kind === "confetti" || p.kind === "crumb") {
          c.save();
          c.translate(x, y);
          c.rotate(p.rot);
          const z = p.size * s2;
          c.fillRect(-z, -z * 0.6, z * 2, z * 1.2);
          c.restore();
        } else {
          c.beginPath();
          c.arc(x, y, Math.max(0.1, s2 * p.size * (p.kind === "smoke" ? 0.6 + u : 1 - u * 0.6)), 0, T2);
          c.fill();
        }
      }
      c.globalAlpha = 1;
      if (noText) return;
      c.textAlign = "center";
      c.lineJoin = "round";
      for (const x of P.texts) {
        const u = x.age / x.life, z = Math.max(16, s2 * x.size) * (u < 0.15 ? 0.6 + u * 2.7 : 1), px = clamp(x.x * s2, 44, size.w - 44), py = Math.max(70, x.y * s2);
        c.globalAlpha = Math.min(1, (1 - u) * 3);
        c.font = `${z}px 'Lilita One', sans-serif`;
        c.lineWidth = z * 0.24;
        c.strokeStyle = INK;
        c.strokeText(x.str, px, py);
        c.fillStyle = x.color;
        c.fillText(x.str, px, py);
      }
      c.globalAlpha = 1;
    }
    function darkness(run, drag) {
      const k = clamp(Math.min(run.dark, SHIFT.blackoutTime - run.dark) / 0.4, 0, 1);
      if (k <= 0) return;
      if (!veil) veil = document.createElement("canvas");
      const q = 4, w = Math.ceil(size.w / q), h = Math.ceil(size.h / q);
      if (veil.width !== w || veil.height !== h) {
        veil.width = w;
        veil.height = h;
      }
      const g = veil.getContext("2d");
      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, w, h);
      g.fillStyle = `rgba(16,8,44,${0.86 * k})`;
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = "destination-out";
      const hole = (x, y, r, a = 1) => {
        const f = g.createRadialGradient(x / q, y / q, 0, x / q, y / q, r / q);
        f.addColorStop(0, `rgba(0,0,0,${a})`);
        f.addColorStop(0.5, `rgba(0,0,0,${a * 0.8})`);
        f.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = f;
        g.fillRect((x - r) / q, (y - r) / q, 2 * r / q, 2 * r / q);
      };
      run.stations.forEach((s2, i) => hole(L.stations[i].x, L.stations[i].y, L.stations[i].r * (s2.food ? 2.6 : 1.5), s2.food ? 1 : 0.5));
      hole(L.kuno.x, L.kuno.y, L.kuno.r * 1.6, 0.8);
      for (const p of L.crates) hole(p.x, p.y, p.s * 0.8, 0.6);
      run.seats.forEach((s2, i) => {
        if (s2 && s2.state === "wait") hole(L.seats[i].x, L.counter * 0.62, L.sw * 0.75, 0.34);
      });
      if (drag) hole(drag.x, drag.y, 130);
      c.drawImage(veil, 0, 0, size.w, size.h);
    }
    function render(run, o) {
      const { time, particles: P, shake, flash, drag, sel, cursor = -1 } = o, dt = clamp(time - lastTime, 0, 0.05);
      lastTime = time;
      layout(run);
      const key = WORLDS[Math.floor((run.level - 1) / LEVELS_PER_WORLD) % WORLDS.length], W = WORLD[key];
      c.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      c.drawImage(room(key, W), 0, 0, size.w, size.h);
      if (shake) c.translate(shake.x * 14, shake.y * 14);
      for (const k in nudge) if ((nudge[k] -= dt * 2.6) <= 0) delete nudge[k];
      kick2 = Math.max(0, kick2 - dt * 3);
      inkT = Math.max(0, inkT - dt);
      if (quality !== "low") {
        c.fillStyle = "rgba(255,255,255,0.35)";
        const x1 = L.wide ? L.x1 : size.w;
        for (let i = 0; i < 10; i++) {
          const u = (time * (0.06 + i % 3 * 0.02) + i * 0.13) % 1;
          c.beginPath();
          c.arc((i * 83.3 + 20) % x1 + Math.sin(time + i) * 6, L.counter - u * (L.counter - 70), 2 + i % 3, 0, T2);
          c.fill();
        }
      }
      run.seats.forEach((g, i) => {
        if (g && g.state !== "wait") guest(g, i, run, time);
      });
      run.seats.forEach((g, i) => {
        if (g && g.state === "wait" && !g.boss) guest(g, i, run, time);
      });
      run.seats.forEach((g, i) => {
        if (g && g.state === "wait" && g.boss) guest(g, i, run, time);
      });
      counter(W);
      armsStep(run, dt, time);
      const tn = run.trayMax();
      for (let i = 0; i < tn; i++) {
        const p = trayAt(i, tn);
        c.save();
        c.translate(p.x, p.y);
        c.scale(p.r * 2, p.r * 2);
        ell(c, 0, 0.06, 0.5, 0.46);
        paint(c, "rgba(43,18,56,0.25)", null);
        ell(c, 0, 0, 0.5, 0.46);
        paint(c, "#fff", INK, 0.06);
        ell(c, 0, 0, 0.36, 0.32);
        paint(c, null, "#d8dfea", 0.04);
        const d = run.tray[i];
        if (d) {
          c.scale(0.78, 0.78);
          drawOrder(c, d);
        }
        c.restore();
      }
      const near = drag ? hit(drag.x, drag.y, run, true)?.i : -1;
      run.stations.forEach((s2, i) => station(s2, i, run, time, sel, near));
      if (cursor >= 0 && L.stations[cursor]) {
        const p = L.stations[cursor];
        c.lineWidth = 5;
        c.strokeStyle = "#fff";
        c.beginPath();
        c.arc(p.x, p.y, p.r * 1.42, 0, T2);
        c.stroke();
        c.lineWidth = 2;
        c.strokeStyle = INK;
        c.beginPath();
        c.arc(p.x, p.y, p.r * 1.5, 0, T2);
        c.stroke();
      }
      drawArms();
      const K2 = L.kuno, need = run.inkNeed(), full = run.ink >= need;
      const worst = run.seats.reduce((m, g) => g && g.state === "wait" ? Math.min(m, g.patience / g.max) : m, 1);
      c.save();
      c.translate(K2.x, K2.y - kick2 * K2.r * 0.25);
      if (full) {
        ell(c, 0, 0, K2.r * (1.12 + 0.06 * Math.sin(time * 8)));
        c.fillStyle = (INKS[look.ink] || INKS.black)[1];
        c.globalAlpha = 0.5;
        c.fill();
        c.globalAlpha = 1;
      }
      c.save();
      c.scale(K2.r * 1.55, K2.r * 1.55);
      drawKuno(c, {
        look,
        t: time,
        mood: run.phase === "clear" ? "happy" : run.hurt.length ? "worried" : worst < 0.3 ? "worried" : "",
        gaze: drag ? [
          clamp((drag.x - K2.x) / 120, -1, 1),
          clamp((drag.y - K2.y) / 120, -1, 1)
        ] : [
          Math.sin(time * 0.9) * 0.5,
          0.2
        ],
        squash: kick2 * 0.12
      });
      c.restore();
      const ir = K2.r * 0.3, ix = K2.r * 0.92, iy = K2.r * 0.62;
      c.translate(ix, iy);
      const cols = INKS[look.ink] || INKS.black;
      const dr = ir * (full ? 1.3 + 0.12 * Math.sin(time * 10) : 1);
      c.beginPath();
      c.moveTo(0, -dr * 1.5);
      c.bezierCurveTo(dr * 0.5, -dr * 0.7, dr, -dr * 0.4, dr, dr * 0.15);
      c.arc(0, dr * 0.15, dr, 0, Math.PI);
      c.bezierCurveTo(-dr, -dr * 0.4, -dr * 0.5, -dr * 0.7, 0, -dr * 1.5);
      c.closePath();
      c.fillStyle = "#fff";
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = cols[0];
      const lv = dr * 2.7 * Math.min(1, run.ink / need);
      c.fillRect(-dr * 1.5, dr * 1.2 - lv, dr * 3, lv + 2);
      c.restore();
      c.lineWidth = 3;
      c.strokeStyle = INK;
      c.stroke();
      c.restore();
      L.crates.forEach((p, i) => {
        const f = run.foods[i], on = sel === f;
        c.save();
        c.translate(p.x, p.y - (on ? 6 : 0));
        const s2 = p.s * 0.9;
        c.beginPath();
        c.roundRect(-s2 / 2, -s2 / 2, s2, s2, s2 * 0.2);
        c.fillStyle = on ? "#fff6c8" : "#fffdf4";
        c.fill();
        c.lineWidth = on ? 4 : 2.5;
        c.strokeStyle = on ? "#ff5348" : INK;
        c.stroke();
        c.scale(s2 * 0.86, s2 * 0.86);
        if (!(drag && drag.food === f)) drawFood(c, f, time);
        c.restore();
      });
      flying = flying.filter((f) => (f.t += dt) < f.life);
      for (const f of flying) {
        const u = f.t / f.life, x = mix(f.a.px, f.b.px, u), y = mix(f.a.py, f.b.py, u) - Math.sin(u * Math.PI) * 50;
        c.save();
        c.translate(x, y);
        c.rotate(u * 4 * (f.spin || 0));
        const z = size.s * 0.95;
        c.scale(z, z);
        if (f.gold) {
          ell(c, 0, 0, 0.58);
          c.fillStyle = "rgba(255,210,63,0.6)";
          c.fill();
        }
        drawFood(c, f.food, time);
        c.restore();
      }
      particles(P);
      if (run.dark > 0) darkness(run, drag);
      if (drag) {
        c.save();
        c.translate(drag.x, drag.y - (drag.touch ? 34 : 0));
        const z = Math.max(56, size.s * 1.25);
        c.scale(z, z);
        c.globalAlpha = 0.25;
        ell(c, 0.05, 0.42, 0.34, 0.1);
        c.fillStyle = INK;
        c.fill();
        c.globalAlpha = 1;
        drawFood(c, drag.food, time);
        c.restore();
      }
      if (inkT > 0) {
        const cl = INKS[look.ink] || INKS.black, u = 1 - inkT / 0.9;
        c.globalAlpha = 0.75 * (1 - u);
        for (let i = 0; i < 16; i++) {
          const a = i * 2.4, r = (60 + i * 53 % 150) * (0.4 + u * 1.6);
          c.fillStyle = cl[i % cl.length];
          c.beginPath();
          c.arc(K2.x + Math.cos(a) * r, K2.y + Math.sin(a) * r, (18 + i * 7 % 26) * (1 - u * 0.4), 0, T2);
          c.fill();
        }
        c.globalAlpha = 1;
      }
      if (flash > 0.01) {
        c.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
        c.fillStyle = `rgba(255,255,255,${flash})`;
        c.fillRect(0, 0, size.w, size.h);
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
    }
    function title(time) {
      const keep = L;
      L = null;
      const W = WORLD.reef, { w, h } = size, wide = w > h * 1.05;
      c.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      c.drawImage(room("reef", W), 0, 0, w, h);
      L = keep;
      const x = wide ? w * 0.28 : w / 2, y = wide ? h * 0.56 : h * 0.51, r = wide ? Math.min(h * 0.24, w * 0.12) : Math.min(w * 0.21, h * 0.112);
      c.save();
      c.beginPath();
      c.arc(x, y - r * 0.1, r * 2.15, 0, T2);
      const q = c.createLinearGradient(0, y - r * 2, 0, y + r * 2);
      q.addColorStop(0, W.sea[0]);
      q.addColorStop(1, W.sea[1]);
      c.fillStyle = q;
      c.fill();
      c.lineWidth = r * 0.24;
      c.strokeStyle = INK;
      c.stroke();
      c.lineWidth = r * 0.15;
      c.strokeStyle = W.trim;
      c.stroke();
      c.restore();
      const foods = [
        "fish",
        "tomato",
        "shrimp",
        "kelp",
        "melon",
        "mussel"
      ], pts = [];
      for (let i = 0; i < 6; i++) {
        const u = (time * 0.32 + i / 6) % 1, a = Math.PI * (1.12 + u * 0.76), R = r * 1.85, X = x + Math.cos(a) * R, Y = y - r * 0.1 + Math.sin(a) * R * 0.95;
        c.save();
        c.translate(X, Y);
        c.rotate(time * 2 + i);
        c.scale(r * 0.62, r * 0.62);
        drawFood(c, foods[i]);
        c.restore();
      }
      for (let i = 0; i < 8; i++) {
        const s2 = i < 4 ? -1 : 1, k = i % 4, up = k === 0;
        pts.push({
          x: x + s2 * r * (up ? 1.65 : 0.8 + k * 0.38) + Math.sin(time * 2 + i) * r * 0.08,
          y: y + (up ? -r * 0.35 + Math.sin(time * 5 + s2) * r * 0.16 : r * (1.55 - k * 0.24)) + Math.cos(time * 2 + i) * r * 0.06,
          s: s2
        });
      }
      pts.forEach((p, i) => drawArm(c, {
        x: x + p.s * r * 0.2,
        y: y + r * 0.45
      }, p, -p.s * r * (i % 4 === 0 ? -0.6 : 0.4), r * 0.3, look));
      c.save();
      c.translate(x, y);
      c.scale(r * 1.75, r * 1.75);
      drawKuno(c, {
        look,
        t: time,
        mood: time % 5 > 4 ? "happy" : "",
        gaze: [
          Math.sin(time * 1.6) * 0.8,
          -0.6
        ]
      });
      c.restore();
      c.setTransform(1, 0, 0, 1, 0, 0);
    }
    function onCanvas(cv, draw, unit, cy) {
      const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.round((r.width || cv.width / dpr) * dpr), h = Math.round((r.height || cv.height / dpr) * dpr);
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      const g = cv.getContext("2d");
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, w, h);
      const s2 = Math.min(w, h) / unit;
      g.translate(w / 2, h * cy);
      g.scale(s2, s2);
      draw(g);
    }
    function icon(kind) {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 120;
      const g = cv.getContext("2d");
      g.translate(60, 62);
      g.scale(84, 84);
      if (kind === "gull") drawGull(g, 0.1);
      else if (kind === "dark") {
        ell(g, 0, 0, 0.42);
        paint(g, "#1a1448");
        star(g, 0, 0, 0.26);
        paint(g, "#ffd23f");
      } else if (STATION[kind]) {
        g.scale(0.92, 0.92);
        drawStation(g, kind, null, "", 0);
      } else if ([
        "crab",
        "clown",
        "turtle",
        "star",
        "shark",
        "puffer"
      ].includes(kind)) {
        g.scale(0.82, 0.82);
        drawGuest(g, kind, {
          t: 1
        });
      } else drawFood(g, kind);
      return cv;
    }
    return {
      size,
      resize,
      render,
      title,
      hit,
      spot,
      icon,
      layout,
      toScreen: (x, y) => ({
        x: x * size.s,
        y: y * size.s
      }),
      toWorld: (x, y) => ({
        x: x / size.s,
        y: y / size.s
      }),
      nudge(i) {
        nudge[i] = 0.45;
      },
      kick() {
        kick2 = 1;
      },
      splashInk() {
        inkT = 0.9;
        kick2 = 1;
      },
      fly(food, a, b, o = {}) {
        flying.push({
          food,
          a,
          b,
          t: 0,
          life: 0.34,
          ...o
        });
        if (flying.length > 20) flying.shift();
      },
      clear() {
        flying = [];
        arms = [];
        nudge = {};
        inkT = 0;
        L = null;
      },
      get quality() {
        return quality;
      },
      get look() {
        return look;
      },
      get reduced() {
        return reducedMotion;
      },
      setQuality(q) {
        quality = q;
        resize();
      },
      setLook(l) {
        look = l;
      },
      setNoText(v) {
        noText = v;
      },
      setZoom(z) {
        poster = z > 1;
        L = null;
      },
      portrait(cv, l, time = 0, mood = "") {
        onCanvas(cv, (g) => {
          if (cv.classList.contains("mirror") && l && INKS[l.ink]) INKS[l.ink].forEach((col, i) => {
            ell(g, 0.95 + i % 2 * 0.22, 0.35 - i * 0.24, 0.13);
            g.fillStyle = col;
            g.fill();
          });
          const k = l || look;
          for (let i = 0; i < 6; i++) {
            const s2 = i < 3 ? -1 : 1, q = i % 3;
            drawArm(g, {
              x: s2 * 0.2,
              y: 0.36
            }, {
              x: s2 * (0.3 + q * 0.24) + Math.sin(time * 2 + i) * 0.03,
              y: 0.82 - q * 0.12 + Math.cos(time * 2 + i) * 0.03
            }, -s2 * 0.2, 0.19, k);
          }
          drawKuno(g, {
            look: k,
            t: time,
            mood: mood === "sad" ? "worried" : mood
          });
        }, 2.15, 0.56);
      },
      albumIcon(cv, id, known) {
        onCanvas(cv, (g) => {
          drawDish(g, id);
          if (!known) {
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.globalCompositeOperation = "source-in";
            g.fillStyle = "rgba(43,18,56,0.5)";
            g.fillRect(0, 0, cv.width, cv.height);
            g.globalCompositeOperation = "source-over";
          }
        }, 1.75, 0.52);
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/render/particles.js
  var MAX = 520;
  function createParticles() {
    const pool = [];
    for (let i = 0; i < MAX; i++) pool.push({
      on: false
    });
    let cursor = 0;
    const texts = [];
    const rnd = (a, b) => a + Math.random() * (b - a);
    let turned = false;
    function add(p) {
      if (turned) [p.vx, p.vy] = [
        -p.vy,
        p.vx
      ];
      for (let k = 0; k < 40; k++) {
        const q = pool[cursor];
        cursor = (cursor + 1) % MAX;
        if (!q.on || k === 39) {
          Object.assign(q, {
            on: true,
            age: 0,
            g: 0,
            drag: 0.92,
            size: 0.1,
            kind: "dot",
            spin: 0,
            rot: Math.random() * 6
          }, p);
          return;
        }
      }
    }
    return {
      pool,
      texts,
      setTurned(v) {
        turned = !!v;
      },
      crumbs(x, y, colors, n = 3, speed = 4, a = null) {
        for (let i = 0; i < n; i++) {
          const b = a === null ? rnd(0, 6.283) : a - (turned ? Math.PI / 2 : 0) + Math.PI + rnd(-1, 1), v = speed * rnd(0.3, 1);
          add({
            kind: "crumb",
            x: x + rnd(-0.3, 0.3),
            y: y + rnd(-0.3, 0.3),
            vx: Math.cos(b) * v,
            vy: Math.sin(b) * v - 1,
            g: 16,
            life: rnd(0.3, 0.65),
            color: colors[Math.random() * colors.length | 0],
            size: rnd(0.07, 0.19),
            spin: rnd(-9, 9)
          });
        }
      },
      spark(x, y, color, n = 6, speed = 6) {
        for (let i = 0; i < n; i++) {
          const b = rnd(0, 6.283), v = speed * rnd(0.3, 1);
          add({
            kind: "spark",
            x,
            y,
            vx: Math.cos(b) * v,
            vy: Math.sin(b) * v,
            life: rnd(0.25, 0.55),
            color,
            size: rnd(0.05, 0.12)
          });
        }
      },
      ring(x, y, color, r = 1, life = 0.35) {
        add({
          kind: "ring",
          x,
          y,
          vx: 0,
          vy: 0,
          life,
          color,
          size: r
        });
      },
      smoke(x, y, color, n = 6, r = 0.6, speed = 2.5) {
        for (let i = 0; i < n; i++) {
          const b = rnd(0, 6.283), v = speed * rnd(0.2, 1);
          add({
            kind: "smoke",
            x: x + Math.cos(b) * 0.3,
            y: y + Math.sin(b) * 0.3,
            vx: Math.cos(b) * v,
            vy: Math.sin(b) * v - 0.8,
            drag: 0.9,
            life: rnd(0.45, 0.95),
            color,
            size: r * rnd(0.6, 1.2)
          });
        }
      },
      ember(x, y, n = 1) {
        for (let i = 0; i < n; i++) add({
          kind: "spark",
          glow: true,
          x: x + rnd(-0.4, 0.4),
          y,
          vx: rnd(-0.8, 0.8),
          vy: rnd(-4.5, -1.5),
          drag: 0.98,
          life: rnd(0.5, 1.2),
          color: Math.random() < 0.5 ? "#ffc23a" : "#ff7a14",
          size: rnd(0.05, 0.11)
        });
      },
      confetti(x, y, n = 50, colors = [
        "#ffd23f",
        "#ff7a59",
        "#5ff0e0",
        "#8bd450",
        "#fff"
      ]) {
        for (let i = 0; i < n; i++) {
          const b = -Math.PI / 2 + rnd(-1.1, 1.1), v = rnd(6, 15);
          add({
            kind: "confetti",
            x,
            y,
            vx: Math.cos(b) * v,
            vy: Math.sin(b) * v,
            g: 13,
            drag: 0.97,
            life: rnd(1, 2),
            color: colors[i % colors.length],
            size: rnd(0.12, 0.2),
            spin: rnd(-8, 8)
          });
        }
      },
      text(x, y, str, color = "#fff", size = 0.7, life = 0.8) {
        let tx = x, ty = y;
        for (const t2 of texts) {
          if (t2.age > 0.25) continue;
          if (turned) {
            if (Math.abs(t2.y - y) < 1.6 && Math.abs(t2.x - tx) < 0.6) tx = t2.x + 0.65;
          } else if (Math.abs(t2.x - x) < 1.6 && Math.abs(t2.y - ty) < 0.6) ty = t2.y - 0.65;
        }
        if (texts.length > 24) texts.shift();
        texts.push({
          x: tx,
          y: ty,
          str,
          color,
          size,
          life,
          age: 0
        });
      },
      update(dt) {
        for (const p of pool) {
          if (!p.on) continue;
          p.age += dt;
          if (p.age >= p.life) {
            p.on = false;
            continue;
          }
          const d = Math.pow(p.drag, dt * 60);
          p.vx *= d;
          p.vy *= d;
          if (turned) p.vx -= p.g * dt;
          else p.vy += p.g * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.spin * dt;
        }
        for (let i = texts.length - 1; i >= 0; i--) {
          const t2 = texts[i];
          t2.age += dt;
          {
            const k = dt * 1.6 * (1 - t2.age / t2.life);
            if (turned) t2.x += k;
            else t2.y -= k;
          }
          if (t2.age >= t2.life) texts.splice(i, 1);
        }
      },
      clear() {
        for (const p of pool) p.on = false;
        texts.length = 0;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/audio/engine.js
  function createAudioEngine() {
    const AC = window.AudioContext || window.webkitAudioContext;
    const state = {
      platformEnabled: true,
      paused: false,
      muted: false,
      music: 0.7,
      sfx: 0.9
    };
    let ctx = null;
    let suspendTimer = 0;
    const nodes = {};
    let noise = null;
    function build() {
      if (!AC) return;
      try {
        ctx = new AC({
          latencyHint: "interactive"
        });
      } catch {
        ctx = null;
        return;
      }
      nodes.master = ctx.createGain();
      nodes.master.gain.value = 0;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.knee.value = 12;
      comp.ratio.value = 4;
      comp.attack.value = 3e-3;
      comp.release.value = 0.25;
      nodes.master.connect(comp).connect(ctx.destination);
      nodes.musicFilter = ctx.createBiquadFilter();
      nodes.musicFilter.type = "lowpass";
      nodes.musicFilter.frequency.value = 2e3;
      nodes.musicFilter.Q.value = 0.8;
      nodes.music = ctx.createGain();
      nodes.music.gain.value = 0;
      nodes.musicFilter.connect(nodes.music).connect(nodes.master);
      nodes.delaySend = ctx.createGain();
      nodes.delaySend.gain.value = 0.28;
      const delay = ctx.createDelay(1);
      delay.delayTime.value = 0.36;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.33;
      const tone2 = ctx.createBiquadFilter();
      tone2.type = "lowpass";
      tone2.frequency.value = 2600;
      nodes.delaySend.connect(delay);
      delay.connect(tone2).connect(feedback).connect(delay);
      tone2.connect(nodes.musicFilter);
      nodes.delay = delay;
      nodes.sfx = ctx.createGain();
      nodes.sfx.gain.value = 0;
      nodes.sfx.connect(nodes.master);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      apply();
    }
    const audible = () => state.platformEnabled && !state.muted && !state.paused;
    function apply() {
      if (!ctx) return;
      const t2 = ctx.currentTime;
      clearTimeout(suspendTimer);
      nodes.music.gain.setTargetAtTime(state.music * 0.5, t2, 0.05);
      nodes.sfx.gain.setTargetAtTime(state.sfx * 0.85, t2, 0.02);
      if (audible()) {
        if (ctx.state !== "running") ctx.resume().catch(() => {
        });
        nodes.master.gain.setTargetAtTime(1, t2, 0.02);
      } else {
        nodes.master.gain.setTargetAtTime(0, t2, 0.01);
        suspendTimer = setTimeout(() => {
          if (!audible() && ctx.state === "running") ctx.suspend().catch(() => {
          });
        }, 80);
      }
    }
    return {
      get ctx() {
        return ctx;
      },
      get nodes() {
        return nodes;
      },
      get noise() {
        return noise;
      },
      get ready() {
        return !!ctx && ctx.state === "running" && audible();
      },
      get muted() {
        return state.muted;
      },
      get audible() {
        return audible();
      },
      // Create the context as early as possible; the browser may keep it suspended until a tap.
      start() {
        if (!ctx) build();
        if (ctx && audible() && ctx.state !== "running") ctx.resume().catch(() => {
        });
      },
      // Call from a user gesture (pointerdown / keydown).
      unlock() {
        if (!ctx) build();
        if (!ctx) return;
        if (audible() && ctx.state !== "running") ctx.resume().catch(() => {
        });
        try {
          const src = ctx.createBufferSource();
          src.buffer = ctx.createBuffer(1, 1, 22050);
          src.connect(ctx.destination);
          src.start(0);
        } catch {
        }
      },
      setPlatformEnabled(v) {
        state.platformEnabled = !!v;
        apply();
      },
      setPaused(v) {
        state.paused = !!v;
        apply();
      },
      setMuted(v) {
        state.muted = !!v;
        apply();
      },
      toggleMuted() {
        state.muted = !state.muted;
        apply();
        return state.muted;
      },
      setVolumes(music, sfx) {
        state.music = music;
        state.sfx = sfx;
        apply();
      }
    };
  }
  var midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/audio/synth.js
  function voice(ctx, dest, t2, attack, peak, decay, sustain, release, dur) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(1e-4, t2);
    g.gain.linearRampToValueAtTime(peak, t2 + attack);
    g.gain.setTargetAtTime(peak * sustain, t2 + attack, decay / 3);
    g.gain.setTargetAtTime(1e-4, t2 + Math.max(attack, dur), release / 4);
    g.connect(dest);
    return g;
  }
  function noiseSource(a, t2, dur) {
    const src = a.ctx.createBufferSource();
    src.buffer = a.noise;
    src.loop = true;
    src.start(t2, Math.random() * 0.5);
    src.stop(t2 + dur);
    return src;
  }
  function kick(a, dest, t2, vol = 1) {
    const ctx = a.ctx;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(155, t2);
    o.frequency.exponentialRampToValueAtTime(44, t2 + 0.11);
    const g = ctx.createGain();
    g.gain.setValueAtTime(1e-4, t2);
    g.gain.linearRampToValueAtTime(vol, t2 + 3e-3);
    g.gain.exponentialRampToValueAtTime(1e-3, t2 + 0.34);
    o.connect(g).connect(dest);
    o.start(t2);
    o.stop(t2 + 0.36);
  }
  function snare(a, dest, t2, vol = 1) {
    const ctx = a.ctx;
    const n = noiseSource(a, t2, 0.22);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1900;
    bp.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol * 0.7, t2);
    g.gain.exponentialRampToValueAtTime(1e-3, t2 + 0.2);
    n.connect(bp).connect(g).connect(dest);
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(200, t2);
    o.frequency.exponentialRampToValueAtTime(120, t2 + 0.08);
    const og = ctx.createGain();
    og.gain.setValueAtTime(vol * 0.5, t2);
    og.gain.exponentialRampToValueAtTime(1e-3, t2 + 0.1);
    o.connect(og).connect(dest);
    o.start(t2);
    o.stop(t2 + 0.12);
  }
  function hat2(a, dest, t2, vol = 1, open = false) {
    const ctx = a.ctx;
    const len = open ? 0.14 : 0.035;
    const n = noiseSource(a, t2, len + 0.02);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 7200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol * 0.32, t2);
    g.gain.exponentialRampToValueAtTime(1e-3, t2 + len);
    n.connect(hp).connect(g).connect(dest);
  }
  function bass(a, dest, t2, midi, dur, vol = 1, bright = 1) {
    const ctx = a.ctx;
    const f = midiToFreq(midi);
    const o = ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = f;
    const sub = ctx.createOscillator();
    sub.type = "square";
    sub.frequency.value = f / 2;
    const subG = ctx.createGain();
    subG.gain.value = 0.35;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.value = 7;
    lp.frequency.setValueAtTime(380 + 1600 * bright, t2);
    lp.frequency.exponentialRampToValueAtTime(260 + 240 * bright, t2 + dur * 0.8);
    const g = voice(ctx, dest, t2, 4e-3, vol * 0.42, 0.12, 0.55, 0.05, dur);
    o.connect(lp);
    sub.connect(subG).connect(lp);
    lp.connect(g);
    o.start(t2);
    sub.start(t2);
    o.stop(t2 + dur + 0.1);
    sub.stop(t2 + dur + 0.1);
  }
  function pad(a, dest, t2, midis, dur, vol = 1) {
    const ctx = a.ctx;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1500;
    const g = voice(ctx, dest, t2, 0.35, vol * 0.11, 0.6, 0.85, 0.5, dur);
    lp.connect(g);
    for (const m of midis) {
      for (const detune of [
        -8,
        8
      ]) {
        const o = ctx.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = midiToFreq(m);
        o.detune.value = detune;
        o.connect(lp);
        o.start(t2);
        o.stop(t2 + dur + 0.6);
      }
    }
  }
  function lead(a, dest, send, t2, midi, dur, vol = 1, wave = "square") {
    const ctx = a.ctx;
    const f = midiToFreq(midi);
    const g = voice(ctx, dest, t2, 8e-3, vol * 0.2, 0.15, 0.7, 0.09, dur);
    if (send) g.connect(send);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = wave === "sine" || wave === "triangle" ? 8e3 : 3800;
    lp.connect(g);
    const o = ctx.createOscillator();
    o.type = wave;
    o.frequency.value = f;
    o.connect(lp);
    const extra = [];
    if (wave === "sawtooth" || wave === "square") {
      const o2 = ctx.createOscillator();
      o2.type = wave;
      o2.frequency.value = f;
      o2.detune.value = 9;
      const g2 = ctx.createGain();
      g2.gain.value = 0.5;
      o2.connect(g2).connect(lp);
      extra.push(o2);
    }
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 5.6;
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(0, t2);
    depth.gain.linearRampToValueAtTime(f * 6e-3, t2 + Math.min(0.35, dur));
    lfo.connect(depth).connect(o.frequency);
    for (const osc of [
      o,
      lfo,
      ...extra
    ]) {
      osc.start(t2);
      osc.stop(t2 + dur + 0.25);
    }
  }
  function pluck(a, dest, t2, midi, vol = 1, wave = "triangle", len = 0.16) {
    const ctx = a.ctx;
    const o = ctx.createOscillator();
    o.type = wave;
    o.frequency.value = midiToFreq(midi);
    const g = ctx.createGain();
    g.gain.setValueAtTime(1e-4, t2);
    g.gain.linearRampToValueAtTime(vol * 0.16, t2 + 4e-3);
    g.gain.exponentialRampToValueAtTime(1e-3, t2 + len);
    o.connect(g).connect(dest);
    o.start(t2);
    o.stop(t2 + len + 0.02);
  }
  function tone(a, dest, t2, { type = "square", from = 440, to = from, dur = 0.12, vol = 0.3, attack = 4e-3, curve = "exp" }) {
    const ctx = a.ctx;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(from, t2);
    if (to !== from) {
      if (curve === "exp") o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t2 + dur);
      else o.frequency.linearRampToValueAtTime(to, t2 + dur);
    }
    const g = ctx.createGain();
    g.gain.setValueAtTime(1e-4, t2);
    g.gain.linearRampToValueAtTime(vol, t2 + attack);
    g.gain.exponentialRampToValueAtTime(1e-3, t2 + dur);
    o.connect(g).connect(dest);
    o.start(t2);
    o.stop(t2 + dur + 0.02);
  }
  function noiseBurst(a, dest, t2, { dur = 0.2, vol = 0.3, type = "bandpass", from = 1e3, to = from, q = 1 }) {
    const ctx = a.ctx;
    const n = noiseSource(a, t2, dur + 0.02);
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(from, t2);
    if (to !== from) f.frequency.exponentialRampToValueAtTime(to, t2 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(1e-4, t2);
    g.gain.linearRampToValueAtTime(vol, t2 + Math.min(0.02, dur / 3));
    g.gain.exponentialRampToValueAtTime(1e-3, t2 + dur);
    n.connect(f).connect(g).connect(dest);
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/audio/band.js
  function createBand(a, song) {
    let timer = 0, step = 0, next = 0;
    const state = {
      scene: "menu",
      world: 0,
      heat: 0,
      boss: false
    };
    const len = () => 60 / song.bpm(state) / 4;
    function schedule() {
      if (!a.ready) return;
      const now = a.ctx.currentTime;
      if (next < now - 0.25 || next > now + 1) next = now + 0.05;
      while (next < now + 0.13) {
        song.play(step & 63, next, len(), state, a);
        next += len();
        step++;
      }
    }
    const filter = () => {
      if (a.ctx) a.nodes.musicFilter.frequency.setTargetAtTime(song.filter(state), a.ctx.currentTime, 0.25);
    };
    return {
      state,
      start() {
        if (!timer) {
          timer = setInterval(schedule, 25);
          schedule();
          filter();
        }
      },
      stop() {
        clearInterval(timer);
        timer = 0;
      },
      setScene(s2) {
        if (s2 === state.scene) return;
        state.scene = s2;
        step = 0;
        if (s2 === "menu" || s2 === "over") {
          state.heat = 0;
          state.boss = false;
        }
        filter();
      },
      setWorld(w) {
        state.world = w | 0;
      },
      setHeat(v) {
        v = Math.max(0, Math.min(1, v));
        if (Math.abs(v - state.heat) > 0.08) {
          state.heat = v;
          filter();
        }
      },
      setBoss(v) {
        state.boss = !!v;
      }
    };
  }
  var byStep = (list2) => new Map(list2.map(([s2, n, l]) => [
    s2,
    [
      n,
      l
    ]
  ]));

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/audio/music.js
  var TUNES = [
    [
      [
        0,
        74,
        2
      ],
      [
        3,
        77,
        1
      ],
      [
        4,
        81,
        3
      ],
      [
        8,
        80,
        1
      ],
      [
        9,
        81,
        2
      ],
      [
        12,
        77,
        3
      ],
      [
        16,
        74,
        2
      ],
      [
        19,
        77,
        1
      ],
      [
        20,
        82,
        3
      ],
      [
        25,
        81,
        1
      ],
      [
        26,
        79,
        1
      ],
      [
        28,
        77,
        3
      ],
      [
        32,
        79,
        2
      ],
      [
        35,
        82,
        1
      ],
      [
        36,
        86,
        3
      ],
      [
        40,
        84,
        1
      ],
      [
        42,
        82,
        1
      ],
      [
        44,
        79,
        3
      ],
      [
        48,
        81,
        2
      ],
      [
        51,
        79,
        1
      ],
      [
        52,
        77,
        2
      ],
      [
        55,
        76,
        1
      ],
      [
        56,
        73,
        2
      ],
      [
        60,
        76,
        3
      ]
    ],
    [
      [
        0,
        81,
        1
      ],
      [
        2,
        81,
        1
      ],
      [
        3,
        81,
        1
      ],
      [
        6,
        77,
        2
      ],
      [
        10,
        74,
        2
      ],
      [
        14,
        77,
        1
      ],
      [
        16,
        82,
        1
      ],
      [
        18,
        82,
        1
      ],
      [
        19,
        81,
        1
      ],
      [
        22,
        77,
        2
      ],
      [
        26,
        74,
        3
      ],
      [
        32,
        79,
        1
      ],
      [
        34,
        79,
        1
      ],
      [
        35,
        82,
        1
      ],
      [
        38,
        86,
        3
      ],
      [
        43,
        84,
        1
      ],
      [
        44,
        82,
        2
      ],
      [
        48,
        81,
        1
      ],
      [
        50,
        85,
        1
      ],
      [
        51,
        88,
        2
      ],
      [
        54,
        85,
        1
      ],
      [
        56,
        81,
        4
      ]
    ]
  ].map(byStep);
  var CH = [
    [
      62,
      65,
      69
    ],
    [
      58,
      62,
      65
    ],
    [
      55,
      58,
      62
    ],
    [
      57,
      61,
      64
    ]
  ];
  var WALK = [
    [
      38,
      41,
      45,
      48
    ],
    [
      34,
      38,
      41,
      45
    ],
    [
      31,
      34,
      38,
      43
    ],
    [
      33,
      37,
      40,
      37
    ]
  ];
  var WORLDS2 = [
    {
      key: 0,
      tune: 0,
      bpm: 118,
      wave: "triangle"
    },
    {
      key: -2,
      tune: 1,
      bpm: 112,
      wave: "sawtooth"
    },
    {
      key: 5,
      tune: 0,
      bpm: 122,
      wave: "sine"
    },
    {
      key: 2,
      tune: 1,
      bpm: 130,
      wave: "square"
    },
    {
      key: -4,
      tune: 1,
      bpm: 120,
      wave: "triangle"
    }
  ];
  function createMusic(a) {
    return createBand(a, {
      bpm: (s2) => s2.scene === "play" ? WORLDS2[s2.world % 5].bpm + (s2.heat > 0.5 ? 12 : 0) + (s2.boss ? 8 : 0) : 92,
      filter: (s2) => s2.scene === "play" ? 5e3 : s2.scene === "over" ? 900 : 2400,
      play(st, t2, len, s2) {
        const o = a.nodes.musicFilter, bar2 = st >> 4, i = st & 15, w = WORLDS2[s2.world % 5], k = s2.scene === "play" ? w.key : 0, ch = CH[bar2].map((m) => m + k), quiet = s2.scene !== "play";
        const swing = i % 2 ? len * 0.28 : 0, n = TUNES[quiet ? 0 : w.tune].get(st);
        t2 += swing;
        if (s2.scene === "over") {
          if (i === 0 && bar2 % 2 === 0) pad(a, o, t2, ch.map((m) => m - 12), len * 30, 0.9);
          return;
        }
        if (i % 4 === 0) bass(a, o, t2, WALK[bar2][i >> 2] + k, len * 3, quiet ? 0.55 : 0.85, 0.2);
        if (i === 0) pad(a, o, t2, ch, len * 15, quiet ? 0.4 : 0.2);
        if (quiet) {
          if (i === 6 || i === 14) for (const m of ch) pluck(a, o, t2, m + 12, 0.3, "sine", 0.12);
          if (n) pluck(a, o, t2, n[0], 0.8, "triangle", 0.35);
          return;
        }
        if (i % 8 === 6 || i === 3) for (const m of ch) pluck(a, o, t2, m + 12, 0.34, "square", 0.06);
        if (i % 8 === 0) kick(a, o, t2, 0.7);
        if (i % 8 === 4) {
          snare(a, o, t2, 0.28);
          hat2(a, o, t2, 0.2, true);
        }
        if (i % 4 === 0 || i % 4 === 3 || s2.heat > 0.5) hat2(a, o, t2, i % 4 === 0 ? 0.24 : 0.14);
        if (n) {
          lead(a, o, a.nodes.delaySend, t2, n[0] + k, len * n[1], w.wave === "square" || w.wave === "sawtooth" ? 0.38 : 0.9, w.wave);
          pluck(a, o, t2, n[0] + 12 + k, 0.28, "triangle", 0.22);
        }
        if (s2.boss && (i === 0 || i === 3 || i === 10)) for (const m of [
          0,
          7
        ]) tone(a, o, t2, {
          type: "sawtooth",
          from: 73.4 * 2 ** ((k + m) / 12),
          dur: len * 2.4,
          vol: 0.1
        });
      }
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/audio/sfx-kit.js
  function sfxKit(a) {
    const last = {};
    const go = (id, gap, fn) => {
      if (!a.ready) return;
      const t2 = a.ctx.currentTime;
      if (gap && t2 - (last[id] ?? -9) < gap) return;
      last[id] = t2;
      fn(a.nodes.sfx, t2);
    };
    const T3 = (o, t2, p) => tone(a, o, t2, p), N = (o, t2, p) => noiseBurst(a, o, t2, p);
    const arp = (o, t2, notes, gap = 0.07, wave = "square", vol = 0.13, dur = 0.16) => notes.forEach((m, i) => T3(o, t2 + i * gap, {
      type: wave,
      from: midiToFreq(m),
      dur,
      vol
    }));
    return {
      go,
      T: T3,
      N,
      arp,
      base: {
        click: () => go("click", 0.03, (o, t2) => {
          T3(o, t2, {
            type: "triangle",
            from: 520,
            to: 380,
            dur: 0.06,
            vol: 0.22
          });
          N(o, t2, {
            from: 2600,
            dur: 0.03,
            vol: 0.12
          });
        }),
        pick: () => go("pick", 0.05, (o, t2) => arp(o, t2, [
          60,
          67,
          72
        ], 0.05, "square", 0.1)),
        count: (k) => go("count", 0.045, (o, t2) => T3(o, t2, {
          type: "square",
          from: 500 + k * 700,
          dur: 0.04,
          vol: 0.07
        })),
        chest: () => go("chest", 0, (o, t2) => {
          N(o, t2, {
            from: 900,
            to: 300,
            dur: 0.12,
            vol: 0.3
          });
          arp(o, t2 + 0.06, [
            67,
            71,
            74,
            79,
            83
          ], 0.06, "triangle", 0.2, 0.25);
        }),
        fanfare: () => go("fanfare", 0.5, (o, t2) => {
          arp(o, t2, [
            67,
            67,
            67,
            72,
            76,
            79
          ], 0.11, "square", 0.15, 0.24);
          arp(o, t2, [
            55,
            55,
            55,
            60,
            64,
            67
          ], 0.11, "sawtooth", 0.08, 0.24);
        }),
        pop: () => go("pop", 0.03, (o, t2) => pluck(a, o, t2, 79 + Math.random() * 6, 1.4, "triangle", 0.1))
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/audio/sfx.js
  function createSfx(a) {
    const { go, T: T3, N, arp, base } = sfxKit(a);
    return {
      ...base,
      grab: () => go("grab", 0.04, (o, t2) => T3(o, t2, {
        type: "sine",
        from: 380,
        to: 620,
        dur: 0.07,
        vol: 0.2
      })),
      put: (kind) => go("put", 0.03, (o, t2) => {
        T3(o, t2, {
          type: "triangle",
          from: 260,
          to: 120,
          dur: 0.1,
          vol: 0.32
        });
        if (kind === "pan" || kind === "oven") N(o, t2, {
          type: "highpass",
          from: 3e3,
          to: 5200,
          dur: 0.4,
          vol: 0.2
        });
        if (kind === "pot") {
          N(o, t2, {
            type: "bandpass",
            from: 700,
            to: 300,
            dur: 0.25,
            vol: 0.35
          });
        }
        if (kind === "mixer") T3(o, t2 + 0.05, {
          type: "sawtooth",
          from: 90,
          to: 260,
          dur: 0.25,
          vol: 0.12
        });
      }),
      // the quiet sound of what is on the stove right now
      cook: (kind) => go("cook", 0.1, (o, t2) => {
        if (kind === "board") N(o, t2, {
          from: 1700,
          dur: 0.03,
          vol: 0.22,
          q: 3
        });
        else if (kind === "pan") N(o, t2, {
          type: "highpass",
          from: 4200,
          to: 5600,
          dur: 0.22,
          vol: 0.055
        });
        else if (kind === "pot") T3(o, t2, {
          type: "sine",
          from: 260 + Math.random() * 160,
          to: 520,
          dur: 0.06,
          vol: 0.09
        });
        else if (kind === "mixer") T3(o, t2, {
          type: "sawtooth",
          from: 210,
          to: 230,
          dur: 0.22,
          vol: 0.05
        });
        else N(o, t2, {
          type: "lowpass",
          from: 420,
          dur: 0.22,
          vol: 0.09
        });
      }),
      help: () => go("help", 0.05, (o, t2) => arp(o, t2, [
        67,
        74
      ], 0.06, "triangle", 0.18, 0.12)),
      ding: () => go("ding", 0.05, (o, t2) => {
        T3(o, t2, {
          type: "sine",
          from: 1976,
          dur: 0.35,
          vol: 0.2
        });
        T3(o, t2, {
          type: "sine",
          from: 2637,
          dur: 0.25,
          vol: 0.09
        });
      }),
      late: () => go("late", 0.2, (o, t2) => arp(o, t2, [
        64,
        64
      ], 0.09, "square", 0.06, 0.06)),
      plate: () => go("plate", 0.05, (o, t2) => {
        T3(o, t2, {
          type: "sine",
          from: 1200,
          to: 1100,
          dur: 0.12,
          vol: 0.14
        });
        N(o, t2, {
          from: 3200,
          dur: 0.03,
          vol: 0.14,
          q: 3
        });
      }),
      serve: (n) => go("serve", 0.02, (o, t2) => {
        const m = [
          74,
          77,
          81,
          84,
          86,
          89,
          93
        ][Math.min(6, n >> 1)];
        arp(o, t2, [
          m,
          m + 5
        ], 0.055, "triangle", 0.24, 0.16);
        N(o, t2, {
          type: "highpass",
          from: 2400,
          to: 4600,
          dur: 0.12,
          vol: 0.08
        });
      }),
      coins: (big) => go("coins", 0.05, (o, t2) => arp(o, t2 + 0.08, big ? [
        72,
        76,
        79,
        84,
        88,
        91
      ] : [
        84,
        88,
        91
      ], 0.05, "square", 0.09, 0.12)),
      find: () => go("find", 0.1, (o, t2) => arp(o, t2 + 0.2, [
        79,
        83,
        86,
        91,
        95
      ], 0.07, "triangle", 0.2, 0.25)),
      angry: () => go("angry", 0.1, (o, t2) => {
        T3(o, t2, {
          type: "sawtooth",
          from: 220,
          to: 90,
          dur: 0.35,
          vol: 0.2
        });
        T3(o, t2 + 0.12, {
          type: "square",
          from: 160,
          to: 70,
          dur: 0.3,
          vol: 0.12
        });
        N(o, t2, {
          type: "lowpass",
          from: 900,
          to: 200,
          dur: 0.3,
          vol: 0.3
        });
      }),
      hurry: () => go("hurry", 0.3, (o, t2) => arp(o, t2, [
        76,
        72
      ], 0.08, "square", 0.07, 0.07)),
      burnt: () => go("burnt", 0.05, (o, t2) => {
        N(o, t2, {
          type: "highpass",
          from: 2600,
          to: 900,
          dur: 0.6,
          vol: 0.32
        });
        T3(o, t2, {
          type: "triangle",
          from: 700,
          to: 180,
          dur: 0.3,
          vol: 0.2
        });
      }),
      nope: () => go("nope", 0.08, (o, t2) => T3(o, t2, {
        type: "square",
        from: 170,
        to: 130,
        dur: 0.11,
        vol: 0.12
      })),
      dump: () => go("dump", 0.05, (o, t2) => T3(o, t2, {
        type: "sine",
        from: 420,
        to: 110,
        dur: 0.2,
        vol: 0.22
      })),
      ready: () => go("ready", 0.3, (o, t2) => arp(o, t2, [
        62,
        69,
        74,
        81
      ], 0.07, "sawtooth", 0.09, 0.2)),
      ink: () => go("ink", 0.1, (o, t2) => {
        kick(a, o, t2, 1);
        N(o, t2, {
          type: "lowpass",
          from: 2400,
          to: 160,
          dur: 0.7,
          vol: 0.6
        });
        T3(o, t2, {
          type: "sine",
          from: 90,
          to: 320,
          dur: 0.35,
          vol: 0.4
        });
        arp(o, t2 + 0.12, [
          74,
          77,
          81,
          86,
          89
        ], 0.06, "triangle", 0.18, 0.25);
      }),
      gull: () => go("gull", 0.2, (o, t2) => {
        for (const d of [
          0,
          0.16,
          0.3
        ]) T3(o, t2 + d, {
          type: "sawtooth",
          from: 1500,
          to: 820,
          dur: 0.12,
          vol: 0.1
        });
      }),
      shoo: () => go("shoo", 0.1, (o, t2) => {
        T3(o, t2, {
          type: "triangle",
          from: 520,
          to: 1400,
          dur: 0.14,
          vol: 0.2
        });
        N(o, t2, {
          type: "highpass",
          from: 1800,
          to: 4200,
          dur: 0.3,
          vol: 0.18
        });
      }),
      dark: () => go("dark", 0.5, (o, t2) => T3(o, t2, {
        type: "sawtooth",
        from: 420,
        to: 40,
        dur: 0.7,
        vol: 0.2
      })),
      rush: () => go("rush", 0.5, (o, t2) => arp(o, t2, [
        69,
        74,
        69,
        74,
        77
      ], 0.08, "square", 0.11, 0.1)),
      boss: () => go("boss", 0.8, (o, t2) => {
        arp(o, t2, [
          50,
          49,
          48,
          45
        ], 0.16, "sawtooth", 0.16, 0.2);
        kick(a, o, t2, 1);
      }),
      door: () => go("door", 0.1, (o, t2) => arp(o, t2, [
        88,
        84
      ], 0.09, "sine", 0.1, 0.2)),
      bell: () => go("bell", 0.3, (o, t2) => {
        for (const d of [
          0,
          0.14
        ]) {
          T3(o, t2 + d, {
            type: "sine",
            from: 1568,
            dur: 0.4,
            vol: 0.2
          });
          T3(o, t2 + d, {
            type: "sine",
            from: 3136,
            dur: 0.2,
            vol: 0.07
          });
        }
      }),
      clear: () => go("clear", 0.2, (o, t2) => {
        arp(o, t2, [
          74,
          77,
          81,
          86,
          89
        ], 0.08, "square", 0.13, 0.24);
        arp(o, t2, [
          50,
          57,
          62,
          65,
          69
        ], 0.08, "triangle", 0.2, 0.26);
      }),
      over: () => go("over", 0.5, (o, t2) => arp(o, t2 + 0.2, [
        69,
        65,
        62,
        57,
        50
      ], 0.17, "sawtooth", 0.1, 0.35))
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/input/input.js
  var NAMES = {
    arrowleft: "left",
    a: "left",
    arrowright: "right",
    d: "right",
    arrowup: "up",
    w: "up",
    arrowdown: "down",
    s: "down",
    " ": "fire",
    enter: "enter"
  };
  function createInput(el, cb) {
    let id = null, last = null;
    const at = (e) => {
      const r = el.getBoundingClientRect();
      return {
        x: e.clientX - r.left,
        y: e.clientY - r.top,
        touch: e.pointerType !== "mouse",
        time: performance.now()
      };
    };
    el.addEventListener("pointerdown", (e) => {
      cb.onAnyPress?.();
      if (id !== null || e.pointerType === "mouse" && e.button !== 0) return;
      id = e.pointerId;
      last = at(e);
      try {
        el.setPointerCapture(id);
      } catch {
      }
      cb.pointer("down", last);
    });
    el.addEventListener("pointermove", (e) => {
      if (id === null) {
        if (e.pointerType === "mouse") cb.pointer("hover", at(e));
        return;
      }
      if (e.pointerId === id) cb.pointer("move", last = at(e));
    });
    const end = (type) => (e) => {
      if (e.pointerId !== id) return;
      id = null;
      cb.pointer(type, type === "up" ? at(e) : last);
    };
    el.addEventListener("pointerup", end("up"));
    el.addEventListener("pointercancel", end("cancel"));
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    const down = /* @__PURE__ */ new Set();
    window.addEventListener("keydown", (e) => {
      cb.onAnyPress?.();
      const k = e.key.toLowerCase();
      if (k === "escape" || k === "p") {
        if (!e.repeat) cb.onPause();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target && e.target.tagName === "INPUT") return;
      const name = NAMES[k] || k;
      if (cb.choose && /^[1-3]$/.test(k) && cb.choose(Number(k) - 1)) {
        e.preventDefault();
        return;
      }
      if (!e.repeat) down.add(name);
      if (cb.key(name, true, e.repeat)) {
        e.preventDefault();
        return;
      }
      if (name === "enter" || name === "fire") {
        if (!e.repeat) cb.onEnter();
      } else if (k === "r") {
        if (!e.repeat) cb.onRestart();
      } else return;
      e.preventDefault();
    });
    window.addEventListener("keyup", (e) => {
      const k = e.key.toLowerCase(), name = NAMES[k] || k;
      down.delete(name);
      cb.key(name, false);
    });
    const reset = () => {
      for (const k of down) cb.key(k, false);
      down.clear();
      if (id !== null) {
        id = null;
        cb.pointer("cancel", last);
      }
    };
    window.addEventListener("blur", reset);
    return {
      reset,
      held: (name) => down.has(name)
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/ui/icons-kit.js
  var svg = (body, vb = "0 0 24 24") => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;
  var kitIcons = (K2) => ({
    gear: svg('<path fill="currentColor" d="M10 2h4l.6 2.8 1.9.8 2.4-1.6 2.8 2.8-1.6 2.4.8 1.9L23.6 12 21 13.9l-.8 1.9 1.6 2.4-2.8 2.8-2.4-1.6-1.9.8L14 23h-4l-.7-2.8-1.9-.8L5 21l-2.8-2.8 1.6-2.4L3 13.9.4 13v-2L3 10.1l.8-1.9L2.2 5.8 5 3l2.4 1.6 1.9-.8zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/>'),
    hand: svg(`<path fill="#fff" stroke="${K2}" stroke-width="1.5" stroke-linejoin="round" d="M8.5 12V4.3a1.7 1.7 0 0 1 3.4 0V9.5l5.4 1.1c1.7.4 2.7 1.7 2.5 3.5l-.6 4.5c-.3 2-1.6 3.2-3.6 3.2h-3.8c-1.5 0-2.7-.6-3.6-1.8l-4-5.6c-1-1.5.8-3.1 2.2-2z"/>`),
    play: svg('<path fill="currentColor" d="M6 3.5v17a1.2 1.2 0 0 0 1.8 1l14-8.5a1.2 1.2 0 0 0 0-2l-14-8.5A1.2 1.2 0 0 0 6 3.5Z"/>'),
    star: svg('<path fill="#ffd23f" stroke="#7a4300" stroke-width="1.2" d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/>'),
    calendar: svg(`<path fill="#fff" stroke="${K2}" stroke-width="1.7" stroke-linejoin="round" d="M3 5h18v16H3z"/><path fill="#ff4f4f" stroke="${K2}" stroke-width="1.7" d="M3 5h18v5H3z"/><path stroke="${K2}" stroke-width="2.2" stroke-linecap="round" d="M8 2.5v4M16 2.5v4"/><path fill="none" stroke="${K2}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M8.5 15.5l2.5 2.5 4.5-5"/>`),
    wardrobe: svg('<path fill="currentColor" d="M8 3c1 2.5 7 2.5 8 0l6 3.5-2.5 5L17 10.5V21H7V10.5l-2.5 1L2 6.5z"/>'),
    tasks: svg('<path fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" d="M3 5.5l2 2 3-4M3 12.5l2 2 3-4M3 19.5l2 2 3-4M12 6h9M12 13h9M12 20h9"/>'),
    collection: svg('<path fill="currentColor" d="M4 3h13a3 3 0 0 1 3 3v15H6.5A2.5 2.5 0 0 1 4 18.5zM7 6v8h9V6zm0 11.5V19h11v-1.5z"/>'),
    chest: svg(`<path fill="#b86a2c" stroke="${K2}" stroke-width="1.6" d="M3 10a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v10H3z"/><path stroke="${K2}" stroke-width="1.6" d="M3 12h18"/><rect x="9.5" y="10" width="5" height="5.5" rx="1" fill="#ffd23f" stroke="${K2}" stroke-width="1.5"/>`),
    coin: svg('<circle cx="12" cy="12" r="9.5" fill="#ffc93a" stroke="#7a4300" stroke-width="2"/><circle cx="12" cy="12" r="5.6" fill="none" stroke="#7a4300" stroke-width="1.6"/><path fill="#fff4b0" d="M8 7.5a6 6 0 0 1 4-2v1.6a4.600 4.600 0 0 0-3 1.500z"/>')
  });

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/ui/icons.js
  var K = "#2b1238";
  var s = `stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  var ICONS = {
    ...kitIcons(K),
    heart: svg(`<path fill="#ff4f6a" ${s} d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/><path fill="#ffc0cc" d="M5 8a2.500 2.500 0 0 1 3-2.500c-1.500.6-1.800 1.600-1.600 3z"/>`),
    rival: svg(`<path fill="#e8303a" ${s} d="M7 9C5 9 2 7 2 4c2 0 3 1 4 1 0-2 1-3 2-3 1 3 1 5-1 7zM17 9c2 0 5-2 5-5-2 0-3 1-4 1 0-2-1-3-2-3-1 3-1 5 1 7z"/><path fill="#ff4a4a" ${s} d="M12 6c4 0 6 3 6 7 0 5-3 9-6 9s-6-4-6-9c0-4 2-7 6-7z"/><path fill="none" ${s} d="M8 16.500c2 1 6 1 8 0M9 19.500c2 .7 4 .7 6 0"/><circle cx="9.700" cy="11" r="1.300" fill="${K}"/><circle cx="14.300" cy="11" r="1.300" fill="${K}"/>`),
    arm: svg(`<path fill="none" stroke="${K}" stroke-width="7.500" stroke-linecap="round" d="M5 19c0-8 12-4 12-11 0-3-4-4-5.500-1.500"/><path fill="none" stroke="#ff7a6a" stroke-width="4.500" stroke-linecap="round" d="M5 19c0-8 12-4 12-11 0-3-4-4-5.500-1.500"/><path stroke="#35c46a" stroke-width="3" stroke-linecap="round" d="M19 14v7M15.500 17.500h7"/>`),
    stove: svg(`<path fill="#ff7a2a" ${s} d="M12 2c1 4 7 7 7 13a7 7 0 0 1-14 0c0-3 2-4 2.500-7 2 1 3 2 3 3.500C12 9 12.500 6 12 2z"/><path fill="#ffd23f" d="M12 12c.5 2 3.500 3.500 3.500 6a3.500 3.500 0 0 1-7 0c0-2 2-3 3.500-6z"/>`),
    calm: svg(`<path fill="#7fd4e8" ${s} d="M4 9h13v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z"/><path fill="none" ${s} d="M17 11h1.500a2.700 2.700 0 0 1 0 5.500H17"/><path fill="none" stroke="#2f8ff0" stroke-width="2" stroke-linecap="round" d="M8 6c-1-1.500 1-2 0-4M12.500 6c-1-1.500 1-2 0-4"/>`),
    gold: svg(`<path fill="#ffd23f" ${s} d="M12 1.500l3.200 6.600 7.300 1-5.300 5 1.300 7.200L12 17.800l-6.500 3.500 1.300-7.200-5.300-5 7.300-1z"/><path fill="none" ${s} d="M12 8.500V13l2.500 1.500"/>`),
    tray: svg(`<ellipse cx="12" cy="17.500" rx="10.500" ry="3.500" fill="#fff" ${s}/><path fill="#ffb52e" ${s} d="M4.500 16a7.500 7.500 0 0 1 15 0z"/><circle cx="12" cy="6.500" r="1.700" fill="#ffb52e" ${s}/>`),
    tips: svg(`<ellipse cx="12" cy="18" rx="8" ry="3.500" fill="#ffc93a" ${s}/><ellipse cx="12" cy="13.500" rx="8" ry="3.500" fill="#ffc93a" ${s}/><ellipse cx="12" cy="9" rx="8" ry="3.500" fill="#ffc93a" ${s}/><path fill="none" stroke="#7a4300" stroke-width="2" stroke-linecap="round" d="M9 9h6"/>`),
    ink: svg(`<path fill="#1d1630" ${s} d="M12 2c1.500 2.500 4 1 5.500 3s-.5 4 2.500 5.500 1.500 5-1 6-2.500 4-6 4-4-1.500-7-2.500-4.500-3.500-3-6.500-.5-4 2-6S10.500 4.500 12 2z"/><circle cx="9" cy="10" r="1.700" fill="#fff"/><circle cx="14.500" cy="15" r="1.100" fill="#fff"/>`),
    mitts: svg(`<path fill="#ff5348" ${s} d="M8 16V7a4.500 4.500 0 0 1 9 0v9zM8 13c-2.500.5-5-1-4.500-3.500S7 8 8 10"/><path fill="#fff" ${s} d="M7 16h11v5H7z"/>`)
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/meta/progression.js
  var pad2 = (n) => String(n).padStart(2, "0");
  var dayKey = (d = /* @__PURE__ */ new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  var daysBetween = (a, b) => Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 864e5);
  var xpForLevel = (lv) => META.xpLevel.base + META.xpLevel.per * (lv - 1);
  function levelOf(xp) {
    let level = 1, into = Math.max(0, Math.floor(xp));
    while (into >= xpForLevel(level)) {
      into -= xpForLevel(level);
      level++;
    }
    return {
      level,
      into,
      need: xpForLevel(level)
    };
  }
  function addXp(save, xp) {
    const before = levelOf(save.profile.xp);
    save.profile.xp += Math.max(0, Math.round(xp));
    const after = levelOf(save.profile.xp), unlocked = [];
    for (let lv = before.level + 1; lv <= after.level; lv++) {
      const id = unlockForLevel(lv);
      if (id && grant(save.cosmetics, id)) unlocked.push(id);
      save.coins += META.levelCoins;
    }
    return {
      before,
      after,
      unlocked,
      xp: Math.round(xp)
    };
  }
  var hashStr = (str) => {
    let h = 7;
    for (const ch of str) h = h * 31 + ch.charCodeAt(0) >>> 0;
    return h;
  };
  function ensureMissions(save, today = dayKey()) {
    if (save.missions.date === today && save.missions.list.length) return false;
    const best = save.best.level, pool = TASKS.filter((m) => best >= (m.from || 0)), out = [];
    let s2 = hashStr(today) || 1;
    while (out.length < 3 && pool.length) {
      s2 = Math.imul(s2, 1103515245) + 12345 >>> 0;
      const m = pool.splice((s2 >>> 8) % pool.length, 1)[0];
      out.push({
        id: m.id,
        target: Math.max(1, Math.round(m.base + (m.per || 0) * Math.min(best, 25))),
        progress: 0,
        coins: m.coins,
        xp: m.xp,
        done: false,
        max: !!m.max
      });
    }
    save.missions = {
      date: today,
      list: out
    };
    return true;
  }
  function advanceMissions(save, r) {
    const done = [];
    for (const m of save.missions.list) {
      if (m.done) continue;
      const v = Math.floor((m.max ? r.peaks?.[m.id] : r.counts?.[m.id]) || 0);
      m.progress = Math.min(m.target, m.max ? Math.max(m.progress, v) : m.progress + v);
      if (m.progress >= m.target) {
        m.done = true;
        save.coins += m.coins;
        done.push(m);
      }
    }
    return done;
  }
  function checkStreak(save, today = dayKey()) {
    const s2 = save.streak;
    if (s2.last === today) return null;
    const gap = s2.last ? daysBetween(s2.last, today) : 99;
    if (gap <= 0) return null;
    s2.count = gap === 1 ? s2.count + 1 : 1;
    s2.last = today;
    s2.best = Math.max(s2.best, s2.count);
    const day = (s2.count - 1) % 7 + 1, coins = META.streakCoins[day - 1];
    save.coins += coins;
    if (day === 7) save.chest.pending++;
    return {
      day,
      coins,
      chest: day === 7
    };
  }
  function checkAchievements(save, today = dayKey()) {
    const got = ACHIEVEMENTS.filter((a) => !save.achievements[a.id] && a.test(save));
    for (const a of got) save.achievements[a.id] = today;
    return got;
  }
  var chestIn = (save) => META.chestEvery - save.counters.runs % META.chestEvery;
  function openChest(save, rnd = Math.random) {
    if (save.chest.pending <= 0) return null;
    save.chest.pending--;
    save.chest.opened++;
    const coins = META.chest.coins + META.chest.perLevel * Math.min(30, save.best.level);
    save.coins += coins;
    const skin = randomUnowned(save.cosmetics, rnd);
    if (skin) grant(save.cosmetics, skin);
    const lv = addXp(save, META.chest.xp);
    return {
      coins,
      skin,
      xp: lv.xp,
      unlocked: lv.unlocked
    };
  }
  var SEASON = {
    id: "season-1",
    active: false
  };
  function seasonXp(save, xp) {
    if (!SEASON.active) return;
    if (save.season.id !== SEASON.id) save.season = {
      id: SEASON.id,
      xp: 0,
      claimed: []
    };
    save.season.xp += xp;
  }
  function applyRun(save, r, today = dayKey()) {
    const levelBefore = levelOf(save.profile.xp);
    let coins = Math.round(r.coins || 0), xp = Math.round(r.xp || 0);
    const finds = [];
    for (const [id, n] of Object.entries(r.album || {})) {
      if (!save.album[id]) {
        finds.push(id);
        coins += META.albumNew;
      }
      save.album[id] = (save.album[id] || 0) + n;
    }
    save.coins += coins;
    const medals = [];
    (r.medals || []).forEach((m, k) => {
      if (m > (save.medals[k] || 0)) {
        save.medals[k] = m;
        medals.push({
          world: k,
          medal: m
        });
      }
    });
    const chest = save.counters.runs > 0 && save.counters.runs % META.chestEvery === 0;
    if (chest) save.chest.pending++;
    ensureMissions(save, today);
    const missions = advanceMissions(save, {
      counts: {
        runs: 1,
        ...r.counts
      },
      peaks: {
        level: r.level,
        score: r.score,
        ...r.peaks
      }
    });
    xp += missions.reduce((a, m) => a + m.xp, 0);
    const unlocked = addXp(save, xp).unlocked;
    const achievements = checkAchievements(save, today), axp = achievements.reduce((a, x) => a + x.xp, 0);
    if (axp) unlocked.push(...addXp(save, axp).unlocked);
    seasonXp(save, xp + axp);
    return {
      coins,
      xp: xp + axp,
      finds,
      medals,
      missions,
      achievements,
      chest,
      unlocked,
      levelBefore,
      levelAfter: levelOf(save.profile.xp)
    };
  }
  function nextGoal(save, r) {
    const out = [], lv = levelOf(save.profile.xp);
    if (r.score < save.best.score) out.push([
      r.score / save.best.score,
      "goal.best",
      {
        n: save.best.score - r.score
      }
    ]);
    for (const m of save.missions.list) if (!m.done && m.progress > 0) out.push([
      m.progress / m.target,
      "goal.task",
      {
        n: m.target - m.progress,
        id: m.id
      }
    ]);
    if (unlockForLevel(lv.level + 1)) out.push([
      lv.into / lv.need,
      "goal.level",
      {
        n: lv.need - lv.into,
        l: lv.level + 1
      }
    ]);
    if (!save.chest.pending) out.push([
      1 - chestIn(save) / META.chestEvery,
      "goal.chest",
      {
        n: chestIn(save)
      }
    ]);
    out.sort((a, b) => b[0] - a[0]);
    return out.length ? [
      out[0][1],
      out[0][2]
    ] : null;
  }
  var worldOf = (level, worlds) => Math.floor((level - 1) / LEVELS_PER_WORLD) % worlds;

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/ui/meta-screens.js
  var MEDAL = [
    "#5a5560",
    "#d08a4a",
    "#cfd8e6",
    "#ffd23f"
  ];
  var pct = (k) => Math.max(0, Math.min(100, k * 100)).toFixed(1) + "%";
  var bar = (k) => `<span class="xpbar"><i style="width:${pct(k)}"></i></span>`;
  var stripes = ([dir, ...cols]) => `linear-gradient(${dir === "h" ? "to bottom" : "to right"},${cols.map((c, i) => `${c} ${i * 100 / cols.length}%, ${c} ${(i + 1) * 100 / cols.length}%`).join(",")})`;
  var itemName = (id) => {
    const it = BY_ID[id];
    return !it ? id : it.nation ? t("nation." + it.key) : t("item." + id);
  };
  var coinChip = (n) => `<span class="coins plate">${ICONS.coin}<b>${formatNumber(n)}</b></span>`;
  var findCanvas = (id, known) => `<canvas class="find" width="112" height="112" data-find="${id}" data-known="${known ? 1 : 0}"></canvas>`;
  function tile(it) {
    if (it.nation) return `<i class="sw" style="background:${stripes(NATIONS[it.key])}"></i>`;
    const sw = SWATCH(it);
    return sw ? `<i class="sw trail" style="background:${sw}"></i>` : `<canvas class="who" data-slot="${it.slot}" data-key="${it.key}"></canvas>`;
  }
  var taskRow = (m) => `<div class="task ${m.done ? "done" : ""}"><div><span>${t("task." + m.id, {
    n: formatNumber(m.target)
  })}</span>${bar(m.progress / m.target)}</div><b>${m.done ? "\u2713" : `${formatNumber(m.progress)}/${formatNumber(m.target)}`}</b><small>${ICONS.coin}${m.coins}</small></div>`;
  function addMetaScreens(screens, { show, on, save, cb, app }) {
    const back = (el) => on(el, ".back", () => cb.onMenu());
    const backBtn = () => `<button class="btn back primary-action">${t("set.back")}</button>`;
    const paintWho = (el) => el.querySelectorAll(".who").forEach((cv) => cb.portrait(cv, {
      ...lookOf(save().cosmetics),
      [cv.dataset.slot]: cv.dataset.key
    }, 1));
    const paintFinds = (el) => el.querySelectorAll("canvas.find").forEach((cv) => cb.albumIcon(cv, cv.dataset.find, cv.dataset.known === "1"));
    screens.wardrobe = (slot = SLOTS[0], tryId = null) => {
      const s2 = save(), items = ITEMS.filter((i) => i.slot === slot);
      const el = show("wardrobe meta", `<div class="board wide">
      <h2>${t("menu.wardrobe")}</h2>${coinChip(s2.coins)}
      <canvas class="mirror"></canvas>
      <div class="tabs">${SLOTS.map((x) => `<button class="tab ${x === slot ? "on" : ""}" data-slot="${x}">${t("slot." + x)}</button>`).join("")}</div>
      <div class="items">${items.map((it) => {
        const own = s2.cosmetics.owned.includes(it.id), lv = levelOfUnlock(it.id);
        return `<button class="item r-${it.rarity} ${own ? "" : "locked"} ${s2.cosmetics.equipped[slot] === it.id ? "on" : ""}" data-id="${it.id}">${tile(it)}<b>${itemName(it.id)}</b><small>${own ? t("rarity." + it.rarity) : lv ? t("locked.level", {
          n: lv
        }) : t("locked.coins", {
          n: formatNumber(priceOf(it.id))
        })}</small></button>`;
      }).join("")}</div>
      <div class="buy-row"><p class="note">${t("wardrobe.note")}</p><button class="btn buy" hidden></button></div>${backBtn()}</div>`);
      let look = lookOf(s2.cosmetics);
      const t0 = performance.now(), mirror = el.querySelector(".mirror"), buyBtn = el.querySelector(".buy"), note = el.querySelector(".buy-row .note");
      const draw = () => cb.portrait(mirror, look, (performance.now() - t0) / 1e3);
      const loop = () => {
        if (!mirror.isConnected) return;
        draw();
        requestAnimationFrame(loop);
      };
      const mark = () => {
        const it = BY_ID[tryId];
        look = {
          ...lookOf(save().cosmetics),
          ...it ? {
            [it.slot]: it.key
          } : {}
        };
        el.querySelectorAll(".item").forEach((x) => x.classList.toggle("try", x.dataset.id === tryId));
        buyBtn.hidden = !it;
        note.hidden = !!it;
        if (it) {
          buyBtn.innerHTML = `${ICONS.coin}<span>${formatNumber(priceOf(it.id))}</span>`;
          buyBtn.disabled = save().coins < priceOf(it.id);
          buyBtn.setAttribute("aria-label", t("buy"));
        }
        draw();
      };
      mark();
      requestAnimationFrame(loop);
      paintWho(el);
      on(el, ".tab", (b) => screens.wardrobe(b.dataset.slot));
      on(el, ".buy", () => {
        if (tryId && cb.onBuy(tryId)) {
          const y = el.querySelector(".items").scrollTop;
          screens.wardrobe(slot).querySelector(".items").scrollTop = y;
        }
      });
      on(el, ".item", (b) => {
        const it = BY_ID[b.dataset.id];
        if (!b.classList.contains("locked")) {
          cb.onEquip(it.id);
          el.querySelectorAll(".item").forEach((x) => x.classList.toggle("on", x === b));
          tryId = null;
        } else tryId = tryId === it.id ? null : it.id;
        mark();
      });
      back(el);
      return el;
    };
    screens.tasks = () => {
      cb.ensureMissions();
      const s2 = save(), day = s2.streak.count ? (s2.streak.count - 1) % 7 + 1 : 0;
      const el = show("tasks meta", `<div class="board wide">
      <h2>${t("menu.tasks")}</h2>
      <div class="list">${s2.missions.list.map(taskRow).join("")}</div>
      <p class="note">${t("tasks.new")}</p>
      <h3>${t("streak.title")}</h3>
      <div class="streak">${META.streakCoins.map((c, i) => `<div class="${i < day ? "on" : ""} ${i === 6 ? "big" : ""}"><small>${t("streak.day", {
        d: i + 1
      })}</small>${i === 6 ? ICONS.chest : ICONS.coin}<b>${c}</b></div>`).join("")}</div>
      ${s2.chest.pending ? `<button class="btn chest-btn">${ICONS.chest}<span>${t("chest.open")}</span></button>` : `<p class="note">${t("chest.next", {
        n: chestIn(s2)
      })}</p>`}
      ${backBtn()}</div>`);
      on(el, ".chest-btn", () => cb.onOpenChest(() => screens.tasks()));
      back(el);
    };
    screens.collection = (tab = "album") => {
      const s2 = save(), all = ALBUM.flatMap((g) => g.items);
      const body = tab === "album" ? `<p class="note">${t("album.count", {
        n: all.filter((id) => s2.album[id]).length,
        m: all.length
      })}</p><div class="shelves">${ALBUM.map((g) => `<div class="shelf"><h3>${t(g.title)}</h3><div>${g.items.map((id) => `<div class="fitem ${s2.album[id] ? "got" : ""}">${findCanvas(id, !!s2.album[id])}<b>${s2.album[id] ? t("album." + id) : "???"}</b>${s2.album[id] > 1 ? `<em>\xD7${formatNumber(s2.album[id])}</em>` : ""}</div>`).join("")}</div></div>`).join("")}</div>` : tab === "medals" ? `<div class="medals">${WORLDS.map((_, k) => {
        const m = s2.medals[k] || 0;
        return `<div class="medal ${m ? "" : "none"}" style="--m:${MEDAL[m]}"><i>${ICONS.star}</i><b>${t("world." + k)}</b><small>${t("medal." + m)}</small></div>`;
      }).join("")}</div><p class="note">${t("medal.note")}</p>` : `<div class="list ach">${ACHIEVEMENTS.map((a) => `<div class="${s2.achievements[a.id] ? "got" : ""}">${ICONS.star}<span>${t("ach." + a.id)}</span><small>${s2.achievements[a.id] ? "\u2713" : a.xp + " XP"}</small></div>`).join("")}</div>`;
      const el = show("collection meta", `<div class="board wide">
      <h2>${t("menu.collection")}</h2>
      <div class="tabs">${[
        "album",
        "medals",
        "ach"
      ].map((x) => `<button class="tab ${x === tab ? "on" : ""}" data-tab="${x}">${t("tab." + x)}</button>`).join("")}</div>
      ${body}${backBtn()}</div>`);
      paintFinds(el);
      on(el, ".tab", (b) => screens.collection(b.dataset.tab));
      back(el);
    };
    screens.metaTop = (s2) => {
      const l = levelOf(s2.profile.xp);
      return `<div class="meta-top"><span class="lvl plate"><b>${t("lvl", {
        n: l.level
      })}</b>${bar(l.into / l.need)}</span>${coinChip(s2.coins)}</div>`;
    };
    screens.metaMenu = (news) => `<div class="menu-row">${[
      "wardrobe",
      "tasks",
      "collection"
    ].map((k) => `<button class="mbtn plate" data-go="${k}">${ICONS[k]}<span>${t("menu." + k)}</span>${news[k] ? '<i class="dot"></i>' : ""}</button>`).join("")}</div>`;
    screens.rewards = (r, goal) => {
      const s2 = save(), b = r.levelBefore;
      const news = [
        ...r.streak ? [
          `<div class="news"><i>${ICONS.coin}</i><span><small>${t("streak.title")} +${r.streak.coins}</small><b>${t("streak.day", {
            d: r.streak.day
          })}</b></span></div>`
        ] : [],
        ...r.unlocked.map((id) => `<div class="news r-${BY_ID[id].rarity}">${tile(BY_ID[id])}<span><small>${t("news.item")}</small><b>${itemName(id)}</b></span></div>`),
        ...r.medals.map((m) => `<div class="news"><i class="mdl" style="--m:${MEDAL[m.medal]}">${ICONS.star}</i><span><small>${t("world." + m.world)}</small><b>${t("medal." + m.medal)}</b></span></div>`),
        ...r.missions.map((m) => `<div class="news"><i>${ICONS.tasks}</i><span><small>${t("news.task")} +${m.coins}</small><b>${t("task." + m.id, {
          n: formatNumber(m.target)
        })}</b></span></div>`),
        ...r.finds.map((id) => `<div class="news">${findCanvas(id, true)}<span><small>${t("news.find")}</small><b>${t("album." + id)}</b></span></div>`),
        ...r.achievements.map((a) => `<div class="news"><i>${ICONS.star}</i><span><small>${t("news.ach")}</small><b>${t("ach." + a.id)}</b></span></div>`)
      ];
      const more = news.length - 4;
      return `<div class="rewards">
      <div class="gain">${ICONS.coin}<b class="ccount">+${formatNumber(r.coins)}</b><span class="lvlrow"><b class="lv">${t("lvl", {
        n: b.level
      })}</b>${bar(b.into / b.need)}<small>+${formatNumber(r.xp)} XP</small></span></div>
      ${news.length ? `<div class="news-row">${news.slice(0, 4).join("")}${more > 0 ? `<div class="news more"><b>+${more}</b></div>` : ""}</div>` : ""}
      ${goal ? `<div class="goal">${ICONS.star}<span>${goal[1].id ? t("goal.task", {
        what: t("task." + goal[1].id, {
          n: formatNumber(s2.missions.list.find((m) => m.id === goal[1].id).target)
        }),
        n: formatNumber(goal[1].n)
      }) : t(goal[0], {
        ...goal[1],
        n: formatNumber(goal[1].n)
      })}</span></div>` : ""}</div>`;
    };
    screens.chestButton = () => save().chest.pending ? `<button class="btn small chest-btn">${ICONS.chest}<span>${t("chest.open")}</span></button>` : "";
    screens.animateRewards = (el, r) => {
      paintFinds(el);
      paintWho(el);
      const row = el.querySelector(".lvlrow"), fill = row.querySelector(".xpbar i"), lv = row.querySelector(".lv");
      let level = r.levelBefore.level, k = r.levelBefore.into / r.levelBefore.need;
      const goal = r.levelAfter, end = goal.into / goal.need;
      const step = () => {
        if (!row.isConnected) return;
        k = Math.min(level < goal.level ? 1 : end, k + 0.035);
        fill.style.width = pct(k);
        if (k >= 1 && level < goal.level) {
          level++;
          k = 0;
          lv.textContent = t("lvl", {
            n: level
          });
          row.classList.remove("up");
          void row.offsetWidth;
          row.classList.add("up");
          cb.onLevelUp?.(level);
        }
        if (level < goal.level || k < end) setTimeout(step, 22);
      };
      setTimeout(step, 700);
      on(el, ".chest-btn", (b) => cb.onOpenChest(() => {
        if (!save().chest.pending) b.remove();
      }));
    };
    screens.chest = (res, after) => {
      const el = document.createElement("div");
      el.className = "chest-pop";
      const it = res.skin && BY_ID[res.skin];
      el.innerHTML = `<div class="board"><div class="big-chest">${ICONS.chest}</div><h2>${t("chest.title")}</h2>
      ${it ? `<div class="item big r-${it.rarity}">${tile(it)}<b>${itemName(it.id)}</b><small>${t("rarity." + it.rarity)}</small></div>` : ""}
      <div class="chest-coins">${ICONS.coin}<b>+${formatNumber(res.coins)}</b><span>+${res.xp} XP</span></div>
      <button class="btn ok">OK</button></div>`;
      el.addEventListener("pointerdown", (e) => e.stopPropagation());
      app.appendChild(el);
      paintWho(el);
      el.querySelector(".ok").addEventListener("click", () => {
        cb.onClick?.();
        el.remove();
        after?.();
      });
    };
    return screens;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/ui/screens.js
  var LOGO = `<div class="logo">${GAME.logo.map((x) => `<span>${x}</span>`).join("")}</div>`;
  function createScreens(app, cb) {
    const host = app.querySelector(".screens");
    let current2 = null, backTo = null, picker = null;
    function show(name, html, cls = "") {
      host.innerHTML = "";
      const el = document.createElement("section");
      el.className = `screen ${name} ${cls}`;
      el.innerHTML = html;
      host.appendChild(el);
      current2 = name.split(" ")[0];
      el.addEventListener("pointerdown", (e) => e.stopPropagation());
      el.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (b && !b.disabled) cb.onClick?.();
      });
      return el;
    }
    const on = (el, sel, fn) => el.querySelectorAll(sel).forEach((b) => b.addEventListener("click", (e) => fn(e.currentTarget)));
    const duel = (r) => {
      const d = r.duel;
      if (!d?.rival) return "";
      const name = r.daily ? t("rival.name") : `${t("rival.name")}, ${t("rival." + d.rival.id)}`;
      return `<div class="duel ${d.beaten ? "won" : ""}">${ICONS.rival}<span>${d.beaten ? `${t("rival.won", {
        r: name
      })}${d.coins ? ` <b>+${formatNumber(d.coins)}</b>` : ""}${d.next ? `<small>${t("rival.next", {
        x: t("rival." + d.next.id),
        n: formatNumber(d.next.score)
      })}</small>` : ""}` : t("rival.lost", {
        r: name,
        n: formatNumber(d.rival.score - r.score + 1)
      })}</span></div>`;
    };
    const screens = {
      get current() {
        return current2;
      },
      hide() {
        host.innerHTML = "";
        current2 = null;
        picker = null;
      },
      primary() {
        return host.querySelector(".primary-action");
      },
      title(info) {
        const el = show("title", `
        <div class="title-head">${LOGO}<div class="title-best">${info.best > 0 ? t("title.best", {
          n: formatNumber(info.best),
          s: info.level
        }) : t("title.first")}</div></div>
        <div class="title-low">
          <button class="btn play primary-action">${t("title.play")}</button>
          <button class="btn small daily-btn">${ICONS.calendar}<span>${t("daily.title")}</span>${info.daily.best ? `<em>${formatNumber(info.daily.best)}${info.daily.beat ? " \u2713" : ""}</em>` : ""}</button>
          ${screens.metaMenu(info.news)}
          ${info.keys ? `<div class="keys">${t("title.keys")}</div>` : ""}
        </div>
        ${screens.metaTop(info.save)}
        <button class="icon-btn settings-btn plate" aria-label="${t("set.title")}">${ICONS.gear}</button>`);
        on(el, ".play", () => cb.onPlay());
        on(el, ".daily-btn", () => cb.onDaily());
        on(el, ".mbtn", (b) => cb.onGo(b.dataset.go));
        on(el, ".settings-btn", () => {
          backTo = () => cb.onMenu();
          screens.settings();
        });
      },
      pause() {
        const el = show("pause", `<div class="board">
        <h2>${t("pause.title")}</h2>
        <button class="btn resume primary-action">${t("pause.resume")}</button>
        <button class="btn small restart">${t("pause.restart")}</button>
        <button class="btn small settings-open">${t("pause.settings")}</button>
        <button class="btn small menu">${t("pause.menu")}</button></div>`);
        on(el, ".resume", () => cb.onResume());
        on(el, ".restart", () => cb.onRestart());
        on(el, ".menu", () => cb.onMenu());
        on(el, ".settings-open", () => {
          backTo = () => screens.pause();
          screens.settings();
        });
      },
      settings() {
        const s2 = cb.getSettings();
        const toggle = (key, label) => `<div class="set-row"><span>${t(label)}</span><button class="toggle ${s2[key] ? "on" : ""}" data-key="${key}">${t(s2[key] ? "on" : "off")}</button></div>`;
        const choice = (key, label, values, lab, note = "") => `<div class="set-row"><span>${t(label)}${note}</span><div class="choices">${values.map((v) => `<button class="choice ${s2[key] === v ? "on" : ""}" data-key="${key}" data-value="${v}">${lab(v)}</button>`).join("")}</div></div>`;
        const slider = (key) => `<div class="set-row"><span>${t("set." + key)}</span><input type="range" min="0" max="1" step="0.05" value="${s2[key]}" data-key="${key}" aria-label="${t("set." + key)}"></div>`;
        const el = show("settings", `<div class="board wide">
        <h2>${t("set.title")}</h2>
        <div class="settings-list">
          ${choice("controls", "set.controls", CONTROL_MODES, (v) => t("set.c." + v), `<small class="cnote">${t("set.c.note." + s2.controls)}</small>`)}
          ${SETTING_TOGGLES.map((k) => toggle(k, "set." + k)).join("")}
          ${slider("music")}${slider("sfx")}
          ${toggle("shake", "set.shake")}
          ${cb.canVibrate() ? toggle("haptics", "set.haptics") : ""}
          ${choice("lang", "set.lang", [
          "auto",
          ...availableLanguages
        ], (v) => v === "auto" ? t("lang.auto") : v.toUpperCase())}
          ${choice("quality", "set.quality", [
          "auto",
          "high",
          "medium",
          "low"
        ], (v) => t("set.q." + v))}
          ${cb.debugAvailable() ? toggle("debug", "set.debug") : ""}
        </div>
        <button class="btn back primary-action">${t("set.back")}</button></div>`);
        el.querySelectorAll("input[type=range]").forEach((r) => r.addEventListener("input", () => cb.onSetting(r.dataset.key, Number(r.value))));
        on(el, ".toggle", (b) => {
          const v = !cb.getSettings()[b.dataset.key];
          cb.onSetting(b.dataset.key, v);
          b.classList.toggle("on", v);
          b.textContent = t(v ? "on" : "off");
        });
        on(el, ".choice", (b) => {
          cb.onSetting(b.dataset.key, b.dataset.value);
          if (b.dataset.key === "lang") {
            screens.settings();
            return;
          }
          if (b.dataset.key === "controls") el.querySelector(".cnote").textContent = t("set.c.note." + b.dataset.value);
          el.querySelectorAll(`.choice[data-key="${b.dataset.key}"]`).forEach((x) => x.classList.toggle("on", x === b));
        });
        on(el, ".back", () => {
          const f = backTo;
          backTo = null;
          (f || cb.onMenu)();
        });
      },
      // one of three: cards [{ icon, title, text, tag }], onPick(i)
      choose(cards, onPick) {
        const el = show("choose", `<h2 class="choose-title">${t("choose.title")}</h2><div class="cards">${cards.map((c, i) => `<button class="pick" data-i="${i}" style="animation-delay:${i * 0.08}s"><span class="pick-ico">${c.icon}</span><span class="pick-text"><b>${c.title}</b><small>${c.text}</small></span>${c.tag ? `<em>${c.tag}</em>` : ""}</button>`).join("")}</div>`);
        picker = (i) => {
          if (!cards[i]) return false;
          picker = null;
          onPick(i);
          return true;
        };
        on(el, ".pick", (b) => picker?.(Number(b.dataset.i)));
      },
      pickCard: (i) => {
        if (!picker) return false;
        cb.onClick?.();
        return picker(i);
      },
      // after a defeat: watch an ad for a second chance, or let the bar run out
      offer(secs, reason) {
        const el = show("offer", `<div class="board"><h2>${t("offer.title." + reason)}</h2><canvas class="mirror"></canvas><p class="note">${t("offer.text")}</p>
        <button class="btn ad-btn accept">${ICONS.play}<span>${t("offer.yes")}</span></button><div class="offer-bar"><i style="animation-duration:${secs}s"></i></div>
        <button class="btn small decline">${t("offer.no")}</button></div>`);
        cb.portrait(el.querySelector(".mirror"), null, 1, "sad");
        on(el, ".accept", (b) => {
          b.disabled = true;
          el.querySelector(".decline").disabled = true;
          cb.onOffer(true);
        });
        on(el, ".decline", () => cb.onOffer(false));
      },
      // r: { reason, score, level, time, best, newBest, tip, stats: [[value, label key], …], rewards, goal, duel }
      over(r) {
        const time = `${Math.floor(r.time / 60)}:${String(Math.floor(r.time % 60)).padStart(2, "0")}`;
        const el = show("over", `
        <div class="over-scroll"><div class="over-head">
          <div class="over-title">${t("over." + r.reason)}</div>
          <div class="score"><b class="count">0</b><small>${t("over.score")}</small></div>
          <div class="over-record">${r.newBest ? `<span class="rec">${t(r.daily ? "over.today" : "over.record")}</span>` : t(r.daily ? "over.todaybest" : "over.best", {
          n: formatNumber(r.best)
        })}</div>
          ${duel(r)}
          </div><div class="over-more"><div class="over-stats">
            ${[
          ...r.stats,
          [
            time,
            "over.time"
          ]
        ].map(([v, k]) => `<div class="stat"><b>${typeof v === "number" ? formatNumber(v) : v}</b><small>${t(k)}</small></div>`).join("")}
          </div>
          ${screens.rewards(r.rewards, r.goal)}
          ${r.tip ? `<div class="over-tip">${t(r.tip)}</div>` : ""}
        </div></div>
        <div class="over-actions"><button class="btn again primary-action">${t("over.again")}</button><div class="over-row">${r.canDouble ? `<button class="btn small ad-btn double-btn">${ICONS.play}<span>${t("over.double")}</span></button>` : ""}${screens.chestButton()}<button class="btn small menu">${t("over.menu")}</button></div></div>`, r.newBest ? "win" : "");
        on(el, ".double-btn", async (b) => {
          b.disabled = true;
          const res = await cb.onDouble();
          if (!b.isConnected) return;
          if (res?.earned) {
            el.querySelector(".ccount").textContent = "+" + formatNumber(res.coins);
            el.querySelector(".gain").classList.add("doubled");
            cb.onLevelUp?.();
          }
          b.remove();
        });
        on(el, ".again", () => cb.onAgain());
        on(el, ".menu", () => cb.onMenu());
        screens.animateRewards(el, r.rewards);
        const c = el.querySelector(".count"), t0 = performance.now();
        const step = () => {
          if (!c.isConnected) return;
          const u = Math.min(1, (performance.now() - t0) / 900);
          c.textContent = formatNumber(Math.round(r.score * (1 - (1 - u) ** 3)));
          if (u < 1) {
            cb.onCount?.(u);
            setTimeout(step, 35);
          } else if (r.newBest) cb.onRecord?.();
        };
        step();
      }
    };
    return addMetaScreens(screens, {
      show,
      on,
      save: cb.getSave,
      cb,
      app
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/ui/notices.js
  var GAP = 0.2;
  function createNotices({ show, hide }) {
    let now = null, left = 0, gap = 0, queue = [];
    const same = (a, b) => a.id !== void 0 && a.id === b.id;
    function start(item) {
      now = item;
      left = item.time;
      show(item);
      item.shown?.();
    }
    function stop() {
      if (now) {
        const i = now;
        now = null;
        hide(i);
      }
    }
    return {
      get current() {
        return now;
      },
      get waiting() {
        return queue.length;
      },
      // waits for its turn
      push(item) {
        if (now && same(now, item) || queue.some((q) => same(q, item))) return;
        queue.push({
          ...item,
          age: 0
        });
      },
      // danger does not wait: replaces what is there; explanations are dropped, they come again
      urgent(item) {
        queue = queue.filter((q) => q.kind === "banner" || q.kind === "toast");
        stop();
        start(item);
      },
      drop(kind) {
        queue = queue.filter((q) => q.kind !== kind);
        if (now?.kind === kind) {
          stop();
          gap = GAP;
        }
      },
      clear() {
        queue = [];
        stop();
        gap = 0;
      },
      // only: kinds that may start right now (null = all)
      update(dt, only = null) {
        for (const q of queue) q.age += dt;
        queue = queue.filter((q) => q.age <= (q.wait ?? 20));
        if (now) {
          left -= dt;
          if (left <= 0) {
            stop();
            gap = GAP;
          }
          return;
        }
        gap -= dt;
        if (gap > 0) return;
        const k = queue.findIndex((q) => !only || only.includes(q.kind));
        if (k >= 0) start(queue.splice(k, 1)[0]);
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/ui/hud-base.js
  function createHudBase(app, cb, inner) {
    const mk = (cls, html = "") => {
      const e = document.createElement("div");
      e.className = cls;
      e.innerHTML = html;
      app.appendChild(e);
      return e;
    };
    const el = mk("hud", `<button class="pause-btn plate" aria-label="${t("pause")}"><i></i><i></i></button><div class="points"><b>0</b><small></small></div><div class="mark" hidden><span></span><b></b></div>${inner}`);
    el.hidden = true;
    const banner = mk("banner"), card = mk("newcard"), toast = mk("toast");
    const hand = mk("tut-hand", `<div class="hand-ico">${ICONS.hand}</div><span></span>`), hint = mk("tut-hint");
    hand.hidden = true;
    card.hidden = true;
    const $ = (s2) => el.querySelector(s2), points = $(".points b"), sub = $(".points small"), markEl = $(".mark");
    for (const b of el.querySelectorAll("button")) b.addEventListener("pointerdown", (e) => e.stopPropagation());
    $(".pause-btn").addEventListener("click", () => cb.onPause());
    let tt = 0, shown = {}, scoreShown = 0;
    const set = (k, v, fn) => {
      if (shown[k] !== v) {
        shown[k] = v;
        fn(v);
      }
    };
    const pop = (e) => {
      e.classList.remove("pop");
      void e.offsetWidth;
      e.classList.add("pop");
    };
    const paint2 = {
      banner(i) {
        banner.innerHTML = "<div></div>" + (i.sub ? "<small></small>" : "");
        banner.firstChild.textContent = i.text;
        if (i.sub) banner.lastChild.textContent = i.sub;
        banner.className = "banner";
        void banner.offsetWidth;
        banner.className = `banner show ${i.look}`;
      },
      card(i) {
        card.innerHTML = `<em>${t("new")}</em><span></span><div><b></b><small></small></div>`;
        if (typeof i.icon === "string") card.querySelector("span").innerHTML = i.icon;
        else card.querySelector("span").appendChild(i.icon);
        card.querySelector("b").textContent = i.title;
        card.querySelector("small").textContent = i.text;
        card.className = "newcard";
        card.hidden = false;
      },
      hint(i) {
        hint.textContent = i.text;
        hint.className = "tut-hint on";
      },
      toast(i) {
        clearTimeout(tt);
        toast.textContent = i.text;
        toast.classList.add("show");
      }
    };
    const wipe = {
      banner() {
        banner.className = "banner";
      },
      card() {
        card.classList.add("out");
      },
      hint() {
        hint.className = "tut-hint";
      },
      toast() {
        toast.classList.remove("show");
      }
    };
    const lane = createNotices({
      show: (i) => paint2[i.kind](i),
      hide: (i) => wipe[i.kind]()
    });
    return {
      el,
      $,
      set,
      pop,
      lane,
      mk,
      show(v) {
        el.hidden = !v;
        if (!v) {
          lane.clear();
          card.hidden = true;
          hand.hidden = true;
          clearTimeout(tt);
          toast.classList.remove("show");
        }
      },
      hush() {
        lane.clear();
      },
      reset() {
        shown = {};
        scoreShown = 0;
        lane.clear();
        clearTimeout(tt);
        toast.classList.remove("show");
      },
      // once per frame; `only`: kinds of notices that may start right now (null = all)
      base(run, dt, only = null, small = "") {
        lane.update(dt, only);
        const goal = run.score;
        scoreShown = scoreShown >= goal ? goal : Math.min(goal, scoreShown + Math.max(1, (goal - scoreShown) * Math.min(1, dt * 7)));
        set("score", Math.round(scoreShown), (v) => {
          points.textContent = formatNumber(v);
        });
        set("sub", small, (v) => {
          sub.textContent = v;
          if (v) pop(sub);
        });
      },
      // the next mark to beat: { icon, color, text } or null
      mark(m) {
        markEl.hidden = !m;
        if (m) {
          markEl.style.setProperty("--c", m.color);
          markEl.querySelector("span").innerHTML = m.icon;
          markEl.querySelector("b").textContent = m.text;
        }
      },
      // big words: at once, or with `wait` when it is their turn
      banner(text, look = "", sub2 = "", wait = 0) {
        const item = {
          kind: "banner",
          text,
          look,
          sub: sub2,
          time: 1.5,
          wait
        };
        if (wait) lane.push(item);
        else lane.urgent(item);
      },
      card(icon, title, text) {
        lane.push({
          kind: "card",
          icon,
          title,
          text,
          time: 4.4
        });
      },
      hand(kind, x, y, word) {
        if (!kind) {
          hand.hidden = true;
          return;
        }
        hand.hidden = false;
        const c = `tut-hand ${kind}`;
        if (hand.className !== c) hand.className = c;
        hand.style.left = `${x}px`;
        hand.style.top = `${y}px`;
        const say = hand.lastChild;
        if (say.textContent !== (word || "")) say.textContent = word || "";
        const half = (say.offsetWidth || 0) / 2 + 10, wide = app.clientWidth || 2 * x;
        say.style.left = `${Math.round(Math.max(half, Math.min(wide - half, x)) - x - half + 10)}px`;
      },
      // no text: take the hint away
      hint(text, time = 5, shown2) {
        if (text) lane.push({
          kind: "hint",
          id: text,
          text,
          time,
          shown: shown2
        });
        else lane.drop("hint");
      },
      // a small message while playing / on the title screen (no game time there)
      note(text) {
        lane.push({
          kind: "toast",
          text,
          time: 2.2
        });
      },
      toast(text) {
        clearTimeout(tt);
        toast.textContent = text;
        toast.classList.add("show");
        tt = setTimeout(() => toast.classList.remove("show"), 2600);
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/ui/hud.js
  function createHud(app, cb) {
    const b = createHudBase(app, cb, '<div class="hearts"></div><div class="gear"></div><div class="chain" hidden><b></b></div>');
    const hearts = b.$(".hearts"), gear = b.$(".gear"), chain = b.$(".chain");
    return {
      ...b,
      frame(run, dt) {
        const left = run.coming + run.seats.filter((g) => g && g.state === "wait").length;
        b.base(run, dt, null, `${t("hud.shift", {
          n: run.level
        })} \xB7 ${t("hud.left", {
          n: left
        })}`);
        const max = Math.max(3, run.hearts);
        b.set("hearts", `${run.hearts}/${max}`, () => {
          hearts.innerHTML = Array.from({
            length: max
          }, (_, i) => `<i class="${i < run.hearts ? "" : "gone"}">${ICONS.heart}</i>`).join("");
        });
        b.set("gear", Object.entries(run.cards).map(([k, n]) => k + n).join(), () => {
          gear.innerHTML = Object.entries(run.cards).map(([k, n]) => `<i>${ICONS[k]}${n > 1 ? `<b>${n}</b>` : ""}</i>`).join("");
        });
        b.set("chain", run.chain, (v) => {
          chain.hidden = v < 3;
          chain.firstChild.textContent = "\u2605 " + v;
          if (v >= 3) b.pop(chain);
        });
      },
      hit() {
        hearts.classList.remove("hit");
        void hearts.offsetWidth;
        hearts.classList.add("hit");
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/core/rng.js
  function hashSeed(...parts) {
    let h = 2166136261 >>> 0;
    for (const p of parts) {
      const s2 = String(p);
      for (let i = 0; i < s2.length; i++) {
        h ^= s2.charCodeAt(i);
        h = Math.imul(h, 16777619) >>> 0;
      }
      h ^= 2654435769;
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }
  function createRng(seed) {
    let a = seed >>> 0 || 1831565813;
    const next = () => {
      a = a + 1831565813 >>> 0;
      let t2 = a;
      t2 = Math.imul(t2 ^ t2 >>> 15, t2 | 1);
      t2 ^= t2 + Math.imul(t2 ^ t2 >>> 7, t2 | 61);
      return ((t2 ^ t2 >>> 14) >>> 0) / 4294967296;
    };
    let spare = null;
    return {
      next,
      range: (lo, hi) => lo + (hi - lo) * next(),
      int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
      chance: (p) => next() < p,
      pick: (arr) => arr[Math.floor(next() * arr.length)],
      // normal distribution (Box–Muller)
      gauss() {
        if (spare !== null) {
          const s2 = spare;
          spare = null;
          return s2;
        }
        let u = 0, v = 0;
        while (u === 0) u = next();
        while (v === 0) v = next();
        const r = Math.sqrt(-2 * Math.log(u));
        spare = r * Math.sin(2 * Math.PI * v);
        return r * Math.cos(2 * Math.PI * v);
      },
      get state() {
        return a;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/core/sim.js
  var stationsAt = (n) => KINDS.filter((k) => STATIONS[k].from <= n);
  var foodsAt = (n) => FOODS.filter((k) => FOOD[k].from <= n);
  function createRun({ seed = 1, tutorial = false, daily = false, startLevel = 1, cards = null } = {}) {
    const rng = createRng(hashSeed(seed, "guests")), extra = createRng(hashSeed(seed, "finds")), pickRng = createRng(hashSeed(seed, "cards"));
    let nextId = 1;
    const run = {
      seed,
      tutorial,
      daily,
      level: startLevel,
      score: 0,
      t: 0,
      phase: "intro",
      phaseT: 0,
      hearts: HEARTS.start,
      reason: "",
      revived: false,
      stations: [],
      foods: [],
      seats: [],
      tray: [],
      hurt: [],
      ink: 0,
      chain: 0,
      gull: null,
      dark: 0,
      coming: 0,
      total: 0,
      rush: false,
      events: [],
      cards: {
        ...cards
      },
      offer: null,
      stats: {
        dishes: 0,
        gold: 0,
        guests: 0,
        angry: 0,
        clean: 0,
        bosses: 0,
        inks: 0,
        gulls: 0,
        burnt: 0,
        shifts: 0,
        bestChain: 0,
        wrong: 0
      },
      album: {},
      medals: [],
      angryNow: 0
    };
    const emit = (type, d = {}) => run.events.push({
      type,
      ...d
    });
    const lv = (id) => run.cards[id] || 0;
    const setPhase = (p) => {
      run.phase = p;
      run.phaseT = 0;
    };
    const add = (pts) => {
      const v = Math.round(pts * shiftFactor(run.level) * (1 + CARDS.tips.by * lv("tips")) / 5) * 5;
      run.score += v;
      return v;
    };
    let gap = 0, gullIn = 0, darkIn = 0, bossIn = -1, left = 0;
    run.arms = () => Math.min(ARMS.max, ARMS.start + lv("arm"));
    run.busy = () => run.stations.reduce((n, s2) => n + (s2.food ? 1 + s2.help : 0), 0) + run.hurt.length;
    run.free = () => run.arms() - run.busy();
    run.inkNeed = () => INK2.need - CARDS.ink.by * lv("ink");
    run.goldTime = () => COOK.gold + CARDS.gold.by * lv("gold");
    run.cookTime = (kind) => STATIONS[kind].time * (1 - CARDS.stove.by * lv("stove"));
    run.trayMax = () => TRAY + CARDS.tray.by * lv("tray");
    run.look = (s2) => !s2.food ? "" : s2.t < s2.need ? "cook" : s2.t < s2.need + run.goldTime() ? "gold" : "ok";
    function startShift() {
      const n = run.level, names = stationsAt(n);
      run.stations = names.map((kind) => run.stations.find((s2) => s2.kind === kind) || {
        kind,
        food: null,
        t: 0,
        need: 1,
        help: 0
      });
      for (const s2 of run.stations) Object.assign(s2, {
        food: null,
        t: 0,
        help: 0
      });
      run.foods = foodsAt(n);
      run.seats = Array.from({
        length: SHIFT.seats(n)
      }, () => null);
      run.tray = [];
      run.hurt = [];
      run.gull = null;
      run.dark = 0;
      run.angryNow = 0;
      run.rush = false;
      const boss = n % SHIFT.boss === 0;
      run.total = left = tutorial && n === 1 ? 4 : boss ? Math.max(4, Math.round(SHIFT.guests(n) * 0.6)) : SHIFT.guests(n);
      bossIn = boss ? Math.floor(left * 0.4) : -1;
      run.coming = left;
      gap = 0.2;
      gullIn = n >= SHIFT.gull ? rng.range(9, 16) : 1e9;
      darkIn = n >= SHIFT.blackout && n % 3 === 1 ? rng.range(12, 20) : 1e9;
      setPhase("intro");
      const fresh = [
        ...run.foods.filter((k) => FOOD[k].from === n),
        ...names.filter((k) => STATIONS[k].from === n)
      ];
      run.fresh = n > 1 && fresh.length > 0;
      emit("shift", {
        n,
        boss,
        fresh
      });
    }
    function order(size) {
      const out = [];
      for (let i = 0; i < size; i++) {
        let d = null;
        for (let k = 0; k < 12; k++) {
          const food = rng.pick(run.foods), st = rng.pick(FOOD[food].at.filter((s2) => STATIONS[s2].from <= run.level));
          d = {
            food,
            st,
            done: false,
            gold: false
          };
          if (!out.some((o) => o.food === food && o.st === st)) break;
        }
        out.push(d);
      }
      return out;
    }
    function arrive(seat) {
      const n = run.level, isBoss = run.total - left === bossIn;
      const pool = Object.keys(GUESTS).filter((k) => GUESTS[k].from <= n);
      const fresh = pool.find((k) => GUESTS[k].from === n && n > 1 && !run["met_" + k]);
      const kind = isBoss ? "puffer" : fresh || rng.pick(pool), G = GUESTS[kind];
      run["met_" + kind] = true;
      let size = Math.round(SHIFT.size(n) + rng.range(-0.7, 0.7) + G.size * 0.6);
      if (isBoss) size = 4 + Math.floor(n / 8);
      size = Math.max(1, Math.min(isBoss ? 6 : 3, size));
      const first = tutorial && n === 1 && left === run.total;
      if (tutorial && n === 1) size = 1;
      const max = SHIFT.patience(n) * G.patience * (1 + CARDS.calm.by * lv("calm")) * (0.75 + size * 0.25) * (first ? 3 : tutorial && n === 1 ? 1.5 : 1);
      const g = {
        id: nextId++,
        kind,
        order: first ? [
          {
            food: "fish",
            st: "board",
            done: false,
            gold: false
          }
        ] : order(size),
        patience: max,
        max,
        seat,
        t: 0,
        state: "wait",
        boss: isBoss
      };
      run.seats[seat] = g;
      left--;
      run.coming = left;
      emit("guest", {
        seat,
        kind,
        boss: isBoss
      });
      if (!run.rush && left > 0 && left <= Math.floor(run.total * 0.34) && n > 1) {
        run.rush = true;
        emit("rush");
      }
    }
    function leave(g, happy) {
      g.state = happy ? "happy" : "angry";
      g.t = 0;
    }
    function finish(g) {
      const s2 = run.stats, G = GUESTS[g.kind], all = g.order.every((d) => d.gold);
      s2.guests++;
      const tip = SCORE.tip * G.tip * g.order.length * (g.patience / g.max), pts = add(tip + (g.boss ? SCORE.boss : 0) + (all && g.order.length > 1 ? 40 * g.order.length : 0));
      if (g.boss) s2.bosses++;
      let find = null;
      if (all && !g.boss || g.boss) {
        const items = ALBUM[Math.floor((run.level - 1) / LEVELS_PER_WORLD) % WORLDS.length].items, roll = extra.next() * (g.boss ? 0.4 : 1);
        find = roll < STARS[0] * 3 ? items[3] : roll < STARS[1] ? items[2] : roll < STARS[2] ? items[1] : roll < STARS[3] ? items[0] : null;
        if (find) run.album[find] = (run.album[find] || 0) + 1;
      }
      emit("paid", {
        seat: g.seat,
        kind: g.kind,
        pts,
        all,
        boss: g.boss,
        find
      });
      leave(g, true);
    }
    function angry(g) {
      run.stats.angry++;
      run.angryNow++;
      run.hearts--;
      run.chain = 0;
      emit("angry", {
        seat: g.seat,
        kind: g.kind,
        hearts: run.hearts,
        boss: g.boss
      });
      leave(g, false);
      if (run.hearts <= 0) {
        run.reason = "angry";
        setPhase("over");
        emit("over");
      }
    }
    const wants = (d) => run.seats.filter((g) => g && g.state === "wait" && g.order.some((o) => !o.done && o.food === d.food && o.st === d.st)).sort((a, b) => a.patience / a.max - b.patience / b.max)[0];
    function give(g, d, from) {
      const o = g.order.find((x) => !x.done && x.food === d.food && x.st === d.st);
      o.done = true;
      o.gold = d.gold;
      run.stats.dishes++;
      if (d.gold) {
        run.stats.gold++;
        run.chain++;
        run.stats.bestChain = Math.max(run.stats.bestChain, run.chain);
        if (run.ink < run.inkNeed()) {
          run.ink++;
          if (run.ink === run.inkNeed()) emit("inkReady");
        }
      } else run.chain = 0;
      const pts = add((SCORE.dish + (d.gold ? SCORE.gold : 0)) * (1 + SCORE.chain * Math.min(SCORE.chainMax, run.chain)));
      g.patience = Math.min(g.max, g.patience + g.max * 0.12);
      emit("serve", {
        seat: g.seat,
        from,
        food: d.food,
        st: d.st,
        gold: d.gold,
        pts,
        chain: run.chain
      });
      if (g.order.every((x) => x.done)) finish(g);
    }
    run.can = (food, i) => {
      const s2 = run.stations[i];
      return !s2 || !run.foods.includes(food) || !FOOD[food].at.includes(s2.kind) ? "wrong" : s2.food ? "busy" : run.free() < 1 ? "arm" : "";
    };
    run.start = (food, i) => {
      if (run.phase !== "shift") return false;
      const why = run.can(food, i), s2 = run.stations[i];
      if (why) {
        run.stats.wrong++;
        emit("nope", {
          why,
          i
        });
        return false;
      }
      Object.assign(s2, {
        food,
        t: 0,
        need: run.cookTime(s2.kind),
        help: 0,
        gilded: false
      });
      emit("start", {
        i,
        food,
        kind: s2.kind
      });
      return true;
    };
    run.tap = (i) => {
      if (run.phase !== "shift") return false;
      const s2 = run.stations[i];
      if (run.gull && run.gull.i === i) return run.shoo();
      if (!s2 || !s2.food) return false;
      const look = run.look(s2);
      if (look === "cook") {
        if (s2.help || run.free() < 1) {
          emit("nope", {
            why: s2.help ? "wait" : "arm",
            i
          });
          return false;
        }
        s2.help = 1;
        emit("help", {
          i
        });
        return true;
      }
      const d = {
        food: s2.food,
        st: s2.kind,
        gold: look === "gold"
      }, g = wants(d);
      if (!g && run.tray.length >= run.trayMax()) {
        emit("nope", {
          why: "tray",
          i
        });
        return false;
      }
      s2.food = null;
      s2.help = 0;
      s2.t = 0;
      emit("take", {
        i,
        ...d
      });
      if (g) give(g, d, {
        station: i
      });
      else {
        run.tray.push({
          ...d,
          id: nextId++
        });
        emit("tray", {
          i,
          ...d
        });
      }
      return true;
    };
    run.dump = (k) => {
      if (run.phase !== "shift" || !run.tray[k]) return false;
      run.tray.splice(k, 1);
      emit("dump", {
        k
      });
      return true;
    };
    run.shoo = () => {
      if (!run.gull) return false;
      const { i } = run.gull;
      run.gull = null;
      run.stats.gulls++;
      gullIn = rng.range(11, 20) / (1 + run.level * 0.03);
      emit("shoo", {
        i,
        pts: add(SCORE.gull)
      });
      return true;
    };
    run.burst = () => {
      if (run.phase !== "shift" || run.ink < run.inkNeed()) return false;
      run.ink = 0;
      run.stats.inks++;
      for (const s2 of run.stations) if (s2.food) {
        s2.t = s2.need;
      }
      for (const g of run.seats) if (g && g.state === "wait") g.patience = Math.min(g.max, g.patience + g.max * INK2.calm);
      run.gull = null;
      run.hurt = [];
      run.dark = 0;
      emit("ink");
      return true;
    };
    function shiftDone() {
      const n = run.level, clean = run.angryNow === 0, w = Math.floor((n - 1) / LEVELS_PER_WORLD);
      run.stats.shifts++;
      if (clean) run.stats.clean++;
      const pts = add(SCORE.shift + (clean ? SCORE.clean : 0));
      run.worldAngry = (run.worldAngry || 0) + run.angryNow;
      if (n % LEVELS_PER_WORLD === 0) {
        if (w < WORLDS.length) run.medals[w] = Math.max(1, 3 - run.worldAngry);
        run.worldAngry = 0;
      }
      setPhase("clear");
      emit("clear", {
        n,
        pts,
        clean
      });
    }
    function offerCards() {
      const pool = Object.keys(CARDS).filter((c) => lv(c) < CARDS[c].max && (c !== "heart" || run.hearts < HEARTS.max) && (c !== "mitts" || run.level > 2)), out = [];
      const take = (id) => {
        const k = pool.indexOf(id);
        if (k >= 0) out.push(pool.splice(k, 1)[0]);
      };
      if (run.level === 1 || pickRng.chance(0.4)) take("arm");
      if (run.hearts < HEARTS.start) take("heart");
      while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(pickRng.next() * pool.length), 1)[0]);
      run.offer = out;
      setPhase("choose");
      emit("offer");
    }
    const next = () => {
      run.level++;
      startShift();
    };
    startShift();
    run.step = (dt) => {
      run.t += dt;
      run.phaseT += dt;
      if (run.phase === "intro") {
        if (run.phaseT > TIME.intro + (run.fresh ? 1.4 : 0)) setPhase("shift");
        return;
      }
      if (run.phase === "clear") {
        if (run.phaseT > TIME.clear) {
          if (cardAfter(run.level)) offerCards();
          else next();
        }
        return;
      }
      if (run.phase !== "shift") return;
      run.stations.forEach((s2, i) => {
        if (!s2.food) return;
        const was = run.look(s2);
        s2.t += dt * (was === "cook" ? 1 + COOK.help * s2.help : 1);
        const now = run.look(s2);
        if (was === "cook" && now !== "cook") {
          s2.t = s2.need;
          s2.help = 0;
          emit("golden", {
            i
          });
        }
        if (was === "gold" && now === "ok") emit("late", {
          i
        });
        if (s2.t > s2.need + run.goldTime() + COOK.ok) {
          const food = s2.food;
          s2.food = null;
          s2.t = 0;
          s2.help = 0;
          run.stats.burnt++;
          run.chain = 0;
          if (!lv("mitts")) run.hurt.push(COOK.ouch);
          emit("burnt", {
            i,
            food
          });
        }
      });
      run.hurt = run.hurt.map((t2) => t2 - dt).filter((t2) => t2 > 0);
      for (let k = 0; k < run.seats.length; k++) {
        const g = run.seats[k];
        if (!g) continue;
        g.t += dt;
        if (g.state !== "wait") {
          if (g.t > TIME.eat) run.seats[k] = null;
          continue;
        }
        if (g.t > 0.5) {
          for (let q = 0; q < run.tray.length; q++) {
            const d = run.tray[q];
            if (g.order.some((o) => !o.done && o.food === d.food && o.st === d.st)) {
              run.tray.splice(q, 1);
              give(g, d, {
                tray: q
              });
              break;
            }
          }
          if (g.state !== "wait") continue;
        }
        const was = g.patience / g.max;
        g.patience -= dt;
        if (was > 0.3 && g.patience / g.max <= 0.3) emit("hurry", {
          seat: k
        });
        if (g.patience <= 0) {
          angry(g);
          if (run.phase === "over") return;
        }
      }
      const here = run.seats.filter((g) => g && g.state === "wait").length;
      gap -= dt * (here === 0 && left < run.total ? 2.6 : 1);
      if (left > 0 && gap <= 0) {
        const free = run.seats.map((g, i) => g ? -1 : i).filter((i) => i >= 0);
        if (free.length) {
          arrive(rng.pick(free));
          gap = SHIFT.gap(run.level) * rng.range(0.75, 1.25) * (run.rush ? SHIFT.rush : 1) * (tutorial && run.level === 1 ? 1.5 : 1);
        }
      }
      if (run.gull) {
        const s2 = run.stations[run.gull.i];
        if (!s2.food) {
          run.gull = null;
          gullIn = rng.range(8, 15);
          emit("gone", {});
        } else if ((run.gull.t += dt) > SHIFT.gullTime) {
          const i = run.gull.i, food = s2.food;
          s2.food = null;
          s2.help = 0;
          s2.t = 0;
          run.gull = null;
          gullIn = rng.range(11, 20);
          run.chain = 0;
          emit("stolen", {
            i,
            food
          });
        }
      } else if ((gullIn -= dt) <= 0) {
        const list2 = run.stations.map((s2, i) => s2.food ? i : -1).filter((i) => i >= 0);
        if (list2.length) {
          run.gull = {
            i: rng.pick(list2),
            t: 0
          };
          emit("gull", {
            i: run.gull.i
          });
        } else gullIn = 1;
      }
      if (run.dark > 0) {
        run.dark -= dt;
        if (run.dark <= 0) {
          run.dark = 0;
          emit("light");
        }
      } else if ((darkIn -= dt) <= 0) {
        darkIn = 1e9;
        run.dark = SHIFT.blackoutTime;
        emit("dark");
      }
      if (left <= 0 && run.seats.every((g) => !g)) shiftDone();
    };
    run.pick = (i) => {
      if (run.phase !== "choose" || !run.offer?.[i]) return false;
      const id = run.offer[i];
      if (id === "heart") run.hearts = Math.min(HEARTS.max, run.hearts + 1);
      else run.cards[id] = lv(id) + 1;
      run.offer = null;
      emit("card", {
        id
      });
      next();
      return true;
    };
    run.isOver = () => run.phase === "over" && run.phaseT > TIME.over;
    run.canRevive = () => !run.revived && run.reason === "angry";
    run.revive = () => {
      run.revived = true;
      run.reason = "";
      run.hearts = 2;
      run.hurt = [];
      run.gull = null;
      for (const g of run.seats) if (g && g.state === "wait") g.patience = g.max;
      run.ink = run.inkNeed();
      setPhase("shift");
      emit("revive");
      return true;
    };
    run.result = () => {
      const s2 = run.stats;
      return {
        score: run.score,
        level: run.level,
        time: run.t,
        reason: run.reason || "angry",
        coins: Math.round(s2.dishes * 1.2 + s2.shifts * 12 + s2.bosses * 20),
        xp: Math.round(12 + s2.shifts * 20 + s2.dishes * 1.2),
        counts: {
          shifts: s2.shifts,
          dishes: s2.dishes,
          gold: s2.gold,
          guests: s2.guests,
          clean: s2.clean,
          bosses: s2.bosses,
          inks: s2.inks,
          gulls: s2.gulls
        },
        peaks: {
          chain: s2.bestChain
        },
        album: run.album,
        medals: run.medals.map((m) => m || 0),
        stats: [
          [
            s2.shifts,
            "over.level"
          ],
          [
            s2.dishes,
            "over.dishes"
          ],
          [
            s2.dishes ? Math.round(100 * s2.gold / s2.dishes) + " %" : "\u2013",
            "over.gold"
          ]
        ],
        tutorialDone: s2.dishes >= 2
      };
    };
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/core/bot.js
  var KIND = {
    good: {
      think: 0.58,
      look: 0.25,
      help: true,
      ink: true,
      ahead: 3,
      err: 0
    },
    casual: {
      think: 0.95,
      look: 0.6,
      help: false,
      ink: true,
      ahead: 2,
      err: 0.03
    },
    novice: {
      think: 1.6,
      look: 1.4,
      help: false,
      ink: false,
      ahead: 1,
      err: 0.13
    },
    wild: {
      think: 0.25
    },
    idle: {
      think: 9
    }
  };
  var BOTS = Object.keys(KIND);
  var WANT = [
    "arm",
    "heart",
    "calm",
    "stove",
    "gold",
    "tray",
    "ink",
    "tips",
    "mitts"
  ];
  function createBot(kind = "good", seed = 1) {
    const K2 = KIND[kind] || KIND.good, rng = createRng(hashSeed(seed, kind));
    let wait = 0.5;
    const act = (run) => {
      if (kind === "idle") return;
      if (kind === "wild") {
        const i = rng.int(0, run.stations.length - 1);
        if (rng.chance(0.5)) run.tap(i);
        else run.start(rng.pick(run.foods), i);
        return;
      }
      if (run.gull && run.gull.t > K2.look) {
        run.shoo();
        return;
      }
      if (rng.chance(K2.err)) {
        run.start(rng.pick(run.foods), rng.int(0, run.stations.length - 1));
        return;
      }
      let best = -1, bt = K2.look;
      run.stations.forEach((s2, i) => {
        if (s2.food && run.look(s2) !== "cook" && s2.t - s2.need > bt) {
          bt = s2.t - s2.need;
          best = i;
        }
      });
      if (best >= 0) {
        if (run.tap(best)) return;
        run.dump(0);
        return;
      }
      if (K2.ink && run.ink >= run.inkNeed() && (run.stations.filter((s2) => s2.food).length >= 2 || run.seats.some((g) => g && g.patience / g.max < 0.25))) {
        run.burst();
        return;
      }
      const have = [
        ...run.stations.filter((s2) => s2.food).map((s2) => [
          s2.food,
          s2.kind
        ]),
        ...run.tray.map((d) => [
          d.food,
          d.st
        ])
      ];
      const guests = run.seats.filter((g) => g && g.state === "wait").sort((a, b) => a.patience - b.patience).slice(0, K2.ahead + 1);
      if (run.free() > 0) for (const g of guests) for (const o of g.order) {
        if (o.done) continue;
        const h = have.findIndex(([f, s2]) => f === o.food && s2 === o.st);
        if (h >= 0) {
          have.splice(h, 1);
          continue;
        }
        const i = run.stations.findIndex((s2) => s2.kind === o.st);
        if (i >= 0 && !run.stations[i].food) {
          run.start(o.food, i);
          return;
        }
      }
      if (K2.help && run.free() > 0) {
        const i = run.stations.findIndex((s2) => s2.food && !s2.help && run.look(s2) === "cook" && s2.need - s2.t > 1);
        if (i >= 0) run.tap(i);
      }
    };
    return {
      kind,
      act(run, dt) {
        if (run.phase === "choose") {
          const o = run.offer;
          if (o) run.pick(kind === "good" || kind === "casual" ? o.indexOf(WANT.find((w) => o.includes(w))) : Math.floor(rng.next() * o.length));
          return;
        }
        if (run.phase !== "shift") return;
        if ((wait -= dt) > 0) return;
        wait = K2.think * rng.range(0.75, 1.3);
        act(run);
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/meta/rivals.js
  function rivalFor(save) {
    const tier = Math.max(0, Math.min(RIVALS.length - 1, save.rival.tier | 0)), r = RIVALS[tier];
    const marks = Array.from({
      length: r.levels
    }, (_, i) => Math.round(r.score * Math.pow((i + 1) / r.levels, RIVAL_GROW) / 10) * 10);
    return {
      id: r.id,
      tier,
      score: r.score,
      levels: r.levels,
      coins: save.rival.beaten[tier] ? 0 : r.coins,
      marks
    };
  }
  var rivalAt = (rival, done) => done <= 0 ? 0 : rival.marks[Math.min(rival.marks.length, done) - 1];
  var rivalOut = (rival, done) => done >= rival.marks.length;
  function recordRival(save, score) {
    const rival = rivalFor(save);
    if (score <= rival.score) return {
      rival,
      beaten: false,
      coins: 0,
      next: null
    };
    const coins = rival.coins;
    save.rival.beaten[rival.tier] = (save.rival.beaten[rival.tier] || 0) + 1;
    save.coins += coins;
    let next = null;
    if (rival.tier < RIVALS.length - 1) {
      save.rival.tier = rival.tier + 1;
      next = rivalFor(save);
    }
    return {
      rival,
      beaten: true,
      coins,
      next
    };
  }
  var dailySeed = (day) => hashSeed(GAME.id + "-daily", day);
  var dailyOptions = (day) => ({
    seed: dailySeed(day),
    tutorial: false,
    daily: true
  });
  function dailyJob(day) {
    const run = createRun(dailyOptions(day)), bot = createBot(DAILY.bot, dailySeed(day)), marks = [];
    let level = run.level;
    const finish = () => {
      const raw = run.score, score = Math.round(Math.max(DAILY.min, Math.min(DAILY.max, raw * DAILY.share)) / 10) * 10, k = raw > 0 ? score / raw : 0;
      const own = marks.map((s2) => Math.round(s2 * k));
      if (!own.length) own.push(score);
      else own[own.length - 1] = score;
      return {
        id: "daily",
        tier: -1,
        score,
        levels: own.length,
        coins: 0,
        marks: own
      };
    };
    const job = {
      day,
      rival: null,
      tick(ms = 4, now = () => Date.now()) {
        if (job.rival) return job.rival;
        const end = now() + ms;
        do {
          for (let i = 0; i < 20 && !run.isOver() && run.t < DAILY.maxTime && run.level <= DAILY.maxLevel; i++) {
            bot.act(run, STEP);
            run.step(STEP);
            run.events.length = 0;
            if (run.level !== level) {
              level = run.level;
              marks.push(run.score);
            }
          }
          if (run.isOver() || run.t >= DAILY.maxTime || run.level > DAILY.maxLevel) {
            if (marks.at(-1) !== run.score) marks.push(run.score);
            job.rival = finish();
            break;
          }
        } while (now() < end);
        return job.rival;
      }
    };
    return job;
  }
  var dailyToday = (save, day) => save.daily.date === day ? save.daily : {
    date: day,
    best: 0,
    level: 0,
    runs: 0,
    beat: false
  };
  function recordDaily(save, r, day, rival) {
    const d = save.daily = {
      ...dailyToday(save, day)
    };
    d.runs++;
    const newBest = r.score > d.best;
    if (newBest) {
      d.best = r.score;
      d.level = r.level;
    }
    const beaten = !!rival && r.score > rival.score;
    if (beaten) d.beat = true;
    return {
      newBest,
      best: d.best,
      runs: d.runs,
      beaten
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/meta/ads.js
  var ADS = {
    every: 3,
    firstAfter: 120,
    offerTime: 7
  };
  var createAdState = () => ({
    roundsSince: 0,
    sessionTime: 0,
    rewarded: false,
    doubled: false
  });
  var adsAvailable = (platform) => !!platform && platform.name !== "standalone";
  function roundFinished(st, usedRevive = false) {
    st.roundsSince++;
    st.rewarded = usedRevive;
    st.doubled = false;
  }
  var mayShowInterstitial = (st, newBest) => st.roundsSince >= ADS.every && st.sessionTime >= ADS.firstAfter && !newBest && !st.rewarded;
  var interstitialShown = (st) => {
    st.roundsSince = 0;
  };
  var mayRevive = (run, mode, firstRound) => mode === "endless" && !firstRound && run.canRevive();
  var mayDouble = (st, mode, coins, firstRound) => mode === "endless" && !firstRound && !st.doubled && coins > 0;

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/flow.js
  function createFlow(env, makeSpec) {
    const { platform, store, audio, music, sfx, renderer, particles, screens, hud, isTouch, reducedMotion } = env;
    const settings = () => store.data.settings;
    let state = "title";
    let run = null, bot = null, autopilot = !!env.autopilot;
    let acc = 0, time = 0, slowT = 0, slowK = 1, sdkPaused = false, shake = 0, flash = 0, lastFlash = -9;
    let mode = "endless", day = "", firstRound = false, rival = null, job = null, mark = "", bestAtStart = 0, passed = {};
    const ads = createAdState();
    let adBusy = false, offerT = 0, offered = false, lastOver = null;
    let frameSum = 0, frameN = 0, slowFrames = 0;
    const fx = {
      vibrate: (ms) => {
        if (settings().haptics) {
          try {
            navigator.vibrate?.(ms);
          } catch {
          }
        }
      },
      shake: (v) => {
        if (settings().shake && !reducedMotion) shake = Math.min(1, shake + v);
      },
      // at most 3 flashes per second, and soft
      flash: (v) => {
        if (!reducedMotion && time - lastFlash > 0.4) {
          flash = v;
          lastFlash = time;
        }
      },
      slow: (secs, k) => {
        if (!reducedMotion) {
          slowT = secs;
          slowK = k;
        }
      },
      get time() {
        return time;
      },
      get autopilot() {
        return autopilot;
      },
      get mode() {
        return mode;
      },
      get playing() {
        return state === "play";
      }
    };
    const spec = makeSpec(fx);
    const dress = () => renderer.setLook(lookOf(store.data.cosmetics));
    function streak() {
      if (!store.data.counters.runs) return null;
      const s2 = checkStreak(store.data);
      if (s2) store.save();
      return s2;
    }
    function dailyWork(ms = 3) {
      const today = mode === "daily" && state !== "title" ? day : dayKey();
      if (!job || job.day !== today) job = dailyJob(today);
      if (!job.rival) job.tick(ms);
      return job.rival;
    }
    const news = () => {
      const s2 = store.data;
      return {
        wardrobe: !!s2.seen.wardrobe,
        tasks: s2.chest.pending > 0,
        collection: !!s2.seen.collection
      };
    };
    function showTitle() {
      state = "title";
      run = null;
      mode = "endless";
      dress();
      ensureMissions(store.data);
      hud.show(false);
      particles.clear();
      sfx.stop?.();
      music.setScene("menu");
      audio.setPaused(sdkPaused);
      const s2 = streak(), b = store.data.best;
      screens.title({
        best: b.score,
        level: b.level,
        keys: !isTouch(),
        save: store.data,
        news: news(),
        daily: dailyToday(store.data, dayKey())
      });
      if (s2) hud.toast(t("streak.toast", {
        d: s2.day,
        n: s2.coins
      }));
    }
    function play(m = "endless", test = null) {
      mode = m;
      day = dayKey();
      firstRound = !store.data.tutorial.done;
      run = createRun(mode === "daily" ? dailyOptions(day) : {
        seed: Math.random() * 1e9 | 0,
        tutorial: firstRound,
        ...test
      });
      state = "play";
      rival = mode === "daily" ? dailyWork() : firstRound ? null : rivalFor(store.data);
      bestAtStart = mode === "daily" ? dailyToday(store.data, day).best : store.data.best.score;
      mark = "";
      passed = {};
      offered = false;
      acc = 0;
      slowT = 0;
      shake = 0;
      flash = 0;
      dress();
      bot = autopilot ? createBot("good", 1) : null;
      particles.clear();
      screens.hide();
      hud.reset();
      hud.show(true);
      hud.mark(null);
      audio.setPaused(sdkPaused);
      spec.start(run, {
        mode,
        first: firstRound
      });
      pump();
    }
    function pump() {
      if (run.events.length) {
        const list2 = run.events.splice(0);
        spec.handle(list2, run);
      }
    }
    function marks() {
      if (mode === "daily" && !rival) rival = dailyWork(2);
      const done = run.level - 1;
      let m = null;
      if (rival && !passed.rival) {
        if (run.score > rival.score) {
          passed.rival = true;
          hud.banner(t("ban.rival"), "gold", "", 6);
          sfx.fanfare();
        } else {
          const now = rivalAt(rival, done), out = rivalOut(rival, done);
          if (out && !passed.out) {
            passed.out = true;
            hud.note(t("rival.out", {
              r: t("rival.name"),
              n: formatNumber(rival.score)
            }));
          }
          m = {
            icon: ICONS.rival,
            color: "var(--rival)",
            text: now ? `${t("rival.short")} ${formatNumber(now)}${out ? " \u2715" : ""}` : t("rival.starts")
          };
        }
      }
      if (bestAtStart > 0 && !passed.best && run.score > bestAtStart) {
        passed.best = true;
        hud.banner(t("ban.record"), "gold", "", 6);
        sfx.fanfare();
      }
      if (!m && bestAtStart > 0 && !passed.best) m = {
        icon: ICONS.star,
        color: "var(--gold)",
        text: `${t(mode === "daily" ? "mark.today" : "mark.best")} ${formatNumber(bestAtStart)}`
      };
      const key = m ? m.text : "";
      if (key !== mark) {
        mark = key;
        hud.mark(m);
      }
    }
    function choice() {
      if (run.phase !== "choose" || autopilot || screens.current === "choose") return;
      hud.hush();
      screens.choose(run.offer.map((id) => ({
        id,
        ...spec.card(id, run)
      })), (i) => {
        if (state === "play" && run.phase === "choose") {
          run.pick(i);
          screens.hide();
          pump();
        }
      });
    }
    async function runAd(fn) {
      adBusy = true;
      audio.setPaused(true);
      try {
        return await fn();
      } catch {
        return false;
      } finally {
        adBusy = false;
        audio.setPaused(sdkPaused || state === "paused");
      }
    }
    function ended() {
      if (!offered && adsAvailable(platform) && mayRevive(run, mode, firstRound)) {
        offered = true;
        state = "offer";
        offerT = 0;
        sfx.stop?.();
        hud.show(false);
        screens.offer(ADS.offerTime, run.reason);
      } else finishRun();
    }
    async function acceptOffer() {
      if (state !== "offer" || adBusy) return;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const earned = await runAd(() => platform.showRewarded("go_on"));
      if (state !== "offer") return;
      if (!earned) {
        finishRun();
        return;
      }
      run.revive();
      state = "play";
      acc = 0;
      slowT = 0;
      shake = 0;
      screens.hide();
      hud.show(true);
      mark = "";
      pump();
    }
    function declineOffer() {
      if (state === "offer" && !adBusy) finishRun();
    }
    async function doubleCoins() {
      if (state !== "over" || adBusy || !lastOver || !mayDouble(ads, mode, lastOver.coins, lastOver.first)) return null;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const earned = await runAd(() => platform.showRewarded("double_coins"));
      ads.rewarded = true;
      if (!earned) return {
        earned: false
      };
      ads.doubled = true;
      store.data.coins += lastOver.coins;
      store.save(0);
      return {
        earned: true,
        coins: lastOver.coins * 2
      };
    }
    async function leaveOver(next) {
      if (adBusy) return;
      if (state === "over" && adsAvailable(platform) && mayShowInterstitial(ads, !!lastOver?.newBest)) {
        // TODO SDK: Werbung: Interstitial nur zwischen zwei Runden (ytgame.ads)
        await runAd(() => platform.showInterstitial());
        interstitialShown(ads);
      }
      next();
    }
    function finishRun() {
      state = "over";
      hud.show(false);
      sfx.stop?.();
      music.setScene("over");
      const save = store.data, r = {
        ...run.result(),
        mode,
        daily: mode === "daily"
      };
      const res = recordRun(save, r), rewards = applyRun(save, r);
      const duel = mode === "daily" ? {
        ...recordDaily(save, r, day, rival),
        rival
      } : firstRound ? null : recordRival(save, r.score);
      if (mode === "daily") res.newBest = duel.newBest;
      if (r.tutorialDone !== false) save.tutorial.done = true;
      roundFinished(ads, !!run.revived);
      lastOver = {
        coins: rewards.coins,
        newBest: res.newBest,
        first: firstRound
      };
      if (rewards.unlocked.length) save.seen.wardrobe = 1;
      if (rewards.finds.length || rewards.medals.length || rewards.achievements.length) save.seen.collection = 1;
      rewards.streak = streak();
      store.save(0);
      // TODO SDK: Spielstand senden: Bestwert an YouTube (sendScore)
      if (res.newBest && mode === "endless") platform.sendScore(save.best.score);
      const busy = rewards.finds.length + rewards.unlocked.length + rewards.missions.length + (rewards.streak ? 1 : 0) > 1;
      screens.over({
        ...r,
        best: mode === "daily" ? duel.best : save.best.score,
        newBest: res.newBest,
        duel,
        canDouble: adsAvailable(platform) && mayDouble(ads, mode, rewards.coins, firstRound),
        tip: busy ? null : spec.tip?.(run) || null,
        rewards,
        goal: mode === "daily" ? null : nextGoal(save, r)
      });
    }
    function togglePause() {
      if (state === "play") {
        state = "paused";
        spec.cancel?.();
        sfx.stop?.();
        audio.setPaused(true);
        screens.pause();
      } else if (state === "paused") resume();
    }
    function resume() {
      if (state !== "paused") return;
      state = "play";
      audio.setPaused(sdkPaused);
      screens.hide();
    }
    function advance(dt) {
      time += dt;
      if (!adBusy) ads.sessionTime += dt;
      if (state === "title") {
        dailyWork();
        return;
      }
      if (state === "offer") {
        if (!adBusy && (offerT += dt) > ADS.offerTime) declineOffer();
        return;
      }
      if (state !== "play") {
        if (state === "over") particles.update(dt);
        return;
      }
      slowT = Math.max(0, slowT - dt);
      const scale = slowT > 0 ? slowK : 1;
      acc += dt * scale;
      let steps = 0;
      while (acc >= STEP && steps < 6 && state === "play") {
        acc -= STEP;
        steps++;
        if (bot) bot.act(run, STEP);
        else spec.control?.(run, STEP);
        run.step(STEP);
        pump();
      }
      if (acc > STEP * 4) acc = 0;
      particles.update(dt * scale);
      shake = Math.max(0, shake - dt * 2.4);
      flash = Math.max(0, flash - dt * 1.2);
      spec.update?.(run, dt, scale);
      hud.frame(run, dt);
      marks();
      choice();
      if (run.isOver()) ended();
    }
    function render() {
      if (!renderer.size.w) return;
      if (state === "title" || !run) {
        renderer.title(time);
        return;
      }
      const s2 = shake * shake;
      spec.draw(run, {
        time,
        particles,
        flash,
        shake: s2 > 4e-3 ? {
          x: Math.sin(time * 71) * s2,
          y: Math.cos(time * 59) * s2
        } : null
      });
    }
    function measure(dt) {
      if (settings().quality !== "auto" || state !== "play") return;
      frameSum += dt;
      frameN++;
      if (frameN < 90) return;
      const avg = frameSum / frameN;
      frameSum = 0;
      frameN = 0;
      slowFrames = avg > 0.024 ? slowFrames + 1 : 0;
      if (slowFrames >= 2) {
        slowFrames = 0;
        const q = renderer.quality;
        if (q === "high") renderer.setQuality("medium");
        else if (q === "medium") renderer.setQuality("low");
      }
    }
    return {
      get state() {
        return state;
      },
      get run() {
        return run;
      },
      get paused() {
        return state === "paused";
      },
      get sdkPaused() {
        return sdkPaused;
      },
      get autopilot() {
        return autopilot;
      },
      get time() {
        return time;
      },
      get playing() {
        return state === "play";
      },
      get mode() {
        return mode;
      },
      get rival() {
        return rival;
      },
      get adBusy() {
        return adBusy;
      },
      get ads() {
        return ads;
      },
      get flash() {
        return flash;
      },
      spec,
      showTitle,
      play,
      resume,
      togglePause,
      advance,
      render,
      measure,
      acceptOffer,
      declineOffer,
      doubleCoins,
      restart: () => {
        if (state === "over") leaveOver(() => play(mode));
        else play(mode);
      },
      toMenu: () => {
        if (state === "over") leaveOver(showTitle);
        else showTitle();
      },
      pointer(type, p) {
        if (state === "play" && !autopilot) spec.pointer?.(type, p, run);
      },
      key(name, down) {
        if (state === "play" && !autopilot) return spec.key?.(name, down, run);
        return false;
      },
      layout() {
        renderer.resize();
      },
      sdkPause() {
        sdkPaused = true;
        audio.setPaused(true);
        if (state === "play") togglePause();
      },
      sdkResume() {
        sdkPaused = false;
        audio.setPaused(state === "paused");
      },
      setAutopilot(v, kind = "good") {
        autopilot = !!v;
        bot = autopilot && run ? createBot(kind, 1) : null;
        return autopilot;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/game.js
  function createGame(env) {
    const { store, music, sfx, renderer, particles: P, hud } = env;
    return createFlow(env, (fx) => {
      let drag = null, sel = null, down = null, cursor = -1, told = {}, sizzle = 0;
      const spot = (k, i, n) => renderer.spot?.(k, i, n) || {
        x: 0,
        y: 0,
        px: 0,
        py: 0
      };
      const introduce = (id) => {
        const s2 = store.data.intro;
        if (s2[id]) return;
        s2[id] = 1;
        hud.card(renderer.icon(id), t("new." + id), t(`new.${id}.t`));
      };
      const hintOnce = (key, id = key) => {
        const s2 = store.data.intro;
        if (told[key] || s2["h_" + key] > 1) return;
        told[key] = 1;
        s2["h_" + key] = (s2["h_" + key] || 0) + 1;
        hud.hint(t("hint." + id), 4);
      };
      function put(run, food, i) {
        const why = run.can(food, i);
        const ok = run.start(food, i);
        if (ok || why !== "arm") sel = null;
        return ok;
      }
      function handle(events, run) {
        for (const e of events) switch (e.type) {
          case "shift": {
            sel = drag = null;
            const w = worldOf(e.n, WORLDS.length);
            music.setWorld(w);
            music.setBoss(false);
            music.setScene("play");
            hud.banner(t("ban.shift", {
              n: e.n
            }), "", (e.n - 1) % 3 === 0 && e.n > 1 ? t("world." + w) : e.boss ? t("ban.critic") : "");
            sfx.bell();
            if (e.n > 1) e.fresh.forEach(introduce);
            break;
          }
          case "guest":
            sfx.door();
            if (e.boss) {
              hud.banner(t("ban.boss"), "red");
              music.setBoss(true);
              sfx.boss();
              introduce("puffer");
            } else if (e.kind === "shark") introduce("shark");
            break;
          case "rush":
            hud.banner(t("ban.rush"), "gold");
            music.setHeat(1);
            sfx.rush();
            break;
          case "start": {
            const p = spot("station", e.i);
            sfx.put(e.kind);
            P.spark(p.x, p.y, "#fff", 5, 3);
            fx.vibrate(10);
            if (run.stats.dishes > 1 && run.free() > 0) hintOnce("help");
            break;
          }
          case "help": {
            const p = spot("station", e.i);
            sfx.help();
            P.ring(p.x, p.y, "#fff", 1.6, 0.3);
            fx.vibrate(10);
            break;
          }
          case "golden": {
            const p = spot("station", e.i);
            sfx.ding();
            P.spark(p.x, p.y - 0.4, "#ffd23f", 8, 4);
            break;
          }
          case "late":
            sfx.late();
            break;
          case "take": {
            renderer.kick();
            if (e.gold) {
              const p = spot("station", e.i);
              P.ring(p.x, p.y, "#ffd23f", 1.7, 0.3);
            }
            break;
          }
          case "tray": {
            renderer.fly(e.food, spot("station", e.i), spot("tray", run.tray.length - 1, run.trayMax()), {
              gold: e.gold
            });
            sfx.plate();
            hintOnce("tray");
            break;
          }
          case "serve": {
            const to = spot("seat", e.seat), from = "tray" in e.from ? spot("tray", e.from.tray, run.trayMax()) : spot("station", e.from.station);
            renderer.fly(e.food, from, to, {
              gold: e.gold,
              spin: 1
            });
            P.text(to.x, to.y - 0.5, `+${formatNumber(e.pts)}`, e.gold ? "#ffd23f" : "#fff", 0.5 + Math.min(0.3, e.chain * 0.02));
            P.spark(to.x, to.y, e.gold ? "#ffd23f" : "#fff", e.gold ? 9 : 4, 4);
            sfx.serve(e.gold ? e.chain : 0);
            fx.vibrate(14);
            if (e.chain > 0 && e.chain % 10 === 0) hud.banner(t("ban.chain", {
              n: e.chain
            }), "gold");
            if (e.gold) hintOnce("gold");
            break;
          }
          case "paid": {
            const p = spot("seat", e.seat);
            P.confetti(p.x, p.y, e.boss ? 70 : 14);
            sfx.coins(e.boss);
            P.text(p.x, p.y - 1.1, `+${formatNumber(e.pts)}`, "#8affd0", e.boss ? 1 : 0.62, 1);
            if (e.boss) {
              hud.banner(t("ban.bossdone"), "gold");
              music.setBoss(false);
              fx.flash(0.35);
              fx.shake(0.4);
              fx.vibrate(60);
            }
            if (e.find) {
              P.text(p.x, p.y + 0.2, t("pop.find"), "#ff9ad0", 0.6, 1.4);
              sfx.find();
            }
            break;
          }
          case "angry": {
            const p = spot("seat", e.seat);
            P.smoke(p.x, p.y, "#ff6a5a", 12, 0.6, 3);
            sfx.angry();
            hud.hit?.();
            fx.shake(0.45);
            fx.vibrate(90);
            if (e.boss) music.setBoss(false);
            break;
          }
          case "hurry":
            sfx.hurry();
            break;
          case "burnt": {
            const p = spot("station", e.i);
            P.smoke(p.x, p.y, "#3a3040", 14, 0.7, 3);
            P.ember(p.x, p.y, 8);
            P.text(p.x, p.y - 0.6, t("pop.burnt"), "#ff8a7a", 0.6, 1.1);
            sfx.burnt();
            fx.shake(0.35);
            fx.vibrate(60);
            break;
          }
          case "nope":
            if (e.i >= 0) renderer.nudge(e.i);
            sfx.nope();
            if (e.why === "arm") hud.hint(t("hint.arm"), 1.8);
            else if (e.why === "tray") hud.hint(t("hint.full"), 1.8);
            break;
          case "dump": {
            const p = spot("tray", e.k, run.trayMax());
            P.smoke(p.x, p.y, "#d8dfea", 6, 0.4, 2);
            sfx.dump();
            break;
          }
          case "inkReady":
            sfx.ready();
            hud.banner(t("ban.ink"), "gold", t("ban.ink.t"));
            break;
          case "ink": {
            const p = spot("kuno"), cols = INKS[renderer.look.ink] || INKS.black;
            renderer.splashInk();
            P.crumbs(p.x, p.y, cols, 40, 14);
            sfx.ink();
            fx.shake(0.6);
            fx.vibrate(50);
            hud.banner(t("ban.inked"), "gold");
            break;
          }
          case "gull":
            introduce("gull");
            sfx.gull();
            hintOnce("gull");
            break;
          case "shoo": {
            const p = spot("station", e.i);
            P.crumbs(p.x, p.y, [
              "#fff",
              "#dfe8f0"
            ], 14, 7);
            P.text(p.x, p.y - 0.6, `+${formatNumber(e.pts)}`, "#fff", 0.55);
            sfx.shoo();
            fx.vibrate(20);
            break;
          }
          case "stolen": {
            const p = spot("station", e.i);
            P.crumbs(p.x, p.y, [
              "#fff"
            ], 8, 5);
            P.text(p.x, p.y, t("pop.stolen"), "#ff8a7a", 0.6, 1.1);
            sfx.gull();
            break;
          }
          case "dark":
            hud.banner(t("ban.dark"), "red");
            sfx.dark();
            break;
          case "light":
            sfx.bell();
            break;
          case "clear":
            sfx.clear();
            hud.banner(t("ban.clear"), "gold", e.clean ? t("ban.clean", {
              n: formatNumber(e.pts)
            }) : `+${formatNumber(e.pts)}`);
            {
              const p = spot("kuno");
              P.confetti(p.x, p.y, 46);
            }
            music.setHeat(0);
            fx.flash(0.3);
            sel = drag = null;
            break;
          case "card":
            sfx.pick();
            break;
          case "revive":
            sfx.clear();
            hud.banner(t("ban.back"), "gold");
            break;
          case "over":
            sfx.over();
            music.setBoss(false);
            sel = drag = null;
            break;
          default:
        }
      }
      function teach(run) {
        if (!run.tutorial || run.level !== 1 || run.phase !== "shift" || run.stats.dishes >= 2) {
          hud.hand(null);
          return;
        }
        const ready = run.stations.findIndex((s2) => s2.food && run.look(s2) !== "cook"), g = run.seats.find((x) => x && x.state === "wait" && x.t > 0.6);
        if (ready >= 0) {
          const p = spot("station", ready);
          hud.hand("tap", p.px, p.py, t("tut.take"));
          return;
        }
        if (drag || !g || run.stations.some((s2) => s2.food)) {
          hud.hand(null);
          return;
        }
        const o = g.order[0], a = spot("crate", run.foods.indexOf(o.food)), i = run.stations.findIndex((s2) => s2.kind === o.st), b = spot("station", i);
        if (sel === o.food) {
          hud.hand("tap", b.px, b.py, t("tut.here"));
          return;
        }
        const u = Math.min(1, Math.max(0, fx.time * 0.62 % 1 * 1.5 - 0.2)), k = u * u * (3 - 2 * u);
        hud.hand("carry", a.px + (b.px - a.px) * k, a.py + (b.py - a.py) * k, t("tut.carry"));
      }
      return {
        start(run) {
          drag = sel = down = null;
          cursor = -1;
          told = {};
          renderer.clear?.();
          renderer.layout?.(run);
        },
        handle,
        update(run, dt) {
          renderer.layout?.(run);
          teach(run);
          if (run.phase !== "shift") {
            drag = sel = null;
          }
          sizzle -= dt;
          if (sizzle <= 0) {
            sizzle = 0.24;
            const hot = run.phase === "shift" ? run.stations.filter((s2) => s2.food && run.look(s2) === "cook") : [];
            if (hot.length) sfx.cook(hot[(fx.time * 4 | 0) % hot.length].kind);
          }
        },
        draw(run, o) {
          renderer.render(run, {
            ...o,
            drag,
            sel: drag ? drag.food : sel,
            cursor
          });
        },
        pointer(type, p, run) {
          if (type === "hover") return;
          if (type === "cancel") {
            drag = down = null;
            return;
          }
          if (type === "down") {
            cursor = -1;
            if (run.phase !== "shift") return;
            const h2 = renderer.hit(p.x, p.y, run);
            down = {
              x: p.x,
              y: p.y,
              was: sel
            };
            if (!h2) {
              sel = null;
              return;
            }
            if (h2.kind === "crate") {
              const food2 = run.foods[h2.i];
              drag = {
                food: food2,
                x: p.x,
                y: p.y,
                touch: p.touch
              };
              sel = food2;
              sfx.grab();
              fx.vibrate(6);
            } else if (h2.kind === "station") {
              const s2 = run.stations[h2.i];
              if (sel && !s2.food) put(run, sel, h2.i);
              else run.tap(h2.i);
            } else if (h2.kind === "tray") run.dump(h2.i);
            else run.burst();
            return;
          }
          if (!drag) return;
          if (type === "move") {
            drag.x = p.x;
            drag.y = p.y;
            drag.touch = p.touch;
            return;
          }
          const food = drag.food, far = Math.hypot(p.x - down.x, p.y - down.y) > 22;
          drag = null;
          if (!far) {
            if (down.was === food) sel = null;
            return;
          }
          const h = renderer.hit(p.x, p.y, run, true);
          if (h) put(run, food, h.i);
          sel = null;
        },
        // arrows: left/right food, up/down station, space puts it there or takes it out, enter: ink; or 1–6 food
        key(name, isDown, run) {
          const n = Number(name);
          if (![
            "left",
            "right",
            "up",
            "down",
            "fire",
            "enter"
          ].includes(name) && !(n >= 1 && n <= run.foods.length)) return false;
          if (!isDown) return true;
          if (run.phase !== "shift") return !!run.offer || run.phase !== "over";
          const F = run.foods, S2 = run.stations.length;
          if (n) sel = F[n - 1];
          else if (name === "left" || name === "right") {
            const i = F.indexOf(sel);
            sel = F[((i < 0 ? name === "right" ? -1 : 0 : i) + (name === "right" ? 1 : -1) + F.length) % F.length];
            sfx.grab();
          } else if (name === "up" || name === "down") {
            cursor = ((cursor < 0 ? name === "down" ? -1 : 0 : cursor) + (name === "down" ? 1 : -1) + S2) % S2;
            sfx.click();
          } else if (name === "enter") {
            if (!run.burst()) sfx.nope();
          } else {
            if (cursor < 0) cursor = Math.max(0, run.stations.findIndex((s3) => sel ? FOOD[sel].at.includes(s3.kind) && !s3.food : s3.food));
            const s2 = run.stations[cursor];
            if (s2.food) run.tap(cursor);
            else if (sel) {
              const f = sel;
              put(run, sel, cursor);
              sel = f;
            }
          }
          return true;
        },
        cancel() {
          drag = null;
          sel = null;
        },
        card: (id, run) => ({
          icon: ICONS[id],
          title: t("card." + id),
          text: t(`card.${id}.t`),
          tag: id === "heart" ? "" : t("card.lv", {
            n: (run.cards[id] || 0) + 1,
            m: CARDS[id].max
          })
        }),
        tip: (run) => [
          "tip.gold",
          "tip.tray",
          "tip.ink"
        ][run.seed % 3]
      };
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TENTACOOK/src/main.js
  async function boot() {
    const app = document.getElementById("app"), canvas = document.getElementById("world");
    const platform = await createPlatform();
    // TODO SDK: Spiel bereit (1/2): firstFrameReady – erstes Bild mit Ladebildschirm ist sichtbar
    platform.firstFrameReady();
    const store = createSaveStore(platform);
    const fontsReady = document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load("40px 'Lilita One'"), document.fonts.load("20px 'Fredoka'")]), new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();
    await store.load();
    const settings = () => store.data.settings;
    let platformLang = "en";
    // TODO SDK: Sprache: kommt von YouTube (getLanguage), nie navigator.language
    try {
      platformLang = await platform.getLanguage();
    } catch {
    }
    setLanguage(resolveLanguage(settings().lang, platformLang));
    await fontsReady.catch(() => {
    });
    const isTouch = () => matchMedia("(pointer: coarse)").matches;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const audio = createAudioEngine();
    // TODO SDK: Ton: YouTube-Stummschaltung beachten (isAudioEnabled)
    audio.setPlatformEnabled(platform.isAudioEnabled());
    // TODO SDK: Ton: auf YouTube-Stummschaltung reagieren (onAudioEnabledChange)
    platform.onAudioEnabledChange((v) => audio.setPlatformEnabled(v));
    audio.setVolumes(settings().music, settings().sfx);
    audio.start();
    const music = createMusic(audio), sfx = createSfx(audio);
    music.start();
    let renderer;
    try {
      renderer = createRenderer(canvas, { reducedMotion });
    } catch (e) {
      console.error(e);
      app.querySelector(".screens").innerHTML = `<section class="screen message"><div class="board">${t("nocanvas")}</div></section>`;
      // TODO SDK: Spiel bereit (2/2): gameReady – erst wenn das Menü bedienbar ist
      platform.gameReady();
      return;
    }
    if (settings().quality !== "auto") renderer.setQuality(settings().quality);
    let game = null;
    const look = () => lookOf(store.data.cosmetics);
    const screens = createScreens(app, {
      onClick: () => {
        audio.unlock();
        sfx.click();
      },
      onPlay: () => game.play(),
      onDaily: () => game.play("daily"),
      onOffer: (yes) => yes ? game.acceptOffer() : game.declineOffer(),
      onDouble: () => game.doubleCoins(),
      onAgain: () => game.restart(),
      onResume: () => game.resume(),
      onRestart: () => game.restart(),
      onMenu: () => game.toMenu(),
      onRecord: () => sfx.fanfare(),
      onCount: (k) => sfx.count(k),
      onLevelUp: () => sfx.fanfare(),
      getSave: () => store.data,
      onGo: (k) => {
        delete store.data.seen[k];
        store.save();
        screens[k]();
      },
      onBuy: (id) => {
        const ok = buy(store.data, id) && equip(store.data.cosmetics, id);
        if (ok) {
          renderer.setLook(look());
          sfx.fanfare();
          store.save(0);
        }
        return ok;
      },
      onEquip: (id) => {
        if (equip(store.data.cosmetics, id)) {
          renderer.setLook(look());
          sfx.pick();
          store.save();
        }
      },
      portrait: (cv, l, time, mood) => renderer.portrait(cv, l || look(), time, mood),
      albumIcon: (cv, id, known) => renderer.albumIcon(cv, id, known),
      ensureMissions: () => {
        if (ensureMissions(store.data)) store.save();
      },
      onOpenChest: (after) => {
        const res = openChest(store.data);
        if (!res) return;
        if (res.skin) store.data.seen.wardrobe = 1;
        store.save(0);
        sfx.chest();
        sfx.fanfare();
        screens.chest(res, after);
      },
      getSettings: () => ({ ...settings() }),
      onSetting: (key, value) => {
        const s2 = settings();
        s2[key] = value;
        if (key === "music" || key === "sfx") audio.setVolumes(s2.music, s2.sfx);
        if (key === "quality") renderer.setQuality(value === "auto" ? "high" : value);
        if (key === "lang") setLanguage(resolveLanguage(value, platformLang));
        if (key === "debug") toggleDebug(value);
        if (key === "haptics" && value) {
          try {
            navigator.vibrate?.(40);
          } catch {
          }
        }
        store.save();
      },
      canVibrate: () => typeof navigator !== "undefined" && typeof navigator.vibrate === "function",
      debugAvailable: () => !platform.isPlayables
    });
    const hud = createHud(app, { onPause: () => game.togglePause(), onAction: (name, arg) => game.spec.action?.(name, arg, game.run) });
    const particles = createParticles();
    const params = new URLSearchParams(location.search);
    game = createGame({ app, platform, store, audio, music, sfx, renderer, particles, screens, hud, isTouch, reducedMotion, autopilot: !platform.isPlayables && params.get("autopilot") === "1" });
    const input = createInput(app, {
      onAnyPress: () => audio.unlock(),
      pointer: (type, p) => game.pointer(type, p),
      key: (name, down, repeat) => game.key(name, down, repeat),
      choose: (i) => screens.current === "choose" && screens.pickCard(i),
      onEnter: () => screens.primary()?.click(),
      onPause: () => {
        if (screens.current === "settings" && game.paused) screens.pause();
        else game.togglePause();
      },
      onRestart: () => {
        if (game.paused || game.state === "over") game.restart();
      }
    });
    const resize = () => game.layout();
    new ResizeObserver(resize).observe(app);
    window.addEventListener("resize", resize);
    renderer.resize();
    // TODO SDK: Pause: YouTube pausiert – Spielschleife, Musik und Zeichnen anhalten
    platform.onPause(() => {
      input.reset();
      game.sdkPause();
      store.flush();
    });
    // TODO SDK: Weiter: YouTube setzt fort – Spiel wieder starten
    platform.onResume(() => game.sdkResume());
    game.showTitle();
    game.render();
    // TODO SDK: Spiel bereit (2/2): gameReady – erst wenn das Menü bedienbar ist
    platform.gameReady();
    let last = 0, debugApi = null;
    function frame(now) {
      requestAnimationFrame(frame);
      if (game.sdkPaused) {
        last = 0;
        return;
      }
      const dt = last ? Math.min(0.05, (now - last) / 1e3) : 1 / 60;
      last = now;
      if (debugApi && debugApi.freeze) {
        game.render();
        return;
      }
      game.advance(dt);
      game.render();
      game.measure(dt);
    }
    requestAnimationFrame(frame);
    let panel = null;
    async function toggleDebug(on) {
      if (platform.isPlayables) return;
      if (on && !panel) {
        let addDebugPanel;
        try {
          ({ addDebugPanel } = await Promise.reject(new Error("not in this package")));
        } catch {
          return;
        }
        panel = addDebugPanel(platform, {
          toggleLanguage: () => {
            const next = availableLanguages[(availableLanguages.indexOf(languageCode()) + 1) % availableLanguages.length];
            settings().lang = next;
            setLanguage(next);
            if (game.state === "title") game.showTitle();
          },
          toggleBot: () => game.setAutopilot(!game.autopilot)
        });
      } else if (!on && panel) {
        panel.remove();
        panel = null;
      }
    }
    if (!platform.isPlayables) {
      if (platform.debugPanelWanted || settings().debug) toggleDebug(true);
      window.__game = debugApi = {
        game,
        platform,
        store,
        renderer,
        audio,
        music,
        sfx,
        particles,
        screens,
        hud,
        input,
        freeze: params.get("freeze") === "1",
        // play on with the bot until f(run) is true, then show the picture
        until: (f, max = 4e4) => {
          for (let i = 0; i < max && game.state === "play" && !f(game.run); i++) game.advance(1 / 60);
          game.render();
          const r = game.run;
          return [game.state, r && r.phase, r && r.level, r && r.score];
        },
        advance: (n = 1, dt = 1 / 60) => {
          for (let i = 0; i < n; i++) game.advance(dt);
          game.render();
        }
      };
    }
  }
  boot().catch((e) => {
    console.error(e);
    try {
      if (typeof ytgame !== "undefined") ytgame.health.logError();
    } catch {
    }
  });
})();
