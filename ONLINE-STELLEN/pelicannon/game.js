// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/meta/common.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/meta/content.js
  var GAME = {
    id: "pelicannon",
    name: "PELICANNON",
    logo: [
      "PELI",
      "CANNON"
    ]
  };
  var CONTROL_MODES = [
    "drag",
    "hold"
  ];
  var SETTINGS = {};
  var SETTING_TOGGLES = [];
  var WORLDS = [
    "bay",
    "lighthouse",
    "icebergs",
    "sunset",
    "night"
  ];
  var LEVELS_PER_WORLD = 4;
  var ITEMS = [
    ...items("coat", {
      white: "common",
      sand: "common",
      slate: "common",
      rose: "rare",
      mint: "rare",
      sky: "rare",
      zebra: "epic",
      tropic: "epic",
      gold: "legendary"
    }),
    ...items("hat", {
      none: "common",
      cap: "common",
      beanie: "common",
      straw: "rare",
      helmet: "rare",
      phones: "rare",
      pirate: "epic",
      propeller: "epic",
      crown: "legendary"
    }),
    ...items("scarf", {
      red: "common",
      navy: "common",
      stripes: "rare",
      lime: "rare",
      royal: "epic"
    }),
    ...nationItems("scarf"),
    ...items("trail", {
      smoke: "common",
      bubble: "common",
      mint: "rare",
      candy: "rare",
      star: "epic",
      rainbow: "legendary"
    })
  ];
  var DEFAULTS = {
    coat: "coat_white",
    hat: "hat_none",
    scarf: "scarf_red",
    trail: "trail_smoke"
  };
  var TRAILS = {
    smoke: [
      "#ffffff",
      "#e8e2d0"
    ],
    bubble: [
      "#6ad4ff",
      "#ffffff"
    ],
    mint: [
      "#7dffc0",
      "#eafff4"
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
    "scarf_navy",
    "coat_sand",
    "trail_bubble",
    "scarf_de",
    "hat_beanie",
    "coat_slate",
    "hat_straw",
    "trail_mint",
    "scarf_at",
    "coat_rose",
    "hat_helmet",
    "scarf_ch",
    "scarf_stripes",
    "coat_mint",
    "hat_phones",
    "trail_candy",
    "scarf_fr",
    "coat_sky",
    "scarf_lime",
    "hat_pirate",
    "coat_zebra",
    "scarf_royal",
    "trail_star",
    "hat_propeller",
    "coat_tropic",
    "trail_rainbow",
    "coat_gold",
    "hat_crown"
  ];
  var ALBUM = [
    {
      title: "world.0",
      items: [
        "sardine",
        "boot",
        "crab",
        "goldfish"
      ]
    },
    {
      title: "world.1",
      items: [
        "lantern",
        "bottle",
        "octopus",
        "pearl"
      ]
    },
    {
      title: "world.2",
      items: [
        "shrimp",
        "mitten",
        "seahorse",
        "icegem"
      ]
    },
    {
      title: "world.3",
      items: [
        "starfish",
        "surfboard",
        "turtle",
        "swordfish"
      ]
    },
    {
      title: "world.4",
      items: [
        "jellylamp",
        "anchor",
        "moonfish",
        "submarine"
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
      base: 3,
      per: 0.5,
      coins: 100,
      xp: 90,
      max: true
    },
    {
      id: "combo",
      base: 10,
      per: 1,
      coins: 90,
      xp: 80,
      max: true
    },
    {
      id: "fish",
      base: 40,
      per: 5,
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
      id: "dives",
      base: 10,
      per: 1,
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
      20,
      60
    ]),
    {
      id: "fish500",
      test: (s2) => stat(s2, "fish") >= 500,
      xp: 200
    },
    {
      id: "dives200",
      test: (s2) => stat(s2, "dives") >= 200,
      xp: 250
    }
  ];
  var RIVALS = [
    {
      id: "one",
      score: 4e3,
      levels: 4,
      coins: 150
    },
    {
      id: "two",
      score: 16e3,
      levels: 8,
      coins: 350
    },
    {
      id: "three",
      score: 6e4,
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/meta/cosmetics.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/meta/save.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/i18n/kit-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/i18n/more-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/i18n/de.js
  var de_default = {
    ...more_de_default,
    "title.first": "Fische fangen \u2013 Fische feuern!",
    "title.keys": "Pfeiltasten oder mit der Maus ziehen",
    "set.c.drag": "Ziehen",
    "set.c.hold": "Halten",
    "set.c.note.drag": "Zieh irgendwo auf dem Bild, der Pelikan fliegt mit.",
    "set.c.note.hold": "Finger drauf: tauchen. Loslassen: steigen.",
    "card.beak": "Gr\xF6\xDFerer Schnabel",
    "card.beak.t": "Es passen 3 Fische mehr hinein.",
    "card.rate": "Schnellfeuer",
    "card.rate.t": "Pelle spuckt schneller.",
    "card.power": "Dicke Brocken",
    "card.power.t": "Jeder Fisch trifft h\xE4rter.",
    "card.homing": "Sp\xFCrnase",
    "card.homing.t": "Fische biegen zu den M\xF6wen ab.",
    "card.twin": "Doppelschuss",
    "card.twin.t": "Ein Fisch, zwei Geschosse.",
    "card.magnet": "Fischmagnet",
    "card.magnet.t": "Fische schwimmen in den Schnabel.",
    "card.armor": "Fliegerweste",
    "card.armor.t": "F\xE4ngt in jeder Welle einen Treffer ab.",
    "card.splash": "Spritzstart",
    "card.splash.t": "Beim Auftauchen fliegen Wassertropfen hoch.",
    "offer.title.shot": "ABGEST\xDCRZT!",
    "offer.text": "Weiter mit 2 Herzen und vollem Schnabel.",
    "offer.yes": "Weiterfliegen",
    "over.shot": "ABGEST\xDCRZT!",
    "over.kos": "Absch\xFCsse",
    "daily.title": "Flug des Tages",
    "rival.name": "Baron von M\xF6w",
    "rival.short": "Baron",
    "rival.one": "Flugsch\xFCler",
    "rival.two": "Hauptmann",
    "rival.three": "Schrecken der L\xFCfte",
    "rival.starts": "Der Baron wirft den Motor an",
    "rival.out": "{r} ist bei {n} notgewassert!",
    "rival.next": "Als N\xE4chstes: {x} mit {n}",
    "ban.rival": "BARON BESIEGT!",
    "world.0": "Goldene Bucht",
    "world.1": "Leuchtturm",
    "world.2": "Eisberge",
    "world.3": "Abendrot",
    "world.4": "Mondnacht",
    "album.sardine": "Sardinendose",
    "album.boot": "Alter Stiefel",
    "album.crab": "Krabbe",
    "album.goldfish": "Goldfisch",
    "album.lantern": "Laterne",
    "album.bottle": "Flaschenpost",
    "album.octopus": "Krake",
    "album.pearl": "Perle",
    "album.shrimp": "Garnele",
    "album.mitten": "F\xE4ustling",
    "album.seahorse": "Seepferdchen",
    "album.icegem": "Eiskristall",
    "album.starfish": "Seestern",
    "album.surfboard": "Surfbrett",
    "album.turtle": "Schildkr\xF6te",
    "album.swordfish": "Schwertfisch",
    "album.jellylamp": "Leuchtqualle",
    "album.anchor": "Anker",
    "album.moonfish": "Mondfisch",
    "album.submarine": "U-Boot",
    "slot.coat": "Federn",
    "slot.scarf": "Schal",
    "slot.trail": "Flugspur",
    "item.coat_white": "Wei\xDF",
    "item.coat_sand": "Sand",
    "item.coat_slate": "Schiefer",
    "item.coat_rose": "Rosa",
    "item.coat_mint": "Minze",
    "item.coat_sky": "Himmel",
    "item.coat_zebra": "Zebra",
    "item.coat_tropic": "Papagei",
    "item.coat_gold": "Gold",
    "item.scarf_red": "Rot",
    "item.scarf_navy": "Marine",
    "item.scarf_stripes": "Streifen",
    "item.scarf_lime": "Limette",
    "item.scarf_royal": "K\xF6niglich",
    "item.trail_smoke": "W\xF6lkchen",
    "item.trail_bubble": "Blasen",
    "item.trail_mint": "Minze",
    "item.trail_candy": "Bonbon",
    "item.trail_star": "Sternenstaub",
    "item.trail_rainbow": "Regenbogen",
    "task.kos": "Triff {n} Flieger",
    "task.fish": "Fang {n} Fische",
    "task.dives": "Tauch {n}-mal",
    "task.bosses": "Besiege den Baron {n}-mal",
    "ach.kos100": "100 Flieger getroffen",
    "ach.kos1000": "1.000 Flieger getroffen",
    "ach.kos5000": "5.000 Flieger getroffen",
    "ach.combo1": "20er-Serie",
    "ach.combo2": "60er-Serie",
    "ach.boss1": "Baron besiegt",
    "ach.boss25": "Baron 25-mal besiegt",
    "ach.fish500": "500 Fische gefangen",
    "ach.dives200": "200-mal getaucht",
    "ban.boss": "BARON VON M\xD6W!",
    "ban.bossdown": "BRUCHLANDUNG!",
    "pop.block": "ABGEFANGEN!",
    "pop.heart": "+1 Herz",
    "pop.air": "Luft holen!",
    "pop.puffer": "Kugelfisch!",
    "pop.sword": "Schwertfisch!",
    "tut.drag": "Zieh nach unten ins Wasser!",
    "tut.hold": "Halten: ins Wasser tauchen!",
    "hint.fire": "Flieg auf die H\xF6he der M\xF6wen, Pelle feuert von selbst.",
    "hint.empty": "Schnabel leer: ab ins Wasser!",
    "hint.sea": "Unter Wasser trifft dich kein Schuss.",
    "new.balloon": "Bomben-Ballon",
    "new.balloon.t": "Wirft Bomben. Du kannst sie abschie\xDFen.",
    "new.rocket": "Rakete",
    "new.rocket.t": "Weg vom roten Streifen!",
    "new.diver": "Sturzm\xF6we",
    "new.diver.t": "Zielt erst, dann schie\xDFt sie los.",
    "new.blimp": "Luftschiff",
    "new.blimp.t": "Z\xE4h, feuert drei Kugeln auf einmal.",
    "new.baron": "Baron von M\xF6w",
    "new.baron.t": "Tauch vor seinen Salven unter!",
    "new.jelly": "Qualle",
    "new.jelly.t": "Unter Wasser: nicht ber\xFChren!",
    "new.puffer": "Kugelfisch",
    "new.puffer.t": "Explodiert beim Treffer.",
    "new.sword": "Schwertfisch",
    "new.sword.t": "Fliegt durch alle hindurch.",
    "tip.sea": "Tipp: Kommt eine Salve, tauch einfach ab. Das Wasser sch\xFCtzt dich.",
    "tip.special": "Tipp: Leuchtende Fische sind besonders. Hol sie dir zuerst!",
    "tip.bomb": "Tipp: Bomben kannst du abschie\xDFen, das gibt sogar Punkte."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/i18n/kit-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/i18n/more-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/i18n/en.js
  var en_default = {
    ...more_en_default,
    "title.first": "Catch fish \u2013 fire fish!",
    "title.keys": "Arrow keys or drag with the mouse",
    "set.c.drag": "Drag",
    "set.c.hold": "Hold",
    "set.c.note.drag": "Drag anywhere on the screen, the pelican flies along.",
    "set.c.note.hold": "Finger down: dive. Let go: climb.",
    "card.beak": "Bigger beak",
    "card.beak.t": "Room for 3 more fish.",
    "card.rate": "Rapid fire",
    "card.rate.t": "Pelle spits faster.",
    "card.power": "Big chunks",
    "card.power.t": "Every fish hits harder.",
    "card.homing": "Good nose",
    "card.homing.t": "Fish bend towards the gulls.",
    "card.twin": "Double shot",
    "card.twin.t": "One fish, two shots.",
    "card.magnet": "Fish magnet",
    "card.magnet.t": "Fish swim into the beak.",
    "card.armor": "Flying vest",
    "card.armor.t": "Catches one hit in every wave.",
    "card.splash": "Splash start",
    "card.splash.t": "Drops shoot up when you surface.",
    "offer.title.shot": "CRASHED!",
    "offer.text": "Go on with 2 hearts and a full beak.",
    "offer.yes": "Keep flying",
    "over.shot": "CRASHED!",
    "over.kos": "Hits",
    "daily.title": "Flight of the day",
    "rival.name": "Baron von Gull",
    "rival.short": "Baron",
    "rival.one": "Student pilot",
    "rival.two": "Captain",
    "rival.three": "Terror of the skies",
    "rival.starts": "The Baron starts the engine",
    "rival.out": "{r} splashed down at {n}!",
    "rival.next": "Next: {x} with {n}",
    "ban.rival": "BARON BEATEN!",
    "world.0": "Golden Bay",
    "world.1": "Lighthouse",
    "world.2": "Icebergs",
    "world.3": "Sunset",
    "world.4": "Moonlit Night",
    "album.sardine": "Sardine tin",
    "album.boot": "Old boot",
    "album.crab": "Crab",
    "album.goldfish": "Goldfish",
    "album.lantern": "Lantern",
    "album.bottle": "Message in a bottle",
    "album.octopus": "Octopus",
    "album.pearl": "Pearl",
    "album.shrimp": "Shrimp",
    "album.mitten": "Mitten",
    "album.seahorse": "Seahorse",
    "album.icegem": "Ice crystal",
    "album.starfish": "Starfish",
    "album.surfboard": "Surfboard",
    "album.turtle": "Turtle",
    "album.swordfish": "Swordfish",
    "album.jellylamp": "Glow jelly",
    "album.anchor": "Anchor",
    "album.moonfish": "Moonfish",
    "album.submarine": "Submarine",
    "slot.coat": "Feathers",
    "slot.scarf": "Scarf",
    "slot.trail": "Trail",
    "item.coat_white": "White",
    "item.coat_sand": "Sand",
    "item.coat_slate": "Slate",
    "item.coat_rose": "Rose",
    "item.coat_mint": "Mint",
    "item.coat_sky": "Sky",
    "item.coat_zebra": "Zebra",
    "item.coat_tropic": "Parrot",
    "item.coat_gold": "Gold",
    "item.scarf_red": "Red",
    "item.scarf_navy": "Navy",
    "item.scarf_stripes": "Stripes",
    "item.scarf_lime": "Lime",
    "item.scarf_royal": "Royal",
    "item.trail_smoke": "Puffs",
    "item.trail_bubble": "Bubbles",
    "item.trail_mint": "Mint",
    "item.trail_candy": "Candy",
    "item.trail_star": "Stardust",
    "item.trail_rainbow": "Rainbow",
    "task.kos": "Hit {n} flyers",
    "task.fish": "Catch {n} fish",
    "task.dives": "Dive {n} times",
    "task.bosses": "Beat the Baron {n} times",
    "ach.kos100": "100 flyers hit",
    "ach.kos1000": "1,000 flyers hit",
    "ach.kos5000": "5,000 flyers hit",
    "ach.combo1": "Streak of 20",
    "ach.combo2": "Streak of 60",
    "ach.boss1": "Beat the Baron",
    "ach.boss25": "Beat the Baron 25 times",
    "ach.fish500": "500 fish caught",
    "ach.dives200": "200 dives",
    "ban.boss": "BARON VON GULL!",
    "ban.bossdown": "CRASH LANDING!",
    "pop.block": "CAUGHT IT!",
    "pop.heart": "+1 heart",
    "pop.air": "Up for air!",
    "pop.puffer": "Puffer fish!",
    "pop.sword": "Swordfish!",
    "tut.drag": "Drag down into the water!",
    "tut.hold": "Hold: dive into the water!",
    "hint.fire": "Fly level with the gulls, Pelle fires by himself.",
    "hint.empty": "Beak empty: back into the water!",
    "hint.sea": "No shot can hit you under water.",
    "new.balloon": "Bomb balloon",
    "new.balloon.t": "Drops bombs. You can shoot them down.",
    "new.rocket": "Rocket",
    "new.rocket.t": "Get away from the red line!",
    "new.diver": "Dive gull",
    "new.diver.t": "Takes aim, then shoots forward.",
    "new.blimp": "Airship",
    "new.blimp.t": "Tough, fires three balls at once.",
    "new.baron": "Baron von Gull",
    "new.baron.t": "Dive below his volleys!",
    "new.jelly": "Jellyfish",
    "new.jelly.t": "Under water: do not touch!",
    "new.puffer": "Puffer fish",
    "new.puffer.t": "Explodes when it hits.",
    "new.sword": "Swordfish",
    "new.sword.t": "Flies right through everybody.",
    "tip.sea": "Tip: When a volley comes, just dive. The water protects you.",
    "tip.special": "Tip: Glowing fish are special. Get them first!",
    "tip.bomb": "Tip: You can shoot bombs down and even get points."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/core/data.js
  var SEA = {
    w: 10,
    top: -9.4,
    floor: 2.05,
    left: 0.8,
    right: 6.2
  };
  var PEL = {
    r: 0.42,
    v: 9.5,
    acc: 60,
    wet: 0.72,
    mag: 9,
    fire: 0.24,
    catch: 0.62,
    air: 2.2,
    rest: 0.45,
    x: 2.2,
    y: -4.5
  };
  var HOLD = {
    up: 15,
    down: 19,
    v: 6.4
  };
  var SHOT = {
    v: 13.5,
    r: 0.2,
    zone: 0.75
  };
  var FISH = {
    v: 1.5,
    every: 1.5,
    kinds: {
      fish: 1,
      puffer: 0.12,
      sword: 0.12
    },
    bomb: 1.55
  };
  var FOES = {
    gull: {
      r: 0.36,
      v: 2.3,
      hp: 1,
      pts: 50,
      from: 1,
      cost: 1,
      group: 4
    },
    balloon: {
      r: 0.55,
      v: 1.05,
      hp: 2,
      pts: 110,
      from: 2,
      cost: 2,
      every: 2.3
    },
    rocket: {
      r: 0.3,
      v: 8.5,
      hp: 1,
      pts: 90,
      from: 3,
      cost: 1.2,
      warn: 0.95
    },
    diver: {
      r: 0.38,
      v: 2.2,
      hp: 1,
      pts: 130,
      from: 5,
      cost: 1.7,
      dash: 9.5,
      aim: 0.75
    },
    blimp: {
      r: 0.85,
      v: 0.75,
      hp: 6,
      pts: 260,
      from: 6,
      cost: 3.6,
      every: 2.5
    },
    baron: {
      r: 1.25,
      v: 1,
      hp: 20,
      pts: 1500,
      from: 99,
      cost: 0,
      every: 2.1,
      boss: true
    }
  };
  var KINDS = Object.keys(FOES);
  var JELLY = {
    from: 3,
    r: 0.36,
    v: 1,
    every: 5
  };
  var FIRE = {
    bomb: 4.4,
    fan: 3.4,
    r: 0.2
  };
  var BOSS = {
    hp: (k) => 14 + 9 * k + 2 * k * k,
    x: 7.9
  };
  var WAVES = {
    boss: 4,
    budget: (n) => 6 + 2.3 * (n - 1) + 0.12 * (n - 1) ** 2,
    gap: (n) => Math.max(0.3, 1.5 - 0.06 * n),
    crowd: (n) => 5 + 1.1 * n,
    speed: (n) => 0.85 + 0.035 * (n - 1) + 16e-4 * Math.max(0, n - 9) ** 2,
    hp: (n) => Math.floor(Math.max(0, n - 7) / 6)
  };
  var cardAfter = (n) => n === 1 || n % 2 === 0;
  var CARDS = {
    beak: {
      max: 4,
      by: 3
    },
    rate: {
      max: 4,
      by: 0.13
    },
    power: {
      max: 3,
      by: 1
    },
    homing: {
      max: 3,
      by: 1
    },
    twin: {
      max: 1
    },
    magnet: {
      max: 3,
      by: 0.35
    },
    armor: {
      max: 1,
      by: 1
    },
    splash: {
      max: 3,
      by: 2
    },
    heart: {
      max: 9
    }
  };
  var RUN = {
    hearts: 3,
    maxHearts: 5,
    safe: 1.6,
    reason: "shot",
    combo: {
      step: 6,
      time: 3.2
    },
    wave: 150,
    intro: 1.1,
    clear: 1.5,
    pay: {
      ko: 0.4,
      xp: 0.9
    },
    stats: {
      fish: 0,
      dives: 0
    },
    cards: CARDS,
    cardAfter
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/meta/progression.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/render/palette.js
  var INK = "#1d2a52";
  var WORLD = {
    bay: {
      sky: [
        "#f7e3b8",
        "#fbd49a",
        "#f8b878"
      ],
      sun: "#ef5b45",
      ray: "#fff1cf",
      cloud: [
        "#fffaf0",
        "#f3d9b4"
      ],
      hill: [
        "#d98a5e",
        "#2f6d80"
      ],
      sea: [
        "#2f9aa8",
        "#1f7690",
        "#174f74"
      ],
      foam: "#fff6e2"
    },
    lighthouse: {
      sky: [
        "#a8d8dc",
        "#cfe8d8",
        "#f6ecc4"
      ],
      sun: "#f6b73c",
      ray: "#c2e4dc",
      cloud: [
        "#ffffff",
        "#d3e6dc"
      ],
      hill: [
        "#5f9c8c",
        "#33685f"
      ],
      sea: [
        "#3a86b4",
        "#28619a",
        "#1c4378"
      ],
      foam: "#f4fbff"
    },
    icebergs: {
      sky: [
        "#c9d4f2",
        "#e3dcf2",
        "#fbdfe2"
      ],
      sun: "#ff8f8a",
      ray: "#dfe4fa",
      cloud: [
        "#ffffff",
        "#d6dcf2"
      ],
      hill: [
        "#e9f6ff",
        "#9cc8e6"
      ],
      sea: [
        "#4fb2cc",
        "#3585b6",
        "#275a96"
      ],
      foam: "#ffffff"
    },
    sunset: {
      sky: [
        "#5b3b78",
        "#c8506c",
        "#f79a54"
      ],
      sun: "#ffd45e",
      ray: "#d8606e",
      cloud: [
        "#ffc48a",
        "#e08a72"
      ],
      hill: [
        "#7c3a68",
        "#4c2a5c"
      ],
      sea: [
        "#8a4a86",
        "#633a7a",
        "#422a62"
      ],
      foam: "#ffd9b0"
    },
    night: {
      sky: [
        "#182456",
        "#243a78",
        "#40609c"
      ],
      sun: "#fbeec2",
      ray: "#22326c",
      cloud: [
        "#7c94cc",
        "#5a72b0"
      ],
      hill: [
        "#2a3c7a",
        "#1a2658"
      ],
      sea: [
        "#2a5a92",
        "#1e4278",
        "#152e5a"
      ],
      foam: "#cfe4ff"
    }
  };
  var COAT = {
    white: [
      "#fffdf6",
      "#d9dcea"
    ],
    sand: [
      "#f2d7a4",
      "#cfa368"
    ],
    slate: [
      "#9aa9c8",
      "#66749c"
    ],
    rose: [
      "#ffb4c4",
      "#e57c98"
    ],
    mint: [
      "#a8ecd0",
      "#5cbf9c"
    ],
    sky: [
      "#a4d8ff",
      "#5fa2e0"
    ],
    zebra: [
      "#ffffff",
      "#3a4268"
    ],
    tropic: [
      "#ffd84a",
      "#ff6a4a"
    ],
    gold: [
      "#ffd84a",
      "#d9921a"
    ]
  };
  var SCARF = {
    red: [
      "#e8402f"
    ],
    navy: [
      "#27407f"
    ],
    stripes: [
      "#ffffff",
      "#e8402f",
      "#ffffff",
      "#e8402f"
    ],
    lime: [
      "#a4d82f"
    ],
    royal: [
      "#7a3ad8",
      "#ffd23f",
      "#7a3ad8"
    ]
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/render/draw-kit.js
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
  var colsOf = (table, key) => NATIONS[key] ? NATIONS[key].slice(1) : table[key] || Object.values(table)[0];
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/render/figures.js
  function drawHero(c, { look = {}, t: t2 = 0, tilt = 0, wet = false, load = 1, open = 0, mood = "" }) {
    const [a, b] = COAT[look.coat] || COAT.white, zebra = look.coat === "zebra", body = zebra || look.coat === "tropic" ? a : grad(c, -0.35, 0.4, a, b), flap = Math.sin(t2 * (wet ? 5 : 11));
    c.save();
    c.rotate(tilt);
    const cols = colsOf(SCARF, look.scarf), w = Math.sin(t2 * 9) * 0.07, w2 = Math.sin(t2 * 9 + 1.4) * 0.1;
    c.beginPath();
    c.moveTo(0.14, -0.22);
    c.quadraticCurveTo(-0.3, -0.42 + w, -0.78, -0.26 + w2);
    c.lineTo(-0.74, -0.02 + w2);
    c.quadraticCurveTo(-0.3, -0.18 + w, 0.12, -0.02);
    c.closePath();
    c.save();
    c.clip();
    const n = cols.length;
    cols.forEach((k, i) => {
      c.fillStyle = k;
      c.fillRect(-0.85, -0.55 + i * 0.6 / n, 1.05, 0.6 / n + 0.02);
    });
    c.restore();
    paint(c, null);
    poly(c, [
      [
        -0.4,
        -0.06
      ],
      [
        -0.78,
        0.02
      ],
      [
        -0.7,
        0.16
      ],
      [
        -0.42,
        0.22
      ]
    ]);
    paint(c, b);
    for (const q of [
      0,
      1
    ]) {
      ell(c, -0.34 + q * 0.14, 0.33 + q * 0.03, 0.15, 0.06, 0.3);
      paint(c, "#f28a2a");
    }
    ell(c, -0.08, 0.06, 0.46, 0.31, -0.08);
    paint(c, body);
    if (zebra) {
      c.save();
      ell(c, -0.08, 0.06, 0.43, 0.28, -0.08);
      c.clip();
      for (let i = -3; i < 4; i++) {
        c.beginPath();
        c.moveTo(i * 0.16 - 0.1, -0.4);
        c.quadraticCurveTo(i * 0.16 + 0.08, 0.05, i * 0.16 - 0.06, 0.5);
        paint(c, null, b, 0.065);
      }
      c.restore();
    }
    if (look.coat === "tropic") {
      ell(c, -0.14, 0.16, 0.34, 0.17);
      c.fillStyle = b;
      c.fill();
      ell(c, -0.2, 0.22, 0.2, 0.08);
      c.fillStyle = "#3ab4d8";
      c.fill();
    }
    tube(c, [
      0.16,
      0.02,
      0.4,
      -0.1,
      0.24,
      -0.36
    ], 0.21, a);
    ell(c, 0.24, -0.42, 0.235, 0.22);
    paint(c, a);
    c.save();
    c.translate(0.4, -0.38);
    c.rotate(-open * 0.12);
    const s2 = 0.12 + load * 0.36;
    c.save();
    c.rotate(open * 0.3);
    c.beginPath();
    c.moveTo(-0.06, 0.02);
    c.quadraticCurveTo(0.08, s2 * 1.35 + 0.08, 0.42, s2 * 0.75 + 0.06);
    c.quadraticCurveTo(0.7, 0.18, 0.84, 0.05);
    c.closePath();
    paint(c, "#ffb43a");
    if (load > 0.3) {
      c.beginPath();
      c.moveTo(0.12, s2 * 0.62);
      c.quadraticCurveTo(0.24, s2 * 0.95, 0.4, s2 * 0.66);
      paint(c, null, "#e8862a", 0.045);
    }
    c.restore();
    c.beginPath();
    c.moveTo(-0.08, -0.08);
    c.quadraticCurveTo(0.4, -0.12, 0.88, 0);
    c.quadraticCurveTo(0.94, 0.08, 0.84, 0.1);
    c.quadraticCurveTo(0.4, 0.04, -0.08, 0.06);
    c.closePath();
    paint(c, "#ff8f2a");
    c.restore();
    c.beginPath();
    c.moveTo(0.04, -0.48);
    c.lineTo(0.36, -0.46);
    paint(c, null, INK, 0.12);
    if (mood === "dizzy") eyes(c, 0.31, -0.46, 0, 0.12, 0, "dizzy", t2, 1);
    else {
      ell(c, 0.32, -0.47, 0.135, 0.13);
      paint(c, "#bfeaf2");
      ell(c, 0.36, -0.46, 0.055);
      c.fillStyle = INK;
      c.fill();
      ell(c, 0.28, -0.52, 0.035, 0.025);
      c.fillStyle = "#fff";
      c.fill();
      if (mood === "happy") {
        c.beginPath();
        c.arc(0.33, -0.44, 0.07, Math.PI * 1.1, Math.PI * 1.9);
        c.fillStyle = "#bfeaf2";
        c.fill();
        paint(c, null, INK, 0.05);
      }
    }
    if (look.hat && look.hat !== "none") {
      c.save();
      c.translate(0.2, -0.61);
      c.rotate(-0.08);
      c.scale(0.7, 0.7);
      hat(c, look.hat, t2);
      c.restore();
    }
    c.save();
    c.translate(-0.06, -0.02);
    if (wet) {
      c.rotate(0.35 + flap * 0.15);
      c.scale(1, 0.75);
    } else c.scale(1, 0.2 + flap);
    c.beginPath();
    c.moveTo(0.16, 0.02);
    c.quadraticCurveTo(0.02, -0.72, -0.56, -0.74);
    c.quadraticCurveTo(-0.5, -0.5, -0.42, -0.42);
    c.quadraticCurveTo(-0.5, -0.32, -0.38, -0.22);
    c.quadraticCurveTo(-0.42, -0.08, -0.2, 0.05);
    c.closePath();
    c.restore();
    paint(c, zebra ? b : look.coat === "tropic" ? "#3ab4d8" : a);
    c.restore();
  }
  function gullBody(c, t2, col = "#fff", speed = 13) {
    const f = Math.sin(t2 * speed);
    poly(c, [
      [
        0.3,
        -0.02
      ],
      [
        0.6,
        -0.12
      ],
      [
        0.56,
        0.12
      ]
    ]);
    paint(c, "#c7cfe4");
    ell(c, 0.06, 0.04, 0.36, 0.23);
    paint(c, col);
    ell(c, -0.24, -0.1, 0.2, 0.19);
    paint(c, col);
    poly(c, [
      [
        -0.4,
        -0.12
      ],
      [
        -0.7,
        0
      ],
      [
        -0.4,
        0.04
      ]
    ]);
    paint(c, "#ffb43a");
    poly(c, [
      [
        -0.66,
        -0.03
      ],
      [
        -0.72,
        0.06
      ],
      [
        -0.6,
        0.03
      ]
    ]);
    paint(c, "#e8402f", INK, 0.03);
    return () => {
      c.save();
      c.translate(0.1, 0);
      c.scale(1, 0.22 + f);
      c.beginPath();
      c.moveTo(-0.16, 0.02);
      c.quadraticCurveTo(0, -0.6, 0.46, -0.62);
      c.quadraticCurveTo(0.34, -0.2, 0.18, 0.04);
      c.closePath();
      c.restore();
      paint(c, "#aab6d4");
    };
  }
  var DRAW = {
    gull(c, { t: t2, mood }) {
      const wing = gullBody(c, t2);
      eyes(c, -0.27, -0.12, 0, 0.09, Math.PI, mood || "angry", t2, 1);
      c.beginPath();
      c.arc(-0.22, -0.19, 0.19, Math.PI * 0.98, Math.PI * 1.98);
      c.closePath();
      paint(c, "#e8402f");
      wing();
    },
    balloon(c, { t: t2, wind = 0, hurt = 0 }) {
      for (const s2 of [
        -1,
        1
      ]) {
        c.beginPath();
        c.moveTo(s2 * 0.3, 0.16);
        c.lineTo(s2 * 0.17, 0.52);
        paint(c, null, INK, 0.035);
      }
      c.beginPath();
      c.arc(0, -0.2, 0.55, Math.PI * 0.82, Math.PI * 2.18);
      c.quadraticCurveTo(0.2, 0.34, 0, 0.34);
      c.quadraticCurveTo(-0.2, 0.34, -0.45, 0.12);
      c.closePath();
      c.save();
      c.clip();
      [
        "#e8402f",
        "#fff1cf",
        "#e8402f",
        "#fff1cf",
        "#e8402f"
      ].forEach((k, i) => {
        c.fillStyle = k;
        c.fillRect(-0.56 + i * 0.224, -0.8, 0.23, 1.2);
      });
      c.restore();
      paint(c, null);
      if (hurt) {
        rr(c, 0.1, -0.36, 0.22, 0.18, 0.04);
        paint(c, "#6ab4c4", INK, 0.04);
      }
      ell(c, 0, 0.48, 0.13, 0.13);
      paint(c, "#fff");
      eyes(c, -0.03, 0.46, 0, 0.065, Math.PI, "angry", t2, 1);
      rr(c, -0.22, 0.56, 0.44, 0.26, 0.05);
      paint(c, "#c98a4a");
      c.beginPath();
      c.moveTo(-0.2, 0.67);
      c.lineTo(0.2, 0.67);
      paint(c, null, INK, 0.03);
      if (wind > 0) {
        c.save();
        c.translate(-0.26, 0.62 + wind * 0.2);
        c.scale(0.8, 0.8);
        SHOT2.bomb(c, t2);
        c.restore();
      }
    },
    rocket(c, { t: t2 }) {
      const f = 0.3 + Math.sin(t2 * 40) * 0.1;
      poly(c, [
        [
          0.42,
          -0.1
        ],
        [
          0.48 + f,
          0
        ],
        [
          0.42,
          0.1
        ]
      ]);
      paint(c, "#ffd23f");
      for (const s2 of [
        -1,
        1
      ]) {
        poly(c, [
          [
            0.2,
            s2 * 0.12
          ],
          [
            0.5,
            s2 * 0.32
          ],
          [
            0.44,
            s2 * 0.08
          ]
        ]);
        paint(c, "#27407f");
      }
      c.beginPath();
      c.moveTo(-0.52, 0);
      c.quadraticCurveTo(-0.3, -0.2, 0, -0.18);
      c.lineTo(0.42, -0.15);
      c.lineTo(0.42, 0.15);
      c.lineTo(0, 0.18);
      c.quadraticCurveTo(-0.3, 0.2, -0.52, 0);
      c.closePath();
      paint(c, "#e8402f");
      rr(c, 0.1, -0.17, 0.12, 0.34, 0.01);
      c.fillStyle = "#fff1cf";
      c.fill();
      eyes(c, -0.18, -0.03, 0, 0.08, Math.PI, "angry", t2, 1);
      poly(c, [
        [
          -0.4,
          0.06
        ],
        [
          -0.28,
          0.15
        ],
        [
          -0.2,
          0.07
        ],
        [
          -0.1,
          0.15
        ],
        [
          0,
          0.07
        ]
      ], false);
      paint(c, null, "#fff", 0.035);
    },
    diver(c, { t: t2, mode, a = Math.PI }) {
      c.save();
      if (mode === "aim") c.translate(Math.sin(t2 * 50) * 0.03, 0);
      if (mode !== "go") {
        c.scale(-1, 1);
        c.rotate(Math.PI - a);
        c.scale(-1, 1);
      }
      const wing = gullBody(c, t2, "#5b6aa8", mode === "dash" ? 0 : 16);
      ell(c, -0.27, -0.12, 0.13, 0.12);
      paint(c, "#ffd23f");
      eyes(c, -0.28, -0.12, 0, 0.075, Math.PI, "angry", t2, 1);
      if (mode === "dash") {
        poly(c, [
          [
            -0.1,
            -0.12
          ],
          [
            0.62,
            -0.42
          ],
          [
            0.3,
            0.02
          ]
        ]);
        paint(c, "#33407e");
      } else wing();
      c.restore();
    },
    blimp(c, { t: t2, wind = 0, hurt = 0 }) {
      for (const s2 of [
        -1,
        1
      ]) {
        poly(c, [
          [
            0.7,
            s2 * 0.1
          ],
          [
            1.16,
            s2 * 0.52
          ],
          [
            1.08,
            s2 * 0.04
          ]
        ]);
        paint(c, "#e8402f");
      }
      const p = t2 * 30;
      ell(c, 1.2, 0, 0.05, 0.3 * Math.abs(Math.cos(p)) + 0.05);
      paint(c, "#fff1cf");
      rr(c, -0.42, 0.42, 0.72, 0.28, 0.1);
      paint(c, "#c98a4a");
      for (const x of [
        -0.28,
        -0.05,
        0.18
      ]) {
        ell(c, x, 0.56, 0.06);
        paint(c, wind > 0.3 ? "#ffd23f" : "#bfeaf2", INK, 0.035);
      }
      ell(c, 0, 0, 1.08, 0.52);
      paint(c, grad(c, -0.5, 0.5, "#7888c4", "#47549a"));
      c.save();
      ell(c, 0, 0, 1.04, 0.48);
      c.clip();
      c.fillStyle = "#fff1cf";
      c.fillRect(-0.1, -0.6, 0.3, 1.2);
      c.beginPath();
      c.moveTo(-0.62, 0.16);
      for (let i = 0; i < 6; i++) c.lineTo(-0.7 - 0.02 * i + i % 2 * 0.14, 0.12 + i * 0.05);
      c.restore();
      eyes(c, -0.68, -0.08, 0, 0.14, Math.PI, "angry", t2, 1);
      poly(c, [
        [
          -0.98,
          0.16
        ],
        [
          -0.82,
          0.28
        ],
        [
          -0.72,
          0.16
        ],
        [
          -0.6,
          0.3
        ],
        [
          -0.48,
          0.18
        ]
      ], false);
      paint(c, null, "#fff", 0.06);
      if (hurt > 0.4) {
        rr(c, 0.36, -0.3, 0.26, 0.2, 0.04);
        paint(c, "#fff1cf", INK, 0.04);
      }
    },
    // boss Baron von Möw in a red double-decker
    baron(c, { t: t2, wind = 0, hurt = 0 }) {
      const w = "#e8402f";
      poly(c, [
        [
          0.9,
          -0.12
        ],
        [
          1.5,
          -0.62
        ],
        [
          1.6,
          -0.06
        ],
        [
          1.3,
          0.16
        ]
      ]);
      paint(c, w, INK, 0.07);
      poly(c, [
        [
          0.95,
          0.06
        ],
        [
          1.72,
          0.02
        ],
        [
          1.6,
          0.2
        ],
        [
          1,
          0.24
        ]
      ]);
      paint(c, "#fff1cf", INK, 0.06);
      rr(c, -0.86, -0.92, 1.5, 0.17, 0.07);
      paint(c, w, INK, 0.07);
      for (const x of [
        -0.66,
        0.42
      ]) {
        c.beginPath();
        c.moveTo(x, -0.76);
        c.lineTo(x + 0.06, 0.36);
        paint(c, null, INK, 0.055);
      }
      ell(c, 0.02, -0.4, 0.33, 0.31);
      paint(c, "#fff", INK, 0.07);
      c.beginPath();
      c.arc(0.05, -0.46, 0.33, Math.PI * 0.92, Math.PI * 2.05);
      c.closePath();
      paint(c, "#7a4a30", INK, 0.06);
      poly(c, [
        [
          -0.24,
          -0.4
        ],
        [
          -0.66,
          -0.24
        ],
        [
          -0.24,
          -0.16
        ]
      ]);
      paint(c, "#ffb43a", INK, 0.06);
      eyes(c, -0.08, -0.42, 0, 0.13, Math.PI, "angry", t2, 1);
      ell(c, -0.09, -0.41, 0.17);
      paint(c, null, "#ffd23f", 0.045);
      c.beginPath();
      c.moveTo(0.06, -0.35);
      c.quadraticCurveTo(0.2, -0.2, 0.14, -0.06);
      paint(c, null, "#ffd23f", 0.03);
      curve(c, [
        -0.3,
        -0.2,
        -0.42,
        -0.02,
        -0.56,
        -0.1
      ]);
      paint(c, null, INK, 0.075);
      curve(c, [
        -0.3,
        -0.2,
        -0.2,
        -0,
        -0.06,
        -0.08
      ]);
      paint(c, null, INK, 0.075);
      const s2 = Math.sin(t2 * 9) * 0.1;
      tube(c, [
        0.24,
        -0.2,
        0.7,
        -0.4 + s2,
        1.12,
        -0.28 - s2
      ], 0.13, "#27407f");
      c.beginPath();
      c.moveTo(-1.06, -0.2);
      c.quadraticCurveTo(-1.2, 0.1, -1, 0.38);
      c.quadraticCurveTo(0.2, 0.56, 1.3, 0.14);
      c.lineTo(1.3, 0);
      c.quadraticCurveTo(0.4, -0.2, -1.06, -0.2);
      c.closePath();
      paint(c, w, INK, 0.08);
      ell(c, 0.55, 0.1, 0.18);
      paint(c, "#fff1cf", INK, 0.045);
      star(c, 0.55, 0.1, 0.11);
      c.fillStyle = "#27407f";
      c.fill();
      for (const s22 of [
        -0.05,
        0.14
      ]) {
        rr(c, -1.38 - wind * 0.06, s22, 0.36, 0.1, 0.03);
        paint(c, "#4a5a8a", INK, 0.045);
      }
      rr(c, -0.96, 0.4, 1.6, 0.17, 0.07);
      paint(c, w, INK, 0.07);
      for (const x of [
        -0.5,
        0.1
      ]) {
        c.beginPath();
        c.moveTo(x, 0.56);
        c.lineTo(x - 0.04, 0.78);
        paint(c, null, INK, 0.06);
        ell(c, x - 0.04, 0.84, 0.15);
        paint(c, "#4a5a8a", INK, 0.06);
      }
      ell(c, -1.16, 0.08, 0.1, 0.13);
      paint(c, "#ffd23f", INK, 0.05);
      c.globalAlpha = 0.75;
      ell(c, -1.24, 0.08, 0.07, 0.62);
      paint(c, "#c98a4a", INK, 0.04);
      c.globalAlpha = 1;
      if (hurt > 0.4) {
        rr(c, -0.5, 0.02, 0.3, 0.22, 0.04);
        paint(c, "#fff1cf", INK, 0.045);
      }
    }
  };
  var fishy = (c, t2, col, belly) => {
    const w = Math.sin(t2 * 14) * 0.09;
    poly(c, [
      [
        0.2,
        0
      ],
      [
        0.44,
        -0.17 + w
      ],
      [
        0.4,
        w
      ],
      [
        0.44,
        0.17 + w
      ]
    ]);
    paint(c, col);
    ell(c, 0, 0, 0.29, 0.165);
    paint(c, col);
    ell(c, -0.02, 0.06, 0.2, 0.07);
    c.fillStyle = belly;
    c.fill();
    ell(c, -0.15, -0.035, 0.05);
    c.fillStyle = "#fff";
    c.fill();
    ell(c, -0.165, -0.035, 0.028);
    c.fillStyle = INK;
    c.fill();
    poly(c, [
      [
        -0.02,
        -0.15
      ],
      [
        0.12,
        -0.28
      ],
      [
        0.14,
        -0.13
      ]
    ]);
    paint(c, col, INK, 0.04);
  };
  var SHOT2 = {
    fish: (c, t2) => fishy(c, t2, "#ff8f4a", "#ffd9a0"),
    puffer(c, t2) {
      star(c, 0, 0, 0.36, 12, 0.74, 0);
      paint(c, "#ffe14a", INK, 0.045);
      ell(c, 0, 0, 0.26);
      paint(c, "#ffd23f", INK, 0.045);
      eyes(c, -0.08, -0.05, 0.09, 0.065, Math.PI, "", t2);
      ell(c, -0.1, 0.1, 0.05, 0.035);
      c.fillStyle = INK;
      c.fill();
    },
    sword(c, t2) {
      c.beginPath();
      c.moveTo(-0.3, 0.02);
      c.lineTo(-0.78, -0.02);
      paint(c, null, INK, 0.11);
      c.beginPath();
      c.moveTo(-0.3, 0.02);
      c.lineTo(-0.76, -0.02);
      paint(c, null, "#fff", 0.045);
      fishy(c, t2, "#5a86d8", "#d4e6ff");
    },
    drop(c) {
      ell(c, 0, 0, 0.14);
      paint(c, "#7fe0f4", INK, 0.04);
      ell(c, -0.04, -0.05, 0.04);
      c.fillStyle = "#fff";
      c.fill();
    },
    ball(c) {
      ell(c, 0, 0, 0.21);
      paint(c, "#e8402f", INK, 0.06);
      ell(c, 0, 0, 0.1);
      c.fillStyle = "#ffe9a0";
      c.fill();
    },
    bomb(c, t2) {
      poly(c, [
        [
          -0.12,
          -0.18
        ],
        [
          -0.2,
          -0.38
        ],
        [
          0.2,
          -0.38
        ],
        [
          0.12,
          -0.18
        ]
      ]);
      paint(c, "#e8402f", INK, 0.045);
      ell(c, 0, 0.02, 0.2, 0.26);
      paint(c, "#3a4682", INK, 0.055);
      ell(c, -0.07, -0.06, 0.05, 0.08, 0.4);
      c.fillStyle = "#9fb0e4";
      c.fill();
    },
    jelly(c, t2) {
      const p = 1 + Math.sin(t2 * 5) * 0.08;
      for (let i = 0; i < 4; i++) {
        const x = -0.21 + i * 0.14, w = Math.sin(t2 * 5 + i) * 0.07;
        tube(c, [
          x,
          0.02,
          x + w,
          0.22,
          x - w,
          0.42
        ], 0.045, "#ff9ad8");
      }
      c.beginPath();
      c.arc(0, 0.02, 0.34 * p, Math.PI, 0);
      c.quadraticCurveTo(0.17, 0.12, 0, 0.04);
      c.quadraticCurveTo(-0.17, 0.12, -0.34 * p, 0.02);
      c.closePath();
      paint(c, "#ff6ac0");
      eyes(c, -0.04, -0.1, 0.1, 0.065, Math.PI, "angry", t2);
    }
  };
  var ITEM = {
    heart(c) {
      c.beginPath();
      c.moveTo(0, 0.3);
      c.bezierCurveTo(-0.55, -0.05, -0.32, -0.45, 0, -0.18);
      c.bezierCurveTo(0.32, -0.45, 0.55, -0.05, 0, 0.3);
      c.closePath();
      paint(c, "#ff4f6a");
      ell(c, -0.17, -0.14, 0.06, 0.04, -0.6);
      c.fillStyle = "#fff";
      c.fill();
    },
    star(c) {
      star(c, 0, 0, 0.36);
      paint(c, "#ffd23f");
    },
    find(c) {
      rr(c, -0.32, -0.12, 0.64, 0.4, 0.05);
      paint(c, "#c98a4a");
      c.beginPath();
      c.arc(0, -0.1, 0.32, Math.PI, 0);
      c.closePath();
      paint(c, "#e8a85a");
      rr(c, -0.08, -0.16, 0.16, 0.18, 0.03);
      paint(c, "#ffd23f", INK, 0.04);
    }
  };
  var W = "#ffffff";
  var G = "#ffd23f";
  var R = "#e8503f";
  var B = "#4a9ae0";
  var N = "#5fc07a";
  var O = "#ff9a3a";
  var V = "#9a7ae8";
  var P = "#ff8ac0";
  var S2 = "#c4c9e4";
  var M = "#c98a4a";
  var Y = "#fff0c0";
  var D = "#3a4682";
  var FINDS = {
    sardine: [
      [
        "r",
        -0.42,
        -0.2,
        0.84,
        0.44,
        0.1,
        S2
      ],
      [
        "r",
        -0.32,
        -0.12,
        0.64,
        0.28,
        0.06,
        D
      ],
      [
        "e",
        -0.02,
        -0.04,
        0.24,
        0.06,
        B
      ],
      [
        "e",
        -0.02,
        0.09,
        0.24,
        0.06,
        B
      ],
      [
        "k",
        [
          0.42,
          -0.2,
          0.52,
          -0.36,
          0.3,
          -0.36
        ],
        0.07,
        S2
      ]
    ],
    boot: [
      [
        "p",
        [
          [
            -0.24,
            -0.42
          ],
          [
            0.08,
            -0.42
          ],
          [
            0.1,
            0.02
          ],
          [
            0.4,
            0.14
          ],
          [
            0.42,
            0.34
          ],
          [
            -0.26,
            0.34
          ]
        ],
        M
      ],
      [
        "r",
        -0.28,
        0.3,
        0.72,
        0.12,
        0.03,
        D
      ],
      [
        "r",
        -0.28,
        -0.46,
        0.4,
        0.13,
        0.04,
        Y
      ]
    ],
    crab: [
      [
        "l",
        [
          -0.24,
          0,
          -0.44,
          -0.04,
          -0.4,
          -0.24
        ],
        0.08,
        R
      ],
      [
        "l",
        [
          0.24,
          0,
          0.44,
          -0.04,
          0.4,
          -0.24
        ],
        0.08,
        R
      ],
      [
        "e",
        -0.38,
        -0.3,
        0.12,
        0.12,
        R
      ],
      [
        "e",
        0.38,
        -0.3,
        0.12,
        0.12,
        R
      ],
      [
        "e",
        0,
        0.1,
        0.32,
        0.23,
        R
      ],
      [
        "e",
        -0.1,
        -0.1,
        0.075,
        0.075,
        W
      ],
      [
        "e",
        0.1,
        -0.1,
        0.075,
        0.075,
        W
      ],
      [
        "d",
        -0.1,
        -0.1,
        0.03
      ],
      [
        "d",
        0.1,
        -0.1,
        0.03
      ]
    ],
    goldfish: [
      [
        "p",
        [
          [
            0.14,
            0
          ],
          [
            0.46,
            -0.26
          ],
          [
            0.38,
            0
          ],
          [
            0.46,
            0.26
          ]
        ],
        O
      ],
      [
        "e",
        -0.06,
        0,
        0.32,
        0.24,
        G
      ],
      [
        "p",
        [
          [
            -0.1,
            -0.22
          ],
          [
            0.08,
            -0.4
          ],
          [
            0.12,
            -0.2
          ]
        ],
        O
      ],
      [
        "d",
        -0.22,
        -0.05,
        0.045
      ],
      [
        "h",
        -0.06,
        -0.12,
        0.06
      ]
    ],
    lantern: [
      [
        "k",
        [
          -0.2,
          -0.24,
          0,
          -0.56,
          0.2,
          -0.24
        ],
        0.06
      ],
      [
        "r",
        -0.24,
        -0.26,
        0.48,
        0.1,
        0.03,
        R
      ],
      [
        "r",
        -0.2,
        -0.16,
        0.4,
        0.42,
        0.06,
        Y
      ],
      [
        "e",
        0,
        0.08,
        0.08,
        0.13,
        O
      ],
      [
        "r",
        -0.26,
        0.26,
        0.52,
        0.13,
        0.03,
        R
      ]
    ],
    bottle: [
      [
        "p",
        [
          [
            -0.08,
            -0.44
          ],
          [
            0.08,
            -0.44
          ],
          [
            0.08,
            -0.22
          ],
          [
            0.22,
            -0.06
          ],
          [
            0.22,
            0.42
          ],
          [
            -0.22,
            0.42
          ],
          [
            -0.22,
            -0.06
          ],
          [
            -0.08,
            -0.22
          ]
        ],
        "#8ae0c0"
      ],
      [
        "r",
        -0.08,
        -0.52,
        0.16,
        0.12,
        0.02,
        M
      ],
      [
        "r",
        -0.13,
        0,
        0.26,
        0.32,
        0.03,
        Y
      ],
      [
        "k",
        [
          -0.07,
          0.1,
          0,
          0.06,
          0.07,
          0.1
        ],
        0.03
      ],
      [
        "k",
        [
          -0.07,
          0.2,
          0,
          0.16,
          0.07,
          0.2
        ],
        0.03
      ]
    ],
    octopus: [
      [
        "l",
        [
          -0.2,
          0.1,
          -0.44,
          0.2,
          -0.38,
          0.38
        ],
        0.1,
        V
      ],
      [
        "l",
        [
          0.2,
          0.1,
          0.44,
          0.2,
          0.38,
          0.38
        ],
        0.1,
        V
      ],
      [
        "l",
        [
          -0.1,
          0.16,
          -0.18,
          0.34,
          -0.12,
          0.44
        ],
        0.1,
        V
      ],
      [
        "l",
        [
          0.1,
          0.16,
          0.18,
          0.34,
          0.12,
          0.44
        ],
        0.1,
        V
      ],
      [
        "e",
        0,
        -0.12,
        0.3,
        0.33,
        V
      ],
      [
        "e",
        -0.1,
        -0.06,
        0.08,
        0.08,
        W
      ],
      [
        "e",
        0.1,
        -0.06,
        0.08,
        0.08,
        W
      ],
      [
        "d",
        -0.1,
        -0.06,
        0.035
      ],
      [
        "d",
        0.1,
        -0.06,
        0.035
      ]
    ],
    pearl: [
      [
        "e",
        0,
        0.14,
        0.44,
        0.24,
        P
      ],
      [
        "e",
        0,
        0,
        0.2,
        0.2,
        W
      ],
      [
        "h",
        -0.07,
        -0.07,
        0.06
      ],
      [
        "p",
        [
          [
            -0.44,
            0.1
          ],
          [
            -0.3,
            0.3
          ],
          [
            0,
            0.4
          ],
          [
            0.3,
            0.3
          ],
          [
            0.44,
            0.1
          ],
          [
            0,
            0.2
          ]
        ],
        "#ffb8d8"
      ]
    ],
    shrimp: [
      [
        "l",
        [
          -0.26,
          -0.22,
          0.34,
          -0.36,
          0.3,
          0.06,
          0.24,
          0.36,
          -0.12,
          0.3
        ],
        0.2,
        "#ff9a8a"
      ],
      [
        "k",
        [
          -0.3,
          -0.26,
          -0.46,
          -0.36,
          -0.44,
          -0.14
        ],
        0.035
      ],
      [
        "d",
        -0.18,
        -0.26,
        0.04
      ],
      [
        "p",
        [
          [
            -0.12,
            0.22
          ],
          [
            -0.36,
            0.16
          ],
          [
            -0.34,
            0.42
          ],
          [
            -0.12,
            0.38
          ]
        ],
        R
      ]
    ],
    mitten: [
      [
        "e",
        0.27,
        -0.02,
        0.1,
        0.16,
        B,
        0.6
      ],
      [
        "r",
        -0.24,
        -0.42,
        0.44,
        0.66,
        0.2,
        B
      ],
      [
        "r",
        -0.27,
        0.18,
        0.5,
        0.2,
        0.06,
        W
      ],
      [
        "s",
        -0.02,
        -0.1,
        0.13,
        6,
        0.4,
        W
      ]
    ],
    seahorse: [
      [
        "l",
        [
          0.02,
          -0.24,
          0.22,
          0,
          0.04,
          0.2,
          -0.12,
          0.4,
          0.06,
          0.42
        ],
        0.16,
        O
      ],
      [
        "e",
        -0.02,
        -0.28,
        0.17,
        0.15,
        O
      ],
      [
        "r",
        -0.4,
        -0.3,
        0.26,
        0.1,
        0.04,
        O
      ],
      [
        "d",
        -0.06,
        -0.31,
        0.035
      ],
      [
        "p",
        [
          [
            0.17,
            -0.1
          ],
          [
            0.36,
            -0.02
          ],
          [
            0.17,
            0.08
          ]
        ],
        G
      ]
    ],
    icegem: [
      [
        "p",
        [
          [
            0,
            -0.46
          ],
          [
            0.3,
            -0.14
          ],
          [
            0.2,
            0.36
          ],
          [
            -0.2,
            0.36
          ],
          [
            -0.3,
            -0.14
          ]
        ],
        "#a8ecff"
      ],
      [
        "p",
        [
          [
            0,
            -0.46
          ],
          [
            0.09,
            -0.1
          ],
          [
            0,
            0.36
          ],
          [
            -0.09,
            -0.1
          ]
        ],
        W
      ],
      [
        "h",
        -0.16,
        -0.12,
        0.05
      ]
    ],
    starfish: [
      [
        "s",
        0,
        0,
        0.46,
        5,
        0.5,
        O
      ],
      [
        "d",
        -0.08,
        -0.03,
        0.04
      ],
      [
        "d",
        0.08,
        -0.03,
        0.04
      ],
      [
        "d",
        0,
        -0.26,
        0.03,
        0.03,
        Y
      ],
      [
        "d",
        0.2,
        0.18,
        0.03,
        0.03,
        Y
      ],
      [
        "d",
        -0.2,
        0.18,
        0.03,
        0.03,
        Y
      ]
    ],
    surfboard: [
      [
        "e",
        0,
        0,
        0.19,
        0.47,
        G,
        0.4
      ],
      [
        "k",
        [
          0.17,
          -0.4,
          0,
          0,
          -0.17,
          0.4
        ],
        0.06,
        R
      ],
      [
        "e",
        -0.1,
        0.24,
        0.05,
        0.05,
        B
      ]
    ],
    turtle: [
      [
        "e",
        0.36,
        -0.02,
        0.13,
        0.11,
        N
      ],
      [
        "e",
        -0.24,
        0.26,
        0.12,
        0.08,
        N
      ],
      [
        "e",
        0.2,
        0.26,
        0.12,
        0.08,
        N
      ],
      [
        "e",
        -0.04,
        0.02,
        0.34,
        0.27,
        "#3f8a5a"
      ],
      [
        "e",
        -0.04,
        0,
        0.13,
        0.11,
        "#7fd08a"
      ],
      [
        "d",
        0.4,
        -0.05,
        0.03
      ]
    ],
    swordfish: [
      [
        "k",
        [
          -0.2,
          0,
          -0.34,
          -0.03,
          -0.5,
          -0.06
        ],
        0.06,
        INK
      ],
      [
        "p",
        [
          [
            0.24,
            0
          ],
          [
            0.48,
            -0.24
          ],
          [
            0.4,
            0
          ],
          [
            0.48,
            0.24
          ]
        ],
        B
      ],
      [
        "e",
        0.02,
        0,
        0.3,
        0.18,
        B
      ],
      [
        "p",
        [
          [
            -0.06,
            -0.16
          ],
          [
            0.06,
            -0.42
          ],
          [
            0.14,
            -0.15
          ]
        ],
        D
      ],
      [
        "d",
        -0.14,
        -0.04,
        0.035
      ]
    ],
    jellylamp: [
      [
        "k",
        [
          -0.12,
          0.06,
          -0.18,
          0.26,
          -0.1,
          0.44
        ],
        0.05,
        P
      ],
      [
        "k",
        [
          0.12,
          0.06,
          0.18,
          0.26,
          0.1,
          0.44
        ],
        0.05,
        P
      ],
      [
        "k",
        [
          0,
          0.06,
          0.05,
          0.26,
          0,
          0.44
        ],
        0.05,
        P
      ],
      [
        "e",
        0,
        -0.12,
        0.34,
        0.26,
        Y
      ],
      [
        "e",
        0,
        -0.12,
        0.17,
        0.13,
        G
      ]
    ],
    anchor: [
      [
        "k",
        [
          0,
          -0.26,
          0,
          0,
          0,
          0.38
        ],
        0.13
      ],
      [
        "k",
        [
          -0.36,
          0.08,
          -0.3,
          0.4,
          0,
          0.38,
          0.3,
          0.4,
          0.36,
          0.08
        ],
        0.13
      ],
      [
        "k",
        [
          -0.2,
          -0.16,
          0,
          -0.16,
          0.2,
          -0.16
        ],
        0.11
      ],
      [
        "e",
        0,
        -0.36,
        0.11,
        0.11,
        G
      ]
    ],
    moonfish: [
      [
        "p",
        [
          [
            -0.02,
            -0.28
          ],
          [
            0.06,
            -0.5
          ],
          [
            0.16,
            -0.24
          ]
        ],
        S2
      ],
      [
        "p",
        [
          [
            -0.02,
            0.28
          ],
          [
            0.06,
            0.5
          ],
          [
            0.16,
            0.24
          ]
        ],
        S2
      ],
      [
        "e",
        0,
        0,
        0.33,
        0.3,
        S2
      ],
      [
        "r",
        0.26,
        -0.18,
        0.12,
        0.36,
        0.06,
        V
      ],
      [
        "e",
        -0.14,
        -0.05,
        0.07,
        0.07,
        W
      ],
      [
        "d",
        -0.15,
        -0.05,
        0.03
      ]
    ],
    submarine: [
      [
        "r",
        -0.08,
        -0.38,
        0.2,
        0.26,
        0.04,
        O
      ],
      [
        "k",
        [
          0.02,
          -0.38,
          0.02,
          -0.5,
          0.14,
          -0.5
        ],
        0.06
      ],
      [
        "e",
        0,
        0.06,
        0.42,
        0.24,
        G
      ],
      [
        "e",
        -0.2,
        0.04,
        0.08,
        0.08,
        "#bfeaf2"
      ],
      [
        "e",
        0.03,
        0.04,
        0.08,
        0.08,
        "#bfeaf2"
      ],
      [
        "e",
        0.44,
        0.06,
        0.04,
        0.16,
        R
      ]
    ]
  };
  var drawFind = (c, id) => parts(c, FINDS[id] || FINDS.sardine);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/render/view.js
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
    v.particles = (P2) => {
      const s2 = size.s;
      for (const p of P2.pool) {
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
      for (const x of P2.texts) {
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/render/renderer.js
  function createRenderer(canvas) {
    let ground = null, key = "", shake = 0, open = 0, kx = 1, ky = 1, puffs = [], puffT = 0, tilt = 0;
    const v = createView(canvas, (z, zoom) => {
      const wide = z.w > z.h, top = wide ? 6 : Math.min(118, z.h * 0.14), low = wide ? 6 : Math.min(70, z.h * 0.07), H = SEA.floor - SEA.top + 0.9;
      z.s = Math.min(z.w / SEA.w, (z.h - top - low) / H) * zoom;
      ky = clamp((z.h - top - low) / (H * z.s) * zoom, 1, 1.28);
      kx = clamp(z.w / (SEA.w * z.s) * zoom, 1, 1.16);
      z.cx = (z.w - SEA.w * z.s * kx) / 2;
      z.cy = top + (0.45 - SEA.top) * z.s * ky + (z.h - top - low - H * z.s * ky) * (wide ? 0.5 : 0.35);
      if (zoom > 1) z.cy = z.h * 0.72;
    }, () => {
      ground = null;
    }), { c, size } = v;
    v.toScreen = (x, y) => ({
      x: size.cx + x * size.s * kx,
      y: size.cy + y * size.s * ky
    });
    const at = v.at, side = () => size.cx;
    function cloud(q, x, y, r, W2) {
      q.fillStyle = W2.cloud[1];
      for (const [a, b, k] of [
        [
          -1,
          0.1,
          0.62
        ],
        [
          0,
          -0.1,
          0.9
        ],
        [
          1,
          0.1,
          0.66
        ],
        [
          1.8,
          0.24,
          0.4
        ],
        [
          -1.8,
          0.26,
          0.38
        ]
      ]) {
        q.beginPath();
        q.arc(x + a * r, y + b * r + r * 0.14, r * k, 0, T);
        q.fill();
      }
      q.fillStyle = W2.cloud[0];
      for (const [a, b, k] of [
        [
          -1,
          0.1,
          0.62
        ],
        [
          0,
          -0.1,
          0.9
        ],
        [
          1,
          0.1,
          0.66
        ],
        [
          1.8,
          0.24,
          0.4
        ],
        [
          -1.8,
          0.26,
          0.38
        ]
      ]) {
        q.beginPath();
        q.arc(x + a * r, y + b * r, r * k, 0, T);
        q.fill();
      }
    }
    function paintGround(id) {
      const W2 = WORLD[id], g = canvas.ownerDocument.createElement("canvas");
      g.width = Math.max(1, canvas.width);
      g.height = Math.max(1, canvas.height);
      const q = g.getContext("2d"), s2 = size.s, w = size.w, h = size.h, y0 = size.cy;
      q.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      let n = 5;
      const rnd = () => (n = n * 16807 % 2147483647) / 2147483647;
      W2.sky.forEach((k, i) => {
        q.fillStyle = k;
        q.fillRect(0, [
          0,
          y0 * 0.42,
          y0 * 0.74
        ][i], w, y0);
      });
      const sx = w * 0.62, sy = y0 - s2 * 2.6, R2 = s2 * 2.1, far = w + h;
      q.fillStyle = W2.ray;
      q.globalAlpha = 0.55;
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * T;
        q.beginPath();
        q.moveTo(sx, sy);
        q.lineTo(sx + Math.cos(a) * far, sy + Math.sin(a) * far);
        q.lineTo(sx + Math.cos(a + T / 32) * far, sy + Math.sin(a + T / 32) * far);
        q.closePath();
        q.fill();
      }
      q.globalAlpha = 1;
      q.fillStyle = W2.sun;
      q.beginPath();
      q.arc(sx, sy, R2, 0, T);
      q.fill();
      if (id === "night") {
        q.fillStyle = "#e8d49a";
        for (const [a, b, k] of [
          [
            -0.4,
            -0.3,
            0.2
          ],
          [
            0.35,
            0.2,
            0.28
          ],
          [
            -0.2,
            0.5,
            0.13
          ]
        ]) {
          q.beginPath();
          q.arc(sx + a * R2, sy + b * R2, k * R2, 0, T);
          q.fill();
        }
        for (let i = 0; i < 60; i++) {
          q.globalAlpha = 0.3 + rnd() * 0.7;
          q.fillStyle = "#fff";
          q.beginPath();
          q.arc(rnd() * w, rnd() * y0 * 0.8, 0.8 + rnd() * 1.4, 0, T);
          q.fill();
        }
        q.globalAlpha = 1;
      } else {
        q.fillStyle = W2.sky[2];
        for (let i = 0; i < 4; i++) q.fillRect(sx - R2, sy + R2 * (0.22 + i * 0.2), R2 * 2, R2 * (0.045 + i * 0.022));
      }
      W2.hill.forEach((k, i) => {
        q.fillStyle = k;
        q.beginPath();
        q.moveTo(0, y0);
        const st = w / 7;
        for (let x = -st; x <= w + st; x += st) {
          const hh = s2 * (1.5 - i * 0.55) * (0.45 + rnd() * 0.7);
          if (id === "icebergs") {
            q.lineTo(x, y0 - hh * 0.3);
            q.lineTo(x + st * 0.35, y0 - hh * 1.3);
            q.lineTo(x + st * 0.6, y0 - hh * 0.9);
          } else q.quadraticCurveTo(x + st * 0.25, y0 - hh * 1.5, x + st, y0 - hh * 0.4);
        }
        q.lineTo(w, y0);
        q.closePath();
        q.fill();
      });
      const d = h - y0;
      q.fillStyle = W2.sea[0];
      q.fillRect(0, y0, w, d);
      const layer = (k, y, amp, len) => {
        q.fillStyle = k;
        q.beginPath();
        q.moveTo(0, h);
        for (let x = 0; x <= w + 8; x += 8) q.lineTo(x, y + Math.sin(x / len) * amp);
        q.lineTo(w, h);
        q.closePath();
        q.fill();
      };
      layer(W2.sea[1], y0 + s2 * 1.05, s2 * 0.12, s2 * 0.7);
      layer(W2.sea[2], y0 + SEA.floor * s2 * ky + s2 * 0.45, s2 * 0.2, s2 * 1.5);
      const base = y0 + SEA.floor * s2 * ky + s2 * 0.7;
      if (h - base > 0) for (let i = 0; i < w / (s2 * 0.9); i++) {
        const x = rnd() * w, y = base + rnd() * Math.max(1, h - base), k = s2 * (0.4 + rnd() * 0.5);
        q.strokeStyle = i % 3 ? W2.sea[1] : W2.sun;
        q.globalAlpha = 0.75;
        q.lineCap = "round";
        q.lineWidth = k * 0.2;
        for (const o of [
          -0.35,
          0,
          0.35
        ]) {
          q.beginPath();
          q.moveTo(x, y + k * 0.5);
          q.quadraticCurveTo(x + o * k * 0.4, y, x + o * k, y - k * (o ? 0.5 : 0.8));
          q.stroke();
        }
        q.globalAlpha = 1;
      }
      ground = g;
      key = id;
    }
    function wings(W2, t2) {
      const w = side(), s2 = size.s, y0 = size.cy;
      if (w < s2 * 0.7) return;
      const x = w - s2 * 0.35, h = size.h, r = size.w - w + s2 * 0.45;
      for (let k = 0; k * s2 * 0.85 < size.w - r; k++) {
        const e = r + k * s2 * 0.85 - (k % 2 ? 0 : s2 * 0.3), o = k >> 1;
        c.fillStyle = W2.cloud[k % 2 ? 0 : 1];
        c.beginPath();
        c.moveTo(size.w + s2 * 2, -9);
        for (let y = -s2 * (1 + o % 2 * 0.7), i = 0; y < y0 - s2 * 0.6; y += s2 * 1.5, i++) c.arc(e + s2 * 0.75 + Math.sin(t2 * 0.7 + y + o * 2) * s2 * 0.06 + (i + o) % 2 * s2 * 0.3, Math.min(y, y0 - s2 * 1.7) + s2 * 0.7, s2 * 0.95, -Math.PI / 2, Math.PI / 2, true);
        c.lineTo(size.w + s2 * 2, y0 - s2 * 0.05);
        c.closePath();
        c.fill();
      }
      c.fillStyle = W2.hill[1];
      c.beginPath();
      c.moveTo(-9, y0 - s2 * 3.4);
      c.quadraticCurveTo(x * 0.5, y0 - s2 * 3.7, x * 0.72, y0 - s2 * 2.6);
      c.quadraticCurveTo(x * 0.78, y0 - s2, x, y0 + s2 * 0.3);
      c.lineTo(x * 1.02, h + 9);
      c.lineTo(-9, h + 9);
      c.closePath();
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = s2 * 0.07;
      c.stroke();
      const lx = x * 0.34, ly = y0 - s2 * 3.4;
      c.save();
      c.translate(lx, ly);
      c.scale(s2, s2);
      c.globalAlpha = 0.25;
      c.fillStyle = "#fff3b0";
      const a = Math.sin(t2 * 0.6) * 0.3;
      poly(c, [
        [
          0,
          -3.5
        ],
        [
          14,
          -5.4 + a * 9
        ],
        [
          14,
          -2.6 + a * 9
        ]
      ]);
      c.fill();
      c.globalAlpha = 1;
      poly(c, [
        [
          -0.52,
          0.3
        ],
        [
          -0.36,
          -3.1
        ],
        [
          0.36,
          -3.1
        ],
        [
          0.52,
          0.3
        ]
      ]);
      c.save();
      c.clip();
      for (let i = 0; i < 5; i++) {
        c.fillStyle = i % 2 ? "#fff6e2" : "#e8402f";
        c.fillRect(-0.6, -3.1 + i * 0.7, 1.2, 0.72);
      }
      c.restore();
      paint(c, null, INK, 0.07);
      rr(c, -0.3, -3.75, 0.6, 0.62, 0.05);
      paint(c, "#ffe58a", INK, 0.07);
      poly(c, [
        [
          -0.42,
          -3.72
        ],
        [
          0,
          -4.2
        ],
        [
          0.42,
          -3.72
        ]
      ]);
      paint(c, "#e8402f", INK, 0.07);
      rr(c, -0.5, -3.18, 1, 0.13, 0.04);
      paint(c, "#fff6e2", INK, 0.06);
      c.restore();
    }
    const waves = (W2, t2) => {
      const s2 = size.s, y0 = size.cy;
      for (const [o, y, a, sp, al] of [
        [
          0,
          0.02,
          0.09,
          1.1,
          1
        ],
        [
          2,
          0.5,
          0.07,
          -0.7,
          0.3
        ],
        [
          4,
          1.3,
          0.06,
          0.5,
          0.18
        ]
      ]) {
        c.globalAlpha = al;
        c.strokeStyle = W2.foam;
        c.lineWidth = s2 * (o ? 0.06 : 0.12);
        c.beginPath();
        for (let x = -s2; x <= size.w + s2; x += s2 * 0.25) c.lineTo(x, y0 + y * s2 * ky + Math.sin(x / s2 * 1.7 + t2 * sp * 2 + o) * a * s2);
        c.stroke();
      }
      c.globalAlpha = 1;
    };
    function render(run, o) {
      if (!size.w) return;
      v.begin(o.time);
      const id = WORLDS[worldOf(run.level, WORLDS.length)], W2 = WORLD[id], t2 = o.time, s2 = size.s, p = run.pel;
      if (!ground || key !== id) paintGround(id);
      v.shake(o.shake);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(ground, 0, 0);
      c.restore();
      const span = size.w + s2 * 8;
      for (let i = 0; i < 4; i++) cloud(c, ((i * 0.31 + 0.1) * span - t2 * s2 * (0.25 + i * 0.07) + 1e5 * span) % span - s2 * 4, size.cy * (0.16 + i * 0.17), s2 * (0.42 + i % 2 * 0.2), W2);
      waves(W2, t2);
      for (const f of run.fish) at(f.x, f.y + Math.sin(f.ph) * 0.06, () => {
        if (f.kind !== "fish") {
          ell(c, 0, 0, 0.55);
          c.fillStyle = "rgba(255,240,150,0.35)";
          c.fill();
        }
        SHOT2[f.kind](c, t2 + f.ph);
      }, 1.12);
      for (const j of run.jelly) at(j.x, j.yy ?? j.y, () => SHOT2.jelly(c, t2 + j.ph), 1.15);
      for (const i of run.items) at(i.x, i.y + Math.sin(t2 * 3 + i.id) * 0.08, () => {
        star(c, 0, 0, 0.75, 10, 0.72, t2);
        c.fillStyle = "rgba(255,255,255,0.4)";
        c.fill();
        ITEM[i.what](c);
      }, 1.15);
      if (run.phase !== "over" && (puffT -= v.dt) <= 0) {
        puffT = 0.05;
        puffs.push({
          x: p.x - 0.6,
          y: p.y + 0.05,
          t: 0,
          wet: p.wet,
          n: puffs.n = (puffs.n || 0) + 1
        });
      }
      const cols = TRAILS[v.look.trail] || TRAILS.smoke;
      for (const f of puffs) {
        f.t += v.dt;
        f.x -= v.dt * 3;
        const u = f.t / 0.75;
        if (u >= 1) continue;
        const q = v.toScreen(f.x, f.y - (f.wet ? u * 0.5 : 0));
        c.globalAlpha = (1 - u) * 0.75;
        c.fillStyle = f.wet ? "#dffaff" : cols[f.n % cols.length];
        c.beginPath();
        c.arc(q.x, q.y, s2 * (0.09 + u * 0.15) * (f.wet ? 0.6 : 1), 0, T);
        c.fill();
      }
      c.globalAlpha = 1;
      {
        const n = puffs.n;
        puffs = puffs.filter((f) => f.t < 0.75);
        puffs.n = n;
      }
      for (const f of run.foes) foe(f, t2);
      for (const k of run.shots) {
        const back = v.toScreen(k.x - k.vx * 0.05, k.y - k.vy * 0.05), q = v.toScreen(k.x, k.y);
        if (k.kind !== "drop") {
          c.globalAlpha = 0.6;
          c.strokeStyle = cols[0];
          c.lineWidth = s2 * 0.16;
          c.lineCap = "round";
          c.beginPath();
          c.moveTo(back.x, back.y);
          c.lineTo(q.x, q.y);
          c.stroke();
          c.globalAlpha = 1;
        }
        at(k.x, k.y, () => {
          c.rotate(Math.atan2(k.vy, k.vx));
          c.scale(-1, 1);
          SHOT2[k.kind](c, t2 * 2 + k.id);
        }, 1.15);
      }
      for (const b of run.fire) at(b.x, b.y, () => {
        if (b.kind === "ball") {
          ell(c, 0, 0, 0.3 + Math.sin(t2 * 20) * 0.03);
          c.fillStyle = "rgba(255,240,180,0.6)";
          c.fill();
        }
        SHOT2[b.kind](c, t2);
      }, 1.1);
      hero(run, t2);
      c.globalAlpha = 0.2;
      c.fillStyle = W2.sea[0];
      c.fillRect(-9, size.cy, size.w + 18, size.h);
      c.globalAlpha = 1;
      wings(W2, t2);
      if (!run.ammo.length && !p.wet && run.phase === "fight") {
        const q = v.toScreen(p.x, -0.75 - Math.abs(Math.sin(t2 * 6)) * 0.35);
        c.save();
        c.translate(q.x, q.y);
        c.scale(s2, s2);
        poly(c, [
          [
            -0.18,
            -0.6
          ],
          [
            0.18,
            -0.6
          ],
          [
            0.18,
            -0.1
          ],
          [
            0.45,
            -0.1
          ],
          [
            0,
            0.42
          ],
          [
            -0.45,
            -0.1
          ],
          [
            -0.18,
            -0.1
          ]
        ]);
        paint(c, "#ffd23f", INK, 0.08);
        c.restore();
      }
      v.particles(o.particles);
      v.end(o.flash);
    }
    function hero(run, t2) {
      const p = run.pel;
      shake = Math.max(0, shake - v.dt * 3);
      open = Math.max(0, open - v.dt * 7);
      tilt += (clamp(p.vy * 0.075, -0.6, 0.8) - tilt) * Math.min(1, v.dt * 12);
      if (run.safe > 0 && run.phase !== "over" && Math.sin(t2 * 28) > 0.2) c.globalAlpha = 0.45;
      at(p.x, p.y, () => {
        if (run.phase === "over") c.rotate(Math.min(2.6, run.phaseT * 4));
        drawHero(c, {
          look: v.look,
          t: t2,
          tilt,
          wet: p.wet,
          load: Math.min(1, run.ammo.length / PEL.mag),
          open,
          mood: run.phase === "over" || shake > 0 ? "dizzy" : run.phase === "clear" ? "happy" : ""
        });
        c.globalAlpha = 1;
        if (run.armor > 0) {
          ell(c, 0.1, -0.08, 0.98, 0.82);
          c.globalAlpha = 0.3;
          c.fillStyle = "#a8f4ff";
          c.fill();
          c.globalAlpha = 0.9;
          paint(c, null, "#fff", 0.05);
          c.globalAlpha = 1;
        }
      }, 1.08);
      if (p.wet && run.phase !== "over") at(p.x, p.y, () => {
        const u = clamp(p.air / PEL.air, 0, 1);
        rr(c, -0.5, -1.18, 1, 0.2, 0.1);
        paint(c, "#fff", INK, 0.06);
        if (u > 0.05) {
          rr(c, -0.46, -1.14, 0.92 * u, 0.12, 0.06);
          c.fillStyle = u < 0.35 ? "#e8402f" : "#3ab4e0";
          c.fill();
        }
      });
    }
    function foe(f, t2) {
      if (f.kind === "rocket" && f.mode === "warn") {
        const q = v.toScreen(SEA.w, f.y), k2 = 0.8 + Math.sin(t2 * 22) * 0.12, x = Math.min(q.x, size.w) - size.s * 0.5;
        c.globalAlpha = 0.35;
        c.fillStyle = "#e8402f";
        c.fillRect(size.cx, q.y - size.s * 0.07, x - size.cx, size.s * 0.14);
        c.globalAlpha = 1;
        c.save();
        c.translate(x, q.y);
        c.scale(size.s * k2, size.s * k2);
        poly(c, [
          [
            -0.62,
            0
          ],
          [
            0.3,
            -0.5
          ],
          [
            0.3,
            0.5
          ]
        ]);
        paint(c, "#ffd23f", INK, 0.08);
        rr(c, -0.06, -0.24, 0.12, 0.28, 0.04);
        c.fillStyle = INK;
        c.fill();
        ell(c, 0, 0.16, 0.07);
        c.fill();
        c.restore();
        return;
      }
      if (f.mode === "aim") {
        const q = v.toScreen(f.x, f.y), e = v.toScreen(f.x + Math.cos(f.a) * 9, f.y + Math.sin(f.a) * 9);
        c.globalAlpha = 0.3 + 0.2 * Math.sin(t2 * 25);
        c.strokeStyle = "#e8402f";
        c.lineWidth = size.s * 0.16;
        c.setLineDash([
          size.s * 0.3,
          size.s * 0.2
        ]);
        c.beginPath();
        c.moveTo(q.x, q.y);
        c.lineTo(e.x, e.y);
        c.stroke();
        c.setLineDash([]);
        c.globalAlpha = 1;
      }
      const k = f.lit > 0 ? 1 + f.lit : 1;
      at(f.x, f.y, () => {
        c.scale(k, 2 - k);
        DRAW[f.kind](c, {
          t: t2 + f.id,
          mode: f.mode,
          a: f.a,
          wind: f.wind,
          hurt: 1 - f.hp / f.max
        });
        if (f.lit > 0.05) {
          c.globalAlpha = 0.4;
          ell(c, 0, 0, f.r * 1.05);
          c.fillStyle = "#fff";
          c.fill();
          c.globalAlpha = 1;
        }
      }, f.boss ? 1.08 : 1.18);
    }
    function title(time) {
      if (!size.w) return;
      v.begin(time);
      if (!ground || key !== "bay") paintGround("bay");
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(ground, 0, 0);
      c.restore();
      const W2 = WORLD.bay, wide = size.w > size.h, s2 = size.s, u = Math.min(size.w / (wide ? 11 : 4.7), size.h / (wide ? 5.2 : 9)), x = size.w * (wide ? 0.2 : 0.36), y = size.h * (wide ? 0.58 : 0.5) + Math.sin(time * 2) * u * 0.12, cols = TRAILS[v.look.trail] || TRAILS.smoke;
      for (let i = 0; i < 3; i++) {
        const span = size.w + s2 * 8;
        cloud(c, ((i * 0.4 + 0.2) * span - time * s2 * 0.4 + 1e5 * span) % span - s2 * 4, size.h * (0.3 + i * 0.13), s2 * 0.6, W2);
      }
      waves(W2, time);
      const put = (px, py, z, fn) => {
        c.save();
        c.translate(px, py);
        c.scale(u * z, u * z);
        fn();
        c.restore();
      }, k = time * 1.5 % 1, n = Math.floor(time * 1.5), gx = x + u * (wide ? 3.1 : 2.35);
      for (let i = 0; i < 9; i++) {
        const q = (i + time * 3 % 1) / 9;
        c.globalAlpha = 0.8 * (1 - q);
        c.fillStyle = cols[(i + Math.floor(time * 3)) % cols.length];
        c.beginPath();
        c.arc(x - u * (1 + q * 2.2), y + u * (0.1 + Math.sin(q * 5 + time * 3) * 0.12), u * (0.12 + q * 0.16), 0, T);
        c.fill();
      }
      c.globalAlpha = 1;
      for (let i = 0; i < 2; i++) {
        const e = (n + i) % 2, gy = y + (e ? 1 : -1) * u * (wide ? 0.9 : 1.25), hit = i === 0 && k > 0.62;
        if (hit) {
          if (k < 0.95) put(gx, gy, 1 + (k - 0.62) * 2, () => {
            c.globalAlpha = 1 - (k - 0.62) * 3;
            star(c, 0, 0, 0.6, 9, 0.6);
            paint(c, "#ffd23f");
            c.globalAlpha = 1;
          });
        } else put(gx + Math.sin(time * 2 + i) * u * 0.05, gy, 1.05, () => DRAW.gull(c, {
          t: time + i
        }));
        if (i === 0 && k < 0.62) {
          const q = k / 0.62;
          put(x + u * 1.5 + (gx - x - u * 1.5) * q, y - u * 0.5 + (gy - y + u * 0.5) * q, 1, () => {
            c.rotate(Math.atan2(gy - y + u * 0.5, gx - x));
            c.scale(-1, 1);
            SHOT2.fish(c, time * 2);
          });
        }
      }
      put(x, y, 1.6, () => drawHero(c, {
        look: v.look,
        t: time,
        tilt: Math.sin(time * 2 + 1) * 0.08,
        load: 0.9,
        open: Math.max(0, 1 - k * 5)
      }));
      v.end(0);
    }
    return v.api({
      render,
      title,
      toScreen: (x, y) => v.toScreen(x, y),
      toWorld: (sx, sy) => ({
        x: (sx - size.cx) / size.s / kx,
        y: (sy - size.cy) / size.s / ky
      }),
      bump() {
        shake = 1;
      },
      fire() {
        open = 1;
      },
      clear() {
        puffs = [];
        tilt = 0;
      },
      icon: (kind) => v.icon((g) => SHOT2[kind] ? SHOT2[kind](g, 0.3) : DRAW[kind](g, {
        t: 0.45,
        mode: "go"
      }), kind === "baron" ? 3.4 : kind === "blimp" ? 2.6 : kind === "balloon" ? 1.85 : kind === "sword" ? 1.6 : SHOT2[kind] ? 1.05 : 1.5, kind === "balloon" ? 0.48 : 0.52),
      portrait(cv, look, time = 0, mood = "") {
        const big = cv.classList.contains("mirror"), cols = TRAILS[look.trail] || TRAILS.smoke;
        v.onCanvas(cv, (g) => {
          if (big) for (let i = 0; i < 7; i++) {
            const q = (i + time * 3 % 1) / 7;
            g.globalAlpha = 1 - q;
            ell(g, -0.62 - q * 0.9, 0.12 + Math.sin(q * 5 + time * 3) * 0.08, 0.09 + q * 0.1);
            g.fillStyle = cols[(i + Math.floor(time * 3)) % cols.length];
            g.fill();
          }
          g.globalAlpha = 1;
          drawHero(g, {
            look,
            t: time,
            tilt: Math.sin(time * 2) * 0.06,
            load: big ? 0.55 + Math.sin(time) * 0.4 : 0.8,
            mood: mood === "sad" ? "dizzy" : "happy"
          });
        }, big ? 2.05 : 2, 0.58);
      },
      albumIcon: (cv, id, known) => v.album(cv, (g) => drawFind(g, id), known)
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/render/particles.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/audio/band.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/audio/music.js
  var TUNES = [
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
        3
      ],
      [
        7,
        74,
        1
      ],
      [
        8,
        72,
        2
      ],
      [
        10,
        76,
        2
      ],
      [
        12,
        79,
        4
      ],
      [
        16,
        81,
        3
      ],
      [
        19,
        79,
        1
      ],
      [
        20,
        77,
        2
      ],
      [
        22,
        74,
        2
      ],
      [
        24,
        71,
        4
      ],
      [
        28,
        67,
        2
      ],
      [
        32,
        69,
        2
      ],
      [
        34,
        74,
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
        77,
        2
      ],
      [
        44,
        81,
        4
      ],
      [
        48,
        79,
        2
      ],
      [
        50,
        78,
        1
      ],
      [
        51,
        79,
        1
      ],
      [
        52,
        83,
        2
      ],
      [
        54,
        79,
        2
      ],
      [
        56,
        84,
        5
      ]
    ],
    [
      [
        0,
        72,
        1
      ],
      [
        1,
        74,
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
        67,
        2
      ],
      [
        8,
        76,
        1
      ],
      [
        9,
        77,
        1
      ],
      [
        10,
        79,
        2
      ],
      [
        12,
        76,
        3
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
        81,
        2
      ],
      [
        20,
        77,
        2
      ],
      [
        22,
        74,
        2
      ],
      [
        24,
        79,
        4
      ],
      [
        32,
        81,
        2
      ],
      [
        34,
        77,
        2
      ],
      [
        36,
        74,
        2
      ],
      [
        38,
        77,
        2
      ],
      [
        40,
        79,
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
        3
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
        77,
        1
      ],
      [
        52,
        79,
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
        5
      ]
    ]
  ].map(byStep);
  var CH = [
    [
      60,
      64,
      67
    ],
    [
      62,
      65,
      71
    ],
    [
      62,
      65,
      69
    ],
    [
      59,
      62,
      67
    ]
  ];
  var MIN = [
    [
      60,
      63,
      67
    ],
    [
      62,
      65,
      68
    ],
    [
      60,
      65,
      68
    ],
    [
      59,
      62,
      67
    ]
  ];
  var ROOT = [
    36,
    43,
    38,
    43
  ];
  var WORLDS2 = [
    {
      key: 0,
      tune: 0,
      bpm: 116
    },
    {
      key: 5,
      tune: 1,
      bpm: 120
    },
    {
      key: -2,
      tune: 0,
      bpm: 112
    },
    {
      key: 3,
      tune: 1,
      bpm: 124
    },
    {
      key: -4,
      tune: 0,
      bpm: 128
    }
  ];
  function createMusic(a) {
    return createBand(a, {
      bpm: (s2) => s2.scene === "play" ? WORLDS2[s2.world % 5].bpm + (s2.boss ? 16 : 0) : 100,
      filter: (s2) => s2.scene === "play" ? 6200 : s2.scene === "over" ? 850 : 3200,
      play(st, t2, len, s2) {
        const o = a.nodes.musicFilter, bar2 = st >> 4, i = st & 15, w = WORLDS2[s2.world % 5], play2 = s2.scene === "play", k = play2 ? w.key : 0, ch = (s2.boss ? MIN : CH)[bar2].map((m) => m + k), root = ROOT[bar2] + k;
        let n = TUNES[play2 ? w.tune : 0].get(st);
        if (s2.scene === "over") {
          if (i === 0 && bar2 % 2 === 0) pad2(a, o, t2, ch.map((m) => m - 12), len * 30, 0.9);
          return;
        }
        if (s2.boss && n && [
          76,
          81,
          83
        ].includes(n[0])) n = [
          n[0] - 1,
          n[1]
        ];
        if (i % 8 === 0) bass(a, o, t2, root, len * 2.2, play2 ? 0.9 : 0.55, 0.2);
        if (i % 8 === 4) bass(a, o, t2, root - 5, len * 2.2, play2 ? 0.8 : 0.5, 0.2);
        if (i % 4 === 2) for (const m of ch) pluck(a, o, t2, m, play2 ? 0.42 : 0.26, "square", 0.07);
        if (n) {
          const f = 440 * 2 ** ((n[0] + k + 12 - 69) / 12);
          tone(a, o, t2, {
            type: "sine",
            from: f,
            dur: len * n[1] * 1.05,
            vol: play2 ? 0.12 : 0.08
          });
          tone(a, o, t2, {
            type: "triangle",
            from: f / 2,
            dur: len * n[1],
            vol: play2 ? 0.09 : 0.06
          });
        }
        if (!play2) return;
        if (i % 8 === 0) kick(a, o, t2, 0.7);
        if (i % 4 === 2) hat2(a, o, t2, 0.14);
        if (i % 8 === 4 || i >= 13 && bar2 % 2 || s2.boss && i % 2 === 0) snare(a, o, t2, i % 8 === 4 ? 0.28 : 0.12);
        if (n && i % 8 === 0) lead(a, o, a.nodes.delaySend, t2, n[0] + k - 12, len * 3, 0.35, "square");
      }
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/audio/sfx-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/audio/sfx-action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/audio/sfx.js
  function createSfx(a) {
    const { go, T: T2, N: N2, arp, base } = actionKit(a);
    return {
      ...base,
      dive: () => go("dive", 0.1, (o, t2) => {
        N2(o, t2, {
          type: "lowpass",
          from: 2600,
          to: 260,
          dur: 0.38,
          vol: 0.38
        });
        T2(o, t2, {
          type: "sine",
          from: 420,
          to: 120,
          dur: 0.22,
          vol: 0.16
        });
      }),
      surface: () => go("surface", 0.1, (o, t2) => {
        N2(o, t2, {
          type: "bandpass",
          from: 700,
          to: 3200,
          dur: 0.26,
          vol: 0.28
        });
        T2(o, t2, {
          type: "sine",
          from: 180,
          to: 520,
          dur: 0.16,
          vol: 0.14
        });
      }),
      gasp: () => go("gasp", 0.4, (o, t2) => {
        N2(o, t2, {
          type: "bandpass",
          from: 500,
          to: 1700,
          dur: 0.3,
          vol: 0.3
        });
        arp(o, t2, [
          60,
          55
        ], 0.09, "triangle", 0.18, 0.12);
      }),
      gulp: (n = 1) => go("gulp", 0.03, (o, t2) => {
        const k = 2 ** (Math.min(12, n) / 12);
        T2(o, t2, {
          type: "sine",
          from: 260 * k,
          to: 620 * k,
          dur: 0.09,
          vol: 0.28
        });
        T2(o, t2 + 0.05, {
          type: "triangle",
          from: 760 * k,
          dur: 0.05,
          vol: 0.08
        });
      }),
      shoot: (kind) => go("shoot", 0.03, (o, t2) => {
        if (kind === "fish") {
          T2(o, t2, {
            type: "triangle",
            from: 540,
            to: 190,
            dur: 0.1,
            vol: 0.2
          });
          N2(o, t2, {
            from: 1300,
            to: 500,
            dur: 0.05,
            vol: 0.12
          });
        } else {
          kick(a, o, t2, 0.6);
          T2(o, t2, {
            type: "square",
            from: 420,
            to: 160,
            dur: 0.18,
            vol: 0.12
          });
        }
      }),
      empty: () => go("empty", 0.3, (o, t2) => arp(o, t2, [
        62,
        57
      ], 0.08, "square", 0.08, 0.08)),
      thud: () => go("thud", 0.04, (o, t2) => {
        T2(o, t2, {
          type: "triangle",
          from: 260,
          to: 130,
          dur: 0.08,
          vol: 0.24
        });
        N2(o, t2, {
          from: 900,
          dur: 0.04,
          vol: 0.14
        });
      }),
      plop: () => go("plop", 0.08, (o, t2) => T2(o, t2, {
        type: "sine",
        from: 180,
        to: 420,
        dur: 0.07,
        vol: 0.13
      })),
      drop: () => go("drop", 0.12, (o, t2) => T2(o, t2, {
        type: "sine",
        from: 1300,
        to: 420,
        dur: 0.5,
        vol: 0.09
      })),
      rocket: () => go("rocket", 0.1, (o, t2) => {
        N2(o, t2, {
          type: "bandpass",
          from: 500,
          to: 2600,
          dur: 0.5,
          vol: 0.26
        });
        T2(o, t2, {
          type: "sawtooth",
          from: 160,
          to: 90,
          dur: 0.4,
          vol: 0.09
        });
      }),
      salvo: () => go("salvo", 0.1, (o, t2) => {
        for (let i = 0; i < 3; i++) T2(o, t2 + i * 0.04, {
          type: "square",
          from: 300 - i * 30,
          to: 120,
          dur: 0.09,
          vol: 0.09
        });
      }),
      dash: () => go("dash", 0.1, (o, t2) => T2(o, t2, {
        type: "sawtooth",
        from: 240,
        to: 820,
        dur: 0.55,
        vol: 0.09
      }))
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/input/input.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/ui/icons-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/ui/icons.js
  var K = "#1d2a52";
  var s = `stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  var fish = (x, y, k, col) => `<g transform="translate(${x} ${y}) scale(${k})"><path fill="${col}" ${s} d="M-3 0l-5-4v8z"/><ellipse cx="2" cy="0" rx="6" ry="3.800" fill="${col}" ${s}/><circle cx="5" cy="-.8" r="1.100" fill="${K}"/></g>`;
  var ICONS = {
    ...kitIcons(K),
    heart: svg(`<path fill="#ff4f5a" ${s} d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/><path fill="#ffc0c4" d="M5 8a2.500 2.500 0 0 1 3-2.500c-1.500.6-1.800 1.600-1.600 3z"/>`),
    rival: svg(`<path fill="#ffb43a" ${s} d="M7 12L1 15.500 8 17z"/><circle cx="13" cy="13" r="7.500" fill="#fff" ${s}/><path fill="#7a4a30" ${s} d="M5.500 11.500a7.700 7.700 0 0 1 15.200 0z"/><circle cx="10.500" cy="13" r="2.900" fill="#fff" stroke="#e8a51a" stroke-width="1.600"/><circle cx="10" cy="13" r="1.200" fill="${K}"/><path fill="none" ${s} d="M5 18.500c2 1.500 4 1 5-.8 1 1.800 3 2.300 5 .8"/>`),
    wave: svg('<path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M2 9c3-4 5-4 7 0s4 4 6 0 4-4 7-1M2 17c3-4 5-4 7 0s4 4 6 0 4-4 7-1"/>'),
    beak: svg(`<path fill="#ffb43a" ${s} d="M2 9c1 11 7 14 11 11 4-2 7-7 9-11z"/><path fill="#ff8f2a" ${s} d="M1.500 5.500C9 4 17 5.500 22.500 8.500L22 10C16 8.500 8 8.500 2 9z"/><path fill="none" ${s} d="M8 14.500c1 2 3 2.500 5 1.500"/>`),
    rate: svg(`${fish(13, 6, 0.72, "#ff8f4a")}${fish(15, 12.5, 0.72, "#ff8f4a")}${fish(13, 19, 0.72, "#ff8f4a")}<path ${s} d="M1.500 6h3M2 12.500h4M1.500 19h3"/>`),
    power: svg(`<circle cx="10" cy="14" r="8" fill="#3a4682" ${s}/><path fill="none" ${s} d="M15.500 8l3-3"/><path fill="#ffd23f" ${s} d="M19 1l1 2.500 2.500 1L20 5.500 19 8l-1-2.500L15.500 4.500 18 3.500z"/><path stroke="#fff" stroke-width="2" stroke-linecap="round" d="M6 11.500a5 5 0 0 1 3-2.500"/>`),
    homing: svg(`<circle cx="15" cy="9" r="7" fill="#fff3d6" ${s}/><circle cx="15" cy="9" r="3" fill="#e8402f" ${s}/><path fill="none" ${s} stroke-dasharray="2.500 2.500" d="M2 21c1-7 5-10 9-11"/><path fill="${K}" d="M12.500 9.500l-4-1.200 1.700 4.200z"/>`),
    twin: svg(`${fish(13, 7, 0.95, "#ff8f4a")}${fish(13, 17, 0.95, "#5a86d8")}`),
    magnet: svg(`<path fill="#e8402f" ${s} d="M3 3h6v9a3 3 0 0 0 6 0V3h6v9a9 9 0 0 1-18 0z"/><path fill="#fff" ${s} d="M3 3h6v4H3zM15 3h6v4h-6z"/>`),
    armor: svg(`<path fill="#7ac8e8" ${s} d="M12 1.500c3 2 6 2.500 9 2.500 0 9-2 15-9 18.500C5 19 3 13 3 4c3 0 6-.5 9-2.500z"/><path fill="#fff" ${s} d="M12 6l1.700 3.700 4 .3-3 2.700.9 4L12 14.600 8.400 16.700l.9-4-3-2.700 4-.3z"/>`),
    splash: svg(`<path fill="#7fe0f4" ${s} d="M12 1.500c2.500 4 3.500 6 3.500 8a3.500 3.500 0 0 1-7 0c0-2 1-4 3.500-8zM4.500 8c1.800 3 2.500 4.500 2.500 6a2.500 2.500 0 0 1-5 0c0-1.500.7-3 2.500-6zM19.500 8c1.800 3 2.500 4.500 2.500 6a2.500 2.500 0 0 1-5 0c0-1.500.7-3 2.500-6z"/><path fill="none" stroke="${K}" stroke-width="2.200" stroke-linecap="round" d="M2 21c3-3 4-3 6.500 0s4 3 6.500 0 4-3 7-.5"/>`)
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/ui/meta-screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/ui/screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/ui/notices.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/ui/hud-base.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/ui/gauge.js
  var gauge = {
    html: `<div class="ammo"></div>`,
    frame(b, run) {
      const el = b.$(".ammo"), n = run.mag();
      b.set("ammo", n + run.ammo.map((k) => k[0]).join(""), () => {
        el.classList.toggle("none", !run.ammo.length);
        el.innerHTML = Array.from({
          length: n
        }, (_, i) => `<i class="${run.ammo[i] || ""}"></i>`).join("");
      });
    }
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/ui/hud.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/core/run-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/core/sim.js
  var dt60 = STEP;
  var hyp = Math.hypot;
  var clamp2 = (v, a, b) => Math.max(a, Math.min(b, v));
  function createRun(opts = {}) {
    const kit = createBase(opts, RUN, {
      start,
      tick,
      revive
    }), { run, rng, extra, emit, lv, add } = kit;
    let id = 1, queue = [], gapT = 0, fishT = 0, jellyT = 3;
    Object.assign(run, {
      pel: {
        x: PEL.x,
        y: PEL.y,
        vx: 0,
        vy: 0,
        wet: false,
        air: PEL.air,
        rest: 0,
        fireT: 0,
        dived: 0
      },
      ammo: [
        "fish",
        "fish",
        "fish",
        "fish",
        "fish"
      ],
      fish: [],
      foes: [],
      shots: [],
      fire: [],
      jelly: [],
      items: [],
      target: null,
      input: {
        x: 0,
        y: 0
      },
      hold: null,
      armor: 0,
      boss: null
    });
    const p = run.pel;
    run.mag = () => PEL.mag + 3 * lv("beak");
    run.goto = (x, y) => {
      run.target = {
        x: clamp2(x, SEA.left, SEA.right),
        y: clamp2(y, SEA.top, SEA.floor)
      };
      run.hold = null;
    };
    run.steer = (x, y) => {
      run.input = {
        x,
        y
      };
      if (x || y) run.target = null;
    };
    run.press = (on) => {
      run.hold = on;
      run.target = null;
    };
    function start(n) {
      run.foes = [];
      run.fire = [];
      run.boss = null;
      run.armor = lv("armor");
      gapT = 0.1;
      queue = [];
      let budget = WAVES.budget(n);
      const isBoss = n % WAVES.boss === 0;
      if (isBoss) budget *= 0.45;
      const fresh = KINDS.find((k) => FOES[k].from === n), pool = KINDS.filter((k) => FOES[k].from <= n);
      const push = (k) => {
        const g = FOES[k].group ? Math.min(6, FOES[k].group - 1 + Math.floor(rng.next() * 3)) : 1;
        queue.push({
          kind: k,
          n: g
        });
        budget -= FOES[k].cost * g;
      };
      if (fresh) push(fresh);
      while (budget > 0) push(pool[Math.floor(rng.next() * pool.length)]);
      if (run.tutorial && n === 1) queue = [
        {
          kind: "gull",
          n: 3
        },
        {
          kind: "gull",
          n: 3
        }
      ];
      if (isBoss) queue.unshift({
        kind: "baron",
        n: 1
      });
      run.total = queue.reduce((s2, q) => s2 + q.n, 0);
      if (!run.fish.length) for (let i = 0; i < 2; i++) school(3 + i * 4);
      emit("wave", {
        n,
        boss: isBoss
      });
    }
    function school(x = SEA.w + 1) {
      const y = rng.range(0.55, 1.75), n = 3 + Math.floor(rng.next() * 3), q = rng.next(), kind = run.level > 1 && q < 0.13 ? "puffer" : run.level > 1 && q < 0.26 ? "sword" : "fish", v = FISH.v * rng.range(0.8, 1.2);
      if (kind !== "fish") run.fish.push({
        id: id++,
        kind,
        x,
        y,
        v,
        ph: rng.range(0, 6)
      });
      else for (let i = 0; i < n; i++) run.fish.push({
        id: id++,
        kind,
        x: x + i * 0.55,
        y: clamp2(y + (i % 2 ? 0.25 : -0.12), 0.4, 1.9),
        v,
        ph: rng.range(0, 6)
      });
    }
    function spawn(kind, x, y, i = 0) {
      const D2 = FOES[kind], n = run.level, hp = D2.boss ? Math.round(BOSS.hp(n / WAVES.boss)) : D2.hp + (kind === "gull" || kind === "rocket" ? 0 : WAVES.hp(n));
      const f = {
        id: id++,
        kind,
        x,
        y,
        y0: y,
        r: D2.r,
        hp,
        max: hp,
        v: D2.v * WAVES.speed(n),
        t: rng.range(0, 0.5),
        ph: i * 0.55,
        lit: 0,
        mode: "go",
        modeT: 0,
        boss: !!D2.boss,
        turn: 0,
        vx: 0,
        vy: 0,
        wind: 0
      };
      if (kind === "rocket") {
        f.mode = "warn";
        f.y = clamp2(p.y, SEA.top, -0.5);
        f.x = SEA.w + 0.6;
        emit("warn", {
          x: SEA.w,
          y: f.y
        });
      }
      run.foes.push(f);
      if (f.boss) run.boss = f;
      if (kind !== "rocket") emit(f.boss ? "bossin" : "spawn", {
        kind,
        x,
        y
      });
    }
    function tick(dt, phase) {
      if (phase === "over") {
        p.vy += 9 * dt;
        p.y = Math.min(SEA.floor, p.y + p.vy * dt);
        move(run.shots, dt);
        return;
      }
      fly(dt);
      fishing(dt);
      shooting(dt, phase);
      if (phase !== "fight") return;
      gapT -= dt;
      if (queue.length && gapT <= 0 && run.foes.length < WAVES.crowd(run.level)) {
        const q = queue.shift(), y = q.kind === "balloon" ? rng.range(-8.6, -5) : q.kind === "diver" ? rng.range(-8.8, -6) : q.kind === "blimp" ? rng.range(-7.5, -3) : q.kind === "baron" ? -5 : rng.range(-7.8, -1.6);
        for (let i = 0; i < q.n; i++) spawn(q.kind, SEA.w + 1 + i * 0.95 + (q.kind === "baron" ? 1.5 : 0), y, i);
        gapT = WAVES.gap(run.level) * (1 + q.n * 0.22) * (run.foes.length < 2 ? 0.7 : 1);
      }
      if (run.level >= JELLY.from && (jellyT -= dt) <= 0) {
        jellyT = JELLY.every / WAVES.speed(run.level) * rng.range(0.7, 1.2);
        run.jelly.push({
          id: id++,
          x: SEA.w + 1,
          y: rng.range(0.8, 1.8),
          ph: rng.range(0, 6),
          t: 0
        });
      }
      for (const f of run.foes) think(f, dt);
      run.foes = run.foes.filter((f) => !f.gone);
      enemyFire(dt);
      crash();
      if (run.phase === "fight" && !queue.length && !run.foes.length) {
        run.fire = [];
        kit.waveDone();
      }
    }
    function fly(dt) {
      let wx = 0, wy = 0;
      const v = PEL.v * (p.wet ? PEL.wet : 1);
      if (run.hold !== null) {
        p.vy += (run.hold ? HOLD.down : -HOLD.up) * dt;
        p.vy = clamp2(p.vy, -HOLD.v, HOLD.v);
        p.vx = (PEL.x + 0.4 - p.x) * 4;
      } else {
        if (run.target) {
          const dx = run.target.x - p.x, dy = run.target.y - p.y, d = hyp(dx, dy), k2 = Math.min(1, d / 0.7);
          if (d > 0.01) {
            wx = dx / d * v * k2;
            wy = dy / d * v * k2;
          }
        } else {
          const d = Math.max(1, hyp(run.input.x, run.input.y));
          wx = run.input.x / d * v * 0.75;
          wy = run.input.y / d * v * 0.75;
        }
        const ax = wx - p.vx, ay = wy - p.vy, a = hyp(ax, ay), k = a > PEL.acc * dt ? PEL.acc * dt / a : 1;
        p.vx += ax * k;
        p.vy += ay * k;
      }
      if (p.rest > 0 && p.y > -0.4) p.vy = Math.min(p.vy, p.y > 0 ? -6 : 0);
      p.x = clamp2(p.x + p.vx * dt, SEA.left, SEA.right);
      const y = p.y + p.vy * dt;
      p.y = clamp2(y, SEA.top, SEA.floor);
      if (y !== p.y) p.vy = 0;
      const wet = p.y > 0;
      if (wet !== p.wet) {
        p.wet = wet;
        emit(wet ? "dive" : "surface", {
          x: p.x,
          y: 0,
          v: Math.abs(p.vy)
        });
        if (wet) {
          run.stats.dives++;
          p.got = 0;
        } else if (lv("splash") && run.phase === "fight") for (let i = 0; i < 1 + 2 * lv("splash"); i++) shoot("drop", p.x + 0.3, -0.2, -Math.PI / 2 + 0.35 + (i - lv("splash")) * 0.28, 11);
      }
      if (wet) {
        p.air -= dt;
        if (p.air <= 0) {
          if (p.rest <= 0) emit("gasp", {
            x: p.x,
            y: p.y
          });
          p.rest = PEL.rest;
          p.air = 0.01;
        }
      } else {
        p.air = Math.min(PEL.air, p.air + dt * 6);
        p.rest = Math.max(0, p.rest - dt);
      }
    }
    function fishing(dt) {
      if ((fishT -= dt) <= 0) {
        fishT = FISH.every * rng.range(0.8, 1.2);
        school();
      }
      const R2 = PEL.catch + 0.35 * lv("magnet");
      for (const f of run.fish) {
        f.x -= f.v * dt;
        f.ph += dt * 4;
        if (f.x < -1) f.gone = true;
        if (!p.wet || run.phase === "over") continue;
        const dx = p.x + 0.25 - f.x, dy = p.y - f.y, d = hyp(dx, dy);
        if (d > R2) {
          if (lv("magnet") && d < R2 + 0.8) {
            f.x += dx / d * 3 * dt;
            f.y += dy / d * 3 * dt;
          }
          continue;
        }
        f.gone = true;
        run.stats.fish++;
        p.got++;
        const full = run.ammo.length >= run.mag();
        if (!full) {
          if (f.kind === "fish") run.ammo.push("fish");
          else run.ammo.unshift(f.kind);
        } else if (f.kind !== "fish") run.ammo[0] = f.kind;
        emit("catch", {
          x: f.x,
          y: f.y,
          kind: f.kind,
          full,
          n: p.got,
          pts: full ? add(15) : 0
        });
      }
      run.fish = run.fish.filter((f) => !f.gone);
      for (const i of run.items) {
        i.t += dt;
        i.x -= 0.5 * dt;
        if (i.y < 0.7) i.y += 1.9 * dt;
        if (i.x < -0.5) i.gone = true;
        if (hyp(i.x - p.x, i.y - p.y) < 0.85) {
          i.gone = true;
          if (i.what === "heart" && kit.heal()) emit("heal", {
            x: i.x,
            y: i.y
          });
          else if (i.what === "find") kit.find(i.x, i.y);
          else emit("star", {
            x: i.x,
            y: i.y,
            pts: add(120)
          });
        }
      }
      run.items = run.items.filter((i) => !i.gone);
    }
    function shoot(kind, x, y, a, v = SHOT.v) {
      run.shots.push({
        id: id++,
        kind,
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        r: kind === "puffer" ? 0.3 : SHOT.r,
        t: 0,
        hit: null,
        dmg: kind === "drop" ? 1 : (kind === "fish" ? 1 : 2) + lv("power")
      });
    }
    const ahead = (f) => f.x > p.x + 0.3 && f.x < SEA.w + 0.2 && f.mode !== "warn" && Math.abs(f.y - p.y) < SHOT.zone + f.r;
    function shooting(dt, phase) {
      p.fireT = Math.max(0, p.fireT - dt);
      if (phase === "fight" && !p.wet && p.fireT <= 0 && p.y < -0.25) {
        if (run.ammo.length && run.foes.some(ahead)) {
          const kind = run.ammo.shift();
          p.fireT = PEL.fire * (1 - 0.13 * lv("rate")) * (kind === "fish" ? 1 : 1.5);
          if (lv("twin") && kind === "fish") {
            shoot(kind, p.x + 0.6, p.y - 0.1, -0.09);
            shoot(kind, p.x + 0.6, p.y + 0.14, 0.09);
          } else shoot(kind, p.x + 0.6, p.y, 0);
          emit("fire", {
            x: p.x + 0.6,
            y: p.y,
            kind
          });
          if (!run.ammo.length) emit("empty");
        }
      }
      const near = (s2) => {
        let b = null, m = 4.5;
        for (const f of run.foes) {
          if (f.x < s2.x || f.mode === "warn") continue;
          const d = hyp(f.x - s2.x, f.y - s2.y);
          if (d < m) {
            m = d;
            b = f;
          }
        }
        return b;
      };
      for (const s2 of run.shots) {
        s2.t += dt;
        if (s2.kind === "drop") s2.vy += 14 * dt;
        else if (lv("homing")) {
          const f = near(s2);
          if (f) {
            const v = hyp(s2.vx, s2.vy), a = Math.atan2(s2.vy, s2.vx), w = Math.atan2(f.y - s2.y, f.x - s2.x), d = clamp2(w - a, -1, 1) * Math.min(1, dt * 2.6 * lv("homing"));
            s2.vx = Math.cos(a + d) * v;
            s2.vy = Math.sin(a + d) * v;
          }
        }
        s2.x += s2.vx * dt;
        s2.y += s2.vy * dt;
        if (s2.x > SEA.w + 0.8 || s2.y > 0.1 || s2.y < SEA.top - 1.5) {
          if (s2.y > 0.1 && s2.kind === "puffer") blow(s2);
          s2.gone = true;
          continue;
        }
        for (const f of run.foes) {
          if (f.gone || f.mode === "warn" || s2.hit && s2.hit.has(f.id) || hyp(f.x - s2.x, f.y - s2.y) > f.r + s2.r) continue;
          if (s2.kind === "puffer") {
            blow(s2);
            s2.gone = true;
            break;
          }
          harm(f, s2.dmg);
          emit("hit", {
            x: s2.x,
            y: s2.y,
            kind: f.kind
          });
          if (s2.kind === "sword") (s2.hit ||= /* @__PURE__ */ new Set()).add(f.id);
          else {
            s2.gone = true;
            break;
          }
        }
        if (!s2.gone) {
          for (const b of run.fire) if (b.kind === "bomb" && !b.gone && hyp(b.x - s2.x, b.y - s2.y) < 0.42) {
            b.gone = true;
            if (s2.kind !== "sword") s2.gone = true;
            emit("pop", {
              x: b.x,
              y: b.y,
              pts: add(20)
            });
            break;
          }
        }
      }
      run.shots = run.shots.filter((s2) => !s2.gone);
    }
    function blow(s2) {
      emit("blast", {
        x: s2.x,
        y: Math.min(s2.y, 0),
        r: FISH.bomb
      });
      for (const f of run.foes) if (!f.gone && f.mode !== "warn" && hyp(f.x - s2.x, f.y - s2.y) < FISH.bomb + f.r) harm(f, 1 + s2.dmg);
      for (const b of run.fire) if (hyp(b.x - s2.x, b.y - s2.y) < FISH.bomb) b.gone = true;
    }
    function harm(f, dmg) {
      if (f.gone) return;
      f.hp -= dmg;
      f.lit = 0.13;
      if (f.hp > 0) {
        if (f.boss) emit("bosshit", {
          x: f.x,
          y: f.y,
          hp: f.hp / f.max
        });
        return;
      }
      f.gone = true;
      run.stats.kos++;
      const combo = kit.bump();
      emit("ko", {
        kind: f.kind,
        x: f.x,
        y: f.y,
        combo,
        pts: add(FOES[f.kind].pts * kit.times()),
        boss: f.boss
      });
      if (f.boss) {
        run.stats.bosses++;
        run.boss = null;
        queue = queue.filter((q) => q.kind === "gull").slice(0, 1);
        for (const o of run.foes) if (!o.gone) harm(o, 99);
        run.fire = [];
        item("heart", f.x - 1, f.y);
        item("find", f.x, f.y);
      } else {
        const q = extra.next();
        if (q < 0.035) item("find", f.x, f.y);
        else if (q < 0.06 && run.hearts < 3) item("heart", f.x, f.y);
        else if (q < 0.09) item("star", f.x, f.y);
      }
    }
    const item = (what, x, y) => run.items.push({
      id: id++,
      what,
      x,
      y,
      t: 0
    });
    const bomb = (f, vx, vy, kind = "ball") => run.fire.push({
      id: id++,
      kind,
      x: f.x - f.r * 0.6,
      y: f.y + (kind === "bomb" ? f.r : 0),
      vx,
      vy,
      t: 0
    });
    function aimed(f, spread = 0, v = FIRE.fan) {
      const a = Math.atan2(p.y - f.y, p.x - f.x) + spread, k = v * Math.min(1.7, WAVES.speed(run.level));
      bomb(f, Math.cos(a) * k, Math.sin(a) * k);
    }
    function think(f, dt) {
      const D2 = FOES[f.kind], sp = WAVES.speed(run.level);
      f.t += dt;
      f.modeT += dt;
      f.lit = Math.max(0, f.lit - dt);
      const every = (D2.every || 9) / Math.min(2, 0.7 + 0.3 * sp);
      f.wind = D2.every ? clamp2(1 - (every - f.t) / 0.5, 0, 1) : 0;
      if (f.kind === "gull") {
        f.x -= f.v * dt;
        f.y0 += clamp2(p.y - 0.2 - f.y0, -1, 1) * 0.55 * sp * dt;
        f.y = Math.min(-0.45, f.y0 + Math.sin(f.modeT * 2.2 - f.ph) * 0.75);
      } else if (f.kind === "balloon") {
        f.x -= f.v * dt;
        f.y = f.y0 + Math.sin(f.modeT * 1.3) * 0.3;
        if (f.t > every && f.x < SEA.w - 0.3 && f.x > 1) {
          f.t = 0;
          bomb(f, clamp2((p.x - f.x) * 0.35, -2.4, 1), 0.6, "bomb");
          emit("drop", {
            x: f.x,
            y: f.y
          });
        }
      } else if (f.kind === "rocket") {
        if (f.mode === "warn") {
          if (f.modeT < D2.warn * 0.55) f.y += clamp2(p.y - f.y, -1, 1) * 3 * dt;
          f.y = Math.min(f.y, -0.45);
          if (f.modeT > D2.warn) {
            f.mode = "go";
            emit("rocket", {
              x: f.x,
              y: f.y
            });
          }
        } else {
          f.x -= f.v * dt;
          if (f.x < -1) {
            f.gone = true;
            return;
          }
        }
      } else if (f.kind === "diver") {
        if (f.mode === "go") {
          f.x -= f.v * dt;
          if (f.x < 7.6 + f.id % 3 * 0.6) {
            f.mode = "aim";
            f.modeT = 0;
            f.a = Math.atan2(p.y - f.y, p.x - f.x);
            emit("tele", {
              x: f.x,
              y: f.y
            });
          }
        } else if (f.mode === "aim") {
          if (f.modeT < D2.aim * 0.6) f.a = Math.atan2(Math.min(p.y, -0.5) - f.y, p.x - f.x);
          if (f.modeT > D2.aim) {
            f.mode = "dash";
            f.modeT = 0;
          }
        } else {
          f.x += Math.cos(f.a) * D2.dash * sp * dt;
          f.y += Math.sin(f.a) * D2.dash * sp * dt;
          if (f.y > -0.5) {
            f.y = -0.5;
            f.a = Math.PI;
          }
        }
      } else if (f.kind === "blimp") {
        f.x -= f.v * dt * (f.x < 5.5 ? 1.8 : 1);
        f.y = f.y0 + Math.sin(f.modeT * 0.8) * 0.5;
        if (f.t > every && f.x < SEA.w && f.x > 3) {
          f.t = 0;
          for (const s2 of [
            -0.3,
            0,
            0.3
          ]) aimed(f, s2);
          emit("fan", {
            x: f.x,
            y: f.y
          });
        }
      } else if (f.boss) {
        f.x += (BOSS.x - f.x) * Math.min(1, dt * 1.1);
        f.y = -4.8 + Math.sin(f.modeT * 0.62 * Math.min(1.8, sp)) * 3.1;
        if (f.t > every && f.x < SEA.w + 0.2) {
          f.t = 0;
          const k = f.turn++ % 3, hard = run.level / WAVES.boss;
          if (k === 0) {
            const m = Math.min(4, 1 + Math.ceil(hard / 2));
            for (let i = -m; i <= m; i++) aimed(f, i * 0.24);
            emit("fan", {
              x: f.x,
              y: f.y
            });
          } else if (k === 1) for (let i = 0; i < Math.min(4, Math.ceil(hard)); i++) spawn("rocket", 0, 0);
          else for (let i = 0; i < 3 + Math.min(3, hard); i++) spawn("gull", f.x + 0.3 + i * 0.8, f.y + 0.5, i);
        }
      }
      if (!f.boss && f.x < -1.1) {
        f.x = SEA.w + 1.2;
        f.v *= 1.15;
        f.mode = "go";
        f.modeT = 0;
        f.y0 = f.y = clamp2(p.y + rng.range(-1, 1), -8.2, -1.2);
        f.back = (f.back || 0) + 1;
        if (run.combo) {
          run.combo = 0;
          emit("comboend");
        }
      }
    }
    function enemyFire(dt) {
      for (const b of run.fire) {
        b.t += dt;
        if (b.kind === "bomb") b.vy = Math.min(FIRE.bomb * 1.4, b.vy + 6 * dt);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.y > 0) {
          b.gone = true;
          emit("plop", {
            x: b.x,
            y: 0
          });
        } else if (b.x < -0.6 || b.x > SEA.w + 1 || b.y < SEA.top - 1.5) b.gone = true;
        else if (hyp(b.x - p.x, b.y - p.y) < FIRE.r + PEL.r * 0.8) {
          b.gone = true;
          ouch("fire");
        }
      }
      run.fire = run.fire.filter((b) => !b.gone);
    }
    function crash() {
      for (const f of run.foes) if (!f.gone && f.mode !== "warn" && hyp(f.x - p.x, f.y - p.y) < f.r * 0.9 + PEL.r * 0.75) {
        if (ouch(f.kind) && !f.boss) harm(f, 3);
        break;
      }
      for (const j of run.jelly) {
        j.t += dt60;
        j.x -= JELLY.v * WAVES.speed(run.level) * dt60;
        j.yy = j.y + Math.sin(j.t * 1.6 + j.ph) * 0.25;
        if (j.x < -1) j.gone = true;
        else if (p.wet && hyp(j.x - p.x, j.yy - p.y) < JELLY.r + PEL.r * 0.6 && ouch("jelly")) j.gone = true;
      }
      run.jelly = run.jelly.filter((j) => !j.gone);
    }
    function ouch(kind) {
      if (run.safe > 0) return false;
      if (run.armor > 0) {
        run.armor--;
        run.safe = 1;
        emit("block", {
          x: p.x,
          y: p.y
        });
        return true;
      }
      if (!kit.hurt({
        x: p.x,
        y: p.y,
        kind
      })) return false;
      run.fire = run.fire.filter((b) => hyp(b.x - p.x, b.y - p.y) > 2.5);
      return true;
    }
    function revive() {
      run.fire = [];
      p.y = Math.min(p.y, -3);
      p.vy = 0;
      p.air = PEL.air;
      run.ammo = Array(run.mag()).fill("fish");
      for (const f of run.foes) if (!f.boss) f.x = Math.max(f.x, 7);
    }
    run.queued = () => queue.reduce((s2, q) => s2 + q.n, 0);
    kit.begin();
    return run;
  }
  function move(list, dt) {
    for (const s2 of list) {
      s2.x += s2.vx * dt;
      s2.y += s2.vy * dt;
    }
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/core/bot.js
  var KIND = {
    good: {
      think: 0.1,
      look: 0.75,
      err: 0.12,
      xs: [
        1.4,
        2.6,
        4
      ]
    },
    casual: {
      think: 0.24,
      look: 0.5,
      err: 0.9,
      xs: [
        1.6,
        2.8
      ]
    },
    novice: {
      think: 0.4,
      err: 0.6
    },
    wild: {
      think: 0.5
    },
    idle: {
      think: 9
    }
  };
  var BOTS = Object.keys(KIND);
  var WANT = [
    "heart",
    "armor",
    "twin",
    "power",
    "beak",
    "homing",
    "rate",
    "magnet",
    "splash"
  ];
  var hyp2 = Math.hypot;
  var clamp3 = (v, a, b) => Math.max(a, Math.min(b, v));
  function judge(run, tx, ty, K2, hungry) {
    const p = run.pel;
    let val = 0;
    for (let t2 = 0.06; t2 < K2.look; t2 += 0.09) {
      const D2 = hyp2(tx - p.x, ty - p.y) || 1, k = Math.min(1, t2 * PEL.v * 0.85 / D2), x = p.x + (tx - p.x) * k, y = p.y + (ty - p.y) * k, w = 1.3 - t2 / K2.look;
      if (y < 0.1) {
        for (const f of run.foes) {
          const v = f.mode === "dash" ? [
            Math.cos(f.a) * 10,
            Math.sin(f.a) * 10
          ] : f.mode === "warn" || f.boss ? [
            0,
            0
          ] : [
            -f.v,
            0
          ];
          if (f.mode === "warn") {
            if (Math.abs(f.y - y) < 0.9) val -= 3 * w;
            continue;
          }
          if (f.mode === "aim") {
            const dx = x - f.x, dy = y - f.y, off = Math.abs(-dx * Math.sin(f.a) + dy * Math.cos(f.a));
            if (off < 0.9) val -= 5 * w;
          }
          const d = hyp2(f.x + v[0] * t2 - x, f.y + v[1] * t2 - y) - f.r - PEL.r;
          if (d < 0.1) val -= 45 * w;
          else if (d < 0.8) val -= 6 * w * (0.8 - d);
        }
        for (const b of run.fire) {
          const d = hyp2(b.x + b.vx * t2 - x, b.y + b.vy * t2 - y);
          if (d < 0.65) val -= 45 * w;
          else if (d < 1.1) val -= 5 * w;
        }
      } else for (const j of run.jelly) if (hyp2(j.x - 1.1 * t2 - x, (j.yy ?? j.y) - y) < 0.95) val -= 40 * w;
    }
    if (ty > 0) {
      if (p.rest > 0 || p.air < 0.5) return val - 60;
      let best = 0;
      for (const f of run.fish) best += Math.max(0, 1.5 - hyp2(f.x - 0.4 - tx, f.y - ty));
      val += best * hungry * 5 - 3 * (1 - hungry);
    } else if (run.ammo.length) {
      let aim = 0;
      for (const f of run.foes) if (f.x > tx + 0.7 && f.x < SEA.w && f.mode !== "warn") aim = Math.max(aim, (f.boss ? 9 : 12 - f.x * 0.5) * Math.max(0, 1 - Math.abs(f.y - ty) / 1.5));
      val += aim * (1.2 - hungry);
    }
    for (const i of run.items) val += Math.max(0, 2 - hyp2(i.x - tx, i.y - ty)) * 5;
    return val - Math.abs(ty + 4) * 0.06 - hyp2(tx - p.x, ty - p.y) * 0.15;
  }
  function createBot(kind = "good", seed = 1) {
    const K2 = KIND[kind] || KIND.good, rng = createRng(hashSeed(seed, kind));
    let wait = 0, fill = false;
    return {
      kind,
      act(run, dt) {
        if (run.phase === "choose") {
          pickCard(run, WANT, kind === "good" || kind === "casual", rng);
          return;
        }
        if ((wait -= dt) > 0 || kind === "idle") return;
        wait = K2.think * rng.range(0.8, 1.2);
        const p = run.pel;
        if (kind === "wild") {
          run.goto(rng.range(SEA.left, SEA.right), rng.range(SEA.top, SEA.floor));
          return;
        }
        if (run.ammo.length < 2) fill = true;
        if (run.ammo.length >= run.mag() * 0.8) fill = false;
        if (kind === "novice") {
          if (fill) {
            const f = run.fish.filter((x) => x.x > 0.8 && x.x < 6).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
            if (p.rest > 0 || p.air < 0.3) run.goto(p.x, -2);
            else run.goto(f ? f.x - 0.3 : 3, f ? f.y : 1);
            return;
          }
          const F = run.foes.filter((f) => f.x > p.x + 0.6 && f.mode !== "warn").sort((a, b) => a.x - b.x)[0];
          run.goto(1.8, clamp3((F ? F.y : -4) + rng.gauss() * K2.err, SEA.top, -0.8));
          return;
        }
        const hungry = fill ? 1 : clamp3(1 - run.ammo.length / run.mag(), 0.05, 0.6), ys = [
          -9,
          -8,
          -7,
          -6,
          -5,
          -4,
          -3,
          -2,
          -1,
          0.7,
          1.4
        ];
        let best = -1e9, to = [
          p.x,
          p.y
        ];
        for (const x of K2.xs) for (const y of [
          ...ys,
          p.y
        ]) {
          const val = judge(run, x, y, K2, hungry) + rng.gauss() * K2.err * 4;
          if (val > best) {
            best = val;
            to = [
              x,
              y
            ];
          }
        }
        run.goto(to[0], to[1] + rng.gauss() * K2.err * 0.3);
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/meta/rivals.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/meta/ads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/flow.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/action.js
  function createCommon({ store, music, sfx, renderer, particles: P2, hud }, fx, S3) {
    const introduce = (id) => {
      const s2 = store.data.intro;
      if (id === S3.first || s2[id]) return;
      s2[id] = 1;
      hud.card(renderer.icon(id), t("new." + id), t(`new.${id}.t`));
    };
    const num = (e, color = "#fff", size = 0.62) => P2.text(e.x, e.y - 0.4, `+${formatNumber(e.pts)}`, color, size);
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
          P2.crumbs(e.x, e.y, S3.colors, 7 + big * 40, 7 + big * 6);
          P2.ring(e.x, e.y, "#fff", 0.7 + big * 2, 0.25 + big * 0.3);
          if (e.combo && e.combo % 10 === 0) {
            const m = S3.me(run);
            P2.text(m.x, m.y - 1, t("pop.combo", {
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
            P2.confetti(e.x, e.y, 60);
            P2.ember(e.x, e.y, 26);
          } else fx.shake(0.1);
          return true;
        }
        case "hurt":
          sfx.hurt();
          hud.hit?.();
          renderer.bump();
          P2.ring(e.x, e.y, "#ff5a6a", 1.3, 0.35);
          P2.crumbs(e.x, e.y, [
            "#ff5a6a",
            "#fff"
          ], 14, 7);
          fx.shake(0.55);
          fx.slow(0.22, 0.25);
          fx.vibrate(90);
          return true;
        case "block":
          sfx.block();
          P2.ring(e.x, e.y, "#7af0ff", 1.5, 0.4);
          P2.text(e.x, e.y - 0.8, t("pop.block"), "#7af0ff", 0.6, 1);
          fx.shake(0.25);
          return true;
        case "heal":
          sfx.heal();
          P2.text(e.x, e.y - 0.6, t("pop.heart"), "#ff8aa0", 0.7, 1.2);
          P2.ring(e.x, e.y, "#ff8aa0", 1.1, 0.4);
          return true;
        case "find":
          sfx.find();
          P2.text(e.x, e.y - 0.6, t("album." + e.item), "#8affd0", 0.6, 1.3);
          P2.spark(e.x, e.y, "#8affd0", 12, 5);
          return true;
        case "star":
          sfx.star();
          num(e, "#ffd23f", 0.66);
          P2.spark(e.x, e.y, "#ffd23f", 12, 6);
          return true;
        case "clear": {
          const m = S3.me(run);
          sfx.clear();
          hud.banner(t("ban.clear"), "gold", e.clean ? t("ban.clean", {
            n: formatNumber(e.clean)
          }) : "");
          P2.confetti(m.x, m.y, 46);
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/game.js
  var GAIN = 1.3;
  function createGame(env) {
    const { store, sfx, renderer, particles: P2, hud } = env;
    return createFlow(env, (fx) => {
      let grab = null, keys = {
        left: 0,
        right: 0,
        up: 0,
        down: 0
      }, told = {}, live = null;
      const mode = () => store.data.settings.controls, fresh = () => store.data.best.level < 4;
      const common = createCommon(env, fx, {
        first: "gull",
        me: (run) => run.pel,
        colors: [
          "#fff",
          "#fff",
          "#aab6d4",
          "#e8402f",
          "#ffd23f"
        ]
      });
      const splash = (x, n = 12) => {
        P2.crumbs(x, 0, [
          "#dffaff",
          "#9fe4f0",
          "#fff"
        ], n, 8, Math.PI / 2);
        P2.ring(x, 0, "#fff", 0.8, 0.3);
      };
      function handle(events, run) {
        for (const e of events) {
          if (common(e, run)) {
            if (e.type === "ko" && !e.boss) P2.smoke(e.x, e.y, "#fff", 5, 0.45, 3);
            continue;
          }
          switch (e.type) {
            case "dive":
              splash(e.x, 14);
              sfx.dive();
              fx.vibrate(8);
              break;
            case "surface":
              splash(e.x, 8);
              sfx.surface();
              if (run.tutorial && !told.up) {
                told.up = 1;
                hud.hint(t("hint.fire"), 3.6);
              }
              break;
            case "gasp":
              sfx.gasp();
              P2.text(e.x, e.y - 0.7, t("pop.air"), "#bff4ff", 0.6, 1);
              break;
            case "catch":
              sfx.gulp(e.n);
              P2.spark(e.x, e.y, e.kind === "fish" ? "#ffd9a0" : "#ffe14a", 5, 3);
              if (e.full && !e.pts) break;
              if (e.pts) common.num(e, "#ffd9a0", 0.4);
              if (e.kind !== "fish") {
                common.introduce(e.kind);
                P2.text(e.x, e.y - 0.4, t("pop." + e.kind), "#ffe14a", 0.6, 1);
              }
              break;
            case "fire":
              renderer.fire();
              sfx.shoot(e.kind);
              P2.smoke(e.x + 0.4, e.y - 0.3, "#fff", 2, 0.22, 1.5);
              break;
            case "empty":
              sfx.empty();
              if (fresh()) hud.hint(t("hint.empty"), 2.8);
              break;
            case "hit":
              sfx.thud();
              P2.spark(e.x, e.y, "#ffd23f", 5, 5);
              break;
            case "bosshit":
              fx.shake(0.25);
              P2.crumbs(e.x - 0.6, e.y, [
                "#e8402f",
                "#fff1cf"
              ], 7, 7);
              break;
            case "blast":
              P2.ring(e.x, e.y, "#ffe14a", e.r, 0.4);
              P2.crumbs(e.x, e.y, [
                "#ffe14a",
                "#fff"
              ], 20, 9);
              sfx.boom(0.5);
              fx.shake(0.4);
              break;
            case "pop":
              P2.spark(e.x, e.y, "#ffd23f", 9, 5);
              sfx.pop();
              common.num(e, "#fff", 0.42);
              break;
            case "plop":
              P2.crumbs(e.x, 0, [
                "#dffaff",
                "#fff"
              ], 4, 4);
              sfx.plop();
              break;
            case "warn":
              sfx.warn();
              common.introduce("rocket");
              break;
            case "rocket":
              sfx.rocket();
              break;
            case "drop":
              sfx.drop();
              break;
            case "fan":
              sfx.salvo();
              break;
            case "tele":
              sfx.dash();
              break;
            default:
          }
        }
      }
      return {
        start(run) {
          grab = null;
          live = run;
          keys = {
            left: 0,
            right: 0,
            up: 0,
            down: 0
          };
          told = {};
          renderer.clear();
          P2.setTurned(false);
        },
        handle,
        update(run) {
          live = run;
          if (run.jelly.some((j) => j.x < 9.5)) common.introduce("jelly");
          if (run.tutorial && run.level === 1 && run.phase !== "over" && run.stats.fish < 4) {
            const q = renderer.toScreen(run.pel.x, -1.2);
            hud.hand(mode() === "hold" ? "tap" : "updown", q.x + (mode() === "hold" ? 40 : 0), q.y, t("tut." + mode()));
          } else hud.hand(null);
          if (run.tutorial && run.level === 1 && run.stats.kos >= 4 && !told.sea) {
            told.sea = 1;
            hud.hint(t("hint.sea"), 4);
          }
        },
        draw(run, o) {
          renderer.render(run, o);
        },
        pointer(type, p, run) {
          if (type === "hover") return;
          if (mode() === "hold") {
            if (type === "down") run.press(true);
            else if (type === "up" || type === "cancel") run.press(false);
            return;
          }
          if (type === "up" || type === "cancel") {
            grab = null;
            run.goto(run.pel.x, run.pel.y);
            return;
          }
          const q = renderer.toWorld(p.x, p.y);
          if (type === "down") {
            grab = {
              x: q.x,
              y: q.y,
              px: run.pel.x,
              py: run.pel.y
            };
            run.goto(run.pel.x, run.pel.y);
            return;
          }
          if (!grab) return;
          const x = grab.px + (q.x - grab.x) * GAIN, y = grab.py + (q.y - grab.y) * GAIN;
          run.goto(x, y);
          grab = {
            x: q.x,
            y: q.y,
            px: run.target.x,
            py: run.target.y
          };
        },
        key(name, down, run) {
          if (mode() === "hold" && (name === "fire" || name === "down" || name === "enter")) {
            run.press(down);
            return true;
          }
          if (!(name in keys)) return false;
          if (run.hold !== null) run.goto(run.pel.x, run.pel.y);
          keys[name] = down ? 1 : 0;
          run.steer(keys.right - keys.left, keys.down - keys.up);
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
          if (live) {
            if (live.hold) live.press(false);
            live.steer(0, 0);
          }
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
          "tip.sea",
          "tip.special",
          "tip.bomb"
        ][run.seed % 3]
      };
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PELICANNON/src/main.js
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
