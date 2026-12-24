// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/meta/common.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/meta/content.js
  var GAME = {
    id: "wreckoon",
    name: "WRECKOON",
    logo: [
      "WREC",
      "KOON"
    ]
  };
  var CONTROL_MODES = [
    "stick",
    "follow"
  ];
  var SETTINGS = {};
  var SETTING_TOGGLES = [];
  var WORLDS = [
    "alley",
    "market",
    "harbour",
    "roof",
    "factory"
  ];
  var LEVELS_PER_WORLD = 4;
  var ITEMS = [
    ...items("fur", {
      grey: "common",
      brown: "common",
      night: "common",
      ginger: "rare",
      mint: "rare",
      pink: "rare",
      snow: "epic",
      neon: "epic",
      gold: "legendary"
    }),
    ...items("hat", {
      none: "common",
      cap: "common",
      beanie: "common",
      helmet: "rare",
      party: "rare",
      phones: "rare",
      pirate: "epic",
      propeller: "epic",
      crown: "legendary"
    }),
    ...items("ball", {
      iron: "common",
      rust: "common",
      eight: "rare",
      disco: "epic",
      melon: "rare",
      planet: "epic",
      magma: "legendary"
    }),
    ...nationItems("ball"),
    ...items("trail", {
      dust: "common",
      lime: "common",
      ice: "rare",
      candy: "rare",
      star: "epic",
      rainbow: "legendary"
    })
  ];
  var DEFAULTS = {
    fur: "fur_grey",
    hat: "hat_none",
    ball: "ball_iron",
    trail: "trail_dust"
  };
  var TRAILS = {
    dust: [
      "#ffd98a",
      "#fff3d0"
    ],
    lime: [
      "#b8ff5a",
      "#eaffc8"
    ],
    ice: [
      "#6ad4ff",
      "#ffffff"
    ],
    candy: [
      "#ff6ab8",
      "#ffd0ea"
    ],
    star: [
      "#ffd23f",
      "#fff6c8"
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
    "ball_rust",
    "fur_brown",
    "trail_lime",
    "ball_de",
    "hat_beanie",
    "fur_night",
    "hat_helmet",
    "ball_eight",
    "ball_at",
    "trail_ice",
    "fur_ginger",
    "hat_party",
    "ball_ch",
    "ball_melon",
    "fur_mint",
    "hat_phones",
    "trail_candy",
    "ball_fr",
    "fur_pink",
    "ball_disco",
    "hat_pirate",
    "fur_snow",
    "trail_star",
    "ball_planet",
    "hat_propeller",
    "fur_neon",
    "trail_rainbow",
    "ball_magma",
    "fur_gold",
    "hat_crown"
  ];
  var ALBUM = [
    {
      title: "world.0",
      items: [
        "can",
        "fishbone",
        "teddy",
        "goldwatch"
      ]
    },
    {
      title: "world.1",
      items: [
        "banana",
        "pizza",
        "umbrella",
        "ring"
      ]
    },
    {
      title: "world.2",
      items: [
        "anchor",
        "duck",
        "bottle",
        "compass"
      ]
    },
    {
      title: "world.3",
      items: [
        "shoe",
        "radio",
        "kite",
        "telescope"
      ]
    },
    {
      title: "world.4",
      items: [
        "gear",
        "bulb",
        "robot",
        "rocket"
      ]
    }
  ];
  var TASKS = [
    {
      id: "kos",
      base: 45,
      per: 5,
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
      base: 8,
      per: 0.8,
      coins: 90,
      xp: 80,
      max: true
    },
    {
      id: "strikes",
      base: 5,
      per: 0.8,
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
      id: "cans",
      base: 5,
      per: 0.4,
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
      15,
      40
    ]),
    {
      id: "strikes50",
      test: (s2) => stat(s2, "strikes") >= 50,
      xp: 200
    },
    {
      id: "cans50",
      test: (s2) => stat(s2, "cans") >= 50,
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
      score: 18e3,
      levels: 8,
      coins: 350
    },
    {
      id: "three",
      score: 7e4,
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/meta/cosmetics.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/meta/save.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/i18n/kit-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/i18n/more-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/i18n/de.js
  var de_default = {
    ...more_de_default,
    "title.first": "Schwing die Birne! Hau die Putzroboter weg!",
    "title.keys": "Pfeiltasten oder mit der Maus ziehen",
    "set.c.stick": "Ziehen",
    "set.c.follow": "Zeigen",
    "set.c.note.stick": "Irgendwo ziehen: Rocco l\xE4uft in diese Richtung.",
    "set.c.note.follow": "Rocco l\xE4uft dorthin, wo dein Finger ist.",
    "card.chain": "L\xE4ngere Kette",
    "card.chain.t": "Die Birne reicht weiter.",
    "card.ball": "Dicke Birne",
    "card.ball.t": "Gr\xF6\xDFer. Trifft mehr auf einmal.",
    "card.heavy": "Schweres Eisen",
    "card.heavy.t": "Jeder Treffer haut st\xE4rker rein.",
    "card.speed": "Flinke Pfoten",
    "card.speed.t": "Rocco l\xE4uft schneller.",
    "card.twin": "Zweite Birne",
    "card.twin.t": "Eine kleine Birne schwingt mit.",
    "card.shock": "Schockwelle",
    "card.shock.t": "Jeder vierte Volltreffer knallt rundherum.",
    "card.swing": "Mehr Schwung",
    "card.swing.t": "Die Birne kreist l\xE4nger weiter.",
    "card.fire": "Feuerbirne",
    "card.fire.t": "Wer den Schlag \xFCbersteht, brennt.",
    "offer.title.caught": "ERWISCHT!",
    "offer.text": "Weiter mit 2 Herzen, alle Roboter weichen zur\xFCck.",
    "offer.yes": "Weiterschwingen",
    "over.caught": "ERWISCHT!",
    "over.kos": "Roboter",
    "daily.title": "Nachtschicht des Tages",
    "rival.name": "Kehrmaschine Kowalski",
    "rival.short": "Kowalski",
    "rival.one": "Lehrling",
    "rival.two": "Schichtleiter",
    "rival.three": "Stra\xDFenk\xF6nig",
    "rival.starts": "Kowalski wirft den Motor an",
    "rival.out": "{r} blieb bei {n} stehen!",
    "rival.next": "Als N\xE4chstes: {x} mit {n}",
    "ban.rival": "KOWALSKI GESCHLAGEN!",
    "world.0": "Neongasse",
    "world.1": "Nachtmarkt",
    "world.2": "Hafen",
    "world.3": "Dachgarten",
    "world.4": "Fabrik",
    "album.can": "Dose",
    "album.fishbone": "Fischgr\xE4te",
    "album.teddy": "Teddy",
    "album.goldwatch": "Goldene Uhr",
    "album.banana": "Banane",
    "album.pizza": "Pizzast\xFCck",
    "album.umbrella": "Regenschirm",
    "album.ring": "Diamantring",
    "album.anchor": "Kleiner Anker",
    "album.duck": "Badeente",
    "album.bottle": "Flaschenpost",
    "album.compass": "Kompass",
    "album.shoe": "Turnschuh",
    "album.radio": "Radio",
    "album.kite": "Drachen",
    "album.telescope": "Fernrohr",
    "album.gear": "Zahnrad",
    "album.bulb": "Gl\xFChbirne",
    "album.robot": "Spielzeugroboter",
    "album.rocket": "Rakete",
    "slot.fur": "Fell",
    "slot.ball": "Birne",
    "slot.trail": "Schweif",
    "item.fur_grey": "Grau",
    "item.fur_brown": "Braun",
    "item.fur_night": "Nachtblau",
    "item.fur_ginger": "Fuchsrot",
    "item.fur_mint": "Minze",
    "item.fur_pink": "Rosa",
    "item.fur_snow": "Schnee",
    "item.fur_neon": "Neon",
    "item.fur_gold": "Gold",
    "item.ball_iron": "Eisen",
    "item.ball_rust": "Rost",
    "item.ball_eight": "Acht",
    "item.ball_disco": "Discokugel",
    "item.ball_melon": "Melone",
    "item.ball_planet": "Planet",
    "item.ball_magma": "Magma",
    "item.trail_dust": "Staub",
    "item.trail_lime": "Limette",
    "item.trail_ice": "Eis",
    "item.trail_candy": "Bonbon",
    "item.trail_star": "Sternenstaub",
    "item.trail_rainbow": "Regenbogen",
    "task.kos": "Hau {n} Roboter weg",
    "task.strikes": "Bowling: {n} Roboter treffen andere",
    "task.cans": "\xD6ffne {n} M\xFClltonnen",
    "task.bosses": "Besiege {n} Kehrmaschinen",
    "ach.kos100": "100 Roboter weggehauen",
    "ach.kos1000": "1.000 Roboter weggehauen",
    "ach.kos5000": "5.000 Roboter weggehauen",
    "ach.combo1": "15er-Serie",
    "ach.combo2": "40er-Serie",
    "ach.boss1": "Eine Kehrmaschine besiegt",
    "ach.boss25": "25 Kehrmaschinen besiegt",
    "ach.strikes50": "50-mal Roboter-Bowling",
    "ach.cans50": "50 M\xFClltonnen ge\xF6ffnet",
    "ban.boss": "KEHRMASCHINE!",
    "ban.bossdown": "SCHROTT!",
    "pop.strike": "BOWLING!",
    "pop.block": "ABGEPRALLT!",
    "pop.heart": "+1 Herz",
    "tut.stick": "Zieh im Kreis",
    "tut.follow": "F\xFChr Rocco im Kreis",
    "hint.hit": "Triff die Roboter mit der Birne, nicht mit Rocco!",
    "hint.stop": "Bleib stehen: Die Birne kreist weiter!",
    "hint.can": "In den Tonnen steckt etwas. Hau sie auf!",
    "hint.stun": "Jetzt! Sie ist benommen!",
    "new.drone": "Drohne",
    "new.drone.t": "Schnell, aber sie schie\xDFt \xFCbers Ziel hinaus.",
    "new.zap": "Blitzroboter",
    "new.zap.t": "Rote Linie? Lauf zur Seite, gleich saust er los.",
    "new.bin": "Tonnenmonster",
    "new.bin.t": "H\xE4lt viel aus. Hol weit aus!",
    "new.sprayer": "Seifenspritzer",
    "new.sprayer.t": "Schie\xDFt Blasen. Die Birne macht sie platt.",
    "new.mag": "Magnet",
    "new.mag.t": "Zieht deine Birne an. Nutz den Schwung!",
    "new.sweeper": "Kehrmaschine",
    "new.sweeper.t": "Weich ihr aus. Nach dem Rammen ist sie benommen: Dann z\xE4hlt jeder Treffer doppelt.",
    "tip.stop": "Tipp: Kurz stehen bleiben, dann kreist die Birne wie ein Schild um dich.",
    "tip.bowl": "Tipp: Hau Roboter in andere Roboter, das gibt mehr Punkte.",
    "tip.can": "Tipp: In den M\xFClltonnen stecken Fundst\xFCcke und manchmal ein Herz."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/i18n/kit-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/i18n/more-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/i18n/en.js
  var en_default = {
    ...more_en_default,
    "title.first": "Swing the ball! Smash the cleaning robots!",
    "title.keys": "Arrow keys or drag with the mouse",
    "set.c.stick": "Drag",
    "set.c.follow": "Point",
    "set.c.note.stick": "Drag anywhere: Rocco runs in that direction.",
    "set.c.note.follow": "Rocco runs to where your finger is.",
    "card.chain": "Longer chain",
    "card.chain.t": "The ball reaches further.",
    "card.ball": "Big ball",
    "card.ball.t": "Bigger. Hits more at once.",
    "card.heavy": "Heavy iron",
    "card.heavy.t": "Every hit packs more punch.",
    "card.speed": "Quick paws",
    "card.speed.t": "Rocco runs faster.",
    "card.twin": "Second ball",
    "card.twin.t": "A small ball swings along.",
    "card.shock": "Shock wave",
    "card.shock.t": "Every fourth knockout blasts all around.",
    "card.swing": "More swing",
    "card.swing.t": "The ball keeps circling longer.",
    "card.fire": "Fire ball",
    "card.fire.t": "Whoever survives a hit burns.",
    "offer.title.caught": "CAUGHT!",
    "offer.text": "Go on with 2 hearts, all robots back off.",
    "offer.yes": "Keep swinging",
    "over.caught": "CAUGHT!",
    "over.kos": "Robots",
    "daily.title": "Night shift of the day",
    "rival.name": "Sweeper Kowalski",
    "rival.short": "Kowalski",
    "rival.one": "Trainee",
    "rival.two": "Shift boss",
    "rival.three": "King of the road",
    "rival.starts": "Kowalski starts the engine",
    "rival.out": "{r} broke down at {n}!",
    "rival.next": "Next: {x} with {n}",
    "ban.rival": "KOWALSKI BEATEN!",
    "world.0": "Neon Alley",
    "world.1": "Night Market",
    "world.2": "Harbour",
    "world.3": "Roof Garden",
    "world.4": "Factory",
    "album.can": "Tin can",
    "album.fishbone": "Fish bone",
    "album.teddy": "Teddy",
    "album.goldwatch": "Gold watch",
    "album.banana": "Banana",
    "album.pizza": "Pizza slice",
    "album.umbrella": "Umbrella",
    "album.ring": "Diamond ring",
    "album.anchor": "Little anchor",
    "album.duck": "Rubber duck",
    "album.bottle": "Message in a bottle",
    "album.compass": "Compass",
    "album.shoe": "Sneaker",
    "album.radio": "Radio",
    "album.kite": "Kite",
    "album.telescope": "Telescope",
    "album.gear": "Gear wheel",
    "album.bulb": "Light bulb",
    "album.robot": "Toy robot",
    "album.rocket": "Rocket",
    "slot.fur": "Fur",
    "slot.ball": "Ball",
    "slot.trail": "Trail",
    "item.fur_grey": "Grey",
    "item.fur_brown": "Brown",
    "item.fur_night": "Night blue",
    "item.fur_ginger": "Ginger",
    "item.fur_mint": "Mint",
    "item.fur_pink": "Pink",
    "item.fur_snow": "Snow",
    "item.fur_neon": "Neon",
    "item.fur_gold": "Gold",
    "item.ball_iron": "Iron",
    "item.ball_rust": "Rust",
    "item.ball_eight": "Eight",
    "item.ball_disco": "Disco ball",
    "item.ball_melon": "Melon",
    "item.ball_planet": "Planet",
    "item.ball_magma": "Magma",
    "item.trail_dust": "Dust",
    "item.trail_lime": "Lime",
    "item.trail_ice": "Ice",
    "item.trail_candy": "Candy",
    "item.trail_star": "Stardust",
    "item.trail_rainbow": "Rainbow",
    "task.kos": "Smash {n} robots",
    "task.strikes": "Bowling: {n} robots hit others",
    "task.cans": "Open {n} rubbish bins",
    "task.bosses": "Beat {n} street sweepers",
    "ach.kos100": "100 robots smashed",
    "ach.kos1000": "1,000 robots smashed",
    "ach.kos5000": "5,000 robots smashed",
    "ach.combo1": "Streak of 15",
    "ach.combo2": "Streak of 40",
    "ach.boss1": "Beat a street sweeper",
    "ach.boss25": "Beat 25 street sweepers",
    "ach.strikes50": "Robot bowling 50 times",
    "ach.cans50": "50 rubbish bins opened",
    "ban.boss": "STREET SWEEPER!",
    "ban.bossdown": "SCRAPPED!",
    "pop.strike": "BOWLING!",
    "pop.block": "BLOCKED!",
    "pop.heart": "+1 heart",
    "tut.stick": "Drag in circles",
    "tut.follow": "Lead Rocco in circles",
    "hint.hit": "Hit the robots with the ball, not with Rocco!",
    "hint.stop": "Stand still: the ball keeps circling!",
    "hint.can": "There is something in the bins. Smash them!",
    "hint.stun": "Now! It is dizzy!",
    "new.drone": "Drone",
    "new.drone.t": "Fast, but it overshoots.",
    "new.zap": "Zap robot",
    "new.zap.t": "Red line? Step aside, it is about to charge.",
    "new.bin": "Bin monster",
    "new.bin.t": "Takes a lot. Swing wide!",
    "new.sprayer": "Soap sprayer",
    "new.sprayer.t": "Shoots bubbles. The ball pops them.",
    "new.mag": "Magnet",
    "new.mag.t": "Pulls your ball. Use the swing!",
    "new.sweeper": "Street sweeper",
    "new.sweeper.t": "Dodge it. After ramming it is dizzy: every hit counts double.",
    "tip.stop": "Tip: Stand still for a moment and the ball circles around you like a shield.",
    "tip.bowl": "Tip: Smash robots into other robots for more points.",
    "tip.can": "Tip: The bins hide finds and sometimes a heart."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/core/data.js
  var FIELD = {
    x: 4.45,
    y: 7.4
  };
  var HERO = {
    r: 0.42,
    v: 5.6,
    acc: 38
  };
  var BALL = {
    r: 0.5,
    len: 2.05,
    damp: 0.42,
    max: 15,
    min: 2.8,
    mid: 7.5,
    hard: 11
  };
  var FLY = {
    v: 11,
    t: 0.55,
    min: 5
  };
  var FOES = {
    vac: {
      r: 0.4,
      v: 1.55,
      hp: 1,
      pts: 50,
      from: 1,
      cost: 1
    },
    drone: {
      r: 0.34,
      v: 3.3,
      hp: 1,
      pts: 80,
      from: 2,
      cost: 1.3
    },
    zap: {
      r: 0.4,
      v: 1.3,
      hp: 1,
      pts: 110,
      from: 3,
      cost: 1.7
    },
    bin: {
      r: 0.58,
      v: 1,
      hp: 4,
      pts: 180,
      from: 5,
      cost: 2.6
    },
    sprayer: {
      r: 0.42,
      v: 1.1,
      hp: 2,
      pts: 150,
      from: 6,
      cost: 2.2
    },
    mag: {
      r: 0.46,
      v: 0.9,
      hp: 2,
      pts: 200,
      from: 7,
      cost: 2.4
    },
    sweeper: {
      r: 1.15,
      v: 1.15,
      hp: 16,
      pts: 1200,
      from: 99,
      cost: 0,
      boss: true
    }
  };
  var KINDS = Object.keys(FOES);
  var ZAP = {
    range: 5.2,
    aim: 0.8,
    dash: 10.5,
    time: 0.55,
    rest: 1.5
  };
  var SPRAY = {
    every: 2.6,
    v: 2.7,
    r: 0.27,
    life: 5
  };
  var MAG = {
    range: 3.4,
    pull: 17
  };
  var BOSS = {
    hunt: 2.6,
    aim: 0.95,
    dash: 8.2,
    time: 0.95,
    stun: 1.7,
    hp: (k) => 14 + 9 * k + 1.5 * k * k
  };
  var WAVES = {
    boss: 4,
    budget: (n) => 5 + 2.2 * (n - 1) + 0.13 * (n - 1) ** 2,
    gap: (n) => Math.max(0.26, 1.15 - 0.055 * n),
    group: (n) => 1 + Math.floor(n / 4),
    speed: (n) => 0.8 + 0.042 * (n - 1) + 12e-4 * Math.max(0, n - 10) ** 2,
    hp: (n) => Math.floor(Math.max(0, n - 7) / 6),
    crowd: (n) => Math.min(34, 7 + 1.5 * n)
  };
  var cardAfter = (n) => n === 1 || n % 2 === 0;
  var CARDS = {
    chain: {
      max: 4,
      by: 0.38
    },
    ball: {
      max: 4,
      by: 0.11
    },
    heavy: {
      max: 4,
      by: 1
    },
    speed: {
      max: 4,
      by: 0.09
    },
    twin: {
      max: 1
    },
    shock: {
      max: 3,
      by: 0.55
    },
    swing: {
      max: 3,
      by: 0.3
    },
    fire: {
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
    safe: 1.6,
    reason: "caught",
    combo: {
      step: 5,
      time: 2.4
    },
    wave: 150,
    intro: 1.1,
    clear: 1.5,
    pay: {
      ko: 0.35,
      xp: 0.8
    },
    stats: {
      strikes: 0,
      cans: 0
    },
    cards: CARDS,
    cardAfter
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/meta/progression.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/render/palette.js
  var INK = "#1d1233";
  var WORLD = {
    alley: {
      ground: [
        "#5b4a8c",
        "#46397a"
      ],
      patch: "#6a589e",
      line: "#9d86dc",
      kerb: "#8f7fc4",
      block: "#2a1c52",
      side: "#1c1240",
      win: "#ffd23f",
      neon: [
        "#ff4fb0",
        "#4ae0ff"
      ]
    },
    market: {
      ground: [
        "#a8553f",
        "#8c3f38"
      ],
      patch: "#bd6a4c",
      line: "#f0b070",
      kerb: "#e0a070",
      block: "#5a1f3a",
      side: "#3e1430",
      win: "#ffe27a",
      neon: [
        "#ffb03a",
        "#ff5a5a"
      ]
    },
    harbour: {
      ground: [
        "#4a7f96",
        "#356880"
      ],
      patch: "#5b92a8",
      line: "#a8dcec",
      kerb: "#b7cfd6",
      block: "#143a58",
      side: "#0c2844",
      win: "#a8f0ff",
      neon: [
        "#4affd8",
        "#5a9cff"
      ]
    },
    roof: {
      ground: [
        "#c07a8a",
        "#a0607c"
      ],
      patch: "#d08c96",
      line: "#ffd0c0",
      kerb: "#f0c0b0",
      block: "#4a2a68",
      side: "#341c50",
      win: "#ffb870",
      neon: [
        "#ffd23f",
        "#ff7ae0"
      ]
    },
    factory: {
      ground: [
        "#56705a",
        "#425a4c"
      ],
      patch: "#66826a",
      line: "#c8e070",
      kerb: "#c9c34a",
      block: "#22332e",
      side: "#152420",
      win: "#b8ff5a",
      neon: [
        "#b8ff3a",
        "#ff8a3a"
      ]
    }
  };
  var FUR = {
    grey: [
      "#a7a6bd",
      "#6f6d8c"
    ],
    brown: [
      "#b98a62",
      "#7f5a3e"
    ],
    night: [
      "#5c6496",
      "#3b4070"
    ],
    ginger: [
      "#ff9d4a",
      "#d06a24"
    ],
    mint: [
      "#7fe0b8",
      "#40a884"
    ],
    pink: [
      "#ff9ccb",
      "#d85c98"
    ],
    snow: [
      "#f4f6ff",
      "#b4bede"
    ],
    neon: [
      "#c8ff3a",
      "#6ac81a"
    ],
    gold: [
      "#ffd23f",
      "#d8931a"
    ]
  };
  var BALL2 = {
    iron: [
      "#6c7090",
      "#3c3f5c"
    ],
    rust: [
      "#c0643c",
      "#84391f"
    ],
    eight: [
      "#2c2c3c",
      "#15151f"
    ],
    disco: [
      "#d8dcff",
      "#8f98dc"
    ],
    melon: [
      "#4ac04a",
      "#23813a"
    ],
    planet: [
      "#ffb45a",
      "#d2743c"
    ],
    magma: [
      "#ff6a2a",
      "#a3201a"
    ]
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/render/draw-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/render/figures.js
  function drawHero(c, { look = {}, f = Math.PI / 2, mood = "", run = 0, t: t2 = 0, pull = null, hatless = false }) {
    const [fur, dark] = FUR[look.fur] || FUR.grey, sx = Math.cos(f), sy = Math.sin(f), up = sy < -0.93, step = Math.sin(t2 * 17) * run, bob = Math.abs(Math.sin(t2 * 17)) * run * 0.05 + Math.sin(t2 * 3) * 0.012;
    const tail = () => {
      c.save();
      c.translate(-sx * 0.24, 0.18);
      const w = Math.sin(t2 * 6) * 0.16 - sx * 0.35, d = [
        0,
        0,
        -0.35 - sx * 0.25,
        0.12,
        -0.52 + w * 0.4,
        -0.28 + Math.sin(t2 * 6) * 0.05
      ];
      if (sx < -0.2) {
        d[2] *= -1;
        d[4] *= -1;
      }
      tube(c, d, 0.25, fur);
      curve(c, d);
      c.setLineDash([
        0.11,
        0.12
      ]);
      c.lineCap = "butt";
      c.strokeStyle = dark;
      c.lineWidth = 0.25;
      c.stroke();
      c.setLineDash([]);
      c.restore();
    };
    if (!up) tail();
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.15, 0.44 - Math.max(0, step * s2) * 0.13, 0.13, 0.09);
      paint(c, dark);
    }
    ell(c, 0, 0.2 - bob, 0.31, 0.29);
    paint(c, grad(c, -0.1, 0.5, fur, dark));
    if (!up) {
      ell(c, sx * 0.06, 0.24 - bob, 0.18, 0.18);
      c.fillStyle = "rgba(255,255,255,0.55)";
      c.fill();
    }
    const a = pull === null ? f : pull, ax = Math.cos(a) * 0.42, ay = Math.sin(a) * 0.24 + 0.16 - bob;
    for (const s2 of [
      -1,
      1
    ]) tube(c, [
      s2 * 0.23,
      0.1 - bob,
      (s2 * 0.3 + ax) * 0.6,
      ay * 0.7 + 0.08,
      ax,
      ay
    ], 0.11, dark);
    if (up) tail();
    c.save();
    c.translate(sx * 0.05, -0.25 - bob + sy * 0.02);
    c.rotate(sx * 0.07 + step * 0.04);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.31, -0.27, 0.14, 0.15);
      paint(c, fur);
      ell(c, s2 * 0.31, -0.25, 0.07, 0.08);
      c.fillStyle = dark;
      c.fill();
    }
    c.beginPath();
    c.moveTo(-0.44, 0.05);
    c.quadraticCurveTo(-0.44, -0.36, 0, -0.37);
    c.quadraticCurveTo(0.44, -0.36, 0.44, 0.05);
    c.quadraticCurveTo(0.3, 0.27, 0, 0.28);
    c.quadraticCurveTo(-0.3, 0.27, -0.44, 0.05);
    c.closePath();
    paint(c, grad(c, -0.35, 0.3, fur, fur));
    if (up) {
      ell(c, 0, -0.08, 0.1, 0.24);
      c.fillStyle = dark;
      c.globalAlpha = 0.5;
      c.fill();
      c.globalAlpha = 1;
    } else {
      c.save();
      c.translate(sx * 0.08, sy * 0.03);
      c.beginPath();
      c.moveTo(-0.4, 0.02);
      c.quadraticCurveTo(-0.3, -0.2, -0.06, -0.09);
      c.lineTo(0.06, -0.09);
      c.quadraticCurveTo(0.3, -0.2, 0.4, 0.02);
      c.quadraticCurveTo(0.28, 0.16, 0.07, 0.04);
      c.lineTo(-0.07, 0.04);
      c.quadraticCurveTo(-0.28, 0.16, -0.4, 0.02);
      c.closePath();
      c.fillStyle = "#322a4e";
      c.fill();
      ell(c, 0, 0.13, 0.15, 0.1);
      c.fillStyle = "#fff";
      c.fill();
      eyes(c, 0, -0.02, 0.165, 0.09, f, mood, t2);
      ell(c, 0, 0.075, 0.06, 0.045);
      c.fillStyle = INK;
      c.fill();
      if (mood === "happy" || mood === "angry") {
        c.beginPath();
        c.arc(0, 0.11, 0.075, 0.1, Math.PI - 0.1);
        c.closePath();
        c.fillStyle = mood === "angry" ? "#fff" : "#ff5a7a";
        c.fill();
        c.strokeStyle = INK;
        c.lineWidth = 0.028;
        c.stroke();
      } else {
        c.beginPath();
        c.arc(0, mood === "scared" ? 0.22 : 0.11, 0.05, mood === "scared" ? Math.PI : 0.2, mood === "scared" ? 0 : Math.PI - 0.2);
        paint(c, null, INK, 0.03);
      }
      c.restore();
    }
    if (!hatless && look.hat && look.hat !== "none") {
      c.save();
      c.translate(0, -0.3);
      hat(c, look.hat, t2);
      c.restore();
    }
    c.restore();
  }
  function drawBall(c, key = "iron", r = 0.5, a = 0, t2 = 0, hot = 0) {
    const nat = NATIONS[key], [k1, k2] = nat ? [
      "#fff",
      "#aab"
    ] : BALL2[key] || BALL2.iron;
    c.save();
    c.scale(r / 0.5, r / 0.5);
    ell(c, 0, 0, 0.5);
    paint(c, grad(c, -0.5, 0.5, k1, k2), INK, 0.07);
    c.save();
    ell(c, 0, 0, 0.465);
    c.clip();
    if (nat) {
      c.save();
      c.rotate(Math.sin(a) * 0.25);
      c.beginPath();
      c.rect(-0.6, -0.6, 1.2, 1.2);
      flag(c, colsOf({}, key), [
        -0.5,
        -0.5,
        1,
        1
      ], dirOf(key));
      c.restore();
    } else if (key === "eight") {
      ell(c, Math.sin(a) * 0.14, -0.02, 0.23);
      c.fillStyle = "#fff";
      c.fill();
      c.fillStyle = INK;
      for (const y of [
        -0.1,
        0.07
      ]) {
        ell(c, Math.sin(a) * 0.14, y, 0.075, 0.08);
        c.lineWidth = 0.05;
        c.strokeStyle = INK;
        c.stroke();
      }
    } else if (key === "disco") {
      for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) {
        c.fillStyle = [
          "#ff7ae0",
          "#6ae0ff",
          "#ffe66a",
          "#fff",
          "#a8a0ff"
        ][(i * 2 + j * 3 + 20 + (t2 * 5 | 0)) % 5];
        c.fillRect(i * 0.19 - 0.08, j * 0.19 - 0.08, 0.16, 0.16);
      }
    } else if (key === "melon") for (let i = -2; i < 3; i++) {
      c.beginPath();
      c.ellipse(0, 0, Math.abs(i) * 0.2 + 0.03, 0.5, 0, i < 0 ? Math.PI / 2 : -Math.PI / 2, i < 0 ? Math.PI * 1.5 : Math.PI / 2);
      c.strokeStyle = "#17602c";
      c.lineWidth = 0.07;
      c.stroke();
    }
    else if (key === "planet") {
      for (const y of [
        -0.24,
        0.02,
        0.27
      ]) {
        ell(c, 0.05, y, 0.6, 0.06);
        c.fillStyle = "rgba(255,240,210,0.6)";
        c.fill();
      }
      ell(c, 0.16, 0.12, 0.12, 0.08);
      c.fillStyle = "#e25a3a";
      c.fill();
    } else if (key === "magma") {
      for (let i = 0; i < 5; i++) {
        const q = i * 1.26 + 0.4;
        curve(c, [
          0,
          0,
          Math.cos(q) * 0.2 + 0.08,
          Math.sin(q) * 0.24,
          Math.cos(q) * 0.5,
          Math.sin(q) * 0.5
        ]);
        c.strokeStyle = i % 2 ? "#ffe14a" : "#ffb02a";
        c.lineWidth = 0.05 + Math.sin(t2 * 5 + i) * 0.015;
        c.stroke();
      }
    } else for (const [x, y] of [
      [
        -0.18,
        0.16
      ],
      [
        0.22,
        0.2
      ],
      [
        0.06,
        -0.2
      ]
    ]) {
      ell(c, x, y, 0.06, 0.05);
      c.fillStyle = "rgba(0,0,0,0.22)";
      c.fill();
    }
    c.restore();
    ell(c, -0.18, -0.24, 0.13, 0.07, -0.6);
    c.fillStyle = "rgba(255,255,255,0.8)";
    c.fill();
    if (hot > 0) {
      ell(c, 0, 0, 0.55);
      c.globalAlpha = hot * 0.75;
      paint(c, null, "#fff3a0", 0.1);
      c.globalAlpha = 1;
    }
    c.restore();
  }
  var wheel = (c, x, y, r = 0.09) => {
    ell(c, x, y, r);
    paint(c, "#2a2440");
  };
  var bolt = (c, x, y, s2, col = "#ffe14a") => {
    c.save();
    c.translate(x, y);
    c.scale(s2, s2);
    poly(c, [
      [
        0.12,
        -0.5
      ],
      [
        -0.28,
        0.08
      ],
      [
        -0.02,
        0.08
      ],
      [
        -0.12,
        0.5
      ],
      [
        0.28,
        -0.1
      ],
      [
        0.02,
        -0.1
      ]
    ]);
    paint(c, col);
    c.restore();
  };
  var DRAW = {
    // robot vacuum: flat disc, one big eye
    vac(c, { t: t2, f, mood }) {
      ell(c, 0, 0.2, 0.43, 0.26);
      paint(c, "#157a80");
      ell(c, 0, 0.08, 0.43, 0.29);
      paint(c, grad(c, -0.2, 0.35, "#4be0d0", "#1ea8a8"));
      for (const s2 of [
        -1,
        1
      ]) {
        const w = Math.sin(t2 * 14 + s2) * 0.07;
        tube(c, [
          s2 * 0.3,
          0.3,
          s2 * 0.42,
          0.42 + w,
          s2 * 0.5,
          0.36 + w
        ], 0.04, "#fff");
      }
      curve(c, [
        0,
        -0.18,
        Math.sin(t2 * 5) * 0.06,
        -0.32,
        0.02,
        -0.38
      ]);
      paint(c, null, INK, 0.05);
      ell(c, 0.02, -0.42, 0.07);
      paint(c, (t2 * 3 | 0) % 2 ? "#ff5a5a" : "#ffd23f");
      eyes(c, 0, 0.02, 0.15, 0.125, f, mood || "angry", t2);
    },
    drone(c, { t: t2, f, mood }) {
      const b = Math.sin(t2 * 7) * 0.05;
      c.translate(0, -0.12 + b);
      for (const s2 of [
        -1,
        1
      ]) {
        tube(c, [
          s2 * 0.1,
          0,
          s2 * 0.28,
          -0.06,
          s2 * 0.42,
          -0.18
        ], 0.06, "#5a5484");
        ell(c, s2 * 0.43, -0.24, 0.24 * Math.abs(Math.cos(t2 * 23 + s2)) + 0.06, 0.05);
        paint(c, "#fff", INK, 0.035);
      }
      ell(c, 0, 0.03, 0.29, 0.25);
      paint(c, grad(c, -0.2, 0.3, "#ff7a6a", "#d8323f"));
      rr(c, -0.14, 0.22, 0.28, 0.09, 0.03);
      paint(c, "#5a5484");
      eyes(c, 0, 0.02, 0, 0.16, f, mood || "angry", t2, 1);
    },
    zap(c, { t: t2, f, mood, mode }) {
      const hot = mode === "aim" || mode === "dash", j = mode === "aim" ? Math.sin(t2 * 50) * 0.03 : 0;
      c.translate(j, 0);
      for (const s2 of [
        -1,
        1
      ]) wheel(c, s2 * 0.2, 0.38, 0.1);
      poly(c, [
        [
          -0.34,
          0.34
        ],
        [
          0.34,
          0.34
        ],
        [
          0.2,
          -0.2
        ],
        [
          -0.2,
          -0.2
        ]
      ]);
      paint(c, grad(c, -0.2, 0.35, hot ? "#fff08a" : "#ffd23f", hot ? "#ff9a2a" : "#e09a14"));
      for (const s2 of [
        -1,
        1
      ]) {
        curve(c, [
          s2 * 0.1,
          -0.2,
          s2 * 0.2,
          -0.34,
          s2 * 0.18,
          -0.44
        ]);
        paint(c, null, INK, 0.05);
        ell(c, s2 * 0.18, -0.46, 0.075);
        paint(c, hot ? "#fff" : "#8a84b4");
      }
      if (hot) {
        curve(c, [
          -0.18,
          -0.46,
          -0.05 + j * 3,
          -0.62,
          0.02,
          -0.46,
          0.1,
          -0.34,
          0.18,
          -0.46
        ]);
        paint(c, null, "#7af0ff", 0.05);
      }
      eyes(c, 0, -0.02, 0.12, 0.1, f, mood || "angry", t2);
      bolt(c, 0, 0.2, 0.26, "#fff");
    },
    bin(c, { t: t2, f, mood, hurt = 0 }) {
      for (const s2 of [
        -1,
        1
      ]) wheel(c, s2 * 0.3, 0.52, 0.12);
      poly(c, [
        [
          -0.46,
          -0.24
        ],
        [
          0.46,
          -0.24
        ],
        [
          0.38,
          0.5
        ],
        [
          -0.38,
          0.5
        ]
      ]);
      paint(c, grad(c, -0.3, 0.5, "#62c94a", "#2e8a3c"));
      for (const x of [
        -0.2,
        0,
        0.2
      ]) {
        c.beginPath();
        c.moveTo(x, 0.18);
        c.lineTo(x * 0.9, 0.42);
        paint(c, null, "#23702f", 0.05);
      }
      const o = 0.1 + Math.abs(Math.sin(t2 * 5)) * 0.12;
      rr(c, -0.42, -0.34, 0.84, 0.16, 0.03);
      c.fillStyle = "#381a3c";
      c.fill();
      for (let i = -3; i < 4; i++) {
        poly(c, [
          [
            i * 0.12 - 0.05,
            -0.24
          ],
          [
            i * 0.12 + 0.05,
            -0.24
          ],
          [
            i * 0.12,
            -0.36
          ]
        ]);
        c.fillStyle = "#fff";
        c.fill();
      }
      c.save();
      c.translate(-0.48, -0.32);
      c.rotate(-o);
      rr(c, 0, -0.14, 1, 0.17, 0.06);
      paint(c, "#7be05c");
      rr(c, 0.36, -0.22, 0.28, 0.1, 0.04);
      paint(c, "#2e8a3c");
      c.restore();
      eyes(c, 0, 0.02, 0.17, 0.125, f, mood || "angry", t2);
      if (hurt > 0.3) {
        curve(c, [
          -0.36,
          0.1,
          -0.24,
          0.2,
          -0.3,
          0.34
        ]);
        paint(c, null, INK, 0.04);
      }
      if (hurt > 0.6) {
        curve(c, [
          0.36,
          -0.1,
          0.24,
          0.04,
          0.34,
          0.2
        ]);
        paint(c, null, INK, 0.04);
      }
    },
    sprayer(c, { t: t2, f, mood, wind = 0 }) {
      for (const s3 of [
        -1,
        1
      ]) wheel(c, s3 * 0.18, 0.42, 0.09);
      c.beginPath();
      c.moveTo(-0.3, 0.4);
      c.lineTo(0.3, 0.4);
      c.quadraticCurveTo(0.36, -0.06, 0.12, -0.2);
      c.lineTo(-0.12, -0.2);
      c.quadraticCurveTo(-0.36, -0.06, -0.3, 0.4);
      c.closePath();
      paint(c, grad(c, -0.2, 0.4, "#ff9ad8", "#c84aa8"));
      c.save();
      c.translate(0, -0.24);
      const s2 = Math.cos(f) < 0 ? -1 : 1;
      c.scale(s2, 1);
      rr(c, -0.13, -0.17, 0.42, 0.18, 0.05);
      paint(c, "#fff");
      rr(c, 0.28, -0.13, 0.1, 0.1, 0.02);
      paint(c, "#4ae0ff");
      c.restore();
      if (wind > 0) {
        ell(c, s2 * 0.46, -0.32, 0.17 * wind);
        paint(c, "#b8f4ff", INK, 0.03);
      }
      eyes(c, 0, 0.05, 0.13, 0.11, f, mood || "angry", t2);
      ell(c, 0, 0.28, 0.11, 0.06);
      c.fillStyle = "rgba(255,255,255,0.6)";
      c.fill();
    },
    mag(c, { t: t2, f, mood }) {
      for (const s2 of [
        -1,
        1
      ]) wheel(c, s2 * 0.2, 0.42, 0.1);
      ell(c, 0, 0.18, 0.32, 0.24);
      paint(c, "#6a5aa8");
      c.save();
      c.scale(1, -1);
      c.translate(0, 0.24);
      c.beginPath();
      c.arc(0, 0, 0.42, Math.PI, 0);
      c.lineTo(0.42, 0.26);
      c.lineTo(0.2, 0.26);
      c.lineTo(0.2, 0);
      c.arc(0, 0, 0.2, 0, Math.PI, true);
      c.lineTo(-0.2, 0.26);
      c.lineTo(-0.42, 0.26);
      c.closePath();
      paint(c, "#ff4a5a");
      for (const s2 of [
        -1,
        1
      ]) {
        rr(c, s2 * 0.31 - 0.11, 0.16, 0.22, 0.12, 0.01);
        paint(c, "#fff");
      }
      c.restore();
      for (let i = 0; i < 2; i++) {
        const u = (t2 * 1.4 + i * 0.5) % 1;
        c.globalAlpha = 1 - u;
        c.beginPath();
        c.arc(0, -0.45, 0.16 + u * 0.4, Math.PI * 1.2, Math.PI * 1.8);
        paint(c, null, "#ff9ab0", 0.05);
      }
      c.globalAlpha = 1;
      eyes(c, 0, 0.14, 0.13, 0.11, f, mood || "angry", t2);
    },
    // boss: the street sweeper
    sweeper(c, { t: t2, f, mood, mode, hurt = 0 }) {
      const j = mode === "aim" ? Math.sin(t2 * 45) * 0.04 : 0;
      c.translate(j, 0);
      for (const x of [
        -0.72,
        0.72
      ]) wheel(c, x, 0.72, 0.24);
      rr(c, -1.08, -0.5, 2.16, 1.16, 0.28);
      paint(c, grad(c, -0.6, 0.7, "#ffb52a", "#e0661a"), INK, 0.08);
      c.save();
      rr(c, -1.04, 0.28, 2.08, 0.34, 0.1);
      c.clip();
      for (let i = -7; i < 8; i++) {
        poly(c, [
          [
            i * 0.3,
            0.7
          ],
          [
            i * 0.3 + 0.15,
            0.7
          ],
          [
            i * 0.3 + 0.45,
            0.2
          ],
          [
            i * 0.3 + 0.3,
            0.2
          ]
        ]);
        c.fillStyle = "#2a2036";
        c.fill();
      }
      c.restore();
      rr(c, -0.78, -1.08, 1.56, 0.86, 0.24);
      paint(c, "#ffd84a", INK, 0.08);
      rr(c, -0.66, -0.96, 1.32, 0.6, 0.18);
      paint(c, mode === "stun" ? "#5a6a9a" : "#2f3a6e");
      eyes(c, 0, -0.66, 0.29, 0.21, f, mode === "stun" ? "dizzy" : mood || "angry", t2);
      for (const q of [
        -1,
        1
      ]) {
        ell(c, q * 0.52, -1.16, 0.13, 0.11);
        paint(c, ((t2 * 5 | 0) + (q > 0 ? 1 : 0)) % 2 ? "#ff4a4a" : "#ffb0a0");
      }
      const sp = mode === "stun" ? t2 * 2 : t2 * 14;
      for (const q of [
        -1,
        1
      ]) {
        c.save();
        c.translate(q * 0.82, 0.86);
        c.scale(1, 0.62);
        c.rotate(sp * q);
        for (let i = 0; i < 9; i++) {
          c.rotate(T / 9);
          tube(c, [
            0.1,
            0,
            0.26,
            0.05,
            0.42,
            0
          ], 0.08, i % 2 ? "#fff" : "#4ae0ff");
        }
        ell(c, 0, 0, 0.18);
        paint(c, "#5a5484");
        c.restore();
      }
      if (hurt > 0.35) parts(c, [
        [
          "k",
          [
            -0.9,
            -0.3,
            -0.7,
            -0.1,
            -0.86,
            0.12
          ]
        ]
      ]);
      if (hurt > 0.65) parts(c, [
        [
          "k",
          [
            0.9,
            -0.3,
            0.66,
            -0.08,
            0.9,
            0.1
          ]
        ],
        [
          "e",
          0.3,
          -0.28,
          0.12,
          0.05,
          "#fff",
          0.3
        ]
      ]);
      if (mode === "stun") for (let i = 0; i < 3; i++) {
        const a = t2 * 4 + i * T / 3;
        star(c, Math.cos(a) * 0.7, -1.35 + Math.sin(a) * 0.16, 0.14);
        paint(c, "#ffe14a");
      }
    }
  };
  function drawCan(c, t2 = 0) {
    const w = Math.sin(t2 * 2.3) * 0.02;
    ell(c, 0, 0.4, 0.34, 0.12);
    c.fillStyle = "rgba(0,0,0,0.25)";
    c.fill();
    poly(c, [
      [
        -0.3,
        -0.2
      ],
      [
        0.3,
        -0.2
      ],
      [
        0.24,
        0.4
      ],
      [
        -0.24,
        0.4
      ]
    ]);
    paint(c, grad(c, -0.2, 0.4, "#d5d9ee", "#8d92b8"));
    for (const x of [
      -0.12,
      0,
      0.12
    ]) {
      c.beginPath();
      c.moveTo(x, -0.06);
      c.lineTo(x * 0.85, 0.3);
      paint(c, null, "#70759c", 0.045);
    }
    c.save();
    c.rotate(w);
    ell(c, 0, -0.24, 0.36, 0.12);
    paint(c, "#eceffc");
    rr(c, -0.09, -0.42, 0.18, 0.12, 0.05);
    paint(c, "#b0b5d6");
    c.restore();
    star(c, 0, 0.12, 0.13);
    paint(c, "#ffd23f", INK, 0.035);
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
  var W = "#ffffff";
  var G = "#ffd23f";
  var R = "#ff5a5a";
  var B = "#4ab4ff";
  var S2 = "#c4c9e4";
  var N = "#5fd06a";
  var O = "#ff9a3a";
  var V = "#a87aff";
  var D = "#4a4468";
  var FINDS = {
    can: [
      [
        "r",
        -0.22,
        -0.34,
        0.44,
        0.68,
        0.06,
        S2
      ],
      [
        "r",
        -0.22,
        -0.18,
        0.44,
        0.36,
        0,
        R
      ],
      [
        "e",
        0,
        -0.34,
        0.22,
        0.07,
        W
      ],
      [
        "h",
        -0.1,
        -0.05,
        0.07
      ]
    ],
    fishbone: [
      [
        "k",
        [
          -0.34,
          0,
          0,
          0.02,
          0.3,
          0
        ],
        0.09
      ],
      [
        "k",
        [
          -0.12,
          -0.22,
          -0.05,
          0,
          -0.12,
          0.22
        ],
        0.07
      ],
      [
        "k",
        [
          0.04,
          -0.18,
          0.1,
          0,
          0.04,
          0.18
        ],
        0.07
      ],
      [
        "p",
        [
          [
            0.28,
            0
          ],
          [
            0.48,
            -0.2
          ],
          [
            0.48,
            0.2
          ]
        ],
        W
      ],
      [
        "e",
        -0.36,
        0,
        0.17,
        0.16,
        W
      ],
      [
        "d",
        -0.38,
        -0.02,
        0.05
      ]
    ],
    teddy: [
      [
        "e",
        -0.2,
        -0.32,
        0.11,
        0.11,
        "#c98a52"
      ],
      [
        "e",
        0.2,
        -0.32,
        0.11,
        0.11,
        "#c98a52"
      ],
      [
        "e",
        0,
        0.24,
        0.27,
        0.24,
        "#c98a52"
      ],
      [
        "e",
        0,
        -0.12,
        0.29,
        0.26,
        "#d89a62"
      ],
      [
        "e",
        0,
        -0.04,
        0.12,
        0.09,
        "#f4d3a6"
      ],
      [
        "d",
        -0.11,
        -0.16,
        0.04
      ],
      [
        "d",
        0.11,
        -0.16,
        0.04
      ],
      [
        "d",
        0,
        -0.07,
        0.04
      ]
    ],
    goldwatch: [
      [
        "r",
        -0.1,
        -0.48,
        0.2,
        0.96,
        0.04,
        "#8a5a3c"
      ],
      [
        "e",
        0,
        0,
        0.3,
        0.3,
        G
      ],
      [
        "e",
        0,
        0,
        0.21,
        0.21,
        W
      ],
      [
        "k",
        [
          0,
          0,
          0,
          -0.08,
          0,
          -0.14
        ],
        0.045
      ],
      [
        "k",
        [
          0,
          0,
          0.05,
          0.02,
          0.1,
          0.04
        ],
        0.045
      ]
    ],
    banana: [
      [
        "l",
        [
          -0.32,
          -0.22,
          -0.16,
          0.36,
          0.36,
          0.12
        ],
        0.2,
        G
      ],
      [
        "d",
        -0.33,
        -0.27,
        0.07
      ],
      [
        "h",
        -0.08,
        0.02,
        0.07
      ]
    ],
    pizza: [
      [
        "p",
        [
          [
            -0.36,
            -0.26
          ],
          [
            0.36,
            -0.26
          ],
          [
            0,
            0.44
          ]
        ],
        "#ffd76a"
      ],
      [
        "l",
        [
          -0.36,
          -0.28,
          0,
          -0.42,
          0.36,
          -0.28
        ],
        0.13,
        "#d58a42"
      ],
      [
        "e",
        -0.1,
        -0.08,
        0.09,
        0.09,
        R
      ],
      [
        "e",
        0.12,
        -0.02,
        0.08,
        0.08,
        R
      ],
      [
        "e",
        0,
        0.18,
        0.07,
        0.07,
        R
      ]
    ],
    umbrella: [
      [
        "k",
        [
          0,
          -0.05,
          0,
          0.3,
          0,
          0.36,
          0.02,
          0.46,
          0.14,
          0.4
        ],
        0.07
      ],
      [
        "p",
        [
          [
            -0.42,
            0.02
          ],
          [
            -0.3,
            -0.26
          ],
          [
            0,
            -0.4
          ],
          [
            0.3,
            -0.26
          ],
          [
            0.42,
            0.02
          ],
          [
            0.21,
            -0.05
          ],
          [
            0,
            0.02
          ],
          [
            -0.21,
            -0.05
          ]
        ],
        V
      ],
      [
        "k",
        [
          0,
          -0.4,
          0,
          -0.44,
          0,
          -0.48
        ],
        0.06
      ]
    ],
    ring: [
      [
        "e",
        0,
        0.14,
        0.27,
        0.27,
        G
      ],
      [
        "d",
        0,
        0.14,
        0.17,
        0.17,
        "#2b2050"
      ],
      [
        "p",
        [
          [
            -0.18,
            -0.24
          ],
          [
            0.18,
            -0.24
          ],
          [
            0.26,
            -0.13
          ],
          [
            0,
            0.06
          ],
          [
            -0.26,
            -0.13
          ]
        ],
        "#7af0ff"
      ],
      [
        "h",
        -0.06,
        -0.16,
        0.05
      ]
    ],
    anchor: [
      [
        "k",
        [
          0,
          -0.22,
          0,
          0.1,
          0,
          0.36
        ],
        0.12
      ],
      [
        "k",
        [
          -0.2,
          -0.12,
          0,
          -0.12,
          0.2,
          -0.12
        ],
        0.1
      ],
      [
        "l",
        [
          -0.34,
          0.1,
          -0.26,
          0.4,
          0,
          0.4,
          0.26,
          0.4,
          0.34,
          0.1
        ],
        0.08,
        S2
      ],
      [
        "e",
        0,
        -0.3,
        0.1,
        0.1,
        S2
      ]
    ],
    duck: [
      [
        "e",
        0.02,
        0.14,
        0.36,
        0.24,
        G
      ],
      [
        "e",
        -0.18,
        -0.17,
        0.21,
        0.2,
        G
      ],
      [
        "p",
        [
          [
            -0.36,
            -0.18
          ],
          [
            -0.54,
            -0.1
          ],
          [
            -0.34,
            -0.04
          ]
        ],
        O
      ],
      [
        "d",
        -0.23,
        -0.21,
        0.045
      ],
      [
        "e",
        0.1,
        0.1,
        0.17,
        0.1,
        "#ffe88a",
        -0.2
      ]
    ],
    bottle: [
      [
        "r",
        -0.19,
        -0.16,
        0.38,
        0.6,
        0.1,
        "#7ae0b0"
      ],
      [
        "r",
        -0.08,
        -0.4,
        0.16,
        0.26,
        0.03,
        "#7ae0b0"
      ],
      [
        "r",
        -0.1,
        -0.5,
        0.2,
        0.13,
        0.03,
        "#d59a5a"
      ],
      [
        "r",
        -0.11,
        0.02,
        0.22,
        0.26,
        0.02,
        "#fff3d0"
      ],
      [
        "h",
        -0.12,
        -0.02,
        0.05
      ]
    ],
    compass: [
      [
        "e",
        0,
        0.03,
        0.4,
        0.4,
        "#d59a3a"
      ],
      [
        "e",
        0,
        0.03,
        0.31,
        0.31,
        W
      ],
      [
        "p",
        [
          [
            0,
            -0.23
          ],
          [
            0.08,
            0.03
          ],
          [
            -0.08,
            0.03
          ]
        ],
        R
      ],
      [
        "p",
        [
          [
            0,
            0.29
          ],
          [
            0.08,
            0.03
          ],
          [
            -0.08,
            0.03
          ]
        ],
        B
      ],
      [
        "e",
        0,
        -0.43,
        0.08,
        0.07,
        G
      ]
    ],
    shoe: [
      [
        "p",
        [
          [
            -0.34,
            -0.3
          ],
          [
            -0.06,
            -0.3
          ],
          [
            0.02,
            -0.04
          ],
          [
            0.4,
            0.08
          ],
          [
            0.42,
            0.26
          ],
          [
            -0.36,
            0.26
          ]
        ],
        R
      ],
      [
        "r",
        -0.38,
        0.22,
        0.82,
        0.13,
        0.05,
        W
      ],
      [
        "k",
        [
          -0.02,
          -0.12,
          0.06,
          -0.14,
          0.12,
          -0.18
        ],
        0.05
      ],
      [
        "k",
        [
          0.08,
          -0.03,
          0.15,
          -0.06,
          0.21,
          -0.09
        ],
        0.05
      ]
    ],
    radio: [
      [
        "k",
        [
          0.18,
          -0.2,
          0.26,
          -0.36,
          0.34,
          -0.46
        ],
        0.05
      ],
      [
        "r",
        -0.42,
        -0.22,
        0.84,
        0.56,
        0.08,
        O
      ],
      [
        "e",
        -0.2,
        0.08,
        0.16,
        0.16,
        D
      ],
      [
        "d",
        -0.2,
        0.08,
        0.07,
        0.07,
        W
      ],
      [
        "r",
        0.04,
        -0.1,
        0.28,
        0.14,
        0.02,
        "#c8ffe0"
      ],
      [
        "d",
        0.1,
        0.18,
        0.045
      ],
      [
        "d",
        0.24,
        0.18,
        0.045
      ]
    ],
    kite: [
      [
        "k",
        [
          0,
          0.28,
          -0.16,
          0.38,
          -0.08,
          0.5
        ],
        0.05
      ],
      [
        "p",
        [
          [
            0,
            -0.48
          ],
          [
            0.3,
            -0.1
          ],
          [
            0,
            0.3
          ],
          [
            -0.3,
            -0.1
          ]
        ],
        N
      ],
      [
        "p",
        [
          [
            0,
            -0.48
          ],
          [
            0.3,
            -0.1
          ],
          [
            0,
            -0.1
          ]
        ],
        G
      ],
      [
        "p",
        [
          [
            0,
            0.3
          ],
          [
            -0.3,
            -0.1
          ],
          [
            0,
            -0.1
          ]
        ],
        R
      ]
    ],
    telescope: [
      [
        "k",
        [
          0,
          0.06,
          -0.12,
          0.3,
          -0.2,
          0.46
        ],
        0.07
      ],
      [
        "k",
        [
          0,
          0.06,
          0.12,
          0.3,
          0.2,
          0.46
        ],
        0.07
      ],
      [
        "p",
        [
          [
            -0.38,
            0.16
          ],
          [
            -0.44,
            0.02
          ],
          [
            0.3,
            -0.36
          ],
          [
            0.42,
            -0.12
          ]
        ],
        V
      ],
      [
        "p",
        [
          [
            0.26,
            -0.4
          ],
          [
            0.36,
            -0.44
          ],
          [
            0.5,
            -0.12
          ],
          [
            0.4,
            -0.08
          ]
        ],
        G
      ]
    ],
    gear: [
      [
        "s",
        0,
        0,
        0.45,
        9,
        0.76,
        S2
      ],
      [
        "e",
        0,
        0,
        0.15,
        0.15,
        D
      ]
    ],
    bulb: [
      [
        "e",
        0,
        -0.12,
        0.3,
        0.32,
        "#ffe98a"
      ],
      [
        "r",
        -0.14,
        0.18,
        0.28,
        0.24,
        0.05,
        S2
      ],
      [
        "k",
        [
          -0.1,
          0,
          0,
          -0.2,
          0.1,
          0
        ],
        0.045,
        "#e08a1a"
      ],
      [
        "k",
        [
          -0.12,
          0.3,
          0,
          0.32,
          0.12,
          0.3
        ],
        0.04
      ]
    ],
    robot: [
      [
        "k",
        [
          0,
          -0.3,
          0,
          -0.38,
          0,
          -0.46
        ],
        0.05
      ],
      [
        "e",
        0,
        -0.46,
        0.07,
        0.07,
        R
      ],
      [
        "r",
        -0.3,
        -0.32,
        0.6,
        0.42,
        0.08,
        B
      ],
      [
        "r",
        -0.22,
        0.1,
        0.44,
        0.32,
        0.05,
        S2
      ],
      [
        "e",
        -0.13,
        -0.12,
        0.08,
        0.08,
        W
      ],
      [
        "e",
        0.13,
        -0.12,
        0.08,
        0.08,
        W
      ],
      [
        "d",
        -0.13,
        -0.12,
        0.035
      ],
      [
        "d",
        0.13,
        -0.12,
        0.035
      ]
    ],
    rocket: [
      [
        "p",
        [
          [
            -0.14,
            0.24
          ],
          [
            -0.36,
            0.42
          ],
          [
            -0.16,
            0
          ]
        ],
        R
      ],
      [
        "p",
        [
          [
            0.14,
            0.24
          ],
          [
            0.36,
            0.42
          ],
          [
            0.16,
            0
          ]
        ],
        R
      ],
      [
        "p",
        [
          [
            -0.1,
            0.3
          ],
          [
            0,
            0.52
          ],
          [
            0.1,
            0.3
          ]
        ],
        O
      ],
      [
        "e",
        0,
        -0.06,
        0.2,
        0.4,
        W
      ],
      [
        "e",
        0,
        -0.12,
        0.1,
        0.1,
        B
      ],
      [
        "p",
        [
          [
            -0.14,
            -0.33
          ],
          [
            0,
            -0.52
          ],
          [
            0.14,
            -0.33
          ]
        ],
        R
      ]
    ]
  };
  var drawFind = (c, id) => parts(c, FINDS[id] || FINDS.can);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/render/view.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/render/renderer.js
  function createRenderer(canvas) {
    let ground = null, key = "", trail = [], hop = 0;
    const v = createView(canvas, (z, zoom) => {
      z.turned = z.w > z.h * 1.05;
      const X = FIELD.x + 0.55, Y = FIELD.y + 0.6, top = z.turned ? 6 : Math.min(104, z.h * 0.13), low = z.turned ? 6 : 12;
      z.s = (z.turned ? Math.min(z.w / (2 * Y), (z.h - top - low) / (2 * X)) : Math.min(z.w / (2 * X), (z.h - top - low) / (2 * Y))) * zoom;
      z.cx = z.w / 2;
      z.cy = top + (z.h - top - low) / 2;
    }, () => {
      ground = null;
    }), { c, size, at, toScreen } = v;
    const M = canvas.ownerDocument;
    function paintGround(id) {
      const W2 = WORLD[id], g = M.createElement("canvas");
      g.width = Math.max(1, canvas.width);
      g.height = Math.max(1, canvas.height);
      const q = g.getContext("2d"), s2 = size.s;
      q.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      let n = 7;
      const rnd = () => (n = n * 16807 % 2147483647) / 2147483647;
      q.fillStyle = W2.side;
      q.fillRect(0, 0, size.w, size.h);
      const hx = size.turned ? FIELD.y + 0.62 : FIELD.x + 0.62, hy = size.turned ? FIELD.x + 0.62 : FIELD.y + 0.62, L = size.cx - hx * s2, R2 = size.cx + hx * s2, O2 = size.cy - hy * s2, U = size.cy + hy * s2;
      const house = (x, y, w2, h2) => {
        q.fillStyle = W2.block;
        q.beginPath();
        q.roundRect(x + 3, y + 3, w2 - 6, h2 - 6, s2 * 0.16);
        q.fill();
        q.strokeStyle = INK;
        q.lineWidth = s2 * 0.07;
        q.stroke();
        for (let a = x + s2 * 0.35; a < x + w2 - s2 * 0.45; a += s2 * 0.55) for (let b = y + s2 * 0.35; b < y + h2 - s2 * 0.45; b += s2 * 0.6) {
          q.fillStyle = rnd() < 0.4 ? W2.win : "rgba(255,255,255,0.07)";
          q.fillRect(a, b, s2 * 0.26, s2 * 0.32);
        }
      };
      const step = s2 * 2.6;
      for (let y = O2 % step - step; y < size.h; y += step) for (let x = L % step - step; x < size.w; x += step) if (x + step < L + 2 || x > R2 - 2 || y + step < O2 + 2 || y > U - 2) house(x, y, step, step * (0.8 + rnd() * 0.2));
      const box = (r) => {
        q.beginPath();
        q.roundRect(L - r, O2 - r, R2 - L + r * 2, U - O2 + r * 2, s2 * 0.6);
      };
      box(s2 * 0.34);
      q.fillStyle = INK;
      q.fill();
      box(s2 * 0.26);
      q.fillStyle = W2.kerb;
      q.fill();
      box(0);
      const gr = q.createLinearGradient(0, O2, 0, U);
      gr.addColorStop(0, W2.ground[0]);
      gr.addColorStop(1, W2.ground[1]);
      q.fillStyle = gr;
      q.fill();
      q.save();
      box(0);
      q.clip();
      const w = R2 - L, h = U - O2, X = (k) => L + k * w, Y = (k) => O2 + k * h;
      q.fillStyle = W2.patch;
      for (let i = 0; i < 11; i++) {
        q.beginPath();
        q.ellipse(X(rnd()), Y(rnd()), s2 * (0.5 + rnd()), s2 * (0.25 + rnd() * 0.4), 0, 0, T);
        q.fill();
      }
      [
        [
          0.12,
          0.2
        ],
        [
          0.9,
          0.74
        ],
        [
          0.85,
          0.12
        ],
        [
          0.1,
          0.86
        ]
      ].forEach(([a, b], i) => {
        const r = s2 * 3.2, l = q.createRadialGradient(X(a), Y(b), 0, X(a), Y(b), r);
        l.addColorStop(0, W2.neon[i % 2] + "66");
        l.addColorStop(1, W2.neon[i % 2] + "00");
        q.fillStyle = l;
        q.fillRect(X(a) - r, Y(b) - r, r * 2, r * 2);
      });
      q.strokeStyle = W2.line;
      q.lineWidth = s2 * 0.13;
      q.globalAlpha = 0.55;
      if (id === "harbour" || id === "roof") {
        q.lineWidth = s2 * 0.05;
        q.globalAlpha = 0.35;
        for (let a = 0; a < w; a += s2 * 1.1) {
          q.beginPath();
          q.moveTo(L + a, O2);
          q.lineTo(L + a, U);
          q.stroke();
        }
        if (id === "roof") for (let a = 0; a < h; a += s2 * 1.1) {
          q.beginPath();
          q.moveTo(L, O2 + a);
          q.lineTo(R2, O2 + a);
          q.stroke();
        }
      } else {
        q.setLineDash([
          s2 * 0.9,
          s2 * 0.7
        ]);
        q.beginPath();
        if (size.turned) {
          q.moveTo(L, size.cy);
          q.lineTo(R2, size.cy);
        } else {
          q.moveTo(size.cx, O2);
          q.lineTo(size.cx, U);
        }
        q.stroke();
        q.setLineDash([]);
      }
      q.globalAlpha = 1;
      for (const [a, b] of [
        [
          0.24,
          0.32
        ],
        [
          0.74,
          0.62
        ]
      ]) {
        q.beginPath();
        q.arc(X(a), Y(b), s2 * 0.46, 0, T);
        q.fillStyle = W2.ground[1];
        q.fill();
        q.strokeStyle = W2.side + "99";
        q.lineWidth = s2 * 0.08;
        q.stroke();
        for (let i = -1; i < 2; i++) {
          q.beginPath();
          q.moveTo(X(a) - s2 * 0.25, Y(b) + i * s2 * 0.17);
          q.lineTo(X(a) + s2 * 0.25, Y(b) + i * s2 * 0.17);
          q.stroke();
        }
      }
      if (id === "factory") {
        q.fillStyle = W2.kerb;
        for (let a = -h; a < w; a += s2 * 1.1) {
          q.save();
          q.beginPath();
          q.rect(L, O2, w, s2 * 0.42);
          q.rect(L, U - s2 * 0.42, w, s2 * 0.42);
          q.clip();
          q.beginPath();
          q.moveTo(L + a, O2);
          q.lineTo(L + a + s2 * 0.55, O2);
          q.lineTo(L + a + h + s2 * 0.55, U);
          q.lineTo(L + a + h, U);
          q.fill();
          q.restore();
        }
      }
      q.restore();
      q.lineCap = "round";
      [
        [
          0,
          0.3,
          0
        ],
        [
          1,
          0.6,
          1
        ]
      ].forEach(([a, b, i]) => {
        const x = X(a), y = Y(b);
        q.strokeStyle = INK;
        q.lineWidth = s2 * 0.3;
        q.beginPath();
        q.moveTo(x, y - s2);
        q.lineTo(x, y + s2);
        q.stroke();
        q.strokeStyle = W2.neon[i];
        q.lineWidth = s2 * 0.16;
        q.stroke();
      });
      ground = g;
      key = id;
    }
    const spot = (x, y, r, a = 0.28) => at(x, y, () => shadow(c, r, a));
    function chain(a, b, taut) {
      const p = toScreen(a.x, a.y), q = toScreen(b.x, b.y), s2 = size.s, n = 9, sag = (1 - taut) * s2 * 0.5;
      p.y += s2 * 0.18;
      for (let i = 1; i < n; i++) {
        const u = i / n, x = p.x + (q.x - p.x) * u, y = p.y + (q.y - p.y) * u + Math.sin(u * Math.PI) * sag, ang = Math.atan2(q.y - p.y, q.x - p.x);
        c.save();
        c.translate(x, y);
        c.rotate(ang);
        c.scale(s2, s2);
        ell(c, 0, 0, 0.145, i % 2 ? 0.085 : 0.04);
        paint(c, i % 2 ? "#e8ebff" : "#a4a9d0", INK, 0.05);
        c.restore();
      }
    }
    function world(run, o) {
      const id = WORLDS[worldOf(run.level, WORLDS.length)], t2 = o.time, h = run.hero, cols = TRAILS[v.look.trail] || TRAILS.dust;
      if (!ground || key !== id) paintGround(id);
      v.shake(o.shake);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(ground, 0, 0);
      c.restore();
      const min = 4.4;
      run.balls.forEach((b, i) => {
        if (v.dt && (b.v || 0) > min) trail.push({
          x: b.x,
          y: b.y,
          r: run.ballR() * (i ? 0.8 : 1),
          age: 0,
          k: clamp((b.v - min) / 7, 0.2, 1),
          c: cols[trail.length % cols.length]
        });
      });
      for (const k of trail) {
        k.age += v.dt;
        const u = 1 - k.age / 0.3;
        if (u > 0) {
          const q = toScreen(k.x, k.y);
          c.globalAlpha = 0.5 * u * k.k;
          c.fillStyle = k.c;
          c.beginPath();
          c.arc(q.x, q.y, k.r * size.s * (0.35 + u * 0.6), 0, T);
          c.fill();
        }
      }
      c.globalAlpha = 1;
      trail = trail.filter((k) => k.age < 0.3).slice(-60);
      for (const m of run.marks) at(m.x, m.y, () => {
        const u = m.t / 0.85, r = m.kind === "sweeper" ? 1.3 : 0.55, p = 0.75 + Math.sin(t2 * 16) * 0.1;
        ell(c, 0, 0.1, r * p, r * p * 0.72);
        c.fillStyle = "rgba(255,60,80,0.35)";
        c.fill();
        paint(c, null, "#ff5a6a", 0.08);
        c.save();
        c.scale(r * 1.6, r * 1.6);
        rr(c, -0.05, -0.28, 0.1, 0.26, 0.04);
        c.fillStyle = "#fff";
        c.fill();
        ell(c, 0, 0.1, 0.06);
        c.fill();
        c.restore();
        c.globalAlpha = clamp(u, 0, 1);
        c.globalAlpha = 1;
      });
      for (const f of run.foes) if (f.mode === "aim" && !f.dead) {
        const len = f.boss ? 9 : 6.4, a = toScreen(f.x, f.y), b = toScreen(f.x + Math.cos(f.a) * len, f.y + Math.sin(f.a) * len), blink = 0.35 + 0.3 * Math.sin(t2 * 22);
        c.lineCap = "round";
        c.strokeStyle = `rgba(255,70,90,${blink * 0.7})`;
        c.lineWidth = size.s * (f.boss ? 2.1 : 0.75);
        c.beginPath();
        c.moveTo(a.x, a.y);
        c.lineTo(b.x, b.y);
        c.stroke();
        c.strokeStyle = "#fff";
        c.lineWidth = size.s * 0.09;
        c.setLineDash([
          size.s * 0.35,
          size.s * 0.3
        ]);
        c.lineDashOffset = -t2 * size.s * 6;
        c.stroke();
        c.setLineDash([]);
      }
      const all = [];
      for (const k of run.cans) all.push([
        k.x,
        k.y,
        () => {
          spot(k.x, k.y, 0.3);
          at(k.x, k.y - 0.02, () => drawCan(c, t2 + k.id));
        }
      ]);
      for (const i of run.items) all.push([
        i.x,
        i.y,
        () => {
          if (i.t > 9 && Math.sin(t2 * 20) > 0) return;
          const b = Math.abs(Math.sin(i.t * 4)) * 0.16 + Math.max(0, 0.35 - i.t) * 2;
          spot(i.x, i.y, 0.24);
          at(i.x, i.y, () => {
            c.translate(0, -b);
            if (i.what === "heart") drawHeart(c);
            else if (i.what === "star") {
              star(c, 0, 0, 0.32);
              paint(c, "#ffd23f");
            } else {
              ell(c, 0, 0, 0.42);
              c.fillStyle = "rgba(255,255,255,0.55)";
              c.fill();
              drawFind(c, bag(run));
            }
          });
        }
      ]);
      for (const f of run.foes) all.push([
        f.x,
        f.y,
        () => foe(f, run, t2)
      ]);
      all.push([
        h.x,
        h.y,
        () => {
          spot(h.x, h.y, 0.4);
          if (run.safe > 0 && run.phase !== "over" && Math.sin(t2 * 28) > 0.2) c.globalAlpha = 0.45;
          const b = run.balls[0], a = b ? v.ang(Math.atan2(b.y - h.y, b.x - h.x)) : null, sp = Math.hypot(h.vx, h.vy), near = run.foes.some((f) => !f.dead && Math.hypot(f.x - h.x, f.y - h.y) < 1.5);
          at(h.x, h.y, () => {
            hop = Math.max(0, hop - v.dt * 3);
            c.translate(0, run.phase === "clear" ? -Math.abs(Math.sin(t2 * 8)) * 0.25 : 0.05);
            if (run.phase === "over") {
              c.rotate(Math.min(1.4, run.phaseT * 4));
            }
            drawHero(c, {
              look: v.look,
              f: v.ang(h.face),
              t: t2,
              run: clamp(sp / 5, 0, 1),
              pull: a,
              mood: run.phase === "over" ? "dizzy" : run.phase === "clear" ? "happy" : hop > 0 ? "dizzy" : near ? "scared" : b && b.v > 7 ? "happy" : ""
            });
          }, 1.12);
          c.globalAlpha = 1;
        }
      ]);
      const depth = (e) => size.turned ? -e[0] : e[1];
      all.sort((a, b) => depth(a) - depth(b));
      for (const e of all) e[2]();
      run.balls.forEach((b, i) => {
        const d = Math.hypot(b.x - h.x, b.y - h.y), r = run.ballR() * (i ? 0.8 : 1);
        spot(b.x, b.y + 0.12, r * 0.85, 0.22);
        chain(h, b, clamp(d / (run.len() * (i ? 0.72 : 1)), 0, 1));
        at(b.x, b.y, () => {
          if (run.cards.fire) for (let k = 0; k < 5; k++) {
            const a = t2 * 9 + k * 1.26;
            ell(c, Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9 - 0.08, r * 0.34, r * 0.42);
            c.fillStyle = k % 2 ? "#ffd23f" : "#ff7a2a";
            c.fill();
          }
          drawBall(c, v.look.ball, r, (b.x + b.y) * 2, t2, clamp(((b.v || 0) - 7) / 5, 0, 1));
        });
      });
      for (const s2 of run.shots) at(s2.x, s2.y, () => {
        const w = 1 + Math.sin(t2 * 12 + s2.id) * 0.08;
        ell(c, 0, 0, s2.r * 1.2 * w, s2.r * 1.2 / w);
        paint(c, "rgba(160,240,255,0.85)", INK, 0.05);
        ell(c, -0.08, -0.09, 0.07, 0.045, -0.6);
        c.fillStyle = "#fff";
        c.fill();
      });
    }
    const bag = (run) => [
      "can",
      "banana",
      "anchor",
      "shoe",
      "gear"
    ][worldOf(run.level, WORLDS.length)];
    function foe(f, run, t2) {
      const h = run.hero, look = v.ang(f.mode === "aim" || f.mode === "dash" ? f.a : Math.atan2(h.y - f.y, h.x - f.x));
      if (f.dead) {
        const u = clamp(f.gone / (f.boss ? 1.6 : 0.75), 0, 1);
        at(f.x, f.y, () => {
          if (f.boss) {
            c.translate(Math.sin(t2 * 60) * 0.08 * (1 - u), 0);
            c.globalAlpha = u > 0.8 ? (1 - u) * 5 : 1;
          } else {
            c.translate(0, -Math.sin(Math.min(1, u * 1.2) * Math.PI) * 0.9);
            c.rotate(f.spin * f.gone);
            c.scale(1 - u * 0.35, 1 - u * 0.35);
            c.globalAlpha = u > 0.7 ? (1 - u) * 3.3 : 1;
          }
          DRAW[f.kind](c, {
            t: t2,
            f: look,
            mood: "dizzy",
            mode: "",
            hurt: 1
          });
          c.globalAlpha = 1;
        }, f.boss ? 1 : 1.1);
        return;
      }
      spot(f.x, f.y, f.r * 0.9);
      const k = f.lit > 0 ? 1 + f.lit * 1.4 : 1, b = f.born < 0.25 ? 0.4 + f.born * 2.4 : 1;
      at(f.x, f.y, () => {
        c.scale(b * k, b * (2 - k));
        DRAW[f.kind](c, {
          t: t2 + f.id,
          f: look,
          mode: f.mode,
          wind: f.kind === "sprayer" ? clamp((f.modeT - 1.9) / 0.7, 0, 1) : 0,
          hurt: 1 - f.hp / f.max
        });
        if (f.burn > 0) for (let i = 0; i < 3; i++) {
          ell(c, (i - 1) * 0.2, -0.25 - Math.abs(Math.sin(t2 * 9 + i)) * 0.16, 0.09, 0.15);
          c.fillStyle = i % 2 ? "#ffd23f" : "#ff7a2a";
          c.fill();
        }
      }, f.boss ? 1 : 1.1);
      if (f.lit > 0.06) {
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
      if (!ground || key !== "alley") paintGround("alley");
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(ground, 0, 0);
      c.restore();
      const wide = size.w > size.h, u = Math.min(size.w / (wide ? 11 : 6.2), size.h / (wide ? 6.2 : 10.5)), x = size.w * (wide ? 0.27 : 0.5), y = size.h * (wide ? 0.66 : 0.5), a = time * 3.1, bx = x + Math.cos(a) * u * 1.85, by = y + Math.sin(a) * u * 1.1;
      const put = (px, py, k, fn) => {
        c.save();
        c.translate(px, py);
        c.scale(u * k, u * k);
        fn();
        c.restore();
      };
      [
        [
          "vac",
          0.6
        ],
        [
          "drone",
          2.7
        ],
        [
          "zap",
          4.8
        ]
      ].forEach(([k, q], i) => {
        const w = (a - q + T * 9) % T, hit = w < 2.6, fly = hit ? w / 2.6 : 0, r = 2.05 + fly * 3.2, px = x + Math.cos(q + fly * 0.3) * u * r, py = y + Math.sin(q + fly * 0.3) * u * r * 0.62 - Math.sin(fly * Math.PI) * u * 0.8;
        if (fly > 0.92) return;
        put(px, py, 0.95, () => {
          shadow(c, 0.36);
          if (hit) c.rotate(fly * 8);
          else {
            const g = clamp((w - 2.6) / 0.6, 0, 1);
            c.scale(g, g);
          }
          DRAW[k](c, {
            t: time + i,
            f: Math.PI + q,
            mood: hit ? "dizzy" : "angry",
            mode: ""
          });
        });
      });
      const ball = () => {
        const n = 9;
        for (let i = 1; i < n; i++) {
          const k = i / n;
          put(x + (bx - x) * k, y + u * 0.25 + (by - y - u * 0.25) * k, 1.1, () => {
            c.rotate(Math.atan2(by - y, bx - x));
            ell(c, 0, 0, 0.14, i % 2 ? 0.085 : 0.04);
            paint(c, i % 2 ? "#e8ebff" : "#a4a9d0", INK, 0.05);
          });
        }
        put(bx, by, 1.35, () => {
          shadow(c, 0.4);
          drawBall(c, v.look.ball, 0.5, a, time, 0.4);
        });
      };
      if (Math.sin(a) < 0) ball();
      put(x, y, 1.75, () => {
        shadow(c, 0.4);
        drawHero(c, {
          look: v.look,
          f: a,
          t: time,
          run: 0.7,
          pull: a,
          mood: "happy"
        });
      });
      if (Math.sin(a) >= 0) ball();
      v.end(0);
    }
    return v.api({
      render,
      title,
      bump() {
        hop = 1;
      },
      clear() {
        trail = [];
      },
      icon: (kind) => v.icon((g) => kind === "can" ? drawCan(g) : DRAW[kind](g, {
        t: 0.4,
        f: Math.PI / 2,
        mode: "",
        mood: ""
      }), FOES[kind]?.boss ? 2.7 : 1.35),
      portrait(cv, look, time = 0, mood = "") {
        v.onCanvas(cv, (g) => {
          const big = cv.classList.contains("mirror");
          ell(g, 0, 0.5, 0.75, 0.18);
          g.fillStyle = "rgba(0,0,0,0.22)";
          g.fill();
          if (big) {
            const a = time * 2.2, x = Math.cos(a) * 0.95, y = 0.2 + Math.sin(a) * 0.3, tr = TRAILS[look.trail] || TRAILS.dust;
            for (let i = 5; i > 0; i--) {
              const q = a - i * 0.2;
              ell(g, Math.cos(q) * 0.95, 0.2 + Math.sin(q) * 0.3, 0.22 - i * 0.025);
              g.globalAlpha = 0.7 - i * 0.11;
              g.fillStyle = tr[i % tr.length];
              g.fill();
            }
            g.globalAlpha = 1;
            const b = () => {
              for (let i = 1; i < 6; i++) {
                ell(g, x * i / 6, 0.15 + (y - 0.15) * i / 6, 0.075, 0.05);
                paint(g, "#e8ebff", INK, 0.035);
              }
              g.save();
              g.translate(x, y);
              drawBall(g, look.ball, 0.3, a, time);
              g.restore();
            }, h = () => drawHero(g, {
              look,
              f: Math.PI / 2 - 0.3,
              t: time,
              pull: a,
              mood: mood === "sad" ? "dizzy" : "happy"
            });
            if (Math.sin(a) < 0) {
              b();
              h();
            } else {
              h();
              b();
            }
          } else {
            g.save();
            g.translate(-0.16, 0);
            drawHero(g, {
              look,
              f: Math.PI / 2 - 0.4,
              t: time,
              pull: 0.5,
              mood: mood === "sad" ? "dizzy" : mood || "happy"
            });
            g.restore();
            g.save();
            g.translate(0.52, 0.32);
            drawBall(g, look.ball, 0.3, 0, 1);
            g.restore();
          }
        }, cv.classList.contains("mirror") ? 2.3 : 1.75, 0.6);
      },
      albumIcon: (cv, id, known) => v.album(cv, (g) => drawFind(g, id), known)
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/render/particles.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/audio/band.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/audio/music.js
  var TUNES = [
    [
      [
        0,
        69,
        2
      ],
      [
        3,
        72,
        1
      ],
      [
        6,
        74,
        2
      ],
      [
        10,
        75,
        1
      ],
      [
        11,
        76,
        3
      ],
      [
        18,
        74,
        1
      ],
      [
        20,
        72,
        2
      ],
      [
        24,
        69,
        3
      ],
      [
        32,
        69,
        2
      ],
      [
        35,
        72,
        1
      ],
      [
        38,
        74,
        2
      ],
      [
        42,
        79,
        2
      ],
      [
        46,
        76,
        2
      ],
      [
        50,
        75,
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
        56,
        69,
        4
      ]
    ],
    [
      [
        2,
        76,
        1
      ],
      [
        4,
        76,
        1
      ],
      [
        6,
        74,
        1
      ],
      [
        8,
        76,
        3
      ],
      [
        14,
        72,
        2
      ],
      [
        18,
        74,
        1
      ],
      [
        20,
        74,
        1
      ],
      [
        22,
        72,
        1
      ],
      [
        24,
        69,
        4
      ],
      [
        34,
        81,
        1
      ],
      [
        36,
        79,
        1
      ],
      [
        38,
        76,
        1
      ],
      [
        40,
        79,
        3
      ],
      [
        46,
        74,
        2
      ],
      [
        50,
        75,
        1
      ],
      [
        51,
        76,
        2
      ],
      [
        54,
        74,
        1
      ],
      [
        56,
        72,
        2
      ],
      [
        60,
        69,
        3
      ]
    ]
  ].map(byStep);
  var BASS = byStep([
    [
      0,
      33,
      2
    ],
    [
      3,
      33,
      1
    ],
    [
      6,
      45,
      1
    ],
    [
      8,
      33,
      1
    ],
    [
      10,
      36,
      2
    ],
    [
      14,
      38,
      1
    ],
    [
      16,
      38,
      2
    ],
    [
      19,
      38,
      1
    ],
    [
      22,
      50,
      1
    ],
    [
      24,
      41,
      2
    ],
    [
      28,
      40,
      2
    ],
    [
      32,
      33,
      2
    ],
    [
      35,
      33,
      1
    ],
    [
      38,
      45,
      1
    ],
    [
      40,
      43,
      2
    ],
    [
      44,
      40,
      1
    ],
    [
      46,
      38,
      1
    ],
    [
      48,
      38,
      2
    ],
    [
      51,
      39,
      1
    ],
    [
      52,
      40,
      2
    ],
    [
      56,
      33,
      2
    ],
    [
      60,
      40,
      1
    ],
    [
      62,
      43,
      1
    ]
  ]);
  var CH = [
    [
      57,
      60,
      64
    ],
    [
      62,
      65,
      69
    ],
    [
      57,
      60,
      64
    ],
    [
      62,
      65,
      71
    ]
  ];
  var WORLDS2 = [
    {
      key: 0,
      tune: 0,
      bpm: 108,
      wave: "square"
    },
    {
      key: 3,
      tune: 1,
      bpm: 114,
      wave: "triangle"
    },
    {
      key: -2,
      tune: 0,
      bpm: 104,
      wave: "triangle"
    },
    {
      key: 5,
      tune: 1,
      bpm: 118,
      wave: "square"
    },
    {
      key: -4,
      tune: 0,
      bpm: 122,
      wave: "sawtooth"
    }
  ];
  function createMusic(a) {
    const pipe = (o, t2, f, v) => {
      tone(a, o, t2, {
        type: "triangle",
        from: f,
        to: f * 0.97,
        dur: 0.16,
        vol: 0.07 * v
      });
      tone(a, o, t2, {
        type: "square",
        from: f * 2.76,
        dur: 0.05,
        vol: 0.02 * v
      });
    };
    return createBand(a, {
      bpm: (s2) => s2.scene === "play" ? WORLDS2[s2.world % 5].bpm + (s2.boss ? 16 : 0) : 92,
      filter: (s2) => s2.scene === "play" ? 5400 : s2.scene === "over" ? 800 : 2600,
      play(st, t2, len, s2) {
        const o = a.nodes.musicFilter, bar2 = st >> 4, i = st & 15, w = WORLDS2[s2.world % 5], play2 = s2.scene === "play", k = play2 ? w.key : 0, ch = CH[bar2].map((m) => m + k), n = TUNES[play2 ? w.tune : 0].get(st), b = BASS.get(st);
        if (s2.scene === "over") {
          if (i === 0 && bar2 % 2 === 0) pad2(a, o, t2, ch.map((m) => m - 12), len * 30, 0.9);
          return;
        }
        if (b) bass(a, o, t2, b[0] + k, len * b[1] * 0.9, play2 ? 0.85 : 0.5, play2 ? 0.55 : 0.2);
        if (i === 4 || i === 12) snare(a, o, t2, play2 ? 0.42 : 0.12);
        if (!play2) {
          if (i === 0) pad2(a, o, t2, ch, len * 15, 0.4);
          if (n) pluck(a, o, t2, n[0], 0.8, "triangle", 0.35);
          return;
        }
        if (i === 0 || i === 10 || i === 7 && bar2 % 2) kick(a, o, t2, 0.8);
        hat2(a, o, t2, i % 4 === 2 ? 0.3 : i % 2 ? 0.08 : 0.16, i === 14);
        if (i === 6 || i === 14) pipe(o, t2, 520 * 2 ** (k / 12) * (bar2 % 2 ? 1.19 : 1), 1);
        if (i === 2 || i === 9) for (const m of ch) pluck(a, o, t2, m + 12, 0.3, "square", 0.05);
        if (n) lead(a, o, a.nodes.delaySend, t2, n[0] + k, len * n[1] * 0.8, w.wave === "triangle" ? 0.9 : 0.38, w.wave);
        if (s2.boss) {
          if (i % 8 === 0) tone(a, o, t2, {
            type: "sawtooth",
            from: i ? 330 : 440,
            to: i ? 440 : 330,
            dur: len * 7,
            vol: 0.05
          });
          if (i % 4 === 0) kick(a, o, t2, 0.6);
          if (i % 2) hat2(a, o, t2, 0.2);
        }
      }
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/audio/sfx-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/audio/sfx-action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/audio/sfx.js
  function createSfx(a) {
    const { go, T: T2, N: N2, base } = actionKit(a);
    return {
      ...base,
      clang: (v) => go("clang", 0.035, (o, t2) => {
        const k = Math.min(1, v / 12);
        T2(o, t2, {
          type: "triangle",
          from: 700 - k * 260,
          to: 300 - k * 120,
          dur: 0.16 + k * 0.12,
          vol: 0.16 + k * 0.2
        });
        T2(o, t2, {
          type: "square",
          from: 1310 + k * 200,
          dur: 0.05,
          vol: 0.05
        });
        N2(o, t2, {
          from: 2400,
          to: 700,
          dur: 0.07,
          vol: 0.2 + k * 0.2
        });
        if (k > 0.6) kick(a, o, t2, 0.7);
      }),
      whoosh: (k) => go("whoosh", 0.2, (o, t2) => N2(o, t2, {
        type: "bandpass",
        from: 350 + k * 200,
        to: 900 + k * 700,
        dur: 0.22,
        vol: 0.06 + k * 0.1,
        q: 1.2
      })),
      zap: () => go("zap", 0.05, (o, t2) => {
        T2(o, t2, {
          type: "sawtooth",
          from: 1400,
          to: 160,
          dur: 0.22,
          vol: 0.13
        });
        N2(o, t2, {
          type: "highpass",
          from: 4e3,
          dur: 0.14,
          vol: 0.16
        });
      }),
      spray: () => go("spray", 0.05, (o, t2) => N2(o, t2, {
        type: "highpass",
        from: 5200,
        to: 3e3,
        dur: 0.16,
        vol: 0.12
      })),
      can: () => go("can", 0.03, (o, t2) => {
        T2(o, t2, {
          type: "triangle",
          from: 900,
          to: 420,
          dur: 0.12,
          vol: 0.2
        });
        N2(o, t2, {
          from: 3200,
          to: 1200,
          dur: 0.18,
          vol: 0.3,
          q: 2
        });
        T2(o, t2 + 0.09, {
          type: "triangle",
          from: 640,
          to: 380,
          dur: 0.1,
          vol: 0.14
        });
      }),
      crash: () => go("crash", 0.1, (o, t2) => {
        kick(a, o, t2, 1);
        N2(o, t2, {
          type: "lowpass",
          from: 1800,
          to: 120,
          dur: 0.4,
          vol: 0.55
        });
        T2(o, t2, {
          type: "square",
          from: 220,
          to: 90,
          dur: 0.2,
          vol: 0.12
        });
      })
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/input/input.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/ui/icons-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/ui/icons.js
  var K = "#1d1233";
  var s = `stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  var HEART = svg(`<path fill="#ff4f6a" ${s} d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/><path fill="#ffc0cc" d="M5 8a2.500 2.500 0 0 1 3-2.500c-1.500.6-1.800 1.600-1.600 3z"/>`);
  var ICONS = {
    ...kitIcons(K),
    heart: HEART,
    rival: svg(`<path fill="#ffb52a" ${s} d="M3 9h18v9H3z"/><path fill="#2f3a6e" ${s} d="M5 3h14v7H5z"/><circle cx="9" cy="6.500" r="1.700" fill="#fff"/><circle cx="15" cy="6.500" r="1.700" fill="#fff"/><circle cx="9.400" cy="6.800" r=".8" fill="${K}"/><circle cx="14.600" cy="6.800" r=".8" fill="${K}"/><circle cx="6.500" cy="19" r="2.500" fill="#4ae0ff" ${s}/><circle cx="17.500" cy="19" r="2.500" fill="#4ae0ff" ${s}/>`),
    wave: svg('<path fill="currentColor" d="M3 21V9l5-3v4l5-3v4l5-3v13z"/>'),
    chain: svg(`<g fill="none" ${s}><rect x="1.500" y="13" width="10" height="7" rx="3.500" transform="rotate(-40 6 16)" stroke="${K}" stroke-width="4.600"/><rect x="1.500" y="13" width="10" height="7" rx="3.500" transform="rotate(-40 6 16)" stroke="#c4c9e4" stroke-width="2"/><rect x="12" y="4" width="10" height="7" rx="3.500" transform="rotate(-40 17 7)" stroke="${K}" stroke-width="4.600"/><rect x="12" y="4" width="10" height="7" rx="3.500" transform="rotate(-40 17 7)" stroke="#c4c9e4" stroke-width="2"/></g>`),
    ball: svg(`<circle cx="12" cy="12" r="9.500" fill="#6c7090" ${s}/><ellipse cx="8.500" cy="7.500" rx="2.600" ry="1.500" fill="#fff" transform="rotate(-35 8.500 7.500)"/><path fill="none" stroke="#ffd23f" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" d="M12 9v7M8.500 12.500h7"/>`),
    heavy: svg(`<path fill="#ff7a3a" ${s} d="M6 9h12l3 12H3z"/><circle cx="12" cy="5.500" r="3" fill="none" ${s}/><path fill="#fff" d="M9 13h6l1 5H8z"/>`),
    speed: svg(`<path fill="#ff5a5a" ${s} d="M5 5h6l1 6 8 3c2 .8 2 4 1 5H4z"/><path fill="#fff" ${s} d="M3 17.500h19v3H3z"/><path fill="none" stroke="#4ab4ff" stroke-width="2" stroke-linecap="round" d="M14 4h6M15 7.500h4"/>`),
    twin: svg(`<circle cx="7.500" cy="15" r="6" fill="#6c7090" ${s}/><circle cx="17" cy="8" r="5" fill="#ff7ae0" ${s}/><circle cx="5.500" cy="12.800" r="1.300" fill="#fff"/><circle cx="15.500" cy="6.200" r="1.200" fill="#fff"/>`),
    shock: svg(`<circle cx="12" cy="12" r="10" fill="#4ae0ff" ${s}/><circle cx="12" cy="12" r="6" fill="#d8fbff" ${s}/><path fill="#ffd23f" ${s} d="M13 5l-5 8h3.500L10 19l6-8.500h-3.500z"/>`),
    swing: svg(`<circle cx="12" cy="12" r="3" fill="#a7a6bd" ${s}/><path fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round" d="M12 3a9 9 0 1 1-8.500 6"/><path fill="none" stroke="#5fd06a" stroke-width="2.400" stroke-linecap="round" d="M12 3a9 9 0 1 1-8.500 6"/><path fill="#5fd06a" ${s} d="M1 10l4.500-5L8 11z"/>`),
    fire: svg(`<path fill="#ff7a2a" ${s} d="M12 1.500c1 5 7 6.500 7 13a7 7 0 0 1-14 0c0-3 1.500-4.500 2.500-6 .5 1.500 1 2 2 2.500C9 8 9.500 4.500 12 1.500z"/><path fill="#ffd23f" d="M12 11c.5 2 3 3 3 5.500a3 3 0 0 1-6 0c0-2 2-3 3-5.500z"/>`)
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/ui/meta-screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/ui/screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/ui/notices.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/ui/hud-base.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/ui/gauge.js
  var gauge = {};

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/ui/hud.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/core/run-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/core/sim.js
  var hyp = Math.hypot;
  var TAU = Math.PI * 2;
  var cl = (v, m) => Math.max(-m, Math.min(m, v));
  function swing(b, hx, hy, len, damp, dt) {
    const k = Math.exp(-damp * dt);
    b.vx *= k;
    b.vy *= k;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    let dx = b.x - hx, dy = b.y - hy;
    const d = hyp(dx, dy);
    if (d > len) {
      dx /= d;
      dy /= d;
      const px = b.x, py = b.y;
      b.x = hx + dx * len;
      b.y = hy + dy * len;
      b.vx += (b.x - px) / dt * 0.55;
      b.vy += (b.y - py) / dt * 0.55;
      const out = b.vx * dx + b.vy * dy;
      if (out > 0) {
        b.vx -= dx * out;
        b.vy -= dy * out;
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
    let id = 1, queue = [], gapT = 0, shots = 0;
    Object.assign(run, {
      hero: {
        x: 0,
        y: 1.5,
        vx: 0,
        vy: 0,
        face: Math.PI / 2
      },
      balls: [],
      foes: [],
      marks: [],
      cans: [],
      shots: [],
      items: [],
      input: {
        x: 0,
        y: 0
      },
      target: null,
      boss: null
    });
    const h = run.hero;
    run.len = () => BALL.len + 0.38 * lv("chain");
    run.ballR = () => BALL.r + 0.11 * lv("ball");
    run.damp = () => BALL.damp * (1 - 0.26 * lv("swing"));
    run.speed = () => HERO.v * (1 + 0.09 * lv("speed"));
    const mkBall = (s2) => ({
      x: h.x + s2 * 1.2,
      y: h.y + 1,
      vx: 0,
      vy: 0,
      s: s2
    });
    const balls = () => {
      while (run.balls.length < 1 + lv("twin")) run.balls.push(mkBall(run.balls.length ? -1 : 1));
    };
    balls();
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
    function start(n) {
      balls();
      run.shots = [];
      run.foes = run.foes.filter((f) => f.dead);
      run.marks = [];
      run.boss = null;
      queue = [];
      gapT = 0.2;
      let budget = WAVES.budget(n);
      const isBoss = n % WAVES.boss === 0;
      if (isBoss) budget *= 0.55;
      const fresh = KINDS.find((k) => FOES[k].from === n), pool = KINDS.filter((k) => FOES[k].from <= n);
      if (fresh) {
        queue.push(fresh);
        budget -= FOES[fresh].cost;
      }
      while (budget > 0) {
        const k = pool[Math.floor(rng.next() ** 0.85 * pool.length)];
        queue.push(k);
        budget -= FOES[k].cost;
      }
      if (!fresh) queue.sort(() => rng.next() - 0.5);
      if (run.tutorial && n === 1) queue = [
        "vac",
        "vac",
        "vac",
        "vac",
        "vac",
        "vac"
      ];
      if (isBoss) queue.unshift("sweeper");
      run.total = queue.length;
      run.left = queue.length;
      run.cans = run.cans.filter((c) => !c.open);
      while (run.cans.length < 3) {
        const p = spot(1.6, 0.9);
        run.cans.push({
          id: id++,
          x: p.x,
          y: p.y,
          hp: 1,
          what: null
        });
      }
      emit("wave", {
        n,
        boss: isBoss
      });
    }
    function spot(d, edge = 0.5) {
      let p = null;
      for (let i = 0; i < 24; i++) {
        p = {
          x: rng.range(-FIELD.x + edge, FIELD.x - edge),
          y: rng.range(-FIELD.y + edge, FIELD.y - edge)
        };
        if (hyp(p.x - h.x, p.y - h.y) > d && run.cans.every((c) => hyp(p.x - c.x, p.y - c.y) > 1.3)) break;
      }
      return p;
    }
    function spawn(kind, x, y, boss) {
      const D2 = FOES[kind], n = run.level, hp = D2.boss ? Math.round(BOSS.hp(n / WAVES.boss)) : D2.hp + WAVES.hp(n);
      const f = {
        id: id++,
        kind,
        x,
        y,
        vx: 0,
        vy: 0,
        r: D2.r,
        hp,
        max: hp,
        t: rng.range(0, 1),
        lit: 0,
        cool: 0,
        mode: "go",
        modeT: 0,
        a: 0,
        burn: 0,
        dead: false,
        flyT: 0,
        boss: !!D2.boss,
        born: 0,
        v: D2.v * WAVES.speed(n)
      };
      run.foes.push(f);
      if (f.boss) run.boss = f;
      emit(f.boss ? "bossin" : "spawn", {
        kind,
        x,
        y
      });
      return f;
    }
    function tick(dt, phase) {
      if (phase === "over") {
        move(dt * 0.3, true);
        fly(dt);
        return;
      }
      move(dt);
      fly(dt);
      pickups(dt);
      if (phase !== "fight") {
        for (const f of run.foes) if (!f.dead) f.born += dt;
        return;
      }
      gapT -= dt;
      const alive = run.foes.reduce((s2, f) => s2 + (f.dead ? 0 : 1), 0) + run.marks.length;
      if (queue.length && gapT <= 0 && alive < WAVES.crowd(run.level)) {
        const g = queue[0] === "sweeper" ? 1 : Math.min(queue.length, WAVES.group(run.level)), p = spot(3.1);
        for (let i = 0; i < g; i++) run.marks.push({
          kind: queue.shift(),
          x: cl(p.x + (i ? rng.range(-1.1, 1.1) : 0), FIELD.x - 0.4),
          y: cl(p.y + (i ? rng.range(-1.1, 1.1) : 0), FIELD.y - 0.4),
          t: 0
        });
        gapT = WAVES.gap(run.level) * g * (alive < 2 ? 0.45 : 1);
      }
      for (const m of run.marks) if ((m.t += dt) > (m.kind === "sweeper" ? 1.3 : 0.85)) {
        m.done = true;
        spawn(m.kind, m.x, m.y);
      }
      run.marks = run.marks.filter((m) => !m.done);
      for (const f of run.foes) if (!f.dead) think(f, dt);
      crowd();
      if (run.phase !== "fight") return;
      hitting(dt);
      bubbles(dt);
      touching();
      if (run.phase === "fight" && !queue.length && !run.marks.length && run.foes.every((f) => f.dead)) kit.waveDone();
    }
    function move(dt, limp) {
      let ix = run.input.x, iy = run.input.y;
      if (run.target) {
        const dx = run.target.x - h.x, dy = run.target.y - h.y, d = hyp(dx, dy), k2 = Math.min(1, d / 0.55);
        ix = d > 0.06 ? dx / d * k2 : 0;
        iy = d > 0.06 ? dy / d * k2 : 0;
      }
      if (limp) ix = iy = 0;
      const v = run.speed(), ax = ix * v - h.vx, ay = iy * v - h.vy, a = hyp(ax, ay), lim = HERO.acc * dt, k = a > lim ? lim / a : 1;
      h.vx += ax * k;
      h.vy += ay * k;
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      const px = h.x, py = h.y;
      h.x = cl(h.x, FIELD.x);
      h.y = cl(h.y, FIELD.y);
      if (px !== h.x) h.vx = 0;
      if (py !== h.y) h.vy = 0;
      if (hyp(h.vx, h.vy) > 0.5) h.face = Math.atan2(h.vy, h.vx);
      run.balls.forEach((b, i) => {
        for (const f of run.foes) if (f.kind === "mag" && !f.dead) {
          const dx = f.x - b.x, dy = f.y - b.y, d = hyp(dx, dy);
          if (d < MAG.range && d > 0.2) {
            b.vx += dx / d * MAG.pull * dt;
            b.vy += dy / d * MAG.pull * dt;
          }
        }
        swing(b, h.x, h.y, run.len() * (i ? 0.72 : 1), run.damp(), dt);
        b.v = hyp(b.vx, b.vy);
      });
    }
    function think(f, dt) {
      f.t += dt;
      f.born += dt;
      f.lit = Math.max(0, f.lit - dt);
      f.cool = Math.max(0, f.cool - dt);
      f.modeT += dt;
      const dx = h.x - f.x, dy = h.y - f.y, d = hyp(dx, dy) || 1, ux = dx / d, uy = dy / d;
      let wx = ux * f.v, wy = uy * f.v, grip = 6;
      if (f.burn > 0 && (f.burnT = (f.burnT || 0) + dt) > 0.7) {
        f.burnT = 0;
        f.burn--;
        hurtFoe(f, 1, 0, 0, "fire");
        if (f.dead) return;
      }
      if (f.kind === "drone") {
        grip = 1.5;
        const w = Math.sin(f.t * 3 + f.id) * 1.4;
        wx += -uy * w;
        wy += ux * w;
      } else if (f.kind === "zap") {
        if (f.mode === "go") {
          if (d < ZAP.range && f.modeT > ZAP.rest) {
            f.mode = "aim";
            f.modeT = 0;
            f.a = Math.atan2(dy, dx);
            emit("tele", {
              x: f.x,
              y: f.y,
              id: f.id
            });
          }
        } else if (f.mode === "aim") {
          wx = wy = 0;
          grip = 14;
          if (f.modeT < ZAP.aim * 0.6) f.a = Math.atan2(dy, dx);
          if (f.modeT > ZAP.aim) {
            f.mode = "dash";
            f.modeT = 0;
            f.vx = Math.cos(f.a) * ZAP.dash;
            f.vy = Math.sin(f.a) * ZAP.dash;
            emit("dash", {
              x: f.x,
              y: f.y
            });
          }
        } else {
          grip = 0;
          if (f.modeT > ZAP.time) {
            f.mode = "go";
            f.modeT = 0;
          }
        }
      } else if (f.kind === "sprayer") {
        const k2 = d < 3.4 ? -0.8 : d > 4.6 ? 1 : 0;
        wx *= k2;
        wy *= k2;
        wx += -uy * f.v * 0.6;
        wy += ux * f.v * 0.6;
        if (f.modeT > SPRAY.every && d < 7) {
          f.modeT = 0;
          run.shots.push({
            id: id++,
            x: f.x + ux * 0.4,
            y: f.y + uy * 0.4,
            vx: ux * SPRAY.v,
            vy: uy * SPRAY.v,
            r: SPRAY.r,
            t: 0
          });
          emit("shot", {
            x: f.x,
            y: f.y
          });
        }
      } else if (f.boss) {
        if (f.mode === "go") {
          if (f.modeT > BOSS.hunt) {
            f.mode = "aim";
            f.modeT = 0;
            emit("tele", {
              x: f.x,
              y: f.y,
              boss: true
            });
          }
        } else if (f.mode === "aim") {
          wx = wy = 0;
          grip = 10;
          if (f.modeT < BOSS.aim * 0.65) f.a = Math.atan2(dy, dx);
          if (f.modeT > BOSS.aim) {
            f.mode = "dash";
            f.modeT = 0;
            const v = BOSS.dash * Math.min(1.5, WAVES.speed(run.level));
            f.vx = Math.cos(f.a) * v;
            f.vy = Math.sin(f.a) * v;
            emit("dash", {
              x: f.x,
              y: f.y,
              boss: true
            });
          }
        } else if (f.mode === "dash") {
          grip = 0;
          if (f.modeT > BOSS.time || Math.abs(f.x) > FIELD.x - 0.5 || Math.abs(f.y) > FIELD.y - 0.5) {
            f.mode = "stun";
            f.modeT = 0;
            f.vx *= -0.2;
            f.vy *= -0.2;
            emit("crash", {
              x: f.x,
              y: f.y
            });
          }
        } else {
          wx = wy = 0;
          grip = 5;
          if (f.modeT > BOSS.stun) {
            f.mode = "go";
            f.modeT = 0;
          }
        }
        if (f.mode !== "dash") f.look = Math.atan2(dy, dx);
      }
      const k = Math.min(1, grip * dt);
      f.vx += (wx - f.vx) * k;
      f.vy += (wy - f.vy) * k;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.x = cl(f.x, FIELD.x + 0.2);
      f.y = cl(f.y, FIELD.y + 0.2);
    }
    function crowd() {
      const F = run.foes;
      for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) {
        const a = F[i], b = F[j];
        if (a.dead || b.dead) continue;
        const dx = b.x - a.x, dy = b.y - a.y, m = a.r + b.r, d2 = dx * dx + dy * dy;
        if (d2 >= m * m || !d2) continue;
        const d = Math.sqrt(d2), q = (m - d) / d * 0.5, ka = a.boss ? 0.1 : 1, kb = b.boss ? 0.1 : 1;
        a.x -= dx * q * ka;
        a.y -= dy * q * ka;
        b.x += dx * q * kb;
        b.y += dy * q * kb;
      }
    }
    const damage = (v) => v < BALL.min ? 0 : 1 + (v > BALL.mid ? 1 : 0) + (v > BALL.hard ? 1 : 0) + lv("heavy");
    function hitting() {
      const R2 = run.ballR();
      for (const b of run.balls) {
        const dmg = damage(b.v);
        for (const f of run.foes) {
          if (f.dead || f.cool > 0 || f.born < 0.05 || hyp(f.x - b.x, f.y - b.y) > R2 + f.r) continue;
          const dx = f.x - b.x, dy = f.y - b.y, d = hyp(dx, dy) || 1;
          if (!dmg) {
            f.x += dx / d * 0.05;
            f.y += dy / d * 0.05;
            continue;
          }
          f.cool = 0.26;
          if (lv("fire") && f.hp > dmg) f.burn = Math.max(f.burn, lv("fire"));
          emit("hit", {
            x: f.x,
            y: f.y,
            v: b.v,
            kind: f.kind
          });
          hurtFoe(f, dmg * (f.boss && f.mode === "stun" ? 2 : 1), dx / d * 0.5 + b.vx / b.v, dy / d * 0.5 + b.vy / b.v, "ball");
          const heavy = f.boss || f.kind === "bin";
          b.vx *= heavy && !f.dead ? -0.55 : 0.93;
          b.vy *= heavy && !f.dead ? -0.55 : 0.93;
          if (lv("shock") && f.dead && ++shots % 4 === 0) blast(f.x, f.y);
        }
        if (dmg) {
          for (const c of run.cans) if (!c.open && hyp(c.x - b.x, c.y - b.y) < R2 + 0.42) openCan(c);
        }
        if (dmg) {
          for (const s2 of run.shots) if (!s2.done && hyp(s2.x - b.x, s2.y - b.y) < R2 + s2.r) {
            s2.done = true;
            add(20);
            emit("pop", {
              x: s2.x,
              y: s2.y
            });
          }
        }
      }
    }
    function blast(x, y) {
      const r = 1.1 + 0.55 * lv("shock");
      emit("blast", {
        x,
        y,
        r
      });
      for (const f of run.foes) if (!f.dead && hyp(f.x - x, f.y - y) < r + f.r) {
        const d = hyp(f.x - x, f.y - y) || 1;
        hurtFoe(f, 1, (f.x - x) / d, (f.y - y) / d, "blast");
      }
    }
    function hurtFoe(f, dmg, dx, dy, by) {
      f.hp -= dmg;
      f.lit = 0.14;
      const d = hyp(dx, dy) || 1;
      if (f.hp > 0) {
        if (!f.boss) {
          f.vx += dx / d * 5;
          f.vy += dy / d * 5;
          if (f.mode === "aim") {
            f.mode = "go";
            f.modeT = 0;
          }
        } else emit("bosshit", {
          x: f.x,
          y: f.y,
          hp: f.hp / f.max
        });
        return;
      }
      f.dead = true;
      f.flyT = f.boss ? 0 : FLY.t;
      f.gone = 0;
      f.vx = dx / d * FLY.v;
      f.vy = dy / d * FLY.v;
      f.spin = extra.range(-14, 14);
      f.by = by;
      run.stats.kos++;
      run.left--;
      const combo = kit.bump(), strike = by === "fly";
      if (strike) run.stats.strikes++;
      const pts = add(FOES[f.kind].pts * kit.times() * (strike ? 1.5 : 1));
      emit("ko", {
        kind: f.kind,
        x: f.x,
        y: f.y,
        pts,
        combo,
        strike,
        boss: f.boss
      });
      if (f.boss) {
        run.stats.bosses++;
        run.boss = null;
        for (const o of run.foes) if (!o.dead) hurtFoe(o, 99, o.x - f.x, o.y - f.y, "blast");
        drop(f.x, f.y, "heart");
        run.items.push({
          id: id++,
          what: "find",
          x: f.x + 0.8,
          y: f.y,
          t: 0
        });
      }
    }
    function fly(dt) {
      for (const f of run.foes) {
        if (!f.dead) continue;
        f.gone += dt;
        f.flyT -= dt;
        if (f.flyT <= 0) continue;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        const k = Math.exp(-1.6 * dt);
        f.vx *= k;
        f.vy *= k;
        if (run.phase === "fight") {
          for (const o of run.foes) if (!o.dead && o.cool <= 0 && o.born > 0.05 && hyp(o.x - f.x, o.y - f.y) < o.r + f.r) {
            o.cool = 0.2;
            hurtFoe(o, 1, f.vx, f.vy, "fly");
            f.vx *= 0.7;
            f.vy *= 0.7;
          }
        }
      }
      run.foes = run.foes.filter((f) => !f.dead || f.gone < (f.boss ? 1.6 : 0.75));
    }
    function bubbles(dt) {
      for (const s2 of run.shots) {
        s2.t += dt;
        s2.x += s2.vx * dt;
        s2.y += s2.vy * dt;
        if (s2.t > SPRAY.life || Math.abs(s2.x) > FIELD.x + 1 || Math.abs(s2.y) > FIELD.y + 1) s2.done = true;
        if (!s2.done && run.safe <= 0 && hyp(s2.x - h.x, s2.y - h.y) < s2.r + HERO.r * 0.8) {
          s2.done = true;
          if (kit.hurt({
            x: h.x,
            y: h.y,
            kind: "sprayer"
          })) shove();
        }
      }
      run.shots = run.shots.filter((s2) => !s2.done);
    }
    function touching() {
      if (run.safe > 0) return;
      for (const f of run.foes) if (!f.dead && f.born > 0.25 && hyp(f.x - h.x, f.y - h.y) < f.r + HERO.r * 0.78) {
        if (kit.hurt({
          x: h.x,
          y: h.y,
          kind: f.kind
        })) shove();
        return;
      }
    }
    function shove(r = 2.6) {
      for (const f of run.foes) if (!f.dead && !f.boss) {
        const dx = f.x - h.x, dy = f.y - h.y, d = hyp(dx, dy) || 1;
        if (d < r) {
          f.vx = dx / d * 9;
          f.vy = dy / d * 9;
          f.x += dx / d * 0.4;
          f.y += dy / d * 0.4;
          if (f.mode === "aim") f.mode = "go";
          f.modeT = 0;
        }
      }
    }
    function openCan(c) {
      c.open = true;
      run.stats.cans++;
      add(30);
      const q = extra.next(), what = run.hearts < 3 && q < 0.22 ? "heart" : q < 0.55 ? "find" : "star";
      emit("can", {
        x: c.x,
        y: c.y
      });
      drop(c.x, c.y, what);
    }
    function drop(x, y, what) {
      run.items.push({
        id: id++,
        what,
        x: cl(x, FIELD.x - 0.3),
        y: cl(y, FIELD.y - 0.3),
        t: 0
      });
    }
    function pickups(dt) {
      for (const i of run.items) {
        i.t += dt;
        const dx = h.x - i.x, dy = h.y - i.y, d = hyp(dx, dy);
        if (i.t > 0.35 && d < 1.7) {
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
        if (i.t > 11) i.done = true;
      }
      run.items = run.items.filter((i) => !i.done);
      run.cans = run.cans.filter((c) => !c.open);
    }
    function revive() {
      run.shots = [];
      shove(5);
      for (const f of run.foes) if (f.boss) {
        f.mode = "stun";
        f.modeT = 0;
      }
    }
    run.queued = () => queue.length + run.marks.length;
    kit.begin();
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/core/bot.js
  var KIND = {
    good: {
      think: 0.1,
      look: 0.6,
      err: 0.05
    },
    casual: {
      think: 0.24,
      look: 0.42,
      err: 0.45
    },
    novice: {
      think: 0.32,
      err: 0.5
    },
    wild: {
      think: 0.35
    },
    idle: {
      think: 9
    }
  };
  var BOTS = Object.keys(KIND);
  var WANT = [
    "heart",
    "chain",
    "twin",
    "ball",
    "heavy",
    "shock",
    "swing",
    "speed",
    "fire"
  ];
  var hyp2 = Math.hypot;
  function judge(run, a, look) {
    const h = {
      x: run.hero.x,
      y: run.hero.y
    }, v = a === null ? 0 : run.speed(), vx = a === null ? 0 : Math.cos(a) * v, vy = a === null ? 0 : Math.sin(a) * v, B2 = run.balls.map((b) => ({
      ...b
    })), dt = 0.04;
    const F = run.foes.filter((f) => !f.dead).map((f) => ({
      x: f.x,
      y: f.y,
      vx: f.vx,
      vy: f.vy,
      r: f.r,
      v: f.v,
      on: true,
      dash: f.mode === "dash",
      aim: f.mode === "aim",
      a: f.a,
      boss: f.boss,
      stun: f.mode === "stun"
    }));
    let val = 0;
    for (let t2 = 0; t2 < look; t2 += dt) {
      h.x = Math.max(-FIELD.x, Math.min(FIELD.x, h.x + vx * dt));
      h.y = Math.max(-FIELD.y, Math.min(FIELD.y, h.y + vy * dt));
      B2.forEach((b, i) => {
        swing(b, h.x, h.y, run.len() * (i ? 0.72 : 1), run.damp(), dt);
        b.v = hyp2(b.vx, b.vy);
      });
      for (const f of F) {
        if (!f.on) continue;
        if (f.dash) {
          f.x += f.vx * dt;
          f.y += f.vy * dt;
        } else if (!f.aim && !f.stun) {
          const dx = h.x - f.x, dy = h.y - f.y, d2 = hyp2(dx, dy) || 1;
          f.x += dx / d2 * f.v * dt;
          f.y += dy / d2 * f.v * dt;
        }
        const d = hyp2(f.x - h.x, f.y - h.y) - f.r - HERO.r;
        if (d < 0.06) val -= run.safe > t2 ? 0 : 60 * (1.2 - t2 / look);
        else if (d < 1) val -= (1 - d) * 1.6;
        if (f.aim) {
          const px = h.x - f.x, py = h.y - f.y, al = px * Math.cos(f.a) + py * Math.sin(f.a), off = Math.abs(-px * Math.sin(f.a) + py * Math.cos(f.a));
          if (al > 0 && al < 6.5 && off < f.r + 0.55) val -= 2.4;
        }
        for (const b of B2) if (b.v > BALL.min && hyp2(f.x - b.x, f.y - b.y) < run.ballR() + f.r) {
          val += f.boss ? f.stun ? 12 : 6 : 16 - t2 * 8;
          f.on = f.boss;
        }
      }
      for (const s2 of run.shots) if (hyp2(s2.x + s2.vx * t2 - h.x, s2.y + s2.vy * t2 - h.y) < s2.r + 0.45) val -= 30;
    }
    for (const b of B2) val += Math.min(9, b.v) * 0.55;
    let near = 9;
    for (const f of F) if (f.on) near = Math.min(near, hyp2(f.x - h.x, f.y - h.y));
    val -= Math.abs(near - run.len()) * 0.9 + Math.max(0, Math.abs(h.x) - FIELD.x + 0.9) * 2 + Math.max(0, Math.abs(h.y) - FIELD.y + 0.9) * 2;
    for (const i of run.items) val += Math.max(0, 2.5 - hyp2(i.x - h.x, i.y - h.y)) * 1.2;
    return val;
  }
  function createBot(kind = "good", seed = 1) {
    const K2 = KIND[kind] || KIND.good, rng = createRng(hashSeed(seed, kind));
    let wait = 0, side = 1, turn = 0;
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
        const h = run.hero;
        if (kind === "wild") {
          const a = rng.range(0, 6.2832);
          run.steer(Math.cos(a), Math.sin(a));
          return;
        }
        if (kind === "novice") {
          const F = run.foes.filter((f2) => !f2.dead);
          if (!F.length) {
            run.steer(-h.x * 0.3, -h.y * 0.3);
            return;
          }
          const f = F.reduce((m, x) => hyp2(x.x - h.x, x.y - h.y) < hyp2(m.x - h.x, m.y - h.y) ? x : m), d = hyp2(f.x - h.x, f.y - h.y), a = Math.atan2(f.y - h.y, f.x - h.x);
          if ((turn += K2.think) > 3) {
            turn = 0;
            side = -side;
          }
          const b = a + side * (d > 3 ? 0.5 : d > 2 ? 1.5 : 2.4) + rng.gauss() * K2.err;
          run.steer(Math.cos(b) - h.x * 0.1, Math.sin(b) - h.y * 0.07);
          return;
        }
        let best = -1e9, dir = null;
        for (let i = -1; i < 12; i++) {
          const a = i < 0 ? null : i / 12 * 6.2832, val = judge(run, a, K2.look) + rng.gauss() * K2.err * 8;
          if (val > best) {
            best = val;
            dir = a;
          }
        }
        if (dir === null) run.steer(0, 0);
        else {
          dir += rng.gauss() * K2.err * 0.5;
          run.steer(Math.cos(dir), Math.sin(dir));
        }
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/meta/rivals.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/meta/ads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/flow.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/game.js
  var STICK = 62;
  function createGame(env) {
    const { store, sfx, renderer, particles: P, hud } = env;
    return createFlow(env, (fx) => {
      let grab = null, keys = {
        left: 0,
        right: 0,
        up: 0,
        down: 0
      }, told = {}, walked = 0, spun = 0;
      const mode = () => store.data.settings.controls;
      const common = createCommon(env, fx, {
        first: "vac",
        me: (run) => run.hero,
        colors: [
          "#4be0d0",
          "#fff",
          "#8a84b4",
          "#ffd23f"
        ]
      });
      const steer = (run, dx, dy) => {
        if (renderer.size.turned) run.steer(-dy, dx);
        else run.steer(dx, dy);
      };
      const byKeys = (run) => steer(run, keys.right - keys.left, keys.down - keys.up);
      const stop = (run) => {
        grab = null;
        run?.steer(0, 0);
      };
      function handle(events, run) {
        for (const e of events) {
          if (e.type === "spawn") P.smoke(e.x, e.y, "rgba(255,255,255,0.8)", 4, 0.4, 2);
          if (common(e, run)) {
            if (e.type === "ko" && e.strike) {
              P.text(e.x, e.y + 0.1, t("pop.strike"), "#7af0ff", 0.6, 1);
              fx.shake(0.18);
            }
            continue;
          }
          switch (e.type) {
            case "hit":
              sfx.clang(e.v);
              P.spark(e.x, e.y, "#fff", 5 + e.v / 2 | 0, 3 + e.v * 0.5);
              P.ring(e.x, e.y, "#ffe9a0", 0.4 + e.v * 0.05, 0.2);
              if (e.v > 9) {
                fx.shake(0.3);
                fx.slow(0.05, 0.1);
              }
              break;
            case "bosshit":
              fx.shake(0.35);
              P.crumbs(e.x, e.y - 0.4, [
                "#ffb52a",
                "#fff"
              ], 10, 8);
              break;
            case "blast":
              P.ring(e.x, e.y, "#7af0ff", e.r, 0.4);
              P.spark(e.x, e.y, "#7af0ff", 16, 8);
              sfx.boom(0.4);
              fx.shake(0.35);
              break;
            case "tele":
              sfx.warn();
              break;
            case "dash":
              sfx.zap();
              P.spark(e.x, e.y, "#ffe14a", 10, 6);
              break;
            case "crash":
              sfx.crash();
              fx.shake(0.6);
              P.smoke(e.x, e.y, "#e8dcff", 8, 0.6, 4);
              if (store.data.best.level < 8) hud.hint(t("hint.stun"), 2.4);
              break;
            case "shot":
              sfx.spray();
              break;
            case "pop":
              P.spark(e.x, e.y, "#a8f4ff", 9, 5);
              sfx.pop();
              break;
            case "can":
              sfx.can();
              P.crumbs(e.x, e.y, [
                "#d5d9ee",
                "#8d92b8",
                "#ffd23f"
              ], 14, 8);
              P.text(e.x, e.y - 0.5, `+${formatNumber(30)}`, "#fff", 0.45);
              break;
            default:
          }
        }
      }
      return {
        start(run) {
          stop(run);
          keys = {
            left: 0,
            right: 0,
            up: 0,
            down: 0
          };
          told = {};
          walked = spun = 0;
          renderer.clear();
          P.setTurned(renderer.size.turned);
        },
        handle,
        update(run, dt) {
          P.setTurned(renderer.size.turned);
          const b = run.balls[0], h = run.hero;
          walked += Math.hypot(h.vx, h.vy) * dt;
          spun += (b.v || 0) * dt;
          if ((b.v || 0) > 7) sfx.whoosh(Math.min(1, b.v / 14));
          if (run.tutorial && run.level === 1 && run.phase !== "over" && walked < 9) {
            const q = renderer.toScreen(h.x, h.y);
            hud.hand("circle", q.x, q.y + 70, t("tut." + mode()));
          } else hud.hand(null);
          if (run.tutorial && run.level === 1 && walked >= 9 && !told.hit) {
            told.hit = 1;
            hud.hint(t("hint.hit"), 4);
          }
          if (run.tutorial && run.level === 1 && run.stats.kos >= 3 && !told.stop) {
            told.stop = 1;
            hud.hint(t("hint.stop"), 4);
          }
          if (store.data.best.level < 4 && run.level === 2 && !told.can && run.phase === "fight") {
            told.can = 1;
            hud.hint(t("hint.can"), 3.5);
          }
        },
        draw(run, o) {
          renderer.render(run, o);
        },
        pointer(type, p, run) {
          if (type === "hover") return;
          if (type === "cancel" || type === "up") {
            stop(run);
            return;
          }
          if (type === "down") {
            grab = {
              x: p.x,
              y: p.y
            };
            if (mode() === "follow") {
              const q = renderer.toWorld(p.x, p.y);
              run.goto(q.x, q.y);
            }
            return;
          }
          if (!grab) return;
          if (mode() === "follow") {
            const q = renderer.toWorld(p.x, p.y);
            run.goto(q.x, q.y);
            return;
          }
          const dx = p.x - grab.x, dy = p.y - grab.y, d = Math.hypot(dx, dy);
          if (d > STICK) {
            grab.x = p.x - dx / d * STICK;
            grab.y = p.y - dy / d * STICK;
          }
          const k = d < 7 ? 0 : 1 / Math.max(d, STICK * 0.55);
          steer(run, dx * k, dy * k);
        },
        key(name, down, run) {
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
          "tip.stop",
          "tip.bowl",
          "tip.can"
        ][run.seed % 3]
      };
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/WRECKOON/src/main.js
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
