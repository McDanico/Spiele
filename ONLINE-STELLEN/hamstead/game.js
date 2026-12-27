// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/meta/common.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/meta/content.js
  var GAME = {
    id: "hamstead",
    name: "HAMSTEAD",
    logo: [
      "HAM",
      "STEAD"
    ]
  };
  var CONTROL_MODES = [
    "drag",
    "tap"
  ];
  var SETTINGS = {};
  var SETTING_TOGGLES = [];
  var WORLDS = [
    "sunny",
    "pumpkin",
    "snow",
    "mushroom",
    "candy"
  ];
  var LEVELS_PER_WORLD = 4;
  var ITEMS = [
    ...items("fur", {
      classic: "common",
      cream: "common",
      gray: "common",
      cocoa: "rare",
      rose: "rare",
      mint: "rare",
      snow: "epic",
      galaxy: "epic",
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
    ...items("sash", {
      red: "common",
      blue: "common",
      check: "rare",
      night: "rare",
      fire: "epic",
      star: "epic",
      gold: "legendary"
    }),
    ...nationItems("sash"),
    ...items("trail", {
      crumb: "common",
      leaf: "common",
      heart: "rare",
      ice: "rare",
      star: "epic",
      rainbow: "legendary"
    })
  ];
  var DEFAULTS = {
    fur: "fur_classic",
    hat: "hat_none",
    sash: "sash_red",
    trail: "trail_crumb"
  };
  var TRAILS = {
    crumb: [
      "#e0a860",
      "#fff0c8"
    ],
    leaf: [
      "#7be05a",
      "#c8f59a"
    ],
    heart: [
      "#ff6a8a",
      "#ffc0cc"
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
    "hat_beanie",
    "sash_blue",
    "fur_cream",
    "trail_leaf",
    "sash_de",
    "hat_cap",
    "fur_gray",
    "hat_straw",
    "sash_check",
    "sash_at",
    "trail_heart",
    "fur_cocoa",
    "hat_party",
    "sash_ch",
    "sash_night",
    "fur_rose",
    "hat_phones",
    "trail_ice",
    "sash_fr",
    "fur_mint",
    "sash_fire",
    "hat_wizard",
    "fur_snow",
    "trail_star",
    "sash_star",
    "hat_helmet",
    "fur_galaxy",
    "trail_rainbow",
    "sash_gold",
    "fur_gold",
    "hat_crown"
  ];
  var ALBUM = [
    {
      title: "world.0",
      items: [
        "sunflower",
        "wheel",
        "cheese",
        "goldnut"
      ]
    },
    {
      title: "world.1",
      items: [
        "pumpkinlamp",
        "scarf",
        "pie",
        "maskfox"
      ]
    },
    {
      title: "world.2",
      items: [
        "snowman",
        "skates",
        "mug",
        "snowglobe"
      ]
    },
    {
      title: "world.3",
      items: [
        "toadstool",
        "firefly",
        "potion",
        "fairyhouse"
      ]
    },
    {
      title: "world.4",
      items: [
        "lolly",
        "cupcake",
        "gumball",
        "crownjewel"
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
      id: "merges",
      base: 12,
      per: 1.4,
      coins: 90,
      xp: 80
    },
    {
      id: "chains",
      base: 2,
      per: 0.4,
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
      id: "merges500",
      test: (s2) => stat(s2, "merges") >= 500,
      xp: 250
    },
    {
      id: "chains100",
      test: (s2) => stat(s2, "chains") >= 100,
      xp: 250
    }
  ];
  var RIVALS = [
    {
      id: "one",
      score: 25e3,
      levels: 8,
      coins: 150
    },
    {
      id: "two",
      score: 105e3,
      levels: 13,
      coins: 350
    },
    {
      id: "three",
      score: 2e5,
      levels: 16,
      coins: 800
    }
  ];
  var RIVAL_GROW = 1.6;
  var DAILY = {
    bot: "casual",
    share: 0.75,
    min: 12500,
    max: 21e4,
    maxTime: 420,
    maxLevel: 12
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/meta/cosmetics.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/meta/save.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/i18n/kit-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/i18n/more-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/i18n/build-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/i18n/de.js
  var de_default = {
    ...more_de_default,
    ...build_de_default,
    "title.first": "Bau ein Dorf, schieb gleiche H\xE4user zusammen!",
    "title.keys": "Pfeile w\xE4hlen ein Feld, Leertaste baut und schiebt, X wirft N\xFCsse, 1\u20134 H\xE4user",
    "set.c.drag": "Ziehen und tippen",
    "set.c.tap": "Nur tippen",
    "set.c.note.drag": "Zieh ein Haus auf ein gleiches, dann wird daraus ein gr\xF6\xDFeres.",
    "set.c.note.tap": "Tipp auf ein Haus, dann auf das Ziel.",
    "rank.0": "Lager",
    "rank.1": "H\xFCttchen",
    "rank.2": "Weiler",
    "rank.3": "Dorf",
    "rank.4": "Marktplatz",
    "rank.5": "St\xE4dtchen",
    "rank.6": "Gro\xDFstadt",
    "rank.7": "K\xF6nigsstadt",
    "rank.8": "Hamsterreich",
    "gift.house": "Haus w\xE4chst!",
    "card.nuts": "Harte N\xFCsse",
    "card.nuts.t": "Geworfene N\xFCsse tun mehr weh.",
    "card.mortar": "Scharfe Augen",
    "card.mortar.t": "Alle T\xFCrme schie\xDFen st\xE4rker.",
    "card.thatch": "Dicke D\xE4cher",
    "card.thatch.t": "H\xE4user halten mehr aus.",
    "card.harvest": "Reiche Ernte",
    "card.harvest.t": "H\xF6fe verdienen mehr.",
    "card.lucky": "Gl\xFCcksbau",
    "card.lucky.t": "Neue H\xE4user starten \xF6fter eine Stufe h\xF6her.",
    "offer.title.raided": "DORF GEPL\xDCNDERT!",
    "offer.text": "Weiter mit 2 Herzen und heilen H\xE4usern.",
    "offer.yes": "Weiterbauen",
    "over.raided": "DORF GEPL\xDCNDERT!",
    "over.kos": "R\xE4uber",
    "daily.title": "Dorf des Tages",
    "rival.name": "Baron Backe",
    "rival.short": "Baron Backe",
    "rival.one": "H\xFCttenbauer",
    "rival.two": "Baumeister",
    "rival.three": "Stadtf\xFCrst",
    "rival.starts": "Baron Backe legt den Grundstein",
    "rival.out": "{r} wurde ausgeraubt: {n} Punkte!",
    "rival.next": "Als N\xE4chstes: {x} mit {n}",
    "ban.rival": "BARON BACKE \xDCBERHOLT!",
    "world.0": "Sonnental",
    "world.1": "K\xFCrbisdorf",
    "world.2": "Winterdorf",
    "world.3": "Pilzwald",
    "world.4": "Zuckerhausen",
    "album.sunflower": "Sonnenblume",
    "album.wheel": "Laufrad",
    "album.cheese": "K\xE4se",
    "album.goldnut": "Goldnuss",
    "album.pumpkinlamp": "K\xFCrbislaterne",
    "album.scarf": "Schal",
    "album.pie": "Kuchen",
    "album.maskfox": "Fuchsmaske",
    "album.snowman": "Schneemann",
    "album.skates": "Schlittschuh",
    "album.mug": "Kakaobecher",
    "album.snowglobe": "Schneekugel",
    "album.toadstool": "Fliegenpilz",
    "album.firefly": "Gl\xFChw\xFCrmchen",
    "album.potion": "Zaubertrank",
    "album.fairyhouse": "Feenhaus",
    "album.lolly": "Lutscher",
    "album.cupcake": "T\xF6rtchen",
    "album.gumball": "Kaugummiautomat",
    "album.crownjewel": "Kronjuwel",
    "slot.fur": "Fell",
    "slot.sash": "Sch\xE4rpe",
    "slot.trail": "Funken",
    "item.fur_classic": "Goldhamster",
    "item.fur_cream": "Sahne",
    "item.fur_gray": "Silbergrau",
    "item.fur_cocoa": "Kakao",
    "item.fur_rose": "Ros\xE9",
    "item.fur_mint": "Pfefferminz",
    "item.fur_snow": "Schneewei\xDF",
    "item.fur_galaxy": "Galaxie",
    "item.fur_gold": "Gold",
    "item.sash_red": "Rote Sch\xE4rpe",
    "item.sash_blue": "Blaue Sch\xE4rpe",
    "item.sash_check": "Gestreift",
    "item.sash_night": "Mitternacht",
    "item.sash_fire": "Feuer",
    "item.sash_star": "Sternensch\xE4rpe",
    "item.sash_gold": "Goldsch\xE4rpe",
    "item.trail_crumb": "Kr\xFCmel",
    "item.trail_leaf": "Bl\xE4tter",
    "item.trail_heart": "Herzen",
    "item.trail_ice": "Eis",
    "item.trail_star": "Sterne",
    "item.trail_rainbow": "Regenbogen",
    "task.kos": "Vertreib {n} R\xE4uber",
    "task.bosses": "Besiege den Marderk\xF6nig {n}-mal",
    "task.merges": "Schieb {n}-mal H\xE4user zusammen",
    "task.chains": "Schaffe {n} Ketten",
    "ach.kos100": "100 R\xE4uber vertrieben",
    "ach.kos1000": "1.000 R\xE4uber vertrieben",
    "ach.kos5000": "5.000 R\xE4uber vertrieben",
    "ach.combo1": "15er-Serie",
    "ach.combo2": "50er-Serie",
    "ach.boss1": "Marderk\xF6nig besiegt",
    "ach.boss25": "25 Marderk\xF6nige besiegt",
    "ach.merges500": "500 H\xE4user verschmolzen",
    "ach.chains100": "100 Ketten",
    "ban.boss": "DER MARDERK\xD6NIG!",
    "ban.bossdown": "K\xD6NIG VERJAGT!",
    "pop.lucky": "Gl\xFCcksbau!",
    "pop.chain": "{n}er-Kette!",
    "tut.build": "Bauen!",
    "tut.merge": "Zusammenschieben!",
    "hint.start": "H\xF6fe verdienen Geld, Schleudern verteidigen das Dorf",
    "hint.merge": "Zwei gleiche H\xE4user werden zu einem st\xE4rkeren!",
    "hint.chain": "Liegt ein drittes gleiches daneben, verschmilzt es gleich mit: eine Kette!",
    "hint.nut": "Tipp auf R\xE4uber, dann wirft Pip eine Nuss",
    "hint.steal": "Ein Dieb! Triff ihn, bevor er mit dem Geld im Wald ist",
    "hint.fever": "Verschmelzen f\xFCllt das Fieber oben: dann geht alles doppelt so schnell",
    "new.farm": "Hof",
    "new.farm.t": "Verdient Geld.",
    "new.sling": "Schleuder",
    "new.sling.t": "Schie\xDFt schnell auf einen R\xE4uber.",
    "new.rocket": "M\xF6hrenrakete",
    "new.rocket.t": "Fliegt weit und trifft gleich mehrere.",
    "new.ice": "Iglu",
    "new.ice.t": "Kalte Luft bremst alle in der N\xE4he.",
    "new.thief": "Dieb",
    "new.thief.t": "Schleicht zu den H\xF6fen, stiehlt Geld und rennt weg.",
    "new.rat": "Rattenbande",
    "new.rat.t": "Kommt zu dritt und l\xE4uft direkt zum Rathaus.",
    "new.badger": "Dachs",
    "new.badger.t": "Sehr z\xE4h. Rei\xDFt H\xE4user eine Stufe herunter.",
    "new.kite": "Drachenmaus",
    "new.kite.t": "Fliegt \xFCber alle H\xE4user hinweg.",
    "new.boss": "Marderk\xF6nig",
    "new.boss.t": "Ruft immer neue R\xE4uber herbei.",
    "tip.chain": "Tipp: Leg drei gleiche H\xE4user nebeneinander, dann gibt es eine Kette.",
    "tip.near": "Tipp: H\xE4user lassen sich jederzeit verschieben, auch mitten im Angriff.",
    "tip.farm": "Tipp: Ein gro\xDFer Hof verdient mehr als viele kleine.",
    "tip.nut": "Tipp: Mit N\xFCssen erwischst du Diebe, bevor sie weg sind."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/i18n/kit-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/i18n/more-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/i18n/build-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/i18n/en.js
  var en_default = {
    ...more_en_default,
    ...build_en_default,
    "title.first": "Build a village, push equal houses together!",
    "title.keys": "Arrows pick a plot, space builds and moves, X throws nuts, 1\u20134 houses",
    "set.c.drag": "Drag and tap",
    "set.c.tap": "Tap only",
    "set.c.note.drag": "Drag a house onto an equal one to make a bigger one.",
    "set.c.note.tap": "Tap a house, then tap where it should go.",
    "rank.0": "Camp",
    "rank.1": "Little Huts",
    "rank.2": "Hamlet",
    "rank.3": "Village",
    "rank.4": "Market Place",
    "rank.5": "Small Town",
    "rank.6": "Big City",
    "rank.7": "Royal City",
    "rank.8": "Hamster Empire",
    "gift.house": "House grows!",
    "card.nuts": "Hard Nuts",
    "card.nuts.t": "Thrown nuts hurt more.",
    "card.mortar": "Sharp Eyes",
    "card.mortar.t": "All towers shoot harder.",
    "card.thatch": "Thick Roofs",
    "card.thatch.t": "Houses can take more.",
    "card.harvest": "Rich Harvest",
    "card.harvest.t": "Farms earn more.",
    "card.lucky": "Lucky Build",
    "card.lucky.t": "New houses start one level higher more often.",
    "offer.title.raided": "VILLAGE RAIDED!",
    "offer.text": "Go on with 2 hearts and repaired houses.",
    "offer.yes": "Keep building",
    "over.raided": "VILLAGE RAIDED!",
    "over.kos": "Raiders",
    "daily.title": "Village of the Day",
    "rival.name": "Baron Cheeks",
    "rival.short": "Baron Cheeks",
    "rival.one": "Hut Builder",
    "rival.two": "Master Builder",
    "rival.three": "City Lord",
    "rival.starts": "Baron Cheeks lays the first stone",
    "rival.out": "{r} got robbed: {n} points!",
    "rival.next": "Up next: {x} with {n}",
    "ban.rival": "BARON CHEEKS BEATEN!",
    "world.0": "Sunny Valley",
    "world.1": "Pumpkin Village",
    "world.2": "Winter Village",
    "world.3": "Mushroom Woods",
    "world.4": "Candy Town",
    "album.sunflower": "Sunflower",
    "album.wheel": "Hamster Wheel",
    "album.cheese": "Cheese",
    "album.goldnut": "Golden Nut",
    "album.pumpkinlamp": "Pumpkin Lantern",
    "album.scarf": "Scarf",
    "album.pie": "Pie",
    "album.maskfox": "Fox Mask",
    "album.snowman": "Snowman",
    "album.skates": "Ice Skate",
    "album.mug": "Cocoa Mug",
    "album.snowglobe": "Snow Globe",
    "album.toadstool": "Toadstool",
    "album.firefly": "Firefly",
    "album.potion": "Magic Potion",
    "album.fairyhouse": "Fairy House",
    "album.lolly": "Lollipop",
    "album.cupcake": "Cupcake",
    "album.gumball": "Gumball Machine",
    "album.crownjewel": "Crown Jewel",
    "slot.fur": "Fur",
    "slot.sash": "Sash",
    "slot.trail": "Sparkles",
    "item.fur_classic": "Golden Hamster",
    "item.fur_cream": "Cream",
    "item.fur_gray": "Silver Gray",
    "item.fur_cocoa": "Cocoa",
    "item.fur_rose": "Rosy",
    "item.fur_mint": "Peppermint",
    "item.fur_snow": "Snow White",
    "item.fur_galaxy": "Galaxy",
    "item.fur_gold": "Gold",
    "item.sash_red": "Red Sash",
    "item.sash_blue": "Blue Sash",
    "item.sash_check": "Striped",
    "item.sash_night": "Midnight",
    "item.sash_fire": "Fire",
    "item.sash_star": "Star Sash",
    "item.sash_gold": "Golden Sash",
    "item.trail_crumb": "Crumbs",
    "item.trail_leaf": "Leaves",
    "item.trail_heart": "Hearts",
    "item.trail_ice": "Ice",
    "item.trail_star": "Stars",
    "item.trail_rainbow": "Rainbow",
    "task.kos": "Chase off {n} raiders",
    "task.bosses": "Beat the Marten King {n} times",
    "task.merges": "Merge houses {n} times",
    "task.chains": "Make {n} chains",
    "ach.kos100": "100 raiders chased off",
    "ach.kos1000": "1,000 raiders chased off",
    "ach.kos5000": "5,000 raiders chased off",
    "ach.combo1": "Streak of 15",
    "ach.combo2": "Streak of 50",
    "ach.boss1": "Marten King beaten",
    "ach.boss25": "25 Marten Kings beaten",
    "ach.merges500": "500 houses merged",
    "ach.chains100": "100 chains",
    "ban.boss": "THE MARTEN KING!",
    "ban.bossdown": "KING CHASED OFF!",
    "pop.lucky": "Lucky build!",
    "pop.chain": "Chain of {n}!",
    "tut.build": "Build!",
    "tut.merge": "Push together!",
    "hint.start": "Farms earn money, slingshots defend the village",
    "hint.merge": "Two equal houses turn into a stronger one!",
    "hint.chain": "If a third equal one lies next to it, it joins right away: a chain!",
    "hint.nut": "Tap raiders and Pip throws a nut",
    "hint.steal": "A thief! Hit it before it reaches the woods with your money",
    "hint.fever": "Merging fills the fever bar on top: then everything runs twice as fast",
    "new.farm": "Farm",
    "new.farm.t": "Earns money.",
    "new.sling": "Slingshot",
    "new.sling.t": "Shoots fast at one raider.",
    "new.rocket": "Carrot Rocket",
    "new.rocket.t": "Flies far and hits several at once.",
    "new.ice": "Igloo",
    "new.ice.t": "Cold air slows everyone nearby.",
    "new.thief": "Thief",
    "new.thief.t": "Sneaks to your farms, steals money and runs.",
    "new.rat": "Rat Gang",
    "new.rat.t": "Comes in threes and runs straight to the town hall.",
    "new.badger": "Badger",
    "new.badger.t": "Very tough. Tears houses down one level.",
    "new.kite": "Kite Mouse",
    "new.kite.t": "Flies over all your houses.",
    "new.boss": "Marten King",
    "new.boss.t": "Keeps calling new raiders.",
    "tip.chain": "Tip: Put three equal houses side by side to get a chain.",
    "tip.near": "Tip: You can move houses at any time, even during a raid.",
    "tip.farm": "Tip: One big farm earns more than many small ones.",
    "tip.nut": "Tip: Nuts catch thieves before they get away."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/core/run-kit.js
  var STEP = 1 / 60;
  function createBase({ seed = 1, tutorial = false, daily = false, startLevel = 1, cards = null } = {}, G2, H2) {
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
      H2.start(run.level);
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
      H2.tick(dt, run.phase);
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
      H2.revive();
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/core/build-kit.js
  function createBuild(opts, G2, H2) {
    const B = G2.build, kit = createBase(opts, G2, {
      start: (n) => H2.start(n),
      tick,
      revive: () => H2.revive()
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
          H2.rank?.(run.rank);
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
          const p = H2.spot();
          if (p) {
            run.gift = {
              ...p,
              t: 0
            };
            emit("giftin", p);
          } else run.giftT = 2;
        }
      }
      H2.tick(dt, phase);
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
      } else if (q < 0.42 && H2.bonus) what = H2.bonus(g) || "gold";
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/core/data.js
  var GRID = {
    w: 5,
    h: 7,
    hx: 2,
    hy: 3,
    edge: 1.9
  };
  var PLOTS = [];
  for (let y = 0; y < GRID.h; y++) for (let x = 0; x < GRID.w; x++) if (x !== GRID.hx || y !== GRID.hy) PLOTS.push([
    x,
    y
  ]);
  PLOTS.sort((a, b) => {
    const d = ([x, y]) => Math.max(Math.abs(x - GRID.hx), Math.abs(y - GRID.hy)) * 10 + Math.hypot(x - GRID.hx, y - GRID.hy);
    return d(a) - d(b);
  });
  var OPEN = [
    8,
    11,
    14,
    18,
    22,
    26,
    30,
    34
  ];
  var HOUSES = {
    farm: {
      cost: 10,
      hp: 12,
      pay: 1.15,
      from: 1
    },
    sling: {
      cost: 12,
      hp: 16,
      dmg: 2.4,
      every: 0.8,
      range: 2.7,
      from: 1
    },
    rocket: {
      cost: 22,
      hp: 14,
      dmg: 2.8,
      every: 1.6,
      range: 3.4,
      splash: 0.95,
      from: 3
    },
    ice: {
      cost: 18,
      hp: 16,
      dmg: 0.8,
      every: 1.2,
      range: 2.4,
      slow: 1.4,
      from: 5
    }
  };
  var KINDS = Object.keys(HOUSES);
  var UP = {
    pay: 2.25,
    dmg: 2.3,
    hp: 1.85,
    range: 0.12,
    price: 1.055,
    lucky: 0.09,
    max: 9
  };
  var FOES = {
    weasel: {
      hp: 7,
      v: 0.85,
      bite: 2.6,
      gold: 3,
      aim: "near",
      from: 1
    },
    thief: {
      hp: 6,
      v: 1.35,
      bite: 0,
      gold: 4,
      aim: "farm",
      from: 2
    },
    rat: {
      hp: 3,
      v: 1.5,
      bite: 1.5,
      gold: 1.5,
      aim: "hall",
      from: 3
    },
    badger: {
      hp: 42,
      v: 0.45,
      bite: 9,
      gold: 14,
      aim: "near",
      from: 5
    },
    kite: {
      hp: 9,
      v: 1,
      bite: 3,
      gold: 7,
      aim: "hall",
      from: 7
    },
    boss: {
      hp: 120,
      v: 0.42,
      bite: 20,
      gold: 60,
      aim: "near",
      from: 99
    }
  };
  var NUT = {
    dmg: 3.2,
    wait: 0.32,
    reach: 0.85
  };
  var WAVES = {
    boss: 4,
    count: (n) => Math.round(5 + 2 * n + 0.07 * n * n),
    gap: (n) => 1.6 / (1 + 0.14 * (n - 1)),
    hp: (n) => 1.24 ** (n - 1) * 1.01 ** (n - 1) ** 2,
    bite: (n) => 1.18 ** (n - 1) * 1.006 ** (n - 1) ** 2,
    bossHp: (k) => 1 + 0.35 * (k - 1)
  };
  var PTS = {
    ko: 12,
    merge: 20,
    boss: 600
  };
  var cardAfter = (n) => n === 1 || n % 2 === 0;
  var CARDS = {
    nuts: {
      max: 4
    },
    mortar: {
      max: 3
    },
    thatch: {
      max: 3
    },
    harvest: {
      max: 3
    },
    lucky: {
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
    reason: "raided",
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
      merges: 0,
      chains: 0,
      top: 0
    },
    build: {
      gold: 46,
      fever: {
        need: 1,
        time: 6
      },
      gift: {
        first: 8,
        every: 14,
        life: 8,
        gold: (n) => 18 * 1.16 ** (n - 1) + 6 * n
      },
      ranks: [
        70,
        190,
        440,
        950,
        2e3,
        4200,
        9e3,
        2e4
      ],
      rankGold: (n) => 16 * 1.5 ** (n - 1)
    }
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/meta/progression.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/render/palette.js
  var INK = "#33203a";
  var WORLD = {
    sunny: {
      ground: "#ffe2a0",
      spot: "#f7d384",
      plot: "#f0c46a",
      wood: [
        "#5fb04a",
        "#3f8a3c"
      ],
      trunk: "#8a5a36",
      path: "#fff2cc",
      air: "#fff8d0",
      drift: "dot",
      fruit: "#ff6a5a"
    },
    pumpkin: {
      ground: "#f2b878",
      spot: "#e6a662",
      plot: "#d68f4c",
      wood: [
        "#e0702e",
        "#b04a24"
      ],
      trunk: "#6a3a2a",
      path: "#ffdca8",
      air: "#ff8a3a",
      drift: "leaf",
      fruit: "#ffd23f"
    },
    snow: {
      ground: "#e4f0ff",
      spot: "#d2e4fa",
      plot: "#bcd4f0",
      wood: [
        "#7ab4c8",
        "#4a86a0"
      ],
      trunk: "#6a5a6a",
      path: "#ffffff",
      air: "#ffffff",
      drift: "dot",
      fruit: "#ffffff"
    },
    mushroom: {
      ground: "#a8d8a0",
      spot: "#96ca90",
      plot: "#7eb87e",
      wood: [
        "#e0506a",
        "#a83050"
      ],
      trunk: "#fff0dc",
      path: "#d4f0c4",
      air: "#d8ff9a",
      drift: "rise",
      fruit: "#ffffff"
    },
    candy: {
      ground: "#ffd0e4",
      spot: "#ffbcd8",
      plot: "#f8a0c8",
      wood: [
        "#8ae0d8",
        "#5abcc4"
      ],
      trunk: "#fff",
      path: "#fff0f8",
      air: "#ffffff",
      drift: "rise",
      fruit: "#ff5a9a"
    }
  };
  var LEVEL = [
    "#e8604a",
    "#4a9ae8",
    "#5cc04a",
    "#ffae2a",
    "#b06af0",
    "#ff7ab8",
    "#22bcb4",
    "#8a5a3a",
    "#3e3a78",
    "#ffd23f"
  ];
  var FUR = {
    classic: [
      "#f0a04a",
      "#fff0d8"
    ],
    cream: [
      "#ffe4b0",
      "#ffffff"
    ],
    gray: [
      "#a8acc0",
      "#f0f0f8"
    ],
    cocoa: [
      "#8a5636",
      "#f4d8b8"
    ],
    rose: [
      "#ff9ab0",
      "#ffeef0"
    ],
    mint: [
      "#7adcb0",
      "#effff4"
    ],
    snow: [
      "#f4f8ff",
      "#d8e8ff"
    ],
    galaxy: [
      "#5a3ab0",
      "#c8b0ff"
    ],
    gold: [
      "#ffd23f",
      "#fff8c8"
    ]
  };
  var SASH = {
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/render/draw-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/render/figures.js
  var door = (c, x, y, w, h, col = "#8a4a2a") => {
    c.beginPath();
    c.moveTo(x - w / 2, y);
    c.lineTo(x - w / 2, y - h * 0.5);
    c.quadraticCurveTo(x - w / 2, y - h, x, y - h);
    c.quadraticCurveTo(x + w / 2, y - h, x + w / 2, y - h * 0.5);
    c.lineTo(x + w / 2, y);
    c.closePath();
    paint(c, col, INK, 0.04);
  };
  var pane = (c, x, y, r) => {
    ell(c, x, y, r);
    paint(c, "#fff3a0", INK, 0.035);
  };
  var HOUSE = {
    farm(c, L, o) {
      const col = LEVEL[L], sw = Math.sin(o.t * 2) * 0.04;
      rr(c, -0.32, -0.08, 0.64, 0.48, 0.08);
      paint(c, "#fff0d0");
      c.beginPath();
      c.moveTo(-0.42, 0);
      c.quadraticCurveTo(-0.36, -0.44, 0, -0.5);
      c.quadraticCurveTo(0.36, -0.44, 0.42, 0);
      c.closePath();
      paint(c, col);
      curve(c, [
        -0.3,
        -0.12,
        0,
        -0.24,
        0.3,
        -0.12
      ]);
      paint(c, null, "rgba(255,255,255,0.45)", 0.05);
      door(c, 0, 0.4, 0.24, 0.32);
      pane(c, 0, -0.25, 0.075);
      c.save();
      c.translate(0.36, 0.36);
      c.rotate(sw);
      tube(c, [
        0,
        0,
        0.02,
        -0.2,
        0,
        -0.34
      ], 0.045, "#4aa63a");
      star(c, 0, -0.38, 0.17, 9, 0.62);
      paint(c, "#ffd23f", INK, 0.04);
      ell(c, 0, -0.38, 0.075);
      paint(c, "#8a4a2a", INK, 0.03);
      c.restore();
      ell(c, -0.34, 0.33, 0.12, 0.11);
      paint(c, "#e8c078");
      ell(c, -0.34, 0.24, 0.05, 0.03);
      c.fillStyle = "#ffe14a";
      c.fill();
    },
    sling(c, L, o) {
      const s2 = o.shot || 0;
      poly(c, [
        [
          -0.27,
          0.4
        ],
        [
          -0.21,
          -0.12
        ],
        [
          0.21,
          -0.12
        ],
        [
          0.27,
          0.4
        ]
      ]);
      paint(c, "#e4d8d0");
      for (const [x, y] of [
        [
          -0.1,
          0.02
        ],
        [
          0.1,
          0.12
        ],
        [
          -0.12,
          0.24
        ]
      ]) {
        rr(c, x - 0.06, y, 0.12, 0.06, 0.02);
        c.fillStyle = "rgba(80,50,70,0.2)";
        c.fill();
      }
      door(c, 0.02, 0.4, 0.18, 0.24);
      rr(c, -0.32, -0.24, 0.64, 0.17, 0.05);
      paint(c, LEVEL[L]);
      tube(c, [
        0,
        -0.22,
        0,
        -0.32,
        0,
        -0.38
      ], 0.08, "#b0703c");
      tube(c, [
        0,
        -0.36,
        -0.2,
        -0.4,
        -0.2,
        -0.62
      ], 0.08, "#b0703c");
      tube(c, [
        0,
        -0.36,
        0.2,
        -0.4,
        0.2,
        -0.62
      ], 0.08, "#b0703c");
      curve(c, [
        -0.2,
        -0.58,
        0,
        -0.44 + (1 - s2) * 0.1 - s2 * 0.24,
        0.2,
        -0.58
      ]);
      paint(c, null, "#e8384e", 0.055);
      if (s2 < 0.3) {
        ell(c, 0, -0.46, 0.075);
        paint(c, "#a86a3a", INK, 0.035);
      }
    },
    rocket(c, L, o) {
      const s2 = o.shot || 0;
      rr(c, -0.38, 0.12, 0.76, 0.28, 0.08);
      paint(c, "#7a86a8");
      rr(c, -0.3, 0.2, 0.6, 0.1, 0.04);
      c.fillStyle = "#c8d0e8";
      c.fill();
      for (const x of [
        -0.24,
        0.24
      ]) {
        rr(c, x - 0.05, -0.2, 0.1, 0.36, 0.03);
        paint(c, LEVEL[L]);
      }
      c.save();
      c.translate(0, -s2 * 0.5);
      c.globalAlpha *= 1 - s2 * 0.9;
      for (const [d, col] of [
        [
          -1,
          "#e8384e"
        ],
        [
          1,
          "#e8384e"
        ]
      ]) {
        poly(c, [
          [
            d * 0.12,
            -0.02
          ],
          [
            d * 0.27,
            0.16
          ],
          [
            d * 0.1,
            0.14
          ]
        ]);
        paint(c, col, INK, 0.04);
      }
      c.beginPath();
      c.moveTo(0, -0.66);
      c.bezierCurveTo(0.24, -0.42, 0.2, -0.05, 0.12, 0.14);
      c.lineTo(-0.12, 0.14);
      c.bezierCurveTo(-0.2, -0.05, -0.24, -0.42, 0, -0.66);
      c.closePath();
      paint(c, grad(c, -0.6, 0.2, "#ffb04a", "#f2681e"));
      pane(c, 0, -0.26, 0.085);
      for (const y of [
        -0.06,
        0.03
      ]) {
        curve(c, [
          -0.1,
          y,
          0,
          y + 0.03,
          0.05,
          y
        ]);
        paint(c, null, INK, 0.03);
      }
      c.restore();
    },
    ice(c, L, o) {
      const s2 = o.shot || 0;
      c.beginPath();
      c.arc(0, 0.38, 0.42, Math.PI, 0);
      c.closePath();
      paint(c, grad(c, -0.05, 0.4, "#ffffff", "#b8e4ff"));
      c.save();
      c.beginPath();
      c.arc(0, 0.38, 0.42, Math.PI, 0);
      c.closePath();
      c.clip();
      c.strokeStyle = "rgba(70,130,190,0.4)";
      c.lineWidth = 0.03;
      for (const y of [
        0.22,
        0.06
      ]) {
        c.beginPath();
        c.moveTo(-0.5, y);
        c.lineTo(0.5, y);
        c.stroke();
      }
      for (const [x, y] of [
        [
          -0.2,
          0.22
        ],
        [
          0.18,
          0.22
        ],
        [
          0,
          0.06
        ],
        [
          -0.28,
          0.4
        ]
      ]) {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x, y - 0.16);
        c.stroke();
      }
      c.restore();
      door(c, 0, 0.39, 0.24, 0.25, "#3a6ab0");
      tube(c, [
        0,
        -0.04,
        0,
        -0.16,
        0,
        -0.22
      ], 0.06, LEVEL[L]);
      c.save();
      c.translate(0, -0.36);
      c.rotate(o.t * 0.8 + s2 * 2);
      c.scale(1 + s2 * 0.25, 1 + s2 * 0.25);
      star(c, 0, 0, 0.23, 6, 0.42);
      paint(c, LEVEL[L], INK, 0.045);
      ell(c, 0, 0, 0.06);
      c.fillStyle = "#fff";
      c.fill();
      c.restore();
    }
  };
  function drawHouse(c, kind, lv = 0, o = {}) {
    o = {
      t: 0,
      ...o
    };
    const L = Math.min(9, lv);
    c.fillStyle = "rgba(60,30,50,0.24)";
    ell(c, 0, 0.4, 0.42, 0.11);
    c.fill();
    HOUSE[kind](c, L, o);
    if (lv >= 3) {
      const w = Math.sin(o.t * 5) * 0.04;
      tube(c, [
        -0.3,
        0,
        -0.3,
        -0.3,
        -0.3,
        -0.5
      ], 0.035, "#fff");
      poly(c, [
        [
          -0.3,
          -0.52
        ],
        [
          -0.52,
          -0.44 + w
        ],
        [
          -0.3,
          -0.34
        ]
      ]);
      paint(c, LEVEL[L], INK, 0.035);
    }
    if (lv >= 6) for (let i = 0; i < 3; i++) {
      const u = (o.t * 0.7 + i / 3) % 1;
      c.globalAlpha = Math.sin(u * Math.PI);
      star(c, -0.34 + i * 0.34, -0.2 - u * 0.4, 0.075, 4, 0.35);
      c.fillStyle = "#fff6b0";
      c.fill();
      c.globalAlpha = 1;
    }
  }
  function drawBadge(c, lv, x = 0.31, y = 0.34) {
    ell(c, x, y, 0.155);
    paint(c, LEVEL[Math.min(9, lv)], INK, 0.045);
    c.fillStyle = "#fff";
    c.strokeStyle = INK;
    c.lineWidth = 0.06;
    c.lineJoin = "round";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.save();
    c.translate(x, y + 0.01);
    c.scale(0.01, 0.01);
    c.font = "24px 'Lilita One', sans-serif";
    c.lineWidth = 6;
    c.strokeText(lv + 1, 0, 0);
    c.fillText(lv + 1, 0, 0);
    c.restore();
    c.textBaseline = "alphabetic";
  }
  function drawHall(c, rank = 0, t2 = 0) {
    const k = 1 + Math.min(8, rank) * 0.025;
    c.save();
    c.scale(k, k);
    c.fillStyle = "rgba(60,30,50,0.28)";
    ell(c, 0, 0.42, 0.62, 0.15);
    c.fill();
    if (rank > 2) for (const s2 of [
      -1,
      1
    ]) {
      rr(c, s2 * 0.52 - 0.13, -0.02, 0.26, 0.44, 0.05);
      paint(c, "#ffe4b4");
      poly(c, [
        [
          s2 * 0.52 - 0.18,
          0
        ],
        [
          s2 * 0.52,
          -0.3
        ],
        [
          s2 * 0.52 + 0.18,
          0
        ]
      ]);
      paint(c, "#e8384e");
    }
    c.beginPath();
    c.moveTo(-0.46, -0.12);
    c.bezierCurveTo(-0.5, 0.26, -0.3, 0.42, 0, 0.44);
    c.bezierCurveTo(0.3, 0.42, 0.5, 0.26, 0.46, -0.12);
    c.closePath();
    paint(c, grad(c, -0.1, 0.44, "#ffcf86", "#e89a4a"));
    door(c, 0, 0.42, 0.24, 0.32);
    for (const x of [
      -0.28,
      0.28
    ]) pane(c, x, 0.1, 0.085);
    c.beginPath();
    c.moveTo(-0.56, -0.08);
    c.quadraticCurveTo(-0.5, -0.46, 0, -0.48);
    c.quadraticCurveTo(0.5, -0.46, 0.56, -0.08);
    c.quadraticCurveTo(0, 0.08, -0.56, -0.08);
    c.closePath();
    paint(c, rank > 5 ? "#ffd23f" : "#9a5a34");
    for (const [x, y] of [
      [
        -0.28,
        -0.2
      ],
      [
        0,
        -0.16
      ],
      [
        0.28,
        -0.2
      ],
      [
        -0.14,
        -0.33
      ],
      [
        0.14,
        -0.33
      ]
    ]) {
      curve(c, [
        x - 0.08,
        y,
        x,
        y + 0.07,
        x + 0.08,
        y
      ]);
      paint(c, null, "rgba(60,20,20,0.4)", 0.035);
    }
    c.restore();
  }
  function drawRaider(c, kind, o = {}) {
    const { t: t2 = 0, lit = 0, slow = 0, bag = 0, bite = false } = o, big = {
      boss: 1.75,
      badger: 1.3,
      rat: 0.78
    }[kind] || 1, run = Math.sin(t2 * (kind === "thief" || kind === "rat" ? 16 : 10)), hop = Math.abs(run) * 0.05;
    c.save();
    c.scale(big, big);
    c.fillStyle = "rgba(40,20,50,0.24)";
    ell(c, 0, 0.3, 0.32, 0.09);
    c.fill();
    c.translate(0, -hop);
    if (bite) c.rotate(Math.sin(t2 * 20) * 0.09);
    const legs = (col, w = 0.08) => {
      for (const [x, p] of [
        [
          -0.18,
          0
        ],
        [
          -0.06,
          1
        ],
        [
          0.1,
          0
        ],
        [
          0.2,
          1
        ]
      ]) tube(c, [
        x,
        0.14,
        x,
        0.2,
        x + (p ? run : -run) * 0.07,
        0.29 + hop
      ], w, col);
    };
    if (kind === "weasel" || kind === "boss") {
      const a = kind === "boss" ? "#7a3a5a" : "#c87838", b = "#ffe8c8";
      tube(c, [
        -0.28,
        0.06,
        -0.52,
        0.02,
        -0.56,
        -0.2 + run * 0.05
      ], 0.13, a);
      ell(c, -0.57, -0.24 + run * 0.05, 0.08, 0.1);
      paint(c, INK);
      legs(a);
      if (kind === "boss") {
        c.beginPath();
        c.moveTo(0.06, -0.16);
        c.quadraticCurveTo(-0.3, -0.28, -0.44, 0.24);
        c.quadraticCurveTo(-0.1, 0.18, 0.14, 0.1);
        c.closePath();
        paint(c, "#e8384e");
      } else {
        ell(c, -0.04, 0.04, 0.33, 0.16);
        paint(c, a);
        ell(c, 0, 0.12, 0.2, 0.07);
        c.fillStyle = b;
        c.fill();
      }
      if (kind === "boss") {
        ell(c, 0.02, 0.05, 0.22, 0.19);
        paint(c, a);
        ell(c, 0.06, 0.1, 0.13, 0.12);
        c.fillStyle = b;
        c.fill();
      }
      for (const x of [
        0.12,
        0.34
      ]) {
        ell(c, x, -0.32, 0.075);
        paint(c, a);
      }
      ell(c, 0.24, -0.14, 0.23, 0.2);
      paint(c, a);
      ell(c, 0.34, -0.06, 0.13, 0.1);
      paint(c, b, INK, 0.035);
      ell(c, 0.43, -0.09, 0.045, 0.035);
      c.fillStyle = INK;
      c.fill();
      eyes(c, 0.25, -0.18, 0.085, 0.07, 0, lit > 0 ? "scared" : "angry", t2);
      if (kind === "boss") {
        c.save();
        c.translate(0.22, -0.31);
        c.scale(0.72, 0.72);
        hat(c, "crown");
        c.restore();
      }
    } else if (kind === "thief") {
      const a = "#8a90a8";
      tube(c, [
        -0.22,
        0.08,
        -0.44,
        0.06,
        -0.5,
        -0.12 + run * 0.05
      ], 0.14, a);
      for (const q of [
        0.3,
        0.7
      ]) {
        curve(c, [
          -0.36 - q * 0.12,
          0.08 - q * 0.12,
          -0.42 - q * 0.08,
          0.02 - q * 0.1,
          -0.44 - q * 0.1,
          0.05 - q * 0.12
        ]);
        paint(c, null, INK, 0.05);
      }
      legs("#5a6078");
      ell(c, 0, 0.04, 0.23, 0.18);
      paint(c, a);
      if (bag) {
        ell(c, -0.16, -0.2, 0.22, 0.2);
        paint(c, "#d8a45a");
        ell(c, -0.16, -0.2, 0.08);
        paint(c, "#ffd23f", INK, 0.035);
      }
      for (const s2 of [
        0.06,
        0.32
      ]) {
        poly(c, [
          [
            s2 - 0.07,
            -0.26
          ],
          [
            s2,
            -0.42
          ],
          [
            s2 + 0.08,
            -0.26
          ]
        ]);
        paint(c, a);
      }
      ell(c, 0.18, -0.13, 0.24, 0.19);
      paint(c, "#e8ecf8");
      rr(c, -0.04, -0.23, 0.45, 0.14, 0.07);
      paint(c, INK, null);
      eyes(c, 0.2, -0.16, 0.1, 0.07, 0, lit > 0 ? "scared" : "", t2);
      ell(c, 0.32, -0.04, 0.045, 0.035);
      c.fillStyle = INK;
      c.fill();
    } else if (kind === "rat") {
      const a = "#a888b0";
      tube(c, [
        -0.24,
        0.12,
        -0.44,
        0.14,
        -0.56,
        -0.04 + run * 0.08
      ], 0.05, "#ff9ab0");
      legs(a, 0.06);
      ell(c, -0.02, 0.05, 0.27, 0.17);
      paint(c, a);
      for (const x of [
        0.06,
        0.24
      ]) {
        ell(c, x, -0.26, 0.12);
        paint(c, a);
        ell(c, x, -0.26, 0.06);
        c.fillStyle = "#ff9ab0";
        c.fill();
      }
      c.beginPath();
      c.moveTo(0.02, -0.18);
      c.quadraticCurveTo(0.24, -0.28, 0.48, 0);
      c.quadraticCurveTo(0.2, 0.12, 0.02, 0.02);
      c.closePath();
      paint(c, a);
      ell(c, 0.48, -0.01, 0.045);
      paint(c, "#ff6a8a", INK, 0.03);
      eyes(c, 0.2, -0.12, 0.075, 0.065, 0, "angry", t2);
      rr(c, 0.32, 0.04, 0.07, 0.09, 0.02);
      paint(c, "#fff", INK, 0.025);
    } else if (kind === "badger") {
      const a = "#6a7090";
      legs(INK, 0.12);
      ell(c, -0.06, 0, 0.36, 0.25);
      paint(c, a);
      for (const x of [
        0.06,
        0.36
      ]) {
        ell(c, x, -0.27, 0.075);
        paint(c, INK);
      }
      ell(c, 0.22, -0.08, 0.26, 0.21);
      paint(c, "#fff");
      for (const s2 of [
        -1,
        1
      ]) {
        c.beginPath();
        c.ellipse(0.22 + s2 * 0.12, -0.11, 0.06, 0.17, s2 * 0.2, 0, T);
        c.fillStyle = INK;
        c.fill();
      }
      eyes(c, 0.22, -0.1, 0.115, 0.065, 0, "angry", t2);
      ell(c, 0.34, 0.03, 0.06, 0.045);
      c.fillStyle = INK;
      c.fill();
      for (const x of [
        0.2,
        0.3
      ]) {
        poly(c, [
          [
            x,
            0.07
          ],
          [
            x + 0.03,
            0.15
          ],
          [
            x + 0.07,
            0.07
          ]
        ]);
        paint(c, "#fff", INK, 0.025);
      }
    } else {
      const w = Math.sin(t2 * 3) * 0.08;
      c.translate(0, -0.35 + w);
      poly(c, [
        [
          0,
          -0.52
        ],
        [
          0.4,
          -0.2
        ],
        [
          0,
          0.06
        ],
        [
          -0.4,
          -0.2
        ]
      ]);
      paint(c, "#46c8e8");
      poly(c, [
        [
          0,
          -0.52
        ],
        [
          0.4,
          -0.2
        ],
        [
          0,
          -0.2
        ]
      ]);
      c.fillStyle = "#ffe14a";
      c.fill();
      poly(c, [
        [
          0,
          -0.2
        ],
        [
          0,
          0.06
        ],
        [
          -0.4,
          -0.2
        ]
      ]);
      c.fillStyle = "#ffe14a";
      c.fill();
      poly(c, [
        [
          0,
          -0.52
        ],
        [
          0.4,
          -0.2
        ],
        [
          0,
          0.06
        ],
        [
          -0.4,
          -0.2
        ]
      ]);
      paint(c, null);
      for (const s2 of [
        -1,
        1
      ]) {
        curve(c, [
          s2 * 0.2,
          -0.08,
          s2 * 0.14,
          0.04,
          s2 * 0.1,
          0.16
        ]);
        paint(c, null, INK, 0.035);
      }
      ell(c, 0, 0.3, 0.13, 0.15);
      paint(c, "#f0a0b8");
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.14, 0.04, 0.09);
        paint(c, "#f0a0b8");
      }
      ell(c, 0, 0.14, 0.17, 0.14);
      paint(c, "#f0a0b8");
      eyes(c, 0, 0.12, 0.075, 0.06, 0.6, "angry", t2);
    }
    if (lit > 0 || slow > 0) {
      c.globalAlpha = 0.42;
      ell(c, 0.04, -0.04, 0.42, 0.36);
      c.fillStyle = lit > 0 ? "#fff" : "#7ae8ff";
      c.fill();
      c.globalAlpha = 1;
    }
    c.restore();
  }
  function drawHamster(c, { look = {}, t: t2 = 0, mood = "", wave = 0, toss = 0, cheeks = 0.4 } = {}) {
    const [a, b] = FUR[look.fur] || FUR.classic, br = Math.sin(t2 * 3) * 0.015, ck = 0.16 + cheeks * 0.1;
    c.fillStyle = "rgba(60,30,50,0.25)";
    ell(c, 0, 0.02, 0.45, 0.11);
    c.fill();
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.2, -0.05, 0.14, 0.08);
      paint(c, "#ffb0a0");
    }
    ell(c, 0, -0.38 - br, 0.45, 0.4);
    paint(c, a);
    ell(c, 0, -0.3 - br, 0.3, 0.29);
    c.fillStyle = b;
    c.fill();
    c.save();
    ell(c, 0, -0.38 - br, 0.45, 0.4);
    c.clip();
    c.beginPath();
    c.moveTo(-0.5, -0.6);
    c.lineTo(-0.34, -0.74);
    c.lineTo(0.42, -0.2);
    c.lineTo(0.3, -0.02);
    c.closePath();
    flag(c, colsOf(SASH, look.sash), [
      -0.5,
      -0.74,
      0.92,
      0.72
    ], dirOf(look.sash));
    c.beginPath();
    c.moveTo(-0.5, -0.6);
    c.lineTo(0.3, -0.02);
    c.moveTo(-0.34, -0.74);
    c.lineTo(0.42, -0.2);
    paint(c, null, INK, 0.045);
    c.restore();
    ell(c, 0, -0.38 - br, 0.45, 0.4);
    paint(c, null);
    for (const s2 of [
      -1,
      1
    ]) {
      const up = Math.max(s2 > 0 ? wave : 0, s2 > 0 ? toss : 0);
      tube(c, [
        s2 * 0.38,
        -0.5,
        s2 * 0.54,
        -0.44 - up * 0.3,
        s2 * (0.44 + up * 0.14),
        -0.3 - up * (0.62 + Math.sin(t2 * 14) * 0.06)
      ], 0.12, a);
    }
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.33, -1.08, 0.14);
      paint(c, a);
      ell(c, s2 * 0.33, -1.07, 0.075);
      c.fillStyle = "#ff9aa8";
      c.fill();
    }
    ell(c, 0, -0.83, 0.43, 0.33);
    paint(c, a);
    ell(c, 0, -0.73, 0.28, 0.2);
    c.fillStyle = b;
    c.fill();
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.29, -0.71, ck, ck * 0.85);
      paint(c, b, INK, 0.045);
      ell(c, s2 * 0.32, -0.71, 0.07, 0.045);
      c.fillStyle = "#ff9aa8";
      c.fill();
    }
    eyes(c, 0, -0.92, 0.17, 0.1, -1.3, mood, t2);
    ell(c, 0, -0.8, 0.055, 0.04);
    paint(c, "#ff6a8a", INK, 0.03);
    rr(c, -0.05, -0.73, 0.1, 0.09, 0.02);
    paint(c, "#fff", INK, 0.03);
    if (mood === "happy") {
      c.beginPath();
      c.arc(0, -0.74, 0.09, 0.2, Math.PI - 0.2);
      paint(c, null, INK, 0.04);
    }
    c.save();
    c.translate(0, -1.12);
    hat(c, look.hat?.replace("hat_", ""), t2);
    c.restore();
  }
  function drawCoin(c) {
    ell(c, 0, 0, 0.62);
    paint(c, "#ffd23f", INK, 0.12);
    ell(c, 0, 0, 0.42);
    c.fillStyle = "#ffb81e";
    c.fill();
    poly(c, [
      [
        0,
        -0.28
      ],
      [
        0.22,
        0.06
      ],
      [
        0,
        0.28
      ],
      [
        -0.22,
        0.06
      ]
    ]);
    c.fillStyle = "#fff3a0";
    c.fill();
  }
  var drawNut = (c) => {
    ell(c, 0, 0.04, 0.12, 0.13);
    paint(c, "#c8803a", INK, 0.04);
    ell(c, 0, -0.06, 0.14, 0.07);
    paint(c, "#7a4426", INK, 0.04);
  };
  var DRAW = {
    ...Object.fromEntries([
      "farm",
      "sling",
      "rocket",
      "ice"
    ].map((k) => [
      k,
      (c) => drawHouse(c, k, 0, {
        t: 0.5
      })
    ])),
    ...Object.fromEntries([
      "weasel",
      "thief",
      "rat",
      "badger",
      "kite",
      "boss"
    ].map((k) => [
      k,
      (c) => drawRaider(c, k, {
        t: 0.1
      })
    ]))
  };
  var G = "#ffd23f";
  var W = "#ffffff";
  var FINDS = {
    sunflower: [
      [
        "l",
        [
          0,
          0.58,
          0.06,
          0.3,
          0,
          0
        ],
        0.08,
        "#4aa63a"
      ],
      [
        "s",
        0,
        -0.12,
        0.46,
        11,
        0.6,
        G
      ],
      [
        "e",
        0,
        -0.12,
        0.2,
        0.2,
        "#8a4a2a"
      ],
      [
        "e",
        0.2,
        0.36,
        0.17,
        0.08,
        "#5cc84a",
        -0.5
      ]
    ],
    wheel: [
      [
        "l",
        [
          -0.36,
          0.58,
          -0.1,
          0.2,
          0,
          0
        ],
        0.08,
        "#8a5a36"
      ],
      [
        "l",
        [
          0.36,
          0.58,
          0.1,
          0.2,
          0,
          0
        ],
        0.08,
        "#8a5a36"
      ],
      [
        "e",
        0,
        -0.04,
        0.5,
        0.5,
        "#46c8e8"
      ],
      [
        "e",
        0,
        -0.04,
        0.36,
        0.36,
        W
      ],
      [
        "l",
        [
          -0.36,
          -0.04,
          0,
          -0.04,
          0.36,
          -0.04
        ],
        0.05,
        "#46c8e8"
      ],
      [
        "l",
        [
          0,
          -0.4,
          0,
          0,
          0,
          0.32
        ],
        0.05,
        "#46c8e8"
      ],
      [
        "e",
        0,
        -0.04,
        0.09,
        0.09,
        "#e8384e"
      ]
    ],
    cheese: [
      [
        "p",
        [
          [
            -0.56,
            0.1
          ],
          [
            0.4,
            -0.42
          ],
          [
            0.56,
            0.1
          ]
        ],
        "#ffe88a"
      ],
      [
        "p",
        [
          [
            -0.56,
            0.1
          ],
          [
            0.56,
            0.1
          ],
          [
            0.56,
            0.46
          ],
          [
            -0.56,
            0.46
          ]
        ],
        G
      ],
      [
        "d",
        -0.26,
        0.28,
        0.09,
        0.09,
        "#e09a1e"
      ],
      [
        "d",
        0.12,
        0.3,
        0.12,
        0.1,
        "#e09a1e"
      ],
      [
        "d",
        0.4,
        0.2,
        0.07,
        0.07,
        "#e09a1e"
      ]
    ],
    goldnut: [
      [
        "e",
        0,
        0.14,
        0.32,
        0.4,
        G
      ],
      [
        "e",
        0,
        -0.18,
        0.4,
        0.2,
        "#e0981e"
      ],
      [
        "r",
        -0.05,
        -0.54,
        0.1,
        0.22,
        0.04,
        "#8a5a36"
      ],
      [
        "h",
        -0.13,
        0.06,
        0.09
      ]
    ],
    pumpkinlamp: [
      [
        "e",
        -0.2,
        0.06,
        0.32,
        0.4,
        "#ff9a2e"
      ],
      [
        "e",
        0.2,
        0.06,
        0.32,
        0.4,
        "#ff9a2e"
      ],
      [
        "e",
        0,
        0.06,
        0.28,
        0.44,
        "#ffb04a"
      ],
      [
        "r",
        -0.06,
        -0.56,
        0.12,
        0.2,
        0.04,
        "#5aa03a"
      ],
      [
        "p",
        [
          [
            -0.3,
            0
          ],
          [
            -0.18,
            -0.16
          ],
          [
            -0.06,
            0
          ]
        ],
        "#fff3a0"
      ],
      [
        "p",
        [
          [
            0.3,
            0
          ],
          [
            0.18,
            -0.16
          ],
          [
            0.06,
            0
          ]
        ],
        "#fff3a0"
      ],
      [
        "p",
        [
          [
            -0.28,
            0.16
          ],
          [
            0.28,
            0.16
          ],
          [
            0.1,
            0.34
          ],
          [
            -0.1,
            0.34
          ]
        ],
        "#fff3a0"
      ]
    ],
    scarf: [
      [
        "l",
        [
          -0.44,
          -0.24,
          0,
          0.1,
          0.44,
          -0.24
        ],
        0.2,
        "#e8384e"
      ],
      [
        "l",
        [
          0.1,
          -0.02,
          0.16,
          0.2,
          0.12,
          0.5
        ],
        0.2,
        "#e8384e"
      ],
      [
        "l",
        [
          0.04,
          0.24,
          0.14,
          0.26,
          0.22,
          0.24
        ],
        0.05,
        W
      ],
      [
        "l",
        [
          -0.36,
          -0.28,
          -0.3,
          -0.2,
          -0.28,
          -0.1
        ],
        0.05,
        W
      ],
      [
        "l",
        [
          0.36,
          -0.28,
          0.3,
          -0.2,
          0.28,
          -0.1
        ],
        0.05,
        W
      ]
    ],
    pie: [
      [
        "p",
        [
          [
            -0.5,
            0.08
          ],
          [
            0.5,
            0.08
          ],
          [
            0.36,
            0.46
          ],
          [
            -0.36,
            0.46
          ]
        ],
        "#e8ecf4"
      ],
      [
        "e",
        0,
        0.06,
        0.56,
        0.24,
        "#e8a04a"
      ],
      [
        "l",
        [
          -0.36,
          0.02,
          0,
          0.12,
          0.36,
          0.02
        ],
        0.05,
        "#b8641e"
      ],
      [
        "l",
        [
          -0.2,
          -0.1,
          0,
          0.1,
          0.2,
          0.2
        ],
        0.05,
        "#b8641e"
      ],
      [
        "k",
        [
          -0.14,
          -0.26,
          -0.24,
          -0.4,
          -0.12,
          -0.54
        ],
        0.05
      ],
      [
        "k",
        [
          0.14,
          -0.26,
          0.04,
          -0.4,
          0.16,
          -0.54
        ],
        0.05
      ]
    ],
    maskfox: [
      [
        "p",
        [
          [
            -0.52,
            -0.5
          ],
          [
            -0.14,
            -0.3
          ],
          [
            0.14,
            -0.3
          ],
          [
            0.52,
            -0.5
          ],
          [
            0.42,
            0.1
          ],
          [
            0,
            0.5
          ],
          [
            -0.42,
            0.1
          ]
        ],
        "#f0702e"
      ],
      [
        "p",
        [
          [
            -0.42,
            0.1
          ],
          [
            -0.1,
            0.06
          ],
          [
            0,
            0.5
          ]
        ],
        W
      ],
      [
        "p",
        [
          [
            0.42,
            0.1
          ],
          [
            0.1,
            0.06
          ],
          [
            0,
            0.5
          ]
        ],
        W
      ],
      [
        "d",
        -0.2,
        -0.08,
        0.08
      ],
      [
        "d",
        0.2,
        -0.08,
        0.08
      ],
      [
        "e",
        0,
        0.42,
        0.07,
        0.06,
        INK
      ]
    ],
    snowman: [
      [
        "e",
        0,
        0.28,
        0.34,
        0.3,
        W
      ],
      [
        "e",
        0,
        -0.16,
        0.25,
        0.24,
        W
      ],
      [
        "r",
        -0.28,
        -0.42,
        0.56,
        0.08,
        0.03,
        INK
      ],
      [
        "r",
        -0.17,
        -0.64,
        0.34,
        0.24,
        0.04,
        INK
      ],
      [
        "p",
        [
          [
            0,
            -0.16
          ],
          [
            0.28,
            -0.1
          ],
          [
            0,
            -0.06
          ]
        ],
        "#ff8a2a"
      ],
      [
        "d",
        -0.09,
        -0.24,
        0.04
      ],
      [
        "d",
        0.09,
        -0.24,
        0.04
      ],
      [
        "d",
        0,
        0.2,
        0.045
      ],
      [
        "d",
        0,
        0.36,
        0.045
      ]
    ],
    skates: [
      [
        "p",
        [
          [
            -0.3,
            -0.5
          ],
          [
            0.06,
            -0.5
          ],
          [
            0.06,
            0
          ],
          [
            0.44,
            0.1
          ],
          [
            0.44,
            0.28
          ],
          [
            -0.3,
            0.28
          ]
        ],
        "#4a9ae8"
      ],
      [
        "r",
        -0.42,
        0.42,
        0.98,
        0.09,
        0.04,
        "#d8e0f0"
      ],
      [
        "r",
        -0.22,
        0.28,
        0.08,
        0.16,
        0.02,
        "#8a94b0"
      ],
      [
        "r",
        0.24,
        0.28,
        0.08,
        0.16,
        0.02,
        "#8a94b0"
      ],
      [
        "r",
        -0.34,
        -0.56,
        0.44,
        0.14,
        0.05,
        W
      ]
    ],
    mug: [
      [
        "l",
        [
          0.28,
          -0.1,
          0.6,
          0.06,
          0.28,
          0.26
        ],
        0.09,
        "#e8384e"
      ],
      [
        "r",
        -0.36,
        -0.24,
        0.66,
        0.72,
        0.1,
        "#e8384e"
      ],
      [
        "e",
        -0.03,
        -0.24,
        0.33,
        0.1,
        "#6a3a22"
      ],
      [
        "s",
        -0.03,
        0.14,
        0.17,
        5,
        0.5,
        W
      ],
      [
        "k",
        [
          -0.14,
          -0.38,
          -0.22,
          -0.48,
          -0.12,
          -0.6
        ],
        0.05
      ],
      [
        "k",
        [
          0.1,
          -0.38,
          0.02,
          -0.48,
          0.12,
          -0.6
        ],
        0.05
      ]
    ],
    snowglobe: [
      [
        "e",
        0,
        -0.1,
        0.44,
        0.44,
        "#c4ecff"
      ],
      [
        "p",
        [
          [
            0,
            -0.4
          ],
          [
            0.2,
            0.02
          ],
          [
            -0.2,
            0.02
          ]
        ],
        "#4aa66a"
      ],
      [
        "e",
        0,
        0.16,
        0.32,
        0.1,
        W
      ],
      [
        "r",
        -0.38,
        0.26,
        0.76,
        0.26,
        0.07,
        "#e8384e"
      ],
      [
        "d",
        -0.24,
        -0.2,
        0.04,
        0.04,
        W
      ],
      [
        "d",
        0.26,
        -0.1,
        0.04,
        0.04,
        W
      ],
      [
        "d",
        0.18,
        -0.34,
        0.04,
        0.04,
        W
      ],
      [
        "h",
        -0.24,
        -0.32,
        0.07
      ]
    ],
    toadstool: [
      [
        "r",
        -0.14,
        -0.06,
        0.28,
        0.56,
        0.1,
        "#fff0dc"
      ],
      [
        "p",
        [
          [
            -0.54,
            0
          ],
          [
            -0.4,
            -0.36
          ],
          [
            0,
            -0.54
          ],
          [
            0.4,
            -0.36
          ],
          [
            0.54,
            0
          ]
        ],
        "#e8384e"
      ],
      [
        "d",
        -0.24,
        -0.2,
        0.09,
        0.09,
        W
      ],
      [
        "d",
        0.1,
        -0.34,
        0.09,
        0.09,
        W
      ],
      [
        "d",
        0.32,
        -0.12,
        0.08,
        0.08,
        W
      ]
    ],
    firefly: [
      [
        "e",
        -0.22,
        -0.2,
        0.26,
        0.14,
        "#d8f4ff",
        0.5
      ],
      [
        "e",
        0.22,
        -0.2,
        0.26,
        0.14,
        "#d8f4ff",
        -0.5
      ],
      [
        "e",
        0,
        0.24,
        0.2,
        0.3,
        "#eaff6a"
      ],
      [
        "e",
        0,
        -0.12,
        0.15,
        0.2,
        "#5a4a3a"
      ],
      [
        "e",
        0,
        -0.36,
        0.14,
        0.12,
        "#5a4a3a"
      ],
      [
        "d",
        -0.05,
        -0.38,
        0.035,
        0.035,
        W
      ],
      [
        "d",
        0.06,
        -0.38,
        0.035,
        0.035,
        W
      ]
    ],
    potion: [
      [
        "r",
        -0.12,
        -0.56,
        0.24,
        0.3,
        0.04,
        "#d8f4ff"
      ],
      [
        "e",
        0,
        0.12,
        0.38,
        0.38,
        "#a04af0"
      ],
      [
        "r",
        -0.16,
        -0.62,
        0.32,
        0.12,
        0.04,
        "#c98a52"
      ],
      [
        "d",
        -0.12,
        0.14,
        0.07,
        0.07,
        "#e8b8ff"
      ],
      [
        "d",
        0.1,
        0.26,
        0.05,
        0.05,
        "#e8b8ff"
      ],
      [
        "h",
        -0.18,
        -0.02,
        0.09
      ]
    ],
    fairyhouse: [
      [
        "r",
        -0.24,
        -0.04,
        0.48,
        0.52,
        0.1,
        "#fff0dc"
      ],
      [
        "p",
        [
          [
            -0.5,
            0.02
          ],
          [
            0,
            -0.6
          ],
          [
            0.5,
            0.02
          ]
        ],
        "#b06af0"
      ],
      [
        "r",
        -0.09,
        0.18,
        0.18,
        0.3,
        0.08,
        "#8a4a2a"
      ],
      [
        "e",
        0,
        -0.2,
        0.09,
        0.09,
        "#fff3a0"
      ],
      [
        "d",
        -0.24,
        -0.1,
        0.05,
        0.05,
        W
      ],
      [
        "d",
        0.24,
        -0.1,
        0.05,
        0.05,
        W
      ]
    ],
    lolly: [
      [
        "l",
        [
          0,
          0.6,
          0,
          0.3,
          0,
          0.1
        ],
        0.08,
        W
      ],
      [
        "e",
        0,
        -0.16,
        0.42,
        0.42,
        "#ff5a9a"
      ],
      [
        "e",
        0,
        -0.16,
        0.28,
        0.28,
        W
      ],
      [
        "e",
        0,
        -0.16,
        0.15,
        0.15,
        "#ff5a9a"
      ],
      [
        "h",
        -0.2,
        -0.36,
        0.08
      ]
    ],
    cupcake: [
      [
        "p",
        [
          [
            -0.36,
            0.08
          ],
          [
            0.36,
            0.08
          ],
          [
            0.26,
            0.52
          ],
          [
            -0.26,
            0.52
          ]
        ],
        "#46c8e8"
      ],
      [
        "e",
        0,
        0,
        0.44,
        0.18,
        "#ffb0d4"
      ],
      [
        "e",
        0,
        -0.18,
        0.32,
        0.17,
        "#ffb0d4"
      ],
      [
        "e",
        0,
        -0.34,
        0.18,
        0.13,
        "#ffb0d4"
      ],
      [
        "e",
        0,
        -0.5,
        0.1,
        0.1,
        "#e8384e"
      ]
    ],
    gumball: [
      [
        "e",
        0,
        -0.2,
        0.36,
        0.36,
        "#d8f4ff"
      ],
      [
        "d",
        -0.14,
        -0.12,
        0.09,
        0.09,
        "#e8384e"
      ],
      [
        "d",
        0.1,
        -0.08,
        0.09,
        0.09,
        G
      ],
      [
        "d",
        0,
        -0.3,
        0.09,
        0.09,
        "#5cc84a"
      ],
      [
        "d",
        0.2,
        -0.26,
        0.08,
        0.08,
        "#4a9ae8"
      ],
      [
        "r",
        -0.28,
        0.12,
        0.56,
        0.44,
        0.08,
        "#e8384e"
      ],
      [
        "r",
        -0.09,
        0.24,
        0.18,
        0.18,
        0.04,
        W
      ]
    ],
    crownjewel: [
      [
        "p",
        [
          [
            -0.5,
            0.3
          ],
          [
            -0.56,
            -0.3
          ],
          [
            -0.26,
            -0.04
          ],
          [
            0,
            -0.5
          ],
          [
            0.26,
            -0.04
          ],
          [
            0.56,
            -0.3
          ],
          [
            0.5,
            0.3
          ]
        ],
        G
      ],
      [
        "r",
        -0.5,
        0.22,
        1,
        0.2,
        0.05,
        "#e0981e"
      ],
      [
        "e",
        0,
        0.02,
        0.12,
        0.14,
        "#e8384e"
      ],
      [
        "d",
        -0.3,
        0.32,
        0.05,
        0.05,
        "#46c8e8"
      ],
      [
        "d",
        0.3,
        0.32,
        0.05,
        0.05,
        "#46c8e8"
      ]
    ]
  };
  var drawFind = (c, id) => parts(c, FINDS[id] || FINDS.goldnut);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/render/view.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/render/loot.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/ui/pads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/render/ground.js
  var rnd = (i, k = 1) => {
    const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  function fit(z, zoom, [x0, y0, x1, y1], turn = true, p = pads(z)) {
    const W3 = z.w - p.l - p.r, H2 = z.h - p.t - p.b, bw = x1 - x0, bh = y1 - y0, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    z.turned = turn && Math.min(W3 / bh, H2 / bw) > Math.min(W3 / bw, H2 / bh);
    z.s = (z.turned ? Math.min(W3 / bh, H2 / bw) : Math.min(W3 / bw, H2 / bh)) * zoom;
    if (z.turned) {
      z.cx = p.l + W3 / 2 - my * z.s;
      z.cy = p.t + H2 / 2 + mx * z.s;
    } else {
      z.cx = p.l + W3 / 2 - mx * z.s;
      z.cy = p.t + H2 / 2 - my * z.s;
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/render/renderer.js
  var W2 = GRID.w;
  var H = GRID.h;
  var HX = GRID.hx + 0.5;
  var HY = GRID.hy + 0.5;
  var ART = /* @__PURE__ */ new Set([
    "farm",
    "sling",
    "rocket",
    "ice"
  ]);
  function createRenderer(canvas) {
    const v = createView(canvas, (z, zoom) => fit(z, zoom, [
      -0.55,
      -1.3,
      W2 + 0.55,
      H + 1.25
    ]), () => ground?.clear()), { c, size, at } = v, ground = createGround(v, canvas), loot = createLoot(v, drawCoin);
    let ouch = 0, toss = 0, cheer = 0, fly = [], born = /* @__PURE__ */ new Map();
    function tree(q, x, y, r, P, k) {
      const u = size.turned ? [
        y,
        x
      ] : [
        x,
        y
      ];
      q.save();
      q.translate(x, y);
      if (size.turned) q.rotate(Math.PI / 2);
      rr(q, -r * 0.14, 0, r * 0.28, r * 0.75, r * 0.1);
      paint(q, P.trunk, INK, 0.05);
      for (const [dx, dy, s2, i] of [
        [
          0,
          -0.15,
          0.95,
          1
        ],
        [
          -0.1,
          -0.35,
          0.74,
          0
        ]
      ]) {
        ell(q, dx * r, dy * r, r * s2, r * s2 * 0.86);
        if (i) paint(q, P.wood[1], INK, 0.05);
        else {
          q.fillStyle = P.wood[0];
          q.fill();
        }
      }
      if (k > 0.45) for (let i = 0; i < 3; i++) {
        ell(q, (rnd(u[0] * 9 + i, 3) - 0.5) * r * 1.2, (rnd(u[1] * 7 + i, 4) - 0.8) * r * 0.9, r * 0.11);
        q.fillStyle = P.fruit;
        q.fill();
      }
      q.restore();
    }
    function paintGround(q, id) {
      const P = WORLD[id];
      ground.field(q, () => {
        q.fillStyle = P.wood[1];
        q.fillRect(-30, -30, 70, 70);
        rr(q, -1.25, -2.1, W2 + 2.5, H + 4.2, 1.5);
        q.fillStyle = P.ground;
        q.fill();
        for (let i = 0; i < 46; i++) {
          q.fillStyle = P.spot;
          ell(q, -1 + rnd(i, 1) * 7, -1.8 + rnd(i, 2) * 10.6, 0.1 + rnd(i, 3) * 0.24, 0.06 + rnd(i, 4) * 0.12);
          q.fill();
        }
        q.strokeStyle = P.path;
        q.lineCap = "round";
        q.lineWidth = 0.34;
        for (const [a, b, d, e] of [
          [
            HX,
            HY,
            HX,
            -2.2
          ],
          [
            HX,
            HY,
            HX,
            H + 2.2
          ],
          [
            HX,
            HY,
            -1.4,
            HY
          ],
          [
            HX,
            HY,
            W2 + 1.4,
            HY
          ]
        ]) {
          q.beginPath();
          q.moveTo(a, b);
          q.lineTo(d, e);
          q.stroke();
        }
        ell(q, HX, HY, 0.74);
        q.fillStyle = P.path;
        q.fill();
        const ring = [];
        for (let i = 0; i < 90; i++) ring.push([
          -9 + rnd(i, 11) * 23,
          -10 + rnd(i, 12) * 27,
          0.7 + rnd(i, 13) * 0.5
        ]);
        for (let i = 0; i < 8; i++) {
          ring.push([
            -1.75 - rnd(i, 14) * 0.3,
            -2 + i * 1.6,
            0.62
          ], [
            W2 + 1.75 + rnd(i, 15) * 0.3,
            -2 + i * 1.6,
            0.62
          ]);
        }
        for (let i = 0; i < 6; i++) ring.push([
          -0.6 + i * 1.25,
          -2.8,
          0.66
        ], [
          -0.6 + i * 1.25,
          H + 2.8,
          0.66
        ]);
        for (const [i, [x, y, r]] of ring.filter(([x2, y2, r2]) => x2 < -1.2 - r2 * 0.6 || x2 > W2 + 1.2 + r2 * 0.6 || y2 < -2.1 - r2 * 0.6 || y2 > H + 2.1 + r2 * 0.6).sort((a, b) => size.turned ? b[0] - a[0] : a[1] - b[1]).entries()) tree(q, x, y, r, P, rnd(i, 16));
      });
    }
    function plots(run, o, P) {
      const n = run.open(), t2 = o.time, poor = run.gold < run.price(run.sel) || run.phase === "over", drag = o.drag;
      PLOTS.forEach(([x, y], i) => {
        const open = i < n;
        if (!open && i >= n + 6) return;
        const b = born.get(i) ?? (open ? 1 : 0), k = open ? Math.min(1, b + v.dt * 3) : 0;
        born.set(i, k);
        at(x + 0.5, y + 0.5, () => {
          if (!open) {
            c.globalAlpha = 0.5;
            rr(c, -0.4, -0.4, 0.8, 0.8, 0.18);
            c.setLineDash([
              0.12,
              0.1
            ]);
            paint(c, null, P.plot, 0.045);
            c.setLineDash([]);
            c.globalAlpha = 1;
            return;
          }
          const z = 0.4 + 0.6 * (k < 1 ? Math.sin(k * Math.PI * 0.75) * 1.4 : 1);
          c.scale(z, z);
          rr(c, -0.46, -0.46, 0.92, 0.92, 0.2);
          c.fillStyle = P.plot;
          c.fill();
          rr(c, -0.42, -0.44, 0.84, 0.82, 0.17);
          c.fillStyle = "rgba(255,255,255,0.22)";
          c.fill();
          if (!run.at(x, y) && (drag || !poor)) {
            const q = 1 + Math.sin(t2 * 4 + x + y) * 0.07;
            c.scale(q, q);
            c.globalAlpha = 0.6;
            rr(c, -0.05, -0.17, 0.1, 0.34, 0.04);
            c.fillStyle = "#fff";
            c.fill();
            rr(c, -0.17, -0.05, 0.34, 0.1, 0.04);
            c.fill();
            c.globalAlpha = 1;
          }
        });
      });
    }
    function house(run, h, o, held) {
      const t2 = o.time, sel = o.drag?.h || o.sel, twin = sel && run.match(sel, h), M = run.maxHp(h), sh = clamp(1 - (h.t - (h.shot ?? -9)) / 0.25, 0, 1);
      let k = 0.92 + h.lv * 0.012;
      if (twin) {
        c.save();
        c.rotate(t2);
        c.globalAlpha = 0.85;
        star(c, 0, 0, 0.72 + Math.sin(t2 * 7) * 0.05, 10, 0.7);
        c.fillStyle = "#fff6a0";
        c.fill();
        c.restore();
        c.globalAlpha = 1;
        k *= 1 + Math.abs(Math.sin(t2 * 6)) * 0.08;
      } else if (o.sel === h) {
        rr(c, -0.48, -0.48, 0.96, 0.96, 0.2);
        c.setLineDash([
          0.16,
          0.1
        ]);
        c.lineDashOffset = -t2;
        paint(c, null, "#fff", 0.08);
        c.setLineDash([]);
      }
      c.save();
      c.translate(h.lit > 0.7 ? Math.sin(t2 * 60) * 0.035 : 0, 0.4 - (held ? 0.3 : 0));
      c.scale(k * (1 + h.pop * 0.22), k * (1 - h.pop * 0.2 + sh * 0.04));
      c.translate(0, -0.4);
      drawHouse(c, h.kind, h.lv, {
        t: t2 + h.id,
        shot: sh
      });
      c.restore();
      drawBadge(c, h.lv, 0.32, 0.33 - (held ? 0.3 : 0));
      lifeBar(c, h.hp / M, -0.66, 0.66);
    }
    function world(run, o) {
      const id = WORLDS[worldOf(run.level, WORLDS.length)], P = WORLD[id], t2 = o.time;
      v.shake(o.shake);
      ground.draw(id, (q) => paintGround(q, id));
      ouch = Math.max(0, ouch - v.dt * 1.4);
      toss = Math.max(0, toss - v.dt * 4);
      cheer = Math.max(0, cheer - v.dt);
      plots(run, o, P);
      const S2 = o.drag?.h || o.sel;
      if (S2 && HOUSES[S2.kind].range) {
        const x = o.drag ? o.drag.x : S2.x + 0.5, y = o.drag ? o.drag.y : S2.y + 0.5;
        at(x, y, () => {
          ell(c, 0, 0, run.range(S2));
          c.fillStyle = "rgba(255,255,255,0.16)";
          c.fill();
          c.setLineDash([
            0.2,
            0.14
          ]);
          paint(c, null, "rgba(255,255,255,0.8)", 0.045);
          c.setLineDash([]);
        });
      }
      if (o.cursor?.on) at(o.cursor.x + 0.5, o.cursor.y + 0.5, () => {
        rr(c, -0.5, -0.5, 1, 1, 0.2);
        c.setLineDash([
          0.16,
          0.1
        ]);
        c.lineDashOffset = -t2;
        paint(c, null, "#fff", 0.09);
        c.setLineDash([]);
      });
      const list = [
        {
          x: HX,
          y: HY,
          hall: 1
        },
        ...run.houses.filter((h) => h !== o.drag?.h).map((h) => ({
          x: h.x + 0.5,
          y: h.y + 0.5,
          h
        })),
        ...run.foes.map((f) => ({
          x: f.x,
          y: f.y,
          f
        }))
      ].map((q) => ({
        ...q,
        z: v.toScreen(q.x, q.y).y + (q.f ? q.f.kind === "kite" ? 60 : 3 : 0)
      })).sort((a, b) => a.z - b.z);
      const near = run.foes.reduce((m, f) => Math.min(m, Math.hypot(f.x - HX, f.y - HY)), 9), mood = run.phase === "over" || ouch > 0 ? "dizzy" : run.phase === "clear" || cheer > 0 ? "happy" : near < 1.5 ? "scared" : "";
      for (const q of list) at(q.x, q.y, () => {
        if (q.h) return house(run, q.h, o);
        if (q.f) {
          const f = q.f, face = size.turned ? Math.abs(f.y - HY) > 0.3 ? Math.sign(HY - f.y) * (f.loot > 0 ? 1 : 1) : 1 : f.face;
          c.save();
          c.scale(face || 1, 1);
          drawRaider(c, f.kind, {
            t: f.t,
            lit: f.lit,
            slow: f.slow,
            bag: f.loot > 0
          });
          c.restore();
          lifeBar(c, f.hp / f.max, f.kind === "boss" ? -1.35 : f.kind === "kite" ? -1.05 : f.kind === "badger" ? -0.68 : -0.62, f.kind === "boss" ? 1.3 : 0.6);
          return;
        }
        c.save();
        c.translate(ouch > 0 ? Math.sin(ouch * 60) * 0.05 : 0, 0);
        c.scale(1.12, 1.12);
        drawHall(c, run.rank, t2);
        c.restore();
        c.save();
        c.translate(0, -0.36);
        c.scale(0.62, 0.62);
        drawHamster(c, {
          look: v.look,
          t: t2,
          mood,
          wave: mood === "happy" ? 1 : 0,
          toss,
          cheeks: Math.min(1, run.rank / 6 + 0.2)
        });
        c.restore();
      });
      for (const s2 of run.shots) {
        const u = Math.min(1, s2.t / s2.dur), lift = Math.sin(u * Math.PI) * (s2.kind === "rocket" ? 1.1 : 0.5);
        at(s2.x, s2.y, () => {
          c.fillStyle = "rgba(40,20,50,0.2)";
          ell(c, 0, 0.12, 0.1, 0.05);
          c.fill();
          c.translate(0, -lift);
          if (s2.kind === "rocket") {
            const a = v.toScreen(s2.x0, s2.y0), b = v.toScreen(s2.tx ?? s2.x, s2.ty ?? s2.y);
            c.rotate(Math.atan2(b.y - a.y, b.x - a.x) + (u - 0.5) * 1.1 * Math.sign(b.x - a.x || 1));
            poly(c, [
              [
                0.26,
                0
              ],
              [
                -0.1,
                -0.13
              ],
              [
                -0.1,
                0.13
              ]
            ]);
            paint(c, "#ff9a2e", INK, 0.05);
            for (let i = 0; i < 3; i++) {
              ell(c, -0.18 - i * 0.12, Math.sin(t2 * 40 + i) * 0.04, 0.09 - i * 0.02);
              c.fillStyle = i ? "#ff6a2a" : "#ffe14a";
              c.fill();
            }
          } else if (s2.kind === "nut") {
            c.rotate(t2 * 14);
            c.scale(1.25, 1.25);
            drawNut(c);
          } else {
            ell(c, 0, 0, 0.085 + s2.lv * 8e-3);
            paint(c, LEVEL[Math.min(9, s2.lv)], INK, 0.04);
          }
        });
      }
      for (const f of fly) {
        const u = f.t / 0.22;
        at(f.x + (f.tx - f.x) * u, f.y + (f.ty - f.y) * u, () => {
          c.globalAlpha = 1 - u * 0.4;
          c.scale(1 - u * 0.4, 1 - u * 0.4);
          drawHouse(c, f.kind, f.lv, {
            t: t2
          });
          c.globalAlpha = 1;
        });
      }
      fly = fly.filter((f) => (f.t += v.dt) < 0.22);
      if (o.drag) {
        const col = TRAILS[v.look.trail] || TRAILS.crumb;
        for (let i = 0; i < 5; i++) {
          const u = (t2 * 1.6 + i / 5) % 1;
          at(o.drag.x + Math.sin(i * 2.4 + t2 * 3) * 0.3, o.drag.y + 0.2 + u * 0.4, () => {
            c.globalAlpha = 1 - u;
            star(c, 0, 0, 0.09, 5, 0.5);
            c.fillStyle = col[i % col.length];
            c.fill();
            c.globalAlpha = 1;
          });
        }
        at(o.drag.x, o.drag.y - (size.turned ? 0 : 0.15), () => house(run, o.drag.h, o, true), 1.16);
      }
      loot.gift(run.gift, RUN.build.gift.life, t2);
      drift(v, t2, P.air, 18, P.drift);
    }
    function title(time) {
      if (!size.w) return;
      const old = {
        cx: size.cx,
        cy: size.cy,
        s: size.s
      };
      if (size.w > size.h * 1.15) {
        const s2 = Math.min(size.h / 6.6, size.w * 0.47 / 8), q = v.toScreen(2.5, 3.5), z = size.s;
        Object.assign(size, {
          s: s2,
          cx: size.w * 0.27 + (size.cx - q.x) * s2 / z,
          cy: size.h * 0.53 + (size.cy - q.y) * s2 / z
        });
      }
      v.begin(time);
      ground.draw("title", (q) => paintGround(q, "sunny"));
      const L = [
        ...size.turned ? [
          [
            "farm",
            0,
            0,
            3
          ],
          [
            "sling",
            4,
            0,
            1
          ],
          [
            "farm",
            1,
            0,
            1
          ],
          [
            "ice",
            3,
            0,
            0
          ]
        ] : [],
        [
          "ice",
          1,
          5,
          2
        ],
        [
          "rocket",
          3,
          5,
          4
        ],
        [
          "farm",
          0,
          6,
          0
        ],
        [
          "sling",
          4,
          6,
          2
        ],
        [
          "farm",
          4,
          3,
          2
        ],
        [
          "rocket",
          0,
          3,
          1
        ],
        [
          "sling",
          2,
          5,
          0
        ]
      ].map(([kind, x, y, lv], i) => ({
        kind,
        x,
        y,
        lv,
        id: i
      })).sort((a, b) => v.toScreen(a.x, a.y).y - v.toScreen(b.x, b.y).y);
      for (const h of L) at(h.x + 0.5, h.y + 0.5, () => {
        drawHouse(c, h.kind, h.lv, {
          t: time + h.id
        });
        drawBadge(c, h.lv);
      });
      const p = v.toScreen(HX, size.turned ? 2.2 : HY + 0.35);
      c.save();
      c.translate(p.x, p.y + (size.turned ? size.s * 0.9 : 0));
      c.scale(size.s * 1.7, size.s * 1.7);
      c.save();
      c.translate(0, -0.1);
      drawHall(c, 4, time);
      c.restore();
      c.translate(0, -0.42);
      c.scale(0.78, 0.78);
      drawHamster(c, {
        look: v.look,
        t: time,
        mood: "happy",
        wave: time % 4 < 1.5 ? 1 : 0,
        cheeks: 0.7
      });
      c.restore();
      drift(v, time, "#fff8d0", 18);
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
        fly = [];
        born.clear();
        ouch = toss = cheer = 0;
      },
      loot: loot.add,
      toss() {
        toss = 1;
      },
      cheer() {
        cheer = 1;
      },
      join(e) {
        fly.push({
          x: e.fx,
          y: e.fy,
          tx: e.x,
          ty: e.y,
          kind: e.kind,
          lv: e.lv - 1,
          t: 0
        });
      },
      icon: (kind) => v.icon((g) => DRAW[kind](g), kind === "boss" ? 2.3 : kind === "badger" ? 1.4 : kind === "rat" ? 1.05 : 1.35, ART.has(kind) ? 0.6 : kind === "kite" ? 0.72 : 0.6),
      portrait(cv, look, time = 0, mood = "") {
        const big = cv.classList.contains("mirror");
        v.onCanvas(cv, (g) => {
          if (big) {
            const tr = TRAILS[look.trail] || TRAILS.crumb;
            for (let i = 0; i < 9; i++) {
              const u = (time * 0.6 + i / 9) % 1;
              star(g, Math.cos(i * 2.4) * (0.6 + u * 0.35), -0.5 + Math.sin(i * 2.4) * 0.5 - u * 0.2, 0.08 * (1 - u * 0.5), 5, 0.5);
              g.globalAlpha = 1 - u;
              g.fillStyle = tr[i % tr.length];
              g.fill();
            }
            g.globalAlpha = 1;
          }
          drawHamster(g, {
            look,
            t: time,
            mood: mood === "sad" ? "dizzy" : mood || "happy",
            cheeks: 0.6
          });
        }, big ? 2.1 : 1.8, 0.86);
      },
      albumIcon: (cv, id, known) => v.album(cv, (g) => drawFind(g, id), known)
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/render/particles.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/audio/band.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/audio/song.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/audio/music.js
  var createMusic = (a) => createSong(a, {
    tunes: [
      [
        [
          0,
          67,
          2
        ],
        [
          2,
          72,
          2
        ],
        [
          4,
          76,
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
          3
        ],
        [
          11,
          76,
          1
        ],
        [
          12,
          77,
          4
        ],
        [
          16,
          76,
          2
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
          74,
          6
        ],
        [
          32,
          67,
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
          79,
          2
        ],
        [
          40,
          77,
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
          71,
          2
        ],
        [
          50,
          74,
          2
        ],
        [
          52,
          77,
          2
        ],
        [
          54,
          76,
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
          72,
          1
        ],
        [
          2,
          72,
          1
        ],
        [
          4,
          76,
          2
        ],
        [
          6,
          79,
          2
        ],
        [
          8,
          81,
          3
        ],
        [
          11,
          79,
          1
        ],
        [
          12,
          76,
          4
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
          76,
          2
        ],
        [
          22,
          74,
          2
        ],
        [
          24,
          72,
          3
        ],
        [
          27,
          71,
          1
        ],
        [
          28,
          67,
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
          77,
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
          72,
          2
        ],
        [
          44,
          71,
          4
        ],
        [
          48,
          67,
          1
        ],
        [
          50,
          71,
          1
        ],
        [
          52,
          74,
          2
        ],
        [
          54,
          77,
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
      50,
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
        62,
        65,
        69,
        74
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
        bpm: 112
      },
      {
        key: -3,
        tune: 1,
        bpm: 116
      },
      {
        key: 4,
        tune: 0,
        bpm: 114
      },
      {
        key: -5,
        tune: 1,
        bpm: 110
      },
      {
        key: 2,
        tune: 1,
        bpm: 124
      }
    ],
    wave: "triangle",
    arp: "square",
    beat: [
      0,
      6,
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
    soft: 0.55
  });

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/audio/sfx-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/audio/sfx-action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/audio/sfx-build.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/audio/sfx.js
  function createSfx(a) {
    const { go, T: T2, N, arp, base, kick: kick2 } = buildKit(a);
    return {
      ...base,
      merge: (n) => go("merge", 0.04, (o, t2) => {
        const b = 60 + Math.min(16, n * 2);
        arp(o, t2, [
          b,
          b + 4,
          b + 7,
          b + 12
        ], 0.05, "triangle", 0.24, 0.2);
        kick2(o, t2, 0.6);
        N(o, t2, {
          type: "bandpass",
          from: 1800,
          to: 500,
          dur: 0.09,
          vol: 0.24
        });
      }),
      place: () => go("place", 0.05, (o, t2) => {
        T2(o, t2, {
          type: "triangle",
          from: 420,
          to: 300,
          dur: 0.05,
          vol: 0.2
        });
        N(o, t2, {
          type: "lowpass",
          from: 900,
          to: 400,
          dur: 0.05,
          vol: 0.18
        });
      }),
      toss: () => go("toss", 0.05, (o, t2) => T2(o, t2, {
        type: "sine",
        from: 380,
        to: 900,
        dur: 0.09,
        vol: 0.17
      })),
      knock: () => go("knock", 0.05, (o, t2) => {
        T2(o, t2, {
          type: "triangle",
          from: 820,
          to: 420,
          dur: 0.05,
          vol: 0.28
        });
        N(o, t2, {
          type: "bandpass",
          from: 1600,
          to: 900,
          dur: 0.03,
          vol: 0.2
        });
      }),
      shot: (k) => go("shot", 0.07, (o, t2) => {
        if (k === "rocket") N(o, t2, {
          type: "bandpass",
          from: 600,
          to: 2600,
          dur: 0.24,
          vol: 0.14
        });
        else T2(o, t2, {
          type: "triangle",
          from: 640,
          to: 260,
          dur: 0.06,
          vol: 0.1
        });
      }),
      chill: () => go("chill", 0.3, (o, t2) => {
        N(o, t2, {
          type: "highpass",
          from: 5200,
          to: 3e3,
          dur: 0.24,
          vol: 0.07
        });
        arp(o, t2, [
          96,
          91
        ], 0.05, "sine", 0.05, 0.12);
      }),
      boom: () => go("boom", 0.09, (o, t2) => {
        kick2(o, t2, 0.9);
        N(o, t2, {
          type: "lowpass",
          from: 1300,
          to: 200,
          dur: 0.24,
          vol: 0.32
        });
      }),
      steal: () => go("steal", 0.2, (o, t2) => arp(o, t2, [
        79,
        74,
        70,
        65
      ], 0.06, "square", 0.12, 0.1)),
      call: () => go("call", 0.4, (o, t2) => {
        for (const i of [
          0,
          1,
          2
        ]) T2(o, t2 + i * 0.12, {
          type: "sawtooth",
          from: 330,
          to: 470,
          dur: 0.09,
          vol: 0.12
        });
      }),
      munch: () => go("munch", 0.2, (o, t2) => {
        for (let i = 0; i < 2; i++) N(o, t2 + i * 0.08, {
          type: "bandpass",
          from: 1500,
          to: 900,
          dur: 0.05,
          vol: 0.17
        });
      }),
      lost: () => go("lost", 0.12, (o, t2) => {
        T2(o, t2, {
          type: "sawtooth",
          from: 260,
          to: 90,
          dur: 0.24,
          vol: 0.14
        });
        N(o, t2, {
          type: "lowpass",
          from: 1100,
          to: 200,
          dur: 0.24,
          vol: 0.3
        });
      })
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/input/input.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/ui/icons-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/ui/icons-build.js
  var buildIcons = (K2) => {
    const s2 = `stroke="${K2}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
    return {
      purse: svg(`<path fill="#c98a52" ${s2} d="M8 7c-5 4-6.500 14 0 14.500h8c6.500-.5 5-10.500 0-14.500z"/><path fill="#e8b070" ${s2} d="M8.500 2.500l3.500 1.500 3.500-1.500L14.500 7h-5z"/><circle cx="12" cy="14.500" r="4" fill="#ffd23f" ${s2}/><path fill="none" ${s2} d="M12 12.700v3.600"/>`),
      spark: svg(`<path fill="#ff7a3a" ${s2} d="M12 1.500c1 4 6.500 6 6.500 12.500a6.500 6.500 0 0 1-13 0c0-3 1.500-4.500 2.500-6 .5 1.500 1 2.500 2 3 .5-3.500 0-6 2-9.500z"/><path fill="#ffe14a" d="M12 11c.8 2 3 3 3 5.500a3 3 0 0 1-6 0c0-2 2-3 3-5.500z"/>`),
      luck: svg(`<path fill="#ff4f86" ${s2} d="M4 11h16v10H4z"/><path fill="#ff7aa8" ${s2} d="M3 7h18v4.500H3z"/><path fill="#ffe14a" ${s2} d="M10.300 7h3.400v14h-3.400z"/><path fill="#ffe14a" ${s2} d="M12 7C9 7 6.500 5.500 7 3.700S11 3.500 12 7c1-3.500 4.500-5.100 5-3.300S15 7 12 7z"/>`)
    };
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/ui/icons.js
  var K = "#33203a";
  var s = `stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  var HEART = svg(`<path fill="#ff4a5f" ${s} d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/><path fill="#ffc0cc" d="M5 8a2.500 2.500 0 0 1 3-2.500c-1.500.6-1.800 1.600-1.600 3z"/>`);
  var ICONS = {
    ...kitIcons(K),
    ...buildIcons(K),
    heart: HEART,
    money: svg(`<circle cx="12" cy="12" r="9.500" fill="#ffd23f" ${s}/><circle cx="12" cy="12" r="6.300" fill="#ffb81e"/><path fill="#fff3a0" d="M12 7.500l3.500 5L12 16.500 8.500 12.500z"/>`),
    rival: svg(`<circle cx="6" cy="6" r="3" fill="#a8acc0" ${s}/><circle cx="18" cy="6" r="3" fill="#a8acc0" ${s}/><ellipse cx="12" cy="13" rx="9.500" ry="8.500" fill="#a8acc0" ${s}/><ellipse cx="7" cy="16" rx="4" ry="3.400" fill="#fff"/><ellipse cx="17" cy="16" rx="4" ry="3.400" fill="#fff"/><circle cx="8.500" cy="11" r="1.300" fill="${K}"/><circle cx="15.500" cy="11" r="1.300" fill="${K}"/><path fill="${K}" d="M10.500 14h3L12 15.800zM7 4h10l-1-3H8z"/>`),
    wave: svg('<path fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" d="M4 21V3M4 4h14l-3.500 4L18 12H4"/>'),
    nuts: svg(`<path fill="#c8803a" ${s} d="M5 10h14c0 7-4 11-7 12-3-1-7-5-7-12z"/><path fill="#7a4426" ${s} d="M3 10c0-5 4-7 9-7s9 2 9 7c-6 2-12 2-18 0z"/><path fill="none" ${s} d="M12 3V1"/>`),
    mortar: svg(`<path fill="#e8604a" ${s} d="M2 12h9v5H2zM13 12h9v5h-9zM7 17h10v5H7zM7 7h10v5H7z"/><path fill="none" stroke="#ffc0b0" stroke-width="1.400" stroke-linecap="round" d="M9 9h4M4 14h3M15 14h3"/>`),
    thatch: svg(`<path fill="#ffd23f" ${s} d="M2 13L12 3l10 10-3 1-2-1-2 2-3-2-3 2-2-2-2 1z"/><path fill="#fff0d0" ${s} d="M5 14v7h14v-7l-2-1-2 2-3-2-3 2-2-2z"/><path fill="#8a4a2a" ${s} d="M10 21v-4h4v4z"/>`),
    harvest: svg(`<path fill="none" stroke="#c98a2a" stroke-width="2" stroke-linecap="round" d="M12 22V6"/><g fill="#ffd23f" ${s}><ellipse cx="12" cy="4.500" rx="2" ry="3"/><ellipse cx="8" cy="8.500" rx="2" ry="3.200" transform="rotate(-35 8 8.500)"/><ellipse cx="16" cy="8.500" rx="2" ry="3.200" transform="rotate(35 16 8.500)"/><ellipse cx="8" cy="14" rx="2" ry="3.200" transform="rotate(-35 8 14)"/><ellipse cx="16" cy="14" rx="2" ry="3.200" transform="rotate(35 16 14)"/></g>`),
    lucky: svg(`<path fill="#fff0d0" ${s} d="M4 11h16v11H4z"/><path fill="#b06af0" ${s} d="M2 11l10-8 10 8z"/><path fill="#ffd23f" ${s} d="M12 12l1.500 3 3.300.4-2.400 2.200.6 3.300-3-1.600-3 1.600.6-3.300-2.400-2.200 3.300-.4z"/>`)
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/ui/meta-screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/ui/screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/ui/notices.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/ui/hud-base.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/build.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/ui/build-hud.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/ui/gauge.js
  var gauge = buildGauge((run) => run.kinds().map((id) => ({
    id,
    price: run.price(id),
    on: run.sel === id,
    off: run.gold < run.price(id),
    draw: (c) => drawHouse(c, id, 0, {
      t: 0.5
    }),
    unit: 1.3,
    cy: 0.62
  })));

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/ui/hud.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/core/sim.js
  var HALL = {
    x: GRID.hx + 0.5,
    y: GRID.hy + 0.5
  };
  function createRun(opts = {}) {
    const kit = createBuild(opts, RUN, {
      start,
      tick,
      revive,
      spot,
      bonus,
      rank: () => emit("land", {
        n: run.open()
      })
    }), { run, rng, extra, emit, lv, add } = kit;
    let id = 1, queue = [], spawnT = 0, side2 = 0;
    Object.assign(run, {
      houses: [],
      foes: [],
      shots: [],
      boss: null,
      sel: "farm",
      bought: {},
      nutT: 0
    });
    run.open = () => OPEN[Math.min(OPEN.length - 1, run.rank)];
    run.isOpen = (x, y) => {
      const i = PLOTS.findIndex((p) => p[0] === x && p[1] === y);
      return i >= 0 && i < run.open();
    };
    run.at = (x, y) => run.houses.find((h) => h.x === x && h.y === y);
    run.kinds = () => KINDS.filter((k) => HOUSES[k].from <= run.level);
    run.price = (k) => Math.round(HOUSES[k].cost * UP.price ** (run.bought[k] || 0));
    run.maxHp = (h) => HOUSES[h.kind].hp * UP.hp ** h.lv * (1 + 0.35 * lv("thatch"));
    run.power = (h) => (HOUSES[h.kind].dmg || 0) * UP.dmg ** h.lv * (1 + 0.18 * lv("mortar"));
    run.pays = (h) => (HOUSES[h.kind].pay || 0) * UP.pay ** h.lv * (1 + 0.2 * lv("harvest"));
    run.range = (h) => HOUSES[h.kind].range + UP.range * h.lv;
    run.nut = () => NUT.dmg * WAVES.hp(run.level) ** 0.86 * (1 + 0.4 * lv("nuts"));
    const mid = (h) => ({
      x: h.x + 0.5,
      y: h.y + 0.5
    });
    function start(n) {
      const isBoss = n % WAVES.boss === 0, pool = Object.keys(FOES).filter((k) => FOES[k].from <= n), fresh = Object.keys(FOES).find((k) => FOES[k].from === n), house = KINDS.find((k) => HOUSES[k].from === n);
      queue = [];
      const count = Math.round(WAVES.count(n) * (isBoss ? 0.7 : 1));
      for (let i = 0; i < count; i++) {
        let k = pool[Math.floor(rng.next() ** 1.35 * pool.length)];
        if (fresh && (i === 1 || i === 4)) k = fresh;
        if (k === "badger" && rng.next() < 0.45) k = "weasel";
        queue.push(k);
        if (k === "rat") queue.push("rat", "rat");
      }
      side2 = Math.floor(rng.next() * 4);
      spawnT = 0.2;
      emit("wave", {
        n,
        boss: isBoss
      });
      if (isBoss) {
        run.boss = foe("boss", FOES.boss.hp * WAVES.hp(n) * WAVES.bossHp(n / WAVES.boss));
        run.boss.callT = 5;
        emit("bossin", {
          kind: "boss"
        });
      }
      if (fresh) emit("spawn", {
        kind: fresh
      });
      if (house && n > 1) emit("spawn", {
        kind: house
      });
    }
    function foe(kind, hp0 = 0) {
      const F = FOES[kind], e = GRID.edge, q = rng.next();
      if (rng.next() < 0.3) side2 = Math.floor(rng.next() * 4);
      const s2 = side2 % 4, x = s2 === 0 || s2 === 2 ? q * GRID.w : s2 === 1 ? GRID.w + 0.8 : -0.8, y = s2 === 0 ? -e : s2 === 2 ? GRID.h + e : q * GRID.h, hp = hp0 || F.hp * WAVES.hp(run.level) * (run.tutorial && run.level === 1 ? 0.7 : 1);
      const f = {
        id: id++,
        kind,
        x,
        y,
        hp,
        max: hp,
        v: F.v * rng.range(0.92, 1.08),
        slow: 0,
        lit: 0,
        t: rng.next() * 9,
        loot: 0,
        face: 1,
        hitT: 0
      };
      run.foes.push(f);
      return f;
    }
    function spot() {
      const free = PLOTS.slice(0, run.open()).filter(([x, y]) => !run.at(x, y));
      if (free.length && extra.next() < 0.5) {
        const p = free[Math.floor(extra.next() * free.length)];
        return {
          x: p[0] + 0.5,
          y: p[1] + 0.5
        };
      }
      return {
        x: 0.6 + extra.next() * 3.8,
        y: extra.next() < 0.5 ? -0.8 : GRID.h + 0.8
      };
    }
    function bonus() {
      const h = [
        ...run.houses
      ].filter((x) => x.lv < UP.max).sort((a, b) => a.lv - b.lv)[0];
      if (!h) return null;
      h.lv++;
      h.hp = run.maxHp(h);
      h.pop = 1;
      emit("grow", {
        ...mid(h),
        kind: h.kind,
        lv: h.lv
      });
      return "house";
    }
    run.build = (x, y, kind = run.sel) => {
      if (!kit.can() || !run.isOpen(x, y) || run.at(x, y) || !run.kinds().includes(kind)) return false;
      const cost = run.price(kind);
      if (!kit.pay(cost)) return false;
      const luck = rng.next(), p = UP.lucky * (1 + 0.6 * lv("lucky")), h = {
        id: id++,
        kind,
        x,
        y,
        lv: luck < p * 0.2 ? 2 : luck < p ? 1 : 0,
        hp: 1,
        cd: 0.3,
        t: 0,
        pop: 1,
        lit: 0,
        heal: 0
      };
      h.hp = run.maxHp(h);
      run.houses.push(h);
      run.bought[kind] = (run.bought[kind] || 0) + 1;
      kit.invest(cost);
      emit("build", {
        ...mid(h),
        kind,
        lv: h.lv
      });
      return h;
    };
    run.match = (a, b) => !!a && !!b && a !== b && a.kind === b.kind && a.lv === b.lv && a.lv < UP.max;
    run.move = (a, x, y) => {
      if (!a || !kit.can() || !run.houses.includes(a) || !run.isOpen(x, y)) return "";
      const b = run.at(x, y);
      if (b === a) return "";
      if (!b) {
        a.x = x;
        a.y = y;
        a.pop = 0.5;
        emit("move", mid(a));
        return "move";
      }
      if (!run.match(a, b)) {
        b.x = a.x;
        b.y = a.y;
        a.x = x;
        a.y = y;
        a.pop = b.pop = 0.5;
        emit("move", mid(a));
        return "swap";
      }
      let chain = 1;
      merge(a, b, chain);
      for (let more; more = run.houses.find((h) => run.match(h, b) && Math.abs(h.x - b.x) + Math.abs(h.y - b.y) === 1); ) merge(more, b, ++chain);
      return "merge";
    };
    function merge(a, b, chain) {
      run.houses = run.houses.filter((h) => h !== a);
      b.lv++;
      b.hp = run.maxHp(b);
      b.pop = 1;
      run.stats.merges++;
      run.stats.top = Math.max(run.stats.top, b.lv + 1);
      if (chain > 1) run.stats.chains++;
      const combo = kit.bump(chain), c = HOUSES[b.kind].cost * 2 ** b.lv;
      kit.heat(0.07 * chain);
      kit.invest(c * 0.6);
      if (chain > 1) kit.earn(c * 0.25 * chain, b.x + 0.5, b.y + 0.5);
      emit("merge", {
        ...mid(b),
        fx: a.x + 0.5,
        fy: a.y + 0.5,
        kind: b.kind,
        lv: b.lv,
        chain,
        combo,
        pts: add(PTS.merge * 1.55 ** b.lv * chain * kit.times())
      });
      const q = extra.next();
      if (q < 0.03) kit.find(b.x + 0.5, b.y + 0.5);
      else if (q < 0.045 && run.hearts < 3 && kit.heal()) emit("heal", mid(b));
    }
    run.throw = (x, y) => {
      if (!kit.can() || run.nutT > 0) return false;
      let best = null, d = NUT.reach;
      for (const f of run.foes) {
        const q = Math.hypot(f.x - x, f.y - y) - (f.kind === "boss" ? 0.5 : 0);
        if (q < d) {
          d = q;
          best = f;
        }
      }
      if (!best) return false;
      run.nutT = NUT.wait;
      run.shots.push({
        kind: "nut",
        x: HALL.x,
        y: HALL.y - 0.6,
        x0: HALL.x,
        y0: HALL.y - 0.6,
        f: best,
        d: run.nut(),
        t: 0,
        dur: 0.22
      });
      emit("throw", {
        x: best.x,
        y: best.y
      });
      return true;
    };
    function hurtFoe(f, d) {
      if (f.dead) return;
      f.hp -= d;
      f.lit = 0.12;
      if (f.hp > 0) return;
      f.dead = true;
      const boss = f.kind === "boss", F = FOES[f.kind];
      run.foes = run.foes.filter((x) => x !== f);
      run.stats.kos++;
      kit.heat(boss ? 0.5 : 0.02);
      kit.earn(F.gold * 1.13 ** (run.level - 1) + f.loot * 1.5, f.x, f.y, boss || f.loot > 0);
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
          x: f.x,
          y: f.y + 1
        });
      } else if (extra.next() < 7e-3) kit.find(f.x, f.y);
    }
    function tick(dt, phase) {
      if (phase === "over") return;
      const k = kit.boost();
      run.nutT = Math.max(0, run.nutT - dt * k);
      for (const h of run.houses) {
        const H2 = HOUSES[h.kind], M = run.maxHp(h);
        h.t += dt;
        h.pop = Math.max(0, h.pop - dt * 3);
        h.lit = Math.max(0, h.lit - dt);
        if (h.lit <= 0 && h.hp < M) h.hp = Math.min(M, h.hp + M * 0.06 * dt);
        if (H2.pay) {
          run.gold += run.pays(h) * dt * k * (1 + 0.2 * lv("purse"));
          run.stats.gold += run.pays(h) * dt * k;
          if ((h.cd -= dt * k) <= 0) {
            h.cd = 2.6;
            emit("tick", {
              ...mid(h),
              n: run.pays(h) * 2.6 * k
            });
          }
          continue;
        }
        if ((h.cd -= dt * k) > 0) continue;
        const c = mid(h), R = run.range(h), T2 = run.foes.filter((f2) => Math.hypot(f2.x - c.x, f2.y - c.y) <= R + (f2.kind === "boss" ? 0.5 : 0));
        if (!T2.length) {
          h.cd = 0.08;
          continue;
        }
        h.cd = H2.every;
        h.shot = h.t;
        const d = run.power(h);
        if (h.kind === "ice") {
          for (const f2 of T2) {
            hurtFoe(f2, d);
            f2.slow = H2.slow + 0.1 * h.lv;
          }
          emit("chill", {
            ...c,
            r: R
          });
          continue;
        }
        const f = T2.reduce((a, b) => Math.hypot(b.x - HALL.x, b.y - HALL.y) < Math.hypot(a.x - HALL.x, a.y - HALL.y) ? b : a);
        run.shots.push({
          kind: h.kind,
          x: c.x,
          y: c.y - 0.4,
          x0: c.x,
          y0: c.y - 0.4,
          f,
          d,
          lv: h.lv,
          t: 0,
          dur: h.kind === "rocket" ? 0.5 : 0.2
        });
        emit("shot", {
          ...c,
          kind: h.kind
        });
      }
      for (const s2 of run.shots) {
        s2.t += dt * k;
        const u = Math.min(1, s2.t / s2.dur);
        s2.tx = s2.f.x;
        s2.ty = s2.f.y;
        s2.x = s2.x0 + (s2.tx - s2.x0) * u;
        s2.y = s2.y0 + (s2.ty - s2.y0) * u;
        if (u < 1) continue;
        s2.gone = true;
        if (s2.kind === "rocket") {
          emit("boom", {
            x: s2.x,
            y: s2.y,
            lv: s2.lv
          });
          for (const f of [
            ...run.foes
          ]) if (Math.hypot(f.x - s2.x, f.y - s2.y) < HOUSES.rocket.splash + 0.04 * s2.lv) hurtFoe(f, s2.d);
        } else {
          emit("hit", {
            x: s2.x,
            y: s2.y,
            kind: s2.kind
          });
          hurtFoe(s2.f, s2.d);
        }
      }
      run.shots = run.shots.filter((s2) => !s2.gone);
      if (phase !== "fight") return;
      if (queue.length && (spawnT -= dt) <= 0) {
        const q = queue.shift();
        foe(q);
        spawnT = q === "rat" && queue[0] === "rat" ? 0.15 : WAVES.gap(run.level) * rng.range(0.6, 1.4) * (run.tutorial && run.level === 1 ? 1.6 : 1);
      }
      for (const f of [
        ...run.foes
      ]) {
        if (f.dead) continue;
        const F = FOES[f.kind];
        f.t += dt;
        f.lit = Math.max(0, f.lit - dt);
        f.slow = Math.max(0, f.slow - dt);
        f.hitT = Math.max(0, f.hitT - dt);
        if (f.kind === "boss" && (f.callT -= dt) <= 0) {
          f.callT = 6;
          for (let i = 0; i < 2 + Math.floor(run.level / 8); i++) {
            const r = foe("weasel");
            r.x = f.x + rng.range(-0.6, 0.6);
            r.y = f.y + rng.range(-0.6, 0.6);
          }
          emit("call", {
            x: f.x,
            y: f.y
          });
        }
        let goal = HALL, h = null;
        if (f.loot > 0) {
          const l = f.x < GRID.w / 2 ? -1.4 : GRID.w + 1.4;
          goal = {
            x: l,
            y: f.y
          };
        } else if (F.aim !== "hall") {
          const L = F.aim === "farm" ? run.houses.filter((q) => q.kind === "farm") : run.houses;
          let best = Math.hypot(f.x - HALL.x, f.y - HALL.y) + 0.2;
          if (F.aim === "farm") best = 99;
          for (const q of L) {
            const d2 = Math.hypot(f.x - q.x - 0.5, f.y - q.y - 0.5);
            if (d2 < best) {
              best = d2;
              h = q;
            }
          }
          if (h) goal = mid(h);
        }
        const dx = goal.x - f.x, dy = goal.y - f.y, d = Math.hypot(dx, dy) || 1e-3, near = h ? (f.kind === "thief" ? 0.35 : 0.72) + (f.kind === "boss" ? 0.3 : 0) : f.loot > 0 ? 0.1 : 0.7;
        if (Math.abs(dx) > 0.05) f.face = Math.sign(dx);
        if (d > near) {
          const v = f.v * (f.slow > 0 ? 0.45 : 1) * (f.loot > 0 ? 0.8 : 1) * dt;
          f.x += dx / d * v;
          f.y += dy / d * v;
          continue;
        }
        if (f.loot > 0) {
          run.foes = run.foes.filter((x) => x !== f);
          emit("away", {
            x: f.x,
            y: f.y
          });
          continue;
        }
        if (!h) {
          if (f.kind === "boss") {
            f.x -= dx / d * 2.2;
            f.y -= dy / d * 2.2;
          } else run.foes = run.foes.filter((x) => x !== f);
          kit.hurt({
            x: HALL.x,
            y: HALL.y,
            kind: f.kind
          });
          if (run.phase !== "fight") return;
          continue;
        }
        if (f.kind === "thief") {
          f.loot = Math.max(3, run.gold * 0.14);
          run.gold = Math.max(0, run.gold - f.loot);
          emit("steal", {
            x: f.x,
            y: f.y,
            n: Math.round(f.loot)
          });
          continue;
        }
        h.hp -= F.bite * WAVES.bite(run.level) * (f.slow > 0 ? 0.5 : 1) * dt;
        if (h.lit <= 0.6) {
          h.lit = 1;
          emit("bite", mid(h));
        }
        if (h.hp <= 0) {
          if (h.lv > 0) {
            h.lv--;
            h.hp = run.maxHp(h) * 0.7;
            h.pop = 0.6;
            emit("down", {
              ...mid(h),
              kind: h.kind
            });
          } else {
            run.houses = run.houses.filter((q) => q !== h);
            emit("lost", {
              ...mid(h),
              kind: h.kind
            });
          }
        }
      }
      if (!queue.length && !run.foes.length) {
        for (const h of run.houses) h.hp = run.maxHp(h);
        kit.waveDone();
      }
    }
    function revive() {
      run.foes = run.foes.filter((f) => f.kind === "boss");
      if (run.boss) {
        run.boss.x = 2.5;
        run.boss.y = -GRID.edge;
      }
      for (const h of run.houses) h.hp = run.maxHp(h);
      run.gold += run.price("sling") * 4;
    }
    kit.begin();
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/core/bot.js
  var KIND = {
    good: {
      think: 0.3,
      miss: 0.05
    },
    casual: {
      think: 0.7,
      miss: 0.3
    },
    novice: {
      think: 1.15,
      miss: 0.6
    },
    wild: {
      think: 0.4
    },
    idle: {}
  };
  var BOTS = Object.keys(KIND);
  var WANT = [
    "heart",
    "mortar",
    "harvest",
    "spark",
    "nuts",
    "lucky",
    "purse",
    "thatch",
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
          const x = rng.range(-1, 6), y = rng.range(-1.5, 8.5), ks = run.kinds();
          if (!run.throw(x, y)) {
            const h = run.at(Math.floor(x), Math.floor(y));
            if (h) run.move(h, rng.int(0, 4), rng.int(0, 6));
            else run.build(Math.floor(x), Math.floor(y), ks[rng.int(0, ks.length - 1)]);
          }
          return;
        }
        if (run.gift && run.gift.t > 0.6 && rng.next() > K2.miss) {
          run.openGift();
          return;
        }
        const near = run.foes.filter((f2) => Math.hypot(f2.x - 2.5, f2.y - 3.5) < 2.2 || f2.loot > 0)[0];
        if (near && run.nutT <= 0 && rng.next() > K2.miss) {
          run.throw(near.x, near.y);
          return;
        }
        if (rng.next() > K2.miss) for (const a of run.houses) {
          const L = run.houses.filter((b) => run.match(a, b));
          if (L.length) {
            const b = L.sort((p, q) => side(run, q) - side(run, p))[0];
            run.move(a, b.x, b.y);
            return;
          }
        }
        const free = PLOTS.slice(0, run.open()).filter(([x, y]) => !run.at(x, y));
        if (free.length) {
          const val = (k) => run.houses.reduce((s2, h) => s2 + (h.kind === k ? 2 ** h.lv : 0), 0), ks = run.kinds(), w = {
            farm: 1,
            sling: 1.3,
            rocket: 0.8,
            ice: 0.25
          }, want = rng.next() < K2.miss * 0.6 ? ks[rng.int(0, ks.length - 1)] : ks.sort((a, b) => val(a) / w[a] - val(b) / w[b])[0];
          if (run.gold < run.price(want)) return;
          const [x, y] = want === "farm" ? free[0] : free[Math.min(free.length - 1, rng.int(0, 2))];
          run.build(x, y, want);
          return;
        }
        const f = run.foes[0];
        if (f && run.nutT <= 0) run.throw(f.x, f.y);
      }
    };
  }
  var side = (run, b) => run.houses.filter((h) => h.kind === b.kind && h.lv === b.lv + 1 && Math.abs(h.x - b.x) + Math.abs(h.y - b.y) === 1).length;

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/meta/rivals.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/meta/ads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/flow.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/game.js
  function createGame(env) {
    const { store, sfx, renderer, particles: P, hud } = env, HALL2 = {
      x: GRID.hx + 0.5,
      y: GRID.hy + 0.5
    };
    return createFlow(env, (fx) => {
      let told = {}, sel = null, drag = null, from = null, cursor = createCursor(GRID.w, GRID.h, 2, 2);
      const common = createCommon(env, fx, {
        first: "weasel",
        me: () => HALL2,
        colors: [
          "#c87838",
          "#ffe8c8",
          "#ffffff"
        ]
      }), build = createBuildEvents(env, fx, {
        mid: () => HALL2
      }), mode = () => store.data.settings.controls;
      const say = (id, text, time = 5) => {
        if (!told[id]) {
          told[id] = 1;
          hud.hint(t(text), time);
        }
      };
      const foeAt = (run, w, r) => run.foes.some((f) => Math.hypot(f.x - w.x, f.y - w.y) < r + (f.kind === "boss" ? 0.4 : 0));
      function handle(events, run) {
        for (const e of events) {
          if (build(e, run) || common(e, run)) continue;
          switch (e.type) {
            case "build":
              sfx.build();
              fx.vibrate(14);
              P.smoke(e.x, e.y + 0.2, "rgba(255,248,220,0.9)", 7, 0.5);
              if (e.lv) {
                P.text(e.x, e.y - 0.8, t("pop.lucky"), "#ffe14a", 0.6, 1);
                P.confetti(e.x, e.y, 14);
                sfx.up(4);
              }
              break;
            case "move":
              sfx.place();
              P.smoke(e.x, e.y + 0.3, "rgba(255,248,220,0.8)", 4, 0.35);
              break;
            case "merge": {
              const col = LEVEL[Math.min(9, e.lv)];
              renderer.join(e);
              sfx.merge(e.lv + e.chain);
              fx.vibrate(24 + e.chain * 14);
              P.ring(e.x, e.y, col, 1 + e.chain * 0.3, 0.4);
              P.crumbs(e.x, e.y, [
                col,
                "#fff",
                "#ffe14a"
              ], 12 + e.lv * 3, 6 + e.chain);
              fx.shake(0.12 + e.chain * 0.08);
              common.num(e, "#ffe14a", 0.55 + e.chain * 0.08);
              if (e.chain > 1) {
                P.text(e.x, e.y - 1.1, t("pop.chain", {
                  n: e.chain
                }), "#ff9ae0", 0.85, 1.2);
                P.confetti(e.x, e.y, 20 * e.chain);
                sfx.streak(e.chain * 6);
                renderer.cheer();
              }
              if (e.lv >= 4 && e.chain === 1) P.confetti(e.x, e.y, 16);
              break;
            }
            case "grow":
              sfx.up(6);
              P.ring(e.x, e.y, "#ffe14a", 1.2, 0.4);
              P.confetti(e.x, e.y, 16);
              break;
            case "land":
              sfx.star();
              break;
            case "tick":
              renderer.loot(e.x, e.y - 0.2, 1);
              if (e.n >= 4) P.text(e.x, e.y - 0.6, "+" + short(e.n), "#ffe14a", 0.38, 0.7);
              break;
            case "throw":
              sfx.toss();
              renderer.toss();
              break;
            case "shot":
              sfx.shot(e.kind);
              break;
            case "chill":
              sfx.chill();
              P.ring(e.x, e.y, "#8ae8ff", e.r, 0.35);
              break;
            case "boom":
              sfx.boom();
              P.ring(e.x, e.y, "#ffb04a", 1.1, 0.3);
              P.ember(e.x, e.y, 9);
              fx.shake(0.08);
              break;
            case "hit":
              if (e.kind === "nut") sfx.knock();
              P.spark(e.x, e.y, e.kind === "nut" ? "#ffe14a" : "#fff", 3, 3);
              break;
            case "steal":
              sfx.steal();
              P.text(e.x, e.y - 0.6, "-" + short(e.n), "#ff8a8a", 0.6, 1);
              say("steal", "hint.steal", 5);
              break;
            case "away":
              sfx.lost();
              break;
            case "call":
              sfx.call();
              P.ring(e.x, e.y, "#ff8a8a", 1.4, 0.4);
              break;
            case "bite":
              sfx.munch();
              P.crumbs(e.x, e.y, [
                "#c98a52",
                "#fff0d0"
              ], 4, 3);
              break;
            case "down":
            case "lost":
              sfx.lost();
              fx.shake(0.16);
              P.crumbs(e.x, e.y, [
                "#c98a52",
                "#e8604a",
                "#fff0d0"
              ], 14, 6);
              P.smoke(e.x, e.y, "rgba(90,70,80,0.7)", 5, 0.5);
              break;
            default:
          }
        }
        if (sel && !run.houses.includes(sel)) sel = null;
        if (drag && !run.houses.includes(drag.h)) drag = null;
      }
      function tap(run, x, y) {
        const h = run.at(x, y);
        if (sel && run.houses.includes(sel)) {
          if (h === sel) {
            sel = null;
            return;
          }
          const did = run.move(sel, x, y);
          sel = null;
          if (did) return;
        }
        if (h) {
          sel = h;
          sfx.place();
          return;
        }
        if (run.isOpen(x, y)) run.build(x, y);
        else if (x === GRID.hx && y === GRID.hy) {
          const f = run.foes.reduce((m, q) => !m || Math.hypot(q.x - HALL2.x, q.y - HALL2.y) < Math.hypot(m.x - HALL2.x, m.y - HALL2.y) ? q : m, null);
          if (f) run.throw(f.x, f.y);
        }
      }
      return {
        start() {
          told = {};
          sel = drag = from = null;
          cursor = createCursor(GRID.w, GRID.h, 2, 2);
          renderer.clear();
          P.setTurned(renderer.size.turned);
        },
        handle,
        update(run) {
          P.setTurned(renderer.size.turned);
          if (!run.tutorial || run.level > 2) {
            hud.hand(null);
            if (run.level === 3) say("fever", "hint.fever");
            return;
          }
          const n = run.stats.built, S2 = run.houses.filter((h) => h.kind === "sling" && !h.lv), pt = (x, y, k, w) => {
            const q = renderer.toScreen(x + 0.5, y + 0.5);
            hud.hand(k, q.x, q.y, w);
          };
          if (n === 1 && !told.k) {
            told.k = 1;
            run.sel = "sling";
          }
          const free = [
            [
              1,
              2
            ],
            [
              3,
              2
            ],
            [
              1,
              4
            ],
            [
              3,
              4
            ],
            [
              2,
              2
            ]
          ].find(([x, y]) => run.isOpen(x, y) && !run.at(x, y));
          if (run.stats.merges) {
            hud.hand(null);
            say("m", "hint.merge", 6);
            if (run.stats.merges > 1) say("c", "hint.chain", 7);
            if (run.stats.merges && run.foes.length && run.level === 2) say("n", "hint.nut", 5);
          } else if (S2.length >= 2) {
            const k = fx.time * 0.8 % 1, a = S2[0], b = S2[1], e = k < 0.25 ? 0 : k > 0.8 ? 1 : (k - 0.25) / 0.55;
            pt(a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e, "point", t("tut.merge"));
          } else if (free && run.gold >= run.price(run.sel) && n < 5) pt(free[0], free[1], "tap", t("tut.build"));
          else hud.hand(null);
          if (n >= 1) say("a", "hint.start", 5);
        },
        draw(run, o) {
          renderer.render(run, {
            ...o,
            cursor,
            sel,
            drag: drag?.on ? drag : null
          });
        },
        pointer(type, p, run) {
          if (type === "hover") return;
          if (type === "cancel") {
            drag = from = null;
            return;
          }
          const w = renderer.toWorld(p.x, p.y), x = Math.floor(w.x), y = Math.floor(w.y);
          if (type === "down") {
            cursor.on = false;
            if (run.gift && Math.hypot(w.x - run.gift.x, w.y - run.gift.y) < 0.8) {
              run.openGift();
              return;
            }
            const h = run.at(x, y);
            if (foeAt(run, w, h ? 0.42 : 0.75) && run.throw(w.x, w.y)) return;
            if (h && mode() === "drag" && !sel) {
              drag = {
                h,
                x: w.x,
                y: w.y,
                on: false
              };
              from = w;
              return;
            }
            tap(run, x, y);
            return;
          }
          if (!drag) return;
          if (type === "move") {
            drag.x = w.x;
            drag.y = w.y;
            if (!drag.on && Math.hypot(w.x - from.x, w.y - from.y) > 0.22) {
              drag.on = true;
              sfx.place();
            }
            return;
          }
          const d = drag;
          drag = null;
          if (!d.on) {
            tap(run, d.h.x, d.h.y);
            return;
          }
          run.move(d.h, x, y);
        },
        key(name, isDown, run) {
          const d = renderer.size.turned ? {
            left: "up",
            right: "down",
            up: "right",
            down: "left"
          }[name] : name;
          if ([
            "left",
            "right",
            "up",
            "down"
          ].includes(name)) {
            if (isDown) cursor.move(d);
            return true;
          }
          if (name === "fire") {
            if (isDown) {
              if (run.gift) run.openGift();
              else if (!cursor.on) cursor.on = true;
              else tap(run, cursor.x, cursor.y);
            }
            return true;
          }
          if (name === "x") {
            if (isDown) tap(run, GRID.hx, GRID.hy);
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
          if (name === "slot" && run.kinds().includes(id)) {
            run.sel = id;
            sel = null;
          }
        },
        cancel() {
          drag = from = null;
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
          "tip.chain",
          "tip.near",
          "tip.farm",
          "tip.nut"
        ][run.seed % 4]
      };
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/HAMSTEAD/src/main.js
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
