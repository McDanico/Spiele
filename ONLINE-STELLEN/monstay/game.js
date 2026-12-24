// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/render/palette.js
  var INK = "#2b1230";
  var BRASS = "#e9b44c";
  var HAPPY = "#ffd34d";
  var ANGRY = "#ff4d5e";
  var AURA = [
    {
      main: "#ff7a2f",
      dark: "#c8401a",
      light: "#ffc061",
      wall: "#8c3324",
      wall2: "#a8432b",
      glow: "255,140,50"
    },
    {
      main: "#e64fa8",
      dark: "#9b2a80",
      light: "#ff9fd6",
      wall: "#7a2468",
      wall2: "#92307c",
      glow: "255,90,190"
    },
    {
      main: "#5cc8f2",
      dark: "#2a7fc0",
      light: "#e2f8ff",
      wall: "#2c5f8f",
      wall2: "#3a76a8",
      glow: "130,215,255"
    },
    {
      main: "#8fc93a",
      dark: "#4e8a22",
      light: "#d8f27a",
      wall: "#4a5f24",
      wall2: "#5a732c",
      glow: "170,225,70"
    },
    {
      main: "#ffd23f",
      dark: "#d9912b",
      light: "#fff6b8",
      wall: "#8a6420",
      wall2: "#a37a2a",
      glow: "255,225,110"
    },
    {
      main: "#b69cff",
      dark: "#6f55c9",
      light: "#efe8ff",
      wall: "#473a80",
      wall2: "#574a96",
      glow: "185,160,255"
    }
  ];
  var NEUTRAL = {
    main: "#c98f5a",
    dark: "#8a5a38",
    light: "#f0c89a",
    wall: "#5e4450",
    wall2: "#6e5260",
    glow: "255,220,170"
  };
  var HONOR_ROOM = {
    wall: "#6b1530",
    wall2: "#80203e",
    glow: "255,205,110"
  };
  var HOTEL = {
    grusel: {
      sky: [
        "#1a0f3c",
        "#4a1f5e",
        "#a8456b"
      ],
      far: "#2a1448",
      near: "#1d0d34",
      facade: "#7d3b4c",
      facade2: "#6b3042",
      trim: "#f0c27a",
      roof: "#3b1f4f",
      roof2: "#4d2a63",
      ground: "#23103a",
      moon: "#ffe9b0"
    },
    eisberg: {
      sky: [
        "#0d1f4a",
        "#1f5a86",
        "#7fd1c8"
      ],
      far: "#2f6f9a",
      near: "#1c4a74",
      facade: "#5a7fa8",
      facade2: "#4d7097",
      trim: "#eaf8ff",
      roof: "#e6f5fb",
      roof2: "#c3e2ef",
      ground: "#d5ecf5",
      moon: "#f4ffff"
    },
    vulkan: {
      sky: [
        "#24060f",
        "#7a1f1a",
        "#f07a2c"
      ],
      far: "#4a1216",
      near: "#2c0a10",
      facade: "#a9553a",
      facade2: "#94462f",
      trim: "#ffd08a",
      roof: "#4a1d22",
      roof2: "#5f282b",
      ground: "#2a0c10",
      moon: "#ffb35a"
    },
    riff: {
      sky: [
        "#06304a",
        "#0c6a7c",
        "#3fc6b0"
      ],
      far: "#0e5566",
      near: "#083f52",
      facade: "#d9776f",
      facade2: "#c5655f",
      trim: "#ffe7c4",
      roof: "#7a3f86",
      roof2: "#8f4f9b",
      ground: "#e0c08a",
      moon: "#c8fff0"
    },
    orbit: {
      sky: [
        "#07071c",
        "#1c1a4a",
        "#5a3a8c"
      ],
      far: "#2b2a5e",
      near: "#1a1840",
      facade: "#8d93b8",
      facade2: "#7d83a9",
      trim: "#8af0ff",
      roof: "#5b6190",
      roof2: "#6d73a4",
      ground: "#3a3a66",
      moon: "#ffd9a0"
    }
  };
  var SKIN_FACADE = {
    std: null,
    mint: [
      "#4f9c86",
      "#43897a"
    ],
    sand: [
      "#c99a62",
      "#b88a55"
    ],
    navy: [
      "#34477f",
      "#2b3c70"
    ],
    berry: [
      "#a03468",
      "#8d2b5a"
    ],
    lilac: [
      "#8a6cc0",
      "#7a5db0"
    ],
    candy: [
      "#f08bb0",
      "#e67aa2"
    ],
    slate: [
      "#4b5568",
      "#404959"
    ],
    gold: [
      "#e2b23c",
      "#cf9e2e"
    ],
    midnight: [
      "#241a4d",
      "#1d153f"
    ]
  };
  var SKIN_LIGHT = {
    std: "255,214,130",
    rose: "255,150,190",
    mint: "150,255,205",
    ice: "160,225,255",
    violet: "205,160,255",
    lime: "205,255,120",
    fire: "255,140,80",
    rainbow: "rainbow"
  };
  var SKIN_OUTFIT = {
    std: {
      coat: "#c8283c",
      trim: "#ffd34d"
    },
    navy: {
      coat: "#2b4a9c",
      trim: "#ffffff"
    },
    green: {
      coat: "#1f8a5b",
      trim: "#ffe08a"
    },
    violet: {
      coat: "#7a3fb5",
      trim: "#ffd1f0"
    },
    chef: {
      coat: "#f4f0ea",
      trim: "#e0566a",
      hat: "chef"
    },
    sailor: {
      coat: "#f7fbff",
      trim: "#2f6fd0",
      hat: "sailor"
    },
    wizard: {
      coat: "#3a2a8c",
      trim: "#ffd34d",
      hat: "wizard"
    },
    disco: {
      coat: "#ff5ac8",
      trim: "#7dffea",
      hat: "afro"
    },
    king: {
      coat: "#b8860b",
      trim: "#fff4c0",
      hat: "crown"
    }
  };
  var SKIN_PAPER = {
    std: "plain",
    stripes: "stripes",
    dots: "dots",
    stars: "stars",
    bats: "bats",
    checks: "checks",
    waves: "waves",
    hearts: "hearts",
    royal: "royal"
  };
  var NATIONS = {
    de: [
      "h",
      "#1a1a1a",
      "#dd1c1a",
      "#ffce00"
    ],
    at: [
      "h",
      "#d8202f",
      "#ffffff",
      "#d8202f"
    ],
    ch: [
      "cross",
      "#d8232a",
      "#ffffff"
    ],
    fr: [
      "v",
      "#1f3fa0",
      "#ffffff",
      "#e5303a"
    ],
    it: [
      "v",
      "#159a4b",
      "#ffffff",
      "#d6293a"
    ],
    es: [
      "h",
      "#c8202f",
      "#ffc400",
      "#ffc400",
      "#c8202f"
    ],
    nl: [
      "h",
      "#b01f2e",
      "#ffffff",
      "#20458c"
    ],
    pl: [
      "h",
      "#ffffff",
      "#dc1f3f"
    ],
    ua: [
      "h",
      "#1f5fc0",
      "#ffd500"
    ],
    be: [
      "v",
      "#1a1a1a",
      "#ffd91e",
      "#e8303a"
    ],
    ie: [
      "v",
      "#159a62",
      "#ffffff",
      "#ff8a3c"
    ],
    se: [
      "nordic",
      "#1c62a8",
      "#ffcc00"
    ],
    jp: [
      "disc",
      "#ffffff",
      "#c8102e"
    ],
    br: [
      "h",
      "#1a9a45",
      "#ffdd00",
      "#1a9a45"
    ],
    tr: [
      "disc",
      "#e02030",
      "#ffffff"
    ]
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/core/data.js
  var GRID = {
    cols: 4,
    rows: 6
  };
  var CELLS = GRID.cols * GRID.rows;
  var DAY_GUESTS = 10;
  var AURAS = [
    "heat",
    "music",
    "cold",
    "stink",
    "light",
    "spook"
  ];
  var MUSIC = 1;
  var SPOOK = 5;
  var ALL = (1 << AURAS.length) - 1;
  var bit = (k) => 1 << k;
  var HONOR = [
    "gaehn",
    "lawine",
    "magma",
    "krake",
    "zorp"
  ];
  var RULES = {
    group: 3,
    chainMin: 1,
    points: 10,
    honorWeight: 3,
    queue: 3,
    careNeed: 24,
    careMax: 2,
    moodyTurns: 3,
    only: "",
    mix: true
  };
  var RAMP = {
    kinds: [
      3,
      4,
      5,
      5,
      5,
      6
    ],
    hateFrom: 2,
    hate0: 0.5,
    hatePer: 0.5,
    hateMax: 2,
    pickyFrom: 3,
    picky0: 0.05,
    pickyPer: 0.14,
    pipeFrom: 5,
    pipe0: 0.5,
    pipePer: 0.45,
    pipeAcc: 0.06,
    // the very first run is gentler: two monsters on day 1, dislikes from day 3 on
    firstKinds: [
      2,
      3,
      4,
      4,
      5,
      5,
      6
    ],
    firstHates: [
      0,
      0,
      0.4,
      0.8,
      1.2,
      1.7
    ]
  };
  var at = (list, d) => list[Math.max(0, Math.min(list.length, d) - 1)];
  var kindsOn = (d, first) => at(first ? RAMP.firstKinds : RAMP.kinds, d);
  var hatesOn = (d, first) => first && d <= RAMP.firstHates.length ? at(RAMP.firstHates, d) : d < RAMP.hateFrom ? 0 : Math.min(RAMP.hateMax, RAMP.hate0 + (d - RAMP.hateFrom) * RAMP.hatePer);
  var pickyChance = (d) => d < RAMP.pickyFrom ? 0 : Math.min(0.9, RAMP.picky0 + (d - RAMP.pickyFrom) * RAMP.pickyPer);
  var pipesOn = (d) => d < RAMP.pipeFrom ? 0 : RAMP.pipe0 + (d - RAMP.pipeFrom) * RAMP.pipePer + (d - RAMP.pipeFrom) ** 2 * RAMP.pipeAcc;
  var sleeperChance = (d) => d < 5 ? 0 : 0.06;
  var twinChance = (d) => d < 6 ? 0 : 0.06;
  var moodyChance = (d) => d < 9 ? 0 : Math.min(0.2, 0.05 + (d - 9) * 0.01);
  var honorDay = (d) => d % 4 === 0;
  var HONOR_SLOT = 4;
  var HOTELS = [
    "grusel",
    "eisberg",
    "vulkan",
    "riff",
    "orbit"
  ];
  var HOTEL_DAYS = 4;
  var hotelOf = (d) => Math.floor((d - 1) / HOTEL_DAYS) % HOTELS.length;
  var EXTRAS = {
    balcony: {
      max: 4,
      w: 3
    },
    porter: {
      max: 2,
      w: 2
    },
    fixture: {
      max: 6,
      w: 3
    },
    walls: {
      max: 99,
      w: 2,
      from: 2
    },
    tools: {
      max: 2,
      w: 2
    },
    express: {
      max: 99,
      w: 3
    },
    plumber: {
      max: 99,
      w: 2,
      from: 6
    },
    guide: {
      max: 4,
      w: 2
    },
    tips: {
      max: 5,
      w: 2
    },
    fan: {
      max: 1,
      w: 1,
      from: 4
    }
  };
  var TIP_SHARE = 0.15;
  var DAILY_GUESTS = 40;
  var META = {
    coinsPerPoint: 1 / 55,
    coinsPerDay: 5,
    xpPerPoint: 1 / 30,
    xpPerDay: 5,
    xpLevel: {
      base: 120,
      per: 85
    },
    levelCoins: 40,
    price: {
      common: 300,
      rare: 1200,
      epic: 3e3,
      legendary: 8e3
    },
    streakCoins: [
      20,
      30,
      40,
      50,
      60,
      80,
      120
    ],
    chestEvery: 5,
    chest: {
      coins: 60,
      perDay: 4,
      xp: 40
    },
    bookStars: {
      guest: [
        1,
        40,
        200
      ],
      honor: [
        1,
        6,
        25
      ]
    },
    bookCoins: [
      15,
      60,
      200
    ]
  };
  var MEDAL_SCORE = [
    [
      1150,
      1700
    ],
    [
      1450,
      2100
    ],
    [
      1700,
      2400
    ],
    [
      1700,
      2500
    ],
    [
      1900,
      3e3
    ]
  ];
  var RIVALS = [
    {
      id: "trainee",
      score: 2400,
      coins: 120
    },
    {
      id: "boss",
      score: 4600,
      coins: 250
    },
    {
      id: "legend",
      score: 8e3,
      coins: 500
    }
  ];
  var DAILY_RIVAL_SHARE = 0.85;
  var ADS = {
    every: 3,
    firstAfter: 120,
    offerTime: 8
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/meta/cosmetics.js
  var R = {
    facade: {
      std: "common",
      mint: "common",
      sand: "common",
      navy: "rare",
      berry: "rare",
      lilac: "rare",
      candy: "epic",
      slate: "epic",
      midnight: "legendary",
      gold: "legendary"
    },
    light: {
      std: "common",
      rose: "common",
      mint: "common",
      ice: "rare",
      violet: "rare",
      lime: "epic",
      fire: "epic",
      rainbow: "legendary"
    },
    outfit: {
      std: "common",
      navy: "common",
      green: "common",
      violet: "rare",
      sailor: "rare",
      chef: "epic",
      disco: "epic",
      wizard: "epic",
      king: "legendary"
    },
    paper: {
      std: "common",
      stripes: "common",
      dots: "common",
      checks: "rare",
      waves: "rare",
      hearts: "rare",
      stars: "epic",
      bats: "epic",
      royal: "legendary"
    }
  };
  var LOOKS = {
    facade: SKIN_FACADE,
    light: SKIN_LIGHT,
    outfit: SKIN_OUTFIT,
    paper: SKIN_PAPER
  };
  var SLOTS = [
    "outfit",
    "facade",
    "light",
    "paper",
    "flag"
  ];
  var ITEMS = [
    ...Object.keys(LOOKS).flatMap((slot) => Object.keys(LOOKS[slot]).map((key) => ({
      id: `${slot}_${key}`,
      slot,
      key,
      rarity: R[slot][key] || "common"
    }))),
    {
      id: "flag_none",
      slot: "flag",
      key: null,
      rarity: "common"
    },
    ...Object.keys(NATIONS).map((key) => ({
      id: "flag_" + key,
      slot: "flag",
      key,
      rarity: "rare"
    }))
  ];
  var BY_ID = Object.fromEntries(ITEMS.map((i) => [
    i.id,
    i
  ]));
  var DEFAULTS = {
    outfit: "outfit_std",
    facade: "facade_std",
    light: "light_std",
    paper: "paper_std",
    flag: "flag_none"
  };
  var LEVEL_UNLOCKS = [
    "light_rose",
    "outfit_navy",
    "paper_stripes",
    "facade_mint",
    "flag_de",
    "outfit_violet",
    "light_ice",
    "paper_waves",
    "facade_navy",
    "flag_at",
    "outfit_sailor",
    "flag_ch",
    "paper_stars",
    "light_lime",
    "facade_candy",
    "outfit_chef",
    "flag_fr",
    "paper_bats",
    "outfit_disco",
    "facade_midnight"
  ];
  var defaultCosmetics = () => ({
    owned: Object.values(DEFAULTS),
    equipped: {
      ...DEFAULTS
    }
  });
  function ensureCosmetics(c) {
    if (!Array.isArray(c.owned)) c.owned = [];
    c.owned = [
      ...new Set(c.owned.filter((id) => BY_ID[id]))
    ];
    for (const id of Object.values(DEFAULTS)) if (!c.owned.includes(id)) c.owned.push(id);
    if (!c.equipped || typeof c.equipped !== "object") c.equipped = {
      ...DEFAULTS
    };
    for (const s of SLOTS) {
      const id = c.equipped[s];
      if (!BY_ID[id] || BY_ID[id].slot !== s || !c.owned.includes(id)) c.equipped[s] = DEFAULTS[s];
    }
    return c;
  }
  var unlockForLevel = (lv) => LEVEL_UNLOCKS[lv - 2] || null;
  var levelOfUnlock = (id) => {
    const i = LEVEL_UNLOCKS.indexOf(id);
    return i < 0 ? null : i + 2;
  };
  var priceOf = (id) => META.price[BY_ID[id].rarity];
  function grant(c, id) {
    if (!BY_ID[id] || c.owned.includes(id)) return false;
    c.owned.push(id);
    return true;
  }
  function buy(save, id) {
    if (!BY_ID[id] || save.cosmetics.owned.includes(id) || save.coins < priceOf(id)) return false;
    save.coins -= priceOf(id);
    return grant(save.cosmetics, id);
  }
  function equip(c, id) {
    const it = BY_ID[id];
    if (!it || !c.owned.includes(id)) return false;
    c.equipped[it.slot] = id;
    return true;
  }
  function randomUnowned(c, rnd = Math.random) {
    const left = ITEMS.filter((i) => !c.owned.includes(i.id));
    return left.length ? left[Math.min(left.length - 1, Math.floor(rnd() * left.length))].id : null;
  }
  function look(c, tryOn = null) {
    const eq = {
      ...DEFAULTS,
      ...c?.equipped || {}
    };
    if (tryOn && BY_ID[tryOn]) eq[BY_ID[tryOn].slot] = tryOn;
    return Object.fromEntries(SLOTS.map((s) => [
      s,
      (BY_ID[eq[s]] || BY_ID[DEFAULTS[s]]).key
    ]));
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/core/rng.js
  function hashSeed(...parts) {
    let h = 2166136261 >>> 0;
    for (const p of parts) {
      const s = String(p);
      for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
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
          const s = spare;
          spare = null;
          return s;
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/core/hotel.js
  var { cols, rows } = GRID;
  var rowOf = (i) => Math.floor(i / cols);
  var colOf = (i) => i % cols;
  var NEAR = [];
  var NEAR8 = [];
  for (let i = 0; i < CELLS; i++) {
    const r = rowOf(i), c = colOf(i), a = [], b = [];
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      const rr = r + dr, cc = c + dc;
      if (!dr && !dc || rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
      b.push(rr * cols + cc);
      if (!dr || !dc) a.push(rr * cols + cc);
    }
    NEAR.push(a);
    NEAR8.push(b);
  }
  var neighbours = (i) => NEAR[i];
  function emptyBoard() {
    const open = [], broken = [], fix = [], g = [];
    for (let i = 0; i < CELLS; i++) {
      open.push(i >= cols);
      broken.push(false);
      fix.push(-1);
      g.push(null);
    }
    return {
      open,
      broken,
      fix,
      g
    };
  }
  var cloneBoard = (b) => ({
    open: b.open.slice(),
    broken: b.broken.slice(),
    fix: b.fix.slice(),
    g: b.g.slice()
  });
  var isFree = (b, i) => i >= 0 && i < CELLS && b.open[i] && !b.broken[i] && !b.g[i];
  var freeCount = (b) => {
    let n = 0;
    for (let i = 0; i < CELLS; i++) if (isFree(b, i)) n++;
    return n;
  };
  function footprint(b, guest3, i) {
    if (!isFree(b, i)) return null;
    if (!guest3.wide) return [
      i
    ];
    if (colOf(i) < cols - 1 && isFree(b, i + 1)) return [
      i,
      i + 1
    ];
    if (colOf(i) > 0 && isFree(b, i - 1)) return [
      i - 1,
      i
    ];
    return null;
  }
  var canPlace = (b, guest3) => {
    for (let i = 0; i < CELLS; i++) if (footprint(b, guest3, i)) return true;
    return false;
  };
  var cellsOf = (b, guest3) => {
    const out = [];
    for (let i = 0; i < CELLS; i++) if (b.g[i] === guest3) out.push(i);
    return out;
  };
  function moodAt(b, guest3, cells, opts, clouds) {
    let good = 0, bad = 0, badCount = 0;
    for (const i of cells) {
      if (b.fix[i] >= 0) good |= bit(b.fix[i]);
      for (const n of opts.fan && clouds ? NEAR8[i] : NEAR[i]) {
        const o = b.g[n];
        if (o && o !== guest3 && (!opts.fan || !clouds || NEAR[i].includes(n))) {
          good |= o.good;
          if (o.bad & guest3.hate) {
            bad = 1;
            badCount++;
          }
        }
        if (clouds && clouds[n]) good |= clouds[n];
      }
    }
    if (bad && badCount >= (opts.walls ? 2 : 1)) return -1;
    return (good & guest3.want) === guest3.want ? 1 : 0;
  }
  function moods(b, opts, clouds) {
    const out = new Array(CELLS).fill(0);
    const done = /* @__PURE__ */ new Set();
    for (let i = 0; i < CELLS; i++) {
      const g = b.g[i];
      if (!g || done.has(g)) continue;
      done.add(g);
      const cells = g.wide ? b.g[i + 1] === g ? [
        i,
        i + 1
      ] : [
        i
      ] : [
        i
      ];
      const m = moodAt(b, g, cells, opts, clouds);
      for (const c of cells) out[c] = m;
    }
    return out;
  }
  function resolve(b, opts = {}) {
    const steps = [];
    let clouds = null;
    for (let chain = 1; chain <= CELLS + 1; chain++) {
      const m = moods(b, opts, clouds);
      const seen = new Array(CELLS).fill(false);
      const groups = [];
      for (let i = 0; i < CELLS; i++) {
        if (seen[i] || !b.g[i] || m[i] !== 1) continue;
        const cells = [
          i
        ], guests = /* @__PURE__ */ new Set();
        seen[i] = true;
        let touch = false;
        for (let k = 0; k < cells.length; k++) {
          guests.add(b.g[cells[k]]);
          if (clouds) {
            for (const n of (opts.fan ? NEAR8 : NEAR)[cells[k]]) if (clouds[n]) touch = true;
          }
          for (const n of NEAR[cells[k]]) if (!seen[n] && b.g[n] && m[n] === 1) {
            seen[n] = true;
            cells.push(n);
          }
        }
        let weight = 0, mask = 0;
        for (const g of guests) {
          weight += g.weight;
          mask |= g.leave;
        }
        if (weight >= RULES.group || touch && weight >= RULES.chainMin) groups.push({
          cells,
          guests: [
            ...guests
          ],
          weight,
          mask
        });
      }
      if (!groups.length) break;
      if (!clouds) clouds = new Array(CELLS).fill(0);
      const repaired = [];
      for (const gr of groups) {
        gr.points = gr.weight * gr.weight * RULES.points * chain;
        for (const c of gr.cells) {
          const was = b.g[c];
          b.g[c] = null;
          clouds[c] |= RULES.mix ? gr.mask : was.leave;
          for (const n of NEAR[c]) if (b.broken[n]) {
            b.broken[n] = false;
            repaired.push(n);
          }
        }
      }
      steps.push({
        chain,
        groups,
        repaired
      });
    }
    return steps;
  }
  var rngs = (s) => ({
    guests: hashSeed(s, "guests"),
    night: hashSeed(s, "night"),
    pipes: hashSeed(s, "pipes")
  });
  function withRng(run, stream, fn) {
    const r = createRng(run.rng[stream]);
    const out = fn(r);
    run.rng[stream] = r.state;
    return out;
  }
  function createRun({ seed = 1, mode = "endless", tutorial = false } = {}) {
    const run = {
      v: 1,
      seed,
      mode,
      tutorial,
      rng: rngs(seed),
      order: null,
      nextId: 1,
      made: 0,
      bags: {
        a: [],
        w: []
      },
      board: emptyBoard(),
      queue: [],
      day: 1,
      today: 0,
      placed: 0,
      score: 0,
      care: {
        charge: 0,
        uses: tutorial ? 0 : 1
      },
      extras: {},
      offer: null,
      phase: "play",
      dryPipes: false,
      quiet: 0,
      lastExtra: "",
      leak: -1,
      revived: false,
      stats: {
        left: 0,
        bestChain: 0,
        bestGroup: 0,
        chains3: 0,
        honors: [],
        kinds: {},
        careUsed: 0,
        dayLeft: 0,
        dayScore: 0,
        hotelScore: {},
        moves: 0,
        repaired: 0
      }
    };
    run.order = tutorial ? [
      0,
      1,
      2,
      3,
      4,
      5
    ] : withRng(run, "guests", (r) => shuffle([
      0,
      1,
      2,
      3,
      4
    ], r).concat(5));
    fillQueue(run);
    return run;
  }
  function shuffle(a, r) {
    const x = a.slice();
    for (let i = x.length - 1; i > 0; i--) {
      const j = Math.floor(r.next() * (i + 1));
      [x[i], x[j]] = [
        x[j],
        x[i]
      ];
    }
    return x;
  }
  var optsOf = (run) => ({
    walls: run.quiet === run.day,
    fan: !!run.extras.fan
  });
  var queueLen = (run) => RULES.queue + (run.extras.porter || 0);
  var careNeed = (run) => Math.round(RULES.careNeed * Math.pow(0.75, run.extras.tools || 0));
  var careReady = (run) => run.care.uses > 0;
  function guest(run, g) {
    return {
      id: run.nextId++,
      look: 0,
      aura: -1,
      good: 0,
      bad: 0,
      leave: 0,
      want: 0,
      hate: 0,
      weight: 1,
      wide: false,
      trait: "",
      alt: 0,
      timer: 0,
      ...g
    };
  }
  var plain = (run, k, want, hate = 0, more = {}) => guest(run, {
    look: k,
    aura: k,
    good: bit(k),
    bad: bit(k),
    leave: bit(k),
    want,
    hate,
    ...more
  });
  function fillQueue(run) {
    while (run.queue.length < queueLen(run)) run.queue.push(makeGuest(run));
  }
  function draw(run, bag, kinds, r, avoid) {
    let b = run.bags[bag];
    let at2 = b.findIndex((k) => kinds.includes(k) && k !== avoid);
    if (at2 < 0) {
      b = run.bags[bag] = b.filter((k) => kinds.includes(k)).concat(shuffle(kinds.concat(kinds), r));
      at2 = b.findIndex((k) => k !== avoid);
    }
    return b.splice(at2, 1)[0];
  }
  function makeGuest(run) {
    const n = run.made++;
    const d = Math.floor(n / DAY_GUESTS) + 1, slot = n % DAY_GUESTS;
    if (run.tutorial && n < DAY_GUESTS) {
      const k = n % 2;
      return plain(run, k, bit(1 - k));
    }
    return withRng(run, "guests", (r) => {
      const kinds = run.order.slice(0, kindsOn(d, run.tutorial));
      const roll = r.next(), roll2 = r.next(), hateRoll = r.next();
      if (honorDay(d) && slot === HONOR_SLOT) {
        const w2 = shuffle(kinds, r).slice(0, 2);
        return guest(run, {
          trait: "honor",
          look: hotelOf(d),
          want: bit(w2[0]) | bit(w2[1]),
          leave: ALL,
          weight: RULES.honorWeight,
          wide: true
        });
      }
      let p = sleeperChance(d);
      if (roll < p) return guest(run, {
        trait: "sleeper",
        hate: bit(MUSIC)
      });
      const k = draw(run, "a", kinds, r, -1);
      const w = draw(run, "w", kinds, r, k);
      if (roll < (p += twinChance(d))) return plain(run, k, bit(w), 0, {
        trait: "twin",
        weight: 2
      });
      const rest = kinds.filter((x) => x !== k && x !== w);
      if (roll < (p += moodyChance(d)) && rest.length) return plain(run, k, bit(w), 0, {
        trait: "moody",
        alt: bit(rest[Math.floor(roll2 * rest.length)]),
        timer: RULES.moodyTurns
      });
      const others = shuffle(rest, r);
      let want = bit(w), hate = 0;
      if (roll2 < pickyChance(d) && others.length > 1) want |= bit(others.pop());
      const avgHates = hatesOn(d, run.tutorial);
      let n2 = Math.floor(avgHates) + (hateRoll < avgHates % 1 ? 1 : 0);
      while (n2-- > 0 && others.length) hate |= bit(others.pop());
      return plain(run, k, want, hate);
    });
  }
  var makeGuide = (run) => guest(run, {
    trait: "guide",
    good: ALL,
    leave: ALL
  });
  var multiplier = (run) => 1 + TIP_SHARE * (run.extras.tips || 0);
  function leave(run, steps, events) {
    const mul = multiplier(run);
    for (const st of steps) {
      for (const gr of st.groups) {
        gr.points = Math.round(gr.points * mul);
        run.score += gr.points;
        run.stats.dayScore += gr.points;
        const h = hotelOf(run.day);
        run.stats.hotelScore[h] = (run.stats.hotelScore[h] || 0) + gr.points;
        run.stats.left += gr.weight;
        run.stats.dayLeft += gr.weight;
        run.stats.bestGroup = Math.max(run.stats.bestGroup, gr.weight);
        for (const g of gr.guests) {
          const id = g.trait === "honor" ? "h" + g.look : g.trait && g.trait !== "twin" && g.trait !== "moody" ? g.trait : "k" + g.look;
          run.stats.kinds[id] = (run.stats.kinds[id] || 0) + 1;
          if (g.trait === "twin" || g.trait === "moody") run.stats.kinds[g.trait] = (run.stats.kinds[g.trait] || 0) + 1;
          if (g.trait === "honor") run.stats.honors.push(g.look);
        }
        run.care.charge += gr.weight;
      }
      run.stats.repaired += st.repaired.length;
      events.push({
        type: "leave",
        chain: st.chain,
        groups: st.groups,
        repaired: st.repaired
      });
    }
    if (steps.length) {
      run.stats.bestChain = Math.max(run.stats.bestChain, steps.length);
      if (steps.length >= 3) run.stats.chains3++;
    }
    while (run.care.charge >= careNeed(run)) {
      if (run.care.uses >= RULES.careMax) {
        run.care.charge = careNeed(run);
        break;
      }
      run.care.charge -= careNeed(run);
      run.care.uses++;
      events.push({
        type: "care"
      });
    }
  }
  function preview(run, i, guestToPlace = run.queue[0]) {
    if (run.phase !== "play" || !guestToPlace) return null;
    const b = cloneBoard(run.board);
    const cells = footprint(b, guestToPlace, i);
    if (!cells) return null;
    for (const c of cells) b.g[c] = guestToPlace;
    return {
      cells,
      ...outcome(run, b)
    };
  }
  function outcome(run, b) {
    const opts = optsOf(run);
    const m = moods(b, opts);
    const steps = resolve(b, opts);
    let points = 0, leaving = 0;
    const mul = multiplier(run);
    for (const st of steps) for (const gr of st.groups) {
      points += Math.round(gr.points * mul);
      leaving += gr.weight;
    }
    return {
      moods: m,
      steps,
      points,
      leaving,
      after: b
    };
  }
  function place(run, i) {
    const g = run.queue[0];
    if (run.phase !== "play" || !g) return null;
    const cells = footprint(run.board, g, i);
    if (!cells) return null;
    const events = [
      {
        type: "place",
        guest: g,
        cells
      }
    ];
    run.queue.shift();
    for (const c of cells) run.board.g[c] = g;
    run.stats.moves++;
    leave(run, resolve(run.board, optsOf(run)), events);
    tick(run, events);
    countGuest(run, events);
    return events;
  }
  function countGuest(run, events) {
    run.placed++;
    run.today++;
    fillQueue(run);
    if (run.mode === "daily" && run.placed >= DAILY_GUESTS) {
      finish(run, events, "closed");
      return;
    }
    if (run.today >= DAY_GUESTS) {
      startNight(run, events);
      return;
    }
    checkFull(run, events);
  }
  function tick(run, events) {
    const b = run.board, seen = /* @__PURE__ */ new Set();
    let changed = false;
    for (let i = 0; i < CELLS; i++) {
      const g = b.g[i];
      if (!g || g.trait !== "moody" || seen.has(g)) continue;
      const ng = {
        ...g,
        timer: g.timer - 1
      };
      if (ng.timer <= 0) {
        ng.want = g.alt;
        ng.alt = g.want;
        ng.timer = RULES.moodyTurns;
        changed = true;
        events.push({
          type: "moody",
          cell: i,
          guest: ng
        });
      }
      b.g[i] = ng;
      seen.add(ng);
    }
    if (run.leak >= 0) {
      const i = run.leak;
      run.leak = -1;
      if (isFree(b, i)) {
        b.broken[i] = true;
        events.push({
          type: "burst",
          cell: i
        });
      }
    }
    if (!run.dryPipes && freeCount(b) >= 4) {
      const p = pipesOn(run.day) / DAY_GUESTS;
      withRng(run, "pipes", (r) => {
        if (r.next() >= p) return;
        const free = [];
        for (let i = 0; i < CELLS; i++) if (isFree(b, i)) free.push(i);
        run.leak = free[Math.floor(r.next() * free.length)];
        events.push({
          type: "leak",
          cell: run.leak
        });
      });
    }
    if (changed) leave(run, resolve(b, optsOf(run)), events);
  }
  function checkFull(run, events) {
    let g = run.queue[0];
    if (g.wide && !canPlace(run.board, g) && freeCount(run.board) > 0) {
      run.queue.shift();
      events.push({
        type: "offended",
        guest: g
      });
      fillQueue(run);
      countGuest(run, events);
      return;
    }
    if (freeCount(run.board) > 0) {
      if (freeCount(run.board) <= 3) events.push({
        type: "warn",
        free: freeCount(run.board)
      });
      return;
    }
    if (careReady(run)) {
      events.push({
        type: "full"
      });
      return;
    }
    finish(run, events, "full");
  }
  function finish(run, events, why) {
    run.phase = "over";
    run.why = why;
    events.push({
      type: "over",
      why
    });
  }
  function previewCare(run, from, to) {
    const b = careBoard(run, from, to);
    return b && outcome(run, b);
  }
  function careBoard(run, from, to) {
    if (!careReady(run) || run.phase !== "play") return null;
    const b = cloneBoard(run.board);
    const g = b.g[from];
    if (!g) return null;
    if (to === "out") {
      for (const c of cellsOf(b, g)) b.g[c] = null;
      return b;
    }
    if (to === from || to < 0 || to >= CELLS || !b.open[to] || b.broken[to] || g.wide) return null;
    const o = b.g[to];
    if (o && o.wide) return null;
    b.g[to] = g;
    b.g[from] = o || null;
    return b;
  }
  function useCare(run, from, to) {
    const b = careBoard(run, from, to);
    if (!b) return null;
    const g = run.board.g[from];
    const events = [
      {
        type: "careUse",
        from,
        to,
        guest: g,
        cells: cellsOf(run.board, g),
        other: to === "out" ? null : run.board.g[to]
      }
    ];
    run.board = b;
    run.care.uses--;
    run.stats.careUsed++;
    leave(run, resolve(run.board, optsOf(run)), events);
    checkFull(run, events);
    return events;
  }
  function startNight(run, events) {
    const b = run.board, moved = /* @__PURE__ */ new Set();
    for (let i = 0; i < CELLS; i++) {
      const g = b.g[i];
      if (!g || g.aura !== SPOOK || moved.has(g)) continue;
      const to = ghostTarget(b, i);
      if (to < 0) continue;
      moved.add(g);
      b.g[to] = g;
      b.g[i] = null;
      events.push({
        type: "ghost",
        from: i,
        to,
        guest: g
      });
    }
    if (moved.size) leave(run, resolve(b, optsOf(run)), events);
    run.phase = "night";
    run.offer = makeOffer(run);
    run.summary = {
      day: run.day,
      left: run.stats.dayLeft,
      score: run.stats.dayScore,
      free: freeCount(b)
    };
    events.push({
      type: "night",
      ...run.summary
    });
  }
  function ghostTarget(b, i) {
    const c = colOf(i);
    for (const n of [
      i - cols,
      c < cols - 1 ? i + 1 : -1,
      i + cols,
      c > 0 ? i - 1 : -1
    ]) if (isFree(b, n)) return n;
    return -1;
  }
  function makeOffer(run) {
    return withRng(run, "night", (r) => {
      const kinds = run.order.slice(0, kindsOn(run.day + 1, run.tutorial));
      let pool = Object.keys(EXTRAS).filter((id) => {
        if (RULES.only && RULES.only !== id) return false;
        const e = EXTRAS[id];
        if ((run.extras[id] || 0) >= e.max || run.day + 1 < (e.from || 0)) return false;
        if (id === run.lastExtra && !RULES.only) return false;
        if (id === "express") return run.board.g.some(Boolean);
        if (id === "fixture") return kinds.length > 0 && fixtureRooms(run).length > 0;
        return true;
      });
      const out = [];
      while (out.length < 3 && pool.length) {
        const total = pool.reduce((s, id2) => s + EXTRAS[id2].w, 0);
        let x = r.next() * total;
        const id = pool.find((p) => (x -= EXTRAS[p].w) < 0) || pool[0];
        pool = pool.filter((p) => p !== id);
        const o = {
          id
        };
        if (id === "fixture") {
          o.aura = kinds[Math.floor(r.next() * kinds.length)];
          const rooms = fixtureRooms(run);
          o.cell = rooms[Math.floor(r.next() * rooms.length)];
        }
        if (id === "balcony") {
          const c = [];
          for (let i = 0; i < cols; i++) if (!run.board.open[i]) c.push(i);
          o.cell = c[Math.floor(r.next() * c.length)];
        }
        out.push(o);
      }
      return out;
    });
  }
  function fixtureRooms(run) {
    const out = [];
    for (let i = cols; i < CELLS; i++) if (run.board.fix[i] < 0 && colOf(i) > 0 && colOf(i) < cols - 1) out.push(i);
    return out;
  }
  function chooseExtra(run, k) {
    if (run.phase !== "night" || !run.offer || run.offer.length && !run.offer[k]) return null;
    const o = run.offer[k] || {
      id: "none"
    }, b = run.board, events = [
      {
        type: "extra",
        extra: o
      }
    ];
    run.extras[o.id] = (run.extras[o.id] || 0) + 1;
    run.lastExtra = o.id;
    run.offer = null;
    run.phase = "play";
    run.day++;
    run.today = 0;
    run.dryPipes = false;
    run.stats.dayLeft = 0;
    run.stats.dayScore = 0;
    if (o.id === "walls") run.quiet = run.day;
    if (o.id === "balcony") b.open[o.cell] = true;
    if (o.id === "fixture") b.fix[o.cell] = o.aura;
    if (o.id === "guide") {
      run.queue.splice(1, 0, makeGuide(run));
      run.today = -1;
      run.placed--;
    }
    if (o.id === "plumber") {
      run.dryPipes = true;
      run.leak = -1;
      const rep = [];
      for (let i = 0; i < CELLS; i++) if (b.broken[i]) {
        b.broken[i] = false;
        rep.push(i);
      }
      events.push({
        type: "repaired",
        cells: rep
      });
    }
    if (o.id === "express") {
      const m = moods(b, optsOf(run)), list = [];
      for (let i = 0; i < CELLS; i++) if (b.g[i] && b.g[i].trait !== "honor" && m[i] < 1) list.push(i);
      list.sort((x, y) => m[x] - m[y] || b.g[x].id - b.g[y].id);
      const gone = list.slice(0, 2);
      for (const i of gone) {
        events.push({
          type: "gone",
          cell: i,
          guest: b.g[i]
        });
        b.g[i] = null;
      }
    }
    fillQueue(run);
    leave(run, resolve(b, optsOf(run)), events);
    events.push({
      type: "day",
      day: run.day,
      hotel: hotelOf(run.day)
    });
    checkFull(run, events);
    return events;
  }
  function fullestFloor(run) {
    let best = 1, n = -1;
    const m = moods(run.board, optsOf(run));
    for (let r = 1; r < rows; r++) {
      let k = 0;
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        if (run.board.broken[i]) k += 2;
        else if (run.board.g[i] && run.board.g[i].trait !== "honor") k += m[i] < 1 ? 2 : 1;
      }
      if (k > n) {
        n = k;
        best = r;
      }
    }
    return best;
  }
  function clearFloor(run) {
    if (run.phase !== "over" || run.why !== "full" || run.revived) return null;
    const r = fullestFloor(run), events = [
      {
        type: "floor",
        row: r
      }
    ];
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c, g = run.board.g[i];
      run.board.broken[i] = false;
      if (g) {
        for (const x of cellsOf(run.board, g)) run.board.g[x] = null;
        events.push({
          type: "gone",
          cell: i,
          guest: g
        });
      }
    }
    run.revived = true;
    run.phase = "play";
    delete run.why;
    leave(run, resolve(run.board, optsOf(run)), events);
    checkFull(run, events);
    return events;
  }
  function packRun(run) {
    const list = [], ids = run.board.g.map((g) => {
      if (!g) return 0;
      if (!list.includes(g)) list.push(g);
      return g.id;
    });
    return {
      ...run,
      board: {
        ...run.board,
        g: ids
      },
      guests: list
    };
  }
  function unpackRun(p) {
    try {
      if (!p || p.v !== 1 || !p.board || p.board.g.length !== CELLS || !Array.isArray(p.queue) || !p.queue.length) return null;
      const by = new Map(p.guests.map((g) => [
        g.id,
        g
      ]));
      const { guests, ...run } = JSON.parse(JSON.stringify(p));
      const own = new Map(guests.map((g) => [
        g.id,
        g
      ]));
      run.board.g = p.board.g.map((id) => by.has(id) ? own.get(id) : null);
      if (![
        "play",
        "night"
      ].includes(run.phase)) return null;
      return run;
    } catch {
      return null;
    }
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/meta/save.js
  var SAVE_VERSION = 2;
  function defaultSave() {
    return {
      v: SAVE_VERSION,
      settings: {
        music: 0.7,
        sfx: 0.9,
        haptics: false,
        shake: true,
        hand: "right",
        tap: "twice",
        lang: "auto",
        quality: "auto",
        debug: false
      },
      best: {
        score: 0,
        day: 0
      },
      stats: {
        runs: 0,
        score: 0,
        guests: 0,
        days: 0,
        honors: 0,
        chains3: 0,
        bestChain: 0,
        bestGroup: 0,
        repaired: 0,
        playTime: 0
      },
      tutorial: {
        done: false
      },
      runs: {
        endless: null,
        daily: null
      },
      met: {},
      // rewards
      coins: 0,
      profile: {
        xp: 0
      },
      cosmetics: defaultCosmetics(),
      missions: {
        date: "",
        list: []
      },
      streak: {
        last: "",
        count: 0,
        best: 0
      },
      medals: {},
      achievements: {},
      chest: {
        pending: 0,
        opened: 0
      },
      book: {},
      seen: {},
      // competition
      rival: {
        tier: 0,
        beaten: [
          0,
          0,
          0
        ]
      },
      daily: {
        date: "",
        best: 0,
        runs: 0,
        beat: false
      }
    };
  }
  var isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  var MIGRATIONS = {
    1: (d) => ({
      ...d,
      v: 2,
      runs: {
        endless: d.run || null,
        daily: null
      }
    })
  };
  function mergeDefaults(def, data) {
    if (!isObject(data)) return JSON.parse(JSON.stringify(def));
    const out = {
      ...data
    };
    for (const key of Object.keys(def)) {
      const d = def[key], v = data[key];
      if (d === null) out[key] = v === void 0 ? null : v;
      else if (Array.isArray(d)) out[key] = Array.isArray(v) ? v : d.slice();
      else if (isObject(d)) out[key] = mergeDefaults(d, v);
      else if (typeof d === "number") out[key] = typeof v === "number" && Number.isFinite(v) ? v : d;
      else out[key] = typeof v === typeof d ? v : d;
    }
    return out;
  }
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
    const whole = (n) => Math.max(0, Math.floor(n));
    out.best.score = whole(out.best.score);
    out.best.day = whole(out.best.day);
    for (const k of [
      "music",
      "sfx"
    ]) out.settings[k] = Math.max(0, Math.min(1, out.settings[k]));
    if (![
      "left",
      "right"
    ].includes(out.settings.hand)) out.settings.hand = "right";
    if (![
      "once",
      "twice"
    ].includes(out.settings.tap)) out.settings.tap = "twice";
    out.coins = whole(out.coins);
    out.profile.xp = whole(out.profile.xp);
    ensureCosmetics(out.cosmetics);
    if (!Array.isArray(out.missions.list)) out.missions.list = [];
    out.rival.tier = Math.max(0, Math.min(2, whole(out.rival.tier)));
    out.rival.beaten = [
      0,
      1,
      2
    ].map((i) => whole(Number(out.rival.beaten[i]) || 0));
    if (out.runs.endless && !unpackRun(out.runs.endless)) out.runs.endless = null;
    if (out.runs.daily && !(isObject(out.runs.daily) && unpackRun(out.runs.daily.p))) out.runs.daily = null;
    return out;
  }
  function serialize(data) {
    const str = JSON.stringify(data);
    if (typeof str.isWellFormed === "function" && !str.isWellFormed()) throw new Error("save not well-formed");
    return str;
  }
  function recordRun(save, r) {
    const st = save.stats;
    st.runs++;
    st.score += r.score;
    st.guests += r.left;
    st.days += r.day;
    st.honors += r.honors;
    st.chains3 += r.chains3;
    st.repaired += r.repaired || 0;
    st.bestChain = Math.max(st.bestChain, r.bestChain);
    st.bestGroup = Math.max(st.bestGroup, r.bestGroup);
    st.playTime += r.time || 0;
    const newBest = !r.daily && r.score > save.best.score, newDay = !r.daily && r.day > save.best.day;
    if (newBest) save.best.score = r.score;
    if (newDay) save.best.day = r.day;
    save.tutorial.done = true;
    return {
      newBest,
      newDay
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
      get size() {
        return serialize(data).length * 2;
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
      save(delay = 700) {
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/i18n/de.js
  var de_default = {
    ok: "OK",
    back: "Zur\xFCck",
    new: "Neu",
    points: "Punkte",
    chain: "Kette",
    nocanvas: "Dein Browser kann das Spiel leider nicht anzeigen.",
    day: "Tag {n}",
    "day.honor": "Heute kommt {name}",
    "daily.count": "Gast {n}/{m}",
    "title.claim": "Das Hotel f\xFCr Monster",
    "title.play": "Spielen",
    "title.resume": "Weiterspielen",
    "title.best": "Rekord {n} \xB7 Tag {d}",
    "title.daily": "G\xE4ste des Tages",
    "title.dailyNew": "Heute f\xFCr alle gleich",
    "title.dailyBest": "Heute: {n}",
    "title.dailyResume": "Weiterspielen",
    "title.rival": "{name} schafft {n}. Und du?",
    "title.keys": "Maus oder Pfeiltasten + Enter",
    "menu.tasks": "Aufgaben",
    "menu.wardrobe": "Garderobe",
    "menu.trophies": "Pokale",
    "menu.book": "G\xE4stebuch",
    "pause.title": "Pause",
    "pause.resume": "Weiter",
    "pause.restart": "Neu anfangen",
    "pause.sure": "Wirklich neu?",
    "pause.settings": "Einstellungen",
    "pause.menu": "Hauptmen\xFC",
    "pause.saved": "Dein Hotel ist gespeichert.",
    "set.title": "Einstellungen",
    "set.music": "Musik",
    "set.sfx": "Ger\xE4usche",
    "set.hand": "Poldi steht",
    "set.hand.right": "rechts",
    "set.hand.left": "links",
    "set.tap": "Zimmer antippen",
    "set.tap.twice": "erst zeigen",
    "set.tap.once": "sofort",
    "set.shake": "Wackeln",
    "set.haptics": "Vibration",
    "set.lang": "Sprache",
    "lang.auto": "Auto",
    "set.quality": "Grafik",
    "set.q.auto": "Auto",
    "set.q.high": "hoch",
    "set.q.medium": "mittel",
    "set.q.low": "niedrig",
    "set.debug": "Test-Werkzeuge",
    "hint.drag": "Zieh den Gast in ein Zimmer",
    "hint.click": "Klick auf ein Zimmer",
    "hint.again": "Noch mal tippen zum Einziehen",
    "care.pick": "Wen soll Poldi umziehen?",
    "care.where": "Wohin? Oder raus durch die T\xFCr",
    "care.out": "Nur raus durch die T\xFCr",
    "care.again": "Noch mal tippen zum Umziehen",
    "care.empty": "Poldi braucht noch Trinkgeld",
    "toast.warn": "Fast ausgebucht!",
    "toast.full": "Alles voll! Poldi hilft dir",
    "toast.offended": "Kein Platz f\xFCr die Suite. Beleidigt!",
    "cheer.rival": "Spinnweb \xFCberholt!",
    "cheer.best": "Neuer Rekord!",
    "guest.k0": "Glutz",
    "guest.k1": "Dr\xF6hni",
    "guest.k2": "Frostel",
    "guest.k3": "Muffel",
    "guest.k4": "Funzel",
    "guest.k5": "Spuki",
    "guest.sleeper": "Schnarchi",
    "guest.twin": "Zwillinge",
    "guest.moody": "Launische",
    "guest.guide": "Reiseleiter",
    "honor.gaehn": "Graf G\xE4hn",
    "honor.lawine": "Lady Lawine",
    "honor.magma": "Baron Magma",
    "honor.krake": "K\xE4pt\u2019n Krake",
    "honor.zorp": "Botschafter Zorp",
    "intro.k0": "heizt die Nachbarzimmer",
    "intro.k1": "macht Musik f\xFCr die Nachbarn",
    "intro.k2": "k\xFChlt die Nachbarzimmer",
    "intro.k3": "m\xFCffelt nach nebenan",
    "intro.k4": "leuchtet nach nebenan",
    "intro.k5": "spukt nebenan und zieht nachts um",
    "intro.sleeper": "will nur Ruhe, blo\xDF keine Musik",
    "intro.guide": "Den mag jeder",
    "intro.honor": "braucht 2 Zimmer und will beides",
    "rule.hate.name": "Mag nicht!",
    "rule.hate.text": "Durchgestrichenes bitte nicht daneben",
    "rule.two.name": "Zwei W\xFCnsche",
    "rule.two.text": "Dieser Gast will beides nebenan",
    "rule.twin.name": "Zwillinge",
    "rule.twin.text": "z\xE4hlen als zwei G\xE4ste",
    "rule.moody.name": "Launisch",
    "rule.moody.text": "Der Wunsch wechselt nach 3 Z\xFCgen",
    "rule.leak.name": "Da tropft was!",
    "rule.leak.text": "Ein Gast im Zimmer verhindert den Rohrbruch",
    "rule.care.name": "Poldi hat Zeit",
    "rule.care.text": "Tipp ihn an, er zieht einen Gast um",
    "rule.ghost.name": "Spuk um Mitternacht",
    "rule.ghost.text": "Spukis ziehen nachts ein Zimmer weiter",
    "hotel.grusel": "Hotel Gruselblick",
    "hotel.eisberg": "Eisberg-Lodge",
    "hotel.vulkan": "Vulkan-Resort",
    "hotel.riff": "Pension Riff",
    "hotel.orbit": "Hotel Orbit",
    "aura.heat": "W\xE4rme",
    "aura.music": "Musik",
    "aura.cold": "K\xE4lte",
    "aura.stink": "Mief",
    "aura.light": "Licht",
    "aura.spook": "Spuk",
    "night.title": "Nacht {n}",
    "night.left": "abgereist",
    "night.pick": "Such dir ein Extra aus",
    "night.sleep": "Gute Nacht",
    "night.honor": "Morgen kommt {name}",
    "night.hotel": "Morgen: {name}",
    "x.balcony.name": "Balkon",
    "x.balcony.text": "Ein Zimmer mehr unterm Dach",
    "x.porter.name": "Fernglas",
    "x.porter.text": "Du siehst einen Gast mehr",
    "x.fixture.name": "Einrichtung",
    "x.fixture.heat": "Kamin",
    "x.fixture.music": "Musikbox",
    "x.fixture.cold": "Eismaschine",
    "x.fixture.stink": "K\xE4seglocke",
    "x.fixture.light": "Kronleuchter",
    "x.fixture.spook": "Spukbild",
    "x.fixture.text": "Ein Zimmer hat immer {a}",
    "x.walls.name": "Filzpantoffeln",
    "x.walls.text": "Morgen st\xF6rt ein einzelner Nachbar nicht",
    "x.tools.name": "Werkzeugkoffer",
    "x.tools.text": "Poldi ist schneller wieder da",
    "x.express.name": "Express-Abreise",
    "x.express.text": "2 unzufriedene G\xE4ste gehen sofort",
    "x.plumber.name": "Klempner",
    "x.plumber.text": "Alle Rohre heil, morgen keine Br\xFCche",
    "x.guide.name": "Reiseleiter",
    "x.guide.text": "Morgen kommt einer, den jeder mag",
    "x.tips.name": "Trinkgeld",
    "x.tips.text": "15 % mehr Punkte",
    "x.fan.name": "Ventilator",
    "x.fan.text": "Wolken ziehen auch schr\xE4g",
    "floor.title": "Ausgebucht!",
    "floor.text": "Poldi kann einmal pro Runde die vollste Etage r\xE4umen.",
    "floor.yes": "Etage r\xE4umen",
    "floor.no": "Nein, danke",
    "ad.label": "Werbung",
    "ad.none": "Gerade keine Werbung da",
    "over.title": "Ausgebucht!",
    "over.closed": "Geschafft!",
    "over.record": "Neuer Rekord!",
    "over.best": "Rekord: {n}",
    "over.dailyRecord": "Tagesrekord!",
    "over.dailyBest": "Heute: {n}",
    "over.again": "Nochmal",
    "over.menu": "Hauptmen\xFC",
    "over.double": "M\xFCnzen verdoppeln",
    "over.doubled": "Verdoppelt!",
    "over.rivalWin": "{name} geschlagen!",
    "over.rivalMiss": "{name} hat {n}",
    "over.rivalNext": "Als N\xE4chstes: {name} mit {n}",
    "rival.trainee": "Praktikantin Netti",
    "rival.boss": "Direktorin Spinnweb",
    "rival.legend": "Spinnweb in Bestform",
    "rival.daily": "Direktorin Spinnweb",
    "tip.wait": "{n} G\xE4ste haben auf ihren Wunsch gewartet.",
    "tip.angry": "{n} G\xE4ste waren genervt und blieben sitzen.",
    "tip.pipes": "{n} Zimmer standen unter Wasser.",
    "tip.closed": "Alle G\xE4ste des Tages sind durch.",
    "stat.day": "Tag",
    "stat.left": "G\xE4ste",
    "stat.chain": "Kette",
    "stat.group": "Gruppe",
    "new.ach": "Erfolg",
    "new.skin": "Neu in der Garderobe",
    "task.guests": "{n} G\xE4ste gl\xFCcklich abreisen lassen",
    "task.score": "{n} Punkte sammeln",
    "task.day": "Tag {n} erreichen",
    "task.chains": "{n} Dreier-Ketten schaffen",
    "task.group": "{n} G\xE4ste auf einmal",
    "task.honors": "{n} Ehreng\xE4ste gl\xFCcklich machen",
    "task.runs": "{n} Runden spielen",
    "task.pipes": "{n} Rohre reparieren",
    "tasks.new": "Morgen gibt es neue Aufgaben.",
    "streak.title": "7 Tage hintereinander",
    "streak.toast": "Tag {d} in Folge: +{n} M\xFCnzen",
    "chest.title": "Fundkoffer",
    "chest.open": "Koffer \xF6ffnen",
    "chest.next1": "Nach der n\xE4chsten Runde gibt es einen Fundkoffer",
    "chest.next": "N\xE4chster Fundkoffer in {n} Runden",
    "slot.outfit": "Poldi",
    "slot.facade": "Fassade",
    "slot.light": "Licht",
    "slot.paper": "Tapete",
    "slot.flag": "Fahne",
    "rarity.common": "Normal",
    "rarity.rare": "Selten",
    "rarity.epic": "Episch",
    "rarity.legendary": "Legend\xE4r",
    "ward.worn": "Angelegt",
    "ward.level": "oder Level {n}",
    "ward.note": "Nur f\xFCr die Optik. Nichts davon kostet echtes Geld.",
    "medals.title": "Hotel-Medaillen",
    "medal.1": "Bronze",
    "medal.2": "Silber",
    "medal.3": "Gold",
    "medal.days": "Tag {a}\u2013{b}",
    "medal.next": "ab {n} mehr",
    "ach.title": "Erfolge",
    "book.unknown": "Noch nicht da gewesen",
    "book.k0": "Ofen auf zwei Beinen",
    "book.k1": "Bass im Bauch",
    "book.k2": "Taut nie auf",
    "book.k3": "Socken seit 1893",
    "book.k4": "Schl\xE4ft mit Licht",
    "book.k5": "Nachts unterwegs",
    "book.sleeper": "Pssst!",
    "book.twin": "Immer zu zweit",
    "book.moody": "Will. Will nicht.",
    "book.guide": "Hier entlang!",
    "book.honor": "Nur mit Suite",
    "ach.day10": "Tag 10 erreicht",
    "ach.day14": "Tag 14 erreicht",
    "ach.day18": "Tag 18 erreicht",
    "ach.score4k": "4.000 Punkte",
    "ach.score8k": "8.000 Punkte",
    "ach.score15k": "15.000 Punkte",
    "ach.guests500": "500 gl\xFCckliche G\xE4ste",
    "ach.guests5k": "5.000 gl\xFCckliche G\xE4ste",
    "ach.chain4": "Kette \xD74",
    "ach.chain6": "Kette \xD76",
    "ach.group8": "8 G\xE4ste auf einmal",
    "ach.group12": "12 G\xE4ste auf einmal",
    "ach.honor1": "Erster Ehrengast gl\xFCcklich",
    "ach.honor25": "25 Ehreng\xE4ste gl\xFCcklich",
    "ach.gold1": "Erste Goldmedaille",
    "ach.gold3": "Drei Goldmedaillen",
    "ach.book": "Jeder war einmal da",
    "ach.rivals": "Alle Rivalen geschlagen",
    "ach.streak7": "7 Tage in Folge",
    "ach.wardrobe": "Garderobe mehr als halb voll",
    "skin.outfit_std": "Rote Uniform",
    "skin.outfit_navy": "Blaue Uniform",
    "skin.outfit_green": "Gr\xFCne Uniform",
    "skin.outfit_violet": "Lila Uniform",
    "skin.outfit_sailor": "Matrose",
    "skin.outfit_chef": "Chefkoch",
    "skin.outfit_disco": "Disco",
    "skin.outfit_wizard": "Zauberer",
    "skin.outfit_king": "K\xF6nig",
    "skin.facade_std": "Original",
    "skin.facade_mint": "Minze",
    "skin.facade_sand": "Sand",
    "skin.facade_navy": "Marine",
    "skin.facade_berry": "Beere",
    "skin.facade_lilac": "Flieder",
    "skin.facade_candy": "Bonbon",
    "skin.facade_slate": "Schiefer",
    "skin.facade_midnight": "Mitternacht",
    "skin.facade_gold": "Gold",
    "skin.light_std": "Kerzenlicht",
    "skin.light_rose": "Rosa",
    "skin.light_mint": "Mint",
    "skin.light_ice": "Eisblau",
    "skin.light_violet": "Violett",
    "skin.light_lime": "Limette",
    "skin.light_fire": "Feuer",
    "skin.light_rainbow": "Regenbogen",
    "skin.paper_std": "Schlicht",
    "skin.paper_stripes": "Streifen",
    "skin.paper_dots": "Punkte",
    "skin.paper_checks": "Karo",
    "skin.paper_waves": "Wellen",
    "skin.paper_hearts": "Herzen",
    "skin.paper_stars": "Sterne",
    "skin.paper_bats": "Flederm\xE4use",
    "skin.paper_royal": "K\xF6niglich",
    "skin.flag_none": "Keine Fahne",
    "nation.de": "Deutschland",
    "nation.at": "\xD6sterreich",
    "nation.ch": "Schweiz",
    "nation.fr": "Frankreich",
    "nation.it": "Italien",
    "nation.es": "Spanien",
    "nation.nl": "Niederlande",
    "nation.pl": "Polen",
    "nation.ua": "Ukraine",
    "nation.be": "Belgien",
    "nation.ie": "Irland",
    "nation.se": "Schweden",
    "nation.jp": "Japan",
    "nation.br": "Brasilien",
    "nation.tr": "T\xFCrkei"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/i18n/en.js
  var en_default = {
    ok: "OK",
    back: "Back",
    new: "New",
    points: "points",
    chain: "Chain",
    nocanvas: "Sorry, your browser cannot show this game.",
    day: "Day {n}",
    "day.honor": "{name} arrives today",
    "daily.count": "Guest {n}/{m}",
    "title.claim": "The hotel for monsters",
    "title.play": "Play",
    "title.resume": "Continue",
    "title.best": "Best {n} \xB7 day {d}",
    "title.daily": "Guests of the day",
    "title.dailyNew": "Same guests for everyone",
    "title.dailyBest": "Today: {n}",
    "title.dailyResume": "Continue",
    "title.rival": "{name} makes {n}. Can you?",
    "title.keys": "Mouse, or arrow keys + Enter",
    "menu.tasks": "Tasks",
    "menu.wardrobe": "Wardrobe",
    "menu.trophies": "Trophies",
    "menu.book": "Guest book",
    "pause.title": "Paused",
    "pause.resume": "Continue",
    "pause.restart": "Start over",
    "pause.sure": "Really start over?",
    "pause.settings": "Settings",
    "pause.menu": "Main menu",
    "pause.saved": "Your hotel is saved.",
    "set.title": "Settings",
    "set.music": "Music",
    "set.sfx": "Sounds",
    "set.hand": "Poldi stands",
    "set.hand.right": "right",
    "set.hand.left": "left",
    "set.tap": "Tapping a room",
    "set.tap.twice": "preview first",
    "set.tap.once": "move in",
    "set.shake": "Shaking",
    "set.haptics": "Vibration",
    "set.lang": "Language",
    "lang.auto": "Auto",
    "set.quality": "Graphics",
    "set.q.auto": "Auto",
    "set.q.high": "high",
    "set.q.medium": "medium",
    "set.q.low": "low",
    "set.debug": "Test tools",
    "hint.drag": "Drag the guest into a room",
    "hint.click": "Click on a room",
    "hint.again": "Tap again to move in",
    "care.pick": "Who should Poldi move?",
    "care.where": "Where to? Or out through the door",
    "care.out": "Only out through the door",
    "care.again": "Tap again to move",
    "care.empty": "Poldi needs more tips first",
    "toast.warn": "Almost full!",
    "toast.full": "Full house! Poldi helps you",
    "toast.offended": "No room for a suite. How rude!",
    "cheer.rival": "You passed Cobwell!",
    "cheer.best": "New record!",
    "guest.k0": "Blaze",
    "guest.k1": "Boomer",
    "guest.k2": "Frosty",
    "guest.k3": "Whiffy",
    "guest.k4": "Glimmer",
    "guest.k5": "Spooky",
    "guest.sleeper": "Snoozer",
    "guest.twin": "Twins",
    "guest.moody": "Moody ones",
    "guest.guide": "Tour guide",
    "honor.gaehn": "Count Yawn",
    "honor.lawine": "Lady Avalanche",
    "honor.magma": "Baron Magma",
    "honor.krake": "Captain Kraken",
    "honor.zorp": "Ambassador Zorp",
    "intro.k0": "heats the rooms next door",
    "intro.k1": "plays music for the neighbours",
    "intro.k2": "cools the rooms next door",
    "intro.k3": "smells right through the wall",
    "intro.k4": "lights up the rooms next door",
    "intro.k5": "haunts next door and moves at night",
    "intro.sleeper": "just wants quiet, no music please",
    "intro.guide": "Everybody likes them",
    "intro.honor": "needs 2 rooms and wants both things",
    "rule.hate.name": "Not that!",
    "rule.hate.text": "Keep crossed-out things away",
    "rule.two.name": "Two wishes",
    "rule.two.text": "This guest wants both next door",
    "rule.twin.name": "Twins",
    "rule.twin.text": "count as two guests",
    "rule.moody.name": "Moody",
    "rule.moody.text": "The wish changes after 3 moves",
    "rule.leak.name": "Drip, drip!",
    "rule.leak.text": "A guest in the room stops the pipe from bursting",
    "rule.care.name": "Poldi is free",
    "rule.care.text": "Tap him, he moves a guest for you",
    "rule.ghost.name": "Midnight stroll",
    "rule.ghost.text": "Spookies move one room on at night",
    "hotel.grusel": "Hotel Spookview",
    "hotel.eisberg": "Iceberg Lodge",
    "hotel.vulkan": "Volcano Resort",
    "hotel.riff": "Reef Inn",
    "hotel.orbit": "Hotel Orbit",
    "aura.heat": "heat",
    "aura.music": "music",
    "aura.cold": "cold",
    "aura.stink": "smell",
    "aura.light": "light",
    "aura.spook": "spook",
    "night.title": "Night {n}",
    "night.left": "checked out",
    "night.pick": "Pick an extra",
    "night.sleep": "Good night",
    "night.honor": "{name} arrives tomorrow",
    "night.hotel": "Tomorrow: {name}",
    "x.balcony.name": "Balcony",
    "x.balcony.text": "One more room in the attic",
    "x.porter.name": "Spyglass",
    "x.porter.text": "See one more guest in line",
    "x.fixture.name": "Furniture",
    "x.fixture.heat": "Fireplace",
    "x.fixture.music": "Jukebox",
    "x.fixture.cold": "Ice machine",
    "x.fixture.stink": "Cheese dome",
    "x.fixture.light": "Chandelier",
    "x.fixture.spook": "Haunted portrait",
    "x.fixture.text": "One room always has {a}",
    "x.walls.name": "Felt slippers",
    "x.walls.text": "Tomorrow a single neighbour cannot annoy",
    "x.tools.name": "Toolbox",
    "x.tools.text": "Poldi is ready sooner",
    "x.express.name": "Express check-out",
    "x.express.text": "2 unhappy guests leave right now",
    "x.plumber.name": "Plumber",
    "x.plumber.text": "Fixes all pipes, none burst tomorrow",
    "x.guide.name": "Tour guide",
    "x.guide.text": "Tomorrow brings one everybody likes",
    "x.tips.name": "Tip jar",
    "x.tips.text": "15% more points",
    "x.fan.name": "Fan",
    "x.fan.text": "Clouds drift diagonally too",
    "floor.title": "Fully booked!",
    "floor.text": "Once per round Poldi can clear the fullest floor.",
    "floor.yes": "Clear a floor",
    "floor.no": "No, thanks",
    "ad.label": "Ad",
    "ad.none": "No ad available right now",
    "over.title": "Fully booked!",
    "over.closed": "All done!",
    "over.record": "New record!",
    "over.best": "Best: {n}",
    "over.dailyRecord": "Best of today!",
    "over.dailyBest": "Today: {n}",
    "over.again": "Again",
    "over.menu": "Main menu",
    "over.double": "Double the coins",
    "over.doubled": "Doubled!",
    "over.rivalWin": "{name} beaten!",
    "over.rivalMiss": "{name} has {n}",
    "over.rivalNext": "Up next: {name} with {n}",
    "rival.trainee": "Netty the trainee",
    "rival.boss": "Director Cobwell",
    "rival.legend": "Cobwell in top form",
    "rival.daily": "Director Cobwell",
    "tip.wait": "{n} guests were still waiting for their wish.",
    "tip.angry": "{n} guests were annoyed and stayed put.",
    "tip.pipes": "{n} rooms were under water.",
    "tip.closed": "All guests of the day are done.",
    "stat.day": "Day",
    "stat.left": "Guests",
    "stat.chain": "Chain",
    "stat.group": "Group",
    "new.ach": "Achievement",
    "new.skin": "New in the wardrobe",
    "task.guests": "Check out {n} happy guests",
    "task.score": "Collect {n} points",
    "task.day": "Reach day {n}",
    "task.chains": "Make {n} triple chains",
    "task.group": "{n} guests at once",
    "task.honors": "Please {n} guests of honour",
    "task.runs": "Play {n} rounds",
    "task.pipes": "Repair {n} pipes",
    "tasks.new": "New tasks tomorrow.",
    "streak.title": "7 days in a row",
    "streak.toast": "Day {d} in a row: +{n} coins",
    "chest.title": "Lost suitcase",
    "chest.open": "Open suitcase",
    "chest.next1": "Lost suitcase after the next round",
    "chest.next": "Next lost suitcase in {n} rounds",
    "slot.outfit": "Poldi",
    "slot.facade": "Walls",
    "slot.light": "Light",
    "slot.paper": "Wallpaper",
    "slot.flag": "Flag",
    "rarity.common": "Common",
    "rarity.rare": "Rare",
    "rarity.epic": "Epic",
    "rarity.legendary": "Legendary",
    "ward.worn": "In use",
    "ward.level": "or level {n}",
    "ward.note": "Just for looks. Nothing here costs real money.",
    "medals.title": "Hotel medals",
    "medal.1": "Bronze",
    "medal.2": "Silver",
    "medal.3": "Gold",
    "medal.days": "Day {a}\u2013{b}",
    "medal.next": "{n} for more",
    "ach.title": "Achievements",
    "book.unknown": "Has not visited yet",
    "book.k0": "An oven on two legs",
    "book.k1": "Bass in the belly",
    "book.k2": "Never thaws",
    "book.k3": "Same socks since 1893",
    "book.k4": "Sleeps with the light on",
    "book.k5": "Out and about at night",
    "book.sleeper": "Shhh!",
    "book.twin": "Always in pairs",
    "book.moody": "Wants it. Or not.",
    "book.guide": "This way, please!",
    "book.honor": "Suite only",
    "ach.day10": "Reach day 10",
    "ach.day14": "Reach day 14",
    "ach.day18": "Reach day 18",
    "ach.score4k": "4,000 points",
    "ach.score8k": "8,000 points",
    "ach.score15k": "15,000 points",
    "ach.guests500": "500 happy guests",
    "ach.guests5k": "5,000 happy guests",
    "ach.chain4": "Chain \xD74",
    "ach.chain6": "Chain \xD76",
    "ach.group8": "8 guests at once",
    "ach.group12": "12 guests at once",
    "ach.honor1": "First happy guest of honour",
    "ach.honor25": "25 happy guests of honour",
    "ach.gold1": "First gold medal",
    "ach.gold3": "Three gold medals",
    "ach.book": "Everybody has visited",
    "ach.rivals": "All rivals beaten",
    "ach.streak7": "7 days in a row",
    "ach.wardrobe": "Wardrobe more than half full",
    "skin.outfit_std": "Red uniform",
    "skin.outfit_navy": "Blue uniform",
    "skin.outfit_green": "Green uniform",
    "skin.outfit_violet": "Purple uniform",
    "skin.outfit_sailor": "Sailor",
    "skin.outfit_chef": "Chef",
    "skin.outfit_disco": "Disco",
    "skin.outfit_wizard": "Wizard",
    "skin.outfit_king": "King",
    "skin.facade_std": "Original",
    "skin.facade_mint": "Mint",
    "skin.facade_sand": "Sand",
    "skin.facade_navy": "Navy",
    "skin.facade_berry": "Berry",
    "skin.facade_lilac": "Lilac",
    "skin.facade_candy": "Candy",
    "skin.facade_slate": "Slate",
    "skin.facade_midnight": "Midnight",
    "skin.facade_gold": "Gold",
    "skin.light_std": "Candlelight",
    "skin.light_rose": "Rose",
    "skin.light_mint": "Mint",
    "skin.light_ice": "Ice blue",
    "skin.light_violet": "Violet",
    "skin.light_lime": "Lime",
    "skin.light_fire": "Fire",
    "skin.light_rainbow": "Rainbow",
    "skin.paper_std": "Plain",
    "skin.paper_stripes": "Stripes",
    "skin.paper_dots": "Dots",
    "skin.paper_checks": "Checks",
    "skin.paper_waves": "Waves",
    "skin.paper_hearts": "Hearts",
    "skin.paper_stars": "Stars",
    "skin.paper_bats": "Bats",
    "skin.paper_royal": "Royal",
    "skin.flag_none": "No flag",
    "nation.de": "Germany",
    "nation.at": "Austria",
    "nation.ch": "Switzerland",
    "nation.fr": "France",
    "nation.it": "Italy",
    "nation.es": "Spain",
    "nation.nl": "Netherlands",
    "nation.pl": "Poland",
    "nation.ua": "Ukraine",
    "nation.be": "Belgium",
    "nation.ie": "Ireland",
    "nation.se": "Sweden",
    "nation.jp": "Japan",
    "nation.br": "Brazil",
    "nation.tr": "Turkey"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/i18n/i18n.js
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
    let s = current[key] ?? en_default[key] ?? key;
    if (params) s = s.replace(/\{(\w+)\}/g, (_, k) => params[k] ?? "");
    return s;
  }
  function formatNumber(n) {
    return Math.floor(n).toLocaleString(code === "de" ? "de-DE" : "en-US");
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/render/symbols.js
  var TAU = Math.PI * 2;
  function sign(c, k, x, y, r, { outline = true, color } = {}) {
    const a = AURA[k];
    if (!a) return;
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    c.lineJoin = "round";
    c.lineCap = "round";
    c.fillStyle = color || a.main;
    c.strokeStyle = INK;
    c.lineWidth = 0.24;
    const paint = () => {
      if (outline) c.stroke();
      c.fill();
    };
    switch (k) {
      case 0: {
        c.beginPath();
        c.moveTo(0, -1.02);
        c.bezierCurveTo(0.2, -0.55, 0.82, -0.3, 0.76, 0.32);
        c.bezierCurveTo(0.72, 0.8, 0.35, 0.98, 0, 0.98);
        c.bezierCurveTo(-0.4, 0.98, -0.76, 0.75, -0.74, 0.28);
        c.bezierCurveTo(-0.73, -0.05, -0.5, -0.2, -0.42, -0.5);
        c.bezierCurveTo(-0.2, -0.38, -0.08, -0.62, 0, -1.02);
        c.closePath();
        paint();
        c.fillStyle = a.light;
        c.beginPath();
        c.moveTo(0.02, -0.12);
        c.bezierCurveTo(0.14, 0.12, 0.42, 0.22, 0.36, 0.55);
        c.bezierCurveTo(0.3, 0.86, -0.3, 0.86, -0.36, 0.52);
        c.bezierCurveTo(-0.38, 0.25, -0.08, 0.2, 0.02, -0.12);
        c.fill();
        break;
      }
      case 1: {
        c.beginPath();
        c.moveTo(-0.38, 0.5);
        c.lineTo(-0.38, -0.72);
        c.lineTo(0.68, -0.95);
        c.lineTo(0.68, 0.32);
        c.lineTo(0.42, 0.32);
        c.lineTo(0.42, -0.4);
        c.lineTo(-0.12, -0.28);
        c.lineTo(-0.12, 0.5);
        c.closePath();
        const heads = () => {
          c.beginPath();
          c.ellipse(-0.45, 0.58, 0.4, 0.32, -0.3, 0, TAU);
          c.moveTo(0.75, 0.4);
          c.ellipse(0.35, 0.4, 0.4, 0.32, -0.3, 0, TAU);
        };
        if (outline) {
          c.stroke();
          heads();
          c.stroke();
          c.beginPath();
          c.moveTo(-0.38, 0.5);
          c.lineTo(-0.38, -0.72);
          c.lineTo(0.68, -0.95);
          c.lineTo(0.68, 0.32);
          c.lineTo(0.42, 0.32);
          c.lineTo(0.42, -0.4);
          c.lineTo(-0.12, -0.28);
          c.lineTo(-0.12, 0.5);
          c.closePath();
        }
        c.fill();
        heads();
        c.fill();
        break;
      }
      case 2: {
        const arms = (w) => {
          c.lineWidth = w;
          c.beginPath();
          for (let i = 0; i < 6; i++) {
            const s = Math.sin(i * TAU / 6), o = Math.cos(i * TAU / 6);
            c.moveTo(0, 0);
            c.lineTo(s * 0.92, -o * 0.92);
            for (const d of [
              -0.62,
              0.62
            ]) {
              const b = i * TAU / 6 + d;
              c.moveTo(s * 0.5, -o * 0.5);
              c.lineTo(s * 0.5 + Math.sin(b) * 0.38, -o * 0.5 - Math.cos(b) * 0.38);
            }
          }
          c.stroke();
        };
        if (outline) arms(0.46);
        c.strokeStyle = color || a.main;
        arms(0.23);
        break;
      }
      case 3: {
        const waves = (w) => {
          c.lineWidth = w;
          c.beginPath();
          for (const [ox, h] of [
            [
              -0.6,
              0.62
            ],
            [
              0,
              0.95
            ],
            [
              0.6,
              0.62
            ]
          ]) {
            c.moveTo(ox, h);
            c.bezierCurveTo(ox + 0.42, h - 0.45, ox - 0.42, 0.25 - h * 0.3, ox, -h * 0.35);
            c.bezierCurveTo(ox + 0.28, -h * 0.6, ox + 0.05, -h * 0.8, ox, -h);
          }
          c.stroke();
        };
        if (outline) waves(0.52);
        c.strokeStyle = color || a.main;
        waves(0.28);
        break;
      }
      case 4: {
        c.beginPath();
        c.arc(0, -0.22, 0.68, 0.72 * Math.PI, 2.28 * Math.PI);
        c.lineTo(0.3, 0.55);
        c.lineTo(-0.3, 0.55);
        c.closePath();
        paint();
        c.fillStyle = color || "#8a6a4a";
        c.beginPath();
        c.roundRect(-0.32, 0.5, 0.64, 0.46, 0.14);
        paint();
        c.strokeStyle = INK;
        c.lineWidth = 0.12;
        c.beginPath();
        c.moveTo(-0.2, -0.05);
        c.lineTo(-0.08, -0.25);
        c.lineTo(0.08, -0.05);
        c.lineTo(0.2, -0.25);
        c.stroke();
        c.fillStyle = "#ffffff";
        c.beginPath();
        c.arc(-0.28, -0.48, 0.13, 0, TAU);
        c.fill();
        break;
      }
      case 5: {
        c.beginPath();
        c.moveTo(-0.72, 0.9);
        c.lineTo(-0.72, -0.2);
        c.bezierCurveTo(-0.72, -1.2, 0.72, -1.2, 0.72, -0.2);
        c.lineTo(0.72, 0.9);
        c.lineTo(0.36, 0.62);
        c.lineTo(0, 0.92);
        c.lineTo(-0.36, 0.62);
        c.closePath();
        paint();
        c.fillStyle = INK;
        c.beginPath();
        c.ellipse(-0.26, -0.18, 0.12, 0.2, 0, 0, TAU);
        c.ellipse(0.28, -0.18, 0.12, 0.2, 0, 0, TAU);
        c.fill();
        c.beginPath();
        c.ellipse(0, 0.28, 0.14, 0.16, 0, 0, TAU);
        c.fill();
        break;
      }
      default:
    }
    c.restore();
  }
  function heart(c, x, y, r, fill = "#ff5a7a", line = INK) {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    c.beginPath();
    c.moveTo(0, 0.9);
    c.bezierCurveTo(-1.5, -0.1, -0.85, -1.15, 0, -0.42);
    c.bezierCurveTo(0.85, -1.15, 1.5, -0.1, 0, 0.9);
    c.closePath();
    c.lineJoin = "round";
    if (line) {
      c.strokeStyle = line;
      c.lineWidth = 0.3;
      c.stroke();
    }
    c.fillStyle = fill;
    c.fill();
    c.fillStyle = "rgba(255,255,255,.7)";
    c.beginPath();
    c.arc(-0.42, -0.32, 0.16, 0, TAU);
    c.fill();
    c.restore();
  }
  var bits = (m) => {
    const out = [];
    for (let k = 0; k < 6; k++) if (m & 1 << k) out.push(k);
    return out;
  };
  function bubble(c, x, y, r, want, { happy = false, tail = 1, pulse = 0, count = 0 } = {}) {
    const list = bits(want);
    const w = r * (list.length > 1 ? 1.75 : 1.08), h = r * 1.08;
    c.save();
    c.translate(x, y);
    c.scale(1 + pulse, 1 + pulse);
    c.lineJoin = "round";
    const paths = [
      () => {
        c.beginPath();
        c.moveTo(tail * w * 0.1, h * 0.7);
        c.lineTo(tail * w * 0.62, h * 1.55);
        c.lineTo(tail * w * 0.62, h * 0.5);
        c.closePath();
      },
      () => {
        c.beginPath();
        c.roundRect(-w, -h, w * 2, h * 2, h * 0.75);
      }
    ];
    c.strokeStyle = INK;
    c.lineWidth = r * 0.24;
    for (const f of paths) {
      f();
      c.stroke();
    }
    c.fillStyle = happy ? "#ffe27a" : "#ffffff";
    for (const f of paths) {
      f();
      c.fill();
    }
    if (happy && !list.length) heart(c, 0, 0, r * 0.62);
    list.forEach((k, i) => sign(c, k, (i - (list.length - 1) / 2) * r * 1.5, 0, r * 0.66));
    if (happy && list.length) heart(c, w * 0.86, -h * 0.78, r * 0.44);
    if (count) {
      c.fillStyle = "#7b4bd1";
      c.strokeStyle = INK;
      c.lineWidth = r * 0.16;
      c.beginPath();
      c.arc(-w * 0.9, -h * 0.75, r * 0.42, 0, TAU);
      c.stroke();
      c.fill();
      c.fillStyle = "#fff";
      for (let i = 0; i < count; i++) {
        const a = -Math.PI / 2 + i * TAU / 3;
        c.beginPath();
        c.arc(-w * 0.9 + Math.cos(a) * r * 0.2, -h * 0.75 + Math.sin(a) * r * 0.2, r * 0.1, 0, TAU);
        c.fill();
      }
    }
    c.restore();
  }
  function dislike(c, k, x, y, r, active = false) {
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.strokeStyle = INK;
    c.lineWidth = r * 0.36;
    c.stroke();
    c.fillStyle = active ? "#ffd9dc" : "#fff";
    c.fill();
    sign(c, k, 0, 0, r * 0.66, {
      outline: false
    });
    c.lineCap = "round";
    c.strokeStyle = ANGRY;
    c.lineWidth = r * 0.24;
    c.beginPath();
    c.arc(0, 0, r * 0.92, 0, TAU);
    c.moveTo(-r * 0.64, r * 0.64);
    c.lineTo(r * 0.64, -r * 0.64);
    c.stroke();
    c.restore();
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/render/scenery.js
  var TAU2 = Math.PI * 2;
  var poly = (c, pts) => {
    c.beginPath();
    pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.closePath();
  };
  function paintSky(c, w, h, world, horizon) {
    const P = HOTEL[world], r = createRng(world.length * 97 + 5);
    const g = c.createLinearGradient(0, 0, 0, h);
    P.sky.forEach((s, i) => g.addColorStop(Math.min(1, i / (P.sky.length - 1)), s));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const u = Math.min(w, h) / 100;
    if (world !== "riff") {
      for (let i = 0; i < (world === "orbit" ? 150 : 70); i++) {
        c.fillStyle = `rgba(255,255,255,${0.25 + r.next() * 0.6})`;
        const s = (0.2 + r.next() * 0.4) * u;
        c.beginPath();
        c.arc(r.next() * w, r.next() * h * (world === "orbit" ? 1 : 0.55), s, 0, TAU2);
        c.fill();
      }
    }
    const mx = w * 0.82, my = h * 0.13;
    if (world === "grusel" || world === "eisberg") {
      const m = c.createRadialGradient(mx, my, 0, mx, my, 34 * u);
      m.addColorStop(0, "rgba(255,240,200,.4)");
      m.addColorStop(1, "rgba(255,240,200,0)");
      c.fillStyle = m;
      c.fillRect(0, 0, w, h);
      c.fillStyle = P.moon;
      c.beginPath();
      c.arc(mx, my, 9 * u, 0, TAU2);
      c.fill();
      c.fillStyle = "rgba(160,120,90,.18)";
      for (const [x, y, s] of [
        [
          -3,
          -2,
          2
        ],
        [
          2,
          3,
          1.5
        ],
        [
          3,
          -3,
          1
        ]
      ]) {
        c.beginPath();
        c.arc(mx + x * u, my + y * u, s * u, 0, TAU2);
        c.fill();
      }
    }
    if (world === "grusel") {
      c.fillStyle = P.far;
      c.beginPath();
      c.moveTo(0, h);
      c.lineTo(0, horizon - 20 * u);
      c.bezierCurveTo(w * 0.25, horizon - 46 * u, w * 0.4, horizon - 14 * u, w * 0.6, horizon - 26 * u);
      c.bezierCurveTo(w * 0.8, horizon - 40 * u, w * 0.9, horizon - 20 * u, w, horizon - 30 * u);
      c.lineTo(w, h);
      c.fill();
      c.strokeStyle = P.near;
      c.lineCap = "round";
      const branch = (x, y, len, a, wd) => {
        const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
        c.lineWidth = wd;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x2, y2);
        c.stroke();
        if (wd > u * 0.4) {
          branch(x2, y2, len * 0.7, a - 0.5 - r.next() * 0.3, wd * 0.62);
          branch(x2, y2, len * 0.62, a + 0.4 + r.next() * 0.4, wd * 0.6);
        }
      };
      for (const x of [
        0.04,
        0.95,
        0.22,
        0.78
      ]) branch(w * x, horizon + 2 * u, (x < 0.1 || x > 0.9 ? 22 : 14) * u, -Math.PI / 2 + (r.next() - 0.5) * 0.3, 3 * u);
    } else if (world === "eisberg") {
      for (let k = 0; k < 3; k++) {
        const a = c.createLinearGradient(0, h * 0.05, 0, h * 0.45);
        a.addColorStop(0, "rgba(120,255,200,0)");
        a.addColorStop(0.5, `rgba(${k ? "130,220,255" : "120,255,190"},.2)`);
        a.addColorStop(1, "rgba(120,255,200,0)");
        c.fillStyle = a;
        c.beginPath();
        c.moveTo(0, h * (0.12 + k * 0.05));
        c.bezierCurveTo(w * 0.3, h * (0.02 + k * 0.1), w * 0.6, h * (0.3 - k * 0.05), w, h * (0.08 + k * 0.06));
        c.lineTo(w, h * (0.32 + k * 0.05));
        c.bezierCurveTo(w * 0.6, h * 0.45, w * 0.3, h * 0.2, 0, h * (0.36 + k * 0.04));
        c.fill();
      }
      for (const [x, s, k] of [
        [
          0.1,
          52,
          1
        ],
        [
          0.5,
          40,
          0
        ],
        [
          0.88,
          58,
          1
        ],
        [
          0.3,
          34,
          0
        ]
      ]) {
        const bx = w * x, by = horizon + 6 * u, W = s * 0.8 * u, H = s * u;
        c.fillStyle = k ? P.near : P.far;
        poly(c, [
          [
            bx - W,
            by
          ],
          [
            bx,
            by - H
          ],
          [
            bx + W,
            by
          ]
        ]);
        c.fill();
        c.fillStyle = "rgba(240,252,255,.9)";
        poly(c, [
          [
            bx - W * 0.3,
            by - H * 0.7
          ],
          [
            bx,
            by - H
          ],
          [
            bx + W * 0.3,
            by - H * 0.7
          ],
          [
            bx + W * 0.12,
            by - H * 0.62
          ],
          [
            bx,
            by - H * 0.72
          ],
          [
            bx - W * 0.14,
            by - H * 0.6
          ]
        ]);
        c.fill();
      }
    } else if (world === "vulkan") {
      const bx = w * 0.8, by = horizon + 4 * u;
      const m = c.createRadialGradient(bx, by - 62 * u, 0, bx, by - 62 * u, 50 * u);
      m.addColorStop(0, "rgba(255,190,80,.75)");
      m.addColorStop(1, "rgba(255,120,40,0)");
      c.fillStyle = m;
      c.fillRect(0, 0, w, h);
      c.fillStyle = P.far;
      poly(c, [
        [
          bx - 62 * u,
          by
        ],
        [
          bx - 13 * u,
          by - 60 * u
        ],
        [
          bx + 13 * u,
          by - 60 * u
        ],
        [
          bx + 62 * u,
          by
        ]
      ]);
      c.fill();
      c.fillStyle = "#ffb03c";
      c.beginPath();
      c.ellipse(bx, by - 60 * u, 13 * u, 3 * u, 0, 0, TAU2);
      c.fill();
      c.strokeStyle = "#ff7a2f";
      c.lineWidth = 3 * u;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(bx - 4 * u, by - 58 * u);
      c.quadraticCurveTo(bx - 14 * u, by - 34 * u, bx - 10 * u, by - 18 * u);
      c.moveTo(bx + 6 * u, by - 58 * u);
      c.quadraticCurveTo(bx + 14 * u, by - 40 * u, bx + 22 * u, by - 26 * u);
      c.stroke();
      c.fillStyle = P.near;
      poly(c, [
        [
          0,
          h
        ],
        [
          0,
          horizon - 26 * u
        ],
        [
          w * 0.12,
          horizon - 40 * u
        ],
        [
          w * 0.3,
          horizon - 12 * u
        ],
        [
          w * 0.5,
          horizon - 20 * u
        ],
        [
          w,
          horizon - 4 * u
        ],
        [
          w,
          h
        ]
      ]);
      c.fill();
    } else if (world === "riff") {
      c.save();
      c.globalAlpha = 0.13;
      c.fillStyle = "#d8fff4";
      for (let i = 0; i < 5; i++) {
        const x = w * (0.05 + i * 0.22);
        poly(c, [
          [
            x,
            0
          ],
          [
            x + 9 * u,
            0
          ],
          [
            x + 34 * u,
            h
          ],
          [
            x + 8 * u,
            h
          ]
        ]);
        c.fill();
      }
      c.restore();
      c.fillStyle = P.far;
      c.beginPath();
      c.moveTo(0, h);
      c.lineTo(0, horizon - 14 * u);
      for (let i = 0; i <= 12; i++) c.quadraticCurveTo(w * (i - 0.5) / 12, horizon - (22 + r.next() * 16) * u, w * i / 12, horizon - 12 * u);
      c.lineTo(w, h);
      c.fill();
      const corals = [
        "#e8607a",
        "#f2a14a",
        "#9a5ad0",
        "#f078b0"
      ];
      for (let i = 0; i < 9; i++) {
        const x = w * ((i * 0.13 + 0.02) % 1), s = (8 + r.next() * 12) * u;
        c.strokeStyle = corals[i % 4];
        c.lineCap = "round";
        for (let k = 0; k < 4; k++) {
          c.lineWidth = (3 - k * 0.4) * u;
          c.beginPath();
          c.moveTo(x, horizon + 6 * u);
          c.quadraticCurveTo(x + (k - 1.5) * s * 0.3, horizon - s * 0.5, x + (k - 1.5) * s * 0.7, horizon - s * (1 + r.next() * 0.4));
          c.stroke();
        }
      }
    } else {
      const pl = c.createRadialGradient(w * 0.8 - 6 * u, h * 0.15 - 6 * u, 2 * u, w * 0.8, h * 0.15, 17 * u);
      pl.addColorStop(0, "#ffe2a8");
      pl.addColorStop(0.6, "#f08a6a");
      pl.addColorStop(1, "#8c3a7a");
      c.save();
      c.translate(w * 0.8, h * 0.15);
      c.rotate(-0.35);
      c.strokeStyle = "rgba(255,220,180,.6)";
      c.lineWidth = 2.2 * u;
      c.beginPath();
      c.ellipse(0, 0, 27 * u, 7 * u, 0, Math.PI, TAU2);
      c.stroke();
      c.restore();
      c.fillStyle = pl;
      c.beginPath();
      c.arc(w * 0.8, h * 0.15, 16 * u, 0, TAU2);
      c.fill();
      c.save();
      c.translate(w * 0.8, h * 0.15);
      c.rotate(-0.35);
      c.strokeStyle = "rgba(255,230,190,.85)";
      c.lineWidth = 2.2 * u;
      c.beginPath();
      c.ellipse(0, 0, 27 * u, 7 * u, 0, 0, Math.PI);
      c.stroke();
      c.restore();
      c.fillStyle = "#6a5ab8";
      c.beginPath();
      c.arc(w * 0.13, h * 0.3, 6 * u, 0, TAU2);
      c.fill();
      c.fillStyle = "rgba(0,0,0,.2)";
      c.beginPath();
      c.arc(w * 0.13 + 2 * u, h * 0.3 + u, 6 * u, 0, TAU2);
      c.fill();
      c.fillStyle = P.far;
      c.beginPath();
      c.ellipse(w * 0.5, horizon + 40 * u, w * 0.9, 50 * u, 0, 0, TAU2);
      c.fill();
      c.fillStyle = "rgba(0,0,0,.18)";
      for (let i = 0; i < 9; i++) {
        c.beginPath();
        c.ellipse(w * (0.05 + i * 0.115), horizon - 2 * u + i % 3 * 5 * u, 5 * u, 1.6 * u, 0, 0, TAU2);
        c.fill();
      }
    }
    c.fillStyle = P.ground;
    c.fillRect(0, horizon, w, h - horizon);
    c.fillStyle = "rgba(255,255,255,.07)";
    c.fillRect(0, horizon, w, u * 1.2);
  }
  function paintHotel(c, L, world, skin) {
    const P = HOTEL[world], { cw, ch } = L, pad3 = L.pad, top = L.y + ch, x0 = L.x - pad3, x1 = L.x + cw * 4 + pad3, bottom = L.y + ch * 6;
    const f = skin?.facade || [
      P.facade,
      P.facade2
    ];
    const line = Math.max(2, cw * 0.035);
    c.lineJoin = "round";
    c.fillStyle = f[0];
    c.strokeStyle = INK;
    c.lineWidth = line * 2;
    c.beginPath();
    c.rect(x0, top - pad3 * 0.6, x1 - x0, bottom - top + pad3 * 1.3);
    c.stroke();
    c.fill();
    c.save();
    c.beginPath();
    c.rect(x0, top - pad3 * 0.6, x1 - x0, bottom - top + pad3 * 1.3);
    c.clip();
    c.fillStyle = f[1];
    const bh = Math.max(4, ch * 0.09);
    for (let y = top - pad3, k = 0; y < bottom + pad3; y += bh, k++) {
      if (world === "eisberg") {
        c.fillRect(x0, y, x1 - x0, bh * 0.45);
        continue;
      }
      for (let x = x0 - k % 2 * bh; x < x1; x += bh * 2) c.fillRect(x + bh * 0.1, y + bh * 0.12, bh * 1.7, bh * 0.72);
    }
    c.restore();
    const ry = top - pad3 * 0.6, over = pad3 * 1.4, rh = ch * 0.86, cx = (x0 + x1) / 2;
    c.fillStyle = P.roof;
    c.strokeStyle = INK;
    c.lineWidth = line * 2;
    c.beginPath();
    c.moveTo(x0 - over, ry);
    if (world === "orbit") {
      c.lineTo(x0 + cw * 0.2, ry - rh * 0.55);
      c.quadraticCurveTo(cx, ry - rh * 1.3, x1 - cw * 0.2, ry - rh * 0.55);
    } else if (world === "riff") {
      c.quadraticCurveTo(x0 + cw * 0.4, ry - rh * 1.05, cx, ry - rh);
      c.quadraticCurveTo(x1 - cw * 0.4, ry - rh * 1.05, x1 + over, ry);
    } else {
      c.lineTo(x0 + cw * 0.42, ry - rh);
      c.lineTo(x1 - cw * 0.42, ry - rh);
    }
    c.lineTo(x1 + over, ry);
    c.closePath();
    c.stroke();
    c.fill();
    c.save();
    c.clip();
    c.strokeStyle = P.roof2;
    c.lineWidth = line * 0.9;
    const th = Math.max(5, ch * 0.13);
    for (let y = ry, k = 0; y > ry - rh * 1.2; y -= th, k++) for (let x = x0 - over - k % 2 * th; x < x1 + over; x += th * 2) {
      c.beginPath();
      c.arc(x + th, y - th, th, 0.05 * Math.PI, 0.95 * Math.PI);
      c.stroke();
    }
    c.restore();
    c.fillStyle = P.trim;
    c.strokeStyle = INK;
    c.lineWidth = line;
    c.beginPath();
    c.roundRect(x0 - over, ry - pad3 * 0.35, x1 - x0 + over * 2, pad3 * 0.75, pad3 * 0.3);
    c.stroke();
    c.fill();
    for (const s of [
      -1,
      1
    ]) {
      const tx = s < 0 ? x0 + cw * 0.12 : x1 - cw * 0.12, tw = cw * 0.17, ty = ry - rh * 0.72;
      c.fillStyle = f[0];
      c.strokeStyle = INK;
      c.lineWidth = line * 1.6;
      c.beginPath();
      c.rect(tx - tw, ty, tw * 2, rh * 0.72 - pad3 * 0.3);
      c.stroke();
      c.fill();
      c.fillStyle = "#ffdf8a";
      c.beginPath();
      c.arc(tx, ty + rh * 0.3, tw * 0.42, 0, TAU2);
      c.lineWidth = line;
      c.stroke();
      c.fill();
      c.fillStyle = P.roof2;
      c.lineWidth = line * 1.6;
      c.beginPath();
      c.moveTo(tx - tw * 1.35, ty);
      c.lineTo(tx, ty - rh * 0.45);
      c.lineTo(tx + tw * 1.35, ty);
      c.closePath();
      c.stroke();
      c.fill();
    }
    c.fillStyle = P.trim;
    c.lineWidth = line;
    c.beginPath();
    c.roundRect(x0 - pad3 * 0.5, bottom + pad3 * 0.35, x1 - x0 + pad3, pad3 * 0.6, pad3 * 0.2);
    c.stroke();
    c.fill();
  }
  function flag(c, code2, x, y, w, h, t2 = 0) {
    const n = NATIONS[code2];
    if (!n) return;
    const [kind, ...cols3] = n;
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.moveTo(0, 0);
    const wave = (k) => Math.sin(t2 * 4 - k * 3.2) * h * 0.09 * k;
    for (let i = 0; i <= 6; i++) c.lineTo(w * i / 6, wave(i / 6));
    for (let i = 6; i >= 0; i--) c.lineTo(w * i / 6, h + wave(i / 6));
    c.closePath();
    c.strokeStyle = INK;
    c.lineWidth = Math.max(1.5, h * 0.1);
    c.stroke();
    c.fillStyle = cols3[0];
    c.fill();
    c.clip();
    if (kind === "h") cols3.forEach((k, i) => {
      c.fillStyle = k;
      c.fillRect(-2, h * i / cols3.length - h * 0.12, w + 4, h / cols3.length + h * 0.24);
    });
    if (kind === "v") cols3.forEach((k, i) => {
      c.fillStyle = k;
      c.fillRect(w * i / cols3.length, -h * 0.2, w / cols3.length + 1, h * 1.4);
    });
    if (kind === "cross") {
      c.fillStyle = cols3[1];
      c.fillRect(w * 0.42, h * 0.2, w * 0.16, h * 0.6);
      c.fillRect(w * 0.29, h * 0.4, w * 0.42, h * 0.2);
    }
    if (kind === "nordic") {
      c.fillStyle = cols3[1];
      c.fillRect(w * 0.3, -h * 0.2, w * 0.14, h * 1.4);
      c.fillRect(0, h * 0.4, w, h * 0.2);
    }
    if (kind === "disc") {
      c.fillStyle = cols3[1];
      c.beginPath();
      c.arc(w * 0.5, h * 0.5, h * 0.29, 0, TAU2);
      c.fill();
    }
    c.restore();
  }
  function paintRoom(c, w, h, kind, { paper = "plain", light = "255,214,130", world = "grusel", fix = -1 } = {}) {
    const a = typeof kind === "number" ? AURA[kind] : kind === "honor" ? HONOR_ROOM : NEUTRAL;
    const empty = kind === "empty", fl = h * 0.84;
    const s = Math.min(w, h);
    if (empty) {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#2c2147");
      g.addColorStop(1, "#392a56");
      c.fillStyle = g;
    } else c.fillStyle = a.wall;
    c.fillRect(0, 0, w, h);
    c.save();
    c.globalAlpha = empty ? 0.13 : 0.75;
    c.fillStyle = c.strokeStyle = empty ? "#8f7ac0" : a.wall2;
    pattern(c, w, fl, paper === "plain" ? {
      0: "flames",
      1: "zigzag",
      2: "snow",
      3: "drips",
      4: "dots",
      5: "moons",
      honor: "royal"
    }[kind] || "stripes" : paper, s);
    c.restore();
    if (!empty) {
      const g = c.createRadialGradient(w / 2, h * 0.1, 0, w / 2, h * 0.35, Math.max(w, h) * 0.75);
      g.addColorStop(0, `rgba(${kind === "plain" ? light : a.glow},.62)`);
      g.addColorStop(1, `rgba(${a.glow},0)`);
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }
    const wx = w * 0.5, wy = h * 0.34, wr = s * 0.17;
    if (empty) {
      c.fillStyle = "#4b3a78";
      c.strokeStyle = "#1f1535";
      c.lineWidth = s * 0.03;
      c.beginPath();
      c.roundRect(wx - wr, wy - wr, wr * 2, wr * 2.1, [
        wr,
        wr,
        2,
        2
      ]);
      c.stroke();
      c.fill();
      c.fillStyle = `rgba(${light},.38)`;
      c.beginPath();
      c.arc(wx + wr * 0.35, wy - wr * 0.25, wr * 0.3, 0, TAU2);
      c.fill();
      c.beginPath();
      c.moveTo(wx, wy - wr);
      c.lineTo(wx, wy + wr * 1.1);
      c.moveTo(wx - wr, wy + wr * 0.1);
      c.lineTo(wx + wr, wy + wr * 0.1);
      c.stroke();
    }
    c.fillStyle = empty ? "#1f1535" : "rgba(40,14,34,.72)";
    c.fillRect(0, fl, w, h - fl);
    c.fillStyle = empty ? "#2f2250" : `rgba(${a.glow},.3)`;
    c.fillRect(0, fl, w, Math.max(1, h * 0.022));
    props(c, w, h, fl, s, kind, light);
    if (fix >= 0) fixture(c, w, h, s, fix);
    const sh = c.createLinearGradient(0, 0, w, 0);
    sh.addColorStop(0, "rgba(20,6,26,.5)");
    sh.addColorStop(0.12, "rgba(20,6,26,0)");
    sh.addColorStop(0.88, "rgba(20,6,26,0)");
    sh.addColorStop(1, "rgba(20,6,26,.5)");
    c.fillStyle = sh;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(20,6,26,.3)";
    c.fillRect(0, 0, w, h * 0.045);
  }
  function pattern(c, w, h, kind, s) {
    const u = s / 6;
    const each = (dx, dy, fn) => {
      for (let y = 0, k = 0; y < h + dy; y += dy, k++) for (let x = k % 2 * dx / 2; x < w + dx; x += dx) fn(x, y);
    };
    c.lineWidth = s * 0.025;
    c.lineCap = "round";
    if (kind === "stripes") for (let x = 0; x < w; x += u) c.fillRect(x, 0, u / 2, h);
    else if (kind === "dots") each(u * 1.3, u * 0.8, (x, y) => {
      c.beginPath();
      c.arc(x, y, u * 0.2, 0, TAU2);
      c.fill();
    });
    else if (kind === "checks") each(u, u / 2, (x, y) => c.fillRect(x, y, u / 2, u / 2));
    else if (kind === "waves") for (let y = 0; y < h; y += u * 0.7) {
      c.beginPath();
      for (let x = 0; x <= w; x += 3) c.lineTo(x, y + Math.sin(x / u * 3) * u * 0.18);
      c.stroke();
    }
    else if (kind === "zigzag") for (let y = 0; y < h; y += u * 0.8) {
      c.beginPath();
      for (let x = 0, k = 0; x <= w + u; x += u * 0.5, k++) c.lineTo(x, y + k % 2 * u * 0.4);
      c.stroke();
    }
    else if (kind === "stars" || kind === "royal") each(u * 1.6, u, (x, y) => {
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 ? u * 0.13 : u * 0.38, a = i * TAU2 / 8;
        c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      c.fill();
    });
    else if (kind === "hearts") each(u * 1.5, u, (x, y) => {
      c.beginPath();
      c.moveTo(x, y + u * 0.3);
      c.bezierCurveTo(x - u * 0.55, y - u * 0.1, x - u * 0.25, y - u * 0.42, x, y - u * 0.12);
      c.bezierCurveTo(x + u * 0.25, y - u * 0.42, x + u * 0.55, y - u * 0.1, x, y + u * 0.3);
      c.fill();
    });
    else if (kind === "bats") each(u * 1.8, u * 1.1, (x, y) => {
      c.beginPath();
      c.moveTo(x, y + u * 0.2);
      c.quadraticCurveTo(x - u * 0.3, y, x - u * 0.6, y + u * 0.15);
      c.quadraticCurveTo(x - u * 0.5, y - u * 0.3, x - u * 0.12, y - u * 0.12);
      c.lineTo(x, y - u * 0.02);
      c.lineTo(x + u * 0.12, y - u * 0.12);
      c.quadraticCurveTo(x + u * 0.5, y - u * 0.3, x + u * 0.6, y + u * 0.15);
      c.quadraticCurveTo(x + u * 0.3, y, x, y + u * 0.2);
      c.fill();
    });
    else if (kind === "moons") each(u * 1.6, u, (x, y) => {
      c.beginPath();
      c.arc(x, y, u * 0.3, 0.2, 4.6);
      c.quadraticCurveTo(x - u * 0.12, y + u * 0.02, x + u * 0.29, y + u * 0.06);
      c.fill();
    });
    else if (kind === "snow") each(u * 1.4, u * 0.9, (x, y) => {
      c.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = i * Math.PI / 3;
        c.moveTo(x - Math.cos(a) * u * 0.25, y - Math.sin(a) * u * 0.25);
        c.lineTo(x + Math.cos(a) * u * 0.25, y + Math.sin(a) * u * 0.25);
      }
      c.stroke();
    });
    else if (kind === "flames") each(u * 1.4, u, (x, y) => {
      c.beginPath();
      c.moveTo(x, y - u * 0.4);
      c.quadraticCurveTo(x + u * 0.4, y + u * 0.1, x, y + u * 0.3);
      c.quadraticCurveTo(x - u * 0.4, y + u * 0.1, x, y - u * 0.4);
      c.fill();
    });
    else if (kind === "drips") {
      for (let x = 0, k = 0; x < w; x += u * 0.8, k++) {
        const l = h * (0.2 + k * 7 % 5 * 0.09);
        c.beginPath();
        c.roundRect(x, -4, u * 0.42, l, u * 0.21);
        c.fill();
      }
      each(u * 1.6, u * 1.1, (x, y) => {
        if (y > h * 0.5) {
          c.beginPath();
          c.arc(x, y, u * 0.16, 0, TAU2);
          c.fill();
        }
      });
    }
  }
  function props(c, w, h, fl, s, kind, light) {
    c.lineJoin = "round";
    c.lineCap = "round";
    const ln = s * 0.022;
    const box = (x, y, bw, bh, col, r = 2) => {
      c.fillStyle = col;
      c.strokeStyle = INK;
      c.lineWidth = ln * 2;
      c.beginPath();
      c.roundRect(x, y, bw, bh, r);
      c.stroke();
      c.fill();
    };
    switch (kind) {
      case 0:
        box(w * 0.66, fl - s * 0.4, s * 0.38, s * 0.4, "#5a2a26");
        c.fillStyle = "#23070c";
        c.beginPath();
        c.arc(w * 0.66 + s * 0.19, fl - s * 0.12, s * 0.13, Math.PI, 0);
        c.rect(w * 0.66 + s * 0.06, fl - s * 0.12, s * 0.26, s * 0.12);
        c.fill();
        sign(c, 0, w * 0.66 + s * 0.19, fl - s * 0.09, s * 0.09, {
          outline: false
        });
        box(w * 0.66 - s * 0.03, fl - s * 0.45, s * 0.44, s * 0.06, "#c98f5a");
        break;
      case 1:
        c.strokeStyle = INK;
        c.lineWidth = ln;
        c.beginPath();
        c.moveTo(w * 0.5, 0);
        c.lineTo(w * 0.5, h * 0.08);
        c.stroke();
        c.fillStyle = "#ffd6f2";
        c.beginPath();
        c.arc(w * 0.5, h * 0.14, s * 0.075, 0, TAU2);
        c.fill();
        c.strokeStyle = "#b05a98";
        c.lineWidth = ln * 0.6;
        for (const k of [
          -0.5,
          0,
          0.5
        ]) {
          c.beginPath();
          c.ellipse(w * 0.5, h * 0.14, s * 0.075 * Math.abs(k), s * 0.075, 0, 0, TAU2);
          c.moveTo(w * 0.5 - s * 0.07, h * 0.14 + k * s * 0.07);
          c.lineTo(w * 0.5 + s * 0.07, h * 0.14 + k * s * 0.07);
          c.stroke();
        }
        c.save();
        c.globalAlpha = 0.22;
        for (const [x, col] of [
          [
            0.12,
            "#7dffea"
          ],
          [
            0.88,
            "#ffe27a"
          ]
        ]) {
          c.fillStyle = col;
          poly(c, [
            [
              w * 0.5,
              h * 0.14
            ],
            [
              w * x - s * 0.13,
              fl
            ],
            [
              w * x + s * 0.13,
              fl
            ]
          ]);
          c.fill();
        }
        c.restore();
        box(w * 0.04, fl - s * 0.34, s * 0.2, s * 0.34, "#3a1038");
        for (const y of [
          0.09,
          0.24
        ]) {
          c.fillStyle = "#e64fa8";
          c.beginPath();
          c.arc(w * 0.04 + s * 0.1, fl - s * 0.34 + s * y, s * 0.055, 0, TAU2);
          c.fill();
        }
        break;
      case 2:
        c.fillStyle = "#e2f8ff";
        for (let x = 0, k = 0; x < w; x += s * 0.11, k++) {
          const l = s * (0.07 + k * 5 % 4 * 0.045);
          poly(c, [
            [
              x,
              0
            ],
            [
              x + s * 0.1,
              0
            ],
            [
              x + s * 0.05,
              l
            ]
          ]);
          c.fill();
        }
        c.beginPath();
        c.moveTo(0, fl + s * 0.01);
        c.quadraticCurveTo(w * 0.12, fl - s * 0.17, w * 0.27, fl + s * 0.01);
        c.fill();
        c.beginPath();
        c.moveTo(w, fl + s * 0.01);
        c.quadraticCurveTo(w * 0.9, fl - s * 0.12, w * 0.76, fl + s * 0.01);
        c.fill();
        break;
      case 3:
        box(w * 0.05, fl - s * 0.27, s * 0.2, s * 0.27, "#7d8a8f");
        c.fillStyle = "#566";
        for (const k of [
          0.06,
          0.13
        ]) c.fillRect(w * 0.05 + s * k, fl - s * 0.23, s * 0.02, s * 0.19);
        box(w * 0.05 - s * 0.02, fl - s * 0.32, s * 0.24, s * 0.05, "#a5b2b6");
        for (const [x, k] of [
          [
            0.84,
            1
          ],
          [
            0.93,
            0.7
          ]
        ]) {
          box(w * x - s * 0.02 * k, fl - s * 0.12 * k, s * 0.05 * k, s * 0.12 * k, "#f2e3c0");
          c.fillStyle = "#d0405a";
          c.strokeStyle = INK;
          c.lineWidth = ln * 1.5;
          c.beginPath();
          c.arc(w * x, fl - s * 0.11 * k, s * 0.08 * k, Math.PI, 0);
          c.closePath();
          c.stroke();
          c.fill();
        }
        break;
      case 4:
        c.strokeStyle = INK;
        c.lineWidth = ln;
        c.beginPath();
        c.moveTo(0, h * 0.06);
        c.quadraticCurveTo(w * 0.25, h * 0.2, w * 0.5, h * 0.07);
        c.quadraticCurveTo(w * 0.75, h * 0.2, w, h * 0.06);
        c.stroke();
        [
          [
            0.13,
            0.135,
            "#ff7a9a"
          ],
          [
            0.27,
            0.15,
            "#fff6b8"
          ],
          [
            0.4,
            0.115,
            "#8af0ff"
          ],
          [
            0.62,
            0.12,
            "#b6ff8a"
          ],
          [
            0.75,
            0.15,
            "#fff6b8"
          ],
          [
            0.88,
            0.13,
            "#ff9fd6"
          ]
        ].forEach(([x, y, k]) => {
          c.fillStyle = k;
          c.beginPath();
          c.ellipse(w * x, h * y + s * 0.035, s * 0.027, s * 0.04, 0, 0, TAU2);
          c.fill();
        });
        box(w * 0.9, fl - s * 0.4, s * 0.025, s * 0.4, "#8a5a38");
        c.fillStyle = "#fff6b8";
        c.strokeStyle = INK;
        c.lineWidth = ln * 2;
        poly(c, [
          [
            w * 0.9 - s * 0.05,
            fl - s * 0.55
          ],
          [
            w * 0.9 + s * 0.075,
            fl - s * 0.55
          ],
          [
            w * 0.9 + s * 0.11,
            fl - s * 0.38
          ],
          [
            w * 0.9 - s * 0.085,
            fl - s * 0.38
          ]
        ]);
        c.stroke();
        c.fill();
        break;
      case 5:
        c.strokeStyle = "rgba(235,228,255,.75)";
        c.lineWidth = ln * 0.8;
        for (const m of [
          0,
          1
        ]) {
          c.save();
          if (m) {
            c.translate(w, 0);
            c.scale(-1, 1);
          }
          c.beginPath();
          for (const a of [
            0.1,
            0.55,
            1,
            1.45
          ]) {
            c.moveTo(0, 0);
            c.lineTo(Math.cos(a) * s * 0.3, Math.sin(a) * s * 0.3);
          }
          for (const r of [
            0.12,
            0.21
          ]) for (const a of [
            0.1,
            0.55,
            1
          ]) {
            c.moveTo(Math.cos(a) * s * r, Math.sin(a) * s * r);
            c.quadraticCurveTo(Math.cos(a + 0.22) * s * r * 0.8, Math.sin(a + 0.22) * s * r * 0.8, Math.cos(a + 0.45) * s * r, Math.sin(a + 0.45) * s * r);
          }
          c.stroke();
          c.restore();
        }
        box(w * 0.08, fl - s * 0.17, s * 0.07, s * 0.17, "#efe8ff");
        sign(c, 0, w * 0.08 + s * 0.035, fl - s * 0.24, s * 0.05, {
          outline: false,
          color: "#8af0ff"
        });
        break;
      case "honor":
        c.fillStyle = "#b01f3c";
        c.strokeStyle = INK;
        c.lineWidth = ln * 1.6;
        for (const m of [
          0,
          1
        ]) {
          c.save();
          if (m) {
            c.translate(w, 0);
            c.scale(-1, 1);
          }
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(w * 0.2, 0);
          c.quadraticCurveTo(w * 0.18, h * 0.42, w * 0.03, h * 0.5);
          c.quadraticCurveTo(w * 0.09, h * 0.7, w * 0.07, fl);
          c.lineTo(0, fl);
          c.closePath();
          c.stroke();
          c.fill();
          c.fillStyle = BRASS;
          c.fillRect(0, h * 0.485, w * 0.05, s * 0.05);
          c.fillStyle = "#b01f3c";
          c.restore();
        }
        c.strokeStyle = BRASS;
        c.lineWidth = ln * 1.6;
        c.beginPath();
        c.moveTo(w / 2, 0);
        c.lineTo(w / 2, h * 0.07);
        c.moveTo(w / 2 - s * 0.22, h * 0.07);
        c.quadraticCurveTo(w / 2, h * 0.19, w / 2 + s * 0.22, h * 0.07);
        c.stroke();
        for (const x of [
          -0.22,
          -0.08,
          0.08,
          0.22
        ]) {
          c.fillStyle = "#fff6b8";
          c.beginPath();
          c.arc(w / 2 + s * x, h * (Math.abs(x) > 0.1 ? 0.055 : 0.105), s * 0.028, 0, TAU2);
          c.fill();
        }
        break;
      case "empty":
        box(w * 0.5 - s * 0.3, fl - s * 0.13, s * 0.6, s * 0.13, "#54407f", 3);
        box(w * 0.5 - s * 0.34, fl - s * 0.24, s * 0.05, s * 0.24, "#3a2a5e", 2);
        c.fillStyle = "#8d78bf";
        c.beginPath();
        c.roundRect(w * 0.5 - s * 0.27, fl - s * 0.19, s * 0.17, s * 0.08, 3);
        c.fill();
        c.fillStyle = "#6a539c";
        c.fillRect(w * 0.5 + s * 0.02, fl - s * 0.13, s * 0.27, s * 0.09);
        break;
      default:
        box(w * 0.06, fl - s * 0.16, s * 0.17, s * 0.16, "#8a5a38");
        c.fillStyle = `rgb(${light === "rainbow" ? "255,214,130" : light})`;
        c.beginPath();
        c.arc(w * 0.06 + s * 0.085, fl - s * 0.22, s * 0.06, Math.PI, 0);
        c.fill();
    }
  }
  function fixture(c, w, h, s, k) {
    const r = s * 0.105, x = w - r * 1.35, y = h * 0.84 - r * 0.9;
    c.fillStyle = BRASS;
    c.strokeStyle = INK;
    c.lineWidth = s * 0.035;
    c.beginPath();
    c.roundRect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4, r * 0.5);
    c.stroke();
    c.fill();
    c.fillStyle = "#fff7e0";
    c.beginPath();
    c.roundRect(x - r * 0.95, y - r * 0.95, r * 1.9, r * 1.9, r * 0.35);
    c.fill();
    sign(c, k, x, y, r * 0.72);
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/render/monsters.js
  var TAU3 = Math.PI * 2;
  var LINE = 0.045;
  function shape(c, fill, path) {
    c.beginPath();
    path();
    c.strokeStyle = INK;
    c.lineWidth = LINE * 2;
    c.stroke();
    c.fillStyle = fill;
    c.fill();
  }
  var ball = (c, fill, x, y, rx, ry = rx, rot = 0) => shape(c, fill, () => c.ellipse(x, y, rx, ry, rot, 0, TAU3));
  var spot = (c, fill, x, y, rx, ry = rx, rot = 0) => {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot, 0, TAU3);
    c.fill();
  };
  function limb(c, color, pts, w) {
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    if (pts.length > 4) c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
    else c.lineTo(pts[2], pts[3]);
    c.strokeStyle = INK;
    c.lineWidth = w + LINE * 2;
    c.stroke();
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  function eye(c, x, y, r, p, side = 0) {
    const { mood, look: look2 = 0, t: t2 = 0, seed = 0 } = p;
    if (mood > 0) {
      c.strokeStyle = INK;
      c.lineWidth = r * 0.5;
      c.lineCap = "round";
      c.beginPath();
      c.arc(x, y + r * 0.35, r * 0.72, Math.PI * 1.12, Math.PI * 1.88);
      c.stroke();
      return;
    }
    const blink = (t2 * 0.9 + seed * 1.7) % 3.6 < 0.12;
    c.fillStyle = "#fff";
    c.strokeStyle = INK;
    c.lineWidth = LINE * 1.5;
    c.beginPath();
    c.ellipse(x, y, r, blink ? r * 0.12 : r, 0, 0, TAU3);
    c.stroke();
    c.fill();
    if (!blink) {
      spot(c, INK, x + look2 * r * 0.35, y + r * 0.08, r * 0.52);
      spot(c, "#fff", x + look2 * r * 0.35 - r * 0.18, y - r * 0.14, r * 0.18);
    }
    if (mood < 0) {
      c.strokeStyle = INK;
      c.lineWidth = r * 0.55;
      c.lineCap = "round";
      const s = side || (x < 0 ? -1 : 1);
      c.beginPath();
      c.moveTo(x + s * r * 1.05, y - r * 1.25);
      c.lineTo(x - s * r * 0.85, y - r * 0.55);
      c.stroke();
    }
  }
  function mouth(c, x, y, w, p, { teeth = 0, tongue = "#ff7a9a" } = {}) {
    c.lineCap = "round";
    c.lineJoin = "round";
    if (p.mood > 0) {
      c.beginPath();
      c.moveTo(x - w, y);
      c.quadraticCurveTo(x, y + w * 0.25, x + w, y);
      c.bezierCurveTo(x + w * 0.9, y + w * 1.35, x - w * 0.9, y + w * 1.35, x - w, y);
      c.closePath();
      c.strokeStyle = INK;
      c.lineWidth = LINE * 1.6;
      c.stroke();
      c.fillStyle = "#5c1030";
      c.fill();
      c.save();
      c.clip();
      spot(c, tongue, x, y + w * 1.05, w * 0.55, w * 0.45);
      c.restore();
      if (teeth) {
        c.fillStyle = "#fff";
        for (const s of teeth > 1 ? [
          -1,
          1
        ] : [
          1
        ]) {
          c.beginPath();
          c.moveTo(x + s * w * 0.62, y + w * 0.08);
          c.lineTo(x + s * w * 0.42, y + w * 0.42);
          c.lineTo(x + s * w * 0.22, y + w * 0.14);
          c.fill();
        }
      }
    } else if (p.mood < 0) {
      c.beginPath();
      c.moveTo(x - w * 0.95, y + w * 0.85);
      c.quadraticCurveTo(x, y - w * 0.35, x + w * 0.95, y + w * 0.85);
      c.quadraticCurveTo(x, y + w * 0.6, x - w * 0.95, y + w * 0.85);
      c.closePath();
      c.strokeStyle = INK;
      c.lineWidth = LINE * 1.8;
      c.stroke();
      c.fillStyle = "#fff";
      c.fill();
      c.lineWidth = LINE * 0.7;
      c.beginPath();
      for (const k of [
        -0.4,
        0,
        0.4
      ]) {
        c.moveTo(x + k * w, y + w * 0.2);
        c.lineTo(x + k * w, y + w * 0.72);
      }
      c.stroke();
    } else {
      c.strokeStyle = INK;
      c.lineWidth = LINE * 1.7;
      c.beginPath();
      c.moveTo(x - w * 0.45, y + w * 0.3);
      c.quadraticCurveTo(x, y + w * 0.5, x + w * 0.45, y + w * 0.3);
      c.stroke();
      if (teeth) {
        c.fillStyle = "#fff";
        c.lineWidth = LINE;
        for (const s of teeth > 1 ? [
          -1,
          1
        ] : [
          1
        ]) {
          c.beginPath();
          c.moveTo(x + s * w * 0.4, y + w * 0.32);
          c.lineTo(x + s * w * 0.28, y + w * 0.75);
          c.lineTo(x + s * w * 0.1, y + w * 0.38);
          c.closePath();
          c.stroke();
          c.fill();
        }
      }
    }
  }
  var blush = (c, x1, x2, y, r, p) => {
    if (p.mood > 0) {
      spot(c, "rgba(255,90,120,.55)", x1, y, r * 1.2, r * 0.75);
      spot(c, "rgba(255,90,120,.55)", x2, y, r * 1.2, r * 0.75);
    }
  };
  var armY = (p) => p.mood > 0 ? -0.28 + Math.sin(p.t * 11 + p.seed) * 0.07 : 0.1 + Math.sin(p.t * 2 + p.seed) * 0.02;
  var BODY = [
    // Glutz: a walking flame with a pot belly
    (c, p) => {
      const a = AURA[0], f = Math.sin(p.t * 9 + p.seed) * 0.05, f2 = Math.sin(p.t * 13 + p.seed * 2) * 0.04;
      limb(c, a.dark, [
        -0.16,
        -0.12,
        -0.2,
        -0.02
      ], 0.13);
      limb(c, a.dark, [
        0.16,
        -0.12,
        0.2,
        -0.02
      ], 0.13);
      limb(c, a.main, [
        -0.32,
        -0.36,
        -0.48,
        -0.36 + armY(p)
      ], 0.1);
      limb(c, a.main, [
        0.32,
        -0.36,
        0.48,
        -0.36 + armY(p)
      ], 0.1);
      shape(c, a.main, () => {
        c.moveTo(0.02 + f, -1.06);
        c.bezierCurveTo(0.12, -0.86, 0.2, -0.86, 0.3 + f2, -0.95);
        c.bezierCurveTo(0.28, -0.76, 0.42, -0.6, 0.42, -0.38);
        c.bezierCurveTo(0.42, -0.14, 0.24, -0.06, 0, -0.06);
        c.bezierCurveTo(-0.24, -0.06, -0.42, -0.14, -0.42, -0.38);
        c.bezierCurveTo(-0.42, -0.62, -0.26, -0.72, -0.28 + f2, -0.9);
        c.bezierCurveTo(-0.14, -0.84, -0.06, -0.88, 0.02 + f, -1.06);
      });
      c.fillStyle = a.light;
      c.beginPath();
      c.moveTo(0.03 + f * 0.6, -0.92);
      c.bezierCurveTo(0.1, -0.74, 0.28, -0.66, 0.3, -0.42);
      c.bezierCurveTo(0.3, -0.12, -0.3, -0.12, -0.3, -0.42);
      c.bezierCurveTo(-0.3, -0.62, -0.08, -0.7, 0.03 + f * 0.6, -0.92);
      c.fill();
      eye(c, -0.13, -0.5, 0.105, p);
      eye(c, 0.13, -0.5, 0.105, p);
      blush(c, -0.27, 0.27, -0.38, 0.05, p);
      mouth(c, 0, -0.34, 0.14, p, {
        teeth: 1
      });
    },
    // Dröhni: a boom box on legs with two horn ears
    (c, p) => {
      const a = AURA[1], b = Math.max(0, Math.sin(p.t * 8 + p.seed)) * 0.04;
      limb(c, a.dark, [
        -0.17,
        -0.14,
        -0.19,
        -0.02
      ], 0.13);
      limb(c, a.dark, [
        0.17,
        -0.14,
        0.19,
        -0.02
      ], 0.13);
      for (const s of [
        -1,
        1
      ]) {
        shape(c, "#ffd34d", () => {
          c.moveTo(s * 0.24, -0.78);
          c.lineTo(s * (0.5 + b), -1.04 - b);
          c.quadraticCurveTo(s * (0.62 + b), -0.84, s * (0.56 + b), -0.62);
          c.lineTo(s * 0.3, -0.62);
          c.closePath();
        });
        ball(c, "#a8641c", s * (0.545 + b), -0.83, 0.05, 0.2, s * -0.14);
        limb(c, a.main, [
          s * 0.36,
          -0.36,
          s * 0.5,
          -0.36 + armY(p)
        ], 0.1);
      }
      shape(c, a.main, () => c.roundRect(-0.39, -0.88, 0.78, 0.8, 0.2));
      c.fillStyle = a.dark;
      c.beginPath();
      c.roundRect(-0.39, -0.36, 0.78, 0.28, [
        0,
        0,
        0.2,
        0.2
      ]);
      c.fill();
      for (const s of [
        -1,
        1
      ]) {
        ball(c, "#4a1040", s * 0.2, -0.235, 0.105 + b * 0.5);
        spot(c, a.light, s * 0.2, -0.235, 0.045 + b * 0.5);
      }
      eye(c, -0.16, -0.66, 0.12, p);
      eye(c, 0.16, -0.66, 0.12, p);
      blush(c, -0.29, 0.29, -0.52, 0.045, p);
      mouth(c, 0, -0.5, 0.13, p, {
        teeth: 2
      });
    },
    // Frostel: a shaggy yeti with an icicle beard and a scarf
    (c, p) => {
      const a = AURA[2];
      ball(c, a.main, -0.18, -0.05, 0.14, 0.075);
      ball(c, a.main, 0.18, -0.05, 0.14, 0.075);
      limb(c, a.light, [
        -0.34,
        -0.4,
        -0.52,
        -0.38 + armY(p)
      ], 0.15);
      limb(c, a.light, [
        0.34,
        -0.4,
        0.52,
        -0.38 + armY(p)
      ], 0.15);
      for (const s of [
        -1,
        1
      ]) shape(c, a.dark, () => {
        c.moveTo(s * 0.2, -0.86);
        c.quadraticCurveTo(s * 0.36, -0.92, s * 0.36, -1.08);
        c.quadraticCurveTo(s * 0.12, -1.04, s * 0.08, -0.9);
        c.closePath();
      });
      shape(c, a.light, () => {
        c.moveTo(-0.4, -0.12);
        const n = 11;
        for (let i = 0; i <= n; i++) {
          const an = Math.PI + i * Math.PI / n;
          c.lineTo(Math.cos(an) * 0.44, -0.44 + Math.sin(an) * 0.5);
          if (i < n) {
            const m = an + Math.PI / n / 2;
            c.lineTo(Math.cos(m) * 0.385, -0.44 + Math.sin(m) * 0.44);
          }
        }
        c.lineTo(0.4, -0.12);
        c.lineTo(0.27, -0.18);
        c.lineTo(0.18, -0.02);
        c.lineTo(0.06, -0.16);
        c.lineTo(-0.06, -0.01);
        c.lineTo(-0.16, -0.16);
        c.lineTo(-0.28, -0.03);
        c.closePath();
      });
      shape(c, a.main, () => c.ellipse(0, -0.58, 0.28, 0.21, 0, 0, TAU3));
      eye(c, -0.12, -0.62, 0.095, p);
      eye(c, 0.12, -0.62, 0.095, p);
      blush(c, -0.23, 0.23, -0.5, 0.045, p);
      mouth(c, 0, -0.51, 0.1, p, {
        teeth: 2
      });
      shape(c, "#e23b4e", () => c.roundRect(-0.36, -0.34, 0.72, 0.13, 0.06));
      shape(c, "#e23b4e", () => c.roundRect(0.13, -0.28, 0.14, 0.25, 0.04));
      c.fillStyle = "#fff";
      c.fillRect(-0.22, -0.34, 0.07, 0.13);
      c.fillRect(0, -0.34, 0.07, 0.13);
      c.fillRect(0.13, -0.13, 0.14, 0.05);
    },
    // Muffel: a sagging heap of swamp with stalk eyes and flies
    (c, p) => {
      const a = AURA[3], w = Math.sin(p.t * 3 + p.seed) * 0.025;
      limb(c, a.main, [
        -0.17,
        -0.5,
        -0.24,
        -0.78,
        -0.21 + w,
        -0.86
      ], 0.1);
      limb(c, a.main, [
        0.15,
        -0.5,
        0.24,
        -0.74,
        0.22 - w,
        -0.76
      ], 0.1);
      shape(c, a.main, () => {
        c.moveTo(-0.52, 0);
        c.bezierCurveTo(-0.6, -0.2, -0.42, -0.26, -0.4, -0.4);
        c.bezierCurveTo(-0.36, -0.66 + w, 0.32, -0.7 - w, 0.38, -0.42);
        c.bezierCurveTo(0.42, -0.26, 0.6, -0.2, 0.52, 0);
        c.closePath();
      });
      c.fillStyle = a.dark;
      c.beginPath();
      c.moveTo(-0.52, 0);
      c.quadraticCurveTo(-0.5, -0.14, -0.34, -0.1);
      c.quadraticCurveTo(-0.2, 0, -0.06, -0.1);
      c.quadraticCurveTo(0.1, -0.18, 0.2, -0.07);
      c.quadraticCurveTo(0.42, -0.14, 0.52, 0);
      c.closePath();
      c.fill();
      spot(c, a.light, -0.2, -0.46, 0.07, 0.045, -0.5);
      spot(c, a.dark, 0.28, -0.3, 0.05);
      spot(c, a.dark, -0.36, -0.22, 0.035);
      eye(c, -0.21 + w, -0.88, 0.13, p, -1);
      eye(c, 0.22 - w, -0.77, 0.1, p, 1);
      blush(c, -0.26, 0.26, -0.3, 0.05, p);
      mouth(c, 0, -0.34, 0.19, p, {
        teeth: 1
      });
      for (let i = 0; i < 2; i++) {
        const an = p.t * (2.6 + i) + i * 3 + p.seed;
        spot(c, INK, Math.cos(an) * 0.48, -0.72 + Math.sin(an * 1.7) * 0.22, 0.028);
      }
    },
    // Funzel: a deep-sea lamp fish standing upright, one eye, lantern on a rod
    (c, p) => {
      const a = AURA[4], w = Math.sin(p.t * 2.4 + p.seed) * 0.05;
      for (const s of [
        -1,
        1
      ]) shape(c, a.dark, () => {
        c.moveTo(s * 0.1, -0.12);
        c.lineTo(s * 0.32, 0);
        c.lineTo(s * 0.02, 0);
        c.closePath();
      });
      for (const s of [
        -1,
        1
      ]) shape(c, a.dark, () => {
        const y = -0.36 + armY(p) * 0.9;
        c.moveTo(s * 0.34, -0.44);
        c.quadraticCurveTo(s * 0.62, y - 0.12, s * 0.58, y + 0.1);
        c.quadraticCurveTo(s * 0.44, y + 0.06, s * 0.34, -0.26);
        c.closePath();
      });
      limb(c, a.dark, [
        0,
        -0.76,
        0.02,
        -1,
        0.2 + w,
        -0.98
      ], 0.045);
      const g = c.createRadialGradient(0.24 + w, -0.92, 0, 0.24 + w, -0.92, 0.34);
      g.addColorStop(0, "rgba(255,250,190,.95)");
      g.addColorStop(1, "rgba(255,230,120,0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(0.24 + w, -0.92, 0.34, 0, TAU3);
      c.fill();
      ball(c, "#fffbd0", 0.24 + w, -0.92, 0.095);
      shape(c, a.main, () => {
        c.moveTo(0, -0.82);
        c.bezierCurveTo(0.34, -0.82, 0.44, -0.52, 0.42, -0.34);
        c.bezierCurveTo(0.38, -0.02, -0.38, -0.02, -0.42, -0.34);
        c.bezierCurveTo(-0.44, -0.52, -0.34, -0.82, 0, -0.82);
      });
      shape(c, a.light, () => {
        c.moveTo(-0.36, -0.3);
        c.quadraticCurveTo(0, -0.42, 0.36, -0.3);
        c.quadraticCurveTo(0.3, -0.07, 0, -0.07);
        c.quadraticCurveTo(-0.3, -0.07, -0.36, -0.3);
      });
      eye(c, 0, -0.56, 0.17, p, 1);
      blush(c, -0.29, 0.29, -0.42, 0.05, p);
      c.fillStyle = "#fff";
      c.strokeStyle = INK;
      c.lineWidth = LINE;
      if (p.mood <= 0) for (const x of [
        -0.22,
        -0.07,
        0.08,
        0.22
      ]) {
        c.beginPath();
        c.moveTo(x - 0.05, -0.325);
        c.lineTo(x, -0.43);
        c.lineTo(x + 0.05, -0.325);
        c.closePath();
        c.stroke();
        c.fill();
      }
      else mouth(c, 0, -0.32, 0.2, p, {
        teeth: 2
      });
    },
    // Spuki: a floating bed sheet
    (c, p) => {
      const a = AURA[5], h = Math.sin(p.t * 2.6 + p.seed) * 0.04 - 0.08;
      spot(c, "rgba(43,18,48,.25)", 0, 0, 0.3, 0.05);
      c.save();
      c.translate(0, h);
      const wv = (i) => Math.sin(p.t * 5 + i * 2 + p.seed) * 0.03;
      for (const s of [
        -1,
        1
      ]) shape(c, a.light, () => {
        const y = -0.42 + armY(p);
        c.moveTo(s * 0.3, -0.54);
        c.quadraticCurveTo(s * 0.52, y - 0.12, s * 0.56, y);
        c.quadraticCurveTo(s * 0.48, y + 0.12, s * 0.3, -0.34);
        c.closePath();
      });
      shape(c, a.light, () => {
        c.moveTo(-0.38, -0.06 + wv(0));
        c.lineTo(-0.38, -0.6);
        c.bezierCurveTo(-0.38, -1.08, 0.38, -1.08, 0.38, -0.6);
        c.lineTo(0.38, -0.06 + wv(4));
        c.quadraticCurveTo(0.28, -0.2, 0.19, -0.05 + wv(3));
        c.quadraticCurveTo(0.1, -0.2, 0, -0.05 + wv(2));
        c.quadraticCurveTo(-0.1, -0.2, -0.19, -0.05 + wv(1));
        c.quadraticCurveTo(-0.28, -0.2, -0.38, -0.06 + wv(0));
      });
      c.fillStyle = a.main;
      c.beginPath();
      c.moveTo(0.38, -0.6);
      c.lineTo(0.38, -0.1);
      c.quadraticCurveTo(0.3, -0.2, 0.22, -0.12);
      c.quadraticCurveTo(0.34, -0.5, 0.16, -0.9);
      c.quadraticCurveTo(0.38, -0.82, 0.38, -0.6);
      c.fill();
      eye(c, -0.14, -0.62, 0.11, p);
      eye(c, 0.13, -0.62, 0.11, p);
      blush(c, -0.26, 0.24, -0.47, 0.05, p);
      mouth(c, 0, -0.46, 0.13, p);
      c.restore();
    }
  ];
  function sleeper(c, p) {
    const br = Math.sin(p.t * 1.6 + p.seed) * 0.025, f = "#a9774f", d = "#7d5438";
    shape(c, "#eadcff", () => c.roundRect(-0.5, -0.2, 1, 0.2, 0.1));
    shape(c, f, () => {
      c.moveTo(-0.44, -0.08);
      c.bezierCurveTo(-0.5, -0.62 - br, 0.5, -0.62 - br, 0.44, -0.08);
      c.closePath();
    });
    ball(c, f, -0.12, -0.42 - br, 0.3, 0.27);
    spot(c, "#e8c9a0", -0.12, -0.38 - br, 0.21, 0.17);
    if (p.mood < 0) {
      eye(c, -0.21, -0.43 - br, 0.08, p, -1);
      eye(c, -0.03, -0.43 - br, 0.08, p, 1);
    } else {
      c.strokeStyle = INK;
      c.lineWidth = LINE * 1.5;
      c.lineCap = "round";
      for (const x of [
        -0.21,
        -0.03
      ]) {
        c.beginPath();
        c.arc(x, -0.45 - br, 0.06, 0.15 * Math.PI, 0.85 * Math.PI);
        c.stroke();
        spot(c, d, x, -0.41 - br, 0.075, 0.05, x < -0.1 ? 0.5 : -0.5);
      }
      for (const x of [
        -0.21,
        -0.03
      ]) {
        c.beginPath();
        c.arc(x, -0.46 - br, 0.06, 0.15 * Math.PI, 0.85 * Math.PI);
        c.stroke();
      }
    }
    spot(c, INK, -0.12, -0.35 - br, 0.045, 0.03);
    if (p.mood < 0) mouth(c, -0.12, -0.33 - br, 0.09, p);
    else spot(c, "#5c1030", -0.12, -0.27 - br, 0.035 + br, 0.045 + br);
    shape(c, "#4d6fd0", () => {
      c.moveTo(-0.38, -0.55 - br);
      c.quadraticCurveTo(-0.12, -0.92 - br, 0.16, -0.52 - br);
      c.quadraticCurveTo(0.38, -0.7 - br, 0.42, -0.46 - br);
      c.quadraticCurveTo(0.2, -0.98 - br, -0.1, -0.86 - br);
      c.quadraticCurveTo(-0.34, -0.78 - br, -0.38, -0.55 - br);
    });
    ball(c, "#fff", 0.42, -0.43 - br, 0.065);
    limb(c, d, [
      0.2,
      -0.16,
      0.3,
      -0.08
    ], 0.12);
    if (p.mood >= 0) {
      c.fillStyle = "#fff";
      c.strokeStyle = INK;
      c.lineWidth = LINE;
      c.lineJoin = "round";
      for (let i = 0; i < 2; i++) {
        const k = (p.t * 0.45 + i * 0.5 + p.seed) % 1, s = 0.07 + k * 0.06, x = 0.1 + k * 0.24, y = -0.62 - k * 0.34;
        c.globalAlpha = 1 - k * k;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + s, y);
        c.lineTo(x, y + s);
        c.lineTo(x + s, y + s);
        c.lineWidth = 0.1;
        c.strokeStyle = INK;
        c.stroke();
        c.lineWidth = 0.045;
        c.strokeStyle = "#fff";
        c.stroke();
        c.globalAlpha = 1;
      }
    }
  }
  function guide(c, p) {
    const cols3 = [
      "#ff7a2f",
      "#ffd23f",
      "#8fc93a",
      "#5cc8f2",
      "#b69cff"
    ], w = Math.sin(p.t * 6) * 0.05;
    limb(c, "#ff9a3c", [
      -0.1,
      -0.16,
      -0.12,
      0
    ], 0.05);
    limb(c, "#ff9a3c", [
      0.1,
      -0.16,
      0.12,
      0
    ], 0.05);
    cols3.forEach((k, i) => shape(c, k, () => {
      c.moveTo(-0.2, -0.3);
      c.quadraticCurveTo(-0.6 - i * 0.02, -0.2 - i * 0.16, -0.56 + i * 0.05, -0.36 - i * 0.14);
      c.quadraticCurveTo(-0.4, -0.4 - i * 0.08, -0.16, -0.42);
      c.closePath();
    }));
    shape(c, "#2fb8a6", () => c.ellipse(0, -0.44, 0.33, 0.38, 0, 0, TAU3));
    spot(c, "#d8fff2", 0, -0.34, 0.2, 0.23);
    limb(c, "#8a5a38", [
      0.34,
      -0.2,
      0.46,
      -1.02
    ], 0.04);
    shape(c, "#ff4d6e", () => {
      c.moveTo(0.46, -1.02);
      c.quadraticCurveTo(0.6, -1.06 + w, 0.74, -0.98 + w);
      c.lineTo(0.72, -0.78 + w);
      c.quadraticCurveTo(0.58, -0.84 + w, 0.43, -0.8);
      c.closePath();
    });
    limb(c, "#1f8a7c", [
      0.26,
      -0.42,
      0.38,
      -0.44
    ], 0.1);
    eye(c, -0.1, -0.57, 0.1, p);
    eye(c, 0.12, -0.57, 0.1, p);
    shape(c, "#ffb03c", () => {
      c.moveTo(-0.08, -0.46);
      c.quadraticCurveTo(0.02, -0.52, 0.12, -0.46);
      c.lineTo(0.02, -0.33);
      c.closePath();
    });
    shape(c, "#e23b4e", () => {
      c.moveTo(-0.24, -0.76);
      c.quadraticCurveTo(-0.02, -1.08, 0.24, -0.78);
      c.lineTo(0.38, -0.76);
      c.lineTo(0.2, -0.72);
      c.lineTo(-0.23, -0.71);
      c.closePath();
    });
  }
  function diva(c, p) {
    for (let i = 0; i < 9; i++) {
      const k = i / 8, an = Math.PI * (0.06 + k * 0.88);
      ball(c, i % 2 ? "#ff8ad0" : "#ffb8e4", Math.cos(an) * 0.4, -0.3 + Math.sin(an) * 0.13, 0.075);
    }
    if (p.mood <= 0) return;
  }
  var HONOR_BODY = [
    // Graf Gähn: a vampire who is always tired
    (c, p) => {
      const y = Math.sin(p.t * 1.2) * 0.012, yawn = p.mood === 0 ? Math.max(0, Math.sin(p.t * 0.8)) : 0;
      shape(c, "#3a0d28", () => {
        c.moveTo(-0.3, -0.82);
        c.quadraticCurveTo(-0.72, -0.5, -0.86, 0);
        c.lineTo(0.86, 0);
        c.quadraticCurveTo(0.72, -0.5, 0.3, -0.82);
        c.closePath();
      });
      c.fillStyle = "#d8203e";
      c.beginPath();
      c.moveTo(-0.28, -0.7);
      c.quadraticCurveTo(-0.6, -0.4, -0.7, -0.04);
      c.lineTo(0.7, -0.04);
      c.quadraticCurveTo(0.6, -0.4, 0.28, -0.7);
      c.closePath();
      c.fill();
      shape(c, "#2b2338", () => c.roundRect(-0.36, -0.5, 0.72, 0.5, 0.14));
      c.fillStyle = "#fff";
      c.beginPath();
      c.moveTo(-0.13, -0.5);
      c.lineTo(0.13, -0.5);
      c.lineTo(0, -0.14);
      c.closePath();
      c.fill();
      for (const s of [
        -1,
        1
      ]) shape(c, "#cfc3e8", () => {
        c.moveTo(s * 0.32, -0.86);
        c.lineTo(s * 0.52, -1.02);
        c.lineTo(s * 0.36, -0.66);
        c.closePath();
      });
      ball(c, "#e2d8f6", 0, -0.78 + y, 0.37, 0.33);
      shape(c, "#2b1a3a", () => {
        c.moveTo(-0.38, -0.84 + y);
        c.bezierCurveTo(-0.4, -1.26 + y, 0.4, -1.26 + y, 0.38, -0.84 + y);
        c.quadraticCurveTo(0.2, -0.96 + y, 0, -0.84 + y);
        c.quadraticCurveTo(-0.2, -0.96 + y, -0.38, -0.84 + y);
      });
      eye(c, -0.15, -0.77 + y, 0.09, p);
      eye(c, 0.15, -0.77 + y, 0.09, p);
      if (p.mood === 0) {
        c.fillStyle = "#b7a6d8";
        c.beginPath();
        c.arc(-0.15, -0.77 + y, 0.095, Math.PI, 0);
        c.arc(0.15, -0.77 + y, 0.095, Math.PI, 0);
        c.fill();
      }
      if (yawn > 0.2) {
        ball(c, "#5c1030", 0, -0.57 + y, 0.09, 0.1 * yawn);
        c.fillStyle = "#fff";
        for (const s of [
          -1,
          1
        ]) {
          c.beginPath();
          c.moveTo(s * 0.06, -0.64 + y);
          c.lineTo(s * 0.045, -0.56 + y);
          c.lineTo(s * 0.02, -0.64 + y);
          c.fill();
        }
      } else mouth(c, 0, -0.63 + y, 0.13, p, {
        teeth: 2
      });
      shape(c, "#d8203e", () => {
        c.moveTo(0, -0.42);
        c.lineTo(-0.13, -0.5);
        c.lineTo(-0.13, -0.34);
        c.closePath();
        c.moveTo(0, -0.42);
        c.lineTo(0.13, -0.5);
        c.lineTo(0.13, -0.34);
        c.closePath();
      });
    },
    // Lady Lawine: an elegant snow giantess
    (c, p) => {
      shape(c, "#8fd8f2", () => {
        c.moveTo(-0.2, -0.7);
        c.bezierCurveTo(-0.5, -0.4, -0.86, -0.3, -0.84, 0);
        c.lineTo(0.84, 0);
        c.bezierCurveTo(0.86, -0.3, 0.5, -0.4, 0.2, -0.7);
        c.closePath();
      });
      for (let i = 0; i < 7; i++) ball(c, "#fff", -0.72 + i * 0.24, -0.04, 0.13, 0.08);
      limb(c, "#eafaff", [
        -0.3,
        -0.52,
        -0.6,
        -0.5 + armY(p) * 0.6
      ], 0.14);
      limb(c, "#eafaff", [
        0.3,
        -0.52,
        0.6,
        -0.5 + armY(p) * 0.6
      ], 0.14);
      for (const s of [
        -1,
        1
      ]) ball(c, "#fff", s * 0.4, -0.7, 0.13, 0.22, s * 0.3);
      ball(c, "#eafaff", 0, -0.76, 0.38, 0.33);
      shape(c, "#ffd34d", () => {
        c.moveTo(-0.24, -1);
        for (let i = 0; i < 4; i++) {
          c.lineTo(-0.18 + i * 0.12, -1.24 + (i % 2 ? 0.05 : 0));
          c.lineTo(-0.12 + i * 0.12, -1.04);
        }
        c.lineTo(0.24, -1);
        c.closePath();
      });
      eye(c, -0.14, -0.76, 0.095, p);
      eye(c, 0.14, -0.76, 0.095, p);
      blush(c, -0.27, 0.27, -0.64, 0.05, {
        mood: 1
      });
      mouth(c, 0, -0.62, 0.12, p);
      shape(c, "#e64fa8", () => c.roundRect(-0.28, -0.48, 0.56, 0.1, 0.05));
    },
    // Don Magma: a rock boss with a moustache
    (c, p) => {
      const g = 0.6 + Math.sin(p.t * 3) * 0.3;
      limb(c, "#5a4048", [
        -0.52,
        -0.5,
        -0.78,
        -0.4 + armY(p)
      ], 0.2);
      limb(c, "#5a4048", [
        0.52,
        -0.5,
        0.78,
        -0.4 + armY(p)
      ], 0.2);
      shape(c, "#5a4048", () => {
        c.moveTo(-0.62, 0);
        c.lineTo(-0.7, -0.4);
        c.lineTo(-0.5, -0.82);
        c.lineTo(-0.2, -0.98);
        c.lineTo(0.16, -1);
        c.lineTo(0.5, -0.84);
        c.lineTo(0.7, -0.42);
        c.lineTo(0.62, 0);
        c.closePath();
      });
      c.strokeStyle = `rgba(255,${140 + g * 80},50,1)`;
      c.lineWidth = 0.05;
      c.beginPath();
      c.moveTo(-0.5, -0.1);
      c.lineTo(-0.34, -0.26);
      c.lineTo(-0.4, -0.4);
      c.moveTo(0.5, -0.08);
      c.lineTo(0.36, -0.2);
      c.lineTo(0.46, -0.36);
      c.moveTo(-0.08, -0.04);
      c.lineTo(0.02, -0.18);
      c.stroke();
      shape(c, "#2b2338", () => {
        c.moveTo(-0.44, -0.86);
        c.lineTo(0.44, -0.86);
        c.lineTo(0.3, -0.92);
        c.lineTo(0.26, -1.16);
        c.lineTo(-0.26, -1.16);
        c.lineTo(-0.3, -0.92);
        c.closePath();
      });
      c.fillStyle = "#ff7a2f";
      c.fillRect(-0.27, -0.98, 0.54, 0.07);
      eye(c, -0.18, -0.68, 0.1, p);
      eye(c, 0.18, -0.68, 0.1, p);
      mouth(c, 0, -0.46, 0.17, p, {
        teeth: 2
      });
      shape(c, "#2b1a1a", () => {
        c.moveTo(0, -0.54);
        c.quadraticCurveTo(-0.16, -0.62, -0.36, -0.46);
        c.quadraticCurveTo(-0.16, -0.44, 0, -0.47);
        c.quadraticCurveTo(0.16, -0.44, 0.36, -0.46);
        c.quadraticCurveTo(0.16, -0.62, 0, -0.54);
      });
    },
    // Käpt'n Krake
    (c, p) => {
      for (let i = 0; i < 6; i++) {
        const s = i < 3 ? -1 : 1, k = i % 3, w = Math.sin(p.t * 3 + i) * 0.05;
        limb(c, "#d8587a", [
          s * (0.14 + k * 0.1),
          -0.3,
          s * (0.3 + k * 0.2),
          0.02,
          s * (0.42 + k * 0.2),
          -0.12 - k * 0.09 + w + (p.mood > 0 ? -0.1 : 0)
        ], 0.13);
      }
      shape(c, "#f0708e", () => {
        c.moveTo(-0.38, -0.2);
        c.bezierCurveTo(-0.66, -1.1, 0.66, -1.1, 0.38, -0.2);
        c.quadraticCurveTo(0, -0.02, -0.38, -0.2);
      });
      spot(c, "#ffb0c0", -0.24, -0.72, 0.06);
      spot(c, "#ffb0c0", 0.3, -0.62, 0.045);
      eye(c, -0.16, -0.52, 0.115, p);
      eye(c, 0.16, -0.52, 0.115, p);
      mouth(c, 0, -0.35, 0.14, p);
      shape(c, "#fff", () => {
        c.moveTo(-0.36, -0.86);
        c.bezierCurveTo(-0.5, -1.18, 0.5, -1.18, 0.36, -0.86);
        c.closePath();
      });
      shape(c, "#22417f", () => c.roundRect(-0.36, -0.9, 0.72, 0.11, 0.04));
      spot(c, "#ffd34d", 0, -0.98, 0.07);
    },
    // Zorp the Great: a three-eyed visitor under a glass dome
    (c, p) => {
      shape(c, "#c7ccdf", () => {
        c.moveTo(-0.8, -0.12);
        c.quadraticCurveTo(0, -0.42, 0.8, -0.12);
        c.quadraticCurveTo(0, 0.1, -0.8, -0.12);
      });
      for (let i = 0; i < 5; i++) spot(c, Math.floor(p.t * 2 + i) % 2 ? "#ffd34d" : "#ff5ac8", -0.52 + i * 0.26, -0.13 + Math.abs(i - 2) * -0.012, 0.045);
      shape(c, "#5fd6a0", () => {
        c.moveTo(-0.34, -0.24);
        c.bezierCurveTo(-0.56, -1, 0.56, -1, 0.34, -0.24);
        c.closePath();
      });
      for (const s of [
        -1,
        1
      ]) {
        limb(c, "#5fd6a0", [
          s * 0.16,
          -0.76,
          s * 0.26,
          -1
        ], 0.04);
        ball(c, "#ff5ac8", s * 0.27, -1.02, 0.055);
      }
      eye(c, -0.22, -0.52, 0.09, p, -1);
      eye(c, 0, -0.62, 0.105, p, 1);
      eye(c, 0.22, -0.52, 0.09, p, 1);
      mouth(c, 0, -0.42, 0.13, p, {
        teeth: 2
      });
      c.strokeStyle = "rgba(220,245,255,.9)";
      c.lineWidth = 0.035;
      c.beginPath();
      c.moveTo(-0.52, -0.2);
      c.bezierCurveTo(-0.72, -1.34, 0.72, -1.34, 0.52, -0.2);
      c.stroke();
      c.fillStyle = "rgba(200,240,255,.16)";
      c.fill();
      c.strokeStyle = "rgba(255,255,255,.8)";
      c.lineWidth = 0.05;
      c.beginPath();
      c.arc(-0.14, -0.66, 0.36, Math.PI * 1.05, Math.PI * 1.35);
      c.stroke();
    }
  ];
  var BAGS = [
    "#a8683a",
    "#c8404f",
    "#3f8f86",
    "#d99a2b"
  ];
  function suitcase(c, color) {
    c.strokeStyle = INK;
    c.lineWidth = 0.05;
    c.beginPath();
    c.arc(0.44, -0.27, 0.07, Math.PI, 0);
    c.stroke();
    shape(c, color, () => c.roundRect(0.26, -0.26, 0.36, 0.26, 0.05));
    c.fillStyle = "rgba(255,255,255,.35)";
    c.fillRect(0.32, -0.26, 0.05, 0.26);
    c.fillRect(0.51, -0.26, 0.05, 0.26);
  }
  function guest2(c, g, x, y, size, pose = {}) {
    const p = {
      mood: 0,
      t: 0,
      look: 0,
      seed: (g.id || 1) * 1.37 % 7,
      ...pose
    };
    const sq = p.squash || 0;
    const breathe = Math.sin(p.t * 2.2 + p.seed) * 0.012;
    const hop = p.mood > 0 ? Math.abs(Math.sin(p.t * 5.5 + p.seed)) * 0.055 : 0;
    const shiver = p.mood < 0 ? Math.sin(p.t * 38) * 0.012 : 0;
    c.save();
    c.translate(x + shiver * size, y - hop * size);
    c.scale(size * (1 + sq * 0.5 - breathe), size * (1 - sq + breathe));
    c.lineJoin = "round";
    c.lineCap = "round";
    if (g.trait === "honor") HONOR_BODY[g.look % HONOR_BODY.length](c, p);
    else if (g.trait === "sleeper") sleeper(c, p);
    else if (g.trait === "guide") guide(c, p);
    else if (g.trait === "twin") {
      for (const s of [
        -1,
        1
      ]) {
        c.save();
        c.translate(s * 0.25, s > 0 ? 0 : -0.05);
        c.scale(0.64, 0.64);
        BODY[g.look](c, {
          ...p,
          seed: p.seed + s
        });
        c.restore();
      }
    } else {
      BODY[g.look](c, p);
      if (g.trait === "moody") diva(c, p);
    }
    if (p.bag) suitcase(c, BAGS[(g.id || 0) % BAGS.length]);
    if (p.mood < 0) {
      c.strokeStyle = "rgba(255,77,94,.95)";
      c.lineWidth = 0.06;
      c.save();
      c.translate(0.36, -0.92);
      c.scale(0.5, 0.5);
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = i * TAU3 / 4 + 0.4;
        c.moveTo(Math.cos(a) * 0.1, Math.sin(a) * 0.1);
        c.quadraticCurveTo(Math.cos(a + 0.5) * 0.2, Math.sin(a + 0.5) * 0.2, Math.cos(a) * 0.3, Math.sin(a) * 0.3);
      }
      c.lineWidth = 0.13;
      c.stroke();
      c.restore();
    }
    c.restore();
  }
  function porter(c, x, y, size, outfitKey = "std", pose = {}) {
    const o = SKIN_OUTFIT[outfitKey] || SKIN_OUTFIT.std;
    const p = {
      mood: 0,
      t: 0,
      look: 0,
      seed: 1,
      ...pose
    };
    const fur = "#7b5bd6", furD = "#5a3fae", furL = "#b9a2ff";
    const hop = p.mood > 0 ? Math.abs(Math.sin(p.t * 6)) * 0.06 : 0, br = Math.sin(p.t * 2) * 0.01;
    c.save();
    c.translate(x, y - hop * size);
    c.scale(size * (1 - br + (p.squash || 0) * 0.5), size * (1 + br - (p.squash || 0)));
    c.lineJoin = "round";
    c.lineCap = "round";
    limb(c, furD, [
      0.3,
      -0.12,
      0.62,
      -0.1,
      0.56,
      -0.36 + Math.sin(p.t * 3) * 0.04
    ], 0.09);
    ball(c, furD, -0.17, -0.045, 0.16, 0.075);
    ball(c, furD, 0.17, -0.045, 0.16, 0.075);
    const up = p.mood > 0 ? -0.36 + Math.sin(p.t * 12) * 0.06 : p.wave ? -0.34 + Math.sin(p.t * 7) * 0.08 : 0.1;
    limb(c, o.coat, [
      -0.34,
      -0.4,
      -0.54,
      -0.4 + (p.mood > 0 ? up : 0.1)
    ], 0.15);
    limb(c, o.coat, [
      0.34,
      -0.4,
      0.54,
      -0.4 + up
    ], 0.15);
    ball(c, fur, -0.57, -0.4 + (p.mood > 0 ? up : 0.12), 0.085);
    ball(c, fur, 0.57, -0.4 + up, 0.085);
    shape(c, fur, () => {
      c.moveTo(-0.4, -0.08);
      c.bezierCurveTo(-0.56, -1.12, 0.56, -1.12, 0.4, -0.08);
      c.quadraticCurveTo(0, 0, -0.4, -0.08);
    });
    shape(c, o.coat, () => {
      c.moveTo(-0.43, -0.4);
      c.quadraticCurveTo(0, -0.28, 0.43, -0.4);
      c.quadraticCurveTo(0.46, -0.2, 0.41, -0.07);
      c.quadraticCurveTo(0, 0.01, -0.41, -0.07);
      c.quadraticCurveTo(-0.46, -0.2, -0.43, -0.4);
    });
    c.fillStyle = o.trim;
    for (const s of [
      -1,
      1
    ]) for (let i = 0; i < 2; i++) {
      c.beginPath();
      c.arc(s * 0.09, -0.24 + i * 0.12, 0.032, 0, TAU3);
      c.fill();
    }
    c.strokeStyle = o.trim;
    c.lineWidth = 0.035;
    c.beginPath();
    c.moveTo(-0.41, -0.355);
    c.quadraticCurveTo(0, -0.235, 0.41, -0.355);
    c.stroke();
    for (const s of [
      -1,
      1
    ]) {
      shape(c, fur, () => {
        c.moveTo(s * 0.3, -0.72);
        c.quadraticCurveTo(s * 0.6, -0.84, s * 0.56, -0.58);
        c.quadraticCurveTo(s * 0.44, -0.52, s * 0.38, -0.58);
        c.closePath();
      });
      spot(c, "#ff9fc4", s * 0.47, -0.67, 0.06, 0.045, s * 0.5);
    }
    spot(c, furL, 0, -0.52, 0.29, 0.17);
    eye(c, -0.15, -0.63, 0.125, p);
    eye(c, 0.15, -0.63, 0.125, p);
    blush(c, -0.29, 0.29, -0.5, 0.05, {
      mood: 1
    });
    mouth(c, 0, -0.49, 0.15, p.mood === 0 && !p.sad ? {
      ...p,
      mood: 1
    } : p, {
      teeth: 2
    });
    c.save();
    c.translate(0.04, -0.87);
    c.rotate(0.08);
    if (!o.hat) {
      shape(c, o.coat, () => {
        c.moveTo(-0.23, 0.04);
        c.lineTo(-0.2, -0.17);
        c.quadraticCurveTo(0, -0.24, 0.2, -0.17);
        c.lineTo(0.23, 0.04);
        c.quadraticCurveTo(0, 0.1, -0.23, 0.04);
      });
      c.strokeStyle = o.trim;
      c.lineWidth = 0.05;
      c.beginPath();
      c.moveTo(-0.215, -5e-3);
      c.quadraticCurveTo(0, 0.05, 0.215, -5e-3);
      c.stroke();
      spot(c, o.trim, 0, -0.2, 0.04);
    } else if (o.hat === "chef") {
      ball(c, "#fff", -0.14, -0.16, 0.12);
      ball(c, "#fff", 0.14, -0.16, 0.12);
      ball(c, "#fff", 0, -0.22, 0.14);
      shape(c, "#fff", () => c.roundRect(-0.2, -0.12, 0.4, 0.17, 0.03));
    } else if (o.hat === "sailor") {
      shape(c, "#fff", () => c.ellipse(0, -0.1, 0.27, 0.1, 0, 0, TAU3));
      shape(c, o.trim, () => c.roundRect(-0.21, -0.05, 0.42, 0.1, 0.03));
    } else if (o.hat === "wizard") {
      shape(c, o.coat, () => {
        c.moveTo(-0.34, 0.05);
        c.lineTo(0.34, 0.05);
        c.quadraticCurveTo(0.14, -0.05, 0.1, -0.46);
        c.quadraticCurveTo(-0.14, -0.2, -0.34, 0.05);
      });
      spot(c, o.trim, 0, -0.12, 0.045);
      spot(c, o.trim, 0.06, -0.27, 0.03);
    } else if (o.hat === "afro") {
      for (let i = 0; i < 7; i++) ball(c, "#5b2a8c", -0.3 + i * 0.1, -0.02 - Math.sin((i + 0.5) / 7 * Math.PI) * 0.2, 0.13);
      shape(c, o.trim, () => c.roundRect(-0.33, -0.02, 0.66, 0.07, 0.03));
    } else if (o.hat === "crown") {
      shape(c, "#ffd34d", () => {
        c.moveTo(-0.24, 0.05);
        c.lineTo(-0.28, -0.24);
        c.lineTo(-0.12, -0.1);
        c.lineTo(0, -0.3);
        c.lineTo(0.12, -0.1);
        c.lineTo(0.28, -0.24);
        c.lineTo(0.24, 0.05);
        c.closePath();
      });
      spot(c, "#e23b4e", 0, -0.06, 0.045);
    }
    c.restore();
    c.restore();
  }
  function spider(c, x, y, size, pose = {}) {
    const p = {
      mood: 0,
      t: 0,
      look: 0,
      seed: 2,
      ...pose
    };
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    c.lineJoin = "round";
    c.lineCap = "round";
    for (const s of [
      -1,
      1
    ]) for (let i = 0; i < 3; i++) limb(c, "#4a2a5a", [
      s * 0.26,
      -0.34,
      s * (0.5 + i * 0.06),
      -0.7 + i * 0.2 + Math.sin(p.t * 3 + i) * 0.02,
      s * (0.52 + i * 0.05),
      -0.12 + i * 0.05
    ], 0.06);
    shape(c, "#6a3a80", () => c.ellipse(0, -0.24, 0.34, 0.25, 0, 0, TAU3));
    shape(c, "#e64f7a", () => {
      c.moveTo(-0.3, -0.32);
      c.lineTo(0, -0.12);
      c.lineTo(0.3, -0.32);
      c.quadraticCurveTo(0, -0.46, -0.3, -0.32);
    });
    ball(c, "#8a56a6", 0, -0.62, 0.34, 0.29);
    shape(c, "#2b1a3a", () => {
      c.moveTo(-0.34, -0.66);
      c.bezierCurveTo(-0.44, -1, -0.14, -1, -0.1, -0.94);
      c.bezierCurveTo(-0.1, -1.22, 0.22, -1.2, 0.18, -0.94);
      c.bezierCurveTo(0.44, -0.96, 0.4, -0.72, 0.34, -0.66);
      c.quadraticCurveTo(0, -0.86, -0.34, -0.66);
    });
    eye(c, -0.14, -0.62, 0.1, p);
    eye(c, 0.14, -0.62, 0.1, p);
    c.strokeStyle = "#ffd34d";
    c.lineWidth = 0.03;
    for (const s of [
      -1,
      1
    ]) {
      c.beginPath();
      c.arc(s * 0.14, -0.62, 0.135, 0, TAU3);
      c.stroke();
    }
    if (p.mood <= 0) {
      c.strokeStyle = INK;
      c.lineWidth = 0.045;
      c.beginPath();
      c.moveTo(-0.08, -0.45);
      c.quadraticCurveTo(0.06, -0.4, 0.13, -0.48);
      c.stroke();
    } else mouth(c, 0, -0.46, 0.1, {
      ...p,
      mood: -1
    });
    for (let i = 0; i < 5; i++) spot(c, "#fff", -0.16 + i * 0.08, -0.36 + Math.abs(i - 2) * -0.015, 0.03);
    c.restore();
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/render/renderer.js
  var TAU4 = Math.PI * 2;
  var DPR = {
    high: 2,
    medium: 1.5,
    low: 1
  };
  function createRenderer(canvas) {
    const c = canvas.getContext("2d");
    if (!c) throw new Error("no canvas");
    let W = 0, H = 0, dpr = 1, quality = "high", L = null, left = false, mode = "play", noText = false;
    let world = "grusel", skin = {
      facade: null,
      light: SKIN_LIGHT.std,
      paper: "plain",
      outfit: "std",
      flag: null
    };
    let bg = null, oldBg = null, fade = 0;
    let rooms = /* @__PURE__ */ new Map();
    const make = (w, h) => {
      const k = document.createElement("canvas");
      k.width = Math.max(1, Math.round(w * dpr));
      k.height = Math.max(1, Math.round(h * dpr));
      const x = k.getContext("2d");
      x.scale(dpr, dpr);
      return [
        k,
        x
      ];
    };
    function layout() {
      const land = W > H * 1.05, title = mode === "title";
      const safe = 6;
      let area, rec;
      if (title) {
        if (land) area = {
          x: left ? W * 0.5 : 0,
          y: H * 0.04,
          w: W * 0.5,
          h: H * 0.92
        };
        else area = {
          x: 0,
          y: Math.min(H * 0.13, 120),
          w: W,
          h: H * 0.52
        };
        rec = {
          x: 0,
          y: H * 0.6,
          w: W,
          h: H * 0.4
        };
      } else if (land) {
        const hudH = Math.min(84, H * 0.27);
        const chMax = (H - safe * 2) / 6.25, hw = Math.min(W * 0.62, chMax * 1.45 * 4.6);
        area = {
          x: left ? W - hw - safe : safe,
          y: safe,
          w: hw,
          h: H - safe * 2
        };
        rec = {
          x: left ? safe : hw + safe * 2,
          y: hudH + safe,
          w: W - hw - safe * 3,
          h: H - hudH - safe * 2
        };
      } else {
        const hudH = Math.min(76, H * 0.12), rh = Math.max(110, Math.min(190, H * 0.215));
        area = {
          x: safe,
          y: hudH,
          w: W - safe * 2,
          h: H - hudH - rh - 4
        };
        rec = {
          x: 0,
          y: H - rh,
          w: W,
          h: rh
        };
      }
      const cw = Math.min(area.w / 4.42, area.h / 6.25 * 1.5), ch = Math.min(area.h / 6.25, cw * 1.12);
      const pad3 = Math.min(cw, ch) * 0.13;
      const totalH = ch * 6 + pad3 * 1.4;
      L = {
        land,
        area,
        rec,
        cw,
        ch,
        pad: pad3,
        x: area.x + (area.w - cw * 4) / 2,
        y: area.y + (area.h - totalH) * (land ? 0.5 : title ? 1 : 0.86),
        w: cw * 4,
        h: ch * 6
      };
      L.wall = Math.max(1.5, Math.min(cw, ch) * 0.045);
      L.g = Math.min(cw * 0.76, ch * 0.7);
      L.horizon = L.y + L.h + pad3 * 0.6;
      receptionLayout();
    }
    function receptionLayout() {
      const r = L.rec, dir = left ? 1 : -1;
      const s = Math.min(r.h * 0.62, r.w * 0.25, L.land ? 175 : 130);
      const base = r.y + r.h * (L.land ? 0.8 : 0.82);
      const cx = r.x + r.w * 0.5;
      L.next = {
        x: cx,
        y: base,
        s
      };
      L.wait = [];
      let x = cx + dir * s * 0.62;
      const room = r.w * 0.5 - s * 0.62;
      for (let i = 0; i < 4; i++) {
        const q = s * [
          0.6,
          0.5,
          0.42,
          0.36
        ][i];
        x += dir * q * 0.58;
        L.wait.push({
          x,
          y: base,
          s: q
        });
        x += dir * q * 0.58;
      }
      const far = Math.abs(L.wait[1].x - cx) + L.wait[1].s * 0.5;
      const k = Math.min(1, (r.w * 0.5 - 4) / far);
      if (k < 1) for (const w of L.wait) {
        w.x = cx + (w.x - cx) * k;
        w.s *= Math.max(0.75, k);
      }
      void room;
      L.porter = {
        x: cx - dir * Math.min(r.w * 0.34, s * 1.45),
        y: base,
        s: s * 0.92
      };
    }
    const cellRect = (i) => ({
      x: L.x + colOf(i) * L.cw + L.wall / 2,
      y: L.y + rowOf(i) * L.ch + L.wall / 2,
      w: L.cw - L.wall,
      h: L.ch - L.wall
    });
    const cellFoot = (cells) => {
      const a = cellRect(cells[0]);
      return {
        x: a.x + (cells.length > 1 ? L.cw + a.w : a.w) / 2,
        y: a.y + a.h * 0.86
      };
    };
    function buildBg() {
      const [k, x] = make(W, H);
      paintSky(x, W, H, world, L.horizon);
      paintHotel(x, L, world, skin);
      return k;
    }
    function invalidate(withFade = false) {
      if (!W || !H) return;
      if (withFade && bg) {
        oldBg = bg;
        fade = 1;
      }
      bg = buildBg();
      rooms = /* @__PURE__ */ new Map();
    }
    function roomImage(kind, fix, wide) {
      const key = `${kind}|${fix}|${wide}`;
      let k = rooms.get(key);
      if (!k) {
        const w = wide ? L.cw * 2 - L.wall : L.cw - L.wall, h = L.ch - L.wall;
        const [img, x] = make(w, h);
        paintRoom(x, w, h, kind, {
          paper: skin.paper,
          light: skin.light === "rainbow" ? "255,214,130" : skin.light,
          world,
          fix
        });
        rooms.set(key, img);
        k = img;
      }
      return k;
    }
    function resize() {
      const r = canvas.parentElement.getBoundingClientRect();
      if (r.width < 10 || r.height < 10) return false;
      W = r.width;
      H = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, DPR[quality]);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      layout();
      invalidate();
      return true;
    }
    function roomAt(x, y, open) {
      if (!L) return -1;
      const m = Math.min(L.cw, L.ch) * 0.45;
      if (x < L.x - m || x > L.x + L.w + m || y < L.y - m * 0.3 || y > L.y + L.h + m) return -1;
      const col = Math.max(0, Math.min(3, Math.floor((x - L.x) / L.cw)));
      let row = Math.max(0, Math.min(GRID.rows - 1, Math.floor((y - L.y) / L.ch)));
      if (row === 0 && open && !open[col]) {
        if (y < L.y + L.ch * 0.45) return -1;
        row = 1;
      }
      return row * GRID.cols + col;
    }
    const inPorter = (x, y) => Math.abs(x - L.porter.x) < L.porter.s * 0.62 && y > L.porter.y - L.porter.s * 1.2 && y < L.porter.y + L.porter.s * 0.35;
    const inReception = (x, y) => {
      const r = L.rec;
      return x >= r.x && x <= r.x + r.w && y >= r.y - 10 && y <= r.y + r.h + 10;
    };
    function drawRoomShell(i, view) {
      const b = view.board, g = view.g[i], r = cellRect(i), t2 = view.time;
      if (!b.open[i]) return;
      if (i < GRID.cols) {
        c.fillStyle = (skin.facade || [
          HOTEL[world].facade
        ])[0];
        c.strokeStyle = INK;
        c.lineWidth = L.wall * 1.6;
        const o = L.wall * 1.5;
        c.beginPath();
        c.moveTo(r.x - o, r.y + r.h + o);
        c.lineTo(r.x - o, r.y + r.h * 0.2);
        c.lineTo(r.x + r.w / 2, r.y - r.h * 0.1);
        c.lineTo(r.x + r.w + o, r.y + r.h * 0.2);
        c.lineTo(r.x + r.w + o, r.y + r.h + o);
        c.closePath();
        c.stroke();
        c.fill();
      }
      if (g && g.wide && colOf(i) > 0 && view.g[i - 1] === g) return;
      const wide = !!(g && g.wide && view.g[i + 1] === g);
      const w = wide ? L.cw * 2 - L.wall : r.w;
      const kind = !g || b.broken[i] ? "empty" : g.trait === "honor" ? "honor" : g.aura >= 0 ? g.aura : "plain";
      c.drawImage(roomImage(kind, b.fix[i], wide), r.x, r.y, w, r.h);
      if (b.broken[i]) drawPipe(r, t2);
      else if (view.leak === i) drawLeak(r, t2);
      c.strokeStyle = INK;
      c.lineWidth = L.wall;
      c.strokeRect(r.x, r.y, w, r.h);
    }
    function drawPipe(r, t2) {
      const s = Math.min(r.w, r.h);
      c.save();
      c.beginPath();
      c.rect(r.x, r.y, r.w, r.h);
      c.clip();
      c.fillStyle = "rgba(90,190,240,.55)";
      const lv = r.y + r.h * 0.62;
      c.beginPath();
      c.moveTo(r.x, r.y + r.h);
      for (let k = 0; k <= 8; k++) c.lineTo(r.x + r.w * k / 8, lv + Math.sin(t2 * 3 + k) * s * 0.025);
      c.lineTo(r.x + r.w, r.y + r.h);
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = s * 0.17;
      c.beginPath();
      c.moveTo(r.x, r.y + r.h * 0.22);
      c.lineTo(r.x + r.w * 0.42, r.y + r.h * 0.22);
      c.moveTo(r.x + r.w, r.y + r.h * 0.22);
      c.lineTo(r.x + r.w * 0.62, r.y + r.h * 0.22);
      c.stroke();
      c.strokeStyle = "#a5b2c4";
      c.lineWidth = s * 0.11;
      c.stroke();
      c.strokeStyle = "#bfeeff";
      c.lineCap = "round";
      c.lineWidth = s * 0.05;
      for (let k = 0; k < 5; k++) {
        const a = Math.PI * (0.2 + k * 0.15), p = (t2 * 2.2 + k * 0.37) % 1;
        const d = s * (0.1 + p * 0.45), x = r.x + r.w * 0.52 + Math.cos(a) * d * 0.8, y = r.y + r.h * 0.22 + Math.sin(a) * d;
        c.globalAlpha = 1 - p;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + Math.cos(a) * s * 0.06, y + Math.sin(a) * s * 0.06);
        c.stroke();
      }
      c.globalAlpha = 1;
      c.translate(r.x + r.w / 2, r.y + r.h * 0.6);
      c.rotate(-0.6 + Math.sin(t2 * 2) * 0.12);
      c.strokeStyle = INK;
      c.lineWidth = s * 0.14;
      c.beginPath();
      c.moveTo(0, s * 0.17);
      c.lineTo(0, -s * 0.05);
      c.stroke();
      c.beginPath();
      c.arc(0, -s * 0.13, s * 0.08, -0.9, Math.PI + 0.9);
      c.stroke();
      c.strokeStyle = HAPPY;
      c.lineWidth = s * 0.08;
      c.beginPath();
      c.moveTo(0, s * 0.17);
      c.lineTo(0, -s * 0.05);
      c.stroke();
      c.beginPath();
      c.arc(0, -s * 0.13, s * 0.08, -0.9, Math.PI + 0.9);
      c.stroke();
      c.restore();
    }
    function drawLeak(r, t2) {
      const s = Math.min(r.w, r.h);
      for (let k = 0; k < 3; k++) {
        const p = (t2 * 0.9 + k / 3) % 1;
        c.fillStyle = "#8adfff";
        c.strokeStyle = INK;
        c.lineWidth = s * 0.03;
        const x = r.x + r.w * (0.32 + k * 0.18), y = r.y + r.h * (0.08 + p * 0.7), q = s * 0.055;
        c.globalAlpha = Math.min(1, 3 * (1 - p));
        c.beginPath();
        c.moveTo(x, y - q * 1.8);
        c.quadraticCurveTo(x + q * 1.3, y, x, y + q);
        c.quadraticCurveTo(x - q * 1.3, y, x, y - q * 1.8);
        c.stroke();
        c.fill();
      }
      c.globalAlpha = 1;
      warnSign(r.x + r.w * 0.82, r.y + r.h * 0.2, s * 0.13 * (1 + Math.sin(t2 * 8) * 0.08));
    }
    function warnSign(x, y, r) {
      c.save();
      c.translate(x, y);
      c.lineJoin = "round";
      c.beginPath();
      c.moveTo(0, -r);
      c.lineTo(r, r * 0.8);
      c.lineTo(-r, r * 0.8);
      c.closePath();
      c.strokeStyle = INK;
      c.lineWidth = r * 0.5;
      c.stroke();
      c.fillStyle = HAPPY;
      c.fill();
      c.fillStyle = INK;
      c.fillRect(-r * 0.12, -r * 0.4, r * 0.24, r * 0.65);
      c.fillRect(-r * 0.12, r * 0.4, r * 0.24, r * 0.22);
      c.restore();
    }
    function drawLinks(view) {
      const s = Math.min(L.cw, L.ch);
      for (let i = 0; i < CELLS; i++) {
        const g = view.g[i];
        if (!g || view.away.has(i)) continue;
        let need = g.want;
        if (view.moods[i] < 0) {
          for (const n of neighbours(i)) {
            const o = view.g[n];
            if (o && o !== g && o.bad & g.hate) for (const k of bits(o.bad & g.hate)) wallSign(i, n, k, true, view.time, s);
          }
          continue;
        }
        for (const n of neighbours(i)) {
          const o = view.g[n];
          if (!o || o === g || view.away.has(n)) continue;
          const give = o.good & need;
          if (!give) continue;
          const k = bits(give)[0];
          need &= ~bit(k);
          wallSign(i, n, k, false, view.time, s);
        }
      }
    }
    function wallSign(i, n, k, bad, t2, s) {
      const a = cellRect(i), b = cellRect(n);
      let x = (a.x + a.w / 2 + b.x + b.w / 2) / 2, y = (a.y + a.h / 2 + b.y + b.h / 2) / 2;
      if (rowOf(i) === rowOf(n)) y += a.h * 0.16 * (i < n ? 1 : -1);
      else x += a.w * 0.24 * (i < n ? 1 : -1);
      const r = s * 0.115 * (1 + Math.sin(t2 * (bad ? 14 : 4) + i) * (bad ? 0.1 : 0.05));
      c.beginPath();
      c.arc(x, y, r, 0, TAU4);
      c.fillStyle = bad ? "#ffd9dc" : "#fff7dc";
      c.strokeStyle = INK;
      c.lineWidth = r * 0.62;
      c.stroke();
      c.strokeStyle = bad ? ANGRY : HAPPY;
      c.lineWidth = r * 0.32;
      c.stroke();
      c.fill();
      sign(c, k, x, y, r * 0.66, {
        outline: false
      });
    }
    function outline(cells, color, w, dash, t2) {
      const set = new Set(cells);
      c.beginPath();
      for (const i of cells) {
        const r = cellRect(i), o = L.wall / 2, x0 = r.x - o, y0 = r.y - o, x1 = r.x + r.w + o, y1 = r.y + r.h + o;
        if (!set.has(i - GRID.cols)) {
          c.moveTo(x0, y0);
          c.lineTo(x1, y0);
        }
        if (!set.has(i + GRID.cols)) {
          c.moveTo(x0, y1);
          c.lineTo(x1, y1);
        }
        if (colOf(i) === 0 || !set.has(i - 1)) {
          c.moveTo(x0, y0);
          c.lineTo(x0, y1);
        }
        if (colOf(i) === GRID.cols - 1 || !set.has(i + 1)) {
          c.moveTo(x1, y0);
          c.lineTo(x1, y1);
        }
      }
      c.lineCap = "round";
      if (!dash) {
        c.strokeStyle = INK;
        c.lineWidth = w * 1.9;
        c.stroke();
      }
      if (dash) {
        c.setLineDash([
          w * 2.2,
          w * 2
        ]);
        c.lineDashOffset = -t2 * w * 9;
      }
      c.strokeStyle = color;
      c.lineWidth = w;
      c.stroke();
      c.setLineDash([]);
    }
    let tick2 = 0, stored = /* @__PURE__ */ new Map();
    function cached(slot, i, key, x, y, w, h, fresh, paint) {
      const id = slot + i;
      let e = stored.get(id);
      if (!e || e.w !== w || e.h !== h || e.dpr !== dpr) {
        const k = make(w, h);
        e = {
          k: k[0],
          x: k[1],
          w,
          h,
          dpr,
          key: null
        };
        stored.set(id, e);
      }
      if (e.key !== key || fresh && (tick2 + i) % 3 === 0) {
        e.key = key;
        e.x.setTransform(1, 0, 0, 1, 0, 0);
        e.x.clearRect(0, 0, e.k.width, e.k.height);
        e.x.setTransform(dpr, 0, 0, dpr, -x * dpr, -y * dpr);
        paint(e.x);
      }
      c.drawImage(e.k, x, y, w, h);
    }
    function drawGuestIn(i, view) {
      const g = view.g[i];
      if (!g || view.away.has(i) || g.wide && colOf(i) > 0 && view.g[i - 1] === g) return;
      const cells = g.wide && view.g[i + 1] === g ? [
        i,
        i + 1
      ] : [
        i
      ];
      const f = cellFoot(cells), a = view.actor(g), mood = view.moods[i];
      const two = cells.length === 1 && mood <= 0 && bits(g.want).length > 1;
      const s = L.g * (g.trait === "honor" ? 1.08 : two ? 0.9 : 1);
      let x = f.x + (two ? L.cw * 0.03 : 0), y = f.y + (two ? L.ch * 0.05 : 0);
      if (a && a.from) {
        x += a.from.x * (1 - a.k);
        y += a.from.y * (1 - a.k);
      }
      const ghost = view.ghost && view.ghost.id === g.id;
      if (ghost) c.globalAlpha = 0.88;
      const pose = {
        mood,
        t: view.time,
        look: view.lookAt(f.x),
        squash: a ? a.squash : 0
      };
      if (ghost || a && (a.squash || a.from && a.k < 1)) guest2(c, g, x, y, s, pose);
      else {
        const w = Math.ceil(s * (g.wide ? 3 : 2)), h = Math.ceil(s * 1.8), X = snap(x - w / 2), Y = snap(y - h * 0.86);
        cached("g", i, `${g.id}|${mood}|${X}|${Y}`, X, Y, w, h, true, (k) => guest2(k, g, x, y, s, pose));
      }
      c.globalAlpha = 1;
    }
    const snap = (v) => Math.round(v * dpr) / dpr;
    function drawBubbleIn(i, view) {
      const g = view.g[i];
      if (!g || view.away.has(i) || g.wide && colOf(i) > 0 && view.g[i - 1] === g) return;
      const r = cellRect(i), s = Math.min(r.w, r.h), mood = view.moods[i];
      const w = g.wide && view.g[i + 1] === g ? L.cw * 2 - L.wall : r.w;
      const pad3 = Math.ceil(s * 0.2), X = snap(r.x - pad3), Y = snap(r.y - pad3);
      if (view.ghost && view.ghost.id === g.id) paintBubble(c, g, r, s, mood, w, i, view.time);
      else cached("b", i, `${g.id}|${mood}|${g.want}|${g.hate}|${g.timer || 0}|${X}|${Y}|${w}`, X, Y, Math.ceil(w + pad3 * 2), Math.ceil(r.h + pad3 * 2), mood === 0, (k) => paintBubble(k, g, r, s, mood, w, i, view.time));
    }
    function paintBubble(c2, g, r, s, mood, w, i, time) {
      const n = bits(g.want).length;
      const br = s * (mood > 0 ? 0.135 : 0.165) * (n > 1 ? 0.86 : 1);
      if (g.want) bubble(c2, r.x + br * (n > 1 ? 1.95 : 1.35), r.y + br * 1.35, br, g.want, {
        happy: mood > 0,
        pulse: mood === 0 ? Math.sin(time * 3 + i) * 0.03 : 0,
        count: g.trait === "moody" ? g.timer : 0
      });
      const hs = bits(g.hate), hr = s * 0.105;
      hs.forEach((k, j) => dislike(c2, k, r.x + w - hr * 1.35, r.y + hr * 1.4 + j * hr * 2.25, hr * (mood < 0 ? 1.12 : 1), mood < 0));
    }
    function drawReception(view) {
      const r = L.rec, base = L.next.y, s = L.next.s, t2 = view.time;
      const top = base - s * 0.06;
      c.fillStyle = "#7a3b28";
      c.strokeStyle = INK;
      c.lineWidth = Math.max(2, s * 0.05);
      c.beginPath();
      c.roundRect(r.x + 4, top, r.w - 8, Math.max(20, r.y + r.h - top + (L.land ? -2 : 20)), s * 0.14);
      c.stroke();
      c.fill();
      c.fillStyle = "#c98a4a";
      c.beginPath();
      c.roundRect(r.x + 4, top, r.w - 8, s * 0.15, s * 0.07);
      c.stroke();
      c.fill();
      c.fillStyle = "rgba(255,255,255,.25)";
      c.fillRect(r.x + 12, top + s * 0.03, r.w - 24, s * 0.025);
      c.fillStyle = "#c8283c";
      c.lineWidth = Math.max(1.5, s * 0.03);
      c.beginPath();
      c.ellipse(L.next.x, base + s * 0.02, s * 0.62, s * 0.085, 0, 0, TAU4);
      c.stroke();
      c.fill();
      c.strokeStyle = HAPPY;
      c.lineWidth = s * 0.025;
      c.beginPath();
      c.ellipse(L.next.x, base + s * 0.02, s * 0.54, s * 0.06, 0, 0, TAU4);
      c.stroke();
      const q = view.queue;
      for (let i = Math.min(q.length - 1, L.wait.length); i >= 1; i--) {
        const w = L.wait[i - 1];
        if (!w || w.x - w.s * 0.4 < r.x - 4 || w.x + w.s * 0.4 > r.x + r.w + 4) continue;
        const x = w.x + view.queueShift * (L.land || !left ? -1 : 1) * w.s * 0.8 * (left ? 1 : 1);
        guest2(c, q[i], x, w.y, w.s * (q[i].wide ? 0.72 : 0.92), {
          mood: 0,
          t: t2 + i
        });
        queueSigns(q[i], x, w.y - w.s * 1.16, w.s * 0.23, 0);
      }
      if (q[0] && !view.dragging && !view.careOn) {
        const enter = view.queueShift, x = L.next.x + enter * (left ? 1 : -1) * s * 0.7, size = s * (q[0].wide ? 0.78 : 0.95) * (1 - enter * 0.35);
        const idle = view.nudge ? Math.abs(Math.sin(t2 * 5)) * s * 0.08 : 0;
        guest2(c, q[0], x, base - idle, size, {
          mood: 0,
          t: t2
        });
        queueSigns(q[0], x, base - idle - size * 1.2, s * 0.2, 1);
      }
      drawPorter(view);
    }
    function queueSigns(g, x, y, r, big) {
      const hs = bits(g.hate);
      const total = (g.want ? 1 : 0) + hs.length * 0.62;
      const hr = r * 0.66;
      let px = x - total * r * 2 / 2 + r;
      if (g.want) {
        const n = bits(g.want).length;
        bubble(c, hs.length ? px : x, y, r * (n > 1 ? 0.8 : 1), g.want, {
          count: g.trait === "moody" ? g.timer : 0
        });
        px += r * (n > 1 ? 2.05 : 1.75);
      } else px = x;
      hs.forEach((k, j) => dislike(c, k, g.want ? px + j * hr * 2.1 : x + (j - (hs.length - 1) / 2) * hr * 2.1, y, hr));
      void big;
    }
    function drawPorter(view) {
      const p = L.porter, t2 = view.time, on = view.careUses > 0;
      if (view.careOn || view.careHint && on) {
        c.fillStyle = `rgba(255,211,77,${0.28 + Math.sin(t2 * 6) * 0.12})`;
        c.beginPath();
        c.arc(p.x, p.y - p.s * 0.46, p.s * 0.74, 0, TAU4);
        c.fill();
      }
      porter(c, p.x, p.y, p.s * 0.94, skin.outfit, {
        t: t2,
        mood: view.cheer ? 1 : view.careOn ? 1 : 0,
        wave: on,
        sad: view.sad,
        look: view.lookAt(p.x)
      });
      const r = p.s * 0.21, x = p.x + (left ? -1 : 1) * p.s * 0.4, y = p.y - p.s * 0.02;
      c.strokeStyle = INK;
      c.lineWidth = r * 0.72;
      c.beginPath();
      c.arc(x, y, r, 0, TAU4);
      c.stroke();
      c.strokeStyle = "#6b4a5e";
      c.lineWidth = r * 0.4;
      c.stroke();
      c.strokeStyle = HAPPY;
      c.beginPath();
      c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU4 * (on ? 1 : Math.max(0.02, view.careCharge)));
      c.stroke();
      c.fillStyle = on ? HAPPY : "#4a2f45";
      c.beginPath();
      c.arc(x, y, r * 0.78, 0, TAU4);
      c.fill();
      c.save();
      c.translate(x, y);
      c.lineCap = "round";
      for (let k = 0; k < Math.max(1, view.careUses); k++) {
        c.save();
        c.rotate(k ? -0.75 : 0.75);
        c.strokeStyle = on ? INK : "#8a6a80";
        c.lineWidth = r * 0.24;
        c.beginPath();
        c.moveTo(0, r * 0.46);
        c.lineTo(0, -r * 0.12);
        c.stroke();
        c.beginPath();
        c.arc(0, -r * 0.33, r * 0.2, -0.8, Math.PI + 0.8);
        c.stroke();
        c.restore();
      }
      c.restore();
    }
    function drawExit(view) {
      const n = L.next, s = n.s, x = n.x, y = n.y, hot = view.careTo === "out";
      c.fillStyle = hot ? ANGRY : "#4e8a5a";
      c.strokeStyle = INK;
      c.lineWidth = s * 0.05;
      c.beginPath();
      c.roundRect(x - s * 0.34, y - s * 1.05, s * 0.68, s * 1.05, s * 0.08);
      c.stroke();
      c.fill();
      c.strokeStyle = "#fff";
      c.lineWidth = s * 0.09;
      c.lineCap = "round";
      c.lineJoin = "round";
      c.beginPath();
      c.moveTo(x - s * 0.15, y - s * 0.52);
      c.lineTo(x + s * 0.15, y - s * 0.52);
      c.moveTo(x + s * 0.03, y - s * 0.66);
      c.lineTo(x + s * 0.17, y - s * 0.52);
      c.lineTo(x + s * 0.03, y - s * 0.38);
      c.stroke();
    }
    function drawBackground(dt) {
      if (!bg) return;
      c.drawImage(bg, 0, 0, W, H);
      if (oldBg) {
        fade -= dt * 1.1;
        if (fade <= 0) oldBg = null;
        else {
          c.globalAlpha = fade;
          c.drawImage(oldBg, 0, 0, W, H);
          c.globalAlpha = 1;
        }
      }
    }
    function ambience(t2) {
      const u = Math.min(W, H) / 100;
      if (world === "grusel") for (let i = 0; i < 3; i++) {
        const x = ((t2 * (0.02 + i * 7e-3) + i * 0.37) % 1.2 - 0.1) * W, y = H * (0.07 + i * 0.05) + Math.sin(t2 * 1.3 + i * 2) * 3 * u, f = Math.sin(t2 * 13 + i) * 1.4 * u, s = 3 * u;
        c.fillStyle = "#1a0b2e";
        c.beginPath();
        c.moveTo(x, y + s * 0.3);
        c.quadraticCurveTo(x - s * 0.6, y - f, x - s * 1.4, y - f * 0.6);
        c.quadraticCurveTo(x - s * 0.7, y - s * 0.7 - f, x, y - s * 0.2);
        c.quadraticCurveTo(x + s * 0.7, y - s * 0.7 - f, x + s * 1.4, y - f * 0.6);
        c.quadraticCurveTo(x + s * 0.6, y - f, x, y + s * 0.3);
        c.fill();
      }
      else {
        const up = world === "vulkan" || world === "riff", col = {
          eisberg: "#ffffff",
          vulkan: "#ffb35a",
          riff: "#c8fff0",
          orbit: "#ffffff"
        }[world];
        for (let i = 0; i < 16; i++) {
          const p = (t2 * (0.03 + i % 5 * 0.012) + i * 0.137) % 1, x = i * 0.617 % 1 * W + Math.sin(t2 + i) * 3 * u, y = (up ? 1 - p : p) * H;
          c.globalAlpha = 0.6 * Math.sin(p * Math.PI);
          c.fillStyle = c.strokeStyle = col;
          c.beginPath();
          c.arc(x, y, (0.35 + i % 3 * 0.25) * u * (world === "riff" ? 1.6 : 1), 0, TAU4);
          if (world === "riff") {
            c.lineWidth = u * 0.25;
            c.stroke();
          } else c.fill();
        }
        c.globalAlpha = 1;
      }
    }
    function render(view) {
      if (!W || !L) return;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sh = view.shake || {
        x: 0,
        y: 0
      };
      tick2++;
      drawBackground(view.dt || 0.016);
      if (quality !== "low") ambience(view.time);
      c.save();
      c.translate(sh.x, sh.y);
      drawFlag(view);
      for (let i = 0; i < CELLS; i++) drawRoomShell(i, view);
      for (let i = 0; i < CELLS; i++) if (view.g[i] && view.moods[i] > 0 && !view.away.has(i)) {
        const r = cellRect(i);
        c.fillStyle = `rgba(255,222,110,${0.16 + Math.sin(view.time * 4 + i) * 0.05})`;
        c.fillRect(r.x, r.y, r.w, r.h);
      }
      if (view.targets) for (const i of view.targets) {
        const r = cellRect(i);
        c.fillStyle = `rgba(255,243,217,${0.13 + Math.sin(view.time * 5) * 0.06})`;
        c.fillRect(r.x, r.y, r.w, r.h);
      }
      if (view.clouds) {
        for (let i = 0; i < CELLS; i++) if (view.clouds[i]) drawCloud(i, view.clouds[i], view.time);
      }
      for (let i = 0; i < CELLS; i++) drawGuestIn(i, view);
      drawLinks(view);
      for (let i = 0; i < CELLS; i++) drawBubbleIn(i, view);
      if (view.tutTarget >= 0) outline([
        view.tutTarget
      ], "#ffffff", L.wall * 1.4, true, view.time);
      if (view.leaving) for (const g of view.leaving) outline(g, HAPPY, L.wall * (1.6 + Math.sin(view.time * 16) * 0.3), false, view.time);
      if (view.hover) drawHover(view);
      if (view.careFrom >= 0) outline([
        view.careFrom
      ], "#8af0ff", L.wall * 1.6, true, view.time);
      c.restore();
      if (view.reception) {
        drawReception(view);
        if (view.careOn) drawExit(view);
      }
      for (const l of view.leavers) {
        c.globalAlpha = l.alpha;
        guest2(c, l.g, l.x, l.y, l.s, {
          mood: l.sad ? -1 : 1,
          t: view.time,
          bag: l.bag
        });
        c.globalAlpha = 1;
      }
      if (view.dragging) {
        const d = view.dragging, s = d.s;
        c.fillStyle = "rgba(20,6,26,.28)";
        c.beginPath();
        c.ellipse(d.x, d.y + s * 0.06, s * 0.36, s * 0.07, 0, 0, TAU4);
        c.fill();
        if (!view.hover || !view.hover.cells) {
          guest2(c, d.g, d.x, d.y, s, {
            mood: d.mood || 0,
            t: view.time
          });
          if (!d.bare) queueSigns(d.g, d.x, d.y - s * 1.14, s * 0.22, 1);
        }
      }
      view.particles.draw(c);
      if (!noText) view.particles.drawTexts(c);
      if (view.flash > 0) {
        c.fillStyle = `rgba(255,243,200,${view.flash})`;
        c.fillRect(0, 0, W, H);
      }
      if (view.night > 0) {
        c.fillStyle = `rgba(18,6,34,${view.night * 0.62})`;
        c.fillRect(0, 0, W, H);
      }
    }
    function drawCloud(i, mask, t2) {
      const r = cellRect(i), s = Math.min(r.w, r.h), ks = bits(mask), gold2 = ks.length >= 6;
      c.save();
      c.beginPath();
      c.rect(r.x, r.y, r.w, r.h);
      c.clip();
      for (let k = 0; k < 6; k++) {
        const a = k * TAU4 / 6 + t2 * 0.7, x = r.x + r.w / 2 + Math.cos(a) * r.w * 0.24, y = r.y + r.h * 0.5 + Math.sin(a) * r.h * 0.2;
        c.globalAlpha = 0.5;
        c.fillStyle = gold2 ? "#ffe27a" : AURA[ks[k % ks.length]].main;
        c.beginPath();
        c.arc(x, y, s * (0.24 + 0.04 * Math.sin(t2 * 5 + k)), 0, TAU4);
        c.fill();
      }
      c.globalAlpha = 1;
      c.restore();
      ks.slice(0, 6).forEach((k, j) => {
        const a = -Math.PI / 2 + j * TAU4 / ks.length + t2 * 0.9, d = ks.length > 1 ? s * 0.22 : 0;
        sign(c, k, r.x + r.w / 2 + Math.cos(a) * d, r.y + r.h / 2 + Math.sin(a) * d, s * (ks.length > 3 ? 0.1 : 0.14));
      });
    }
    function drawHover(view) {
      const h = view.hover, t2 = view.time;
      if (h.steps) h.steps.forEach((st, k) => {
        for (const g of st.groups) outline(g.cells, k ? "#ff9fd6" : HAPPY, L.wall * 1.8, k > 0, t2);
      });
      if (h.cells) outline(h.cells, h.leaving ? HAPPY : "#ffffff", L.wall * 1.5, !h.leaving, t2);
      if (!noText && h.points > 0) {
        const r = cellRect(h.cells ? h.cells[0] : h.at), chain = h.steps.length, s = Math.min(L.cw, L.ch) * 0.3;
        const label = `+${h.points}${chain > 1 ? `  \xD7${chain}` : ""}`;
        c.font = `${s}px 'Lilita One', sans-serif`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        const w = c.measureText(label).width + s * 1.1;
        const x = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, r.x + r.w / 2)), y = Math.max(s, r.y - s * 0.62);
        c.fillStyle = HAPPY;
        c.strokeStyle = INK;
        c.lineWidth = s * 0.16;
        c.beginPath();
        c.roundRect(x - w / 2, y - s * 0.72, w, s * 1.44, s * 0.7);
        c.stroke();
        c.fill();
        c.fillStyle = INK;
        c.fillText(label, x, y + s * 0.05);
      }
    }
    function drawFlag(view) {
      if (!skin.flag) return;
      const x = L.x + L.w / 2, y = L.y + L.ch * 0.36, h = L.ch * 0.26;
      c.strokeStyle = INK;
      c.lineWidth = L.wall * 2.6;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x, y - L.ch * 0.62);
      c.stroke();
      c.strokeStyle = HOTEL[world].trim;
      c.lineWidth = L.wall * 1.3;
      c.stroke();
      flag(c, skin.flag, x + L.wall, y - L.ch * 0.62, h * 1.55, h, view.time);
    }
    function renderTitle(view) {
      if (!W || !L) return;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      tick2++;
      drawBackground(view.dt || 0.016);
      if (quality !== "low") ambience(view.time);
      drawFlag(view);
      for (let i = 0; i < CELLS; i++) drawRoomShell(i, view);
      for (let i = 0; i < CELLS; i++) drawGuestIn(i, view);
      const u = Math.min(W, H);
      const px = L.land ? L.x + L.w * (left ? 0.18 : 0.82) : W * 0.5, py = L.land ? H * 1 : L.y + L.h + L.ch * 0.86, ps = L.land ? H * 0.62 : Math.min(W * 0.52, H * 0.3);
      if (!L.land) {
        c.fillStyle = "#c8283c";
        c.strokeStyle = INK;
        c.lineWidth = u * 8e-3;
        c.beginPath();
        c.moveTo(W * 0.5 - ps * 0.42, py - ps * 0.12);
        c.lineTo(W * 0.5 + ps * 0.42, py - ps * 0.12);
        c.lineTo(W * 0.5 + ps * 1, H + 10);
        c.lineTo(W * 0.5 - ps * 1, H + 10);
        c.closePath();
        c.stroke();
        c.fill();
      }
      const g = c.createRadialGradient(px, py - ps * 0.5, 0, px, py - ps * 0.5, ps * 0.95);
      g.addColorStop(0, "rgba(255,225,150,.5)");
      g.addColorStop(1, "rgba(255,225,150,0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(px, py - ps * 0.5, ps * 0.95, 0, TAU4);
      c.fill();
      porter(c, px, py, ps, skin.outfit, {
        t: view.time,
        mood: view.cheer ? 1 : 0,
        wave: true,
        look: Math.sin(view.time * 0.6)
      });
    }
    return {
      get size() {
        return {
          w: W,
          h: H
        };
      },
      get layout() {
        return L;
      },
      get world() {
        return world;
      },
      get quality() {
        return quality;
      },
      get lefty() {
        return left;
      },
      resize,
      render,
      renderTitle,
      roomAt,
      inPorter,
      inReception,
      cellRect,
      cellFoot,
      setMode(m) {
        if (m === mode) return;
        mode = m;
        if (W) {
          layout();
          invalidate();
        }
      },
      setWorld(w, withFade) {
        if (w === world) return;
        world = w;
        if (W) invalidate(withFade);
      },
      setQuality(q) {
        quality = q === "auto" ? "high" : q;
        if (W) resize();
      },
      setLefty(v) {
        left = !!v;
        if (W) {
          layout();
          invalidate();
        }
      },
      setNoText(v) {
        noText = v;
      },
      setSkin(look2) {
        skin = {
          facade: SKIN_FACADE[look2.facade] || null,
          light: SKIN_LIGHT[look2.light] || SKIN_LIGHT.std,
          paper: SKIN_PAPER[look2.paper] || "plain",
          outfit: look2.outfit || "std",
          flag: look2.flag || null
        };
        if (W) invalidate();
      },
      // small pictures for menus: cv = canvas element, fn(ctx, size) draws in CSS pixels
      thumb(cv, w, h, fn) {
        const d = Math.min(2, window.devicePixelRatio || 1);
        cv.width = w * d;
        cv.height = h * d;
        const x = cv.getContext("2d");
        x.scale(d, d);
        fn(x, w, h);
      },
      art: {
        drawGuest: guest2,
        porter,
        spider,
        sign,
        heart,
        paintRoom,
        paintSky,
        paintHotel,
        flag
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/render/particles.js
  var TAU5 = Math.PI * 2;
  var MAX = 420;
  function createParticles() {
    const list = [], texts = [];
    let budget = 1;
    const add = (p) => {
      if (list.length < MAX * budget) list.push(p);
    };
    return {
      list,
      texts,
      setBudget(b) {
        budget = b;
      },
      clear() {
        list.length = 0;
        texts.length = 0;
      },
      cloud(x, y, r, mask, gold2 = false) {
        const ks = bits(mask);
        for (let i = 0; i < 7; i++) {
          const a = Math.random() * TAU5, d = Math.random() * r * 0.7;
          add({
            k: "puff",
            x: x + Math.cos(a) * d,
            y: y + Math.sin(a) * d,
            vx: Math.cos(a) * r * 0.5,
            vy: Math.sin(a) * r * 0.4,
            r: r * (0.35 + Math.random() * 0.3),
            life: 0.9 + Math.random() * 0.4,
            t: 0,
            color: gold2 ? "#ffe27a" : ks.length ? AURA[ks[i % ks.length]].main : "#ffffff"
          });
        }
      },
      signs(x, y, r, mask, n = 3) {
        const ks = bits(mask);
        for (let i = 0; i < n && ks.length; i++) add({
          k: "sign",
          s: ks[i % ks.length],
          x: x + (Math.random() - 0.5) * r,
          y,
          vx: (Math.random() - 0.5) * r * 1.6,
          vy: -r * (0.8 + Math.random()),
          r: r * 0.22,
          life: 1,
          t: 0
        });
      },
      fly(k, x, y, x2, y2, r, life = 0.35) {
        add({
          k: "fly",
          s: k,
          x,
          y,
          x0: x,
          y0: y,
          x2,
          y2,
          r,
          life,
          t: 0,
          vx: 0,
          vy: 0
        });
      },
      hearts(x, y, r, n = 3) {
        for (let i = 0; i < n; i++) add({
          k: "heart",
          x: x + (Math.random() - 0.5) * r,
          y,
          vx: (Math.random() - 0.5) * r,
          vy: -r * (1.2 + Math.random()),
          r: r * (0.12 + Math.random() * 0.07),
          life: 0.9,
          t: 0
        });
      },
      coins(x, y, r, n = 5) {
        for (let i = 0; i < n; i++) add({
          k: "coin",
          x,
          y,
          vx: (Math.random() - 0.5) * r * 4,
          vy: -r * (3 + Math.random() * 3),
          g: r * 14,
          r: r * 0.13,
          life: 0.95 + Math.random() * 0.3,
          t: 0,
          spin: Math.random() * 9
        });
      },
      drops(x, y, r, n = 6) {
        for (let i = 0; i < n; i++) add({
          k: "dot",
          x,
          y,
          vx: (Math.random() - 0.5) * r * 4,
          vy: -r * (1 + Math.random() * 3),
          g: r * 12,
          r: r * 0.07,
          life: 0.7,
          t: 0,
          color: "#8adfff"
        });
      },
      dust(x, y, r, n = 6) {
        for (let i = 0; i < n; i++) add({
          k: "puff",
          x: x + (i / (n - 1) - 0.5) * r * 1.2,
          y,
          vx: (i / (n - 1) - 0.5) * r * 2,
          vy: -r * 0.2,
          r: r * 0.1,
          life: 0.4,
          t: 0,
          color: "#fff3d9"
        });
      },
      confetti(w, y, n = 60) {
        const cs = [
          "#ff5a7a",
          "#ffd34d",
          "#5cc8f2",
          "#8fc93a",
          "#b69cff",
          "#ff7a2f"
        ];
        for (let i = 0; i < n; i++) add({
          k: "paper",
          x: Math.random() * w,
          y: y - Math.random() * 60,
          vx: (Math.random() - 0.5) * 60,
          vy: 90 + Math.random() * 130,
          r: 4 + Math.random() * 4,
          life: 2.6,
          t: 0,
          spin: Math.random() * 6,
          color: cs[i % cs.length]
        });
      },
      text(x, y, s, size, color, life = 1.1) {
        texts.push({
          x,
          y,
          s,
          size,
          color,
          life,
          t: 0
        });
        if (texts.length > 14) texts.shift();
      },
      update(dt) {
        for (let i = list.length - 1; i >= 0; i--) {
          const p = list[i];
          p.t += dt;
          if (p.t >= p.life) {
            list.splice(i, 1);
            continue;
          }
          if (p.k === "fly") {
            const k = p.t / p.life, e = k * k * (3 - 2 * k);
            p.x = p.x0 + (p.x2 - p.x0) * e;
            p.y = p.y0 + (p.y2 - p.y0) * e - Math.sin(k * Math.PI) * p.r * 1.5;
            continue;
          }
          if (p.g) p.vy += p.g * dt;
          else {
            p.vx *= 1 - dt * 1.6;
            p.vy *= 1 - dt * (p.k === "paper" ? 0.3 : 1.2);
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
        for (let i = texts.length - 1; i >= 0; i--) {
          texts[i].t += dt;
          if (texts[i].t >= texts[i].life) texts.splice(i, 1);
        }
      },
      draw(c) {
        for (const p of list) {
          const k = p.t / p.life;
          if (p.k === "puff") {
            c.globalAlpha = 0.62 * (1 - k * k);
            c.fillStyle = p.color;
            c.beginPath();
            c.arc(p.x, p.y, p.r * (0.6 + k * 0.9), 0, TAU5);
            c.fill();
          } else if (p.k === "dot") {
            c.globalAlpha = 1 - k;
            c.fillStyle = p.color;
            c.beginPath();
            c.arc(p.x, p.y, p.r, 0, TAU5);
            c.fill();
          } else if (p.k === "sign") {
            c.globalAlpha = Math.min(1, 2.4 * (1 - k));
            sign(c, p.s, p.x, p.y, p.r);
          } else if (p.k === "fly") {
            c.globalAlpha = 1;
            sign(c, p.s, p.x, p.y, p.r);
          } else if (p.k === "heart") {
            c.globalAlpha = Math.min(1, 2.4 * (1 - k));
            heart(c, p.x, p.y, p.r);
          } else if (p.k === "coin") {
            c.globalAlpha = Math.min(1, 3 * (1 - k));
            const s = Math.abs(Math.cos(p.t * 9 + p.spin));
            c.fillStyle = "#ffd34d";
            c.strokeStyle = INK;
            c.lineWidth = p.r * 0.35;
            c.beginPath();
            c.ellipse(p.x, p.y, p.r * (0.25 + s * 0.75), p.r, 0, 0, TAU5);
            c.stroke();
            c.fill();
          } else if (p.k === "paper") {
            c.globalAlpha = Math.min(1, 2 * (1 - k));
            c.save();
            c.translate(p.x, p.y);
            c.rotate(p.t * 4 + p.spin);
            c.scale(1, Math.cos(p.t * 7 + p.spin));
            c.fillStyle = p.color;
            c.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2);
            c.restore();
          }
        }
        c.globalAlpha = 1;
      },
      drawTexts(c) {
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.lineJoin = "round";
        for (const t2 of texts) {
          const k = t2.t / t2.life, pop2 = k < 0.12 ? k / 0.12 * 1.25 : k < 0.22 ? 1.25 - (k - 0.12) * 2.5 : 1;
          c.globalAlpha = Math.min(1, 3 * (1 - k));
          c.save();
          c.translate(t2.x, t2.y - k * t2.size * 1.1);
          c.scale(pop2, pop2);
          c.font = `${t2.size}px 'Lilita One', sans-serif`;
          c.strokeStyle = INK;
          c.lineWidth = t2.size * 0.22;
          c.strokeText(t2.s, 0, 0);
          c.fillStyle = t2.color;
          c.fillText(t2.s, 0, 0);
          c.restore();
        }
        c.globalAlpha = 1;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/audio/synth.js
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
  function hat(a, dest, t2, vol = 1, open = false) {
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/audio/music.js
  var SONGS = {
    grusel: {
      bpm: 104,
      chords: [
        [
          57,
          60,
          64,
          67
        ],
        [
          50,
          57,
          60,
          65
        ],
        [
          52,
          56,
          62,
          65
        ],
        [
          57,
          60,
          64,
          67
        ]
      ],
      root: [
        33,
        38,
        28,
        33
      ],
      hook: [
        [
          0,
          76,
          2
        ],
        [
          3,
          77,
          1
        ],
        [
          4,
          76,
          2
        ],
        [
          7,
          72,
          1
        ],
        [
          8,
          69,
          5
        ],
        [
          16,
          74,
          2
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
          23,
          72,
          1
        ],
        [
          24,
          69,
          5
        ],
        [
          32,
          71,
          2
        ],
        [
          35,
          74,
          1
        ],
        [
          36,
          80,
          4
        ],
        [
          43,
          77,
          1
        ],
        [
          44,
          76,
          3
        ],
        [
          48,
          72,
          2
        ],
        [
          51,
          71,
          1
        ],
        [
          52,
          69,
          8
        ]
      ]
    },
    eisberg: {
      bpm: 96,
      chords: [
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
          53,
          57,
          60,
          64
        ],
        [
          55,
          59,
          62,
          65
        ]
      ],
      root: [
        36,
        33,
        29,
        31
      ],
      hook: [
        [
          0,
          79,
          3
        ],
        [
          4,
          83,
          3
        ],
        [
          8,
          84,
          6
        ],
        [
          16,
          79,
          2
        ],
        [
          19,
          76,
          1
        ],
        [
          20,
          72,
          6
        ],
        [
          32,
          77,
          3
        ],
        [
          36,
          81,
          3
        ],
        [
          40,
          84,
          6
        ],
        [
          48,
          83,
          2
        ],
        [
          51,
          81,
          1
        ],
        [
          52,
          79,
          8
        ]
      ]
    },
    vulkan: {
      bpm: 112,
      chords: [
        [
          50,
          57,
          60,
          65
        ],
        [
          55,
          58,
          62,
          65
        ],
        [
          57,
          61,
          64,
          67
        ],
        [
          50,
          57,
          60,
          65
        ]
      ],
      root: [
        38,
        31,
        33,
        38
      ],
      hook: [
        [
          0,
          74,
          1
        ],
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
          4,
          81,
          4
        ],
        [
          11,
          80,
          1
        ],
        [
          12,
          81,
          2
        ],
        [
          16,
          79,
          2
        ],
        [
          19,
          77,
          1
        ],
        [
          20,
          74,
          6
        ],
        [
          32,
          73,
          2
        ],
        [
          35,
          76,
          1
        ],
        [
          36,
          79,
          4
        ],
        [
          42,
          77,
          1
        ],
        [
          44,
          76,
          2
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
          51,
          73,
          1
        ],
        [
          52,
          74,
          8
        ]
      ]
    },
    riff: {
      bpm: 100,
      chords: [
        [
          53,
          57,
          60,
          64
        ],
        [
          55,
          58,
          62,
          65
        ],
        [
          57,
          60,
          64,
          67
        ],
        [
          55,
          58,
          62,
          65
        ]
      ],
      root: [
        29,
        31,
        33,
        24
      ],
      hook: [
        [
          0,
          72,
          2
        ],
        [
          3,
          76,
          1
        ],
        [
          4,
          77,
          5
        ],
        [
          12,
          76,
          2
        ],
        [
          16,
          74,
          2
        ],
        [
          19,
          77,
          1
        ],
        [
          20,
          79,
          6
        ],
        [
          32,
          81,
          2
        ],
        [
          35,
          79,
          1
        ],
        [
          36,
          76,
          5
        ],
        [
          44,
          72,
          2
        ],
        [
          48,
          74,
          2
        ],
        [
          51,
          72,
          1
        ],
        [
          52,
          70,
          8
        ]
      ]
    },
    orbit: {
      bpm: 108,
      chords: [
        [
          52,
          59,
          62,
          66
        ],
        [
          57,
          61,
          64,
          67
        ],
        [
          54,
          57,
          61,
          64
        ],
        [
          59,
          63,
          66,
          69
        ]
      ],
      root: [
        28,
        33,
        30,
        35
      ],
      hook: [
        [
          0,
          78,
          3
        ],
        [
          4,
          76,
          3
        ],
        [
          8,
          74,
          2
        ],
        [
          11,
          71,
          1
        ],
        [
          12,
          74,
          3
        ],
        [
          16,
          73,
          3
        ],
        [
          20,
          76,
          3
        ],
        [
          24,
          79,
          6
        ],
        [
          32,
          81,
          3
        ],
        [
          36,
          78,
          3
        ],
        [
          40,
          76,
          2
        ],
        [
          43,
          73,
          1
        ],
        [
          44,
          76,
          3
        ],
        [
          48,
          75,
          2
        ],
        [
          51,
          78,
          1
        ],
        [
          52,
          81,
          8
        ]
      ]
    }
  };
  for (const s of Object.values(SONGS)) s.at = new Map(s.hook.map(([st, m, l]) => [
    st,
    [
      m,
      l
    ]
  ]));
  function createMusic(a) {
    let timer = 0, step = 0, nextTime = 0, scene = "menu", world = "grusel", kinds = [], full = 0, alarm = false;
    const song = () => SONGS[world];
    const base = () => 60 / (song().bpm * (scene === "play" && alarm ? 1.12 : 1)) / 4;
    const swing = (s) => s % 2 ? 0.32 : 0;
    function playStep(s, t0) {
      const S = song(), out = a.nodes.musicFilter, echo = a.nodes.delaySend;
      const spb = base(), bar = Math.floor(s / 16) % 4, st = s % 16, t2 = t0 + swing(s) * spb, ch = S.chords[bar], r = S.root[bar];
      if (scene === "over") {
        if (st === 0 && bar % 2 === 0) pad(a, out, t2, ch.map((m) => m - 12), spb * 30, 0.8);
        return;
      }
      if (scene === "night") {
        if (st === 0) pad(a, out, t2, ch, spb * 16, 0.5);
        if (st % 4 === 0) pluck(a, out, t2, ch[(st / 4 + bar) % 4] + 12, 0.35, "sine", 0.5);
        if (st === 0 || st === 10) bass(a, out, t2, r, spb * 5, 0.45, 0.3);
        return;
      }
      const menu = scene === "menu", has = (k) => menu ? k < 3 : kinds.includes(k), v = menu ? 0.8 : 0.75 + full * 0.3;
      if (st % 4 === 0) {
        const walk = [
          r,
          r + (ch[1] - ch[0]),
          r + 7,
          r + (bar === 3 ? 11 : 9)
        ][st / 4];
        bass(a, out, t2, walk, spb * 3.4, 0.75 * v, 0.35);
      }
      if (st % 4 === 0) hat(a, out, t2, 0.14);
      if (st === 4 || st === 12) noiseBurst(a, out, t2, {
        dur: 0.09,
        vol: 0.09 * v,
        type: "bandpass",
        from: 2600,
        q: 0.8
      });
      if (st % 8 === 7) hat(a, out, t2, 0.1);
      if (st === 0 && (menu || full > 0.3)) kick(a, out, t2, 0.32);
      if (st === 3 || st === 10) for (const m of ch.slice(1)) pluck(a, out, t2, m, 0.17 * v, "triangle", 0.13);
      if (has(0) && (st === 6 || st === 7)) pluck(a, out, t2, ch[st % 4] - 12, 0.3, "sawtooth", 0.1);
      if (has(1)) {
        const n = S.at.get(s % 64);
        if (n) lead(a, out, echo, t2, n[0], spb * n[1], menu ? 0.45 : 0.4, "triangle");
      }
      if (has(2) && st % 8 === 4) pluck(a, out, t2, ch[(bar + st) % 4] + 24, 0.2, "sine", 0.55);
      if (has(3) && (st === 0 || st === 11)) tone(a, out, t2, {
        type: "square",
        from: 110 * Math.pow(2, (r - 33) / 12),
        dur: spb * 1.2,
        vol: 0.05
      });
      if (has(4) && st % 2 === 0 && bar % 2) pluck(a, out, t2, ch[st / 2 % 4] + 12, 0.14, "triangle", 0.09);
      if (has(5) && st === 8) tone(a, out, t2, {
        type: "sine",
        from: 440 * Math.pow(2, (ch[2] + 12 - 69) / 12),
        to: 440 * Math.pow(2, (ch[3] + 12 - 69) / 12),
        dur: spb * 7,
        vol: 0.045,
        attack: 0.1
      });
      if (alarm && !menu && st % 8 === 0) tone(a, out, t2, {
        type: "triangle",
        from: 1175,
        dur: 0.05,
        vol: 0.05
      });
    }
    function schedule() {
      if (!a.ready) return;
      const now = a.ctx.currentTime;
      if (nextTime < now - 0.25 || nextTime > now + 1) nextTime = now + 0.05;
      while (nextTime < now + 0.13) {
        playStep(step % 64, nextTime);
        nextTime += base();
        step++;
      }
    }
    function filter() {
      if (!a.ctx) return;
      a.nodes.musicFilter.frequency.setTargetAtTime(scene === "play" ? 2200 + full * 3200 : scene === "menu" ? 3600 : 1300, a.ctx.currentTime, 0.4);
    }
    return {
      start() {
        if (timer) return;
        timer = setInterval(schedule, 25);
        schedule();
        filter();
      },
      stop() {
        clearInterval(timer);
        timer = 0;
      },
      get running() {
        return !!timer;
      },
      get scene() {
        return scene;
      },
      get world() {
        return world;
      },
      get kinds() {
        return kinds;
      },
      setScene(s) {
        if (s !== scene && (s === "menu" || s === "over")) step = 0;
        scene = s;
        filter();
      },
      setWorld(w) {
        if (SONGS[w] && w !== world) {
          world = w;
          step = 0;
        }
      },
      setHouse(k, f, warn) {
        kinds = k;
        full = Math.max(0, Math.min(1, f));
        alarm = !!warn;
        filter();
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/audio/sfx.js
  var SCALE = [
    0,
    2,
    4,
    7,
    9,
    12,
    14,
    16,
    19,
    21,
    24
  ];
  function createSfx(a) {
    const ok = () => a.ready, out = () => a.nodes.sfx, now = () => a.ctx.currentTime, last = {};
    const limit = (key, gap) => {
      const t2 = performance.now();
      if (t2 - (last[key] || -1e9) < gap) return false;
      last[key] = t2;
      return true;
    };
    const bell = (t2, m, v = 0.25) => {
      for (const [k, w] of [
        [
          1,
          1
        ],
        [
          2.76,
          0.4
        ],
        [
          5.4,
          0.18
        ]
      ]) tone(a, out(), t2, {
        type: "sine",
        from: midiToFreq(m) * k,
        dur: 0.9 / k,
        vol: v * w
      });
    };
    const VOICE = {
      k0: [
        150,
        "sawtooth"
      ],
      k1: [
        210,
        "square"
      ],
      k2: [
        430,
        "triangle"
      ],
      k3: [
        120,
        "square"
      ],
      k4: [
        560,
        "triangle"
      ],
      k5: [
        330,
        "sine"
      ],
      sleeper: [
        95,
        "sine"
      ],
      guide: [
        260,
        "triangle"
      ],
      h: [
        85,
        "sawtooth"
      ]
    };
    function voice2(g, mood) {
      const [f, type] = VOICE[g.trait === "honor" ? "h" : g.trait === "sleeper" || g.trait === "guide" ? g.trait : "k" + g.look] || VOICE.k0;
      const n = mood > 0 ? 3 : 2, t2 = now();
      for (let i = 0; i < n; i++) {
        const p = f * (mood > 0 ? 1 + i * 0.22 : mood < 0 ? 1 - i * 0.22 : 1 + i % 2 * 0.12);
        tone(a, out(), t2 + 0.03 + i * 0.085, {
          type,
          from: p * 1.15,
          to: p,
          dur: 0.075,
          vol: type === "sine" ? 0.16 : type === "triangle" ? 0.13 : 0.06,
          attack: 0.012
        });
      }
    }
    return {
      click() {
        if (ok() && limit("click", 40)) pluck(a, out(), now(), 76, 0.22, "triangle", 0.07);
      },
      hover(n) {
        if (ok() && limit("hover", 45)) tone(a, out(), now(), {
          type: "sine",
          from: n ? 780 + n * 40 : 420,
          dur: 0.05,
          vol: n ? 0.09 : 0.04
        });
      },
      pickup(g) {
        if (ok() && limit("pickup", 90)) {
          tone(a, out(), now(), {
            type: "sine",
            from: 260,
            to: 520,
            dur: 0.09,
            vol: 0.12
          });
          if (g) voice2(g, 0);
        }
      },
      place(g, mood) {
        if (!ok()) return;
        const t2 = now();
        tone(a, out(), t2, {
          type: "sine",
          from: 190,
          to: 70,
          dur: 0.12,
          vol: 0.4
        });
        noiseBurst(a, out(), t2, {
          dur: 0.05,
          vol: 0.1,
          type: "lowpass",
          from: 900
        });
        voice2(g, mood);
      },
      ready(chain) {
        if (ok()) pluck(a, out(), now(), 72 + SCALE[Math.min(10, chain)], 0.28, "triangle", 0.12);
      },
      checkout(chain, weight, gold2) {
        if (!ok()) return;
        const t2 = now(), root = 60 + SCALE[Math.min(10, (chain - 1) * 2)], n = Math.min(6, 3 + Math.floor(weight / 3));
        for (let i = 0; i < n; i++) pluck(a, out(), t2 + i * 0.055, root + SCALE[Math.min(10, i * 2)], 0.34, "triangle", 0.3);
        noiseBurst(a, out(), t2, {
          dur: 0.28,
          vol: 0.12,
          type: "highpass",
          from: 1800,
          to: 5e3
        });
        kick(a, out(), t2, 0.4 + Math.min(0.5, chain * 0.1));
        if (chain >= 3 || gold2) bell(t2 + 0.12, root + 24, 0.14);
        for (let i = 0; i < Math.min(6, weight); i++) tone(a, out(), t2 + 0.12 + i * 0.045, {
          type: "square",
          from: 1319 + i % 2 * 440,
          dur: 0.05,
          vol: 0.022
        });
      },
      bell() {
        if (ok()) {
          bell(now(), 88, 0.16);
          bell(now() + 0.14, 88, 0.1);
        }
      },
      no() {
        if (ok() && limit("no", 120)) {
          tone(a, out(), now(), {
            type: "triangle",
            from: 220,
            to: 160,
            dur: 0.12,
            vol: 0.2
          });
        }
      },
      moody() {
        if (ok() && limit("moody", 120)) {
          tone(a, out(), now(), {
            type: "sine",
            from: 500,
            to: 900,
            dur: 0.12,
            vol: 0.12
          });
          tone(a, out(), now() + 0.12, {
            type: "sine",
            from: 900,
            to: 600,
            dur: 0.12,
            vol: 0.12
          });
        }
      },
      drip() {
        if (ok()) for (let i = 0; i < 3; i++) tone(a, out(), now() + i * 0.16, {
          type: "sine",
          from: 700,
          to: 1500,
          dur: 0.05,
          vol: 0.14
        });
      },
      burst() {
        if (ok()) {
          noiseBurst(a, out(), now(), {
            dur: 0.6,
            vol: 0.28,
            type: "bandpass",
            from: 2400,
            to: 700,
            q: 0.7
          });
          tone(a, out(), now(), {
            type: "sine",
            from: 160,
            to: 60,
            dur: 0.2,
            vol: 0.35
          });
        }
      },
      care() {
        if (ok()) for (let i = 0; i < 4; i++) tone(a, out(), now() + i * 0.07, {
          type: "square",
          from: 180 + i % 2 * 120,
          dur: 0.04,
          vol: 0.08
        });
      },
      ghost() {
        if (ok() && limit("ghost", 200)) tone(a, out(), now(), {
          type: "sine",
          from: 330,
          to: 660,
          dur: 0.5,
          vol: 0.12,
          attack: 0.1
        });
      },
      night() {
        if (ok()) [
          76,
          72,
          69,
          64
        ].forEach((m, i) => pluck(a, out(), now() + i * 0.13, m, 0.3, "sine", 0.6));
      },
      pick() {
        if (ok()) [
          67,
          71,
          74,
          79
        ].forEach((m, i) => pluck(a, out(), now() + i * 0.06, m, 0.3, "triangle", 0.25));
      },
      intro() {
        if (ok()) {
          pluck(a, out(), now(), 79, 0.22, "triangle", 0.2);
          pluck(a, out(), now() + 0.09, 84, 0.22, "triangle", 0.3);
        }
      },
      warn() {
        if (ok()) for (let i = 0; i < 2; i++) {
          tone(a, out(), now() + i * 0.2, {
            type: "triangle",
            from: 440,
            dur: 0.12,
            vol: 0.2
          });
          tone(a, out(), now() + i * 0.2 + 0.08, {
            type: "triangle",
            from: 370,
            dur: 0.12,
            vol: 0.2
          });
        }
      },
      full() {
        if (ok()) [
          64,
          60,
          57,
          52
        ].forEach((m, i) => {
          tone(a, out(), now() + i * 0.22, {
            type: "triangle",
            from: midiToFreq(m),
            to: midiToFreq(m - 0.6),
            dur: 0.35,
            vol: 0.28
          });
          tone(a, out(), now() + i * 0.22, {
            type: "sawtooth",
            from: midiToFreq(m - 12),
            dur: 0.3,
            vol: 0.06
          });
        });
      },
      fanfare() {
        if (ok()) [
          [
            60,
            0
          ],
          [
            64,
            0.12
          ],
          [
            67,
            0.24
          ],
          [
            72,
            0.36
          ],
          [
            76,
            0.36
          ],
          [
            79,
            0.36
          ]
        ].forEach(([m, d]) => lead(a, out(), a.nodes.delaySend, now() + d, m, d ? 0.25 : 0.1, 0.5, "sawtooth"));
      },
      record() {
        if (ok()) [
          72,
          76,
          79,
          84,
          79,
          84
        ].forEach((m, i) => pluck(a, out(), now() + i * 0.09, m, 0.36, "square", 0.18));
      },
      coins() {
        if (ok()) for (let i = 0; i < 7; i++) tone(a, out(), now() + i * 0.05, {
          type: "square",
          from: 988 + i % 3 * 330,
          dur: 0.05,
          vol: 0.05
        });
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/input/input.js
  function createInput(el, cb) {
    let active = null;
    const local = (e) => {
      const r = el.getBoundingClientRect();
      return {
        x: e.clientX - r.left,
        y: e.clientY - r.top,
        type: e.pointerType === "mouse" ? "mouse" : "touch"
      };
    };
    el.addEventListener("pointerdown", (e) => {
      cb.onAnyPress?.();
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (active !== null) return;
      active = e.pointerId;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
      }
      const p = local(e);
      cb.onDown(p.x, p.y, p.type);
    });
    el.addEventListener("pointermove", (e) => {
      const p = local(e);
      if (active === e.pointerId) cb.onMove(p.x, p.y, p.type);
      else if (active === null && p.type === "mouse") cb.onHover(p.x, p.y);
    });
    const up = (e, cancelled) => {
      if (active !== e.pointerId) return;
      active = null;
      const p = local(e);
      if (cancelled) cb.onCancel();
      else cb.onUp(p.x, p.y, p.type);
    };
    el.addEventListener("pointerup", (e) => up(e, false));
    el.addEventListener("pointercancel", (e) => up(e, true));
    el.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "mouse" && active === null) cb.onHover(-1, -1);
    });
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    const ARROWS = {
      ArrowLeft: [
        -1,
        0
      ],
      ArrowRight: [
        1,
        0
      ],
      ArrowUp: [
        0,
        -1
      ],
      ArrowDown: [
        0,
        1
      ],
      KeyA: [
        -1,
        0
      ],
      KeyD: [
        1,
        0
      ],
      KeyW: [
        0,
        -1
      ],
      KeyS: [
        0,
        1
      ]
    };
    window.addEventListener("keydown", (e) => {
      cb.onAnyPress?.();
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const range = e.target && e.target.tagName === "INPUT";
      if (ARROWS[e.code]) {
        if (range) return;
        e.preventDefault();
        cb.onArrow(...ARROWS[e.code]);
        return;
      }
      if (e.repeat) return;
      if (e.code === "Enter" || e.code === "NumpadEnter" || e.code === "Space") {
        if (e.target && e.target.tagName === "BUTTON" && e.target.matches(":focus-visible")) return;
        e.preventDefault();
        cb.onEnter();
      } else if (e.code === "KeyH") cb.onCare();
      else if (e.code === "KeyP" || e.code === "Escape") cb.onPause();
      else if (/^(Digit|Numpad)[1-3]$/.test(e.code)) cb.onNumber(Number(e.code.slice(-1)) - 1);
    });
    return {
      get busy() {
        return active !== null;
      },
      drop() {
        active = null;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/ui/icons.js
  var svg = (body, vb = "0 0 24 24") => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;
  var K = "#2b1230";
  var ICONS = {
    gear: svg('<path fill="currentColor" d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm9 4.6v-2.2l-2.3-.6a7 7 0 0 0-.7-1.7l1.2-2-1.6-1.6-2 1.2a7 7 0 0 0-1.7-.7L13.3 3h-2.2l-.6 2.3a7 7 0 0 0-1.7.7l-2-1.2-1.6 1.6 1.2 2a7 7 0 0 0-.7 1.7L3 10.9v2.2l2.3.6c.2.6.4 1.2.7 1.7l-1.2 2 1.6 1.6 2-1.2c.5.3 1.1.5 1.7.7l.6 2.3h2.2l.6-2.3c.6-.2 1.2-.4 1.7-.7l2 1.2 1.6-1.6-1.2-2c.3-.5.5-1.1.7-1.7l2.3-.6Z"/>'),
    hand: svg(`<path fill="#fff" stroke="${K}" stroke-width="1.3" stroke-linejoin="round" d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10l.4-.1V8.6a1.5 1.5 0 0 1 3 0v1.7a1.5 1.5 0 0 1 3 .2v1.2a1.5 1.5 0 0 1 2.6 1v3.6c0 3.6-2.6 6.2-6.2 6.2h-1.6c-2 0-3.5-.9-4.6-2.5L5 15.1a1.6 1.6 0 0 1 2.5-2L9 14.6Z"/>`),
    coin: svg('<circle cx="12" cy="12" r="9" fill="#ffd34d" stroke="#a86a12" stroke-width="2"/><path fill="none" stroke="#a86a12" stroke-width="2" stroke-linecap="round" d="M8.5 15.5V9l3.5 3.6L15.5 9v6.500"/>'),
    play: svg('<path fill="currentColor" d="M7 4.500v15a1 1 0 0 0 1.500.900l12-7.500a1 1 0 0 0 0-1.800l-12-7.500A1 1 0 0 0 7 4.500Z"/>'),
    star: svg('<path fill="currentColor" stroke="#2b1230" stroke-width="1.200" stroke-linejoin="round" d="M12 2l3 6.500 7 .800-5.200 4.800 1.400 7L12 17.600 5.800 21l1.400-7L2 9.300l7-.800z"/>'),
    tasks: svg('<path fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" d="M4 6l2 2 3-4M4 13l2 2 3-4M4 20l2 2 3-4M12 6h9M12 13h9M12 20h9"/>'),
    wardrobe: svg('<path fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" d="M12 8c0-2 2.500-1.800 2.500-4A2.500 2.500 0 0 0 9.500 4"/><path fill="currentColor" d="M12 7.500 22 15v3H2v-3zM5 20h14v2H5z"/>'),
    trophies: svg('<path fill="currentColor" d="M7 3h10v3h4v2a5 5 0 0 1-5 5 5 5 0 0 1-3 2.600V18h3v3H8v-3h3v-2.400A5 5 0 0 1 8 13a5 5 0 0 1-5-5V6h4zm-2 5a3 3 0 0 0 2 2.800V8zm14 0h-2v2.800A3 3 0 0 0 19 8z"/>'),
    book: svg('<path fill="currentColor" d="M4 4a2 2 0 0 1 2-2h13a1 1 0 0 1 1 1v14H6a2 2 0 0 0 0 3h14v2H6a4 4 0 0 1-2-4z"/><path fill="#fff3d9" d="M12 13s-3.500-2-3.500-4.300A1.800 1.800 0 0 1 12 7.500a1.800 1.800 0 0 1 3.500 1.200C15.500 11 12 13 12 13z"/>'),
    bell: svg('<path fill="currentColor" d="M3 18a9 9 0 0 1 18 0zM2 19h20v2.500H2zM10.500 4h3v2.500h3V4.800A1.800 1.800 0 0 0 14.700 3H9.300A1.800 1.800 0 0 0 7.500 4.800"/>'),
    calendar: svg('<path fill="currentColor" d="M4 5h3V2.500h2.500V5h5V2.500H17V5h3a1 1 0 0 1 1 1v14a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 20V6a1 1 0 0 1 1-1z"/><path fill="#fff3d9" d="M5.500 10h13v9h-13z"/><path fill="#c8283c" d="m12 10.800 1.200 2.500 2.700.3-2 1.900.6 2.700-2.500-1.400-2.400 1.400.500-2.700-2-1.900 2.700-.3z"/>'),
    crown: svg(`<path fill="#ffd34d" stroke="${K}" stroke-width="1.500" stroke-linejoin="round" d="M3 19 2 7l5.500 4L12 4l4.500 7L22 7l-1 12z"/>`),
    wrench: svg(`<path fill="#ffd34d" stroke="${K}" stroke-width="1.400" stroke-linejoin="round" d="M21 7.500a5 5 0 0 1-6.600 4.700L6 20.600a2 2 0 0 1-2.800-2.800l8.400-8.400A5 5 0 0 1 17.500 3l-3 3 .900 2.600L18 9.500z"/>`),
    drop: svg(`<path fill="#8adfff" stroke="${K}" stroke-width="1.500" d="M12 2c4 5.500 6.500 8.500 6.500 12.500a6.500 6.500 0 0 1-13 0C5.500 10.500 8 7.500 12 2z"/>`),
    moon: svg(`<path fill="#ffe9b0" stroke="${K}" stroke-width="1.500" d="M15 2.500A9.500 9.500 0 1 0 21.500 16 8.500 8.500 0 0 1 15 2.500z"/>`),
    // extras for the night
    x: {
      balcony: svg(`<path fill="#9b5a6a" stroke="${K}" stroke-width="1.500" stroke-linejoin="round" d="M4 11 12 3l8 8v11H4z"/><path fill="#ffd34d" stroke="${K}" stroke-width="1.300" d="M9 11h6v7H9z"/><path stroke="${K}" stroke-width="1.800" d="M6 17h12M7.500 17v4.500M10.500 17v4.500M13.500 17v4.500M16.500 17v4.500"/>`),
      porter: svg(`<path fill="#c8283c" stroke="${K}" stroke-width="1.500" d="M6 12c0-5 2-8 6-8s6 3 6 8z"/><path fill="#ffd34d" stroke="${K}" stroke-width="1.300" d="M5 11h14v3H5z"/><circle cx="6.500" cy="19" r="3" fill="#8f6bd6" stroke="${K}" stroke-width="1.300"/><circle cx="17.500" cy="19" r="3" fill="#8f6bd6" stroke="${K}" stroke-width="1.300"/><circle cx="12" cy="18.500" r="3.500" fill="#b69cff" stroke="${K}" stroke-width="1.300"/>`),
      walls: svg(`<path fill="#8f6bd6" stroke="${K}" stroke-width="1.500" stroke-linejoin="round" d="M2 15c0-4 2-6 5-6 2.500 0 3 2.500 6 3s9 .500 9 5v2H2z"/><path fill="#fff3d9" stroke="${K}" stroke-width="1.300" d="M2 13.500c0-3 2-4.500 5-4.500 1.500 0 2.300.800 3 1.700C7 11 6 13 5.500 15H2z"/><circle cx="15" cy="13.500" r="2" fill="#ff9fd6" stroke="${K}" stroke-width="1.200"/>`),
      tools: svg(`<path fill="#c8283c" stroke="${K}" stroke-width="1.500" stroke-linejoin="round" d="M2 11h20v10H2z"/><path fill="none" stroke="${K}" stroke-width="2" d="M8 11V7h8v4"/><path fill="#ffd34d" stroke="${K}" stroke-width="1.300" d="M10 13h4v4h-4z"/>`),
      express: svg(`<path fill="#ffd34d" stroke="${K}" stroke-width="1.500" stroke-linejoin="round" d="M13.500 1.500 4 14h6l-1.500 8.500L19 10h-6.500z"/>`),
      plumber: svg(`<path fill="none" stroke="${K}" stroke-width="7" d="M3 8h9a4 4 0 0 1 4 4v9"/><path fill="none" stroke="#a5b2c4" stroke-width="4.200" d="M3 8h9a4 4 0 0 1 4 4v9"/><path fill="none" stroke="#8fc93a" stroke-width="3" stroke-linecap="round" d="m13 5 3 3 6-6"/>`),
      guide: svg(`<path stroke="${K}" stroke-width="2.200" stroke-linecap="round" d="M6 2v20"/><path fill="#5cc8f2" stroke="${K}" stroke-width="1.500" stroke-linejoin="round" d="M6 3h15l-4 4.500 4 4.500H6z"/><path fill="#fff" d="M11 5.200 12 7l2 .2-1.500 1.300.4 2-1.900-1-1.800 1 .4-2L8 7.200 10 7z"/>`),
      tips: svg(`<path fill="#e2f8ff" stroke="${K}" stroke-width="1.500" stroke-linejoin="round" d="M5 9h14l-1 13H6z"/><path fill="#ffd34d" stroke="${K}" stroke-width="1.200" d="M6 14h12l-.600 7H6.600z"/><circle cx="12" cy="5" r="3.200" fill="#ffd34d" stroke="${K}" stroke-width="1.300"/>`),
      fan: svg(`<circle cx="12" cy="12" r="10" fill="#7a4a63" stroke="${K}" stroke-width="1.500"/><g fill="#e2f8ff" stroke="${K}" stroke-width="1.100"><path d="M12 12c-1-4 0-7 3-8 1 3 0 6-3 8z"/><path d="M12 12c4-1 7 0 8 3-3 1-6 0-8-3z"/><path d="M12 12c1 4 0 7-3 8-1-3 0-6 3-8z"/><path d="M12 12c-4 1-7 0-8-3 3-1 6 0 8 3z"/></g><circle cx="12" cy="12" r="1.800" fill="#ffd34d" stroke="${K}" stroke-width="1"/>`)
    }
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/ui/art.js
  function modelGuest(id) {
    const g = {
      id: 1,
      look: 0,
      aura: -1,
      good: 0,
      bad: 0,
      leave: 0,
      want: 0,
      hate: 0,
      weight: 1,
      wide: false,
      trait: ""
    };
    if (id[0] === "k") {
      g.look = g.aura = Number(id[1]);
      return g;
    }
    if (id[0] === "h" && id.length === 2) {
      g.look = Number(id[1]);
      g.trait = "honor";
      g.wide = true;
      return g;
    }
    if (id === "twin" || id === "moody") {
      g.look = g.aura = id === "twin" ? 1 : 2;
      g.trait = id;
      g.timer = 2;
      return g;
    }
    g.trait = id;
    return g;
  }
  function createArt(renderer) {
    const A = renderer.art;
    function house(c, w, h, look2, world = "grusel") {
      const skin = {
        facade: SKIN_FACADE[look2.facade] || null,
        light: SKIN_LIGHT[look2.light] || SKIN_LIGHT.std,
        paper: SKIN_PAPER[look2.paper] || "plain",
        flag: look2.flag
      };
      const cw = Math.min(w / 4.7, h / 5.2 * 1.35), ch = Math.min(h / 5.2, cw * 1.1), pad3 = Math.min(cw, ch) * 0.13;
      const L = {
        x: (w - cw * 4) / 2,
        y: h * 0.13 - ch * 0.2,
        w: cw * 4,
        h: ch * 6,
        cw,
        ch,
        pad: pad3,
        g: ch * 0.7,
        wall: Math.max(1, ch * 0.045),
        land: false
      };
      A.paintSky(c, w, h, world, h);
      A.paintHotel(c, L, world, skin);
      for (let i = 4; i < 24; i++) {
        const col = i % 4, row = Math.floor(i / 4), k = [
          0,
          2,
          "empty",
          1,
          4,
          "empty",
          5,
          3
        ][i * 5 % 8];
        const img = document.createElement("canvas");
        img.width = Math.ceil(cw * 2);
        img.height = Math.ceil(ch * 2);
        const x = img.getContext("2d");
        x.scale(2, 2);
        A.paintRoom(x, cw - L.wall, ch - L.wall, k, {
          paper: skin.paper,
          light: skin.light === "rainbow" ? "255,214,130" : skin.light,
          world
        });
        const X = L.x + col * cw, Y = L.y + row * ch;
        c.drawImage(img, X, Y, cw, ch);
        c.strokeStyle = "#2b1230";
        c.lineWidth = L.wall;
        c.strokeRect(X, Y, cw - L.wall, ch - L.wall);
        if (typeof k === "number") A.drawGuest(c, modelGuest("k" + k), X + cw / 2, Y + ch * 0.86, L.g, {
          mood: 1,
          t: i
        });
      }
      if (skin.flag) {
        const X = w / 2, Y = L.y + ch * 0.4;
        c.strokeStyle = "#2b1230";
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(X, Y);
        c.lineTo(X, Y - ch * 0.75);
        c.stroke();
        A.flag(c, skin.flag, X, Y - ch * 0.75, ch * 0.62, ch * 0.4, 0.4);
      }
    }
    const PAINT = {
      guest(c, w, h, id, state) {
        const s = Math.min(w, h) * (id[0] === "h" && id.length === 2 ? 0.62 : 0.72);
        A.drawGuest(c, modelGuest(id), w / 2, h * 0.92, s, {
          mood: state === "off" ? 0 : 1,
          t: 0.6
        });
        if (state === "off") {
          c.globalCompositeOperation = "source-atop";
          c.fillStyle = "#8b7a86";
          c.fillRect(0, 0, w, h);
          c.globalCompositeOperation = "source-over";
        }
      },
      sign(c, w, h, k) {
        A.sign(c, Number(k), w / 2, h / 2, Math.min(w, h) * 0.4);
      },
      porter(c, w, h, outfit) {
        A.porter(c, w / 2, h * 0.96, Math.min(w, h) * 0.7, outfit, {
          t: 0.4,
          mood: 1,
          wave: true
        });
      },
      sad(c, w, h, outfit) {
        A.porter(c, w / 2, h * 0.96, Math.min(w, h) * 0.7, outfit, {
          t: 0.4,
          mood: -1,
          sad: true
        });
      },
      spider(c, w, h, mood) {
        A.spider(c, w / 2, h * 0.95, Math.min(w, h) * 0.86, {
          mood: Number(mood || 0),
          t: 0.4
        });
      },
      hotel(c, w, h, json) {
        house(c, w, h, JSON.parse(decodeURIComponent(json)));
      },
      item(c, w, h, id) {
        const it = BY_ID[id];
        if (it.slot === "outfit") {
          PAINT.porter(c, w, h, it.key);
          return;
        }
        if (it.slot === "flag") {
          if (it.key) A.flag(c, it.key, w * 0.14, h * 0.2, w * 0.72, h * 0.56, 0.4);
          else {
            c.strokeStyle = "#8a6a80";
            c.lineWidth = 3;
            c.setLineDash([
              5,
              4
            ]);
            c.strokeRect(w * 0.18, h * 0.24, w * 0.64, h * 0.48);
          }
          return;
        }
        if (it.slot === "paper") {
          A.paintRoom(c, w, h, 1, {
            paper: SKIN_PAPER[it.key],
            light: SKIN_LIGHT.std,
            world: "grusel"
          });
          return;
        }
        if (it.slot === "light") {
          const l = SKIN_LIGHT[it.key], g = l === "rainbow" ? c.createLinearGradient(0, 0, w, h) : c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w * 0.6);
          if (l === "rainbow") AURA.forEach((a, i) => g.addColorStop(i / 5, a.main));
          else {
            g.addColorStop(0, "#fff");
            g.addColorStop(0.35, `rgb(${l})`);
            g.addColorStop(1, `rgba(${l},.1)`);
          }
          c.fillStyle = "#33163c";
          c.fillRect(0, 0, w, h);
          c.fillStyle = g;
          c.fillRect(w * 0.2, h * 0.14, w * 0.6, h * 0.72);
          c.strokeStyle = "#2b1230";
          c.lineWidth = 3;
          c.strokeRect(w * 0.2, h * 0.14, w * 0.6, h * 0.72);
          c.beginPath();
          c.moveTo(w / 2, h * 0.14);
          c.lineTo(w / 2, h * 0.86);
          c.moveTo(w * 0.2, h / 2);
          c.lineTo(w * 0.8, h / 2);
          c.stroke();
          return;
        }
        const f = SKIN_FACADE[it.key] || [
          HOTEL.grusel.facade,
          HOTEL.grusel.facade2
        ];
        c.fillStyle = f[0];
        c.fillRect(0, 0, w, h);
        c.fillStyle = f[1];
        const bh = h / 5, bw = w / 3;
        for (let r = 0; r < 5; r++) for (let k = -1; k < 4; k++) c.fillRect(k * bw + (r % 2 ? bw / 2 : 0) + 2, r * bh + 2, bw - 4, bh - 4);
        c.fillStyle = "#ffd98a";
        c.strokeStyle = "#2b1230";
        c.lineWidth = 3;
        c.beginPath();
        c.roundRect(w * 0.34, h * 0.24, w * 0.32, h * 0.52, [
          w * 0.16,
          w * 0.16,
          2,
          2
        ]);
        c.fill();
        c.stroke();
      }
    };
    return function paint(root) {
      for (const cv of root.querySelectorAll("canvas[data-art]")) {
        const w = Number(cv.dataset.w) || cv.clientWidth || 48, h = Number(cv.dataset.h) || cv.clientHeight || 48;
        cv.style.width ||= w + "px";
        cv.style.height ||= h + "px";
        const [kind, id, state] = cv.dataset.art.split(":");
        try {
          renderer.thumb(cv, w, h, (c) => PAINT[kind]?.(c, w, h, id, state));
        } catch (e) {
          console.warn("art", cv.dataset.art, e);
        }
      }
    };
  }
  var art = (what, w, h = w) => `<canvas data-art="${what}" data-w="${w}" data-h="${h}" aria-hidden="true"></canvas>`;

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/meta/progression.js
  var pad2 = (n) => String(n).padStart(2, "0");
  var dayKey = (d = /* @__PURE__ */ new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  var daysBetween = (a, b) => Math.round((Date.parse(b + "T12:00:00") - Date.parse(a + "T12:00:00")) / 864e5);
  var xpForLevel = (lv) => META.xpLevel.base + META.xpLevel.per * (lv - 1);
  function levelOf(xp) {
    let lv = 1, rest = Math.max(0, Math.floor(xp));
    while (rest >= xpForLevel(lv)) {
      rest -= xpForLevel(lv);
      lv++;
    }
    return {
      level: lv,
      into: rest,
      need: xpForLevel(lv)
    };
  }
  var coinsForRun = (r) => Math.round(r.score * META.coinsPerPoint + r.day * META.coinsPerDay);
  var xpForRun = (r) => Math.round(r.score * META.xpPerPoint + r.day * META.xpPerDay);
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
      unlocked
    };
  }
  function medalsOfRun(r) {
    const out = {};
    for (let h = 0; h < HOTELS.length; h++) {
      if (r.day <= (h + 1) * HOTEL_DAYS) continue;
      const s = r.hotelScore[h] || 0;
      out[h] = s >= MEDAL_SCORE[h][1] ? 3 : s >= MEDAL_SCORE[h][0] ? 2 : 1;
    }
    return out;
  }
  var TASKS = [
    {
      id: "guests",
      base: 60,
      per: 5,
      coins: 60,
      xp: 60
    },
    {
      id: "score",
      base: 2500,
      per: 250,
      coins: 70,
      xp: 70
    },
    {
      id: "day",
      base: 5,
      per: 0.4,
      coins: 70,
      xp: 70,
      max: true,
      cap: 16
    },
    {
      id: "chains",
      base: 2,
      per: 0.3,
      coins: 60,
      xp: 60
    },
    {
      id: "group",
      base: 5,
      per: 0.12,
      coins: 60,
      xp: 60,
      max: true,
      cap: 9
    },
    {
      id: "honors",
      base: 1,
      per: 0.2,
      coins: 80,
      xp: 80,
      from: 2
    },
    {
      id: "runs",
      base: 2,
      per: 0.05,
      coins: 50,
      xp: 50,
      cap: 4
    },
    {
      id: "pipes",
      base: 2,
      per: 0.3,
      coins: 60,
      xp: 60,
      from: 3
    }
  ];
  var hashStr = (str) => {
    let h = 7;
    for (const ch of str) h = h * 31 + ch.charCodeAt(0) >>> 0;
    return h;
  };
  function ensureMissions(save, today = dayKey()) {
    if (save.missions.date === today && save.missions.list.length) return false;
    const lv = levelOf(save.profile.xp).level, pool = TASKS.filter((m) => lv >= (m.from || 1)), list = [];
    let s = hashStr(today) || 1;
    while (list.length < 3 && pool.length) {
      s = Math.imul(s, 1103515245) + 12345 >>> 0;
      const m = pool.splice((s >>> 8) % pool.length, 1)[0];
      list.push({
        id: m.id,
        target: Math.min(m.cap || Infinity, Math.max(1, Math.round(m.base + m.per * (lv - 1)))),
        progress: 0,
        coins: m.coins,
        xp: m.xp,
        done: false,
        max: !!m.max
      });
    }
    save.missions = {
      date: today,
      list
    };
    return true;
  }
  var counts = (r) => ({
    guests: r.left,
    score: r.score,
    day: r.day,
    chains: r.chains3,
    group: r.bestGroup,
    honors: r.honors,
    runs: 1,
    pipes: r.repaired || 0
  });
  function advanceMissions(save, r) {
    const done = [], n = counts(r);
    for (const m of save.missions.list) {
      if (m.done) continue;
      m.progress = Math.min(m.target, m.max ? Math.max(m.progress, n[m.id] || 0) : m.progress + (n[m.id] || 0));
      if (m.progress >= m.target) {
        m.done = true;
        save.coins += m.coins;
        done.push(m);
      }
    }
    return done;
  }
  function checkStreak(save, today = dayKey()) {
    const s = save.streak;
    if (s.last === today) return null;
    if (!s.last) s.count = 1;
    else {
      const gap = daysBetween(s.last, today);
      if (gap <= 0) return null;
      s.count = gap === 1 ? s.count + 1 : 1;
    }
    s.last = today;
    s.best = Math.max(s.best, s.count);
    const day = (s.count - 1) % 7 + 1, coins = META.streakCoins[day - 1];
    save.coins += coins;
    if (day === 7) save.chest.pending++;
    return {
      day,
      coins,
      chest: day === 7
    };
  }
  var BOOK = [
    "k0",
    "k1",
    "k2",
    "k3",
    "k4",
    "k5",
    "sleeper",
    "twin",
    "moody",
    "guide",
    "h0",
    "h1",
    "h2",
    "h3",
    "h4"
  ];
  var starSteps = (id) => META.bookStars[id[0] === "h" ? "honor" : "guest"];
  var starsOf = (id, n) => starSteps(id).filter((x) => n >= x).length;
  var nextStar = (id, n) => starSteps(id).find((x) => n < x) || null;
  function advanceBook(save, kinds) {
    const got = [];
    for (const [id, n] of Object.entries(kinds || {})) {
      if (!BOOK.includes(id)) continue;
      const before = starsOf(id, save.book[id] || 0);
      save.book[id] = (save.book[id] || 0) + n;
      const after = starsOf(id, save.book[id]);
      for (let k = before; k < after; k++) save.coins += META.bookCoins[k];
      if (after > before) got.push({
        id,
        stars: after,
        first: before === 0
      });
    }
    return got;
  }
  var gold = (s) => Object.values(s.medals).filter((m) => m === 3).length;
  var ACHIEVEMENTS = [
    {
      id: "day10",
      test: (s) => s.best.day >= 10,
      xp: 80
    },
    {
      id: "day14",
      test: (s) => s.best.day >= 14,
      xp: 200
    },
    {
      id: "day18",
      test: (s) => s.best.day >= 18,
      xp: 400
    },
    {
      id: "score4k",
      test: (s) => s.best.score >= 4e3,
      xp: 100
    },
    {
      id: "score8k",
      test: (s) => s.best.score >= 8e3,
      xp: 250
    },
    {
      id: "score15k",
      test: (s) => s.best.score >= 15e3,
      xp: 500
    },
    {
      id: "guests500",
      test: (s) => s.stats.guests >= 500,
      xp: 100
    },
    {
      id: "guests5k",
      test: (s) => s.stats.guests >= 5e3,
      xp: 400
    },
    {
      id: "chain4",
      test: (s) => s.stats.bestChain >= 4,
      xp: 120
    },
    {
      id: "chain6",
      test: (s) => s.stats.bestChain >= 6,
      xp: 400
    },
    {
      id: "group8",
      test: (s) => s.stats.bestGroup >= 8,
      xp: 150
    },
    {
      id: "group12",
      test: (s) => s.stats.bestGroup >= 12,
      xp: 400
    },
    {
      id: "honor1",
      test: (s) => s.stats.honors >= 1,
      xp: 60
    },
    {
      id: "honor25",
      test: (s) => s.stats.honors >= 25,
      xp: 300
    },
    {
      id: "gold1",
      test: (s) => gold(s) >= 1,
      xp: 120
    },
    {
      id: "gold3",
      test: (s) => gold(s) >= 3,
      xp: 400
    },
    {
      id: "book",
      test: (s) => BOOK.every((id) => s.book[id] > 0),
      xp: 500
    },
    {
      id: "rivals",
      test: (s) => s.rival.beaten.every((n) => n > 0),
      xp: 400
    },
    {
      id: "streak7",
      test: (s) => s.streak.best >= 7,
      xp: 200
    },
    {
      id: "wardrobe",
      test: (s) => s.cosmetics.owned.length >= ITEMS.length * 0.6,
      xp: 500
    }
  ];
  function checkAchievements(save, today) {
    const got = [];
    for (const a of ACHIEVEMENTS) if (!save.achievements[a.id] && a.test(save)) {
      save.achievements[a.id] = today;
      got.push(a);
    }
    return got;
  }
  function openChest(save, rnd = Math.random) {
    if (save.chest.pending <= 0) return null;
    save.chest.pending--;
    save.chest.opened++;
    const coins = META.chest.coins + META.chest.perDay * save.best.day;
    save.coins += coins;
    const skin = randomUnowned(save.cosmetics, rnd);
    if (skin) grant(save.cosmetics, skin);
    const lv = addXp(save, META.chest.xp);
    return {
      coins,
      skin,
      xp: META.chest.xp,
      levelUp: lv.after.level > lv.before.level ? lv.after.level : 0,
      unlocked: lv.unlocked
    };
  }
  function applyRun(save, r, today = dayKey()) {
    const coins = coinsForRun(r), levelBefore = levelOf(save.profile.xp);
    save.coins += coins;
    const medals = [];
    if (!r.daily) {
      for (const [h, m] of Object.entries(medalsOfRun(r))) if (m > (save.medals[h] || 0)) {
        save.medals[h] = m;
        medals.push({
          hotel: Number(h),
          medal: m
        });
      }
    }
    const chest = save.stats.runs > 0 && save.stats.runs % META.chestEvery === 0;
    if (chest) save.chest.pending++;
    const book = advanceBook(save, r.kinds);
    const xp0 = xpForRun(r), l1 = addXp(save, xp0);
    ensureMissions(save, today);
    const missions = advanceMissions(save, r), xp1 = missions.reduce((a, m) => a + m.xp, 0), l2 = addXp(save, xp1);
    const achievements = checkAchievements(save, today), xp2 = achievements.reduce((a, x) => a + x.xp, 0), l3 = addXp(save, xp2);
    return {
      coins,
      xp: xp0 + xp1 + xp2,
      medals,
      missions,
      achievements,
      chest,
      book,
      unlocked: [
        ...l1.unlocked,
        ...l2.unlocked,
        ...l3.unlocked
      ],
      levelBefore,
      levelAfter: levelOf(save.profile.xp)
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/ui/meta-screens.js
  function skinName(id) {
    const it = BY_ID[id];
    return !it ? id : it.slot === "flag" && it.key && NATIONS[it.key] ? t("nation." + it.key) : t("skin." + id);
  }
  var bookName = (id) => id[0] === "h" && id.length === 2 ? t("honor." + HONOR[Number(id[1])]) : t("guest." + id);
  function addMetaScreens(screens, show, cb, paint) {
    const save = () => cb.save();
    const bar = (k) => `<span class="xpbar"><i style="transform:scaleX(${Math.max(0, Math.min(1, k))})"></i></span>`;
    const chip = (n) => `<span class="coin-chip">${ICONS.coin}<b>${formatNumber(n)}</b></span>`;
    const on = (el, sel, fn) => el.querySelectorAll(sel).forEach((b) => b.addEventListener("click", () => fn(b)));
    const frame = (name, title, body, extra = "") => {
      const el = show(name, `<div class="page"><header><button class="icon-btn back primary-action" aria-label="${t("back")}">\u2039</button><h2>${title}</h2>${chip(save().coins)}</header>${extra}<div class="scroll body">${body}</div></div>`);
      on(el, ".back", () => cb.onMenu());
      cb.markSeen(name);
      return el;
    };
    const taskRow = (m) => `<div class="task ${m.done ? "done" : ""}"><div class="task-text">${t("task." + m.id, {
      n: formatNumber(m.target)
    })}</div>
    <div class="task-bar"><i style="transform:scaleX(${m.progress / m.target})"></i><span>${m.done ? "\u2713" : `${formatNumber(m.progress)} / ${formatNumber(m.target)}`}</span></div>
    <div class="task-prize">${ICONS.coin}<b>${m.coins}</b></div></div>`;
    const chestLine = (s) => s.chest.pending > 0 ? `<button class="btn chest-btn"><span class="suitcase"></span><span>${t("chest.open")}${s.chest.pending > 1 ? ` (${s.chest.pending})` : ""}</span></button>` : `<div class="note">${((n) => t(n === 1 ? "chest.next1" : "chest.next", {
      n
    }))(META.chestEvery - s.stats.runs % META.chestEvery)}</div>`;
    screens.metaBar = (info) => `
    <div class="meta-top"><span class="lvchip"><b>${info.level.level}</b>${bar(info.level.into / info.level.need)}</span>${chip(info.coins)}</div>`;
    screens.menuRow = (info) => `
    <div class="menu-row">${[
      "tasks",
      "wardrobe",
      "book",
      "trophies"
    ].map((k) => `<button class="mbtn" data-go="${k}"><span class="mico">${ICONS[k]}</span><b>${t("menu." + k)}</b>${info.news[k] ? '<i class="dot"></i>' : ""}</button>`).join("")}</div>`;
    screens.rewardBlock = (r) => {
      const s = save(), news = [
        ...r.medals.map((m) => `<div class="news medal m${m.medal}">${ICONS.star}<span><small>${t("hotel." + HOTELS[m.hotel])}</small><b>${t("medal." + m.medal)}</b></span></div>`),
        ...r.achievements.map((a) => `<div class="news">${ICONS.trophies}<span><small>${t("new.ach")}</small><b>${t("ach." + a.id)}</b></span></div>`),
        ...r.unlocked.map((id) => `<div class="news">${art("item:" + id, 34)}<span><small>${t("new.skin")}</small><b>${skinName(id)}</b></span></div>`),
        ...r.book.filter((b) => b.stars > 1 || b.first).slice(0, 2).map((b) => `<div class="news">${art("guest:" + b.id, 34)}<span><small>${t("menu.book")}</small><b>${bookName(b.id)} ${"\u2605".repeat(b.stars)}</b></span></div>`)
      ].join("");
      return `<div class="rewards">
      <div class="gain"><span class="coin-gain">${ICONS.coin}<b class="ccount">+0</b></span>
      <span class="lvlrow"><b class="lv">${r.levelBefore.level}</b>${bar(r.levelBefore.into / r.levelBefore.need)}<small>+${r.xp} XP</small></span></div>
      ${news ? `<div class="news-row">${news}</div>` : ""}
      <div class="tasks mini">${s.missions.list.map(taskRow).join("")}</div>${chestLine(s)}</div>`;
    };
    screens.animateRewards = (el, r) => {
      const cc = el.querySelector(".ccount"), t0 = performance.now();
      const coins = () => {
        if (!cc.isConnected || cc.dataset.done) return;
        const u = Math.min(1, Math.max(0, performance.now() - t0 - 400) / 1e3);
        cc.textContent = "+" + formatNumber(Math.round(r.coins * (1 - (1 - u) ** 3)));
        if (u < 1) setTimeout(coins, 30);
        else cb.onCoins?.();
      };
      coins();
      const row = el.querySelector(".lvlrow"), fill = row.querySelector(".xpbar i"), lv = row.querySelector(".lv");
      let level = r.levelBefore.level, k = r.levelBefore.into / r.levelBefore.need;
      const goal = r.levelAfter, end = goal.into / goal.need;
      const step = () => {
        if (!el.isConnected) return;
        k = Math.min(level < goal.level ? 1 : end, k + 0.03);
        fill.style.transform = `scaleX(${k})`;
        if (k >= 1 && level < goal.level) {
          level++;
          k = 0;
          lv.textContent = level;
          row.classList.remove("up");
          void row.offsetWidth;
          row.classList.add("up");
          cb.onLevelUp?.(level);
        }
        if (level < goal.level || k < end) setTimeout(step, 24);
      };
      setTimeout(step, 700);
      on(el, ".chest-btn", (b) => cb.onOpenChest(() => {
        if (save().chest.pending <= 0) b.remove();
      }));
    };
    screens.chest = (res, after) => {
      const el = document.createElement("div");
      el.className = "chest-pop";
      el.innerHTML = `<div class="chest-in"><div class="case"><i class="lid"></i><i class="box"></i></div><h2>${t("chest.title")}</h2>
      <div class="chest-items"><span>${ICONS.coin}<b>+${formatNumber(res.coins)}</b></span><span><b>+${res.xp} XP</b></span>${res.skin ? `<span class="skin r-${BY_ID[res.skin].rarity}">${art("item:" + res.skin, 64)}<b>${skinName(res.skin)}</b><small>${t("rarity." + BY_ID[res.skin].rarity)}</small></span>` : ""}</div>
      <button class="btn primary ok">${t("ok")}</button></div>`;
      el.addEventListener("pointerdown", (e) => e.stopPropagation());
      el.querySelector(".ok").addEventListener("click", () => {
        el.remove();
        after?.();
      });
      document.getElementById("app").appendChild(el);
      paint(el);
      setTimeout(() => el.classList.add("open"), 40);
    };
    screens.tasks = () => {
      cb.ensureMissions();
      const s = save(), day = s.streak.count ? (s.streak.count - 1) % 7 + 1 : 0;
      const el = frame("tasks", t("menu.tasks"), `
      <div class="tasks">${s.missions.list.map(taskRow).join("")}</div><div class="note">${t("tasks.new")}</div>
      <h3>${t("streak.title")}</h3>
      <div class="streak">${META.streakCoins.map((c, i) => `<div class="sday ${i < day ? "on" : ""}"><small>${i + 1}</small>${i === 6 ? '<span class="suitcase"></span>' : ICONS.coin}<b>${c}</b></div>`).join("")}</div>
      <h3>${t("chest.title")}</h3>${chestLine(s)}`);
      on(el, ".chest-btn", () => cb.onOpenChest(() => screens.tasks()));
    };
    let trying = null;
    screens.wardrobe = (slot = "outfit", tryId = null) => {
      const s = save(), items = ITEMS.filter((i) => i.slot === slot);
      trying = tryId;
      const lk = look(s.cosmetics, trying), it = trying && BY_ID[trying], owned = !it || s.cosmetics.owned.includes(it.id), price = it ? priceOf(it.id) : 0;
      const el = frame("wardrobe", t("menu.wardrobe"), `<div class="skins">${items.map((x) => {
        const has = s.cosmetics.owned.includes(x.id), worn = s.cosmetics.equipped[slot] === x.id, lv = levelOfUnlock(x.id);
        return `<button class="skin r-${x.rarity} ${has ? "" : "locked"} ${worn ? "on" : ""} ${trying === x.id ? "try" : ""}" data-id="${x.id}">${art("item:" + x.id, 56)}<b>${skinName(x.id)}</b><small>${worn ? t("ward.worn") : has ? t("rarity." + x.rarity) : `${ICONS.coin}${formatNumber(priceOf(x.id))}`}</small>${!has && lv ? `<em>${t("ward.level", {
          n: lv
        })}</em>` : ""}</button>`;
      }).join("")}</div><div class="note">${t("ward.note")}</div>`, `
      <div class="preview"><canvas class="prev-house" data-art="hotel:${encodeURIComponent(JSON.stringify(lk))}" data-w="210" data-h="150"></canvas><div class="prev-side">${art("porter:" + lk.outfit, 92)}
      ${it && !owned ? `<button class="btn primary buy" ${s.coins < price ? "disabled" : ""}>${ICONS.coin}${formatNumber(price)}</button>` : ""}</div></div>
      <div class="tabs">${SLOTS.map((x) => `<button class="tab ${x === slot ? "on" : ""}" data-slot="${x}">${t("slot." + x)}</button>`).join("")}</div>`);
      on(el, ".tab", (b) => screens.wardrobe(b.dataset.slot));
      on(el, ".skin", (b) => {
        const id = b.dataset.id;
        if (s.cosmetics.owned.includes(id)) {
          cb.onEquip(id);
          screens.wardrobe(slot);
        } else screens.wardrobe(slot, id);
      });
      on(el, ".buy", () => {
        if (cb.onBuy(trying)) {
          cb.onEquip(trying);
          screens.wardrobe(slot);
        }
      });
    };
    screens.trophies = () => {
      const s = save();
      frame("trophies", t("menu.trophies"), `
      <h3>${t("medals.title")}</h3>
      <div class="medal-row">${HOTELS.map((h, k) => {
        const m = s.medals[k] || 0;
        return `<div class="hmedal m${m}"><i>${ICONS.star}</i><b>${t("hotel." + h)}</b><small>${m ? t("medal." + m) : t("medal.days", {
          a: k * 4 + 1,
          b: k * 4 + 4
        })}</small>${m && m < 3 ? `<small>${t("medal.next", {
          n: formatNumber(MEDAL_SCORE[k][m - 1])
        })}</small>` : ""}</div>`;
      }).join("")}</div>
      <h3>${t("ach.title")} ${Object.keys(s.achievements).length}/${ACHIEVEMENTS.length}</h3>
      <div class="ach-list">${ACHIEVEMENTS.map((a) => `<div class="ach ${s.achievements[a.id] ? "got" : ""}">${ICONS.star}<span>${t("ach." + a.id)}</span><small>${s.achievements[a.id] ? "\u2713" : `+${a.xp} XP`}</small></div>`).join("")}</div>`);
    };
    screens.book = () => {
      const s = save();
      frame("book", t("menu.book"), `<div class="book">${BOOK.map((id) => {
        const n = s.book[id] || 0, st = starsOf(id, n), nx = nextStar(id, n), known = n > 0 || s.met[id];
        return `<div class="page-card ${known ? "" : "unknown"}">${art(`guest:${id}${known ? "" : ":off"}`, 78)}<b>${known ? bookName(id) : "???"}</b><span class="stars">${[
          1,
          2,
          3
        ].map((k) => `<i class="${k <= st ? "on" : ""}">${ICONS.star}</i>`).join("")}</span><small>${known ? t("book." + (id[0] === "h" && id.length === 2 ? "honor" : id)) : t("book.unknown")}</small><em>${nx ? `${formatNumber(n)} / ${formatNumber(nx)}` : formatNumber(n)}</em></div>`;
      }).join("")}</div>`);
    };
    return screens;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/ui/screens.js
  function createScreens(app, cb, paint) {
    const host = app.querySelector(".screens");
    let current2 = null, backTo = null;
    function show(name, html, cls = "") {
      const keep = current2 === name ? host.querySelector(".scroll")?.scrollTop || 0 : 0;
      host.innerHTML = "";
      const el = document.createElement("section");
      el.className = `screen ${name} ${cls}`;
      el.innerHTML = html;
      host.appendChild(el);
      current2 = name;
      el.addEventListener("pointerdown", (e) => {
        cb.onAnyPress?.();
        e.stopPropagation();
      });
      el.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (b && !b.disabled) cb.onClick?.();
      });
      paint(el);
      if (keep) {
        const s = el.querySelector(".scroll");
        if (s) s.scrollTop = keep;
      }
      return el;
    }
    const on = (el, sel, fn) => el.querySelectorAll(sel).forEach((b) => b.addEventListener("click", (e) => fn(b, e)));
    const outfit = () => look(cb.save().cosmetics).outfit;
    const screens = {
      get current() {
        return current2;
      },
      hide() {
        host.innerHTML = "";
        current2 = null;
      },
      primary() {
        return host.querySelector(".primary-action");
      },
      title(info) {
        const el = show("title", `
        <div class="logo"><span>MON</span><span>STAY</span></div>
        <div class="title-side">
          ${info.meta ? screens.metaBar(info.meta) : `<div class="claim">${t("title.claim")}</div>`}
          <div class="title-bottom">
          ${info.best > 0 ? `<div class="title-best">${ICONS.crown}<span>${t("title.best", {
          n: formatNumber(info.best),
          d: info.day
        })}</span></div>` : ""}
          <button class="btn play primary-action">${t(info.resume ? "title.resume" : "title.play")}${info.resume ? `<small>${t("day", {
          n: info.resume
        })}</small>` : info.rival ? `<small>${t("title.rival", {
          name: t("rival." + info.rival.id),
          n: formatNumber(info.rival.score)
        })}</small>` : ""}</button>
          ${info.daily ? `<button class="btn daily-btn">${ICONS.calendar}<span>${t("title.daily")}<small>${info.daily.resume ? t("title.dailyResume") : info.daily.best ? t("title.dailyBest", {
          n: formatNumber(info.daily.best)
        }) : t("title.dailyNew")}</small></span>${info.daily.best || info.daily.resume ? "" : '<i class="dot"></i>'}</button>` : ""}
          ${info.meta ? screens.menuRow(info.meta) : info.keys ? `<div class="keys">${t("title.keys")}</div>` : ""}
          </div>
        </div>
        <button class="icon-btn settings-btn" aria-label="${t("set.title")}">${ICONS.gear}</button>`, info.meta ? "full" : "first");
        on(el, ".play", () => cb.onPlay());
        on(el, ".daily-btn", () => cb.onDaily());
        on(el, "[data-go]", (b) => screens[b.dataset.go]());
        on(el, ".settings-btn", () => {
          backTo = () => cb.onMenu();
          screens.settings();
        });
      },
      pause() {
        const s = cb.runInfo();
        const el = show("pause", `<div class="sheet">
        <h2>${t("pause.title")}</h2>
        ${s.extras.length ? `<div class="xrow">${s.extras.map((x) => `<span title="${t(`x.${x.id}.name`)}">${ICONS.x[x.id] || art("sign:" + (x.aura ?? 0), 26)}${x.n > 1 ? `<b>\xD7${x.n}</b>` : ""}</span>`).join("")}</div>` : ""}
        <button class="btn primary resume primary-action">${t("pause.resume")}</button>
        <div class="row">
          <button class="btn small settings-open">${t("pause.settings")}</button>
          <button class="btn small restart">${t("pause.restart")}</button>
          <button class="btn small menu">${t("pause.menu")}</button>
        </div>
        <div class="note">${t("pause.saved")}</div></div>`);
        on(el, ".resume", () => cb.onResume());
        let sure = false;
        on(el, ".restart", (b) => {
          if (!sure) {
            sure = true;
            b.textContent = t("pause.sure");
            b.classList.add("warn");
            return;
          }
          cb.onRestart();
        });
        on(el, ".menu", () => cb.onMenu());
        on(el, ".settings-open", () => {
          backTo = () => screens.pause();
          screens.settings();
        });
      },
      settings() {
        const s = cb.getSettings();
        const toggle = (key, label) => `<div class="set-row"><span>${t(label)}</span><button class="toggle ${s[key] ? "on" : ""}" data-key="${key}" aria-label="${t(label)}"><i></i></button></div>`;
        const choice = (key, label, values, lab) => `<div class="set-row"><span>${t(label)}</span><div class="choices">${values.map((v) => `<button class="choice ${s[key] === v ? "on" : ""}" data-key="${key}" data-value="${v}">${lab(v)}</button>`).join("")}</div></div>`;
        const range = (key, label) => `<div class="set-row"><span>${t(label)}</span><input type="range" aria-label="${t(label)}" min="0" max="1" step="0.05" value="${s[key]}" data-key="${key}"></div>`;
        const el = show("settings", `<div class="sheet">
        <h2>${t("set.title")}</h2>
        <div class="settings-list scroll">
          ${range("music", "set.music")}${range("sfx", "set.sfx")}
          ${choice("hand", "set.hand", [
          "right",
          "left"
        ], (v) => t("set.hand." + v))}
          ${choice("tap", "set.tap", [
          "twice",
          "once"
        ], (v) => t("set.tap." + v))}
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
        <button class="btn primary back primary-action">${t("back")}</button></div>`);
        el.querySelectorAll("input[type=range]").forEach((r) => r.addEventListener("input", () => cb.onSetting(r.dataset.key, Number(r.value))));
        on(el, ".toggle", (b) => {
          const v = !cb.getSettings()[b.dataset.key];
          cb.onSetting(b.dataset.key, v);
          b.classList.toggle("on", v);
        });
        on(el, ".choice", (b) => {
          cb.onSetting(b.dataset.key, b.dataset.value);
          if (b.dataset.key === "lang") {
            screens.settings();
            return;
          }
          el.querySelectorAll(`.choice[data-key="${b.dataset.key}"]`).forEach((x) => x.classList.toggle("on", x === b));
        });
        on(el, ".back", () => {
          const f = backTo;
          backTo = null;
          (f || cb.onMenu)();
        });
      },
      // n: { day, left, score, free, offer, extras, next, honor, hotel, ghost }
      night(n) {
        const pic = (o) => o.id === "fixture" ? art("sign:" + o.aura, 46) : ICONS.x[o.id] || "";
        const news = n.hotel ? t("night.hotel", {
          name: t("hotel." + n.hotel)
        }) : n.honor ? t("night.honor", {
          name: n.honor
        }) : "";
        const el = show("night", `
        <div class="night-head"><span class="moon">${ICONS.moon}</span><h2>${t("night.title", {
          n: n.day
        })}</h2>
          <div class="night-sum"><span><b>${n.left}</b> ${t("night.left")}</span><span><b>+${formatNumber(n.score)}</b> ${t("points")}</span></div></div>
        <div class="pick">${t("night.pick")}</div>
        <div class="hangers">${n.offer.map((o, i) => `
          <button class="hanger ${i === 0 ? "primary-action" : ""}" data-i="${i}" style="--d:${i}">
            <span class="hole"></span><span class="hico">${pic(o)}</span>
            <b>${o.id === "fixture" ? t("x.fixture." + AURAS[o.aura]) : t(`x.${o.id}.name`)}</b>
            <small>${t(`x.${o.id}.text`, {
          a: o.id === "fixture" ? t("aura." + AURAS[o.aura]) : ""
        })}</small>
          </button>`).join("") || `<button class="btn primary primary-action hanger0" data-i="0">${t("night.sleep")}</button>`}</div>
        ${news ? `<div class="night-news">${ICONS.bell}<span>${news}</span></div>` : ""}`);
        on(el, "[data-i]", (b) => cb.onExtra(Number(b.dataset.i)));
      },
      // the house is full: watch an ad to clear a floor (once per round), the bar runs out after `secs`
      floor(secs) {
        const el = show("floor", `<div class="sheet">
        <h2>${t("floor.title")}</h2>
        <div class="floor-pic">${art("porter:" + outfit(), 110)}</div>
        <p>${t("floor.text")}</p>
        <button class="btn primary ad-btn yes primary-action">${ICONS.play}<span>${t("floor.yes")}</span><em>${t("ad.label")}</em></button>
        <div class="offer-bar"><i style="animation-duration:${secs}s"></i></div>
        <button class="btn small no">${t("floor.no")}</button></div>`);
        on(el, ".yes", (b) => {
          b.disabled = true;
          cb.onFloor(true);
        });
        on(el, ".no", () => cb.onFloor(false));
      },
      over(r) {
        const rv = r.rival, name = rv.daily ? t("rival.daily") : t("rival." + rv.id);
        const record = r.newBest ? `<span class="rec">${ICONS.crown}${t(r.daily ? "over.dailyRecord" : "over.record")}</span>` : t(r.daily ? "over.dailyBest" : "over.best", {
          n: formatNumber(r.best)
        });
        const good = r.newBest || rv.beaten;
        const el = show("over", `<div class="over-in scroll">
        <div class="over-main">
          <div class="over-pic">${art((good ? "porter:" : "sad:") + outfit(), 92)}</div>
          <div class="over-title">${r.daily ? t("title.daily") : t("over.title")}</div>
          <div class="score"><b class="count">0</b><small>${t("points")}</small></div>
          <div class="over-record">${record}</div>
          <div class="over-rival ${rv.beaten ? "win" : ""}">${art("spider:" + (rv.beaten ? -1 : 1), 40)}<span>${rv.beaten ? t("over.rivalWin", {
          name
        }) : t("over.rivalMiss", {
          name,
          n: formatNumber(rv.score)
        })}${rv.coins ? ` <em>+${rv.coins}${ICONS.coin}</em>` : ""}${rv.next ? `<small>${t("over.rivalNext", {
          name: t("rival." + rv.next.id),
          n: formatNumber(rv.next.score)
        })}</small>` : ""}</span></div>
          <div class="over-tip">${r.tip}</div>
          <div class="over-stats"><span><b>${r.day}</b>${t("stat.day")}</span><span><b>${formatNumber(r.left)}</b>${t("stat.left")}</span><span><b>\xD7${Math.max(1, r.bestChain)}</b>${t("stat.chain")}</span><span><b>${r.bestGroup}</b>${t("stat.group")}</span></div>
          <div class="over-actions"><button class="btn primary again primary-action">${t("over.again")}</button><button class="btn small menu">${t("over.menu")}</button></div>
        </div>
        <div class="over-side">
          ${screens.rewardBlock(r.rewards)}
          ${r.canDouble ? `<button class="btn ad-btn double-btn">${ICONS.play}<span>${t("over.double")}</span><em>${t("ad.label")}</em></button>` : ""}
        </div></div>`, good ? "win" : "");
        on(el, ".again", () => cb.onAgain());
        on(el, ".menu", () => cb.onMenu());
        screens.animateRewards(el, r.rewards);
        on(el, ".double-btn", async (b) => {
          b.disabled = true;
          const res = await cb.onDouble();
          if (current2 !== "over" || !b.isConnected) return;
          if (res && res.earned) {
            b.outerHTML = `<div class="ad-done">${ICONS.coin}<b>${t("over.doubled")}</b></div>`;
            const cc = el.querySelector(".ccount");
            if (cc) {
              cc.dataset.done = "1";
              cc.textContent = "+" + formatNumber(res.coins);
            }
          } else b.querySelector("span").textContent = t("ad.none");
        });
        const c = el.querySelector(".count"), t0 = performance.now();
        const step = () => {
          if (!c.isConnected) return;
          const u = Math.min(1, (performance.now() - t0) / 900);
          c.textContent = formatNumber(Math.round(r.score * (1 - (1 - u) ** 3)));
          if (u < 1) setTimeout(step, 30);
          else if (r.newBest) cb.onRecord?.();
        };
        step();
      },
      message(text) {
        show("message", `<div class="sheet"><p>${text}</p></div>`);
      },
      hotels: HOTELS
    };
    return addMetaScreens(screens, show, cb, paint);
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/ui/hud.js
  function createHud(app, cb, paint) {
    const add = (cls, html = "") => {
      const e = document.createElement("div");
      e.className = cls;
      e.innerHTML = html;
      app.appendChild(e);
      return e;
    };
    const el = add("hud", `
    <button class="pause-btn"><i></i><i></i></button>
    <div class="dayplate"><b class="dayname"></b><div class="keysrow"></div></div>
    <div class="points"><b class="pts">0</b><div class="mark"><span class="mark-ico"></span><div class="mark-bar"><i></i></div><span class="mark-n"></span></div></div>`);
    el.hidden = true;
    const introEl = add("intro"), toastEl = add("toast"), bannerEl = add("banner"), chainEl = add("chain"), hintEl = add("hint"), handEl = add("tut-hand", ICONS.hand);
    handEl.hidden = true;
    const $ = (s) => el.querySelector(s);
    const btn = $(".pause-btn");
    btn.addEventListener("pointerdown", (e) => e.stopPropagation());
    btn.addEventListener("click", () => cb.onPause());
    let shown = 0, goal = 0, marks = [], timers = {
      intro: 0,
      toast: 0,
      banner: 0,
      chain: 0,
      hint: 0
    }, hand = null, handT = 0, keyStr = "", land = false;
    const off = {
      intro: () => introEl.classList.remove("on"),
      toast: () => toastEl.classList.remove("on"),
      banner: () => bannerEl.classList.remove("on"),
      chain: () => chainEl.classList.remove("on"),
      hint: () => hintEl.classList.remove("on")
    };
    const on = (key, node, secs) => {
      node.classList.remove("on");
      void node.offsetWidth;
      node.classList.add("on");
      timers[key] = secs;
    };
    function drawMark() {
      const i = marks.findIndex((m2) => m2.score >= goal), m = marks[i], box = $(".mark");
      box.classList.toggle("done", !m);
      if (!m) {
        $(".mark-ico").innerHTML = ICONS.crown;
        $(".mark-n").textContent = "";
        $(".mark-bar i").style.transform = "scaleX(1)";
        return;
      }
      const id = m.id + i;
      if (box.dataset.id !== id) {
        box.dataset.id = id;
        $(".mark-ico").innerHTML = m.id === "rival" ? art("spider:0", 22) : ICONS.crown;
        paint(box);
        $(".mark-n").textContent = formatNumber(m.score);
      }
      $(".mark-bar i").style.transform = `scaleX(${Math.min(1, goal / m.score)})`;
    }
    return {
      el,
      show(v) {
        el.hidden = !v;
        if (!v) for (const k of Object.keys(off)) {
          off[k]();
          timers[k] = 0;
        }
        else {
          btn.setAttribute("aria-label", t("pause.title"));
          keyStr = "";
        }
      },
      freeze(v) {
        app.classList.toggle("frozen", v);
      },
      layout(L, size, left) {
        if (!L) return;
        land = L.land;
        app.classList.toggle("land", land);
        app.classList.toggle("lefty", !!left);
        app.classList.toggle("tiny", size.h < 420 || size.w < 340);
        const st = app.style, r = L.rec, top = land ? 6 : L.area.y;
        st.setProperty("--hx", (land ? r.x : 6) + "px");
        st.setProperty("--hw", (land ? r.w : size.w - 12) + "px");
        st.setProperty("--hh", (land ? r.y - 10 : top - 8) + "px");
        st.setProperty("--ix", (land ? r.x + r.w / 2 : size.w / 2) + "px");
        st.setProperty("--iy", (land ? r.y + 2 : top + 2) + "px");
        st.setProperty("--bx", (land ? L.x + L.w / 2 : size.w / 2) + "px");
        st.setProperty("--by", L.y + L.h * 0.46 + "px");
        st.setProperty("--cx", L.next.x + "px");
        st.setProperty("--cy", Math.min(size.h - 14, L.next.y + Math.max(14, (r.y + r.h - L.next.y) * 0.55)) + "px");
        st.setProperty("--cw", Math.min(r.w - 16, 420) + "px");
        st.setProperty("--u", Math.min(size.w, size.h) / 100 + "px");
      },
      score(n, still) {
        goal = n;
        if (still) {
          shown = n;
          $(".pts").textContent = formatNumber(n);
        }
        drawMark();
      },
      marks(list) {
        marks = list;
        $(".mark").dataset.id = "";
        drawMark();
      },
      day({ day, done, of, daily }) {
        const key = `${day}|${done}|${of}|${daily}|${t("day")}`;
        if (key === keyStr) return;
        keyStr = key;
        $(".dayname").textContent = daily ? t("daily.count", {
          n: Math.min(of, done + 1),
          m: of
        }) : t("day", {
          n: day
        });
        $(".keysrow").innerHTML = daily ? `<span class="longbar"><i style="transform:scaleX(${done / of})"></i></span>` : Array.from({
          length: of
        }, (_, i) => `<i class="${i < done ? "on" : i === done ? "now" : ""}"></i>`).join("");
      },
      // x: { id, guest?, icon?, name, text } – a monster or a rule shows up for the first time
      intro(x) {
        if (!x) {
          if (timers.intro > 0 && timers.intro < 3.6) {
            off.intro();
            timers.intro = 0;
          }
          return;
        }
        const id = x.guest ? x.guest.trait === "honor" ? "h" + x.guest.look : x.guest.trait === "sleeper" || x.guest.trait === "guide" ? x.guest.trait : "k" + x.guest.look : "";
        const pic = x.guest ? art("guest:" + id, 54) : `<span class="intro-ico">${x.icon === "leak" ? ICONS.drop : x.icon === "ghost" ? ICONS.moon : ICONS.wrench}</span>`;
        introEl.innerHTML = `${pic}<div><small>${t("new")}</small><b>${x.name}</b><span>${x.text}</span></div>`;
        paint(introEl);
        on("intro", introEl, 6);
      },
      toast(s, cls = "") {
        toastEl.textContent = s;
        toastEl.className = "toast " + cls;
        on("toast", toastEl, 2.2);
      },
      hint(s, secs = 99) {
        if (!s) {
          off.hint();
          timers.hint = 0;
          return;
        }
        hintEl.textContent = s;
        on("hint", hintEl, secs);
      },
      banner(a, b = "", big = false, bad = false) {
        bannerEl.className = `banner ${big ? "big" : ""} ${bad ? "bad" : ""}`;
        bannerEl.innerHTML = `<b>${a}</b>${b ? `<small>${b}</small>` : ""}`;
        on("banner", bannerEl, big ? 1.9 : 1.2);
      },
      chain(n) {
        chainEl.className = `chain c${Math.min(6, n)}`;
        chainEl.innerHTML = `<small>${t("chain")}</small><b>\xD7${n}</b>`;
        on("chain", chainEl, 0.85);
      },
      cheer(s) {
        toastEl.textContent = s;
        toastEl.className = "toast cheer";
        on("toast", toastEl, 2.6);
      },
      hand(from, to, step) {
        hand = from ? {
          from,
          to,
          step
        } : null;
        handEl.hidden = !hand;
        if (!hand) handT = 0;
      },
      update(dt) {
        if (shown !== goal) {
          shown = goal > shown ? Math.min(goal, shown + Math.max(2, (goal - shown) * dt * 9)) : goal;
          $(".pts").textContent = formatNumber(Math.round(shown));
        }
        for (const k of Object.keys(timers)) if (timers[k] > 0) {
          timers[k] -= dt;
          if (timers[k] <= 0) off[k]();
        }
        if (hand) {
          handT = (handT + dt / 1.7) % 1;
          const u = Math.max(0, Math.min(1, (handT - 0.18) / 0.5)), e = u * u * (3 - 2 * u);
          const x = hand.from.x + (hand.to.x - hand.from.x) * e, y = hand.from.y + (hand.to.y - hand.from.y) * e;
          handEl.style.transform = `translate(${x}px,${y}px) scale(${handT < 0.14 || handT > 0.8 ? 1.12 : 0.95})`;
          handEl.style.opacity = handT > 0.86 ? (1 - handT) / 0.14 : Math.min(1, handT / 0.08);
        }
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/core/bot.js
  var pop = (m) => {
    let n = 0;
    while (m) {
      m &= m - 1;
      n++;
    }
    return n;
  };
  function rate(b, opts) {
    const m = moods(b, opts);
    let v = 0;
    for (let i = 0; i < CELLS; i++) {
      if (!b.open[i]) continue;
      if (b.broken[i]) {
        v -= 0.8;
        continue;
      }
      const g = b.g[i];
      if (!g) {
        v += 1;
        continue;
      }
      if (m[i] === 1) v += 0.75;
      else if (m[i] === -1) v -= 0.7;
      let free = 0, helps = 0;
      for (const n of neighbours(i)) {
        if (isFree(b, n)) free++;
        const o = b.g[n];
        if (o && o !== g && g.good & o.want) helps++;
        if (o && o !== g && m[i] === 1 && m[n] === 1) v += 0.3;
      }
      v += Math.min(2, helps) * 0.12;
      if (m[i] === 0) v += free ? 0.1 * Math.min(2, free) : -0.35 * pop(g.want);
    }
    return v;
  }
  function moveValue(run, i, opts) {
    const p = preview(run, i);
    if (!p) return -Infinity;
    return rate(p.after, opts) + p.points * 2e-3;
  }
  var all = Array.from({
    length: CELLS
  }, (_, i) => i);
  function plan(run, opts, depth, width) {
    let states = [
      {
        b: run.board,
        v: 0,
        first: -1,
        pts: 0
      }
    ];
    for (let d = 0; d < depth && d < run.queue.length; d++) {
      const next = [];
      const g = run.queue[d];
      for (const s of states) for (const i of all) {
        const cells = footprint(s.b, g, i);
        if (!cells || g.wide && cells[0] !== i) continue;
        const b = cloneBoard(s.b);
        for (const c of cells) b.g[c] = g;
        let pts = s.pts;
        for (const st of resolve(b, opts)) for (const gr of st.groups) pts += gr.points;
        next.push({
          b,
          pts,
          first: s.first < 0 ? i : s.first,
          v: rate(b, opts) + pts * 2e-3
        });
      }
      if (!next.length) break;
      next.sort((x, y) => y.v - x.v);
      states = next.slice(0, width);
    }
    return states[0].first;
  }
  function careMove(run, opts) {
    let best = null, v = rate(run.board, opts) + 1.2;
    for (const from of all) {
      if (!run.board.g[from]) continue;
      for (const to of [
        "out",
        ...all
      ]) {
        if (to !== "out" && run.board.g[to] && to < from) continue;
        const p = previewCare(run, from, to);
        if (!p) continue;
        const x = rate(p.after, opts) + p.points * 2e-3;
        if (x > v) {
          v = x;
          best = {
            care: true,
            from,
            to
          };
        }
      }
    }
    return best;
  }
  function createBot(kind = "greedy", seed = 1) {
    const r = createRng(seed * 7919 + 13);
    const pickFree = (run) => {
      const f = all.filter((i) => footprint(run.board, run.queue[0], i));
      return f.length ? f[Math.floor(r.next() * f.length)] : -1;
    };
    return {
      kind,
      // returns { cell } or { care, from, to }
      move(run) {
        const opts = optsOf(run);
        const full = freeCount(run.board) === 0;
        if (kind === "random" || kind === "first") {
          if (full) {
            const g = all.filter((i) => run.board.g[i]);
            return {
              care: true,
              from: g[Math.floor(r.next() * g.length)],
              to: "out"
            };
          }
          return {
            cell: kind === "first" ? all.find((i) => footprint(run.board, run.queue[0], i)) : pickFree(run)
          };
        }
        if (careReady(run) && (full || freeCount(run.board) <= (kind === "planner" ? 6 : 3) && (kind !== "beginner" || r.next() < 0.3))) {
          const c = careMove(run, opts);
          if (c && (full || run.care.uses >= RULES.careMax || freeCount(run.board) <= 4)) return c;
          if (full) return {
            care: true,
            from: all.find((i) => run.board.g[i]),
            to: "out"
          };
        }
        if (kind === "planner") return {
          cell: plan(run, opts, 3, 14)
        };
        if (kind === "beginner" || kind === "greedy") {
          const f = all.filter((i) => footprint(run.board, run.queue[0], i));
          const look2 = kind === "beginner" ? 4 : 12;
          let best2 = f[0], v2 = -Infinity;
          for (let k = 0; k < look2 && f.length; k++) {
            const i = f.splice(Math.floor(r.next() * f.length), 1)[0];
            const p = preview(run, i);
            let x = p.leaving * 2 + r.next() * (kind === "beginner" ? 1.5 : 0.3) + p.moods[p.cells[0]];
            if (kind === "greedy") {
              for (let c = 0; c < CELLS; c++) if (run.board.g[c]) x += p.moods[c] * 0.8;
            }
            if (x > v2) {
              v2 = x;
              best2 = i;
            }
          }
          return {
            cell: best2
          };
        }
        let best = -1, v = -Infinity;
        for (const i of all) {
          const x = moveValue(run, i, opts);
          if (x > v) {
            v = x;
            best = i;
          }
        }
        return {
          cell: best
        };
      },
      choose(run) {
        if (kind === "random" || kind === "first") return Math.floor(r.next() * run.offer.length);
        const f = freeCount(run.board);
        const worth = {
          express: f < 9 ? 6 : 1,
          balcony: 5,
          fixture: 3.5,
          walls: 5,
          guide: f < 10 ? 5.5 : 4,
          tools: 3,
          plumber: run.board.broken.filter(Boolean).length * 2,
          porter: 2,
          tips: f > 12 ? 4.5 : 1,
          fan: 4
        };
        let best = 0;
        run.offer.forEach((o, i) => {
          if ((worth[o.id] || 0) > (worth[run.offer[best].id] || 0)) best = i;
        });
        return best;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/stage.js
  var FLASH_GAP = 0.34;
  function createStage({ renderer, particles, sfx, music, hud, t: t2, haptic, settings, reducedMotion, onScore, onMoment }) {
    let run = null, clock = 0, queue = [], cursor = 0, lastFlash = -9, skipping = false;
    const s = {
      board: null,
      moods: [],
      away: /* @__PURE__ */ new Set(),
      clouds: null,
      leaving: null,
      leavers: [],
      actors: /* @__PURE__ */ new Map(),
      leak: -1,
      queue: [],
      queueShift: 0,
      shake: 0,
      flash: 0,
      night: 0,
      nightGoal: 0,
      cheer: 0,
      sad: 0,
      score: 0,
      careUses: 0,
      careCharge: 0
    };
    const at2 = (dt, fn) => {
      cursor = Math.max(cursor, clock) + dt;
      queue.push({
        t: cursor,
        fn
      });
    };
    const size = () => renderer.layout?.g || 40;
    const foot = (cells) => renderer.layout ? renderer.cellFoot(cells) : {
      x: 0,
      y: 0
    };
    const mid = (cells) => {
      const f = foot(cells);
      return {
        x: f.x,
        y: f.y - size() * 0.5
      };
    };
    const look2 = () => {
      s.moods = moods(s.board, optsOf(run), s.clouds);
    };
    const boardCopy = (b) => {
      const x = cloneBoard(b);
      return {
        ...x,
        g: x.g
      };
    };
    const act = (g, a) => s.actors.set(g.id, {
      t: 0,
      dur: 0.35,
      from: null,
      squash: 0,
      ...a
    });
    function sync() {
      s.board = boardCopy(run.board);
      s.leak = run.leak;
      s.clouds = null;
      s.leaving = null;
      s.away.clear();
      s.queue = run.queue.slice();
      s.score = run.score;
      s.careUses = run.care.uses;
      s.careCharge = Math.min(1, run.care.charge / careNeed(run));
      look2();
      onScore?.(s.score, true);
    }
    function out(cells, guest3, sad = false) {
      const f = foot(cells), L = renderer.layout;
      if (!L || skipping) return;
      const dir = f.x < L.x + L.w / 2 ? -1 : 1;
      s.leavers.push({
        g: guest3,
        x: f.x,
        y: f.y,
        x0: f.x,
        y0: f.y,
        s: size(),
        s0: size() * (guest3.wide ? 1.15 : 1),
        vx: dir * (0.5 + Math.random() * 0.8) * L.cw * 1.1,
        t: 0,
        bag: !sad,
        sad,
        alpha: 1
      });
    }
    function flash(v) {
      if (reducedMotion || skipping || clock - lastFlash < FLASH_GAP) return;
      s.flash = v;
      lastFlash = clock;
    }
    function shake(v) {
      if (settings().shake && !reducedMotion && !skipping) s.shake = Math.max(s.shake, v);
    }
    function leaveStep(e) {
      at2(e.chain === 1 ? 0.1 : 0.05, () => {
        s.leaving = e.groups.map((g) => g.cells);
        look2();
        for (const g of e.groups) for (const c of g.cells) s.moods[c] = 1;
        sfx.ready(e.chain);
      });
      at2(0.3, () => {
        s.leaving = null;
        if (!s.clouds) s.clouds = new Array(CELLS).fill(0);
        let weight = 0, points = 0;
        const gold2 = e.groups.some((g) => g.guests.some((x) => x.trait === "honor"));
        for (const gr of e.groups) {
          weight += gr.weight;
          points += gr.points;
          for (const g of gr.guests) out(s.board.g.flatMap((x, i) => x && x.id === g.id ? [
            i
          ] : []), g);
          let sx = 0, sy = 0;
          for (const c of gr.cells) {
            s.board.g[c] = null;
            s.clouds[c] |= gr.mask;
            const m = mid([
              c
            ]);
            sx += m.x;
            sy += m.y;
            if (!skipping) {
              particles.cloud(m.x, m.y, size() * 0.7, gr.mask, gold2);
              particles.hearts(m.x, m.y, size() * 0.8, 2);
              particles.coins(m.x, m.y, size() * 0.8, Math.min(5, 2 + e.chain));
            }
          }
          if (!skipping) particles.text(sx / gr.cells.length, sy / gr.cells.length, `+${gr.points}`, size() * Math.min(0.95, 0.5 + gr.weight * 0.05), "#ffd34d");
        }
        s.score += points;
        onScore?.(s.score);
        sfx.checkout(e.chain, weight, gold2);
        if (!skipping && e.chain >= 2) hud.chain(e.chain);
        haptic(e.chain >= 3 ? 35 : 14);
        if (e.chain >= 2) shake(Math.min(1, 0.25 + e.chain * 0.15));
        if (e.chain >= 3 || weight >= 7 || gold2) flash(Math.min(0.3, 0.14 + e.chain * 0.03));
        s.cheer = 1.1;
        for (const c of e.repaired) {
          s.board.broken[c] = false;
          const m = mid([
            c
          ]);
          if (!skipping) particles.dust(m.x, m.y + size() * 0.4, size());
        }
        look2();
        onMoment?.("leave", {
          chain: e.chain,
          weight,
          gold: gold2
        });
      });
      at2(0.24, () => {
      });
    }
    const HANDLERS = {
      place(e) {
        s.queue = run.queue.slice();
        s.queueShift = 1;
        for (const c of e.cells) s.board.g[c] = e.guest;
        act(e.guest, {
          squash: 1
        });
        look2();
        const m = foot(e.cells);
        if (!skipping) particles.dust(m.x, m.y, size());
        sfx.place(e.guest, s.moods[e.cells[0]]);
        haptic(10);
        at2(0.16, () => {
        });
      },
      leave: leaveStep,
      care() {
        at2(0, () => {
          s.careUses++;
          sfx.bell();
          onMoment?.("care");
        });
      },
      moody(e) {
        at2(0.1, () => {
          s.board.g[e.cell] = e.guest;
          look2();
          const m = mid([
            e.cell
          ]);
          if (!skipping) particles.signs(m.x, m.y, size() * 0.7, e.guest.want, 2);
          sfx.moody();
        });
      },
      leak(e) {
        at2(0.05, () => {
          s.leak = e.cell;
          sfx.drip();
          onMoment?.("leak");
        });
      },
      burst(e) {
        at2(0.1, () => {
          s.leak = -1;
          s.board.broken[e.cell] = true;
          const m = mid([
            e.cell
          ]);
          if (!skipping) particles.drops(m.x, m.y, size(), 14);
          sfx.burst();
        });
      },
      offended(e) {
        at2(0.2, () => {
          s.queue = run.queue.slice();
          s.queueShift = 1;
          const L = renderer.layout;
          if (L && !skipping) s.leavers.push({
            g: e.guest,
            x: L.next.x,
            y: L.next.y,
            x0: L.next.x,
            y0: L.next.y,
            s: L.next.s * 0.8,
            s0: L.next.s * 0.8,
            vx: L.next.s * 1.6,
            t: 0,
            bag: true,
            sad: true,
            alpha: 1
          });
          hud.toast(t2("toast.offended"));
          sfx.no();
        });
      },
      warn(e) {
        at2(0, () => {
          onMoment?.("warn", e);
        });
      },
      full() {
        at2(0.1, () => {
          onMoment?.("full");
        });
      },
      over(e) {
        at2(0.35, () => {
          s.sad = 99;
          sfx.full();
          shake(1);
          onMoment?.("over", e);
        });
        at2(1.5, () => onMoment?.("overDone", e));
      },
      careUse(e) {
        const a = foot(e.cells);
        if (e.to === "out") {
          for (const c of e.cells) s.board.g[c] = null;
          out(e.cells, e.guest, true);
        } else {
          const b = foot([
            e.to
          ]);
          s.board.g[e.to] = e.guest;
          s.board.g[e.from] = e.other || null;
          act(e.guest, {
            from: {
              x: a.x - b.x,
              y: a.y - b.y
            },
            squash: 0.7
          });
          if (e.other) act(e.other, {
            from: {
              x: b.x - a.x,
              y: b.y - a.y
            },
            squash: 0.7
          });
        }
        s.careUses = run.care.uses;
        s.cheer = 1;
        look2();
        sfx.care();
        at2(0.3, () => {
        });
      },
      ghost(e) {
        at2(0.12, () => {
          const a = foot([
            e.from
          ]), b = foot([
            e.to
          ]);
          s.board.g[e.to] = e.guest;
          s.board.g[e.from] = null;
          act(e.guest, {
            from: {
              x: a.x - b.x,
              y: a.y - b.y
            },
            dur: 0.7
          });
          look2();
          sfx.ghost();
          onMoment?.("ghost");
        });
        at2(0.25, () => {
        });
      },
      night(e) {
        at2(0.25, () => {
          s.nightGoal = 1;
          sfx.night();
          music.setScene("night");
        });
        at2(0.5, () => onMoment?.("night", e));
      },
      extra(e) {
        s.nightGoal = 0;
        music.setScene("play");
        at2(0.15, () => {
          s.board.open = run.board.open.slice();
          s.board.fix = run.board.fix.slice();
          const c = e.extra.cell;
          if (c != null) {
            const m = mid([
              c
            ]);
            if (!skipping) {
              particles.dust(m.x, m.y + size() * 0.4, size());
              particles.hearts(m.x, m.y, size(), 5);
            }
          }
          sfx.pick();
        });
        at2(0.15, () => {
        });
      },
      repaired(e) {
        at2(0.05, () => {
          for (const c of e.cells) {
            s.board.broken[c] = false;
            const m = mid([
              c
            ]);
            if (!skipping) particles.dust(m.x, m.y, size());
          }
          s.leak = -1;
        });
      },
      gone(e) {
        at2(0.12, () => {
          const cells = s.board.g.flatMap((x, i) => x && x.id === e.guest.id ? [
            i
          ] : []);
          out(cells.length ? cells : [
            e.cell
          ], e.guest, false);
          for (const c of cells) s.board.g[c] = null;
          look2();
          sfx.care();
        });
      },
      day(e) {
        at2(0.05, () => {
          renderer.setWorld(HOTELS[e.hotel], true);
          music.setWorld(HOTELS[e.hotel]);
          s.queue = run.queue.slice();
          s.queueShift = 1;
          onMoment?.("day", e);
        });
      },
      floor() {
        s.sad = 0;
        at2(0.1, () => {
          sfx.care();
        });
      }
    };
    function finish2() {
      if (!queue.length) return;
      skipping = true;
      while (queue.length) queue.shift().fn();
      skipping = false;
      cursor = clock;
    }
    return {
      s,
      get busy() {
        return queue.length > 0;
      },
      load(r) {
        run = r;
        queue = [];
        cursor = clock;
        s.leavers = [];
        s.actors.clear();
        s.nightGoal = r.phase === "night" ? 1 : 0;
        s.night = s.nightGoal;
        s.sad = 0;
        s.cheer = 0;
        s.queueShift = 0;
        s.shake = 0;
        s.flash = 0;
        particles.clear();
        sync();
      },
      play(events) {
        finish2();
        for (const e of events) HANDLERS[e.type]?.(e);
        at2(0.04, () => {
          sync();
          onMoment?.("settled");
        });
      },
      finish: finish2,
      sync,
      update(dt) {
        clock += dt;
        while (queue.length && queue[0].t <= clock) queue.shift().fn();
        const k = Math.max(0, 1 - dt * 5);
        s.queueShift = Math.max(0, s.queueShift - dt * 5);
        s.shake *= k;
        if (s.shake < 0.02) s.shake = 0;
        s.flash = Math.max(0, s.flash - dt * 1.6);
        s.night += (s.nightGoal - s.night) * Math.min(1, dt * 6);
        s.cheer = Math.max(0, s.cheer - dt);
        s.sad = Math.max(0, s.sad - dt);
        for (const [id, a] of s.actors) {
          a.t += dt;
          if (a.t >= a.dur) s.actors.delete(id);
        }
        const g = (renderer.layout?.ch || 60) * 9;
        for (const l of s.leavers) {
          l.t += dt;
          const u = l.t;
          l.x = l.x0 + l.vx * u * (l.sad ? 1.3 : 1);
          l.y = l.sad ? l.y0 - Math.abs(Math.sin(u * 12)) * l.s0 * 0.12 : l.y0 - g * 0.36 * u + g * 0.62 * u * u;
          l.s = l.s0 * (1 + Math.min(0.7, u * 0.9));
          l.alpha = u < 0.75 ? 1 : Math.max(0, 1 - (u - 0.75) / 0.35);
        }
        s.leavers = s.leavers.filter((l) => l.t < 1.1);
      },
      actor(g) {
        const a = s.actors.get(g.id);
        if (!a) return null;
        const u = Math.min(1, a.t / a.dur), e = 1 - (1 - u) ** 3;
        return {
          from: a.from,
          k: e,
          squash: a.squash * Math.sin(u * Math.PI * 2.4) * (1 - u)
        };
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/meta/rivals.js
  var rivalFor = (save) => {
    const i = Math.min(RIVALS.length - 1, save.rival.tier);
    return {
      ...RIVALS[i],
      tier: i
    };
  };
  function recordRival(save, score) {
    const rv = rivalFor(save), beaten = score >= rv.score;
    let coins = 0, next = null;
    if (beaten) {
      if (!save.rival.beaten[rv.tier]) coins = rv.coins;
      save.rival.beaten[rv.tier]++;
      save.coins += coins;
      if (rv.tier < RIVALS.length - 1) {
        save.rival.tier = rv.tier + 1;
        next = rivalFor(save);
      }
    }
    return {
      rival: rv,
      beaten,
      coins,
      next
    };
  }
  var dailySeed = (day) => hashSeed("monstay-day", day);
  var cache = {};
  function dailyRival(day) {
    if (cache[day]) return cache[day];
    const run = createRun({
      seed: dailySeed(day),
      mode: "daily"
    }), bot = createBot("greedy", 7);
    for (let k = 0; k < 400 && run.phase !== "over"; k++) {
      if (run.phase === "night") {
        chooseExtra(run, bot.choose(run));
        continue;
      }
      const m = bot.move(run);
      if (!(m.care ? useCare(run, m.from, m.to) : place(run, m.cell))) break;
    }
    return cache[day] = {
      id: "daily",
      score: Math.max(300, Math.round(run.score * DAILY_RIVAL_SHARE / 10) * 10)
    };
  }
  var dailyToday = (save, day) => save.daily.date === day ? save.daily : {
    date: day,
    best: 0,
    runs: 0,
    beat: false
  };
  function recordDaily(save, score, day, rival) {
    const d = save.daily = {
      ...dailyToday(save, day)
    };
    const newBest = score > d.best, beaten = score >= rival.score;
    d.runs++;
    d.best = Math.max(d.best, score);
    d.beat = d.beat || beaten;
    return {
      best: d.best,
      newBest,
      beaten
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/meta/ads.js
  var createAdState = () => ({
    runsSince: 0,
    sessionTime: 0,
    rewardedOnThisScreen: false,
    doubled: false
  });
  var adsAvailable = (platform) => !!platform && platform.name !== "standalone";
  function runFinished(st) {
    st.runsSince++;
    st.rewardedOnThisScreen = false;
    st.doubled = false;
  }
  var mayShowInterstitial = (st, { newBest = false } = {}) => st.runsSince >= ADS.every && st.sessionTime >= ADS.firstAfter && !newBest && !st.rewardedOnThisScreen;
  function interstitialShown(st) {
    st.runsSince = 0;
  }
  var mayClearFloor = (run) => run.mode === "endless" && !run.tutorial && !run.revived && run.phase === "over" && run.why === "full";
  var mayDouble = (st, mode, coins) => mode === "endless" && !st.doubled && coins > 0;

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/game.js
  var { cols: cols2, rows: rows2 } = GRID;
  var guestId = (g) => g.trait === "honor" ? "h" + g.look : g.trait === "sleeper" || g.trait === "guide" ? g.trait : "k" + g.look;
  function createGame({ platform, store, audio, music, sfx, renderer, particles, screens, hud, isTouch = () => false, reducedMotion = false, autopilot = false, now = () => /* @__PURE__ */ new Date() }) {
    let state = "title", run = null, paused = false, sdkPaused = false, time = 0, runTime = 0, last = null;
    let aim = null;
    let drag = null;
    let care = null;
    let cursor = -1, usedKeys = false, back = null;
    let marks = [], passed = 0, offerT = 0, warned = false, tut = null, introWait = 0;
    let auto = autopilot, autoT = 0, autoBot = null;
    let title = null;
    let avg = 1 / 60, slowT = 0, level = "high";
    const ads = createAdState();
    const save = () => store.data;
    const today = () => dayKey(now());
    const haptic = (ms) => {
      if (save().settings.haptics && typeof navigator !== "undefined") {
        try {
          navigator.vibrate?.(ms);
        } catch {
        }
      }
    };
    const stage = createStage({
      renderer,
      particles,
      sfx,
      music,
      hud,
      t,
      haptic,
      reducedMotion,
      settings: () => save().settings,
      onScore: (n, still) => {
        hud.score(n, still);
        checkMarks(n);
      },
      onMoment: moment
    });
    const S = stage.s;
    function begin(r, mode) {
      run = r;
      state = "play";
      paused = false;
      aim = drag = care = back = null;
      cursor = -1;
      runTime = r.time || 0;
      warned = false;
      offerT = 0;
      particles.clear();
      screens.hide();
      renderer.setMode("play");
      renderer.setSkin(look(save().cosmetics));
      renderer.setWorld(HOTELS[hotelOf(run.day)], false);
      music.setWorld(HOTELS[hotelOf(run.day)]);
      music.setScene(run.phase === "night" ? "night" : "play");
      setMarks(mode);
      stage.load(run);
      hud.show(false);
      hud.show(true);
      hud.layout(renderer.layout, renderer.size, renderer.lefty);
      refresh();
      keep();
      if (run.phase === "night") openNight();
      else {
        if (run.placed === 0) sfx.bell();
        introduce();
        tutor();
      }
    }
    function setMarks(mode) {
      const list = [];
      if (mode === "daily") {
        const rv = dailyRival(today());
        list.push({
          id: "rival",
          score: rv.score
        });
        const best = dailyToday(save(), today()).best;
        if (best) list.push({
          id: "best",
          score: best
        });
      } else {
        list.push({
          id: "rival",
          score: rivalFor(save()).score
        });
        if (save().best.score) list.push({
          id: "best",
          score: save().best.score
        });
      }
      marks = list.sort((a, b) => a.score - b.score);
      passed = marks.filter((m) => m.score <= run.score).length;
      hud.marks(marks);
    }
    function checkMarks(n) {
      if (state !== "play") return;
      while (passed < marks.length && n > marks[passed].score) {
        const m = marks[passed++];
        hud.cheer(t(m.id === "rival" ? "cheer.rival" : "cheer.best"));
        particles.confetti(renderer.size.w, 0, 70);
        sfx.record();
        S.cheer = 2;
      }
    }
    const play = () => {
      const saved = save().runs.endless && unpackRun(save().runs.endless);
      if (saved && saved.phase !== "over") {
        saved.time = save().runs.endless.time || 0;
        begin(saved, "endless");
        return;
      }
      begin(createRun({
        seed: newSeed(),
        tutorial: !save().tutorial.done
      }), "endless");
    };
    const newSeed = () => (now().getTime() ^ Math.random() * 4294967295) >>> 0;
    let dailyDate = "";
    const playDaily = () => {
      dailyDate = today();
      const d = save().runs.daily, saved = d && d.date === today() && unpackRun(d.p);
      if (saved && saved.phase !== "over") {
        saved.time = d.p.time || 0;
        begin(saved, "daily");
        return;
      }
      begin(createRun({
        seed: dailySeed(today()),
        mode: "daily"
      }), "daily");
    };
    function keep() {
      const p = run.phase === "over" ? null : {
        ...packRun(run),
        time: Math.round(runTime)
      };
      if (run.mode === "daily") save().runs.daily = p && {
        date: dailyDate || today(),
        p
      };
      else save().runs.endless = p;
      store.save();
    }
    const canAct = () => state === "play" && !paused && !sdkPaused && run.phase === "play" && !screens.current;
    function applyEvents(events) {
      if (!events) return false;
      stage.play(events);
      aim = null;
      care = null;
      refresh();
      keep();
      return true;
    }
    function doPlace(i) {
      if (!canAct()) return false;
      stage.finish();
      if (!canAct()) return false;
      const ev = place(run, i);
      if (!ev) {
        sfx.no();
        return false;
      }
      hud.intro(null);
      return applyEvents(ev);
    }
    function doCare(from, to) {
      if (!canAct()) return false;
      stage.finish();
      const ev = useCare(run, from, to);
      if (!ev) {
        sfx.no();
        return false;
      }
      return applyEvents(ev);
    }
    function setAim(i) {
      if (i < 0) {
        aim = null;
        return;
      }
      if (aim && aim.at === i && !stage.busy) return;
      stage.finish();
      if (!canAct()) {
        aim = null;
        return;
      }
      const pv = preview(run, i);
      if (!pv) {
        aim = null;
        return;
      }
      if (!aim || aim.at !== i) sfx.hover(pv.leaving);
      aim = {
        at: i,
        pv
      };
    }
    function toggleCare(on = !care) {
      if (!canAct()) return;
      stage.finish();
      if (on && run.care.uses <= 0) {
        hud.toast(t("care.empty"));
        sfx.no();
        return;
      }
      care = on ? {
        from: -1,
        to: null,
        pv: null
      } : null;
      aim = null;
      cursor = -1;
      hud.hint(on ? t("care.pick") : "");
      sfx.click();
      refresh();
    }
    function careAim(to) {
      if (!care || care.from < 0) return;
      const pv = to != null && to !== care.from ? previewCare(run, care.from, to) : null;
      care.to = pv ? to : null;
      care.pv = pv;
    }
    function carePick(i) {
      if (!run.board.g[i]) return false;
      care.from = i;
      care.to = null;
      care.pv = null;
      hud.hint(t(run.board.g[i].wide ? "care.out" : "care.where"));
      sfx.click();
      return true;
    }
    const lift = (type) => type === "mouse" ? 0 : (renderer.layout?.g || 50) * 0.95;
    const roomUnder = (x, y) => renderer.roomAt(x, y, run.board.open);
    const carryRoom = (d) => roomUnder(d.x, d.y - lift(d.type) - (d.type === "mouse" ? 0 : (renderer.layout?.g || 50) * 0.1));
    const pointer = {
      onDown(x, y, type) {
        usedKeys = false;
        cursor = -1;
        if (!canAct()) return;
        if (renderer.inPorter(x, y)) {
          toggleCare();
          return;
        }
        if (care) {
          if (renderer.inReception(x, y)) {
            if (care.from >= 0) doCare(care.from, "out");
            else toggleCare(false);
            hud.hint("");
            return;
          }
          const i2 = roomUnder(x, y);
          if (i2 < 0) {
            toggleCare(false);
            return;
          }
          if (care.from < 0) {
            if (carePick(i2)) drag = {
              kind: "care",
              x,
              y,
              x0: x,
              y0: y,
              type,
              moved: false
            };
            return;
          }
          if (i2 === care.from) {
            care.from = -1;
            care.to = null;
            care.pv = null;
            hud.hint(t("care.pick"));
            return;
          }
          if (care.to === i2 || type === "mouse" || save().settings.tap === "once") {
            hud.hint("");
            if (!doCare(care.from, i2)) carePick(i2);
            return;
          }
          careAim(i2);
          if (!care.pv) carePick(i2);
          else hud.hint(t("care.again"));
          return;
        }
        if (renderer.inReception(x, y)) {
          stage.finish();
          if (!canAct()) return;
          aim = null;
          drag = {
            kind: "guest",
            x,
            y,
            x0: x,
            y0: y,
            type,
            moved: false
          };
          hud.intro(null);
          sfx.pickup(run.queue[0]);
          return;
        }
        const i = roomUnder(x, y);
        if (i < 0) {
          aim = null;
          return;
        }
        drag = {
          kind: "room",
          x,
          y,
          x0: x,
          y0: y,
          type,
          moved: false,
          start: i,
          same: !!aim && aim.at === i
        };
        if (type !== "mouse") {
          setAim(i);
          if (!aim) sfx.no();
        }
      },
      onMove(x, y) {
        if (!drag) return;
        drag.x = x;
        drag.y = y;
        if (Math.hypot(x - drag.x0, y - drag.y0) > 12) drag.moved = true;
        if (!canAct()) {
          drag = null;
          return;
        }
        if (drag.kind === "guest") setAim(carryRoom(drag));
        else if (drag.kind === "room") {
          const i = roomUnder(x, y);
          if (i !== drag.start || drag.moved) setAim(i);
        } else if (drag.moved && care) careAim(renderer.inReception(x, y) ? "out" : roomUnder(x, y));
      },
      onUp(x, y, type) {
        const d = drag;
        drag = null;
        if (!d || !canAct()) return;
        if (d.kind === "guest") {
          const i2 = d.moved ? carryRoom({
            x,
            y,
            type
          }) : -1;
          if (i2 >= 0 && doPlace(i2)) return;
          aim = null;
          if (d.moved) back = {
            x,
            y: y - lift(type),
            t: 0
          };
          else if (!care) hud.hint(t(isTouch() ? "hint.drag" : "hint.click"), 2.4);
          return;
        }
        if (d.kind === "care") {
          if (d.moved && care && care.to != null) {
            hud.hint("");
            doCare(care.from, care.to);
          }
          return;
        }
        const i = roomUnder(x, y);
        if (type === "mouse") {
          doPlace(i);
          return;
        }
        if (d.moved && i !== d.start) {
          if (i >= 0) doPlace(i);
          return;
        }
        if (d.same || save().settings.tap === "once") doPlace(i);
        else if (aim && (save().seen.tapHint || 0) < 3) {
          save().seen.tapHint = (save().seen.tapHint || 0) + 1;
          hud.hint(t("hint.again"), 2.2);
        }
      },
      onCancel() {
        drag = null;
        aim = null;
      },
      onHover(x, y) {
        if (usedKeys && x >= 0 && Math.hypot(x - (pointer.hx ?? -99), y - (pointer.hy ?? -99)) < 4) return;
        pointer.hx = x;
        pointer.hy = y;
        if (!canAct()) return;
        usedKeys = false;
        cursor = -1;
        if (care) {
          if (care.from >= 0) careAim(x < 0 ? null : renderer.inReception(x, y) ? "out" : roomUnder(x, y));
          return;
        }
        const i = x < 0 ? -1 : roomUnder(x, y);
        if (stage.busy) return;
        if (i >= 0) setAim(i);
        else aim = null;
      }
    };
    const roomOk = (i) => run.board.open[i];
    function moveCursor(dx, dy) {
      if (!canAct()) return;
      usedKeys = true;
      if (cursor < 0) {
        cursor = aim ? aim.at : 13;
      } else {
        let c = colOf(cursor), r = Math.floor(cursor / cols2);
        for (let k = 0; k < 6; k++) {
          c = (c + dx + cols2) % cols2;
          r = Math.max(0, Math.min(rows2 - 1, r + dy));
          if (roomOk(r * cols2 + c)) break;
          if (dy) {
            r = 1;
            break;
          }
        }
        cursor = roomOk(r * cols2 + c) ? r * cols2 + c : cursor;
      }
      sfx.hover(0);
      if (care) {
        if (care.from >= 0) careAim(cursor);
      } else {
        aim = null;
        setAim(cursor);
      }
    }
    function enter() {
      if (!canAct()) return;
      if (cursor < 0) {
        moveCursor(0, 0);
        return;
      }
      if (care) {
        if (care.from < 0) carePick(cursor);
        else if (cursor === care.from) {
          hud.hint("");
          doCare(care.from, "out");
        } else {
          hud.hint("");
          doCare(care.from, cursor);
        }
        return;
      }
      const c = cursor;
      doPlace(c);
    }
    function moment(what, e) {
      if (state !== "play") return;
      if (what === "settled") {
        refresh();
        introduce();
        tutor();
      } else if (what === "night") openNight();
      else if (what === "day") {
        const h = hotelOf(e.day), fresh = (e.day - 1) % 4 === 0;
        hud.banner(fresh ? t("hotel." + HOTELS[h]) : t("day", {
          n: e.day
        }), fresh ? t("day", {
          n: e.day
        }) : honorDay(e.day) ? t("day.honor", {
          name: t("honor." + HONOR[h])
        }) : "", fresh);
        if (fresh) sfx.fanfare();
        else sfx.bell();
      } else if (what === "warn") {
        if (!warned) {
          warned = true;
          hud.toast(t("toast.warn"), "warn");
          sfx.warn();
        }
      } else if (what === "full") {
        hud.toast(t("toast.full"), "warn");
        toggleCare(true);
      } else if (what === "care") {
        rule("care");
      } else if (what === "leak") rule("leak");
      else if (what === "ghost") rule("ghost");
      else if (what === "over") {
        hud.banner(t(e.why === "closed" ? "over.closed" : "over.title"), "", true, e.why !== "closed");
        music.setScene("over");
        hud.hint("");
        if (e.why === "closed") {
          S.sad = 0;
          particles.confetti(renderer.size.w, 0, 90);
        }
      } else if (what === "overDone") ended();
    }
    function refresh() {
      const free = freeCount(run.board);
      if (free > 5) warned = false;
      hud.day({
        day: run.day,
        done: run.mode === "daily" ? run.placed : Math.max(0, run.today),
        of: run.mode === "daily" ? DAILY_GUESTS : DAY_GUESTS,
        daily: run.mode === "daily"
      });
      const kinds = new Set(run.board.g.filter((g) => g && g.aura >= 0).map((g) => g.aura));
      const cap = run.board.open.filter(Boolean).length;
      music.setHouse([
        ...kinds
      ], 1 - free / cap, free <= 3 && run.phase === "play");
    }
    const introQueue = [];
    function introduce() {
      if (run.phase !== "play" || auto) return;
      const g = run.queue[0], met = save().met, id = guestId(g);
      if (!met[id]) {
        met[id] = 1;
        introQueue.push({
          id,
          guest: g,
          name: guestName(g),
          text: guestLine(g)
        });
        store.save();
      } else if (g.trait === "twin" && !met.twin) {
        met.twin = 1;
        introQueue.push({
          id: "twin",
          guest: g,
          name: t("rule.twin.name"),
          text: t("rule.twin.text")
        });
      } else if (g.trait === "moody" && !met.moody) {
        met.moody = 1;
        introQueue.push({
          id: "moody",
          guest: g,
          name: t("rule.moody.name"),
          text: t("rule.moody.text")
        });
      } else if (g.hate && !met.hate) {
        met.hate = 1;
        introQueue.push({
          id: "hate",
          guest: g,
          name: t("rule.hate.name"),
          text: t("rule.hate.text")
        });
      } else if (g.want & g.want - 1 && g.trait !== "honor" && !met.two) {
        met.two = 1;
        introQueue.push({
          id: "two",
          guest: g,
          name: t("rule.two.name"),
          text: t("rule.two.text")
        });
      }
      nextIntro();
    }
    function rule(id) {
      if (save().met[id] || auto) return;
      save().met[id] = 1;
      introQueue.push({
        id,
        icon: id,
        name: t(`rule.${id}.name`),
        text: t(`rule.${id}.text`)
      });
      nextIntro();
    }
    function nextIntro() {
      if (introWait > 0 || !introQueue.length) return;
      const i = introQueue.shift();
      hud.intro(i);
      sfx.intro();
      introWait = 1.2;
    }
    const guestName = (g) => g.trait === "honor" ? t("honor." + HONOR[g.look]) : t("guest." + guestId(g));
    const guestLine = (g) => t(g.trait === "honor" ? "intro.honor" : "intro." + guestId(g));
    function tutor() {
      tut = null;
      if (!run.tutorial || run.placed >= 3 || run.phase !== "play" || auto) {
        hud.hand(null);
        return;
      }
      let best = -1, bv = -1e9;
      for (let i = cols2; i < CELLS; i++) {
        const p = preview(run, i);
        if (!p) continue;
        const free = neighbours(i).filter((n) => isFree(run.board, n)).length;
        const v = p.leaving * 50 + p.moods.filter((m) => m > 0).length * 10 + free - (run.placed ? 0 : Math.abs(i - 13) * 2);
        if (v > bv) {
          bv = v;
          best = i;
        }
      }
      tut = {
        cell: best
      };
    }
    function openNight() {
      screens.night({
        ...run.summary,
        offer: run.offer,
        extras: run.extras,
        next: run.day + 1,
        honor: honorDay(run.day + 1) ? t("honor." + HONOR[hotelOf(run.day + 1)]) : "",
        hotel: run.day % 4 === 0 ? HOTELS[hotelOf(run.day + 1)] : "",
        ghost: !!run.board.g.find((g) => g && g.aura === 5)
      });
      if (auto) setTimeout(() => {
        if (auto && state === "play" && run.phase === "night") choose(autoBot.choose(run));
      }, 900);
    }
    function choose(k) {
      if (state !== "play" || paused || run.phase !== "night") return;
      const ev = chooseExtra(run, k);
      if (!ev) return;
      screens.hide();
      applyEvents(ev);
    }
    function ended() {
      if (mayClearFloor(run) && adsAvailable(platform)) {
        offerT = ADS.offerTime;
        screens.floor(ADS.offerTime);
        return;
      }
      settle();
    }
    async function runAd(fn) {
      audio.setPaused(true);
      try {
        return await fn();
      } finally {
        if (!sdkPaused) audio.setPaused(false);
      }
    }
    async function acceptFloor() {
      if (offerT <= 0) return;
      offerT = 0;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const earned = await runAd(() => platform.showRewarded("clear_floor"));
      if (state !== "play" || run.phase !== "over") return;
      if (!earned) {
        screens.hide();
        settle();
        return;
      }
      ads.rewardedOnThisScreen = true;
      screens.hide();
      music.setScene("play");
      warned = false;
      applyEvents(clearFloor(run));
    }
    const declineFloor = () => {
      if (offerT <= 0) return;
      offerT = 0;
      screens.hide();
      settle();
    };
    const resultOf = (r) => ({
      score: r.score,
      day: r.day,
      left: r.stats.left,
      honors: r.stats.honors.length,
      chains3: r.stats.chains3,
      bestChain: r.stats.bestChain,
      bestGroup: r.stats.bestGroup,
      repaired: r.stats.repaired,
      hotelScore: r.stats.hotelScore,
      kinds: r.stats.kinds,
      time: Math.round(runTime),
      daily: r.mode === "daily"
    });
    function reason() {
      const m = moods(run.board, optsOf(run)), seen = /* @__PURE__ */ new Set();
      let angry = 0, wait = 0;
      run.board.g.forEach((g, i) => {
        if (!g || seen.has(g)) return;
        seen.add(g);
        if (m[i] < 0) angry++;
        else if (m[i] === 0) wait++;
      });
      const pipes = run.board.broken.filter(Boolean).length;
      if (run.why === "closed") return t("tip.closed");
      if (pipes >= 3) return t("tip.pipes", {
        n: pipes
      });
      if (angry >= wait * 0.6 && angry >= 4) return t("tip.angry", {
        n: angry
      });
      return t("tip.wait", {
        n: wait
      });
    }
    function book(r) {
      const s = save(), res = {};
      const rewardedBefore = ads.rewardedOnThisScreen;
      const rec = recordRun(s, r);
      if (r.daily) {
        const rv = dailyRival(dailyDate);
        const d = recordDaily(s, r.score, dailyDate, rv);
        Object.assign(res, {
          best: d.best,
          newBest: d.newBest,
          rival: {
            daily: true,
            score: rv.score,
            beaten: d.beaten,
            coins: 0,
            next: null
          }
        });
      } else {
        const rv = recordRival(s, r.score);
        Object.assign(res, {
          best: s.best.score,
          newBest: rec.newBest,
          rival: {
            id: rv.rival.id,
            score: rv.rival.score,
            beaten: rv.beaten,
            coins: rv.coins,
            next: rv.next && {
              id: rv.next.id,
              score: rv.next.score
            }
          }
        });
        // TODO SDK: Spielstand senden: Bestwert an YouTube (sendScore)
        if (rec.newBest && r.score > 0) platform.sendScore(r.score);
      }
      res.rewards = applyRun(s, r, today());
      if (res.rival.coins) res.rewards.coins += res.rival.coins;
      runFinished(ads);
      ads.rewardedOnThisScreen = rewardedBefore;
      if (r.daily) s.runs.daily = null;
      else s.runs.endless = null;
      store.save(0);
      return res;
    }
    function settle() {
      const r = resultOf(run), tip = reason(), res = book(r);
      state = "over";
      aim = drag = care = null;
      tut = null;
      hud.hand(null);
      hud.intro(null);
      hud.hint("");
      hud.show(false);
      last = {
        ...r,
        ...res,
        tip,
        mode: run.mode,
        tier: rivalFor(save()).tier
      };
      last.canDouble = adsAvailable(platform) && mayDouble(ads, run.mode, res.rewards.coins) && !run.tutorial;
      if (res.newBest || res.rival.beaten) {
        particles.confetti(renderer.size.w, 0, 90);
        S.cheer = 4;
        S.sad = 0;
      }
      screens.over(last);
    }
    async function doubleCoins() {
      if (!last || ads.doubled) return null;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const mine = last, earned = await runAd(() => platform.showRewarded("double_coins"));
      if (last !== mine || !earned) return {
        earned: false
      };
      ads.doubled = true;
      ads.rewardedOnThisScreen = true;
      save().coins += mine.rewards.coins;
      store.save(0);
      sfx.coins();
      return {
        earned: true,
        coins: mine.rewards.coins * 2
      };
    }
    async function leaveOver(next) {
      const best = last?.newBest;
      // TODO SDK: Werbung: Interstitial nur zwischen zwei Runden (ytgame.ads)
      if (adsAvailable(platform) && mayShowInterstitial(ads, {
        newBest: best
      })) {
        interstitialShown(ads);
        await runAd(() => platform.showInterstitial());
      }
      ads.rewardedOnThisScreen = false;
      last = null;
      next();
    }
    function restart() {
      if (state === "over") {
        const daily2 = run.mode === "daily";
        leaveOver(daily2 ? playDaily : play);
        return;
      }
      if (state !== "play") return;
      const daily = run.mode === "daily";
      if (run.placed >= DAY_GUESTS) {
        stage.finish();
        if (run.phase === "over" && state !== "play") return;
        book(resultOf(run));
      }
      save().runs[daily ? "daily" : "endless"] = null;
      paused = false;
      music.setScene("play");
      daily ? playDaily() : play();
    }
    function showTitle() {
      if (state === "play" && run) {
        stage.finish();
        if (run.phase !== "over") keep();
      }
      state = "title";
      paused = false;
      aim = drag = care = null;
      tut = null;
      introQueue.length = 0;
      hud.show(false);
      hud.hand(null);
      hud.intro(null);
      hud.hint("");
      particles.clear();
      const s = save(), h = s.runs.endless ? hotelOf(s.runs.endless.day) : 0;
      renderer.setWorld(HOTELS[h], false);
      renderer.setSkin(look(s.cosmetics));
      renderer.setMode("title");
      hud.layout(renderer.layout, renderer.size, renderer.lefty);
      music.setWorld(HOTELS[h]);
      music.setScene("menu");
      title = titleScene();
      const rv = rivalFor(s), d = dailyToday(s, today());
      screens.title({
        best: s.best.score,
        day: s.best.day,
        resume: s.runs.endless ? s.runs.endless.day : 0,
        first: !s.tutorial.done,
        rival: s.tutorial.done ? {
          id: rv.id,
          score: rv.score
        } : null,
        daily: s.tutorial.done ? {
          best: d.best,
          resume: !!(s.runs.daily && s.runs.daily.date === today()),
          rival: dailyRival(today()).score,
          beat: d.beat
        } : null,
        meta: s.tutorial.done ? {
          level: levelOf(s.profile.xp),
          coins: s.coins,
          news: {
            tasks: s.chest.pending > 0 || !s.seen.tasks,
            wardrobe: !s.seen.wardrobe,
            trophies: !s.seen.trophies,
            book: !s.seen.book
          }
        } : null,
        keys: !isTouch()
      });
    }
    function titleScene() {
      const b = {
        open: [],
        broken: [],
        fix: [],
        g: []
      };
      const plan2 = {
        5: 0,
        6: 1,
        9: 2,
        10: 4,
        8: 5,
        13: 1,
        14: 0,
        15: 3,
        17: 4,
        18: 5,
        19: 1,
        20: 3,
        22: 2
      };
      for (let i = 0; i < CELLS; i++) {
        b.open.push(i >= cols2);
        b.broken.push(false);
        b.fix.push(-1);
        const k = plan2[i];
        b.g.push(k == null ? null : {
          id: 1e3 + i,
          look: k,
          aura: k,
          good: 0,
          bad: 0,
          leave: 0,
          want: 0,
          hate: 0,
          weight: 1,
          wide: false,
          trait: ""
        });
      }
      return {
        board: b,
        g: b.g,
        moods: b.g.map((g, i) => g ? 1 : 0)
      };
    }
    function pause() {
      if (state !== "play" || paused || run.phase === "over" || offerT > 0) return;
      paused = true;
      drag = null;
      aim = null;
      audio.setPaused(true);
      hud.freeze(true);
      screens.pause();
    }
    function resume() {
      if (!paused) return;
      paused = false;
      audio.setPaused(sdkPaused);
      hud.freeze(false);
      screens.hide();
      if (run.phase === "night" && !stage.busy) openNight();
    }
    const togglePause = () => paused ? resume() : pause();
    function advance(dt) {
      if (sdkPaused || paused) return;
      time += dt;
      ads.sessionTime += dt;
      stage.update(dt);
      particles.update(dt);
      hud.update(dt);
      if (back) {
        back.t += dt * 5;
        if (back.t >= 1) back = null;
      }
      if (state !== "play") return;
      if (run.phase !== "over") runTime += dt;
      if (introWait > 0) {
        introWait -= dt;
        if (introWait <= 0) nextIntro();
      }
      if (offerT > 0) {
        offerT -= dt;
        if (offerT <= 0) {
          offerT = 1;
          declineFloor();
        }
      }
      if (tut && !drag && !aim && canAct() && !stage.busy) {
        const L = renderer.layout, f = L && renderer.cellFoot([
          tut.cell
        ]);
        if (L) hud.hand({
          x: L.next.x,
          y: L.next.y - L.next.s * 0.4
        }, {
          x: f.x,
          y: f.y - L.g * 0.3
        }, run.placed);
      } else hud.hand(null);
      if (auto) autoplay(dt);
    }
    function autoplay(dt) {
      autoBot = autoBot || createBot("greedy", 5);
      autoT -= dt;
      if (autoT > 0 || stage.busy || !canAct()) return;
      autoT = 0.45;
      const m = autoBot.move(run);
      if (m.care) doCare(m.from, m.to);
      else doPlace(m.cell);
    }
    function view(dt) {
      const v = {
        time,
        dt,
        board: S.board,
        g: S.board.g,
        moods: S.moods,
        away: S.away,
        leak: S.leak,
        clouds: S.clouds,
        actor: stage.actor,
        ghost: null,
        lookAt: (x) => drag && drag.kind !== "room" ? Math.max(-1, Math.min(1, (drag.x - x) / 90)) : Math.sin(time * 0.7 + x * 0.05) * 0.6,
        leaving: S.leaving,
        hover: null,
        targets: null,
        tutTarget: tut && !stage.busy ? tut.cell : -1,
        careOn: !!care,
        careFrom: care ? care.from : -1,
        careTo: care ? care.to : null,
        careHint: run && run.phase === "play" && run.care.uses > 0 && freeCount(run.board) <= 2,
        careUses: S.careUses,
        careCharge: S.careCharge,
        queue: S.queue,
        queueShift: S.queueShift,
        nudge: !!tut && !drag,
        dragging: null,
        reception: state === "play",
        leavers: S.leavers,
        particles,
        flash: S.flash,
        night: S.night,
        shake: {
          x: Math.sin(time * 71) * S.shake * 5,
          y: Math.cos(time * 83) * S.shake * 4
        },
        cheer: S.cheer > 0,
        sad: S.sad > 0
      };
      if (state !== "play") return v;
      const g0 = run.queue[0];
      if (drag && drag.kind === "guest" && g0) {
        const s = renderer.layout.g * 1.15;
        v.dragging = {
          g: g0,
          x: drag.x,
          y: drag.y - lift(drag.type) + (drag.type === "mouse" ? s * 0.45 : s * 0.35),
          s,
          mood: 0
        };
        v.targets = [];
        for (let i = 0; i < CELLS; i++) if (footprint(run.board, g0, i)) v.targets.push(i);
      } else if (back && g0) {
        const u = 1 - (1 - back.t) ** 2, n = renderer.layout.next;
        v.dragging = {
          g: g0,
          x: back.x + (n.x - back.x) * u,
          y: back.y + (n.y - back.y) * u,
          s: n.s * 0.95,
          mood: 0
        };
      }
      if (aim && !stage.busy) {
        v.g = S.board.g.slice();
        for (const c of aim.pv.cells) v.g[c] = g0;
        v.moods = aim.pv.moods;
        v.ghost = g0;
        v.hover = {
          cells: aim.pv.cells,
          steps: aim.pv.steps,
          leaving: aim.pv.leaving,
          points: aim.pv.points,
          at: aim.at
        };
      } else if (care && care.pv) {
        const b = careBoard(run, care.from, care.to);
        if (b) {
          v.g = b.g;
          v.moods = care.pv.moods;
          v.hover = {
            cells: care.to === "out" ? null : [
              care.to
            ],
            steps: care.pv.steps,
            leaving: care.pv.leaving,
            points: care.pv.points,
            at: care.to === "out" ? care.from : care.to
          };
        }
      } else if (care && care.from < 0) {
        v.targets = [];
        for (let i = 0; i < CELLS; i++) if (run.board.g[i]) v.targets.push(i);
        if (cursor >= 0) v.careFrom = cursor;
      }
      if (care && care.from >= 0 && run.board.g[care.from]) {
        const c = cellsOf(run.board, run.board.g[care.from]);
        v.careFrom = c[0];
      }
      return v;
    }
    function render(dt = 1 / 60) {
      if (state === "title") renderer.renderTitle({
        ...title,
        time,
        dt,
        away: /* @__PURE__ */ new Set(),
        actor: () => null,
        lookAt: (x) => Math.sin(time * 0.7 + x * 0.05),
        leak: -1,
        ghost: null,
        cheer: Math.sin(time * 0.8) > 0.7
      });
      else renderer.render(view(dt));
    }
    function measure(dt) {
      if (save().settings.quality !== "auto" || sdkPaused) return;
      avg += (dt - avg) * 0.04;
      slowT = avg > 0.026 ? slowT + dt : 0;
      if (slowT > 2 && level !== "low") {
        level = level === "high" ? "medium" : "low";
        renderer.setQuality(level);
        particles.setBudget(level === "low" ? 0.4 : 0.7);
        slowT = 0;
        avg = 1 / 60;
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
        return paused;
      },
      get sdkPaused() {
        return sdkPaused;
      },
      get autopilot() {
        return auto;
      },
      get stage() {
        return stage;
      },
      get time() {
        return time;
      },
      get last() {
        return last;
      },
      get adState() {
        return ads;
      },
      get care() {
        return care;
      },
      get aim() {
        return aim;
      },
      get offerTime() {
        return offerT;
      },
      play,
      playDaily,
      restart,
      showTitle,
      choose,
      pause,
      resume,
      togglePause,
      acceptFloor,
      declineFloor,
      doubleCoins,
      toMenu() {
        if (state === "over") leaveOver(showTitle);
        else {
          if (paused) {
            paused = false;
            hud.freeze(false);
            audio.setPaused(sdkPaused);
          }
          showTitle();
        }
      },
      pointer,
      moveCursor,
      enter,
      toggleCare: () => toggleCare(),
      doPlace,
      doCare,
      advance,
      render,
      measure,
      view,
      layout() {
        if (renderer.resize()) {
          hud.layout(renderer.layout, renderer.size, renderer.lefty);
          render();
        }
      },
      setHand() {
        renderer.setLefty(save().settings.hand === "left");
        hud.layout(renderer.layout, renderer.size, renderer.lefty);
      },
      setAutopilot(v) {
        auto = v;
        autoBot = createBot("greedy", 5);
        autoT = 0.3;
        if (v && state === "play" && run.phase === "night" && screens.current === "night") choose(0);
        return auto;
      },
      // tests, preview pictures and the video start from a given round
      begin: (r, mode = "endless") => begin(r, mode),
      sdkPause() {
        sdkPaused = true;
        drag = null;
        audio.setPaused(true);
        hud.freeze(true);
        if (state === "play") keepNow();
      },
      sdkResume() {
        sdkPaused = false;
        audio.setPaused(paused);
        if (!paused) hud.freeze(false);
      },
      formatNumber
    };
    function keepNow() {
      if (run && run.phase !== "over") keep();
    }
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MONSTAY/src/main.js
  async function boot() {
    const app = document.getElementById("app"), canvas = document.getElementById("world");
    const platform = await createPlatform();
    // TODO SDK: Spiel bereit (1/2): firstFrameReady – erstes Bild mit Ladebildschirm ist sichtbar
    platform.firstFrameReady();
    const store = createSaveStore(platform);
    const fonts = document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load("40px 'Lilita One'"), document.fonts.load("20px 'Fredoka'")]), new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();
    await store.load();
    const settings = () => store.data.settings;
    const streak = store.data.tutorial.done ? checkStreak(store.data) : null;
    if (ensureMissions(store.data) || streak) store.save();
    let platformLang = "en";
    // TODO SDK: Sprache: kommt von YouTube (getLanguage), nie navigator.language
    try {
      platformLang = await platform.getLanguage();
    } catch {
    }
    setLanguage(resolveLanguage(settings().lang, platformLang));
    await fonts.catch(() => {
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
      renderer = createRenderer(canvas);
    } catch {
      app.querySelector(".screens").innerHTML = `<section class="screen message"><div class="sheet"><p>${t("nocanvas")}</p></div></section>`;
      // TODO SDK: Spiel bereit (2/2): gameReady – erst wenn das Menü bedienbar ist
      platform.gameReady();
      return;
    }
    if (settings().quality !== "auto") renderer.setQuality(settings().quality);
    renderer.setLefty(settings().hand === "left");
    renderer.setMode("title");
    const paint = createArt(renderer);
    let game = null;
    const screens = createScreens(app, {
      onAnyPress: () => audio.unlock(),
      onClick: () => {
        audio.unlock();
        sfx.click();
      },
      onPlay: () => game.play(),
      onDaily: () => game.playDaily(),
      onExtra: (k) => game.choose(k),
      onFloor: (yes) => yes ? game.acceptFloor() : game.declineFloor(),
      onDouble: () => game.doubleCoins(),
      onAgain: () => game.restart(),
      onResume: () => game.resume(),
      onRestart: () => game.restart(),
      onMenu: () => game.toMenu(),
      onRecord: () => sfx.record(),
      onCoins: () => sfx.coins(),
      onLevelUp: () => sfx.fanfare(),
      runInfo: () => {
        const x = game.run?.extras || {};
        return { extras: Object.keys(x).filter((k) => ["balcony", "porter", "tools", "tips", "fan", "fixture"].includes(k)).map((id) => ({ id, n: x[id] })) };
      },
      getSettings: () => ({ ...settings() }),
      onSetting: (key, value) => {
        settings()[key] = value;
        if (key === "music" || key === "sfx") audio.setVolumes(settings().music, settings().sfx);
        if (key === "quality") renderer.setQuality(value);
        if (key === "lang") setLanguage(resolveLanguage(value, platformLang));
        if (key === "hand") game.setHand();
        if (key === "debug") toggleDebug(value);
        if (key === "haptics" && value) {
          try {
            navigator.vibrate?.(40);
          } catch {
          }
        }
        store.save();
      },
      save: () => store.data,
      ensureMissions: () => {
        if (ensureMissions(store.data)) store.save();
      },
      markSeen: (key) => {
        if (!store.data.seen[key]) {
          store.data.seen[key] = true;
          store.save();
        }
      },
      onBuy: (id) => {
        if (!buy(store.data, id)) {
          sfx.no();
          return false;
        }
        sfx.coins();
        store.save();
        return true;
      },
      onEquip: (id) => {
        if (equip(store.data.cosmetics, id)) {
          renderer.setSkin(look(store.data.cosmetics));
          sfx.pick();
          store.save();
        }
      },
      onOpenChest: (after) => {
        const res = openChest(store.data);
        if (!res) return;
        sfx.fanfare();
        store.save();
        screens.chest(res, after);
      },
      canVibrate: () => typeof navigator !== "undefined" && typeof navigator.vibrate === "function",
      debugAvailable: () => !platform.isPlayables && platform.name === "mock"
    }, paint);
    const hud = createHud(app, { onPause: () => {
      audio.unlock();
      sfx.click();
      game.togglePause();
    } }, paint);
    const particles = createParticles();
    const params = new URLSearchParams(location.search);
    game = createGame({ platform, store, audio, music, sfx, renderer, particles, screens, hud, isTouch, reducedMotion, autopilot: !platform.isPlayables && params.get("autopilot") === "1" });
    createInput(app, {
      onAnyPress: () => audio.unlock(),
      ...game.pointer,
      onArrow: (dx, dy) => {
        if (screens.current === "night") {
          const b = [...document.querySelectorAll(".hanger")];
          const i = b.indexOf(document.activeElement);
          b[(i + (dx || dy) + b.length) % b.length]?.focus();
        } else game.moveCursor(dx, dy);
      },
      onEnter: () => {
        const pop2 = document.querySelector(".chest-pop .ok");
        if (pop2) pop2.click();
        else if (screens.current) (document.activeElement?.closest(".screens button") || screens.primary())?.click();
        else game.enter();
      },
      onCare: () => game.toggleCare(),
      onNumber: (i) => {
        if (screens.current === "night" && document.querySelectorAll(".hanger")[i]) game.choose(i);
      },
      onPause: () => {
        if (screens.current === "settings" && game.paused) {
          screens.pause();
          return;
        }
        if (game.care && !game.paused) {
          game.toggleCare();
          return;
        }
        if (game.state === "title" && screens.current !== "title") {
          game.showTitle();
          return;
        }
        game.togglePause();
      }
    });
    const resize = () => game.layout();
    new ResizeObserver(resize).observe(app);
    window.addEventListener("resize", resize);
    renderer.resize();
    // TODO SDK: Pause: YouTube pausiert – Spielschleife, Musik und Zeichnen anhalten
    platform.onPause(() => {
      game.sdkPause();
      store.flush();
    });
    // TODO SDK: Weiter: YouTube setzt fort – Spiel wieder starten
    platform.onResume(() => game.sdkResume());
    game.showTitle();
    game.layout();
    if (streak) hud.toast(t("streak.toast", { d: streak.day, n: streak.coins }), "cheer");
    // TODO SDK: Spiel bereit (2/2): gameReady – erst wenn das Menü bedienbar ist
    platform.gameReady();
    let lastT = 0, debugApi = null;
    function frame(now) {
      requestAnimationFrame(frame);
      if (game.sdkPaused) {
        lastT = 0;
        return;
      }
      const raw = lastT ? (now - lastT) / 1e3 : 1 / 60, dt = Math.min(0.05, raw);
      lastT = now;
      if (debugApi && debugApi.freeze) {
        game.render(dt);
        return;
      }
      game.advance(dt);
      game.render(dt);
      if (raw < 0.2) game.measure(dt);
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
    if (platform.name === "mock") {
      if (platform.debugPanelWanted || settings().debug) toggleDebug(true);
      window.__monstay = debugApi = {
        game,
        platform,
        store,
        renderer,
        audio,
        music,
        particles,
        screens,
        hud,
        freeze: false,
        advance: (n = 1, dt = 1 / 60) => {
          for (let i = 0; i < n; i++) game.advance(dt);
          game.render(dt);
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
