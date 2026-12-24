// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/meta/common.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/meta/content.js
  var GAME = {
    id: "pinboar",
    name: "PINBOAR",
    logo: [
      "PIN",
      "BOAR"
    ]
  };
  var CONTROL_MODES = [
    "sides",
    "both"
  ];
  var SETTINGS = {};
  var SETTING_TOGGLES = [];
  var WORLDS = [
    "garden",
    "patch",
    "orchard",
    "pond",
    "castle"
  ];
  var LEVELS_PER_WORLD = 4;
  var ITEMS = [
    ...items("fur", {
      brown: "common",
      cocoa: "common",
      slate: "common",
      rust: "rare",
      piggy: "rare",
      moss: "rare",
      snow: "epic",
      plum: "epic",
      gold: "legendary"
    }),
    ...items("hat", {
      none: "common",
      cap: "common",
      beanie: "common",
      straw: "rare",
      party: "rare",
      helmet: "rare",
      band: "epic",
      wizard: "epic",
      crown: "legendary"
    }),
    ...items("flip", {
      wood: "common",
      carrot: "common",
      spade: "rare",
      candy: "rare",
      leek: "epic",
      neon: "epic",
      gold: "legendary"
    }),
    ...nationItems("flip"),
    ...items("trail", {
      dust: "common",
      leaf: "common",
      petal: "rare",
      honey: "rare",
      star: "epic",
      rainbow: "legendary"
    })
  ];
  var DEFAULTS = {
    fur: "fur_brown",
    hat: "hat_none",
    flip: "flip_wood",
    trail: "trail_dust"
  };
  var TRAILS = {
    dust: [
      "#e8d2a8",
      "#fff6e0"
    ],
    leaf: [
      "#8fd14a",
      "#d8f59a"
    ],
    petal: [
      "#ff8ab8",
      "#ffe0ee"
    ],
    honey: [
      "#ffb52a",
      "#fff0a8"
    ],
    star: [
      "#ffe14a",
      "#ffffff"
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
    "flip_carrot",
    "fur_cocoa",
    "trail_leaf",
    "flip_de",
    "hat_beanie",
    "fur_slate",
    "hat_straw",
    "flip_spade",
    "flip_at",
    "trail_petal",
    "fur_rust",
    "hat_party",
    "flip_ch",
    "flip_candy",
    "fur_piggy",
    "hat_helmet",
    "trail_honey",
    "flip_fr",
    "fur_moss",
    "flip_leek",
    "hat_band",
    "fur_snow",
    "trail_star",
    "flip_neon",
    "hat_wizard",
    "fur_plum",
    "trail_rainbow",
    "flip_gold",
    "fur_gold",
    "hat_crown"
  ];
  var ALBUM = [
    {
      title: "world.0",
      items: [
        "acorn",
        "clover",
        "snailshell",
        "truffle"
      ]
    },
    {
      title: "world.1",
      items: [
        "pea",
        "beet",
        "pumpkin",
        "goldcarrot"
      ]
    },
    {
      title: "world.2",
      items: [
        "apple",
        "pear",
        "beehive",
        "birdhouse"
      ]
    },
    {
      title: "world.3",
      items: [
        "lilypad",
        "frog",
        "rod",
        "pearl"
      ]
    },
    {
      title: "world.4",
      items: [
        "key",
        "goblet",
        "shield",
        "gem"
      ]
    }
  ];
  var TASKS = [
    {
      id: "kos",
      base: 35,
      per: 4,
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
      base: 6,
      per: 0.7,
      coins: 90,
      xp: 80,
      max: true
    },
    {
      id: "bumps",
      base: 60,
      per: 5,
      coins: 80,
      xp: 70
    },
    {
      id: "runs",
      base: 3,
      coins: 70,
      xp: 70
    },
    {
      id: "finds",
      base: 2,
      per: 0.3,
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
      id: "bumps500",
      test: (s2) => stat(s2, "bumps") >= 500,
      xp: 200
    },
    {
      id: "pots50",
      test: (s2) => stat(s2, "pots") >= 50,
      xp: 250
    }
  ];
  var RIVALS = [
    {
      id: "one",
      score: 3e3,
      levels: 3,
      coins: 150
    },
    {
      id: "two",
      score: 14e3,
      levels: 8,
      coins: 350
    },
    {
      id: "three",
      score: 5e4,
      levels: 13,
      coins: 800
    }
  ];
  var RIVAL_GROW = 1.5;
  var DAILY = {
    bot: "casual",
    share: 0.8,
    min: 2e3,
    max: 3e4,
    maxTime: 600,
    maxLevel: 14
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/meta/cosmetics.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/meta/save.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/i18n/kit-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/i18n/more-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/i18n/de.js
  var de_default = {
    ...more_de_default,
    "title.first": "Schie\xDF das Wildschwein auf die Gartenzwerge!",
    "title.keys": "Pfeil links und rechts, Leertaste f\xFCr beide",
    "hud.wave": "Welle {n}",
    "set.c.sides": "Links und rechts",
    "set.c.both": "Beide zugleich",
    "set.c.note.sides": "Links tippen hebt den linken Flipper, rechts tippen den rechten.",
    "set.c.note.both": "Ein Tipp irgendwo hebt beide Flipper.",
    "card.twin": "Frischling",
    "card.twin.t": "Ein kleines Wildschwein rollt mit.",
    "card.tusk": "Scharfe Hauer",
    "card.tusk.t": "Jeder Treffer haut st\xE4rker rein.",
    "card.big": "Dicker Brocken",
    "card.big.t": "Walli wird gr\xF6\xDFer und trifft mehr.",
    "card.long": "Lange Flipper",
    "card.long.t": "Die L\xFCcke in der Mitte wird kleiner.",
    "card.mud": "Matschpf\xFCtze",
    "card.mud.t": "F\xE4ngt Walli einmal mehr pro Welle auf.",
    "card.nose": "Zwergennase",
    "card.nose.t": "Walli rollt von selbst zu den Zwergen.",
    "card.slow": "Klebriger Rasen",
    "card.slow.t": "Die Zwerge kommen langsamer voran.",
    "card.spore": "Sporenwolke",
    "card.spore.t": "Jeder dritte Pilztreffer haut Zwerge um.",
    "offer.title.robbed": "TR\xDCFFEL WEG!",
    "offer.text": "Weiter mit 2 Tr\xFCffeln, alle Zwerge m\xFCssen zur\xFCck.",
    "offer.yes": "Weiterflippern",
    "over.robbed": "TR\xDCFFEL WEG!",
    "over.kos": "Zwerge",
    "daily.title": "Gartenrunde des Tages",
    "rival.name": "Zwergenk\xF6nig Guntram",
    "rival.short": "Guntram",
    "rival.one": "Beetw\xE4chter",
    "rival.two": "Heckengraf",
    "rival.three": "Zwergenk\xF6nig",
    "rival.starts": "Guntram poliert seine Krone",
    "rival.out": "{r} blieb bei {n} stehen!",
    "rival.next": "Als N\xE4chstes: {x} mit {n}",
    "ban.rival": "GUNTRAM GESCHLAGEN!",
    "world.0": "Blumengarten",
    "world.1": "Gem\xFCsebeet",
    "world.2": "Obstwiese",
    "world.3": "Teichufer",
    "world.4": "Schlosshof",
    "album.acorn": "Eichel",
    "album.clover": "Gl\xFCcksklee",
    "album.snailshell": "Schneckenhaus",
    "album.truffle": "Riesentr\xFCffel",
    "album.pea": "Erbsenschote",
    "album.beet": "Rote Bete",
    "album.pumpkin": "K\xFCrbis",
    "album.goldcarrot": "Goldene M\xF6hre",
    "album.apple": "Apfel",
    "album.pear": "Birne",
    "album.beehive": "Bienenkorb",
    "album.birdhouse": "Vogelhaus",
    "album.lilypad": "Seerose",
    "album.frog": "Frosch",
    "album.rod": "Angel",
    "album.pearl": "Muschelperle",
    "album.key": "Schl\xFCssel",
    "album.goblet": "Kelch",
    "album.shield": "Wappenschild",
    "album.gem": "Edelstein",
    "slot.fur": "Borsten",
    "slot.flip": "Flipper",
    "slot.trail": "Schweif",
    "item.fur_brown": "Braun",
    "item.fur_cocoa": "Kakao",
    "item.fur_slate": "Schiefer",
    "item.fur_rust": "Rost",
    "item.fur_piggy": "Schweinchenrosa",
    "item.fur_moss": "Moos",
    "item.fur_snow": "Schnee",
    "item.fur_plum": "Pflaume",
    "item.fur_gold": "Gold",
    "item.flip_wood": "Holz",
    "item.flip_carrot": "M\xF6hre",
    "item.flip_spade": "Schaufel",
    "item.flip_candy": "Zuckerstange",
    "item.flip_leek": "Lauch",
    "item.flip_neon": "Neon",
    "item.flip_gold": "Gold",
    "item.trail_dust": "Staub",
    "item.trail_leaf": "Bl\xE4tter",
    "item.trail_petal": "Bl\xFCten",
    "item.trail_honey": "Honig",
    "item.trail_star": "Sternenstaub",
    "item.trail_rainbow": "Regenbogen",
    "task.kos": "Hau {n} Zwerge um",
    "task.bumps": "Triff {n}-mal einen Pilz",
    "task.finds": "Sammle {n} Fundst\xFCcke",
    "task.bosses": "Besiege den Zwergenk\xF6nig {n}-mal",
    "ach.kos100": "100 Zwerge umgehauen",
    "ach.kos1000": "1.000 Zwerge umgehauen",
    "ach.kos5000": "5.000 Zwerge umgehauen",
    "ach.combo1": "12er-Serie",
    "ach.combo2": "30er-Serie",
    "ach.boss1": "Den Zwergenk\xF6nig besiegt",
    "ach.boss25": "25 Zwergenk\xF6nige besiegt",
    "ach.bumps500": "500 Pilze getroffen",
    "ach.pots50": "50 Blument\xF6pfe zerschlagen",
    "ban.boss": "ZWERGENK\xD6NIG!",
    "ban.bossdown": "KRONE WEG!",
    "pop.block": "PLATSCH! Gerettet",
    "pop.heart": "+1 Tr\xFCffel",
    "pop.drain": "Walli ist weg!",
    "pop.robbed": "Geklaut!",
    "pop.jam": "Flipper klemmt!",
    "tut.sides": "Tipp links oder rechts",
    "tut.both": "Tippen hebt die Flipper",
    "hint.gnome": "Lass keinen Zwerg \xFCber die Linie zu den Tr\xFCffeln!",
    "hint.bump": "Pilze schleudern Walli weiter. Das gibt Schwung!",
    "hint.shut": "Von unten h\xE4lt der Deckel dicht. Warte, bis er offen ist!",
    "new.barrow": "Schubkarren-Zwerg",
    "new.barrow.t": "Schnell und im Zickzack unterwegs.",
    "new.lid": "Deckel-Zwerg",
    "new.lid.t": "Von unten gesch\xFCtzt. Triff ihn von oben oder von der Seite!",
    "new.tower": "Zwergenturm",
    "new.tower.t": "Zwei \xFCbereinander: Du brauchst zwei Treffer.",
    "new.digger": "Buddel-Zwerg",
    "new.digger.t": "Unter der Erde trifft ihn nichts. Warte, bis er auftaucht.",
    "new.drummer": "Trommel-Zwerg",
    "new.drummer.t": "Solange er trommelt, laufen alle schneller. Hau ihn zuerst um!",
    "new.king": "Zwergenk\xF6nig",
    "new.king.t": "H\xE4lt er den Deckel vor, prallst du ab. Seine T\xF6pfe klemmen die Flipper fest: Schlag sie kaputt!",
    "tip.hold": "Tipp: Halt den Flipper oben, dann bleibt Walli liegen und du kannst zielen.",
    "tip.shroom": "Tipp: Schie\xDF zwischen die Pilze, dort trifft Walli viele Zwerge auf einmal.",
    "tip.late": "Tipp: Spitze des Flippers schie\xDFt zur anderen Seite, der Ansatz steil nach oben."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/i18n/kit-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/i18n/more-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/i18n/en.js
  var en_default = {
    ...more_en_default,
    "title.first": "Shoot the boar at the garden gnomes!",
    "title.keys": "Left and right arrow, space for both",
    "hud.wave": "Wave {n}",
    "set.c.sides": "Left and right",
    "set.c.both": "Both at once",
    "set.c.note.sides": "Tap left for the left flipper, tap right for the right one.",
    "set.c.note.both": "A tap anywhere lifts both flippers.",
    "card.twin": "Piglet",
    "card.twin.t": "A little boar rolls along.",
    "card.tusk": "Sharp tusks",
    "card.tusk.t": "Every hit packs more punch.",
    "card.big": "Big lump",
    "card.big.t": "Wally gets bigger and hits more.",
    "card.long": "Long flippers",
    "card.long.t": "The gap in the middle gets smaller.",
    "card.mud": "Mud puddle",
    "card.mud.t": "Catches Wally once more per wave.",
    "card.nose": "Nose for gnomes",
    "card.nose.t": "Wally rolls towards the gnomes by himself.",
    "card.slow": "Sticky lawn",
    "card.slow.t": "The gnomes move more slowly.",
    "card.spore": "Spore cloud",
    "card.spore.t": "Every third mushroom hit knocks gnomes over.",
    "offer.title.robbed": "TRUFFLES GONE!",
    "offer.text": "Go on with 2 truffles, all gnomes have to go back.",
    "offer.yes": "Keep flipping",
    "over.robbed": "TRUFFLES GONE!",
    "over.kos": "Gnomes",
    "daily.title": "Garden round of the day",
    "rival.name": "Gnome King Guntram",
    "rival.short": "Guntram",
    "rival.one": "Bed guard",
    "rival.two": "Count of the hedge",
    "rival.three": "Gnome King",
    "rival.starts": "Guntram polishes his crown",
    "rival.out": "{r} stopped at {n}!",
    "rival.next": "Next: {x} with {n}",
    "ban.rival": "GUNTRAM BEATEN!",
    "world.0": "Flower Garden",
    "world.1": "Vegetable Patch",
    "world.2": "Orchard",
    "world.3": "Pond Shore",
    "world.4": "Castle Yard",
    "album.acorn": "Acorn",
    "album.clover": "Lucky clover",
    "album.snailshell": "Snail shell",
    "album.truffle": "Giant truffle",
    "album.pea": "Pea pod",
    "album.beet": "Beetroot",
    "album.pumpkin": "Pumpkin",
    "album.goldcarrot": "Golden carrot",
    "album.apple": "Apple",
    "album.pear": "Pear",
    "album.beehive": "Beehive",
    "album.birdhouse": "Birdhouse",
    "album.lilypad": "Water lily",
    "album.frog": "Frog",
    "album.rod": "Fishing rod",
    "album.pearl": "Pearl",
    "album.key": "Key",
    "album.goblet": "Goblet",
    "album.shield": "Crest shield",
    "album.gem": "Gemstone",
    "slot.fur": "Bristles",
    "slot.flip": "Flippers",
    "slot.trail": "Trail",
    "item.fur_brown": "Brown",
    "item.fur_cocoa": "Cocoa",
    "item.fur_slate": "Slate",
    "item.fur_rust": "Rust",
    "item.fur_piggy": "Piggy pink",
    "item.fur_moss": "Moss",
    "item.fur_snow": "Snow",
    "item.fur_plum": "Plum",
    "item.fur_gold": "Gold",
    "item.flip_wood": "Wood",
    "item.flip_carrot": "Carrot",
    "item.flip_spade": "Spade",
    "item.flip_candy": "Candy cane",
    "item.flip_leek": "Leek",
    "item.flip_neon": "Neon",
    "item.flip_gold": "Gold",
    "item.trail_dust": "Dust",
    "item.trail_leaf": "Leaves",
    "item.trail_petal": "Petals",
    "item.trail_honey": "Honey",
    "item.trail_star": "Stardust",
    "item.trail_rainbow": "Rainbow",
    "task.kos": "Knock over {n} gnomes",
    "task.bumps": "Hit a mushroom {n} times",
    "task.finds": "Collect {n} finds",
    "task.bosses": "Beat the gnome king {n} times",
    "ach.kos100": "100 gnomes knocked over",
    "ach.kos1000": "1,000 gnomes knocked over",
    "ach.kos5000": "5,000 gnomes knocked over",
    "ach.combo1": "Streak of 12",
    "ach.combo2": "Streak of 30",
    "ach.boss1": "Beat the gnome king",
    "ach.boss25": "Beat 25 gnome kings",
    "ach.bumps500": "500 mushrooms hit",
    "ach.pots50": "50 flower pots smashed",
    "ban.boss": "GNOME KING!",
    "ban.bossdown": "CROWN GONE!",
    "pop.block": "SPLAT! Saved",
    "pop.heart": "+1 truffle",
    "pop.drain": "Wally is gone!",
    "pop.robbed": "Stolen!",
    "pop.jam": "Flipper stuck!",
    "tut.sides": "Tap left or right",
    "tut.both": "Tap to lift the flippers",
    "hint.gnome": "Let no gnome cross the line to the truffles!",
    "hint.bump": "Mushrooms fling Wally on. More speed!",
    "hint.shut": "The lid blocks from below. Wait until he opens it!",
    "new.barrow": "Wheelbarrow gnome",
    "new.barrow.t": "Fast and zigzagging.",
    "new.lid": "Lid gnome",
    "new.lid.t": "Protected from below. Hit him from above or from the side!",
    "new.tower": "Gnome tower",
    "new.tower.t": "Two on top of each other: you need two hits.",
    "new.digger": "Digger gnome",
    "new.digger.t": "Nothing hits him underground. Wait until he comes up.",
    "new.drummer": "Drummer gnome",
    "new.drummer.t": "While he drums, everybody runs faster. Knock him over first!",
    "new.king": "Gnome King",
    "new.king.t": "With his lid up you bounce off. His pots jam the flippers: smash them!",
    "tip.hold": "Tip: Hold a flipper up and Wally comes to rest, so you can aim.",
    "tip.shroom": "Tip: Shoot between the mushrooms, Wally hits many gnomes there.",
    "tip.late": "Tip: The tip of the flipper shoots across, its base shoots straight up."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/core/data.js
  var TABLE = {
    x: 4.3,
    top: -6.2,
    drain: 6.9,
    rail: 3,
    goal: 3.55
  };
  var BALL = {
    r: 0.42,
    g: 9.4,
    max: 16,
    min: 2.2,
    mid: 9
  };
  var FLIP = {
    x: 2.34,
    y: 4.55,
    len: 1.66,
    w: 0.17,
    rest: 0.5,
    up: -0.52,
    tUp: 0.075,
    tDown: 0.13,
    bounce: 0.32
  };
  var BUMP = {
    r: 0.52,
    kick: 8.2,
    pts: 10
  };
  var SPOTS = [
    [
      [
        -2,
        -2.4
      ],
      [
        2,
        -2.4
      ],
      [
        0,
        -0.4
      ]
    ],
    [
      [
        -2.4,
        -0.6
      ],
      [
        2.4,
        -0.6
      ],
      [
        0,
        -3
      ]
    ],
    [
      [
        -1.5,
        -3.2
      ],
      [
        1.5,
        -3.2
      ],
      [
        -2.6,
        0.2
      ],
      [
        2.6,
        0.2
      ]
    ],
    [
      [
        0,
        -2
      ],
      [
        -2.7,
        -3
      ],
      [
        2.7,
        -3
      ]
    ],
    [
      [
        -2.2,
        -1.6
      ],
      [
        2.2,
        -1.6
      ],
      [
        0,
        0.4
      ],
      [
        0,
        -3.8
      ]
    ]
  ];
  var FOES = {
    gnome: {
      r: 0.4,
      v: 0.5,
      hp: 1,
      pts: 50,
      from: 1,
      cost: 1
    },
    barrow: {
      r: 0.44,
      v: 0.95,
      hp: 1,
      pts: 90,
      from: 2,
      cost: 1.4
    },
    lid: {
      r: 0.44,
      v: 0.42,
      hp: 1,
      pts: 120,
      from: 3,
      cost: 1.7
    },
    tower: {
      r: 0.46,
      v: 0.44,
      hp: 2,
      pts: 140,
      from: 5,
      cost: 2
    },
    digger: {
      r: 0.42,
      v: 0.6,
      hp: 1,
      pts: 130,
      from: 6,
      cost: 1.8
    },
    drummer: {
      r: 0.44,
      v: 0.34,
      hp: 2,
      pts: 180,
      from: 7,
      cost: 2.4
    },
    king: {
      r: 0.95,
      v: 0.9,
      hp: 10,
      pts: 1200,
      from: 99,
      cost: 0,
      boss: true
    }
  };
  var KINDS = Object.keys(FOES);
  var DIG = {
    down: 1.7,
    up: 2
  };
  var KING = {
    open: 3.6,
    shut: 1.9,
    pot: 2.5,
    y: -4.3,
    hp: (k) => 6 + 4 * k + 0.8 * k * k
  };
  var POT = {
    v: 2.6,
    r: 0.3,
    jam: 1.7
  };
  var WAVES = {
    boss: 4,
    budget: (n) => 5 + 1.75 * (n - 1) + 0.09 * (n - 1) ** 2,
    gap: (n) => Math.max(0.34, 2.1 - 0.12 * n),
    speed: (n) => 0.8 + 0.038 * (n - 1) + 11e-4 * Math.max(0, n - 10) ** 2,
    hp: (n) => Math.floor(Math.max(0, n - 8) / 7)
  };
  var cardAfter = (n) => n === 1 || n % 2 === 0;
  var CARDS = {
    twin: {
      max: 1
    },
    tusk: {
      max: 4,
      by: 1
    },
    big: {
      max: 3,
      by: 0.07
    },
    long: {
      max: 3,
      by: 0.13
    },
    mud: {
      max: 3
    },
    nose: {
      max: 3,
      by: 5
    },
    slow: {
      max: 4,
      by: 0.08
    },
    spore: {
      max: 3,
      by: 1
    },
    heart: {
      max: 9
    }
  };
  var RUN = {
    hearts: 3,
    maxHearts: 5,
    safe: 1.4,
    reason: "robbed",
    combo: {
      step: 5,
      time: 4.5
    },
    wave: 150,
    intro: 1.1,
    clear: 1.5,
    pay: {
      ko: 0.4,
      xp: 0.9
    },
    stats: {
      bumps: 0,
      pots: 0
    },
    cards: CARDS,
    cardAfter
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/core/run-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/meta/progression.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/core/sim.js
  var hyp = Math.hypot;
  var cl = (v, a, b) => Math.max(a, Math.min(b, v));
  var SUB = 5;
  var RAILS = [
    -1,
    1
  ].map((s2) => [
    s2 * TABLE.x,
    TABLE.rail,
    s2 * FLIP.x,
    FLIP.y
  ]);
  var flipAngle = (f) => FLIP.rest + (FLIP.up - FLIP.rest) * f.u;
  var flipTip = (f, len) => {
    const a = flipAngle(f);
    return [
      f.s * FLIP.x - f.s * Math.cos(a) * len,
      FLIP.y + Math.sin(a) * len
    ];
  };
  function stepFlip(f, dt) {
    const old = f.u, on = f.on && !(f.jam > 0);
    f.u = cl(f.u + (on ? dt / FLIP.tUp : -dt / FLIP.tDown), 0, 1);
    f.w = (f.u - old) * (FLIP.up - FLIP.rest) / dt;
  }
  function line(b, r, x1, y1, x2, y2, w, e, speed) {
    const dx = x2 - x1, dy = y2 - y1, k = cl(((b.x - x1) * dx + (b.y - y1) * dy) / (dx * dx + dy * dy), 0, 1), px = x1 + dx * k, py = y1 + dy * k;
    let nx = b.x - px, ny = b.y - py;
    const d = hyp(nx, ny), m = r + w;
    if (d >= m || !d) return 0;
    nx /= d;
    ny /= d;
    b.x = px + nx * m;
    b.y = py + ny * m;
    const [sx, sy] = speed ? speed(px, py) : [
      0,
      0
    ], vn = (b.vx - sx) * nx + (b.vy - sy) * ny;
    if (vn < 0) {
      b.vx -= (1 + e) * vn * nx;
      b.vy -= (1 + e) * vn * ny;
    }
    return vn < 0 ? -vn : 0;
  }
  function moveBall(b, r, flips, len, dt, hit) {
    b.vy += BALL.g * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (Math.abs(b.x) > TABLE.x - r) {
      const s2 = Math.sign(b.x);
      if (b.y < TABLE.rail + 1) {
        b.x = s2 * (TABLE.x - r);
        if (b.vx * s2 > 0) {
          if (Math.abs(b.vx) > 3) hit?.("wall", b);
          b.vx *= -0.62;
        }
      }
    }
    if (b.y < TABLE.top + r) {
      b.y = TABLE.top + r;
      if (b.vy < 0) {
        if (b.vy < -3) hit?.("wall", b);
        b.vy *= -0.5;
      }
    }
    if (b.y > TABLE.rail - 1) {
      for (const [x1, y1, x2, y2] of RAILS) line(b, r, x1, y1, x2, y2, 0.05, 0.3);
      for (const f of flips) {
        const [tx, ty] = flipTip(f, len), X2 = f.s * FLIP.x, v2 = line(b, r, X2, FLIP.y, tx, ty, FLIP.w, f.u > 0.02 && f.w < 0 ? FLIP.bounce : 0.22, (px, py) => {
          const w = f.w * -f.s;
          return [
            -(py - FLIP.y) * w,
            (px - X2) * w
          ];
        });
        if (v2 > 5 && f.w < 0) hit?.("flip", b, f, v2);
      }
    }
    const v = hyp(b.vx, b.vy);
    if (v > BALL.max) {
      b.vx *= BALL.max / v;
      b.vy *= BALL.max / v;
    }
  }
  function createRun(opts = {}) {
    const kit = createBase(opts, RUN, {
      start,
      tick,
      revive
    }), { run, rng, extra, emit, lv, add } = kit;
    let id = 1, queue = [], gapT = 0, spores = 0;
    Object.assign(run, {
      balls: [],
      foes: [],
      pots: [],
      items: [],
      bumps: [],
      boss: null,
      mud: 0,
      flips: [
        -1,
        1
      ].map((s2) => ({
        s: s2,
        on: 0,
        u: 0,
        w: 0,
        jam: 0
      }))
    });
    run.len = () => FLIP.len + 0.13 * lv("long");
    run.ballR = (b) => (BALL.r + 0.07 * lv("big")) * (b?.small ? 0.78 : 1);
    run.flip = (side, on) => {
      const f = run.flips[side < 0 ? 0 : 1];
      if (on && !f.on) emit("flip", {
        x: f.s * FLIP.x,
        y: FLIP.y,
        s: f.s,
        jam: f.jam > 0
      });
      f.on = on ? 1 : 0;
    };
    const launch = (b, wait = 0.5) => Object.assign(b, {
      x: extra.range(-2.4, 2.4),
      y: TABLE.top + 0.6,
      vx: extra.range(-2, 2),
      vy: 0,
      wait,
      rest: 0
    });
    const herd = () => {
      while (run.balls.length < 1 + lv("twin")) run.balls.push(launch({
        id: id++,
        small: run.balls.length > 0,
        roll: 0
      }, 0.4 + run.balls.length * 0.7));
    };
    function start(n) {
      herd();
      run.foes = run.foes.filter((f) => f.dead);
      run.pots = [];
      run.boss = null;
      queue = [];
      gapT = 0.1;
      run.mud = 1 + lv("mud") + (run.tutorial && n === 1 ? 3 : 0);
      run.bumps = SPOTS[worldOf(n, SPOTS.length)].map(([x, y]) => ({
        x,
        y,
        lit: 0
      }));
      let budget = WAVES.budget(n);
      const isBoss = n % WAVES.boss === 0;
      if (isBoss) budget *= 0.5;
      const fresh = KINDS.find((k) => FOES[k].from === n), pool = KINDS.filter((k) => FOES[k].from <= n);
      while (budget > 0) {
        const k = pool[Math.floor(rng.next() ** 0.9 * pool.length)];
        queue.push(k);
        budget -= FOES[k].cost;
      }
      if (fresh) queue.unshift(fresh);
      if (isBoss) queue.unshift("king");
      emit("wave", {
        n,
        boss: isBoss
      });
    }
    function spawn(kind, x, y = TABLE.top - 0.4, more = {}) {
      const D2 = FOES[kind], n = run.level, hp = D2.boss ? Math.round(KING.hp(n / WAVES.boss)) : D2.hp + (kind === "gnome" || kind === "tower" ? 0 : WAVES.hp(n));
      const f = {
        id: id++,
        kind,
        x,
        y,
        r: D2.r,
        hp,
        max: hp,
        t: rng.range(0, 3),
        born: 0,
        lit: 0,
        cool: 0,
        mode: D2.boss ? "open" : "",
        modeT: 0,
        potT: 1.4,
        dead: false,
        boss: !!D2.boss,
        v: D2.v,
        w: rng.range(-1, 1),
        vx: 0,
        vy: 0,
        ...more
      };
      run.foes.push(f);
      if (f.boss) run.boss = f;
      emit(f.boss ? "bossin" : "spawn", {
        kind,
        x,
        y: Math.max(y, TABLE.top + 0.5)
      });
      return f;
    }
    function tick(dt, phase) {
      for (const b of run.bumps) b.lit = Math.max(0, b.lit - dt);
      if (phase === "over") {
        fly(dt);
        return;
      }
      for (const f of run.flips) f.jam = Math.max(0, f.jam - dt);
      const h = dt / SUB;
      for (let k = 0; k < SUB; k++) {
        for (const f of run.flips) stepFlip(f, h);
        for (const b of run.balls) if (!(b.wait > 0)) {
          roll(b, h);
          if (run.phase === "over") return;
        }
      }
      for (const b of run.balls) {
        if (b.wait > 0) {
          b.wait -= dt;
          if (b.wait <= 0) emit("launch", {
            x: b.x,
            y: b.y
          });
        }
        b.roll += b.vx * dt * 1.6;
        stuck(b, dt);
      }
      fly(dt);
      pickups(dt);
      if (phase !== "fight") return;
      gapT -= dt;
      if (queue.length && (gapT <= 0 || run.foes.every((f) => f.dead || f.boss) && gapT < WAVES.gap(run.level) - 0.7)) {
        const k = queue.shift();
        spawn(k, k === "king" ? 0 : cl(rng.range(-3.6, 3.6), -3.6, 3.6));
        gapT = WAVES.gap(run.level) * (k === "king" ? 2 : 1);
      }
      const beat = run.foes.some((f) => !f.dead && f.kind === "drummer") ? 1.4 : 1, slow = 1 - 0.08 * lv("slow"), V2 = WAVES.speed(run.level) * slow;
      for (const f of run.foes) if (!f.dead) march(f, dt, f.boss ? 1 : V2 * (f.kind === "drummer" ? 1 : beat));
      crowd();
      pots(dt);
      if (run.phase === "fight" && !queue.length && run.foes.every((f) => f.dead)) kit.waveDone();
    }
    function march(f, dt, k) {
      f.t += dt;
      f.born += dt;
      f.lit = Math.max(0, f.lit - dt);
      f.cool = Math.max(0, f.cool - dt);
      f.modeT += dt;
      if (f.boss) {
        f.x = Math.sin(f.t * 0.7) * 2.7;
        f.y += (KING.y - f.y) * Math.min(1, dt * 1.5);
        if (f.mode === "open" ? f.modeT > KING.open : f.modeT > KING.shut) {
          f.mode = f.mode === "open" ? "shut" : "open";
          f.modeT = 0;
          emit(f.mode === "shut" ? "shut" : "gape", {
            x: f.x,
            y: f.y
          });
        }
        if ((f.potT -= dt) < 0) {
          f.potT = Math.max(0.9, KING.pot - 0.03 * run.level);
          run.pots.push({
            id: id++,
            x: f.x,
            y: f.y + 0.7,
            vx: rng.range(-0.8, 0.8),
            vy: POT.v * 0.6,
            t: 0
          });
          emit("pot", {
            x: f.x,
            y: f.y
          });
        }
        return;
      }
      if (f.kind === "digger") {
        if (f.mode === "under" ? f.modeT > DIG.down : f.modeT > DIG.up) {
          f.mode = f.mode === "under" ? "" : "under";
          f.modeT = 0;
          emit("dig", {
            x: f.x,
            y: f.y
          });
        }
      }
      f.vx *= Math.exp(-5 * dt);
      f.vy *= Math.exp(-5 * dt);
      f.y += f.v * k * dt + f.vy * dt;
      f.x += (Math.sin(f.t * (f.kind === "barrow" ? 2.6 : 1.1)) * (f.kind === "barrow" ? 1.6 : 0.25) + f.vx) * dt;
      if (f.y > TABLE.rail - 1.2) f.x += (cl(f.x, -2.4, 2.4) - f.x) * Math.min(1, dt * 1.5);
      f.x = cl(f.x, -TABLE.x + f.r, TABLE.x - f.r);
      if (f.kind !== "digger" || f.mode !== "under") for (const b of run.bumps) {
        const dx = f.x - b.x, dy = f.y - b.y, d = hyp(dx, dy) || 1, m = BUMP.r + f.r;
        if (d < m) {
          f.x = b.x + (dx || 0.1) / d * m;
          f.x += Math.sign(dx || f.w) * dt * 1.2;
          f.y = Math.max(f.y - dt * f.v * k * 0.4, b.y + dy / d * m);
        }
      }
      if (f.y > TABLE.goal) {
        f.dead = f.gone = true;
        f.goneT = 9;
        if (kit.hurt({
          x: f.x,
          y: f.y,
          kind: f.kind
        })) clearLow();
        else emit("puff", {
          x: f.x,
          y: f.y
        });
      }
    }
    function clearLow() {
      for (const f of run.foes) if (!f.dead && !f.boss && f.y > 0.5) f.vy = -9;
    }
    function crowd() {
      const F = run.foes;
      for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) {
        const a = F[i], b = F[j];
        if (a.dead || b.dead || a.boss || b.boss) continue;
        const dx = b.x - a.x, dy = b.y - a.y, m = a.r + b.r, d2 = dx * dx + dy * dy;
        if (d2 >= m * m || !d2) continue;
        const d = Math.sqrt(d2), q = (m - d) / d * 0.4;
        a.x -= dx * q;
        a.y -= dy * q;
        b.x += dx * q;
        b.y += dy * q;
      }
    }
    const noise = (what, b, f, v) => emit(what === "flip" ? "shot" : "tock", {
      x: b.x,
      y: b.y,
      v
    });
    function roll(b, dt) {
      const r = run.ballR(b);
      if (lv("nose") && b.vy < 0 && run.phase === "fight") {
        let m = null, md = 3.5;
        for (const f of run.foes) if (!f.dead && f.y < b.y) {
          const d = Math.abs(f.x - b.x);
          if (d < md) {
            md = d;
            m = f;
          }
        }
        if (m) b.vx += Math.sign(m.x - b.x) * Math.min(1, md) * 5 * lv("nose") * dt;
      }
      moveBall(b, r, run.flips, run.len(), dt, noise);
      for (const m of run.bumps) {
        const dx = b.x - m.x, dy = b.y - m.y, d = hyp(dx, dy) || 1;
        if (d >= BUMP.r + r) continue;
        const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny;
        b.x = m.x + nx * (BUMP.r + r);
        b.y = m.y + ny * (BUMP.r + r);
        if (vn < 0) {
          b.vx -= vn * nx;
          b.vy -= vn * ny;
          b.vx += nx * BUMP.kick;
          b.vy += ny * BUMP.kick;
          m.lit = 0.25;
          run.stats.bumps++;
          const p = add(BUMP.pts);
          emit("bump", {
            x: m.x,
            y: m.y,
            pts: p
          });
          if (lv("spore") && ++spores % 3 === 0) cloud(m.x, m.y);
        }
      }
      if (run.phase === "fight") {
        for (const f of run.foes) if (!f.dead) meet(b, r, f);
      }
      for (const p of run.pots) if (!p.done && hyp(p.x - b.x, p.y - b.y) < r + POT.r) {
        p.done = true;
        run.stats.pots++;
        emit("smash", {
          x: p.x,
          y: p.y,
          pts: add(40)
        });
      }
      if (b.y > TABLE.drain) lost(b);
    }
    function lost(b) {
      launch(b, b.small ? 1.6 : 0.8);
      if (b.small) {
        emit("oops", {
          x: 0,
          y: TABLE.drain - 1
        });
        return;
      }
      if (run.phase !== "fight") return;
      if (run.mud > 0) {
        run.mud--;
        emit("block", {
          x: 0,
          y: 5.4
        });
        return;
      }
      kit.hurt({
        x: 0,
        y: 5.6,
        kind: "drain"
      });
    }
    function stuck(b, dt) {
      b.rest = hyp(b.vx, b.vy) < 0.5 ? (b.rest || 0) + dt : 0;
      if (b.rest > 2.5) {
        b.vx += extra.range(-3, 3);
        b.vy -= 4;
        b.rest = 0;
      }
    }
    function meet(b, r, f) {
      if (f.mode === "under") return;
      const dx = b.x - f.x, dy = b.y - f.y, d = hyp(dx, dy) || 1;
      if (d >= f.r + r) return;
      const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny, v = hyp(b.vx, b.vy);
      const safe = f.kind === "lid" && ny > 0.35 || f.boss && f.mode === "shut" && ny > -0.2;
      if (safe || v < BALL.min || f.cool > 0) {
        b.x = f.x + nx * (f.r + r);
        b.y = f.y + ny * (f.r + r);
        if (vn < 0) {
          b.vx -= 1.75 * vn * nx;
          b.vy -= 1.75 * vn * ny;
        }
        if (safe && f.cool <= 0 && vn < -2) {
          f.cool = 0.15;
          f.vy = -2.5;
          emit("clank", {
            x: f.x + nx * f.r,
            y: f.y + ny * f.r,
            boss: f.boss
          });
        }
        return;
      }
      f.cool = 0.2;
      hurtFoe(f, 1 + (v > BALL.mid ? 1 : 0) + lv("tusk"), -nx, -ny - 0.4, v);
      if (!f.dead || f.boss) {
        b.x = f.x + nx * (f.r + r);
        b.y = f.y + ny * (f.r + r);
        if (vn < 0) {
          b.vx -= 1.8 * vn * nx;
          b.vy -= 1.8 * vn * ny;
        }
      } else {
        b.vx *= 0.9;
        b.vy *= 0.9;
      }
    }
    function cloud(x, y) {
      const r = 1.3 + 0.35 * lv("spore");
      emit("spore", {
        x,
        y,
        r
      });
      for (const f of run.foes) if (!f.dead && f.mode !== "under" && hyp(f.x - x, f.y - y) < r + f.r) hurtFoe(f, 1, f.x - x, f.y - y, 6);
    }
    function hurtFoe(f, dmg, dx, dy, v) {
      f.hp -= f.kind === "tower" ? 1 : dmg;
      f.lit = 0.14;
      emit("hit", {
        x: f.x,
        y: f.y,
        v,
        kind: f.kind,
        boss: f.boss
      });
      if (f.hp > 0) {
        if (!f.boss) {
          f.vy = -5;
          f.vx = dx * 4;
        }
        return;
      }
      const d = hyp(dx, dy) || 1;
      f.dead = true;
      f.goneT = 0;
      f.vx = dx / d * 9;
      f.vy = dy / d * 9;
      f.spin = extra.range(-13, 13);
      run.stats.kos++;
      const combo = kit.bump(), pts = add(FOES[f.kind].pts * kit.times());
      emit("ko", {
        kind: f.kind,
        x: f.x,
        y: f.y,
        pts,
        combo,
        boss: f.boss
      });
      if (f.boss) {
        run.stats.bosses++;
        run.boss = null;
        run.pots = [];
        queue = [];
        for (const o of run.foes) if (!o.dead) hurtFoe(o, 99, o.x - f.x, o.y - f.y, 9);
        drop(f.x - 0.6, f.y, "heart");
        drop(f.x + 0.6, f.y, "find");
      } else {
        const q = extra.next();
        if (q < 0.07) drop(f.x, f.y, "find");
        else if (q < 0.2) drop(f.x, f.y, "star");
        else if (q < 0.215 && run.hearts < 3) drop(f.x, f.y, "heart");
      }
    }
    function fly(dt) {
      for (const f of run.foes) if (f.dead) {
        f.goneT += dt;
        if (!f.boss) {
          f.x += f.vx * dt;
          f.y += f.vy * dt;
          f.vy += 14 * dt;
        }
      }
      run.foes = run.foes.filter((f) => !f.dead || f.goneT < (f.boss ? 1.6 : 0.9));
    }
    function pots(dt) {
      for (const p of run.pots) {
        p.t += dt;
        p.vy += 1.6 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (Math.abs(p.x) > TABLE.x - POT.r) p.vx *= -1;
        for (const f of run.flips) {
          const [tx, ty] = flipTip(f, run.len()), k = cl((p.x - f.s * FLIP.x) / (tx - f.s * FLIP.x), 0, 1);
          if (!p.done && k > 0 && k < 1 && Math.abs(p.y - (FLIP.y + (ty - FLIP.y) * k)) < 0.35) {
            p.done = true;
            f.jam = POT.jam;
            emit("jam", {
              x: p.x,
              y: p.y,
              s: f.s
            });
          }
        }
        if (p.y > TABLE.drain) p.done = true;
      }
      run.pots = run.pots.filter((p) => !p.done);
    }
    function drop(x, y, what) {
      run.items.push({
        id: id++,
        what,
        x: cl(x, -3.8, 3.8),
        y,
        vy: -3,
        t: 0
      });
    }
    function pickups(dt) {
      for (const i of run.items) {
        i.t += dt;
        i.vy = Math.min(1.5, i.vy + 6 * dt);
        i.y += i.vy * dt;
        if (i.y > TABLE.rail) i.x += (cl(i.x, -1.4, 1.4) - i.x) * dt * 2;
        if (i.t > 0.3) {
          for (const b of run.balls) if (!(b.wait > 0) && hyp(i.x - b.x, i.y - b.y) < run.ballR(b) + 0.55) {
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
            break;
          }
        }
        if (i.y > TABLE.drain) i.done = true;
      }
      run.items = run.items.filter((i) => !i.done);
    }
    function revive() {
      run.pots = [];
      for (const f of run.foes) if (!f.dead && !f.boss) f.y = Math.min(f.y, -2.5);
      for (const b of run.balls) launch(b, 0.6);
      for (const f of run.flips) f.jam = 0;
    }
    kit.begin();
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/render/palette.js
  var INK = "#2c1a10";
  var WORLD = {
    garden: {
      ground: [
        "#8fcf52",
        "#7fc148"
      ],
      patch: "#a5de66",
      wood: "#b9783f",
      side: "#7c4a24",
      hedge: "#3f8f3a",
      far: "#2f7332",
      bloom: [
        "#ff6f91",
        "#fff3a0"
      ],
      cap: "#f0443c"
    },
    patch: {
      ground: [
        "#b98452",
        "#a87446"
      ],
      patch: "#c99664",
      wood: "#d8a25a",
      side: "#94602c",
      hedge: "#6aa53a",
      far: "#497c2c",
      bloom: [
        "#ff9a2e",
        "#ffe14a"
      ],
      cap: "#ff8a1e"
    },
    orchard: {
      ground: [
        "#b9cf56",
        "#a9c04a"
      ],
      patch: "#cfe070",
      wood: "#a65d3c",
      side: "#6e3720",
      hedge: "#d8622e",
      far: "#a63f22",
      bloom: [
        "#ffb03a",
        "#ff5a3a"
      ],
      cap: "#c9362e"
    },
    pond: {
      ground: [
        "#5fc2b0",
        "#50b3a4"
      ],
      patch: "#7ad6c2",
      wood: "#8f9a5a",
      side: "#5a6434",
      hedge: "#2f8f7a",
      far: "#1f6c62",
      bloom: [
        "#ffb0dc",
        "#ffffff"
      ],
      cap: "#e05a9a"
    },
    castle: {
      ground: [
        "#a9a3c4",
        "#9b94b8"
      ],
      patch: "#bcb6d6",
      wood: "#8a7f9e",
      side: "#574d6e",
      hedge: "#6d5a9e",
      far: "#4c3d78",
      bloom: [
        "#ffd23f",
        "#ff8ac0"
      ],
      cap: "#8a4ad8"
    }
  };
  var FUR = {
    brown: [
      "#a06a3f",
      "#6e4325"
    ],
    cocoa: [
      "#6f4a36",
      "#452a1e"
    ],
    slate: [
      "#8a8fa3",
      "#575c74"
    ],
    rust: [
      "#d9703a",
      "#9c431c"
    ],
    piggy: [
      "#ff9fb4",
      "#e0637f"
    ],
    moss: [
      "#8aa04a",
      "#5a6e2a"
    ],
    snow: [
      "#fbf6ee",
      "#cdbfae"
    ],
    plum: [
      "#a86ad0",
      "#6f3a98"
    ],
    gold: [
      "#ffd23f",
      "#d8901a"
    ]
  };
  var FLIPS = {
    wood: [
      "#e0a860",
      "#a86a30"
    ],
    carrot: [
      "#ff9a2e",
      "#e0661a"
    ],
    spade: [
      "#d5dce6",
      "#8a97a8"
    ],
    candy: [
      "#ffffff",
      "#ff5a7a"
    ],
    leek: [
      "#f4ffd8",
      "#5fae3a"
    ],
    neon: [
      "#ff5ad8",
      "#7a2ad8"
    ],
    gold: [
      "#ffe27a",
      "#d8901a"
    ]
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/render/draw-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/render/figures.js
  function drawBoar(c, { look = {}, turn = 0, mood = "", t: t2 = 0, r = 0.42 }) {
    const [fur, dark] = FUR[look.fur] || FUR.brown, k = r / 0.42;
    c.save();
    c.scale(k, k);
    c.rotate(turn);
    c.beginPath();
    for (let i = 0; i <= 26; i++) {
      const a = Math.PI * 0.92 + i / 26 * Math.PI * 1.36, q = i % 2 ? 0.4 : 0.56;
      c.lineTo(Math.cos(a) * q, Math.sin(a) * q);
    }
    c.closePath();
    paint(c, dark);
    curve(c, [
      -0.4,
      0.1,
      -0.6,
      0.12,
      -0.56,
      -0.04,
      -0.5,
      -0.12,
      -0.62,
      -0.18
    ]);
    paint(c, null, INK, 0.05);
    ell(c, 0, 0.02, 0.42);
    paint(c, grad(c, -0.42, 0.42, fur, dark), INK, 0.06);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.2, 0.37, 0.11, 0.08);
      paint(c, dark);
    }
    for (const s2 of [
      -1,
      1
    ]) {
      poly(c, [
        [
          s2 * 0.14,
          -0.27
        ],
        [
          s2 * 0.42,
          -0.47
        ],
        [
          s2 * 0.37,
          -0.12
        ]
      ]);
      paint(c, fur);
      poly(c, [
        [
          s2 * 0.23,
          -0.27
        ],
        [
          s2 * 0.36,
          -0.37
        ],
        [
          s2 * 0.33,
          -0.2
        ]
      ]);
      c.fillStyle = "#ffb3a8";
      c.fill();
    }
    eyes(c, 0, -0.08, 0.16, 0.095, Math.PI / 2 - turn, mood, t2);
    for (const s2 of [
      -1,
      1
    ]) {
      c.beginPath();
      c.moveTo(s2 * 0.13, 0.2);
      c.quadraticCurveTo(s2 * 0.33, 0.22, s2 * 0.28, 0.02);
      c.quadraticCurveTo(s2 * 0.24, 0.12, s2 * 0.12, 0.1);
      c.closePath();
      paint(c, "#fffbe8", INK, 0.04);
    }
    ell(c, 0, 0.12, 0.19, 0.14);
    paint(c, "#ffab9c", INK, 0.045);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.07, 0.11, 0.032, 0.05);
      c.fillStyle = "#8a3a34";
      c.fill();
    }
    if (mood === "happy") {
      c.beginPath();
      c.arc(0, 0.25, 0.09, 0.1, Math.PI - 0.1);
      c.closePath();
      paint(c, "#c8323c", INK, 0.03);
    }
    if (look.hat && look.hat !== "none") {
      c.save();
      c.translate(0, -0.33);
      c.scale(0.92, 0.92);
      hat(c, look.hat, t2);
      c.restore();
    }
    c.restore();
  }
  function drawFlip(c, key = "wood", l = 1.66, w = 0.17, t2 = 0) {
    const nat = NATIONS[key], [a, b] = nat ? [
      "#fff",
      "#ccc"
    ] : FLIPS[key] || FLIPS.wood;
    const body = () => {
      c.beginPath();
      c.moveTo(0, -w * 1.5);
      c.lineTo(l, -w * 0.85);
      c.arc(l, 0, w * 0.85, -Math.PI / 2, Math.PI / 2);
      c.lineTo(0, w * 1.5);
      c.arc(0, 0, w * 1.5, Math.PI / 2, -Math.PI / 2);
      c.closePath();
    };
    if (key === "carrot") for (const q of [
      -0.5,
      0,
      0.5
    ]) tube(c, [
      -0.1,
      0,
      -0.32,
      q * 0.5,
      -0.46,
      q * 0.9
    ], 0.07, "#5fae3a");
    if (key === "leek") for (const q of [
      -0.3,
      0.3
    ]) tube(c, [
      l - 0.1,
      0,
      l + 0.1,
      q * 0.3,
      l + 0.25,
      q
    ], 0.09, "#3f8f3a");
    body();
    paint(c, grad(c, -w * 1.5, w * 1.5, a, b), INK, 0.075);
    c.save();
    body();
    c.clip();
    if (nat) {
      c.beginPath();
      c.rect(-0.5, -0.6, l + 1, 1.2);
      flag(c, colsOf({}, key), [
        -0.25,
        -0.27,
        l + 0.4,
        0.54
      ], dirOf(key));
    } else if (key === "candy") {
      c.fillStyle = b;
      for (let i = -1; i < 6; i++) {
        c.beginPath();
        c.moveTo(i * 0.4, 0.4);
        c.lineTo(i * 0.4 + 0.2, 0.4);
        c.lineTo(i * 0.4 + 0.5, -0.4);
        c.lineTo(i * 0.4 + 0.3, -0.4);
        c.fill();
      }
    } else if (key === "neon") {
      c.strokeStyle = "#7affea";
      c.lineWidth = 0.06;
      c.beginPath();
      for (let i = 0; i < 12; i++) c.lineTo(i * 0.17, i % 2 ? 0.08 : -0.08);
      c.stroke();
    } else if (key === "wood") {
      c.strokeStyle = "rgba(110,60,20,0.4)";
      c.lineWidth = 0.035;
      for (const y of [
        -0.07,
        0.05
      ]) {
        c.beginPath();
        c.moveTo(0.1, y);
        c.quadraticCurveTo(l * 0.5, y + 0.06, l, y);
        c.stroke();
      }
    } else if (key === "carrot") {
      c.strokeStyle = "rgba(140,50,0,0.45)";
      c.lineWidth = 0.04;
      for (let i = 1; i < 5; i++) {
        c.beginPath();
        c.moveTo(i * l / 5, -0.3);
        c.lineTo(i * l / 5 + 0.04, -0.03 + i % 2 * 0.05);
        c.stroke();
      }
    }
    c.restore();
    ell(c, 0, 0, w * 0.72);
    paint(c, "#fff3d8", INK, 0.05);
    ell(c, 0, 0, w * 0.25);
    c.fillStyle = INK;
    c.fill();
  }
  function gnome(c, { t: t2, f = Math.PI / 2, mood = "", coat = "#3f7fd8", cap = "#f0443c", beard = "#fff", s: s2 = 1, up = 0, crown = false }) {
    const w = Math.sin(t2 * 7), sx = Math.cos(f);
    c.save();
    c.scale(s2, s2);
    c.rotate(w * 0.06);
    for (const q of [
      -1,
      1
    ]) {
      ell(c, q * 0.14, 0.41 - Math.max(0, w * q) * 0.07, 0.13, 0.08);
      paint(c, "#5a3520");
    }
    for (const q of [
      -1,
      1
    ]) tube(c, [
      q * 0.24,
      0.1,
      q * 0.4,
      0.12 - up * 0.2,
      q * (0.36 + up * 0.04),
      0.24 - up * 0.5
    ], 0.1, coat);
    c.beginPath();
    c.moveTo(-0.27, 0.38);
    c.quadraticCurveTo(-0.33, 0, 0, -0.06);
    c.quadraticCurveTo(0.33, 0, 0.27, 0.38);
    c.closePath();
    paint(c, coat);
    rr(c, -0.28, 0.2, 0.56, 0.08, 0.02);
    paint(c, "#4a2c18", INK, 0.03);
    rr(c, -0.06, 0.18, 0.12, 0.12, 0.02);
    paint(c, "#ffd23f", INK, 0.03);
    c.beginPath();
    c.moveTo(-0.27, -0.12);
    c.quadraticCurveTo(-0.24, 0.3, 0, 0.34);
    c.quadraticCurveTo(0.24, 0.3, 0.27, -0.12);
    c.closePath();
    paint(c, beard);
    ell(c, 0, -0.13, 0.26, 0.19);
    paint(c, "#ffd0a8");
    eyes(c, sx * 0.03, -0.15, 0.1, 0.075, f, mood, t2);
    ell(c, sx * 0.05, -0.05, 0.075, 0.06);
    paint(c, "#ff9a86", INK, 0.035);
    if (!crown) {
      c.beginPath();
      c.moveTo(-0.31, -0.2);
      c.quadraticCurveTo(-0.12, -0.42, 0.04 + w * 0.05, -0.78);
      c.quadraticCurveTo(0.14, -0.4, 0.31, -0.2);
      c.quadraticCurveTo(0, -0.3, -0.31, -0.2);
      c.closePath();
      paint(c, cap);
    }
    c.restore();
  }
  var DRAW = {
    gnome(c, o) {
      gnome(c, o);
    },
    barrow(c, o) {
      const j = Math.sin(o.t * 20) * 0.02;
      c.save();
      c.translate(0, -0.12);
      gnome(c, {
        ...o,
        coat: "#e08a1e",
        cap: "#3f9f4a",
        s: 0.85,
        up: 0.3
      });
      c.restore();
      c.translate(0, j);
      for (const q of [
        -1,
        1
      ]) tube(c, [
        q * 0.3,
        0.02,
        q * 0.32,
        0.2,
        q * 0.2,
        0.36
      ], 0.05, "#b9783f");
      poly(c, [
        [
          -0.4,
          0.12
        ],
        [
          0.4,
          0.12
        ],
        [
          0.27,
          0.44
        ],
        [
          -0.27,
          0.44
        ]
      ]);
      paint(c, grad(c, 0.1, 0.45, "#5fc0d8", "#2f86a8"));
      for (const x of [
        -0.18,
        0.02,
        0.2
      ]) {
        ell(c, x, 0.12, 0.12, 0.1);
        paint(c, "#7a5236");
      }
      ell(c, 0, 0.5, 0.14);
      paint(c, "#4a4a55");
      ell(c, 0, 0.5, 0.05);
      paint(c, "#ffd23f", INK, 0.03);
    },
    lid(c, o) {
      gnome(c, {
        ...o,
        coat: "#7a4ad0",
        cap: "#ffb52a",
        up: 0
      });
      c.save();
      c.translate(0, 0.34);
      c.rotate(Math.sin(o.t * 5) * 0.05);
      ell(c, 0, 0, 0.46, 0.18);
      paint(c, grad(c, -0.2, 0.2, "#f2f5fa", "#9aa6b8"), INK, 0.06);
      ell(c, 0, -0.01, 0.3, 0.1);
      paint(c, null, "#fff", 0.03);
      ell(c, 0, 0.09, 0.09, 0.06);
      paint(c, "#f0443c");
      c.restore();
    },
    tower(c, o) {
      const two = o.hurt < 0.4;
      c.translate(0, 0.1);
      gnome(c, {
        ...o,
        coat: "#3f9f8a",
        cap: "#d8326a",
        s: 0.95
      });
      if (two) {
        c.save();
        c.translate(Math.sin(o.t * 4) * 0.05, -0.62);
        gnome(c, {
          ...o,
          t: o.t + 1,
          coat: "#e0503c",
          cap: "#3f7fd8",
          beard: "#ffb06a",
          s: 0.85,
          up: 1
        });
        c.restore();
      }
    },
    digger(c, o) {
      if (o.mode === "under") {
        const w = Math.sin(o.t * 9) * 0.04;
        ell(c, 0, 0.3, 0.52, 0.17);
        paint(c, "#7a5236");
        c.beginPath();
        c.moveTo(-0.14 + w, 0.24);
        c.lineTo(w * 2, -0.3);
        c.lineTo(0.14 + w, 0.24);
        c.closePath();
        paint(c, "#f0a02a");
        for (const [x, y, r] of [
          [
            -0.36,
            0.22,
            0.12
          ],
          [
            -0.16,
            0.3,
            0.13
          ],
          [
            0.08,
            0.32,
            0.12
          ],
          [
            0.32,
            0.24,
            0.13
          ]
        ]) {
          ell(c, x, y, r, r * 0.8);
          paint(c, "#a0714a", INK, 0.04);
        }
        return;
      }
      gnome(c, {
        ...o,
        coat: "#8a6a3a",
        cap: "#f0a02a",
        up: 0.6
      });
      c.save();
      c.translate(0.36, -0.05);
      c.rotate(0.25);
      tube(c, [
        0,
        0.4,
        0,
        0,
        0,
        -0.25
      ], 0.06, "#b9783f");
      c.beginPath();
      c.moveTo(-0.13, -0.22);
      c.lineTo(0.13, -0.22);
      c.lineTo(0.12, -0.42);
      c.quadraticCurveTo(0, -0.62, -0.12, -0.42);
      c.closePath();
      paint(c, "#d5dce6");
      c.restore();
    },
    drummer(c, o) {
      const b = Math.sin(o.t * 14);
      gnome(c, {
        ...o,
        coat: "#c8323c",
        cap: "#fff",
        up: 0.4
      });
      for (let i = 0; i < 2; i++) {
        const u = (o.t * 1.2 + i * 0.5) % 1;
        ell(c, 0, 0.24, 0.35 + u * 0.75, 0.2 + u * 0.45);
        c.globalAlpha = (1 - u) * 0.7;
        paint(c, null, "#ffe14a", 0.06);
        c.globalAlpha = 1;
      }
      rr(c, -0.31, 0.14, 0.62, 0.3, 0.05);
      paint(c, "#ffd23f");
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.moveTo(-0.28 + i * 0.16, 0.18);
        c.lineTo(-0.2 + i * 0.16, 0.42);
        paint(c, null, "#c8323c", 0.045);
      }
      ell(c, 0, 0.14, 0.31, 0.1);
      paint(c, "#fff6e0");
      for (const q of [
        -1,
        1
      ]) {
        tube(c, [
          q * 0.4,
          -0.08,
          q * 0.3,
          -0.02 + b * q * 0.05,
          q * 0.14,
          0.08 + b * q * 0.07
        ], 0.045, "#b9783f");
      }
    },
    // boss: gnome king on a garden chair, with a pot lid as a shield
    king(c, o) {
      const shut = o.mode === "shut";
      rr(c, -0.78, -0.75, 1.56, 1.5, 0.22);
      paint(c, grad(c, -0.8, 0.8, "#d8a25a", "#94602c"), INK, 0.08);
      for (const x of [
        -0.5,
        0,
        0.5
      ]) {
        c.beginPath();
        c.moveTo(x, -0.6);
        c.lineTo(x, 0.6);
        paint(c, null, "rgba(80,40,10,0.4)", 0.05);
      }
      for (const q of [
        -1,
        1
      ]) {
        ell(c, q * 0.78, -0.75, 0.15);
        paint(c, "#ffd23f");
      }
      c.save();
      c.translate(0, 0.12);
      gnome(c, {
        ...o,
        mood: o.mood || "angry",
        coat: "#7a2ad8",
        cap: "#ffd23f",
        beard: "#fff",
        s: 1.75,
        up: shut ? 0 : 0.8,
        crown: true
      });
      c.save();
      c.translate(0, -0.52);
      c.scale(1.35, 1.35);
      hat(c, "crown", o.t);
      c.restore();
      c.restore();
      if (shut) {
        c.save();
        c.translate(0, 0.62 + Math.sin(o.t * 8) * 0.03);
        ell(c, 0, 0, 1.02, 0.42);
        paint(c, grad(c, -0.4, 0.4, "#f6f8fc", "#8f9cb2"), INK, 0.08);
        ell(c, 0, -0.03, 0.68, 0.25);
        paint(c, null, "#fff", 0.05);
        ell(c, 0, 0.12, 0.18, 0.13);
        paint(c, "#f0443c");
        c.restore();
      } else {
        for (const q of [
          -1,
          1
        ]) {
          c.save();
          c.translate(q * 0.95, -0.35 + Math.sin(o.t * 6 + q) * 0.08);
          c.scale(0.7, 0.7);
          drawPot(c);
          c.restore();
        }
      }
      if (o.hurt > 0.4) parts(c, [
        [
          "k",
          [
            -0.7,
            -0.4,
            -0.5,
            -0.2,
            -0.66,
            0.05
          ]
        ]
      ]);
      if (o.hurt > 0.7) parts(c, [
        [
          "k",
          [
            0.72,
            -0.5,
            0.5,
            -0.25,
            0.7,
            0
          ]
        ]
      ]);
    }
  };
  function drawPot(c, a = 0) {
    c.save();
    c.rotate(a);
    poly(c, [
      [
        -0.24,
        -0.12
      ],
      [
        0.24,
        -0.12
      ],
      [
        0.17,
        0.28
      ],
      [
        -0.17,
        0.28
      ]
    ]);
    paint(c, grad(c, -0.2, 0.3, "#e87a4a", "#b04a24"));
    rr(c, -0.29, -0.24, 0.58, 0.15, 0.04);
    paint(c, "#ff9a66");
    tube(c, [
      0,
      -0.24,
      0.02,
      -0.36,
      0,
      -0.42
    ], 0.05, "#4f9e3a");
    for (let i = 0; i < 5; i++) {
      const q = i * T / 5;
      ell(c, Math.cos(q) * 0.1, -0.48 + Math.sin(q) * 0.1, 0.07);
      paint(c, "#fff", INK, 0.025);
    }
    ell(c, 0, -0.48, 0.06);
    paint(c, "#ffd23f", INK, 0.025);
    c.restore();
  }
  function drawShroom(c, cap = "#f0443c", lit = 0, t2 = 0) {
    const k = 1 + lit * 1.1;
    c.save();
    c.scale(k, 2 - k);
    rr(c, -0.2, 0.05, 0.4, 0.42, 0.12);
    paint(c, "#fff3d8");
    ell(c, 0, 0, 0.55, 0.47);
    paint(c, grad(c, -0.5, 0.5, lit > 0 ? "#ffd0a0" : cap, cap), INK, 0.07);
    for (const [x, y, r] of [
      [
        -0.25,
        -0.12,
        0.11
      ],
      [
        0.1,
        -0.27,
        0.1
      ],
      [
        0.28,
        0.02,
        0.09
      ],
      [
        -0.03,
        0.08,
        0.12
      ]
    ]) {
      ell(c, x, y, r, r * 0.85);
      c.fillStyle = "#fff";
      c.fill();
    }
    ell(c, 0, 0, 0.66 + Math.sin(t2 * 5) * 0.02, 0.57);
    c.globalAlpha = 0.35 + lit * 2;
    paint(c, null, "#fff6c8", 0.05);
    c.globalAlpha = 1;
    c.restore();
  }
  function drawHeart(c, r = 0.32) {
    c.beginPath();
    c.moveTo(0, r * 0.95);
    c.bezierCurveTo(-r * 1.7, -r * 0.1, -r * 0.8, -r * 1.25, 0, -r * 0.45);
    c.bezierCurveTo(r * 0.8, -r * 1.25, r * 1.7, -r * 0.1, 0, r * 0.95);
    c.closePath();
    paint(c, "#ff4f6a");
    ell(c, -r * 0.45, -r * 0.4, r * 0.2, r * 0.13, -0.6);
    c.fillStyle = "rgba(255,255,255,0.8)";
    c.fill();
  }
  function drawTruffle(c, r = 0.3) {
    ell(c, 0, 0, r, r * 0.86);
    paint(c, grad(c, -r, r, "#7a5a48", "#3a2620"));
    for (const [x, y] of [
      [
        -0.4,
        -0.2
      ],
      [
        0.3,
        -0.35
      ],
      [
        0.1,
        0.3
      ],
      [
        -0.25,
        0.4
      ],
      [
        0.5,
        0.15
      ]
    ]) {
      ell(c, x * r, y * r, r * 0.14);
      c.fillStyle = "rgba(255,220,180,0.35)";
      c.fill();
    }
  }
  var W = "#ffffff";
  var G = "#ffd23f";
  var R = "#f0443c";
  var B = "#4aa8ff";
  var S2 = "#c8d0dc";
  var N = "#5fae3a";
  var O = "#ff9a2e";
  var V = "#a86ad0";
  var D = "#7a5236";
  var FINDS = {
    acorn: [
      [
        "e",
        0,
        0.1,
        0.25,
        0.33,
        "#d8963a"
      ],
      [
        "e",
        0,
        -0.17,
        0.31,
        0.17,
        D
      ],
      [
        "k",
        [
          0,
          -0.32,
          0.02,
          -0.42,
          0.1,
          -0.46
        ],
        0.07
      ],
      [
        "h",
        -0.09,
        0.05,
        0.06
      ]
    ],
    clover: [
      [
        "k",
        [
          0,
          0.05,
          0.04,
          0.3,
          0.16,
          0.46
        ],
        0.07
      ],
      [
        "e",
        -0.17,
        -0.17,
        0.18,
        0.18,
        N
      ],
      [
        "e",
        0.17,
        -0.17,
        0.18,
        0.18,
        N
      ],
      [
        "e",
        -0.17,
        0.13,
        0.18,
        0.18,
        N
      ],
      [
        "e",
        0.17,
        0.13,
        0.18,
        0.18,
        N
      ],
      [
        "d",
        0,
        -0.02,
        0.05,
        0.05,
        W
      ]
    ],
    snailshell: [
      [
        "l",
        [
          -0.42,
          0.34,
          0,
          0.42,
          0.44,
          0.3
        ],
        0.12,
        "#f2d3a0"
      ],
      [
        "e",
        0,
        0,
        0.34,
        0.32,
        O
      ],
      [
        "k",
        [
          0.2,
          0.05,
          0.16,
          -0.22,
          -0.06,
          -0.18,
          -0.22,
          -0.1,
          -0.12,
          0.08,
          0,
          0.14,
          0.04,
          0
        ],
        0.06
      ]
    ],
    truffle: [
      [
        "e",
        0,
        0.02,
        0.38,
        0.33,
        "#5a3e30"
      ],
      [
        "d",
        -0.14,
        -0.1,
        0.05,
        0.05,
        "#c8a888"
      ],
      [
        "d",
        0.14,
        -0.06,
        0.06,
        0.05,
        "#c8a888"
      ],
      [
        "d",
        0.02,
        0.16,
        0.05,
        0.05,
        "#c8a888"
      ],
      [
        "s",
        0.3,
        -0.3,
        0.13,
        4,
        0.4,
        G
      ]
    ],
    pea: [
      [
        "l",
        [
          -0.42,
          -0.1,
          0,
          0.36,
          0.42,
          -0.1
        ],
        0.3,
        "#7ac74a"
      ],
      [
        "e",
        -0.2,
        0.08,
        0.1,
        0.1,
        "#c8f08a"
      ],
      [
        "e",
        0,
        0.14,
        0.11,
        0.11,
        "#c8f08a"
      ],
      [
        "e",
        0.2,
        0.08,
        0.1,
        0.1,
        "#c8f08a"
      ]
    ],
    beet: [
      [
        "l",
        [
          0,
          -0.2,
          -0.16,
          -0.36,
          -0.2,
          -0.5
        ],
        0.07,
        N
      ],
      [
        "l",
        [
          0,
          -0.2,
          0.12,
          -0.36,
          0.2,
          -0.48
        ],
        0.07,
        N
      ],
      [
        "e",
        0,
        0.02,
        0.32,
        0.28,
        "#b02a6a"
      ],
      [
        "k",
        [
          0,
          0.3,
          0.02,
          0.4,
          0.08,
          0.48
        ],
        0.05
      ],
      [
        "h",
        -0.12,
        -0.06,
        0.07
      ]
    ],
    pumpkin: [
      [
        "e",
        -0.2,
        0.06,
        0.2,
        0.3,
        O
      ],
      [
        "e",
        0.2,
        0.06,
        0.2,
        0.3,
        O
      ],
      [
        "e",
        0,
        0.06,
        0.18,
        0.32,
        "#ffb04a"
      ],
      [
        "l",
        [
          0,
          -0.24,
          0.02,
          -0.38,
          0.12,
          -0.42
        ],
        0.09,
        N
      ]
    ],
    goldcarrot: [
      [
        "l",
        [
          0,
          -0.24,
          -0.1,
          -0.4,
          -0.16,
          -0.48
        ],
        0.07,
        N
      ],
      [
        "l",
        [
          0,
          -0.24,
          0.1,
          -0.4,
          0.14,
          -0.48
        ],
        0.07,
        N
      ],
      [
        "p",
        [
          [
            -0.19,
            -0.24
          ],
          [
            0.19,
            -0.24
          ],
          [
            0.02,
            0.5
          ]
        ],
        G
      ],
      [
        "k",
        [
          -0.1,
          -0.06,
          -0.02,
          -0.06,
          0.02,
          -0.04
        ],
        0.04
      ],
      [
        "h",
        -0.06,
        -0.14,
        0.05
      ]
    ],
    apple: [
      [
        "e",
        -0.12,
        0.06,
        0.24,
        0.3,
        R
      ],
      [
        "e",
        0.12,
        0.06,
        0.24,
        0.3,
        R
      ],
      [
        "d",
        0,
        0.08,
        0.2,
        0.26,
        R
      ],
      [
        "k",
        [
          0,
          -0.2,
          0.02,
          -0.34,
          0.08,
          -0.42
        ],
        0.06
      ],
      [
        "e",
        0.2,
        -0.32,
        0.13,
        0.06,
        N,
        -0.4
      ],
      [
        "h",
        -0.18,
        -0.06,
        0.06
      ]
    ],
    pear: [
      [
        "e",
        0,
        0.16,
        0.29,
        0.27,
        "#c9d84a"
      ],
      [
        "e",
        0,
        -0.14,
        0.17,
        0.2,
        "#c9d84a"
      ],
      [
        "d",
        0,
        0.02,
        0.16,
        0.15,
        "#c9d84a"
      ],
      [
        "k",
        [
          0,
          -0.32,
          0.02,
          -0.42,
          0.08,
          -0.48
        ],
        0.06
      ],
      [
        "h",
        -0.12,
        0.08,
        0.06
      ]
    ],
    beehive: [
      [
        "e",
        0,
        0.26,
        0.38,
        0.15,
        G
      ],
      [
        "e",
        0,
        0.05,
        0.34,
        0.15,
        G
      ],
      [
        "e",
        0,
        -0.15,
        0.26,
        0.14,
        G
      ],
      [
        "e",
        0,
        -0.32,
        0.15,
        0.11,
        G
      ],
      [
        "d",
        0,
        0.22,
        0.09,
        0.09
      ]
    ],
    birdhouse: [
      [
        "r",
        -0.27,
        -0.14,
        0.54,
        0.54,
        0.03,
        "#5fc0d8"
      ],
      [
        "p",
        [
          [
            -0.4,
            -0.1
          ],
          [
            0,
            -0.48
          ],
          [
            0.4,
            -0.1
          ]
        ],
        R
      ],
      [
        "d",
        0,
        0.08,
        0.11
      ],
      [
        "k",
        [
          0,
          0.26,
          0,
          0.3,
          0.02,
          0.36
        ],
        0.06
      ]
    ],
    lilypad: [
      [
        "e",
        0,
        0.14,
        0.44,
        0.26,
        N
      ],
      [
        "p",
        [
          [
            0,
            0.14
          ],
          [
            0.4,
            -0.06
          ],
          [
            0.46,
            0.14
          ]
        ],
        "#8fe0d0"
      ],
      [
        "s",
        -0.06,
        -0.06,
        0.26,
        7,
        0.55,
        "#ffb0dc"
      ],
      [
        "e",
        -0.06,
        -0.06,
        0.08,
        0.08,
        G
      ]
    ],
    frog: [
      [
        "e",
        0,
        0.14,
        0.38,
        0.26,
        "#7ac74a"
      ],
      [
        "e",
        -0.18,
        -0.16,
        0.13,
        0.13,
        "#7ac74a"
      ],
      [
        "e",
        0.18,
        -0.16,
        0.13,
        0.13,
        "#7ac74a"
      ],
      [
        "d",
        -0.18,
        -0.17,
        0.055
      ],
      [
        "d",
        0.18,
        -0.17,
        0.055
      ],
      [
        "k",
        [
          -0.2,
          0.14,
          0,
          0.3,
          0.2,
          0.14
        ],
        0.045
      ]
    ],
    rod: [
      [
        "l",
        [
          -0.4,
          0.42,
          0,
          0,
          0.3,
          -0.44
        ],
        0.06,
        D
      ],
      [
        "k",
        [
          0.3,
          -0.44,
          0.42,
          -0.1,
          0.34,
          0.16
        ],
        0.03
      ],
      [
        "e",
        0.34,
        0.24,
        0.1,
        0.1,
        R
      ],
      [
        "e",
        -0.18,
        0.2,
        0.11,
        0.11,
        S2
      ]
    ],
    pearl: [
      [
        "p",
        [
          [
            -0.42,
            0.1
          ],
          [
            0,
            0.44
          ],
          [
            0.42,
            0.1
          ]
        ],
        V
      ],
      [
        "p",
        [
          [
            -0.42,
            0.06
          ],
          [
            -0.3,
            -0.34
          ],
          [
            0,
            -0.42
          ],
          [
            0.3,
            -0.34
          ],
          [
            0.42,
            0.06
          ]
        ],
        "#d8a8f0"
      ],
      [
        "e",
        0,
        0.06,
        0.16,
        0.16,
        W
      ],
      [
        "h",
        -0.05,
        0,
        0.05
      ]
    ],
    key: [
      [
        "l",
        [
          0,
          0,
          0,
          0.2,
          0,
          0.44
        ],
        0.1,
        G
      ],
      [
        "e",
        0,
        -0.2,
        0.22,
        0.22,
        G
      ],
      [
        "d",
        0,
        -0.2,
        0.1,
        0.1,
        "#5a4a7e"
      ],
      [
        "r",
        0.03,
        0.2,
        0.2,
        0.09,
        0.02,
        G
      ],
      [
        "r",
        0.03,
        0.36,
        0.15,
        0.09,
        0.02,
        G
      ]
    ],
    goblet: [
      [
        "p",
        [
          [
            -0.28,
            -0.4
          ],
          [
            0.28,
            -0.4
          ],
          [
            0.16,
            0.06
          ],
          [
            -0.16,
            0.06
          ]
        ],
        G
      ],
      [
        "l",
        [
          0,
          0.06,
          0,
          0.2,
          0,
          0.34
        ],
        0.09,
        G
      ],
      [
        "e",
        0,
        0.4,
        0.24,
        0.08,
        G
      ],
      [
        "e",
        0,
        -0.4,
        0.28,
        0.08,
        "#c8323c"
      ],
      [
        "e",
        0,
        -0.16,
        0.07,
        0.07,
        B
      ]
    ],
    shield: [
      [
        "p",
        [
          [
            -0.36,
            -0.36
          ],
          [
            0.36,
            -0.36
          ],
          [
            0.34,
            0.08
          ],
          [
            0,
            0.48
          ],
          [
            -0.34,
            0.08
          ]
        ],
        B
      ],
      [
        "p",
        [
          [
            0,
            -0.36
          ],
          [
            0.36,
            -0.36
          ],
          [
            0.34,
            0.08
          ],
          [
            0,
            0.48
          ]
        ],
        W
      ],
      [
        "s",
        0,
        -0.02,
        0.18,
        5,
        0.45,
        G
      ]
    ],
    gem: [
      [
        "p",
        [
          [
            -0.22,
            -0.32
          ],
          [
            0.22,
            -0.32
          ],
          [
            0.42,
            -0.06
          ],
          [
            0,
            0.44
          ],
          [
            -0.42,
            -0.06
          ]
        ],
        "#ff5a9a"
      ],
      [
        "p",
        [
          [
            -0.22,
            -0.32
          ],
          [
            0,
            -0.06
          ],
          [
            -0.42,
            -0.06
          ]
        ],
        "#ff9ac8"
      ],
      [
        "p",
        [
          [
            0,
            -0.06
          ],
          [
            0.22,
            -0.32
          ],
          [
            0.42,
            -0.06
          ]
        ],
        "#ffc0de"
      ],
      [
        "h",
        -0.12,
        0.08,
        0.05
      ]
    ]
  };
  var drawFind = (c, id) => parts(c, FINDS[id] || FINDS.acorn);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/render/view.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/render/renderer.js
  var X = TABLE.x + 0.34;
  var BOT = 6.25;
  function createRenderer(canvas) {
    let ground = null, key = "", trail = [], ouch = 0;
    const v = createView(canvas, (z, zoom) => {
      const wide = z.w > z.h * 0.9, top = wide ? 4 : Math.min(104, z.h * 0.13), low = wide ? 0 : Math.min(56, z.h * 0.05), H = BOT - TABLE.top + 0.35;
      z.turned = false;
      z.s = Math.min(z.w / (2 * X + 0.12), (z.h - top - low) / H) * zoom;
      z.cx = z.w / 2;
      z.cy = top + (z.h - top - low - H * z.s) * 0.6 + (0.35 - TABLE.top) * z.s;
    }, () => {
      ground = null;
    }), { c, size, at, toScreen } = v;
    const M = canvas.ownerDocument;
    function paintGround(id) {
      const W2 = WORLD[id], g = M.createElement("canvas");
      g.width = Math.max(1, canvas.width);
      g.height = Math.max(1, canvas.height);
      const q = g.getContext("2d"), s2 = size.s, px = (x) => size.cx + x * s2, py = (y) => size.cy + y * s2;
      q.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      let n = 11;
      const rnd = () => (n = n * 16807 % 2147483647) / 2147483647, dot = (x, y, r, col, ry = r) => {
        q.fillStyle = col;
        q.beginPath();
        q.ellipse(x, y, r, ry, 0, 0, T);
        q.fill();
      };
      q.fillStyle = W2.far;
      q.fillRect(0, 0, size.w, size.h);
      const L = px(-X), R2 = px(X), O2 = py(TABLE.top - 0.3), n2 = Math.min(900, size.w * size.h / (s2 * s2 * 0.45));
      for (let i = 0; i < n2; i++) {
        const x = rnd() * size.w, y = rnd() * size.h;
        if (x > L + s2 * 0.4 && x < R2 - s2 * 0.4 && y > O2 + s2 * 0.4 && y < py(BOT)) continue;
        dot(x, y + s2 * 0.08, s2 * (0.45 + rnd() * 0.4), W2.far);
        dot(x, y, s2 * (0.4 + rnd() * 0.35), W2.hedge);
        if (rnd() < 0.3) {
          const k = W2.bloom[i % 2];
          for (let j = 0; j < 5; j++) dot(x + Math.cos(j * 1.257) * s2 * 0.13, y + Math.sin(j * 1.257) * s2 * 0.13, s2 * 0.09, k);
          dot(x, y, s2 * 0.08, k === "#ffffff" ? "#ffd23f" : "#fff");
        }
      }
      const J = FLIP.x + 0.18, shape = (r) => {
        q.beginPath();
        q.moveTo(px(-TABLE.x - r), py(TABLE.rail));
        q.lineTo(px(-TABLE.x - r), py(TABLE.top) + s2 * 0.8);
        q.quadraticCurveTo(px(-TABLE.x - r), py(TABLE.top - r), px(-TABLE.x) + s2 * 0.8, py(TABLE.top - r));
        q.lineTo(px(TABLE.x) - s2 * 0.8, py(TABLE.top - r));
        q.quadraticCurveTo(px(TABLE.x + r), py(TABLE.top - r), px(TABLE.x + r), py(TABLE.top) + s2 * 0.8);
        q.lineTo(px(TABLE.x + r), py(TABLE.rail));
      };
      const low = (r) => {
        q.lineTo(px(J + r), py(FLIP.y + r * 0.4));
        q.lineTo(px(J + r), py(BOT + 7));
        q.lineTo(px(-J - r), py(BOT + 7));
        q.lineTo(px(-J - r), py(FLIP.y + r * 0.4));
        q.closePath();
      };
      shape(0.4);
      low(0.4);
      q.fillStyle = INK;
      q.fill();
      shape(0.32);
      low(0.32);
      q.fillStyle = W2.wood;
      q.fill();
      shape(0.12);
      low(0.12);
      q.fillStyle = W2.side;
      q.fill();
      shape(0);
      low(0);
      q.save();
      q.clip();
      q.fillStyle = W2.ground[0];
      q.fillRect(0, 0, size.w, size.h);
      q.fillStyle = W2.ground[1];
      if (id === "patch") for (let y = -7; y < 9; y += 0.9) {
        q.beginPath();
        q.moveTo(px(-5), py(y));
        for (let x = -5; x <= 5; x += 0.5) q.lineTo(px(x), py(y + Math.sin(x * 2 + y) * 0.06));
        q.lineWidth = s2 * 0.3;
        q.strokeStyle = W2.ground[1];
        q.stroke();
      }
      else if (id === "castle") {
        q.strokeStyle = W2.side + "66";
        q.lineWidth = s2 * 0.06;
        for (let y = -7, r = 0; y < 9; y += 0.8, r++) for (let x = -5 + r % 2 * 0.6; x < 5; x += 1.2) {
          q.fillStyle = rnd() < 0.35 ? W2.patch : W2.ground[r % 2];
          q.beginPath();
          q.roundRect(px(x), py(y), s2 * 1.2, s2 * 0.8, s2 * 0.12);
          q.fill();
          q.stroke();
        }
      } else for (let x = -5; x < 5; x += 2) q.fillRect(px(x), 0, s2, size.h);
      if (id !== "castle") for (let i = 0; i < 26; i++) dot(px(-4.3 + rnd() * 8.6), py(-6 + rnd() * 11), s2 * (0.2 + rnd() * 0.5), W2.patch, s2 * (0.1 + rnd() * 0.2));
      if (id === "pond") for (let i = 0; i < 9; i++) {
        const x = px(-4 + rnd() * 8), y = py(-6 + rnd() * 9);
        q.strokeStyle = "rgba(255,255,255,0.35)";
        q.lineWidth = s2 * 0.05;
        q.beginPath();
        q.ellipse(x, y, s2 * 0.5, s2 * 0.2, 0, 0, T);
        q.stroke();
      }
      for (let i = 0; i < 40; i++) {
        const x = px(-4.2 + rnd() * 8.4), y = py(-6 + rnd() * 9.4), k = W2.bloom[i % 2];
        if (i % 3 === 0 && id !== "castle") {
          for (let j = 0; j < 5; j++) dot(x + Math.cos(j * 1.257) * s2 * 0.075, y + Math.sin(j * 1.257) * s2 * 0.075, s2 * 0.055, k);
          dot(x, y, s2 * 0.045, "#fff");
        } else {
          q.strokeStyle = "rgba(0,0,0,0.13)";
          q.lineWidth = s2 * 0.04;
          q.beginPath();
          q.moveTo(x - s2 * 0.08, y - s2 * 0.12);
          q.lineTo(x, y);
          q.lineTo(x + s2 * 0.08, y - s2 * 0.14);
          q.stroke();
        }
      }
      q.fillStyle = "#6a4426";
      q.beginPath();
      q.moveTo(px(-4), py(BOT + 7));
      q.lineTo(px(-4), py(5.75));
      q.quadraticCurveTo(px(-1.4), py(5.35), px(0), py(5.75));
      q.quadraticCurveTo(px(1.6), py(5.3), px(4), py(5.75));
      q.lineTo(px(4), py(BOT + 7));
      q.fill();
      q.strokeStyle = "rgba(0,0,0,0.16)";
      q.lineWidth = s2 * 0.3;
      shape(-0.1);
      low(-0.1);
      q.stroke();
      q.restore();
      for (const y of [
        -5.2,
        -3,
        -0.8,
        1.4
      ]) for (const k of [
        -1,
        1
      ]) {
        dot(px(k * (TABLE.x + 0.21)), py(y), s2 * 0.06, INK);
      }
      ground = g;
      key = id;
    }
    const blit = () => {
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(ground, 0, 0);
      c.restore();
    };
    const spot = (x, y, r, a = 0.25) => at(x, y, () => shadow(c, r, a));
    function flipper(f, run, t2) {
      at(f.s * FLIP.x, FLIP.y, () => {
        c.scale(-f.s, 1);
        c.rotate(flipAngle(f));
        c.save();
        c.translate(0, 0.12);
        c.globalAlpha = 0.25;
        c.fillStyle = "#000";
        rr(c, -0.2, -0.16, run.len() + 0.35, 0.34, 0.16);
        c.fill();
        c.restore();
        drawFlip(c, v.look.flip, run.len(), FLIP.w, t2);
      });
      if (f.jam > 0) at(f.s * 1.5, FLIP.y, () => {
        for (const [x, y, a] of [
          [
            -0.35,
            0.1,
            0.4
          ],
          [
            0.3,
            -0.05,
            -0.7
          ],
          [
            0,
            0.28,
            2
          ]
        ]) {
          c.save();
          c.translate(x, y);
          c.rotate(a);
          c.scale(0.7, 0.7);
          paint((c.beginPath(), c.moveTo(-0.2, 0.14), c.lineTo(0.24, 0.1), c.lineTo(0.02, -0.22), c.closePath(), c), "#e87a4a");
          c.restore();
        }
        const u = f.jam / 1.7;
        ell(c, 0, -0.5, 0.2);
        paint(c, "#fff3d8");
        c.beginPath();
        c.moveTo(0, -0.5);
        c.arc(0, -0.5, 0.15, -Math.PI / 2, -Math.PI / 2 + u * T);
        c.closePath();
        c.fillStyle = "#f0443c";
        c.fill();
      });
    }
    function world(run, o) {
      const id = WORLDS[worldOf(run.level, WORLDS.length)], W2 = WORLD[id], t2 = o.time, cols = TRAILS[v.look.trail] || TRAILS.dust;
      if (!ground || key !== id) paintGround(id);
      v.shake(o.shake);
      blit();
      const m = Math.max(3, run.hearts);
      for (let i = 0; i < m; i++) at((i - (m - 1) / 2) * 0.72, 5.72 + i % 2 * 0.1, () => {
        if (i < run.hearts) {
          c.translate(0, ouch > 0 ? Math.sin(t2 * 40) * 0.05 : 0);
          drawTruffle(c, 0.31);
        } else {
          ell(c, 0, 0.05, 0.28, 0.13);
          c.fillStyle = "rgba(0,0,0,0.35)";
          c.fill();
        }
      });
      const near = run.foes.some((f) => !f.dead && f.y > 1.4);
      c.setLineDash([
        size.s * 0.2,
        size.s * 0.2
      ]);
      c.lineDashOffset = -t2 * size.s * 0.6;
      const a = toScreen(-3.1, TABLE.goal), b = toScreen(3.1, TABLE.goal);
      c.strokeStyle = near && Math.sin(t2 * 14) > 0 ? "#ff4a3a" : "rgba(255,255,255,0.55)";
      c.lineWidth = size.s * 0.07;
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(b.x, b.y);
      c.stroke();
      c.setLineDash([]);
      if (run.mud > 0) for (let i = 0; i < run.mud; i++) at((i - (run.mud - 1) / 2) * 0.6, 6.1, () => {
        ell(c, 0, Math.sin(t2 * 4 + i) * 0.03, 0.26, 0.12);
        paint(c, "#a06c3e", INK, 0.04);
        ell(c, -0.06, -0.04, 0.09, 0.035);
        c.fillStyle = "rgba(255,255,255,0.5)";
        c.fill();
      });
      if (v.dt) for (const b2 of run.balls) {
        const w = Math.hypot(b2.vx, b2.vy);
        if (!(b2.wait > 0) && w > 6) trail.push({
          x: b2.x,
          y: b2.y,
          r: run.ballR(b2),
          age: 0,
          k: clamp((w - 5) / 8, 0.25, 1),
          c: cols[trail.length % cols.length]
        });
      }
      for (const k of trail) {
        k.age += v.dt;
        const u = 1 - k.age / 0.28;
        if (u > 0) {
          const q = toScreen(k.x, k.y);
          c.globalAlpha = 0.55 * u * k.k;
          c.fillStyle = k.c;
          c.beginPath();
          c.arc(q.x, q.y, k.r * size.s * (0.3 + u * 0.65), 0, T);
          c.fill();
        }
      }
      c.globalAlpha = 1;
      trail = trail.filter((k) => k.age < 0.28).slice(-70);
      const all = [];
      for (const b2 of run.bumps) all.push([
        b2.y,
        () => {
          spot(b2.x, b2.y + 0.12, 0.5);
          at(b2.x, b2.y, () => drawShroom(c, W2.cap, b2.lit, t2 + b2.x));
        }
      ]);
      for (const f of run.foes) all.push([
        f.dead ? 9 : f.y,
        () => foe(f, run, t2)
      ]);
      for (const i of run.items) all.push([
        i.y,
        () => at(i.x, i.y, () => {
          ell(c, 0, 0, 0.44 + Math.sin(t2 * 6) * 0.03);
          c.fillStyle = "rgba(255,255,255,0.7)";
          c.fill();
          if (i.what === "heart") drawHeart(c);
          else if (i.what === "star") {
            star(c, 0, 0, 0.32);
            paint(c, "#ffd23f");
          } else drawFind(c, FINDS2[worldOf(run.level, WORLDS.length)]);
        })
      ]);
      all.sort((p, q) => p[0] - q[0]);
      for (const e of all) e[1]();
      for (const f of run.flips) flipper(f, run, t2);
      for (const p of run.pots) {
        spot(p.x, p.y + 0.15, 0.25);
        at(p.x, p.y, () => drawPot(c, Math.sin(p.t * 5) * 0.5));
      }
      ouch = Math.max(0, ouch - v.dt * 2);
      for (const b2 of run.balls) {
        if (b2.wait > 0) {
          at(b2.x, TABLE.top + 0.55, () => {
            const u = 0.7 + Math.sin(t2 * 18) * 0.12;
            ell(c, 0, 0, 0.5 * u);
            paint(c, "rgba(255,255,255,0.35)", "#fff", 0.06);
          });
          continue;
        }
        const r = run.ballR(b2), w = Math.hypot(b2.vx, b2.vy);
        spot(b2.x, b2.y + 0.14, r * 0.85);
        at(b2.x, b2.y, () => {
          if (run.cards.tusk && w > 9) {
            ell(c, 0, 0, r * 1.25);
            paint(c, null, "rgba(255,220,90,0.7)", 0.09);
          }
          drawBoar(c, {
            look: v.look,
            turn: b2.roll,
            r,
            t: t2,
            mood: run.phase === "over" ? "dizzy" : run.phase === "clear" || w > 9 ? "happy" : ouch > 0 ? "scared" : "angry"
          });
        });
      }
    }
    const FINDS2 = [
      "acorn",
      "pea",
      "apple",
      "lilypad",
      "key"
    ];
    function foe(f, run, t2) {
      const b = run.balls[0], look = Math.atan2(b.y - f.y, b.x - f.x), close = Math.hypot(b.x - f.x, b.y - f.y) < 1.6;
      if (f.dead) {
        if (f.gone) return;
        const u = clamp(f.goneT / (f.boss ? 1.6 : 0.9), 0, 1);
        at(f.x, f.y, () => {
          if (f.boss) {
            c.translate(Math.sin(t2 * 60) * 0.08 * (1 - u), 0);
            c.rotate(u * 0.5);
          } else {
            c.rotate(f.spin * f.goneT);
            c.scale(1 - u * 0.3, 1 - u * 0.3);
          }
          c.globalAlpha = u > 0.7 ? (1 - u) * 3.3 : 1;
          DRAW[f.kind](c, {
            t: t2,
            f: Math.PI / 2,
            mood: "dizzy",
            mode: "",
            hurt: 1
          });
          c.globalAlpha = 1;
        }, 1.08);
        return;
      }
      const k = f.lit > 0 ? 1 + f.lit * 1.6 : 1, z = f.boss ? 1 : 1.12;
      if (f.mode !== "under") spot(f.x, f.y + 0.05, f.r * 0.9);
      if (f.boss && f.y < KING.y - 1) return;
      at(f.x, f.y, () => {
        c.scale(k, 2 - k);
        DRAW[f.kind](c, {
          t: t2 + f.id,
          f: look,
          mode: f.mode,
          hurt: 1 - f.hp / f.max,
          mood: close && !f.boss ? "scared" : f.y > 1.6 ? "happy" : ""
        });
      }, z);
      if (f.lit > 0.05) {
        const q = toScreen(f.x, f.y);
        c.globalAlpha = 0.45;
        c.fillStyle = "#fff";
        c.beginPath();
        c.arc(q.x, q.y, f.r * size.s, 0, T);
        c.fill();
        c.globalAlpha = 1;
      }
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
      if (!ground || key !== "garden") paintGround("garden");
      blit();
      const wide = size.w > size.h, u = Math.min(size.w / (wide ? 12 : 6.4), size.h / (wide ? 6.4 : 11)), x = size.w * (wide ? 0.26 : 0.5), y = size.h * (wide ? 0.88 : 0.64), put = (px, py, k, fn) => {
        c.save();
        c.translate(px, py);
        c.scale(u * k, u * k);
        fn();
        c.restore();
      };
      const p = time * 0.72 % 1, h = 4 * p * (1 - p), side = Math.floor(time * 0.72) % 2 ? 1 : -1, bx = x + side * (p - 0.5) * u * 2.1, by = y - u * (0.75 + h * (wide ? 3.1 : 3.1)), kick2 = p < 0.12 ? 1 - p / 0.12 : p > 0.94 ? (p - 0.94) / 0.06 : 0;
      [
        [
          "gnome",
          -1.7,
          0
        ],
        [
          "lid",
          1.75,
          0.4
        ],
        [
          "drummer",
          0,
          1.1
        ]
      ].forEach(([k, gx, q], i) => {
        const w = (time * 0.36 + q) % 1.5, hit = w > 1;
        put(x + (gx + (hit ? Math.sign(gx || 1) * (w - 1) * 4 : 0)) * u, y - u * (3.3 + (i === 2 ? 1 : 0)) - (hit ? Math.sin((w - 1) * 2 * Math.PI) * u : 0), 1.05, () => {
          if (w > 1.45) return;
          if (hit) c.rotate((w - 1) * 14);
          else {
            const g = clamp(w * 4, 0, 1);
            c.scale(g, g);
            shadow(c, 0.36);
          }
          DRAW[k](c, {
            t: time + i,
            f: Math.PI / 2,
            mood: hit ? "dizzy" : "",
            mode: "",
            hurt: 0
          });
        });
      });
      for (const s2 of [
        -1,
        1
      ]) put(x + s2 * u * 2.5, y, 1.25, () => {
        c.scale(-s2, 1);
        c.rotate(0.45 - kick2 * 0.95 * (s2 === side ? 0.4 : 1));
        drawFlip(c, v.look.flip, 1.55, FLIP.w, time);
      });
      put(bx, by, 2.1, () => drawBoar(c, {
        look: v.look,
        turn: Math.sin(time * 1.5) * 0.35,
        t: time,
        mood: "happy"
      }));
      v.end(0);
    }
    return v.api({
      render,
      title,
      bump() {
        ouch = 1;
      },
      clear() {
        trail = [];
      },
      icon: (kind) => v.icon((g) => kind === "shroom" ? drawShroom(g) : DRAW[kind](g, {
        t: 0.4,
        f: Math.PI / 2,
        mode: "",
        mood: "",
        hurt: 0
      }), FOES[kind]?.boss ? 2.5 : 1.5, 0.6),
      portrait(cv, look, time = 0, mood = "") {
        const big = cv.classList.contains("mirror");
        v.onCanvas(cv, (g) => {
          ell(g, 0, 0.5, 0.75, 0.16);
          g.fillStyle = "rgba(0,0,0,0.2)";
          g.fill();
          if (big) {
            const p = time * 0.8 % 1, h = 4 * p * (1 - p), tr = TRAILS[look.trail] || TRAILS.dust;
            for (let i = 5; i > 0; i--) {
              const q = clamp(p - i * 0.045, 0, 1), y = -0.2 - 4 * q * (1 - q) * 0.4;
              ell(g, 0, y, 0.34 - i * 0.03);
              g.globalAlpha = 0.6 - i * 0.1;
              g.fillStyle = tr[i % tr.length];
              g.fill();
            }
            g.globalAlpha = 1;
            g.save();
            g.translate(0, -0.2 - h * 0.4);
            drawBoar(g, {
              look,
              turn: Math.sin(time * 2) * 0.3,
              t: time,
              mood: mood === "sad" ? "dizzy" : "happy"
            });
            g.restore();
            for (const s2 of [
              -1,
              1
            ]) {
              g.save();
              g.translate(s2 * 0.95, 0.42);
              g.scale(-s2 * 0.6, 0.6);
              g.rotate(0.3 - (p < 0.15 ? 0.6 : 0));
              drawFlip(g, look.flip, 1.35);
              g.restore();
            }
          } else {
            g.save();
            g.translate(0, 0);
            g.scale(1.45, 1.45);
            drawBoar(g, {
              look,
              t: time,
              mood: mood === "sad" ? "dizzy" : mood || "happy"
            });
            g.restore();
          }
        }, big ? 2.3 : 1.75, big ? 0.64 : 0.54);
      },
      albumIcon: (cv, id, known) => v.album(cv, (g) => drawFind(g, id), known)
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/render/particles.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/audio/band.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/audio/music.js
  var TUNES = [
    [
      [
        0,
        72,
        2
      ],
      [
        2,
        74,
        1
      ],
      [
        3,
        76,
        1
      ],
      [
        4,
        79,
        2
      ],
      [
        6,
        76,
        2
      ],
      [
        8,
        77,
        2
      ],
      [
        10,
        74,
        2
      ],
      [
        12,
        72,
        3
      ],
      [
        16,
        74,
        2
      ],
      [
        18,
        76,
        1
      ],
      [
        19,
        77,
        1
      ],
      [
        20,
        81,
        2
      ],
      [
        22,
        79,
        2
      ],
      [
        24,
        76,
        4
      ],
      [
        32,
        72,
        2
      ],
      [
        34,
        74,
        1
      ],
      [
        35,
        76,
        1
      ],
      [
        36,
        79,
        2
      ],
      [
        38,
        84,
        2
      ],
      [
        40,
        83,
        2
      ],
      [
        42,
        81,
        2
      ],
      [
        44,
        79,
        3
      ],
      [
        48,
        77,
        2
      ],
      [
        50,
        76,
        1
      ],
      [
        51,
        74,
        1
      ],
      [
        52,
        76,
        2
      ],
      [
        54,
        74,
        2
      ],
      [
        56,
        72,
        4
      ]
    ],
    [
      [
        0,
        79,
        1
      ],
      [
        2,
        79,
        1
      ],
      [
        4,
        76,
        1
      ],
      [
        6,
        79,
        1
      ],
      [
        8,
        81,
        3
      ],
      [
        12,
        77,
        3
      ],
      [
        16,
        77,
        1
      ],
      [
        18,
        77,
        1
      ],
      [
        20,
        74,
        1
      ],
      [
        22,
        77,
        1
      ],
      [
        24,
        79,
        3
      ],
      [
        28,
        76,
        3
      ],
      [
        32,
        84,
        1
      ],
      [
        34,
        83,
        1
      ],
      [
        36,
        81,
        1
      ],
      [
        38,
        79,
        1
      ],
      [
        40,
        81,
        2
      ],
      [
        42,
        77,
        2
      ],
      [
        44,
        74,
        3
      ],
      [
        48,
        79,
        2
      ],
      [
        50,
        77,
        1
      ],
      [
        51,
        76,
        1
      ],
      [
        52,
        74,
        2
      ],
      [
        54,
        71,
        2
      ],
      [
        56,
        72,
        4
      ]
    ]
  ].map(byStep);
  var ROOT = [
    36,
    41,
    36,
    43
  ];
  var CH = [
    [
      60,
      64,
      67
    ],
    [
      60,
      65,
      69
    ],
    [
      60,
      64,
      67
    ],
    [
      59,
      62,
      67
    ]
  ];
  var WORLDS2 = [
    {
      key: 0,
      tune: 0,
      bpm: 112,
      wave: "triangle"
    },
    {
      key: 2,
      tune: 1,
      bpm: 116,
      wave: "square"
    },
    {
      key: -3,
      tune: 0,
      bpm: 110,
      wave: "square"
    },
    {
      key: 5,
      tune: 1,
      bpm: 106,
      wave: "triangle"
    },
    {
      key: -1,
      tune: 0,
      bpm: 120,
      wave: "sawtooth"
    }
  ];
  function createMusic(a) {
    return createBand(a, {
      bpm: (s2) => s2.scene === "play" ? WORLDS2[s2.world % 5].bpm + (s2.boss ? 18 : 0) : 100,
      filter: (s2) => s2.scene === "play" ? 6e3 : s2.scene === "over" ? 850 : 3e3,
      play(st, t2, len, s2) {
        const o = a.nodes.musicFilter, bar2 = st >> 4, i = st & 15, w = WORLDS2[s2.world % 5], play2 = s2.scene === "play", k = play2 ? w.key : 0, ch = CH[bar2].map((m) => m + k), n = TUNES[play2 ? w.tune : 0].get(st);
        if (s2.scene === "over") {
          if (i === 0 && bar2 % 2 === 0) pad2(a, o, t2, ch.map((m) => m - 12), len * 30, 0.9);
          return;
        }
        if (i % 8 === 0) bass(a, o, t2, ROOT[bar2] + k, len * 3, play2 ? 0.95 : 0.5, 0.2);
        if (i % 8 === 4) bass(a, o, t2, ROOT[bar2] + k - 5, len * 3, play2 ? 0.8 : 0.4, 0.2);
        if (i % 4 === 2) for (const m of ch) pluck(a, o, t2, m, play2 ? 0.4 : 0.25, "square", 0.07);
        if (n) {
          if (play2) lead(a, o, a.nodes.delaySend, t2, n[0] + k, len * n[1] * 0.75, w.wave === "triangle" ? 0.95 : 0.36, w.wave);
          else pluck(a, o, t2, n[0], 0.8, "triangle", 0.35);
        }
        if (!play2) return;
        if (i % 8 === 0) kick(a, o, t2, 0.7);
        if (i % 8 === 4) snare(a, o, t2, 0.34);
        hat2(a, o, t2, i % 4 === 2 ? 0.24 : 0.08, false);
        if (bar2 === 3 && i > 11) snare(a, o, t2, 0.1 + (i - 11) * 0.05);
        if (s2.boss) {
          snare(a, o, t2, i % 2 ? 0.09 : 0.18);
          if (i % 4 === 0) kick(a, o, t2, 0.6);
          if (i % 8 === 0) tone(a, o, t2, {
            type: "sawtooth",
            from: 110 * 2 ** (k / 12),
            to: 104 * 2 ** (k / 12),
            dur: len * 6,
            vol: 0.07
          });
        }
      }
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/audio/sfx-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/audio/sfx-action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/audio/sfx.js
  function createSfx(a) {
    const { go, T: T2, N: N2, arp, base } = actionKit(a);
    return {
      ...base,
      flip: (jam) => go("flip", 0.02, (o, t2) => {
        T2(o, t2, {
          type: "triangle",
          from: jam ? 160 : 260,
          to: jam ? 110 : 150,
          dur: 0.06,
          vol: 0.3
        });
        N2(o, t2, {
          from: jam ? 700 : 1800,
          to: 500,
          dur: 0.04,
          vol: 0.22
        });
      }),
      shot: (v) => go("shot", 0.05, (o, t2) => {
        const k = Math.min(1, v / 14);
        T2(o, t2, {
          type: "sine",
          from: 240 + k * 160,
          to: 620 + k * 300,
          dur: 0.12,
          vol: 0.24
        });
        T2(o, t2, {
          type: "sawtooth",
          from: 130,
          to: 90,
          dur: 0.09,
          vol: 0.12
        });
        N2(o, t2, {
          from: 1500,
          to: 400,
          dur: 0.06,
          vol: 0.25
        });
      }),
      tock: () => go("tock", 0.06, (o, t2) => T2(o, t2, {
        type: "triangle",
        from: 420,
        to: 260,
        dur: 0.05,
        vol: 0.13
      })),
      bump: () => go("bump", 0.03, (o, t2) => {
        const m = 440 * 2 ** (Math.floor(Math.random() * 5) * 2 / 12);
        T2(o, t2, {
          type: "square",
          from: m,
          to: m * 1.5,
          dur: 0.09,
          vol: 0.11
        });
        T2(o, t2, {
          type: "sine",
          from: 190,
          to: 330,
          dur: 0.12,
          vol: 0.28
        });
      }),
      knock: (v) => go("knock", 0.03, (o, t2) => {
        T2(o, t2, {
          type: "triangle",
          from: 300,
          to: 120,
          dur: 0.12,
          vol: 0.28
        });
        N2(o, t2, {
          from: 1100,
          to: 300,
          dur: 0.09,
          vol: 0.2 + Math.min(0.2, v / 60)
        });
      }),
      clank: () => go("clank", 0.06, (o, t2) => {
        T2(o, t2, {
          type: "triangle",
          from: 1180,
          to: 1120,
          dur: 0.24,
          vol: 0.18
        });
        T2(o, t2, {
          type: "square",
          from: 1870,
          dur: 0.1,
          vol: 0.05
        });
      }),
      pot: () => go("pot", 0.05, (o, t2) => {
        N2(o, t2, {
          type: "highpass",
          from: 2200,
          to: 1200,
          dur: 0.16,
          vol: 0.3
        });
        T2(o, t2, {
          type: "triangle",
          from: 760,
          to: 300,
          dur: 0.1,
          vol: 0.18
        });
      }),
      dig: () => go("dig", 0.15, (o, t2) => N2(o, t2, {
        type: "lowpass",
        from: 500,
        to: 180,
        dur: 0.22,
        vol: 0.32
      })),
      puff: () => go("puff", 0.08, (o, t2) => N2(o, t2, {
        type: "bandpass",
        from: 700,
        to: 2400,
        dur: 0.25,
        vol: 0.2,
        q: 0.8
      })),
      launch: () => go("launch", 0.1, (o, t2) => {
        T2(o, t2, {
          type: "sine",
          from: 700,
          to: 260,
          dur: 0.24,
          vol: 0.18
        });
        arp(o, t2, [
          55,
          52
        ], 0.07, "sawtooth", 0.09, 0.08);
      }),
      crash: () => go("crash", 0.1, (o, t2) => {
        kick(a, o, t2, 1);
        N2(o, t2, {
          type: "lowpass",
          from: 1600,
          to: 140,
          dur: 0.35,
          vol: 0.5
        });
      })
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/input/input.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/ui/icons-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/ui/icons.js
  var K = "#2c1a10";
  var s = `stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  var HEART = svg(`<path fill="#ff4f6a" ${s} d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/><path fill="#ffc0cc" d="M5 8a2.500 2.500 0 0 1 3-2.500c-1.500.6-1.800 1.600-1.600 3z"/>`);
  var boar = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#a06a3f" ${s}/><ellipse cx="${x}" cy="${y + r * 0.3}" rx="${r * 0.45}" ry="${r * 0.33}" fill="#ffab9c" stroke="${K}" stroke-width="1.1"/><circle cx="${x - r * 0.38}" cy="${y - r * 0.25}" r="${r * 0.15}" fill="${K}"/><circle cx="${x + r * 0.38}" cy="${y - r * 0.25}" r="${r * 0.15}" fill="${K}"/>`;
  var ICONS = {
    ...kitIcons(K),
    heart: HEART,
    rival: svg(`<path fill="#fff" ${s} d="M4 12c0 7 4 10 8 10s8-3 8-10z"/><circle cx="12" cy="11.500" r="5.500" fill="#ffd0a8" ${s}/><path fill="#ffc93a" ${s} d="M5.500 8.500L4 1.500l4.500 3L12 1l3.500 3.500 4.500-3-1.500 7z"/><circle cx="9.800" cy="11.500" r="1" fill="${K}"/><circle cx="14.200" cy="11.500" r="1" fill="${K}"/>`),
    wave: svg('<path fill="currentColor" d="M12 1c1.500 4 5 6 6 10H6c1-4 4.500-6 6-10zM5 12.500h14L17 22H7z"/>'),
    twin: svg(boar(8, 14.5, 6.8) + boar(17.5, 6.8, 4.8)),
    tusk: svg(`<path fill="#fffbe8" ${s} d="M5 3c-3 9 1 17 11 18.500C10 17 9 10 11 4z"/><path fill="#fffbe8" ${s} d="M14 3c-1 6 1 11 7 13-2.500-4-3-8-1.500-12z"/>`),
    big: svg(boar(12, 12, 9.5)),
    long: svg(`<path fill="#e0a860" ${s} d="M3 9.500L20 11a2 2 0 0 1 0 4L3 16.500a3.500 3.500 0 0 1 0-7z"/><circle cx="4.500" cy="13" r="1.500" fill="${K}"/><path fill="none" stroke="#3f9f4a" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" d="M9 5h11M17 2l3 3-3 3"/>`),
    mud: svg(`<ellipse cx="12" cy="17" rx="10.500" ry="5" fill="#a06c3e" ${s}/><path fill="#a06c3e" ${s} d="M7 10c0-2 2-4 2-4s2 2 2 4a2 2 0 0 1-4 0zM14 7c0-2 1.800-4 1.800-4s1.800 2 1.800 4a1.800 1.800 0 0 1-3.600 0z"/><ellipse cx="9" cy="15.500" rx="3" ry="1" fill="#e0b88a"/>`),
    nose: svg(`<ellipse cx="12" cy="13" rx="9.500" ry="7.500" fill="#ffab9c" ${s}/><ellipse cx="8.500" cy="13" rx="1.700" ry="2.700" fill="#8a3a34"/><ellipse cx="15.500" cy="13" rx="1.700" ry="2.700" fill="#8a3a34"/><path fill="none" ${s} d="M6 3c1.500-1 1.500 1 3 0M14 2.500c1.500-1 1.500 1 3 0"/>`),
    slow: svg(`<path fill="#f2d3a0" ${s} d="M2 18c4 3 14 3 19 1 1.500-3 .5-7-1-8l-2.500 5H4z"/><circle cx="11" cy="11" r="7" fill="#ff9a2e" ${s}/><path fill="none" ${s} d="M11 15a4 4 0 1 1 4-4 2.500 2.500 0 0 1-4 1.500"/>`),
    spore: svg(`<path fill="#fff3d8" ${s} d="M9.500 12h5l1 8.500h-7z"/><path fill="#8a4ad8" ${s} d="M2.500 12.500C3 6 7 3 12 3s9 3 9.500 9.500z"/><circle cx="8" cy="8.500" r="1.700" fill="#fff"/><circle cx="14.500" cy="7" r="1.500" fill="#fff"/><circle cx="3.500" cy="17.500" r="1.200" fill="#b98ae8"/><circle cx="20.500" cy="17" r="1.200" fill="#b98ae8"/><circle cx="18" cy="21" r="1" fill="#b98ae8"/>`)
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/ui/meta-screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/ui/screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/ui/notices.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/ui/hud-base.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/ui/gauge.js
  var gauge = {};

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/ui/hud.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/core/bot.js
  var KIND = {
    good: {
      err: 6e-3,
      miss: 0,
      aim: 1
    },
    casual: {
      err: 0.03,
      miss: 0.1,
      aim: 0.35
    },
    novice: {
      err: 0.075,
      miss: 0.2,
      aim: 0
    },
    wild: {},
    idle: {}
  };
  var BOTS = Object.keys(KIND);
  var WANT = [
    "heart",
    "twin",
    "tusk",
    "nose",
    "long",
    "mud",
    "slow",
    "big",
    "spore"
  ];
  var DT = 1 / 180;
  function judge(run, b0, i, wait, aim) {
    const b = {
      ...b0
    }, F = run.flips.map((f) => ({
      ...f,
      on: 0
    })), r = run.ballR(b), len = run.len();
    let val = 0, top = 9;
    for (let t2 = 0; t2 < 1.5; t2 += DT) {
      F[i].on = t2 >= wait && t2 < wait + 0.2 ? 1 : 0;
      for (const f of F) stepFlip(f, DT);
      moveBall(b, r, F, len, DT);
      for (const m of run.bumps) {
        const dx = b.x - m.x, dy = b.y - m.y, d = Math.hypot(dx, dy);
        if (d < BUMP.r + r) return val + 3 - top * 0.4;
      }
      top = Math.min(top, b.y);
      if (b.y > TABLE.drain - 0.6) return val - 60;
      if (aim && t2 > wait) {
        for (const f of run.foes) if (!f.dead && f.mode !== "under" && Math.hypot(b.x - f.x, b.y - f.y - f.v * t2) < r + f.r) {
          const bad = f.kind === "lid" && b.y > f.y + 0.2 || f.boss && f.mode === "shut";
          return val + (bad ? 2 : 14 * aim + f.y) - t2 * 2;
        }
      }
    }
    return val - top * 0.8;
  }
  function createBot(kind = "good", seed = 1) {
    const K2 = KIND[kind] || KIND.good, rng = createRng(hashSeed(seed, kind)), plan = [
      null,
      null
    ];
    let wait = 0;
    return {
      kind,
      act(run, dt) {
        if (run.phase === "choose") {
          pickCard(run, WANT, kind === "good" || kind === "casual", rng);
          return;
        }
        if (kind === "idle") return;
        if (kind === "wild") {
          if ((wait -= dt) < 0) {
            wait = rng.range(0.1, 0.3);
            const s2 = rng.chance(0.5) ? 1 : -1;
            run.flip(s2, rng.chance(0.55));
          }
          return;
        }
        for (let i = 0; i < 2; i++) {
          const side = i ? 1 : -1, p = plan[i];
          if (p) {
            p.t -= dt;
            if (p.t <= 0 && !p.on) {
              p.on = true;
              p.t = 0.17;
              if (!p.miss) run.flip(side, 1);
            } else if (p.t <= 0) {
              run.flip(side, 0);
              p.done = (p.done || 0) + dt;
              if (p.done > 0.12) plan[i] = null;
            }
            continue;
          }
          const b = run.balls.filter((q) => !(q.wait > 0) && q.y > 2.6 && q.y < FLIP.y + 1.2 && q.vy > -1 && q.x * side > -0.45 && Math.abs(q.x) < 3.4).sort((x, y) => y.y - x.y)[0];
          if (!b) continue;
          const cands = [
            0,
            0.03,
            0.06,
            0.09,
            0.12,
            0.16,
            0.2,
            0.26,
            0.33,
            0.4
          ];
          let best = -40, w = null;
          for (const c of cands) {
            const val = judge(run, b, i, c, K2.aim);
            if (val > best) {
              best = val;
              w = c;
            }
          }
          if (w === null) {
            if (b.y > 4 && Math.abs(b.x) < 1.6) plan[i] = {
              t: 0
            };
            continue;
          }
          if (w > 0.12 && kind === "good") continue;
          plan[i] = {
            t: Math.max(0, w + rng.gauss() * K2.err),
            miss: rng.chance(K2.miss)
          };
        }
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/meta/rivals.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/meta/ads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/flow.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/game.js
  function createGame(env) {
    const { store, sfx, renderer, particles: P, hud } = env;
    return createFlow(env, (fx) => {
      let fingers = /* @__PURE__ */ new Map(), keys = {
        left: 0,
        right: 0,
        both: 0
      }, told = {}, hits = 0;
      const mode = () => store.data.settings.controls;
      const common = createCommon(env, fx, {
        first: "gnome",
        me: (run) => run.balls[0],
        colors: [
          "#f0443c",
          "#fff",
          "#3f7fd8",
          "#ffd23f"
        ]
      });
      function apply(run) {
        const on = {
          left: keys.left || keys.both,
          right: keys.right || keys.both
        };
        for (const s2 of fingers.values()) {
          if (s2 !== "right") on.left = 1;
          if (s2 !== "left") on.right = 1;
        }
        run.flip(-1, !!on.left);
        run.flip(1, !!on.right);
      }
      const free = (run) => {
        fingers.clear();
        keys = {
          left: 0,
          right: 0,
          both: 0
        };
        if (run) apply(run);
      };
      function handle(events, run) {
        for (const e of events) {
          if (e.type === "hurt") {
            P.crumbs(0, 5.6, [
              "#5a3e30",
              "#7a5a48"
            ], 12, 7);
            P.text(0, 4, t(e.kind === "drain" ? "pop.drain" : "pop.robbed"), "#ff8a7a", 0.62, 1.2);
          }
          if (common(e, run)) continue;
          switch (e.type) {
            case "flip":
              sfx.flip(e.jam);
              break;
            case "shot":
              hits++;
              sfx.shot(e.v);
              P.spark(e.x, e.y, "#fff6c8", 5, 5);
              break;
            case "tock":
              sfx.tock();
              break;
            case "launch":
              sfx.launch();
              P.smoke(e.x, e.y, "rgba(255,255,255,0.7)", 5, 0.4, 2);
              break;
            case "bump":
              sfx.bump();
              P.ring(e.x, e.y, "#fff6c8", 0.95, 0.25);
              P.spark(e.x, e.y, "#ffe14a", 6, 6);
              fx.shake(0.08);
              break;
            case "hit":
              sfx.knock(e.v);
              P.ring(e.x, e.y, "#fff", 0.5, 0.18);
              if (e.boss) {
                fx.shake(0.3);
                P.crumbs(e.x, e.y, [
                  "#ffd23f",
                  "#fff"
                ], 9, 7);
              }
              if (e.v > 11) fx.slow(0.045, 0.12);
              break;
            case "clank":
              sfx.clank();
              P.spark(e.x, e.y, "#e8eef6", 7, 5);
              if (e.boss && store.data.best.level < 8) hud.hint(t("hint.shut"), 2.4);
              break;
            case "shut":
              sfx.clank();
              break;
            case "gape":
              sfx.warn();
              break;
            case "pot":
              sfx.puff();
              break;
            case "smash":
              sfx.pot();
              common.num(e, "#ffb08a", 0.5);
              P.crumbs(e.x, e.y, [
                "#e87a4a",
                "#b04a24",
                "#fff"
              ], 12, 7);
              break;
            case "jam":
              sfx.pot();
              fx.shake(0.25);
              P.crumbs(e.x, e.y, [
                "#e87a4a",
                "#b04a24"
              ], 14, 6);
              P.text(e.x, e.y - 0.7, t("pop.jam"), "#ffb08a", 0.5, 1.1);
              break;
            case "dig":
              sfx.dig();
              P.crumbs(e.x, e.y, [
                "#7a5236",
                "#94663f"
              ], 7, 4);
              break;
            case "puff":
              sfx.puff();
              P.smoke(e.x, e.y, "#fff", 6, 0.5, 2.5);
              break;
            case "oops":
              sfx.puff();
              P.smoke(e.x, e.y, "#a06c3e", 6, 0.5, 3);
              break;
            case "spore":
              sfx.boom(0.2);
              P.smoke(e.x, e.y, "#c79af0", 14, 0.6, 5);
              P.ring(e.x, e.y, "#c79af0", e.r, 0.4);
              break;
            default:
          }
        }
      }
      return {
        start(run) {
          free(run);
          told = {};
          hits = 0;
          renderer.clear();
          P.setTurned(false);
        },
        handle,
        update(run) {
          const first = run.tutorial && run.level === 1;
          if (first && run.phase !== "over" && hits < 3) {
            const left = mode() === "both" ? 0 : Math.floor(fx.time / 1.6) % 2 ? 1 : -1, q = renderer.toScreen(left * 2.2, 4.9), w = renderer.size.w;
            hud.hand("tap", left ? w / 2 + left * Math.min(w * 0.3, renderer.size.s * 3) : q.x, Math.min(q.y + 26, renderer.size.h - 96), t("tut." + mode()));
          } else hud.hand(null);
          if (first && hits >= 3 && !told.gnome) {
            told.gnome = 1;
            hud.hint(t("hint.gnome"), 4);
          }
          if (first && run.stats.kos >= 4 && !told.bump) {
            told.bump = 1;
            hud.hint(t("hint.bump"), 4);
          }
        },
        draw(run, o) {
          renderer.render(run, o);
        },
        pointer(type, p, run) {
          if (type === "hover" || type === "move") return;
          if (type === "down") fingers.set(p.id, mode() === "both" ? "both" : p.x < renderer.size.w / 2 ? "left" : "right");
          else fingers.delete(p.id);
          apply(run);
        },
        key(name, down, run) {
          const k = name === "left" || name === "right" ? name : name === "fire" || name === "up" || name === "down" ? "both" : null;
          if (!k) return false;
          keys[k] = down ? 1 : 0;
          apply(run);
          return true;
        },
        cancel() {
          fingers.clear();
          keys = {
            left: 0,
            right: 0,
            both: 0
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
          "tip.hold",
          "tip.shroom",
          "tip.late"
        ][run.seed % 3]
      };
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PINBOAR/src/main.js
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
      // both thumbs at once: left and right flipper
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
