// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/meta/content.js
  var GAME = {
    id: "suspectacle",
    name: "SUSPECTACLE",
    logo: [
      "SUSPEC",
      "TACLE"
    ]
  };
  var CONTROL_MODES = [
    "lens",
    "plain"
  ];
  var SETTINGS = {};
  var SETTING_TOGGLES = [];
  var WORLDS = [
    "market",
    "station",
    "beach",
    "fair",
    "museum"
  ];
  var LEVELS_PER_WORLD = 5;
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
    ...list("plume", {
      brown: "common",
      grey: "common",
      snow: "common",
      rust: "rare",
      teal: "rare",
      plum: "rare",
      night: "epic",
      rose: "epic",
      gold: "legendary"
    }),
    ...list("hat", {
      sleuth: "common",
      none: "common",
      fedora: "common",
      police: "rare",
      beret: "rare",
      bowler: "rare",
      wizard: "epic",
      party: "epic",
      crown: "legendary"
    }),
    ...list("tie", {
      red: "common",
      black: "common",
      stripes: "rare",
      dots: "rare",
      gold: "epic"
    }),
    ...Object.keys(NATIONS).map((key) => ({
      id: "tie_" + key,
      slot: "tie",
      key,
      rarity: "rare",
      nation: true
    })),
    ...list("lens", {
      brass: "common",
      black: "common",
      red: "rare",
      mint: "rare",
      star: "epic",
      rainbow: "legendary"
    })
  ];
  var DEFAULTS = {
    plume: "plume_brown",
    hat: "hat_sleuth",
    tie: "tie_red",
    lens: "lens_brass"
  };
  var LENSES = {
    brass: [
      "#e8a83a",
      "#8a5a1a"
    ],
    black: [
      "#3a3440",
      "#17131c"
    ],
    red: [
      "#e8392f",
      "#8a1a1a"
    ],
    mint: [
      "#5fe0b8",
      "#1f8a6a"
    ],
    star: [
      "#5a4ad0",
      "#ffd23f"
    ],
    rainbow: [
      "#ff5a5a",
      "#ffd23f",
      "#5ae08a",
      "#5ab4ff",
      "#c07aff"
    ]
  };
  var SWATCH = (it) => it.slot === "lens" ? `linear-gradient(90deg,${LENSES[it.key].join(",")})` : null;
  var PRICE = {
    common: 150,
    rare: 420,
    epic: 1100,
    legendary: 3200
  };
  var LEVEL_UNLOCKS = [
    "hat_fedora",
    "tie_black",
    "plume_grey",
    "lens_black",
    "tie_de",
    "hat_police",
    "plume_snow",
    "hat_beret",
    "lens_red",
    "tie_at",
    "plume_rust",
    "hat_bowler",
    "tie_ch",
    "tie_stripes",
    "plume_teal",
    "tie_dots",
    "lens_mint",
    "tie_fr",
    "plume_plum",
    "tie_it",
    "hat_wizard",
    "plume_night",
    "tie_gold",
    "lens_star",
    "hat_party",
    "plume_rose",
    "lens_rainbow",
    "plume_gold",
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
  var L = (animal, hat3, coat, face, item) => ({
    animal,
    hat: hat3,
    coat,
    face,
    item
  });
  var ROGUES = {
    sausage: L("pig", "cap", "red", "moustache", "case"),
    carrot: L("rabbit", "straw", "green", "glasses", "umbrella"),
    honey: L("bear", "beanie", "yellow", "scarf", "balloon"),
    cheese: L("mouse", "top", "purple", "moustache", "case"),
    ticket: L("frog", "cap", "blue", "glasses", "case"),
    clock: L("cat", "top", "green", "moustache", "umbrella"),
    trunk: L("bear", "cap", "purple", "glasses", "case"),
    whistle: L("mouse", "straw", "red", "scarf", "balloon"),
    shell: L("cat", "straw", "blue", "scarf", "umbrella"),
    icecream: L("pig", "beanie", "purple", "glasses", "balloon"),
    towel: L("frog", "straw", "yellow", "moustache", "case"),
    pearl: L("rabbit", "top", "blue", "moustache", "case"),
    candy: L("mouse", "beanie", "green", "glasses", "balloon"),
    ghost: L("rabbit", "cap", "purple", "scarf", "balloon"),
    bumper: L("bear", "straw", "red", "moustache", "umbrella"),
    prize: L("cat", "beanie", "yellow", "glasses", "case"),
    vase: L("frog", "top", "red", "scarf", "umbrella"),
    mummy: L("pig", "straw", "blue", "scarf", "case"),
    painter: L("mouse", "cap", "yellow", "moustache", "umbrella"),
    diamond: L("cat", "top", "purple", "glasses", "case")
  };
  var ALBUM = [
    {
      title: "world.0",
      items: [
        "sausage",
        "carrot",
        "honey",
        "cheese"
      ]
    },
    {
      title: "world.1",
      items: [
        "ticket",
        "clock",
        "trunk",
        "whistle"
      ]
    },
    {
      title: "world.2",
      items: [
        "shell",
        "icecream",
        "towel",
        "pearl"
      ]
    },
    {
      title: "world.3",
      items: [
        "candy",
        "ghost",
        "bumper",
        "prize"
      ]
    },
    {
      title: "world.4",
      items: [
        "vase",
        "mummy",
        "painter",
        "diamond"
      ]
    }
  ];
  var TASKS = [
    {
      id: "caught",
      base: 10,
      per: 1.2,
      coins: 90,
      xp: 80
    },
    {
      id: "level",
      base: 5,
      per: 0.8,
      coins: 100,
      xp: 90,
      max: true
    },
    {
      id: "early",
      base: 4,
      per: 0.6,
      coins: 90,
      xp: 80
    },
    {
      id: "streak",
      base: 4,
      per: 0.35,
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
      id: "whistles",
      base: 1,
      per: 0.25,
      coins: 90,
      xp: 80,
      from: 3
    },
    {
      id: "fast",
      base: 4,
      per: 0.5,
      coins: 90,
      xp: 80,
      from: 2
    },
    {
      id: "bosses",
      base: 1,
      per: 0.1,
      coins: 110,
      xp: 100,
      from: 4
    }
  ];
  var S = (s2, k) => s2.stats[k] || 0;
  var golds = (s2) => Object.values(s2.medals).filter((m) => m === 3).length;
  var album = (s2) => Object.keys(s2.album).length;
  var ACHIEVEMENTS = [
    {
      id: "case5",
      test: (s2) => s2.best.level >= 5,
      xp: 80
    },
    {
      id: "case10",
      test: (s2) => s2.best.level >= 10,
      xp: 200
    },
    {
      id: "case16",
      test: (s2) => s2.best.level >= 16,
      xp: 500
    },
    {
      id: "case25",
      test: (s2) => s2.best.level >= 25,
      xp: 900
    },
    {
      id: "caught50",
      test: (s2) => S(s2, "caught") >= 50,
      xp: 100
    },
    {
      id: "caught500",
      test: (s2) => S(s2, "caught") >= 500,
      xp: 350
    },
    {
      id: "caught2500",
      test: (s2) => S(s2, "caught") >= 2500,
      xp: 900
    },
    {
      id: "streak8",
      test: (s2) => (s2.peaks.streak || 0) >= 8,
      xp: 150
    },
    {
      id: "streak18",
      test: (s2) => (s2.peaks.streak || 0) >= 18,
      xp: 500
    },
    {
      id: "early50",
      test: (s2) => S(s2, "early") >= 50,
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
      id: "whistles25",
      test: (s2) => S(s2, "whistles") >= 25,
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
      id: "snoop",
      score: 2500,
      levels: 6,
      coins: 150
    },
    {
      id: "sleuth",
      score: 9e3,
      levels: 11,
      coins: 350
    },
    {
      id: "master",
      score: 24e3,
      levels: 17,
      coins: 800
    }
  ];
  var RIVAL_GROW = 1.5;
  var DAILY = {
    bot: "casual",
    share: 0.8,
    min: 800,
    max: 24e3,
    maxTime: 900,
    maxLevel: 20
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/meta/cosmetics.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/meta/save.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/i18n/kit-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/i18n/de.js
  var de_default = {
    ...kit_de_default,
    "title.play": "SPIELEN",
    "title.best": "Rekord {n} \xB7 Fall {s}",
    "title.first": "Wer war\u2019s?",
    "title.keys": "Mit der Maus klicken \xB7 oder Pfeiltasten, Leertaste, Enter",
    "set.c.lens": "Lupe",
    "set.c.plain": "Ohne Lupe",
    "set.c.note.lens": "Antippen klagt an. Halten und ziehen: Lupe.",
    "set.c.note.plain": "Angeklagt wird, wo du losl\xE4sst.",
    "choose.title": "NIMM EINS",
    "card.lv": "{n} von {m}",
    "card.clock": "Mehr Zeit",
    "card.clock.t": "Der Dieb braucht l\xE4nger zum Abhauen.",
    "card.notes": "Gespr\xE4chige Zeugen",
    "card.notes.t": "Hinweise kommen schneller.",
    "card.shoes": "Sonntagsbummel",
    "card.shoes.t": "Alle gehen langsamer.",
    "card.nose": "Gute Nase",
    "card.nose.t": "Zwei Unschuldige mehr scheiden sofort aus.",
    "card.pipe": "Laute Pfeife",
    "card.pipe.t": "Deine Trillerpfeife ist einen Fall fr\xFCher bereit.",
    "card.sorry": "Blumenstrau\xDF",
    "card.sorry.t": "Der erste Irrtum im Fall kostet kein Herz.",
    "card.cool": "K\xFChler Kopf",
    "card.cool.t": "Ein Irrtum beendet deine Serie nicht mehr.",
    "card.fame": "Titelseite",
    "card.fame.t": "Mehr Punkte f\xFCr alles.",
    "card.heart": "Ein Herz",
    "card.heart.t": "Ein Irrtum mehr ist erlaubt.",
    "offer.title.wrong": "FALSCH GERATEN!",
    "offer.title.escaped": "ENTWISCHT!",
    "offer.text": "Zur\xFCck im Dienst: 2 Herzen und eine volle Trillerpfeife.",
    "offer.yes": "Zur\xFCck in den Dienst",
    "over.wrong": "FALSCH GERATEN!",
    "over.escaped": "ENTWISCHT!",
    "over.level": "Gel\xF6st",
    "over.early": "Fr\xFCh",
    "over.streak": "Beste Serie",
    "daily.title": "Akte des Tages",
    "rival.name": "Fuchs Ferdi",
    "rival.short": "Ferdi",
    "rival.snoop": "Schn\xFCffler",
    "rival.sleuth": "Sp\xFCrnase",
    "rival.master": "Meisterdetektiv",
    "rival.starts": "Ferdi holt seinen Hut",
    "rival.out": "{r} kam bei {n} nicht weiter!",
    "rival.next": "Als N\xE4chstes: {x} mit {n}",
    "ban.rival": "FERDI GESCHLAGEN!",
    "world.0": "Marktplatz",
    "world.1": "Hauptbahnhof",
    "world.2": "Strandpromenade",
    "world.3": "Rummelplatz",
    "world.4": "Nachtmuseum",
    "medal.note": "L\xF6se die f\xFCnf F\xE4lle eines Ortes: Gold ohne Fehler, Silber mit einem.",
    "tab.album": "Gesucht",
    "album.count": "{n} von {m} gefasst",
    "news.find": "Gesucht und gefasst",
    "album.sausage": "Wurst-\u200BWilli",
    "album.carrot": "M\xF6hren-\u200BMax",
    "album.honey": "Honig-\u200BHans",
    "album.cheese": "K\xE4se-\u200BBaron",
    "album.ticket": "Fahrkarten-\u200BFred",
    "album.clock": "Uhren-\u200BUwe",
    "album.trunk": "Koffer-\u200BKarla",
    "album.whistle": "Pfeifen-\u200BPaul",
    "album.shell": "Muschel-\u200BMia",
    "album.icecream": "Eis-\u200BElla",
    "album.towel": "Handtuch-\u200BToni",
    "album.pearl": "Perlen-\u200BPeer",
    "album.candy": "Zucker-\u200BSusi",
    "album.ghost": "Geister-\u200BGerd",
    "album.bumper": "Scooter-\u200BBert",
    "album.prize": "Lose-\u200BPaula",
    "album.vase": "Vasen-\u200BViktor",
    "album.mummy": "Mumien-\u200BMoritz",
    "album.painter": "Graf Leinwand",
    "album.diamond": "Diamanten-\u200BDora",
    "slot.plume": "Federn",
    "slot.hat": "Hut",
    "slot.tie": "Krawatte",
    "slot.lens": "Lupe",
    "item.plume_brown": "Braun",
    "item.plume_grey": "Grau",
    "item.plume_snow": "Schnee",
    "item.plume_rust": "Rost",
    "item.plume_teal": "T\xFCrkis",
    "item.plume_plum": "Pflaume",
    "item.plume_night": "Mitternacht",
    "item.plume_rose": "Rose",
    "item.plume_gold": "Gold",
    "item.hat_sleuth": "Detektivm\xFCtze",
    "item.hat_none": "Ohne Hut",
    "item.hat_fedora": "Schlapphut",
    "item.hat_police": "Polizeihelm",
    "item.hat_beret": "Baskenm\xFCtze",
    "item.hat_bowler": "Melone",
    "item.hat_wizard": "Sternenhut",
    "item.hat_party": "Partyhut",
    "item.hat_crown": "Krone",
    "item.tie_red": "Rot",
    "item.tie_black": "Schwarz",
    "item.tie_stripes": "Streifen",
    "item.tie_dots": "Punkte",
    "item.tie_gold": "Gold",
    "item.lens_brass": "Messing",
    "item.lens_black": "Schwarz",
    "item.lens_red": "Rot",
    "item.lens_mint": "Minze",
    "item.lens_star": "Sternenhimmel",
    "item.lens_rainbow": "Regenbogen",
    "task.caught": "L\xF6se {n} F\xE4lle",
    "task.level": "Erreiche Fall {n}",
    "task.early": "L\xF6se {n} F\xE4lle vor dem letzten Hinweis",
    "task.streak": "{n} F\xE4lle in Folge ohne Fehler",
    "task.runs": "Spiele {n} Runden",
    "task.whistles": "Pfeif {n}-mal mit der Trillerpfeife",
    "task.fast": "L\xF6se {n} F\xE4lle blitzschnell",
    "task.bosses": "Entlarve Madame Elster {n}-mal",
    "ach.case5": "Fall 5 erreicht",
    "ach.case10": "Fall 10 erreicht",
    "ach.case16": "Fall 16 erreicht",
    "ach.case25": "Fall 25 erreicht",
    "ach.caught50": "50 F\xE4lle gel\xF6st",
    "ach.caught500": "500 F\xE4lle gel\xF6st",
    "ach.caught2500": "2.500 F\xE4lle gel\xF6st",
    "ach.streak8": "8 in Folge",
    "ach.streak18": "18 in Folge",
    "ach.early50": "50-mal fr\xFCh gel\xF6st",
    "ach.boss1": "Madame Elster entlarvt",
    "ach.boss20": "20-mal entlarvt",
    "ach.whistles25": "25-mal gepfiffen",
    "ach.album8": "8 Gesuchte gefasst",
    "ach.albumAll": "Alle Gesuchten gefasst",
    "ach.gold1": "Eine Goldmedaille",
    "ach.gold5": "Alle Goldmedaillen",
    "ach.streak7": "7 Tage in Folge",
    "ban.case": "FALL {n}",
    "ban.boss": "MADAME ELSTER!",
    "ban.boss.t": "Finde sie dreimal",
    "ban.stage": "NOCH {n}\xD7!",
    "ban.bossdone": "ENTLARVT!",
    "ban.caught": "GEFASST!",
    "ban.early": "Guter Riecher! +{n}",
    "ban.escaped": "ENTWISCHT!",
    "ban.rush": "Sto\xDFzeit",
    "ban.night": "Es wird dunkel",
    "ban.swap": "Verwandlungsk\xFCnstler",
    "ban.liar": "Ein Zeuge l\xFCgt",
    "ban.ready": "PFEIFE BEREIT!",
    "ban.ready.t": "Tipp auf die Eule",
    "ban.whistle": "STILLGESTANDEN!",
    "ban.back": "ZUR\xDCCK IM DIENST!",
    "pop.wrong": "ICH NICHT!",
    "pop.sorry": "VERZIEHEN!",
    "pop.rogue": "Gesucht und gefasst: {x}",
    "hud.case": "Fall {n}",
    "hud.liar": "1 L\xDCGT!",
    "tut.tap": "Der war\u2019s!",
    "hint.look": "Auf wen passt alles?",
    "hint.lens": "Halten und ziehen: Lupe",
    "hint.all": "Das war der letzte Hinweis!",
    "hint.swap": "Puff! Umgezogen!",
    "hint.whistle": "Pfeife: noch {n} F\xE4lle",
    "new.not": "Durchgestrichen",
    "new.not.t": "Das hat der Dieb NICHT.",
    "new.magpie": "Madame Elster",
    "new.magpie.t": "Die Meisterdiebin zieht sich zweimal um. Finde sie dreimal!",
    "new.rush": "Sto\xDFzeit",
    "new.rush.t": "Alle haben es eilig. Bleib dran!",
    "new.night": "Nacht",
    "new.night.t": "Dein Finger ist die Taschenlampe. Schau dich um!",
    "new.swap": "Verwandlungsk\xFCnstler",
    "new.swap.t": "Puff! Pl\xF6tzlich andere Kleider. Achte auf den Rauch!",
    "new.liar": "Ein Zeuge l\xFCgt",
    "new.liar.t": "Ein Hinweis ist falsch. Alle anderen passen auf den Dieb.",
    "tip.early": "Tipp: Wer vor dem letzten Hinweis zugreift, bekommt mehr Punkte.",
    "tip.lens": "Tipp: Halten und ziehen holt die Lupe heraus.",
    "tip.whistle": "Tipp: Heb dir die Pfeife f\xFCr Madame Elster auf."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/i18n/kit-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/i18n/en.js
  var en_default = {
    ...kit_en_default,
    "title.play": "PLAY",
    "title.best": "Best {n} \xB7 case {s}",
    "title.first": "Who was it?",
    "title.keys": "Click with the mouse \xB7 or arrow keys, space, enter",
    "set.c.lens": "Glass",
    "set.c.plain": "No glass",
    "set.c.note.lens": "Tap accuses. Hold and drag: magnifying glass.",
    "set.c.note.plain": "Whoever you let go on is accused.",
    "choose.title": "PICK ONE",
    "card.lv": "{n} of {m}",
    "card.clock": "More time",
    "card.clock.t": "The thief takes longer to get away.",
    "card.notes": "Chatty witnesses",
    "card.notes.t": "Clues come faster.",
    "card.shoes": "Sunday stroll",
    "card.shoes.t": "Everybody walks slower.",
    "card.nose": "Good nose",
    "card.nose.t": "Two more innocent people are ruled out at once.",
    "card.pipe": "Louder whistle",
    "card.pipe.t": "Your whistle is ready one case sooner.",
    "card.sorry": "Flowers",
    "card.sorry.t": "The first mistake of a case costs no heart.",
    "card.cool": "Cool head",
    "card.cool.t": "A mistake no longer ends your streak.",
    "card.fame": "Front page",
    "card.fame.t": "More points for everything.",
    "card.heart": "A heart",
    "card.heart.t": "One more mistake allowed.",
    "offer.title.wrong": "WRONG ONE!",
    "offer.title.escaped": "GOT AWAY!",
    "offer.text": "Back on duty: 2 hearts and a whistle ready to blow.",
    "offer.yes": "Back on duty",
    "over.wrong": "WRONG ONE!",
    "over.escaped": "GOT AWAY!",
    "over.level": "Solved",
    "over.early": "Early",
    "over.streak": "Best streak",
    "daily.title": "Case file of the day",
    "rival.name": "Freddie Fox",
    "rival.short": "Freddie",
    "rival.snoop": "snoop",
    "rival.sleuth": "sleuth",
    "rival.master": "mastermind",
    "rival.starts": "Freddie grabs his hat",
    "rival.out": "{r} got stuck at {n}!",
    "rival.next": "Next: {x} with {n}",
    "ban.rival": "FREDDIE BEATEN!",
    "world.0": "Market square",
    "world.1": "Main station",
    "world.2": "Beach walk",
    "world.3": "Funfair",
    "world.4": "Night museum",
    "medal.note": "Solve the five cases of a place: gold without a mistake, silver with one.",
    "tab.album": "Wanted",
    "album.count": "{n} of {m} caught",
    "news.find": "Wanted no more",
    "album.sausage": "Sausage Sid",
    "album.carrot": "Carrot Carl",
    "album.honey": "Honey Hank",
    "album.cheese": "Baron Brie",
    "album.ticket": "Ticket Tim",
    "album.clock": "Clock Claude",
    "album.trunk": "Trunk Trudy",
    "album.whistle": "Whistle Wes",
    "album.shell": "Shelly Shell",
    "album.icecream": "Cone Connie",
    "album.towel": "Towel Toni",
    "album.pearl": "Pearl Percy",
    "album.candy": "Candy Mandy",
    "album.ghost": "Ghost Gus",
    "album.bumper": "Bumper Bert",
    "album.prize": "Prize Paula",
    "album.vase": "Vase Vince",
    "album.mummy": "Mummy Max",
    "album.painter": "Count Canvas",
    "album.diamond": "Diamond Di",
    "slot.plume": "Feathers",
    "slot.hat": "Hat",
    "slot.tie": "Tie",
    "slot.lens": "Glass",
    "item.plume_brown": "Brown",
    "item.plume_grey": "Grey",
    "item.plume_snow": "Snowy",
    "item.plume_rust": "Rust",
    "item.plume_teal": "Teal",
    "item.plume_plum": "Plum",
    "item.plume_night": "Midnight",
    "item.plume_rose": "Rose",
    "item.plume_gold": "Gold",
    "item.hat_sleuth": "Sleuth cap",
    "item.hat_none": "No hat",
    "item.hat_fedora": "Fedora",
    "item.hat_police": "Police helmet",
    "item.hat_beret": "Beret",
    "item.hat_bowler": "Bowler",
    "item.hat_wizard": "Star hat",
    "item.hat_party": "Party hat",
    "item.hat_crown": "Crown",
    "item.tie_red": "Red",
    "item.tie_black": "Black",
    "item.tie_stripes": "Stripes",
    "item.tie_dots": "Dots",
    "item.tie_gold": "Gold",
    "item.lens_brass": "Brass",
    "item.lens_black": "Black",
    "item.lens_red": "Red",
    "item.lens_mint": "Mint",
    "item.lens_star": "Night sky",
    "item.lens_rainbow": "Rainbow",
    "task.caught": "Solve {n} cases",
    "task.level": "Reach case {n}",
    "task.early": "Solve {n} cases before the last clue",
    "task.streak": "{n} cases in a row without a mistake",
    "task.runs": "Play {n} rounds",
    "task.whistles": "Blow the whistle {n} times",
    "task.fast": "Solve {n} cases in a flash",
    "task.bosses": "Unmask Madame Magpie {n} times",
    "ach.case5": "Reach case 5",
    "ach.case10": "Reach case 10",
    "ach.case16": "Reach case 16",
    "ach.case25": "Reach case 25",
    "ach.caught50": "50 cases solved",
    "ach.caught500": "500 cases solved",
    "ach.caught2500": "2,500 cases solved",
    "ach.streak8": "8 in a row",
    "ach.streak18": "18 in a row",
    "ach.early50": "50 solved early",
    "ach.boss1": "Unmask Madame Magpie",
    "ach.boss20": "Unmask her 20 times",
    "ach.whistles25": "25 whistles",
    "ach.album8": "8 wanted thieves",
    "ach.albumAll": "All wanted thieves",
    "ach.gold1": "A gold medal",
    "ach.gold5": "All gold medals",
    "ach.streak7": "7 days in a row",
    "ban.case": "CASE {n}",
    "ban.boss": "MADAME MAGPIE!",
    "ban.boss.t": "Find her three times",
    "ban.stage": "{n} MORE!",
    "ban.bossdone": "UNMASKED!",
    "ban.caught": "GOT YOU!",
    "ban.early": "Early hunch! +{n}",
    "ban.escaped": "GOT AWAY!",
    "ban.rush": "Rush hour",
    "ban.night": "It gets dark",
    "ban.swap": "Quick-change artist",
    "ban.liar": "One witness lies",
    "ban.ready": "WHISTLE READY!",
    "ban.ready.t": "Tap the owl",
    "ban.whistle": "NOBODY MOVE!",
    "ban.back": "BACK ON DUTY!",
    "pop.wrong": "NOT ME!",
    "pop.sorry": "FORGIVEN!",
    "pop.rogue": "Wanted no more: {x}",
    "hud.case": "Case {n}",
    "hud.liar": "1 LIES!",
    "tut.tap": "That\u2019s the one!",
    "hint.look": "Who fits all the clues?",
    "hint.lens": "Hold and drag: magnifying glass",
    "hint.all": "That was the last clue!",
    "hint.swap": "Poof! Changed clothes!",
    "hint.whistle": "Whistle: {n} cases to go",
    "new.not": "Crossed out",
    "new.not.t": "The thief does NOT have this.",
    "new.magpie": "Madame Magpie",
    "new.magpie.t": "The master thief changes clothes twice. Find her three times!",
    "new.rush": "Rush hour",
    "new.rush.t": "Everybody hurries. Keep your eyes on them!",
    "new.night": "Night",
    "new.night.t": "Your finger is the torch. Look around!",
    "new.swap": "Quick-change artist",
    "new.swap.t": "Poof! Suddenly new clothes. Watch for the smoke!",
    "new.liar": "One witness lies",
    "new.liar.t": "One clue is wrong. The thief fits all the others.",
    "tip.early": "Tip: accuse before the last clue for extra points.",
    "tip.lens": "Tip: hold and drag to use the magnifying glass.",
    "tip.whistle": "Tip: save the whistle for Madame Magpie."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/render/palette.js
  var INK = "#1d1a24";
  var PAPER = "#f6ecd6";
  var RED = "#e2362b";
  var WORLD = {
    market: {
      ground: "#efe2c4",
      dot: "#d8c49a",
      spot: "#e2362b",
      deco: "#cbb488",
      night: "18,16,48"
    },
    station: {
      ground: "#e2e4e0",
      dot: "#bfc5c2",
      spot: "#2a6fb8",
      deco: "#a9b2b0",
      night: "12,18,44"
    },
    beach: {
      ground: "#f8e6b4",
      dot: "#e4c47c",
      spot: "#12989a",
      deco: "#d8b468",
      night: "10,24,50"
    },
    fair: {
      ground: "#f3dcd6",
      dot: "#dcb0a8",
      spot: "#a83a9a",
      deco: "#d09c94",
      night: "30,12,48"
    },
    museum: {
      ground: "#e4dcea",
      dot: "#c0b2cc",
      spot: "#6a4ab8",
      deco: "#ac9cbc",
      night: "20,12,44"
    }
  };
  var COAT = {
    red: [
      "#ea4335",
      "#b82a20"
    ],
    blue: [
      "#3f86ea",
      "#2458b0"
    ],
    green: [
      "#3fae5a",
      "#237a3a"
    ],
    yellow: [
      "#f9c22e",
      "#cf9410"
    ],
    purple: [
      "#9a5ad8",
      "#6c34a6"
    ]
  };
  var FUR = {
    cat: [
      "#f3a04c",
      "#fff0d8"
    ],
    rabbit: [
      "#fbfaf6",
      "#ffd6dc"
    ],
    pig: [
      "#ffaebd",
      "#f27d96"
    ],
    frog: [
      "#7fcf57",
      "#d6f2a8"
    ],
    bear: [
      "#9a6540",
      "#dcb08a"
    ],
    mouse: [
      "#a9b0bf",
      "#f4c2cc"
    ]
  };
  var PLUME = {
    brown: [
      "#9a6a40",
      "#6e4626",
      "#ecd2a8"
    ],
    grey: [
      "#8c93a4",
      "#626878",
      "#e8ebf2"
    ],
    snow: [
      "#f4f6fa",
      "#c4ccd8",
      "#ffffff"
    ],
    rust: [
      "#cf6432",
      "#98421c",
      "#ffd8b0"
    ],
    teal: [
      "#2f9c98",
      "#1b6c6c",
      "#c8f4e8"
    ],
    plum: [
      "#8a4a9a",
      "#5e2c6c",
      "#f0d0f4"
    ],
    night: [
      "#3a3c74",
      "#22234a",
      "#b8bcf4"
    ],
    rose: [
      "#f48ab0",
      "#c4587e",
      "#ffe6ee"
    ],
    gold: [
      "#f2bc34",
      "#b8821a",
      "#fff2c0"
    ]
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/core/data.js
  var STEP = 1 / 60;
  var FIELD = {
    w: 10,
    h: 13,
    edge: 0.6
  };
  var LOOKS = {
    animal: [
      "cat",
      "rabbit",
      "pig",
      "frog",
      "bear",
      "mouse"
    ],
    hat: [
      "none",
      "top",
      "cap",
      "beanie",
      "straw"
    ],
    coat: [
      "red",
      "blue",
      "green",
      "yellow",
      "purple"
    ],
    face: [
      "none",
      "glasses",
      "moustache",
      "scarf"
    ],
    item: [
      "none",
      "balloon",
      "umbrella",
      "case"
    ]
  };
  var KEYS = Object.keys(LOOKS);
  var HEARTS = {
    start: 3,
    max: 5
  };
  var CASE = {
    boss: 5,
    people: (n) => Math.min(36, Math.round(6 + 1.7 * (n - 1))),
    clues: (n) => Math.min(5, 2 + Math.floor(n / 3)),
    time: (n) => 25 / (1 + 0.05 * (n - 1) + 4e-3 * (n - 1) ** 2),
    every: (n) => 2.1 / (1 + 0.045 * (n - 1) + 4e-3 * (n - 1) ** 2),
    speed: (n) => 0.55 + 0.045 * Math.min(20, n - 1),
    decoys: (n) => Math.min(0.7, 0.03 * (n - 1)),
    not: 3,
    rush: 6,
    night: 7,
    swap: 8,
    liar: 9,
    mix: 11,
    stages: 3
  };
  var WHISTLE = {
    need: 4,
    time: 4
  };
  var SCORE = {
    case: 100,
    time: 120,
    early: 70,
    stage: 120,
    boss: 500,
    streak: 0.12,
    streakMax: 25,
    factor: 0.13
  };
  var caseFactor = (n) => 1 + SCORE.factor * (n - 1);
  var CARDS = {
    clock: {
      max: 4,
      by: 0.13
    },
    notes: {
      max: 3,
      by: 0.2
    },
    shoes: {
      max: 3,
      by: 0.22
    },
    nose: {
      max: 4,
      by: 2
    },
    pipe: {
      max: 2,
      by: 1
    },
    sorry: {
      max: 1,
      by: 1
    },
    cool: {
      max: 1,
      by: 1
    },
    fame: {
      max: 4,
      by: 0.16
    },
    heart: {
      max: 9,
      by: 1
    }
  };
  var cardAfter = (n) => n % 5 === 2 || n % 5 === 0;
  var TIME = {
    intro: 1.1,
    caught: 1.7,
    escaped: 1.8,
    over: 1.3,
    stage: 0.8
  };
  var STARS = [
    6e-3,
    0.05,
    0.15,
    0.36
  ];

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/render/figures.js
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
  function box(c, x, y, w, h, r = 0.06) {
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
  var dot = (c, x, y, r, col = INK) => {
    ell(c, x, y, r);
    c.fillStyle = col;
    c.fill();
  };
  function drawHead(c, a, o = {}) {
    const [f, g] = FUR[a], { mood = "", mask = false } = o;
    if (a === "cat") for (const s2 of [
      -1,
      1
    ]) {
      poly(c, [
        [
          s2 * 0.1,
          -0.26
        ],
        [
          s2 * 0.36,
          -0.56
        ],
        [
          s2 * 0.38,
          -0.08
        ]
      ]);
      paint(c, f);
      poly(c, [
        [
          s2 * 0.22,
          -0.27
        ],
        [
          s2 * 0.32,
          -0.42
        ],
        [
          s2 * 0.33,
          -0.18
        ]
      ]);
      paint(c, "#ff9a9a", null);
    }
    if (a === "rabbit") for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.25, -0.52, 0.11, 0.36, s2 * 0.32);
      paint(c, f);
      ell(c, s2 * 0.25, -0.5, 0.05, 0.25, s2 * 0.32);
      paint(c, g, null);
    }
    if (a === "pig") for (const s2 of [
      -1,
      1
    ]) {
      poly(c, [
        [
          s2 * 0.12,
          -0.3
        ],
        [
          s2 * 0.42,
          -0.44
        ],
        [
          s2 * 0.36,
          -0.08
        ]
      ]);
      paint(c, g);
    }
    if (a === "bear") for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.29, -0.26, 0.15);
      paint(c, f);
      ell(c, s2 * 0.29, -0.26, 0.07);
      paint(c, g, null);
    }
    if (a === "mouse") for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.37, -0.22, 0.23);
      paint(c, f);
      ell(c, s2 * 0.37, -0.22, 0.13);
      paint(c, g, null);
    }
    if (a === "frog") for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.2, -0.29, 0.16);
      paint(c, f);
    }
    ell(c, 0, 0, a === "frog" || a === "pig" ? 0.41 : 0.37, 0.35);
    paint(c, f);
    if (a === "frog") {
      ell(c, 0, 0.13, 0.31, 0.17);
      paint(c, g, null);
    }
    if (a === "bear") {
      ell(c, 0, 0.12, 0.19, 0.15);
      paint(c, g, null);
    }
    if (a === "cat") {
      ell(c, 0, 0.14, 0.2, 0.13);
      paint(c, g, null);
      for (const s2 of [
        -1,
        1
      ]) for (const y of [
        0.08,
        0.17
      ]) line(c, [
        [
          s2 * 0.2,
          y + 0.02
        ],
        [
          s2 * 0.42,
          y - 0.02
        ]
      ], INK, 0.025);
      for (const x of [
        -0.09,
        0,
        0.09
      ]) line(c, [
        [
          x,
          -0.33
        ],
        [
          x * 0.8,
          -0.22
        ]
      ], "#c06a20", 0.05);
    }
    const ey = a === "frog" ? -0.29 : -0.05, ex = a === "frog" ? 0.2 : 0.15;
    if (mask) {
      box(c, -0.36, -0.17, 0.72, 0.24, 0.1);
      paint(c, INK, null);
    }
    for (const s2 of [
      -1,
      1
    ]) {
      if (mood === "happy") {
        c.beginPath();
        c.arc(s2 * ex, ey + 0.02, 0.07, Math.PI * 1.1, Math.PI * 1.9);
        paint(c, null, INK, 0.05);
        continue;
      }
      if (a === "frog" || mask) {
        dot(c, s2 * ex, ey, 0.1, "#fff");
        dot(c, s2 * ex, ey, 0.055);
      } else {
        dot(c, s2 * ex, ey, 0.06);
        dot(c, s2 * ex - 0.02, ey - 0.02, 0.02, "#fff");
      }
      if (mood === "angry") line(c, [
        [
          s2 * (ex + 0.1),
          ey - 0.16
        ],
        [
          s2 * (ex - 0.07),
          ey - 0.09
        ]
      ], INK, 0.055);
    }
    if (a === "pig") {
      ell(c, 0, 0.1, 0.15, 0.11);
      paint(c, g);
      for (const s2 of [
        -1,
        1
      ]) dot(c, s2 * 0.055, 0.1, 0.028);
    } else if (a !== "frog") {
      ell(c, 0, a === "mouse" ? 0.1 : 0.08, a === "bear" ? 0.075 : 0.05, a === "bear" ? 0.055 : 0.04);
      paint(c, a === "bear" ? INK : "#f0607a", INK, 0.025);
    }
    if (a === "rabbit") {
      box(c, -0.055, 0.15, 0.11, 0.1, 0.02);
      paint(c, "#fff", INK, 0.025);
    }
    c.beginPath();
    if (mood === "angry") c.arc(0, 0.29, 0.07, Math.PI * 1.15, Math.PI * 1.85);
    else c.arc(0, a === "frog" ? 0.06 : 0.13, a === "frog" ? 0.18 : 0.08, 0.35, Math.PI - 0.35);
    if (a !== "rabbit" || mood === "angry") paint(c, null, INK, 0.035);
  }
  function drawHat(c, k) {
    if (k === "top") {
      ell(c, 0, -0.27, 0.42, 0.09);
      paint(c, "#33303e");
      poly(c, [
        [
          -0.25,
          -0.28
        ],
        [
          -0.28,
          -0.74
        ],
        [
          0.28,
          -0.74
        ],
        [
          0.25,
          -0.28
        ]
      ]);
      paint(c, "#33303e");
      poly(c, [
        [
          -0.255,
          -0.31
        ],
        [
          -0.262,
          -0.43
        ],
        [
          0.262,
          -0.43
        ],
        [
          0.255,
          -0.31
        ]
      ]);
      paint(c, RED, null);
    }
    if (k === "cap") {
      c.beginPath();
      c.ellipse(0, -0.24, 0.35, 0.28, 0, Math.PI, 0);
      c.closePath();
      paint(c, "#2a6fd8");
      c.beginPath();
      c.ellipse(0.24, -0.23, 0.32, 0.085, 0.06, 0, T);
      paint(c, "#1c4fa0");
      dot(c, 0, -0.52, 0.045, "#fff");
    }
    if (k === "beanie") {
      c.beginPath();
      c.moveTo(-0.34, -0.2);
      c.bezierCurveTo(-0.34, -0.68, 0.34, -0.68, 0.34, -0.2);
      c.closePath();
      paint(c, "#1fae98");
      box(c, -0.37, -0.31, 0.74, 0.15, 0.06);
      paint(c, "#fff");
      ell(c, 0, -0.62, 0.12);
      paint(c, "#fff");
    }
    if (k === "straw") {
      ell(c, 0, -0.24, 0.55, 0.13);
      paint(c, "#f6d77a");
      c.beginPath();
      c.ellipse(0, -0.26, 0.29, 0.26, 0, Math.PI, 0);
      c.closePath();
      paint(c, "#f6d77a");
      poly(c, [
        [
          -0.285,
          -0.27
        ],
        [
          -0.275,
          -0.36
        ],
        [
          0.275,
          -0.36
        ],
        [
          0.285,
          -0.27
        ]
      ]);
      paint(c, "#e2362b", null);
    }
  }
  function drawFace(c, k) {
    if (k === "glasses") {
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.16, -0.05, 0.14);
        paint(c, "rgba(190,235,255,0.75)", INK, 0.06);
      }
      line(c, [
        [
          -0.03,
          -0.06
        ],
        [
          0.03,
          -0.06
        ]
      ], INK, 0.06);
    }
    if (k === "moustache") {
      c.beginPath();
      c.moveTo(0, 0.13);
      c.bezierCurveTo(0.12, 0.05, 0.22, 0.12, 0.36, 0.05);
      c.bezierCurveTo(0.34, 0.25, 0.12, 0.29, 0, 0.19);
      c.bezierCurveTo(-0.12, 0.29, -0.34, 0.25, -0.36, 0.05);
      c.bezierCurveTo(-0.22, 0.12, -0.12, 0.05, 0, 0.13);
      c.closePath();
      paint(c, "#4a2c1c", INK, 0.03);
    }
    if (k === "scarf") {
      box(c, -0.36, 0.24, 0.72, 0.18, 0.09);
      paint(c, "#fff");
      for (const x of [
        -0.2,
        0,
        0.2
      ]) {
        poly(c, [
          [
            x - 0.05,
            0.26
          ],
          [
            x + 0.05,
            0.26
          ],
          [
            x + 0.02,
            0.4
          ],
          [
            x - 0.08,
            0.4
          ]
        ]);
        paint(c, RED, null);
      }
      box(c, 0.1, 0.34, 0.17, 0.34, 0.05);
      paint(c, "#fff");
      box(c, 0.12, 0.46, 0.13, 0.07, 0.01);
      paint(c, RED, null);
      box(c, 0.12, 0.58, 0.13, 0.06, 0.01);
      paint(c, RED, null);
    }
  }
  function drawItem(c, k) {
    if (k === "balloon") {
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(0.12, -0.35, 0.05, -0.62);
      paint(c, null, INK, 0.03);
      poly(c, [
        [
          0,
          -0.58
        ],
        [
          0.1,
          -0.58
        ],
        [
          0.05,
          -0.68
        ]
      ]);
      paint(c, "#ff5aa0", INK, 0.03);
      ell(c, 0.05, -0.9, 0.22, 0.26);
      paint(c, "#ff6fae");
      ell(c, -0.02, -1, 0.05, 0.08, 0.5);
      paint(c, "#fff", null);
    }
    if (k === "umbrella") {
      c.beginPath();
      c.moveTo(0, 0.02);
      c.lineTo(0, -0.14);
      c.arc(0.07, -0.14, 0.07, Math.PI, 0);
      paint(c, null, INK, 0.1);
      c.beginPath();
      c.moveTo(0, 0.02);
      c.lineTo(0, -0.14);
      c.arc(0.07, -0.14, 0.07, Math.PI, 0);
      paint(c, null, "#e8a83a", 0.05);
      poly(c, [
        [
          -0.12,
          0
        ],
        [
          0.12,
          0
        ],
        [
          0.02,
          0.5
        ],
        [
          -0.02,
          0.5
        ]
      ]);
      paint(c, "#16b0b4");
      line(c, [
        [
          0,
          0.03
        ],
        [
          0,
          0.4
        ]
      ], "#0b7a80", 0.035);
    }
    if (k === "case") {
      c.beginPath();
      c.arc(0, 0.04, 0.09, Math.PI, 0);
      paint(c, null, INK, 0.06);
      box(c, -0.24, 0.05, 0.48, 0.34, 0.06);
      paint(c, "#a8683a");
      for (const x of [
        -0.13,
        0.13
      ]) line(c, [
        [
          x,
          0.06
        ],
        [
          x,
          0.38
        ]
      ], "#6c3c1a", 0.05);
      box(c, -0.05, 0.16, 0.1, 0.08, 0.02);
      paint(c, "#ffd23f", INK, 0.025);
    }
  }
  function pattern(c, k, y0, y1) {
    c.fillStyle = "rgba(255,255,255,0.5)";
    if (k === "blue") for (let y = y0 + 0.08; y < y1; y += 0.17) c.fillRect(-0.6, y, 1.2, 0.07);
    if (k === "green") for (let i = 0, y = y0 + 0.08; y < y1; y += 0.14, i++) for (let x = -0.5 + i % 2 * 0.09; x < 0.5; x += 0.18) {
      ell(c, x, y, 0.04);
      c.fill();
    }
    if (k === "purple") for (let i = 0, y = y0; y < y1; y += 0.13, i++) for (let x = -0.52 + i % 2 * 0.13; x < 0.5; x += 0.26) c.fillRect(x, y, 0.13, 0.13);
    if (k === "yellow") {
      c.strokeStyle = "rgba(160,90,0,0.55)";
      c.lineWidth = 0.05;
      for (let x = -0.4; x < 0.5; x += 0.2) {
        c.beginPath();
        c.moveTo(x, y0);
        c.lineTo(x, y1);
        c.stroke();
      }
    }
  }
  function drawCoat(c, k, y = 0) {
    const shape = () => {
      c.beginPath();
      c.moveTo(-0.17, y - 0.62);
      c.lineTo(0.17, y - 0.62);
      c.quadraticCurveTo(0.34, y - 0.5, 0.38, y);
      c.quadraticCurveTo(0, y + 0.08, -0.38, y);
      c.quadraticCurveTo(-0.34, y - 0.5, -0.17, y - 0.62);
      c.closePath();
    };
    shape();
    paint(c, COAT[k][0], null);
    c.save();
    shape();
    c.clip();
    pattern(c, k, y - 0.62, y + 0.08);
    c.restore();
    shape();
    paint(c, null);
    line(c, [
      [
        0,
        y - 0.6
      ],
      [
        0,
        y + 0.03
      ]
    ], INK, 0.03);
    for (const q of [
      -0.42,
      -0.24
    ]) dot(c, 0.07, y + q, 0.03);
  }
  function drawPerson(c, look, o = {}) {
    const by = -0.14;
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.36, by - 0.3, 0.09, 0.2, s2 * -0.35);
      paint(c, COAT[look.coat][1]);
    }
    drawCoat(c, look.coat, by);
    if (look.item !== "balloon") {
      c.save();
      c.translate(0.44, by - 0.14);
      drawItem(c, look.item);
      c.restore();
    }
    dot(c, 0.42, by - 0.14, 0.075, INK);
    dot(c, 0.42, by - 0.14, 0.05, FUR[look.animal][0]);
    c.save();
    c.translate(0, by - 0.88);
    if (look.face === "scarf") {
      drawHead(c, look.animal, o);
      drawFace(c, "scarf");
    } else {
      drawHead(c, look.animal, o);
      drawFace(c, look.face);
    }
    drawHat(c, look.hat);
    c.restore();
    if (look.item === "balloon") {
      c.save();
      c.translate(0.46, by - 0.14);
      drawItem(c, "balloon");
      c.restore();
    }
  }
  function drawLegs(c, step, moving) {
    for (const s2 of [
      -1,
      1
    ]) {
      const u = moving ? Math.sin(step + (s2 > 0 ? Math.PI : 0)) : 0;
      line(c, [
        [
          s2 * 0.13,
          -0.18
        ],
        [
          s2 * 0.13 + u * 0.1,
          -0.03 - Math.max(0, u) * 0.07
        ]
      ], INK, 0.11);
      ell(c, s2 * 0.13 + u * 0.1 + 0.03, -0.02 - Math.max(0, u) * 0.07, 0.1, 0.05);
      c.fillStyle = INK;
      c.fill();
    }
  }
  function drawClue(c, clue) {
    const v = clue.value;
    c.save();
    if (clue.key === "animal") {
      c.translate(0, v === "rabbit" ? 0.24 : 0.07);
      c.scale(v === "mouse" ? 0.88 : 0.95, v === "mouse" ? 0.88 : 0.95);
      drawHead(c, v);
    }
    if (clue.key === "hat") {
      c.translate(0, v === "cap" ? 0.42 : v === "straw" ? 0.38 : 0.52);
      c.scale(1.05, 1.05);
      drawHat(c, v);
    }
    if (clue.key === "coat") {
      c.translate(0, 0.33);
      c.scale(1.15, 1.15);
      drawCoat(c, v, 0);
    }
    if (clue.key === "face") {
      c.scale(1.2, 1.2);
      c.translate(0, v === "glasses" ? 0.05 : v === "scarf" ? -0.42 : -0.15);
      drawFace(c, v);
    }
    if (clue.key === "item") {
      c.translate(v === "balloon" ? -0.05 : 0, v === "balloon" ? 0.45 : v === "umbrella" ? -0.18 : -0.22);
      c.scale(v === "umbrella" ? 1.25 : v === "case" ? 1.35 : 0.8, v === "umbrella" ? 1.25 : v === "case" ? 1.35 : 0.8);
      if (v === "umbrella") c.rotate(0.25);
      drawItem(c, v);
    }
    c.restore();
    if (clue.not) for (const [w, col] of [
      [
        0.19,
        INK
      ],
      [
        0.11,
        RED
      ]
    ]) {
      ell(c, 0, 0, 0.5);
      paint(c, null, col, w);
      line(c, [
        [
          -0.35,
          0.35
        ],
        [
          0.35,
          -0.35
        ]
      ], col, w);
    }
  }
  function drawOwl(c, o = {}) {
    const { look = {}, t: t2 = 0, mood = "", gaze = [
      0,
      0
    ], bust = false } = o, P = PLUME[look.plume] || PLUME.brown, blink = t2 % 3.4 < 0.12, b = Math.sin(t2 * 2.4) * 0.012;
    c.save();
    c.scale(1 + b, 1 - b);
    if (!bust) for (const s2 of [
      -1,
      1
    ]) {
      line(c, [
        [
          s2 * 0.15,
          0.66
        ],
        [
          s2 * 0.15,
          0.78
        ]
      ], "#e8a03a", 0.09);
    }
    ell(c, 0, 0.22, 0.5, 0.52);
    paint(c, P[0]);
    ell(c, 0, 0.36, 0.33, 0.36);
    paint(c, P[2], null);
    for (const [x, y] of [
      [
        -0.13,
        0.34
      ],
      [
        0.13,
        0.34
      ],
      [
        0,
        0.46
      ],
      [
        -0.17,
        0.56
      ],
      [
        0.17,
        0.56
      ]
    ]) {
      c.beginPath();
      c.arc(x, y, 0.06, 0.2, Math.PI - 0.2);
      paint(c, null, P[1], 0.035);
    }
    for (const s2 of [
      -1,
      1
    ]) {
      poly(c, [
        [
          s2 * 0.16,
          -0.46
        ],
        [
          s2 * 0.46,
          -0.72
        ],
        [
          s2 * 0.48,
          -0.26
        ]
      ]);
      paint(c, P[1]);
    }
    ell(c, 0, -0.2, 0.52, 0.42);
    paint(c, P[0]);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.21, -0.19, 0.225);
      paint(c, P[2], P[1], 0.04);
      if (mood === "happy" || blink) {
        c.beginPath();
        c.arc(s2 * 0.21, -0.17, 0.12, Math.PI * 1.1, Math.PI * 1.9);
        paint(c, null, INK, 0.06);
      } else {
        ell(c, s2 * 0.21, -0.19, 0.155);
        paint(c, "#ffd84a", INK, 0.035);
        dot(c, s2 * 0.21 + gaze[0] * 0.05, -0.19 + gaze[1] * 0.05, 0.085);
        dot(c, s2 * 0.21 - 0.03 + gaze[0] * 0.05, -0.23 + gaze[1] * 0.05, 0.03, "#fff");
      }
      if (mood === "worried") line(c, [
        [
          s2 * 0.36,
          -0.36
        ],
        [
          s2 * 0.1,
          -0.45
        ]
      ], INK, 0.06);
    }
    poly(c, [
      [
        -0.075,
        -0.1
      ],
      [
        0.075,
        -0.1
      ],
      [
        0,
        0.06
      ]
    ]);
    paint(c, "#f0a030");
    const nat = NATIONS[look.tie], C = nat ? nat.slice(1) : {
      red: [
        RED
      ],
      black: [
        "#33303e"
      ],
      stripes: [
        "#2a6fd8",
        "#ffffff"
      ],
      dots: [
        "#12989a"
      ],
      gold: [
        "#ffd23f"
      ]
    }[look.tie] || [
      RED
    ];
    const tie = () => {
      poly(c, [
        [
          -0.07,
          0.12
        ],
        [
          0.07,
          0.12
        ],
        [
          0.12,
          0.42
        ],
        [
          0,
          0.54
        ],
        [
          -0.12,
          0.42
        ]
      ]);
    };
    c.save();
    tie();
    c.clip();
    const n = nat ? C.length : C.length > 1 ? 6 : 1;
    for (let i = 0; i < n; i++) {
      c.fillStyle = C[i % C.length];
      if (nat && nat[0] === "v") c.fillRect(-0.12 + i * 0.24 / n, 0.1, 0.24 / n + 0.01, 0.46);
      else c.fillRect(-0.2, 0.1 + i * 0.44 / n, 0.4, 0.44 / n + 0.01);
    }
    if (look.tie === "dots") for (const [x, y] of [
      [
        0,
        0.2
      ],
      [
        -0.05,
        0.31
      ],
      [
        0.05,
        0.31
      ],
      [
        0,
        0.42
      ]
    ]) dot(c, x, y, 0.025, "#fff");
    c.restore();
    tie();
    paint(c, null, INK, 0.04);
    hat(c, look.hat, t2);
    const G = LENSES[look.lens] || LENSES.brass;
    c.save();
    c.translate(0.56, 0.2 + Math.sin(t2 * 2.4) * 0.02);
    c.rotate(0.35);
    line(c, [
      [
        0,
        0.2
      ],
      [
        0,
        0.46
      ]
    ], INK, 0.15);
    line(c, [
      [
        0,
        0.2
      ],
      [
        0,
        0.46
      ]
    ], G.at(-1), 0.09);
    ell(c, 0, 0, 0.22);
    paint(c, "rgba(215,242,255,0.85)", INK, 0.13);
    if (G.length > 2) G.forEach((q, i) => {
      c.beginPath();
      c.arc(0, 0, 0.22, i * T / G.length, (i + 1) * T / G.length);
      c.strokeStyle = q;
      c.lineWidth = 0.08;
      c.lineCap = "butt";
      c.stroke();
    });
    else {
      ell(c, 0, 0, 0.22);
      paint(c, null, G[0], 0.08);
    }
    line(c, [
      [
        -0.09,
        -0.06
      ],
      [
        -0.02,
        -0.12
      ]
    ], "#fff", 0.05);
    c.restore();
    ell(c, 0.46, 0.34, 0.12, 0.25, -0.5);
    paint(c, P[1]);
    ell(c, -0.48, 0.26, 0.12, 0.3, 0.3);
    paint(c, P[1]);
    c.restore();
  }
  function hat(c, k, t2) {
    if (k === "sleuth") {
      c.beginPath();
      c.ellipse(0, -0.44, 0.43, 0.35, 0, Math.PI, 0);
      c.closePath();
      paint(c, "#c08a4a");
      for (const x of [
        -0.22,
        0,
        0.22
      ]) line(c, [
        [
          x,
          -0.46
        ],
        [
          x * 0.7,
          -0.75
        ]
      ], "#8a5a28", 0.045);
      line(c, [
        [
          -0.36,
          -0.58
        ],
        [
          0.36,
          -0.58
        ]
      ], "#8a5a28", 0.045);
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.4, -0.42, 0.2, 0.075, s2 * 0.3);
        paint(c, "#a8743a");
      }
      ell(c, 0, -0.8, 0.06);
      paint(c, RED);
    }
    if (k === "fedora") {
      ell(c, 0, -0.44, 0.62, 0.12);
      paint(c, "#5a5462");
      poly(c, [
        [
          -0.33,
          -0.46
        ],
        [
          -0.27,
          -0.84
        ],
        [
          0,
          -0.76
        ],
        [
          0.27,
          -0.84
        ],
        [
          0.33,
          -0.46
        ]
      ]);
      paint(c, "#5a5462");
      poly(c, [
        [
          -0.33,
          -0.48
        ],
        [
          -0.31,
          -0.59
        ],
        [
          0.31,
          -0.59
        ],
        [
          0.33,
          -0.48
        ]
      ]);
      paint(c, INK, null);
    }
    if (k === "police") {
      c.beginPath();
      c.ellipse(0, -0.44, 0.38, 0.48, 0, Math.PI, 0);
      c.closePath();
      paint(c, "#24386a");
      box(c, -0.42, -0.5, 0.84, 0.11, 0.04);
      paint(c, INK);
      star(c, 0, -0.68, 0.13);
      paint(c, "#ffd23f", INK, 0.03);
    }
    if (k === "beret") {
      ell(c, -0.08, -0.57, 0.46, 0.17, -0.12);
      paint(c, RED);
      line(c, [
        [
          -0.08,
          -0.72
        ],
        [
          -0.04,
          -0.82
        ]
      ], INK, 0.06);
    }
    if (k === "bowler") {
      ell(c, 0, -0.44, 0.5, 0.1);
      paint(c, "#33303e");
      c.beginPath();
      c.ellipse(0, -0.46, 0.33, 0.35, 0, Math.PI, 0);
      c.closePath();
      paint(c, "#33303e");
      poly(c, [
        [
          -0.33,
          -0.48
        ],
        [
          -0.31,
          -0.57
        ],
        [
          0.31,
          -0.57
        ],
        [
          0.33,
          -0.48
        ]
      ]);
      paint(c, "#8a5ad8", null);
    }
    if (k === "wizard") {
      ell(c, 0, -0.44, 0.56, 0.12);
      paint(c, "#4a3aa8");
      poly(c, [
        [
          -0.33,
          -0.47
        ],
        [
          0.16,
          -1.2
        ],
        [
          0.33,
          -0.47
        ]
      ]);
      paint(c, "#4a3aa8");
      star(c, 0.02, -0.66, 0.1);
      paint(c, "#ffd23f", null);
      star(c, 0.12, -0.9, 0.06);
      paint(c, "#ffd23f", null);
    }
    if (k === "party") {
      poly(c, [
        [
          -0.25,
          -0.5
        ],
        [
          0.25,
          -0.5
        ],
        [
          0.04,
          -1.08
        ]
      ]);
      paint(c, "#ffd23f");
      for (const [x, y] of [
        [
          -0.08,
          -0.6
        ],
        [
          0.1,
          -0.67
        ],
        [
          0.02,
          -0.86
        ]
      ]) dot(c, x, y, 0.05, RED);
      ell(c, 0.04, -1.08, 0.09 + Math.sin(t2 * 6) * 0.01);
      paint(c, "#5ad4ff");
    }
    if (k === "crown") {
      poly(c, [
        [
          -0.3,
          -0.48
        ],
        [
          -0.37,
          -0.86
        ],
        [
          -0.16,
          -0.7
        ],
        [
          0,
          -0.96
        ],
        [
          0.16,
          -0.7
        ],
        [
          0.37,
          -0.86
        ],
        [
          0.3,
          -0.48
        ]
      ]);
      paint(c, "#ffc93a");
      for (const x of [
        -0.17,
        0,
        0.17
      ]) dot(c, x, -0.57, 0.045, x ? "#3f86ea" : RED);
    }
  }
  function drawMagpie(c, t2 = 0) {
    const w = Math.sin(t2 * 7) * 0.08;
    poly(c, [
      [
        -0.1,
        0.5
      ],
      [
        -0.24,
        0.98
      ],
      [
        0,
        0.9
      ],
      [
        0.24,
        0.98
      ],
      [
        0.1,
        0.5
      ]
    ]);
    paint(c, "#24386a");
    ell(c, 0, 0.28, 0.42, 0.44);
    paint(c, "#2a2838");
    ell(c, 0, 0.36, 0.27, 0.3);
    paint(c, "#fff", null);
    for (const s2 of [
      -1,
      1
    ]) {
      c.save();
      c.translate(s2 * 0.36, 0.12);
      c.rotate(s2 * (0.5 + w));
      ell(c, s2 * 0.12, 0.16, 0.14, 0.34, s2 * -0.3);
      paint(c, "#33509a");
      c.restore();
    }
    ell(c, 0, -0.26, 0.38, 0.35);
    paint(c, "#2a2838");
    box(c, -0.36, -0.42, 0.72, 0.22, 0.1);
    paint(c, RED, INK, 0.035);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.16, -0.31, 0.095);
      paint(c, "#fff", INK, 0.03);
      dot(c, s2 * 0.16, -0.3, 0.05);
      line(c, [
        [
          s2 * 0.26,
          -0.44
        ],
        [
          s2 * 0.35,
          -0.52
        ]
      ], INK, 0.04);
    }
    poly(c, [
      [
        -0.09,
        -0.2
      ],
      [
        0.09,
        -0.2
      ],
      [
        0.02,
        0.08
      ]
    ]);
    paint(c, "#ffb030");
    line(c, [
      [
        -0.16,
        0.06
      ],
      [
        0,
        0.13
      ],
      [
        0.16,
        0.06
      ]
    ], "#fff", 0.09);
    dot(c, 0, 0.17, 0.06, "#8ff0ff");
    ell(c, 0.05, -0.62, 0.36, 0.1, -0.1);
    paint(c, "#7a2a8a");
    c.beginPath();
    c.ellipse(0.05, -0.65, 0.22, 0.17, -0.1, Math.PI, 0);
    c.closePath();
    paint(c, "#7a2a8a");
    c.beginPath();
    c.moveTo(0.2, -0.72);
    c.quadraticCurveTo(0.5, -1.05, 0.62, -0.75);
    paint(c, null, "#ff9ad0", 0.09);
  }
  function drawPoster(c, look, known) {
    box(c, -0.62, -0.78, 1.24, 1.56, 0.03);
    paint(c, known ? PAPER : "#e4d8bc");
    c.save();
    box(c, -0.5, -0.5, 1, 1.08, 0.02);
    c.clip();
    c.fillStyle = known ? "#cfe0e4" : "#cbbd9c";
    c.fillRect(-0.6, -0.6, 1.2, 1.3);
    c.strokeStyle = "rgba(29,26,36,0.25)";
    c.lineWidth = 0.02;
    for (let y = -0.4; y < 0.6; y += 0.18) {
      c.beginPath();
      c.moveTo(-0.5, y);
      c.lineTo(0.5, y);
      c.stroke();
    }
    c.translate(0, 0.98);
    c.scale(0.86, 0.86);
    drawPerson(c, look, {
      mask: true
    });
    c.restore();
    box(c, -0.5, -0.5, 1, 1.08, 0.02);
    paint(c, null, INK, 0.035);
    c.fillStyle = known ? RED : "rgba(29,26,36,0.5)";
    c.fillRect(-0.46, -0.69, 0.92, 0.1);
    dot(c, 0, -0.75, 0.035, known ? RED : "#8a7a5a");
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/render/renderer.js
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
    let poster = false, quality = "high", look = {}, noText = false, L2 = null, back = null, backKey = "", veil = null, lastTime = 0, sprites = /* @__PURE__ */ new Map(), grow = 0, flip = [];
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
      L2 = null;
      back = null;
      sprites.clear();
    }
    function layout(run) {
      const { w, h } = size, n = run.people.length, key = `${n}/${w}/${h}`;
      if (L2 && L2.key === key) return L2;
      const wide = w > h * 1.05;
      L2 = {
        key,
        wide,
        cards: []
      };
      if (!wide) {
        const cs = Math.min((w - 14) / 5, poster ? 150 : 92, h * (poster ? 0.13 : 0.105)), desk = poster ? 0 : clamp(h * 0.115, 74, 130), top = poster ? 10 : 84;
        Object.assign(L2, {
          card: cs,
          x: 0,
          y: top + cs + 22,
          w,
          h: h - top - cs - 22 - desk,
          bar: {
            x: 12,
            y: top + cs + 6,
            w: w - 24
          },
          owl: poster ? {
            x: w * 0.2,
            y: h - w * 0.2,
            r: w * 0.18
          } : {
            x: 12 + desk * 0.42,
            y: h - desk * 0.51,
            r: desk * 0.42
          },
          desk: h - desk
        });
        for (let i = 0; i < 5; i++) L2.cards.push({
          x: w / 2 + (i - 2) * cs,
          y: top + cs / 2
        });
      } else {
        const top = poster ? 24 : 62, cs = Math.min((h - top - 4) / 5, 120, w * 0.12), left = cs + 18, right = poster ? 0 : clamp(h * 0.27, 84, 170);
        Object.assign(L2, {
          card: cs,
          x: left,
          y: top,
          w: w - left - right,
          h: h - top - 4,
          bar: {
            x: left + 12,
            y: top - 12,
            w: w - left - right - 24
          },
          owl: poster ? {
            x: w - h * 0.22,
            y: h - h * 0.23,
            r: h * 0.21
          } : {
            x: w - right / 2,
            y: h - right * 0.56,
            r: right * 0.42
          },
          desk: -1,
          right: w - right
        });
        for (let i = 0; i < 5; i++) L2.cards.push({
          x: 9 + cs / 2,
          y: top + cs * (i + 0.5)
        });
      }
      L2.s = clamp(Math.sqrt(L2.w * L2.h / Math.max(12, n)) * 0.6, 34, Math.min(120, L2.h * 0.24));
      size.s = L2.s;
      const P = 1.55 * L2.s, m = L2.s * 0.5;
      L2.fx = L2.x + m;
      L2.fw = L2.w - 2 * m;
      L2.fy = L2.y + P * 0.98;
      L2.fh = L2.h - P * 0.98 - 8;
      canvas.parentElement?.style.setProperty("--hint-y", `${Math.round(wide ? h - 26 : L2.desk + desk0(h) * 0.26)}px`);
      canvas.parentElement?.style.setProperty("--hint-x", `${Math.round(wide ? left0() : L2.owl.x + L2.owl.r)}px`);
      sprites.clear();
      return L2;
    }
    const desk0 = (h) => clamp(h * 0.115, 74, 130), left0 = () => L2.x;
    const place = (p) => L2.wide ? {
      x: L2.fx + p.y / FIELD.h * L2.fw,
      y: L2.fy + p.x / FIELD.w * L2.fh
    } : {
      x: L2.fx + p.x / FIELD.w * L2.fw,
      y: L2.fy + p.y / FIELD.h * L2.fh
    };
    const unit = (q) => ({
      x: q.x / size.s,
      y: q.y / size.s,
      px: q.x,
      py: q.y
    });
    const spot = (kind, p) => {
      if (!L2) return {
        x: 0,
        y: 0,
        px: 0,
        py: 0
      };
      if (kind === "card") return unit(L2.cards[p]);
      if (kind === "owl") return unit(L2.owl);
      const q = place(p);
      return unit({
        x: q.x,
        y: q.y - L2.s * 0.75
      });
    };
    function hit(x, y, run, reach = 1) {
      if (!L2) return null;
      if (Math.hypot(x - L2.owl.x, y - L2.owl.y) < L2.owl.r * 1.05) return {
        owl: true
      };
      let best = null, bd = L2.s * 0.85 * reach;
      for (const p of run.people) {
        if (p.clear) continue;
        const q = place(p), d = Math.hypot((x - q.x) * 1.15, (y - (q.y - L2.s * 0.72)) * 0.8);
        if (d < bd) {
          bd = d;
          best = p;
        }
      }
      return best && {
        person: best
      };
    }
    function ground(key, W) {
      const id = `${key}/${size.w}/${size.h}/${L2 ? L2.key : "t"}`;
      if (back && backKey === id) return back;
      backKey = id;
      const cv = back = document.createElement("canvas");
      cv.width = canvas.width;
      cv.height = canvas.height;
      const g = cv.getContext("2d");
      g.scale(size.dpr, size.dpr);
      const { w, h } = size, u = Math.max(26, Math.min(w, h) / 11);
      const F = L2 || {
        x: 0,
        y: 0,
        w,
        h
      };
      g.fillStyle = W.ground;
      g.fillRect(0, 0, w, h);
      g.save();
      g.beginPath();
      g.rect(F.x, F.y, F.w, F.h);
      g.clip();
      g.strokeStyle = W.deco;
      g.fillStyle = W.deco;
      g.lineWidth = 2;
      g.globalAlpha = 0.55;
      const x0 = F.x, y0 = F.y, x1 = F.x + F.w, y1 = F.y + F.h;
      if (key === "market") for (let y = y0, r = 0; y < y1; y += u * 0.62, r++) for (let x = x0 - r % 2 * u * 0.5; x < x1; x += u) {
        g.beginPath();
        g.roundRect(x + 2, y + 2, u - 4, u * 0.62 - 4, u * 0.2);
        g.stroke();
      }
      if (key === "station") {
        for (let y = y0 + u * 0.4; y < y1; y += u * 3.4) {
          for (let x = x0; x < x1; x += u * 0.55) g.fillRect(x, y, u * 0.2, u * 1.1);
          g.fillRect(x0, y + u * 0.2, F.w, 4);
          g.fillRect(x0, y + u * 0.84, F.w, 4);
        }
      }
      if (key === "beach") {
        for (let k = 0; k < 4; k++) {
          g.beginPath();
          for (let x = x0; x <= x1 + 10; x += 10) g.lineTo(x, y0 + u * (0.7 + k * 0.6) + Math.sin(x / u * 2 + k) * u * 0.16);
          g.stroke();
        }
        for (let i = 0; i < 40; i++) {
          const x = x0 + i * 137.5 % F.w, y = y0 + u * 3 + i * 91.7 % Math.max(10, F.h - u * 3);
          g.beginPath();
          g.arc(x, y, 3 + i % 3, Math.PI, 0);
          g.stroke();
        }
      }
      if (key === "fair") {
        for (let i = 0; i < 26; i++) {
          const x = x0 + i * 151.3 % F.w, y = y0 + i * 97.1 % F.h;
          star(g, x, y, u * (0.2 + i % 3 * 0.08));
          if (i % 2) g.stroke();
          else g.fill();
        }
        g.beginPath();
        for (let k = 0; k <= 4; k++) {
          const a = x0 + F.w * k / 4;
          g.moveTo(a, y0);
          g.quadraticCurveTo(a + F.w / 8, y0 + u * 1.4, a + F.w / 4, y0);
        }
        g.stroke();
      }
      if (key === "museum") for (let y = y0, r = 0; y < y1; y += u, r++) for (let x = x0 + r % 2 * u, i = 0; x < x1; x += u * 2, i++) {
        g.globalAlpha = 0.3;
        g.fillRect(x, y, u, u);
      }
      g.restore();
      g.fillStyle = W.dot;
      const st = Math.max(7, u * 0.26);
      for (let y = 0, r = 0; y < h; y += st * 0.86, r++) for (let x = r % 2 * st / 2; x < w; x += st) {
        const k = Math.max(0, (Math.hypot((x - w / 2) / w, (y - h / 2) / h) - 0.38) * 1.5);
        if (k > 0.03) {
          g.beginPath();
          g.arc(x, y, st * Math.min(0.42, k), 0, T2);
          g.fill();
        }
      }
      if (L2) {
        const rule = (a, b, q, e) => {
          g.beginPath();
          g.moveTo(a, b);
          g.lineTo(q, e);
          g.stroke();
        };
        g.fillStyle = PAPER;
        g.strokeStyle = INK;
        if (!L2.wide) {
          g.fillRect(0, 0, w, L2.y - 4);
          g.fillRect(0, L2.desk + 4, w, h);
          g.lineWidth = 3;
          rule(0, L2.y - 5, w, L2.y - 5);
          rule(0, L2.desk + 5, w, L2.desk + 5);
          g.lineWidth = 1;
          rule(0, L2.y - 1, w, L2.y - 1);
          rule(0, L2.desk + 1, w, L2.desk + 1);
        } else {
          g.fillRect(0, 0, L2.x - 4, h);
          g.fillRect(L2.right + 4, 0, w, h);
          g.fillRect(0, 0, w, L2.y - 4);
          g.lineWidth = 3;
          rule(L2.x - 5, L2.y - 4, L2.x - 5, h);
          rule(L2.right + 5, L2.y - 4, L2.right + 5, h);
          rule(0, L2.y - 5, w, L2.y - 5);
        }
        g.fillStyle = "rgba(29,26,36,0.13)";
        const lines = (x, y, q, n) => {
          for (let i = 0; i < n; i++) g.fillRect(x, y + i * 7, q * (i === n - 1 ? 0.6 : 0.92 + 0.08 * Math.sin(i * 5)), 3);
        };
        if (!L2.wide) lines(L2.owl.x + L2.owl.r + 14, L2.desk + 14, w - L2.owl.x - L2.owl.r - 28, Math.floor((h - L2.desk - 26) / 7));
        else lines(L2.right + 14, L2.y + 40, w - L2.right - 26, Math.max(0, Math.floor((L2.owl.y - L2.owl.r * 1.7 - L2.y - 40) / 7)));
      }
      return cv;
    }
    function sprite(p, o = "") {
      const key = `${p.id}/${Object.values(p.look).join()}/${o}`;
      let s2 = sprites.get(key);
      if (s2) return s2;
      if (sprites.size > 160) sprites.clear();
      const k = L2.s * size.dpr * (quality === "low" ? 1 : 1.35);
      s2 = document.createElement("canvas");
      s2.width = Math.ceil(k * 1.9);
      s2.height = Math.ceil(k * 2.25);
      s2.k = k;
      const g = s2.getContext("2d");
      g.translate(s2.width / 2, k * 2.2);
      g.scale(k, k);
      drawPerson(g, p.look, {
        mood: o === "mask" ? "angry" : o,
        mask: o === "mask"
      });
      sprites.set(key, s2);
      return s2;
    }
    function citizen(g, p, x, y, s2, o = {}) {
      const m = sprite(p, o.mood || ""), hop = p.moving ? Math.abs(Math.sin(p.step)) * 0.05 : 0, k = s2 / m.k;
      g.save();
      g.translate(x, y);
      if (!o.flat) {
        g.fillStyle = "rgba(29,26,36,0.2)";
        ell(g, 0, 0, s2 * 0.4, s2 * 0.11);
        g.fill();
      }
      if (o.alpha !== void 0) g.globalAlpha = o.alpha;
      g.save();
      g.scale(s2, s2);
      drawLegs(g, p.step, p.moving);
      g.restore();
      g.translate(0, -hop * s2);
      g.rotate(p.moving ? Math.sin(p.step) * 0.04 : 0);
      g.drawImage(m, -m.width * k / 2, -m.k * 2.2 * k, m.width * k, m.height * k);
      g.restore();
    }
    const faded = (p, run) => p.clear ? 0.26 : run.hold > 0 && !run.fits(p) ? 0.22 : void 0;
    function cards(run, time, dt) {
      const m = run.clues.length, s2 = L2.card;
      for (let i = 0; i < m; i++) {
        const q = L2.wide ? {
          x: L2.cards[0].x,
          y: L2.cards[i].y
        } : {
          x: size.w / 2 + (i - (m - 1) / 2) * s2,
          y: L2.cards[0].y
        }, on = i < run.shown, clue = run.clues[i];
        flip[i] = clamp((flip[i] || 0) + (on ? dt * 5 : -dt * 9), 0, 1);
        const u = flip[i], fx = Math.abs(u * 2 - 1), front = u > 0.5, z = s2 * 0.92;
        c.save();
        c.translate(q.x, q.y);
        c.rotate(Math.sin(i * 2.3) * 0.035);
        c.scale(Math.max(0.04, fx) * (on && u < 1 ? 1.15 : 1), on && u < 1 ? 1.15 : 1);
        c.fillStyle = "rgba(29,26,36,0.25)";
        c.fillRect(-z / 2 + 3, -z / 2 + 4, z, z);
        c.beginPath();
        c.rect(-z / 2, -z / 2, z, z);
        c.fillStyle = front ? clue.not ? "#ffd9d2" : "#fffdf6" : i === run.shown ? "#ded2b4" : "#cfc3a6";
        c.fill();
        c.lineWidth = 2.5;
        c.strokeStyle = INK;
        c.stroke();
        if (front) {
          c.save();
          {
            const k = z * (clue.not ? 0.8 : 0.86);
            c.scale(k, k);
          }
          drawClue(c, clue);
          c.restore();
          if (run.twist.liar) {
            c.save();
            c.translate(z * 0.36, -z * 0.36);
            ell(c, 0, 0, z * 0.15);
            c.fillStyle = "#ffd23f";
            c.fill();
            c.lineWidth = 2;
            c.stroke();
            if (!noText) {
              c.fillStyle = INK;
              c.font = `${z * 0.24}px 'Lilita One', sans-serif`;
              c.textAlign = "center";
              c.fillText("?", 0, z * 0.085);
            }
            c.restore();
          }
        } else {
          c.fillStyle = "rgba(29,26,36,0.35)";
          if (noText) {
            ell(c, 0, 0, z * 0.14);
            c.fill();
          } else {
            c.font = `${z * 0.6}px 'Lilita One', sans-serif`;
            c.textAlign = "center";
            c.fillText("?", 0, z * 0.21);
          }
        }
        c.restore();
      }
      for (let i = m; i < flip.length; i++) flip[i] = 0;
    }
    function timeBar(run, time) {
      const b = L2.bar, k = clamp(run.time / run.max, 0, 1), low = k < 0.25 && run.phase === "case", y = b.y, h = 9;
      c.fillStyle = INK;
      c.beginPath();
      c.roundRect(b.x - 2, y - 2, b.w + 4, h + 4, 7);
      c.fill();
      c.fillStyle = "#fffdf6";
      c.beginPath();
      c.roundRect(b.x, y, b.w, h, 5);
      c.fill();
      c.fillStyle = run.hold > 0 ? "#3f86ea" : low && Math.sin(time * 14) > 0 ? "#ff8a7a" : k > 0.5 ? "#3fae5a" : k > 0.25 ? "#f5a623" : RED;
      if (k > 0) {
        c.beginPath();
        c.roundRect(b.x, y, Math.max(6, b.w * k), h, 5);
        c.fill();
      }
      if (run.boss) for (let i = 1; i <= CASE.stages; i++) {
        c.save();
        c.translate(b.x + b.w - (CASE.stages - i) * 22 - 6, y + 4);
        star(c, 0, 0, 12);
        c.fillStyle = i <= run.stage || run.phase === "caught" ? "#ffd23f" : "#8a8494";
        c.fill();
        c.lineWidth = 2.5;
        c.strokeStyle = INK;
        c.lineJoin = "round";
        c.stroke();
        c.restore();
      }
    }
    function owl(run, time, o) {
      const q = L2.owl, full = run.charge >= run.need(), r = q.r;
      c.save();
      c.translate(q.x, q.y);
      if (full) {
        c.save();
        c.rotate(time * 0.8);
        star(c, 0, 0, r * (1.16 + 0.06 * Math.sin(time * 8)), 12, 0.78);
        c.fillStyle = "#ffd23f";
        c.fill();
        c.lineWidth = 2.5;
        c.strokeStyle = INK;
        c.stroke();
        c.restore();
      }
      c.save();
      c.translate(-r * 0.06, r * 0.12);
      c.scale(r * 1.08, r * 1.08);
      drawOwl(c, {
        look,
        t: time,
        mood: run.phase === "caught" ? "happy" : run.phase === "escaped" || run.time < run.max * 0.25 ? "worried" : "",
        gaze: o.aim ? [
          clamp((o.aim.x - q.x) / 90, -1, 1),
          clamp((o.aim.y - q.y) / 90, -1, 1)
        ] : [
          Math.sin(time * 1.3),
          -0.7
        ]
      });
      c.restore();
      const n = poster ? 0 : run.need(), pr = Math.max(4, r * 0.105);
      for (let i = 0; i < n; i++) {
        ell(c, (i - (n - 1) / 2) * pr * 2.7, r * 1.02, pr);
        c.fillStyle = i < run.charge ? "#ffd23f" : "#fffdf6";
        c.fill();
        c.lineWidth = 2;
        c.strokeStyle = INK;
        c.stroke();
      }
      c.restore();
    }
    function ringAt(q, s2, time, col = RED) {
      c.save();
      c.translate(q.x, q.y - s2 * 0.72);
      c.rotate(time * 1.2);
      c.lineWidth = Math.max(4, s2 * 0.09);
      c.strokeStyle = INK;
      c.beginPath();
      c.arc(0, 0, s2 * 0.98, 0, T2);
      c.stroke();
      c.lineWidth = Math.max(2.5, s2 * 0.055);
      c.strokeStyle = col;
      c.setLineDash([
        s2 * 0.3,
        s2 * 0.13
      ]);
      c.stroke();
      c.setLineDash([]);
      c.restore();
    }
    function lens(run, aim, time, W) {
      const R = clamp(Math.min(size.w, size.h) * 0.2, 62, 130), up = aim.touch ? R + 46 : 0, x = clamp(aim.x, R + 6, size.w - R - 6), y = Math.max(R + 6, aim.y - up), z = 1.9, G = LENSES[look.lens] || LENSES.brass;
      c.save();
      c.beginPath();
      c.arc(x, y, R, 0, T2);
      c.clip();
      c.fillStyle = W.ground;
      c.fillRect(x - R, y - R, R * 2, R * 2);
      c.fillStyle = W.dot;
      for (let i = -6; i <= 6; i++) for (let k = -6; k <= 6; k++) {
        c.beginPath();
        c.arc(x + i * R / 5 + k % 2 * R / 10, y + k * R / 6, 1.6, 0, T2);
        c.fill();
      }
      const list2 = run.people.map((p) => ({
        p,
        q: place(p)
      })).filter((o) => Math.abs(o.q.x - aim.x) < R / z + L2.s && Math.abs(o.q.y - aim.y) < R / z + L2.s * 2).sort((a2, b) => a2.q.y - b.q.y);
      for (const { p, q } of list2) citizen(c, p, x + (q.x - aim.x) * z, y + (q.y - aim.y) * z, L2.s * z, {
        alpha: faded(p, run)
      });
      c.restore();
      const a = Math.PI * 0.25, hx = x + Math.cos(a) * R, hy = y + Math.sin(a) * R;
      if (!aim.touch) {
        c.lineCap = "round";
        c.lineWidth = R * 0.24;
        c.strokeStyle = INK;
        c.beginPath();
        c.moveTo(hx, hy);
        c.lineTo(hx + R * 0.4, hy + R * 0.4);
        c.stroke();
        c.lineWidth = R * 0.14;
        c.strokeStyle = G.at(-1);
        c.stroke();
      }
      c.lineWidth = R * 0.17;
      c.strokeStyle = INK;
      c.beginPath();
      c.arc(x, y, R, 0, T2);
      c.stroke();
      c.lineWidth = R * 0.1;
      G.forEach((q, i) => {
        if (G.length === 2 && i) return;
        c.beginPath();
        c.arc(x, y, R, G.length > 2 ? i * T2 / G.length : 0, G.length > 2 ? (i + 1) * T2 / G.length : T2);
        c.strokeStyle = q;
        c.lineCap = "butt";
        c.stroke();
      });
      c.lineCap = "round";
      c.lineWidth = 4;
      c.strokeStyle = "rgba(255,255,255,0.8)";
      c.beginPath();
      c.arc(x, y, R * 0.8, Math.PI * 1.1, Math.PI * 1.35);
      c.stroke();
    }
    function darkness(run, o, W, time) {
      const q = 4, w = Math.ceil(size.w / q), h = Math.ceil(size.h / q);
      if (!veil) veil = document.createElement("canvas");
      if (veil.width !== w || veil.height !== h) {
        veil.width = w;
        veil.height = h;
      }
      const g = veil.getContext("2d");
      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, w, h);
      g.fillStyle = `rgba(${W.night},0.9)`;
      g.fillRect(L2.x / q, (L2.y - 4) / q, L2.w / q, (L2.h + 8) / q);
      g.globalCompositeOperation = "destination-out";
      const hole = (x, y, r) => {
        const f = g.createRadialGradient(x / q, y / q, 0, x / q, y / q, r / q);
        f.addColorStop(0, "rgba(0,0,0,1)");
        f.addColorStop(0.62, "rgba(0,0,0,0.92)");
        f.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = f;
        g.beginPath();
        g.arc(x / q, y / q, r / q, 0, T2);
        g.fill();
      };
      const R = Math.min(L2.w, L2.h) * 0.3;
      hole(L2.x + L2.w * (0.5 + 0.36 * Math.sin(time * 0.62)), L2.y + L2.h * (0.5 + 0.34 * Math.cos(time * 0.47)), R);
      hole(L2.x + L2.w * (0.5 - 0.36 * Math.sin(time * 0.53 + 1)), L2.y + L2.h * (0.5 + 0.36 * Math.sin(time * 0.71)), R * 0.9);
      if (o.aim) hole(o.aim.x, o.aim.y, R * 1.15);
      if (run.hold > 0) hole(L2.x + L2.w / 2, L2.y + L2.h / 2, Math.max(L2.w, L2.h));
      c.drawImage(veil, 0, 0, size.w, size.h);
    }
    function particles(P) {
      const s2 = size.s;
      for (const p of P.pool) {
        if (!p.on) continue;
        const u = p.age / p.life, x = p.x * s2, y = p.y * s2;
        c.globalAlpha = p.kind === "smoke" ? 0.75 * (1 - u) : Math.min(1, (1 - u) * 2.2);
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
        const u = x.age / x.life, z = Math.max(17, s2 * x.size) * (u < 0.15 ? 0.6 + u * 2.7 : 1), px = clamp(x.x * s2, 50, size.w - 50), py = Math.max(L2 ? L2.y + 20 : 40, x.y * s2);
        c.globalAlpha = Math.min(1, (1 - u) * 3);
        c.font = `${z}px 'Lilita One', sans-serif`;
        c.lineWidth = z * 0.26;
        c.strokeStyle = INK;
        c.strokeText(x.str, px, py);
        c.fillStyle = x.color;
        c.fillText(x.str, px, py);
      }
      c.globalAlpha = 1;
    }
    function finale(run, time) {
      const p = run.thief, q = place(p), u = clamp(run.phaseT / 0.35, 0, 1), caught = run.phase === "caught", dark = caught ? 0.55 * u : 0.4 * u;
      c.fillStyle = `rgba(29,26,36,${dark})`;
      c.fillRect(L2.x, L2.y - 3, L2.w, L2.h + 7);
      const cx = L2.x + L2.w / 2, cy = L2.y + L2.h * (L2.wide ? 0.66 : 0.6), s2 = mix(L2.s, Math.min(L2.w * 0.34, L2.h * 0.33, 190), caught ? u : 0), x = mix(q.x, cx, caught ? u : 0), y = mix(q.y, cy + s2 * 0.4, caught ? u : 0);
      if (caught) {
        c.save();
        c.translate(x, y - s2 * 0.72);
        c.rotate(time * 0.3);
        for (let i = 0; i < 14; i++) {
          c.beginPath();
          c.moveTo(0, 0);
          c.arc(0, 0, s2 * 2.1, i * T2 / 14, (i + 0.5) * T2 / 14);
          c.fillStyle = "rgba(255,253,246,0.2)";
          c.fill();
        }
        c.restore();
      }
      const S2 = run.boss ? null : p;
      if (S2) citizen(c, S2, x, y, s2, {
        mood: "mask"
      });
      else {
        c.save();
        c.translate(x, y - s2 * 0.7);
        c.scale(s2 * 0.95, s2 * 0.95);
        drawMagpie(c, time);
        c.restore();
      }
      if (caught) {
        const v = clamp((run.phaseT - 0.35) / 0.22, 0, 1), top = y - s2 * 1.75, h = s2 * 1.95, drop = (1 - v * v) * -s2 * 3;
        if (v > 0) {
          c.save();
          c.beginPath();
          c.rect(L2.x, L2.y - 3, L2.w, L2.h + 7);
          c.clip();
          c.translate(0, drop);
          for (let i = -2; i <= 2; i++) {
            c.lineCap = "round";
            c.lineWidth = s2 * 0.12;
            c.strokeStyle = INK;
            c.beginPath();
            c.moveTo(x + i * s2 * 0.34, top);
            c.lineTo(x + i * s2 * 0.34, top + h);
            c.stroke();
            c.lineWidth = s2 * 0.065;
            c.strokeStyle = "#a9b0bf";
            c.stroke();
          }
          for (const yy of [
            top,
            top + h
          ]) {
            box(c, x - s2 * 0.86, yy - s2 * 0.07, s2 * 1.72, s2 * 0.14, s2 * 0.05);
            paint(c, "#7a8296", INK, 3);
          }
          c.restore();
        }
      } else ringAt(q, L2.s * (1.1 + 0.1 * Math.sin(time * 9)), time);
    }
    function render(run, o) {
      const { time, particles: P, shake, flash, target } = o, dt = clamp(time - lastTime, 0, 0.05);
      lastTime = time;
      layout(run);
      const key = WORLDS[Math.floor((run.level - 1) / LEVELS_PER_WORLD) % WORLDS.length], W = WORLD[key];
      c.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      c.drawImage(ground(key, W), 0, 0, size.w, size.h);
      if (shake) c.translate(shake.x * 14, shake.y * 14);
      grow = run.phase === "intro" ? clamp(run.phaseT / 0.7, 0, 1) : 1;
      const list2 = run.people.map((p) => ({
        p,
        q: place(p)
      })).sort((a, b) => a.q.y - b.q.y), end = run.phase === "caught" || run.phase === "escaped" || run.phase === "over" && run.reason === "escaped";
      if (target && !end) ringAt(place(target), L2.s, time);
      for (const [i, { p, q }] of list2.entries()) {
        if (end && p === run.thief) continue;
        const g = clamp(grow * 1.8 - i / list2.length * 0.8, 0, 1);
        if (g > 0) citizen(c, p, q.x, q.y, L2.s * (g < 1 ? g * (1.6 - 0.6 * g) : 1), {
          alpha: faded(p, run),
          mood: p.mood
        });
      }
      if (run.twist.night && !end && run.phase !== "choose") darkness(run, o, W, time);
      if (end) finale(run, time);
      if (!L2.wide) {
        c.fillStyle = PAPER;
        c.fillRect(0, L2.bar.y - 6, size.w, 20);
      }
      cards(run, time, dt);
      timeBar(run, time);
      owl(run, time, o);
      if (o.lens && o.aim) lens(run, o.aim, time, W);
      particles(P);
      if (flash > 0.01) {
        c.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
        c.fillStyle = `rgba(255,255,255,${flash})`;
        c.fillRect(0, 0, size.w, size.h);
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
    }
    const LINEUP = [
      "sausage",
      "diamond",
      "honey",
      "ghost",
      "ticket",
      "cheese",
      "bumper"
    ].map((k, i) => ({
      id: "T" + i,
      look: ROGUES[k],
      step: 0,
      moving: false
    }));
    function title(time) {
      const keep = L2;
      L2 = null;
      const W = WORLD.market, { w, h } = size, wide = w > h * 1.05;
      c.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      c.drawImage(ground("market", W), 0, 0, w, h);
      const x = wide ? w * 0.26 : w / 2, y = wide ? h * 0.52 : h * 0.44, r = wide ? Math.min(h * 0.3, w * 0.15) : Math.min(w * 0.27, h * 0.145);
      c.save();
      c.translate(x, y);
      c.rotate(time * 0.08);
      for (let i = 0; i < 16; i++) {
        c.beginPath();
        c.moveTo(0, 0);
        c.arc(0, 0, Math.max(w, h), i * T2 / 16, (i + 0.5) * T2 / 16);
        c.fillStyle = "rgba(226,54,43,0.13)";
        c.fill();
      }
      c.restore();
      const s2 = r * 0.62, base = wide ? h * 0.985 : y + r * 2.05, span = wide ? w * 0.5 : w;
      L2 = {
        s: s2
      };
      const n = wide ? 7 : 5, look1 = Math.floor(time * 0.7) % n;
      for (let i = 0; i < n; i++) {
        const p = LINEUP[i], px = (wide ? 0 : 0) + span * (i + 0.5) / n, on = i === look1;
        citizen(c, p, px, base - (on ? Math.abs(Math.sin(time * 6)) * s2 * 0.12 : 0), Math.min(s2, span / n * 0.86), {
          mood: on ? "mask" : ""
        });
      }
      L2 = keep;
      if (!keep) sprites.size > 60 && sprites.clear();
      const q = (span * (look1 + 0.5) / n - x) / (span / 2);
      c.save();
      c.translate(x, y - r * 0.05);
      c.scale(r * 1.12, r * 1.12);
      drawOwl(c, {
        look,
        t: time,
        gaze: [
          q,
          0.9
        ]
      });
      c.restore();
      c.setTransform(1, 0, 0, 1, 0, 0);
    }
    function onCanvas(cv, draw, unit0, cy) {
      const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.round((r.width || cv.width / dpr) * dpr), h = Math.round((r.height || cv.height / dpr) * dpr);
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      const g = cv.getContext("2d");
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, w, h);
      const s2 = Math.min(w, h) / unit0;
      g.translate(w / 2, h * cy);
      g.scale(s2, s2);
      draw(g);
    }
    function icon(kind) {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 120;
      const g = cv.getContext("2d");
      g.translate(60, 60);
      if (kind === "magpie") {
        g.translate(0, 4);
        g.scale(60, 60);
        drawMagpie(g, 0.2);
        return cv;
      }
      g.scale(92, 92);
      g.beginPath();
      g.rect(-0.5, -0.5, 1, 1);
      paint(g, kind === "not" ? "#ffd9d2" : "#fffdf6", INK, 0.05);
      if (kind === "not") g.scale(0.84, 0.84), drawClue(g, {
        key: "hat",
        value: "top",
        not: true
      });
      if (kind === "swap") {
        for (const [x, y, r] of [
          [
            -0.18,
            0.12,
            0.2
          ],
          [
            0.16,
            0.14,
            0.22
          ],
          [
            0,
            -0.1,
            0.24
          ]
        ]) {
          ell(g, x, y, r);
          paint(g, "#cfc3e6", INK, 0.04);
        }
        star(g, 0.02, 0, 0.2);
        paint(g, "#ffd23f", INK, 0.04);
      }
      if (kind === "liar") {
        ell(g, -0.1, 0, 0.3);
        paint(g, "#ffd23f", INK, 0.05);
        box(g, 0.02, -0.02, 0.42, 0.11, 0.05);
        paint(g, "#ffb09a", INK, 0.04);
        for (const x of [
          -0.2,
          -0.02
        ]) {
          ell(g, x, -0.1, 0.04);
          g.fillStyle = INK;
          g.fill();
        }
        g.beginPath();
        g.arc(-0.12, 0.1, 0.1, 0.3, Math.PI - 0.3);
        paint(g, null, INK, 0.04);
      }
      if (kind === "night") {
        g.fillStyle = "#1c1a44";
        g.fillRect(-0.47, -0.47, 0.94, 0.94);
        ell(g, 0, 0.05, 0.3);
        g.fillStyle = "#ffe9a0";
        g.fill();
        g.save();
        g.translate(0, 0.32);
        g.scale(0.34, 0.34);
        drawPerson(g, ROGUES.diamond);
        g.restore();
      }
      if (kind === "rush") {
        for (const x of [
          -0.22,
          0.2
        ]) {
          g.save();
          g.translate(x, 0.36);
          g.scale(0.44, 0.44);
          drawLegs(g, 1.6, true);
          drawPerson(g, x < 0 ? ROGUES.honey : ROGUES.ticket);
          g.restore();
        }
      }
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
      clear() {
        L2 = null;
        flip = [];
        sprites.clear();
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
        L2 = null;
        back = null;
      },
      portrait(cv, l, time = 0, mood = "") {
        onCanvas(cv, (g) => drawOwl(g, {
          look: l || look,
          t: time,
          mood: mood === "sad" ? "worried" : mood,
          gaze: [
            Math.sin(time * 1.4) * 0.7,
            0
          ]
        }), 2.05, 0.55);
      },
      albumIcon(cv, id, known) {
        onCanvas(cv, (g) => {
          drawPoster(g, ROGUES[id], known);
          if (!known) {
            g.save();
            g.globalCompositeOperation = "source-atop";
            g.beginPath();
            g.rect(-0.48, -0.48, 0.96, 1.04);
            g.fillStyle = "rgba(80,66,50,0.86)";
            g.fill();
            g.restore();
            if (!noText) {
              g.fillStyle = "#f6ecd6";
              g.font = '0.7px "Lilita One", sans-serif';
              g.textAlign = "center";
              g.fillText("?", 0, 0.28);
            }
          }
        }, 1.75, 0.5);
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/render/particles.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/audio/band.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/audio/music.js
  var TUNES = [
    [
      [
        0,
        72,
        1
      ],
      [
        3,
        75,
        1
      ],
      [
        6,
        78,
        1
      ],
      [
        8,
        79,
        3
      ],
      [
        14,
        78,
        1
      ],
      [
        16,
        77,
        1
      ],
      [
        19,
        75,
        1
      ],
      [
        22,
        72,
        3
      ],
      [
        32,
        72,
        1
      ],
      [
        35,
        75,
        1
      ],
      [
        38,
        78,
        1
      ],
      [
        40,
        79,
        2
      ],
      [
        43,
        82,
        1
      ],
      [
        46,
        84,
        3
      ],
      [
        52,
        82,
        1
      ],
      [
        54,
        79,
        1
      ],
      [
        56,
        78,
        1
      ],
      [
        58,
        77,
        1
      ],
      [
        60,
        75,
        2
      ]
    ],
    [
      [
        2,
        84,
        1
      ],
      [
        4,
        83,
        1
      ],
      [
        6,
        82,
        1
      ],
      [
        8,
        79,
        3
      ],
      [
        18,
        80,
        1
      ],
      [
        20,
        79,
        1
      ],
      [
        22,
        77,
        1
      ],
      [
        24,
        75,
        3
      ],
      [
        34,
        84,
        1
      ],
      [
        36,
        83,
        1
      ],
      [
        38,
        82,
        1
      ],
      [
        40,
        79,
        2
      ],
      [
        43,
        75,
        1
      ],
      [
        46,
        74,
        1
      ],
      [
        48,
        75,
        2
      ],
      [
        51,
        74,
        1
      ],
      [
        54,
        71,
        1
      ],
      [
        56,
        72,
        4
      ]
    ]
  ].map(byStep);
  var WALK = [
    [
      36,
      39,
      42,
      43
    ],
    [
      41,
      39,
      38,
      36
    ],
    [
      36,
      39,
      42,
      43
    ],
    [
      44,
      43,
      38,
      35
    ]
  ];
  var CH = [
    [
      60,
      63,
      67
    ],
    [
      60,
      65,
      68
    ],
    [
      60,
      63,
      70
    ],
    [
      59,
      62,
      65
    ]
  ];
  var WORLDS2 = [
    {
      key: 0,
      tune: 0,
      bpm: 104,
      wave: "square"
    },
    {
      key: 2,
      tune: 1,
      bpm: 112,
      wave: "triangle"
    },
    {
      key: 5,
      tune: 0,
      bpm: 108,
      wave: "triangle"
    },
    {
      key: -2,
      tune: 1,
      bpm: 118,
      wave: "square"
    },
    {
      key: -4,
      tune: 0,
      bpm: 100,
      wave: "sine"
    }
  ];
  function createMusic(a) {
    const snap = (o, t2, v) => {
      noiseBurst(a, o, t2, {
        type: "bandpass",
        from: 2300,
        dur: 0.04,
        vol: v,
        q: 3
      });
      noiseBurst(a, o, t2 + 0.012, {
        type: "bandpass",
        from: 1700,
        dur: 0.05,
        vol: v * 0.7,
        q: 4
      });
    };
    return createBand(a, {
      bpm: (s2) => s2.scene === "play" ? WORLDS2[s2.world % 5].bpm + (s2.boss ? 16 : 0) + (s2.heat > 0.5 ? 10 : 0) : 90,
      filter: (s2) => s2.scene === "play" ? 4600 : s2.scene === "over" ? 850 : 2600,
      play(st, t2, len, s2) {
        const o = a.nodes.musicFilter, bar2 = st >> 4, i = st & 15, w = WORLDS2[s2.world % 5], quiet = s2.scene !== "play", k = quiet ? 0 : w.key, n = TUNES[quiet ? 0 : w.tune].get(st);
        if (i % 2) t2 += len * 0.3;
        if (s2.scene === "over") {
          if (i === 0 && bar2 % 2 === 0) pad(a, o, t2, CH[bar2].map((m) => m - 12), len * 30, 0.9);
          return;
        }
        if (i % 4 === 0) bass(a, o, t2, WALK[bar2][i >> 2] + k, len * 2.4, quiet ? 0.6 : 0.95, 0.12);
        if (i % 8 === 4) snap(o, t2, quiet ? 0.18 : 0.3);
        if (n) {
          if (quiet) pluck(a, o, t2, n[0], 0.7, "triangle", 0.3);
          else {
            lead(a, o, a.nodes.delaySend, t2, n[0] + k, len * n[1], w.wave === "square" ? 0.36 : 0.9, w.wave);
          }
        }
        if (quiet) return;
        if (i === 6 || i === 11) for (const m of CH[bar2]) pluck(a, o, t2, m + k, 0.32, "triangle", 0.09);
        if (i % 4 === 0) hat2(a, o, t2, 0.14);
        if (s2.heat > 0.5 || s2.boss) {
          if (i % 4 === 3 || i % 4 === 2) hat2(a, o, t2, 0.18);
          if (i % 8 === 0) kick(a, o, t2, 0.55);
          if (i === 12) snare(a, o, t2, 0.2);
        }
        if (s2.boss && (i === 0 || i === 7)) for (const m of [
          0,
          3,
          6
        ]) tone(a, o, t2, {
          type: "sawtooth",
          from: 130.8 * 2 ** ((k + m) / 12),
          dur: len * 2,
          vol: 0.07
        });
      }
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/audio/sfx-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/audio/sfx.js
  function createSfx(a) {
    const { go, T: T3, N, arp, base } = sfxKit(a);
    return {
      ...base,
      paper: () => go("paper", 0.2, (o, t2) => {
        N(o, t2, {
          type: "highpass",
          from: 2600,
          to: 5200,
          dur: 0.14,
          vol: 0.2
        });
        N(o, t2 + 0.12, {
          type: "highpass",
          from: 4200,
          to: 2400,
          dur: 0.1,
          vol: 0.14
        });
      }),
      clue: (k) => go("clue", 0.05, (o, t2) => {
        N(o, t2, {
          type: "bandpass",
          from: 1900,
          dur: 0.04,
          vol: 0.32,
          q: 1.5
        });
        arp(o, t2 + 0.03, [
          67 + k * 2,
          74 + k * 2
        ], 0.06, "triangle", 0.2, 0.14);
      }),
      tap: () => go("tap", 0.03, (o, t2) => T3(o, t2, {
        type: "sine",
        from: 700,
        to: 520,
        dur: 0.04,
        vol: 0.14
      })),
      tick: (k) => go("tick", 0.1, (o, t2) => T3(o, t2, {
        type: "square",
        from: k < 0.13 ? 1300 : 980,
        dur: 0.025,
        vol: 0.09
      })),
      caught: () => go("caught", 0.2, (o, t2) => {
        kick(a, o, t2, 1);
        N(o, t2, {
          type: "lowpass",
          from: 1400,
          to: 300,
          dur: 0.12,
          vol: 0.55
        });
        arp(o, t2 + 0.06, [
          72,
          75,
          79,
          84
        ], 0.07, "square", 0.14, 0.24);
        for (const d of [
          0.36,
          0.4,
          0.45
        ]) T3(o, t2 + d, {
          type: "triangle",
          from: 2100,
          to: 1500,
          dur: 0.06,
          vol: 0.12
        });
      }),
      find: () => go("find", 0.1, (o, t2) => arp(o, t2 + 0.5, [
        79,
        82,
        86,
        91,
        94
      ], 0.07, "triangle", 0.2, 0.25)),
      stage: () => go("stage", 0.1, (o, t2) => {
        kick(a, o, t2, 0.9);
        arp(o, t2, [
          79,
          78,
          82,
          85
        ], 0.06, "square", 0.13, 0.12);
      }),
      poof: () => go("poof", 0.1, (o, t2) => {
        N(o, t2, {
          type: "lowpass",
          from: 3200,
          to: 300,
          dur: 0.38,
          vol: 0.5
        });
        T3(o, t2, {
          type: "sine",
          from: 240,
          to: 900,
          dur: 0.22,
          vol: 0.18
        });
      }),
      wrong: () => go("wrong", 0.1, (o, t2) => {
        arp(o, t2, [
          55,
          54
        ], 0.14, "sawtooth", 0.17, 0.18);
        N(o, t2, {
          type: "bandpass",
          from: 700,
          to: 300,
          dur: 0.18,
          vol: 0.25
        });
      }),
      escaped: () => go("escaped", 0.3, (o, t2) => {
        T3(o, t2, {
          type: "triangle",
          from: 380,
          to: 1500,
          dur: 0.4,
          vol: 0.22
        });
        arp(o, t2 + 0.35, [
          63,
          60,
          57,
          54
        ], 0.12, "sawtooth", 0.1, 0.2);
      }),
      ready: () => go("ready", 0.3, (o, t2) => arp(o, t2, [
        72,
        79,
        84,
        91
      ], 0.07, "triangle", 0.2, 0.2)),
      // two tones close together that beat, like the pea in the whistle
      whistle: () => go("whistle", 0.3, (o, t2) => {
        for (const [d, l] of [
          [
            0,
            0.16
          ],
          [
            0.2,
            0.5
          ]
        ]) {
          for (const f of [
            2350,
            2410
          ]) T3(o, t2 + d, {
            type: "square",
            from: f,
            to: f * 0.98,
            dur: l,
            vol: 0.055
          });
          for (let i = 0; i < l * 22; i++) T3(o, t2 + d + i * 0.045, {
            type: "sine",
            from: 2500,
            dur: 0.025,
            vol: 0.1
          });
        }
      }),
      go: () => go("go", 0.2, (o, t2) => T3(o, t2, {
        type: "sine",
        from: 420,
        to: 640,
        dur: 0.1,
        vol: 0.16
      })),
      nope: () => go("nope", 0.08, (o, t2) => T3(o, t2, {
        type: "square",
        from: 170,
        to: 130,
        dur: 0.11,
        vol: 0.12
      })),
      boss: () => go("boss", 0.8, (o, t2) => {
        arp(o, t2, [
          60,
          63,
          66,
          69,
          72
        ], 0.1, "sawtooth", 0.12, 0.2);
        T3(o, t2 + 0.5, {
          type: "triangle",
          from: 1800,
          to: 1200,
          dur: 0.1,
          vol: 0.2
        });
        T3(o, t2 + 0.64, {
          type: "triangle",
          from: 1900,
          to: 1100,
          dur: 0.14,
          vol: 0.2
        });
      }),
      over: () => go("over", 0.5, (o, t2) => arp(o, t2 + 0.2, [
        67,
        63,
        60,
        54,
        48
      ], 0.17, "sawtooth", 0.1, 0.35))
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/input/input.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/ui/icons-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/ui/icons.js
  var K = "#1d1a24";
  var s = `stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  var ICONS = {
    ...kitIcons(K),
    heart: svg(`<path fill="#e2362b" ${s} d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/><path fill="#ffb9b0" d="M5 8a2.500 2.500 0 0 1 3-2.500c-1.500.6-1.800 1.600-1.600 3z"/>`),
    rival: svg(`<path fill="#f0803a" ${s} d="M3 2l5.500 5h7L21 2l.5 10L12 22 2.500 12z"/><path fill="#fff" d="M4 12l6.500 1.500L12 20.500 4 13zM20 12l-6.500 1.500L12 20.500l8-7.500z"/><circle cx="8.500" cy="11" r="1.300" fill="${K}"/><circle cx="15.500" cy="11" r="1.300" fill="${K}"/><circle cx="12" cy="20" r="1.700" fill="${K}"/>`),
    clock: svg(`<circle cx="12" cy="13" r="8.500" fill="#fffdf6" ${s}/><path fill="none" ${s} d="M12 8v5l3.500 2M4 5l3-2.500M20 5l-3-2.500"/><path fill="#3fae5a" d="M12 13V5.500A7.500 7.500 0 0 1 19.500 13z" opacity=".55"/>`),
    notes: svg(`<path fill="#fffdf6" ${s} d="M5 3h14v18H5z"/><path fill="none" stroke="#3f86ea" stroke-width="2" stroke-linecap="round" d="M8.500 8h7M8.500 12h7M8.500 16h4"/><path fill="#e2362b" ${s} d="M9 1.500h6V5H9z"/>`),
    shoes: svg(`<path fill="#9a6540" ${s} d="M3 6h7v5c3 0 9 1 11 4v3H3z"/><path fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round" d="M11 12l1.500 2M14.500 12.800l1.200 2"/><path fill="${K}" d="M2.500 17.500h19V20h-19z"/>`),
    nose: svg(`<path fill="#9a6a40" ${s} d="M2 10c2-6 10-8 15-5 3 1 5 4 5 7 0 4-4 6-8 6-3 0-4 2-7 2-4 0-6-6-5-10z"/><ellipse cx="18.500" cy="9.500" rx="3" ry="2.500" fill="${K}"/><path fill="none" stroke="#3f86ea" stroke-width="2" stroke-linecap="round" d="M3 3c2-2 4 1 6-1"/>`),
    pipe: svg(`<path fill="#e8a83a" ${s} d="M2 9h12a6 6 0 1 1-5.500 8L2 13z"/><circle cx="14.500" cy="15" r="2.500" fill="${K}"/><path fill="none" stroke="#e2362b" stroke-width="2.200" stroke-linecap="round" d="M16 6l1-3M19.500 7.500l2-2.500"/>`),
    sorry: svg(`<path fill="#ff9ac0" ${s} d="M12 9c-1-4-6-4-6 0-4 0-5 5-1 6 0 4 5 4 7 1 2 3 7 3 7-1 4-1 3-6-1-6 0-4-5-4-6 0z"/><circle cx="12" cy="12.500" r="2.800" fill="#ffd23f" ${s}/>`),
    cool: svg(`<path fill="#8fd4f4" ${s} d="M5 7l7-4 7 4v10l-7 4-7-4z"/><path fill="none" ${s} d="M5 7l7 4 7-4M12 11v10"/><path fill="#fff" d="M7 10l3 1.700v3L7 13z"/>`),
    fame: svg(`<path fill="#fffdf6" ${s} d="M2 5h16v15H4a2 2 0 0 1-2-2zM18 9h4v9a2 2 0 0 1-4 0z"/><path fill="#e2362b" d="M5 8h10v3H5z"/><path fill="none" stroke="${K}" stroke-width="1.500" stroke-linecap="round" d="M5 14h10M5 17h7"/>`)
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/meta/progression.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/ui/meta-screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/ui/screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/ui/notices.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/ui/hud-base.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/ui/hud.js
  function createHud(app, cb) {
    const b = createHudBase(app, cb, '<div class="hearts"></div><div class="gear"></div><div class="liar" hidden></div><div class="chain" hidden><b></b></div>');
    const hearts = b.$(".hearts"), gear = b.$(".gear"), chain = b.$(".chain"), liar = b.$(".liar");
    return {
      ...b,
      frame(run, dt) {
        b.base(run, dt, null, t("hud.case", {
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
        b.set("chain", run.streak, (v) => {
          chain.hidden = v < 2;
          chain.firstChild.textContent = "\xD7" + v;
          if (v >= 2) b.pop(chain);
        });
        b.set("liar", !!run.twist.liar && run.phase === "case", (v) => {
          liar.hidden = !v;
          liar.textContent = t("hud.liar");
        });
      },
      hit() {
        hearts.classList.remove("hit");
        void hearts.offsetWidth;
        hearts.classList.add("hit");
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/core/sim.js
  var isBoss = (n) => n % CASE.boss === 0;
  function twists(n, rng) {
    if (isBoss(n)) return n > 20 ? {
      night: n % 10 === 5
    } : {};
    const pool = [
      "rush",
      "night",
      "swap",
      "liar"
    ];
    if (n < CASE.mix) {
      const k = pool.find((id) => CASE[id] === n);
      return k ? {
        [k]: true
      } : {};
    }
    const out = {};
    for (let i = 0; i < (n < 16 ? 1 : 2); i++) out[pool.splice(Math.floor(rng.next() * pool.length), 1)[0]] = true;
    return out;
  }
  var breaks = (p, c) => c.not ? p.look[c.key] === c.value : p.look[c.key] !== c.value;
  function createRun({ seed = 1, tutorial = false, daily = false, startLevel = 1, cards = null } = {}) {
    const rng = createRng(hashSeed(seed, "case")), walk = createRng(hashSeed(seed, "walk")), extra = createRng(hashSeed(seed, "finds")), pickRng = createRng(hashSeed(seed, "cards"));
    const shuffle = (l) => {
      for (let i = l.length - 1; i > 0; i--) {
        const j = Math.floor(rng.next() * (i + 1));
        [l[i], l[j]] = [
          l[j],
          l[i]
        ];
      }
      return l;
    };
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
      people: [],
      thief: null,
      clues: [],
      shown: 0,
      time: 1,
      max: 1,
      twist: {},
      boss: false,
      stage: 0,
      streak: 0,
      charge: 0,
      hold: 0,
      rogue: null,
      forgiven: false,
      events: [],
      cards: {
        ...cards
      },
      offer: null,
      album: {},
      medals: [],
      stats: {
        caught: 0,
        early: 0,
        fast: 0,
        wrong: 0,
        escaped: 0,
        bosses: 0,
        whistles: 0,
        bestStreak: 0
      }
    };
    const gap = () => Math.max(1.1, Math.min(3, 0.84 * Math.sqrt(FIELD.w * FIELD.h / Math.max(run.people.length, CASE.people(run.level)))));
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
      const v = Math.round(pts * caseFactor(run.level) * (1 + SCORE.streak * Math.min(SCORE.streakMax, run.streak)) * (1 + CARDS.fame.by * lv("fame")) / 5) * 5;
      run.score += v;
      return v;
    };
    let clueIn = 0, swapAt = -1, worldMiss = 0, nextId = 1;
    run.need = () => WHISTLE.need - CARDS.pipe.by * lv("pipe");
    const some = (key, not = null) => rng.pick(LOOKS[key].filter((v) => v !== not));
    const real = (key) => rng.pick(LOOKS[key].filter((v) => v !== "none"));
    function sortOut(clues, least) {
      for (const p of run.people) {
        if (p === run.thief) continue;
        const fits = clues.filter((c) => !breaks(p, c));
        while (clues.length - fits.length < least) {
          const c = fits.splice(Math.floor(rng.next() * fits.length), 1)[0];
          p.look[c.key] = c.not ? c.value : some(c.key, c.value);
        }
      }
    }
    function makeClues(m, liar) {
      const T3 = run.thief.look, n = run.level, nots = n < CASE.not ? 0 : n === CASE.not ? 1 : rng.int(0, Math.max(1, Math.floor(m / 2)));
      const other = (key) => rng.pick(LOOKS[key].filter((v) => v !== T3[key] && v !== "none"));
      const keys = shuffle([
        ...KEYS
      ]).slice(0, m);
      keys.forEach((k, i) => {
        if (i >= nots && T3[k] === "none") T3[k] = real(k);
      });
      const clues = keys.map((key, i) => i < nots ? {
        key,
        value: other(key),
        not: true
      } : {
        key,
        value: T3[key],
        not: false
      });
      if (liar) {
        const c = clues[clues.length - 1];
        c.lie = true;
        c.value = other(c.key);
      }
      return shuffle(clues);
    }
    function crowd(n) {
      const N = CASE.people(n);
      run.people = [];
      for (let i = 0; i < N; i++) {
        let x = 0, y = 0;
        for (let k = 0; k < 30; k++) {
          x = walk.range(FIELD.edge, FIELD.w - FIELD.edge);
          y = walk.range(FIELD.edge, FIELD.h - FIELD.edge);
          if (run.people.every((p) => Math.hypot(p.x - x, p.y - y) > gap() * (1.25 - k * 0.03))) break;
        }
        run.people.push({
          id: nextId++,
          look: Object.fromEntries(KEYS.map((k) => [
            k,
            some(k)
          ])),
          x,
          y,
          tx: x,
          ty: y,
          pause: walk.range(0, 2),
          step: walk.range(0, 6),
          dir: 1,
          moving: false,
          clear: false,
          mood: ""
        });
      }
      run.thief = run.people[Math.floor(rng.next() * N)];
      const w = Math.floor((n - 1) / LEVELS_PER_WORLD) % WORLDS.length, roll = extra.next(), I = ALBUM[w].items;
      run.rogue = run.boss ? null : roll < STARS[0] * 3 ? I[3] : roll < STARS[1] ? I[2] : roll < STARS[2] ? I[1] : roll < STARS[3] ? I[0] : null;
      if (run.rogue) run.thief.look = {
        ...ROGUES[run.rogue]
      };
    }
    function decoys(clues) {
      const share = CASE.decoys(run.level);
      for (const p of run.people) if (p !== run.thief && rng.chance(share)) {
        const off = rng.pick(clues);
        for (const c of clues) if (c !== off || rng.chance(0.2)) p.look[c.key] = run.thief.look[c.key];
      }
    }
    function startCase() {
      const n = run.level;
      run.boss = isBoss(n);
      run.stage = 0;
      run.twist = twists(n, rng);
      run.hold = 0;
      run.forgiven = false;
      let m = CASE.clues(n);
      if (run.twist.liar) m = Math.max(4, m);
      if (run.boss) m = Math.min(4, Math.max(2, m - 1));
      crowd(n);
      run.clues = makeClues(m, run.twist.liar);
      decoys(run.clues);
      sortOut(run.clues, run.twist.liar ? 2 : 1);
      run.max = run.time = CASE.time(n) * (1 + CARDS.clock.by * lv("clock")) * (run.boss ? 1.9 : 1) * (run.twist.liar || run.twist.night ? 1.2 : 1) * (tutorial && n === 1 ? 3 : 1);
      run.shown = 0;
      clueIn = 0.1;
      swapAt = run.twist.swap ? run.max * rng.range(0.55, 0.68) : -1;
      for (let k = 0; k < CARDS.nose.by * lv("nose"); k++) {
        const l = run.people.filter((p) => p !== run.thief && !p.clear);
        if (l.length > 2) rng.pick(l).clear = true;
      }
      setPhase("intro");
      emit("case", {
        n,
        boss: run.boss,
        twist: run.twist,
        not: run.clues.some((c) => c.not),
        w: Math.floor((n - 1) / LEVELS_PER_WORLD) % WORLDS.length
      });
    }
    function nextStage() {
      run.stage++;
      const T3 = run.thief, m = run.clues.length;
      emit("poof", {
        x: T3.x,
        y: T3.y
      });
      for (let k = 0; k < 40; k++) {
        T3.x = walk.range(1, FIELD.w - 1);
        T3.y = walk.range(1, FIELD.h - 1);
        if (run.people.every((p) => p === T3 || Math.hypot(p.x - T3.x, p.y - T3.y) > 1)) break;
      }
      T3.tx = T3.x;
      T3.ty = T3.y;
      for (const k of KEYS) T3.look[k] = real(k);
      for (const p of run.people) p.clear = false;
      run.clues = makeClues(m, false);
      decoys(run.clues);
      sortOut(run.clues, 1);
      run.shown = 0;
      clueIn = 0.35;
      run.phaseT = 0;
      run.time = Math.min(run.max, run.time + run.max * 0.22);
    }
    function swap() {
      const T3 = run.thief, turn = run.clues.filter((c) => !c.not && !c.lie).slice(0, 2);
      if (!turn.length) return;
      for (const c of turn) {
        T3.look[c.key] = rng.pick(LOOKS[c.key].filter((v) => v !== T3.look[c.key] && v !== "none"));
        c.value = T3.look[c.key];
        c.fresh = true;
      }
      sortOut(run.clues, run.twist.liar ? 2 : 1);
      for (const p of run.people) p.clear = false;
      emit("swap", {
        x: T3.x,
        y: T3.y
      });
    }
    run.fits = (p) => {
      let bad = 0;
      for (let i = 0; i < run.shown; i++) if (breaks(p, run.clues[i])) bad++;
      return bad <= (run.twist.liar ? 1 : 0);
    };
    run.accuse = (p) => {
      if (run.phase !== "case" || run.phaseT < (run.stage ? 0.25 : 0) || !p || p.clear || !run.people.includes(p)) return false;
      const s2 = run.stats;
      if (p !== run.thief) {
        s2.wrong++;
        p.clear = true;
        p.mood = "angry";
        const free = lv("sorry") && !run.forgiven;
        run.forgiven = true;
        if (!lv("cool")) run.streak = 0;
        if (!free) {
          run.hearts--;
          worldMiss++;
        }
        emit("wrong", {
          id: p.id,
          x: p.x,
          y: p.y,
          hearts: run.hearts,
          free: !!free
        });
        if (run.hearts <= 0) lose("wrong");
        return true;
      }
      const hidden = run.clues.length - run.shown;
      if (run.boss && run.stage < CASE.stages - 1) {
        emit("stage", {
          x: p.x,
          y: p.y,
          k: run.stage + 1,
          pts: add(SCORE.stage + SCORE.early * hidden)
        });
        nextStage();
        return true;
      }
      run.streak++;
      s2.caught++;
      s2.bestStreak = Math.max(s2.bestStreak, run.streak);
      if (hidden > 0) s2.early++;
      if (run.time > run.max * 0.6) s2.fast++;
      if (run.boss) {
        s2.bosses++;
        run.hearts = Math.min(Math.max(HEARTS.start, run.hearts), run.hearts + 1);
      }
      if (run.rogue) run.album[run.rogue] = (run.album[run.rogue] || 0) + 1;
      const pts = add(SCORE.case + SCORE.time * run.time / run.max + SCORE.early * hidden + (run.boss ? SCORE.boss : 0));
      if (run.charge < run.need()) {
        run.charge++;
        if (run.charge >= run.need()) emit("ready");
      }
      if (run.level % LEVELS_PER_WORLD === 0) {
        const w = run.level / LEVELS_PER_WORLD - 1;
        if (w < WORLDS.length) run.medals[w] = Math.max(1, 3 - worldMiss);
        worldMiss = 0;
      }
      setPhase("caught");
      emit("caught", {
        id: p.id,
        x: p.x,
        y: p.y,
        pts,
        hidden,
        streak: run.streak,
        boss: run.boss,
        rogue: run.rogue
      });
      return true;
    };
    run.blow = () => {
      if (run.phase !== "case" || run.charge < run.need()) return false;
      run.charge = 0;
      run.hold = WHISTLE.time;
      run.stats.whistles++;
      if (run.shown < run.clues.length) reveal();
      emit("whistle");
      return true;
    };
    function reveal() {
      run.shown++;
      clueIn = CASE.every(run.level) * (1 - CARDS.notes.by * lv("notes"));
      emit("clue", {
        k: run.shown - 1,
        clue: run.clues[run.shown - 1]
      });
    }
    function lose(reason) {
      run.reason = reason;
      setPhase("over");
      emit("over");
    }
    function offerCards() {
      const pool = Object.keys(CARDS).filter((c) => lv(c) < CARDS[c].max && (c !== "heart" || run.hearts < HEARTS.max)), out = [];
      const take = (id) => {
        const k = pool.indexOf(id);
        if (k >= 0) out.push(pool.splice(k, 1)[0]);
      };
      if (run.hearts < HEARTS.start) take("heart");
      while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(pickRng.next() * pool.length), 1)[0]);
      run.offer = out;
      setPhase("choose");
      emit("offer");
    }
    startCase();
    function stroll(dt) {
      const G = gap(), v = CASE.speed(run.level) * (1 - CARDS.shoes.by * lv("shoes")) * (run.twist.rush ? 2.1 : 1), E = FIELD.edge * 0.7;
      for (const p of run.people) {
        p.moving = false;
        if (p.pause > 0) {
          p.pause -= dt;
          continue;
        }
        const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy);
        if (d < 0.1) {
          p.pause = run.twist.rush ? 0 : walk.range(0.2, 2.2);
          const a = walk.range(0, 6.283), r = walk.range(1.5, 4.5);
          p.tx = Math.max(FIELD.edge, Math.min(FIELD.w - FIELD.edge, p.x + Math.cos(a) * r));
          p.ty = Math.max(FIELD.edge, Math.min(FIELD.h - FIELD.edge, p.y + Math.sin(a) * r));
          continue;
        }
        p.moving = true;
        p.step += dt * v * 5;
        const k = Math.min(1, v * dt / d);
        p.x += dx * k;
        p.y += dy * k;
        if (Math.abs(dx) > 0.2) p.dir = dx < 0 ? -1 : 1;
      }
      for (let i = 0; i < run.people.length; i++) for (let j = i + 1; j < run.people.length; j++) {
        const a = run.people[i], b = run.people[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d >= G || d === 0) continue;
        const push = (G - d) * dt * 3.2 / d;
        a.x -= dx * push;
        a.y -= dy * push;
        b.x += dx * push;
        b.y += dy * push;
      }
      for (const p of run.people) {
        p.x = Math.max(E, Math.min(FIELD.w - E, p.x));
        p.y = Math.max(E, Math.min(FIELD.h - E, p.y));
      }
    }
    run.step = (dt) => {
      run.t += dt;
      run.phaseT += dt;
      if (run.phase === "intro") {
        stroll(dt);
        if (run.phaseT > TIME.intro) setPhase("case");
        return;
      }
      if (run.phase === "caught") {
        if (run.phaseT > TIME.caught + (run.rogue || run.boss ? 0.7 : 0)) {
          if (cardAfter(run.level)) offerCards();
          else {
            run.level++;
            startCase();
          }
        }
        return;
      }
      if (run.phase === "escaped") {
        if (run.phaseT > TIME.escaped) startCase();
        return;
      }
      if (run.phase !== "case") return;
      if (run.hold > 0) {
        run.hold -= dt;
        if (run.hold <= 0) emit("go");
      } else {
        stroll(dt);
        run.time -= dt;
      }
      if (run.shown < run.clues.length && (clueIn -= dt) <= 0) reveal();
      if (swapAt > 0 && run.time < swapAt) {
        swapAt = -1;
        swap();
      }
      if (run.time <= 0) {
        run.time = 0;
        run.hearts--;
        run.streak = 0;
        worldMiss++;
        run.stats.escaped++;
        emit("escaped", {
          id: run.thief.id,
          x: run.thief.x,
          y: run.thief.y,
          hearts: run.hearts
        });
        if (run.hearts <= 0) lose("escaped");
        else setPhase("escaped");
      }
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
      run.level++;
      startCase();
      return true;
    };
    run.isOver = () => run.phase === "over" && run.phaseT > TIME.over;
    run.canRevive = () => !run.revived && run.phase === "over";
    run.revive = () => {
      run.revived = true;
      run.reason = "";
      run.hearts = 2;
      run.charge = run.need();
      startCase();
      emit("revive");
      return true;
    };
    run.result = () => {
      const s2 = run.stats;
      return {
        score: run.score,
        level: run.level,
        time: run.t,
        reason: run.reason || "escaped",
        coins: Math.round(s2.caught * 7 + s2.early * 2 + s2.bosses * 20),
        xp: Math.round(12 + s2.caught * 13 + s2.bosses * 20),
        counts: {
          caught: s2.caught,
          early: s2.early,
          fast: s2.fast,
          bosses: s2.bosses,
          whistles: s2.whistles
        },
        peaks: {
          streak: s2.bestStreak
        },
        album: run.album,
        medals: run.medals.map((m) => m || 0),
        stats: [
          [
            s2.caught,
            "over.level"
          ],
          [
            s2.early,
            "over.early"
          ],
          [
            s2.bestStreak,
            "over.streak"
          ]
        ],
        tutorialDone: s2.caught >= 2
      };
    };
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/core/bot.js
  var KIND = {
    good: {
      eyes: 9,
      react: 0.4,
      miss: 6e-3,
      whistle: true,
      guess: 2
    },
    casual: {
      eyes: 5.2,
      react: 0.65,
      miss: 0.018,
      whistle: true,
      guess: 1
    },
    novice: {
      eyes: 3,
      react: 1,
      miss: 0.045,
      whistle: false,
      guess: 1
    },
    wild: {},
    idle: {}
  };
  var BOTS = Object.keys(KIND);
  var WANT = [
    "heart",
    "clock",
    "sorry",
    "nose",
    "notes",
    "shoes",
    "pipe",
    "cool",
    "fame"
  ];
  function createBot(kind = "good", seed = 1) {
    const K2 = KIND[kind] || KIND.good, rng = createRng(hashSeed(seed, kind));
    let wait = 0.5, list2 = null, known = -1, clueKey = "";
    const look = (run) => {
      const key = `${run.level}/${run.stage}/${run.stats.escaped}/${run.clues.map((c) => c.value).join()}`;
      if (key !== clueKey) {
        clueKey = key;
        list2 = null;
        known = -1;
      }
      if (run.shown === known) return false;
      const from = list2 && list2.length ? list2 : run.people.filter((p) => !p.clear), dark = run.twist.night ? 0.62 : 1, rush = run.twist.rush ? 0.8 : 1;
      known = run.shown;
      wait = (run.hold > 0 ? 0.35 : 1) * from.length / (K2.eyes * dark * rush) + K2.react * 0.5;
      list2 = from.filter((p) => rng.chance(K2.miss) ? !run.fits(p) : run.fits(p));
      return true;
    };
    return {
      kind,
      act(run, dt) {
        if (kind === "idle") return;
        if (run.phase === "choose") {
          const o = run.offer;
          if (o) run.pick(kind === "good" || kind === "casual" ? o.indexOf(WANT.find((w) => o.includes(w))) : Math.floor(rng.next() * o.length));
          return;
        }
        if (run.phase !== "case" || run.shown === 0) return;
        if ((wait -= dt) > 0) return;
        if (kind === "wild") {
          wait = 0.5;
          run.accuse(rng.pick(run.people));
          return;
        }
        if (look(run)) return;
        list2 = list2.filter((p) => !p.clear);
        const all = run.shown === run.clues.length, late = run.time < run.max * 0.14;
        if (list2.length === 0) {
          known = -1;
          list2 = null;
          wait = 0.2;
          return;
        }
        if (list2.length === 1 && (all || K2.guess > 1 || run.people.length < 9) || late && list2.length <= 3) {
          wait = K2.react;
          run.accuse(rng.pick(list2));
          known = -1;
          return;
        }
        if (K2.whistle && run.charge >= run.need() && (run.boss || run.time < run.max * 0.6 || run.level > 8)) {
          run.blow();
          wait = K2.react;
          return;
        }
        if (all && list2.length > 1) {
          known = -1;
          list2 = null;
        }
        wait = 0.12;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/meta/rivals.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/meta/ads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/flow.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/game.js
  function createGame(env) {
    const { store, music, sfx, renderer, particles: P, hud } = env;
    return createFlow(env, (fx) => {
      let aim = null, start = null, target = null, moved = false, held = 0, keys = false, told = {}, tick = 0;
      const spot = (k, p) => renderer.spot?.(k, p) || {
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
      const lensOn = () => store.data.settings.controls === "lens";
      const at = (run, x, y, reach = 1) => renderer.hit(x, y, run, reach)?.person || null;
      function handle(events, run) {
        for (const e of events) switch (e.type) {
          case "case": {
            renderer.layout?.(run);
            target = null;
            moved = false;
            const w = e.w % WORLDS.length, tw = Object.keys(e.twist)[0];
            music.setWorld(w);
            music.setBoss(e.boss);
            music.setScene("play");
            music.setHeat(0);
            hud.banner(e.boss ? t("ban.boss") : t("ban.case", {
              n: e.n
            }), e.boss ? "red" : "", e.boss ? t("ban.boss.t") : tw ? t("ban." + tw) : (e.n - 1) % 5 === 0 && e.n > 1 ? t("world." + w) : "");
            if (e.boss) {
              sfx.boss();
              introduce("magpie");
            } else sfx.paper();
            if (e.not) introduce("not");
            for (const k of Object.keys(e.twist)) introduce(k);
            break;
          }
          case "clue": {
            sfx.clue(e.k);
            const m = run.clues.length;
            if (e.k === m - 1 && m > 2 && !told.all && store.data.best.level < 6) {
              told.all = 1;
              hud.hint(t("hint.all"), 2.6);
            }
            break;
          }
          case "caught": {
            const p = spot("p", run.thief);
            hud.hand(null);
            hud.hint(null);
            sfx.caught();
            fx.slow(0.25, 0.4);
            fx.flash(0.35);
            fx.shake(0.4);
            fx.vibrate(50);
            P.confetti(p.x, p.y, e.boss ? 80 : 34);
            P.ring(p.x, p.y, "#ffd23f", 2, 0.4);
            hud.banner(t(e.boss ? "ban.bossdone" : "ban.caught"), "gold", e.hidden ? t("ban.early", {
              n: formatNumber(e.pts)
            }) : `+${formatNumber(e.pts)}`);
            if (e.rogue) {
              hud.note(t("pop.rogue", {
                x: t("album." + e.rogue)
              }));
              sfx.find();
            }
            target = null;
            aim = null;
            music.setBoss(false);
            music.setHeat(0);
            break;
          }
          case "stage": {
            sfx.stage();
            hud.banner(t("ban.stage", {
              n: 3 - e.k
            }), "gold");
            fx.shake(0.4);
            fx.vibrate(40);
            break;
          }
          case "poof":
          case "swap": {
            const p = spot("p", e);
            P.smoke(p.x, p.y, "#cfc3e6", 16, 0.8, 4);
            P.spark(p.x, p.y, "#ffd23f", 10, 6);
            P.ring(p.x, p.y, "#ffffff", 1.8, 0.4);
            sfx.poof();
            if (e.type === "swap") {
              hud.hint(t("hint.swap"), 2.6);
            }
            target = null;
            break;
          }
          case "wrong": {
            const p = spot("p", e);
            sfx.wrong();
            P.text(p.x, p.y - 0.8, t(e.free ? "pop.sorry" : "pop.wrong"), "#ff8a7a", 0.55, 1.2);
            hud.hit?.();
            fx.shake(0.45);
            fx.vibrate(90);
            target = null;
            break;
          }
          case "escaped": {
            sfx.escaped();
            hud.banner(t("ban.escaped"), "red");
            hud.hit?.();
            fx.shake(0.4);
            fx.vibrate(90);
            target = null;
            aim = null;
            music.setBoss(false);
            break;
          }
          case "ready":
            hud.banner(t("ban.ready"), "gold", t("ban.ready.t"), 5);
            sfx.ready();
            break;
          case "whistle": {
            const p = spot("owl");
            sfx.whistle();
            P.ring(p.x, p.y, "#ffd23f", 6, 0.5);
            P.ring(p.x, p.y, "#ffffff", 4, 0.4);
            hud.banner(t("ban.whistle"), "gold");
            fx.shake(0.3);
            fx.vibrate(40);
            break;
          }
          case "go":
            sfx.go();
            break;
          case "card":
            sfx.pick();
            break;
          case "revive":
            sfx.ready();
            hud.banner(t("ban.back"), "gold");
            break;
          case "over":
            sfx.over();
            music.setBoss(false);
            break;
          default:
        }
      }
      const accuse = (run, p) => {
        if (p && run.accuse(p)) {
          target = null;
          return true;
        }
        return false;
      };
      return {
        start(run) {
          aim = start = target = null;
          moved = keys = false;
          told = {};
          renderer.clear?.();
          renderer.layout?.(run);
        },
        handle,
        update(run, dt) {
          renderer.layout?.(run);
          if (start) held += dt;
          if (target && (target.clear || !run.people.includes(target))) target = null;
          if (run.phase !== "case") {
            hud.hand(null);
            if (run.phase !== "intro") target = null;
            return;
          }
          const k = run.time / run.max;
          if (k < 0.3 && run.hold <= 0) {
            music.setHeat(1);
            tick -= dt;
            if (tick <= 0) {
              tick = k < 0.13 ? 0.25 : 0.5;
              sfx.tick(k);
            }
          }
          if (run.tutorial && run.level === 1 && run.shown === run.clues.length && run.max - run.time > 3.5) {
            const q = spot("p", run.thief);
            hud.hand("tap", q.px, q.py + (renderer.size.s || 0) * 0.6, t("tut.tap"));
          } else {
            hud.hand(null);
            if (run.tutorial && run.level === 1 && !told.look) {
              told.look = 1;
              hud.hint(t("hint.look"), 4);
            }
          }
          if (run.tutorial && run.level === 2 && !told.lens && lensOn() && run.shown > 1) {
            told.lens = 1;
            hud.hint(t("hint.lens"), 4);
          }
        },
        draw(run, o) {
          renderer.render(run, {
            ...o,
            aim,
            target,
            lens: lensOn() && start && aim && !keys && (moved || held > 0.28) && run.phase === "case"
          });
        },
        pointer(type, p, run) {
          if (type === "cancel") {
            start = null;
            aim = null;
            target = null;
            return;
          }
          if (type === "hover") {
            keys = false;
            aim = {
              x: p.x,
              y: p.y,
              touch: false
            };
            target = run.phase === "case" ? at(run, p.x, p.y) : null;
            return;
          }
          if (type === "down") {
            keys = false;
            moved = false;
            held = 0;
            aim = {
              x: p.x,
              y: p.y,
              touch: p.touch
            };
            const h = renderer.hit(p.x, p.y, run);
            if (h?.owl) {
              if (!run.blow() && run.phase === "case") {
                sfx.nope();
                hud.hint(t("hint.whistle", {
                  n: run.need() - run.charge
                }), 2);
              }
              aim = null;
              return;
            }
            start = {
              x: p.x,
              y: p.y
            };
            target = run.phase === "case" ? h?.person || null : null;
            if (target) sfx.tap();
            return;
          }
          if (!start) return;
          if (Math.hypot(p.x - start.x, p.y - start.y) > 15) moved = true;
          aim = {
            x: p.x,
            y: p.y,
            touch: p.touch
          };
          if (type === "move") {
            if (moved) target = run.phase === "case" ? at(run, p.x, p.y) : null;
            return;
          }
          const look = lensOn() && (moved || held > 0.6);
          start = null;
          if (!look) accuse(run, moved ? at(run, p.x, p.y) : target);
          if (p.touch) {
            if (!run.twist.night) aim = null;
            target = null;
          }
        },
        // arrows jump from citizen to citizen, space accuses, enter blows the whistle
        key(name, isDown, run) {
          if (![
            "left",
            "right",
            "up",
            "down",
            "fire",
            "enter"
          ].includes(name)) return false;
          if (!isDown) return true;
          if (run.phase !== "case") return !!run.offer || run.phase !== "over";
          if (name === "enter") {
            if (!run.blow()) {
              sfx.nope();
              hud.hint(t("hint.whistle", {
                n: run.need() - run.charge
              }), 2);
            }
            return true;
          }
          if (name === "fire") {
            accuse(run, target);
            return true;
          }
          const list2 = run.people.filter((p) => !p.clear), from = target ? spot("p", target) : {
            px: renderer.size.w / 2,
            py: renderer.size.h / 2
          }, d = {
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
          let best = null, bd = 1e9;
          for (const p of list2) {
            if (p === target) continue;
            const q = spot("p", p), dx = q.px - from.px, dy = q.py - from.py, a = dx * d[0] + dy * d[1], b = Math.abs(dx * d[1]) + Math.abs(dy * d[0]);
            if (a < 4 && target) continue;
            const v = (target ? a : 0) + b * 1.8;
            if (v < bd) {
              bd = v;
              best = p;
            }
          }
          if (best) {
            target = best;
            const q = spot("p", best);
            aim = {
              x: q.px,
              y: q.py,
              touch: false
            };
            keys = true;
            sfx.tap();
          }
          return true;
        },
        cancel() {
          start = null;
          aim = null;
          target = null;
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
          "tip.lens",
          "tip.whistle"
        ][run.seed % 3]
      };
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SUSPECTACLE/src/main.js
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
