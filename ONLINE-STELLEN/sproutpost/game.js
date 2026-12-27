// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/meta/common.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/meta/content.js
  var GAME = {
    id: "sproutpost",
    name: "SPROUTPOST",
    logo: [
      "SPROUT",
      "POST"
    ]
  };
  var CONTROL_MODES = [
    "swipe",
    "tap"
  ];
  var SETTINGS = {};
  var SETTING_TOGGLES = [];
  var WORLDS = [
    "farm",
    "glasshouse",
    "harvest",
    "moon",
    "frost"
  ];
  var LEVELS_PER_WORLD = 4;
  var ITEMS = [
    ...items("quill", {
      classic: "common",
      chestnut: "common",
      sand: "common",
      plum: "rare",
      moss: "rare",
      berry: "rare",
      ice: "epic",
      neon: "epic",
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
    ...items("apron", {
      green: "common",
      red: "common",
      check: "rare",
      night: "rare",
      fire: "epic",
      star: "epic",
      gold: "legendary"
    }),
    ...nationItems("apron"),
    ...items("trail", {
      soil: "common",
      leaf: "common",
      petal: "rare",
      dew: "rare",
      star: "epic",
      rainbow: "legendary"
    })
  ];
  var DEFAULTS = {
    quill: "quill_classic",
    hat: "hat_none",
    apron: "apron_green",
    trail: "trail_soil"
  };
  var TRAILS = {
    soil: [
      "#a8683e",
      "#d89a5e"
    ],
    leaf: [
      "#7be05a",
      "#c8f59a"
    ],
    petal: [
      "#ff8ac0",
      "#fff0a0"
    ],
    dew: [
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
    "hat_beanie",
    "apron_red",
    "quill_chestnut",
    "trail_leaf",
    "apron_de",
    "hat_cap",
    "quill_sand",
    "hat_straw",
    "apron_check",
    "apron_at",
    "trail_petal",
    "quill_plum",
    "hat_party",
    "apron_ch",
    "apron_night",
    "quill_moss",
    "hat_phones",
    "trail_dew",
    "apron_fr",
    "quill_berry",
    "apron_fire",
    "hat_wizard",
    "quill_ice",
    "trail_star",
    "apron_star",
    "hat_helmet",
    "quill_neon",
    "trail_rainbow",
    "apron_gold",
    "quill_gold",
    "hat_crown"
  ];
  var ALBUM = [
    {
      title: "world.0",
      items: [
        "wateringcan",
        "gloves",
        "ladybug",
        "goldcarrot"
      ]
    },
    {
      title: "world.1",
      items: [
        "cactus",
        "orchid",
        "thermo",
        "bonsai"
      ]
    },
    {
      title: "world.2",
      items: [
        "rake",
        "acorn",
        "scarecrow",
        "goldapple"
      ]
    },
    {
      title: "world.3",
      items: [
        "lantern",
        "moth",
        "moonflower",
        "comet"
      ]
    },
    {
      title: "world.4",
      items: [
        "snowdrop",
        "sled",
        "icicle",
        "frostrose"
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
      id: "harvests",
      base: 14,
      per: 1.6,
      coins: 90,
      xp: 80
    },
    {
      id: "giants",
      base: 1,
      per: 0.25,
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
      id: "harvests500",
      test: (s2) => stat(s2, "harvests") >= 500,
      xp: 250
    },
    {
      id: "giants25",
      test: (s2) => stat(s2, "giants") >= 25,
      xp: 250
    }
  ];
  var RIVALS = [
    {
      id: "one",
      score: 6e4,
      levels: 7,
      coins: 150
    },
    {
      id: "two",
      score: 48e4,
      levels: 14,
      coins: 350
    },
    {
      id: "three",
      score: 24e5,
      levels: 21,
      coins: 800
    }
  ];
  var RIVAL_GROW = 1.6;
  var DAILY = {
    bot: "casual",
    share: 0.75,
    min: 3e4,
    max: 96e4,
    maxTime: 420,
    maxLevel: 12
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/meta/cosmetics.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/meta/save.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/i18n/kit-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/i18n/more-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/i18n/build-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/i18n/de.js
  var de_default = {
    ...more_de_default,
    ...build_de_default,
    "title.first": "Bau dir einen Garten, den kein Hase knackt!",
    "title.keys": "Pfeile w\xE4hlen ein Beet, Leertaste pflanzt und erntet, 1\u20135 Gem\xFCse",
    "set.c.swipe": "Tippen und wischen",
    "set.c.tap": "Nur tippen",
    "set.c.note.swipe": "Wisch \xFCber reifes Gem\xFCse, um alles auf einmal zu ernten.",
    "set.c.note.tap": "Jedes Beet einzeln antippen.",
    "rank.0": "Blumentopf",
    "rank.1": "Beet",
    "rank.2": "Vorgarten",
    "rank.3": "Gem\xFCsegarten",
    "rank.4": "G\xE4rtnerei",
    "rank.5": "Bauernhof",
    "rank.6": "Landgut",
    "rank.7": "Erntereich",
    "rank.8": "Garten Eden",
    "gift.ripe": "Alles reif!",
    "card.compost": "Kompost",
    "card.compost.t": "Alles w\xE4chst schneller.",
    "card.seeds": "Sament\xFCte",
    "card.seeds.t": "Neue Pflanzen kosten weniger.",
    "card.juice": "Gem\xFCsesaft",
    "card.juice.t": "Alle Pflanzen schie\xDFen st\xE4rker.",
    "card.bark": "Dicke Rinde",
    "card.bark.t": "Pflanzen halten mehr Bisse aus.",
    "card.boom": "Knallernte",
    "card.boom.t": "Ernten trifft die Hasen h\xE4rter.",
    "offer.title.eaten": "ALLES GEFUTTERT!",
    "offer.text": "Weiter mit 2 Herzen und reifem Gem\xFCse.",
    "offer.yes": "Weiterg\xE4rtnern",
    "over.eaten": "ALLES GEFUTTERT!",
    "over.kos": "Hasen",
    "daily.title": "Garten des Tages",
    "rival.name": "Fuchs Ferdinand",
    "rival.short": "Ferdinand",
    "rival.one": "Hobbyg\xE4rtner",
    "rival.two": "Gem\xFCsemeister",
    "rival.three": "K\xFCrbisk\xF6nig",
    "rival.starts": "Ferdinand krempelt die \xC4rmel hoch",
    "rival.out": "Bei {r} ist alles weggefuttert: {n} Punkte!",
    "rival.next": "Als N\xE4chstes: {x} mit {n}",
    "ban.rival": "FERDINAND \xDCBERHOLT!",
    "world.0": "Bauernhof",
    "world.1": "Gew\xE4chshaus",
    "world.2": "Herbstacker",
    "world.3": "Mondgarten",
    "world.4": "Wintergarten",
    "album.wateringcan": "Gie\xDFkanne",
    "album.gloves": "Handschuhe",
    "album.ladybug": "Marienk\xE4fer",
    "album.goldcarrot": "Goldm\xF6hre",
    "album.cactus": "Kaktus",
    "album.orchid": "Orchidee",
    "album.thermo": "Thermometer",
    "album.bonsai": "Bonsai",
    "album.rake": "Harke",
    "album.acorn": "Eichel",
    "album.scarecrow": "Vogelscheuche",
    "album.goldapple": "Goldapfel",
    "album.lantern": "Laterne",
    "album.moth": "Nachtfalter",
    "album.moonflower": "Mondblume",
    "album.comet": "Komet",
    "album.snowdrop": "Schneegl\xF6ckchen",
    "album.sled": "Schlitten",
    "album.icicle": "Eiszapfen",
    "album.frostrose": "Eisrose",
    "slot.quill": "Stacheln",
    "slot.apron": "Sch\xFCrze",
    "slot.trail": "Spuren",
    "item.quill_classic": "Igelbraun",
    "item.quill_chestnut": "Kastanie",
    "item.quill_sand": "Sand",
    "item.quill_plum": "Pflaume",
    "item.quill_moss": "Moos",
    "item.quill_berry": "Himbeere",
    "item.quill_ice": "Eis",
    "item.quill_neon": "Neon",
    "item.quill_gold": "Gold",
    "item.apron_green": "Gr\xFCne Sch\xFCrze",
    "item.apron_red": "Rote Sch\xFCrze",
    "item.apron_check": "Gestreift",
    "item.apron_night": "Mitternacht",
    "item.apron_fire": "Feuer",
    "item.apron_star": "Sternensch\xFCrze",
    "item.apron_gold": "Goldsch\xFCrze",
    "item.trail_soil": "Erde",
    "item.trail_leaf": "Bl\xE4tter",
    "item.trail_petal": "Bl\xFCten",
    "item.trail_dew": "Tau",
    "item.trail_star": "Sterne",
    "item.trail_rainbow": "Regenbogen",
    "task.kos": "Vertreib {n} Hasen",
    "task.bosses": "Besiege den Hasenk\xF6nig {n}-mal",
    "task.harvests": "Ernte {n}-mal",
    "task.giants": "Z\xFCchte {n} Riesengem\xFCse",
    "ach.kos100": "100 Hasen vertrieben",
    "ach.kos1000": "1.000 Hasen vertrieben",
    "ach.kos5000": "5.000 Hasen vertrieben",
    "ach.combo1": "15er-Serie",
    "ach.combo2": "50er-Serie",
    "ach.boss1": "Hasenk\xF6nig besiegt",
    "ach.boss25": "25 Hasenk\xF6nige besiegt",
    "ach.harvests500": "500-mal geerntet",
    "ach.giants25": "25 Riesengem\xFCse",
    "ban.boss": "DER HASENK\xD6NIG!",
    "ban.bossdown": "K\xD6NIG GEST\xDCRZT!",
    "pop.hit": "{n} erwischt!",
    "pop.giant": "RIESENGEM\xDCSE!",
    "tut.plant": "Pflanzen!",
    "tut.harvest": "Ernten!",
    "hint.guard": "Jede Pflanze bewacht ihre Bahn",
    "hint.harvest": "Geld verdient, und die Pflanze ist eine Stufe st\xE4rker!",
    "hint.blast": "Ernten fegt auch die Hasen in der Bahn weg. Warte auf den richtigen Moment!",
    "hint.fever": "Viel ernten f\xFCllt das Fieber oben: dann geht alles doppelt so schnell",
    "hint.water": "Tippst du auf eine wachsende Pflanze, gie\xDFt du sie mit Geld: sofort reif!",
    "tip.water": "Tipp: Zu viel Geld? Gie\xDF die Pflanzen, die gerade gebraucht werden.",
    "new.radish": "Radieschen",
    "new.radish.t": "Schie\xDFt Kerne die Bahn hinauf.",
    "new.pumpkin": "K\xFCrbis",
    "new.pumpkin.t": "Dicke Mauer. Seine Ernte trifft drei Bahnen.",
    "new.chili": "Chili",
    "new.chili.t": "Spuckt Feuer auf kurze Strecke. Stell sie nach vorn!",
    "new.corn": "Mais",
    "new.corn.t": "Wirft Popcorn, das in Nachbarbahnen mit trifft.",
    "new.mint": "Minze",
    "new.mint.t": "Eiskalter Atem macht Hasen langsam.",
    "new.runner": "Sprinter",
    "new.runner.t": "Rennt sehr schnell, h\xE4lt aber wenig aus.",
    "new.pot": "Topfhase",
    "new.pot.t": "Der Blumentopf sch\xFCtzt ihn. Ernten hilft!",
    "new.digger": "W\xFChler",
    "new.digger.t": "Gr\xE4bt sich unter der ersten Reihe durch.",
    "new.brute": "Brocken",
    "new.brute.t": "Langsam, aber sehr z\xE4h und hungrig.",
    "new.boss": "Hasenk\xF6nig",
    "new.boss.t": "Springt von Bahn zu Bahn. Ernte, wenn er davor steht!",
    "tip.wait": "Tipp: Reifes Gem\xFCse schie\xDFt st\xE4rker. Ernte, wenn Hasen in der Bahn sind.",
    "tip.wall": "Tipp: Ein K\xFCrbis vorn h\xE4lt die Hasen auf, w\xE4hrend hinten alles w\xE4chst.",
    "tip.giant": "Tipp: Nach sechs Ernten wird eine Pflanze zum Riesen."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/i18n/kit-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/i18n/more-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/i18n/build-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/i18n/en.js
  var en_default = {
    ...more_en_default,
    ...build_en_default,
    "title.first": "Grow a garden no rabbit can crack!",
    "title.keys": "Arrows pick a bed, space plants and harvests, 1\u20135 vegetables",
    "set.c.swipe": "Tap and swipe",
    "set.c.tap": "Tap only",
    "set.c.note.swipe": "Swipe across ripe vegetables to harvest them all at once.",
    "set.c.note.tap": "Tap every bed on its own.",
    "rank.0": "Flowerpot",
    "rank.1": "Garden Bed",
    "rank.2": "Front Yard",
    "rank.3": "Veggie Patch",
    "rank.4": "Nursery",
    "rank.5": "Farm",
    "rank.6": "Country Estate",
    "rank.7": "Harvest Realm",
    "rank.8": "Garden of Eden",
    "gift.ripe": "All ripe!",
    "card.compost": "Compost",
    "card.compost.t": "Everything grows faster.",
    "card.seeds": "Seed Bag",
    "card.seeds.t": "New plants cost less.",
    "card.juice": "Veggie Juice",
    "card.juice.t": "All plants shoot harder.",
    "card.bark": "Thick Bark",
    "card.bark.t": "Plants survive more bites.",
    "card.boom": "Boom Harvest",
    "card.boom.t": "Harvesting hits rabbits harder.",
    "offer.title.eaten": "ALL EATEN UP!",
    "offer.text": "Go on with 2 hearts and ripe vegetables.",
    "offer.yes": "Keep growing",
    "over.eaten": "ALL EATEN UP!",
    "over.kos": "Rabbits",
    "daily.title": "Garden of the Day",
    "rival.name": "Ferdinand Fox",
    "rival.short": "Ferdinand",
    "rival.one": "Hobby Gardener",
    "rival.two": "Veggie Master",
    "rival.three": "Pumpkin King",
    "rival.starts": "Ferdinand rolls up his sleeves",
    "rival.out": "{r} lost every last leaf: {n} points!",
    "rival.next": "Up next: {x} with {n}",
    "ban.rival": "FERDINAND BEATEN!",
    "world.0": "Farm",
    "world.1": "Greenhouse",
    "world.2": "Autumn Field",
    "world.3": "Moon Garden",
    "world.4": "Winter Garden",
    "album.wateringcan": "Watering Can",
    "album.gloves": "Gloves",
    "album.ladybug": "Ladybug",
    "album.goldcarrot": "Golden Carrot",
    "album.cactus": "Cactus",
    "album.orchid": "Orchid",
    "album.thermo": "Thermometer",
    "album.bonsai": "Bonsai",
    "album.rake": "Rake",
    "album.acorn": "Acorn",
    "album.scarecrow": "Scarecrow",
    "album.goldapple": "Golden Apple",
    "album.lantern": "Lantern",
    "album.moth": "Moth",
    "album.moonflower": "Moonflower",
    "album.comet": "Comet",
    "album.snowdrop": "Snowdrop",
    "album.sled": "Sled",
    "album.icicle": "Icicle",
    "album.frostrose": "Frost Rose",
    "slot.quill": "Quills",
    "slot.apron": "Apron",
    "slot.trail": "Tracks",
    "item.quill_classic": "Hedgehog Brown",
    "item.quill_chestnut": "Chestnut",
    "item.quill_sand": "Sand",
    "item.quill_plum": "Plum",
    "item.quill_moss": "Moss",
    "item.quill_berry": "Raspberry",
    "item.quill_ice": "Ice",
    "item.quill_neon": "Neon",
    "item.quill_gold": "Gold",
    "item.apron_green": "Green Apron",
    "item.apron_red": "Red Apron",
    "item.apron_check": "Striped",
    "item.apron_night": "Midnight",
    "item.apron_fire": "Fire",
    "item.apron_star": "Star Apron",
    "item.apron_gold": "Golden Apron",
    "item.trail_soil": "Soil",
    "item.trail_leaf": "Leaves",
    "item.trail_petal": "Petals",
    "item.trail_dew": "Dew",
    "item.trail_star": "Stars",
    "item.trail_rainbow": "Rainbow",
    "task.kos": "Chase off {n} rabbits",
    "task.bosses": "Beat the Rabbit King {n} times",
    "task.harvests": "Harvest {n} times",
    "task.giants": "Giant vegetables grown: {n}",
    "ach.kos100": "100 rabbits chased off",
    "ach.kos1000": "1,000 rabbits chased off",
    "ach.kos5000": "5,000 rabbits chased off",
    "ach.combo1": "Streak of 15",
    "ach.combo2": "Streak of 50",
    "ach.boss1": "Rabbit King beaten",
    "ach.boss25": "25 Rabbit Kings beaten",
    "ach.harvests500": "500 harvests",
    "ach.giants25": "25 giant vegetables",
    "ban.boss": "THE RABBIT KING!",
    "ban.bossdown": "KING DETHRONED!",
    "pop.hit": "{n} caught!",
    "pop.giant": "GIANT VEGGIE!",
    "tut.plant": "Plant!",
    "tut.harvest": "Harvest!",
    "hint.guard": "Every plant guards its own lane",
    "hint.harvest": "Money earned, and the plant is one level stronger!",
    "hint.blast": "Harvesting also blasts the rabbits in that lane. Wait for the right moment!",
    "hint.fever": "Lots of harvests fill the fever bar on top: then everything runs twice as fast",
    "hint.water": "Tap a growing plant to water it with money: ripe at once!",
    "tip.water": "Tip: Too much money? Water the plants you need right now.",
    "new.radish": "Radish",
    "new.radish.t": "Shoots seeds up the lane.",
    "new.pumpkin": "Pumpkin",
    "new.pumpkin.t": "A thick wall. Its harvest hits three lanes.",
    "new.chili": "Chili",
    "new.chili.t": "Breathes fire at short range. Put it in front!",
    "new.corn": "Corn",
    "new.corn.t": "Throws popcorn that also hits the lanes next door.",
    "new.mint": "Mint",
    "new.mint.t": "Its icy breath slows rabbits down.",
    "new.runner": "Sprinter",
    "new.runner.t": "Runs very fast but is easy to knock out.",
    "new.pot": "Pot Rabbit",
    "new.pot.t": "The flowerpot protects it. Harvesting helps!",
    "new.digger": "Digger",
    "new.digger.t": "Tunnels under the front row.",
    "new.brute": "Brute",
    "new.brute.t": "Slow, but very tough and hungry.",
    "new.boss": "Rabbit King",
    "new.boss.t": "Jumps from lane to lane. Harvest when it stands in front!",
    "tip.wait": "Tip: Ripe vegetables shoot harder. Harvest when rabbits are in the lane.",
    "tip.wall": "Tip: A pumpkin in front holds the rabbits while the back row grows.",
    "tip.giant": "Tip: After six harvests a plant turns into a giant."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/core/run-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/core/build-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/core/data.js
  var FIELD = {
    lanes: 5,
    rows: 4,
    bed: 3.6,
    fence: 7.75
  };
  var bedY = (row) => FIELD.bed + row + 0.5;
  var PLANTS = {
    radish: {
      cost: 25,
      hp: 9,
      dmg: 1.5,
      every: 0.75,
      range: 9,
      from: 1,
      grow: 6.5
    },
    pumpkin: {
      cost: 30,
      hp: 48,
      dmg: 0,
      every: 9,
      range: 0,
      from: 1,
      grow: 8
    },
    chili: {
      cost: 60,
      hp: 13,
      dmg: 3.2,
      every: 0.8,
      range: 2.5,
      from: 2,
      grow: 7
    },
    corn: {
      cost: 85,
      hp: 9,
      dmg: 4.2,
      every: 1.7,
      range: 9,
      from: 4,
      grow: 9,
      splash: 1
    },
    mint: {
      cost: 70,
      hp: 11,
      dmg: 0.9,
      every: 1.3,
      range: 3.6,
      from: 6,
      grow: 8,
      slow: 1.7
    }
  };
  var KINDS = Object.keys(PLANTS);
  var GROW = {
    small: 0.45,
    ripe: 1.3,
    level: 1.5,
    max: 6,
    slower: 1.1,
    hp: 1.38,
    price: 0.09,
    gold: 0.62,
    goldUp: 1.42,
    blast: 6,
    reach: 3.2,
    water: 1.15,
    waterUp: 1.62
  };
  var FOES = {
    bunny: {
      hp: 5,
      v: 0.62,
      bite: 2.2,
      gold: 5,
      from: 1
    },
    runner: {
      hp: 4,
      v: 1.35,
      bite: 2,
      gold: 6,
      from: 2
    },
    pot: {
      hp: 17,
      v: 0.46,
      bite: 2.6,
      gold: 11,
      from: 3
    },
    digger: {
      hp: 8,
      v: 0.8,
      bite: 2.6,
      gold: 10,
      from: 5
    },
    brute: {
      hp: 48,
      v: 0.33,
      bite: 8,
      gold: 26,
      from: 7
    },
    boss: {
      hp: 105,
      v: 0.2,
      bite: 22,
      gold: 90,
      from: 99
    }
  };
  var WAVES = {
    boss: 4,
    count: (n) => Math.round(5 + 2.1 * n + 0.05 * n * n),
    gap: (n) => (n < 2 ? 2.7 : 1.75) / (1 + 0.13 * (n - 1)),
    hp: (n) => (n < 2 ? 0.8 : 1) + 0.13 * (n - 1) + 0.035 * (n - 1) ** 2 + 55e-4 * (n - 1) ** 3,
    speed: (n) => 1 + 0.012 * (n - 1),
    bossHp: (k) => 1 + 0.9 * (k - 1)
  };
  var PTS = {
    ko: 10,
    harvest: 15,
    boss: 600
  };
  var cardAfter = (n) => n === 1 || n % 2 === 0;
  var CARDS = {
    compost: {
      max: 4
    },
    seeds: {
      max: 3
    },
    juice: {
      max: 4
    },
    bark: {
      max: 3
    },
    boom: {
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
    reason: "eaten",
    combo: {
      step: 5,
      time: 4
    },
    wave: 120,
    intro: 0.9,
    clear: 1.3,
    pay: {
      ko: 0.45,
      xp: 0.9
    },
    cards: CARDS,
    cardAfter,
    stats: {
      ...BUILD_STATS,
      harvests: 0,
      giants: 0,
      waters: 0
    },
    build: {
      gold: 75,
      fever: {
        need: 1,
        time: 6
      },
      gift: {
        first: 9,
        every: 15,
        life: 8,
        gold: (n) => 22 + 9 * n
      },
      ranks: [
        90,
        260,
        600,
        1200,
        2300,
        4200,
        7500,
        13e3
      ],
      rankGold: (n) => 25 * n
    }
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/meta/progression.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/render/palette.js
  var INK = "#2a2238";
  var WORLD = {
    farm: {
      grass: [
        "#9ade5a",
        "#8bd04c"
      ],
      soil: [
        "#b0703f",
        "#8a4f2a"
      ],
      hedge: [
        "#4fae4a",
        "#2f7f3a"
      ],
      path: "#f2dba0",
      wall: "#fff0d0",
      roof: "#e8604a",
      fence: "#ffffff",
      air: "#fff6c0",
      drift: "dot"
    },
    glasshouse: {
      grass: [
        "#6fd0a8",
        "#5fc09a"
      ],
      soil: [
        "#9a6a4a",
        "#744a34"
      ],
      hedge: [
        "#2f9a7a",
        "#1d6a5a"
      ],
      path: "#dff4ec",
      wall: "#e8fbff",
      roof: "#4ab4c8",
      fence: "#c8f4ff",
      air: "#ffffff",
      drift: "rise"
    },
    harvest: {
      grass: [
        "#f0c04a",
        "#e2ae3c"
      ],
      soil: [
        "#9a5a34",
        "#743e24"
      ],
      hedge: [
        "#d8743a",
        "#a84a2a"
      ],
      path: "#ffe8b8",
      wall: "#ffe0b8",
      roof: "#a83e3a",
      fence: "#fff0d8",
      air: "#e8683a",
      drift: "leaf"
    },
    moon: {
      grass: [
        "#5a6ac8",
        "#4e5cb8"
      ],
      soil: [
        "#6a4a7a",
        "#4e345e"
      ],
      hedge: [
        "#3a4a9a",
        "#26306e"
      ],
      path: "#a8a4e8",
      wall: "#c8c4f8",
      roof: "#6a4ac8",
      fence: "#d8d4ff",
      air: "#fff6a0",
      drift: "rise"
    },
    frost: {
      grass: [
        "#dff2ff",
        "#cde6fa"
      ],
      soil: [
        "#8a6a62",
        "#664a48"
      ],
      hedge: [
        "#8ac4d8",
        "#5a94b0"
      ],
      path: "#ffffff",
      wall: "#fff",
      roof: "#4a86c8",
      fence: "#ffffff",
      air: "#ffffff",
      drift: "dot"
    }
  };
  var QUILL = {
    classic: [
      "#8a5a3a",
      "#5c3824"
    ],
    chestnut: [
      "#b0562e",
      "#7a3018"
    ],
    sand: [
      "#e0b878",
      "#b08448"
    ],
    plum: [
      "#9a5ab0",
      "#643480"
    ],
    moss: [
      "#7a9a3e",
      "#4e6a24"
    ],
    berry: [
      "#e04a7a",
      "#a02652"
    ],
    ice: [
      "#a8e4ff",
      "#5aa8dc"
    ],
    neon: [
      "#5affb0",
      "#1ab07a"
    ],
    gold: [
      "#ffdc4a",
      "#e0981e"
    ]
  };
  var APRON = {
    green: [
      "#3fae5a",
      "#3fae5a"
    ],
    red: [
      "#e8484e",
      "#e8484e"
    ],
    check: [
      "#ffffff",
      "#4a9ae0",
      "#ffffff",
      "#4a9ae0",
      "#ffffff"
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/render/draw-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/render/figures.js
  var leaf = (c, x, y, w, h, rot, fill = "#5cc84a") => {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(-w, -h * 0.55, 0, -h);
    c.quadraticCurveTo(w, -h * 0.55, 0, 0);
    c.closePath();
    paint(c, fill);
    c.beginPath();
    c.moveTo(0, -h * 0.12);
    c.lineTo(0, -h * 0.72);
    paint(c, null, "rgba(20,70,30,0.45)", 0.03);
    c.restore();
  };
  var smile = (c, y, w = 0.09, open = 0) => {
    c.beginPath();
    if (open) {
      ell(c, 0, y, w * 0.9, w * (0.6 + open * 0.6));
      paint(c, "#7a1f2e", INK, 0.035);
    } else {
      c.arc(0, y - w * 0.5, w, 0.35, Math.PI - 0.35);
      paint(c, null, INK, 0.04);
    }
  };
  var VEG = {
    radish(c, o) {
      const s2 = o.shot || 0;
      c.translate(0, -s2 * 0.06);
      for (const [a, h] of [
        [
          -0.55,
          0.42
        ],
        [
          0.55,
          0.42
        ],
        [
          0,
          0.52
        ]
      ]) leaf(c, 0, -0.26, 0.17, h, a + Math.sin(o.t * 2 + a) * 0.06);
      c.save();
      c.scale(1 + s2 * 0.12, 1 - s2 * 0.1);
      c.beginPath();
      c.moveTo(0, 0.42);
      c.quadraticCurveTo(-0.07, 0.36, -0.12, 0.3);
      c.bezierCurveTo(-0.52, 0.18, -0.4, -0.34, 0, -0.32);
      c.bezierCurveTo(0.4, -0.34, 0.52, 0.18, 0.12, 0.3);
      c.quadraticCurveTo(0.07, 0.36, 0, 0.42);
      c.closePath();
      paint(c, grad(c, -0.3, 0.4, "#ff6a9a", "#fff0f4"));
      ell(c, -0.18, -0.12, 0.07, 0.11, 0.5);
      c.fillStyle = "rgba(255,255,255,0.7)";
      c.fill();
      eyes(c, 0, -0.02, 0.14, 0.095, -1.57, o.mood, o.t);
      smile(c, 0.17, 0.07, s2);
      c.restore();
    },
    pumpkin(c, o) {
      leaf(c, 0.02, -0.28, 0.13, 0.3, 0.9 + Math.sin(o.t * 2) * 0.06);
      tube(c, [
        0,
        -0.28,
        -0.03,
        -0.42,
        0.07,
        -0.48
      ], 0.09, "#5aa03a");
      const h = o.hurt || 0;
      for (const [x, w] of [
        [
          -0.26,
          0.2
        ],
        [
          0.26,
          0.2
        ],
        [
          0,
          0.28
        ]
      ]) {
        ell(c, x, 0.04, w, 0.35);
        paint(c, grad(c, -0.32, 0.4, h > 0.6 ? "#e08a3a" : "#ffb03a", "#f0701e"));
      }
      ell(c, -0.12, -0.16, 0.05, 0.1, 0.3);
      c.fillStyle = "rgba(255,255,255,0.6)";
      c.fill();
      eyes(c, 0, 0, 0.17, 0.1, -1.57, h > 0.6 ? "scared" : o.mood || "", o.t);
      c.beginPath();
      c.moveTo(-0.15, 0.17);
      c.lineTo(-0.07, 0.23);
      c.lineTo(0, 0.18);
      c.lineTo(0.07, 0.23);
      c.lineTo(0.15, 0.17);
      paint(c, null, INK, 0.045);
      if (h > 0.35) {
        curve(c, [
          0.3,
          -0.24,
          0.2,
          -0.14,
          0.3,
          -0.04
        ]);
        paint(c, null, INK, 0.035);
      }
    },
    chili(c, o) {
      const s2 = o.shot || 0;
      c.save();
      c.rotate(Math.sin(o.t * 3) * 0.05);
      leaf(c, -0.03, -0.32, 0.12, 0.26, -0.8);
      tube(c, [
        0,
        -0.3,
        0.02,
        -0.42,
        0.1,
        -0.46
      ], 0.08, "#4aa03a");
      c.beginPath();
      c.moveTo(-0.24, -0.26);
      c.bezierCurveTo(-0.38, 0.1, -0.2, 0.36, 0.3, 0.42);
      c.bezierCurveTo(0.12, 0.26, 0.3, 0, 0.24, -0.26);
      c.quadraticCurveTo(0, -0.4, -0.24, -0.26);
      c.closePath();
      paint(c, grad(c, -0.3, 0.42, "#ff5a3a", "#d81e2e"));
      ell(c, -0.16, -0.12, 0.045, 0.12, 0.1);
      c.fillStyle = "rgba(255,255,255,0.6)";
      c.fill();
      eyes(c, 0, -0.08, 0.125, 0.09, -1.57, o.mood || "angry", o.t);
      smile(c, 0.12, 0.08, s2);
      c.restore();
    },
    corn(c, o) {
      const s2 = o.shot || 0;
      c.translate(0, s2 * 0.08);
      rr(c, -0.2, -0.46, 0.4, 0.82, 0.2);
      paint(c, grad(c, -0.46, 0.36, "#ffe86a", "#ffb81e"));
      c.save();
      rr(c, -0.18, -0.44, 0.36, 0.78, 0.18);
      c.clip();
      c.strokeStyle = "rgba(190,110,10,0.45)";
      c.lineWidth = 0.022;
      for (let i = -1; i < 3; i++) {
        c.beginPath();
        c.moveTo(i * 0.1 - 0.05, -0.5);
        c.lineTo(i * 0.1 - 0.05, 0.4);
        c.stroke();
      }
      for (let i = 0; i < 8; i++) {
        c.beginPath();
        c.moveTo(-0.2, -0.42 + i * 0.11);
        c.lineTo(0.2, -0.42 + i * 0.11);
        c.stroke();
      }
      c.restore();
      for (const d of [
        -1,
        1
      ]) {
        c.beginPath();
        c.moveTo(d * 0.04, 0.42);
        c.quadraticCurveTo(d * 0.5, 0.3, d * 0.34, -0.2 - s2 * 0.05);
        c.quadraticCurveTo(d * 0.16, 0.05, d * 0.04, 0.42);
        c.closePath();
        paint(c, "#6ac84a");
      }
      eyes(c, 0, -0.16, 0.1, 0.08, -1.57, o.mood, o.t);
      smile(c, 0, 0.055, s2);
    },
    mint(c, o) {
      const s2 = o.shot || 0;
      for (const [a, h, f] of [
        [
          -1.25,
          0.44,
          "#4ad0b8"
        ],
        [
          1.25,
          0.44,
          "#4ad0b8"
        ],
        [
          -0.62,
          0.52,
          "#6ae4cc"
        ],
        [
          0.62,
          0.52,
          "#6ae4cc"
        ],
        [
          0,
          0.56,
          "#9af4e0"
        ]
      ]) leaf(c, 0, 0.14, 0.24 + s2 * 0.04, h, a + Math.sin(o.t * 2.4 + a) * 0.05, f);
      ell(c, 0, 0.12, 0.25, 0.23);
      paint(c, grad(c, -0.1, 0.34, "#c8fff0", "#4ad0c0"));
      eyes(c, 0, 0.07, 0.105, 0.08, -1.57, o.mood, o.t);
      smile(c, 0.22, 0.05, s2);
    }
  };
  function drawPlant(c, kind, o = {}) {
    VEG[kind](c, {
      t: 0,
      mood: "",
      g: 1,
      ...o
    });
  }
  function drawSprout(c, t2 = 0, k = 1) {
    c.scale(k, k);
    tube(c, [
      0,
      0.3,
      0.02,
      0.1,
      0,
      -0.04
    ], 0.07, "#5cc84a");
    leaf(c, 0, 0, 0.12, 0.3, -0.85 + Math.sin(t2 * 3) * 0.08);
    leaf(c, 0, 0, 0.12, 0.3, 0.85 - Math.sin(t2 * 3) * 0.08);
  }
  var COAT = {
    bunny: [
      "#f4e4d4",
      "#d8b898"
    ],
    runner: [
      "#ffd0d8",
      "#f08aa0"
    ],
    pot: [
      "#d8d0e8",
      "#a89cc8"
    ],
    digger: [
      "#c8a884",
      "#96704e"
    ],
    brute: [
      "#a4acc0",
      "#6c7694"
    ],
    boss: [
      "#8a5ac0",
      "#5a2e90"
    ]
  };
  function drawRabbit(c, kind, o = {}) {
    const { t: t2 = 0, eat = false, lit = 0, slow = 0, hop = 0 } = o, [a, b] = COAT[kind], big = kind === "boss" ? 1.75 : kind === "brute" ? 1.32 : 1, run = eat ? 0 : Math.abs(Math.sin(t2 * (kind === "runner" ? 11 : 7))), y = -run * 0.13 - hop * 0.9, fat = kind === "brute" || kind === "boss" ? 1.18 : 1;
    c.save();
    c.scale(big, big);
    c.fillStyle = "rgba(0,0,0,0.24)";
    ell(c, 0, 0.36, 0.3 * fat * (1 - run * 0.2), 0.1);
    c.fill();
    c.translate(0, y);
    if (kind === "runner") c.rotate(Math.sin(t2 * 11) * 0.08);
    if (eat) c.rotate(Math.sin(t2 * 16) * 0.07);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.15 * fat, 0.33 + (s2 > 0 ? run : 1 - run) * 0.05, 0.12, 0.075);
      paint(c, a);
    }
    for (const s2 of [
      -1,
      1
    ]) {
      c.save();
      c.translate(s2 * 0.12, -0.3);
      c.rotate(s2 * (0.16 + run * 0.18) + (kind === "digger" && s2 > 0 ? 0.6 : 0));
      ell(c, 0, -0.2, 0.085, 0.24);
      paint(c, a);
      ell(c, 0, -0.18, 0.04, 0.16);
      c.fillStyle = "#ff9aa8";
      c.fill();
      c.restore();
    }
    ell(c, 0, 0.16, 0.24 * fat, 0.22);
    paint(c, grad(c, -0.1, 0.38, a, b));
    if (kind === "boss") {
      c.beginPath();
      c.moveTo(-0.24, 0.02);
      c.lineTo(-0.42, 0.42);
      c.quadraticCurveTo(0, 0.3, 0.42, 0.42);
      c.lineTo(0.24, 0.02);
      c.closePath();
      paint(c, "#e8384e");
      ell(c, 0, 0.2, 0.19, 0.17);
      paint(c, a);
    }
    ell(c, 0, -0.12, 0.28 * fat, 0.25);
    paint(c, grad(c, -0.36, 0.12, a, b));
    eyes(c, 0, -0.14, 0.115 * fat, 0.082, 1.57, lit > 0 ? "scared" : kind === "bunny" ? "" : "angry", t2);
    ell(c, 0, -0.03, 0.045, 0.032);
    c.fillStyle = "#ff6a8a";
    c.fill();
    rr(c, -0.055, 0.01, 0.11, eat ? 0.1 + Math.sin(t2 * 16) * 0.03 : 0.085, 0.02);
    paint(c, "#fff", INK, 0.03);
    if (kind === "runner") {
      rr(c, -0.28, -0.29, 0.56, 0.09, 0.04);
      paint(c, "#e8384e", INK, 0.04);
    }
    if (kind === "pot") {
      poly(c, [
        [
          -0.3,
          -0.22
        ],
        [
          -0.23,
          -0.6
        ],
        [
          0.23,
          -0.6
        ],
        [
          0.3,
          -0.22
        ]
      ]);
      paint(c, grad(c, -0.6, -0.2, "#e88a5a", "#b8542e"));
      rr(c, -0.34, -0.29, 0.68, 0.12, 0.05);
      paint(c, "#d86a3e");
    }
    if (kind === "digger") {
      c.save();
      c.translate(0, -0.3);
      hat(c, "helmet");
      ell(c, 0, -0.1, 0.08);
      paint(c, "#fff8b0", INK, 0.04);
      c.restore();
    }
    if (kind === "brute") {
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.34, 0.14, 0.12, 0.13);
        paint(c, a);
      }
      curve(c, [
        -0.2,
        -0.27,
        -0.12,
        -0.23,
        -0.04,
        -0.24
      ]);
      paint(c, null, INK, 0.06);
    }
    if (kind === "boss") {
      c.save();
      c.translate(0, -0.33);
      c.scale(0.8, 0.8);
      hat(c, "crown");
      c.restore();
    }
    if (lit > 0) {
      c.globalAlpha = 0.45;
      ell(c, 0, 0, 0.32 * fat, 0.42);
      c.fillStyle = "#fff";
      c.fill();
      c.globalAlpha = 1;
    }
    if (slow > 0) {
      c.globalAlpha = 0.4;
      ell(c, 0, 0.02, 0.34 * fat, 0.42);
      c.fillStyle = "#7ae8ff";
      c.fill();
      c.globalAlpha = 1;
    }
    c.restore();
  }
  function drawMound(c, t2 = 0) {
    for (const [x, y, r] of [
      [
        -0.2,
        0.18,
        0.2
      ],
      [
        0.2,
        0.2,
        0.18
      ],
      [
        0,
        0.1,
        0.26
      ]
    ]) {
      ell(c, x, y, r + Math.sin(t2 * 9 + x * 9) * 0.02, r * 0.75);
      paint(c, "#8a5230");
    }
    ell(c, -0.06, 0.02, 0.06, 0.03);
    c.fillStyle = "rgba(255,255,255,0.3)";
    c.fill();
  }
  function drawHog(c, { look = {}, t: t2 = 0, mood = "", wave = 0 } = {}) {
    const [a, b] = QUILL[look.quill] || QUILL.classic, br = Math.sin(t2 * 2.6) * 0.015;
    c.fillStyle = "rgba(0,0,0,0.24)";
    ell(c, 0, 0.02, 0.5, 0.12);
    c.fill();
    c.beginPath();
    for (let i = 0; i <= 22; i++) {
      const u = Math.PI * 0.86 + i / 22 * Math.PI * 1.28, r = i % 2 ? 0.6 : 0.76;
      c[i ? "lineTo" : "moveTo"](Math.cos(u) * r, -0.66 + Math.sin(u) * r * 1.08 - br);
    }
    c.closePath();
    paint(c, grad(c, -1.4, -0.1, a, b), INK, 0.06);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.2, -0.05, 0.15, 0.09);
      paint(c, "#e8b48a");
    }
    ell(c, 0, -0.42, 0.42, 0.42);
    paint(c, "#ffe4c4");
    c.save();
    c.beginPath();
    c.moveTo(-0.3, -0.56);
    c.lineTo(0.3, -0.56);
    c.lineTo(0.38, -0.14);
    c.quadraticCurveTo(0, 0.04, -0.38, -0.14);
    c.closePath();
    flag(c, colsOf(APRON, look.apron), [
      -0.4,
      -0.56,
      0.8,
      0.54
    ], dirOf(look.apron));
    c.beginPath();
    c.moveTo(-0.3, -0.56);
    c.lineTo(0.3, -0.56);
    c.lineTo(0.38, -0.14);
    c.quadraticCurveTo(0, 0.04, -0.38, -0.14);
    c.closePath();
    paint(c, null, INK, 0.05);
    rr(c, -0.14, -0.34, 0.28, 0.16, 0.05);
    paint(c, "rgba(255,255,255,0.5)", INK, 0.035);
    c.restore();
    for (const s2 of [
      -1,
      1
    ]) {
      const up = s2 > 0 ? wave : 0;
      tube(c, [
        s2 * 0.36,
        -0.52,
        s2 * 0.58,
        -0.44 - up * 0.3,
        s2 * (0.56 + up * 0.1),
        -0.26 - up * (0.72 + Math.sin(t2 * 14) * 0.08)
      ], 0.12, "#e8b48a");
    }
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.34, -1.12, 0.12);
      paint(c, "#e8b48a");
    }
    ell(c, 0, -0.88, 0.4, 0.34);
    paint(c, "#ffe4c4");
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.27, -0.78, 0.08, 0.05);
      c.fillStyle = "#ffb0a0";
      c.fill();
    }
    eyes(c, 0, -0.93, 0.16, 0.105, -1.4, mood, t2);
    ell(c, 0, -0.8, 0.075, 0.058);
    paint(c, INK, null);
    ell(c, -0.02, -0.82, 0.02);
    c.fillStyle = "#fff";
    c.fill();
    if (mood === "dizzy") {
      c.beginPath();
      c.arc(0, -0.62, 0.08, Math.PI * 1.15, Math.PI * 1.85);
      paint(c, null, INK, 0.04);
    } else {
      c.save();
      c.translate(0, -0.7);
      smile(c, 0, 0.08, mood === "happy" ? 0.8 : 0);
      c.restore();
    }
    c.save();
    c.translate(0, -1.17);
    c.scale(1.1, 1.1);
    hat(c, look.hat?.replace("hat_", ""), t2);
    c.restore();
  }
  function drawCoin(c) {
    ell(c, 0, 0, 0.62);
    paint(c, "#ffd23f", INK, 0.12);
    ell(c, 0, 0, 0.42);
    c.fillStyle = "#ffb81e";
    c.fill();
    rr(c, -0.07, -0.26, 0.14, 0.52, 0.05);
    c.fillStyle = "#fff3a0";
    c.fill();
  }
  var DRAW = {
    ...Object.fromEntries(Object.keys(VEG).map((k) => [
      k,
      (c) => drawPlant(c, k, {
        t: 0.4
      })
    ])),
    ...Object.fromEntries(Object.keys(COAT).map((k) => [
      k,
      (c) => drawRabbit(c, k, {
        t: 0.2
      })
    ]))
  };
  var G = "#ffd23f";
  var W = "#ffffff";
  var FINDS = {
    wateringcan: [
      [
        "l",
        [
          -0.3,
          0.1,
          -0.62,
          -0.3,
          -0.2,
          -0.32
        ],
        0.08,
        "#5ab4e8"
      ],
      [
        "p",
        [
          [
            0.2,
            0.2
          ],
          [
            0.62,
            -0.32
          ],
          [
            0.7,
            -0.2
          ],
          [
            0.3,
            0.34
          ]
        ],
        "#5ab4e8"
      ],
      [
        "r",
        -0.34,
        -0.2,
        0.64,
        0.6,
        0.1,
        "#7accf4"
      ],
      [
        "h",
        -0.18,
        -0.04,
        0.09
      ]
    ],
    gloves: [
      [
        "r",
        -0.46,
        -0.1,
        0.4,
        0.5,
        0.16,
        "#ffb03a"
      ],
      [
        "e",
        -0.5,
        0,
        0.1,
        0.17,
        "#ffb03a",
        0.5
      ],
      [
        "r",
        0.06,
        -0.24,
        0.4,
        0.5,
        0.16,
        "#5cc84a"
      ],
      [
        "e",
        0.5,
        -0.12,
        0.1,
        0.17,
        "#5cc84a",
        -0.5
      ],
      [
        "r",
        -0.48,
        0.3,
        0.44,
        0.13,
        0.04,
        W
      ],
      [
        "r",
        0.04,
        0.16,
        0.44,
        0.13,
        0.04,
        W
      ]
    ],
    ladybug: [
      [
        "e",
        0,
        -0.36,
        0.2,
        0.16,
        INK
      ],
      [
        "e",
        0,
        0.04,
        0.44,
        0.42,
        "#f0384a"
      ],
      [
        "l",
        [
          0,
          -0.36,
          0,
          0,
          0,
          0.42
        ],
        0.02,
        INK
      ],
      [
        "d",
        -0.2,
        -0.04,
        0.09
      ],
      [
        "d",
        0.2,
        -0.04,
        0.09
      ],
      [
        "d",
        -0.17,
        0.24,
        0.08
      ],
      [
        "d",
        0.17,
        0.24,
        0.08
      ],
      [
        "h",
        -0.24,
        -0.2,
        0.08
      ]
    ],
    goldcarrot: [
      [
        "e",
        -0.12,
        -0.44,
        0.08,
        0.2,
        "#5cc84a",
        -0.4
      ],
      [
        "e",
        0.12,
        -0.44,
        0.08,
        0.2,
        "#5cc84a",
        0.4
      ],
      [
        "p",
        [
          [
            -0.24,
            -0.26
          ],
          [
            0.24,
            -0.26
          ],
          [
            0.04,
            0.56
          ],
          [
            -0.04,
            0.56
          ]
        ],
        G
      ],
      [
        "k",
        [
          -0.18,
          -0.06,
          -0.08,
          0,
          0,
          -0.04
        ],
        0.04
      ],
      [
        "k",
        [
          0.14,
          0.14,
          0.06,
          0.18,
          0,
          0.14
        ],
        0.04
      ],
      [
        "h",
        -0.1,
        -0.14,
        0.07
      ]
    ],
    cactus: [
      [
        "r",
        -0.28,
        0.2,
        0.56,
        0.34,
        0.06,
        "#d86a3e"
      ],
      [
        "r",
        -0.17,
        -0.5,
        0.34,
        0.74,
        0.17,
        "#4ab05a"
      ],
      [
        "r",
        -0.44,
        -0.22,
        0.2,
        0.3,
        0.1,
        "#4ab05a"
      ],
      [
        "r",
        0.24,
        -0.34,
        0.2,
        0.34,
        0.1,
        "#4ab05a"
      ],
      [
        "s",
        0,
        -0.5,
        0.17,
        6,
        0.5,
        "#ff7ab0"
      ]
    ],
    orchid: [
      [
        "l",
        [
          0,
          0.54,
          0.1,
          0.2,
          0,
          -0.02
        ],
        0.06,
        "#4aa03a"
      ],
      [
        "e",
        -0.24,
        -0.14,
        0.22,
        0.17,
        "#e88af0",
        0.4
      ],
      [
        "e",
        0.24,
        -0.14,
        0.22,
        0.17,
        "#e88af0",
        -0.4
      ],
      [
        "e",
        0,
        -0.4,
        0.16,
        0.2,
        "#f4b0fa"
      ],
      [
        "e",
        0,
        0.04,
        0.13,
        0.17,
        "#c040d0"
      ],
      [
        "e",
        0,
        -0.14,
        0.08,
        0.08,
        G
      ]
    ],
    thermo: [
      [
        "r",
        -0.24,
        -0.56,
        0.48,
        1.12,
        0.12,
        "#f4e4c4"
      ],
      [
        "r",
        -0.06,
        -0.42,
        0.12,
        0.66,
        0.06,
        W
      ],
      [
        "r",
        -0.04,
        -0.12,
        0.08,
        0.4,
        0.03,
        "#f0384a"
      ],
      [
        "e",
        0,
        0.32,
        0.13,
        0.13,
        "#f0384a"
      ]
    ],
    bonsai: [
      [
        "r",
        -0.42,
        0.3,
        0.84,
        0.22,
        0.06,
        "#4a7ac8"
      ],
      [
        "l",
        [
          0,
          0.32,
          -0.2,
          0.1,
          0.08,
          -0.14
        ],
        0.12,
        "#8a5a36"
      ],
      [
        "e",
        -0.22,
        -0.16,
        0.26,
        0.17,
        "#4ab05a"
      ],
      [
        "e",
        0.24,
        -0.22,
        0.28,
        0.18,
        "#5cc84a"
      ],
      [
        "e",
        0,
        -0.42,
        0.24,
        0.16,
        "#7ade5a"
      ]
    ],
    rake: [
      [
        "l",
        [
          0.34,
          0.56,
          0,
          0.1,
          -0.2,
          -0.24
        ],
        0.09,
        "#c98a52"
      ],
      [
        "l",
        [
          -0.52,
          -0.1,
          -0.2,
          -0.3,
          0.1,
          -0.5
        ],
        0.09,
        "#f0384a"
      ],
      [
        "l",
        [
          -0.5,
          -0.12,
          -0.56,
          -0.24,
          -0.6,
          -0.34
        ],
        0.05,
        "#f0384a"
      ],
      [
        "l",
        [
          -0.22,
          -0.28,
          -0.3,
          -0.4,
          -0.34,
          -0.5
        ],
        0.05,
        "#f0384a"
      ],
      [
        "l",
        [
          0.06,
          -0.46,
          0,
          -0.56,
          -0.06,
          -0.62
        ],
        0.05,
        "#f0384a"
      ]
    ],
    acorn: [
      [
        "e",
        0,
        0.12,
        0.3,
        0.4,
        "#d89a4a"
      ],
      [
        "e",
        0,
        -0.2,
        0.38,
        0.2,
        "#8a5a36"
      ],
      [
        "r",
        -0.05,
        -0.56,
        0.1,
        0.22,
        0.04,
        "#8a5a36"
      ],
      [
        "h",
        -0.12,
        0.06,
        0.08
      ]
    ],
    scarecrow: [
      [
        "r",
        -0.05,
        -0.1,
        0.1,
        0.68,
        0.03,
        "#8a5a36"
      ],
      [
        "r",
        -0.56,
        0,
        1.12,
        0.16,
        0.06,
        "#e8484e"
      ],
      [
        "e",
        0,
        -0.2,
        0.24,
        0.22,
        "#f7dc8f"
      ],
      [
        "r",
        -0.36,
        -0.44,
        0.72,
        0.1,
        0.05,
        "#c98a52"
      ],
      [
        "r",
        -0.2,
        -0.62,
        0.4,
        0.22,
        0.06,
        "#c98a52"
      ],
      [
        "d",
        -0.08,
        -0.22,
        0.035
      ],
      [
        "d",
        0.08,
        -0.22,
        0.035
      ],
      [
        "k",
        [
          -0.08,
          -0.1,
          0,
          -0.04,
          0.08,
          -0.1
        ],
        0.04
      ]
    ],
    goldapple: [
      [
        "e",
        -0.13,
        0.08,
        0.3,
        0.36,
        G
      ],
      [
        "e",
        0.13,
        0.08,
        0.3,
        0.36,
        G
      ],
      [
        "l",
        [
          0,
          -0.24,
          0,
          -0.4,
          0.08,
          -0.5
        ],
        0.06,
        "#8a5a36"
      ],
      [
        "e",
        0.22,
        -0.4,
        0.17,
        0.08,
        "#5cc84a",
        -0.4
      ],
      [
        "h",
        -0.22,
        -0.06,
        0.09
      ]
    ],
    lantern: [
      [
        "l",
        [
          -0.2,
          -0.36,
          0,
          -0.72,
          0.2,
          -0.36
        ],
        0.05,
        "#7a86a4"
      ],
      [
        "r",
        -0.3,
        -0.38,
        0.6,
        0.14,
        0.05,
        "#7a86a4"
      ],
      [
        "r",
        -0.24,
        -0.24,
        0.48,
        0.56,
        0.05,
        "#fff3a0"
      ],
      [
        "e",
        0,
        0.08,
        0.1,
        0.17,
        "#ff9a2e"
      ],
      [
        "r",
        -0.32,
        0.32,
        0.64,
        0.16,
        0.05,
        "#7a86a4"
      ]
    ],
    moth: [
      [
        "e",
        -0.3,
        -0.12,
        0.3,
        0.24,
        "#c8b0f0",
        0.5
      ],
      [
        "e",
        0.3,
        -0.12,
        0.3,
        0.24,
        "#c8b0f0",
        -0.5
      ],
      [
        "e",
        -0.22,
        0.26,
        0.19,
        0.16,
        "#a88ae0",
        -0.4
      ],
      [
        "e",
        0.22,
        0.26,
        0.19,
        0.16,
        "#a88ae0",
        0.4
      ],
      [
        "e",
        0,
        0.04,
        0.09,
        0.32,
        "#6a4a9a"
      ],
      [
        "d",
        -0.32,
        -0.14,
        0.08,
        0.08,
        G
      ],
      [
        "d",
        0.32,
        -0.14,
        0.08,
        0.08,
        G
      ]
    ],
    moonflower: [
      [
        "l",
        [
          0,
          0.56,
          0.06,
          0.3,
          0,
          0
        ],
        0.06,
        "#4a8a7a"
      ],
      [
        "s",
        0,
        -0.12,
        0.46,
        6,
        0.55,
        "#d8d4ff"
      ],
      [
        "s",
        0,
        -0.12,
        0.26,
        6,
        0.55,
        W
      ],
      [
        "e",
        0,
        -0.12,
        0.11,
        0.11,
        G
      ]
    ],
    comet: [
      [
        "p",
        [
          [
            -0.6,
            0.5
          ],
          [
            0.1,
            -0.36
          ],
          [
            0.4,
            -0.02
          ]
        ],
        "#7ab4ff"
      ],
      [
        "p",
        [
          [
            -0.4,
            0.34
          ],
          [
            0.12,
            -0.24
          ],
          [
            0.3,
            -0.04
          ]
        ],
        "#d8f0ff"
      ],
      [
        "s",
        0.24,
        -0.2,
        0.34,
        5,
        0.5,
        G
      ]
    ],
    snowdrop: [
      [
        "l",
        [
          -0.1,
          0.56,
          -0.14,
          -0.3,
          0.12,
          -0.42
        ],
        0.06,
        "#4aa03a"
      ],
      [
        "e",
        0.06,
        -0.12,
        0.12,
        0.26,
        W,
        0.4
      ],
      [
        "e",
        0.3,
        -0.14,
        0.12,
        0.26,
        W,
        -0.4
      ],
      [
        "e",
        0.18,
        -0.08,
        0.12,
        0.28,
        W
      ],
      [
        "e",
        0.18,
        -0.34,
        0.12,
        0.1,
        "#5cc84a"
      ]
    ],
    sled: [
      [
        "r",
        -0.5,
        -0.1,
        1,
        0.14,
        0.05,
        "#e8484e"
      ],
      [
        "r",
        -0.5,
        -0.32,
        1,
        0.14,
        0.05,
        "#e8484e"
      ],
      [
        "l",
        [
          -0.56,
          0.34,
          0.4,
          0.4,
          0.56,
          0.02
        ],
        0.07,
        "#c98a52"
      ],
      [
        "r",
        -0.32,
        0.02,
        0.08,
        0.32,
        0.02,
        "#c98a52"
      ],
      [
        "r",
        0.2,
        0.02,
        0.08,
        0.32,
        0.02,
        "#c98a52"
      ]
    ],
    icicle: [
      [
        "p",
        [
          [
            -0.5,
            -0.46
          ],
          [
            -0.2,
            -0.46
          ],
          [
            -0.34,
            0.2
          ]
        ],
        "#bff0ff"
      ],
      [
        "p",
        [
          [
            -0.18,
            -0.46
          ],
          [
            0.2,
            -0.46
          ],
          [
            0.02,
            0.58
          ]
        ],
        "#e4faff"
      ],
      [
        "p",
        [
          [
            0.2,
            -0.46
          ],
          [
            0.5,
            -0.46
          ],
          [
            0.36,
            0.1
          ]
        ],
        "#bff0ff"
      ],
      [
        "r",
        -0.56,
        -0.58,
        1.12,
        0.16,
        0.06,
        W
      ]
    ],
    frostrose: [
      [
        "l",
        [
          0,
          0.56,
          0.04,
          0.3,
          0,
          0
        ],
        0.06,
        "#4a8a9a"
      ],
      [
        "e",
        0,
        -0.14,
        0.4,
        0.38,
        "#7ad0ff"
      ],
      [
        "e",
        -0.1,
        -0.16,
        0.26,
        0.26,
        "#a8e4ff"
      ],
      [
        "e",
        0.06,
        -0.2,
        0.19,
        0.19,
        "#d8f6ff"
      ],
      [
        "e",
        0,
        -0.18,
        0.09,
        0.09,
        W
      ],
      [
        "e",
        0.24,
        0.28,
        0.16,
        0.08,
        "#5aa8a0",
        -0.5
      ]
    ]
  };
  var drawFind = (c, id) => parts(c, FINDS[id] || FINDS.acorn);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/render/view.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/render/loot.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/ui/pads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/render/ground.js
  var rnd = (i, k = 1) => {
    const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  function fit(z, zoom, [x0, y0, x1, y1], turn = true, p = pads(z)) {
    const W3 = z.w - p.l - p.r, H = z.h - p.t - p.b, bw = x1 - x0, bh = y1 - y0, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    z.turned = turn && Math.min(W3 / bh, H / bw) > Math.min(W3 / bw, H / bh);
    z.s = (z.turned ? Math.min(W3 / bh, H / bw) : Math.min(W3 / bw, H / bh)) * zoom;
    if (z.turned) {
      z.cx = p.l + W3 / 2 - my * z.s;
      z.cy = p.t + H / 2 + mx * z.s;
    } else {
      z.cx = p.l + W3 / 2 - mx * z.s;
      z.cy = p.t + H / 2 - my * z.s;
    }
  }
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
  function drift(v, time, color, n = 22, kind = "dot") {
    const { c, size } = v, w = size.w, h = size.h;
    c.fillStyle = c.strokeStyle = color;
    for (let i = 0; i < n; i++) {
      const sp = 0.03 + rnd(i, 41) * 0.04, x = (rnd(i, 42) + time * 0.018 + Math.sin(time * 0.7 + i) * 0.02) % 1 * w;
      let y = (rnd(i, 43) + time * sp * (kind === "rain" ? 14 : 1)) % 1;
      if (kind === "rise") y = 1 - y;
      y *= h;
      c.globalAlpha = 0.6;
      if (kind === "rain") {
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x - 3, y + 13);
        c.stroke();
      } else if (kind === "leaf") {
        c.save();
        c.translate(x, y);
        c.rotate(time * (0.6 + sp * 9) + i);
        c.beginPath();
        c.ellipse(0, 0, 3.4 + rnd(i, 44) * 3, 1.8 + rnd(i, 44) * 1.4, 0, 0, T);
        c.fill();
        c.restore();
      } else {
        c.beginPath();
        c.arc(x, y, 1.3 + rnd(i, 44) * 2.2, 0, T);
        c.fill();
      }
    }
    c.globalAlpha = 1;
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
  function pips(c, n, y, fill = "#ffe14a", ink = "#2b1d3a") {
    if (n < 1) return;
    if (n <= 4) {
      for (let i = 0; i < n; i++) {
        c.beginPath();
        c.arc((i - (n - 1) / 2) * 0.17, y, 0.075, 0, T);
        c.fillStyle = fill;
        c.fill();
        c.strokeStyle = ink;
        c.lineWidth = 0.04;
        c.stroke();
      }
      return;
    }
    c.beginPath();
    c.moveTo(-0.2, y + 0.09);
    c.lineTo(-0.23, y - 0.13);
    c.lineTo(-0.1, y - 0.03);
    c.lineTo(0, y - 0.19);
    c.lineTo(0.1, y - 0.03);
    c.lineTo(0.23, y - 0.13);
    c.lineTo(0.2, y + 0.09);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 0.045;
    c.stroke();
    for (let i = 0; i < Math.min(5, n - 4); i++) {
      c.beginPath();
      c.arc((i - (Math.min(5, n - 4) - 1) / 2) * 0.13, y + 0.17, 0.05, 0, T);
      c.fillStyle = "#ff6ab0";
      c.fill();
      c.stroke();
    }
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/render/renderer.js
  var W2 = FIELD.lanes;
  var END = 9.15;
  function createRenderer(canvas) {
    const v = createView(canvas, (z, zoom) => fit(z, zoom, [
      -0.12,
      -0.75,
      W2 + 0.12,
      END
    ]), () => ground?.clear()), { c, size, at } = v;
    const ground = createGround(v, canvas), loot = createLoot(v, drawCoin);
    let ouch = 0, fx = [], wave = 0;
    function paintGround(q, id) {
      const P = WORLD[id], m = 30;
      ground.field(q, () => {
        for (let i = -m; i < m; i++) {
          q.fillStyle = P.grass[(i % 2 + 2) % 2];
          q.fillRect(i, -m, 1.01, m * 2);
        }
        for (let i = 0; i < 160; i++) {
          const x = -14 + rnd(i, 1) * 34, y = -14 + rnd(i, 2) * 38;
          q.strokeStyle = "rgba(20,70,30,0.22)";
          q.lineWidth = 0.035;
          q.beginPath();
          q.moveTo(x - 0.06, y);
          q.lineTo(x - 0.09, y - 0.12);
          q.moveTo(x, y);
          q.lineTo(x, y - 0.16);
          q.moveTo(x + 0.06, y);
          q.lineTo(x + 0.1, y - 0.11);
          q.stroke();
          if (i % 4 === 0) {
            q.fillStyle = [
              "#ffffff",
              "#ffe14a",
              "#ff9ac0"
            ][i % 3];
            ell(q, x + 0.3, y + 0.1, 0.055);
            q.fill();
          }
        }
        q.fillStyle = P.path;
        q.fillRect(-m, FIELD.fence + 0.2, m * 2, 1.7);
        for (let i = 0; i < 60; i++) {
          q.fillStyle = "rgba(120,80,40,0.16)";
          ell(q, -14 + rnd(i, 5) * 34, FIELD.fence + 0.4 + rnd(i, 6) * 1.3, 0.14, 0.07);
          q.fill();
        }
        rr(q, -0.06, FIELD.bed - 0.1, W2 + 0.12, FIELD.rows + 0.16, 0.16);
        q.fillStyle = "rgba(40,20,20,0.28)";
        q.fill();
        for (let l = 0; l < W2; l++) for (let r = 0; r < FIELD.rows; r++) {
          const x = l + 0.05, y = FIELD.bed + r + 0.03;
          rr(q, x, y, 0.9, 0.92, 0.17);
          paint(q, P.soil[1], INK, 0.045);
          rr(q, x + 0.04, y + 0.03, 0.82, 0.78, 0.14);
          q.fillStyle = P.soil[0];
          q.fill();
          q.strokeStyle = "rgba(50,25,15,0.25)";
          q.lineWidth = 0.05;
          for (let k = 0; k < 3; k++) {
            q.beginPath();
            q.moveTo(x + 0.13, y + 0.2 + k * 0.23);
            q.quadraticCurveTo(x + 0.45, y + 0.13 + k * 0.23, x + 0.77, y + 0.2 + k * 0.23);
            q.stroke();
          }
        }
        for (let i = -16; i < 22; i++) for (const [dx, dy, r, k] of [
          [
            0.2,
            -1.5,
            0.8,
            1
          ],
          [
            0.7,
            -0.95,
            0.62,
            1
          ],
          [
            0.1,
            -0.72,
            0.5,
            0
          ],
          [
            0.55,
            -0.66,
            0.46,
            0
          ]
        ]) {
          ell(q, i + dx, dy + rnd(i, 7) * 0.12, r, r * 0.86);
          q.fillStyle = P.hedge[k];
          q.fill();
        }
        q.fillStyle = P.hedge[1];
        q.fillRect(-m, -m, m * 2, m - 1.6);
        for (let l = 0; l < W2; l++) {
          ell(q, l + 0.5, -0.42, 0.33, 0.3);
          q.fillStyle = "rgba(20,20,40,0.75)";
          q.fill();
        }
        for (let i = 0; i < 40; i++) {
          ell(q, -10 + rnd(i, 8) * 26, -0.5 - rnd(i, 9) * 1.4, 0.07);
          q.fillStyle = [
            "#fff",
            "#ff8ac0",
            "#ffe14a"
          ][i % 3];
          q.fill();
        }
      });
    }
    function fence(P) {
      for (let i = -1; i <= W2 * 2 + 1; i++) {
        const x = i * 0.5, bad = ouch > 0 ? Math.sin(ouch * 40 + i) * 0.05 : 0;
        at(x + bad, FIELD.fence + 0.08, () => {
          c.beginPath();
          c.moveTo(-0.13, 0.24);
          c.lineTo(-0.13, -0.2);
          c.lineTo(0, -0.34);
          c.lineTo(0.13, -0.2);
          c.lineTo(0.13, 0.24);
          c.closePath();
          paint(c, P.fence, INK, 0.05);
        });
      }
    }
    const badge = (x, y, fn) => at(x, y, fn);
    function world(run, o) {
      const id = WORLDS[worldOf(run.level, WORLDS.length)], P = WORLD[id], t2 = o.time;
      v.shake(o.shake);
      ground.draw(id, (q) => paintGround(q, id));
      ouch = Math.max(0, ouch - v.dt * 1.4);
      const poorSel = run.gold < run.price(run.sel), place = run.phase !== "over" && !poorSel;
      for (let l = 0; l < W2; l++) for (let r = 0; r < FIELD.rows; r++) if (!run.plantAt(l, r)) {
        const cur = o.cursor?.on && o.cursor.x === l && o.cursor.y === r;
        if (place || cur) at(l + 0.5, bedY(r), () => {
          const k = 1 + Math.sin(t2 * 4 + l + r) * 0.06;
          c.globalAlpha = 0.5;
          c.scale(k, k);
          rr(c, -0.05, -0.16, 0.1, 0.32, 0.04);
          c.fillStyle = "#fff";
          c.fill();
          rr(c, -0.16, -0.05, 0.32, 0.1, 0.04);
          c.fill();
          c.globalAlpha = 1;
        });
      }
      if (o.cursor?.on) at(o.cursor.x + 0.5, bedY(o.cursor.y), () => {
        rr(c, -0.47, -0.47, 0.94, 0.94, 0.16);
        c.setLineDash([
          0.16,
          0.1
        ]);
        c.lineDashOffset = -t2;
        paint(c, null, "#fff", 0.08);
        c.setLineDash([]);
      });
      const list = [
        ...run.plants.map((p) => ({
          x: p.lane + 0.5,
          y: bedY(p.row),
          p
        })),
        ...run.foes.map((f) => ({
          x: f.x,
          y: f.y,
          f
        }))
      ].map((q) => ({
        ...q,
        z: v.toScreen(q.x, q.y).y + (q.f ? 4 : 0)
      })).sort((a, b) => a.z - b.z);
      for (const q of list) if (q.p) q.p.rich = q.p.g > 0.12 && run.gold >= run.waterPrice(q.p) * 1.5;
      for (const q of list) q.p ? plant(q.p, q, t2) : foe(q.f, t2);
      for (const s2 of run.shots) at(s2.x, s2.y, () => {
        const z = s2.z || 0;
        if (z) {
          c.fillStyle = "rgba(0,0,0,0.2)";
          ell(c, 0, 0.1, 0.16, 0.07);
          c.fill();
          c.translate(0, -z * 0.7);
          c.rotate(t2 * 9);
          for (const [x, y] of [
            [
              -0.1,
              0
            ],
            [
              0.1,
              0.03
            ],
            [
              0,
              -0.1
            ],
            [
              0,
              0.1
            ]
          ]) {
            ell(c, x, y, 0.13 + s2.lv * 0.012);
            paint(c, "#fff8d8", INK, 0.04);
          }
        } else {
          ell(c, 0, 0, 0.1 + s2.lv * 0.018, 0.12 + s2.lv * 0.018);
          paint(c, s2.lv > 3 ? "#ffe14a" : "#ff5a8a", INK, 0.045);
        }
      });
      fence(P);
      for (const f of fx) flame(f, t2);
      fx = fx.filter((f) => (f.t += v.dt) < f.life);
      const hot = run.foes.reduce((m, f) => !m || f.y > m.y ? f : m, null), goal = hot && hot.y > 2.5 ? clamp(hot.lane + 0.5, 0.6, 4.4) : 2.5;
      hog.x += (goal - hog.x) * Math.min(1, v.dt * 3);
      wave = Math.max(0, wave - v.dt);
      const mood = run.phase === "over" || ouch > 0 ? "dizzy" : run.phase === "clear" || wave > 0 ? "happy" : hot && hot.y > 6.2 ? "scared" : "";
      const step = Math.abs(goal - hog.x) > 0.06;
      if (step) for (let i = 0; i < 3; i++) {
        const u = (t2 * 2 + i / 3) % 1;
        at(hog.x - Math.sign(goal - hog.x) * (0.2 + u * 0.7), 9 - u * 0.1, () => {
          c.globalAlpha = 1 - u;
          ell(c, 0, 0, 0.09 * (1 - u * 0.4));
          const cols = TRAILS[v.look.trail] || TRAILS.soil;
          c.fillStyle = cols[i % cols.length];
          c.fill();
          c.globalAlpha = 1;
        });
      }
      at(hog.x, size.turned ? 8.62 : 9.02, () => {
        if (step) c.translate(0, -Math.abs(Math.sin(t2 * 11)) * 0.06);
        drawHog(c, {
          look: v.look,
          t: t2,
          mood,
          wave: mood === "happy" ? 1 : 0
        });
      }, size.turned ? 0.8 : 0.72);
      loot.gift(run.gift, RUN.build.gift.life, t2);
      drift(v, t2, P.air, 20, P.drift);
    }
    const hog = {
      x: 2.5
    };
    function plant(p, q, t2) {
      const ripe = p.g >= 1, k = (0.5 + 0.5 * Math.min(1, p.g)) * (0.86 + Math.min(6, p.lv) * 0.035), sh = clamp(1 - (p.t - (p.shot ?? -9)) / 0.22, 0, 1), M = p.maxShown = Math.max(p.hp, p.maxShown || 0), hurt = 1 - p.hp / M;
      at(q.x, q.y, () => {
        c.fillStyle = "rgba(0,0,0,0.25)";
        ell(c, 0, 0.34, 0.32 * k, 0.1);
        c.fill();
        if (ripe) {
          c.save();
          c.rotate(t2 * 0.8);
          c.globalAlpha = 0.55;
          star(c, 0, 0, 0.62 + Math.sin(t2 * 5) * 0.04, 9, 0.62);
          c.fillStyle = "#fff3a0";
          c.fill();
          c.restore();
        }
        c.save();
        const jump = ripe ? Math.abs(Math.sin(t2 * 5 + p.id)) * 0.07 : 0, pop = p.pop || 0;
        c.translate((p.no > 0 ? Math.sin(t2 * 60) * 0.05 : 0) + (p.lit > 0 ? Math.sin(t2 * 50) * 0.03 : 0), 0.3 - jump);
        c.scale(k * (1 + pop * 0.25), k * (1 - pop * 0.2));
        c.translate(0, -0.34);
        if (p.g < 0.12 && p.lv === 0) drawSprout(c, t2, 0.9);
        else drawPlant(c, p.kind, {
          t: t2 + p.id,
          shot: sh,
          hurt,
          mood: ripe ? "happy" : ""
        });
        c.restore();
        if (!ripe && p.g > 0) {
          c.beginPath();
          c.arc(0.34, 0.3, 0.115, 0, T);
          paint(c, "rgba(40,25,30,0.7)", null);
          c.beginPath();
          c.moveTo(0.34, 0.3);
          c.arc(0.34, 0.3, 0.095, -Math.PI / 2, -Math.PI / 2 + T * p.g);
          c.closePath();
          c.fillStyle = "#ffe14a";
          c.fill();
          if (p.rich) {
            c.beginPath();
            c.moveTo(-0.34, 0.14);
            c.quadraticCurveTo(-0.22, 0.32, -0.34, 0.4);
            c.quadraticCurveTo(-0.46, 0.32, -0.34, 0.14);
            c.closePath();
            paint(c, "#6acbff", INK, 0.04);
          }
        }
        if (p.lv) pips(c, p.lv, 0.42);
        if (hurt > 0.02) lifeBar(c, p.hp / M, -0.58, 0.62);
        if (ripe) {
          badge;
          c.save();
          c.translate(0.3, -0.36 - jump);
          const z = 1 + Math.sin(t2 * 8) * 0.1;
          c.scale(z * 0.2, z * 0.2);
          drawCoin(c);
          c.restore();
        }
      });
    }
    function foe(f, t2) {
      at(f.x, f.y, () => {
        if (f.under) {
          drawMound(c, t2);
          return;
        }
        const k = clamp((f.y + 0.6) / 0.7, 0.2, 1);
        c.scale(k, k);
        drawRabbit(c, f.kind, {
          t: f.t,
          eat: !!f.eat,
          lit: f.lit,
          slow: f.slow,
          hop: f.hop
        });
        lifeBar(c, f.hp / f.max, f.kind === "boss" ? -1.45 : f.kind === "brute" ? -1.1 : -0.86, f.kind === "boss" ? 1.3 : 0.66);
      }, 1);
    }
    function flame(f, t2) {
      const u = f.t / f.life;
      c.globalAlpha = (1 - u) * (f.kind === "blast" ? 0.62 : 0.85);
      if (f.kind === "blast") {
        const lanes = f.wide ? [
          -1,
          0,
          1
        ] : [
          0
        ];
        for (const d of lanes) {
          const x = f.x + d;
          if (x < 0 || x > W2) continue;
          for (let i = 0; i < 6; i++) at(x, f.y - f.long * (i + 1) / 6 * Math.min(1, u * 2.4), () => {
            star(c, 0, 0, (0.42 - i * 0.03) * (1 - u * 0.5), 8, 0.6, t2 * 5 + i);
            c.fillStyle = i % 2 ? "#fff3a0" : f.color;
            c.fill();
          });
        }
      } else for (let i = 1; i < 6; i++) at(f.x + Math.sin(i * 2 + t2 * 9) * 0.1, f.y - 0.35 - i * 0.36 * Math.min(1, u * 3), () => {
        ell(c, 0, 0, 0.14 + i * 0.045);
        c.fillStyle = f.kind === "mint" ? i % 2 ? "#bffcff" : "#6ae8f0" : i % 2 ? "#ffd23f" : "#ff6a2a";
        c.fill();
      });
      c.globalAlpha = 1;
    }
    function render(run, o) {
      if (!size.w) return;
      v.begin(o.time);
      world(run, o);
      v.particles(o.particles);
      loot.fever(run, o.time);
      loot.draw(o.time);
      v.end(o.flash);
    }
    function title(time) {
      if (!size.w) return;
      const old = {
        cx: size.cx,
        cy: size.cy,
        s: size.s
      };
      if (size.turned) {
        const s2 = Math.min(size.h / 5.5, size.w * 0.47 / 5.9);
        Object.assign(size, {
          s: s2,
          cx: -3.05 * s2,
          cy: size.h / 2 + 2.5 * s2
        });
      }
      v.begin(time);
      const P = WORLD.farm;
      ground.draw("title", (q) => paintGround(q, "farm"));
      const M = [
        [
          "corn",
          0,
          3
        ],
        [
          "radish",
          1,
          2
        ],
        [
          "pumpkin",
          2,
          0
        ],
        [
          "chili",
          3,
          1
        ],
        [
          "radish",
          4,
          2
        ],
        [
          "mint",
          0,
          1
        ],
        [
          "radish",
          3,
          3
        ],
        [
          "corn",
          2,
          3
        ],
        [
          "chili",
          1,
          0
        ],
        [
          "pumpkin",
          4,
          0
        ]
      ];
      for (const [k, l, r] of [
        ...M
      ].sort((a, b) => v.toScreen(a[1], a[2]).y - v.toScreen(b[1], b[2]).y)) plant({
        kind: k,
        id: l * 3 + r,
        lv: (l + r) % 4,
        g: (l + r) % 3 ? 1 : 0.6,
        hp: 1,
        t: time,
        pop: 0
      }, {
        x: l + 0.5,
        y: bedY(r)
      }, time);
      for (let i = 0; i < 4; i++) {
        const u = (time * 0.09 + i * 0.27) % 1;
        at([
          0.45,
          4.55,
          0.45,
          4.55
        ][i], u * 3.1, () => {
          c.globalAlpha = Math.min(1, (1 - u) * 6);
          drawRabbit(c, [
            "bunny",
            "runner",
            "pot",
            "bunny"
          ][i], {
            t: time + i
          });
          c.globalAlpha = 1;
        });
      }
      fence(P);
      const T0 = v.toScreen(2.5, size.turned ? 8.15 : 3.3);
      c.save();
      c.translate(T0.x, T0.y + (size.turned ? size.s : 0));
      c.scale(size.s * 1.45, size.s * 1.45);
      drawHog(c, {
        look: v.look,
        t: time,
        mood: "happy",
        wave: time % 4 < 1.4 ? 1 : 0
      });
      c.restore();
      drift(v, time, P.air, 20);
      v.end(0);
      Object.assign(size, old);
    }
    return v.api({
      render,
      title,
      bump() {
        ouch = 1;
      },
      clear() {
        loot.clear();
        fx = [];
        ouch = 0;
        hog.x = 2.5;
      },
      loot: loot.add,
      cheer() {
        wave = 1.2;
      },
      blast(x, y, long, wide, color) {
        fx.push({
          kind: "blast",
          x,
          y,
          long,
          wide,
          color,
          t: 0,
          life: 0.45
        });
      },
      breath(x, y, kind) {
        fx.push({
          kind,
          x,
          y,
          t: 0,
          life: 0.38
        });
      },
      icon: (kind) => v.icon((g) => DRAW[kind](g), kind === "boss" ? 2.5 : kind === "brute" ? 1.9 : 1.45, kind === "boss" ? 0.62 : PLANTS[kind] ? 0.54 : 0.62),
      portrait(cv, look, time = 0, mood = "") {
        v.onCanvas(cv, (g) => {
          if (cv.classList.contains("mirror")) {
            const tr = TRAILS[look.trail] || TRAILS.soil;
            for (let i = 0; i < 9; i++) {
              const u = (time * 0.8 + i / 9) % 1;
              ell(g, -0.3 - u * 0.9, 0.02 - rnd(i) * 0.2 * u, 0.07 * (1 - u * 0.5));
              g.globalAlpha = 1 - u;
              g.fillStyle = tr[i % tr.length];
              g.fill();
            }
            g.globalAlpha = 1;
          }
          drawHog(g, {
            look,
            t: time,
            mood: mood === "sad" ? "dizzy" : mood || "happy"
          });
        }, cv.classList.contains("mirror") ? 2.3 : 1.95, 0.88);
      },
      albumIcon: (cv, id, known) => v.album(cv, (g) => drawFind(g, id), known)
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/render/particles.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/audio/band.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/audio/song.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/audio/music.js
  var createMusic = (a) => createSong(a, {
    tunes: [
      [
        [
          0,
          72,
          2
        ],
        [
          2,
          76,
          1
        ],
        [
          3,
          74,
          1
        ],
        [
          4,
          72,
          2
        ],
        [
          6,
          67,
          2
        ],
        [
          8,
          69,
          2
        ],
        [
          10,
          72,
          2
        ],
        [
          12,
          71,
          4
        ],
        [
          16,
          69,
          2
        ],
        [
          18,
          72,
          1
        ],
        [
          19,
          71,
          1
        ],
        [
          20,
          69,
          2
        ],
        [
          22,
          65,
          2
        ],
        [
          24,
          67,
          6
        ],
        [
          32,
          72,
          2
        ],
        [
          34,
          76,
          1
        ],
        [
          35,
          77,
          1
        ],
        [
          36,
          79,
          3
        ],
        [
          39,
          76,
          1
        ],
        [
          40,
          74,
          2
        ],
        [
          42,
          76,
          2
        ],
        [
          44,
          72,
          4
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
          72,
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
          6
        ]
      ],
      [
        [
          0,
          79,
          1
        ],
        [
          1,
          79,
          1
        ],
        [
          2,
          76,
          2
        ],
        [
          4,
          72,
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
          3
        ],
        [
          11,
          76,
          1
        ],
        [
          12,
          74,
          4
        ],
        [
          16,
          77,
          1
        ],
        [
          17,
          77,
          1
        ],
        [
          18,
          74,
          2
        ],
        [
          20,
          71,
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
          3
        ],
        [
          27,
          74,
          1
        ],
        [
          28,
          72,
          4
        ],
        [
          32,
          81,
          2
        ],
        [
          34,
          79,
          2
        ],
        [
          36,
          76,
          2
        ],
        [
          38,
          72,
          2
        ],
        [
          40,
          77,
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
          4
        ],
        [
          48,
          76,
          2
        ],
        [
          50,
          74,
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
          6
        ]
      ]
    ],
    roots: [
      48,
      53,
      48,
      43
    ],
    chords: [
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
        60,
        64,
        67,
        72
      ],
      [
        59,
        62,
        67,
        71
      ]
    ],
    worlds: [
      {
        key: 0,
        tune: 0,
        bpm: 118
      },
      {
        key: 2,
        tune: 1,
        bpm: 122
      },
      {
        key: -3,
        tune: 0,
        bpm: 120
      },
      {
        key: 5,
        tune: 1,
        bpm: 114
      },
      {
        key: -5,
        tune: 0,
        bpm: 126
      }
    ],
    wave: "square",
    arp: "triangle",
    beat: [
      0,
      8
    ],
    clap: [
      4,
      12
    ],
    swing: [
      0,
      4,
      8,
      12
    ],
    menu: 0,
    soft: 0.55
  });

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/audio/sfx-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/audio/sfx-action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/audio/sfx-build.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/audio/sfx.js
  function createSfx(a) {
    const { go, T: T2, N, arp, base, kick: kick2 } = buildKit(a);
    return {
      ...base,
      ripe: () => go("ripe", 0.09, (o, t2) => arp(o, t2, [
        84,
        91
      ], 0.05, "sine", 0.11, 0.14)),
      breath: (k) => go("breath", 0.12, (o, t2) => {
        if (k === "mint") {
          N(o, t2, {
            type: "highpass",
            from: 5200,
            to: 2600,
            dur: 0.22,
            vol: 0.09
          });
          T2(o, t2, {
            type: "sine",
            from: 1900,
            to: 1300,
            dur: 0.16,
            vol: 0.04
          });
        } else N(o, t2, {
          type: "bandpass",
          from: 700,
          to: 260,
          dur: 0.2,
          vol: 0.22
        });
      }),
      pop: () => go("pop", 0.05, (o, t2) => {
        for (let i = 0; i < 3; i++) T2(o, t2 + i * 0.03, {
          type: "triangle",
          from: 500 + i * 170,
          to: 220,
          dur: 0.05,
          vol: 0.18
        });
      }),
      splash: () => go("splash", 0.05, (o, t2) => {
        N(o, t2, {
          type: "bandpass",
          from: 2600,
          to: 900,
          dur: 0.16,
          vol: 0.24
        });
        arp(o, t2, [
          84,
          79,
          88
        ], 0.04, "sine", 0.1, 0.1);
      }),
      hit: () => go("hit", 0.05, (o, t2) => T2(o, t2, {
        type: "triangle",
        from: 380,
        to: 190,
        dur: 0.05,
        vol: 0.13
      })),
      hop: () => go("hop", 0.1, (o, t2) => T2(o, t2, {
        type: "sine",
        from: 170,
        to: 420,
        dur: 0.18,
        vol: 0.24
      })),
      dig: () => go("dig", 0.1, (o, t2) => {
        N(o, t2, {
          type: "lowpass",
          from: 900,
          to: 260,
          dur: 0.2,
          vol: 0.34
        });
        T2(o, t2, {
          type: "sine",
          from: 260,
          to: 520,
          dur: 0.12,
          vol: 0.14
        });
      }),
      munch: () => go("munch", 0.18, (o, t2) => {
        for (let i = 0; i < 2; i++) N(o, t2 + i * 0.07, {
          type: "bandpass",
          from: 2300,
          to: 1500,
          dur: 0.04,
          vol: 0.17
        });
      }),
      lost: () => go("lost", 0.1, (o, t2) => {
        T2(o, t2, {
          type: "sawtooth",
          from: 330,
          to: 120,
          dur: 0.22,
          vol: 0.13
        });
        N(o, t2, {
          type: "lowpass",
          from: 1500,
          to: 300,
          dur: 0.16,
          vol: 0.26
        });
      }),
      up: (n) => {
        base.up(n);
        go("juice", 0.05, (o, t2) => {
          N(o, t2, {
            type: "lowpass",
            from: 1900,
            to: 400,
            dur: 0.14,
            vol: 0.28
          });
          kick2(o, t2, 0.4);
        });
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/input/input.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/ui/icons-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/ui/icons-build.js
  var buildIcons = (K2) => {
    const s2 = `stroke="${K2}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
    return {
      purse: svg(`<path fill="#c98a52" ${s2} d="M8 7c-5 4-6.500 14 0 14.500h8c6.500-.5 5-10.500 0-14.500z"/><path fill="#e8b070" ${s2} d="M8.500 2.500l3.500 1.500 3.500-1.500L14.500 7h-5z"/><circle cx="12" cy="14.500" r="4" fill="#ffd23f" ${s2}/><path fill="none" ${s2} d="M12 12.700v3.600"/>`),
      spark: svg(`<path fill="#ff7a3a" ${s2} d="M12 1.500c1 4 6.500 6 6.500 12.500a6.500 6.500 0 0 1-13 0c0-3 1.500-4.500 2.500-6 .5 1.500 1 2.500 2 3 .5-3.500 0-6 2-9.500z"/><path fill="#ffe14a" d="M12 11c.8 2 3 3 3 5.500a3 3 0 0 1-6 0c0-2 2-3 3-5.500z"/>`),
      luck: svg(`<path fill="#ff4f86" ${s2} d="M4 11h16v10H4z"/><path fill="#ff7aa8" ${s2} d="M3 7h18v4.500H3z"/><path fill="#ffe14a" ${s2} d="M10.300 7h3.400v14h-3.400z"/><path fill="#ffe14a" ${s2} d="M12 7C9 7 6.500 5.500 7 3.700S11 3.500 12 7c1-3.500 4.500-5.100 5-3.300S15 7 12 7z"/>`)
    };
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/ui/icons.js
  var K = "#2a2238";
  var s = `stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  var HEART = svg(`<path fill="#ff4a5f" ${s} d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/><path fill="#ffc0cc" d="M5 8a2.500 2.500 0 0 1 3-2.500c-1.500.6-1.800 1.600-1.600 3z"/>`);
  var ICONS = {
    ...kitIcons(K),
    ...buildIcons(K),
    heart: HEART,
    money: svg(`<circle cx="12" cy="12" r="9.500" fill="#ffd23f" ${s}/><circle cx="12" cy="12" r="6.300" fill="#ffb81e"/><path fill="none" stroke="#fff3a0" stroke-width="2.400" stroke-linecap="round" d="M12 8.500v7"/>`),
    rival: svg(`<path fill="#d86a3e" ${s} d="M4 10C2 4 4 2 6 3l4 4h4l4-4c2-1 4 1 2 7 1 6-3 11-8 11s-9-5-8-11z"/><path fill="#fff" d="M12 20c-3 0-5-2-6-5 2 0 4 .5 6 2.500 2-2 4-2.500 6-2.500-1 3-3 5-6 5z"/><circle cx="8.500" cy="12" r="1.300" fill="${K}"/><circle cx="15.500" cy="12" r="1.300" fill="${K}"/><path fill="${K}" d="M10.700 16h2.600L12 17.700z"/>`),
    wave: svg('<path fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" d="M7 21V11M7 11C3 8 3 4 5 2c2 2 3 5 2 9zM7 11c1-5 4-8 7-8 0 4-3 7-7 8zM17 21v-6M17 15c-2-2-2-5 0-6 2 1 2 4 0 6z"/>'),
    compost: svg(`<path fill="#8a5230" ${s} d="M2 21C3 14 8 10 12 10s9 4 10 11z"/><path fill="#5cc84a" ${s} d="M12 10c-4 0-6-3-6-6 4 0 6 2 6 6zM12 10c0-5 3-7 7-7 0 4-3 7-7 7z"/><circle cx="8" cy="17" r="1.200" fill="#d8a878"/><circle cx="14" cy="15" r="1.200" fill="#d8a878"/>`),
    seeds: svg(`<path fill="#fff0d0" ${s} d="M4 5h16v16H4z"/><path fill="#e8484e" ${s} d="M4 5l3-3h10l3 3v3H4z"/><path fill="#ff6a9a" ${s} d="M12 11c3 0 4 2 4 4s-3 4-4 4-4-2-4-4 1-4 4-4z"/><path fill="#5cc84a" ${s} d="M12 11c0-2 1-3 3-3 0 2-1 3-3 3z"/>`),
    juice: svg(`<path fill="#d8f4ff" ${s} d="M5 6h14l-2 16H7z"/><path fill="#ff5a5a" d="M6.500 11h11l-1.200 9.500H7.700z"/><path fill="none" stroke="#5cc84a" stroke-width="2.200" stroke-linecap="round" d="M13 11l2-9h4"/>`),
    bark: svg(`<path fill="#c98a52" ${s} d="M12 2l9 3v6c0 6-4 9.500-9 11-5-1.500-9-5-9-11V5z"/><path fill="none" ${s} d="M8 8c2 1 2 3 0 5M13 6c2 3 2 6 0 10M17 9c-1 2-1 4 0 6"/>`),
    boom: svg(`<path fill="#ffd23f" ${s} d="M12 1l2.500 5.500L20 4l-1.500 5.500L23 12l-4.500 2.500L20 20l-5.500-2.500L12 23l-2.500-5.500L4 20l1.500-5.500L1 12l4.500-2.500L4 4l5.500 2.500z"/><path fill="#ff7a3a" d="M12 6.500l1.500 3.500 3.500 2-3.500 2-1.500 3.500-1.500-3.500L7 12l3.500-2z"/>`)
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/ui/meta-screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/ui/screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/ui/notices.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/ui/hud-base.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/build.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/ui/build-hud.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/ui/gauge.js
  var gauge = buildGauge((run) => run.kinds().map((id) => ({
    id,
    price: run.price(id),
    on: run.sel === id,
    off: run.gold < run.price(id),
    draw: (c) => drawPlant(c, id, {
      t: 0.4
    }),
    unit: 1.2,
    cy: 0.52
  })));

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/ui/hud.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/core/sim.js
  function createRun(opts = {}) {
    const kit = createBuild(opts, RUN, {
      start,
      tick,
      revive,
      spot,
      bonus
    }), { run, rng, extra, emit, lv, add } = kit;
    let id = 1, queue = [], spawnT = 0;
    Object.assign(run, {
      plants: [],
      foes: [],
      shots: [],
      boss: null,
      sel: "radish",
      left: 0
    });
    const at = (l, r) => run.plants.find((p) => p.lane === l && p.row === r);
    run.plantAt = at;
    run.kinds = () => KINDS.filter((k) => PLANTS[k].from <= run.level);
    run.price = (k) => Math.round(PLANTS[k].cost * (1 + GROW.price * run.plants.filter((p) => p.kind === k).length) * (1 - 0.12 * lv("seeds")));
    run.ripe = (p) => p.g >= 1;
    run.maxHp = (p) => PLANTS[p.kind].hp * GROW.hp ** p.lv * (1 + 0.3 * lv("bark"));
    run.power = (p) => PLANTS[p.kind].dmg * GROW.level ** p.lv * (GROW.small + (1 - GROW.small) * Math.min(1, p.g)) * (p.g >= 1 ? GROW.ripe : 1) * (1 + 0.15 * lv("juice"));
    const growT = (p) => PLANTS[p.kind].grow * GROW.slower ** p.lv * (1 - 0.1 * lv("compost"));
    function start(n) {
      const isBoss = n % WAVES.boss === 0, pool = Object.keys(FOES).filter((k) => FOES[k].from <= n), fresh = Object.keys(FOES).find((k) => FOES[k].from === n), plant = KINDS.find((k) => PLANTS[k].from === n);
      queue = [];
      const count = Math.round(WAVES.count(n) * (isBoss ? 0.75 : 1));
      for (let i = 0; i < count; i++) {
        let k = pool[Math.floor(rng.next() ** 1.4 * pool.length)];
        if (fresh && (i === 1 || i === 4)) k = fresh;
        if (k === "brute" && rng.next() < 0.5) k = "bunny";
        queue.push(k);
      }
      run.left = queue.length + (isBoss ? 1 : 0);
      spawnT = 0.2;
      emit("wave", {
        n,
        boss: isBoss
      });
      if (isBoss) {
        const hp = FOES.boss.hp * WAVES.hp(n) * 0.75 * WAVES.bossHp(n / WAVES.boss);
        run.boss = foe("boss", 2, hp);
        run.boss.jumpT = 4;
        run.boss.v = FOES.boss.v;
        emit("bossin", {
          kind: "boss"
        });
      }
      if (fresh) emit("spawn", {
        kind: fresh
      });
      if (plant && n > 1) emit("spawn", {
        kind: plant
      });
    }
    function foe(kind, lane, hp0 = 0) {
      const F = FOES[kind], hp = hp0 || F.hp * WAVES.hp(run.level) * (run.tutorial && run.level === 1 ? 0.75 : 1), f = {
        id: id++,
        kind,
        lane,
        x: lane + 0.5,
        y: kind === "boss" ? 0.4 : -0.3 - rng.next() * 0.4,
        hp,
        max: hp,
        v: F.v * WAVES.speed(run.level) * rng.range(0.92, 1.08),
        slow: 0,
        lit: 0,
        eat: null,
        t: rng.next() * 9,
        under: kind === "digger",
        hop: 0
      };
      run.foes.push(f);
      return f;
    }
    function spot() {
      for (let i = 0; i < 9; i++) {
        const l = Math.floor(extra.next() * 5), y = 1.2 + extra.next() * 1.8;
        if (!run.foes.some((f) => f.lane === l && Math.abs(f.y - y) < 0.8)) return {
          x: l + 0.5,
          y
        };
      }
      return {
        x: 2.5,
        y: 2
      };
    }
    function bonus() {
      if (!run.plants.length) return null;
      for (const p of run.plants) p.g = 1;
      emit("allripe", {});
      return "ripe";
    }
    run.tap = (lane, row, kind = run.sel) => {
      if (!kit.can() || lane < 0 || lane >= FIELD.lanes || row < 0 || row >= FIELD.rows) return "";
      const p = at(lane, row);
      if (p) {
        if (p.g < 1) return water(p);
        harvest(p);
        return "harvest";
      }
      if (!run.kinds().includes(kind)) return "";
      const cost = run.price(kind);
      if (!kit.pay(cost)) return "poor";
      const q = {
        id: id++,
        kind,
        lane,
        row,
        lv: 0,
        g: 0,
        hp: 1,
        cd: 0.3,
        t: 0,
        pop: 1,
        no: 0,
        lit: 0
      };
      q.hp = run.maxHp(q);
      run.plants.push(q);
      kit.invest(PLANTS[kind].cost);
      emit("plant", {
        x: lane + 0.5,
        y: bedY(row),
        kind
      });
      return "plant";
    };
    run.waterPrice = (p) => Math.max(5, Math.round(PLANTS[p.kind].cost * GROW.water * GROW.waterUp ** p.lv * (1.1 - p.g)));
    function water(p) {
      if (p.g < 0.12) {
        p.no = 0.3;
        return "";
      }
      const cost = run.waterPrice(p);
      if (!kit.pay(cost)) return "poor";
      p.g = 1;
      p.pop = 0.6;
      run.stats.waters++;
      emit("water", {
        x: p.lane + 0.5,
        y: bedY(p.row),
        n: cost
      });
      return "water";
    }
    function harvest(p) {
      const K2 = PLANTS[p.kind], x = p.lane + 0.5, y = bedY(p.row), wide = p.kind === "pumpkin" || p.lv >= GROW.max, dmg = GROW.blast * GROW.level ** p.lv * (0.6 + K2.cost / 70) * (1 + 0.3 * lv("boom")) * (p.kind === "chili" ? 1.5 : 1);
      let hit = 0;
      for (const f of [
        ...run.foes
      ]) if (!f.under && (f.lane === p.lane || wide && Math.abs(f.lane - p.lane) <= 1) && f.y > y - GROW.reach - (p.kind === "chili" ? 2 : 0) && f.y < y + 0.6) {
        hit++;
        if (f.kind !== "boss") f.y -= p.kind === "pumpkin" ? 1.1 : 0.5;
        hurtFoe(f, dmg);
      }
      run.stats.harvests++;
      const combo = kit.bump();
      kit.earn(K2.cost * GROW.gold * GROW.goldUp ** p.lv, x, y);
      kit.heat(0.055);
      const pts = add(PTS.harvest * (1 + p.lv) * kit.times());
      p.g = 0;
      p.pop = 1;
      if (p.lv < GROW.max) {
        p.lv++;
        if (p.lv === GROW.max) {
          run.stats.giants++;
          emit("giant", {
            x,
            y,
            kind: p.kind
          });
        }
      }
      p.hp = run.maxHp(p);
      kit.invest(K2.cost * 0.35 * (1 + p.lv * 0.5));
      emit("harvest", {
        x,
        y,
        kind: p.kind,
        lv: p.lv,
        hit,
        pts,
        combo,
        wide
      });
      const q = extra.next();
      if (q < 0.02) kit.find(x, y);
      else if (q < 0.03 && run.hearts < 3 && kit.heal()) emit("heal", {
        x,
        y
      });
    }
    function hurtFoe(f, d) {
      if (f.dead) return;
      f.hp -= d;
      f.lit = 0.12;
      if (f.hp > 0) return;
      f.dead = true;
      const boss = f.kind === "boss", F = FOES[f.kind];
      run.foes = run.foes.filter((x) => x !== f);
      run.left--;
      run.stats.kos++;
      kit.heat(boss ? 0.5 : 0.022);
      kit.earn(F.gold * (1 + 0.1 * (run.level - 1)), f.x, f.y, boss);
      const combo = kit.bump();
      emit("ko", {
        kind: f.kind,
        boss,
        x: f.x,
        y: f.y,
        combo,
        pts: add((boss ? PTS.boss : PTS.ko * (1 + F.gold / 10)) * kit.times())
      });
      if (boss) {
        run.boss = null;
        run.stats.bosses++;
        kit.find(f.x, f.y);
        if (kit.heal()) emit("heal", {
          x: f.x,
          y: f.y + 1
        });
      } else if (extra.next() < 8e-3) kit.find(f.x, f.y);
    }
    function tick(dt, phase) {
      if (phase === "over") return;
      const k = kit.boost();
      for (const p of run.plants) {
        p.t += dt;
        p.pop = Math.max(0, p.pop - dt * 3);
        p.no = Math.max(0, p.no - dt);
        p.lit = Math.max(0, p.lit - dt);
        const was = p.g;
        p.g = Math.min(1, p.g + dt * k * (run.tutorial && run.level === 1 ? 1.4 : 1) / growT(p));
        if (was < 1 && p.g >= 1) emit("ripe", {
          x: p.lane + 0.5,
          y: bedY(p.row),
          kind: p.kind
        });
        const K2 = PLANTS[p.kind];
        if (!K2.dmg || (p.cd -= dt * k) > 0) continue;
        const y = bedY(p.row), T2 = run.foes.filter((f) => !f.under && f.y > -0.1 && f.y < y + 0.3 && y - f.y <= K2.range && (K2.splash ? Math.abs(f.lane - p.lane) <= 1 : f.lane === p.lane));
        if (!T2.length) {
          p.cd = 0.08;
          continue;
        }
        p.cd = K2.every;
        p.shot = p.t;
        const d = run.power(p), first = T2.reduce((a, b) => b.y > a.y ? b : a);
        if (p.kind === "chili" || p.kind === "mint") {
          for (const f of T2) {
            hurtFoe(f, d);
            if (K2.slow) f.slow = K2.slow + 0.1 * p.lv;
          }
          emit("breath", {
            x: p.lane + 0.5,
            y,
            kind: p.kind,
            lv: p.lv
          });
        } else run.shots.push({
          kind: p.kind,
          x: p.lane + 0.5,
          y: y - 0.4,
          x0: p.lane + 0.5,
          y0: y - 0.4,
          d,
          lane: p.lane,
          lv: p.lv,
          t: 0,
          to: K2.splash ? {
            x: first.x,
            y: first.y + first.v * 0.4
          } : null
        });
      }
      for (const s2 of run.shots) {
        s2.t += dt * k;
        if (s2.to) {
          const u = Math.min(1, s2.t / 0.55);
          s2.x = s2.x0 + (s2.to.x - s2.x0) * u;
          s2.y = s2.y0 + (s2.to.y - s2.y0) * u;
          s2.z = Math.sin(u * Math.PI) * 1.6;
          if (u >= 1) {
            s2.gone = true;
            emit("pop", {
              x: s2.x,
              y: s2.y,
              lv: s2.lv
            });
            for (const f of [
              ...run.foes
            ]) if (!f.under && Math.hypot(f.x - s2.x, f.y - s2.y) < PLANTS.corn.splash) hurtFoe(f, s2.d);
          }
        } else {
          s2.y -= 11 * dt * k;
          const f = run.foes.find((q) => q.lane === s2.lane && !q.under && Math.abs(q.y - s2.y) < 0.4 + (q.kind === "boss" ? 0.4 : 0));
          if (f) {
            s2.gone = true;
            emit("hit", {
              x: s2.x,
              y: s2.y
            });
            hurtFoe(f, s2.d);
          } else if (s2.y < -0.5) s2.gone = true;
        }
      }
      run.shots = run.shots.filter((s2) => !s2.gone);
      if (phase !== "fight") return;
      if (queue.length && (spawnT -= dt) <= 0) {
        const lanes = [
          0,
          1,
          2,
          3,
          4
        ].sort((a, b) => run.foes.filter((f) => f.lane === a).length - run.foes.filter((f) => f.lane === b).length);
        foe(queue.shift(), rng.next() < 0.45 ? lanes[0] : Math.floor(rng.next() * FIELD.lanes));
        spawnT = WAVES.gap(run.level) * rng.range(0.6, 1.4) * (run.tutorial && run.level === 1 ? 1.5 : 1);
      }
      for (const f of [
        ...run.foes
      ]) {
        if (f.dead) continue;
        f.t += dt;
        f.lit = Math.max(0, f.lit - dt);
        f.slow = Math.max(0, f.slow - dt);
        f.x += (f.lane + 0.5 - f.x) * Math.min(1, dt * 5);
        if (f.kind === "boss" && (f.jumpT -= dt) <= 0) {
          f.jumpT = Math.max(2.4, 4.4 - run.level * 0.06);
          const l = Math.max(0, Math.min(4, f.lane + (rng.next() < 0.5 ? -1 : 1) * (1 + Math.floor(rng.next() * 2))));
          f.lane = l;
          f.hop = 0.5;
          emit("hop", {
            x: l + 0.5,
            y: f.y
          });
        }
        f.hop = Math.max(0, f.hop - dt);
        const slow = f.slow > 0 ? 0.45 : 1, p = f.under || f.hop > 0 ? null : run.plants.find((q) => q.lane === f.lane && bedY(q.row) - f.y < 0.62 && bedY(q.row) - f.y > -0.25);
        f.eat = p || null;
        if (f.under && f.y > FIELD.bed + 1.35) {
          f.under = false;
          emit("dig", {
            x: f.x,
            y: f.y
          });
        }
        if (!p) {
          f.y += f.v * slow * dt;
          if (f.y >= FIELD.fence) {
            run.foes = run.foes.filter((x) => x !== f);
            if (f.kind === "boss") {
              f.y = 3;
              run.foes.push(f);
            } else run.left--;
            kit.hurt({
              x: f.x,
              y: FIELD.fence,
              kind: f.kind
            });
            if (run.phase !== "fight") return;
          }
          continue;
        }
        p.hp -= FOES[f.kind].bite * WAVES.hp(run.level) ** 0.7 * slow * dt;
        if (p.lit <= 0) {
          p.lit = 0.4;
          emit("bite", {
            x: p.lane + 0.5,
            y: bedY(p.row)
          });
        }
        if (p.hp <= 0) {
          run.plants = run.plants.filter((q) => q !== p);
          emit("lost", {
            x: p.lane + 0.5,
            y: bedY(p.row),
            kind: p.kind
          });
        }
      }
      if (!queue.length && !run.foes.length) {
        for (const p of run.plants) p.hp = run.maxHp(p);
        kit.waveDone();
      }
    }
    function revive() {
      for (const f of [
        ...run.foes
      ]) if (f.kind !== "boss") f.y = Math.min(f.y, 0.5 - extra.next());
      else f.y = 0.6;
      for (const p of run.plants) p.g = 1;
      run.gold += 60 + 25 * run.level;
    }
    kit.begin();
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/core/bot.js
  var KIND = {
    good: {
      think: 0.28,
      err: 0.05
    },
    casual: {
      think: 0.75,
      err: 0.22
    },
    novice: {
      think: 1.35,
      err: 0.5
    },
    wild: {
      think: 0.45
    },
    idle: {}
  };
  var BOTS = Object.keys(KIND);
  var WANT = [
    "heart",
    "juice",
    "compost",
    "boom",
    "purse",
    "spark",
    "seeds",
    "bark",
    "luck"
  ];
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
        if (kind === "wild") {
          const ks2 = run.kinds();
          run.tap(rng.int(-2, 6), rng.int(-4, 5), ks2[rng.int(0, ks2.length - 1)]);
          return;
        }
        if (run.gift && run.gift.t > 0.6 && rng.next() > K2.err) {
          run.openGift();
          return;
        }
        const danger = (l) => run.foes.reduce((s2, f) => s2 + (f.lane === l ? f.hp * (0.4 + f.y / 5) : 0), 0), guard = (l) => run.plants.reduce((s2, p) => s2 + (p.lane === l ? run.power(p) / PLANTS[p.kind].every : 0), 0);
        const ripe = run.plants.filter(run.ripe);
        for (const p of ripe) {
          const y = bedY(p.row), near = run.foes.filter((f) => !f.under && f.lane === p.lane && y - f.y < 3.2), close = near.some((f) => y - f.y < 1), help = run.plants.filter((q) => q.lane === p.lane && q !== p).length;
          if (kind === "novice" ? rng.next() < 0.6 : near.length >= 1 || !close || help > 0) {
            run.tap(p.lane, p.row);
            return;
          }
        }
        const free = [];
        for (let l = 0; l < FIELD.lanes; l++) for (let r = 0; r < FIELD.rows; r++) if (!run.plantAt(l, r)) free.push([
          l,
          r
        ]);
        if (free.length < 3 && rng.next() > K2.err) {
          const p = run.plants.filter((q) => q.g > 0.15 && q.g < 0.75 && danger(q.lane) > 0 && run.waterPrice(q) < run.gold * 0.4).sort((a, b2) => danger(b2.lane) - danger(a.lane) || b2.lv - a.lv)[0];
          if (p) {
            run.tap(p.lane, p.row);
            return;
          }
        }
        if (!free.length) return;
        const has = (k) => run.plants.filter((p) => p.kind === k).length, ks = run.kinds();
        let want = "radish";
        if (has("radish") >= 5) {
          const cand = [
            "chili",
            "radish",
            "corn",
            "pumpkin",
            "mint"
          ].filter((k) => ks.includes(k));
          want = cand.sort((a, b2) => has(a) / {
            chili: 1.2,
            radish: 1.6,
            corn: 1.2,
            pumpkin: 0.7,
            mint: 0.6
          }[a] - has(b2) / {
            chili: 1.2,
            radish: 1.6,
            corn: 1.2,
            pumpkin: 0.7,
            mint: 0.6
          }[b2])[0];
        }
        if (rng.next() < K2.err) want = ks[rng.int(0, ks.length - 1)];
        if (run.gold < run.price(want)) return;
        const row = {
          radish: 2,
          corn: 3,
          chili: 1,
          mint: 1,
          pumpkin: 0
        }[want], sc = ([l, r]) => danger(l) * 0.5 - guard(l) * 4 - Math.abs(r - row) * 3 + (kind === "novice" ? rng.next() * 40 : rng.next() * 40 * K2.err);
        let best = free[0], b = -1e9;
        for (const f of free) {
          const v = sc(f);
          if (v > b) {
            b = v;
            best = f;
          }
        }
        run.tap(best[0], best[1], want);
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/meta/rivals.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/meta/ads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/flow.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/game.js
  var JUICE = {
    radish: "#ff5a8a",
    pumpkin: "#ff9a2e",
    chili: "#ff4a2e",
    corn: "#ffd23f",
    mint: "#5ae0d0"
  };
  function createGame(env) {
    const { store, sfx, renderer, particles: P, hud } = env;
    return createFlow(env, (fx) => {
      let told = {}, down = false, last = "", cursor = createCursor(FIELD.lanes, FIELD.rows, 2, 1), hints = 0;
      const common = createCommon(env, fx, {
        first: "bunny",
        me: () => ({
          x: 2.5,
          y: 4.5
        }),
        colors: [
          "#f4e4d4",
          "#ffffff",
          "#ff9aa8"
        ]
      }), build = createBuildEvents(env, fx, {
        mid: () => ({
          x: 2.5,
          y: 4
        })
      }), mode = () => store.data.settings.controls;
      const bed = (p) => {
        const w = renderer.toWorld(p.x, p.y);
        return {
          l: Math.floor(w.x),
          r: Math.floor(w.y - FIELD.bed),
          w
        };
      };
      const say = (id, text, time = 5) => {
        if (!told[id]) {
          told[id] = 1;
          hud.hint(t(text), time);
        }
      };
      function handle(events, run) {
        for (const e of events) {
          if (build(e, run) || common(e, run)) continue;
          switch (e.type) {
            case "plant":
              sfx.build();
              fx.vibrate(12);
              P.crumbs(e.x, e.y + 0.2, [
                "#8a4f2a",
                "#b0703f",
                "#5cc84a"
              ], 9, 4);
              break;
            case "water":
              sfx.splash();
              fx.vibrate(10);
              P.crumbs(e.x, e.y - 0.2, [
                "#8adcff",
                "#d8f6ff",
                "#4ab4ff"
              ], 12, 5);
              P.ring(e.x, e.y, "#8adcff", 0.9, 0.3);
              P.text(e.x, e.y - 0.2, "-" + short(e.n), "#bfeeff", 0.45, 0.7);
              break;
            case "ripe":
              sfx.ripe();
              P.spark(e.x, e.y, "#fff3a0", 5, 3);
              break;
            case "allripe":
              sfx.fever();
              P.confetti(2.5, 5, 40);
              break;
            case "harvest": {
              const col = JUICE[e.kind];
              sfx.up(Math.min(12, e.combo));
              fx.vibrate(20);
              renderer.blast(e.x, e.y, GROW.reach, e.wide, col);
              P.crumbs(e.x, e.y, [
                col,
                "#5cc84a",
                "#fff"
              ], 14, 7);
              P.ring(e.x, e.y, col, 1.1, 0.35);
              fx.shake(0.12 + e.hit * 0.05);
              if (e.hit > 2) P.text(e.x, e.y - 1.5, t("pop.hit", {
                n: e.hit
              }), "#ffe14a", 0.7, 1);
              if (e.combo && e.combo % 10 === 0) {
                P.text(2.5, 3, t("pop.combo", {
                  n: e.combo
                }), "#ffd23f", 0.9, 1.1);
                sfx.streak(e.combo);
              }
              break;
            }
            case "giant":
              sfx.fanfare();
              P.text(e.x, e.y - 1, t("pop.giant"), "#ffe14a", 0.85, 1.4);
              P.confetti(e.x, e.y, 30);
              fx.shake(0.3);
              renderer.cheer();
              break;
            case "breath":
              sfx.breath(e.kind);
              renderer.breath(e.x, e.y, e.kind);
              break;
            case "pop":
              sfx.pop();
              P.crumbs(e.x, e.y, [
                "#fff8d8",
                "#ffe14a",
                "#fff"
              ], 10, 6);
              P.ring(e.x, e.y, "#fff3a0", 1, 0.25);
              break;
            case "hit":
              sfx.hit();
              P.spark(e.x, e.y, "#ff8ab0", 3, 3);
              break;
            case "hop":
              sfx.hop();
              P.smoke(e.x, e.y, "rgba(255,255,255,0.8)", 4, 0.3);
              break;
            case "dig":
              sfx.dig();
              P.crumbs(e.x, e.y, [
                "#8a4f2a",
                "#b0703f"
              ], 14, 6);
              break;
            case "bite":
              sfx.munch();
              P.crumbs(e.x, e.y, [
                "#5cc84a",
                "#fff"
              ], 3, 3);
              break;
            case "lost":
              sfx.lost();
              P.crumbs(e.x, e.y, [
                JUICE[e.kind],
                "#8a4f2a"
              ], 14, 6);
              break;
            default:
          }
        }
      }
      function act(run, l, r) {
        const p = run.plantAt(l, r), did = run.tap(l, r);
        if (did === "poor") return;
        if (did === "" && p) sfx.poor();
      }
      return {
        start(run, info) {
          told = {};
          down = false;
          hints = info?.first ? 1 : 0;
          cursor = createCursor(FIELD.lanes, FIELD.rows, 2, 1);
          renderer.clear();
          P.setTurned(renderer.size.turned);
        },
        handle,
        update(run) {
          P.setTurned(renderer.size.turned);
          const first = run.tutorial && run.level <= 2;
          if (!first) {
            hud.hand(null);
            if (run.level === 3) say("fever", "hint.fever", 5);
            return;
          }
          const n = run.stats.built, h = run.stats.harvests, ripe = run.plants.find(run.ripe);
          let at = null, word = "";
          if (!h && run.plants.length < 3 && run.gold >= run.price("radish")) {
            const l = [
              2,
              1,
              3
            ][run.plants.length] ?? 0;
            at = {
              x: l + 0.5,
              y: bedY(2)
            };
            word = t("tut.plant");
          } else if (ripe && h < 3) {
            at = {
              x: ripe.lane + 0.5,
              y: bedY(ripe.row)
            };
            word = t("tut.harvest");
          }
          if (at && run.phase !== "over") {
            const q = renderer.toScreen(at.x, at.y);
            hud.hand("tap", q.x, q.y, word);
          } else hud.hand(null);
          if (n && !h) say("a", "hint.guard");
          if (h === 1) say("b", "hint.harvest", 6);
          if (h >= 3) say("c", "hint.blast", 6);
          if (h >= 6 && run.plants.length > 7) say("w", "hint.water", 6);
          if (run.gift && hints) say("gift", "hint.gift", 4);
        },
        draw(run, o) {
          renderer.render(run, {
            ...o,
            cursor
          });
        },
        pointer(type, p, run) {
          if (type === "hover") return;
          if (type === "up" || type === "cancel") {
            down = false;
            return;
          }
          cursor.on = false;
          const b = bed(p);
          if (type === "down") {
            down = true;
            last = `${b.l},${b.r}`;
            if (run.gift && Math.hypot(b.w.x - run.gift.x, b.w.y - run.gift.y) < 0.85) {
              run.openGift();
              return;
            }
            if (b.l >= 0 && b.l < FIELD.lanes && b.r >= 0 && b.r < FIELD.rows) act(run, b.l, b.r);
            return;
          }
          if (!down || mode() !== "swipe") return;
          const key = `${b.l},${b.r}`;
          if (key === last) return;
          last = key;
          const q = run.plantAt(b.l, b.r);
          if (q ? run.ripe(q) : b.l >= 0 && b.l < FIELD.lanes && b.r >= 0 && b.r < FIELD.rows && run.gold >= run.price(run.sel)) run.tap(b.l, b.r);
        },
        key(name, isDown, run) {
          if (cursorKey(name)) {
            if (isDown) {
              const d = renderer.size.turned ? {
                left: "up",
                right: "down",
                up: "right",
                down: "left"
              }[name] : name;
              cursor.move(d);
            }
            return true;
          }
          if (name === "fire") {
            if (isDown) {
              if (run.gift) {
                run.openGift();
                return true;
              }
              if (!cursor.on) {
                cursor.on = true;
                return true;
              }
              act(run, cursor.x, cursor.y);
            }
            return true;
          }
          const i = Number(name) - 1;
          if (i >= 0 && i < 9) {
            const k = run.kinds()[i];
            if (isDown && k) this.action("slot", k, run);
            return !!k;
          }
          return false;
        },
        action(name, id, run) {
          if (name === "slot" && run.kinds().includes(id)) {
            run.sel = id;
          }
        },
        cancel() {
          down = false;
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
          "tip.wait",
          "tip.wall",
          "tip.giant",
          "tip.water"
        ][run.seed % 4]
      };
    });
  }
  var cursorKey = (n) => n === "left" || n === "right" || n === "up" || n === "down";

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SPROUTPOST/src/main.js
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
