// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/meta/common.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/meta/content.js
  var GAME = {
    id: "giraffiti",
    name: "GIRAFFITI",
    logo: [
      "GIRAF",
      "FITI"
    ]
  };
  var CONTROL_MODES = [
    "drag",
    "swipe"
  ];
  var SETTINGS = {};
  var SETTING_TOGGLES = [];
  var WORLDS = [
    "yard",
    "market",
    "harbour",
    "subway",
    "rooftop"
  ];
  var LEVELS_PER_WORLD = 4;
  var ITEMS = [
    ...items("fur", {
      classic: "common",
      sand: "common",
      cocoa: "common",
      mint: "rare",
      sky: "rare",
      berry: "rare",
      zebra: "epic",
      night: "epic",
      gold: "legendary"
    }),
    ...items("hat", {
      none: "common",
      cap: "common",
      beanie: "common",
      phones: "rare",
      party: "rare",
      straw: "rare",
      propeller: "epic",
      wizard: "epic",
      crown: "legendary"
    }),
    ...items("scarf", {
      red: "common",
      blue: "common",
      check: "rare",
      night: "rare",
      fire: "epic",
      star: "epic",
      gold: "legendary"
    }),
    ...nationItems("scarf"),
    ...items("paint", {
      mix: "common",
      candy: "common",
      sea: "rare",
      forest: "rare",
      sunset: "epic",
      rainbow: "legendary"
    })
  ];
  var DEFAULTS = {
    fur: "fur_classic",
    hat: "hat_none",
    scarf: "scarf_red",
    paint: "paint_mix"
  };
  var TRAILS = {
    mix: [
      "#ff4f79",
      "#ffb92e",
      "#2ec4b6",
      "#4d7cff",
      "#a05cff",
      "#ff7a2e"
    ],
    candy: [
      "#ff7ac0",
      "#ffd0ea",
      "#8ae0ff",
      "#fff0a0",
      "#c8a0ff",
      "#ff9aa8"
    ],
    sea: [
      "#1fa8c9",
      "#0f6fb5",
      "#5ee0d0",
      "#2a4fb0",
      "#8adcff",
      "#16877f"
    ],
    forest: [
      "#4f9e3a",
      "#8bc34a",
      "#c9d84a",
      "#2f7d5a",
      "#e0b84a",
      "#a8c060"
    ],
    sunset: [
      "#ff5a36",
      "#ff9a2e",
      "#ffd23f",
      "#ff4f8a",
      "#b04ad8",
      "#ff7a5a"
    ],
    rainbow: [
      "#ff5a5a",
      "#ff9a2e",
      "#ffd23f",
      "#5ad06a",
      "#4aa8ff",
      "#b07aff"
    ]
  };
  var SWATCH = (it) => it.slot === "paint" ? band(TRAILS[it.key]) : null;
  var LEVEL_UNLOCKS = [
    "hat_cap",
    "scarf_blue",
    "fur_sand",
    "paint_candy",
    "scarf_de",
    "hat_beanie",
    "fur_cocoa",
    "hat_phones",
    "scarf_check",
    "scarf_at",
    "paint_sea",
    "fur_mint",
    "hat_party",
    "scarf_ch",
    "scarf_night",
    "fur_sky",
    "hat_straw",
    "paint_forest",
    "scarf_fr",
    "fur_berry",
    "scarf_fire",
    "hat_wizard",
    "fur_zebra",
    "paint_sunset",
    "scarf_star",
    "hat_propeller",
    "fur_night",
    "paint_rainbow",
    "scarf_gold",
    "fur_gold",
    "hat_crown"
  ];
  var ALBUM = [
    {
      title: "world.0",
      items: [
        "spraycan",
        "brush",
        "flowerpot",
        "goldcan"
      ]
    },
    {
      title: "world.1",
      items: [
        "melon",
        "basket",
        "scales",
        "spice"
      ]
    },
    {
      title: "world.2",
      items: [
        "anchor",
        "gull",
        "lighthouse",
        "compass"
      ]
    },
    {
      title: "world.3",
      items: [
        "ticket",
        "cassette",
        "guitar",
        "turntable"
      ]
    },
    {
      title: "world.4",
      items: [
        "antenna",
        "telescope",
        "kite",
        "cometpiece"
      ]
    }
  ];
  var TASKS = [
    {
      id: "kos",
      base: 150,
      per: 20,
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
      base: 3,
      per: 0.3,
      coins: 90,
      xp: 80,
      max: true
    },
    {
      id: "walls",
      base: 9,
      per: 1.2,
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
      id: "clean",
      base: 4,
      per: 0.5,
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
      5,
      15
    ]),
    {
      id: "walls100",
      test: (s2) => stat(s2, "walls") >= 100,
      xp: 200
    },
    {
      id: "clean50",
      test: (s2) => stat(s2, "clean") >= 50,
      xp: 250
    }
  ];
  var RIVALS = [
    {
      id: "one",
      score: 4e3,
      levels: 3,
      coins: 150
    },
    {
      id: "two",
      score: 2e4,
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/meta/cosmetics.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/meta/save.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/i18n/kit-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/i18n/more-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/i18n/de.js
  var de_default = {
    ...more_de_default,
    "title.first": "Mal jede Wand mit einem einzigen Zug voll!",
    "title.keys": "Pfeile ziehen, Leertaste zur\xFCck",
    "title.best": "Rekord {n} \xB7 Gasse {s}",
    "hud.wave": "Gasse {n}",
    "ban.wave": "GASSE {n}",
    "over.level": "Gassen",
    "medal.note": "Bemal die vier Gassen eines Viertels: Gold ohne Herzverlust, Silber mit einem.",
    "set.c.drag": "Finger ziehen",
    "set.c.swipe": "Wischen",
    "set.c.note.drag": "Fahr mit dem Finger \xFCber die Felder. Tipp auf den Hals, um zur\xFCckzugehen.",
    "set.c.note.swipe": "Wisch irgendwo in eine Richtung. Zur\xFCckwischen zieht den Hals ein.",
    "card.time": "Nasse Farbe",
    "card.time.t": "Die Farbe trocknet langsamer.",
    "card.start": "Volle Dose",
    "card.start.t": "Mehr Zeit f\xFCr die erste Wand jeder Gasse.",
    "card.hint": "Geistesblitz",
    "card.hint.t": "Tipp auf die Gl\xFChbirne: Sie zeigt dir den Weg.",
    "card.spray": "Vorgespr\xFCht",
    "card.spray.t": "Die ersten zwei Felder sind schon bemalt.",
    "card.bonus": "Tempo-K\xFCnstler",
    "card.bonus.t": "Mehr Punkte f\xFCr schnelle W\xE4nde.",
    "card.dark": "Schwache Lampe",
    "card.dark.t": "Der Nachtw\xE4chter leuchtet kleiner.",
    "card.spare": "Ersatzeimer",
    "card.spare.t": "Trockene Farbe kostet manchmal kein Herz.",
    "card.fresh": "Radiergummi",
    "card.fresh.t": "Einmal mehr zur\xFCck, und es z\xE4hlt trotzdem als sauber.",
    "offer.title.dry": "FARBE TROCKEN!",
    "offer.text": "Weiter mit 2 Herzen und frischer Farbe.",
    "offer.yes": "Weitermalen",
    "over.dry": "FARBE TROCKEN!",
    "over.kos": "Felder",
    "daily.title": "W\xE4nde des Tages",
    "rival.name": "Sprayer Rico",
    "rival.short": "Rico",
    "rival.one": "Kritzler",
    "rival.two": "Sprayer",
    "rival.three": "Stra\xDFenk\xFCnstler",
    "rival.starts": "Rico sch\xFCttelt die Dose",
    "rival.out": "{r} hat bei {n} keine Farbe mehr!",
    "rival.next": "Als N\xE4chstes: {x} mit {n}",
    "ban.rival": "RICO \xDCBERHOLT!",
    "world.0": "Hinterhof",
    "world.1": "Marktplatz",
    "world.2": "Hafen",
    "world.3": "U-Bahn",
    "world.4": "D\xE4cher",
    "album.spraycan": "Spr\xFChdose",
    "album.brush": "Pinsel",
    "album.flowerpot": "Blumentopf",
    "album.goldcan": "Goldene Dose",
    "album.melon": "Melone",
    "album.basket": "Obstkorb",
    "album.scales": "Waage",
    "album.spice": "Gew\xFCrzsack",
    "album.anchor": "Anker",
    "album.gull": "M\xF6we",
    "album.lighthouse": "Leuchtturm",
    "album.compass": "Kompass",
    "album.ticket": "Fahrkarte",
    "album.cassette": "Kassette",
    "album.guitar": "Gitarre",
    "album.turntable": "Plattenspieler",
    "album.antenna": "Antenne",
    "album.telescope": "Fernrohr",
    "album.kite": "Drachen",
    "album.cometpiece": "Kometenst\xFCck",
    "slot.fur": "Fell",
    "slot.scarf": "Schal",
    "slot.paint": "Farbe",
    "item.fur_classic": "Giraffe",
    "item.fur_sand": "Sand",
    "item.fur_cocoa": "Kakao",
    "item.fur_mint": "Minze",
    "item.fur_sky": "Himmel",
    "item.fur_berry": "Beere",
    "item.fur_zebra": "Zebra",
    "item.fur_night": "Nacht",
    "item.fur_gold": "Gold",
    "item.scarf_red": "Roter Schal",
    "item.scarf_blue": "Blauer Schal",
    "item.scarf_check": "Gestreift",
    "item.scarf_night": "Mitternacht",
    "item.scarf_fire": "Feuer",
    "item.scarf_star": "Sternenband",
    "item.scarf_gold": "Goldschal",
    "item.paint_mix": "Bunt",
    "item.paint_candy": "Bonbon",
    "item.paint_sea": "Meer",
    "item.paint_forest": "Wald",
    "item.paint_sunset": "Abendrot",
    "item.paint_rainbow": "Regenbogen",
    "task.kos": "Bemal {n} Felder",
    "task.level": "Erreiche Gasse {n}",
    "task.walls": "Bemal {n} W\xE4nde",
    "task.clean": "Schaff {n} W\xE4nde ohne Zur\xFCck",
    "task.bosses": "Trickse den Nachtw\xE4chter {n}-mal aus",
    "ach.kos100": "100 Felder bemalt",
    "ach.kos1000": "1.000 Felder bemalt",
    "ach.kos5000": "5.000 Felder bemalt",
    "ach.combo1": "5 W\xE4nde in Folge sauber",
    "ach.combo2": "15 W\xE4nde in Folge sauber",
    "ach.boss1": "Den Nachtw\xE4chter ausgetrickst",
    "ach.boss25": "Den Nachtw\xE4chter 25-mal ausgetrickst",
    "ach.walls100": "100 W\xE4nde bemalt",
    "ach.clean50": "50 saubere W\xE4nde",
    "ach.wave5": "Gasse 5 erreicht",
    "ach.wave10": "Gasse 10 erreicht",
    "ach.wave20": "Gasse 20 erreicht",
    "ach.wave30": "Gasse 30 erreicht",
    "ban.boss": "NACHTW\xC4CHTER!",
    "ban.bossdown": "AUSGETRICKST!",
    "pop.block": "GESCH\xDCTZT!",
    "pop.heart": "+1 Herz",
    "pop.clean": "In einem Zug!",
    "pop.streak": "{n}-mal in Folge sauber!",
    "pop.spare": "Ersatzeimer!",
    "tut.drag": "Finger ziehen",
    "tut.swipe": "Wischen",
    "tut.redo": "Von vorn",
    "hint.all": "F\xFChr den Hals einmal \xFCber jedes Feld!",
    "hint.back": "Verlaufen? Tipp auf den Hals, dann geht es dort weiter.",
    "hint.wet": "Oben siehst du, wie lange die Farbe noch nass ist",
    "hint.light": "Raus aus dem Licht! Zieh den Kopf zur\xFCck oder mal schnell weiter.",
    "hint.number": "Erst die kleinere Zahl!",
    "hint.lock": "Erst den Schl\xFCssel holen!",
    "new.number": "Zahlen",
    "new.number.t": "Besuch sie der Reihe nach: 1, 2, 3.",
    "new.vent": "L\xFCftung",
    "new.vent.t": "Zwei geh\xF6ren zusammen: hier rein, dort wieder raus.",
    "new.arrow": "Pfeil",
    "new.arrow.t": "Von hier geht es nur in Pfeilrichtung weiter.",
    "new.key": "Schl\xFCssel und Schloss",
    "new.key.t": "Das Schloss geht erst auf, wenn du den Schl\xFCssel hast.",
    "new.watchman": "Nachtw\xE4chter",
    "new.watchman.t": "Bleibt dein Kopf zu lange im Licht, kostet das ein Herz.",
    "tip.edge": "Tipp: Mal zuerst Ecken und R\xE4nder aus, die Mitte geht am Ende leichter.",
    "tip.look": "Tipp: Schau dir die Wand kurz an, bevor du losziehst.",
    "tip.clean": "Tipp: W\xE4nde in einem Zug ohne Zur\xFCck bringen immer mehr Punkte."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/i18n/kit-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/i18n/more-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/i18n/en.js
  var en_default = {
    ...more_en_default,
    "title.first": "Fill every wall with one single line!",
    "title.keys": "Arrows to pull, space to go back",
    "title.best": "Best {n} \xB7 Street {s}",
    "hud.wave": "Street {n}",
    "ban.wave": "STREET {n}",
    "over.level": "Streets",
    "medal.note": "Paint the four streets of a district: gold without losing a heart, silver with one.",
    "set.c.drag": "Drag the finger",
    "set.c.swipe": "Swipe",
    "set.c.note.drag": "Run your finger over the squares. Tap the neck to go back.",
    "set.c.note.swipe": "Swipe anywhere in a direction. Swiping back pulls the neck in.",
    "card.time": "Wet paint",
    "card.time.t": "The paint dries more slowly.",
    "card.start": "Full can",
    "card.start.t": "More time for the first wall of every street.",
    "card.hint": "Bright idea",
    "card.hint.t": "Tap the light bulb: it shows you the way.",
    "card.spray": "Head start",
    "card.spray.t": "The first two squares are painted already.",
    "card.bonus": "Speed artist",
    "card.bonus.t": "More points for quick walls.",
    "card.dark": "Weak torch",
    "card.dark.t": "The watchman has a smaller light.",
    "card.spare": "Spare bucket",
    "card.spare.t": "Dry paint sometimes costs no heart.",
    "card.fresh": "Eraser",
    "card.fresh.t": "Go back once more and it still counts as clean.",
    "offer.title.dry": "PAINT DRIED UP!",
    "offer.text": "Go on with 2 hearts and fresh paint.",
    "offer.yes": "Keep painting",
    "over.dry": "PAINT DRIED UP!",
    "over.kos": "Squares",
    "daily.title": "Walls of the day",
    "rival.name": "Sprayer Rico",
    "rival.short": "Rico",
    "rival.one": "Scribbler",
    "rival.two": "Sprayer",
    "rival.three": "Street artist",
    "rival.starts": "Rico shakes the can",
    "rival.out": "{r} ran out of paint at {n}!",
    "rival.next": "Next: {x} with {n}",
    "ban.rival": "RICO OVERTAKEN!",
    "world.0": "Backyard",
    "world.1": "Market",
    "world.2": "Harbour",
    "world.3": "Subway",
    "world.4": "Rooftops",
    "album.spraycan": "Spray can",
    "album.brush": "Brush",
    "album.flowerpot": "Flower pot",
    "album.goldcan": "Golden can",
    "album.melon": "Melon",
    "album.basket": "Fruit basket",
    "album.scales": "Scales",
    "album.spice": "Bag of spice",
    "album.anchor": "Anchor",
    "album.gull": "Seagull",
    "album.lighthouse": "Lighthouse",
    "album.compass": "Compass",
    "album.ticket": "Ticket",
    "album.cassette": "Cassette",
    "album.guitar": "Guitar",
    "album.turntable": "Record player",
    "album.antenna": "Antenna",
    "album.telescope": "Telescope",
    "album.kite": "Kite",
    "album.cometpiece": "Piece of comet",
    "slot.fur": "Fur",
    "slot.scarf": "Scarf",
    "slot.paint": "Paint",
    "item.fur_classic": "Giraffe",
    "item.fur_sand": "Sand",
    "item.fur_cocoa": "Cocoa",
    "item.fur_mint": "Mint",
    "item.fur_sky": "Sky",
    "item.fur_berry": "Berry",
    "item.fur_zebra": "Zebra",
    "item.fur_night": "Night",
    "item.fur_gold": "Gold",
    "item.scarf_red": "Red scarf",
    "item.scarf_blue": "Blue scarf",
    "item.scarf_check": "Striped",
    "item.scarf_night": "Midnight",
    "item.scarf_fire": "Fire",
    "item.scarf_star": "Star band",
    "item.scarf_gold": "Golden scarf",
    "item.paint_mix": "Colourful",
    "item.paint_candy": "Candy",
    "item.paint_sea": "Sea",
    "item.paint_forest": "Forest",
    "item.paint_sunset": "Sunset",
    "item.paint_rainbow": "Rainbow",
    "task.kos": "Paint {n} squares",
    "task.level": "Reach street {n}",
    "task.walls": "Paint {n} walls",
    "task.clean": "Finish {n} walls without going back",
    "task.bosses": "Outsmart the watchman {n} times",
    "ach.kos100": "100 squares painted",
    "ach.kos1000": "1,000 squares painted",
    "ach.kos5000": "5,000 squares painted",
    "ach.combo1": "5 clean walls in a row",
    "ach.combo2": "15 clean walls in a row",
    "ach.boss1": "Outsmart the watchman",
    "ach.boss25": "Outsmart the watchman 25 times",
    "ach.walls100": "100 walls painted",
    "ach.clean50": "50 clean walls",
    "ach.wave5": "Reached street 5",
    "ach.wave10": "Reached street 10",
    "ach.wave20": "Reached street 20",
    "ach.wave30": "Reached street 30",
    "ban.boss": "NIGHT WATCHMAN!",
    "ban.bossdown": "OUTSMARTED!",
    "pop.block": "PROTECTED!",
    "pop.heart": "+1 heart",
    "pop.clean": "In one go!",
    "pop.streak": "{n} clean in a row!",
    "pop.spare": "Spare bucket!",
    "tut.drag": "Drag your finger",
    "tut.swipe": "Swipe",
    "tut.redo": "Start over",
    "hint.all": "Lead the neck over every square once!",
    "hint.back": "Lost? Tap the neck to go on from there.",
    "hint.wet": "The bar on top shows how long the paint stays wet",
    "hint.light": "Out of the light! Pull the head back or paint on quickly.",
    "hint.number": "The smaller number first!",
    "hint.lock": "Get the key first!",
    "new.number": "Numbers",
    "new.number.t": "Visit them in order: 1, 2, 3.",
    "new.vent": "Vent",
    "new.vent.t": "Two belong together: in here, out there.",
    "new.arrow": "Arrow",
    "new.arrow.t": "From here you can only go where the arrow points.",
    "new.key": "Key and lock",
    "new.key.t": "The lock only opens once you have the key.",
    "new.watchman": "Night watchman",
    "new.watchman.t": "If your head stays in the light too long, you lose a heart.",
    "tip.edge": "Tip: Paint corners and edges first, the middle is easier at the end.",
    "tip.look": "Tip: Look at the wall for a moment before you start.",
    "tip.clean": "Tip: Walls in one go without going back give more and more points."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/meta/progression.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/core/data.js
  var CAMERA = {
    r: 1.05,
    speed: 1.1,
    warn: 1.6,
    linger: 0.55
  };
  var BOARD = {
    boss: 4,
    walls: 3,
    w: (n, i) => Math.min(7, 4 + Math.floor((n + i * 0.7) / 4.2)),
    h: (n, i) => Math.min(9, 4 + Math.floor((n + i) / 2.9)),
    holes: (n) => n < 2 ? 0 : Math.min(9, 1 + Math.floor(n * 0.55)),
    time: (n, cells) => 4 + cells * 1.27 / (1 + 0.095 * (n - 1) + 0.0125 * n * n)
  };
  var EXTRA = {
    number: 2,
    vent: 3,
    arrow: 5,
    key: 6
  };
  var PTS = {
    cell: 10,
    wall: 150,
    quick: 100,
    clean: 80,
    boss: 1200,
    item: 100
  };
  var cardAfter = (n) => n === 1 || n % 2 === 0;
  var CARDS = {
    time: {
      max: 4,
      by: 0.1
    },
    start: {
      max: 3,
      by: 2.5
    },
    hint: {
      max: 3,
      by: 1
    },
    spray: {
      max: 3,
      by: 1
    },
    bonus: {
      max: 3,
      by: 0.25
    },
    dark: {
      max: 3,
      by: 0.18
    },
    spare: {
      max: 3,
      by: 1
    },
    fresh: {
      max: 3,
      by: 0.35
    },
    heart: {
      max: 9
    }
  };
  var RUN = {
    hearts: 3,
    maxHearts: 5,
    safe: 0.8,
    reason: "dry",
    combo: {
      step: 1,
      time: 1e9
    },
    wave: 150,
    intro: 0.9,
    clear: 1.5,
    pay: {
      ko: 0.22,
      xp: 0.5
    },
    stats: {
      walls: 0,
      clean: 0
    },
    cards: CARDS,
    cardAfter
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/core/wall.js
  var DIRS = [
    [
      0,
      -1
    ],
    [
      1,
      0
    ],
    [
      0,
      1
    ],
    [
      -1,
      0
    ]
  ];
  var key = (x, y) => y * 16 + x;
  function hamilton(w, h, rng) {
    let p = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) p.push([
      y % 2 ? w - 1 - x : x,
      h - 1 - y
    ]);
    const at = new Int16Array(w * h), set = () => {
      for (let i = 0; i < p.length; i++) at[p[i][1] * w + p[i][0]] = i;
    };
    set();
    const turns = w * h * 7;
    for (let k = 0; k < turns; k++) {
      if (rng.next() < 0.5) {
        p.reverse();
        set();
      }
      const [x, y] = p[p.length - 1], d = DIRS[Math.floor(rng.next() * 4)], nx = x + d[0], ny = y + d[1];
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const i = at[ny * w + nx];
      if (i >= p.length - 2) continue;
      const tail = p.splice(i + 1).reverse();
      p = p.concat(tail);
      for (let j = i + 1; j < p.length; j++) at[p[j][1] * w + p[j][0]] = j;
    }
    return p;
  }
  function makeWall(n, w, h, rng, { holes = 0, extras = true, boss = false } = {}) {
    let path;
    for (let t2 = 0; ; t2++) {
      path = hamilton(w, h, rng);
      if (path[0][1] === h - 1) break;
      if (path[path.length - 1][1] === h - 1) {
        path.reverse();
        break;
      }
      if (t2 > 40) {
        path = [];
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) path.push([
          y % 2 ? w - 1 - x : x,
          h - 1 - y
        ]);
        break;
      }
    }
    const cut = Math.min(holes, Math.floor(path.length * 0.24));
    const off = cut ? path.splice(path.length - cut) : [];
    const cells = Array.from({
      length: h
    }, () => new Array(w).fill(0));
    for (const [x, y] of off) cells[y][x] = 1;
    const wall = {
      n,
      w,
      h,
      cells,
      boss,
      start: [
        ...path[0]
      ],
      path,
      total: path.length,
      numbers: [],
      vents: [],
      arrows: [],
      key: null,
      lock: null,
      sol: path
    };
    if (!extras) return wall;
    const L = path.length, used = /* @__PURE__ */ new Set([
      key(...path[0]),
      key(...path[L - 1])
    ]), free = (i) => i > 0 && i < L - 1 && !used.has(key(...path[i])), take = (i) => {
      used.add(key(...path[i]));
      return [
        ...path[i]
      ];
    };
    const pool = [];
    if (n >= EXTRA.number) pool.push("number");
    if (n >= EXTRA.vent) pool.push("vent");
    if (n >= EXTRA.arrow) pool.push("arrow");
    if (n >= EXTRA.key) pool.push("key");
    let kinds = [];
    const fresh = Object.keys(EXTRA).find((k) => EXTRA[k] === n);
    if (pool.length) {
      const m = n < 4 ? 1 : n < 9 ? 1 + (rng.next() < 0.5 ? 1 : 0) : 2;
      if (fresh) kinds.push(fresh);
      while (kinds.length < Math.min(m, pool.length)) {
        const k = pool[Math.floor(rng.next() * pool.length)];
        if (!kinds.includes(k)) kinds.push(k);
      }
    }
    if (kinds.includes("vent")) {
      for (let t2 = 0; t2 < 60; t2++) {
        const i = 2 + Math.floor(rng.next() * (L - 5)), a = path[i], b = path[L - 1];
        if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 3 || i > L - 4) continue;
        const tail = path.splice(i + 1).reverse();
        path.push(...tail);
        wall.vents = [
          [
            ...a
          ],
          [
            ...b
          ]
        ];
        used.clear();
        used.add(key(...path[0]));
        used.add(key(...path[L - 1]));
        used.add(key(...a));
        used.add(key(...b));
        break;
      }
    }
    if (kinds.includes("number")) {
      const m = Math.min(5, 2 + Math.floor(n / 4));
      const at = [];
      for (let k = 0; k < m; k++) {
        const from = Math.floor(L * (k + 0.35) / m);
        for (let i = from; i < L * (k + 1) / m; i++) if (free(i)) {
          at.push(i);
          take(i);
          break;
        }
      }
      wall.numbers = at.map((i) => [
        ...path[i]
      ]);
    }
    if (kinds.includes("arrow")) {
      const m = Math.min(5, 1 + Math.floor(n / 5));
      for (let t2 = 0; t2 < 30 && wall.arrows.length < m; t2++) {
        const i = 2 + Math.floor(rng.next() * (L - 4));
        if (!free(i) || jump(path[i], path[i + 1])) continue;
        const p = path[i], q = path[i + 1];
        wall.arrows.push({
          x: p[0],
          y: p[1],
          d: DIRS.findIndex((d) => d[0] === q[0] - p[0] && d[1] === q[1] - p[1])
        });
        take(i);
      }
    }
    if (kinds.includes("key")) {
      let a = -1, b = -1;
      for (let t2 = 0; t2 < 40 && a < 0; t2++) {
        const i = 2 + Math.floor(rng.next() * L * 0.4);
        if (free(i)) a = i;
      }
      for (let t2 = 0; t2 < 40 && b < 0; t2++) {
        const i = a + 3 + Math.floor(rng.next() * L * 0.4);
        if (i < L - 1 && free(i)) b = i;
      }
      if (a > 0 && b > 0) {
        wall.key = take(a);
        wall.lock = take(b);
      }
    }
    return wall;
  }
  var jump = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) !== 1;
  function canGo(wall, neck, x, y) {
    if (x < 0 || y < 0 || x >= wall.w || y >= wall.h || wall.cells[y][x]) return false;
    if (neck.some((c) => c[0] === x && c[1] === y)) return false;
    const h = neck[neck.length - 1], on = neck.length, at = (p) => p && p[0] === x && p[1] === y, V2 = wall.vents, vi = V2.findIndex((v) => v[0] === h[0] && v[1] === h[1]);
    if (vi >= 0 && !viaVent(wall, neck)) {
      const o = V2[1 - vi];
      return o[0] === x && o[1] === y;
    }
    if (Math.abs(h[0] - x) + Math.abs(h[1] - y) !== 1) return false;
    const a = wall.arrows.find((q) => q.x === h[0] && q.y === h[1]);
    if (a && (DIRS[a.d][0] !== x - h[0] || DIRS[a.d][1] !== y - h[1])) return false;
    const k = wall.numbers.findIndex(at);
    if (k >= 0 && !wall.numbers.slice(0, k).every((p) => neck.some((c) => c[0] === p[0] && c[1] === p[1]))) return false;
    if (at(wall.lock) && !neck.some((c) => c[0] === wall.key[0] && c[1] === wall.key[1])) return false;
    return on > 0;
  }
  function viaVent(wall, neck) {
    const n = neck.length;
    if (!wall.vents.length || n < 2) return false;
    const a = neck[n - 1], b = neck[n - 2], is = (p, v2) => p[0] === v2[0] && p[1] === v2[1], [u, v] = wall.vents;
    return is(a, u) && is(b, v) || is(a, v) && is(b, u);
  }
  function findWay(wall, neck, limit = 4e3) {
    const N2 = neck.map((c) => [
      ...c
    ]);
    let left = limit;
    const seen = Array.from({
      length: wall.h
    }, () => new Array(wall.w).fill(false));
    for (const [x, y] of N2) seen[y][x] = true;
    const nexts = () => {
      const h = N2[N2.length - 1], V2 = wall.vents.find((v, i) => v[0] === h[0] && v[1] === h[1]) && !viaVent(wall, N2) ? wall.vents.filter((v) => v[0] !== h[0] || v[1] !== h[1]) : DIRS.map((d) => [
        h[0] + d[0],
        h[1] + d[1]
      ]);
      return V2.filter(([x, y]) => canGo(wall, N2, x, y));
    };
    const ways = (x, y) => {
      let c = 0;
      for (const d of DIRS) {
        const a = x + d[0], b = y + d[1];
        if (a >= 0 && b >= 0 && a < wall.w && b < wall.h && !wall.cells[b][a] && !seen[b][a]) c++;
      }
      return c;
    };
    function whole() {
      const h = N2[N2.length - 1], open = wall.total - N2.length;
      if (!open) return true;
      const mark = /* @__PURE__ */ new Set(), q = [
        h
      ];
      let c = 0;
      while (q.length) {
        const [x, y] = q.pop();
        const add = (a, b) => {
          if (a < 0 || b < 0 || a >= wall.w || b >= wall.h || wall.cells[b][a] || seen[b][a] || mark.has(key(a, b))) return;
          mark.add(key(a, b));
          c++;
          q.push([
            a,
            b
          ]);
        };
        for (const d of DIRS) add(x + d[0], y + d[1]);
        const i = wall.vents.findIndex((v) => v[0] === x && v[1] === y);
        if (i >= 0) add(...wall.vents[1 - i]);
      }
      return c === open;
    }
    function go() {
      if (N2.length === wall.total) return true;
      if (left-- <= 0 || !whole()) return false;
      const l = nexts().map((p) => [
        p,
        ways(p[0], p[1])
      ]).sort((a, b) => a[1] - b[1]);
      for (const [p] of l) {
        N2.push(p);
        seen[p[1]][p[0]] = true;
        if (go()) return true;
        seen[p[1]][p[0]] = false;
        N2.pop();
        if (left <= 0) return false;
      }
      return false;
    }
    return go() ? N2 : null;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/render/palette.js
  var INK = "#1f1a2e";
  var WORLD = {
    yard: {
      kind: "brick",
      wall: [
        "#c65a42",
        "#b34c37",
        "#d46a50"
      ],
      line: "#8c3527",
      plaster: [
        "#fff6e4",
        "#f3e5c8"
      ],
      frame: "#ffb92e",
      tag: "#ffd9c0"
    },
    market: {
      kind: "tile",
      wall: [
        "#2fa89a",
        "#27978b",
        "#3cb8a8"
      ],
      line: "#1a6e68",
      plaster: [
        "#fffaf0",
        "#f0e8d4"
      ],
      frame: "#ff5a6e",
      tag: "#c8fff0"
    },
    harbour: {
      kind: "steel",
      wall: [
        "#3f7fd0",
        "#3672c0",
        "#4a8cdc"
      ],
      line: "#24508e",
      plaster: [
        "#f4fbff",
        "#dbeaf4"
      ],
      frame: "#ff8a2e",
      tag: "#cfe8ff"
    },
    subway: {
      kind: "tile",
      wall: [
        "#e8e2d4",
        "#dcd5c4",
        "#f2ecdf"
      ],
      line: "#a89e8a",
      plaster: [
        "#ffffff",
        "#e6eaf2"
      ],
      frame: "#2ec4b6",
      tag: "#8a90b0"
    },
    rooftop: {
      kind: "brick",
      wall: [
        "#5a3f8a",
        "#4e357c",
        "#684a9c"
      ],
      line: "#33215a",
      plaster: [
        "#fdf4ff",
        "#e4d6f4"
      ],
      frame: "#4de0ff",
      tag: "#ff9ae0"
    }
  };
  var FUR = {
    classic: [
      "#ffc83d",
      "#b8651b"
    ],
    sand: [
      "#f6e0b4",
      "#b98a52"
    ],
    cocoa: [
      "#b87a52",
      "#5e3420"
    ],
    mint: [
      "#a4ecca",
      "#2f9a78"
    ],
    sky: [
      "#aee0ff",
      "#3a7fd0"
    ],
    berry: [
      "#ffa4c8",
      "#c22f6e"
    ],
    zebra: [
      "#ffffff",
      "#2a2438"
    ],
    night: [
      "#5656ac",
      "#ffd86a"
    ],
    gold: [
      "#ffe35e",
      "#f09a1a"
    ]
  };
  var SCARF = {
    red: [
      "#ff3d5a"
    ],
    blue: [
      "#3a8aff"
    ],
    check: [
      "#ffffff",
      "#ff3d5a",
      "#ffffff",
      "#ff3d5a"
    ],
    night: [
      "#2a2a6a",
      "#7a6aff"
    ],
    fire: [
      "#ff3d2e",
      "#ff8a2a",
      "#ffd23f"
    ],
    star: [
      "#a05cff",
      "#ffe14a",
      "#a05cff"
    ],
    gold: [
      "#ffd23f",
      "#fff3b0",
      "#ffb52a"
    ]
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/render/draw-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/render/figures.js
  var furOf = (look) => FUR[look.fur] || FUR.classic;
  function drawBody(c, { look = {}, t: t2 = 0, mood = "" }) {
    const [a, b] = furOf(look), hop = mood === "happy" ? Math.abs(Math.sin(t2 * 9)) * 0.08 : 0;
    c.save();
    c.translate(0, -hop);
    tube(c, [
      0.42,
      0.3,
      0.66,
      0.34,
      0.62,
      0.62 + Math.sin(t2 * 4) * 0.04
    ], 0.07, a);
    ell(c, 0.62, 0.68 + Math.sin(t2 * 4) * 0.04, 0.08, 0.1);
    paint(c, b);
    for (const x of [
      -0.27,
      -0.1,
      0.2,
      0.36
    ]) {
      tube(c, [
        x,
        0.5,
        x,
        0.7,
        x,
        0.92 + hop
      ], 0.13, a);
      rr(c, x - 0.09, 0.88 + hop, 0.18, 0.13, 0.04);
      paint(c, b, INK, 0.045);
    }
    ell(c, 0.05, 0.36, 0.46, 0.32);
    paint(c, a);
    c.save();
    ell(c, 0.05, 0.36, 0.44, 0.3);
    c.clip();
    c.fillStyle = b;
    for (const [x, y, r] of [
      [
        -0.18,
        0.28,
        0.1
      ],
      [
        0.1,
        0.2,
        0.09
      ],
      [
        0.32,
        0.34,
        0.11
      ],
      [
        0.06,
        0.46,
        0.1
      ],
      [
        -0.26,
        0.52,
        0.08
      ],
      [
        0.3,
        0.6,
        0.08
      ]
    ]) {
      rr(c, x - r, y - r * 0.8, r * 2, r * 1.6, r * 0.6);
      c.fill();
    }
    c.restore();
    c.restore();
  }
  function drawScarf(c, look, w = 0.62) {
    const box = () => rr(c, -w / 2, -0.12, w, 0.23, 0.09);
    poly(c, [
      [
        -0.06,
        0.04
      ],
      [
        0.16,
        0.04
      ],
      [
        0.2,
        0.42
      ],
      [
        -0.02,
        0.38
      ]
    ]);
    flag(c, colsOf(SCARF, look.scarf), [
      -0.1,
      0.04,
      0.32,
      0.4
    ], dirOf(look.scarf));
    poly(c, [
      [
        -0.06,
        0.04
      ],
      [
        0.16,
        0.04
      ],
      [
        0.2,
        0.42
      ],
      [
        -0.02,
        0.38
      ]
    ]);
    paint(c, null);
    box();
    flag(c, colsOf(SCARF, look.scarf), [
      -w / 2,
      -0.12,
      w,
      0.23
    ], dirOf(look.scarf));
    box();
    paint(c, null);
  }
  function drawHead(c, { look = {}, f = -Math.PI / 2, t: t2 = 0, mood = "", col = "#ff4f79", spray = 0 }) {
    const [a, b] = furOf(look), dx = Math.cos(f), dy = Math.sin(f), k = dx < -0.1 ? -1 : 1, mx = dx * 0.13, my = 0.13 + dy * 0.07;
    if (spray > 0) {
      c.save();
      c.translate(mx, my);
      c.rotate(f);
      for (let i = 0; i < 7; i++) {
        const u = (t2 * 7 + i / 7) % 1, q = Math.sin(i * 9.1 + Math.floor(t2 * 7)) * 0.4 * u;
        c.globalAlpha = (1 - u) * 0.9 * spray;
        ell(c, 0.42 + u * 0.55, q * 0.7, 0.05 + u * 0.09);
        c.fillStyle = col;
        c.fill();
      }
      c.globalAlpha = 1;
      c.restore();
    }
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.36, -0.08, 0.15, 0.085, s2 * -0.45);
      paint(c, a);
      ell(c, s2 * 0.36, -0.08, 0.08, 0.04, s2 * -0.45);
      c.fillStyle = b;
      c.fill();
    }
    for (const s2 of [
      -1,
      1
    ]) {
      tube(c, [
        s2 * 0.12,
        -0.24,
        s2 * 0.14,
        -0.36,
        s2 * 0.14,
        -0.43
      ], 0.08, a);
      ell(c, s2 * 0.14, -0.46, 0.075);
      paint(c, b, INK, 0.05);
    }
    ell(c, 0, -0.02, 0.32, 0.31);
    paint(c, a);
    c.save();
    ell(c, 0, -0.02, 0.3, 0.29);
    c.clip();
    c.fillStyle = b;
    ell(c, -0.2, -0.24, 0.1, 0.08);
    c.fill();
    ell(c, 0.24, -0.12, 0.07, 0.09);
    c.fill();
    c.restore();
    c.save();
    c.translate(mx * 1.5, my + 0.1);
    c.rotate(dx * 0.25);
    rr(c, k * 0.07 - 0.12, -0.05, 0.4 * 1, 0.17, 0.05);
    paint(c, col, INK, 0.05);
    rr(c, k > 0 ? 0.33 : -0.21, -0.03, 0.09, 0.13, 0.03);
    paint(c, "#e8ecf4", INK, 0.045);
    c.restore();
    ell(c, mx, my, 0.24, 0.17);
    paint(c, look.fur === "zebra" ? "#d8d4e4" : "#fff0d0");
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, mx + s2 * 0.09, my - 0.05, 0.03, 0.04);
      c.fillStyle = INK;
      c.fill();
    }
    curve(c, [
      mx - 0.1,
      my + 0.06,
      mx,
      my + (mood === "scared" ? 0.02 : 0.13),
      mx + 0.1,
      my + 0.06
    ]);
    paint(c, null, INK, 0.035);
    eyes(c, dx * 0.05, -0.1, 0.14, 0.1, f, mood, t2);
    if (look.hat && look.hat !== "none") {
      c.translate(0, -0.26);
      c.scale(0.86, 0.86);
      hat(c, look.hat, t2);
    }
  }
  function drawNumber(c, k, state, t2, text = true) {
    const p = state === 1 ? 1 + Math.sin(t2 * 7) * 0.07 : 1;
    c.scale(p, p);
    ell(c, 0, 0, 0.33);
    paint(c, state === 2 ? "#5ad06a" : state === 1 ? "#ffd23f" : "#ffffff", INK, 0.06);
    if (state === 2) {
      poly(c, [
        [
          -0.14,
          0.01
        ],
        [
          -0.04,
          0.12
        ],
        [
          0.16,
          -0.12
        ]
      ], false);
      paint(c, null, "#fff", 0.09);
    } else if (text) {
      c.fillStyle = INK;
      c.font = "0.46px 'Lilita One', sans-serif";
      c.textAlign = "center";
      c.fillText(k, 0, 0.16);
    }
  }
  function drawVent(c, t2, on = false) {
    rr(c, -0.38, -0.38, 0.76, 0.76, 0.16);
    paint(c, "#8a5cff", INK, 0.06);
    ell(c, 0, 0, 0.27);
    paint(c, "#2a1a5a", INK, 0.045);
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      for (let i = 0; i <= 12; i++) {
        const u = i / 12, a = t2 * (on ? 7 : 2.4) + k * T / 3 + u * 3, r = 0.04 + u * 0.19;
        c[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
      }
      paint(c, null, "#d8c4ff", 0.05);
    }
  }
  function drawArrow(c, a, t2) {
    c.save();
    c.rotate(a);
    rr(c, -0.36, -0.3, 0.72, 0.6, 0.12);
    paint(c, "#3a8aff", INK, 0.06);
    const x = Math.sin(t2 * 5) * 0.03;
    poly(c, [
      [
        -0.24 + x,
        -0.09
      ],
      [
        0.02 + x,
        -0.09
      ],
      [
        0.02 + x,
        -0.22
      ],
      [
        0.27 + x,
        0
      ],
      [
        0.02 + x,
        0.22
      ],
      [
        0.02 + x,
        0.09
      ],
      [
        -0.24 + x,
        0.09
      ]
    ]);
    paint(c, "#fff", INK, 0.045);
    c.restore();
  }
  function drawKey(c, t2 = 0) {
    c.save();
    c.rotate(-0.6 + Math.sin(t2 * 4) * 0.1);
    tube(c, [
      -0.02,
      0,
      0.15,
      0,
      0.32,
      0
    ], 0.08, "#ffd23f");
    for (const x of [
      0.2,
      0.31
    ]) tube(c, [
      x,
      0.02,
      x,
      0.08,
      x,
      0.13
    ], 0.06, "#ffd23f");
    ell(c, -0.17, 0, 0.16);
    paint(c, "#ffd23f");
    ell(c, -0.17, 0, 0.065);
    paint(c, "#fff6e4", INK, 0.045);
    c.restore();
  }
  function drawLock(c, open) {
    c.beginPath();
    c.arc(open ? 0.1 : 0, -0.1, 0.17, Math.PI, open ? T * 0.93 : 0);
    paint(c, null, INK, 0.16);
    c.beginPath();
    c.arc(open ? 0.1 : 0, -0.1, 0.17, Math.PI, open ? T * 0.93 : 0);
    paint(c, null, "#c8d0dc", 0.08);
    rr(c, -0.29, -0.09, 0.58, 0.43, 0.1);
    paint(c, open ? "#5ad06a" : "#ff4f5a", INK, 0.06);
    ell(c, 0, 0.08, 0.065);
    c.fillStyle = INK;
    c.fill();
    rr(c, -0.03, 0.09, 0.06, 0.14, 0.02);
    c.fill();
  }
  function drawWindow(c, id, t2) {
    rr(c, -0.42, -0.42, 0.84, 0.84, 0.08);
    paint(c, "#7a4a38", INK, 0.06);
    rr(c, -0.31, -0.31, 0.62, 0.62, 0.04);
    paint(c, grad(c, -0.3, 0.3, "#9ee4ff", "#4aa8dc"), INK, 0.045);
    poly(c, [
      [
        -0.22,
        0.24
      ],
      [
        0.02,
        -0.28
      ],
      [
        0.14,
        -0.28
      ],
      [
        -0.1,
        0.24
      ]
    ]);
    c.fillStyle = "rgba(255,255,255,0.45)";
    c.fill();
    if (id % 3 === 0) {
      const up = Math.max(0, Math.sin(t2 * 0.9 + id)) * 0.08;
      ell(c, 0.05, 0.22 - up, 0.17, 0.15);
      paint(c, "#3a3050", INK, 0.04);
      for (const s2 of [
        -1,
        1
      ]) {
        poly(c, [
          [
            0.05 + s2 * 0.04,
            0.1 - up
          ],
          [
            0.05 + s2 * 0.15,
            -0.02 - up
          ],
          [
            0.05 + s2 * 0.17,
            0.16 - up
          ]
        ]);
        paint(c, "#3a3050", INK, 0.04);
      }
      eyes(c, 0.05, 0.19 - up, 0.07, 0.045, 0, "", t2 + id);
    } else if (id % 3 === 1) {
      for (const s2 of [
        -1,
        1
      ]) {
        poly(c, [
          [
            s2 * 0.3,
            -0.3
          ],
          [
            s2 * 0.05,
            -0.3
          ],
          [
            s2 * 0.3,
            0.28
          ]
        ]);
        paint(c, "#ff7a8a", INK, 0.04);
      }
    }
    rr(c, -0.46, 0.31, 0.92, 0.13, 0.04);
    paint(c, "#a8684e", INK, 0.05);
    if (id % 3 === 2) for (const x of [
      -0.24,
      0,
      0.24
    ]) {
      ell(c, x, 0.27, 0.09);
      paint(c, [
        "#ff5a7a",
        "#ffd23f",
        "#ff9a4a"
      ][Math.round(x * 4) + 1], INK, 0.035);
    }
  }
  function drawWatchman(c, { t: t2 = 0, mood = "", a = Math.PI / 2 }) {
    rr(c, -0.42, 0.12, 0.84, 0.52, 0.2);
    paint(c, "#3a5a9e");
    for (const y of [
      0.3,
      0.44
    ]) {
      ell(c, 0, y, 0.03);
      c.fillStyle = "#ffd23f";
      c.fill();
    }
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.29, -0.28, 0.11);
      paint(c, "#4a4658");
    }
    ell(c, 0, -0.08, 0.36, 0.33);
    paint(c, "#f4f2f8");
    c.save();
    ell(c, 0, -0.08, 0.34, 0.31);
    c.clip();
    for (const s2 of [
      -1,
      1
    ]) {
      poly(c, [
        [
          s2 * 0.06,
          -0.45
        ],
        [
          s2 * 0.3,
          -0.45
        ],
        [
          s2 * 0.26,
          0.3
        ],
        [
          s2 * 0.08,
          0.1
        ]
      ]);
      c.fillStyle = "#4a4658";
      c.fill();
    }
    c.restore();
    ell(c, 0, 0.1, 0.085, 0.065);
    c.fillStyle = INK;
    c.fill();
    eyes(c, 0, -0.09, 0.155, 0.1, a, mood || "angry", t2);
    curve(c, [
      -0.1,
      0.19,
      0,
      0.14,
      0.1,
      0.19
    ]);
    paint(c, null, INK, 0.035);
    c.beginPath();
    c.ellipse(0, -0.34, 0.36, 0.2, 0, Math.PI, 0);
    c.closePath();
    paint(c, "#2f4a86");
    rr(c, -0.4, -0.38, 0.8, 0.11, 0.05);
    paint(c, "#22366a");
    star(c, 0, -0.45, 0.075);
    paint(c, "#ffd23f", INK, 0.03);
    c.save();
    c.translate(0.36, 0.36);
    c.rotate(a);
    rr(c, -0.12, -0.08, 0.3, 0.16, 0.04);
    paint(c, "#8a94a8", INK, 0.045);
    poly(c, [
      [
        0.16,
        -0.08
      ],
      [
        0.3,
        -0.14
      ],
      [
        0.3,
        0.14
      ],
      [
        0.16,
        0.08
      ]
    ]);
    paint(c, "#ffe58a", INK, 0.045);
    c.restore();
  }
  var DRAW = {
    number: (c) => drawNumber(c, 1, 1, 0.1),
    vent: (c) => drawVent(c, 0.2),
    arrow: (c) => drawArrow(c, 0, 0),
    key: (c) => {
      c.translate(-0.12, -0.12);
      drawKey(c);
      c.translate(0.26, 0.24);
      c.scale(0.8, 0.8);
      drawLock(c, false);
    },
    watchman: (c, o) => drawWatchman(c, o)
  };
  var MOTIFS = [
    (c) => {
      star(c, 0, 0, 1, 5, 0.5);
    },
    (c) => {
      c.beginPath();
      c.moveTo(0, 0.85);
      c.bezierCurveTo(-1.5, -0.1, -0.7, -1.1, 0, -0.4);
      c.bezierCurveTo(0.7, -1.1, 1.5, -0.1, 0, 0.85);
      c.closePath();
    },
    (c) => poly(c, [
      [
        -0.85,
        0.6
      ],
      [
        -1,
        -0.6
      ],
      [
        -0.45,
        -0.1
      ],
      [
        0,
        -0.9
      ],
      [
        0.45,
        -0.1
      ],
      [
        1,
        -0.6
      ],
      [
        0.85,
        0.6
      ]
    ]),
    (c) => poly(c, [
      [
        0.25,
        -1
      ],
      [
        -0.6,
        0.15
      ],
      [
        -0.05,
        0.15
      ],
      [
        -0.3,
        1
      ],
      [
        0.65,
        -0.25
      ],
      [
        0.08,
        -0.25
      ]
    ]),
    (c) => {
      c.beginPath();
      for (let i = 0; i <= 60; i++) {
        const a = i / 60 * T, r = 0.72 + 0.26 * Math.cos(a * 6);
        c[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
      }
      c.closePath();
    },
    (c) => {
      c.beginPath();
      for (let i = 0; i <= 32; i++) {
        const a = i / 32 * T, r = i % 2 ? 1 : 0.68;
        c[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
      }
      c.closePath();
    }
  ];
  var W = "#ffffff";
  var G = "#ffd23f";
  var R = "#ff4f5a";
  var B = "#4aa8ff";
  var S2 = "#c0c8d8";
  var N = "#4fae5a";
  var O = "#ff8a2e";
  var V = "#a05cff";
  var D = "#8a5636";
  var FINDS = {
    spraycan: [
      [
        "r",
        -0.2,
        -0.2,
        0.4,
        0.62,
        0.07,
        R
      ],
      [
        "r",
        -0.15,
        -0.34,
        0.3,
        0.16,
        0.05,
        S2
      ],
      [
        "r",
        -0.07,
        -0.47,
        0.14,
        0.14,
        0.03,
        W
      ],
      [
        "r",
        -0.2,
        0,
        0.4,
        0.17,
        0.01,
        W
      ],
      [
        "d",
        0.22,
        -0.42,
        0.045,
        0.045,
        R
      ],
      [
        "d",
        0.33,
        -0.48,
        0.04,
        0.04,
        R
      ],
      [
        "d",
        0.32,
        -0.37,
        0.04,
        0.04,
        R
      ]
    ],
    brush: [
      [
        "l",
        [
          0.34,
          0.36,
          0.14,
          0.14,
          0,
          0
        ],
        0.11,
        D
      ],
      [
        "p",
        [
          [
            -0.1,
            -0.12
          ],
          [
            0.12,
            0.08
          ],
          [
            0.02,
            0.18
          ],
          [
            -0.2,
            -0.02
          ]
        ],
        S2
      ],
      [
        "p",
        [
          [
            -0.1,
            -0.14
          ],
          [
            -0.22,
            -0.02
          ],
          [
            -0.4,
            -0.18
          ],
          [
            -0.42,
            -0.42
          ],
          [
            -0.22,
            -0.32
          ]
        ],
        B
      ]
    ],
    flowerpot: [
      [
        "l",
        [
          0,
          0.02,
          -0.04,
          -0.2,
          0,
          -0.28
        ],
        0.06,
        N
      ],
      [
        "e",
        -0.14,
        -0.08,
        0.13,
        0.07,
        N,
        0.5
      ],
      [
        "e",
        0,
        -0.34,
        0.17,
        0.17,
        "#ff8ad0"
      ],
      [
        "e",
        0,
        -0.34,
        0.07,
        0.07,
        G
      ],
      [
        "p",
        [
          [
            -0.28,
            0.02
          ],
          [
            0.28,
            0.02
          ],
          [
            0.2,
            0.44
          ],
          [
            -0.2,
            0.44
          ]
        ],
        O
      ],
      [
        "r",
        -0.32,
        -0.02,
        0.64,
        0.13,
        0.03,
        "#d8662a"
      ]
    ],
    goldcan: [
      [
        "r",
        -0.2,
        -0.2,
        0.4,
        0.62,
        0.07,
        G
      ],
      [
        "r",
        -0.15,
        -0.34,
        0.3,
        0.16,
        0.05,
        "#fff3b0"
      ],
      [
        "r",
        -0.07,
        -0.47,
        0.14,
        0.14,
        0.03,
        O
      ],
      [
        "s",
        0,
        0.1,
        0.15,
        5,
        0.5,
        W
      ],
      [
        "h",
        -0.1,
        -0.1,
        0.05
      ]
    ],
    melon: [
      [
        "p",
        [
          [
            -0.44,
            -0.12
          ],
          [
            0.44,
            -0.12
          ],
          [
            0.3,
            0.24
          ],
          [
            0,
            0.4
          ],
          [
            -0.3,
            0.24
          ]
        ],
        N
      ],
      [
        "p",
        [
          [
            -0.35,
            -0.12
          ],
          [
            0.35,
            -0.12
          ],
          [
            0.23,
            0.17
          ],
          [
            0,
            0.3
          ],
          [
            -0.23,
            0.17
          ]
        ],
        R
      ],
      [
        "d",
        -0.14,
        0.02,
        0.03,
        0.045
      ],
      [
        "d",
        0.02,
        0.12,
        0.03,
        0.045
      ],
      [
        "d",
        0.15,
        0,
        0.03,
        0.045
      ]
    ],
    basket: [
      [
        "k",
        [
          -0.3,
          -0.04,
          0,
          -0.66,
          0.3,
          -0.04
        ],
        0.07,
        D
      ],
      [
        "e",
        -0.13,
        -0.08,
        0.13,
        0.13,
        R
      ],
      [
        "e",
        0.12,
        -0.08,
        0.14,
        0.13,
        N
      ],
      [
        "p",
        [
          [
            -0.4,
            0
          ],
          [
            0.4,
            0
          ],
          [
            0.3,
            0.42
          ],
          [
            -0.3,
            0.42
          ]
        ],
        "#d8a05a"
      ],
      [
        "k",
        [
          -0.34,
          0.14,
          0,
          0.18,
          0.34,
          0.14
        ],
        0.045
      ],
      [
        "k",
        [
          -0.31,
          0.28,
          0,
          0.32,
          0.31,
          0.28
        ],
        0.045
      ]
    ],
    scales: [
      [
        "r",
        -0.24,
        0.32,
        0.48,
        0.11,
        0.04,
        G
      ],
      [
        "l",
        [
          0,
          0.32,
          0,
          0,
          0,
          -0.34
        ],
        0.07,
        G
      ],
      [
        "l",
        [
          -0.36,
          -0.26,
          0,
          -0.34,
          0.36,
          -0.26
        ],
        0.06,
        G
      ],
      [
        "p",
        [
          [
            -0.5,
            0.02
          ],
          [
            -0.2,
            0.02
          ],
          [
            -0.28,
            0.14
          ],
          [
            -0.42,
            0.14
          ]
        ],
        S2
      ],
      [
        "p",
        [
          [
            0.2,
            0.02
          ],
          [
            0.5,
            0.02
          ],
          [
            0.42,
            0.14
          ],
          [
            0.28,
            0.14
          ]
        ],
        S2
      ],
      [
        "k",
        [
          -0.36,
          -0.26,
          -0.44,
          -0.1,
          -0.48,
          0.02
        ],
        0.03
      ],
      [
        "k",
        [
          0.36,
          -0.26,
          0.44,
          -0.1,
          0.48,
          0.02
        ],
        0.03
      ]
    ],
    spice: [
      [
        "p",
        [
          [
            -0.24,
            -0.1
          ],
          [
            0.24,
            -0.1
          ],
          [
            0.32,
            0.42
          ],
          [
            -0.32,
            0.42
          ]
        ],
        "#e8c48a"
      ],
      [
        "p",
        [
          [
            -0.22,
            -0.1
          ],
          [
            0,
            -0.42
          ],
          [
            0.22,
            -0.1
          ]
        ],
        O
      ],
      [
        "r",
        -0.17,
        0.08,
        0.34,
        0.2,
        0.03,
        R
      ]
    ],
    anchor: [
      [
        "e",
        0,
        -0.36,
        0.09,
        0.09,
        S2
      ],
      [
        "l",
        [
          0,
          -0.26,
          0,
          0,
          0,
          0.36
        ],
        0.1,
        S2
      ],
      [
        "l",
        [
          -0.2,
          -0.14,
          0,
          -0.14,
          0.2,
          -0.14
        ],
        0.08,
        S2
      ],
      [
        "l",
        [
          -0.36,
          0.08,
          -0.24,
          0.44,
          0,
          0.38,
          0.24,
          0.44,
          0.36,
          0.08
        ],
        0.09,
        S2
      ]
    ],
    gull: [
      [
        "e",
        0.02,
        0.08,
        0.32,
        0.22,
        W
      ],
      [
        "p",
        [
          [
            0,
            0
          ],
          [
            0.42,
            -0.2
          ],
          [
            0.36,
            0.12
          ]
        ],
        S2
      ],
      [
        "e",
        -0.24,
        -0.14,
        0.16,
        0.15,
        W
      ],
      [
        "p",
        [
          [
            -0.37,
            -0.14
          ],
          [
            -0.54,
            -0.07
          ],
          [
            -0.36,
            -0.05
          ]
        ],
        O
      ],
      [
        "d",
        -0.27,
        -0.17,
        0.028
      ],
      [
        "k",
        [
          0,
          0.28,
          0,
          0.36,
          0,
          0.42
        ],
        0.04,
        O
      ],
      [
        "k",
        [
          0.12,
          0.27,
          0.12,
          0.36,
          0.12,
          0.42
        ],
        0.04,
        O
      ]
    ],
    lighthouse: [
      [
        "p",
        [
          [
            -0.17,
            -0.2
          ],
          [
            0.17,
            -0.2
          ],
          [
            0.26,
            0.44
          ],
          [
            -0.26,
            0.44
          ]
        ],
        W
      ],
      [
        "p",
        [
          [
            -0.19,
            -0.04
          ],
          [
            0.19,
            -0.04
          ],
          [
            0.22,
            0.14
          ],
          [
            -0.22,
            0.14
          ]
        ],
        R
      ],
      [
        "r",
        -0.14,
        -0.36,
        0.28,
        0.17,
        0.02,
        G
      ],
      [
        "p",
        [
          [
            -0.19,
            -0.36
          ],
          [
            0,
            -0.54
          ],
          [
            0.19,
            -0.36
          ]
        ],
        R
      ]
    ],
    compass: [
      [
        "e",
        0,
        0,
        0.38,
        0.38,
        G
      ],
      [
        "e",
        0,
        0,
        0.28,
        0.28,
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
            0
          ],
          [
            -0.08,
            0
          ]
        ],
        R
      ],
      [
        "p",
        [
          [
            0,
            0.23
          ],
          [
            0.08,
            0
          ],
          [
            -0.08,
            0
          ]
        ],
        B
      ]
    ],
    ticket: [
      [
        "p",
        [
          [
            -0.42,
            -0.14
          ],
          [
            0.3,
            -0.3
          ],
          [
            0.42,
            0.14
          ],
          [
            -0.3,
            0.3
          ]
        ],
        "#ffe9a0"
      ],
      [
        "p",
        [
          [
            0.08,
            -0.25
          ],
          [
            0.3,
            -0.3
          ],
          [
            0.42,
            0.14
          ],
          [
            0.19,
            0.19
          ]
        ],
        O
      ],
      [
        "k",
        [
          -0.28,
          0,
          -0.1,
          -0.03,
          0,
          -0.06
        ],
        0.05
      ],
      [
        "k",
        [
          -0.23,
          0.13,
          -0.1,
          0.1,
          0.02,
          0.08
        ],
        0.05
      ]
    ],
    cassette: [
      [
        "r",
        -0.42,
        -0.27,
        0.84,
        0.56,
        0.07,
        V
      ],
      [
        "r",
        -0.31,
        -0.18,
        0.62,
        0.27,
        0.03,
        W
      ],
      [
        "e",
        -0.16,
        -0.05,
        0.085,
        0.085,
        INK
      ],
      [
        "e",
        0.16,
        -0.05,
        0.085,
        0.085,
        INK
      ],
      [
        "p",
        [
          [
            -0.22,
            0.29
          ],
          [
            -0.16,
            0.16
          ],
          [
            0.16,
            0.16
          ],
          [
            0.22,
            0.29
          ]
        ],
        S2
      ]
    ],
    guitar: [
      [
        "l",
        [
          0.08,
          -0.06,
          0.24,
          -0.24,
          0.4,
          -0.42
        ],
        0.09,
        D
      ],
      [
        "e",
        -0.2,
        0.2,
        0.25,
        0.24,
        O
      ],
      [
        "e",
        0,
        0,
        0.18,
        0.17,
        O
      ],
      [
        "d",
        -0.12,
        0.1,
        0.08
      ],
      [
        "k",
        [
          -0.26,
          0.26,
          0.06,
          -0.06,
          0.38,
          -0.4
        ],
        0.025,
        W
      ]
    ],
    turntable: [
      [
        "r",
        -0.42,
        -0.34,
        0.84,
        0.68,
        0.08,
        S2
      ],
      [
        "e",
        -0.08,
        0,
        0.27,
        0.27,
        INK
      ],
      [
        "e",
        -0.08,
        0,
        0.1,
        0.1,
        R
      ],
      [
        "l",
        [
          0.3,
          -0.22,
          0.32,
          0.04,
          0.1,
          0.12
        ],
        0.05,
        W
      ]
    ],
    antenna: [
      [
        "l",
        [
          0,
          0.44,
          0,
          0,
          0,
          -0.42
        ],
        0.06,
        S2
      ],
      [
        "l",
        [
          -0.32,
          -0.32,
          0,
          -0.32,
          0.32,
          -0.32
        ],
        0.05,
        S2
      ],
      [
        "l",
        [
          -0.24,
          -0.14,
          0,
          -0.14,
          0.24,
          -0.14
        ],
        0.05,
        S2
      ],
      [
        "l",
        [
          -0.16,
          0.04,
          0,
          0.04,
          0.16,
          0.04
        ],
        0.05,
        S2
      ],
      [
        "r",
        -0.2,
        0.36,
        0.4,
        0.1,
        0.03,
        R
      ]
    ],
    telescope: [
      [
        "l",
        [
          0,
          0.1,
          -0.14,
          0.3,
          -0.24,
          0.46
        ],
        0.05,
        D
      ],
      [
        "l",
        [
          0,
          0.1,
          0.14,
          0.3,
          0.24,
          0.46
        ],
        0.05,
        D
      ],
      [
        "p",
        [
          [
            -0.4,
            0.08
          ],
          [
            0.24,
            -0.38
          ],
          [
            0.4,
            -0.14
          ],
          [
            -0.3,
            0.24
          ]
        ],
        B
      ],
      [
        "p",
        [
          [
            0.2,
            -0.42
          ],
          [
            0.32,
            -0.48
          ],
          [
            0.48,
            -0.2
          ],
          [
            0.38,
            -0.12
          ]
        ],
        G
      ]
    ],
    kite: [
      [
        "p",
        [
          [
            0.06,
            -0.48
          ],
          [
            0.38,
            -0.14
          ],
          [
            0,
            0.24
          ],
          [
            -0.26,
            -0.2
          ]
        ],
        R
      ],
      [
        "p",
        [
          [
            0.06,
            -0.48
          ],
          [
            0.38,
            -0.14
          ],
          [
            0.05,
            -0.16
          ]
        ],
        G
      ],
      [
        "p",
        [
          [
            0,
            0.24
          ],
          [
            -0.26,
            -0.2
          ],
          [
            0.05,
            -0.16
          ]
        ],
        B
      ],
      [
        "k",
        [
          0,
          0.24,
          -0.24,
          0.3,
          -0.12,
          0.38,
          0,
          0.46,
          -0.3,
          0.48
        ],
        0.045
      ]
    ],
    cometpiece: [
      [
        "p",
        [
          [
            -0.3,
            0
          ],
          [
            0.46,
            -0.42
          ],
          [
            -0.02,
            0.3
          ]
        ],
        O
      ],
      [
        "p",
        [
          [
            -0.2,
            0.02
          ],
          [
            0.3,
            -0.28
          ],
          [
            -0.02,
            0.22
          ]
        ],
        G
      ],
      [
        "e",
        -0.16,
        0.16,
        0.24,
        0.23,
        "#8a80b0"
      ],
      [
        "d",
        -0.22,
        0.12,
        0.05,
        0.05,
        "#5a5080"
      ],
      [
        "d",
        -0.08,
        0.22,
        0.04,
        0.04,
        "#5a5080"
      ]
    ]
  };
  var drawFind = (c, id) => parts(c, FINDS[id] || FINDS.spraycan);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/render/view.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/render/renderer.js
  var rnd = (i, k) => {
    const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  var same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
  function createRenderer(canvas) {
    let ground = null, key2 = "", wall = null, shown = 1, slide = 1, face = -Math.PI / 2, ouch = 0, wet = 0, full = 0, shake = 0;
    const v = createView(canvas, (z) => {
      z.turned = z.w > z.h * 1.05;
      z.s = Math.min(z.w / 7.6, z.h / 12);
      z.cx = z.w / 2;
      z.cy = z.h / 2;
    }, () => {
      ground = null;
    }), { c, size, at, toScreen } = v;
    const M = canvas.ownerDocument;
    function paintGround(id) {
      const W2 = WORLD[id], g = M.createElement("canvas");
      g.width = Math.max(1, canvas.width);
      g.height = Math.max(1, canvas.height);
      const q = g.getContext("2d"), u = Math.max(26, Math.min(size.w, size.h) / 13);
      q.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      q.fillStyle = W2.line;
      q.fillRect(0, 0, size.w, size.h);
      const cell = (x, y, w, h, i, r) => {
        q.fillStyle = W2.wall[Math.floor(rnd(i, 1) * 3)];
        q.beginPath();
        q.roundRect(x + 1.5, y + 1.5, w - 3, h - 3, r);
        q.fill();
        q.fillStyle = "rgba(255,255,255,0.09)";
        q.fillRect(x + 4, y + 3, w - 8, Math.max(2, h * 0.12));
      };
      if (W2.kind === "brick") for (let j = 0, y = 0; y < size.h; j++, y += u) for (let i = -1, x = j % 2 ? -u : 0; x < size.w; i++, x += u * 2) cell(x, y, u * 2, u, j * 97 + i, 3);
      if (W2.kind === "tile") for (let j = 0, y = 0; y < size.h; j++, y += u * 1.2) for (let i = 0, x = 0; x < size.w; i++, x += u * 1.2) cell(x, y, u * 1.2, u * 1.2, j * 97 + i, 5);
      if (W2.kind === "steel") for (let i = 0, x = 0; x < size.w; i++, x += u * 0.62) {
        q.fillStyle = W2.wall[i % 2];
        q.fillRect(x, 0, u * 0.62, size.h);
        q.fillStyle = i % 2 ? "rgba(0,0,30,0.16)" : "rgba(255,255,255,0.12)";
        q.fillRect(x, 0, u * 0.13, size.h);
        if (i % 14 === 0) {
          q.fillStyle = W2.line;
          q.fillRect(x, 0, 5, size.h);
        }
      }
      q.lineCap = q.lineJoin = "round";
      for (let i = 0; i < 9; i++) {
        const x = rnd(i, 21) * size.w, y = rnd(i, 22) * size.h, r = u * (0.9 + rnd(i, 23) * 1.1);
        q.save();
        q.translate(x, y);
        q.rotate(rnd(i, 24) - 0.5);
        q.scale(r, r);
        q.globalAlpha = 0.32;
        MOTIFS[i % 6](q);
        q.strokeStyle = W2.tag;
        q.lineWidth = 0.14;
        q.stroke();
        q.beginPath();
        for (let k = 0; k < 3; k++) {
          q.moveTo(-0.4 + k * 0.4, 0.8);
          q.lineTo(-0.4 + k * 0.4, 1.1 + rnd(i, k) * 0.7);
        }
        q.lineWidth = 0.08;
        q.stroke();
        q.restore();
      }
      const v2 = q.createRadialGradient(size.w / 2, size.h / 2, Math.min(size.w, size.h) * 0.4, size.w / 2, size.h / 2, Math.max(size.w, size.h) * 0.75);
      v2.addColorStop(0, "rgba(20,10,40,0)");
      v2.addColorStop(1, "rgba(20,10,40,0.45)");
      q.fillStyle = v2;
      q.fillRect(0, 0, size.w, size.h);
      ground = g;
      key2 = id;
    }
    const back = () => {
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(ground, 0, 0);
      c.restore();
    };
    function fit(W2, boss) {
      const z = size, up = boss ? 1.05 : 0.1, low = 1.45;
      if (z.turned) {
        z.s = Math.min((z.h - 26) / W2.w, (z.w - Math.min(330, z.w * 0.36)) / (W2.h + up + low), 92) * v.zoom;
        const len = (W2.h + up + low) * z.s;
        z.cx = (z.w - len) / 2 + up * z.s;
        z.cy = z.h / 2 + W2.w / 2 * z.s;
      } else {
        const top = Math.min(118, z.h * 0.15), bot = Math.min(76, z.h * 0.08);
        z.s = Math.min((z.w - 26) / W2.w, (z.h - top - bot) / (W2.h + up + low), 88) * v.zoom;
        z.cx = z.w / 2 - W2.w / 2 * z.s;
        z.cy = top + (z.h - top - bot - (W2.h + up + low) * z.s) / 2 + up * z.s;
      }
      z.cx += (1 - slide) * (z.turned ? 0 : z.w);
      z.cy -= (1 - slide) * (z.turned ? z.h : 0);
    }
    const rect = (x, y, w, h) => {
      const a = toScreen(x, y), b = toScreen(x + w, y + h);
      return [
        Math.min(a.x, b.x),
        Math.min(a.y, b.y),
        Math.abs(a.x - b.x),
        Math.abs(a.y - b.y)
      ];
    };
    const box = (x, y, w, h, r) => {
      c.beginPath();
      c.roundRect(...rect(x, y, w, h), r * size.s);
    };
    const colAt = (i, run, cols) => cols[(run.colour + Math.floor(i / 3)) % cols.length];
    function neck(N2, W2, upto, look, t2, lift = 0) {
      const [a, b] = furOf(look), s2 = size.s, pts = N2.map((q) => toScreen(q[0] + 0.5, q[1] + 0.5)), n = Math.min(pts.length, Math.floor(upto)), k = upto - n;
      let P = pts.slice(0, n);
      const jump2 = (i) => i > 0 && i < N2.length && Math.abs(N2[i][0] - N2[i - 1][0]) + Math.abs(N2[i][1] - N2[i - 1][1]) !== 1;
      if (k > 0.01 && pts[n] && P.length) {
        const p = pts[n - 1], q = pts[n];
        if (!jump2(n)) P.push({
          x: p.x + (q.x - p.x) * k,
          y: p.y + (q.y - p.y) * k
        });
      }
      const base = toScreen(N2[0][0] + 0.5, W2.h + 0.62);
      base.y += lift;
      P = [
        base,
        ...P
      ];
      const runs = [
        [
          P[0]
        ]
      ];
      for (let i = 1; i < P.length; i++) {
        if (jump2(i - 1)) runs.push([]);
        runs[runs.length - 1].push(P[i]);
      }
      const line = (R2) => {
        c.beginPath();
        c.moveTo(R2[0].x, R2[0].y);
        if (R2.length === 1) c.lineTo(R2[0].x + 0.1, R2[0].y);
        for (let i = 1; i < R2.length - 1; i++) c.quadraticCurveTo(R2[i].x, R2[i].y, (R2[i].x + R2[i + 1].x) / 2, (R2[i].y + R2[i + 1].y) / 2);
        const e = R2[R2.length - 1];
        c.lineTo(e.x, e.y);
      };
      c.lineCap = c.lineJoin = "round";
      for (const R2 of runs) {
        line(R2);
        c.strokeStyle = "rgba(20,10,40,0.22)";
        c.lineWidth = s2 * 0.56;
        c.save();
        c.translate(s2 * 0.05, s2 * 0.08);
        c.stroke();
        c.restore();
        line(R2);
        c.strokeStyle = INK;
        c.lineWidth = s2 * 0.55;
        c.stroke();
        line(R2);
        c.strokeStyle = a;
        c.lineWidth = s2 * 0.43;
        c.stroke();
      }
      c.fillStyle = b;
      for (const R2 of runs) for (let i = 0; i < R2.length - 1; i++) for (const u of [
        0.25,
        0.75
      ]) {
        const p = R2[i], q = R2[i + 1], o = R2[i + (u < 0.5 ? -1 : 2)] || (u < 0.5 ? p : q), w = u < 0.5 ? [
          p,
          q,
          o
        ] : [
          q,
          p,
          o
        ], x = w[0].x * 0.72 + w[1].x * 0.22 + w[2].x * 0.06, y = w[0].y * 0.72 + w[1].y * 0.22 + w[2].y * 0.06, d = Math.atan2(q.y - p.y, q.x - p.x), z = ((i * 2 + (u > 0.5 ? 1 : 0)) % 2 ? 1 : -1) * s2 * 0.09;
        c.save();
        c.translate(x - Math.sin(d) * z, y + Math.cos(d) * z);
        c.rotate(d + 0.3);
        c.beginPath();
        c.roundRect(-s2 * 0.09, -s2 * 0.07, s2 * 0.18, s2 * 0.14, s2 * 0.05);
        c.fill();
        c.restore();
      }
      return P[P.length - 1];
    }
    function world(run, o) {
      const id = WORLDS[worldOf(run.level, WORLDS.length)], Q = WORLD[id], t2 = o.time, W2 = run.wall, N2 = run.neck, cols = TRAILS[v.look.paint] || TRAILS.mix, s0 = v.dt;
      if (!ground || key2 !== id) paintGround(id);
      if (W2 !== wall) {
        slide = wall ? 0 : 1;
        wall = W2;
        shown = 1;
        face = -Math.PI / 2;
        full = 0;
      }
      slide = Math.min(1, slide + s0 * 3.4);
      const boss = !!run.boss || run.walls === 1;
      fit(W2, boss);
      const s2 = size.s, done = N2.length === W2.total && shown > N2.length - 0.2;
      shown = Math.min(N2.length, shown + s0 * Math.max(16, (N2.length - shown) * 14));
      const moving = shown < N2.length - 0.05;
      wet = moving ? 1 : Math.max(0, wet - s0 * 5);
      full = done ? Math.min(1, full + s0 * 2.6) : 0;
      ouch = Math.max(0, ouch - s0 * 1.5);
      shake = Math.max(0, shake - s0 * 4);
      v.shake(o.shake);
      back();
      c.save();
      if (shake > 0) c.translate(Math.sin(t2 * 60) * shake * s2 * 0.05, 0);
      const low = run.time < 5 && run.phase === "fight" && run.pause <= 0;
      box(-0.2, -0.2, W2.w + 0.4, W2.h + 0.4, 0.24);
      c.fillStyle = "rgba(20,10,40,0.35)";
      c.save();
      c.translate(0, s2 * 0.14);
      c.fill();
      c.restore();
      box(-0.2, -0.2, W2.w + 0.4, W2.h + 0.4, 0.24);
      c.fillStyle = low && Math.sin(t2 * 14) > 0 ? "#ff4f5a" : Q.frame;
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = s2 * 0.07;
      c.stroke();
      box(-0.03, -0.03, W2.w + 0.06, W2.h + 0.06, 0.1);
      c.fillStyle = Q.plaster[1];
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = s2 * 0.05;
      c.stroke();
      for (let y = 0; y < W2.h; y++) for (let x = 0; x < W2.w; x++) {
        box(x + 0.045, y + 0.045, 0.91, 0.91, 0.1);
        c.fillStyle = Q.plaster[0];
        c.fill();
        if (W2.cells[y][x]) at(x + 0.5, y + 0.5, () => drawWindow(c, x * 3 + y * 5 + W2.n, t2));
      }
      N2.forEach((q, i2) => {
        if (i2 > shown - 0.45) return;
        const k2 = clamp((shown - i2) * 1.3, 0.35, 1), col = colAt(i2, run, cols), g = (1 - k2) / 2;
        box(q[0] + g, q[1] + g, k2, k2, 0.12 + g);
        c.fillStyle = col;
        c.fill();
        const [x, y, w] = rect(q[0], q[1], 1, 1);
        c.fillStyle = "rgba(255,255,255,0.2)";
        c.beginPath();
        c.roundRect(x + w * 0.12, y + w * 0.1, w * 0.5, w * 0.1, w * 0.05);
        c.fill();
        if (rnd(q[0] * 7 + q[1], W2.n) < 0.4 && !full) {
          c.fillStyle = "rgba(0,0,0,0.1)";
          c.beginPath();
          c.arc(x + w * 0.76, y + w * 0.74, w * 0.09, 0, T);
          c.fill();
        }
      });
      const has = (p) => N2.some((q) => same(q, p)), nx = W2.numbers.findIndex((p) => !has(p)), h = N2[N2.length - 1];
      W2.arrows.forEach((p) => at(p.x + 0.5, p.y + 0.5, () => drawArrow(c, v.ang(Math.atan2(DIRS[p.d][1], DIRS[p.d][0])), t2)));
      W2.vents.forEach((p) => at(p[0] + 0.5, p[1] + 0.5, () => drawVent(c, t2, same(p, h))));
      if (W2.key) at(W2.key[0] + 0.5, W2.key[1] + 0.5, () => {
        if (!has(W2.key)) drawKey(c, t2);
      });
      if (W2.lock) at(W2.lock[0] + 0.5, W2.lock[1] + 0.5, () => drawLock(c, has(W2.key)));
      W2.numbers.forEach((p, i2) => at(p[0] + 0.5, p[1] + 0.5, () => drawNumber(c, i2 + 1, has(p) ? 2 : i2 === nx ? 1 : 0, t2, !v.noText)));
      if (run.hint) {
        let last = toScreen(h[0] + 0.5, h[1] + 0.5);
        run.hint.forEach((q, i2) => {
          const p = toScreen(q[0] + 0.5, q[1] + 0.5), a = 0.55 + 0.45 * Math.sin(t2 * 8 - i2);
          c.globalAlpha = a;
          c.strokeStyle = "#2ec4b6";
          c.lineWidth = s2 * 0.13;
          c.setLineDash([
            s2 * 0.02,
            s2 * 0.24
          ]);
          c.beginPath();
          c.moveTo(last.x, last.y);
          c.lineTo(p.x, p.y);
          c.stroke();
          c.setLineDash([]);
          c.fillStyle = "#2ec4b6";
          c.beginPath();
          c.arc(p.x, p.y, s2 * 0.16, 0, T);
          c.fill();
          c.globalAlpha = 1;
          last = p;
        });
      }
      const N0 = N2[0], foot = toScreen(N0[0] + 0.5, W2.h + 0.4), lift = Math.min(0, size.h - 8 - foot.y - 1.18 * s2), up = lift / s2;
      at(N0[0] + 0.5, W2.h + 0.4, () => {
        c.translate(0, up);
        rr(c, -0.85, 1, 1.75, 0.16, 0.06);
        paint(c, "#a8764a");
        drawBody(c, {
          look: v.look,
          t: t2,
          mood: done ? "happy" : ""
        });
      });
      if (full < 0.5) neck(N2, W2, shown, v.look, t2, lift);
      else neck([
        N0
      ], W2, 1, v.look, t2, lift);
      if (full > 0.2) {
        const u = clamp((full - 0.2) * 1.6, 0, 1), e = u < 1 ? 1 - (1 - u) ** 3 * Math.cos(u * 9) : 1, m = Math.min(W2.w, W2.h) * 0.31;
        at(W2.w / 2, W2.h / 2, () => {
          c.scale(m * e, m * e);
          c.rotate(Math.sin(t2 * 3) * 0.05);
          const f = MOTIFS[(W2.n + run.wallNo + run.colour) % 6];
          f(c);
          paint(c, null, INK, 0.42);
          f(c);
          paint(c, "#fff", "#fff", 0.24);
          f(c);
          c.fillStyle = cols[(run.colour + 2) % cols.length];
          c.fill();
          c.save();
          f(c);
          c.clip();
          c.fillStyle = "rgba(255,255,255,0.35)";
          c.beginPath();
          c.ellipse(-0.35, -0.5, 0.9, 0.4, -0.5, 0, T);
          c.fill();
          c.restore();
        });
      }
      const L = run.lamp;
      if (L) {
        box(-0.03, -0.03, W2.w + 0.06, W2.h + 0.06, 0.1);
        c.fillStyle = "rgba(24,14,60,0.34)";
        c.fill();
        const wx = clamp(L.x, 0.5, W2.w - 0.5), a = toScreen(wx, -0.35), b = toScreen(L.x, L.y), r = L.r * s2, d = Math.atan2(b.y - a.y, b.x - a.x), hot = L.hot && run.safe <= 0;
        c.fillStyle = hot ? "rgba(255,90,90,0.28)" : "rgba(255,236,140,0.26)";
        c.beginPath();
        c.moveTo(a.x, a.y);
        c.lineTo(b.x - Math.sin(d) * r, b.y + Math.cos(d) * r);
        c.lineTo(b.x + Math.sin(d) * r, b.y - Math.cos(d) * r);
        c.closePath();
        c.fill();
        c.beginPath();
        c.arc(b.x, b.y, r, 0, T);
        c.fillStyle = hot ? "rgba(255,80,80,0.42)" : "rgba(255,240,150,0.5)";
        c.fill();
        c.strokeStyle = hot ? "#ff4f5a" : "#fff6c0";
        c.lineWidth = s2 * 0.07;
        c.stroke();
        if (hot) {
          c.strokeStyle = "#fff";
          c.lineWidth = s2 * 0.12;
          c.beginPath();
          c.arc(b.x, b.y, r, -Math.PI / 2, -Math.PI / 2 + T * clamp((L.seen || 0) / 0.55, 0, 1));
          c.stroke();
        }
        at(wx, -0.45, () => drawWatchman(c, {
          t: t2,
          a: d,
          mood: hot ? "angry" : ""
        }), 0.95);
        if (L.move) {
          const p = toScreen(L.tx, L.ty);
          c.setLineDash([
            s2 * 0.14,
            s2 * 0.12
          ]);
          c.strokeStyle = "rgba(255,240,150,0.85)";
          c.lineWidth = s2 * 0.05;
          c.beginPath();
          c.arc(p.x, p.y, r, 0, T);
          c.stroke();
          c.setLineDash([]);
        }
      }
      at(N0[0] + 0.5, W2.h + 0.42, () => {
        c.translate(0, up);
        drawScarf(c, v.look);
      });
      const i = Math.min(N2.length - 1, Math.floor(shown)), p0 = N2[Math.max(0, Math.floor(shown) - 1)], p1 = N2[i], k = shown - Math.floor(shown), leap = Math.abs(p1[0] - p0[0]) + Math.abs(p1[1] - p0[1]) > 1;
      let hx = p0[0] + (p1[0] - p0[0]) * (leap ? Math.round(k) : k), hy = p0[1] + (p1[1] - p0[1]) * (leap ? Math.round(k) : k);
      if (full >= 0.5) {
        hx = N0[0];
        hy = W2.h - 1;
      }
      if (N2.length > 1) {
        const a = N2[N2.length - 2], q = N2[N2.length - 1];
        if (Math.abs(a[0] - q[0]) + Math.abs(a[1] - q[1]) === 1) face = v.ang(Math.atan2(q[1] - a[1], q[0] - a[0]));
      } else face = v.ang(-Math.PI / 2);
      at(hx + 0.5, hy + 0.5, () => {
        if (run.phase === "over") c.translate(0, 0.05);
        drawHead(c, {
          look: v.look,
          f: face,
          t: t2,
          mood: run.phase === "over" || ouch > 0 ? "dizzy" : done ? "happy" : L && L.hot ? "scared" : low ? "scared" : "",
          col: colAt(N2.length, run, cols),
          spray: wet
        });
      }, 0.98);
      c.restore();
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
      if (!ground || key2 !== "yard") paintGround("yard");
      back();
      wall = null;
      const wide = size.w > size.h, u = Math.min(size.w / (wide ? 11 : 5.3), size.h / (wide ? 6 : 10.2)), x = size.w * (wide ? 0.27 : 0.5), y = size.h * (wide ? 0.735 : 0.665), cols = TRAILS[v.look.paint] || TRAILS.mix, [a, b] = furOf(v.look);
      const P = [], n = 60, at2 = (k) => {
        const q = k / n;
        return {
          x: x + Math.sin(q * Math.PI * 2.4 + Math.sin(time * 0.8) * 0.25) * u * 1.75 * Math.sin(q * Math.PI * 0.62 + 0.05),
          y: y - q * u * (wide ? 3.1 : 3.4) - Math.sin(q * 9 + time * 1.4) * u * 0.05
        };
      };
      for (let k = 0; k <= n; k++) P.push(at2(k));
      const line = (w) => {
        c.beginPath();
        P.forEach((p, k) => c[k ? "lineTo" : "moveTo"](p.x, p.y));
        c.lineWidth = w;
      };
      c.lineCap = c.lineJoin = "round";
      for (let i = 5; i >= 0; i--) {
        c.save();
        c.translate((i - 2.5) * u * 0.3, (i - 2.5) * u * 0.05);
        line(u * 0.36);
        c.strokeStyle = cols[i % cols.length];
        c.stroke();
        c.restore();
      }
      c.save();
      c.translate(x, y);
      c.scale(u * 1.5, u * 1.5);
      rr(c, -0.85, 1, 1.75, 0.16, 0.06);
      paint(c, "#a8764a");
      drawBody(c, {
        look: v.look,
        t: time,
        mood: "happy"
      });
      c.restore();
      line(u * 0.86);
      c.strokeStyle = INK;
      c.stroke();
      line(u * 0.7);
      c.strokeStyle = a;
      c.stroke();
      c.fillStyle = b;
      for (let k = 2; k < n - 3; k += 3) {
        const p = P[k], q = P[k + 1], d = Math.atan2(q.y - p.y, q.x - p.x), z = (k % 2 ? 1 : -1) * u * 0.15;
        c.save();
        c.translate(p.x - Math.sin(d) * z, p.y + Math.cos(d) * z);
        c.rotate(d + 0.3);
        c.beginPath();
        c.roundRect(-u * 0.13, -u * 0.1, u * 0.26, u * 0.2, u * 0.07);
        c.fill();
        c.restore();
      }
      c.save();
      c.translate(P[4].x, P[4].y);
      c.scale(u * 1.5, u * 1.5);
      drawScarf(c, v.look);
      c.restore();
      const e = P[n];
      c.save();
      c.translate(e.x, e.y);
      c.scale(u * 1.75, u * 1.75);
      drawHead(c, {
        look: v.look,
        f: e.x > x ? -0.3 : Math.PI + 0.3,
        t: time,
        mood: "happy",
        col: cols[Math.floor(time) % cols.length],
        spray: Math.sin(time * 1.3) > 0 ? 1 : 0
      });
      c.restore();
      v.end(0);
    }
    return v.api({
      render,
      title,
      bump() {
        ouch = 1;
      },
      nudge() {
        shake = 1;
      },
      clear() {
        wall = null;
        shown = 1;
        slide = 1;
        full = 0;
      },
      busy: () => slide < 1,
      icon: (kind) => v.icon((g) => DRAW[kind](g, {
        t: 0.4
      }), kind === "watchman" ? 1.55 : 1.05, 0.5),
      portrait(cv, look, time = 0, mood = "") {
        const big = cv.classList.contains("mirror"), cols = TRAILS[look.paint] || TRAILS.mix, [a, b] = furOf(look);
        v.onCanvas(cv, (g) => {
          if (!big) {
            g.save();
            g.translate(0, 0.1);
            tube(g, [
              0,
              0.9,
              0,
              0.5,
              0,
              0.1
            ], 0.36, a);
            g.save();
            g.translate(-0.03, 0.44);
            g.scale(0.85, 0.85);
            drawScarf(g, look);
            g.restore();
            g.translate(0, -0.08);
            drawHead(g, {
              look,
              f: 0.3,
              t: time,
              mood: mood === "sad" ? "dizzy" : mood || "happy",
              col: cols[0]
            });
            g.restore();
            return;
          }
          for (let i = 0; i < 6; i++) {
            tube(g, [
              -1.3,
              -0.62 + i * 0.12,
              -0.4,
              -0.9 + i * 0.12,
              0.34,
              -0.62 + i * 0.1
            ], 0.1, cols[i], cols[i]);
          }
          g.save();
          g.translate(-0.12, 0.42);
          g.scale(0.95, 0.95);
          drawBody(g, {
            look,
            t: time
          });
          g.restore();
          const w = Math.sin(time * 2) * 0.04, d = [
            -0.12,
            0.5,
            -0.2,
            0.05,
            0.08 + w,
            -0.18
          ];
          tube(g, d, 0.36, a);
          g.fillStyle = b;
          for (const [x, y] of [
            [
              -0.2,
              0.32
            ],
            [
              -0.08,
              0.2
            ],
            [
              -0.1,
              0.04
            ],
            [
              0.02,
              -0.02
            ]
          ]) {
            rr(g, x - 0.06, y - 0.05, 0.12, 0.1, 0.04);
            g.fill();
          }
          g.save();
          g.translate(-0.13, 0.42);
          g.scale(0.85, 0.85);
          drawScarf(g, look);
          g.restore();
          g.save();
          g.translate(0.14 + w, -0.38);
          drawHead(g, {
            look,
            f: 0.1,
            t: time,
            mood: "happy",
            col: cols[Math.floor(time) % cols.length],
            spray: 1
          });
          g.restore();
        }, big ? 2.5 : 1.35, big ? 0.46 : 0.52);
      },
      albumIcon: (cv, id, known) => v.album(cv, (g) => drawFind(g, id), known)
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/render/particles.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/audio/band.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/audio/music.js
  var TUNES = [
    [
      [
        0,
        79,
        3
      ],
      [
        4,
        76,
        2
      ],
      [
        7,
        74,
        1
      ],
      [
        8,
        72,
        4
      ],
      [
        18,
        74,
        2
      ],
      [
        20,
        76,
        2
      ],
      [
        23,
        79,
        1
      ],
      [
        24,
        81,
        5
      ],
      [
        32,
        79,
        3
      ],
      [
        36,
        84,
        2
      ],
      [
        39,
        83,
        1
      ],
      [
        40,
        79,
        4
      ],
      [
        50,
        76,
        2
      ],
      [
        52,
        77,
        2
      ],
      [
        55,
        76,
        1
      ],
      [
        56,
        74,
        6
      ]
    ],
    [
      [
        2,
        72,
        1
      ],
      [
        3,
        74,
        1
      ],
      [
        4,
        76,
        3
      ],
      [
        8,
        81,
        2
      ],
      [
        11,
        79,
        3
      ],
      [
        18,
        76,
        1
      ],
      [
        19,
        77,
        1
      ],
      [
        20,
        79,
        3
      ],
      [
        24,
        76,
        2
      ],
      [
        27,
        74,
        3
      ],
      [
        34,
        72,
        1
      ],
      [
        35,
        74,
        1
      ],
      [
        36,
        76,
        2
      ],
      [
        39,
        79,
        1
      ],
      [
        40,
        83,
        4
      ],
      [
        50,
        81,
        2
      ],
      [
        52,
        79,
        2
      ],
      [
        54,
        76,
        1
      ],
      [
        56,
        77,
        5
      ]
    ]
  ].map(byStep);
  var ROOT = [
    36,
    33,
    38,
    43
  ];
  var CH = [
    [
      60,
      64,
      67,
      71
    ],
    [
      57,
      60,
      64,
      67
    ],
    [
      62,
      65,
      69,
      72
    ],
    [
      59,
      62,
      65,
      69
    ]
  ];
  var WORLDS2 = [
    {
      key: 0,
      tune: 0,
      bpm: 88
    },
    {
      key: 3,
      tune: 1,
      bpm: 92
    },
    {
      key: -2,
      tune: 0,
      bpm: 86
    },
    {
      key: 5,
      tune: 1,
      bpm: 94
    },
    {
      key: -4,
      tune: 0,
      bpm: 90
    }
  ];
  function createMusic(a) {
    return createBand(a, {
      bpm: (s2) => s2.scene === "play" ? WORLDS2[s2.world % 5].bpm + (s2.boss ? 14 : 0) : 82,
      filter: (s2) => s2.scene === "play" ? 5200 : s2.scene === "over" ? 800 : 2800,
      play(st, t0, len, s2) {
        const o = a.nodes.musicFilter, bar2 = st >> 4, i = st & 15, w = WORLDS2[s2.world % 5], play2 = s2.scene === "play", k = play2 ? w.key : 0, ch = CH[bar2].map((m) => m + k), n = TUNES[play2 ? w.tune : 0].get(st), t2 = t0 + (i % 2 ? len * 0.28 : 0);
        if (s2.scene === "over") {
          if (i === 0 && bar2 % 2 === 0) pad2(a, o, t2, ch.map((m) => m - 12), len * 30, 0.9);
          return;
        }
        if (i === 0 || i === 6 || i === 10) ch.forEach((m, j) => pluck(a, o, t2 + j * 0.012, m, i ? 0.3 : 0.45, "sine", i ? 0.4 : 0.9));
        if (i === 0 || i === 7 || i === 10 || i === 14 && bar2 % 2) bass(a, o, t2, ROOT[bar2] + k + (i === 14 ? 12 : i === 7 ? 7 : 0), len * (i ? 2 : 5), play2 ? 1 : 0.6, 0.12);
        if (n) {
          if (play2) lead(a, o, a.nodes.delaySend, t2, n[0] + k, len * n[1] * 0.9, 0.6, "sine");
          else pluck(a, o, t2, n[0], 0.6, "triangle", 0.4);
        }
        if (!play2) {
          if (i % 4 === 2) hat2(a, o, t2, 0.08, false);
          return;
        }
        if (i === 0 || i === 7 || i === 10) kick(a, o, t2, i ? 0.6 : 0.8);
        if (i === 4 || i === 12) snare(a, o, t2, 0.36);
        hat2(a, o, t2, i % 4 === 2 ? 0.17 : i % 2 ? 0.06 : 0.1, i === 14);
        if (s2.boss) {
          if (i % 4 === 0) tone(a, o, t2, {
            type: "triangle",
            from: i % 8 ? 1320 : 1760,
            dur: 0.05,
            vol: 0.08
          });
          if (i === 0) tone(a, o, t2, {
            type: "sawtooth",
            from: 65.4 * 2 ** (k / 12),
            to: 61.7 * 2 ** (k / 12),
            dur: len * 14,
            vol: 0.06
          });
        }
      }
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/audio/sfx-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/audio/sfx-action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/audio/sfx.js
  function createSfx(a) {
    const { go, T: T2, N: N2, arp, base } = actionKit(a), SC = [
      0,
      2,
      4,
      7,
      9,
      12,
      14,
      16,
      19,
      21
    ];
    return {
      ...base,
      spray: (n, total) => go("spray", 0.028, (o, t2) => {
        const m = SC[Math.min(9, Math.floor(n / total * 10))];
        N2(o, t2, {
          type: "bandpass",
          from: 3400 + m * 90,
          to: 2300,
          dur: 0.1,
          vol: 0.2,
          q: 0.8
        });
        T2(o, t2, {
          type: "triangle",
          from: 392 * 2 ** (m / 12),
          dur: 0.08,
          vol: 0.13
        });
      }),
      warp: () => go("warp", 0.1, (o, t2) => {
        T2(o, t2, {
          type: "sine",
          from: 300,
          to: 1200,
          dur: 0.16,
          vol: 0.2
        });
        T2(o, t2 + 0.1, {
          type: "sine",
          from: 1200,
          to: 500,
          dur: 0.16,
          vol: 0.14
        });
      }),
      number: (k) => go("number", 0.05, (o, t2) => arp(o, t2, [
        72 + k * 2,
        76 + k * 2,
        79 + k * 2
      ], 0.05, "triangle", 0.2, 0.2)),
      key: () => go("key", 0.05, (o, t2) => arp(o, t2, [
        88,
        91,
        95,
        100
      ], 0.04, "square", 0.07, 0.08)),
      unlock: () => go("unlock", 0.05, (o, t2) => {
        N2(o, t2, {
          type: "highpass",
          from: 2600,
          dur: 0.04,
          vol: 0.3
        });
        T2(o, t2 + 0.05, {
          type: "square",
          from: 220,
          to: 440,
          dur: 0.08,
          vol: 0.14
        });
        arp(o, t2 + 0.1, [
          79,
          86
        ], 0.06, "triangle", 0.18, 0.18);
      }),
      pull: (n) => go("pull", 0.05, (o, t2) => {
        T2(o, t2, {
          type: "sine",
          from: 620,
          to: 260 - Math.min(120, n * 8),
          dur: 0.12,
          vol: 0.18
        });
        N2(o, t2, {
          type: "lowpass",
          from: 1300,
          to: 400,
          dur: 0.1,
          vol: 0.12
        });
      }),
      bump: () => go("bump", 0.12, (o, t2) => {
        T2(o, t2, {
          type: "square",
          from: 150,
          to: 95,
          dur: 0.09,
          vol: 0.14
        });
      }),
      done: (n) => go("done", 0.1, (o, t2) => {
        kick(a, o, t2, 0.6);
        arp(o, t2, [
          72,
          76,
          79,
          84,
          88
        ].map((m) => m + Math.min(4, n)), 0.05, "triangle", 0.22, 0.3);
        N2(o, t2, {
          type: "bandpass",
          from: 1200,
          to: 5e3,
          dur: 0.35,
          vol: 0.16,
          q: 0.6
        });
      }),
      tick: (n) => go("tick", 0.2, (o, t2) => T2(o, t2, {
        type: "square",
        from: n < 3 ? 1320 : 990,
        dur: 0.05,
        vol: 0.1
      })),
      hint: () => go("hint", 0.1, (o, t2) => arp(o, t2, [
        76,
        83,
        88
      ], 0.07, "sine", 0.2, 0.3)),
      spare: () => go("spare", 0.1, (o, t2) => {
        N2(o, t2, {
          type: "lowpass",
          from: 900,
          to: 300,
          dur: 0.3,
          vol: 0.3
        });
        arp(o, t2, [
          67,
          72,
          76,
          79
        ], 0.05, "triangle", 0.2, 0.2);
      }),
      rattle: () => go("rattle", 0.2, (o, t2) => {
        for (let i = 0; i < 4; i++) N2(o, t2 + i * 0.055, {
          type: "highpass",
          from: 4200,
          dur: 0.02,
          vol: 0.22
        });
      })
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/input/input.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/ui/icons-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/ui/icons.js
  var K = "#1f1a2e";
  var s = `stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  var HEART = svg(`<path fill="#ff4f6a" ${s} d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/><path fill="#ffc0cc" d="M5 8a2.500 2.500 0 0 1 3-2.500c-1.500.6-1.800 1.600-1.600 3z"/>`);
  var can = (x, f) => `<path fill="${f}" ${s} d="M${x} 9h8v12.500h-8z"/><path fill="#e8ecf4" ${s} d="M${x + 1} 6h6v3h-6zM${x + 2.5} 3h3v3h-3z"/>`;
  var ICONS = {
    ...kitIcons(K),
    heart: HEART,
    rival: svg(`<path fill="#ffb92e" ${s} d="M15 11l8 2.500-8 2.500z"/><circle cx="10.500" cy="12" r="8.500" fill="#3a3450" ${s}/><circle cx="12" cy="10.500" r="3" fill="#fff"/><circle cx="12.800" cy="10.500" r="1.400" fill="${K}"/><path fill="#ff4f79" ${s} d="M2.500 8C3 2 17 2 18 7z"/>`),
    wave: svg('<path fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" d="M3 5h18v14H3zM3 12h18M9 5v7M15 12v7"/>'),
    time: svg(`<path fill="#4aa8ff" ${s} d="M12 2c5 6 7.500 9.500 7.500 13a7.500 7.500 0 0 1-15 0C4.500 11.500 7 8 12 2z"/><path fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" d="M12 11v4.500l3 1.500"/>`),
    start: svg(`${can(4, "#ff4f79")}<path fill="none" stroke="#2ec4b6" stroke-width="2.600" stroke-linecap="round" d="M18.500 9v9M14 13.500h9"/>`),
    hint: svg(`<path fill="#ffe14a" ${s} d="M8.500 17c0-2-4-3.500-4-8.500a7.500 7.500 0 0 1 15 0c0 5-4 6.500-4 8.500z"/><path fill="#c0c8d8" ${s} d="M9 17h6v3l-1.500 2h-3L9 20z"/><path fill="none" ${s} d="M10 9l2 2.500L14 9"/>`),
    spray: svg(`${can(3, "#a05cff")}<g fill="#a05cff"><circle cx="14" cy="4.500" r="1.200"/><circle cx="17.500" cy="3" r="1.500"/><circle cx="17.500" cy="7" r="1.500"/><circle cx="21" cy="5" r="1.800"/><circle cx="21" cy="9.500" r="1.500"/></g><path fill="#a05cff" ${s} d="M13.500 13h8v8h-8z"/>`),
    bonus: svg(`<path fill="#ff8a2e" ${s} d="M13.500 1.500L4 13.500h6.500L9 22.500l10.500-13H13z"/><circle cx="19" cy="19" r="4" fill="#ffd23f" ${s}/>`),
    dark: svg(`<path fill="#3a3a7c" ${s} d="M2 12c4-7 16-7 20 0-4 7-16 7-20 0z"/><circle cx="12" cy="12" r="3.500" fill="#ffe14a" ${s}/><path fill="none" stroke="#ff4f5a" stroke-width="2.600" stroke-linecap="round" d="M4 21L20 3"/>`),
    spare: svg(`<path fill="#c0c8d8" ${s} d="M3 8h18l-2 14H5z"/><ellipse cx="12" cy="8" rx="9" ry="3" fill="#2ec4b6" ${s}/><path fill="none" ${s} d="M3 8C4 0 20 0 21 8"/>`),
    fresh: svg(`<path fill="#ffa4c8" ${s} d="M3 15L13.500 4.500l7 7L12 20H8z"/><path fill="#fff" ${s} d="M3 15l4.500-4.500 7 7L12 20H8z"/><path fill="none" ${s} d="M12 21.500h9"/>`)
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/ui/meta-screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/ui/screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/ui/notices.js
  var GAP = 0.2;
  function createNotices({ show, hide }) {
    let now = null, left = 0, gap = 0, queue = [];
    const same2 = (a, b) => a.id !== void 0 && a.id === b.id;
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
        if (now && same2(now, item) || queue.some((q) => same2(q, item))) return;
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/ui/hud-base.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/ui/gauge.js
  var gauge = {
    html: '<div class="wet"><i></i></div><div class="walls"></div><div class="tool redo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12a7 7 0 1 0 2.300-5.200M4.500 3.500v4.300h4.300"/></svg></div><div class="tool help" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path fill="#ffe14a" d="M8.500 17c0-2-3.500-3.500-3.500-8a7 7 0 0 1 14 0c0 4.500-3.500 6-3.500 8z"/><path d="M9.500 21h5"/></svg><b></b></div>',
    frame(b, run) {
      const p = Math.max(0, Math.round(run.time / run.max * 100));
      b.set("wet", p, () => {
        const e = b.$(".wet");
        e.firstChild.style.width = p + "%";
        e.classList.toggle("low", run.time < 6);
      });
      b.set("walls", `${run.wallNo}/${run.walls}`, () => {
        b.$(".walls").innerHTML = run.walls > 1 ? Array.from({
          length: run.walls
        }, (_, i) => `<i class="${i < run.wallNo ? "done" : i === run.wallNo ? "now" : ""}"></i>`).join("") : "";
      });
      b.set("help", run.cards.hint ? run.hints : -1, (n) => {
        const e = b.$(".help");
        e.hidden = n < 0;
        e.classList.toggle("empty", n < 1);
        e.lastChild.textContent = n;
      });
    }
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/ui/hud.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/core/run-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/core/sim.js
  function createRun(opts = {}) {
    const kit = createBase(opts, RUN, {
      start,
      tick,
      revive
    }), { run, rng, extra, emit, lv, add } = kit;
    Object.assign(run, {
      wall: null,
      neck: [],
      want: [],
      time: 0,
      max: 1,
      wallNo: 0,
      walls: 1,
      back: 0,
      hints: 0,
      hint: null,
      lamp: null,
      boss: null,
      pause: 0,
      moveT: 0,
      painted: 0,
      colour: 0
    });
    function start(n) {
      const isBoss = n % BOARD.boss === 0;
      run.wallNo = 0;
      run.walls = isBoss ? 1 : BOARD.walls;
      run.boss = null;
      run.lamp = null;
      run.hints = lv("hint");
      build();
      emit("wave", {
        n,
        boss: isBoss
      });
      if (isBoss) {
        run.boss = {
          kind: "watchman",
          hp: run.wall.total,
          max: run.wall.total,
          x: 0,
          y: 0
        };
        run.lamp = {
          x: run.wall.w / 2,
          y: -1,
          tx: 0,
          ty: 0,
          t: 0,
          wait: 2.2,
          r: CAMERA.r * (1 - 0.18 * lv("dark"))
        };
        emit("bossin", {
          kind: "watchman"
        });
      }
    }
    function build() {
      const n = run.level, i = run.wallNo, big = run.walls === 1;
      let w = BOARD.w(n, i), h = BOARD.h(n, i);
      if (big) {
        w = Math.min(7, w + 1);
        h = Math.min(9, h + 1);
      }
      if (run.tutorial && n === 1) {
        w = 3 + Math.min(1, i);
        h = 3 + i;
      }
      run.wall = makeWall(n, w, h, rng, {
        holes: Math.max(0, Math.round(BOARD.holes(n) * (big ? 1.2 : 0.7 + 0.3 * i))),
        boss: big
      });
      run.neck = run.wall.path.slice(0, 1 + 2 * lv("spray")).map((c) => [
        ...c
      ]);
      run.want = [];
      run.back = 0;
      run.hint = null;
      run.painted = run.neck.length;
      run.colour = (run.colour + 1) % 6;
      run.moveT = 0;
      run.dash = 0;
      run.max = run.time = BOARD.time(n, run.wall.total) * (1 + 0.1 * lv("time")) * (big ? 1.35 : 1) + lv("start") * 2.5 * (i === 0 ? 1 : 0.4) + (run.tutorial && n === 1 ? 30 : 0);
      emit("wall", {
        i,
        big
      });
    }
    const last = () => run.neck[run.neck.length - 1], live = () => run.phase === "fight" && run.pause <= 0;
    const head = () => run.want.length ? run.want[run.want.length - 1] : last();
    run.reach = (x, y) => {
      if (!live()) return false;
      const i = run.neck.findIndex((c) => c[0] === x && c[1] === y);
      if (i >= 0) {
        if (i === run.neck.length - 1) return false;
        retract(i + 1);
        return true;
      }
      if (canGo(run.wall, run.neck, x, y)) {
        put(x, y);
        return true;
      }
      return false;
    };
    run.drag = (x, y) => {
      if (!live()) return false;
      if (run.neck.some((c) => c[0] === x && c[1] === y)) return run.reach(x, y);
      let moved = false;
      for (let k = 0; k < 12 && live(); k++) {
        const [hx, hy] = last(), dx = x - hx, dy = y - hy;
        if (!dx && !dy) break;
        const tries = Math.abs(dx) >= Math.abs(dy) ? [
          [
            Math.sign(dx),
            0
          ],
          [
            0,
            Math.sign(dy)
          ]
        ] : [
          [
            0,
            Math.sign(dy)
          ],
          [
            Math.sign(dx),
            0
          ]
        ];
        let ok = false;
        if (inVent()) {
          const o = other();
          if (o && o[0] === x && o[1] === y) ok = run.reach(x, y);
        } else for (const [ax, ay] of tries) if ((ax || ay) && canGo(run.wall, run.neck, hx + ax, hy + ay)) {
          put(hx + ax, hy + ay);
          ok = true;
          break;
        }
        if (!ok) {
          if (!moved && Math.abs(dx) + Math.abs(dy) === 1) bump(x, y);
          break;
        }
        moved = true;
      }
      return moved;
    };
    const inVent = () => run.wall.vents.some((v) => v[0] === last()[0] && v[1] === last()[1]) && !viaVent(run.wall, run.neck);
    const other = () => run.wall.vents.find((v) => v[0] !== last()[0] || v[1] !== last()[1]);
    run.dir = (d) => {
      if (!live()) return false;
      const [x, y] = last();
      if (inVent()) {
        const o = other();
        return run.reach(o[0], o[1]);
      }
      const nx = x + DIRS[d][0], ny = y + DIRS[d][1], p = run.neck[run.neck.length - 2];
      if (p && p[0] === nx && p[1] === ny) return run.reach(nx, ny);
      if (canGo(run.wall, run.neck, nx, ny)) {
        put(nx, ny);
        return true;
      }
      bump(nx, ny);
      return false;
    };
    run.undo = (n = 1) => {
      if (live() && run.neck.length > 1) {
        let m = Math.max(1, run.neck.length - n);
        retract(m);
        return true;
      }
      return false;
    };
    run.clean = () => run.undo(99);
    let bumpAt = "", bumpT = -9;
    function bump(x, y) {
      const k = `${x},${y}`;
      if (k === bumpAt && run.t - bumpT < 0.6) return;
      bumpAt = k;
      bumpT = run.t;
      const W2 = run.wall, at = (p) => p && p[0] === x && p[1] === y;
      emit("bump", {
        x,
        y,
        why: W2.numbers.some(at) ? "number" : at(W2.lock) ? "lock" : "no"
      });
    }
    function put(x, y) {
      const from = last();
      run.neck.push([
        x,
        y
      ]);
      const W2 = run.wall, at = (p) => p && p[0] === x && p[1] === y, k = W2.numbers.findIndex(at), vent = Math.abs(from[0] - x) + Math.abs(from[1] - y) !== 1;
      run.hint = null;
      if (run.neck.length > run.painted) {
        run.painted = run.neck.length;
        run.stats.kos++;
        if (run.boss) run.boss.hp = W2.total - run.painted;
        add(PTS.cell * kit.times());
      }
      emit("paint", {
        x,
        y,
        n: run.neck.length,
        total: W2.total,
        vent
      });
      if (k >= 0) emit("number", {
        x,
        y,
        k: k + 1
      });
      if (at(W2.key)) emit("key", {
        x,
        y
      });
      if (at(W2.lock)) emit("unlock", {
        x,
        y
      });
      if (run.neck.length === W2.total) done();
    }
    function retract(to) {
      const cut = run.neck.length - to;
      run.neck.length = to;
      run.back++;
      run.hint = null;
      emit("back", {
        n: cut
      });
    }
    function done() {
      const left = Math.max(0, run.time / run.max), clean = run.back <= lv("fresh"), W2 = run.wall;
      run.stats.walls++;
      if (clean) {
        run.stats.clean++;
        kit.bump();
      } else {
        run.combo = 0;
      }
      const pts = add((PTS.wall + PTS.quick * left * (1 + 0.25 * lv("bonus"))) * kit.times() + (clean ? PTS.clean : 0));
      emit("walldone", {
        pts,
        clean,
        combo: run.combo,
        left,
        big: run.walls === 1
      });
      if (run.boss) {
        const b = run.boss;
        run.boss = null;
        run.lamp = null;
        run.stats.bosses++;
        emit("ko", {
          kind: b.kind,
          boss: true,
          x: W2.w / 2,
          y: W2.h / 2,
          combo: run.combo,
          pts: add(PTS.boss)
        });
        kit.find(W2.w / 2, W2.h / 2);
        if (kit.heal()) emit("heal", {
          x: W2.w / 2,
          y: W2.h / 2
        });
      } else {
        const q = extra.next();
        if (q < 0.17) kit.find(W2.w / 2, W2.h / 2);
        else if (q < 0.4) emit("star", {
          x: W2.w / 2,
          y: W2.h / 2,
          pts: add(PTS.item)
        });
      }
      if (++run.wallNo >= run.walls) kit.waveDone();
      else run.pause = 0.85;
    }
    run.askHint = () => {
      if (!live() || run.hints <= 0) return false;
      let n = run.neck.length, way = null;
      while (n > 0 && !way) {
        way = findWay(run.wall, run.neck.slice(0, n), 2500);
        if (!way) n = n > 6 ? n - 3 : n - 1;
      }
      way = way || run.wall.path;
      if (n < 1) n = 1;
      run.hints--;
      if (n < run.neck.length) {
        retract(n);
        run.back--;
      }
      run.hint = way.slice(n, n + 7).map((c) => [
        ...c
      ]);
      emit("hint", {
        n: run.hint.length
      });
      return true;
    };
    function tick(dt, phase) {
      if (phase !== "fight") return;
      if (run.pause > 0) {
        if ((run.pause -= dt) <= 0) build();
        return;
      }
      run.time -= dt * (run.tutorial && run.level === 1 ? 0.5 : 1);
      if (run.time < 5 && Math.ceil(run.time) !== Math.ceil(run.time + dt) && run.time > 0) emit("tick", {
        left: Math.ceil(run.time)
      });
      if (run.time <= 0) {
        run.combo = 0;
        run.safe = 0;
        const saved = run.waveSpare !== run.level && lv("spare") > 0 && extra.next() < 0.34 * lv("spare");
        run.waveSpare = run.level;
        run.time = run.max * 0.55;
        if (saved) emit("spare", {});
        else {
          const [x, y] = last();
          kit.hurt({
            x: x + 0.5,
            y: y + 0.5,
            kind: "dry"
          });
        }
        if (run.phase === "over") return;
      }
      if (run.lamp) light(dt);
    }
    function light(dt) {
      const L = run.lamp, W2 = run.wall, v = CAMERA.speed * (1 + 0.05 * run.level);
      L.t += dt;
      if (L.wait > 0) {
        L.wait -= dt;
        if (L.wait <= 0) {
          const [hx2, hy2] = last();
          L.tx = Math.max(0.5, Math.min(W2.w - 0.5, hx2 + 0.5 + rng.range(-2, 2)));
          L.ty = Math.max(0.5, Math.min(W2.h - 0.5, hy2 + 0.5 + rng.range(-2, 2)));
          L.move = true;
        }
      }
      if (L.move) {
        const dx = L.tx - L.x, dy = L.ty - L.y, d2 = Math.hypot(dx, dy);
        if (d2 < 0.05) {
          L.move = false;
          L.wait = Math.max(0.5, 1.5 - 0.03 * run.level);
        } else {
          const k = Math.min(1, v * dt / d2);
          L.x += dx * k;
          L.y += dy * k;
        }
      }
      const [hx, hy] = last(), d = Math.hypot(hx + 0.5 - L.x, hy + 0.5 - L.y);
      L.hot = d < L.r;
      if (L.hot && run.safe <= 0) {
        L.seen = (L.seen || 0) + dt;
        if (L.seen > CAMERA.linger) {
          L.seen = 0;
          run.safe = 0;
          if (kit.hurt({
            x: hx + 0.5,
            y: hy + 0.5,
            kind: "watchman"
          })) {
            run.safe = 2;
            L.wait = 1.6;
            L.move = false;
          }
        } else if (!L.warned) {
          L.warned = true;
          emit("tele", {
            x: hx,
            y: hy
          });
        }
      } else if (!L.hot) {
        L.seen = Math.max(0, (L.seen || 0) - dt * 2);
        if (!L.seen) L.warned = false;
      }
    }
    function revive() {
      run.time = run.max;
      if (run.lamp) {
        run.lamp.seen = 0;
        run.lamp.wait = 3;
        run.lamp.move = false;
        run.lamp.y = -1;
      }
    }
    run.at = () => {
      const [x, y] = last();
      return {
        x: x + 0.5,
        y: y + 0.5
      };
    };
    kit.begin();
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/core/bot.js
  var KIND = {
    good: {
      pace: 0.2,
      look: 0.07,
      err: 0.03,
      see: 3
    },
    casual: {
      pace: 0.29,
      look: 0.12,
      err: 0.06,
      see: 5
    },
    novice: {
      pace: 0.4,
      look: 0.17,
      err: 0.085,
      see: 7
    },
    wild: {
      pace: 0.3
    },
    idle: {
      pace: 9
    }
  };
  var BOTS = Object.keys(KIND);
  var WANT = [
    "heart",
    "time",
    "spare",
    "start",
    "hint",
    "dark",
    "fresh",
    "bonus"
  ];
  function createBot(kind = "good", seed = 1) {
    const K2 = KIND[kind] || KIND.good, rng = createRng(hashSeed(seed, kind));
    let wait = 0, wall = null, way = null, wrong = 0, lost = 0;
    return {
      kind,
      act(run, dt) {
        if (run.phase === "choose") {
          pickCard(run, WANT, kind === "good" || kind === "casual", rng);
          return;
        }
        if (kind === "idle" || run.phase !== "fight" || run.pause > 0) return;
        const W2 = run.wall;
        if (W2 !== wall) {
          wall = W2;
          way = W2.path;
          wrong = 0;
          lost = 0;
          wait = K2.look ? 0.5 + W2.total * K2.look * rng.range(0.7, 1.4) : 0.3;
          return;
        }
        if ((wait -= dt) > 0) return;
        wait = K2.pace * rng.range(0.6, 1.5);
        const N2 = run.neck, h = N2[N2.length - 1];
        const open = () => {
          const V2 = W2.vents.filter((v) => canGo(W2, N2, v[0], v[1]) && Math.abs(v[0] - h[0]) + Math.abs(v[1] - h[1]) > 1);
          return V2.length ? V2 : DIRS.map((d) => [
            h[0] + d[0],
            h[1] + d[1]
          ]).filter((p) => canGo(W2, N2, p[0], p[1]));
        };
        if (kind === "wild") {
          const l2 = open();
          if (!l2.length) run.undo(1 + Math.floor(rng.next() * 6));
          else {
            const p = l2[Math.floor(rng.next() * l2.length)];
            run.reach(p[0], p[1]);
          }
          return;
        }
        const L = run.lamp;
        if (L && L.hot && run.safe <= 0 && rng.chance(kind === "good" ? 0.8 : kind === "casual" ? 0.45 : 0.2)) {
          run.undo(2);
          lost = 0;
          wrong = 0;
          return;
        }
        if (L && L.hot === false && way && way[N2.length] && Math.hypot(way[N2.length][0] + 0.5 - L.x, way[N2.length][1] + 0.5 - L.y) < L.r && kind !== "novice" && rng.chance(0.7)) return;
        if (wrong > 0) {
          if (--wrong === 0 || !open().length) {
            run.undo(Math.max(1, N2.length - lost));
            wrong = 0;
            wait = 0.4 + K2.look * 12 * rng.next();
            return;
          }
          const l2 = open(), p = l2[Math.floor(rng.next() * l2.length)];
          run.reach(p[0], p[1]);
          return;
        }
        const next = way[N2.length];
        if (!next) return;
        const l = open();
        if (l.length > 1 && rng.chance(K2.err * (1 + run.level * 0.05) * 2)) {
          lost = N2.length;
          wrong = K2.see + Math.floor(rng.next() * K2.see);
          const p = l[Math.floor(rng.next() * l.length)];
          run.reach(p[0], p[1]);
          return;
        }
        if (!run.reach(next[0], next[1])) {
          way = findWay(W2, N2, 3e3) || W2.path;
          if (way === W2.path) run.clean();
        }
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/meta/rivals.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/meta/ads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/flow.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/game.js
  var STEP2 = 30;
  var ARROWS = {
    up: 0,
    right: 1,
    down: 2,
    left: 3
  };
  function createGame(env) {
    const { store, sfx, renderer, particles: P, hud } = env;
    return createFlow(env, (fx) => {
      let grab = null, told = {}, guide = null, guideAt = "", still = 0;
      const mode = () => store.data.settings.controls, cols = () => TRAILS[renderer.look.paint] || TRAILS.mix;
      const common = createCommon(env, fx, {
        first: "none",
        me: (run) => run.at(),
        colors: [
          "#ff4f79",
          "#ffb92e",
          "#2ec4b6",
          "#4d7cff",
          "#fff"
        ]
      });
      const dir = (run, d) => run.dir(renderer.size.turned ? (d + 1) % 4 : d);
      const cell = (p, run) => {
        const q = renderer.toWorld(p.x, p.y), W2 = run.wall;
        if (q.x < -0.7 || q.y < -0.7 || q.x > W2.w + 0.7 || q.y > W2.h + 0.7) return null;
        return [
          Math.max(0, Math.min(W2.w - 1, Math.floor(q.x))),
          Math.max(0, Math.min(W2.h - 1, Math.floor(q.y)))
        ];
      };
      const tool = (p) => {
        const z = renderer.size;
        if (p.y < z.h - 84) return "";
        return p.x < 92 ? "redo" : p.x > z.w - 92 ? "help" : "";
      };
      function handle(events, run) {
        for (const e of events) {
          const q = "x" in e ? {
            ...e,
            x: e.x + 0.5,
            y: e.y + 0.5
          } : e;
          if (common(e, run)) {
            if (e.type === "ko") sfx.done(4);
            continue;
          }
          switch (e.type) {
            case "wall":
              grab = null;
              guide = null;
              sfx.rattle();
              {
                const W2 = run.wall, k = W2.vents.length ? "vent" : "";
                for (const [on, id] of [
                  [
                    W2.numbers.length,
                    "number"
                  ],
                  [
                    k,
                    "vent"
                  ],
                  [
                    W2.arrows.length,
                    "arrow"
                  ],
                  [
                    W2.key,
                    "key"
                  ]
                ]) if (on && !store.data.intro[id]) {
                  common.introduce(id);
                  break;
                }
              }
              break;
            case "paint":
              if (e.vent) {
                sfx.warp();
                P.ring(q.x, q.y, "#8a5cff", 0.8, 0.35);
              }
              sfx.spray(e.n, e.total);
              P.spark(q.x, q.y, cols()[Math.floor(e.n / 3) % cols().length], 3, 2.6);
              break;
            case "number":
              sfx.number(e.k);
              P.ring(q.x, q.y, "#ffd23f", 0.8, 0.35);
              break;
            case "key":
              sfx.key();
              P.spark(q.x, q.y, "#ffd23f", 10, 4);
              break;
            case "unlock":
              sfx.unlock();
              P.ring(q.x, q.y, "#5ad06a", 0.9, 0.35);
              break;
            case "back":
              sfx.pull(e.n);
              break;
            case "bump":
              sfx.bump();
              renderer.nudge();
              if (e.why !== "no") hud.hint(t("hint." + e.why), 1.8);
              break;
            case "walldone":
              sfx.done(e.combo);
              fx.shake(0.2);
              fx.vibrate(20);
              {
                const W2 = run.wall, x = W2.w / 2, y = W2.h / 2;
                P.confetti(x, y, 34, cols());
                P.text(x, y - W2.h * 0.32, "+" + e.pts, "#fff", 0.8, 1.1);
                if (e.clean) P.text(x, y + W2.h * 0.34, t(e.combo > 1 ? "pop.streak" : "pop.clean", {
                  n: e.combo
                }), "#9bffd0", 0.55, 1.1);
              }
              break;
            case "hint":
              sfx.hint();
              break;
            case "tick":
              sfx.tick(e.left);
              break;
            case "spare":
              sfx.spare();
              {
                const m = run.at();
                P.text(m.x, m.y - 0.8, t("pop.spare"), "#7af0ff", 0.6, 1.2);
              }
              break;
            case "tele":
              sfx.warn();
              if (!told.light && store.data.best.level < 9) {
                told.light = 1;
                hud.hint(t("hint.light"), 3);
              }
              break;
            default:
          }
        }
      }
      return {
        start() {
          grab = null;
          told = {};
          guide = null;
          still = 0;
          renderer.clear();
          P.setTurned(renderer.size.turned);
        },
        handle,
        update(run, dt) {
          P.setTurned(renderer.size.turned);
          const first = run.tutorial && run.level === 1, W2 = run.wall, N2 = run.neck;
          still += dt;
          if (first && run.phase === "fight" && run.pause <= 0 && N2.length < W2.total && (run.wallNo === 0 || still > 5)) {
            const id = `${run.wallNo}:${N2.length}:${N2[N2.length - 1]}`;
            if (id !== guideAt) {
              guideAt = id;
              guide = findWay(W2, N2, 3e3) || (N2.length > 1 ? null : W2.path);
            }
            if (guide) {
              const L = Math.min(6, guide.length - N2.length), u = still * 3.2 % (L + 1.2), i = Math.min(L, Math.floor(u)), f = Math.min(1, u - i), a = guide[N2.length - 1 + i], b = guide[Math.min(guide.length - 1, N2.length + (i < L ? i : L - 1))], q = renderer.toScreen(a[0] + (b[0] - a[0]) * f + 0.5, a[1] + (b[1] - a[1]) * f + 0.5);
              hud.hand("point", q.x, q.y, t("tut." + mode()));
            } else {
              const z = renderer.size;
              hud.hand("tap", 46, z.h - 44, t("tut.redo"));
            }
          } else hud.hand(null);
          if (first && run.wallNo === 0 && !told.all) {
            told.all = 1;
            hud.hint(t("hint.all"), 5);
          }
          if (first && run.wallNo === 1 && !told.back) {
            told.back = 1;
            hud.hint(t("hint.back"), 4.5);
          }
          if (first && run.wallNo === 2 && !told.wet) {
            told.wet = 1;
            hud.hint(t("hint.wet"), 4);
          }
        },
        draw(run, o) {
          renderer.render(run, o);
        },
        pointer(type, p, run) {
          if (type === "hover") return;
          if (type === "cancel" || type === "up") {
            grab = null;
            return;
          }
          still = 0;
          if (type === "down") {
            const b = tool(p);
            if (b === "redo") {
              run.clean();
              return;
            }
            if (b === "help" && run.cards.hint) {
              run.askHint();
              return;
            }
            grab = {
              x: p.x,
              y: p.y
            };
            if (mode() !== "drag") return;
          }
          if (!grab) return;
          if (mode() === "drag") {
            const q = cell(p, run), k = q && q.join();
            if (q && k !== grab.k) {
              grab.k = k;
              run.drag(q[0], q[1]);
            }
            return;
          }
          for (let i = 0; i < 8; i++) {
            const dx = p.x - grab.x, dy = p.y - grab.y, h = Math.abs(dx) >= Math.abs(dy);
            if (Math.max(Math.abs(dx), Math.abs(dy)) < STEP2) break;
            if (h) {
              grab.x += Math.sign(dx) * STEP2;
              grab.y = p.y;
            } else {
              grab.y += Math.sign(dy) * STEP2;
              grab.x = p.x;
            }
            dir(run, h ? dx > 0 ? 1 : 3 : dy > 0 ? 2 : 0);
          }
        },
        key(name, down, run) {
          if (name === "fire") {
            if (down) run.undo(1);
            return true;
          }
          if (name === "h" && run.cards.hint) {
            if (down) run.askHint();
            return true;
          }
          if (name === "x") {
            if (down) run.clean();
            return true;
          }
          if (!(name in ARROWS)) return false;
          if (down) {
            still = 0;
            dir(run, ARROWS[name]);
          }
          return true;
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
          "tip.edge",
          "tip.look",
          "tip.clean"
        ][run.seed % 3]
      };
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GIRAFFITI/src/main.js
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
