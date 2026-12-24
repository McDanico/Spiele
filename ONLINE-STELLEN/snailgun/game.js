// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/meta/common.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/meta/content.js
  var GAME = {
    id: "snailgun",
    name: "SNAILGUN",
    logo: [
      "SNAIL",
      "GUN"
    ]
  };
  var CONTROL_MODES = [
    "point",
    "slide"
  ];
  var SETTINGS = {};
  var SETTING_TOGGLES = [];
  var WORLDS = [
    "burrow",
    "pipe",
    "mushroom",
    "icehole",
    "lava"
  ];
  var LEVELS_PER_WORLD = 4;
  var ITEMS = [
    ...items("coat", {
      olive: "common",
      peach: "common",
      sky: "common",
      violet: "rare",
      rose: "rare",
      mint: "rare",
      ghost: "epic",
      magma: "epic",
      gold: "legendary"
    }),
    ...items("hat", {
      none: "common",
      cap: "common",
      beanie: "common",
      helmet: "rare",
      party: "rare",
      phones: "rare",
      wizard: "epic",
      propeller: "epic",
      crown: "legendary"
    }),
    ...items("shell", {
      swirl: "common",
      plum: "common",
      candy: "rare",
      ocean: "rare",
      galaxy: "epic"
    }),
    ...nationItems("shell"),
    ...items("slime", {
      lime: "common",
      aqua: "common",
      berry: "rare",
      honey: "rare",
      star: "epic",
      rainbow: "legendary"
    })
  ];
  var DEFAULTS = {
    coat: "coat_olive",
    hat: "hat_none",
    shell: "shell_swirl",
    slime: "slime_lime"
  };
  var TRAILS = {
    lime: [
      "#b6ff3c",
      "#eaffb0"
    ],
    aqua: [
      "#4af0e0",
      "#d8fffb"
    ],
    berry: [
      "#ff5ab4",
      "#ffd0ea"
    ],
    honey: [
      "#ffb52a",
      "#ffe9b0"
    ],
    star: [
      "#ffe14a",
      "#fff8d0"
    ],
    rainbow: [
      "#ff5a5a",
      "#ffd23f",
      "#6be06a",
      "#5ab4ff",
      "#c07aff"
    ]
  };
  var SWATCH = (it) => it.slot === "slime" ? band(TRAILS[it.key]) : null;
  var LEVEL_UNLOCKS = [
    "hat_cap",
    "shell_plum",
    "coat_peach",
    "slime_aqua",
    "shell_de",
    "hat_beanie",
    "coat_sky",
    "hat_helmet",
    "slime_berry",
    "shell_at",
    "coat_violet",
    "hat_party",
    "shell_ch",
    "shell_candy",
    "coat_rose",
    "hat_phones",
    "slime_honey",
    "shell_fr",
    "coat_mint",
    "shell_ocean",
    "hat_wizard",
    "coat_ghost",
    "shell_galaxy",
    "slime_star",
    "hat_propeller",
    "coat_magma",
    "slime_rainbow",
    "coat_gold",
    "hat_crown"
  ];
  var ALBUM = [
    {
      title: "world.0",
      items: [
        "acorn",
        "button",
        "marble",
        "fossil"
      ]
    },
    {
      title: "world.1",
      items: [
        "screw",
        "duck",
        "coin",
        "diamond"
      ]
    },
    {
      title: "world.2",
      items: [
        "toadstool",
        "dewdrop",
        "feather",
        "fairy"
      ]
    },
    {
      title: "world.3",
      items: [
        "snowflake",
        "mitten",
        "icicle",
        "mammoth"
      ]
    },
    {
      title: "world.4",
      items: [
        "match",
        "pepper",
        "ember",
        "phoenix"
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
      base: 3,
      per: 0.5,
      coins: 100,
      xp: 90,
      max: true
    },
    {
      id: "combo",
      base: 12,
      per: 1.2,
      coins: 90,
      xp: 80,
      max: true
    },
    {
      id: "slips",
      base: 6,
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
      id: "leaves",
      base: 25,
      per: 2,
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
      25,
      80
    ]),
    {
      id: "slips50",
      test: (s2) => stat(s2, "slips") >= 50,
      xp: 200
    },
    {
      id: "leaves500",
      test: (s2) => stat(s2, "leaves") >= 500,
      xp: 250
    }
  ];
  var RIVALS = [
    {
      id: "one",
      score: 6e3,
      levels: 4,
      coins: 150
    },
    {
      id: "two",
      score: 4e4,
      levels: 8,
      coins: 350
    },
    {
      id: "three",
      score: 22e4,
      levels: 14,
      coins: 800
    }
  ];
  var RIVAL_GROW = 1.5;
  var DAILY = {
    bot: "casual",
    share: 0.8,
    min: 5e3,
    max: 9e4,
    maxTime: 600,
    maxLevel: 14
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/meta/cosmetics.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/meta/save.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/i18n/kit-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/i18n/more-de.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/i18n/de.js
  var de_default = {
    ...more_de_default,
    "title.first": "Nageln, schleimen, Salat retten!",
    "title.keys": "Pfeiltasten oder mit der Maus klicken",
    "set.c.point": "Zeigen",
    "set.c.slide": "Schieben",
    "set.c.note.point": "Tipp oder zieh an den Rand, Schnalle kriecht dorthin.",
    "set.c.note.slide": "Schieb irgendwo in die Richtung, in die Schnalle soll.",
    "card.twin": "Doppelnagel",
    "card.twin.t": "Schnalle schie\xDFt einen Nagel mehr.",
    "card.rate": "Schnellfeuer",
    "card.rate.t": "Die N\xE4gel kommen schneller.",
    "card.heavy": "Dicke N\xE4gel",
    "card.heavy.t": "Jeder Nagel trifft h\xE4rter.",
    "card.pierce": "Durchschlag",
    "card.pierce.t": "N\xE4gel fliegen durch einen K\xE4fer hindurch.",
    "card.slime": "Superschleim",
    "card.slime.t": "Der Schleim h\xE4lt l\xE4nger und reicht weiter.",
    "card.foot": "Flinker Fu\xDF",
    "card.foot.t": "Schnalle kriecht schneller.",
    "card.shell": "Panzerhaus",
    "card.shell.t": "F\xE4ngt in jeder Welle einen Biss ab.",
    "card.burst": "Knallk\xE4fer",
    "card.burst.t": "Getroffene platzen und rei\xDFen andere mit.",
    "card.salad": "Gr\xFCner Daumen",
    "card.salad.t": "Nach jeder Welle w\xE4chst mehr Salat nach.",
    "offer.title.nibbled": "ANGEKNABBERT!",
    "offer.text": "Weiter mit 2 Herzen und Schleim rundherum.",
    "offer.yes": "Weiterkriechen",
    "over.nibbled": "ANGEKNABBERT!",
    "over.kos": "Krabbler",
    "daily.title": "Tunnel des Tages",
    "rival.name": "Ameisenk\xF6nigin Antonia",
    "rival.short": "Antonia",
    "rival.one": "Prinzessin",
    "rival.two": "K\xF6nigin",
    "rival.three": "Kaiserin der Tiefe",
    "rival.starts": "Antonia ruft ihr Volk",
    "rival.out": "{r} hat bei {n} aufgegeben!",
    "rival.next": "Als N\xE4chstes: {x} mit {n}",
    "ban.rival": "ANTONIA GESCHLAGEN!",
    "world.0": "Erdbau",
    "world.1": "Altes Rohr",
    "world.2": "Pilzschacht",
    "world.3": "Eisloch",
    "world.4": "Lavaschlund",
    "album.acorn": "Eichel",
    "album.button": "Knopf",
    "album.marble": "Murmel",
    "album.fossil": "Fossil",
    "album.screw": "Schraube",
    "album.duck": "Badeente",
    "album.coin": "M\xFCnze",
    "album.diamond": "Diamant",
    "album.toadstool": "Fliegenpilz",
    "album.dewdrop": "Tautropfen",
    "album.feather": "Feder",
    "album.fairy": "Fee",
    "album.snowflake": "Schneeflocke",
    "album.mitten": "F\xE4ustling",
    "album.icicle": "Eiszapfen",
    "album.mammoth": "Mammut",
    "album.match": "Streichholz",
    "album.pepper": "Chilischote",
    "album.ember": "Glutst\xFCck",
    "album.phoenix": "Ph\xF6nix",
    "slot.coat": "Farbe",
    "slot.shell": "Haus",
    "slot.slime": "Schleim",
    "item.coat_olive": "Olive",
    "item.coat_peach": "Pfirsich",
    "item.coat_sky": "Himmel",
    "item.coat_violet": "Veilchen",
    "item.coat_rose": "Rosa",
    "item.coat_mint": "Minze",
    "item.coat_ghost": "Geist",
    "item.coat_magma": "Magma",
    "item.coat_gold": "Gold",
    "item.shell_swirl": "Kringel",
    "item.shell_plum": "Pflaume",
    "item.shell_candy": "Bonbon",
    "item.shell_ocean": "Ozean",
    "item.shell_galaxy": "Galaxie",
    "item.slime_lime": "Limette",
    "item.slime_aqua": "Wasser",
    "item.slime_berry": "Beere",
    "item.slime_honey": "Honig",
    "item.slime_star": "Sternenstaub",
    "item.slime_rainbow": "Regenbogen",
    "task.kos": "Erwische {n} Krabbler",
    "task.slips": "Lass {n} Krabbler ausrutschen",
    "task.leaves": "Rette {n} Salatbl\xE4tter",
    "task.bosses": "Besiege die Kr\xF6te {n}-mal",
    "ach.kos100": "100 Krabbler erwischt",
    "ach.kos1000": "1.000 Krabbler erwischt",
    "ach.kos5000": "5.000 Krabbler erwischt",
    "ach.combo1": "25er-Serie",
    "ach.combo2": "80er-Serie",
    "ach.boss1": "Kr\xF6te besiegt",
    "ach.boss25": "Kr\xF6te 25-mal besiegt",
    "ach.slips50": "50 Krabbler ausgerutscht",
    "ach.leaves500": "500 Salatbl\xE4tter gerettet",
    "ban.boss": "DIE KR\xD6TE!",
    "ban.bossdown": "QUAK UND WEG!",
    "pop.block": "ABGEFANGEN!",
    "pop.heart": "+1 Herz",
    "pop.slip": "AUSGERUTSCHT!",
    "pop.leaves": "{n} Bl\xE4tter gerettet",
    "tut.point": "Hierhin tippen!",
    "tut.slide": "In diese Richtung schieben!",
    "hint.slime": "Dein Schleim ist eine Falle: Wer oben hineintappt, rutscht ab.",
    "hint.dry": "Schleim leer! Bleib kurz stehen.",
    "hint.rim": "Kriech dr\xFCber, dein Schleim wirft ihn runter!",
    "hint.gap": "Triff die Kr\xF6te nur im gr\xFCnen Licht!",
    "new.beetle": "Panzerk\xE4fer",
    "new.beetle.t": "Braucht viele N\xE4gel. Oder etwas Schleim!",
    "new.flea": "Floh",
    "new.flea.t": "H\xFCpft von Bahn zu Bahn.",
    "new.spitter": "Spucker",
    "new.spitter.t": "Bleibt stehen und spuckt Salz.",
    "new.woodlouse": "Kellerassel",
    "new.woodlouse.t": "Zerf\xE4llt in zwei Kleine. Schleim erwischt alle.",
    "new.baby": "Asselkind",
    "new.baby.t": "Klein und flink.",
    "new.wasp": "Wespe",
    "new.wasp.t": "Kreist im Tunnel nach oben.",
    "new.toad": "Die Kr\xF6te",
    "new.toad.t": "N\xE4gel treffen nur im gr\xFCnen Licht. Weg von der Zunge!",
    "new.salt": "Salz",
    "new.salt.t": "Trocknet Schleim weg. Schie\xDF es ab!",
    "tip.slime": "Tipp: Schleim am Rand gibt doppelte Punkte. Lass sie ruhig hochkommen!",
    "tip.leaf": "Tipp: Jedes gerettete Salatblatt bringt am Ende der Welle Punkte.",
    "tip.salt": "Tipp: Wenn du stehst, f\xFCllt sich der Schleim viel schneller."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/i18n/kit-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/i18n/more-en.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/i18n/en.js
  var en_default = {
    ...more_en_default,
    "title.first": "Nail them, slime them, save the salad!",
    "title.keys": "Arrow keys or click with the mouse",
    "set.c.point": "Point",
    "set.c.slide": "Slide",
    "set.c.note.point": "Tap or drag at the edge, Schnalle crawls there.",
    "set.c.note.slide": "Slide anywhere in the direction Schnalle should go.",
    "card.twin": "Double nail",
    "card.twin.t": "Schnalle fires one more nail.",
    "card.rate": "Rapid fire",
    "card.rate.t": "Nails come faster.",
    "card.heavy": "Thick nails",
    "card.heavy.t": "Every nail hits harder.",
    "card.pierce": "Right through",
    "card.pierce.t": "Nails fly through one bug.",
    "card.slime": "Super slime",
    "card.slime.t": "Slime stays longer and goes further.",
    "card.foot": "Quick foot",
    "card.foot.t": "Schnalle crawls faster.",
    "card.shell": "Armoured house",
    "card.shell.t": "Catches one bite in every wave.",
    "card.burst": "Popping bugs",
    "card.burst.t": "Bugs you hit burst and take others along.",
    "card.salad": "Green thumb",
    "card.salad.t": "More salad grows back after every wave.",
    "offer.title.nibbled": "NIBBLED!",
    "offer.text": "Go on with 2 hearts and slime all around.",
    "offer.yes": "Keep crawling",
    "over.nibbled": "NIBBLED!",
    "over.kos": "Bugs",
    "daily.title": "Tunnel of the day",
    "rival.name": "Ant Queen Antonia",
    "rival.short": "Antonia",
    "rival.one": "Princess",
    "rival.two": "Queen",
    "rival.three": "Empress of the deep",
    "rival.starts": "Antonia calls her people",
    "rival.out": "{r} gave up at {n}!",
    "rival.next": "Next: {x} with {n}",
    "ban.rival": "ANTONIA BEATEN!",
    "world.0": "Burrow",
    "world.1": "Old Pipe",
    "world.2": "Mushroom Shaft",
    "world.3": "Ice Hole",
    "world.4": "Lava Throat",
    "album.acorn": "Acorn",
    "album.button": "Button",
    "album.marble": "Marble",
    "album.fossil": "Fossil",
    "album.screw": "Screw",
    "album.duck": "Rubber duck",
    "album.coin": "Coin",
    "album.diamond": "Diamond",
    "album.toadstool": "Toadstool",
    "album.dewdrop": "Dewdrop",
    "album.feather": "Feather",
    "album.fairy": "Fairy",
    "album.snowflake": "Snowflake",
    "album.mitten": "Mitten",
    "album.icicle": "Icicle",
    "album.mammoth": "Mammoth",
    "album.match": "Match",
    "album.pepper": "Chili pepper",
    "album.ember": "Ember",
    "album.phoenix": "Phoenix",
    "slot.coat": "Colour",
    "slot.shell": "House",
    "slot.slime": "Slime",
    "item.coat_olive": "Olive",
    "item.coat_peach": "Peach",
    "item.coat_sky": "Sky",
    "item.coat_violet": "Violet",
    "item.coat_rose": "Rose",
    "item.coat_mint": "Mint",
    "item.coat_ghost": "Ghost",
    "item.coat_magma": "Magma",
    "item.coat_gold": "Gold",
    "item.shell_swirl": "Swirl",
    "item.shell_plum": "Plum",
    "item.shell_candy": "Candy",
    "item.shell_ocean": "Ocean",
    "item.shell_galaxy": "Galaxy",
    "item.slime_lime": "Lime",
    "item.slime_aqua": "Aqua",
    "item.slime_berry": "Berry",
    "item.slime_honey": "Honey",
    "item.slime_star": "Stardust",
    "item.slime_rainbow": "Rainbow",
    "task.kos": "Get {n} bugs",
    "task.slips": "Make {n} bugs slip",
    "task.leaves": "Save {n} salad leaves",
    "task.bosses": "Beat the toad {n} times",
    "ach.kos100": "100 bugs down",
    "ach.kos1000": "1,000 bugs down",
    "ach.kos5000": "5,000 bugs down",
    "ach.combo1": "Streak of 25",
    "ach.combo2": "Streak of 80",
    "ach.boss1": "Beat the toad",
    "ach.boss25": "Beat the toad 25 times",
    "ach.slips50": "50 bugs slipped",
    "ach.leaves500": "500 salad leaves saved",
    "ban.boss": "THE TOAD!",
    "ban.bossdown": "CROAKED!",
    "pop.block": "CAUGHT IT!",
    "pop.heart": "+1 heart",
    "pop.slip": "SLIPPED!",
    "pop.leaves": "{n} leaves saved",
    "tut.point": "Tap here!",
    "tut.slide": "Slide this way!",
    "hint.slime": "Your slime is a trap: whoever steps in it slips back down.",
    "hint.dry": "Out of slime! Stand still for a moment.",
    "hint.rim": "Crawl over it, your slime throws it down!",
    "hint.gap": "Hit the toad only in the green light!",
    "new.beetle": "Armoured beetle",
    "new.beetle.t": "Takes many nails. Or a little slime!",
    "new.flea": "Flea",
    "new.flea.t": "Hops from lane to lane.",
    "new.spitter": "Spitter",
    "new.spitter.t": "Stops and spits salt.",
    "new.woodlouse": "Woodlouse",
    "new.woodlouse.t": "Splits into two small ones. Slime gets them all.",
    "new.baby": "Baby louse",
    "new.baby.t": "Small and quick.",
    "new.wasp": "Wasp",
    "new.wasp.t": "Circles up the tunnel.",
    "new.toad": "The toad",
    "new.toad.t": "Nails only hit in the green light. Mind the tongue!",
    "new.salt": "Salt",
    "new.salt.t": "Dries up slime. Shoot it down!",
    "tip.slime": "Tip: Slime at the edge gives double points. Let them come up!",
    "tip.leaf": "Tip: Every saved salad leaf brings points at the end of the wave.",
    "tip.salt": "Tip: Slime fills up much faster while you stand still."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/core/data.js
  var LANES = 14;
  var LANE = Math.PI * 2 / LANES;
  var SNAIL = {
    v: 3.7,
    acc: 34,
    r: 0.2
  };
  var GUN = {
    every: 0.235,
    v: 1.9,
    w: 0.075
  };
  var SLIME = {
    cells: 72,
    time: 3.2,
    cost: 0.2,
    refill: 0.17,
    ko: 0.05,
    need: 0.16
  };
  var FOES = {
    ant: {
      w: 0.17,
      v: 0.15,
      hp: 1,
      pts: 50,
      from: 1,
      cost: 1
    },
    beetle: {
      w: 0.2,
      v: 0.11,
      hp: 4,
      pts: 120,
      from: 2,
      cost: 2
    },
    flea: {
      w: 0.15,
      v: 0.17,
      hp: 1,
      pts: 100,
      from: 3,
      cost: 1.4
    },
    spitter: {
      w: 0.19,
      v: 0.16,
      hp: 2,
      pts: 140,
      from: 5,
      cost: 2.2,
      stop: 0.5,
      every: 2.4
    },
    woodlouse: {
      w: 0.22,
      v: 0.12,
      hp: 3,
      pts: 130,
      from: 6,
      cost: 2.4
    },
    wasp: {
      w: 0.17,
      v: 0.19,
      hp: 1,
      pts: 130,
      from: 7,
      cost: 1.7
    },
    baby: {
      w: 0.14,
      v: 0.17,
      hp: 1,
      pts: 40,
      from: 99,
      cost: 0
    },
    toad: {
      w: 9,
      v: 0,
      hp: 30,
      pts: 1500,
      from: 98,
      cost: 0,
      boss: true
    }
  };
  var KINDS = Object.keys(FOES);
  var CRAWL = {
    v: 0.62,
    eat: 0.9
  };
  var SALT = {
    v: 0.5,
    w: 0.2,
    dry: 0.42
  };
  var BOSS = {
    hp: (k) => 26 + 16 * k + 4 * k * k,
    spin: 0.55,
    weak: 0.36,
    tongue: 2.6,
    aim: 0.95,
    out: 0.4,
    w: 0.24,
    call: 3.1
  };
  var WAVES = {
    boss: 4,
    budget: (n) => 10 + 3.6 * (n - 1) + 0.12 * (n - 1) ** 2,
    gap: (n) => 0.95 / (1 + 0.13 * (n - 1)),
    crowd: (n) => 7 + 1.8 * n,
    speed: (n) => 1 + 0.092 * (n - 1) + 5e-3 * Math.max(0, n - 9) ** 2,
    hp: (n) => Math.max(0, (n - 2) / 3.2)
  };
  var cardAfter = (n) => n === 1 || n % 2 === 0;
  var CARDS = {
    twin: {
      max: 2,
      by: 1
    },
    rate: {
      max: 4,
      by: 0.12
    },
    heavy: {
      max: 3,
      by: 1
    },
    pierce: {
      max: 2,
      by: 1
    },
    slime: {
      max: 3,
      by: 0.3
    },
    foot: {
      max: 3,
      by: 0.12
    },
    shell: {
      max: 1,
      by: 1
    },
    burst: {
      max: 3,
      by: 0.3
    },
    salad: {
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
    reason: "nibbled",
    combo: {
      step: 8,
      time: 2.6
    },
    wave: 100,
    intro: 1.1,
    clear: 1.6,
    pay: {
      ko: 0.32,
      xp: 0.75
    },
    stats: {
      slips: 0,
      leaves: 0
    },
    cards: CARDS,
    cardAfter
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/core/tunnel.js
  var shape = {
    rx: 4.6,
    ry: 6.2,
    dip: 0.6
  };
  var deep = (z) => 0.045 + 0.955 * Math.max(0, z) ** 1.8;
  var polar = (a, z) => {
    const r = deep(z);
    return {
      x: Math.cos(a) * shape.rx * r,
      y: Math.sin(a) * shape.ry * r + shape.dip * (1 - r),
      k: r
    };
  };
  var angleOf = (x, y) => Math.atan2(y / shape.ry, x / shape.rx);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/meta/progression.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/render/palette.js
  var INK = "#16102e";
  var WORLD = {
    burrow: {
      top: [
        "#3f8a4a",
        "#2c6a40"
      ],
      tuft: "#5cb85a",
      edge: "#8a5a3a",
      wall: [
        "#a86a42",
        "#925936"
      ],
      far: [
        "#4a2a34",
        "#3f2430"
      ],
      hole: "#1c1226",
      light: "#ffd9a0"
    },
    pipe: {
      top: [
        "#3a7a94",
        "#285c78"
      ],
      tuft: "#5aa4ba",
      edge: "#d0963a",
      wall: [
        "#3fae9a",
        "#339684"
      ],
      far: [
        "#1a4a5a",
        "#163e4e"
      ],
      hole: "#0c1c30",
      light: "#c0fff0"
    },
    mushroom: {
      top: [
        "#6a4ab0",
        "#503690"
      ],
      tuft: "#ff7ac0",
      edge: "#e0609c",
      wall: [
        "#a85ac8",
        "#924cb2"
      ],
      far: [
        "#442a78",
        "#3a2468"
      ],
      hole: "#1c103e",
      light: "#ffc8f4"
    },
    icehole: {
      top: [
        "#d8ecfa",
        "#a8cfee"
      ],
      tuft: "#ffffff",
      edge: "#eaf8ff",
      wall: [
        "#6ab4ea",
        "#58a0dc"
      ],
      far: [
        "#2a5298",
        "#244888"
      ],
      hole: "#101c4c",
      light: "#ffffff"
    },
    lava: {
      top: [
        "#4a2438",
        "#36182c"
      ],
      tuft: "#ff7a3a",
      edge: "#ffa03a",
      wall: [
        "#c8483a",
        "#b03a38"
      ],
      far: [
        "#5a1c3a",
        "#4c1834"
      ],
      hole: "#ff8a2a",
      light: "#ffe08a"
    }
  };
  var COAT = {
    olive: [
      "#d4d86a",
      "#9aa63a"
    ],
    peach: [
      "#ffc49a",
      "#e88e62"
    ],
    sky: [
      "#9ad4ff",
      "#5a9ae0"
    ],
    violet: [
      "#c4a0ff",
      "#8a5cdc"
    ],
    rose: [
      "#ffa8cc",
      "#e4649c"
    ],
    mint: [
      "#a4f0d0",
      "#52be96"
    ],
    ghost: [
      "#f4f6ff",
      "#b0b8e0"
    ],
    magma: [
      "#ff8a4a",
      "#c8283a"
    ],
    gold: [
      "#ffe05a",
      "#e09a1a"
    ]
  };
  var SHELL = {
    swirl: [
      "#ff8a4a"
    ],
    plum: [
      "#a04ad0"
    ],
    candy: [
      "#ff5a9a",
      "#ffffff",
      "#ff5a9a",
      "#ffffff"
    ],
    ocean: [
      "#2f9ae0",
      "#6ae0e0",
      "#2f9ae0"
    ],
    galaxy: [
      "#2a2470",
      "#6a3ac0",
      "#ff6ac0"
    ]
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/render/draw-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/render/figures.js
  function drawHero(c, { look = {}, t: t2 = 0, go = 0, kick: kick2 = 0, mood = "", slime = "#b6ff3c", f = -0.9 }) {
    const [a, b] = COAT[look.coat] || COAT.olive, w = Math.sin(t2 * 12) * 0.05 * go, ghost = look.coat === "ghost";
    c.save();
    if (ghost) c.globalAlpha *= 0.86;
    c.beginPath();
    c.moveTo(-0.72 - w, 0.12);
    c.quadraticCurveTo(-0.5, -0.1, -0.1, -0.12);
    c.lineTo(0.22, -0.16);
    c.quadraticCurveTo(0.3, -0.5, 0.42, -0.62);
    c.quadraticCurveTo(0.72, -0.7, 0.76, -0.42);
    c.quadraticCurveTo(0.74, -0.14, 0.62 + w, 0.13);
    c.closePath();
    paint(c, grad(c, -0.6, 0.15, a, b));
    c.beginPath();
    c.moveTo(-0.7 - w, 0.13);
    for (let i = 0; i <= 8; i++) c.lineTo(-0.7 + i * 0.165, 0.13 + (i % 2 ? 0.05 : 0) + Math.sin(t2 * 12 + i) * 0.02 * go);
    paint(c, null, slime, 0.08);
    for (const [x, y] of [
      [
        0.46,
        -1
      ],
      [
        0.76,
        -0.94
      ]
    ]) {
      const s2 = Math.sin(t2 * 3 + x * 9) * 0.03;
      tube(c, [
        x * 0.55 + 0.27,
        -0.56,
        x * 0.9 + 0.03,
        -0.75,
        x + s2,
        y + 0.06
      ], 0.075, a);
      c.save();
      c.translate(x + s2, y);
      eyes(c, 0, 0, 0, 0.125, f, mood, t2, 1);
      c.restore();
    }
    c.beginPath();
    if (mood === "dizzy") c.arc(0.62, -0.3, 0.07, Math.PI, 0);
    else c.arc(0.6, -0.43, mood === "happy" ? 0.11 : 0.08, 0.1, Math.PI - 0.5);
    paint(c, null, INK, 0.045);
    ell(c, 0.47, -0.35, 0.05, 0.03);
    c.fillStyle = "rgba(255,90,130,0.55)";
    c.fill();
    if (look.hat && look.hat !== "none") {
      c.save();
      c.translate(0.56, -0.62);
      c.scale(0.62, 0.62);
      hat(c, look.hat, t2);
      c.restore();
    }
    c.restore();
    c.save();
    c.translate(-0.16, -0.86 + kick2 * 0.14);
    rr(c, -0.13, -0.36, 0.26, 0.5, 0.05);
    paint(c, "#c8d0ea");
    rr(c, -0.18, -0.44, 0.36, 0.14, 0.04);
    paint(c, "#ffd23f");
    rr(c, -0.24, 0.02, 0.48, 0.16, 0.05);
    paint(c, "#6a5ab0");
    if (kick2 > 0.4) {
      star(c, 0, -0.6, 0.26 * kick2, 8, 0.5, t2 * 9);
      c.fillStyle = "#fff6b0";
      c.fill();
    }
    c.restore();
    const cols = colsOf(SHELL, look.shell);
    ell(c, -0.16, -0.42, 0.46, 0.43, -0.1);
    if (cols.length > 1) {
      flag(c, cols, [
        -0.64,
        -0.88,
        0.96,
        0.92
      ], look.shell === "candy" ? "v" : dirOf(look.shell));
      ell(c, -0.16, -0.42, 0.46, 0.43, -0.1);
      paint(c, null);
    } else paint(c, cols[0]);
    if (look.shell === "galaxy") for (const [x, y, r] of [
      [
        -0.36,
        -0.6,
        0.05
      ],
      [
        0.06,
        -0.62,
        0.04
      ],
      [
        -0.1,
        -0.2,
        0.05
      ],
      [
        0.12,
        -0.34,
        0.035
      ],
      [
        -0.42,
        -0.3,
        0.035
      ]
    ]) {
      star(c, x, y, r * 1.5, 4, 0.35);
      c.fillStyle = "#fff";
      c.fill();
    }
    c.beginPath();
    for (let i = 0; i <= 34; i++) {
      const q = i / 34, r = 0.36 * (1 - q * 0.93), g = 0.6 + q * T * 1.75;
      c.lineTo(-0.16 + Math.cos(g) * r, -0.42 + Math.sin(g) * r * 0.94);
    }
    paint(c, null, INK, 0.06);
    ell(c, -0.32, -0.64, 0.1, 0.05, -0.7);
    c.fillStyle = "rgba(255,255,255,0.7)";
    c.fill();
  }
  var legs = (c, t2, col, n = 3, len = 0.34, sp = 14) => {
    for (const s2 of [
      -1,
      1
    ]) for (let i = 0; i < n; i++) {
      const x = 0.16 - i * 0.18, k = Math.sin(t2 * sp + i * 2.1 + (s2 > 0 ? 0 : 3)) * 0.08;
      curve(c, [
        x,
        s2 * 0.1,
        x + 0.04 + k,
        s2 * len * 0.8,
        x - 0.06 + k * 1.6,
        s2 * len * 1.25
      ]);
      paint(c, null, INK, 0.085);
      curve(c, [
        x,
        s2 * 0.1,
        x + 0.04 + k,
        s2 * len * 0.8,
        x - 0.06 + k * 1.6,
        s2 * len * 1.25
      ]);
      paint(c, null, col, 0.03);
    }
  };
  var front = (c, x, q, r, mood = "angry") => {
    for (const s2 of [
      -1,
      1
    ]) {
      ell(c, x, s2 * q, r);
      paint(c, "#fff", INK, 0.045);
      ell(c, x + r * 0.4, s2 * q * 0.96, r * 0.52);
      c.fillStyle = INK;
      c.fill();
      if (mood === "angry") {
        c.beginPath();
        c.moveTo(x + r * 0.9, s2 * (q - r * 0.9));
        c.lineTo(x - r * 0.5, s2 * (q + r * 1.05));
        paint(c, null, INK, 0.07);
      }
    }
  };
  var feel = (c, x, t2, l = 0.26) => {
    for (const s2 of [
      -1,
      1
    ]) {
      curve(c, [
        x,
        s2 * 0.07,
        x + l * 0.6,
        s2 * 0.1,
        x + l,
        s2 * (0.2 + Math.sin(t2 * 8) * 0.04)
      ]);
      paint(c, null, INK, 0.05);
    }
  };
  var DRAW = {
    ant(c, { t: t2 }) {
      legs(c, t2, "#ff7a5a");
      ell(c, -0.32, 0, 0.25, 0.2);
      paint(c, "#e84a3a");
      ell(c, -0.36, -0.06, 0.1, 0.05);
      c.fillStyle = "rgba(255,255,255,0.45)";
      c.fill();
      ell(c, 0, 0, 0.13, 0.12);
      paint(c, "#ff6a4a");
      feel(c, 0.36, t2);
      ell(c, 0.26, 0, 0.21, 0.22);
      paint(c, "#ff6a4a");
      front(c, 0.33, 0.11, 0.085);
    },
    baby(c, { t: t2 }) {
      c.save();
      c.scale(0.8, 0.8);
      legs(c, t2 * 1.5, "#b8c4e8", 3, 0.26);
      ell(c, 0, 0, 0.3, 0.24);
      paint(c, "#b8c4e8");
      front(c, 0.16, 0.1, 0.1, "happy");
      c.restore();
    },
    beetle(c, { t: t2, hurt = 0 }) {
      legs(c, t2 * 0.7, "#5a4ab0", 3, 0.42, 10);
      poly(c, [
        [
          0.36,
          -0.07
        ],
        [
          0.72,
          -0.13
        ],
        [
          0.62,
          0
        ],
        [
          0.72,
          0.13
        ],
        [
          0.36,
          0.07
        ]
      ]);
      paint(c, "#6a5ab0");
      ell(c, 0.3, 0, 0.2, 0.26);
      paint(c, "#4a3a90");
      front(c, 0.36, 0.14, 0.09);
      ell(c, -0.1, 0, 0.42, 0.37);
      paint(c, grad(c, -0.4, 0.4, "#8a6af0", "#5a3ac0"), INK, 0.07);
      c.beginPath();
      c.moveTo(0.3, 0);
      c.lineTo(-0.5, 0);
      paint(c, null, INK, 0.05);
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, -0.06, s2 * 0.19, 0.08);
        c.fillStyle = "#ffd23f";
        c.fill();
        ell(c, -0.3, s2 * 0.14, 0.055);
        c.fill();
      }
      if (hurt > 0.3) {
        curve(c, [
          0.12,
          -0.3,
          0,
          -0.18,
          0.1,
          -0.08,
          -0.04,
          0.04,
          0.04,
          0.16
        ]);
        paint(c, null, "#fff", 0.045);
      }
    },
    flea(c, { t: t2, hop = 0 }) {
      const j = Math.sin(Math.max(0, hop) * Math.PI) * 0.3;
      c.save();
      c.scale(1 + j, 1 + j);
      for (const s2 of [
        -1,
        1
      ]) {
        tube(c, [
          -0.12,
          s2 * 0.12,
          -0.02 + j,
          s2 * 0.42,
          -0.4 - j * 0.6,
          s2 * 0.4
        ], 0.07, "#5ad06a");
      }
      ell(c, -0.04, 0, 0.34, 0.24);
      paint(c, "#7af07a");
      for (const x of [
        -0.2,
        -0.06
      ]) {
        curve(c, [
          x,
          -0.2,
          x - 0.07,
          0,
          x,
          0.2
        ]);
        paint(c, null, "#3aa84a", 0.05);
      }
      front(c, 0.2, 0.12, 0.1);
      c.restore();
    },
    spitter(c, { t: t2, wind = 0 }) {
      legs(c, t2 * 0.6, "#ffe07a", 4, 0.32, 8);
      ell(c, -0.18, 0, 0.36 + wind * 0.06, 0.29 + wind * 0.09);
      paint(c, "#ffb52a");
      for (const [x, y] of [
        [
          -0.3,
          -0.12
        ],
        [
          -0.12,
          0.12
        ],
        [
          -0.36,
          0.08
        ]
      ]) {
        ell(c, x, y, 0.06);
        c.fillStyle = "#fff3c0";
        c.fill();
      }
      ell(c, 0.18, 0, 0.23, 0.23);
      paint(c, "#ffd23f");
      front(c, 0.2, 0.15, 0.09);
      ell(c, 0.42, 0, 0.07 + wind * 0.07, 0.09 + wind * 0.05);
      paint(c, wind > 0.4 ? "#fff" : "#e87a1a");
    },
    woodlouse(c, { t: t2 }) {
      legs(c, t2, "#a8b4dc", 5, 0.3, 12);
      feel(c, 0.36, t2, 0.2);
      ell(c, 0, 0, 0.46, 0.32);
      paint(c, "#7a86bc", INK, 0.065);
      c.save();
      ell(c, 0, 0, 0.43, 0.29);
      c.clip();
      for (let i = 0; i < 5; i++) {
        const x = 0.16 - i * 0.15;
        c.beginPath();
        c.moveTo(x, -0.4);
        c.quadraticCurveTo(x - 0.12, 0, x, 0.4);
        paint(c, null, INK, 0.05);
      }
      ell(c, -0.1, -0.17, 0.3, 0.05);
      c.fillStyle = "rgba(255,255,255,0.35)";
      c.fill();
      c.restore();
      front(c, 0.33, 0.12, 0.08);
    },
    wasp(c, { t: t2 }) {
      const w = Math.sin(t2 * 60) * 0.25;
      for (const s2 of [
        -1,
        1
      ]) {
        c.save();
        c.translate(0, s2 * 0.12);
        c.rotate(s2 * (1.9 + w));
        ell(c, 0.26, 0, 0.28, 0.12);
        paint(c, "rgba(225,245,255,0.8)");
        c.restore();
      }
      poly(c, [
        [
          -0.48,
          -0.06
        ],
        [
          -0.72,
          0
        ],
        [
          -0.48,
          0.06
        ]
      ]);
      paint(c, INK);
      ell(c, -0.22, 0, 0.32, 0.19);
      paint(c, "#ffd23f");
      c.save();
      ell(c, -0.22, 0, 0.29, 0.165);
      c.clip();
      c.fillStyle = INK;
      for (const x of [
        -0.44,
        -0.27,
        -0.1
      ]) c.fillRect(x, -0.3, 0.08, 0.6);
      c.restore();
      feel(c, 0.3, t2, 0.2);
      ell(c, 0.2, 0, 0.2, 0.2);
      paint(c, "#ffb02a");
      front(c, 0.27, 0.11, 0.085);
    },
    // boss: the toad at the bottom, seen from the front
    toad(c, { t: t2, hurt = 0, out = false, f = Math.PI / 2 }) {
      const p = Math.sin(t2 * 2.4) * 0.03;
      ell(c, 0, 0.12, 1.12 + p, 0.92 - p);
      paint(c, grad(c, -0.7, 1, "#8ad04a", "#3f8a3a"), INK, 0.08);
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.52, -0.62, 0.36, 0.35);
        paint(c, "#8ad04a", INK, 0.08);
      }
      ell(c, 0, 0.44, 0.84, 0.5);
      c.fillStyle = "#e4f0a0";
      c.fill();
      for (const [x, y, r] of [
        [
          -0.86,
          0,
          0.1
        ],
        [
          0.88,
          0.06,
          0.09
        ],
        [
          -0.2,
          -0.42,
          0.08
        ],
        [
          0.16,
          -0.5,
          0.06
        ],
        [
          0.7,
          -0.16,
          0.06
        ],
        [
          -0.68,
          -0.2,
          0.06
        ]
      ]) {
        ell(c, x, y, r);
        paint(c, "#c0e86a", INK, 0.04);
      }
      eyes(c, 0, -0.63, 0.52, 0.23, f, hurt > 0.7 ? "scared" : "angry", t2);
      if (out) {
        ell(c, 0, 0.32, 0.5, 0.34);
        paint(c, "#7a1c4a", INK, 0.07);
      } else {
        c.beginPath();
        c.moveTo(-0.78, 0.18);
        c.quadraticCurveTo(-0.3, 0.52, 0, 0.36);
        c.quadraticCurveTo(0.3, 0.52, 0.78, 0.18);
        paint(c, null, INK, 0.08);
      }
      for (const s2 of [
        -1,
        1
      ]) {
        ell(c, s2 * 0.09, 0.02, 0.035, 0.05);
        c.fillStyle = INK;
        c.fill();
      }
      poly(c, [
        [
          -0.3,
          -0.72
        ],
        [
          -0.36,
          -1.12
        ],
        [
          -0.15,
          -0.94
        ],
        [
          0,
          -1.22
        ],
        [
          0.15,
          -0.94
        ],
        [
          0.36,
          -1.12
        ],
        [
          0.3,
          -0.72
        ]
      ]);
      paint(c, "#ffd23f", INK, 0.07);
      if (hurt > 0.45) {
        rr(c, 0.3, 0.52, 0.32, 0.12, 0.04);
        paint(c, "#ffe6c0", INK, 0.045);
      }
    }
  };
  var nail = (c, heavy = 0) => {
    const w = 0.05 + heavy * 0.014;
    poly(c, [
      [
        -0.36,
        0
      ],
      [
        -0.24,
        -w
      ],
      [
        0.2,
        -w
      ],
      [
        0.2,
        w
      ],
      [
        -0.24,
        w
      ]
    ]);
    paint(c, "#eef2ff", INK, 0.045);
    rr(c, 0.18, -0.13, 0.08, 0.26, 0.02);
    paint(c, "#c8d0ea", INK, 0.045);
  };
  var salt = (c, t2) => {
    c.save();
    c.rotate(t2 * 6);
    rr(c, -0.17, -0.17, 0.34, 0.34, 0.05);
    paint(c, "#fff", INK, 0.06);
    rr(c, -0.1, -0.1, 0.12, 0.12, 0.03);
    c.fillStyle = "#c8dcff";
    c.fill();
    c.restore();
  };
  function lettuce(c, t2, i) {
    const w = Math.sin(t2 * 1.6 + i) * 0.04;
    c.save();
    c.rotate(w);
    c.beginPath();
    c.moveTo(-0.06, 0);
    for (let k = 0; k <= 12; k++) {
      const a = -1.9 + k * 3.8 / 12, r = 0.44 + (k % 2 ? 0.07 : 0);
      c.lineTo(0.42 + Math.cos(a) * r * 0.95, Math.sin(a) * r);
    }
    c.closePath();
    paint(c, i % 2 ? "#8ae04a" : "#a4ec5a", INK, 0.06);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0.66, 0);
    for (const s2 of [
      -1,
      1
    ]) {
      c.moveTo(0.22, 0);
      c.lineTo(0.42, s2 * 0.2);
      c.moveTo(0.44, 0);
      c.lineTo(0.62, s2 * 0.17);
    }
    paint(c, null, "#e4ffb0", 0.055);
    c.restore();
  }
  var W = "#ffffff";
  var G = "#ffd23f";
  var R = "#ff5a5a";
  var B = "#4ab4ff";
  var N = "#6ad05a";
  var O = "#ff9a3a";
  var V = "#a87aff";
  var P = "#ff8ac0";
  var S2 = "#c4c9e4";
  var M = "#a4683c";
  var Y = "#fff0c0";
  var FINDS = {
    acorn: [
      [
        "e",
        0,
        0.12,
        0.27,
        0.32,
        O
      ],
      [
        "p",
        [
          [
            -0.07,
            0.4
          ],
          [
            0.07,
            0.4
          ],
          [
            0,
            0.52
          ]
        ],
        O
      ],
      [
        "e",
        0,
        -0.12,
        0.34,
        0.18,
        M
      ],
      [
        "l",
        [
          0,
          -0.26,
          0.02,
          -0.36,
          0.1,
          -0.44
        ],
        0.07,
        M
      ],
      [
        "h",
        -0.1,
        0.1,
        0.06
      ]
    ],
    button: [
      [
        "e",
        0,
        0,
        0.42,
        0.42,
        B
      ],
      [
        "e",
        0,
        0,
        0.29,
        0.29,
        "#8ad0ff"
      ],
      [
        "d",
        -0.09,
        -0.09,
        0.05
      ],
      [
        "d",
        0.09,
        -0.09,
        0.05
      ],
      [
        "d",
        -0.09,
        0.09,
        0.05
      ],
      [
        "d",
        0.09,
        0.09,
        0.05
      ]
    ],
    marble: [
      [
        "e",
        0,
        0,
        0.42,
        0.42,
        "#c0f0ff"
      ],
      [
        "l",
        [
          -0.2,
          0.18,
          -0.16,
          -0.12,
          0.02,
          0,
          0.18,
          0.12,
          0.2,
          -0.18
        ],
        0.12,
        P
      ],
      [
        "h",
        -0.16,
        -0.2,
        0.09
      ]
    ],
    fossil: [
      [
        "e",
        0,
        0,
        0.46,
        0.4,
        "#c4b49a"
      ],
      [
        "k",
        [
          0.28,
          0.06,
          0.26,
          -0.24,
          0,
          -0.24,
          -0.26,
          -0.22,
          -0.24,
          0.04,
          -0.2,
          0.24,
          0.02,
          0.2,
          0.16,
          0.14,
          0.12,
          0,
          0.06,
          -0.08,
          -0.04,
          -0.02
        ],
        0.09,
        "#7a6a5a"
      ]
    ],
    screw: [
      [
        "e",
        0,
        -0.32,
        0.28,
        0.12,
        S2
      ],
      [
        "k",
        [
          -0.12,
          -0.34,
          0,
          -0.32,
          0.12,
          -0.34
        ],
        0.06
      ],
      [
        "p",
        [
          [
            -0.1,
            -0.2
          ],
          [
            0.1,
            -0.2
          ],
          [
            0.09,
            0.26
          ],
          [
            0,
            0.48
          ],
          [
            -0.09,
            0.26
          ]
        ],
        S2
      ],
      [
        "k",
        [
          -0.12,
          -0.06,
          0,
          -0.02,
          0.12,
          -0.1
        ],
        0.05
      ],
      [
        "k",
        [
          -0.12,
          0.08,
          0,
          0.12,
          0.12,
          0.04
        ],
        0.05
      ],
      [
        "k",
        [
          -0.1,
          0.22,
          0,
          0.26,
          0.1,
          0.18
        ],
        0.05
      ]
    ],
    duck: [
      [
        "e",
        -0.04,
        0.16,
        0.38,
        0.24,
        G
      ],
      [
        "e",
        0.14,
        -0.18,
        0.23,
        0.22,
        G
      ],
      [
        "p",
        [
          [
            0.32,
            -0.2
          ],
          [
            0.52,
            -0.12
          ],
          [
            0.32,
            -0.05
          ]
        ],
        O
      ],
      [
        "d",
        0.2,
        -0.22,
        0.04
      ],
      [
        "k",
        [
          -0.24,
          0.1,
          -0.08,
          0.26,
          0.08,
          0.12
        ],
        0.05
      ]
    ],
    coin: [
      [
        "e",
        0,
        0,
        0.42,
        0.42,
        G
      ],
      [
        "e",
        0,
        0,
        0.29,
        0.29,
        "#ffe98a"
      ],
      [
        "s",
        0,
        0,
        0.2,
        5,
        0.45,
        O
      ]
    ],
    diamond: [
      [
        "p",
        [
          [
            -0.26,
            -0.3
          ],
          [
            0.26,
            -0.3
          ],
          [
            0.46,
            -0.06
          ],
          [
            0,
            0.42
          ],
          [
            -0.46,
            -0.06
          ]
        ],
        "#8ae8ff"
      ],
      [
        "p",
        [
          [
            -0.14,
            -0.06
          ],
          [
            0.14,
            -0.06
          ],
          [
            0,
            0.42
          ]
        ],
        W
      ],
      [
        "k",
        [
          -0.46,
          -0.06,
          0,
          -0.06,
          0.46,
          -0.06
        ],
        0.045
      ],
      [
        "h",
        -0.24,
        -0.18,
        0.05
      ]
    ],
    toadstool: [
      [
        "r",
        -0.12,
        -0.02,
        0.24,
        0.44,
        0.1,
        Y
      ],
      [
        "p",
        [
          [
            -0.46,
            0.06
          ],
          [
            -0.36,
            -0.24
          ],
          [
            -0.14,
            -0.42
          ],
          [
            0.14,
            -0.42
          ],
          [
            0.36,
            -0.24
          ],
          [
            0.46,
            0.06
          ]
        ],
        R
      ],
      [
        "d",
        -0.18,
        -0.16,
        0.08,
        0.08,
        W
      ],
      [
        "d",
        0.12,
        -0.26,
        0.07,
        0.07,
        W
      ],
      [
        "d",
        0.22,
        -0.04,
        0.06,
        0.06,
        W
      ]
    ],
    dewdrop: [
      [
        "p",
        [
          [
            0,
            -0.46
          ],
          [
            0.2,
            -0.1
          ],
          [
            -0.2,
            -0.1
          ]
        ],
        B
      ],
      [
        "e",
        0,
        0.12,
        0.3,
        0.3,
        B
      ],
      [
        "p",
        [
          [
            0,
            -0.36
          ],
          [
            0.17,
            -0.04
          ],
          [
            -0.17,
            -0.04
          ]
        ],
        B
      ],
      [
        "h",
        -0.1,
        0.06,
        0.09
      ]
    ],
    feather: [
      [
        "l",
        [
          -0.28,
          0.44,
          -0.1,
          0.1,
          0.2,
          -0.3
        ],
        0.05,
        W
      ],
      [
        "e",
        0.06,
        -0.12,
        0.17,
        0.4,
        V,
        0.6
      ],
      [
        "k",
        [
          -0.24,
          0.36,
          -0.04,
          0.06,
          0.2,
          -0.36
        ],
        0.045,
        W
      ]
    ],
    fairy: [
      [
        "e",
        -0.22,
        -0.1,
        0.2,
        0.28,
        "#c0fff0",
        -0.5
      ],
      [
        "e",
        0.22,
        -0.1,
        0.2,
        0.28,
        "#c0fff0",
        0.5
      ],
      [
        "p",
        [
          [
            0,
            -0.12
          ],
          [
            0.22,
            0.4
          ],
          [
            -0.22,
            0.4
          ]
        ],
        P
      ],
      [
        "e",
        0,
        -0.22,
        0.16,
        0.16,
        "#ffd9b0"
      ],
      [
        "d",
        -0.05,
        -0.22,
        0.025
      ],
      [
        "d",
        0.06,
        -0.22,
        0.025
      ],
      [
        "s",
        0,
        -0.42,
        0.1,
        5,
        0.45,
        G
      ]
    ],
    snowflake: [
      [
        "k",
        [
          0,
          -0.44,
          0,
          0,
          0,
          0.44
        ],
        0.15
      ],
      [
        "k",
        [
          -0.38,
          -0.22,
          0,
          0,
          0.38,
          0.22
        ],
        0.15
      ],
      [
        "k",
        [
          -0.38,
          0.22,
          0,
          0,
          0.38,
          -0.22
        ],
        0.15
      ],
      [
        "k",
        [
          0,
          -0.44,
          0,
          0,
          0,
          0.44
        ],
        0.08,
        "#c0ecff"
      ],
      [
        "k",
        [
          -0.38,
          -0.22,
          0,
          0,
          0.38,
          0.22
        ],
        0.08,
        "#c0ecff"
      ],
      [
        "k",
        [
          -0.38,
          0.22,
          0,
          0,
          0.38,
          -0.22
        ],
        0.08,
        "#c0ecff"
      ],
      [
        "e",
        0,
        0,
        0.13,
        0.13,
        W
      ]
    ],
    mitten: [
      [
        "e",
        0.27,
        -0.02,
        0.1,
        0.16,
        R,
        0.6
      ],
      [
        "r",
        -0.24,
        -0.42,
        0.44,
        0.66,
        0.2,
        R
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
    icicle: [
      [
        "p",
        [
          [
            -0.34,
            -0.42
          ],
          [
            -0.08,
            -0.42
          ],
          [
            -0.2,
            0.18
          ]
        ],
        "#a8e4ff"
      ],
      [
        "p",
        [
          [
            -0.12,
            -0.42
          ],
          [
            0.18,
            -0.42
          ],
          [
            0.04,
            0.48
          ]
        ],
        "#c8f0ff"
      ],
      [
        "p",
        [
          [
            0.14,
            -0.42
          ],
          [
            0.38,
            -0.42
          ],
          [
            0.28,
            0.06
          ]
        ],
        "#a8e4ff"
      ],
      [
        "h",
        0,
        -0.2,
        0.06
      ]
    ],
    mammoth: [
      [
        "e",
        0.08,
        0.06,
        0.36,
        0.3,
        M
      ],
      [
        "e",
        -0.2,
        -0.14,
        0.24,
        0.24,
        M
      ],
      [
        "l",
        [
          -0.36,
          -0.06,
          -0.48,
          0.16,
          -0.36,
          0.38
        ],
        0.12,
        M
      ],
      [
        "k",
        [
          -0.24,
          0.06,
          -0.3,
          0.3,
          -0.12,
          0.28
        ],
        0.08,
        W
      ],
      [
        "d",
        -0.26,
        -0.18,
        0.035
      ],
      [
        "r",
        -0.1,
        0.26,
        0.16,
        0.18,
        0.04,
        M
      ],
      [
        "r",
        0.24,
        0.26,
        0.16,
        0.18,
        0.04,
        M
      ]
    ],
    match: [
      [
        "r",
        -0.05,
        -0.14,
        0.1,
        0.62,
        0.02,
        Y
      ],
      [
        "e",
        0,
        -0.26,
        0.17,
        0.22,
        O
      ],
      [
        "e",
        0,
        -0.2,
        0.08,
        0.12,
        G
      ],
      [
        "e",
        0,
        -0.12,
        0.07,
        0.07,
        R
      ]
    ],
    pepper: [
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
    ember: [
      [
        "p",
        [
          [
            -0.4,
            0.2
          ],
          [
            -0.24,
            -0.18
          ],
          [
            0.12,
            -0.28
          ],
          [
            0.42,
            0.02
          ],
          [
            0.28,
            0.34
          ],
          [
            -0.2,
            0.38
          ]
        ],
        "#4a3040"
      ],
      [
        "k",
        [
          -0.22,
          0.14,
          -0.04,
          0,
          0.02,
          -0.18
        ],
        0.09,
        O
      ],
      [
        "k",
        [
          -0.04,
          0.02,
          0.16,
          0.06,
          0.26,
          0.22
        ],
        0.08,
        G
      ]
    ],
    phoenix: [
      [
        "p",
        [
          [
            -0.04,
            0.12
          ],
          [
            -0.4,
            0.46
          ],
          [
            -0.1,
            0.34
          ],
          [
            0,
            0.52
          ],
          [
            0.1,
            0.34
          ],
          [
            0.4,
            0.46
          ],
          [
            0.04,
            0.12
          ]
        ],
        O
      ],
      [
        "e",
        -0.27,
        -0.06,
        0.13,
        0.3,
        R,
        -0.7
      ],
      [
        "e",
        0.27,
        -0.06,
        0.13,
        0.3,
        R,
        0.7
      ],
      [
        "e",
        0,
        0.02,
        0.18,
        0.26,
        O
      ],
      [
        "e",
        0,
        -0.26,
        0.14,
        0.14,
        G
      ],
      [
        "p",
        [
          [
            -0.05,
            -0.38
          ],
          [
            0,
            -0.52
          ],
          [
            0.05,
            -0.38
          ]
        ],
        R
      ],
      [
        "d",
        -0.05,
        -0.27,
        0.025
      ],
      [
        "d",
        0.05,
        -0.27,
        0.025
      ]
    ]
  };
  var drawFind = (c, id) => parts(c, FINDS[id] || FINDS.acorn);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/render/view.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/render/renderer.js
  function createRenderer(canvas) {
    let ground = null, key = "", shake = 0, kick2 = 0, flow = 0;
    const v = createView(canvas, (z, zoom) => {
      const wide = z.w > z.h, top = wide ? 10 : Math.min(122, z.h * 0.15), low = wide ? 10 : Math.min(64, z.h * 0.075), H = z.h - top - low;
      z.s = Math.min(z.w / 10.4, H / (wide ? 10.4 : 11.5)) * zoom;
      const X = z.w / 2 / z.s * zoom - 0.62, Y2 = H / 2 / z.s * zoom - 0.62;
      shape.rx = Math.min(X, Y2 * 1.75);
      shape.ry = Math.min(Y2, X * 1.5);
      shape.dip = wide ? 0.35 : 0.6;
      z.cx = z.w / 2;
      z.cy = top + H / 2;
    }, () => {
      ground = null;
    }), { c, size } = v;
    const pt = (a, r) => ({
      x: size.cx + Math.cos(a) * shape.rx * r * size.s,
      y: size.cy + Math.sin(a) * shape.ry * r * size.s
    });
    const out = (a) => {
      const p = polar(a - 0.02, 1), q = polar(a + 0.02, 1);
      return Math.atan2(q.y - p.y, q.x - p.x) - Math.PI / 2;
    };
    const place = (a, z, k, fn, rot = out(a)) => {
      const p = polar(a, z);
      c.save();
      c.translate(size.cx + p.x * size.s, size.cy + p.y * size.s);
      c.rotate(rot);
      c.scale(size.s * k, size.s * k);
      fn();
      c.restore();
    };
    const ring = (q, z, extra = 0) => {
      const r = deep(z), y = size.cy + shape.dip * (1 - r) * size.s;
      q.beginPath();
      q.ellipse(size.cx, y, Math.max(0.1, shape.rx * r * size.s + extra), Math.max(0.1, shape.ry * r * size.s + extra), 0, 0, T);
    };
    function paintGround(id) {
      const W2 = WORLD[id], g = canvas.ownerDocument.createElement("canvas");
      g.width = Math.max(1, canvas.width);
      g.height = Math.max(1, canvas.height);
      const q = g.getContext("2d"), s2 = size.s;
      q.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
      let n = 9;
      const rnd = () => (n = n * 16807 % 2147483647) / 2147483647;
      const m = Math.max(size.w, size.h), bg = q.createRadialGradient(size.cx, size.cy, m * 0.2, size.cx, size.cy, m * 0.8);
      bg.addColorStop(0, W2.top[0]);
      bg.addColorStop(1, W2.top[1]);
      q.fillStyle = bg;
      q.fillRect(0, 0, size.w, size.h);
      q.lineCap = "round";
      for (let i = 0; i < 90 * size.w * size.h / s2 / s2 / 220; i++) {
        const x = rnd() * size.w, y2 = rnd() * size.h, k = s2 * (0.12 + rnd() * 0.16);
        q.strokeStyle = q.fillStyle = W2.tuft;
        q.globalAlpha = 0.5;
        if (id === "burrow" || id === "lava") {
          q.lineWidth = k * 0.35;
          for (const o of [
            -0.6,
            0,
            0.6
          ]) {
            q.beginPath();
            q.moveTo(x, y2);
            q.lineTo(x + o * k, y2 - k * (1.4 - Math.abs(o) * 0.5));
            q.stroke();
          }
        } else if (id === "pipe") {
          q.beginPath();
          q.arc(x, y2, k * 0.6, 0, T);
          q.fill();
        } else {
          q.beginPath();
          q.arc(x, y2, k * (0.5 + rnd()), 0, T);
          q.fill();
        }
      }
      q.globalAlpha = 1;
      ring(q, 1, s2 * 0.36);
      q.fillStyle = INK;
      q.fill();
      ring(q, 1, s2 * 0.3);
      q.fillStyle = W2.edge;
      q.fill();
      const mix = (a, b, t2) => {
        const p = (h) => [
          1,
          3,
          5
        ].map((i) => parseInt(h.slice(i, i + 2), 16)), x = p(a), y2 = p(b);
        return `rgb(${x.map((u, i) => Math.round(u + (y2[i] - u) * t2)).join()})`;
      };
      for (let i = 14; i > 0; i--) {
        ring(q, i / 14, i === 14 ? s2 * 0.06 : 0);
        q.fillStyle = mix(W2.far[i % 2], W2.wall[i % 2], (i / 14) ** 1.4);
        q.fill();
      }
      q.strokeStyle = INK;
      q.globalAlpha = 0.16;
      for (let i = 0; i < LANES; i++) {
        const a = (i + 0.5) * LANE, p = polar(a, 0), e = polar(a, 1);
        q.lineWidth = s2 * 0.05;
        q.beginPath();
        for (let z = 0; z <= 1.001; z += 0.1) {
          const o = polar(a, z);
          q.lineTo(size.cx + o.x * s2, size.cy + o.y * s2);
        }
        q.stroke();
      }
      q.globalAlpha = 1;
      const y = size.cy + shape.dip * s2, hole = q.createRadialGradient(size.cx, y, 0, size.cx, y, s2 * 2.4);
      hole.addColorStop(0, W2.hole);
      hole.addColorStop(0.35, W2.hole);
      hole.addColorStop(1, "rgba(20,12,40,0)");
      q.fillStyle = hole;
      ring(q, 0.72);
      q.fill();
      ring(q, 1, s2 * 0.06);
      q.strokeStyle = INK;
      q.lineWidth = s2 * 0.06;
      q.stroke();
      ground = g;
      key = id;
    }
    function render(run, o) {
      if (!size.w) return;
      v.begin(o.time);
      const id = WORLDS[worldOf(run.level, WORLDS.length)], W2 = WORLD[id], t2 = o.time, s2 = size.s, cols = TRAILS[v.look.slime] || TRAILS.lime, sn = run.snail;
      if (!ground || key !== id) paintGround(id);
      v.shake(o.shake);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(ground, 0, 0);
      c.restore();
      flow = (flow + v.dt * 0.22) % 0.25;
      for (let z = flow; z < 1; z += 0.25) {
        ring(c, z);
        c.strokeStyle = W2.light;
        c.globalAlpha = 0.16 * z;
        c.lineWidth = s2 * 0.14 * z;
        c.stroke();
      }
      c.globalAlpha = 1;
      {
        const a0 = sn.a - 0.07, a1 = sn.a + 0.07;
        c.beginPath();
        for (const [a, list2] of [
          [
            a0,
            [
              0.05,
              0.3,
              0.6,
              1
            ]
          ],
          [
            a1,
            [
              1,
              0.6,
              0.3,
              0.05
            ]
          ]
        ]) for (const z of list2) {
          const p = polar(a, z);
          c.lineTo(size.cx + p.x * s2, size.cy + p.y * s2);
        }
        c.closePath();
        c.fillStyle = W2.light;
        c.globalAlpha = 0.16;
        c.fill();
        c.globalAlpha = 1;
      }
      for (let i = 0; i < LANES; i++) {
        const a = i * LANE, p = pt(a, 1);
        if (run.leaves[i]) {
          const e = pt(a, 1 + 0.02);
          c.save();
          c.translate(e.x, e.y);
          c.rotate(out(a));
          c.scale(s2 * 0.86, s2 * 0.86);
          lettuce(c, t2, i);
          c.restore();
        } else {
          c.save();
          c.translate(p.x, p.y);
          c.rotate(out(a));
          c.scale(s2, s2);
          ell(c, 0.2, 0, 0.1, 0.13);
          paint(c, "#6a4a34", INK, 0.05);
          c.restore();
        }
      }
      slimeRing(run, t2, cols);
      if (run.boss && run.phase !== "over") warts(run, t2);
      const list = [
        ...run.foes
      ].filter((f) => !f.boss).sort((a, b) => a.z - b.z);
      for (const f of list) if (!f.rim) foe(f, t2, run);
      if (run.boss) toad(run, t2);
      for (const b of run.salt) place(b.a, b.z, 0.35 + deep(b.z) * 0.85, () => salt(c, t2 + b.id));
      for (const k of run.nails) if (!(run.boss && k.z < 0.42)) place(k.a, k.z, 0.3 + deep(k.z) * 0.75, () => nail(c, run.cards.heavy || 0));
      for (const f of list) if (f.rim) foe(f, t2, run);
      if (run.boss?.tongue) tongue(run.boss, t2);
      hero(run, t2, cols);
      v.particles(o.particles);
      v.end(o.flash);
    }
    function slimeRing(run, t2, cols) {
      const n = SLIME.cells, st = T / n, s2 = size.s;
      c.lineCap = "round";
      const list = [];
      for (let i = 0; i < n; i++) if (run.slime[i] > 0) list.push(i);
      const seg = (i) => {
        const a = i * st, p = pt(a, 1), q = pt(a + st, 1);
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.lineTo(q.x, q.y);
      };
      c.strokeStyle = INK;
      c.lineWidth = s2 * 0.44;
      for (const i of list) {
        seg(i);
        c.stroke();
      }
      for (const i of list) {
        const u = clamp(run.slime[i] / 1.1, 0.25, 1);
        c.globalAlpha = 0.35 + 0.65 * u;
        c.strokeStyle = cols.length > 2 ? cols[Math.floor(i / 2) % cols.length] : cols[0];
        c.lineWidth = s2 * 0.31;
        seg(i);
        c.stroke();
      }
      c.globalAlpha = 1;
      c.fillStyle = cols[cols.length > 2 ? 1 : 1];
      for (const i of list) if (i % 3 === 0) {
        const p = pt((i + 0.5) * st, 1 + 0.012 * Math.sin(t2 * 3 + i));
        c.beginPath();
        c.arc(p.x, p.y, s2 * (0.05 + 0.03 * Math.sin(t2 * 4 + i * 2)), 0, T);
        c.fill();
      }
    }
    function hero(run, t2, cols) {
      const n = run.snail, go = Math.min(1, Math.abs(n.v) / 2);
      shake = Math.max(0, shake - v.dt * 3);
      kick2 = Math.max(0, kick2 - v.dt * 9);
      if (run.safe > 0 && run.phase !== "over" && Math.sin(t2 * 28) > 0.2) c.globalAlpha = 0.45;
      place(n.a, 1, 1.12, () => {
        if (run.phase === "over") {
          c.translate(0, -run.phaseT * 2.4);
          c.rotate(run.phaseT * 5);
          c.scale(Math.max(0.15, 1 - run.phaseT * 0.6), Math.max(0.15, 1 - run.phaseT * 0.6));
        } else if (run.phase === "clear") c.translate(0, -Math.abs(Math.sin(t2 * 9)) * 0.14);
        c.scale(-n.dir, 1);
        drawHero(c, {
          look: v.look,
          t: t2,
          go,
          kick: kick2,
          slime: cols[0],
          mood: run.phase === "over" || shake > 0 ? "dizzy" : run.phase === "clear" ? "happy" : ""
        });
        if (run.shell > 0) {
          ell(c, 0, -0.45, 0.98, 0.92);
          c.globalAlpha = 0.28;
          c.fillStyle = "#c8b8ff";
          c.fill();
          c.globalAlpha = 0.9;
          paint(c, null, "#fff", 0.05);
          c.globalAlpha = 1;
        }
      }, out(n.a) - Math.PI / 2);
      c.globalAlpha = 1;
    }
    function foe(f, t2, run) {
      const k = (0.24 + deep(f.z) * 0.94) * (f.lit > 0 ? 1.12 : 1), eat = f.mode === "eat", dir = Math.sign(Math.sin(run.snail.a - f.a)) || 1, rot = f.rim && !eat ? out(f.a) + dir * Math.PI / 2 : out(f.a);
      place(f.a, f.z, k * 1.08, () => {
        ell(c, 0.02, 0.06, 0.5, 0.4);
        c.fillStyle = "rgba(0,0,0,0.22)";
        c.fill();
        if (eat) c.translate(0.1 + Math.sin(t2 * 22) * 0.06, 0);
        DRAW[f.kind](c, {
          t: t2 + f.id,
          hop: f.hop,
          wind: f.wind,
          hurt: 1 - f.hp / f.max
        });
        if (f.lit > 0.03) {
          c.globalAlpha = 0.45;
          ell(c, 0, 0, 0.46, 0.34);
          c.fillStyle = "#fff";
          c.fill();
          c.globalAlpha = 1;
        }
      }, rot);
    }
    const mid = () => ({
      x: size.cx,
      y: size.cy + shape.dip * size.s
    });
    function toad(run, t2) {
      const f = run.boss, m = mid(), k = size.s * (1.08 + (f.lit > 0 ? 0.08 : 0));
      c.save();
      c.translate(m.x, m.y);
      c.scale(k, k);
      DRAW.toad(c, {
        t: t2,
        hurt: 1 - f.hp / f.max,
        out: !!f.tongue?.out,
        f: out(run.snail.a)
      });
      if (f.lit > 0.03) {
        c.globalAlpha = 0.35;
        ell(c, 0, 0.1, 1.1, 0.9);
        c.fillStyle = "#fff";
        c.fill();
        c.globalAlpha = 1;
      }
      c.restore();
    }
    function warts(run, t2) {
      const f = run.boss, gaps = run.gaps(f), s2 = size.s, z = 0.55, near = (a) => Math.min(...gaps.map((g) => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g)))));
      for (const g of gaps) {
        c.beginPath();
        for (let i = 0; i <= 8; i++) {
          const p = polar(g - BOSS.weak + i * BOSS.weak / 4, 1);
          c.lineTo(size.cx + p.x * s2, size.cy + p.y * s2);
        }
        const m = mid();
        c.lineTo(m.x, m.y);
        c.closePath();
        c.fillStyle = "#b6ff6a";
        c.globalAlpha = 0.17 + 0.07 * Math.sin(t2 * 6);
        c.fill();
        c.globalAlpha = 1;
      }
      for (let i = 0; i < 30; i++) {
        const a = f.spin + i / 30 * T;
        if (near(a) < BOSS.weak + 0.05) continue;
        place(a, z, 1, () => {
          ell(c, 0, 0, 0.23, 0.25);
          paint(c, "#5a9a3a", INK, 0.055);
          ell(c, -0.04, -0.05, 0.09);
          c.fillStyle = "#c0e86a";
          c.fill();
        });
      }
    }
    function tongue(f, t2) {
      const T0 = f.tongue, s2 = size.s, m = mid(), p = pt(T0.a, 1.02);
      c.lineCap = "round";
      if (!T0.out) {
        c.beginPath();
        c.moveTo(m.x, m.y);
        for (let i = 0; i <= 6; i++) {
          const e = pt(T0.a - BOSS.w + i * BOSS.w / 3, 1);
          c.lineTo(e.x, e.y);
        }
        c.closePath();
        c.fillStyle = "#ff4a8a";
        c.globalAlpha = 0.28 + 0.16 * Math.sin(t2 * 26);
        c.fill();
        c.globalAlpha = 1;
        return;
      }
      const k = Math.min(1, (T0.t - BOSS.aim) / 0.07) * clamp((BOSS.aim + BOSS.out + 0.15 - T0.t) / 0.15, 0, 1), x = m.x + (p.x - m.x) * k, y = m.y + s2 * 0.3 + (p.y - m.y - s2 * 0.3) * k;
      for (const [col, w] of [
        [
          INK,
          0.74
        ],
        [
          "#ff5a9a",
          0.6
        ],
        [
          "#ff9ac4",
          0.2
        ]
      ]) {
        c.strokeStyle = col;
        c.lineWidth = s2 * w;
        c.beginPath();
        c.moveTo(m.x, m.y + s2 * 0.3);
        c.lineTo(x, y);
        c.stroke();
      }
      c.beginPath();
      c.arc(x, y, s2 * 0.46, 0, T);
      c.fillStyle = "#ff5a9a";
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = s2 * 0.07;
      c.stroke();
    }
    function title(time) {
      if (!size.w) return;
      v.begin(time);
      if (!ground || key !== "burrow") paintGround("burrow");
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(ground, 0, 0);
      c.restore();
      const s2 = size.s, cols = TRAILS[v.look.slime] || TRAILS.lime, wide = size.w > size.h, u = Math.min(size.w / (wide ? 10 : 4.6), size.h / (wide ? 5 : 9)), x = size.w * (wide ? 0.24 : 0.5), y = size.h * (wide ? 0.78 : 0.62), W2 = WORLD.burrow;
      for (let z = time * 0.2 % 0.25; z < 1; z += 0.25) {
        ring(c, z);
        c.strokeStyle = W2.light;
        c.globalAlpha = 0.15 * z;
        c.lineWidth = s2 * 0.14 * z;
        c.stroke();
      }
      c.globalAlpha = 1;
      c.lineCap = "round";
      for (const [col, w] of [
        [
          INK,
          0.42
        ],
        [
          cols[0],
          0.28
        ]
      ]) {
        c.strokeStyle = col;
        c.lineWidth = u * w;
        c.beginPath();
        for (let i = 0; i <= 20; i++) c.lineTo(x - u * 2.6 + i * u * 0.2, y + u * 0.28 + Math.sin(i * 0.5 + time) * u * 0.03);
        c.stroke();
      }
      c.fillStyle = cols[1];
      for (let i = 0; i < 7; i++) {
        c.beginPath();
        c.arc(x - u * (2.4 - i * 0.6 + time * 0.3 % 0.6), y + u * 0.28, u * 0.06, 0, T);
        c.fill();
      }
      const k = time * 1.4 % 1, side = Math.floor(time * 1.4) % 2 ? 1 : -1, put = (px, py, z, rot, fn) => {
        c.save();
        c.translate(px, py);
        c.rotate(rot);
        c.scale(u * z, u * z);
        fn();
        c.restore();
      }, gx = x - u * 0.25, top = y - u * (wide ? 2.7 : 3.1);
      put(gx + side * u * 1.5, top + u * 0.9, 1.25, Math.PI / 2, () => DRAW.ant(c, {
        t: time
      }));
      put(gx - side * u * 1.4, top + u * 0.4, 1.15, Math.PI / 2, () => DRAW.beetle(c, {
        t: time
      }));
      if (k < 0.5) {
        put(gx, top, 1.3, Math.PI / 2, () => DRAW.ant(c, {
          t: time * 1.3
        }));
        put(gx, y - u * 1.9 + (top - y + u * 2.1) * k * 2, 1.3, Math.PI / 2, () => nail(c, 1));
      } else put(gx, top, 1 + (k - 0.5) * 1.6, 0, () => {
        c.globalAlpha = 1.8 - k * 1.8;
        star(c, 0, 0, 0.6, 9, 0.6);
        paint(c, "#ffd23f");
        c.globalAlpha = 1;
      });
      put(x, y, 1.6, Math.sin(time * 2) * 0.03, () => drawHero(c, {
        look: v.look,
        t: time,
        go: 0.7,
        kick: Math.max(0, 1 - k * 6),
        slime: cols[0],
        mood: k > 0.55 ? "happy" : ""
      }));
      v.end(0);
    }
    return v.api({
      render,
      title,
      bump() {
        shake = 1;
      },
      fire() {
        kick2 = 1;
      },
      clear() {
        kick2 = 0;
      },
      toWorld: (sx, sy) => ({
        x: (sx - size.cx) / size.s,
        y: (sy - size.cy) / size.s
      }),
      icon: (kind) => v.icon((g) => {
        if (kind === "toad") {
          DRAW.toad(g, {
            t: 0.4
          });
          return;
        }
        if (kind === "salt") {
          salt(g, 0.1);
          return;
        }
        g.rotate(Math.PI / 2);
        DRAW[kind](g, {
          t: 0.4
        });
      }, kind === "toad" ? 2.7 : 1.35, kind === "toad" ? 0.55 : 0.48),
      portrait(cv, look, time = 0, mood = "") {
        const big = cv.classList.contains("mirror"), cols = TRAILS[look.slime] || TRAILS.lime, k = time * 1.2 % 1;
        v.onCanvas(cv, (g) => {
          for (const [col, w] of [
            [
              INK,
              0.27
            ],
            [
              null,
              0.17
            ]
          ]) for (let i = 0; i < 12; i++) {
            g.beginPath();
            g.moveTo(-1.1 + i * 0.18, 0.2);
            g.lineTo(-0.9 + i * 0.18, 0.2);
            g.lineCap = "round";
            g.strokeStyle = col || cols[(cols.length > 2 ? i : 0) % cols.length];
            g.lineWidth = w;
            g.stroke();
          }
          if (big && k < 0.4) {
            g.save();
            g.translate(-0.16, -1.5 - k * 2);
            g.rotate(Math.PI / 2);
            nail(g);
            g.restore();
          }
          drawHero(g, {
            look,
            t: time,
            go: 0.6,
            kick: big ? Math.max(0, 1 - k * 6) : 0,
            slime: cols[0],
            mood: mood === "sad" ? "dizzy" : "happy"
          });
        }, big ? 2.1 : 1.95, 0.76);
      },
      albumIcon: (cv, id, known) => v.album(cv, (g) => drawFind(g, id), known)
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/render/particles.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/audio/band.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/audio/music.js
  var BASS = [
    [
      0,
      0,
      2
    ],
    [
      3,
      0,
      1
    ],
    [
      6,
      12,
      1
    ],
    [
      7,
      10,
      1
    ],
    [
      10,
      7,
      2
    ],
    [
      13,
      3,
      1
    ],
    [
      14,
      5,
      1
    ]
  ];
  var TUNES = [
    [
      [
        2,
        74,
        1
      ],
      [
        3,
        77,
        1
      ],
      [
        5,
        79,
        2
      ],
      [
        8,
        81,
        1
      ],
      [
        10,
        79,
        1
      ],
      [
        11,
        77,
        2
      ],
      [
        18,
        74,
        1
      ],
      [
        19,
        77,
        1
      ],
      [
        21,
        79,
        2
      ],
      [
        24,
        84,
        2
      ],
      [
        27,
        81,
        3
      ],
      [
        34,
        77,
        1
      ],
      [
        35,
        79,
        1
      ],
      [
        37,
        81,
        2
      ],
      [
        40,
        82,
        1
      ],
      [
        42,
        81,
        1
      ],
      [
        43,
        77,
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
        53,
        74,
        2
      ],
      [
        56,
        69,
        1
      ],
      [
        58,
        72,
        1
      ],
      [
        59,
        74,
        4
      ]
    ],
    [
      [
        0,
        81,
        1
      ],
      [
        3,
        79,
        1
      ],
      [
        6,
        77,
        2
      ],
      [
        10,
        74,
        1
      ],
      [
        12,
        77,
        2
      ],
      [
        16,
        79,
        1
      ],
      [
        19,
        77,
        1
      ],
      [
        22,
        74,
        2
      ],
      [
        26,
        72,
        1
      ],
      [
        28,
        74,
        3
      ],
      [
        32,
        82,
        1
      ],
      [
        35,
        81,
        1
      ],
      [
        38,
        77,
        2
      ],
      [
        42,
        79,
        1
      ],
      [
        44,
        81,
        2
      ],
      [
        48,
        84,
        1
      ],
      [
        50,
        81,
        1
      ],
      [
        52,
        79,
        1
      ],
      [
        54,
        77,
        1
      ],
      [
        56,
        74,
        5
      ]
    ]
  ].map(byStep);
  var ROOT = [
    38,
    38,
    43,
    45
  ];
  var CH = [
    [
      62,
      65,
      69
    ],
    [
      62,
      65,
      69
    ],
    [
      62,
      67,
      70
    ],
    [
      61,
      64,
      69
    ]
  ];
  var WORLDS2 = [
    {
      key: 0,
      tune: 0,
      bpm: 104
    },
    {
      key: -2,
      tune: 1,
      bpm: 108
    },
    {
      key: 3,
      tune: 0,
      bpm: 100
    },
    {
      key: 5,
      tune: 1,
      bpm: 112
    },
    {
      key: -4,
      tune: 0,
      bpm: 118
    }
  ];
  function createMusic(a) {
    const line = byStep(BASS);
    return createBand(a, {
      bpm: (s2) => s2.scene === "play" ? WORLDS2[s2.world % 5].bpm + (s2.boss ? 14 : 0) : 92,
      filter: (s2) => s2.scene === "play" ? 5600 : s2.scene === "over" ? 800 : 2600,
      play(st, t2, len, s2) {
        const o = a.nodes.musicFilter, bar2 = st >> 4, i = st & 15, w = WORLDS2[s2.world % 5], play2 = s2.scene === "play", k = play2 ? w.key : 0, ch = CH[bar2].map((m) => m + k), root = ROOT[bar2] + k, n = TUNES[play2 ? w.tune : 0].get(st), b = line.get(i);
        if (s2.scene === "over") {
          if (i === 0 && bar2 % 2 === 0) pad2(a, o, t2, ch.map((m) => m - 12), len * 30, 0.9);
          return;
        }
        if (b) {
          bass(a, o, t2, root + b[0], len * b[1] * 1.2, play2 ? 0.95 : 0.6, 0.35);
          if (play2) tone(a, o, t2, {
            type: "sawtooth",
            from: 440 * 2 ** ((root + b[0] - 57) / 12),
            dur: 0.09,
            vol: 0.05
          });
        }
        if (i === 4 || i === 12 || i === 15) for (const m of ch) pluck(a, o, t2, m, play2 ? 0.34 : 0.2, "square", 0.06);
        if (n) lead(a, o, a.nodes.delaySend, t2, n[0] + k, len * n[1], play2 ? 0.62 : 0.4, "triangle");
        if ([
          5,
          9,
          14
        ].includes(st * 7 % 16)) tone(a, o, t2, {
          type: "sine",
          from: 500 + st * 137 % 600,
          to: 1200 + st * 71 % 500,
          dur: 0.06,
          vol: play2 ? 0.045 : 0.03
        });
        if (!play2) return;
        if (i === 0 || i === 7 || i === 10) kick(a, o, t2, 0.8);
        if (i === 4 || i === 12) snare(a, o, t2, 0.32);
        hat2(a, o, t2, i % 4 === 2 ? 0.18 : i % 2 ? 0.05 : 0.1, i === 14);
        if (s2.boss && i % 4 === 0) tone(a, o, t2, {
          type: "sawtooth",
          from: 74,
          to: 55,
          dur: len * 2.6,
          vol: 0.12
        });
      }
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/audio/sfx-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/audio/sfx-action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/audio/sfx.js
  function createSfx(a) {
    const { go, T: T2, N: N2, arp, base } = actionKit(a);
    return {
      ...base,
      shoot: () => go("shoot", 0.05, (o, t2) => {
        T2(o, t2, {
          type: "square",
          from: 760,
          to: 240,
          dur: 0.045,
          vol: 0.05
        });
        N2(o, t2, {
          type: "highpass",
          from: 2400,
          dur: 0.03,
          vol: 0.09
        });
      }),
      tick: () => go("tick", 0.03, (o, t2) => {
        T2(o, t2, {
          type: "triangle",
          from: 1250,
          to: 800,
          dur: 0.05,
          vol: 0.1
        });
      }),
      thud: () => go("thud", 0.05, (o, t2) => {
        T2(o, t2, {
          type: "triangle",
          from: 230,
          to: 100,
          dur: 0.1,
          vol: 0.26
        });
        N2(o, t2, {
          from: 700,
          dur: 0.05,
          vol: 0.14
        });
      }),
      ting: () => go("ting", 0.08, (o, t2) => {
        T2(o, t2, {
          type: "triangle",
          from: 2300,
          to: 2100,
          dur: 0.14,
          vol: 0.08
        });
      }),
      slip: () => go("slip", 0.05, (o, t2) => {
        T2(o, t2, {
          type: "sine",
          from: 380,
          to: 1500,
          dur: 0.18,
          vol: 0.2
        });
        T2(o, t2 + 0.16, {
          type: "sine",
          from: 1500,
          to: 300,
          dur: 0.24,
          vol: 0.14
        });
      }),
      munch: () => go("munch", 0.06, (o, t2) => {
        for (let i = 0; i < 3; i++) N2(o, t2 + i * 0.07, {
          type: "bandpass",
          from: 1700 - i * 200,
          to: 800,
          dur: 0.05,
          vol: 0.24
        });
      }),
      spit: () => go("spit", 0.08, (o, t2) => {
        T2(o, t2, {
          type: "triangle",
          from: 300,
          to: 760,
          dur: 0.1,
          vol: 0.14
        });
        N2(o, t2, {
          from: 1800,
          to: 700,
          dur: 0.08,
          vol: 0.14
        });
      }),
      salt: () => go("salt", 0.08, (o, t2) => N2(o, t2, {
        type: "highpass",
        from: 5200,
        to: 2600,
        dur: 0.3,
        vol: 0.18
      })),
      lick: () => go("lick", 0.2, (o, t2) => T2(o, t2, {
        type: "sawtooth",
        from: 90,
        to: 330,
        dur: 0.8,
        vol: 0.09
      })),
      slap: () => go("slap", 0.1, (o, t2) => {
        kick(a, o, t2, 0.9);
        N2(o, t2, {
          type: "bandpass",
          from: 1500,
          to: 300,
          dur: 0.16,
          vol: 0.4
        });
        T2(o, t2, {
          type: "sine",
          from: 700,
          to: 160,
          dur: 0.2,
          vol: 0.16
        });
      }),
      croak: () => go("croak", 0.4, (o, t2) => {
        for (let i = 0; i < 6; i++) T2(o, t2 + i * 0.045, {
          type: "sawtooth",
          from: 120 + i * 9,
          to: 95,
          dur: 0.04,
          vol: 0.16
        });
      }),
      leaves: () => go("leaves", 0.2, (o, t2) => arp(o, t2, [
        72,
        76,
        79
      ], 0.06, "triangle", 0.16, 0.14))
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/input/input.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/ui/icons-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/ui/icons.js
  var K = "#16102e";
  var s = `stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  var nail2 = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path fill="#eef2ff" ${s} d="M-1.500 8V-5L0-9l1.500 4V8z"/><path fill="#c8d0ea" ${s} d="M-4 8h8v2.500h-8z"/></g>`;
  var ICONS = {
    ...kitIcons(K),
    heart: svg(`<path fill="#ff5a8a" ${s} d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z"/><path fill="#ffd0e0" d="M5 8a2.500 2.500 0 0 1 3-2.500c-1.500.6-1.800 1.600-1.600 3z"/>`),
    rival: svg(`<path fill="none" ${s} d="M8 8C6 5 4 5 2.500 6M16 8c2-3 4-3 5.500-2"/><ellipse cx="12" cy="14.500" rx="7.500" ry="7.500" fill="#ff6a4a" ${s}/><circle cx="9" cy="13.500" r="2.200" fill="#fff" ${s}/><circle cx="15" cy="13.500" r="2.200" fill="#fff" ${s}/><circle cx="9.400" cy="13.900" r="1" fill="${K}"/><circle cx="14.600" cy="13.900" r="1" fill="${K}"/><path fill="none" ${s} d="M9.500 18.500c1.500 1 3.500 1 5 0"/><path fill="#ffd23f" ${s} d="M7 8.500L6 2.500l3.500 2.500L12 1.500 14.500 5 18 2.500l-1 6z"/>`),
    wave: svg('<g fill="none" stroke="currentColor" stroke-width="2.600"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></g>'),
    twin: svg(`${nail2(7, 11.5)}${nail2(17, 11.5)}`),
    rate: svg(`${nail2(6, 14, 0.8)}${nail2(12, 10, 0.8)}${nail2(18, 14, 0.8)}<path ${s} d="M6 1.500v2.500M18 1.500v2.500"/>`),
    heavy: svg(`<path fill="#eef2ff" ${s} d="M8.500 17V7L12 1l3.500 6v10z"/><path fill="#ffb52a" ${s} d="M4 17h16v5H4z"/>`),
    pierce: svg(`<ellipse cx="12" cy="8" rx="9" ry="3.500" fill="#e83a9a" ${s}/><ellipse cx="12" cy="17" rx="9" ry="3.500" fill="#e83a9a" ${s}/>${nail2(12, 11, 1)}`),
    slime: svg(`<path fill="#b6ff3c" ${s} d="M2 14c0-4 3-3 4-6s3-6 6-6 4 3 5 6 5 2 5 6c0 3-2 3-2 6 0 2-3 2-3 0 0-1.500-2-1.500-2 0 0 3-4 3-4 0 0-1.500-2-1.500-2 0 0 2-3 2-3 0 0-3-4-3-4-6z"/><circle cx="9" cy="10" r="1.800" fill="#fff"/><circle cx="14.500" cy="13" r="1.200" fill="#fff"/>`),
    foot: svg(`<path fill="#d4d86a" ${s} d="M2 19c3-5 7-5 11-5V8c0-3 7-3 7 1l1 10z"/><path fill="none" ${s} d="M15 6l-1-3M18.500 6l1-3"/><path stroke="#b6ff3c" stroke-width="2.400" stroke-linecap="round" d="M2 21.800h19"/><path ${s} d="M1.500 8h5M3 11.500h4"/>`),
    shell: svg(`<circle cx="12" cy="12" r="10" fill="#ff8a4a" ${s}/><path fill="none" stroke="${K}" stroke-width="2" stroke-linecap="round" d="M20 14c-1 4-5 6-9 5s-6-5-4.500-8.500 5.500-4.500 8-2.500 2 5.500-.5 6-3.500-1.500-2.500-3"/>`),
    burst: svg(`<path fill="#ffd23f" ${s} d="M12 1l2.500 5.500L20 3.500l-1 6 5 2.500-5 2.500 1 6-5.500-3L12 23l-2.500-5.500-5.500 3 1-6-5-2.500 5-2.500-1-6 5.500 3z"/><circle cx="12" cy="12" r="3.600" fill="#ff6a4a" ${s}/>`),
    salad: svg(`<path fill="#8ae04a" ${s} d="M12 22C6 21 2 17 3 12c-1-3 2-4 3-4 0-4 4-6 6-6s6 2 6 6c1 0 4 1 3 4 1 5-3 9-9 10z"/><path fill="none" stroke="#e4ffb0" stroke-width="1.800" stroke-linecap="round" d="M12 20V7M12 13l-4-3M12 16l4.500-4"/>`)
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/ui/meta-screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/ui/screens.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/ui/notices.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/ui/hud-base.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/ui/gauge.js
  var gauge = {
    html: `<div class="tank"><i></i></div>`,
    frame(b, run) {
      const el = b.$(".tank");
      b.set("tank", Math.round(run.tank * 40) + (run.dry ? 100 : 0), (v) => {
        el.classList.toggle("dry", v >= 100);
        el.firstChild.style.width = v % 100 * 2.5 + "%";
      });
    }
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/ui/hud.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/core/run-kit.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/core/sim.js
  var TAU = Math.PI * 2;
  var clamp2 = (v, a, b) => Math.max(a, Math.min(b, v));
  var turn = (a) => {
    a %= TAU;
    return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a;
  };
  var laneOf = (a) => (Math.round(a / LANE) % LANES + LANES) % LANES;
  var cellOf = (a) => (Math.floor(a / TAU * SLIME.cells) % SLIME.cells + SLIME.cells) % SLIME.cells;
  function createRun(opts = {}) {
    const kit = createBase(opts, RUN, {
      start,
      tick,
      revive
    }), { run, rng, extra, emit, lv, add } = kit;
    let id = 1, queue = [], gapT = 0, shotN = 0;
    Object.assign(run, {
      snail: {
        a: Math.PI / 2,
        v: 0,
        dir: 1,
        fireT: 0
      },
      goal: null,
      spin: 0,
      nails: [],
      foes: [],
      salt: [],
      slime: new Float32Array(SLIME.cells),
      tank: 1,
      leaves: Array(LANES).fill(true),
      shell: 0,
      boss: null
    });
    const s2 = run.snail;
    run.speed = () => SNAIL.v * (1 + 0.12 * lv("foot"));
    run.aim = (a) => {
      run.goal = a;
      run.spin = 0;
    };
    run.turn = (d) => {
      run.spin = clamp2(d, -1, 1);
      if (d) run.goal = null;
    };
    const at = (a, z) => {
      const p = polar(a, z);
      return {
        x: p.x,
        y: p.y,
        a,
        z
      };
    };
    const slimy = (a) => run.slime[cellOf(a)] > 0;
    function start(n) {
      run.foes = [];
      run.salt = [];
      run.boss = null;
      run.shell = lv("shell");
      run.tank = 1;
      gapT = 0.1;
      queue = [];
      if (n > 1) {
        let grow = 2 + 2 * lv("salad");
        for (let i = 0; i < LANES && grow; i++) {
          const k = (i * 5 + n) % LANES;
          if (!run.leaves[k]) {
            run.leaves[k] = true;
            grow--;
          }
        }
      }
      let budget = WAVES.budget(n);
      const isBoss = n % WAVES.boss === 0;
      if (isBoss) budget *= 0.4;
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
      if (run.tutorial && n === 1) queue = Array(8).fill("ant");
      if (isBoss) queue.unshift("toad");
      run.total = queue.length;
      emit("wave", {
        n,
        boss: isBoss
      });
    }
    function spawn(kind, a, z = 0) {
      const D = FOES[kind], n = run.level, hp = D.boss ? Math.round(BOSS.hp(n / WAVES.boss)) : D.hp + Math.floor(WAVES.hp(n) * (D.hp > 1 ? 1 : 0.34));
      const f = {
        id: id++,
        kind,
        a: turn(a),
        z: D.boss ? 0.08 : z,
        w: D.w,
        hp,
        max: hp,
        v: D.v * WAVES.speed(n),
        t: rng.range(0, 0.6),
        lit: 0,
        mode: "go",
        modeT: 0,
        boss: !!D.boss,
        dir: rng.next() < 0.5 ? 1 : -1,
        hop: 0,
        from: turn(a),
        wind: 0
      };
      if (f.boss) {
        run.boss = f;
        f.spin = 0;
        f.tongue = null;
      }
      run.foes.push(f);
      emit(f.boss ? "bossin" : "spawn", {
        kind,
        ...at(f.a, f.z)
      });
      return f;
    }
    function tick(dt, phase) {
      for (let i = 0; i < SLIME.cells; i++) if (run.slime[i] > 0) run.slime[i] = Math.max(0, run.slime[i] - dt);
      if (phase === "over") return;
      crawl(dt);
      shooting(dt, phase === "fight");
      if (phase !== "fight") return;
      gapT -= dt;
      if (queue.length && gapT <= 0 && run.foes.length < WAVES.crowd(run.level)) {
        const kind = queue.shift(), g = kind === "ant" && queue.length > 2 && rng.next() < 0.25 + run.level * 0.02 ? 2 : 1, l = Math.floor(rng.next() * LANES);
        spawn(kind, l * LANE);
        if (g > 1 && queue[0] === "ant") {
          queue.shift();
          spawn("ant", (l + (rng.next() < 0.5 ? 1 : 7)) * LANE, -0.04);
        }
        gapT = WAVES.gap(run.level) * (run.foes.length < 2 ? 0.5 : 1);
      }
      for (const f of [
        ...run.foes
      ]) if (!f.dead) think(f, dt);
      salting(dt);
      run.foes = run.foes.filter((f) => !f.dead);
      if (run.phase === "fight" && !queue.length && !run.foes.length) {
        run.salt = [];
        const left = run.leaves.filter(Boolean).length;
        run.stats.leaves += left;
        const pts = left ? add(left * 20) : 0;
        emit("leaves", {
          n: left,
          pts
        });
        kit.waveDone();
      }
    }
    function crawl(dt) {
      const v = run.speed();
      let want = run.spin * v;
      if (run.goal !== null) {
        const d = turn(run.goal - s2.a);
        want = clamp2(d * 11, -v, v);
      }
      s2.v += clamp2(want - s2.v, -SNAIL.acc * dt, SNAIL.acc * dt);
      s2.a = turn(s2.a + s2.v * dt);
      const go = Math.abs(s2.v);
      if (go > 0.3) s2.dir = Math.sign(s2.v);
      if (go > 0.3) {
        if (run.tank > 0 && !run.dry) {
          run.tank -= go * dt * SLIME.cost * (1 - 0.2 * lv("slime"));
          if (run.tank <= 0) {
            run.tank = 0;
            run.dry = true;
          }
        }
      }
      run.tank = Math.min(1, run.tank + SLIME.refill * dt * (go > 0.3 ? 0.6 : 1.5));
      if (run.tank > SLIME.need) run.dry = false;
      if (!run.dry) for (const o of [
        -0.05,
        0.05
      ]) run.slime[cellOf(s2.a + o)] = SLIME.time * (1 + 0.3 * lv("slime"));
    }
    function shooting(dt, fire) {
      s2.fireT -= dt;
      if (fire && s2.fireT <= 0 && run.foes.length) {
        s2.fireT = GUN.every * (1 - 0.12 * lv("rate"));
        shotN++;
        const n = 1 + lv("twin");
        for (let i = 0; i < n; i++) run.nails.push({
          id: id++,
          a: turn(s2.a + (i - (n - 1) / 2) * 0.13),
          z: 0.94,
          left: 1 + lv("pierce"),
          dmg: 1 + lv("heavy")
        });
        emit("fire", at(s2.a, 0.94));
      }
      for (const k of run.nails) {
        const z0 = k.z;
        k.z -= GUN.v * dt;
        for (const f of run.foes) {
          if (f.dead || f.boss || f.rim || f.z > z0 + 0.02 || f.z < k.z - 0.02 || k.hit === f.id || Math.abs(turn(f.a - k.a)) > f.w + GUN.w) continue;
          k.hit = f.id;
          harm(f, k.dmg, "nail");
          emit("hit", {
            ...at(f.a, f.z),
            kind: f.kind
          });
          if (--k.left <= 0) {
            k.done = true;
            break;
          }
        }
        if (!k.done) {
          for (const b of run.salt) if (!b.done && b.z < z0 && b.z > k.z - 0.02 && Math.abs(turn(b.a - k.a)) < 0.13) {
            b.done = k.done = true;
            emit("pop", {
              ...at(b.a, b.z),
              pts: add(15)
            });
            break;
          }
        }
        if (!k.done && k.z < 0.1) {
          k.done = true;
          const f = run.boss;
          if (f && !f.dead) {
            if (weak(f, k.a)) {
              harm(f, k.dmg, "nail");
              emit("bosshit", {
                ...at(k.a, 0.16),
                hp: Math.max(0, f.hp) / f.max
              });
            } else emit("ting", at(k.a, 0.2));
          }
        }
      }
      run.nails = run.nails.filter((k) => !k.done);
    }
    run.gaps = (f) => {
      const n = run.level > 8 ? 2 : 3;
      return Array.from({
        length: n
      }, (_, i) => turn(f.spin + i * TAU / n));
    };
    const weak = (f, a) => run.gaps(f).some((g) => Math.abs(turn(g - a)) < BOSS.weak);
    function harm(f, dmg, by) {
      if (f.dead) return;
      f.hp -= dmg;
      f.lit = 0.12;
      if (f.hp > 0) {
        if (by === "nail" && !f.boss) f.z = Math.max(0, f.z - 0.012);
        return;
      }
      f.dead = true;
      run.stats.kos++;
      run.tank = Math.min(1, run.tank + SLIME.ko);
      const combo = kit.bump(), slip = by === "slime", p = at(f.a, Math.min(f.z, 1));
      if (slip) run.stats.slips++;
      emit("ko", {
        ...p,
        kind: f.kind,
        combo,
        slip,
        boss: f.boss,
        pts: add(FOES[f.kind].pts * kit.times() * (slip ? 2 : 1))
      });
      if (f.kind === "woodlouse" && !slip) for (const o of [
        -1,
        1
      ]) spawn("baby", f.a + o * LANE, Math.max(0, f.z - 0.08));
      if (lv("burst") && by === "nail" && !f.boss) {
        const r = 0.2 + 0.3 * lv("burst");
        emit("burst", {
          ...p,
          r
        });
        for (const o of run.foes) if (!o.dead && !o.boss && Math.abs(turn(o.a - f.a)) < r && Math.abs(o.z - f.z) < 0.16) harm(o, 1, "burst");
      }
      if (f.boss) {
        run.stats.bosses++;
        run.boss = null;
        queue = [];
        for (const o of run.foes) if (!o.dead) harm(o, 99, "burst");
        run.salt = [];
        if (kit.heal()) emit("heal", at(s2.a, 1));
        else emit("star", {
          ...at(s2.a, 1),
          pts: add(200)
        });
        kit.find(0, 0);
      } else if (extra.next() < 0.028) kit.find(p.x, p.y);
      else if (run.hearts < 3 && extra.next() < 0.014) {
        kit.heal();
        emit("heal", p);
      }
    }
    function think(f, dt) {
      const D = FOES[f.kind], sp = WAVES.speed(run.level);
      f.t += dt;
      f.modeT += dt;
      f.lit = Math.max(0, f.lit - dt);
      if (f.boss) {
        boss(f, dt, sp);
        return;
      }
      if (f.rim) {
        if (slimy(f.a)) {
          harm(f, 99, "slime");
          return;
        }
        if (f.mode === "eat") {
          if (f.modeT > CRAWL.eat) {
            run.leaves[laneOf(f.a)] = false;
            f.mode = "crawl";
            emit("munch", at(f.a, 1));
          }
        } else f.a = turn(f.a + Math.sign(turn(s2.a - f.a)) * CRAWL.v * Math.min(1.7, sp) * dt);
        if (Math.abs(turn(f.a - s2.a)) < 0.19 + f.w * 0.5) bite(f);
        return;
      }
      if (f.kind === "flea") {
        if (f.hop > 0) {
          f.hop -= dt / 0.28;
          f.a = turn(f.from + f.dir * LANE * (1 - Math.max(0, f.hop)));
        } else if (f.modeT > 0.85) {
          f.modeT = 0;
          f.hop = 1;
          f.from = f.a;
          if (rng.next() < 0.35) f.dir = -f.dir;
        }
      }
      if (f.kind === "wasp") f.a = turn(f.a + f.dir * 0.85 * dt);
      if (f.kind === "spitter" && f.z >= D.stop && (f.shots || 0) < 4) {
        f.wind = clamp2(1 - (D.every - f.t) / 0.5, 0, 1);
        if (f.t > D.every) {
          f.t = 0;
          f.shots = (f.shots || 0) + 1;
          run.salt.push({
            id: id++,
            a: f.a,
            z: f.z + 0.03,
            w: turn(s2.a - f.a)
          });
          emit("spit", at(f.a, f.z));
        }
        return;
      }
      f.wind = 0;
      f.z += f.v * dt * (0.75 + 0.5 * f.z);
      if (f.z >= 1) {
        f.z = 1;
        if (Math.abs(turn(f.a - s2.a)) < SNAIL.r + f.w * 0.5) {
          bite(f);
          return;
        }
        if (slimy(f.a)) {
          harm(f, 99, "slime");
          return;
        }
        f.rim = true;
        f.modeT = 0;
        f.mode = run.leaves[laneOf(f.a)] ? "eat" : "crawl";
        emit("rim", at(f.a, 1));
      }
    }
    function bite(f) {
      if (ouch(f.kind)) {
        f.dead = true;
        emit("squash", at(f.a, 1));
      } else if (run.safe > 0) f.a = turn(f.a - Math.sign(turn(s2.a - f.a) || 1) * 0.05);
    }
    function ouch(kind) {
      if (run.safe > 0) return false;
      if (run.shell > 0) {
        run.shell--;
        run.safe = 1;
        emit("block", at(s2.a, 1));
        return true;
      }
      return kit.hurt({
        ...at(s2.a, 1),
        kind
      });
    }
    function boss(f, dt, sp) {
      f.spin = turn(f.spin + BOSS.spin * (1 + 0.04 * run.level) * dt * f.dir);
      const T2 = f.tongue;
      if (T2) {
        T2.t += dt;
        if (T2.t < BOSS.aim * 0.55) T2.a = turn(T2.a + clamp2(turn(s2.a - T2.a), -2.2 * dt, 2.2 * dt));
        if (!T2.out && T2.t > BOSS.aim) {
          T2.out = true;
          emit("tongue", at(T2.a, 1));
        }
        if (T2.out && T2.t < BOSS.aim + BOSS.out && Math.abs(turn(T2.a - s2.a)) < BOSS.w + SNAIL.r * 0.4) ouch("toad");
        if (T2.t > BOSS.aim + BOSS.out + 0.15) {
          f.tongue = null;
          f.modeT = 0;
        }
      } else if (f.modeT > BOSS.tongue / Math.min(2, 0.7 + 0.3 * sp)) {
        f.tongue = {
          a: s2.a,
          t: 0,
          out: false
        };
        emit("tele", at(s2.a, 0.6));
      }
      if (f.t > BOSS.call / Math.min(2.4, sp) && run.foes.length < WAVES.crowd(run.level)) {
        f.t = 0;
        const l = rng.next() * TAU, n = 2 + Math.floor(run.level / 8);
        for (let i = 0; i < n; i++) spawn(run.level > 4 && i === 0 ? "beetle" : "ant", laneOf(l + i * TAU / n) * LANE, 0.1);
        emit("croak", at(0, 0));
      }
    }
    function salting(dt) {
      for (const b of run.salt) {
        b.a = turn(b.a + clamp2(b.w, -1.1, 1.1) * dt * 0.55);
        b.z += SALT.v * Math.min(1.6, WAVES.speed(run.level)) * dt;
        if (b.z < 1) continue;
        b.done = true;
        emit("salt", at(b.a, 1));
        for (let i = 0; i < SLIME.cells; i++) if (Math.abs(turn((i + 0.5) / SLIME.cells * TAU - b.a)) < SALT.dry) run.slime[i] = 0;
        if (Math.abs(turn(b.a - s2.a)) < SALT.w + SNAIL.r * 0.4) ouch("spitter");
      }
      run.salt = run.salt.filter((b) => !b.done);
    }
    function revive() {
      run.salt = [];
      run.tank = 1;
      run.slime.fill(SLIME.time);
      for (const f of run.foes) {
        if (f.rim) harm(f, 99, "slime");
        else if (!f.boss) f.z = Math.min(f.z, 0.6);
      }
      run.foes = run.foes.filter((f) => !f.dead);
      if (run.boss) run.boss.tongue = null;
    }
    run.queued = () => queue.length;
    kit.begin();
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/core/bot.js
  var KIND = {
    good: {
      think: 0.1,
      err: 0.04
    },
    casual: {
      think: 0.26,
      err: 0.55
    },
    novice: {
      think: 0.45,
      err: 0.12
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
    "twin",
    "heavy",
    "rate",
    "shell",
    "burst",
    "pierce",
    "slime",
    "foot",
    "salad"
  ];
  function judge(run, a) {
    const s2 = run.snail, way = turn(a - s2.a), go = Math.abs(way) / run.speed();
    let val = -go * 5;
    const near = (x, w) => Math.abs(turn(x - a)) < w, pass = (x) => {
      const d = turn(x - s2.a);
      return Math.sign(d) === Math.sign(way) && Math.abs(d) < Math.abs(way) + 0.25;
    };
    for (const f of run.foes) {
      if (f.boss) {
        if (run.gaps(f).some((g) => near(g + BOSS.spin * f.dir * (go + 0.4), 0.26))) val += 6;
        if (f.tongue && !(f.tongue.t > BOSS.aim + BOSS.out) && near(f.tongue.a, 0.5)) val -= 40;
        else if (f.tongue?.out && pass(f.tongue.a)) val -= 30;
        continue;
      }
      if (f.rim) {
        const d = Math.abs(turn(f.a - a));
        if (d < 0.6) val -= 26 * (1 - d);
        if (pass(f.a)) val -= 25;
        continue;
      }
      const left = (1 - f.z) / f.v / (0.75 + 0.5 * f.z), lead2 = f.kind === "wasp" ? f.dir * 0.85 * (go + (1 - f.z) * 0.3) : 0;
      if (near(f.a + lead2, f.w + 0.05)) val += (left < 0.4 + go ? -14 : 9 / (0.8 + left * 0.35)) + (f.max > 1 ? 1 : 0);
    }
    for (const b of run.salt) {
      const t2 = (1 - b.z) / 0.5, x = b.a + b.w * t2 * 0.5;
      if (t2 < 1 && near(x, 0.42)) val -= 22;
    }
    return val;
  }
  function createBot(kind = "good", seed = 1) {
    const K2 = KIND[kind] || KIND.good, rng = createRng(hashSeed(seed, kind));
    let wait = 0;
    return {
      kind,
      act(run, dt) {
        if (run.phase === "choose") {
          pickCard(run, WANT, kind === "good" || kind === "casual", rng);
          return;
        }
        if ((wait -= dt) > 0 || kind === "idle") return;
        wait = K2.think * rng.range(0.8, 1.2);
        if (kind === "wild") {
          run.aim(rng.range(-3.14, 3.14));
          return;
        }
        if (kind === "novice") {
          const F = run.foes.filter((f) => !f.rim && !f.boss).sort((x, y) => y.z - x.z)[0];
          run.aim((F ? F.a : run.boss ? run.gaps(run.boss)[0] : run.snail.a) + rng.gauss() * K2.err);
          return;
        }
        let best = -1e9, to = run.snail.a;
        for (const a of [
          run.snail.a,
          ...run.foes.filter((f) => !f.boss && !f.rim).map((f) => f.a),
          ...Array.from({
            length: 28
          }, (_, i) => i / 28 * 6.2832)
        ]) {
          const val = judge(run, a) + rng.gauss() * K2.err * 5;
          if (val > best) {
            best = val;
            to = a;
          }
        }
        run.aim(to + rng.gauss() * K2.err * 0.12);
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/meta/rivals.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/meta/ads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/flow.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/action.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/game.js
  function createGame(env) {
    const { store, sfx, renderer, particles: P2, hud } = env;
    return createFlow(env, (fx) => {
      let grab = null, keys = {
        left: 0,
        right: 0,
        up: 0,
        down: 0
      }, told = {}, live = null, walked = 0;
      const mode = () => store.data.settings.controls, fresh = () => store.data.best.level < 4;
      const me = (run) => {
        const p = polar(run.snail.a, 0.82);
        return {
          x: p.x,
          y: p.y
        };
      };
      const common = createCommon(env, fx, {
        first: "ant",
        me,
        colors: [
          "#ff6a4a",
          "#b6ff3c",
          "#fff",
          "#ffd23f"
        ]
      });
      const stop = (run) => run && run.aim(run.snail.a);
      const byKeys = (run) => {
        const x = keys.right - keys.left, y = keys.down - keys.up;
        if (x || y) run.aim(Math.atan2(y, x));
        else stop(run);
      };
      function handle(events, run) {
        for (const e of events) {
          if (common(e, run)) {
            if (e.type === "ko" && e.slip) {
              sfx.slip();
              const m = polar(e.a, 0.8);
              P2.text(m.x, m.y, t("pop.slip"), "#b6ff3c", 0.6, 1);
              P2.spark(e.x, e.y, "#b6ff3c", 10, 6);
            }
            continue;
          }
          switch (e.type) {
            case "fire":
              renderer.fire();
              sfx.shoot();
              break;
            case "hit":
              sfx.tick(e.kind);
              P2.spark(e.x, e.y, "#fff", 3, 3);
              break;
            case "bosshit":
              sfx.thud();
              fx.shake(0.12);
              P2.crumbs(e.x, e.y, [
                "#8ad04a",
                "#e4f0a0"
              ], 5, 6);
              break;
            case "ting":
              sfx.ting();
              P2.spark(e.x, e.y, "#ffd23f", 3, 4);
              if (!told.ting) {
                told.ting = 1;
                hud.hint(t("hint.gap"), 3.6);
              }
              break;
            case "burst":
              P2.ring(e.x, e.y, "#ffd23f", 0.5 + e.r * 1.6, 0.3);
              P2.ember(e.x, e.y, 6);
              sfx.boom(0.1);
              break;
            case "rim":
              sfx.warn();
              P2.ring(e.x, e.y, "#ff6a90", 0.7, 0.3);
              if (fresh() && !told.rim) {
                told.rim = 1;
                hud.hint(t("hint.rim"), 3.6);
              }
              break;
            case "munch":
              sfx.munch();
              P2.crumbs(e.x, e.y, [
                "#8ae04a",
                "#e4ffb0"
              ], 12, 6);
              break;
            case "spit":
              sfx.spit();
              common.introduce("salt");
              break;
            case "salt":
              sfx.salt();
              P2.crumbs(e.x, e.y, [
                "#fff",
                "#c8dcff"
              ], 12, 6);
              break;
            case "pop":
              sfx.pop();
              P2.crumbs(e.x, e.y, [
                "#fff"
              ], 6, 5);
              common.num(e, "#fff", 0.42);
              break;
            case "squash":
              P2.crumbs(e.x, e.y, [
                "#ff6a4a",
                "#fff"
              ], 8, 6);
              break;
            case "tele":
              sfx.lick();
              break;
            case "tongue":
              sfx.slap();
              fx.shake(0.4);
              P2.ring(e.x, e.y, "#ff9ac4", 1.1, 0.3);
              break;
            case "croak":
              sfx.croak();
              break;
            case "leaves":
              if (e.n) {
                sfx.star();
                const m = me(run);
                P2.text(m.x * 0.6, m.y * 0.6, t("pop.leaves", {
                  n: e.n
                }), "#b6ff3c", 0.6, 1.4);
              }
              break;
            default:
          }
        }
      }
      return {
        start(run) {
          grab = null;
          live = run;
          walked = 0;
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
        update(run, dt) {
          live = run;
          walked += Math.abs(run.snail.v) * dt;
          const f = run.tutorial && run.level === 1 && run.phase !== "over" && walked < 2.6 ? run.foes[0] : null;
          if (f) {
            const p = polar(f.a, 0.9), q = renderer.toScreen(p.x, p.y);
            hud.hand("tap", q.x, q.y, t("tut." + mode()));
          } else hud.hand(null);
          if (run.tutorial && run.level === 1 && walked >= 2.6 && !told.slime) {
            told.slime = 1;
            hud.hint(t("hint.slime"), 4.2);
          }
          if (run.tutorial && run.dry && !told.dry) {
            told.dry = 1;
            hud.hint(t("hint.dry"), 3.2);
          }
        },
        draw(run, o) {
          renderer.render(run, o);
        },
        pointer(type, p, run) {
          if (type === "hover") return;
          if (type === "up" || type === "cancel") {
            grab = null;
            if (mode() === "slide") stop(run);
            return;
          }
          if (type === "down") grab = {
            x: p.x,
            y: p.y
          };
          if (!grab) return;
          if (mode() === "point") {
            const q = renderer.toWorld(p.x, p.y);
            if (Math.hypot(q.x, q.y) > 0.4) run.aim(angleOf(q.x, q.y));
            return;
          }
          const dx = p.x - grab.x, dy = p.y - grab.y, d = Math.hypot(dx, dy);
          if (d > 60) {
            grab.x = p.x - dx / d * 60;
            grab.y = p.y - dy / d * 60;
          }
          if (d > 12) run.aim(Math.atan2(dy, dx));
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
          stop(live);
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
          "tip.slime",
          "tip.leaf",
          "tip.salt"
        ][run.seed % 3]
      };
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/SNAILGUN/src/main.js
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
