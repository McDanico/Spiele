// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/meta/common.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/meta/content.js
  var GAME = {
    id: "crabitat",
    name: "CRABITAT",
    logo: [
      "CRAB",
      "ITAT"
    ]
  };
  var CONTROL_MODES = [
    "swipe",
    "tap"
  ];
  var SETTINGS = {};
  var SETTING_TOGGLES = [];
  var WORLDS = [
    "lagoon",
    "sunset",
    "reef",
    "storm",
    "moonbay"
  ];
  var LEVELS_PER_WORLD = 4;
  var ITEMS = [
    ...items("shell", {
      classic: "common",
      orange: "common",
      sand: "common",
      blue: "rare",
      violet: "rare",
      mint: "rare",
      pearl: "epic",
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
    ...items("flag", {
      red: "common",
      blue: "common",
      check: "rare",
      night: "rare",
      fire: "epic",
      star: "epic",
      gold: "legendary"
    }),
    ...nationItems("flag"),
    ...items("trail", {
      sand: "common",
      foam: "common",
      coral: "rare",
      kelp: "rare",
      star: "epic",
      rainbow: "legendary"
    })
  ];
  var DEFAULTS = {
    shell: "shell_classic",
    hat: "hat_none",
    flag: "flag_red",
    trail: "trail_sand"
  };
  var TRAILS = {
    sand: [
      "#f4d58a",
      "#fff3c8"
    ],
    foam: [
      "#ffffff",
      "#bfefff"
    ],
    coral: [
      "#ff7a8a",
      "#ffd0c0"
    ],
    kelp: [
      "#5ac878",
      "#c8f59a"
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
    "flag_blue",
    "shell_orange",
    "trail_foam",
    "flag_de",
    "hat_cap",
    "shell_sand",
    "hat_straw",
    "flag_check",
    "flag_at",
    "trail_coral",
    "shell_blue",
    "hat_party",
    "flag_ch",
    "flag_night",
    "shell_violet",
    "hat_phones",
    "trail_kelp",
    "flag_fr",
    "shell_mint",
    "flag_fire",
    "hat_wizard",
    "shell_pearl",
    "trail_star",
    "flag_star",
    "hat_helmet",
    "shell_neon",
    "trail_rainbow",
    "flag_gold",
    "shell_gold",
    "hat_crown"
  ];
  var ALBUM = [
    {
      title: "world.0",
      items: [
        "starfish",
        "bucket",
        "ducky",
        "goldshell"
      ]
    },
    {
      title: "world.1",
      items: [
        "coconut",
        "sunglasses",
        "guitar",
        "cocktail"
      ]
    },
    {
      title: "world.2",
      items: [
        "seahorse",
        "clownfish",
        "coralhorn",
        "trident"
      ]
    },
    {
      title: "world.3",
      items: [
        "bottle",
        "anchor",
        "lighthouse",
        "compass"
      ]
    },
    {
      title: "world.4",
      items: [
        "glowjelly",
        "moonpearl",
        "telescope",
        "mermaid"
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
      id: "blocks",
      base: 150,
      per: 16,
      coins: 90,
      xp: 80
    },
    {
      id: "gulls",
      base: 4,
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
      id: "blocks10000",
      test: (s2) => stat(s2, "blocks") >= 1e4,
      xp: 250
    },
    {
      id: "gulls200",
      test: (s2) => stat(s2, "gulls") >= 200,
      xp: 250
    }
  ];
  var RIVALS = [
    {
      id: "one",
      score: 45e3,
      levels: 10,
      coins: 150
    },
    {
      id: "two",
      score: 18e4,
      levels: 19,
      coins: 350
    },
    {
      id: "three",
      score: 3e5,
      levels: 23,
      coins: 800
    }
  ];
  var RIVAL_GROW = 1.6;
  var DAILY = {
    bot: "casual",
    share: 0.75,
    min: 22500,
    max: 36e4,
    maxTime: 420,
    maxLevel: 12
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/meta/cosmetics.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/meta/save.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/i18n/kit-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/i18n/more-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/i18n/build-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/i18n/de.js
  var de_default = {
    ...more_de_default,
    ...build_de_default,
    "title.first": "Sch\xFCtt Sand auf, halt die Flut auf!",
    "title.keys": "Pfeile w\xE4hlen, Leertaste halten sch\xFCttet, 1\u20134 Sachen, Pfeil hoch setzt, X ruft die Flut",
    "set.c.swipe": "Halten und wischen",
    "set.c.tap": "Nur halten",
    "set.c.note.swipe": "Beim Sch\xFCtten sammelst und verscheuchst du alles, was du ber\xFChrst.",
    "set.c.note.tap": "Antippen sammelt nur. Halten sch\xFCttet Sand.",
    "btn.call": "Flut!",
    "meter.ok": "DIE BURG H\xC4LT",
    "meter.weak": "NOCH ZU SCHWACH",
    "meter.now": "FESTHALTEN!",
    "rank.0": "Sandhaufen",
    "rank.1": "Kleckerburg",
    "rank.2": "Strandburg",
    "rank.3": "Muschelburg",
    "rank.4": "Festung",
    "rank.5": "Sandschloss",
    "rank.6": "K\xF6nigsschloss",
    "rank.7": "Meeresfestung",
    "rank.8": "Perlenpalast",
    "gift.sand": "Alle T\xFCrme +2!",
    "card.scoop": "Gro\xDFe Schaufel",
    "card.scoop.t": "Der Sand rieselt schneller.",
    "card.glue": "Nasser Sand",
    "card.glue.t": "Alles h\xE4lt fester. Ab Stufe 2 d\xFCrfen T\xFCrme steiler sein.",
    "card.moon": "Ruhiger Mond",
    "card.moon.t": "Mehr Zeit bis zur Flut.",
    "card.pearls": "Perlenfang",
    "card.pearls.t": "Strandgut bringt mehr Perlen.",
    "card.claws": "Flinke Scheren",
    "card.claws.t": "W\xE4chter schie\xDFen schneller, Tinte trifft den Kraken h\xE4rter.",
    "offer.title.flooded": "BURG \xDCBERFLUTET!",
    "offer.text": "Weiter mit 2 Herzen, neuem Sand und mehr Zeit.",
    "offer.yes": "Weiterbauen",
    "over.flooded": "BURG \xDCBERFLUTET!",
    "over.kos": "Gestrandet",
    "daily.title": "Burg des Tages",
    "rival.name": "Tilda Turmbau",
    "rival.short": "Tilda",
    "rival.one": "Eimerheldin",
    "rival.two": "Burgmeisterin",
    "rival.three": "K\xF6nigin der K\xFCste",
    "rival.starts": "Tilda klopft ihren Eimer aus",
    "rival.out": "{r} ist nass geworden: {n} Punkte!",
    "rival.next": "Als N\xE4chstes: {x} mit {n}",
    "ban.rival": "TILDA \xDCBERHOLT!",
    "world.0": "T\xFCrkisbucht",
    "world.1": "Abendstrand",
    "world.2": "Korallenriff",
    "world.3": "Sturmk\xFCste",
    "world.4": "Mondbucht",
    "album.starfish": "Seestern",
    "album.bucket": "Eimerchen",
    "album.ducky": "Quietscheente",
    "album.goldshell": "Goldmuschel",
    "album.coconut": "Kokosnuss",
    "album.sunglasses": "Sonnenbrille",
    "album.guitar": "Gitarre",
    "album.cocktail": "Fruchtsaft",
    "album.seahorse": "Seepferdchen",
    "album.clownfish": "Clownfisch",
    "album.coralhorn": "Koralle",
    "album.trident": "Dreizack",
    "album.bottle": "Flaschenpost",
    "album.anchor": "Anker",
    "album.lighthouse": "Leuchtturm",
    "album.compass": "Kompass",
    "album.glowjelly": "Leuchtqualle",
    "album.moonpearl": "Mondperle",
    "album.telescope": "Fernrohr",
    "album.mermaid": "Meerjungfrau",
    "slot.shell": "Panzer",
    "slot.flag": "Flagge",
    "slot.trail": "Wischspur",
    "item.shell_classic": "Krabbenrot",
    "item.shell_orange": "Orange",
    "item.shell_sand": "Sand",
    "item.shell_blue": "Meerblau",
    "item.shell_violet": "Violett",
    "item.shell_mint": "Minze",
    "item.shell_pearl": "Perle",
    "item.shell_neon": "Neon",
    "item.shell_gold": "Gold",
    "item.flag_red": "Rote Flagge",
    "item.flag_blue": "Blaue Flagge",
    "item.flag_check": "Gestreift",
    "item.flag_night": "Mitternacht",
    "item.flag_fire": "Feuer",
    "item.flag_star": "Sternenflagge",
    "item.flag_gold": "Goldflagge",
    "item.trail_sand": "Sand",
    "item.trail_foam": "Schaum",
    "item.trail_coral": "Koralle",
    "item.trail_kelp": "Seetang",
    "item.trail_star": "Sterne",
    "item.trail_rainbow": "Regenbogen",
    "task.kos": "Lass {n} Meerestiere stranden",
    "task.bosses": "Besieg den Kraken {n}-mal",
    "task.blocks": "Sch\xFCtte {n} Bl\xF6cke Sand",
    "task.gulls": "Verscheuch {n} M\xF6wen",
    "ach.kos100": "100 Tiere gestrandet",
    "ach.kos1000": "1.000 Tiere gestrandet",
    "ach.kos5000": "5.000 Tiere gestrandet",
    "ach.combo1": "15er-Serie",
    "ach.combo2": "50er-Serie",
    "ach.boss1": "Kraken besiegt",
    "ach.boss25": "25 Kraken besiegt",
    "ach.blocks10000": "10.000 Bl\xF6cke gesch\xFCttet",
    "ach.gulls200": "200 M\xF6wen verscheucht",
    "ban.boss": "DER KRAKE KOMMT!",
    "ban.bossdown": "KRAKE BESIEGT!",
    "ban.again": "NOCH EINE WELLE!",
    "ban.again.t": "Noch {n} in dieser Flut",
    "pop.bucket": "{n} EIMER!",
    "pop.held": "GEHALTEN!",
    "pop.wall": "WIE EIN FELS!",
    "pop.call": "Her mit der Flut!",
    "pop.weak": "Welle geschw\xE4cht!",
    "tut.pour": "Halten und wischen!",
    "tut.gull": "Antippen!",
    "tut.loot": "Einsammeln!",
    "hint.line": "Bau mindestens so hoch wie die gestrichelte Linie",
    "hint.meter": "Der Balken unten zeigt, ob die Burg h\xE4lt",
    "hint.loot": "Was an der Burg strandet, bringt Perlen: antippen!",
    "hint.shell": "Muscheln machen einen Turm fast dreimal so fest. Tipp unten auf die Muschel, dann auf einen Turm",
    "hint.call": "Burg fest genug? Ruf die Flut fr\xFCher, das bringt Perlen und Punkte",
    "hint.put": "Jetzt einen Turm antippen",
    "hint.slide": "Zu steile T\xFCrme rutschen ab. Bau gleichm\xE4\xDFig",
    "hint.bucket": "Mehr Eimer: der Sand rieselt schneller und h\xE4lt fester",
    "hint.gull": "Eine M\xF6we pickt Sand weg! Tipp sie an",
    "hint.ink": "Tipp die Tintenkugeln an: sie fliegen zur\xFCck und schw\xE4chen die Welle",
    "hint.fever": "Alles, was du tust, f\xFCllt das Fieber oben: dann geht alles doppelt so schnell",
    "new.bucket": "Eimer",
    "new.bucket.t": "Mehr Sand, der fester h\xE4lt.",
    "new.shell": "Muschel",
    "new.shell.t": "Macht vier Bl\xF6cke fast dreimal so fest.",
    "new.flag": "Flagge",
    "new.flag.t": "Bringt Perlen. Je h\xF6her der Turm, desto mehr.",
    "new.guard": "W\xE4chter",
    "new.guard.t": "Schie\xDFt auf M\xF6wen und Tinte.",
    "new.call": "Flut rufen",
    "new.call.t": "L\xE4sst die Flut sofort kommen.",
    "new.urchin": "Seeigel",
    "new.urchin.t": "Stachelig, bringt aber doppelt Perlen.",
    "new.jelly": "Qualle",
    "new.jelly.t": "Wabbelig und richtig wertvoll.",
    "new.gull": "M\xF6we",
    "new.gull.t": "Pickt Sand von den T\xFCrmen. Antippen!",
    "new.boss": "Krake",
    "new.boss.t": "Wirft Tinte. Schlag sie zur\xFCck, dann wird die Welle schw\xE4cher!",
    "tip.high": "Tipp: Ein Turm, der die Linie erreicht, h\xE4lt fast doppelt so viel aus.",
    "tip.even": "Tipp: Viele gleich hohe T\xFCrme halten besser als ein gro\xDFer.",
    "tip.bucket": "Tipp: Kauf fr\xFCh neue Eimer. Sie machen alles schneller.",
    "tip.shell": "Tipp: Muscheln zuerst links, dort trifft die Welle am st\xE4rksten."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/i18n/kit-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/i18n/more-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/i18n/build-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/i18n/en.js
  var en_default = {
    ...more_en_default,
    ...build_en_default,
    "title.first": "Pile up sand, hold back the tide!",
    "title.keys": "Arrows pick, hold space to pour, 1\u20134 tools, up places, X calls the tide",
    "set.c.swipe": "Hold and swipe",
    "set.c.tap": "Hold only",
    "set.c.note.swipe": "While pouring you collect and chase away whatever you touch.",
    "set.c.note.tap": "Tapping only collects. Holding pours sand.",
    "btn.call": "Tide!",
    "meter.ok": "THE CASTLE HOLDS",
    "meter.weak": "STILL TOO WEAK",
    "meter.now": "HOLD ON!",
    "rank.0": "Sand Pile",
    "rank.1": "Drip Castle",
    "rank.2": "Beach Castle",
    "rank.3": "Shell Castle",
    "rank.4": "Fortress",
    "rank.5": "Sand Palace",
    "rank.6": "Royal Castle",
    "rank.7": "Sea Fortress",
    "rank.8": "Pearl Palace",
    "gift.sand": "All towers +2!",
    "card.scoop": "Big Shovel",
    "card.scoop.t": "Sand pours faster.",
    "card.glue": "Wet Sand",
    "card.glue.t": "Everything holds better. From level 2 towers can be steeper.",
    "card.moon": "Calm Moon",
    "card.moon.t": "More time before the tide.",
    "card.pearls": "Pearl Catch",
    "card.pearls.t": "Beach finds give more pearls.",
    "card.claws": "Quick Claws",
    "card.claws.t": "Guards shoot faster, ink hits the octopus harder.",
    "offer.title.flooded": "CASTLE FLOODED!",
    "offer.text": "Go on with 2 hearts, fresh sand and more time.",
    "offer.yes": "Keep building",
    "over.flooded": "CASTLE FLOODED!",
    "over.kos": "Stranded",
    "daily.title": "Castle of the Day",
    "rival.name": "Tilda Towers",
    "rival.short": "Tilda",
    "rival.one": "Bucket Hero",
    "rival.two": "Master Builder",
    "rival.three": "Queen of the Coast",
    "rival.starts": "Tilda taps out her bucket",
    "rival.out": "{r} got soaked: {n} points!",
    "rival.next": "Up next: {x} with {n}",
    "ban.rival": "TILDA BEATEN!",
    "world.0": "Turquoise Bay",
    "world.1": "Sunset Beach",
    "world.2": "Coral Reef",
    "world.3": "Storm Coast",
    "world.4": "Moon Bay",
    "album.starfish": "Starfish",
    "album.bucket": "Little Bucket",
    "album.ducky": "Rubber Ducky",
    "album.goldshell": "Golden Shell",
    "album.coconut": "Coconut",
    "album.sunglasses": "Sunglasses",
    "album.guitar": "Guitar",
    "album.cocktail": "Fruit Juice",
    "album.seahorse": "Seahorse",
    "album.clownfish": "Clownfish",
    "album.coralhorn": "Coral",
    "album.trident": "Trident",
    "album.bottle": "Message in a Bottle",
    "album.anchor": "Anchor",
    "album.lighthouse": "Lighthouse",
    "album.compass": "Compass",
    "album.glowjelly": "Glowing Jellyfish",
    "album.moonpearl": "Moon Pearl",
    "album.telescope": "Telescope",
    "album.mermaid": "Mermaid",
    "slot.shell": "Shell",
    "slot.flag": "Flag",
    "slot.trail": "Swipe Trail",
    "item.shell_classic": "Crab Red",
    "item.shell_orange": "Orange",
    "item.shell_sand": "Sand",
    "item.shell_blue": "Sea Blue",
    "item.shell_violet": "Violet",
    "item.shell_mint": "Mint",
    "item.shell_pearl": "Pearl",
    "item.shell_neon": "Neon",
    "item.shell_gold": "Gold",
    "item.flag_red": "Red Flag",
    "item.flag_blue": "Blue Flag",
    "item.flag_check": "Striped",
    "item.flag_night": "Midnight",
    "item.flag_fire": "Fire",
    "item.flag_star": "Star Flag",
    "item.flag_gold": "Golden Flag",
    "item.trail_sand": "Sand",
    "item.trail_foam": "Foam",
    "item.trail_coral": "Coral",
    "item.trail_kelp": "Kelp",
    "item.trail_star": "Stars",
    "item.trail_rainbow": "Rainbow",
    "task.kos": "Strand {n} sea creatures",
    "task.bosses": "Beat the Octopus {n} times",
    "task.blocks": "Pour {n} blocks of sand",
    "task.gulls": "Chase away {n} gulls",
    "ach.kos100": "100 creatures stranded",
    "ach.kos1000": "1,000 creatures stranded",
    "ach.kos5000": "5,000 creatures stranded",
    "ach.combo1": "Streak of 15",
    "ach.combo2": "Streak of 50",
    "ach.boss1": "Octopus beaten",
    "ach.boss25": "25 Octopuses beaten",
    "ach.blocks10000": "10,000 blocks poured",
    "ach.gulls200": "200 gulls chased away",
    "ban.boss": "HERE COMES THE OCTOPUS!",
    "ban.bossdown": "OCTOPUS BEATEN!",
    "ban.again": "ANOTHER WAVE!",
    "ban.again.t": "{n} left in this tide",
    "pop.bucket": "{n} BUCKETS!",
    "pop.held": "IT HOLDS!",
    "pop.wall": "SOLID AS A ROCK!",
    "pop.call": "Bring on the tide!",
    "pop.weak": "Wave weakened!",
    "tut.pour": "Hold and swipe!",
    "tut.gull": "Tap it!",
    "tut.loot": "Collect it!",
    "hint.line": "Build at least as high as the dashed line",
    "hint.meter": "The bar below shows if the castle will hold",
    "hint.loot": "Whatever gets stranded gives pearls: tap it!",
    "hint.shell": "Shells make a tower almost three times as strong. Tap the shell below, then a tower",
    "hint.call": "Castle strong enough? Call the tide early for pearls and points",
    "hint.put": "Now tap a tower",
    "hint.slide": "Towers that are too steep slide down. Build evenly",
    "hint.bucket": "More buckets: sand pours faster and holds better",
    "hint.gull": "A gull is pecking your sand! Tap it",
    "hint.ink": "Tap the ink balls: they fly back and weaken the wave",
    "hint.fever": "Everything you do fills the fever bar on top: then everything runs twice as fast",
    "new.bucket": "Bucket",
    "new.bucket.t": "More sand that holds better.",
    "new.shell": "Shell",
    "new.shell.t": "Makes four blocks almost three times as strong.",
    "new.flag": "Flag",
    "new.flag.t": "Earns pearls. The higher the tower, the more.",
    "new.guard": "Guard",
    "new.guard.t": "Shoots at gulls and ink.",
    "new.call": "Call the tide",
    "new.call.t": "Brings the tide right away.",
    "new.urchin": "Sea Urchin",
    "new.urchin.t": "Prickly, but worth double the pearls.",
    "new.jelly": "Jellyfish",
    "new.jelly.t": "Wobbly and really valuable.",
    "new.gull": "Gull",
    "new.gull.t": "Pecks sand off your towers. Tap it!",
    "new.boss": "Octopus",
    "new.boss.t": "Throws ink. Bat it back to weaken the wave!",
    "tip.high": "Tip: A tower that reaches the line can take almost twice as much.",
    "tip.even": "Tip: Many towers of the same height hold better than one big one.",
    "tip.bucket": "Tip: Buy new buckets early. They speed up everything.",
    "tip.shell": "Tip: Shells on the left first, that is where the wave hits hardest."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/core/run-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/core/build-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/core/data.js
  var BEACH = {
    w: 8,
    h: 12,
    home: 8.6
  };
  var SAND = {
    pour: 3,
    slope: 3,
    hard: 1,
    slide: 0.07
  };
  var TOOLS = {
    bucket: {
      cost: 24,
      up: 1.32,
      from: 1
    },
    shell: {
      cost: 12,
      up: 1.1,
      hard: 2.6,
      from: 1
    },
    flag: {
      cost: 12,
      up: 1.32,
      pay: 0.55,
      from: 1
    },
    guard: {
      cost: 26,
      up: 1.5,
      every: 1.5,
      range: 3.4,
      from: 3
    }
  };
  var KINDS = Object.keys(TOOLS);
  var UP = {
    bucket: 1.04,
    glue: 1.2,
    shell: 1
  };
  var TIDE = {
    time: (n) => Math.max(7, 11.5 - 0.25 * (n - 1)),
    run: 1.9,
    surges: (n) => n < 2 ? 1 : n % 4 === 0 ? 3 : 2,
    high: (n) => Math.min(9.5, 2.4 + 0.42 * n),
    wild: 1.3,
    force: (n) => 12 * 1.45 ** (n - 1) * 1 ** (n - 1) ** 2,
    grow: 1.12,
    over: 0.55,
    wear: 1.3,
    call: 3.4
  };
  var FOES = {
    puffer: {
      gold: 1.6,
      from: 1
    },
    urchin: {
      gold: 3,
      from: 3
    },
    jelly: {
      gold: 4.5,
      from: 6
    },
    gull: {
      gold: 6,
      from: 2
    },
    boss: {
      gold: 60,
      from: 99
    }
  };
  var RIDERS = (n) => Math.min(26, Math.round(4 + 1.3 * n));
  var GULL = {
    every: (n) => Math.max(3, 8.5 - 0.35 * n),
    peck: 1.3,
    reach: 0.9
  };
  var INK = {
    every: 3.1,
    fly: 1.7,
    reach: 1.1,
    wipe: 3,
    weak: 0.1
  };
  var LOOT = {
    life: 7,
    auto: 0.1,
    reach: 0.8
  };
  var WAVES = {
    boss: 4,
    gold: (n) => 1.22 ** (n - 1)
  };
  var PTS = {
    ko: 12,
    block: 1,
    hold: 60,
    boss: 600,
    gull: 20,
    call: 26
  };
  var cardAfter = (n) => n === 1 || n % 2 === 0;
  var CARDS = {
    scoop: {
      max: 4
    },
    glue: {
      max: 4
    },
    moon: {
      max: 3
    },
    pearls: {
      max: 3
    },
    claws: {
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
    reason: "flooded",
    combo: {
      step: 5,
      time: 7
    },
    wave: 120,
    intro: 0.6,
    clear: 1.4,
    pay: {
      ko: 0.45,
      xp: 0.9
    },
    cards: CARDS,
    cardAfter,
    stats: {
      ...BUILD_STATS,
      blocks: 0,
      gulls: 0
    },
    build: {
      gold: 30,
      fever: {
        need: 1,
        time: 6
      },
      gift: {
        first: 9,
        every: 14,
        life: 8,
        gold: (n) => 14 * 1.16 ** (n - 1) + 5 * n
      },
      ranks: [
        60,
        160,
        380,
        820,
        1750,
        3700,
        7800,
        16500
      ],
      rankGold: (n) => 14 * 1.45 ** (n - 1)
    }
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/meta/progression.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/render/palette.js
  var INK2 = "#1e2a4a";
  var WORLD = {
    lagoon: {
      sky: [
        "#6ad4f4",
        "#d8f8f0"
      ],
      sea: [
        "#1eb4d0",
        "#0e7ab0"
      ],
      foam: "#ffffff",
      sand: [
        "#ffe4a0",
        "#f0be6a"
      ],
      block: [
        "#ffd98a",
        "#f4c064"
      ],
      far: "#5ac48a",
      orb: "#fff6b0",
      air: "#ffffff",
      drift: "dot"
    },
    sunset: {
      sky: [
        "#ff8a6a",
        "#ffe0a0"
      ],
      sea: [
        "#e0608a",
        "#8a3a8a"
      ],
      foam: "#fff0e0",
      sand: [
        "#ffd0a0",
        "#e89a6a"
      ],
      block: [
        "#ffc890",
        "#f0a468"
      ],
      far: "#a04a7a",
      orb: "#fff3a0",
      air: "#ffe8a0",
      drift: "dot"
    },
    reef: {
      sky: [
        "#4ae0c8",
        "#e4fff0"
      ],
      sea: [
        "#1aa08a",
        "#0a6a78"
      ],
      foam: "#e8fff8",
      sand: [
        "#ffe0e4",
        "#f4a8b4"
      ],
      block: [
        "#ffd0d4",
        "#f49cac"
      ],
      far: "#2a9a8a",
      orb: "#ffffff",
      air: "#ff9ab8",
      drift: "rise"
    },
    storm: {
      sky: [
        "#4a5a7a",
        "#a4b8c8"
      ],
      sea: [
        "#3a6a8a",
        "#22405e"
      ],
      foam: "#e8f4ff",
      sand: [
        "#dccca4",
        "#b09a72"
      ],
      block: [
        "#e4d0a0",
        "#c4a874"
      ],
      far: "#3a4a62",
      orb: "#d8e4ec",
      air: "#dceeff",
      drift: "rain"
    },
    moonbay: {
      sky: [
        "#2a2a6a",
        "#8a6ac0"
      ],
      sea: [
        "#3a4ab4",
        "#1e2470"
      ],
      foam: "#c8e0ff",
      sand: [
        "#c8b8e8",
        "#8a7ac0"
      ],
      block: [
        "#d8c8f4",
        "#a894d8"
      ],
      far: "#3a2a78",
      orb: "#fff8d8",
      air: "#fff3a0",
      drift: "rise"
    }
  };
  var SHELL = {
    classic: [
      "#ff5a4a",
      "#c02a3a"
    ],
    orange: [
      "#ff9a2e",
      "#d0601a"
    ],
    sand: [
      "#f4d090",
      "#b88a4a"
    ],
    blue: [
      "#4a9af4",
      "#1e5ab8"
    ],
    violet: [
      "#a86af0",
      "#6a34b8"
    ],
    mint: [
      "#6ae4b4",
      "#1e9a78"
    ],
    pearl: [
      "#fff0f4",
      "#c8a8c0"
    ],
    neon: [
      "#4affc8",
      "#ff2ad0"
    ],
    gold: [
      "#ffd83a",
      "#d88a1e"
    ]
  };
  var FLAG = {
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/render/draw-kit.js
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
  function paint(c, fill, stroke = INK2, w = LW) {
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
  function tube(c, d, w, fill, edge = INK2) {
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
          paint(c, null, INK2, LW * 1.3);
        }
        continue;
      }
      if (mood === "happy" || blink) {
        c.beginPath();
        c.arc(ex, y + r * 0.2, r * 0.75, Math.PI * 1.1, Math.PI * 1.9);
        paint(c, null, INK2, LW);
        continue;
      }
      ell(c, ex, y, r, r * (mood === "scared" ? 1.2 : 1.05));
      paint(c, "#fff", INK2, LW * 0.8);
      const p = mood === "scared" ? 0.35 : 0.54;
      ell(c, ex + lx, y + ly, r * p);
      c.fillStyle = INK2;
      c.fill();
      ell(c, ex + lx - r * 0.18, y + ly - r * 0.2, r * 0.17);
      c.fillStyle = "#fff";
      c.fill();
      if (mood === "angry") {
        c.beginPath();
        c.moveTo(ex - (s2 || 1) * r * 1.05, y - r * 0.55 - (s2 ? 0 : r * 0.6));
        c.lineTo(ex + (s2 || 1) * r * 1.05, y - r * 1.35 + (s2 ? 0 : r * 0.6));
        paint(c, null, INK2, LW * 1.5);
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
        paint(c, null, INK2, 0.13);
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
        paint(c, null, INK2, 0.05);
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
        paint(c, null, p[3] || INK2, p[2] || LW);
      } else if (p[0] === "s") {
        star(c, p[1], p[2], p[3], p[4], p[5]);
        paint(c, p[6]);
      } else if (p[0] === "d") {
        ell(c, p[1], p[2], p[3], p[4] || p[3]);
        c.fillStyle = p[5] || INK2;
        c.fill();
      } else if (p[0] === "h") {
        ell(c, p[1], p[2], p[3], p[3] * 0.6, -0.6);
        c.fillStyle = "rgba(255,255,255,0.75)";
        c.fill();
      }
    }
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/render/figures.js
  function drawCrab(c, { look = {}, t: t2 = 0, mood = "", wave = 0, walk = 0 } = {}) {
    const [a, b] = SHELL[look.shell] || SHELL.classic, br = Math.sin(t2 * 2.6) * 0.015;
    c.fillStyle = "rgba(30,30,70,0.2)";
    ell(c, 0, 0.46, 0.55, 0.08);
    c.fill();
    for (const s2 of [
      -1,
      1
    ]) for (let i = 0; i < 3; i++) {
      const w = Math.sin(t2 * 12 + i * 2 + s2) * 0.05 * walk;
      tube(c, [
        s2 * 0.3,
        0.16,
        s2 * (0.52 + i * 0.05),
        0.1 + i * 0.04,
        s2 * (0.5 - i * 0.1 + w),
        0.44
      ], 0.07, b);
    }
    for (const s2 of [
      -1,
      1
    ]) {
      const up = s2 > 0 ? wave : mood === "happy" ? 0.7 : 0, x = s2 * (0.62 + up * 0.03), y = 0.02 - up * 0.42 + Math.sin(t2 * (up ? 13 : 3) + s2) * (up ? 0.05 : 0.02);
      tube(c, [
        s2 * 0.36,
        0.1,
        s2 * 0.6,
        0.16,
        x,
        y + 0.08
      ], 0.1, a);
      c.save();
      c.translate(x, y - 0.1);
      c.rotate(s2 * (0.3 - up * 0.2));
      const o = 0.1 + Math.abs(Math.sin(t2 * 5 + s2)) * 0.09;
      c.beginPath();
      c.moveTo(0, 0.18);
      c.quadraticCurveTo(-0.27, 0.04, -0.13 - o * 0.5, -0.24);
      c.quadraticCurveTo(-0.03, -0.17, 0, -0.02);
      c.quadraticCurveTo(0.03, -0.17, 0.13 + o * 0.5, -0.24);
      c.quadraticCurveTo(0.27, 0.04, 0, 0.18);
      c.closePath();
      paint(c, a);
      c.restore();
    }
    for (const s2 of [
      -1,
      1
    ]) tube(c, [
      s2 * 0.15,
      -0.16,
      s2 * 0.17,
      -0.28,
      s2 * 0.18,
      -0.4
    ], 0.06, a);
    c.beginPath();
    c.moveTo(-0.46, 0.06);
    c.quadraticCurveTo(-0.44, -0.3, 0, -0.3 - br);
    c.quadraticCurveTo(0.44, -0.3, 0.46, 0.06);
    c.quadraticCurveTo(0.36, 0.34, 0, 0.34);
    c.quadraticCurveTo(-0.36, 0.34, -0.46, 0.06);
    c.closePath();
    paint(c, grad(c, -0.3, 0.34, a, a));
    c.save();
    c.clip();
    ell(c, 0, 0.42, 0.44, 0.27);
    c.fillStyle = "rgba(255,240,215,0.8)";
    c.fill();
    for (const [x, y, r] of [
      [
        -0.24,
        -0.12,
        0.05
      ],
      [
        0.26,
        -0.1,
        0.045
      ],
      [
        0.12,
        -0.21,
        0.035
      ]
    ]) {
      ell(c, x, y, r);
      c.fillStyle = b;
      c.fill();
    }
    c.restore();
    ell(c, -0.2, -0.18, 0.1, 0.035, -0.5);
    c.fillStyle = "rgba(255,255,255,0.6)";
    c.fill();
    eyes(c, 0, -0.45, 0.18, 0.125, Math.PI, mood, t2);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.29, 0.08, 0.06, 0.035);
      c.fillStyle = "rgba(255,190,190,0.8)";
      c.fill();
    }
    c.beginPath();
    if (mood === "dizzy" || mood === "scared") {
      ell(c, 0, 0.13, 0.055, 0.07);
      paint(c, "#5a1a2a", INK2, 0.04);
    } else {
      c.arc(0, 0.04, 0.12, 0.2, Math.PI - 0.2);
      c.closePath();
      paint(c, "#5a1a2a", INK2, 0.045);
    }
    if (look.hat && look.hat !== "hat_none") {
      c.save();
      c.translate(0, -0.56);
      c.scale(0.95, 0.95);
      hat(c, look.hat.replace("hat_", ""), t2);
      c.restore();
    }
  }
  function drawFlag(c, look = {}, t2 = 0, h = 1.05) {
    tube(c, [
      0,
      0,
      0,
      -h / 2,
      0,
      -h
    ], 0.045, "#c98a52");
    const w = Math.sin(t2 * 6) * 0.05;
    c.beginPath();
    c.moveTo(0.03, -h);
    c.quadraticCurveTo(0.24, -h - 0.08 + w, 0.62, -h + 0.05 + w);
    c.lineTo(0.5, -h + 0.21 + w);
    c.lineTo(0.62, -h + 0.37 + w);
    c.quadraticCurveTo(0.24, -h + 0.34 - w, 0.03, -h + 0.42);
    c.closePath();
    c.save();
    flag(c, colsOf(FLAG, look.flag), [
      0,
      -h - 0.12,
      0.65,
      0.6
    ], dirOf(look.flag));
    c.restore();
    paint(c, null);
    ell(c, 0, -h - 0.04, 0.06);
    paint(c, "#ffd23f", INK2, 0.04);
  }
  function drawGuard(c, t2 = 0, shot = 0) {
    ell(c, -0.12, 0.02, 0.3, 0.27);
    paint(c, "#ffb0d0");
    curve(c, [
      -0.12,
      0.02,
      -0.02,
      -0.14,
      -0.2,
      -0.13,
      -0.38,
      -0.04,
      -0.22,
      0.12
    ]);
    paint(c, null, "#d85a9a", 0.055);
    ell(c, 0.16, 0.12, 0.17, 0.14);
    paint(c, "#ff9a4a");
    for (const s2 of [
      0,
      1
    ]) tube(c, [
      0.1 + s2 * 0.13,
      0.02,
      0.1 + s2 * 0.14,
      -0.08,
      0.11 + s2 * 0.14,
      -0.12
    ], 0.035, "#ff9a4a");
    eyes(c, 0.18, -0.17, 0.075, 0.07, -0.6, "angry", t2);
    c.save();
    c.translate(0.32, 0.05);
    c.rotate(-0.3 - shot * 1.1);
    tube(c, [
      0,
      0.05,
      0,
      -0.1,
      0,
      -0.18
    ], 0.045, "#a86a3a");
    tube(c, [
      0,
      -0.18,
      -0.12,
      -0.24,
      -0.12,
      -0.38
    ], 0.04, "#a86a3a");
    tube(c, [
      0,
      -0.18,
      0.12,
      -0.24,
      0.12,
      -0.38
    ], 0.04, "#a86a3a");
    c.restore();
  }
  function drawBucket(c, t2 = 0) {
    void t2;
    curve(c, [
      -0.36,
      -0.2,
      0,
      -0.78,
      0.36,
      -0.2
    ]);
    paint(c, null, INK2, 0.1);
    curve(c, [
      -0.36,
      -0.2,
      0,
      -0.78,
      0.36,
      -0.2
    ]);
    paint(c, null, "#ffd23f", 0.045);
    poly(c, [
      [
        -0.42,
        -0.22
      ],
      [
        0.42,
        -0.22
      ],
      [
        0.3,
        0.42
      ],
      [
        -0.3,
        0.42
      ]
    ]);
    paint(c, "#ff5a7a");
    ell(c, 0, -0.22, 0.42, 0.12);
    paint(c, "#ffd98a");
    star(c, 0, 0.12, 0.16);
    paint(c, "#ffe14a", INK2, 0.04);
  }
  function drawShell(c, a = "#ffb0c8", b = "#e8688e") {
    c.beginPath();
    c.moveTo(-0.12, 0.34);
    c.lineTo(-0.44, -0.02);
    for (let i = 0; i < 5; i++) {
      const x = -0.44 + i * 0.176, y = -0.02 - Math.sin((i + 0.5) / 5 * Math.PI) * 0.3;
      c.quadraticCurveTo(x + 0.05, y - 0.15, x + 0.176, -0.02 - Math.sin((i + 1) / 5 * Math.PI) * 0.28);
    }
    c.lineTo(0.12, 0.34);
    c.closePath();
    paint(c, a);
    for (const x of [
      -0.26,
      -0.09,
      0.09,
      0.26
    ]) {
      curve(c, [
        x * 0.3,
        0.28,
        x * 0.8,
        0.05,
        x,
        -0.2
      ]);
      paint(c, null, b, 0.045);
    }
    rr(c, -0.16, 0.26, 0.32, 0.12, 0.04);
    paint(c, b);
  }
  function drawFoe(c, kind, o = {}) {
    const { t: t2 = 0, sit = false } = o;
    c.save();
    if (kind === "puffer") {
      for (let i = 0; i < 9; i++) {
        const a = i * T / 9 + 0.2;
        poly(c, [
          [
            Math.cos(a - 0.14) * 0.3,
            Math.sin(a - 0.14) * 0.28
          ],
          [
            Math.cos(a) * 0.45,
            Math.sin(a) * 0.42
          ],
          [
            Math.cos(a + 0.14) * 0.3,
            Math.sin(a + 0.14) * 0.28
          ]
        ]);
        paint(c, "#ffd84a", INK2, 0.04);
      }
      poly(c, [
        [
          -0.28,
          0
        ],
        [
          -0.52,
          -0.16
        ],
        [
          -0.52,
          0.16
        ]
      ]);
      paint(c, "#ff9a3a");
      ell(c, 0, 0, 0.35, 0.32);
      paint(c, "#ffd84a");
      c.save();
      ell(c, 0, 0, 0.35, 0.32);
      c.clip();
      ell(c, 0.04, 0.26, 0.34, 0.2);
      c.fillStyle = "#fff6d8";
      c.fill();
      c.restore();
      ell(c, 0, 0, 0.35, 0.32);
      paint(c, null);
      eyes(c, 0.08, -0.07, 0.13, 0.095, 0, "dizzy" === o.mood ? "dizzy" : "", t2);
      ell(c, 0.1, 0.12, 0.05, 0.04);
      paint(c, "#ff7a6a", INK2, 0.035);
    } else if (kind === "urchin") {
      for (let i = 0; i < 13; i++) {
        const a = i * T / 13 + Math.sin(t2 * 2) * 0.05;
        tube(c, [
          Math.cos(a) * 0.2,
          Math.sin(a) * 0.2,
          Math.cos(a) * 0.36,
          Math.sin(a) * 0.36,
          Math.cos(a) * 0.5,
          Math.sin(a) * 0.5
        ], 0.03, "#8a5af0");
      }
      ell(c, 0, 0, 0.29);
      paint(c, "#6a3ad8");
      eyes(c, 0, -0.03, 0.11, 0.09, 0, "angry", t2);
    } else if (kind === "jelly") {
      for (let i = 0; i < 4; i++) {
        const x = -0.21 + i * 0.14, w = Math.sin(t2 * 5 + i) * 0.05;
        tube(c, [
          x,
          0.05,
          x + w,
          0.24,
          x - w,
          0.44
        ], 0.05, "#ff8ad0");
      }
      c.beginPath();
      c.arc(0, 0.04, 0.35, Math.PI, 0);
      c.quadraticCurveTo(0.24, 0.16, 0.17, 0.05);
      c.quadraticCurveTo(0.08, 0.17, 0, 0.05);
      c.quadraticCurveTo(-0.08, 0.17, -0.17, 0.05);
      c.quadraticCurveTo(-0.24, 0.16, -0.35, 0.04);
      c.closePath();
      paint(c, "#ffb0e4");
      ell(c, -0.15, -0.16, 0.07, 0.045, -0.6);
      c.fillStyle = "#fff";
      c.fill();
      eyes(c, 0, -0.08, 0.1, 0.07, 1, "", t2);
    } else if (kind === "gull") {
      const f = sit ? 0.25 : Math.sin(t2 * 13);
      if (sit) for (const x of [
        -0.07,
        0.07
      ]) tube(c, [
        x,
        0.2,
        x,
        0.32,
        x + 0.04,
        0.42
      ], 0.035, "#ff9a2e");
      poly(c, [
        [
          -0.38,
          0.02
        ],
        [
          -0.66,
          -0.06
        ],
        [
          -0.62,
          0.12
        ]
      ]);
      paint(c, "#6a7a9a");
      ell(c, -0.06, 0.04, 0.4, 0.24, -0.12);
      paint(c, "#ffffff");
      ell(c, 0.27, -0.2, 0.2);
      paint(c, "#fff");
      poly(c, [
        [
          0.42,
          -0.26
        ],
        [
          0.72,
          -0.16 + (sit ? Math.max(0, Math.sin(t2 * 9)) * 0.1 : 0)
        ],
        [
          0.42,
          -0.1
        ]
      ]);
      paint(c, "#ffb52a");
      eyes(c, 0.3, -0.24, 1e-3, 0.075, 0, "angry", t2, 1);
      c.save();
      c.translate(-0.1, -0.04);
      c.rotate(sit ? 0.15 : -f * 0.55);
      c.beginPath();
      c.moveTo(0.16, 0);
      c.quadraticCurveTo(-0.05, -0.3, -0.56, -0.24);
      c.quadraticCurveTo(-0.34, 0.12, 0.1, 0.13);
      c.closePath();
      paint(c, "#c4d0e4");
      c.restore();
    } else if (kind === "boss") drawOctopus(c, o);
    c.restore();
  }
  function drawOctopus(c, { t: t2 = 0, lit = 0 } = {}) {
    for (let i = 0; i < 5; i++) {
      const x = -0.7 + i * 0.35, w = Math.sin(t2 * 3 + i * 1.4) * 0.16;
      tube(c, [
        x * 0.8,
        0.5,
        x * 1.2 + w,
        0.9,
        x * 1.5 + w * 1.5,
        1.3 + i % 2 * 0.1
      ], 0.24, "#b83ae0");
    }
    for (const s2 of [
      -1,
      1
    ]) {
      const w = Math.sin(t2 * 4 + s2) * 0.15;
      tube(c, [
        s2 * 0.6,
        0.4,
        s2 * 1.2,
        0.5,
        s2 * 1.15 + w,
        -0.35
      ], 0.22, "#b83ae0");
      for (let i = 0; i < 3; i++) {
        ell(c, s2 * (0.98 + i * 0.05) + w * i * 0.3, 0.3 - i * 0.2, 0.05);
        c.fillStyle = "#ffb0f0";
        c.fill();
      }
    }
    c.beginPath();
    c.moveTo(-0.72, 0.5);
    c.bezierCurveTo(-1.05, -0.4, -0.8, -1.2, 0, -1.2);
    c.bezierCurveTo(0.8, -1.2, 1.05, -0.4, 0.72, 0.5);
    c.quadraticCurveTo(0, 0.85, -0.72, 0.5);
    c.closePath();
    paint(c, grad(c, -1.2, 0.7, "#e06aff", "#a02ad0"), INK2, 0.08);
    ell(c, -0.42, -0.82, 0.18, 0.1, -0.7);
    c.fillStyle = "rgba(255,255,255,0.65)";
    c.fill();
    eyes(c, 0, -0.12, 0.34, 0.24, 0, "angry", t2);
    ell(c, 0, 0.38, 0.14, 0.1);
    paint(c, "#3a0a4a", INK2, 0.05);
    if (lit > 0) {
      c.globalAlpha = 0.45;
      ell(c, 0, -0.3, 0.85, 0.85);
      c.fillStyle = "#fff";
      c.fill();
      c.globalAlpha = 1;
    }
  }
  function drawInk(c, t2, back) {
    c.save();
    c.rotate(t2 * 6);
    star(c, 0, 0, 0.46, 9, 0.75);
    paint(c, back ? "#4ae0ff" : "#4a1a7a", INK2, 0.06);
    c.restore();
    ell(c, -0.12, -0.14, 0.09, 0.06, -0.6);
    c.fillStyle = "rgba(255,255,255,0.75)";
    c.fill();
  }
  function drawCoin(c) {
    ell(c, 0, 0, 0.62);
    paint(c, grad(c, -0.6, 0.6, "#ffffff", "#ffb0d0"), INK2, 0.12);
    ell(c, -0.18, -0.2, 0.17, 0.11, -0.6);
    c.fillStyle = "#fff";
    c.fill();
    c.beginPath();
    c.arc(0, 0, 0.4, 0.3, 1.5);
    paint(c, null, "rgba(230,90,150,0.6)", 0.1);
  }
  function drawWave(c, a = "#1eb4d0") {
    c.beginPath();
    c.moveTo(-0.55, 0.4);
    c.quadraticCurveTo(-0.4, -0.45, 0.12, -0.45);
    c.quadraticCurveTo(0.5, -0.4, 0.46, -0.04);
    c.quadraticCurveTo(0.3, -0.24, 0.12, -0.12);
    c.quadraticCurveTo(-0.04, 0.08, 0.24, 0.24);
    c.quadraticCurveTo(0.4, 0.34, 0.55, 0.4);
    c.closePath();
    paint(c, a, INK2, 0.07);
    curve(c, [
      -0.36,
      0.12,
      -0.2,
      -0.28,
      0.12,
      -0.33
    ]);
    paint(c, null, "#fff", 0.07);
  }
  var fit = (fn, k, y = 0) => (c) => {
    c.save();
    c.translate(0, y);
    c.scale(k, k);
    fn(c);
    c.restore();
  };
  var DRAW = {
    bucket: (c) => drawBucket(c),
    shell: (c) => drawShell(c),
    flag: fit((c) => {
      c.translate(-0.28, 0);
      drawFlag(c, {}, 0.4, 1);
    }, 0.9, 0.42),
    guard: (c) => drawGuard(c, 0.3),
    call: (c) => drawWave(c),
    ...Object.fromEntries([
      "puffer",
      "urchin",
      "jelly",
      "gull"
    ].map((k) => [
      k,
      (c) => drawFoe(c, k, {
        t: 0.3
      })
    ])),
    boss: (c) => drawOctopus(c, {
      t: 0.4
    })
  };
  var G = "#ffd23f";
  var W = "#ffffff";
  var FINDS = {
    starfish: [
      [
        "s",
        0,
        0.02,
        0.58,
        5,
        0.5,
        "#ff9a4a"
      ],
      [
        "d",
        -0.12,
        -0.04,
        0.05
      ],
      [
        "d",
        0.12,
        -0.04,
        0.05
      ],
      [
        "k",
        [
          -0.1,
          0.1,
          0,
          0.2,
          0.1,
          0.1
        ],
        0.05
      ],
      [
        "d",
        0,
        -0.32,
        0.04,
        0.04,
        "#ffd8a8"
      ],
      [
        "d",
        0.3,
        -0.1,
        0.04,
        0.04,
        "#ffd8a8"
      ]
    ],
    bucket: [
      [
        "l",
        [
          -0.36,
          -0.2,
          0,
          -0.8,
          0.36,
          -0.2
        ],
        0.05,
        G
      ],
      [
        "p",
        [
          [
            -0.42,
            -0.2
          ],
          [
            0.42,
            -0.2
          ],
          [
            0.3,
            0.5
          ],
          [
            -0.3,
            0.5
          ]
        ],
        "#4ab4f4"
      ],
      [
        "e",
        0,
        -0.2,
        0.42,
        0.12,
        "#ffd98a"
      ],
      [
        "s",
        0,
        0.16,
        0.16,
        5,
        0.5,
        G
      ]
    ],
    ducky: [
      [
        "e",
        -0.05,
        0.2,
        0.46,
        0.3,
        G
      ],
      [
        "e",
        0.22,
        -0.2,
        0.25,
        0.25,
        G
      ],
      [
        "p",
        [
          [
            0.42,
            -0.22
          ],
          [
            0.66,
            -0.14
          ],
          [
            0.42,
            -0.06
          ]
        ],
        "#ff8a2e"
      ],
      [
        "d",
        0.28,
        -0.26,
        0.05
      ],
      [
        "e",
        -0.14,
        0.16,
        0.2,
        0.12,
        "#ffe98a",
        -0.3
      ]
    ],
    goldshell: [
      [
        "p",
        [
          [
            -0.14,
            0.46
          ],
          [
            -0.54,
            0
          ],
          [
            -0.4,
            -0.34
          ],
          [
            0,
            -0.5
          ],
          [
            0.4,
            -0.34
          ],
          [
            0.54,
            0
          ],
          [
            0.14,
            0.46
          ]
        ],
        G
      ],
      [
        "l",
        [
          0,
          0.36,
          0,
          0,
          0,
          -0.36
        ],
        0.03,
        "#ff9e14"
      ],
      [
        "l",
        [
          -0.06,
          0.36,
          -0.2,
          0,
          -0.28,
          -0.24
        ],
        0.03,
        "#ff9e14"
      ],
      [
        "l",
        [
          0.06,
          0.36,
          0.2,
          0,
          0.28,
          -0.24
        ],
        0.03,
        "#ff9e14"
      ],
      [
        "h",
        -0.26,
        -0.2,
        0.07
      ]
    ],
    coconut: [
      [
        "e",
        0,
        0.12,
        0.44,
        0.42,
        "#8a5232"
      ],
      [
        "e",
        0,
        -0.1,
        0.38,
        0.17,
        W
      ],
      [
        "l",
        [
          0.08,
          -0.1,
          0.16,
          -0.4,
          0.36,
          -0.56
        ],
        0.06,
        "#ff5a7a"
      ],
      [
        "p",
        [
          [
            -0.3,
            -0.2
          ],
          [
            -0.02,
            -0.5
          ],
          [
            -0.1,
            -0.16
          ]
        ],
        "#4ac46a"
      ]
    ],
    sunglasses: [
      [
        "l",
        [
          -0.56,
          -0.12,
          0,
          -0.24,
          0.56,
          -0.12
        ],
        0.06,
        "#ff4f86"
      ],
      [
        "e",
        -0.28,
        0.06,
        0.25,
        0.22,
        "#2a3a6a"
      ],
      [
        "e",
        0.28,
        0.06,
        0.25,
        0.22,
        "#2a3a6a"
      ],
      [
        "h",
        -0.36,
        -0.02,
        0.07
      ],
      [
        "h",
        0.2,
        -0.02,
        0.07
      ]
    ],
    guitar: [
      [
        "l",
        [
          0.1,
          -0.06,
          0.3,
          -0.34,
          0.42,
          -0.52
        ],
        0.1,
        "#8a5232"
      ],
      [
        "e",
        -0.2,
        0.28,
        0.33,
        0.28,
        "#e89a4a",
        -0.8
      ],
      [
        "e",
        0.03,
        0,
        0.22,
        0.19,
        "#e89a4a",
        -0.8
      ],
      [
        "d",
        -0.08,
        0.14,
        0.1,
        0.1,
        "#5a2a1a"
      ],
      [
        "r",
        0.34,
        -0.62,
        0.2,
        0.17,
        0.04,
        "#5a2a1a"
      ]
    ],
    cocktail: [
      [
        "p",
        [
          [
            -0.32,
            -0.3
          ],
          [
            0.32,
            -0.3
          ],
          [
            0.2,
            0.46
          ],
          [
            -0.2,
            0.46
          ]
        ],
        "#ff9a4a"
      ],
      [
        "p",
        [
          [
            -0.32,
            -0.3
          ],
          [
            0.32,
            -0.3
          ],
          [
            0.28,
            -0.04
          ],
          [
            -0.28,
            -0.04
          ]
        ],
        "#ff5a7a"
      ],
      [
        "e",
        0.3,
        -0.36,
        0.2,
        0.2,
        G
      ],
      [
        "l",
        [
          -0.06,
          0.1,
          -0.12,
          -0.3,
          -0.3,
          -0.6
        ],
        0.05,
        "#4ae0c8"
      ]
    ],
    seahorse: [
      [
        "l",
        [
          0.1,
          -0.1,
          0.3,
          0.2,
          0,
          0.36
        ],
        0.24,
        "#ff9a4a"
      ],
      [
        "l",
        [
          0,
          0.36,
          -0.2,
          0.52,
          -0.06,
          0.56
        ],
        0.1,
        "#ff9a4a"
      ],
      [
        "e",
        0.02,
        -0.32,
        0.2,
        0.19,
        "#ff9a4a"
      ],
      [
        "l",
        [
          -0.12,
          -0.3,
          -0.3,
          -0.26,
          -0.42,
          -0.24
        ],
        0.09,
        "#ff9a4a"
      ],
      [
        "d",
        -0.02,
        -0.36,
        0.05
      ],
      [
        "p",
        [
          [
            0.1,
            -0.5
          ],
          [
            0.3,
            -0.56
          ],
          [
            0.24,
            -0.34
          ]
        ],
        G
      ]
    ],
    clownfish: [
      [
        "p",
        [
          [
            -0.34,
            0
          ],
          [
            -0.62,
            -0.24
          ],
          [
            -0.62,
            0.24
          ]
        ],
        "#ff7a2e"
      ],
      [
        "e",
        0.04,
        0,
        0.46,
        0.3,
        "#ff7a2e"
      ],
      [
        "r",
        0.08,
        -0.28,
        0.12,
        0.56,
        0.04,
        W
      ],
      [
        "r",
        -0.24,
        -0.22,
        0.1,
        0.44,
        0.04,
        W
      ],
      [
        "d",
        0.32,
        -0.06,
        0.06
      ]
    ],
    coralhorn: [
      [
        "l",
        [
          0,
          0.52,
          0,
          0.1,
          0,
          -0.5
        ],
        0.13,
        "#ff5a8a"
      ],
      [
        "l",
        [
          0,
          0.26,
          -0.3,
          0.12,
          -0.32,
          -0.26
        ],
        0.11,
        "#ff5a8a"
      ],
      [
        "l",
        [
          0,
          0.1,
          0.3,
          0,
          0.34,
          -0.38
        ],
        0.11,
        "#ff5a8a"
      ],
      [
        "e",
        0,
        0.52,
        0.34,
        0.09,
        "#ffe0a0"
      ]
    ],
    trident: [
      [
        "l",
        [
          0,
          0.58,
          0,
          0,
          0,
          -0.5
        ],
        0.08,
        G
      ],
      [
        "l",
        [
          -0.3,
          -0.5,
          -0.32,
          -0.08,
          0,
          -0.08
        ],
        0.08,
        G
      ],
      [
        "l",
        [
          0.3,
          -0.5,
          0.32,
          -0.08,
          0,
          -0.08
        ],
        0.08,
        G
      ],
      [
        "e",
        0,
        -0.06,
        0.1,
        0.1,
        "#4ab4f4"
      ]
    ],
    bottle: [
      [
        "r",
        -0.24,
        -0.16,
        0.48,
        0.68,
        0.12,
        "#8ae4c4"
      ],
      [
        "r",
        -0.1,
        -0.44,
        0.2,
        0.32,
        0.04,
        "#8ae4c4"
      ],
      [
        "r",
        -0.12,
        -0.58,
        0.24,
        0.17,
        0.04,
        "#c98a52"
      ],
      [
        "r",
        -0.14,
        0.02,
        0.28,
        0.34,
        0.03,
        "#fff3d0"
      ],
      [
        "l",
        [
          -0.06,
          0.14,
          0,
          0.14,
          0.07,
          0.14
        ],
        0.02,
        "#8a5232"
      ]
    ],
    anchor: [
      [
        "l",
        [
          0,
          -0.34,
          0,
          0.1,
          0,
          0.46
        ],
        0.1,
        "#8a9ac0"
      ],
      [
        "l",
        [
          -0.46,
          0.12,
          -0.36,
          0.52,
          0,
          0.5
        ],
        0.1,
        "#8a9ac0"
      ],
      [
        "l",
        [
          0.46,
          0.12,
          0.36,
          0.52,
          0,
          0.5
        ],
        0.1,
        "#8a9ac0"
      ],
      [
        "l",
        [
          -0.24,
          -0.18,
          0,
          -0.18,
          0.24,
          -0.18
        ],
        0.08,
        "#8a9ac0"
      ],
      [
        "e",
        0,
        -0.46,
        0.13,
        0.13,
        G
      ]
    ],
    lighthouse: [
      [
        "p",
        [
          [
            -0.18,
            -0.26
          ],
          [
            0.18,
            -0.26
          ],
          [
            0.28,
            0.5
          ],
          [
            -0.28,
            0.5
          ]
        ],
        W
      ],
      [
        "p",
        [
          [
            -0.21,
            -0.02
          ],
          [
            0.21,
            -0.02
          ],
          [
            0.24,
            0.2
          ],
          [
            -0.24,
            0.2
          ]
        ],
        "#ff4a5a"
      ],
      [
        "r",
        -0.17,
        -0.46,
        0.34,
        0.2,
        0.03,
        "#ffe98a"
      ],
      [
        "p",
        [
          [
            -0.22,
            -0.46
          ],
          [
            0,
            -0.64
          ],
          [
            0.22,
            -0.46
          ]
        ],
        "#ff4a5a"
      ]
    ],
    compass: [
      [
        "e",
        0,
        0,
        0.52,
        0.52,
        G
      ],
      [
        "e",
        0,
        0,
        0.4,
        0.4,
        W
      ],
      [
        "p",
        [
          [
            0,
            -0.32
          ],
          [
            0.1,
            0
          ],
          [
            -0.1,
            0
          ]
        ],
        "#ff4a5a"
      ],
      [
        "p",
        [
          [
            0,
            0.32
          ],
          [
            0.1,
            0
          ],
          [
            -0.1,
            0
          ]
        ],
        "#4a6ab4"
      ],
      [
        "d",
        0,
        0,
        0.05
      ]
    ],
    glowjelly: [
      [
        "l",
        [
          -0.2,
          0.1,
          -0.28,
          0.3,
          -0.16,
          0.54
        ],
        0.06,
        "#7ae8ff"
      ],
      [
        "l",
        [
          0,
          0.1,
          0.08,
          0.3,
          0,
          0.58
        ],
        0.06,
        "#7ae8ff"
      ],
      [
        "l",
        [
          0.2,
          0.1,
          0.28,
          0.3,
          0.16,
          0.54
        ],
        0.06,
        "#7ae8ff"
      ],
      [
        "p",
        [
          [
            -0.44,
            0.1
          ],
          [
            -0.4,
            -0.24
          ],
          [
            -0.2,
            -0.46
          ],
          [
            0,
            -0.52
          ],
          [
            0.2,
            -0.46
          ],
          [
            0.4,
            -0.24
          ],
          [
            0.44,
            0.1
          ]
        ],
        "#a8f4ff"
      ],
      [
        "d",
        -0.12,
        -0.1,
        0.05
      ],
      [
        "d",
        0.12,
        -0.1,
        0.05
      ],
      [
        "h",
        -0.2,
        -0.3,
        0.08
      ]
    ],
    moonpearl: [
      [
        "p",
        [
          [
            -0.56,
            0.1
          ],
          [
            -0.4,
            0.44
          ],
          [
            0,
            0.54
          ],
          [
            0.4,
            0.44
          ],
          [
            0.56,
            0.1
          ]
        ],
        "#a88af0"
      ],
      [
        "e",
        0,
        0,
        0.3,
        0.3,
        "#fff8f0"
      ],
      [
        "p",
        [
          [
            -0.56,
            0.1
          ],
          [
            -0.4,
            -0.4
          ],
          [
            0,
            -0.56
          ],
          [
            0.4,
            -0.4
          ],
          [
            0.56,
            0.1
          ],
          [
            0.3,
            -0.2
          ],
          [
            0,
            -0.28
          ],
          [
            -0.3,
            -0.2
          ]
        ],
        "#c8a8ff"
      ],
      [
        "h",
        -0.1,
        -0.08,
        0.08
      ]
    ],
    telescope: [
      [
        "l",
        [
          0,
          0.1,
          -0.14,
          0.34,
          -0.26,
          0.56
        ],
        0.06,
        "#8a5232"
      ],
      [
        "l",
        [
          0,
          0.1,
          0.14,
          0.34,
          0.26,
          0.56
        ],
        0.06,
        "#8a5232"
      ],
      [
        "p",
        [
          [
            -0.5,
            0.14
          ],
          [
            -0.56,
            -0.04
          ],
          [
            0.36,
            -0.46
          ],
          [
            0.5,
            -0.12
          ]
        ],
        "#4a6ad8"
      ],
      [
        "p",
        [
          [
            0.3,
            -0.48
          ],
          [
            0.5,
            -0.56
          ],
          [
            0.66,
            -0.16
          ],
          [
            0.46,
            -0.08
          ]
        ],
        G
      ]
    ],
    mermaid: [
      [
        "p",
        [
          [
            -0.06,
            0.02
          ],
          [
            0.14,
            0.3
          ],
          [
            0.04,
            0.42
          ],
          [
            0.3,
            0.62
          ],
          [
            -0.1,
            0.56
          ],
          [
            -0.42,
            0.6
          ],
          [
            -0.2,
            0.36
          ]
        ],
        "#2ac4a4"
      ],
      [
        "p",
        [
          [
            -0.3,
            -0.3
          ],
          [
            0.06,
            -0.56
          ],
          [
            0.3,
            -0.24
          ],
          [
            0.32,
            0.2
          ],
          [
            0.12,
            0.06
          ],
          [
            -0.2,
            0.1
          ]
        ],
        "#ff6a4a"
      ],
      [
        "e",
        0,
        -0.22,
        0.19,
        0.2,
        "#ffd8b0"
      ],
      [
        "d",
        -0.07,
        -0.2,
        0.035
      ],
      [
        "d",
        0.08,
        -0.2,
        0.035
      ],
      [
        "k",
        [
          -0.05,
          -0.11,
          0,
          -0.07,
          0.06,
          -0.11
        ],
        0.035
      ]
    ]
  };
  var drawFind = (c, id) => parts(c, FINDS[id] || FINDS.starfish);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/render/view.js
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
        c.strokeStyle = INK2;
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/render/loot.js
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
          paint(c, null, INK2, 0.17);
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
    paint(c, "#ff4f86", INK2, 0.06);
    rr(c, -0.42, -0.3, 0.84, 0.2, 0.06);
    paint(c, "#ff7aa8", INK2, 0.06);
    rr(c, -0.08, -0.3, 0.16, 0.68, 0.02);
    paint(c, "#ffe14a", INK2, 0.045);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.15, -0.4 + Math.sin(t2 * 6) * 0.015, 0.15, 0.09, s2 * 0.5);
      paint(c, "#ffe14a", INK2, 0.05);
    }
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/ui/pads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/render/ground.js
  var rnd = (i, k = 1) => {
    const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  function fit2(z, zoom, [x0, y0, x1, y1], turn = true, p = pads(z)) {
    const W2 = z.w - p.l - p.r, H = z.h - p.t - p.b, bw = x1 - x0, bh = y1 - y0, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    z.turned = turn && Math.min(W2 / bh, H / bw) > Math.min(W2 / bw, H / bh);
    z.s = (z.turned ? Math.min(W2 / bh, H / bw) : Math.min(W2 / bw, H / bh)) * zoom;
    if (z.turned) {
      z.cx = p.l + W2 / 2 - my * z.s;
      z.cy = p.t + H / 2 + mx * z.s;
    } else {
      z.cx = p.l + W2 / 2 - mx * z.s;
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/render/renderer.js
  var HOME = {
    x: 9.12,
    y: 0.47
  };
  function createRenderer(canvas) {
    const v = createView(canvas, (z, zoom) => fit2(z, zoom, [
      -2,
      -11.8,
      9.95,
      1.35
    ], false), () => ground?.clear()), { c, size } = v, ground = createGround(v, canvas), loot = createLoot(v, drawCoin), up = (x, y, fn, k = 1) => v.at(x, -y, fn, k);
    let ouch = 0, cheer = 0, trail = [], swell = 0;
    const left = () => (0 - size.cx) / size.s, right = () => (size.w - size.cx) / size.s;
    function paintGround(q, w, h, id, bare) {
      const P = WORLD[id], gy = size.cy, s2 = size.s, g = q.createLinearGradient(0, 0, 0, gy);
      g.addColorStop(0, P.sky[0]);
      g.addColorStop(1, P.sky[1]);
      q.fillStyle = g;
      q.fillRect(0, 0, w, h);
      q.fillStyle = P.orb;
      q.beginPath();
      q.arc(w * 0.8, gy - s2 * 8.6, s2 * 0.95, 0, T);
      q.fill();
      q.globalAlpha = 0.25;
      q.beginPath();
      q.arc(w * 0.8, gy - s2 * 8.6, s2 * 1.5, 0, T);
      q.fill();
      q.globalAlpha = 1;
      if (id === "moonbay") for (let i = 0; i < 40; i++) {
        star(q, rnd(i, 1) * w, rnd(i, 2) * gy * 0.7, 1.5 + rnd(i, 3) * 2.5, 4, 0.4);
        q.fillStyle = "#fff3c0";
        q.fill();
      }
      for (let i = 0; i < 9; i++) {
        const x = rnd(i, 4) * w, y = gy - s2 * (4.4 + rnd(i, 5) * 9), z = s2 * (0.5 + rnd(i, 6) * 0.5);
        q.fillStyle = id === "storm" ? "rgba(50,60,90,0.35)" : "rgba(255,255,255,0.5)";
        for (const [a, b, r] of [
          [
            -0.9,
            0.1,
            0.5
          ],
          [
            0,
            0,
            0.75
          ],
          [
            0.9,
            0.12,
            0.55
          ]
        ]) {
          ell(q, x + a * z, y + b * z, r * z, r * z * 0.7);
          q.fill();
        }
      }
      q.fillStyle = P.sea[1];
      q.globalAlpha = 0.55;
      q.fillRect(0, gy - s2 * 2.1, w, s2 * 2.3);
      q.globalAlpha = 1;
      for (const [x, z] of [
        [
          0.2,
          1
        ],
        [
          0.66,
          1.5
        ]
      ]) {
        q.fillStyle = P.far;
        q.beginPath();
        q.ellipse(w * x, gy - s2 * 2.1, s2 * 1.6 * z, s2 * 0.7 * z, 0, Math.PI, 0);
        q.fill();
        for (const a of [
          -0.3,
          0.35
        ]) {
          q.strokeStyle = P.far;
          q.lineWidth = s2 * 0.12;
          q.beginPath();
          q.moveTo(w * x + a * s2 * z, gy - s2 * 2.5);
          q.quadraticCurveTo(w * x + a * s2 * z * 1.3, gy - s2 * 3.2 * z ** 0.4, w * x + a * s2 * z * 1.9, gy - s2 * (2.9 + z));
          q.stroke();
          for (let k = 0; k < 5; k++) {
            q.save();
            q.translate(w * x + a * s2 * z * 1.9, gy - s2 * (2.9 + z));
            q.rotate(-0.4 + k * 0.95);
            ell(q, s2 * 0.34, 0, s2 * 0.4, s2 * 0.1);
            q.fill();
            q.restore();
          }
        }
      }
      const sg = q.createLinearGradient(0, gy - s2, 0, h);
      sg.addColorStop(0, P.sand[0]);
      sg.addColorStop(1, P.sand[1]);
      q.fillStyle = sg;
      q.beginPath();
      const x0 = size.cx - 1.5 * s2;
      q.moveTo(0, h);
      q.lineTo(0, gy + s2 * 1.2);
      q.lineTo(x0 - s2 * 1.2, gy + s2 * 0.8);
      q.quadraticCurveTo(x0, gy + s2 * 0.05, x0 + s2 * 1.4, gy);
      q.lineTo(w, gy - s2 * 0.05);
      q.lineTo(w, h);
      q.closePath();
      q.fill();
      q.strokeStyle = INK2;
      q.lineWidth = Math.max(1.5, s2 * 0.05);
      q.beginPath();
      q.moveTo(0, gy + s2 * 1.2);
      q.lineTo(x0 - s2 * 1.2, gy + s2 * 0.8);
      q.quadraticCurveTo(x0, gy + s2 * 0.05, x0 + s2 * 1.4, gy);
      q.lineTo(w, gy - s2 * 0.05);
      q.stroke();
      for (let i = 0; i < 70; i++) {
        const x = rnd(i, 7) * w, y = gy + s2 * 0.3 + rnd(i, 8) * (h - gy);
        ell(q, x, y, s2 * (0.04 + rnd(i, 9) * 0.05));
        q.fillStyle = i % 3 ? "rgba(120,70,30,0.22)" : "rgba(255,255,255,0.55)";
        q.fill();
      }
      const px = size.cx + 10.6 * s2;
      if (px < w - s2 && !bare) {
        q.strokeStyle = INK2;
        q.lineCap = "round";
        for (const [col, lw] of [
          [
            INK2,
            0.62
          ],
          [
            "#c98a52",
            0.5
          ]
        ]) {
          q.strokeStyle = col;
          q.lineWidth = s2 * lw;
          q.beginPath();
          q.moveTo(px + s2, gy);
          q.quadraticCurveTo(px + s2 * 0.6, gy - s2 * 3, px + s2 * 1.7, gy - s2 * 5.4);
          q.stroke();
        }
        for (let k = 0; k < 7; k++) {
          q.save();
          q.translate(px + s2 * 1.7, gy - s2 * 5.4);
          q.rotate(-Math.PI + k * 0.55 - 0.1);
          q.beginPath();
          q.moveTo(0, 0);
          q.quadraticCurveTo(s2 * 1.1, -s2 * 0.7, s2 * 2.1, s2 * 0.3);
          q.quadraticCurveTo(s2, s2 * 0.1, 0, 0);
          q.fillStyle = k % 2 ? "#3ab46a" : "#5ad07a";
          q.fill();
          q.strokeStyle = INK2;
          q.lineWidth = s2 * 0.05;
          q.stroke();
          q.restore();
        }
      }
    }
    function tower(x, n, isShell, P, o) {
      const w = 0.97;
      for (let y = 0; y < n; y++) {
        const s2 = isShell(y);
        c.fillStyle = s2 ? y % 2 ? "#ffb0c8" : "#ff9ab8" : o.wet > 0.05 ? y % 2 ? P.sand[1] : P.block[1] : P.block[(x + y) % 2];
        c.fillRect(-w / 2, -y - 1, w, 1.02);
        if (s2) {
          c.strokeStyle = "#e0588a";
          c.lineWidth = 0.05;
          for (const a of [
            -0.24,
            0.24
          ]) {
            c.beginPath();
            c.arc(a, -y - 0.02, 0.23, Math.PI, 0);
            c.stroke();
            c.beginPath();
            c.moveTo(a, -y - 0.02);
            c.lineTo(a, -y - 0.25);
            c.stroke();
          }
          c.beginPath();
          c.arc(0, -y - 0.52, 0.23, Math.PI, 0);
          c.stroke();
          c.fillStyle = "#fff6fa";
          ell(c, 0, -y - 0.6, 0.07);
          c.fill();
        } else {
          c.fillStyle = "rgba(140,80,30,0.25)";
          for (let k = 0; k < 3; k++) {
            ell(c, -0.32 + rnd(x * 7 + y, k) * 0.64, -y - 0.2 - rnd(x + y * 9, k + 4) * 0.6, 0.035);
            c.fill();
          }
        }
      }
      c.fillStyle = "rgba(255,255,255,0.28)";
      c.fillRect(-w / 2 + 0.05, -n, 0.12, n);
      c.fillStyle = "rgba(60,30,40,0.13)";
      c.fillRect(w / 2 - 0.16, -n, 0.16, n);
      if (n > 3 && !isShell(Math.min(n - 1, 2 + x % 2))) {
        const wy = -2.2 - x % 2;
        c.beginPath();
        c.arc(0, wy, 0.15, Math.PI, 0);
        c.lineTo(0.15, wy + 0.3);
        c.lineTo(-0.15, wy + 0.3);
        c.closePath();
        paint(c, "#6a3a3a", INK2, 0.045);
      }
      if (n) {
        c.beginPath();
        c.moveTo(-w / 2, 0);
        c.lineTo(-w / 2, -n - 0.2);
        for (const [a, b] of [
          [
            -0.27,
            -0.2
          ],
          [
            -0.27,
            0
          ],
          [
            -0.11,
            0
          ],
          [
            -0.11,
            -0.2
          ],
          [
            0.11,
            -0.2
          ],
          [
            0.11,
            0
          ],
          [
            0.27,
            0
          ],
          [
            0.27,
            -0.2
          ],
          [
            w / 2,
            -0.2
          ]
        ]) c.lineTo(a, -n + b);
        c.lineTo(w / 2, 0);
        const top = isShell(n - 1) ? "#ff9ab8" : P.block[0];
        c.save();
        c.clip();
        c.fillStyle = top;
        c.fillRect(-0.5, -n - 0.21, 1, 0.23);
        c.restore();
        paint(c, null, INK2, 0.055);
      }
      if (o.lit > 0) {
        c.globalAlpha = o.lit;
        c.fillStyle = "#fff";
        c.fillRect(-w / 2, -n, w, n);
        c.globalAlpha = 1;
      }
    }
    const text = (str, x, y, z, col = "#fff") => {
      if (v.noText) return;
      c.font = `${z}px 'Lilita One', sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.lineJoin = "round";
      c.lineWidth = z * 0.24;
      c.strokeStyle = INK2;
      c.strokeText(str, x, y);
      c.fillStyle = col;
      c.fillText(str, x, y);
      c.textBaseline = "alphabetic";
    };
    function sea(run, P, t2) {
      const L = left() - 1, s2 = run?.surge, near = run?.phase === "fight" && !s2 ? clamp(1 - run.tideT / 3, 0, 1) : 0;
      swell += ((s2 ? 0 : near) - swell) * Math.min(1, v.dt * 5);
      const y = 0.5 - swell * 0.7, X = -0.55 - swell * 1;
      up(0, 0, () => {
        const g = grad(c, -4, 1.4, P.sea[0], P.sea[1]);
        c.beginPath();
        c.moveTo(L, 9);
        c.lineTo(L, -y);
        for (let i = 0; i <= 14; i++) {
          const x = L + (X - L) * i / 14;
          c.lineTo(x, -y + Math.sin(t2 * 2.4 + x * 1.7) * 0.1);
        }
        c.quadraticCurveTo(X + 0.5, -y + 0.4, X + 0.35, 0.62);
        c.lineTo(X - 0.4, 0.95);
        c.lineTo(L, 1.35);
        c.lineTo(L, 9);
        c.closePath();
        c.globalAlpha = 0.93;
        paint(c, g, INK2, 0.06);
        c.globalAlpha = 1;
        for (let i = 0; i < 5; i++) {
          const x = X - 0.2 - i * 0.75;
          if (x > L) {
            curve(c, [
              x - 0.3,
              -y + 0.35 + i % 2 * 0.3,
              x - 0.1,
              -y + 0.22 + i % 2 * 0.3,
              x + 0.14,
              -y + 0.35 + i % 2 * 0.3
            ]);
            paint(c, null, "rgba(255,255,255,0.6)", 0.06);
          }
        }
      });
      if (swell > 0.02 && run?.next) crest(-1.15 - (1 - swell) * 2.4, run.next.h * swell, P, t2, 0.95);
      if (s2) {
        const k = s2.stop ? Math.max(0, 1 - s2.t / 0.75) : 1, f = clamp(0.4 + 0.6 * Math.sqrt(Math.max(0, s2.e) / s2.e0), 0, 1);
        crest(s2.stop ? (s2.lost ? 9.4 : s2.x + 0.4) - (1 - k) * 5 : s2.x + 0.35, Math.max(0.4, s2.h * (s2.stop ? 0.5 + f * 0.4 : f)) * k + 0.1, P, t2, 0.84);
      }
    }
    function crest(x, h, P, t2, a) {
      if (h < 0.15) return;
      const L = left() - 1;
      up(0, 0, () => {
        c.beginPath();
        c.moveTo(L, 0.9);
        c.lineTo(L, -h * 0.5);
        for (let i = 0; i <= 10; i++) {
          const u = i / 10, q = L + (x - 1.1 - L) * u;
          c.lineTo(q, -h * (0.5 + 0.34 * u) + Math.sin(t2 * 4 + q * 1.5) * 0.1);
        }
        c.quadraticCurveTo(x - 0.5, -h * 1.12, x + 0.35, -h);
        c.quadraticCurveTo(x + 0.95, -h * 0.86, x + 0.75, -h * 0.6);
        c.quadraticCurveTo(x + 0.45, -h * 0.82, x + 0.12, -h * 0.62);
        c.quadraticCurveTo(x - 0.2, -h * 0.36, x + 0.3, 0.06);
        c.lineTo(Math.min(x, -1.2), 0.9);
        c.closePath();
        c.globalAlpha = a;
        paint(c, grad(c, -h, 0.5, P.sea[0], P.sea[1]), INK2, 0.07);
        c.globalAlpha = 1;
        for (const k of [
          0.3,
          0.55
        ]) {
          curve(c, [
            x - 1.6 - k,
            -h * (0.7 - k),
            x - 0.7,
            -h * (0.98 - k * 0.9),
            x - 0.1,
            -h * (0.88 - k * 0.9)
          ]);
          paint(c, null, "rgba(255,255,255,0.5)", 0.08);
        }
        for (let i = 0; i < 8; i++) {
          const u = i / 7;
          ell(c, x - 0.7 + u * 1.4, -h * (1.02 - (u - 0.45) ** 2 * 0.7) + Math.sin(t2 * 9 + i) * 0.05, 0.17 + i % 3 * 0.05);
          c.fillStyle = P.foam;
          c.fill();
        }
        for (let i = 0; i < 4; i++) {
          ell(c, x + 0.1 + i * 0.16, -0.08 - Math.abs(Math.sin(t2 * 10 + i)) * 0.25, 0.13);
          c.fillStyle = P.foam;
          c.fill();
        }
        const n = Math.min(6, 2 + Math.floor(h / 1.5));
        for (let i = 0; i < n; i++) {
          const q = x - 0.7 - i * 0.75;
          if (q < L) break;
          c.save();
          c.translate(q, -h * 0.42 + Math.sin(t2 * 5 + i * 1.7) * 0.22);
          c.rotate(Math.sin(t2 * 4 + i) * 0.4);
          c.scale(0.8, 0.8);
          drawFoe(c, i % 3 === 2 ? "jelly" : i % 3 ? "urchin" : "puffer", {
            t: t2 + i
          });
          c.restore();
        }
      });
    }
    function meter(run, t2) {
      if (!run.next || run.phase === "over") return;
      const u = run.surge ? run.surge.e0 / Math.max(0.1, run.surge.e0) : run.safeNow(), ok = u >= 1, k = clamp(u / 1.5, 0, 1), s2 = size.s;
      up(0, -0.72, () => {
        rr(c, -0.1, -0.33, 8.2, 0.66, 0.33);
        paint(c, "rgba(30,42,74,0.82)", INK2, 0.07);
        if (!run.surge) {
          c.save();
          rr(c, -0.1, -0.33, 8.2, 0.66, 0.33);
          c.clip();
          c.fillStyle = ok ? u > 1.12 ? "#4ad05a" : "#c4d83a" : u > 0.6 ? "#ff9a2e" : "#ff4a5a";
          c.fillRect(-0.1, -0.33, 8.2 * k, 0.66);
          c.fillStyle = "rgba(255,255,255,0.35)";
          c.fillRect(-0.1, -0.27, 8.2 * k, 0.12);
          c.fillStyle = "#fff";
          c.fillRect(-0.1 + 8.2 / 1.5 - 0.04, -0.33, 0.08, 0.66);
          c.restore();
        }
      });
      const p = v.toScreen(4, 0.73);
      text(run.surge ? t("meter.now") : t(ok ? "meter.ok" : "meter.weak"), p.x, p.y, Math.max(12, s2 * 0.52));
      const q = v.toScreen(-0.9, 0.72), r = Math.max(15, s2 * 0.62), left3 = Math.ceil(run.tideT);
      c.save();
      c.translate(q.x, q.y);
      if (!run.surge) {
        const b = run.tideT < 3 ? 1 + Math.abs(Math.sin(t2 * 7)) * 0.1 : 1;
        c.scale(b, b);
        ell(c, 0, 0, r);
        paint(c, "#1e2a4a", INK2, r * 0.12);
        c.beginPath();
        c.moveTo(0, 0);
        c.arc(0, 0, r * 0.92, -Math.PI / 2, -Math.PI / 2 + T * clamp(run.tideT / run.tideMax, 0, 1));
        c.closePath();
        c.fillStyle = run.tideT < 3 ? "#ff4a5a" : "#2ab4e0";
        c.fill();
        text(String(Math.max(0, left3)), 0, r * 0.05, r * 1.1);
      } else {
        ell(c, 0, 0, r);
        paint(c, "#ff4a5a", INK2, r * 0.12);
        c.scale(r * 1.4, r * 1.4);
        drawWave(c, "#fff");
      }
      c.restore();
      for (let i = 0; i < run.surges; i++) up(8.55 + i * 0.5, -0.72, () => {
        ell(c, 0, 0, 0.17);
        paint(c, i < run.surges - run.left ? "#4ad05a" : "rgba(30,42,74,0.75)", INK2, 0.05);
      });
    }
    function world(run, o) {
      const id = WORLDS[worldOf(run.level, WORLDS.length)], P = WORLD[id], t2 = o.time;
      v.shake(o.shake);
      ground.draw(id, (q, w, h2) => paintGround(q, w, h2, id));
      ouch = Math.max(0, ouch - v.dt * 1.4);
      cheer = Math.max(0, cheer - v.dt);
      if (run.boss) up(Math.max(-1.15, left() + 0.35), run.boss.y - 1.4 + Math.sin(t2 * 1.6) * 0.25, () => {
        c.scale(1.15, 1.15);
        drawOctopus(c, {
          t: t2,
          lit: run.boss.lit
        });
      });
      const h = run.next && !run.surge && run.phase === "fight" ? run.next.h : 0;
      if (h) up(0, 0, () => {
        c.fillStyle = P.sea[0];
        c.globalAlpha = 0.17;
        c.fillRect(-0.1, -h, 8.2, h);
        c.globalAlpha = 1;
      });
      if (o.aim) for (const x of run.cols) {
        const ok = o.aim === "shell" ? x.b.some((b) => !b) : o.aim === "flag" ? !x.flag && x.b.length : !x.guard;
        if (ok) up(x.i + 0.5, 0, () => {
          c.globalAlpha = 0.35 + Math.sin(t2 * 6) * 0.15;
          c.fillStyle = "#fff";
          c.fillRect(-0.48, -x.b.length - 1.4, 0.96, x.b.length + 1.4);
          c.globalAlpha = 1;
        });
      }
      const mood = run.phase === "over" || ouch > 0 ? "dizzy" : run.phase === "clear" || cheer > 0 ? "happy" : run.surge && !run.surge.stop && run.surge.x > 3 ? "scared" : "";
      up(HOME.x, HOME.y, () => {
        c.save();
        c.translate(0.42, 0.42);
        drawFlag(c, v.look, t2, 1.75);
        c.restore();
        c.translate(ouch > 0 ? Math.sin(ouch * 60) * 0.05 : 0, 0);
        c.scale(1.08, 1.08);
        drawCrab(c, {
          look: v.look,
          t: t2,
          mood,
          wave: mood === "happy" ? 1 : 0,
          walk: o.pour >= 0 ? 1 : 0
        });
      });
      for (const x of run.cols) up(x.i + 0.5, 0, () => {
        const n = x.b.length, k = 1 + x.pop * 0.05;
        c.scale(2 - k, k);
        if (o.pour === x.i) {
          c.globalAlpha = 0.25;
          c.fillStyle = "#fff";
          c.fillRect(-0.5, -11.5, 1, 11.5);
          c.globalAlpha = 1;
        }
        tower(x.i, n, (y) => x.b[y] === 1, P, x);
        if (x.flag) {
          c.save();
          c.translate(-0.12, -n);
          drawFlag(c, v.look, t2 + x.i, 1);
          c.restore();
        }
        if (x.guard) {
          c.save();
          c.translate(0, -n - 0.36);
          c.scale(-1.15, 1.15);
          drawGuard(c, t2 + x.i, clamp(1 - (x.guard.t - (x.guard.shot ?? -9)) / 0.25, 0, 1));
          c.restore();
        }
      });
      if (h) up(0, h, () => {
        c.setLineDash([
          0.28,
          0.2
        ]);
        c.lineDashOffset = -t2 * 0.8;
        c.beginPath();
        c.moveTo(-0.2, 0);
        c.lineTo(8.2, 0);
        paint(c, null, INK2, 0.16);
        c.beginPath();
        c.moveTo(-0.2, 0);
        c.lineTo(8.2, 0);
        paint(c, null, "#fff", 0.08);
        c.setLineDash([]);
        c.translate(-0.62, 0);
        c.scale(0.9, 0.9);
        drawWave(c, P.sea[0]);
      });
      for (const l of run.loot) up(l.x, l.y + Math.abs(Math.sin(t2 * 4 + l.x * 3)) * 0.08, () => {
        const a = l.t > 5.5 ? 0.5 + Math.sin(l.t * 18) * 0.4 : 1;
        c.globalAlpha = a;
        c.save();
        c.globalAlpha = a * 0.6;
        ell(c, 0, 0, 0.55);
        c.fillStyle = "#fff6b0";
        c.fill();
        c.restore();
        c.rotate(Math.sin(l.t * 5 + l.x) * 0.25);
        c.scale(0.95, 0.95);
        drawFoe(c, l.kind, {
          t: t2,
          mood: "dizzy"
        });
        c.globalAlpha = 1;
      });
      sea(run, P, t2);
      for (const s2 of run.pebbles) up(s2.x, s2.y, () => {
        ell(c, 0, 0, 0.13);
        paint(c, "#ff8ac0", INK2, 0.05);
      });
      for (const d of run.drops) {
        if (!d.back) up(d.col + 0.5, run.height(d.col), () => {
          ell(c, 0, 0, 0.5 * Math.min(1, d.t + 0.3), 0.14);
          paint(c, null, "#ff3a6a", 0.07);
        });
        up(d.x, d.y, () => {
          if (!d.back) {
            ell(c, 0, 0, 0.62 + Math.sin(t2 * 12) * 0.05);
            paint(c, null, "#fff", 0.05);
          }
          drawInk(c, t2, d.back);
        });
      }
      for (const f of run.foes) if (f.kind === "gull") up(f.x, f.y, () => {
        c.scale(f.face * 1.15, 1.15);
        drawFoe(c, "gull", {
          t: t2 + f.id,
          sit: f.sit
        });
      });
      if (o.pour >= 0 && !run.surge && run.phase !== "over") {
        const n = run.height(o.pour), y = Math.min(12.4, n + 3.1);
        up(o.pour + 0.5, 0, () => {
          c.fillStyle = P.block[1];
          c.globalAlpha = 0.9;
          c.fillRect(-0.1, -y + 0.2, 0.2, y - n - 0.2);
          c.globalAlpha = 1;
          for (let i = 0; i < 9; i++) {
            const u = (t2 * 2.6 + i / 9) % 1;
            ell(c, Math.sin(i * 5 + t2 * 9) * 0.17, -y + (y - n) * u, 0.075);
            c.fillStyle = P.block[i % 2];
            c.fill();
          }
          c.translate(-0.35, -y - 0.1);
          c.rotate(1.9);
          c.scale(0.95, 0.95);
          drawBucket(c);
        });
      }
      if (o.cursor?.on) up(o.cursor.x + 0.5, run.height(o.cursor.x) + 0.7 + Math.sin(t2 * 5) * 0.1, () => {
        poly(c, [
          [
            -0.3,
            -0.35
          ],
          [
            0.3,
            -0.35
          ],
          [
            0,
            0.1
          ]
        ]);
        paint(c, "#fff", INK2, 0.07);
      });
      trail = trail.filter((p) => (p.t += v.dt) < 0.45);
      const col = TRAILS[v.look.trail] || TRAILS.sand;
      trail.forEach((p, i) => v.at(p.x, p.y, () => {
        c.globalAlpha = 1 - p.t / 0.45;
        star(c, Math.sin(p.x * 40 + i) * 0.1, 0, 0.19 * (1 - p.t), 5, 0.55, i);
        c.fillStyle = col[i % col.length];
        c.fill();
        c.globalAlpha = 1;
      }));
      if (run.gift) loot.gift({
        ...run.gift,
        y: -run.gift.y
      }, RUN.build.gift.life, t2);
      drift(v, t2, P.air, id === "storm" ? 46 : 18, P.drift);
      meter(run, t2);
    }
    function title(time) {
      if (!size.w) return;
      const old = {
        cx: size.cx,
        cy: size.cy,
        s: size.s
      }, wide = size.w > size.h * 1.15;
      if (wide) {
        const s2 = Math.min(size.h / 9.4, size.w * 0.47 / 9.6);
        Object.assign(size, {
          s: s2,
          cx: size.w * 0.04 + s2 * 1.4,
          cy: size.h - s2 * 1
        });
      } else {
        const s2 = Math.min(size.w / 9.8, size.h * 0.4 / 7.4);
        Object.assign(size, {
          s: s2,
          cx: size.w / 2 - s2 * 4,
          cy: size.h * 0.655
        });
      }
      const P = WORLD.lagoon;
      v.begin(time);
      ground.draw("title", (q, w, h) => paintGround(q, w, h, "lagoon", true));
      const H = [
        2,
        3,
        2,
        4,
        4,
        3,
        5,
        3
      ];
      H.forEach((n, i) => up(i + 0.5, 0, () => {
        tower(i, n, (y) => i % 3 === 0 && y < 2 || i === 6 && y > 2, P, {
          lit: 0,
          wet: 0
        });
        if (i === 6 || i === 1) {
          c.translate(0, -n);
          drawFlag(c, v.look, time + i, 1.3);
        }
      }));
      up(4, 4.85, () => {
        c.scale(2.05, 2.05);
        drawCrab(c, {
          look: v.look,
          t: time,
          mood: "happy",
          wave: time % 4 < 2 ? 1 : 0
        });
      });
      up(-0.6, 5.6 + Math.sin(time) * 0.4, () => {
        c.scale(1.2, 1.2);
        drawFoe(c, "gull", {
          t: time
        });
      });
      swell = 0;
      sea(null, P, time);
      crest(-1 + Math.sin(time * 0.8) * 0.5, 2.3 + Math.sin(time * 0.8) * 0.4, P, time, 0.92);
      drift(v, time, "#ffffff", 14, "dot");
      v.end(0);
      Object.assign(size, old);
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
        ouch = cheer = swell = 0;
      },
      loot: loot.add,
      cheer() {
        cheer = 1;
      },
      swipe(x, y) {
        trail.push({
          x,
          y,
          t: 0
        });
      },
      icon: (kind) => v.icon((g) => DRAW[kind](g), kind === "boss" ? 3.1 : kind === "gull" ? 1.5 : kind === "urchin" ? 1.2 : 1.15, kind === "boss" ? 0.48 : kind === "bucket" ? 0.6 : 0.5),
      portrait(cv, look, time = 0, mood = "") {
        const big = cv.classList.contains("mirror");
        v.onCanvas(cv, (g) => {
          if (big) {
            const tr = TRAILS[look.trail] || TRAILS.sand;
            for (let i = 0; i < 10; i++) {
              const u = (time * 0.5 + i / 10) % 1, a = u * T;
              star(g, Math.cos(a) * 0.95, Math.sin(a) * 0.4 + 0.1, 0.075, 5, 0.55, i);
              g.globalAlpha = 0.9;
              g.fillStyle = tr[i % tr.length];
              g.fill();
            }
            g.globalAlpha = 1;
            g.save();
            g.translate(0.5, 0.42);
            drawFlag(g, look, time, 1.35);
            g.restore();
          }
          drawCrab(g, {
            look,
            t: time,
            mood: mood === "sad" ? "dizzy" : mood || "happy"
          });
        }, big ? 2.15 : 1.75, 0.6);
      },
      albumIcon: (cv, id, known) => v.album(cv, (g) => drawFind(g, id), known)
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/render/particles.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/audio/band.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/audio/song.js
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
    const TU = tunes.map(byStep), W2 = (s2) => worlds[s2.world % worlds.length];
    return createBand(a, {
      bpm: (s2) => s2.scene === "play" ? W2(s2).bpm + (s2.boss ? 12 : 0) + (s2.heat ? 14 : 0) : 92,
      filter: (s2) => s2.scene === "play" ? s2.heat ? 9e3 : 5200 : s2.scene === "over" ? 800 : 2800,
      play(st, t2, len, s2) {
        const o = a.nodes.musicFilter, bar2 = st >> 4, i = st & 15, w = W2(s2), play2 = s2.scene === "play", k = play2 ? w.key : 0, ch = chords[bar2].map((m) => m + k), n = TU[play2 ? w.tune : menu].get(st);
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/audio/music.js
  var createMusic = (a) => createSong(a, {
    tunes: [
      [
        [
          0,
          67,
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
          74,
          2
        ],
        [
          8,
          76,
          3
        ],
        [
          11,
          74,
          1
        ],
        [
          12,
          72,
          4
        ],
        [
          16,
          69,
          2
        ],
        [
          19,
          72,
          1
        ],
        [
          20,
          74,
          2
        ],
        [
          22,
          72,
          2
        ],
        [
          24,
          69,
          2
        ],
        [
          26,
          67,
          5
        ],
        [
          32,
          67,
          2
        ],
        [
          35,
          69,
          1
        ],
        [
          36,
          72,
          2
        ],
        [
          38,
          76,
          2
        ],
        [
          40,
          79,
          3
        ],
        [
          43,
          76,
          1
        ],
        [
          44,
          74,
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
          72,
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
          69,
          2
        ],
        [
          12,
          72,
          4
        ],
        [
          16,
          74,
          1
        ],
        [
          18,
          74,
          1
        ],
        [
          19,
          72,
          1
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
          74,
          6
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
          69,
          2
        ],
        [
          42,
          72,
          2
        ],
        [
          44,
          76,
          4
        ],
        [
          48,
          77,
          2
        ],
        [
          50,
          74,
          2
        ],
        [
          52,
          71,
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
      ]
    ],
    roots: [
      48,
      53,
      45,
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
        60,
        65,
        69,
        72
      ],
      [
        57,
        60,
        64,
        69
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
        bpm: 108
      },
      {
        key: -2,
        tune: 1,
        bpm: 104
      },
      {
        key: 5,
        tune: 0,
        bpm: 114
      },
      {
        key: -4,
        tune: 1,
        bpm: 122
      },
      {
        key: 3,
        tune: 0,
        bpm: 100
      }
    ],
    wave: "triangle",
    arp: "triangle",
    beat: [
      0,
      7,
      8
    ],
    clap: [
      4,
      12
    ],
    swing: [
      2,
      6,
      10,
      14
    ],
    menu: 0,
    soft: 0.6
  });

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/audio/sfx-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/audio/sfx-action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/audio/sfx-build.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/audio/sfx.js
  function createSfx(a) {
    const { go, T: T2, N, arp, base, kick: kick2 } = buildKit(a);
    return {
      ...base,
      pour: (h) => go("pour", 0.045, (o, t2) => {
        N(o, t2, {
          type: "bandpass",
          from: 1500 + h * 180,
          to: 1100 + h * 150,
          dur: 0.06,
          vol: 0.16
        });
        T2(o, t2, {
          type: "sine",
          from: 300 + h * 45,
          to: 330 + h * 48,
          dur: 0.05,
          vol: 0.09
        });
      }),
      slide: () => go("slide", 0.12, (o, t2) => N(o, t2, {
        type: "bandpass",
        from: 1300,
        to: 500,
        dur: 0.12,
        vol: 0.12
      })),
      soon: () => go("soon", 0.5, (o, t2) => {
        N(o, t2, {
          type: "lowpass",
          from: 200,
          to: 900,
          dur: 0.9,
          vol: 0.24
        });
        arp(o, t2, [
          62,
          62,
          65
        ], 0.16, "triangle", 0.2, 0.12);
      }),
      surge: () => go("surge", 0.4, (o, t2) => {
        N(o, t2, {
          type: "lowpass",
          from: 350,
          to: 2300,
          dur: 0.9,
          vol: 0.42
        });
        T2(o, t2, {
          type: "sine",
          from: 70,
          to: 120,
          dur: 0.8,
          vol: 0.22
        });
      }),
      crash: (full) => go("crash", 0.07, (o, t2) => {
        kick2(o, t2, full ? 0.9 : 0.5);
        N(o, t2, {
          type: "highpass",
          from: 900,
          to: 3e3,
          dur: 0.22,
          vol: 0.2
        });
        N(o, t2, {
          type: "lowpass",
          from: 1600,
          to: 300,
          dur: 0.2,
          vol: 0.25
        });
      }),
      held: (n) => go("held", 0.2, (o, t2) => arp(o, t2, [
        67,
        71,
        74,
        79,
        ...n >= 5 ? [
          83,
          86
        ] : []
      ], 0.07, "triangle", 0.3, 0.2)),
      grab: (n) => go("grab", 0.05, (o, t2) => T2(o, t2, {
        type: "triangle",
        from: 620,
        to: 900 + n * 60,
        dur: 0.08,
        vol: 0.2
      })),
      squawk: () => go("squawk", 0.3, (o, t2) => {
        T2(o, t2, {
          type: "sawtooth",
          from: 900,
          to: 1350,
          dur: 0.09,
          vol: 0.09
        });
        T2(o, t2 + 0.11, {
          type: "sawtooth",
          from: 1300,
          to: 760,
          dur: 0.16,
          vol: 0.09
        });
      }),
      peck: () => go("peck", 0.1, (o, t2) => {
        T2(o, t2, {
          type: "square",
          from: 520,
          to: 240,
          dur: 0.04,
          vol: 0.12
        });
        N(o, t2, {
          type: "bandpass",
          from: 1500,
          to: 800,
          dur: 0.05,
          vol: 0.14
        });
      }),
      ink: () => go("ink", 0.2, (o, t2) => T2(o, t2, {
        type: "sine",
        from: 180,
        to: 420,
        dur: 0.18,
        vol: 0.24
      })),
      bat: () => go("bat", 0.06, (o, t2) => {
        T2(o, t2, {
          type: "square",
          from: 420,
          to: 900,
          dur: 0.07,
          vol: 0.14
        });
        kick2(o, t2, 0.4);
      }),
      weak: () => go("weak", 0.1, (o, t2) => {
        kick2(o, t2, 0.7);
        arp(o, t2, [
          76,
          81
        ], 0.06, "triangle", 0.24, 0.12);
      }),
      splat: () => go("splat", 0.09, (o, t2) => {
        N(o, t2, {
          type: "lowpass",
          from: 1500,
          to: 200,
          dur: 0.22,
          vol: 0.34
        });
        T2(o, t2, {
          type: "sine",
          from: 260,
          to: 80,
          dur: 0.18,
          vol: 0.2
        });
      }),
      sling: () => go("sling", 0.08, (o, t2) => T2(o, t2, {
        type: "triangle",
        from: 500,
        to: 1100,
        dur: 0.06,
        vol: 0.14
      })),
      rush: () => go("rush", 0.2, (o, t2) => {
        arp(o, t2, [
          60,
          67,
          72,
          76
        ], 0.05, "sawtooth", 0.12, 0.1);
        N(o, t2, {
          type: "lowpass",
          from: 400,
          to: 1600,
          dur: 0.3,
          vol: 0.2
        });
      }),
      lost: () => go("lost", 0.12, (o, t2) => {
        T2(o, t2, {
          type: "sawtooth",
          from: 280,
          to: 100,
          dur: 0.22,
          vol: 0.13
        });
        N(o, t2, {
          type: "lowpass",
          from: 1300,
          to: 260,
          dur: 0.18,
          vol: 0.26
        });
      })
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/input/input.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/ui/icons-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/ui/icons-build.js
  var buildIcons = (K2) => {
    const s2 = `stroke="${K2}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
    return {
      purse: svg(`<path fill="#c98a52" ${s2} d="M8 7c-5 4-6.500 14 0 14.500h8c6.500-.5 5-10.500 0-14.500z"/><path fill="#e8b070" ${s2} d="M8.500 2.500l3.500 1.500 3.500-1.500L14.500 7h-5z"/><circle cx="12" cy="14.500" r="4" fill="#ffd23f" ${s2}/><path fill="none" ${s2} d="M12 12.700v3.600"/>`),
      spark: svg(`<path fill="#ff7a3a" ${s2} d="M12 1.500c1 4 6.500 6 6.500 12.500a6.500 6.500 0 0 1-13 0c0-3 1.500-4.500 2.500-6 .5 1.500 1 2.500 2 3 .5-3.500 0-6 2-9.500z"/><path fill="#ffe14a" d="M12 11c.8 2 3 3 3 5.500a3 3 0 0 1-6 0c0-2 2-3 3-5.500z"/>`),
      luck: svg(`<path fill="#ff4f86" ${s2} d="M4 11h16v10H4z"/><path fill="#ff7aa8" ${s2} d="M3 7h18v4.500H3z"/><path fill="#ffe14a" ${s2} d="M10.300 7h3.400v14h-3.400z"/><path fill="#ffe14a" ${s2} d="M12 7C9 7 6.500 5.500 7 3.700S11 3.500 12 7c1-3.500 4.500-5.100 5-3.300S15 7 12 7z"/>`)
    };
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/ui/icons.js
  var K = "#1e2a4a";
  var s = `stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  var HEART = svg(`<path fill="#ff4a5f" ${s} d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/><path fill="#ffc0cc" d="M5 8a2.500 2.500 0 0 1 3-2.500c-1.500.6-1.800 1.600-1.600 3z"/>`);
  var ICONS = {
    ...kitIcons(K),
    ...buildIcons(K),
    heart: HEART,
    money: svg(`<circle cx="12" cy="12" r="10" fill="#ffd8e8" ${s}/><path fill="#ffb0d0" d="M20 12a8 8 0 0 1-12 7c7 0 11-4 11-10z"/><ellipse cx="8.500" cy="8" rx="3" ry="2" fill="#fff" transform="rotate(-35 8.500 8)"/>`),
    rival: svg(`<path fill="#f4d090" ${s} d="M3 15a9 8 0 0 1 18 0c0 3-4 5-9 5s-9-2-9-5z"/><path fill="#6a8a4a" ${s} d="M4 12C5 6 9 4 12 4s7 2 8 8c-5-2-11-2-16 0z"/><circle cx="8.500" cy="14.500" r="1.400" fill="${K}"/><circle cx="15.500" cy="14.500" r="1.400" fill="${K}"/><path fill="none" ${s} d="M9.500 17.500q2.500 1.500 5 0"/>`),
    wave: svg('<path fill="currentColor" d="M1 20C3 9 7 4 13 4c5 0 8 3 7.500 7-2-2.500-5-2.500-6.500-.5-1.700 2.300 0 5 3 6.500l6 3z"/>'),
    scoop: svg(`<path fill="#ffd23f" ${s} d="M9.500 2h5v3h-1.500v6h-2V5H9.500z"/><path fill="#ff5a7a" ${s} d="M6 11h12v5c0 4-3 6-6 6.500C9 22 6 20 6 16z"/>`),
    glue: svg(`<path fill="#4ab4f4" ${s} d="M12 1.500c4 5.500 7 8.500 7 13a7 7 0 0 1-14 0c0-4.500 3-7.500 7-13z"/><path fill="#ffd98a" ${s} d="M8 13h8v5H8z"/><path fill="none" ${s} d="M12 13v5"/>`),
    moon: svg(`<path fill="#fff3a0" ${s} d="M15 2a10 10 0 1 0 7 14A9 9 0 0 1 15 2z"/><circle cx="8" cy="12" r="1.300" fill="#e8c85a"/><circle cx="11" cy="17" r="1.600" fill="#e8c85a"/>`),
    pearls: svg(`<path fill="#ff9ab8" ${s} d="M2 13c0 5 4 9 10 9s10-4 10-9z"/><circle cx="12" cy="11" r="5.500" fill="#fff" ${s}/><ellipse cx="10" cy="9" rx="1.800" ry="1.200" fill="#ffd0e4"/>`),
    claws: svg(`<path fill="#ff5a4a" ${s} d="M12 22C4 17 2 9 6 3c3 1 5 4 6 8 1-4 3-7 6-8 4 6 2 14-6 19z"/>`)
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/ui/meta-screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/ui/screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/ui/notices.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/ui/hud-base.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/build.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/ui/build-hud.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/ui/gauge.js
  var gauge = buildGauge((run) => [
    ...run.kinds().map((id) => ({
      id,
      price: run.price(id),
      on: run.sel === id,
      off: run.gold < run.price(id),
      n: id === "bucket" && run.buckets ? run.buckets + 1 : "",
      draw: DRAW[id],
      unit: id === "bucket" ? 1.35 : 1.15,
      cy: id === "bucket" ? 0.62 : 0.52
    })),
    {
      id: "call",
      text: t("btn.call"),
      on: run.phase === "fight" && !run.surge && run.safeNow() >= 1.12,
      off: run.phase !== "fight" || !!run.surge || run.tideT < 1,
      draw: DRAW.call,
      unit: 1.35,
      cy: 0.52
    }
  ]);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/ui/hud.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/core/sim.js
  function createRun(opts = {}) {
    const kit = createBuild(opts, RUN, {
      start,
      tick,
      revive,
      spot,
      bonus
    }), { run, rng, extra, emit, lv, add } = kit;
    let id = 1, slideT = 0, gullT = 9, inkT = 3, pourT = 0;
    Object.assign(run, {
      cols: Array.from({
        length: BEACH.w
      }, (_, i) => ({
        i,
        b: [],
        flag: 0,
        guard: null,
        lit: 0,
        pop: 0,
        wet: 0
      })),
      foes: [],
      loot: [],
      drops: [],
      pebbles: [],
      boss: null,
      sel: "shell",
      buckets: 0,
      bought: {
        shell: 0,
        flag: 0,
        guard: 0
      },
      next: null,
      surge: null,
      left: 0,
      tideT: 0,
      tideMax: 1,
      weak: 0,
      pouring: -1
    });
    run.kinds = () => KINDS.filter((k) => TOOLS[k].from <= run.level);
    run.price = (k) => Math.round(TOOLS[k].cost * TOOLS[k].up ** (k === "bucket" ? run.buckets : k === "shell" ? run.bought.shell * 0.75 : run.cols.filter((c) => c[k]).length + (k === "guard" ? 0 : run.bought[k] * 0.12)));
    run.rate = () => SAND.pour * UP.bucket ** run.buckets ** 0.8 * (1 + 0.18 * lv("scoop")) * kit.boost();
    run.hard = (shell) => (shell ? TOOLS.shell.hard : SAND.hard) * UP.glue ** run.buckets * (1 + 0.16 * lv("glue"));
    const slope = () => SAND.slope + (lv("glue") > 1 ? 1 : 0);
    run.height = (i) => run.cols[i]?.b.length ?? 0;
    run.hold = (c, h) => {
      let s2 = 0;
      for (let y = 0; y < Math.min(c.b.length, Math.ceil(h)); y++) s2 += run.hard(c.b[y]);
      return s2 * (c.b.length >= h ? 1 : TIDE.over);
    };
    run.force = () => run.next ? Math.max(0, run.next.e * (1 - run.weak)) : 0;
    run.holds = () => run.cols.reduce((s2, c) => s2 + run.hold(c, run.next?.h || 3), 0);
    run.safeNow = () => run.holds() / Math.max(0.1, run.force());
    function start(n) {
      const isBoss = n % WAVES.boss === 0, fresh = [
        "gull",
        "urchin",
        "jelly"
      ].find((k) => FOES[k].from === n), tool = KINDS.find((k) => TOOLS[k].from === n);
      run.left = run.surges = TIDE.surges(n);
      run.count = 0;
      run.weak = 0;
      run.foes = run.foes.filter((f) => f.kind === "gull");
      gullT = 2;
      inkT = 2.2;
      plan();
      emit("wave", {
        n,
        boss: isBoss
      });
      if (isBoss) {
        run.boss = {
          id: id++,
          kind: "boss",
          x: -1.3,
          y: 4,
          hp: run.left,
          max: run.left,
          t: 0,
          lit: 0
        };
        run.foes.push(run.boss);
        emit("bossin", {
          kind: "boss"
        });
      }
      if (fresh) emit("spawn", {
        kind: fresh
      });
      if (tool && n > 1) emit("spawn", {
        kind: tool
      });
    }
    function plan() {
      const n = run.level, h = Math.max(2, Math.round((TIDE.high(n) + rng.range(-TIDE.wild, TIDE.wild)) * 2) / 2), e = TIDE.force(n) * TIDE.grow ** run.count * rng.range(0.9, 1.1) * (n % WAVES.boss === 0 ? 0.92 : 1) * (run.tutorial && n === 1 ? 0.7 : 1);
      run.next = {
        h,
        e,
        n: Math.round(RIDERS(n) / run.surges * 1.4)
      };
      run.tideT = run.tideMax = TIDE.time(n) + 1.2 * lv("moon") + (run.count === 0 && n < 3 ? 3 : 0);
      run.weak = 0;
    }
    function spot() {
      const c = run.cols[Math.floor(extra.next() * BEACH.w)];
      return {
        x: c.i + 0.5,
        y: Math.min(BEACH.h - 1, c.b.length + 2.5 + extra.next() * 2)
      };
    }
    function bonus() {
      for (const c of run.cols) for (let k = 0; k < 2; k++) if (c.b.length < BEACH.h) {
        c.b.push(0);
        c.pop = 1;
      }
      emit("allup", {});
      return "sand";
    }
    run.pour = (col, dt = STEP) => {
      const c = run.cols[col];
      run.pouring = -1;
      if (!c || !kit.can() || run.surge || c.b.length >= BEACH.h) return false;
      run.pouring = col;
      pourT += dt * run.rate();
      let done = false;
      while (pourT >= 1) {
        pourT--;
        if (c.b.length >= BEACH.h) break;
        c.b.push(0);
        c.pop = 1;
        done = true;
        run.stats.blocks++;
        run.stats.built++;
        run.worth += 0.35;
        kit.heat(45e-4);
        add(PTS.block * kit.times());
        emit("pour", {
          x: col + 0.5,
          y: c.b.length
        });
      }
      return done;
    };
    run.put = (col, kind = run.sel) => {
      if (!kit.can() || !run.kinds().includes(kind)) return false;
      const c = run.cols[col], cost = run.price(kind);
      if (kind === "bucket") {
        if (!kit.pay(cost)) return false;
        run.buckets++;
        kit.invest(cost);
        kit.heat(0.12);
        emit("bucket", {
          n: run.buckets,
          combo: kit.bump(2)
        });
        return true;
      }
      if (!c || run.surge) return false;
      const soft = c.b.filter((b) => !b).length;
      if (kind === "shell" ? !soft : kind === "flag" ? c.flag || !c.b.length : c.guard) return false;
      if (!kit.pay(cost)) return false;
      run.bought[kind]++;
      if (kind === "shell") {
        let k = 4;
        for (let y = 0; y < c.b.length && k; y++) if (!c.b[y]) {
          c.b[y] = 1;
          k--;
        }
      } else if (kind === "flag") c.flag = 1;
      else c.guard = {
        cd: 0.5,
        t: 0
      };
      c.pop = 1;
      kit.invest(cost);
      kit.heat(0.07);
      emit("put", {
        x: col + 0.5,
        y: c.b.length,
        kind,
        combo: kit.bump()
      });
      return true;
    };
    run.flagPay = (c) => c.flag ? TOOLS.flag.pay * (1 + c.b.length * 0.35) * WAVES.gold(run.level) : 0;
    run.call = () => {
      if (run.phase !== "fight" || run.surge || run.tideT < 1) return false;
      const n = run.tideT * TIDE.call * WAVES.gold(run.level), pts = add(PTS.call * run.tideT * kit.times());
      run.tideT = 0;
      kit.earn(n, 4, 9, true);
      kit.heat(0.06);
      emit("callsea", {
        n: Math.round(n),
        pts
      });
      return true;
    };
    run.touch = (x, y) => {
      if (!kit.can()) return "";
      let what = "";
      const g = run.foes.find((f) => f.kind === "gull" && Math.hypot(f.x - x, f.y - y) < GULL.reach);
      if (g) {
        shoo(g);
        what = "gull";
      }
      const d = run.drops.find((q) => !q.back && Math.hypot(q.x - x, q.y - y) < INK.reach);
      if (d) {
        bat(d);
        what = "ink";
      }
      let n = 0;
      for (const l of run.loot) if (!l.gone && Math.hypot(l.x - x, l.y - y) < LOOT.reach) {
        l.gone = true;
        n++;
        kit.heat(0.012);
        add(5 * kit.times());
        kit.earn(l.n, l.x, l.y, l.big);
      }
      if (n) {
        run.loot = run.loot.filter((l) => !l.gone);
        emit("grab", {
          x,
          y,
          n,
          combo: kit.bump(n)
        });
        what = what || "loot";
      }
      return what;
    };
    function shoo(g) {
      run.foes = run.foes.filter((f) => f !== g);
      run.stats.gulls++;
      run.stats.kos++;
      kit.heat(0.05);
      kit.earn(FOES.gull.gold * WAVES.gold(run.level), g.x, g.y);
      emit("ko", {
        kind: "gull",
        x: g.x,
        y: g.y,
        combo: kit.bump(),
        pts: add(PTS.gull * kit.times())
      });
      if (extra.next() < 0.03) kit.find(g.x, g.y);
    }
    function bat(d) {
      d.back = true;
      d.t = 0;
      d.x0 = d.x;
      d.y0 = d.y;
      kit.heat(0.05);
      emit("bat", {
        x: d.x,
        y: d.y,
        combo: kit.bump()
      });
    }
    const cut = (c, n) => {
      let gone = 0;
      while (n-- > 0 && c.b.length) {
        c.b.pop();
        gone++;
      }
      if (gone) {
        c.lit = 0.4;
        if (c.flag && !c.b.length) {
          c.flag = 0;
          emit("lost", {
            x: c.i + 0.5,
            y: 0,
            kind: "flag"
          });
        }
        if (c.guard && !c.b.length && gone > 2) {
          c.guard = null;
          emit("lost", {
            x: c.i + 0.5,
            y: 0,
            kind: "guard"
          });
        }
      }
      return gone;
    };
    function tick(dt, phase) {
      if (phase === "over") return;
      const k = kit.boost();
      for (const c of run.cols) {
        c.pop = Math.max(0, c.pop - dt * 4);
        c.lit = Math.max(0, c.lit - dt);
        c.wet = Math.max(0, c.wet - dt * 0.4);
        const p = run.flagPay(c) * dt * k * (1 + 0.2 * lv("purse"));
        run.gold += p;
        run.stats.gold += p;
        if (c.guard) {
          c.guard.t += dt;
          if ((c.guard.cd -= dt * k * (1 + 0.35 * lv("claws"))) <= 0) {
            const x = c.i + 0.5, y = c.b.length + 0.6, R = TOOLS.guard.range, f = run.foes.find((q) => q.kind === "gull" && !q.aimed && Math.hypot(q.x - x, q.y - y) < R) || run.drops.find((q) => !q.back && !q.aimed && q.t > 0.35 && Math.hypot(q.x - x, q.y - y) < R);
            if (f) {
              f.aimed = true;
              c.guard.cd = TOOLS.guard.every;
              c.guard.shot = c.guard.t;
              run.pebbles.push({
                x0: x,
                y0: y,
                x,
                y,
                f,
                t: 0
              });
              emit("shot", {
                x,
                y
              });
            } else c.guard.cd = 0.1;
          }
        }
      }
      for (const s2 of run.pebbles) {
        s2.t += dt / 0.22;
        const u = Math.min(1, s2.t);
        s2.x = s2.x0 + (s2.f.x - s2.x0) * u;
        s2.y = s2.y0 + (s2.f.y - s2.y0) * u;
        if (u >= 1) {
          if (s2.f.kind === "gull") {
            if (run.foes.includes(s2.f)) shoo(s2.f);
          } else if (run.drops.includes(s2.f) && !s2.f.back) bat(s2.f);
        }
      }
      run.pebbles = run.pebbles.filter((s2) => s2.t < 1);
      if (!run.surge && (slideT -= dt) <= 0) {
        slideT = SAND.slide;
        const S2 = slope();
        for (let i = 0; i < BEACH.w; i++) {
          const c = run.cols[i], n = c.b.length;
          if (!n || c.b[n - 1]) continue;
          for (const j of rng.next() < 0.5 ? [
            i - 1,
            i + 1
          ] : [
            i + 1,
            i - 1
          ]) {
            const o = run.cols[j];
            if (o && n - o.b.length > S2) {
              c.b.pop();
              o.b.push(0);
              o.pop = 0.5;
              emit("slide", {
                x: (i + j) / 2 + 0.5,
                y: n - 1,
                to: j
              });
              break;
            }
          }
        }
      }
      for (const l of run.loot) {
        l.t += dt;
        const g = run.height(Math.max(0, Math.min(7, Math.floor(l.x))));
        l.y += (g + 0.35 - l.y) * Math.min(1, dt * 6);
        if (l.t > LOOT.life) {
          l.gone = true;
          const v = l.n * LOOT.auto;
          run.gold += v;
          run.stats.gold += v;
        }
      }
      run.loot = run.loot.filter((l) => !l.gone);
      drops(dt);
      gulls(dt, phase);
      if (phase !== "fight") return;
      if (run.surge) {
        surge(dt);
        return;
      }
      const was = run.tideT;
      run.tideT -= dt;
      if (was > 3 && run.tideT <= 3) emit("soon", {});
      if (run.tideT <= 0) {
        run.surge = {
          x: -1.2,
          h: run.next.h,
          e: run.force(),
          e0: Math.max(0.1, run.force()),
          n: run.next.n,
          i: -1,
          t: 0
        };
        run.pouring = -1;
        emit("surge", {
          h: run.next.h
        });
      }
    }
    function gulls(dt, phase) {
      if (phase === "fight" && !run.surge && run.level >= FOES.gull.from && (gullT -= dt) <= 0) {
        gullT = GULL.every(run.level) * rng.range(0.7, 1.3);
        if (run.foes.filter((f) => f.kind === "gull").length < 4) {
          const L = run.cols.filter((c) => c.b.length > 1);
          if (L.length) {
            const c = L[Math.floor(rng.next() * L.length)];
            run.foes.push({
              id: id++,
              kind: "gull",
              x: rng.next() < 0.5 ? -1 : 9,
              y: 11.5,
              col: c.i,
              t: 0,
              peckT: GULL.peck,
              face: 1,
              lit: 0
            });
            emit("gullin", {
              x: c.i + 0.5
            });
          }
        }
      }
      for (const f of run.foes) {
        f.t += dt;
        if (f.kind !== "gull") continue;
        const c = run.cols[f.col], tx = f.col + 0.5, ty = c.b.length + 0.55;
        f.face = tx > f.x + 0.1 ? 1 : tx < f.x - 0.1 ? -1 : f.face;
        const d = Math.hypot(tx - f.x, ty - f.y);
        if (d > 0.15) {
          const v = Math.min(1, 4.2 * dt / d);
          f.x += (tx - f.x) * v;
          f.y += (ty - f.y) * v;
          f.sit = d < 0.6;
        } else {
          f.sit = true;
          if ((f.peckT -= dt) <= 0) {
            f.peckT = GULL.peck;
            if (cut(c, 1)) emit("peck", {
              x: f.x,
              y: f.y
            });
            else f.col = (f.col + 1) % 8;
          }
        }
      }
    }
    function drops(dt) {
      if (run.boss && run.phase === "fight" && !run.surge && (inkT -= dt) <= 0) {
        inkT = INK.every * rng.range(0.75, 1.25) / (1 + run.level * 0.015);
        const c = Math.floor(rng.next() * BEACH.w);
        run.drops.push({
          x0: run.boss.x,
          y0: 5,
          x: run.boss.x,
          y: 5,
          col: c,
          t: 0
        });
        emit("ink", {
          x: run.boss.x,
          y: 5
        });
      }
      for (const d of run.drops) {
        d.t += dt / (d.back ? 0.5 : INK.fly);
        const u = Math.min(1, d.t);
        if (d.back) {
          const bx = run.boss?.x ?? -2;
          d.x = d.x0 + (bx - d.x0) * u;
          d.y = d.y0 + (4 - d.y0) * u;
          if (u >= 1) {
            d.gone = true;
            if (run.boss) {
              run.weak = Math.min(0.6, run.weak + INK.weak * (1 + 0.3 * lv("claws")));
              run.boss.lit = 0.3;
              emit("weak", {
                x: run.boss.x,
                y: 4
              });
              kit.earn(4 * WAVES.gold(run.level), 0.4, 5);
            }
          }
          continue;
        }
        const y1 = run.height(d.col) + 0.3;
        d.x = d.x0 + (d.col + 0.5 - d.x0) * u;
        d.y = d.y0 + (y1 - d.y0) * u + Math.sin(u * Math.PI) * 5;
        if (u >= 1) {
          d.gone = true;
          const c = run.cols[d.col];
          cut(c, INK.wipe);
          emit("splat", {
            x: d.x,
            y: y1
          });
        }
      }
      run.drops = run.drops.filter((d) => !d.gone);
      if (run.boss) run.boss.lit = Math.max(0, run.boss.lit - dt);
    }
    function surge(dt) {
      const s2 = run.surge;
      s2.t += dt;
      s2.x += dt * 10 / TIDE.run * (s2.stop ? 0 : 1);
      const i = Math.floor(s2.x);
      if (!s2.stop && i > s2.i && i < BEACH.w) {
        s2.i = i;
        const c = run.cols[i];
        if (i >= 0) {
          const h = c.b.length, S2 = run.hold(c, s2.h), full = h >= s2.h;
          c.wet = 1;
          if (h) {
            const take = Math.min(s2.e, S2), use = take / Math.max(0.01, S2), n = Math.round(Math.min(h, s2.h) * use * TIDE.wear * (full ? 1 : 1.25));
            s2.e -= take;
            const gone = cut(c, n), r = Math.round(s2.n * take / s2.e0);
            for (let q = 0; q < r && s2.dropped !== s2.n; q++) {
              s2.dropped = (s2.dropped || 0) + 1;
              strand(i, c.b.length);
            }
            emit("crash", {
              x: i + 0.2,
              y: Math.min(h, s2.h),
              n: gone,
              full
            });
          }
          if (s2.e <= 0.01) {
            s2.stop = true;
            s2.t = 0;
            held(s2, i);
          }
        }
      } else if (!s2.stop && s2.x >= BEACH.home) {
        s2.stop = true;
        s2.t = 0;
        s2.lost = true;
        if (run.boss) run.boss.lit = 0;
        kit.hurt({
          x: BEACH.home,
          y: 0.6,
          kind: run.boss ? "boss" : "sea"
        });
        if (run.phase !== "fight") return;
      }
      if (s2.stop && s2.t > 0.9) {
        run.surge = null;
        run.count++;
        run.left--;
        if (run.boss) {
          run.boss.hp = run.left;
          run.boss.lit = 0.4;
        }
        if (run.left > 0) {
          plan();
          emit("again", {
            left: run.left
          });
          return;
        }
        if (run.boss) bossDown();
        run.next = null;
        kit.waveDone();
      }
    }
    function strand(i, y) {
      const n = run.level, pool = [
        "puffer",
        "urchin",
        "jelly"
      ].filter((k) => FOES[k].from <= n), kind = pool[Math.floor(rng.next() ** 1.5 * pool.length)], x = Math.max(0.3, Math.min(7.7, i + 0.5 + rng.range(-0.9, 0.5)));
      run.stats.kos++;
      kit.heat(0.012);
      const g = FOES[kind].gold * WAVES.gold(n) * (1 + 0.25 * lv("pearls"));
      run.loot.push({
        x,
        y: y + 1 + rng.next(),
        n: g,
        t: 0,
        kind,
        big: g > 5 * WAVES.gold(n)
      });
      emit("ko", {
        kind,
        x,
        y: y + 0.5,
        combo: kit.bump(),
        pts: add(PTS.ko * kit.times())
      });
      if (extra.next() < 0.01) kit.find(x, y + 1);
    }
    function held(s2, i) {
      const spare = run.cols.slice(i + 1).filter((c) => c.b.length > 1).length * 0.45, v = (3 + 2 * run.level) * WAVES.gold(run.level) ** 0.8 * (1 + spare);
      kit.earn(v, i + 0.5, run.height(i) + 1, true);
      kit.heat(0.12);
      emit("held", {
        x: i + 0.5,
        y: run.height(i),
        left: BEACH.w - 1 - i,
        combo: kit.bump(2),
        pts: add(PTS.hold * (1 + spare) * kit.times())
      });
    }
    function bossDown() {
      const b = run.boss;
      run.boss = null;
      run.foes = run.foes.filter((f) => f !== b);
      run.drops = [];
      run.stats.bosses++;
      run.stats.kos++;
      kit.earn(FOES.boss.gold * WAVES.gold(run.level), 0.5, 5, true);
      kit.heat(0.5);
      emit("ko", {
        kind: "boss",
        boss: true,
        x: 0.2,
        y: 4,
        combo: kit.bump(),
        pts: add(PTS.boss * kit.times())
      });
      kit.find(1.5, 6);
      if (kit.heal()) emit("heal", {
        x: 8,
        y: 2
      });
    }
    function revive() {
      run.surge = null;
      run.drops = [];
      for (const c of run.cols) while (c.b.length < 4) c.b.push(0);
      run.gold += run.price("shell") * 4;
      if (run.left > 0) plan();
      else {
        run.left = 1;
        plan();
      }
      run.tideT = run.tideMax = 12;
    }
    kit.begin();
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/core/bot.js
  var KIND = {
    good: {
      think: 0.25,
      miss: 0.05,
      hand: 1
    },
    casual: {
      think: 1,
      miss: 0.5,
      hand: 0.5
    },
    novice: {
      think: 1.4,
      miss: 0.7,
      hand: 0.36
    },
    wild: {
      think: 0.45,
      hand: 0.45
    },
    idle: {}
  };
  var BOTS = Object.keys(KIND);
  var WANT = [
    "heart",
    "glue",
    "scoop",
    "moon",
    "pearls",
    "purse",
    "spark",
    "claws",
    "luck"
  ];
  function createBot(kind = "good", seed = 1) {
    const K2 = KIND[kind] || KIND.good, rng = createRng(hashSeed(seed, kind));
    let wait = 0.4, col = 3, hand = true;
    return {
      kind,
      act(run, dt) {
        if (run.phase === "choose") {
          pickCard(run, WANT, kind === "good" || kind === "casual", rng);
          return;
        }
        if (kind === "idle") return;
        if (hand) run.pour(col, dt || STEP);
        if ((wait -= dt) > 0) return;
        wait = K2.think * rng.range(0.7, 1.3);
        hand = rng.next() < K2.hand;
        const ks = run.kinds();
        if (kind === "wild") {
          col = rng.int(-3, 11);
          if (rng.next() < 0.3) run.touch(rng.range(0, 8), rng.range(0, 11));
          if (rng.next() < 0.3) run.put(rng.int(-1, 9), ks[rng.int(0, ks.length - 1)]);
          return;
        }
        if (run.gift && run.gift.t > 0.6 && rng.next() > K2.miss) {
          run.openGift();
          return;
        }
        const g = run.drops.find((d) => !d.back && d.t > 0.3) || run.foes.find((f) => f.kind === "gull" && f.sit) || run.loot[0];
        if (g && rng.next() > K2.miss) run.touch(g.x, g.y);
        const h = Math.min(12, Math.ceil(run.next?.h || 4) + 1);
        if (kind === "novice") {
          if (rng.next() < 0.4) col = rng.int(0, 7);
        } else {
          let best = -1, b = 1e9;
          for (const c of run.cols) {
            const v = c.b.length >= h ? 50 + c.b.length : c.b.length - (kind === "good" ? c.i * 0.05 : 0);
            if (v < b) {
              b = v;
              best = c.i;
            }
          }
          col = best;
        }
        const flags = run.cols.filter((c) => c.flag).length;
        let want = flags < 2 ? "flag" : run.price("bucket") < Math.max(run.gold * 0.6, run.price("shell") * 3.2) ? "bucket" : flags < 6 && run.price("flag") < run.price("shell") * 1.7 ? "flag" : ks.includes("guard") && !run.cols.some((c) => c.guard) ? "guard" : "shell";
        if (rng.next() < K2.miss * 0.7) want = ks[rng.int(0, ks.length - 1)];
        if (run.gold >= run.price(want)) {
          const L = run.cols.filter((c) => want === "flag" ? !c.flag && c.b.length : want === "guard" ? !c.guard : c.b.some((b) => !b) && c.b.length > 2).sort((a, b) => want === "shell" ? b.b.filter((x) => !x).length - a.b.filter((x) => !x).length : b.i - a.i);
          if (want === "bucket") run.put(0, want);
          else if (L.length) run.put((rng.next() < K2.miss ? L[rng.int(0, L.length - 1)] : L[0]).i, want);
        }
        if (run.phase === "fight" && !run.surge && run.tideT > 1.2 && run.safeNow() > (kind === "good" ? 1.9 : 2.4) && rng.next() > K2.miss) run.call();
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/meta/rivals.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/meta/ads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/flow.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/game.js
  function createGame(env) {
    const { store, sfx, renderer, particles: P, hud } = env, ME = {
      x: HOME.x,
      y: -HOME.y
    }, MID = {
      x: 4,
      y: -7
    }, SAND2 = [
      "#ffd98a",
      "#f4c064",
      "#fff3d0"
    ];
    return createFlow(env, (fx) => {
      let told = {}, hold = null, cursor = {
        on: false,
        x: 4
      }, keyed = false;
      const common = createCommon(env, fx, {
        first: "puffer",
        me: () => ME,
        colors: [
          "#7ae8ff",
          "#ffffff",
          "#ffd84a"
        ]
      }), build = createBuildEvents(env, fx, {
        mid: () => MID
      }), mode = () => store.data.settings.controls;
      const say = (id, text, time = 5) => {
        if (!told[id]) {
          told[id] = 1;
          hud.hint(t(text), time);
        }
      }, colAt = (x) => x > -0.6 && x < BEACH.w + 0.6 ? Math.max(0, Math.min(BEACH.w - 1, Math.floor(x))) : -1;
      function handle(events, run) {
        for (const raw of events) {
          const e = typeof raw.y === "number" ? {
            ...raw,
            y: -raw.y
          } : raw;
          if (e.type === "shot") {
            sfx.sling();
            continue;
          }
          if (build(e, run) || common(e, run)) continue;
          switch (e.type) {
            case "pour":
              sfx.pour(-e.y);
              P.crumbs(e.x, e.y, SAND2, 2, 2.5);
              break;
            case "bucket":
              sfx.up(Math.min(12, e.n * 2));
              fx.vibrate(18);
              P.text(MID.x, MID.y + e.n % 3 * 0.95, t("pop.bucket", {
                n: e.n + 1
              }), "#ffe14a", 0.85, 1.2);
              P.confetti(MID.x, MID.y, 14);
              say("bucket", "hint.bucket");
              break;
            case "put":
              sfx.build();
              fx.vibrate(14);
              P.ring(e.x, e.y, "#fff", 1.1, 0.3);
              P.crumbs(e.x, e.y, [
                "#ffb0c8",
                "#ffe14a",
                "#fff"
              ], 12, 6);
              break;
            case "slide":
              sfx.slide();
              P.crumbs(e.x, e.y, SAND2, 3, 2);
              say("slide", "hint.slide");
              break;
            case "soon":
              sfx.soon();
              fx.shake(0.12);
              break;
            case "surge":
              sfx.surge();
              fx.shake(0.5);
              fx.vibrate(60);
              hold = keyed ? hold : null;
              break;
            case "crash":
              sfx.crash(e.full);
              fx.shake(0.18 + Math.min(0.35, e.n * 0.05));
              P.crumbs(e.x, e.y, [
                "#ffffff",
                "#c8f4ff",
                "#7ae0f4"
              ], 12, 8);
              if (e.n) P.crumbs(e.x + 0.3, e.y, SAND2, 4 + e.n * 3, 6);
              break;
            case "held":
              sfx.held(e.left);
              renderer.cheer();
              P.text(e.x, e.y - 1.5, t(e.left >= 5 ? "pop.wall" : "pop.held"), "#8aff9a", 0.9, 1.3);
              P.confetti(e.x, e.y, 14 + e.left * 5);
              P.ring(e.x, e.y, "#fff", 1.8, 0.4);
              fx.slow(0.25, 0.35);
              fx.vibrate(40);
              break;
            case "again":
              hud.banner(t("ban.again"), "red", t("ban.again.t", {
                n: e.left
              }));
              break;
            case "callsea":
              sfx.rush();
              P.text(MID.x, MID.y + 1, t("pop.call"), "#7ae8ff", 0.8, 1.2);
              common.num({
                x: MID.x,
                y: MID.y,
                pts: e.pts
              }, "#fff", 0.6);
              break;
            case "grab":
              sfx.grab(e.n);
              P.crumbs(e.x, e.y, [
                "#fff",
                "#ffe14a"
              ], 4 + e.n * 2, 5);
              break;
            case "gullin":
              sfx.squawk();
              say("gull", "hint.gull", 6);
              break;
            case "peck":
              sfx.peck();
              P.crumbs(e.x, e.y, SAND2, 6, 4);
              break;
            case "ink":
              sfx.ink();
              say("ink", "hint.ink", 7);
              break;
            case "bat":
              sfx.bat();
              P.ring(e.x, e.y, "#7ae8ff", 1.2, 0.3);
              fx.vibrate(20);
              break;
            case "weak":
              sfx.weak();
              fx.shake(0.2);
              P.crumbs(e.x + 1, e.y, [
                "#4a1a7a",
                "#e06aff",
                "#fff"
              ], 14, 6);
              P.text(1.4, e.y - 1, t("pop.weak"), "#8aff9a", 0.6, 1);
              break;
            case "splat":
              sfx.splat();
              fx.shake(0.25);
              P.crumbs(e.x, e.y, [
                "#4a1a7a",
                "#7a4ab0"
              ], 14, 6);
              break;
            case "allup":
              sfx.fanfare();
              for (let i = 0; i < 8; i++) P.crumbs(i + 0.5, -run.height(i), SAND2, 5, 5);
              break;
            case "lost":
              sfx.lost();
              P.crumbs(e.x, e.y, [
                "#fff",
                "#ff5a6a"
              ], 8, 5);
              break;
            default:
          }
        }
      }
      const armed = (run) => run.kinds().includes(run.sel) && run.sel !== "bucket";
      function place(run, col) {
        if (run.put(col, run.sel)) {
          if (run.gold < run.price(run.sel)) run.sel = "";
          return true;
        }
        return false;
      }
      const reach = (run, w) => {
        renderer.swipe(w.x, w.y);
        return run.touch(w.x, -w.y);
      };
      return {
        start() {
          told = {};
          hold = null;
          keyed = false;
          cursor = {
            on: false,
            x: 4
          };
          renderer.clear();
        },
        handle,
        update(run, dt) {
          if (!told.sel) {
            told.sel = 1;
            run.sel = "";
          }
          if (hold && run.phase !== "over") {
            hold.t += dt;
            if (hold.col >= 0 && (!hold.wait || hold.t > 0.24)) {
              hold.wait = false;
              run.pour(hold.col, dt);
            }
          }
          if (!run.tutorial || run.level > 3) {
            hud.hand(null);
            if (run.level === 4) say("fever", "hint.fever");
            return;
          }
          const pt = (x, y, k, w) => {
            const q = renderer.toScreen(x, -y);
            hud.hand(k, q.x, q.y, w);
          }, g = run.foes.find((f) => f.kind === "gull" && f.sit), l = run.loot[0], n = run.stats.blocks;
          if (n < 22 && !run.surge && run.level === 1) {
            const u = 0.5 - 0.5 * Math.cos(fx.time * 1.5);
            pt(0.8 + u * 6.4, Math.max(2.5, run.height(4) + 1.5), "point", t("tut.pour"));
          } else if (g) pt(g.x, g.y, "tap", t("tut.gull"));
          else if (l && l.t > 0.7 && run.stats.kos < 14) pt(l.x, l.y, "tap", t("tut.loot"));
          else hud.hand(null);
          if (n >= 4) say("a", "hint.line", 6);
          if (n >= 24) say("b", "hint.meter", 6);
          if (run.surge && run.level === 1) say("c", "hint.loot");
          if (run.level === 2) say("d", "hint.shell", 7);
          if (run.level === 3) say("e", "hint.call", 7);
        },
        draw(run, o) {
          renderer.render(run, {
            ...o,
            cursor,
            aim: armed(run) ? run.sel : "",
            pour: hold && !hold.wait ? hold.col : -1
          });
        },
        pointer(type, p, run) {
          if (type === "hover") return;
          if (type === "up" || type === "cancel") {
            if (hold?.wait && type === "up" && hold.col >= 0) {
              if (!hold.hit && armed(run)) place(run, hold.col);
            }
            hold = null;
            return;
          }
          const w = renderer.toWorld(p.x, p.y), col = colAt(w.x);
          if (type === "down") {
            cursor.on = keyed = false;
            if (run.gift && Math.hypot(w.x - run.gift.x, -w.y - run.gift.y) < 0.95) {
              run.openGift();
              hold = null;
              return;
            }
            const hit = reach(run, w);
            hold = {
              col: mode() === "tap" && hit ? -1 : col,
              t: 0,
              wait: armed(run) || !!hit,
              hit: !!hit
            };
            return;
          }
          if (hold && !keyed) {
            reach(run, w);
            if (hold.col !== col) {
              hold.col = col;
              if (hold.t > 0.1) hold.wait = false;
            }
          }
        },
        key(name, isDown, run) {
          if (name === "left" || name === "right") {
            if (isDown) {
              if (cursor.on) cursor.x = Math.max(0, Math.min(BEACH.w - 1, cursor.x + (name === "left" ? -1 : 1)));
              cursor.on = true;
              if (hold) hold.col = cursor.x;
            }
            return true;
          }
          if (name === "fire") {
            if (!isDown) {
              hold = null;
              return true;
            }
            cursor.on = keyed = true;
            if (run.gift) {
              run.openGift();
              return true;
            }
            for (let y = 0; y < 12; y++) for (const d of [
              0,
              -1,
              1
            ]) run.touch(cursor.x + 0.5 + d * 0.9, y + 0.4);
            hold = {
              col: cursor.x,
              t: 0,
              wait: false
            };
            return true;
          }
          if (name === "up" || name === "down") {
            if (isDown) {
              cursor.on = true;
              if (armed(run)) place(run, cursor.x);
              else if (name === "up") for (let y = 0; y < 12; y++) run.touch(cursor.x + 0.5, y + 0.4);
            }
            return true;
          }
          if (name === "x") {
            if (isDown) this.action("slot", "call", run);
            return true;
          }
          const k = run.kinds()[Number(name) - 1];
          if (k) {
            if (isDown) this.action("slot", k, run);
            return true;
          }
          return false;
        },
        action(name, id, run) {
          if (name !== "slot") return;
          if (id === "call") {
            if (!run.call()) sfx.poor();
          } else if (id === "bucket") run.put(0, "bucket");
          else if (run.kinds().includes(id)) {
            run.sel = run.sel === id ? "" : id;
            sfx.click?.();
            if (run.sel) say("put" + id, "hint.put", 4);
          }
        },
        cancel() {
          hold = null;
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
          "tip.high",
          "tip.even",
          "tip.bucket",
          "tip.shell"
        ][run.seed % 4]
      };
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CRABITAT/src/main.js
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
