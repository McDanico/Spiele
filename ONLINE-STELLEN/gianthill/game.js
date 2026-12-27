// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/meta/common.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/meta/content.js
  var GAME = {
    id: "gianthill",
    name: "GIANTHILL",
    logo: [
      "GIANT",
      "HILL"
    ]
  };
  var CONTROL_MODES = [
    "swipe",
    "tap"
  ];
  var SETTINGS = {};
  var SETTING_TOGGLES = [];
  var WORLDS = [
    "picnic",
    "kitchen",
    "desert",
    "jungle",
    "volcano"
  ];
  var LEVELS_PER_WORLD = 4;
  var ITEMS = [
    ...items("shell", {
      classic: "common",
      brown: "common",
      olive: "common",
      ruby: "rare",
      violet: "rare",
      teal: "rare",
      pearl: "epic",
      lava: "epic",
      gold: "legendary"
    }),
    ...items("hat", {
      none: "common",
      beanie: "common",
      cap: "common",
      straw: "rare",
      party: "rare",
      phones: "rare",
      helmet: "epic",
      wizard: "epic",
      crown: "legendary"
    }),
    ...items("cape", {
      red: "common",
      blue: "common",
      check: "rare",
      night: "rare",
      fire: "epic",
      star: "epic",
      gold: "legendary"
    }),
    ...nationItems("cape"),
    ...items("trail", {
      sugar: "common",
      crumb: "common",
      berry: "rare",
      acid: "rare",
      star: "epic",
      rainbow: "legendary"
    })
  ];
  var DEFAULTS = {
    shell: "shell_classic",
    hat: "hat_none",
    cape: "cape_red",
    trail: "trail_sugar"
  };
  var TRAILS = {
    sugar: [
      "#ffffff",
      "#d8ecff"
    ],
    crumb: [
      "#e0a860",
      "#fff0c8"
    ],
    berry: [
      "#ff6a8a",
      "#ffc0cc"
    ],
    acid: [
      "#b8ff4a",
      "#f0ffc0"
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
    "hat_beanie",
    "cape_blue",
    "shell_brown",
    "trail_crumb",
    "cape_de",
    "hat_cap",
    "shell_olive",
    "hat_straw",
    "cape_check",
    "cape_at",
    "trail_berry",
    "shell_ruby",
    "hat_party",
    "cape_ch",
    "cape_night",
    "shell_violet",
    "hat_phones",
    "trail_acid",
    "cape_fr",
    "shell_teal",
    "cape_fire",
    "hat_wizard",
    "shell_pearl",
    "trail_star",
    "cape_star",
    "hat_helmet",
    "shell_lava",
    "trail_rainbow",
    "cape_gold",
    "shell_gold",
    "hat_crown"
  ];
  var ALBUM = [
    {
      title: "world.0",
      items: [
        "sandwich",
        "strawberry",
        "fork",
        "goldsugar"
      ]
    },
    {
      title: "world.1",
      items: [
        "spoon",
        "cookie",
        "sponge",
        "teapot"
      ]
    },
    {
      title: "world.2",
      items: [
        "shellfossil",
        "cactusfruit",
        "scarab",
        "oasis"
      ]
    },
    {
      title: "world.3",
      items: [
        "orchidleaf",
        "feather",
        "mango",
        "idol"
      ]
    },
    {
      title: "world.4",
      items: [
        "obsidian",
        "ember",
        "geode",
        "dragonegg"
      ]
    }
  ];
  var TASKS = [
    {
      id: "kos",
      base: 40,
      per: 5,
      coins: 90,
      xp: 80
    },
    {
      id: "level",
      base: 4,
      per: 0.4,
      coins: 100,
      xp: 90,
      max: true
    },
    {
      id: "built",
      base: 25,
      per: 2.5,
      coins: 90,
      xp: 80
    },
    {
      id: "fevers",
      base: 3,
      per: 0.3,
      coins: 90,
      xp: 80
    },
    {
      id: "gifts",
      base: 4,
      per: 0.3,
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
      id: "bosses",
      base: 1,
      per: 0.1,
      coins: 110,
      xp: 100,
      from: 4
    },
    {
      id: "upgrades",
      base: 25,
      per: 2,
      coins: 90,
      xp: 80
    },
    {
      id: "rushes",
      base: 6,
      per: 0.6,
      coins: 90,
      xp: 80
    }
  ];
  var ACHIEVEMENTS = [
    ...commonAch([
      15,
      50
    ]),
    {
      id: "built500",
      test: (s2) => stat(s2, "built") >= 500,
      xp: 200
    },
    {
      id: "fevers50",
      test: (s2) => stat(s2, "fevers") >= 50,
      xp: 250
    },
    {
      id: "upgrades1000",
      test: (s2) => stat(s2, "upgrades") >= 1e3,
      xp: 250
    },
    {
      id: "rushes200",
      test: (s2) => stat(s2, "rushes") >= 200,
      xp: 250
    }
  ];
  var RIVALS = [
    {
      id: "one",
      score: 35e3,
      levels: 8,
      coins: 150
    },
    {
      id: "two",
      score: 9e5,
      levels: 17,
      coins: 350
    },
    {
      id: "three",
      score: 32e5,
      levels: 23,
      coins: 800
    }
  ];
  var RIVAL_GROW = 1.6;
  var DAILY = {
    bot: "casual",
    share: 0.75,
    min: 17500,
    max: 18e5,
    maxTime: 420,
    maxLevel: 12
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/meta/cosmetics.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/meta/save.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/i18n/kit-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/i18n/more-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/i18n/build-de.js
  var build_de_default = {
    fever: "FIEBER",
    free: "gratis",
    "ban.fever": "FIEBER!",
    "ban.fever.t": "Alles doppelt so schnell!",
    "ban.rank": "Ausgebaut! +{n}",
    "gift.fever": "Fieber!",
    "over.built": "Gebaut",
    "hint.gift": "Ein Geschenk! Schnell antippen!",
    "card.purse": "Dicker Beutel",
    "card.purse.t": "Alles bringt mehr ein.",
    "card.spark": "Funken",
    "card.spark.t": "Das Fieber kommt schneller und dauert l\xE4nger.",
    "card.luck": "Gl\xFCckspilz",
    "card.luck.t": "Geschenke kommen \xF6fter.",
    "task.built": "Bau oder verbessere {n}-mal",
    "task.fevers": "L\xF6se {n}-mal das Fieber aus",
    "task.gifts": "\xD6ffne {n} Geschenke",
    "ach.built500": "500-mal gebaut",
    "ach.fevers50": "50-mal Fieber",
    "ban.boss": "ACHTUNG, BOSS!",
    "pop.block": "GEHALTEN!",
    "pop.heart": "+1 Herz"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/i18n/de.js
  var de_default = {
    ...more_de_default,
    ...build_de_default,
    "title.first": "Grab tiefer, werde mehr, \xFCberrenn das Nest!",
    "title.keys": "Pfeile w\xE4hlen, Leertaste baut aus und sammelt, X bl\xE4st das Horn, 1\u20136 Kammern",
    "set.c.swipe": "Wischen und halten",
    "set.c.tap": "Nur tippen",
    "set.c.note.swipe": "Halt eine Kammer gedr\xFCckt, um weiterzubauen. Wisch \xFCber das Feld, um Zucker zu sammeln.",
    "set.c.note.tap": "Jeder Tipp baut eine Stufe oder sammelt Zucker in der N\xE4he.",
    "rank.0": "Erdloch",
    "rank.1": "Kr\xFCmelhaufen",
    "rank.2": "Kleiner Bau",
    "rank.3": "Ameisenbau",
    "rank.4": "Kolonie",
    "rank.5": "Gro\xDFe Kolonie",
    "rank.6": "Riesenbau",
    "rank.7": "Ameisenreich",
    "rank.8": "Weltreich",
    "gift.room": "Kammer gratis!",
    "card.fangs": "Scharfe Zangen",
    "card.fangs.t": "Alle Ameisen bei\xDFen st\xE4rker.",
    "card.molt": "Neuer Panzer",
    "card.molt.t": "Alle Ameisen halten mehr aus.",
    "card.brood": "Volle Wiegen",
    "card.brood.t": "Ameisen schl\xFCpfen schneller.",
    "card.scent": "Starker Duft",
    "card.scent.t": "Das Horn ruft mehr Ameisen und l\xE4dt schneller.",
    "card.sweet": "S\xFC\xDFer Zahn",
    "card.sweet.t": "Besiegte lassen mehr Zucker fallen.",
    "offer.title.overrun": "BAU GEST\xDCRMT!",
    "offer.text": "Weiter mit 2 Herzen und einem ganzen Trupp.",
    "offer.yes": "Weiterk\xE4mpfen",
    "over.overrun": "BAU GEST\xDCRMT!",
    "over.kos": "Besiegt",
    "daily.title": "Bau des Tages",
    "rival.name": "Termitus der Gro\xDFe",
    "rival.short": "Termitus",
    "rival.one": "Kr\xFCmelsammler",
    "rival.two": "Tunnelmeister",
    "rival.three": "H\xFCgelkaiser",
    "rival.starts": "Termitus l\xE4sst die Trommeln schlagen",
    "rival.out": "{r} ist \xFCberrannt worden: {n} Punkte!",
    "rival.next": "Als N\xE4chstes: {x} mit {n}",
    "ban.rival": "TERMITUS \xDCBERHOLT!",
    "world.0": "Picknickwiese",
    "world.1": "K\xFCchenboden",
    "world.2": "W\xFCste",
    "world.3": "Dschungel",
    "world.4": "Vulkan",
    "album.sandwich": "Butterbrot",
    "album.strawberry": "Erdbeere",
    "album.fork": "Gabel",
    "album.goldsugar": "Goldzucker",
    "album.spoon": "L\xF6ffel",
    "album.cookie": "Keks",
    "album.sponge": "Schwamm",
    "album.teapot": "Teekanne",
    "album.shellfossil": "Versteinerung",
    "album.cactusfruit": "Kaktusfeige",
    "album.scarab": "Skarab\xE4us",
    "album.oasis": "Oase",
    "album.orchidleaf": "Dschungelblatt",
    "album.feather": "Papageienfeder",
    "album.mango": "Mango",
    "album.idol": "Goldene Figur",
    "album.obsidian": "Obsidian",
    "album.ember": "Glut",
    "album.geode": "Kristalldruse",
    "album.dragonegg": "Drachenei",
    "slot.shell": "Panzer",
    "slot.cape": "Umhang",
    "slot.trail": "Wischspur",
    "item.shell_classic": "Rote Ameise",
    "item.shell_brown": "Waldbraun",
    "item.shell_olive": "Olive",
    "item.shell_ruby": "Rubin",
    "item.shell_violet": "Violett",
    "item.shell_teal": "T\xFCrkis",
    "item.shell_pearl": "Perlmutt",
    "item.shell_lava": "Lava",
    "item.shell_gold": "Gold",
    "item.cape_red": "Roter Umhang",
    "item.cape_blue": "Blauer Umhang",
    "item.cape_check": "Gestreift",
    "item.cape_night": "Mitternacht",
    "item.cape_fire": "Feuer",
    "item.cape_star": "Sternenumhang",
    "item.cape_gold": "Goldumhang",
    "item.trail_sugar": "Zucker",
    "item.trail_crumb": "Kr\xFCmel",
    "item.trail_berry": "Beeren",
    "item.trail_acid": "S\xE4ure",
    "item.trail_star": "Sterne",
    "item.trail_rainbow": "Regenbogen",
    "task.kos": "Besiege {n} Gegner",
    "task.bosses": "Besiege die Gottesanbeterin {n}-mal",
    "task.upgrades": "Baue {n}-mal Kammern aus",
    "task.rushes": "Blas {n}-mal das Horn",
    "ach.kos100": "100 Gegner besiegt",
    "ach.kos1000": "1.000 Gegner besiegt",
    "ach.kos5000": "5.000 Gegner besiegt",
    "ach.combo1": "15er-Serie",
    "ach.combo2": "50er-Serie",
    "ach.boss1": "Gottesanbeterin besiegt",
    "ach.boss25": "25 Gottesanbeterinnen besiegt",
    "ach.upgrades1000": "1.000-mal ausgebaut",
    "ach.rushes200": "200-mal das Horn geblasen",
    "ban.boss": "DIE GOTTESANBETERIN!",
    "ban.bossdown": "ANBETERIN BESIEGT!",
    "ban.clear": "NEST EROBERT!",
    "ban.wave": "NEST {n}",
    "hud.wave": "Nest {n}",
    "pop.star": "GOLDENE STUFE!",
    "pop.rush": "ANGRIFF!",
    "pop.fast": "Blitzsieg! Mehr Zucker",
    "btn.rush": "ANGRIFF!",
    "room.from": "ab Nest {n}",
    "tut.up": "Ausbauen!",
    "tut.grab": "Einsammeln!",
    "hint.march": "Deine Ameisen marschieren von allein. Du baust ihren Bau aus!",
    "hint.sugar": "Besiegte lassen Zucker fallen: wisch dar\xFCber!",
    "hint.rush": "Das Horn unten ruft einen ganzen Trupp auf einmal",
    "hint.star": "Jede f\xFCnfte Stufe ist golden und viel st\xE4rker!",
    "hint.boss": "Das Nest wackelt! Jetzt noch die Anbeterin",
    "hint.fever": "Ausbauen f\xFCllt das Fieber oben: dann geht alles doppelt so schnell",
    "new.rush": "Horn",
    "new.nursery": "Kinderstube",
    "new.nursery.t": "Mehr Ameisen schl\xFCpfen.",
    "new.jaws": "Zangen",
    "new.jaws.t": "Ameisen bei\xDFen st\xE4rker.",
    "new.sugar": "Zucker",
    "new.sugar.t": "Bringt von allein Zucker.",
    "new.shell": "Panzer",
    "new.shell.t": "Ameisen halten mehr aus.",
    "new.acid": "S\xE4ure",
    "new.acid.t": "Neue Spuckerameisen treffen von weit weg und holen Fliegen herunter.",
    "new.stable": "K\xE4ferstall",
    "new.stable.t": "Hirschk\xE4fer ziehen mit in den Kampf. Riesig und stark!",
    "new.runner": "Flinke Spinne",
    "new.runner.t": "Kommt schnell und immer zu zweit.",
    "new.beetle": "Panzerk\xE4fer",
    "new.beetle.t": "Sein Panzer h\xE4lt Bisse ab. S\xE4ure geht durch!",
    "new.fly": "Fliege",
    "new.fly.t": "Fliegt \xFCber alle hinweg. Nur Spuckerameisen treffen sie.",
    "new.bomber": "Stinkbombe",
    "new.bomber.t": "Platzt mitten in deinem Trupp.",
    "new.boss": "Gottesanbeterin",
    "new.boss.t": "Ihre Sicheln werfen ganze Trupps zur\xFCck.",
    "tip.star": "Tipp: Bau eine Kammer bis zur goldenen Stufe, dann die n\xE4chste.",
    "tip.rush": "Tipp: Heb dir das Horn auf, bis viele Gegner vor deinem Bau stehen.",
    "tip.sugar": "Tipp: Eingesammelter Zucker ist viel mehr wert als liegen gelassener.",
    "tip.fast": "Tipp: Je schneller das Nest f\xE4llt, desto mehr Zucker gibt es."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/i18n/kit-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/i18n/more-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/i18n/build-en.js
  var build_en_default = {
    fever: "FEVER",
    free: "free",
    "ban.fever": "FEVER!",
    "ban.fever.t": "Everything twice as fast!",
    "ban.rank": "Upgraded! +{n}",
    "gift.fever": "Fever!",
    "over.built": "Built",
    "hint.gift": "A gift! Tap it quickly!",
    "card.purse": "Fat purse",
    "card.purse.t": "Everything pays more.",
    "card.spark": "Sparks",
    "card.spark.t": "Fever comes sooner and lasts longer.",
    "card.luck": "Lucky charm",
    "card.luck.t": "Gifts come more often.",
    "task.built": "Build or upgrade {n} times",
    "task.fevers": "Trigger the fever {n} times",
    "task.gifts": "Open {n} gifts",
    "ach.built500": "Built 500 times",
    "ach.fevers50": "50 fevers",
    "ban.boss": "WATCH OUT, BOSS!",
    "pop.block": "HELD!",
    "pop.heart": "+1 heart"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/i18n/en.js
  var en_default = {
    ...more_en_default,
    ...build_en_default,
    "title.first": "Dig deeper, grow stronger, overrun the nest!",
    "title.keys": "Arrows choose, space upgrades and collects, X blows the horn, 1\u20136 chambers",
    "set.c.swipe": "Swipe and hold",
    "set.c.tap": "Tap only",
    "set.c.note.swipe": "Hold a chamber to keep building. Swipe across the field to collect sugar.",
    "set.c.note.tap": "Every tap builds one level or collects sugar nearby.",
    "rank.0": "Hole in the Ground",
    "rank.1": "Crumb Pile",
    "rank.2": "Little Hill",
    "rank.3": "Anthill",
    "rank.4": "Colony",
    "rank.5": "Big Colony",
    "rank.6": "Giant Hill",
    "rank.7": "Ant Kingdom",
    "rank.8": "World Empire",
    "gift.room": "Free chamber!",
    "card.fangs": "Sharp Jaws",
    "card.fangs.t": "All ants bite harder.",
    "card.molt": "New Shell",
    "card.molt.t": "All ants can take more.",
    "card.brood": "Full Cradles",
    "card.brood.t": "Ants hatch faster.",
    "card.scent": "Strong Scent",
    "card.scent.t": "The horn calls more ants and recharges faster.",
    "card.sweet": "Sweet Tooth",
    "card.sweet.t": "Beaten foes drop more sugar.",
    "offer.title.overrun": "HILL OVERRUN!",
    "offer.text": "Go on with 2 hearts and a whole troop.",
    "offer.yes": "Keep fighting",
    "over.overrun": "HILL OVERRUN!",
    "over.kos": "Beaten",
    "daily.title": "Hill of the Day",
    "rival.name": "Termitus the Great",
    "rival.short": "Termitus",
    "rival.one": "Crumb Collector",
    "rival.two": "Tunnel Master",
    "rival.three": "Hill Emperor",
    "rival.starts": "Termitus beats the drums",
    "rival.out": "{r} got overrun: {n} points!",
    "rival.next": "Up next: {x} with {n}",
    "ban.rival": "TERMITUS BEATEN!",
    "world.0": "Picnic Meadow",
    "world.1": "Kitchen Floor",
    "world.2": "Desert",
    "world.3": "Jungle",
    "world.4": "Volcano",
    "album.sandwich": "Sandwich",
    "album.strawberry": "Strawberry",
    "album.fork": "Fork",
    "album.goldsugar": "Golden Sugar",
    "album.spoon": "Spoon",
    "album.cookie": "Cookie",
    "album.sponge": "Sponge",
    "album.teapot": "Teapot",
    "album.shellfossil": "Fossil",
    "album.cactusfruit": "Prickly Pear",
    "album.scarab": "Scarab",
    "album.oasis": "Oasis",
    "album.orchidleaf": "Jungle Leaf",
    "album.feather": "Parrot Feather",
    "album.mango": "Mango",
    "album.idol": "Golden Idol",
    "album.obsidian": "Obsidian",
    "album.ember": "Ember",
    "album.geode": "Geode",
    "album.dragonegg": "Dragon Egg",
    "slot.shell": "Shell",
    "slot.cape": "Cape",
    "slot.trail": "Swipe Trail",
    "item.shell_classic": "Red Ant",
    "item.shell_brown": "Forest Brown",
    "item.shell_olive": "Olive",
    "item.shell_ruby": "Ruby",
    "item.shell_violet": "Violet",
    "item.shell_teal": "Teal",
    "item.shell_pearl": "Pearl",
    "item.shell_lava": "Lava",
    "item.shell_gold": "Gold",
    "item.cape_red": "Red Cape",
    "item.cape_blue": "Blue Cape",
    "item.cape_check": "Striped",
    "item.cape_night": "Midnight",
    "item.cape_fire": "Fire",
    "item.cape_star": "Star Cape",
    "item.cape_gold": "Golden Cape",
    "item.trail_sugar": "Sugar",
    "item.trail_crumb": "Crumbs",
    "item.trail_berry": "Berries",
    "item.trail_acid": "Acid",
    "item.trail_star": "Stars",
    "item.trail_rainbow": "Rainbow",
    "task.kos": "Beat {n} foes",
    "task.bosses": "Beat the Mantis {n} times",
    "task.upgrades": "Upgrade chambers {n} times",
    "task.rushes": "Blow the horn {n} times",
    "ach.kos100": "100 foes beaten",
    "ach.kos1000": "1,000 foes beaten",
    "ach.kos5000": "5,000 foes beaten",
    "ach.combo1": "Streak of 15",
    "ach.combo2": "Streak of 50",
    "ach.boss1": "Mantis beaten",
    "ach.boss25": "25 Mantises beaten",
    "ach.upgrades1000": "1,000 upgrades",
    "ach.rushes200": "Horn blown 200 times",
    "ban.boss": "THE MANTIS!",
    "ban.bossdown": "MANTIS BEATEN!",
    "ban.clear": "NEST CONQUERED!",
    "ban.wave": "NEST {n}",
    "hud.wave": "Nest {n}",
    "pop.star": "GOLDEN LEVEL!",
    "pop.rush": "CHARGE!",
    "pop.fast": "Lightning win! More sugar",
    "btn.rush": "CHARGE!",
    "room.from": "from nest {n}",
    "tut.up": "Upgrade!",
    "tut.grab": "Collect!",
    "hint.march": "Your ants march on their own. You build up their hill!",
    "hint.sugar": "Beaten foes drop sugar: swipe across it!",
    "hint.rush": "The horn below calls a whole troop at once",
    "hint.star": "Every fifth level is golden and much stronger!",
    "hint.boss": "The nest is shaking! Now only the Mantis is left",
    "hint.fever": "Upgrading fills the fever bar on top: then everything runs twice as fast",
    "new.rush": "Horn",
    "new.nursery": "Nursery",
    "new.nursery.t": "More ants hatch.",
    "new.jaws": "Jaws",
    "new.jaws.t": "Ants bite harder.",
    "new.sugar": "Sugar",
    "new.sugar.t": "Brings in sugar by itself.",
    "new.shell": "Shells",
    "new.shell.t": "Ants can take more.",
    "new.acid": "Acid",
    "new.acid.t": "New spitter ants hit from far away and bring down flies.",
    "new.stable": "Beetle Stable",
    "new.stable.t": "Stag beetles join the fight. Huge and strong!",
    "new.runner": "Quick Spider",
    "new.runner.t": "Comes fast and always in pairs.",
    "new.beetle": "Armored Beetle",
    "new.beetle.t": "Its armor stops bites. Acid goes through!",
    "new.fly": "Fly",
    "new.fly.t": "Flies over everyone. Only spitter ants can hit it.",
    "new.bomber": "Stink Bomb",
    "new.bomber.t": "Bursts right inside your troop.",
    "new.boss": "Praying Mantis",
    "new.boss.t": "Its sickles throw whole troops back.",
    "tip.star": "Tip: Build one chamber up to the golden level, then the next.",
    "tip.rush": "Tip: Save the horn until many foes stand in front of your hill.",
    "tip.sugar": "Tip: Sugar you collect is worth much more than sugar left lying.",
    "tip.fast": "Tip: The faster the nest falls, the more sugar you get."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/core/run-kit.js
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
            Math.round(s2[k])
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/core/build-kit.js
  function createBuild(opts, G2, H) {
    const B = G2.build, kit = createBase(opts, G2, {
      start: (n) => H.start(n),
      tick,
      revive: () => H.revive()
    }), { run, extra, emit, lv, add } = kit;
    Object.assign(run, {
      gold: B.gold,
      fever: 0,
      feverT: 0,
      feverMax: B.fever.time,
      gift: null,
      giftT: B.gift.first,
      rank: 0,
      worth: 0
    });
    const build = {
      ...kit,
      can: () => run.phase === "intro" || run.phase === "fight" || run.phase === "clear",
      boost: () => run.feverT > 0 ? 2 : 1,
      earn(n, x, y, big = false) {
        const v = n * (run.feverT > 0 ? 2 : 1) * (1 + 0.2 * lv("purse"));
        run.gold += v;
        run.stats.gold += v;
        if (x !== void 0) emit("gold", {
          x,
          y,
          n: Math.max(1, Math.round(v)),
          big
        });
        return v;
      },
      pay(cost) {
        if (run.gold + 1e-6 < cost) {
          emit("poor", {
            cost
          });
          return false;
        }
        run.gold -= cost;
        return true;
      },
      // good moves fill the fever; full: twice as fast for a while
      heat(v) {
        if (run.feverT > 0 || !build.can()) return;
        run.fever = Math.min(1, run.fever + v * (1 + 0.25 * lv("spark")) / B.fever.need);
        if (run.fever >= 1) {
          run.fever = 0;
          run.feverT = run.feverMax = B.fever.time + lv("spark") * 1;
          run.stats.fevers++;
          emit("fever");
        }
      },
      // everything that is built makes the base worth more; ranks never end
      invest(v) {
        run.worth += v;
        run.stats.built++;
        while (run.worth >= build.nextRank()) {
          run.rank++;
          const c = B.rankGold(run.rank);
          run.gold += c;
          run.stats.gold += c;
          emit("rank", {
            n: run.rank,
            coins: Math.round(c),
            pts: add(100 * run.rank)
          });
          H.rank?.(run.rank);
        }
      },
      nextRank: (r = run.rank) => {
        const L = B.ranks;
        return r < L.length ? L[r] : L[L.length - 1] * 1.9 ** (r - L.length + 1);
      }
    };
    run.rankPart = () => {
      const a = run.rank ? build.nextRank(run.rank - 1) : 0;
      return Math.max(0, Math.min(1, (run.worth - a) / (build.nextRank() - a)));
    };
    function tick(dt, phase) {
      if (run.feverT > 0 && build.can()) {
        run.feverT = Math.max(0, run.feverT - dt);
        if (run.feverT === 0) emit("feverend");
      }
      if (phase === "fight") {
        if (run.gift) {
          run.gift.t += dt;
          if (run.gift.t > B.gift.life) {
            run.gift = null;
            run.giftT = B.gift.every;
          }
        } else if ((run.giftT -= dt) <= 0) {
          const p = H.spot();
          if (p) {
            run.gift = {
              ...p,
              t: 0
            };
            emit("giftin", p);
          } else run.giftT = 2;
        }
      }
      H.tick(dt, phase);
    }
    run.openGift = () => {
      if (!run.gift || !build.can()) return false;
      const g = run.gift, q = extra.next();
      run.gift = null;
      run.giftT = B.gift.every * (0.8 + extra.next() * 0.4) * (1 - 0.15 * lv("luck"));
      run.stats.gifts++;
      let what = "gold", n = 0;
      if (q < 0.2 && run.feverT <= 0) {
        what = "fever";
        run.fever = 1;
        build.heat(1e-3);
      } else if (q < 0.42 && H.bonus) what = H.bonus(g) || "gold";
      if (what === "gold") n = Math.round(build.earn(B.gift.gold(run.level) * (0.8 + extra.next() * 0.9), g.x, g.y, true));
      emit("gift", {
        x: g.x,
        y: g.y,
        what,
        n
      });
      return true;
    };
    return build;
  }
  var BUILD_STATS = {
    gold: 0,
    built: 0,
    fevers: 0,
    gifts: 0
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/core/data.js
  var FIELD = {
    w: 10,
    hill: 0.45,
    nest: 9.3,
    cap: 34
  };
  var ROOMS = {
    nursery: {
      cost: 9,
      k: 1.09,
      from: 1
    },
    jaws: {
      cost: 10,
      k: 1.13,
      from: 1
    },
    sugar: {
      cost: 8,
      k: 1.165,
      from: 1
    },
    shell: {
      cost: 10,
      k: 1.13,
      from: 1
    },
    acid: {
      cost: 24,
      k: 1.13,
      from: 2
    },
    stable: {
      cost: 60,
      k: 1.14,
      from: 4
    }
  };
  var IDS = Object.keys(ROOMS);
  var UP = {
    price: 1.2,
    steep: 1.0002,
    star: 5,
    starBonus: 1.3
  };
  var ANTS = {
    ant: {
      hp: 9,
      dps: 3.4,
      reach: 0.34,
      v: 1.25
    },
    spit: {
      hp: 6,
      dps: 4.2,
      reach: 2.6,
      v: 1.15
    },
    tank: {
      hp: 75,
      dps: 11,
      reach: 0.5,
      v: 0.85
    }
  };
  var HATCH = {
    ant: 1.25,
    spit: 3.4,
    tank: 11,
    income: 2.2
  };
  var FOES = {
    termite: {
      hp: 10,
      dps: 3,
      v: 0.9,
      gold: 2.2,
      reach: 0.34,
      from: 1
    },
    runner: {
      hp: 6,
      dps: 3,
      v: 1.8,
      gold: 2,
      reach: 0.3,
      from: 2
    },
    beetle: {
      hp: 34,
      dps: 5,
      v: 0.55,
      gold: 7,
      reach: 0.45,
      armor: 0.5,
      from: 3
    },
    fly: {
      hp: 9,
      dps: 0,
      v: 0.75,
      gold: 6,
      reach: 0.3,
      air: true,
      from: 5
    },
    bomber: {
      hp: 14,
      dps: 0,
      v: 1.05,
      gold: 6,
      reach: 0.5,
      blast: 26,
      from: 7
    },
    boss: {
      hp: 95,
      dps: 13,
      v: 0.32,
      gold: 60,
      reach: 0.9,
      from: 99
    }
  };
  var RUSH = {
    max: 3,
    every: 7,
    n: 5
  };
  var LOOT = {
    life: 5,
    auto: 0.2,
    reach: 0.6,
    share: 0.75
  };
  var WAVES = {
    boss: 4,
    nest: (n) => 260 * WAVES.hp(n) * Math.min(1, 0.55 + 0.15 * n),
    gap: (n) => 1.75 / (1 + 0.1 * (n - 1)),
    anger: 24,
    hp: (n) => 1.25 ** (n - 1) * 1.065 ** (n - 1) ** 2,
    dps: (n) => 1.18 ** (n - 1) * 1.05 ** (n - 1) ** 2,
    gold: (n) => 1.26 ** (n - 1),
    tired: 20,
    quick: 40,
    bossHp: (k) => 1 / (1 + 0.18 * (k - 1))
  };
  var PTS = {
    ko: 10,
    boss: 600,
    room: 15,
    loot: 5
  };
  var cardAfter = (n) => n === 1 || n % 2 === 0;
  var CARDS = {
    fangs: {
      max: 4
    },
    molt: {
      max: 4
    },
    brood: {
      max: 3
    },
    scent: {
      max: 3
    },
    sweet: {
      max: 3
    },
    purse: {
      max: 3
    },
    spark: {
      max: 3
    },
    luck: {
      max: 2
    },
    heart: {
      max: 9
    }
  };
  var RUN = {
    hearts: 3,
    maxHearts: 5,
    safe: 1,
    reason: "overrun",
    combo: {
      step: 5,
      time: 4
    },
    wave: 120,
    intro: 0.9,
    clear: 1.5,
    pay: {
      ko: 0.45,
      xp: 0.9
    },
    cards: CARDS,
    cardAfter,
    stats: {
      ...BUILD_STATS,
      upgrades: 0,
      rushes: 0
    },
    build: {
      gold: 40,
      fever: {
        need: 1,
        time: 6
      },
      gift: {
        first: 9,
        every: 14,
        life: 8,
        gold: (n) => 16 * 1.19 ** (n - 1) + 6 * n
      },
      ranks: [
        70,
        200,
        480,
        1050,
        2200,
        4600,
        9500,
        2e4
      ],
      rankGold: (n) => 16 * 1.5 ** (n - 1)
    }
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/meta/progression.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/build.js
  function short(n) {
    n = Math.round(n);
    if (n < 1e4) return formatNumber(n);
    let i = 0;
    while (n >= 1e3) {
      n /= 1e3;
      i++;
    }
    const k = i - 5;
    return (n >= 100 ? Math.floor(n) : n.toFixed(1)) + (i < 5 ? [
      "",
      "k",
      "M",
      "B",
      "T"
    ][i] : "a" + String.fromCharCode(97 + k % 26));
  }
  var rankName = (n) => t("rank." + Math.min(8, n));
  function createBuildEvents({ sfx, renderer, particles: P, hud, music }, fx, S2) {
    let row = 0, last = -9;
    const pitch = () => {
      row = fx.time - last < 0.5 ? Math.min(14, row + 1) : 0;
      last = fx.time;
      return row;
    };
    return Object.assign((e, run) => {
      switch (e.type) {
        case "gold":
          renderer.loot(e.x, e.y, Math.min(e.big ? 14 : 5, 1 + Math.round(Math.sqrt(e.n) / 2)));
          sfx.coin(pitch());
          if (e.big || e.n >= 10) P.text(e.x, e.y - 0.35, "+" + short(e.n), "#ffe14a", e.big ? 0.75 : 0.5, 0.8);
          return true;
        case "poor":
          sfx.poor();
          hud.poor?.();
          return true;
        case "fever": {
          const m = S2.mid(run);
          sfx.fever();
          music.setHeat?.(1);
          hud.banner(t("ban.fever"), "gold", t("ban.fever.t"));
          fx.shake(0.4);
          fx.flash(0.35);
          fx.vibrate(60);
          P.confetti(m.x, m.y, 40);
          return true;
        }
        case "feverend":
          music.setHeat?.(0);
          return true;
        case "rank": {
          const m = S2.mid(run);
          sfx.rank();
          hud.banner(rankName(e.n), "gold", t("ban.rank", {
            n: short(e.coins)
          }), 5);
          P.confetti(m.x, m.y, 60);
          P.ring(m.x, m.y, "#ffd23f", 3, 0.6);
          renderer.loot(m.x, m.y, 12);
          fx.shake(0.3);
          fx.vibrate(50);
          return true;
        }
        case "giftin":
          sfx.giftin();
          return true;
        case "gift":
          sfx.chest();
          P.confetti(e.x, e.y, 26);
          P.ring(e.x, e.y, "#fff", 1.4, 0.4);
          if (e.what !== "gold") P.text(e.x, e.y - 0.7, t("gift." + e.what), "#ffe14a", 0.7, 1.3);
          fx.vibrate(30);
          return true;
        default:
          return false;
      }
    }, {
      pitch
    });
  }
  function createCursor(w, h, x = w >> 1, y = h >> 1) {
    const c = {
      on: false,
      x,
      y,
      move(name) {
        const d = {
          left: [
            -1,
            0
          ],
          right: [
            1,
            0
          ],
          up: [
            0,
            -1
          ],
          down: [
            0,
            1
          ]
        }[name];
        if (!d) return false;
        if (c.on) {
          c.x = Math.max(0, Math.min(w - 1, c.x + d[0]));
          c.y = Math.max(0, Math.min(h - 1, c.y + d[1]));
        }
        c.on = true;
        return true;
      }
    };
    return c;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/ui/pads.js
  var pads = (z) => z.h < 480 ? {
    l: 112,
    t: 8,
    r: 92,
    b: 8
  } : {
    l: 6,
    t: 122,
    r: 6,
    b: 100
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/render/palette.js
  var INK = "#241a30";
  var WORLD = {
    picnic: {
      sky: [
        "#8adcff",
        "#dff8d0"
      ],
      grass: "#7ed04a",
      edge: "#4aa03a",
      soil: [
        "#8a5636",
        "#5a3428",
        "#38202a"
      ],
      far: "#a8e08a",
      prop: "#e8485a",
      room: "#3a2230",
      air: "#ffffff",
      drift: "dot",
      nest: [
        "#c88a5a",
        "#8a5236"
      ]
    },
    kitchen: {
      sky: [
        "#ffe8c0",
        "#fff6e4"
      ],
      grass: "#f0e0d0",
      edge: "#c8a890",
      soil: [
        "#a8704a",
        "#74483a",
        "#4a2c30"
      ],
      far: "#ffd8a0",
      prop: "#4ab4c8",
      room: "#40262e",
      air: "#ffffff",
      drift: "dot",
      nest: [
        "#d8a878",
        "#9a6a4a"
      ]
    },
    desert: {
      sky: [
        "#ffb46a",
        "#ffe8a8"
      ],
      grass: "#f4cc70",
      edge: "#d09a3e",
      soil: [
        "#c07a40",
        "#8a4e30",
        "#54302c"
      ],
      far: "#f0a860",
      prop: "#5aa85a",
      room: "#4a2a2a",
      air: "#fff0c0",
      drift: "dot",
      nest: [
        "#e0985a",
        "#a85e34"
      ]
    },
    jungle: {
      sky: [
        "#2a9a7a",
        "#b8f0a0"
      ],
      grass: "#4ab04a",
      edge: "#247a40",
      soil: [
        "#5a4a3a",
        "#3a3230",
        "#241e28"
      ],
      far: "#3aa86a",
      prop: "#ff7ab0",
      room: "#241c28",
      air: "#e8ff9a",
      drift: "rise",
      nest: [
        "#8a7a5a",
        "#5a4a3a"
      ]
    },
    volcano: {
      sky: [
        "#5a2a5a",
        "#ff7a4a"
      ],
      grass: "#7a4a5a",
      edge: "#4a2a40",
      soil: [
        "#5a3040",
        "#3a1e30",
        "#1e1020"
      ],
      far: "#8a3a4a",
      prop: "#ff9a2e",
      room: "#1e1220",
      air: "#ffb04a",
      drift: "rise",
      nest: [
        "#6a4a5a",
        "#3e2a3c"
      ]
    }
  };
  var SHELL = {
    classic: [
      "#e8483a",
      "#a82a34"
    ],
    brown: [
      "#a86a3e",
      "#6e3e24"
    ],
    olive: [
      "#9ab03a",
      "#5e7420"
    ],
    ruby: [
      "#f03a7a",
      "#a81e54"
    ],
    violet: [
      "#a060f0",
      "#6434b0"
    ],
    teal: [
      "#2ec8b8",
      "#148478"
    ],
    pearl: [
      "#f4f0ff",
      "#c0b4dc"
    ],
    lava: [
      "#ff8a2a",
      "#c8341e"
    ],
    gold: [
      "#ffdc4a",
      "#e0981e"
    ]
  };
  var CAPE = {
    red: [
      "#e8384e",
      "#e8384e"
    ],
    blue: [
      "#3a7ae8",
      "#3a7ae8"
    ],
    check: [
      "#fff",
      "#e8384e",
      "#fff",
      "#e8384e",
      "#fff"
    ],
    night: [
      "#2a2a6a",
      "#6a5af0",
      "#2a2a6a"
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/render/draw-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/render/figures.js
  var legs = (c, xs, y, t2, w, col, k = 1) => {
    for (const [i, x] of xs.entries()) {
      const s2 = Math.sin(t2 * 14 + i * 2.1) * 0.07 * k;
      tube(c, [
        x,
        y,
        x + (i - (xs.length - 1) / 2) * 0.08,
        y - 0.02,
        x + (i - (xs.length - 1) / 2) * 0.13 + s2,
        y + 0.2
      ], w, col);
    }
  };
  var horns = (c, x, y, t2, col) => {
    for (const s2 of [
      0,
      1
    ]) tube(c, [
      x + s2 * 0.06,
      y,
      x + 0.08 + s2 * 0.09,
      y - 0.13,
      x + 0.17 + s2 * 0.09,
      y - 0.13 + Math.sin(t2 * 8 + s2) * 0.03
    ], 0.025, col);
  };
  function drawAnt(c, kind, o = {}) {
    const { t: t2 = 0, look = {}, fight = false, lit = 0, big = 1 } = o, [a, b] = SHELL[look.shell] || SHELL.classic, z = (kind === "tank" ? 1.7 : kind === "spit" ? 1.12 : 1) * (1 + Math.min(1.2, Math.sqrt(big - 1) * 0.16));
    c.save();
    c.translate(0, 0.25);
    c.scale(z, z);
    c.translate(0, -0.25);
    if (fight) c.rotate(Math.sin(t2 * 22) * 0.1);
    c.fillStyle = "rgba(0,0,0,0.22)";
    ell(c, 0, 0.25, 0.32, 0.06);
    c.fill();
    if (kind === "tank") {
      legs(c, [
        -0.18,
        0,
        0.16
      ], 0.08, t2, 0.055, INK);
      c.beginPath();
      c.moveTo(-0.38, 0.12);
      c.bezierCurveTo(-0.4, -0.3, 0.2, -0.34, 0.24, 0.1);
      c.closePath();
      paint(c, grad(c, -0.25, 0.12, a, b));
      curve(c, [
        -0.36,
        0.02,
        -0.1,
        -0.05,
        0.22,
        0.04
      ]);
      paint(c, null, INK, 0.035);
      ell(c, -0.14, -0.12, 0.06, 0.03, -0.3);
      c.fillStyle = "rgba(255,255,255,0.5)";
      c.fill();
      ell(c, 0.3, 0.02, 0.12, 0.12);
      paint(c, b);
      for (const s2 of [
        0,
        1
      ]) tube(c, [
        0.36,
        -0.02 + s2 * 0.05,
        0.54,
        -0.2 + s2 * 0.12,
        0.6,
        -0.02 + s2 * 0.04 + (fight ? Math.sin(t2 * 22) * 0.04 : 0)
      ], 0.045, "#fff0c0");
      eyes(c, 0.3, -0.03, 0, 0.055, 0, "angry", t2, 1);
    } else {
      legs(c, [
        -0.08,
        0,
        0.08
      ], 0.05, t2, 0.035, INK);
      const spit = kind === "spit";
      ell(c, -0.23, -0.02, spit ? 0.22 : 0.17, spit ? 0.19 : 0.14, -0.2);
      paint(c, spit ? grad(c, -0.2, 0.18, "#c8f04a", "#5aa82a") : grad(c, -0.16, 0.12, a, b));
      if (spit) {
        ell(c, -0.28, -0.08, 0.05);
        c.fillStyle = "rgba(255,255,255,0.7)";
        c.fill();
      }
      ell(c, 0, 0.02, 0.1, 0.08);
      paint(c, a);
      horns(c, 0.2, -0.17, t2, a);
      ell(c, 0.2, -0.05, 0.16, 0.14);
      paint(c, grad(c, -0.2, 0.1, a, b));
      eyes(c, 0.23, -0.08, 0, 0.068, 0, fight ? "angry" : "", t2, 1);
      if (spit) {
        ell(c, 0.36, 0, 0.05);
        paint(c, "#c8f04a", INK, 0.03);
      } else for (const s2 of [
        0,
        1
      ]) tube(c, [
        0.31,
        0 + s2 * 0.05,
        0.41,
        -0.03 + s2 * 0.08,
        0.42,
        0.02 + s2 * 0.03 + (fight ? Math.sin(t2 * 22) * 0.03 : 0)
      ], 0.025, "#fff0c0");
    }
    if (big > 2) {
      c.save();
      c.translate(0.2, kind === "tank" ? -0.12 : -0.18);
      c.scale(0.28, 0.28);
      hat(c, "crown");
      c.restore();
    }
    if (lit > 0) {
      c.globalAlpha = 0.5;
      ell(c, 0, 0, 0.36, 0.2);
      c.fillStyle = "#ff5a5a";
      c.fill();
      c.globalAlpha = 1;
    }
    c.restore();
  }
  function drawFoe(c, kind, o = {}) {
    const { t: t2 = 0, lit = 0, fight = false } = o, z = {
      boss: 2,
      beetle: 1.35,
      bomber: 1.1
    }[kind] || 1;
    c.save();
    c.translate(0, 0.25);
    c.scale(-z, z);
    c.translate(0, -0.25);
    if (fight && kind !== "boss") c.rotate(Math.sin(t2 * 20) * 0.1);
    if (kind !== "fly") {
      c.fillStyle = "rgba(0,0,0,0.22)";
      ell(c, 0, 0.25, 0.32, 0.06);
      c.fill();
    }
    if (kind === "termite") {
      legs(c, [
        -0.1,
        0,
        0.1
      ], 0.06, t2, 0.04, "#c88a4a");
      for (const [x, r] of [
        [
          -0.32,
          0.1
        ],
        [
          -0.2,
          0.13
        ],
        [
          -0.06,
          0.14
        ]
      ]) {
        ell(c, x, 0.02, r, r);
        paint(c, "#fff0cc");
      }
      ell(c, 0.17, -0.04, 0.17, 0.15);
      paint(c, "#f0902e");
      eyes(c, 0.18, -0.08, 0, 0.065, 0, "angry", t2, 1);
      for (const s2 of [
        0,
        1
      ]) tube(c, [
        0.29,
        s2 * 0.06,
        0.44,
        -0.04 + s2 * 0.1,
        0.44,
        0.02 + s2 * 0.03
      ], 0.035, "#5a2e1e");
    } else if (kind === "runner") {
      for (let i = 0; i < 4; i++) {
        const s2 = Math.sin(t2 * 20 + i * 1.7) * 0.08, x = -0.14 + i * 0.1;
        tube(c, [
          x,
          0,
          x + (i - 1.5) * 0.17,
          -0.24,
          x + (i - 1.5) * 0.24 + s2,
          0.24
        ], 0.035, "#6a34a0");
      }
      ell(c, -0.08, -0.02, 0.2, 0.17);
      paint(c, grad(c, -0.2, 0.16, "#b46af0", "#7a34c0"));
      star(c, -0.12, -0.05, 0.07, 4, 0.4);
      c.fillStyle = "#ffe14a";
      c.fill();
      ell(c, 0.15, 0.02, 0.12, 0.11);
      paint(c, "#b46af0");
      eyes(c, 0.17, -0.01, 0.045, 0.045, 0, "angry", t2);
    } else if (kind === "beetle") {
      legs(c, [
        -0.14,
        0,
        0.14
      ], 0.08, t2, 0.055, INK);
      c.beginPath();
      c.moveTo(-0.34, 0.12);
      c.bezierCurveTo(-0.38, -0.38, 0.22, -0.38, 0.22, 0.12);
      c.closePath();
      paint(c, grad(c, -0.28, 0.12, "#5a9af0", "#2a4ab0"));
      for (const [x, y] of [
        [
          -0.18,
          -0.08
        ],
        [
          0,
          -0.16
        ],
        [
          0.06,
          0.02
        ],
        [
          -0.08,
          0.04
        ]
      ]) {
        ell(c, x, y, 0.045);
        c.fillStyle = "#1e2a6a";
        c.fill();
      }
      ell(c, 0.26, 0.04, 0.11, 0.1);
      paint(c, INK);
      eyes(c, 0.28, 0.01, 0, 0.05, 0, "angry", t2, 1);
    } else if (kind === "fly") {
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, -0.05, -0.18, 0.24, 0.1, 0.5 + s2 * 0.35 + Math.sin(t2 * 50) * 0.4 * s2);
        paint(c, "rgba(216,244,255,0.85)", INK, 0.03);
      }
      ell(c, -0.12, 0, 0.21, 0.14, -0.15);
      paint(c, "#4a5a6a");
      ell(c, 0.13, -0.02, 0.14, 0.13);
      paint(c, "#5a6a7a");
      ell(c, 0.18, -0.06, 0.085, 0.095);
      paint(c, "#e8384e", INK, 0.035);
      ell(c, 0.16, -0.09, 0.025);
      c.fillStyle = "#fff";
      c.fill();
      tube(c, [
        0.22,
        0.06,
        0.28,
        0.1,
        0.28,
        0.15
      ], 0.025, "#5a6a7a");
    } else if (kind === "bomber") {
      legs(c, [
        -0.1,
        0,
        0.1
      ], 0.1, t2, 0.045, INK);
      ell(c, -0.04, -0.06, 0.24, 0.23);
      const p = 0.5 + Math.sin(t2 * 12) * 0.5;
      paint(c, p > 0.5 ? "#ff6a4a" : "#e8384e");
      for (const y of [
        -0.14,
        0,
        0.1
      ]) {
        curve(c, [
          -0.25,
          y,
          -0.04,
          y + 0.05,
          0.17,
          y
        ]);
        paint(c, null, "rgba(255,220,80,0.8)", 0.035);
      }
      tube(c, [
        -0.06,
        -0.28,
        -0.1,
        -0.4,
        -0.2,
        -0.42
      ], 0.03, "#fff0c0");
      star(c, -0.22, -0.43, 0.09 + p * 0.03, 6, 0.5);
      paint(c, "#ffe14a", INK, 0.025);
      ell(c, 0.2, 0.02, 0.1, 0.09);
      paint(c, INK);
      eyes(c, 0.22, 0, 0, 0.05, 0, "scared", t2, 1);
    } else {
      const g = "#6ac84a", d = "#3a8a34", s2 = Math.sin(t2 * (fight ? 9 : 3)) * (fight ? 0.16 : 0.05);
      legs(c, [
        -0.3,
        -0.18,
        0.02
      ], 0.08, t2 * 0.5, 0.05, d);
      tube(c, [
        -0.02,
        0.06,
        -0.3,
        0.06,
        -0.5,
        -0.08
      ], 0.17, g);
      poly(c, [
        [
          -0.02,
          -0.02
        ],
        [
          -0.56,
          -0.24
        ],
        [
          -0.4,
          0.02
        ]
      ]);
      paint(c, "#a8f07a");
      tube(c, [
        -0.02,
        0.06,
        0.1,
        -0.1,
        0.08,
        -0.36
      ], 0.11, g);
      for (const q of [
        0,
        1
      ]) {
        tube(c, [
          0.08,
          -0.24,
          0.28,
          -0.12 - q * 0.05,
          0.36,
          -0.36 + s2 - q * 0.08
        ], 0.055, d);
        poly(c, [
          [
            0.33,
            -0.4 + s2 - q * 0.08
          ],
          [
            0.6,
            -0.26 + s2 - q * 0.08
          ],
          [
            0.42,
            -0.08 + s2 - q * 0.08
          ],
          [
            0.46,
            -0.24 + s2 - q * 0.08
          ]
        ]);
        paint(c, "#e8ffd0", INK, 0.035);
      }
      horns(c, 0.05, -0.54, t2, d);
      poly(c, [
        [
          -0.1,
          -0.56
        ],
        [
          0.26,
          -0.56
        ],
        [
          0.12,
          -0.3
        ]
      ]);
      paint(c, g);
      eyes(c, 0.08, -0.52, 0.14, 0.075, 0, "angry", t2);
      c.save();
      c.translate(0.08, -0.6);
      c.scale(0.4, 0.4);
      hat(c, "crown");
      c.restore();
    }
    if (lit > 0) {
      c.globalAlpha = 0.4;
      ell(c, 0, kind === "boss" ? -0.15 : 0, 0.34, kind === "boss" ? 0.4 : 0.22);
      c.fillStyle = "#fff";
      c.fill();
      c.globalAlpha = 1;
    }
    c.restore();
  }
  function drawNest(c, [a, b], hurt = 0, t2 = 0, lit = 0) {
    c.save();
    if (lit > 0) c.translate(Math.sin(t2 * 70) * 0.03, 0);
    poly(c, [
      [
        -0.75,
        0.5
      ],
      [
        -0.62,
        -0.6
      ],
      [
        -0.4,
        -0.35
      ],
      [
        -0.24,
        -1.5 + hurt * 0.5
      ],
      [
        0,
        -0.9 + hurt * 0.3
      ],
      [
        0.2,
        -1.95 + hurt * 0.9
      ],
      [
        0.44,
        -0.7
      ],
      [
        0.62,
        -1.1 + hurt * 0.4
      ],
      [
        0.85,
        0.5
      ]
    ]);
    paint(c, grad(c, -1.8, 0.5, a, b), INK, 0.07);
    for (const [x, y, r] of [
      [
        -0.3,
        -0.75,
        0.09
      ],
      [
        0.16,
        -1.15,
        0.1
      ],
      [
        0.48,
        -0.45,
        0.09
      ]
    ]) {
      ell(c, x, y + hurt * 0.3, r, r * 1.3);
      c.fillStyle = INK;
      c.fill();
      ell(c, x, y + hurt * 0.3, r * 0.45, r * 0.6);
      c.fillStyle = "#ffb04a";
      c.fill();
    }
    c.beginPath();
    c.arc(-0.18, 0.5, 0.36, Math.PI, 0);
    c.closePath();
    paint(c, INK);
    eyes(c, -0.18, 0.32, 0.13, 0.07, Math.PI, "angry", t2);
    if (hurt > 0.3) {
      c.beginPath();
      c.moveTo(0.1, -1.1);
      c.lineTo(0.2, -0.7);
      c.lineTo(0.05, -0.45);
      c.lineTo(0.22, -0.1);
      paint(c, null, INK, 0.055);
    }
    if (hurt > 0.65) {
      c.beginPath();
      c.moveTo(-0.5, -0.4);
      c.lineTo(-0.36, -0.1);
      c.lineTo(-0.52, 0.1);
      paint(c, null, INK, 0.055);
    }
    c.restore();
  }
  function drawSugar(c, k = 1) {
    c.save();
    c.scale(k, k);
    poly(c, [
      [
        -0.13,
        -0.05
      ],
      [
        0,
        -0.13
      ],
      [
        0.13,
        -0.05
      ],
      [
        0,
        0.03
      ]
    ]);
    paint(c, "#ffffff", INK, 0.035);
    poly(c, [
      [
        -0.13,
        -0.05
      ],
      [
        0,
        0.03
      ],
      [
        0,
        0.17
      ],
      [
        -0.13,
        0.09
      ]
    ]);
    paint(c, "#e4ecff", INK, 0.035);
    poly(c, [
      [
        0.13,
        -0.05
      ],
      [
        0,
        0.03
      ],
      [
        0,
        0.17
      ],
      [
        0.13,
        0.09
      ]
    ]);
    paint(c, "#c4d4f8", INK, 0.035);
    c.restore();
  }
  var ROOM = {
    nursery(c, lv, t2) {
      const n = Math.min(7, 2 + Math.floor(lv / 3));
      for (let i = 0; i < n; i++) {
        const x = (i % 4 - Math.min(3, n - 1) / 2) * 0.24, y = 0.22 - Math.floor(i / 4) * 0.2;
        c.save();
        c.translate(x, y);
        c.rotate(Math.sin(t2 * 3 + i * 2) * 0.12);
        ell(c, 0, 0, 0.115, 0.155);
        paint(c, "#fff8e8");
        ell(c, -0.03, -0.05, 0.03, 0.045);
        c.fillStyle = "#fff";
        c.fill();
        if (i % 3 === 0) {
          eyes(c, 0, 0, 0.04, 0.035, 0, "", t2 + i);
        }
        c.restore();
      }
    },
    jaws(c, lv, t2) {
      rr(c, -0.34, 0.16, 0.68, 0.2, 0.05);
      paint(c, "#6a7090");
      rr(c, -0.12, 0.02, 0.24, 0.16, 0.03);
      paint(c, "#8a92b8");
      for (const s2 of [
        -1,
        1
      ]) {
        c.save();
        c.translate(0, -0.08);
        c.rotate(s2 * (0.7 + Math.sin(t2 * 3) * 0.08));
        poly(c, [
          [
            -0.055,
            0.14
          ],
          [
            -0.055,
            -0.3
          ],
          [
            0,
            -0.42
          ],
          [
            0.055,
            -0.3
          ],
          [
            0.055,
            0.14
          ]
        ]);
        paint(c, "#e8f0ff");
        rr(c, -0.11, 0.1, 0.22, 0.06, 0.02);
        paint(c, "#ffc93a");
        c.restore();
      }
      if (Math.sin(t2 * 5) > 0.5) {
        star(c, 0.1, -0.08, 0.09, 4, 0.35);
        c.fillStyle = "#ffe14a";
        c.fill();
      }
    },
    sugar(c, lv) {
      const n = Math.min(10, 3 + Math.floor(lv / 2));
      for (let i = 0, row = 0, k = 0, w = 4; i < n; i++) {
        c.save();
        c.translate((k - (w - 1) / 2) * 0.21, 0.2 - row * 0.19);
        drawSugar(c, 0.85);
        c.restore();
        if (++k >= w) {
          k = 0;
          row++;
          w--;
        }
      }
    },
    shell(c, lv, t2) {
      c.beginPath();
      c.moveTo(0, 0.4);
      c.bezierCurveTo(-0.4, 0.2, -0.36, -0.1, -0.34, -0.3);
      c.quadraticCurveTo(-0.1, -0.28, 0, -0.4);
      c.quadraticCurveTo(0.1, -0.28, 0.34, -0.3);
      c.bezierCurveTo(0.36, -0.1, 0.4, 0.2, 0, 0.4);
      c.closePath();
      paint(c, grad(c, -0.4, 0.4, "#6ab4ff", "#3a5ad0"));
      c.save();
      c.clip();
      c.fillStyle = "rgba(255,255,255,0.35)";
      c.fillRect(-0.4, -0.5, 0.4, 1);
      c.restore();
      star(c, 0, -0.03, 0.17 + Math.sin(t2 * 4) * 0.01, 5, 0.5);
      paint(c, "#ffd23f", INK, 0.04);
    },
    acid(c, lv, t2) {
      rr(c, -0.32, -0.12, 0.64, 0.5, 0.14);
      paint(c, "#7a86a8");
      ell(c, 0, -0.12, 0.32, 0.1);
      paint(c, "#b4f03a");
      for (let i = 0; i < 3; i++) {
        const u = (t2 * 0.7 + i / 3) % 1;
        c.globalAlpha = 1 - u;
        ell(c, -0.16 + i * 0.16, -0.14 - u * 0.32, 0.05 + u * 0.03);
        paint(c, "#d8ff7a", INK, 0.025);
        c.globalAlpha = 1;
      }
      ell(c, 0, 0.14, 0.12, 0.12);
      paint(c, "#ffe14a", INK, 0.035);
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.045, 0.12, 0.028, 0.035);
        c.fillStyle = INK;
        c.fill();
      }
      rr(c, -0.045, 0.18, 0.09, 0.04, 0.01);
      c.fillStyle = INK;
      c.fill();
    },
    stable(c, lv, t2, look) {
      c.save();
      c.translate(-0.04, 0.12);
      c.scale(0.68, 0.68);
      drawAnt(c, "tank", {
        t: t2 * 0.3,
        look
      });
      c.restore();
      for (const x of [
        -0.42,
        0.42
      ]) {
        rr(c, x - 0.04, -0.12, 0.08, 0.5, 0.02);
        paint(c, "#c98a52");
      }
      rr(c, -0.46, 0.1, 0.92, 0.07, 0.02);
      paint(c, "#e0a868");
    }
  };
  function drawQueen(c, { look = {}, t: t2 = 0, mood = "", wave = 0 } = {}) {
    const [a, b] = SHELL[look.shell] || SHELL.classic, br = Math.sin(t2 * 2.4) * 0.02;
    c.fillStyle = "rgba(0,0,0,0.3)";
    ell(c, 0, 0.02, 0.62, 0.13);
    c.fill();
    c.beginPath();
    c.moveTo(-0.24, -0.72);
    c.quadraticCurveTo(-0.62, -0.4, -0.6, 0.02);
    c.quadraticCurveTo(0, 0.12, 0.6, 0.02);
    c.quadraticCurveTo(0.62, -0.4, 0.24, -0.72);
    c.closePath();
    flag(c, colsOf(CAPE, look.cape), [
      -0.62,
      -0.72,
      1.24,
      0.8
    ], dirOf(look.cape));
    c.beginPath();
    c.moveTo(-0.24, -0.72);
    c.quadraticCurveTo(-0.62, -0.4, -0.6, 0.02);
    c.quadraticCurveTo(0, 0.12, 0.6, 0.02);
    c.quadraticCurveTo(0.62, -0.4, 0.24, -0.72);
    c.closePath();
    paint(c, null);
    ell(c, 0, -0.26 - br, 0.38, 0.3);
    paint(c, grad(c, -0.55, 0.05, a, b));
    for (const y of [
      -0.3,
      -0.16
    ]) {
      curve(c, [
        -0.3,
        y,
        0,
        y + 0.09,
        0.3,
        y
      ]);
      paint(c, null, "rgba(255,255,255,0.3)", 0.05);
    }
    ell(c, 0, -0.58, 0.2, 0.15);
    paint(c, a);
    for (const s2 of [
      -1,
      1
    ]) {
      const up = s2 > 0 ? wave : 0;
      tube(c, [
        s2 * 0.16,
        -0.58,
        s2 * 0.42,
        -0.5 - up * 0.2,
        s2 * (0.46 + up * 0.06),
        -0.32 - up * (0.72 + Math.sin(t2 * 14) * 0.08)
      ], 0.075, b);
    }
    for (const s2 of [
      -1,
      1
    ]) tube(c, [
      s2 * 0.14,
      -1.18,
      s2 * 0.24,
      -1.5,
      s2 * 0.5,
      -1.46 + Math.sin(t2 * 4 + s2) * 0.04
    ], 0.05, b);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.51, -1.46 + Math.sin(t2 * 4 + s2) * 0.04, 0.07);
      paint(c, a);
    }
    ell(c, 0, -0.94, 0.38, 0.32);
    paint(c, grad(c, -1.26, -0.62, a, b));
    ell(c, -0.17, -1.1, 0.09, 0.045, -0.5);
    c.fillStyle = "rgba(255,255,255,0.5)";
    c.fill();
    eyes(c, 0, -0.97, 0.155, 0.115, -1.2, mood, t2);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.27, -0.81, 0.07, 0.04);
      c.fillStyle = "rgba(255,200,200,0.7)";
      c.fill();
      tube(c, [
        s2 * 0.07,
        -0.66,
        s2 * 0.16,
        -0.58,
        s2 * 0.05,
        -0.53
      ], 0.04, "#fff0c0");
    }
    c.beginPath();
    if (mood === "dizzy") c.arc(0, -0.7, 0.07, Math.PI * 1.15, Math.PI * 1.85);
    else c.arc(0, -0.8, 0.08, 0.3, Math.PI - 0.3);
    paint(c, null, INK, 0.04);
    c.save();
    c.translate(0, -1.2);
    if (look.hat && look.hat !== "hat_none") hat(c, look.hat.replace("hat_", ""), t2);
    else {
      c.scale(0.8, 0.8);
      hat(c, "crown");
    }
    c.restore();
  }
  function drawCoin(c) {
    c.save();
    c.scale(4.1, 4.1);
    c.translate(0, -0.02);
    drawSugar(c, 1);
    c.restore();
  }
  var DRAW = {
    ...Object.fromEntries(Object.keys(ROOM).map((k) => [
      k,
      (c, look) => ROOM[k](c, 9, 0.4, look)
    ])),
    ...Object.fromEntries([
      "termite",
      "runner",
      "beetle",
      "fly",
      "bomber",
      "boss"
    ].map((k) => [
      k,
      (c) => drawFoe(c, k, {
        t: 0.1
      })
    ]))
  };
  function drawHorn(c, t2 = 0) {
    const p = 1 + Math.sin(t2 * 6) * 0.03;
    c.scale(p, p);
    c.beginPath();
    c.moveTo(-0.44, 0.02);
    c.quadraticCurveTo(-0.1, 0.02, 0.2, -0.34);
    c.lineTo(0.42, 0.3);
    c.quadraticCurveTo(-0.05, 0.12, -0.44, 0.14);
    c.closePath();
    paint(c, grad(c, -0.3, 0.3, "#ffe88a", "#f0a02e"));
    ell(c, 0.31, -0.02, 0.1, 0.34, -0.33);
    paint(c, "#a85e1e");
    for (const [x, y] of [
      [
        0.5,
        -0.3
      ],
      [
        0.58,
        -0.04
      ],
      [
        0.54,
        0.22
      ]
    ]) {
      curve(c, [
        x,
        y,
        x + 0.08,
        y - 0.03,
        x + 0.14,
        y - 0.05
      ]);
      paint(c, null, INK, 0.05);
    }
  }
  var G = "#ffd23f";
  var W = "#ffffff";
  var FINDS = {
    sandwich: [
      [
        "p",
        [
          [
            -0.56,
            0.36
          ],
          [
            0,
            -0.5
          ],
          [
            0.56,
            0.36
          ]
        ],
        "#ffe0a8"
      ],
      [
        "l",
        [
          -0.48,
          0.24,
          0,
          0.34,
          0.48,
          0.24
        ],
        0.08,
        "#5cc84a"
      ],
      [
        "l",
        [
          -0.4,
          0.1,
          0,
          0.2,
          0.4,
          0.1
        ],
        0.08,
        "#e8384e"
      ],
      [
        "p",
        [
          [
            -0.3,
            -0.02
          ],
          [
            0,
            -0.5
          ],
          [
            0.3,
            -0.02
          ]
        ],
        "#fff0cc"
      ]
    ],
    strawberry: [
      [
        "e",
        0,
        0.1,
        0.38,
        0.42,
        "#f0304e"
      ],
      [
        "s",
        0,
        -0.32,
        0.28,
        5,
        0.45,
        "#5cc84a"
      ],
      [
        "d",
        -0.16,
        0.02,
        0.035,
        0.05,
        G
      ],
      [
        "d",
        0.16,
        0.02,
        0.035,
        0.05,
        G
      ],
      [
        "d",
        0,
        0.16,
        0.035,
        0.05,
        G
      ],
      [
        "d",
        -0.12,
        0.32,
        0.035,
        0.05,
        G
      ],
      [
        "d",
        0.14,
        0.32,
        0.035,
        0.05,
        G
      ]
    ],
    fork: [
      [
        "l",
        [
          0,
          0.58,
          0,
          0.2,
          0,
          -0.1
        ],
        0.1,
        "#d8e0f0"
      ],
      [
        "l",
        [
          -0.22,
          -0.54,
          -0.24,
          -0.1,
          0,
          -0.08
        ],
        0.07,
        "#d8e0f0"
      ],
      [
        "l",
        [
          0.22,
          -0.54,
          0.24,
          -0.1,
          0,
          -0.08
        ],
        0.07,
        "#d8e0f0"
      ],
      [
        "l",
        [
          0,
          -0.54,
          0,
          -0.3,
          0,
          -0.1
        ],
        0.07,
        "#d8e0f0"
      ]
    ],
    goldsugar: [
      [
        "p",
        [
          [
            -0.44,
            -0.16
          ],
          [
            0,
            -0.44
          ],
          [
            0.44,
            -0.16
          ],
          [
            0,
            0.1
          ]
        ],
        "#fff3a0"
      ],
      [
        "p",
        [
          [
            -0.44,
            -0.16
          ],
          [
            0,
            0.1
          ],
          [
            0,
            0.56
          ],
          [
            -0.44,
            0.3
          ]
        ],
        G
      ],
      [
        "p",
        [
          [
            0.44,
            -0.16
          ],
          [
            0,
            0.1
          ],
          [
            0,
            0.56
          ],
          [
            0.44,
            0.3
          ]
        ],
        "#e0981e"
      ],
      [
        "h",
        -0.24,
        0.1,
        0.08
      ]
    ],
    spoon: [
      [
        "l",
        [
          0.4,
          0.54,
          0.1,
          0.2,
          -0.1,
          -0.02
        ],
        0.1,
        "#d8e0f0"
      ],
      [
        "e",
        -0.24,
        -0.24,
        0.24,
        0.32,
        "#e8eefa",
        -0.75
      ],
      [
        "h",
        -0.32,
        -0.34,
        0.08
      ]
    ],
    cookie: [
      [
        "e",
        0,
        0,
        0.5,
        0.5,
        "#e0a052"
      ],
      [
        "d",
        -0.2,
        -0.16,
        0.09,
        0.09,
        "#6a3a22"
      ],
      [
        "d",
        0.16,
        -0.22,
        0.08,
        0.08,
        "#6a3a22"
      ],
      [
        "d",
        0.04,
        0.1,
        0.09,
        0.09,
        "#6a3a22"
      ],
      [
        "d",
        -0.24,
        0.2,
        0.07,
        0.07,
        "#6a3a22"
      ],
      [
        "d",
        0.28,
        0.16,
        0.08,
        0.08,
        "#6a3a22"
      ]
    ],
    sponge: [
      [
        "r",
        -0.5,
        -0.24,
        1,
        0.34,
        0.08,
        "#4aa83a"
      ],
      [
        "r",
        -0.5,
        0.02,
        1,
        0.4,
        0.08,
        "#ffe14a"
      ],
      [
        "d",
        -0.26,
        0.2,
        0.07,
        0.07,
        "#e0a81e"
      ],
      [
        "d",
        0.06,
        0.26,
        0.06,
        0.06,
        "#e0a81e"
      ],
      [
        "d",
        0.32,
        0.18,
        0.07,
        0.07,
        "#e0a81e"
      ],
      [
        "e",
        -0.3,
        -0.42,
        0.13,
        0.13,
        "#e8f8ff"
      ],
      [
        "e",
        0.02,
        -0.48,
        0.1,
        0.1,
        "#e8f8ff"
      ]
    ],
    teapot: [
      [
        "l",
        [
          0.34,
          0.1,
          0.56,
          0,
          0.56,
          -0.28
        ],
        0.13,
        "#5ab4e8"
      ],
      [
        "l",
        [
          -0.36,
          -0.14,
          -0.7,
          0.06,
          -0.36,
          0.3
        ],
        0.09,
        "#5ab4e8"
      ],
      [
        "e",
        0,
        0.12,
        0.42,
        0.36,
        "#7accf4"
      ],
      [
        "e",
        0,
        -0.24,
        0.26,
        0.1,
        "#5ab4e8"
      ],
      [
        "e",
        0,
        -0.38,
        0.08,
        0.08,
        G
      ],
      [
        "s",
        0,
        0.12,
        0.17,
        6,
        0.55,
        W
      ]
    ],
    shellfossil: [
      [
        "r",
        -0.5,
        -0.46,
        1,
        0.94,
        0.2,
        "#c8a888"
      ],
      [
        "e",
        0,
        0,
        0.34,
        0.34,
        "#a87e5a"
      ],
      [
        "e",
        0.06,
        0.04,
        0.22,
        0.22,
        "#c8a888"
      ],
      [
        "e",
        0.08,
        0.05,
        0.11,
        0.11,
        "#a87e5a"
      ]
    ],
    cactusfruit: [
      [
        "e",
        0,
        0.12,
        0.3,
        0.42,
        "#e8387a"
      ],
      [
        "s",
        0,
        -0.32,
        0.2,
        7,
        0.5,
        "#5cc84a"
      ],
      [
        "d",
        -0.12,
        0,
        0.035,
        0.035,
        W
      ],
      [
        "d",
        0.12,
        0.06,
        0.035,
        0.035,
        W
      ],
      [
        "d",
        -0.06,
        0.26,
        0.035,
        0.035,
        W
      ],
      [
        "d",
        0.13,
        0.3,
        0.035,
        0.035,
        W
      ]
    ],
    scarab: [
      [
        "l",
        [
          -0.3,
          -0.1,
          -0.52,
          -0.2,
          -0.5,
          -0.4
        ],
        0.05,
        INK
      ],
      [
        "l",
        [
          0.3,
          -0.1,
          0.52,
          -0.2,
          0.5,
          -0.4
        ],
        0.05,
        INK
      ],
      [
        "l",
        [
          -0.3,
          0.2,
          -0.54,
          0.3,
          -0.5,
          0.5
        ],
        0.05,
        INK
      ],
      [
        "l",
        [
          0.3,
          0.2,
          0.54,
          0.3,
          0.5,
          0.5
        ],
        0.05,
        INK
      ],
      [
        "e",
        0,
        0.12,
        0.36,
        0.42,
        "#2ec8b8"
      ],
      [
        "k",
        [
          0,
          -0.26,
          0,
          0.1,
          0,
          0.52
        ],
        0.05
      ],
      [
        "e",
        0,
        -0.34,
        0.24,
        0.17,
        G
      ],
      [
        "h",
        -0.17,
        0,
        0.07
      ]
    ],
    oasis: [
      [
        "e",
        0,
        0.36,
        0.56,
        0.18,
        "#4ac8f0"
      ],
      [
        "l",
        [
          0.06,
          0.32,
          0.16,
          0,
          0,
          -0.26
        ],
        0.09,
        "#a86a3a"
      ],
      [
        "e",
        -0.24,
        -0.24,
        0.26,
        0.1,
        "#5cc84a",
        -0.4
      ],
      [
        "e",
        0.24,
        -0.24,
        0.26,
        0.1,
        "#5cc84a",
        0.4
      ],
      [
        "e",
        0,
        -0.4,
        0.1,
        0.22,
        "#5cc84a"
      ],
      [
        "e",
        0,
        -0.2,
        0.08,
        0.08,
        "#8a5a36"
      ]
    ],
    orchidleaf: [
      [
        "e",
        0,
        0,
        0.28,
        0.54,
        "#3ab05a",
        0.4
      ],
      [
        "k",
        [
          0.18,
          -0.42,
          0,
          0,
          -0.18,
          0.44
        ],
        0.05
      ],
      [
        "k",
        [
          0.04,
          -0.1,
          0.18,
          -0.12,
          0.26,
          -0.06
        ],
        0.04
      ],
      [
        "k",
        [
          -0.04,
          0.1,
          -0.18,
          0.04,
          -0.24,
          -0.06
        ],
        0.04
      ],
      [
        "e",
        0.24,
        0.3,
        0.13,
        0.13,
        "#ff7ab0"
      ]
    ],
    feather: [
      [
        "e",
        0.04,
        -0.06,
        0.2,
        0.5,
        "#ff5a7a",
        0.4
      ],
      [
        "e",
        0.12,
        -0.24,
        0.12,
        0.26,
        G,
        0.4
      ],
      [
        "l",
        [
          0.2,
          -0.46,
          0,
          0,
          -0.28,
          0.58
        ],
        0.04,
        W
      ]
    ],
    mango: [
      [
        "e",
        0,
        0.08,
        0.36,
        0.44,
        "#ffae2a",
        0.4
      ],
      [
        "d",
        -0.12,
        0.2,
        0.16,
        0.2,
        "#ff7a3a"
      ],
      [
        "l",
        [
          0.16,
          -0.32,
          0.18,
          -0.42,
          0.14,
          -0.52
        ],
        0.06,
        "#8a5a36"
      ],
      [
        "e",
        0.32,
        -0.44,
        0.18,
        0.08,
        "#5cc84a",
        -0.3
      ],
      [
        "h",
        0.1,
        -0.1,
        0.09
      ]
    ],
    idol: [
      [
        "r",
        -0.34,
        -0.42,
        0.68,
        0.78,
        0.12,
        G
      ],
      [
        "r",
        -0.42,
        0.32,
        0.84,
        0.2,
        0.05,
        "#e0981e"
      ],
      [
        "r",
        -0.24,
        -0.22,
        0.17,
        0.15,
        0.03,
        "#2ec8b8"
      ],
      [
        "r",
        0.07,
        -0.22,
        0.17,
        0.15,
        0.03,
        "#2ec8b8"
      ],
      [
        "r",
        -0.2,
        0.08,
        0.4,
        0.13,
        0.03,
        INK
      ],
      [
        "p",
        [
          [
            -0.34,
            -0.42
          ],
          [
            0,
            -0.64
          ],
          [
            0.34,
            -0.42
          ]
        ],
        "#e8384e"
      ]
    ],
    obsidian: [
      [
        "p",
        [
          [
            -0.4,
            0.42
          ],
          [
            -0.5,
            -0.1
          ],
          [
            -0.1,
            -0.54
          ],
          [
            0.34,
            -0.36
          ],
          [
            0.5,
            0.2
          ],
          [
            0.2,
            0.46
          ]
        ],
        "#3a2a5a"
      ],
      [
        "p",
        [
          [
            -0.1,
            -0.54
          ],
          [
            0.02,
            0
          ],
          [
            -0.5,
            -0.1
          ]
        ],
        "#6a4a9a"
      ],
      [
        "p",
        [
          [
            0.02,
            0
          ],
          [
            0.34,
            -0.36
          ],
          [
            0.5,
            0.2
          ]
        ],
        "#54387e"
      ]
    ],
    ember: [
      [
        "p",
        [
          [
            -0.34,
            0.3
          ],
          [
            -0.4,
            -0.06
          ],
          [
            -0.18,
            -0.16
          ],
          [
            -0.1,
            -0.56
          ],
          [
            0.2,
            -0.2
          ],
          [
            0.4,
            -0.02
          ],
          [
            0.32,
            0.32
          ],
          [
            0,
            0.52
          ]
        ],
        "#ff6a2a"
      ],
      [
        "p",
        [
          [
            -0.16,
            0.26
          ],
          [
            -0.12,
            0.02
          ],
          [
            0.02,
            -0.18
          ],
          [
            0.18,
            0.08
          ],
          [
            0.14,
            0.3
          ],
          [
            0,
            0.4
          ]
        ],
        "#ffe14a"
      ]
    ],
    geode: [
      [
        "e",
        0,
        0.02,
        0.5,
        0.46,
        "#8a7a8a"
      ],
      [
        "e",
        0,
        0.02,
        0.36,
        0.32,
        "#5a2a8a"
      ],
      [
        "p",
        [
          [
            -0.2,
            0.2
          ],
          [
            -0.12,
            -0.12
          ],
          [
            -0.02,
            0.2
          ]
        ],
        "#d890ff"
      ],
      [
        "p",
        [
          [
            -0.04,
            0.22
          ],
          [
            0.06,
            -0.2
          ],
          [
            0.18,
            0.2
          ]
        ],
        "#f0c0ff"
      ]
    ],
    dragonegg: [
      [
        "e",
        0,
        0.04,
        0.4,
        0.5,
        "#e8384e"
      ],
      [
        "p",
        [
          [
            -0.4,
            0
          ],
          [
            -0.24,
            -0.14
          ],
          [
            -0.1,
            0.02
          ],
          [
            0.06,
            -0.14
          ],
          [
            0.22,
            0.02
          ],
          [
            0.4,
            -0.1
          ],
          [
            0.4,
            0.1
          ],
          [
            0.22,
            0.2
          ],
          [
            0.06,
            0.04
          ],
          [
            -0.1,
            0.2
          ],
          [
            -0.24,
            0.04
          ],
          [
            -0.38,
            0.16
          ]
        ],
        G
      ],
      [
        "h",
        -0.16,
        -0.24,
        0.08
      ]
    ]
  };
  var drawFind = (c, id) => parts(c, FINDS[id] || FINDS.cookie);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/render/view.js
  function createView(canvas, layout2, onSize = () => {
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
      layout2(size, v.zoom);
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/render/loot.js
  var PURSE = {
    x: 32,
    y: 80
  };
  function createLoot(v, drawCoin2) {
    const { c, size } = v;
    let list = [], glow = 0;
    return {
      clear() {
        list = [];
        glow = 0;
      },
      add(x, y, n) {
        if (!size.w) return;
        const p = v.toScreen(x, y);
        for (let i = 0; i < n && list.length < 90; i++) {
          const a = Math.random() * T, r = 14 + Math.random() * 34;
          list.push({
            x: p.x,
            y: p.y,
            mx: p.x + Math.cos(a) * r,
            my: p.y + Math.sin(a) * r - 10,
            t: -i * 0.025,
            spin: Math.random() * 6
          });
        }
      },
      draw(time) {
        const z = clamp(size.s * 0.3, 11, 20);
        for (const q of list) {
          q.t += v.dt * 1.7;
          const u = clamp(q.t, 0, 1);
          if (q.t < 0) continue;
          const k = Math.min(1, u * 3.4), e = Math.max(0, (u - 0.28) / 0.72) ** 2, x0 = q.x + (q.mx - q.x) * k, y0 = q.y + (q.my - q.y) * k;
          c.save();
          c.translate(x0 + (PURSE.x - x0) * e, y0 + (PURSE.y - y0) * e);
          c.scale(z * (1 - e * 0.25), z * (1 - e * 0.25));
          c.rotate(Math.sin(time * 8 + q.spin) * 0.3);
          drawCoin2(c);
          c.restore();
        }
        list = list.filter((q) => q.t < 1);
      },
      // a gift with a bow; the ring shows how long it stays
      gift(g, life, time, k = 1) {
        if (!g) return;
        v.at(g.x, g.y, () => {
          const pop = Math.min(1, g.t * 5), u = clamp(1 - g.t / life, 0, 1), b = Math.abs(Math.sin(time * 4)) * 0.1;
          c.scale(pop, pop);
          c.save();
          c.rotate(time * 0.7);
          c.globalAlpha = 0.5;
          star(c, 0, 0, 0.85, 10, 0.55);
          c.fillStyle = "#fff3a0";
          c.fill();
          c.restore();
          c.beginPath();
          c.arc(0, 0, 0.66, -Math.PI / 2, -Math.PI / 2 + T * u);
          paint(c, null, INK, 0.17);
          c.beginPath();
          c.arc(0, 0, 0.66, -Math.PI / 2, -Math.PI / 2 + T * u);
          paint(c, null, "#ffd23f", 0.09);
          c.translate(0, -b);
          drawGift(c, time);
        }, k);
      },
      // golden rays from the edges while everything is twice as fast
      fever(run, time) {
        glow += ((run && run.feverT > 0 ? Math.min(1, run.feverT) : 0) - glow) * Math.min(1, v.dt * 6);
        if (glow < 0.02) return;
        const w = size.w, h = size.h, b = Math.min(w, h) * 0.16;
        c.save();
        c.globalAlpha = glow * 0.75;
        for (const [x0, y0, x1, y1] of [
          [
            0,
            0,
            b,
            0
          ],
          [
            w,
            0,
            w - b,
            0
          ],
          [
            0,
            h,
            0,
            h - b
          ],
          [
            0,
            0,
            0,
            b
          ]
        ]) {
          const g = c.createLinearGradient(x0, y0, x1, y1);
          g.addColorStop(0, "rgba(255,205,60,0.75)");
          g.addColorStop(1, "rgba(255,205,60,0)");
          c.fillStyle = g;
          c.fillRect(0, 0, w, h);
        }
        c.globalAlpha = glow;
        for (let i = 0; i < 16; i++) {
          const u = (time * 0.5 + i / 16) % 1, x = i * 0.618 % 1 * w;
          c.save();
          c.translate(x, h * (1.05 - u * 1.1));
          c.rotate(time * 2 + i);
          star(c, 0, 0, (5 + i % 4 * 2) * (1 - u * 0.5));
          c.fillStyle = i % 2 ? "#fff3a0" : "#ffd23f";
          c.fill();
          c.restore();
        }
        c.restore();
      }
    };
  }
  function drawGift(c, t2 = 0) {
    rr(c, -0.36, -0.18, 0.72, 0.56, 0.07);
    paint(c, "#ff4f86", INK, 0.06);
    rr(c, -0.42, -0.3, 0.84, 0.2, 0.06);
    paint(c, "#ff7aa8", INK, 0.06);
    rr(c, -0.08, -0.3, 0.16, 0.68, 0.02);
    paint(c, "#ffe14a", INK, 0.045);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.15, -0.4 + Math.sin(t2 * 6) * 0.015, 0.15, 0.09, s2 * 0.5);
      paint(c, "#ffe14a", INK, 0.05);
    }
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/render/ground.js
  var rnd = (i, k = 1) => {
    const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  function createGround(v, canvas) {
    let g = null, key = "";
    const { c, size } = v;
    return {
      clear() {
        g = null;
      },
      // paint(q, w, h) in pixels of the stage; field(q, fn) paints in units of the world
      draw(id, paint2) {
        if (!g || key !== id) {
          g = canvas.ownerDocument.createElement("canvas");
          g.width = Math.max(1, canvas.width);
          g.height = Math.max(1, canvas.height);
          const q = g.getContext("2d");
          q.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
          paint2(q, size.w, size.h);
          key = id;
        }
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.drawImage(g, 0, 0);
        c.restore();
      },
      field(q, fn) {
        q.save();
        if (size.turned) q.transform(0, -size.s, size.s, 0, size.cx, size.cy);
        else q.transform(size.s, 0, 0, size.s, size.cx, size.cy);
        fn(q);
        q.restore();
      }
    };
  }
  function lifeBar(c, u, y = -0.7, w = 0.7) {
    if (u >= 0.995) return;
    c.fillStyle = "rgba(30,20,40,0.75)";
    c.beginPath();
    c.roundRect(-w / 2 - 0.03, y - 0.03, w + 0.06, 0.15, 0.06);
    c.fill();
    c.fillStyle = u > 0.5 ? "#7be05a" : u > 0.25 ? "#ffd23f" : "#ff5a5f";
    c.beginPath();
    c.roundRect(-w / 2, y, Math.max(0.05, w * u), 0.09, 0.04);
    c.fill();
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/render/renderer.js
  var DEEP = 1.42;
  function layout(z, zoom) {
    const p = pads(z), W3 = z.w - p.l - p.r, H = z.h - p.t - p.b, wide = z.w > z.h;
    z.turned = false;
    z.s = Math.min(W3 / 10.3, H * 0.125) * zoom;
    z.cx = p.l + W3 / 2 - 5 * z.s;
    z.cy = p.t + 2.15 * z.s;
    z.soil = z.cy + DEEP * z.s;
    const top = z.soil + 10, hh = z.h - p.b - top, aw = Math.min(W3 - 6, wide ? 860 : 980), x0 = p.l + (W3 - aw) / 2, g = 8;
    z.rooms = {};
    if (wide) {
      const qw = Math.min(aw * 0.24, 190), rw = (aw - qw - g * 3) / 3, rh = (hh - g) / 2;
      z.queen = {
        x: x0,
        y: top,
        w: qw,
        h: hh
      };
      IDS.forEach((k, i) => {
        z.rooms[k] = {
          x: x0 + qw + g + i % 3 * (rw + g),
          y: top + Math.floor(i / 3) * (rh + g),
          w: rw,
          h: rh
        };
      });
    } else {
      const rw = (aw - g * 2) / 3, rh = Math.min(aw * 0.41, (hh - g * 2) * 0.35), qh = Math.min(aw * 0.44, hh - rh * 2 - g * 2);
      IDS.forEach((k, i) => {
        z.rooms[k] = {
          x: x0 + i % 3 * (rw + g),
          y: top + Math.floor(i / 3) * (rh + g),
          w: rw,
          h: rh
        };
      });
      z.queen = {
        x: x0 + aw * 0.14,
        y: top + 2 * (rh + g),
        w: aw * 0.72,
        h: qh
      };
    }
  }
  function createRenderer(canvas) {
    const v = createView(canvas, layout, () => ground?.clear()), { c, size, at } = v, ground = createGround(v, canvas), loot = createLoot(v, drawCoin);
    let ouch = 0, cheer = 0, pop = {}, trail = [];
    const hole = (q, r, col) => {
      const k = Math.min(r.w, r.h) * 0.34;
      rr(q, r.x, r.y, r.w, r.h, k);
      q.fillStyle = "rgba(0,0,0,0.28)";
      q.fill();
      rr(q, r.x + 3, r.y + 3, r.w - 6, r.h - 6, k);
      q.fillStyle = col;
      q.fill();
    };
    function paintGround(q, w, h, id, bare) {
      const P = WORLD[id], s2 = size.s, gy = size.cy - 0.12 * s2, sky = q.createLinearGradient(0, 0, 0, gy);
      sky.addColorStop(0, P.sky[0]);
      sky.addColorStop(1, P.sky[1]);
      q.fillStyle = sky;
      q.fillRect(0, 0, w, gy + 2);
      q.fillStyle = P.far;
      for (let i = 0; i < 9; i++) {
        ell(q, w * (i / 8), gy + s2 * 0.3, s2 * (1 + rnd(i, 3)), s2 * (0.7 + rnd(i, 4) * 0.9));
        q.fill();
      }
      q.save();
      q.lineJoin = "round";
      q.globalAlpha = 0.85;
      if (id === "picnic") {
        q.save();
        q.beginPath();
        q.moveTo(w * 0.2, gy + 4);
        q.lineTo(w * 0.32, gy - s2 * 1.1);
        q.lineTo(w * 0.86, gy - s2 * 1.1);
        q.lineTo(w * 0.98, gy + 4);
        q.closePath();
        q.fillStyle = "#fff";
        q.fill();
        q.clip();
        q.fillStyle = P.prop;
        for (let i = 0; i < 24; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) q.fillRect(w * 0.18 + i * s2 * 0.42, gy - s2 * 1.1 + j * s2 * 0.32, s2 * 0.42, s2 * 0.32);
        q.restore();
      } else if (id === "kitchen") {
        for (const [x, k] of [
          [
            0.3,
            1.5
          ],
          [
            0.56,
            2.1
          ],
          [
            0.76,
            1.3
          ]
        ]) {
          rr(q, w * x, gy - s2 * k, s2 * 1.3, s2 * k + 5, s2 * 0.16);
          q.fillStyle = P.prop;
          q.fill();
          q.fillStyle = "rgba(255,255,255,0.45)";
          q.fillRect(w * x + s2 * 0.16, gy - s2 * k + s2 * 0.2, s2 * 0.17, s2 * k * 0.65);
        }
      } else if (id === "desert") {
        for (const [x, k] of [
          [
            0.26,
            1.6
          ],
          [
            0.62,
            2
          ]
        ]) {
          q.strokeStyle = P.prop;
          q.lineCap = "round";
          q.lineWidth = s2 * 0.42;
          q.beginPath();
          q.moveTo(w * x, gy);
          q.lineTo(w * x, gy - s2 * k);
          q.stroke();
          q.lineWidth = s2 * 0.26;
          q.beginPath();
          q.moveTo(w * x, gy - s2 * 0.6);
          q.quadraticCurveTo(w * x + s2 * 0.6, gy - s2 * 0.6, w * x + s2 * 0.6, gy - s2 * 1.2);
          q.stroke();
        }
      } else if (id === "jungle") {
        for (let i = 0; i < 9; i++) {
          const x = w * (0.12 + i * 0.1);
          q.fillStyle = i % 3 ? "#1e8a5a" : P.prop;
          ell(q, x, gy - s2 * (0.6 + rnd(i, 8)), s2 * 0.24, s2 * 0.8, (rnd(i, 9) - 0.5) * 1.4);
          q.fill();
        }
      } else {
        q.fillStyle = "#4a2240";
        q.beginPath();
        q.moveTo(w * 0.24, gy + 4);
        q.lineTo(w * 0.46, gy - s2 * 2);
        q.lineTo(w * 0.56, gy - s2 * 2);
        q.lineTo(w * 0.8, gy + 4);
        q.closePath();
        q.fill();
        q.fillStyle = P.prop;
        q.beginPath();
        q.moveTo(w * 0.455, gy - s2 * 1.98);
        q.lineTo(w * 0.565, gy - s2 * 1.98);
        q.lineTo(w * 0.53, gy - s2);
        q.lineTo(w * 0.5, gy - s2 * 1.5);
        q.lineTo(w * 0.47, gy - s2 * 0.8);
        q.closePath();
        q.fill();
      }
      q.restore();
      q.fillStyle = P.grass;
      q.fillRect(0, gy, w, size.soil - gy);
      for (let i = 0; i < w / 9; i++) {
        q.strokeStyle = P.edge;
        q.lineWidth = 2.4;
        q.lineCap = "round";
        const x = i * 9 + rnd(i, 1) * 7;
        q.beginPath();
        q.moveTo(x, gy + 3);
        q.lineTo(x + (rnd(i, 2) - 0.5) * 9, gy - 5 - rnd(i, 5) * 8);
        q.stroke();
      }
      for (let i = 0; i < 40; i++) {
        q.fillStyle = "rgba(0,0,0,0.08)";
        ell(q, rnd(i, 6) * w, gy + 6 + rnd(i, 7) * (size.soil - gy - 12), 9, 3);
        q.fill();
      }
      const e = q.createLinearGradient(0, size.soil, 0, h);
      P.soil.forEach((k, i) => e.addColorStop(i / 2, k));
      q.fillStyle = e;
      q.beginPath();
      q.moveTo(0, h);
      q.lineTo(0, size.soil);
      for (let x = 0; x <= w + 20; x += 20) q.lineTo(x, size.soil + (rnd(x, 3) - 0.5) * 5);
      q.lineTo(w, h);
      q.closePath();
      q.fill();
      q.fillStyle = P.edge;
      q.fillRect(0, size.soil - 5, w, 7);
      for (let i = 0; i < 70; i++) {
        q.fillStyle = i % 3 ? "rgba(0,0,0,0.16)" : "rgba(255,230,190,0.2)";
        ell(q, rnd(i, 11) * w, size.soil + 12 + rnd(i, 12) * (h - size.soil), 2 + rnd(i, 13) * 7, 2 + rnd(i, 14) * 4);
        q.fill();
      }
      if (bare) return;
      q.strokeStyle = P.room;
      q.lineCap = "round";
      q.lineWidth = Math.min(26, s2 * 0.55);
      const mid = (r) => [
        r.x + r.w / 2,
        r.y + r.h / 2
      ], [qx, qy] = mid(size.queen);
      for (const k of IDS) {
        const [x, y] = mid(size.rooms[k]);
        q.beginPath();
        q.moveTo(qx, qy);
        q.quadraticCurveTo((qx + x) / 2, y, x, y);
        q.stroke();
      }
      const [nx, ny] = mid(size.rooms.nursery), hx = v.toScreen(FIELD.hill, 0).x;
      q.beginPath();
      q.moveTo(hx, size.soil - 8);
      q.quadraticCurveTo(hx, (size.soil + ny) / 2, nx, ny);
      q.stroke();
      for (const k of IDS) hole(q, size.rooms[k], P.room);
      hole(q, size.queen, P.room);
    }
    const label = (str, x, y, px, col = "#fff", align = "center") => {
      if (v.noText) return;
      c.font = `${px}px 'Lilita One', sans-serif`;
      c.textAlign = align;
      c.lineJoin = "round";
      c.lineWidth = px * 0.24;
      c.strokeStyle = INK;
      c.strokeText(str, x, y);
      c.fillStyle = col;
      c.fillText(str, x, y);
    };
    function chamber(run, k, o) {
      const r = size.rooms[k], t2 = o.time, open = run.open(k), lv = run.rooms[k], price = run.price(k), can = open && run.gold >= price && run.phase !== "over", p = pop[k] = Math.max(0, (pop[k] || 0) - v.dt * 4), px = Math.min(r.h * 0.17, r.w * 0.17, 24), k0 = Math.min(r.w, r.h) * 0.34;
      c.save();
      if (can || p) {
        rr(c, r.x + 3, r.y + 3, r.w - 6, r.h - 6, k0);
        c.fillStyle = `rgba(255,214,110,${0.13 + (can ? 0.06 + Math.sin(t2 * 5) * 0.04 : 0) + p * 0.4})`;
        c.fill();
        paint(c, null, can ? "#ffd23f" : "#fff", 3 + p * 3);
      }
      if (o.cursor?.on && o.focus === k) {
        rr(c, r.x, r.y, r.w, r.h, k0);
        c.setLineDash([
          9,
          6
        ]);
        c.lineDashOffset = -t2 * 20;
        paint(c, null, "#fff", 4);
        c.setLineDash([]);
      }
      const z = Math.min(r.w * 0.78, r.h * 0.6);
      if (!open) {
        c.globalAlpha = 0.5;
      }
      c.save();
      c.translate(r.x + r.w * 0.47, r.y + r.h * 0.45);
      c.scale(z * (1 + p * 0.16), z * (1 - p * 0.1));
      if (!open) c.filter = "none";
      ROOM[k](c, lv || 1, t2, v.look);
      c.restore();
      c.globalAlpha = 1;
      if (!open) {
        rr(c, r.x + 3, r.y + 3, r.w - 6, r.h - 6, k0);
        c.fillStyle = "rgba(20,12,26,0.62)";
        c.fill();
        label(t("room.from", {
          n: {
            acid: 2,
            stable: 4
          }[k]
        }), r.x + r.w / 2, r.y + r.h * 0.56, px, "#e8dcff");
        c.restore();
        return;
      }
      label(t("new." + k), r.x + r.w / 2, r.y + px * 1.02, px * 0.8, "#fff0d0");
      label(lv, r.x + r.w - 6 - px * 0.95, r.y + r.h * 0.48, px * 1.3, "#ffe14a");
      for (let i = 0; i < UP.star; i++) {
        const x = r.x + r.w / 2 + (i - 2) * px * 0.62, y2 = r.y + r.h - px * 1.82;
        if (i === 4) star(c, x, y2, px * 0.34, 5, 0.5);
        else ell(c, x, y2, px * 0.19);
        paint(c, i < lv % UP.star ? "#ffd23f" : "rgba(255,255,255,0.22)", INK, 2);
      }
      if (v.noText) {
        c.restore();
        return;
      }
      const w = Math.min(r.w * 0.78, px * 5), y = r.y + r.h - px * 0.5;
      rr(c, r.x + r.w / 2 - w / 2, y - px * 0.72, w, px * 1.36, px * 0.6);
      paint(c, can ? "#5cc84a" : "#5a4a5e", INK, 3);
      c.save();
      c.translate(r.x + r.w / 2 - w / 2 + px * 0.75, y);
      c.scale(px * 0.62, px * 0.62);
      drawCoin(c);
      c.restore();
      label(lv ? short(price) : short(price), r.x + r.w / 2 + px * 0.42, y + px * 0.34, px * 0.95, can ? "#fff" : "#c8b8cc");
      c.restore();
    }
    function queen(run, o, mood) {
      const r = size.queen, z = Math.min(r.w * 0.5, r.h * 0.52);
      c.save();
      c.translate(r.x + r.w / 2, r.y + r.h * 0.94);
      c.scale(z, z);
      drawQueen(c, {
        look: v.look,
        t: o.time,
        mood,
        wave: mood === "happy" ? 1 : 0
      });
      c.restore();
    }
    function hill(id) {
      const P = WORLD[id];
      at(0, 0, () => {
        c.beginPath();
        c.moveTo(-1.6, 1.4);
        c.quadraticCurveTo(-0.4, 1, -0.2, -0.75);
        c.quadraticCurveTo(0.2, -0.95, 0.5, -0.6);
        c.quadraticCurveTo(0.75, 0.9, 1.35, 1.4);
        c.closePath();
        paint(c, P.soil[0], INK, 0.07);
        ell(c, 0.42, 0.62, 0.3, 0.42);
        paint(c, INK);
        poly(c, [
          [
            0.1,
            -0.8
          ],
          [
            0.1,
            -1.6
          ],
          [
            0.72,
            -1.4
          ],
          [
            0.1,
            -1.18
          ]
        ]);
        paint(c, "#e8384e", INK, 0.06);
      });
    }
    function world(run, o) {
      const id = WORLDS[worldOf(run.level, WORLDS.length)], P = WORLD[id], t2 = o.time;
      v.shake(o.shake);
      ground.draw(id, (q, w, h) => paintGround(q, w, h, id));
      ouch = Math.max(0, ouch - v.dt * 1.4);
      cheer = Math.max(0, cheer - v.dt);
      hill(id);
      if (run.nest) {
        const u = clamp(run.nest.hp / run.nest.max, 0, 1);
        at(FIELD.nest + 0.1, 0.75, () => {
          drawNest(c, P.nest, 1 - u, t2, run.nest.lit);
          lifeBar(c, Math.min(0.99, u), -2.25 + (1 - u) * 0.6, 1.3);
        });
      }
      for (const l of run.loot) {
        const old = l.t > 3.6 && Math.sin(t2 * 18) > 0;
        if (old) continue;
        at(l.x, l.y + 0.12, () => {
          const j = Math.max(0, 1 - l.t * 4), b = Math.abs(Math.sin(t2 * 4 + l.x * 3)) * 0.06;
          star(c, 0, -b, 0.3, 8, 0.6, t2);
          c.fillStyle = "rgba(255,244,160,0.55)";
          c.fill();
          c.translate(0, -j * 0.5 - b);
          drawSugar(c, 1.1);
        });
      }
      const list = [
        ...run.ants.map((a) => ({
          y: a.y,
          a
        })),
        ...run.foes.map((f) => ({
          y: f.y + (f.kind === "boss" ? 0.3 : 0),
          f
        }))
      ].sort((a, b) => a.y - b.y);
      for (const q of list) {
        if (q.a) {
          const a = q.a;
          at(a.x, a.y, () => {
            c.scale(a.face * (1 + a.pop * 0.2) * 1.05, (1 + a.pop * 0.2) * 1.05);
            drawAnt(c, a.kind, {
              t: a.t,
              look: v.look,
              fight: a.fight,
              lit: a.lit,
              big: a.big
            });
          });
          if (a.hp < a.max * 0.98) at(a.x, a.y, () => lifeBar(c, a.hp / a.max, -0.42 - (a.kind === "tank" ? 0.25 : 0), 0.4));
        } else {
          const f = q.f;
          at(f.x, f.y, () => {
            if (f.air) {
              c.fillStyle = "rgba(0,0,0,0.18)";
              ell(c, 0, 0.25, 0.24, 0.06);
              c.fill();
              c.translate(0, -1.1 + Math.sin(f.t * 5) * 0.12);
            }
            c.save();
            c.scale(-f.face * 1.05, 1.05);
            drawFoe(c, f.kind, {
              t: f.t,
              lit: f.lit,
              fight: f.fight
            });
            c.restore();
            lifeBar(c, f.hp / f.max, f.kind === "boss" ? -1.45 : f.kind === "beetle" ? -0.5 : -0.42, f.kind === "boss" ? 1.2 : 0.42);
          });
        }
      }
      for (const s2 of run.spits) at(s2.x + (s2.x1 - s2.x) * s2.t, s2.y + (s2.y1 - s2.y) * s2.t, () => {
        ell(c, 0, -Math.sin(s2.t * Math.PI) * 0.6 - (s2.air ? s2.t * 1.1 : 0), 0.09);
        paint(c, "#c8f04a", INK, 0.035);
      });
      trail = trail.filter((p) => (p.t += v.dt) < 0.4);
      const col = TRAILS[v.look.trail] || TRAILS.sugar;
      trail.forEach((p, i) => at(p.x, p.y, () => {
        c.globalAlpha = 1 - p.t / 0.4;
        star(c, 0, 0, 0.2 * (1 - p.t), 5, 0.5, i);
        c.fillStyle = col[i % col.length];
        c.fill();
        c.globalAlpha = 1;
      }));
      for (const k of IDS) chamber(run, k, o);
      const near = run.foes.some((f) => f.x < 2.2);
      queen(run, o, run.phase === "over" || ouch > 0 ? "dizzy" : run.phase === "clear" || cheer > 0 ? "happy" : near ? "scared" : "");
      if (o.cursor?.on && o.focus === "field") {
        const a = v.toScreen(0.2, -0.4), b = v.toScreen(9.8, 1.2);
        rr(c, a.x, a.y, b.x - a.x, b.y - a.y, 12);
        c.setLineDash([
          9,
          6
        ]);
        paint(c, null, "#fff", 4);
        c.setLineDash([]);
      }
      loot.gift(run.gift, RUN.build.gift.life, t2);
    }
    function title(time) {
      if (!size.w) return;
      v.begin(time);
      ground.draw("title", (q, w, h) => paintGround(q, w, h, "picnic", true));
      hill("picnic");
      at(FIELD.nest + 0.1, 0.75, () => drawNest(c, WORLD.picnic.nest, 0.1, time));
      for (let i = 0; i < 7; i++) {
        const u = (time * 0.05 + i / 7) % 1;
        at(0.6 + u * 4.4, i % 3 * 0.4, () => drawAnt(c, i % 4 === 2 ? "spit" : i === 5 ? "tank" : "ant", {
          t: time + i,
          look: v.look
        }));
        at(8.8 - u * 3.6, (i + 1) % 3 * 0.4, () => drawFoe(c, [
          "termite",
          "runner",
          "termite",
          "beetle",
          "termite",
          "bomber",
          "runner"
        ][i], {
          t: time + i
        }));
      }
      const wide = size.w > size.h, z = wide ? size.h * 0.33 : Math.min(size.w * 0.36, size.h * 0.17);
      c.save();
      c.translate(wide ? size.w * 0.27 : size.w / 2, wide ? size.h * 0.92 : size.soil + z * 1.75);
      c.fillStyle = "#2c1a26";
      ell(c, 0, -z * 0.75, z * 1.12, z);
      c.fill();
      c.scale(z, z);
      drawQueen(c, {
        look: v.look,
        t: time,
        mood: "happy",
        wave: time % 4 < 1.5 ? 1 : 0
      });
      c.restore();
      for (const [i, k] of [
        "nursery",
        "sugar",
        "jaws",
        "shell"
      ].entries()) {
        const x = wide ? size.w * (0.07 + (i > 1 ? 0.38 : 0)) : size.w * (i % 2 ? 0.86 : 0.14), y = wide ? size.h * (i % 2 ? 0.86 : 0.62) : size.soil + z * (i > 1 ? 1.55 : 0.6);
        ell(c, x, y, z * 0.36, z * 0.32);
        c.fillStyle = "#2c1a26";
        c.fill();
        c.save();
        c.translate(x, y);
        c.scale(z * 0.42, z * 0.42);
        ROOM[k](c, 8, time, v.look);
        c.restore();
      }
      v.end(0);
    }
    return v.api({
      render(run, o) {
        if (!size.w) return;
        v.begin(o.time);
        world(run, o);
        v.particles(o.particles);
        loot.fever(run, o.time);
        loot.draw(o.time);
        v.end(o.flash);
      },
      title,
      bump() {
        ouch = 1;
      },
      clear() {
        loot.clear();
        trail = [];
        pop = {};
        ouch = cheer = 0;
      },
      loot: loot.add,
      cheer() {
        cheer = 1.2;
      },
      raise(k) {
        pop[k] = 1;
      },
      swipe(x, y) {
        trail.push({
          x,
          y,
          t: 0
        });
      },
      // where a chamber is, in units of the world (for particles and the hand)
      roomAt(k) {
        const r = size.rooms?.[k] || {
          x: 0,
          y: 0,
          w: 0,
          h: 0
        };
        return v.toWorld(r.x + r.w / 2, r.y + r.h / 2);
      },
      roomOf(x, y) {
        return IDS.find((k) => {
          const r = size.rooms?.[k];
          return r && x >= r.x - 4 && x <= r.x + r.w + 4 && y >= r.y - 4 && y <= r.y + r.h + 4;
        });
      },
      inField: (y) => y < (size.soil || 0) + 4,
      icon: (kind) => v.icon((g) => DRAW[kind](g, v.look), ROOM[kind] ? 1.1 : kind === "boss" ? 2.7 : kind === "beetle" || kind === "bomber" ? 1.2 : 1.05, ROOM[kind] ? 0.5 : kind === "boss" ? 0.66 : 0.56),
      portrait(cv, look, time = 0, mood = "") {
        const big = cv.classList.contains("mirror");
        v.onCanvas(cv, (g) => {
          if (big) {
            const tr = TRAILS[look.trail] || TRAILS.sugar;
            for (let i = 0; i < 9; i++) {
              const u = (time * 0.6 + i / 9) % 1;
              star(g, -1 + u * 2, -0.2 - Math.sin(u * Math.PI) * 1.35, 0.08, 5, 0.5);
              g.globalAlpha = Math.sin(u * Math.PI);
              g.fillStyle = tr[i % tr.length];
              g.fill();
            }
            g.globalAlpha = 1;
          }
          drawQueen(g, {
            look,
            t: time,
            mood: mood === "sad" ? "dizzy" : mood || "happy"
          });
        }, big ? 2.2 : 1.95, 0.88);
      },
      albumIcon: (cv, id, known) => v.album(cv, (g) => drawFind(g, id), known)
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/render/particles.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/audio/band.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/audio/song.js
  function createSong(a, { tunes, roots, chords, worlds, wave = "square", arp = "triangle", beat = [
    0,
    4,
    8,
    12
  ], clap = [
    4,
    12
  ], swing = [
    0,
    6,
    8,
    14
  ], menu = 0, soft = 0.7 }) {
    const TU = tunes.map(byStep), W3 = (s2) => worlds[s2.world % worlds.length];
    return createBand(a, {
      bpm: (s2) => s2.scene === "play" ? W3(s2).bpm + (s2.boss ? 12 : 0) + (s2.heat ? 14 : 0) : 92,
      filter: (s2) => s2.scene === "play" ? s2.heat ? 9e3 : 5200 : s2.scene === "over" ? 800 : 2800,
      play(st, t2, len, s2) {
        const o = a.nodes.musicFilter, bar2 = st >> 4, i = st & 15, w = W3(s2), play2 = s2.scene === "play", k = play2 ? w.key : 0, ch = chords[bar2].map((m) => m + k), n = TU[play2 ? w.tune : menu].get(st);
        if (s2.scene === "over") {
          if (i === 0 && bar2 % 2 === 0) pad2(a, o, t2, ch.map((m) => m - 12), len * 30, 0.9);
          return;
        }
        if (i === 0) pad2(a, o, t2, ch.slice(0, 3), len * 15, play2 ? 0.32 : 0.5);
        if (i % 2 === 0) pluck(a, o, t2, ch[[
          0,
          2,
          1,
          2,
          0,
          2,
          1,
          3
        ][i / 2] % ch.length] + (s2.heat ? 12 : 0), play2 ? 0.5 : 0.42, arp, 0.2);
        if (swing.includes(i)) bass(a, o, t2, roots[bar2] + k - 12 + (i === swing.at(-1) ? 7 : 0), len * 2.4, play2 ? 0.95 : 0.5, 0.14);
        if (n) {
          if (play2) lead(a, o, a.nodes.delaySend, t2, n[0] + k, len * n[1] * 0.92, soft, wave);
          else pluck(a, o, t2, n[0], 0.6, "sine", 0.55);
        }
        if (!play2) return;
        if (beat.includes(i)) kick(a, o, t2, 0.62);
        if (clap.includes(i)) snare(a, o, t2, 0.17);
        if (i % 2 === 0 || s2.heat) hat2(a, o, t2, i % 4 === 2 ? 0.15 : 0.07, false);
        if (s2.boss) {
          if (i % 4 === 0 || i === 14) tone(a, o, t2, {
            type: "sine",
            from: 98,
            to: 50,
            dur: 0.24,
            vol: 0.3
          });
          if (i === 0) tone(a, o, t2, {
            type: "sawtooth",
            from: 55 * 2 ** (k / 12),
            to: 52 * 2 ** (k / 12),
            dur: len * 14,
            vol: 0.07
          });
        }
      }
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/audio/music.js
  var createMusic = (a) => createSong(a, {
    tunes: [
      [
        [
          0,
          69,
          2
        ],
        [
          3,
          69,
          1
        ],
        [
          4,
          72,
          2
        ],
        [
          6,
          69,
          2
        ],
        [
          8,
          67,
          2
        ],
        [
          10,
          64,
          2
        ],
        [
          12,
          67,
          4
        ],
        [
          16,
          69,
          2
        ],
        [
          19,
          69,
          1
        ],
        [
          20,
          72,
          2
        ],
        [
          22,
          74,
          2
        ],
        [
          24,
          76,
          6
        ],
        [
          32,
          77,
          2
        ],
        [
          35,
          76,
          1
        ],
        [
          36,
          74,
          2
        ],
        [
          38,
          72,
          2
        ],
        [
          40,
          76,
          2
        ],
        [
          42,
          72,
          2
        ],
        [
          44,
          69,
          4
        ],
        [
          48,
          71,
          2
        ],
        [
          50,
          72,
          2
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
          69,
          6
        ]
      ],
      [
        [
          0,
          76,
          1
        ],
        [
          1,
          76,
          1
        ],
        [
          2,
          76,
          2
        ],
        [
          4,
          74,
          2
        ],
        [
          6,
          72,
          2
        ],
        [
          8,
          74,
          1
        ],
        [
          9,
          74,
          1
        ],
        [
          10,
          74,
          2
        ],
        [
          12,
          71,
          4
        ],
        [
          16,
          72,
          1
        ],
        [
          17,
          72,
          1
        ],
        [
          18,
          72,
          2
        ],
        [
          20,
          69,
          2
        ],
        [
          22,
          72,
          2
        ],
        [
          24,
          71,
          3
        ],
        [
          27,
          69,
          1
        ],
        [
          28,
          68,
          4
        ],
        [
          32,
          69,
          2
        ],
        [
          34,
          72,
          2
        ],
        [
          36,
          76,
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
          3
        ],
        [
          43,
          77,
          1
        ],
        [
          44,
          76,
          4
        ],
        [
          48,
          74,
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
          72,
          2
        ],
        [
          54,
          71,
          2
        ],
        [
          56,
          69,
          6
        ]
      ]
    ],
    roots: [
      45,
      48,
      41,
      40
    ],
    chords: [
      [
        57,
        60,
        64,
        69
      ],
      [
        60,
        64,
        67,
        72
      ],
      [
        57,
        60,
        65,
        69
      ],
      [
        56,
        59,
        64,
        68
      ]
    ],
    worlds: [
      {
        key: 0,
        tune: 0,
        bpm: 124
      },
      {
        key: 3,
        tune: 1,
        bpm: 126
      },
      {
        key: -2,
        tune: 0,
        bpm: 122
      },
      {
        key: 5,
        tune: 1,
        bpm: 128
      },
      {
        key: -4,
        tune: 0,
        bpm: 132
      }
    ],
    wave: "square",
    arp: "triangle",
    beat: [
      0,
      4,
      8,
      12
    ],
    clap: [
      4,
      12
    ],
    swing: [
      2,
      3,
      6,
      10,
      11,
      14
    ],
    menu: 0,
    soft: 0.5
  });

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/audio/sfx-kit.js
  function sfxKit(a) {
    const last = {};
    const go = (id, gap, fn) => {
      if (!a.ready) return;
      const t2 = a.ctx.currentTime;
      if (gap && t2 - (last[id] ?? -9) < gap) return;
      last[id] = t2;
      fn(a.nodes.sfx, t2);
    };
    const T2 = (o, t2, p) => tone(a, o, t2, p), N = (o, t2, p) => noiseBurst(a, o, t2, p);
    const arp = (o, t2, notes, gap = 0.07, wave = "square", vol = 0.13, dur = 0.16) => notes.forEach((m, i) => T2(o, t2 + i * gap, {
      type: wave,
      from: midiToFreq(m),
      dur,
      vol
    }));
    return {
      go,
      T: T2,
      N,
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
        count: (k) => go("count", 0.045, (o, t2) => T2(o, t2, {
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/audio/sfx-action.js
  function actionKit(a) {
    const kit = sfxKit(a), { go, T: T2, N, arp } = kit;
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
          N(o, t2, {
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
          N(o, t2, {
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
          N(o, t2, {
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
          N(o, t2, {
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/audio/sfx-build.js
  var SCALE = [
    0,
    2,
    4,
    7,
    9
  ];
  function buildKit(a) {
    const kit = actionKit(a), { go, T: T2, N, arp } = kit;
    return {
      ...kit,
      kick: (o, t2, v) => kick(a, o, t2, v),
      base: {
        ...kit.base,
        coin: (n = 0) => go("coin", 0.045, (o, t2) => {
          const m = 79 + SCALE[n % 5] + 12 * Math.floor(n / 5);
          arp(o, t2, [
            m,
            m + 5
          ], 0.04, "triangle", 0.13, 0.12);
        }),
        build: () => go("build", 0.04, (o, t2) => {
          for (let i = 0; i < 2; i++) {
            N(o, t2 + i * 0.07, {
              type: "bandpass",
              from: 1500,
              to: 700,
              dur: 0.05,
              vol: 0.32
            });
            T2(o, t2 + i * 0.07, {
              type: "triangle",
              from: 300,
              to: 170,
              dur: 0.06,
              vol: 0.25
            });
          }
          T2(o, t2 + 0.13, {
            type: "sine",
            from: 380,
            to: 900,
            dur: 0.12,
            vol: 0.2
          });
        }),
        up: (n = 1) => go("up", 0.04, (o, t2) => {
          const k = Math.min(14, n) * 2;
          arp(o, t2, [
            60,
            64,
            67,
            72
          ].map((m) => m + k), 0.045, "square", 0.1, 0.14);
          kick(a, o, t2, 0.45);
          T2(o, t2 + 0.16, {
            type: "sine",
            from: 1200 + k * 60,
            to: 2200 + k * 60,
            dur: 0.18,
            vol: 0.09
          });
        }),
        poor: () => go("poor", 0.2, (o, t2) => arp(o, t2, [
          50,
          46
        ], 0.08, "square", 0.08, 0.1)),
        fever: () => go("fever", 0.5, (o, t2) => {
          T2(o, t2, {
            type: "sawtooth",
            from: 180,
            to: 1400,
            dur: 0.45,
            vol: 0.13
          });
          arp(o, t2 + 0.3, [
            72,
            76,
            79,
            84,
            88,
            91
          ], 0.05, "square", 0.13, 0.3);
          kick(a, o, t2 + 0.3, 1);
        }),
        rank: () => go("rank", 0.5, (o, t2) => {
          arp(o, t2, [
            60,
            64,
            67,
            72,
            67,
            72,
            76,
            79
          ], 0.085, "square", 0.13, 0.24);
          arp(o, t2, [
            48,
            52,
            55,
            60,
            55,
            60,
            64,
            67
          ], 0.085, "sawtooth", 0.07, 0.24);
        }),
        giftin: () => go("giftin", 0.3, (o, t2) => arp(o, t2, [
          84,
          88,
          91,
          96
        ], 0.06, "sine", 0.13, 0.25))
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/audio/sfx.js
  function createSfx(a) {
    const { go, T: T2, N, arp, base, kick: kick2 } = buildKit(a);
    return {
      ...base,
      horn: () => go("horn", 0.2, (o, t2) => {
        for (const [f, d] of [
          [
            196,
            0
          ],
          [
            294,
            0.1
          ],
          [
            392,
            0.2
          ]
        ]) {
          T2(o, t2 + d, {
            type: "sawtooth",
            from: f,
            to: f * 1.02,
            dur: 0.22,
            vol: 0.13
          });
          T2(o, t2 + d, {
            type: "square",
            from: f / 2,
            to: f / 2,
            dur: 0.22,
            vol: 0.07
          });
        }
        kick2(o, t2, 0.6);
      }),
      pop: () => go("pop", 0.12, (o, t2) => T2(o, t2, {
        type: "sine",
        from: 300,
        to: 620,
        dur: 0.07,
        vol: 0.12
      })),
      spit: () => go("spit", 0.12, (o, t2) => {
        N(o, t2, {
          type: "bandpass",
          from: 2200,
          to: 900,
          dur: 0.07,
          vol: 0.1
        });
        T2(o, t2, {
          type: "sine",
          from: 700,
          to: 300,
          dur: 0.08,
          vol: 0.06
        });
      }),
      gnaw: () => go("gnaw", 0.13, (o, t2) => {
        for (let i = 0; i < 2; i++) N(o, t2 + i * 0.05, {
          type: "bandpass",
          from: 1700,
          to: 1e3,
          dur: 0.03,
          vol: 0.13
        });
      }),
      boom: () => go("boom", 0.1, (o, t2) => {
        kick2(o, t2, 1);
        N(o, t2, {
          type: "lowpass",
          from: 1200,
          to: 140,
          dur: 0.4,
          vol: 0.4
        });
      }),
      slash: () => go("slash", 0.3, (o, t2) => {
        N(o, t2, {
          type: "bandpass",
          from: 3600,
          to: 700,
          dur: 0.18,
          vol: 0.28
        });
        kick2(o, t2 + 0.08, 0.7);
      }),
      ko: (n, big) => {
        base.ko(n, big);
        if (!big) go("munch", 0.08, (o, t2) => N(o, t2, {
          type: "bandpass",
          from: 1300,
          to: 700,
          dur: 0.05,
          vol: 0.16
        }));
      },
      up: (n) => {
        base.up(n);
        go("dig", 0.05, (o, t2) => {
          N(o, t2, {
            type: "lowpass",
            from: 1100,
            to: 300,
            dur: 0.1,
            vol: 0.24
          });
          arp(o, t2 + 0.04, [
            67 + n,
            72 + n
          ], 0.05, "triangle", 0.14, 0.12);
        });
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/input/input.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/ui/icons-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/ui/icons-build.js
  var buildIcons = (K2) => {
    const s2 = `stroke="${K2}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
    return {
      purse: svg(`<path fill="#c98a52" ${s2} d="M8 7c-5 4-6.500 14 0 14.500h8c6.500-.5 5-10.500 0-14.500z"/><path fill="#e8b070" ${s2} d="M8.500 2.500l3.500 1.500 3.500-1.500L14.500 7h-5z"/><circle cx="12" cy="14.500" r="4" fill="#ffd23f" ${s2}/><path fill="none" ${s2} d="M12 12.700v3.600"/>`),
      spark: svg(`<path fill="#ff7a3a" ${s2} d="M12 1.500c1 4 6.500 6 6.500 12.500a6.500 6.500 0 0 1-13 0c0-3 1.500-4.500 2.500-6 .5 1.500 1 2.500 2 3 .5-3.500 0-6 2-9.500z"/><path fill="#ffe14a" d="M12 11c.8 2 3 3 3 5.500a3 3 0 0 1-6 0c0-2 2-3 3-5.500z"/>`),
      luck: svg(`<path fill="#ff4f86" ${s2} d="M4 11h16v10H4z"/><path fill="#ff7aa8" ${s2} d="M3 7h18v4.500H3z"/><path fill="#ffe14a" ${s2} d="M10.300 7h3.400v14h-3.400z"/><path fill="#ffe14a" ${s2} d="M12 7C9 7 6.500 5.500 7 3.700S11 3.500 12 7c1-3.500 4.500-5.100 5-3.300S15 7 12 7z"/>`)
    };
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/ui/icons.js
  var K = "#241a30";
  var s = `stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  var HEART = svg(`<path fill="#ff4a5f" ${s} d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/><path fill="#ffc0cc" d="M5 8a2.500 2.500 0 0 1 3-2.500c-1.500.6-1.800 1.600-1.600 3z"/>`);
  var ICONS = {
    ...kitIcons(K),
    ...buildIcons(K),
    heart: HEART,
    money: svg(`<g ${s}><path fill="#fff" d="M12 2l9 5-9 5-9-5z"/><path fill="#e4ecff" d="M3 7l9 5v10l-9-5z"/><path fill="#b4c8f4" d="M21 7l-9 5v10l9-5z"/></g>`),
    rival: svg(`<path fill="#ffb04a" ${s} d="M4 6l4 3a8 8 0 0 1 8 0l4-3c1 5 0 7-1 8a7.500 7.500 0 0 1-14 0C4 13 3 11 4 6z"/><circle cx="9" cy="13" r="2" fill="#fff"/><circle cx="15" cy="13" r="2" fill="#fff"/><circle cx="9.400" cy="13" r="1" fill="${K}"/><circle cx="14.600" cy="13" r="1" fill="${K}"/><path fill="none" ${s} d="M8 20l2 2M16 20l-2 2"/>`),
    wave: svg('<path fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" d="M4 21V3M4 4h14l-3.500 4L18 12H4"/>'),
    fangs: svg(`<path fill="#fff0c0" ${s} d="M3 3c7 1 9 7 7 18C5 16 2 10 3 3zM21 3c-7 1-9 7-7 18 5-5 8-11 7-18z"/>`),
    molt: svg(`<path fill="#5a9af0" ${s} d="M12 2l9 3v6c0 6-4 9.500-9 11-5-1.500-9-5-9-11V5z"/><path fill="#c4e0ff" d="M12 4.500L5.500 6.700V11c0 4 2.500 6.800 6.500 8.500z"/>`),
    brood: svg(`<g fill="#fff8e8" ${s}><ellipse cx="7" cy="15" rx="4" ry="5.500"/><ellipse cx="17" cy="15" rx="4" ry="5.500"/><ellipse cx="12" cy="9" rx="4" ry="5.500"/></g>`),
    scent: svg(`<path fill="#ffc93a" ${s} d="M2 11c6 0 9-2 12-7l5 15c-5-4-11-5-17-4z"/><path fill="none" ${s} d="M20 6l2-1M21 11h2M20.500 16l2 1"/>`),
    sweet: svg(`<path fill="#ff8ac0" ${s} d="M2 6l5 3v6l-5 3zM22 6l-5 3v6l5 3z"/><circle cx="12" cy="12" r="6.500" fill="#ff5a9a" ${s}/><path fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" d="M9 15c0-3 6-3 6-6"/>`)
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/ui/meta-screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/ui/screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/ui/notices.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/ui/hud-base.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/ui/build-hud.js
  function picture(draw, unit = 1.25, cy = 0.55) {
    const cv = document.createElement("canvas"), c = cv.getContext("2d");
    cv.width = cv.height = 112;
    c.translate(56, 112 * cy);
    c.scale(112 / unit, 112 / unit);
    draw(c);
    return cv;
  }
  function buildGauge(items2, more = {}) {
    let list = [], gold = 0;
    return {
      html: `<div class="purse"><i>${ICONS.money}</i><b>0</b></div><div class="rank"><span></span><u><i></i></u></div><div class="fever"><i></i><span>${t("fever")}</span></div>${more.html || ""}<div class="bar"></div>`,
      bind(b, cb) {
        b.$(".bar").addEventListener("pointerdown", (e) => {
          const s2 = e.target.closest?.(".slot");
          if (!s2) return;
          e.stopPropagation();
          e.preventDefault();
          cb.onAction?.("slot", s2.dataset.id);
        });
        b.poor = () => {
          const e = b.$(".purse");
          e.classList.remove("no");
          void e.offsetWidth;
          e.classList.add("no");
        };
        more.bind?.(b, cb);
      },
      frame(b, run) {
        const goal = run.gold;
        if (Math.abs(goal - gold) < 1) gold = goal;
        else gold += (goal - gold) * 0.22;
        b.set("gold", short(gold), (v) => {
          b.$(".purse b").textContent = v;
        });
        b.set("fl", t("fever"), (v) => {
          b.$(".fever span").textContent = v;
        });
        b.set("rank", run.rank, (n) => {
          const e = b.$(".rank");
          e.firstChild.textContent = t("rank." + Math.min(8, n));
          if (n) b.pop(e);
        });
        b.set("worth", Math.round(run.rankPart() * 50), (n) => {
          b.$(".rank u i").style.width = n * 2 + "%";
        });
        const hot = run.feverT > 0;
        b.set("fever", Math.round((hot ? run.feverT / run.feverMax : run.fever) * 60) + (hot ? 100 : 0), (n) => {
          b.$(".fever i").style.width = n % 100 / 0.6 + "%";
          b.$(".fever").classList.toggle("hot", hot);
        });
        list = items2(run);
        const bar2 = b.$(".bar");
        b.set("bar", list.map((s2) => s2.id).join(), () => {
          bar2.innerHTML = list.map((s2, i) => `<button class="slot" data-id="${s2.id}" aria-label="${t("new." + s2.id)}"><span>${s2.icon || ""}</span><b></b><em></em><small>${i + 1}</small></button>`).join("");
          list.forEach((s2, i) => {
            b.set("s" + s2.id, null, () => {
            });
            if (s2.draw) bar2.children[i].firstChild.appendChild(picture(s2.draw, s2.unit, s2.cy));
          });
        });
        list.forEach((s2, i) => b.set("s" + s2.id, `${s2.text ?? s2.price}|${!!s2.on}|${!!s2.off}|${s2.n ?? ""}|${!!s2.free}`, () => {
          const e = bar2.children[i];
          if (!e) return;
          e.className = `slot ${s2.on ? "on" : ""} ${s2.off ? "off" : ""} ${s2.free ? "free" : ""}`;
          e.children[1].textContent = s2.text !== void 0 ? s2.text : s2.price === void 0 ? "" : s2.free ? t("free") : short(s2.price);
          e.children[2].textContent = s2.n ?? "";
        }));
        more.frame?.(b, run);
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/ui/gauge.js
  var gauge = buildGauge((run) => [
    {
      id: "rush",
      text: t("btn.rush"),
      n: `${run.rush}\xD7`,
      on: run.rush >= 1,
      off: run.rush < 1,
      draw: (c) => drawHorn(c),
      unit: 1.4,
      cy: 0.5
    }
  ]);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/ui/hud.js
  function createHud(app, cb) {
    const b = createHudBase(app, cb, `<div class="hearts"></div><div class="gear"></div><div class="boss-bar" hidden><i></i></div>${gauge.html || ""}`);
    const hearts = b.$(".hearts"), gear = b.$(".gear"), boss = b.$(".boss-bar"), fill = b.$(".boss-bar i");
    gauge.bind?.(b, cb);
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/core/sim.js
  function createRun(opts = {}) {
    const kit = createBuild(opts, RUN, {
      start,
      tick,
      revive,
      spot,
      bonus
    }), { run, rng, extra, emit, lv, add } = kit;
    let id = 1, spawnT = 0, bossT = 0;
    const hatch = {
      ant: 0.3,
      spit: 1,
      tank: 2
    };
    Object.assign(run, {
      rooms: Object.fromEntries(IDS.map((k) => [
        k,
        0
      ])),
      ants: [],
      foes: [],
      loot: [],
      spits: [],
      nest: null,
      boss: null,
      rush: 2,
      rushT: 0,
      waveT: 0
    });
    run.rooms.nursery = 1;
    run.rooms.jaws = 1;
    run.rooms.shell = 1;
    run.rooms.sugar = 1;
    const pow = (k) => ROOMS[k].k ** Math.max(0, run.rooms[k] - 1) * UP.starBonus ** Math.floor(run.rooms[k] / UP.star);
    run.open = (k) => ROOMS[k].from <= run.level;
    const steps = (k) => run.rooms[k] - (ROOMS[k].from === 1 ? 1 : 0);
    run.price = (k) => Math.round(ROOMS[k].cost * UP.price ** steps(k) * UP.steep ** steps(k) ** 2);
    run.income = () => HATCH.income * pow("sugar");
    run.rate = (k) => (k === "ant" ? HATCH.ant / pow("nursery") ** 0.8 : k === "spit" ? HATCH.spit / pow("nursery") ** 0.4 : HATCH.tank / pow("nursery") ** 0.3) / (1 + 0.14 * lv("brood"));
    run.antDps = (k) => ANTS[k].dps * pow("jaws") * (k === "spit" ? pow("acid") ** 0.6 : k === "tank" ? pow("stable") ** 0.6 : 1) * (1 + 0.18 * lv("fangs"));
    run.antHp = (k) => ANTS[k].hp * pow("shell") * (k === "spit" ? pow("acid") ** 0.4 : k === "tank" ? pow("stable") ** 0.8 : 1) * (1 + 0.2 * lv("molt"));
    run.rushMax = () => RUSH.max;
    function start(n) {
      const isBoss = n % WAVES.boss === 0, fresh = Object.keys(FOES).find((k) => FOES[k].from === n), room = IDS.find((k) => ROOMS[k].from === n), hp = WAVES.nest(n) * (isBoss ? 0.8 : 1);
      run.nest = {
        hp,
        max: hp,
        lit: 0
      };
      run.waveT = 0;
      spawnT = 0.4;
      run.foes = [];
      run.ants = run.ants.slice(-10);
      for (const a of run.ants) a.x = Math.min(2.2, a.x * 0.25);
      emit("wave", {
        n,
        boss: isBoss
      });
      if (isBoss) {
        run.boss = foe("boss", FOES.boss.hp * WAVES.hp(n) * WAVES.bossHp(n / WAVES.boss));
        bossT = 5;
        emit("bossin", {
          kind: "boss"
        });
      }
      if (fresh) emit("spawn", {
        kind: fresh
      });
      if (room && n > 1) emit("spawn", {
        kind: room
      });
    }
    function foe(kind, hp0 = 0) {
      const F = FOES[kind], hp = hp0 || F.hp * WAVES.hp(run.level) * (run.tutorial && run.level === 1 ? 0.7 : 1), f = {
        id: id++,
        kind,
        x: FIELD.nest - 0.1,
        y: rng.next(),
        hp,
        max: hp,
        v: F.v * rng.range(0.9, 1.1),
        t: rng.next() * 9,
        lit: 0,
        face: -1,
        air: !!F.air
      };
      run.foes.push(f);
      return f;
    }
    function ant(kind, x = FIELD.hill) {
      const hp = run.antHp(kind);
      if (run.ants.length >= FIELD.cap) {
        const L = run.ants.filter((a3) => a3.kind === kind), a2 = L.reduce((p, q) => !p || q.big < p.big ? q : p, null);
        if (a2) {
          a2.big++;
          a2.hp += hp;
          a2.max += hp;
          a2.pop = 1;
          return a2;
        }
      }
      const a = {
        id: id++,
        kind,
        x,
        y: rng.next(),
        hp,
        max: hp,
        v: ANTS[kind].v * rng.range(0.9, 1.1),
        t: rng.next() * 9,
        lit: 0,
        face: 1,
        big: 1,
        pop: 1,
        fight: false
      };
      run.ants.push(a);
      return a;
    }
    function spot() {
      return {
        x: 1.5 + extra.next() * 6,
        y: 0.2 + extra.next() * 0.6
      };
    }
    function bonus() {
      const k = IDS.filter(run.open).sort((a, b) => run.price(a) - run.price(b))[0];
      if (!k) return null;
      raise(k, run.price(k));
      return "room";
    }
    function raise(k, cost) {
      run.rooms[k]++;
      run.stats.upgrades++;
      const star2 = run.rooms[k] % UP.star === 0, combo = kit.bump(star2 ? 3 : 1);
      kit.invest(cost);
      kit.heat(star2 ? 0.3 : 0.06);
      emit("room", {
        kind: k,
        lv: run.rooms[k],
        star: star2,
        combo,
        pts: add(PTS.room * Math.sqrt(run.rooms[k]) * (star2 ? 5 : 1) * kit.times())
      });
      if (star2 && extra.next() < 0.25) kit.find(2, 0.5);
    }
    run.upgrade = (k) => {
      if (!kit.can() || !ROOMS[k] || !run.open(k)) return false;
      const c = run.price(k);
      if (!kit.pay(c)) return false;
      raise(k, c);
      return true;
    };
    run.call = () => {
      if (!kit.can() || run.rush < 1) return false;
      run.rush--;
      run.stats.rushes++;
      const n = RUSH.n + 2 * lv("scent");
      for (let i = 0; i < n; i++) {
        const a = ant(run.rooms.acid && i % 4 === 3 ? "spit" : "ant", FIELD.hill + i * 0.12);
        a.fast = 2.5;
      }
      kit.heat(0.08);
      emit("rush", {
        n
      });
      return true;
    };
    run.grab = (x, reach = LOOT.reach) => {
      let n = 0;
      if (!kit.can()) return 0;
      for (const l of run.loot) if (!l.gone && Math.abs(l.x - x) <= reach) {
        l.gone = true;
        n++;
        kit.heat(0.012);
        add(PTS.loot * kit.times());
        kit.earn(l.n, l.x, l.y);
      }
      if (n) {
        run.loot = run.loot.filter((l) => !l.gone);
        emit("grab", {
          x,
          n
        });
      }
      return n;
    };
    function hurtFoe(f, d, acid) {
      if (f.dead) return;
      const F = FOES[f.kind];
      f.hp -= d * (F.armor && !acid ? F.armor : 1);
      f.lit = 0.1;
      if (f.hp > 0) return;
      f.dead = true;
      const boss = f.kind === "boss";
      run.stats.kos++;
      kit.heat(boss ? 0.5 : 0.018);
      const g = F.gold * WAVES.gold(run.level) / (1 + (run.waveT / WAVES.tired) ** 2), share = LOOT.share * (1 + 0.25 * lv("sweet"));
      kit.earn(g * (1 - LOOT.share), f.x, f.y, boss);
      const k = boss ? 8 : 1;
      for (let i = 0; i < k; i++) run.loot.push({
        x: Math.max(0.4, Math.min(9, f.x + (boss ? rng.range(-1.4, 0.4) : 0))),
        y: boss ? rng.next() : f.y,
        n: g * share / k * 1.3,
        t: 0
      });
      const combo = kit.bump();
      emit("ko", {
        kind: f.kind,
        boss,
        x: f.x,
        y: f.y,
        combo,
        pts: add((boss ? PTS.boss : PTS.ko * (1 + F.gold / 6)) * kit.times())
      });
      if (boss) {
        run.boss = null;
        run.stats.bosses++;
        kit.find(f.x, f.y);
        if (kit.heal()) emit("heal", {
          x: 1,
          y: 0.5
        });
      } else if (extra.next() < 6e-3) kit.find(f.x, f.y);
    }
    function tick(dt, phase) {
      if (phase === "over") return;
      const k = kit.boost(), inc = run.income() * dt * k * (1 + 0.2 * lv("purse"));
      run.gold += inc;
      run.stats.gold += inc;
      if (run.rush < run.rushMax()) {
        run.rushT += dt * k * (1 + 0.2 * lv("scent"));
        if (run.rushT >= RUSH.every) {
          run.rushT = 0;
          run.rush++;
          emit("scent", {
            n: run.rush
          });
        }
      }
      for (const l of run.loot) {
        l.t += dt;
        if (l.t > LOOT.life) {
          l.gone = true;
          const v = l.n * LOOT.auto;
          run.gold += v;
          run.stats.gold += v;
        }
      }
      run.loot = run.loot.filter((l) => !l.gone);
      for (const q of [
        "ant",
        "spit",
        "tank"
      ]) {
        if (q === "spit" && !run.rooms.acid || q === "tank" && !run.rooms.stable) continue;
        if ((hatch[q] -= dt * k) <= 0) {
          hatch[q] = run.rate(q);
          ant(q);
          if (q !== "ant") emit("hatch", {
            kind: q
          });
        }
      }
      for (const a of run.ants) {
        a.t += dt;
        a.lit = Math.max(0, a.lit - dt);
        a.pop = Math.max(0, a.pop - dt * 3);
        if (a.fast > 0) a.fast -= dt;
      }
      if (phase !== "fight") {
        for (const a of run.ants) {
          a.fight = false;
          a.x = phase === "clear" ? Math.min(9.4, a.x + a.v * dt * 1.6) : Math.min(3, a.x + a.v * dt);
        }
        return;
      }
      run.waveT += dt;
      run.nest.lit = Math.max(0, run.nest.lit - dt);
      if ((spawnT -= dt) <= 0) {
        const n = run.level, pool = Object.keys(FOES).filter((q2) => FOES[q2].from <= n);
        let q = pool[Math.floor(rng.next() ** 1.4 * pool.length)];
        const f = foe(q);
        if (q === "runner") {
          foe(q).x += 0.3;
        }
        void f;
        spawnT = WAVES.gap(n) * rng.range(0.7, 1.3) / (1 + (run.waveT / WAVES.anger) ** 2) * (run.tutorial && n === 1 ? 1.4 : 1) * (FOES[q].hp > 20 ? 1.6 : 1);
        if (run.foes.length > 60) spawnT += 1;
      }
      if (run.boss && (bossT -= dt) <= 0) {
        bossT = 5;
        const b = run.boss, d = FOES.boss.dps * WAVES.dps(run.level) * 0.4;
        for (const a of run.ants) if (Math.abs(a.x - b.x) < 1.5) {
          a.hp -= d;
          a.x = Math.max(0.5, a.x - 1);
          a.lit = 0.2;
        }
        emit("stomp", {
          x: b.x
        });
      }
      const G2 = run.foes.filter((f) => !f.air);
      let front = 99;
      for (const f of G2) if (f.x < front) front = f.x;
      for (const a of run.ants) {
        const A = ANTS[a.kind], sp = a.kind === "spit";
        let best = null, d = A.reach;
        for (const f of run.foes) {
          if (f.dead) continue;
          const q = Math.abs(f.x - a.x) - (f.kind === "boss" ? 0.4 : 0);
          if (f.air && !sp) continue;
          const w = f.air ? q - 1 : q;
          if (q <= A.reach && w < d) {
            d = w;
            best = f;
          }
        }
        a.fight = !!best || a.x >= FIELD.nest - A.reach;
        if (best) a.face = best.x >= a.x - 0.05 ? 1 : -1;
        else a.face = 1;
        if (best) {
          hurtFoe(best, run.antDps(a.kind) * a.big * dt * k, sp);
          if (sp && (a.cd = (a.cd || 0) - dt) <= 0) {
            a.cd = 0.8;
            run.spits.push({
              x: a.x,
              y: a.y,
              x1: best.x,
              y1: best.y,
              air: best.air,
              t: 0
            });
            emit("spit", {
              x: a.x
            });
          }
        } else if (a.x >= FIELD.nest - A.reach) {
          run.nest.hp -= run.antDps(a.kind) * a.big * dt * k;
          run.nest.lit = 0.12;
          if ((a.cd = (a.cd || 0) - dt) <= 0) {
            a.cd = 0.5;
            emit("gnaw", {
              y: a.y
            });
          }
        } else a.x += a.v * (a.fast > 0 ? 2 : 1) * dt * (k > 1 ? 1.4 : 1);
      }
      for (const s2 of run.spits) s2.t += dt / 0.25;
      run.spits = run.spits.filter((s2) => s2.t < 1);
      const dpsK = WAVES.dps(run.level) * (1 + Math.max(0, run.waveT - WAVES.anger) * 0.02);
      for (const f of run.foes) {
        if (f.dead) continue;
        const F = FOES[f.kind];
        f.t += dt;
        f.lit = Math.max(0, f.lit - dt);
        let best = null, d = F.reach;
        if (!f.air) for (const a of run.ants) {
          if (a.hp <= 0) continue;
          const q = Math.abs(a.x - f.x);
          if (q < d) {
            d = q;
            best = a;
          }
        }
        f.fight = !!best;
        if (best) {
          if (F.blast) {
            f.dead = true;
            for (const a of run.ants) if (Math.abs(a.x - f.x) < 0.9) {
              a.hp -= F.blast * dpsK;
              a.lit = 0.1;
            }
            emit("blast", {
              x: f.x,
              y: f.y
            });
            continue;
          }
          best.hp -= F.dps * dpsK * dt;
          best.lit = 0.08;
          f.face = best.x > f.x ? 1 : -1;
        } else {
          f.face = -1;
          f.x -= f.v * dt;
        }
        if (f.x <= FIELD.hill) {
          if (f.kind === "boss") f.x += 3;
          else f.dead = true;
          kit.hurt({
            x: FIELD.hill,
            y: f.y,
            kind: f.kind
          });
          if (run.phase !== "fight") return;
        }
      }
      run.foes = run.foes.filter((f) => !f.dead);
      for (const a of run.ants) if (a.hp <= 0) emit("fall", {
        x: a.x,
        y: a.y
      });
      run.ants = run.ants.filter((a) => a.hp > 0);
      if (run.nest.hp <= 0) {
        const left = run.foes;
        run.foes = [];
        if (run.boss) {
          run.foes = [
            run.boss
          ];
          run.nest.hp = 1;
          for (const f of left) if (f !== run.boss) run.foes.push(f);
          if (!run.nest.done) {
            run.nest.done = true;
            emit("nest", {
              boss: true
            });
          }
          spawnT = Math.max(spawnT, 0.8);
          return;
        }
        for (const f of left) emit("flee", {
          x: f.x,
          y: f.y,
          kind: f.kind
        });
        const fast = Math.max(0, 1 - run.waveT / WAVES.quick), prize = (14 * WAVES.gold(run.level) + 4) * (1 + 5 * fast);
        kit.earn(prize, FIELD.nest, 0.5, true);
        emit("conquer", {
          n: run.level,
          fast: fast > 0.35
        });
        kit.waveDone();
      }
    }
    function revive() {
      run.foes = run.foes.filter((f) => f.kind === "boss");
      if (run.boss) run.boss.x = 8.5;
      run.waveT = 0;
      run.rush = run.rushMax();
      run.gold += run.price("jaws") * 2;
      for (let i = 0; i < 8; i++) ant("ant", 0.5 + i * 0.2);
    }
    kit.begin();
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/core/bot.js
  var KIND = {
    good: {
      think: 0.28,
      miss: 0.05
    },
    casual: {
      think: 1.15,
      miss: 0.5
    },
    novice: {
      think: 1.7,
      miss: 0.72
    },
    wild: {
      think: 0.5
    },
    idle: {}
  };
  var BOTS = Object.keys(KIND);
  var WANT = [
    "heart",
    "fangs",
    "brood",
    "molt",
    "scent",
    "spark",
    "purse",
    "sweet",
    "luck"
  ];
  var W2 = {
    sugar: 0.85,
    nursery: 1,
    jaws: 0.85,
    shell: 0.9,
    acid: 1,
    stable: 1.1
  };
  function createBot(kind = "good", seed = 1) {
    const K2 = KIND[kind] || KIND.good, rng = createRng(hashSeed(seed, kind));
    let wait = 0.4;
    return {
      kind,
      act(run, dt) {
        if (run.phase === "choose") {
          pickCard(run, WANT, kind === "good" || kind === "casual", rng);
          return;
        }
        if (kind === "idle" || (wait -= dt) > 0) return;
        wait = K2.think * rng.range(0.7, 1.3);
        const open = IDS.filter(run.open);
        if (kind === "wild") {
          const q = rng.next();
          if (q < 0.1) run.call();
          else if (q < 0.4) run.grab(rng.range(0, 10));
          else if (q < 0.55) run.upgrade(open[rng.int(0, open.length - 1)]);
          return;
        }
        if (run.gift && run.gift.t > 0.6 && rng.next() > K2.miss) {
          run.openGift();
          return;
        }
        const near = run.foes.some((f) => f.x < 3);
        if (run.rush >= 1 && (near || run.rush >= 3 || kind === "good" && run.foes.length > 5) && rng.next() > K2.miss) {
          run.call();
          return;
        }
        const buy2 = rng.next() < K2.miss ? open[rng.int(0, open.length - 1)] : [
          ...open
        ].sort((a, b) => run.price(a) * W2[a] - run.price(b) * W2[b])[0];
        if (run.gold >= run.price(buy2)) {
          run.upgrade(buy2);
          return;
        }
        if (run.loot.length && rng.next() > K2.miss) {
          const l = run.loot[rng.int(0, run.loot.length - 1)];
          run.grab(l.x);
        }
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/meta/rivals.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/meta/ads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/flow.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/action.js
  function createCommon({ store, music, sfx, renderer, particles: P, hud }, fx, S2) {
    const introduce = (id) => {
      const s2 = store.data.intro;
      if (id === S2.first || s2[id]) return;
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
          P.crumbs(e.x, e.y, S2.colors, 7 + big * 40, 7 + big * 6);
          P.ring(e.x, e.y, "#fff", 0.7 + big * 2, 0.25 + big * 0.3);
          if (e.combo && e.combo % 10 === 0) {
            const m = S2.me(run);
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
          const m = S2.me(run);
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/game.js
  function createGame(env) {
    const { store, sfx, renderer, particles: P, hud } = env;
    return createFlow(env, (fx) => {
      let told = {}, hold = null, holdT = 0, swipe = false, drip = 0, cursor = createCursor(3, 3, 1, 1);
      const common = createCommon(env, fx, {
        first: "termite",
        me: () => ({
          x: 5,
          y: 0.2
        }),
        colors: [
          "#fff0cc",
          "#f0902e",
          "#ffffff"
        ]
      }), build = createBuildEvents(env, fx, {
        mid: () => ({
          x: 5,
          y: 0.2
        })
      }), mode = () => store.data.settings.controls;
      const roomAt = (k) => renderer.roomAt(k) || {
        x: 5,
        y: 4
      }, say = (id, text, time = 5) => {
        if (!told[id]) {
          told[id] = 1;
          hud.hint(t(text), time);
        }
      }, focus = () => cursor.y === 0 ? "field" : IDS[(cursor.y - 1) * 3 + cursor.x];
      function handle(events, run) {
        for (const e of events) {
          if (e.type === "ko" && !e.boss && e.combo % 10) {
            sfx.ko(e.combo, 0);
            P.crumbs(e.x, e.y, [
              "#fff0cc",
              "#f0902e"
            ], 5, 5);
            if (e.pts >= 50) common.num(e, "#fff", 0.42);
            continue;
          }
          if (build(e, run) || common(e, run)) continue;
          switch (e.type) {
            case "room": {
              const p = roomAt(e.kind);
              renderer.raise(e.kind);
              sfx.up(Math.min(12, e.lv % 5 * 2 + (e.star ? 4 : 0)));
              fx.vibrate(e.star ? 40 : 12);
              P.ring(p.x, p.y, e.star ? "#ffe14a" : "#fff", e.star ? 2.6 : 1.4, 0.35);
              P.crumbs(p.x, p.y, [
                "#ffe14a",
                "#fff",
                "#c98a52"
              ], 9, 6);
              if (e.star) {
                sfx.fanfare();
                P.text(p.x, p.y - 0.8, t("pop.star"), "#ffe14a", 0.85, 1.3);
                P.confetti(p.x, p.y, 34);
                fx.shake(0.3);
                renderer.cheer();
              } else P.text(p.x, p.y - 0.7, `+${e.pts}`, "#fff", 0.5, 0.7);
              break;
            }
            case "rush":
              sfx.horn();
              fx.vibrate(30);
              fx.shake(0.2);
              P.smoke(FIELD.hill, 0.8, "rgba(255,240,210,0.9)", 14, 0.7);
              P.text(1.8, -0.7, t("pop.rush"), "#ffe14a", 0.95, 1);
              renderer.cheer();
              break;
            case "scent":
              sfx.star();
              break;
            case "grab":
              sfx.coin(Math.min(12, e.n * 2));
              P.spark(e.x, 0.4, "#fff", 5 + e.n, 4);
              break;
            case "hatch":
              sfx.pop();
              break;
            case "spit":
              sfx.spit();
              break;
            case "gnaw":
              sfx.gnaw();
              P.crumbs(FIELD.nest - 0.3, e.y * 0.6, [
                "#c88a5a",
                "#8a5236"
              ], 3, 4);
              break;
            case "blast":
              sfx.boom();
              fx.shake(0.25);
              P.ring(e.x, e.y, "#ff8a3a", 1.6, 0.35);
              P.ember(e.x, e.y, 14);
              break;
            case "stomp":
              sfx.slash();
              fx.shake(0.45);
              P.ring(e.x, 0.5, "#e8ffd0", 2.2, 0.4);
              break;
            case "fall":
              P.smoke(e.x, e.y, "rgba(255,255,255,0.6)", 2, 0.25);
              break;
            case "flee":
              P.smoke(e.x, e.y, "rgba(255,240,210,0.8)", 4, 0.4);
              break;
            case "nest":
              sfx.boom();
              P.confetti(FIELD.nest, 0, 30);
              say("boss", "hint.boss", 4);
              break;
            case "conquer":
              sfx.boom();
              fx.shake(0.9);
              fx.flash(0.4);
              fx.slow(0.5, 0.35);
              P.smoke(FIELD.nest, 0, "rgba(200,150,110,0.9)", 26, 1.1);
              P.crumbs(FIELD.nest, -0.4, [
                "#c88a5a",
                "#8a5236",
                "#ffb04a"
              ], 40, 11);
              P.confetti(FIELD.nest - 1, -0.5, 40);
              if (e.fast) P.text(5, -0.9, t("pop.fast"), "#8affd0", 0.8, 1.5);
              renderer.cheer();
              break;
            default:
          }
        }
      }
      const grab = (run, x, y, k = 1) => {
        renderer.swipe(x, y);
        run.grab(x, 0.6 * k);
      };
      return {
        start() {
          told = {};
          hold = null;
          swipe = false;
          cursor = createCursor(3, 3, 1, 1);
          renderer.clear();
          P.setTurned(false);
        },
        handle,
        update(run, dt) {
          if (hold && run.phase !== "over") {
            holdT += dt;
            if (holdT > 0.42) {
              holdT -= 0.13;
              if (run.gold >= run.price(hold)) run.upgrade(hold);
            }
          }
          if (run.phase === "fight" && (drip += dt) > 2.4) {
            drip = 0;
            const p = roomAt("sugar");
            renderer.loot(p.x, p.y, 1);
          }
          if (!run.tutorial || run.level > 2) {
            hud.hand(null);
            if (run.level === 3) say("fever", "hint.fever");
            return;
          }
          const n = run.stats.upgrades, best = [
            "jaws",
            "nursery",
            "sugar",
            "shell"
          ].find((k) => run.gold >= run.price(k)), pt = (p, k, w) => {
            const q = renderer.toScreen(p.x, p.y);
            hud.hand(k, q.x, q.y, w);
          };
          if (n < 3 && best) pt(roomAt(best), "tap", t("tut.up"));
          else if (n >= 3 && run.loot.length > 1 && !told.got) {
            const u = fx.time * 0.7 % 1, a = run.loot.reduce((m, l) => Math.min(m, l.x), 9), b = run.loot.reduce((m, l) => Math.max(m, l.x), 0);
            pt({
              x: a - 0.4 + (b - a + 0.8) * u,
              y: 0.5
            }, "point", t("tut.grab"));
            if (run.stats.gold > 0 && run.score > 0 && swipe) told.got = 1;
          } else hud.hand(null);
          if (n >= 1) say("a", "hint.march");
          if (n >= 3 && run.loot.length) say("b", "hint.sugar", 6);
          if (n >= 5 && !run.stats.rushes) say("c", "hint.rush", 6);
          if (run.level === 2) say("d", "hint.star", 6);
        },
        draw(run, o) {
          renderer.render(run, {
            ...o,
            cursor,
            focus: focus()
          });
        },
        pointer(type, p, run) {
          if (type === "hover") return;
          if (type === "up" || type === "cancel") {
            hold = null;
            swipe = false;
            return;
          }
          const w = renderer.toWorld(p.x, p.y), room = renderer.roomOf(p.x, p.y);
          if (type === "down") {
            cursor.on = false;
            if (run.gift && Math.hypot(w.x - run.gift.x, w.y - run.gift.y) < 1.1) {
              run.openGift();
              return;
            }
            if (room) {
              hold = mode() === "swipe" ? room : null;
              holdT = 0;
              run.upgrade(room);
              return;
            }
            if (renderer.inField(p.y)) {
              swipe = true;
              grab(run, w.x, Math.min(1, w.y), 1.5);
            }
            return;
          }
          if (swipe && mode() === "swipe") grab(run, w.x, Math.min(1, w.y));
          else if (hold && room !== hold) hold = null;
        },
        key(name, isDown, run) {
          if ([
            "left",
            "right",
            "up",
            "down"
          ].includes(name)) {
            if (isDown) cursor.move(name);
            return true;
          }
          if (name === "x") {
            if (isDown) run.call();
            return true;
          }
          if (name === "fire") {
            if (!isDown) {
              hold = null;
              return true;
            }
            if (run.gift) run.openGift();
            else if (!cursor.on) cursor.on = true;
            else if (focus() === "field") {
              const l = run.loot.reduce((m, q) => !m || q.t > m.t ? q : m, null);
              if (l) grab(run, l.x, l.y, 4);
            } else {
              hold = focus();
              holdT = 0;
              run.upgrade(hold);
            }
            return true;
          }
          const k = IDS[Number(name) - 1];
          if (k && run.open(k)) {
            if (isDown) run.upgrade(k);
            return true;
          }
          return false;
        },
        action(name, id, run) {
          if (name === "slot") {
            if (!run.call()) sfx.poor();
          }
        },
        cancel() {
          hold = null;
          swipe = false;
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
          "tip.star",
          "tip.rush",
          "tip.sugar",
          "tip.fast"
        ][run.seed % 4]
      };
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIANTHILL/src/main.js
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
    const hud = createHud(app, { onPause: () => game.togglePause(), onAction: (name, arg) => {
      audio.unlock();
      if (game.playing && !game.autopilot) game.spec.action?.(name, arg, game.run);
    } });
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
