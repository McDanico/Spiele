// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/meta/common.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/meta/content.js
  var GAME = {
    id: "parrydise",
    name: "PARRYDISE",
    logo: [
      "PARRY",
      "DISE"
    ]
  };
  var CONTROL_MODES = [
    "tap",
    "flick"
  ];
  var SETTINGS = {};
  var SETTING_TOGGLES = [];
  var WORLDS = [
    "beach",
    "jungle",
    "lagoon",
    "temple",
    "volcano"
  ];
  var LEVELS_PER_WORLD = 4;
  var ITEMS = [
    ...items("coat", {
      pink: "common",
      coral: "common",
      sky: "common",
      mint: "rare",
      violet: "rare",
      sunset: "rare",
      swan: "epic",
      midnight: "epic",
      gold: "legendary"
    }),
    ...items("hat", {
      none: "common",
      straw: "common",
      band: "common",
      cap: "rare",
      party: "rare",
      phones: "rare",
      pirate: "epic",
      wizard: "epic",
      crown: "legendary"
    }),
    ...items("sash", {
      teal: "common",
      sun: "common",
      dots: "rare",
      night: "rare",
      royal: "epic"
    }),
    ...nationItems("sash"),
    ...items("blade", {
      steel: "common",
      palm: "common",
      ice: "rare",
      candy: "rare",
      star: "epic",
      rainbow: "legendary"
    })
  ];
  var DEFAULTS = {
    coat: "coat_pink",
    hat: "hat_none",
    sash: "sash_teal",
    blade: "blade_steel"
  };
  var TRAILS = {
    steel: [
      "#ffffff",
      "#cfeeff"
    ],
    palm: [
      "#7dff8a",
      "#eaffc8"
    ],
    ice: [
      "#6ad4ff",
      "#ffffff"
    ],
    candy: [
      "#ff6ab8",
      "#ffe0f0"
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
  var SWATCH = (it) => it.slot === "blade" ? band(TRAILS[it.key]) : null;
  var LEVEL_UNLOCKS = [
    "hat_straw",
    "sash_sun",
    "coat_coral",
    "blade_palm",
    "sash_de",
    "hat_band",
    "coat_sky",
    "hat_cap",
    "blade_ice",
    "sash_at",
    "coat_mint",
    "hat_party",
    "sash_ch",
    "sash_dots",
    "coat_violet",
    "hat_phones",
    "blade_candy",
    "sash_fr",
    "coat_sunset",
    "sash_night",
    "hat_pirate",
    "coat_swan",
    "sash_royal",
    "blade_star",
    "hat_wizard",
    "coat_midnight",
    "blade_rainbow",
    "coat_gold",
    "hat_crown"
  ];
  var ALBUM = [
    {
      title: "world.0",
      items: [
        "shell",
        "sunglasses",
        "icecream",
        "pearl"
      ]
    },
    {
      title: "world.1",
      items: [
        "mango",
        "orchid",
        "beetle",
        "idol"
      ]
    },
    {
      title: "world.2",
      items: [
        "starfish",
        "float",
        "snorkel",
        "trident"
      ]
    },
    {
      title: "world.3",
      items: [
        "torch",
        "mask",
        "scroll",
        "emerald"
      ]
    },
    {
      title: "world.4",
      items: [
        "chili",
        "drum",
        "opal",
        "dragonegg"
      ]
    }
  ];
  var TASKS = [
    {
      id: "kos",
      base: 25,
      per: 3,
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
      base: 12,
      per: 1.5,
      coins: 90,
      xp: 80,
      max: true
    },
    {
      id: "perfects",
      base: 15,
      per: 3,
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
      id: "fiestas",
      base: 2,
      per: 0.3,
      coins: 100,
      xp: 90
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
      100
    ]),
    {
      id: "perfects100",
      test: (s2) => stat(s2, "perfects") >= 100,
      xp: 200
    },
    {
      id: "fiestas25",
      test: (s2) => stat(s2, "fiestas") >= 25,
      xp: 250
    }
  ];
  var RIVALS = [
    {
      id: "one",
      score: 3e3,
      levels: 4,
      coins: 150
    },
    {
      id: "two",
      score: 22e3,
      levels: 8,
      coins: 350
    },
    {
      id: "three",
      score: 11e4,
      levels: 14,
      coins: 800
    }
  ];
  var RIVAL_GROW = 1.5;
  var DAILY = {
    bot: "casual",
    share: 0.8,
    min: 2500,
    max: 6e4,
    maxTime: 600,
    maxLevel: 14
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/meta/cosmetics.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/meta/save.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/i18n/kit-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/i18n/more-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/i18n/de.js
  var de_default = {
    ...more_de_default,
    "title.first": "Schlag alles zur\xFCck \u2013 im richtigen Moment!",
    "title.keys": "Pfeiltasten oder mit der Maus klicken",
    "set.c.tap": "Tippen",
    "set.c.flick": "Wischen",
    "set.c.note.tap": "Tipp dorthin, wo Fernando zuschlagen soll.",
    "set.c.note.flick": "Wisch in die Richtung, egal wo auf dem Bild.",
    "card.blade": "L\xE4ngere Klinge",
    "card.blade.t": "Fernando trifft weiter weg.",
    "card.arc": "Breiter Hieb",
    "card.arc.t": "Ein Schlag deckt mehr Richtungen ab.",
    "card.focus": "Scharfer Blick",
    "card.focus.t": "Der perfekte Moment dauert l\xE4nger.",
    "card.shield": "Federschild",
    "card.shield.t": "F\xE4ngt in jeder Welle einen Treffer ab.",
    "card.burst": "Knallnuss",
    "card.burst.t": "Zur\xFCckgeschlagenes knallt und trifft Nachbarn.",
    "card.slow": "Siesta",
    "card.slow.t": "Alles fliegt langsamer.",
    "card.twin": "Doppelnuss",
    "card.twin.t": "Aus einer Nuss werden zwei.",
    "card.gold": "Goldene Feder",
    "card.gold.t": "Mehr Punkte f\xFCr alles.",
    "offer.title.plucked": "GERUPFT!",
    "offer.text": "Weiter mit 2 Herzen und einer Fiesta.",
    "offer.yes": "Weiterfechten",
    "over.plucked": "GERUPFT!",
    "over.kos": "Banditen",
    "daily.title": "Duell des Tages",
    "rival.name": "Don Banano",
    "rival.short": "Banano",
    "rival.one": "Lehrling",
    "rival.two": "R\xE4uber",
    "rival.three": "Boss der Bosse",
    "rival.starts": "Don Banano sch\xE4lt eine Banane",
    "rival.out": "{r} ist bei {n} ausgerutscht!",
    "rival.next": "Als N\xE4chstes: {x} mit {n}",
    "ban.rival": "BANANO GESCHLAGEN!",
    "world.0": "Sonnenstrand",
    "world.1": "Dschungel",
    "world.2": "Lila Lagune",
    "world.3": "Alter Tempel",
    "world.4": "Vulkaninsel",
    "album.shell": "Muschel",
    "album.sunglasses": "Sonnenbrille",
    "album.icecream": "Eist\xFCte",
    "album.pearl": "Perle",
    "album.mango": "Mango",
    "album.orchid": "Orchidee",
    "album.beetle": "Schillerk\xE4fer",
    "album.idol": "Goldfigur",
    "album.starfish": "Seestern",
    "album.float": "Schwimmreifen",
    "album.snorkel": "Schnorchel",
    "album.trident": "Dreizack",
    "album.torch": "Fackel",
    "album.mask": "Tanzmaske",
    "album.scroll": "Schriftrolle",
    "album.emerald": "Smaragd",
    "album.chili": "Feuerchili",
    "album.drum": "Trommel",
    "album.opal": "Opal",
    "album.dragonegg": "Drachenei",
    "slot.coat": "Federn",
    "slot.sash": "Sch\xE4rpe",
    "slot.blade": "Hieb",
    "item.coat_pink": "Flamingo",
    "item.coat_coral": "Koralle",
    "item.coat_sky": "Himmel",
    "item.coat_mint": "Minze",
    "item.coat_violet": "Veilchen",
    "item.coat_sunset": "Abendrot",
    "item.coat_swan": "Schwan",
    "item.coat_midnight": "Mitternacht",
    "item.coat_gold": "Gold",
    "item.sash_teal": "T\xFCrkis",
    "item.sash_sun": "Sonne",
    "item.sash_dots": "P\xFCnktchen",
    "item.sash_night": "Nacht",
    "item.sash_royal": "K\xF6niglich",
    "item.blade_steel": "Stahl",
    "item.blade_palm": "Palme",
    "item.blade_ice": "Eis",
    "item.blade_candy": "Bonbon",
    "item.blade_star": "Sternenstaub",
    "item.blade_rainbow": "Regenbogen",
    "task.kos": "Besiege {n} Banditen",
    "task.perfects": "Triff {n}-mal perfekt",
    "task.fiestas": "Feiere {n} Fiestas",
    "task.bosses": "Besiege Don Banano {n}-mal",
    "ach.kos100": "100 Banditen besiegt",
    "ach.kos1000": "1.000 Banditen besiegt",
    "ach.kos5000": "5.000 Banditen besiegt",
    "ach.combo1": "30er-Serie",
    "ach.combo2": "100er-Serie",
    "ach.boss1": "Don Banano besiegt",
    "ach.boss25": "Don Banano 25-mal besiegt",
    "ach.perfects100": "100-mal perfekt",
    "ach.fiestas25": "25 Fiestas gefeiert",
    "ban.boss": "DON BANANO!",
    "ban.bossdown": "AUSGERUTSCHT!",
    "ban.fiesta": "FIESTA!",
    "ban.fiesta.t": "Alles perfekt, doppelte Punkte",
    "pop.perfect": "PERFEKT!",
    "pop.block": "ABGEFANGEN!",
    "pop.heart": "+1 Herz",
    "tut.tap": "Jetzt hierhin tippen!",
    "tut.flick": "Jetzt hierhin wischen!",
    "hint.first": "Warte, bis die Kokosnuss im wei\xDFen Ring ist.",
    "hint.early": "Noch etwas warten: Im wei\xDFen Ring ist es perfekt!",
    "hint.fiesta": "Zehn perfekte Schl\xE4ge = Fiesta!",
    "hint.puffer": "Kugelfische nicht schlagen!",
    "new.crab": "Krabbe",
    "new.crab.t": "Wirft nichts, rennt selbst los. Hau sie weg!",
    "new.puffer": "Kugelfisch",
    "new.puffer.t": "NICHT schlagen! Lass ihn einfach vorbei.",
    "new.gift": "Geschenk",
    "new.gift.t": "Schlag es auf!",
    "new.toucan": "Tukan",
    "new.toucan.t": "Spuckt drei Beeren hintereinander.",
    "new.wasp": "Wespe",
    "new.wasp.t": "Schnell und zickzack.",
    "new.turtle": "Schildkr\xF6te",
    "new.turtle.t": "Ein perfekter Schlag knackt den Panzer.",
    "new.gorilla": "Don Banano",
    "new.gorilla.t": "Schlag seine F\xE4sser perfekt zur\xFCck!",
    "tip.wait": "Tipp: Schlag erst im wei\xDFen Ring. Dann fliegt alles zur\xFCck zum Werfer.",
    "tip.puffer": "Tipp: Gelbe Kugelfische in Ruhe lassen, das gibt sogar Punkte.",
    "tip.fiesta": "Tipp: In der Fiesta trifft jeder Schlag rundherum. Tipp so schnell du kannst!"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/i18n/kit-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/i18n/more-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/i18n/en.js
  var en_default = {
    ...more_en_default,
    "title.first": "Strike everything back \u2013 at the right moment!",
    "title.keys": "Arrow keys or click with the mouse",
    "set.c.tap": "Tap",
    "set.c.flick": "Swipe",
    "set.c.note.tap": "Tap where Fernando should strike.",
    "set.c.note.flick": "Swipe in the direction, anywhere on the screen.",
    "card.blade": "Longer blade",
    "card.blade.t": "Fernando reaches further.",
    "card.arc": "Wide slash",
    "card.arc.t": "One strike covers more directions.",
    "card.focus": "Sharp eye",
    "card.focus.t": "The perfect moment lasts longer.",
    "card.shield": "Feather shield",
    "card.shield.t": "Catches one hit in every wave.",
    "card.burst": "Banger nut",
    "card.burst.t": "What you send back bursts and hits neighbours.",
    "card.slow": "Siesta",
    "card.slow.t": "Everything flies slower.",
    "card.twin": "Double nut",
    "card.twin.t": "One nut becomes two.",
    "card.gold": "Golden feather",
    "card.gold.t": "More points for everything.",
    "offer.title.plucked": "PLUCKED!",
    "offer.text": "Go on with 2 hearts and a fiesta.",
    "offer.yes": "Keep fencing",
    "over.plucked": "PLUCKED!",
    "over.kos": "Bandits",
    "daily.title": "Duel of the day",
    "rival.name": "Don Banano",
    "rival.short": "Banano",
    "rival.one": "Apprentice",
    "rival.two": "Robber",
    "rival.three": "Boss of bosses",
    "rival.starts": "Don Banano peels a banana",
    "rival.out": "{r} slipped at {n}!",
    "rival.next": "Next: {x} with {n}",
    "ban.rival": "BANANO BEATEN!",
    "world.0": "Sunny Beach",
    "world.1": "Jungle",
    "world.2": "Purple Lagoon",
    "world.3": "Old Temple",
    "world.4": "Volcano Isle",
    "album.shell": "Sea shell",
    "album.sunglasses": "Sunglasses",
    "album.icecream": "Ice cream",
    "album.pearl": "Pearl",
    "album.mango": "Mango",
    "album.orchid": "Orchid",
    "album.beetle": "Shiny beetle",
    "album.idol": "Golden idol",
    "album.starfish": "Starfish",
    "album.float": "Swim ring",
    "album.snorkel": "Snorkel",
    "album.trident": "Trident",
    "album.torch": "Torch",
    "album.mask": "Dance mask",
    "album.scroll": "Scroll",
    "album.emerald": "Emerald",
    "album.chili": "Fire chili",
    "album.drum": "Drum",
    "album.opal": "Opal",
    "album.dragonegg": "Dragon egg",
    "slot.coat": "Feathers",
    "slot.sash": "Sash",
    "slot.blade": "Slash",
    "item.coat_pink": "Flamingo",
    "item.coat_coral": "Coral",
    "item.coat_sky": "Sky",
    "item.coat_mint": "Mint",
    "item.coat_violet": "Violet",
    "item.coat_sunset": "Sunset",
    "item.coat_swan": "Swan",
    "item.coat_midnight": "Midnight",
    "item.coat_gold": "Gold",
    "item.sash_teal": "Teal",
    "item.sash_sun": "Sun",
    "item.sash_dots": "Dots",
    "item.sash_night": "Night",
    "item.sash_royal": "Royal",
    "item.blade_steel": "Steel",
    "item.blade_palm": "Palm",
    "item.blade_ice": "Ice",
    "item.blade_candy": "Candy",
    "item.blade_star": "Stardust",
    "item.blade_rainbow": "Rainbow",
    "task.kos": "Beat {n} bandits",
    "task.perfects": "Land {n} perfect strikes",
    "task.fiestas": "Have {n} fiestas",
    "task.bosses": "Beat Don Banano {n} times",
    "ach.kos100": "100 bandits beaten",
    "ach.kos1000": "1,000 bandits beaten",
    "ach.kos5000": "5,000 bandits beaten",
    "ach.combo1": "Streak of 30",
    "ach.combo2": "Streak of 100",
    "ach.boss1": "Beat Don Banano",
    "ach.boss25": "Beat Don Banano 25 times",
    "ach.perfects100": "100 perfect strikes",
    "ach.fiestas25": "25 fiestas",
    "ban.boss": "DON BANANO!",
    "ban.bossdown": "SLIPPED!",
    "ban.fiesta": "FIESTA!",
    "ban.fiesta.t": "All perfect, double points",
    "pop.perfect": "PERFECT!",
    "pop.block": "CAUGHT IT!",
    "pop.heart": "+1 heart",
    "tut.tap": "Tap here now!",
    "tut.flick": "Swipe this way now!",
    "hint.first": "Wait until the coconut is in the white ring.",
    "hint.early": "Wait a little longer: the white ring is perfect!",
    "hint.fiesta": "Ten perfect strikes = fiesta!",
    "hint.puffer": "Do not strike puffer fish!",
    "new.crab": "Crab",
    "new.crab.t": "Throws nothing, comes running. Strike it!",
    "new.puffer": "Puffer fish",
    "new.puffer.t": "Do NOT strike! Just let it pass.",
    "new.gift": "Present",
    "new.gift.t": "Strike it open!",
    "new.toucan": "Toucan",
    "new.toucan.t": "Spits three berries in a row.",
    "new.wasp": "Wasp",
    "new.wasp.t": "Fast, in zigzag.",
    "new.turtle": "Turtle",
    "new.turtle.t": "A perfect strike cracks the shell.",
    "new.gorilla": "Don Banano",
    "new.gorilla.t": "Send his barrels back with perfect strikes!",
    "tip.wait": "Tip: Strike in the white ring. Then everything flies back to the thrower.",
    "tip.puffer": "Tip: Leave yellow puffer fish alone, you even get points.",
    "tip.fiesta": "Tip: During a fiesta every strike hits all around. Tap as fast as you can!"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/core/data.js
  var RING = {
    out: 4.55,
    start: 6.2,
    body: 0.55
  };
  var SLASH = {
    reach: 1.95,
    half: 0.92,
    time: 0.1,
    lock: 0.3,
    after: 0.06,
    sweet: 1.3,
    tol: 0.4
  };
  var FOES = {
    monkey: {
      hp: 1,
      pts: 80,
      from: 1,
      cost: 1,
      every: 2.3,
      throws: 3,
      shot: "coco",
      leap: 3.3
    },
    crab: {
      hp: 1,
      pts: 60,
      from: 1,
      cost: 0.8,
      walk: 2.1
    },
    toucan: {
      hp: 1,
      pts: 130,
      from: 3,
      cost: 1.5,
      every: 3,
      throws: 2,
      shot: "berry",
      salvo: 3,
      leap: 3.8
    },
    wasp: {
      hp: 1,
      pts: 110,
      from: 5,
      cost: 1.2,
      walk: 4.3,
      zig: 0.5
    },
    turtle: {
      hp: 2,
      pts: 150,
      from: 6,
      cost: 1.6,
      walk: 2.5,
      back: 3.3
    },
    gorilla: {
      hp: 9,
      pts: 1200,
      from: 99,
      cost: 0,
      every: 1.7,
      throws: 5,
      shot: "barrel",
      leap: 2.9,
      boss: true
    }
  };
  var KINDS = Object.keys(FOES);
  var SHOTS = {
    coco: {
      v: 4.2,
      pts: 20
    },
    berry: {
      v: 4.9,
      pts: 20
    },
    barrel: {
      v: 3.9,
      pts: 30,
      curve: 0.5
    }
  };
  var BACK = 12;
  var DRIFT = {
    puffer: {
      v: 1.9,
      from: 2,
      pts: 60
    },
    gift: {
      v: 1.7,
      from: 1
    }
  };
  var BOSS = {
    hp: (k) => 6 + 3 * k + 0.4 * k * k,
    salvo: (k) => Math.min(5, 1 + k)
  };
  var FIESTA = {
    need: 10,
    time: 5
  };
  var WAVES = {
    boss: 4,
    budget: (n) => 4.5 + 1.5 * (n - 1) + 0.04 * (n - 1) ** 2,
    crowd: (n) => Math.min(9, 1.6 + 0.45 * n),
    gap: (n) => 1.15 / (1 + 0.075 * (n - 1)),
    speed: (n) => 0.78 + 0.036 * (n - 1) + 34e-4 * Math.max(0, n - 7) ** 2
  };
  var cardAfter = (n) => n === 1 || n % 2 === 0;
  var CARDS = {
    blade: {
      max: 3,
      by: 0.2
    },
    arc: {
      max: 3,
      by: 0.16
    },
    focus: {
      max: 3,
      by: 0.09
    },
    shield: {
      max: 1,
      by: 1
    },
    burst: {
      max: 3,
      by: 0.35
    },
    slow: {
      max: 4,
      by: 0.07
    },
    twin: {
      max: 1,
      by: 1
    },
    gold: {
      max: 4,
      by: 0.15
    },
    heart: {
      max: 9
    }
  };
  var RUN = {
    hearts: 3,
    maxHearts: 5,
    safe: 1.1,
    reason: "plucked",
    combo: {
      step: 10,
      time: 5
    },
    wave: 150,
    intro: 1.1,
    clear: 1.5,
    pay: {
      ko: 0.8,
      xp: 1.6
    },
    stats: {
      perfects: 0,
      fiestas: 0
    },
    cards: CARDS,
    cardAfter
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/meta/progression.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/render/palette.js
  var INK = "#4a1838";
  var WORLD = {
    beach: {
      sea: [
        "#3fd6d0",
        "#1a9fc4"
      ],
      foam: "#e8fffb",
      sand: [
        "#ffe9b0",
        "#f6c97c"
      ],
      ring: "#e8ad5c",
      leaf: [
        "#3fbf6a",
        "#1f8a58"
      ],
      bloom: "#ff5a8a",
      light: "#fff6c8"
    },
    jungle: {
      sea: [
        "#2f9e6e",
        "#146050"
      ],
      foam: "#c8ffd0",
      sand: [
        "#d9e08a",
        "#a4b45a"
      ],
      ring: "#7f9240",
      leaf: [
        "#2fa84a",
        "#146a3c"
      ],
      bloom: "#ffb52a",
      light: "#eaffb0"
    },
    lagoon: {
      sea: [
        "#8a7af0",
        "#4a4ac8"
      ],
      foam: "#eae6ff",
      sand: [
        "#ffe0ee",
        "#f0a8cc"
      ],
      ring: "#d97cb0",
      leaf: [
        "#3fc0c0",
        "#1f8098"
      ],
      bloom: "#fff07a",
      light: "#ffe0fb"
    },
    temple: {
      sea: [
        "#f0a45a",
        "#d0643c"
      ],
      foam: "#fff0d0",
      sand: [
        "#ece0cc",
        "#c4b094"
      ],
      ring: "#9c8668",
      leaf: [
        "#8aa844",
        "#5a7a30"
      ],
      bloom: "#4ad0e0",
      light: "#fff0c0"
    },
    volcano: {
      sea: [
        "#ff6a3a",
        "#b01f3a"
      ],
      foam: "#ffe08a",
      sand: [
        "#8a6a80",
        "#5c4460"
      ],
      ring: "#3e2c48",
      leaf: [
        "#c84a5a",
        "#8a2a48"
      ],
      bloom: "#ffd23f",
      light: "#ffb05a"
    }
  };
  var COAT = {
    pink: [
      "#ff8ab8",
      "#e8508c"
    ],
    coral: [
      "#ff8a6a",
      "#e0523c"
    ],
    sky: [
      "#7ac8ff",
      "#3a86d8"
    ],
    mint: [
      "#7fe8c0",
      "#38ae88"
    ],
    violet: [
      "#b892ff",
      "#7a4ed8"
    ],
    sunset: [
      "#ffc05a",
      "#ff5a7a"
    ],
    swan: [
      "#ffffff",
      "#c8d4ee"
    ],
    midnight: [
      "#5a5aa8",
      "#2c2a68"
    ],
    gold: [
      "#ffd84a",
      "#e0961a"
    ]
  };
  var SASH = {
    teal: [
      "#1fc4bc"
    ],
    sun: [
      "#ffd23f"
    ],
    dots: [
      "#ff4a5a",
      "#fff"
    ],
    night: [
      "#2c2a68",
      "#ffd23f"
    ],
    royal: [
      "#7a3ad8",
      "#ffd23f"
    ]
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/render/draw-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/render/figures.js
  function drawHero(c, { look = {}, f = 0, mood = "", t: t2 = 0, blade = null, cols = [
    "#fff"
  ], glow = 0 }) {
    const [a, b] = COAT[look.coat] || COAT.pink, s2 = Math.cos(f) < -0.05 ? -1 : 1, bob = Math.sin(t2 * 3.4) * 0.02;
    if (blade === null) blade = s2 > 0 ? -0.7 + Math.sin(t2 * 2) * 0.08 : Math.PI + 0.7 - Math.sin(t2 * 2) * 0.08;
    c.save();
    c.scale(s2, 1);
    tube(c, [
      0.02,
      0.28,
      0.04,
      0.5,
      0.02,
      0.74
    ], 0.075, b);
    tube(c, [
      0.02,
      0.74,
      0.1,
      0.72,
      0.18,
      0.75
    ], 0.07, b);
    tube(c, [
      -0.1,
      0.28,
      -0.32,
      0.4,
      -0.06,
      0.52
    ], 0.07, b);
    for (const q of [
      -0.35,
      0,
      0.35
    ]) {
      c.save();
      c.translate(-0.32, 0.02 + bob);
      c.rotate(-0.5 + q);
      ell(c, -0.16, 0, 0.2, 0.085);
      paint(c, q ? b : a);
      c.restore();
    }
    ell(c, 0, 0.06 + bob, 0.4, 0.31, -0.12);
    paint(c, grad(c, -0.25, 0.4, a, b));
    c.save();
    ell(c, 0, 0.06 + bob, 0.375, 0.285, -0.12);
    c.clip();
    c.rotate(0.62);
    c.beginPath();
    c.rect(-0.02, -0.5, 0.17, 1);
    const nat = NATIONS[look.sash];
    flag(c, colsOf(SASH, look.sash), nat ? [
      -0.02,
      -0.5,
      0.17,
      1
    ] : [
      -0.02,
      -0.5,
      0.17,
      1
    ], nat && dirOf(look.sash) === "h" ? "v" : "v");
    if (look.sash === "dots" || look.sash === "night") for (let i = 0; i < 5; i++) {
      ell(c, 0.065, -0.34 + i * 0.17, 0.034);
      c.fillStyle = SASH[look.sash][1];
      c.fill();
    }
    c.restore();
    ell(c, -0.1, 0.03 + bob, 0.22, 0.15, 0.25);
    paint(c, a);
    curve(c, [
      -0.24,
      0.09 + bob,
      -0.12,
      0.17 + bob,
      0.02,
      0.1 + bob
    ]);
    paint(c, null, b, 0.04);
    const nx = 0.26, ny = -0.56 + bob * 1.6;
    tube(c, [
      0.24,
      -0.02 + bob,
      0.56,
      -0.2 + bob,
      0.32,
      -0.34 + bob,
      0.16,
      -0.44 + bob,
      nx,
      ny
    ], 0.13, a);
    c.save();
    c.translate(nx, ny);
    ell(c, 0, -0.02, 0.205, 0.185);
    paint(c, a);
    c.beginPath();
    c.moveTo(0.14, -0.1);
    c.quadraticCurveTo(0.44, -0.12, 0.42, 0.14);
    c.quadraticCurveTo(0.38, 0.26, 0.3, 0.17);
    c.quadraticCurveTo(0.27, 0.06, 0.13, 0.07);
    c.closePath();
    paint(c, "#fff3e0");
    c.beginPath();
    c.moveTo(0.4, 0);
    c.quadraticCurveTo(0.46, 0.18, 0.36, 0.215);
    c.quadraticCurveTo(0.29, 0.18, 0.29, 0.08);
    c.closePath();
    c.fillStyle = INK;
    c.fill();
    c.save();
    c.scale(s2, 1);
    eyes(c, s2 * 0.02, -0.05, 0.085, 0.082, f, mood, t2);
    c.restore();
    if (mood === "angry" || mood === "happy") {
      ell(c, -0.1, 0.05, 0.045, 0.03);
      c.fillStyle = "#ff5a7a";
      c.globalAlpha = 0.6;
      c.fill();
      c.globalAlpha = 1;
    }
    if (look.hat && look.hat !== "none") {
      c.save();
      c.translate(-0.02, -0.15);
      c.rotate(-0.1);
      c.scale(0.68, 0.68);
      hat(c, look.hat, t2);
      c.restore();
    }
    c.restore();
    c.restore();
    c.save();
    c.translate(s2 * 0.12, 0.06 + bob);
    c.rotate(blade);
    if (glow) {
      c.globalAlpha = 0.4 + 0.3 * Math.sin(t2 * 20);
      rr(c, 0.2, -0.12, 1.12, 0.24, 0.12);
      c.fillStyle = cols[0];
      c.fill();
      c.globalAlpha = 1;
    }
    tube(c, [
      0,
      0,
      0.12,
      0.05,
      0.26,
      0
    ], 0.13, b);
    rr(c, 0.4, -0.035, 0.86, 0.07, 0.03);
    paint(c, cols[0], INK, 0.045);
    ell(c, 0.38, 0, 0.07, 0.15);
    paint(c, "#ffd23f");
    ell(c, 0.28, 0, 0.09, 0.05);
    paint(c, "#8a4a2a");
    ell(c, 1.28, 0, 0.055);
    paint(c, "#ff5a5a", INK, 0.035);
    c.restore();
  }
  var face = (c, x, y, f, mood, t2, gap = 0.12, r = 0.1) => eyes(c, x, y, gap, r, f, mood || "angry", t2);
  var DRAW = {
    monkey(c, { t: t2, f, mood, wind = 0, shot = 1 }) {
      tube(c, [
        -0.2,
        0.3,
        -0.62,
        0.34,
        -0.5,
        0.02,
        -0.44,
        -0.12,
        -0.34,
        -0.04
      ], 0.07, "#8a5430");
      ell(c, 0, 0.24, 0.27, 0.25);
      paint(c, "#a4683c");
      ell(c, 0, 0.27, 0.16, 0.16);
      c.fillStyle = "#f0c48a";
      c.fill();
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.33, -0.14, 0.11, 0.12);
        paint(c, "#f0c48a");
        ell(c, s2 * 0.14, 0.48, 0.12, 0.07);
        paint(c, "#a4683c");
      }
      ell(c, 0, -0.15, 0.33, 0.29);
      paint(c, "#a4683c");
      c.beginPath();
      c.ellipse(0, -0.07, 0.25, 0.2, 0, 0, T);
      c.fillStyle = "#f0c48a";
      c.fill();
      face(c, 0, -0.15, f, mood, t2);
      c.beginPath();
      c.arc(0, 0, 0.08, 0.15, Math.PI - 0.15);
      paint(c, null, INK, 0.035);
      c.beginPath();
      c.moveTo(-0.31, -0.24);
      c.quadraticCurveTo(0, -0.62, 0.31, -0.24);
      c.quadraticCurveTo(0, -0.36, -0.31, -0.24);
      c.closePath();
      paint(c, "#ff4a5a");
      const y = 0.1 - wind * 0.62;
      tube(c, [
        0.22,
        0.14,
        0.46,
        0.14 - wind * 0.1,
        0.4,
        y
      ], 0.1, "#a4683c");
      if (shot) {
        c.save();
        c.translate(0.4, y - 0.14);
        c.scale(0.72, 0.72);
        SHOT.coco(c, t2);
        c.restore();
      }
    },
    crab(c, { t: t2, f, mood, mode }) {
      const w = mode === "in" ? t2 * 16 : t2 * 5;
      for (const s2 of [
        -1,
        1
      ]) for (let i = 0; i < 3; i++) {
        const k = Math.sin(w + i * 2 + s2) * 0.06;
        tube(c, [
          s2 * 0.26,
          0.16 + i * 0.05,
          s2 * (0.46 + i * 0.02),
          0.12 + i * 0.09 + k,
          s2 * (0.5 - i * 0.04),
          0.36 + i * 0.06 + k
        ], 0.06, "#d83a3a");
      }
      for (const s2 of [
        -1,
        1
      ]) {
        const o = 0.25 + Math.abs(Math.sin(t2 * 6)) * 0.35;
        tube(c, [
          s2 * 0.3,
          0.02,
          s2 * 0.52,
          -0.06,
          s2 * 0.46,
          -0.24
        ], 0.09, "#ff5a4a");
        c.save();
        c.translate(s2 * 0.46, -0.36);
        c.scale(s2, 1);
        for (const q of [
          -1,
          1
        ]) {
          c.save();
          c.rotate(q * o - 0.2);
          c.beginPath();
          c.ellipse(0, -0.1, 0.09, 0.17, q * 0.25, 0, T);
          paint(c, "#ff5a4a");
          c.restore();
        }
        c.restore();
      }
      c.beginPath();
      c.ellipse(0, 0.12, 0.38, 0.27, 0, 0, T);
      paint(c, grad(c, -0.15, 0.4, "#ff7a5a", "#d8322f"));
      for (const s2 of [
        -1,
        1
      ]) {
        c.beginPath();
        c.moveTo(s2 * 0.13, -0.08);
        c.lineTo(s2 * 0.14, -0.24);
        paint(c, null, INK, 0.06);
      }
      face(c, 0, -0.27, f, mood, t2, 0.14, 0.11);
      c.beginPath();
      c.arc(0, 0.2, 0.1, Math.PI * 1.1, Math.PI * 1.9);
      paint(c, null, INK, 0.04);
    },
    toucan(c, { t: t2, f, mood, wind = 0 }) {
      const s2 = Math.cos(f) < 0 ? -1 : 1, fl = Math.sin(t2 * 13) * 0.22;
      c.save();
      c.scale(s2, 1);
      c.translate(0, Math.sin(t2 * 4) * 0.05);
      poly(c, [
        [
          -0.24,
          0.12
        ],
        [
          -0.6,
          0.3
        ],
        [
          -0.54,
          0.06
        ]
      ]);
      paint(c, "#2a2a50");
      ell(c, -0.06, 0.1, 0.31, 0.29);
      paint(c, "#33336a");
      ell(c, 0.06, 0.12, 0.17, 0.2);
      c.fillStyle = "#fff6d8";
      c.fill();
      c.save();
      c.translate(-0.12, 0.06);
      c.rotate(-0.5 - fl * 2);
      ell(c, -0.16, -0.02, 0.3, 0.12);
      paint(c, "#4a4a98");
      c.restore();
      ell(c, 0.08, -0.2, 0.22, 0.21);
      paint(c, "#33336a");
      const o = wind * 0.2;
      c.beginPath();
      c.moveTo(0.24, -0.34);
      c.quadraticCurveTo(0.7, -0.4, 0.74, -0.08);
      c.quadraticCurveTo(0.5, -0.18, 0.26, -0.16);
      c.closePath();
      paint(c, "#ffb52a");
      c.save();
      c.translate(0.26, -0.14);
      c.rotate(o);
      c.beginPath();
      c.moveTo(0, -0.02);
      c.quadraticCurveTo(0.3, -0.04, 0.42, 0.06);
      c.quadraticCurveTo(0.2, 0.12, 0, 0.05);
      c.closePath();
      paint(c, "#ff7a3a");
      c.restore();
      c.scale(s2, 1);
      eyes(c, s2 * 0.1, -0.23, 0, 0.12, f, mood || "angry", t2, 1);
      c.restore();
    },
    wasp(c, { t: t2, f, mood }) {
      const s2 = Math.cos(f) < 0 ? -1 : 1;
      c.save();
      c.scale(s2, 1);
      for (const q of [
        0,
        1
      ]) {
        c.save();
        c.translate(-0.04 + q * 0.12, -0.18);
        c.rotate(-0.5 + q * 0.7 + Math.sin(t2 * 60) * 0.25);
        ell(c, 0, -0.2, 0.11, 0.24);
        paint(c, "rgba(230,250,255,0.85)");
        c.restore();
      }
      poly(c, [
        [
          -0.4,
          0.06
        ],
        [
          -0.62,
          0.16
        ],
        [
          -0.38,
          0.2
        ]
      ]);
      paint(c, INK);
      ell(c, -0.14, 0.1, 0.33, 0.22, 0.15);
      paint(c, "#ffd23f");
      c.save();
      ell(c, -0.14, 0.1, 0.3, 0.19, 0.15);
      c.clip();
      c.fillStyle = INK;
      for (const x of [
        -0.36,
        -0.18,
        0
      ]) c.fillRect(x, -0.2, 0.08, 0.6);
      c.restore();
      ell(c, 0.22, -0.03, 0.2, 0.19);
      paint(c, "#ffb02a");
      for (const q of [
        0,
        1
      ]) {
        curve(c, [
          0.24 + q * 0.06,
          -0.2,
          0.3 + q * 0.1,
          -0.36,
          0.42 + q * 0.06,
          -0.34 + q * 0.06
        ]);
        paint(c, null, INK, 0.04);
      }
      c.scale(s2, 1);
      eyes(c, s2 * 0.24, -0.04, 0.08, 0.085, f, mood || "angry", t2);
      c.restore();
    },
    turtle(c, { t: t2, f, mood, mode, hurt = 0 }) {
      const w = Math.sin(t2 * (mode === "in" ? 14 : 4)) * 0.06;
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.32, 0.36 + w * s2, 0.13, 0.1);
        paint(c, "#6fc06a");
      }
      ell(c, 0, 0.12, 0.48, 0.38);
      paint(c, grad(c, -0.3, 0.5, "#4a8ad8", "#2a5aa8"));
      c.save();
      ell(c, 0, 0.12, 0.45, 0.35);
      c.clip();
      for (const [x, y] of [
        [
          0,
          0.02
        ],
        [
          -0.32,
          0.1
        ],
        [
          0.32,
          0.1
        ],
        [
          -0.17,
          0.34
        ],
        [
          0.17,
          0.34
        ]
      ]) {
        c.beginPath();
        for (let i = 0; i < 6; i++) c.lineTo(x + Math.cos(i * 1.047) * 0.15, y + Math.sin(i * 1.047) * 0.13);
        c.closePath();
        paint(c, "#7ab4f4", "#23508e", 0.035);
      }
      if (hurt) {
        curve(c, [
          -0.2,
          -0.14,
          0.02,
          0.02,
          -0.08,
          0.14,
          0.06,
          0.24,
          0.02,
          0.4
        ]);
        paint(c, null, INK, 0.06);
      }
      c.restore();
      rr(c, -0.5, 0.36, 1, 0.12, 0.06);
      paint(c, "#ffe08a");
      ell(c, 0, -0.26, 0.24, 0.21);
      paint(c, "#7fd078");
      face(c, 0, -0.29, f, mood, t2, 0.1, 0.09);
      c.beginPath();
      c.moveTo(-0.08, -0.14);
      c.lineTo(0.08, -0.14);
      paint(c, null, INK, 0.035);
    },
    // boss Don Banano: gorilla with a barrel
    gorilla(c, { t: t2, f, mood, wind = 0, hurt = 0, mode }) {
      const b = Math.sin(t2 * 3) * 0.03;
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.4, 0.98, 0.3, 0.16);
        paint(c, "#3a3050");
      }
      ell(c, 0, 0.4 + b, 0.78, 0.68);
      paint(c, grad(c, -0.3, 1, "#6a5a8a", "#43385e"), INK, 0.08);
      ell(c, 0, 0.44 + b, 0.46, 0.44);
      c.fillStyle = "#a898c4";
      c.fill();
      poly(c, [
        [
          -0.16,
          -0.08 + b
        ],
        [
          0.16,
          -0.08 + b
        ],
        [
          0.1,
          0.44 + b
        ],
        [
          0,
          0.56 + b
        ],
        [
          -0.1,
          0.44 + b
        ]
      ]);
      paint(c, "#ffd23f");
      for (let i = 0; i < 3; i++) {
        ell(c, 0, 0.06 + i * 0.16 + b, 0.05);
        c.fillStyle = "#ff4a5a";
        c.fill();
      }
      for (const s2 of [
        -1,
        1
      ]) {
        const up = s2 > 0 ? wind : mode === "in" ? 0.8 : 0.1;
        tube(c, [
          s2 * 0.62,
          0.1 + b,
          s2 * 1.12,
          0.3 - up * 0.7,
          s2 * (0.98 - up * 0.2),
          0.72 - up * 1.5
        ], 0.32, "#5a4c78");
        ell(c, s2 * (0.98 - up * 0.2), 0.78 - up * 1.55, 0.22, 0.2);
        paint(c, "#8a7aa8");
      }
      if (mode !== "in") {
        c.save();
        c.translate(0.98 - wind * 0.2, 0.44 - wind * 1.55);
        SHOT.barrel(c, t2);
        c.restore();
      }
      c.save();
      c.translate(0, -0.42 + b);
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.5, 0.02, 0.12, 0.14);
        paint(c, "#a898c4");
      }
      ell(c, 0, 0, 0.5, 0.44);
      paint(c, "#5a4c78", INK, 0.08);
      ell(c, 0, 0.14, 0.38, 0.28);
      paint(c, "#a898c4");
      face(c, 0, -0.06, f, mood, t2, 0.17, 0.13);
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.06, 0.12, 0.035, 0.025);
        c.fillStyle = INK;
        c.fill();
      }
      rr(c, -0.2, 0.2, 0.4, 0.14, 0.05);
      paint(c, "#fff", INK, 0.05);
      for (const x of [
        -0.1,
        0,
        0.1
      ]) {
        c.beginPath();
        c.moveTo(x, 0.2);
        c.lineTo(x, 0.34);
        paint(c, null, INK, 0.03);
      }
      ell(c, 0, -0.4, 0.56, 0.11);
      paint(c, "#fff3d0", INK, 0.07);
      rr(c, -0.31, -0.68, 0.62, 0.28, 0.1);
      paint(c, "#fff3d0", INK, 0.07);
      rr(c, -0.31, -0.5, 0.62, 0.09, 0.02);
      paint(c, "#ff4a5a");
      tube(c, [
        0.06,
        -0.52,
        0.32,
        -0.56,
        0.36,
        -0.8
      ], 0.11, "#ffd23f");
      if (hurt > 0.45) {
        rr(c, -0.46, -0.24, 0.3, 0.1, 0.04);
        paint(c, "#ffe6c0", INK, 0.04);
      }
      c.restore();
    }
  };
  var SHOT = {
    coco(c, t2) {
      c.save();
      c.rotate(t2 * 9);
      ell(c, 0, 0, 0.27);
      paint(c, "#8a5430", INK, 0.065);
      for (const [x, y] of [
        [
          -0.09,
          -0.06
        ],
        [
          0.08,
          -0.07
        ],
        [
          0,
          0.08
        ]
      ]) {
        ell(c, x, y, 0.045);
        c.fillStyle = INK;
        c.fill();
      }
      ell(c, -0.12, -0.15, 0.06, 0.035, -0.7);
      c.fillStyle = "rgba(255,255,255,0.7)";
      c.fill();
      c.restore();
    },
    berry(c, t2) {
      ell(c, 0, 0, 0.21);
      paint(c, "#ff3d6a", INK, 0.06);
      ell(c, -0.07, -0.08, 0.06, 0.04, -0.6);
      c.fillStyle = "#fff";
      c.fill();
      poly(c, [
        [
          -0.02,
          -0.2
        ],
        [
          0.14,
          -0.34
        ],
        [
          0.12,
          -0.16
        ]
      ]);
      paint(c, "#4ac05a", INK, 0.04);
    },
    barrel(c, t2) {
      c.save();
      c.rotate(t2 * 7);
      rr(c, -0.3, -0.25, 0.6, 0.5, 0.14);
      paint(c, "#d08a3c", INK, 0.07);
      c.fillStyle = "#5a5474";
      c.fillRect(-0.21, -0.24, 0.08, 0.48);
      c.fillRect(0.13, -0.24, 0.08, 0.48);
      star(c, 0, 0, 0.1);
      c.fillStyle = "#ffe9a0";
      c.fill();
      c.restore();
    },
    // do not touch
    puffer(c, t2, f = 0) {
      const p = 1 + Math.sin(t2 * 5) * 0.05;
      c.save();
      c.scale(p, p);
      star(c, 0, 0, 0.5, 14, 0.72, t2 * 0.3);
      paint(c, "#ffe14a", INK, 0.05);
      ell(c, 0, 0, 0.36);
      paint(c, grad(c, -0.36, 0.36, "#ffd23f", "#fff6d0"), INK, 0.05);
      eyes(c, 0, -0.07, 0.14, 0.1, f, "happy", t2 + 1);
      ell(c, 0, 0.12, 0.075, 0.055);
      paint(c, "#ff7a9a", INK, 0.035);
      c.restore();
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.24, 0.06, 0.05, 0.035);
        c.fillStyle = "rgba(255,90,120,0.6)";
        c.fill();
      }
    },
    gift(c, t2) {
      c.save();
      c.rotate(Math.sin(t2 * 3) * 0.12);
      for (const s2 of [
        -1,
        1
      ]) {
        c.beginPath();
        c.moveTo(s2 * 0.26, -0.2);
        c.lineTo(s2 * 0.4, -0.52);
        paint(c, null, INK, 0.035);
      }
      c.beginPath();
      c.arc(0, -0.5, 0.46, Math.PI, 0);
      c.quadraticCurveTo(0.23, -0.6, 0, -0.48);
      c.quadraticCurveTo(-0.23, -0.6, -0.46, -0.5);
      c.closePath();
      paint(c, "#4ae0d0");
      c.beginPath();
      c.moveTo(-0.15, -0.55);
      c.quadraticCurveTo(-0.12, -0.9, 0, -0.95);
      c.quadraticCurveTo(0.12, -0.9, 0.15, -0.55);
      c.closePath();
      c.fillStyle = "#fff";
      c.fill();
      rr(c, -0.28, -0.2, 0.56, 0.46, 0.06);
      paint(c, "#ff5a9a");
      c.fillStyle = "#ffd23f";
      c.fillRect(-0.06, -0.18, 0.12, 0.42);
      c.fillRect(-0.26, -0.02, 0.52, 0.1);
      c.restore();
    }
  };
  var W = "#ffffff";
  var G = "#ffd23f";
  var R = "#ff5a5a";
  var B = "#4ab4ff";
  var N = "#5fd06a";
  var O = "#ff9a3a";
  var V = "#a87aff";
  var P = "#ff8ac0";
  var S2 = "#c4c9e4";
  var M = "#a4683c";
  var Y = "#fff0c0";
  var FINDS = {
    shell: [
      [
        "p",
        [
          [
            0,
            0.36
          ],
          [
            -0.4,
            -0.06
          ],
          [
            -0.3,
            -0.32
          ],
          [
            -0.1,
            -0.4
          ],
          [
            0.1,
            -0.4
          ],
          [
            0.3,
            -0.32
          ],
          [
            0.4,
            -0.06
          ]
        ],
        "#ffb8a0"
      ],
      [
        "k",
        [
          0,
          0.34,
          -0.12,
          0,
          -0.2,
          -0.32
        ],
        0.045
      ],
      [
        "k",
        [
          0,
          0.34,
          0,
          0,
          0,
          -0.38
        ],
        0.045
      ],
      [
        "k",
        [
          0,
          0.34,
          0.12,
          0,
          0.2,
          -0.32
        ],
        0.045
      ]
    ],
    sunglasses: [
      [
        "k",
        [
          -0.12,
          -0.02,
          0,
          -0.1,
          0.12,
          -0.02
        ],
        0.08
      ],
      [
        "r",
        -0.46,
        -0.14,
        0.38,
        0.3,
        0.12,
        "#4a3a8a"
      ],
      [
        "r",
        0.08,
        -0.14,
        0.38,
        0.3,
        0.12,
        "#4a3a8a"
      ],
      [
        "h",
        -0.34,
        -0.04,
        0.06
      ],
      [
        "h",
        0.2,
        -0.04,
        0.06
      ]
    ],
    icecream: [
      [
        "p",
        [
          [
            -0.2,
            0.02
          ],
          [
            0.2,
            0.02
          ],
          [
            0,
            0.48
          ]
        ],
        "#e8a85a"
      ],
      [
        "e",
        -0.1,
        -0.08,
        0.17,
        0.16,
        P
      ],
      [
        "e",
        0.12,
        -0.08,
        0.17,
        0.16,
        "#a8f0d0"
      ],
      [
        "e",
        0,
        -0.26,
        0.18,
        0.17,
        Y
      ],
      [
        "e",
        0.03,
        -0.46,
        0.07,
        0.07,
        R
      ]
    ],
    pearl: [
      [
        "e",
        0,
        0.14,
        0.44,
        0.24,
        V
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
        "#c8a0ff"
      ]
    ],
    mango: [
      [
        "e",
        0,
        0.04,
        0.32,
        0.38,
        O,
        0.5
      ],
      [
        "e",
        0.12,
        0.16,
        0.14,
        0.18,
        R,
        0.5
      ],
      [
        "p",
        [
          [
            -0.14,
            -0.3
          ],
          [
            0.1,
            -0.48
          ],
          [
            0.14,
            -0.3
          ]
        ],
        N
      ],
      [
        "h",
        -0.14,
        -0.08,
        0.07
      ]
    ],
    orchid: [
      [
        "e",
        0,
        -0.26,
        0.15,
        0.2,
        P
      ],
      [
        "e",
        -0.27,
        -0.02,
        0.2,
        0.15,
        P,
        0.3
      ],
      [
        "e",
        0.27,
        -0.02,
        0.2,
        0.15,
        P,
        -0.3
      ],
      [
        "e",
        -0.16,
        0.26,
        0.15,
        0.2,
        P,
        0.5
      ],
      [
        "e",
        0.16,
        0.26,
        0.15,
        0.2,
        P,
        -0.5
      ],
      [
        "e",
        0,
        0.03,
        0.12,
        0.12,
        G
      ]
    ],
    beetle: [
      [
        "k",
        [
          -0.3,
          -0.1,
          -0.42,
          -0.14,
          -0.46,
          -0.24
        ]
      ],
      [
        "k",
        [
          0.3,
          -0.1,
          0.42,
          -0.14,
          0.46,
          -0.24
        ]
      ],
      [
        "k",
        [
          -0.3,
          0.14,
          -0.42,
          0.16,
          -0.46,
          0.28
        ]
      ],
      [
        "k",
        [
          0.3,
          0.14,
          0.42,
          0.16,
          0.46,
          0.28
        ]
      ],
      [
        "e",
        0,
        -0.26,
        0.17,
        0.14,
        "#2f5a4a"
      ],
      [
        "e",
        0,
        0.08,
        0.31,
        0.33,
        "#2fc090"
      ],
      [
        "k",
        [
          0,
          -0.22,
          0,
          0.1,
          0,
          0.4
        ]
      ],
      [
        "h",
        -0.14,
        -0.04,
        0.07
      ]
    ],
    idol: [
      [
        "r",
        -0.24,
        -0.4,
        0.48,
        0.62,
        0.12,
        G
      ],
      [
        "r",
        -0.32,
        0.2,
        0.64,
        0.2,
        0.05,
        "#d9951a"
      ],
      [
        "e",
        -0.1,
        -0.18,
        0.07,
        0.07,
        N
      ],
      [
        "e",
        0.1,
        -0.18,
        0.07,
        0.07,
        N
      ],
      [
        "r",
        -0.12,
        0,
        0.24,
        0.09,
        0.02,
        W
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
    float: [
      [
        "e",
        0,
        0,
        0.42,
        0.42,
        R
      ],
      [
        "p",
        [
          [
            -0.1,
            -0.41
          ],
          [
            0.1,
            -0.41
          ],
          [
            0.06,
            -0.18
          ],
          [
            -0.06,
            -0.18
          ]
        ],
        W
      ],
      [
        "p",
        [
          [
            -0.1,
            0.41
          ],
          [
            0.1,
            0.41
          ],
          [
            0.06,
            0.18
          ],
          [
            -0.06,
            0.18
          ]
        ],
        W
      ],
      [
        "e",
        0,
        0,
        0.18,
        0.18,
        "#bff4ff"
      ]
    ],
    snorkel: [
      [
        "l",
        [
          0.34,
          -0.44,
          0.4,
          0,
          0.36,
          0.2,
          0.3,
          0.36,
          0.06,
          0.3
        ],
        0.08,
        O
      ],
      [
        "r",
        -0.4,
        -0.22,
        0.66,
        0.36,
        0.14,
        B
      ],
      [
        "r",
        -0.32,
        -0.15,
        0.5,
        0.22,
        0.09,
        "#d8f6ff"
      ],
      [
        "h",
        -0.2,
        -0.08,
        0.06
      ]
    ],
    trident: [
      [
        "k",
        [
          0,
          -0.1,
          0,
          0.2,
          0,
          0.48
        ],
        0.09,
        "#8a5430"
      ],
      [
        "k",
        [
          -0.24,
          -0.38,
          -0.26,
          -0.04,
          0,
          -0.06,
          0.26,
          -0.04,
          0.24,
          -0.38
        ],
        0.1,
        INK
      ],
      [
        "k",
        [
          -0.24,
          -0.38,
          -0.26,
          -0.04,
          0,
          -0.06,
          0.26,
          -0.04,
          0.24,
          -0.38
        ],
        0.05,
        G
      ],
      [
        "k",
        [
          0,
          -0.06,
          0,
          -0.2,
          0,
          -0.46
        ],
        0.09,
        INK
      ],
      [
        "k",
        [
          0,
          -0.06,
          0,
          -0.2,
          0,
          -0.46
        ],
        0.045,
        G
      ]
    ],
    torch: [
      [
        "p",
        [
          [
            -0.1,
            -0.02
          ],
          [
            0.1,
            -0.02
          ],
          [
            0.05,
            0.48
          ],
          [
            -0.05,
            0.48
          ]
        ],
        M
      ],
      [
        "r",
        -0.16,
        -0.1,
        0.32,
        0.14,
        0.03,
        S2
      ],
      [
        "e",
        0,
        -0.24,
        0.17,
        0.2,
        O
      ],
      [
        "e",
        0,
        -0.2,
        0.08,
        0.11,
        G
      ]
    ],
    mask: [
      [
        "e",
        0,
        0,
        0.33,
        0.44,
        "#c8763a"
      ],
      [
        "p",
        [
          [
            -0.24,
            -0.16
          ],
          [
            -0.05,
            -0.08
          ],
          [
            -0.22,
            -0.02
          ]
        ],
        W
      ],
      [
        "p",
        [
          [
            0.24,
            -0.16
          ],
          [
            0.05,
            -0.08
          ],
          [
            0.22,
            -0.02
          ]
        ],
        W
      ],
      [
        "p",
        [
          [
            0,
            -0.06
          ],
          [
            0.07,
            0.12
          ],
          [
            -0.07,
            0.12
          ]
        ],
        R
      ],
      [
        "r",
        -0.14,
        0.2,
        0.28,
        0.1,
        0.03,
        W
      ],
      [
        "k",
        [
          -0.2,
          -0.3,
          0,
          -0.38,
          0.2,
          -0.3
        ],
        0.06,
        G
      ]
    ],
    scroll: [
      [
        "r",
        -0.26,
        -0.3,
        0.52,
        0.6,
        0.02,
        Y
      ],
      [
        "r",
        -0.34,
        -0.42,
        0.68,
        0.15,
        0.07,
        "#e8c88a"
      ],
      [
        "r",
        -0.34,
        0.27,
        0.68,
        0.15,
        0.07,
        "#e8c88a"
      ],
      [
        "k",
        [
          -0.16,
          -0.12,
          0,
          -0.18,
          0.16,
          -0.12
        ],
        0.04,
        R
      ],
      [
        "k",
        [
          -0.16,
          0.04,
          0,
          -0.02,
          0.16,
          0.04
        ],
        0.04,
        B
      ]
    ],
    emerald: [
      [
        "p",
        [
          [
            -0.2,
            -0.38
          ],
          [
            0.2,
            -0.38
          ],
          [
            0.36,
            -0.12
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
            -0.36,
            -0.12
          ]
        ],
        "#2fd08a"
      ],
      [
        "p",
        [
          [
            -0.12,
            -0.24
          ],
          [
            0.12,
            -0.24
          ],
          [
            0.2,
            -0.06
          ],
          [
            0.12,
            0.2
          ],
          [
            -0.12,
            0.2
          ],
          [
            -0.2,
            -0.06
          ]
        ],
        "#8affc8"
      ],
      [
        "h",
        -0.12,
        -0.2,
        0.06
      ]
    ],
    chili: [
      [
        "l",
        [
          -0.26,
          -0.22,
          0.02,
          -0.16,
          0.12,
          0.12,
          0.18,
          0.34,
          0.36,
          0.36
        ],
        0.2,
        R
      ],
      [
        "l",
        [
          -0.3,
          -0.26,
          -0.38,
          -0.34,
          -0.34,
          -0.46
        ],
        0.07,
        N
      ],
      [
        "h",
        -0.06,
        -0.14,
        0.06
      ]
    ],
    drum: [
      [
        "r",
        -0.34,
        -0.2,
        0.68,
        0.52,
        0.08,
        R
      ],
      [
        "p",
        [
          [
            -0.34,
            0.3
          ],
          [
            -0.17,
            -0.12
          ],
          [
            0,
            0.3
          ],
          [
            0.17,
            -0.12
          ],
          [
            0.34,
            0.3
          ]
        ],
        G
      ],
      [
        "e",
        0,
        -0.2,
        0.36,
        0.13,
        Y
      ],
      [
        "k",
        [
          -0.1,
          -0.24,
          0.1,
          -0.4,
          0.3,
          -0.46
        ],
        0.06,
        INK
      ]
    ],
    opal: [
      [
        "e",
        0,
        0,
        0.36,
        0.42,
        "#d8f0ff"
      ],
      [
        "e",
        -0.08,
        0.1,
        0.16,
        0.12,
        P
      ],
      [
        "e",
        0.1,
        -0.1,
        0.12,
        0.16,
        "#8affd0"
      ],
      [
        "h",
        -0.12,
        -0.2,
        0.08
      ]
    ],
    dragonegg: [
      [
        "e",
        0,
        0.02,
        0.33,
        0.44,
        V
      ],
      [
        "e",
        -0.1,
        -0.12,
        0.08,
        0.08,
        "#d8b8ff"
      ],
      [
        "e",
        0.12,
        0.04,
        0.09,
        0.09,
        "#d8b8ff"
      ],
      [
        "e",
        -0.08,
        0.22,
        0.07,
        0.07,
        "#d8b8ff"
      ],
      [
        "k",
        [
          0.04,
          -0.4,
          0.12,
          -0.28,
          0.02,
          -0.2
        ],
        0.045
      ]
    ]
  };
  var drawFind = (c, id) => parts(c, FINDS[id] || FINDS.shell);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/render/view.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/render/renderer.js
  function createRenderer(canvas) {
    let ground = null, key = "", cut = null, shake = 0, kx = 1, ky = 1;
    const v = createView(canvas, (z, zoom) => {
      const R2 = RING.out + 0.85, wide = z.w > z.h, top = wide ? 8 : Math.min(96, z.h * 0.12), low = wide ? 8 : 20, h = z.h - top - low;
      z.s = Math.min(z.w, h) / (2 * R2) * zoom;
      kx = clamp(z.w / (2 * R2 * z.s) * zoom, 1, 1.45);
      ky = clamp(h / (2 * R2 * z.s) * zoom, 1, 1.45);
      z.cx = z.w / 2;
      z.cy = top + h / 2;
    }, () => {
      ground = null;
    }), { c, size } = v;
    const far = (d) => clamp((d - 1.9) / (RING.out - 1.9), 0, 1);
    const place = (x, y) => {
      const d = Math.hypot(x, y), k = far(d);
      return {
        x: size.cx + x * size.s * (1 + (kx - 1) * k),
        y: size.cy + y * size.s * (1 + (ky - 1) * k)
      };
    };
    v.toScreen = place;
    const pol = (a, d) => place(Math.cos(a) * d, Math.sin(a) * d);
    const at = (a, d, fn, k = 1) => {
      const p = pol(a, d);
      c.save();
      c.translate(p.x, p.y);
      c.scale(size.s * k, size.s * k);
      fn();
      c.restore();
    };
    function paintGround(id) {
      const W2 = WORLD[id], g = canvas.ownerDocument.createElement("canvas");
      g.width = Math.max(1, canvas.width);
      g.height = Math.max(1, canvas.height);
      const q = g.getContext("2d"), s2 = size.s, { cx, cy } = size;
      q.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      let n = 11;
      const rnd = () => (n = n * 16807 % 2147483647) / 2147483647;
      const sea = q.createRadialGradient(cx, cy, s2 * 3, cx, cy, Math.max(size.w, size.h) * 0.75);
      sea.addColorStop(0, W2.sea[0]);
      sea.addColorStop(1, W2.sea[1]);
      q.fillStyle = sea;
      q.fillRect(0, 0, size.w, size.h);
      q.lineCap = "round";
      q.strokeStyle = W2.foam;
      q.globalAlpha = 0.35;
      q.lineWidth = s2 * 0.09;
      for (let i = 0; i < 46; i++) {
        const x = rnd() * size.w, y = rnd() * size.h, w = s2 * (0.3 + rnd() * 0.4);
        q.beginPath();
        q.moveTo(x - w, y);
        q.quadraticCurveTo(x - w / 2, y - w * 0.35, x, y);
        q.quadraticCurveTo(x + w / 2, y + w * 0.35, x + w, y);
        q.stroke();
      }
      q.globalAlpha = 1;
      const X = (RING.out + 0.55) * kx * s2, Y2 = (RING.out + 0.55) * ky * s2;
      const coast = (r, dy = 0) => {
        q.beginPath();
        for (let i = 0; i <= 60; i++) {
          const a = i / 60 * T, w = 1 + Math.sin(a * 5 + 1) * 0.018 + Math.sin(a * 8) * 0.012;
          q.lineTo(cx + Math.cos(a) * (X * w + r * s2), cy + dy * s2 + Math.sin(a) * (Y2 * w + r * s2));
        }
        q.closePath();
      };
      coast(0.5);
      q.fillStyle = W2.foam;
      q.globalAlpha = 0.35;
      q.fill();
      q.globalAlpha = 1;
      coast(0.24);
      q.fillStyle = W2.foam;
      q.fill();
      coast(0.05, 0.16);
      q.fillStyle = INK;
      q.fill();
      coast(0, 0.1);
      q.fillStyle = W2.ring;
      q.fill();
      coast(0);
      const sand = q.createRadialGradient(cx, cy, 0, cx, cy, Math.max(X, Y2));
      sand.addColorStop(0, W2.sand[0]);
      sand.addColorStop(1, W2.sand[1]);
      q.fillStyle = sand;
      q.fill();
      q.strokeStyle = INK;
      q.lineWidth = s2 * 0.05;
      q.globalAlpha = 0.5;
      q.stroke();
      q.globalAlpha = 1;
      q.save();
      coast(-0.05);
      q.clip();
      q.fillStyle = W2.ring;
      q.globalAlpha = 0.35;
      for (let i = 0; i < 70; i++) {
        q.beginPath();
        q.ellipse(cx + (rnd() - 0.5) * 2 * X, cy + (rnd() - 0.5) * 2 * Y2, s2 * 0.06, s2 * 0.035, 0, 0, T);
        q.fill();
      }
      q.globalAlpha = 1;
      q.restore();
      q.strokeStyle = W2.ring;
      q.globalAlpha = 0.55;
      q.lineWidth = s2 * 0.07;
      q.setLineDash([
        s2 * 0.24,
        s2 * 0.2
      ]);
      q.beginPath();
      q.arc(cx, cy, 1.95 * s2, 0, T);
      q.stroke();
      q.setLineDash([]);
      q.globalAlpha = 0.28;
      q.lineWidth = s2 * 0.5;
      q.strokeStyle = W2.light;
      q.beginPath();
      q.arc(cx, cy, 1.3 * s2, 0, T);
      q.stroke();
      q.globalAlpha = 1;
      const plant = (a, k, fl) => {
        const x = cx + Math.cos(a) * (X + s2 * 0.25), y = cy + Math.sin(a) * (Y2 + s2 * 0.25);
        q.save();
        q.translate(x, y);
        q.scale(s2 * k, s2 * k);
        for (let i = 0; i < 7; i++) {
          q.save();
          q.rotate(i / 7 * T + a);
          q.beginPath();
          q.moveTo(0, 0);
          q.quadraticCurveTo(0.45, -0.34, 1.05, 0.06);
          q.quadraticCurveTo(0.5, 0.12, 0, 0);
          q.closePath();
          q.fillStyle = W2.leaf[i % 2];
          q.fill();
          q.strokeStyle = INK;
          q.lineWidth = 0.05;
          q.lineJoin = "round";
          q.stroke();
          q.restore();
        }
        q.fillStyle = fl ? W2.bloom : "#8a5430";
        q.strokeStyle = INK;
        q.lineWidth = 0.05;
        for (const [px, py] of fl ? [
          [
            0,
            0
          ]
        ] : [
          [
            -0.1,
            0.02
          ],
          [
            0.12,
            -0.04
          ],
          [
            0.02,
            0.14
          ]
        ]) {
          q.beginPath();
          q.arc(px, py, fl ? 0.2 : 0.13, 0, T);
          q.fill();
          q.stroke();
        }
        q.restore();
      };
      [
        [
          -2.5,
          1.15
        ],
        [
          -0.62,
          1.05
        ],
        [
          0.75,
          1.2
        ],
        [
          2.42,
          1
        ],
        [
          -1.95,
          0.7,
          1
        ],
        [
          0.35,
          0.65,
          1
        ],
        [
          1.95,
          0.7,
          1
        ],
        [
          -0.2,
          0.55,
          1
        ]
      ].forEach((p) => plant(...p));
      ground = g;
      key = id;
    }
    function render(run, o) {
      if (!size.w) return;
      v.begin(o.time);
      const id = WORLDS[worldOf(run.level, WORLDS.length)], t2 = o.time, s2 = size.s, { cx, cy } = size, cols = TRAILS[v.look.blade] || TRAILS.steel;
      if (!ground || key !== id) paintGround(id);
      v.shake(o.shake);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(ground, 0, 0);
      c.restore();
      if (run.fiesta > 0) {
        const h = t2 * 160;
        for (let i = 0; i < 12; i++) {
          c.beginPath();
          c.moveTo(cx, cy);
          const a = t2 * 0.9 + i / 12 * T;
          c.arc(cx, cy, s2 * 2.1, a, a + T / 24);
          c.closePath();
          c.fillStyle = `hsla(${(h + i * 30) % 360},95%,65%,0.4)`;
          c.fill();
        }
      }
      let hot = 0;
      for (const x of run.things) if (!x.out && x.kind !== "puffer") hot = Math.max(hot, 1 - Math.abs(x.d - run.sweet()) / 0.7);
      for (const f of run.foes) if (f.mode === "in") hot = Math.max(hot, 1 - Math.abs(f.d - run.sweet()) / 0.7);
      c.strokeStyle = `rgba(255,255,255,${0.22 + clamp(hot, 0, 1) * 0.6})`;
      c.lineWidth = s2 * (0.06 + clamp(hot, 0, 1) * 0.07);
      c.beginPath();
      c.arc(cx, cy, run.sweet() * s2, 0, T);
      c.stroke();
      for (const x of run.things) if (!x.out && x.d > run.sweet()) {
        const p = pol(x.a, x.d), q = pol(x.a, run.sweet());
        c.strokeStyle = x.kind === "puffer" ? "rgba(255,214,60,0.4)" : x.kind === "gift" ? "rgba(90,240,220,0.4)" : "rgba(255,60,100,0.3)";
        c.lineWidth = s2 * 0.12;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.lineTo(q.x, q.y);
        c.stroke();
      }
      const all = [];
      for (const f of run.foes) {
        const p = pol(f.a, f.d);
        all.push([
          p.y,
          () => foe(f, t2)
        ]);
      }
      for (const x of run.things) {
        const p = pol(x.a, x.d);
        all.push([
          p.y,
          () => at(x.a, x.d, () => {
            if (x.out) {
              const q = pol(x.a, x.d - 0.8);
              c.save();
              c.scale(1 / s2, 1 / s2);
              c.strokeStyle = cols[x.id % cols.length];
              c.globalAlpha = x.lost ? 0.3 : 0.75;
              c.lineWidth = s2 * 0.24;
              c.lineCap = "round";
              c.beginPath();
              c.moveTo(0, 0);
              c.lineTo(q.x - p.x, q.y - p.y);
              c.stroke();
              c.restore();
            } else shadow(c, 0.24, 0.24, 0.36);
            SHOT[x.kind](c, t2 + x.id, x.a + Math.PI);
          }, x.kind === "gift" || x.kind === "puffer" ? 1.05 : 1.12)
        ]);
      }
      all.push([
        cy + s2 * 0.1,
        () => hero(run, t2, cols)
      ]);
      all.sort((a, b) => a[0] - b[0]);
      for (const e of all) e[1]();
      if (cut) {
        cut.t += v.dt;
        const u = cut.t / 0.2;
        if (u >= 1) cut = null;
        else {
          const h = cut.all ? Math.PI : run.half(), R2 = run.reach() * s2, a0 = cut.a - h, n = cols.length;
          for (let i = 0; i < n; i++) {
            const r = R2 * (0.98 - i * 0.09);
            c.beginPath();
            c.arc(cx, cy, r, a0, a0 + h * 2 * Math.min(1, u * 2.2));
            c.arc(cx, cy, r * (0.72 + u * 0.2), a0 + h * 2 * Math.min(1, u * 2.2), a0, true);
            c.closePath();
            c.globalAlpha = (1 - u) * (i ? 0.75 : 0.9) / (i ? 1.2 : 1);
            c.fillStyle = cols[i];
            c.fill();
          }
          c.globalAlpha = 1;
        }
      }
      v.particles(o.particles);
      v.end(o.flash);
    }
    function hero(run, t2, cols) {
      c.save();
      c.translate(size.cx, size.cy);
      c.scale(size.s * 1.18, size.s * 1.18);
      shadow(c, 0.42, 0.28, 0.72);
      shake = Math.max(0, shake - v.dt * 3);
      if (run.safe > 0 && run.phase !== "over" && Math.sin(t2 * 28) > 0.2) c.globalAlpha = 0.45;
      if (run.phase === "over") {
        c.translate(0, 0.35);
        c.rotate(-Math.min(1.5, run.phaseT * 4));
      } else if (run.phase === "clear" || run.fiesta > 0) c.translate(0, -Math.abs(Math.sin(t2 * 9)) * 0.16);
      const u = cut ? clamp(cut.t / 0.12, 0, 1) : 0, h = run.half(), blade = cut && run.phase !== "over" ? cut.a - Math.min(h, 1.2) + Math.min(h, 1.2) * 2 * u : null;
      drawHero(c, {
        look: v.look,
        f: run.face,
        t: t2,
        blade,
        cols,
        glow: run.fiesta > 0,
        mood: run.phase === "over" || shake > 0 ? "dizzy" : run.phase === "clear" || run.fiesta > 0 ? "happy" : cut ? "angry" : ""
      });
      if (run.shield > 0) {
        ell(c, 0, 0.05, 0.86, 0.92);
        c.globalAlpha = 0.35 + 0.1 * Math.sin(t2 * 4);
        c.fillStyle = "#a8f4ff";
        c.fill();
        c.globalAlpha = 0.9;
        paint(c, null, "#fff", 0.05);
      }
      c.restore();
      c.globalAlpha = 1;
    }
    function foe(f, t2) {
      const k = f.lit > 0 ? 1 + f.lit * 1.2 : 1, look = f.a + Math.PI, hop = f.mode === "come" || f.mode === "in" ? Math.abs(Math.sin(t2 * 11 + f.id)) * 0.12 : 0;
      at(f.a, f.d, () => {
        shadow(c, f.boss ? 0.85 : 0.36, 0.26, f.boss ? 1 : 0.5);
        c.translate(0, -hop);
        c.scale(k, 2 - k);
        DRAW[f.kind](c, {
          t: t2 + f.id,
          f: look,
          wind: f.wind,
          mode: f.mode,
          hurt: 1 - f.hp / f.max
        });
        if (f.lit > 0.05) {
          c.globalAlpha = 0.4;
          ell(c, 0, f.boss ? 0.2 : 0, f.boss ? 0.9 : 0.4);
          c.fillStyle = "#fff";
          c.fill();
          c.globalAlpha = 1;
        }
      }, f.boss ? 0.98 : 1.16);
    }
    function title(time) {
      if (!size.w) return;
      v.begin(time);
      if (!ground || key !== "beach") paintGround("beach");
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(ground, 0, 0);
      c.restore();
      const wide = size.w > size.h, u = Math.min(size.w / (wide ? 9 : 5), size.h / (wide ? 4.9 : 9)), x = size.w * (wide ? 0.25 : 0.5), y = size.h * (wide ? 0.62 : 0.49), k = time * 0.85 % 1, side = Math.floor(time * 0.85) % 2 ? 1 : -1, cols = TRAILS[v.look.blade] || TRAILS.steel;
      const put = (px, py, z, fn) => {
        c.save();
        c.translate(px, py);
        c.scale(u * z, u * z);
        fn();
        c.restore();
      }, hx = x + side * u * 1.05, hy = y - u * 0.2, fx = x + side * u * 2.7, fy = y - u * 1.2;
      c.save();
      c.translate(x, y);
      c.scale(u, u);
      for (let i = 0; i < 14; i++) {
        c.rotate(T / 14);
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(3.2, -0.3);
        c.lineTo(3.2, 0.3);
        c.closePath();
        c.fillStyle = "rgba(255,255,255,0.13)";
        c.fill();
      }
      c.restore();
      put(x, y, 1.55, () => {
        shadow(c, 0.42, 0.28, 0.75);
        const cu = clamp((k - 0.46) / 0.12, 0, 1), a = side > 0 ? -0.35 : Math.PI + 0.35, on = k > 0.44 && k < 0.7;
        drawHero(c, {
          look: v.look,
          f: side > 0 ? 0 : Math.PI,
          t: time,
          cols,
          blade: on ? a + side * (-1.1 + 2.2 * cu) : null,
          mood: k > 0.55 ? "happy" : "angry"
        });
      });
      if (k > 0.44 && k < 0.66) {
        const q = (k - 0.44) / 0.22, a = side > 0 ? -0.2 : Math.PI + 0.2;
        cols.forEach((col, i) => {
          c.beginPath();
          c.arc(x, y, u * (1.75 - i * 0.14), a - 1, a - 1 + 2 * Math.min(1, q * 2));
          c.arc(x, y, u * (1.4 - i * 0.1), a - 1 + 2 * Math.min(1, q * 2), a - 1, true);
          c.closePath();
          c.globalAlpha = 1 - q;
          c.fillStyle = col;
          c.fill();
        });
        c.globalAlpha = 1;
      }
      const w = k < 0.5 ? k / 0.5 : 1 - (k - 0.5) / 0.4;
      if (w > 0) put(hx + (fx - hx) * (1 - w), hy + (fy - hy) * (1 - w) - Math.sin(w * Math.PI) * u * 0.25, 1.2, () => SHOT.coco(c, time));
      else put(fx, fy, 1.4 + (k - 0.9) * 6, () => {
        star(c, 0, 0, 0.5, 9, 0.6);
        paint(c, "#ffd23f");
      });
      v.end(0);
    }
    return v.api({
      render,
      title,
      bump() {
        shake = 1;
      },
      slash(a, all) {
        cut = {
          a,
          all,
          t: 0
        };
      },
      clear() {
        cut = null;
      },
      toWorld: (sx, sy) => ({
        x: (sx - size.cx) / size.s,
        y: (sy - size.cy) / size.s
      }),
      toScreen: place,
      icon: (kind) => v.icon((g) => SHOT[kind] ? SHOT[kind](g, 0) : DRAW[kind](g, {
        t: 0.4,
        f: Math.PI / 2,
        mode: "hold"
      }), FOES[kind]?.boss ? 3 : kind === "gift" ? 1.7 : 1.45, FOES[kind]?.boss ? 0.48 : kind === "gift" ? 0.68 : 0.54),
      portrait(cv, look, time = 0, mood = "") {
        const big = cv.classList.contains("mirror"), cols = TRAILS[look.blade] || TRAILS.steel, u = time * 0.7 % 1, a = -0.2;
        v.onCanvas(cv, (g) => {
          ell(g, 0.05, 0.78, 0.6, 0.13);
          g.fillStyle = "rgba(0,0,0,0.2)";
          g.fill();
          const on = big && u < 0.3, q = clamp(u / 0.14, 0, 1);
          drawHero(g, {
            look,
            f: 0.2,
            t: time,
            cols,
            blade: on ? a - 1.1 + 2.2 * q : null,
            mood: mood === "sad" ? "dizzy" : "happy"
          });
          if (on) cols.forEach((col, i) => {
            g.beginPath();
            g.arc(0, 0, 1.5 - i * 0.12, a - 1, a - 1 + 2 * q);
            g.arc(0, 0, 1.22 - i * 0.1, a - 1 + 2 * q, a - 1, true);
            g.closePath();
            g.globalAlpha = 1 - u / 0.3;
            g.fillStyle = col;
            g.fill();
          });
          g.globalAlpha = 1;
        }, big ? 2.35 : 2.05, 0.54);
      },
      albumIcon: (cv, id, known) => v.album(cv, (g) => drawFind(g, id), known)
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/render/particles.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/audio/band.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/audio/music.js
  var TUNES = [
    [
      [
        0,
        79,
        2
      ],
      [
        3,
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
        2
      ],
      [
        11,
        76,
        2
      ],
      [
        14,
        79,
        2
      ],
      [
        16,
        81,
        3
      ],
      [
        20,
        79,
        2
      ],
      [
        23,
        77,
        2
      ],
      [
        26,
        74,
        4
      ],
      [
        32,
        77,
        2
      ],
      [
        35,
        74,
        2
      ],
      [
        38,
        71,
        2
      ],
      [
        40,
        72,
        2
      ],
      [
        43,
        74,
        2
      ],
      [
        46,
        77,
        2
      ],
      [
        48,
        79,
        3
      ],
      [
        52,
        76,
        2
      ],
      [
        55,
        74,
        1
      ],
      [
        56,
        72,
        5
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
        3,
        84,
        2
      ],
      [
        6,
        79,
        3
      ],
      [
        11,
        76,
        1
      ],
      [
        12,
        79,
        2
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
        19,
        81,
        2
      ],
      [
        22,
        77,
        4
      ],
      [
        32,
        83,
        1
      ],
      [
        34,
        81,
        1
      ],
      [
        35,
        83,
        2
      ],
      [
        38,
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
        79,
        2
      ],
      [
        48,
        84,
        2
      ],
      [
        51,
        79,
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
      65,
      69,
      72
    ],
    [
      62,
      67,
      71
    ],
    [
      60,
      64,
      67
    ]
  ];
  var ROOT = [
    36,
    41,
    43,
    36
  ];
  var CLAVE = [
    0,
    3,
    6,
    10,
    12
  ];
  var WORLDS2 = [
    {
      key: 0,
      tune: 0,
      bpm: 112,
      wave: "triangle"
    },
    {
      key: -3,
      tune: 1,
      bpm: 118,
      wave: "triangle"
    },
    {
      key: 4,
      tune: 0,
      bpm: 106,
      wave: "sine"
    },
    {
      key: -5,
      tune: 1,
      bpm: 122,
      wave: "square"
    },
    {
      key: 2,
      tune: 0,
      bpm: 128,
      wave: "sawtooth"
    }
  ];
  function createMusic(a) {
    const steel = (o, t2, m, v) => {
      const f = 440 * 2 ** ((m - 69) / 12);
      tone(a, o, t2, {
        type: "triangle",
        from: f,
        dur: 0.32,
        vol: 0.12 * v
      });
      tone(a, o, t2, {
        type: "sine",
        from: f * 2.01,
        dur: 0.18,
        vol: 0.06 * v
      });
      tone(a, o, t2, {
        type: "sine",
        from: f * 3.02,
        dur: 0.07,
        vol: 0.035 * v
      });
    };
    return createBand(a, {
      bpm: (s2) => s2.scene === "play" ? WORLDS2[s2.world % 5].bpm + (s2.boss ? 14 : 0) : 98,
      filter: (s2) => s2.scene === "play" ? 6e3 : s2.scene === "over" ? 850 : 3e3,
      play(st, t2, len, s2) {
        const o = a.nodes.musicFilter, bar2 = st >> 4, i = st & 15, w = WORLDS2[s2.world % 5], play2 = s2.scene === "play", k = play2 ? w.key : 0, ch = CH[bar2].map((m) => m + k), root = ROOT[bar2] + k, n = TUNES[play2 ? w.tune : 0].get(st);
        if (s2.scene === "over") {
          if (i === 0 && bar2 % 2 === 0) pad2(a, o, t2, ch.map((m) => m - 12), len * 30, 0.9);
          return;
        }
        if (CLAVE.includes(i)) tone(a, o, t2, {
          type: "triangle",
          from: 2350,
          dur: 0.035,
          vol: play2 ? 0.05 : 0.025
        });
        if (i === 0 || i === 6 || i === 12) bass(a, o, t2, root + (i === 6 ? 7 : i === 12 ? 12 : 0), len * 2.6, play2 ? 0.85 : 0.5, 0.25);
        if (i % 4 === 2) for (const m of ch) pluck(a, o, t2, m + 12, play2 ? 0.36 : 0.22, "triangle", 0.09);
        if (n) steel(o, t2, n[0] + k, play2 ? 1 : 0.7);
        if (!play2) return;
        if (i % 4 === 0) kick(a, o, t2, 0.62);
        hat2(a, o, t2, i % 2 ? 0.07 : 0.16, i === 10);
        if (i === 4 || i === 12) snare(a, o, t2, 0.22);
        for (const [q, f] of [
          [
            7,
            210
          ],
          [
            11,
            170
          ],
          [
            14,
            250
          ],
          [
            15,
            210
          ]
        ]) if (i === q) tone(a, o, t2, {
          type: "sine",
          from: f,
          to: f * 0.7,
          dur: 0.12,
          vol: 0.13
        });
        if (n && w.wave !== "triangle") lead(a, o, a.nodes.delaySend, t2, n[0] + k - 12, len * n[1], w.wave === "sine" ? 0.7 : 0.25, w.wave);
        if (s2.fiesta || s2.boss) {
          if (i % 8 === 0) tone(a, o, t2, {
            type: "sawtooth",
            from: 82,
            to: 73,
            dur: len * 6,
            vol: 0.09
          });
          if (i % 2 === 0) tone(a, o, t2, {
            type: "sine",
            from: 130,
            to: 70,
            dur: 0.12,
            vol: 0.2
          });
        }
      }
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/audio/sfx-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/audio/sfx-action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/audio/sfx.js
  function createSfx(a) {
    const { go, T: T2, N: N2, arp, base } = actionKit(a);
    return {
      ...base,
      slash: () => go("slash", 0.02, (o, t2) => {
        N2(o, t2, {
          type: "highpass",
          from: 2600,
          to: 6500,
          dur: 0.11,
          vol: 0.18
        });
        T2(o, t2, {
          type: "sine",
          from: 900,
          to: 1700,
          dur: 0.07,
          vol: 0.05
        });
      }),
      perfect: (n) => go("perfect", 0.015, (o, t2) => {
        const k = [
          0,
          2,
          4,
          7,
          9,
          12,
          14,
          16
        ][n % 8];
        T2(o, t2, {
          type: "triangle",
          from: 1040 * 2 ** (k / 12),
          dur: 0.3,
          vol: 0.2
        });
        T2(o, t2, {
          type: "square",
          from: 2080 * 2 ** (k / 12),
          dur: 0.09,
          vol: 0.06
        });
        T2(o, t2, {
          type: "triangle",
          from: 260,
          to: 120,
          dur: 0.09,
          vol: 0.3
        });
        N2(o, t2, {
          from: 3200,
          to: 1500,
          dur: 0.05,
          vol: 0.22
        });
      }),
      parry: () => go("parry", 0.02, (o, t2) => {
        T2(o, t2, {
          type: "triangle",
          from: 420,
          to: 260,
          dur: 0.09,
          vol: 0.24
        });
        N2(o, t2, {
          from: 1500,
          dur: 0.05,
          vol: 0.18
        });
      }),
      bonk: () => go("bonk", 0.04, (o, t2) => {
        kick(a, o, t2, 0.9);
        T2(o, t2, {
          type: "square",
          from: 300,
          to: 110,
          dur: 0.18,
          vol: 0.13
        });
      }),
      throw: (kind) => go("throw", 0.06, (o, t2) => T2(o, t2, {
        type: "triangle",
        from: kind === "gorilla" ? 170 : 330,
        to: kind === "gorilla" ? 320 : 620,
        dur: 0.13,
        vol: 0.12
      })),
      charge: (kind) => go("charge", 0.08, (o, t2) => kind === "wasp" ? T2(o, t2, {
        type: "sawtooth",
        from: 230,
        to: 340,
        dur: 0.35,
        vol: 0.09
      }) : arp(o, t2, [
        55,
        58,
        55
      ], 0.06, "square", 0.06, 0.06)),
      kiss: () => go("kiss", 0.05, (o, t2) => arp(o, t2, [
        76,
        83
      ], 0.08, "sine", 0.2, 0.16)),
      fiesta: () => go("fiesta", 0.3, (o, t2) => {
        arp(o, t2, [
          67,
          72,
          76,
          79,
          76,
          79,
          84
        ], 0.07, "square", 0.13, 0.18);
        arp(o, t2, [
          48,
          60,
          48,
          60
        ], 0.12, "triangle", 0.22, 0.14);
      })
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/input/input.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/ui/icons-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/ui/icons.js
  var K = "#4a1838";
  var s = `stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  var ICONS = {
    ...kitIcons(K),
    heart: svg(`<path fill="#ff4f6a" ${s} d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/><path fill="#ffc0cc" d="M5 8a2.500 2.500 0 0 1 3-2.500c-1.500.6-1.800 1.600-1.600 3z"/>`),
    rival: svg(`<circle cx="3.500" cy="13" r="2.500" fill="#a898c4" ${s}/><circle cx="20.500" cy="13" r="2.500" fill="#a898c4" ${s}/><ellipse cx="12" cy="13" rx="8.500" ry="8" fill="#5a4c78" ${s}/><ellipse cx="12" cy="16" rx="6" ry="4.600" fill="#a898c4"/><circle cx="9" cy="11.500" r="1.800" fill="#fff"/><circle cx="15" cy="11.500" r="1.800" fill="#fff"/><circle cx="9.300" cy="11.800" r=".9" fill="${K}"/><circle cx="14.700" cy="11.800" r=".9" fill="${K}"/><path fill="none" ${s} d="M9 17.500h6"/><path fill="#fff3d0" ${s} d="M2.500 6.500h19M6.500 6.500V2h11v4.500z"/><path stroke="#ff4a5a" stroke-width="1.800" d="M7.500 5.300h9"/>`),
    wave: svg('<path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M2 9c3-4 5-4 7 0s4 4 6 0 4-4 7-1M2 17c3-4 5-4 7 0s4 4 6 0 4-4 7-1"/>'),
    blade: svg(`<path fill="#fff" ${s} d="M22 2 9.500 16.500 7.500 14.500z"/><path fill="none" stroke="#ffb02a" stroke-width="3" stroke-linecap="round" d="M4.500 11.500l8 8"/><path stroke="${K}" stroke-width="3.500" stroke-linecap="round" d="M7 17l-4 4"/>`),
    arc: svg(`<path fill="#ff8ab8" ${s} d="M2.500 14A10 10 0 0 1 21.500 14l-4.500 1A5.500 5.500 0 0 0 7 15z"/><path fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round" d="M6 11.500A7.500 7.500 0 0 1 12 7.500"/><circle cx="12" cy="19.500" r="2.500" fill="#ffd23f" ${s}/>`),
    focus: svg(`<circle cx="12" cy="12" r="10" fill="#7fe8e0" ${s}/><circle cx="12" cy="12" r="6.200" fill="#fff" ${s}/><circle cx="12" cy="12" r="2.700" fill="#ff4a7a" ${s}/>`),
    shield: svg(`<path fill="#7ac8ff" ${s} d="M12 1.500c3 2 6 2.500 9 2.500 0 9-2 15-9 18.500C5 19 3 13 3 4c3 0 6-.5 9-2.500z"/><path fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" d="M8 17c1-6 4-9 8-10M9.500 13H14M12 9.500l3 .5"/>`),
    burst: svg(`<path fill="#ffb02a" ${s} d="M12 1l2.500 5.500L20 3.500l-1 6 5 2.500-5 2.500 1 6-5.500-3L12 23l-2.500-5.500-5.500 3 1-6-5-2.500 5-2.500-1-6 5.500 3z"/><circle cx="12" cy="12" r="4.500" fill="#8a5430" ${s}/>`),
    slow: svg(`<path fill="#fff" ${s} d="M5 2h14v3c0 4-4 5-4 7s4 3 4 7v3H5v-3c0-4 4-5 4-7S5 9 5 5z"/><path fill="#ffb02a" d="M7.500 20c0-3 3-3.500 4.500-5 1.500 1.500 4.500 2 4.500 5zM8 6h8c-.6 2-3 3-4 4.500C11 9 8.600 8 8 6z"/>`),
    twin: svg(`<circle cx="7" cy="16" r="5.500" fill="#8a5430" ${s}/><circle cx="17" cy="8" r="5.500" fill="#8a5430" ${s}/><g fill="${K}"><circle cx="5.500" cy="15" r="1"/><circle cx="8.500" cy="15" r="1"/><circle cx="7" cy="18" r="1"/><circle cx="15.500" cy="7" r="1"/><circle cx="18.500" cy="7" r="1"/><circle cx="17" cy="10" r="1"/></g>`),
    gold: svg(`<circle cx="12" cy="12" r="10" fill="#ffd23f" ${s}/><path fill="#fff6c8" ${s} d="M12 5l2 4.700 5 .4-3.800 3.300 1.200 5L12 15.700 7.600 18.400l1.200-5L5 10.100l5-.4z"/>`)
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/ui/meta-screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/ui/screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/ui/notices.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/ui/hud-base.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/ui/gauge.js
  var gauge = {
    html: `<div class="fiesta"><i></i></div>`,
    frame(b, run) {
      const el = b.$(".fiesta");
      b.set("fiesta", Math.round((run.fiesta > 0 ? run.fiesta / FIESTA.time : run.meter / FIESTA.need) * 40) + (run.fiesta > 0 ? 100 : 0), (v) => {
        el.classList.toggle("on", v >= 100);
        el.firstChild.style.width = v % 100 * 2.5 + "%";
      });
    }
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/ui/hud.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/core/run-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/core/sim.js
  var TAU = Math.PI * 2;
  var turn = (a) => {
    a %= TAU;
    return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a;
  };
  function createRun(opts = {}) {
    const kit = createBase(opts, RUN, {
      start,
      tick,
      revive
    }), { run, rng, extra, emit, lv } = kit;
    let id = 1, queue = [], gapT = 0, drift = [], driftT = 0;
    Object.assign(run, {
      foes: [],
      things: [],
      slashT: 0,
      slashA: -Math.PI / 2,
      lock: 0,
      face: -Math.PI / 2,
      meter: 0,
      fiesta: 0,
      shield: 0,
      boss: null,
      hitNow: 0
    });
    run.reach = () => SLASH.reach + 0.2 * lv("blade");
    run.half = () => run.fiesta > 0 ? Math.PI : SLASH.half + 0.16 * lv("arc");
    run.tol = () => SLASH.tol + 0.09 * lv("focus");
    run.speed = () => WAVES.speed(run.level) * (1 - 0.07 * lv("slow"));
    run.sweet = () => SLASH.sweet + 0.1 * lv("blade");
    const pts = (v) => kit.add(v * kit.times() * (run.fiesta > 0 ? 2 : 1) * (1 + 0.15 * lv("gold")));
    const xy = (a, d) => ({
      x: Math.cos(a) * d,
      y: Math.sin(a) * d
    });
    function start(n) {
      run.foes = [];
      run.things = run.things.filter((t2) => t2.kind === "gift");
      run.boss = null;
      run.shield = lv("shield");
      gapT = 0.1;
      queue = [];
      let budget = WAVES.budget(n);
      const isBoss = n % WAVES.boss === 0;
      if (isBoss) budget *= 0.5;
      const fresh = KINDS.find((k) => FOES[k].from === n), pool = KINDS.filter((k) => FOES[k].from <= n);
      if (fresh) {
        queue.push(fresh);
        budget -= FOES[fresh].cost;
      }
      while (budget > 0) {
        const k = pool[Math.floor(rng.next() * pool.length)];
        queue.push(k);
        budget -= FOES[k].cost;
      }
      if (run.tutorial && n === 1) queue = [
        "monkey",
        "monkey",
        "crab",
        "monkey"
      ];
      if (isBoss) queue.unshift("gorilla");
      drift = [];
      if (n >= DRIFT.puffer.from) for (let i = 0; i < 1 + Math.floor(n / 5) + (isBoss ? 1 : 0); i++) drift.push("puffer");
      if (!(run.tutorial && n === 1)) drift.splice(Math.floor(extra.next() * (drift.length + 1)), 0, "gift");
      driftT = 2.2;
      run.total = queue.length;
      emit("wave", {
        n,
        boss: isBoss
      });
    }
    function freeAngle() {
      let best = 0, room = -1;
      for (let i = 0; i < 7; i++) {
        const a = rng.range(-Math.PI, Math.PI);
        let m = 9;
        for (const f of run.foes) m = Math.min(m, Math.abs(turn(a - f.a)) - (f.boss ? 0.4 : 0));
        if (m > room) {
          room = m;
          best = a;
        }
        if (m > 0.95) break;
      }
      return best;
    }
    function spawn(kind) {
      const D = FOES[kind], k = run.level / WAVES.boss, hp = D.boss ? Math.round(BOSS.hp(k)) : D.hp;
      const f = {
        id: id++,
        kind,
        a: D.boss ? -Math.PI / 2 : freeAngle(),
        d: RING.start,
        hp,
        max: hp,
        t: D.boss ? -0.7 : rng.range(-0.3, 0.5),
        throws: 0,
        mode: "come",
        lit: 0,
        boss: !!D.boss,
        phase: rng.range(0, 6),
        burst: 0,
        wind: 0,
        dir: rng.chance?.(0.5) ? 1 : -1
      };
      run.foes.push(f);
      if (f.boss) run.boss = f;
      emit(f.boss ? "bossin" : "spawn", {
        kind,
        ...xy(f.a, f.d)
      });
    }
    let plan = [];
    function clash(a, v, { n = 1, every = 0 } = {}, d = RING.out) {
      const e = run.t + (d - run.sweet()) / v, gap = WAVES.gap(run.level);
      plan = plan.filter((p) => p.t > run.t - 0.5);
      for (let i = 0; i < n; i++) if (plan.some((p) => Math.abs(p.t - e - i * every) < gap && Math.abs(turn(p.a - a)) > 0.5)) return true;
      for (const t2 of run.things) if (t2.kind === "puffer" && Math.abs(turn(t2.a - a)) < 0.7 && e + n * every - run.t > (t2.d - run.reach() - 0.5) / t2.v && e - run.t < (t2.d - RING.body) / t2.v + 0.25) return true;
      for (let i = 0; i < n; i++) plan.push({
        t: e + i * every,
        a
      });
      return false;
    }
    function tick(dt, phase) {
      run.lock = Math.max(0, run.lock - dt);
      run.slashT = Math.max(0, run.slashT - dt);
      if (run.fiesta > 0 && phase === "fight" && (run.fiesta -= dt) <= 0) {
        run.fiesta = 0;
        emit("fiestaend");
      }
      if (phase === "over") {
        for (const t2 of run.things) if (t2.out) t2.d += t2.v * dt;
        return;
      }
      if (phase === "fight") {
        gapT -= dt;
        const busy = run.foes.length;
        if (queue.length && gapT <= 0 && busy < (run.boss ? 1 : 0) + WAVES.crowd(run.level)) {
          spawn(queue.shift());
          gapT = Math.max(0.15, 0.95 - 0.035 * run.level) * (busy ? 1 : 0.25);
        }
        if (drift.length && (driftT -= dt) <= 0 && (queue.length || run.foes.length)) {
          const kind = drift.shift();
          driftT = 3.4;
          run.things.push({
            id: id++,
            kind,
            a: freeAngle(),
            d: RING.start,
            v: DRIFT[kind].v,
            w: 0,
            t: 0
          });
          emit("drift", {
            kind
          });
        }
        for (const f of run.foes) think(f, dt);
      }
      slashing();
      flying(dt);
      if (run.phase === "fight" && !queue.length && !run.foes.length && !run.things.some((t2) => !t2.out && SHOTS[t2.kind])) {
        for (const t2 of run.things) if (t2.kind === "puffer") {
          t2.done = true;
          emit("fizz", xy(t2.a, t2.d));
        }
        kit.waveDone();
      }
    }
    function think(f, dt) {
      const D = FOES[f.kind], sp = run.speed();
      f.t += dt;
      f.lit = Math.max(0, f.lit - dt);
      if (f.mode === "come") {
        f.d -= 4.2 * dt;
        if (f.d <= RING.out) {
          f.d = RING.out;
          if (D.walk) {
            f.mode = "ready";
          } else f.mode = "hold";
          f.t = Math.min(f.t, 0.4) + (f.boss ? 0 : D.every ? D.every * 0.45 : 0);
        }
      } else if (f.mode === "ready") {
        f.v = D.walk * sp;
        if (!clash(f.a, f.v)) {
          f.mode = "in";
          emit("charge", {
            kind: f.kind,
            ...xy(f.a, f.d)
          });
        }
      } else if (f.mode === "hold") {
        if (f.boss) f.a = turn(f.a + f.dir * 0.22 * dt);
        const every = D.every / Math.min(2, 0.75 + sp * 0.3);
        f.wind = Math.max(0, Math.min(1, 1 - (every - f.t) / 0.5));
        if (f.burst > 0) {
          if ((f.gap -= dt) <= 0) {
            f.burst--;
            shoot(f, D);
            f.gap = pause(f, sp);
          }
        } else if (f.t > every && f.throws >= D.throws) {
          f.v = D.leap * sp;
          if (!clash(f.a, f.v)) {
            f.mode = "in";
            f.wind = 0;
            emit("charge", {
              kind: f.kind,
              ...xy(f.a, f.d)
            });
          }
        } else if (f.t > every) {
          const n = f.boss ? BOSS.salvo(run.level / WAVES.boss) : D.salvo || 1;
          if (!clash(f.a, SHOTS[D.shot].v * sp, {
            n,
            every: pause(f, sp)
          }, f.d - 0.3)) {
            f.t = rng.range(-0.25, 0.2);
            f.throws++;
            f.burst = n;
            f.gap = 0;
            f.wind = 0;
          }
        }
      } else if (f.mode === "in") {
        f.d -= f.v * dt;
        if (D.zig) f.a = turn(f.a + Math.cos(f.t * 5 + f.phase) * D.zig * dt * Math.min(1, f.d / 2.5));
        if (f.d < RING.body) {
          if (hit(f.a, f.kind)) knock(f);
          else {
            f.d = RING.body + 0.4;
            knock(f);
          }
        }
      } else if (f.mode === "back") {
        f.d += 7 * dt;
        if (f.d >= (f.boss ? RING.out : D.back || RING.out)) {
          f.mode = f.boss || !D.walk ? "hold" : "ready";
          f.throws = 0;
          f.t = 0;
        }
      }
    }
    const pause = (f, sp) => f.boss ? 0.42 / Math.max(0.8, sp * 0.8) : 0.27;
    function knock(f) {
      f.mode = "back";
      f.tries = (f.tries || 0) + 1;
    }
    function shoot(f, D) {
      const S3 = SHOTS[D.shot], spread = f.boss ? (f.burst % 2 ? 1 : -1) * f.burst * 0.33 : 0;
      run.things.push({
        id: id++,
        kind: D.shot,
        a: turn(f.a + spread),
        d: f.d - 0.3,
        v: S3.v * run.speed(),
        w: S3.curve ? (f.burst % 2 ? 1 : -1) * S3.curve : 0,
        t: 0,
        from: f.id
      });
      emit("throw", {
        kind: f.kind,
        ...xy(f.a, f.d)
      });
    }
    function hit(a, kind) {
      if (run.safe > 0) return false;
      if (run.shield > 0) {
        run.shield--;
        run.safe = 0.7;
        emit("block", xy(a, 0.6));
        return false;
      }
      const ok = kit.hurt({
        ...xy(a, 0.4),
        a,
        kind
      });
      if (ok) {
        run.meter = Math.max(0, run.meter - 4);
        for (const t2 of run.things) if (!t2.out && t2.d < 2.6) {
          t2.done = true;
        }
      }
      return ok;
    }
    run.slash = (a) => {
      if (run.phase !== "fight" && run.phase !== "intro") return false;
      if (run.lock > 0 || run.slashT > 0) return false;
      run.slashA = run.face = turn(a);
      run.slashT = SLASH.time;
      run.hitNow = 0;
      run.lock = SLASH.lock;
      run.touched = /* @__PURE__ */ new Set();
      emit("slash", {
        a: run.slashA,
        all: run.fiesta > 0
      });
      return true;
    };
    function slashing() {
      if (run.slashT <= 0 || !run.touched) return;
      const reach = run.reach(), half = run.half(), ok = (a, d) => d < reach && Math.abs(turn(a - run.slashA)) < half;
      for (const t2 of run.things) if (!t2.out && !t2.done && !run.touched.has(t2) && ok(t2.a, t2.d)) {
        run.touched.add(t2);
        parry(t2);
      }
      for (const f of run.foes) if (f.mode === "in" && !run.touched.has(f) && ok(f.a, f.d)) {
        run.touched.add(f);
        strike(f);
      }
      if (run.hitNow) run.lock = Math.min(run.lock, SLASH.after + run.slashT);
    }
    const isPerfect = (d) => run.fiesta > 0 || Math.abs(d - run.sweet()) < run.tol();
    function good(d, value, more) {
      const p = isPerfect(d), combo = kit.bump();
      run.hitNow++;
      if (p) {
        run.stats.perfects++;
        if (run.fiesta <= 0 && ++run.meter >= FIESTA.need) {
          run.meter = 0;
          run.fiesta = FIESTA.time;
          run.stats.fiestas++;
          emit("fiesta");
        }
      }
      emit("parry", {
        ...more,
        perfect: p,
        combo,
        pts: pts(value * (p ? 2 : 1))
      });
      return p;
    }
    function parry(t2) {
      const at = xy(t2.a, t2.d);
      if (t2.kind === "puffer" && run.fiesta > 0) {
        t2.done = true;
        run.hitNow++;
        emit("kiss", {
          ...at,
          pts: pts(DRIFT.puffer.pts)
        });
        return;
      }
      if (t2.kind === "puffer") {
        t2.done = true;
        run.hitNow++;
        emit("boom", at);
        hit(t2.a, "puffer");
        return;
      }
      if (t2.kind === "gift") {
        t2.done = true;
        run.hitNow++;
        const q = extra.next();
        if (run.hearts < 3 && q < 0.3) {
          kit.heal();
          emit("heal", at);
        } else if (q < 0.7) kit.find(at.x, at.y);
        else emit("star", {
          ...at,
          pts: pts(120)
        });
        return;
      }
      const p = good(t2.d, SHOTS[t2.kind].pts, {
        ...at,
        a: t2.a,
        kind: t2.kind
      });
      if (!p) {
        t2.out = true;
        t2.lost = true;
        t2.v = 8;
        t2.a = turn(t2.a + (extra.next() < 0.5 ? 1 : -1) * 1.1);
        t2.w = 0;
        return;
      }
      send(t2, run.foes.find((f) => f.id === t2.from) || nearest(t2.a));
      for (let i = 0; i < lv("twin"); i++) {
        const f = nearest(t2.a, [
          t2.goal,
          ...run.things.map((x) => x.goal)
        ]);
        if (f) {
          const c = {
            id: id++,
            kind: t2.kind,
            a: t2.a,
            d: t2.d,
            t: 0
          };
          run.things.push(c);
          send(c, f);
        }
      }
    }
    function send(t2, f) {
      t2.out = true;
      t2.v = BACK;
      t2.w = 0;
      t2.goal = f ? f.id : 0;
      if (!f) t2.lost = true;
    }
    function nearest(a, not = []) {
      let b = null, m = 9;
      for (const f of run.foes) {
        const q = Math.abs(turn(f.a - a)) + (f.mode === "come" ? 1 : 0);
        if (q < m && !not.includes(f.id)) {
          m = q;
          b = f;
        }
      }
      return b;
    }
    function strike(f) {
      const at = xy(f.a, f.d), p = good(f.d, 15, {
        ...at,
        a: f.a,
        kind: f.kind
      });
      harm(f, p && f.kind === "turtle" ? 2 : 1, "slash");
      if (f.hp > 0) knock(f);
    }
    function harm(f, dmg, by) {
      if (f.dead) return;
      f.hp -= dmg;
      f.lit = 0.16;
      const at = xy(f.a, f.d);
      if (f.hp > 0) {
        emit(f.boss ? "bosshit" : "dent", {
          ...at,
          hp: f.hp / f.max
        });
        return;
      }
      f.dead = true;
      run.stats.kos++;
      emit("ko", {
        ...at,
        a: f.a,
        kind: f.kind,
        by,
        boss: f.boss,
        combo: run.combo,
        pts: pts(FOES[f.kind].pts)
      });
      if (f.boss) {
        run.stats.bosses++;
        run.boss = null;
        queue = [];
        for (const o of run.foes) if (!o.dead) harm(o, 99, "burst");
        for (const t2 of run.things) if (!t2.out) t2.done = true;
        if (!kit.heal()) emit("star", {
          ...at,
          pts: pts(200)
        });
        else emit("heal", at);
        kit.find(at.x * 0.6, at.y * 0.6);
      } else if (lv("burst") && by === "shot") {
        const r = 0.45 + 0.35 * lv("burst");
        emit("burst", {
          ...at,
          r
        });
        for (const o of run.foes) if (!o.dead && Math.abs(turn(o.a - f.a)) < r) harm(o, 1, "burst");
      }
    }
    function flying(dt) {
      for (const t2 of run.things) {
        t2.t += dt;
        if (t2.out) {
          const f = t2.goal && run.foes.find((x) => x.id === t2.goal && !x.dead);
          if (f) {
            t2.a = turn(t2.a + turn(f.a - t2.a) * Math.min(1, 14 * dt));
            if (t2.d >= f.d - 0.25) {
              t2.done = true;
              harm(f, 1, "shot");
            }
          }
          t2.d += t2.v * dt;
          if (t2.d > RING.start + 0.6) t2.done = true;
          continue;
        }
        t2.d -= t2.v * dt;
        t2.a = turn(t2.a + t2.w * dt * Math.min(1, Math.max(0, (t2.d - 1.6) / 1.5)));
        if (t2.d < RING.body && !t2.done) {
          t2.done = true;
          if (t2.kind === "puffer") emit("kiss", {
            ...xy(t2.a, t2.d),
            pts: pts(DRIFT.puffer.pts)
          });
          else if (t2.kind === "gift") emit("fizz", xy(t2.a, t2.d));
          else hit(t2.a, t2.kind);
        }
      }
      run.things = run.things.filter((t2) => !t2.done);
      run.foes = run.foes.filter((f) => !f.dead);
    }
    function revive() {
      run.things = run.things.filter((t2) => t2.out);
      for (const f of run.foes) if (f.mode === "in") knock(f);
      run.fiesta = FIESTA.time;
      run.meter = 0;
      emit("fiesta");
    }
    run.queued = () => queue.length;
    kit.begin();
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/core/bot.js
  var KIND = {
    good: {
      err: 0.03,
      aim: 0.12,
      pause: 0.12,
      lapse: 4e-3,
      fool: 0
    },
    casual: {
      err: 0.062,
      aim: 0.25,
      pause: 0.2,
      lapse: 0.035,
      fool: 0.05
    },
    novice: {
      err: 0.1,
      aim: 0.36,
      pause: 0.32,
      lapse: 0.11,
      fool: 0.3
    },
    wild: {},
    idle: {}
  };
  var BOTS = Object.keys(KIND);
  var WANT = [
    "heart",
    "focus",
    "shield",
    "arc",
    "slow",
    "twin",
    "blade",
    "burst",
    "gold"
  ];
  function createBot(kind = "good", seed = 1) {
    const K2 = KIND[kind] || KIND.good, rng = createRng(hashSeed(seed, kind)), mind = /* @__PURE__ */ new Map();
    let wait = 0;
    return {
      kind,
      act(run, dt) {
        if (run.phase === "choose") {
          pickCard(run, WANT, kind === "good" || kind === "casual", rng);
          mind.clear();
          return;
        }
        if (kind === "idle" || (wait -= dt) > 0 || run.phase !== "fight") return;
        if (kind === "wild") {
          run.slash(rng.range(-3.14, 3.14));
          wait = 0.2;
          return;
        }
        let best = null, when = 9;
        const see = (o, d, v) => {
          const key = o.id * 100 + (o.tries || 0);
          let m = mind.get(key);
          if (!m) mind.set(key, m = {
            e: rng.gauss() * K2.err,
            skip: rng.next() < K2.lapse,
            fool: rng.next() < K2.fool
          });
          if (m.skip || o.kind === "puffer" && !m.fool) return;
          const t2 = (d - run.sweet()) / v + m.e;
          if (t2 < when) {
            when = t2;
            best = o;
          }
        };
        for (const t2 of run.things) if (!t2.out) see(t2, t2.d, t2.v);
        for (const f of run.foes) if (f.mode === "in") see(f, f.d, f.v);
        if (!best || when > 0) return;
        if (best.kind !== "puffer" && kind !== "novice" && run.fiesta <= 0) {
          for (const t2 of run.things) if (t2.kind === "puffer" && t2.d < run.reach() + 0.1 && Math.abs(turn(t2.a - best.a)) < run.half() + 0.1) {
            const side = Math.sign(turn(best.a - t2.a)) || 1;
            run.slash(best.a + side * run.half() * 0.8);
            wait = K2.pause;
            return;
          }
        }
        if (run.slash(best.a + rng.gauss() * K2.aim)) {
          const m = mind.get(best.id * 100 + (best.tries || 0));
          m.e += 0.12;
          wait = K2.pause;
        }
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/meta/rivals.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/meta/ads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/flow.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/game.js
  var KEYS = {
    right: 0,
    down: Math.PI / 2,
    left: Math.PI,
    up: -Math.PI / 2
  };
  function createGame(env) {
    const { store, sfx, renderer, particles: P2, hud } = env;
    return createFlow(env, (fx) => {
      let grab = null, told = {}, early = 0;
      const mode = () => store.data.settings.controls, fresh = () => store.data.best.level < 4;
      const common = createCommon(env, fx, {
        first: "monkey",
        me: () => ({
          x: 0,
          y: 0
        }),
        colors: [
          "#ffd23f",
          "#fff",
          "#ff8ac0",
          "#8a5430"
        ]
      });
      function handle(events, run) {
        for (const e of events) {
          if (common(e, run)) {
            if (e.type === "ko" && !e.boss) P2.smoke(e.x, e.y, "#fff", 5, 0.5, 3);
            continue;
          }
          switch (e.type) {
            case "slash":
              sfx.slash();
              renderer.slash(e.a, e.all);
              fx.vibrate(6);
              break;
            case "parry":
              if (e.perfect) {
                sfx.perfect(e.combo);
                P2.spark(e.x, e.y, "#fff", 12, 8);
                P2.ring(e.x, e.y, "#ffe14a", 0.9, 0.25);
                common.num(e, "#ffe14a", 0.55);
                fx.slow(0.05, 0.15);
                fx.shake(0.16);
                fx.vibrate(16);
                if (e.combo % 5 === 1) P2.text(e.x, e.y + 0.3, t("pop.perfect"), "#fff", 0.5, 0.7);
              } else {
                sfx.parry();
                P2.spark(e.x, e.y, "#cfeeff", 6, 5);
                if (fresh() && ++early === 3) hud.hint(t("hint.early"), 3.4);
              }
              break;
            case "dent":
              sfx.parry();
              P2.crumbs(e.x, e.y, [
                "#7ab4f4",
                "#fff"
              ], 8, 6);
              break;
            case "bosshit":
              sfx.bonk();
              fx.shake(0.4);
              P2.crumbs(e.x, e.y, [
                "#ffd23f",
                "#d08a3c",
                "#fff"
              ], 16, 9);
              P2.ring(e.x, e.y, "#fff", 1.4, 0.3);
              break;
            case "burst":
              P2.ring(e.x, e.y, "#ff8ac0", 1.6, 0.35);
              P2.ember(e.x, e.y, 10);
              sfx.boom(0.2);
              break;
            case "boom":
              P2.ring(e.x, e.y, "#ffe14a", 1.7, 0.35);
              P2.crumbs(e.x, e.y, [
                "#ffe14a",
                "#fff"
              ], 18, 9);
              sfx.boom(0.5);
              if (!told.puffer) {
                told.puffer = 1;
                hud.hint(t("hint.puffer"), 3.4);
              }
              break;
            case "kiss":
              sfx.kiss();
              P2.text(0, -1, `+${e.pts}`, "#ffb0d0", 0.55, 1);
              P2.spark(e.x, e.y, "#ff8ac0", 8, 4);
              break;
            case "fizz":
              P2.smoke(e.x, e.y, "#fff", 4, 0.3, 2);
              break;
            case "throw":
              sfx.throw(e.kind);
              break;
            case "charge":
              sfx.charge(e.kind);
              break;
            case "drift":
              common.introduce(e.kind);
              break;
            case "fiesta":
              sfx.fiesta();
              hud.banner(t("ban.fiesta"), "gold", t("ban.fiesta.t"));
              P2.confetti(0, 0, 40);
              fx.flash(0.35);
              fx.vibrate(50);
              break;
            case "fiestaend":
              sfx.back();
              break;
            default:
          }
        }
      }
      const strike = (run, a) => {
        hud.lane?.drop?.("hint");
        return run.slash(a);
      };
      return {
        start() {
          grab = null;
          told = {};
          early = 0;
          renderer.clear();
          P2.setTurned(false);
        },
        handle,
        update(run) {
          const x = run.tutorial && run.level === 1 && run.stats.perfects < 3 ? run.things.filter((k) => !k.out).sort((a, b) => a.d - b.d)[0] || run.foes.find((f) => f.mode === "in") : null;
          if (x && x.d < 2.6) {
            const q = renderer.toScreen(Math.cos(x.a) * 1.35, Math.sin(x.a) * 1.35);
            hud.hand("tap", q.x, q.y, t("tut." + mode()));
            fx.slow(0.05, 0.45);
          } else hud.hand(null);
          if (run.tutorial && run.level === 1 && run.phase === "fight" && !told.first) {
            told.first = 1;
            hud.hint(t("hint.first"), 4);
          }
          if (run.tutorial && run.stats.perfects >= 3 && !told.fiesta) {
            told.fiesta = 1;
            hud.hint(t("hint.fiesta"), 4);
          }
        },
        draw(run, o) {
          renderer.render(run, o);
        },
        pointer(type, p, run) {
          if (type === "hover") return;
          if (type === "up" || type === "cancel") {
            grab = null;
            return;
          }
          if (type === "down") {
            grab = {
              x: p.x,
              y: p.y
            };
            if (mode() === "tap") {
              const q = renderer.toWorld(p.x, p.y);
              if (Math.hypot(q.x, q.y) > 0.25) strike(run, Math.atan2(q.y, q.x));
            }
            return;
          }
          if (!grab || mode() !== "flick") return;
          const dx = p.x - grab.x, dy = p.y - grab.y;
          if (Math.hypot(dx, dy) < 22) return;
          if (strike(run, Math.atan2(dy, dx))) grab = {
            x: p.x,
            y: p.y
          };
        },
        key(name, down, run) {
          if (name in KEYS) {
            if (down) strike(run, KEYS[name]);
            return true;
          }
          if (name === "fire" || name === "enter") {
            if (down) strike(run, run.face);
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
          "tip.wait",
          "tip.puffer",
          "tip.fiesta"
        ][run.seed % 3]
      };
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/PARRYDISE/src/main.js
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
