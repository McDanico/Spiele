// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/meta/common.js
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
  var items = (slot, o) => Object.entries(o).map(([key2, rarity]) => ({
    id: `${slot}_${key2}`,
    slot,
    key: key2,
    rarity
  }));
  var nationItems = (slot) => Object.keys(NATIONS).map((key2) => ({
    id: `${slot}_${key2}`,
    slot,
    key: key2,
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/meta/content.js
  var GAME = {
    id: "beehemoth",
    name: "BEEHEMOTH",
    logo: [
      "BEE",
      "HEMOTH"
    ]
  };
  var CONTROL_MODES = [
    "swipe",
    "tap"
  ];
  var SETTINGS = {};
  var SETTING_TOGGLES = [];
  var WORLDS = [
    "blossom",
    "lavender",
    "orchard",
    "rain",
    "night"
  ];
  var LEVELS_PER_WORLD = 4;
  var ITEMS = [
    ...items("stripe", {
      classic: "common",
      amber: "common",
      cream: "common",
      cherry: "rare",
      ocean: "rare",
      lime: "rare",
      snow: "epic",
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
      pollen: "common",
      petal: "common",
      leaf: "rare",
      dew: "rare",
      star: "epic",
      rainbow: "legendary"
    })
  ];
  var DEFAULTS = {
    stripe: "stripe_classic",
    hat: "hat_none",
    cape: "cape_red",
    trail: "trail_pollen"
  };
  var TRAILS = {
    pollen: [
      "#ffd23f",
      "#fff3b0"
    ],
    petal: [
      "#ff8ac0",
      "#fff0a0"
    ],
    leaf: [
      "#7be05a",
      "#c8f59a"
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
    "cape_blue",
    "stripe_amber",
    "trail_petal",
    "cape_de",
    "hat_cap",
    "stripe_cream",
    "hat_straw",
    "cape_check",
    "cape_at",
    "trail_leaf",
    "stripe_cherry",
    "hat_party",
    "cape_ch",
    "cape_night",
    "stripe_ocean",
    "hat_phones",
    "trail_dew",
    "cape_fr",
    "stripe_lime",
    "cape_fire",
    "hat_wizard",
    "stripe_snow",
    "trail_star",
    "cape_star",
    "hat_helmet",
    "stripe_neon",
    "trail_rainbow",
    "cape_gold",
    "stripe_gold",
    "hat_crown"
  ];
  var ALBUM = [
    {
      title: "world.0",
      items: [
        "daisy",
        "dipper",
        "butterfly",
        "goldcomb"
      ]
    },
    {
      title: "world.1",
      items: [
        "lavendersprig",
        "perfume",
        "soap",
        "amethyst"
      ]
    },
    {
      title: "world.2",
      items: [
        "cherry",
        "ladder",
        "basket",
        "sunset"
      ]
    },
    {
      title: "world.3",
      items: [
        "umbrella",
        "boots",
        "frogking",
        "rainbowdrop"
      ]
    },
    {
      title: "world.4",
      items: [
        "mooncake",
        "owl",
        "candle",
        "nightcrown"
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
      id: "collects",
      base: 60,
      per: 6,
      coins: 90,
      xp: 80
    },
    {
      id: "crowns",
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
      id: "collects5000",
      test: (s2) => stat(s2, "collects") >= 5e3,
      xp: 250
    },
    {
      id: "crowns200",
      test: (s2) => stat(s2, "crowns") >= 200,
      xp: 250
    }
  ];
  var RIVALS = [
    {
      id: "one",
      score: 4e4,
      levels: 7,
      coins: 150
    },
    {
      id: "two",
      score: 14e4,
      levels: 11,
      coins: 350
    },
    {
      id: "three",
      score: 9e5,
      levels: 17,
      coins: 800
    }
  ];
  var RIVAL_GROW = 1.6;
  var DAILY = {
    bot: "casual",
    share: 0.75,
    min: 2e4,
    max: 28e4,
    maxTime: 420,
    maxLevel: 12
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/meta/cosmetics.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/meta/save.js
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
    for (const key2 of Object.keys(data)) out[key2] = data[key2];
    for (const key2 of Object.keys(def)) {
      const d = def[key2], v = data[key2];
      if (Array.isArray(d)) out[key2] = Array.isArray(v) ? v : d.slice();
      else if (isObject(d)) out[key2] = mergeDefaults(d, v);
      else if (typeof d === "number") out[key2] = typeof v === "number" && Number.isFinite(v) ? v : d;
      else if (typeof v === typeof d) out[key2] = v;
      else out[key2] = d;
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/i18n/kit-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/i18n/more-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/i18n/build-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/i18n/de.js
  var de_default = {
    ...more_de_default,
    ...build_de_default,
    "title.first": "Bau Waben, wisch Honig, sch\xFCtz die K\xF6nigin!",
    "title.keys": "Pfeile w\xE4hlen eine Wabe, Leertaste baut und erntet, X baut aus, 1\u20135 Waben",
    "set.c.swipe": "Wischen und halten",
    "set.c.tap": "Nur tippen",
    "set.c.note.swipe": "Wisch \xFCber volle Waben. Halt eine Wabe gedr\xFCckt, um sie auszubauen.",
    "set.c.note.tap": "Jede Wabe einzeln antippen.",
    "rank.0": "Eine Wabe",
    "rank.1": "Wabenst\xFCck",
    "rank.2": "Kleiner Stock",
    "rank.3": "Bienenstock",
    "rank.4": "Honighof",
    "rank.5": "Bienenburg",
    "rank.6": "Honigpalast",
    "rank.7": "Bienenreich",
    "rank.8": "Goldenes Reich",
    "gift.cell": "Wabe w\xE4chst!",
    "card.nectar": "Dicker Nektar",
    "card.nectar.t": "Alle Honigwaben bringen mehr.",
    "card.stings": "Spitze Stachel",
    "card.stings.t": "Wachen und Kanonen treffen h\xE4rter.",
    "card.resin": "Festes Harz",
    "card.resin.t": "Alle Waben halten mehr aus.",
    "card.bloom": "Volle Bl\xFCte",
    "card.bloom.t": "Blumen helfen ihren Nachbarn mehr.",
    "card.royal": "Kr\xF6nung",
    "card.royal.t": "Gekr\xF6nte Waben werden noch st\xE4rker.",
    "offer.title.stung": "STOCK GEPL\xDCNDERT!",
    "offer.text": "Weiter mit 2 Herzen, vollen Waben und Honig.",
    "offer.yes": "Weitersummen",
    "over.stung": "STOCK GEPL\xDCNDERT!",
    "over.kos": "Vertrieben",
    "daily.title": "Stock des Tages",
    "rival.name": "Bruno Brummb\xE4r",
    "rival.short": "Bruno",
    "rival.one": "Honigschlecker",
    "rival.two": "Imkermeister",
    "rival.three": "Honigk\xF6nig",
    "rival.starts": "Bruno bindet sich das L\xE4tzchen um",
    "rival.out": "{r} hat alles ausgeschleckt: {n} Punkte!",
    "rival.next": "Als N\xE4chstes: {x} mit {n}",
    "ban.rival": "BRUNO \xDCBERHOLT!",
    "world.0": "Bl\xFCtenwiese",
    "world.1": "Lavendelfeld",
    "world.2": "Obstgarten",
    "world.3": "Regentag",
    "world.4": "Sternennacht",
    "album.daisy": "G\xE4nsebl\xFCmchen",
    "album.dipper": "Honigl\xF6ffel",
    "album.butterfly": "Schmetterling",
    "album.goldcomb": "Goldwabe",
    "album.lavendersprig": "Lavendelzweig",
    "album.perfume": "Parf\xFCm",
    "album.soap": "Seife",
    "album.amethyst": "Amethyst",
    "album.cherry": "Kirschen",
    "album.ladder": "Leiter",
    "album.basket": "Obstkorb",
    "album.sunset": "Abendrot",
    "album.umbrella": "Regenschirm",
    "album.boots": "Gummistiefel",
    "album.frogking": "Froschk\xF6nig",
    "album.rainbowdrop": "Regenbogentropfen",
    "album.mooncake": "Mondkuchen",
    "album.owl": "Eule",
    "album.candle": "Bienenwachskerze",
    "album.nightcrown": "Nachtkrone",
    "slot.stripe": "Streifen",
    "slot.cape": "Umhang",
    "slot.trail": "Wischspur",
    "item.stripe_classic": "Bienengelb",
    "item.stripe_amber": "Bernstein",
    "item.stripe_cream": "Vanille",
    "item.stripe_cherry": "Kirsche",
    "item.stripe_ocean": "Ozean",
    "item.stripe_lime": "Limette",
    "item.stripe_snow": "Schnee",
    "item.stripe_neon": "Neon",
    "item.stripe_gold": "Gold",
    "item.cape_red": "Roter Umhang",
    "item.cape_blue": "Blauer Umhang",
    "item.cape_check": "Gestreift",
    "item.cape_night": "Mitternacht",
    "item.cape_fire": "Feuer",
    "item.cape_star": "Sternenumhang",
    "item.cape_gold": "Goldumhang",
    "item.trail_pollen": "Bl\xFCtenstaub",
    "item.trail_petal": "Bl\xFCtenbl\xE4tter",
    "item.trail_leaf": "Bl\xE4tter",
    "item.trail_dew": "Tau",
    "item.trail_star": "Sterne",
    "item.trail_rainbow": "Regenbogen",
    "task.kos": "Vertreib {n} Angreifer",
    "task.bosses": "Verjag die B\xE4rentatze {n}-mal",
    "task.collects": "Leere {n} Honigwaben",
    "task.crowns": "Kr\xF6ne {n} Waben",
    "ach.kos100": "100 Angreifer vertrieben",
    "ach.kos1000": "1.000 Angreifer vertrieben",
    "ach.kos5000": "5.000 Angreifer vertrieben",
    "ach.combo1": "15er-Serie",
    "ach.combo2": "50er-Serie",
    "ach.boss1": "B\xE4rentatze verjagt",
    "ach.boss25": "25 B\xE4rentatzen verjagt",
    "ach.collects5000": "5.000 Honigwaben geleert",
    "ach.crowns200": "200 Waben gekr\xF6nt",
    "ban.boss": "DIE B\xC4RENTATZE!",
    "ban.bossdown": "B\xC4R VERJAGT!",
    "pop.crown": "GEKR\xD6NT!",
    "tut.cell": "Wabe bauen!",
    "tut.honey": "Honig wischen!",
    "hint.honey": "Goldene Waben f\xFCllen sich mit Honig",
    "hint.guard": "Wachen stechen alles, was dem Stock zu nahe kommt",
    "hint.raise": "Tipp auf eine Wabe mit gr\xFCnem Pfeil, um sie auszubauen",
    "hint.six": "Bau rund um eine Wabe alles zu: sie wird gekr\xF6nt und z\xE4hlt doppelt!",
    "hint.crown": "Gekr\xF6nte Waben sind doppelt so stark",
    "hint.steal": "Eine Motte nascht Honig! Wisch volle Waben schneller leer",
    "hint.paw": "Der rote Kreis zeigt, wo die Tatze gleich zuschl\xE4gt",
    "hint.fever": "Wischen und bauen f\xFCllt das Fieber oben: dann geht alles doppelt so schnell",
    "new.honey": "Honigwabe",
    "new.honey.t": "F\xFCllt sich mit Honig. Wisch dar\xFCber!",
    "new.guard": "Wache",
    "new.guard.t": "Sticht schnell zu.",
    "new.wax": "Wachswabe",
    "new.wax.t": "H\xE4lt viel aus und piekst zur\xFCck. Gut f\xFCr au\xDFen!",
    "new.flower": "Blumenwabe",
    "new.flower.t": "Macht alle sechs Nachbarn st\xE4rker.",
    "new.cannon": "Honigkanone",
    "new.cannon.t": "Schie\xDFt weit und trifft mehrere auf einmal.",
    "new.mite": "Milben",
    "new.mite.t": "Winzig, aber immer zu viert.",
    "new.moth": "Motte",
    "new.moth.t": "Nascht den Honig aus vollen Waben.",
    "new.hornet": "Hornisse",
    "new.hornet.t": "Dick gepanzert, rei\xDFt Waben ein.",
    "new.dart": "Libelle",
    "new.dart.t": "Fliegt \xFCber alles hinweg direkt zur K\xF6nigin.",
    "new.boss": "B\xE4rentatze",
    "new.boss.t": "Haut auf die Waben. Vertreib sie, bevor sie die K\xF6nigin trifft!",
    "tip.six": "Tipp: Lass keine L\xFCcken. Jede Wabe mit sechs Nachbarn z\xE4hlt doppelt.",
    "tip.flower": "Tipp: Eine Blume in der Mitte von sechs Honigwaben lohnt sich sehr.",
    "tip.wax": "Tipp: Wachs nach au\xDFen, Honig nach innen.",
    "tip.full": "Tipp: Volle Waben arbeiten nicht weiter. Wisch sie schnell leer!"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/i18n/kit-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/i18n/more-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/i18n/build-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/i18n/en.js
  var en_default = {
    ...more_en_default,
    ...build_en_default,
    "title.first": "Build cells, swipe honey, guard the queen!",
    "title.keys": "Arrows pick a cell, space builds and harvests, X upgrades, 1\u20135 cells",
    "set.c.swipe": "Swipe and hold",
    "set.c.tap": "Tap only",
    "set.c.note.swipe": "Swipe across full cells. Hold a cell to upgrade it.",
    "set.c.note.tap": "Tap every cell on its own.",
    "rank.0": "One Cell",
    "rank.1": "Piece of Comb",
    "rank.2": "Little Hive",
    "rank.3": "Beehive",
    "rank.4": "Honey Farm",
    "rank.5": "Bee Castle",
    "rank.6": "Honey Palace",
    "rank.7": "Bee Kingdom",
    "rank.8": "Golden Empire",
    "gift.cell": "Cell grows!",
    "card.nectar": "Thick Nectar",
    "card.nectar.t": "All honey cells give more.",
    "card.stings": "Sharp Stingers",
    "card.stings.t": "Guards and cannons hit harder.",
    "card.resin": "Hard Resin",
    "card.resin.t": "All cells can take more.",
    "card.bloom": "Full Bloom",
    "card.bloom.t": "Flowers help their neighbors more.",
    "card.royal": "Coronation",
    "card.royal.t": "Crowned cells get even stronger.",
    "offer.title.stung": "HIVE PLUNDERED!",
    "offer.text": "Go on with 2 hearts, full cells and honey.",
    "offer.yes": "Keep buzzing",
    "over.stung": "HIVE PLUNDERED!",
    "over.kos": "Chased off",
    "daily.title": "Hive of the Day",
    "rival.name": "Bruno Bear",
    "rival.short": "Bruno",
    "rival.one": "Honey Licker",
    "rival.two": "Master Beekeeper",
    "rival.three": "Honey King",
    "rival.starts": "Bruno ties on his bib",
    "rival.out": "{r} licked it all clean: {n} points!",
    "rival.next": "Up next: {x} with {n}",
    "ban.rival": "BRUNO BEATEN!",
    "world.0": "Blossom Meadow",
    "world.1": "Lavender Field",
    "world.2": "Orchard",
    "world.3": "Rainy Day",
    "world.4": "Starry Night",
    "album.daisy": "Daisy",
    "album.dipper": "Honey Dipper",
    "album.butterfly": "Butterfly",
    "album.goldcomb": "Golden Comb",
    "album.lavendersprig": "Lavender Sprig",
    "album.perfume": "Perfume",
    "album.soap": "Soap",
    "album.amethyst": "Amethyst",
    "album.cherry": "Cherries",
    "album.ladder": "Ladder",
    "album.basket": "Fruit Basket",
    "album.sunset": "Sunset",
    "album.umbrella": "Umbrella",
    "album.boots": "Rain Boots",
    "album.frogking": "Frog King",
    "album.rainbowdrop": "Rainbow Drop",
    "album.mooncake": "Mooncake",
    "album.owl": "Owl",
    "album.candle": "Beeswax Candle",
    "album.nightcrown": "Night Crown",
    "slot.stripe": "Stripes",
    "slot.cape": "Cape",
    "slot.trail": "Swipe Trail",
    "item.stripe_classic": "Bee Yellow",
    "item.stripe_amber": "Amber",
    "item.stripe_cream": "Vanilla",
    "item.stripe_cherry": "Cherry",
    "item.stripe_ocean": "Ocean",
    "item.stripe_lime": "Lime",
    "item.stripe_snow": "Snow",
    "item.stripe_neon": "Neon",
    "item.stripe_gold": "Gold",
    "item.cape_red": "Red Cape",
    "item.cape_blue": "Blue Cape",
    "item.cape_check": "Striped",
    "item.cape_night": "Midnight",
    "item.cape_fire": "Fire",
    "item.cape_star": "Star Cape",
    "item.cape_gold": "Golden Cape",
    "item.trail_pollen": "Pollen",
    "item.trail_petal": "Petals",
    "item.trail_leaf": "Leaves",
    "item.trail_dew": "Dew",
    "item.trail_star": "Stars",
    "item.trail_rainbow": "Rainbow",
    "task.kos": "Chase off {n} attackers",
    "task.bosses": "Drive off the Bear Paw {n} times",
    "task.collects": "Empty {n} honey cells",
    "task.crowns": "Crown {n} cells",
    "ach.kos100": "100 attackers chased off",
    "ach.kos1000": "1,000 attackers chased off",
    "ach.kos5000": "5,000 attackers chased off",
    "ach.combo1": "Streak of 15",
    "ach.combo2": "Streak of 50",
    "ach.boss1": "Bear Paw driven off",
    "ach.boss25": "25 Bear Paws driven off",
    "ach.collects5000": "5,000 honey cells emptied",
    "ach.crowns200": "200 cells crowned",
    "ban.boss": "THE BEAR PAW!",
    "ban.bossdown": "BEAR DRIVEN OFF!",
    "pop.crown": "CROWNED!",
    "tut.cell": "Build a cell!",
    "tut.honey": "Swipe the honey!",
    "hint.honey": "Golden cells fill up with honey",
    "hint.guard": "Guards sting everything that gets too close",
    "hint.raise": "Tap a cell with a green arrow to upgrade it",
    "hint.six": "Build all around a cell: it gets crowned and counts double!",
    "hint.crown": "Crowned cells are twice as strong",
    "hint.steal": "A moth is snacking on honey! Empty full cells faster",
    "hint.paw": "The red circle shows where the paw will strike",
    "hint.fever": "Swiping and building fills the fever bar on top: then everything runs twice as fast",
    "new.honey": "Honey Cell",
    "new.honey.t": "Fills up with honey. Swipe across it!",
    "new.guard": "Guard",
    "new.guard.t": "Stings fast.",
    "new.wax": "Wax Cell",
    "new.wax.t": "Takes a lot and stings back. Good for the outside!",
    "new.flower": "Flower Cell",
    "new.flower.t": "Makes all six neighbors stronger.",
    "new.cannon": "Honey Cannon",
    "new.cannon.t": "Shoots far and hits several at once.",
    "new.mite": "Mites",
    "new.mite.t": "Tiny, but always four at a time.",
    "new.moth": "Moth",
    "new.moth.t": "Snacks on the honey in full cells.",
    "new.hornet": "Hornet",
    "new.hornet.t": "Thick armor, tears cells down.",
    "new.dart": "Dragonfly",
    "new.dart.t": "Flies over everything straight to the queen.",
    "new.boss": "Bear Paw",
    "new.boss.t": "Slams the cells. Drive it off before it hits the queen!",
    "tip.six": "Tip: Leave no gaps. Every cell with six neighbors counts double.",
    "tip.flower": "Tip: A flower in the middle of six honey cells really pays off.",
    "tip.wax": "Tip: Wax outside, honey inside.",
    "tip.full": "Tip: Full cells stop working. Swipe them empty quickly!"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/i18n/i18n.js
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
  function t(key2, params) {
    let s2 = current[key2] ?? en_default[key2] ?? key2;
    if (params) s2 = s2.replace(/\{(\w+)\}/g, (_, k) => params[k] ?? "");
    return s2;
  }
  function formatNumber(n) {
    return Math.floor(n).toLocaleString(code === "de" ? "de-DE" : "en-US");
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/core/run-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/core/build-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/core/data.js
  var COMB = {
    r: 3,
    edge: 4.9
  };
  var pos = (q, r) => ({
    x: q + r / 2,
    y: r * 0.866
  });
  var near = (q, r) => [
    [
      q + 1,
      r
    ],
    [
      q - 1,
      r
    ],
    [
      q,
      r + 1
    ],
    [
      q,
      r - 1
    ],
    [
      q + 1,
      r - 1
    ],
    [
      q - 1,
      r + 1
    ]
  ];
  var ring = (q, r) => Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
  var SPOTS = [];
  for (let q = -COMB.r; q <= COMB.r; q++) for (let r = -COMB.r; r <= COMB.r; r++) if (ring(q, r) > 0 && ring(q, r) <= COMB.r) SPOTS.push([
    q,
    r
  ]);
  SPOTS.sort((a, b) => ring(...a) - ring(...b));
  var CELLS = {
    honey: {
      cost: 8,
      hp: 10,
      pay: 1.5,
      cap: 7,
      from: 1
    },
    guard: {
      cost: 11,
      hp: 14,
      dmg: 2.4,
      every: 0.75,
      range: 2.7,
      from: 1
    },
    wax: {
      cost: 7,
      hp: 48,
      thorn: 1.2,
      from: 2
    },
    flower: {
      cost: 16,
      hp: 12,
      help: 0.35,
      from: 3
    },
    cannon: {
      cost: 28,
      hp: 16,
      dmg: 4.2,
      every: 1.7,
      range: 3.6,
      splash: 0.9,
      from: 5
    }
  };
  var KINDS = Object.keys(CELLS);
  var UP = {
    price: 1.045,
    lv: 1.85,
    pay: 1.62,
    dmg: 1.6,
    hp: 1.6,
    range: 0.08,
    max: 30,
    crown: 2
  };
  var QUEEN = {
    dmg: 1.6,
    every: 0.9,
    range: 2.6
  };
  var FOES = {
    wasp: {
      hp: 7,
      v: 0.8,
      bite: 3,
      gold: 2.6,
      aim: "near",
      from: 1
    },
    mite: {
      hp: 3,
      v: 1.25,
      bite: 1.6,
      gold: 1.3,
      aim: "near",
      from: 2
    },
    moth: {
      hp: 8,
      v: 1,
      bite: 0,
      gold: 4,
      aim: "honey",
      from: 3
    },
    hornet: {
      hp: 38,
      v: 0.45,
      bite: 10,
      gold: 12,
      aim: "near",
      from: 5
    },
    dart: {
      hp: 8,
      v: 1.5,
      bite: 5,
      gold: 6,
      aim: "queen",
      from: 7
    },
    boss: {
      hp: 150,
      v: 0.4,
      bite: 0,
      gold: 60,
      aim: "paw",
      from: 99
    }
  };
  var PAW = {
    first: 3.2,
    every: 3.4,
    warn: 1.5,
    dmg: 30,
    side: 0.4,
    far: 3.7,
    patience: 9
  };
  var WAVES = {
    boss: 4,
    count: (n) => Math.round(5 + 2.6 * n + 0.08 * n * n),
    gap: (n) => 1.5 / (1 + 0.13 * (n - 1)),
    hp: (n) => 1.2 ** (n - 1) * 1.014 ** (n - 1) ** 2,
    bite: (n) => 1.15 ** (n - 1) * 1.01 ** (n - 1) ** 2,
    gold: (n) => 1.15 ** (n - 1),
    bossHp: (k) => 1 + 0.3 * (k - 1)
  };
  var PTS = {
    ko: 12,
    honey: 1,
    crown: 150,
    boss: 600,
    cell: 10
  };
  var cardAfter = (n) => n === 1 || n % 2 === 0;
  var CARDS = {
    nectar: {
      max: 4
    },
    stings: {
      max: 4
    },
    resin: {
      max: 3
    },
    bloom: {
      max: 3
    },
    royal: {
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
    reason: "stung",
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
      collects: 0,
      crowns: 0
    },
    build: {
      gold: 44,
      fever: {
        need: 1,
        time: 6
      },
      gift: {
        first: 8,
        every: 14,
        life: 8,
        gold: (n) => 18 * 1.17 ** (n - 1) + 6 * n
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/meta/progression.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/render/palette.js
  var INK = "#2e1a3a";
  var WORLD = {
    blossom: {
      mid: "#ffe0f0",
      out: "#e88ac0",
      leaf: [
        "#7ad08a",
        "#4aa86a"
      ],
      bloom: [
        "#ffffff",
        "#ff7ab8",
        "#ffe14a"
      ],
      hex: "rgba(150,60,120,0.16)",
      air: "#ffffff",
      drift: "leaf"
    },
    lavender: {
      mid: "#e4d8ff",
      out: "#8a6ad8",
      leaf: [
        "#7ab88a",
        "#4a8a72"
      ],
      bloom: [
        "#b48aff",
        "#7a4ae0",
        "#f0e0ff"
      ],
      hex: "rgba(80,50,160,0.18)",
      air: "#f4ecff",
      drift: "rise"
    },
    orchard: {
      mid: "#fff0c4",
      out: "#f0a04a",
      leaf: [
        "#8ac84a",
        "#5a9a34"
      ],
      bloom: [
        "#e8384e",
        "#ff7a4a",
        "#ffffff"
      ],
      hex: "rgba(150,80,20,0.16)",
      air: "#ff8a4a",
      drift: "leaf"
    },
    rain: {
      mid: "#d0ecf4",
      out: "#4a86b4",
      leaf: [
        "#5aa89a",
        "#2e7a78"
      ],
      bloom: [
        "#ffffff",
        "#7ad8ff",
        "#ffd84a"
      ],
      hex: "rgba(30,80,130,0.18)",
      air: "#e4f8ff",
      drift: "rain"
    },
    night: {
      mid: "#5a4aa8",
      out: "#221a50",
      leaf: [
        "#3a4a8a",
        "#26306a"
      ],
      bloom: [
        "#fff3a0",
        "#b48aff",
        "#7ae8ff"
      ],
      hex: "rgba(200,180,255,0.18)",
      air: "#fff3a0",
      drift: "rise"
    }
  };
  var CELL = {
    honey: [
      "#ffcf4a",
      "#f09a1e"
    ],
    guard: [
      "#ffb8a0",
      "#e8684a"
    ],
    wax: [
      "#fff4d0",
      "#e4c88a"
    ],
    flower: [
      "#d8f4b4",
      "#8acc6a"
    ],
    cannon: [
      "#c8b8f8",
      "#8a6ad8"
    ]
  };
  var STRIPE = {
    classic: [
      "#ffce2e",
      "#3a2230"
    ],
    amber: [
      "#ff9a2e",
      "#5a2a1e"
    ],
    cream: [
      "#fff0c4",
      "#8a5a3a"
    ],
    cherry: [
      "#ff5a7a",
      "#6a1a3a"
    ],
    ocean: [
      "#4ac8f0",
      "#1e3a7a"
    ],
    lime: [
      "#c0f04a",
      "#2e5a2a"
    ],
    snow: [
      "#ffffff",
      "#8aa8d8"
    ],
    neon: [
      "#ff4af0",
      "#2a1a5a"
    ],
    gold: [
      "#fff08a",
      "#d88a1e"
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/render/draw-kit.js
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
  var colsOf = (table, key2) => NATIONS[key2] ? NATIONS[key2].slice(1) : table[key2] || Object.values(table)[0];
  var dirOf = (key2) => NATIONS[key2] ? NATIONS[key2][0] : "h";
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/render/figures.js
  function hex(c, r, flat = false) {
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + (flat ? 0 : Math.PI / 6);
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath();
  }
  var wings = (c, x, y, w, h, t2, col = "rgba(232,248,255,0.85)", sp = 42) => {
    for (const s2 of [
      -1,
      1
    ]) {
      c.save();
      c.translate(x + s2 * 0.03, y);
      c.rotate(s2 * (0.6 + Math.sin(t2 * sp) * 0.28));
      ell(c, s2 * w * 0.7, -h * 0.5, w, h);
      paint(c, col, INK, 0.035);
      c.restore();
    }
  };
  function striped(c, x, y, rx, ry, a, b, n = 3, rot = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    ell(c, 0, 0, rx, ry);
    c.fillStyle = a;
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = b;
    for (let i = 0; i < n; i++) c.fillRect(-rx + (i + 0.55) * (2 * rx / n), -ry, rx / n * 0.85, ry * 2);
    c.restore();
    ell(c, 0, 0, rx, ry);
    paint(c, null);
    c.restore();
  }
  var IN = {
    honey(c, lv, o) {
      const u = o.fill ?? 1, y = 0.42 - u * 0.86;
      c.save();
      hex(c, 0.47, o.flat);
      c.fillStyle = "#8a4a1e";
      c.fill();
      c.clip();
      c.beginPath();
      c.moveTo(-0.6, 0.6);
      c.lineTo(-0.6, y);
      for (let i = 0; i <= 8; i++) c.lineTo(-0.6 + i * 0.15, y + Math.sin(o.t * 4 + i * 1.3) * 0.025);
      c.lineTo(0.6, 0.6);
      c.closePath();
      c.fillStyle = grad(c, -0.45, 0.45, "#ffe26a", "#ff9e14");
      c.fill();
      c.fillStyle = "rgba(255,255,255,0.7)";
      ell(c, -0.2, Math.max(-0.2, y + 0.16), 0.07, 0.12, 0.4);
      c.fill();
      for (let i = 0; i < 3; i++) {
        const q = (o.t * 0.4 + i / 3) % 1;
        if (0.45 - q * 0.9 > y + 0.05) {
          ell(c, -0.18 + i * 0.2, 0.45 - q * 0.9, 0.03);
          c.fillStyle = "rgba(255,255,255,0.5)";
          c.fill();
        }
      }
      c.restore();
      if (u >= 1) {
        eyes(c, 0, -0.05, 0.13, 0.075, 1.2, "happy", o.t);
        c.beginPath();
        c.arc(0, 0.05, 0.08, 0.25, Math.PI - 0.25);
        paint(c, null, INK, 0.04);
      }
    },
    guard(c, lv, o) {
      const s2 = o.shot || 0;
      c.save();
      c.translate(0, 0.02 - s2 * 0.05);
      wings(c, 0, -0.1, 0.13, 0.19, o.t);
      striped(c, 0, 0.12, 0.17, 0.2, "#ffce2e", INK, 3, Math.PI / 2);
      ell(c, 0, -0.1, 0.2, 0.17);
      paint(c, "#ffce2e");
      c.beginPath();
      c.arc(0, -0.14, 0.2, Math.PI, 0);
      c.closePath();
      paint(c, "#c8d4ec");
      poly(c, [
        [
          -0.05,
          -0.32
        ],
        [
          0,
          -0.44
        ],
        [
          0.05,
          -0.32
        ]
      ]);
      paint(c, "#e8384e", INK, 0.035);
      eyes(c, 0, -0.07, 0.08, 0.06, 0.8, "angry", o.t);
      c.translate(0.24, 0.05);
      c.rotate(-0.12 - s2 * 0.6);
      rr(c, -0.02, -0.2, 0.04, 0.48, 0.01);
      paint(c, "#a86a3a", INK, 0.03);
      poly(c, [
        [
          -0.06,
          -0.18
        ],
        [
          0,
          -0.38
        ],
        [
          0.06,
          -0.18
        ]
      ]);
      paint(c, "#e8f0ff", INK, 0.03);
      c.restore();
    },
    wax(c, lv, o) {
      hex(c, 0.36, o.flat);
      paint(c, "#fffbe8", "#c89a52", 0.05);
      hex(c, 0.21, o.flat);
      paint(c, "#f4dca0", "#c89a52", 0.045);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + (o.flat ? 0 : Math.PI / 6);
        ell(c, Math.cos(a) * 0.37, Math.sin(a) * 0.37, 0.055);
        paint(c, "#c8d4ec", INK, 0.03);
      }
      eyes(c, 0, -0.03, 0.08, 0.055, 0, "", o.t);
      curve(c, [
        -0.07,
        0.09,
        0,
        0.09,
        0.07,
        0.09
      ]);
      paint(c, null, INK, 0.035);
    },
    flower(c, lv, o) {
      const w = Math.sin(o.t * 2) * 0.08;
      c.save();
      c.rotate(w);
      for (let i = 0; i < 6; i++) {
        const a = i * T / 6;
        ell(c, Math.cos(a) * 0.23, Math.sin(a) * 0.23, 0.16, 0.125, a);
        paint(c, i % 2 ? "#ff7ab8" : "#ff9ad0", INK, 0.04);
      }
      c.restore();
      ell(c, 0, 0, 0.17);
      paint(c, "#ffe14a");
      eyes(c, 0, -0.02, 0.065, 0.045, 0.8, "happy", o.t);
      c.beginPath();
      c.arc(0, 0.04, 0.05, 0.3, Math.PI - 0.3);
      paint(c, null, INK, 0.03);
    },
    cannon(c, lv, o) {
      const s2 = o.shot || 0;
      ell(c, 0, 0.14, 0.3, 0.2);
      paint(c, "#6a4ab0");
      c.save();
      c.rotate(o.dir ?? -0.9);
      rr(c, -0.14 - s2 * 0.08, -0.13, 0.5, 0.26, 0.07);
      paint(c, grad(c, -0.13, 0.13, "#8a94c8", "#4a5490"));
      rr(c, 0.28 - s2 * 0.08, -0.16, 0.12, 0.32, 0.04);
      paint(c, "#ffce2e");
      c.restore();
      ell(c, 0, 0.02, 0.15);
      paint(c, "#ffce2e");
      hex(c, 0.08, o.flat);
      c.fillStyle = "#ff9a1e";
      c.fill();
    }
  };
  function drawCell(c, kind, o = {}) {
    o = {
      t: 0,
      lv: 0,
      ...o
    };
    const [a, b] = CELL[kind];
    hex(c, 0.575, o.flat);
    paint(c, o.crown ? "#ffd23f" : b, INK, 0.06);
    hex(c, 0.49, o.flat);
    c.fillStyle = a;
    c.fill();
    if (kind !== "honey") {
      c.beginPath();
      c.ellipse(-0.16, -0.26, 0.16, 0.06, -0.5, 0, T);
      c.fillStyle = "rgba(255,255,255,0.45)";
      c.fill();
    }
    IN[kind](c, o.lv, o);
    if (o.crown) {
      c.save();
      c.translate(0, -0.42 - Math.abs(Math.sin(o.t * 3)) * 0.03);
      c.scale(0.44, 0.44);
      hat(c, "crown");
      c.restore();
    }
  }
  function drawFoe(c, kind, o = {}) {
    const { t: t2 = 0, lit = 0, full = 0 } = o, z = kind === "hornet" ? 1.45 : kind === "mite" ? 0.62 : 1, b = Math.sin(t2 * 7) * 0.05;
    c.save();
    c.scale(z, z);
    c.fillStyle = "rgba(40,20,60,0.2)";
    ell(c, 0, 0.4, 0.24, 0.07);
    c.fill();
    c.translate(0, kind === "mite" ? 0.15 : b);
    if (kind === "wasp" || kind === "hornet") {
      const big = kind === "hornet", a = big ? "#a04ae8" : "#ff4a5a";
      poly(c, [
        [
          -0.38,
          0.06
        ],
        [
          -0.6,
          0.16
        ],
        [
          -0.36,
          0.2
        ]
      ]);
      paint(c, "#e8f0ff", INK, 0.04);
      striped(c, -0.18, 0.08, 0.25, 0.16, a, INK, 3, -0.35);
      wings(c, 0.02, -0.06, 0.1, 0.2, t2, big ? "rgba(255,200,170,0.85)" : void 0);
      poly(c, [
        [
          -0.02,
          -0.1
        ],
        [
          0.24,
          -0.22
        ],
        [
          0.44,
          -0.04
        ],
        [
          0.32,
          0.18
        ],
        [
          0.04,
          0.14
        ]
      ]);
      paint(c, a);
      if (big) {
        poly(c, [
          [
            0.02,
            -0.1
          ],
          [
            0.24,
            -0.23
          ],
          [
            0.42,
            -0.08
          ],
          [
            0.2,
            -0.05
          ]
        ]);
        paint(c, "#ff9a2e", INK, 0.04);
      }
      for (const s2 of [
        0,
        1
      ]) tube(c, [
        0.22 + s2 * 0.08,
        -0.2,
        0.3 + s2 * 0.1,
        -0.34,
        0.44 + s2 * 0.08,
        -0.34
      ], 0.025, INK);
      eyes(c, 0.25, -0.03, 0.075, 0.07, 0, "angry", t2);
      poly(c, [
        [
          0.32,
          0.12
        ],
        [
          0.44,
          0.18
        ],
        [
          0.36,
          0.06
        ]
      ]);
      paint(c, "#fff", INK, 0.03);
    } else if (kind === "mite") {
      for (let i = 0; i < 3; i++) for (const s2 of [
        -1,
        1
      ]) tube(c, [
        s2 * 0.14,
        0.02 + i * 0.08,
        s2 * 0.32,
        i * 0.09 - 0.04,
        s2 * (0.36 + Math.sin(t2 * 24 + i) * 0.04),
        0.12 + i * 0.09
      ], 0.045, INK);
      ell(c, 0, 0.04, 0.28, 0.24);
      paint(c, grad(c, -0.2, 0.26, "#ff6a5a", "#b81e3a"));
      for (const [x, y] of [
        [
          -0.12,
          -0.08
        ],
        [
          0.1,
          0.14
        ],
        [
          -0.04,
          0.16
        ]
      ]) {
        ell(c, x, y, 0.035);
        c.fillStyle = "rgba(80,0,30,0.45)";
        c.fill();
      }
      eyes(c, 0.08, -0.02, 0.09, 0.075, 0, "angry", t2);
    } else if (kind === "moth") {
      for (const s2 of [
        -1,
        1
      ]) {
        const w = Math.sin(t2 * 16) * 0.16;
        c.save();
        c.rotate(s2 * w);
        ell(c, s2 * 0.27, -0.1, 0.25, 0.19, s2 * -0.4);
        paint(c, "#c8b8e8");
        ell(c, s2 * 0.28, -0.1, 0.09);
        paint(c, "#8a6ad8", INK, 0.03);
        ell(c, s2 * 0.22, 0.17, 0.16, 0.13, s2 * 0.5);
        paint(c, "#b0a0d8");
        c.restore();
      }
      ell(c, 0, 0.06, 0.1, 0.24);
      paint(c, "#f0e8ff");
      ell(c, 0, -0.17, 0.14, 0.125);
      paint(c, "#f0e8ff");
      for (const s2 of [
        -1,
        1
      ]) tube(c, [
        s2 * 0.05,
        -0.28,
        s2 * 0.1,
        -0.42,
        s2 * 0.22,
        -0.42
      ], 0.03, "#8a6ad8");
      eyes(c, 0, -0.18, 0.065, 0.055, 0, full ? "happy" : "", t2);
      if (full) {
        ell(c, 0, 0.34, 0.15, 0.17);
        paint(c, "#ffb52a");
        ell(c, -0.05, 0.28, 0.035, 0.05);
        c.fillStyle = "#fff";
        c.fill();
      }
    } else if (kind === "dart") {
      for (const [x, r] of [
        [
          -0.02,
          0.5
        ],
        [
          0.08,
          -0.1
        ]
      ]) for (const s2 of [
        -1,
        1
      ]) {
        c.save();
        c.translate(x, -0.02);
        c.rotate(s2 * (1.1 + r * 0.3) + Math.sin(t2 * 50) * 0.12);
        ell(c, 0, -0.24, 0.06, 0.25);
        paint(c, "rgba(180,248,255,0.85)", INK, 0.03);
        c.restore();
      }
      tube(c, [
        0.08,
        0,
        -0.26,
        0.03,
        -0.56,
        0
      ], 0.09, "#2ab8c8");
      for (const x of [
        -0.18,
        -0.34,
        -0.48
      ]) {
        rr(c, x - 0.02, -0.04, 0.04, 0.1, 0.01);
        c.fillStyle = "#ffe14a";
        c.fill();
      }
      ell(c, 0.18, 0, 0.17, 0.14);
      paint(c, "#2ab8c8");
      eyes(c, 0.22, -0.03, 0.075, 0.075, 0, "angry", t2);
    }
    if (lit > 0) {
      c.globalAlpha = 0.45;
      ell(c, 0, 0, 0.36, 0.28);
      c.fillStyle = "#fff";
      c.fill();
      c.globalAlpha = 1;
    }
    c.restore();
  }
  function drawPaw(c, { t: t2 = 0, lit = 0, up = 0 } = {}) {
    c.save();
    const z = 1.15 + up * 0.18;
    c.scale(z, z);
    c.beginPath();
    c.moveTo(0.1, -0.5);
    c.lineTo(30, -3);
    c.lineTo(30, 3);
    c.lineTo(0.1, 0.5);
    c.closePath();
    paint(c, "#8a5636", INK, 0.08);
    for (let i = 0; i < 24; i++) {
      curve(c, [
        0.8 + i * 0.7,
        -0.4 + i % 3 * 0.36,
        0.95 + i * 0.7,
        -0.32 + i % 3 * 0.36,
        0.82 + i * 0.7,
        -0.22 + i % 3 * 0.36
      ]);
      paint(c, null, "rgba(50,20,20,0.4)", 0.06);
    }
    for (const [x, y] of [
      [
        -0.52,
        -0.48
      ],
      [
        -0.72,
        -0.17
      ],
      [
        -0.72,
        0.17
      ],
      [
        -0.52,
        0.48
      ]
    ]) {
      poly(c, [
        [
          x + 0.06,
          y - 0.1
        ],
        [
          x - 0.36,
          y * 1.08
        ],
        [
          x + 0.06,
          y + 0.1
        ]
      ]);
      paint(c, "#fff8e8", INK, 0.055);
      ell(c, x + 0.06, y, 0.22, 0.17);
      paint(c, "#a86a44", INK, 0.07);
    }
    ell(c, 0, 0, 0.62, 0.62);
    paint(c, "#a86a44", INK, 0.08);
    ell(c, 0.06, 0, 0.32, 0.36);
    paint(c, "#ffb0a0", INK, 0.05);
    for (const [x, y] of [
      [
        -0.42,
        -0.36
      ],
      [
        -0.54,
        -0.13
      ],
      [
        -0.54,
        0.13
      ],
      [
        -0.42,
        0.36
      ]
    ]) {
      ell(c, x, y, 0.09, 0.075);
      c.fillStyle = "#ffb0a0";
      c.fill();
    }
    if (lit > 0) {
      c.globalAlpha = 0.4;
      ell(c, 0, 0, 0.62);
      c.fillStyle = "#fff";
      c.fill();
      c.globalAlpha = 1;
    }
    void t2;
    c.restore();
  }
  var drawBear = (c) => {
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.42, -0.42, 0.2);
      paint(c, "#8a5636");
      ell(c, s2 * 0.42, -0.42, 0.1);
      c.fillStyle = "#ffb0a0";
      c.fill();
    }
    ell(c, 0, 0, 0.6, 0.54);
    paint(c, "#a86a44");
    ell(c, 0, 0.2, 0.3, 0.23);
    paint(c, "#f0d0a8");
    ell(c, 0, 0.09, 0.11, 0.08);
    paint(c, INK);
    eyes(c, 0, -0.12, 0.22, 0.12, 1, "angry", 0);
    rr(c, -0.12, 0.24, 0.24, 0.1, 0.03);
    paint(c, "#fff", INK, 0.035);
  };
  function drawQueen(c, { look = {}, t: t2 = 0, mood = "", wave = 0 } = {}) {
    const [a, b] = STRIPE[look.stripe] || STRIPE.classic, br = Math.sin(t2 * 2.6) * 0.02;
    for (const s2 of [
      -1,
      1
    ]) {
      c.save();
      c.translate(s2 * 0.16, -0.12);
      c.rotate(s2 * (0.5 + Math.sin(t2 * 9) * 0.09));
      ell(c, s2 * 0.38, -0.2, 0.36, 0.21, s2 * -0.5);
      paint(c, "rgba(228,248,255,0.9)", INK, 0.045);
      c.restore();
    }
    const cape = () => {
      c.beginPath();
      c.moveTo(-0.2, -0.1);
      c.quadraticCurveTo(-0.62, 0.3, -0.52, 0.62);
      c.quadraticCurveTo(0, 0.78, 0.52, 0.62);
      c.quadraticCurveTo(0.62, 0.3, 0.2, -0.1);
      c.closePath();
    };
    cape();
    flag(c, colsOf(CAPE, look.cape), [
      -0.6,
      -0.1,
      1.2,
      0.86
    ], dirOf(look.cape));
    cape();
    paint(c, null);
    c.save();
    c.translate(0, 0.26 + br);
    poly(c, [
      [
        -0.1,
        0.36
      ],
      [
        0,
        0.56
      ],
      [
        0.1,
        0.36
      ]
    ]);
    paint(c, b);
    ell(c, 0, 0, 0.35, 0.42);
    c.fillStyle = a;
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = b;
    for (const y of [
      -0.16,
      0.06,
      0.27
    ]) {
      c.beginPath();
      c.moveTo(-0.4, y);
      c.quadraticCurveTo(0, y + 0.1, 0.4, y);
      c.lineTo(0.4, y + 0.11);
      c.quadraticCurveTo(0, y + 0.21, -0.4, y + 0.11);
      c.closePath();
      c.fill();
    }
    c.restore();
    ell(c, 0, 0, 0.35, 0.42);
    paint(c, null);
    c.restore();
    for (const s2 of [
      -1,
      1
    ]) {
      const up = s2 > 0 ? wave : 0;
      tube(c, [
        s2 * 0.28,
        0.06,
        s2 * 0.48,
        0.12 - up * 0.2,
        s2 * (0.42 + up * 0.12),
        0.28 - up * (0.62 + Math.sin(t2 * 14) * 0.08)
      ], 0.075, b);
    }
    for (const s2 of [
      -1,
      1
    ]) {
      tube(c, [
        s2 * 0.12,
        -0.6,
        s2 * 0.18,
        -0.84,
        s2 * 0.34,
        -0.84 + Math.sin(t2 * 5 + s2) * 0.03
      ], 0.035, b);
      ell(c, s2 * 0.35, -0.84 + Math.sin(t2 * 5 + s2) * 0.03, 0.06);
      paint(c, a);
    }
    ell(c, 0, -0.34, 0.37, 0.32);
    paint(c, a);
    ell(c, -0.17, -0.5, 0.08, 0.04, -0.5);
    c.fillStyle = "rgba(255,255,255,0.7)";
    c.fill();
    eyes(c, 0, -0.36, 0.15, 0.115, -1.2, mood, t2);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.27, -0.2, 0.07, 0.045);
      c.fillStyle = "rgba(255,110,130,0.7)";
      c.fill();
    }
    c.beginPath();
    if (mood === "dizzy") c.arc(0, -0.1, 0.07, Math.PI * 1.15, Math.PI * 1.85);
    else c.arc(0, -0.2, 0.08, 0.25, Math.PI - 0.25);
    paint(c, null, INK, 0.04);
    c.save();
    c.translate(0, -0.6);
    if (look.hat && look.hat !== "hat_none") hat(c, look.hat.replace("hat_", ""), t2);
    else {
      c.scale(0.8, 0.8);
      hat(c, "crown");
    }
    c.restore();
  }
  function drawBee(c, t2, a = "#ffce2e") {
    wings(c, 0, -0.06, 0.06, 0.1, t2);
    striped(c, 0, 0.03, 0.14, 0.1, a, INK, 3);
    ell(c, 0.13, 0.01, 0.08);
    paint(c, a, INK, 0.035);
    ell(c, 0.155, 0, 0.02);
    c.fillStyle = INK;
    c.fill();
  }
  function drawCoin(c) {
    hex(c, 0.66);
    paint(c, "#ffc93a", INK, 0.12);
    hex(c, 0.42);
    c.fillStyle = "#ff9e14";
    c.fill();
    ell(c, -0.14, -0.16, 0.12, 0.08, -0.6);
    c.fillStyle = "#fff3c0";
    c.fill();
  }
  var DRAW = {
    ...Object.fromEntries(Object.keys(IN).map((k) => [
      k,
      (c) => drawCell(c, k, {
        t: 0.4,
        fill: 0.7
      })
    ])),
    ...Object.fromEntries([
      "wasp",
      "mite",
      "moth",
      "hornet",
      "dart"
    ].map((k) => [
      k,
      (c) => drawFoe(c, k, {
        t: 0.1
      })
    ])),
    boss: drawBear
  };
  var G = "#ffd23f";
  var W = "#ffffff";
  var FINDS = {
    daisy: [
      [
        "l",
        [
          0,
          0.58,
          0.04,
          0.3,
          0,
          0
        ],
        0.07,
        "#4aa63a"
      ],
      [
        "s",
        0,
        -0.14,
        0.46,
        10,
        0.55,
        W
      ],
      [
        "e",
        0,
        -0.14,
        0.17,
        0.17,
        G
      ]
    ],
    dipper: [
      [
        "l",
        [
          0.46,
          -0.56,
          0.2,
          -0.2,
          0,
          0.02
        ],
        0.09,
        "#c98a52"
      ],
      [
        "e",
        -0.16,
        0.22,
        0.3,
        0.32,
        "#e0a052",
        0.7
      ],
      [
        "k",
        [
          -0.38,
          0.06,
          -0.2,
          0.1,
          0,
          0.36
        ],
        0.05
      ],
      [
        "k",
        [
          -0.24,
          -0.02,
          -0.04,
          0.06,
          0.1,
          0.24
        ],
        0.05
      ],
      [
        "e",
        -0.3,
        0.52,
        0.1,
        0.12,
        "#ffb52a"
      ]
    ],
    butterfly: [
      [
        "e",
        -0.28,
        -0.16,
        0.28,
        0.26,
        "#ff8a3a",
        0.5
      ],
      [
        "e",
        0.28,
        -0.16,
        0.28,
        0.26,
        "#ff8a3a",
        -0.5
      ],
      [
        "e",
        -0.22,
        0.24,
        0.2,
        0.18,
        G,
        -0.4
      ],
      [
        "e",
        0.22,
        0.24,
        0.2,
        0.18,
        G,
        0.4
      ],
      [
        "e",
        0,
        0.02,
        0.07,
        0.36,
        INK
      ],
      [
        "d",
        -0.3,
        -0.18,
        0.09,
        0.09,
        W
      ],
      [
        "d",
        0.3,
        -0.18,
        0.09,
        0.09,
        W
      ]
    ],
    goldcomb: [
      [
        "p",
        [
          [
            0,
            -0.6
          ],
          [
            0.3,
            -0.42
          ],
          [
            0.3,
            -0.08
          ],
          [
            0,
            0.1
          ],
          [
            -0.3,
            -0.08
          ],
          [
            -0.3,
            -0.42
          ]
        ],
        G
      ],
      [
        "p",
        [
          [
            -0.3,
            -0.08
          ],
          [
            0,
            0.1
          ],
          [
            0,
            0.44
          ],
          [
            -0.3,
            0.6
          ],
          [
            -0.6,
            0.44
          ],
          [
            -0.6,
            0.1
          ]
        ],
        "#ffb52a"
      ],
      [
        "p",
        [
          [
            0.3,
            -0.08
          ],
          [
            0.6,
            0.1
          ],
          [
            0.6,
            0.44
          ],
          [
            0.3,
            0.6
          ],
          [
            0,
            0.44
          ],
          [
            0,
            0.1
          ]
        ],
        "#fff3a0"
      ],
      [
        "h",
        -0.12,
        -0.34,
        0.07
      ]
    ],
    lavendersprig: [
      [
        "l",
        [
          0,
          0.6,
          0.04,
          0,
          0,
          -0.3
        ],
        0.05,
        "#4aa06a"
      ],
      [
        "e",
        0,
        -0.44,
        0.1,
        0.14,
        "#9a6af0"
      ],
      [
        "e",
        -0.13,
        -0.26,
        0.1,
        0.13,
        "#b48aff",
        0.4
      ],
      [
        "e",
        0.13,
        -0.26,
        0.1,
        0.13,
        "#b48aff",
        -0.4
      ],
      [
        "e",
        -0.14,
        -0.04,
        0.1,
        0.13,
        "#9a6af0",
        0.4
      ],
      [
        "e",
        0.14,
        -0.04,
        0.1,
        0.13,
        "#9a6af0",
        -0.4
      ],
      [
        "e",
        0,
        0.12,
        0.09,
        0.12,
        "#b48aff"
      ]
    ],
    perfume: [
      [
        "r",
        -0.34,
        -0.12,
        0.68,
        0.62,
        0.14,
        "#d8b0ff"
      ],
      [
        "r",
        -0.1,
        -0.34,
        0.2,
        0.24,
        0.03,
        G
      ],
      [
        "e",
        0.26,
        -0.36,
        0.16,
        0.12,
        "#ff7ab8"
      ],
      [
        "r",
        -0.18,
        0.08,
        0.36,
        0.24,
        0.05,
        W
      ],
      [
        "h",
        -0.22,
        0,
        0.06
      ]
    ],
    soap: [
      [
        "r",
        -0.46,
        -0.06,
        0.92,
        0.5,
        0.2,
        "#c8a0ff"
      ],
      [
        "r",
        -0.28,
        0.06,
        0.56,
        0.24,
        0.1,
        "#e4ccff"
      ],
      [
        "e",
        -0.24,
        -0.3,
        0.17,
        0.17,
        "#e8f8ff"
      ],
      [
        "e",
        0.12,
        -0.4,
        0.13,
        0.13,
        "#e8f8ff"
      ],
      [
        "e",
        0.36,
        -0.2,
        0.1,
        0.1,
        "#e8f8ff"
      ]
    ],
    amethyst: [
      [
        "p",
        [
          [
            -0.44,
            0.44
          ],
          [
            -0.5,
            0
          ],
          [
            -0.34,
            -0.2
          ],
          [
            -0.16,
            0.44
          ]
        ],
        "#8a4ae0"
      ],
      [
        "p",
        [
          [
            -0.2,
            0.48
          ],
          [
            -0.22,
            -0.3
          ],
          [
            0.02,
            -0.6
          ],
          [
            0.24,
            -0.26
          ],
          [
            0.2,
            0.48
          ]
        ],
        "#b48aff"
      ],
      [
        "p",
        [
          [
            0.18,
            0.46
          ],
          [
            0.32,
            -0.12
          ],
          [
            0.5,
            0.08
          ],
          [
            0.44,
            0.44
          ]
        ],
        "#7a34d0"
      ],
      [
        "h",
        -0.06,
        -0.24,
        0.07
      ]
    ],
    cherry: [
      [
        "l",
        [
          -0.22,
          0.12,
          -0.1,
          -0.3,
          0.16,
          -0.52
        ],
        0.05,
        "#4aa03a"
      ],
      [
        "l",
        [
          0.26,
          0.2,
          0.26,
          -0.2,
          0.16,
          -0.52
        ],
        0.05,
        "#4aa03a"
      ],
      [
        "e",
        -0.24,
        0.24,
        0.24,
        0.24,
        "#e8284e"
      ],
      [
        "e",
        0.28,
        0.32,
        0.24,
        0.24,
        "#e8284e"
      ],
      [
        "e",
        0.36,
        -0.46,
        0.2,
        0.1,
        "#5cc84a",
        0.3
      ],
      [
        "h",
        -0.32,
        0.14,
        0.06
      ]
    ],
    ladder: [
      [
        "l",
        [
          -0.3,
          0.58,
          -0.24,
          0,
          -0.18,
          -0.58
        ],
        0.09,
        "#c98a52"
      ],
      [
        "l",
        [
          0.3,
          0.58,
          0.24,
          0,
          0.18,
          -0.58
        ],
        0.09,
        "#c98a52"
      ],
      [
        "l",
        [
          -0.26,
          0.34,
          0,
          0.34,
          0.26,
          0.34
        ],
        0.07,
        "#e0a868"
      ],
      [
        "l",
        [
          -0.24,
          0.02,
          0,
          0.02,
          0.24,
          0.02
        ],
        0.07,
        "#e0a868"
      ],
      [
        "l",
        [
          -0.2,
          -0.3,
          0,
          -0.3,
          0.2,
          -0.3
        ],
        0.07,
        "#e0a868"
      ]
    ],
    basket: [
      [
        "l",
        [
          -0.4,
          0,
          0,
          -0.9,
          0.4,
          0
        ],
        0.08,
        "#a86a3a"
      ],
      [
        "e",
        -0.18,
        -0.08,
        0.17,
        0.17,
        "#e8384e"
      ],
      [
        "e",
        0.16,
        -0.1,
        0.17,
        0.17,
        "#5cc84a"
      ],
      [
        "p",
        [
          [
            -0.5,
            0
          ],
          [
            0.5,
            0
          ],
          [
            0.38,
            0.5
          ],
          [
            -0.38,
            0.5
          ]
        ],
        "#e0a868"
      ],
      [
        "l",
        [
          -0.42,
          0.24,
          0,
          0.3,
          0.42,
          0.24
        ],
        0.05,
        "#a86a3a"
      ]
    ],
    sunset: [
      [
        "e",
        0,
        0,
        0.52,
        0.52,
        "#ff9a4a"
      ],
      [
        "e",
        0,
        0.06,
        0.28,
        0.28,
        "#ffe14a"
      ],
      [
        "p",
        [
          [
            -0.5,
            0.14
          ],
          [
            -0.2,
            0
          ],
          [
            0.1,
            0.16
          ],
          [
            0.3,
            0.04
          ],
          [
            0.5,
            0.14
          ],
          [
            0.3,
            0.42
          ],
          [
            0,
            0.52
          ],
          [
            -0.3,
            0.42
          ]
        ],
        "#8a4aa0"
      ]
    ],
    umbrella: [
      [
        "l",
        [
          0,
          -0.5,
          0,
          0.2,
          0,
          0.4
        ],
        0.06,
        "#8a5a36"
      ],
      [
        "l",
        [
          0,
          0.4,
          0.04,
          0.6,
          0.2,
          0.46
        ],
        0.06,
        "#8a5a36"
      ],
      [
        "p",
        [
          [
            -0.56,
            0
          ],
          [
            -0.42,
            -0.36
          ],
          [
            0,
            -0.54
          ],
          [
            0.42,
            -0.36
          ],
          [
            0.56,
            0
          ],
          [
            0.28,
            -0.1
          ],
          [
            0,
            0
          ],
          [
            -0.28,
            -0.1
          ]
        ],
        "#4a9af0"
      ],
      [
        "p",
        [
          [
            -0.28,
            -0.1
          ],
          [
            0,
            -0.54
          ],
          [
            0.28,
            -0.1
          ],
          [
            0,
            0
          ]
        ],
        W
      ]
    ],
    boots: [
      [
        "p",
        [
          [
            -0.34,
            -0.5
          ],
          [
            0.04,
            -0.5
          ],
          [
            0.06,
            0.12
          ],
          [
            0.44,
            0.2
          ],
          [
            0.46,
            0.48
          ],
          [
            -0.34,
            0.48
          ]
        ],
        "#ffd23f"
      ],
      [
        "r",
        -0.38,
        -0.56,
        0.46,
        0.14,
        0.04,
        "#ff9a2e"
      ],
      [
        "r",
        -0.38,
        0.42,
        0.88,
        0.12,
        0.04,
        "#e0981e"
      ],
      [
        "h",
        -0.2,
        -0.2,
        0.06
      ]
    ],
    frogking: [
      [
        "e",
        0,
        0.16,
        0.44,
        0.36,
        "#6ac84a"
      ],
      [
        "e",
        -0.22,
        -0.18,
        0.15,
        0.15,
        "#6ac84a"
      ],
      [
        "e",
        0.22,
        -0.18,
        0.15,
        0.15,
        "#6ac84a"
      ],
      [
        "d",
        -0.22,
        -0.18,
        0.07
      ],
      [
        "d",
        0.22,
        -0.18,
        0.07
      ],
      [
        "p",
        [
          [
            -0.18,
            -0.3
          ],
          [
            -0.22,
            -0.58
          ],
          [
            -0.07,
            -0.44
          ],
          [
            0,
            -0.62
          ],
          [
            0.07,
            -0.44
          ],
          [
            0.22,
            -0.58
          ],
          [
            0.18,
            -0.3
          ]
        ],
        G
      ],
      [
        "k",
        [
          -0.22,
          0.2,
          0,
          0.36,
          0.22,
          0.2
        ],
        0.05
      ]
    ],
    rainbowdrop: [
      [
        "p",
        [
          [
            0,
            -0.6
          ],
          [
            0.3,
            -0.06
          ],
          [
            0.34,
            0.2
          ],
          [
            0.18,
            0.46
          ],
          [
            0,
            0.52
          ],
          [
            -0.18,
            0.46
          ],
          [
            -0.34,
            0.2
          ],
          [
            -0.3,
            -0.06
          ]
        ],
        "#7ad8ff"
      ],
      [
        "l",
        [
          -0.22,
          0.24,
          0,
          -0.1,
          0.22,
          0.24
        ],
        0.07,
        "#ff5a7a"
      ],
      [
        "l",
        [
          -0.16,
          0.32,
          0,
          0.06,
          0.16,
          0.32
        ],
        0.07,
        G
      ],
      [
        "h",
        -0.1,
        -0.2,
        0.06
      ]
    ],
    mooncake: [
      [
        "e",
        0,
        0.08,
        0.5,
        0.42,
        "#d88a3a"
      ],
      [
        "e",
        0,
        0,
        0.5,
        0.4,
        "#f0b45a"
      ],
      [
        "s",
        0,
        0,
        0.26,
        8,
        0.7,
        "#d88a3a"
      ],
      [
        "e",
        0,
        0,
        0.1,
        0.1,
        "#ffe14a"
      ]
    ],
    owl: [
      [
        "e",
        0,
        0.1,
        0.38,
        0.44,
        "#9a6a4a"
      ],
      [
        "p",
        [
          [
            -0.34,
            -0.2
          ],
          [
            -0.36,
            -0.52
          ],
          [
            -0.1,
            -0.3
          ]
        ],
        "#9a6a4a"
      ],
      [
        "p",
        [
          [
            0.34,
            -0.2
          ],
          [
            0.36,
            -0.52
          ],
          [
            0.1,
            -0.3
          ]
        ],
        "#9a6a4a"
      ],
      [
        "e",
        -0.15,
        -0.1,
        0.16,
        0.16,
        W
      ],
      [
        "e",
        0.15,
        -0.1,
        0.16,
        0.16,
        W
      ],
      [
        "d",
        -0.13,
        -0.1,
        0.07
      ],
      [
        "d",
        0.13,
        -0.1,
        0.07
      ],
      [
        "p",
        [
          [
            -0.06,
            0
          ],
          [
            0.06,
            0
          ],
          [
            0,
            0.13
          ]
        ],
        "#ffb52a"
      ],
      [
        "e",
        0,
        0.32,
        0.2,
        0.17,
        "#e8c8a0"
      ]
    ],
    candle: [
      [
        "r",
        -0.17,
        -0.14,
        0.34,
        0.6,
        0.05,
        "#fff0c4"
      ],
      [
        "p",
        [
          [
            0,
            -0.62
          ],
          [
            0.13,
            -0.32
          ],
          [
            0,
            -0.18
          ],
          [
            -0.13,
            -0.32
          ]
        ],
        "#ff9a2e"
      ],
      [
        "e",
        0,
        -0.32,
        0.055,
        0.09,
        "#fff3a0"
      ],
      [
        "e",
        0,
        0.48,
        0.42,
        0.1,
        G
      ],
      [
        "l",
        [
          -0.17,
          0,
          -0.2,
          0.1,
          -0.15,
          0.2
        ],
        0.06,
        "#fff8e0"
      ]
    ],
    nightcrown: [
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
        "#6a5af0"
      ],
      [
        "r",
        -0.5,
        0.22,
        1,
        0.2,
        0.05,
        "#3a2a9a"
      ],
      [
        "s",
        0,
        0.02,
        0.17,
        5,
        0.5,
        G
      ],
      [
        "d",
        -0.3,
        0.32,
        0.05,
        0.05,
        W
      ],
      [
        "d",
        0.3,
        0.32,
        0.05,
        0.05,
        W
      ]
    ]
  };
  var drawFind = (c, id) => parts(c, FINDS[id] || FINDS.daisy);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/render/view.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/render/loot.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/ui/pads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/render/ground.js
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
    let g = null, key2 = "";
    const { c, size } = v;
    return {
      clear() {
        g = null;
      },
      // paint(q, w, h) in pixels of the stage; field(q, fn) paints in units of the world
      draw(id, paint2) {
        if (!g || key2 !== id) {
          g = canvas.ownerDocument.createElement("canvas");
          g.width = Math.max(1, canvas.width);
          g.height = Math.max(1, canvas.height);
          const q = g.getContext("2d");
          q.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
          paint2(q, size.w, size.h);
          key2 = id;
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/render/renderer.js
  function createRenderer(canvas) {
    const v = createView(canvas, (z, zoom) => fit(z, zoom, [
      -3.7,
      -4.05,
      3.7,
      4.05
    ]), () => ground?.clear()), { c, size, at } = v, ground = createGround(v, canvas), loot = createLoot(v, drawCoin);
    let ouch = 0, cheer = 0, trail = [], slam = null, seen = /* @__PURE__ */ new Map();
    function paintGround(q, w, h, id) {
      const P = WORLD[id], R = Math.max(w, h) * 0.72, g = q.createRadialGradient(size.cx, size.cy, size.s * 1.5, size.cx, size.cy, R);
      g.addColorStop(0, P.mid);
      g.addColorStop(1, P.out);
      q.fillStyle = g;
      q.fillRect(0, 0, w, h);
      const far = size.s * 4.15;
      for (let i = 0; i < 90; i++) {
        const x = rnd(i, 1) * w, y = rnd(i, 2) * h, d = Math.hypot(x - size.cx, y - size.cy);
        if (d < size.s * 3.7) continue;
        q.save();
        q.translate(x, y);
        q.rotate(rnd(i, 3) * T);
        const z = size.s * (0.3 + rnd(i, 4) * 0.35);
        ell(q, 0, 0, z, z * 0.42);
        q.fillStyle = P.leaf[i % 2];
        q.fill();
        q.restore();
      }
      for (let i = 0; i < 70; i++) {
        const x = rnd(i, 5) * w, y = rnd(i, 6) * h, d = Math.hypot(x - size.cx, y - size.cy);
        if (d < far) continue;
        const z = size.s * (0.13 + rnd(i, 7) * 0.16);
        q.save();
        q.translate(x, y);
        q.rotate(rnd(i, 8) * T);
        q.fillStyle = P.bloom[i % 2];
        if (id === "lavender") for (let k = 0; k < 6; k++) {
          ell(q, (k % 2 - 0.5) * z * 0.6, k * z * 0.5 - z, z * 0.36, z * 0.44);
          q.fill();
        }
        else {
          for (let k = 0; k < 5; k++) {
            const a = k * T / 5;
            ell(q, Math.cos(a) * z * 0.62, Math.sin(a) * z * 0.62, z * 0.5);
            q.fill();
          }
          q.fillStyle = P.bloom[2];
          ell(q, 0, 0, z * 0.38);
          q.fill();
        }
        q.restore();
      }
      ground.field(q, () => {
        for (const [a, b] of [
          [
            0,
            0
          ],
          ...SPOTS
        ]) {
          const p = pos(a, b);
          q.save();
          q.translate(p.x, p.y);
          hex(q, 0.52);
          q.fillStyle = P.hex;
          q.fill();
          q.restore();
        }
      });
    }
    function cell(run, x, o) {
      const t2 = o.time, sh = clamp(1 - (x.t - (x.shot ?? -9)) / 0.25, 0, 1), p = x.pop, M = run.maxHp(x), full = x.kind === "honey" && x.fill >= 1;
      let k = 0.96 + p * 0.16 + (full ? Math.abs(Math.sin(t2 * 5 + x.id)) * 0.05 : 0);
      if (x.lit > 0.75) c.translate(Math.sin(t2 * 70) * 0.03, 0);
      if (full) {
        c.save();
        c.rotate(t2 * 0.7);
        star(c, 0, 0, 0.78, 12, 0.76);
        c.fillStyle = "rgba(255,232,120,0.75)";
        c.fill();
        c.restore();
      }
      c.save();
      c.scale(k, k);
      let dir;
      if (x.kind === "cannon") {
        const f = run.shots.find((s2) => s2.kind === "cannon" && s2.x0 === x.x && s2.y0 === x.y);
        if (f) {
          const a = v.toScreen(x.x, x.y), b = v.toScreen(f.f.x, f.f.y);
          seen.set(x.id, Math.atan2(b.y - a.y, b.x - a.x));
        }
        dir = seen.get(x.id);
      }
      drawCell(c, x.kind, {
        t: t2 + x.id,
        lv: x.lv,
        fill: x.fill,
        shot: sh,
        crown: x.crown,
        flat: size.turned,
        dir
      });
      c.restore();
      if (x.lv) pips(c, x.lv, 0.37);
      lifeBar(c, x.hp / M, -0.5, 0.6);
      if (run.phase !== "over" && run.gold >= run.upPrice(x) && !full) {
        const y = 0.2 - Math.abs(Math.sin(t2 * 4 + x.q)) * 0.05;
        poly(c, [
          [
            0.36,
            y - 0.17
          ],
          [
            0.5,
            y
          ],
          [
            0.42,
            y
          ],
          [
            0.42,
            y + 0.13
          ],
          [
            0.3,
            y + 0.13
          ],
          [
            0.3,
            y
          ],
          [
            0.22,
            y
          ]
        ]);
        paint(c, "#6ae04a", INK, 0.04);
      }
    }
    function world(run, o) {
      const id = WORLDS[worldOf(run.level, WORLDS.length)], P = WORLD[id], t2 = o.time;
      v.shake(o.shake);
      ground.draw(id, (q, w, h) => paintGround(q, w, h, id));
      ouch = Math.max(0, ouch - v.dt * 1.4);
      cheer = Math.max(0, cheer - v.dt);
      const can = run.phase !== "over" && run.gold >= run.price(run.sel);
      for (const [q, r] of run.places()) {
        const p = pos(q, r);
        at(p.x, p.y, () => {
          const z = can ? 0.92 + Math.sin(t2 * 4 + q + r) * 0.03 : 0.88;
          c.scale(z, z);
          hex(c, 0.53, size.turned);
          c.globalAlpha = can ? 0.95 : 0.55;
          c.setLineDash([
            0.16,
            0.12
          ]);
          paint(c, can ? "rgba(255,255,255,0.35)" : null, "#fff", 0.05);
          c.setLineDash([]);
          if (can) {
            rr(c, -0.05, -0.17, 0.1, 0.34, 0.04);
            c.fillStyle = "#fff";
            c.fill();
            rr(c, -0.17, -0.05, 0.34, 0.1, 0.04);
            c.fill();
          }
          c.globalAlpha = 1;
        });
      }
      for (const x of run.cells) if (x.kind === "flower") at(x.x, x.y, () => {
        ell(c, 0, 0, 1.35 + Math.sin(t2 * 2 + x.id) * 0.06);
        c.fillStyle = "rgba(255,150,210,0.2)";
        c.fill();
      });
      for (const x of [
        ...run.cells
      ].sort((a, b) => v.toScreen(a.x, a.y).y - v.toScreen(b.x, b.y).y)) at(x.x, x.y, () => cell(run, x, o));
      const near2 = run.foes.some((f) => f.kind !== "boss" && Math.hypot(f.x, f.y) < 1.3), aimed = run.boss?.aim?.queen, mood = run.phase === "over" || ouch > 0 ? "dizzy" : run.phase === "clear" || cheer > 0 ? "happy" : near2 || aimed ? "scared" : "";
      at(0, 0, () => {
        hex(c, 0.6, size.turned);
        paint(c, "#ffb52a", INK, 0.06);
        hex(c, 0.5, size.turned);
        c.fillStyle = "#ffe9a0";
        c.fill();
        c.translate(ouch > 0 ? Math.sin(ouch * 60) * 0.05 : 0, -0.06);
        c.scale(0.9, 0.9);
        drawQueen(c, {
          look: v.look,
          t: t2,
          mood,
          wave: mood === "happy" ? 1 : 0
        });
      });
      if (o.cursor?.on) {
        const p = pos(o.cursor.x, o.cursor.y);
        at(p.x, p.y, () => {
          hex(c, 0.6, size.turned);
          c.setLineDash([
            0.16,
            0.1
          ]);
          c.lineDashOffset = -t2;
          paint(c, null, "#fff", 0.1);
          c.setLineDash([]);
        });
      }
      const hs = run.cells.filter((x) => x.kind === "honey").slice(0, 7);
      hs.forEach((x, i) => {
        const u = (t2 * 0.22 + i * 0.37) % 1, a = i * 2.4 + 1, k = Math.sin(u * Math.PI), X = x.x + (Math.cos(a) * 5 - x.x) * k, Y = x.y + (Math.sin(a) * 5 - x.y) * k;
        at(X, Y, () => {
          c.scale(u < 0.5 === v.toScreen(Math.cos(a) * 5, Math.sin(a) * 5).x > v.toScreen(x.x, x.y).x ? 1 : -1, 1);
          drawBee(c, t2 + i);
        });
      });
      for (const s2 of run.shots) {
        const u = Math.min(1, s2.t / s2.dur);
        at(s2.x, s2.y, () => {
          if (s2.kind === "cannon") {
            c.translate(0, -Math.sin(u * Math.PI) * 0.7);
            ell(c, 0, 0, 0.17 + s2.lv * 0.01);
            paint(c, "#ffae1e", INK, 0.05);
            ell(c, -0.05, -0.05, 0.045);
            c.fillStyle = "#fff";
            c.fill();
          } else {
            const a = v.toScreen(s2.x0, s2.y0), b = v.toScreen(s2.f.x, s2.f.y);
            c.rotate(Math.atan2(b.y - a.y, b.x - a.x));
            poly(c, [
              [
                0.2,
                0
              ],
              [
                -0.1,
                -0.07
              ],
              [
                -0.1,
                0.07
              ]
            ]);
            paint(c, s2.kind === "queen" ? "#ffd23f" : "#fff", INK, 0.04);
          }
        });
      }
      for (const f of run.foes) if (f.kind !== "boss") at(f.x, f.y, () => {
        const sx = v.toScreen(f.x, f.y).x - size.cx, face = (sx > 0 ? -1 : 1) * (f.full ? -1 : 1);
        c.save();
        c.scale(face * 1.05, 1.05);
        drawFoe(c, f.kind, {
          t: f.t,
          lit: f.lit,
          full: f.full
        });
        c.restore();
        lifeBar(c, f.hp / f.max, f.kind === "hornet" ? -0.72 : f.kind === "mite" ? -0.3 : -0.55, f.kind === "hornet" ? 0.8 : 0.5);
      });
      paw(run, t2);
      trail = trail.filter((p) => (p.t += v.dt) < 0.45);
      const col = TRAILS[v.look.trail] || TRAILS.pollen;
      trail.forEach((p, i) => at(p.x, p.y, () => {
        c.globalAlpha = 1 - p.t / 0.45;
        star(c, Math.sin(p.x * 40 + i) * 0.08, 0, 0.17 * (1 - p.t), 5, 0.55, i);
        c.fillStyle = col[i % col.length];
        c.fill();
        c.globalAlpha = 1;
      }));
      loot.gift(run.gift, RUN.build.gift.life, t2);
      drift(v, t2, P.air, id === "rain" ? 40 : 18, P.drift);
    }
    function paw(run, t2) {
      const f = run.boss;
      if (slam && (slam.t += v.dt) > 0.4) slam = null;
      if (!f) return;
      const a = f.aim, u = a ? a.t / PAW.warn : 0;
      if (a) at(a.x, a.y, () => {
        const k = 0.5 + 0.5 * Math.sin(t2 * 16);
        ell(c, 0, 0, 1);
        c.fillStyle = `rgba(200,20,50,${0.18 + u * 0.3})`;
        c.fill();
        paint(c, null, k > 0.5 ? "#ff3a4a" : "#fff", 0.07);
        ell(c, 0, 0, Math.max(0.05, 1 - u));
        paint(c, null, "#ff3a4a", 0.06);
      });
      let x = f.x, y = f.y, up = a ? Math.min(1, u * 1.4) : 0;
      if (slam) {
        const k = slam.t < 0.1 ? 1 : 1 - (slam.t - 0.1) / 0.3;
        x += (slam.x - x) * k;
        y += (slam.y - y) * k;
        up = 0;
      } else if (a && u > 0.88) {
        const k = (u - 0.88) / 0.12;
        x += (a.x - x) * k;
        y += (a.y - y) * k;
      }
      const w = v.toScreen(f.x, f.y), ang = Math.atan2(w.y - size.cy, w.x - size.cx), sway = Math.sin(t2 * 2) * 0.06;
      at(x, y, () => {
        c.rotate(ang + sway);
        drawPaw(c, {
          t: t2,
          lit: f.lit,
          up
        });
      });
    }
    function title(time) {
      if (!size.w) return;
      const old = {
        cx: size.cx,
        cy: size.cy,
        s: size.s
      };
      if (size.w > size.h * 1.15) Object.assign(size, {
        cx: size.w * 0.29,
        cy: size.h * 0.52,
        s: Math.min(size.h / 7.6, size.w * 0.5 / 7.4)
      });
      v.begin(time);
      ground.draw("title", (q, w, h) => paintGround(q, w, h, "blossom"));
      const K2 = [
        "honey",
        "guard",
        "honey",
        "flower",
        "honey",
        "wax",
        "honey",
        "cannon",
        "honey",
        "guard",
        "flower",
        "honey",
        "wax",
        "honey",
        "honey",
        "guard",
        "honey",
        "flower"
      ];
      SPOTS.filter(([q, r]) => ring(q, r) > 1 && ring(q, r) < 3 || ring(q, r) === 3 && (q * 3 + r * 5) % 4 === 0).forEach(([q, r], i) => {
        const p = pos(q, r);
        at(p.x, p.y, () => drawCell(c, K2[i % K2.length], {
          t: time + i,
          fill: Math.min(1, (time * 0.14 + i * 0.23) % 1.3),
          flat: size.turned,
          crown: i % 7 === 3
        }));
      });
      for (let i = 0; i < 6; i++) {
        const a = time * 0.3 + i * 1.05, X = Math.cos(a) * 3.3, Y = Math.sin(a) * 3.6;
        at(X, Y, () => {
          c.scale(v.toScreen(X, Y).y > size.cy ? -1.6 : 1.6, 1.6);
          drawBee(c, time + i);
        });
      }
      at(0, 0.05, () => {
        c.scale(1.55, 1.55);
        drawQueen(c, {
          look: v.look,
          t: time,
          mood: "happy",
          wave: time % 4 < 1.5 ? 1 : 0
        });
      });
      drift(v, time, "#ffffff", 18, "leaf");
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
        slam = null;
        seen.clear();
        ouch = cheer = 0;
      },
      loot: loot.add,
      cheer() {
        cheer = 1;
      },
      slam(x, y) {
        slam = {
          x,
          y,
          t: 0
        };
      },
      swipe(x, y) {
        trail.push({
          x,
          y,
          t: 0
        });
      },
      icon: (kind) => v.icon((g) => DRAW[kind](g), kind === "boss" ? 1.7 : kind === "hornet" ? 1.75 : kind === "mite" ? 0.85 : 1.3, kind === "boss" ? 0.55 : kind === "mite" ? 0.42 : 0.5),
      portrait(cv, look, time = 0, mood = "") {
        const big = cv.classList.contains("mirror");
        v.onCanvas(cv, (g) => {
          if (big) {
            const tr = TRAILS[look.trail] || TRAILS.pollen;
            for (let i = 0; i < 10; i++) {
              const u = (time * 0.5 + i / 10) % 1, a = u * T;
              star(g, Math.cos(a) * 0.95, Math.sin(a) * 0.4, 0.075, 5, 0.55, i);
              g.globalAlpha = 0.9;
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
        }, big ? 2.15 : 1.9, 0.52);
      },
      albumIcon: (cv, id, known) => v.album(cv, (g) => drawFind(g, id), known)
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/render/particles.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/audio/band.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/audio/song.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/audio/music.js
  var createMusic = (a) => createSong(a, {
    tunes: [
      [
        [
          0,
          76,
          1
        ],
        [
          1,
          77,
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
          67,
          2
        ],
        [
          8,
          69,
          1
        ],
        [
          9,
          71,
          1
        ],
        [
          10,
          72,
          2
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
          79,
          1
        ],
        [
          18,
          77,
          1
        ],
        [
          19,
          76,
          1
        ],
        [
          20,
          74,
          2
        ],
        [
          22,
          71,
          2
        ],
        [
          24,
          72,
          6
        ],
        [
          32,
          79,
          1
        ],
        [
          33,
          81,
          1
        ],
        [
          34,
          79,
          1
        ],
        [
          35,
          77,
          1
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
          74,
          1
        ],
        [
          41,
          76,
          1
        ],
        [
          42,
          77,
          2
        ],
        [
          44,
          79,
          4
        ],
        [
          48,
          81,
          2
        ],
        [
          50,
          79,
          1
        ],
        [
          51,
          77,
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
      ],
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
          77,
          1
        ],
        [
          4,
          79,
          3
        ],
        [
          7,
          77,
          1
        ],
        [
          8,
          76,
          2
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
          2
        ],
        [
          18,
          74,
          1
        ],
        [
          19,
          76,
          1
        ],
        [
          20,
          77,
          2
        ],
        [
          22,
          76,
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
          2
        ],
        [
          34,
          84,
          1
        ],
        [
          35,
          83,
          1
        ],
        [
          36,
          79,
          2
        ],
        [
          38,
          76,
          2
        ],
        [
          40,
          77,
          2
        ],
        [
          42,
          76,
          1
        ],
        [
          43,
          74,
          1
        ],
        [
          44,
          72,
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
      45,
      50,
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
        64,
        69
      ],
      [
        62,
        65,
        69,
        74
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
        bpm: 120
      },
      {
        key: 5,
        tune: 1,
        bpm: 114
      },
      {
        key: -3,
        tune: 0,
        bpm: 124
      },
      {
        key: 2,
        tune: 1,
        bpm: 118
      },
      {
        key: -5,
        tune: 0,
        bpm: 112
      }
    ],
    wave: "triangle",
    arp: "triangle",
    beat: [
      0,
      8,
      10
    ],
    clap: [
      4,
      12
    ],
    swing: [
      0,
      3,
      6,
      8,
      11,
      14
    ],
    menu: 0,
    soft: 0.6
  });

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/audio/sfx-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/audio/sfx-action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/audio/sfx-build.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/audio/sfx.js
  function createSfx(a) {
    const { go, T: T2, N, arp, base, kick: kick2 } = buildKit(a);
    return {
      ...base,
      slurp: (n) => go("slurp", 0.05, (o, t2) => {
        T2(o, t2, {
          type: "sine",
          from: 260,
          to: 620 + n * 60,
          dur: 0.12,
          vol: 0.2
        });
        N(o, t2, {
          type: "lowpass",
          from: 900,
          to: 1900,
          dur: 0.1,
          vol: 0.12
        });
      }),
      drip: () => go("drip", 0.12, (o, t2) => T2(o, t2, {
        type: "sine",
        from: 1250,
        to: 700,
        dur: 0.06,
        vol: 0.08
      })),
      sting: (k) => go("sting", 0.07, (o, t2) => {
        if (k === "cannon") {
          kick2(o, t2, 0.6);
          N(o, t2, {
            type: "lowpass",
            from: 1200,
            to: 300,
            dur: 0.12,
            vol: 0.2
          });
        } else T2(o, t2, {
          type: "sawtooth",
          from: k === "queen" ? 900 : 700,
          to: 340,
          dur: 0.05,
          vol: 0.06
        });
      }),
      splat: () => go("splat", 0.09, (o, t2) => {
        N(o, t2, {
          type: "lowpass",
          from: 1500,
          to: 250,
          dur: 0.16,
          vol: 0.32
        });
        T2(o, t2, {
          type: "sine",
          from: 300,
          to: 90,
          dur: 0.14,
          vol: 0.2
        });
      }),
      steal: () => go("steal", 0.2, (o, t2) => arp(o, t2, [
        79,
        74,
        70,
        65
      ], 0.06, "triangle", 0.16, 0.1)),
      growl: () => go("growl", 0.4, (o, t2) => {
        T2(o, t2, {
          type: "sawtooth",
          from: 95,
          to: 62,
          dur: 0.6,
          vol: 0.2
        });
        N(o, t2, {
          type: "lowpass",
          from: 420,
          to: 180,
          dur: 0.6,
          vol: 0.28
        });
      }),
      slam: () => go("slam", 0.2, (o, t2) => {
        kick2(o, t2, 1.2);
        N(o, t2, {
          type: "lowpass",
          from: 900,
          to: 120,
          dur: 0.4,
          vol: 0.45
        });
      }),
      munch: () => go("munch", 0.2, (o, t2) => N(o, t2, {
        type: "bandpass",
        from: 1500,
        to: 900,
        dur: 0.05,
        vol: 0.15
      })),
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/input/input.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/ui/icons-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/ui/icons-build.js
  var buildIcons = (K2) => {
    const s2 = `stroke="${K2}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
    return {
      purse: svg(`<path fill="#c98a52" ${s2} d="M8 7c-5 4-6.500 14 0 14.500h8c6.500-.5 5-10.500 0-14.500z"/><path fill="#e8b070" ${s2} d="M8.500 2.500l3.500 1.500 3.500-1.500L14.500 7h-5z"/><circle cx="12" cy="14.500" r="4" fill="#ffd23f" ${s2}/><path fill="none" ${s2} d="M12 12.700v3.600"/>`),
      spark: svg(`<path fill="#ff7a3a" ${s2} d="M12 1.500c1 4 6.500 6 6.500 12.500a6.500 6.500 0 0 1-13 0c0-3 1.500-4.500 2.500-6 .5 1.500 1 2.500 2 3 .5-3.500 0-6 2-9.500z"/><path fill="#ffe14a" d="M12 11c.8 2 3 3 3 5.500a3 3 0 0 1-6 0c0-2 2-3 3-5.500z"/>`),
      luck: svg(`<path fill="#ff4f86" ${s2} d="M4 11h16v10H4z"/><path fill="#ff7aa8" ${s2} d="M3 7h18v4.500H3z"/><path fill="#ffe14a" ${s2} d="M10.300 7h3.400v14h-3.400z"/><path fill="#ffe14a" ${s2} d="M12 7C9 7 6.500 5.500 7 3.700S11 3.500 12 7c1-3.500 4.500-5.100 5-3.300S15 7 12 7z"/>`)
    };
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/ui/icons.js
  var K = "#2e1a3a";
  var s = `stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  var HEART = svg(`<path fill="#ff4a5f" ${s} d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/><path fill="#ffc0cc" d="M5 8a2.500 2.500 0 0 1 3-2.500c-1.500.6-1.800 1.600-1.600 3z"/>`);
  var ICONS = {
    ...kitIcons(K),
    ...buildIcons(K),
    heart: HEART,
    money: svg(`<path fill="#ffc93a" ${s} d="M12 1.500l9 5.200v10.600l-9 5.200-9-5.200V6.700z"/><path fill="#ff9e14" d="M12 6l5.400 3.100v5.900L12 18l-5.400-3V9.100z"/><path fill="#fff3c0" d="M8 9.500l3-1.800v2.500l-3 2z"/>`),
    rival: svg(`<circle cx="6" cy="6.500" r="3" fill="#a86a44" ${s}/><circle cx="18" cy="6.500" r="3" fill="#a86a44" ${s}/><circle cx="12" cy="13" r="8.800" fill="#a86a44" ${s}/><ellipse cx="12" cy="16" rx="4.600" ry="3.700" fill="#f0d0a8"/><ellipse cx="12" cy="14.300" rx="1.700" ry="1.200" fill="${K}"/><circle cx="8.500" cy="11" r="1.200" fill="${K}"/><circle cx="15.500" cy="11" r="1.200" fill="${K}"/>`),
    wave: svg('<path fill="none" stroke="currentColor" stroke-width="2.600" stroke-linejoin="round" d="M12 2l8.500 5v10L12 22l-8.500-5V7zM12 8l3.500 2v4L12 16l-3.500-2v-4z"/>'),
    nectar: svg(`<path fill="#ffb52a" ${s} d="M6 9h12v10c0 2-2 3-6 3s-6-1-6-3z"/><path fill="#fff0c4" ${s} d="M5 5h14v4H5z"/><path fill="#ffe26a" ${s} d="M5 9h14c0 3-2 2-2 4s-3 2-3 0-2 0-2-1-2 3-3 1-4-1-4-4z"/>`),
    stings: svg(`<path fill="#e8f0ff" ${s} d="M12 1l4 13H8z"/><path fill="#ffce2e" ${s} d="M6 14h12v4H6z"/><path fill="#a86a3a" ${s} d="M10.500 18h3v5h-3z"/>`),
    resin: svg(`<path fill="#f4dca0" ${s} d="M12 1.500l9 5.200v10.600l-9 5.200-9-5.200V6.700z"/><path fill="#c89a52" ${s} d="M12 7l4.500 2.600v4.800L12 17l-4.500-2.600V9.600z"/>`),
    bloom: svg(`<g fill="#ff7ab8" ${s}><circle cx="12" cy="5.500" r="4"/><circle cx="18" cy="10" r="4"/><circle cx="15.800" cy="17" r="4"/><circle cx="8.200" cy="17" r="4"/><circle cx="6" cy="10" r="4"/></g><circle cx="12" cy="12" r="4" fill="#ffe14a" ${s}/>`),
    royal: svg(`<path fill="#ffc93a" ${s} d="M3 19L2 7l5.500 4L12 3l4.500 8L22 7l-1 12z"/><circle cx="12" cy="15" r="1.800" fill="#e8384e"/><circle cx="7" cy="15.500" r="1.200" fill="#4a9af0"/><circle cx="17" cy="15.500" r="1.200" fill="#4a9af0"/>`)
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/ui/meta-screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/ui/screens.js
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
        const toggle = (key2, label) => `<div class="set-row"><span>${t(label)}</span><button class="toggle ${s2[key2] ? "on" : ""}" data-key="${key2}">${t(s2[key2] ? "on" : "off")}</button></div>`;
        const choice = (key2, label, values, lab, note = "") => `<div class="set-row"><span>${t(label)}${note}</span><div class="choices">${values.map((v) => `<button class="choice ${s2[key2] === v ? "on" : ""}" data-key="${key2}" data-value="${v}">${lab(v)}</button>`).join("")}</div></div>`;
        const slider = (key2) => `<div class="set-row"><span>${t("set." + key2)}</span><input type="range" min="0" max="1" step="0.05" value="${s2[key2]}" data-key="${key2}" aria-label="${t("set." + key2)}"></div>`;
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/ui/notices.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/ui/hud-base.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/build.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/ui/build-hud.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/ui/gauge.js
  var gauge = buildGauge((run) => run.kinds().map((id) => ({
    id,
    price: run.price(id),
    on: run.sel === id,
    off: run.gold < run.price(id),
    draw: (c) => drawCell(c, id, {
      t: 0.5,
      fill: 0.7
    }),
    unit: 1.26,
    cy: 0.5
  })));

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/ui/hud.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/core/sim.js
  var key = (q, r) => `${q},${r}`;
  function createRun(opts = {}) {
    const kit = createBuild(opts, RUN, {
      start,
      tick,
      revive,
      spot,
      bonus
    }), { run, rng, extra, emit, lv, add } = kit, map = /* @__PURE__ */ new Map();
    let id = 1, queue = [], spawnT = 0, side = 0;
    Object.assign(run, {
      cells: [],
      foes: [],
      shots: [],
      boss: null,
      sel: "honey",
      bought: {},
      queen: {
        x: 0,
        y: 0,
        cd: 0,
        t: 0
      }
    });
    run.at = (q, r) => map.get(key(q, r));
    run.kinds = () => KINDS.filter((k) => CELLS[k].from <= run.level);
    run.price = (k) => Math.round(CELLS[k].cost * UP.price ** (run.bought[k] || 0));
    run.upPrice = (c) => Math.round(CELLS[c.kind].cost * 1.1 * UP.lv ** (c.lv + 1));
    run.maxHp = (c) => CELLS[c.kind].hp * UP.hp ** c.lv * (1 + 0.35 * lv("resin")) * (c.crown ? 1.5 : 1);
    const crownK = () => UP.crown + 0.4 * lv("royal");
    run.help = (c) => 1 + near(c.q, c.r).reduce((s2, [q, r]) => {
      const n = run.at(q, r);
      return s2 + (n?.kind === "flower" ? CELLS.flower.help * (1 + 0.18 * n.lv) * (n.crown ? crownK() : 1) * (1 + 0.25 * lv("bloom")) : 0);
    }, 0);
    run.power = (c) => (CELLS[c.kind].dmg || 0) * UP.dmg ** c.lv * (c.crown ? crownK() : 1) * run.help(c) * (1 + 0.18 * lv("stings"));
    run.pays = (c) => (CELLS[c.kind].pay || 0) * UP.pay ** c.lv * (c.crown ? crownK() : 1) * run.help(c) * (1 + 0.18 * lv("nectar"));
    run.range = (c) => CELLS[c.kind].range + UP.range * Math.min(8, c.lv);
    run.isOpen = (q, r) => {
      const d = ring(q, r);
      return d > 0 && d <= COMB.r && !run.at(q, r) && (d === 1 || near(q, r).some(([a, b]) => run.at(a, b)));
    };
    run.places = () => SPOTS.filter(([q, r]) => run.isOpen(q, r));
    const taken = (q, r) => q === 0 && r === 0 || !!run.at(q, r);
    function start(n) {
      const isBoss = n % WAVES.boss === 0, pool = Object.keys(FOES).filter((k) => FOES[k].from <= n), fresh = Object.keys(FOES).find((k) => FOES[k].from === n), cell = KINDS.find((k) => CELLS[k].from === n);
      queue = [];
      const count = Math.round(WAVES.count(n) * (isBoss ? 0.65 : 1));
      for (let i = 0; i < count; i++) {
        let k = pool[Math.floor(rng.next() ** 1.35 * pool.length)];
        if (fresh && (i === 1 || i === 4)) k = fresh;
        if (k === "hornet" && rng.next() < 0.4) k = "wasp";
        queue.push(k);
        if (k === "mite") queue.push("mite", "mite", "mite");
      }
      side = rng.next() * 6.28;
      spawnT = 0.2;
      emit("wave", {
        n,
        boss: isBoss
      });
      if (isBoss) {
        run.boss = foe("boss", FOES.boss.hp * WAVES.hp(n) * WAVES.bossHp(n / WAVES.boss));
        Object.assign(run.boss, {
          slamT: PAW.first,
          slams: 0,
          aim: null
        });
        emit("bossin", {
          kind: "boss"
        });
      }
      if (fresh) emit("spawn", {
        kind: fresh
      });
      if (cell && n > 1) emit("spawn", {
        kind: cell
      });
    }
    function foe(kind, hp0 = 0) {
      const F = FOES[kind];
      if (rng.next() < 0.28) side = rng.next() * 6.28;
      const a = side + rng.range(-0.35, 0.35), hp = hp0 || F.hp * WAVES.hp(run.level) * (run.tutorial && run.level === 1 ? 0.7 : 1);
      const f = {
        id: id++,
        kind,
        x: Math.cos(a) * COMB.edge,
        y: Math.sin(a) * COMB.edge * 1.06,
        hp,
        max: hp,
        v: F.v * rng.range(0.92, 1.08),
        t: rng.next() * 9,
        lit: 0,
        face: 1,
        full: 0
      };
      run.foes.push(f);
      return f;
    }
    function spot() {
      const free = SPOTS.filter(([q, r]) => !run.at(q, r));
      if (free.length) {
        const [q, r] = free[Math.floor(extra.next() * free.length)];
        return pos(q, r);
      }
      const a = extra.next() * 6.28;
      return {
        x: Math.cos(a) * 3.6,
        y: Math.sin(a) * 3.6
      };
    }
    function bonus() {
      const c = [
        ...run.cells
      ].sort((a, b) => a.lv - b.lv)[0];
      if (!c) return null;
      raise(c, 0);
      return "cell";
    }
    function crowns(c0) {
      for (const c of run.cells) {
        const full = near(c.q, c.r).every(([q, r]) => taken(q, r));
        if (full && !c.crown) {
          c.crown = true;
          c.pop = 1;
          c.hp = run.maxHp(c);
          run.stats.crowns++;
          const p = pos(c.q, c.r);
          kit.heat(0.2);
          burst(p.x, p.y, 1.9, 9 * WAVES.hp(run.level));
          emit("crown", {
            ...p,
            combo: kit.bump(3),
            pts: add(PTS.crown * kit.times())
          });
          if (extra.next() < 0.14) kit.find(p.x, p.y);
        } else if (!full && c.crown) {
          c.crown = false;
          c.hp = Math.min(c.hp, run.maxHp(c));
        }
      }
      void c0;
    }
    function burst(x, y, r, d) {
      for (const f of [
        ...run.foes
      ]) if (Math.hypot(f.x - x, f.y - y) < r) hurtFoe(f, d);
    }
    run.build = (q, r, kind = run.sel) => {
      if (!kit.can() || !run.isOpen(q, r) || !run.kinds().includes(kind)) return false;
      const cost = run.price(kind);
      if (!kit.pay(cost)) return false;
      const c = {
        id: id++,
        kind,
        q,
        r,
        ...pos(q, r),
        lv: 0,
        hp: 1,
        cd: 0.3,
        t: 0,
        pop: 1,
        lit: 0,
        fill: 0,
        crown: false
      };
      run.cells.push(c);
      map.set(key(q, r), c);
      c.hp = run.maxHp(c);
      run.bought[kind] = (run.bought[kind] || 0) + 1;
      kit.invest(cost);
      kit.heat(0.05);
      emit("cell", {
        x: c.x,
        y: c.y,
        kind,
        combo: kit.bump(),
        pts: add(PTS.cell * kit.times())
      });
      crowns(c);
      return c;
    };
    function raise(c, cost) {
      c.lv++;
      c.hp = run.maxHp(c);
      c.pop = 1;
      kit.invest(cost);
      kit.heat(0.07);
      emit("grow", {
        x: c.x,
        y: c.y,
        kind: c.kind,
        lv: c.lv,
        combo: kit.bump(),
        pts: add(PTS.cell * (1 + 0.6 * c.lv) * kit.times())
      });
    }
    run.raise = (c) => {
      if (!c || !kit.can() || c.lv >= UP.max || !run.cells.includes(c)) return false;
      const cost = run.upPrice(c);
      if (!kit.pay(cost)) return false;
      raise(c, cost);
      return true;
    };
    run.cap = (c) => run.pays(c) * CELLS.honey.cap;
    run.collect = (x, y, reach = 0.62) => {
      if (!kit.can()) return 0;
      let n = 0;
      for (const c of run.cells) {
        if (c.kind !== "honey" || c.fill < 0.18 || Math.hypot(c.x - x, c.y - y) > reach) continue;
        const v = c.fill * run.cap(c);
        const full = c.fill >= 1;
        c.fill = 0;
        c.pop = 0.6;
        n++;
        run.stats.collects++;
        kit.heat(full ? 0.03 : 0.018);
        add(PTS.honey * kit.times() * 3);
        kit.earn(v, c.x, c.y, full);
        if (extra.next() < 4e-3) kit.find(c.x, c.y);
      }
      if (n) {
        kit.bump(n);
        emit("collect", {
          x,
          y,
          n,
          combo: run.combo
        });
      }
      return n;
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
      kit.heat(boss ? 0.5 : 0.015);
      kit.earn(F.gold * WAVES.gold(run.level) + f.full * 1.5, f.x, f.y, boss || f.full > 0);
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
          x: 0,
          y: 0
        });
      } else if (extra.next() < 5e-3) kit.find(f.x, f.y);
    }
    function hurtCell(c, d) {
      c.hp -= d;
      if (c.lit <= 0.6) {
        c.lit = 1;
        emit("bite", {
          x: c.x,
          y: c.y
        });
      }
      if (c.hp > 0) return;
      const e = {
        x: c.x,
        y: c.y,
        kind: c.kind
      };
      if (c.lv > 0) {
        c.lv--;
        c.hp = run.maxHp(c) * 0.7;
        c.pop = 0.6;
        emit("down", e);
        return;
      }
      run.cells = run.cells.filter((x) => x !== c);
      map.delete(key(c.q, c.r));
      emit("lost", e);
      crowns();
    }
    function tick(dt, phase) {
      if (phase === "over") return;
      const k = kit.boost(), Q = run.queen;
      Q.t += dt;
      for (const c of run.cells) {
        const C = CELLS[c.kind], M = run.maxHp(c);
        c.t += dt;
        c.pop = Math.max(0, c.pop - dt * 3);
        c.lit = Math.max(0, c.lit - dt);
        if (c.lit <= 0 && c.hp < M) c.hp = Math.min(M, c.hp + M * 0.05 * dt);
        if (c.kind === "honey") {
          const was = c.fill;
          c.fill = Math.min(1, c.fill + dt * k / C.cap);
          if (was < 1 && c.fill >= 1) emit("full", {
            x: c.x,
            y: c.y
          });
          continue;
        }
        if (!C.dmg || (c.cd -= dt * k) > 0) continue;
        const R = run.range(c);
        let best = null, bd = 99;
        for (const f of run.foes) {
          const d = Math.hypot(f.x - c.x, f.y - c.y) - (f.kind === "boss" ? 0.6 : 0);
          if (d > R) continue;
          const w = Math.hypot(f.x, f.y);
          if (w < bd) {
            bd = w;
            best = f;
          }
        }
        if (!best) {
          c.cd = 0.08;
          continue;
        }
        c.cd = C.every;
        c.shot = c.t;
        run.shots.push({
          kind: c.kind,
          x: c.x,
          y: c.y,
          x0: c.x,
          y0: c.y,
          f: best,
          d: run.power(c),
          lv: c.lv,
          t: 0,
          dur: c.kind === "cannon" ? 0.5 : 0.22
        });
        emit("shot", {
          x: c.x,
          y: c.y,
          kind: c.kind
        });
      }
      if ((Q.cd -= dt * k) <= 0) {
        const f = run.foes.filter((f2) => Math.hypot(f2.x, f2.y) < QUEEN.range)[0];
        if (f) {
          Q.cd = QUEEN.every;
          Q.shot = Q.t;
          run.shots.push({
            kind: "queen",
            x: 0,
            y: 0,
            x0: 0,
            y0: 0,
            f,
            d: QUEEN.dmg * WAVES.hp(run.level) ** 0.7,
            t: 0,
            dur: 0.2
          });
          emit("shot", {
            x: 0,
            y: 0,
            kind: "queen"
          });
        } else Q.cd = 0.08;
      }
      for (const s2 of run.shots) {
        s2.t += dt * k;
        const u = Math.min(1, s2.t / s2.dur);
        s2.x = s2.x0 + (s2.f.x - s2.x0) * u;
        s2.y = s2.y0 + (s2.f.y - s2.y0) * u;
        if (u < 1) continue;
        s2.gone = true;
        if (s2.kind === "cannon") {
          emit("boom", {
            x: s2.x,
            y: s2.y,
            lv: s2.lv
          });
          burst(s2.x, s2.y, CELLS.cannon.splash + 0.03 * s2.lv, s2.d);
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
        spawnT = q === "mite" && queue[0] === "mite" ? 0.12 : WAVES.gap(run.level) * rng.range(0.6, 1.4) * (run.tutorial && run.level === 1 ? 1.6 : 1);
      }
      for (const f of [
        ...run.foes
      ]) {
        if (f.dead) continue;
        const F = FOES[f.kind], r0 = Math.hypot(f.x, f.y) || 1;
        f.t += dt;
        f.lit = Math.max(0, f.lit - dt);
        if (Math.abs(f.x) > 0.1) f.face = f.x > 0 ? -1 : 1;
        if (f.kind === "boss") {
          paw(f, dt, r0);
          if (run.phase !== "fight") return;
          continue;
        }
        let c = null, best = 0.86;
        for (const x of run.cells) {
          const d2 = Math.hypot(x.x - f.x, x.y - f.y);
          if (d2 < best) {
            best = d2;
            c = x;
          }
        }
        let goal = {
          x: 0,
          y: 0
        };
        if (f.full) goal = {
          x: f.x / r0 * 9,
          y: f.y / r0 * 9
        };
        else if (F.aim === "honey") {
          let d2 = 99;
          for (const x of run.cells) if (x.kind === "honey") {
            const q = Math.hypot(x.x - f.x, x.y - f.y) - x.fill;
            if (q < d2) {
              d2 = q;
              goal = x;
            }
          }
          if (goal.kind === "honey" && Math.hypot(goal.x - f.x, goal.y - f.y) < 0.4) {
            const v = goal.fill * run.cap(goal) + run.pays(goal);
            goal.fill = 0;
            f.full = Math.max(1, v);
            emit("steal", {
              x: f.x,
              y: f.y,
              n: Math.round(v)
            });
            continue;
          }
        }
        const fly = f.full || F.aim === "honey" && goal.kind === "honey" || F.aim === "queen";
        if (c && !fly) {
          hurtCell(c, F.bite * WAVES.bite(run.level) * dt);
          if (c.kind === "wax") hurtFoe(f, CELLS.wax.thorn * UP.dmg ** c.lv * (c.crown ? 2 : 1) * dt);
          continue;
        }
        const dx = goal.x - f.x, dy = goal.y - f.y, d = Math.hypot(dx, dy) || 1;
        f.x += dx / d * f.v * dt;
        f.y += dy / d * f.v * dt;
        if (f.full && r0 > COMB.edge + 0.6) {
          run.foes = run.foes.filter((x) => x !== f);
          emit("away", {
            x: f.x,
            y: f.y
          });
          continue;
        }
        if (!f.full && Math.hypot(f.x, f.y) < 0.55) {
          run.foes = run.foes.filter((x) => x !== f);
          kit.hurt({
            x: 0,
            y: 0,
            kind: f.kind
          });
          if (run.phase !== "fight") return;
        }
      }
      if (!queue.length && !run.foes.length) {
        for (const c of run.cells) c.hp = run.maxHp(c);
        kit.waveDone();
      }
    }
    function paw(f, dt, r0) {
      if (r0 > PAW.far) {
        f.x -= f.x / r0 * dt * 1.2;
        f.y -= f.y / r0 * dt * 1.2;
        return;
      }
      if (f.aim) {
        if ((f.aim.t += dt) < PAW.warn) return;
        const a = f.aim;
        f.aim = null;
        f.slams++;
        f.slamT = Math.max(1.6, PAW.every - 0.15 * f.slams);
        emit("slam", {
          x: a.x,
          y: a.y
        });
        const d = PAW.dmg * WAVES.bite(run.level);
        if (a.queen) kit.hurt({
          x: 0,
          y: 0,
          kind: "boss"
        });
        else for (const c2 of [
          ...run.cells
        ]) {
          const q = Math.hypot(c2.x - a.x, c2.y - a.y);
          if (q < 1.1) hurtCell(c2, q < 0.4 ? d : d * PAW.side);
        }
        const w = Math.atan2(f.y, f.x) + rng.range(-0.9, 0.9);
        f.x = Math.cos(w) * PAW.far;
        f.y = Math.sin(w) * PAW.far;
        return;
      }
      if ((f.slamT -= dt) > 0) return;
      const queen = f.slams >= PAW.patience || !run.cells.length, L = run.cells.map((c2) => [
        Math.hypot(c2.x - f.x, c2.y - f.y),
        c2
      ]).sort((a, b) => a[0] - b[0]), c = L[Math.min(L.length - 1, rng.int(0, 5))]?.[1];
      f.aim = {
        x: queen ? 0 : c.x,
        y: queen ? 0 : c.y,
        queen,
        t: 0
      };
      emit("aim", {
        x: f.aim.x,
        y: f.aim.y
      });
    }
    function revive() {
      run.foes = run.foes.filter((f) => f.kind === "boss");
      if (run.boss) Object.assign(run.boss, {
        slams: 0,
        aim: null,
        slamT: 3
      });
      for (const c of run.cells) {
        c.hp = run.maxHp(c);
        c.fill = 1;
      }
      run.gold += run.price("guard") * 4;
    }
    kit.begin();
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/core/bot.js
  var KIND = {
    good: {
      think: 0.25,
      miss: 0.05
    },
    casual: {
      think: 0.6,
      miss: 0.3
    },
    novice: {
      think: 1.05,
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
    "stings",
    "nectar",
    "royal",
    "bloom",
    "spark",
    "purse",
    "resin",
    "luck"
  ];
  var W2 = {
    honey: 1,
    guard: 1.5,
    wax: 0.35,
    flower: 0.45,
    cannon: 0.9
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
        const ks = run.kinds();
        if (kind === "wild") {
          const q = rng.int(-4, 4), r = rng.int(-5, 5), c = run.at(q, r);
          if (c) {
            if (c.kind === "honey") run.collect(c.x, c.y);
            if (rng.next() < 0.5) run.raise(c);
          } else run.build(q, r, ks[rng.int(0, ks.length - 1)]);
          return;
        }
        if (run.gift && run.gift.t > 0.6 && rng.next() > K2.miss) {
          run.openGift();
          return;
        }
        const ripe = run.cells.filter((c) => c.kind === "honey" && c.fill > (kind === "good" ? 0.55 : 0.75));
        if (ripe.length && rng.next() > K2.miss) {
          const a = ripe[rng.int(0, ripe.length - 1)];
          run.collect(a.x, a.y, kind === "good" ? 1.1 : 0.7);
          return;
        }
        const val = (k) => run.cells.reduce((s2, c) => s2 + (c.kind === k ? 1.7 ** c.lv : 0), 0), want = rng.next() < K2.miss * 0.6 ? ks[rng.int(0, ks.length - 1)] : [
          ...ks
        ].sort((a, b) => val(a) / W2[a] - val(b) / W2[b])[0];
        const open = run.places(), up = run.cells.filter((c) => c.kind === want).sort((a, b) => a.lv - b.lv || (b.crown ? 1 : 0) - (a.crown ? 1 : 0))[0];
        if (open.length && (!up || run.price(want) <= run.upPrice(up))) {
          if (run.gold < run.price(want)) return;
          const n = ([q, r]) => near(q, r).filter(([a, b]) => run.at(a, b) || !a && !b).length;
          const p = kind === "good" ? open.sort((a, b) => ring(...a) - ring(...b) || n(b) - n(a))[0] : open[rng.int(0, open.length - 1)];
          run.build(p[0], p[1], want);
          return;
        }
        if (up && run.gold >= run.upPrice(up)) run.raise(up);
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/meta/rivals.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/meta/ads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/flow.js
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
      const key2 = m ? m.text : "";
      if (key2 !== mark) {
        mark = key2;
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/game.js
  function cellAt(x, y) {
    const r = y / 0.866, q = x - r / 2;
    let a = Math.round(q), b = Math.round(r);
    const s2 = Math.round(-q - r), da = Math.abs(a - q), db = Math.abs(b - r), ds = Math.abs(s2 + q + r);
    if (da > db && da > ds) a = -b - s2;
    else if (db > ds) b = -a - s2;
    return [
      a + 0,
      b + 0
    ];
  }
  function createGame(env) {
    const { store, sfx, renderer, particles: P, hud } = env, MID = {
      x: 0,
      y: 0
    };
    return createFlow(env, (fx) => {
      let told = {}, swipe = false, hold = null, holdT = 0, cursor = {
        on: false,
        x: 1,
        y: 0
      };
      const common = createCommon(env, fx, {
        first: "wasp",
        me: () => MID,
        colors: [
          "#ffe84a",
          "#2e1a3a",
          "#ffffff"
        ]
      }), build = createBuildEvents(env, fx, {
        mid: () => MID
      }), mode = () => store.data.settings.controls;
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
            case "cell":
              sfx.build();
              fx.vibrate(12);
              P.ring(e.x, e.y, CELL[e.kind][0], 1, 0.3);
              P.crumbs(e.x, e.y, [
                CELL[e.kind][0],
                CELL[e.kind][1],
                "#fff"
              ], 9, 5);
              break;
            case "grow":
              sfx.up(Math.min(12, e.lv * 2));
              fx.vibrate(16);
              P.ring(e.x, e.y, "#fff", 1.1, 0.3);
              P.crumbs(e.x, e.y, [
                CELL[e.kind][0],
                "#fff"
              ], 10, 6);
              P.text(e.x, e.y - 0.6, `+${e.pts}`, "#fff", 0.42, 0.7);
              break;
            case "crown":
              sfx.fanfare();
              fx.shake(0.35);
              fx.vibrate(45);
              renderer.cheer();
              P.text(e.x, e.y - 0.9, t("pop.crown"), "#ffe14a", 0.75, 1.4);
              P.ring(e.x, e.y, "#ffd23f", 1.9, 0.45);
              P.confetti(e.x, e.y, 34);
              say("crown", "hint.crown", 6);
              break;
            case "collect":
              sfx.slurp(e.n);
              fx.vibrate(8);
              P.crumbs(e.x, e.y, [
                "#ffce2e",
                "#ff9e14",
                "#fff3a0"
              ], 4 + e.n * 3, 5);
              if (e.combo && e.combo % 25 === 0) {
                P.text(0, -1.4, t("pop.combo", {
                  n: e.combo
                }), "#ffd23f", 0.8, 1);
                sfx.streak(e.combo);
              }
              break;
            case "full":
              sfx.drip();
              break;
            case "shot":
              sfx.sting(e.kind);
              break;
            case "boom":
              sfx.splat();
              P.ring(e.x, e.y, "#ffb52a", 1, 0.3);
              P.crumbs(e.x, e.y, [
                "#ffce2e",
                "#ff9e14"
              ], 10, 6);
              break;
            case "hit":
              P.spark(e.x, e.y, "#fff", 3, 3);
              break;
            case "steal":
              sfx.steal();
              P.text(e.x, e.y - 0.5, "-" + short(e.n), "#ff8a9a", 0.5, 1);
              say("steal", "hint.steal");
              break;
            case "aim":
              sfx.growl();
              fx.shake(0.2);
              say("aim", "hint.paw");
              break;
            case "slam":
              sfx.slam();
              renderer.slam(e.x, e.y);
              fx.shake(0.9);
              fx.vibrate(80);
              P.smoke(e.x, e.y, "rgba(255,230,170,0.9)", 16, 0.8);
              P.ring(e.x, e.y, "#fff", 1.8, 0.4);
              break;
            case "bite":
              sfx.munch();
              P.crumbs(e.x, e.y, [
                "#ffce2e",
                "#fff"
              ], 3, 3);
              break;
            case "down":
            case "lost":
              sfx.lost();
              fx.shake(0.14);
              P.crumbs(e.x, e.y, [
                CELL[e.kind][0],
                CELL[e.kind][1]
              ], 14, 6);
              break;
            default:
          }
        }
        if (hold && !run.cells.includes(hold)) hold = null;
      }
      const raise = (run, c) => {
        if (run.raise(c)) return true;
        P.text(c.x, c.y - 0.4, short(run.upPrice(c)), "#ff9aa8", 0.45, 0.8);
        return false;
      };
      function tap(run, q, r) {
        const c = run.at(q, r);
        if (c) {
          if (c.kind === "honey" && c.fill >= 0.18) {
            renderer.swipe(c.x, c.y);
            run.collect(c.x, c.y, 0.3);
            return c;
          }
          raise(run, c);
          return c;
        }
        if (run.isOpen(q, r)) run.build(q, r);
        return null;
      }
      const drink = (run, w) => {
        renderer.swipe(w.x, w.y);
        run.collect(w.x, w.y);
      };
      return {
        start() {
          told = {};
          swipe = false;
          hold = null;
          cursor = {
            on: false,
            x: 1,
            y: 0
          };
          renderer.clear();
          P.setTurned(renderer.size.turned);
        },
        handle,
        update(run, dt) {
          P.setTurned(renderer.size.turned);
          if (hold && run.phase !== "over") {
            holdT += dt;
            if (holdT > 0.45) {
              holdT -= 0.16;
              if (run.gold >= run.upPrice(hold)) run.raise(hold);
            }
          }
          if (!run.tutorial || run.level > 2) {
            hud.hand(null);
            if (run.level === 3) say("fever", "hint.fever");
            return;
          }
          const n = run.stats.built, pt = (p, k, w) => {
            const q = renderer.toScreen(p.x, p.y);
            hud.hand(k, q.x, q.y, w);
          }, H = run.cells.filter((c) => c.kind === "honey"), free = run.places().filter(([q, r]) => ring(q, r) === 1);
          if (n === 2 && !told.k) {
            told.k = 1;
            run.sel = "guard";
          }
          const wet = H.filter((c) => c.fill > 0.55);
          if (n < 4 && free.length && run.gold >= run.price(run.sel)) {
            const f = free.sort((a, b) => a[1] - b[1] || a[0] - b[0])[free.length >> 1];
            pt(pos(...f), "tap", t("tut.cell"));
          } else if (wet.length && run.stats.collects < 4) {
            const u = fx.time * 0.8 % 1, a = wet[0], b = wet[1] || {
              x: a.x + 0.8,
              y: a.y
            };
            pt({
              x: a.x + (b.x - a.x) * u,
              y: a.y + (b.y - a.y) * u
            }, "point", t("tut.honey"));
          } else hud.hand(null);
          if (n >= 1) say("a", "hint.honey");
          if (run.stats.collects >= 1) say("b", "hint.guard");
          if (run.stats.collects >= 4) say("c", "hint.raise", 6);
          if (run.level === 2) say("d", "hint.six", 7);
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
            swipe = false;
            hold = null;
            return;
          }
          const w = renderer.toWorld(p.x, p.y), [q, r] = cellAt(w.x, w.y);
          if (type === "down") {
            cursor.on = false;
            if (run.gift && Math.hypot(w.x - run.gift.x, w.y - run.gift.y) < 0.75) {
              run.openGift();
              return;
            }
            swipe = mode() === "swipe";
            const c = tap(run, q, r);
            hold = swipe ? c : null;
            holdT = 0;
            return;
          }
          if (swipe) {
            drink(run, w);
            const c = run.at(q, r);
            if (c !== hold) hold = null;
          }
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
            if (isDown) {
              if (cursor.on) {
                let { x, y } = cursor;
                if (d === "left") x--;
                else if (d === "right") x++;
                else if (d === "up") {
                  x += y % 2 ? 0 : 1;
                  y--;
                } else {
                  x -= y % 2 ? 1 : 0;
                  y++;
                }
                if (ring(x, y) <= COMB.r) Object.assign(cursor, {
                  x,
                  y
                });
              }
              cursor.on = true;
            }
            return true;
          }
          if (name === "fire") {
            if (!isDown) {
              hold = null;
              return true;
            }
            if (run.gift) run.openGift();
            else if (!cursor.on) cursor.on = true;
            else {
              hold = tap(run, cursor.x, cursor.y);
              holdT = 0;
              const c = pos(cursor.x, cursor.y);
              run.collect(c.x, c.y, 1.1);
            }
            return true;
          }
          if (name === "x") {
            const c = run.at(cursor.x, cursor.y);
            if (isDown && c) raise(run, c);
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
          if (name === "slot" && run.kinds().includes(id)) run.sel = id;
        },
        cancel() {
          swipe = false;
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
          "tip.six",
          "tip.flower",
          "tip.wax",
          "tip.full"
        ][run.seed % 4]
      };
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BEEHEMOTH/src/main.js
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
      onSetting: (key2, value) => {
        const s2 = settings();
        s2[key2] = value;
        if (key2 === "music" || key2 === "sfx") audio.setVolumes(s2.music, s2.sfx);
        if (key2 === "quality") renderer.setQuality(value === "auto" ? "high" : value);
        if (key2 === "lang") setLanguage(resolveLanguage(value, platformLang));
        if (key2 === "debug") toggleDebug(value);
        if (key2 === "haptics" && value) {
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
