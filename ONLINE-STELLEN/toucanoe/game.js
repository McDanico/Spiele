// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/meta/common.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/meta/content.js
  var GAME = {
    id: "toucanoe",
    name: "TOUCANOE",
    logo: [
      "TOU",
      "CANOE"
    ]
  };
  var CONTROL_MODES = [
    "go",
    "real"
  ];
  var SETTINGS = {};
  var SETTING_TOGGLES = [];
  var WORLDS = [
    "jungle",
    "canyon",
    "swamp",
    "temple",
    "volcano"
  ];
  var LEVELS_PER_WORLD = 4;
  var ITEMS = [
    ...items("plume", {
      black: "common",
      navy: "common",
      choco: "common",
      teal: "rare",
      cherry: "rare",
      violet: "rare",
      snow: "epic",
      candy: "epic",
      gold: "legendary"
    }),
    ...items("hat", {
      none: "common",
      cap: "common",
      band: "common",
      straw: "rare",
      helmet: "rare",
      phones: "rare",
      pirate: "epic",
      propeller: "epic",
      crown: "legendary"
    }),
    ...items("boat", {
      wood: "common",
      birch: "common",
      banana: "rare",
      gator: "rare",
      tiger: "epic",
      bath: "epic",
      dragon: "legendary"
    }),
    ...nationItems("boat"),
    ...items("trail", {
      foam: "common",
      lime: "common",
      coral: "rare",
      gold: "rare",
      petal: "epic",
      rainbow: "legendary"
    })
  ];
  var DEFAULTS = {
    plume: "plume_black",
    hat: "hat_none",
    boat: "boat_wood",
    trail: "trail_foam"
  };
  var TRAILS = {
    foam: [
      "#ffffff",
      "#d2f6ff"
    ],
    lime: [
      "#c8ff7a",
      "#f0ffd8"
    ],
    coral: [
      "#ff9a8a",
      "#ffe0d8"
    ],
    gold: [
      "#ffd23f",
      "#fff4c0"
    ],
    petal: [
      "#ff8ad0",
      "#ffe0f4"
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
    "boat_birch",
    "plume_navy",
    "trail_lime",
    "boat_de",
    "hat_band",
    "plume_choco",
    "hat_straw",
    "boat_banana",
    "boat_at",
    "trail_coral",
    "plume_teal",
    "hat_helmet",
    "boat_ch",
    "boat_gator",
    "plume_cherry",
    "hat_phones",
    "trail_gold",
    "boat_fr",
    "plume_violet",
    "boat_tiger",
    "hat_pirate",
    "plume_snow",
    "trail_petal",
    "boat_bath",
    "hat_propeller",
    "plume_candy",
    "trail_rainbow",
    "boat_dragon",
    "plume_gold",
    "hat_crown"
  ];
  var ALBUM = [
    {
      title: "world.0",
      items: [
        "feather",
        "orchid",
        "beetle",
        "egg"
      ]
    },
    {
      title: "world.1",
      items: [
        "bone",
        "cactus",
        "lasso",
        "nugget"
      ]
    },
    {
      title: "world.2",
      items: [
        "mushroom",
        "boot",
        "lantern",
        "potion"
      ]
    },
    {
      title: "world.3",
      items: [
        "mask",
        "drum",
        "vase",
        "idol"
      ]
    },
    {
      title: "world.4",
      items: [
        "coal",
        "chili",
        "ruby",
        "dragonegg"
      ]
    }
  ];
  var TASKS = [
    {
      id: "kos",
      base: 60,
      per: 6,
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
      base: 15,
      per: 1.2,
      coins: 90,
      xp: 80,
      max: true
    },
    {
      id: "gates",
      base: 12,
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
      id: "near",
      base: 8,
      per: 0.7,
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
      30,
      80
    ]),
    {
      id: "gates100",
      test: (s2) => stat(s2, "gates") >= 100,
      xp: 200
    },
    {
      id: "near100",
      test: (s2) => stat(s2, "near") >= 100,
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
      score: 11e4,
      levels: 13,
      coins: 800
    }
  ];
  var RIVAL_GROW = 1.4;
  var DAILY = {
    bot: "casual",
    share: 0.8,
    min: 2e3,
    max: 4e4,
    maxTime: 600,
    maxLevel: 14
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/meta/cosmetics.js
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
  function randomUnowned(c, rnd2 = Math.random) {
    const left = ITEMS.filter((i) => WEIGHT[i.rarity] && !c.owned.includes(i.id));
    let q = rnd2() * left.reduce((a, i) => a + WEIGHT[i.rarity], 0);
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/meta/save.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/i18n/kit-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/i18n/more-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/i18n/de.js
  var de_default = {
    ...more_de_default,
    "title.first": "Paddel den Fluss hinunter und weich allem aus!",
    "title.keys": "Pfeil links und rechts",
    "title.best": "Rekord {n} \xB7 Etappe {s}",
    "hud.wave": "Etappe {n}",
    "ban.wave": "ETAPPE {n}",
    "over.level": "Etappen",
    "ban.clear": "WASSERFALL!",
    "medal.note": "Schaff die vier Etappen eines Ortes: Gold ohne Treffer, Silber mit einem.",
    "set.c.go": "Dorthin tippen",
    "set.c.real": "Echtes Paddel",
    "set.c.note.go": "Tipp auf die Seite, zu der das Kanu fahren soll.",
    "set.c.note.real": "Links paddeln lenkt nach rechts, rechts paddeln nach links.",
    "card.paddle": "Gro\xDFes Paddel",
    "card.paddle.t": "Jeder Schlag schiebt st\xE4rker.",
    "card.keel": "Wendiger Kiel",
    "card.keel.t": "Das Kanu dreht schneller, Strudel ziehen weniger.",
    "card.slim": "Schmales Kanu",
    "card.slim.t": "Passt durch engere L\xFCcken.",
    "card.bark": "Harte Rinde",
    "card.bark.t": "Schluckt einen Rempler mehr pro Etappe.",
    "card.beak": "Langer Schnabel",
    "card.beak.t": "Tilda schnappt Obst von weiter weg.",
    "card.juice": "S\xFC\xDFer Saft",
    "card.juice.t": "Obst bringt mehr Punkte.",
    "card.calm": "Ruhiges Wasser",
    "card.calm.t": "Der Fluss flie\xDFt langsamer.",
    "card.horn": "Tr\xF6te",
    "card.horn.t": "Jedes Bojentor verscheucht die Tiere dahinter.",
    "offer.title.sunk": "GEKENTERT!",
    "offer.text": "Weiter mit 2 Herzen, der Fluss vor dir ist frei.",
    "offer.yes": "Weiterpaddeln",
    "over.sunk": "GEKENTERT!",
    "over.kos": "Fr\xFCchte",
    "daily.title": "Flussfahrt des Tages",
    "rival.name": "Flusskapit\xE4nin Ottilie",
    "rival.short": "Ottilie",
    "rival.one": "Leichtmatrosin",
    "rival.two": "Steuerfrau",
    "rival.three": "Flusskapit\xE4nin",
    "rival.starts": "Ottilie legt ab",
    "rival.out": "{r} lief bei {n} auf Grund!",
    "rival.next": "Als N\xE4chstes: {x} mit {n}",
    "ban.rival": "OTTILIE \xDCBERHOLT!",
    "world.0": "Dschungel",
    "world.1": "Rote Schlucht",
    "world.2": "Nebelsumpf",
    "world.3": "Tempelfluss",
    "world.4": "Vulkan",
    "album.feather": "Papageienfeder",
    "album.orchid": "Orchidee",
    "album.beetle": "Glanzk\xE4fer",
    "album.egg": "Geflecktes Ei",
    "album.bone": "Dino-Knochen",
    "album.cactus": "Topfkaktus",
    "album.lasso": "Lasso",
    "album.nugget": "Goldklumpen",
    "album.mushroom": "Leuchtpilz",
    "album.boot": "Alter Stiefel",
    "album.lantern": "Laterne",
    "album.potion": "Zaubertrank",
    "album.mask": "Maske",
    "album.drum": "Trommel",
    "album.vase": "Vase",
    "album.idol": "Goldfigur",
    "album.coal": "Gl\xFChkohle",
    "album.chili": "Feuerchili",
    "album.ruby": "Rubin",
    "album.dragonegg": "Drachenei",
    "slot.plume": "Federn",
    "slot.boat": "Kanu",
    "slot.trail": "Kielwasser",
    "item.plume_black": "Schwarz",
    "item.plume_navy": "Marineblau",
    "item.plume_choco": "Schoko",
    "item.plume_teal": "Petrol",
    "item.plume_cherry": "Kirsche",
    "item.plume_violet": "Violett",
    "item.plume_snow": "Schnee",
    "item.plume_candy": "Bonbon",
    "item.plume_gold": "Gold",
    "item.boat_wood": "Holzkanu",
    "item.boat_birch": "Birke",
    "item.boat_banana": "Banane",
    "item.boat_gator": "Krokodil",
    "item.boat_tiger": "Tiger",
    "item.boat_bath": "Badewanne",
    "item.boat_dragon": "Drache",
    "item.trail_foam": "Schaum",
    "item.trail_lime": "Limette",
    "item.trail_coral": "Koralle",
    "item.trail_gold": "Goldstaub",
    "item.trail_petal": "Bl\xFCten",
    "item.trail_rainbow": "Regenbogen",
    "task.kos": "Schnapp dir {n} Fr\xFCchte",
    "task.gates": "Fahr durch {n} Bojentore",
    "task.near": "Fahr {n}-mal haarscharf vorbei",
    "task.level": "Erreiche Etappe {n}",
    "task.bosses": "Besiege {n} Riesenkrokodile",
    "ach.kos100": "100 Fr\xFCchte geschnappt",
    "ach.kos1000": "1.000 Fr\xFCchte geschnappt",
    "ach.kos5000": "5.000 Fr\xFCchte geschnappt",
    "ach.combo1": "30er-Serie",
    "ach.combo2": "80er-Serie",
    "ach.boss1": "Das Riesenkrokodil besiegt",
    "ach.boss25": "25 Riesenkrokodile besiegt",
    "ach.gates100": "100 Bojentore",
    "ach.near100": "100-mal haarscharf vorbei",
    "ach.wave5": "Etappe 5 erreicht",
    "ach.wave10": "Etappe 10 erreicht",
    "ach.wave20": "Etappe 20 erreicht",
    "ach.wave30": "Etappe 30 erreicht",
    "ban.boss": "RIESENKROKODIL!",
    "ban.bossdown": "ABGETAUCHT!",
    "pop.block": "RINDE H\xC4LT!",
    "pop.heart": "+1 Herz",
    "pop.near": "Haarscharf!",
    "tut.right": "Tipp rechts",
    "tut.left": "Tipp links",
    "hint.gate": "Fahr zwischen den Bojen durch und schnapp dir das Obst!",
    "hint.hold": "Halten hei\xDFt weiterpaddeln",
    "hint.fall": "Gleich kommt der Wasserfall: Etappe geschafft!",
    "hint.bank": "Weg vom Ufer! Dreimal schrammen kostet ein Herz.",
    "hint.ram": "Jetzt! Fahr auf das Krokodil drauf!",
    "new.log": "Baumstamm",
    "new.log.t": "Treibt hin und her. Warte auf die L\xFCcke.",
    "new.croc": "Krokodil",
    "new.croc.t": "Siehst du das Ausrufezeichen? Gleich schnappt es zu, halt Abstand!",
    "new.whirl": "Strudel",
    "new.whirl.t": "Zieht dein Kanu an. Paddel fr\xFCh genug dagegen!",
    "new.monkey": "Kokosaffe",
    "new.monkey.t": "Wirft Kokosn\xFCsse vom Ufer. Bleib weg vom roten Kreis!",
    "new.hippo": "Nilpferd",
    "new.hippo.t": "Taucht auf und ab. Blasen hei\xDFen: Hier kommt es gleich hoch.",
    "new.gator": "Riesenkrokodil",
    "new.gator.t": "Rote Bahn? Raus da! Nach dem Angriff ist es benommen: Ramm es mit dem Kanu.",
    "tip.early": "Tipp: Fr\xFCh und kurz paddeln. Das Kanu gleitet noch ein St\xFCck weiter.",
    "tip.near": "Tipp: Ganz knapp vorbeifahren gibt Extrapunkte.",
    "tip.boss": "Tipp: Lock das Riesenkrokodil auf eine Seite und weich im letzten Moment aus."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/i18n/kit-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/i18n/more-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/i18n/en.js
  var en_default = {
    ...more_en_default,
    "title.first": "Paddle down the river and dodge everything!",
    "title.keys": "Left and right arrow",
    "title.best": "Best {n} \xB7 Leg {s}",
    "hud.wave": "Leg {n}",
    "ban.wave": "LEG {n}",
    "over.level": "Legs",
    "ban.clear": "WATERFALL!",
    "medal.note": "Finish the four legs of a place: gold without a hit, silver with one.",
    "set.c.go": "Tap to go there",
    "set.c.real": "Real paddle",
    "set.c.note.go": "Tap the side where the canoe should go.",
    "set.c.note.real": "Paddling left steers right, paddling right steers left.",
    "card.paddle": "Big paddle",
    "card.paddle.t": "Every stroke pushes harder.",
    "card.keel": "Nimble keel",
    "card.keel.t": "The canoe turns faster, whirlpools pull less.",
    "card.slim": "Slim canoe",
    "card.slim.t": "Fits through narrower gaps.",
    "card.bark": "Tough bark",
    "card.bark.t": "Takes one more bump per leg.",
    "card.beak": "Long beak",
    "card.beak.t": "Tilda snaps up fruit from further away.",
    "card.juice": "Sweet juice",
    "card.juice.t": "Fruit gives more points.",
    "card.calm": "Calm water",
    "card.calm.t": "The river flows more slowly.",
    "card.horn": "Honker",
    "card.horn.t": "Every buoy gate scares away the animals behind it.",
    "offer.title.sunk": "CAPSIZED!",
    "offer.text": "Go on with 2 hearts, the river ahead is clear.",
    "offer.yes": "Keep paddling",
    "over.sunk": "CAPSIZED!",
    "over.kos": "Fruit",
    "daily.title": "River trip of the day",
    "rival.name": "River Captain Ottilie",
    "rival.short": "Ottilie",
    "rival.one": "Deckhand",
    "rival.two": "Helmswoman",
    "rival.three": "River Captain",
    "rival.starts": "Ottilie casts off",
    "rival.out": "{r} ran aground at {n}!",
    "rival.next": "Next: {x} with {n}",
    "ban.rival": "OTTILIE OVERTAKEN!",
    "world.0": "Jungle",
    "world.1": "Red Canyon",
    "world.2": "Misty Swamp",
    "world.3": "Temple River",
    "world.4": "Volcano",
    "album.feather": "Parrot feather",
    "album.orchid": "Orchid",
    "album.beetle": "Shiny beetle",
    "album.egg": "Speckled egg",
    "album.bone": "Dino bone",
    "album.cactus": "Potted cactus",
    "album.lasso": "Lasso",
    "album.nugget": "Gold nugget",
    "album.mushroom": "Glowing mushroom",
    "album.boot": "Old boot",
    "album.lantern": "Lantern",
    "album.potion": "Magic potion",
    "album.mask": "Mask",
    "album.drum": "Drum",
    "album.vase": "Vase",
    "album.idol": "Golden figure",
    "album.coal": "Glowing coal",
    "album.chili": "Fire chili",
    "album.ruby": "Ruby",
    "album.dragonegg": "Dragon egg",
    "slot.plume": "Feathers",
    "slot.boat": "Canoe",
    "slot.trail": "Wake",
    "item.plume_black": "Black",
    "item.plume_navy": "Navy",
    "item.plume_choco": "Chocolate",
    "item.plume_teal": "Teal",
    "item.plume_cherry": "Cherry",
    "item.plume_violet": "Violet",
    "item.plume_snow": "Snow",
    "item.plume_candy": "Candy",
    "item.plume_gold": "Gold",
    "item.boat_wood": "Wooden canoe",
    "item.boat_birch": "Birch",
    "item.boat_banana": "Banana",
    "item.boat_gator": "Crocodile",
    "item.boat_tiger": "Tiger",
    "item.boat_bath": "Bathtub",
    "item.boat_dragon": "Dragon",
    "item.trail_foam": "Foam",
    "item.trail_lime": "Lime",
    "item.trail_coral": "Coral",
    "item.trail_gold": "Gold dust",
    "item.trail_petal": "Petals",
    "item.trail_rainbow": "Rainbow",
    "task.kos": "Grab {n} pieces of fruit",
    "task.gates": "Pass {n} buoy gates",
    "task.near": "Have {n} near misses",
    "task.level": "Reach leg {n}",
    "task.bosses": "Beat {n} giant crocodiles",
    "ach.kos100": "100 pieces of fruit",
    "ach.kos1000": "1,000 pieces of fruit",
    "ach.kos5000": "5,000 pieces of fruit",
    "ach.combo1": "Streak of 30",
    "ach.combo2": "Streak of 80",
    "ach.boss1": "Beat the giant crocodile",
    "ach.boss25": "Beat 25 giant crocodiles",
    "ach.gates100": "100 buoy gates",
    "ach.near100": "100 near misses",
    "ach.wave5": "Reached leg 5",
    "ach.wave10": "Reached leg 10",
    "ach.wave20": "Reached leg 20",
    "ach.wave30": "Reached leg 30",
    "ban.boss": "GIANT CROCODILE!",
    "ban.bossdown": "IT DIVED AWAY!",
    "pop.block": "BARK HOLDS!",
    "pop.heart": "+1 heart",
    "pop.near": "Close one!",
    "tut.right": "Tap right",
    "tut.left": "Tap left",
    "hint.gate": "Go between the buoys and grab the fruit!",
    "hint.hold": "Hold to keep paddling",
    "hint.fall": "The waterfall is near: leg done!",
    "hint.bank": "Off the bank! Three scrapes cost a heart.",
    "hint.ram": "Now! Ram the crocodile!",
    "new.log": "Log",
    "new.log.t": "Drifts back and forth. Wait for the gap.",
    "new.croc": "Crocodile",
    "new.croc.t": "See the exclamation mark? It is about to snap, keep away!",
    "new.whirl": "Whirlpool",
    "new.whirl.t": "Pulls your canoe in. Paddle against it early!",
    "new.monkey": "Coconut monkey",
    "new.monkey.t": "Throws coconuts from the bank. Stay out of the red circle!",
    "new.hippo": "Hippo",
    "new.hippo.t": "Dives up and down. Bubbles mean: it comes up here.",
    "new.gator": "Giant crocodile",
    "new.gator.t": "Red lane? Get out! After the attack it is dizzy: ram it with the canoe.",
    "tip.early": "Tip: Paddle early and briefly. The canoe keeps gliding a bit.",
    "tip.near": "Tip: Passing very close gives extra points.",
    "tip.boss": "Tip: Lure the giant crocodile to one side and dodge at the last moment."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/core/data.js
  var RIVER = {
    w: 3.05,
    bend: 1.25,
    wave: 0.55,
    pull: 0.62
  };
  var CANOE = {
    r: 0.36,
    turn: 0.46,
    push: 1.75,
    cool: 0.15,
    hold: 0.25,
    max: 0.95,
    drag: 0.95,
    side: 3.2,
    back: 1.15
  };
  var FLOW = (n) => 2.35 + 0.1 * (n - 1) + 22e-4 * Math.max(0, n - 10) ** 2;
  var LENGTH = (n) => 62 + 5 * Math.min(n, 14);
  var GAP = (n) => Math.max(3.1, 5.2 - 0.12 * n);
  var ROOM = (n) => Math.max(0.98, 1.62 - 0.042 * n);
  var THINGS = {
    rock: {
      from: 1,
      w: 5
    },
    log: {
      from: 2,
      w: 2.6
    },
    croc: {
      from: 3,
      w: 2.4
    },
    whirl: {
      from: 5,
      w: 1.6
    },
    monkey: {
      from: 6,
      w: 2
    },
    hippo: {
      from: 7,
      w: 2
    }
  };
  var KINDS = Object.keys(THINGS);
  var ROCK = {
    r: [
      0.42,
      0.68
    ]
  };
  var LOG = {
    len: 1.05,
    r: 0.24,
    v: 0.95
  };
  var CROC = {
    r: 0.36,
    wake: 3.4,
    aim: 0.6,
    snap: 0.4,
    reach: 1.25,
    rest: 1.6
  };
  var WHIRL = {
    r: 1.75,
    core: 0.34,
    pull: 3.1
  };
  var MONKEY = {
    every: 1.9,
    air: 1.05,
    r: 0.62
  };
  var HIPPO = {
    r: 0.62,
    down: 1.5,
    up: 1.7
  };
  var BOSS = {
    r: 0.7,
    hunt: 1.9,
    aim: 0.85,
    dash: 0.75,
    stun: 2.4,
    hp: (k) => 2 + k
  };
  var PTS = {
    fruit: 25,
    gate: 90,
    near: 30,
    ram: 150,
    boss: 1200
  };
  var WAVES = {
    boss: 4
  };
  var cardAfter = (n) => n === 1 || n % 2 === 0;
  var CARDS = {
    paddle: {
      max: 3,
      by: 0.12
    },
    keel: {
      max: 3,
      by: 0.2
    },
    slim: {
      max: 3,
      by: 0.04
    },
    bark: {
      max: 3
    },
    beak: {
      max: 3,
      by: 0.35
    },
    juice: {
      max: 3,
      by: 0.5
    },
    calm: {
      max: 4,
      by: 0.05
    },
    horn: {
      max: 2
    },
    heart: {
      max: 9
    }
  };
  var RUN = {
    hearts: 3,
    maxHearts: 5,
    safe: 1.8,
    reason: "sunk",
    combo: {
      step: 8,
      time: 5.5
    },
    wave: 150,
    intro: 0.9,
    clear: 1.8,
    pay: {
      ko: 0.22,
      xp: 0.5
    },
    stats: {
      gates: 0,
      near: 0
    },
    cards: CARDS,
    cardAfter
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/meta/progression.js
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
  function openChest(save, rnd2 = Math.random) {
    if (save.chest.pending <= 0) return null;
    save.chest.pending--;
    save.chest.opened++;
    const coins = META.chest.coins + META.chest.perLevel * Math.min(30, save.best.level);
    save.coins += coins;
    const skin = randomUnowned(save.cosmetics, rnd2);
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/render/palette.js
  var INK = "#0d2b33";
  var WORLD = {
    jungle: {
      water: [
        "#1fb6c9",
        "#43d2dc"
      ],
      foam: "#e6fdff",
      bank: "#2f9e57",
      edge: "#d9b46a",
      far: "#1d7a48",
      plants: [
        "#3fbf62",
        "#1f8a4c",
        "#8fdc4a"
      ],
      rock: [
        "#a9b8b0",
        "#6d8078"
      ],
      hot: "#ff6fa0"
    },
    canyon: {
      water: [
        "#2a9fd0",
        "#52c0e6"
      ],
      foam: "#f2fbff",
      bank: "#e08a4a",
      edge: "#f6cf8e",
      far: "#c26a34",
      plants: [
        "#6fae4a",
        "#b9552e",
        "#f0a860"
      ],
      rock: [
        "#d9794a",
        "#9c4a2c"
      ],
      hot: "#ffd23f"
    },
    swamp: {
      water: [
        "#4f9a72",
        "#6bb487"
      ],
      foam: "#e8ffd8",
      bank: "#4b6a3c",
      edge: "#8a7a4a",
      far: "#37532f",
      plants: [
        "#6d8f42",
        "#3d5c34",
        "#a8b84a"
      ],
      rock: [
        "#8d9a80",
        "#58644e"
      ],
      hot: "#c98aff"
    },
    temple: {
      water: [
        "#2f86c4",
        "#56a8e0"
      ],
      foam: "#eef8ff",
      bank: "#c9b98a",
      edge: "#efe2b4",
      far: "#a89766",
      plants: [
        "#4fa66a",
        "#d8c792",
        "#2f7d5a"
      ],
      rock: [
        "#d6cba4",
        "#9a8c62"
      ],
      hot: "#ffb52a"
    },
    volcano: {
      water: [
        "#3a6f9c",
        "#5a90ba"
      ],
      foam: "#ffe9d8",
      bank: "#4a3a48",
      edge: "#ff8a3a",
      far: "#33262f",
      plants: [
        "#6a5464",
        "#2c2029",
        "#ff6a2a"
      ],
      rock: [
        "#6e5a68",
        "#3a2c38"
      ],
      hot: "#ffb03a"
    }
  };
  var PLUME = {
    black: [
      "#2b3340",
      "#141a24"
    ],
    navy: [
      "#2f4f9e",
      "#1b2f6a"
    ],
    choco: [
      "#6e4632",
      "#44281c"
    ],
    teal: [
      "#159a96",
      "#0a6464"
    ],
    cherry: [
      "#d8324e",
      "#8e1a34"
    ],
    violet: [
      "#8a4ad0",
      "#552a8e"
    ],
    snow: [
      "#f6fbff",
      "#b8cede"
    ],
    candy: [
      "#ff8ac6",
      "#d84a96"
    ],
    gold: [
      "#ffd23f",
      "#d8901a"
    ]
  };
  var BOAT = {
    wood: [
      "#c9803f",
      "#8a4f22"
    ],
    birch: [
      "#f4ead2",
      "#c9b48a"
    ],
    banana: [
      "#ffd93f",
      "#d8a01e"
    ],
    gator: [
      "#5fae4a",
      "#357a30"
    ],
    tiger: [
      "#ff9a2e",
      "#d86a14"
    ],
    bath: [
      "#ffffff",
      "#b9dcea"
    ],
    dragon: [
      "#e0364a",
      "#961a36"
    ]
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/render/draw-kit.js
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
  function paint(c, fill, stroke2 = INK, w = LW) {
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke2) {
      c.strokeStyle = stroke2;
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/render/figures.js
  var hull = (c, k = 1) => {
    c.beginPath();
    c.moveTo(0, -0.86 * k);
    c.quadraticCurveTo(0.44 * k, -0.4, 0.4 * k, 0.12);
    c.quadraticCurveTo(0.36 * k, 0.6, 0, 0.8 * k);
    c.quadraticCurveTo(-0.36 * k, 0.6, -0.4 * k, 0.12);
    c.quadraticCurveTo(-0.44 * k, -0.4, 0, -0.86 * k);
    c.closePath();
  };
  function drawCanoe(c, key = "wood", t2 = 0) {
    const nat = NATIONS[key], [a, b] = nat ? [
      "#ffffff",
      "#c8c8c8"
    ] : BOAT[key] || BOAT.wood;
    hull(c);
    paint(c, a, INK, 0.075);
    c.save();
    hull(c);
    c.clip();
    if (nat) {
      c.beginPath();
      c.rect(-1, -1, 2, 2);
      flag(c, colsOf({}, key), [
        -0.42,
        -0.86,
        0.84,
        1.66
      ], dirOf(key));
    } else if (key === "birch") {
      c.fillStyle = "#6a5a48";
      for (const [x, y] of [
        [
          -0.3,
          -0.3
        ],
        [
          0.2,
          -0.55
        ],
        [
          0.3,
          0.2
        ],
        [
          -0.3,
          0.3
        ],
        [
          0.1,
          0.65
        ],
        [
          -0.1,
          -0.7
        ]
      ]) c.fillRect(x - 0.08, y, 0.17, 0.045);
    } else if (key === "tiger") {
      for (let i = 0; i < 6; i++) for (const s2 of [
        -1,
        1
      ]) {
        poly(c, [
          [
            s2 * 0.45,
            -0.6 + i * 0.25
          ],
          [
            s2 * 0.45,
            -0.5 + i * 0.25
          ],
          [
            s2 * 0.2,
            -0.53 + i * 0.25
          ]
        ]);
        c.fillStyle = "#3a1c10";
        c.fill();
      }
    } else if (key === "gator") {
      c.fillStyle = "#8fd46a";
      for (let i = 0; i < 9; i++) {
        ell(c, i % 2 ? 0.28 : -0.28, -0.6 + i * 0.16, 0.07);
        c.fill();
      }
    } else if (key === "dragon") {
      c.fillStyle = "#ffb52a";
      for (let i = 0; i < 7; i++) for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.32, -0.55 + i * 0.2, 0.09, 0.11);
        c.fill();
      }
    }
    c.restore();
    if (key === "gator" || key === "dragon") {
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.14, -0.7, 0.09);
        paint(c, "#fff", INK, 0.04);
        ell(c, s2 * 0.14, -0.73, 0.04);
        c.fillStyle = INK;
        c.fill();
      }
    }
    if (key === "bath") {
      rr(c, -0.07, 0.62, 0.14, 0.2, 0.04);
      paint(c, "#c8d8e0", INK, 0.04);
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.15, 0.64, 0.06);
        paint(c, s2 < 0 ? "#ff5a5a" : "#4aa8ff", INK, 0.035);
      }
    }
    if (key === "banana") {
      ell(c, 0, -0.84, 0.08, 0.07);
      paint(c, "#6a4a1e", INK, 0.04);
    }
    c.save();
    c.translate(0, 0.02);
    c.scale(0.66, 0.74);
    hull(c);
    paint(c, key === "bath" ? "#bff0ff" : b, INK, 0.06);
    c.restore();
    rr(c, -0.29, -0.28, 0.58, 0.09, 0.03);
    paint(c, a, INK, 0.045);
  }
  function drawToucan(c, { look = {}, side = 1, mood = "", t: t2 = 0, paddle = null, dig = 0, r = 0 }) {
    const [a, b] = PLUME[look.plume] || PLUME.black, light = look.plume === "snow" || look.plume === "gold", bob = Math.sin(t2 * 3) * 0.012;
    if (paddle) {
      const p = paddle, y = 0.32 - dig * 0.42 + r, x = p * 0.62;
      tube(c, [
        -p * 0.22,
        0.1,
        p * 0.2,
        y * 0.6 + 0.02,
        x,
        y + 0.12
      ], 0.055, "#8a4f22");
      c.save();
      c.translate(x + p * 0.05, y + 0.18);
      c.rotate(-p * 0.35);
      ell(c, 0, 0.05, 0.11, 0.2);
      paint(c, "#ffb52a");
      c.restore();
    }
    ell(c, 0, 0.13 - bob, 0.29, 0.3);
    paint(c, grad(c, -0.15, 0.42, a, b));
    poly(c, [
      [
        -0.12,
        0.36
      ],
      [
        0.12,
        0.36
      ],
      [
        0.08,
        0.56
      ],
      [
        -0.08,
        0.56
      ]
    ]);
    paint(c, b);
    if (paddle) for (const s2 of [
      -1,
      1
    ]) tube(c, [
      s2 * 0.2,
      0.02,
      s2 * 0.3,
      0.1,
      paddle * (0.12 + (s2 === paddle ? 0.2 : 0)),
      0.17 - dig * 0.1
    ], 0.13, a);
    else for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.27, 0.14 - (mood === "happy" ? 0.12 : 0), 0.1, 0.2, s2 * (mood === "happy" ? 0.9 : 0.15));
      paint(c, a);
    }
    c.save();
    c.translate(0, -0.2 - bob);
    c.rotate(side * 0.05);
    c.scale(side, 1);
    ell(c, 0, 0, 0.29, 0.28);
    paint(c, a);
    ell(c, 0.07, 0.06, 0.19, 0.18);
    c.fillStyle = light ? "#ff8a3a" : "#fff6d0";
    c.fill();
    c.beginPath();
    c.moveTo(0.14, -0.17);
    c.quadraticCurveTo(0.62, -0.3, 0.78, 0.12);
    c.quadraticCurveTo(0.76, 0.24, 0.68, 0.2);
    c.quadraticCurveTo(0.5, 0.12, 0.16, 0.17);
    c.closePath();
    paint(c, grad(c, -0.25, 0.2, "#ffc22e", "#ff7a1e"));
    c.beginPath();
    c.moveTo(0.6, -0.13);
    c.quadraticCurveTo(0.74, -0.02, 0.78, 0.12);
    c.quadraticCurveTo(0.76, 0.24, 0.68, 0.2);
    c.quadraticCurveTo(0.66, 0.02, 0.6, -0.13);
    c.fillStyle = "#c8261e";
    c.fill();
    c.beginPath();
    c.moveTo(0.17, 0.03);
    c.quadraticCurveTo(0.45, -0.03, 0.72, 0.1);
    paint(c, null, INK, 0.035);
    if (mood === "happy" || mood === "scared") {
      c.beginPath();
      c.moveTo(0.17, 0.16);
      c.quadraticCurveTo(0.4, 0.13, 0.56, 0.2);
      c.quadraticCurveTo(0.38, 0.34, 0.16, 0.25);
      c.closePath();
      paint(c, "#ff9a2e");
    }
    c.scale(side, 1);
    ell(c, side * 0.06, -0.06, 0.125);
    c.fillStyle = "#5ad0ff";
    c.fill();
    eyes(c, side * 0.06, -0.06, 0, 0.095, side > 0 ? -0.3 : Math.PI + 0.3, mood === "happy" ? "" : mood, t2, 1);
    if (look.hat && look.hat !== "none") {
      c.translate(-side * 0.02, -0.2);
      c.scale(0.84, 0.84);
      hat(c, look.hat, t2);
    }
    c.restore();
  }
  function drawRock(c, r = 0.55, shape = 0.5, W2 = [
    "#a9b8b0",
    "#6d8078"
  ], t2 = 0) {
    const n = 7;
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const q = i / n * T + shape * 6, k = r * (0.88 + 0.2 * Math.sin(shape * 50 + i * 2.3));
      c[i ? "lineTo" : "moveTo"](Math.cos(q) * k, Math.sin(q) * k * 0.92);
    }
    c.closePath();
    paint(c, grad(c, -r, r, W2[0], W2[1]), INK, 0.065);
    poly(c, [
      [
        -r * 0.45,
        -r * 0.3
      ],
      [
        r * 0.05,
        -r * 0.62
      ],
      [
        r * 0.4,
        -r * 0.25
      ],
      [
        -r * 0.05,
        -r * 0.08
      ]
    ]);
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.fill();
  }
  function drawLog(c, len = 1.05, t2 = 0) {
    c.save();
    c.rotate(Math.sin(t2 * 2) * 0.05);
    rr(c, -len / 2 - 0.2, -0.25, len + 0.4, 0.5, 0.22);
    paint(c, grad(c, -0.25, 0.25, "#b9783f", "#74431f"), INK, 0.065);
    for (const [x, y] of [
      [
        -0.3,
        -0.05
      ],
      [
        0.1,
        0.08
      ],
      [
        0.25,
        -0.1
      ]
    ]) {
      c.beginPath();
      c.moveTo(x - 0.12, y);
      c.lineTo(x + 0.14, y);
      paint(c, null, "rgba(60,30,10,0.55)", 0.04);
    }
    ell(c, len / 2 + 0.08, 0, 0.13, 0.21);
    paint(c, "#f0c98a", INK, 0.05);
    ell(c, len / 2 + 0.08, 0, 0.05, 0.1);
    paint(c, null, "#a86a30", 0.035);
    tube(c, [
      -0.35,
      -0.22,
      -0.4,
      -0.38,
      -0.3,
      -0.45
    ], 0.07, "#8a4f22");
    ell(c, -0.24, -0.47, 0.1, 0.06, -0.4);
    paint(c, "#5fc24a", INK, 0.035);
    c.restore();
  }
  function drawWhirl(c, r = 1.75, t2 = 0, foam = "#fff") {
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      for (let i = 0; i <= 26; i++) {
        const u = i / 26, a = -t2 * 3.4 + k * T / 3 + u * 4.4, q = r * (0.14 + u * 0.82);
        c[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q);
      }
      c.globalAlpha = 0.75;
      c.lineCap = "round";
      c.strokeStyle = foam;
      c.lineWidth = 0.09;
      c.stroke();
    }
    c.globalAlpha = 1;
    ell(c, 0, 0, 0.36);
    c.fillStyle = "rgba(6,40,56,0.7)";
    c.fill();
    ell(c, 0, 0, 0.2);
    c.fillStyle = "rgba(3,20,32,0.8)";
    c.fill();
  }
  function drawBuoy(c, col = "#ff4f5a", t2 = 0) {
    c.translate(0, Math.sin(t2 * 3) * 0.03);
    ell(c, 0, 0.1, 0.23, 0.17);
    paint(c, col);
    poly(c, [
      [
        -0.17,
        0.05
      ],
      [
        0.17,
        0.05
      ],
      [
        0.06,
        -0.36
      ],
      [
        -0.06,
        -0.36
      ]
    ]);
    paint(c, col);
    poly(c, [
      [
        -0.125,
        -0.09
      ],
      [
        0.125,
        -0.09
      ],
      [
        0.09,
        -0.22
      ],
      [
        -0.09,
        -0.22
      ]
    ]);
    c.fillStyle = "#fff";
    c.fill();
    ell(c, 0, -0.42, 0.08);
    paint(c, "#ffd23f", INK, 0.04);
  }
  function drawFruit(c, k = 0) {
    if (k === 0) {
      ell(c, 0, 0.03, 0.22, 0.25, 0.5);
      paint(c, grad(c, -0.2, 0.25, "#ffb52a", "#ff5a3a"));
      ell(c, 0.1, -0.24, 0.11, 0.05, -0.5);
      paint(c, "#4fae3a", INK, 0.035);
    } else if (k === 1) {
      tube(c, [
        -0.24,
        -0.12,
        -0.06,
        0.26,
        0.25,
        0.02
      ], 0.15, "#ffe14a");
      ell(c, -0.25, -0.16, 0.05);
      c.fillStyle = INK;
      c.fill();
    } else {
      ell(c, 0, 0.05, 0.25, 0.23);
      paint(c, "#c8324e");
      poly(c, [
        [
          0,
          -0.2
        ],
        [
          -0.2,
          -0.36
        ],
        [
          -0.06,
          -0.26
        ],
        [
          0,
          -0.42
        ],
        [
          0.06,
          -0.26
        ],
        [
          0.2,
          -0.36
        ]
      ]);
      paint(c, "#4fae3a", INK, 0.04);
      for (const [x, y] of [
        [
          -0.1,
          0
        ],
        [
          0.08,
          0.02
        ],
        [
          0,
          0.15
        ]
      ]) {
        ell(c, x, y, 0.028, 0.04);
        c.fillStyle = "#ffd0a0";
        c.fill();
      }
    }
    ell(c, -0.08, -0.05, 0.055, 0.035, -0.6);
    c.fillStyle = "rgba(255,255,255,0.75)";
    c.fill();
  }
  var DRAW = {
    rock(c, o) {
      drawRock(c, o.r || 0.55, o.shape ?? 0.4, o.W);
    },
    log(c, o) {
      drawLog(c, 1.05, o.t);
    },
    whirl(c, o) {
      c.save();
      if (o.small) c.scale(0.42, 0.42);
      drawWhirl(c, 1.75, o.t);
      c.restore();
    },
    // crocodile: only head and back above the water; open 0…1
    croc(c, { t: t2, f = Math.PI / 2, mood = "", open = 0, mode = "" }) {
      const j = mode === "aim" ? Math.sin(t2 * 40) * 0.03 : 0;
      c.save();
      c.translate(j, 0);
      c.rotate(f - Math.PI / 2);
      for (let i = 0; i < 3; i++) {
        ell(c, Math.sin(t2 * 3 + i) * 0.04, -0.42 - i * 0.2, 0.2 - i * 0.045, 0.14);
        paint(c, "#4f9e3e");
      }
      for (const s2 of [
        -1,
        1
      ]) {
        c.save();
        c.translate(s2 * 0.05, -0.05);
        c.rotate(-s2 * open * 0.45);
        c.beginPath();
        c.moveTo(-s2 * 0.05, -0.12);
        c.lineTo(s2 * 0.26, -0.1);
        c.quadraticCurveTo(s2 * 0.26, 0.4, s2 * 0.1, 0.6);
        c.lineTo(-s2 * 0.05, 0.6);
        c.closePath();
        paint(c, "#63b84a");
        for (let i = 0; i < 4; i++) {
          poly(c, [
            [
              -s2 * 0.03,
              0.08 + i * 0.13
            ],
            [
              -s2 * 0.03,
              0.18 + i * 0.13
            ],
            [
              -s2 * 0.13,
              0.13 + i * 0.13
            ]
          ]);
          paint(c, "#fff", INK, 0.025);
        }
        ell(c, s2 * 0.08, 0.5, 0.035);
        c.fillStyle = INK;
        c.fill();
        c.restore();
      }
      ell(c, 0, -0.16, 0.3, 0.2);
      paint(c, "#63b84a");
      eyes(c, 0, -0.24, 0.17, 0.11, Math.PI / 2, mood || "angry", t2);
      c.restore();
    },
    hippo(c, { t: t2, mood = "", mode = "up" }) {
      if (mode !== "up") {
        for (const s2 of [
          -1,
          1
        ]) {
          const u = (t2 * 0.9 + (s2 > 0 ? 0.5 : 0)) % 1;
          ell(c, s2 * 0.2, -0.05 - u * 0.12, 0.09 * (1.3 - u));
          c.globalAlpha = 1 - u;
          paint(c, null, "#fff", 0.045);
          c.globalAlpha = 1;
        }
        ell(c, 0, 0, 0.6, 0.42);
        c.fillStyle = "rgba(60,40,90,0.35)";
        c.fill();
        return;
      }
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.36, -0.38, 0.13, 0.12);
        paint(c, "#9d86c4");
        ell(c, s2 * 0.36, -0.37, 0.06);
        c.fillStyle = "#ffb0c0";
        c.fill();
      }
      ell(c, 0, -0.08, 0.5, 0.42);
      paint(c, grad(c, -0.5, 0.3, "#b7a2dc", "#8a72b4"));
      ell(c, 0, 0.26, 0.56, 0.32);
      paint(c, "#c4b1e4");
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.23, 0.13, 0.06, 0.08);
        c.fillStyle = "#5a4486";
        c.fill();
        rr(c, s2 * 0.24 - 0.06, 0.36, 0.12, 0.15, 0.03);
        paint(c, "#fff", INK, 0.035);
      }
      eyes(c, 0, -0.2, 0.21, 0.11, Math.PI / 2, mood || "angry", t2);
    },
    monkey(c, { t: t2, mood = "", arm = 0 }) {
      tube(c, [
        0.2,
        0.3,
        0.6,
        0.36,
        0.55,
        0,
        0.5,
        -0.2,
        0.66,
        -0.2
      ], 0.09, "#8a5230");
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.3, -0.18, 0.12);
        paint(c, "#a8683c");
        ell(c, s2 * 0.3, -0.18, 0.06);
        c.fillStyle = "#ffd0a0";
        c.fill();
      }
      ell(c, 0, 0.26, 0.24, 0.26);
      paint(c, "#a8683c");
      tube(c, [
        -0.18,
        0.14,
        -0.4,
        0.1 - arm * 0.3,
        -0.36,
        -0.1 - arm * 0.5
      ], 0.1, "#a8683c");
      if (arm > 0.2) {
        ell(c, -0.38, -0.32 - arm * 0.4, 0.17);
        paint(c, "#6e4426");
      }
      ell(c, 0, -0.16, 0.29, 0.27);
      paint(c, "#a8683c");
      ell(c, 0, -0.08, 0.22, 0.17);
      c.fillStyle = "#ffd8b0";
      c.fill();
      eyes(c, 0, -0.18, 0.1, 0.085, Math.PI / 2, mood || "angry", t2);
      c.beginPath();
      c.arc(0, -0.05, 0.1, 0.15, Math.PI - 0.15);
      c.closePath();
      paint(c, "#c8324e", INK, 0.03);
    },
    // boss: the giant crocodile with a crown of reeds
    gator(c, { t: t2, mood = "", mode = "", hurt = 0, open = 0 }) {
      const dz = mode === "stun", j = mode === "aim" ? Math.sin(t2 * 45) * 0.05 : 0;
      c.save();
      c.translate(j, 0);
      if (dz) c.rotate(Math.sin(t2 * 3) * 0.2);
      for (let i = 3; i >= 0; i--) {
        const x = Math.sin(t2 * 4 + i) * 0.1 * (i + 1);
        ell(c, x, 0.75 + i * 0.36, 0.52 - i * 0.1, 0.32);
        paint(c, "#3f8a4a", INK, 0.07);
        poly(c, [
          [
            x - 0.12,
            0.85 + i * 0.36
          ],
          [
            x + 0.12,
            0.85 + i * 0.36
          ],
          [
            x,
            0.56 + i * 0.36
          ]
        ]);
        paint(c, "#ffd23f", INK, 0.045);
      }
      for (const s2 of [
        -1,
        1
      ]) {
        c.save();
        c.rotate(-s2 * open * 0.3);
        c.beginPath();
        c.moveTo(0, 0.2);
        c.lineTo(s2 * 0.56, 0.1);
        c.quadraticCurveTo(s2 * 0.6, -0.9, s2 * 0.26, -1.25);
        c.lineTo(0, -1.25);
        c.closePath();
        paint(c, grad(c, -1.2, 0.2, "#7ad05a", "#4a9a4a"), INK, 0.075);
        for (let i = 0; i < 5; i++) {
          poly(c, [
            [
              s2 * 0.03,
              -1.1 + i * 0.22
            ],
            [
              s2 * 0.03,
              -0.93 + i * 0.22
            ],
            [
              -s2 * 0.13,
              -1.02 + i * 0.22
            ]
          ]);
          paint(c, "#fff", INK, 0.03);
        }
        ell(c, s2 * 0.2, -1.1, 0.07);
        c.fillStyle = INK;
        c.fill();
        c.restore();
      }
      ell(c, 0, 0.3, 0.72, 0.5);
      paint(c, "#5fb84e", INK, 0.075);
      c.save();
      c.translate(0, 0.02);
      eyes(c, 0, 0.12, 0.36, 0.23, -Math.PI / 2, dz ? "dizzy" : mood || "angry", t2);
      c.restore();
      c.save();
      c.translate(0, 0.62);
      c.scale(1.5, 1.2);
      hat(c, "crown", t2);
      c.restore();
      if (hurt > 0.4) parts(c, [
        [
          "r",
          -0.6,
          0.3,
          0.3,
          0.12,
          0.04,
          "#ffe0c0"
        ]
      ]);
      if (dz) for (let i = 0; i < 3; i++) {
        const a = t2 * 4 + i * T / 3;
        star(c, Math.cos(a) * 0.8, 0.1 + Math.sin(a) * 0.35, 0.15);
        paint(c, "#ffe14a");
      }
      c.restore();
    }
  };
  var leaf = (c, x, y, l, w, a, col) => {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(l * 0.5, -w, l, 0);
    c.quadraticCurveTo(l * 0.5, w, 0, 0);
    c.closePath();
    paint(c, col, INK, 0.045);
    c.restore();
  };
  var fern = (c, a, b, n = 8) => {
    for (let i = 0; i < n; i++) leaf(c, 0, 0, 0.72, 0.17, i / n * T + 0.2, i % 2 ? a : b);
  };
  var bush = (c, a, b) => {
    for (const [x, y, r] of [
      [
        -0.3,
        0.12,
        0.38
      ],
      [
        0.32,
        0.14,
        0.36
      ],
      [
        0,
        -0.16,
        0.42
      ]
    ]) {
      ell(c, x, y, r);
      paint(c, a, INK, 0.055);
    }
    for (const [x, y] of [
      [
        -0.3,
        0.02
      ],
      [
        0.05,
        -0.28
      ],
      [
        0.3,
        0.06
      ]
    ]) {
      ell(c, x, y, 0.13, 0.09);
      c.fillStyle = b;
      c.fill();
    }
  };
  var flower = (c, k, m = "#ffd23f") => {
    for (let i = 0; i < 5; i++) {
      ell(c, Math.cos(i * 1.257) * 0.2, Math.sin(i * 1.257) * 0.2, 0.16);
      paint(c, k, INK, 0.045);
    }
    ell(c, 0, 0, 0.12);
    paint(c, m, INK, 0.04);
  };
  var PLANTS = {
    jungle: [
      (c, W2) => fern(c, W2.plants[0], W2.plants[2]),
      (c, W2) => bush(c, W2.plants[1], W2.plants[0]),
      (c, W2) => {
        fern(c, W2.plants[1], W2.plants[0], 6);
        flower(c, W2.hot);
      },
      (c, W2) => {
        for (let i = 0; i < 6; i++) leaf(c, 0, 0, 0.85, 0.13, i * 1.047, W2.plants[2]);
        for (const [x, y] of [
          [
            -0.1,
            0
          ],
          [
            0.1,
            0.04
          ],
          [
            0,
            -0.1
          ]
        ]) {
          ell(c, x, y, 0.12);
          paint(c, "#8a5230", INK, 0.04);
        }
      }
    ],
    canyon: [
      (c, W2) => drawRock(c, 0.6, 0.2, W2.rock),
      (c, W2) => {
        rr(c, -0.15, -0.55, 0.3, 1.05, 0.15);
        paint(c, W2.plants[0]);
        for (const s2 of [
          -1,
          1
        ]) tube(c, [
          s2 * 0.1,
          0.1,
          s2 * 0.42,
          0.12,
          s2 * 0.38,
          -0.25
        ], 0.17, W2.plants[0]);
        ell(c, 0, -0.55, 0.1);
        paint(c, "#ff6f91", INK, 0.04);
      },
      (c, W2) => {
        drawRock(c, 0.42, 0.7, W2.rock);
        c.translate(0.35, 0.2);
        drawRock(c, 0.25, 0.4, W2.rock);
      },
      (c, W2) => {
        for (let i = 0; i < 7; i++) tube(c, [
          0,
          0.2,
          (i - 3) * 0.08,
          -0.1,
          (i - 3) * 0.17,
          -0.35
        ], 0.05, W2.plants[2]);
      }
    ],
    swamp: [
      (c, W2) => bush(c, W2.plants[1], W2.plants[0]),
      (c, W2) => {
        for (let i = 0; i < 5; i++) {
          const x = (i - 2) * 0.17;
          tube(c, [
            x,
            0.4,
            x + 0.03,
            0,
            x,
            -0.35 + i % 2 * 0.15
          ], 0.05, W2.plants[2]);
          rr(c, x - 0.06, -0.55 + i % 2 * 0.15, 0.12, 0.26, 0.06);
          paint(c, "#6e4426", INK, 0.04);
        }
      },
      (c, W2) => {
        for (const [x, y, r] of [
          [
            -0.2,
            0.1,
            0.32
          ],
          [
            0.25,
            -0.08,
            0.25
          ]
        ]) {
          rr(c, x - 0.08, y, 0.16, 0.32, 0.05);
          paint(c, "#f0e6d0", INK, 0.04);
          c.beginPath();
          c.arc(x, y + 0.03, r, Math.PI, 0);
          c.closePath();
          paint(c, W2.hot);
          ell(c, x - 0.08, y - r * 0.45, 0.05);
          c.fillStyle = "#fff";
          c.fill();
        }
      },
      (c, W2) => {
        for (let i = 0; i < 5; i++) tube(c, [
          0,
          0,
          Math.cos(i * 1.257) * 0.3,
          Math.sin(i * 1.257) * 0.3 + 0.1,
          Math.cos(i * 1.257) * 0.6,
          Math.sin(i * 1.257) * 0.6
        ], 0.09, "#6a5236");
        ell(c, 0, 0, 0.3);
        paint(c, W2.plants[1]);
      }
    ],
    temple: [
      (c, W2) => {
        rr(c, -0.5, -0.42, 1, 0.84, 0.08);
        paint(c, W2.rock[0]);
        rr(c, -0.33, -0.26, 0.66, 0.52, 0.05);
        paint(c, W2.rock[1], INK, 0.04);
        poly(c, [
          [
            -0.16,
            0.12
          ],
          [
            0.16,
            0.12
          ],
          [
            0,
            -0.16
          ]
        ]);
        paint(c, W2.hot, INK, 0.04);
      },
      (c, W2) => bush(c, W2.plants[0], "#8fd46a"),
      (c, W2) => {
        rr(c, -0.38, -0.5, 0.76, 1, 0.14);
        paint(c, W2.rock[0]);
        for (const s2 of [
          -1,
          1
        ]) {
          rr(c, s2 * 0.17 - 0.1, -0.24, 0.2, 0.13, 0.02);
          c.fillStyle = INK;
          c.fill();
        }
        rr(c, -0.07, -0.12, 0.14, 0.26, 0.03);
        paint(c, W2.rock[1], INK, 0.035);
        rr(c, -0.22, 0.22, 0.44, 0.14, 0.03);
        paint(c, "#c8463a", INK, 0.035);
      },
      (c, W2) => fern(c, W2.plants[0], W2.plants[2], 7)
    ],
    volcano: [
      (c, W2) => drawRock(c, 0.6, 0.55, W2.rock),
      (c, W2) => {
        drawRock(c, 0.55, 0.85, W2.rock);
        tube(c, [
          -0.3,
          0.1,
          -0.05,
          -0.12,
          0.05,
          0.1,
          0.2,
          0.2,
          0.32,
          -0.05
        ], 0.05, W2.plants[2], "#c83a14");
      },
      (c, W2) => {
        poly(c, [
          [
            -0.55,
            0.4
          ],
          [
            -0.15,
            -0.35
          ],
          [
            0.15,
            -0.35
          ],
          [
            0.55,
            0.4
          ]
        ]);
        paint(c, W2.rock[1]);
        ell(c, 0, -0.35, 0.16, 0.07);
        paint(c, W2.hot, INK, 0.04);
        tube(c, [
          0.04,
          -0.32,
          0.14,
          -0.05,
          0.1,
          0.15
        ], 0.07, W2.plants[2], "#c83a14");
      },
      (c, W2) => {
        tube(c, [
          0,
          0.45,
          0.03,
          0.1,
          0,
          -0.3
        ], 0.1, "#231820");
        for (const s2 of [
          -1,
          1
        ]) tube(c, [
          0,
          0.05,
          s2 * 0.2,
          -0.05,
          s2 * 0.3,
          -0.32
        ], 0.06, "#231820");
      }
    ]
  };
  var W = "#ffffff";
  var G = "#ffd23f";
  var R = "#ff5a5a";
  var B = "#4ab4ff";
  var S2 = "#b8c6cc";
  var N = "#4fae5a";
  var O = "#ff9a3a";
  var V = "#a87aff";
  var D = "#8a5230";
  var FINDS = {
    feather: [
      [
        "e",
        0.02,
        -0.05,
        0.16,
        0.42,
        R,
        0.5
      ],
      [
        "k",
        [
          0.22,
          -0.4,
          0,
          0,
          -0.24,
          0.42
        ],
        0.05
      ],
      [
        "e",
        0.12,
        -0.24,
        0.07,
        0.15,
        G,
        0.5
      ]
    ],
    orchid: [
      [
        "e",
        -0.23,
        -0.05,
        0.2,
        0.14,
        "#ff8ad0"
      ],
      [
        "e",
        0.23,
        -0.05,
        0.2,
        0.14,
        "#ff8ad0"
      ],
      [
        "e",
        0,
        -0.26,
        0.13,
        0.2,
        "#ffc0e6"
      ],
      [
        "e",
        -0.13,
        0.2,
        0.12,
        0.2,
        "#ffc0e6",
        0.4
      ],
      [
        "e",
        0.13,
        0.2,
        0.12,
        0.2,
        "#ffc0e6",
        -0.4
      ],
      [
        "e",
        0,
        0.02,
        0.1,
        0.11,
        V
      ]
    ],
    beetle: [
      [
        "k",
        [
          -0.36,
          -0.1,
          0,
          0,
          0.36,
          -0.1
        ],
        0.05
      ],
      [
        "k",
        [
          -0.38,
          0.14,
          0,
          0.1,
          0.38,
          0.14
        ],
        0.05
      ],
      [
        "e",
        0,
        0.07,
        0.27,
        0.34,
        "#2ab8a0"
      ],
      [
        "e",
        0,
        -0.28,
        0.16,
        0.12,
        "#17705e"
      ],
      [
        "k",
        [
          0,
          -0.18,
          0,
          0.1,
          0,
          0.4
        ],
        0.04
      ],
      [
        "h",
        -0.12,
        -0.02,
        0.06
      ]
    ],
    egg: [
      [
        "e",
        0,
        0.04,
        0.29,
        0.38,
        "#fff3d0"
      ],
      [
        "d",
        -0.1,
        -0.06,
        0.05,
        0.05,
        G
      ],
      [
        "d",
        0.12,
        0.05,
        0.06,
        0.06,
        G
      ],
      [
        "d",
        -0.04,
        0.2,
        0.05,
        0.05,
        G
      ],
      [
        "h",
        -0.12,
        -0.18,
        0.06
      ]
    ],
    bone: [
      [
        "l",
        [
          -0.26,
          0.24,
          0,
          0,
          0.26,
          -0.24
        ],
        0.14,
        W
      ],
      [
        "e",
        -0.36,
        0.2,
        0.1,
        0.1,
        W
      ],
      [
        "e",
        -0.22,
        0.36,
        0.1,
        0.1,
        W
      ],
      [
        "e",
        0.36,
        -0.2,
        0.1,
        0.1,
        W
      ],
      [
        "e",
        0.22,
        -0.36,
        0.1,
        0.1,
        W
      ],
      [
        "l",
        [
          -0.2,
          0.2,
          0,
          0,
          0.2,
          -0.2
        ],
        0.1,
        W
      ]
    ],
    cactus: [
      [
        "r",
        -0.13,
        -0.42,
        0.26,
        0.6,
        0.13,
        N
      ],
      [
        "l",
        [
          -0.1,
          0,
          -0.32,
          0,
          -0.28,
          -0.2
        ],
        0.11,
        N
      ],
      [
        "p",
        [
          [
            -0.25,
            0.14
          ],
          [
            0.25,
            0.14
          ],
          [
            0.17,
            0.46
          ],
          [
            -0.17,
            0.46
          ]
        ],
        O
      ],
      [
        "e",
        0,
        -0.44,
        0.09,
        0.08,
        "#ff8ad0"
      ]
    ],
    lasso: [
      [
        "k",
        [
          0.34,
          0.42,
          0.3,
          0.2,
          0.12,
          0.14
        ],
        0.13
      ],
      [
        "e",
        -0.04,
        -0.1,
        0.34,
        0.24,
        "#e8b66a"
      ],
      [
        "d",
        -0.04,
        -0.1,
        0.22,
        0.13,
        "#3a2c28"
      ],
      [
        "l",
        [
          0.1,
          0.12,
          0.28,
          0.2,
          0.34,
          0.42
        ],
        0.07,
        "#e8b66a"
      ]
    ],
    nugget: [
      [
        "p",
        [
          [
            -0.36,
            0.1
          ],
          [
            -0.2,
            -0.26
          ],
          [
            0.12,
            -0.32
          ],
          [
            0.38,
            -0.04
          ],
          [
            0.28,
            0.3
          ],
          [
            -0.16,
            0.34
          ]
        ],
        G
      ],
      [
        "p",
        [
          [
            -0.2,
            -0.26
          ],
          [
            0.12,
            -0.32
          ],
          [
            0.02,
            -0.04
          ]
        ],
        "#fff0a0"
      ],
      [
        "h",
        0.12,
        0.08,
        0.05
      ]
    ],
    mushroom: [
      [
        "r",
        -0.1,
        0,
        0.2,
        0.42,
        0.06,
        "#f4ead2"
      ],
      [
        "p",
        [
          [
            -0.4,
            0.06
          ],
          [
            -0.26,
            -0.28
          ],
          [
            0,
            -0.4
          ],
          [
            0.26,
            -0.28
          ],
          [
            0.4,
            0.06
          ]
        ],
        V
      ],
      [
        "d",
        -0.15,
        -0.12,
        0.06,
        0.05,
        W
      ],
      [
        "d",
        0.12,
        -0.18,
        0.06,
        0.05,
        W
      ]
    ],
    boot: [
      [
        "p",
        [
          [
            -0.28,
            -0.42
          ],
          [
            0.04,
            -0.42
          ],
          [
            0.06,
            0.06
          ],
          [
            0.38,
            0.14
          ],
          [
            0.4,
            0.34
          ],
          [
            -0.28,
            0.34
          ]
        ],
        N
      ],
      [
        "r",
        -0.32,
        0.3,
        0.76,
        0.11,
        0.03,
        "#2a5a34"
      ],
      [
        "r",
        -0.32,
        -0.46,
        0.4,
        0.11,
        0.03,
        "#8fd46a"
      ]
    ],
    lantern: [
      [
        "k",
        [
          -0.16,
          -0.26,
          0,
          -0.56,
          0.16,
          -0.26
        ],
        0.05
      ],
      [
        "r",
        -0.22,
        -0.28,
        0.44,
        0.1,
        0.03,
        S2
      ],
      [
        "r",
        -0.18,
        -0.18,
        0.36,
        0.44,
        0.05,
        "#fff0a0"
      ],
      [
        "e",
        0,
        0.06,
        0.08,
        0.13,
        O
      ],
      [
        "r",
        -0.24,
        0.26,
        0.48,
        0.13,
        0.03,
        S2
      ]
    ],
    potion: [
      [
        "r",
        -0.08,
        -0.42,
        0.16,
        0.3,
        0.03,
        "#d8f4ff"
      ],
      [
        "e",
        0,
        0.12,
        0.31,
        0.3,
        "#d8f4ff"
      ],
      [
        "d",
        0,
        0.18,
        0.25,
        0.2,
        "#8adc4a"
      ],
      [
        "r",
        -0.1,
        -0.5,
        0.2,
        0.12,
        0.03,
        D
      ],
      [
        "d",
        -0.08,
        0.14,
        0.045,
        0.045,
        W
      ],
      [
        "d",
        0.08,
        0.2,
        0.035,
        0.035,
        W
      ]
    ],
    mask: [
      [
        "p",
        [
          [
            -0.32,
            -0.38
          ],
          [
            0.32,
            -0.38
          ],
          [
            0.3,
            0.14
          ],
          [
            0,
            0.48
          ],
          [
            -0.3,
            0.14
          ]
        ],
        O
      ],
      [
        "d",
        -0.13,
        -0.12,
        0.08,
        0.06
      ],
      [
        "d",
        0.13,
        -0.12,
        0.08,
        0.06
      ],
      [
        "p",
        [
          [
            -0.06,
            -0.06
          ],
          [
            0.06,
            -0.06
          ],
          [
            0.08,
            0.14
          ],
          [
            -0.08,
            0.14
          ]
        ],
        R
      ],
      [
        "r",
        -0.15,
        0.2,
        0.3,
        0.09,
        0.02,
        W
      ],
      [
        "k",
        [
          -0.24,
          -0.27,
          0,
          -0.32,
          0.24,
          -0.27
        ],
        0.05,
        "#2ab8a0"
      ]
    ],
    drum: [
      [
        "p",
        [
          [
            -0.34,
            -0.2
          ],
          [
            0.34,
            -0.2
          ],
          [
            0.22,
            0.42
          ],
          [
            -0.22,
            0.42
          ]
        ],
        R
      ],
      [
        "k",
        [
          -0.3,
          -0.1,
          -0.16,
          0.16,
          -0.04,
          0.4
        ],
        0.04,
        W
      ],
      [
        "k",
        [
          0.3,
          -0.1,
          0.16,
          0.16,
          0.04,
          0.4
        ],
        0.04,
        W
      ],
      [
        "e",
        0,
        -0.22,
        0.36,
        0.14,
        "#fff3d0"
      ]
    ],
    vase: [
      [
        "p",
        [
          [
            -0.14,
            -0.44
          ],
          [
            0.14,
            -0.44
          ],
          [
            0.1,
            -0.24
          ],
          [
            0.32,
            0.06
          ],
          [
            0.16,
            0.44
          ],
          [
            -0.16,
            0.44
          ],
          [
            -0.32,
            0.06
          ],
          [
            -0.1,
            -0.24
          ]
        ],
        "#e87a4a"
      ],
      [
        "k",
        [
          -0.27,
          0.02,
          0,
          0.1,
          0.27,
          0.02
        ],
        0.06,
        W
      ],
      [
        "k",
        [
          -0.24,
          0.18,
          0,
          0.26,
          0.24,
          0.18
        ],
        0.05,
        B
      ]
    ],
    idol: [
      [
        "r",
        -0.24,
        0.24,
        0.48,
        0.2,
        0.04,
        S2
      ],
      [
        "e",
        0,
        0.08,
        0.2,
        0.22,
        G
      ],
      [
        "e",
        0,
        -0.2,
        0.24,
        0.21,
        G
      ],
      [
        "d",
        -0.09,
        -0.22,
        0.045
      ],
      [
        "d",
        0.09,
        -0.22,
        0.045
      ],
      [
        "k",
        [
          -0.1,
          -0.1,
          0,
          -0.04,
          0.1,
          -0.1
        ],
        0.04
      ],
      [
        "p",
        [
          [
            -0.18,
            -0.36
          ],
          [
            0,
            -0.52
          ],
          [
            0.18,
            -0.36
          ]
        ],
        R
      ]
    ],
    coal: [
      [
        "p",
        [
          [
            -0.36,
            0.12
          ],
          [
            -0.24,
            -0.24
          ],
          [
            0.1,
            -0.34
          ],
          [
            0.36,
            -0.08
          ],
          [
            0.24,
            0.3
          ],
          [
            -0.2,
            0.34
          ]
        ],
        "#3a3442"
      ],
      [
        "p",
        [
          [
            -0.24,
            -0.24
          ],
          [
            0.1,
            -0.34
          ],
          [
            0,
            -0.06
          ]
        ],
        "#6a6276"
      ],
      [
        "k",
        [
          0.05,
          0.1,
          0.14,
          0.16,
          0.1,
          0.26
        ],
        0.05,
        O
      ]
    ],
    chili: [
      [
        "l",
        [
          -0.24,
          -0.26,
          0.3,
          -0.24,
          0.16,
          0.4
        ],
        0.2,
        R
      ],
      [
        "k",
        [
          -0.28,
          -0.3,
          -0.36,
          -0.4,
          -0.28,
          -0.48
        ],
        0.08,
        N
      ],
      [
        "h",
        0.02,
        -0.16,
        0.06
      ]
    ],
    ruby: [
      [
        "p",
        [
          [
            -0.24,
            -0.3
          ],
          [
            0.24,
            -0.3
          ],
          [
            0.4,
            -0.04
          ],
          [
            0,
            0.42
          ],
          [
            -0.4,
            -0.04
          ]
        ],
        "#e0243c"
      ],
      [
        "p",
        [
          [
            -0.24,
            -0.3
          ],
          [
            0,
            -0.04
          ],
          [
            -0.4,
            -0.04
          ]
        ],
        "#ff7a8a"
      ],
      [
        "p",
        [
          [
            0,
            -0.04
          ],
          [
            0.24,
            -0.3
          ],
          [
            0.4,
            -0.04
          ]
        ],
        "#ffb0b8"
      ]
    ],
    dragonegg: [
      [
        "e",
        0,
        0.04,
        0.3,
        0.39,
        "#c8324e"
      ],
      [
        "k",
        [
          -0.2,
          -0.1,
          -0.1,
          0,
          0,
          -0.1,
          0.1,
          0,
          0.2,
          -0.1
        ],
        0.05,
        G
      ],
      [
        "k",
        [
          -0.24,
          0.1,
          -0.12,
          0.2,
          0,
          0.1,
          0.12,
          0.2,
          0.24,
          0.1
        ],
        0.05,
        G
      ],
      [
        "h",
        -0.12,
        -0.2,
        0.06
      ]
    ]
  };
  var drawFind = (c, id) => parts(c, FINDS[id] || FINDS.feather);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/render/view.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/render/renderer.js
  var rnd = (i, k) => {
    const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  function createRenderer(canvas) {
    let sprites = null, key = "", wake = [], camX = 0, fade = 0, ouch = 0, side = 1, falls = [], roll = 0;
    const v = createView(canvas, (z, zoom) => {
      z.turned = false;
      z.s = Math.max(Math.min(z.w / 8.4, z.h / 9.3), z.h * 0.72 / 17) * zoom;
      z.cx = z.w / 2;
      z.cy = z.h * 0.72;
    }, () => {
      sprites = null;
    }), { c, size, at, toScreen } = v;
    const M = canvas.ownerDocument;
    function look(id) {
      if (sprites && key === id) return;
      if (key && key !== id) fade = 1;
      key = id;
      const px = Math.max(24, Math.round(size.s * size.dpr * 2));
      sprites = PLANTS[id].map((f) => {
        const m = M.createElement("canvas");
        m.width = m.height = px;
        const g = m.getContext("2d");
        g.translate(px / 2, px / 2);
        g.scale(px / 2, px / 2);
        f(g, WORLD[id]);
        return m;
      });
    }
    function river(mid, hy, t2, id, drift) {
      const W2 = WORLD[id], s2 = size.s, y0 = v.toWorld(0, 0).y - 1, y1 = v.toWorld(0, size.h).y + 1, R2 = RIVER.w, step = 0.5;
      c.fillStyle = W2.bank;
      c.fillRect(-20, -20, size.w + 40, size.h + 40);
      for (let j = Math.floor(y0 / 1.6); j <= y1 / 1.6; j++) for (const k of [
        -1,
        1
      ]) {
        const m = mid(j * 1.6), p = toScreen(m + k * (R2 + 2.4 + rnd(j, k + 5) * 0.8), j * 1.6);
        c.fillStyle = W2.far;
        c.beginPath();
        c.ellipse(p.x + k * s2 * 20, p.y, s2 * 20, s2 * 1.25, 0, 0, T);
        c.fill();
      }
      const path = (r) => {
        c.beginPath();
        for (let y = y0; y <= y1; y += step) {
          const p = toScreen(mid(y) - r - Math.sin(y * 2.3) * 0.08, y);
          c.lineTo(p.x, p.y);
        }
        for (let y = y1; y >= y0; y -= step) {
          const p = toScreen(mid(y) + r + Math.sin(y * 2.7) * 0.08, y);
          c.lineTo(p.x, p.y);
        }
        c.closePath();
      };
      path(R2 + 0.42);
      c.fillStyle = INK;
      c.fill();
      path(R2 + 0.34);
      c.fillStyle = W2.edge;
      c.fill();
      path(R2 + 0.1);
      c.fillStyle = W2.foam;
      c.fill();
      path(R2);
      c.fillStyle = W2.water[0];
      c.fill();
      c.save();
      path(R2);
      c.clip();
      path(R2 * 0.55);
      c.fillStyle = W2.water[1];
      c.globalAlpha = 0.45;
      c.fill();
      c.globalAlpha = 1;
      c.strokeStyle = W2.foam;
      c.lineCap = "round";
      const n = Math.floor((y1 - y0) * 1.5);
      for (let i = 0; i < n; i++) {
        const j = Math.floor((y0 - drift) / 0.66) + i, y = j * 0.66 + drift, x = mid(y) + (rnd(j, 1) * 2 - 1) * (R2 - 0.3), p = toScreen(x, y), l = s2 * (0.3 + rnd(j, 2) * 0.6), dx = (mid(y - 0.5) - mid(y + 0.5)) * l;
        c.globalAlpha = 0.25 + rnd(j, 3) * 0.4;
        c.lineWidth = s2 * (0.04 + rnd(j, 4) * 0.035);
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.lineTo(p.x + dx, p.y - l);
        c.stroke();
      }
      c.globalAlpha = 1;
      c.restore();
      const half = size.w / s2 / 2 + 2, mx = v.toWorld(size.w / 2, 0).x;
      for (let j = Math.floor(y0 / 0.95) - 1; j <= y1 / 0.95 + 1; j++) for (const k of [
        -1,
        1
      ]) {
        const y = j * 0.95, m = mid(y);
        for (let i = 0, x = R2 + 0.95 + rnd(j, k + 11) * 0.5; Math.abs(m + k * x - mx) < half && i < 40; i++, x += 1.15 + rnd(j * 3 + i, 7) * 0.7) {
          if (rnd(j, i * 2 + k + 20) < 0.2) continue;
          const p = toScreen(m + k * x, y + rnd(j, i + 30) * 0.5), z = s2 * (0.85 + rnd(j + i, 9) * 0.45) * (i ? 1.15 : 0.95), q = Math.floor(rnd(j * 7 + i, k + 40) * 4);
          c.drawImage(sprites[q], p.x - z, p.y - z, z * 2, z * 2);
        }
      }
    }
    function fall(y, mid, t2, W2) {
      const a = toScreen(mid(y) - RIVER.w - 0.1, y), b = toScreen(mid(y) + RIVER.w + 0.1, y), s2 = size.s;
      if (a.y < -s2 * 2 || a.y > size.h + s2 * 2) return;
      c.fillStyle = "rgba(4,40,60,0.35)";
      c.fillRect(a.x, a.y - s2 * 0.95, b.x - a.x, s2 * 0.95);
      c.lineCap = "round";
      for (let x = a.x + s2 * 0.15, i = 0; x < b.x; x += s2 * 0.24, i++) {
        const u = (t2 * 2.4 + rnd(i, 1)) % 1;
        c.strokeStyle = W2.foam;
        c.globalAlpha = 0.85;
        c.lineWidth = s2 * 0.13;
        c.beginPath();
        c.moveTo(x, a.y - s2 * 0.9 * u);
        c.lineTo(x, a.y - s2 * 0.9 * Math.min(1, u + 0.35));
        c.stroke();
      }
      c.globalAlpha = 1;
      c.fillStyle = W2.foam;
      for (let x = a.x, i = 0; x < b.x + s2 * 0.1; x += s2 * 0.42, i++) {
        c.beginPath();
        c.arc(x, a.y - s2 * 0.98 + Math.sin(t2 * 6 + i) * s2 * 0.06, s2 * 0.27, 0, T);
        c.fill();
      }
      c.fillRect(a.x, a.y - s2 * 0.05, b.x - a.x, s2 * 0.1);
    }
    const rings = (x, y, r, t2, foam) => at(x, y, () => {
      for (let i = 0; i < 2; i++) {
        const u = (t2 * 0.7 + i * 0.5) % 1;
        ell(c, 0, r * 0.15, r * (1 + u * 0.4), r * (0.85 + u * 0.35));
        c.globalAlpha = (1 - u) * 0.8;
        paint(c, null, foam, 0.06);
      }
      c.globalAlpha = 1;
    });
    function boat2(h, run, t2, mood) {
      const pd = run.paddle, u = clamp(pd.t / 0.26, 0, 1), dig = u < 1 ? Math.sin(u * Math.PI) : 0;
      if (pd.t < 0.02) side = -pd.s;
      at(h.x, h.y, () => {
        c.save();
        c.rotate(h.a);
        c.save();
        c.translate(0.05, 0.13);
        c.scale(1.02, 1.02);
        c.globalAlpha = 0.25;
        c.fillStyle = "#022";
        ell(c, 0, 0, 0.42, 0.85);
        c.fill();
        c.restore();
        drawCanoe(c, v.look.boat, t2);
        c.restore();
        c.rotate(h.a * 0.3);
        c.translate(0, 0.06 - (mood === "happy" && run.phase === "clear" ? Math.abs(Math.sin(t2 * 9)) * 0.14 : 0));
        drawToucan(c, {
          look: v.look,
          side,
          t: t2,
          mood,
          paddle: run.phase === "clear" ? null : pd.s,
          dig
        });
      }, 1.12);
    }
    function world(run, o) {
      const id = WORLDS[worldOf(run.level, WORLDS.length)], W2 = WORLD[id], t2 = o.time, h = run.hero, s2 = size.s, cols = TRAILS[v.look.trail] || TRAILS.foam;
      look(id);
      camX += (h.x * 0.35 + run.mid(h.y - 2) * 0.65 - camX) * Math.min(1, v.dt * 4 + (Math.abs(camX - h.x) > 6 ? 1 : 0));
      size.cx = size.w / 2 - camX * s2;
      size.cy = size.h * (size.h < 480 ? 0.78 : 0.72) - h.y * s2;
      v.shake(o.shake);
      river(run.mid, h.y, t2, id, 0);
      if (run.phase === "clear" && !falls.includes(run.to)) falls.push(run.to);
      if (falls.length > 3) falls.shift();
      for (const y of falls) if (y > h.y - 1) fall(y, run.mid, t2, W2);
      if (!run.boss && !(run.pending > 0)) fall(run.to, run.mid, t2, W2);
      if (v.dt && run.phase !== "over") {
        roll += v.dt;
        if (roll > 0.045) {
          roll = 0;
          for (const k of [
            -1,
            1
          ]) wake.push({
            x: h.x - Math.sin(h.a) * 0.6 + k * 0.2,
            y: h.y + 0.7,
            vx: k * 0.5,
            age: 0,
            c: cols[wake.length % cols.length]
          });
        }
      }
      for (const k of wake) {
        k.age += v.dt;
        k.x += k.vx * v.dt;
        const u = 1 - k.age / 0.9;
        if (u > 0) {
          const q = toScreen(k.x, k.y);
          c.globalAlpha = 0.6 * u;
          c.fillStyle = k.c;
          c.beginPath();
          c.arc(q.x, q.y, s2 * (0.05 + (1 - u) * 0.12), 0, T);
          c.fill();
        }
      }
      c.globalAlpha = 1;
      wake = wake.filter((k) => k.age < 0.9).slice(-90);
      const vis = (q) => {
        const p = toScreen(q.x, q.y);
        return p.y > -s2 * 2.5 && p.y < size.h + s2 * 2;
      };
      for (const q of run.things) if (q.kind === "whirl" && vis(q)) at(q.x, q.y, () => DRAW.whirl(c, {
        t: t2
      }));
      for (const g of run.gates) if (vis(g)) {
        const a = toScreen(g.x - g.w, g.y), b2 = toScreen(g.x + g.w, g.y);
        c.strokeStyle = g.done > 0 ? "#7affa0" : g.done ? "rgba(255,255,255,0.25)" : "#fff";
        c.lineWidth = s2 * 0.06;
        c.setLineDash([
          s2 * 0.16,
          s2 * 0.13
        ]);
        c.lineDashOffset = t2 * s2;
        c.beginPath();
        c.moveTo(a.x, a.y);
        c.lineTo(b2.x, b2.y);
        c.stroke();
        c.setLineDash([]);
        for (const k of [
          -1,
          1
        ]) at(g.x + k * g.w, g.y, () => drawBuoy(c, g.done > 0 ? "#4fd06a" : g.done ? "#90a4ac" : "#ff4f5a", t2 + k), 0.95);
      }
      for (const f of run.fruits) if (!f.done && vis(f)) at(f.x, f.y, () => {
        ell(c, 0, 0.03, 0.33, 0.31);
        c.fillStyle = "rgba(255,255,255,0.32)";
        c.fill();
        c.translate(0, Math.sin(t2 * 4 + f.id) * 0.04);
        drawFruit(c, f.kind);
      }, 1.05);
      for (const d of run.drops) at(d.x, d.y, () => {
        const u = d.t / d.T;
        ell(c, 0, 0, d.r);
        c.fillStyle = `rgba(255,60,70,${0.15 + u * 0.2})`;
        c.fill();
        paint(c, null, "#ff5a5a", 0.06);
        ell(c, 0, 0, d.r * u);
        paint(c, null, "#fff", 0.05);
      });
      const b = run.boss;
      if (b && b.mode === "aim") {
        const p = toScreen(b.x, b.y);
        c.fillStyle = `rgba(255,40,60,${0.42 + 0.14 * Math.sin(t2 * 24)})`;
        c.fillRect(p.x - s2 * 0.8, p.y - s2 * 9, s2 * 1.6, s2 * 9);
        c.strokeStyle = "#fff";
        c.lineWidth = s2 * 0.07;
        for (let i = 0; i < 4; i++) {
          const y = p.y - s2 * (1.4 + (i * 1.5 + t2 * 6) % 6);
          c.beginPath();
          c.moveTo(p.x - s2 * 0.3, y + s2 * 0.3);
          c.lineTo(p.x, y);
          c.lineTo(p.x + s2 * 0.3, y + s2 * 0.3);
          c.stroke();
        }
      }
      const all = [];
      for (const q of run.things) if (q.kind !== "whirl" && vis(q)) all.push([
        q.y,
        () => thing(q, h, t2, W2)
      ]);
      if (b) all.push([
        b.y,
        () => {
          rings(b.x, b.y, 0.9, t2, W2.foam);
          const k = b.lit > 0 ? 1 + b.lit * 0.8 : 1;
          at(b.x, b.y, () => {
            c.scale(k, 2 - k);
            DRAW.gator(c, {
              t: t2,
              mode: b.mode,
              hurt: 1 - b.hp / b.max,
              open: b.mode === "dash" ? 1 : b.mode === "aim" ? 0.5 : 0.1 + Math.abs(Math.sin(t2 * 2)) * 0.15
            });
          }, 1.05);
          if (b.lit > 0.05) {
            const q = toScreen(b.x, b.y);
            c.globalAlpha = 0.45;
            c.fillStyle = "#fff";
            c.beginPath();
            c.arc(q.x, q.y, BOSS.r * s2, 0, T);
            c.fill();
            c.globalAlpha = 1;
          }
        }
      ]);
      ouch = Math.max(0, ouch - v.dt * 1.6);
      all.push([
        h.y + 0.2,
        () => {
          if (run.safe > 0 && run.phase === "fight" && Math.sin(t2 * 28) > 0.2) c.globalAlpha = 0.45;
          if (run.bark > 0) at(h.x, h.y, () => {
            c.rotate(h.a);
            ell(c, 0, 0, 0.66, 1.02);
            paint(c, null, "rgba(255,240,180,0.6)", 0.05 + run.bark * 0.02);
          }, 1.1);
          if (run.phase === "over") at(h.x, h.y, () => {
            c.rotate(h.a + Math.min(0.5, run.phaseT));
            c.globalAlpha = clamp(1.4 - run.phaseT, 0.35, 1);
            drawCanoe(c, v.look.boat, t2);
            c.globalAlpha = 1;
            c.translate(0.1, 0.1);
            drawToucan(c, {
              look: v.look,
              side,
              t: t2,
              mood: "dizzy"
            });
          }, 1.1);
          else boat2(h, run, t2, run.phase === "clear" ? "happy" : ouch > 0 ? "dizzy" : run.things.some((q) => q.kind !== "monkey" && Math.hypot(q.x - h.x, q.y - h.y) < 1.9 && q.y < h.y) ? "scared" : run.combo > 8 ? "happy" : "");
          c.globalAlpha = 1;
        }
      ]);
      all.sort((p, q) => p[0] - q[0]);
      for (const e of all) e[1]();
      for (const d of run.drops) {
        const u = d.t / d.T, x = d.ox + (d.x - d.ox) * u, y = d.oy + (d.y - d.oy) * u - Math.sin(u * Math.PI) * 1.6;
        at(x, y, () => {
          c.rotate(t2 * 9);
          ell(c, 0, 0, 0.23);
          paint(c, "#7a4a28");
          for (const [a, q] of [
            [
              -0.07,
              -0.04
            ],
            [
              0.07,
              -0.04
            ],
            [
              0,
              0.08
            ]
          ]) {
            ell(c, a, q, 0.03);
            c.fillStyle = "#2a160c";
            c.fill();
          }
        });
      }
      if (fade > 0) {
        fade = Math.max(0, fade - v.dt * 1.5);
        c.fillStyle = `rgba(235,252,255,${fade * 0.85})`;
        c.fillRect(-20, -20, size.w + 40, size.h + 40);
      }
    }
    function thing(q, h, t2, W2) {
      if (q.kind === "monkey") {
        const k = q.x < h.x ? 1 : -1;
        at(q.x, q.y, () => {
          c.scale(-k, 1);
          DRAW.monkey(c, {
            t: t2 + q.id,
            arm: clamp((q.modeT - 1.1) / 0.6, 0, 1)
          });
        }, 1.1);
        return;
      }
      if (q.kind === "log") {
        rings(q.x, q.y, 0.55, t2, W2.foam);
        at(q.x, q.y, () => DRAW.log(c, {
          t: t2 + q.id
        }), 1.05);
        return;
      }
      if (q.kind !== "hippo" || q.mode === "up") rings(q.x, q.y, q.r, t2 + q.id, W2.foam);
      at(q.x, q.y, () => {
        if (q.kind === "rock") drawRock(c, q.r, q.shape, W2.rock);
        else if (q.kind === "croc") DRAW.croc(c, {
          t: t2 + q.id,
          f: q.mode ? q.face : Math.atan2(h.y - q.y, h.x - q.x),
          mode: q.mode,
          open: q.mode === "aim" ? 0.6 : q.mode === "snap" ? 1 - q.modeT * 2.4 : 0.05
        });
        else DRAW.hippo(c, {
          t: t2 + q.id,
          mode: q.mode
        });
      }, q.kind === "croc" ? 1.05 : 1);
      if (q.kind === "croc" && q.mode === "aim") at(q.x, q.y, () => {
        c.translate(0, -0.75);
        ell(c, 0, 0, 0.2);
        paint(c, "#ff5a5a");
        c.fillStyle = "#fff";
        c.fillRect(-0.03, -0.12, 0.06, 0.14);
        c.fillRect(-0.03, 0.05, 0.06, 0.06);
      });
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
      look("jungle");
      const wide = size.w > size.h, y = -time * 2.4, mid = (q) => Math.sin(q * 0.16) * 0.9 + (wide ? -4.6 : 0), old = size.s;
      size.s = old * (wide ? 0.95 : 1);
      size.cx = size.w / 2;
      size.cy = size.h * 0.72 - y * size.s;
      camX = 0;
      river(mid, y, time, "jungle", 0);
      const x = mid(y - 1.5), s2 = size.s;
      for (let j = Math.floor(y / 2.6) - 4; j < y / 2.6 + 2; j++) {
        const fy = j * 2.6, fx = mid(fy) + (rnd(j, 3) - 0.5) * 3.8;
        if (rnd(j, 5) < 0.4) at(fx, fy, () => drawRock(c, 0.5, rnd(j, 6), WORLD.jungle.rock));
        else if (fy < y - 2) at(fx, fy, () => drawFruit(c, Math.floor(rnd(j, 8) * 3)), 1.2);
      }
      const k = Math.floor(time * 1.6), p = k % 2 ? 1 : -1, u = time * 1.6 % 1, big = wide ? 2.1 : 2.3, py = size.h * (wide ? 0.68 : 0.53);
      c.save();
      c.translate(size.cx + x * s2, py);
      c.scale(s2 * big, s2 * big);
      const a = p * -0.1 * Math.sin(u * Math.PI);
      c.save();
      c.rotate(a);
      c.globalAlpha = 0.25;
      c.fillStyle = "#022";
      ell(c, 0.05, 0.13, 0.42, 0.85);
      c.fill();
      c.globalAlpha = 1;
      drawCanoe(c, v.look.boat, time);
      c.restore();
      c.translate(0, 0.04);
      drawToucan(c, {
        look: v.look,
        side: Math.floor(time / 3) % 2 ? 1 : -1,
        t: time,
        mood: "happy",
        paddle: p,
        dig: u < 0.5 ? Math.sin(u * T) : 0
      });
      c.restore();
      size.s = old;
      v.end(0);
    }
    return v.api({
      render,
      title,
      bump() {
        ouch = 1;
      },
      clear() {
        wake = [];
        falls = [];
        fade = 0;
        key = "";
        sprites = null;
        camX = 0;
      },
      icon: (kind) => v.icon((g) => DRAW[kind](g, {
        t: 0.4,
        mode: kind === "hippo" ? "up" : "",
        small: true,
        open: 0.6
      }), kind === "gator" ? 3.3 : kind === "croc" ? 1.7 : 1.6, kind === "gator" ? 0.48 : 0.52),
      portrait(cv, lk, time = 0, mood = "") {
        const big = cv.classList.contains("mirror");
        v.onCanvas(cv, (g) => {
          if (big) {
            const tr = TRAILS[lk.trail] || TRAILS.foam;
            for (let i = 0; i < 12; i++) {
              const u2 = (time * 0.8 + i / 12) % 1;
              ell(g, (i % 2 ? 1 : -1) * (0.3 + u2 * 0.55), 0.35 + u2 * 0.75, 0.05 + u2 * 0.07);
              g.globalAlpha = 1 - u2;
              g.fillStyle = tr[i % tr.length];
              g.fill();
            }
            g.globalAlpha = 1;
            const p = Math.floor(time * 1.4) % 2 ? 1 : -1, u = time * 1.4 % 1;
            g.save();
            g.rotate(Math.sin(time * 2) * 0.05);
            drawCanoe(g, lk.boat, time);
            g.restore();
            drawToucan(g, {
              look: lk,
              side: 1,
              t: time,
              mood: "happy",
              paddle: p,
              dig: u < 0.5 ? Math.sin(u * T) : 0
            });
          } else {
            g.save();
            g.translate(-0.14, 0.1);
            g.scale(1.25, 1.25);
            drawToucan(g, {
              look: lk,
              side: 1,
              t: time,
              mood: mood === "sad" ? "dizzy" : mood || "happy"
            });
            g.restore();
          }
        }, big ? 2.1 : 1.75, big ? 0.52 : 0.56);
      },
      albumIcon: (cv, id, known) => v.album(cv, (g) => drawFind(g, id), known)
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/render/particles.js
  var MAX = 520;
  function createParticles() {
    const pool = [];
    for (let i = 0; i < MAX; i++) pool.push({
      on: false
    });
    let cursor = 0;
    const texts = [];
    const rnd2 = (a, b) => a + Math.random() * (b - a);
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
          const b = a === null ? rnd2(0, 6.283) : a - (turned ? Math.PI / 2 : 0) + Math.PI + rnd2(-1, 1), v = speed * rnd2(0.3, 1);
          add({
            kind: "crumb",
            x: x + rnd2(-0.3, 0.3),
            y: y + rnd2(-0.3, 0.3),
            vx: Math.cos(b) * v,
            vy: Math.sin(b) * v - 1,
            g: 16,
            life: rnd2(0.3, 0.65),
            color: colors[Math.random() * colors.length | 0],
            size: rnd2(0.07, 0.19),
            spin: rnd2(-9, 9)
          });
        }
      },
      spark(x, y, color, n = 6, speed = 6) {
        for (let i = 0; i < n; i++) {
          const b = rnd2(0, 6.283), v = speed * rnd2(0.3, 1);
          add({
            kind: "spark",
            x,
            y,
            vx: Math.cos(b) * v,
            vy: Math.sin(b) * v,
            life: rnd2(0.25, 0.55),
            color,
            size: rnd2(0.05, 0.12)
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
          const b = rnd2(0, 6.283), v = speed * rnd2(0.2, 1);
          add({
            kind: "smoke",
            x: x + Math.cos(b) * 0.3,
            y: y + Math.sin(b) * 0.3,
            vx: Math.cos(b) * v,
            vy: Math.sin(b) * v - 0.8,
            drag: 0.9,
            life: rnd2(0.45, 0.95),
            color,
            size: r * rnd2(0.6, 1.2)
          });
        }
      },
      ember(x, y, n = 1) {
        for (let i = 0; i < n; i++) add({
          kind: "spark",
          glow: true,
          x: x + rnd2(-0.4, 0.4),
          y,
          vx: rnd2(-0.8, 0.8),
          vy: rnd2(-4.5, -1.5),
          drag: 0.98,
          life: rnd2(0.5, 1.2),
          color: Math.random() < 0.5 ? "#ffc23a" : "#ff7a14",
          size: rnd2(0.05, 0.11)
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
          const b = -Math.PI / 2 + rnd2(-1.1, 1.1), v = rnd2(6, 15);
          add({
            kind: "confetti",
            x,
            y,
            vx: Math.cos(b) * v,
            vy: Math.sin(b) * v,
            g: 13,
            drag: 0.97,
            life: rnd2(1, 2),
            color: colors[i % colors.length],
            size: rnd2(0.12, 0.2),
            spin: rnd2(-8, 8)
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/audio/band.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/audio/music.js
  var TUNES = [
    [
      [
        0,
        76,
        2
      ],
      [
        3,
        79,
        1
      ],
      [
        6,
        81,
        2
      ],
      [
        9,
        79,
        1
      ],
      [
        11,
        76,
        2
      ],
      [
        16,
        74,
        2
      ],
      [
        19,
        76,
        1
      ],
      [
        22,
        79,
        4
      ],
      [
        32,
        76,
        2
      ],
      [
        35,
        79,
        1
      ],
      [
        38,
        81,
        1
      ],
      [
        40,
        84,
        3
      ],
      [
        44,
        81,
        2
      ],
      [
        48,
        79,
        2
      ],
      [
        51,
        76,
        1
      ],
      [
        54,
        74,
        2
      ],
      [
        58,
        72,
        4
      ]
    ],
    [
      [
        0,
        84,
        1
      ],
      [
        2,
        83,
        1
      ],
      [
        4,
        79,
        2
      ],
      [
        7,
        76,
        1
      ],
      [
        10,
        79,
        3
      ],
      [
        16,
        81,
        1
      ],
      [
        18,
        79,
        1
      ],
      [
        20,
        77,
        2
      ],
      [
        23,
        74,
        1
      ],
      [
        26,
        77,
        3
      ],
      [
        32,
        76,
        1
      ],
      [
        34,
        77,
        1
      ],
      [
        36,
        79,
        2
      ],
      [
        39,
        83,
        1
      ],
      [
        42,
        84,
        3
      ],
      [
        48,
        86,
        1
      ],
      [
        50,
        84,
        1
      ],
      [
        52,
        81,
        2
      ],
      [
        55,
        79,
        1
      ],
      [
        58,
        76,
        4
      ]
    ]
  ].map(byStep);
  var ROOT = [
    36,
    38,
    41,
    43
  ];
  var CH = [
    [
      60,
      64,
      67,
      71
    ],
    [
      62,
      65,
      69,
      72
    ],
    [
      57,
      60,
      65,
      69
    ],
    [
      59,
      62,
      67,
      71
    ]
  ];
  var MAR = [
    0,
    2,
    3,
    5,
    6,
    8,
    10,
    11,
    13,
    14
  ];
  var WORLDS2 = [
    {
      key: 0,
      tune: 0,
      bpm: 104,
      wave: "triangle"
    },
    {
      key: -3,
      tune: 1,
      bpm: 108,
      wave: "square"
    },
    {
      key: -5,
      tune: 0,
      bpm: 98,
      wave: "triangle"
    },
    {
      key: 2,
      tune: 1,
      bpm: 110,
      wave: "triangle"
    },
    {
      key: -1,
      tune: 0,
      bpm: 116,
      wave: "sawtooth"
    }
  ];
  function createMusic(a) {
    const mar = (o, t2, m, v) => {
      pluck(a, o, t2, m, v, "sine", 0.22);
      tone(a, o, t2, {
        type: "triangle",
        from: 440 * 2 ** ((m + 24 - 69) / 12),
        dur: 0.05,
        vol: 0.03 * v
      });
    };
    return createBand(a, {
      bpm: (s2) => s2.scene === "play" ? WORLDS2[s2.world % 5].bpm + (s2.boss ? 16 : 0) : 92,
      filter: (s2) => s2.scene === "play" ? 6500 : s2.scene === "over" ? 800 : 3200,
      play(st, t2, len, s2) {
        const o = a.nodes.musicFilter, bar2 = st >> 4, i = st & 15, w = WORLDS2[s2.world % 5], play2 = s2.scene === "play", k = play2 ? w.key : 0, ch = CH[bar2].map((m) => m + k), n = TUNES[play2 ? w.tune : 0].get(st);
        if (s2.scene === "over") {
          if (i === 0 && bar2 % 2 === 0) pad2(a, o, t2, ch.map((m) => m - 12), len * 30, 0.9);
          return;
        }
        if (MAR.includes(i)) mar(o, t2, ch[(i * 3 + bar2) % 4] + (i % 5 === 0 ? 12 : 0), play2 ? 0.9 : 0.55);
        if (i === 0 || i === 6 || i === 8 || i === 14) bass(a, o, t2, ROOT[bar2] + k + (i === 6 || i === 14 ? 7 : 0), len * 2.2, play2 ? 0.9 : 0.45, 0.15);
        if (n) {
          if (play2) lead(a, o, a.nodes.delaySend, t2, n[0] + k, len * n[1] * 0.85, w.wave === "triangle" ? 0.8 : 0.3, w.wave);
          else pluck(a, o, t2, n[0], 0.7, "triangle", 0.4);
        }
        if (!play2) return;
        hat2(a, o, t2, i % 4 === 0 ? 0.2 : i % 2 ? 0.07 : 0.13, false);
        if (i === 0 || i === 8) kick(a, o, t2, 0.6);
        if (i === 4 || i === 12) snare(a, o, t2, 0.2);
        if (i === 3 || i === 7 || i === 10) tone(a, o, t2, {
          type: "sine",
          from: i === 7 ? 520 : 690,
          to: i === 7 ? 480 : 640,
          dur: 0.09,
          vol: 0.09
        });
        if (s2.boss) {
          if (i % 4 === 0 || i === 6 || i === 14) tone(a, o, t2, {
            type: "sine",
            from: 110,
            to: 58,
            dur: 0.22,
            vol: 0.3
          });
          if (i % 8 === 0) tone(a, o, t2, {
            type: "sawtooth",
            from: 98 * 2 ** (k / 12),
            to: 92 * 2 ** (k / 12),
            dur: len * 6,
            vol: 0.06
          });
        }
      }
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/audio/sfx-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/audio/sfx-action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/audio/sfx.js
  function createSfx(a) {
    const { go, T: T2, N: N2, arp, base } = actionKit(a);
    return {
      ...base,
      stroke: (s2) => go("stroke", 0.05, (o, t2) => {
        N2(o, t2, {
          type: "bandpass",
          from: s2 > 0 ? 900 : 760,
          to: 380,
          dur: 0.16,
          vol: 0.24,
          q: 0.9
        });
        T2(o, t2, {
          type: "sine",
          from: 210,
          to: 330,
          dur: 0.07,
          vol: 0.09
        });
      }),
      fruit: (n) => go("fruit", 0.02, (o, t2) => {
        const m = [
          0,
          2,
          4,
          7,
          9
        ][n % 5] + 12 * Math.min(1, Math.floor(n / 10) % 2);
        T2(o, t2, {
          type: "triangle",
          from: 523 * 2 ** (m / 12),
          dur: 0.1,
          vol: 0.2
        });
        T2(o, t2 + 0.03, {
          type: "sine",
          from: 1046 * 2 ** (m / 12),
          dur: 0.09,
          vol: 0.1
        });
      }),
      gate: () => go("gate", 0.05, (o, t2) => {
        arp(o, t2, [
          79,
          84,
          88
        ], 0.05, "triangle", 0.2, 0.2);
        T2(o, t2, {
          type: "square",
          from: 1568,
          dur: 0.05,
          vol: 0.05
        });
      }),
      miss: () => go("miss", 0.1, (o, t2) => arp(o, t2, [
        60,
        57
      ], 0.08, "triangle", 0.13, 0.12)),
      scrape: () => go("scrape", 0.2, (o, t2) => N2(o, t2, {
        type: "bandpass",
        from: 500,
        to: 900,
        dur: 0.25,
        vol: 0.3,
        q: 2
      })),
      thud: () => go("thud", 0.1, (o, t2) => {
        kick(a, o, t2, 0.9);
        T2(o, t2, {
          type: "triangle",
          from: 260,
          to: 120,
          dur: 0.14,
          vol: 0.28
        });
        N2(o, t2, {
          type: "lowpass",
          from: 1500,
          to: 200,
          dur: 0.3,
          vol: 0.4
        });
      }),
      splash: (k) => go("splash", 0.08, (o, t2) => N2(o, t2, {
        type: "bandpass",
        from: 1700,
        to: 400,
        dur: 0.28 + k * 0.3,
        vol: 0.22 + k * 0.25,
        q: 0.6
      })),
      snap: () => go("snap", 0.06, (o, t2) => {
        N2(o, t2, {
          type: "highpass",
          from: 2600,
          dur: 0.05,
          vol: 0.32
        });
        T2(o, t2, {
          type: "square",
          from: 320,
          to: 120,
          dur: 0.07,
          vol: 0.14
        });
      }),
      blow: () => go("blow", 0.2, (o, t2) => {
        T2(o, t2, {
          type: "sawtooth",
          from: 88,
          to: 64,
          dur: 0.35,
          vol: 0.18
        });
        N2(o, t2, {
          type: "bandpass",
          from: 700,
          to: 1500,
          dur: 0.25,
          vol: 0.14,
          q: 0.7
        });
      }),
      chatter: () => go("chatter", 0.2, (o, t2) => arp(o, t2, [
        84,
        88,
        83,
        87
      ], 0.05, "square", 0.06, 0.05)),
      honk: () => go("honk", 0.2, (o, t2) => {
        T2(o, t2, {
          type: "sawtooth",
          from: 233,
          dur: 0.3,
          vol: 0.16
        });
        T2(o, t2, {
          type: "sawtooth",
          from: 294,
          dur: 0.3,
          vol: 0.13
        });
      }),
      fall: () => go("fall", 0.5, (o, t2) => {
        N2(o, t2, {
          type: "lowpass",
          from: 2600,
          to: 240,
          dur: 1.1,
          vol: 0.5
        });
        T2(o, t2, {
          type: "sine",
          from: 900,
          to: 180,
          dur: 0.7,
          vol: 0.18
        });
      })
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/input/input.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/ui/icons-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/ui/icons.js
  var K = "#0d2b33";
  var s = `stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  var HEART = svg(`<path fill="#ff4f6a" ${s} d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/><path fill="#ffc0cc" d="M5 8a2.500 2.500 0 0 1 3-2.500c-1.500.6-1.800 1.600-1.600 3z"/>`);
  var boat = (f) => `<path fill="${f}" ${s} d="M1.500 12c3 1.500 18 1.500 21 0-1 5.500-4 7.500-10.500 7.500S2.500 17.500 1.500 12z"/>`;
  var ICONS = {
    ...kitIcons(K),
    heart: HEART,
    rival: svg(`<circle cx="5.500" cy="8" r="2.500" fill="#a86a3c" ${s}/><circle cx="18.500" cy="8" r="2.500" fill="#a86a3c" ${s}/><circle cx="12" cy="13" r="8.500" fill="#a86a3c" ${s}/><ellipse cx="12" cy="16.500" rx="5" ry="3.800" fill="#ffe6c8"/><circle cx="8.700" cy="11.500" r="1.200" fill="${K}"/><circle cx="15.300" cy="11.500" r="1.200" fill="${K}"/><ellipse cx="12" cy="14.500" rx="1.800" ry="1.300" fill="${K}"/><path fill="#2f7fd8" ${s} d="M4.500 6.500C6 1.500 18 1.500 19.500 6.500z"/>`),
    wave: svg('<path fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" d="M2 8c3-3 5-3 7 0s5 3 7 0 4-2 6 0M2 16c3-3 5-3 7 0s5 3 7 0 4-2 6 0"/>'),
    paddle: svg(`<path fill="none" stroke="${K}" stroke-width="4.600" stroke-linecap="round" d="M18 3L8.500 14"/><path fill="none" stroke="#c9803f" stroke-width="2.200" stroke-linecap="round" d="M18 3L8.500 14"/><path fill="#ffb52a" ${s} d="M10.500 12.500c2.500 3-1 9-5.500 9.500-3-2.500-2-9 1.500-11.500z"/><path fill="none" stroke="#4fae5a" stroke-width="2.200" stroke-linecap="round" d="M15 17h6M17 21h4"/>`),
    keel: svg(`${boat("#c9803f")}<path fill="#ff6a5a" ${s} d="M9 19h6l-1.500 4h-3z"/><path fill="none" ${s} d="M4 7a8 8 0 0 1 13-2.500"/><path fill="#43d2dc" ${s} d="M19.500 7.500l-5-1L18 2.500z"/>`),
    slim: svg(`<path fill="#c9803f" ${s} d="M12 1.500c3.500 5 3.500 16 0 21-3.500-5-3.500-16 0-21z"/><path fill="none" stroke="#ff6a5a" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" d="M1.500 12h4M4 9.500L6.500 12 4 14.500M22.500 12h-4M20 9.500L17.500 12l2.500 2.500"/>`),
    bark: svg(`<path fill="#8a4f22" ${s} d="M12 2l9 3v7c0 5-4 8.500-9 10.500C7 20.500 3 17 3 12V5z"/><path fill="none" stroke="#f0c98a" stroke-width="1.600" d="M12 7a4.500 4.500 0 1 1-4.500 4.500A3 3 0 0 1 12 9.500"/>`),
    beak: svg(`<path fill="#ff9a2e" ${s} d="M3 8C10 0 22 4 22 15c0 3-2 3-3 1.500C15 13 9 13 4 15z"/><path fill="#c8261e" d="M18.500 7c2.500 2.500 3 5.500 2.800 8.500-.3 1.500-1.500 1-2 .3.700-3 .4-6-.8-8.800z"/><circle cx="4.500" cy="11.500" r="3.500" fill="#2b3340" ${s}/><circle cx="4.500" cy="11" r="1.300" fill="#fff"/>`),
    juice: svg(`<path fill="#ffb52a" ${s} d="M5 8h14l-2 14H7z"/><path fill="none" stroke="#ff4f6a" stroke-width="2.200" stroke-linecap="round" d="M13 8l2.500-6H19"/><circle cx="6.500" cy="6.500" r="3.500" fill="#8fdc4a" ${s}/>`),
    calm: svg(`<circle cx="12" cy="12" r="10" fill="#1fb6c9" ${s}/><path fill="none" stroke="#e6fdff" stroke-width="2" stroke-linecap="round" d="M5 10c2.500-2 4-2 6 0s4 2 7.500 0M6 15c2.500-2 4-2 6 0s3.500 1.500 5.500 0"/>`),
    horn: svg(`<path fill="#ffd23f" ${s} d="M3 10h5l10-6v16L8 14H3z"/><path fill="none" stroke="#ff6a5a" stroke-width="2" stroke-linecap="round" d="M20.500 9c1.300 2 1.300 4 0 6"/><path fill="#ff6a5a" ${s} d="M5 14l1 6h3l-1-6z"/>`)
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/ui/meta-screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/ui/screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/ui/notices.js
  var GAP2 = 0.2;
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
          gap = GAP2;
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
            gap = GAP2;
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/ui/hud-base.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/ui/gauge.js
  var gauge = {
    html: '<div class="way"><i></i><b></b></div>',
    frame(b, run) {
      const on = !run.boss && !(run.pending > 0), p = on ? Math.round(run.progress() * 50) * 2 : 0;
      b.set("way", on ? p : -1, () => {
        const e = b.$(".way");
        e.style.visibility = on ? "" : "hidden";
        e.firstChild.style.height = p + "%";
        e.lastChild.style.bottom = p + "%";
      });
    }
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/ui/hud.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/core/run-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/core/sim.js
  var hyp = Math.hypot;
  var cl = (v, a, b) => Math.max(a, Math.min(b, v));
  function stroke(h, side, K2) {
    h.a = cl(h.a + side * CANOE.turn * K2.turn, -CANOE.max, CANOE.max);
    h.vx += Math.sin(h.a) * CANOE.push * K2.push;
    h.vy -= Math.cos(h.a) * CANOE.push * K2.push * 0.62;
  }
  function glide(h, flow, slope, dt) {
    const fx = Math.sin(h.a), fy = -Math.cos(h.a), f = h.vx * fx + h.vy * fy, sx = h.vx - f * fx, sy = h.vy - f * fy, kf = Math.exp(-CANOE.drag * dt), ks = Math.exp(-CANOE.side * dt);
    h.vx = f * kf * fx + sx * ks;
    h.vy = f * kf * fy + sy * ks;
    h.a *= Math.exp(-CANOE.back * dt);
    h.x += (h.vx + flow * slope * RIVER.pull) * dt;
    h.y += (h.vy - flow) * dt;
  }
  function createRun(opts = {}) {
    const kit = createBase(opts, RUN, {
      start,
      tick,
      revive
    }), { run, extra, emit, lv, add } = kit;
    const rng = createRng(hashSeed(opts.seed ?? 1, "river"));
    const ph = [
      rng.range(0, 6.28),
      rng.range(0, 6.28)
    ];
    let id = 1, line = 0, made = 0, end = 0, cool = 0, hold = 0, side = 0, last = 0;
    Object.assign(run, {
      hero: {
        x: 0,
        y: 0,
        a: 0,
        vx: 0,
        vy: 0
      },
      things: [],
      fruits: [],
      gates: [],
      drops: [],
      path: [],
      boss: null,
      from: 0,
      to: 1,
      bark: 0,
      paddle: {
        s: 1,
        t: 9
      }
    });
    const h = run.hero;
    run.mid = (y) => {
      const p = -y, k = cl((p - 4) / 24, 0, 1);
      return k * (RIVER.bend * Math.sin(p * 0.085 + ph[0]) + RIVER.wave * Math.sin(p * 0.21 + ph[1]));
    };
    run.slope = (y) => run.mid(y - 0.5) - run.mid(y + 0.5);
    run.width = () => RIVER.w;
    run.flow = () => FLOW(run.level) * (1 - 0.05 * lv("calm"));
    run.r = () => CANOE.r - 0.04 * lv("slim");
    run.K = () => ({
      push: 1 + 0.12 * lv("paddle"),
      turn: 1 + 0.1 * lv("keel")
    });
    run.lineAt = (y) => {
      const P = run.path;
      for (let i = P.length - 1; i > 0; i--) if (P[i].y >= y && P[i - 1].y >= y) return i + 1 < P.length ? P[i].x + (P[i + 1].x - P[i].x) * cl((P[i].y - y) / (P[i].y - P[i + 1].y || 1), 0, 1) : P[i].x;
      return P.length ? P[0].x : run.mid(y);
    };
    const doStroke = (s2) => {
      if (cool > 0 || run.phase === "over") return;
      cool = CANOE.cool;
      stroke(h, s2, run.K());
      run.paddle = {
        s: -s2,
        t: 0
      };
      emit("stroke", {
        x: h.x,
        y: h.y,
        s: s2
      });
    };
    run.steer = (s2) => {
      if (s2 && s2 !== side) {
        hold = CANOE.hold;
        doStroke(s2);
      }
      side = s2;
    };
    function row(y, n, kinds) {
      const gap = GAP(n), room = ROOM(n), m = run.mid(y), W2 = RIVER.w, lim = gap * 0.5;
      let q = cl(m + rng.range(-W2 + 1, W2 - 1), line - lim, line + lim);
      q = cl(q, m - W2 + 0.95, m + W2 - 0.95);
      const from = line;
      line = q;
      run.path.push({
        x: q,
        y
      });
      const what = rng.next();
      let gate = false;
      if (what < 0.3) {
        gate = true;
        run.gates.push({
          id: id++,
          x: q,
          y,
          w: Math.max(0.78, 1.02 - 0.012 * n),
          done: 0
        });
      }
      if (what > 0.12) for (let i = 1; i < 4; i++) {
        const k = i / 4;
        if (rng.next() < 0.86) run.fruits.push({
          id: id++,
          x: from + (q - from) * k,
          y: y + gap * (1 - k),
          kind: Math.floor(rng.next() * 3)
        });
      }
      let left = Math.min(3, 1 + Math.floor(rng.next() * (1.4 + n * 0.14)));
      if (gate || run.boss || run.pending > 0) left = Math.min(left, 1);
      const spots = [
        m,
        m - W2 + 0.35,
        m + W2 - 0.35,
        m - W2 * 0.5,
        m + W2 * 0.5,
        q - room - 0.5,
        q + room + 0.5
      ].filter((x) => Math.abs(x - q) > room + 0.3 && Math.abs(x - m) < W2);
      let first = true;
      while (left-- > 0 && spots.length) {
        const x = first && Math.abs(m - q) > room + 0.3 && rng.next() < 0.6 ? m : spots[Math.floor(rng.next() * spots.length)];
        first = false;
        const at = spots.filter((z) => Math.abs(z - x) > 1.35);
        spots.length = 0;
        spots.push(...at);
        put(kinds[Math.floor(rng.next() * kinds.length)], x, y + rng.range(-0.35, 0.35), q, room, m);
      }
    }
    function put(kind, x, y, q, room, m) {
      const far = Math.abs(x - q), o = {
        id: id++,
        kind,
        x,
        y,
        r: 0.5,
        t: rng.range(0, 3),
        mode: "",
        modeT: 0,
        near: false,
        hit: false
      };
      if (kind === "rock") {
        o.r = Math.min(rng.range(...ROCK.r), far - room + 0.12);
        o.shape = rng.next();
      } else if (kind === "log") {
        const s2 = Math.sign(x - q) || 1, a = q + s2 * (room + LOG.len * 0.5 + 0.1), b = m + s2 * (RIVER.w - LOG.len * 0.4);
        o.a = Math.min(a, b);
        o.b = Math.max(a, b, o.a + 0.1);
        o.r = LOG.r;
      } else if (kind === "croc") {
        o.r = CROC.r;
        const s2 = Math.sign(x - q) || 1;
        o.x = q + s2 * Math.max(room + 0.55, Math.min(far, room + 1.1));
      } else if (kind === "whirl") {
        o.r = WHIRL.r;
        const s2 = Math.sign(x - q) || 1;
        o.x = q + s2 * Math.max(1.55, far);
      } else if (kind === "hippo") o.r = Math.min(HIPPO.r, far - room + 0.1);
      else if (kind === "monkey") {
        o.x = m + (x < m ? -1 : 1) * (RIVER.w + 0.55);
        o.r = 0;
        o.modeT = 1;
      }
      if (!run.things.some((z) => z.kind !== "monkey" && hyp(z.x - o.x, z.y - o.y) < z.r + o.r + 0.2)) {
        run.things.push(o);
        announce(kind, o);
      }
    }
    const met = {};
    const announce = (kind, o) => {
      if (!met[kind]) {
        met[kind] = 1;
        o.fresh = true;
      }
    };
    function start(n) {
      const isBoss = n % WAVES.boss === 0;
      run.from = h.y;
      end = h.y - LENGTH(n) * (isBoss ? 0.55 : 1);
      run.to = end;
      made = Math.min(made, h.y - 9);
      if (n === (opts.startLevel || 1) && !run.path.length) {
        made = h.y - 8;
        run.path.push({
          x: 0,
          y: h.y + 2
        }, {
          x: 0,
          y: made + 0.01
        });
        line = run.mid(made);
      }
      run.boss = null;
      run.bark = lv("bark") + (run.tutorial && n === 1 ? 2 : 0);
      run.drops = [];
      if (isBoss) run.pending = 1.2;
      emit("wave", {
        n,
        boss: isBoss
      });
    }
    function build() {
      const n = run.level, kinds = [], fresh = KINDS.find((k) => THINGS[k].from === n);
      for (const k of KINDS) if (THINGS[k].from <= n) for (let i = 0; i < THINGS[k].w * (k === fresh ? 5 : 1); i += 0.8) kinds.push(k);
      while (made > h.y - 19) {
        made -= GAP(n) * (run.boss || run.pending > 0 ? 1.4 : run.tutorial && n === 1 ? 1.25 : 1);
        if (run.phase === "clear" || made < end + 3 && !run.boss && !(run.pending > 0)) {
          line = cl(line, run.mid(made) - 1, run.mid(made) + 1);
          run.path.push({
            x: line,
            y: made
          });
          continue;
        }
        row(made, n, run.boss || run.pending > 0 ? [
          "rock"
        ] : kinds);
      }
      const low = h.y + 9;
      run.path = run.path.filter((p) => p.y < low + 6);
      run.things = run.things.filter((o) => o.y < low);
      run.fruits = run.fruits.filter((o) => !o.done && o.y < low);
      run.gates = run.gates.filter((o) => o.y < low);
    }
    function tick(dt, phase) {
      if (phase === "over") {
        h.vx *= 0.95;
        h.vy *= 0.95;
        h.y -= 0.5 * dt;
        run.paddle.t += dt;
        return;
      }
      cool = Math.max(0, cool - dt);
      run.paddle.t += dt;
      if (side && (hold -= dt) <= 0) {
        hold = CANOE.hold;
        doStroke(side);
      }
      if (phase === "clear") {
        h.a *= Math.exp(-3 * dt);
      }
      glide(h, run.flow() * (phase === "intro" ? 0.8 : 1), run.slope(h.y), dt);
      const m = run.mid(h.y), W2 = RIVER.w - run.r();
      if (Math.abs(h.x - m) > W2) {
        const s2 = Math.sign(h.x - m);
        h.x = m + s2 * W2;
        if (h.vx * s2 > 0) h.vx *= -0.55;
        h.a = -s2 * Math.abs(h.a) * 0.6 - s2 * 0.12;
        if (run.t - last > 0.7) {
          last = run.t;
          run.combo = 0;
          emit("scrape", {
            x: h.x + s2 * 0.3,
            y: h.y
          });
          if (phase === "fight" && run.level > 2) scratch();
        }
      }
      build();
      for (const o of run.things) live(o, dt, phase);
      if (phase !== "fight") return;
      collect();
      if (run.phase !== "fight") return;
      for (const o of run.things) {
        touch(o);
        if (run.phase !== "fight") return;
      }
      drops(dt);
      if (run.phase !== "fight") return;
      if (run.pending > 0 && (run.pending -= dt) <= 0) bossIn();
      if (run.boss) boss(dt);
      if (run.phase === "fight" && !run.boss && !(run.pending > 0) && h.y < end) {
        emit("fall", {
          x: h.x,
          y: h.y
        });
        kit.waveDone();
      }
    }
    let scrapes = 0, scrapeAt = -9;
    function scratch() {
      scrapes = run.t - scrapeAt < 5 ? scrapes + 1 : 1;
      scrapeAt = run.t;
      if (scrapes >= 3) {
        scrapes = 0;
        ouch({
          x: h.x,
          y: h.y,
          kind: "bank"
        });
      }
    }
    function ouch(d) {
      if (run.safe > 0) return;
      if (run.bark > 0) {
        run.bark--;
        run.safe = 1.2;
        emit("block", {
          x: h.x,
          y: h.y
        });
        return;
      }
      kit.hurt(d);
    }
    function live(o, dt, phase) {
      o.t += dt;
      o.modeT += dt;
      const d = hyp(o.x - h.x, o.y - h.y);
      if (o.fresh && o.y > h.y - 9 && o.y < h.y) {
        o.fresh = false;
        emit("spawn", {
          kind: o.kind,
          x: o.x,
          y: o.y
        });
      }
      if (o.kind === "log") o.x = o.a + (o.b - o.a) * (0.5 + 0.5 * Math.sin(o.t * LOG.v * Math.min(2.4, 1.6 / Math.max(0.4, (o.b - o.a) / 2))));
      else if (o.kind === "croc") {
        if (o.mode === "" && phase === "fight" && o.modeT > CROC.rest && d < CROC.wake && o.y < h.y + 0.6) {
          o.mode = "aim";
          o.modeT = 0;
          o.hx = o.x;
          o.hy = o.y;
          emit("tele", {
            x: o.x,
            y: o.y
          });
        } else if (o.mode === "aim") {
          o.face = Math.atan2(h.y - 0.7 - o.y, h.x - o.x);
          if (o.modeT > CROC.aim) {
            o.mode = "snap";
            o.modeT = 0;
            emit("snap", {
              x: o.x,
              y: o.y
            });
          }
        } else if (o.mode === "snap") {
          const k = Math.sin(Math.min(1, o.modeT / CROC.snap) * Math.PI);
          o.x = o.hx + Math.cos(o.face) * CROC.reach * k;
          o.y = o.hy + Math.sin(o.face) * CROC.reach * k;
          if (o.modeT > CROC.snap) {
            o.mode = "";
            o.modeT = 0;
            o.x = o.hx;
            o.y = o.hy;
          }
        }
      } else if (o.kind === "hippo") {
        if (o.mode === "up" ? o.modeT > HIPPO.up : o.modeT > HIPPO.down) {
          o.mode = o.mode === "up" ? "" : "up";
          o.modeT = 0;
          if (d < 8) emit("blow", {
            x: o.x,
            y: o.y
          });
        }
      } else if (o.kind === "monkey") {
        if (phase === "fight" && o.y < h.y - 1 && o.y > h.y - 8 && o.modeT > MONKEY.every) {
          o.modeT = 0;
          const T2 = MONKEY.air;
          run.drops.push({
            id: id++,
            x: cl(h.x + h.vx * T2 * 0.7, run.mid(h.y) - 2.8, run.mid(h.y) + 2.8),
            y: h.y + (h.vy - run.flow()) * T2 * 0.92,
            t: 0,
            T: T2,
            ox: o.x,
            oy: o.y,
            r: MONKEY.r
          });
          emit("throw", {
            x: o.x,
            y: o.y
          });
        }
      } else if (o.kind === "whirl" && d < WHIRL.r && phase !== "clear") {
        const k = (1 - d / WHIRL.r) * WHIRL.pull * dt * (1 - 0.2 * lv("keel")), ux = (o.x - h.x) / (d || 1), uy = (o.y - h.y) / (d || 1);
        h.vx += (ux * 1.1 - uy * 0.9) * k * 1.5;
        h.vy += (uy * 0.5 + ux * 0.6) * k;
        h.a = cl(h.a + k * 0.12, -CANOE.max, CANOE.max);
      }
    }
    const dist = (o) => o.kind === "log" ? hyp(Math.max(0, Math.abs(h.x - o.x) - LOG.len / 2), h.y - o.y) - LOG.r : hyp(h.x - o.x, h.y - o.y) - (o.kind === "whirl" ? WHIRL.core : o.r);
    function gapTo(o) {
      let m = 9;
      const x = h.x, y = h.y, fx = Math.sin(h.a) * 0.3, fy = -Math.cos(h.a) * 0.3;
      for (const k of [
        -1,
        0,
        1
      ]) {
        h.x = x + fx * k;
        h.y = y + fy * k;
        m = Math.min(m, dist(o));
      }
      h.x = x;
      h.y = y;
      return m - run.r() * 0.78;
    }
    function touch(o) {
      if (o.kind === "monkey" || o.kind === "hippo" && o.mode !== "up" || Math.abs(o.y - h.y) > 2.2) return;
      const g = gapTo(o);
      if (g < 0) {
        const dx = h.x - o.x, dy = h.y - o.y, d = hyp(dx, dy) || 1;
        if (o.kind !== "whirl") {
          h.vx = dx / d * 3.2;
          h.vy = Math.max(h.vy, dy > 0 ? run.flow() * 1.1 : -1);
          h.x += dx / d * 0.05;
          h.y += dy / d * 0.03;
        }
        if (!o.hit || run.safe <= 0) {
          o.hit = true;
          if (run.safe <= 0) {
            emit("crash", {
              x: (h.x + o.x) / 2,
              y: (h.y + o.y) / 2,
              kind: o.kind
            });
            ouch({
              x: h.x,
              y: h.y,
              kind: o.kind
            });
          }
        }
      } else if (!o.near && !o.hit && g < 0.26 && o.y > h.y + 0.2 && o.kind !== "whirl") {
        o.near = true;
        run.stats.near++;
        run.combo && kit.bump();
        emit("near", {
          x: h.x,
          y: h.y,
          pts: add(PTS.near)
        });
      }
    }
    function collect() {
      const reach = 0.62 + 0.35 * lv("beak");
      for (const f of run.fruits) {
        const d = hyp(f.x - h.x, f.y - h.y);
        if (lv("beak") && d < reach + 0.6 && f.y < h.y + 0.5) {
          f.x += (h.x - f.x) * 0.1;
          f.y += (h.y - f.y) * 0.1;
        }
        if (!f.done && d < reach) {
          f.done = true;
          run.stats.kos++;
          const combo = kit.bump();
          emit("fruit", {
            x: f.x,
            y: f.y,
            kind: f.kind,
            combo,
            pts: add(PTS.fruit * (1 + 0.5 * lv("juice")) * kit.times())
          });
        }
      }
      for (const g of run.gates) if (!g.done && h.y < g.y) {
        const ok = Math.abs(h.x - g.x) < g.w + 0.1;
        g.done = ok ? 1 : -1;
        if (ok) {
          run.stats.gates++;
          kit.bump(3);
          emit("gate", {
            x: g.x,
            y: g.y,
            pts: add(PTS.gate * kit.times())
          });
          if (lv("horn")) honk(g.x, g.y);
          const q = extra.next();
          if (q < 0.17) kit.find(g.x, g.y - 0.4);
          else if (q < 0.2 && run.hearts < 3 && kit.heal()) emit("heal", {
            x: h.x,
            y: h.y
          });
        } else {
          run.combo = 0;
          emit("miss", {
            x: g.x,
            y: g.y
          });
        }
      }
    }
    function honk(x, y) {
      const R2 = 3 + 2.5 * lv("horn");
      emit("honk", {
        x,
        y,
        r: R2
      });
      run.things = run.things.filter((o) => !([
        "croc",
        "hippo",
        "monkey"
      ].includes(o.kind) && o.y < y + 1 && hyp(o.x - x, o.y - y) < R2 + 2 && (emit("dive", {
        x: o.x,
        y: o.y
      }), true)));
    }
    function drops(dt) {
      for (const d of run.drops) {
        d.t += dt;
        if (d.t >= d.T && !d.done) {
          d.done = true;
          emit("splash", {
            x: d.x,
            y: d.y
          });
          if (hyp(d.x - h.x, d.y - h.y) < d.r + run.r() * 0.6) ouch({
            x: h.x,
            y: h.y,
            kind: "monkey"
          });
        }
      }
      run.drops = run.drops.filter((d) => !d.done);
    }
    function bossIn() {
      const hp = BOSS.hp(run.level / WAVES.boss) + 0;
      run.pending = 0;
      run.boss = {
        kind: "gator",
        x: h.x,
        y: h.y + 6,
        r: BOSS.r,
        hp,
        max: hp,
        mode: "hunt",
        t: 0,
        modeT: 0,
        a: 0,
        lit: 0
      };
      emit("bossin", {
        kind: "gator",
        x: h.x,
        y: h.y + 4
      });
    }
    function boss(dt) {
      const b = run.boss, ry = b.y - h.y;
      b.t += dt;
      b.modeT += dt;
      b.lit = Math.max(0, b.lit - dt);
      const vy = h.vy - run.flow();
      if (b.mode === "hunt") {
        b.y += vy * dt + (3.4 - ry) * Math.min(1, dt * 2.5);
        b.x += (h.x - b.x) * Math.min(1, dt * 3);
        if (b.modeT > BOSS.hunt - Math.min(0.9, run.level * 0.03)) {
          b.mode = "aim";
          b.modeT = 0;
          emit("tele", {
            x: b.x,
            y: b.y,
            boss: true
          });
        }
      } else if (b.mode === "aim") {
        b.y += vy * dt;
        if (b.modeT < BOSS.aim * 0.55) b.x += (h.x - b.x) * Math.min(1, dt * 7);
        if (b.modeT > BOSS.aim) {
          b.mode = "dash";
          b.modeT = 0;
          emit("dash", {
            x: b.x,
            y: b.y
          });
        }
      } else if (b.mode === "dash") {
        b.y += vy * dt - 9.6 / BOSS.dash * dt;
        if (Math.abs(b.x - h.x) < b.r + run.r() * 0.7 && Math.abs(ry) < 1.15) ouch({
          x: h.x,
          y: h.y,
          kind: "gator"
        });
        if (run.phase === "fight" && b.modeT > BOSS.dash) {
          b.mode = "stun";
          b.modeT = 0;
          b.rammed = false;
          emit("stun", {
            x: b.x,
            y: b.y
          });
          knock(1);
        }
      } else {
        b.y += vy * dt + Math.max(1.1, b.modeT > 0.4 ? 2.5 : 0) * dt;
        b.x += (cl(b.x, run.mid(b.y) - 2.2, run.mid(b.y) + 2.2) - b.x) * dt;
        if (!b.rammed && hyp(b.x - h.x, b.y - h.y) < b.r + 0.75) {
          b.rammed = true;
          run.safe = Math.max(run.safe, 0.8);
          h.vy += 2;
          emit("ram", {
            x: b.x,
            y: b.y,
            pts: add(PTS.ram)
          });
          knock(1);
        }
        if (run.boss && (b.modeT > BOSS.stun || b.y > h.y + 3)) {
          b.mode = "hunt";
          b.modeT = 0;
        }
      }
    }
    function knock(n) {
      const b = run.boss;
      b.hp -= n;
      b.lit = 0.2;
      if (b.hp > 0) return;
      run.boss = null;
      run.stats.bosses++;
      const pts = add(PTS.boss);
      emit("ko", {
        kind: "gator",
        boss: true,
        x: b.x,
        y: b.y,
        pts,
        combo: kit.bump(5)
      });
      end = h.y - 14;
      run.to = end;
      if (kit.heal()) emit("heal", {
        x: h.x,
        y: h.y
      });
      kit.find(h.x, h.y - 0.6);
    }
    function revive() {
      run.things = run.things.filter((o) => o.y < h.y - 6);
      run.drops = [];
      h.x = run.lineAt(h.y);
      h.vx = h.vy = 0;
      h.a = 0;
      if (run.boss) {
        run.boss.mode = "hunt";
        run.boss.modeT = 0;
        run.boss.y = h.y + 5;
      }
    }
    run.gapTo = gapTo;
    run.progress = () => cl((run.from - h.y) / (run.from - run.to || 1), 0, 1);
    kit.begin();
    build();
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/core/bot.js
  var KIND = {
    good: {
      think: 0.08,
      look: 1.6,
      err: 0.03
    },
    casual: {
      think: 0.2,
      look: 0.95,
      err: 0.3
    },
    novice: {
      think: 0.3,
      look: 0.7,
      err: 0.5
    },
    wild: {
      think: 0.3
    },
    idle: {
      think: 9
    }
  };
  var BOTS = Object.keys(KIND);
  var WANT = [
    "heart",
    "bark",
    "slim",
    "calm",
    "keel",
    "paddle",
    "horn",
    "beak",
    "juice"
  ];
  var hyp2 = Math.hypot;
  function judge(run, first, then, look) {
    const h = {
      ...run.hero
    }, K2 = run.K(), flow = run.flow(), r = run.r(), dt = 0.05;
    let val = 0, second = false;
    if (first) stroke(h, first, K2);
    for (let t2 = dt; t2 <= look; t2 += dt) {
      if (!second && t2 >= 0.22) {
        second = true;
        if (then) stroke(h, then, K2);
      }
      glide(h, flow, run.slope(h.y), dt);
      const m = run.mid(h.y), off = Math.abs(h.x - m) - RIVER.w + r;
      if (off > -0.15) val -= 4 + off * 6;
      const near = 1.25 - t2 / look * 0.5;
      for (const o of run.things) {
        if (o.kind === "monkey" || Math.abs(o.y - h.y) > 1.9) continue;
        let d;
        if (o.kind === "log") {
          const x = o.a + (o.b - o.a) * (0.5 + 0.5 * Math.sin((o.t + t2) * LOG.v * Math.min(2.4, 1.6 / Math.max(0.4, (o.b - o.a) / 2))));
          d = hyp2(Math.max(0, Math.abs(h.x - x) - LOG.len / 2), h.y - o.y) - LOG.r;
        } else if (o.kind === "whirl") {
          d = hyp2(h.x - o.x, h.y - o.y) - WHIRL.core - 0.6;
        } else if (o.kind === "croc") d = hyp2(h.x - (o.hx ?? o.x), h.y - (o.hy ?? o.y)) - o.r - (o.mode ? 0.9 : 0.4);
        else if (o.kind === "hippo") {
          const up = o.mode === "up" ? o.modeT + t2 < HIPPO.up : o.modeT + t2 > HIPPO.down - 0.1;
          d = hyp2(h.x - o.x, h.y - o.y) - (up ? o.r : o.r - 0.3);
        } else d = hyp2(h.x - o.x, h.y - o.y) - o.r;
        d -= r + 0.12;
        if (d < 0) val -= run.safe > t2 ? 1 : 14 * near;
        else if (d < 0.35) val -= (0.35 - d) * 5;
      }
      for (const q of run.drops) if (Math.abs(q.T - q.t - t2) < 0.08 && hyp2(q.x - h.x, q.y - h.y) < q.r + r) val -= 16;
      const b = run.boss;
      if (b && (b.mode === "aim" || b.mode === "dash") && Math.abs(b.x - h.x) < b.r + r + 0.2) val -= b.mode === "dash" ? 6 : 3;
    }
    return val - Math.abs(h.x - run.lineAt(h.y)) * 3.2 - Math.abs(h.a) * 0.5 - (first ? 0.12 : 0) - (then ? 0.06 : 0);
  }
  function createBot(kind = "good", seed = 1) {
    const K2 = KIND[kind] || KIND.good, rng = createRng(hashSeed(seed, kind));
    let wait = 0;
    return {
      kind,
      act(run, dt) {
        if (run.phase === "choose") {
          pickCard(run, WANT, kind === "good" || kind === "casual", rng);
          return;
        }
        run.steer(0);
        if (kind === "idle" || (wait -= dt) > 0) return;
        wait = K2.think * rng.range(0.8, 1.2);
        if (kind === "wild") {
          run.steer(rng.chance(0.5) ? 1 : -1);
          return;
        }
        if (kind === "novice") {
          const h = run.hero, y = h.y - 1.9, want = run.lineAt(y) + rng.gauss() * K2.err, x = h.x + (h.vx + run.flow() * run.slope(h.y) * RIVER.pull) * 0.55 + Math.sin(h.a) * 0.5, d = want - x;
          if (Math.abs(d) > 0.5) run.steer(Math.sign(d));
          return;
        }
        let best = -1e9, dir = 0;
        for (const f of [
          0,
          -1,
          1
        ]) for (const g of [
          0,
          -1,
          1
        ]) {
          const val = judge(run, f, g, K2.look) + rng.gauss() * K2.err * 8;
          if (val > best) {
            best = val;
            dir = f;
          }
        }
        if (dir) run.steer(dir);
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/meta/rivals.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/meta/ads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/flow.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/game.js
  function createGame(env) {
    const { store, sfx, renderer, particles: P, hud } = env;
    return createFlow(env, (fx) => {
      let fingers = /* @__PURE__ */ new Map(), keys = {
        left: 0,
        right: 0
      }, told = {}, strokes = [
        0,
        0
      ], lastKey = 0;
      const mode = () => store.data.settings.controls;
      const common = createCommon(env, fx, {
        first: "rock",
        me: (run) => run.hero,
        colors: [
          "#5fb84e",
          "#ffd23f",
          "#fff",
          "#43d2dc"
        ]
      });
      const dir = (s2) => mode() === "real" ? -s2 : s2;
      function apply(run) {
        const l = [
          ...fingers.values()
        ], s2 = l.length ? l[l.length - 1] : keys.left && keys.right ? lastKey : keys.right - keys.left;
        run.steer(s2 ? dir(s2) : 0);
      }
      const free = (run) => {
        fingers.clear();
        keys = {
          left: 0,
          right: 0
        };
        run?.steer(0);
      };
      function handle(events, run) {
        for (const e of events) {
          if (common(e, run)) {
            if (e.type === "ko") P.smoke(e.x, e.y, "#e6fdff", 16, 0.8, 5);
            continue;
          }
          switch (e.type) {
            case "stroke":
              strokes[e.s < 0 ? 0 : 1]++;
              sfx.stroke(e.s);
              P.spark(e.x - e.s * 0.7, e.y + 0.1, "#e6fdff", 5, 3);
              break;
            case "fruit":
              sfx.fruit(e.combo);
              P.spark(e.x, e.y, [
                "#ffb52a",
                "#ffe14a",
                "#ff5a7a"
              ][e.kind], 6, 4);
              if (e.combo % 5 === 0) common.num(e, "#fff6b0", 0.46);
              if (e.combo % 25 === 0) {
                P.text(run.hero.x, run.hero.y - 1.3, t("pop.combo", {
                  n: e.combo
                }), "#ffd23f", 0.8, 1.1);
                sfx.streak(e.combo);
              }
              break;
            case "gate":
              sfx.gate();
              common.num(e, "#7affa0", 0.6);
              P.ring(e.x, e.y, "#7affa0", 1.2, 0.35);
              break;
            case "miss":
              sfx.miss();
              break;
            case "near":
              P.text(e.x, e.y - 1, t("pop.near"), "#bff4ff", 0.42, 0.7);
              break;
            case "scrape":
              sfx.scrape();
              P.crumbs(e.x, e.y, [
                "#d9b46a",
                "#fff"
              ], 7, 4);
              fx.shake(0.15);
              if (run.level < 4) hud.hint(t("hint.bank"), 2.2);
              break;
            case "crash":
              sfx.thud();
              P.crumbs(e.x, e.y, [
                "#c9803f",
                "#8a4f22",
                "#fff"
              ], 14, 6);
              P.smoke(e.x, e.y, "#e6fdff", 8, 0.6, 4);
              break;
            case "tele":
              sfx.warn();
              break;
            case "snap":
              sfx.snap();
              break;
            case "blow":
              sfx.blow();
              P.smoke(e.x, e.y - 0.3, "#e6fdff", 6, 0.35, 2.5);
              break;
            case "throw":
              sfx.chatter();
              break;
            case "splash":
              sfx.splash(0.3);
              P.ring(e.x, e.y, "#fff", 0.9, 0.35);
              P.spark(e.x, e.y, "#e6fdff", 12, 6);
              break;
            case "dash":
              sfx.splash(1);
              fx.shake(0.3);
              break;
            case "stun":
              sfx.thud();
              P.smoke(e.x, e.y, "#e6fdff", 12, 0.8, 5);
              fx.shake(0.5);
              if (store.data.best.level < 9) hud.hint(t("hint.ram"), 2.2);
              break;
            case "ram":
              sfx.boom(0.5);
              common.num(e, "#ffd23f", 0.8);
              P.crumbs(e.x, e.y, [
                "#5fb84e",
                "#fff",
                "#ffd23f"
              ], 18, 8);
              fx.shake(0.5);
              fx.slow(0.12, 0.2);
              break;
            case "honk":
              sfx.honk();
              P.ring(e.x, e.y, "#ffd23f", e.r * 0.5, 0.5);
              break;
            case "dive":
              P.smoke(e.x, e.y, "#e6fdff", 7, 0.5, 3);
              break;
            case "fall":
              sfx.fall();
              fx.shake(0.4);
              P.smoke(e.x, e.y - 0.5, "#ffffff", 24, 1, 6);
              break;
            default:
          }
        }
      }
      return {
        start(run) {
          free(run);
          told = {};
          strokes = [
            0,
            0
          ];
          renderer.clear();
          P.setTurned(false);
        },
        handle,
        update(run) {
          const first = run.tutorial && run.level === 1, z = renderer.size;
          if (first && run.phase !== "over" && (strokes[0] < 2 || strokes[1] < 2)) {
            const s2 = strokes[1] < 2 ? 1 : -1;
            hud.hand("tap", z.w / 2 + dir(s2) * Math.min(z.w * 0.3, 240), z.h * 0.8, t(s2 > 0 ? "tut.right" : "tut.left"));
          } else hud.hand(null);
          if (first && strokes[0] >= 2 && strokes[1] >= 2 && !told.gate) {
            told.gate = 1;
            hud.hint(t("hint.gate"), 4.5);
          }
          if (first && run.progress() > 0.45 && !told.hold) {
            told.hold = 1;
            hud.hint(t("hint.hold"), 4);
          }
          if (first && run.progress() > 0.8 && !told.fall) {
            told.fall = 1;
            hud.hint(t("hint.fall"), 3.5);
          }
        },
        draw(run, o) {
          renderer.render(run, o);
        },
        pointer(type, p, run) {
          if (type === "hover") return;
          if (type === "down") {
            fingers.set(p.id, p.x < renderer.size.w / 2 ? -1 : 1);
            apply(run);
          } else if (type === "move") {
            const s2 = p.x < renderer.size.w / 2 ? -1 : 1;
            if (fingers.has(p.id) && fingers.get(p.id) !== s2) {
              fingers.set(p.id, s2);
              apply(run);
            }
          } else {
            fingers.delete(p.id);
            apply(run);
          }
        },
        key(name, down, run) {
          if (!(name in keys)) return false;
          keys[name] = down ? 1 : 0;
          if (down) lastKey = name === "left" ? -1 : 1;
          apply(run);
          return true;
        },
        cancel() {
          fingers.clear();
          keys = {
            left: 0,
            right: 0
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
          "tip.early",
          "tip.near",
          "tip.boss"
        ][run.seed % 3]
      };
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/TOUCANOE/src/main.js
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
      // the second thumb takes over before the first one is gone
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
