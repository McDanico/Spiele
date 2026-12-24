// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/meta/content.js
  var GAME = {
    id: "floedown",
    name: "FLOEDOWN",
    logo: [
      "FLOE",
      "DOWN"
    ]
  };
  var CONTROL_MODES = [
    "pull",
    "point"
  ];
  var SETTINGS = {};
  var SETTING_TOGGLES = [];
  var WORLDS = [
    "pack",
    "aurora",
    "storm",
    "crystal",
    "fire"
  ];
  var LEVELS_PER_WORLD = 4;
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
  var list = (slot, o) => Object.entries(o).map(([key2, rarity]) => ({
    id: `${slot}_${key2}`,
    slot,
    key: key2,
    rarity
  }));
  var ITEMS = [
    ...list("coat", {
      navy: "common",
      slate: "common",
      cocoa: "common",
      mint: "rare",
      plum: "rare",
      coral: "rare",
      snow: "epic",
      aurora: "epic",
      gold: "legendary"
    }),
    ...list("hat", {
      none: "common",
      beanie: "common",
      ear: "common",
      party: "rare",
      cap: "rare",
      ushanka: "rare",
      viking: "epic",
      propeller: "epic",
      crown: "legendary"
    }),
    ...list("scarf", {
      red: "common",
      teal: "common",
      stripes: "rare",
      pink: "rare",
      star: "epic"
    }),
    ...Object.keys(NATIONS).map((key2) => ({
      id: "scarf_" + key2,
      slot: "scarf",
      key: key2,
      rarity: "rare",
      nation: true
    })),
    ...list("trail", {
      snow: "common",
      mint: "common",
      bubble: "rare",
      berry: "rare",
      star: "epic",
      rainbow: "legendary"
    })
  ];
  var DEFAULTS = {
    coat: "coat_navy",
    hat: "hat_none",
    scarf: "scarf_red",
    trail: "trail_snow"
  };
  var TRAILS = {
    snow: [
      "#ffffff",
      "#cfeeff"
    ],
    mint: [
      "#8affd0",
      "#d8fff0"
    ],
    bubble: [
      "#6ad4ff",
      "#ffffff"
    ],
    berry: [
      "#ff6aa8",
      "#ffd0e4"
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
  var SWATCH = (it) => it.slot === "trail" ? `linear-gradient(90deg,${TRAILS[it.key].join(",")})` : null;
  var PRICE = {
    common: 150,
    rare: 420,
    epic: 1100,
    legendary: 3200
  };
  var LEVEL_UNLOCKS = [
    "hat_beanie",
    "scarf_teal",
    "coat_slate",
    "trail_mint",
    "scarf_de",
    "hat_ear",
    "coat_cocoa",
    "hat_party",
    "trail_bubble",
    "scarf_at",
    "coat_mint",
    "hat_cap",
    "scarf_ch",
    "scarf_stripes",
    "coat_plum",
    "hat_ushanka",
    "trail_berry",
    "scarf_fr",
    "coat_coral",
    "scarf_pink",
    "hat_viking",
    "coat_snow",
    "scarf_star",
    "trail_star",
    "hat_propeller",
    "coat_aurora",
    "trail_rainbow",
    "coat_gold",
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
  var ALBUM = [
    {
      title: "world.0",
      items: [
        "herring",
        "krill",
        "squid",
        "boot"
      ]
    },
    {
      title: "world.1",
      items: [
        "lantern",
        "jelly",
        "starfish",
        "moonfish"
      ]
    },
    {
      title: "world.2",
      items: [
        "sardine",
        "eel",
        "bottle",
        "swordfish"
      ]
    },
    {
      title: "world.3",
      items: [
        "shrimp",
        "seahorse",
        "pearl",
        "crystalfish"
      ]
    },
    {
      title: "world.4",
      items: [
        "puffer",
        "crab",
        "coralfish",
        "goldfish"
      ]
    }
  ];
  var TASKS = [
    {
      id: "kos",
      base: 14,
      per: 1.6,
      coins: 90,
      xp: 80
    },
    {
      id: "level",
      base: 3,
      per: 0.55,
      coins: 100,
      xp: 90,
      max: true
    },
    {
      id: "combos",
      base: 2,
      per: 0.3,
      coins: 90,
      xp: 80
    },
    {
      id: "self",
      base: 3,
      per: 0.35,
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
      id: "fish",
      base: 4,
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
      from: 5
    },
    {
      id: "kegs",
      base: 2,
      per: 0.15,
      coins: 90,
      xp: 80,
      from: 6
    }
  ];
  var S = (s2, k) => s2.stats[k] || 0;
  var golds = (s2) => Object.values(s2.medals).filter((m) => m === 3).length;
  var album = (s2) => Object.keys(s2.album).length;
  var ACHIEVEMENTS = [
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
      id: "combo3",
      test: (s2) => (s2.peaks.combo || 0) >= 3,
      xp: 120
    },
    {
      id: "combo5",
      test: (s2) => (s2.peaks.combo || 0) >= 5,
      xp: 400
    },
    {
      id: "self50",
      test: (s2) => S(s2, "self") >= 50,
      xp: 200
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
      id: "kegs25",
      test: (s2) => S(s2, "kegs") >= 25,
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
      id: "cub",
      score: 2500,
      levels: 4,
      coins: 150
    },
    {
      id: "hunter",
      score: 12e3,
      levels: 8,
      coins: 350
    },
    {
      id: "king",
      score: 45e3,
      levels: 14,
      coins: 800
    }
  ];
  var RIVAL_GROW = 1.5;
  var DAILY = {
    bot: "casual",
    share: 0.8,
    min: 1500,
    max: 22e3,
    maxTime: 700,
    maxLevel: 14
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/meta/cosmetics.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/meta/save.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/i18n/kit-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/i18n/de.js
  var de_default = {
    ...kit_de_default,
    "title.play": "SPIELEN",
    "title.best": "Rekord {n} \xB7 Welle {s}",
    "title.first": "Schubs sie alle ins Meer!",
    "title.keys": "Mit der Maus ziehen \xB7 oder Pfeiltasten, Leertaste",
    "set.c.pull": "Zur\xFCckziehen",
    "set.c.point": "Zeigen",
    "set.c.note.pull": "Wie eine Schleuder: zur\xFCckziehen, loslassen.",
    "set.c.note.point": "Dorthin ziehen, wo Pip hin soll.",
    "choose.title": "NIMM EINS",
    "card.lv": "{n} von {m}",
    "card.power": "Mehr Wumms",
    "card.power.t": "Pip rutscht schneller los.",
    "card.fat": "Mehr Speck",
    "card.fat.t": "Schwerer: schubst fester, wackelt weniger.",
    "card.bounce": "Harter Sto\xDF",
    "card.bounce.t": "Wen Pip trifft, der fliegt weiter.",
    "card.claws": "Eiskrallen",
    "card.claws.t": "Angriffe schieben Pip weniger weit.",
    "card.splash": "Bauchklatscher",
    "card.splash.t": "Wo Pip anh\xE4lt, fliegen alle in der N\xE4he weg.",
    "card.freeze": "Kalte Flosse",
    "card.freeze.t": "Wen Pip trifft, der setzt einmal aus.",
    "card.twin": "Doppelschubs",
    "card.twin.t": "Alle paar Z\xFCge darf Pip zweimal.",
    "card.frost": "Dauerfrost",
    "card.frost.t": "Pro Zug schmelzen weniger Platten.",
    "card.heart": "Ein Herz",
    "card.heart.t": "Einmal mehr baden gehen.",
    "offer.title.water": "PLATSCH!",
    "offer.text": "Zur\xFCck aufs Eis: 2 Herzen und eine heile Scholle.",
    "offer.yes": "Zur\xFCck aufs Eis",
    "over.water": "PLATSCH!",
    "over.level": "Wellen",
    "over.kos": "Im Meer",
    "over.combo": "Beste Kombo",
    "daily.title": "Scholle des Tages",
    "rival.name": "Eisb\xE4r Ole",
    "rival.short": "Ole",
    "rival.cub": "Jungb\xE4r",
    "rival.hunter": "J\xE4ger",
    "rival.king": "Eisk\xF6nig",
    "rival.starts": "Ole macht sich bereit",
    "rival.out": "{r} ist bei {n} reingefallen!",
    "rival.next": "Als N\xE4chstes: {x} mit {n}",
    "ban.rival": "OLE GESCHLAGEN!",
    "world.0": "Packeis",
    "world.1": "Polarlicht",
    "world.2": "Sturmsee",
    "world.3": "Kristallbucht",
    "world.4": "Feuerinsel",
    "medal.note": "Schaff die vier Wellen eines Ortes: Gold ohne Sturz, Silber mit einem.",
    "tab.album": "F\xE4nge",
    "album.count": "{n} von {m} gefangen",
    "news.find": "Neuer Fang",
    "album.herring": "Hering",
    "album.krill": "Krill",
    "album.squid": "Tintenfisch",
    "album.boot": "Alter Stiefel",
    "album.lantern": "Laternenfisch",
    "album.jelly": "Qualle",
    "album.starfish": "Seestern",
    "album.moonfish": "Mondfisch",
    "album.sardine": "Sardine",
    "album.eel": "Aal",
    "album.bottle": "Flaschenpost",
    "album.swordfish": "Schwertfisch",
    "album.shrimp": "Garnele",
    "album.seahorse": "Seepferdchen",
    "album.pearl": "Perle",
    "album.crystalfish": "Kristallfisch",
    "album.puffer": "Kugelfisch",
    "album.crab": "Krabbe",
    "album.coralfish": "Korallenfisch",
    "album.goldfish": "Goldfisch",
    "slot.coat": "Frack",
    "slot.hat": "Hut",
    "slot.scarf": "Schal",
    "slot.trail": "Spur",
    "item.coat_navy": "Klassisch",
    "item.coat_slate": "Schiefer",
    "item.coat_cocoa": "Kakao",
    "item.coat_mint": "Minze",
    "item.coat_plum": "Pflaume",
    "item.coat_coral": "Koralle",
    "item.coat_snow": "Schneewei\xDF",
    "item.coat_aurora": "Polarlicht",
    "item.coat_gold": "Gold",
    "item.hat_none": "Ohne Hut",
    "item.hat_beanie": "Bommelm\xFCtze",
    "item.hat_ear": "Ohrw\xE4rmer",
    "item.hat_party": "Partyhut",
    "item.hat_cap": "Kappe",
    "item.hat_ushanka": "Fellm\xFCtze",
    "item.hat_viking": "H\xF6rnerhelm",
    "item.hat_propeller": "Propeller",
    "item.hat_crown": "Krone",
    "item.scarf_red": "Rot",
    "item.scarf_teal": "T\xFCrkis",
    "item.scarf_stripes": "Zuckerstange",
    "item.scarf_pink": "Rosa",
    "item.scarf_star": "Sternenhimmel",
    "item.trail_snow": "Schnee",
    "item.trail_mint": "Minze",
    "item.trail_bubble": "Blasen",
    "item.trail_berry": "Beere",
    "item.trail_star": "Sternenstaub",
    "item.trail_rainbow": "Regenbogen",
    "task.kos": "Schubse {n} Gegner ins Meer",
    "task.level": "Erreiche Welle {n}",
    "task.combos": "Schaffe {n} Kombos",
    "task.self": "Weich aus: {n} Gegner rutschen selbst rein",
    "task.runs": "Spiele {n} Runden",
    "task.fish": "Rutsche \xFCber {n} F\xE4nge",
    "task.bosses": "Versenke {n} Walrosse",
    "task.kegs": "Lass {n} F\xE4sser hochgehen",
    "ach.wave5": "Welle 5 erreicht",
    "ach.wave10": "Welle 10 erreicht",
    "ach.wave20": "Welle 20 erreicht",
    "ach.wave30": "Welle 30 erreicht",
    "ach.kos100": "100 Gegner im Meer",
    "ach.kos1000": "1.000 Gegner im Meer",
    "ach.kos5000": "5.000 Gegner im Meer",
    "ach.combo3": "Drei auf einen Streich",
    "ach.combo5": "F\xFCnf auf einen Streich",
    "ach.self50": "50 sind selbst reingerutscht",
    "ach.boss1": "Ein Walross versenkt",
    "ach.boss25": "25 Walrosse versenkt",
    "ach.kegs25": "25 F\xE4sser gez\xFCndet",
    "ach.album8": "8 verschiedene F\xE4nge",
    "ach.albumAll": "Alle F\xE4nge",
    "ach.gold1": "Eine Goldmedaille",
    "ach.gold5": "Alle Goldmedaillen",
    "ach.streak7": "7 Tage in Folge",
    "ban.wave": "WELLE {n}",
    "ban.boss": "WALROSS!",
    "ban.combo2": "DOPPELT!",
    "ban.combo3": "DREIFACH!",
    "ban.combo4": "SUPER {n}!",
    "ban.clear": "ALLE IM MEER!",
    "ban.fast": "Flott +{n}",
    "ban.fall": "BRRR!",
    "ban.back": "WEITER GEHT\u2019S!",
    "pop.self": "AUSGEWICHEN!",
    "hud.wave": "Welle {n}",
    "tut.pull": "Zur\xFCckziehen, loslassen",
    "tut.point": "Zur Robbe ziehen",
    "hint.again": "Schubs sie ins Wasser!",
    "hint.arrow": "Rote Pfeile: Gleich greifen sie an. Weich aus!",
    "hint.melt": "Rote Platten schmelzen nach diesem Zug!",
    "hint.twin": "Diesmal zwei Schubser!",
    "hint.weak": "Weiter ziehen",
    "hint.horn": "Hier bricht das Horn durch!",
    "new.puffin": "Papageitaucher",
    "new.puffin.t": "Schnell und leicht. Fliegt weit, wenn du ihn triffst.",
    "new.walrus": "Walross",
    "new.walrus.t": "Schwer. Wo es anh\xE4lt, rei\xDFt das Eis. Lock es zum Rand!",
    "new.otter": "Fass-Otter",
    "new.otter.t": "Triff ihn fest, dann knallt sein Fass. Schick ihn zu den anderen!",
    "new.snowman": "Schneemann",
    "new.snowman.t": "Wirft Schneeb\xE4lle den lila Pfeil entlang.",
    "new.viking": "Wikinger-Robbe",
    "new.viking.t": "Doppelt so schwer. Nimm viel Anlauf.",
    "new.narwhal": "Narwal",
    "new.narwhal.t": "Bricht das Eis auf der lila Bahn auf.",
    "new.block": "Eisblock",
    "new.block.t": "Zum Abprallen. Zerbricht nach zwei harten St\xF6\xDFen.",
    "tip.arrow": "Tipp: Weich im letzten Moment aus. Viele rutschen dann selbst ins Meer.",
    "tip.bank": "Tipp: Schubs einen Gegner in den n\xE4chsten, das gibt eine Kombo.",
    "tip.melt": "Tipp: Die Mitte schmilzt zuletzt. Bleib in der N\xE4he."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/i18n/kit-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/i18n/en.js
  var en_default = {
    ...kit_en_default,
    "title.play": "PLAY",
    "title.best": "Best {n} \xB7 wave {s}",
    "title.first": "Bump them all into the sea!",
    "title.keys": "Drag with the mouse \xB7 or arrow keys, space",
    "set.c.pull": "Pull back",
    "set.c.point": "Point",
    "set.c.note.pull": "Pull back like a slingshot, let go.",
    "set.c.note.point": "Drag to where Pip should go.",
    "choose.title": "PICK ONE",
    "card.lv": "{n} of {m}",
    "card.power": "More punch",
    "card.power.t": "Pip slides off faster.",
    "card.fat": "More blubber",
    "card.fat.t": "Heavier: pushes harder, budges less.",
    "card.bounce": "Hard bump",
    "card.bounce.t": "Whoever Pip hits flies further.",
    "card.claws": "Ice claws",
    "card.claws.t": "Charges push Pip less far.",
    "card.splash": "Belly flop",
    "card.splash.t": "Where Pip stops, everybody near gets pushed away.",
    "card.freeze": "Cold touch",
    "card.freeze.t": "Whoever Pip hits skips the next charge.",
    "card.twin": "Double flick",
    "card.twin.t": "Every few turns Pip may go twice.",
    "card.frost": "Deep frost",
    "card.frost.t": "Fewer plates melt each turn.",
    "card.heart": "A heart",
    "card.heart.t": "One more dip in the sea.",
    "offer.title.water": "SPLASH!",
    "offer.text": "Climb back up: 2 hearts and a mended floe.",
    "offer.yes": "Back on the ice",
    "over.water": "SPLASH!",
    "over.level": "Waves",
    "over.kos": "In the sea",
    "over.combo": "Best combo",
    "daily.title": "Floe of the day",
    "rival.name": "Polar bear Ole",
    "rival.short": "Ole",
    "rival.cub": "cub",
    "rival.hunter": "hunter",
    "rival.king": "ice king",
    "rival.starts": "Ole is getting ready",
    "rival.out": "{r} fell in at {n}!",
    "rival.next": "Next: {x} with {n}",
    "ban.rival": "OLE BEATEN!",
    "world.0": "Pack ice",
    "world.1": "Northern lights",
    "world.2": "Storm sea",
    "world.3": "Crystal bay",
    "world.4": "Fire island",
    "medal.note": "Clear the four waves of a place: gold without a fall, silver with one.",
    "tab.album": "Catches",
    "album.count": "{n} of {m} caught",
    "news.find": "New catch",
    "album.herring": "Herring",
    "album.krill": "Krill",
    "album.squid": "Squid",
    "album.boot": "Old boot",
    "album.lantern": "Lantern fish",
    "album.jelly": "Jellyfish",
    "album.starfish": "Starfish",
    "album.moonfish": "Moonfish",
    "album.sardine": "Sardine",
    "album.eel": "Eel",
    "album.bottle": "Message in a bottle",
    "album.swordfish": "Swordfish",
    "album.shrimp": "Shrimp",
    "album.seahorse": "Seahorse",
    "album.pearl": "Pearl",
    "album.crystalfish": "Crystal fish",
    "album.puffer": "Pufferfish",
    "album.crab": "Crab",
    "album.coralfish": "Coral fish",
    "album.goldfish": "Goldfish",
    "slot.coat": "Coat",
    "slot.hat": "Hat",
    "slot.scarf": "Scarf",
    "slot.trail": "Trail",
    "item.coat_navy": "Tailcoat",
    "item.coat_slate": "Slate",
    "item.coat_cocoa": "Cocoa",
    "item.coat_mint": "Mint",
    "item.coat_plum": "Plum",
    "item.coat_coral": "Coral",
    "item.coat_snow": "Snow white",
    "item.coat_aurora": "Northern light",
    "item.coat_gold": "Gold",
    "item.hat_none": "No hat",
    "item.hat_beanie": "Bobble hat",
    "item.hat_ear": "Ear muffs",
    "item.hat_party": "Party hat",
    "item.hat_cap": "Cap",
    "item.hat_ushanka": "Fur hat",
    "item.hat_viking": "Horned helmet",
    "item.hat_propeller": "Propeller",
    "item.hat_crown": "Crown",
    "item.scarf_red": "Red",
    "item.scarf_teal": "Teal",
    "item.scarf_stripes": "Candy cane",
    "item.scarf_pink": "Pink",
    "item.scarf_star": "Night sky",
    "item.trail_snow": "Snow",
    "item.trail_mint": "Mint",
    "item.trail_bubble": "Bubbles",
    "item.trail_berry": "Berry",
    "item.trail_star": "Stardust",
    "item.trail_rainbow": "Rainbow",
    "task.kos": "Bump {n} foes into the sea",
    "task.level": "Reach wave {n}",
    "task.combos": "Get {n} combos",
    "task.self": "Dodge so {n} foes slide in on their own",
    "task.runs": "Play {n} rounds",
    "task.fish": "Slide over {n} catches",
    "task.bosses": "Sink {n} walruses",
    "task.kegs": "Set off {n} kegs",
    "ach.wave5": "Reach wave 5",
    "ach.wave10": "Reach wave 10",
    "ach.wave20": "Reach wave 20",
    "ach.wave30": "Reach wave 30",
    "ach.kos100": "100 foes in the sea",
    "ach.kos1000": "1,000 foes in the sea",
    "ach.kos5000": "5,000 foes in the sea",
    "ach.combo3": "Three at one go",
    "ach.combo5": "Five at one go",
    "ach.self50": "50 foes slid in on their own",
    "ach.boss1": "Sink a walrus",
    "ach.boss25": "Sink 25 walruses",
    "ach.kegs25": "Set off 25 kegs",
    "ach.album8": "8 kinds of catch",
    "ach.albumAll": "The whole catch",
    "ach.gold1": "A gold medal",
    "ach.gold5": "All gold medals",
    "ach.streak7": "7 days in a row",
    "ban.wave": "WAVE {n}",
    "ban.boss": "WALRUS!",
    "ban.combo2": "DOUBLE!",
    "ban.combo3": "TRIPLE!",
    "ban.combo4": "SUPER {n}!",
    "ban.clear": "ALL IN THE SEA!",
    "ban.fast": "Quick +{n}",
    "ban.fall": "BRRR!",
    "ban.back": "ON WE GO!",
    "pop.self": "DODGED!",
    "hud.wave": "Wave {n}",
    "tut.pull": "Pull back, let go",
    "tut.point": "Drag to the seal",
    "hint.again": "Bump it into the water!",
    "hint.arrow": "Red arrows: they charge next. Get out of the way!",
    "hint.melt": "Red plates melt after this turn!",
    "hint.twin": "Two flicks this turn!",
    "hint.weak": "Pull further",
    "hint.horn": "The horn breaks through here!",
    "new.puffin": "Puffin",
    "new.puffin.t": "Fast and light. Flies far when you hit it.",
    "new.walrus": "Walrus",
    "new.walrus.t": "Heavy. Plates crack where it stops. Lure it to the edge!",
    "new.otter": "Keg otter",
    "new.otter.t": "Hit it hard and the keg blows up. Send it to the others!",
    "new.snowman": "Snowman",
    "new.snowman.t": "Throws snowballs along the purple arrow.",
    "new.viking": "Viking seal",
    "new.viking.t": "Twice as heavy. Use a long run-up.",
    "new.narwhal": "Narwhal",
    "new.narwhal.t": "Breaks the ice along the purple lane.",
    "new.block": "Ice block",
    "new.block.t": "Bounce off it. It breaks after two hard hits.",
    "tip.arrow": "Tip: step aside at the last moment. Many foes slide into the sea on their own.",
    "tip.bank": "Tip: push one foe into another for a combo.",
    "tip.melt": "Tip: the middle never melts first. Stay near it."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/render/palette.js
  var INK = "#12264a";
  var WORLD = {
    pack: {
      sky: [
        "#2f9fe0",
        "#0f5fb8"
      ],
      line: "#8fdcff",
      top: "#f4fbff",
      shade: "#cfe9fb",
      side: "#6fb4e6",
      deep: "#3f7fc4",
      crack: "#5fa6dc",
      deco: "#bfeaff"
    },
    aurora: {
      sky: [
        "#1b2b78",
        "#0a1040"
      ],
      line: "#5affc8",
      top: "#dfe6ff",
      shade: "#a9b6f2",
      side: "#5a68c8",
      deep: "#353f94",
      crack: "#6472cf",
      deco: "#57ffc4"
    },
    storm: {
      sky: [
        "#4a6a86",
        "#1f3348"
      ],
      line: "#b8d2e4",
      top: "#e8eef2",
      shade: "#b6c6d2",
      side: "#6d8496",
      deep: "#465a6c",
      crack: "#70889b",
      deco: "#dff1ff"
    },
    crystal: {
      sky: [
        "#b04ad0",
        "#4a1a8a"
      ],
      line: "#ffb0f2",
      top: "#ffeefd",
      shade: "#f2c2f0",
      side: "#b06ad0",
      deep: "#7a3fa8",
      crack: "#bd78d6",
      deco: "#ffd0f8"
    },
    fire: {
      sky: [
        "#ff7a3a",
        "#a81f3a"
      ],
      line: "#ffd98a",
      top: "#fff4e2",
      shade: "#f6cfa4",
      side: "#b8644a",
      deep: "#7e3a3c",
      crack: "#cf8258",
      deco: "#ffe08a"
    }
  };
  var COAT = {
    navy: [
      "#2c4a86",
      "#1c3266"
    ],
    slate: [
      "#5c6b7e",
      "#404c5c"
    ],
    cocoa: [
      "#8a5a3c",
      "#643d27"
    ],
    mint: [
      "#35c19a",
      "#1f8f72"
    ],
    plum: [
      "#8a4ac0",
      "#632f90"
    ],
    coral: [
      "#ff6f61",
      "#cf4840"
    ],
    snow: [
      "#dfeefc",
      "#a9c6e2"
    ],
    aurora: [
      "#23d6b0",
      "#5a4ae0"
    ],
    gold: [
      "#ffc93a",
      "#d98f10"
    ]
  };
  var SCARF = {
    red: [
      "#ff4a4a"
    ],
    teal: [
      "#1fc6c0"
    ],
    stripes: [
      "#ff4a4a",
      "#ffffff"
    ],
    pink: [
      "#ff86c0"
    ],
    star: [
      "#ffd23f",
      "#5a4ae0"
    ]
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/core/data.js
  var STEP = 1 / 60;
  var HEX = 0.62;
  var FLOE = {
    rx: 4.25,
    ry: 5.5,
    shrink: 0.045,
    min: 0.74
  };
  var ICE = {
    brake: 7.6,
    drag: 0.12,
    e: 0.92,
    stop: 0.12,
    air: 0.07
  };
  var PIP = {
    r: 0.47,
    m: 1.15,
    v: 12.2,
    min: 0.22,
    hearts: 3,
    maxHearts: 5
  };
  var FOES = {
    seal: {
      r: 0.48,
      m: 1,
      v: 7.4,
      pts: 100,
      from: 1,
      cost: 1,
      smart: 0.15
    },
    puffin: {
      r: 0.38,
      m: 0.55,
      v: 10.2,
      pts: 130,
      from: 3,
      cost: 0.9,
      smart: 0.6
    },
    otter: {
      r: 0.47,
      m: 0.95,
      v: 5.6,
      pts: 160,
      from: 5,
      cost: 1.2,
      smart: 0.5
    },
    snowman: {
      r: 0.52,
      m: 1.25,
      v: 0,
      pts: 180,
      from: 6,
      cost: 1.4,
      smart: 1
    },
    viking: {
      r: 0.55,
      m: 1.9,
      v: 7.6,
      pts: 220,
      from: 7,
      cost: 1.8,
      smart: 0.35
    },
    walrus: {
      r: 0.92,
      m: 3.6,
      v: 7.2,
      pts: 800,
      from: 99,
      cost: 0,
      smart: 0.75,
      boss: true
    }
  };
  var KINDS = Object.keys(FOES);
  var BALL = {
    r: 0.26,
    m: 0.75,
    v: 13
  };
  var KEG = {
    hit: 2.2,
    fuse: 0.7,
    blast: 2.5,
    kick: 11,
    crack: 1.05
  };
  var STOMP = {
    r: 1.35
  };
  var NARWHAL = {
    from: 9,
    every: 2,
    width: 0.62,
    kick: 3.4
  };
  var BLOCK = {
    from: 6,
    r: 0.5,
    hp: 2,
    hit: 6
  };
  var WAVES = {
    boss: 4,
    budget: (n) => 1.75 + 0.62 * (n - 1) + 0.012 * (n - 1) ** 2,
    max: 9,
    strength: (n) => 1 + 0.017 * Math.max(0, n - 3) + 6e-4 * Math.max(0, n - 12) ** 2,
    melt: (n, turn) => Math.max(0, Math.round((turn - 1) * 1.4 + Math.min(5, n * 0.28))),
    chargers: (n) => Math.min(1, 0.55 + n * 0.02)
  };
  var SCORE = {
    combo: 1,
    wave: 150,
    turn: 60,
    par: (n) => 2 + Math.ceil(n * 0.5),
    fish: 50,
    factor: 0.15,
    self: 1.5
  };
  var waveFactor = (n) => 1 + SCORE.factor * (n - 1);
  var FISH = {
    count: 2,
    r: 0.55
  };
  var CARDS = {
    power: {
      max: 5,
      by: 0.09
    },
    fat: {
      max: 5,
      by: 0.17
    },
    bounce: {
      max: 4,
      by: 0.13
    },
    claws: {
      max: 4,
      by: 0.2
    },
    splash: {
      max: 3,
      by: 0.75
    },
    freeze: {
      max: 2,
      by: 1
    },
    twin: {
      max: 2,
      by: 1
    },
    frost: {
      max: 3,
      by: 2
    },
    heart: {
      max: 9,
      by: 1
    }
  };
  var cardAfter = (n) => n === 1 || n % 2 === 0;
  var TIME = {
    intro: 0.75,
    gap: 0.22,
    melt: 0.55,
    clear: 1.25,
    fall: 0.8,
    over: 1.4,
    slideMax: 6
  };
  var SHAPES = [
    "full",
    "full",
    "ring",
    "waist",
    "bays",
    "corner"
  ];

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/render/figures.js
  var LW = 0.055;
  var T = Math.PI * 2;
  function ell(c, x, y, rx, ry, rot = 0) {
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
  function shadow(c, r, a = 0.25) {
    c.fillStyle = `rgba(10,30,70,${a})`;
    ell(c, 0, r * 0.62, r * 1.05, r * 0.5);
    c.fill();
  }
  function eyes(c, x, y, gap, r, f, mood = "", t2 = 0) {
    const lx = Math.cos(f) * r * 0.42, ly = Math.sin(f) * r * 0.42, blink = (t2 * 0.7 + x) % 3.4 < 0.12;
    for (const s2 of [
      -1,
      1
    ]) {
      const ex = x + s2 * gap;
      if (mood === "happy" || blink) {
        c.beginPath();
        c.arc(ex, y + r * 0.2, r * 0.75, Math.PI * 1.1, Math.PI * 1.9);
        paint(c, null, INK, LW);
        continue;
      }
      ell(c, ex, y, r, r * (mood === "scared" ? 1.2 : 1.05));
      paint(c, "#fff", INK, LW * 0.8);
      ell(c, ex + lx, y + ly, r * (mood === "scared" ? 0.35 : 0.52), r * (mood === "scared" ? 0.35 : 0.55));
      c.fillStyle = INK;
      c.fill();
      ell(c, ex + lx - r * 0.18, y + ly - r * 0.2, r * 0.17, r * 0.17);
      c.fillStyle = "#fff";
      c.fill();
      if (mood === "angry") {
        c.beginPath();
        c.moveTo(ex - s2 * r * 1.05, y - r * 0.55);
        c.lineTo(ex + s2 * r * 1.05, y - r * 1.35);
        paint(c, null, INK, LW * 1.5);
      }
      if (mood === "sleepy") {
        c.beginPath();
        c.arc(ex, y, r * 1.02, Math.PI, T);
        c.closePath();
        paint(c, "#8fa0c0", INK, LW * 0.8);
      }
    }
  }
  function star(c, x, y, r, n = 5, k = 0.45, rot = -Math.PI / 2) {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * Math.PI / n, q = i % 2 ? r * k : r;
      c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    c.closePath();
  }
  function hat(c, kind, t2) {
    if (!kind || kind === "none") return;
    if (kind === "beanie") {
      c.beginPath();
      c.arc(0, -0.52, 0.31, Math.PI, 0);
      c.closePath();
      paint(c, "#ff5a5a");
      c.beginPath();
      c.roundRect(-0.36, -0.57, 0.72, 0.14, 0.06);
      paint(c, "#fff");
      ell(c, 0, -0.86, 0.1, 0.1);
      paint(c, "#fff");
    }
    if (kind === "ear") {
      c.beginPath();
      c.arc(0, -0.42, 0.4, Math.PI * 1.08, Math.PI * 1.92);
      paint(c, null, INK, 0.13);
      c.beginPath();
      c.arc(0, -0.42, 0.4, Math.PI * 1.08, Math.PI * 1.92);
      paint(c, null, "#ffb02a", 0.07);
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.4, -0.4, 0.1, 0.14);
        paint(c, "#ff7a3a");
      }
    }
    if (kind === "party") {
      poly(c, [
        [
          -0.24,
          -0.6
        ],
        [
          0.24,
          -0.6
        ],
        [
          0.05,
          -1.08
        ]
      ]);
      paint(c, "#c07aff");
      for (const [x, y] of [
        [
          -0.07,
          -0.68
        ],
        [
          0.1,
          -0.74
        ],
        [
          0.02,
          -0.9
        ]
      ]) {
        ell(c, x, y, 0.045, 0.045);
        paint(c, "#ffd23f", null);
      }
      ell(c, 0.05, -1.08, 0.09, 0.09);
      paint(c, "#ffd23f");
    }
    if (kind === "cap") {
      c.beginPath();
      c.arc(0, -0.54, 0.3, Math.PI, 0);
      c.closePath();
      paint(c, "#2fb866");
      c.beginPath();
      c.ellipse(0.24, -0.53, 0.3, 0.09, 0, 0, T);
      paint(c, "#1d8a49");
      ell(c, 0, -0.85, 0.045, 0.045);
      paint(c, "#fff");
    }
    if (kind === "ushanka") {
      c.beginPath();
      c.roundRect(-0.36, -0.82, 0.72, 0.34, 0.13);
      paint(c, "#8a5a3c");
      c.beginPath();
      c.roundRect(-0.41, -0.7, 0.82, 0.22, 0.1);
      paint(c, "#d8b48a");
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.42, -0.38, 0.1, 0.2, s2 * -0.15);
        paint(c, "#d8b48a");
      }
      star(c, 0, -0.6, 0.1);
      paint(c, "#ff4a4a", null);
    }
    if (kind === "viking") {
      c.beginPath();
      c.arc(0, -0.52, 0.33, Math.PI, 0);
      c.closePath();
      paint(c, "#c3ccd8");
      c.beginPath();
      c.rect(-0.35, -0.57, 0.7, 0.1);
      paint(c, "#d99a2a");
      for (const s2 of [
        -1,
        1
      ]) {
        c.beginPath();
        c.moveTo(s2 * 0.3, -0.62);
        c.quadraticCurveTo(s2 * 0.58, -0.62, s2 * 0.52, -0.98);
        c.quadraticCurveTo(s2 * 0.4, -0.82, s2 * 0.24, -0.76);
        c.closePath();
        paint(c, "#fff3da");
      }
    }
    if (kind === "propeller") {
      c.beginPath();
      c.arc(0, -0.53, 0.3, Math.PI, 0);
      c.closePath();
      paint(c, "#ffd23f");
      c.beginPath();
      c.arc(0, -0.53, 0.3, Math.PI * 1.35, Math.PI * 1.65);
      c.lineTo(0, -0.53);
      c.closePath();
      paint(c, "#ff5a5a");
      c.beginPath();
      c.moveTo(0, -0.82);
      c.lineTo(0, -0.95);
      paint(c, null, INK, 0.05);
      ell(c, 0, -0.97, 0.3 * Math.abs(Math.cos(t2 * 9)) + 0.04, 0.05);
      paint(c, "#4ab4ff");
    }
    if (kind === "crown") {
      poly(c, [
        [
          -0.29,
          -0.52
        ],
        [
          -0.34,
          -0.86
        ],
        [
          -0.15,
          -0.71
        ],
        [
          0,
          -0.96
        ],
        [
          0.15,
          -0.71
        ],
        [
          0.34,
          -0.86
        ],
        [
          0.29,
          -0.52
        ]
      ]);
      paint(c, "#ffc93a");
      for (const x of [
        -0.16,
        0,
        0.16
      ]) {
        ell(c, x, -0.6, 0.045, 0.045);
        paint(c, x ? "#4ab4ff" : "#ff4a4a", null);
      }
    }
  }
  function scarf(c, key2, wag) {
    const nation = NATIONS[key2], cols = nation ? nation.slice(1) : SCARF[key2] || SCARF.red, n = nation ? cols.length : cols.length > 1 ? 6 : 1;
    c.save();
    c.beginPath();
    c.roundRect(-0.36, -0.2, 0.72, 0.17, 0.08);
    c.clip();
    for (let i = 0; i < n; i++) {
      c.fillStyle = cols[i % cols.length];
      if (nation && nation[0] === "h") c.fillRect(-0.4, -0.2 + i * 0.17 / n, 0.8, 0.17 / n + 0.01);
      else c.fillRect(-0.36 + i * 0.72 / n, -0.2, 0.72 / n + 0.01, 0.17);
    }
    c.restore();
    c.beginPath();
    c.roundRect(-0.36, -0.2, 0.72, 0.17, 0.08);
    paint(c, null);
    c.save();
    c.translate(0.22, -0.08);
    c.rotate(0.25 + wag);
    c.beginPath();
    c.roundRect(-0.075, 0, 0.17, 0.33, 0.05);
    c.save();
    c.clip();
    for (let i = 0; i < Math.max(1, cols.length); i++) {
      c.fillStyle = cols[i];
      c.fillRect(-0.1, i * 0.33 / cols.length, 0.24, 0.33 / cols.length + 0.01);
    }
    c.restore();
    paint(c, null);
    c.restore();
  }
  function drawPip(c, o) {
    const { look = {}, f = Math.PI / 2, t: t2 = 0, mood = "", squash = 0, wave = 0 } = o, C = COAT[look.coat] || COAT.navy, bob = Math.sin(t2 * 4) * 0.015;
    c.save();
    c.scale(1 + squash * 0.25, 1 - squash * 0.25 + bob);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.18 + Math.cos(f) * 0.05, 0.42, 0.16, 0.09);
      paint(c, "#ff9a2a");
    }
    for (const s2 of [
      -1,
      1
    ]) {
      c.save();
      c.translate(s2 * 0.4, -0.08);
      c.rotate(s2 * (-0.35 - (wave ? 1.4 + Math.sin(t2 * 14) * 0.4 : mood === "scared" ? 1.7 + Math.sin(t2 * 24) * 0.3 : 0)));
      ell(c, 0, 0.17, 0.11, 0.25);
      paint(c, C[1]);
      c.restore();
    }
    const g = c.createLinearGradient(0, -0.7, 0, 0.45);
    g.addColorStop(0, C[0]);
    g.addColorStop(1, C[1]);
    c.beginPath();
    c.moveTo(0, -0.74);
    c.bezierCurveTo(0.42, -0.74, 0.42, -0.3, 0.45, 0.02);
    c.bezierCurveTo(0.49, 0.36, 0.28, 0.45, 0, 0.45);
    c.bezierCurveTo(-0.28, 0.45, -0.49, 0.36, -0.45, 0.02);
    c.bezierCurveTo(-0.42, -0.3, -0.42, -0.74, 0, -0.74);
    c.closePath();
    paint(c, g);
    const lx = Math.cos(f) * 0.06, ly = Math.sin(f) * 0.03;
    c.beginPath();
    c.moveTo(lx, 0.4);
    c.bezierCurveTo(0.34 + lx, 0.4, 0.34 + lx, -0.02, 0.2 + lx, -0.16);
    c.lineTo(-0.2 + lx, -0.16);
    c.bezierCurveTo(-0.34 + lx, -0.02, -0.34 + lx, 0.4, lx, 0.4);
    paint(c, "#fff", null);
    c.beginPath();
    c.ellipse(-0.14 + lx, -0.42 + ly, 0.17, 0.19, 0.1, 0, T);
    c.ellipse(0.14 + lx, -0.42 + ly, 0.17, 0.19, -0.1, 0, T);
    paint(c, "#fff", null);
    scarf(c, look.scarf, Math.sin(t2 * 3) * 0.12);
    eyes(c, lx * 1.4, -0.44 + ly, 0.14, 0.1, f, mood, t2);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, s2 * 0.26 + lx, -0.3 + ly, 0.055, 0.035);
      c.fillStyle = "rgba(255,110,120,0.55)";
      c.fill();
    }
    c.beginPath();
    c.moveTo(-0.1 + lx * 1.7, -0.33 + ly);
    c.quadraticCurveTo(lx * 1.7, -0.42 + ly, 0.1 + lx * 1.7, -0.33 + ly);
    c.quadraticCurveTo(lx * 2.2, (mood === "happy" || mood === "scared" ? -0.14 : -0.2) + ly * 2, -0.1 + lx * 1.7, -0.33 + ly);
    paint(c, "#ff9a2a", INK, LW * 0.8);
    hat(c, look.hat, t2);
    c.restore();
  }
  function drawPipSlide(c, o) {
    const { look = {}, a = 0, t: t2 = 0, v = 1 } = o, C = COAT[look.coat] || COAT.navy, st = Math.min(0.22, v * 0.018);
    c.save();
    c.rotate(a);
    c.scale(1 + st, 1 - st * 0.6);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, -0.5, s2 * 0.15, 0.15, 0.08, s2 * -0.2);
      paint(c, "#ff9a2a");
    }
    for (const s2 of [
      -1,
      1
    ]) {
      c.save();
      c.translate(-0.05, s2 * 0.34);
      c.rotate(s2 * (0.55 + Math.sin(t2 * 30) * 0.1));
      ell(c, -0.18, 0, 0.26, 0.1);
      paint(c, C[1]);
      c.restore();
    }
    ell(c, -0.04, 0, 0.5, 0.4);
    paint(c, C[0]);
    c.beginPath();
    c.ellipse(-0.1, -0.12, 0.25, 0.09, 0, 0, T);
    c.fillStyle = "rgba(255,255,255,0.18)";
    c.fill();
    const S2 = NATIONS[look.scarf] ? NATIONS[look.scarf].slice(1) : SCARF[look.scarf] || SCARF.red;
    c.beginPath();
    c.moveTo(0.18, -0.36);
    c.quadraticCurveTo(0.3, 0, 0.18, 0.36);
    paint(c, null, INK, 0.2);
    c.beginPath();
    c.moveTo(0.18, -0.35);
    c.quadraticCurveTo(0.3, 0, 0.18, 0.35);
    paint(c, null, S2[0], 0.12);
    c.beginPath();
    c.moveTo(0.16, -0.32);
    c.quadraticCurveTo(-0.25, -0.42 + Math.sin(t2 * 26) * 0.09, -0.62, -0.38 + Math.sin(t2 * 26 + 1) * 0.1);
    paint(c, null, INK, 0.16);
    c.beginPath();
    c.moveTo(0.16, -0.32);
    c.quadraticCurveTo(-0.25, -0.42 + Math.sin(t2 * 26) * 0.09, -0.62, -0.38 + Math.sin(t2 * 26 + 1) * 0.1);
    paint(c, null, S2[1] || S2[0], 0.09);
    ell(c, 0.36, 0, 0.27, 0.29);
    paint(c, C[0]);
    poly(c, [
      [
        0.6,
        -0.1
      ],
      [
        0.84,
        0
      ],
      [
        0.6,
        0.1
      ]
    ]);
    paint(c, "#ff9a2a", INK, LW * 0.8);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, 0.46, s2 * 0.15, 0.1, 0.09);
      paint(c, "#fff", INK, LW * 0.8);
      ell(c, 0.5, s2 * 0.14, 0.05, 0.05);
      c.fillStyle = INK;
      c.fill();
    }
    if (look.hat && look.hat !== "none") {
      c.translate(0.24, 0);
      c.rotate(-a);
      c.scale(0.8, 0.8);
      c.translate(0, 0.62);
      hat(c, look.hat, t2);
    }
    c.restore();
  }
  function seal(c, o, body, belly) {
    const { f, t: t2, mood, v = 0 } = o, d = Math.cos(f) >= 0 ? 1 : -1, wob = Math.sin(t2 * (v > 1 ? 22 : 3)) * 0.05;
    c.save();
    c.scale(d, 1);
    c.save();
    c.translate(-0.42, 0.24);
    c.rotate(-0.4 + wob * 3);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, -0.12, s2 * 0.09, 0.17, 0.075, s2 * 0.5);
      paint(c, body[1]);
    }
    c.restore();
    const g = c.createLinearGradient(0, -0.6, 0, 0.4);
    g.addColorStop(0, body[0]);
    g.addColorStop(1, body[1]);
    c.beginPath();
    c.moveTo(-0.5, 0.26);
    c.bezierCurveTo(-0.4, -0.1, -0.22, -0.18, -0.16, -0.36);
    c.bezierCurveTo(-0.08, -0.68, 0.42, -0.66, 0.42, -0.3);
    c.bezierCurveTo(0.44, -0.02, 0.5, 0.4, 0.12, 0.42);
    c.bezierCurveTo(-0.15, 0.44, -0.42, 0.44, -0.5, 0.26);
    c.closePath();
    paint(c, g);
    c.beginPath();
    c.moveTo(0.36, -0.05);
    c.bezierCurveTo(0.42, 0.35, 0.15, 0.39, -0.02, 0.38);
    c.bezierCurveTo(0.12, 0.2, 0.12, 0.02, 0.36, -0.05);
    paint(c, belly, null);
    c.save();
    c.translate(-0.02, 0.2);
    c.rotate(0.9 + wob * 4);
    ell(c, 0, 0.12, 0.085, 0.2);
    paint(c, body[1]);
    c.restore();
    c.save();
    c.scale(d, 1);
    const lx = Math.cos(f) * 0.06, hx = d * 0.13, ly = Math.sin(f) * 0.03;
    ell(c, hx + lx * 1.5, -0.2 + ly, 0.19, 0.12);
    paint(c, belly, INK, LW * 0.7);
    ell(c, hx + lx * 1.6, -0.27 + ly, 0.065, 0.045);
    c.fillStyle = INK;
    c.fill();
    for (const s2 of [
      -1,
      1
    ]) for (const k of [
      0,
      1
    ]) {
      c.beginPath();
      c.moveTo(hx + lx + s2 * 0.1, -0.19 + ly + k * 0.05);
      c.lineTo(hx + lx + s2 * 0.32, -0.23 + ly + k * 0.1);
      paint(c, null, INK, 0.022);
    }
    eyes(c, hx + lx, -0.4 + ly, 0.13, 0.085, f, mood, t2);
    c.restore();
    c.restore();
    return d;
  }
  var drawSeal = (c, o) => {
    seal(c, o, [
      "#9fb2c8",
      "#66809e"
    ], "#e8f1f8");
  };
  function drawViking(c, o) {
    const d = seal(c, o, [
      "#7a5a78",
      "#4d3650"
    ], "#d8b8cc"), x = d * 0.13;
    c.save();
    c.translate(x, 0.06);
    c.scale(1.05, 1);
    hat(c, "viking", o.t);
    c.restore();
    poly(c, [
      [
        x - 0.16,
        -0.12
      ],
      [
        x + 0.16,
        -0.12
      ],
      [
        x + 0.05,
        0.12
      ],
      [
        x - 0.05,
        0.12
      ]
    ]);
    paint(c, "#ff9a3a", INK, LW * 0.8);
  }
  function drawPuffin(c, o) {
    const { f, t: t2, mood, v = 0 } = o, d = Math.cos(f) >= 0 ? 1 : -1, flap = v > 1 ? Math.sin(t2 * 40) * 0.7 : Math.sin(t2 * 5) * 0.08;
    c.save();
    c.scale(d * 0.9, 0.9);
    for (const s2 of [
      -0.1,
      0.12
    ]) {
      ell(c, s2, 0.42, 0.11, 0.06);
      paint(c, "#ff7a3a");
    }
    c.save();
    c.translate(-0.24, -0.06);
    c.rotate(0.5 + flap);
    ell(c, -0.16, 0.06, 0.27, 0.1, -0.3);
    paint(c, "#1f2740");
    c.restore();
    ell(c, 0, 0.06, 0.33, 0.37);
    paint(c, "#2b3452");
    ell(c, 0.09, 0.12, 0.22, 0.27);
    paint(c, "#fff", null);
    ell(c, 0.05, -0.35, 0.28, 0.26);
    paint(c, "#2b3452");
    ell(c, 0.11, -0.33, 0.2, 0.19);
    paint(c, "#f4f0e8", null);
    c.beginPath();
    c.moveTo(0.24, -0.5);
    c.quadraticCurveTo(0.68, -0.44, 0.6, -0.2);
    c.quadraticCurveTo(0.42, -0.14, 0.24, -0.2);
    c.closePath();
    paint(c, "#ff6a3a");
    c.beginPath();
    c.moveTo(0.34, -0.48);
    c.quadraticCurveTo(0.39, -0.33, 0.34, -0.19);
    paint(c, null, "#ffd23f", 0.06);
    c.beginPath();
    c.moveTo(0.24, -0.34);
    c.lineTo(0.6, -0.27);
    paint(c, null, INK, 0.03);
    ell(c, 0.12, -0.38, 0.085, 0.09);
    paint(c, "#fff", INK, LW * 0.7);
    ell(c, 0.145, -0.37, 0.04, 0.045);
    c.fillStyle = INK;
    c.fill();
    c.beginPath();
    c.moveTo(0, -0.5);
    c.lineTo(0.23, -0.45);
    paint(c, null, INK, mood === "angry" ? 0.07 : 0.03);
    c.restore();
  }
  function drawOtter(c, o) {
    const { f, t: t2, mood, lit } = o, d = Math.cos(f) >= 0 ? 1 : -1;
    c.save();
    c.scale(d, 1);
    c.save();
    c.translate(-0.28, 0.3);
    c.rotate(0.3 + Math.sin(t2 * 4) * 0.15);
    ell(c, -0.2, 0, 0.27, 0.09, 0.2);
    paint(c, "#6b4226");
    c.restore();
    const hot = lit > 0 && Math.sin(t2 * 40) > 0;
    c.save();
    c.translate(-0.26, -0.1);
    c.rotate(-0.15);
    c.beginPath();
    c.roundRect(-0.25, -0.33, 0.46, 0.6, 0.12);
    paint(c, hot ? "#ff8a5a" : "#c4482e");
    for (const y of [
      -0.22,
      0.13
    ]) {
      c.beginPath();
      c.rect(-0.27, y, 0.5, 0.07);
      paint(c, "#454b60", INK, 0.03);
    }
    star(c, -0.02, -0.02, 0.11, 7, 0.5);
    paint(c, "#ffd23f", null);
    c.beginPath();
    c.moveTo(-0.02, -0.33);
    c.quadraticCurveTo(-0.04, -0.5, 0.1, -0.5);
    paint(c, null, INK, 0.05);
    if (lit > 0) {
      star(c, 0.12, -0.5, 0.15 + Math.sin(t2 * 50) * 0.04, 8, 0.4, t2 * 9);
      paint(c, "#ffe66a", "#ff7a14", 0.04);
    }
    c.restore();
    ell(c, 0.1, 0.12, 0.29, 0.33);
    paint(c, "#8a5a34");
    ell(c, 0.16, 0.18, 0.19, 0.24);
    paint(c, "#e3bf92", null);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, 0.16 + s2 * 0.24, -0.52, 0.08, 0.08);
      paint(c, "#6b4226");
    }
    ell(c, 0.15, -0.33, 0.31, 0.27);
    paint(c, "#8a5a34");
    ell(c, 0.2, -0.24, 0.19, 0.13);
    paint(c, "#e3bf92", INK, LW * 0.6);
    ell(c, 0.22, -0.31, 0.07, 0.05);
    c.fillStyle = INK;
    c.fill();
    c.scale(d, 1);
    eyes(c, d * 0.17, -0.41, 0.12, 0.075, f, lit > 0 ? "scared" : mood, t2);
    c.restore();
  }
  function drawSnowman(c, o) {
    const { f, t: t2, mood, load } = o, d = Math.cos(f) >= 0 ? 1 : -1;
    ell(c, 0, 0.14, 0.43, 0.36);
    paint(c, "#fff");
    c.beginPath();
    c.ellipse(-0.1, 0.24, 0.3, 0.2, 0, 0.3, 2.6);
    paint(c, null, "#c5dcf0", 0.07);
    for (const y of [
      0.04,
      0.2
    ]) {
      ell(c, Math.cos(f) * 0.08, y, 0.04, 0.04);
      c.fillStyle = INK;
      c.fill();
    }
    const arm = load ? -2.2 + Math.sin(t2 * 10) * 0.12 : -0.5;
    for (const s2 of [
      -1,
      1
    ]) {
      c.save();
      c.translate(s2 * 0.37, 0);
      c.rotate(s2 * (s2 === d ? arm : -0.3));
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(s2 * 0.32, 0.02);
      c.moveTo(s2 * 0.22, 0.02);
      c.lineTo(s2 * 0.32, -0.1);
      paint(c, null, INK, 0.09);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(s2 * 0.32, 0.02);
      paint(c, null, "#8a5a34", 0.045);
      if (load && s2 === d) {
        ell(c, s2 * 0.4, 0, 0.16, 0.16);
        paint(c, "#eaf6ff");
      }
      c.restore();
    }
    ell(c, 0, -0.36, 0.31, 0.29);
    paint(c, "#fff");
    c.beginPath();
    c.roundRect(-0.29, -0.17, 0.58, 0.11, 0.05);
    paint(c, "#3fc06a");
    eyes(c, Math.cos(f) * 0.06, -0.42, 0.115, 0.07, f, mood || "angry", t2);
    c.beginPath();
    c.moveTo(Math.cos(f) * 0.06, -0.35);
    c.lineTo(Math.cos(f) * 0.06 + (Math.cos(f) || 0.2) * 0.34, -0.3 + Math.sin(f) * 0.12);
    c.lineTo(Math.cos(f) * 0.06, -0.26);
    c.closePath();
    paint(c, "#ff8a2a", INK, LW * 0.8);
    c.beginPath();
    c.roundRect(-0.34, -0.67, 0.68, 0.09, 0.04);
    paint(c, "#3a4670");
    c.beginPath();
    c.roundRect(-0.21, -0.98, 0.42, 0.34, 0.05);
    paint(c, "#3a4670");
    c.beginPath();
    c.rect(-0.21, -0.74, 0.42, 0.08);
    paint(c, "#ff5a5a", null);
  }
  function drawWalrus(c, o) {
    const { f, t: t2, mood, v = 0 } = o, d = Math.cos(f) >= 0 ? 1 : -1, br = Math.sin(t2 * 2) * 0.02;
    c.save();
    c.scale(d * 1, 1 + br);
    c.save();
    c.translate(-0.85, 0.4);
    c.rotate(Math.sin(t2 * 3) * 0.15 - 0.2);
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, -0.12, s2 * 0.12, 0.25, 0.11, s2 * 0.5);
      paint(c, "#6d3f34");
    }
    c.restore();
    const g = c.createLinearGradient(0, -1, 0, 0.8);
    g.addColorStop(0, "#b87a62");
    g.addColorStop(1, "#7c4a3c");
    c.beginPath();
    c.moveTo(-0.95, 0.5);
    c.bezierCurveTo(-0.95, -0.15, -0.55, -0.5, -0.3, -0.75);
    c.bezierCurveTo(0.05, -1.15, 0.8, -1, 0.82, -0.4);
    c.bezierCurveTo(0.95, 0.1, 0.95, 0.8, 0.3, 0.82);
    c.bezierCurveTo(-0.3, 0.86, -0.95, 0.85, -0.95, 0.5);
    c.closePath();
    paint(c, g, INK, LW * 1.2);
    for (const [x, y] of [
      [
        -0.6,
        0.12
      ],
      [
        -0.42,
        -0.12
      ],
      [
        -0.7,
        0.36
      ]
    ]) {
      ell(c, x, y, 0.09, 0.05, 0.4);
      c.fillStyle = "rgba(80,35,25,0.35)";
      c.fill();
    }
    for (const x of [
      -0.12,
      0.62
    ]) {
      c.save();
      c.translate(x, 0.55);
      c.rotate(x > 0 ? -0.5 : 0.6);
      ell(c, 0, 0.12, 0.15, 0.3);
      paint(c, "#8c5546");
      c.restore();
    }
    c.scale(d, 1);
    const hx = d * 0.3 + Math.cos(f) * 0.1, ly = Math.sin(f) * 0.05;
    for (const s2 of [
      -1,
      1
    ]) {
      c.beginPath();
      c.moveTo(hx + s2 * 0.1, -0.12 + ly);
      c.quadraticCurveTo(hx + s2 * 0.2, 0.3 + ly, hx + s2 * 0.13, 0.5 + ly);
      c.quadraticCurveTo(hx + s2 * 0.28, 0.3 + ly, hx + s2 * 0.26, -0.12 + ly);
      c.closePath();
      paint(c, "#fffbe8");
    }
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, hx + s2 * 0.17, -0.2 + ly, 0.23, 0.19);
      paint(c, "#e6b79c");
      for (let i = 0; i < 4; i++) {
        ell(c, hx + s2 * (0.09 + i % 2 * 0.12), -0.24 + (i >> 1) * 0.1 + ly, 0.02, 0.02);
        c.fillStyle = INK;
        c.fill();
      }
    }
    ell(c, hx, -0.36 + ly, 0.12, 0.075);
    c.fillStyle = INK;
    c.fill();
    eyes(c, hx, -0.56 + ly, 0.21, 0.1, f, mood || "angry", t2);
    c.restore();
    if (v > 1) return;
  }
  var DRAW = {
    seal: drawSeal,
    puffin: drawPuffin,
    otter: drawOtter,
    snowman: drawSnowman,
    viking: drawViking,
    walrus: drawWalrus
  };
  function drawBlock(c, hp) {
    c.beginPath();
    c.moveTo(-0.46, -0.12);
    c.lineTo(-0.05, -0.62);
    c.lineTo(0.44, -0.24);
    c.lineTo(0.48, 0.3);
    c.lineTo(0.02, 0.48);
    c.lineTo(-0.46, 0.3);
    c.closePath();
    paint(c, "#8fd4ff");
    poly(c, [
      [
        -0.46,
        -0.12
      ],
      [
        -0.05,
        -0.62
      ],
      [
        0.44,
        -0.24
      ],
      [
        0.03,
        0.02
      ]
    ]);
    paint(c, "#e2f6ff", INK, LW * 0.7);
    poly(c, [
      [
        0.03,
        0.02
      ],
      [
        0.44,
        -0.24
      ],
      [
        0.48,
        0.3
      ],
      [
        0.02,
        0.48
      ]
    ]);
    paint(c, "#5fb2ee", INK, LW * 0.7);
    if (hp < 2) {
      c.beginPath();
      c.moveTo(-0.3, 0.02);
      c.lineTo(-0.12, 0.14);
      c.lineTo(-0.2, 0.3);
      c.moveTo(-0.12, 0.14);
      c.lineTo(0.02, 0.1);
      paint(c, null, "#fff", 0.05);
    }
  }
  function drawHorn(c, t2) {
    c.save();
    c.rotate(Math.sin(t2 * 6) * 0.05);
    poly(c, [
      [
        -0.13,
        0.4
      ],
      [
        0,
        -0.85
      ],
      [
        0.13,
        0.4
      ]
    ]);
    paint(c, "#fff3d6");
    for (let i = 0; i < 4; i++) {
      const y = 0.25 - i * 0.24, w = 0.11 - i * 0.022;
      c.beginPath();
      c.moveTo(-w, y + 0.05);
      c.lineTo(w, y - 0.05);
      paint(c, null, "#c9a45a", 0.045);
    }
    c.restore();
  }
  function drawCatch(c, id, t2 = 0) {
    const fish = (a, b, fin, o = {}) => {
      const w = o.w || 0.62, h = o.h || 0.3, wag = Math.sin(t2 * 8) * 0.08;
      poly(c, [
        [
          -w * 0.75,
          0
        ],
        [
          -w * 1.4,
          -h * 0.95 + wag
        ],
        [
          -w * 1.2,
          0
        ],
        [
          -w * 1.4,
          h * 0.95 + wag
        ]
      ]);
      paint(c, fin);
      if (o.dorsal !== 0) {
        c.beginPath();
        c.moveTo(-w * 0.4, -h * 0.7);
        c.quadraticCurveTo(0, -h * (o.dorsal || 1.7), w * 0.35, -h * 0.75);
        c.closePath();
        paint(c, fin);
      }
      ell(c, 0, 0, w, h);
      paint(c, a);
      c.save();
      ell(c, 0, 0, w, h);
      c.clip();
      ell(c, 0, h * 0.75, w, h * 0.7);
      c.fillStyle = b;
      c.fill();
      if (o.bars) for (let i = 0; i < 3; i++) {
        c.fillStyle = o.bars;
        c.fillRect(-w * 0.45 + i * w * 0.4, -h, w * 0.14, h * 2);
      }
      c.restore();
      ell(c, 0, 0, w, h);
      paint(c, null);
      if (o.nose) {
        poly(c, [
          [
            w * 0.85,
            -h * 0.25
          ],
          [
            w * 1.75,
            0
          ],
          [
            w * 0.85,
            h * 0.25
          ]
        ]);
        paint(c, fin);
      }
      ell(c, w * 0.55, -h * 0.25, 0.08, 0.08);
      paint(c, "#fff", INK, 0.035);
      ell(c, w * 0.58, -h * 0.25, 0.035, 0.035);
      c.fillStyle = INK;
      c.fill();
    };
    switch (id) {
      case "herring":
        return fish("#7fb4e6", "#e6f4ff", "#4a86c0", {
          h: 0.24
        });
      case "sardine":
        return fish("#9fb0c0", "#eef4f8", "#6a8096", {
          w: 0.55,
          h: 0.18,
          bars: "rgba(40,60,90,0.35)"
        });
      case "moonfish":
        return fish("#ffe27a", "#fff6cc", "#e0a82a", {
          w: 0.5,
          h: 0.48
        });
      case "crystalfish":
        return fish("#ff9af0", "#ffe6fd", "#c05ad8", {
          bars: "rgba(255,255,255,0.6)"
        });
      case "coralfish":
        return fish("#ff7a3a", "#ffb48a", "#d04a1a", {
          w: 0.5,
          h: 0.32,
          bars: "#fff"
        });
      case "goldfish":
        return fish("#ffc93a", "#fff0b0", "#f08a1a", {
          w: 0.52,
          h: 0.36,
          dorsal: 2.1
        });
      case "swordfish":
        return fish("#5a78b8", "#d8e4f8", "#33508c", {
          h: 0.22,
          nose: 1,
          dorsal: 2.6,
          w: 0.52
        });
      case "eel":
        c.beginPath();
        c.moveTo(-0.7, 0.2);
        c.bezierCurveTo(-0.4, -0.5, -0.05, 0.6, 0.3, 0);
        c.quadraticCurveTo(0.5, -0.3, 0.68, -0.15);
        paint(c, null, INK, 0.3);
        c.beginPath();
        c.moveTo(-0.7, 0.2);
        c.bezierCurveTo(-0.4, -0.5, -0.05, 0.6, 0.3, 0);
        c.quadraticCurveTo(0.5, -0.3, 0.68, -0.15);
        paint(c, null, "#6fd08a", 0.2);
        ell(c, 0.62, -0.2, 0.05, 0.05);
        paint(c, "#fff", INK, 0.03);
        return;
      case "krill":
      case "shrimp": {
        const a = id === "krill" ? "#ff9a8a" : "#ffb3d8";
        c.beginPath();
        c.arc(0, 0.08, 0.36, Math.PI * 0.85, Math.PI * 2.05);
        paint(c, null, INK, 0.34);
        c.beginPath();
        c.arc(0, 0.08, 0.36, Math.PI * 0.85, Math.PI * 2.05);
        paint(c, null, a, 0.24);
        for (let i = 0; i < 4; i++) {
          const q = Math.PI * (1.1 + i * 0.2);
          c.beginPath();
          c.moveTo(Math.cos(q) * 0.25, 0.08 + Math.sin(q) * 0.25);
          c.lineTo(Math.cos(q) * 0.47, 0.08 + Math.sin(q) * 0.47);
          paint(c, null, "rgba(120,30,40,0.5)", 0.04);
        }
        ell(c, 0.36, 0, 0.05, 0.05);
        c.fillStyle = INK;
        c.fill();
        c.beginPath();
        c.moveTo(0.42, -0.02);
        c.quadraticCurveTo(0.7, -0.4, 0.4, -0.62);
        paint(c, null, INK, 0.035);
        return;
      }
      case "squid":
        c.beginPath();
        for (let i = 0; i < 5; i++) {
          const x = -0.24 + i * 0.12;
          c.moveTo(x, 0.1);
          c.quadraticCurveTo(x + Math.sin(t2 * 5 + i) * 0.1, 0.4, x * 1.3, 0.62);
        }
        paint(c, null, INK, 0.12);
        c.beginPath();
        for (let i = 0; i < 5; i++) {
          const x = -0.24 + i * 0.12;
          c.moveTo(x, 0.1);
          c.quadraticCurveTo(x + Math.sin(t2 * 5 + i) * 0.1, 0.4, x * 1.3, 0.62);
        }
        paint(c, null, "#c86ad8", 0.06);
        poly(c, [
          [
            -0.42,
            -0.35
          ],
          [
            0,
            -0.75
          ],
          [
            0.42,
            -0.35
          ]
        ]);
        paint(c, "#a848c0");
        c.beginPath();
        c.roundRect(-0.27, -0.6, 0.54, 0.8, 0.25);
        paint(c, "#d987e6");
        eyes(c, 0, 0, 0.12, 0.08, 1.5, "", t2);
        return;
      case "boot":
        c.beginPath();
        c.moveTo(-0.3, -0.6);
        c.lineTo(0.12, -0.6);
        c.lineTo(0.12, 0.05);
        c.quadraticCurveTo(0.6, 0.1, 0.55, 0.5);
        c.lineTo(-0.3, 0.5);
        c.closePath();
        paint(c, "#8a5a34");
        c.beginPath();
        c.rect(-0.34, 0.42, 0.92, 0.13);
        paint(c, "#4a2c1a");
        c.beginPath();
        c.rect(-0.34, -0.66, 0.5, 0.15);
        paint(c, "#c08a5a");
        return;
      case "lantern":
        c.beginPath();
        c.moveTo(0.05, -0.28);
        c.quadraticCurveTo(0.35, -0.85, 0.6, -0.45);
        paint(c, null, INK, 0.05);
        ell(c, 0.6, -0.42, 0.13, 0.13);
        paint(c, "#a8ffe0");
        fish("#4a5aa8", "#7f8ee0", "#2f3a7c", {
          w: 0.52,
          h: 0.4,
          dorsal: 0
        });
        return;
      case "jelly":
        c.beginPath();
        for (let i = 0; i < 4; i++) {
          const x = -0.27 + i * 0.18;
          c.moveTo(x, 0);
          c.bezierCurveTo(x + 0.12, 0.2, x - 0.12, 0.4, x + Math.sin(t2 * 4 + i) * 0.08, 0.65);
        }
        paint(c, null, "#ff9ae0", 0.07);
        c.beginPath();
        c.arc(0, -0.05, 0.45, Math.PI, 0);
        c.quadraticCurveTo(0.3, 0.12, 0.15, 0);
        c.quadraticCurveTo(0, 0.12, -0.15, 0);
        c.quadraticCurveTo(-0.3, 0.12, -0.45, -0.05);
        paint(c, "#ffc2f0");
        eyes(c, 0, -0.2, 0.13, 0.065, 1.5, "", t2);
        return;
      case "starfish":
        star(c, 0, 0.02, 0.62, 5, 0.52);
        paint(c, "#ff8a5a");
        eyes(c, 0, -0.03, 0.11, 0.07, 1.5, "", t2);
        return;
      case "bottle":
        c.save();
        c.rotate(0.5);
        c.beginPath();
        c.roundRect(-0.22, -0.28, 0.44, 0.85, 0.12);
        paint(c, "#8fe0b0");
        c.beginPath();
        c.rect(-0.1, -0.52, 0.2, 0.25);
        paint(c, "#8fe0b0");
        c.beginPath();
        c.rect(-0.12, -0.66, 0.24, 0.16);
        paint(c, "#c08a5a");
        c.beginPath();
        c.roundRect(-0.13, -0.12, 0.26, 0.5, 0.06);
        paint(c, "#fff3d6", INK, 0.03);
        c.restore();
        return;
      case "seahorse":
        c.beginPath();
        c.moveTo(0.02, -0.35);
        c.bezierCurveTo(-0.35, 0, 0.35, 0.2, 0.05, 0.5);
        c.quadraticCurveTo(-0.2, 0.7, -0.25, 0.42);
        paint(c, null, INK, 0.33);
        c.beginPath();
        c.moveTo(0.02, -0.35);
        c.bezierCurveTo(-0.35, 0, 0.35, 0.2, 0.05, 0.5);
        c.quadraticCurveTo(-0.2, 0.7, -0.25, 0.42);
        paint(c, null, "#ffd05a", 0.23);
        poly(c, [
          [
            0.05,
            -0.5
          ],
          [
            0.48,
            -0.36
          ],
          [
            0.05,
            -0.26
          ]
        ]);
        paint(c, "#ffd05a");
        ell(c, 0, -0.42, 0.2, 0.18);
        paint(c, "#ffd05a");
        ell(c, 0.05, -0.45, 0.05, 0.05);
        c.fillStyle = INK;
        c.fill();
        return;
      case "pearl":
        c.beginPath();
        c.arc(0, 0.08, 0.6, 0, Math.PI);
        c.closePath();
        paint(c, "#c08ae0");
        c.beginPath();
        c.arc(0, 0, 0.6, Math.PI * 1.02, Math.PI * 1.98);
        c.closePath();
        paint(c, "#e0b0f4");
        ell(c, 0, 0.05, 0.2, 0.2);
        paint(c, "#fff");
        ell(c, -0.06, -0.02, 0.06, 0.05);
        paint(c, "#ffd8f4", null);
        return;
      case "puffer":
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * T;
          poly(c, [
            [
              Math.cos(a - 0.12) * 0.42,
              Math.sin(a - 0.12) * 0.42
            ],
            [
              Math.cos(a) * 0.64,
              Math.sin(a) * 0.64
            ],
            [
              Math.cos(a + 0.12) * 0.42,
              Math.sin(a + 0.12) * 0.42
            ]
          ]);
          paint(c, "#d89a3a", INK, 0.035);
        }
        ell(c, 0, 0, 0.46, 0.44);
        paint(c, "#ffd87a");
        eyes(c, 0, -0.1, 0.18, 0.09, 1.5, "scared", t2);
        ell(c, 0, 0.14, 0.08, 0.06);
        paint(c, "#ff8a7a");
        return;
      case "crab":
        for (const s2 of [
          -1,
          1
        ]) {
          for (let i = 0; i < 3; i++) {
            c.beginPath();
            c.moveTo(s2 * 0.3, 0.12 + i * 0.08);
            c.lineTo(s2 * (0.6 - i * 0.05), 0.2 + i * 0.16);
            paint(c, null, INK, 0.08);
          }
          c.beginPath();
          c.arc(s2 * 0.56, -0.3, 0.2, s2 > 0 ? -0.9 : Math.PI + 0.9 - 5, s2 > 0 ? 4.1 : 4.1);
          c.closePath();
          paint(c, "#ff5a4a");
        }
        ell(c, 0, 0.1, 0.42, 0.3);
        paint(c, "#ff5a4a");
        eyes(c, 0, -0.16, 0.13, 0.08, 1.5, "", t2);
        return;
      default:
        return fish("#8fd0ff", "#fff", "#4a90c8");
    }
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/core/floe.js
  var S3 = Math.sqrt(3);
  var hexCenter = (q, r) => ({
    x: HEX * S3 * (q + r / 2),
    y: HEX * 1.5 * r
  });
  function hexAt(x, y) {
    const q = (S3 / 3 * x - y / 3) / HEX, r = 2 / 3 * y / HEX, s2 = -q - r;
    let rq = Math.round(q), rr = Math.round(r);
    const rs = Math.round(s2), dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs - s2);
    if (dq > dr && dq > ds) rq = -rr - rs;
    else if (dr > ds) rr = -rq - rs;
    return {
      q: rq,
      r: rr
    };
  }
  var key = (q, r) => (q + 64) * 128 + (r + 64);
  var DIRS = [
    [
      1,
      0
    ],
    [
      1,
      -1
    ],
    [
      0,
      -1
    ],
    [
      -1,
      0
    ],
    [
      -1,
      1
    ],
    [
      0,
      1
    ]
  ];
  var inside = {
    full: () => true,
    ring: (x, y) => Math.hypot(x, y * 0.9) > 0.95,
    waist: (x, y) => Math.abs(y) > 1.5 || Math.abs(x) < 2.35,
    bays: (x, y, k) => Math.hypot(Math.abs(x) - 4.1 * k, y) > 1.45,
    corner: (x, y, k) => Math.abs(x) / (4.4 * k) + Math.abs(y) / (5.6 * k) < 1.28
  };
  function createFloe(shape = "full", scale = 1) {
    const map = /* @__PURE__ */ new Map(), tiles = [];
    const rx = FLOE.rx * scale, ry = FLOE.ry * scale;
    for (let r = -9; r <= 9; r++) for (let q = -14; q <= 14; q++) {
      const { x, y } = hexCenter(q, r);
      if ((Math.abs(x) / rx) ** 2.5 + (Math.abs(y) / ry) ** 2.5 > 1 || !inside[shape](x, y, scale)) continue;
      const tile2 = {
        q,
        r,
        x,
        y,
        hp: 2,
        warn: false,
        sink: 0,
        id: tiles.length
      };
      tiles.push(tile2);
      map.set(key(q, r), tile2);
    }
    const at = (x, y) => {
      const h = hexAt(x, y), tl = map.get(key(h.q, h.r));
      return tl && tl.hp > 0 ? tl : null;
    };
    const near = (tl) => DIRS.map(([dq, dr]) => map.get(key(tl.q + dq, tl.r + dr)));
    return {
      tiles,
      rx,
      ry,
      at,
      near,
      shape,
      scale,
      alive: () => tiles.filter((tl) => tl.hp > 0),
      // plates at the edge first: open sides, then distance to the middle
      edge() {
        return tiles.filter((tl) => tl.hp > 0).map((tl) => ({
          tl,
          v: near(tl).filter((n) => !n || n.hp <= 0).length * 0.8 + Math.hypot(tl.x / rx, tl.y / ry) * 4
        })).sort((a, b) => b.v - a.v || a.tl.id - b.tl.id).map((e) => e.tl);
      },
      hurt(tl, n = 1) {
        if (tl.hp <= 0) return false;
        tl.hp = Math.max(0, tl.hp - n);
        if (tl.hp === 0) tl.warn = false;
        return tl.hp === 0;
      },
      repair(n = 99) {
        let k = 0;
        for (const tl of [
          ...tiles
        ].sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))) {
          if (k >= n) break;
          if (tl.hp < 2) {
            tl.hp = 2;
            tl.warn = false;
            tl.sink = 0;
            k++;
          }
        }
        return k;
      },
      // how far from the water: walks outwards
      margin(x, y) {
        let m = 9;
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * 6.2832;
          let d = 0;
          while (d < m && at(x + Math.cos(a) * d, y + Math.sin(a) * d)) d += 0.3;
          m = Math.min(m, d);
        }
        return m;
      },
      copy() {
        const f = createFloe(shape, scale);
        f.tiles.forEach((tl, i) => {
          tl.hp = tiles[i].hp;
          tl.warn = tiles[i].warn;
        });
        return f;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/render/renderer.js
  var T2 = Math.PI * 2;
  var clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function createRenderer(canvas, { reducedMotion = false } = {}) {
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
    let quality = "high", look = {}, noText = false, zoom = 1, sprites = {}, worldKey = "";
    let fit = {
      x: 9.1,
      y: 12.2
    }, fitFor = null;
    const wake = [], ripples = [];
    const anim = /* @__PURE__ */ new Map();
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
      frame();
      sprites = {};
    }
    function frame() {
      const { w, h } = size, turned = w > h * 1.05, top = turned ? Math.min(58, h * 0.16) : 112, bottom = turned ? 14 : 74, side = turned ? 70 : 8;
      const aw = w - side * 2, ah = h - top - bottom, nx = turned ? fit.y : fit.x, ny = turned ? fit.x : fit.y;
      size.s = clamp(Math.min(aw / nx, ah / ny), 13, 104) * zoom;
      size.turned = turned;
      size.cx = w / 2;
      size.cy = top + ah / 2;
    }
    const toScreen = (x, y) => size.turned ? {
      x: size.cx + y * size.s,
      y: size.cy - x * size.s
    } : {
      x: size.cx + x * size.s,
      y: size.cy + y * size.s
    };
    const toWorld = (sx, sy) => size.turned ? {
      x: -(sy - size.cy) / size.s,
      y: (sx - size.cx) / size.s
    } : {
      x: (sx - size.cx) / size.s,
      y: (sy - size.cy) / size.s
    };
    const ang = (a) => size.turned ? a - Math.PI / 2 : a;
    const at = (x, y, fn, k = 1) => {
      const p = toScreen(x, y);
      c.save();
      c.translate(p.x, p.y);
      c.scale(size.s * k, size.s * k);
      fn();
      c.restore();
    };
    const hexPath = (g, r, rot = size.turned ? 0 : Math.PI / 6) => {
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = rot + i * Math.PI / 3;
        g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.closePath();
    };
    function plate(key2, W) {
      const id = `${worldKey}${key2}`;
      if (sprites[id]) return sprites[id];
      const px = Math.ceil(HEX * 2.5 * size.s * size.dpr), cv = document.createElement("canvas");
      cv.width = px;
      cv.height = Math.ceil(px * 1.35);
      const g = cv.getContext("2d"), k = size.s * size.dpr, R = HEX * 1.005;
      g.translate(px / 2, px / 2);
      g.scale(k, k);
      g.lineJoin = "round";
      if (key2 === "side") {
        g.translate(0, 0.32);
        hexPath(g, R);
        g.fillStyle = W.deep;
        g.fill();
        g.strokeStyle = W.deep;
        g.lineWidth = 0.1;
        g.stroke();
        g.translate(0, -0.14);
        hexPath(g, R);
        g.fillStyle = W.side;
        g.fill();
        g.strokeStyle = W.side;
        g.lineWidth = 0.1;
        g.stroke();
      } else {
        hexPath(g, R);
        g.fillStyle = key2 === "warn" ? "#ffb0a0" : W.top;
        g.fill();
        g.strokeStyle = key2 === "warn" ? "#ff5a4a" : W.shade;
        g.lineWidth = 0.07;
        g.stroke();
        hexPath(g, R * 0.8);
        g.fillStyle = key2 === "warn" ? "#ffd0c4" : "rgba(255,255,255,0.55)";
        g.fill();
        if (key2 === "crack") {
          g.strokeStyle = W.crack;
          g.lineWidth = 0.06;
          g.lineCap = "round";
          g.beginPath();
          for (const p of [
            [
              [
                -0.42,
                -0.1
              ],
              [
                -0.14,
                0.04
              ],
              [
                0.02,
                -0.18
              ],
              [
                0.34,
                -0.3
              ]
            ],
            [
              [
                -0.14,
                0.04
              ],
              [
                -0.06,
                0.32
              ],
              [
                0.12,
                0.5
              ]
            ],
            [
              [
                0.02,
                -0.18
              ],
              [
                0.2,
                0.08
              ],
              [
                0.46,
                0.14
              ]
            ]
          ]) p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
          g.stroke();
        }
      }
      return sprites[id] = cv;
    }
    const stamp = (cv, x, y) => {
      const p = toScreen(x, y), w = cv.width / size.dpr, h = cv.height / size.dpr;
      c.drawImage(cv, p.x - w / 2, p.y - w / 2, w, h);
    };
    function water(W, time, ox = 0) {
      const g = c.createLinearGradient(0, 0, 0, size.h);
      g.addColorStop(0, W.sky[0]);
      g.addColorStop(1, W.sky[1]);
      c.fillStyle = g;
      c.fillRect(-40, -40, size.w + 80, size.h + 80);
      const u = Math.max(26, Math.min(size.w, size.h) / 11), low = quality === "low";
      if (worldKey === "aurora" && !low) {
        c.globalCompositeOperation = "lighter";
        for (let i = 0; i < 3; i++) {
          const y = size.h * (0.12 + i * 0.34) + Math.sin(time * 0.4 + i * 2) * 26;
          const gg = c.createLinearGradient(0, y - u * 2, 0, y + u * 2);
          const col = [
            "rgba(60,255,190,",
            "rgba(150,90,255,",
            "rgba(50,200,255,"
          ][i];
          gg.addColorStop(0, col + "0)");
          gg.addColorStop(0.5, col + "0.3)");
          gg.addColorStop(1, col + "0)");
          c.fillStyle = gg;
          c.beginPath();
          c.moveTo(-80, y - u * 2);
          for (let x = -80; x <= size.w + 120; x += 40) c.lineTo(x, y - u * 1.6 + Math.sin(x * 0.012 + time * 0.7 + i) * u * 0.8);
          for (let x = size.w + 120; x >= -80; x -= 40) c.lineTo(x, y + u * 1.6 + Math.sin(x * 0.012 + time * 0.7 + i) * u * 0.8);
          c.fill();
        }
        c.globalCompositeOperation = "source-over";
      }
      c.strokeStyle = W.line;
      c.lineCap = "round";
      c.lineWidth = Math.max(2, u * 0.075);
      const n = low ? 14 : 30;
      for (let i = 0; i < n; i++) {
        const x = (i * 137.5 + time * (6 + i % 5 * 3) + ox) % (size.w + 120) - 60, y = (i * 83.7 + i % 7 * 31) % size.h + Math.sin(time * 1.3 + i) * 5, l = u * (0.35 + i % 4 * 0.16);
        c.globalAlpha = 0.16 + 0.14 * Math.sin(time * 1.7 + i * 1.9) ** 2;
        c.beginPath();
        c.moveTo(x - l, y);
        c.quadraticCurveTo(x - l / 2, y - l * 0.45, x, y);
        c.quadraticCurveTo(x + l / 2, y + l * 0.45, x + l, y);
        c.stroke();
      }
      c.globalAlpha = 1;
      if (!low) for (let i = 0; i < 7; i++) {
        const x = (i * 211 + time * (9 + i * 2)) % (size.w + 160) - 80, y = (i * 157.3 + 60) % size.h + Math.sin(time + i * 2) * 6, r = u * (0.24 + i % 3 * 0.13);
        c.save();
        c.translate(x, y);
        c.rotate(i + Math.sin(time * 0.5 + i) * 0.2);
        poly(c, [
          [
            -r,
            r * 0.2
          ],
          [
            -r * 0.4,
            -r * 0.7
          ],
          [
            r * 0.6,
            -r * 0.6
          ],
          [
            r,
            r * 0.3
          ],
          [
            r * 0.1,
            r * 0.7
          ]
        ]);
        c.fillStyle = W.side;
        c.globalAlpha = 0.55;
        c.translate(0, r * 0.25);
        c.fill();
        c.translate(0, -r * 0.25);
        c.globalAlpha = 0.85;
        c.fillStyle = W.top;
        c.fill();
        c.restore();
      }
      c.globalAlpha = 1;
      if (worldKey === "storm" && !low && !reducedMotion) {
        c.strokeStyle = "rgba(230,245,255,0.35)";
        c.lineWidth = 1.5;
        c.beginPath();
        for (let i = 0; i < 46; i++) {
          const x = (i * 97 + time * 210) % (size.w + 60) - 30, y = (i * 61 + time * 620) % (size.h + 60) - 30;
          c.moveTo(x, y);
          c.lineTo(x - 7, y - 20);
        }
        c.stroke();
      }
      if (worldKey === "fire" && !low) for (let i = 0; i < 18; i++) {
        const x = (i * 79 + Math.sin(time * 0.9 + i) * 20) % size.w, y = size.h - (i * 113 + time * (34 + i % 5 * 9)) % (size.h + 30);
        c.globalAlpha = 0.5;
        c.fillStyle = i % 2 ? "#ffe08a" : "#ffb05a";
        ell(c, x, y, 2.4, 2.4);
        c.fill();
      }
      c.globalAlpha = 1;
    }
    function arrow(x, y, a, d, color, pulse, wide = 0.3) {
      at(x, y, () => {
        c.rotate(ang(a));
        c.globalAlpha = 0.9;
        const l = Math.max(0.75, d), w = wide, h = w * 1.75;
        const g = c.createLinearGradient(0.3, 0, l, 0);
        g.addColorStop(0, color + "00");
        g.addColorStop(0.35, color + "cc");
        g.addColorStop(1, color);
        c.beginPath();
        c.moveTo(0.35, -w * 0.6);
        c.lineTo(l - h * 0.7, -w * 0.75);
        c.lineTo(l - h * 0.8, -h);
        c.lineTo(l + pulse * 0.12, 0);
        c.lineTo(l - h * 0.8, h);
        c.lineTo(l - h * 0.7, w * 0.75);
        c.lineTo(0.35, w * 0.6);
        c.closePath();
        c.fillStyle = g;
        c.fill();
        c.strokeStyle = "rgba(255,255,255,0.75)";
        c.lineWidth = 0.05;
        c.beginPath();
        c.moveTo(l - h * 0.8, -h);
        c.lineTo(l + pulse * 0.12, 0);
        c.lineTo(l - h * 0.8, h);
        c.stroke();
        c.globalAlpha = 1;
      });
    }
    const run2 = (v) => v * v / 15.2;
    function aimLine(aim, time) {
      const { pre, power } = aim;
      c.save();
      c.lineCap = "round";
      const pts = pre.path.map(([x, y]) => toScreen(x, y));
      for (const [w, col] of [
        [
          0.31,
          "rgba(18,38,74,0.75)"
        ],
        [
          0.18,
          pre.wet ? "#ff5a4a" : "#ffd23f"
        ]
      ]) {
        c.strokeStyle = col;
        c.lineWidth = w * size.s;
        c.setLineDash([
          0.02,
          0.42 * size.s
        ]);
        c.lineDashOffset = -time * size.s * 1.6;
        c.beginPath();
        pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y));
        c.stroke();
      }
      c.setLineDash([]);
      c.restore();
      const [ex, ey] = pre.end;
      at(ex, ey, () => {
        ell(c, 0, 0, 0.47, 0.47);
        paint(c, pre.wet ? "rgba(255,90,74,0.45)" : "rgba(255,255,255,0.4)", pre.wet ? "#ff5a4a" : "#ffd23f", 0.07);
        if (pre.wet) {
          c.beginPath();
          c.moveTo(-0.2, -0.2);
          c.lineTo(0.2, 0.2);
          c.moveTo(0.2, -0.2);
          c.lineTo(-0.2, 0.2);
          paint(c, null, "#fff", 0.1);
        }
      });
      if (pre.hit) arrow(pre.hit.x, pre.hit.y, pre.hit.a, pre.hit.r + pre.hit.d, "#1fc6ff", 0, 0.24);
      const [px, py] = pre.path[0];
      at(px, py, () => {
        c.beginPath();
        c.arc(0, 0.05, 0.8, 0, T2);
        paint(c, null, "rgba(18,38,74,0.35)", 0.17);
        c.beginPath();
        c.arc(0, 0.05, 0.8, -Math.PI / 2, -Math.PI / 2 + T2 * power);
        paint(c, null, power > 0.85 ? "#ff5a4a" : "#ffd23f", 0.12);
      });
    }
    const bump = (id, k = 1) => anim.set(id, {
      sq: k
    });
    function figure(b, run, time, dt) {
      const v = Math.hypot(b.vx, b.vy), q = anim.get(b.id), k = q ? q.sq : 0;
      if (q) {
        q.sq *= Math.pow(8e-4, dt);
        if (q.sq < 0.02) anim.delete(b.id);
      }
      const f = ang(v > 1.2 ? Math.atan2(b.vy, b.vx) : b.face);
      const drop = run.phase === "intro" ? Math.max(0, 1 - run.phaseT / 0.5 + b.id % 5 * 0.12) : 0;
      at(b.x, b.y, () => {
        shadow(c, b.r * (1 - drop * 0.3), 0.24 * (1 - drop * 0.6));
        c.translate(0, -0.12 - drop * drop * 7);
        if (b.kind === "pip") {
          const near = run.phase === "aim" && run.foes.some((o) => o.on && o.aim && Math.hypot(o.x - b.x, o.y - b.y) < 1.9);
          if (v > 2.2) drawPipSlide(c, {
            look,
            a: f,
            t: time,
            v
          });
          else drawPip(c, {
            look,
            f,
            t: time,
            squash: k * Math.sin(k * 9),
            mood: run.phase === "clear" ? "happy" : near ? "scared" : "",
            wave: run.phase === "clear"
          });
          return;
        }
        const sq = k * Math.sin(k * 9) * 0.3, tilt = v > 1 ? clamp(Math.cos(f) * v * 0.03, -0.3, 0.3) : 0, big = b.r / FOES[b.kind].r;
        c.rotate(tilt);
        c.scale(big * (1 + sq), big * (1 - sq));
        if (b.kind === "walrus") c.translate(0, 0.05);
        DRAW[b.kind](c, {
          f,
          t: time + b.id * 1.7,
          v,
          mood: b.cold ? "sleepy" : run.phase === "slide" && v > 2 ? "scared" : b.aim ? "angry" : "",
          lit: b.lit,
          load: b.aim && b.aim.throw
        });
        if (b.cold) {
          c.globalAlpha = 0.5;
          c.beginPath();
          c.roundRect(-0.55, -0.8, 1.1, 1.3, 0.2);
          paint(c, "#a8e6ff", "#fff", 0.05);
          c.globalAlpha = 1;
        }
      });
    }
    function drawParticles(P) {
      const s2 = size.s;
      for (const p of P.pool) {
        if (!p.on) continue;
        const u = p.age / p.life, q = toScreen(p.x, p.y);
        c.globalAlpha = p.kind === "smoke" ? 0.55 * (1 - u) : Math.min(1, (1 - u) * 2.2);
        c.fillStyle = p.color;
        if (p.kind === "ring") {
          c.strokeStyle = p.color;
          c.lineWidth = s2 * 0.12 * (1 - u);
          c.beginPath();
          c.arc(q.x, q.y, Math.max(0.1, s2 * p.size * (0.3 + u * 0.7)), 0, T2);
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
          c.arc(q.x, q.y, Math.max(0.1, s2 * p.size * (p.kind === "smoke" ? 0.6 + u : 1 - u * 0.6)), 0, T2);
          c.fill();
        }
      }
      c.globalAlpha = 1;
      if (noText) return;
      c.textAlign = "center";
      c.lineJoin = "round";
      for (const x of P.texts) {
        const u = x.age / x.life, q = toScreen(x.x, x.y), z = Math.max(15, s2 * x.size) * (u < 0.15 ? 0.6 + u * 2.7 : 1);
        c.globalAlpha = Math.min(1, (1 - u) * 3);
        c.font = `${z}px 'Lilita One', sans-serif`;
        c.lineWidth = z * 0.22;
        c.strokeStyle = INK;
        c.strokeText(x.str, clamp(q.x, 40, size.w - 40), q.y);
        c.fillStyle = x.color;
        c.fillText(x.str, clamp(q.x, 40, size.w - 40), q.y);
      }
      c.globalAlpha = 1;
    }
    function floe(F, W, time, intro = 1) {
      const list2 = [
        ...F.tiles
      ].sort((a, b) => toScreen(a.x, a.y).y - toScreen(b.x, b.y).y);
      const bob = Math.sin(time * 1.1) * 0.03, side = plate("side", W), blink = 0.5 + 0.5 * Math.sin(time * 5);
      const rw = (size.turned ? F.ry : F.rx) * size.s * 1.5, rh = (size.turned ? F.rx : F.ry) * size.s * 1.42;
      c.save();
      c.translate(size.cx, size.cy + size.s * 0.3);
      c.scale(rw, rh);
      const halo = c.createRadialGradient(0, 0, 0.45, 0, 0, 1);
      halo.addColorStop(0, W.line + "88");
      halo.addColorStop(0.55, W.line + "44");
      halo.addColorStop(1, W.line + "00");
      c.fillStyle = halo;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
      c.save();
      c.translate(0, bob * size.s);
      for (const tl of list2) {
        if (tl.hp > 0) stamp(side, tl.x, tl.y);
      }
      for (const tl of list2) {
        if (tl.hp <= 0) {
          if (tl.sink < 1 && tl.sink !== 0) {
            c.globalAlpha = 1 - tl.sink;
            const p = toScreen(tl.x, tl.y);
            c.save();
            c.translate(p.x, p.y + tl.sink * size.s * 0.4);
            c.scale(1 - tl.sink * 0.5, 1 - tl.sink * 0.5);
            c.translate(-p.x, -p.y);
            stamp(plate("crack", W), tl.x, tl.y);
            c.restore();
            c.globalAlpha = 1;
          }
          continue;
        }
        stamp(plate(tl.hp < 2 ? "crack" : "top", W), tl.x, tl.y);
        if (tl.warn) {
          c.globalAlpha = 0.45 + blink * 0.4;
          stamp(plate("warn", W), tl.x, tl.y);
          c.globalAlpha = 1;
        }
      }
      c.restore();
      return intro;
    }
    const wOf = (level) => WORLDS[Math.floor((level - 1) / LEVELS_PER_WORLD) % WORLDS.length];
    let lastTime = 0;
    function render(run, o) {
      const { time, particles, shake, flash, aim } = o, dt = clamp(time - lastTime, 0, 0.05);
      lastTime = time;
      worldKey = wOf(run.level);
      const W = WORLD[worldKey];
      if (fitFor !== run.floe) {
        fitFor = run.floe;
        let x = 0, y = 0;
        for (const tl of run.floe.tiles) {
          x = Math.max(x, Math.abs(tl.x));
          y = Math.max(y, Math.abs(tl.y));
        }
        fit = {
          x: 2 * x + 1.5,
          y: 2 * y + 1.9
        };
        frame();
        sprites = {};
      }
      c.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      water(W, time);
      if (shake) c.translate(shake.x * size.s * 0.3, shake.y * size.s * 0.3);
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.age += dt;
        if (r.age > 1.2) {
          ripples.splice(i, 1);
          continue;
        }
        for (let k = 0; k < 3; k++) {
          const u = r.age / 1.2 - k * 0.16;
          if (u <= 0) continue;
          const p = toScreen(r.x, r.y);
          c.strokeStyle = "#fff";
          c.globalAlpha = 0.7 * (1 - u);
          c.lineWidth = size.s * 0.08;
          ell(c, p.x, p.y, size.s * r.r * u * 1.6, size.s * r.r * u * 1.1);
          c.stroke();
        }
        c.globalAlpha = 1;
      }
      for (const tl of run.floe.tiles) if (tl.hp <= 0 && tl.sink < 1 && !tl.sunk) {
        tl.sink = Math.min(1, (tl.sink || 0.01) + dt * 1.8);
        if (tl.sink >= 1) tl.sunk = true;
      }
      const pop = run.phase === "intro" ? Math.min(1, run.phaseT / 0.35) : 1;
      if (pop < 1) {
        c.save();
        c.translate(size.cx, size.cy);
        c.scale(0.7 + pop * 0.3, 0.7 + pop * 0.3);
        c.translate(-size.cx, -size.cy);
        c.globalAlpha = pop;
      }
      floe(run.floe, W, time);
      if (pop < 1) c.restore();
      for (let i = wake.length - 1; i >= 0; i--) {
        const w = wake[i];
        w.age += dt;
        if (w.age > 0.9) {
          wake.splice(i, 1);
          continue;
        }
        const p = toScreen(w.x, w.y);
        c.globalAlpha = 0.75 * (1 - w.age / 0.9);
        c.fillStyle = w.color;
        ell(c, p.x, p.y, size.s * w.r * (1 - w.age * 0.5), size.s * w.r * (1 - w.age * 0.5));
        c.fill();
      }
      c.globalAlpha = 1;
      if (run.phase === "slide" && Math.hypot(run.pip.vx, run.pip.vy) > 1.5 && run.pip.on && dt) {
        const cols = TRAILS[look.trail] || TRAILS.snow;
        wake.push({
          x: run.pip.x,
          y: run.pip.y,
          r: 0.24,
          age: 0,
          color: cols[(wake.length + (time * 20 | 0)) % cols.length]
        });
        if (wake.length > 90) wake.shift();
      }
      for (const f of run.fish) if (f.on) at(f.x, f.y, () => {
        ell(c, 0, 0, 0.42, 0.36);
        c.fillStyle = "rgba(60,140,210,0.35)";
        c.fill();
        c.translate(0, Math.sin(time * 3 + f.id) * 0.05);
        c.rotate(-0.25);
        c.scale(0.62, 0.62);
        drawCatch(c, f.item, time);
      });
      const pulse = 0.5 + 0.5 * Math.sin(time * 6);
      if (run.phase === "aim" || run.phase === "slide") {
        if (run.narwhal) {
          const { x, y, a } = run.narwhal;
          at(x, y, () => {
            c.rotate(ang(a));
            c.globalAlpha = 0.28 + pulse * 0.2;
            c.fillStyle = "#7a4ae0";
            c.fillRect(-8, -NARWHAL.width, 16, NARWHAL.width * 2);
            c.globalAlpha = 0.9;
            c.setLineDash([
              0.4,
              0.3
            ]);
            c.lineDashOffset = -time * 2;
            c.strokeStyle = "#fff";
            c.lineWidth = 0.09;
            c.beginPath();
            c.moveTo(-8, 0);
            c.lineTo(8, 0);
            c.stroke();
            c.setLineDash([]);
            c.globalAlpha = 1;
          });
          const e = Math.min(run.floe.ry, 5) * 1.12;
          at(x - Math.cos(a) * e, y - Math.sin(a) * e, () => drawHorn(c, time));
        }
        for (const f of run.foes) if (f.on && f.aim) arrow(f.x, f.y, f.aim.a, f.aim.throw ? 3.4 : f.r + Math.min(4.4, run2(f.aim.v)), f.aim.throw ? "#7a4ae0" : "#ff4a3a", pulse, f.boss ? 0.5 : 0.3);
      }
      if (aim) aimLine(aim, time);
      else if (run.phase === "aim") at(run.pip.x, run.pip.y, () => {
        c.beginPath();
        c.arc(0, 0.05, 0.72 + pulse * 0.1, 0, T2);
        paint(c, null, run.flicks > 1 ? "#ff7ae0" : "#ffd23f", 0.08);
      });
      const list2 = [
        run.pip,
        ...run.foes,
        ...run.blocks,
        ...run.balls
      ].filter((b) => b.on).sort((a, b) => toScreen(a.x, a.y).y - toScreen(b.x, b.y).y);
      for (const b of list2) {
        if (b.kind === "block") at(b.x, b.y, () => {
          shadow(c, b.r);
          c.translate(0, -0.08);
          drawBlock(c, b.hp);
        });
        else if (b.kind === "ball") at(b.x, b.y, () => {
          shadow(c, b.r);
          c.translate(0, -0.2);
          ell(c, 0, 0, b.r, b.r);
          paint(c, "#fff");
        });
        else figure(b, run, time, dt);
      }
      drawParticles(particles);
      if (flash > 0.01) {
        c.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
        c.fillStyle = `rgba(255,255,255,${flash})`;
        c.fillRect(0, 0, size.w, size.h);
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
    }
    let show = null;
    function title(time) {
      worldKey = "pack";
      const W = WORLD.pack;
      c.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      water(W, time);
      if (!show) show = createFloe("full", 0.74);
      const wide = size.w > size.h * 1.05, keep = {
        ...size
      };
      size.turned = false;
      size.s = wide ? Math.min(size.h / 7.6, size.w / 14) : Math.min(size.w / 7, size.h / 14);
      size.cx = wide ? size.w * 0.29 : size.w / 2;
      size.cy = size.h * (wide ? 0.6 : 0.5);
      if (Math.abs((sprites.titleS || 0) - size.s) > 0.01) {
        sprites = {
          titleS: size.s
        };
      }
      for (const tl of show.tiles) if (tl.y > 1.9 || tl.y < -1.9) tl.hp = 0;
      floe(show, W, time);
      const u = time % 5 / 5, x = u < 0.4 ? 4.6 - u * 8 : u < 0.62 ? 1.4 : 1.4 + (u - 0.62) * 26;
      if (x < 3.4 || u < 0.3) at(Math.min(x, 6), 1.05, () => {
        shadow(c, 0.5);
        c.scale(1.35, 1.35);
        DRAW.seal(c, {
          f: u < 0.62 ? Math.PI : Math.PI,
          t: time,
          v: u < 0.4 || u > 0.62 ? 4 : 0,
          mood: u > 0.6 ? "scared" : "angry"
        });
      });
      at(-2.05, -0.95, () => {
        shadow(c, 0.42);
        c.scale(1.05, 1.05);
        DRAW.puffin(c, {
          f: 0.3,
          t: time,
          mood: "angry"
        });
      });
      at(0.15, 0.8, () => {
        shadow(c, 1);
        c.translate(0, -0.55);
        c.scale(2.5, 2.5);
        if (u > 0.55 && u < 0.72) c.translate((u - 0.55) * 1.2, 0);
        drawPip(c, {
          look,
          f: 0.35,
          t: time,
          mood: u > 0.64 ? "happy" : "",
          wave: u > 0.66 && u < 0.95
        });
      });
      Object.assign(size, {
        s: keep.s,
        cx: keep.cx,
        cy: keep.cy,
        turned: keep.turned
      });
      c.setTransform(1, 0, 0, 1, 0, 0);
    }
    function onCanvas(cv, draw, unit = 1.75, cy = 0.62) {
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
    }
    const FOE_ICON = (g, kind) => {
      const k = kind === "walrus" ? 0.62 : 1.05;
      g.scale(k, k);
      DRAW[kind](g, {
        f: 0.4,
        t: 1,
        mood: "angry",
        load: kind === "snowman"
      });
    };
    function icon(kind) {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 120;
      const g = cv.getContext("2d");
      g.translate(60, 68);
      g.scale(64, 64);
      if (DRAW[kind]) FOE_ICON(g, kind);
      else if (kind === "narwhal") drawHorn(g, 0);
      else if (kind === "block") drawBlock(g, 2);
      return cv;
    }
    return {
      size,
      resize,
      render,
      title,
      toScreen,
      toWorld,
      ang,
      bump,
      icon,
      splash(x, y, r = 1) {
        ripples.push({
          x,
          y,
          r,
          age: 0
        });
      },
      get quality() {
        return quality;
      },
      get look() {
        return look;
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
        zoom = z;
        frame();
        sprites = {};
      },
      portrait(cv, l, time = 0, mood = "") {
        onCanvas(cv, (g) => {
          ell(g, 0, 0.46, 0.8, 0.2);
          g.fillStyle = "rgba(255,255,255,0.75)";
          g.fill();
          if (l.trail && cv.classList.contains("mirror")) (TRAILS[l.trail] || []).forEach((col, i) => {
            ell(g, -0.75 - i * 0.24, 0.42, 0.14 - i * 0.015, 0.09);
            g.fillStyle = col;
            g.fill();
          });
          drawPip(g, {
            look: l,
            f: 0.9,
            t: time,
            mood: mood === "sad" ? "scared" : mood,
            wave: time % 4 > 3
          });
        }, 1.85, 0.66);
      },
      albumIcon(cv, id, known) {
        onCanvas(cv, (g) => {
          drawCatch(g, id, 0);
          if (!known) {
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.globalCompositeOperation = "source-in";
            g.fillStyle = "rgba(18,38,74,0.55)";
            g.fillRect(0, 0, cv.width, cv.height);
            g.globalCompositeOperation = "source-over";
          }
        }, 1.9, 0.5);
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/render/particles.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/audio/synth.js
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
    const len2 = open ? 0.14 : 0.035;
    const n = noiseSource(a, t2, len2 + 0.02);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 7200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol * 0.32, t2);
    g.gain.exponentialRampToValueAtTime(1e-3, t2 + len2);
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
  function pluck(a, dest, t2, midi, vol = 1, wave = "triangle", len2 = 0.16) {
    const ctx = a.ctx;
    const o = ctx.createOscillator();
    o.type = wave;
    o.frequency.value = midiToFreq(midi);
    const g = ctx.createGain();
    g.gain.setValueAtTime(1e-4, t2);
    g.gain.linearRampToValueAtTime(vol * 0.16, t2 + 4e-3);
    g.gain.exponentialRampToValueAtTime(1e-3, t2 + len2);
    o.connect(g).connect(dest);
    o.start(t2);
    o.stop(t2 + len2 + 0.02);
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/audio/band.js
  function createBand(a, song) {
    let timer = 0, step = 0, next = 0;
    const state = {
      scene: "menu",
      world: 0,
      heat: 0,
      boss: false
    };
    const len2 = () => 60 / song.bpm(state) / 4;
    function schedule() {
      if (!a.ready) return;
      const now = a.ctx.currentTime;
      if (next < now - 0.25 || next > now + 1) next = now + 0.05;
      while (next < now + 0.13) {
        song.play(step & 63, next, len2(), state, a);
        next += len2();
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/audio/music.js
  var TUNES = [
    [
      [
        0,
        76,
        2
      ],
      [
        2,
        79,
        2
      ],
      [
        4,
        84,
        3
      ],
      [
        8,
        83,
        2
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
        2
      ],
      [
        18,
        81,
        2
      ],
      [
        20,
        84,
        3
      ],
      [
        24,
        81,
        2
      ],
      [
        26,
        77,
        2
      ],
      [
        28,
        74,
        3
      ],
      [
        32,
        76,
        2
      ],
      [
        34,
        79,
        2
      ],
      [
        36,
        78,
        1
      ],
      [
        37,
        79,
        3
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
        77,
        2
      ],
      [
        52,
        76,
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
        84,
        1
      ],
      [
        3,
        83,
        1
      ],
      [
        4,
        79,
        3
      ],
      [
        10,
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
        81,
        1
      ],
      [
        19,
        79,
        1
      ],
      [
        20,
        77,
        3
      ],
      [
        26,
        74,
        1
      ],
      [
        28,
        77,
        2
      ],
      [
        32,
        79,
        1
      ],
      [
        34,
        78,
        1
      ],
      [
        35,
        79,
        1
      ],
      [
        36,
        83,
        3
      ],
      [
        40,
        81,
        1
      ],
      [
        42,
        79,
        1
      ],
      [
        44,
        76,
        3
      ],
      [
        48,
        77,
        1
      ],
      [
        50,
        76,
        1
      ],
      [
        52,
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
        6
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
      60,
      64,
      67
    ],
    [
      67,
      71,
      74
    ]
  ];
  var ROOT = [
    36,
    41,
    36,
    43
  ];
  var WORLDS2 = [
    {
      key: 0,
      tune: 0,
      bpm: 122,
      wave: "triangle"
    },
    {
      key: -3,
      tune: 1,
      bpm: 114,
      wave: "sine"
    },
    {
      key: 2,
      tune: 0,
      bpm: 132,
      wave: "square"
    },
    {
      key: 5,
      tune: 1,
      bpm: 120,
      wave: "triangle"
    },
    {
      key: -2,
      tune: 1,
      bpm: 138,
      wave: "sawtooth"
    }
  ];
  function createMusic(a) {
    const jingle = (o, t2, v) => {
      tone(a, o, t2, {
        type: "square",
        from: 4186,
        dur: 0.05,
        vol: 0.012 * v
      });
      tone(a, o, t2, {
        type: "square",
        from: 5274,
        dur: 0.06,
        vol: 0.01 * v
      });
    };
    return createBand(a, {
      bpm: (s2) => s2.scene === "play" ? WORLDS2[s2.world % 5].bpm + (s2.boss ? 14 : 0) : 96,
      filter: (s2) => s2.scene === "play" ? 5200 : s2.scene === "over" ? 900 : 2600,
      play(st, t2, len2, s2) {
        const o = a.nodes.musicFilter, bar2 = st >> 4, i = st & 15, w = WORLDS2[s2.world % 5], k = s2.scene === "play" ? w.key : 0, ch = CH[bar2].map((m) => m + k), root = ROOT[bar2] + k;
        if (s2.scene === "over") {
          if (i === 0 && bar2 % 2 === 0) pad(a, o, t2, ch.map((m) => m - 12), len2 * 30, 0.9);
          return;
        }
        const quiet = s2.scene !== "play", n = TUNES[quiet ? 0 : w.tune].get(st);
        if (i % 2 === 0) jingle(o, t2, i % 4 === 0 ? 1.6 : 0.8);
        if (i === 0) pad(a, o, t2, ch, len2 * 15, quiet ? 0.45 : 0.25);
        if (quiet) {
          if (i === 0 || i === 8) bass(a, o, t2, root + (i ? 7 : 0), len2 * 2, 0.5, 0.1);
          if (n) pluck(a, o, t2, n[0], 0.9, "triangle", 0.4);
          return;
        }
        if (i % 4 === 0) bass(a, o, t2, root + (i % 8 === 4 ? 7 : 0), len2 * 1.6, 0.8, 0.3);
        if (i % 4 === 2) for (const m of ch) pluck(a, o, t2, m + 12, 0.42, "square", 0.07);
        if (i % 8 === 0) kick(a, o, t2, 0.75);
        if (i % 8 === 4) snare(a, o, t2, 0.3);
        if (i % 2 === 1 && s2.boss) hat2(a, o, t2, 0.25);
        if (n) {
          lead(a, o, a.nodes.delaySend, t2, n[0] + k, len2 * n[1], w.wave === "square" || w.wave === "sawtooth" ? 0.4 : 0.95, w.wave);
          pluck(a, o, t2, n[0] + 12 + k, 0.35, "sine", 0.3);
        }
        if (s2.boss) {
          if (i === 0 || i === 6) tone(a, o, t2, {
            type: "sawtooth",
            from: 65,
            to: 49,
            dur: len2 * 5,
            vol: 0.13
          });
          if (i % 4 === 0) kick(a, o, t2, 0.5);
          if (i === 14) snare(a, o, t2, 0.35);
        }
      }
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/audio/sfx-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/audio/sfx.js
  function createSfx(a) {
    const { go, T: T3, N, arp, base } = sfxKit(a);
    return {
      ...base,
      stretch: (k) => go("stretch", 0.09, (o, t2) => T3(o, t2, {
        type: "triangle",
        from: 160 + k * 240,
        to: 170 + k * 260,
        dur: 0.07,
        vol: 0.1
      })),
      flick: (k) => go("flick", 0.05, (o, t2) => {
        N(o, t2, {
          type: "highpass",
          from: 2200,
          to: 5200,
          dur: 0.28,
          vol: 0.14 + k * 0.12
        });
        T3(o, t2, {
          type: "sine",
          from: 240,
          to: 620,
          dur: 0.16,
          vol: 0.22
        });
      }),
      hit: (v) => go("hit", 0.03, (o, t2) => {
        const k = Math.min(1, v / 11);
        T3(o, t2, {
          type: "triangle",
          from: 300 + k * 260,
          to: 110,
          dur: 0.12,
          vol: 0.18 + k * 0.32
        });
        N(o, t2, {
          from: 1800,
          to: 600,
          dur: 0.05,
          vol: 0.1 + k * 0.28
        });
        if (k > 0.55) kick(a, o, t2, 0.5);
      }),
      splash: (big = 0) => go("splash", 0.05, (o, t2) => {
        N(o, t2, {
          type: "bandpass",
          from: 900,
          to: 260,
          dur: 0.45 + big * 0.4,
          vol: 0.45 + big * 0.2,
          q: 0.7
        });
        N(o, t2 + 0.1, {
          type: "highpass",
          from: 3400,
          to: 6e3,
          dur: 0.3,
          vol: 0.12
        });
        T3(o, t2, {
          type: "sine",
          from: 300 - big * 140,
          to: 80,
          dur: 0.22,
          vol: 0.32
        });
      }),
      ko: (n) => go("ko", 0, (o, t2) => arp(o, t2 + 0.04, [
        72,
        76,
        79,
        84,
        88
      ].slice(0, 2 + Math.min(3, n)).map((m) => m + Math.min(7, n - 1) * 2), 0.055, "square", 0.12, 0.14)),
      charge: () => go("charge", 0.06, (o, t2) => {
        N(o, t2, {
          type: "highpass",
          from: 1500,
          to: 3600,
          dur: 0.24,
          vol: 0.13
        });
        T3(o, t2, {
          type: "sawtooth",
          from: 180,
          to: 260,
          dur: 0.14,
          vol: 0.08
        });
      }),
      crack: () => go("crack", 0.05, (o, t2) => {
        N(o, t2, {
          from: 3e3,
          to: 900,
          dur: 0.08,
          vol: 0.3,
          q: 3
        });
        N(o, t2 + 0.05, {
          from: 1900,
          dur: 0.05,
          vol: 0.2,
          q: 4
        });
      }),
      melt: () => go("melt", 0.1, (o, t2) => {
        T3(o, t2, {
          type: "sine",
          from: 500,
          to: 160,
          dur: 0.3,
          vol: 0.16
        });
        N(o, t2, {
          type: "lowpass",
          from: 900,
          to: 200,
          dur: 0.35,
          vol: 0.2
        });
      }),
      warn: () => go("warn", 0.3, (o, t2) => arp(o, t2, [
        64,
        64
      ], 0.1, "square", 0.05, 0.07)),
      fuse: () => go("fuse", 0.1, (o, t2) => N(o, t2, {
        type: "highpass",
        from: 4200,
        dur: 0.6,
        vol: 0.12
      })),
      boom: () => go("boom", 0.05, (o, t2) => {
        N(o, t2, {
          type: "lowpass",
          from: 1500,
          to: 70,
          dur: 0.7,
          vol: 0.8
        });
        T3(o, t2, {
          type: "sine",
          from: 140,
          to: 32,
          dur: 0.6,
          vol: 0.7
        });
      }),
      stomp: () => go("stomp", 0.1, (o, t2) => {
        kick(a, o, t2, 1);
        N(o, t2, {
          type: "lowpass",
          from: 600,
          to: 80,
          dur: 0.3,
          vol: 0.5
        });
      }),
      horn: () => go("horn", 0.3, (o, t2) => {
        N(o, t2, {
          type: "bandpass",
          from: 400,
          to: 2600,
          dur: 0.35,
          vol: 0.5
        });
        T3(o, t2, {
          type: "sawtooth",
          from: 120,
          to: 420,
          dur: 0.3,
          vol: 0.14
        });
      }),
      roar: () => go("roar", 0.8, (o, t2) => {
        T3(o, t2, {
          type: "sawtooth",
          from: 130,
          to: 62,
          dur: 0.8,
          vol: 0.28
        });
        N(o, t2, {
          type: "bandpass",
          from: 600,
          to: 200,
          dur: 0.8,
          vol: 0.35,
          q: 1.5
        });
      }),
      fish: () => go("fish", 0, (o, t2) => arp(o, t2, [
        79,
        84,
        91
      ], 0.05, "triangle", 0.2, 0.18)),
      fall: () => go("fall", 0.2, (o, t2) => {
        T3(o, t2, {
          type: "triangle",
          from: 900,
          to: 180,
          dur: 0.45,
          vol: 0.25
        });
      }),
      back: () => go("back", 0.2, (o, t2) => T3(o, t2, {
        type: "sine",
        from: 200,
        to: 760,
        dur: 0.22,
        vol: 0.28
      })),
      clear: () => go("clear", 0.2, (o, t2) => {
        arp(o, t2, [
          72,
          76,
          79,
          84,
          88
        ], 0.08, "square", 0.14, 0.24);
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
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/input/input.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/ui/icons-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/ui/icons.js
  var K = "#12264a";
  var s = `stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  var ICONS = {
    ...kitIcons(K),
    heart: svg(`<path fill="#ff4f6a" ${s} d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/><path fill="#ffc0cc" d="M5 8a2.500 2.500 0 0 1 3-2.500c-1.500.6-1.800 1.600-1.600 3z"/>`),
    rival: svg(`<circle cx="5.500" cy="6" r="3" fill="#fff" ${s}/><circle cx="18.500" cy="6" r="3" fill="#fff" ${s}/><ellipse cx="12" cy="13" rx="9.500" ry="8.500" fill="#fff" ${s}/><circle cx="8" cy="11.500" r="1.400" fill="${K}"/><circle cx="16" cy="11.500" r="1.400" fill="${K}"/><ellipse cx="12" cy="16" rx="4" ry="3" fill="#dbeaf7"/><ellipse cx="12" cy="14.600" rx="1.900" ry="1.300" fill="${K}"/>`),
    wave: svg('<path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M2 9c3-4 5-4 7 0s4 4 6 0 4-4 7-1M2 17c3-4 5-4 7 0s4 4 6 0 4-4 7-1"/>'),
    power: svg(`<path fill="#ff7a3a" ${s} d="M13 1.500 4 14h6l-1.500 8.500L20 9.500h-6.500z"/>`),
    fat: svg(`<path fill="#2c4a86" ${s} d="M12 3c6 0 9.500 5 9.500 11 0 5-4 7.500-9.500 7.500S2.500 19 2.500 14C2.500 8 6 3 12 3z"/><ellipse cx="12" cy="15" rx="6" ry="5.800" fill="#fff"/><path fill="none" ${s} d="M9 16.500c2 1.500 4 1.500 6 0"/>`),
    bounce: svg(`<circle cx="7" cy="16" r="5" fill="#2c4a86" ${s}/><circle cx="17" cy="7" r="4.500" fill="#9fb2c8" ${s}/><path fill="none" stroke="#ff4f4f" stroke-width="2.200" stroke-linecap="round" d="M12.500 17.500h7M11 9 8 6M12 21l4 1.500"/>`),
    claws: svg(`<path fill="#ff9a2a" ${s} d="M12 3c4 0 6 4 6 8l3 8-5-2-4 4-4-4-5 2 3-8c0-4 2-8 6-8z"/><path fill="none" ${s} d="M9 11l-1 4M15 11l1 4M12 11v5"/>`),
    splash: svg(`<ellipse cx="12" cy="14" rx="7" ry="4.500" fill="#2c4a86" ${s}/><path fill="none" stroke="#1fa8ff" stroke-width="2.400" stroke-linecap="round" d="M2 12c0-3 2-6 4-7M22 12c0-3-2-6-4-7M7 21.500c3 1 7 1 10 0M12 2.500v4"/>`),
    freeze: svg(`<path fill="none" stroke="#1fa8ff" stroke-width="2.600" stroke-linecap="round" d="M12 2v20M3.300 7l17.400 10M20.700 7 3.300 17M9 3.500l3 3 3-3M9 20.500l3-3 3 3"/>`),
    twin: svg(`<path fill="#ff7ae0" ${s} d="M2 5l9 7-9 7z"/><path fill="#ffd23f" ${s} d="M12 5l10 7-10 7z"/>`),
    frost: svg(`<path fill="#cfeeff" ${s} d="M12 2l8.500 5v10L12 22l-8.500-5V7z"/><path fill="none" stroke="#1fa8ff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" d="M8 12l3 3 5.500-6"/>`)
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/meta/progression.js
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
  var worldOf = (level, worlds) => Math.floor((level - 1) / LEVELS_PER_WORLD) % worlds;

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/ui/meta-screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/ui/screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/ui/notices.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/ui/hud-base.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/ui/hud.js
  function createHud(app, cb) {
    const b = createHudBase(app, cb, `<div class="hearts"></div><div class="gear"></div><div class="twin plate" hidden>${ICONS.twin}<b>\xD72</b></div>`);
    const hearts = b.$(".hearts"), gear = b.$(".gear"), twin = b.$(".twin");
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
        b.set("twin", run.phase === "aim" && run.flicks > 1, (v) => {
          twin.hidden = !v;
        });
      },
      hit() {
        hearts.classList.remove("hit");
        void hearts.offsetWidth;
        hearts.classList.add("hit");
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/core/physics.js
  function slide(bodies, floe, dt, on = {}, still = false) {
    let moving = false;
    for (const b of bodies) {
      if (!b.on || b.fixed) continue;
      const v = Math.hypot(b.vx, b.vy);
      if (v > 0) {
        const w = Math.max(0, v - (ICE.brake * (b.slick || 1) + ICE.drag * v * v * 0.2) * dt), k = w < ICE.stop ? 0 : w / v;
        b.vx *= k;
        b.vy *= k;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (k) moving = true;
      }
    }
    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i];
      if (!a.on) continue;
      for (let j = i + 1; j < bodies.length; j++) {
        const b = bodies[j];
        if (!b.on || a.fixed && b.fixed) continue;
        const dx = b.x - a.x, dy = b.y - a.y, R = a.r + b.r, d2 = dx * dx + dy * dy;
        if (d2 >= R * R) continue;
        const d = Math.sqrt(d2) || 1e-3, nx = d2 ? dx / d : 1, ny = d2 ? dy / d : 0, ma = a.fixed ? 1e9 : a.m, mb = b.fixed ? 1e9 : b.m, over = R - d + 1e-3;
        a.x -= nx * over * (mb / (ma + mb));
        a.y -= ny * over * (mb / (ma + mb));
        b.x += nx * over * (ma / (ma + mb));
        b.y += ny * over * (ma / (ma + mb));
        const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (rel <= 0) continue;
        const J = (1 + ICE.e) * rel / (1 / ma + 1 / mb), ka = J / ma * (a.soft || 1) * (b.push || 1), kb = J / mb * (b.soft || 1) * (a.push || 1);
        if (!a.fixed) {
          a.vx -= nx * ka;
          a.vy -= ny * ka;
        }
        if (!b.fixed) {
          b.vx += nx * kb;
          b.vy += ny * kb;
        }
        moving = true;
        on.hit?.(a, b, rel, a.x + nx * a.r, a.y + ny * a.r);
      }
    }
    if (!still) for (const b of bodies) {
      if (!b.on || b.fixed) continue;
      if (floe.at(b.x, b.y)) b.air = 0;
      else if ((b.air += dt) > ICE.air || Math.hypot(b.vx, b.vy) < 5) on.fall?.(b);
    }
    return moving;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/core/sim.js
  var len = (x, y) => Math.hypot(x, y);
  function createRun({ seed = 1, tutorial = false, daily = false, startLevel = 1, cards = null } = {}) {
    const rng = createRng(hashSeed(seed, "floe")), extra = createRng(hashSeed(seed, "fish")), pickRng = createRng(hashSeed(seed, "cards"));
    let nextId = 1;
    const pip = {
      id: 0,
      kind: "pip",
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      r: PIP.r,
      m: PIP.m,
      on: true,
      air: 0,
      face: Math.PI / 2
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
      turn: 1,
      hearts: PIP.hearts,
      reason: "",
      revived: false,
      pip,
      foes: [],
      blocks: [],
      balls: [],
      fish: [],
      floe: null,
      events: [],
      cards: {
        ...cards
      },
      offer: null,
      combo: 0,
      narwhal: null,
      flicks: 1,
      stats: {
        kos: 0,
        self: 0,
        combos: 0,
        bosses: 0,
        fish: 0,
        bestCombo: 0,
        falls: 0,
        waves: 0,
        kegs: 0,
        turns: 0,
        byKind: {}
      },
      album: {},
      waveFalls: 0,
      medals: []
    };
    const emit = (type, d = {}) => run.events.push({
      type,
      ...d
    });
    const lv = (id) => run.cards[id] || 0;
    const setPhase = (p) => {
      run.phase = p;
      run.phaseT = 0;
    };
    const alive = () => run.foes.filter((f) => f.on);
    const bodies = () => [
      pip,
      ...run.foes,
      ...run.blocks,
      ...run.balls
    ];
    const add = (pts) => {
      const v = Math.round(pts * waveFactor(run.level) / 10) * 10;
      run.score += v;
      return v;
    };
    function gear() {
      pip.m = PIP.m * (1 + CARDS.fat.by * lv("fat"));
      pip.push = 1 + CARDS.bounce.by * lv("bounce");
    }
    function freeSpot(r, minPip, margin) {
      for (let k = 0; k < 160; k++) {
        const relax = k / 160, x = rng.range(-FLOE.rx, FLOE.rx), y = rng.range(-FLOE.ry, FLOE.ry);
        if (!run.floe.at(x, y) || run.floe.margin(x, y) < margin * (1 - relax * 0.6)) continue;
        if (len(x - pip.x, y - pip.y) < minPip * (1 - relax * 0.5)) continue;
        if ([
          ...run.foes,
          ...run.blocks
        ].some((o) => len(o.x - x, o.y - y) < o.r + r + 0.15)) continue;
        return {
          x,
          y
        };
      }
      return null;
    }
    function addFoe(kind) {
      const F = FOES[kind], k = WAVES.strength(run.level), spot = freeSpot(F.r, F.boss ? 3 : 2.4, F.boss ? 1.5 : 0.8);
      if (!spot) return;
      run.foes.push({
        id: nextId++,
        kind,
        ...spot,
        vx: 0,
        vy: 0,
        r: F.r,
        m: F.m * (run.tutorial && run.level === 1 ? 0.8 : k),
        on: true,
        air: 0,
        face: Math.PI / 2,
        rest: 0,
        aim: null,
        lit: 0,
        frozen: 0,
        boss: !!F.boss,
        touched: false
      });
    }
    function roster(n) {
      const list2 = [];
      if (n % WAVES.boss === 0) {
        list2.push("walrus");
        if (n >= WAVES.boss * 5) list2.push("walrus");
      }
      let left = WAVES.budget(n) * (n % WAVES.boss === 0 ? 0.42 : 1);
      const fresh = Object.keys(FOES).find((k) => FOES[k].from === n);
      if (fresh) {
        list2.push(fresh);
        left -= FOES[fresh].cost;
      }
      const pool = Object.keys(FOES).filter((k) => FOES[k].from <= n);
      while (left > 0.35 && list2.length < WAVES.max) {
        const k = rng.chance(0.34) ? "seal" : rng.pick(pool);
        if (k === "snowman" && list2.filter((x) => x === k).length >= 2) {
          left -= 0.2;
          continue;
        }
        list2.push(k);
        left -= FOES[k].cost;
      }
      return list2;
    }
    function startWave() {
      const n = run.level, scale = Math.max(FLOE.min, 1 - FLOE.shrink * 0.5 * (n - 1));
      const shape = n < 3 || n % WAVES.boss === 0 ? "full" : rng.pick(SHAPES);
      run.floe = createFloe(shape, scale);
      run.foes = [];
      run.blocks = [];
      run.balls = [];
      run.fish = [];
      run.narwhal = null;
      run.turn = 1;
      run.flicks = 1;
      run.combo = 0;
      run.waveFalls = 0;
      Object.assign(pip, {
        x: 0,
        y: shape === "ring" ? run.floe.ry * 0.5 : run.floe.ry * 0.45,
        vx: 0,
        vy: 0,
        on: true,
        air: 0,
        face: -Math.PI / 2
      });
      gear();
      if (run.tutorial && n === 1) {
        run.foes.push({
          id: nextId++,
          kind: "seal",
          x: 0,
          y: -run.floe.ry * 0.5,
          vx: 0,
          vy: 0,
          r: FOES.seal.r,
          m: 0.8,
          on: true,
          air: 0,
          face: Math.PI / 2,
          rest: 1,
          aim: null,
          lit: 0,
          frozen: 0,
          boss: false
        });
      } else for (const k of roster(n)) addFoe(k);
      if (n >= BLOCK.from && n % WAVES.boss) for (let i = rng.int(0, 2); i > 0; i--) {
        const s2 = freeSpot(BLOCK.r, 1.6, 1);
        if (s2) run.blocks.push({
          id: nextId++,
          kind: "block",
          ...s2,
          vx: 0,
          vy: 0,
          r: BLOCK.r,
          m: 9,
          hp: BLOCK.hp,
          on: true,
          air: 0,
          fixed: true
        });
      }
      for (let i = 0; i < FISH.count; i++) {
        const tl = extra.pick(run.floe.tiles), w = Math.floor((n - 1) / LEVELS_PER_WORLD) % WORLDS.length, roll = extra.next();
        run.fish.push({
          id: nextId++,
          x: tl.x,
          y: tl.y,
          item: ALBUM[w].items[roll < 0.6 ? 0 : roll < 0.88 ? 1 : roll < 0.98 ? 2 : 3],
          on: true
        });
      }
      setPhase("intro");
      emit("wave", {
        n,
        boss: n % WAVES.boss === 0,
        shape
      });
    }
    function plan() {
      const n = run.level, k = WAVES.strength(n), list2 = alive();
      let slots = Math.max(1, Math.round(list2.length * WAVES.chargers(n)));
      for (const f of [
        ...list2
      ].sort((a, b) => a.rest - b.rest || a.id - b.id)) {
        f.aim = null;
        f.touched = false;
        if (f.frozen > 0) {
          f.frozen--;
          f.rest = 1;
          f.cold = true;
          continue;
        }
        f.cold = false;
        if (f.rest > 0 || slots <= 0) {
          f.rest = Math.max(0, f.rest - 1);
          continue;
        }
        slots--;
        const F = FOES[f.kind], d = Math.max(0.2, len(pip.x - f.x, pip.y - f.y)), off = (rng.next() - 0.5) * (f.kind === "puffin" ? 0.1 : 0.22);
        const a = Math.atan2(pip.y - f.y, pip.x - f.x) + off;
        if (f.kind === "snowman") {
          f.aim = {
            a,
            v: BALL.v * Math.min(1.5, k),
            throw: true
          };
          f.face = a;
          continue;
        }
        let v = Math.min(F.v * k, Math.sqrt(2 * 7.6 * (d + 2.6)));
        if (rng.chance(F.smart)) for (let g = 0; g < 6 && !run.floe.at(f.x + Math.cos(a) * (v * v / 15.2), f.y + Math.sin(a) * (v * v / 15.2)); g++) v *= 0.9;
        f.aim = {
          a,
          v
        };
        f.face = a;
      }
      run.narwhal = null;
      if (n >= NARWHAL.from && run.turn % NARWHAL.every === 0) {
        const a = rng.range(0, Math.PI), off = rng.range(-0.8, 0.8);
        run.narwhal = {
          x: pip.x * 0.7 + off,
          y: pip.y * 0.7 - off,
          a
        };
      }
      let melt = Math.max(0, WAVES.melt(n, run.turn) - CARDS.frost.by * lv("frost"));
      if (run.tutorial && n === 1) melt = 0;
      for (const tl of run.floe.edge()) {
        if (melt <= 0 || run.floe.alive().length - melt < 14) break;
        if (!tl.warn) {
          tl.warn = true;
          melt--;
        }
      }
      const every = lv("twin") >= 2 ? 3 : 4;
      run.flicks = lv("twin") && run.turn % every === 0 ? 2 : 1;
      run.combo = 0;
      setPhase("aim");
      emit("turn", {
        n: run.turn,
        twin: run.flicks > 1
      });
    }
    let source = "pip";
    const on = {
      hit(a, b, v, x, y) {
        const foe = a.kind === "pip" ? b : b.kind === "pip" ? a : null;
        emit("hit", {
          x,
          y,
          v,
          a: a.kind,
          b: b.kind,
          pip: !!foe
        });
        for (const [p, q] of [
          [
            a,
            b
          ],
          [
            b,
            a
          ]
        ]) {
          if (p.kind === "ball") {
            p.on = false;
            emit("burst", {
              x: p.x,
              y: p.y
            });
          }
          if (p.kind === "otter" && v > KEG.hit && !p.lit) {
            p.lit = KEG.fuse;
            emit("fuse", {
              x: p.x,
              y: p.y,
              id: p.id
            });
          }
          if (p.fixed && v > BLOCK.hit && --p.hp <= 0) {
            p.on = false;
            emit("shatter", {
              x: p.x,
              y: p.y
            });
          }
          if (q.kind === "pip" && FOES[p.kind]) {
            p.touched = true;
            if (lv("freeze") && source === "pip" && !p.boss) p.frozen = lv("freeze");
          }
        }
      },
      fall(b) {
        b.on = false;
        if (b.kind === "ball") return;
        if (b.kind === "pip") {
          run.stats.falls++;
          run.waveFalls++;
          run.hearts--;
          emit("pipFall", {
            x: b.x,
            y: b.y,
            hearts: run.hearts
          });
          return;
        }
        const F = FOES[b.kind], self = source === "foe" && !b.touched;
        run.combo++;
        const pts = add(F.pts * (1 + SCORE.combo * (run.combo - 1)) * (self ? SCORE.self : 1));
        const s2 = run.stats;
        s2.kos++;
        s2.byKind[b.kind] = (s2.byKind[b.kind] || 0) + 1;
        if (self) s2.self++;
        if (b.boss) s2.bosses++;
        if (run.combo === 2) s2.combos++;
        s2.bestCombo = Math.max(s2.bestCombo, run.combo);
        emit("ko", {
          x: b.x,
          y: b.y,
          vx: b.vx,
          vy: b.vy,
          kind: b.kind,
          pts,
          combo: run.combo,
          self,
          boss: b.boss
        });
      }
    };
    function crack(x, y, r, hard) {
      for (const tl of run.floe.tiles) if (tl.hp > 0 && len(tl.x - x, tl.y - y) < r) {
        const gone = run.floe.hurt(tl, hard ? 2 : 1);
        emit(gone ? "plate" : "crack", {
          x: tl.x,
          y: tl.y
        });
      }
    }
    function shove(x, y, r, v, not) {
      for (const b of [
        pip,
        ...run.foes
      ]) {
        if (!b.on || b === not) continue;
        const dx = b.x - x, dy = b.y - y, d = len(dx, dy) || 0.01;
        if (d < r + b.r) {
          const k = v * (1 - 0.6 * d / (r + b.r)) / Math.sqrt(b.m) * (b === pip ? 0.75 : 1);
          b.vx += dx / d * k;
          b.vy += dy / d * k;
          if (b.kind === "otter" && !b.lit) b.lit = KEG.fuse;
        }
      }
    }
    function kegs(dt) {
      let busy = false;
      for (const f of run.foes) if (f.lit > 0) {
        if (!f.on) {
          f.lit = 0;
          continue;
        }
        busy = true;
        if ((f.lit -= dt) <= 0) {
          f.lit = 0;
          f.on = false;
          run.stats.kegs++;
          run.combo++;
          run.stats.kos++;
          run.stats.byKind.otter = (run.stats.byKind.otter || 0) + 1;
          if (run.combo === 2) run.stats.combos++;
          run.stats.bestCombo = Math.max(run.stats.bestCombo, run.combo);
          const pts = add(FOES.otter.pts * run.combo);
          emit("boom", {
            x: f.x,
            y: f.y,
            r: KEG.blast,
            pts,
            combo: run.combo
          });
          shove(f.x, f.y, KEG.blast, KEG.kick, f);
          crack(f.x, f.y, KEG.crack, true);
          crack(f.x, f.y, KEG.crack * 1.7, false);
        }
      }
      return busy;
    }
    function eatFish() {
      for (const f of run.fish) if (f.on && pip.on && len(f.x - pip.x, f.y - pip.y) < FISH.r + pip.r * 0.5) {
        f.on = false;
        run.stats.fish++;
        run.album[f.item] = (run.album[f.item] || 0) + 1;
        emit("fish", {
          x: f.x,
          y: f.y,
          item: f.item,
          pts: add(SCORE.fish)
        });
      }
    }
    function comeBack() {
      let best = null, bv = -1;
      for (const tl of run.floe.alive()) {
        const v = Math.min(2.4, run.floe.margin(tl.x, tl.y)) + Math.min(2.2, ...alive().map((f) => len(f.x - tl.x, f.y - tl.y) - f.r), 2.2) - len(tl.x, tl.y) * 0.05;
        if (v > bv) {
          bv = v;
          best = tl;
        }
      }
      Object.assign(pip, {
        x: best ? best.x : 0,
        y: best ? best.y : 0,
        vx: 0,
        vy: 0,
        on: true,
        air: 0
      });
      emit("back", {
        x: pip.x,
        y: pip.y
      });
    }
    const over = () => {
      run.reason = "water";
      setPhase("over");
      emit("over");
    };
    function waveDone() {
      const n = run.level, saved = Math.max(0, SCORE.par(n) - run.turn);
      run.stats.waves++;
      const bonus = add(SCORE.wave), fast = saved ? add(SCORE.turn * saved) : 0;
      const w = Math.floor((n - 1) / LEVELS_PER_WORLD);
      run.worldFalls = (run.worldFalls || 0) + run.waveFalls;
      if (n % LEVELS_PER_WORLD === 0) {
        if (w < WORLDS.length) run.medals[w] = Math.max(1, 3 - run.worldFalls);
        run.worldFalls = 0;
      }
      setPhase("clear");
      emit("clear", {
        n,
        bonus,
        fast,
        saved
      });
    }
    function offerCards() {
      const pool = Object.keys(CARDS).filter((c) => lv(c) < CARDS[c].max && (c !== "heart" || run.hearts < PIP.maxHearts) && (c !== "frost" || run.level > 2));
      const out = [];
      if (run.hearts < PIP.hearts && pool.includes("heart")) out.push(pool.splice(pool.indexOf("heart"), 1)[0]);
      while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(pickRng.next() * pool.length), 1)[0]);
      run.offer = out;
      setPhase("choose");
      emit("offer");
    }
    const nextWave = () => {
      run.level++;
      startWave();
    };
    function charge() {
      source = "foe";
      let any = false;
      for (const f of alive()) {
        if (!f.aim) continue;
        any = true;
        if (f.aim.throw) {
          const c = Math.cos(f.aim.a), s2 = Math.sin(f.aim.a);
          run.balls.push({
            id: nextId++,
            kind: "ball",
            x: f.x + c * (f.r + BALL.r + 0.05),
            y: f.y + s2 * (f.r + BALL.r + 0.05),
            vx: c * f.aim.v,
            vy: s2 * f.aim.v,
            r: BALL.r,
            m: BALL.m,
            on: true,
            air: 0,
            slick: 0.25
          });
        } else {
          f.vx += Math.cos(f.aim.a) * f.aim.v;
          f.vy += Math.sin(f.aim.a) * f.aim.v;
        }
        f.rest = 1;
        f.went = true;
        emit("charge", {
          x: f.x,
          y: f.y,
          kind: f.kind,
          a: f.aim.a
        });
        f.aim = null;
      }
      if (run.narwhal) {
        any = true;
        const { x, y, a } = run.narwhal, c = Math.cos(a), s2 = Math.sin(a);
        for (const tl of run.floe.tiles) if (tl.hp > 0 && Math.abs((tl.x - x) * -s2 + (tl.y - y) * c) < NARWHAL.width) {
          const gone = run.floe.hurt(tl);
          emit(gone ? "plate" : "crack", {
            x: tl.x,
            y: tl.y
          });
        }
        for (const b of [
          pip,
          ...run.foes
        ]) {
          const off = (b.x - x) * -s2 + (b.y - y) * c;
          if (b.on && Math.abs(off) < NARWHAL.width + b.r * 0.6) {
            const k = NARWHAL.kick * (off < 0 ? -1 : 1) / Math.sqrt(b.m);
            b.vx += -s2 * k;
            b.vy += c * k;
          }
        }
        emit("narwhal", {
          x,
          y,
          a
        });
        run.narwhal = null;
      }
      pip.soft = Math.max(0.2, 1 - CARDS.claws.by * lv("claws"));
      if (!any) emit("quiet");
      setPhase("charge");
    }
    startWave();
    run.step = (dt) => {
      run.t += dt;
      run.phaseT += dt;
      switch (run.phase) {
        case "intro":
          if (run.phaseT > TIME.intro) plan();
          break;
        case "slide":
        case "charge": {
          const list2 = bodies();
          let moving = slide(list2, run.floe, dt / 2, on);
          moving = slide(list2, run.floe, dt / 2, on) || moving;
          eatFish();
          for (const b of run.balls) if (b.on && len(b.x, b.y) > 12) b.on = false;
          const lit = kegs(dt);
          if (moving && run.phaseT < TIME.slideMax || lit) {
            run.calm = 0;
            break;
          }
          if ((run.calm = (run.calm || 0) + dt) < TIME.gap) break;
          run.calm = 0;
          for (const b of list2) {
            b.vx = b.vy = 0;
          }
          run.balls = [];
          if (run.phase === "slide") {
            if (lv("splash") && pip.on && !run.flopped) {
              run.flopped = true;
              const near = alive().some((f) => len(f.x - pip.x, f.y - pip.y) < 1.2 + f.r + lv("splash") * 0.25);
              if (near) {
                emit("flop", {
                  x: pip.x,
                  y: pip.y,
                  r: 1.2 + lv("splash") * 0.25
                });
                shove(pip.x, pip.y, 1.2 + lv("splash") * 0.25, 3 + CARDS.splash.by * 2.4 * lv("splash"), pip);
                break;
              }
            }
            if (!pip.on) {
              setPhase("fall");
              run.then = "charge";
              break;
            }
            if (!alive().length) {
              waveDone();
              break;
            }
            if (run.flicks > 0) {
              setPhase("aim");
              emit("again");
              break;
            }
            charge();
          } else {
            pip.soft = 1;
            for (const f of alive()) if (f.went) {
              f.went = false;
              if (f.kind === "walrus") {
                emit("stomp", {
                  x: f.x,
                  y: f.y
                });
                crack(f.x, f.y, STOMP.r, false);
              }
            }
            if (!pip.on) {
              setPhase("fall");
              run.then = "melt";
              break;
            }
            setPhase("melt");
            meltNow();
          }
          break;
        }
        case "fall":
          if (run.phaseT < TIME.fall) break;
          if (run.hearts <= 0) {
            over();
            break;
          }
          comeBack();
          if (!alive().length) {
            waveDone();
            break;
          }
          if (run.then === "charge") {
            charge();
            break;
          }
          setPhase("melt");
          meltNow();
          break;
        case "melt":
          if (run.phaseT < TIME.melt) break;
          source = "melt";
          for (const b of [
            pip,
            ...run.foes
          ]) if (b.on && !run.floe.at(b.x, b.y)) on.fall(b);
          if (!pip.on) {
            if (run.hearts <= 0) {
              over();
              break;
            }
            comeBack();
          }
          if (!alive().length) {
            waveDone();
            break;
          }
          run.turn++;
          plan();
          break;
        case "clear":
          if (run.phaseT > TIME.clear) {
            if (cardAfter(run.level)) offerCards();
            else nextWave();
          }
          break;
        default:
      }
    };
    function meltNow() {
      let n = 0;
      for (const tl of run.floe.tiles) if (tl.warn && tl.hp > 0) {
        tl.hp = 0;
        tl.warn = false;
        n++;
      }
      if (n) emit("melt", {
        n
      });
    }
    run.flick = (a, power) => {
      if (run.phase !== "aim" || power < PIP.min) return false;
      const v = PIP.v * Math.min(1, power) * (1 + CARDS.power.by * lv("power"));
      pip.vx = Math.cos(a) * v;
      pip.vy = Math.sin(a) * v;
      pip.face = a;
      source = "pip";
      run.flicks--;
      run.flopped = false;
      run.stats.turns++;
      setPhase("slide");
      emit("flick", {
        x: pip.x,
        y: pip.y,
        a,
        power
      });
      return true;
    };
    run.flickSpeed = (power) => PIP.v * Math.min(1, power) * (1 + CARDS.power.by * lv("power"));
    run.pick = (i) => {
      if (run.phase !== "choose" || !run.offer?.[i]) return false;
      const id = run.offer[i];
      if (id === "heart") run.hearts = Math.min(PIP.maxHearts, run.hearts + 1);
      else run.cards[id] = lv(id) + 1;
      run.offer = null;
      emit("card", {
        id
      });
      nextWave();
      return true;
    };
    run.isOver = () => run.phase === "over" && run.phaseT > TIME.over;
    run.canRevive = () => !run.revived && run.reason === "water";
    run.revive = () => {
      run.revived = true;
      run.reason = "";
      run.hearts = 2;
      run.floe.repair();
      comeBack();
      for (const f of alive()) {
        f.aim = null;
        f.rest = 1;
      }
      emit("revive", {
        x: pip.x,
        y: pip.y
      });
      run.turn++;
      plan();
      return true;
    };
    run.result = () => {
      const s2 = run.stats;
      return {
        score: run.score,
        level: run.level,
        time: run.t,
        reason: run.reason || "water",
        coins: s2.kos * 3 + s2.waves * 8 + s2.fish * 5 + s2.bosses * 20,
        xp: 12 + s2.waves * 14 + s2.kos * 3,
        counts: {
          waves: s2.waves,
          kos: s2.kos,
          self: s2.self,
          combos: s2.combos,
          bosses: s2.bosses,
          fish: s2.fish,
          kegs: s2.kegs,
          vikings: s2.byKind.viking || 0
        },
        peaks: {
          combo: s2.bestCombo
        },
        album: run.album,
        medals: run.medals.map((m) => m || 0),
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
            "\xD7" + Math.max(1, s2.bestCombo),
            "over.combo"
          ]
        ],
        tutorialDone: s2.waves >= 1
      };
    };
    return run;
  }
  function preview(run, a, power, more = 0) {
    const v = run.flickSpeed(power), p = {
      ...run.pip,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      on: true,
      air: 0
    };
    const others = [
      ...run.foes,
      ...run.blocks
    ].filter((b) => b.on).map((b) => ({
      ...b
    }));
    const path = [
      [
        p.x,
        p.y
      ]
    ];
    let hit = null, wet = false, bumps = 0;
    const on = {
      hit(x, y) {
        const o = x === p ? y : x;
        bumps++;
        if (!hit) hit = o;
      },
      fall(b) {
        if (b === p) {
          wet = true;
          p.on = false;
        } else b.on = false;
      }
    };
    const list2 = [
      p,
      ...others
    ];
    for (let i = 0; i < 400; i++) {
      const moving = slide(list2, run.floe, STEP / 2, on);
      if (i % 4 === 0 || hit || wet) path.push([
        p.x,
        p.y
      ]);
      if (wet || !moving) break;
      if (hit && (hit.fixed ? bumps > 1 + more : true)) break;
    }
    const sp = hit && !hit.fixed ? Math.hypot(hit.vx, hit.vy) : 0;
    return {
      path,
      wet,
      hit: hit && !hit.fixed ? {
        id: hit.id,
        x: hit.x,
        y: hit.y,
        r: hit.r,
        a: Math.atan2(hit.vy, hit.vx),
        d: Math.min(5, sp * sp / 15.2),
        kind: hit.kind
      } : null,
      end: [
        p.x,
        p.y
      ]
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/core/bot.js
  var KIND = {
    good: {
      n: 26,
      err: 0.03,
      think: 0.5,
      powers: [
        1,
        0.72
      ]
    },
    casual: {
      n: 9,
      err: 0.09,
      think: 0.9,
      powers: [
        1
      ]
    },
    novice: {
      n: 0,
      err: 0.17,
      think: 1.2
    },
    wild: {
      n: 0,
      err: 9,
      think: 0.4
    },
    idle: {
      n: 0,
      err: 9,
      think: 0.4,
      power: 0.23
    }
  };
  var BOTS = Object.keys(KIND);
  var WANT = [
    "heart",
    "power",
    "bounce",
    "fat",
    "splash",
    "claws",
    "twin",
    "freeze",
    "frost"
  ];
  function judge(run, a, power) {
    const v = run.flickSpeed(power), p = {
      ...run.pip,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v
    };
    const foes = run.foes.filter((f) => f.on).map((f) => ({
      ...f
    })), list2 = [
      p,
      ...foes,
      ...run.blocks.filter((b) => b.on).map((b) => ({
        ...b
      }))
    ];
    let val = 0;
    const on = {
      fall(b) {
        b.on = false;
        if (b === p) val -= 260;
        else val += b.boss ? 420 : 110;
      },
      hit(x, y, s2) {
        if (x === p || y === p) val += Math.min(12, s2);
      }
    };
    for (let i = 0; i < 260 && slide(list2, run.floe, STEP / 1.4, on); i++) ;
    if (p.on) {
      for (const f of foes) if (f.on && f.aim && !f.aim.throw) {
        f.vx = Math.cos(f.aim.a) * f.aim.v;
        f.vy = Math.sin(f.aim.a) * f.aim.v;
      }
      for (let i = 0; i < 200 && slide(list2, run.floe, STEP / 1.2, on); i++) ;
      if (p.on) {
        const tl = run.floe.at(p.x, p.y);
        val += Math.min(2.5, run.floe.margin(p.x, p.y)) * 14 - (tl && tl.warn ? 120 : 0);
      }
    }
    for (const f of foes) if (f.on) val += Math.max(0, 2 - run.floe.margin(f.x, f.y)) * 5;
    return val;
  }
  function createBot(kind = "good", seed = 1) {
    const K2 = KIND[kind] || KIND.good, rng = createRng(hashSeed(seed, kind));
    let wait = 0;
    return {
      kind,
      act(run, dt) {
        if (run.phase === "choose") {
          const o = run.offer;
          if (!o) return;
          run.pick(kind === "good" || kind === "casual" ? o.indexOf(WANT.find((w) => o.includes(w))) : Math.floor(rng.next() * o.length));
          return;
        }
        if (run.phase !== "aim") {
          wait = 0;
          return;
        }
        if ((wait += dt) < K2.think) return;
        wait = 0;
        const foes = run.foes.filter((f) => f.on), p = run.pip;
        let a = rng.range(0, 6.2832), power = K2.power || 1;
        if (kind === "novice" && foes.length) {
          const f = foes.reduce((m, x) => Math.hypot(x.x - p.x, x.y - p.y) < Math.hypot(m.x - p.x, m.y - p.y) ? x : m);
          a = Math.atan2(f.y - p.y, f.x - p.x);
          power = rng.range(0.6, 1);
        } else if (K2.n) {
          let best = -1e9;
          const tries = foes.map((f) => Math.atan2(f.y - p.y, f.x - p.x));
          for (let i = 0; i < K2.n; i++) tries.push(kind === "good" ? i / K2.n * 6.2832 : tries[i % foes.length] + rng.gauss() * 0.25);
          for (const x of tries) for (const pw of K2.powers) {
            const val = judge(run, x, pw);
            if (val > best) {
              best = val;
              a = x;
              power = pw;
            }
          }
        }
        run.flick(a + rng.gauss() * K2.err, Math.max(0.23, power));
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/meta/rivals.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/meta/ads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/flow.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/game.js
  var PULL = 132;
  function createGame(env) {
    const { store, music, sfx, renderer, particles, hud } = env;
    return createFlow(env, (fx) => {
      let grab = null, aim = null, keys = null, lastK = 0, weak = 0, told = {};
      const P = particles;
      const full = () => Math.min(PULL, Math.min(renderer.size.w, renderer.size.h) * 0.36);
      const mode = () => store.data.settings.controls;
      function setAim(run, a, power) {
        power = Math.max(0, Math.min(1, power));
        if (aim && Math.abs(aim.a - a) < 2e-3 && Math.abs(aim.power - power) < 4e-3) return;
        aim = {
          a,
          power,
          pre: preview(run, a, Math.max(0.05, power))
        };
        if (Math.abs(power - lastK) > 0.07) {
          lastK = power;
          sfx.stretch(power);
        }
      }
      function fromPointer(run, p) {
        let dx, dy;
        if (mode() === "point") {
          const q = renderer.toScreen(run.pip.x, run.pip.y);
          dx = p.x - q.x;
          dy = p.y - q.y;
        } else {
          dx = grab.x - p.x;
          dy = grab.y - p.y;
        }
        const d = Math.hypot(dx, dy);
        if (d < (mode() === "point" ? 24 : 12)) {
          aim = null;
          return;
        }
        const a = Math.atan2(dy, dx) + (renderer.size.turned ? Math.PI / 2 : 0);
        setAim(run, a, mode() === "point" ? d / (full() * 1.5) : d / full());
      }
      function shoot(run) {
        const ok = aim && run.flick(aim.a, aim.power);
        if (!ok && aim && ++weak > 1) {
          weak = 0;
          hud.hint(t("hint.weak"), 1.6);
        }
        aim = null;
        grab = null;
        keys = null;
        lastK = 0;
        return ok;
      }
      const introduce = (id) => {
        const s2 = store.data.intro;
        if (s2[id]) return;
        s2[id] = 1;
        hud.card(renderer.icon(id), t("new." + id), t(`new.${id}.t`));
      };
      function handle(events, run) {
        for (const e of events) switch (e.type) {
          case "wave": {
            renderer.bump(0, 0.6);
            music.setWorld(worldOf(e.n, WORLDS.length));
            music.setBoss(e.boss);
            music.setScene("play");
            hud.banner(e.boss ? t("ban.boss") : t("ban.wave", {
              n: e.n
            }), e.boss ? "red" : "", (e.n - 1) % 4 === 0 && e.n > 1 ? t("world." + worldOf(e.n, WORLDS.length)) : "");
            if (e.boss) sfx.roar();
            for (const k of new Set(run.foes.map((f) => f.kind))) if (k !== "seal") introduce(k);
            if (run.blocks.length) introduce("block");
            break;
          }
          case "turn":
            sfx.warn();
            if (run.narwhal) {
              introduce("narwhal");
            }
            if (e.twin) hud.hint(t("hint.twin"), 2.4);
            if (store.data.best.level < 4) {
              if (!told.arrow && run.foes.some((f) => f.on && f.aim)) {
                told.arrow = 1;
                hud.hint(t("hint.arrow"), 4.5);
              } else if (!told.melt && told.arrow && run.floe.tiles.some((x) => x.warn)) {
                told.melt = 1;
                hud.hint(t("hint.melt"), 4);
              }
            }
            break;
          case "flick":
            hud.hand(null);
            hud.lane?.drop?.("hint");
            sfx.flick(e.power);
            P.crumbs(e.x, e.y, [
              "#fff",
              "#cfeeff"
            ], 8, 5, e.a);
            fx.vibrate(12);
            break;
          case "hit": {
            sfx.hit(e.v);
            if (e.v > 3) {
              P.spark(e.x, e.y, "#fff", Math.min(12, 3 + e.v | 0), 3 + e.v * 0.4);
              P.ring(e.x, e.y, "#ffffff", 0.5 + e.v * 0.05, 0.22);
            }
            for (const b of [
              run.pip,
              ...run.foes
            ]) if (b.on && Math.hypot(b.x - e.x, b.y - e.y) < b.r + 0.2) renderer.bump(b.id, Math.min(1, e.v / 9));
            if (e.v > 7) {
              fx.shake(Math.min(0.5, e.v * 0.03));
              fx.vibrate(18);
            }
            break;
          }
          case "burst":
            P.crumbs(e.x, e.y, [
              "#fff",
              "#dff1ff"
            ], 12, 5);
            sfx.crack();
            break;
          case "fuse":
            sfx.fuse();
            break;
          case "shatter":
            P.crumbs(e.x, e.y, [
              "#8fd4ff",
              "#e2f6ff",
              "#5fb2ee"
            ], 20, 7);
            sfx.crack();
            fx.shake(0.25);
            break;
          case "ko": {
            const big = e.boss ? 1 : 0;
            renderer.splash(e.x + e.vx * 0.05, e.y + e.vy * 0.05, 1 + big);
            P.crumbs(e.x, e.y, [
              "#fff",
              "#8fdcff",
              "#4ab4ff"
            ], 14 + big * 20, 7 + big * 4);
            sfx.splash(big);
            sfx.ko(e.combo);
            P.text(e.x * 0.9, e.y * 0.9, `+${formatNumber(e.pts)}`, e.combo > 1 ? "#ffd23f" : "#fff", 0.62 + Math.min(0.5, e.combo * 0.1));
            if (e.self) P.text(e.x * 0.9, e.y * 0.9 - 0.1, t("pop.self"), "#8affd0", 0.55, 1.1);
            if (e.combo > 1) hud.banner(t(e.combo === 2 ? "ban.combo2" : e.combo === 3 ? "ban.combo3" : "ban.combo4", {
              n: "\xD7" + e.combo
            }), "gold");
            fx.shake(0.22 + big * 0.5);
            fx.vibrate(30);
            if (!run.foes.some((f) => f.on)) {
              fx.slow(0.5, 0.35);
              fx.flash(0.35);
            }
            break;
          }
          case "boom":
            P.ring(e.x, e.y, "#ffd23f", e.r, 0.4);
            P.smoke(e.x, e.y, "#4a3a4a", 12, 0.7, 4);
            P.ember(e.x, e.y, 16);
            P.text(e.x, e.y - 0.6, `+${formatNumber(e.pts)}`, "#ffd23f", 0.8);
            sfx.boom();
            fx.shake(0.7);
            fx.flash(0.4);
            fx.vibrate(60);
            break;
          case "pipFall":
            renderer.splash(e.x, e.y, 1.3);
            P.crumbs(e.x, e.y, [
              "#fff",
              "#8fdcff"
            ], 22, 8);
            sfx.fall();
            sfx.splash(0.5);
            hud.hit?.();
            hud.banner(t("ban.fall"), "red");
            fx.shake(0.4);
            fx.vibrate(90);
            break;
          case "back":
          case "revive":
            sfx.back();
            P.ring(e.x, e.y, "#fff", 1.2, 0.4);
            renderer.bump(0, 1);
            if (e.type === "revive") hud.banner(t("ban.back"), "gold");
            break;
          case "crack":
            P.crumbs(e.x, e.y, [
              "#fff",
              "#bfeaff"
            ], 3, 3);
            sfx.crack();
            break;
          case "plate":
            P.crumbs(e.x, e.y, [
              "#fff",
              "#8fdcff"
            ], 5, 4);
            renderer.splash(e.x, e.y, 0.6);
            sfx.crack();
            break;
          case "charge":
            sfx.charge();
            P.crumbs(e.x, e.y, [
              "#fff",
              "#cfeeff"
            ], 5, 4, e.a);
            break;
          case "stomp":
            sfx.stomp();
            P.ring(e.x, e.y, "#fff", 1.5, 0.35);
            fx.shake(0.5);
            break;
          case "narwhal": {
            sfx.horn();
            fx.shake(0.4);
            for (let i = -4; i <= 4; i += 1) P.crumbs(e.x + Math.cos(e.a) * i, e.y + Math.sin(e.a) * i, [
              "#fff",
              "#8fdcff",
              "#d8c8ff"
            ], 4, 6);
            break;
          }
          case "flop":
            P.ring(e.x, e.y, "#8fdcff", e.r + 0.6, 0.4);
            sfx.stomp();
            fx.shake(0.35);
            break;
          case "melt":
            sfx.melt();
            break;
          case "fish":
            P.text(e.x, e.y, `+${formatNumber(e.pts)}`, "#8affd0", 0.6);
            P.spark(e.x, e.y, "#8affd0", 9, 5);
            sfx.fish();
            break;
          case "clear":
            sfx.clear();
            hud.banner(t("ban.clear"), "gold", e.fast ? t("ban.fast", {
              n: formatNumber(e.fast)
            }) : "");
            P.confetti(run.pip.x, run.pip.y, 46);
            hud.hand(null);
            hud.hint(null);
            break;
          case "card":
            sfx.pick();
            break;
          case "over":
            sfx.over();
            music.setBoss(false);
            break;
          default:
        }
      }
      return {
        start(run) {
          grab = aim = keys = null;
          weak = 0;
          told = {};
          P.setTurned(renderer.size.turned);
        },
        handle,
        update(run) {
          P.setTurned(renderer.size.turned);
          if (run.phase !== "aim") {
            aim = null;
            keys = null;
          }
          if (run.tutorial && run.level === 1 && run.phase === "aim" && !aim && run.stats.turns < 2) {
            const q = renderer.toScreen(run.pip.x, run.pip.y);
            hud.hand(mode() === "point" ? "tap" : renderer.size.turned ? "pull side" : "pull", q.x, q.y + (renderer.size.turned ? 0 : 20), t("tut." + mode()));
          } else hud.hand(null);
          if (run.tutorial && run.level === 1 && run.stats.turns >= 2 && !told.water) {
            told.water = 1;
            hud.hint(t("hint.again"), 3);
          }
          if (keys && run.phase === "aim") {
            keys.a += (keys.right - keys.left) * 0.032 * (keys.fast = Math.min(2, keys.right || keys.left ? (keys.fast || 0.4) + 0.05 : 0.4));
            keys.power = Math.max(PIP.min, Math.min(1, keys.power + (keys.up - keys.down) * 0.02));
            setAim(run, keys.a, keys.power);
          }
        },
        draw(run, o) {
          renderer.render(run, {
            ...o,
            aim: run.phase === "aim" ? aim : null
          });
        },
        pointer(type, p, run) {
          if (type === "hover") return;
          if (type === "cancel") {
            grab = null;
            aim = null;
            return;
          }
          if (type === "down") {
            grab = {
              x: p.x,
              y: p.y
            };
            keys = null;
            aim = null;
            if (run.phase === "aim" && mode() === "point") fromPointer(run, p);
            return;
          }
          if (!grab) return;
          if (run.phase !== "aim") {
            if (type === "up") grab = null;
            aim = null;
            return;
          }
          if (type === "move") fromPointer(run, p);
          else {
            fromPointer(run, p);
            shoot(run);
            grab = null;
          }
        },
        key(name, down, run) {
          if (![
            "left",
            "right",
            "up",
            "down",
            "fire",
            "enter"
          ].includes(name)) return false;
          if (run.phase !== "aim") return true;
          if (!keys) {
            if (!down) return true;
            const f = run.foes.filter((x) => x.on).sort((a, b) => Math.hypot(a.x - run.pip.x, a.y - run.pip.y) - Math.hypot(b.x - run.pip.x, b.y - run.pip.y))[0];
            keys = {
              a: f ? Math.atan2(f.y - run.pip.y, f.x - run.pip.x) : -Math.PI / 2,
              power: 0.9,
              left: 0,
              right: 0,
              up: 0,
              down: 0
            };
            if (name === "fire" || name === "enter") {
              setAim(run, keys.a, keys.power);
              return true;
            }
          }
          if (name === "fire" || name === "enter") {
            if (down) {
              setAim(run, keys.a, keys.power);
              shoot(run);
            }
            return true;
          }
          keys[name] = down ? 1 : 0;
          return true;
        },
        cancel() {
          grab = null;
          aim = null;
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
          "tip.arrow",
          "tip.bank",
          "tip.melt"
        ][run.seed % 3]
      };
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/FLOEDOWN/src/main.js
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
