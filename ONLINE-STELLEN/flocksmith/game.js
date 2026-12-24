// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/meta/common.js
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
  var items = (slot, o) => Object.entries(o).map(([key, rarity]) => ({
    id: `${slot}_${key}`,
    slot,
    key,
    rarity
  }));
  var nationItems = (slot) => Object.keys(NATIONS).map((key) => ({
    id: `${slot}_${key}`,
    slot,
    key,
    rarity: "rare",
    nation: true
  }));
  var PRICE = {
    common: 150,
    rare: 420,
    epic: 1100,
    legendary: 3200
  };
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
  var band = (cols) => `linear-gradient(90deg,${cols.join(",")})`;
  var stat = (s2, k) => s2.stats[k] || 0;
  var S = stat;
  var golds = (s2) => Object.values(s2.medals).filter((m) => m === 3).length;
  var album = (s2) => Object.keys(s2.album).length;
  var commonAch = (combo) => [
    {
      id: "wave5",
      test: (s2) => s2.best.level >= 5,
      xp: 80
    },
    {
      id: "wave10",
      test: (s2) => s2.best.level >= 10,
      xp: 200
    },
    {
      id: "wave20",
      test: (s2) => s2.best.level >= 20,
      xp: 500
    },
    {
      id: "wave30",
      test: (s2) => s2.best.level >= 30,
      xp: 900
    },
    {
      id: "kos100",
      test: (s2) => S(s2, "kos") >= 100,
      xp: 100
    },
    {
      id: "kos1000",
      test: (s2) => S(s2, "kos") >= 1e3,
      xp: 350
    },
    {
      id: "kos5000",
      test: (s2) => S(s2, "kos") >= 5e3,
      xp: 900
    },
    {
      id: "combo1",
      test: (s2) => (s2.peaks.combo || 0) >= combo[0],
      xp: 120
    },
    {
      id: "combo2",
      test: (s2) => (s2.peaks.combo || 0) >= combo[1],
      xp: 400
    },
    {
      id: "boss1",
      test: (s2) => S(s2, "bosses") >= 1,
      xp: 100
    },
    {
      id: "boss25",
      test: (s2) => S(s2, "bosses") >= 25,
      xp: 400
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/meta/content.js
  var GAME = {
    id: "flocksmith",
    name: "FLOCKSMITH",
    logo: [
      "FLOCK",
      "SMITH"
    ]
  };
  var CONTROL_MODES = [
    "stick",
    "follow"
  ];
  var SETTINGS = {};
  var SETTING_TOGGLES = [];
  var WORLDS = [
    "meadow",
    "heather",
    "autumn",
    "snow",
    "moon"
  ];
  var LEVELS_PER_WORLD = 4;
  var ITEMS = [
    ...items("coat", {
      classic: "common",
      red: "common",
      choco: "common",
      blue: "rare",
      honey: "rare",
      dots: "rare",
      snow: "epic",
      mint: "epic",
      gold: "legendary"
    }),
    ...items("hat", {
      none: "common",
      cap: "common",
      beanie: "common",
      straw: "rare",
      party: "rare",
      phones: "rare",
      wizard: "epic",
      propeller: "epic",
      crown: "legendary"
    }),
    ...items("scarf", {
      red: "common",
      green: "common",
      check: "rare",
      night: "rare",
      fire: "epic",
      star: "epic",
      gold: "legendary"
    }),
    ...nationItems("scarf"),
    ...items("trail", {
      grass: "common",
      dust: "common",
      bloom: "rare",
      ice: "rare",
      star: "epic",
      rainbow: "legendary"
    })
  ];
  var DEFAULTS = {
    coat: "coat_classic",
    hat: "hat_none",
    scarf: "scarf_red",
    trail: "trail_grass"
  };
  var TRAILS = {
    grass: [
      "#9be05a",
      "#d8f7a8"
    ],
    dust: [
      "#e8d2a8",
      "#fff6e0"
    ],
    bloom: [
      "#ff8ac0",
      "#fff0a0"
    ],
    ice: [
      "#8adcff",
      "#ffffff"
    ],
    star: [
      "#ffe14a",
      "#fffbe0"
    ],
    rainbow: [
      "#ff5a5a",
      "#ffd23f",
      "#6be06a",
      "#5ab4ff",
      "#c07aff"
    ]
  };
  var SWATCH = (it) => it.slot === "trail" ? band(TRAILS[it.key]) : null;
  var LEVEL_UNLOCKS = [
    "hat_cap",
    "scarf_green",
    "coat_red",
    "trail_dust",
    "scarf_de",
    "hat_beanie",
    "coat_choco",
    "hat_straw",
    "scarf_check",
    "scarf_at",
    "trail_bloom",
    "coat_blue",
    "hat_party",
    "scarf_ch",
    "scarf_night",
    "coat_honey",
    "hat_phones",
    "trail_ice",
    "scarf_fr",
    "coat_dots",
    "scarf_fire",
    "hat_wizard",
    "coat_snow",
    "trail_star",
    "scarf_star",
    "hat_propeller",
    "coat_mint",
    "trail_rainbow",
    "scarf_gold",
    "coat_gold",
    "hat_crown"
  ];
  var ALBUM = [
    {
      title: "world.0",
      items: [
        "bell",
        "daisy",
        "horseshoe",
        "goldwool"
      ]
    },
    {
      title: "world.1",
      items: [
        "thistle",
        "honeypot",
        "flute",
        "brooch"
      ]
    },
    {
      title: "world.2",
      items: [
        "chestnut",
        "leaf",
        "scarecrow",
        "pocketwatch"
      ]
    },
    {
      title: "world.3",
      items: [
        "snowman",
        "skate",
        "cocoa",
        "icecrystal"
      ]
    },
    {
      title: "world.4",
      items: [
        "owl",
        "candle",
        "starfall",
        "moonstone"
      ]
    }
  ];
  var TASKS = [
    {
      id: "kos",
      base: 22,
      per: 2.5,
      coins: 90,
      xp: 80
    },
    {
      id: "level",
      base: 4,
      per: 0.5,
      coins: 100,
      xp: 90,
      max: true
    },
    {
      id: "combo",
      base: 7,
      per: 0.7,
      coins: 90,
      xp: 80,
      max: true
    },
    {
      id: "wolves",
      base: 8,
      per: 1.2,
      coins: 90,
      xp: 80
    },
    {
      id: "runs",
      base: 3,
      coins: 70,
      xp: 70
    },
    {
      id: "locks",
      base: 5,
      per: 0.5,
      coins: 80,
      xp: 70
    },
    {
      id: "bosses",
      base: 1,
      per: 0.12,
      coins: 110,
      xp: 100,
      from: 4
    }
  ];
  var ACHIEVEMENTS = [
    ...commonAch([
      12,
      30
    ]),
    {
      id: "wolves100",
      test: (s2) => stat(s2, "wolves") >= 100,
      xp: 200
    },
    {
      id: "locks50",
      test: (s2) => stat(s2, "locks") >= 50,
      xp: 250
    }
  ];
  var RIVALS = [
    {
      id: "one",
      score: 4e3,
      levels: 3,
      coins: 150
    },
    {
      id: "two",
      score: 3e4,
      levels: 8,
      coins: 350
    },
    {
      id: "three",
      score: 9e4,
      levels: 13,
      coins: 800
    }
  ];
  var RIVAL_GROW = 1.5;
  var DAILY = {
    bot: "casual",
    share: 0.8,
    min: 2e3,
    max: 4e4,
    maxTime: 600,
    maxLevel: 14
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/meta/cosmetics.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/meta/save.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/i18n/kit-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/i18n/more-de.js
  var more_de_default = {
    ...kit_de_default,
    "title.play": "SPIELEN",
    "title.best": "Rekord {n} \xB7 Welle {s}",
    "choose.title": "NIMM EINS",
    "card.lv": "{n} von {m}",
    "card.heart": "Ein Herz",
    "card.heart.t": "Ein Treffer mehr ist drin.",
    "over.level": "Wellen",
    "over.combo": "Beste Serie",
    "hud.wave": "Welle {n}",
    "ban.wave": "WELLE {n}",
    "ban.clear": "GESCHAFFT!",
    "ban.clean": "Ohne Kratzer +{n}",
    "ban.back": "WEITER GEHT\u2019S!",
    "pop.combo": "{n}er-Serie!",
    "medal.note": "Schaff die vier Wellen eines Ortes: Gold ohne Treffer, Silber mit einem.",
    "tab.album": "Fundst\xFCcke",
    "album.count": "{n} von {m} gefunden",
    "news.find": "Neues Fundst\xFCck",
    "slot.hat": "Hut",
    "item.hat_none": "Ohne Hut",
    "item.hat_cap": "Kappe",
    "item.hat_beanie": "Bommelm\xFCtze",
    "item.hat_helmet": "Bauhelm",
    "item.hat_party": "Partyhut",
    "item.hat_straw": "Strohhut",
    "item.hat_band": "Stirnband",
    "item.hat_phones": "Kopfh\xF6rer",
    "item.hat_pirate": "Piratenhut",
    "item.hat_propeller": "Propeller",
    "item.hat_wizard": "Zauberhut",
    "item.hat_crown": "Krone",
    "task.level": "Erreiche Welle {n}",
    "task.runs": "Spiele {n} Runden",
    "task.combo": "Schaffe eine {n}er-Serie",
    "ach.wave5": "Welle 5 erreicht",
    "ach.wave10": "Welle 10 erreicht",
    "ach.wave20": "Welle 20 erreicht",
    "ach.wave30": "Welle 30 erreicht",
    "ach.album8": "8 verschiedene Fundst\xFCcke",
    "ach.albumAll": "Alle Fundst\xFCcke",
    "ach.gold1": "Eine Goldmedaille",
    "ach.gold5": "Alle Goldmedaillen",
    "ach.streak7": "7 Tage in Folge"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/i18n/de.js
  var de_default = {
    ...more_de_default,
    "title.first": "Treib die Schafe durch das Tor in ihrer Farbe!",
    "title.keys": "Pfeile laufen, Leertaste bellt",
    "title.best": "Rekord {n} \xB7 Weide {s}",
    "hud.wave": "Weide {n}",
    "ban.wave": "WEIDE {n}",
    "over.level": "Weiden",
    "medal.note": "H\xFCte die vier Weiden einer Gegend: Gold ohne Verlust, Silber mit einem.",
    "set.c.stick": "Wischen",
    "set.c.follow": "Zum Finger",
    "set.c.note.stick": "Irgendwo ziehen: Locke l\xE4uft. Kurz tippen: Locke bellt.",
    "set.c.note.follow": "Locke l\xE4uft zu deinem Finger. Tipp auf Locke oder den Knopf, dann bellt sie.",
    "card.paws": "Schnelle Pfoten",
    "card.paws.t": "Locke l\xE4uft schneller.",
    "card.voice": "Tiefe Stimme",
    "card.voice.t": "Bellen reicht weiter.",
    "card.breath": "Langer Atem",
    "card.breath.t": "Locke kann \xF6fter bellen.",
    "card.gates": "Breite Tore",
    "card.gates.t": "Mehr Platz zum Hineinlaufen.",
    "card.bell": "Gl\xF6ckchen",
    "card.bell.t": "Tore locken ihre Schafe von weiter weg an.",
    "card.calm": "Enge Herde",
    "card.calm.t": "Schafe einer Farbe bleiben dichter zusammen.",
    "card.fear": "Fester Blick",
    "card.fear.t": "Bellen vertreibt W\xF6lfe von weiter weg.",
    "card.lamp": "Laterne",
    "card.lamp.t": "W\xF6lfe mit Beute sind langsamer.",
    "offer.title.stolen": "SCHAFE GEKLAUT!",
    "offer.text": "Weiter mit 2 Herzen, die W\xF6lfe hauen ab.",
    "offer.yes": "Weiterh\xFCten",
    "over.stolen": "SCHAFE GEKLAUT!",
    "over.kos": "Schafe",
    "daily.title": "Herde des Tages",
    "rival.name": "Meisterdiebin Rufina",
    "rival.short": "Rufina",
    "rival.one": "H\xFChnerdiebin",
    "rival.two": "Schafsdiebin",
    "rival.three": "Meisterdiebin",
    "rival.starts": "Rufina schleicht los",
    "rival.out": "{r} ist mit {n} aufgeflogen!",
    "rival.next": "Als N\xE4chstes: {x} mit {n}",
    "ban.rival": "RUFINA \xDCBERHOLT!",
    "world.0": "Blumenwiese",
    "world.1": "Lila Heide",
    "world.2": "Herbstfeld",
    "world.3": "Schneeweide",
    "world.4": "Mondweide",
    "album.bell": "Glocke",
    "album.daisy": "G\xE4nsebl\xFCmchen",
    "album.horseshoe": "Hufeisen",
    "album.goldwool": "Goldwolle",
    "album.thistle": "Distel",
    "album.honeypot": "Honigtopf",
    "album.flute": "Fl\xF6te",
    "album.brooch": "Brosche",
    "album.chestnut": "Kastanie",
    "album.leaf": "Buntes Blatt",
    "album.scarecrow": "Vogelscheuche",
    "album.pocketwatch": "Taschenuhr",
    "album.snowman": "Schneemann",
    "album.skate": "Schlittschuh",
    "album.cocoa": "Kakao",
    "album.icecrystal": "Eiskristall",
    "album.owl": "Eule",
    "album.candle": "Kerze",
    "album.starfall": "Sternschnuppe",
    "album.moonstone": "Mondstein",
    "slot.coat": "Fell",
    "slot.scarf": "Halstuch",
    "slot.trail": "Spur",
    "item.coat_classic": "Schwarz-Wei\xDF",
    "item.coat_red": "Rotbraun",
    "item.coat_choco": "Schoko",
    "item.coat_blue": "Blaugrau",
    "item.coat_honey": "Honig",
    "item.coat_dots": "Getupft",
    "item.coat_snow": "Schnee",
    "item.coat_mint": "Minze",
    "item.coat_gold": "Gold",
    "item.scarf_red": "Rotes Tuch",
    "item.scarf_green": "Gr\xFCnes Tuch",
    "item.scarf_check": "Gestreift",
    "item.scarf_night": "Nacht",
    "item.scarf_fire": "Feuer",
    "item.scarf_star": "Sternenband",
    "item.scarf_gold": "Goldtuch",
    "item.trail_grass": "Grashalme",
    "item.trail_dust": "Staub",
    "item.trail_bloom": "Bl\xFCten",
    "item.trail_ice": "Eis",
    "item.trail_star": "Sterne",
    "item.trail_rainbow": "Regenbogen",
    "task.kos": "Bring {n} Schafe nach Hause",
    "task.level": "Erreiche Weide {n}",
    "task.wolves": "Vertreib {n} W\xF6lfe",
    "task.locks": "Schlie\xDF {n} Tore",
    "task.bosses": "Besiege {n} Riesenw\xF6lfe",
    "ach.kos100": "100 Schafe heimgebracht",
    "ach.kos1000": "1.000 Schafe heimgebracht",
    "ach.kos5000": "5.000 Schafe heimgebracht",
    "ach.combo1": "12er-Serie",
    "ach.combo2": "30er-Serie",
    "ach.boss1": "Den Riesenwolf besiegt",
    "ach.boss25": "25 Riesenw\xF6lfe besiegt",
    "ach.wolves100": "100 W\xF6lfe vertrieben",
    "ach.locks50": "50 Tore geschlossen",
    "ach.wave5": "Weide 5 erreicht",
    "ach.wave10": "Weide 10 erreicht",
    "ach.wave20": "Weide 20 erreicht",
    "ach.wave30": "Weide 30 erreicht",
    "ban.boss": "RIESENWOLF!",
    "ban.bossdown": "DER WOLF FLIEHT!",
    "pop.block": "GEBLOCKT!",
    "pop.heart": "+1 Herz",
    "pop.saved": "Gerettet!",
    "tut.stick": "Ziehen: laufen",
    "tut.follow": "Zeig, wohin",
    "tut.bark": "Tippen: bellen",
    "hint.push": "Lauf hinter die Schafe. Sie laufen vor dir weg, bis ins Tor!",
    "hint.key": "Farbe und Zeichen zeigen, welches Tor das richtige ist",
    "hint.wolf": "Ein Wolf! Renn hin oder bell ihn weg.",
    "hint.save": "Schnell! Hol das Schaf zur\xFCck!",
    "hint.stun": "Jetzt! Lauf in den benommenen Riesenwolf!",
    "new.lamb": "Lamm",
    "new.lamb.t": "Klein und flink. Nicht zu schnell heranlaufen!",
    "new.black": "Schwarzes Schaf",
    "new.black.t": "Macht alles andersherum: Es l\xE4uft dir hinterher.",
    "new.sleepy": "Schlafm\xFCtze",
    "new.sleepy.t": "Schl\xE4ft fest. Stups sie an oder bell sie wach.",
    "new.ram": "Widder",
    "new.ram.t": "Rote Bahn? Weg da! Bellen bricht seinen Angriff ab.",
    "new.gold": "Goldschaf",
    "new.gold.t": "Viele Punkte, aber es bleibt nur kurz.",
    "new.wolf": "Wolf",
    "new.wolf.t": "Klaut Schafe. Bringt er eins weg, kostet das ein Herz.",
    "new.fenris": "Riesenwolf",
    "new.fenris.t": "Weich seinem Sprung aus. Danach ist er benommen: lauf in ihn hinein!",
    "tip.behind": "Tipp: Lauf in einem Bogen hinter die Herde, dann bleibt sie zusammen.",
    "tip.bark": "Tipp: Bellen schubst Schafe weg. Stell dich vorher richtig hin.",
    "tip.wolf": "Tipp: Ein Wolf mit Beute ist langsam. Du holst ihn noch ein!"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/i18n/kit-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/i18n/more-en.js
  var more_en_default = {
    ...kit_en_default,
    "title.play": "PLAY",
    "title.best": "Best {n} \xB7 wave {s}",
    "choose.title": "PICK ONE",
    "card.lv": "{n} of {m}",
    "card.heart": "A heart",
    "card.heart.t": "You can take one more hit.",
    "over.level": "Waves",
    "over.combo": "Best streak",
    "hud.wave": "Wave {n}",
    "ban.wave": "WAVE {n}",
    "ban.clear": "ALL CLEAR!",
    "ban.clean": "Not a scratch +{n}",
    "ban.back": "ON WE GO!",
    "pop.combo": "{n} in a row!",
    "medal.note": "Clear the four waves of a place: gold without a hit, silver with one.",
    "tab.album": "Finds",
    "album.count": "{n} of {m} found",
    "news.find": "New find",
    "slot.hat": "Hat",
    "item.hat_none": "No hat",
    "item.hat_cap": "Cap",
    "item.hat_beanie": "Bobble hat",
    "item.hat_helmet": "Hard hat",
    "item.hat_party": "Party hat",
    "item.hat_straw": "Straw hat",
    "item.hat_band": "Headband",
    "item.hat_phones": "Headphones",
    "item.hat_pirate": "Pirate hat",
    "item.hat_propeller": "Propeller",
    "item.hat_wizard": "Wizard hat",
    "item.hat_crown": "Crown",
    "task.level": "Reach wave {n}",
    "task.runs": "Play {n} rounds",
    "task.combo": "Get a streak of {n}",
    "ach.wave5": "Reach wave 5",
    "ach.wave10": "Reach wave 10",
    "ach.wave20": "Reach wave 20",
    "ach.wave30": "Reach wave 30",
    "ach.album8": "8 different finds",
    "ach.albumAll": "Every find",
    "ach.gold1": "A gold medal",
    "ach.gold5": "All gold medals",
    "ach.streak7": "7 days in a row"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/i18n/en.js
  var en_default = {
    ...more_en_default,
    "title.first": "Drive the sheep through the gate of their colour!",
    "title.keys": "Arrows to run, space to bark",
    "title.best": "Best {n} \xB7 Field {s}",
    "hud.wave": "Field {n}",
    "ban.wave": "FIELD {n}",
    "over.level": "Fields",
    "medal.note": "Guard the four fields of a place: gold without a loss, silver with one.",
    "set.c.stick": "Swipe",
    "set.c.follow": "To the finger",
    "set.c.note.stick": "Drag anywhere: Locke runs. Short tap: Locke barks.",
    "set.c.note.follow": "Locke runs to your finger. Tap Locke or the button to bark.",
    "card.paws": "Fast paws",
    "card.paws.t": "Locke runs faster.",
    "card.voice": "Deep voice",
    "card.voice.t": "Barks reach further.",
    "card.breath": "Long breath",
    "card.breath.t": "Locke can bark more often.",
    "card.gates": "Wide gates",
    "card.gates.t": "More room to run in.",
    "card.bell": "Little bell",
    "card.bell.t": "Gates call their sheep from further away.",
    "card.calm": "Tight flock",
    "card.calm.t": "Sheep of one colour stay closer together.",
    "card.fear": "Firm stare",
    "card.fear.t": "Barks scare wolves from further away.",
    "card.lamp": "Lantern",
    "card.lamp.t": "Wolves with a sheep are slower.",
    "offer.title.stolen": "SHEEP STOLEN!",
    "offer.text": "Go on with 2 hearts, the wolves run off.",
    "offer.yes": "Keep herding",
    "over.stolen": "SHEEP STOLEN!",
    "over.kos": "Sheep",
    "daily.title": "Flock of the day",
    "rival.name": "Master Thief Rufina",
    "rival.short": "Rufina",
    "rival.one": "Chicken thief",
    "rival.two": "Sheep thief",
    "rival.three": "Master thief",
    "rival.starts": "Rufina sneaks off",
    "rival.out": "{r} got caught at {n}!",
    "rival.next": "Next: {x} with {n}",
    "ban.rival": "RUFINA OVERTAKEN!",
    "world.0": "Flower meadow",
    "world.1": "Purple heath",
    "world.2": "Autumn field",
    "world.3": "Snowy field",
    "world.4": "Moon field",
    "album.bell": "Bell",
    "album.daisy": "Daisy",
    "album.horseshoe": "Horseshoe",
    "album.goldwool": "Golden wool",
    "album.thistle": "Thistle",
    "album.honeypot": "Honey pot",
    "album.flute": "Flute",
    "album.brooch": "Brooch",
    "album.chestnut": "Chestnut",
    "album.leaf": "Autumn leaf",
    "album.scarecrow": "Scarecrow",
    "album.pocketwatch": "Pocket watch",
    "album.snowman": "Snowman",
    "album.skate": "Ice skate",
    "album.cocoa": "Hot cocoa",
    "album.icecrystal": "Ice crystal",
    "album.owl": "Owl",
    "album.candle": "Candle",
    "album.starfall": "Shooting star",
    "album.moonstone": "Moonstone",
    "slot.coat": "Coat",
    "slot.scarf": "Bandana",
    "slot.trail": "Trail",
    "item.coat_classic": "Black and white",
    "item.coat_red": "Red brown",
    "item.coat_choco": "Chocolate",
    "item.coat_blue": "Blue grey",
    "item.coat_honey": "Honey",
    "item.coat_dots": "Spotted",
    "item.coat_snow": "Snow",
    "item.coat_mint": "Mint",
    "item.coat_gold": "Gold",
    "item.scarf_red": "Red cloth",
    "item.scarf_green": "Green cloth",
    "item.scarf_check": "Striped",
    "item.scarf_night": "Night",
    "item.scarf_fire": "Fire",
    "item.scarf_star": "Star band",
    "item.scarf_gold": "Golden cloth",
    "item.trail_grass": "Grass",
    "item.trail_dust": "Dust",
    "item.trail_bloom": "Petals",
    "item.trail_ice": "Ice",
    "item.trail_star": "Stars",
    "item.trail_rainbow": "Rainbow",
    "task.kos": "Bring {n} sheep home",
    "task.level": "Reach field {n}",
    "task.wolves": "Chase away {n} wolves",
    "task.locks": "Close {n} gates",
    "task.bosses": "Beat {n} giant wolves",
    "ach.kos100": "100 sheep brought home",
    "ach.kos1000": "1,000 sheep brought home",
    "ach.kos5000": "5,000 sheep brought home",
    "ach.combo1": "Streak of 12",
    "ach.combo2": "Streak of 30",
    "ach.boss1": "Beat the giant wolf",
    "ach.boss25": "Beat 25 giant wolves",
    "ach.wolves100": "100 wolves chased away",
    "ach.locks50": "50 gates closed",
    "ach.wave5": "Reached field 5",
    "ach.wave10": "Reached field 10",
    "ach.wave20": "Reached field 20",
    "ach.wave30": "Reached field 30",
    "ban.boss": "GIANT WOLF!",
    "ban.bossdown": "THE WOLF RUNS OFF!",
    "pop.block": "BLOCKED!",
    "pop.heart": "+1 heart",
    "pop.saved": "Saved!",
    "tut.stick": "Drag to run",
    "tut.follow": "Show where to go",
    "tut.bark": "Tap to bark",
    "hint.push": "Run behind the sheep. They run away from you, right into the gate!",
    "hint.key": "Colour and sign show the right gate",
    "hint.wolf": "A wolf! Run there or bark it away.",
    "hint.save": "Quick! Get the sheep back!",
    "hint.stun": "Now! Run into the dizzy giant wolf!",
    "new.lamb": "Lamb",
    "new.lamb.t": "Small and quick. Do not rush at it!",
    "new.black": "Black sheep",
    "new.black.t": "Does everything the other way round: it follows you.",
    "new.sleepy": "Sleepyhead",
    "new.sleepy.t": "Fast asleep. Nudge it or bark it awake.",
    "new.ram": "Ram",
    "new.ram.t": "Red lane? Get away! Barking stops its charge.",
    "new.gold": "Golden sheep",
    "new.gold.t": "Lots of points, but it only stays a moment.",
    "new.wolf": "Wolf",
    "new.wolf.t": "Steals sheep. If it carries one off, you lose a heart.",
    "new.fenris": "Giant wolf",
    "new.fenris.t": "Dodge its leap. Then it is dizzy: run into it!",
    "tip.behind": "Tip: Run behind the flock in a curve, then it stays together.",
    "tip.bark": "Tip: Barking pushes sheep away. Find a good spot first.",
    "tip.wolf": "Tip: A wolf with a sheep is slow. You can still catch it!"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/core/data.js
  var FIELD = {
    x: 4.35,
    y: 7.1
  };
  var DOG = {
    r: 0.42,
    v: 6.1,
    acc: 36,
    scare: 2.35,
    bark: 2.5,
    rest: 2.3
  };
  var FLOCK = {
    flee: 4.1,
    calm: 0.5,
    near: 2.6,
    push: 0.62,
    acc: 7
  };
  var PEN = {
    w: 1.02,
    deep: 0.55
  };
  var SHEEP = {
    sheep: {
      r: 0.4,
      v: 1,
      pts: 50,
      from: 1,
      w: 5
    },
    lamb: {
      r: 0.3,
      v: 1.3,
      pts: 80,
      from: 2,
      w: 1.6
    },
    black: {
      r: 0.4,
      v: 1,
      pts: 120,
      from: 3,
      w: 1.1
    },
    sleepy: {
      r: 0.42,
      v: 0.85,
      pts: 120,
      from: 5,
      w: 1.1
    },
    ram: {
      r: 0.46,
      v: 0.9,
      pts: 160,
      from: 6,
      w: 1
    },
    gold: {
      r: 0.4,
      v: 1.35,
      pts: 400,
      from: 7,
      w: 0.35
    }
  };
  var SORTS = Object.keys(SHEEP);
  var WOLF = {
    v: 2.15,
    carry: 0.74,
    r: 0.44,
    pts: 90,
    stun: 0.5
  };
  var RAM = {
    see: 2.1,
    aim: 0.55,
    dash: 7.5,
    time: 0.4,
    rest: 3.2,
    daze: 0.8
  };
  var BOSS = {
    r: 0.85,
    v: 2.3,
    prowl: 2.7,
    aim: 0.95,
    dash: 9.5,
    time: 0.85,
    stun: 2.1,
    hp: (k) => 2 + k,
    pts: 1200
  };
  var WAVES = {
    boss: 4,
    sheep: (n) => Math.round(Math.min(18, 4 + 0.6 * n)),
    keys: (n) => n < 3 ? 1 : n < 6 ? 2 : n < 11 ? 3 : 4,
    first: (n) => Math.max(2, 8.5 - 0.9 * n),
    every: (n) => 8 / (1 + 0.19 * (n - 1) + 0.025 * n * n),
    speed: (n) => 0.9 + 0.055 * (n - 1) + 15e-4 * Math.max(0, n - 8) ** 2
  };
  var cardAfter = (n) => n === 1 || n % 2 === 0;
  var CARDS = {
    paws: {
      max: 4,
      by: 0.08
    },
    voice: {
      max: 3,
      by: 0.55
    },
    breath: {
      max: 3,
      by: 0.24
    },
    gates: {
      max: 3,
      by: 0.16
    },
    bell: {
      max: 3,
      by: 0.5
    },
    calm: {
      max: 3,
      by: 0.12
    },
    fear: {
      max: 3,
      by: 0.35
    },
    lamp: {
      max: 3,
      by: 0.12
    },
    heart: {
      max: 9
    }
  };
  var RUN = {
    hearts: 3,
    maxHearts: 5,
    safe: 1.2,
    reason: "stolen",
    combo: {
      step: 5,
      time: 6
    },
    wave: 150,
    intro: 1.1,
    clear: 1.5,
    pay: {
      ko: 0.75,
      xp: 1.5
    },
    stats: {
      wolves: 0,
      locks: 0
    },
    cards: CARDS,
    cardAfter
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/meta/progression.js
  var pad = (n) => String(n).padStart(2, "0");
  var dayKey = (d = /* @__PURE__ */ new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/render/palette.js
  var INK = "#3a2438";
  var WORLD = {
    meadow: {
      cloth: [
        "#9bd85f",
        "#86c94e",
        "#b0e274"
      ],
      seam: "#dff7b0",
      dots: [
        "#fff",
        "#ffd23f"
      ],
      fence: [
        "#c98a52",
        "#8f5a34"
      ],
      out: "rgba(38,92,44,0.32)"
    },
    heather: {
      cloth: [
        "#c39ad8",
        "#ab7fc8",
        "#a6c873"
      ],
      seam: "#f0dcfa",
      dots: [
        "#ff8ac0",
        "#fff0a0"
      ],
      fence: [
        "#a5798a",
        "#6e4a60"
      ],
      out: "rgba(72,34,100,0.32)"
    },
    autumn: {
      cloth: [
        "#efb654",
        "#e39c42",
        "#d3c152"
      ],
      seam: "#fff0c0",
      dots: [
        "#d8542e",
        "#fff3c8"
      ],
      fence: [
        "#9c5a3a",
        "#66351f"
      ],
      out: "rgba(120,48,20,0.32)"
    },
    snow: {
      cloth: [
        "#dcecf8",
        "#c6def0",
        "#eaf6fd"
      ],
      seam: "#8fb8d8",
      dots: [
        "#7ab8e8",
        "#fff"
      ],
      fence: [
        "#8c7a9c",
        "#5a4a6e"
      ],
      out: "rgba(60,100,150,0.32)"
    },
    moon: {
      cloth: [
        "#5a6cb4",
        "#4c5ca2",
        "#6a7cc6"
      ],
      seam: "#aab8f0",
      dots: [
        "#ffe58a",
        "#c8d4ff"
      ],
      fence: [
        "#c0a0d8",
        "#6c5490"
      ],
      out: "rgba(16,14,60,0.42)"
    }
  };
  var KEYS = [
    [
      "#ffd9d2",
      "#ef4a4f"
    ],
    [
      "#cfe8ff",
      "#2f7fe0"
    ],
    [
      "#fff0ad",
      "#e89a00"
    ],
    [
      "#ead6ff",
      "#8a45d8"
    ]
  ];
  var COAT = {
    classic: [
      "#30344a",
      "#ffffff"
    ],
    red: [
      "#c9572e",
      "#fff3e2"
    ],
    choco: [
      "#6e4432",
      "#ffe9cf"
    ],
    blue: [
      "#6f8cb8",
      "#eaf2fc"
    ],
    honey: [
      "#efab42",
      "#fff8dc"
    ],
    dots: [
      "#ffffff",
      "#ffffff"
    ],
    snow: [
      "#e6f3ff",
      "#ffffff"
    ],
    mint: [
      "#5fd0ae",
      "#eafff6"
    ],
    gold: [
      "#ffcb2e",
      "#fffbe0"
    ]
  };
  var SCARF = {
    red: [
      "#ef4a4f"
    ],
    green: [
      "#3fae5a"
    ],
    check: [
      "#ffd23f",
      "#ef4a4f",
      "#ffd23f",
      "#ef4a4f"
    ],
    night: [
      "#3a4aa8",
      "#6a7ae0"
    ],
    fire: [
      "#ff3d2e",
      "#ff8a2a",
      "#ffd23f"
    ],
    star: [
      "#8a45d8",
      "#ffe14a",
      "#8a45d8"
    ],
    gold: [
      "#ffd23f",
      "#fff3b0",
      "#ffb52a"
    ]
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/render/draw-kit.js
  var LW = 0.055;
  var T = Math.PI * 2;
  var clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function ell(c, x, y, rx, ry = rx, rot = 0) {
    c.beginPath();
    c.ellipse(x, y, Math.max(1e-3, rx), Math.max(1e-3, ry), rot, 0, T);
  }
  function rr(c, x, y, w, h, r = 0.08) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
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
  function curve(c, d) {
    c.beginPath();
    c.moveTo(d[0], d[1]);
    for (let i = 2; i < d.length; i += 4) c.quadraticCurveTo(d[i], d[i + 1], d[i + 2], d[i + 3]);
  }
  function tube(c, d, w, fill, edge = INK) {
    curve(c, d);
    paint(c, null, edge, w + LW * 2);
    curve(c, d);
    paint(c, null, fill, w);
  }
  function star(c, x, y, r, n = 5, k = 0.45, rot = -Math.PI / 2) {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * Math.PI / n, q = i % 2 ? r * k : r;
      c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    c.closePath();
  }
  function shadow(c, r, a = 0.28, y = r * 0.62) {
    c.fillStyle = `rgba(0,0,0,${a})`;
    ell(c, 0, y, r * 1.05, r * 0.45);
    c.fill();
  }
  function grad(c, y0, y1, a, b) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  }
  function eyes(c, x, y, gap, r, f = 0, mood = "", t2 = 0, n = 2) {
    const lx = Math.cos(f) * r * 0.42, ly = Math.sin(f) * r * 0.42, blink = (t2 * 0.7 + x) % 3.4 < 0.1;
    for (const s2 of n === 1 ? [
      0
    ] : [
      -1,
      1
    ]) {
      const ex = x + s2 * gap;
      if (mood === "dizzy") {
        for (const q of [
          -1,
          1
        ]) {
          c.beginPath();
          c.moveTo(ex - r * 0.7, y - q * r * 0.7);
          c.lineTo(ex + r * 0.7, y + q * r * 0.7);
          paint(c, null, INK, LW * 1.3);
        }
        continue;
      }
      if (mood === "happy" || blink) {
        c.beginPath();
        c.arc(ex, y + r * 0.2, r * 0.75, Math.PI * 1.1, Math.PI * 1.9);
        paint(c, null, INK, LW);
        continue;
      }
      ell(c, ex, y, r, r * (mood === "scared" ? 1.2 : 1.05));
      paint(c, "#fff", INK, LW * 0.8);
      const p = mood === "scared" ? 0.35 : 0.54;
      ell(c, ex + lx, y + ly, r * p);
      c.fillStyle = INK;
      c.fill();
      ell(c, ex + lx - r * 0.18, y + ly - r * 0.2, r * 0.17);
      c.fillStyle = "#fff";
      c.fill();
      if (mood === "angry") {
        c.beginPath();
        c.moveTo(ex - (s2 || 1) * r * 1.05, y - r * 0.55 - (s2 ? 0 : r * 0.6));
        c.lineTo(ex + (s2 || 1) * r * 1.05, y - r * 1.35 + (s2 ? 0 : r * 0.6));
        paint(c, null, INK, LW * 1.5);
      }
    }
  }
  function hat(c, kind, t2 = 0) {
    const dome = (col, r = 0.31) => {
      c.beginPath();
      c.arc(0, 0.04, r, Math.PI, 0);
      c.closePath();
      paint(c, col);
    };
    switch (kind) {
      case "cap":
        dome("#2fb866");
        ell(c, 0.26, 0.04, 0.27, 0.08);
        paint(c, "#1d8a49");
        break;
      case "beanie":
        dome("#ff5a5a");
        rr(c, -0.36, -0.02, 0.72, 0.14, 0.06);
        paint(c, "#fff");
        ell(c, 0, -0.32, 0.1);
        paint(c, "#fff");
        break;
      case "helmet":
        dome("#ffc21a", 0.33);
        rr(c, -0.42, 0, 0.84, 0.09, 0.04);
        paint(c, "#ffc21a");
        c.beginPath();
        c.moveTo(0, -0.28);
        c.lineTo(0, -0.02);
        paint(c, null, "#d98f10", 0.08);
        break;
      case "party":
        poly(c, [
          [
            -0.24,
            0.02
          ],
          [
            0.24,
            0.02
          ],
          [
            0.05,
            -0.48
          ]
        ]);
        paint(c, "#c07aff");
        for (const [x, y] of [
          [
            -0.07,
            -0.07
          ],
          [
            0.1,
            -0.13
          ],
          [
            0.02,
            -0.29
          ]
        ]) {
          ell(c, x, y, 0.045);
          paint(c, "#ffd23f", null);
        }
        ell(c, 0.05, -0.48, 0.09);
        paint(c, "#ffd23f");
        break;
      case "straw":
        ell(c, 0, 0.03, 0.52, 0.12);
        paint(c, "#f2cf73");
        c.beginPath();
        c.arc(0, 0.01, 0.27, Math.PI, 0);
        c.closePath();
        paint(c, "#f7dc8f");
        c.beginPath();
        c.moveTo(-0.27, -0.03);
        c.lineTo(0.27, -0.03);
        paint(c, null, "#ff5a6a", 0.08);
        break;
      case "band":
        rr(c, -0.35, 0.02, 0.7, 0.13, 0.04);
        paint(c, "#ff3d4f");
        for (const k of [
          0,
          1
        ]) {
          const w = Math.sin(t2 * 9 + k) * 0.06;
          tube(c, [
            -0.33,
            0.08,
            -0.52,
            w,
            -0.68,
            0.04 + k * 0.16 + w
          ], 0.06, "#ff3d4f");
        }
        break;
      case "phones":
        c.beginPath();
        c.arc(0, 0.16, 0.37, Math.PI * 1.05, Math.PI * 1.95);
        paint(c, null, INK, 0.13);
        c.beginPath();
        c.arc(0, 0.16, 0.37, Math.PI * 1.05, Math.PI * 1.95);
        paint(c, null, "#46e0ff", 0.07);
        for (const s2 of [
          -1,
          1
        ]) {
          rr(c, s2 * 0.37 - 0.08, 0.08, 0.16, 0.25, 0.07);
          paint(c, "#ff4fa0");
        }
        break;
      case "pirate":
        c.beginPath();
        c.moveTo(-0.46, 0.06);
        c.quadraticCurveTo(-0.38, -0.2, -0.2, -0.17);
        c.quadraticCurveTo(0, -0.52, 0.2, -0.17);
        c.quadraticCurveTo(0.38, -0.2, 0.46, 0.06);
        c.quadraticCurveTo(0, -0.08, -0.46, 0.06);
        c.closePath();
        paint(c, "#2b2540");
        ell(c, 0, -0.16, 0.075, 0.07);
        paint(c, "#fff", null);
        break;
      case "propeller":
        dome("#ffd23f", 0.3);
        c.beginPath();
        c.arc(0, 0.04, 0.3, Math.PI * 1.35, Math.PI * 1.65);
        c.lineTo(0, 0.04);
        c.closePath();
        paint(c, "#ff5a5a");
        c.beginPath();
        c.moveTo(0, -0.25);
        c.lineTo(0, -0.38);
        paint(c, null, INK, 0.05);
        ell(c, 0, -0.4, 0.3 * Math.abs(Math.cos(t2 * 9)) + 0.04, 0.05);
        paint(c, "#4ab4ff");
        break;
      case "wizard":
        ell(c, 0, 0.04, 0.46, 0.1);
        paint(c, "#4a3ad0");
        c.beginPath();
        c.moveTo(-0.27, 0.02);
        c.quadraticCurveTo(-0.08, -0.25, 0.16, -0.62);
        c.quadraticCurveTo(0.16, -0.25, 0.27, 0.02);
        c.closePath();
        paint(c, "#5a4aef");
        star(c, 0.03, -0.16, 0.09);
        paint(c, "#ffd23f", null);
        break;
      case "crown":
        poly(c, [
          [
            -0.29,
            0.07
          ],
          [
            -0.34,
            -0.27
          ],
          [
            -0.15,
            -0.12
          ],
          [
            0,
            -0.37
          ],
          [
            0.15,
            -0.12
          ],
          [
            0.34,
            -0.27
          ],
          [
            0.29,
            0.07
          ]
        ]);
        paint(c, "#ffc93a");
        for (const x of [
          -0.16,
          0,
          0.16
        ]) {
          ell(c, x, -0.01, 0.045);
          paint(c, x ? "#4ab4ff" : "#ff4a4a", null);
        }
        break;
      default:
    }
  }
  function flag(c, cols, box, dir = "h") {
    const [x, y, w, h] = box, n = cols.length;
    c.save();
    c.clip();
    cols.forEach((k, i) => {
      c.fillStyle = k;
      if (dir === "h") c.fillRect(x, y + i * h / n, w, h / n + 0.01);
      else c.fillRect(x + i * w / n, y, w / n + 0.01, h);
    });
    c.restore();
  }
  var colsOf = (table, key) => NATIONS[key] ? NATIONS[key].slice(1) : table[key] || Object.values(table)[0];
  var dirOf = (key) => NATIONS[key] ? NATIONS[key][0] : "h";
  function parts(c, list) {
    for (const p of list) {
      if (p[0] === "e") {
        ell(c, p[1], p[2], p[3], p[4], p[6] || 0);
        paint(c, p[5]);
      } else if (p[0] === "r") {
        rr(c, p[1], p[2], p[3], p[4], p[5]);
        paint(c, p[6]);
      } else if (p[0] === "p") {
        poly(c, p[1]);
        paint(c, p[2]);
      } else if (p[0] === "l") tube(c, p[1], p[2], p[3]);
      else if (p[0] === "k") {
        curve(c, p[1]);
        paint(c, null, p[3] || INK, p[2] || LW);
      } else if (p[0] === "s") {
        star(c, p[1], p[2], p[3], p[4], p[5]);
        paint(c, p[6]);
      } else if (p[0] === "d") {
        ell(c, p[1], p[2], p[3], p[4] || p[3]);
        c.fillStyle = p[5] || INK;
        c.fill();
      } else if (p[0] === "h") {
        ell(c, p[1], p[2], p[3], p[3] * 0.6, -0.6);
        c.fillStyle = "rgba(255,255,255,0.75)";
        c.fill();
      }
    }
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/render/figures.js
  function sign(c, key, r, col = "#fff") {
    if (key === 0) {
      ell(c, 0, 0, r * 0.78);
      paint(c, null, col, r * 0.42);
      return;
    }
    if (key === 1) poly(c, [
      [
        0,
        -r
      ],
      [
        r * 0.95,
        r * 0.75
      ],
      [
        -r * 0.95,
        r * 0.75
      ]
    ]);
    else if (key === 2) rr(c, -r * 0.8, -r * 0.8, r * 1.6, r * 1.6, r * 0.2);
    else star(c, 0, 0, r * 1.15, 5, 0.5);
    c.fillStyle = col;
    c.fill();
  }
  var legs = (c, xs, y, l, w, col, t2, k) => {
    xs.forEach((x, i) => {
      const s2 = Math.sin(t2 * 15 + i % 2 * Math.PI) * 0.12 * k;
      tube(c, [
        x,
        y,
        x + s2 * 0.4,
        y + l * 0.5,
        x + s2,
        y + l - Math.max(0, s2) * 0.5
      ], w, col);
    });
  };
  function drawDog(c, { look = {}, f = 0, t: t2 = 0, run = 0, mood = "", bark = 0 }) {
    const [a, b] = COAT[look.coat] || COAT.classic, light = look.coat === "snow" || look.coat === "dots", dark = look.coat === "dots" ? "#30344a" : a, k = Math.cos(f) < -0.02 ? -1 : 1, bob = Math.abs(Math.sin(t2 * 15)) * 0.05 * run + Math.sin(t2 * 3) * 0.01 * (1 - run);
    c.save();
    c.scale(k, 1);
    c.translate(0, -bob);
    const wag = Math.sin(t2 * (mood === "happy" ? 18 : 9)) * 0.1;
    tube(c, [
      -0.4,
      -0.02,
      -0.62,
      -0.1 + wag,
      -0.66,
      -0.36 + wag
    ], 0.15, a);
    ell(c, -0.66, -0.38 + wag, 0.075);
    c.fillStyle = b;
    c.fill();
    legs(c, [
      -0.28,
      -0.14,
      0.16,
      0.3
    ], 0.14, 0.26, 0.11, light ? "#fff" : b, t2, run);
    ell(c, 0, 0.02, 0.46, 0.27);
    paint(c, grad(c, -0.2, 0.3, a, light ? "#d8e6f2" : a));
    c.save();
    ell(c, 0, 0.02, 0.44, 0.25);
    c.clip();
    ell(c, 0.32, 0.12, 0.24, 0.26);
    c.fillStyle = b;
    c.fill();
    ell(c, -0.05, 0.28, 0.4, 0.13);
    c.fill();
    if (look.coat === "dots") for (const [x, y, r] of [
      [
        -0.25,
        -0.08,
        0.07
      ],
      [
        -0.05,
        0.05,
        0.06
      ],
      [
        0.1,
        -0.12,
        0.07
      ],
      [
        -0.34,
        0.1,
        0.05
      ]
    ]) {
      ell(c, x, y, r);
      c.fillStyle = dark;
      c.fill();
    }
    c.restore();
    c.save();
    c.translate(0.3, -0.06);
    c.rotate(-0.25);
    poly(c, [
      [
        -0.2,
        0.02
      ],
      [
        0.2,
        0.02
      ],
      [
        -0.02,
        0.32
      ]
    ]);
    flag(c, colsOf(SCARF, look.scarf), [
      -0.24,
      -0.06,
      0.5,
      0.4
    ], dirOf(look.scarf));
    poly(c, [
      [
        -0.2,
        0.02
      ],
      [
        0.2,
        0.02
      ],
      [
        -0.02,
        0.32
      ]
    ]);
    paint(c, null);
    rr(c, -0.24, -0.07, 0.48, 0.13, 0.06);
    flag(c, colsOf(SCARF, look.scarf), [
      -0.24,
      -0.07,
      0.48,
      0.13
    ], dirOf(look.scarf));
    rr(c, -0.24, -0.07, 0.48, 0.13, 0.06);
    paint(c, null);
    c.restore();
    c.save();
    c.translate(0.34, -0.3 + Math.sin(f) * 0.03);
    c.rotate(-bark * 0.25);
    poly(c, [
      [
        -0.24,
        -0.12
      ],
      [
        -0.2,
        -0.42
      ],
      [
        -0.02,
        -0.22
      ]
    ]);
    paint(c, dark);
    poly(c, [
      [
        0.05,
        -0.23
      ],
      [
        0.2,
        -0.4
      ],
      [
        0.24,
        -0.08
      ]
    ]);
    paint(c, dark);
    if (bark > 0.05) {
      ell(c, 0.2, 0.2, 0.14, 0.1 + bark * 0.06);
      paint(c, "#b8283e");
      ell(c, 0.2, 0.25, 0.07, 0.05);
      c.fillStyle = "#ff8a9a";
      c.fill();
    }
    ell(c, 0, 0, 0.28, 0.26);
    paint(c, a);
    c.save();
    ell(c, 0, 0, 0.26, 0.24);
    c.clip();
    ell(c, 0.08, 0.02, 0.09, 0.4);
    c.fillStyle = b;
    c.fill();
    if (look.coat === "dots") {
      ell(c, -0.14, -0.05, 0.12);
      c.fillStyle = dark;
      c.fill();
    }
    c.restore();
    ell(c, 0.15, 0.1, 0.19, 0.13);
    paint(c, b);
    ell(c, 0.27, 0.05, 0.07, 0.055);
    c.fillStyle = INK;
    c.fill();
    if (bark <= 0.05) {
      curve(c, [
        0.24,
        0.13,
        0.2,
        0.2,
        0.11,
        0.16
      ]);
      paint(c, null, INK, 0.035);
      if (mood === "happy") {
        ell(c, 0.18, 0.21, 0.05, 0.075);
        paint(c, "#ff7a8e", INK, 0.03);
      }
    }
    c.scale(k, 1);
    eyes(c, k * 0.05, -0.05, 0.12, 0.08, f, mood === "happy" ? "" : mood, t2);
    c.scale(k, 1);
    if (look.hat && look.hat !== "none") {
      c.translate(-0.01, -0.2);
      c.scale(0.78, 0.78);
      hat(c, look.hat, t2);
    }
    c.restore();
    c.restore();
  }
  function drawSheep(c, { kind = "sheep", key = 0, t: t2 = 0, face = 1, run = 0, mood = "", f = 0, mode = "" }) {
    const lamb = kind === "lamb", dark = kind === "black", gold = kind === "gold", K2 = KEYS[key] || KEYS[0], wool = dark ? "#4c4460" : gold ? "#ffd84a" : K2[0], skin = dark ? "#2e2840" : gold ? "#c98a1e" : "#6b4f5e", sleep = mode === "sleep";
    c.save();
    if (lamb) c.scale(0.8, 0.8);
    c.scale(face, 1);
    const bob = Math.abs(Math.sin(t2 * 13)) * 0.07 * run;
    if (mode === "aim") c.translate(Math.sin(t2 * 50) * 0.03, 0);
    if (!sleep) legs(c, [
      -0.2,
      -0.08,
      0.1,
      0.22
    ], 0.18, 0.22, 0.08, skin, t2, run);
    else c.translate(0, 0.12);
    c.translate(0, -bob);
    const puff = [
      [
        -0.3,
        0.02,
        0.19
      ],
      [
        -0.18,
        -0.2,
        0.19
      ],
      [
        0.06,
        -0.25,
        0.2
      ],
      [
        0.26,
        -0.12,
        0.18
      ],
      [
        0.27,
        0.1,
        0.17
      ],
      [
        0.06,
        0.19,
        0.19
      ],
      [
        -0.18,
        0.18,
        0.18
      ]
    ];
    c.beginPath();
    for (const [x, y, r] of puff) {
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, T);
    }
    paint(c, null, INK, 0.13);
    for (const [x, y, r] of puff) {
      ell(c, x, y, r);
      c.fillStyle = wool;
      c.fill();
    }
    ell(c, 0, 0, 0.32, 0.25);
    c.fill();
    ell(c, -0.22, -0.2, 0.07, 0.045, -0.5);
    c.fillStyle = "rgba(255,255,255,0.75)";
    c.fill();
    if (gold) {
      star(c, -0.08, 0, 0.17, 5, 0.5);
      paint(c, "#fff6c0", INK, 0.04);
    } else {
      ell(c, -0.08, -0.02, 0.205);
      paint(c, K2[1], INK, 0.045);
      c.save();
      c.translate(-0.08, -0.02);
      c.scale(face, 1);
      sign(c, key, 0.105);
      c.restore();
    }
    c.save();
    c.translate(0.34, -0.1 + (sleep ? 0.14 : 0));
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.17, 0, 0.09, 0.05, s2 * 0.5);
      paint(c, skin, INK, 0.045);
    }
    ell(c, 0, 0.04, 0.15, 0.18);
    paint(c, dark ? "#2e2840" : gold ? "#fff0b8" : "#ffe6d6");
    ell(c, 0, -0.12, 0.13, 0.085);
    paint(c, wool, INK, 0.045);
    if (kind === "ram") for (const s2 of [
      -1,
      1
    ]) {
      curve(c, [
        s2 * 0.09,
        -0.12,
        s2 * 0.34,
        -0.3,
        s2 * 0.32,
        -0.02,
        s2 * 0.28,
        0.14,
        s2 * 0.18,
        0.05
      ]);
      paint(c, null, INK, 0.16);
      curve(c, [
        s2 * 0.09,
        -0.12,
        s2 * 0.34,
        -0.3,
        s2 * 0.32,
        -0.02,
        s2 * 0.28,
        0.14,
        s2 * 0.18,
        0.05
      ]);
      paint(c, null, "#f0cf8a", 0.09);
    }
    if (sleep) for (const s2 of [
      -1,
      1
    ]) {
      c.beginPath();
      c.arc(s2 * 0.065, 0.02, 0.045, 0.1, Math.PI - 0.1);
      paint(c, null, INK, 0.035);
    }
    else {
      c.scale(face, 1);
      eyes(c, 0, 0.01, 0.065, 0.058, f, kind === "ram" && !mood ? "angry" : mood, t2);
      c.scale(face, 1);
    }
    ell(c, 0, 0.13, 0.035, 0.025);
    c.fillStyle = dark ? "#ffb0c0" : "#c86a7a";
    c.fill();
    c.restore();
    if (sleep) {
      c.scale(face, 1);
      for (let i = 0; i < 2; i++) {
        const u = (t2 * 0.5 + i * 0.5) % 1, z = 0.09 + u * 0.06, x = 0.3 * face + u * 0.2, y = -0.3 - u * 0.4;
        c.globalAlpha = 1 - u;
        poly(c, [
          [
            x - z,
            y - z
          ],
          [
            x + z,
            y - z
          ],
          [
            x - z,
            y + z
          ],
          [
            x + z,
            y + z
          ]
        ], false);
        paint(c, null, INK, 0.09);
        poly(c, [
          [
            x - z,
            y - z
          ],
          [
            x + z,
            y - z
          ],
          [
            x - z,
            y + z
          ],
          [
            x + z,
            y + z
          ]
        ], false);
        paint(c, null, "#fff", 0.045);
      }
      c.globalAlpha = 1;
    }
    c.restore();
  }
  function wolfish(c, { t: t2, face, run, mood, coats, open = 0, mane = 0 }) {
    const [a, b, d] = coats;
    c.save();
    c.scale(face, 1);
    const bob = Math.abs(Math.sin(t2 * 13)) * 0.05 * run;
    tube(c, [
      -0.36,
      0,
      -0.62,
      0.02,
      -0.7,
      -0.22 + Math.sin(t2 * 6) * 0.05
    ], 0.2, a);
    legs(c, [
      -0.28,
      -0.14,
      0.14,
      0.28
    ], 0.14, 0.26, 0.11, d, t2, run);
    c.translate(0, -bob);
    ell(c, 0, 0.02, 0.46, 0.27);
    paint(c, grad(c, -0.2, 0.3, a, d));
    if (mane) for (let i = 0; i < 5; i++) {
      const x = -0.3 + i * 0.13;
      poly(c, [
        [
          x - 0.09,
          -0.18
        ],
        [
          x + 0.09,
          -0.2
        ],
        [
          x - 0.02,
          -0.4 - i % 2 * 0.06
        ]
      ]);
      paint(c, d);
    }
    c.translate(0.34, -0.22);
    for (const s2 of [
      -1,
      1
    ]) {
      poly(c, [
        [
          s2 * 0.06,
          -0.18
        ],
        [
          s2 * 0.2,
          -0.46
        ],
        [
          s2 * 0.26,
          -0.08
        ]
      ]);
      paint(c, a);
    }
    if (open > 0.05) {
      poly(c, [
        [
          0.02,
          0.1
        ],
        [
          0.46,
          0.12 + open * 0.05
        ],
        [
          0.36,
          0.2 + open * 0.16
        ],
        [
          0.06,
          0.24
        ]
      ]);
      paint(c, "#b8283e");
    }
    ell(c, 0, 0, 0.27, 0.25);
    paint(c, a);
    ell(c, -0.1, 0.1, 0.13, 0.12);
    c.fillStyle = b;
    c.fill();
    poly(c, [
      [
        0.02,
        -0.04
      ],
      [
        0.42,
        0.05
      ],
      [
        0.44,
        0.13
      ],
      [
        0.04,
        0.2
      ]
    ]);
    paint(c, b);
    ell(c, 0.43, 0.07, 0.07, 0.06);
    c.fillStyle = INK;
    c.fill();
    for (const x of [
      0.14,
      0.27
    ]) {
      poly(c, [
        [
          x - 0.035,
          0.16
        ],
        [
          x + 0.04,
          0.15
        ],
        [
          x + 0.01,
          0.25
        ]
      ]);
      paint(c, "#fff", INK, 0.03);
    }
    c.scale(face, 1);
    eyes(c, face * 0.02, -0.07, 0.12, 0.085, face > 0 ? 0.2 : Math.PI - 0.2, mood || "angry", t2);
    c.restore();
  }
  var DRAW = {
    sheep: (c, o) => drawSheep(c, {
      ...o,
      kind: "sheep"
    }),
    lamb: (c, o) => drawSheep(c, {
      ...o,
      kind: "lamb"
    }),
    black: (c, o) => drawSheep(c, {
      ...o,
      kind: "black"
    }),
    sleepy: (c, o) => drawSheep(c, {
      ...o,
      kind: "sleepy"
    }),
    ram: (c, o) => drawSheep(c, {
      ...o,
      kind: "ram"
    }),
    gold: (c, o) => drawSheep(c, {
      ...o,
      kind: "gold"
    }),
    wolf: (c, { t: t2 = 0, face = 1, run = 0, mood = "", open = 0 }) => wolfish(c, {
      t: t2,
      face,
      run,
      mood,
      open,
      coats: [
        "#8a93ae",
        "#dfe5f2",
        "#646d8c"
      ]
    }),
    // boss: the giant wolf with a moon on its forehead
    fenris(c, { t: t2 = 0, face = 1, mode = "", mood = "", hurt = 0 }) {
      const dz = mode === "stun";
      c.save();
      c.scale(2.05, 2.05);
      if (mode === "aim") c.translate(Math.sin(t2 * 45) * 0.025, 0.05);
      if (dz) c.rotate(0.06 * Math.sin(t2 * 3));
      wolfish(c, {
        t: t2 * 0.7,
        face,
        run: mode === "prowl" ? 0.7 : mode === "dash" ? 1 : 0,
        mood: dz ? "dizzy" : mood || "angry",
        open: mode === "dash" ? 1 : mode === "aim" ? 0.6 : 0,
        mane: 1,
        coats: [
          hurt > 0.6 ? "#6a4a78" : "#4a4a7c",
          "#b8b8e8",
          "#33335e"
        ]
      });
      c.save();
      c.translate(face * 0.34, -0.47);
      ell(c, 0, 0, 0.085);
      paint(c, "#ffe58a", INK, 0.035);
      ell(c, 0.035, -0.015, 0.065);
      c.fillStyle = "#4a4a7c";
      c.fill();
      c.restore();
      if (dz) for (let i = 0; i < 3; i++) {
        const a = t2 * 4 + i * T / 3;
        star(c, face * 0.34 + Math.cos(a) * 0.36, -0.62 + Math.sin(a) * 0.11, 0.08);
        paint(c, "#ffe14a", INK, 0.035);
      }
      c.restore();
    }
  };
  function drawHeart(c, r = 0.32) {
    c.beginPath();
    c.moveTo(0, r * 0.95);
    c.bezierCurveTo(-r * 1.7, -r * 0.1, -r * 0.8, -r * 1.25, 0, -r * 0.45);
    c.bezierCurveTo(r * 0.8, -r * 1.25, r * 1.7, -r * 0.1, 0, r * 0.95);
    c.closePath();
    paint(c, "#ef4a5f");
  }
  var W = "#ffffff";
  var G = "#ffd23f";
  var R = "#ef4a4f";
  var B = "#5ab4ff";
  var S2 = "#b8c0d0";
  var N = "#4fae5a";
  var O = "#ff9a3a";
  var V = "#a87aff";
  var D = "#8a5636";
  var FINDS = {
    bell: [
      [
        "e",
        0,
        0.36,
        0.08,
        0.08,
        S2
      ],
      [
        "p",
        [
          [
            -0.14,
            -0.3
          ],
          [
            0.14,
            -0.3
          ],
          [
            0.3,
            0.3
          ],
          [
            -0.3,
            0.3
          ]
        ],
        G
      ],
      [
        "r",
        -0.34,
        0.24,
        0.68,
        0.1,
        0.04,
        O
      ],
      [
        "k",
        [
          -0.1,
          -0.32,
          0,
          -0.52,
          0.1,
          -0.32
        ],
        0.06
      ],
      [
        "h",
        -0.1,
        -0.08,
        0.06
      ]
    ],
    daisy: [
      [
        "l",
        [
          0,
          0.45,
          0.04,
          0.2,
          0,
          0
        ],
        0.06,
        N
      ],
      [
        "e",
        0,
        -0.32,
        0.09,
        0.15,
        W
      ],
      [
        "e",
        0,
        0.06,
        0.09,
        0.15,
        W
      ],
      [
        "e",
        -0.2,
        -0.13,
        0.15,
        0.09,
        W
      ],
      [
        "e",
        0.2,
        -0.13,
        0.15,
        0.09,
        W
      ],
      [
        "e",
        0,
        -0.13,
        0.12,
        0.12,
        G
      ]
    ],
    horseshoe: [
      [
        "l",
        [
          -0.22,
          0.34,
          -0.42,
          -0.36,
          0,
          -0.34,
          0.42,
          -0.36,
          0.22,
          0.34
        ],
        0.15,
        S2
      ],
      [
        "d",
        -0.24,
        0.12,
        0.03
      ],
      [
        "d",
        0.24,
        0.12,
        0.03
      ],
      [
        "d",
        -0.17,
        -0.2,
        0.03
      ],
      [
        "d",
        0.17,
        -0.2,
        0.03
      ]
    ],
    goldwool: [
      [
        "e",
        0,
        0,
        0.36,
        0.34,
        G
      ],
      [
        "k",
        [
          -0.3,
          -0.1,
          0,
          -0.3,
          0.3,
          0.02
        ],
        0.045,
        O
      ],
      [
        "k",
        [
          -0.34,
          0.06,
          0,
          -0.14,
          0.26,
          0.2
        ],
        0.045,
        O
      ],
      [
        "k",
        [
          -0.22,
          -0.24,
          0.1,
          0,
          0.02,
          0.32
        ],
        0.045,
        O
      ],
      [
        "l",
        [
          0.24,
          0.24,
          0.46,
          0.3,
          0.4,
          0.44
        ],
        0.05,
        G
      ]
    ],
    thistle: [
      [
        "l",
        [
          0,
          0.46,
          0.03,
          0.2,
          0,
          0
        ],
        0.07,
        N
      ],
      [
        "e",
        0,
        -0.02,
        0.2,
        0.18,
        N
      ],
      [
        "p",
        [
          [
            -0.18,
            -0.12
          ],
          [
            -0.28,
            -0.4
          ],
          [
            -0.1,
            -0.28
          ],
          [
            0,
            -0.48
          ],
          [
            0.1,
            -0.28
          ],
          [
            0.28,
            -0.4
          ],
          [
            0.18,
            -0.12
          ]
        ],
        V
      ]
    ],
    honeypot: [
      [
        "r",
        -0.3,
        -0.18,
        0.6,
        0.58,
        0.18,
        O
      ],
      [
        "r",
        -0.34,
        -0.3,
        0.68,
        0.16,
        0.06,
        D
      ],
      [
        "p",
        [
          [
            -0.24,
            -0.15
          ],
          [
            0.22,
            -0.15
          ],
          [
            0.16,
            0.06
          ],
          [
            0.06,
            -0.02
          ],
          [
            -0.04,
            0.16
          ],
          [
            -0.14,
            0
          ]
        ],
        G
      ]
    ],
    flute: [
      [
        "l",
        [
          -0.36,
          0.3,
          0,
          0,
          0.36,
          -0.3
        ],
        0.16,
        D
      ],
      [
        "d",
        -0.12,
        0.1,
        0.035,
        0.035,
        "#fff0d0"
      ],
      [
        "d",
        0.02,
        -0.01,
        0.035,
        0.035,
        "#fff0d0"
      ],
      [
        "d",
        0.16,
        -0.13,
        0.035,
        0.035,
        "#fff0d0"
      ],
      [
        "l",
        [
          0.28,
          -0.24,
          0.32,
          -0.26,
          0.36,
          -0.3
        ],
        0.18,
        G
      ]
    ],
    brooch: [
      [
        "e",
        0,
        0,
        0.36,
        0.3,
        G
      ],
      [
        "e",
        0,
        0,
        0.24,
        0.19,
        V
      ],
      [
        "h",
        -0.08,
        -0.07,
        0.07
      ],
      [
        "e",
        -0.36,
        0,
        0.06,
        0.06,
        W
      ],
      [
        "e",
        0.36,
        0,
        0.06,
        0.06,
        W
      ],
      [
        "e",
        0,
        -0.3,
        0.06,
        0.06,
        W
      ],
      [
        "e",
        0,
        0.3,
        0.06,
        0.06,
        W
      ]
    ],
    chestnut: [
      [
        "p",
        [
          [
            -0.4,
            0.02
          ],
          [
            -0.3,
            -0.2
          ],
          [
            -0.16,
            -0.36
          ],
          [
            0,
            -0.28
          ],
          [
            0.16,
            -0.36
          ],
          [
            0.3,
            -0.2
          ],
          [
            0.4,
            0.02
          ]
        ],
        N
      ],
      [
        "e",
        0,
        0.08,
        0.32,
        0.29,
        "#9c4f26"
      ],
      [
        "e",
        0,
        0.28,
        0.17,
        0.09,
        "#f0d0a0"
      ],
      [
        "h",
        -0.12,
        -0.04,
        0.07
      ]
    ],
    leaf: [
      [
        "p",
        [
          [
            0,
            -0.46
          ],
          [
            0.13,
            -0.2
          ],
          [
            0.38,
            -0.24
          ],
          [
            0.28,
            0.04
          ],
          [
            0.36,
            0.2
          ],
          [
            0.08,
            0.2
          ],
          [
            0,
            0.3
          ],
          [
            -0.08,
            0.2
          ],
          [
            -0.36,
            0.2
          ],
          [
            -0.28,
            0.04
          ],
          [
            -0.38,
            -0.24
          ],
          [
            -0.13,
            -0.2
          ]
        ],
        O
      ],
      [
        "k",
        [
          0,
          -0.3,
          0,
          0,
          0,
          0.46
        ],
        0.045
      ]
    ],
    scarecrow: [
      [
        "l",
        [
          -0.4,
          0.06,
          0,
          0.02,
          0.4,
          0.06
        ],
        0.09,
        D
      ],
      [
        "p",
        [
          [
            -0.18,
            0
          ],
          [
            0.18,
            0
          ],
          [
            0.24,
            0.44
          ],
          [
            -0.24,
            0.44
          ]
        ],
        B
      ],
      [
        "e",
        0,
        -0.14,
        0.18,
        0.18,
        "#f5d9a0"
      ],
      [
        "d",
        -0.07,
        -0.16,
        0.03
      ],
      [
        "d",
        0.07,
        -0.16,
        0.03
      ],
      [
        "r",
        -0.3,
        -0.32,
        0.6,
        0.08,
        0.03,
        G
      ],
      [
        "p",
        [
          [
            -0.17,
            -0.3
          ],
          [
            0,
            -0.54
          ],
          [
            0.17,
            -0.3
          ]
        ],
        G
      ]
    ],
    pocketwatch: [
      [
        "r",
        -0.06,
        -0.46,
        0.12,
        0.14,
        0.03,
        G
      ],
      [
        "e",
        0,
        0.04,
        0.34,
        0.34,
        G
      ],
      [
        "e",
        0,
        0.04,
        0.24,
        0.24,
        W
      ],
      [
        "k",
        [
          0,
          0.04,
          0,
          -0.04,
          0,
          -0.12
        ],
        0.05
      ],
      [
        "k",
        [
          0,
          0.04,
          0.05,
          0.06,
          0.12,
          0.1
        ],
        0.05
      ]
    ],
    snowman: [
      [
        "e",
        0,
        0.22,
        0.28,
        0.24,
        W
      ],
      [
        "e",
        0,
        -0.12,
        0.2,
        0.18,
        W
      ],
      [
        "r",
        -0.2,
        -0.34,
        0.4,
        0.07,
        0.02,
        INK
      ],
      [
        "r",
        -0.13,
        -0.52,
        0.26,
        0.2,
        0.03,
        INK
      ],
      [
        "d",
        -0.07,
        -0.14,
        0.028
      ],
      [
        "d",
        0.07,
        -0.14,
        0.028
      ],
      [
        "p",
        [
          [
            0,
            -0.1
          ],
          [
            0.2,
            -0.05
          ],
          [
            0,
            -0.04
          ]
        ],
        O
      ]
    ],
    skate: [
      [
        "p",
        [
          [
            -0.26,
            -0.4
          ],
          [
            0.02,
            -0.4
          ],
          [
            0.06,
            -0.06
          ],
          [
            0.34,
            0.02
          ],
          [
            0.34,
            0.2
          ],
          [
            -0.26,
            0.2
          ]
        ],
        W
      ],
      [
        "k",
        [
          -0.34,
          0.38,
          0,
          0.42,
          0.42,
          0.34
        ],
        0.07,
        S2
      ],
      [
        "k",
        [
          -0.16,
          0.22,
          -0.16,
          0.3,
          -0.16,
          0.38
        ],
        0.05
      ],
      [
        "k",
        [
          0.2,
          0.22,
          0.2,
          0.3,
          0.2,
          0.38
        ],
        0.05
      ],
      [
        "k",
        [
          0,
          -0.24,
          -0.06,
          -0.22,
          -0.12,
          -0.24
        ],
        0.05,
        R
      ]
    ],
    cocoa: [
      [
        "l",
        [
          0.24,
          -0.06,
          0.52,
          -0.02,
          0.24,
          0.24
        ],
        0.07,
        R
      ],
      [
        "r",
        -0.3,
        -0.18,
        0.56,
        0.56,
        0.1,
        R
      ],
      [
        "e",
        -0.02,
        -0.18,
        0.28,
        0.1,
        D
      ],
      [
        "e",
        -0.1,
        -0.2,
        0.09,
        0.06,
        W
      ],
      [
        "e",
        0.08,
        -0.18,
        0.08,
        0.05,
        W
      ]
    ],
    icecrystal: [
      [
        "p",
        [
          [
            0,
            -0.48
          ],
          [
            0.2,
            -0.1
          ],
          [
            0.12,
            0.42
          ],
          [
            -0.14,
            0.42
          ],
          [
            -0.2,
            -0.1
          ]
        ],
        "#9fe4ff"
      ],
      [
        "p",
        [
          [
            0.2,
            0
          ],
          [
            0.4,
            -0.14
          ],
          [
            0.34,
            0.42
          ],
          [
            0.14,
            0.42
          ]
        ],
        "#5ab4ff"
      ],
      [
        "p",
        [
          [
            0,
            -0.48
          ],
          [
            0.02,
            0.4
          ],
          [
            -0.14,
            0.42
          ],
          [
            -0.2,
            -0.1
          ]
        ],
        "#d8f6ff"
      ]
    ],
    owl: [
      [
        "e",
        0,
        0.06,
        0.3,
        0.36,
        D
      ],
      [
        "p",
        [
          [
            -0.28,
            -0.12
          ],
          [
            -0.26,
            -0.44
          ],
          [
            -0.06,
            -0.26
          ]
        ],
        D
      ],
      [
        "p",
        [
          [
            0.28,
            -0.12
          ],
          [
            0.26,
            -0.44
          ],
          [
            0.06,
            -0.26
          ]
        ],
        D
      ],
      [
        "e",
        -0.12,
        -0.08,
        0.12,
        0.12,
        W
      ],
      [
        "e",
        0.12,
        -0.08,
        0.12,
        0.12,
        W
      ],
      [
        "d",
        -0.12,
        -0.08,
        0.05
      ],
      [
        "d",
        0.12,
        -0.08,
        0.05
      ],
      [
        "p",
        [
          [
            -0.05,
            0.02
          ],
          [
            0.05,
            0.02
          ],
          [
            0,
            0.12
          ]
        ],
        O
      ]
    ],
    candle: [
      [
        "r",
        -0.32,
        0.28,
        0.64,
        0.12,
        0.05,
        G
      ],
      [
        "r",
        -0.13,
        -0.12,
        0.26,
        0.42,
        0.04,
        W
      ],
      [
        "e",
        0,
        -0.3,
        0.09,
        0.15,
        O
      ],
      [
        "e",
        0,
        -0.27,
        0.04,
        0.08,
        "#fff0a0"
      ]
    ],
    starfall: [
      [
        "l",
        [
          -0.42,
          0.4,
          -0.2,
          0.2,
          0,
          -0.02
        ],
        0.08,
        B
      ],
      [
        "l",
        [
          -0.2,
          0.44,
          -0.04,
          0.28,
          0.08,
          0.1
        ],
        0.07,
        V
      ],
      [
        "s",
        0.12,
        -0.12,
        0.33,
        5,
        0.48,
        G
      ]
    ],
    moonstone: [
      [
        "e",
        0,
        0.02,
        0.36,
        0.34,
        "#c8d4ff"
      ],
      [
        "d",
        0.1,
        -0.08,
        0.09,
        0.07,
        "#a0b0ea"
      ],
      [
        "d",
        -0.12,
        0.12,
        0.07,
        0.06,
        "#a0b0ea"
      ],
      [
        "d",
        0.08,
        0.18,
        0.045,
        0.04,
        "#a0b0ea"
      ],
      [
        "h",
        -0.16,
        -0.14,
        0.08
      ]
    ]
  };
  var drawFind = (c, id) => parts(c, FINDS[id] || FINDS.bell);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/render/view.js
  function createView(canvas, layout, onSize = () => {
  }) {
    const c = canvas.getContext("2d");
    if (!c) throw new Error("no canvas");
    const size = {
      w: 0,
      h: 0,
      s: 40,
      dpr: 1,
      cx: 0,
      cy: 0,
      turned: false
    };
    const v = {
      c,
      size,
      quality: "high",
      look: {},
      noText: false,
      zoom: 1,
      last: 0,
      dt: 0
    };
    v.resize = () => {
      const r = canvas.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
      if (!w || !h) {
        size.w = 0;
        return;
      }
      const dpr = Math.min(v.quality === "high" ? 2 : v.quality === "medium" ? 1.5 : 1, window.devicePixelRatio || 1);
      Object.assign(size, {
        w,
        h,
        dpr
      });
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      v.frame();
    };
    v.frame = () => {
      layout(size, v.zoom);
      onSize();
    };
    v.toScreen = (x, y) => size.turned ? {
      x: size.cx + y * size.s,
      y: size.cy - x * size.s
    } : {
      x: size.cx + x * size.s,
      y: size.cy + y * size.s
    };
    v.toWorld = (sx, sy) => size.turned ? {
      x: -(sy - size.cy) / size.s,
      y: (sx - size.cx) / size.s
    } : {
      x: (sx - size.cx) / size.s,
      y: (sy - size.cy) / size.s
    };
    v.ang = (a) => size.turned ? a - Math.PI / 2 : a;
    v.at = (x, y, fn, k = 1) => {
      const p = v.toScreen(x, y);
      c.save();
      c.translate(p.x, p.y);
      c.scale(size.s * k, size.s * k);
      fn();
      c.restore();
    };
    v.begin = (time) => {
      v.dt = clamp(time - v.last, 0, 0.05);
      v.last = time;
      c.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      c.globalAlpha = 1;
    };
    v.shake = (s2) => {
      if (s2) c.translate(s2.x * size.s * 0.3, s2.y * size.s * 0.3);
    };
    v.end = (flash) => {
      if (flash > 0.01) {
        c.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
        c.fillStyle = `rgba(255,255,255,${flash})`;
        c.fillRect(0, 0, size.w, size.h);
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
    };
    v.particles = (P) => {
      const s2 = size.s;
      for (const p of P.pool) {
        if (!p.on) continue;
        const u = p.age / p.life, q = v.toScreen(p.x, p.y);
        c.globalAlpha = p.kind === "smoke" ? 0.55 * (1 - u) : Math.min(1, (1 - u) * 2.2);
        c.fillStyle = p.color;
        if (p.kind === "ring") {
          c.strokeStyle = p.color;
          c.lineWidth = s2 * 0.12 * (1 - u);
          c.beginPath();
          c.arc(q.x, q.y, Math.max(0.1, s2 * p.size * (0.3 + u * 0.7)), 0, T);
          c.stroke();
        } else if (p.kind === "confetti" || p.kind === "crumb") {
          c.save();
          c.translate(q.x, q.y);
          c.rotate(p.rot);
          const z = p.size * s2;
          c.fillRect(-z, -z * 0.6, z * 2, z * 1.2);
          c.restore();
        } else {
          c.beginPath();
          c.arc(q.x, q.y, Math.max(0.1, s2 * p.size * (p.kind === "smoke" ? 0.6 + u : 1 - u * 0.6)), 0, T);
          c.fill();
        }
      }
      c.globalAlpha = 1;
      if (v.noText) return;
      c.textAlign = "center";
      c.lineJoin = "round";
      for (const x of P.texts) {
        const u = x.age / x.life, q = v.toScreen(x.x, x.y), z = Math.max(15, s2 * x.size) * (u < 0.15 ? 0.6 + u * 2.7 : 1);
        c.font = `${z}px 'Lilita One', sans-serif`;
        const half = c.measureText(x.str).width / 2 + 8, px = clamp(q.x, half, Math.max(half, size.w - half));
        c.globalAlpha = Math.min(1, (1 - u) * 3);
        c.lineWidth = z * 0.22;
        c.strokeStyle = INK;
        c.strokeText(x.str, px, q.y);
        c.fillStyle = x.color;
        c.fillText(x.str, px, q.y);
      }
      c.globalAlpha = 1;
    };
    v.onCanvas = (cv, draw, unit = 1.75, cy = 0.62) => {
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
    };
    v.icon = (draw, unit = 1.9, cy = 0.56) => {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 120;
      const g = cv.getContext("2d");
      g.translate(60, 120 * cy);
      g.scale(120 / unit, 120 / unit);
      draw(g);
      return cv;
    };
    v.album = (cv, draw, known) => v.onCanvas(cv, (g) => {
      draw(g);
      if (!known) {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = "source-in";
        g.fillStyle = "rgba(20,20,45,0.55)";
        g.fillRect(0, 0, cv.width, cv.height);
        g.globalCompositeOperation = "source-over";
      }
    }, 1.7, 0.5);
    v.api = (more) => Object.defineProperties({
      size,
      resize: v.resize,
      toScreen: v.toScreen,
      toWorld: v.toWorld,
      ang: v.ang,
      setQuality(q) {
        v.quality = q;
        v.resize();
      },
      setLook(l) {
        v.look = l;
      },
      setNoText(x) {
        v.noText = x;
      },
      setZoom(z) {
        v.zoom = z;
        v.frame();
      },
      ...more
    }, {
      quality: {
        get: () => v.quality
      },
      look: {
        get: () => v.look
      }
    });
    return v;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/render/renderer.js
  function createRenderer(canvas) {
    let ground = null, key = "", tail = [], ouch = 0, yap = 0, face = /* @__PURE__ */ new Map(), waves = [], roll = 0;
    const v = createView(canvas, (z, zoom) => {
      z.turned = z.w > z.h * 1.05;
      const X = FIELD.x + 0.95, Y = FIELD.y + 0.95, top = z.turned ? 8 : Math.min(96, z.h * 0.12), low = z.turned ? 8 : Math.min(64, z.h * 0.06);
      z.s = (z.turned ? Math.min(z.w / (2 * Y), (z.h - top - low) / (2 * X)) : Math.min(z.w / (2 * X), (z.h - top - low) / (2 * Y))) * zoom;
      z.cx = z.w / 2;
      z.cy = top + (z.h - top - low) / 2;
    }, () => {
      ground = null;
    }), { c, size, at, toScreen } = v;
    const M = canvas.ownerDocument;
    function paintGround(id, plain = false) {
      const W2 = WORLD[id], g = M.createElement("canvas");
      g.width = Math.max(1, canvas.width);
      g.height = Math.max(1, canvas.height);
      const q = g.getContext("2d"), s2 = size.s;
      q.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      let n = 11;
      const rnd = () => (n = n * 16807 % 2147483647) / 2147483647;
      const step = s2 * 2.35, ox = size.cx - step * 20, oy = size.cy - step * 20;
      for (let j = 0; j < 40; j++) for (let i = 0; i < 40; i++) {
        const x = ox + i * step, y = oy + j * step, k = Math.floor(rnd() * 3), e = rnd();
        if (x > size.w || y > size.h || x + step < 0 || y + step < 0) continue;
        q.fillStyle = W2.cloth[(k + i + j) % 3];
        q.fillRect(x, y, step + 1, step + 1);
        if (e < 0.35) {
          q.strokeStyle = "rgba(255,255,255,0.13)";
          q.lineWidth = s2 * 0.16;
          for (let z = 0.2; z < 1; z += 0.27) {
            q.beginPath();
            if (e < 0.17) {
              q.moveTo(x + step * z, y);
              q.lineTo(x + step * z, y + step);
            } else {
              q.moveTo(x, y + step * z);
              q.lineTo(x + step, y + step * z);
            }
            q.stroke();
          }
        }
        q.strokeStyle = W2.seam;
        q.lineWidth = s2 * 0.055;
        q.lineCap = "round";
        q.setLineDash([
          s2 * 0.15,
          s2 * 0.14
        ]);
        q.globalAlpha = 0.75;
        q.strokeRect(x + s2 * 0.09, y + s2 * 0.09, step - s2 * 0.18, step - s2 * 0.18);
        q.setLineDash([]);
        q.globalAlpha = 1;
        for (let z = 0; z < 2; z++) if (rnd() < 0.6) {
          const fx = x + step * (0.2 + rnd() * 0.6), fy = y + step * (0.2 + rnd() * 0.6), r = s2 * 0.13, p = 4 + Math.floor(rnd() * 2);
          q.strokeStyle = W2.dots[z];
          q.lineWidth = s2 * 0.06;
          for (let a = 0; a < p; a++) {
            q.beginPath();
            q.moveTo(fx + Math.cos(a * T / p) * r * 0.3, fy + Math.sin(a * T / p) * r * 0.3);
            q.lineTo(fx + Math.cos(a * T / p) * r, fy + Math.sin(a * T / p) * r);
            q.stroke();
          }
        }
      }
      if (!plain) {
        const hx = (size.turned ? FIELD.y : FIELD.x) * s2, hy = (size.turned ? FIELD.x : FIELD.y) * s2, L = size.cx - hx, O2 = size.cy - hy, w = hx * 2, h = hy * 2, box = (r) => {
          q.beginPath();
          q.roundRect(L - r, O2 - r, w + r * 2, h + r * 2, s2 * 0.5 + r);
        };
        q.save();
        q.beginPath();
        q.rect(-5, -5, size.w + 10, size.h + 10);
        q.roundRect(L, O2, w, h, s2 * 0.5);
        q.clip("evenodd");
        q.fillStyle = W2.out;
        q.fillRect(0, 0, size.w, size.h);
        q.restore();
        box(0);
        q.strokeStyle = INK;
        q.lineWidth = s2 * 0.34;
        q.stroke();
        box(0);
        q.strokeStyle = W2.fence[0];
        q.lineWidth = s2 * 0.22;
        q.stroke();
        box(0);
        q.strokeStyle = W2.fence[1];
        q.lineWidth = s2 * 0.045;
        q.stroke();
        const post = (x, y) => {
          q.beginPath();
          q.arc(x, y, s2 * 0.17, 0, T);
          q.fillStyle = W2.fence[0];
          q.fill();
          q.strokeStyle = INK;
          q.lineWidth = s2 * 0.06;
          q.stroke();
          q.beginPath();
          q.arc(x - s2 * 0.03, y - s2 * 0.03, s2 * 0.07, 0, T);
          q.fillStyle = "rgba(255,255,255,0.4)";
          q.fill();
        };
        const nx = Math.round(w / (s2 * 1.3)), ny = Math.round(h / (s2 * 1.3));
        for (let i = 1; i < nx; i++) for (const y of [
          O2,
          O2 + h
        ]) post(L + w * i / nx, y);
        for (let i = 1; i < ny; i++) for (const x of [
          L,
          L + w
        ]) post(x, O2 + h * i / ny);
      }
      ground = g;
      key = plain ? "title" : id;
    }
    const back = () => {
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(ground, 0, 0);
      c.restore();
    };
    const spot = (x, y, r, a = 0.24) => at(x, y, () => shadow(c, r, a, r * 0.95));
    const depth = (e) => size.turned ? -e[0] : e[1];
    function pen(p, run, t2) {
      const K2 = KEYS[p.key], w = run.gate(), shut = clamp(p.shut * 3, 0, 1);
      at(p.x, p.y, () => {
        c.save();
        c.rotate(v.ang(Math.atan2(p.dy, p.dx)));
        if (!p.left) {
          ell(c, 0, 0, 0.01);
        } else {
          c.beginPath();
          c.ellipse(-0.1, 0, 0.75 + Math.sin(t2 * 4) * 0.07, w, 0, Math.PI / 2, Math.PI * 1.5);
          c.fillStyle = K2[1];
          c.globalAlpha = 0.3;
          c.fill();
          c.globalAlpha = 1;
        }
        rr(c, -0.2, -w, 1.6, w * 2, 0.12);
        paint(c, "#f4dc98", INK, 0.08);
        c.strokeStyle = "#d8b45e";
        c.lineWidth = 0.05;
        for (let i = 0; i < 9; i++) {
          c.beginPath();
          const x = 0.1 + i * 0.37 % 1, y = -w + 0.2 + i * 0.61 % (w * 2 - 0.4);
          c.moveTo(x, y);
          c.lineTo(x + 0.16, y + (i % 2 ? 0.08 : -0.08));
          c.stroke();
        }
        if (shut > 0) {
          rr(c, -0.13, -w, 0.26, w * 2 * shut, 0.08);
          paint(c, K2[1], INK, 0.07);
        }
        for (const s2 of [
          -1,
          1
        ]) {
          rr(c, -0.24, s2 * w - 0.2, 0.48, 0.4, 0.12);
          paint(c, K2[1], INK, 0.07);
        }
        c.restore();
        c.translate((size.turned ? p.dy : p.dx) * 0.42, (size.turned ? -p.dx : p.dy) * 0.42);
        ell(c, 0, 0, 0.42);
        paint(c, p.left ? K2[1] : "#5cc05a", INK, 0.07);
        if (p.left) sign(c, p.key, 0.22);
        else {
          poly(c, [
            [
              -0.18,
              0
            ],
            [
              -0.05,
              0.15
            ],
            [
              0.2,
              -0.15
            ]
          ], false);
          paint(c, null, "#fff", 0.11);
        }
        if (p.left && !v.noText) {
          ell(c, 0.36, -0.3, 0.24);
          paint(c, "#fff", INK, 0.055);
          c.fillStyle = INK;
          c.font = "0.36px 'Lilita One', sans-serif";
          c.textAlign = "center";
          c.fillText(p.left, 0.36, -0.175);
        }
      });
    }
    const side = (id, vx, vy) => {
      const k = size.turned ? vy : vx;
      if (Math.abs(k) > 0.25) face.set(id, Math.sign(k));
      return face.get(id) || 1;
    };
    function sheep(s2, run, t2) {
      const g = run.dog, sp = Math.hypot(s2.vx, s2.vy), near = s2.scared > 0 || Math.hypot(s2.x - g.x, s2.y - g.y) < 1.7;
      spot(s2.x, s2.y, s2.r);
      if (s2.mode === "aim") {
        const a = v.ang(s2.a);
        at(s2.x, s2.y, () => {
          c.rotate(a);
          c.beginPath();
          c.moveTo(0.4, 0);
          c.lineTo(2.7, 0);
          paint(c, null, `rgba(255,60,70,${0.4 + 0.2 * Math.sin(t2 * 22)})`, 0.6);
        });
      }
      at(s2.x, s2.y, () => drawSheep(c, {
        kind: s2.kind,
        key: s2.key,
        t: t2 + s2.id,
        face: s2.mode === "aim" || s2.mode === "dash" ? Math.cos(v.ang(s2.a)) < 0 ? -1 : 1 : side(s2.id, s2.vx, s2.vy),
        run: clamp(sp / 2.4, 0, 1),
        f: v.ang(Math.atan2(g.y - s2.y, g.x - s2.x)),
        mode: s2.mode,
        mood: near && s2.kind !== "black" && s2.kind !== "ram" ? "scared" : ""
      }), 1.22);
      if (s2.kind === "gold") at(s2.x, s2.y, () => {
        for (let i = 0; i < 3; i++) {
          const a = t2 * 2 + i * 2.1;
          star(c, Math.cos(a) * 0.62, Math.sin(a) * 0.5 - 0.05, 0.09 + 0.03 * Math.sin(t2 * 9 + i), 4, 0.3);
          c.fillStyle = "#fff";
          c.fill();
        }
      });
    }
    function world(run, o) {
      const id = WORLDS[worldOf(run.level, WORLDS.length)], t2 = o.time, g = run.dog, cols = TRAILS[v.look.trail] || TRAILS.grass, sp = Math.hypot(g.vx, g.vy);
      if (!ground || key !== id) paintGround(id);
      v.shake(o.shake);
      back();
      for (const p of run.pens) pen(p, run, t2);
      if (v.dt && sp > 2 && (roll += v.dt) > 0.045) {
        roll = 0;
        tail.push({
          x: g.x - g.vx * 0.06 + Math.sin(t2 * 50) * 0.14,
          y: g.y - g.vy * 0.06 + (size.turned ? 0 : 0.3),
          age: 0,
          c: cols[tail.length % cols.length]
        });
      }
      for (const k of tail) {
        k.age += v.dt;
        const u = 1 - k.age / 0.5;
        if (u > 0) {
          const q = toScreen(k.x, k.y);
          c.globalAlpha = 0.85 * u;
          c.fillStyle = k.c;
          c.beginPath();
          c.arc(q.x, q.y, size.s * (0.05 + u * 0.09), 0, T);
          c.fill();
        }
      }
      c.globalAlpha = 1;
      tail = tail.filter((k) => k.age < 0.5).slice(-40);
      if (run.phase !== "over") {
        const q = toScreen(g.x, g.y), ready = run.barkT <= 0;
        c.strokeStyle = ready ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.25)";
        c.lineWidth = size.s * 0.06;
        c.setLineDash([
          size.s * 0.2,
          size.s * 0.2
        ]);
        c.lineDashOffset = -t2 * size.s * 0.4;
        c.beginPath();
        c.arc(q.x, q.y, run.barkR() * size.s, 0, T);
        c.stroke();
        c.setLineDash([]);
      }
      for (const w of waves) {
        w.age += v.dt;
        const u = w.age / 0.4;
        if (u < 1) {
          const q = toScreen(w.x, w.y);
          for (let i = 0; i < 3; i++) {
            c.globalAlpha = (1 - u) * 0.8;
            c.strokeStyle = "#fff";
            c.lineWidth = size.s * 0.15 * (1 - u);
            c.beginPath();
            c.arc(q.x, q.y, Math.max(1, w.r * size.s * clamp(u * 1.25 - i * 0.16, 0, 1)), 0, T);
            c.stroke();
          }
        }
      }
      c.globalAlpha = 1;
      waves = waves.filter((w) => w.age < 0.4);
      const b = run.boss;
      if (b && b.mode === "aim") at(b.x, b.y, () => {
        c.rotate(v.ang(b.a));
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(8.2, 0);
        paint(c, null, `rgba(255,50,70,${0.3 + 0.14 * Math.sin(t2 * 24)})`, 1.9);
        c.lineWidth = 0.09;
        c.strokeStyle = "#fff";
        for (let i = 0; i < 4; i++) {
          const x = 1.6 + (i * 1.6 + t2 * 6) % 6.4;
          c.beginPath();
          c.moveTo(x - 0.3, -0.35);
          c.lineTo(x, 0);
          c.lineTo(x - 0.3, 0.35);
          c.stroke();
        }
      });
      const all = [];
      for (const s2 of run.sheep) if (!s2.by) all.push([
        s2.x,
        s2.y,
        () => sheep(s2, run, t2)
      ]);
      for (const i of run.items) all.push([
        i.x,
        i.y,
        () => {
          if (i.t > 9 && Math.sin(t2 * 20) > 0) return;
          const h = Math.abs(Math.sin(i.t * 4)) * 0.16 + Math.max(0, 0.35 - i.t) * 2;
          spot(i.x, i.y, 0.24);
          at(i.x, i.y, () => {
            c.translate(0, -h);
            if (i.what === "heart") drawHeart(c);
            else if (i.what === "star") {
              star(c, 0, 0, 0.34);
              paint(c, "#ffd23f");
            } else {
              ell(c, 0, 0, 0.42);
              paint(c, "#fff8dc", INK, 0.05);
              c.scale(0.72, 0.72);
              drawFind(c, o.find || "bell");
            }
          });
        }
      ]);
      for (const w of run.wolves) all.push([
        w.x,
        w.y,
        () => {
          const out = w.mode === "out", p = w.prey && w.mode === "carry" ? w.prey : null, vx = p ? w.hx - w.x : w.vx, vy = p ? w.hy - w.y : w.vy, k = side(w.id, vx, vy);
          spot(w.x, w.y, 0.42);
          if (out) c.globalAlpha = clamp(1.4 - w.gone * 1.8, 0, 1);
          at(w.x, w.y, () => {
            if (p) {
              c.save();
              c.translate(0, -0.52 + Math.sin(t2 * 14) * 0.03);
              c.rotate(Math.sin(t2 * 16) * 0.1);
              drawSheep(c, {
                kind: p.kind,
                key: p.key,
                t: t2 * 1.6,
                face: -k,
                run: 1,
                mood: "scared"
              });
              c.restore();
            }
            DRAW.wolf(c, {
              t: t2 + w.id,
              face: k,
              run: 1,
              mood: out ? "scared" : "",
              open: p ? 0.3 : 0.6
            });
          }, 1.2);
          c.globalAlpha = 1;
          if (p) at(w.x, w.y, () => {
            c.translate(0, -1.35 + Math.sin(t2 * 9) * 0.06);
            ell(c, 0, 0, 0.27);
            paint(c, "#ff4a5a", INK, 0.06);
            c.fillStyle = "#fff";
            rr(c, -0.045, -0.16, 0.09, 0.19, 0.04);
            c.fill();
            ell(c, 0, 0.11, 0.055);
            c.fill();
          });
        }
      ]);
      if (b) all.push([
        b.x,
        b.y,
        () => {
          const k = b.lit > 0 ? 1 + b.lit * 0.8 : 1;
          spot(b.x, b.y, 0.95);
          at(b.x, b.y, () => {
            c.scale(k, 2 - k);
            DRAW.fenris(c, {
              t: t2,
              mode: b.mode,
              face: Math.cos(v.ang(b.a)) < 0 ? -1 : 1,
              hurt: 1 - b.hp / b.max
            });
          });
          if (b.lit > 0.05) {
            const q = toScreen(b.x, b.y);
            c.globalAlpha = 0.4;
            c.fillStyle = "#fff";
            c.beginPath();
            c.arc(q.x, q.y, b.r * size.s, 0, T);
            c.fill();
            c.globalAlpha = 1;
          }
        }
      ]);
      ouch = Math.max(0, ouch - v.dt * 1.5);
      yap = Math.max(0, yap - v.dt * 4);
      all.push([
        g.x,
        g.y,
        () => {
          spot(g.x, g.y, 0.44);
          if (run.safe > 0 && run.phase === "fight" && Math.sin(t2 * 28) > 0.2) c.globalAlpha = 0.5;
          at(g.x, g.y, () => {
            if (run.phase === "clear") c.translate(0, -Math.abs(Math.sin(t2 * 9)) * 0.3);
            if (run.phase === "over") c.translate(0, 0.08);
            drawDog(c, {
              look: v.look,
              f: v.ang(g.face),
              t: t2,
              run: clamp(sp / 4, 0, 1),
              bark: yap,
              mood: g.daze > 0 || ouch > 0 || run.phase === "over" ? "dizzy" : run.phase === "clear" || run.combo > 6 ? "happy" : b && b.mode === "aim" ? "scared" : ""
            });
          }, 1.3);
          c.globalAlpha = 1;
        }
      ]);
      all.sort((p, q) => depth(p) - depth(q));
      for (const e of all) e[2]();
    }
    function render(run, o) {
      if (!size.w) return;
      v.begin(o.time);
      world(run, o);
      v.particles(o.particles);
      v.end(o.flash);
    }
    function title(time) {
      if (!size.w) return;
      v.begin(time);
      if (!ground || key !== "title") paintGround("meadow", true);
      back();
      const wide = size.w > size.h, u = Math.min(size.w / (wide ? 9.5 : 5.2), size.h / (wide ? 5 : 9)), x = size.w * (wide ? 0.27 : 0.5), y = size.h * (wide ? 0.62 : 0.44), W2 = WORLD.meadow;
      const put = (px, py, k, fn) => {
        c.save();
        c.translate(px, py);
        c.scale(u * k, u * k);
        fn();
        c.restore();
      };
      const hop = (i) => {
        const p = (time * 0.42 + i / 3) % 1, sx = (p - 0.5) * 6.4, j = clamp(1 - Math.abs(sx) / 1.15, 0, 1), h = Math.sin(j * Math.PI / 2) * 1.35;
        return {
          sx,
          h,
          i
        };
      };
      put(x, y, 1, () => {
        for (const r of [
          0.05,
          -0.4
        ]) {
          rr(c, -0.9, r, 1.8, 0.2, 0.06);
          paint(c, W2.fence[0], INK, 0.07);
        }
        for (const s2 of [
          -1,
          1
        ]) {
          rr(c, s2 * 0.75 - 0.13, -0.7, 0.26, 1.2, 0.1);
          paint(c, W2.fence[0], INK, 0.07);
        }
        c.translate(0, -0.12);
        ell(c, 0, 0, 0.36);
        paint(c, KEYS[Math.floor(time * 0.42 * 3) % 4][1], INK, 0.07);
        sign(c, Math.floor(time * 0.42 * 3) % 4, 0.19);
      });
      for (const q of [
        0,
        1,
        2
      ].map(hop)) {
        const n = Math.floor(time * 0.42 + q.i / 3) * 3 + q.i;
        put(x + q.sx * u, y + u * 0.35, 1.35, () => {
          shadow(c, 0.42 - q.h * 0.1, 0.2, 0.42);
          c.translate(0, -q.h / 1.35);
          c.rotate(q.h > 0.05 ? clamp(q.sx, -1, 1) * 0.35 : 0);
          drawSheep(c, {
            kind: n % 5 === 4 ? "black" : n % 7 === 6 ? "ram" : "sheep",
            key: n % 4,
            t: time + q.i,
            face: 1,
            run: q.h > 0.05 ? 0.3 : 1,
            mood: q.h > 0.6 ? "happy" : ""
          });
        });
      }
      put(x - (wide ? 0.2 : 0) * u, y + u * (wide ? 1.35 : 1.55), 1.75, () => {
        shadow(c, 0.45, 0.22, 0.42);
        drawDog(c, {
          look: v.look,
          f: -0.6,
          t: time,
          run: 0,
          mood: "happy",
          bark: Math.max(0, Math.sin(time * 0.42 * 3 * T) - 0.7) * 3
        });
      });
      v.end(0);
    }
    return v.api({
      render,
      title,
      bump() {
        ouch = 1;
      },
      bark(x, y, r) {
        yap = 1;
        waves.push({
          x,
          y,
          r,
          age: 0
        });
      },
      clear() {
        tail = [];
        waves = [];
        face = /* @__PURE__ */ new Map();
      },
      icon: (kind) => v.icon((g) => DRAW[kind](g, {
        t: 0.4,
        key: 1,
        f: 0.3,
        mode: kind === "sleepy" ? "sleep" : ""
      }), kind === "fenris" ? 2.7 : 1.45, 0.58),
      portrait(cv, look, time = 0, mood = "") {
        const big = cv.classList.contains("mirror");
        v.onCanvas(cv, (g) => {
          if (big) {
            const tr = TRAILS[look.trail] || TRAILS.grass;
            for (let i = 0; i < 12; i++) {
              const u = (time * 1.1 + i / 12) % 1;
              ell(g, -0.35 - u * 0.8, 0.4 - Math.sin(u * 3 + i) * 0.12, 0.1 * (1 - u) + 0.02);
              g.globalAlpha = 1 - u;
              g.fillStyle = tr[i % tr.length];
              g.fill();
            }
            g.globalAlpha = 1;
          }
          ell(g, 0, 0.44, 0.6, 0.12);
          g.fillStyle = "rgba(0,0,0,0.2)";
          g.fill();
          drawDog(g, {
            look,
            f: 0.2,
            t: time,
            run: big ? 0.8 : 0,
            mood: mood === "sad" ? "dizzy" : mood || "happy"
          });
        }, big ? 1.75 : 1.5, 0.6);
      },
      albumIcon: (cv, id, known) => v.album(cv, (g) => drawFind(g, id), known)
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/render/particles.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/audio/synth.js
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
  function pad2(a, dest, t2, midis, dur, vol = 1) {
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
  function tone(a, dest, t2, { type = "square", from = 440, to = from, dur = 0.12, vol = 0.3, attack = 4e-3, curve: curve2 = "exp" }) {
    const ctx = a.ctx;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(from, t2);
    if (to !== from) {
      if (curve2 === "exp") o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t2 + dur);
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/audio/band.js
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
  var byStep = (list) => new Map(list.map(([s2, n, l]) => [
    s2,
    [
      n,
      l
    ]
  ]));

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/audio/music.js
  var TUNES = [
    [
      [
        0,
        74,
        1
      ],
      [
        1,
        76,
        1
      ],
      [
        2,
        78,
        1
      ],
      [
        3,
        81,
        1
      ],
      [
        4,
        83,
        1
      ],
      [
        5,
        81,
        1
      ],
      [
        6,
        78,
        2
      ],
      [
        8,
        76,
        1
      ],
      [
        9,
        78,
        1
      ],
      [
        10,
        76,
        1
      ],
      [
        11,
        74,
        1
      ],
      [
        12,
        71,
        3
      ],
      [
        16,
        74,
        1
      ],
      [
        17,
        76,
        1
      ],
      [
        18,
        78,
        1
      ],
      [
        19,
        81,
        1
      ],
      [
        20,
        86,
        2
      ],
      [
        22,
        83,
        2
      ],
      [
        24,
        81,
        4
      ],
      [
        32,
        79,
        1
      ],
      [
        33,
        83,
        1
      ],
      [
        34,
        86,
        1
      ],
      [
        35,
        83,
        1
      ],
      [
        36,
        81,
        2
      ],
      [
        38,
        78,
        2
      ],
      [
        40,
        76,
        1
      ],
      [
        41,
        78,
        1
      ],
      [
        42,
        79,
        1
      ],
      [
        43,
        76,
        1
      ],
      [
        44,
        73,
        3
      ],
      [
        48,
        74,
        2
      ],
      [
        50,
        78,
        1
      ],
      [
        51,
        81,
        1
      ],
      [
        52,
        79,
        1
      ],
      [
        53,
        78,
        1
      ],
      [
        54,
        76,
        2
      ],
      [
        56,
        74,
        5
      ]
    ],
    [
      [
        0,
        78,
        3
      ],
      [
        3,
        79,
        1
      ],
      [
        4,
        81,
        2
      ],
      [
        6,
        78,
        2
      ],
      [
        8,
        79,
        3
      ],
      [
        11,
        78,
        1
      ],
      [
        12,
        76,
        3
      ],
      [
        16,
        74,
        3
      ],
      [
        19,
        76,
        1
      ],
      [
        20,
        78,
        2
      ],
      [
        22,
        81,
        2
      ],
      [
        24,
        76,
        5
      ],
      [
        32,
        83,
        3
      ],
      [
        35,
        81,
        1
      ],
      [
        36,
        78,
        2
      ],
      [
        38,
        81,
        2
      ],
      [
        40,
        79,
        2
      ],
      [
        42,
        76,
        2
      ],
      [
        44,
        73,
        3
      ],
      [
        48,
        74,
        1
      ],
      [
        49,
        78,
        1
      ],
      [
        50,
        81,
        1
      ],
      [
        51,
        86,
        1
      ],
      [
        52,
        83,
        2
      ],
      [
        54,
        79,
        2
      ],
      [
        56,
        78,
        5
      ]
    ]
  ].map(byStep);
  var ROOT = [
    38,
    43,
    45,
    38
  ];
  var CH = [
    [
      62,
      66,
      69,
      74
    ],
    [
      62,
      67,
      71,
      74
    ],
    [
      61,
      64,
      69,
      73
    ],
    [
      62,
      66,
      69,
      74
    ]
  ];
  var WORLDS2 = [
    {
      key: 0,
      tune: 0,
      bpm: 112
    },
    {
      key: 2,
      tune: 1,
      bpm: 104
    },
    {
      key: -3,
      tune: 0,
      bpm: 116
    },
    {
      key: 5,
      tune: 1,
      bpm: 108
    },
    {
      key: -5,
      tune: 0,
      bpm: 120
    }
  ];
  function createMusic(a) {
    return createBand(a, {
      bpm: (s2) => s2.scene === "play" ? WORLDS2[s2.world % 5].bpm + (s2.boss ? 12 : 0) : 92,
      filter: (s2) => s2.scene === "play" ? 6200 : s2.scene === "over" ? 800 : 3e3,
      play(st, t2, len, s2) {
        const o = a.nodes.musicFilter, bar2 = st >> 4, i = st & 15, w = WORLDS2[s2.world % 5], play2 = s2.scene === "play", k = play2 ? w.key : 0, ch = CH[bar2].map((m) => m + k), n = TUNES[play2 ? w.tune : 1].get(st);
        if (s2.scene === "over") {
          if (i === 0 && bar2 % 2 === 0) pad2(a, o, t2, ch.map((m) => m - 12), len * 30, 0.9);
          return;
        }
        if (i % 4 === 0) bass(a, o, t2, ROOT[bar2] + k + (i % 8 ? 7 : 0), len * 2, play2 ? 0.9 : 0.5, 0.12);
        if (i % 4 === 2) for (const m of ch.slice(0, 3)) pluck(a, o, t2, m, play2 ? 0.5 : 0.35, "triangle", 0.12);
        if (i % 2 === 1) pluck(a, o, t2, ch[i * 3 % 4] + 12, 0.28, "triangle", 0.09);
        if (n) {
          if (play2) lead(a, o, a.nodes.delaySend, t2, n[0] + k, len * n[1] * 0.92, 0.42, "sawtooth");
          else pluck(a, o, t2, n[0], 0.7, "triangle", 0.35);
        }
        if (!play2) return;
        if (i % 8 === 0) kick(a, o, t2, 0.6);
        if (i % 8 === 4) snare(a, o, t2, 0.22);
        hat2(a, o, t2, i % 4 === 2 ? 0.17 : 0.06, false);
        if (s2.boss) {
          if (i % 4 === 0 || i === 14) tone(a, o, t2, {
            type: "sine",
            from: 105,
            to: 55,
            dur: 0.22,
            vol: 0.3
          });
          if (i === 0) tone(a, o, t2, {
            type: "sawtooth",
            from: 73.4 * 2 ** (k / 12),
            to: 69 * 2 ** (k / 12),
            dur: len * 14,
            vol: 0.06
          });
        }
      }
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/audio/sfx-kit.js
  function sfxKit(a) {
    const last = {};
    const go = (id, gap, fn) => {
      if (!a.ready) return;
      const t2 = a.ctx.currentTime;
      if (gap && t2 - (last[id] ?? -9) < gap) return;
      last[id] = t2;
      fn(a.nodes.sfx, t2);
    };
    const T2 = (o, t2, p) => tone(a, o, t2, p), N2 = (o, t2, p) => noiseBurst(a, o, t2, p);
    const arp = (o, t2, notes, gap = 0.07, wave = "square", vol = 0.13, dur = 0.16) => notes.forEach((m, i) => T2(o, t2 + i * gap, {
      type: wave,
      from: midiToFreq(m),
      dur,
      vol
    }));
    return {
      go,
      T: T2,
      N: N2,
      arp,
      base: {
        click: () => go("click", 0.03, (o, t2) => {
          T2(o, t2, {
            type: "triangle",
            from: 520,
            to: 380,
            dur: 0.06,
            vol: 0.22
          });
          N2(o, t2, {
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
        count: (k) => go("count", 0.045, (o, t2) => T2(o, t2, {
          type: "square",
          from: 500 + k * 700,
          dur: 0.04,
          vol: 0.07
        })),
        chest: () => go("chest", 0, (o, t2) => {
          N2(o, t2, {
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/audio/sfx-action.js
  function actionKit(a) {
    const kit = sfxKit(a), { go, T: T2, N: N2, arp } = kit;
    return {
      ...kit,
      base: {
        ...kit.base,
        ko: (n = 1, big = 0) => go("ko", 0.03, (o, t2) => {
          const k = Math.min(12, n - 1);
          T2(o, t2, {
            type: "square",
            from: 330 * 2 ** (k / 12),
            to: 990 * 2 ** (k / 12),
            dur: 0.09,
            vol: 0.09
          });
          N2(o, t2, {
            type: "bandpass",
            from: 1400,
            to: 300,
            dur: 0.12 + big * 0.7,
            vol: 0.28 + big * 0.4
          });
          if (big) {
            T2(o, t2, {
              type: "sine",
              from: 150,
              to: 30,
              dur: 0.8,
              vol: 0.7
            });
            arp(o, t2 + 0.2, [
              60,
              64,
              67,
              72,
              76,
              79,
              84
            ], 0.07, "square", 0.13, 0.25);
          }
        }),
        streak: (n) => go("streak", 0.1, (o, t2) => arp(o, t2, [
          72,
          76,
          79,
          84
        ].map((m) => m + Math.min(8, n / 10)), 0.05, "square", 0.1, 0.16)),
        hurt: () => go("hurt", 0.1, (o, t2) => {
          T2(o, t2, {
            type: "sawtooth",
            from: 420,
            to: 90,
            dur: 0.32,
            vol: 0.28
          });
          N2(o, t2, {
            from: 900,
            to: 200,
            dur: 0.22,
            vol: 0.45
          });
          kick(a, o, t2, 0.8);
        }),
        heal: () => go("heal", 0.1, (o, t2) => arp(o, t2, [
          67,
          72,
          76,
          84
        ], 0.07, "triangle", 0.22, 0.22)),
        find: () => go("find", 0, (o, t2) => arp(o, t2, [
          79,
          84,
          91,
          96
        ], 0.055, "triangle", 0.18, 0.2)),
        star: () => go("star", 0.04, (o, t2) => arp(o, t2, [
          84,
          91
        ], 0.05, "square", 0.09, 0.14)),
        block: () => go("block", 0.05, (o, t2) => {
          T2(o, t2, {
            type: "triangle",
            from: 1500,
            to: 900,
            dur: 0.25,
            vol: 0.22
          });
          T2(o, t2, {
            type: "square",
            from: 2210,
            dur: 0.12,
            vol: 0.06
          });
        }),
        boss: () => go("boss", 0.8, (o, t2) => {
          T2(o, t2, {
            type: "sawtooth",
            from: 110,
            to: 52,
            dur: 0.9,
            vol: 0.28
          });
          T2(o, t2, {
            type: "sawtooth",
            from: 116,
            to: 55,
            dur: 0.9,
            vol: 0.2
          });
          N2(o, t2, {
            type: "lowpass",
            from: 700,
            to: 120,
            dur: 0.9,
            vol: 0.4
          });
        }),
        warn: () => go("warn", 0.12, (o, t2) => arp(o, t2, [
          76,
          76
        ], 0.09, "square", 0.07, 0.07)),
        back: () => go("back", 0.2, (o, t2) => T2(o, t2, {
          type: "sine",
          from: 200,
          to: 820,
          dur: 0.25,
          vol: 0.28
        })),
        boom: (big = 1) => go("boom", 0.05, (o, t2) => {
          N2(o, t2, {
            type: "lowpass",
            from: 1500,
            to: 70,
            dur: 0.3 + big * 0.35,
            vol: 0.4 + big * 0.35
          });
          T2(o, t2, {
            type: "sine",
            from: 150,
            to: 34,
            dur: 0.3 + big * 0.25,
            vol: 0.35 + big * 0.3
          });
        }),
        clear: () => go("clear", 0.2, (o, t2) => {
          arp(o, t2, [
            72,
            76,
            79,
            84,
            88
          ], 0.08, "square", 0.13, 0.24);
          arp(o, t2, [
            48,
            55,
            60,
            64,
            67
          ], 0.08, "triangle", 0.2, 0.26);
        }),
        over: () => go("over", 0.5, (o, t2) => arp(o, t2 + 0.2, [
          67,
          64,
          60,
          55,
          48
        ], 0.17, "sawtooth", 0.1, 0.35))
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/audio/sfx.js
  function createSfx(a) {
    const { go, T: T2, N: N2, arp, base } = actionKit(a);
    const baa = (o, t2, f, v = 0.1) => {
      for (let i = 0; i < 7; i++) T2(o, t2 + i * 0.045, {
        type: "sawtooth",
        from: f * (i % 2 ? 1.09 : 1),
        to: f * (i % 2 ? 1.02 : 0.95),
        dur: 0.05,
        vol: v * (1 - i * 0.09)
      });
    };
    return {
      ...base,
      bark: () => go("bark", 0.05, (o, t2) => {
        for (const d of [
          0,
          0.13
        ]) {
          T2(o, t2 + d, {
            type: "sawtooth",
            from: 520,
            to: 190,
            dur: 0.09,
            vol: 0.24
          });
          T2(o, t2 + d, {
            type: "square",
            from: 300,
            to: 140,
            dur: 0.08,
            vol: 0.12
          });
          N2(o, t2 + d, {
            type: "bandpass",
            from: 1500,
            to: 600,
            dur: 0.08,
            vol: 0.28,
            q: 1
          });
        }
      }),
      home: (n, kind) => go("home", 0.03, (o, t2) => {
        const m = [
          0,
          2,
          4,
          7,
          9
        ][n % 5];
        T2(o, t2, {
          type: "triangle",
          from: 587 * 2 ** (m / 12),
          dur: 0.12,
          vol: 0.2
        });
        T2(o, t2 + 0.05, {
          type: "sine",
          from: 1174 * 2 ** (m / 12),
          dur: 0.14,
          vol: 0.12
        });
        baa(o, t2 + 0.02, kind === "lamb" ? 620 : kind === "ram" ? 260 : 400 + n % 3 * 40, 0.06);
        if (kind === "gold") arp(o, t2, [
          86,
          90,
          93,
          98
        ], 0.05, "triangle", 0.18, 0.2);
      }),
      lock: () => go("lock", 0.05, (o, t2) => {
        N2(o, t2, {
          type: "highpass",
          from: 3e3,
          dur: 0.03,
          vol: 0.3
        });
        T2(o, t2, {
          type: "square",
          from: 190,
          to: 130,
          dur: 0.05,
          vol: 0.18
        });
        arp(o, t2 + 0.06, [
          74,
          78,
          81,
          86
        ], 0.055, "triangle", 0.2, 0.22);
      }),
      howl: () => go("howl", 0.8, (o, t2) => {
        T2(o, t2, {
          type: "sine",
          from: 300,
          to: 560,
          dur: 0.3,
          vol: 0.13
        });
        T2(o, t2 + 0.28, {
          type: "sine",
          from: 560,
          to: 400,
          dur: 0.55,
          vol: 0.12
        });
      }),
      grab: () => go("grab", 0.15, (o, t2) => {
        N2(o, t2, {
          type: "highpass",
          from: 2300,
          dur: 0.05,
          vol: 0.25
        });
        baa(o, t2 + 0.04, 560, 0.12);
      }),
      yelp: () => go("yelp", 0.05, (o, t2) => {
        T2(o, t2, {
          type: "triangle",
          from: 900,
          to: 1400,
          dur: 0.07,
          vol: 0.18
        });
        T2(o, t2 + 0.08, {
          type: "triangle",
          from: 1300,
          to: 700,
          dur: 0.1,
          vol: 0.16
        });
      }),
      wake: () => go("wake", 0.1, (o, t2) => baa(o, t2, 330, 0.09)),
      butt: () => go("butt", 0.1, (o, t2) => {
        kick(a, o, t2, 0.8);
        T2(o, t2, {
          type: "triangle",
          from: 380,
          to: 150,
          dur: 0.12,
          vol: 0.28
        });
        arp(o, t2 + 0.1, [
          84,
          80,
          76
        ], 0.06, "triangle", 0.1, 0.1);
      }),
      dash: () => go("dash", 0.1, (o, t2) => {
        N2(o, t2, {
          type: "bandpass",
          from: 400,
          to: 1600,
          dur: 0.35,
          vol: 0.3,
          q: 0.8
        });
        T2(o, t2, {
          type: "sawtooth",
          from: 120,
          to: 70,
          dur: 0.4,
          vol: 0.2
        });
      }),
      thud: () => go("thud", 0.1, (o, t2) => {
        kick(a, o, t2, 0.9);
        N2(o, t2, {
          type: "lowpass",
          from: 1200,
          to: 180,
          dur: 0.3,
          vol: 0.4
        });
      }),
      puff: () => go("puff", 0.1, (o, t2) => N2(o, t2, {
        type: "bandpass",
        from: 1800,
        to: 700,
        dur: 0.18,
        vol: 0.18,
        q: 0.6
      }))
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/input/input.js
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
    const on = /* @__PURE__ */ new Map();
    const at = (e) => {
      const r = el.getBoundingClientRect();
      return {
        x: e.clientX - r.left,
        y: e.clientY - r.top,
        touch: e.pointerType !== "mouse",
        time: performance.now(),
        id: e.pointerId
      };
    };
    el.addEventListener("pointerdown", (e) => {
      cb.onAnyPress?.();
      if (on.size && !cb.multi || on.has(e.pointerId) || e.pointerType === "mouse" && e.button !== 0) return;
      const p = at(e);
      on.set(e.pointerId, p);
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
      }
      cb.pointer("down", p);
    });
    el.addEventListener("pointermove", (e) => {
      if (!on.has(e.pointerId)) {
        if (!on.size && e.pointerType === "mouse") cb.pointer("hover", at(e));
        return;
      }
      const p = at(e);
      on.set(e.pointerId, p);
      cb.pointer("move", p);
    });
    const end = (type) => (e) => {
      const last = on.get(e.pointerId);
      if (!last) return;
      on.delete(e.pointerId);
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
      for (const p of [
        ...on.values()
      ]) {
        on.delete(p.id);
        cb.pointer("cancel", p);
      }
    };
    window.addEventListener("blur", reset);
    return {
      reset,
      held: (name) => down.has(name)
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/ui/icons-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/ui/icons.js
  var K = "#3a2438";
  var s = `stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  var HEART = svg(`<path fill="#ef4a5f" ${s} d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/><path fill="#ffc0cc" d="M5 8a2.500 2.500 0 0 1 3-2.500c-1.500.6-1.800 1.600-1.600 3z"/>`);
  var paw = (x, y, f = "#c9572e") => `<g transform="translate(${x} ${y})" fill="${f}" ${s}><ellipse cx="0" cy="3" rx="4" ry="3.300"/><circle cx="-4" cy="-1.500" r="1.700"/><circle cx="0" cy="-3.300" r="1.700"/><circle cx="4" cy="-1.500" r="1.700"/></g>`;
  var ICONS = {
    ...kitIcons(K),
    heart: HEART,
    rival: svg(`<path fill="#f08a3a" ${s} d="M3 2.500l5 4h8l5-4-1 9.500c-1 6-4.500 9.500-8 9.500S5 18 4 12z"/><path fill="#fff" d="M5 13c2 0 5 1.500 7 5 2-3.500 5-5 7-5-1.500 5-4 7.500-7 7.500S6.500 18 5 13z"/><circle cx="8.700" cy="11" r="1.300" fill="${K}"/><circle cx="15.300" cy="11" r="1.300" fill="${K}"/><circle cx="12" cy="18" r="1.500" fill="${K}"/>`),
    wave: svg('<path fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" d="M5 4v17M12 4v17M19 4v17M2 9h20M2 16h20"/>'),
    paws: svg(`${paw(8, 15)}${paw(16.5, 7, "#efab42")}`),
    voice: svg(`<path fill="#ffd23f" ${s} d="M2 9h5l7-5v16l-7-5H2z"/><path fill="none" stroke="#ef4a4f" stroke-width="2.200" stroke-linecap="round" d="M17 9c1.500 2 1.500 4 0 6M20 6c3 4 3 8 0 12"/>`),
    breath: svg(`<circle cx="12" cy="12" r="9.500" fill="#cfe8ff" ${s}/><path fill="none" ${s} d="M12 6v6l4 2.500"/><path fill="none" stroke="#2f7fe0" stroke-width="2.200" stroke-linecap="round" d="M1.500 5l3-3M22.500 5l-3-3"/>`),
    gates: svg(`<path fill="#c98a52" ${s} d="M2 4h4v17H2zM18 4h4v17h-4z"/><path fill="none" stroke="#3fae5a" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" d="M8.500 12h7M10.500 9.500L8 12l2.500 2.500M13.500 9.500L16 12l-2.500 2.500"/>`),
    bell: svg(`<path fill="#ffd23f" ${s} d="M9 4h6l4 13H5z"/><path fill="#e89a00" ${s} d="M4 16h16v3H4z"/><circle cx="12" cy="21" r="1.700" fill="#b8c0d0" ${s}/><path fill="none" ${s} d="M10 4c0-3 4-3 4 0"/>`),
    calm: svg(`<g fill="#fff" ${s}><circle cx="7" cy="13" r="4.500"/><circle cx="12" cy="9" r="4.500"/><circle cx="17" cy="13" r="4.500"/><circle cx="12" cy="15.500" r="4.500"/></g><path fill="#fff" d="M7 10h10v7H7z"/><path fill="none" stroke="#2f7fe0" stroke-width="1.800" stroke-linecap="round" d="M9 13c1 1 2 1 3 0s2-1 3 0"/>`),
    fear: svg(`<path fill="#8a93ae" ${s} d="M3 2.500l5 4h8l5-4-1 9.500c-1 6-4.500 9.500-8 9.500S5 18 4 12z"/><circle cx="8.500" cy="11" r="2" fill="#fff"/><circle cx="15.500" cy="11" r="2" fill="#fff"/><circle cx="8.500" cy="11.300" r=".9" fill="${K}"/><circle cx="15.500" cy="11.300" r=".9" fill="${K}"/><path fill="none" ${s} d="M9 17.500c1-1 1.500 1 3 0s2 1 3 0"/>`),
    lamp: svg(`<path fill="none" ${s} d="M8 6c0-5 8-5 8 0"/><path fill="#ef4a4f" ${s} d="M6 6h12v3H6zM6 18h12v3.500H6z"/><path fill="#fff0a0" ${s} d="M7.500 9h9v9h-9z"/><ellipse cx="12" cy="14" rx="2" ry="3" fill="#ff9a3a"/>`)
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/ui/meta-screens.js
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
      const s2 = save(), items2 = ITEMS.filter((i) => i.slot === slot);
      const el = show("wardrobe meta", `<div class="board wide">
      <h2>${t("menu.wardrobe")}</h2>${coinChip(s2.coins)}
      <canvas class="mirror"></canvas>
      <div class="tabs">${SLOTS.map((x) => `<button class="tab ${x === slot ? "on" : ""}" data-slot="${x}">${t("slot." + x)}</button>`).join("")}</div>
      <div class="items">${items2.map((it) => {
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/ui/screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/ui/notices.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/ui/hud-base.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/ui/gauge.js
  var gauge = {
    html: '<div class="bark"><svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><path fill="#fff" stroke="#3a2438" stroke-width="1.6" d="M2.500 9.500h4L12 5v14l-5.500-4.500h-4z"/><path stroke="#3a2438" stroke-width="2" d="M15.500 9.500c1.300 1.600 1.300 3.400 0 5M18.500 7c2.600 3 2.600 7 0 10"/></svg></div>',
    frame(b, run) {
      const p = Math.round((1 - run.barkT / run.rest()) * 20) * 5;
      b.set("bark", p, () => {
        const e = b.$(".bark");
        e.style.setProperty("--p", p + "%");
        e.classList.toggle("ready", p >= 100);
      });
    }
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/ui/hud.js
  function createHud(app, cb) {
    const b = createHudBase(app, cb, `<div class="hearts"></div><div class="gear"></div><div class="boss-bar" hidden><i></i></div>${gauge.html || ""}`);
    const hearts = b.$(".hearts"), gear = b.$(".gear"), boss = b.$(".boss-bar"), fill = b.$(".boss-bar i");
    return {
      ...b,
      frame(run, dt) {
        b.base(run, dt, null, t("hud.wave", {
          n: run.level
        }));
        const max = Math.max(3, run.hearts);
        b.set("hearts", `${run.hearts}/${max}`, () => {
          hearts.innerHTML = Array.from({
            length: max
          }, (_, i) => `<i class="${i < run.hearts ? "" : "gone"}">${ICONS.heart}</i>`).join("");
        });
        b.set("gear", Object.entries(run.cards).map(([k, n]) => k + n).join(), () => {
          gear.innerHTML = Object.entries(run.cards).map(([k, n]) => `<i>${ICONS[k]}${n > 1 ? `<b>${n}</b>` : ""}</i>`).join("");
        });
        b.set("boss", run.boss && run.phase !== "over" ? Math.ceil(run.boss.hp / run.boss.max * 100) : 0, (n) => {
          boss.hidden = !n;
          b.el.classList.toggle("bossing", !!n);
          fill.style.width = n + "%";
        });
        gauge.frame?.(b, run);
      },
      hit() {
        hearts.classList.remove("hit");
        void hearts.offsetWidth;
        hearts.classList.add("hit");
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/core/rng.js
  function hashSeed(...parts2) {
    let h = 2166136261 >>> 0;
    for (const p of parts2) {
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/core/run-kit.js
  var STEP = 1 / 60;
  function createBase({ seed = 1, tutorial = false, daily = false, startLevel = 1, cards = null } = {}, G2, H) {
    const rng = createRng(hashSeed(seed, "wave")), extra = createRng(hashSeed(seed, "extra")), pickRng = createRng(hashSeed(seed, "cards"));
    const run = {
      seed,
      tutorial,
      daily,
      level: startLevel,
      score: 0,
      t: 0,
      phase: "intro",
      phaseT: 0,
      hearts: G2.hearts,
      reason: "",
      revived: false,
      safe: 0,
      events: [],
      cards: {
        ...cards
      },
      offer: null,
      combo: 0,
      comboT: 0,
      stats: {
        waves: 0,
        kos: 0,
        hits: 0,
        bosses: 0,
        finds: 0,
        bestCombo: 0,
        ...G2.stats
      },
      album: {},
      waveHits: 0,
      worldHits: 0,
      medals: []
    };
    const emit = (type, d = {}) => run.events.push({
      ...d,
      type
    });
    const lv = (id) => run.cards[id] || 0;
    const setPhase = (p) => {
      run.phase = p;
      run.phaseT = 0;
    };
    const factor = () => 1 + 0.12 * (run.level - 1);
    const add = (pts) => {
      const v = Math.round(pts * factor() / 5) * 5;
      run.score += v;
      return v;
    };
    const times = () => 1 + Math.min(20, Math.floor(run.combo / G2.combo.step)) * 0.5;
    const kit = {
      run,
      rng,
      extra,
      emit,
      lv,
      setPhase,
      add,
      times,
      bump(n = 1) {
        run.combo += n;
        run.comboT = G2.combo.time;
        run.stats.bestCombo = Math.max(run.stats.bestCombo, run.combo);
        return run.combo;
      },
      // one heart less; false when protected right now
      hurt(d = {}) {
        if (run.safe > 0 || run.phase === "over" || run.phase === "clear" || run.phase === "choose") return false;
        run.hearts--;
        run.stats.hits++;
        run.waveHits++;
        run.safe = G2.safe;
        run.combo = 0;
        emit("hurt", {
          ...d,
          hearts: run.hearts
        });
        if (run.hearts <= 0) {
          run.reason = G2.reason;
          setPhase("over");
          emit("over");
        }
        return true;
      },
      heal() {
        if (run.hearts < G2.maxHearts) {
          run.hearts++;
          return true;
        }
        return false;
      },
      // something for the album: the rarer, the less likely
      find(x, y) {
        const w = Math.floor((run.level - 1) / LEVELS_PER_WORLD) % WORLDS.length, q = extra.next(), item = ALBUM[w].items[q < 0.55 ? 0 : q < 0.84 ? 1 : q < 0.97 ? 2 : 3];
        run.stats.finds++;
        run.album[item] = (run.album[item] || 0) + 1;
        emit("find", {
          x,
          y,
          item,
          pts: add(50)
        });
      },
      waveDone() {
        const n = run.level, w = Math.floor((n - 1) / LEVELS_PER_WORLD);
        run.stats.waves++;
        run.worldHits += run.waveHits;
        const bonus = add(G2.wave), clean = run.waveHits === 0 ? add(G2.wave * 0.6) : 0;
        if (n % LEVELS_PER_WORLD === 0) {
          if (w < WORLDS.length) run.medals[w] = Math.max(1, 3 - run.worldHits);
          run.worldHits = 0;
        }
        setPhase("clear");
        emit("clear", {
          n,
          bonus,
          clean
        });
      }
    };
    function begin() {
      run.waveHits = 0;
      run.combo = 0;
      setPhase("intro");
      H.start(run.level);
    }
    function next() {
      run.level++;
      begin();
    }
    function offerCards() {
      const pool = Object.keys(G2.cards).filter((c) => lv(c) < G2.cards[c].max && (c !== "heart" || run.hearts < G2.maxHearts)), out = [];
      if (run.hearts < G2.hearts && pool.includes("heart")) out.push(pool.splice(pool.indexOf("heart"), 1)[0]);
      while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(pickRng.next() * pool.length), 1)[0]);
      if (!out.length) {
        next();
        return;
      }
      run.offer = out;
      setPhase("choose");
      emit("offer");
    }
    run.step = (dt) => {
      if (run.phase === "choose") return;
      run.t += dt;
      run.phaseT += dt;
      run.safe = Math.max(0, run.safe - dt);
      if (run.combo && run.phase === "fight" && (run.comboT -= dt) <= 0) {
        run.combo = 0;
        emit("comboend");
      }
      if (run.phase === "intro" && run.phaseT > G2.intro) {
        setPhase("fight");
        emit("fight");
      } else if (run.phase === "clear" && run.phaseT > G2.clear) {
        if (G2.cardAfter(run.level)) offerCards();
        else next();
        return;
      }
      H.tick(dt, run.phase);
    };
    run.pick = (i) => {
      if (run.phase !== "choose" || !run.offer?.[i]) return false;
      const id = run.offer[i];
      if (id === "heart") kit.heal();
      else run.cards[id] = lv(id) + 1;
      run.offer = null;
      emit("card", {
        id
      });
      next();
      return true;
    };
    run.isOver = () => run.phase === "over" && run.phaseT > 1.3;
    run.canRevive = () => !run.revived && run.phase === "over";
    run.revive = () => {
      run.revived = true;
      run.reason = "";
      run.hearts = 2;
      setPhase("fight");
      run.safe = 3;
      H.revive();
      emit("revive");
      return true;
    };
    run.result = () => {
      const s2 = run.stats;
      return {
        score: run.score,
        level: run.level,
        time: run.t,
        reason: run.reason || G2.reason,
        coins: Math.round(s2.kos * G2.pay.ko + s2.waves * 8 + s2.finds * 6 + s2.bosses * 20),
        xp: Math.round(12 + s2.waves * 14 + s2.kos * G2.pay.xp),
        counts: {
          waves: s2.waves,
          kos: s2.kos,
          bosses: s2.bosses,
          finds: s2.finds,
          ...Object.fromEntries(Object.keys(G2.stats).map((k) => [
            k,
            s2[k]
          ]))
        },
        peaks: {
          combo: s2.bestCombo
        },
        album: run.album,
        medals: Array.from(run.medals, (m) => m || 0),
        stats: [
          [
            s2.waves,
            "over.level"
          ],
          [
            s2.kos,
            "over.kos"
          ],
          [
            s2.bestCombo,
            "over.combo"
          ]
        ],
        tutorialDone: s2.waves >= 1
      };
    };
    kit.begin = begin;
    return kit;
  }
  function pickCard(run, want, clever, rng) {
    const o = run.offer;
    if (!o) return;
    const best = want.find((w) => o.includes(w));
    run.pick(clever && best ? o.indexOf(best) : Math.floor(rng.next() * o.length));
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/core/sim.js
  var hyp = Math.hypot;
  var cl = (v, m) => Math.max(-m, Math.min(m, v));
  var SIDES = [
    {
      x: 0,
      y: -FIELD.y,
      dx: 0,
      dy: -1
    },
    {
      x: FIELD.x,
      y: 2.9,
      dx: 1,
      dy: 0
    },
    {
      x: -FIELD.x,
      y: -2.4,
      dx: -1,
      dy: 0
    },
    {
      x: 0,
      y: FIELD.y,
      dx: 0,
      dy: 1
    },
    {
      x: FIELD.x,
      y: -3.6,
      dx: 1,
      dy: 0
    },
    {
      x: -FIELD.x,
      y: 3.6,
      dx: -1,
      dy: 0
    }
  ];
  function createRun(opts = {}) {
    const kit = createBase(opts, RUN, {
      start,
      tick,
      revive
    }), { run, rng, extra, emit, lv, add } = kit;
    let id = 1, wolfT = 0;
    Object.assign(run, {
      dog: {
        x: 0,
        y: 2.5,
        vx: 0,
        vy: 0,
        face: -Math.PI / 2,
        daze: 0
      },
      sheep: [],
      wolves: [],
      pens: [],
      items: [],
      input: {
        x: 0,
        y: 0
      },
      target: null,
      barkT: 0,
      boss: null,
      home: 0,
      all: 0
    });
    const g = run.dog;
    run.speed = () => DOG.v * (1 + 0.08 * lv("paws"));
    run.barkR = () => DOG.bark + 0.55 * lv("voice");
    run.rest = () => DOG.rest * (1 - 0.24 * lv("breath"));
    run.gate = () => PEN.w + 0.16 * lv("gates");
    run.steer = (x, y) => {
      const d = hyp(x, y);
      run.target = null;
      run.input.x = d > 1 ? x / d : x;
      run.input.y = d > 1 ? y / d : y;
    };
    run.goto = (x, y) => {
      run.target = {
        x,
        y
      };
    };
    run.penOf = (s2) => run.pens.find((p) => p.key === s2.key);
    function start(n) {
      const isBoss = n % WAVES.boss === 0, k = WAVES.keys(n), sides = [
        ...SIDES
      ];
      run.sheep = [];
      run.wolves = run.wolves.filter((w) => w.mode === "out");
      run.boss = null;
      run.items = [];
      run.home = 0;
      run.pens = Array.from({
        length: k
      }, (_, i) => {
        let s2;
        do
          s2 = sides.splice(n === 1 ? 0 : Math.floor(rng.next() * sides.length), 1)[0];
        while (sides.length && s2.taken);
        for (const o of sides) if (o.dx && o.dx === s2.dx) o.taken = Math.abs(o.y - s2.y) < 3;
        return {
          x: s2.x,
          y: s2.y,
          dx: s2.dx,
          dy: s2.dy,
          key: (i + (n > 2 ? n : 0)) % 4,
          left: 0,
          all: 0,
          shut: 0
        };
      });
      const count = Math.round(WAVES.sheep(n) * (isBoss ? 0.6 : 1)), fresh = SORTS.find((s2) => SHEEP[s2].from === n), pool = SORTS.filter((s2) => SHEEP[s2].from <= n), sum = pool.reduce((a, s2) => a + SHEEP[s2].w, 0);
      const spots = run.pens.map(() => ({
        x: rng.range(-2.4, 2.4),
        y: rng.range(-3.6, 4)
      }));
      for (let i = 0; i < count; i++) {
        let q = rng.next() * sum, kind = "sheep";
        for (const s2 of pool) {
          q -= SHEEP[s2].w;
          if (q < 0) {
            kind = s2;
            break;
          }
        }
        if (i === 0 && fresh) kind = fresh;
        if (n === 1) kind = "sheep";
        const pi = i % k, S3 = SHEEP[kind], c = spots[pi];
        let x, y, tries = 0;
        do {
          x = cl(c.x + rng.gauss() * 1.1, FIELD.x - 0.8);
          y = cl(c.y + rng.gauss() * 1.1, FIELD.y - 1.2);
        } while (hyp(x - g.x, y - g.y) < 2 && tries++ < 20);
        if (kind !== "gold") {
          run.pens[pi].left++;
          run.pens[pi].all++;
        }
        run.sheep.push({
          id: id++,
          kind,
          key: run.pens[pi].key,
          x,
          y,
          vx: 0,
          vy: 0,
          r: S3.r,
          v: S3.v,
          t: rng.range(0, 6),
          a: rng.range(0, 6.28),
          born: 0,
          mode: kind === "sleepy" ? "sleep" : "",
          modeT: rng.range(0, 1),
          scared: 0,
          by: null,
          face: rng.chance(0.5) ? 1 : -1
        });
      }
      run.all = run.pens.reduce((a, p) => a + p.all, 0);
      wolfT = WAVES.first(n) + (run.tutorial && n === 1 ? 14 : 0);
      if (isBoss) {
        const hp = BOSS.hp(n / WAVES.boss);
        run.boss = {
          kind: "fenris",
          x: 0,
          y: -FIELD.y - 1.5,
          vx: 0,
          vy: 0,
          r: BOSS.r,
          hp,
          max: hp,
          mode: "prowl",
          modeT: 0,
          t: 0,
          a: 0,
          lit: 0,
          cool: 0
        };
        emit("bossin", {
          kind: "fenris",
          x: 0,
          y: -FIELD.y + 1
        });
      }
      emit("wave", {
        n,
        boss: isBoss
      });
      if (fresh && n > 1) emit("spawn", {
        kind: fresh,
        x: run.sheep[0].x,
        y: run.sheep[0].y
      });
    }
    function tick(dt, phase) {
      if (phase === "over") {
        g.vx = g.vy = 0;
        for (const s2 of run.sheep) s2.t += dt;
        return;
      }
      run.barkT = Math.max(0, run.barkT - dt);
      move(dt);
      pickups(dt);
      for (const p of run.pens) p.shut += p.left === 0 ? dt : 0;
      for (const s2 of run.sheep) if (!s2.by) herd(s2, dt, phase);
      apart();
      for (const w of run.wolves) if (w.mode === "out") {
        w.x += w.vx * dt;
        w.y += w.vy * dt;
        w.gone += dt;
      }
      run.wolves = run.wolves.filter((w) => w.mode !== "out" || w.gone < 0.8);
      if (phase !== "fight") return;
      home();
      if ((wolfT -= dt) < 0 && run.sheep.some((s2) => s2.kind !== "gold")) {
        wolfT = WAVES.every(run.level) * rng.range(0.8, 1.2) * (run.boss ? 1.5 : 1);
        wolf();
      }
      for (const w of [
        ...run.wolves
      ]) {
        if (w.mode !== "out") prowl(w, dt);
        if (run.phase !== "fight") return;
      }
      if (run.boss) {
        boss(dt);
        if (run.phase !== "fight") return;
      }
      if (!run.boss && !run.sheep.some((s2) => s2.kind !== "gold")) {
        for (const w of run.wolves) if (w.mode !== "out") away(w);
        kit.waveDone();
      }
    }
    function move(dt) {
      let ix = run.input.x, iy = run.input.y;
      g.daze = Math.max(0, g.daze - dt);
      if (run.target) {
        const dx = run.target.x - g.x, dy = run.target.y - g.y, d = hyp(dx, dy), k2 = Math.min(1, d / 0.6);
        ix = d > 0.08 ? dx / d * k2 : 0;
        iy = d > 0.08 ? dy / d * k2 : 0;
      }
      if (g.daze > 0) ix = iy = 0;
      const v = run.speed(), ax = ix * v - g.vx, ay = iy * v - g.vy, a = hyp(ax, ay), lim = DOG.acc * dt, k = a > lim ? lim / a : 1;
      g.vx += ax * k;
      g.vy += ay * k;
      g.x = cl(g.x + g.vx * dt, FIELD.x - 0.1);
      g.y = cl(g.y + g.vy * dt, FIELD.y - 0.1);
      if (hyp(g.vx, g.vy) > 0.5) g.face = Math.atan2(g.vy, g.vx);
    }
    function herd(s2, dt, phase) {
      s2.t += dt;
      s2.born += dt;
      s2.modeT += dt;
      const dx = s2.x - g.x, dy = s2.y - g.y, d = hyp(dx, dy) || 0.01, ux = dx / d, uy = dy / d, pen = run.penOf(s2);
      if (s2.mode === "sleep") {
        s2.vx = s2.vy = 0;
        if (d < 0.8) {
          s2.mode = "";
          emit("wake", {
            x: s2.x,
            y: s2.y
          });
        }
        return;
      }
      if (s2.kind === "ram") {
        if (s2.mode === "" && phase === "fight" && d < RAM.see && s2.modeT > RAM.rest && s2.scared <= 0) {
          s2.mode = "aim";
          s2.modeT = 0;
          emit("tele", {
            x: s2.x,
            y: s2.y
          });
        }
        if (s2.mode === "aim") {
          s2.vx = s2.vy = 0;
          s2.a = Math.atan2(-dy, -dx);
          if (s2.modeT > RAM.aim) {
            s2.mode = "dash";
            s2.modeT = 0;
            s2.vx = Math.cos(s2.a) * RAM.dash;
            s2.vy = Math.sin(s2.a) * RAM.dash;
          }
          return;
        }
        if (s2.mode === "dash") {
          s2.x = cl(s2.x + s2.vx * dt, FIELD.x - s2.r);
          s2.y = cl(s2.y + s2.vy * dt, FIELD.y - s2.r);
          if (d < s2.r + DOG.r && g.daze <= 0) {
            g.daze = RAM.daze;
            g.vx = s2.vx;
            g.vy = s2.vy;
            s2.mode = "";
            s2.modeT = 0;
            emit("butt", {
              x: g.x,
              y: g.y
            });
          }
          if (s2.modeT > RAM.time) {
            s2.mode = "";
            s2.modeT = 0;
          }
          return;
        }
      }
      s2.scared = Math.max(0, s2.scared - dt);
      let fx = 0, fy = 0;
      const R2 = DOG.scare, scare = d < R2 ? 1 - d / R2 : 0;
      if (s2.kind === "black") {
        if (d < 4.2 && d > 0.95) {
          fx -= ux * 0.75;
          fy -= uy * 0.75;
        } else if (d <= 0.8) {
          fx += ux * 0.5;
          fy += uy * 0.5;
        }
      } else {
        fx += ux * scare * 2.4;
        fy += uy * scare * 2.4;
      }
      let cx = 0, cy = 0, m = 0;
      for (const o of run.sheep) if (o !== s2 && !o.by && o.key === s2.key && o.kind !== "black") {
        const e = hyp(o.x - s2.x, o.y - s2.y);
        if (e < FLOCK.near) {
          cx += o.x - s2.x;
          cy += o.y - s2.y;
          m++;
        }
      }
      if (m && s2.kind !== "black") {
        const e = hyp(cx, cy) || 1, k2 = (0.22 + scare * 0.5) * (1 + 0.5 * lv("calm"));
        fx += cx / e * k2;
        fy += cy / e * k2;
      }
      if (s2.kind === "gold") {
        fx += ux * scare * 1.5;
        fy += uy * scare * 1.5;
      }
      if (pen) {
        const ex = pen.x + pen.dx * 0.8 - s2.x, ey = pen.y + pen.dy * 0.8 - s2.y, e = hyp(ex, ey) || 1, rr2 = 1.9 + 0.5 * lv("bell");
        if (e < rr2) {
          fx += ex / e * (0.95 + 0.25 * lv("bell"));
          fy += ey / e * (0.95 + 0.25 * lv("bell"));
        }
      }
      const quiet = scare === 0 && s2.scared <= 0;
      if (quiet) {
        if (s2.modeT > 2.2) {
          s2.modeT = 0;
          s2.a = rng.range(0, 6.283);
        }
        const k2 = Math.sin(s2.t * 0.9) > 0.2 ? 0.3 : 0;
        fx += Math.cos(s2.a) * k2;
        fy += Math.sin(s2.a) * k2;
      }
      const wx = FIELD.x - Math.abs(s2.x), wy = FIELD.y - Math.abs(s2.y);
      if (wx < 0.8 && !nearGate(s2, pen, 1)) {
        fx -= Math.sign(s2.x) * (0.8 - wx) * 2.2;
        if (scare > 0.1) fy += Math.sign(dy || 1) * 0.5;
      }
      if (wy < 0.8 && !nearGate(s2, pen, 0)) {
        fy -= Math.sign(s2.y) * (0.8 - wy) * 2.2;
        if (scare > 0.1) fx += Math.sign(dx || 1) * 0.5;
      }
      const trots = s2.kind === "black" && d < 4.2 && d > 0.95;
      const top = (trots ? 2.7 : quiet ? FLOCK.calm + (pen && nearGate(s2, pen) ? 1.1 : 0) : FLOCK.flee * Math.min(1, 0.35 + scare * 1.4 + s2.scared)) * s2.v, f = hyp(fx, fy), k = f > 1 ? 1 / f : 1, q = Math.min(1, FLOCK.acc * dt);
      s2.vx += (fx * k * top - s2.vx) * q;
      s2.vy += (fy * k * top - s2.vy) * q;
      s2.x += s2.vx * dt;
      s2.y += s2.vy * dt;
      if (Math.abs(s2.vx) > 0.2) s2.face = Math.sign(s2.vx);
      const open = pen && nearGate(s2, pen);
      if (!open) {
        s2.x = cl(s2.x, FIELD.x - s2.r * 0.8);
        s2.y = cl(s2.y, FIELD.y - s2.r * 0.8);
      }
      if (s2.kind === "gold" && s2.born > 16) {
        s2.away = true;
        emit("puff", {
          x: s2.x,
          y: s2.y
        });
      }
    }
    function nearGate(s2, p, axis) {
      if (!p) return false;
      if (axis === 1 && !p.dx) return false;
      if (axis === 0 && !p.dy) return false;
      const w = run.gate();
      return p.dx ? Math.abs(s2.y - p.y) < w && (s2.x - p.x) * p.dx > -1.1 : Math.abs(s2.x - p.x) < w && (s2.y - p.y) * p.dy > -1.1;
    }
    function apart() {
      const S3 = run.sheep;
      for (let i = 0; i < S3.length; i++) for (let j = i + 1; j < S3.length; j++) {
        const a = S3[i], b = S3[j];
        if (a.by || b.by) continue;
        const dx = b.x - a.x, dy = b.y - a.y, m = (a.r + b.r) * 0.95, d2 = dx * dx + dy * dy;
        if (d2 >= m * m || !d2) continue;
        const d = Math.sqrt(d2), q = (m - d) / d * 0.35;
        if (a.mode !== "sleep") {
          a.x -= dx * q;
          a.y -= dy * q;
        }
        if (b.mode !== "sleep") {
          b.x += dx * q;
          b.y += dy * q;
        }
      }
    }
    function home() {
      for (const s2 of run.sheep) {
        if (s2.by || s2.mode === "dash") continue;
        const p = run.penOf(s2);
        if (!p || !nearGate(s2, p) || (s2.x - p.x) * p.dx + (s2.y - p.y) * p.dy < 0.05) continue;
        s2.in = true;
        run.stats.kos++;
        run.home++;
        const combo = kit.bump(), pts = add(SHEEP[s2.kind].pts * kit.times());
        emit("home", {
          x: p.x,
          y: p.y,
          kind: s2.kind,
          key: s2.key,
          pts,
          combo,
          dx: p.dx,
          dy: p.dy
        });
        if (s2.kind !== "gold" && --p.left === 0) {
          run.stats.locks++;
          emit("lock", {
            x: p.x - p.dx,
            y: p.y - p.dy,
            key: p.key,
            pts: add(100 * kit.times())
          });
          const q = extra.next();
          if (q < 0.42) drop(cl(p.x - p.dx * 1.7, 3.6), cl(p.y - p.dy * 1.7, 6), q < 0.2 ? "find" : q < 0.27 && run.hearts < 3 ? "heart" : "star");
        }
      }
      run.sheep = run.sheep.filter((s2) => !s2.in && !s2.away);
    }
    function wolf() {
      const s2 = extra.next() < 0.5 ? -1 : 1, side = rng.next() < 0.6, x = side ? s2 * (FIELD.x + 0.9) : rng.range(-3, 3), y = side ? rng.range(-5.5, 5.5) : s2 * (FIELD.y + 0.9);
      const w = {
        id: id++,
        kind: "wolf",
        x,
        y,
        vx: 0,
        vy: 0,
        r: WOLF.r,
        mode: "hunt",
        t: rng.range(0, 5),
        born: 0,
        prey: null,
        v: WOLF.v * WAVES.speed(run.level),
        hx: x,
        hy: y
      };
      run.wolves.push(w);
      emit("spawn", {
        kind: "wolf",
        x: cl(x, FIELD.x - 0.3),
        y: cl(y, FIELD.y - 0.3)
      });
      emit("howl", {
        x,
        y
      });
    }
    function prowl(w, dt) {
      w.t += dt;
      w.born += dt;
      const d = hyp(g.x - w.x, g.y - w.y);
      if (d < WOLF.r + DOG.r && g.daze <= 0) {
        chase(w, "dog");
        return;
      }
      if (w.mode === "carry") {
        const s2 = w.prey, dx2 = w.hx - w.x, dy2 = w.hy - w.y, e2 = hyp(dx2, dy2) || 1, v = w.v * WOLF.carry * (1 - 0.12 * lv("lamp"));
        w.x += dx2 / e2 * v * dt;
        w.y += dy2 / e2 * v * dt;
        s2.x = w.x;
        s2.y = w.y - 0.42;
        s2.t += dt;
        if (e2 < 0.2) {
          run.sheep = run.sheep.filter((q) => q !== s2);
          const p = run.penOf(s2);
          if (p && s2.kind !== "gold") {
            p.left--;
            p.all--;
            run.all--;
          }
          w.mode = "out";
          w.gone = 0.7;
          w.prey = null;
          const ok = s2.kind !== "gold" && kit.hurt({
            x: cl(w.x, FIELD.x - 0.5),
            y: cl(w.y, FIELD.y - 0.5),
            kind: "wolf"
          });
          if (!ok) emit("puff", {
            x: w.x,
            y: w.y
          });
        }
        return;
      }
      let m = null, best = 1e9;
      for (const s2 of run.sheep) if (!s2.by && s2.mode !== "dash") {
        const e2 = hyp(s2.x - w.x, s2.y - w.y) - Math.min(3, hyp(s2.x - g.x, s2.y - g.y)) * 0.6 + (s2.kind === "gold" ? 4 : 0) + (s2 === w.prey ? -1.5 : 0);
        if (e2 < best) {
          best = e2;
          m = s2;
        }
      }
      w.prey = m;
      if (!m) {
        away(w);
        return;
      }
      const dx = m.x - w.x, dy = m.y - w.y, e = hyp(dx, dy) || 1;
      let vx = dx / e * w.v, vy = dy / e * w.v;
      if (d < 1.9) {
        vx += (w.x - g.x) / d * 1.5;
        vy += (w.y - g.y) / d * 1.5;
      }
      w.vx += (vx - w.vx) * Math.min(1, 5 * dt);
      w.vy += (vy - w.vy) * Math.min(1, 5 * dt);
      w.x += w.vx * dt;
      w.y += w.vy * dt;
      if (e < w.r + m.r * 0.7) {
        w.mode = "carry";
        m.by = w;
        m.mode = "";
        const a = [
          [
            FIELD.x + 0.9,
            w.y
          ],
          [
            -FIELD.x - 0.9,
            w.y
          ],
          [
            w.x,
            FIELD.y + 0.9
          ],
          [
            w.x,
            -FIELD.y - 0.9
          ]
        ].sort((p, q) => hyp(p[0] - w.x, p[1] - w.y) - hyp(q[0] - w.x, q[1] - w.y));
        [w.hx, w.hy] = a[0];
        if (hyp(w.hx - w.x, w.hy - w.y) < 2.6) [w.hx, w.hy] = a[1];
        emit("grab", {
          x: w.x,
          y: w.y
        });
      }
    }
    function away(w) {
      if (w.prey) {
        w.prey.by = null;
        w.prey.scared = 0.6;
        w.prey = null;
      }
      const dx = w.x - g.x, dy = w.y - g.y, d = hyp(dx, dy) || 1;
      w.mode = "out";
      w.gone = 0;
      w.vx = dx / d * 12;
      w.vy = dy / d * 12;
    }
    function chase(w, by) {
      const saved = w.mode === "carry";
      away(w);
      run.stats.wolves++;
      emit("ko", {
        kind: "wolf",
        x: w.x,
        y: w.y,
        combo: kit.bump(),
        pts: add(WOLF.pts * (saved ? 1.5 : 1) * kit.times()),
        saved,
        by
      });
      if (extra.next() < 0.08) drop(cl(w.x, 3.8), cl(w.y, 6.4), "star");
    }
    run.barkNow = () => {
      if (run.barkT > 0 || g.daze > 0 || run.phase !== "fight" && run.phase !== "intro") return false;
      run.barkT = run.rest();
      const R2 = run.barkR();
      emit("bark", {
        x: g.x,
        y: g.y,
        r: R2
      });
      for (const s2 of run.sheep) {
        if (s2.by) continue;
        const dx = s2.x - g.x, dy = s2.y - g.y, d = hyp(dx, dy) || 1;
        if (d < R2) {
          if (s2.mode === "sleep") {
            s2.mode = "";
            emit("wake", {
              x: s2.x,
              y: s2.y
            });
          }
          if (s2.mode === "aim" || s2.mode === "dash") {
            s2.mode = "";
            s2.modeT = 0;
          }
          s2.scared = 0.75;
          if (s2.kind !== "black") {
            s2.vx = dx / d * 6;
            s2.vy = dy / d * 6;
          }
        }
      }
      if (run.phase === "fight") {
        for (const w of [
          ...run.wolves
        ]) if (w.mode !== "out" && hyp(w.x - g.x, w.y - g.y) < R2 + 0.35 * lv("fear") + 0.3) chase(w, "bark");
      }
      const b = run.boss;
      if (b && b.mode === "stun" && hyp(b.x - g.x, b.y - g.y) < R2 + b.r) knock(1, "bark");
      return true;
    };
    function boss(dt) {
      const b = run.boss;
      b.t += dt;
      b.modeT += dt;
      b.lit = Math.max(0, b.lit - dt);
      b.cool = Math.max(0, b.cool - dt);
      const dx = g.x - b.x, dy = g.y - b.y, d = hyp(dx, dy) || 1;
      if (b.mode === "prowl") {
        const a = b.t * 0.55, tx = Math.cos(a) * 3.1, ty = Math.sin(a) * 4.6, ex = tx - b.x, ey = ty - b.y, e = hyp(ex, ey) || 1, v = BOSS.v * WAVES.speed(run.level);
        b.x += ex / e * Math.min(v, e * 3) * dt;
        b.y += ey / e * Math.min(v, e * 3) * dt;
        b.a = Math.atan2(dy, dx);
        if (b.modeT > BOSS.prowl) {
          b.mode = "aim";
          b.modeT = 0;
          emit("tele", {
            x: b.x,
            y: b.y,
            boss: true
          });
        }
      } else if (b.mode === "aim") {
        if (b.modeT < BOSS.aim * 0.6) b.a = Math.atan2(dy, dx);
        if (b.modeT > BOSS.aim) {
          b.mode = "dash";
          b.modeT = 0;
          const v = BOSS.dash * Math.min(1.5, WAVES.speed(run.level));
          b.vx = Math.cos(b.a) * v;
          b.vy = Math.sin(b.a) * v;
          emit("dash", {
            x: b.x,
            y: b.y
          });
        }
      } else if (b.mode === "dash") {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.modeT > BOSS.time || Math.abs(b.x) > FIELD.x - 0.4 || Math.abs(b.y) > FIELD.y - 0.4) {
          b.x = cl(b.x, FIELD.x - 0.4);
          b.y = cl(b.y, FIELD.y - 0.4);
          b.mode = "stun";
          b.modeT = 0;
          emit("crash", {
            x: b.x,
            y: b.y
          });
        }
      } else if (b.modeT > BOSS.stun) {
        b.mode = "prowl";
        b.modeT = 0;
      }
      if (b.mode === "stun") {
        if (d < b.r + DOG.r + 0.1) knock(1, "dog");
      } else if (d < b.r + DOG.r * 0.8) {
        if (b.mode === "dash") {
          if (g.daze <= 0 && kit.hurt({
            x: g.x,
            y: g.y,
            kind: "fenris"
          })) {
            g.daze = 0.35;
            g.vx = dx / d * 9;
            g.vy = dy / d * 9;
          }
        } else {
          g.vx += dx / d * 60 * dt;
          g.vy += dy / d * 60 * dt;
        }
      }
      if (b.mode === "dash" || b.mode === "prowl") {
        for (const s2 of run.sheep) if (!s2.by && hyp(s2.x - b.x, s2.y - b.y) < b.r + 1.2) {
          const e = hyp(s2.x - b.x, s2.y - b.y) || 1;
          s2.vx += (s2.x - b.x) / e * 14 * dt;
          s2.vy += (s2.y - b.y) / e * 14 * dt;
          s2.scared = Math.max(s2.scared, 0.3);
        }
      }
    }
    function knock(n, by) {
      const b = run.boss;
      if (b.cool > 0) return;
      b.cool = 0.7;
      b.hp -= n;
      b.lit = 0.2;
      emit("bosshit", {
        x: b.x,
        y: b.y,
        by,
        hp: b.hp / b.max
      });
      if (b.hp > 0) {
        b.modeT = Math.max(b.modeT, BOSS.stun - 0.5);
        return;
      }
      run.boss = null;
      run.stats.bosses++;
      emit("ko", {
        kind: "fenris",
        boss: true,
        x: b.x,
        y: b.y,
        combo: kit.bump(3),
        pts: add(BOSS.pts)
      });
      for (const w of [
        ...run.wolves
      ]) if (w.mode !== "out") chase(w, "bark");
      drop(cl(b.x - 0.6, 3.6), cl(b.y, 6), "heart");
      drop(cl(b.x + 0.6, 3.6), cl(b.y, 6), "find");
    }
    function drop(x, y, what) {
      run.items.push({
        id: id++,
        what,
        x,
        y,
        t: 0
      });
    }
    function pickups(dt) {
      for (const i of run.items) {
        i.t += dt;
        const dx = g.x - i.x, dy = g.y - i.y, d = hyp(dx, dy);
        if (i.t > 0.35 && d < 1.8) {
          i.x += dx / d * 7 * dt;
          i.y += dy / d * 7 * dt;
        }
        if (i.t > 0.35 && d < 0.6) {
          i.done = true;
          if (i.what === "find") kit.find(i.x, i.y);
          else if (i.what === "heart" && kit.heal()) emit("heal", {
            x: i.x,
            y: i.y
          });
          else emit("star", {
            x: i.x,
            y: i.y,
            pts: add(120)
          });
        }
        if (i.t > 12) i.done = true;
      }
      run.items = run.items.filter((i) => !i.done);
    }
    function revive() {
      for (const w of [
        ...run.wolves
      ]) if (w.mode !== "out") away(w);
      wolfT = 5;
      if (run.boss) {
        run.boss.mode = "stun";
        run.boss.modeT = 0;
      }
    }
    kit.begin();
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/core/bot.js
  var KIND = {
    good: {
      think: 0.07,
      err: 0.05,
      eye: 1
    },
    casual: {
      think: 0.2,
      err: 0.45,
      eye: 0.5
    },
    novice: {
      think: 0.42,
      err: 1,
      eye: 0.12
    },
    wild: {
      think: 0.4
    },
    idle: {
      think: 9
    }
  };
  var BOTS = Object.keys(KIND);
  var WANT = [
    "heart",
    "voice",
    "gates",
    "breath",
    "paws",
    "bell",
    "lamp",
    "fear",
    "calm"
  ];
  var hyp2 = Math.hypot;
  var cl2 = (v, m) => Math.max(-m, Math.min(m, v));
  function createBot(kind = "good", seed = 1) {
    const K2 = KIND[kind] || KIND.good, rng = createRng(hashSeed(seed, kind));
    let wait = 0, prey = null, seen = /* @__PURE__ */ new Map();
    function go(run, x, y, around = null) {
      const g = run.dog;
      let dx = x - g.x, dy = y - g.y;
      const d = hyp2(dx, dy);
      if (around && d > 0.5) for (const s2 of around) {
        const ex = s2.x - g.x, ey = s2.y - g.y, e = hyp2(ex, ey);
        if (e < 2 && ex * dx + ey * dy > 0) {
          const c = ex * dy - ey * dx, k2 = (2 - e) * 0.9;
          dx += (c > 0 ? ey : -ey) / e * -k2 * -1;
          dy += (c > 0 ? -ex : ex) / e * -k2 * -1;
        }
      }
      const k = Math.min(1, d / 0.7), m = hyp2(dx, dy) || 1;
      run.steer(dx / m * k + rng.gauss() * K2.err * 0.4, dy / m * k + rng.gauss() * K2.err * 0.4);
    }
    return {
      kind,
      act(run, dt) {
        if (run.phase === "choose") {
          pickCard(run, WANT, kind === "good" || kind === "casual", rng);
          return;
        }
        if ((wait -= dt) > 0) return;
        wait = K2.think * rng.range(0.8, 1.2);
        if (kind === "idle") {
          run.steer(0, 0);
          return;
        }
        if (kind === "wild") {
          const a = rng.range(0, 6.2832);
          run.steer(Math.cos(a), Math.sin(a));
          if (rng.chance(0.2)) run.barkNow();
          return;
        }
        const g = run.dog, b = run.boss;
        if (b) {
          const d2 = hyp2(b.x - g.x, b.y - g.y);
          if (b.mode === "stun") {
            if (d2 < run.barkR() + 0.5 && run.barkT <= 0 && kind !== "novice") run.barkNow();
            go(run, b.x, b.y);
            return;
          }
          if (b.mode === "aim" && b.modeT > 0.35 || b.mode === "dash") {
            const px = g.x - b.x, py = g.y - b.y, off = -px * Math.sin(b.a) + py * Math.cos(b.a), al = px * Math.cos(b.a) + py * Math.sin(b.a);
            if (al > -1 && Math.abs(off) < 1.7 && rng.chance(0.4 + 0.6 * K2.eye)) {
              const s2 = off >= 0 ? 1 : -1, x2 = -Math.sin(b.a) * s2, y2 = Math.cos(b.a) * s2;
              run.steer(x2 - g.x * 0.12, y2 - g.y * 0.08);
              return;
            }
          }
          if (b.mode === "prowl" && d2 < 2.4) {
            run.steer((g.x - b.x) / d2 - g.x * 0.15, (g.y - b.y) / d2 - g.y * 0.1);
            return;
          }
        }
        let w = null, best = 1e9;
        for (const q of run.wolves) {
          if (q.mode === "out") {
            seen.delete(q.id);
            continue;
          }
          if (!seen.has(q.id)) seen.set(q.id, run.t + (1 - K2.eye) * rng.range(0.6, 2));
          if (run.t < seen.get(q.id)) continue;
          const near2 = q.prey ? hyp2(q.prey.x - q.x, q.prey.y - q.y) : 9, d2 = hyp2(q.x - g.x, q.y - g.y);
          const val = d2 + (q.mode === "carry" ? -5 : near2 * 0.8);
          if (val < best && (q.mode === "carry" || near2 < 4.2)) {
            best = val;
            w = q;
          }
        }
        if (w) {
          const d2 = hyp2(w.x - g.x, w.y - g.y);
          if (d2 < run.barkR() && run.barkT <= 0 && rng.chance(K2.eye)) run.barkNow();
          go(run, w.x + w.vx * 0.15, w.y + w.vy * 0.15);
          return;
        }
        const S3 = run.sheep.filter((s2) => !s2.by && s2.kind !== "gold");
        if (!S3.length) {
          run.steer(-g.x * 0.3, -g.y * 0.3);
          return;
        }
        if (!prey || !S3.some((s2) => s2.key === prey.key) || rng.chance(0.01)) prey = kind === "novice" ? S3.reduce((m, s2) => hyp2(s2.x - g.x, s2.y - g.y) < hyp2(m.x - g.x, m.y - g.y) ? s2 : m) : S3.reduce((m, s2) => S3.filter((o) => o.key === s2.key).length < S3.filter((o) => o.key === m.key).length ? s2 : m);
        const mine = S3.filter((s2) => s2.key === prey.key), pen = run.penOf(mine[0]);
        if (!pen) return;
        const asleep = mine.find((s2) => s2.mode === "sleep"), black = mine.find((s2) => s2.kind === "black"), F = mine.filter((s2) => s2.mode !== "sleep" && s2.kind !== "black");
        if (!F.length && black) {
          const d2 = hyp2(black.x - g.x, black.y - g.y);
          if (d2 > 2.4) go(run, black.x, black.y);
          else go(run, pen.x - pen.dx * 0.1, pen.y - pen.dy * 0.1);
          return;
        }
        if (!F.length && asleep) {
          go(run, asleep.x, asleep.y);
          if (hyp2(asleep.x - g.x, asleep.y - g.y) < run.barkR() * 0.7) run.barkNow();
          return;
        }
        let cx = 0, cy = 0;
        for (const s2 of F) {
          cx += s2.x / F.length;
          cy += s2.y / F.length;
        }
        const far = F.reduce((m, s2) => hyp2(s2.x - cx, s2.y - cy) > hyp2(m.x - cx, m.y - cy) ? s2 : m), spread = hyp2(far.x - cx, far.y - cy), loose = spread > 1.1 + F.length * 0.1 && kind !== "novice";
        const near = F.reduce((m, s2) => hyp2(s2.x - g.x, s2.y - g.y) < hyp2(m.x - g.x, m.y - g.y) ? s2 : m), one = loose ? far : kind === "novice" ? near : F.reduce((m, s2) => hyp2(s2.x - pen.x, s2.y - pen.y) > hyp2(m.x - pen.x, m.y - pen.y) ? s2 : m);
        const tx = loose ? cx : pen.x + pen.dx * 0.5, ty = loose ? cy : pen.y + pen.dy * 0.5, ax = one.x * 0.7 + cx * 0.3 * 1, ay = one.y * 0.7 + cy * 0.3, dx = ax - tx, dy = ay - ty, d = hyp2(dx, dy) || 1, back = 1.25 + rng.gauss() * K2.err * 0.5;
        const x = cl2(one.x + dx / d * back, FIELD.x - 0.1), y = cl2(one.y + dy / d * back, FIELD.y - 0.1), dog = hyp2(x - g.x, y - g.y);
        go(run, x, y, dog > 1.2 ? F : null);
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/meta/rivals.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/meta/ads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/flow.js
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
    function play2(m = "endless", test = null) {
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
        const list = run.events.splice(0);
        spec.handle(list, run);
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
      play: play2,
      resume,
      togglePause,
      advance,
      render,
      measure,
      acceptOffer,
      declineOffer,
      doubleCoins,
      restart: () => {
        if (state === "over") leaveOver(() => play2(mode));
        else play2(mode);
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/action.js
  function createCommon({ store, music, sfx, renderer, particles: P, hud }, fx, S3) {
    const introduce = (id) => {
      const s2 = store.data.intro;
      if (id === S3.first || s2[id]) return;
      s2[id] = 1;
      hud.card(renderer.icon(id), t("new." + id), t(`new.${id}.t`));
    };
    const num = (e, color = "#fff", size = 0.62) => P.text(e.x, e.y - 0.4, `+${formatNumber(e.pts)}`, color, size);
    return Object.assign((e, run) => {
      switch (e.type) {
        case "wave": {
          const w = worldOf(e.n, WORLDS.length);
          music.setWorld(w);
          music.setBoss(e.boss);
          music.setScene("play");
          hud.banner(e.boss ? t("ban.boss") : t("ban.wave", {
            n: e.n
          }), e.boss ? "red" : "", (e.n - 1) % LEVELS_PER_WORLD === 0 && e.n > 1 ? t("world." + w) : "");
          return true;
        }
        case "spawn":
          introduce(e.kind);
          return true;
        case "bossin":
          introduce(e.kind);
          sfx.boss();
          fx.shake(0.5);
          fx.vibrate(60);
          return true;
        case "ko": {
          const big = e.boss ? 1 : 0;
          sfx.ko(e.combo, big);
          num(e, e.combo >= 10 ? "#ffd23f" : "#fff", 0.52 + Math.min(0.4, e.combo * 0.012) + big * 0.5);
          P.crumbs(e.x, e.y, S3.colors, 7 + big * 40, 7 + big * 6);
          P.ring(e.x, e.y, "#fff", 0.7 + big * 2, 0.25 + big * 0.3);
          if (e.combo && e.combo % 10 === 0) {
            const m = S3.me(run);
            P.text(m.x, m.y - 1, t("pop.combo", {
              n: e.combo
            }), "#ffd23f", 0.85, 1.1);
            sfx.streak(e.combo);
          }
          fx.vibrate(big ? 120 : 14);
          if (big) {
            fx.shake(1);
            fx.flash(0.6);
            fx.slow(0.9, 0.25);
            hud.banner(t("ban.bossdown"), "gold");
            P.confetti(e.x, e.y, 60);
            P.ember(e.x, e.y, 26);
          } else fx.shake(0.1);
          return true;
        }
        case "hurt":
          sfx.hurt();
          hud.hit?.();
          renderer.bump();
          P.ring(e.x, e.y, "#ff5a6a", 1.3, 0.35);
          P.crumbs(e.x, e.y, [
            "#ff5a6a",
            "#fff"
          ], 14, 7);
          fx.shake(0.55);
          fx.slow(0.22, 0.25);
          fx.vibrate(90);
          return true;
        case "block":
          sfx.block();
          P.ring(e.x, e.y, "#7af0ff", 1.5, 0.4);
          P.text(e.x, e.y - 0.8, t("pop.block"), "#7af0ff", 0.6, 1);
          fx.shake(0.25);
          return true;
        case "heal":
          sfx.heal();
          P.text(e.x, e.y - 0.6, t("pop.heart"), "#ff8aa0", 0.7, 1.2);
          P.ring(e.x, e.y, "#ff8aa0", 1.1, 0.4);
          return true;
        case "find":
          sfx.find();
          P.text(e.x, e.y - 0.6, t("album." + e.item), "#8affd0", 0.6, 1.3);
          P.spark(e.x, e.y, "#8affd0", 12, 5);
          return true;
        case "star":
          sfx.star();
          num(e, "#ffd23f", 0.66);
          P.spark(e.x, e.y, "#ffd23f", 12, 6);
          return true;
        case "clear": {
          const m = S3.me(run);
          sfx.clear();
          hud.banner(t("ban.clear"), "gold", e.clean ? t("ban.clean", {
            n: formatNumber(e.clean)
          }) : "");
          P.confetti(m.x, m.y, 46);
          hud.hand(null);
          hud.hint(null);
          fx.slow(0.4, 0.4);
          return true;
        }
        case "card":
          sfx.pick();
          return true;
        case "over":
          sfx.over();
          music.setBoss(false);
          fx.shake(0.7);
          return true;
        case "revive":
          sfx.back();
          hud.banner(t("ban.back"), "gold");
          return true;
        default:
          return false;
      }
    }, {
      introduce,
      num
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/game.js
  var STICK = 58;
  var TAP = 230;
  function createGame(env) {
    const { store, sfx, renderer, particles: P, hud } = env;
    return createFlow(env, (fx) => {
      let grab = null, keys = {
        left: 0,
        right: 0,
        up: 0,
        down: 0
      }, told = {}, walked = 0, barks = 0;
      const mode = () => store.data.settings.controls;
      const common = createCommon(env, fx, {
        first: "sheep",
        me: (run) => run.dog,
        colors: [
          "#fff",
          "#ffd23f",
          "#8a93ae",
          "#ef4a4f"
        ]
      });
      const steer = (run, dx, dy) => {
        if (renderer.size.turned) run.steer(-dy, dx);
        else run.steer(dx, dy);
      };
      const byKeys = (run) => steer(run, keys.right - keys.left, keys.down - keys.up);
      const stop = (run) => {
        grab = null;
        if (run) {
          run.steer(0, 0);
          if (keys.left || keys.right || keys.up || keys.down) byKeys(run);
        }
      };
      const bark = (run) => {
        if (run.barkNow()) barks++;
      };
      const onButton = (p) => {
        const z = renderer.size;
        return p.x > z.w - 92 && p.y > z.h - 92;
      };
      function handle(events, run) {
        for (const e of events) {
          if (e.type === "ko" && !e.boss) sfx.yelp();
          if (common(e, run)) {
            if (e.type === "ko" && e.saved) P.text(e.x, e.y - 0.9, t("pop.saved"), "#9bf08a", 0.55, 1);
            continue;
          }
          switch (e.type) {
            case "bark":
              renderer.bark(e.x, e.y, e.r);
              sfx.bark();
              fx.vibrate?.(8);
              break;
            case "home":
              sfx.home(e.combo, e.kind);
              common.num({
                ...e,
                x: e.x - e.dx * 0.8,
                y: e.y - e.dy * 0.8
              }, e.kind === "gold" ? "#ffd23f" : KEYS[e.key][0], e.combo > 5 ? 0.62 : 0.5);
              P.smoke(e.x, e.y, "#fff", 5, 0.35, 2.5);
              P.spark(e.x, e.y, KEYS[e.key][1], 8, 5);
              break;
            case "lock":
              sfx.lock();
              common.num(e, "#9bf08a", 0.7);
              P.ring(e.x, e.y, KEYS[e.key][1], 1.7, 0.45);
              P.confetti?.(e.x, e.y);
              break;
            case "howl":
              sfx.howl();
              break;
            case "grab":
              sfx.grab();
              P.crumbs(e.x, e.y - 0.4, [
                "#fff",
                "#ffe"
              ], 8, 4);
              if (store.data.best.level < 5) hud.hint(t("hint.save"), 2.4);
              break;
            case "wake":
              sfx.wake();
              P.text(e.x, e.y - 0.7, "!", "#fff", 0.7, 0.5);
              break;
            case "tele":
              sfx.warn();
              break;
            case "butt":
              sfx.butt();
              fx.shake(0.4);
              P.crumbs(e.x, e.y, [
                "#ffe14a",
                "#fff"
              ], 10, 6);
              break;
            case "dash":
              sfx.dash();
              P.smoke(e.x, e.y, "#fff", 8, 0.6, 4);
              break;
            case "crash":
              sfx.thud();
              fx.shake(0.55);
              P.smoke(e.x, e.y, "#fff", 12, 0.7, 5);
              if (store.data.best.level < 9) hud.hint(t("hint.stun"), 2.2);
              break;
            case "bosshit":
              sfx.boom(0.4);
              fx.shake(0.4);
              fx.slow(0.1, 0.2);
              P.crumbs(e.x, e.y - 0.5, [
                "#4a4a7c",
                "#fff",
                "#ffe58a"
              ], 14, 8);
              break;
            case "puff":
              sfx.puff();
              P.smoke(e.x, e.y, "#fff", 8, 0.5, 3);
              break;
            default:
          }
        }
      }
      return {
        start(run) {
          keys = {
            left: 0,
            right: 0,
            up: 0,
            down: 0
          };
          stop(run);
          told = {};
          walked = barks = 0;
          renderer.clear();
          P.setTurned(renderer.size.turned);
        },
        handle,
        update(run, dt) {
          P.setTurned(renderer.size.turned);
          const g = run.dog, first = run.tutorial && run.level === 1, z = renderer.size;
          walked += Math.hypot(g.vx, g.vy) * dt;
          if (first && run.phase !== "over" && walked < 5) {
            const q = renderer.toScreen(g.x, g.y);
            hud.hand("circle", q.x, q.y + 74, t("tut." + mode()));
          } else if (first && run.phase === "fight" && run.home >= 2 && !barks) {
            const q = renderer.toScreen(g.x, g.y);
            hud.hand("tap", Math.min(z.w - 60, q.x + 40), Math.min(z.h - 90, q.y + 60), t("tut.bark"));
          } else hud.hand(null);
          if (first && walked >= 5 && !told.push) {
            told.push = 1;
            hud.hint(t("hint.push"), 5);
          }
          if (first && run.home >= 1 && !told.key) {
            told.key = 1;
            hud.hint(t("hint.key"), 3);
          }
          if (first && run.wolves.some((w) => w.mode !== "out") && !told.wolf) {
            told.wolf = 1;
            hud.hint(t("hint.wolf"), 4);
          }
        },
        draw(run, o) {
          renderer.render(run, o);
        },
        pointer(type, p, run) {
          if (type === "hover") return;
          if (type === "down") {
            if (onButton(p) || grab && grab.id !== p.id) {
              bark(run);
              return;
            }
            grab = {
              id: p.id,
              x: p.x,
              y: p.y,
              ox: p.x,
              oy: p.y,
              time: p.time,
              far: 0
            };
            if (mode() === "follow") {
              const q = renderer.toWorld(p.x, p.y), g = run.dog;
              grab.near = Math.hypot(q.x - g.x, q.y - g.y) < 1.4;
              if (!grab.near) run.goto(q.x, q.y);
            }
            return;
          }
          if (!grab || grab.id !== p.id) return;
          if (type === "cancel" || type === "up") {
            const g = grab;
            stop(run);
            if (type === "up" && p.time - g.time < TAP && g.far < 12 && (mode() !== "follow" || g.near)) bark(run);
            return;
          }
          grab.far = Math.max(grab.far, Math.hypot(p.x - grab.ox, p.y - grab.oy));
          if (mode() === "follow") {
            const q = renderer.toWorld(p.x, p.y);
            if (!grab.near || grab.far > 12) run.goto(q.x, q.y);
            return;
          }
          const dx = p.x - grab.x, dy = p.y - grab.y, d = Math.hypot(dx, dy);
          if (d > STICK) {
            grab.x = p.x - dx / d * STICK;
            grab.y = p.y - dy / d * STICK;
          }
          const k = d < 8 ? 0 : 1 / Math.max(d, STICK * 0.55);
          steer(run, dx * k, dy * k);
        },
        key(name, down, run) {
          if (name === "fire") {
            if (down) bark(run);
            return true;
          }
          if (!(name in keys)) return false;
          keys[name] = down ? 1 : 0;
          byKeys(run);
          return true;
        },
        cancel() {
          grab = null;
          keys = {
            left: 0,
            right: 0,
            up: 0,
            down: 0
          };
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
          "tip.behind",
          "tip.bark",
          "tip.wolf"
        ][run.seed % 3]
      };
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOCKSMITH/src/main.js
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
      multi: true,
      // one thumb runs, the other one barks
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
