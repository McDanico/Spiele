// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/meta/common.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/meta/content.js
  var GAME = {
    id: "yakpacker",
    name: "YAKPACKER",
    logo: [
      "YAK",
      "PACKER"
    ]
  };
  var CONTROL_MODES = [
    "drag",
    "tap"
  ];
  var SETTINGS = {};
  var SETTING_TOGGLES = [];
  var WORLDS = [
    "valley",
    "pass",
    "monastery",
    "glacier",
    "summit"
  ];
  var LEVELS_PER_WORLD = 4;
  var ITEMS = [
    ...items("fur", {
      classic: "common",
      ginger: "common",
      cream: "common",
      slate: "rare",
      plum: "rare",
      moss: "rare",
      snow: "epic",
      aurora: "epic",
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
    ...items("cloth", {
      red: "common",
      blue: "common",
      check: "rare",
      night: "rare",
      fire: "epic",
      star: "epic",
      gold: "legendary"
    }),
    ...nationItems("cloth"),
    ...items("trail", {
      snow: "common",
      dust: "common",
      bloom: "rare",
      ice: "rare",
      star: "epic",
      rainbow: "legendary"
    })
  ];
  var DEFAULTS = {
    fur: "fur_classic",
    hat: "hat_none",
    cloth: "cloth_red",
    trail: "trail_snow"
  };
  var TRAILS = {
    snow: [
      "#ffffff",
      "#d8ecff"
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
    "hat_beanie",
    "cloth_blue",
    "fur_ginger",
    "trail_dust",
    "cloth_de",
    "hat_cap",
    "fur_cream",
    "hat_straw",
    "cloth_check",
    "cloth_at",
    "trail_bloom",
    "fur_slate",
    "hat_party",
    "cloth_ch",
    "cloth_night",
    "fur_plum",
    "hat_phones",
    "trail_ice",
    "cloth_fr",
    "fur_moss",
    "cloth_fire",
    "hat_wizard",
    "fur_snow",
    "trail_star",
    "cloth_star",
    "hat_helmet",
    "fur_aurora",
    "trail_rainbow",
    "cloth_gold",
    "fur_gold",
    "hat_crown"
  ];
  var ALBUM = [
    {
      title: "world.0",
      items: [
        "edelweiss",
        "teacup",
        "butterlamp",
        "goldbell"
      ]
    },
    {
      title: "world.1",
      items: [
        "rope",
        "pickaxe",
        "mapscroll",
        "saffron"
      ]
    },
    {
      title: "world.2",
      items: [
        "prayerwheel",
        "gong",
        "singingbowl",
        "lotus"
      ]
    },
    {
      title: "world.3",
      items: [
        "icicle",
        "mitten",
        "fossil",
        "amber"
      ]
    },
    {
      title: "world.4",
      items: [
        "flagpole",
        "goggles",
        "cloudjar",
        "sunstone"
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
      per: 0.4,
      coins: 100,
      xp: 90,
      max: true
    },
    {
      id: "combo",
      base: 5,
      per: 0.4,
      coins: 90,
      xp: 80,
      max: true
    },
    {
      id: "groups",
      base: 14,
      per: 1.6,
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
      id: "chains",
      base: 3,
      per: 0.4,
      coins: 90,
      xp: 80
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
  var ACHIEVEMENTS = [
    ...commonAch([
      8,
      20
    ]),
    {
      id: "groups250",
      test: (s2) => stat(s2, "groups") >= 250,
      xp: 200
    },
    {
      id: "chains50",
      test: (s2) => stat(s2, "chains") >= 50,
      xp: 250
    }
  ];
  var RIVALS = [
    {
      id: "one",
      score: 3500,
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
      score: 4e4,
      levels: 13,
      coins: 800
    }
  ];
  var RIVAL_GROW = 1.5;
  var DAILY = {
    bot: "casual",
    share: 0.8,
    min: 2e3,
    max: 25e3,
    maxTime: 600,
    maxLevel: 14
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/meta/cosmetics.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/meta/save.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/i18n/kit-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/i18n/more-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/i18n/de.js
  var de_default = {
    ...more_de_default,
    "title.first": "Pack den Yak voll, aber halt ihn im Gleichgewicht!",
    "title.keys": "Pfeile schieben, Leertaste l\xE4sst los",
    "title.best": "Rekord {n} \xB7 Reise {s}",
    "hud.wave": "Reise {n}",
    "ban.wave": "REISE {n}",
    "over.level": "Reisen",
    "medal.note": "Schaff die vier Reisen einer Gegend: Gold ohne Absturz, Silber mit einem.",
    "set.c.drag": "Schieben, loslassen",
    "set.c.tap": "Antippen",
    "set.c.note.drag": "Das Paket folgt deinem Finger. Loslassen l\xE4sst es fallen.",
    "set.c.note.tap": "Tipp auf eine Spalte, das Paket f\xE4llt sofort.",
    "card.hooves": "Feste Hufe",
    "card.hooves.t": "Yakob h\xE4lt schiefere Last aus.",
    "card.belt": "Straffer Gurt",
    "card.belt.t": "Schiefe Last rutscht erst sp\xE4ter.",
    "card.time": "Ruhe bewahren",
    "card.time.t": "Mehr Zeit f\xFCr jedes Paket.",
    "card.eagle": "Gieriger Adler",
    "card.eagle.t": "Nimmt manchmal ein Paket daneben mit.",
    "card.feather": "Leichte Ware",
    "card.feather.t": "Alle Pakete wiegen weniger.",
    "card.blanket": "Tauschdecke",
    "card.blanket.t": "Einmal pro Reise: Paket gegen das n\xE4chste tauschen.",
    "card.tip": "Trinkgeld",
    "card.tip.t": "Mehr Punkte f\xFCr jede Lieferung.",
    "offer.title.spilled": "LADUNG WEG!",
    "offer.text": "Weiter mit 2 Herzen und fast leerem R\xFCcken.",
    "offer.yes": "Weiterpacken",
    "over.spilled": "LADUNG WEG!",
    "over.kos": "Pakete",
    "daily.title": "Fracht des Tages",
    "rival.name": "Lama Dolores",
    "rival.short": "Dolores",
    "rival.one": "Packhilfe",
    "rival.two": "Karawanenchefin",
    "rival.three": "Gipfelk\xF6nigin",
    "rival.starts": "Dolores schn\xFCrt ihr B\xFCndel",
    "rival.out": "{r} hat bei {n} alles verloren!",
    "rival.next": "Als N\xE4chstes: {x} mit {n}",
    "ban.rival": "DOLORES \xDCBERHOLT!",
    "world.0": "Bl\xFCtental",
    "world.1": "Felsenpass",
    "world.2": "Kloster",
    "world.3": "Gletscher",
    "world.4": "Gipfel",
    "album.edelweiss": "Edelwei\xDF",
    "album.teacup": "Teetasse",
    "album.butterlamp": "Butterlampe",
    "album.goldbell": "Goldglocke",
    "album.rope": "Kletterseil",
    "album.pickaxe": "Eispickel",
    "album.mapscroll": "Alte Karte",
    "album.saffron": "Safranbl\xFCte",
    "album.prayerwheel": "Gebetsm\xFChle",
    "album.gong": "Gong",
    "album.singingbowl": "Klangschale",
    "album.lotus": "Lotusbl\xFCte",
    "album.icicle": "Eiszapfen",
    "album.mitten": "F\xE4ustling",
    "album.fossil": "Ammonit",
    "album.amber": "Bernstein",
    "album.flagpole": "Gipfelfahne",
    "album.goggles": "Schneebrille",
    "album.cloudjar": "Wolke im Glas",
    "album.sunstone": "Sonnenstein",
    "slot.fur": "Fell",
    "slot.cloth": "Satteldecke",
    "slot.trail": "Schritte",
    "item.fur_classic": "Braun",
    "item.fur_ginger": "Rotfuchs",
    "item.fur_cream": "Sahne",
    "item.fur_slate": "Schiefer",
    "item.fur_plum": "Pflaume",
    "item.fur_moss": "Moos",
    "item.fur_snow": "Schnee",
    "item.fur_aurora": "Polarlicht",
    "item.fur_gold": "Gold",
    "item.cloth_red": "Rote Decke",
    "item.cloth_blue": "Blaue Decke",
    "item.cloth_check": "Gestreift",
    "item.cloth_night": "Mitternacht",
    "item.cloth_fire": "Feuer",
    "item.cloth_star": "Sternendecke",
    "item.cloth_gold": "Golddecke",
    "item.trail_snow": "Schneestaub",
    "item.trail_dust": "Wegstaub",
    "item.trail_bloom": "Bl\xFCten",
    "item.trail_ice": "Eis",
    "item.trail_star": "Sterne",
    "item.trail_rainbow": "Regenbogen",
    "task.kos": "Liefere {n} Pakete aus",
    "task.level": "Erreiche Reise {n}",
    "task.groups": "Bilde {n} Dreiergruppen",
    "task.chains": "Schaff {n} Kettenreaktionen",
    "task.bosses": "Vertreib den Yeti {n}-mal",
    "ach.kos100": "100 Pakete geliefert",
    "ach.kos1000": "1.000 Pakete geliefert",
    "ach.kos5000": "5.000 Pakete geliefert",
    "ach.combo1": "8er-Serie",
    "ach.combo2": "20er-Serie",
    "ach.boss1": "Den Yeti vertrieben",
    "ach.boss25": "25 Yetis vertrieben",
    "ach.groups250": "250 Dreiergruppen",
    "ach.chains50": "50 Kettenreaktionen",
    "ach.wave5": "Reise 5 erreicht",
    "ach.wave10": "Reise 10 erreicht",
    "ach.wave20": "Reise 20 erreicht",
    "ach.wave30": "Reise 30 erreicht",
    "ban.boss": "DER YETI!",
    "ban.bossdown": "YETI VERTRIEBEN!",
    "pop.block": "GEHALTEN!",
    "pop.heart": "+1 Herz",
    "pop.chain": "{n}er-Kette!",
    "pop.calm": "Perfekt im Gleichgewicht!",
    "tut.drag": "Schieben, loslassen",
    "tut.tap": "Spalte antippen",
    "hint.three": "Drei gleiche Pakete aneinander: Der Adler holt sie ab!",
    "hint.middle": "Schweres in die Mitte! Oben siehst du, wohin Yakob kippt.",
    "hint.todo": "Oben steht, wie viele Pakete noch weg m\xFCssen",
    "hint.right": "Rechts zu schwer! Leg links etwas drauf!",
    "hint.left": "Links zu schwer! Leg rechts etwas drauf!",
    "hint.high": "Zu hoch gestapelt! Bleib unter dem Seil.",
    "hint.wind": "Der Yeti pustet! Halt die Last in der Mitte.",
    "new.salt": "Salz",
    "new.salt.t": "Schwer! Au\xDFen kippt es den Yak viel st\xE4rker als in der Mitte.",
    "new.long": "Langes Paket",
    "new.long.t": "Doppelt so gro\xDF, z\xE4hlt wie ein Paket. Passt gut in L\xFCcken.",
    "new.bell": "Glocke",
    "new.bell.t": "Das schwerste Paket von allen. Am besten in die Mitte.",
    "new.balloon": "Ballon",
    "new.balloon.t": "Hebt seine Seite an. Fliegt mit weg, wenn daneben etwas abgeholt wird.",
    "new.goat": "Ziege",
    "new.goat.t": "H\xFCpft nach jedem Paket eine Spalte weiter, wenn es dort niedriger ist.",
    "new.yeti": "Yeti",
    "new.yeti.t": "Wirft Schnee und pustet. Jede Dreiergruppe vertreibt ihn ein St\xFCck.",
    "tip.middle": "Tipp: Je weiter au\xDFen ein Paket liegt, desto st\xE4rker zieht es.",
    "tip.chain": "Tipp: Rutscht nach einer Abholung etwas Passendes zusammen, z\xE4hlt es doppelt.",
    "tip.heavy": "Tipp: Wolle ist leicht. Pack sie ruhig an den Rand."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/i18n/kit-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/i18n/more-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/i18n/en.js
  var en_default = {
    ...more_en_default,
    "title.first": "Load up the yak, but keep it in balance!",
    "title.keys": "Arrows to slide, space to let go",
    "title.best": "Best {n} \xB7 Trip {s}",
    "hud.wave": "Trip {n}",
    "ban.wave": "TRIP {n}",
    "over.level": "Trips",
    "medal.note": "Finish the four trips of a place: gold without a spill, silver with one.",
    "set.c.drag": "Slide and let go",
    "set.c.tap": "Tap",
    "set.c.note.drag": "The parcel follows your finger. Let go to drop it.",
    "set.c.note.tap": "Tap a column and the parcel falls right away.",
    "card.hooves": "Firm hooves",
    "card.hooves.t": "Yakob can bear a more lopsided load.",
    "card.belt": "Tight strap",
    "card.belt.t": "A lopsided load slides later.",
    "card.time": "Keep calm",
    "card.time.t": "More time for every parcel.",
    "card.eagle": "Greedy eagle",
    "card.eagle.t": "Sometimes takes a parcel next to it as well.",
    "card.feather": "Light goods",
    "card.feather.t": "All parcels weigh less.",
    "card.blanket": "Swap blanket",
    "card.blanket.t": "Once per trip: swap the parcel for the next one.",
    "card.tip": "Good tips",
    "card.tip.t": "More points for every delivery.",
    "offer.title.spilled": "LOAD LOST!",
    "offer.text": "Go on with 2 hearts and an almost empty back.",
    "offer.yes": "Keep packing",
    "over.spilled": "LOAD LOST!",
    "over.kos": "Parcels",
    "daily.title": "Cargo of the day",
    "rival.name": "Dolores the llama",
    "rival.short": "Dolores",
    "rival.one": "Packing helper",
    "rival.two": "Caravan boss",
    "rival.three": "Queen of the summit",
    "rival.starts": "Dolores ties up her bundle",
    "rival.out": "{r} lost it all at {n}!",
    "rival.next": "Next: {x} with {n}",
    "ban.rival": "DOLORES OVERTAKEN!",
    "world.0": "Blossom valley",
    "world.1": "Rocky pass",
    "world.2": "Monastery",
    "world.3": "Glacier",
    "world.4": "Summit",
    "album.edelweiss": "Edelweiss",
    "album.teacup": "Tea cup",
    "album.butterlamp": "Butter lamp",
    "album.goldbell": "Golden bell",
    "album.rope": "Climbing rope",
    "album.pickaxe": "Ice axe",
    "album.mapscroll": "Old map",
    "album.saffron": "Saffron flower",
    "album.prayerwheel": "Prayer wheel",
    "album.gong": "Gong",
    "album.singingbowl": "Singing bowl",
    "album.lotus": "Lotus flower",
    "album.icicle": "Icicle",
    "album.mitten": "Mitten",
    "album.fossil": "Ammonite",
    "album.amber": "Amber",
    "album.flagpole": "Summit flag",
    "album.goggles": "Snow goggles",
    "album.cloudjar": "Cloud in a jar",
    "album.sunstone": "Sunstone",
    "slot.fur": "Fur",
    "slot.cloth": "Saddle blanket",
    "slot.trail": "Steps",
    "item.fur_classic": "Brown",
    "item.fur_ginger": "Ginger",
    "item.fur_cream": "Cream",
    "item.fur_slate": "Slate",
    "item.fur_plum": "Plum",
    "item.fur_moss": "Moss",
    "item.fur_snow": "Snow",
    "item.fur_aurora": "Northern lights",
    "item.fur_gold": "Gold",
    "item.cloth_red": "Red blanket",
    "item.cloth_blue": "Blue blanket",
    "item.cloth_check": "Striped",
    "item.cloth_night": "Midnight",
    "item.cloth_fire": "Fire",
    "item.cloth_star": "Star blanket",
    "item.cloth_gold": "Golden blanket",
    "item.trail_snow": "Powder snow",
    "item.trail_dust": "Dust",
    "item.trail_bloom": "Petals",
    "item.trail_ice": "Ice",
    "item.trail_star": "Stars",
    "item.trail_rainbow": "Rainbow",
    "task.kos": "Deliver {n} parcels",
    "task.level": "Reach trip {n}",
    "task.groups": "Make {n} groups of three",
    "task.chains": "Make {n} chain reactions",
    "task.bosses": "Chase the yeti away {n} times",
    "ach.kos100": "100 parcels delivered",
    "ach.kos1000": "1,000 parcels delivered",
    "ach.kos5000": "5,000 parcels delivered",
    "ach.combo1": "Streak of 8",
    "ach.combo2": "Streak of 20",
    "ach.boss1": "Chase the yeti away",
    "ach.boss25": "Chase 25 yetis away",
    "ach.groups250": "250 groups of three",
    "ach.chains50": "50 chain reactions",
    "ach.wave5": "Reached trip 5",
    "ach.wave10": "Reached trip 10",
    "ach.wave20": "Reached trip 20",
    "ach.wave30": "Reached trip 30",
    "ban.boss": "THE YETI!",
    "ban.bossdown": "YETI CHASED AWAY!",
    "pop.block": "HELD!",
    "pop.heart": "+1 heart",
    "pop.chain": "Chain of {n}!",
    "pop.calm": "Perfect balance!",
    "tut.drag": "Slide and let go",
    "tut.tap": "Tap a column",
    "hint.three": "Three of a kind side by side: the eagle picks them up!",
    "hint.middle": "Heavy things in the middle! The bar on top shows where Yakob tips.",
    "hint.todo": "On top you see how many parcels are left",
    "hint.right": "Too heavy on the right! Put something on the left!",
    "hint.left": "Too heavy on the left! Put something on the right!",
    "hint.high": "Stacked too high! Stay below the rope.",
    "hint.wind": "The yeti blows! Keep the load in the middle.",
    "new.salt": "Salt",
    "new.salt.t": "Heavy! At the edge it tips the yak much more than in the middle.",
    "new.long": "Long parcel",
    "new.long.t": "Twice the size, counts as one parcel. Good for gaps.",
    "new.bell": "Bell",
    "new.bell.t": "The heaviest parcel of all. Best in the middle.",
    "new.balloon": "Balloon",
    "new.balloon.t": "Lifts its side. Flies off when something next to it is picked up.",
    "new.goat": "Goat",
    "new.goat.t": "Hops to the next column after every parcel if it is lower there.",
    "new.yeti": "Yeti",
    "new.yeti.t": "Throws snow and blows. Every group of three pushes it back.",
    "tip.middle": "Tip: The further out a parcel lies, the harder it pulls.",
    "tip.chain": "Tip: If things slide together after a pick-up, they count double.",
    "tip.heavy": "Tip: Wool is light. It can go to the edge."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/core/data.js
  var GRID = {
    w: 7,
    h: 8
  };
  var GOODS = {
    wool: {
      m: 0.5,
      from: 1
    },
    tea: {
      m: 1,
      from: 1
    },
    cheese: {
      m: 1.6,
      from: 1
    },
    salt: {
      m: 2.3,
      from: 2
    },
    bell: {
      m: 3,
      from: 4
    }
  };
  var KINDS = Object.keys(GOODS);
  var GUESTS = {
    long: {
      from: 3,
      w: 1.6
    },
    balloon: {
      from: 5,
      w: 0.55
    },
    goat: {
      from: 7,
      w: 0.6
    }
  };
  var FALL = {
    v: 13,
    slip: 0.16
  };
  var TILT = {
    full: (n) => 8.5 / (1 + 0.02 * (n - 1)),
    warn: 0.62,
    time: 1.7,
    swing: 2.4
  };
  var YETI = {
    hp: (k) => 2 + k,
    every: 7.5,
    wind: 5
  };
  var WAVES = {
    boss: 4,
    orders: (n) => Math.round(Math.min(26, 8 + 1.1 * n)),
    think: (n) => 4.2 / (1 + 0.1 * (n - 1) + 0.017 * n * n),
    kinds: (n) => KINDS.filter((k) => GOODS[k].from <= n)
  };
  var PTS = {
    parcel: 20,
    group: 30,
    boss: 1200,
    item: 100,
    calm: 60
  };
  var cardAfter = (n) => n === 1 || n % 2 === 0;
  var CARDS = {
    hooves: {
      max: 4,
      by: 0.12
    },
    belt: {
      max: 3,
      by: 0.35
    },
    time: {
      max: 4,
      by: 0.12
    },
    eagle: {
      max: 3,
      by: 1
    },
    feather: {
      max: 3,
      by: 0.12
    },
    blanket: {
      max: 3,
      by: 1
    },
    tip: {
      max: 3,
      by: 0.25
    },
    heart: {
      max: 9
    }
  };
  var RUN = {
    hearts: 3,
    maxHearts: 5,
    safe: 1,
    reason: "spilled",
    combo: {
      step: 2,
      time: 9
    },
    wave: 150,
    intro: 1,
    clear: 1.6,
    pay: {
      ko: 0.7,
      xp: 1.4
    },
    stats: {
      groups: 0,
      chains: 0
    },
    cards: CARDS,
    cardAfter
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/meta/progression.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/render/palette.js
  var INK = "#2b1d3a";
  var WORLD = {
    valley: {
      sky: [
        "#5ec4f0",
        "#d8f6e8"
      ],
      hills: [
        "#9ad0dc",
        "#6fbf8c",
        "#4fa665"
      ],
      cap: "#ffffff",
      ground: [
        "#7ccf5a",
        "#4f9e44"
      ],
      air: "#ffc0dc"
    },
    pass: {
      sky: [
        "#ff9a5a",
        "#ffe6b0"
      ],
      hills: [
        "#e0a08a",
        "#c87860",
        "#a85a4c"
      ],
      cap: "#fff0dc",
      ground: [
        "#d89a5e",
        "#a8683e"
      ],
      air: "#ffe6c0"
    },
    monastery: {
      sky: [
        "#c86ab8",
        "#ffd0b8"
      ],
      hills: [
        "#c890c8",
        "#a06ab0",
        "#7a4c94"
      ],
      cap: "#ffe8f4",
      ground: [
        "#e0a86a",
        "#a86c4a"
      ],
      air: "#fff0a0"
    },
    glacier: {
      sky: [
        "#3f8ee0",
        "#d4f2ff"
      ],
      hills: [
        "#a8d4f0",
        "#7cb8e4",
        "#5698d0"
      ],
      cap: "#ffffff",
      ground: [
        "#e8f8ff",
        "#9cccea"
      ],
      air: "#ffffff"
    },
    summit: {
      sky: [
        "#1c1a56",
        "#7a5cc0"
      ],
      hills: [
        "#5c54a8",
        "#443e8c",
        "#322c6e"
      ],
      cap: "#d8d4ff",
      ground: [
        "#c8c4f4",
        "#7a74bc"
      ],
      air: "#e4e0ff"
    }
  };
  var GOOD = {
    wool: [
      "#cba6ff",
      "#9a62ec",
      "#6a3ab8"
    ],
    tea: [
      "#8fe08a",
      "#45b05a",
      "#2a7a40"
    ],
    cheese: [
      "#ffe27a",
      "#ffbe2e",
      "#d88a10"
    ],
    salt: [
      "#bff0ff",
      "#5cc4ee",
      "#2a86c0"
    ],
    bell: [
      "#ff9a8a",
      "#ec4e52",
      "#a82a3e"
    ]
  };
  var FUR = {
    classic: [
      "#6e4a3a",
      "#452a24"
    ],
    ginger: [
      "#e0803a",
      "#a04e1e"
    ],
    cream: [
      "#f4e4c4",
      "#c4a67c"
    ],
    slate: [
      "#7a86a4",
      "#4a546e"
    ],
    plum: [
      "#9a5a9e",
      "#643468"
    ],
    moss: [
      "#8aa04a",
      "#566a2a"
    ],
    snow: [
      "#ffffff",
      "#c0d4ea"
    ],
    aurora: [
      "#4ae0c0",
      "#7a4ad8"
    ],
    gold: [
      "#ffd84a",
      "#e0921e"
    ]
  };
  var CLOTH = {
    red: [
      "#e8384e",
      "#ffd23f",
      "#e8384e"
    ],
    blue: [
      "#3a7ae0",
      "#ffffff",
      "#3a7ae0"
    ],
    check: [
      "#ffffff",
      "#e8384e",
      "#ffffff",
      "#e8384e",
      "#ffffff"
    ],
    night: [
      "#2a2a6a",
      "#7a6aff",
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/render/draw-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/render/figures.js
  function drawParcel(c, kind, w = 1, h = 1, t2 = 0) {
    const [a, b, d] = GOOD[kind] || GOOD.wool, x = -w / 2 + 0.05, y = -h / 2 + 0.05, W2 = w - 0.1, H = h - 0.1, fill = grad(c, y, y + H, a, b);
    if (kind === "wool") {
      rr(c, x, y, W2, H, 0.44);
      paint(c, fill, INK, 0.065);
      c.save();
      rr(c, x + 0.03, y + 0.03, W2 - 0.06, H - 0.06, 0.4);
      c.clip();
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.ellipse(x + W2 * 0.2, y + H * 0.95, 0.28 + i * 0.2, 0.28 + i * 0.2, 0, -Math.PI * 0.75, 0.2);
        paint(c, null, d, 0.045);
      }
      for (let i = 0; i < 2; i++) {
        c.beginPath();
        c.ellipse(x + W2 * 0.95, y + H * 0.1, 0.24 + i * 0.18, 0.24 + i * 0.18, 0, Math.PI * 0.35, Math.PI * 1.1);
        paint(c, null, d, 0.045);
      }
      c.restore();
    } else if (kind === "tea") {
      rr(c, x, y, W2, H, 0.2);
      paint(c, fill, INK, 0.065);
      c.beginPath();
      if (w >= h) {
        c.moveTo(x + 0.14, y + 0.02);
        c.lineTo(x + 0.14, y + H - 0.02);
        c.moveTo(x + W2 - 0.14, y + 0.02);
        c.lineTo(x + W2 - 0.14, y + H - 0.02);
      } else {
        c.moveTo(x + 0.02, y + 0.14);
        c.lineTo(x + W2 - 0.02, y + 0.14);
        c.moveTo(x + 0.02, y + H - 0.14);
        c.lineTo(x + W2 - 0.02, y + H - 0.14);
      }
      paint(c, null, d, 0.06);
      c.save();
      c.rotate(-0.7);
      c.beginPath();
      c.moveTo(-0.26, 0);
      c.quadraticCurveTo(0, -0.24, 0.26, 0);
      c.quadraticCurveTo(0, 0.24, -0.26, 0);
      c.closePath();
      paint(c, "#f4ffe0", INK, 0.05);
      c.beginPath();
      c.moveTo(-0.2, 0);
      c.lineTo(0.14, 0);
      paint(c, null, d, 0.045);
      c.restore();
    } else if (kind === "cheese") {
      rr(c, x, y, W2, H, 0.13);
      paint(c, fill, INK, 0.065);
      rr(c, x + 0.03, y + H - 0.19, W2 - 0.06, 0.16, 0.06);
      c.fillStyle = d;
      c.fill();
      for (const [p, q, r] of [
        [
          0.25,
          0.3,
          0.11
        ],
        [
          0.68,
          0.24,
          0.075
        ],
        [
          0.6,
          0.58,
          0.1
        ],
        [
          0.24,
          0.66,
          0.055
        ],
        [
          0.85,
          0.52,
          0.05
        ]
      ]) {
        ell(c, x + W2 * p, y + H * q, r, r * 0.9);
        c.fillStyle = d;
        c.fill();
        ell(c, x + W2 * p + 0.015, y + H * q + 0.02, r * 0.75, r * 0.65);
        c.fillStyle = "#f0a01e";
        c.fill();
      }
    } else if (kind === "salt") {
      const k = 0.24, X = x + W2, Y = y + H;
      poly(c, [
        [
          x + k,
          y
        ],
        [
          X - k * 0.7,
          y
        ],
        [
          X,
          y + k
        ],
        [
          X,
          Y - k * 0.8
        ],
        [
          X - k,
          Y
        ],
        [
          x + k * 0.6,
          Y
        ],
        [
          x,
          Y - k
        ],
        [
          x,
          y + k * 0.9
        ]
      ]);
      paint(c, fill, INK, 0.065);
      poly(c, [
        [
          x + k,
          y + 0.05
        ],
        [
          x + W2 * 0.55,
          y + 0.05
        ],
        [
          x + W2 * 0.36,
          y + H * 0.5
        ],
        [
          x + 0.05,
          y + k
        ]
      ]);
      c.fillStyle = "rgba(255,255,255,0.65)";
      c.fill();
      c.beginPath();
      c.moveTo(x + W2 * 0.36, y + H * 0.5);
      c.lineTo(x + W2 * 0.62, Y - 0.05);
      c.moveTo(x + W2 * 0.36, y + H * 0.5);
      c.lineTo(X - 0.05, y + H * 0.36);
      paint(c, null, "#e6faff", 0.045);
      star(c, x + W2 * 0.76, y + H * 0.7, 0.1, 4, 0.3);
      c.fillStyle = "#fff";
      c.fill();
    } else {
      rr(c, x, y, W2, H, 0.08);
      paint(c, fill, INK, 0.065);
      c.beginPath();
      for (const p of [
        0.17,
        0.83
      ]) {
        c.moveTo(x + W2 * p, y + 0.03);
        c.lineTo(x + W2 * p, y + H - 0.03);
      }
      paint(c, null, d, 0.045);
      c.save();
      c.rotate(Math.sin(t2 * 3) * 0.08);
      ell(c, 0, 0.23, 0.06);
      paint(c, "#fff", INK, 0.04);
      c.beginPath();
      c.moveTo(-0.24, 0.17);
      c.quadraticCurveTo(-0.16, 0.08, -0.15, -0.08);
      c.quadraticCurveTo(-0.13, -0.27, 0, -0.27);
      c.quadraticCurveTo(0.13, -0.27, 0.15, -0.08);
      c.quadraticCurveTo(0.16, 0.08, 0.24, 0.17);
      c.closePath();
      paint(c, "#ffd23f", INK, 0.055);
      c.restore();
    }
    rr(c, x + 0.13, y + 0.08, Math.min(0.32, W2 * 0.35), 0.07, 0.035);
    c.fillStyle = "rgba(255,255,255,0.6)";
    c.fill();
  }
  function drawBalloon(c, t2) {
    c.translate(0, Math.sin(t2 * 2.4) * 0.03);
    poly(c, [
      [
        -0.13,
        0.3
      ],
      [
        0.13,
        0.3
      ],
      [
        0.09,
        0.46
      ],
      [
        -0.09,
        0.46
      ]
    ]);
    paint(c, "#c98a52", INK, 0.045);
    for (const s2 of [
      -1,
      1
    ]) {
      c.beginPath();
      c.moveTo(s2 * 0.1, 0.3);
      c.lineTo(s2 * 0.22, 0.08);
      paint(c, null, INK, 0.03);
    }
    ell(c, 0, -0.1, 0.36, 0.35);
    paint(c, "#fff");
    c.save();
    ell(c, 0, -0.1, 0.34, 0.33);
    c.clip();
    c.fillStyle = "#ff5a7a";
    c.fillRect(-0.4, -0.5, 0.22, 0.9);
    c.fillRect(-0.07, -0.5, 0.15, 0.9);
    c.fillRect(0.2, -0.5, 0.2, 0.9);
    c.restore();
    ell(c, -0.14, -0.24, 0.07, 0.045, -0.6);
    c.fillStyle = "#fff";
    c.fill();
  }
  function drawGoat(c, t2, mood = "") {
    const b = Math.abs(Math.sin(t2 * 5)) * 0.03;
    for (const x of [
      -0.2,
      -0.08,
      0.1,
      0.2
    ]) tube(c, [
      x,
      0.2,
      x,
      0.32,
      x,
      0.42
    ], 0.07, "#e8dcc8");
    tube(c, [
      -0.3,
      0,
      -0.4,
      -0.06,
      -0.38,
      -0.14
    ], 0.07, "#fff");
    ell(c, -0.02, 0.08 - b, 0.31, 0.2);
    paint(c, "#fffaf0");
    c.translate(0.2, -0.16 - b);
    for (const s2 of [
      -1,
      1
    ]) {
      tube(c, [
        s2 * 0.08,
        -0.12,
        s2 * 0.12,
        -0.28,
        s2 * 0.02 - 0.08,
        -0.33
      ], 0.055, "#c9a06a");
      ell(c, s2 * 0.2, -0.01, 0.1, 0.05, s2 * 0.4);
      paint(c, "#fffaf0", INK, 0.045);
    }
    ell(c, 0, 0, 0.17, 0.19);
    paint(c, "#fffaf0");
    poly(c, [
      [
        -0.06,
        0.17
      ],
      [
        0.06,
        0.17
      ],
      [
        0,
        0.31
      ]
    ]);
    paint(c, "#e8dcc8", INK, 0.04);
    eyes(c, 0, -0.03, 0.075, 0.06, 0.4, mood, t2);
    ell(c, 0.02, 0.1, 0.04, 0.03);
    c.fillStyle = "#ff8aa0";
    c.fill();
  }
  function drawSnow(c, t2 = 0) {
    rr(c, -0.44, -0.42, 0.88, 0.86, 0.36);
    paint(c, grad(c, -0.4, 0.4, "#ffffff", "#b8dcf6"), INK, 0.065);
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI / 3 + 0.2;
      c.beginPath();
      c.moveTo(Math.cos(a) * 0.23, Math.sin(a) * 0.23);
      c.lineTo(-Math.cos(a) * 0.23, -Math.sin(a) * 0.23);
      paint(c, null, "#6ab4e4", 0.055);
    }
  }
  var drawThing = (c, kind, w = 1, h = 1, t2 = 0) => {
    if (kind === "balloon") drawBalloon(c, t2);
    else if (kind === "goat") drawGoat(c, t2);
    else if (kind === "snow") drawSnow(c, t2);
    else drawParcel(c, kind, w, h, t2);
  };
  var fringe = (c, x0, x1, y, n, d, t2) => {
    for (let i = 0; i <= n; i++) {
      const x = x1 + (x0 - x1) * i / n;
      c.lineTo(x + (x1 - x0) / n / 2, y + d + Math.sin(t2 * 2 + i) * 0.03 + i % 2 * 0.1);
      c.lineTo(x, y);
    }
  };
  function drawYakLegs(c, { look = {}, tilt = 0, t: t2 = 0, walk = 0 }) {
    const [a, b] = FUR[look.fur] || FUR.classic;
    for (const [x, k] of [
      [
        -2.7,
        1
      ],
      [
        -1.7,
        0
      ],
      [
        1.3,
        1
      ],
      [
        2.3,
        0
      ]
    ]) {
      const top = 1.9 + x * tilt * 0.13, w = Math.sin(t2 * 7 + k * Math.PI) * 0.25 * walk;
      tube(c, [
        x,
        top,
        x + (x < 0 ? -0.1 : 0.1) * Math.abs(tilt) * 3 + w * 0.5,
        2.6,
        x + w,
        3.02 - Math.max(0, w) * 0.5
      ], 0.52, k ? b : a);
      rr(c, x + w - 0.36, 2.98 - Math.max(0, w) * 0.5, 0.72, 0.34, 0.1);
      paint(c, "#33243c", INK, 0.06);
    }
  }
  function drawYak(c, { look = {}, t: t2 = 0, mood = "", strain = 0 }) {
    const [a, b] = FUR[look.fur] || FUR.classic, j = strain > 0 ? Math.sin(t2 * 34) * 0.025 * strain : 0;
    c.save();
    c.translate(j, 0);
    tube(c, [
      -3.75,
      1,
      -4.25,
      1.2 + Math.sin(t2 * 3) * 0.12,
      -4.1,
      2.05 + Math.sin(t2 * 3) * 0.12
    ], 0.3, a);
    ell(c, -4.08, 2.25 + Math.sin(t2 * 3) * 0.12, 0.24, 0.36);
    paint(c, b);
    c.beginPath();
    c.moveTo(-3.9, 1.5);
    c.quadraticCurveTo(-3.95, 0.2, -3, 0.2);
    c.lineTo(2.9, 0.2);
    c.quadraticCurveTo(3.9, 0.2, 3.8, 1.6);
    c.lineTo(3.7, 2);
    fringe(c, -3.7, 3.7, 2, 15, 0.42, t2);
    c.closePath();
    paint(c, grad(c, 0.2, 2.4, a, b), INK, 0.08);
    for (let i = 0; i < 9; i++) {
      const x = -3.2 + i * 0.75;
      curve(c, [
        x,
        1.25 + i % 3 * 0.18,
        x + 0.06,
        1.45 + i % 3 * 0.18,
        x - 0.06,
        1.62 + i % 3 * 0.18
      ]);
      paint(c, null, b, 0.07);
    }
    const cl2 = () => {
      c.beginPath();
      c.moveTo(-2.5, 0.05);
      c.lineTo(1.9, 0.05);
      c.lineTo(1.75, 1.42);
      c.lineTo(-2.35, 1.42);
      c.closePath();
    };
    cl2();
    flag(c, colsOf(CLOTH, look.cloth), [
      -2.5,
      0.05,
      4.4,
      1.4
    ], dirOf(look.cloth));
    cl2();
    paint(c, null, INK, 0.07);
    for (let i = 0; i < 6; i++) {
      poly(c, [
        [
          -2 + i * 0.68,
          0.62
        ],
        [
          -1.82 + i * 0.68,
          0.82
        ],
        [
          -2 + i * 0.68,
          1.02
        ],
        [
          -2.18 + i * 0.68,
          0.82
        ]
      ]);
      c.fillStyle = "rgba(255,255,255,0.55)";
      c.fill();
    }
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.moveTo(-2.2 + i * 0.48, 1.44);
      c.lineTo(-2.2 + i * 0.48, 1.62);
      paint(c, null, INK, 0.05);
    }
    c.save();
    c.translate(3.25, 1.35 + Math.sin(t2 * 2.2) * 0.04 + strain * 0.12);
    c.rotate(strain * 0.06);
    for (const s2 of [
      -1,
      1
    ]) {
      curve(c, [
        s2 * 0.45,
        -0.52,
        s2 * 1.12,
        -0.5,
        s2 * 0.98,
        -1.22
      ]);
      paint(c, null, INK, 0.36);
      curve(c, [
        s2 * 0.45,
        -0.52,
        s2 * 1.12,
        -0.5,
        s2 * 0.98,
        -1.22
      ]);
      paint(c, null, "#fff0d4", 0.23);
      ell(c, s2 * 0.78, -0.12, 0.3, 0.15, s2 * 0.45);
      paint(c, a, INK, 0.07);
    }
    ell(c, 0, 0, 0.72, 0.78);
    paint(c, a, INK, 0.08);
    ell(c, 0, 0.4, 0.55, 0.42);
    paint(c, look.fur === "snow" || look.fur === "cream" ? "#ffd8c8" : "#f0d8c0", INK, 0.07);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.2, 0.3, 0.075, 0.1);
      c.fillStyle = INK;
      c.fill();
    }
    if (strain > 0.3) {
      rr(c, -0.24, 0.52, 0.48, 0.15, 0.05);
      paint(c, "#fff", INK, 0.045);
      c.beginPath();
      for (let i = -1; i < 2; i++) {
        c.moveTo(i * 0.12, 0.53);
        c.lineTo(i * 0.12, 0.66);
      }
      paint(c, null, INK, 0.035);
    } else {
      curve(c, [
        -0.2,
        0.55,
        0,
        mood === "happy" ? 0.78 : 0.66,
        0.2,
        0.55
      ]);
      paint(c, null, INK, 0.055);
    }
    c.save();
    c.scale(1.5, 1.5);
    eyes(c, 0, -0.13, 0.18, 0.12, -Math.PI / 2 - 0.4, mood, t2);
    c.restore();
    c.beginPath();
    c.moveTo(-0.5, -0.5);
    for (let i = 0; i < 5; i++) {
      c.quadraticCurveTo(-0.45 + i * 0.22, -0.12 - i % 2 * 0.1, -0.3 + i * 0.2, -0.5);
    }
    c.quadraticCurveTo(0.3, -0.95, 0, -0.86);
    c.quadraticCurveTo(-0.4, -0.95, -0.5, -0.5);
    c.closePath();
    paint(c, b, INK, 0.06);
    if (look.hat && look.hat !== "none") {
      c.translate(0, -0.7);
      c.scale(1.75, 1.75);
      hat(c, look.hat, t2);
    }
    c.restore();
    if (strain > 0.3) for (let i = 0; i < 2; i++) {
      const u = (t2 * 1.6 + i * 0.5) % 1;
      ell(c, 2.35 - u * 0.35, 0.75 - u * 0.5 + i * 0.3, 0.09, 0.13, 0.5);
      c.globalAlpha = 1 - u;
      paint(c, "#9fe4ff", INK, 0.04);
      c.globalAlpha = 1;
    }
    c.restore();
  }
  function drawPatch(c, look) {
    const p = () => rr(c, -1.5, 0.42, 1.15, 0.98, 0.14);
    p();
    flag(c, colsOf(CLOTH, look.cloth), [
      -1.5,
      0.42,
      1.15,
      0.98
    ], dirOf(look.cloth));
    p();
    paint(c, null, INK, 0.08);
  }
  function drawEagle(c, t2, load = null) {
    const w = Math.sin(t2 * 17) * 0.55;
    for (const s2 of [
      -1,
      1
    ]) {
      c.save();
      c.scale(s2, 1);
      c.rotate(w * 0.7);
      c.beginPath();
      c.moveTo(0.12, -0.12);
      c.quadraticCurveTo(0.7, -0.6, 1.3, -0.28);
      c.lineTo(1.12, -0.08);
      c.lineTo(1.16, 0.08);
      c.lineTo(0.88, 0.08);
      c.lineTo(0.84, 0.24);
      c.quadraticCurveTo(0.4, 0.2, 0.12, 0.16);
      c.closePath();
      paint(c, "#8a5636", INK, 0.06);
      c.restore();
    }
    if (load) {
      c.save();
      c.translate(0, 0.86);
      c.scale(0.72, 0.72);
      drawThing(c, load);
      c.restore();
    }
    for (const s2 of [
      -1,
      1
    ]) tube(c, [
      s2 * 0.12,
      0.25,
      s2 * 0.14,
      0.38,
      s2 * 0.12,
      0.48
    ], 0.07, "#ffb52a");
    ell(c, 0, 0.05, 0.28, 0.34);
    paint(c, "#a86a42", INK, 0.06);
    ell(c, 0, -0.28, 0.23, 0.21);
    paint(c, "#fff", INK, 0.06);
    poly(c, [
      [
        -0.08,
        -0.24
      ],
      [
        0.08,
        -0.24
      ],
      [
        0,
        -0.04
      ]
    ]);
    paint(c, "#ffb52a", INK, 0.045);
    eyes(c, 0, -0.32, 0.1, 0.07, -0.5, "", t2);
  }
  function drawYeti(c, { t: t2 = 0, arms = 0, hurt = 0, mood = "", what = "" }) {
    c.save();
    c.translate(0, Math.sin(t2 * 3) * 0.05);
    for (const s2 of [
      -1,
      1
    ]) {
      const y = 0.1 - arms * 1.1;
      tube(c, [
        s2 * 0.7,
        0,
        s2 * 1.15,
        0.2 - arms * 0.5,
        s2 * 1.1,
        0.55 + y - 0.1
      ], 0.42, "#e4f2ff");
      ell(c, s2 * 1.1, 0.6 + y, 0.27);
      paint(c, "#7ab4e8", INK, 0.07);
    }
    c.beginPath();
    c.moveTo(-0.9, 1.4);
    c.quadraticCurveTo(-1.1, -0.9, 0, -1.05);
    c.quadraticCurveTo(1.1, -0.9, 0.9, 1.4);
    fringe(c, -0.9, 0.9, 1.4, 7, 0.28, t2);
    c.closePath();
    paint(c, grad(c, -1, 1.5, "#ffffff", "#b4d6f4"), INK, 0.08);
    ell(c, 0, -0.28, 0.6, 0.5);
    paint(c, "#8ec4f0", INK, 0.07);
    for (const s2 of [
      -1,
      1
    ]) {
      tube(c, [
        s2 * 0.42,
        -0.85,
        s2 * 0.6,
        -1.1,
        s2 * 0.46,
        -1.26
      ], 0.14, "#fff0d4");
    }
    c.save();
    c.scale(1.5, 1.5);
    eyes(c, 0, -0.27, 0.15, 0.11, Math.PI / 2, mood || (hurt > 0 ? "dizzy" : "angry"), t2);
    c.restore();
    if (arms > 0.5 && what === "wind") {
      ell(c, 0, 0, 0.17, 0.2);
      paint(c, "#3a4a8a", INK, 0.06);
    } else {
      rr(c, -0.34, -0.14, 0.68, 0.24, 0.1);
      paint(c, "#3a4a8a", INK, 0.06);
      for (const x of [
        -0.2,
        0.2
      ]) {
        poly(c, [
          [
            x - 0.08,
            0.1
          ],
          [
            x + 0.08,
            0.1
          ],
          [
            x,
            -0.08
          ]
        ]);
        paint(c, "#fff", INK, 0.035);
      }
    }
    if (arms > 0.3 && what === "snow") {
      c.translate(0, -1.75);
      c.scale(1.05, 1.05);
      drawSnow(c);
    }
    c.restore();
  }
  var DRAW = {
    ...Object.fromEntries(Object.keys(GOOD).map((k) => [
      k,
      (c, o) => drawParcel(c, k, 1, 1, o.t)
    ])),
    long: (c, o) => {
      c.scale(0.62, 0.62);
      drawParcel(c, "cheese", 2, 1, o.t);
    },
    balloon: (c, o) => drawBalloon(c, o.t),
    goat: (c, o) => drawGoat(c, o.t),
    yeti: (c, o) => drawYeti(c, {
      ...o,
      arms: 0.3
    })
  };
  var W = "#ffffff";
  var G = "#ffd23f";
  var R = "#e8384e";
  var B = "#4aa8ff";
  var S2 = "#c0c8d8";
  var N = "#45b05a";
  var O = "#ff9a3a";
  var V = "#9a62ec";
  var D = "#8a5636";
  var FINDS = {
    edelweiss: [
      [
        "l",
        [
          0,
          0.46,
          0.03,
          0.2,
          0,
          0.05
        ],
        0.06,
        N
      ],
      [
        "s",
        0,
        -0.1,
        0.38,
        7,
        0.5,
        W
      ],
      [
        "e",
        0,
        -0.1,
        0.12,
        0.11,
        G
      ]
    ],
    teacup: [
      [
        "l",
        [
          0.24,
          -0.06,
          0.5,
          0,
          0.22,
          0.22
        ],
        0.07,
        W
      ],
      [
        "p",
        [
          [
            -0.32,
            -0.16
          ],
          [
            0.32,
            -0.16
          ],
          [
            0.2,
            0.34
          ],
          [
            -0.2,
            0.34
          ]
        ],
        W
      ],
      [
        "e",
        0,
        -0.16,
        0.32,
        0.1,
        N
      ],
      [
        "k",
        [
          -0.24,
          0.06,
          0,
          0.12,
          0.24,
          0.06
        ],
        0.05,
        B
      ],
      [
        "r",
        -0.26,
        0.32,
        0.52,
        0.09,
        0.03,
        G
      ]
    ],
    butterlamp: [
      [
        "e",
        0,
        -0.32,
        0.1,
        0.16,
        O
      ],
      [
        "e",
        0,
        -0.28,
        0.045,
        0.08,
        "#fff0a0"
      ],
      [
        "p",
        [
          [
            -0.32,
            -0.12
          ],
          [
            0.32,
            -0.12
          ],
          [
            0.16,
            0.12
          ],
          [
            -0.16,
            0.12
          ]
        ],
        G
      ],
      [
        "r",
        -0.06,
        0.12,
        0.12,
        0.2,
        0.02,
        O
      ],
      [
        "r",
        -0.24,
        0.3,
        0.48,
        0.12,
        0.04,
        G
      ]
    ],
    goldbell: [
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
            -0.13,
            -0.32
          ],
          [
            0.13,
            -0.32
          ],
          [
            0.3,
            0.28
          ],
          [
            -0.3,
            0.28
          ]
        ],
        G
      ],
      [
        "r",
        -0.35,
        0.22,
        0.7,
        0.11,
        0.04,
        O
      ],
      [
        "k",
        [
          -0.1,
          -0.34,
          0,
          -0.52,
          0.1,
          -0.34
        ],
        0.06
      ],
      [
        "h",
        -0.1,
        -0.1,
        0.06
      ]
    ],
    rope: [
      [
        "l",
        [
          -0.3,
          0.06,
          -0.3,
          -0.36,
          0.02,
          -0.34,
          0.34,
          -0.3,
          0.3,
          0.04,
          0.24,
          0.34,
          -0.06,
          0.32
        ],
        0.14,
        "#e0b070"
      ],
      [
        "l",
        [
          -0.12,
          0.02,
          -0.1,
          -0.14,
          0.06,
          -0.12,
          0.18,
          -0.06,
          0.08,
          0.1,
          0,
          0.3,
          0.4,
          0.42
        ],
        0.11,
        "#e0b070"
      ]
    ],
    pickaxe: [
      [
        "l",
        [
          0.02,
          -0.24,
          -0.08,
          0.1,
          -0.22,
          0.46
        ],
        0.1,
        D
      ],
      [
        "l",
        [
          -0.4,
          0,
          -0.1,
          -0.46,
          0.44,
          -0.14
        ],
        0.13,
        S2
      ]
    ],
    mapscroll: [
      [
        "p",
        [
          [
            -0.32,
            -0.28
          ],
          [
            0.32,
            -0.28
          ],
          [
            0.32,
            0.28
          ],
          [
            -0.32,
            0.28
          ]
        ],
        "#ffeec0"
      ],
      [
        "r",
        -0.4,
        -0.38,
        0.8,
        0.13,
        0.06,
        D
      ],
      [
        "r",
        -0.4,
        0.26,
        0.8,
        0.13,
        0.06,
        D
      ],
      [
        "k",
        [
          -0.22,
          0.14,
          -0.06,
          -0.1,
          0.06,
          0.04,
          0.12,
          0.12,
          0.2,
          -0.12
        ],
        0.045,
        R
      ]
    ],
    saffron: [
      [
        "l",
        [
          0,
          0.46,
          0,
          0.2,
          0,
          0.04
        ],
        0.06,
        N
      ],
      [
        "e",
        -0.15,
        -0.08,
        0.13,
        0.27,
        V,
        -0.4
      ],
      [
        "e",
        0.15,
        -0.08,
        0.13,
        0.27,
        V,
        0.4
      ],
      [
        "e",
        0,
        -0.06,
        0.13,
        0.29,
        "#cba6ff"
      ],
      [
        "k",
        [
          -0.05,
          -0.16,
          -0.08,
          -0.3,
          -0.1,
          -0.42
        ],
        0.05,
        O
      ],
      [
        "k",
        [
          0.05,
          -0.16,
          0.08,
          -0.3,
          0.1,
          -0.42
        ],
        0.05,
        O
      ]
    ],
    prayerwheel: [
      [
        "r",
        -0.05,
        0.16,
        0.1,
        0.34,
        0.03,
        D
      ],
      [
        "r",
        -0.24,
        -0.26,
        0.48,
        0.44,
        0.05,
        R
      ],
      [
        "r",
        -0.28,
        -0.34,
        0.56,
        0.12,
        0.04,
        G
      ],
      [
        "r",
        -0.28,
        0.12,
        0.56,
        0.11,
        0.04,
        G
      ],
      [
        "k",
        [
          -0.14,
          -0.04,
          0,
          -0.14,
          0.14,
          -0.04
        ],
        0.05,
        G
      ],
      [
        "p",
        [
          [
            -0.12,
            -0.34
          ],
          [
            0.12,
            -0.34
          ],
          [
            0,
            -0.52
          ]
        ],
        G
      ]
    ],
    gong: [
      [
        "l",
        [
          -0.36,
          0.44,
          -0.36,
          0,
          -0.36,
          -0.4
        ],
        0.08,
        D
      ],
      [
        "l",
        [
          0.36,
          0.44,
          0.36,
          0,
          0.36,
          -0.4
        ],
        0.08,
        D
      ],
      [
        "l",
        [
          -0.44,
          -0.38,
          0,
          -0.46,
          0.44,
          -0.38
        ],
        0.09,
        D
      ],
      [
        "e",
        0,
        0.04,
        0.27,
        0.27,
        G
      ],
      [
        "e",
        0,
        0.04,
        0.11,
        0.11,
        O
      ]
    ],
    singingbowl: [
      [
        "l",
        [
          0.12,
          -0.12,
          0.28,
          -0.3,
          0.42,
          -0.46
        ],
        0.09,
        D
      ],
      [
        "p",
        [
          [
            -0.4,
            -0.1
          ],
          [
            0.4,
            -0.1
          ],
          [
            0.24,
            0.32
          ],
          [
            -0.24,
            0.32
          ]
        ],
        G
      ],
      [
        "e",
        0,
        -0.1,
        0.4,
        0.11,
        O
      ],
      [
        "k",
        [
          -0.24,
          0.1,
          0,
          0.16,
          0.24,
          0.1
        ],
        0.045,
        "#d88a10"
      ]
    ],
    lotus: [
      [
        "e",
        -0.26,
        0.08,
        0.13,
        0.25,
        "#ff9ac8",
        -0.9
      ],
      [
        "e",
        0.26,
        0.08,
        0.13,
        0.25,
        "#ff9ac8",
        0.9
      ],
      [
        "e",
        -0.14,
        -0.04,
        0.13,
        0.28,
        "#ffc0dc",
        -0.4
      ],
      [
        "e",
        0.14,
        -0.04,
        0.13,
        0.28,
        "#ffc0dc",
        0.4
      ],
      [
        "e",
        0,
        -0.08,
        0.13,
        0.31,
        "#ffe0ee"
      ],
      [
        "e",
        0,
        0.28,
        0.36,
        0.09,
        N
      ]
    ],
    icicle: [
      [
        "p",
        [
          [
            -0.38,
            -0.34
          ],
          [
            -0.12,
            -0.34
          ],
          [
            -0.26,
            0.24
          ]
        ],
        "#bff0ff"
      ],
      [
        "p",
        [
          [
            -0.14,
            -0.34
          ],
          [
            0.16,
            -0.34
          ],
          [
            0,
            0.48
          ]
        ],
        "#7ad4f8"
      ],
      [
        "p",
        [
          [
            0.14,
            -0.34
          ],
          [
            0.38,
            -0.34
          ],
          [
            0.28,
            0.12
          ]
        ],
        "#bff0ff"
      ],
      [
        "r",
        -0.44,
        -0.44,
        0.88,
        0.14,
        0.05,
        W
      ]
    ],
    mitten: [
      [
        "e",
        -0.27,
        0,
        0.12,
        0.17,
        R,
        -0.6
      ],
      [
        "r",
        -0.19,
        -0.4,
        0.46,
        0.6,
        0.2,
        R
      ],
      [
        "r",
        -0.23,
        0.14,
        0.54,
        0.24,
        0.07,
        W
      ],
      [
        "s",
        0.05,
        -0.1,
        0.12,
        6,
        0.4,
        W
      ]
    ],
    fossil: [
      [
        "e",
        0,
        0,
        0.4,
        0.36,
        "#d8c4a4"
      ],
      [
        "k",
        [
          0.02,
          0.02,
          0.12,
          -0.06,
          0.02,
          -0.12,
          -0.16,
          -0.1,
          -0.14,
          0.08,
          -0.06,
          0.24,
          0.14,
          0.18,
          0.32,
          0.06,
          0.24,
          -0.14
        ],
        0.07,
        D
      ]
    ],
    amber: [
      [
        "p",
        [
          [
            -0.24,
            -0.34
          ],
          [
            0.18,
            -0.36
          ],
          [
            0.38,
            0
          ],
          [
            0.2,
            0.36
          ],
          [
            -0.22,
            0.34
          ],
          [
            -0.38,
            0.02
          ]
        ],
        O
      ],
      [
        "p",
        [
          [
            -0.24,
            -0.34
          ],
          [
            0.18,
            -0.36
          ],
          [
            0,
            -0.08
          ],
          [
            -0.38,
            0.02
          ]
        ],
        G
      ],
      [
        "d",
        0.04,
        0.12,
        0.08,
        0.05
      ],
      [
        "k",
        [
          -0.04,
          0.12,
          -0.1,
          0.06,
          -0.14,
          0.1
        ],
        0.03
      ],
      [
        "k",
        [
          0.1,
          0.12,
          0.17,
          0.06,
          0.2,
          0.12
        ],
        0.03
      ]
    ],
    flagpole: [
      [
        "l",
        [
          -0.24,
          0.46,
          -0.24,
          0,
          -0.24,
          -0.46
        ],
        0.07,
        D
      ],
      [
        "p",
        [
          [
            -0.2,
            -0.42
          ],
          [
            0.4,
            -0.3
          ],
          [
            0.22,
            -0.16
          ],
          [
            0.4,
            0.02
          ],
          [
            -0.2,
            0.06
          ]
        ],
        R
      ],
      [
        "s",
        -0.02,
        -0.18,
        0.12,
        5,
        0.5,
        G
      ]
    ],
    goggles: [
      [
        "k",
        [
          -0.46,
          -0.06,
          -0.3,
          -0.16,
          -0.2,
          -0.12
        ],
        0.1,
        R
      ],
      [
        "k",
        [
          0.46,
          -0.06,
          0.3,
          -0.16,
          0.2,
          -0.12
        ],
        0.1,
        R
      ],
      [
        "r",
        -0.4,
        -0.2,
        0.8,
        0.42,
        0.18,
        G
      ],
      [
        "r",
        -0.32,
        -0.12,
        0.64,
        0.26,
        0.12,
        B
      ],
      [
        "h",
        -0.14,
        -0.03,
        0.07
      ]
    ],
    cloudjar: [
      [
        "r",
        -0.27,
        -0.26,
        0.54,
        0.68,
        0.14,
        "#d8f4ff"
      ],
      [
        "r",
        -0.22,
        -0.42,
        0.44,
        0.17,
        0.04,
        D
      ],
      [
        "d",
        -0.1,
        0.12,
        0.12,
        0.1,
        W
      ],
      [
        "d",
        0.06,
        0.06,
        0.13,
        0.12,
        W
      ],
      [
        "d",
        0.12,
        0.16,
        0.1,
        0.08,
        W
      ]
    ],
    sunstone: [
      [
        "s",
        0,
        0,
        0.44,
        8,
        0.72,
        O
      ],
      [
        "e",
        0,
        0,
        0.27,
        0.27,
        G
      ],
      [
        "h",
        -0.09,
        -0.1,
        0.07
      ]
    ]
  };
  var drawFind = (c, id) => parts(c, FINDS[id] || FINDS.edelweiss);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/render/view.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/render/renderer.js
  var MID = GRID.w / 2;
  var FEET = 3.32;
  var SWAY = 0.15;
  var rnd = (i, k) => {
    const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  function createRenderer(canvas) {
    let ground = null, key = "", flying = [], ouch = 0, steps = [], arms = 0, colX = 3, walk = 0, yetiX = 1;
    const v = createView(canvas, (z, zoom) => {
      z.turned = false;
      const low = z.h < 480, top = low ? 6 : Math.min(122, z.h * 0.15), bot = low ? 4 : Math.min(46, z.h * 0.05);
      z.s = Math.min(z.w / 9, (z.h - top - bot) / 13.2) * zoom;
      z.cx = z.w / 2 - MID * z.s;
      z.cy = z.h - bot - FEET * z.s - Math.max(0, (z.h - top - bot - 13.2 * z.s) * 0.35);
    }, () => {
      ground = null;
    }), { c, size, at, toScreen } = v;
    const M = canvas.ownerDocument;
    function paintGround(id, floor) {
      const W2 = WORLD[id], g = M.createElement("canvas");
      g.width = Math.max(1, canvas.width);
      g.height = Math.max(1, canvas.height);
      const q = g.getContext("2d"), w = size.w, h = size.h, u = Math.max(30, Math.min(w, h) / 9);
      q.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      const sky = q.createLinearGradient(0, 0, 0, floor);
      sky.addColorStop(0, W2.sky[0]);
      sky.addColorStop(1, W2.sky[1]);
      q.fillStyle = sky;
      q.fillRect(0, 0, w, h);
      if (id === "summit") {
        for (let i = 0; i < 60; i++) {
          q.fillStyle = `rgba(255,255,255,${0.3 + rnd(i, 3) * 0.6})`;
          q.beginPath();
          q.arc(rnd(i, 1) * w, rnd(i, 2) * floor * 0.8, 1 + rnd(i, 4) * 1.8, 0, T);
          q.fill();
        }
        q.globalAlpha = 0.35;
        q.lineWidth = u * 1.1;
        q.lineCap = "round";
        [
          "#5affc8",
          "#7ab4ff"
        ].forEach((k, i) => {
          q.strokeStyle = k;
          q.beginPath();
          q.moveTo(-u, h * (0.24 + i * 0.1));
          q.bezierCurveTo(w * 0.3, h * (0.08 + i * 0.1), w * 0.6, h * (0.38 + i * 0.08), w + u, h * (0.16 + i * 0.1));
          q.stroke();
        });
        q.globalAlpha = 1;
      } else {
        q.fillStyle = "rgba(255,255,255,0.75)";
        q.beginPath();
        q.arc(w * 0.8, floor * 0.3, u * 0.85, 0, T);
        q.fill();
        q.fillStyle = "rgba(255,255,255,0.6)";
        for (let i = 0; i < 6; i++) {
          const x = rnd(i, 5) * w, y = floor * (0.1 + rnd(i, 6) * 0.4), r = u * (0.35 + rnd(i, 7) * 0.4);
          q.beginPath();
          q.ellipse(x, y, r * 2.2, r * 0.6, 0, 0, T);
          q.ellipse(x - r * 0.4, y - r * 0.4, r, r * 0.7, 0, 0, T);
          q.fill();
        }
      }
      W2.hills.forEach((k, L) => {
        const base = floor + 4, H = floor * (0.6 - L * 0.17), step = u * (2.6 - L * 0.4), n = Math.ceil(w / step) + 2;
        for (let i = -1; i < n; i++) {
          const x = i * step + rnd(i, L + 11) * step * 0.4, y = base - H * (0.62 + rnd(i, L + 13) * 0.38), hw = step * (0.95 + rnd(i, L + 17) * 0.4);
          q.fillStyle = k;
          q.beginPath();
          q.moveTo(x - hw, base);
          q.lineTo(x, y);
          q.lineTo(x + hw, base);
          q.closePath();
          q.fill();
          if (L < 2) {
            const d = 0.26;
            q.fillStyle = W2.cap;
            q.globalAlpha = L ? 0.75 : 0.9;
            q.beginPath();
            q.moveTo(x, y);
            const a = hw * d, b = (base - y) * d;
            q.lineTo(x + a, y + b);
            q.lineTo(x + a * 0.5, y + b * 0.75);
            q.lineTo(x + a * 0.1, y + b * 1.15);
            q.lineTo(x - a * 0.4, y + b * 0.75);
            q.lineTo(x - a, y + b);
            q.closePath();
            q.fill();
            q.globalAlpha = 1;
          }
        }
      });
      if (id === "monastery") for (const [x, k] of [
        [
          0.13,
          1
        ],
        [
          0.86,
          1.25
        ]
      ]) {
        const X = w * x, r = u * 0.9 * k;
        for (let i = 0; i < 3; i++) {
          const y = floor - r * (0.7 + i * 0.8), a = r * (1.1 - i * 0.28);
          q.fillStyle = "#c84a4a";
          q.fillRect(X - a * 0.75, y - r * 0.05, a * 1.5, r * 0.8);
          q.fillStyle = "#ffc84a";
          q.beginPath();
          q.moveTo(X - a * 1.25, y);
          q.quadraticCurveTo(X - a * 0.6, y - r * 0.12, X - a * 0.5, y - r * 0.42);
          q.lineTo(X + a * 0.5, y - r * 0.42);
          q.quadraticCurveTo(X + a * 0.6, y - r * 0.12, X + a * 1.25, y);
          q.closePath();
          q.fill();
        }
      }
      const gr = q.createLinearGradient(0, floor, 0, h);
      gr.addColorStop(0, W2.ground[0]);
      gr.addColorStop(1, W2.ground[1]);
      q.fillStyle = gr;
      q.fillRect(0, floor, w, h - floor);
      q.fillStyle = INK;
      q.fillRect(0, floor - 2, w, 3.5);
      for (let i = 0; i < 26; i++) {
        const x = rnd(i, 31) * w, y = floor + 8 + rnd(i, 32) * Math.max(4, h - floor - 10);
        q.fillStyle = i % 2 ? W2.ground[1] : "rgba(255,255,255,0.35)";
        q.beginPath();
        q.ellipse(x, y, u * 0.14, u * 0.05, 0, 0, T);
        q.fill();
      }
      ground = g;
      key = id;
    }
    function garland(t2, y) {
      const n = Math.ceil(size.w / 46), W2 = size.w;
      const p = (k) => ({
        x: W2 * k / n,
        y: y + Math.sin(k / n * Math.PI) * 26 + Math.sin(t2 * 1.5 + k) * 1.5
      });
      c.strokeStyle = INK;
      c.lineWidth = 2;
      c.beginPath();
      for (let i = 0; i <= n; i++) {
        const q = p(i);
        c[i ? "lineTo" : "moveTo"](q.x, q.y);
      }
      c.stroke();
      for (let i = 0; i < n; i++) {
        const a = p(i + 0.18), b = p(i + 0.82), s2 = Math.sin(t2 * 4 + i) * 3;
        c.beginPath();
        c.moveTo(a.x, a.y);
        c.lineTo(b.x, b.y);
        c.lineTo(b.x + s2, b.y + 25);
        c.lineTo(a.x + s2, a.y + 25);
        c.closePath();
        c.fillStyle = [
          "#4aa8ff",
          "#ffffff",
          "#ff5a6a",
          "#5cc86a",
          "#ffd23f"
        ][i % 5];
        c.fill();
        c.strokeStyle = INK;
        c.lineWidth = 2;
        c.stroke();
      }
    }
    const back = () => {
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(ground, 0, 0);
      c.restore();
    };
    function flakes(W2, t2, wind = 0) {
      c.fillStyle = W2.air;
      for (let i = 0; i < 26; i++) {
        const sp = 0.03 + rnd(i, 41) * 0.04, x = ((rnd(i, 42) + t2 * (0.02 + wind * 0.1) + Math.sin(t2 * 0.7 + i) * 0.02) % 1 + 1) % 1, y = (rnd(i, 43) + t2 * sp) % 1;
        c.globalAlpha = 0.65;
        c.beginPath();
        c.arc(x * size.w, y * size.h, 1.4 + rnd(i, 44) * 2.4, 0, T);
        c.fill();
      }
      c.globalAlpha = 1;
    }
    const lean = (tilt, fn) => {
      const p = toScreen(MID, 1.3);
      c.save();
      c.translate(p.x, p.y);
      c.rotate(tilt * SWAY);
      c.scale(size.s, size.s);
      c.translate(-MID, -1.3);
      fn();
      c.restore();
    };
    const parcel = (b, t2) => {
      c.save();
      c.translate(b.x + b.w / 2, -(b.fy + b.h / 2));
      const q = b.sq || 0;
      if (q > 0) {
        c.translate(0, b.h * 0.09 * q);
        c.scale(1 + 0.12 * q, 1 - 0.18 * q);
      }
      drawThing(c, b.kind, b.w, b.h, t2 + b.id);
      c.restore();
    };
    function world(run, o) {
      const id = WORLDS[worldOf(run.level, WORLDS.length)], W2 = WORLD[id], t2 = o.time, s2 = size.s, tilt = clamp(run.tilt, -1.3, 1.3), strain = clamp((Math.abs(tilt) - TILT.warn + 0.15) / 0.5, 0, 1), cols = TRAILS[v.look.trail] || TRAILS.snow, floor = toScreen(0, FEET).y;
      if (!ground || key !== id) paintGround(id, floor);
      v.shake(o.shake);
      back();
      if (size.h >= 480) garland(t2, size.h * 0.02 + 104);
      flakes(W2, t2, run.wind / 5);
      ouch = Math.max(0, ouch - v.dt * 1.5);
      const clear = run.phase === "clear", intro = run.phase === "intro";
      walk += ((clear || intro ? 1 : 0) - walk) * Math.min(1, v.dt * 6);
      const b = run.boss;
      if (b) {
        const on = b.throwT < 1;
        arms += ((on ? 1 : 0) - arms) * Math.min(1, v.dt * 9);
        yetiX += ((on ? b.side : b.side * 0.9) - yetiX) * Math.min(1, v.dt * 5);
        const x = MID + yetiX * 3.25, kick2 = b.lit > 0 ? Math.sin(t2 * 50) * 0.12 : 0;
        at(x, -4.35, () => {
          for (const [q, w, r] of [
            [
              -0.75,
              0.05,
              0.5
            ],
            [
              0.75,
              0.05,
              0.5
            ],
            [
              0,
              -0.05,
              0.7
            ]
          ]) {
            ell(c, q, w, r * 1.25, r * 0.62);
            paint(c, "#ffffff", INK, 0.07);
          }
          ell(c, 0, 0.06, 1.5, 0.3);
          c.fillStyle = "#ffffff";
          c.fill();
        });
        at(x + kick2, -5.6, () => drawYeti(c, {
          t: t2,
          arms,
          hurt: b.lit,
          what: b.what || ""
        }), 1.05);
      }
      if (v.dt && walk > 0.4 && (steps.length === 0 || steps[steps.length - 1].age > 0.09)) steps.push({
        x: MID - 3 + rnd(steps.length + t2 * 60, 2) * 5,
        age: 0,
        c: cols[Math.floor(t2 * 9) % cols.length]
      });
      for (const k of steps) {
        k.age += v.dt;
        const u = k.age / 0.7;
        if (u < 1) {
          const q = toScreen(k.x - k.age * 2.4, FEET - u * 0.7);
          c.globalAlpha = 1 - u;
          c.fillStyle = k.c;
          c.beginPath();
          c.arc(q.x, q.y, s2 * (0.1 + u * 0.12), 0, T);
          c.fill();
        }
      }
      c.globalAlpha = 1;
      steps = steps.filter((k) => k.age < 0.7);
      at(MID, FEET + 0.05, () => {
        ell(c, 0, 0, 3.9, 0.3);
        c.fillStyle = "rgba(20,10,40,0.25)";
        c.fill();
      });
      const mood = run.phase === "over" || ouch > 0 ? "dizzy" : clear ? "happy" : strain > 0.4 ? "scared" : run.combo > 5 ? "happy" : "";
      at(MID, 0, () => drawYakLegs(c, {
        look: v.look,
        tilt,
        t: t2,
        walk
      }));
      lean(tilt, () => {
        c.save();
        c.translate(MID, 0);
        drawYak(c, {
          look: v.look,
          t: t2,
          mood,
          strain
        });
        c.restore();
        const it2 = run.item;
        if (it2 && run.phase === "fight") {
          const x = run.col, y = run.landing(x, it2.w), high = y + it2.h > GRID.h;
          rr(c, x + 0.04, -(GRID.h + 0.3), it2.w - 0.08, GRID.h + 0.3 - y, 0.1);
          c.fillStyle = high ? "rgba(255,80,90,0.25)" : "rgba(255,255,255,0.22)";
          c.fill();
          c.globalAlpha = 0.5;
          c.save();
          c.translate(x + it2.w / 2, -(y + it2.h / 2));
          drawThing(c, it2.kind, it2.w, it2.h, t2);
          c.restore();
          c.globalAlpha = 1;
          rr(c, x + 0.05, -(y + it2.h) + 0.05, it2.w - 0.1, it2.h - 0.1, 0.14);
          c.setLineDash([
            0.14,
            0.12
          ]);
          c.lineDashOffset = -t2 * 0.6;
          paint(c, null, high ? "#ff4a5a" : "#ffffff", 0.07);
          c.setLineDash([]);
        }
        for (const x of [
          -0.13,
          GRID.w + 0.13
        ]) {
          rr(c, x - 0.09, -GRID.h - 0.25, 0.18, GRID.h + 0.4, 0.08);
          paint(c, "#c98a52", INK, 0.055);
        }
        const top = run.height(), near = top >= GRID.h - 1;
        c.beginPath();
        c.moveTo(-0.1, -GRID.h);
        c.quadraticCurveTo(MID, -GRID.h + 0.14 + Math.sin(t2 * 3) * 0.03, GRID.w + 0.1, -GRID.h);
        paint(c, null, INK, 0.1);
        c.beginPath();
        c.moveTo(-0.1, -GRID.h);
        c.quadraticCurveTo(MID, -GRID.h + 0.14 + Math.sin(t2 * 3) * 0.03, GRID.w + 0.1, -GRID.h);
        paint(c, null, near && Math.sin(t2 * 12) > 0 ? "#ff4a5a" : "#ffe6b0", 0.05);
        rr(c, -0.3, -0.02, GRID.w + 0.6, 0.26, 0.09);
        paint(c, "#d89a5e", INK, 0.07);
        for (let i = 1; i < GRID.w; i++) {
          c.beginPath();
          c.moveTo(i, 0.03);
          c.lineTo(i, 0.19);
          paint(c, null, "rgba(60,30,20,0.4)", 0.035);
        }
        for (const q of [
          ...run.boxes
        ].sort((p, r) => p.y - r.y)) parcel(q, t2);
      });
      for (const f of flying) {
        f.age += v.dt;
        f.vy += 26 * v.dt;
        f.x += f.vx * v.dt;
        f.y += f.vy * v.dt;
        at(f.x, f.y, () => {
          c.rotate(f.spin * f.age);
          drawThing(c, f.kind, 1, 1, t2);
        });
      }
      flying = flying.filter((f) => f.age < 1.6);
      const it = run.item;
      if (it && run.phase === "fight") {
        colX += (run.col - colX) * Math.min(1, v.dt * 26 + (o.time ? 0 : 1));
        if (Math.abs(colX - run.col) > 4) colX = run.col;
        const x = colX + it.w / 2, y = -(GRID.h + 0.72 + it.h / 2), p = toScreen(x, y - it.h / 2), u = clamp(run.dropT / run.thinkMax, 0, 1);
        c.strokeStyle = INK;
        c.lineWidth = s2 * 0.09;
        c.beginPath();
        c.moveTo(p.x, -5);
        c.lineTo(p.x, p.y);
        c.stroke();
        at(x, y, () => {
          c.rotate(Math.sin(t2 * 3) * 0.04);
          drawThing(c, it.kind, it.w, it.h, t2);
        });
        at(x, y - it.h / 2 - 0.12, () => {
          ell(c, 0, 0, 0.21);
          paint(c, "#fff", INK, 0.055);
          c.beginPath();
          c.moveTo(0, 0);
          c.arc(0, 0, 0.17, -Math.PI / 2, -Math.PI / 2 + T * u);
          c.closePath();
          c.fillStyle = u < 0.3 ? "#ff4a5a" : "#ff9a3a";
          c.fill();
        });
      }
      if (run.next && run.phase !== "over" && run.phase !== "clear") {
        const low = size.h < 480, k = low ? 40 : 38, X = size.w - 16 - k, Y = low ? 74 : 86;
        c.beginPath();
        c.roundRect(X - 8, Y - 8, k + 16, k + 16, 13);
        c.fillStyle = "rgba(255,250,236,0.88)";
        c.fill();
        c.strokeStyle = INK;
        c.lineWidth = 3;
        c.stroke();
        const n = run.next, z = k / Math.max(1.05, n.w, n.h);
        c.save();
        c.translate(X + k / 2, Y + k / 2);
        c.scale(z, z);
        drawThing(c, n.kind, n.w, n.h, t2);
        c.restore();
      }
      for (const e of run.eagles) {
        const u = clamp(e.t / 0.9, 0, 1), d = e.x < MID ? -1 : 1, x = e.x + d * u * u * 5.5, y = -e.y - 0.6 - u * u * 7 + (1 - Math.min(1, u * 5)) * -2;
        at(x, y, () => {
          c.rotate(d * u * 0.35);
          drawEagle(c, t2, e.kind);
        }, 1.05);
      }
      if (run.slipT > 0) {
        const d = Math.sign(run.torque), u = clamp(run.slipT / TILT.time, 0, 1);
        at(MID + d * 1.4 - 0.3, 0.75, () => {
          const k = 1 + Math.sin(t2 * 16) * 0.08;
          c.scale(k * d, k);
          poly(c, [
            [
              -0.6,
              -0.26
            ],
            [
              0.1,
              -0.26
            ],
            [
              0.1,
              -0.6
            ],
            [
              0.85,
              0
            ],
            [
              0.1,
              0.6
            ],
            [
              0.1,
              0.26
            ],
            [
              -0.6,
              0.26
            ]
          ]);
          paint(c, "#fff", INK, 0.09);
          c.save();
          poly(c, [
            [
              -0.6,
              -0.26
            ],
            [
              0.1,
              -0.26
            ],
            [
              0.1,
              -0.6
            ],
            [
              0.85,
              0
            ],
            [
              0.1,
              0.6
            ],
            [
              0.1,
              0.26
            ],
            [
              -0.6,
              0.26
            ]
          ]);
          c.clip();
          c.fillStyle = "#ff3a4e";
          c.fillRect(-0.6, -0.7, 1.45 * u, 1.4);
          c.restore();
        });
      }
      if (b && b.throwT < 1 && b.what === "wind") {
        const d = b.side;
        for (let i = 0; i < 4; i++) at(MID - d * (3.4 - (t2 * 5 + i * 1.7) % 6.8), -2 - i * 1.6, () => {
          c.scale(d, 1);
          c.beginPath();
          c.moveTo(-0.8, 0);
          c.quadraticCurveTo(0, -0.2, 0.6, 0);
          c.quadraticCurveTo(0.95, 0.1, 0.85, -0.28);
          paint(c, null, "rgba(255,255,255,0.85)", 0.1);
        });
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
      const wide = size.w > size.h, u = Math.min(size.w / (wide ? 21 : 9.4), size.h / (wide ? 11 : 17)), x = size.w * (wide ? 0.26 : 0.5), y = size.h * (wide ? 0.72 : 0.54);
      if (!ground || key !== "valley") paintGround("valley", y + u * 3.32);
      back();
      flakes(WORLD.valley, time);
      if (!wide) garland(time, size.h * 0.01 + 74);
      const tilt = Math.sin(time * 1.7) * 0.5;
      c.save();
      c.translate(x, y);
      c.scale(u, u);
      ell(c, 0, FEET + 0.05, 3.9, 0.3);
      c.fillStyle = "rgba(20,10,40,0.25)";
      c.fill();
      drawYakLegs(c, {
        look: v.look,
        tilt,
        t: time,
        walk: 0.8
      });
      c.translate(0, 1.3);
      c.rotate(tilt * SWAY);
      c.translate(0, -1.3);
      drawYak(c, {
        look: v.look,
        t: time,
        mood: Math.abs(tilt) > 0.4 ? "scared" : "happy",
        strain: 0
      });
      rr(c, -3.8, -0.02, 7.6, 0.26, 0.09);
      paint(c, "#d89a5e", INK, 0.07);
      for (const [k, a, b, w = 1, h = 1] of [
        [
          "cheese",
          -2,
          0,
          2,
          1
        ],
        [
          "tea",
          -0.5,
          0
        ],
        [
          "salt",
          0.5,
          0
        ],
        [
          "bell",
          1.5,
          0
        ],
        [
          "wool",
          2.5,
          0
        ],
        [
          "tea",
          -1.5,
          1
        ],
        [
          "wool",
          -0.5,
          1
        ],
        [
          "cheese",
          0.5,
          1
        ],
        [
          "tea",
          1.5,
          1
        ],
        [
          "salt",
          -1,
          2
        ],
        [
          "goat",
          0,
          2
        ],
        [
          "balloon",
          1,
          2
        ]
      ]) {
        c.save();
        c.translate(a - 0.5 + b * tilt * 0.06, -b - 0.5 + Math.abs(Math.sin(time * 7 + a)) * -0.03);
        drawThing(c, k, w, h, time + a);
        c.restore();
      }
      c.restore();
      v.end(0);
    }
    return v.api({
      render,
      title,
      bump() {
        ouch = 1;
      },
      clear() {
        flying = [];
        steps = [];
        arms = 0;
        colX = 3;
      },
      toss(list, side) {
        for (const b of list) flying.push({
          x: b.x,
          y: -b.y,
          kind: b.kind,
          vx: (side || (Math.random() < 0.5 ? -1 : 1)) * (2 + Math.random() * 4),
          vy: -4 - Math.random() * 5,
          spin: (Math.random() - 0.5) * 9,
          age: 0
        });
      },
      icon: (kind) => v.icon((g) => DRAW[kind](g, {
        t: 0.4
      }), kind === "yeti" ? 3.6 : 1.3, kind === "yeti" ? 0.46 : 0.5),
      portrait(cv, look, time = 0, mood = "") {
        const big = cv.classList.contains("mirror");
        v.onCanvas(cv, (g) => {
          if (big) {
            const tr = TRAILS[look.trail] || TRAILS.snow;
            for (let i = 0; i < 12; i++) {
              const u = (time * 0.9 + i / 12) % 1;
              ell(g, -2.6 + rnd(i, 3) * 4 - u * 1.6, 3.2 - u * 0.7, 0.14 + u * 0.12);
              g.globalAlpha = 1 - u;
              g.fillStyle = tr[i % tr.length];
              g.fill();
            }
            g.globalAlpha = 1;
            drawYakLegs(g, {
              look,
              t: time,
              walk: 0.8
            });
            drawYak(g, {
              look,
              t: time,
              mood: "happy"
            });
          } else {
            g.save();
            g.translate(-3.25, -1.35);
            drawYak(g, {
              look,
              t: time,
              mood: mood === "sad" ? "dizzy" : mood || "happy"
            });
            g.restore();
            drawPatch(g, look);
          }
        }, big ? 5 : 3.1, big ? 0.32 : 0.56);
      },
      albumIcon: (cv, id, known) => v.album(cv, (g) => drawFind(g, id), known)
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/render/particles.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/audio/band.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/audio/music.js
  var TUNES = [
    [
      [
        0,
        69,
        2
      ],
      [
        2,
        72,
        2
      ],
      [
        4,
        74,
        3
      ],
      [
        7,
        72,
        1
      ],
      [
        8,
        69,
        2
      ],
      [
        10,
        67,
        2
      ],
      [
        12,
        64,
        4
      ],
      [
        16,
        67,
        2
      ],
      [
        18,
        69,
        2
      ],
      [
        20,
        72,
        4
      ],
      [
        24,
        74,
        2
      ],
      [
        26,
        76,
        5
      ],
      [
        32,
        79,
        3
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
        74,
        4
      ],
      [
        44,
        69,
        4
      ],
      [
        48,
        67,
        2
      ],
      [
        50,
        69,
        1
      ],
      [
        51,
        72,
        1
      ],
      [
        52,
        69,
        2
      ],
      [
        54,
        67,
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
        3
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
        72,
        4
      ],
      [
        12,
        74,
        3
      ],
      [
        16,
        76,
        2
      ],
      [
        18,
        79,
        2
      ],
      [
        20,
        81,
        4
      ],
      [
        24,
        79,
        2
      ],
      [
        26,
        76,
        4
      ],
      [
        32,
        74,
        1
      ],
      [
        33,
        76,
        1
      ],
      [
        34,
        74,
        2
      ],
      [
        36,
        72,
        2
      ],
      [
        38,
        69,
        2
      ],
      [
        40,
        67,
        5
      ],
      [
        48,
        69,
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
        72,
        1
      ],
      [
        55,
        69,
        1
      ],
      [
        56,
        69,
        6
      ]
    ]
  ].map(byStep);
  var ROOT = [
    45,
    41,
    43,
    45
  ];
  var CH = [
    [
      57,
      64,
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
      55,
      62,
      67,
      71
    ],
    [
      57,
      64,
      69,
      76
    ]
  ];
  var WORLDS2 = [
    {
      key: 0,
      tune: 0,
      bpm: 96
    },
    {
      key: 3,
      tune: 1,
      bpm: 100
    },
    {
      key: -2,
      tune: 0,
      bpm: 92
    },
    {
      key: 5,
      tune: 1,
      bpm: 98
    },
    {
      key: -5,
      tune: 0,
      bpm: 104
    }
  ];
  function createMusic(a) {
    return createBand(a, {
      bpm: (s2) => s2.scene === "play" ? WORLDS2[s2.world % 5].bpm + (s2.boss ? 14 : 0) : 84,
      filter: (s2) => s2.scene === "play" ? 5800 : s2.scene === "over" ? 800 : 3e3,
      play(st, t2, len, s2) {
        const o = a.nodes.musicFilter, bar2 = st >> 4, i = st & 15, w = WORLDS2[s2.world % 5], play2 = s2.scene === "play", k = play2 ? w.key : 0, ch = CH[bar2].map((m) => m + k), n = TUNES[play2 ? w.tune : 1].get(st);
        if (s2.scene === "over") {
          if (i === 0 && bar2 % 2 === 0) pad2(a, o, t2, ch.map((m) => m - 12), len * 30, 0.9);
          return;
        }
        if (i === 0) pad2(a, o, t2, ch.slice(0, 3), len * 15, play2 ? 0.35 : 0.5);
        if (i % 2 === 0) pluck(a, o, t2, ch[[
          0,
          2,
          1,
          3,
          2,
          1,
          3,
          2
        ][i / 2]] + (i % 8 === 6 ? 12 : 0), play2 ? 0.55 : 0.45, "triangle", 0.22);
        if (i === 0 || i === 8 || i === 11) bass(a, o, t2, ROOT[bar2] + k - 12 + (i === 11 ? 7 : 0), len * (i ? 2.5 : 5), play2 ? 0.95 : 0.5, 0.14);
        if (n) {
          if (play2) lead(a, o, a.nodes.delaySend, t2, n[0] + k, len * n[1] * 0.95, 0.75, "sine");
          else pluck(a, o, t2, n[0], 0.6, "sine", 0.6);
        }
        if (i === 0 && bar2 % 2 === 0) for (const m of [
          88,
          95
        ]) pluck(a, o, t2, m + k, 0.16, "sine", 1.4);
        if (!play2) return;
        if (i === 0 || i === 6 || i === 8) kick(a, o, t2, i === 6 ? 0.35 : 0.6);
        if (i === 4 || i === 12) snare(a, o, t2, 0.13);
        if (i % 2 === 0) hat2(a, o, t2, i % 4 === 2 ? 0.13 : 0.06, false);
        if (i === 3 || i === 11 || i === 14) tone(a, o, t2, {
          type: "sine",
          from: i === 14 ? 330 : 247,
          to: 200,
          dur: 0.1,
          vol: 0.12
        });
        if (s2.boss) {
          if (i % 4 === 0 || i === 14) tone(a, o, t2, {
            type: "sine",
            from: 98,
            to: 50,
            dur: 0.26,
            vol: 0.32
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/audio/sfx-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/audio/sfx-action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/audio/sfx.js
  function createSfx(a) {
    const { go, T: T2, N: N2, arp, base } = actionKit(a), SC = [
      0,
      2,
      4,
      7,
      9
    ];
    return {
      ...base,
      slide: () => go("slide", 0.03, (o, t2) => T2(o, t2, {
        type: "triangle",
        from: 520,
        to: 620,
        dur: 0.035,
        vol: 0.08
      })),
      drop: () => go("drop", 0.05, (o, t2) => T2(o, t2, {
        type: "sine",
        from: 760,
        to: 300,
        dur: 0.12,
        vol: 0.14
      })),
      land: (kind, m) => go("land", 0.04, (o, t2) => {
        if (kind === "wool" || kind === "snow") N2(o, t2, {
          type: "lowpass",
          from: 900,
          to: 250,
          dur: 0.12,
          vol: 0.3
        });
        else if (kind === "bell") {
          kick(a, o, t2, 0.6);
          arp(o, t2, [
            81,
            88
          ], 0.02, "sine", 0.14, 0.5);
        } else if (kind === "salt") {
          kick(a, o, t2, 0.6);
          N2(o, t2, {
            type: "highpass",
            from: 3200,
            dur: 0.07,
            vol: 0.16
          });
        } else if (kind === "goat") {
          for (let i = 0; i < 5; i++) T2(o, t2 + i * 0.04, {
            type: "sawtooth",
            from: i % 2 ? 560 : 500,
            dur: 0.045,
            vol: 0.07
          });
        } else {
          T2(o, t2, {
            type: "triangle",
            from: 210,
            to: 105,
            dur: 0.1,
            vol: 0.28
          });
          N2(o, t2, {
            type: "lowpass",
            from: 1300,
            to: 400,
            dur: 0.06,
            vol: 0.2
          });
        }
        if (m > 3) kick(a, o, t2, 0.5);
      }),
      group: (n, chain) => go("group", 0.04, (o, t2) => {
        const m = SC[n % 5] + 12 * Math.min(1, Math.floor(n / 5) % 2);
        arp(o, t2, [
          72,
          76,
          79,
          84
        ].map((x) => x + m + (chain - 1) * 3), 0.045, "triangle", 0.2, 0.22);
        T2(o, t2 + 0.12, {
          type: "sine",
          from: 1900,
          to: 1300,
          dur: 0.18,
          vol: 0.09
        });
        T2(o, t2 + 0.2, {
          type: "sine",
          from: 2100,
          to: 1200,
          dur: 0.28,
          vol: 0.08
        });
      }),
      creak: () => go("creak", 0.5, (o, t2) => {
        for (let i = 0; i < 6; i++) T2(o, t2 + i * 0.05, {
          type: "sawtooth",
          from: 96 + i * 9,
          to: 88 + i * 9,
          dur: 0.05,
          vol: 0.12
        });
      }),
      crash: () => go("crash", 0.1, (o, t2) => {
        kick(a, o, t2, 1);
        for (let i = 0; i < 6; i++) {
          T2(o, t2 + i * 0.07, {
            type: "triangle",
            from: 320 - i * 25,
            to: 110,
            dur: 0.1,
            vol: 0.2
          });
          N2(o, t2 + i * 0.07, {
            type: "lowpass",
            from: 1700,
            to: 300,
            dur: 0.1,
            vol: 0.24
          });
        }
      }),
      hop: () => go("hop", 0.1, (o, t2) => T2(o, t2, {
        type: "sine",
        from: 420,
        to: 860,
        dur: 0.11,
        vol: 0.13
      })),
      swap: () => go("swap", 0.05, (o, t2) => arp(o, t2, [
        79,
        74,
        79
      ], 0.05, "triangle", 0.14, 0.12)),
      gust: () => go("gust", 0.2, (o, t2) => {
        N2(o, t2, {
          type: "bandpass",
          from: 380,
          to: 1300,
          dur: 0.6,
          vol: 0.4,
          q: 1.1
        });
        N2(o, t2 + 0.4, {
          type: "bandpass",
          from: 1300,
          to: 300,
          dur: 0.7,
          vol: 0.3,
          q: 1.1
        });
      }),
      roar: () => go("roar", 0.3, (o, t2) => {
        T2(o, t2, {
          type: "sawtooth",
          from: 130,
          to: 70,
          dur: 0.45,
          vol: 0.22
        });
        N2(o, t2, {
          type: "lowpass",
          from: 700,
          to: 250,
          dur: 0.4,
          vol: 0.25
        });
      }),
      calm: () => go("calm", 0.2, (o, t2) => arp(o, t2, [
        81,
        88,
        93
      ], 0.1, "sine", 0.16, 0.6))
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/input/input.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/ui/icons-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/ui/icons.js
  var K = "#2b1d3a";
  var s = `stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  var HEART = svg(`<path fill="#ff4a5f" ${s} d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/><path fill="#ffc0cc" d="M5 8a2.500 2.500 0 0 1 3-2.500c-1.500.6-1.800 1.600-1.600 3z"/>`);
  var ICONS = {
    ...kitIcons(K),
    heart: HEART,
    rival: svg(`<path fill="#f4e4c4" ${s} d="M7 8C5 3 6 1 7.500 1.500S10 5 10 6h4c0-1 1-4 2.500-4.500S19 3 17 8c2 3 2 7 0 11-1.500 3.500-8.500 3.500-10 0-2-4-2-8 0-11z"/><circle cx="9" cy="11" r="1.300" fill="${K}"/><circle cx="15" cy="11" r="1.300" fill="${K}"/><ellipse cx="12" cy="16.500" rx="3.600" ry="3" fill="#fff"/><path fill="none" ${s} d="M10.500 17.500c1 1 2 1 3 0M12 14.500v1.500"/><path fill="#e8384e" d="M7 8.500c3-2.500 7-2.500 10 0l-.5-2.500h-9z"/>`),
    wave: svg('<path fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" d="M2 20L9 6l4 7 3-4 6 11z"/>'),
    hooves: svg(`<path fill="#6e4a3a" ${s} d="M5 2h5v11H5zM14 2h5v11h-5z"/><path fill="#33243c" ${s} d="M3.500 13h7.500v5H3.500zM13 13h7.500v5H13z"/><path fill="none" stroke="#ff9a3a" stroke-width="2.200" stroke-linecap="round" d="M2 21.500h20"/>`),
    belt: svg(`<path fill="#ffbe2e" ${s} d="M4 6h16v13H4z"/><path fill="#c98a52" ${s} d="M1.500 10h21v5h-21z"/><path fill="#c0c8d8" ${s} d="M9 8.500h6v8H9z"/><path fill="none" ${s} d="M9 12.500h4"/>`),
    time: svg(`<path fill="#ffe6b0" ${s} d="M6 3h12c0 5-3.500 6-3.500 9s3.500 4 3.500 9H6c0-5 3.500-6 3.500-9S6 8 6 3z"/><path fill="#ff9a3a" d="M8.500 6.500h7c-.6 2-2.500 3-3.500 4.500-1-1.500-2.900-2.500-3.500-4.500zM8 19.500c.6-2.500 2.500-3.500 4-4.500 1.500 1 3.400 2 4 4.500z"/><path fill="none" ${s} d="M4.500 2.500h15M4.500 21.500h15"/>`),
    eagle: svg(`<path fill="#8a5636" ${s} d="M12 11C9 4 4 3 1 5c1 5 4 8 7 9l-1 6 5-2 5 2-1-6c3-1 6-4 7-9-3-2-8-1-11 6z"/><circle cx="12" cy="10" r="3.500" fill="#fff" ${s}/><path fill="#ffb52a" ${s} d="M10.800 10.500h2.400L12 13.500z"/>`),
    feather: svg(`<path fill="#bff0ff" ${s} d="M20.500 2.500C10 3 4 9 4.500 19c9 .5 16-6 16-16.500z"/><path fill="none" ${s} d="M2 22C7 15 11 11 16 7"/>`),
    blanket: svg(`<path fill="#e8384e" ${s} d="M3 4h18v14H3z"/><path fill="#ffd23f" d="M4 8h16v2.500H4zM4 13h16v2H4z"/><path fill="none" ${s} d="M5 18v3M9 18v3M13 18v3M17 18v3"/>`),
    tip: svg(`<path fill="#9a62ec" ${s} d="M7 8c-5 4-5.500 13 0 13.500h10c5.500-.5 5-9.500 0-13.500z"/><path fill="#cba6ff" ${s} d="M8 3l4 1.500L16 3l-1.500 5h-5z"/><circle cx="12" cy="15" r="4" fill="#ffd23f" ${s}/>`)
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/ui/meta-screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/ui/screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/ui/notices.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/ui/hud-base.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/ui/gauge.js
  var gauge = {
    html: '<div class="level"><b></b></div><div class="todo"><svg viewBox="0 0 24 24" fill="#ffbe2e" stroke="#2b1d3a" stroke-width="1.800" stroke-linejoin="round"><path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path fill="none" d="M3 7l9 4 9-4M12 11v10"/></svg><span></span></div><div class="tool swap" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/></svg><b></b></div>',
    frame(b, run) {
      const p = Math.round(Math.max(-1, Math.min(1, run.tilt)) * 50);
      b.set("level", p, () => {
        const e = b.$(".level");
        e.firstChild.style.left = 50 + p * 0.94 + "%";
        e.classList.toggle("bad", Math.abs(p) > 34);
      });
      b.set("todo", run.boss || !run.all ? -1 : run.order, (n) => {
        const e = b.$(".todo");
        e.style.visibility = n < 0 ? "hidden" : "";
        e.lastChild.textContent = n;
        if (n >= 0) b.pop(e);
      });
      b.set("swap", run.cards.blanket ? Math.max(0, run.cards.blanket - (run.swaps || 0)) : -1, (n) => {
        const e = b.$(".swap");
        e.hidden = n < 0;
        e.classList.toggle("empty", n < 1);
        e.lastChild.textContent = n;
      });
    }
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/ui/hud.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/core/run-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/core/sim.js
  var cl = (v, a, b) => Math.max(a, Math.min(b, v));
  function createRun(opts = {}) {
    const kit = createBase(opts, RUN, {
      start,
      tick,
      revive
    }), { run, rng, extra, emit, lv, add } = kit;
    let id = 1, count = 0;
    Object.assign(run, {
      boxes: [],
      item: null,
      next: null,
      col: 3,
      dropT: 0,
      thinkMax: 1,
      tilt: 0,
      lean: 0,
      torque: 0,
      slipT: 0,
      order: 0,
      all: 0,
      boss: null,
      wind: 0,
      eagles: [],
      busy: 0,
      high: 0,
      chain: 0
    });
    run.rows = () => GRID.h;
    run.limit = () => TILT.full(run.level) * (1 + 0.12 * lv("hooves")) * (run.tutorial && run.level === 1 ? 1.4 : 1);
    run.need = () => 3;
    run.weight = (b) => (b.kind === "balloon" ? -1.4 : b.kind === "goat" ? 1.2 : b.kind === "snow" ? 1.2 : GOODS[b.kind].m) * (b.w * b.h) * (1 - 0.12 * lv("feather"));
    function start(n) {
      const isBoss = n % WAVES.boss === 0, fresh = Object.keys(GUESTS).find((g) => GUESTS[g].from === n) || Object.keys(GOODS).find((g) => GOODS[g].from === n && n > 1);
      run.boxes = [];
      run.boss = null;
      run.wind = 0;
      run.eagles = [];
      run.order = run.all = Math.round(WAVES.orders(n) * (isBoss ? 0 : 1));
      run.slipT = 0;
      run.tilt = 0;
      count = 0;
      run.chain = 0;
      run.fresh = fresh;
      run.item = null;
      run.next = draw();
      run.next2 = draw();
      run.busy = 0.3;
      const rows = n < 3 ? 0 : n < 7 ? 1 : 2;
      for (let y = 0; y < rows; y++) for (let x = 0; x < GRID.w; x++) if (rng.next() < 0.75) {
        let k, t2 = 0;
        do
          k = pickKind();
        while (t2++ < 9 && neighbours(x, y, k));
        run.boxes.push(box(k, x, y));
      }
      settle(true);
      if (isBoss) {
        const hp = YETI.hp(n / WAVES.boss);
        run.boss = {
          kind: "yeti",
          hp,
          max: hp,
          t: 0,
          throwT: 4.5,
          side: 1,
          lit: 0
        };
        emit("bossin", {
          kind: "yeti"
        });
      }
      emit("wave", {
        n,
        boss: isBoss
      });
      if (fresh) emit("spawn", {
        kind: fresh
      });
    }
    const box = (kind, x, y, w = 1, h = 1) => ({
      id: id++,
      kind,
      x,
      y,
      w,
      h,
      fy: y,
      vy: 0,
      t: 0,
      still: true,
      sq: 0
    });
    const pickKind = () => {
      const K2 = WAVES.kinds(run.level), m = K2.length;
      return K2[Math.floor(rng.next() * m)];
    };
    const at = (x, y) => run.boxes.find((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
    const neighbours = (x, y, k) => [
      [
        1,
        0
      ],
      [
        -1,
        0
      ],
      [
        0,
        1
      ],
      [
        0,
        -1
      ]
    ].some(([a, b]) => at(x + a, y + b)?.kind === k);
    function draw() {
      count++;
      const n = run.level;
      let g = null;
      if (count === 2 && run.fresh) {
        if (GOODS[run.fresh]) return {
          kind: run.fresh,
          w: 1,
          h: 1
        };
        g = run.fresh;
      } else if (count > 2) {
        const q = rng.next() * 9;
        let s2 = 0;
        for (const k of Object.keys(GUESTS)) if (GUESTS[k].from <= n) {
          s2 += GUESTS[k].w;
          if (q < s2) {
            g = k;
            break;
          }
        }
      }
      if (g === "balloon" || g === "goat") return {
        kind: g,
        w: 1,
        h: 1
      };
      const kind = pickKind(), flat = rng.chance(0.6);
      return g === "long" ? {
        kind,
        w: flat ? 2 : 1,
        h: flat ? 1 : 2
      } : {
        kind,
        w: 1,
        h: 1
      };
    }
    const top = (x) => {
      let m = 0;
      for (const b of run.boxes) if (x >= b.x && x < b.x + b.w) m = Math.max(m, b.y + b.h);
      return m;
    };
    run.landing = (x, w = 1) => {
      let m = 0;
      for (let i = 0; i < w; i++) m = Math.max(m, top(x + i));
      return m;
    };
    run.height = () => {
      let m = 0;
      for (const b of run.boxes) m = Math.max(m, b.y + b.h);
      return m;
    };
    run.torqueOf = () => {
      let t2 = 0;
      for (const b of run.boxes) t2 += run.weight(b) * (b.x + b.w / 2 - GRID.w / 2);
      return t2 + run.wind;
    };
    run.move = (x) => {
      if (run.item) run.col = cl(Math.round(x), 0, GRID.w - run.item.w);
    };
    run.drop = () => {
      if (!run.item || run.busy > 0 || run.phase !== "fight") return false;
      const it = run.item, x = cl(run.col, 0, GRID.w - it.w), y = run.landing(x, it.w);
      const b = box(it.kind, x, y, it.w, it.h);
      b.fy = GRID.h + 0.8;
      b.still = false;
      run.boxes.push(b);
      run.item = null;
      run.chain = 0;
      emit("drop", {
        x: x + it.w / 2,
        kind: it.kind
      });
      return true;
    };
    run.swap = () => {
      if (!run.item || run.busy > 0 || run.phase !== "fight" || lv("blanket") <= (run.swaps || 0)) return false;
      const a = run.item;
      run.item = run.next;
      run.next = a;
      run.swaps = (run.swaps || 0) + 1;
      run.col = cl(run.col, 0, GRID.w - run.item.w);
      emit("swap", {});
      return true;
    };
    function tick(dt, phase) {
      let moving = false;
      for (const b of run.boxes) {
        b.t += dt;
        b.sq = Math.max(0, b.sq - dt * 4);
        if (b.fy > b.y) {
          b.still = false;
          moving = true;
          b.vy = Math.min(FALL.v * 1.6, b.vy + 60 * dt);
          b.fy = Math.max(b.y, b.fy - (4 + b.vy) * dt);
          if (b.fy === b.y) {
            b.still = true;
            b.vy = 0;
            b.sq = 1;
            emit("land", {
              x: b.x + b.w / 2,
              y: b.y,
              kind: b.kind,
              m: run.weight(b)
            });
          }
        }
      }
      for (const e of run.eagles) e.t += dt;
      run.eagles = run.eagles.filter((e) => e.t < 0.9);
      run.torque = run.torqueOf();
      const want = run.torque / run.limit();
      run.lean += ((want - run.tilt) * 26 - run.lean * 5.2) * dt;
      run.tilt = cl(run.tilt + run.lean * dt, -1.35, 1.35);
      if (phase !== "fight") return;
      run.busy = Math.max(0, run.busy - dt);
      run.wind *= Math.exp(-dt * 0.35);
      if (!moving) {
        if (matches()) {
          run.busy = 0.24;
          return;
        }
        if (settle()) return;
      }
      const over = Math.abs(want) >= 1;
      if (over && !moving) {
        if (run.slipT === 0) emit("tele", {
          side: Math.sign(want)
        });
        run.slipT += dt;
      } else run.slipT = Math.max(0, run.slipT - dt * 1.5);
      if (run.slipT > TILT.time + 0.35 * lv("belt")) {
        spill("tilt", Math.sign(want));
        if (run.phase !== "fight") return;
      }
      if (!moving && run.height() > GRID.h) {
        spill("high", 0);
        if (run.phase !== "fight") return;
      }
      if (run.boss) {
        yeti(dt);
      }
      if (run.phase !== "fight") return;
      if (!moving && (run.boss ? false : run.order <= 0)) {
        finish();
        return;
      }
      if (!run.item && run.busy <= 0 && !moving) {
        goats();
        run.item = run.next;
        run.next = run.next2;
        run.next2 = draw();
        run.col = cl(run.col, 0, GRID.w - run.item.w);
        run.thinkMax = WAVES.think(run.level) * (1 + 0.12 * lv("time")) * (run.tutorial && run.level === 1 ? 3 : 1);
        run.dropT = run.thinkMax;
        emit("next", {
          kind: run.item.kind
        });
      }
      if (run.item) {
        run.dropT -= dt;
        if (run.dropT <= 0) run.drop();
      }
    }
    function settle(quiet) {
      let any = false;
      const L = [
        ...run.boxes
      ].sort((a, b) => a.y - b.y);
      for (const b of L) {
        let m = 0;
        for (const o of L) if (o !== b && o.y + o.h <= b.y && o.x < b.x + b.w && b.x < o.x + o.w) m = Math.max(m, o.y + o.h);
        if (m < b.y) {
          b.y = m;
          any = true;
          if (quiet) b.fy = m;
          else b.still = false;
        }
      }
      return any;
    }
    function matches() {
      const seen = /* @__PURE__ */ new Set(), groups = [], touch = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && (a.y + a.h === b.y || b.y + b.h === a.y) || a.y < b.y + b.h && b.y < a.y + a.h && (a.x + a.w === b.x || b.x + b.w === a.x);
      for (const b of run.boxes) {
        if (seen.has(b.id) || !GOODS[b.kind]) continue;
        const g = [
          b
        ], q = [
          b
        ];
        seen.add(b.id);
        while (q.length) {
          const c = q.pop();
          for (const o of run.boxes) if (o.kind === b.kind && !seen.has(o.id) && touch(c, o)) {
            seen.add(o.id);
            g.push(o);
            q.push(o);
          }
        }
        if (g.length >= 3) groups.push(g);
      }
      if (!groups.length) return false;
      run.chain++;
      for (const g of groups) {
        const more = run.boxes.filter((o) => !g.includes(o) && (o.kind === "snow" || o.kind === "balloon") && g.some((b) => touch(b, o)));
        if (lv("eagle")) {
          const o = run.boxes.filter((o2) => !g.includes(o2) && !more.includes(o2) && GOODS[o2.kind] && g.some((b) => touch(b, o2))).sort((a, b) => run.weight(b) - run.weight(a)).slice(0, extra.next() < 0.34 * lv("eagle") ? 1 : 0);
          more.push(...o);
        }
        const all = [
          ...g,
          ...more
        ], combo = kit.bump(), pts = add((PTS.parcel * all.length + PTS.group * (g.length - 2)) * run.chain * kit.times() * (1 + 0.25 * lv("tip")));
        run.boxes = run.boxes.filter((b) => !all.includes(b));
        run.order = Math.max(0, run.order - all.length);
        run.stats.kos += all.length;
        run.stats.groups++;
        if (run.chain > 1) run.stats.chains++;
        const x = g.reduce((s2, b) => s2 + b.x + b.w / 2, 0) / g.length, y = g.reduce((s2, b) => s2 + b.y + b.h / 2, 0) / g.length;
        run.eagles.push({
          x,
          y,
          t: 0,
          kind: g[0].kind,
          n: all.length
        });
        emit("group", {
          x,
          y,
          kind: g[0].kind,
          n: all.length,
          pts,
          combo,
          chain: run.chain,
          boxes: all.map((b) => ({
            x: b.x + b.w / 2,
            y: b.y + b.h / 2,
            kind: b.kind
          }))
        });
        const q = extra.next();
        if (q < 0.06) kit.find(x, y);
        else if (q < 0.12) emit("star", {
          x,
          y,
          pts: add(PTS.item)
        });
        else if (q < 0.14 && run.hearts < 3 && kit.heal()) emit("heal", {
          x,
          y
        });
        if (run.boss) hitYeti(run.chain > 1 ? 2 : 1, x, y);
        if (run.phase !== "fight") return true;
      }
      return true;
    }
    function goats() {
      for (const b of run.boxes) if (b.kind === "goat" && !at(b.x, b.y + 1)) {
        const l = [
          b.x - 1,
          b.x + 1
        ].filter((x) => x >= 0 && x < GRID.w).map((x) => [
          x,
          run.landing(x)
        ]).filter(([, h]) => h <= b.y + 1).sort((p, q) => p[1] - q[1] || (b.id % 2 ? 1 : -1));
        if (l.length) {
          b.x = l[0][0];
          b.y = l[0][1];
          b.fy = b.y + 0.01;
          b.hop = 0;
          b.t = 0;
          emit("hop", {
            x: b.x + 0.5,
            y: b.y
          });
        }
      }
    }
    function spill(why, side) {
      const before = run.boxes.length, out = [];
      run.slipT = 0;
      run.item = run.item || null;
      if (why === "tilt") {
        const L = run.boxes.filter((b) => (b.x + b.w / 2 - GRID.w / 2) * side > 0.4);
        out.push(...L);
        run.boxes = run.boxes.filter((b) => !L.includes(b));
      } else {
        const L = run.boxes.filter((b) => b.y + b.h > 4);
        out.push(...L);
        run.boxes = run.boxes.filter((b) => !L.includes(b));
      }
      run.wind = 0;
      settle();
      emit("spill", {
        why,
        side,
        n: before - run.boxes.length,
        boxes: out.map((b) => ({
          x: b.x + b.w / 2,
          y: b.y + b.h / 2,
          kind: b.kind
        }))
      });
      kit.hurt({
        x: GRID.w / 2 + side * 2.5,
        y: 2,
        kind: why
      });
      run.busy = 0.8;
    }
    function yeti(dt) {
      const b = run.boss;
      b.t += dt;
      b.lit = Math.max(0, b.lit - dt);
      if ((b.throwT -= dt) > 0) {
        if (b.throwT < 1 && !b.told) {
          b.told = true;
          b.side = extra.next() < 0.5 ? -1 : 1;
          b.what = extra.next() < 0.45 ? "wind" : "snow";
          emit("aim", {
            side: b.side,
            what: b.what
          });
        }
        return;
      }
      b.told = false;
      b.throwT = Math.max(3.4, YETI.every - 0.25 * (run.level / 4));
      if (b.what === "wind") {
        run.wind += b.side * YETI.wind * (1 + 0.04 * run.level);
        emit("wind", {
          side: b.side
        });
        return;
      }
      const m = 1 + Math.floor(run.level / 8);
      for (let i = 0; i < Math.min(3, m); i++) {
        const x = b.side < 0 ? Math.floor(extra.next() * 3) : GRID.w - 1 - Math.floor(extra.next() * 3), y = run.landing(x), o = box("snow", x, y);
        o.fy = GRID.h + 1 + i;
        o.still = false;
        run.boxes.push(o);
      }
      emit("snow", {
        side: b.side
      });
    }
    function hitYeti(n, x, y) {
      const b = run.boss;
      b.hp -= n;
      b.lit = 0.3;
      emit("bosshit", {
        x,
        y,
        hp: Math.max(0, b.hp) / b.max
      });
      if (b.hp > 0) return;
      run.boss = null;
      run.wind = 0;
      run.stats.bosses++;
      emit("ko", {
        kind: "yeti",
        boss: true,
        x: GRID.w / 2,
        y: 6,
        combo: kit.bump(2),
        pts: add(PTS.boss)
      });
      kit.find(GRID.w / 2, 5);
      if (kit.heal()) emit("heal", {
        x: GRID.w / 2,
        y: 3
      });
    }
    function finish() {
      const calm = Math.abs(run.torque / run.limit());
      if (calm < 0.15) emit("calm", {
        x: GRID.w / 2,
        y: 3,
        pts: add(PTS.calm)
      });
      run.item = null;
      run.swaps = 0;
      kit.waveDone();
    }
    function revive() {
      run.boxes = run.boxes.filter((b) => b.y + b.h <= 2);
      run.wind = 0;
      run.slipT = 0;
      run.busy = 0.6;
      settle();
    }
    run.at = () => ({
      x: run.col + (run.item?.w || 1) / 2,
      y: GRID.h + 0.6
    });
    kit.begin();
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/core/bot.js
  var KIND = {
    good: {
      think: 0.75,
      err: 0.12,
      tilt: 1,
      next: 0.5
    },
    casual: {
      think: 1.35,
      err: 0.55,
      tilt: 0.7,
      next: 0
    },
    novice: {
      think: 1.9,
      err: 1.1,
      tilt: 0.35,
      next: 0
    },
    wild: {
      think: 0.8
    },
    idle: {}
  };
  var BOTS = Object.keys(KIND);
  var WANT = [
    "heart",
    "hooves",
    "time",
    "belt",
    "eagle",
    "feather",
    "blanket",
    "tip"
  ];
  function cluster(run, kind, x, y, w, h) {
    if (!GOODS[kind]) return 0;
    const touch = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && (a.y + a.h === b.y || b.y + b.h === a.y) || a.y < b.y + b.h && b.y < a.y + a.h && (a.x + a.w === b.x || b.x + b.w === a.x);
    const q = [
      {
        x,
        y,
        w,
        h
      }
    ], seen = /* @__PURE__ */ new Set();
    while (q.length) {
      const c = q.pop();
      for (const o of run.boxes) if (o.kind === kind && !seen.has(o) && touch(c, o)) {
        seen.add(o);
        q.push(o);
      }
    }
    return seen.size;
  }
  function rate(run, it, x, tilt = 1) {
    const y = run.landing(x, it.w), n = cluster(run, it.kind, x, y, it.w, it.h), m = run.weight(it), arm = x + it.w / 2 - GRID.w / 2, T2 = run.torque + (n >= 2 ? 0 : m * arm), L = run.limit();
    return (n >= 2 ? 5 + n : n * 1.6) - (y + it.h) * 0.34 - (y + it.h > GRID.h ? 20 : 0) - tilt * ((T2 / L) ** 2 * 5 + (Math.abs(T2) > L * 0.9 ? 8 : 0));
  }
  function createBot(kind = "good", seed = 1) {
    const K2 = KIND[kind] || KIND.good, rng = createRng(hashSeed(seed, kind));
    let item = null, wait = 0;
    return {
      kind,
      act(run, dt) {
        if (run.phase === "choose") {
          pickCard(run, WANT, kind === "good" || kind === "casual", rng);
          return;
        }
        if (kind === "idle" || !run.item) {
          item = null;
          return;
        }
        if (item !== run.item) {
          item = run.item;
          wait = K2.think * rng.range(0.7, 1.3);
          return;
        }
        if ((wait -= dt) > 0) return;
        if (kind === "wild") {
          run.move(Math.floor(rng.next() * GRID.w));
          run.drop();
          return;
        }
        let best = -1e9, col = 3;
        for (let x = 0; x <= GRID.w - item.w; x++) {
          let v = rate(run, item, x, K2.tilt) + rng.gauss() * K2.err * 1.6;
          if (K2.next && run.next) {
            let m = 0;
            for (let k = 0; k <= GRID.w - run.next.w; k++) if (run.next.kind === item.kind && Math.abs(k - x) <= 1) m = Math.max(m, 0.8);
            v += m * K2.next;
          }
          if (v > best) {
            best = v;
            col = x;
          }
        }
        run.move(col);
        run.drop();
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/meta/rivals.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/meta/ads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/flow.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/game.js
  var MID2 = GRID.w / 2;
  function createGame(env) {
    const { store, sfx, renderer, particles: P, hud } = env;
    return createFlow(env, (fx) => {
      let grab = null, told = {}, drops = 0, lastCol = 3;
      const mode = () => store.data.settings.controls;
      const common0 = createCommon(env, fx, {
        first: "none",
        me: () => ({
          x: MID2,
          y: -4.5
        }),
        colors: [
          "#ffffff",
          "#b4d6f4",
          "#ffd23f",
          "#e8384e"
        ]
      }), up = (e) => "y" in e ? {
        ...e,
        y: -e.y
      } : e;
      const aim = (run, p) => {
        if (run.item) {
          run.move(renderer.toWorld(p.x, p.y).x - run.item.w / 2);
          if (run.col !== lastCol) {
            lastCol = run.col;
            sfx.slide();
          }
        }
      };
      const drop = (run) => {
        if (run.drop()) drops++;
      };
      const onSwap = (p, run) => run.cards.blanket && p.x < 84 && p.y > renderer.size.h - 84;
      function handle(events, run) {
        for (const e0 of events) {
          const e = up(e0);
          if (e.type === "ko") sfx.roar();
          if (common0(e, run)) continue;
          switch (e.type) {
            case "next":
              lastCol = run.col;
              break;
            case "drop":
              sfx.drop();
              break;
            case "land":
              sfx.land(e.kind, e.m);
              if (e.m > 2.5) fx.shake(0.12);
              P.smoke(e.x, e.y, "rgba(255,255,255,0.8)", 3, 0.22, 1.6);
              break;
            case "group": {
              sfx.group(e.combo, e.chain);
              fx.vibrate(18);
              for (const b of e.boxes) P.crumbs(b.x, -b.y, [
                GOOD[b.kind]?.[1] || "#fff",
                GOOD[b.kind]?.[0] || "#d8ecff"
              ], 7, 5);
              common0.num(e, e.chain > 1 ? "#ffd23f" : "#fff", 0.7 + Math.min(0.4, e.n * 0.04));
              if (e.chain > 1) {
                P.text(e.x, e.y - 1.3, t("pop.chain", {
                  n: e.chain
                }), "#ffd23f", 0.75, 1.1);
                fx.shake(0.25);
              }
              if (e.combo && e.combo % 10 === 0) {
                P.text(MID2, -5.5, t("pop.combo", {
                  n: e.combo
                }), "#ffd23f", 0.85, 1.1);
                sfx.streak(e.combo);
              }
              break;
            }
            case "hop":
              sfx.hop();
              break;
            case "swap":
              sfx.swap();
              break;
            case "tele":
              sfx.creak();
              sfx.warn();
              if (store.data.best.level < 6) hud.hint(t(e.side > 0 ? "hint.right" : "hint.left"), 1.9);
              break;
            case "spill":
              sfx.crash();
              renderer.toss(e.boxes, e.side);
              if (e.why === "high") hud.hint(t("hint.high"), 2.4);
              break;
            case "aim":
              sfx.roar();
              if (e.what === "wind") hud.hint(t("hint.wind"), 1.6);
              break;
            case "wind":
              sfx.gust();
              fx.shake(0.4);
              for (let i = 0; i < 12; i++) P.smoke(MID2 - e.side * (3.5 - i * 0.5), -1 - i * 2.3 % 7, "#ffffff", 1, 0.4, 5);
              break;
            case "snow":
              sfx.drop();
              break;
            case "bosshit":
              sfx.boom(0.45);
              fx.shake(0.35);
              P.ring(MID2 + (run.boss?.side || 1) * 3.2, -5.6, "#fff", 1.6, 0.4);
              break;
            case "calm":
              sfx.calm();
              P.text(e.x, e.y - 2, t("pop.calm"), "#bff4ff", 0.7, 1.4);
              break;
            default:
          }
        }
      }
      return {
        start() {
          grab = null;
          told = {};
          drops = 0;
          lastCol = 3;
          renderer.clear();
          P.setTurned(false);
        },
        handle,
        update(run, dt) {
          const first = run.tutorial && run.level === 1, z = renderer.size;
          if (first && run.item && drops < 3 && !grab) {
            const u = run.t * 0.5 % 1, goal = [
              3,
              2,
              4
            ][drops], x = 1 + (goal + 0.5 - 1) * Math.min(1, u * 1.6), q = renderer.toScreen(x, -GRID.h * 0.45);
            hud.hand("point", q.x, Math.min(q.y, z.h - 90), t("tut." + mode()));
          } else hud.hand(null);
          if (first && drops >= 1 && !told.three) {
            told.three = 1;
            hud.hint(t("hint.three"), 5);
          }
          if (first && run.stats.groups >= 1 && !told.mid) {
            told.mid = 1;
            hud.hint(t("hint.middle"), 5);
          }
          if (first && run.stats.groups >= 2 && !told.todo) {
            told.todo = 1;
            hud.hint(t("hint.todo"), 4);
          }
        },
        draw(run, o) {
          renderer.render(run, o);
        },
        pointer(type, p, run) {
          if (type === "hover") {
            if (mode() === "drag") aim(run, p);
            return;
          }
          if (type === "cancel") {
            grab = null;
            return;
          }
          if (type === "down") {
            if (onSwap(p, run)) {
              run.swap();
              return;
            }
            grab = {
              item: run.item
            };
            aim(run, p);
            if (mode() === "tap") {
              drop(run);
              grab = null;
            }
            return;
          }
          if (!grab) return;
          if (type === "move") {
            aim(run, p);
            return;
          }
          aim(run, p);
          if (grab.item === run.item) drop(run);
          grab = null;
        },
        key(name, down, run) {
          if (name === "left" || name === "right") {
            if (down) {
              run.move(run.col + (name === "left" ? -1 : 1));
              if (run.col !== lastCol) {
                lastCol = run.col;
                sfx.slide();
              }
            }
            return true;
          }
          if (name === "fire" || name === "down") {
            if (down) drop(run);
            return true;
          }
          if (name === "up" || name === "x") {
            if (down) run.swap();
            return true;
          }
          return false;
        },
        cancel() {
          grab = null;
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
          "tip.middle",
          "tip.chain",
          "tip.heavy"
        ][run.seed % 3]
      };
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/YAKPACKER/src/main.js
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
