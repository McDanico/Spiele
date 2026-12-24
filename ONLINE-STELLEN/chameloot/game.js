// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/platform/platform.js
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
    const none2 = () => () => {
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
      onAudioEnabledChange: none2,
      onPause: none2,
      onResume: none2,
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/core/data.js
  var STEP = 1 / 60;
  var soft = (n, half) => Math.max(0, n) / (Math.max(0, n) + half);
  var PLAYER = {
    speed: 3.3,
    slow: 0.5,
    minMag: 0.12,
    radius: 0.28,
    hideTime: 0.25,
    hideTimePattern: 0.6,
    tongueReach: 2.3,
    tongueOut: 0.09,
    tongueBack: 0.13,
    grabCombo: 2.6,
    safeStart: 1.4
  };
  var GUARD = {
    touch: 0.6,
    bump: 0.55,
    startle: 0.5,
    bumpStartle: 0.75,
    curiousAt: 0.5,
    curiousStop: 1.25,
    curiousLook: 1.3,
    searchTime: 2.3,
    decay: 0.55,
    turn: 4.6,
    walk: 1.35
  };
  var DOG = {
    hear: 2.3,
    wake: 0.55,
    bark: 0.45,
    speed: 2.95,
    chase: 4.2,
    giveUp: 5.5
  };
  var LASER = {
    period: 3.4,
    on: 0.55,
    cooldown: 1.2
  };
  var DARK = {
    time: 8,
    range: 0.55
  };
  var NIGHT = {
    radius: 1.75,
    speed: 1.5,
    first: 1.2
  };
  var FLASH = {
    period: 3.9,
    warn: 1.25,
    window: 0.1
  };
  function difficulty(n) {
    const k = n - 1;
    return {
      guards: n < 4 ? 1 : 2.2 + 4.6 * soft(k - 3, 60),
      cams: n < 6 ? 0 : 0.3 + 2.2 * soft(k, 55),
      lasers: n < 6 ? 0 : 0.5 + 1.7 * soft(k, 55),
      dogs: n < 8 ? 0 : 0.35 + 1.6 * soft(k, 65),
      blocks: 15 + 9 * soft(k, 14),
      walk: 1.2 + 0.95 * soft(k, 24),
      range: 3.4 + 1.6 * soft(k, 22),
      half: 0.44 + 0.15 * soft(k, 26),
      fill: 0.3 + 0.55 * (14 / (14 + k)),
      chase: 3.1 + 0.8 * soft(k, 20),
      camSpeed: 0.6 + 0.65 * soft(k, 24),
      clock: 1.15 + 1.35 * (18 / (18 + k)),
      clockPlus: 4.5 + 4 * (10 / (10 + k)),
      extraEvery: 3 + 13 * (22 / (22 + k)),
      loot: 3 + Math.min(4, Math.floor(k / 6))
    };
  }
  var FIRST = {
    1: "tongue",
    2: "hide",
    3: "cam",
    5: "boss",
    6: "laser",
    8: "dog",
    11: "pattern",
    14: "dark",
    18: "mirror"
  };
  var BOSS_EVERY = 5;
  var BOSSES = [
    "director",
    "flash",
    "double"
  ];
  var bossOf = (n) => n % BOSS_EVERY === 0 ? BOSSES[(n / BOSS_EVERY - 1) % BOSSES.length] : null;
  var TAIL_EVERY = 5;
  var LIFT_TIME = 1.7;
  var CAUGHT_TIME = 1.7;
  var WORLDS = [
    "museum",
    "palace",
    "casino",
    "lab",
    "volcano"
  ];
  var worldIndex = (n) => Math.floor((n - 1) / 10) % WORLDS.length;
  var worldOf = (n) => WORLDS[worldIndex(n)];
  var startFloors = (best) => {
    const out = [
      1
    ];
    for (let n = 11; n <= best + 1; n += 10) out.push(n);
    return out;
  };
  var LOOT = {
    gem: 10,
    ring: 20,
    vase: 35,
    crown: 60
  };
  var MAIN_LOOT = 100;
  var lootFactor = (n) => 1 + 0.1 * (n - 1);
  var BONUS = {
    clock: 50,
    unseen: 50,
    all: 50,
    perSecond: 4
  };
  var SOLVER = {
    slice: 0.35,
    buffer: 0.35,
    horizon: 42,
    reach: 1.75
  };
  var PIECES_PER_WORLD = 6;
  var META = {
    coinsPerFloor: 5,
    coinsPerStar: 2,
    coinsPerPiece: 25,
    coinsPerBoss: 10,
    xpPerFloor: 10,
    xpPerStar: 3,
    xpLevel: {
      base: 100,
      per: 75
    },
    levelCoins: 40,
    chestEvery: 5,
    chest: {
      coins: 60,
      perFloor: 2,
      xp: 40,
      sure: 3,
      chance: 0.33,
      more: 2
    },
    streakCoins: [
      30,
      40,
      50,
      60,
      80,
      100,
      150
    ],
    medalStars: [
      18,
      25
    ],
    price: {
      common: 200,
      rare: 750,
      epic: 2400,
      legendary: 6e3
    }
  };
  var RIVAL = {
    floors: [
      5,
      12,
      20
    ],
    coins: [
      100,
      200,
      400
    ],
    ahead: 2,
    later: 60
  };
  var DAILY = {
    floors: 5,
    from: 3,
    spread: 6,
    bot: "casual",
    share: 0.85,
    min: 900,
    coins: 80
  };
  var ADS = {
    every: 3,
    firstAfter: 120,
    offerTime: 7,
    minFloors: 2
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/render/palette.js
  var GOLD = "#f2c14e";
  var GOLD_LIGHT = "#ffe9a8";
  var GOLD_DARK = "#8a5a1c";
  var TURQ = "#2ff0d0";
  var PINK = "#ff5fa8";
  var RED = "#ff3b4e";
  var INK = "#0d0722";
  var WORLDS2 = {
    museum: {
      a: "#4a3684",
      b: "#3b2b6e",
      line: "#2a2052",
      inlay: "#7a60c8",
      wall: "#2f6a84",
      front: "#173a50",
      trim: "#e6b04a",
      glass: "#58e6e0",
      back: "#1c1244",
      pat: [
        "#6d4cc4",
        "#25718c"
      ],
      haze: "#0e0828",
      style: "marble"
    },
    palace: {
      a: "#6e2f64",
      b: "#5c2558",
      line: "#421a40",
      inlay: "#c25aa0",
      wall: "#96703a",
      front: "#5a3e1c",
      trim: "#ffd977",
      glass: "#ff9fd0",
      back: "#2c0f30",
      pat: [
        "#b8468c",
        "#c8944a"
      ],
      haze: "#1a0820",
      style: "fan"
    },
    casino: {
      a: "#14605e",
      b: "#0f5252",
      line: "#0a3a3c",
      inlay: "#38a890",
      wall: "#97304a",
      front: "#5a182a",
      trim: "#f0b94a",
      glass: "#ffd36a",
      back: "#07282c",
      pat: [
        "#b83350",
        "#17907c"
      ],
      haze: "#041a1e",
      style: "carpet"
    },
    lab: {
      a: "#33497c",
      b: "#2a3d6a",
      line: "#1c2b50",
      inlay: "#5a90e0",
      wall: "#93a3cc",
      front: "#52608a",
      trim: "#7df6ff",
      glass: "#7df6ff",
      back: "#101a34",
      pat: [
        "#4a7ee0",
        "#8a56e0"
      ],
      haze: "#070c1e",
      style: "panel"
    },
    volcano: {
      a: "#5a333a",
      b: "#4b2830",
      line: "#33191f",
      inlay: "#e0603a",
      wall: "#665060",
      front: "#3a2a36",
      trim: "#ff9a3c",
      glass: "#ffb35c",
      back: "#1e0d12",
      pat: [
        "#c04c32",
        "#7c4690"
      ],
      haze: "#12060a",
      style: "basalt"
    }
  };
  var LIGHT = {
    guard: "#ffd873",
    cam: "#ff6fa0",
    boss: "#ffe08a",
    night: "#ffb057",
    double: "#a8f7ff",
    flash: "#ffffff",
    alert: "#ff4a3a"
  };
  var UNIFORM = {
    coat: "#2f7fb4",
    dark: "#1d4c70",
    belt: "#f2c14e",
    cap: "#24608a",
    skin: "#ffc69c",
    skinDark: "#d98f66",
    shoe: "#1a1030",
    hair: "#6b3a22"
  };
  var SKINS = {
    leaf: [
      "#4fd64a",
      "#1f8f3c",
      "#b8f76a",
      "#ffd23f"
    ],
    mint: [
      "#46e0b0",
      "#14947a",
      "#c0ffe6",
      "#ff8fb0"
    ],
    sky: [
      "#4aa8ff",
      "#1f5fc0",
      "#b5e2ff",
      "#ffe14d"
    ],
    berry: [
      "#e0489a",
      "#9a1f6a",
      "#ffb0dc",
      "#7df6ff"
    ],
    mango: [
      "#ff9d2e",
      "#c85a10",
      "#ffe08a",
      "#46e0b0"
    ],
    plum: [
      "#9a5cff",
      "#5a28b8",
      "#dcc0ff",
      "#ffd23f"
    ],
    chili: [
      "#ff4a3a",
      "#a81a20",
      "#ffb08a",
      "#ffe14d"
    ],
    tiger: [
      "#ffa726",
      "#4a2a10",
      "#ffe0a0",
      "#ffffff"
    ],
    zebra: [
      "#f4f4fa",
      "#2a2438",
      "#ffffff",
      "#ff5fa8"
    ],
    dots: [
      "#2ff0d0",
      "#0f6a8a",
      "#ffffff",
      "#ff5fa8"
    ],
    night: [
      "#3a3170",
      "#1a1440",
      "#8f80ff",
      "#2ff0d0"
    ],
    lava: [
      "#5a2230",
      "#2a0d18",
      "#ff7a2e",
      "#ffd23f"
    ],
    chrome: [
      "#c9d6e8",
      "#6c7f9c",
      "#ffffff",
      "#7df6ff"
    ],
    gold: [
      "#ffd23f",
      "#b07a12",
      "#fff4c0",
      "#ffffff"
    ],
    rainbow: [
      "#ff5fa8",
      "#5a28b8",
      "#ffe14d",
      "#2ff0d0"
    ]
  };
  var RAINBOW = [
    "#ff4a5e",
    "#ffa726",
    "#ffe14d",
    "#4fd64a",
    "#2fb8ff",
    "#9a5cff"
  ];
  var TONGUES = {
    pink: [
      "#ff6f9f",
      "#c43a6c"
    ],
    cherry: [
      "#ff3b4e",
      "#9a1020"
    ],
    blue: [
      "#4ac3ff",
      "#1a6ac0"
    ],
    lime: [
      "#b6ff3a",
      "#5a9a10"
    ],
    violet: [
      "#b06bff",
      "#5a22b0"
    ],
    gold: [
      "#ffd23f",
      "#a87010"
    ],
    rainbow: [
      "#ff5fa8",
      "#5a28b8"
    ]
  };
  var NATIONS = {
    de: [
      "h",
      "#22201f",
      "#dd1f26",
      "#ffcf1f"
    ],
    at: [
      "h",
      "#e3203a",
      "#ffffff",
      "#e3203a"
    ],
    ch: [
      "v",
      "#e3203a",
      "#ffffff",
      "#e3203a"
    ],
    fr: [
      "v",
      "#1f49b0",
      "#ffffff",
      "#e8303f"
    ],
    it: [
      "v",
      "#0f9a4a",
      "#ffffff",
      "#d92b3a"
    ],
    es: [
      "h",
      "#c8202c",
      "#ffc81f",
      "#c8202c"
    ],
    nl: [
      "h",
      "#c0202c",
      "#ffffff",
      "#23469c"
    ],
    pl: [
      "h",
      "#ffffff",
      "#dd1f3c"
    ],
    ua: [
      "h",
      "#1f62c8",
      "#ffd91f"
    ],
    be: [
      "v",
      "#22201f",
      "#ffd91f",
      "#ea2f3c"
    ],
    ie: [
      "v",
      "#149a5c",
      "#ffffff",
      "#ff8a3a"
    ],
    se: [
      "h",
      "#14609e",
      "#ffcf1f",
      "#14609e"
    ],
    jp: [
      "v",
      "#ffffff",
      "#d0142c",
      "#ffffff"
    ],
    br: [
      "h",
      "#109a48",
      "#ffdf1f",
      "#1f49b0"
    ]
  };
  var RIVALS = [
    "#8fa8ff",
    "#c08cff",
    "#ff8fd0"
  ];
  var RARITY = {
    common: "#9fb4c8",
    rare: "#4ac3ff",
    epic: "#c07bff",
    legendary: "#ffd23f"
  };
  var MEDALS = [
    "#4a4468",
    "#d98a4a",
    "#d5deee",
    "#ffd23f"
  ];

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/meta/cosmetics.js
  var RARITY_ORDER = [
    "common",
    "rare",
    "epic",
    "legendary"
  ];
  var RAR = {
    skin: {
      leaf: 0,
      mint: 0,
      sky: 0,
      berry: 0,
      mango: 0,
      plum: 1,
      chili: 1,
      dots: 1,
      tiger: 1,
      zebra: 2,
      night: 2,
      lava: 2,
      chrome: 2,
      gold: 3,
      rainbow: 3
    },
    hat: {
      none: 0,
      beanie: 0,
      party: 0,
      flower: 1,
      fez: 1,
      chef: 1,
      pirate: 2,
      tophat: 2,
      halo: 2,
      crown: 3,
      astronaut: 3
    },
    mask: {
      std: 0,
      red: 0,
      none: 0,
      pink: 1,
      gold: 2
    },
    tongue: {
      pink: 0,
      cherry: 0,
      blue: 0,
      lime: 1,
      violet: 1,
      gold: 2,
      rainbow: 3
    },
    pose: {
      std: 0,
      hop: 0,
      sway: 1,
      nap: 1,
      juggle: 2,
      spin: 2,
      stars: 3
    }
  };
  var item = (slot, key, r) => ({
    id: slot + "_" + key,
    slot,
    key,
    rarity: RARITY_ORDER[r]
  });
  var SLOTS = [
    "skin",
    "nation",
    "hat",
    "mask",
    "tongue",
    "pose"
  ];
  var DEFAULTS = {
    skin: "skin_leaf",
    nation: "nation_none",
    hat: "hat_none",
    mask: "mask_std",
    tongue: "tongue_pink",
    pose: "pose_std"
  };
  var ITEMS = [
    ...Object.keys(SKINS).map((k) => item("skin", k, RAR.skin[k])),
    item("nation", "none", 0),
    ...Object.keys(NATIONS).map((k) => item("nation", k, 1)),
    ...Object.keys(RAR.hat).map((k) => item("hat", k, RAR.hat[k])),
    ...Object.keys(RAR.mask).map((k) => item("mask", k, RAR.mask[k])),
    ...Object.keys(TONGUES).map((k) => item("tongue", k, RAR.tongue[k])),
    ...Object.keys(RAR.pose).map((k) => item("pose", k, RAR.pose[k]))
  ];
  var BY_ID = Object.fromEntries(ITEMS.map((i) => [
    i.id,
    i
  ]));
  var FREE = [
    ...Object.values(DEFAULTS),
    "mask_none"
  ];
  var priceOf = (id) => META.price[BY_ID[id].rarity];
  var LEVEL_UNLOCKS = [
    "hat_beanie",
    "skin_mint",
    "tongue_blue",
    "nation_de",
    "pose_hop",
    "skin_mango",
    "hat_flower",
    "mask_red",
    "skin_plum",
    "nation_ch",
    "tongue_lime",
    "pose_sway",
    "hat_pirate",
    "skin_tiger",
    "nation_at",
    "tongue_gold",
    "skin_night",
    "pose_juggle",
    "hat_crown",
    "skin_gold"
  ];
  var unlockForLevel = (lv) => LEVEL_UNLOCKS[lv - 2] || null;
  var levelOfUnlock = (id) => {
    const i = LEVEL_UNLOCKS.indexOf(id);
    return i < 0 ? null : i + 2;
  };
  var defaultCosmetics = () => ({
    owned: [
      ...FREE
    ],
    equipped: {
      ...DEFAULTS
    },
    fresh: []
  });
  function ensureCosmetics(c) {
    if (!c || typeof c !== "object") return defaultCosmetics();
    c.owned = [
      .../* @__PURE__ */ new Set([
        ...FREE,
        ...Array.isArray(c.owned) ? c.owned.filter((id) => BY_ID[id]) : []
      ])
    ];
    c.fresh = Array.isArray(c.fresh) ? c.fresh.filter((id) => c.owned.includes(id)) : [];
    const eq = c.equipped && typeof c.equipped === "object" ? c.equipped : {};
    c.equipped = {};
    for (const s of SLOTS) c.equipped[s] = BY_ID[eq[s]] && BY_ID[eq[s]].slot === s && c.owned.includes(eq[s]) ? eq[s] : DEFAULTS[s];
    return c;
  }
  function grant(c, id) {
    if (!BY_ID[id] || c.owned.includes(id)) return false;
    c.owned.push(id);
    c.fresh.push(id);
    return true;
  }
  function equip(c, id) {
    const it = BY_ID[id];
    if (!it || !c.owned.includes(id)) return false;
    c.equipped[it.slot] = id;
    c.fresh = c.fresh.filter((x) => x !== id);
    return true;
  }
  function buy(save, id) {
    const it = BY_ID[id];
    if (!it || save.cosmetics.owned.includes(id)) return false;
    const p = priceOf(id);
    if (save.coins < p) return false;
    save.coins -= p;
    grant(save.cosmetics, id);
    equip(save.cosmetics, id);
    return true;
  }
  function randomUnowned(c, rnd = Math.random) {
    const pool = ITEMS.filter((i) => !c.owned.includes(i.id));
    if (!pool.length) return null;
    const w = {
      common: 10,
      rare: 5,
      epic: 2,
      legendary: 0.6
    };
    let x = rnd() * pool.reduce((a, i) => a + w[i.rarity], 0);
    for (const i of pool) {
      x -= w[i.rarity];
      if (x <= 0) return i.id;
    }
    return pool[pool.length - 1].id;
  }
  function lookOf(c, tryId = null) {
    const e = {
      ...c.equipped
    };
    if (tryId && BY_ID[tryId]) e[BY_ID[tryId].slot] = tryId;
    const k = (s) => BY_ID[e[s]].key;
    return {
      skin: k("skin"),
      nation: k("nation") === "none" ? null : k("nation"),
      hat: k("hat"),
      mask: k("mask"),
      tongue: k("tongue"),
      pose: k("pose")
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/meta/save.js
  var SAVE_VERSION = 3;
  var CONTROL_MODES = [
    "anywhere",
    "moveLeft",
    "moveRight"
  ];
  function defaultSave() {
    return {
      v: SAVE_VERSION,
      settings: {
        music: 0.7,
        sfx: 0.9,
        haptics: false,
        shake: true,
        controls: "anywhere",
        autoTongue: false,
        lang: "auto",
        quality: "auto",
        debug: false
      },
      best: {
        floor: 0,
        loot: 0
      },
      stats: {
        runs: 0,
        floors: 0,
        loot: 0,
        stars: 0,
        perfect: 0,
        bosses: 0,
        close: 0,
        hides: 0,
        tails: 0,
        grabs: 0,
        playTime: 0
      },
      tutorial: {
        done: false
      },
      startFloor: 1,
      counters: {
        runs: 0
      },
      met: {},
      pieces: [],
      // version 2: rewards
      coins: 0,
      xp: 0,
      cosmetics: defaultCosmetics(),
      medals: {},
      tasks: {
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
      // version 3: competition
      rival: {
        tier: 0,
        wins: 0
      },
      daily: {
        date: "",
        best: 0,
        runs: 0,
        floors: 0,
        beat: false
      }
    };
  }
  var isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  var MIGRATIONS = {
    1: (d) => ({
      ...d,
      v: 2,
      coins: Math.min(600, Math.max(0, Math.floor(Number(d.stats?.floors) || 0)) * 6)
    }),
    // 2 → 3: magpies that the record already passed count as beaten
    2: (d) => ({
      ...d,
      v: 3,
      rival: {
        tier: RIVAL.floors.filter((f) => (Number(d.best?.floor) || 0) >= f).length,
        wins: 0
      }
    })
  };
  function mergeDefaults(def, data) {
    if (!isObject(data)) return JSON.parse(JSON.stringify(def));
    const out = {};
    for (const key of Object.keys(data)) out[key] = data[key];
    for (const key of Object.keys(def)) {
      const d = def[key], v = data[key];
      if (Array.isArray(d)) out[key] = Array.isArray(v) ? v : d.slice();
      else if (isObject(d)) out[key] = mergeDefaults(d, v);
      else if (typeof d === "number") out[key] = typeof v === "number" && Number.isFinite(v) ? v : d;
      else out[key] = typeof v === typeof d ? v : d;
    }
    return out;
  }
  function migrate(raw) {
    let data = isObject(raw) ? raw : {}, v = Number.isInteger(data.v) ? data.v : 0;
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
    const out = mergeDefaults(defaultSave(), data), int = (x) => Math.max(0, Math.floor(Number(x) || 0));
    out.v = Math.max(SAVE_VERSION, v);
    out.best.floor = int(out.best.floor);
    out.best.loot = int(out.best.loot);
    if (!CONTROL_MODES.includes(out.settings.controls)) out.settings.controls = "anywhere";
    for (const k of [
      "music",
      "sfx"
    ]) out.settings[k] = Math.max(0, Math.min(1, out.settings[k]));
    if (out.startFloor % 10 !== 1 || out.startFloor > out.best.floor + 1) out.startFloor = 1;
    for (const k of [
      "coins",
      "xp"
    ]) out[k] = int(out[k]);
    out.chest.pending = int(out.chest.pending);
    out.rival.tier = Math.min(RIVAL.floors.length, int(out.rival.tier));
    ensureCosmetics(out.cosmetics);
    out.tasks.list = out.tasks.list.filter((m) => isObject(m) && typeof m.id === "string" && m.target > 0);
    out.pieces = [
      ...new Set(out.pieces.filter((p) => Number.isInteger(p) && p >= 0 && p < 30))
    ];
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
    save.counters.runs++;
    for (const k of [
      "floors",
      "loot",
      "stars",
      "perfect",
      "bosses",
      "close",
      "hides",
      "tails",
      "grabs"
    ]) st[k] += r[k] || 0;
    st.playTime += r.time || 0;
    const newBest = !r.daily && r.floor > save.best.floor, newLoot = !r.daily && r.loot > save.best.loot;
    if (newBest) save.best.floor = r.floor;
    if (newLoot) save.best.loot = r.loot;
    const pieces = (r.pieces || []).filter((p) => !save.pieces.includes(p));
    save.pieces.push(...pieces);
    return {
      newBest,
      newLoot,
      newPieces: pieces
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
      // TODO SDK: Speichern: Spielstand in die YouTube-Cloud (saveData), erst nach loadData
      writing = (async () => {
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
      // must finish before the first save (Playables rule)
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/i18n/de.js
  var de_default = {
    "pause": "Pause",
    "resume": "WEITER",
    "menu": "Men\xFC",
    "restart": "Neu starten",
    "back": "ZUR\xDCCK",
    "settings": "Einstellungen",
    "on": "An",
    "off": "Aus",
    "nocanvas": "Dieses Ger\xE4t kann das Spiel leider nicht zeichnen.",
    "title.play": "LOS",
    "title.floor": "Rekord: Stockwerk {n}",
    "title.first": "Schleich. Tarn dich. Klau.",
    "title.start": "Einstieg: Stockwerk {n}",
    "keys": "WASD schleichen \xB7 loslassen = tarnen \xB7 Leertaste = Zunge",
    "hud.floor": "STOCK",
    "hud.tongue": "ZUNGE",
    "set.music": "Musik",
    "set.sfx": "Ger\xE4usche",
    "set.haptics": "Vibration",
    "set.shake": "Bildwackeln",
    "set.controls": "Steuerung",
    "set.anywhere": "\xDCberall",
    "set.moveLeft": "Bewegen links",
    "set.moveRight": "Bewegen rechts",
    "set.auto": "Auto-Zunge",
    "set.lang": "Sprache",
    "set.quality": "Grafik",
    "set.debug": "Testanzeige",
    "q.auto": "Auto",
    "q.high": "Hoch",
    "q.medium": "Mittel",
    "q.low": "Niedrig",
    "lang.auto": "Auto",
    "lang.de": "Deutsch",
    "lang.en": "English",
    "tut.drag": "Ziehen",
    "tut.keys": "WASD",
    "tut.tap": "Tippen",
    "tut.click": "Klicken",
    "tut.space": "Leertaste",
    "tut.release": "LOSLASSEN!",
    "tut.hidden": "UNSICHTBAR!",
    "tut.lift": "Zum Aufzug!",
    "world.museum": "STADTMUSEUM",
    "world.palace": "JUWELENPALAST",
    "world.casino": "CASINO",
    "world.lab": "WELTRAUMLABOR",
    "world.volcano": "VULKAN-VERSTECK",
    "new.cam": "KAMERA",
    "new.cam.t": "Kurz stillhalten, wenn sie schaut",
    "new.laser": "LASER",
    "new.laser.t": "Warten \u2013 oder den roten Knopf",
    "new.dog": "WACHHUND",
    "new.dog.t": "Im Kreis nur langsam schleichen",
    "new.pattern": "MUSTERBODEN",
    "new.pattern.t": "Tarnen dauert hier l\xE4nger",
    "new.dark": "LICHTSCHALTER",
    "new.dark.t": "Licht aus: W\xE4chter sehen schlecht",
    "new.mirror": "SPIEGEL",
    "new.mirror.t": "Lichtkegel springen um die Ecke",
    "boss.director": "DER NACHTDIREKTOR",
    "boss.director.t": "Der Pfeil zeigt, wohin er gleich schaut",
    "boss.flash": "DIE BLITZLICHT-FOTOGRAFIN",
    "boss.flash.t": "Beim Blitz getarnt sein",
    "boss.double": "DR. DOPPELBLICK",
    "boss.double.t": "Zwei Lampen, immer in Bewegung",
    "msg.alarm": "ENTDECKT!",
    "msg.close": "HAUCHD\xDCNN!",
    "msg.open": "Aufzug offen!",
    "msg.locked": "Erst absch\xFCtteln!",
    "msg.timeup": "Zeit um \u2013 Nachtwache!",
    "msg.tail": "SCHWANZ AB!",
    "msg.free": "Nochmal!",
    "msg.grown": "Schwanz nachgewachsen!",
    "msg.combo": "\xD7{n}",
    "msg.record": "NEUER REKORD!",
    "msg.unsealed": "Vitrine offen!",
    "lift.clock": "P\xFCnktlich",
    "lift.unseen": "Unentdeckt",
    "lift.all": "Alle Beute",
    "lift.next": "STOCKWERK {n}",
    "over.paper": "MUSEUMS-KURIER",
    "over.extra": "Nachtausgabe",
    "over.h0": "TOLLPATSCH IM MUSEUM!",
    "over.h1": "CHAM\xC4LEON GESICHTET!",
    "over.h2": "DREISTER JUWELEN-COUP!",
    "over.h3": "PHANTOM NARRT DIE WACHE!",
    "over.h4": "MEISTERDIEB UNAUFHALTSAM!",
    "over.hr": "REKORD-RAUB!",
    "over.by.guard": "Von der Wache geschnappt \u2013 Stockwerk {n}",
    "over.by.cam": "Von der Kamera verraten \u2013 Stockwerk {n}",
    "over.by.boss": "Vom Boss geschnappt \u2013 Stockwerk {n}",
    "over.by.dog": "Vom Wachhund gestellt \u2013 Stockwerk {n}",
    "over.by.night": "Von der Nachtwache geschnappt \u2013 Stockwerk {n}",
    "over.floors": "Stockwerke",
    "over.loot": "Beute",
    "over.stars": "Sterne",
    "over.best": "Rekord: {n}",
    "over.again": "NOCHMAL",
    "over.tip.guard": "Tipp: Loslassen, bevor das Licht dich ber\xFChrt.",
    "over.tip.boss": "Tipp: Erst schauen, dann laufen.",
    "over.tip.dog": "Tipp: Im gestrichelten Kreis langsam ziehen.",
    "over.tip.night": "Tipp: Die Uhr oben \u2013 danach kommt die Nachtwache.",
    // phase 2: rewards
    "menu.wardrobe": "Garderobe",
    "menu.museum": "Museum",
    "menu.tasks": "Aufgaben",
    "menu.trophies": "Troph\xE4en",
    "lvl": "Level {n}",
    "slot.skin": "Haut",
    "slot.nation": "Farben",
    "slot.hat": "H\xFCte",
    "slot.mask": "Masken",
    "slot.tongue": "Zunge",
    "slot.pose": "Aufzugs-Pose",
    "rarity.common": "Gew\xF6hnlich",
    "rarity.rare": "Selten",
    "rarity.epic": "Episch",
    "rarity.legendary": "Legend\xE4r",
    "w.level": "geschenkt ab Level {n}",
    "w.worn": "AN",
    "w.wear": "ANZIEHEN",
    "m.floors": "Stockwerk {a}\u2013{b}",
    "item.none": "Ohne",
    "item.skin_leaf": "Blattgr\xFCn",
    "item.skin_mint": "Minze",
    "item.skin_sky": "Himmel",
    "item.skin_berry": "Beere",
    "item.skin_mango": "Mango",
    "item.skin_plum": "Pflaume",
    "item.skin_chili": "Chili",
    "item.skin_tiger": "Tiger",
    "item.skin_zebra": "Zebra",
    "item.skin_dots": "Tupfen",
    "item.skin_night": "Sternennacht",
    "item.skin_lava": "Lava",
    "item.skin_chrome": "Chrom",
    "item.skin_gold": "Pures Gold",
    "item.skin_rainbow": "Regenbogen",
    "item.hat_none": "Ohne Hut",
    "item.hat_beanie": "Einbrecherm\xFCtze",
    "item.hat_party": "Partyhut",
    "item.hat_flower": "Bl\xFCte",
    "item.hat_fez": "Fez",
    "item.hat_chef": "Kochm\xFCtze",
    "item.hat_pirate": "Piratenhut",
    "item.hat_tophat": "Zylinder",
    "item.hat_halo": "Heiligenschein",
    "item.hat_crown": "Krone",
    "item.hat_astronaut": "Raumhelm",
    "item.mask_std": "Schwarze Maske",
    "item.mask_red": "Rote Maske",
    "item.mask_none": "Ohne Maske",
    "item.mask_pink": "Rosa Maske",
    "item.mask_gold": "Goldmaske",
    "item.tongue_pink": "Himbeerzunge",
    "item.tongue_cherry": "Kirschzunge",
    "item.tongue_blue": "Blaubeerzunge",
    "item.tongue_lime": "Limettenzunge",
    "item.tongue_violet": "Traubenzunge",
    "item.tongue_gold": "Goldzunge",
    "item.tongue_rainbow": "Regenbogenzunge",
    "item.pose_std": "Cool bleiben",
    "item.pose_hop": "H\xFCpfen",
    "item.pose_sway": "Disco",
    "item.pose_nap": "Nickerchen",
    "item.pose_juggle": "Jonglieren",
    "item.pose_spin": "Salto",
    "item.pose_stars": "Sternenregen",
    "task.floors": "{n} Stockwerke schaffen",
    "task.loot": "{n} Beutest\xFCcke schnappen",
    "task.unseen": "{n} Stockwerke unentdeckt",
    "task.fast": "{n} Stockwerke p\xFCnktlich",
    "task.perfect": "{n}\xD7 alle drei Sterne",
    "task.close": "{n}\xD7 hauchd\xFCnn entkommen",
    "task.boss": "{n} Bosse austricksen",
    "task.runs": "{n} Runden spielen",
    "task.hides": "{n}\xD7 tarnen",
    "streak.title": "Jeden Tag dabei",
    "streak.day": "Tag {n}",
    "chest.title": "Tresor",
    "chest.open": "TRESOR \xD6FFNEN",
    "medal.1": "Bronze",
    "medal.2": "Silber",
    "medal.3": "Gold",
    "medal.how": "10 Stockwerke einer Welt in einem Lauf. Mehr Sterne = bessere Medaille.",
    "stat.best": "Rekord",
    "stat.grabs": "Beutest\xFCcke",
    "stat.stars": "Sterne",
    "stat.runs": "Runden",
    "ach.title": "Erfolge",
    "ach.floor5": "Stockwerk 5",
    "ach.floor10": "Stockwerk 10",
    "ach.floor20": "Stockwerk 20",
    "ach.floor30": "Stockwerk 30",
    "ach.floor50": "Stockwerk 50",
    "ach.loot500": "500 Beutest\xFCcke",
    "ach.loot5000": "5.000 Beutest\xFCcke",
    "ach.perfect10": "10\xD7 alle Sterne",
    "ach.perfect100": "100\xD7 alle Sterne",
    "ach.close25": "25\xD7 hauchd\xFCnn",
    "ach.boss10": "10 Bosse",
    "ach.gold1": "Erste Goldmedaille",
    "ach.medals5": "Medaille in jeder Welt",
    "ach.hall1": "Ein Saal voll",
    "ach.museum": "Museum komplett",
    "ach.style20": "20 Outfit-Teile",
    "ach.styleAll": "Garderobe komplett",
    "ach.streak7": "7 Tage in Folge",
    "new.piece": "Neu im Museum",
    "new.item": "Neues Teil",
    "new.task": "Aufgabe geschafft",
    "new.ach": "Erfolg",
    "piece.0": "Nilstern",
    "piece.1": "Maske des Mondes",
    "piece.2": "T\xFCrkis-Ei",
    "piece.3": "Stadtpokal",
    "piece.4": "Smaragdkatze",
    "piece.5": "Sternenzepter",
    "piece.6": "Rosenherz",
    "piece.7": "Ballmaske",
    "piece.8": "Rubin-Ei",
    "piece.9": "K\xF6nigskelch",
    "piece.10": "Rubinkatze",
    "piece.11": "Palastzepter",
    "piece.12": "Gl\xFCcksstein",
    "piece.13": "Joker-Maske",
    "piece.14": "Roulette-Ei",
    "piece.15": "Jackpot-Pokal",
    "piece.16": "Gl\xFCckskatze",
    "piece.17": "Spielerstab",
    "piece.18": "Kometenkern",
    "piece.19": "Alien-Maske",
    "piece.20": "Mond-Ei",
    "piece.21": "Orbit-Pokal",
    "piece.22": "Robokatze",
    "piece.23": "Laserstab",
    "piece.24": "Lavaherz",
    "piece.25": "Feuermaske",
    "piece.26": "Drachenei",
    "piece.27": "Glutkelch",
    "piece.28": "Vulkankatze",
    "piece.29": "Flammenzepter",
    // phase 3: competition
    "rival.passed": "ELSTER \xDCBERHOLT!",
    "rival.at": "Erwischt in Stockwerk {n}",
    "rival.next": "Die Elster kam bis Stockwerk {n}",
    "daily.btn": "Tages-Coup",
    "daily.title": "Tages-Coup",
    "daily.text": "F\xFCnf Stockwerke, heute f\xFCr alle gleich. Beute, Uhr und Unsichtbarkeit z\xE4hlen.",
    "daily.you": "Dein Bestes heute",
    "daily.rival": "Elster-Diebin",
    "daily.won": "Elster geschlagen!",
    "daily.prize": "Schlag die Elster: +{n} M\xFCnzen",
    "daily.again": "NOCHMAL",
    "daily.beat": "Elster geschlagen: {n}",
    "daily.lost": "Die Elster holte {n}",
    "over.hd": "TAGES-COUP GELUNGEN!",
    "over.done": "Alle f\xFCnf Stockwerke leer ger\xE4umt",
    // phase 4: optional ads
    "ad.tail": "Schwanz nachwachsen?",
    "ad.tail.t": "Stockwerk {n} noch einmal versuchen, Beute behalten.",
    "ad.watch": "WEITER",
    "ad.no": "Nein danke",
    "ad.double": "M\xFCnzen verdoppeln"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/i18n/en.js
  var en_default = {
    "pause": "Pause",
    "resume": "RESUME",
    "menu": "Menu",
    "restart": "Restart",
    "back": "BACK",
    "settings": "Settings",
    "on": "On",
    "off": "Off",
    "nocanvas": "Sorry, this device cannot draw the game.",
    "title.play": "GO",
    "title.floor": "Best: floor {n}",
    "title.first": "Sneak. Blend in. Steal.",
    "title.start": "Start at floor {n}",
    "keys": "WASD sneak \xB7 let go = blend in \xB7 Space = tongue",
    "hud.floor": "FLOOR",
    "hud.tongue": "TONGUE",
    "set.music": "Music",
    "set.sfx": "Sounds",
    "set.haptics": "Vibration",
    "set.shake": "Screen shake",
    "set.controls": "Controls",
    "set.anywhere": "Anywhere",
    "set.moveLeft": "Move left",
    "set.moveRight": "Move right",
    "set.auto": "Auto tongue",
    "set.lang": "Language",
    "set.quality": "Graphics",
    "set.debug": "Test panel",
    "q.auto": "Auto",
    "q.high": "High",
    "q.medium": "Medium",
    "q.low": "Low",
    "lang.auto": "Auto",
    "lang.de": "Deutsch",
    "lang.en": "English",
    "tut.drag": "Drag",
    "tut.keys": "WASD",
    "tut.tap": "Tap",
    "tut.click": "Click",
    "tut.space": "Space",
    "tut.release": "LET GO!",
    "tut.hidden": "INVISIBLE!",
    "tut.lift": "To the elevator!",
    "world.museum": "CITY MUSEUM",
    "world.palace": "JEWEL PALACE",
    "world.casino": "CASINO",
    "world.lab": "SPACE LAB",
    "world.volcano": "VOLCANO HIDEOUT",
    "new.cam": "CAMERA",
    "new.cam.t": "Hold still while it looks at you",
    "new.laser": "LASERS",
    "new.laser.t": "Wait \u2013 or use the red button",
    "new.dog": "GUARD DOG",
    "new.dog.t": "Move slowly inside its circle",
    "new.pattern": "TRICKY FLOOR",
    "new.pattern.t": "Blending in takes longer here",
    "new.dark": "LIGHT SWITCH",
    "new.dark.t": "Lights off: guards see badly",
    "new.mirror": "MIRRORS",
    "new.mirror.t": "Light bounces around the corner",
    "boss.director": "THE NIGHT DIRECTOR",
    "boss.director.t": "The arrow shows where he looks next",
    "boss.flash": "THE FLASH PHOTOGRAPHER",
    "boss.flash.t": "Be blended in when it flashes",
    "boss.double": "DR. DOUBLE GLANCE",
    "boss.double.t": "Two lamps, always moving",
    "msg.alarm": "SPOTTED!",
    "msg.close": "SO CLOSE!",
    "msg.open": "Elevator open!",
    "msg.locked": "Shake them off first!",
    "msg.timeup": "Time is up \u2013 night watch!",
    "msg.tail": "TAIL OFF!",
    "msg.free": "Try again!",
    "msg.grown": "Your tail grew back!",
    "msg.combo": "\xD7{n}",
    "msg.record": "NEW BEST!",
    "msg.unsealed": "Case unlocked!",
    "lift.clock": "On time",
    "lift.unseen": "Unseen",
    "lift.all": "All loot",
    "lift.next": "FLOOR {n}",
    "over.paper": "MUSEUM TIMES",
    "over.extra": "Night edition",
    "over.h0": "CLUMSY LIZARD IN MUSEUM!",
    "over.h1": "CHAMELEON SPOTTED!",
    "over.h2": "DARING JEWEL HEIST!",
    "over.h3": "PHANTOM FOOLS THE GUARDS!",
    "over.h4": "MASTER THIEF UNSTOPPABLE!",
    "over.hr": "RECORD HEIST!",
    "over.by.guard": "Caught by a guard \u2013 floor {n}",
    "over.by.cam": "Given away by a camera \u2013 floor {n}",
    "over.by.boss": "Caught by the boss \u2013 floor {n}",
    "over.by.dog": "Cornered by the dog \u2013 floor {n}",
    "over.by.night": "Caught by the night watch \u2013 floor {n}",
    "over.floors": "Floors",
    "over.loot": "Loot",
    "over.stars": "Stars",
    "over.best": "Best: {n}",
    "over.again": "AGAIN",
    "over.tip.guard": "Tip: let go before the light touches you.",
    "over.tip.boss": "Tip: watch first, then run.",
    "over.tip.dog": "Tip: drag gently inside the dashed circle.",
    "over.tip.night": "Tip: mind the clock \u2013 then the night watch comes.",
    // phase 2: rewards
    "menu.wardrobe": "Wardrobe",
    "menu.museum": "Museum",
    "menu.tasks": "Tasks",
    "menu.trophies": "Trophies",
    "lvl": "Level {n}",
    "slot.skin": "Skin",
    "slot.nation": "Colors",
    "slot.hat": "Hats",
    "slot.mask": "Masks",
    "slot.tongue": "Tongue",
    "slot.pose": "Elevator pose",
    "rarity.common": "Common",
    "rarity.rare": "Rare",
    "rarity.epic": "Epic",
    "rarity.legendary": "Legendary",
    "w.level": "free at level {n}",
    "w.worn": "ON",
    "w.wear": "WEAR",
    "m.floors": "Floor {a}\u2013{b}",
    "item.none": "None",
    "item.skin_leaf": "Leaf green",
    "item.skin_mint": "Mint",
    "item.skin_sky": "Sky",
    "item.skin_berry": "Berry",
    "item.skin_mango": "Mango",
    "item.skin_plum": "Plum",
    "item.skin_chili": "Chili",
    "item.skin_tiger": "Tiger",
    "item.skin_zebra": "Zebra",
    "item.skin_dots": "Dots",
    "item.skin_night": "Starry night",
    "item.skin_lava": "Lava",
    "item.skin_chrome": "Chrome",
    "item.skin_gold": "Pure gold",
    "item.skin_rainbow": "Rainbow",
    "item.hat_none": "No hat",
    "item.hat_beanie": "Burglar beanie",
    "item.hat_party": "Party hat",
    "item.hat_flower": "Blossom",
    "item.hat_fez": "Fez",
    "item.hat_chef": "Chef hat",
    "item.hat_pirate": "Pirate hat",
    "item.hat_tophat": "Top hat",
    "item.hat_halo": "Halo",
    "item.hat_crown": "Crown",
    "item.hat_astronaut": "Space helmet",
    "item.mask_std": "Black mask",
    "item.mask_red": "Red mask",
    "item.mask_none": "No mask",
    "item.mask_pink": "Pink mask",
    "item.mask_gold": "Golden mask",
    "item.tongue_pink": "Raspberry tongue",
    "item.tongue_cherry": "Cherry tongue",
    "item.tongue_blue": "Blueberry tongue",
    "item.tongue_lime": "Lime tongue",
    "item.tongue_violet": "Grape tongue",
    "item.tongue_gold": "Golden tongue",
    "item.tongue_rainbow": "Rainbow tongue",
    "item.pose_std": "Stay cool",
    "item.pose_hop": "Hopping",
    "item.pose_sway": "Disco",
    "item.pose_nap": "Power nap",
    "item.pose_juggle": "Juggling",
    "item.pose_spin": "Somersault",
    "item.pose_stars": "Star shower",
    "task.floors": "Clear {n} floors",
    "task.loot": "Grab {n} pieces of loot",
    "task.unseen": "{n} floors unseen",
    "task.fast": "{n} floors on time",
    "task.perfect": "All three stars {n}\xD7",
    "task.close": "{n} hair\u2019s-breadth escapes",
    "task.boss": "Outwit {n} bosses",
    "task.runs": "Play {n} runs",
    "task.hides": "Camouflage {n}\xD7",
    "streak.title": "Every day",
    "streak.day": "Day {n}",
    "chest.title": "Safe",
    "chest.open": "OPEN THE SAFE",
    "medal.1": "Bronze",
    "medal.2": "Silver",
    "medal.3": "Gold",
    "medal.how": "Clear all 10 floors of a world in one run. More stars = better medal.",
    "stat.best": "Best",
    "stat.grabs": "Loot pieces",
    "stat.stars": "Stars",
    "stat.runs": "Runs",
    "ach.title": "Achievements",
    "ach.floor5": "Floor 5",
    "ach.floor10": "Floor 10",
    "ach.floor20": "Floor 20",
    "ach.floor30": "Floor 30",
    "ach.floor50": "Floor 50",
    "ach.loot500": "500 pieces of loot",
    "ach.loot5000": "5,000 pieces of loot",
    "ach.perfect10": "All stars 10\xD7",
    "ach.perfect100": "All stars 100\xD7",
    "ach.close25": "25 close escapes",
    "ach.boss10": "10 bosses",
    "ach.gold1": "First gold medal",
    "ach.medals5": "A medal in every world",
    "ach.hall1": "One hall full",
    "ach.museum": "Museum complete",
    "ach.style20": "20 outfit pieces",
    "ach.styleAll": "Wardrobe complete",
    "ach.streak7": "7 days in a row",
    "new.piece": "New in your museum",
    "new.item": "New item",
    "new.task": "Task done",
    "new.ach": "Achievement",
    "piece.0": "Nile Star",
    "piece.1": "Moon Mask",
    "piece.2": "Turquoise Egg",
    "piece.3": "City Cup",
    "piece.4": "Emerald Cat",
    "piece.5": "Star Scepter",
    "piece.6": "Rose Heart",
    "piece.7": "Ball Mask",
    "piece.8": "Ruby Egg",
    "piece.9": "Royal Chalice",
    "piece.10": "Ruby Cat",
    "piece.11": "Palace Scepter",
    "piece.12": "Lucky Stone",
    "piece.13": "Joker Mask",
    "piece.14": "Roulette Egg",
    "piece.15": "Jackpot Cup",
    "piece.16": "Lucky Cat",
    "piece.17": "Gambler Cane",
    "piece.18": "Comet Core",
    "piece.19": "Alien Mask",
    "piece.20": "Moon Egg",
    "piece.21": "Orbit Cup",
    "piece.22": "Robo Cat",
    "piece.23": "Laser Rod",
    "piece.24": "Lava Heart",
    "piece.25": "Fire Mask",
    "piece.26": "Dragon Egg",
    "piece.27": "Ember Chalice",
    "piece.28": "Volcano Cat",
    "piece.29": "Flame Scepter",
    // phase 3: competition
    "rival.passed": "MAGPIE OVERTAKEN!",
    "rival.at": "Caught on floor {n}",
    "rival.next": "The magpie made it to floor {n}",
    "daily.btn": "Daily Heist",
    "daily.title": "Daily Heist",
    "daily.text": "Five floors, the same for everyone today. Loot, clock and staying unseen count.",
    "daily.you": "Your best today",
    "daily.rival": "Magpie thief",
    "daily.won": "Magpie beaten!",
    "daily.prize": "Beat the magpie: +{n} coins",
    "daily.again": "AGAIN",
    "daily.beat": "Magpie beaten: {n}",
    "daily.lost": "The magpie got {n}",
    "over.hd": "DAILY HEIST DONE!",
    "over.done": "All five floors cleaned out",
    // phase 4: optional ads
    "ad.tail": "Regrow the tail?",
    "ad.tail.t": "Try floor {n} again and keep your loot.",
    "ad.watch": "CONTINUE",
    "ad.no": "No thanks",
    "ad.double": "Double coins"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/core/grid.js
  var W = 9;
  var H = 14;
  var FREE2 = 0;
  var WALL = 1;
  var CASE = 2;
  var MIRROR = 3;
  var idx = (x, y) => y * W + x;
  var cx = (c) => c % W + 0.5;
  var cy = (c) => Math.floor(c / W) + 0.5;
  var inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  var cellAt = (x, y) => idx(Math.max(0, Math.min(W - 1, Math.floor(x))), Math.max(0, Math.min(H - 1, Math.floor(y))));
  var DIRS = [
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
    ],
    [
      0,
      -1
    ]
  ];
  function angDiff(a, b) {
    let d = (a - b) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }
  function castRay(grid, ox, oy, dx, dy, max, hit) {
    let x = Math.floor(ox), y = Math.floor(oy);
    const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
    const ddx = dx === 0 ? Infinity : Math.abs(1 / dx), ddy = dy === 0 ? Infinity : Math.abs(1 / dy);
    let tx = dx === 0 ? Infinity : (dx > 0 ? x + 1 - ox : ox - x) * ddx;
    let ty = dy === 0 ? Infinity : (dy > 0 ? y + 1 - oy : oy - y) * ddy;
    for (let i = 0; i < 64; i++) {
      let t2, nx = 0, ny = 0;
      if (tx < ty) {
        t2 = tx;
        tx += ddx;
        x += sx;
        nx = -sx;
      } else {
        t2 = ty;
        ty += ddy;
        y += sy;
        ny = -sy;
      }
      if (t2 >= max) break;
      const kind = inside(x, y) ? grid[y * W + x] : WALL;
      if (kind) {
        if (hit) {
          hit.kind = kind;
          hit.nx = nx;
          hit.ny = ny;
        }
        return t2;
      }
    }
    if (hit) hit.kind = 0;
    return max;
  }
  function los(grid, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy);
    if (d < 1e-6) return true;
    return castRay(grid, x0, y0, dx / d, dy / d, d, null) >= d - 1e-6;
  }
  function seesPoint(grid, mirrors, ox, oy, dir, half, range, px, py) {
    const dx = px - ox, dy = py - oy, d = Math.hypot(dx, dy);
    if (d <= range && (half >= Math.PI || d < 0.25 || Math.abs(angDiff(Math.atan2(dy, dx), dir)) <= half) && los(grid, ox, oy, px, py)) return Math.max(0.01, d);
    for (let k = 0; k < mirrors.length; k++) {
      const mx = mirrors[k] % W, my = Math.floor(mirrors[k] / W);
      if (Math.abs(mx + 0.5 - ox) + Math.abs(my + 0.5 - oy) > range + 1.5) continue;
      for (const [nx, ny] of DIRS) {
        const c = nx * (mx + (nx > 0 ? 1 : 0)) + ny * (my + (ny > 0 ? 1 : 0));
        const so = nx * ox + ny * oy - c, sp = nx * px + ny * py - c;
        if (so <= 0.02 || sp <= 0.02) continue;
        const ix = px - 2 * sp * nx, iy = py - 2 * sp * ny;
        const rx = ix - ox, ry = iy - oy, rd = Math.hypot(rx, ry);
        if (rd > range || half < Math.PI && Math.abs(angDiff(Math.atan2(ry, rx), dir)) > half) continue;
        const u = so / (so + sp);
        const hx = ox + rx * u + nx * 4e-3, hy = oy + ry * u + ny * 4e-3;
        const along = nx ? hy - my : hx - mx;
        if (along < 0 || along > 1) continue;
        if (los(grid, ox, oy, hx, hy) && los(grid, hx, hy, px, py)) return rd;
      }
    }
    return 0;
  }
  function conePolygons(grid, ox, oy, dir, half, range, rays = 26) {
    const main = [
      ox,
      oy
    ], out = [
      main
    ], hit = {
      kind: 0,
      nx: 0,
      ny: 0
    };
    const full = half >= Math.PI;
    if (full) main.length = 0;
    let refl = null, face2 = "";
    for (let i = 0; i <= rays; i++) {
      const a = dir - half + 2 * half * i / rays;
      const dx = Math.cos(a), dy = Math.sin(a);
      const d = castRay(grid, ox, oy, dx, dy, range, hit);
      const hx = ox + dx * d, hy = oy + dy * d;
      main.push(hx, hy);
      if (hit.kind === MIRROR && range - d > 0.1) {
        const key = hit.nx + "," + hit.ny + "," + Math.floor(hx - hit.nx * 0.01) + "," + Math.floor(hy - hit.ny * 0.01);
        if (key !== face2) {
          refl = {
            a: [],
            b: []
          };
          face2 = key;
          out.push(refl);
        }
        const rx = hit.nx ? -dx : dx, ry = hit.ny ? -dy : dy;
        const sx = hx + hit.nx * 4e-3, sy = hy + hit.ny * 4e-3;
        const r = castRay(grid, sx, sy, rx, ry, range - d, null);
        refl.a.push(sx, sy);
        refl.b.push(sx + rx * r, sy + ry * r);
      } else {
        refl = null;
        face2 = "";
      }
    }
    for (let k = 1; k < out.length; k++) {
      const r = out[k], p = r.a.slice();
      for (let i = r.b.length - 2; i >= 0; i -= 2) p.push(r.b[i], r.b[i + 1]);
      out[k] = p;
    }
    return out.filter((p) => p.length >= 6);
  }
  function distances(grid, from, blocked = null) {
    const d = new Int16Array(W * H).fill(-1);
    if (grid[from]) return d;
    const q = [
      from
    ];
    d[from] = 0;
    for (let i = 0; i < q.length; i++) {
      const c = q[i], x = c % W, y = (c - x) / W;
      for (const [dx, dy] of DIRS) {
        const nx = x + dx, ny = y + dy;
        if (!inside(nx, ny)) continue;
        const n = ny * W + nx;
        if (grid[n] || d[n] >= 0 || blocked && blocked[n]) continue;
        d[n] = d[c] + 1;
        q.push(n);
      }
    }
    return d;
  }
  function pathTo(grid, from, to, pref = 0, blocked = null) {
    const d = distances(grid, to, blocked);
    if (d[from] < 0) return null;
    const out = [
      from
    ];
    let c = from, last = pref % 4;
    while (c !== to) {
      const x = c % W, y = (c - x) / W;
      let best = -1, bestDir = 0;
      for (let k = 0; k < 4; k++) {
        const dir = (last + k) % 4, nx = x + DIRS[dir][0], ny = y + DIRS[dir][1];
        if (!inside(nx, ny)) continue;
        const n = ny * W + nx;
        if (d[n] >= 0 && d[n] === d[c] - 1) {
          best = n;
          bestDir = dir;
          break;
        }
      }
      if (best < 0) return null;
      out.push(best);
      last = bestDir;
      c = best;
    }
    return out;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/render/figures.js
  var TAU = Math.PI * 2;
  var E = (c, x, y, rx, ry, fill, rot = 0) => {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU);
    c.fill();
  };
  function RR(c, x, y, w, h, r, fill) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
  }
  var line = (c, pts, w, col, cap = "round") => {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.lineCap = cap;
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.stroke();
  };
  var poly = (c, pts, fill) => {
    c.fillStyle = fill;
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath();
    c.fill();
  };
  function headPath(c) {
    c.beginPath();
    c.moveTo(0.12, -0.17);
    c.bezierCurveTo(0.24, -0.27, 0.42, -0.27, 0.54, -0.18);
    c.bezierCurveTo(0.66, -0.12, 0.76, -0.08, 0.76, 0);
    c.bezierCurveTo(0.76, 0.08, 0.66, 0.12, 0.54, 0.18);
    c.bezierCurveTo(0.42, 0.27, 0.24, 0.27, 0.12, 0.17);
    c.closePath();
  }
  var bodyPath = (c) => {
    c.beginPath();
    c.ellipse(-0.08, 0, 0.42, 0.255, 0, 0, TAU);
  };
  function tailOf(c, S, o) {
    if (!o.tail) {
      line(c, [
        -0.44,
        0,
        -0.55,
        0
      ], 0.17, S[1]);
      c.save();
      c.translate(-0.56, 0);
      c.rotate(0.6);
      RR(c, -0.1, -0.035, 0.2, 0.07, 0.03, "#ffe3c2");
      c.rotate(-1.2);
      RR(c, -0.1, -0.035, 0.2, 0.07, 0.03, "#ffd2a0");
      c.restore();
      return;
    }
    const wag = Math.sin(o.t * 2.2 + (o.walk || 0) * 0.5) * (0.12 + 0.2 * (o.mag || 0));
    const n = 26, pts = [];
    const cx0 = -0.8, cy0 = 0.15 * Math.cos(wag) + wag * 0.25;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      if (u < 0.25) {
        const k = u / 0.25;
        pts.push([
          -0.42 - 0.36 * k,
          (cy0 - 0.2) * k * k
        ]);
      } else {
        const k = (u - 0.25) / 0.75, a = -Math.PI / 2 - k * TAU * 1.35, r = 0.2 * (1 - k * 0.82);
        pts.push([
          cx0 + Math.cos(a) * r,
          cy0 + Math.sin(a) * r
        ]);
      }
    }
    for (const [col, extra] of [
      [
        S[1],
        0.05
      ],
      [
        S[0],
        0
      ]
    ]) {
      for (let i = 0; i < n; i++) {
        const w = 0.19 * (1 - i / n * 0.7) + extra * (1 - i / n * 0.4);
        line(c, [
          pts[i][0],
          pts[i][1],
          pts[i + 1][0],
          pts[i + 1][1]
        ], w, o.rainbow && !extra ? RAINBOW[Math.floor(i / n * 6) % 6] : col);
      }
    }
  }
  function skinMarks(c, id, S, nation, t2) {
    if (nation && NATIONS[nation]) {
      const [dir, ...cols] = NATIONS[nation];
      c.save();
      bodyPath(c);
      c.clip();
      cols.forEach((col, i) => {
        c.fillStyle = col;
        if (dir === "h") c.fillRect(-0.55, -0.27 + 0.54 * i / cols.length, 1.1, 0.54 / cols.length + 4e-3);
        else c.fillRect(-0.5 + 0.84 * i / cols.length, -0.3, 0.84 / cols.length + 4e-3, 0.6);
      });
      if (nation === "jp") E(c, -0.08, 0, 0.13, 0.13, "#d0142c");
      c.fillStyle = "rgba(0,0,0,0.16)";
      c.beginPath();
      c.ellipse(-0.08, 0.2, 0.42, 0.12, 0, 0, TAU);
      c.fill();
      c.restore();
      return;
    }
    c.save();
    bodyPath(c);
    c.clip();
    if (id === "tiger" || id === "zebra") {
      for (let i = 0; i < 6; i++) {
        c.strokeStyle = S[1];
        c.lineWidth = 0.055;
        c.beginPath();
        c.moveTo(-0.42 + i * 0.14, -0.3);
        c.quadraticCurveTo(-0.34 + i * 0.14, 0, -0.42 + i * 0.14, 0.3);
        c.stroke();
      }
    } else if (id === "dots") {
      for (let i = 0; i < 12; i++) E(c, -0.42 + i % 6 * 0.14, i < 6 ? -0.13 : 0.13, 0.045, 0.045, i % 2 ? S[2] : S[3]);
    } else if (id === "lava") {
      for (let i = 0; i < 5; i++) line(c, [
        -0.44 + i * 0.16,
        -0.25,
        -0.38 + i * 0.16,
        -0.05,
        -0.45 + i * 0.16,
        0.08,
        -0.38 + i * 0.16,
        0.26
      ], 0.035, i % 2 ? "#ff7a2e" : "#ffd23f");
    } else if (id === "rainbow") {
      RAINBOW.forEach((col, i) => {
        c.fillStyle = col;
        c.fillRect(-0.52 + i * 0.145, -0.3, 0.15, 0.6);
      });
    } else if (id === "night") {
      for (let i = 0; i < 9; i++) E(c, -0.42 + i * 37 % 80 / 100, -0.2 + i * 53 % 40 / 100, 0.018, 0.018, i % 3 ? "#fff" : S[3]);
    } else if (id === "gold" || id === "chrome") {
      c.globalAlpha = 0.55;
      c.fillStyle = "#fff";
      const u = t2 * 0.35 % 1.6 - 0.7;
      c.beginPath();
      c.moveTo(u, -0.3);
      c.lineTo(u + 0.12, -0.3);
      c.lineTo(u - 0.02, 0.3);
      c.lineTo(u - 0.14, 0.3);
      c.fill();
      c.globalAlpha = 1;
    } else {
      for (let i = 0; i < 5; i++) {
        E(c, -0.36 + i * 0.13, -0.15 + i % 2 * 0.03, 0.05, 0.035, S[2]);
        E(c, -0.3 + i * 0.13, 0.15 - i % 2 * 0.03, 0.05, 0.035, S[2]);
      }
    }
    c.restore();
  }
  function drawLutz(c, o) {
    const S = SKINS[o.skin] || SKINS.leaf;
    o = {
      t: 0,
      walk: 0,
      mag: 0,
      tail: true,
      eyes: [
        0,
        0
      ],
      blink: 0,
      ...o,
      rainbow: o.skin === "rainbow"
    };
    const st = Math.sin(o.walk), ct = Math.cos(o.walk), m = Math.min(1, (o.mag || 0) * 1.4);
    tailOf(c, S, o);
    const leg = (x, side, ph) => {
      const reach = ph * 0.13 * m;
      line(c, [
        x,
        side * 0.15,
        x + reach * 0.6 + 0.03,
        side * 0.33,
        x + reach + 0.1,
        side * 0.4
      ], 0.12, S[1]);
      line(c, [
        x,
        side * 0.15,
        x + reach * 0.6 + 0.03,
        side * 0.33,
        x + reach + 0.09,
        side * 0.39
      ], 0.075, S[0]);
      E(c, x + reach + 0.15, side * 0.38, 0.055, 0.04, S[2]);
      E(c, x + reach + 0.12, side * 0.45, 0.055, 0.04, S[2]);
    };
    leg(0.12, -1, st);
    leg(0.12, 1, -st);
    leg(-0.32, -1, -ct);
    leg(-0.32, 1, ct);
    c.save();
    c.scale(1 + 0.03 * Math.sin(o.t * 3), 1);
    bodyPath(c);
    c.fillStyle = S[0];
    c.fill();
    c.lineWidth = 0.045;
    c.strokeStyle = S[1];
    c.stroke();
    skinMarks(c, o.skin, S, o.nation, o.t);
    for (let i = 0; i < 7; i++) poly(c, [
      -0.44 + i * 0.1,
      -0.035,
      -0.36 + i * 0.1,
      0,
      -0.44 + i * 0.1,
      0.035
    ], S[3]);
    c.restore();
    headPath(c);
    c.fillStyle = S[0];
    c.fill();
    c.lineWidth = 0.045;
    c.strokeStyle = S[1];
    c.stroke();
    poly(c, [
      0.1,
      0,
      0.32,
      -0.13,
      0.5,
      0,
      0.32,
      0.13
    ], S[1]);
    poly(c, [
      0.14,
      0,
      0.32,
      -0.09,
      0.46,
      0,
      0.32,
      0.09
    ], S[3]);
    if (o.mask !== "none") {
      const mc = o.mask === "red" ? "#c8203c" : o.mask === "gold" ? GOLD : o.mask === "pink" ? PINK : "#1a1230";
      c.save();
      headPath(c);
      c.clip();
      c.fillStyle = mc;
      c.beginPath();
      c.moveTo(0.4, -0.3);
      c.lineTo(0.6, -0.3);
      c.lineTo(0.56, 0);
      c.lineTo(0.6, 0.3);
      c.lineTo(0.4, 0.3);
      c.lineTo(0.47, 0);
      c.fill();
      c.restore();
    }
    c.strokeStyle = S[1];
    c.lineWidth = 0.028;
    c.lineCap = "round";
    c.beginPath();
    if (o.sad) {
      c.arc(0.76, 0, 0.09, 2.3, 4, false);
    } else c.arc(0.6, 0, 0.115, -0.75, 0.75);
    c.stroke();
    drawLutzEyes(c, o, S);
  }
  function drawLutzEyes(c, o, S = SKINS[o.skin] || SKINS.leaf) {
    for (const k of [
      0,
      1
    ]) {
      const y = k ? 0.235 : -0.235, x = 0.45, a = (o.eyes || [
        0,
        0
      ])[k];
      E(c, x, y, 0.158, 0.158, S[1]);
      E(c, x, y, 0.135, 0.135, S[2]);
      E(c, x, y, 0.108, 0.108, "#ffffff");
      const bl = o.blink || 0;
      if (bl > 0.75) {
        E(c, x, y, 0.112, 0.112, S[0]);
        line(c, [
          x - 0.07,
          y,
          x + 0.07,
          y
        ], 0.025, S[1]);
        continue;
      }
      const big = o.wow ? 0.04 : 0.058;
      E(c, x + Math.cos(a) * 0.05, y + Math.sin(a) * 0.05, big, big, INK);
      E(c, x + Math.cos(a) * 0.05 + 0.02, y + Math.sin(a) * 0.05 - 0.02, 0.018, 0.018, "#fff");
    }
  }
  function drawTongue(c, x0, y0, x1, y1, k, w, id = "pink") {
    const [a, b] = TONGUES[id] || TONGUES.pink;
    const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, wob = Math.sin(k * 9) * w * 0.5;
    const mx = (x0 + x) / 2 - (y1 - y0) * 0.04 * wob, my = (y0 + y) / 2 + (x1 - x0) * 0.04 * wob;
    c.lineCap = "round";
    for (const [col, q] of [
      [
        b,
        1.5
      ],
      [
        a,
        1
      ]
    ]) {
      c.strokeStyle = col;
      c.lineWidth = w * q;
      c.beginPath();
      c.moveTo(x0, y0);
      c.quadraticCurveTo(mx, my, x, y);
      c.stroke();
    }
    E(c, x, y, w * 1.35, w * 1.35, b);
    E(c, x, y, w * 1.05, w * 1.05, a);
    E(c, x - w * 0.3, y - w * 0.4, w * 0.35, w * 0.3, "rgba(255,255,255,0.7)");
  }
  function drawHat(c, id, t2 = 0) {
    if (!id || id === "none") return;
    c.save();
    switch (id) {
      case "beanie":
        c.fillStyle = "#2a2148";
        c.beginPath();
        c.arc(0, -0.04, 0.17, Math.PI, 0);
        c.fill();
        RR(c, -0.19, -0.08, 0.38, 0.08, 0.03, "#ff5fa8");
        break;
      case "tophat":
        RR(c, -0.25, -0.05, 0.5, 0.06, 0.03, "#1a1230");
        RR(c, -0.15, -0.36, 0.3, 0.33, 0.03, "#241a44");
        c.fillStyle = PINK;
        c.fillRect(-0.15, -0.12, 0.3, 0.06);
        break;
      case "crown":
        poly(c, [
          -0.17,
          0,
          -0.2,
          -0.24,
          -0.09,
          -0.13,
          0,
          -0.28,
          0.09,
          -0.13,
          0.2,
          -0.24,
          0.17,
          0
        ], GOLD);
        E(c, 0, -0.07, 0.035, 0.035, PINK);
        E(c, -0.1, -0.06, 0.025, 0.025, TURQ);
        E(c, 0.1, -0.06, 0.025, 0.025, TURQ);
        break;
      case "fez":
        poly(c, [
          -0.14,
          0,
          -0.1,
          -0.25,
          0.1,
          -0.25,
          0.14,
          0
        ], "#d9253f");
        line(c, [
          0,
          -0.25,
          0.15,
          -0.2,
          0.17 + Math.sin(t2 * 4) * 0.02,
          -0.06
        ], 0.025, GOLD);
        break;
      case "party":
        poly(c, [
          -0.14,
          0,
          0,
          -0.38,
          0.14,
          0
        ], "#4ac3ff");
        line(c, [
          -0.09,
          -0.12,
          0.07,
          -0.18
        ], 0.035, "#ffe14d");
        line(c, [
          -0.13,
          -0.02,
          0.11,
          -0.08
        ], 0.035, PINK);
        E(c, 0, -0.38, 0.05, 0.05, "#fff");
        break;
      case "chef":
        RR(c, -0.14, -0.13, 0.28, 0.13, 0.03, "#fff");
        E(c, -0.1, -0.2, 0.1, 0.1, "#fff");
        E(c, 0.1, -0.2, 0.1, 0.1, "#fff");
        E(c, 0, -0.25, 0.12, 0.11, "#fff");
        break;
      case "pirate":
        poly(c, [
          -0.28,
          0.02,
          -0.18,
          -0.18,
          0,
          -0.26,
          0.18,
          -0.18,
          0.28,
          0.02,
          0,
          -0.06
        ], "#1a1230");
        E(c, 0, -0.13, 0.05, 0.045, "#fff");
        break;
      case "flower":
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * TAU + t2 * 0.4;
          E(c, Math.cos(a) * 0.09, -0.08 + Math.sin(a) * 0.09, 0.06, 0.06, "#ff8fd0");
        }
        E(c, 0, -0.08, 0.055, 0.055, "#ffe14d");
        break;
      case "halo":
        c.strokeStyle = "#fff2a8";
        c.lineWidth = 0.05;
        c.beginPath();
        c.ellipse(0, -0.26 + Math.sin(t2 * 2) * 0.02, 0.18, 0.06, 0, 0, TAU);
        c.stroke();
        break;
      case "astronaut":
        c.strokeStyle = "rgba(200,240,255,0.9)";
        c.lineWidth = 0.035;
        c.beginPath();
        c.arc(0, 0, 0.36, 0, TAU);
        c.stroke();
        c.fillStyle = "rgba(160,220,255,0.16)";
        c.fill();
        E(c, -0.14, -0.18, 0.07, 0.04, "rgba(255,255,255,0.8)", -0.7);
        break;
      default:
    }
    c.restore();
  }
  function shoes(c, walk, mag, col = UNIFORM.shoe, w = 0.13) {
    const l = Math.max(0, Math.sin(walk)) * 0.09 * mag, r = Math.max(0, -Math.sin(walk)) * 0.09 * mag;
    E(c, -0.13, -0.05 - l, w, 0.075, col);
    E(c, 0.13, -0.05 - r, w, 0.075, col);
  }
  function face(c, fx, fy, y, mood, t2) {
    if (fy < -0.45) return false;
    const dx = fx * 0.1;
    const brow = mood === "angry" ? 0.05 : mood === "wow" ? -0.05 : 0;
    for (const s of [
      -1,
      1
    ]) {
      E(c, dx + s * 0.085, y - 0.01, 0.052, mood === "wow" ? 0.075 : 0.06, "#fff");
      E(c, dx + s * 0.085 + fx * 0.02, y, 0.027, 0.034, INK);
      line(c, [
        dx + s * 0.14,
        y - 0.1 - (s > 0 ? 0 : 0) - brow * -0.2,
        dx + s * 0.04,
        y - 0.1 + brow
      ], 0.035, UNIFORM.hair);
    }
    return true;
  }
  function flashlight(c, fx, fy, len = 0.3, col = "#ffe9a8") {
    const x = fx * 0.3, y = -0.42 + fy * 0.12;
    line(c, [
      x,
      y,
      x + fx * len,
      y + fy * len * 0.75
    ], 0.11, "#39335a");
    line(c, [
      x + fx * len * 0.75,
      y + fy * len * 0.56,
      x + fx * len,
      y + fy * len * 0.75
    ], 0.16, "#6a6290");
    E(c, x + fx * (len + 0.04), y + fy * (len + 0.04) * 0.75, 0.085, 0.085, col);
  }
  function drawGuard(c, o) {
    const fx = Math.cos(o.a), fy = Math.sin(o.a), mag = o.mag ?? 1, U = UNIFORM;
    const run = o.state === "chase", bob = Math.abs(Math.sin(o.walk)) * 0.05 * mag * (run ? 1.6 : 1);
    const mood = run ? "angry" : o.state === "startle" ? "wow" : "calm";
    E(c, 0, 0, 0.36, 0.13, "rgba(5,2,20,0.42)");
    shoes(c, o.walk, mag * (run ? 1.5 : 1));
    c.save();
    c.translate(0, -bob);
    if (run) c.transform(1, 0, -fx * 0.12, 1, 0, 0);
    if (fy < 0) flashlight(c, fx, fy);
    c.fillStyle = U.coat;
    c.beginPath();
    c.moveTo(-0.24, -0.62);
    c.bezierCurveTo(-0.42, -0.45, -0.38, -0.08, -0.2, -0.08);
    c.lineTo(0.2, -0.08);
    c.bezierCurveTo(0.38, -0.08, 0.42, -0.45, 0.24, -0.62);
    c.closePath();
    c.fill();
    c.strokeStyle = U.dark;
    c.lineWidth = 0.035;
    c.stroke();
    RR(c, -0.35, -0.24, 0.7, 0.08, 0.02, U.dark);
    RR(c, -0.06 + fx * 0.12, -0.255, 0.12, 0.11, 0.02, U.belt);
    if (fy > -0.45) {
      E(c, fx * 0.13, -0.36, 0.028, 0.028, U.belt);
      E(c, fx * 0.13, -0.48, 0.028, 0.028, U.belt);
      poly(c, [
        fx * 0.12 - 0.05,
        -0.62,
        fx * 0.12 + 0.05,
        -0.62,
        fx * 0.12,
        -0.5
      ], "#d8304a");
    }
    const sw = run ? Math.sin(o.walk) * 0.12 : 0;
    line(c, [
      -0.27,
      -0.52,
      -0.36,
      -0.34 + sw
    ], 0.13, U.dark);
    E(c, -0.36, -0.3 + sw, 0.065, 0.065, U.skin);
    line(c, [
      0.27,
      -0.52,
      fx * 0.3,
      -0.42 + fy * 0.12
    ], 0.13, U.dark);
    E(c, fx * 0.3, -0.42 + fy * 0.12, 0.07, 0.07, U.skin);
    E(c, 0, -0.78, 0.225, 0.21, U.skin);
    if (face(c, fx, fy, -0.8, mood, o.t)) {
      const dx = fx * 0.11;
      E(c, dx, -0.73, 0.05, 0.045, U.skinDark);
      if (mood !== "calm") E(c, dx, -0.62, 0.06, mood === "wow" ? 0.06 : 0.04, "#5a1424");
      c.fillStyle = U.hair;
      c.beginPath();
      c.moveTo(dx, -0.7);
      c.bezierCurveTo(dx - 0.08, -0.75, dx - 0.2, -0.68, dx - 0.21, -0.6);
      c.bezierCurveTo(dx - 0.13, -0.64, dx - 0.05, -0.64, dx, -0.67);
      c.bezierCurveTo(dx + 0.05, -0.64, dx + 0.13, -0.64, dx + 0.21, -0.6);
      c.bezierCurveTo(dx + 0.2, -0.68, dx + 0.08, -0.75, dx, -0.7);
      c.fill();
    } else {
      E(c, 0, -0.72, 0.2, 0.13, U.hair);
    }
    c.fillStyle = U.cap;
    c.beginPath();
    c.ellipse(0, -0.93, 0.25, 0.115, 0, 0, TAU);
    c.fill();
    RR(c, -0.225, -0.93, 0.45, 0.09, 0.03, U.dark);
    if (fy > -0.45) {
      E(c, fx * 0.12, -0.835, 0.17, 0.045, "#120c28");
      E(c, fx * 0.12, -0.91, 0.035, 0.04, U.belt);
    }
    if (fy >= 0) flashlight(c, fx, fy);
    c.restore();
  }
  function drawNight(c, o) {
    const fx = Math.cos(o.a) < 0 ? -1 : 1, sway = Math.sin(o.walk) * 0.05;
    E(c, 0, 0, 0.32, 0.12, "rgba(5,2,20,0.42)");
    E(c, -0.1, -0.03, 0.1, 0.055, "#e0709a");
    E(c, 0.12, -0.03, 0.1, 0.055, "#e0709a");
    poly(c, [
      -0.13,
      -0.82,
      0.13,
      -0.82,
      0.3 + sway,
      -0.07,
      -0.3 + sway,
      -0.07
    ], "#f2ecff");
    for (const x of [
      -0.12,
      0.03,
      0.17
    ]) line(c, [
      x * 0.5,
      -0.75,
      x + sway,
      -0.1
    ], 0.03, "#b7a8ea");
    E(c, 0, -0.95, 0.17, 0.18, UNIFORM.skin);
    line(c, [
      -0.12,
      -0.86,
      0.13,
      -0.86
    ], 0.09, "#f4f0ff");
    const mad = o.state === "chase" || o.state === "startle";
    for (const s of [
      -1,
      1
    ]) {
      E(c, fx * 0.05 + s * 0.065, -0.97, 0.05, mad ? 0.06 : 0.025, "#fff");
      E(c, fx * 0.06 + s * 0.065, -0.965, 0.022, 0.024, INK);
    }
    E(c, fx * 0.1, -0.92, 0.05, 0.035, UNIFORM.skinDark);
    c.fillStyle = "#7a4fd0";
    c.beginPath();
    c.moveTo(-0.18, -1.02);
    c.quadraticCurveTo(0, -1.42, -fx * 0.32, -1.02 + Math.sin(o.t * 5) * 0.04);
    c.quadraticCurveTo(-fx * 0.05, -1.12, 0.18, -1.02);
    c.fill();
    E(c, -fx * 0.33, -1 + Math.sin(o.t * 5) * 0.04, 0.06, 0.06, "#fff");
    RR(c, -0.19, -1.06, 0.38, 0.07, 0.03, "#fff");
    line(c, [
      fx * 0.1,
      -0.68,
      fx * 0.36,
      -0.6
    ], 0.09, "#f2ecff");
    const ly = -0.36 + Math.sin(o.walk * 0.8) * 0.02;
    line(c, [
      fx * 0.38,
      -0.6,
      fx * 0.38,
      ly - 0.1
    ], 0.02, GOLD_DARK);
    RR(c, fx * 0.38 - 0.1, ly - 0.12, 0.2, 0.24, 0.04, GOLD_DARK);
    RR(c, fx * 0.38 - 0.07, ly - 0.08, 0.14, 0.17, 0.03, "#ffcf5a");
    E(c, fx * 0.38, ly + 0.01, 0.035, 0.06, "#fff");
  }
  function drawDirector(c, o) {
    const fx = Math.cos(o.a), fy = Math.sin(o.a), run = o.state === "chase", bob = run ? Math.abs(Math.sin(o.walk)) * 0.08 : Math.sin(o.t * 2) * 0.01;
    E(c, 0, 0, 0.48, 0.17, "rgba(5,2,20,0.45)");
    shoes(c, o.walk, run ? 1.5 : 0, "#0c0820", 0.14);
    c.save();
    c.translate(0, -bob);
    c.fillStyle = "#7a1440";
    c.beginPath();
    c.moveTo(-0.2, -1.02);
    c.quadraticCurveTo(-0.62, -0.5, -0.46 - fx * 0.08, -0.05);
    c.lineTo(0.46 - fx * 0.08, -0.05);
    c.quadraticCurveTo(0.62, -0.5, 0.2, -1.02);
    c.fill();
    const lamp = () => {
      const x = fx * 0.42, y = -0.62 + fy * 0.18;
      line(c, [
        fx * 0.12,
        -0.72,
        x,
        y
      ], 0.14, "#1c1438");
      line(c, [
        x,
        y,
        x + fx * 0.3,
        y + fy * 0.24
      ], 0.2, "#8a6a2a");
      line(c, [
        x + fx * 0.24,
        y + fy * 0.19,
        x + fx * 0.34,
        y + fy * 0.27
      ], 0.3, GOLD);
      E(c, x + fx * 0.42, y + fy * 0.33, 0.15, 0.15, "#fff6cc");
    };
    if (fy < 0) lamp();
    c.fillStyle = "#1c1438";
    c.beginPath();
    c.moveTo(-0.22, -1);
    c.lineTo(0.22, -1);
    c.lineTo(0.27, -0.08);
    c.lineTo(-0.27, -0.08);
    c.fill();
    if (fy > -0.45) {
      poly(c, [
        fx * 0.08 - 0.1,
        -1,
        fx * 0.08 + 0.1,
        -1,
        fx * 0.08,
        -0.55
      ], "#fff");
      poly(c, [
        fx * 0.08 - 0.1,
        -0.98,
        fx * 0.08,
        -0.93,
        fx * 0.08 - 0.1,
        -0.88
      ], PINK);
      poly(c, [
        fx * 0.08 + 0.1,
        -0.98,
        fx * 0.08,
        -0.93,
        fx * 0.08 + 0.1,
        -0.88
      ], PINK);
    }
    E(c, 0, -1.17, 0.2, 0.23, "#f0d0b8");
    if (fy > -0.45) {
      const dx = fx * 0.09, wow = o.state === "startle";
      for (const s of [
        -1,
        1
      ]) {
        E(c, dx + s * 0.075, -1.2, 0.045, wow ? 0.07 : 0.045, "#fff");
        E(c, dx + s * 0.075 + fx * 0.015, -1.19, 0.024, 0.028, INK);
        line(c, [
          dx + s * 0.13,
          -1.31,
          dx + s * 0.03,
          -1.27
        ], 0.035, "#241a44");
      }
      c.strokeStyle = GOLD;
      c.lineWidth = 0.022;
      c.beginPath();
      c.arc(dx + 0.075, -1.2, 0.08, 0, TAU);
      c.stroke();
      line(c, [
        dx + 0.14,
        -1.15,
        dx + 0.17,
        -0.98
      ], 0.012, GOLD);
      line(c, [
        dx - 0.13,
        -1.09,
        dx - 0.02,
        -1.11,
        dx + 0.02,
        -1.11,
        dx + 0.13,
        -1.09
      ], 0.03, "#241a44");
      if (run || wow) E(c, dx, -1.03, 0.06, 0.045, "#5a1424");
    } else E(c, 0, -1.12, 0.18, 0.15, "#241a44");
    RR(c, -0.3, -1.4, 0.6, 0.07, 0.035, "#120c28");
    RR(c, -0.19, -1.82, 0.38, 0.44, 0.04, "#241a44");
    c.fillStyle = PINK;
    c.fillRect(-0.19, -1.5, 0.38, 0.08);
    if (fy >= 0) lamp();
    c.restore();
  }
  function drawPhotographer(c, o) {
    const run = o.state === "chase" || o.state === "startle", k = o.charge || 0;
    E(c, 0, 0, 0.5, 0.17, "rgba(5,2,20,0.45)");
    c.save();
    if (run) c.translate(0, -Math.abs(Math.sin(o.walk)) * 0.07);
    E(c, 0.02, -0.04, 0.1, 0.05, "#c02050");
    E(c, 0.24, -0.04, 0.1, 0.05, "#c02050");
    poly(c, [
      0.02,
      -0.75,
      0.26,
      -0.75,
      0.45,
      -0.12,
      -0.17,
      -0.12
    ], "#e0384e");
    for (let i = 0; i < 6; i++) E(c, -0.05 + i % 3 * 0.17, -0.3 - Math.floor(i / 3) * 0.2, 0.035, 0.035, "#fff");
    E(c, 0.15, -0.95, 0.19, 0.2, "#ffd0a8");
    c.fillStyle = "#3a1a5a";
    c.beginPath();
    c.ellipse(0.17, -1.03, 0.25, 0.16, 0.1, Math.PI * 0.95, TAU * 1.02);
    c.fill();
    E(c, 0.36, -0.93, 0.08, 0.16, "#3a1a5a");
    E(c, -0.03, -0.93, 0.055, 0.12, "#3a1a5a");
    E(c, 0.2, -1.17, 0.26, 0.09, "#e0384e", 0.12);
    E(c, 0.24, -1.25, 0.04, 0.04, "#e0384e");
    for (const s of [
      -1,
      1
    ]) {
      E(c, 0.13 + s * 0.08, -0.95, 0.075, 0.07, "#1a1230");
      E(c, 0.11 + s * 0.08, -0.97, 0.025, 0.02, "#fff");
    }
    E(c, 0.13, -0.83, 0.045, run ? 0.05 : 0.02, "#c8203c");
    for (const x of [
      -0.42,
      -0.22,
      -0.02
    ]) line(c, [
      -0.22,
      -0.55,
      x,
      -0.02
    ], 0.035, GOLD_DARK);
    RR(c, -0.44, -0.86, 0.42, 0.32, 0.04, "#241a44");
    RR(c, -0.41, -0.83, 0.36, 0.26, 0.03, "#4a3a7a");
    E(c, -0.23, -0.7, 0.13, 0.13, GOLD);
    E(c, -0.23, -0.7, 0.095, 0.095, "#120c28");
    E(c, -0.26, -0.73, 0.035, 0.03, "#8fd8ff");
    line(c, [
      -0.4,
      -0.86,
      -0.4,
      -1.05
    ], 0.035, "#8a84b0");
    E(c, -0.4, -1.16, 0.19, 0.17, "#c8d2ea");
    E(c, -0.4, -1.16, 0.13, 0.12, k > 0 ? `rgba(255,255,${Math.round(255 - k * 60)},${0.4 + 0.6 * k})` : "#8fa0c0");
    c.restore();
  }
  function drawDouble(c, o) {
    const fx = Math.cos(o.a), fy = Math.sin(o.a), run = o.state === "chase";
    E(c, 0, 0, 0.5, 0.18, "rgba(5,2,20,0.45)");
    shoes(c, o.walk, run ? 1.4 : 0, "#120c28", 0.15);
    c.save();
    if (run) c.translate(0, -Math.abs(Math.sin(o.walk)) * 0.07);
    c.fillStyle = "#eef4ff";
    c.beginPath();
    c.moveTo(-0.3, -0.8);
    c.bezierCurveTo(-0.46, -0.5, -0.4, -0.08, -0.32, -0.08);
    c.lineTo(0.32, -0.08);
    c.bezierCurveTo(0.4, -0.08, 0.46, -0.5, 0.3, -0.8);
    c.fill();
    line(c, [
      0,
      -0.78,
      0,
      -0.1
    ], 0.025, "#a8b8d8");
    for (const y of [
      -0.6,
      -0.42,
      -0.24
    ]) E(c, 0.07, y, 0.028, 0.028, "#4a7ac8");
    RR(c, -0.28, -0.42, 0.16, 0.14, 0.02, "#d0dcf4");
    line(c, [
      -0.24,
      -0.42,
      -0.24,
      -0.5
    ], 0.03, PINK);
    E(c, 0, -0.98, 0.24, 0.22, "#ffd2b0");
    if (Math.abs(fy) > 0.2 || true) {
      for (const s of [
        -1,
        1
      ]) {
        E(c, s * 0.09, -0.97, 0.085, 0.085, "#fff");
        c.strokeStyle = "#2a2148";
        c.lineWidth = 0.025;
        c.beginPath();
        c.arc(s * 0.09, -0.97, 0.085, 0, TAU);
        c.stroke();
        E(c, s * 0.09 + Math.cos(o.t * 5 * s) * 0.03, -0.97 + Math.sin(o.t * 5 * s) * 0.03, 0.03, 0.03, INK);
      }
    }
    E(c, 0, -0.84, 0.06, run ? 0.05 : 0.02, "#8a2a3a");
    for (const s of [
      -1,
      1
    ]) E(c, s * 0.25, -0.98, 0.07, 0.12, "#f4f4ff");
    c.fillStyle = "#8f9cc8";
    c.beginPath();
    c.ellipse(0, -1.1, 0.29, 0.2, 0, Math.PI, 0);
    c.fill();
    RR(c, -0.31, -1.13, 0.62, 0.07, 0.03, "#5a668f");
    for (const s of [
      1,
      -1
    ]) {
      const x = fx * s * 0.26, y = -1.24 + fy * s * 0.12;
      line(c, [
        0,
        -1.24,
        x,
        y
      ], 0.17, "#5a668f");
      E(c, x + fx * s * 0.07, y + fy * s * 0.05, 0.13, 0.13, GOLD);
      E(c, x + fx * s * 0.09, y + fy * s * 0.06, 0.095, 0.095, "#d8fbff");
    }
    c.restore();
  }
  function drawSleeper(c, t2) {
    const br = Math.sin(t2 * 1.6) * 0.025;
    E(c, 0, 0.02, 0.4, 0.14, "rgba(5,2,20,0.42)");
    RR(c, -0.32, -0.82, 0.64, 0.6, 0.12, "#8a3a2a");
    RR(c, -0.27, -0.77, 0.54, 0.5, 0.1, "#b8543a");
    for (const x of [
      -0.27,
      0.27
    ]) line(c, [
      x,
      -0.2,
      x,
      0
    ], 0.06, GOLD_DARK);
    E(c, 0, -0.34, 0.3 + br, 0.25 + br, UNIFORM.coat);
    RR(c, -0.3, -0.27, 0.6, 0.07, 0.02, UNIFORM.dark);
    RR(c, -0.05, -0.29, 0.1, 0.1, 0.02, UNIFORM.belt);
    E(c, -0.14, -0.04, 0.13, 0.07, UNIFORM.shoe);
    E(c, 0.14, -0.04, 0.13, 0.07, UNIFORM.shoe);
    c.save();
    c.translate(0.05, -0.7 + br);
    c.rotate(0.25);
    E(c, 0, 0, 0.2, 0.19, UNIFORM.skin);
    line(c, [
      -0.12,
      -0.01,
      -0.04,
      0
    ], 0.025, INK);
    line(c, [
      0.04,
      0,
      0.12,
      -0.01
    ], 0.025, INK);
    E(c, 0, 0.05, 0.045, 0.04, UNIFORM.skinDark);
    c.fillStyle = UNIFORM.hair;
    c.beginPath();
    c.ellipse(0, 0.1, 0.17, 0.05, 0, 0, TAU);
    c.fill();
    E(c, 0, 0.15, 0.03 + br, 0.035 + br, "#5a1424");
    E(c, 0, -0.14, 0.22, 0.1, UNIFORM.cap);
    E(c, 0, -0.09, 0.17, 0.045, "#120c28");
    c.restore();
  }
  function drawDog(c, o) {
    const f = Math.cos(o.a) < 0 ? -1 : 1, br = Math.sin(o.t * 1.8) * 0.02, fur = "#c98a52", dark = "#8a5530";
    E(c, 0, 0.02, 0.4, 0.13, "rgba(5,2,20,0.42)");
    c.save();
    c.scale(f, 1);
    if (o.state === "sleep") {
      E(c, -0.06, -0.16, 0.36, 0.2 + br, dark);
      E(c, -0.06, -0.18, 0.33, 0.18 + br, fur);
      line(c, [
        -0.36,
        -0.12,
        -0.3,
        0,
        -0.12,
        0.02
      ], 0.07, dark);
      E(c, 0.24, -0.12, 0.2, 0.16, fur);
      E(c, 0.33, -0.06, 0.14, 0.1, "#f0d8b8");
      E(c, 0.42, -0.11, 0.045, 0.035, INK);
      E(c, 0.1, -0.17, 0.07, 0.13, dark, 0.4);
      line(c, [
        0.2,
        -0.16,
        0.28,
        -0.15
      ], 0.022, INK);
    } else {
      const r = o.walk, l = (k) => Math.sin(r + k) * 0.13;
      for (const [x, k] of [
        [
          -0.25,
          0
        ],
        [
          -0.15,
          2.6
        ],
        [
          0.14,
          3.1
        ],
        [
          0.24,
          0.6
        ]
      ]) line(c, [
        x,
        -0.2,
        x + l(k),
        0
      ], 0.09, dark);
      E(c, -0.02, -0.33, 0.34, 0.2, fur);
      line(c, [
        -0.32,
        -0.4,
        -0.46,
        -0.55 + Math.sin(o.t * 20) * 0.04
      ], 0.07, dark);
      RR(c, 0.14, -0.52, 0.1, 0.3, 0.04, "#d8304a");
      for (const y of [
        -0.46,
        -0.36,
        -0.27
      ]) E(c, 0.19, y, 0.022, 0.022, GOLD_LIGHT);
      E(c, 0.35, -0.5, 0.21, 0.19, fur);
      E(c, 0.2, -0.6, 0.07, 0.13, dark, -0.5);
      E(c, 0.47, -0.43, 0.15, 0.11, "#f0d8b8");
      E(c, 0.57, -0.5, 0.05, 0.04, INK);
      E(c, 0.47, -0.34, 0.1, 0.06 + Math.abs(Math.sin(o.t * 12)) * 0.03, "#5a1424");
      poly(c, [
        0.4,
        -0.37,
        0.44,
        -0.29,
        0.47,
        -0.37
      ], "#fff");
      poly(c, [
        0.5,
        -0.37,
        0.53,
        -0.3,
        0.56,
        -0.38
      ], "#fff");
      E(c, 0.37, -0.56, 0.05, 0.05, "#fff");
      E(c, 0.39, -0.555, 0.025, 0.025, INK);
      line(c, [
        0.29,
        -0.65,
        0.42,
        -0.61
      ], 0.035, dark);
    }
    c.restore();
  }
  function drawEyeSign(c, k, mode, t2) {
    const col = k > 0.75 ? "#ff3b4e" : k > 0.4 ? "#ff9a3c" : "#ffd84a";
    const s = mode === "full" ? 1.15 + Math.sin(t2 * 18) * 0.08 : 0.85 + 0.35 * k;
    c.save();
    c.scale(s, s);
    const almond = () => {
      c.beginPath();
      c.moveTo(-0.3, 0);
      c.quadraticCurveTo(0, -0.3, 0.3, 0);
      c.quadraticCurveTo(0, 0.3, -0.3, 0);
      c.closePath();
    };
    almond();
    c.fillStyle = "#1a1033";
    c.fill();
    c.save();
    almond();
    c.clip();
    c.fillStyle = col;
    const h = 0.32 * k;
    c.fillRect(-0.32, 0.16 - h, 0.64, h + 0.02);
    c.restore();
    almond();
    c.lineWidth = 0.05;
    c.strokeStyle = "#fff";
    c.stroke();
    E(c, 0, 0, 0.085, 0.085, "#fff");
    E(c, 0, 0, 0.045, 0.045, "#1a1033");
    c.restore();
  }
  function drawBubble(c, sign, col = "#fff", t2 = 0) {
    c.save();
    c.translate(0, Math.sin(t2 * 6) * 0.03);
    E(c, 0, 0, 0.22, 0.22, col);
    poly(c, [
      -0.07,
      0.17,
      0.07,
      0.17,
      0,
      0.32
    ], col);
    if (sign === "!") {
      RR(c, -0.035, -0.14, 0.07, 0.17, 0.03, "#d8203a");
      E(c, 0, 0.1, 0.04, 0.04, "#d8203a");
    } else {
      c.strokeStyle = "#2a1a5a";
      c.lineWidth = 0.06;
      c.lineCap = "round";
      c.beginPath();
      c.arc(0, -0.05, 0.075, Math.PI, Math.PI * 2.4);
      c.lineTo(0, 0.05);
      c.stroke();
      E(c, 0, 0.13, 0.035, 0.035, "#2a1a5a");
    }
    c.restore();
  }
  var cut = (c, r, a, b, l) => {
    poly(c, [
      -r,
      -r * 0.25,
      -r * 0.55,
      -r * 0.8,
      r * 0.55,
      -r * 0.8,
      r,
      -r * 0.25,
      0,
      r
    ], a);
    poly(c, [
      -r * 0.45,
      -r * 0.25,
      0,
      -r * 0.8,
      r * 0.45,
      -r * 0.25
    ], l);
    poly(c, [
      -r * 0.45,
      -r * 0.25,
      r * 0.45,
      -r * 0.25,
      0,
      r
    ], b);
  };
  function drawLoot(c, kind, t2 = 0) {
    switch (kind) {
      case "gem":
        cut(c, 0.19, "#1fb8c8", "#2ff0d0", "#c8fff4");
        break;
      case "ring":
        c.strokeStyle = GOLD_DARK;
        c.lineWidth = 0.085;
        c.beginPath();
        c.arc(0, 0.06, 0.12, 0, TAU);
        c.stroke();
        c.strokeStyle = GOLD;
        c.lineWidth = 0.055;
        c.beginPath();
        c.arc(0, 0.06, 0.12, 0, TAU);
        c.stroke();
        c.save();
        c.translate(0, -0.12);
        cut(c, 0.1, "#d83a86", "#ff5fa8", "#ffd0e8");
        c.restore();
        break;
      case "vase":
        c.fillStyle = "#4a7ae0";
        c.beginPath();
        c.moveTo(-0.07, -0.22);
        c.bezierCurveTo(-0.06, -0.12, -0.19, -0.06, -0.16, 0.06);
        c.bezierCurveTo(-0.13, 0.16, -0.09, 0.18, -0.09, 0.2);
        c.lineTo(0.09, 0.2);
        c.bezierCurveTo(0.09, 0.18, 0.13, 0.16, 0.16, 0.06);
        c.bezierCurveTo(0.19, -0.06, 0.06, -0.12, 0.07, -0.22);
        c.fill();
        line(c, [
          -0.15,
          0.02,
          -0.07,
          -0.05,
          0,
          0.02,
          0.07,
          -0.05,
          0.15,
          0.02
        ], 0.035, "#fff");
        RR(c, -0.1, -0.25, 0.2, 0.05, 0.02, GOLD);
        RR(c, -0.1, 0.18, 0.2, 0.04, 0.02, GOLD);
        break;
      case "crown":
        poly(c, [
          -0.18,
          0.14,
          -0.22,
          -0.13,
          -0.09,
          -0.01,
          0,
          -0.18,
          0.09,
          -0.01,
          0.22,
          -0.13,
          0.18,
          0.14
        ], GOLD);
        RR(c, -0.18, 0.1, 0.36, 0.08, 0.02, GOLD_DARK);
        E(c, 0, 0.03, 0.045, 0.045, PINK);
        E(c, -0.11, 0.05, 0.03, 0.03, TURQ);
        E(c, 0.11, 0.05, 0.03, 0.03, TURQ);
        for (const [x, y] of [
          [
            -0.22,
            -0.13
          ],
          [
            0,
            -0.18
          ],
          [
            0.22,
            -0.13
          ]
        ]) E(c, x, y, 0.03, 0.03, "#fff");
        break;
      case "seal": {
        c.save();
        c.rotate(Math.sin(t2 * 2) * 0.15);
        E(c, 0, -0.08, 0.13, 0.13, GOLD);
        E(c, 0, -0.08, 0.06, 0.06, INK);
        RR(c, -0.035, 0.02, 0.07, 0.24, 0.02, GOLD);
        c.fillStyle = GOLD;
        c.fillRect(0.02, 0.1, 0.1, 0.045);
        c.fillRect(0.02, 0.18, 0.075, 0.045);
        E(c, -0.04, -0.13, 0.03, 0.02, "#fff");
        c.restore();
        break;
      }
      default:
    }
  }
  function drawPiece(c, id, t2 = 0) {
    const world = Math.floor(id / 6), k = id % 6, P = Object.values(WORLDS2)[world] || WORLDS2.museum;
    const A = [
      [
        "#2ff0d0",
        "#14a08c",
        "#d0fff6"
      ],
      [
        "#ff5fa8",
        "#b8286c",
        "#ffd8ea"
      ],
      [
        "#ff4a5e",
        "#a81a2c",
        "#ffd0c8"
      ],
      [
        "#7df6ff",
        "#2a7ac8",
        "#ffffff"
      ],
      [
        "#ff9a3c",
        "#c2401a",
        "#fff0b0"
      ]
    ][world];
    c.save();
    switch (k) {
      case 0:
        c.translate(0, -0.02);
        cut(c, 0.34, A[1], A[0], A[2]);
        break;
      // giant gem
      case 1:
        c.fillStyle = GOLD;
        c.beginPath();
        c.moveTo(-0.25, -0.26);
        c.quadraticCurveTo(0, -0.42, 0.25, -0.26);
        c.quadraticCurveTo(0.3, 0.1, 0, 0.36);
        c.quadraticCurveTo(-0.3, 0.1, -0.25, -0.26);
        c.fill();
        for (const s of [
          -1,
          1
        ]) {
          E(c, s * 0.1, -0.08, 0.075, 0.04, INK, s * 0.2);
          line(c, [
            s * 0.17,
            -0.2,
            s * 0.05,
            -0.16
          ], 0.04, A[1]);
        }
        line(c, [
          0,
          -0.1,
          0,
          0.07
        ], 0.05, GOLD_DARK);
        E(c, 0, 0.17, 0.08, 0.03, A[1]);
        cutAt(c, 0, -0.27, 0.08, A);
        break;
      case 2:
        E(c, 0, 0, 0.25, 0.33, A[0]);
        c.save();
        c.beginPath();
        c.ellipse(0, 0, 0.25, 0.33, 0, 0, TAU);
        c.clip();
        for (let i = -2; i < 3; i++) {
          line(c, [
            -0.3,
            i * 0.16 + 0.16,
            0,
            i * 0.16,
            0.3,
            i * 0.16 + 0.16
          ], 0.03, GOLD);
        }
        E(c, -0.09, -0.15, 0.07, 0.11, "rgba(255,255,255,0.5)", 0.4);
        c.restore();
        RR(c, -0.16, 0.3, 0.32, 0.07, 0.03, GOLD);
        E(c, 0, -0.33, 0.05, 0.05, GOLD);
        break;
      case 3:
        poly(c, [
          -0.26,
          -0.32,
          0.26,
          -0.32,
          0.12,
          0.02,
          0.04,
          0.08,
          0.04,
          0.22,
          -0.04,
          0.22,
          -0.04,
          0.08,
          -0.12,
          0.02
        ], GOLD);
        c.strokeStyle = GOLD;
        c.lineWidth = 0.045;
        c.beginPath();
        c.arc(-0.25, -0.16, 0.1, 1, 4.6);
        c.stroke();
        c.beginPath();
        c.arc(0.25, -0.16, 0.1, -1.5, 2.1);
        c.stroke();
        RR(c, -0.17, 0.22, 0.34, 0.09, 0.03, GOLD_DARK);
        cutAt(c, 0, -0.17, 0.1, A);
        E(c, -0.15, -0.25, 0.05, 0.03, GOLD_LIGHT);
        break;
      case 4:
        c.fillStyle = A[1];
        c.beginPath();
        c.moveTo(-0.17, 0.3);
        c.quadraticCurveTo(-0.2, -0.02, -0.08, -0.12);
        c.lineTo(-0.16, -0.4);
        c.lineTo(-0.04, -0.3);
        c.lineTo(0.04, -0.3);
        c.lineTo(0.16, -0.4);
        c.lineTo(0.08, -0.12);
        c.quadraticCurveTo(0.2, -0.02, 0.17, 0.3);
        c.fill();
        E(c, 0, -0.2, 0.125, 0.11, A[0]);
        for (const s of [
          -1,
          1
        ]) E(c, s * 0.05, -0.21, 0.025, 0.035, GOLD_LIGHT);
        RR(c, -0.11, -0.09, 0.22, 0.05, 0.02, GOLD);
        line(c, [
          0.15,
          0.24,
          0.28,
          0.16,
          0.24,
          0
        ], 0.05, A[1]);
        RR(c, -0.22, 0.28, 0.44, 0.08, 0.02, GOLD);
        break;
      default:
        line(c, [
          0,
          0.38,
          0,
          -0.08
        ], 0.075, GOLD_DARK);
        line(c, [
          0,
          0.38,
          0,
          -0.08
        ], 0.045, GOLD);
        for (let i = 0; i < 10; i++) {
          const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 0.1 : 0.25;
          if (!i) {
            c.fillStyle = A[0];
            c.beginPath();
          }
          c[i ? "lineTo" : "moveTo"](Math.cos(a) * r, -0.16 + Math.sin(a) * r);
        }
        c.closePath();
        c.fill();
        E(c, 0, -0.16, 0.07, 0.07, A[2]);
    }
    c.restore();
    void P;
    void t2;
  }
  function cutAt(c, x, y, r, A) {
    c.save();
    c.translate(x, y);
    cut(c, r, A[1], A[0], A[2]);
    c.restore();
  }
  function sparkle(c, x, y, r, col = "#fff") {
    c.fillStyle = col;
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU, q = i % 2 ? r * 0.22 : r;
      c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    c.closePath();
    c.fill();
  }
  function drawMagpie(c, col = "#8fa8ff", t2 = 0) {
    const part = (o, line2) => {
      const F2 = (q) => line2 || q;
      poly(c, [
        -0.12,
        0.14 - o,
        -0.48 - o,
        0.36 + o,
        -0.36,
        0.1 - o
      ], F2("#4a4190"));
      E(c, 0, 0.12, 0.2 + o, 0.17 + o, F2("#2c2560"));
      E(c, 0.07, -0.1, 0.15 + o, 0.14 + o, F2("#2c2560"));
      poly(c, [
        0.17,
        -0.14 - o,
        0.42 + o * 1.6,
        -0.06,
        0.17,
        0 + o
      ], F2(GOLD));
      if (!line2) {
        E(c, 0.05, 0.17, 0.13, 0.11, "#fff");
        poly(c, [
          -0.12,
          0.05,
          -0.3,
          0.24,
          -0.02,
          0.22
        ], col);
      }
    };
    part(0.035, "#e8ecff");
    part(0, null);
    RR(c, -0.08, -0.18, 0.29, 0.13, 0.05, col);
    poly(c, [
      -0.07,
      -0.17,
      -0.22,
      -0.26 + Math.sin(t2 * 5) * 0.02,
      -0.16,
      -0.09
    ], col);
    E(c, 0.1, -0.115, 0.055, 0.055, "#fff");
    E(c, 0.118, -0.115, 0.03, 0.03, INK);
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/render/room.js
  var TAU2 = Math.PI * 2;
  var hash = (x, y, k = 0) => {
    let h = x * 374761393 + y * 668265263 + k * 1274126177 | 0;
    h = Math.imul(h ^ h >>> 13, 1274126177);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  };
  function mix(a, b, k) {
    const p = (s) => [
      1,
      3,
      5
    ].map((i) => parseInt(s.slice(i, i + 2), 16));
    const A = p(a), B = p(b);
    return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join("");
  }
  function tile(c, P, x, y, pat) {
    const odd = x + y & 1;
    if (pat) {
      c.fillStyle = P.pat[0];
      c.fillRect(0, 0, 1.01, 1.01);
      c.fillStyle = P.pat[1];
      if (P.style === "marble" || P.style === "panel") {
        for (let i = -1; i < 2; i++) {
          c.beginPath();
          c.moveTo(i * 0.5, 1);
          c.lineTo(i * 0.5 + 0.25, 1);
          c.lineTo(i * 0.5 + 1.25, 0);
          c.lineTo(i * 0.5 + 1, 0);
          c.fill();
        }
        c.save();
        c.beginPath();
        c.rect(0, 0, 1, 1);
        c.restore();
      } else {
        for (const [px, py] of [
          [
            0.25,
            0.25
          ],
          [
            0.75,
            0.75
          ]
        ]) {
          c.beginPath();
          c.arc(px, py, 0.19, 0, TAU2);
          c.fill();
        }
      }
      c.strokeStyle = "rgba(255,255,255,0.22)";
      c.lineWidth = 0.03;
      c.strokeRect(0.015, 0.015, 0.97, 0.97);
      return;
    }
    c.fillStyle = odd ? P.a : P.b;
    c.fillRect(0, 0, 1.01, 1.01);
    c.strokeStyle = P.line;
    c.lineWidth = 0.035;
    switch (P.style) {
      case "marble": {
        c.strokeRect(0, 0, 1, 1);
        if (!odd) {
          c.fillStyle = mix(P.b, P.inlay, 0.35);
          c.beginPath();
          c.moveTo(0.5, 0.2);
          c.lineTo(0.8, 0.5);
          c.lineTo(0.5, 0.8);
          c.lineTo(0.2, 0.5);
          c.fill();
          c.strokeStyle = P.inlay;
          c.globalAlpha *= 0.55;
          c.lineWidth = 0.025;
          c.stroke();
          c.globalAlpha = 1;
        } else {
          c.strokeStyle = "rgba(255,255,255,0.09)";
          c.lineWidth = 0.03;
          const a = hash(x, y);
          c.beginPath();
          c.moveTo(0, a);
          c.bezierCurveTo(0.3, a - 0.3, 0.6, a + 0.3, 1, 1 - a);
          c.stroke();
        }
        break;
      }
      case "fan": {
        c.save();
        c.beginPath();
        c.rect(0, 0, 1, 1);
        c.clip();
        for (const [px, py] of [
          [
            0,
            1
          ],
          [
            1,
            1
          ],
          [
            0.5,
            0.5
          ],
          [
            0,
            0
          ],
          [
            1,
            0
          ]
        ]) for (const r of [
          0.5,
          0.36,
          0.22,
          0.08
        ]) {
          c.beginPath();
          c.arc(px, py, r, Math.PI, TAU2);
          c.fillStyle = r === 0.5 || r === 0.22 ? P.b : P.a;
          c.fill();
          c.strokeStyle = P.inlay;
          c.globalAlpha = 0.45;
          c.lineWidth = 0.02;
          c.stroke();
          c.globalAlpha = 1;
        }
        c.restore();
        break;
      }
      case "carpet": {
        c.fillStyle = odd ? P.a : P.b;
        c.fillRect(0, 0, 1.01, 1.01);
        c.fillStyle = mix(P.a, P.inlay, 0.45);
        c.beginPath();
        for (let i = 0; i < 16; i++) {
          const a = i / 16 * TAU2, r = i % 2 ? 0.14 : 0.32;
          c[i ? "lineTo" : "moveTo"](0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r);
        }
        c.fill();
        E(c, 0.5, 0.5, 0.07, 0.07, P.trim);
        for (const [px, py] of [
          [
            0,
            0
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
            1,
            1
          ]
        ]) {
          c.fillStyle = "#7d2438";
          c.beginPath();
          c.moveTo(px, py - 0.16);
          c.lineTo(px + 0.16, py);
          c.lineTo(px, py + 0.16);
          c.lineTo(px - 0.16, py);
          c.fill();
        }
        break;
      }
      case "panel": {
        c.strokeRect(0, 0, 1, 1);
        c.strokeStyle = "rgba(255,255,255,0.1)";
        c.lineWidth = 0.025;
        c.strokeRect(0.1, 0.1, 0.8, 0.8);
        for (const [px, py] of [
          [
            0.14,
            0.14
          ],
          [
            0.86,
            0.14
          ],
          [
            0.14,
            0.86
          ],
          [
            0.86,
            0.86
          ]
        ]) E(c, px, py, 0.025, 0.025, P.inlay);
        if (hash(x, y, 2) > 0.7) {
          c.fillStyle = mix(P.a, P.inlay, 0.5);
          c.fillRect(0.28, 0.44, 0.44, 0.045);
          c.fillRect(0.28, 0.54, 0.26, 0.045);
        }
        break;
      }
      default: {
        c.strokeRect(0, 0, 1, 1);
        if (hash(x, y, 3) > 0.45) {
          c.strokeStyle = P.inlay;
          c.globalAlpha = 0.75;
          c.lineWidth = 0.035;
          const a = hash(x, y, 4), b = hash(x, y, 5);
          c.beginPath();
          c.moveTo(0, a);
          c.lineTo(0.35, b);
          c.lineTo(0.6, 0.45);
          c.lineTo(1, 1 - b);
          c.stroke();
          c.globalAlpha = 1;
        }
        c.fillStyle = "rgba(255,255,255,0.05)";
        c.fillRect(0.06, 0.06, 0.88, 0.1);
      }
    }
  }
  function paintRoom(c, view, floor, s, ox, oy, lit, noProps = false) {
    const P = WORLDS2[floor.world], { vw, vh } = view;
    const g = (x, y) => {
      const r = view.cell(x, y);
      return r < 0 ? -1 : floor.grid[r];
    };
    c.save();
    c.translate(ox, oy);
    c.scale(s, s);
    RR(c, -0.42, -1.22, vw + 0.84, vh + 1.64, 0.22, "#0b0620");
    RR(c, -0.34, -1.14, vw + 0.68, vh + 1.48, 0.16, GOLD_DARK);
    RR(c, -0.3, -1.1, vw + 0.6, vh + 1.4, 0.14, GOLD);
    RR(c, -0.24, -1.04, vw + 0.48, vh + 1.28, 0.1, mix(P.back, "#000000", 0.3));
    const wg = c.createLinearGradient(0, -1, 0, 0);
    wg.addColorStop(0, P.back);
    wg.addColorStop(1, mix(P.back, P.a, 0.75));
    c.fillStyle = wg;
    c.fillRect(-0.12, -1, vw + 0.24, 1.02);
    c.fillStyle = mix(P.trim, P.back, 0.35);
    c.fillRect(-0.12, -0.12, vw + 0.24, 0.07);
    c.fillStyle = P.trim;
    c.fillRect(-0.12, -0.05, vw + 0.24, 0.05);
    for (let x = 0; x < vw; x++) {
      const h = hash(x, floor.n, 7);
      c.save();
      c.translate(x + 0.5, -0.56);
      if (x % 2 === 0) {
        RR(c, -0.34, -0.3, 0.68, 0.6, 0.02, GOLD_DARK);
        RR(c, -0.31, -0.27, 0.62, 0.54, 0.01, GOLD);
        const k = Math.floor(h * 4);
        c.fillStyle = [
          mix(P.inlay, "#ffffff", 0.15),
          "#2f6a84",
          "#8a3a6a",
          "#c8944a"
        ][k];
        c.fillRect(-0.25, -0.21, 0.5, 0.42);
        c.save();
        c.beginPath();
        c.rect(-0.25, -0.21, 0.5, 0.42);
        c.clip();
        if (k === 0) {
          E(c, 0.08, -0.05, 0.09, 0.09, "#ffe9a8");
          E(c, -0.1, 0.24, 0.24, 0.16, "#1c1244");
          E(c, 0.18, 0.25, 0.2, 0.12, "#2a1c5c");
        } else if (k === 1) {
          for (let i = 0; i < 4; i++) {
            c.fillStyle = i % 2 ? "#58e6e0" : "#1d4c70";
            c.fillRect(-0.25 + i * 0.13, -0.21 + i * 0.05, 0.1, 0.4);
          }
        } else if (k === 2) {
          E(c, 0, 0, 0.1, 0.13, "#ffc69c");
          E(c, 0, -0.1, 0.13, 0.07, "#3a1a5a");
          E(c, 0, 0.23, 0.18, 0.1, "#1a1230");
        } else {
          for (let i = 0; i < 3; i++) E(c, -0.12 + i * 0.12, 0.02 + i % 2 * 0.05, 0.075, 0.09, [
            "#c8203c",
            "#ff9d2e",
            "#8f2a5a"
          ][i]);
        }
        c.restore();
      } else {
        c.fillStyle = "rgba(255,214,120,0.16)";
        c.beginPath();
        c.moveTo(0, -0.05);
        c.lineTo(-0.34, -0.44);
        c.lineTo(0.34, -0.44);
        c.fill();
        c.fillStyle = GOLD;
        c.beginPath();
        c.moveTo(-0.13, -0.16);
        c.lineTo(0.13, -0.16);
        c.lineTo(0, 0.14);
        c.fill();
        E(c, 0, -0.17, 0.12, 0.035, "#fff0b8");
      }
      c.restore();
    }
    c.save();
    c.beginPath();
    c.rect(0, 0, vw, vh);
    c.clip();
    for (let y = 0; y < vh; y++) for (let x = 0; x < vw; x++) {
      c.save();
      c.translate(x, y);
      if (floor.pattern && floor.pattern[view.cell(x, y)]) {
        c.beginPath();
        c.rect(0, 0, 1, 1);
        c.clip();
      }
      tile(c, P, x, y, floor.pattern && floor.pattern[view.cell(x, y)]);
      c.restore();
    }
    let sh = c.createLinearGradient(0, 0, 0, 0.7);
    sh.addColorStop(0, "rgba(5,2,20,0.55)");
    sh.addColorStop(1, "rgba(5,2,20,0)");
    c.fillStyle = sh;
    c.fillRect(0, 0, vw, 0.7);
    for (const [x, d] of [
      [
        0,
        1
      ],
      [
        vw,
        -1
      ]
    ]) {
      sh = c.createLinearGradient(x, 0, x + d * 0.5, 0);
      sh.addColorStop(0, "rgba(5,2,20,0.4)");
      sh.addColorStop(1, "rgba(5,2,20,0)");
      c.fillStyle = sh;
      c.fillRect(Math.min(x, x + d * 0.5), 0, 0.5, vh);
    }
    c.fillStyle = "rgba(5,2,20,0.4)";
    for (let y = 0; y < vh; y++) for (let x = 0; x < vw; x++) if (g(x, y) > 0) c.fillRect(x + 0.05, y + 0.2, 1.09, 0.98);
    c.restore();
    if (!lit) {
      c.fillStyle = "rgba(14,6,48,0.36)";
      c.fillRect(-0.12, -1, vw + 0.24, vh + 1.12);
    }
    for (let y = 0; y < vh; y++) for (let x = 0; x < vw; x++) {
      const k = g(x, y), cell = view.cell(x, y);
      if (k <= 0 || cell === floor.sleeper) continue;
      c.save();
      c.translate(x, y);
      if (k === WALL) wall(c, P, g(x - 1, y) === WALL, g(x + 1, y) === WALL, g(x, y - 1) === WALL, g(x, y + 1) === WALL, lit);
      else if (k === MIRROR) mirror(c, lit);
      else glassCase(c, P, floor, hash(x, y, floor.n), lit, noProps);
      c.restore();
    }
    c.restore();
  }
  var FRONT = 0.36;
  var UP = 0.14;
  function wall(c, P, l, r, u, d, lit) {
    const top = lit ? P.wall : mix(P.wall, "#0e0630", 0.28), front = lit ? P.front : mix(P.front, "#0e0630", 0.3), x0 = l ? 0 : 0.03, x1 = r ? 1 : 0.97;
    if (!d) {
      c.fillStyle = front;
      c.fillRect(x0, 1 - FRONT - 0.02, x1 - x0, FRONT);
      c.fillStyle = mix(front, P.trim, 0.55);
      c.fillRect(x0, 0.93, x1 - x0, 0.045);
      c.strokeStyle = mix(front, P.trim, 0.35);
      c.lineWidth = 0.03;
      for (let i = 0; i < 3; i++) c.strokeRect(0.12 + i * 0.27, 1 - FRONT + 0.07, 0.2, 0.17);
    }
    const y0 = u ? 0 : -UP, y1 = d ? 1.01 : 1 - FRONT;
    c.fillStyle = top;
    c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.fillStyle = P.trim;
    const w = 0.055;
    if (!u) c.fillRect(x0, y0, x1 - x0, w);
    if (!d) c.fillRect(x0, y1 - w, x1 - x0, w);
    if (!l) c.fillRect(x0, y0, w, y1 - y0);
    if (!r) c.fillRect(x1 - w, y0, w, y1 - y0);
    if (l && u) c.fillRect(0, 0 - 1e-3, 0, 0);
    c.strokeStyle = mix(top, "#ffffff", 0.22);
    c.lineWidth = 0.03;
    c.beginPath();
    c.moveTo(l ? 0 : 0.3, (y0 + y1) / 2);
    c.lineTo(r ? 1 : 0.7, (y0 + y1) / 2);
    c.stroke();
    if (!l && !r) {
      c.beginPath();
      c.arc(0.5, (y0 + y1) / 2, 0.14, 0, TAU2);
      c.stroke();
    }
  }
  function mirror(c, lit) {
    const gr = c.createLinearGradient(0, 0, 1, 1);
    gr.addColorStop(0, "#f4fbff");
    gr.addColorStop(0.35, "#8fb8d8");
    gr.addColorStop(0.5, "#ffffff");
    gr.addColorStop(0.7, "#7a9cc0");
    gr.addColorStop(1, "#dcecfa");
    RR(c, 0.02, 1 - FRONT - 0.03, 0.96, FRONT, 0.03, "#3a4a6a");
    c.fillStyle = gr;
    c.fillRect(0.07, 1 - FRONT, 0.86, FRONT - 0.09);
    RR(c, 0.02, -UP, 0.96, 1 - FRONT + UP, 0.05, GOLD);
    RR(c, 0.09, -UP + 0.07, 0.82, 1 - FRONT + UP - 0.14, 0.03, "#c2dcf0");
    c.fillStyle = gr;
    c.fillRect(0.12, -UP + 0.1, 0.76, 1 - FRONT + UP - 0.2);
    c.strokeStyle = "rgba(255,255,255,0.9)";
    c.lineWidth = 0.05;
    c.beginPath();
    c.moveTo(0.25, 0.42);
    c.lineTo(0.5, 0.02);
    c.moveTo(0.45, 0.46);
    c.lineTo(0.62, 0.18);
    c.stroke();
    if (!lit) {
      c.fillStyle = "rgba(14,6,48,0.25)";
      c.fillRect(0.02, -UP, 0.96, 1 + UP);
    }
  }
  function glassCase(c, P, floor, h, lit, noProps) {
    RR(c, 0.05, 1 - FRONT - 0.06, 0.9, FRONT + 0.03, 0.03, lit ? P.front : mix(P.front, "#0e0630", 0.25));
    c.fillStyle = P.trim;
    c.fillRect(0.05, 1 - FRONT - 0.06, 0.9, 0.05);
    c.fillStyle = mix(P.front, P.trim, 0.5);
    c.fillRect(0.05, 0.92, 0.9, 0.04);
    RR(c, 0.38, 0.72, 0.24, 0.12, 0.02, GOLD);
    c.fillStyle = GOLD_DARK;
    c.fillRect(0.42, 0.765, 0.16, 0.02);
    c.fillRect(0.42, 0.8, 0.1, 0.015);
    const gl = c.createLinearGradient(0, -UP, 0, 0.62);
    gl.addColorStop(0, mix(P.back, P.glass, 0.12));
    gl.addColorStop(1, mix(P.back, P.glass, lit ? 0.5 : 0.38));
    c.fillStyle = gl;
    RR(c, 0.08, -UP - 0.02, 0.84, 0.76, 0.05);
    c.fill();
    if (!noProps) {
      c.save();
      c.translate(0.5, 0.28);
      c.scale(0.72, 0.72);
      exhibit(c, Math.floor(h * 8), P);
      c.restore();
    }
    if (!lit) {
      c.fillStyle = "rgba(14,6,48,0.24)";
      c.fillRect(0.08, -UP, 0.84, 0.74);
    }
    c.strokeStyle = P.trim;
    c.lineWidth = 0.05;
    c.beginPath();
    c.roundRect(0.08, -UP - 0.02, 0.84, 0.76, 0.05);
    c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.55)";
    c.lineWidth = 0.04;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(0.18, 0.2);
    c.lineTo(0.36, -0.06);
    c.stroke();
    c.globalAlpha = 0.5;
    c.beginPath();
    c.moveTo(0.18, 0.36);
    c.lineTo(0.27, 0.23);
    c.stroke();
    c.globalAlpha = 1;
  }
  function exhibit(c, k, P) {
    const bone = "#f2e8d0";
    c.lineCap = "round";
    switch (k) {
      case 0:
        E(c, 0.05, -0.12, 0.24, 0.2, bone);
        RR(c, -0.14, 0, 0.3, 0.16, 0.05, bone);
        E(c, -0.03, -0.1, 0.06, 0.07, "#2a1c44");
        E(c, 0.15, -0.1, 0.06, 0.07, "#2a1c44");
        c.strokeStyle = "#2a1c44";
        c.lineWidth = 0.025;
        for (let i = 0; i < 3; i++) {
          c.beginPath();
          c.moveTo(-0.05 + i * 0.09, 0.04);
          c.lineTo(-0.05 + i * 0.09, 0.14);
          c.stroke();
        }
        break;
      // skull
      case 1:
        drawLoot(c, "vase");
        break;
      case 2:
        c.fillStyle = "#c8783c";
        c.beginPath();
        c.moveTo(0, -0.38);
        c.lineTo(0.36, 0.26);
        c.lineTo(-0.36, 0.26);
        c.fill();
        c.fillStyle = "#e8a45a";
        c.beginPath();
        c.moveTo(0, -0.38);
        c.lineTo(0.08, 0.26);
        c.lineTo(-0.36, 0.26);
        c.fill();
        break;
      // pyramid
      case 3:
        E(c, 0, -0.02, 0.27, 0.27, P.inlay);
        c.strokeStyle = P.trim;
        c.lineWidth = 0.045;
        c.beginPath();
        c.ellipse(0, -0.02, 0.27, 0.1, 0, 0, TAU2);
        c.stroke();
        c.beginPath();
        c.ellipse(0, -0.02, 0.1, 0.27, 0, 0, TAU2);
        c.stroke();
        RR(c, -0.14, 0.24, 0.28, 0.06, 0.02, P.trim);
        break;
      // globe
      case 4:
        for (const [x, h] of [
          [
            -0.18,
            0.3
          ],
          [
            0,
            0.46
          ],
          [
            0.18,
            0.36
          ]
        ]) {
          c.fillStyle = x ? P.glass : PINK;
          c.beginPath();
          c.moveTo(x - 0.1, 0.26);
          c.lineTo(x - 0.07, 0.26 - h);
          c.lineTo(x, 0.18 - h);
          c.lineTo(x + 0.08, 0.26 - h);
          c.lineTo(x + 0.1, 0.26);
          c.fill();
        }
        break;
      // crystals
      case 5:
        c.strokeStyle = bone;
        c.lineWidth = 0.07;
        c.beginPath();
        c.moveTo(-0.3, 0.2);
        c.quadraticCurveTo(0, -0.4, 0.3, 0.2);
        c.stroke();
        c.lineWidth = 0.045;
        for (let i = 0; i < 4; i++) {
          c.beginPath();
          c.moveTo(-0.18 + i * 0.12, -0.02 - (i % 3 ? 0.07 : 0));
          c.lineTo(-0.18 + i * 0.12, 0.2);
          c.stroke();
        }
        break;
      // ribs
      case 6:
        E(c, 0, 0, 0.17, 0.27, "#8a5a3c");
        E(c, 0, -0.2, 0.15, 0.13, "#b87a50");
        E(c, -0.05, -0.2, 0.03, 0.03, "#fff");
        E(c, 0.06, -0.2, 0.03, 0.03, "#fff");
        c.fillStyle = TURQ;
        c.fillRect(-0.13, 0, 0.26, 0.06);
        break;
      // totem
      default:
        c.save();
        c.scale(0.95, 0.95);
        drawPiece(c, 3);
        c.restore();
    }
  }
  function drawLift(c, t2, { open, locked, start = false, k = 1 }) {
    const col = locked ? "#ff3b4e" : open ? TURQ : GOLD;
    E(c, 0, 0.04, 0.5, 0.5, "rgba(5,2,20,0.5)");
    E(c, 0, 0, 0.48, 0.48, GOLD_DARK);
    E(c, 0, -0.02, 0.46, 0.46, GOLD);
    E(c, 0, -0.02, 0.39, 0.39, "#1a1038");
    c.save();
    c.translate(0, -0.02);
    c.rotate(open && !locked ? t2 * 0.5 : 0);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU2;
      c.fillStyle = i % 2 ? col : mix(col, "#1a1038", 0.65);
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, 0.35, a, a + TAU2 / 12);
      c.fill();
    }
    c.restore();
    E(c, 0, -0.02, 0.12, 0.12, "#1a1038");
    E(c, 0, -0.02, 0.08, 0.08, col);
    if (open && !locked) {
      const g = c.createLinearGradient(0, 0.1, 0, -1.5);
      g.addColorStop(0, "rgba(47,240,208,0.55)");
      g.addColorStop(1, "rgba(47,240,208,0)");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(-0.44, 0);
      c.lineTo(-0.52, -1.5);
      c.lineTo(0.52, -1.5);
      c.lineTo(0.44, 0);
      c.ellipse(0, 0, 0.44, 0.3, 0, 0, Math.PI);
      c.fill();
      c.strokeStyle = "#fff";
      c.lineWidth = 0.08;
      c.lineCap = "round";
      c.lineJoin = "round";
      for (let i = 0; i < 2; i++) {
        const u = (t2 * 1.1 + i * 0.5) % 1;
        c.globalAlpha = Math.sin(u * Math.PI);
        c.beginPath();
        c.moveTo(-0.16, -0.25 - u * 0.7);
        c.lineTo(0, -0.42 - u * 0.7);
        c.lineTo(0.16, -0.25 - u * 0.7);
        c.stroke();
      }
      c.globalAlpha = 1;
    } else if (!start) {
      c.save();
      c.beginPath();
      c.arc(0, -0.02, 0.4, 0, TAU2);
      c.clip();
      c.strokeStyle = locked ? "#ff8a90" : GOLD_LIGHT;
      c.lineWidth = 0.045;
      for (let i = -3; i < 5; i++) {
        c.beginPath();
        c.moveTo(i * 0.2 - 0.3, -0.45);
        c.lineTo(i * 0.2 + 0.2, 0.45);
        c.moveTo(i * 0.2 + 0.2, -0.45);
        c.lineTo(i * 0.2 - 0.3, 0.45);
        c.stroke();
      }
      c.restore();
      RR(c, -0.13, -0.12, 0.26, 0.22, 0.04, locked ? "#ff3b4e" : GOLD);
      c.strokeStyle = locked ? "#ff3b4e" : GOLD;
      c.lineWidth = 0.05;
      c.beginPath();
      c.arc(0, -0.13, 0.08, Math.PI, 0);
      c.stroke();
      E(c, 0, -0.02, 0.035, 0.05, "#1a1038");
    }
    void k;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/render/hero.js
  var TAU3 = Math.PI * 2;
  var stroke = (c, col, w, fn) => {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();
    fn(c);
    c.stroke();
  };
  var body = (c) => {
    c.beginPath();
    c.moveTo(-1.08, 0.08);
    c.bezierCurveTo(-1, -0.72, 0.1, -0.98, 0.66, -0.4);
    c.bezierCurveTo(0.82, 0.02, 0.36, 0.44, -0.2, 0.45);
    c.bezierCurveTo(-0.72, 0.46, -1.06, 0.36, -1.08, 0.08);
    c.closePath();
  };
  var head = (c) => {
    c.beginPath();
    c.moveTo(0.46, -0.12);
    c.bezierCurveTo(0.3, -0.62, 0.3, -1, 0.5, -1.22);
    c.bezierCurveTo(0.98, -1.08, 1.42, -0.84, 1.62, -0.46);
    c.bezierCurveTo(1.72, -0.24, 1.6, -0.06, 1.38, -0.02);
    c.bezierCurveTo(1.02, 0.06, 0.64, 0.14, 0.46, -0.12);
    c.closePath();
  };
  function drawHero(c, o) {
    const L2 = o.look || {}, S = SKINS[L2.skin] || SKINS.leaf, t2 = o.t || 0, breathe = Math.sin(t2 * 2) * 0.015, rainbow = L2.skin === "rainbow";
    c.save();
    c.lineJoin = "round";
    const wag = Math.sin(t2 * 1.5) * 0.1, n = 44, len = Math.max(2, Math.round(n * (o.tail ?? 1))), pts = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      if (u < 0.3) {
        const k = u / 0.3;
        pts.push([
          -1 - 0.42 * Math.sin(k * 1.4),
          0.1 + 0.62 * k * k
        ]);
      } else {
        const k = (u - 0.3) / 0.7, a2 = Math.PI + 0.1 - k * TAU3 * 1.45, r = 0.42 * (1 - k * 0.84);
        pts.push([
          -0.99 + Math.cos(a2) * r + wag * k * 0.4,
          0.78 + wag * 0.3 + Math.sin(a2) * -r * -1
        ]);
      }
    }
    for (const [col, extra] of [
      [
        S[1],
        0.09
      ],
      [
        S[0],
        0
      ]
    ]) for (let i = 0; i < len; i++) stroke(c, rainbow && !extra ? RAINBOW[Math.floor(i / 7) % 6] : col, 0.34 * (1 - i / n * 0.72) + extra, (q) => {
      q.moveTo(...pts[i]);
      q.lineTo(...pts[i + 1]);
    });
    if (!rainbow) for (let i = 4; i < Math.min(len, n - 4); i += 5) stroke(c, S[1], 0.05, (q) => {
      q.moveTo(pts[i][0] - 0.07, pts[i][1]);
      q.lineTo(pts[i][0] + 0.07, pts[i][1]);
    });
    const leg = (x, bend, near) => {
      const m = near ? S[0] : S[1], y = 0.88;
      stroke(c, S[1], 0.3, (q) => {
        q.moveTo(x, 0.18);
        q.lineTo(x + bend, 0.52);
        q.lineTo(x + bend * 0.3, y - 0.06);
      });
      if (near) stroke(c, m, 0.2, (q) => {
        q.moveTo(x, 0.18);
        q.lineTo(x + bend, 0.52);
        q.lineTo(x + bend * 0.3, y - 0.06);
      });
      for (const d of [
        -0.14,
        0.13
      ]) {
        stroke(c, S[1], 0.2, (q) => {
          q.moveTo(x + bend * 0.3, y - 0.08);
          q.quadraticCurveTo(x + bend * 0.3 + d * 1.5, y, x + bend * 0.3 + d, y + 0.17);
        });
        if (near) stroke(c, S[2], 0.12, (q) => {
          q.moveTo(x + bend * 0.3, y - 0.08);
          q.quadraticCurveTo(x + bend * 0.3 + d * 1.5, y, x + bend * 0.3 + d, y + 0.17);
        });
      }
    };
    leg(0.5, 0.2, false);
    leg(-0.5, -0.2, false);
    c.save();
    c.scale(1, 1 + breathe);
    for (let i = 0; i < 9; i++) {
      const u = i / 8, x = -0.92 + u * 1.36, y = -0.12 - Math.sin(u * 2.5 + 0.35) * 0.6;
      c.fillStyle = S[3];
      c.strokeStyle = S[1];
      c.lineWidth = 0.04;
      c.beginPath();
      c.moveTo(x - 0.11, y + 0.08);
      c.lineTo(x - 0.06, y - 0.17);
      c.lineTo(x + 0.13, y + 0.06);
      c.closePath();
      c.fill();
      c.stroke();
    }
    body(c);
    c.fillStyle = S[0];
    c.fill();
    c.save();
    body(c);
    c.clip();
    if (L2.nation && NATIONS[L2.nation]) {
      const [dir, ...cols] = NATIONS[L2.nation];
      cols.forEach((col, i) => {
        c.fillStyle = col;
        if (dir === "h") c.fillRect(-1.2, -0.85 + 1.3 * i / cols.length, 2.2, 1.3 / cols.length + 0.01);
        else c.fillRect(-1.1 + 1.85 * i / cols.length, -1, 1.85 / cols.length + 0.01, 1.6);
      });
      if (L2.nation === "jp") E(c, -0.17, -0.15, 0.3, 0.3, "#d0142c");
    } else if (rainbow) {
      RAINBOW.forEach((col, i) => {
        c.fillStyle = col;
        c.fillRect(-1.15 + i * 0.32, -1, 0.33, 1.6);
      });
    } else {
      E(c, -0.2, 0.42, 0.95, 0.24, S[2]);
      if (L2.skin === "tiger" || L2.skin === "zebra") {
        for (let i = 0; i < 7; i++) stroke(c, S[1], 0.12, (q) => {
          q.moveTo(-0.95 + i * 0.25, -0.9);
          q.quadraticCurveTo(-0.82 + i * 0.25, -0.2, -0.95 + i * 0.25, 0.2);
        });
      } else if (L2.skin === "dots") {
        for (let i = 0; i < 16; i++) E(c, -0.9 + i % 8 * 0.22, i < 8 ? -0.42 + Math.sin(i) * 0.08 : 0.02 + Math.cos(i) * 0.08, 0.075, 0.075, i % 2 ? S[2] : S[3]);
      } else if (L2.skin === "night") {
        for (let i = 0; i < 10; i++) sparkle(c, -0.85 + i * 0.37 % 1.4, -0.5 + i * 0.23 % 0.7, 0.09, i % 3 ? "#fff" : S[3]);
      } else if (L2.skin === "lava") {
        for (let i = 0; i < 6; i++) stroke(c, S[2], 0.06, (q) => {
          q.moveTo(-1 + i * 0.3, -0.8);
          q.lineTo(-0.9 + i * 0.3, -0.3);
          q.lineTo(-1.05 + i * 0.3, 0);
          q.lineTo(-0.85 + i * 0.3, 0.4);
        });
      } else {
        for (let i = 0; i < 5; i++) {
          E(c, -0.76 + i * 0.29, -0.3 + i % 2 * 0.14, 0.11, 0.075, S[2], -0.3);
          E(c, -0.66 + i * 0.29, 0.04 - i % 2 * 0.08, 0.075, 0.05, S[1], -0.3);
        }
        if (L2.skin === "gold" || L2.skin === "chrome") stroke(c, "rgba(255,255,255,0.75)", 0.1, (q) => {
          q.moveTo(-0.6, -0.62);
          q.lineTo(-0.85, 0.2);
          q.moveTo(-0.38, -0.66);
          q.lineTo(-0.55, -0.1);
        });
      }
    }
    c.fillStyle = "rgba(10,4,40,0.18)";
    c.beginPath();
    c.ellipse(-0.1, 0.5, 1.1, 0.26, 0, 0, TAU3);
    c.fill();
    c.restore();
    body(c);
    c.strokeStyle = S[1];
    c.lineWidth = 0.075;
    c.stroke();
    c.restore();
    if (o.bag !== false) {
      c.save();
      c.translate(-0.62, -0.74 + breathe * 3);
      c.rotate(-0.15);
      stroke(c, "#5a3a14", 0.06, (q) => {
        q.moveTo(0.3, 0.12);
        q.quadraticCurveTo(0.95, 0.5, 0.9, 1.05);
      });
      E(c, 0, 0, 0.36, 0.33, "#7a4a20");
      E(c, 0, 0.01, 0.31, 0.28, "#b87a3c");
      E(c, -0.09, -0.08, 0.1, 0.08, "#d9a062");
      RR(c, -0.17, -0.38, 0.34, 0.14, 0.06, "#7a4a20");
      c.fillStyle = TURQ;
      c.beginPath();
      c.moveTo(-0.1, -0.38);
      c.lineTo(0, -0.58);
      c.lineTo(0.12, -0.38);
      c.fill();
      c.fillStyle = PINK;
      c.beginPath();
      c.arc(0.12, -0.42, 0.08, 0, TAU3);
      c.fill();
      c.restore();
    }
    leg(0.28, 0.24, true);
    leg(-0.72, -0.18, true);
    const tilt = Math.sin(t2 * 0.9) * 0.025 + (o.tongue ? -0.05 : 0);
    c.save();
    c.translate(0.6, -0.3);
    c.rotate(tilt);
    c.translate(-0.6, 0.3);
    head(c);
    c.fillStyle = S[0];
    c.fill();
    c.save();
    head(c);
    c.clip();
    c.fillStyle = S[1];
    c.beginPath();
    c.moveTo(0.34, -0.55);
    c.lineTo(0.5, -1.2);
    c.lineTo(0.94, -0.92);
    c.fill();
    c.fillStyle = S[3];
    c.beginPath();
    c.moveTo(0.45, -0.66);
    c.lineTo(0.54, -1.08);
    c.lineTo(0.82, -0.89);
    c.fill();
    E(c, 1.24, 0.02, 0.5, 0.17, S[2]);
    if (L2.mask !== "none") {
      c.fillStyle = L2.mask === "red" ? "#c8203c" : L2.mask === "gold" ? GOLD : L2.mask === "pink" ? PINK : "#1a1230";
      c.beginPath();
      c.moveTo(0.2, -0.72);
      c.quadraticCurveTo(0.95, -0.98, 1.75, -0.6);
      c.lineTo(1.75, -0.36);
      c.quadraticCurveTo(1, -0.18, 0.2, -0.34);
      c.fill();
    }
    c.restore();
    head(c);
    c.strokeStyle = S[1];
    c.lineWidth = 0.075;
    c.stroke();
    if (o.tongue) {
      E(c, 1.5, -0.16, 0.12, 0.09, "#5a1430");
    } else stroke(c, S[1], 0.055, (q) => {
      q.moveTo(1.62, -0.24);
      q.bezierCurveTo(1.35, -0.06, 1.1, -0.02, 0.86, -0.16);
      q.moveTo(0.82, -0.22);
      q.lineTo(0.92, -0.12);
    });
    E(c, 1.54, -0.42, 0.028, 0.02, S[1]);
    const ex = 0.98, ey = -0.54, a = o.eye || 0;
    E(c, ex, ey, 0.33, 0.33, S[1]);
    E(c, ex, ey, 0.285, 0.285, S[0]);
    stroke(c, S[1], 0.025, (q) => {
      q.arc(ex, ey, 0.25, 0, TAU3);
    });
    E(c, ex, ey, 0.225, 0.225, "#fff");
    if (o.blink) {
      E(c, ex, ey, 0.23, 0.23, S[0]);
      stroke(c, S[1], 0.05, (q) => {
        q.moveTo(ex - 0.17, ey);
        q.quadraticCurveTo(ex, ey + 0.08, ex + 0.17, ey);
      });
    } else {
      const r = o.wow ? 0.085 : 0.12;
      E(c, ex + Math.cos(a) * 0.1, ey + Math.sin(a) * 0.1, r, r, INK);
      E(c, ex + Math.cos(a) * 0.1 + 0.045, ey + Math.sin(a) * 0.1 - 0.045, 0.042, 0.042, "#fff");
    }
    if (L2.hat && L2.hat !== "none") {
      c.save();
      c.translate(0.78, -0.92);
      c.rotate(-0.08);
      c.scale(1.75, 1.75);
      drawHat(c, L2.hat, t2);
      c.restore();
    }
    c.restore();
    if (o.tongue) drawTongue(c, 1.5, -0.16, o.tongue.x, o.tongue.y, o.tongue.k, 0.13, L2.tongue);
    c.restore();
  }
  function drawRail(c, x0, x1, y = 1.02) {
    RR(c, x0, y - 0.08, x1 - x0, 0.17, 0.08, GOLD_DARK);
    RR(c, x0, y - 0.08, x1 - x0, 0.12, 0.06, GOLD);
    RR(c, x0, y - 0.065, x1 - x0, 0.035, 0.02, GOLD_LIGHT);
  }
  var CAMO_BACK = "#241a5c";
  function wallpaper(c, w, h, r) {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#171046");
    g.addColorStop(0.55, CAMO_BACK);
    g.addColorStop(1, "#0f2f4c");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let j = -1; j * r * 0.5 < h + r; j++) for (let i = -1; i * r < w + r; i++) {
      const x = i * r + (j & 1 ? r / 2 : 0), y = j * r * 0.5 + r * 0.5;
      [
        [
          0.5,
          "#2b1f68"
        ],
        [
          0.4,
          "#1c4a66"
        ],
        [
          0.29,
          "#33267a"
        ],
        [
          0.17,
          "#1f5a74"
        ]
      ].forEach(([q, col]) => {
        c.fillStyle = col;
        c.beginPath();
        c.arc(x, y, r * q, Math.PI, TAU3);
        c.fill();
        c.strokeStyle = "rgba(242,193,78,0.42)";
        c.lineWidth = Math.max(1, r * 0.013);
        c.stroke();
      });
    }
  }
  function createTitleArt() {
    const mk = () => document.createElement("canvas");
    const wall2 = mk(), fig = mk();
    let key = "", camo = 0, eye = 0, goal = 0, eyeT = 0, blink = 2, shoot = 3;
    return function draw(ctx, w, h, dpr, t2, dt, look, place, pure = false) {
      const k = `${w}/${h}/${dpr}`;
      if (k !== key) {
        key = k;
        wall2.width = Math.round(w * dpr);
        wall2.height = Math.round(h * dpr);
        const c2 = wall2.getContext("2d");
        c2.scale(dpr, dpr);
        wallpaper(c2, w, h, Math.max(70, Math.min(w, h) * 0.24));
      }
      const { x, y, s } = place;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(wall2, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const lx = x + Math.sin(t2 * 0.55) * s * 3.1, ly = y - s * 0.2 + Math.sin(t2 * 0.83 + 1) * s * 0.75, r = s * 1.55;
      ctx.fillStyle = "rgba(7,3,28,0.56)";
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.arc(lx, ly, r, 0, TAU3, true);
      ctx.fill("evenodd");
      const g = ctx.createRadialGradient(lx, ly, r * 0.2, lx, ly, r);
      g.addColorStop(0, "rgba(255,226,140,0.42)");
      g.addColorStop(1, "rgba(255,216,115,0.2)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0, TAU3);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,226,140,0.8)";
      ctx.lineWidth = Math.max(1.5, s * 0.025);
      ctx.stroke();
      const near = Math.hypot((lx - x) / 1.25, ly - y) < r * 1.05;
      camo = Math.max(0, Math.min(1, camo + (near && !pure ? dt * 5 : -dt * 3)));
      eyeT -= dt;
      if (eyeT < 0) {
        eyeT = 0.6 + Math.random() * 1.2;
        goal = Math.random() * TAU3;
      }
      if (near || camo > 0.2) goal = Math.atan2(ly - y, lx - x - s);
      let d = (goal - eye) % TAU3;
      if (d > Math.PI) d -= TAU3;
      if (d < -Math.PI) d += TAU3;
      eye += d * Math.min(1, dt * 7);
      blink -= dt;
      if (blink < -0.13) blink = 1.8 + Math.random() * 3;
      shoot -= dt;
      if (shoot < -0.55) shoot = 4.5 + Math.random() * 3;
      if (camo > 0.1 && shoot > -0.01) shoot = Math.max(shoot, 0.8);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      drawRail(ctx, -2.6 - x / s, 3 + (w - x) / s);
      ctx.restore();
      const gx = 2.02, gy = -0.95, u = -shoot / 0.55, out = u > 0 ? u < 0.4 ? u / 0.4 : 1 - (u - 0.4) / 0.6 : 0, back = u >= 0.4;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      if (!pure) {
        const rg = ctx.createLinearGradient(0, gy - 1.7, 0, gy - 0.6);
        rg.addColorStop(0, "rgba(242,193,78,0)");
        rg.addColorStop(1, GOLD);
        ctx.strokeStyle = rg;
        ctx.lineWidth = 0.03;
        ctx.beginPath();
        ctx.moveTo(gx, gy - 1.7);
        ctx.lineTo(gx, gy - 0.3);
        ctx.stroke();
      }
      if (!back) {
        ctx.translate(gx, gy);
        ctx.scale(1.5, 1.5);
        drawLoot(ctx, "gem", t2);
        sparkle(ctx, 0.14, -0.14, 0.1 + Math.sin(t2 * 4) * 0.05);
      }
      ctx.restore();
      const cs = Math.ceil(s * dpr * 5.2);
      if (fig.width !== cs) fig.width = fig.height = cs;
      const c = fig.getContext("2d");
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";
      c.clearRect(0, 0, cs, cs);
      c.translate(cs / 2, cs / 2);
      c.scale(s * dpr, s * dpr);
      drawHero(c, {
        look,
        t: t2,
        eye,
        blink: blink < 0,
        wow: camo > 0.4
      });
      if (camo > 0) {
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.globalCompositeOperation = "source-atop";
        c.globalAlpha = 0.9 * camo;
        c.fillStyle = CAMO_BACK;
        c.fillRect(0, 0, cs, cs);
        c.drawImage(wall2, Math.round(x * dpr - cs / 2) + Math.round(s * 0.09 * dpr), Math.round(y * dpr - cs / 2), cs, cs, 0, 0, cs, cs);
        c.globalAlpha = 0.3 * camo;
        c.fillStyle = "#ffd873";
        c.fillRect(0, 0, cs, cs);
        c.globalCompositeOperation = "source-over";
        c.globalAlpha = 1;
      }
      ctx.save();
      ctx.shadowColor = camo > 0.05 ? `rgba(141,255,216,${camo})` : "rgba(5,2,26,0.7)";
      ctx.shadowBlur = s * dpr * (camo > 0.05 ? 0.1 : 0.22);
      ctx.drawImage(fig, x - cs / dpr / 2, y - cs / dpr / 2, cs / dpr, cs / dpr);
      ctx.restore();
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      if (camo > 0.05) {
        ctx.globalAlpha = camo;
        E(ctx, 0.98, -0.54, 0.225, 0.225, "#fff");
        if (blink < 0) E(ctx, 0.98, -0.54, 0.23, 0.23, "#6a5ab0");
        else {
          E(ctx, 0.98 + Math.cos(eye) * 0.1, -0.54 + Math.sin(eye) * 0.1, 0.09, 0.09, INK);
        }
        ctx.globalAlpha = 1;
      }
      if (out > 0) {
        drawTongue(ctx, 1.5, -0.16, gx, gy, out, 0.13, look.tongue);
        if (back) {
          ctx.save();
          ctx.translate(1.5 + (gx - 1.5) * out, -0.16 + (gy + 0.16) * out);
          ctx.scale(1.5, 1.5);
          drawLoot(ctx, "gem", t2);
          ctx.restore();
        }
      }
      ctx.restore();
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/render/renderer.js
  var TAU4 = Math.PI * 2;
  var FONT = "'Lilita One',sans-serif";
  function createRenderer(canvas) {
    const ctx = canvas.getContext("2d", {
      alpha: false
    });
    if (!ctx) throw new Error("no canvas");
    const make = (w, h) => {
      const c = document.createElement("canvas");
      c.width = Math.max(1, w);
      c.height = Math.max(1, h);
      return c;
    };
    const V = {
      w: 1,
      h: 1,
      dpr: 1,
      s: 40,
      ox: 0,
      oy: 0,
      turned: false,
      vw: W,
      vh: H
    };
    let night = make(1, 1), lit = make(1, 1), roomKey = "", quality = "high", look = {
      skin: "leaf",
      nation: null,
      tongue: "pink",
      hat: "none",
      mask: "std"
    }, noText = false;
    const camo = make(2, 2), camoCtx = camo.getContext("2d"), dark = make(2, 2), darkCtx = dark.getContext("2d");
    const eye = [
      0,
      0
    ], eyeGoal = [
      0,
      0
    ];
    let eyeT = 0, blinkT = 2, flashK = 0, flashAt = null, heading = 0;
    const vx = (x, y) => V.turned ? H - y : x, vy = (x, y) => V.turned ? x : y;
    const px = (x, y) => V.ox + vx(x, y) * V.s, py = (x, y) => V.oy + vy(x, y) * V.s;
    const va = (a) => V.turned ? a + Math.PI / 2 : a;
    const view = {
      get vw() {
        return V.vw;
      },
      get vh() {
        return V.vh;
      },
      cell: (x, y) => {
        if (x < 0 || y < 0 || x >= V.vw || y >= V.vh) return -1;
        return V.turned ? idx(y, H - 1 - x) : idx(x, y);
      }
    };
    function fit(turned, w, h) {
      const vw = turned ? H : W, vh = turned ? W : H;
      const narrow = w < h;
      const cols = !narrow && (w / h > 1.5 || h < 420);
      const top = narrow ? Math.min(66, h * 0.09) : cols ? 6 : 72, bottom = narrow ? Math.min(34, h * 0.03) : 6, side = narrow ? 2 : cols ? Math.max(64, w * 0.082) : 8;
      const s = Math.max(2, Math.min((w - side * 2) / (vw + 0.86), (h - top - bottom) / (vh + 1.66)));
      return {
        s,
        vw,
        vh,
        top,
        bottom,
        side
      };
    }
    function resize() {
      const r = canvas.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
      if (w < 60 || h < 60) return false;
      const dpr = Math.min(quality === "low" ? 1 : quality === "medium" ? 1.5 : 2, window.devicePixelRatio || 1);
      if (w === V.w && h === V.h && dpr === V.dpr) return false;
      V.w = w;
      V.h = h;
      V.dpr = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const a = fit(false, w, h), b = fit(true, w, h), turned = b.s > a.s * 1.04, f = turned ? b : a;
      V.turned = turned;
      V.cols = w > h && (w / h > 1.5 || h < 420);
      V.vw = f.vw;
      V.vh = f.vh;
      V.s = f.s;
      V.ox = (w - f.vw * f.s) / 2;
      const free = h - f.top - f.bottom - (f.vh + 1.66) * f.s;
      V.oy = f.top + 1.24 * f.s + free * (w < h ? 0.32 : 0.5);
      roomKey = "";
      camo.width = camo.height = Math.ceil(f.s * dpr * 3.4);
      dark.width = Math.ceil(w / 4);
      dark.height = Math.ceil(h / 4);
      return true;
    }
    function prepare(floor) {
      const key = [
        floor.n,
        floor.world,
        V.w,
        V.h,
        V.dpr,
        floor.par,
        floor.start,
        floor.exit
      ].join("/") + floor.grid.join("");
      if (key === roomKey) return;
      roomKey = key;
      for (const [cv, on] of [
        [
          night,
          false
        ],
        [
          lit,
          true
        ]
      ]) {
        cv.width = canvas.width;
        cv.height = canvas.height;
        const c = cv.getContext("2d");
        const P = WORLDS2[floor.world], g = c.createRadialGradient(cv.width / 2, cv.height * 0.45, 0, cv.width / 2, cv.height * 0.45, Math.max(cv.width, cv.height) * 0.7);
        g.addColorStop(0, P.back);
        g.addColorStop(1, P.haze);
        c.fillStyle = g;
        c.fillRect(0, 0, cv.width, cv.height);
        c.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
        backdrop(c, P);
        paintRoom(c, view, floor, V.s, V.ox, V.oy, on);
      }
    }
    function backdrop(c, P) {
      c.save();
      c.strokeStyle = P.trim;
      c.globalAlpha = 0.1;
      c.lineWidth = 1.5;
      const r = Math.max(46, V.s * 1.6);
      for (let y = 0; y < V.h + r; y += r * 0.5) for (let x = Math.round(y / (r * 0.5)) % 2 * r * 0.5 - r * 0.5; x < V.w + r; x += r) for (const q of [
        0.5,
        0.38,
        0.26,
        0.14
      ]) {
        c.beginPath();
        c.arc(x, y, r * q, Math.PI, TAU4);
        c.stroke();
      }
      c.restore();
    }
    const clipRoom = () => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(V.ox, V.oy, V.vw * V.s, V.vh * V.s);
      ctx.clip();
    };
    const pathOf = (c, p) => {
      c.beginPath();
      for (let i = 0; i < p.length; i += 2) {
        const x = px(p[i], p[i + 1]), y = py(p[i], p[i + 1]);
        if (i) c.lineTo(x, y);
        else c.moveTo(x, y);
      }
      c.closePath();
    };
    const at = (x, y, fn, scale = 1) => {
      ctx.save();
      ctx.translate(px(x, y), py(x, y));
      ctx.scale(V.s * scale, V.s * scale);
      fn(ctx);
      ctx.restore();
    };
    const rgba = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;
    function cones(run) {
      for (const g of run.guards) {
        if (g.kind === "boss" && g.w.flash) {
          flashField(run, g);
          continue;
        }
        const hunting = g.state === "chase" || g.state === "startle";
        const base = g.kind === "cam" ? LIGHT.cam : g.kind === "night" ? LIGHT.night : g.kind === "boss" ? g.w.boss === "double" ? LIGHT.double : LIGHT.boss : LIGHT.guard;
        const col = hunting ? LIGHT.alert : g.alert > 0.45 ? "#ff9a4a" : base;
        const range = g.kind === "night" ? NIGHT.radius : run.coneRange(g);
        for (const off of g.kind === "night" ? [
          0
        ] : g.cones) {
          const polys = conePolygons(run.floor.grid, g.x, g.y, g.a + off, g.kind === "night" ? Math.PI : g.half, range, quality === "low" ? 16 : 28);
          for (const p of polys) {
            ctx.save();
            pathOf(ctx, p);
            ctx.clip();
            if (quality !== "low") {
              ctx.globalAlpha = 0.8;
              ctx.setTransform(1, 0, 0, 1, 0, 0);
              ctx.drawImage(lit, 0, 0);
              ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
              ctx.globalAlpha = 1;
            }
            const gx = px(g.x, g.y), gy = py(g.x, g.y), gr = ctx.createRadialGradient(gx, gy, 0, gx, gy, range * V.s);
            gr.addColorStop(0, rgba(col, 0.78));
            gr.addColorStop(0.35, rgba(col, 0.42));
            gr.addColorStop(1, rgba(col, 0.16));
            ctx.fillStyle = gr;
            ctx.fillRect(0, 0, V.w, V.h);
            ctx.restore();
            pathOf(ctx, p);
            ctx.strokeStyle = rgba(col, 0.75);
            ctx.lineWidth = Math.max(1.2, V.s * 0.035);
            ctx.stroke();
          }
        }
      }
    }
    function flashField(run, g) {
      const warn = g.state === "patrol" ? Math.max(0, 1 - (g.flashIn ?? 9) / FLASH.warn) : 0;
      if (warn <= 0 && flashK <= 0) return;
      const p = conePolygons(run.floor.grid, g.x, g.y, 0, Math.PI, 20, 110)[0];
      if (!p) return;
      ctx.save();
      pathOf(ctx, p);
      ctx.clip();
      if (flashK > 0) {
        ctx.globalAlpha = Math.min(1, flashK * 1.2);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(lit, 0, 0);
        ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
        ctx.globalAlpha = 1;
        ctx.fillStyle = `rgba(255,252,235,${0.5 * flashK})`;
        ctx.fillRect(0, 0, V.w, V.h);
      }
      if (warn > 0) {
        ctx.fillStyle = `rgba(255,240,170,${0.05 + 0.17 * warn})`;
        ctx.fillRect(0, 0, V.w, V.h);
      }
      ctx.restore();
      if (warn > 0) {
        pathOf(ctx, p);
        ctx.strokeStyle = `rgba(255,236,150,${0.25 + 0.6 * warn})`;
        ctx.lineWidth = V.s * 0.05;
        ctx.setLineDash([
          V.s * 0.2,
          V.s * 0.14
        ]);
        ctx.stroke();
        ctx.setLineDash([]);
        const r = (1 - warn) * 2.6 + 0.55;
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = V.s * 0.06;
        ctx.beginPath();
        ctx.arc(px(g.x, g.y), py(g.x, g.y), r * V.s, 0, TAU4);
        ctx.stroke();
      }
    }
    function lasers(run, t2) {
      for (const l of run.floor.lasers) {
        const a = l.cells[0], b = l.cells[l.cells.length - 1], h = l.axis === "h";
        const p = [
          cx(a) - (h ? 0.5 : 0),
          cy(a) - (h ? 0 : 0.5),
          cx(b) + (h ? 0.5 : 0),
          cy(b) + (h ? 0 : 0.5)
        ];
        const x0 = px(p[0], p[1]), y0 = py(p[0], p[1]), x1 = px(p[2], p[3]), y1 = py(p[2], p[3]);
        const on = run.laserOn(l), u = (run.floorT + l.phase) % l.period / l.period, soon = !on && !run.laserOff && u > 1 - 0.55 / l.period;
        ctx.lineCap = "round";
        if (on) {
          for (const [w, c] of [
            [
              0.34,
              "rgba(255,40,90,0.22)"
            ],
            [
              0.16,
              "rgba(255,60,100,0.6)"
            ],
            [
              0.055,
              "#fff"
            ]
          ]) {
            ctx.strokeStyle = c;
            ctx.lineWidth = V.s * w * (1 + Math.sin(t2 * 40) * 0.08);
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.lineTo(x1, y1);
            ctx.stroke();
          }
        } else {
          ctx.strokeStyle = run.laserOff ? "rgba(120,255,200,0.16)" : soon ? "rgba(255,90,120,0.85)" : "rgba(255,90,120,0.32)";
          ctx.lineWidth = V.s * (soon ? 0.06 : 0.035);
          ctx.setLineDash([
            V.s * 0.1,
            V.s * 0.16
          ]);
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        for (const [x, y] of [
          [
            x0,
            y0
          ],
          [
            x1,
            y1
          ]
        ]) {
          E(ctx, x, y, V.s * 0.13, V.s * 0.13, "#2a2148");
          E(ctx, x, y, V.s * 0.085, V.s * 0.085, run.laserOff ? "#3fd89a" : on ? "#ff3b6a" : "#8a2a4a");
        }
      }
    }
    function items(run, t2, target) {
      const f = run.floor;
      const glow = (x, y, col, r) => {
        const g = ctx.createRadialGradient(px(x, y), py(x, y), 0, px(x, y), py(x, y), r * V.s);
        g.addColorStop(0, rgba(col, 0.55));
        g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g;
        ctx.fillRect(px(x, y) - r * V.s, py(x, y) - r * V.s, 2 * r * V.s, 2 * r * V.s);
      };
      f.loot.forEach((l, i) => {
        if (run.taken[i]) return;
        const x = cx(l.cell), y = cy(l.cell), bob = Math.sin(t2 * 2.6 + i * 1.7) * 0.05;
        glow(x, y, l.kind === "gem" ? TURQ : l.kind === "ring" ? PINK : GOLD_LIGHT, 0.62);
        at(x, y, (c) => {
          E(c, 0, 0.2, 0.18, 0.06, "rgba(5,2,20,0.45)");
          c.translate(0, -0.06 + bob);
          drawLoot(c, l.kind, t2);
          const u = (t2 * 0.7 + i * 0.37) % 1;
          if (u < 0.3) sparkle(c, 0.12, -0.14, 0.13 * Math.sin(u / 0.3 * Math.PI));
        }, 1.25);
      });
      f.needs.forEach((cell, i) => {
        if (run.gotNeeds[i]) return;
        const x = cx(cell), y = cy(cell), main = i === f.needs.length - 1;
        if (!main) {
          glow(x, y, GOLD, 0.75);
          at(x, y, (c) => {
            c.translate(0, Math.sin(t2 * 3 + i) * 0.05);
            drawLoot(c, "seal", t2 + i);
          }, 1.5);
          return;
        }
        const sealed = run.gotNeeds.some((g, k) => !g && k < i);
        glow(x, y, sealed ? "#8fb0ff" : GOLD_LIGHT, 1.25);
        at(x, y, (c) => {
          if (!sealed) {
            c.save();
            c.rotate(t2 * 0.4);
            for (let k = 0; k < 8; k++) {
              c.rotate(TAU4 / 8);
              c.fillStyle = "rgba(255,233,168,0.18)";
              c.beginPath();
              c.moveTo(0, 0);
              c.lineTo(-0.1, -0.85);
              c.lineTo(0.1, -0.85);
              c.fill();
            }
            c.restore();
          }
          E(c, 0, 0.24, 0.42, 0.17, "#5a3a14");
          E(c, 0, 0.2, 0.42, 0.17, GOLD);
          E(c, 0, 0.18, 0.35, 0.13, "#8a2a5a");
          c.save();
          c.translate(0, -0.16 + Math.sin(t2 * 2) * 0.035);
          c.scale(1.02, 1.02);
          drawPiece(c, f.piece, t2);
          c.restore();
          if (sealed) {
            c.fillStyle = "rgba(170,215,255,0.26)";
            c.strokeStyle = "rgba(225,245,255,0.85)";
            c.lineWidth = 0.035;
            c.beginPath();
            c.moveTo(-0.4, 0.2);
            c.lineTo(-0.4, -0.25);
            c.arc(0, -0.25, 0.4, Math.PI, 0);
            c.lineTo(0.4, 0.2);
            c.ellipse(0, 0.2, 0.4, 0.15, 0, 0, Math.PI);
            c.fill();
            c.stroke();
          } else {
            const u = t2 * 0.9 % 1;
            sparkle(c, 0.24, -0.4, 0.17 * Math.sin(u * Math.PI));
          }
        });
      });
      const sw = (cell, col, used) => {
        if (cell < 0) return;
        at(cx(cell), cy(cell), (c) => {
          E(c, 0, 0.05, 0.27, 0.25, "rgba(5,2,20,0.5)");
          E(c, 0, 0, 0.26, 0.24, GOLD);
          E(c, 0, 0, 0.2, 0.185, "#241a44");
          E(c, 0, used ? 0 : -0.04, 0.145, 0.135, used ? "#5a5478" : col);
          if (!used) E(c, -0.04, -0.08, 0.05, 0.035, "rgba(255,255,255,0.8)");
          if (!used) {
            const u = t2 * 1.2 % 1;
            c.strokeStyle = rgba(col, 0.7 * (1 - u));
            c.lineWidth = 0.035;
            c.beginPath();
            c.arc(0, 0, 0.26 + u * 0.25, 0, TAU4);
            c.stroke();
          }
        });
      };
      if (f.lasers.length) sw(f.laserSwitch, "#ff3b6a", run.laserOff);
      sw(f.lightSwitch, "#4ac3ff", run.darkT > 0);
      if (target) at(target.x, target.y, (c) => {
        const r = 0.46 + Math.sin(t2 * 8) * 0.035;
        c.strokeStyle = "#fff";
        c.lineWidth = 0.055;
        c.lineCap = "round";
        for (let k = 0; k < 4; k++) {
          c.beginPath();
          c.arc(0, 0, r, k * TAU4 / 4 + 0.35 + t2, k * TAU4 / 4 + 1.22 + t2);
          c.stroke();
        }
      });
    }
    function drawPlayer(run, st) {
      const p = run.player, t2 = st.time, s = V.s;
      if (run.phase === "caught" || run.phase === "over") {
        if (run.phase === "caught") return caughtScene(run, st);
      }
      let scale = 1.18, hop = 0;
      if (run.phase === "lift" || run.phase === "done") {
        const u = Math.min(1, run.phaseT / 0.6);
        hop = u * u * 2.6;
        scale *= 1 - 0.4 * u;
        if (u >= 1) return;
      }
      if (st.arrive > 0) {
        scale *= 1 + 0.25 * st.arrive;
      }
      eyeT -= st.dt;
      blinkT -= st.dt;
      if (blinkT < -0.12) blinkT = 1.6 + Math.random() * 3;
      let danger = null, dd = 6;
      for (const g of run.guards) {
        const d = Math.hypot(g.x - p.x, g.y - p.y);
        if (d < dd) {
          dd = d;
          danger = g;
        }
      }
      if (eyeT <= 0) {
        eyeT = 0.5 + Math.random() * 0.9;
        eyeGoal[0] = (Math.random() - 0.5) * 5;
        eyeGoal[1] = (Math.random() - 0.5) * 5;
      }
      const goals = [
        danger ? Math.atan2(danger.y - p.y, danger.x - p.x) - p.a : eyeGoal[0],
        eyeGoal[1]
      ];
      const tg = p.tongue && p.tongue.target;
      if (tg) {
        goals[0] = goals[1] = 0;
      }
      for (const k of [
        0,
        1
      ]) {
        let d = (goals[k] - eye[k]) % TAU4;
        if (d > Math.PI) d -= TAU4;
        if (d < -Math.PI) d += TAU4;
        eye[k] += d * Math.min(1, st.dt * 9);
      }
      let a = va(p.a);
      if (tg) a = Math.atan2(py(tg.x, tg.y) - py(p.x, p.y), px(tg.x, tg.y) - px(p.x, p.y));
      let da = (a - heading) % TAU4;
      if (da > Math.PI) da -= TAU4;
      if (da < -Math.PI) da += TAU4;
      heading += da * Math.min(1, st.dt * 16);
      const o = {
        ...look,
        t: t2,
        walk: st.walk,
        mag: Math.min(1, (p.speed || 0) / PLAYER.speed),
        tail: run.tail,
        eyes: eye,
        blink: blinkT < 0 ? 1 : 0,
        wow: run.maxAlert() > 0.6,
        sad: run.phase === "over"
      };
      const X = px(p.x, p.y), Y = py(p.x, p.y) - hop * s, cam = p.safe > 0 && p.mag ? 0 : p.cam;
      if (cam < 0.9) {
        ctx.globalAlpha = 0.4 * (1 - cam);
        E(ctx, X, Y + s * 0.1 + hop * s, s * 0.55 * scale, s * 0.34, "#05021a");
        ctx.globalAlpha = 1;
      }
      const D = V.dpr, cs = camo.width, C = camoCtx;
      C.setTransform(1, 0, 0, 1, 0, 0);
      C.globalCompositeOperation = "source-over";
      C.globalAlpha = 1;
      C.clearRect(0, 0, cs, cs);
      C.translate(cs / 2, cs / 2);
      C.scale(s * scale * D, s * scale * D);
      if (st.squash) C.scale(1 + st.squash * 0.16, 1 - st.squash * 0.16);
      C.rotate(heading);
      drawLutz(C, o);
      C.rotate(-heading);
      C.translate(Math.cos(heading) * 0.24, Math.sin(heading) * 0.24 - 0.05);
      drawHat(C, look.hat, t2);
      if (cam > 0) {
        C.setTransform(1, 0, 0, 1, 0, 0);
        C.globalCompositeOperation = "source-atop";
        C.globalAlpha = 0.93 * cam;
        const inLight = run.guards.some((g) => g.seen);
        C.drawImage(inLight ? lit : night, Math.round(X * D - cs / 2 + s * 0.1 * D), Math.round(Y * D - cs / 2 + s * 0.08 * D), cs, cs, 0, 0, cs, cs);
        if (inLight) {
          C.globalAlpha = 0.35 * cam;
          C.fillStyle = LIGHT.guard;
          C.fillRect(0, 0, cs, cs);
        }
        C.globalCompositeOperation = "source-over";
        C.globalAlpha = 1;
      }
      ctx.save();
      if (cam > 0.05) {
        ctx.shadowColor = rgba("#8dffd8", 0.95 * cam);
        ctx.shadowBlur = s * 0.16 * D;
      }
      ctx.drawImage(camo, X - cs / D / 2, Y - cs / D / 2, cs / D, cs / D);
      ctx.restore();
      if (cam > 0.05) {
        ctx.save();
        ctx.translate(X, Y);
        ctx.scale(s * scale, s * scale);
        ctx.rotate(heading);
        ctx.globalAlpha = cam;
        for (const k of [
          0,
          1
        ]) {
          const y = k ? 0.235 : -0.235;
          E(ctx, 0.45, y, 0.108, 0.108, "#fff");
          if (!o.blink) E(ctx, 0.45 + Math.cos(eye[k]) * 0.05, y + Math.sin(eye[k]) * 0.05, 0.058, 0.058, "#0d0722");
          else E(ctx, 0.45, y, 0.112, 0.112, "#4a3a7a");
        }
        ctx.restore();
      }
      if (p.tongue) {
        const k = p.tongue.t < PLAYER.tongueOut ? p.tongue.t / PLAYER.tongueOut : 1 - (p.tongue.t - PLAYER.tongueOut) / PLAYER.tongueBack;
        drawTongue(ctx, X + Math.cos(heading) * s * 0.8, Y + Math.sin(heading) * s * 0.8, px(p.tongue.x, p.tongue.y), py(p.tongue.x, p.tongue.y), Math.max(0, k), s * 0.11, look.tongue);
      }
      if (run.phase === "play" && !p.mag && p.cam < 1) {
        ctx.strokeStyle = "#8dffd8";
        ctx.lineWidth = s * 0.07;
        ctx.beginPath();
        ctx.arc(X, Y, s * 0.92, -Math.PI / 2, -Math.PI / 2 + TAU4 * p.cam);
        ctx.stroke();
      }
    }
    function caughtScene(run, st) {
      const p = run.player, u = run.phaseT, X = px(p.x, p.y), Y = py(p.x, p.y), s = V.s;
      const k = Math.min(1, u / 0.9);
      ctx.save();
      ctx.translate(X, Y - Math.sin(k * Math.PI) * s * 2.2 + 0);
      ctx.globalAlpha = 1 - Math.max(0, k - 0.75) * 4;
      ctx.scale(s * 1.25, s * 1.25);
      ctx.rotate(k * 9);
      drawLutz(ctx, {
        ...look,
        t: st.time,
        walk: u * 40,
        mag: 1,
        tail: !!run.floorHits && false,
        eyes: [
          u * 20,
          -u * 16
        ],
        wow: true
      });
      ctx.restore();
      ctx.save();
      ctx.translate(X, Y - Math.abs(Math.sin(u * 13)) * s * 0.35);
      ctx.scale(s * 1.3, s * 1.3);
      ctx.rotate(Math.sin(u * 22) * 0.9);
      const body2 = look.skin;
      ctx.beginPath();
      ctx.arc(0.62, 0, 2, 0, 0);
      drawTailOnly(ctx, body2, st.time * 3);
      ctx.restore();
    }
    function drawTailOnly(c, skin, t2) {
      const pal = {
        ...look,
        skin
      };
      c.save();
      c.translate(0.75, 0);
      c.beginPath();
      c.rect(-1.3, -0.6, 0.88, 1.2);
      c.clip();
      drawLutz(c, {
        ...pal,
        hat: "none",
        t: t2,
        tail: true
      });
      c.restore();
    }
    function people(run, st) {
      const t2 = st.time, list = [];
      if (run.floor.sleeper >= 0) list.push({
        y: py(cx(run.floor.sleeper), cy(run.floor.sleeper) + 0.35),
        d: () => {
          const x = cx(run.floor.sleeper), y = cy(run.floor.sleeper);
          ctx.save();
          ctx.translate(px(x, y), py(x, y) + V.s * 0.38);
          ctx.scale(V.s * 1.15, V.s * 1.15);
          drawSleeper(ctx, t2);
          ctx.restore();
        }
      });
      for (const o of run.dogs) list.push({
        y: py(o.x, o.y),
        d: () => {
          if (o.state === "sleep") {
            clipRoom();
            ctx.strokeStyle = o.wake > 0.05 ? RED : "rgba(255,200,150,0.55)";
            ctx.lineWidth = V.s * 0.045;
            ctx.setLineDash([
              V.s * 0.16,
              V.s * 0.14
            ]);
            ctx.lineDashOffset = -t2 * 8;
            ctx.beginPath();
            ctx.arc(px(o.x, o.y), py(o.x, o.y), DOG.hear * V.s, 0, TAU4);
            ctx.stroke();
            ctx.setLineDash([]);
            if (o.wake > 0.02) {
              ctx.strokeStyle = RED;
              ctx.lineWidth = V.s * 0.1;
              ctx.beginPath();
              ctx.arc(px(o.x, o.y), py(o.x, o.y), DOG.hear * V.s, -Math.PI / 2, -Math.PI / 2 + TAU4 * o.wake);
              ctx.stroke();
            }
            ctx.restore();
          }
          ctx.save();
          ctx.translate(px(o.x, o.y), py(o.x, o.y) + V.s * 0.2);
          ctx.scale(V.s * 1.2, V.s * 1.2);
          drawDog(ctx, {
            a: va(o.a),
            state: o.state,
            t: t2,
            walk: t2 * 22
          });
          ctx.restore();
          if (o.state === "bark") {
            ctx.save();
            ctx.translate(px(o.x, o.y), py(o.x, o.y) - V.s * 0.95);
            ctx.scale(V.s * 1.2, V.s * 1.2);
            drawBubble(ctx, "!", "#fff", t2);
            ctx.restore();
          }
        }
      });
      for (const g of run.guards) {
        if (g.kind === "cam") {
          list.push({
            y: py(g.x, g.y) + V.h,
            d: () => camera2(g, t2)
          });
          continue;
        }
        list.push({
          y: py(g.x, g.y),
          d: () => person(run, g, t2)
        });
      }
      list.push({
        y: py(run.player.x, run.player.y) - V.s * 0.1,
        d: () => drawPlayer(run, st)
      });
      list.sort((a, b) => a.y - b.y).forEach((o) => o.d());
      for (const g of run.guards) sign(g, t2);
    }
    function person(run, g, t2) {
      const moving = g.state === "patrol" ? 1 : g.state === "startle" || g.state === "search" ? 0 : 1;
      const o = {
        a: va(g.a),
        t: t2,
        walk: g.kind === "boss" && g.state === "patrol" ? 0 : t2 * (g.state === "chase" ? 19 : 8) * moving,
        mag: moving,
        state: g.state
      };
      ctx.save();
      ctx.translate(px(g.x, g.y), py(g.x, g.y) + V.s * 0.22);
      if (g.state === "startle") ctx.translate(0, -Math.abs(Math.sin(Math.min(1, (0.5 - g.st) * 2.4) * Math.PI)) * V.s * 0.35);
      if (g.kind === "boss") {
        ctx.scale(V.s * 1.12, V.s * 1.12);
        if (g.w.boss === "director") {
          const te = run.tele(g);
          if (te > 0) ctx.rotate(Math.sin(t2 * 45) * 0.025 * te);
          drawDirector(ctx, o);
        } else if (g.w.boss === "double") drawDouble(ctx, o);
        else drawPhotographer(ctx, {
          ...o,
          charge: g.state === "patrol" ? Math.max(0, 1 - (g.flashIn ?? 9) / FLASH.warn) : 0
        });
      } else {
        ctx.scale(V.s * 1.16, V.s * 1.16);
        if (g.kind === "night") drawNight(ctx, o);
        else drawGuard(ctx, o);
      }
      ctx.restore();
      if (g.kind === "boss" && g.w.boss === "director" && g.state === "patrol") {
        const te = run.tele(g);
        if (te > 0) {
          const a = va(run.nextAngle(g)), r = V.s * (1.2 + 0.35 * te), x = px(g.x, g.y), y = py(g.x, g.y);
          ctx.save();
          ctx.translate(x + Math.cos(a) * r, y + Math.sin(a) * r);
          ctx.rotate(a);
          ctx.globalAlpha = 0.5 + 0.5 * te;
          ctx.fillStyle = "#ffef9a";
          ctx.strokeStyle = "#5a1440";
          ctx.lineWidth = V.s * 0.05;
          ctx.beginPath();
          ctx.moveTo(V.s * 0.42, 0);
          ctx.lineTo(-V.s * 0.12, -V.s * 0.32);
          ctx.lineTo(0, 0);
          ctx.lineTo(-V.s * 0.12, V.s * 0.32);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
    }
    function camera2(g, t2) {
      const a = va(g.a), x = px(g.x, g.y), y = py(g.x, g.y);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(V.s * 1.15, V.s * 1.15);
      E(ctx, 0, 0.08, 0.24, 0.12, "rgba(5,2,20,0.4)");
      E(ctx, 0, 0, 0.14, 0.14, "#2a2148");
      ctx.translate(0, -0.12);
      ctx.rotate(a);
      RR(ctx, -0.26, -0.15, 0.48, 0.3, 0.06, "#e8ecf8");
      RR(ctx, -0.26, -0.15, 0.48, 0.1, 0.05, "#fff");
      RR(ctx, 0.17, -0.12, 0.14, 0.24, 0.03, "#2a2148");
      E(ctx, 0.31, 0, 0.055, 0.09, g.alert > 0.3 ? RED : PINK);
      if (Math.sin(t2 * 6) > 0) E(ctx, -0.17, 0, 0.035, 0.035, RED);
      ctx.restore();
    }
    function sign(g, t2) {
      const tall = g.kind === "boss" ? g.w.boss === "director" ? 2.35 : 1.75 : g.kind === "night" ? 1.75 : g.kind === "cam" ? 0.75 : 1.5;
      const x = px(g.x, g.y), y = py(g.x, g.y) - V.s * (tall - 0.05);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(V.s * 1.35, V.s * 1.35);
      if (g.state === "startle") {
        ctx.translate(0, -0.05);
        drawBubble(ctx, "!", "#fff", t2);
      } else if (g.state === "chase") drawEyeSign(ctx, 1, "full", t2);
      else if (g.state === "search" || g.state === "curious") drawBubble(ctx, "?", "#ffe9a8", t2);
      else if (g.alert > 0.04) drawEyeSign(ctx, g.alert, "", t2);
      ctx.restore();
    }
    function darkness(run) {
      const f = run.floor, k = run.darkT > 0 ? 0.62 : f.dark ? 0.5 : 0;
      if (!k) return;
      const c = darkCtx, q = dark.width / V.w;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = "source-over";
      c.clearRect(0, 0, dark.width, dark.height);
      c.fillStyle = `rgba(4,2,18,${k})`;
      c.fillRect(0, 0, dark.width, dark.height);
      c.globalCompositeOperation = "destination-out";
      const hole = (x, y, r, a) => {
        const X = px(x, y) * q, Y = py(x, y) * q, R = r * V.s * q, g = c.createRadialGradient(X, Y, 0, X, Y, R);
        g.addColorStop(0, `rgba(0,0,0,${a})`);
        g.addColorStop(0.6, `rgba(0,0,0,${a * 0.75})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = g;
        c.fillRect(X - R, Y - R, 2 * R, 2 * R);
      };
      hole(run.player.x, run.player.y, 2.9, 1);
      for (const g of run.guards) hole(g.x, g.y, 1.4, 0.8);
      for (const o of run.dogs) hole(o.x, o.y, 1, 0.7);
      f.needs.forEach((n, i) => {
        if (!run.gotNeeds[i]) hole(cx(n), cy(n), 1.1, 0.8);
      });
      hole(cx(f.exit), cy(f.exit), 1.1, 0.8);
      ctx.drawImage(dark, 0, 0, V.w, V.h);
    }
    function particles(P) {
      for (const p of P.list) {
        const u = p.t / p.life, x = px(p.x, p.y), y = py(p.x, p.y), r = p.size * V.s;
        ctx.globalAlpha = 1 - u;
        if (p.kind === "star") sparkle(ctx, x, y, r * (1.6 - u), p.col);
        else if (p.kind === "puff") E(ctx, x, y, r * (1 + u), r * (1 + u), p.col);
        else if (p.kind === "ring") {
          ctx.strokeStyle = p.col;
          ctx.lineWidth = V.s * 0.09 * (1 - u);
          ctx.beginPath();
          ctx.arc(x, y, r * (0.2 + u), 0, TAU4);
          ctx.stroke();
        } else if (p.kind === "z") {
          ctx.fillStyle = p.col;
          ctx.font = `700 ${r * 2.4 * (0.6 + u)}px Fredoka, sans-serif`;
          ctx.textAlign = "center";
          if (!noText) ctx.fillText("z", x, y);
        }
      }
      ctx.globalAlpha = 1;
      if (noText) return;
      for (const p of P.texts) {
        const u = p.t / p.life, k = Math.min(1, u * 6), size = p.size * V.s * (0.5 + 0.5 * k) * (k < 1 ? 1.15 : 1);
        ctx.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1;
        ctx.font = `${size}px ${FONT}`;
        ctx.textAlign = "center";
        ctx.lineJoin = "round";
        const w = ctx.measureText(p.text).width / 2 + 6, x = Math.max(w, Math.min(V.w - w, px(p.x, p.y))), y = Math.max(size, py(p.x, p.y) - V.s * (0.5 + u * 0.8));
        ctx.lineWidth = size * 0.26;
        ctx.strokeStyle = "#160a34";
        ctx.strokeText(p.text, x, y);
        ctx.fillStyle = p.col;
        ctx.fillText(p.text, x, y);
      }
      ctx.globalAlpha = 1;
    }
    function render(run, st) {
      if (!run) return;
      const f = run.floor, t2 = st.time;
      prepare(f);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const sh = st.shake;
      if (sh) {
        ctx.fillStyle = WORLDS2[f.world].haze;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.translate(sh.x * V.dpr, sh.y * V.dpr);
      }
      ctx.drawImage(night, 0, 0);
      ctx.setTransform(V.dpr, 0, 0, V.dpr, sh ? sh.x * V.dpr : 0, sh ? sh.y * V.dpr : 0);
      flashK = flashAt ? Math.max(0, 1 - (t2 - flashAt) / 0.45) : 0;
      at(cx(f.start), cy(f.start), (c) => drawLift(c, t2, {
        start: true
      }));
      at(cx(f.exit), cy(f.exit), (c) => drawLift(c, t2, {
        open: run.open,
        locked: run.open && run.locked
      }), 1.06);
      if (st.magpie >= 0) at(cx(f.exit), cy(f.exit), (c) => {
        c.translate(0, -0.62 + Math.abs(Math.sin(t2 * 3)) * -0.06);
        drawMagpie(c, RIVALS[st.magpie], t2);
      }, 1.7);
      cones(run);
      lasers(run, t2);
      const play = run.phase === "play", target = play && st.showTarget !== false ? run.target() : null;
      items(run, t2, target);
      if (play && st.reach > 0) {
        clipRoom();
        ctx.globalAlpha = st.reach;
        ctx.strokeStyle = "rgba(255,143,190,0.75)";
        ctx.lineWidth = V.s * 0.045;
        ctx.setLineDash([
          V.s * 0.13,
          V.s * 0.17
        ]);
        ctx.beginPath();
        ctx.arc(px(run.player.x, run.player.y), py(run.player.x, run.player.y), PLAYER.tongueReach * V.s, 0, TAU4);
        ctx.stroke();
        ctx.restore();
      }
      darkness(run);
      people(run, st);
      particles(st.particles);
      if (st.vignette > 0) {
        const g = ctx.createRadialGradient(V.w / 2, V.h / 2, Math.min(V.w, V.h) * 0.35, V.w / 2, V.h / 2, Math.max(V.w, V.h) * 0.62);
        g.addColorStop(0, "rgba(255,30,60,0)");
        g.addColorStop(1, `rgba(255,30,60,${0.5 * st.vignette})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, V.w, V.h);
      }
      if (st.doors > 0) doors(st.doors, f);
    }
    function doors(k, f) {
      const P = WORLDS2[f.world], w = V.w / 2 * Math.min(1, k) + 1;
      for (const s of [
        0,
        1
      ]) {
        ctx.save();
        ctx.translate(s ? V.w - w : 0, 0);
        ctx.beginPath();
        ctx.rect(0, 0, w, V.h);
        ctx.clip();
        ctx.translate(s ? 0 : w - V.w / 2, 0);
        const W22 = V.w / 2, g = ctx.createLinearGradient(0, 0, W22, 0);
        g.addColorStop(0, "#2a1a58");
        g.addColorStop(0.5, "#40297e");
        g.addColorStop(1, "#241650");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W22, V.h);
        ctx.strokeStyle = GOLD;
        const m = Math.min(26, W22 * 0.12);
        ctx.lineWidth = 3;
        ctx.strokeRect(m, m, W22 - 2 * m, V.h - 2 * m);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(m + 7, m + 7, W22 - 2 * m - 14, V.h - 2 * m - 14);
        ctx.beginPath();
        ctx.rect(m + 7, m + 7, W22 - 2 * m - 14, V.h - 2 * m - 14);
        ctx.clip();
        const X = s ? 0 : W22, Y = V.h * 0.5, R = Math.max(W22, V.h);
        for (let i = 0; i < 24; i++) {
          ctx.fillStyle = i % 2 ? "rgba(242,193,78,0.16)" : "rgba(242,193,78,0.05)";
          ctx.beginPath();
          ctx.moveTo(X, Y);
          ctx.arc(X, Y, R, i / 24 * TAU4, (i + 1) / 24 * TAU4);
          ctx.fill();
        }
        ctx.strokeStyle = GOLD;
        ctx.lineWidth = 3;
        for (const r of [
          0.3,
          0.34
        ]) {
          ctx.beginPath();
          ctx.arc(X, Y, Math.min(V.w, V.h) * r, 0, TAU4);
          ctx.stroke();
        }
        ctx.restore();
        ctx.fillStyle = GOLD;
        ctx.fillRect(s ? V.w - w : w - 3, 0, 3, V.h);
      }
      void P;
    }
    const titleArt = createTitleArt();
    function heroPlace() {
      const w = V.w, h = V.h;
      if (w > h) return {
        x: w * 0.27,
        y: h * 0.52,
        s: Math.min(w * 0.52 / 4.4, h / 4.1)
      };
      return {
        x: w * 0.45,
        y: h * 0.555,
        s: Math.min(w / 4.55, h * 0.125)
      };
    }
    function renderTitle(t2, dt) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      titleArt(ctx, V.w, V.h, V.dpr, t2, dt, look, heroPlace());
    }
    function drawPhoto(cv, r) {
      const c = cv.getContext("2d"), w = cv.width, h = cv.height;
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#6a5a48");
      g.addColorStop(1, "#3a2e24");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = "rgba(255,240,200,0.5)";
      c.beginPath();
      c.moveTo(w * 1.05, -10);
      c.lineTo(w * 0.02, h * 0.3);
      c.lineTo(w * 0.1, h * 1.1);
      c.lineTo(w * 0.9, h * 1.1);
      c.fill();
      c.save();
      c.translate(w * 0.44, h * 0.6);
      c.scale(h * 0.32, h * 0.32);
      drawRail(c, -3, 4);
      drawHero(c, {
        look,
        t: 2,
        eye: r.newBest ? -0.6 : 0.6,
        wow: !r.newBest
      });
      c.restore();
      c.save();
      c.translate(w * 0.9, h * 0.98);
      c.scale(h * 0.42, h * 0.42);
      if (r.by === "dog") {
        c.translate(-0.15, 0);
        drawDog(c, {
          a: Math.PI,
          state: "hunt",
          t: 1,
          walk: 1
        });
      } else (r.by === "night" ? drawNight : r.by === "boss" ? drawDirector : drawGuard)(c, {
        a: Math.PI,
        t: 1,
        walk: 0,
        mag: 0,
        state: "chase"
      });
      c.restore();
      c.globalCompositeOperation = "color";
      c.fillStyle = "#b08850";
      c.globalAlpha = 0.6;
      c.fillRect(0, 0, w, h);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";
      c.fillStyle = "rgba(30,18,8,0.16)";
      for (let y = 0; y < h; y += 4) for (let x = y / 4 % 2 ? 2 : 0; x < w; x += 4) c.fillRect(x, y, 1.6, 1.6);
    }
    return {
      resize,
      render,
      renderTitle,
      drawPhoto,
      get size() {
        return {
          w: V.w,
          h: V.h,
          s: V.s,
          turned: V.turned,
          cols: V.cols,
          ox: V.ox,
          oy: V.oy
        };
      },
      get quality() {
        return quality;
      },
      setQuality(q) {
        quality = q;
        V.w = 0;
        resize();
      },
      setLook(l) {
        look = {
          ...look,
          ...l
        };
      },
      setNoText(v) {
        noText = v;
      },
      flash(t2) {
        flashAt = t2;
      },
      // drag on the screen → direction in the room (right stays right)
      toRoom: (dx, dy) => V.turned ? [
        dy,
        -dx
      ] : [
        dx,
        dy
      ],
      toScreenDir: (dx, dy) => V.turned ? [
        -dy,
        dx
      ] : [
        dx,
        dy
      ],
      pointScreen: (x, y) => ({
        x: px(x, y),
        y: py(x, y)
      }),
      cellAt
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/render/particles.js
  var MAX = 260;
  function createParticles() {
    const list = [], texts = [];
    const add = (p) => {
      if (list.length < MAX) list.push(p);
    };
    const rnd = (a, b) => a + Math.random() * (b - a);
    return {
      list,
      texts,
      clear() {
        list.length = 0;
        texts.length = 0;
      },
      burst(x, y, cols, n = 10, v = 2.4, size = 0.09, kind = "star") {
        for (let i = 0; i < n; i++) {
          const a = Math.random() * 6.28, q = rnd(0.35, 1) * v;
          add({
            x,
            y,
            vx: Math.cos(a) * q,
            vy: Math.sin(a) * q,
            t: 0,
            life: rnd(0.35, 0.75),
            size: size * rnd(0.7, 1.3),
            col: Array.isArray(cols) ? cols[i % cols.length] : cols,
            kind,
            drag: 3
          });
        }
      },
      puff(x, y, col = "rgba(230,220,255,0.5)", n = 5) {
        for (let i = 0; i < n; i++) {
          const a = Math.random() * 6.28;
          add({
            x,
            y,
            vx: Math.cos(a) * 0.7,
            vy: Math.sin(a) * 0.7,
            t: 0,
            life: rnd(0.3, 0.6),
            size: rnd(0.1, 0.2),
            col,
            kind: "puff",
            drag: 2
          });
        }
      },
      ring(x, y, col, r = 1, life = 0.5) {
        add({
          x,
          y,
          vx: 0,
          vy: 0,
          t: 0,
          life,
          size: r,
          col,
          kind: "ring",
          drag: 0
        });
      },
      text(x, y, text, col, size = 0.42, life = 0.9) {
        if (texts.length < 14) texts.push({
          x,
          y,
          text,
          col,
          size,
          t: 0,
          life
        });
      },
      note(x, y, col) {
        add({
          x,
          y,
          vx: rnd(-0.2, 0.2),
          vy: -0.7,
          t: 0,
          life: 1.1,
          size: 0.16,
          col,
          kind: "z",
          drag: 0
        });
      },
      update(dt) {
        for (let i = list.length - 1; i >= 0; i--) {
          const p = list[i];
          p.t += dt;
          if (p.t >= p.life) {
            list[i] = list[list.length - 1];
            list.pop();
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const k = Math.max(0, 1 - p.drag * dt);
          p.vx *= k;
          p.vy *= k;
        }
        for (let i = texts.length - 1; i >= 0; i--) {
          texts[i].t += dt;
          if (texts[i].t >= texts[i].life) texts.splice(i, 1);
        }
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/audio/music.js
  var SONGS = {
    museum: {
      bpm: 104,
      chords: [
        [
          38,
          53,
          57,
          60
        ],
        [
          43,
          53,
          58,
          62
        ],
        [
          38,
          53,
          57,
          60
        ],
        [
          45,
          55,
          61,
          64
        ]
      ],
      melody: [
        [
          0,
          69,
          2
        ],
        [
          3,
          74,
          5
        ],
        [
          11,
          72,
          1
        ],
        [
          12,
          70,
          3
        ],
        [
          17,
          67,
          1
        ],
        [
          18,
          70,
          5
        ],
        [
          24,
          69,
          2
        ],
        [
          27,
          77,
          2
        ],
        [
          30,
          76,
          2
        ],
        [
          33,
          74,
          3
        ],
        [
          36,
          73,
          3
        ],
        [
          41,
          76,
          1
        ],
        [
          42,
          81,
          5
        ]
      ]
    },
    palace: {
      bpm: 112,
      chords: [
        [
          41,
          57,
          60,
          64
        ],
        [
          38,
          57,
          60,
          65
        ],
        [
          43,
          58,
          62,
          65
        ],
        [
          36,
          58,
          64,
          67
        ]
      ],
      melody: [
        [
          2,
          72,
          1
        ],
        [
          3,
          77,
          3
        ],
        [
          8,
          76,
          1
        ],
        [
          9,
          72,
          3
        ],
        [
          14,
          74,
          1
        ],
        [
          15,
          77,
          3
        ],
        [
          20,
          81,
          1
        ],
        [
          21,
          79,
          3
        ],
        [
          24,
          77,
          2
        ],
        [
          27,
          74,
          2
        ],
        [
          30,
          70,
          5
        ],
        [
          36,
          72,
          3
        ],
        [
          41,
          74,
          1
        ],
        [
          42,
          76,
          5
        ]
      ]
    },
    casino: {
      bpm: 120,
      chords: [
        [
          36,
          52,
          58,
          62
        ],
        [
          41,
          51,
          57,
          63
        ],
        [
          36,
          52,
          58,
          62
        ],
        [
          43,
          53,
          59,
          64
        ]
      ],
      melody: [
        [
          0,
          72,
          1
        ],
        [
          2,
          75,
          1
        ],
        [
          3,
          76,
          3
        ],
        [
          9,
          79,
          2
        ],
        [
          12,
          81,
          2
        ],
        [
          15,
          79,
          2
        ],
        [
          18,
          75,
          5
        ],
        [
          24,
          72,
          1
        ],
        [
          26,
          75,
          1
        ],
        [
          27,
          76,
          2
        ],
        [
          30,
          82,
          5
        ],
        [
          36,
          79,
          2
        ],
        [
          39,
          77,
          2
        ],
        [
          42,
          74,
          5
        ]
      ]
    },
    lab: {
      bpm: 116,
      chords: [
        [
          40,
          56,
          59,
          63
        ],
        [
          42,
          57,
          61,
          64
        ],
        [
          40,
          56,
          59,
          63
        ],
        [
          47,
          57,
          63,
          66
        ]
      ],
      melody: [
        [
          0,
          83,
          1
        ],
        [
          5,
          80,
          1
        ],
        [
          6,
          83,
          1
        ],
        [
          11,
          87,
          3
        ],
        [
          15,
          85,
          3
        ],
        [
          21,
          81,
          3
        ],
        [
          24,
          83,
          1
        ],
        [
          29,
          80,
          1
        ],
        [
          30,
          76,
          5
        ],
        [
          36,
          78,
          3
        ],
        [
          39,
          81,
          3
        ],
        [
          42,
          87,
          5
        ]
      ]
    },
    volcano: {
      bpm: 108,
      chords: [
        [
          40,
          55,
          59,
          62
        ],
        [
          41,
          57,
          60,
          64
        ],
        [
          40,
          55,
          59,
          62
        ],
        [
          47,
          57,
          60,
          65
        ]
      ],
      melody: [
        [
          0,
          76,
          4
        ],
        [
          5,
          77,
          1
        ],
        [
          6,
          76,
          3
        ],
        [
          9,
          71,
          3
        ],
        [
          12,
          72,
          4
        ],
        [
          17,
          74,
          1
        ],
        [
          18,
          76,
          5
        ],
        [
          24,
          79,
          3
        ],
        [
          27,
          77,
          2
        ],
        [
          30,
          76,
          2
        ],
        [
          33,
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
          74,
          2
        ],
        [
          42,
          71,
          5
        ]
      ]
    }
  };
  for (const s of Object.values(SONGS)) s.at = new Map(s.melody.map(([st, m, l]) => [
    st,
    [
      m,
      l
    ]
  ]));
  function upright(a, out, t2, m, len, vol) {
    const f = midiToFreq(m);
    tone(a, out, t2, {
      type: "triangle",
      from: f * 1.03,
      to: f,
      dur: len,
      vol: 0.5 * vol,
      attack: 8e-3
    });
    tone(a, out, t2, {
      type: "sine",
      from: f * 2,
      to: f * 2,
      dur: len * 0.55,
      vol: 0.22 * vol,
      attack: 6e-3
    });
    noiseBurst(a, out, t2, {
      dur: 0.025,
      vol: 0.07 * vol,
      type: "bandpass",
      from: 900,
      q: 1.5
    });
  }
  function vibes(a, out, send, t2, m, len, vol = 1) {
    const f = midiToFreq(m), d = Math.max(0.5, len * 1.6);
    tone(a, out, t2, {
      type: "sine",
      from: f,
      to: f,
      dur: d,
      vol: 0.2 * vol
    });
    tone(a, out, t2, {
      type: "sine",
      from: f * 4,
      to: f * 4,
      dur: d * 0.25,
      vol: 0.05 * vol
    });
    if (send) tone(a, send, t2, {
      type: "sine",
      from: f,
      to: f,
      dur: d * 0.6,
      vol: 0.16 * vol
    });
  }
  var brush = (a, out, t2, vol, len = 0.09) => noiseBurst(a, out, t2, {
    dur: len,
    vol: 0.13 * vol,
    type: "highpass",
    from: 3800,
    to: 2600
  });
  function createMusic(a) {
    let timer = 0, step = 0, next = 0, scene = "menu", world = "museum", layer = 0, alarm = false, boss = false;
    const song = () => SONGS[world] || SONGS.museum;
    const stepTime = () => 60 / (song().bpm * (alarm ? 1.42 : scene === "menu" ? 0.92 : scene === "over" ? 0.8 : 1) * (boss ? 1.06 : 1)) / 3;
    function playStep(s, t2) {
      const S = song(), out = a.nodes.musicFilter, send = a.nodes.delaySend, bar2 = Math.floor(s / 12) % 4, st = s % 12, q = stepTime(), beat = st / 3, C = S.chords[bar2], N4 = S.chords[(bar2 + 1) % 4];
      if (scene === "over") {
        if (st % 3 === 0 && bar2 < 1) upright(a, out, t2, C[0] - beat * 2, q * 4, 0.8);
        if (s === 13) vibes(a, out, send, t2, C[1] + 12, q * 8, 0.7);
        return;
      }
      const line2 = [
        C[0],
        C[1] - 12,
        C[2] - 12,
        N4[0] + (bar2 % 2 ? 1 : -1)
      ];
      if (alarm) {
        if (st % 3 === 0) upright(a, out, t2, line2[beat], q * 2.6, 1);
        else if (st % 3 === 2) upright(a, out, t2, line2[Math.floor(beat)] + 12, q * 1.2, 0.55);
      } else if (layer >= 1 || boss) {
        if (st % 3 === 0) upright(a, out, t2, line2[beat], q * 2.8, 0.95);
        else if (st === 11 && bar2 % 2) upright(a, out, t2, line2[3] + 12, q, 0.45);
      } else if (st === 0 || st === 6) upright(a, out, t2, st ? C[2] - 12 : C[0], q * 5, 0.9);
      if (st % 3 === 0 || st === 5 || st === 11) brush(a, out, t2, st % 6 === 3 ? 1.15 : 0.65);
      if (st === 3 || st === 9) brush(a, out, t2, 0.7, 0.22);
      if (scene === "play" && (layer >= 2 || alarm) && (st === 3 || st === 9)) snare(a, out, t2, alarm ? 0.32 : 0.18);
      if (alarm) {
        if (st % 3 !== 1) hat(a, out, t2, st % 3 ? 0.12 : 0.24, st === 9);
        if (st === 0 || st === 6) kick(a, out, t2, 0.6);
      }
      const n = S.at.get(s % 48), round = Math.floor(s / 48) % 4;
      if (n && (scene === "menu" ? round % 2 === 0 : layer >= 1 ? round !== 3 : round % 2 === 1)) vibes(a, out, send, t2, n[0], q * n[1], scene === "menu" ? 0.75 : 0.85);
      if ((layer >= 1 || scene === "menu" || boss) && (st === 5 || st === 11 && bar2 % 2)) for (const m of C.slice(1)) tone(a, out, t2, {
        type: "triangle",
        from: midiToFreq(m),
        to: midiToFreq(m),
        dur: q * 1.6,
        vol: 0.055
      });
      if (layer >= 2 && !alarm && st === 0) tone(a, out, t2, {
        type: "sawtooth",
        from: midiToFreq(C[1]),
        to: midiToFreq(C[1]),
        dur: q * 11,
        vol: 0.03,
        attack: q * 5
      });
      if (alarm && bar2 % 2 === 0 && (st === 0 || st === 5)) for (const m of [
        C[1] + 12,
        C[3] + 12
      ]) tone(a, out, t2, {
        type: "square",
        from: midiToFreq(m),
        to: midiToFreq(m),
        dur: q * 1.4,
        vol: 0.035
      });
      if (boss && st === 0 && bar2 % 2 === 0) {
        tone(a, out, t2, {
          type: "sawtooth",
          from: midiToFreq(C[0]),
          to: midiToFreq(C[0] - 1),
          dur: q * 9,
          vol: 0.09,
          attack: 0.05
        });
      }
    }
    function schedule() {
      if (!a.ready) return;
      const now = a.ctx.currentTime;
      if (next < now - 0.25 || next > now + 1.5) next = now + 0.05;
      while (next < now + 0.13) {
        playStep(step, next);
        next += stepTime();
        step = (step + 1) % 192;
      }
      const f = a.nodes.musicFilter.frequency;
      f.setTargetAtTime(scene === "menu" ? 5200 : alarm ? 9e3 : 4200 + layer * 1600, now, 0.2);
    }
    return {
      start() {
        if (!timer) timer = setInterval(schedule, 40);
      },
      setScene(s) {
        if (s === scene) return;
        scene = s;
        alarm = false;
        if (s !== "menu") step = 0;
      },
      setWorld(w) {
        if (w !== world && SONGS[w]) {
          world = w;
          step = 0;
        }
      },
      setLayer(n) {
        layer = n;
      },
      setAlarm(v) {
        if (v !== alarm) {
          alarm = v;
          if (v) step -= step % 3;
        }
      },
      setBoss(v) {
        boss = v;
      },
      get state() {
        return {
          scene,
          world,
          layer,
          alarm,
          boss
        };
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/audio/sfx.js
  function createSfx(a) {
    const last = {}, ok = () => a.ready, out = () => a.nodes.sfx, now = () => a.ctx.currentTime;
    const limit = (k, gap) => {
      const t2 = performance.now();
      if (t2 - (last[k] || 0) < gap) return false;
      last[k] = t2;
      return true;
    };
    const T = (d, o) => tone(a, out(), now() + d, o), N4 = (d, o) => noiseBurst(a, out(), now() + d, o);
    const seq = (ms, gap, vol = 1, len = 0.3) => ms.forEach((m, i) => vibes(a, out(), null, now() + i * gap, m, len, vol));
    const PENTA = [
      72,
      74,
      77,
      79,
      81,
      84,
      86,
      89,
      91,
      93
    ];
    const S = {
      step(fast) {
        if (limit("step", 60)) N4(0, {
          dur: 0.03,
          vol: fast ? 0.05 : 0.018,
          type: "bandpass",
          from: 700,
          q: 1.2
        });
      },
      hidden() {
        if (!limit("hid", 200)) return;
        T(0, {
          type: "sine",
          from: 520,
          to: 190,
          dur: 0.16,
          vol: 0.13
        });
        N4(0, {
          dur: 0.16,
          vol: 0.05,
          type: "lowpass",
          from: 2600,
          to: 300
        });
      },
      tongue() {
        T(0, {
          type: "sine",
          from: 260,
          to: 1100,
          dur: 0.08,
          vol: 0.2
        });
        T(0.09, {
          type: "sine",
          from: 900,
          to: 240,
          dur: 0.1,
          vol: 0.12
        });
        N4(0.02, {
          dur: 0.05,
          vol: 0.07,
          type: "highpass",
          from: 2500
        });
      },
      grab(combo, big) {
        const m = PENTA[Math.min(PENTA.length - 1, combo - 1)];
        vibes(a, out(), null, now(), m, 0.3, 1.5);
        T(0.05, {
          type: "triangle",
          from: midiToFreq(m + 12),
          to: midiToFreq(m + 12),
          dur: 0.12,
          vol: 0.1
        });
        if (big) seq([
          72,
          76,
          79,
          84,
          88
        ], 0.07, 1.2, 0.5);
      },
      open() {
        T(0, {
          type: "sine",
          from: 1568,
          to: 1568,
          dur: 0.9,
          vol: 0.2
        });
        T(0.18, {
          type: "sine",
          from: 1244,
          to: 1244,
          dur: 1.1,
          vol: 0.2
        });
        N4(0.05, {
          dur: 0.35,
          vol: 0.09,
          type: "lowpass",
          from: 900,
          to: 300
        });
      },
      unseal() {
        N4(0, {
          dur: 0.25,
          vol: 0.15,
          type: "highpass",
          from: 5e3,
          to: 2500
        });
        seq([
          84,
          88,
          91
        ], 0.06, 0.8);
      },
      warn(k) {
        if (limit("warn", 190 - k * 110)) T(0, {
          type: "triangle",
          from: 430 + k * 620,
          to: 470 + k * 700,
          dur: 0.07,
          vol: 0.05 + k * 0.1
        });
      },
      notice() {
        if (limit("notice", 400)) {
          T(0, {
            type: "triangle",
            from: 320,
            to: 480,
            dur: 0.12,
            vol: 0.13
          });
        }
      },
      curious() {
        if (limit("cur", 600)) {
          T(0, {
            type: "triangle",
            from: 260,
            to: 250,
            dur: 0.12,
            vol: 0.14
          });
          T(0.13, {
            type: "triangle",
            from: 300,
            to: 430,
            dur: 0.2,
            vol: 0.14
          });
        }
      },
      alarm() {
        if (!limit("alarm", 500)) return;
        T(0, {
          type: "square",
          from: 300,
          to: 900,
          dur: 0.14,
          vol: 0.13
        });
        T(0.12, {
          type: "square",
          from: 900,
          to: 880,
          dur: 0.28,
          vol: 0.12
        });
        kick(a, out(), now(), 0.8);
        for (let i = 0; i < 5; i++) T(0.42 + i * 0.09, {
          type: "sine",
          from: 2300,
          to: 2250,
          dur: 0.06,
          vol: 0.08
        });
      },
      bark() {
        for (const d of [
          0,
          0.2
        ]) {
          T(d, {
            type: "sawtooth",
            from: 420,
            to: 170,
            dur: 0.11,
            vol: 0.22
          });
          N4(d, {
            dur: 0.08,
            vol: 0.12,
            type: "bandpass",
            from: 900,
            q: 1
          });
        }
      },
      laser() {
        if (limit("laser", 300)) for (let i = 0; i < 3; i++) T(i * 0.13, {
          type: "sawtooth",
          from: 1300,
          to: 700,
          dur: 0.12,
          vol: 0.09
        });
      },
      switchIt() {
        T(0, {
          type: "square",
          from: 180,
          to: 140,
          dur: 0.05,
          vol: 0.14
        });
        T(0.07, {
          type: "sine",
          from: 700,
          to: 180,
          dur: 0.4,
          vol: 0.13
        });
      },
      lights() {
        T(0, {
          type: "square",
          from: 120,
          to: 120,
          dur: 0.05,
          vol: 0.12
        });
        T(0.06, {
          type: "sine",
          from: 300,
          to: 760,
          dur: 0.18,
          vol: 0.09
        });
      },
      shutter(k) {
        if (limit("shut", 230)) T(0, {
          type: "sine",
          from: 900 + 900 * k,
          to: 900 + 900 * k,
          dur: 0.05,
          vol: 0.09
        });
      },
      flash() {
        N4(0, {
          dur: 0.4,
          vol: 0.24,
          type: "highpass",
          from: 1500,
          to: 6e3
        });
        T(0, {
          type: "sine",
          from: 2600,
          to: 500,
          dur: 0.3,
          vol: 0.1
        });
      },
      close() {
        T(0, {
          type: "sine",
          from: 300,
          to: 1200,
          dur: 0.35,
          vol: 0.13
        });
        seq([
          79,
          84
        ], 0.1, 1);
      },
      bump() {
        T(0, {
          type: "sine",
          from: 230,
          to: 90,
          dur: 0.18,
          vol: 0.35
        });
      },
      tail() {
        T(0, {
          type: "sine",
          from: 900,
          to: 120,
          dur: 0.22,
          vol: 0.25
        });
        for (let i = 0; i < 6; i++) T(0.3 + i * 0.12, {
          type: "triangle",
          from: 240 + i % 2 * 160,
          to: 520 - i % 2 * 180,
          dur: 0.1,
          vol: 0.13
        });
      },
      over() {
        seq([
          69,
          68,
          67,
          61
        ], 0.24, 1.1, 0.6);
        T(0, {
          type: "sine",
          from: 180,
          to: 50,
          dur: 0.8,
          vol: 0.3
        });
      },
      hurry() {
        for (let i = 0; i < 2; i++) T(i * 0.16, {
          type: "square",
          from: 1200,
          to: 1200,
          dur: 0.05,
          vol: 0.07
        });
      },
      tick() {
        T(0, {
          type: "square",
          from: 1500,
          to: 1400,
          dur: 0.025,
          vol: 0.05
        });
      },
      timeup() {
        for (let i = 0; i < 3; i++) {
          T(i * 0.42, {
            type: "sine",
            from: 392,
            to: 390,
            dur: 0.9,
            vol: 0.24
          });
          T(i * 0.42, {
            type: "sine",
            from: 1040,
            to: 1036,
            dur: 0.5,
            vol: 0.07
          });
        }
      },
      cleared(stars) {
        seq([
          72,
          76,
          79,
          84
        ].slice(0, 2 + stars), 0.08, 1.2, 0.5);
        N4(0.1, {
          dur: 0.45,
          vol: 0.06,
          type: "lowpass",
          from: 500,
          to: 1500
        });
      },
      star(i) {
        vibes(a, out(), null, now(), 79 + i * 4, 0.4, 1.5);
        T(0, {
          type: "triangle",
          from: 1600 + i * 300,
          to: 2400 + i * 300,
          dur: 0.12,
          vol: 0.06
        });
      },
      doors() {
        N4(0, {
          dur: 0.35,
          vol: 0.09,
          type: "lowpass",
          from: 300,
          to: 900
        });
        kick(a, out(), now() + 0.3, 0.45);
      },
      boss() {
        T(0, {
          type: "sawtooth",
          from: 73,
          to: 69,
          dur: 1,
          vol: 0.22,
          attack: 0.06
        });
        T(0.05, {
          type: "sawtooth",
          from: 110,
          to: 104,
          dur: 0.9,
          vol: 0.14,
          attack: 0.06
        });
        for (let i = 0; i < 5; i++) snare(a, out(), now() + 0.1 * i, 0.12 + i * 0.05);
      },
      record() {
        seq([
          72,
          76,
          79,
          84,
          88,
          91
        ], 0.08, 1.3, 0.5);
      },
      coin() {
        if (limit("coin", 45)) T(0, {
          type: "square",
          from: 1318,
          to: 1568,
          dur: 0.05,
          vol: 0.05
        });
      },
      tada() {
        seq([
          67,
          72,
          76,
          79,
          84
        ], 0.09, 1.3, 0.6);
        kick(a, out(), now() + 0.36, 0.8);
      },
      click() {
        T(0, {
          type: "triangle",
          from: 760,
          to: 520,
          dur: 0.05,
          vol: 0.14
        });
        T(0.02, {
          type: "sine",
          from: 1568,
          to: 1568,
          dur: 0.12,
          vol: 0.05
        });
      }
    };
    for (const k of Object.keys(S)) {
      const f = S[k];
      S[k] = (...x) => {
        if (ok()) f(...x);
      };
    }
    return S;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/input/input.js
  var TAP_MOVE = 11;
  var TAP_TIME = 300;
  var STICK = 46;
  function classifyPress(dist2, ms) {
    return dist2 > TAP_MOVE ? "drag" : ms <= TAP_TIME ? "tap" : "hold";
  }
  function stickOf(x0, y0, x, y) {
    let dx = x - x0, dy = y - y0;
    const d = Math.hypot(dx, dy);
    if (d > STICK) {
      x0 = x - dx / d * STICK;
      y0 = y - dy / d * STICK;
      dx = x - x0;
      dy = y - y0;
    }
    return {
      mx: dx / STICK,
      my: dy / STICK,
      x0,
      y0
    };
  }
  function roleOf(mode, x, w) {
    if (mode === "moveLeft") return x < w / 2 ? "move" : "tongue";
    if (mode === "moveRight") return x >= w / 2 ? "move" : "tongue";
    return "any";
  }
  function createInput(el, cb) {
    const touches = /* @__PURE__ */ new Map(), keys = /* @__PURE__ */ new Set();
    let stick = null;
    const local = (e) => {
      const r = el.getBoundingClientRect();
      return {
        x: e.clientX - r.left,
        y: e.clientY - r.top,
        w: r.width
      };
    };
    const show = () => cb.onStick?.(stick && stick.on ? stick : null);
    el.addEventListener("pointerdown", (e) => {
      cb.onAnyPress?.();
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const p = local(e);
      let role = roleOf(e.pointerType === "mouse" ? "anywhere" : cb.mode(), p.x, p.w);
      if (role === "tongue" || role === "any" && stick && stick.id !== e.pointerId) {
        cb.onTongue();
        role = "tongue";
      }
      touches.set(e.pointerId, {
        sx: p.x,
        sy: p.y,
        t0: performance.now(),
        dist: 0,
        role
      });
      if (role !== "tongue" && !stick) stick = {
        id: e.pointerId,
        x0: p.x,
        y0: p.y,
        x: p.x,
        y: p.y,
        mx: 0,
        my: 0,
        on: role === "move"
      };
      show();
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
      }
    });
    el.addEventListener("pointermove", (e) => {
      const t2 = touches.get(e.pointerId);
      if (!t2) return;
      const p = local(e);
      t2.dist = Math.max(t2.dist, Math.hypot(p.x - t2.sx, p.y - t2.sy));
      if (!stick || stick.id !== e.pointerId) return;
      Object.assign(stick, stickOf(stick.x0, stick.y0, p.x, p.y), {
        x: p.x,
        y: p.y
      });
      if (t2.dist > 5) stick.on = true;
      show();
    });
    const end = (e, cancelled) => {
      const t2 = touches.get(e.pointerId);
      if (!t2) return;
      touches.delete(e.pointerId);
      if (stick && stick.id === e.pointerId) {
        stick = null;
        show();
      }
      if (!cancelled && t2.role === "any" && classifyPress(t2.dist, performance.now() - t2.t0) === "tap") cb.onTongue();
    };
    el.addEventListener("pointerup", (e) => end(e, false));
    el.addEventListener("pointercancel", (e) => end(e, true));
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    const MOVE = {
      arrowleft: "l",
      a: "l",
      arrowright: "r",
      d: "r",
      arrowup: "u",
      w: "u",
      arrowdown: "d",
      s: "d",
      shift: "slow"
    };
    window.addEventListener("keydown", (e) => {
      cb.onAnyPress?.();
      const k = e.key.toLowerCase();
      if (k === "escape" || k === "p") {
        if (!e.repeat) cb.onPause();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (MOVE[k]) {
        keys.add(MOVE[k]);
        if (k !== "shift") e.preventDefault();
        return;
      }
      if (k === " ") {
        if (!e.repeat) cb.onSpace();
        e.preventDefault();
      } else if (k === "enter") {
        if (!e.repeat) cb.onEnter();
        e.preventDefault();
      } else if (k === "r") {
        if (!e.repeat) cb.onRestart();
      }
    });
    window.addEventListener("keyup", (e) => {
      const m = MOVE[e.key.toLowerCase()];
      if (m) keys.delete(m);
    });
    const reset = () => {
      touches.clear();
      keys.clear();
      stick = null;
      show();
    };
    window.addEventListener("blur", reset);
    return {
      // direction on the screen, length 0–1
      read() {
        let x = (keys.has("r") ? 1 : 0) - (keys.has("l") ? 1 : 0), y = (keys.has("d") ? 1 : 0) - (keys.has("u") ? 1 : 0);
        if (x || y) {
          const l = Math.hypot(x, y), m = keys.has("slow") ? 0.45 : 1;
          return {
            mx: x / l * m,
            my: y / l * m
          };
        }
        return stick ? {
          mx: stick.mx,
          my: stick.my
        } : {
          mx: 0,
          my: 0
        };
      },
      reset
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/ui/icons.js
  var I = (body2, vb = "0 0 24 24") => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body2}</svg>`;
  var F = 'fill="currentColor" stroke="none"';
  var ICONS = {
    gear: I(`<path ${F} fill-rule="evenodd" d="M10.3 1.8h3.4l.5 2.7 1.9.8 2.3-1.6 2.4 2.4-1.6 2.3.8 1.9 2.7.5v3.4l-2.7.5-.8 1.9 1.6 2.3-2.4 2.4-2.3-1.6-1.9.8-.5 2.7h-3.4l-.5-2.7-1.9-.8-2.3 1.6-2.4-2.4 1.6-2.3-.8-1.9-2.7-.5v-3.4l2.7-.5.8-1.9-1.6-2.3 2.4-2.4 2.3 1.6 1.9-.8zM12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z"/>`),
    pause: I(`<rect x="6" y="4.5" width="4.2" height="15" rx="1.4" ${F}/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.4" ${F}/>`),
    play: I(`<path ${F} d="M7 4.2v15.6c0 .9 1 1.4 1.7.9l11-7.8c.6-.4.6-1.4 0-1.8l-11-7.8C8 2.8 7 3.3 7 4.2z"/>`),
    up: I(`<path ${F} d="M12 3.2 21 15h-5.4v5.8H8.4V15H3z"/>`),
    back: I('<path d="M14.5 5 7.5 12l7 7"/>'),
    again: I('<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M7.2 2.6v4.6h4.6"/>'),
    home: I(`<path ${F} d="M12 3 2.5 11.4h2.7V20a1 1 0 0 0 1 1h4v-5.6h3.6V21h4a1 1 0 0 0 1-1v-8.6h2.7z"/>`),
    clock: I('<circle cx="12" cy="12" r="8.8"/><path d="M12 6.8V12l3.6 2.4"/>'),
    eye: I(`<path d="M2 12s3.7-6.6 10-6.6S22 12 22 12s-3.7 6.6-10 6.6S2 12 2 12z"/><circle cx="12" cy="12" r="3" ${F}/>`),
    eyeOff: I('<path d="M2 12s3.7-6.6 10-6.6S22 12 22 12s-3.7 6.6-10 6.6S2 12 2 12z"/><path d="M4 20 20 4"/>'),
    bag: I(`<path ${F} d="M8.6 7.6h6.8l1.7-4.3-2.9 1L12 2.6l-2.2 1.7-2.9-1zM8.2 9h7.6c2.6 2 4.7 5.2 4.7 8 0 3-2.6 4.4-8.5 4.4S3.500 20 3.500 17c0-2.800 2.100-6 4.700-8z"/>`),
    tail: I('<path stroke-width="3" d="M3 20c7 .4 14-1.800 15.600-7.600C20 7 15.600 3.200 11.800 5c-3.400 1.700-2.700 6.600.7 6.700 2 0 2.800-1.900 1.600-2.900"/>'),
    star: I(`<path ${F} d="m12 1.800 3.100 6.700 7.300.9-5.400 5 1.400 7.200L12 18l-6.400 3.600L7 14.400l-5.400-5 7.300-.9z"/>`),
    tongue: I('<path stroke-width="3.400" d="M3 18c5 0 6.500-3.600 9.300-7.200"/><circle cx="16" cy="7.400" r="4.200" fill="currentColor" stroke="none"/>'),
    hand: I(`<path ${F} d="M9 11V4.200a1.700 1.700 0 0 1 3.400 0V10l5.800 1.200c1.300.3 2 1.300 1.900 2.600l-.5 4.700c-.2 1.700-1.400 2.900-3.100 2.900h-4.600c-1.200 0-2.200-.5-2.900-1.500L4.300 14c-.6-.9-.4-1.900.4-2.400.7-.5 1.700-.4 2.300.3z"/>`),
    cam: I(`<rect x="2.500" y="7" width="13" height="10" rx="2" ${F}/><path ${F} d="m16.500 11 5-3v8l-5-3z"/>`),
    laser: I('<path d="M3 4v16M21 4v16"/><path d="M3 12h18" stroke-dasharray="2.500 3.500"/>'),
    dog: I(`<path ${F} d="M4 9 3 4l4 2.500h7L18 4v5l3 3-1 3h-5l-1 5H7l-1-6z"/>`),
    bulb: I(`<path ${F} d="M12 2a7 7 0 0 0-4 12.700V17h8v-2.300A7 7 0 0 0 12 2zM8.500 18.500h7V20l-2 2h-3l-2-2z"/>`),
    mirror: I('<ellipse cx="12" cy="10" rx="6.500" ry="8"/><path d="M12 18v4M8 22h8M9.500 10.500l4-5"/>'),
    pattern: I(`<path d="M3 3h18v18H3z"/><path ${F} d="M3 3h9L3 12zM21 21h-9l9-9zM12 12l4.500-4.500V12H21l-9 9v-4.500H7.500z"/>`),
    boss: I(`<path ${F} d="M7 3h10v8H7zM4 11h16v2.600H4zM12 15.500c1.500-1.300 3.600-1.500 5-.5s2.600 1.200 3.500.4c-.4 2.800-2.200 4.600-4.500 4.600-1.900 0-3.200-1-4-2.500-.8 1.500-2.100 2.500-4 2.500-2.300 0-4.100-1.800-4.500-4.600.9.800 2.100.600 3.500-.4s3.500-.8 5 .5z"/>`),
    flash: I(`<path ${F} d="M8 5.500 9.600 3h4.800L16 5.500h4A1.500 1.500 0 0 1 21.500 7v11a1.500 1.500 0 0 1-1.500 1.500H4A1.500 1.500 0 0 1 2.500 18V7A1.500 1.500 0 0 1 4 5.500zM12 8a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9z"/>`),
    double: I('<path d="M9 4H4v16h5M15 4h5v16h-5M4 12h16"/>'),
    lantern: I(`<path d="M8.500 7a3.500 3.500 0 0 1 7 0"/><path ${F} d="M7 8h10l1.500 11h-13zM6 20h12v2H6z"/>`),
    flag: I(`<path d="M6 3v18"/><path ${F} d="M7 4h12l-3 4 3 4H7z"/>`),
    calendar: I(`<path ${F} fill-rule="evenodd" d="M4 5h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm8 5-1.200 2.600-2.800.3 2.100 1.900-.6 2.800 2.500-1.400 2.500 1.400-.6-2.800 2.100-1.900-2.800-.3z"/><path d="M8 2.800v3.400M16 2.800v3.400"/>`),
    safe: I(`<path ${F} fill-rule="evenodd" d="M4 3h16a1.500 1.500 0 0 1 1.500 1.500v14A1.500 1.500 0 0 1 20 20v1.500h-3V20H7v1.500H4V20a1.500 1.500 0 0 1-1.500-1.500v-14A1.500 1.500 0 0 1 4 3zm8 3.500a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/><circle cx="12" cy="11.500" r="2" ${F}/><path d="M12 7.800v7.400M8.300 11.500h7.400" stroke-width="1.300"/>`),
    chest: I(`<path ${F} d="M3 11V8.500A4.500 4.500 0 0 1 7.500 4h9A4.500 4.500 0 0 1 21 8.500V11h-7V9.500h-4V11zM3 12.500h7V15h4v-2.500h7V20H3z"/>`),
    hanger: I('<path d="M12 9V7.600c1.700-.3 2.600-1.300 2.600-2.600a2.600 2.600 0 0 0-5.200 0"/><path d="M12 9 2.500 16.500c-.8.700-.4 2 .7 2h17.600c1.100 0 1.500-1.300.7-2z"/>'),
    museum: I(`<path ${F} d="M12 2 2 7.500V9h20V7.500zM4 10.500h3V18H4zM10.500 10.500h3V18h-3zM17 10.500h3V18h-3zM2 19.500h20V22H2z"/>`),
    tasks: I('<path d="M4 6l1.600 1.600L8.500 4.500M4 13l1.600 1.600 2.900-3.100M4 20l1.600 1.600 2.900-3.100M12 6h8.500M12 13h8.500M12 20h8.500"/>'),
    trophy: I(`<path ${F} d="M7 3h10v7a5 5 0 0 1-10 0zM10.800 15h2.400v3h-2.400zM7.500 18.500h9V21h-9z"/><path d="M7 5H3.500c0 3.500 1.200 5.500 3.800 6M17 5h3.500c0 3.500-1.200 5.500-3.800 6"/>`),
    coin: I(`<circle cx="12" cy="12" r="9.200" ${F}/><path stroke="#7a4a08" d="M12 7.200 15.500 12 12 16.800 8.500 12z"/>`),
    ad: I('<rect x="2.500" y="5" width="19" height="14" rx="3"/><path fill="currentColor" stroke="none" d="M10 9v6l5.500-3z"/>'),
    lock: I(`<rect x="5" y="10.500" width="14" height="10.500" rx="2" ${F}/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3"/>`),
    check: I('<path stroke-width="3.400" d="m4.500 12.800 5 5L19.500 6.500"/>')
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/ui/logo.js
  var L = {
    C: "M40 10H18Q6 10 6 24V56Q6 70 18 70H40",
    H: "M8 10V70M42 10V70M8 40H42",
    A: "M4 70 25 10 46 70M13 46H37",
    M: "M6 70V10L29 48 52 10V70",
    E: "M42 10H8V70H42M8 40H34",
    L: "M8 10V70H42",
    T: "M2 10H46M24 10V70"
  };
  var W2 = {
    C: 48,
    H: 50,
    A: 50,
    M: 58,
    E: 48,
    L: 46,
    T: 48,
    O: 66
  };
  function logoSvg(cls = "") {
    let x = 0, out = "";
    const word = (str, y, x0) => {
      x = x0;
      for (const ch of str) {
        if (ch === "O") out += `<g transform="translate(${x + 33} ${y + 40})"><circle r="32" class="eye-lid"/><circle r="24" class="eye-white"/><g class="eye-pupil p${x % 2}"><circle cx="8" r="11.500"/><circle cx="12" cy="-4" r="3.500" fill="#fff"/></g></g>`;
        else out += `<g transform="translate(${x} ${y})"><path d="${L[ch]}" class="l-back"/><path d="${L[ch]}" class="l-front"/><path d="${L[ch]}" class="l-line"/></g>`;
        x += W2[ch];
      }
    };
    word("CHAME", 0, 8);
    word("LOOT", 84, 24);
    return `<svg class="logo-svg ${cls}" viewBox="0 -4 276 164" role="img" aria-label="CHAMELOOT">${out}</svg>`;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/ui/screens.js
  function dialSvg(best, marks = []) {
    const top = Math.max(10, Math.ceil((best + 1) / 10) * 10, ...marks.map((m) => Math.ceil(m.n / 10) * 10)), a = (n) => Math.PI * (1 - Math.min(1, n / top)), P = (n, r) => [
      150 + Math.cos(a(n)) * r,
      132 - Math.sin(a(n)) * r
    ].map((v) => v.toFixed(1));
    let s = "";
    for (let i = 0; i <= 10; i++) {
      const n = top / 10 * i, [x0, y0] = P(n, 108), [x1, y1] = P(n, i % 5 ? 100 : 94);
      s += `<path d="M${x0} ${y0}L${x1} ${y1}" class="tick"/>`;
      if (i % 5 === 0 || top <= 10 ? i % 2 === 0 || i === 5 : false) {
        const [x, y] = P(n, 80);
        s += `<text x="${x}" y="${y}" class="num">${n || "E"}</text>`;
      } else if (top > 10 && i % 2 === 0) {
        const [x, y] = P(n, 80);
        s += `<text x="${x}" y="${y}" class="num">${n || "E"}</text>`;
      }
    }
    for (const m of marks) {
      const [x, y] = P(m.n, 114);
      s += `<g transform="translate(${x} ${y})" class="mark ${m.cls}"><circle r="9"/><path d="M-4 1.500 0-4.500 4 1.500 0 4.500z"/></g>`;
    }
    const deg = 180 - a(best) * 180 / Math.PI;
    return `<svg class="dial" viewBox="24 6 252 138" aria-hidden="true"><path d="M30 132a120 120 0 0 1 240 0z" class="d-out"/><path d="M40 132a110 110 0 0 1 220 0z" class="d-in"/>${s}<g class="needle" style="--to:${deg}deg"><path d="M150 127 64 132l86 5z"/></g><circle cx="150" cy="132" r="11" class="hub"/></svg>`;
  }
  function createScreens(app, cb) {
    const host = app.querySelector(".screens");
    let current2 = null, backTo = null;
    function show(name, html, cls = "") {
      host.innerHTML = "";
      const el = document.createElement("section");
      el.className = `screen ${name} ${cls}`;
      el.innerHTML = html;
      host.appendChild(el);
      current2 = name;
      el.addEventListener("pointerdown", (e) => e.stopPropagation());
      el.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (b && !b.disabled) cb.onClick?.();
      });
      return el;
    }
    const on = (el, sel, fn) => el.querySelectorAll(sel).forEach((b) => b.addEventListener("click", () => fn(b)));
    const S = {
      get current() {
        return current2;
      },
      host,
      show,
      on,
      hide() {
        host.innerHTML = "";
        current2 = null;
      },
      primary: () => host.querySelector(".primary-action"),
      refresh() {
        if (current2 === "title") cb.showTitle();
      },
      title(i) {
        const el = show("title", `
        <div class="t-head">${dialSvg(i.best, i.marks || [])}<div class="t-logo">${logoSvg()}</div><div class="t-best">${i.best > 0 ? t("title.floor", {
          n: i.best
        }) : t("title.first")}</div></div>
        ${i.top || ""}<button class="round settings-btn" aria-label="${t("settings")}">${ICONS.gear}</button>
        <div class="t-panel">
          ${i.menu || ""}${i.starts.length > 1 ? `<button class="start-btn"><span>${t("title.start", {
          n: i.start
        })}</span></button>` : ""}
          <div class="t-main"><button class="go primary-action"><i>${ICONS.up}</i><span>${t("title.play")}</span></button>${i.daily || ""}</div>
          ${i.keys ? `<div class="keys">${t("keys")}</div>` : ""}
        </div>`);
        on(el, ".go", () => cb.onPlay());
        on(el, ".settings-btn", () => S.settings("title"));
        on(el, ".start-btn", () => cb.onStartFloor());
        i.bind?.(el, on);
      },
      pause() {
        const el = show("pause", `<div class="panel small"><h2>${t("pause")}</h2><button class="btn big primary-action resume">${ICONS.play}<span>${t("resume")}</span></button><button class="btn again">${ICONS.again}<span>${t("restart")}</span></button><button class="btn set">${ICONS.gear}<span>${t("settings")}</span></button><button class="btn menu">${ICONS.home}<span>${t("menu")}</span></button></div>`);
        on(el, ".resume", () => cb.onResume());
        on(el, ".again", () => cb.onRestart());
        on(el, ".set", () => S.settings("pause"));
        on(el, ".menu", () => cb.onMenu());
      },
      settings(from = backTo || "title") {
        backTo = from;
        const s = cb.getSettings(), seg = (key, opts) => `<div class="seg" data-key="${key}">${opts.map(([v, l]) => `<button data-v="${v}" class="${String(s[key]) === String(v) ? "on" : ""}">${l}</button>`).join("")}</div>`;
        const row = (label, html) => `<div class="set-row"><label>${label}</label>${html}</div>`, sw = (key) => seg(key, [
          [
            true,
            t("on")
          ],
          [
            false,
            t("off")
          ]
        ]), range = (key) => `<input type="range" min="0" max="1" step="0.05" value="${s[key]}" data-range="${key}" aria-label="${t("set." + key)}">`;
        const el = show("settings", `<div class="panel"><h2>${t("settings")}</h2><div class="scroll">
        ${row(t("set.music"), range("music"))}${row(t("set.sfx"), range("sfx"))}
        ${row(t("set.controls"), seg("controls", [
          [
            "anywhere",
            t("set.anywhere")
          ],
          [
            "moveLeft",
            t("set.moveLeft")
          ],
          [
            "moveRight",
            t("set.moveRight")
          ]
        ]))}
        ${row(t("set.auto"), sw("autoTongue"))}${cb.canVibrate() ? row(t("set.haptics"), sw("haptics")) : ""}${row(t("set.shake"), sw("shake"))}
        ${row(t("set.lang"), seg("lang", [
          [
            "auto",
            t("lang.auto")
          ],
          ...availableLanguages.map((l) => [
            l,
            t("lang." + l)
          ])
        ]))}
        ${row(t("set.quality"), seg("quality", [
          "auto",
          "high",
          "medium",
          "low"
        ].map((q) => [
          q,
          t("q." + q)
        ])))}
        ${cb.debugAvailable() ? row(t("set.debug"), sw("debug")) : ""}</div></div><button class="btn back primary-action">${ICONS.back}<span>${t("back")}</span></button>`);
        el.querySelectorAll("[data-range]").forEach((r) => r.addEventListener("input", () => cb.onSetting(r.dataset.range, Number(r.value))));
        on(el, ".seg button", (b) => {
          const key = b.parentNode.dataset.key, v = b.dataset.v === "true" ? true : b.dataset.v === "false" ? false : b.dataset.v;
          cb.onSetting(key, v);
          if (key === "lang") S.settings(from);
          else [
            ...b.parentNode.children
          ].forEach((x) => x.classList.toggle("on", x === b));
        });
        on(el, ".back", () => {
          if (from === "pause") S.pause();
          else cb.showTitle();
        });
      },
      // r: { floor, loot, stars, best, newBest, by, at, tip, rewards … }
      over(r) {
        const h = r.daily ? r.done ? "over.hd" : "over.h1" : r.newBest ? "over.hr" : r.floors < 1 ? "over.h0" : r.floors < 5 ? "over.h1" : r.floors < 10 ? "over.h2" : r.floors < 20 ? "over.h3" : "over.h4";
        const el = show("over", `
        <div class="paper"><div class="p-head"><small>${t("over.extra")}</small><b>${t("over.paper")}</b><small>\u2116 ${r.no}</small></div>
          <h2>${r.headline || t(h)}</h2><div class="p-body"><div class="p-pic"><canvas class="p-photo" width="320" height="220"></canvas>${r.newBest ? `<div class="stamp">${t("msg.record")}</div>` : ""}</div>
          <div class="p-facts">${r.daily ? `<div class="p-big"><b class="long">${formatNumber(r.loot)}</b><small>${t("over.loot")}</small></div><div><b>${r.floors}/5</b><small>${t("over.floors")}</small></div>` : `<div class="p-big"><b>${r.floor}</b><small>${t("over.floors")}</small></div><div><b>${formatNumber(r.loot)}</b><small>${t("over.loot")}</small></div>`}<div><b>${r.stars}</b><small>${t("over.stars")}</small></div></div></div>
          <p class="p-sub">${r.sub || (r.done ? t("over.done") : t("over.by." + r.by, {
          n: r.at
        }))}</p>${r.newBest && !r.bestText ? "" : `<p class="p-best">${r.bestText || t("over.best", {
          n: r.best
        })}${r.tip ? " \xB7 " + r.tip : ""}</p>`}</div>
        ${r.extra || ""}
        <div class="o-foot"><button class="btn icon menu" aria-label="${t("menu")}">${ICONS.home}</button><button class="btn big again primary-action">${ICONS.again}<span>${t("over.again")}</span></button></div>`);
        cb.drawPhoto(el.querySelector(".p-photo"), r);
        on(el, ".again", () => cb.onAgain());
        on(el, ".menu", () => cb.onMenu());
        r.bind?.(el, on);
        return el;
      }
    };
    return S;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/meta/progression.js
  var pad = (n) => String(n).padStart(2, "0");
  var dayKey = (d = /* @__PURE__ */ new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  var daysBetween = (a, b) => Math.round((Date.parse(b + "T12:00:00") - Date.parse(a + "T12:00:00")) / 864e5);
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
  var coinsForRun = (r) => Math.round(r.floors * META.coinsPerFloor + r.stars * META.coinsPerStar + (r.bosses || 0) * META.coinsPerBoss + (r.newPieces || []).length * META.coinsPerPiece);
  var xpForRun = (r) => r.floors * META.xpPerFloor + r.stars * META.xpPerStar;
  function addXp(save, xp) {
    const before = levelOf(save.xp);
    save.xp += Math.max(0, Math.round(xp));
    const after = levelOf(save.xp), unlocked = [];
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
  function medalFor(floors, stars) {
    if (!(floors >= 10)) return 0;
    const s = stars * 10 / floors;
    return s >= META.medalStars[1] ? 3 : s >= META.medalStars[0] ? 2 : 1;
  }
  var TASKS = [
    {
      id: "floors",
      base: 10,
      per: 0.9,
      coins: 55,
      xp: 60
    },
    {
      id: "loot",
      base: 25,
      per: 2,
      coins: 50,
      xp: 50
    },
    {
      id: "unseen",
      base: 4,
      per: 0.4,
      coins: 55,
      xp: 60
    },
    {
      id: "fast",
      base: 6,
      per: 0.5,
      coins: 50,
      xp: 50
    },
    {
      id: "perfect",
      base: 1,
      per: 0.2,
      coins: 65,
      xp: 70,
      from: 3
    },
    {
      id: "close",
      base: 2,
      per: 0.1,
      coins: 55,
      xp: 60,
      from: 3
    },
    {
      id: "boss",
      base: 1,
      per: 0.08,
      coins: 65,
      xp: 70,
      from: 5
    },
    {
      id: "runs",
      base: 3,
      per: 0,
      coins: 40,
      xp: 50
    },
    {
      id: "hides",
      base: 15,
      per: 1.2,
      coins: 40,
      xp: 50
    }
  ];
  var TASK_IDS = TASKS.map((m) => m.id);
  var hashStr = (str) => {
    let h = 7;
    for (const ch of str) h = h * 31 + ch.charCodeAt(0) >>> 0;
    return h;
  };
  function ensureTasks(save, today = dayKey()) {
    if (save.tasks.date === today && save.tasks.list.length) return false;
    const best = save.best.floor, pool = TASKS.filter((m) => best >= (m.from || 0)), list = [];
    let s = hashStr(today) || 1;
    while (list.length < 3 && pool.length) {
      s = Math.imul(s, 1103515245) + 12345 >>> 0;
      const m = pool.splice((s >>> 8) % pool.length, 1)[0];
      list.push({
        id: m.id,
        target: Math.max(1, Math.round(m.base + m.per * Math.min(40, best))),
        progress: 0,
        coins: m.coins,
        xp: m.xp,
        done: false
      });
    }
    save.tasks = {
      date: today,
      list
    };
    return true;
  }
  var countsOf = (r) => ({
    floors: r.floors,
    loot: r.grabs || 0,
    unseen: r.unseen || 0,
    fast: r.fast || 0,
    perfect: r.perfect || 0,
    close: r.close || 0,
    boss: r.bosses || 0,
    runs: 1,
    hides: r.hides || 0
  });
  function advanceTasks(save, counts) {
    const done = [];
    for (const m of save.tasks.list) {
      if (m.done) continue;
      m.progress = Math.min(m.target, m.progress + (counts[m.id] || 0));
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
    const gap = s.last ? daysBetween(s.last, today) : 1;
    if (gap <= 0) return null;
    s.count = gap === 1 ? s.count + 1 : 1;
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
  var medals = (s, m) => Object.values(s.medals).filter((v) => v >= m).length;
  var ACHIEVEMENTS = [
    {
      id: "floor5",
      xp: 60,
      test: (s) => s.best.floor >= 5
    },
    {
      id: "floor10",
      xp: 120,
      test: (s) => s.best.floor >= 10
    },
    {
      id: "floor20",
      xp: 250,
      test: (s) => s.best.floor >= 20
    },
    {
      id: "floor30",
      xp: 400,
      test: (s) => s.best.floor >= 30
    },
    {
      id: "floor50",
      xp: 900,
      test: (s) => s.best.floor >= 50
    },
    {
      id: "loot500",
      xp: 120,
      test: (s) => s.stats.grabs >= 500
    },
    {
      id: "loot5000",
      xp: 400,
      test: (s) => s.stats.grabs >= 5e3
    },
    {
      id: "perfect10",
      xp: 150,
      test: (s) => s.stats.perfect >= 10
    },
    {
      id: "perfect100",
      xp: 500,
      test: (s) => s.stats.perfect >= 100
    },
    {
      id: "close25",
      xp: 150,
      test: (s) => s.stats.close >= 25
    },
    {
      id: "boss10",
      xp: 200,
      test: (s) => s.stats.bosses >= 10
    },
    {
      id: "gold1",
      xp: 200,
      test: (s) => medals(s, 3) >= 1
    },
    {
      id: "medals5",
      xp: 700,
      test: (s) => medals(s, 1) >= WORLDS.length
    },
    {
      id: "hall1",
      xp: 150,
      test: (s) => WORLDS.some((_, w) => [
        0,
        1,
        2,
        3,
        4,
        5
      ].every((k) => s.pieces.includes(w * 6 + k)))
    },
    {
      id: "museum",
      xp: 900,
      test: (s) => s.pieces.length >= 30
    },
    {
      id: "style20",
      xp: 200,
      test: (s) => s.cosmetics.owned.length >= 20
    },
    {
      id: "styleAll",
      xp: 900,
      test: (s) => s.cosmetics.owned.length >= ITEMS.length
    },
    {
      id: "streak7",
      xp: 200,
      test: (s) => s.streak.best >= 7
    }
  ];
  function checkAchievements(save, today = dayKey()) {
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
    const C = META.chest, item2 = save.chest.opened <= C.sure || rnd() < C.chance ? randomUnowned(save.cosmetics, rnd) : null, coins = (C.coins + C.perFloor * save.best.floor) * (item2 ? 1 : C.more);
    save.coins += coins;
    if (item2) grant(save.cosmetics, item2);
    return {
      coins,
      item: item2,
      level: addXp(save, META.chest.xp),
      xp: META.chest.xp
    };
  }
  function applyRun(save, r, today = dayKey()) {
    const coins = coinsForRun(r);
    save.coins += coins;
    const won = [];
    if (!r.daily) (r.worldFloors || []).forEach((n, w) => {
      const m = medalFor(n, r.worldStars[w]);
      if (m > (save.medals[w] || 0)) {
        save.medals[w] = m;
        won.push({
          world: w,
          medal: m
        });
      }
    });
    const chest = save.counters.runs > 0 && save.counters.runs % META.chestEvery === 0;
    if (chest) save.chest.pending++;
    ensureTasks(save, today);
    const parts = [
      addXp(save, xpForRun(r))
    ], tasks = advanceTasks(save, countsOf(r)), txp = tasks.reduce((a, m) => a + m.xp, 0);
    if (txp) parts.push(addXp(save, txp));
    const ach = checkAchievements(save, today), axp = ach.reduce((a, x) => a + x.xp, 0);
    if (axp) parts.push(addXp(save, axp));
    return {
      coins,
      xp: xpForRun(r) + txp + axp,
      medals: won,
      tasks,
      achievements: ach,
      chest,
      unlocked: parts.flatMap((p) => p.unlocked),
      levelBefore: parts[0].before,
      levelAfter: levelOf(save.xp)
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/render/poses.js
  var TAU5 = Math.PI * 2;
  function drawPose(c, look, t2, opt = {}) {
    const pose = look.pose || "std", o = {
      look,
      t: t2,
      eye: Math.sin(t2 * 0.9) * 2,
      blink: t2 % 3.1 < 0.12,
      ...opt
    };
    c.save();
    if (pose === "stars") for (let i = 0; i < 9; i++) {
      const u = (t2 * 0.6 + i / 9) % 1, a = i * 2.4;
      c.globalAlpha = 1 - u;
      sparkle(c, Math.cos(a) * (0.6 + u * 1.5), -0.35 + Math.sin(a) * (0.5 + u * 1.2), 0.24 * (1 - u * 0.4), i % 3 ? GOLD_LIGHT : i % 2 ? PINK : TURQ);
    }
    c.globalAlpha = 1;
    if (pose === "sway") {
      for (let i = 0; i < 3; i++) {
        c.fillStyle = [
          PINK,
          TURQ,
          GOLD
        ][i];
        c.globalAlpha = 0.24;
        const a = Math.sin(t2 * 2 + i * 2) * 0.5;
        c.beginPath();
        c.moveTo(-1 + i, -1.9);
        c.lineTo(-1 + i + a - 0.5, 1.1);
        c.lineTo(-1 + i + a + 0.5, 1.1);
        c.fill();
      }
      c.globalAlpha = 1;
    }
    c.save();
    if (pose === "hop") {
      const h = Math.abs(Math.sin(t2 * 5));
      c.translate(0, -h * 0.4);
      c.scale(1 - h * 0.03, 1 + (0.5 - h) * -0.06);
    } else if (pose === "sway") c.rotate(Math.sin(t2 * 4) * 0.1);
    else if (pose === "spin") {
      const u = t2 * 0.55 % 1, k = Math.min(1, u * 2.2), e = k * k * (3 - 2 * k);
      c.translate(0.2, -0.2 - Math.sin(k * Math.PI) * 0.35);
      c.rotate(-TAU5 * e);
      c.translate(-0.2, 0.2);
    } else if (pose === "nap") {
      o.blink = true;
      c.translate(0, 0.05);
      c.scale(1, 1 + Math.sin(t2 * 2) * 0.025);
    }
    drawHero(c, o);
    c.restore();
    if (pose === "nap") for (let i = 0; i < 3; i++) {
      const u = (t2 * 0.4 + i / 3) % 1;
      c.globalAlpha = Math.sin(u * Math.PI);
      c.fillStyle = "#dcd4ff";
      c.font = `700 ${0.3 + u * 0.25}px Fredoka, sans-serif`;
      c.fillText("z", 1.2 + u * 0.45, -1.1 - u * 0.75);
    }
    c.globalAlpha = 1;
    if (pose === "juggle") for (let i = 0; i < 3; i++) {
      const u = (t2 * 0.7 + i / 3) % 1;
      c.save();
      c.translate(0.1 + u * 1.75, -1 - Math.sin(u * Math.PI) * 0.85);
      c.scale(1.5, 1.5);
      drawLoot(c, [
        "gem",
        "ring",
        "crown"
      ][i], t2);
      c.restore();
    }
    c.restore();
  }
  function drawItem(c, it, t2 = 0) {
    c.save();
    switch (it.slot) {
      case "skin":
      case "nation":
        c.rotate(-0.6);
        c.translate(0.1, 0);
        c.scale(1.12, 1.12);
        drawLutz(c, {
          skin: it.slot === "skin" ? it.key : "leaf",
          nation: it.slot === "nation" && it.key !== "none" ? it.key : null,
          mask: "std",
          t: t2,
          eyes: [
            0.4,
            -0.4
          ]
        });
        break;
      case "hat":
        if (it.key === "none") none(c);
        else {
          c.translate(0, it.key === "astronaut" ? 0 : 0.42);
          const k = {
            astronaut: 2.3,
            tophat: 3,
            pirate: 2.9,
            halo: 3.6
          }[it.key] || 3.6;
          if (it.key === "halo") c.translate(0, 0.5);
          c.scale(k, k);
          drawHat(c, it.key, t2);
        }
        break;
      case "mask":
        if (it.key === "none") none(c);
        else {
          const col = {
            std: "#1a1230",
            red: "#c8203c",
            gold: GOLD,
            pink: PINK
          }[it.key];
          c.fillStyle = col;
          c.strokeStyle = "rgba(255,255,255,0.5)";
          c.lineWidth = 0.05;
          c.beginPath();
          c.moveTo(-0.85, -0.25);
          c.quadraticCurveTo(0, -0.55, 0.85, -0.25);
          c.quadraticCurveTo(0.75, 0.4, 0.3, 0.35);
          c.quadraticCurveTo(0, 0.1, -0.3, 0.35);
          c.quadraticCurveTo(-0.75, 0.4, -0.85, -0.25);
          c.fill();
          c.stroke();
          for (const s of [
            -1,
            1
          ]) E(c, s * 0.4, 0, 0.2, 0.14, "#fff");
          for (const s of [
            -1,
            1
          ]) E(c, s * 0.4 + 0.05, 0, 0.08, 0.1, "#160a34");
        }
        break;
      case "tongue": {
        const [a, b] = TONGUES[it.key];
        for (const [w, col] of [
          [
            0.4,
            b
          ],
          [
            0.28,
            it.key === "rainbow" ? null : a
          ]
        ]) {
          if (!col) {
            RAINBOW.forEach((q, i) => {
              c.strokeStyle = q;
              c.lineWidth = 0.28;
              c.lineCap = "butt";
              c.beginPath();
              c.arc(-0.55, -0.6, 1.2, 1.5 - i * 0.24, 1.24 - i * 0.24, true);
              c.stroke();
            });
            continue;
          }
          c.strokeStyle = col;
          c.lineWidth = w;
          c.lineCap = "round";
          c.beginPath();
          c.arc(-0.55, -0.6, 1.2, 1.5, 0.05, true);
          c.stroke();
        }
        E(c, 0.65, -0.5, 0.3, 0.26, b);
        E(c, 0.65, -0.52, 0.23, 0.19, a);
        E(c, 0.58, -0.6, 0.07, 0.05, "#fff");
        break;
      }
      default:
        c.translate(-0.06, 0.12);
        c.scale(0.52, 0.52);
        drawPose(c, {
          skin: "leaf",
          mask: "std",
          hat: "none",
          tongue: "pink",
          pose: it.key
        }, t2, {
          bag: false
        });
    }
    c.restore();
    void NATIONS;
    void RR;
  }
  function none(c) {
    c.strokeStyle = "#7a6ca8";
    c.lineWidth = 0.14;
    c.lineCap = "round";
    c.beginPath();
    c.arc(0, 0, 0.52, 0, TAU5);
    c.moveTo(-0.36, 0.36);
    c.lineTo(0.36, -0.36);
    c.stroke();
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/ui/hud.js
  function paintMagpie(cv, look, t2 = 0) {
    const x = cv.getContext("2d"), k = cv.width;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, k, k);
    x.translate(k * 0.52, k * 0.47);
    x.scale(k, k);
    drawMagpie(x, RIVALS[look], t2);
  }
  function createHud(app, cb) {
    const mk = (cls, html = "") => {
      const e = document.createElement("div");
      e.className = cls;
      e.innerHTML = html;
      app.appendChild(e);
      return e;
    };
    const el = mk("hud");
    el.hidden = true;
    const stick = mk("stick", "<i></i>"), tongueBtn = mk("tongue-btn", `<span>${ICONS.tongue}</span>`), hint = mk("hint"), banner = mk("banner"), hand = mk("tut-hand", `<div class="hand-ico">${ICONS.hand}</div><span></span>`), lift = mk("lift");
    stick.hidden = tongueBtn.hidden = hint.hidden = hand.hidden = lift.hidden = true;
    let R = {}, shown = {}, bannerT = 0, hintT = 0, liftT = [];
    function build() {
      el.innerHTML = `
      <button class="round pause-btn" aria-label="${t("pause")}">${ICONS.pause}</button>
      <div class="plate"><small>${t("hud.floor")}</small><b></b></div>
      <div class="mclock"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" class="c-back"/><circle cx="24" cy="24" r="20" class="c-run" pathLength="100"/></svg><b></b></div>
      <div class="pips"><i data-k="fast">${ICONS.clock}</i><i data-k="unseen">${ICONS.eyeOff}</i><i data-k="all">${ICONS.bag}</i></div>
      <div class="lootbox"><span>${ICONS.bag}</span><b>0</b></div>
      <div class="tailbox">${ICONS.tail}</div><div class="markbox" hidden><canvas width="64" height="64"></canvas><i>${ICONS.flag}</i><b></b></div>`;
      const $ = (s) => el.querySelector(s);
      R = {
        floor: $(".plate b"),
        clock: $(".mclock"),
        run: $(".c-run"),
        sec: $(".mclock b"),
        loot: $(".lootbox b"),
        lootbox: $(".lootbox"),
        tail: $(".tailbox"),
        mark: $(".markbox"),
        pips: [
          ...el.querySelectorAll(".pips i")
        ]
      };
      $(".pause-btn").addEventListener("pointerdown", (e) => e.stopPropagation());
      $(".pause-btn").addEventListener("click", () => cb.onPause());
      shown = {};
    }
    const bump = (e) => {
      e.classList.remove("bump");
      void e.offsetWidth;
      e.classList.add("bump");
    };
    const set = (k, v, fn) => {
      if (shown[k] !== v) {
        const old = shown[k];
        shown[k] = v;
        fn(v, old);
      }
    };
    return {
      el,
      show(v) {
        if (v) build();
        el.hidden = !v;
        if (!v) {
          hand.hidden = hint.hidden = stick.hidden = lift.hidden = tongueBtn.hidden = true;
          banner.className = "banner";
          liftT.forEach(clearTimeout);
        }
      },
      layout(size) {
        el.dataset.layout = app.dataset.hud = size.cols ? "cols" : "bar";
      },
      update(run) {
        const f = run.floor;
        set("floor", run.floorNo, (v) => {
          R.floor.textContent = v;
          bump(R.floor.parentNode);
        });
        const c = Math.ceil(run.clock);
        set("sec", run.clockOut ? -1 : c, (v) => {
          R.sec.innerHTML = v < 0 ? ICONS.lantern : v;
          R.clock.classList.toggle("low", v <= 5);
          R.clock.classList.toggle("out", v < 0);
        });
        const u = Math.round(run.clock / f.limit * 100);
        set("ring", u, (v) => {
          R.run.style.strokeDashoffset = 100 - v;
        });
        set("loot", run.loot, (v, old) => {
          R.loot.textContent = formatNumber(v);
          if (old !== void 0 && v > old) bump(R.lootbox);
        });
        set("tail", run.tail, (v) => {
          R.tail.classList.toggle("gone", !v);
          bump(R.tail);
        });
        const st = {
          fast: !run.clockOut,
          unseen: !run.seenThisFloor(),
          all: true,
          allDone: run.taken.every(Boolean)
        };
        set("pips", JSON.stringify(st), () => R.pips.forEach((p) => {
          p.classList.toggle("lost", !st[p.dataset.k]);
          p.classList.toggle("open", p.dataset.k === "all" && !st.allDone);
        }));
      },
      mark(m) {
        set("mark", m ? m.kind + m.n : "", () => {
          R.mark.hidden = !m;
          if (!m) return;
          R.mark.className = "markbox " + m.kind;
          R.mark.querySelector("b").textContent = m.kind === "daily" ? "\xD7" + m.n : m.n;
          if (m.kind === "rival") paintMagpie(R.mark.querySelector("canvas"), m.look);
          bump(R.mark);
        });
      },
      passed(look, text) {
        const el2 = lift.querySelector(".lift-in");
        if (!el2) return;
        const d = document.createElement("div");
        d.className = "lift-rival";
        d.innerHTML = `<canvas width="120" height="120"></canvas><b>${text}</b>`;
        el2.insertBefore(d, el2.querySelector(".lift-next"));
        paintMagpie(d.firstChild, look);
      },
      banner(text, kind = "", ms = 1300) {
        clearTimeout(bannerT);
        banner.textContent = text;
        banner.className = "banner";
        void banner.offsetWidth;
        banner.className = `banner show ${kind}`;
        bannerT = setTimeout(() => {
          banner.className = "banner";
        }, ms);
      },
      hint(icon, title, text, kind = "", ms = 3600) {
        clearTimeout(hintT);
        hint.hidden = false;
        hint.className = "hint";
        void hint.offsetWidth;
        hint.className = `hint show ${kind}`;
        hint.innerHTML = `<span>${ICONS[icon] || ""}</span><div><b>${title}</b><small>${text}</small></div>`;
        hintT = setTimeout(() => {
          hint.className = "hint";
        }, ms);
      },
      hand(kind, x, y, word) {
        if (!kind) {
          hand.hidden = true;
          return;
        }
        hand.hidden = false;
        if (shown.hand !== kind) {
          hand.className = `tut-hand ${kind}`;
          shown.hand = kind;
        }
        hand.style.transform = `translate(${x}px,${y}px)`;
        const s = hand.querySelector("span");
        if (s.textContent !== word) s.textContent = word;
      },
      stick(s) {
        stick.hidden = !s;
        if (!s) return;
        stick.style.transform = `translate(${s.x0}px,${s.y0}px)`;
        stick.firstChild.style.transform = `translate(${s.mx * 40}px,${s.my * 40}px)`;
      },
      controls(mode, touch) {
        tongueBtn.hidden = !touch || mode === "anywhere" || el.hidden;
        tongueBtn.className = `tongue-btn ${mode}`;
      },
      pressTongue() {
        bump(tongueBtn);
      },
      // result of a floor while the doors are closed
      lift(res, next, worldName, onStar, look) {
        liftT.forEach(clearTimeout);
        liftT = [];
        el.classList.toggle("away", !!res);
        if (!res) {
          lift.hidden = true;
          return;
        }
        lift.hidden = false;
        hint.className = "hint";
        banner.className = "banner";
        const s = [
          [
            "fast",
            "clock",
            "lift.clock"
          ],
          [
            "unseen",
            "eyeOff",
            "lift.unseen"
          ],
          [
            "all",
            "bag",
            "lift.all"
          ]
        ];
        lift.innerHTML = `<div class="lift-in"><canvas width="420" height="330"></canvas><div class="lift-stars">${s.map(([k2, i, l]) => `<div class="ls ${res[k2] ? "won" : ""}"><i>${ICONS.star}</i><small>${ICONS[i]}${t(l)}</small></div>`).join("")}</div><div class="lift-bonus">${res.bonus ? "+" + formatNumber(res.bonus) : ""}</div>${next ? `<div class="lift-next"><em>${ICONS.up}</em>${t("lift.next", {
          n: next
        })}</div>` : ""}${worldName ? `<div class="lift-world">${worldName}</div>` : ""}</div>`;
        const cv = lift.querySelector("canvas"), x = cv.getContext("2d"), t0 = performance.now();
        (function pose() {
          if (!cv.isConnected || lift.hidden) return;
          x.setTransform(1, 0, 0, 1, 0, 0);
          x.clearRect(0, 0, 420, 330);
          x.translate(196, 214);
          x.scale(92, 92);
          drawPose(x, look, (performance.now() - t0) / 1e3 + 0.2);
          requestAnimationFrame(pose);
        })();
        let k = 0;
        [
          ...lift.querySelectorAll(".ls")
        ].forEach((e, i) => liftT.push(setTimeout(() => {
          e.classList.add("pop");
          if (e.classList.contains("won")) onStar(k++);
        }, 240 + i * 170)));
      },
      reset() {
        shown = {};
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/ui/meta-screens.js
  var regions = null;
  var regionLang = "";
  function itemName(it) {
    if (it.slot !== "nation") return t(`item.${it.id}`);
    if (it.key === "none") return t("item.none");
    try {
      if (regionLang !== languageCode()) {
        regionLang = languageCode();
        regions = new Intl.DisplayNames([
          regionLang
        ], {
          type: "region"
        });
      }
      return regions.of(it.key.toUpperCase());
    } catch {
      return it.key.toUpperCase();
    }
  }
  var bar = (k) => `<div class="xpbar"><i style="transform:scaleX(${Math.max(0, Math.min(1, k))})"></i></div>`;
  var coinChip = (n) => `<span class="coin-chip">${ICONS.coin}<b>${formatNumber(n)}</b></span>`;
  function addMetaScreens(S, cb) {
    const save = () => cb.save(), on = S.on, app = S.host.parentNode;
    const backBtn = `<button class="btn back primary-action">${ICONS.back}<span>${t("back")}</span></button>`;
    const cv = (cls, w, h = w, data = "") => `<canvas class="${cls}" width="${w}" height="${h}" ${data}></canvas>`;
    const paintItem = (c) => {
      const it = BY_ID[c.dataset.item], x = c.getContext("2d"), k = c.width / 2;
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, c.width, c.height);
      x.translate(k, k);
      x.scale(k * 0.9, k * 0.9);
      drawItem(x, it, 1.2);
    };
    const paintPiece = (c) => {
      const x = c.getContext("2d"), k = c.width / 2;
      x.translate(k, k);
      x.scale(k / 0.46, k / 0.46);
      drawPiece(x, Number(c.dataset.piece), 0);
    };
    const paintAll = (el) => {
      el.querySelectorAll("[data-item]").forEach((e) => {
        if (e.getContext) paintItem(e);
      });
      el.querySelectorAll("[data-piece]").forEach(paintPiece);
    };
    const dot = (n) => n ? `<em class="dot ${n > 1 ? "" : "one"}">${n > 1 ? n : ""}</em>` : "";
    S.menuRow = () => {
      const s = save(), open = s.tasks.list.filter((m) => !m.done).length;
      return `<div class="t-menu">${[
        [
          "wardrobe",
          "hanger",
          s.cosmetics.fresh.length
        ],
        [
          "museum",
          "museum",
          0
        ],
        [
          "tasks",
          "tasks",
          s.chest.pending
        ],
        [
          "trophies",
          "trophy",
          0
        ]
      ].map(([k, i, n]) => `<button class="tile m-${k}"><i>${ICONS[i]}</i><span>${t("menu." + k)}</span>${dot(n)}</button>`).join("")}</div>${open < 0 ? "" : ""}`;
    };
    S.topBar = () => {
      const s = save(), l = levelOf(s.xp);
      return `<div class="t-top">${coinChip(s.coins)}<span class="lvl-chip">${t("lvl", {
        n: l.level
      })}${bar(l.into / l.need)}</span></div>`;
    };
    S.bindMenu = (el) => {
      on(el, ".daily-btn", () => cb.onDailyMenu());
      on(el, ".m-wardrobe", () => S.wardrobe());
      on(el, ".m-museum", () => S.museum());
      on(el, ".m-tasks", () => S.tasks());
      on(el, ".m-trophies", () => S.trophies());
    };
    let slot = "skin";
    S.wardrobe = (sel = null) => {
      const s = save(), c = s.cosmetics;
      sel = sel && BY_ID[sel].slot === slot ? sel : c.equipped[slot];
      const icons = {
        skin: "skin_leaf",
        nation: "nation_de",
        hat: "hat_crown",
        mask: "mask_std",
        tongue: "tongue_pink",
        pose: "pose_hop"
      };
      const el = S.show("meta wardrobe", `<div class="w-stage">${coinChip(s.coins)}${cv("w-hero", 560, 420)}<div class="w-name"></div></div>
      <div class="panel w-panel"><div class="tabs">${SLOTS.map((k) => `<button data-slot="${k}" class="${k === slot ? "on" : ""}" aria-label="${t("slot." + k)}">${cv("ic", 88, 88, `data-item="${icons[k]}"`)}${dot(c.fresh.filter((id) => BY_ID[id].slot === k).length)}</button>`).join("")}</div>
      <div class="scroll"><div class="grid">${ITEMS.filter((i) => i.slot === slot).sort((a, b) => RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity)).map((i) => {
        const own = c.owned.includes(i.id);
        return `<button class="it ${own ? "" : "no"} ${c.equipped[slot] === i.id ? "worn" : ""}" data-id="${i.id}" style="--r:${RARITY[i.rarity]}" aria-label="${itemName(i)}">${cv("", 128, 128, `data-item="${i.id}"`)}${own ? c.equipped[slot] === i.id ? `<b class="tick-b">${ICONS.check}</b>` : "" : `<small>${ICONS.coin}${formatNumber(priceOf(i.id))}</small>`}${c.fresh.includes(i.id) ? dot(1) : ""}</button>`;
      }).join("")}</div></div></div>
      <div class="w-foot"><button class="btn icon back" aria-label="${t("back")}">${ICONS.back}</button><button class="btn big act primary-action"></button></div>`);
      paintAll(el);
      const stage = el.querySelector(".w-hero"), name = el.querySelector(".w-name"), act = el.querySelector(".act");
      const pick = (id) => {
        sel = id;
        const it = BY_ID[id], own = c.owned.includes(id), worn = c.equipped[slot] === id, lv = levelOfUnlock(id), me = levelOf(s.xp).level;
        el.querySelectorAll(".it").forEach((b) => b.classList.toggle("sel", b.dataset.id === id));
        name.innerHTML = `<b>${itemName(it)}</b><small style="color:${RARITY[it.rarity]}">${t("rarity." + it.rarity)}${!own && lv && lv > me ? " \xB7 " + t("w.level", {
          n: lv
        }) : ""}</small>`;
        act.disabled = worn || !own && s.coins < priceOf(id);
        act.innerHTML = worn ? `${ICONS.check}<span>${t("w.worn")}</span>` : own ? `<span>${t("w.wear")}</span>` : `${ICONS.coin}<span>${formatNumber(priceOf(id))}</span>`;
      };
      pick(sel);
      on(el, ".it", (b) => {
        const id = b.dataset.id;
        if (sel === id && c.owned.includes(id) && c.equipped[slot] !== id) {
          cb.onEquip(id);
          S.wardrobe(id);
          return;
        }
        if (c.fresh.includes(id)) cb.onSeen(id);
        b.querySelector(".dot")?.remove();
        pick(id);
      });
      on(el, ".tabs button", (b) => {
        slot = b.dataset.slot;
        S.wardrobe();
      });
      on(el, ".act", () => {
        const keep = el.querySelector(".scroll").scrollTop;
        if (c.owned.includes(sel)) cb.onEquip(sel);
        else if (!cb.onBuy(sel)) return;
        S.wardrobe(sel);
        S.host.querySelector(".scroll").scrollTop = keep;
      });
      on(el, ".back", () => cb.showTitle());
      const x = stage.getContext("2d"), t0 = performance.now();
      (function loop() {
        if (!stage.isConnected) return;
        const T = (performance.now() - t0) / 1e3;
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.clearRect(0, 0, 560, 420);
        x.translate(262, 262);
        x.scale(118, 118);
        drawPose(x, lookOf(c, sel), T, slot === "tongue" ? {
          tongue: {
            x: 2.35,
            y: -0.5,
            k: Math.max(0, Math.sin(T * 2.4))
          }
        } : {});
        requestAnimationFrame(loop);
      })();
    };
    S.dailyBtn = (d) => `<button class="tile daily-btn"><i>${ICONS.calendar}</i><span>${t("daily.btn")}</span>${d.runs ? "" : dot(1)}</button>`;
    S.daily = (d) => {
      const el = S.show("meta daily", `<div class="panel"><h2>${t("daily.title")}</h2><p class="d-text">${t("daily.text")}</p><div class="d-floors">${[
        0,
        1,
        2,
        3,
        4
      ].map((i) => `<b class="${i < d.floors ? "on" : ""}">${d.options.start + i}</b>`).join("")}</div>
      <div class="duel"><div class="${d.best && d.beat ? "win" : ""}">${cv("d-hero", 300, 270)}<b>${d.best ? formatNumber(d.best) : "\u2013"}</b><small>${t("daily.you")}</small></div><em>VS</em><div>${cv("d-pie", 240, 216)}<b class="d-score">\u2026</b><small>${t("daily.rival")}</small></div></div>${d.beat ? `<p class="d-win">${ICONS.check}${t("daily.won")}</p>` : `<p class="d-text">${t("daily.prize", {
        n: DAILY.coins
      })}</p>`}</div>
      <div class="w-foot"><button class="btn icon back" aria-label="${t("back")}">${ICONS.back}</button><button class="btn big act primary-action">${ICONS.up}<span>${t(d.runs ? "daily.again" : "title.play")}</span></button></div>`);
      on(el, ".back", () => cb.showTitle());
      on(el, ".act", () => cb.onDaily());
      const h = el.querySelector(".d-hero").getContext("2d"), m = el.querySelector(".d-pie").getContext("2d"), score = el.querySelector(".d-score"), t0 = performance.now();
      let ready = false;
      (function loop() {
        if (!score.isConnected) return;
        const T = (performance.now() - t0) / 1e3;
        h.setTransform(1, 0, 0, 1, 0, 0);
        h.clearRect(0, 0, 300, 270);
        h.translate(140, 162);
        h.scale(74, 74);
        drawPose(h, lookOf(save().cosmetics), T);
        m.setTransform(1, 0, 0, 1, 0, 0);
        m.clearRect(0, 0, 240, 216);
        m.translate(125, 100 - Math.abs(Math.sin(T * 3)) * 8);
        m.scale(290, 290);
        drawMagpie(m, RIVALS[0], T);
        if (!ready && d.rival.step(6)) {
          ready = true;
          score.textContent = formatNumber(d.rival.score);
        }
        requestAnimationFrame(loop);
      })();
    };
    S.museum = () => {
      const s = save(), have = new Set(s.pieces);
      const el = S.show("meta museum", `<div class="panel"><h2>${t("menu.museum")}</h2><div class="m-count">${ICONS.museum}<b>${have.size}</b>/30</div><div class="scroll">${WORLDS.map((w, i) => `<div class="hall" style="--a:${WORLDS2[w].trim};--b:${WORLDS2[w].back}"><h3>${t("world." + w)}<small>${t("m.floors", {
        a: i * 10 + 1,
        b: i * 10 + 10
      })}</small></h3><div class="shelf">${[
        0,
        1,
        2,
        3,
        4,
        5
      ].map((k) => {
        const id = i * 6 + k;
        return have.has(id) ? `<div class="case">${cv("", 132, 132, `data-piece="${id}"`)}<small>${t("piece." + id)}</small></div>` : `<div class="case empty"><i>?</i><small>&nbsp;</small></div>`;
      }).join("")}</div></div>`).join("")}</div></div>${backBtn}`);
      paintAll(el);
      on(el, ".back", () => cb.showTitle());
    };
    const taskRow = (m) => `<div class="task ${m.done ? "done" : ""}"><div><span>${t("task." + m.id, {
      n: formatNumber(m.target)
    })}</span>${bar(m.progress / m.target)}</div><b>${m.done ? ICONS.check : `${formatNumber(m.progress)}/${formatNumber(m.target)}`}</b><small>${ICONS.coin}${m.coins}</small></div>`;
    const chestLine = (s) => {
      const n = s.counters.runs % META.chestEvery;
      return s.chest.pending > 0 ? `<button class="btn chest-btn"><i>${ICONS.safe}</i><span>${t("chest.open")}</span>${dot(s.chest.pending)}</button>` : `<div class="chest-next"><i>${ICONS.safe}</i>${Array.from({
        length: META.chestEvery
      }, (_, i) => `<em class="${i < n ? "on" : ""}"></em>`).join("")}</div>`;
    };
    S.tasks = () => {
      const s = save(), day = (Math.max(1, s.streak.count) - 1) % 7 + 1;
      const el = S.show("meta tasks", `<div class="panel"><h2>${t("menu.tasks")}</h2><div class="scroll">${s.tasks.list.map(taskRow).join("")}<h3>${t("streak.title")}</h3><div class="week">${META.streakCoins.map((n, i) => `<div class="${i < day ? "on" : ""} ${i === day - 1 ? "now" : ""}"><b>${i + 1}</b><i>${i === 6 ? ICONS.safe : ICONS.coin}</i><small>${n}</small></div>`).join("")}</div><h3>${t("chest.title")}</h3>${chestLine(s)}</div></div>${backBtn}`);
      on(el, ".chest-btn", () => cb.onOpenChest(() => S.tasks()));
      on(el, ".back", () => cb.showTitle());
    };
    const medalSvg = (m) => `<svg viewBox="0 0 40 48"><path d="M10 0h8l4 16h-8zM30 0h-8l-4 16h8z" fill="${m ? "#ff5fa8" : "#3a3060"}"/><circle cx="20" cy="29" r="17" fill="${MEDALS[m]}" stroke="#160a34" stroke-width="2"/><path d="m20 18 3.300 7 7.700.9-5.700 5.200 1.500 7.600-6.800-3.800-6.800 3.800 1.500-7.600L9 25.900l7.700-.9z" fill="${m ? "#fff" : "#5a5090"}" opacity=".85"/></svg>`;
    S.trophies = () => {
      const s = save(), n = Object.keys(s.achievements).length;
      const el = S.show("meta trophies", `<div class="panel"><h2>${t("menu.trophies")}</h2><div class="scroll"><div class="medals">${WORLDS.map((w, i) => `<div>${medalSvg(s.medals[i] || 0)}<small>${i * 10 + 1}\u2013${i * 10 + 10}</small></div>`).join("")}</div><p class="note">${t("medal.how")}</p><div class="stats">${[
        [
          "best",
          s.best.floor
        ],
        [
          "grabs",
          s.stats.grabs
        ],
        [
          "stars",
          s.stats.stars
        ],
        [
          "runs",
          s.stats.runs
        ]
      ].map(([k, v]) => `<div><b>${formatNumber(v)}</b><small>${t("stat." + k)}</small></div>`).join("")}</div><h3>${t("ach.title")} ${n}/${ACHIEVEMENTS.length}</h3><div class="achs">${ACHIEVEMENTS.map((a) => `<div class="ach ${s.achievements[a.id] ? "got" : ""}"><i>${s.achievements[a.id] ? ICONS.star : ICONS.lock}</i><span>${t("ach." + a.id)}</span></div>`).join("")}</div></div></div>${backBtn}`);
      on(el, ".back", () => cb.showTitle());
    };
    S.rewardBlock = (r) => {
      const s = save(), news = [
        ...r.beaten ? [
          `<div class="news duel-new"><canvas class="pie" width="88" height="88"></canvas><span><small>${t(r.daily ? "daily.title" : "rival.passed")}${r.bonus || !r.daily && r.rivalCoins ? ` +${r.bonus || r.rivalCoins}` : ""}</small><b>${t(r.daily ? "daily.won" : "rival.at", {
            n: r.rival ? r.rival.floor : 0
          })}</b></span></div>`
        ] : [],
        ...r.newPieces.map((id) => `<div class="news">${cv("", 88, 88, `data-piece="${id}"`)}<span><small>${t("new.piece")}</small><b>${t("piece." + id)}</b></span></div>`),
        ...r.medals.map((m) => `<div class="news">${medalSvg(m.medal)}<span><small>${t("world." + WORLDS[m.world])}</small><b>${t("medal." + m.medal)}</b></span></div>`),
        ...r.unlocked.map((id) => `<div class="news" style="--r:${RARITY[BY_ID[id].rarity]}">${cv("", 88, 88, `data-item="${id}"`)}<span><small>${t("new.item")}</small><b>${itemName(BY_ID[id])}</b></span></div>`),
        ...r.tasks.map((m) => `<div class="news"><i>${ICONS.check}</i><span><small>${t("new.task")} +${m.coins}</small><b>${t("task." + m.id, {
          n: formatNumber(m.target)
        })}</b></span></div>`),
        ...r.achievements.map((a) => `<div class="news"><i>${ICONS.star}</i><span><small>${t("new.ach")}</small><b>${t("ach." + a.id)}</b></span></div>`)
      ];
      return `<div class="rewards"><div class="r-row"><div class="coin-gain">${ICONS.coin}<b class="ccount">+0</b></div><div class="lvlrow"><b class="lv">${t("lvl", {
        n: r.levelBefore.level
      })}</b>${bar(r.levelBefore.into / r.levelBefore.need)}</div></div>${r.double || ""}${news.length ? `<div class="news-row">${news.join("")}</div>` : ""}${chestLine(s)}</div>`;
    };
    S.bindRewards = (el, r) => {
      paintAll(el);
      el.querySelectorAll(".pie").forEach((c) => paintMagpie(c, r.rival ? r.rival.look : 0));
      const cc = el.querySelector(".ccount"), t0 = performance.now(), count = (from, to, start) => function step() {
        if (!cc.isConnected) return;
        const u = Math.min(1, Math.max(0, (performance.now() - start) / 900));
        cc.textContent = "+" + formatNumber(Math.round(from + (to - from) * (1 - (1 - u) ** 3)));
        if (u < 1) requestAnimationFrame(step);
      }();
      count(0, r.coins, t0 + 500);
      el.countTo = (v) => {
        count(r.coins, v, performance.now());
      };
      const row = el.querySelector(".lvlrow"), fill = row.querySelector(".xpbar i"), lv = row.querySelector(".lv");
      let level = r.levelBefore.level, k = r.levelBefore.into / r.levelBefore.need;
      const end = r.levelAfter.into / r.levelAfter.need;
      setTimeout(function step() {
        if (!el.isConnected) return;
        const goal = level < r.levelAfter.level ? 1 : end;
        k = Math.min(goal, k + 0.03);
        fill.style.transform = `scaleX(${k})`;
        if (k >= 1 && level < r.levelAfter.level) {
          level++;
          k = 0;
          lv.textContent = t("lvl", {
            n: level
          });
          row.classList.remove("up");
          void row.offsetWidth;
          row.classList.add("up");
          cb.onLevelUp();
        }
        if (level < r.levelAfter.level || k < end) setTimeout(step, 16);
      }, 900);
      on(el, ".dbl", async (b) => {
        b.disabled = true;
        const n = await cb.onDouble();
        if (n) {
          el.countTo(n);
          b.remove();
        } else b.disabled = false;
      });
      const bindChest = () => on(el, ".chest-btn", (b) => cb.onOpenChest(() => {
        const box = document.createElement("div");
        box.innerHTML = chestLine(save());
        b.replaceWith(box.firstChild);
        bindChest();
      }));
      bindChest();
    };
    S.doubleBtn = (n) => `<button class="btn ad-btn dbl"><i>${ICONS.ad}</i><span>${t("ad.double")}</span><b>${ICONS.coin}+${formatNumber(n)}</b></button>`;
    S.offer = (o) => {
      const el = S.show("meta offer", `<div class="panel small"><h2>${t("ad.tail")}</h2>${cv("o-hero", 420, 330)}<p class="d-text">${t("ad.tail.t", {
        n: o.floor
      })}</p><button class="btn ad-btn take primary-action"><i>${ICONS.ad}</i><span>${t("ad.watch")}</span></button><div class="o-time"><i></i></div><button class="btn no">${t("ad.no")}</button></div>`);
      on(el, ".take", () => cb.onOffer());
      on(el, ".no", () => cb.onDecline());
      const c = el.querySelector(".o-hero"), x = c.getContext("2d"), t0 = performance.now(), line2 = el.querySelector(".o-time i");
      S.offerTime = (k) => {
        line2.style.transform = `scaleX(${Math.max(0, k)})`;
      };
      (function loop() {
        if (!c.isConnected) return;
        const T = (performance.now() - t0) / 1e3;
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.clearRect(0, 0, 420, 330);
        x.translate(206, 196);
        x.scale(94, 94);
        drawPose(x, {
          ...o.look,
          pose: "std"
        }, T, {
          wow: true,
          tail: Math.min(1, Math.max(0.12, T % 2.6 / 1.4))
        });
        requestAnimationFrame(loop);
      })();
    };
    S.chest = (res, after) => {
      const el = document.createElement("div"), it = res.item && BY_ID[res.item];
      el.className = "chest-pop";
      el.innerHTML = `<div class="safe"><div class="safe-in" style="--r:${it ? RARITY[it.rarity] : "#ffd23f"}">${it ? cv("", 260, 260, `data-item="${it.id}"`) : `<i>${ICONS.coin}</i>`}</div><div class="safe-door"><div class="wheel"></div></div></div><div class="chest-res"><b>${it ? itemName(it) : ""}</b>${it ? `<small style="color:${RARITY[it.rarity]}">${t("rarity." + it.rarity)}</small>` : ""}<span>${ICONS.coin}+${formatNumber(res.coins)}</span></div><button class="btn big ok">OK</button>`;
      el.addEventListener("pointerdown", (e) => e.stopPropagation());
      app.appendChild(el);
      paintAll(el);
      setTimeout(() => el.classList.add("open"), 60);
      el.querySelector(".ok").addEventListener("click", () => {
        cb.onClick?.();
        el.remove();
        after?.();
      });
    };
    S.toast = (html) => {
      const el = document.createElement("div");
      el.className = "toast";
      el.innerHTML = html;
      app.appendChild(el);
      setTimeout(() => el.remove(), 3600);
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/core/patrol.js
  var DT = 1 / 30;
  function finish(xs, ys, as, extra = {}) {
    const n = xs.length;
    const tl = {
      period: n * DT,
      n,
      xs,
      ys,
      as,
      ...extra
    };
    return tl;
  }
  function poseAt(tl, t2, out = {}) {
    let k = t2 % tl.period / DT;
    if (k < 0) k += tl.n;
    const i = Math.floor(k) % tl.n, j = (i + 1) % tl.n, f = k - Math.floor(k);
    const jump = Math.abs(tl.xs[j] - tl.xs[i]) + Math.abs(tl.ys[j] - tl.ys[i]) > 0.6;
    out.x = jump ? tl.xs[i] : tl.xs[i] + (tl.xs[j] - tl.xs[i]) * f;
    out.y = jump ? tl.ys[i] : tl.ys[i] + (tl.ys[j] - tl.ys[i]) * f;
    out.a = tl.as[i] + angDiff(tl.as[j], tl.as[i]) * f;
    return out;
  }
  function walkTimeline(cells, loop, speed, pause = 0.7) {
    const pts = cells.map((c) => [
      cx(c),
      cy(c)
    ]);
    const route = loop ? pts.slice() : pts.concat(pts.slice(1, -1).reverse());
    const xs = [], ys = [], as = [];
    let [x, y] = route[0];
    const dirTo = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
    let a = dirTo(route[0], route[1]);
    const push = () => {
      xs.push(x);
      ys.push(y);
      as.push(a);
    };
    const hold = (s) => {
      for (let i = 0; i < s / DT; i++) push();
    };
    const turnTo = (goal) => {
      while (Math.abs(angDiff(goal, a)) > GUARD.turn * DT) {
        a += Math.sign(angDiff(goal, a)) * GUARD.turn * DT;
        push();
      }
      a = goal;
    };
    const n = route.length;
    for (let i = 0; i < n; i++) {
      const p = route[i], q = route[(i + 1) % n];
      const atEnd = !loop && (i === 0 || i === cells.length - 1);
      const goal = dirTo(p, q);
      if (atEnd) {
        hold(pause);
      }
      turnTo(goal);
      const steps = Math.max(1, Math.round(1 / (speed * DT)));
      for (let s = 1; s <= steps; s++) {
        x = p[0] + (q[0] - p[0]) * s / steps;
        y = p[1] + (q[1] - p[1]) * s / steps;
        push();
      }
    }
    return finish(xs, ys, as);
  }
  function swingTimeline(x, y, a0, amp, speed, rest = 0.6) {
    const as = [];
    const go = (from, to) => {
      const steps = Math.max(2, Math.round(Math.abs(to - from) / (speed * DT)));
      for (let s = 0; s < steps; s++) {
        const u = s / steps;
        as.push(from + (to - from) * (u * u * (3 - 2 * u) * 0.5 + u * 0.5));
      }
    };
    const hold = (v) => {
      for (let i = 0; i < rest / DT; i++) as.push(v);
    };
    go(a0 - amp, a0 + amp);
    hold(a0 + amp);
    go(a0 + amp, a0 - amp);
    hold(a0 - amp);
    return finish(as.map(() => x), as.map(() => y), as);
  }
  function jerkTimeline(x, y, rng, hold, snap = 0.22, count = 14) {
    const as = [], tele = [], next = [];
    let a = Math.PI / 2;
    const turns = [];
    for (let i = 0; i < count - 1; i++) turns.push((rng.chance(0.5) ? 1 : -1) * rng.pick([
      1,
      1,
      1.5,
      2
    ]) * (Math.PI / 2));
    const total = turns.reduce((s, v) => s + v, 0);
    turns.push(-((total % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2)) + Math.PI || Math.PI * 2);
    const warn = 0.65;
    for (const d of turns) {
      const h = hold * rng.range(0.8, 1.25);
      const hs = Math.round(h / DT), ws = Math.round(warn / DT), ss = Math.max(3, Math.round(snap * Math.max(1, Math.abs(d) / (Math.PI / 2)) / DT));
      for (let i = 0; i < hs; i++) {
        as.push(a);
        tele.push(0);
        next.push(a + d);
      }
      for (let i = 0; i < ws; i++) {
        as.push(a);
        tele.push((i + 1) / ws);
        next.push(a + d);
      }
      for (let i = 0; i < ss; i++) {
        const u = (i + 1) / ss;
        as.push(a + d * u);
        tele.push(0);
        next.push(a + d);
      }
      a += d;
    }
    return finish(as.map(() => x), as.map(() => y), as, {
      tele,
      next
    });
  }
  function spinTimeline(x, y, rng, speed, legs = 6) {
    const as = [];
    let a = rng.range(0, Math.PI), v = speed, sum = 0;
    const plan = [];
    for (let i = 0; i < legs; i++) {
      const d = (i % 2 ? -1 : 1) * rng.range(0.7, 1.5) * Math.PI;
      plan.push(d);
      sum += d;
    }
    plan.push(-sum);
    for (const d of plan) {
      const steps = Math.max(4, Math.round(Math.abs(d) / (v * DT)));
      for (let s = 0; s < steps; s++) {
        const u = s / steps;
        as.push(a + d * (u * 0.7 + u * u * (3 - 2 * u) * 0.3));
      }
      a += d;
      for (let i = 0; i < 0.45 / DT; i++) as.push(a);
    }
    return finish(as.map(() => x), as.map(() => y), as);
  }
  var teleAt = (tl, t2) => tl.tele ? tl.tele[Math.floor(t2 % tl.period / DT) % tl.n] : 0;
  var nextAngle = (tl, t2) => tl.next ? tl.next[Math.floor(t2 % tl.period / DT) % tl.n] : 0;
  function shifted(tl, seconds) {
    const k = (Math.round(seconds / DT) % tl.n + tl.n) % tl.n;
    if (!k) return tl;
    const rot = (a) => a.slice(k).concat(a.slice(0, k));
    const out = {
      ...tl,
      xs: rot(tl.xs),
      ys: rot(tl.ys),
      as: rot(tl.as)
    };
    if (tl.tele) {
      out.tele = rot(tl.tele);
      out.next = rot(tl.next);
    }
    return out;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/core/solver.js
  var N = W * H;
  var laserOn = (l, t2) => (t2 + l.phase) % l.period / l.period < l.on;
  function exposure(floor, horizon, t0 = 0) {
    const fine = SOLVER.slice / 2, slots = Math.ceil(horizon / fine) + 8;
    const light = new Uint8Array(slots * N), walk = new Uint8Array(slots * N);
    const p = {};
    const free = [];
    for (let c = 0; c < N; c++) if (!floor.grid[c]) free.push(c);
    for (const w of floor.watchers) {
      const samples = w.kind === "guard" || w.jerky ? 2 : 2;
      for (let k = 0; k < slots; k++) {
        for (let s = 0; s < samples; s++) {
          const t2 = t0 + (k + s / samples) * fine;
          poseAt(w.tl, t2, p);
          if (w.flash) {
            const u = (t2 + w.flashPhase) % w.flash / w.flash;
            if (u * w.flash > fine + FLASH.window && u * w.flash < w.flash - fine / 2) continue;
            for (const c of free) if (los(floor.grid, p.x, p.y, cx(c), cy(c))) light[k * N + c] = 1;
            continue;
          }
          const r = w.range + 0.1;
          const x0 = Math.max(0, Math.floor(p.x - r)), x1 = Math.min(W - 1, Math.floor(p.x + r));
          const y0 = Math.max(0, Math.floor(p.y - r)), y1 = Math.min(H - 1, Math.floor(p.y + r));
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            const c = y * W + x, i = k * N + c;
            if (floor.grid[c]) continue;
            if (w.walks && !walk[i] && Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y) < 0.85) walk[i] = 1;
            if (light[i]) continue;
            for (const off of w.cones) {
              if (seesPoint(floor.grid, floor.mirrors, p.x, p.y, p.a + off, w.half + 0.05, r, x + 0.5, y + 0.5)) {
                light[i] = 1;
                break;
              }
            }
          }
        }
      }
    }
    return {
      light,
      walk,
      slots
    };
  }
  function solve(floor, { t0 = 0, horizon = SOLVER.horizon, wantPath = false, exp = null, start = floor.start, needsDone = 0 } = {}) {
    const grid = floor.grid, slice = SOLVER.slice;
    const layers = Math.ceil(horizon / slice);
    const { light, walk } = exp || exposure(floor, horizon + 2, t0);
    const needs = floor.needs;
    const useSwitch = floor.lasers.length > 0 && floor.laserSwitch >= 0;
    const bits = needs.length + (useSwitch ? 1 : 0);
    const F2 = 1 << bits, all = (1 << needs.length) - 1, swBit = useSwitch ? 1 << needs.length : 0;
    const main = 1 << needs.length - 1;
    const grab = [];
    const reachOf = (c) => {
      const m = new Uint8Array(N);
      for (let q = 0; q < N; q++) if (!grid[q] && Math.hypot(cx(q) - cx(c), cy(q) - cy(c)) <= SOLVER.reach && losTo(grid, q, c)) m[q] = 1;
      return m;
    };
    for (const c of needs) grab.push(reachOf(c));
    if (useSwitch) grab.push(reachOf(floor.laserSwitch));
    const laserOf = new Int8Array(N).fill(-1);
    floor.lasers.forEach((l, i) => l.cells.forEach((c) => {
      laserOf[c] = i;
    }));
    const nearDog = new Uint8Array(N), dogCell = new Uint8Array(N);
    for (const d of floor.dogs) for (let c = 0; c < N; c++) {
      const r = Math.hypot(cx(c) - cx(d.cell), cy(c) - cy(d.cell));
      if (r < DOG.hear + 0.3) nearDog[c] = 1;
      if (r < 0.8) dogCell[c] = 1;
    }
    const pattern = floor.pattern;
    const dark = (c, a, b) => {
      for (let k = a; k <= b; k++) if (light[k * N + c]) return false;
      return true;
    };
    const clear = (c, a, b) => {
      for (let k = a; k <= b; k++) if (walk[k * N + c]) return false;
      return true;
    };
    const off = (l, i, extra) => {
      const L2 = floor.lasers[l];
      for (let t2 = i * slice - 0.2; t2 <= (i + extra) * slice + 0.25; t2 += 0.08) if (laserOn(L2, t0 + t2)) return false;
      return true;
    };
    const reach = [];
    for (let i = 0; i <= layers + 2; i++) reach.push(null);
    const layer = (i) => reach[i] || (reach[i] = new Uint8Array(F2 * N));
    layer(0)[needsDone * N + start] = 1;
    const goal = floor.exit;
    let endLayer = -1, endF = 0;
    outer: for (let i = 0; i < layers; i++) {
      const cur = reach[i];
      if (!cur) break;
      reach[i] = cur;
      const k0 = i * 2;
      for (let f = 0; f < F2; f++) {
        const base = f * N;
        for (let c = 0; c < N; c++) {
          if (!cur[base + c]) continue;
          if (c === goal && (f & all) === all) {
            endLayer = i;
            endF = f;
            break outer;
          }
          const stayOk = clear(c, k0, k0 + 2);
          if (stayOk) layer(i + 1)[base + c] = 1;
          if (stayOk && dark(c, k0, k0 + 3)) {
            for (let b = 0; b < bits; b++) {
              const bit = 1 << b;
              if (f & bit || !grab[b][c]) continue;
              if (bit === main && (f & all) !== (all & ~main)) continue;
              layer(i + 1)[(f | bit) * N + c] = 1;
            }
          }
          const x = c % W, y = (c - x) / W;
          for (const [dx, dy] of DIRS) {
            const nx = x + dx, ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
            const q = ny * W + nx;
            if (grid[q] || dogCell[q]) continue;
            const cost = nearDog[c] || nearDog[q] ? 2 : 1;
            const endK = k0 + cost * 2;
            if (!dark(c, k0, endK - 1) || !dark(q, k0, endK + 3 + (pattern && pattern[q] ? 2 : 0))) continue;
            if (!clear(c, k0, endK - 1) || !clear(q, k0, endK + 1)) continue;
            if (laserOf[q] >= 0 || laserOf[c] >= 0) {
              const l = laserOf[q] >= 0 ? laserOf[q] : laserOf[c];
              if (!(f & swBit) && !off(l, i, cost + 1)) continue;
            }
            layer(i + cost)[base + q] = 1;
          }
        }
      }
    }
    if (endLayer < 0) return null;
    const result = {
      par: endLayer * slice,
      reach,
      F: F2
    };
    if (wantPath) result.path = null;
    return result;
  }
  var losTo = (grid, a, b) => los(grid, cx(a), cy(a), cx(b), cy(b));
  function runnerAlarm(floor, fill) {
    const targets = [
      ...floor.needs,
      floor.exit
    ];
    let c = floor.start, t2 = 0, eye = 0, peak = 0, bumped = false;
    const p = {}, dt = 0.05;
    for (const goal of targets) {
      const d = distances(floor.grid, goal);
      let guard2 = 0;
      while (c !== goal && guard2++ < 200) {
        const x = c % W, y = (c - x) / W;
        let n = c;
        for (const [dx, dy] of DIRS) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const q = ny * W + nx;
          if (d[q] >= 0 && d[q] < d[n]) {
            n = q;
            break;
          }
        }
        if (n === c) break;
        const step = 1 / PLAYER.speed;
        for (let u = 0; u < step; u += dt) {
          const px = cx(c) + (cx(n) - cx(c)) * u / step, py = cy(c) + (cy(n) - cy(c)) * u / step;
          let seen = 0;
          for (const w of floor.watchers) {
            poseAt(w.tl, t2, p);
            if (w.walks && Math.hypot(p.x - px, p.y - py) < 0.6) bumped = true;
            if (w.flash) {
              if ((t2 + w.flashPhase) % w.flash < dt && los(floor.grid, p.x, p.y, px, py)) peak = 2;
              continue;
            }
            for (const o of w.cones) {
              const r = seesPoint(floor.grid, floor.mirrors, p.x, p.y, p.a + o, w.half, w.range, px, py);
              if (r) seen = Math.max(seen, r < 1.3 ? 2.2 : 1);
            }
          }
          for (const l of floor.lasers) if (l.cells.includes(c) && laserOn(l, t2)) peak = 2;
          eye = seen ? eye + seen * dt / fill : Math.max(0, eye - 0.55 * dt);
          peak = Math.max(peak, eye);
          t2 += dt;
        }
        c = n;
      }
    }
    return bumped ? 2 : peak;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/core/level.js
  var N2 = W * H;
  var HAND = {
    1: {
      map: [
        "....E....",
        ".........",
        ".CC...CC.",
        ".C..J..C.",
        ".........",
        "###...###",
        ".........",
        "..g...g..",
        ".C.....C.",
        ".C.....Z.",
        "....g....",
        ".........",
        ".........",
        "....S...."
      ]
    },
    2: {
      map: [
        "....E....",
        ".........",
        ".C..J..C.",
        ".C.....C.",
        ".........",
        "#..CCC..#",
        ".........",
        ".........",
        ".........",
        "#..#.#..#",
        "..g...g..",
        ".........",
        ".C.....C.",
        "....S...."
      ],
      guards: [
        {
          from: [
            1,
            7
          ],
          to: [
            7,
            7
          ]
        }
      ]
    },
    3: {
      map: [
        "......E..",
        ".........",
        ".J....CC.",
        "......C..",
        "..C......",
        "..CC.####",
        ".........",
        "......r..",
        ".CC......",
        ".C...CC..",
        "......C..",
        "..g......",
        ".C.....C.",
        "....S...."
      ],
      guards: [
        {
          from: [
            0,
            6
          ],
          to: [
            7,
            6
          ]
        }
      ],
      cams: [
        {
          at: [
            2,
            4
          ],
          a: -0.75,
          amp: 0.7
        }
      ]
    }
  };
  function parseHand(n) {
    const h = HAND[n], f = blank(n);
    const loot = [];
    h.map.forEach((row, y) => [
      ...row
    ].forEach((ch, x) => {
      const c = idx(x, y);
      if (ch === "#") f.grid[c] = WALL;
      else if (ch === "C") f.grid[c] = CASE;
      else if (ch === "Z") {
        f.grid[c] = CASE;
        f.sleeper = c;
      } else if (ch === "S") f.start = c;
      else if (ch === "E") f.exit = c;
      else if (ch === "J") f.needs = [
        c
      ];
      else if (ch === "g") loot.push({
        cell: c,
        kind: "gem"
      });
      else if (ch === "r") loot.push({
        cell: c,
        kind: "ring"
      });
    }));
    f.loot = loot;
    const D = f.diff;
    for (const g of h.guards || []) {
      const cells = pathTo(f.grid, idx(...g.from), idx(...g.to));
      f.watchers.push(guard(walkTimeline(cells, false, D.walk), D));
    }
    for (const c of h.cams || []) f.watchers.push(camera(c.at[0] + 0.5, c.at[1] + 0.5, c.a, c.amp, D));
    return f;
  }
  function blank(n) {
    return {
      n,
      world: worldOf(n),
      worldIndex: worldIndex(n),
      diff: difficulty(n),
      boss: bossOf(n),
      grid: new Uint8Array(N2),
      start: -1,
      exit: -1,
      needs: [],
      loot: [],
      watchers: [],
      dogs: [],
      lasers: [],
      laserSwitch: -1,
      lightSwitch: -1,
      mirrors: [],
      pattern: null,
      dark: false,
      sleeper: -1,
      par: 0,
      limit: 0,
      draft: 0
    };
  }
  var guard = (tl, D, extra = {}) => ({
    kind: "guard",
    tl,
    cones: [
      0
    ],
    half: D.half,
    range: D.range,
    walks: true,
    ...extra
  });
  var camera = (x, y, a, amp, D) => ({
    kind: "cam",
    tl: swingTimeline(x, y, a, amp, D.camSpeed),
    cones: [
      0
    ],
    half: D.half * 0.72,
    range: D.range + 0.7,
    walks: false
  });
  var SHAPES = [
    [
      [
        0,
        0
      ]
    ],
    [
      [
        0,
        0
      ]
    ],
    [
      [
        0,
        0
      ],
      [
        0,
        1
      ]
    ],
    [
      [
        0,
        0
      ],
      [
        1,
        0
      ]
    ],
    [
      [
        0,
        0
      ],
      [
        0,
        1
      ],
      [
        0,
        2
      ]
    ],
    [
      [
        0,
        0
      ],
      [
        1,
        0
      ],
      [
        0,
        1
      ]
    ],
    [
      [
        0,
        0
      ],
      [
        1,
        0
      ],
      [
        1,
        1
      ]
    ],
    [
      [
        0,
        0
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
        1,
        1
      ]
    ]
  ];
  var CENTER = [
    [
      [
        4,
        0
      ]
    ],
    [
      [
        3,
        0
      ],
      [
        4,
        0
      ],
      [
        5,
        0
      ]
    ],
    [
      [
        4,
        0
      ],
      [
        4,
        1
      ]
    ],
    [
      [
        3,
        0
      ],
      [
        5,
        0
      ]
    ],
    [
      [
        4,
        0
      ],
      [
        4,
        1
      ],
      [
        4,
        2
      ]
    ]
  ];
  function hall(f, rng, target) {
    const g = f.grid;
    const free = (cells, own) => cells.every(([x, y]) => {
      if (!inside(x, y) || y < 2 || y > 11 || g[idx(x, y)]) return false;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const X = x + dx, Y = y + dy;
        if (inside(X, Y) && g[idx(X, Y)] && !own.has(idx(X, Y))) return false;
      }
      return true;
    });
    let count = 0;
    const mirrored = rng.chance(0.8);
    for (let tries = 0; tries < 90 && count < target; tries++) {
      const y = rng.int(2, 11);
      let cells, kind = rng.chance(0.55) ? CASE : WALL;
      const r = rng.next();
      if (r < 0.2) cells = rng.pick(CENTER).map(([x, dy]) => [
        x,
        y + dy
      ]);
      else if (r < 0.42) {
        const len = rng.int(1, 3);
        cells = Array.from({
          length: len
        }, (_, i) => [
          i,
          y
        ]);
        kind = WALL;
      } else {
        const x = rng.int(1, 3);
        cells = rng.pick(SHAPES).map(([dx, dy]) => [
          x + dx,
          y + dy
        ]).filter(([X]) => X <= 3);
        if (!cells.length) continue;
      }
      let all = cells;
      if (r >= 0.2) {
        const twin = cells.map(([x, yy]) => [
          W - 1 - x,
          yy
        ]);
        if (mirrored) all = cells.concat(twin);
        else if (rng.chance(0.5)) all = twin;
      }
      const own = /* @__PURE__ */ new Set();
      if (!free(all, own)) continue;
      for (const [x, yy] of all) {
        g[idx(x, yy)] = kind;
        count++;
      }
    }
  }
  var connected = (grid, from) => {
    const d = distances(grid, from);
    let ok = true;
    for (let c = 0; c < N2; c++) if (!grid[c] && d[c] < 0) ok = false;
    return ok ? d : null;
  };
  function ringAround(grid, rng) {
    const blocks = [];
    for (let c = 0; c < N2; c++) if (grid[c]) blocks.push(c);
    for (let t2 = 0; t2 < 12 && blocks.length; t2++) {
      const s = rng.pick(blocks), seen = /* @__PURE__ */ new Set([
        s
      ]), q = [
        s
      ];
      while (q.length) {
        const c = q.pop(), x = c % W, y = Math.floor(c / W);
        for (const [dx, dy] of DIRS) {
          const X = x + dx, Y = y + dy;
          if (inside(X, Y) && grid[idx(X, Y)] && !seen.has(idx(X, Y))) {
            seen.add(idx(X, Y));
            q.push(idx(X, Y));
          }
        }
      }
      const xs = [
        ...seen
      ].map((c) => c % W), ys = [
        ...seen
      ].map((c) => Math.floor(c / W));
      const x0 = Math.min(...xs) - 1, x1 = Math.max(...xs) + 1, y0 = Math.min(...ys) - 1, y1 = Math.max(...ys) + 1;
      if (x0 < 0 || x1 >= W || y0 < 0 || y1 >= H) continue;
      const ring = [];
      for (let x = x0; x < x1; x++) ring.push(idx(x, y0));
      for (let y = y0; y < y1; y++) ring.push(idx(x1, y));
      for (let x = x1; x > x0; x--) ring.push(idx(x, y1));
      for (let y = y1; y > y0; y--) ring.push(idx(x0, y));
      if (ring.length <= 18 && ring.every((c) => !grid[c])) return rng.chance(0.5) ? ring : ring.reverse();
    }
    return null;
  }
  function straightRun(grid, rng) {
    for (let t2 = 0; t2 < 30; t2++) {
      const horizontal = rng.chance(0.55);
      let x = rng.int(0, W - 1), y = rng.int(1, H - 3);
      if (grid[idx(x, y)]) continue;
      const [dx, dy] = horizontal ? [
        1,
        0
      ] : [
        0,
        1
      ];
      while (inside(x - dx, y - dy) && !grid[idx(x - dx, y - dy)]) {
        x -= dx;
        y -= dy;
      }
      const run = [];
      while (inside(x, y) && !grid[idx(x, y)]) {
        run.push(idx(x, y));
        x += dx;
        y += dy;
      }
      if (run.length >= 4) {
        const len = Math.min(run.length, rng.int(4, 9)), s = rng.int(0, run.length - len);
        return run.slice(s, s + len);
      }
    }
    return null;
  }
  function makeRoute(f, rng) {
    const near = (c) => Math.hypot(cx(c) - cx(f.start), cy(c) - cy(f.start)) < 2.7 || c === f.exit;
    for (let t2 = 0; t2 < 24; t2++) {
      const r = rng.next();
      if (r < 0.5) {
        const ring = ringAround(f.grid, rng);
        if (ring && !ring.some(near)) return {
          cells: ring,
          loop: true
        };
      } else if (r < 0.8) {
        const run = straightRun(f.grid, rng);
        if (run && !run.some(near)) return {
          cells: run,
          loop: false
        };
      } else {
        const free = [];
        for (let c = 0; c < N2; c++) if (!f.grid[c] && !near(c)) free.push(c);
        const p = pathTo(f.grid, rng.pick(free), rng.pick(free), rng.int(0, 3));
        if (p && p.length >= 6 && p.length <= 13 && !p.some(near)) return {
          cells: p,
          loop: false
        };
      }
    }
    return null;
  }
  var countOf = (v, rng) => Math.floor(v) + (rng.chance(v - Math.floor(v)) ? 1 : 0);
  var dist = (a, b) => Math.hypot(cx(a) - cx(b), cy(a) - cy(b));
  function addCamera(f, rng) {
    const D = f.diff, spots = [];
    for (let c = 0; c < N2; c++) {
      const x = c % W, y = Math.floor(c / W);
      if (y < 1 || y > 10 || dist(c, f.start) < 4.5) continue;
      if (f.grid[c] === CASE || f.grid[c] === WALL) {
        for (const [dx, dy] of DIRS) if (inside(x + dx, y + dy) && !f.grid[idx(x + dx, y + dy)] && inside(x + 2 * dx, y + 2 * dy) && !f.grid[idx(x + 2 * dx, y + 2 * dy)]) spots.push([
          x + 0.5 + dx * 0.36,
          y + 0.5 + dy * 0.36,
          Math.atan2(dy, dx)
        ]);
      } else if ((x === 0 || x === W - 1) && y > 1) spots.push([
        x === 0 ? 0.08 : W - 0.08,
        y + 0.5,
        x === 0 ? 0 : Math.PI
      ]);
    }
    const taken = f.watchers.filter((w) => w.kind === "cam").map((w) => [
      w.tl.xs[0],
      w.tl.ys[0]
    ]);
    for (let t2 = 0; t2 < 20 && spots.length; t2++) {
      const s = rng.pick(spots);
      if (taken.some((q) => Math.hypot(q[0] - s[0], q[1] - s[1]) < 2.5)) continue;
      const w = camera(s[0], s[1], s[2] + rng.range(-0.3, 0.3), rng.range(0.5, 0.85), D);
      w.tl = shifted(w.tl, rng.range(0, w.tl.period));
      f.watchers.push(w);
      return;
    }
  }
  function addLaser(f, rng) {
    const spans = [];
    const scan = (cells, axis) => {
      let run = [];
      const flush = () => {
        if (run.length >= 1 && run.length <= 5) spans.push({
          cells: run,
          axis
        });
        run = [];
      };
      for (const c of cells) {
        if (f.grid[c]) flush();
        else run.push(c);
      }
      flush();
    };
    for (let y = 2; y <= 11; y++) scan(Array.from({
      length: W
    }, (_, x) => idx(x, y)), "h");
    for (let x = 0; x < W; x++) scan(Array.from({
      length: 10
    }, (_, i) => idx(x, i + 2)), "v");
    const busy = /* @__PURE__ */ new Set([
      f.start,
      f.exit,
      ...f.needs,
      ...f.loot.map((l) => l.cell),
      ...f.lasers.flatMap((l) => l.cells)
    ]);
    const good = spans.filter((s2) => {
      if (s2.axis === "v" && (Math.floor(s2.cells[0] / W) === 2 || Math.floor(s2.cells[s2.cells.length - 1] / W) === 11)) return false;
      if (s2.cells.some((c) => busy.has(c))) return false;
      const block = new Uint8Array(N2);
      s2.cells.forEach((c) => {
        block[c] = 1;
      });
      const d0 = distances(f.grid, f.start), d1 = distances(f.grid, f.start, block);
      const m = f.needs[f.needs.length - 1];
      return d1[m] < 0 || d1[m] > d0[m] + 1 || rng.chance(0.15);
    });
    if (!good.length) return;
    const s = rng.pick(good);
    f.lasers.push({
      cells: s.cells,
      axis: s.axis,
      period: LASER.period,
      on: LASER.on,
      phase: rng.range(0, LASER.period)
    });
  }
  function edgeCell(f, rng, busy) {
    const list = [];
    for (let c = 0; c < N2; c++) {
      if (f.grid[c] || busy.has(c) || dist(c, f.start) < 3.5) continue;
      const x = c % W, y = Math.floor(c / W);
      if (y < 1 || y > 11) continue;
      if (DIRS.some(([dx, dy]) => !inside(x + dx, y + dy) || f.grid[idx(x + dx, y + dy)])) list.push(c);
    }
    return list.length ? rng.pick(list) : -1;
  }
  function lootKinds(n, rng, count) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const r = rng.next() + Math.min(0.25, n * 8e-3);
      out.push(r > 1.05 ? "crown" : r > 0.86 ? "vase" : r > 0.55 ? "ring" : "gem");
    }
    return out;
  }
  function randomFloor(n, seed, draft, ease) {
    const rng = createRng(hashSeed(seed, "floor", n, draft));
    const f = blank(n), D = f.diff;
    hall(f, rng, Math.round(D.blocks));
    f.start = idx(rng.int(1, W - 2), H - 1);
    f.exit = idx(rng.int(1, W - 2), 0);
    const d = connected(f.grid, f.start);
    if (!d) return null;
    const spots = [];
    for (let c = 0; c < N2; c++) if (d[c] >= 8 && dist(c, f.exit) > 2.6 && Math.floor(c / W) < 9) spots.push(c);
    if (!spots.length) return null;
    f.needs = [
      rng.pick(spots)
    ];
    const free = [];
    for (let c = 0; c < N2; c++) if (!f.grid[c] && dist(c, f.start) > 1.9 && dist(c, f.exit) > 1.2 && dist(c, f.needs[0]) > 1.4) free.push(c);
    for (const kind of lootKinds(n, rng, D.loot)) {
      for (let t2 = 0; t2 < 20; t2++) {
        const c = rng.pick(free);
        if (f.loot.some((l) => dist(l.cell, c) < 1.9)) continue;
        f.loot.push({
          cell: c,
          kind
        });
        break;
      }
    }
    if (n >= 11 && rng.chance(0.75)) {
      f.pattern = new Uint8Array(N2);
      for (let k = rng.int(1, 3); k > 0; k--) {
        const w = rng.int(2, 5), h = rng.int(2, 4), x0 = rng.int(0, W - w), y0 = rng.int(1, 11 - h);
        for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) f.pattern[idx(x, y)] = 1;
      }
    }
    if (n >= 18) {
      const single = [];
      for (let c = 0; c < N2; c++) if (f.grid[c] === CASE) single.push(c);
      const k = n === 18 ? 2 : rng.int(0, 3);
      for (let i = 0; i < k && single.length; i++) {
        const c = single.splice(rng.int(0, single.length - 1), 1)[0];
        f.grid[c] = MIRROR;
        f.mirrors.push(c);
      }
    }
    const guards = Math.max(1, countOf(n === 4 ? 2 : D.guards, rng) - ease);
    for (let i = 0; i < guards; i++) {
      const r = makeRoute(f, rng);
      if (!r) continue;
      const speed = D.walk * rng.range(0.88, 1.12);
      let tl = walkTimeline(r.cells, r.loop, speed);
      tl = shifted(tl, rng.range(0, tl.period));
      f.watchers.push(guard(tl, D));
    }
    const cams = Math.max(0, countOf(D.cams, rng) - (ease > 1 ? 1 : 0));
    for (let i = 0; i < cams; i++) addCamera(f, rng);
    const lasers = n === 6 ? 1 : Math.max(0, Math.min(4, countOf(D.lasers, rng)) - (ease > 2 ? 1 : 0));
    for (let i = 0; i < lasers; i++) addLaser(f, rng);
    const busy = /* @__PURE__ */ new Set([
      f.start,
      f.exit,
      ...f.needs,
      ...f.loot.map((l) => l.cell),
      ...f.lasers.flatMap((l) => l.cells)
    ]);
    if (f.lasers.length) {
      f.laserSwitch = edgeCell(f, rng, busy);
      busy.add(f.laserSwitch);
    }
    const dogs = n === 8 ? 1 : Math.max(0, Math.min(3, countOf(D.dogs, rng)) - (ease > 2 ? 1 : 0));
    for (let i = 0; i < dogs; i++) {
      for (let t2 = 0; t2 < 20; t2++) {
        const c = rng.pick(free);
        if (busy.has(c) || dist(c, f.start) < 4.2 || dist(c, f.exit) < 2.2 || f.dogs.some((q) => dist(q.cell, c) < 4)) continue;
        if (f.watchers.some((w) => w.walks && w.tl.xs.some((x, i2) => i2 % 10 === 0 && Math.hypot(x - cx(c), w.tl.ys[i2] - cy(c)) < 0.9))) continue;
        f.dogs.push({
          cell: c,
          a: rng.range(0, 6.28)
        });
        busy.add(c);
        break;
      }
    }
    if (n >= 14 && (n === 14 || rng.chance(0.4))) {
      f.dark = true;
      f.lightSwitch = edgeCell(f, rng, busy);
    }
    return f;
  }
  function bossFloor(n, seed, draft, ease) {
    const rng = createRng(hashSeed(seed, "boss", n, draft));
    const f = blank(n), D = f.diff, g = f.grid;
    const round = Math.floor((n / 5 - 1) / 3);
    f.start = idx(4, H - 1);
    f.exit = idx(4, 0);
    const put = (x2, y2, k) => {
      g[idx(x2, y2)] = k;
      g[idx(W - 1 - x2, y2)] = k;
    };
    const cy0 = 6;
    const plans = [
      () => {
        put(2, 4, CASE);
        put(2, 8, CASE);
        put(1, 6, WALL);
        put(0, 10, WALL);
        put(1, 10, WALL);
        put(3, 11, CASE);
        put(0, 2, WALL);
        put(2, 2, CASE);
      },
      () => {
        put(3, 9, WALL);
        put(2, 9, WALL);
        put(1, 7, CASE);
        put(2, 5, WALL);
        put(2, 4, WALL);
        put(0, 3, CASE);
        put(1, 11, CASE);
        put(2, 2, CASE);
      },
      () => {
        put(2, 7, WALL);
        put(2, 5, WALL);
        put(0, 9, CASE);
        put(2, 9, CASE);
        put(3, 11, WALL);
        put(0, 5, CASE);
        put(2, 3, CASE);
        put(0, 11, CASE);
      },
      () => {
        put(1, 8, WALL);
        put(2, 8, WALL);
        put(3, 4, CASE);
        put(1, 5, CASE);
        put(1, 3, WALL);
        put(0, 3, WALL);
        put(3, 10, CASE);
        put(1, 10, CASE);
      }
    ];
    rng.pick(plans)();
    const reach = connected(g, f.start);
    if (!reach) return null;
    const main = idx(4, 2);
    if (g[main]) return null;
    const spots = [];
    for (let c = 0; c < N2; c++) if (!g[c] && dist(c, idx(4, cy0)) > 2.2 && dist(c, f.start) > 3 && dist(c, main) > 2 && dist(c, f.exit) > 2) spots.push(c);
    const seals = [];
    const count = n === 5 ? 2 : 3;
    for (let t2 = 0; t2 < 60 && seals.length < count; t2++) {
      const c = rng.pick(spots);
      if (seals.every((s) => dist(s, c) > 3.2)) seals.push(c);
    }
    if (seals.length < count) return null;
    f.needs = [
      ...seals,
      main
    ];
    for (let t2 = 0; t2 < 30 && f.loot.length < 3; t2++) {
      const c = rng.pick(spots);
      if (![
        ...seals,
        ...f.loot.map((l) => l.cell)
      ].some((s) => dist(s, c) < 1.8)) f.loot.push({
        cell: c,
        kind: rng.chance(0.4) ? "vase" : "ring"
      });
    }
    const x = 4.5, y = cy0 + 0.5;
    const boss = {
      kind: "boss",
      boss: f.boss,
      walks: true,
      cones: [
        0
      ],
      half: D.half + 0.1,
      range: D.range + 1.9
    };
    if (f.boss === "director") {
      boss.tl = jerkTimeline(x, y, rng, Math.max(0.55, 1.35 - round * 0.12 - n * 6e-3));
      boss.jerky = true;
    } else if (f.boss === "double") {
      boss.tl = spinTimeline(x, y, rng, 0.75 + 0.5 * (n / (n + 30)));
      boss.cones = [
        0,
        Math.PI
      ];
      boss.half = D.half * 0.8;
      boss.range = D.range + 1.6;
    } else {
      boss.tl = {
        period: 1,
        n: 30,
        xs: Array(30).fill(x),
        ys: Array(30).fill(y),
        as: Array(30).fill(Math.PI / 2)
      };
      boss.cones = [];
      boss.flash = FLASH.period * (0.72 + 0.28 * (12 / (12 + Math.max(0, n - 10))));
      boss.flashPhase = 0;
    }
    f.watchers.push(boss);
    const extra = Math.max(0, (f.boss === "flash" ? 1 : 0) + round + (n > 20 && rng.chance(0.4) ? 1 : 0) - ease);
    for (let i = 0, t2 = 0; i < extra && t2 < 12; t2++) {
      const r = makeRoute(f, rng);
      if (r && !r.cells.some((c) => dist(c, idx(4, cy0)) < 1.3)) f.watchers.push(guard(shifted(walkTimeline(r.cells, r.loop, D.walk), rng.range(0, 6)), D)), i++;
    }
    return f;
  }
  function lootReachable(f, sol) {
    const seen = new Uint8Array(N2);
    for (const layer of sol.reach) if (layer) {
      for (let i = 0; i < layer.length; i++) if (layer[i]) seen[i % N2] = 1;
    }
    return f.loot.filter((l) => {
      for (let c = 0; c < N2; c++) if (seen[c] && dist(c, l.cell) <= 1.75 && los(f.grid, cx(c), cy(c), cx(l.cell), cy(l.cell))) return true;
      return false;
    });
  }
  function finish2(f, sol, rng) {
    const D = f.diff;
    f.par = sol.par;
    f.limit = Math.round((f.par * D.clock + D.clockPlus) * 2) / 2;
    const k = lootFactor(f.n);
    f.loot = f.loot.map((l, i) => ({
      ...l,
      id: i,
      value: Math.round(LOOT[l.kind] * k)
    }));
    f.mainValue = Math.round(MAIN_LOOT * k * (f.boss ? 2 : 1));
    f.piece = f.worldIndex * PIECES_PER_WORLD + (f.boss ? 4 + (Math.floor(f.n / 5) + 1) % 2 : rng.int(0, 3));
    f.free = f.grid.reduce((s, v) => s + (v === FREE2 ? 1 : 0), 0);
    return f;
  }
  function buildFloor(n, seed) {
    const rng = createRng(hashSeed(seed, "finish", n));
    if (HAND[n]) {
      const f = parseHand(n), sol = solve(f);
      return finish2(f, sol || {
        par: 14,
        reach: []
      }, rng);
    }
    let spare = null;
    for (let draft = 0; draft < 90; draft++) {
      const ease = Math.floor(draft / 9);
      const f = bossOf(n) ? bossFloor(n, seed, draft, ease) : randomFloor(n, seed, draft, ease);
      if (!f) continue;
      const early = exposure(f, 1.2);
      let safe = true;
      for (let k = 0; k < 7; k++) if (early.light[k * N2 + f.start]) safe = false;
      if (!safe && !f.watchers.some((w) => w.flash)) continue;
      const run = runnerAlarm(f, f.diff.fill);
      if (run < 1 && draft < 60) continue;
      const sol = solve(f);
      if (!sol) continue;
      if (!solve(f, {
        t0: 7.3
      })) continue;
      f.draft = draft;
      const loot = lootReachable(f, sol);
      if (loot.length < Math.min(2, f.loot.length)) {
        spare = spare || [
          f,
          sol,
          loot
        ];
        continue;
      }
      f.loot = loot;
      return finish2(f, sol, rng);
    }
    if (spare) {
      spare[0].loot = spare[2];
      return finish2(spare[0], spare[1], rng);
    }
    return finish2(emergency(n), {
      par: 14,
      reach: []
    }, rng);
  }
  function emergency(n) {
    const f = parseHand(2);
    return {
      ...f,
      n,
      world: worldOf(n),
      worldIndex: worldIndex(n),
      diff: difficulty(n),
      boss: null,
      emergency: true
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/core/sim.js
  var TAU6 = Math.PI * 2;
  function createRun({ seed = 1, start = 1, last = Infinity, tutorial = false, daily = false } = {}) {
    const rng = createRng(hashSeed(seed, "run"));
    const run = {
      seed,
      start,
      last,
      tutorial,
      daily,
      phase: "play",
      t: 0,
      floorT: 0,
      clock: 0,
      floorNo: start,
      floor: null,
      cleared: 0,
      clearedFloors: 0,
      player: null,
      guards: [],
      dogs: [],
      lights: true,
      darkT: 0,
      laserOff: false,
      locked: false,
      tail: true,
      revived: false,
      taken: [],
      needsLeft: 0,
      open: false,
      loot: 0,
      combo: 0,
      comboT: 0,
      extras: 0,
      nextExtra: 0,
      clockOut: false,
      phaseT: 0,
      result: null,
      events: [],
      pieces: [],
      stats: {
        stars: 0,
        unseen: 0,
        fast: 0,
        allLoot: 0,
        grabs: 0,
        close: 0,
        seen: 0,
        hides: 0,
        bosses: 0,
        tails: 0,
        perfect: 0,
        lights: 0,
        switches: 0,
        bestCombo: 0,
        worldStars: [
          0,
          0,
          0,
          0,
          0
        ],
        worldFloors: [
          0,
          0,
          0,
          0,
          0
        ]
      }
    };
    const emit = (type, data) => run.events.push({
      type,
      ...data
    });
    let floorSeen = 0, flashT = -1, closeCool = 0;
    function enterFloor(n, keep = null) {
      const f = keep || buildFloor(n, seed);
      run.floorNo = n;
      run.floor = f;
      if (!keep) {
        run.taken = f.loot.map(() => false);
        run.gotNeeds = f.needs.map(() => false);
        run.open = false;
        run.clock = f.limit;
        run.clockOut = false;
        run.laserOff = false;
        floorSeen = 0;
        run.floorHits = 0;
      } else run.clock = Math.max(run.clock, f.limit * 0.5);
      run.clockOut = run.clock <= 0;
      run.floorT = 0;
      run.lights = !f.dark;
      run.darkT = 0;
      run.combo = 0;
      run.comboT = 0;
      run.locked = false;
      run.nextExtra = NIGHT.first;
      run.extras = 0;
      run.player = {
        x: cx(f.start),
        y: cy(f.start),
        vx: 0,
        vy: 0,
        a: -Math.PI / 2,
        mag: 0,
        still: 1,
        cam: 1,
        tongue: null,
        safe: PLAYER.safeStart,
        noise: 0,
        wasHidden: true
      };
      run.guards = f.watchers.map((w, i) => {
        const g = {
          w,
          i,
          kind: w.kind,
          walks: w.walks,
          cones: w.cones,
          half: w.half,
          range: w.range,
          pt: 0,
          state: "patrol",
          st: 0,
          x: 0,
          y: 0,
          a: 0,
          alert: 0,
          peak: 0,
          seen: false,
          unseenT: 9,
          known: false,
          lx: 0,
          ly: 0,
          path: null,
          pi: 0,
          speed: f.diff.walk,
          near: 9
        };
        poseAt(w.tl, 0, g);
        return g;
      });
      run.dogs = f.dogs.map((d) => ({
        cell: d.cell,
        x: cx(d.cell),
        y: cy(d.cell),
        a: d.a,
        state: "sleep",
        wake: 0,
        st: 0,
        path: null,
        pi: 0
      }));
      flashT = -1;
      run.phase = "play";
      run.phaseT = 0;
      if (!keep) emit("floor", {
        n,
        world: f.world,
        boss: f.boss
      });
    }
    const targets = () => {
      const f = run.floor, out = [];
      f.needs.forEach((c, i) => {
        if (run.gotNeeds[i]) return;
        const isMain = i === f.needs.length - 1;
        if (isMain && run.gotNeeds.some((g, k) => !g && k < i)) return;
        out.push({
          kind: isMain ? "main" : "seal",
          i,
          x: cx(c),
          y: cy(c)
        });
      });
      f.loot.forEach((l, i) => {
        if (!run.taken[i]) out.push({
          kind: "loot",
          i,
          x: cx(l.cell),
          y: cy(l.cell)
        });
      });
      if (f.laserSwitch >= 0 && !run.laserOff && f.lasers.length) out.push({
        kind: "laser",
        i: 0,
        x: cx(f.laserSwitch),
        y: cy(f.laserSwitch)
      });
      if (f.lightSwitch >= 0 && run.darkT <= 0) out.push({
        kind: "light",
        i: 0,
        x: cx(f.lightSwitch),
        y: cy(f.lightSwitch)
      });
      return out;
    };
    run.target = () => {
      const p = run.player, f = run.floor;
      let best = null, bd = PLAYER.tongueReach;
      for (const t2 of targets()) {
        const d = Math.hypot(t2.x - p.x, t2.y - p.y);
        if (d < bd && los(f.grid, p.x, p.y, t2.x, t2.y)) {
          bd = d;
          best = t2;
        }
      }
      return best;
    };
    function take(t2, byTongue) {
      const f = run.floor;
      if (t2.kind === "laser") {
        if (run.laserOff) return;
        run.laserOff = true;
        run.stats.switches++;
        emit("switch", {
          x: t2.x,
          y: t2.y,
          what: "laser"
        });
        return;
      }
      if (t2.kind === "light") {
        run.darkT = DARK.time;
        run.stats.lights++;
        emit("switch", {
          x: t2.x,
          y: t2.y,
          what: "light"
        });
        return;
      }
      let value;
      if (t2.kind === "loot") {
        if (run.taken[t2.i]) return;
        run.taken[t2.i] = true;
        value = f.loot[t2.i].value;
      } else {
        if (run.gotNeeds[t2.i]) return;
        run.gotNeeds[t2.i] = true;
        value = t2.kind === "main" ? f.mainValue : Math.round(f.mainValue * 0.15);
      }
      run.combo = run.comboT > 0 ? run.combo + 1 : 1;
      run.comboT = PLAYER.grabCombo;
      run.stats.bestCombo = Math.max(run.stats.bestCombo, run.combo);
      run.stats.grabs++;
      const gain = Math.round(value * (1 + 0.25 * (run.combo - 1)));
      run.loot += gain;
      emit("grab", {
        x: t2.x,
        y: t2.y,
        what: t2.kind,
        item: t2.kind === "loot" ? f.loot[t2.i].kind : t2.kind,
        value: gain,
        combo: run.combo,
        byTongue
      });
      if (t2.kind === "seal" && run.gotNeeds.slice(0, -1).every(Boolean)) emit("unsealed", {
        x: cx(f.needs[f.needs.length - 1]),
        y: cy(f.needs[f.needs.length - 1])
      });
      if (t2.kind === "main") {
        run.open = true;
        if (!run.pieces.includes(f.piece)) run.pieces.push(f.piece);
        emit("open", {
          x: cx(f.exit),
          y: cy(f.exit),
          piece: f.piece
        });
      }
    }
    function pushOut(o, r) {
      const g = run.floor.grid;
      o.x = Math.max(r, Math.min(W - r, o.x));
      o.y = Math.max(r, Math.min(H - r, o.y));
      for (let pass = 0; pass < 2; pass++) {
        const x0 = Math.floor(o.x), y0 = Math.floor(o.y);
        for (let y = y0 - 1; y <= y0 + 1; y++) for (let x = x0 - 1; x <= x0 + 1; x++) {
          if (!inside(x, y) || !g[y * W + x]) continue;
          const qx = Math.max(x, Math.min(x + 1, o.x)), qy = Math.max(y, Math.min(y + 1, o.y));
          const dx = o.x - qx, dy = o.y - qy, d = Math.hypot(dx, dy);
          if (d >= r) continue;
          if (d > 1e-6) {
            o.x = qx + dx / d * r;
            o.y = qy + dy / d * r;
          } else {
            const l = o.x - x, rr = x + 1 - o.x, u = o.y - y, dn = y + 1 - o.y, m = Math.min(l, rr, u, dn);
            if (m === l) o.x = x - r;
            else if (m === rr) o.x = x + 1 + r;
            else if (m === u) o.y = y - r;
            else o.y = y + 1 + r;
          }
        }
      }
    }
    function movePlayer(dt, inp) {
      const p = run.player;
      const ix = Number.isFinite(inp.mx) ? inp.mx : 0, iy = Number.isFinite(inp.my) ? inp.my : 0;
      const len = Math.hypot(ix, iy) || 1;
      let mag = Math.min(1, Math.hypot(ix, iy));
      if (mag < PLAYER.minMag) mag = 0;
      const tx = ix / len * mag * PLAYER.speed, ty = iy / len * mag * PLAYER.speed;
      const k = Math.min(1, dt * 18);
      p.vx += (tx - p.vx) * k;
      p.vy += (ty - p.vy) * k;
      if (!mag && Math.hypot(p.vx, p.vy) < 0.25) {
        p.vx = 0;
        p.vy = 0;
      }
      const ox = p.x, oy = p.y;
      if (p.vx || p.vy) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        pushOut(p, PLAYER.radius);
        const v = Math.hypot(p.vx, p.vy);
        if (v > 0.2) {
          const goal = Math.atan2(p.vy, p.vx);
          p.a += angDiff(goal, p.a) * Math.min(1, dt * 14);
        }
      }
      p.speed = Math.hypot(p.x - ox, p.y - oy) / dt;
      p.mag = mag;
      if (mag) {
        p.still = 0;
        p.cam = Math.max(0, p.cam - dt * 14);
      } else {
        p.still += dt;
        const f = run.floor, need = f.pattern && f.pattern[cellAt(p.x, p.y)] ? PLAYER.hideTimePattern : PLAYER.hideTime;
        p.hideNeed = need;
        const before = p.cam;
        p.cam = Math.min(1, p.cam + dt / need);
        if (before < 1 && p.cam >= 1) {
          run.stats.hides++;
          emit("hidden", {
            x: p.x,
            y: p.y
          });
        }
      }
      p.safe = Math.max(0, p.safe - dt);
      for (const t2 of targets()) if (t2.kind !== "laser" && t2.kind !== "light" && Math.hypot(t2.x - p.x, t2.y - p.y) < 0.45) take(t2, false);
    }
    function tongue(dt, press) {
      const p = run.player;
      if (press && !p.tongue) {
        const t2 = run.target();
        p.tongue = {
          t: 0,
          x: t2 ? t2.x : p.x + Math.cos(p.a) * 1.2,
          y: t2 ? t2.y : p.y + Math.sin(p.a) * 1.2,
          target: t2,
          done: false
        };
        emit("tongue", {
          x: p.x,
          y: p.y,
          hit: !!t2
        });
      }
      if (p.tongue) {
        p.tongue.t += dt;
        if (!p.tongue.done && p.tongue.t >= PLAYER.tongueOut) {
          p.tongue.done = true;
          if (p.tongue.target) take(p.tongue.target, true);
        }
        if (p.tongue.t >= PLAYER.tongueOut + PLAYER.tongueBack) p.tongue = null;
      }
    }
    const exposed = () => {
      const p = run.player;
      if (p.safe > 0) return 0;
      let e = p.mag ? p.mag < PLAYER.slow ? 0.55 : 1 : 0.7;
      e *= 1 - p.cam;
      if (p.tongue && p.cam > 0.5) e = Math.max(e, 0.35);
      return e;
    };
    run.exposed = exposed;
    const coneRange = (g) => g.range * (run.darkT > 0 ? DARK.range : 1);
    run.coneRange = coneRange;
    function looksAt(g, x, y) {
      let d = 0;
      if (g.kind === "night") return seesPoint(run.floor.grid, [], g.x, g.y, 0, Math.PI, NIGHT.radius, x, y);
      for (const o of g.cones) {
        const r = seesPoint(run.floor.grid, run.floor.mirrors, g.x, g.y, g.a + o, g.half, coneRange(g), x, y);
        if (r && (!d || r < d)) d = r;
      }
      return d;
    }
    function follow(o, speed, dt) {
      if (!o.path || o.pi >= o.path.length) return true;
      let left = speed * dt;
      while (left > 0 && o.pi < o.path.length) {
        const tx = cx(o.path[o.pi]), ty = cy(o.path[o.pi]);
        const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy);
        if (d > 0.02) o.a += Math.max(-GUARD.turn * 1.6 * dt, Math.min(GUARD.turn * 1.6 * dt, angDiff(Math.atan2(dy, dx), o.a)));
        if (d <= left) {
          o.x = tx;
          o.y = ty;
          o.pi++;
          left -= d;
        } else {
          o.x += dx / d * left;
          o.y += dy / d * left;
          left = 0;
        }
      }
      return o.pi >= o.path.length;
    }
    function route(o, x, y) {
      const g = run.floor.grid, from = cellAt(o.x, o.y), to = cellAt(x, y);
      const p = pathTo(g, from, to, o.i || 0);
      o.path = p;
      o.pi = p && p.length > 1 ? 1 : 0;
    }
    function chase(g, x, y, known, pause = GUARD.startle) {
      if (!g.walks) return;
      if (g.state === "chase" || g.state === "startle") {
        g.lx = x;
        g.ly = y;
        g.known = g.known || known;
        return;
      }
      g.state = "startle";
      g.st = pause;
      g.known = known;
      g.lx = x;
      g.ly = y;
      g.alert = 1;
      g.path = null;
      run.stats.seen++;
      floorSeen++;
      emit("alarm", {
        x: g.x,
        y: g.y,
        who: g.kind
      });
    }
    run.nearestGuard = (x, y) => {
      let best = null, bd = 1e9;
      const d = distances(run.floor.grid, cellAt(x, y));
      for (const g of run.guards) {
        if (!g.walks) continue;
        const v = d[cellAt(g.x, g.y)];
        if (v >= 0 && v < bd) {
          bd = v;
          best = g;
        }
      }
      return best;
    };
    function callGuards(x, y, from) {
      const g = run.nearestGuard(x, y);
      if (g) chase(g, x, y, false, 0.35);
      else {
        run.stats.seen++;
        floorSeen++;
      }
      emit("called", {
        x,
        y,
        from
      });
    }
    function stepGuard(g, dt) {
      const p = run.player, f = run.floor, D = f.diff;
      const d = Math.hypot(p.x - g.x, p.y - g.y);
      const e = exposed();
      const look = looksAt(g, p.x, p.y);
      const seen = look > 0 && e > 0;
      g.seen = look > 0;
      g.unseenT = seen ? 0 : g.unseenT + dt;
      const calm = g.state !== "chase" && g.state !== "startle";
      if (calm) {
        if (seen) {
          const near = look < 1.3 ? 2.1 : look > coneRange(g) * 0.75 ? 0.65 : 1;
          const soft2 = run.tutorial && f.n <= 3 ? 0.55 : 1;
          const was = g.alert;
          g.alert = Math.min(1, g.alert + e * near * soft2 * dt / D.fill);
          g.lx = p.x;
          g.ly = p.y;
          if (was < 0.12 && g.alert >= 0.12) emit("notice", {
            x: g.x,
            y: g.y,
            who: g.kind
          });
          if (g.alert >= 1) {
            if (g.kind === "cam") {
              g.alert = 0.25;
              g.st = 1.2;
              callGuards(p.x, p.y, "cam");
            } else chase(g, p.x, p.y, true);
          }
        } else {
          g.alert = Math.max(0, g.alert - GUARD.decay * dt);
          if (g.peak > 0.82 && g.alert < 0.45 && g.kind !== "cam") closeCall(g);
        }
        g.peak = Math.max(g.alert, g.alert <= 0.02 ? 0 : g.peak);
      }
      if (g.kind === "cam") {
        g.pt += dt;
        poseAt(g.w.tl, g.pt, g);
        return;
      }
      switch (g.state) {
        case "patrol":
          if (g.kind === "night") {
            nightWalk(g, dt);
            break;
          }
          g.pt += dt;
          poseAt(g.w.tl, g.pt, g);
          if (g.kind === "guard" && g.peak >= GUARD.curiousAt && g.unseenT > 0.3 && g.alert < g.peak - 0.1) {
            g.state = "curious";
            g.st = 0;
            route(g, g.lx, g.ly);
            emit("curious", {
              x: g.x,
              y: g.y
            });
          }
          break;
        case "curious": {
          const dd = Math.hypot(g.lx - g.x, g.ly - g.y);
          if (dd < GUARD.curiousStop && los(f.grid, g.x, g.y, g.lx, g.ly) || follow(g, GUARD.walk, dt)) {
            g.st += dt;
            g.a += angDiff(Math.atan2(g.ly - g.y, g.lx - g.x) + Math.sin(g.st * 4) * 0.5, g.a) * Math.min(1, dt * 8);
            if (g.st > GUARD.curiousLook) goBack(g);
          }
          break;
        }
        case "startle":
          g.st -= dt;
          g.a += angDiff(Math.atan2(g.ly - g.y, g.lx - g.x), g.a) * Math.min(1, dt * 10);
          if (g.st <= 0) {
            g.state = "chase";
            g.st = 0;
            g.repath = 0;
          }
          break;
        case "chase": {
          g.st += dt;
          const clearSight = d < 7 && los(f.grid, g.x, g.y, p.x, p.y);
          if (g.known && !clearSight) {
            g.lostT = (g.lostT || 0) + dt;
            if (g.lostT > 0.12) g.known = false;
          } else g.lostT = 0;
          if (!g.known && clearSight && p.cam < 0.9 && p.safe <= 0) g.known = true;
          if (g.known) {
            g.lx = p.x;
            g.ly = p.y;
          }
          g.near = Math.min(g.near, d);
          g.repath -= dt;
          if (g.repath <= 0) {
            g.repath = 0.14;
            route(g, g.lx, g.ly);
          }
          const done = follow(g, D.chase * (g.kind === "boss" ? 0.94 : 1), dt);
          if (done && g.known && d < 1.2) {
            const k = Math.min(1, D.chase * dt / Math.max(0.01, d));
            g.x += (p.x - g.x) * k;
            g.y += (p.y - g.y) * k;
          } else if (done && !g.known) {
            g.state = "search";
            g.st = 0;
            g.path = null;
          }
          if (g.st > 14) goBack(g);
          break;
        }
        case "search":
          g.st += dt;
          g.a += Math.sin(g.st * 2.7) * 2.6 * dt;
          if (seen) {
            g.alert = 1;
            g.state = "chase";
            g.known = true;
            g.st = 0;
            g.repath = 0;
            emit("again", {
              x: g.x,
              y: g.y
            });
            break;
          }
          if (g.st > GUARD.searchTime) {
            if (g.near < 1.5 || d < 1.4) closeCall(g, true);
            emit("gaveup", {
              x: g.x,
              y: g.y
            });
            goBack(g);
          }
          break;
        case "return":
          if (follow(g, GUARD.walk * 1.2, dt)) {
            const q = poseAt(g.w.tl, g.pt, {});
            g.a += Math.max(-GUARD.turn * dt, Math.min(GUARD.turn * dt, angDiff(q.a, g.a)));
            const dx = q.x - g.x, dy = q.y - g.y, l = Math.hypot(dx, dy), m = Math.min(l, GUARD.walk * dt);
            if (l > 0.01) {
              g.x += dx / l * m;
              g.y += dy / l * m;
            }
            if (l < 0.03 && Math.abs(angDiff(q.a, g.a)) < 0.08) {
              g.state = "patrol";
              g.peak = 0;
            }
          }
          break;
        default:
      }
      if (p.safe > 0) return;
      if (g.state === "chase" && d < GUARD.touch) {
        caught(g.kind, g);
        return;
      }
      if (d < GUARD.bump && g.state !== "startle" && g.state !== "chase") {
        emit("bump", {
          x: g.x,
          y: g.y
        });
        g.lx = p.x;
        g.ly = p.y;
        chase(g, p.x, p.y, true, GUARD.bumpStartle);
      }
    }
    function goBack(g) {
      if (g.kind === "night") {
        g.state = "patrol";
        g.path = null;
        g.alert = 0;
        g.near = 9;
        return;
      }
      const q = poseAt(g.w.tl, g.pt, {});
      g.state = "return";
      g.alert = 0;
      g.peak = 0;
      g.near = 9;
      g.known = false;
      route(g, q.x, q.y);
    }
    function closeCall(g, big = false) {
      g.peak = 0;
      if (closeCool > 0) return;
      closeCool = 4;
      run.stats.close++;
      emit("close", {
        x: run.player.x,
        y: run.player.y,
        big
      });
    }
    function addNight() {
      const f = run.floor, p = run.player;
      const far = (c) => Math.hypot(cx(c) - p.x, cy(c) - p.y);
      const at = far(f.start) > 3 ? f.start : f.exit;
      const g = {
        w: null,
        i: run.guards.length,
        kind: "night",
        walks: true,
        cones: [
          0
        ],
        half: Math.PI,
        range: NIGHT.radius,
        pt: 0,
        state: "patrol",
        st: 0,
        x: cx(at),
        y: cy(at),
        a: Math.PI / 2,
        alert: 0,
        peak: 0,
        seen: false,
        unseenT: 9,
        known: false,
        lx: 0,
        ly: 0,
        path: null,
        pi: 0,
        near: 9,
        hops: 0,
        born: run.t
      };
      run.guards.push(g);
      run.extras++;
      emit("night", {
        x: g.x,
        y: g.y,
        n: run.extras
      });
    }
    function nightWalk(g, dt) {
      const p = run.player, f = run.floor;
      if (g.path && !follow(g, NIGHT.speed + f.diff.walk * 0.25, dt)) return;
      g.hops++;
      if (g.hops % 3 === 0) {
        route(g, p.x, p.y);
        return;
      }
      const d = distances(f.grid, cellAt(p.x, p.y)), near = [];
      for (let c = 0; c < d.length; c++) if (d[c] >= 1 && d[c] <= 3) near.push(c);
      if (near.length) {
        const c = near[Math.floor(rng.next() * near.length)];
        route(g, cx(c), cy(c));
      }
    }
    function stepDog(o, dt) {
      const p = run.player, d = Math.hypot(p.x - o.x, p.y - o.y);
      o.st += dt;
      if (o.state === "sleep") {
        const loud = p.safe <= 0 && p.mag >= PLAYER.slow && p.speed > 0.6 && d < DOG.hear;
        o.wake = loud ? o.wake + dt / DOG.wake : Math.max(0, o.wake - dt * 0.8);
        if (d < 0.6 && p.safe <= 0) o.wake = 1;
        if (o.wake >= 1) {
          o.state = "bark";
          o.st = 0;
          o.wake = 1;
          run.stats.seen++;
          floorSeen++;
          emit("bark", {
            x: o.x,
            y: o.y
          });
        }
        return;
      }
      if (o.state === "bark") {
        o.a += angDiff(Math.atan2(p.y - o.y, p.x - o.x), o.a) * Math.min(1, dt * 9);
        if (o.st > DOG.bark) {
          o.state = "hunt";
          o.st = 0;
          o.repath = 0;
        }
        return;
      }
      if (o.state === "hunt") {
        o.repath -= dt;
        if (o.repath <= 0) {
          o.repath = 0.16;
          route(o, p.x, p.y);
        }
        const done = follow(o, DOG.speed, dt);
        if (done && d < 1.2) {
          const k = Math.min(1, DOG.speed * dt / Math.max(0.01, d));
          o.x += (p.x - o.x) * k;
          o.y += (p.y - o.y) * k;
        }
        if (d < GUARD.touch - 0.05 && p.safe <= 0) {
          caught("dog", o);
          return;
        }
        if (o.st > DOG.chase || d > DOG.giveUp) {
          o.state = "home";
          o.path = null;
          route(o, cx(o.cell), cy(o.cell));
          emit("dogtired", {
            x: o.x,
            y: o.y
          });
        }
        return;
      }
      if (follow(o, 1.6, dt)) {
        o.state = "sleep";
        o.wake = 0;
      }
    }
    function caught(by, who) {
      if (run.phase !== "play") return;
      run.floorHits++;
      run.phaseT = 0;
      run.caughtBy = by;
      const free = run.tutorial && run.floorNo <= 2;
      if (run.tail || free) {
        if (!free) {
          run.tail = false;
          run.stats.tails++;
        }
        run.phase = "caught";
        who.held = true;
        emit("tail", {
          x: run.player.x,
          y: run.player.y,
          by,
          free
        });
      } else {
        run.phase = "over";
        emit("over", {
          x: run.player.x,
          y: run.player.y,
          by
        });
      }
    }
    run.revive = () => {
      if (run.phase !== "over" || run.revived) return false;
      run.revived = true;
      run.tail = true;
      enterFloor(run.floorNo, run.floor);
      emit("revived", {});
      return true;
    };
    function finishFloor() {
      const f = run.floor;
      const fast = !run.clockOut, unseen = floorSeen === 0 && run.floorHits === 0, all = run.taken.every(Boolean);
      const stars = (fast ? 1 : 0) + (unseen ? 1 : 0) + (all ? 1 : 0);
      const bonus = (fast ? BONUS.clock + Math.floor(Math.max(0, run.clock)) * BONUS.perSecond : 0) + (unseen ? BONUS.unseen : 0) + (all ? BONUS.all : 0);
      run.loot += bonus;
      const st = run.stats;
      st.stars += stars;
      if (unseen) st.unseen++;
      if (fast) st.fast++;
      if (all) st.allLoot++;
      if (stars === 3) st.perfect++;
      if (f.boss) st.bosses++;
      st.worldStars[f.worldIndex] += stars;
      st.worldFloors[f.worldIndex]++;
      run.clearedFloors++;
      run.cleared = Math.max(run.cleared, f.n);
      const grown = !run.tail && f.n % TAIL_EVERY === 0;
      if (grown) run.tail = true;
      run.result = {
        n: f.n,
        fast,
        unseen,
        all,
        stars,
        bonus,
        time: run.floorT,
        grown,
        boss: f.boss,
        piece: f.piece
      };
      run.phase = f.n >= run.last ? "done" : "lift";
      run.phaseT = 0;
      emit("cleared", run.result);
    }
    run.step = (dt, inp = {}) => {
      run.events.length = 0;
      if (run.phase === "over" || run.phase === "done") return;
      run.t += dt;
      run.phaseT += dt;
      if (run.phase === "lift") {
        if (run.phaseT >= LIFT_TIME) enterFloor(run.floorNo + 1);
        return;
      }
      if (run.phase === "caught") {
        if (run.phaseT >= CAUGHT_TIME) enterFloor(run.floorNo, run.floor);
        return;
      }
      const f = run.floor, p = run.player;
      run.floorT += dt;
      closeCool = Math.max(0, closeCool - dt);
      run.comboT = Math.max(0, run.comboT - dt);
      if (run.darkT > 0) {
        run.darkT -= dt;
        if (run.darkT <= 0) {
          run.darkT = 0;
          emit("lights", {});
        }
      }
      movePlayer(dt, inp);
      tongue(dt, !!inp.tongue);
      if (!(run.tutorial && f.n === 1)) {
        const before = run.clock;
        run.clock -= dt;
        if (before > 5 && run.clock <= 5) emit("hurry", {});
        if (run.clock <= 0 && !run.clockOut) {
          run.clockOut = true;
          run.clock = 0;
          emit("timeup", {});
        }
        if (run.clockOut) {
          run.clock = 0;
          run.nextExtra -= dt;
          if (run.nextExtra <= 0 && run.extras < 5 + Math.floor(f.n / 20)) {
            run.nextExtra = f.diff.extraEvery;
            addNight();
          }
        }
      }
      for (const g of run.guards) {
        if (!g.w || !g.w.flash || g.state !== "patrol") continue;
        const u = run.floorT % g.w.flash;
        g.flashIn = g.w.flash - u;
        const count = Math.floor(run.floorT / g.w.flash);
        if (count > flashT) {
          if (flashT >= 0) {
            emit("flash", {
              x: g.x,
              y: g.y
            });
            if (p.safe <= 0 && p.cam < 0.9 && los(f.grid, g.x, g.y, p.x, p.y)) {
              emit("snapped", {
                x: p.x,
                y: p.y
              });
              const other = run.guards.find((q) => q.kind === "guard");
              if (other) chase(other, p.x, p.y, false, 0.3);
              chase(g, p.x, p.y, true, 0.55);
            }
          }
          flashT = Math.max(0, count);
        }
      }
      for (const g of run.guards) {
        stepGuard(g, dt);
        if (run.phase !== "play") return;
      }
      for (const o of run.dogs) {
        stepDog(o, dt);
        if (run.phase !== "play") return;
      }
      if (!run.laserOff && p.safe <= 0) {
        run.laserCool = Math.max(0, (run.laserCool || 0) - dt);
        if (run.laserCool <= 0) for (const l of f.lasers) {
          if (!laserOn(l, run.floorT)) continue;
          const hit = l.axis === "h" ? l.cells.some((c) => Math.abs(cy(c) - p.y) < 0.2 && Math.abs(cx(c) - p.x) < 0.7) : l.cells.some((c) => Math.abs(cx(c) - p.x) < 0.2 && Math.abs(cy(c) - p.y) < 0.7);
          if (hit) {
            run.laserCool = LASER.cooldown;
            emit("laser", {
              x: p.x,
              y: p.y
            });
            callGuards(p.x, p.y, "laser");
            break;
          }
        }
      }
      const wasLocked = run.locked;
      run.locked = run.guards.some((g) => g.state === "chase" || g.state === "startle") || run.dogs.some((o) => o.state === "hunt" || o.state === "bark");
      if (run.open && run.locked !== wasLocked) emit("lock", {
        x: cx(f.exit),
        y: cy(f.exit),
        locked: run.locked
      });
      if (run.open && !run.locked && Math.hypot(cx(f.exit) - p.x, cy(f.exit) - p.y) < 0.5) finishFloor();
    };
    run.laserOn = (l) => !run.laserOff && laserOn(l, run.floorT);
    run.tele = (g) => g.w && g.state === "patrol" ? teleAt(g.w.tl, g.pt) : 0;
    run.nextAngle = (g) => g.w ? nextAngle(g.w.tl, g.pt) : 0;
    run.maxAlert = () => run.guards.reduce((m, g) => Math.max(m, g.state === "chase" || g.state === "startle" ? 1.5 : g.alert), run.dogs.some((o) => o.state === "hunt" || o.state === "bark") ? 1.5 : 0);
    run.seenThisFloor = () => floorSeen > 0 || run.floorHits > 0;
    enterFloor(start);
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/core/bot.js
  var N3 = W * H;
  var SKILLS = {
    beginner: {
      delay: 0.34,
      horizon: 7,
      know: 0.35,
      margin: 0.02,
      blind: 0.2,
      patience: 2.6,
      greed: 1,
      slice: 0.36,
      quiet: 0.4,
      react: 0.42,
      wobble: 0.35
    },
    casual: {
      delay: 0.24,
      horizon: 11,
      know: 0.8,
      margin: 0.06,
      blind: 0.07,
      patience: 5,
      greed: 2,
      slice: 0.34,
      quiet: 0.8,
      react: 0.3,
      wobble: 0.18
    },
    good: {
      delay: 0.1,
      horizon: 20,
      know: 1,
      margin: 0.1,
      blind: 8e-3,
      patience: 14,
      greed: 4,
      slice: 0.33,
      quiet: 1,
      react: 0.16,
      wobble: 0.05
    }
  };
  function createBot(kind = "casual", seed = 1) {
    const S = SKILLS[kind] || SKILLS.casual;
    const rng = createRng(hashSeed("bot", kind, seed));
    let think = 0, dir = null, wait = 0, blindTo = /* @__PURE__ */ new Set(), floorKey = "", knows = /* @__PURE__ */ new Map(), tapCool = 0, mash = {
      mx: 0,
      my: 0,
      t: 0
    }, hold = 0;
    function predict(run, g, h, out) {
      if (g.kind === "cam" || g.state === "patrol" && g.w) {
        const k = knows.get(g.i) ?? 0;
        if (k < S.know || g.kind === "cam") return poseAt(g.w.tl, g.pt - S.delay * (k < S.know ? 0 : 1) + h, out);
        poseAt(g.w.tl, Math.max(0, g.pt - S.delay), out);
        const v = g.kind === "guard" ? run.floor.diff.walk * Math.min(h, 0.8) : 0;
        out.x += Math.cos(out.a) * v;
        out.y += Math.sin(out.a) * v;
        return out;
      }
      out.x = g.x;
      out.y = g.y;
      out.a = g.a;
      if (g.path && g.pi < g.path.length) {
        const k = Math.min(g.path.length - 1, g.pi + Math.floor(h * 1.6));
        out.x = cx(g.path[k]);
        out.y = cy(g.path[k]);
      }
      return out;
    }
    function plan(run) {
      const f = run.floor, p = run.player, grid = f.grid;
      const from = cellAt(p.x, p.y);
      const L2 = S.horizon;
      const memoL = new Int8Array(L2 * 2 * N3 + N3 * 4), memoW = new Int8Array(L2 * 2 * N3 + N3 * 4);
      const poses = [];
      const fine = S.slice / 2;
      const pose = (gi, k) => {
        const key2 = gi * 200 + k;
        return poses[key2] || (poses[key2] = predict(run, run.guards[gi], k * fine, {}));
      };
      const lit = (c, k) => {
        const i = k * N3 + c;
        if (memoL[i]) return memoL[i] > 0;
        let r = false;
        for (let q = 0; q < run.guards.length && !r; q++) {
          const g = run.guards[q];
          if (blindTo.has(g.i)) continue;
          if (g.w && g.w.flash) {
            const u = (run.floorT + k * fine) % g.w.flash;
            if (g.state === "patrol" && (u > g.w.flash - fine - S.react - 0.3 || u < FLASH.window) && los(grid, g.x, g.y, cx(c), cy(c))) r = true;
            continue;
          }
          const o = pose(q, k);
          if (g.kind === "night") {
            if (Math.hypot(o.x - cx(c), o.y - cy(c)) < NIGHT.radius + 0.2) r = true;
            continue;
          }
          for (const off of g.cones) if (seesPoint(grid, f.mirrors, o.x, o.y, o.a + off, g.half + S.margin, run.coneRange(g) + S.margin * 2, cx(c), cy(c))) {
            r = true;
            break;
          }
        }
        memoL[i] = r ? 1 : -1;
        return r;
      };
      const walked = (c, k) => {
        const i = k * N3 + c;
        if (memoW[i]) return memoW[i] > 0;
        let r = false;
        for (let q = 0; q < run.guards.length && !r; q++) {
          const g = run.guards[q];
          if (!g.walks) continue;
          const o = pose(q, k);
          if (Math.hypot(o.x - cx(c), o.y - cy(c)) < 0.95) r = true;
        }
        memoW[i] = r ? 1 : -1;
        return r;
      };
      const open = f.needs.map((c, i) => run.gotNeeds[i] ? -1 : c).filter((c) => c >= 0);
      let goals = open.length ? open.length > 1 ? open.slice(0, -1) : open : [
        f.exit
      ];
      const dStart = distances(grid, from);
      let goal = goals.reduce((a, b) => dStart[b] < dStart[a] ? b : a);
      const calm = run.maxAlert() < 0.4 && !run.clockOut && run.clock > 6;
      if (calm) f.loot.forEach((l, i) => {
        if (!run.taken[i] && dStart[l.cell] >= 0 && dStart[l.cell] <= S.greed && dStart[l.cell] < dStart[goal]) goal = l.cell;
      });
      const reachGoal = goal !== f.exit;
      const dg = distances(grid, goal);
      const lasers = new Int8Array(N3).fill(-1);
      if (!run.laserOff) f.lasers.forEach((l, i) => l.cells.forEach((c) => {
        lasers[c] = i;
      }));
      const nearDog = (c) => run.dogs.some((o) => o.state === "sleep" && Math.hypot(o.x - cx(c), o.y - cy(c)) < DOG.hear + 0.2);
      const onDog = (c) => run.dogs.some((o) => o.state === "sleep" && Math.hypot(o.x - cx(c), o.y - cy(c)) < 0.85);
      const impatient = wait > S.patience;
      const from0 = new Int32Array(L2 * N3 + N3).fill(-1);
      let cur = [
        from
      ];
      const seen = new Uint8Array(L2 * N3 + N3);
      seen[from] = 1;
      let best = {
        score: 1e9,
        key: from
      };
      const reach = 1.8;
      for (let i = 0; i < L2; i++) {
        const next = [];
        for (const c of cur) {
          const key2 = i * N3 + c;
          const danger = lit(c, i * 2) ? 0.4 : 0;
          const at = reachGoal && Math.hypot(cx(c) - cx(goal), cy(c) - cy(goal)) < reach && los(grid, cx(c), cy(c), cx(goal), cy(goal)) ? 0 : dg[c];
          const score = (at < 0 ? 99 : at) + i * 0.12 + danger;
          if (score < best.score) best = {
            score,
            key: key2
          };
          if (at === 0) continue;
          const k = i * 2;
          const put = (q, j) => {
            const nk = (i + j) * N3 + q;
            if (i + j <= L2 && !seen[nk]) {
              seen[nk] = 1;
              from0[nk] = key2;
              if (j === 1) next.push(q);
            }
          };
          if (!walked(c, k + 1) && !walked(c, k + 2)) put(c, 1);
          const x = c % W, y = (c - x) / W;
          for (const [dx, dy] of DIRS) {
            const nx = x + dx, ny = y + dy;
            if (!inside(nx, ny)) continue;
            const q = ny * W + nx;
            if (grid[q] || onDog(q)) continue;
            if (walked(q, k + 1) || walked(q, k + 2) || walked(q, k + 3)) continue;
            const first2 = i === 0 && lit(c, 0);
            if (!impatient && (lit(c, k + 1) && !first2 || lit(q, k + 1) || lit(q, k + 2) || S.know >= 1 && lit(q, k + 3))) continue;
            const la = lasers[q] >= 0 ? lasers[q] : lasers[c];
            if (la >= 0) {
              let ok = true;
              for (let u = 0; u <= 1.9 * S.slice + 0.15; u += 0.1) if (laserOn(f.lasers[la], run.floorT + i * S.slice + u)) {
                ok = false;
                break;
              }
              if (!ok) continue;
            }
            put(q, 1);
          }
        }
        if (!next.length) break;
        cur = next;
      }
      let key = best.key;
      const chain = [
        key
      ];
      while (from0[key] >= 0) {
        key = from0[key];
        chain.push(key);
      }
      chain.reverse();
      let first = chain.length > 1 ? chain[1] % N3 : from;
      if (first === from && [
        1,
        2,
        3,
        4
      ].some((k) => walked(from, k))) {
        const x = from % W, y = (from - x) / W;
        let bs = -1;
        for (const [dx, dy] of DIRS) {
          const nx = x + dx, ny = y + dy;
          if (!inside(nx, ny) || grid[ny * W + nx]) continue;
          const q = ny * W + nx;
          let m = 9;
          run.guards.forEach((g, gi) => {
            if (g.walks) for (const k of [
              1,
              3,
              5
            ]) {
              const o = pose(gi, k);
              m = Math.min(m, Math.hypot(o.x - cx(q), o.y - cy(q)));
            }
          });
          m -= lit(q, 2) ? 0.35 : 0;
          if (m > bs) {
            bs = m;
            first = q;
          }
        }
      }
      return {
        cell: first,
        from,
        quiet: nearDog(first) || nearDog(from)
      };
    }
    function flee(run, hunters) {
      const f = run.floor, p = run.player, from = cellAt(p.x, p.y);
      const own = distances(f.grid, from);
      let best = -1, bs = -1e9;
      const hd = hunters.map((h) => distances(f.grid, cellAt(h.x, h.y)));
      const dExit = run.open ? distances(f.grid, f.exit) : null;
      for (let c = 0; c < N3; c++) {
        if (own[c] < 0 || own[c] > 9) continue;
        let margin = 99, hidden = true;
        hunters.forEach((h, i) => {
          margin = Math.min(margin, hd[i][c] - own[c]);
          if (los(f.grid, h.x, h.y, cx(c), cy(c))) hidden = false;
        });
        if (margin < 1 && c !== from) continue;
        let s = Math.min(margin, 6) * 1.2 + (hidden ? 4 : 0) - own[c] * 0.35;
        if (dExit) s += 9 - dExit[c] * 0.9;
        if (s > bs) {
          bs = s;
          best = c;
        }
      }
      if (best < 0 || best === from) return {
        cell: from,
        from,
        hide: hunters.every((h) => !los(f.grid, h.x, h.y, p.x, p.y))
      };
      const d = distances(f.grid, best), x = from % W, y = (from - x) / W;
      for (const [dx, dy] of DIRS) {
        const nx = x + dx, ny = y + dy;
        if (inside(nx, ny) && d[ny * W + nx] >= 0 && d[ny * W + nx] < d[from]) return {
          cell: ny * W + nx,
          from
        };
      }
      return {
        cell: from,
        from
      };
    }
    return {
      kind,
      input(run, dt) {
        const p = run.player, f = run.floor;
        if (kind === "idle") return {
          mx: 0,
          my: 0,
          tongue: false
        };
        if (kind === "masher") {
          mash.t -= dt;
          if (mash.t <= 0) {
            const a = rng.range(0, Math.PI * 2);
            mash = {
              mx: Math.cos(a),
              my: Math.sin(a),
              t: rng.range(0.1, 0.6)
            };
          }
          return {
            mx: mash.mx,
            my: mash.my,
            tongue: rng.chance(0.08)
          };
        }
        if (run.phase !== "play") {
          dir = null;
          return {
            mx: 0,
            my: 0,
            tongue: false
          };
        }
        const key = run.floorNo + "/" + run.floorHits;
        if (key !== floorKey) {
          floorKey = key;
          knows = /* @__PURE__ */ new Map();
          run.guards.forEach((g) => knows.set(g.i, rng.next()));
          blindTo = /* @__PURE__ */ new Set();
          wait = 0;
          dir = null;
          think = kind === "runner" ? 0 : 0.35;
        }
        tapCool -= dt;
        think -= dt;
        hold -= dt;
        let tongue = false;
        const t2 = run.target();
        if (t2 && tapCool <= 0 && t2.kind !== "light" && !p.tongue && (kind === "runner" || run.maxAlert() < 0.6 || t2.kind === "main")) {
          const d = Math.hypot(t2.x - p.x, t2.y - p.y);
          if (d < 1.95 && (t2.kind !== "laser" || kind !== "runner")) {
            tongue = true;
            tapCool = 0.3 + S.delay;
          }
        }
        if (think <= 0) {
          think = 0.1 + rng.range(0, 0.05) + S.delay * 0.25;
          if (kind !== "runner") {
            for (const g of run.guards) if (!blindTo.has(g.i)) {
              if (rng.chance(S.blind * 0.13)) blindTo.add(g.i);
            } else if (rng.chance(0.12)) blindTo.delete(g.i);
          }
          const hunters = run.guards.filter((g) => g.state === "chase" || g.state === "startle").concat(run.dogs.filter((o) => o.state === "hunt" || o.state === "bark"));
          let m;
          if (kind === "runner") {
            const open = f.needs.filter((c, i) => !run.gotNeeds[i]);
            const goal = open.length ? open[0] : f.exit, d = distances(f.grid, goal), from = cellAt(p.x, p.y);
            let cell = from;
            for (const [dx, dy] of DIRS) {
              const x = from % W + dx, y = Math.floor(from / W) + dy;
              if (inside(x, y) && d[y * W + x] >= 0 && d[y * W + x] < d[cell]) {
                cell = y * W + x;
                break;
              }
            }
            m = {
              cell,
              from
            };
          } else if (hunters.length) {
            m = flee(run, hunters);
            wait = 0;
          } else {
            m = plan(run);
            const inLight = run.guards.some((g) => g.seen && !blindTo.has(g.i));
            if (inLight && m.cell !== m.from && wait < S.patience && !run.guards.some((g) => g.walks && Math.hypot(g.x - p.x, g.y - p.y) < 1.5)) m.cell = m.from;
          }
          const goTo = m.cell;
          const mid = m.cell === m.from;
          wait = mid ? wait + think : Math.max(0, wait - think * 2);
          if (mid && kind !== "runner") {
            const ox = cx(m.from) - p.x, oy = cy(m.from) - p.y, l = Math.hypot(ox, oy);
            dir = l > 0.14 && !hunters.length && !run.guards.some((g) => g.seen) && !run.guards.some((g) => g.w && g.w.flash && g.flashIn < 0.8) ? {
              mx: ox / l * 0.45,
              my: oy / l * 0.45
            } : null;
          } else {
            const tx = cx(goTo) - p.x + rng.range(-S.wobble, S.wobble) * 0.3, ty = cy(goTo) - p.y + rng.range(-S.wobble, S.wobble) * 0.3, l = Math.hypot(tx, ty) || 1;
            const fast = m.quiet && S.quiet > rng.next() ? 0.45 : 1;
            dir = {
              mx: tx / l * fast,
              my: ty / l * fast
            };
          }
        }
        if (dir && kind !== "runner") {
          const boss = run.guards.find((g) => g.w && g.w.flash && g.state === "patrol");
          if (boss && boss.flashIn < 0.62 - S.delay * 0.7 && los(f.grid, boss.x, boss.y, p.x, p.y)) dir = null;
          if (dir && !run.laserOff) {
            const q = cellAt(p.x + Math.sign(Math.round(dir.mx)) * 0.62, p.y + Math.sign(Math.round(dir.my)) * 0.62), here = cellAt(p.x, p.y);
            if (q !== here && f.lasers.some((l) => l.cells.includes(q) && !l.cells.includes(here) && (run.laserOn(l) || laserOn(l, run.floorT + 0.35)))) dir = null;
          }
        }
        return {
          mx: dir ? dir.mx : 0,
          my: dir ? dir.my : 0,
          tongue
        };
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/meta/rivals.js
  function rivalFor(save) {
    const tier = Math.min(RIVAL.floors.length, Math.max(0, save.rival.tier | 0));
    if (tier < RIVAL.floors.length) return {
      tier,
      look: tier,
      floor: RIVAL.floors[tier],
      coins: RIVAL.coins[tier]
    };
    return {
      tier,
      look: RIVAL.floors.length - 1,
      floor: Math.max(RIVAL.floors[RIVAL.floors.length - 1], save.best.floor) + RIVAL.ahead,
      coins: RIVAL.later
    };
  }
  function recordRival(save, rival, cleared) {
    if (cleared < rival.floor) return {
      beaten: false,
      coins: 0
    };
    save.rival.tier = Math.max(save.rival.tier, Math.min(RIVAL.floors.length, rival.tier + 1));
    save.rival.wins++;
    save.coins += rival.coins;
    return {
      beaten: true,
      coins: rival.coins
    };
  }
  var dailySeed = (day) => hashSeed("chameloot-daily", day);
  var dailyStart = (day) => DAILY.from + dailySeed(day) % DAILY.spread;
  var dailyOptions = (day) => ({
    seed: dailySeed(day),
    start: dailyStart(day),
    last: dailyStart(day) + DAILY.floors - 1,
    daily: true
  });
  var cache = /* @__PURE__ */ new Map();
  function dailyRival(day) {
    if (cache.has(day)) return cache.get(day);
    let run = null, bot = null;
    const R = {
      done: false,
      score: 0,
      step(ms = 6, now = Date.now) {
        if (R.done) return true;
        const end = now() + ms;
        if (!run) {
          run = createRun(dailyOptions(day));
          bot = createBot(DAILY.bot, run.seed);
          return false;
        }
        do {
          for (let i = 0; i < 20 && !R.done; i++) {
            run.step(1 / 60, bot.input(run, 1 / 60));
            if (run.phase === "over" || run.phase === "done" || run.t > 600) {
              R.done = true;
              R.score = Math.max(DAILY.min, Math.round(run.loot * DAILY.share / 10) * 10);
              run = bot = null;
            }
          }
        } while (!R.done && now() < end);
        return R.done;
      },
      finish() {
        while (!R.step(50)) ;
        return R.score;
      }
    };
    cache.set(day, R);
    return R;
  }
  var dailyToday = (save, day) => save.daily.date === day ? save.daily : {
    date: day,
    best: 0,
    runs: 0,
    floors: 0,
    beat: false
  };
  function recordDaily(save, r, day, rivalScore) {
    save.daily = {
      ...dailyToday(save, day)
    };
    const d = save.daily;
    d.runs++;
    const newBest = r.loot > d.best;
    if (newBest) {
      d.best = r.loot;
      d.floors = r.floors;
    }
    const beaten = r.loot > rivalScore, first = beaten && !d.beat;
    if (first) {
      d.beat = true;
      save.coins += DAILY.coins;
      save.stats.dailyWins = (save.stats.dailyWins || 0) + 1;
    }
    return {
      newDaily: newBest,
      dailyBest: d.best,
      beaten,
      bonus: first ? DAILY.coins : 0,
      rivalScore
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/meta/ads.js
  var createAdState = () => ({
    runsSince: 0,
    sessionTime: 0,
    rewardedHere: false,
    doubled: false
  });
  var adsAvailable = (platform) => !!platform && platform.name !== "standalone";
  function runFinished(st, usedRewarded = false) {
    st.runsSince++;
    st.rewardedHere = usedRewarded;
    st.doubled = false;
  }
  var mayShowInterstitial = (st, { great = false } = {}) => st.runsSince >= ADS.every && st.sessionTime >= ADS.firstAfter && !great && !st.rewardedHere;
  var interstitialShown = (st) => {
    st.runsSince = 0;
  };
  var mayRegrow = (run, runsBefore) => !run.daily && !run.tutorial && !run.revived && run.phase === "over" && runsBefore > 0 && run.clearedFloors >= ADS.minFloors;
  var mayDouble = (st, r, runsBefore) => !r.daily && !st.doubled && r.coins > 0 && runsBefore > 0;

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/game.js
  function createGame(env) {
    const { platform, store, audio, music, sfx, renderer, particles, screens, hud, isTouch, reducedMotion } = env, today = env.today || dayKey;
    const settings = () => store.data.settings;
    let state = "title", run = null, bot = null, autopilot = !!env.autopilot, input = null;
    let acc = 0, time = 0, slowT = 0, slowK = 1, shake = 0, vignette = 0, overT = 0, sdkPaused = false, press = false, reach = 0, squash = 0, arrive = 0, walk = 0, stepD = 0, autoT = 0, lastTick = -1, shotCount = 0;
    let tut = null, frameSum = 0, frameN = 0, slowFrames = 0, recordShown = false, rival = null, rivalPassed = false, dailyDay = "", adBusy = false, offerT = 0, last = null;
    const ads = createAdState();
    const vibrate = (ms) => {
      if (settings().haptics) {
        try {
          navigator.vibrate?.(ms);
        } catch {
        }
      }
    };
    const addShake = (v) => {
      if (settings().shake && !reducedMotion) shake = Math.min(1.2, shake + v);
    };
    const slow = (sec, k) => {
      slowT = sec;
      slowK = k;
    };
    function showTitle() {
      state = "title";
      run = null;
      hud.show(false);
      music.setScene("menu");
      music.setWorld("museum");
      music.setBoss(false);
      audio.setPaused(sdkPaused);
      const sv = store.data, streak = checkStreak(sv, today());
      if (ensureTasks(sv, today()) || streak) store.save();
      wearLook();
      screens.title({
        best: sv.best.floor,
        starts: startFloors(sv.best.floor),
        start: sv.startFloor,
        keys: !isTouch(),
        top: screens.topBar(),
        marks: sv.stats.runs > 0 ? [
          {
            n: rivalFor(sv).floor,
            cls: "r" + rivalFor(sv).look
          }
        ] : [],
        daily: sv.tutorial.done && sv.stats.runs > 0 ? screens.dailyBtn(dailyToday(sv, today())) : "",
        menu: sv.stats.runs > 0 ? screens.menuRow() : "",
        bind: (el) => screens.bindMenu(el)
      });
      if (streak && sv.stats.runs > 0) {
        screens.toast(`<b>${t("streak.day", {
          n: streak.day
        })}</b>${coinHtml(streak.coins)}`);
        sfx.star(2);
      }
    }
    const coinHtml = (n) => `<span>${ICONS.coin}+${n}</span>`;
    const wearLook = () => renderer.setLook(lookOf(store.data.cosmetics));
    function chest(after) {
      const res = openChest(store.data);
      if (!res) return;
      store.save(0);
      sfx.unseal();
      screens.chest(res, after);
      setTimeout(() => sfx.record(), 700);
    }
    function wear(id) {
      if (equip(store.data.cosmetics, id)) {
        wearLook();
        store.save();
        sfx.star(1);
      }
    }
    function buyItem(id) {
      if (!buy(store.data, id)) return false;
      wearLook();
      store.save(0);
      sfx.unseal();
      return true;
    }
    function nextStart() {
      const s = startFloors(store.data.best.floor), i = s.indexOf(store.data.startFloor);
      store.data.startFloor = s[(i + 1) % s.length];
      store.save();
      showTitle();
    }
    function showDaily() {
      const day = today();
      screens.daily({
        ...dailyToday(store.data, day),
        options: dailyOptions(day),
        rival: dailyRival(day)
      });
    }
    function playDaily() {
      dailyDay = today();
      play(dailyOptions(dailyDay));
    }
    function nextMark() {
      if (run.daily) return {
        kind: "daily",
        n: run.last - run.floorNo + 1,
        look: 0
      };
      const n = run.floorNo, best = store.data.best.floor, out = [];
      if (rival && !rivalPassed && rival.floor >= n) out.push({
        kind: "rival",
        n: rival.floor,
        look: rival.look
      });
      if (best >= n) out.push({
        kind: "record",
        n: best
      });
      return out.sort((a, b) => a.n - b.n)[0] || null;
    }
    function play(opt) {
      const sv = store.data, tutorial2 = !sv.tutorial.done && !opt;
      run = createRun(opt || {
        seed: env.seed || Math.random() * 1e9 | 0,
        start: tutorial2 ? 1 : sv.startFloor,
        tutorial: tutorial2
      });
      bot = autopilot ? createBot("good", run.seed) : null;
      state = "play";
      acc = slowT = shake = vignette = overT = reach = squash = walk = 0;
      arrive = 1;
      press = false;
      recordShown = false;
      rivalPassed = false;
      rival = run.daily ? null : rivalFor(sv);
      lastTick = -1;
      tut = tutorial2 ? {
        moved: 0,
        hideShown: false
      } : null;
      particles.clear();
      input?.reset();
      screens.hide();
      hud.show(true);
      hud.layout(renderer.size);
      hud.controls(settings().controls, isTouch());
      music.setScene("play");
      audio.setPaused(sdkPaused);
      sfx.doors();
      handle(run.events.slice());
      run.events.length = 0;
    }
    function finishRun() {
      state = "over";
      hud.show(false);
      music.setScene("over");
      const sv = store.data, st = run.stats, before = sv.stats.runs;
      const r = {
        floor: run.cleared,
        floors: run.clearedFloors,
        loot: run.loot,
        stars: st.stars,
        perfect: st.perfect,
        bosses: st.bosses,
        close: st.close,
        hides: st.hides,
        tails: st.tails,
        grabs: st.grabs,
        unseen: st.unseen,
        fast: st.fast,
        worldStars: st.worldStars,
        worldFloors: st.worldFloors,
        time: run.t,
        pieces: run.pieces,
        by: run.caughtBy,
        at: run.floorNo,
        daily: run.daily,
        done: run.phase === "done"
      };
      const res = recordRun(sv, r), duel = r.daily ? recordDaily(sv, r, dailyDay || today(), dailyRival(dailyDay || today()).finish()) : recordRival(sv, rival, r.floor), rew = applyRun(sv, {
        ...r,
        ...res
      }, today()), info = {
        ...r,
        ...res,
        ...duel,
        ...rew,
        rival,
        rivalCoins: r.daily ? 0 : duel.coins
      };
      store.save(0);
      // TODO SDK: Spielstand senden: Bestwert an YouTube (sendScore)
      if (res.newBest) platform.sendScore(sv.best.floor);
      runFinished(ads, run.revived);
      last = {
        ...info,
        great: res.newBest || duel.beaten,
        before
      };
      info.double = adsAvailable(platform) && mayDouble(ads, info, before) ? screens.doubleBtn(rew.coins) : "";
      screens.over({
        ...info,
        extra: screens.rewardBlock(info),
        bind: (el) => screens.bindRewards(el, info),
        best: sv.best.floor,
        no: sv.stats.runs,
        bestText: r.daily ? duel.beaten ? t("daily.beat", {
          n: duel.rivalScore.toLocaleString()
        }) : t("daily.lost", {
          n: duel.rivalScore.toLocaleString()
        }) : !duel.beaten && !res.newBest && rival.floor - r.floor < 6 && rival.floor > r.floor ? t("rival.next", {
          n: rival.floor
        }) : "",
        tip: r.floors < 12 && !r.daily && r.by ? t("over.tip." + (r.by === "cam" ? "guard" : r.by)) : ""
      });
      if (res.newBest || duel.beaten) sfx.record();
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
      if (run.phase === "over" && adsAvailable(platform) && mayRegrow(run, store.data.stats.runs)) {
        state = "offer";
        offerT = 0;
        hud.show(false);
        screens.offer({
          floor: run.floorNo,
          time: ADS.offerTime,
          look: lookOf(store.data.cosmetics)
        });
        return;
      }
      finishRun();
    }
    async function takeOffer() {
      if (state !== "offer" || adBusy) return;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const earned = await runAd(() => platform.showRewarded("regrow_tail"));
      if (state !== "offer") return;
      if (!earned || !run.revive()) {
        finishRun();
        return;
      }
      state = "play";
      overT = acc = slowT = shake = vignette = 0;
      arrive = 1;
      screens.hide();
      hud.show(true);
      hud.layout(renderer.size);
      hud.controls(settings().controls, isTouch());
      input?.reset();
      music.setScene("play");
      sfx.doors();
      handle(run.events.slice());
      run.events.length = 0;
      hud.banner(t("msg.grown"), "turq", 1500);
      if (sdkPaused) togglePause();
    }
    function declineOffer() {
      if (state === "offer" && !adBusy) finishRun();
    }
    async function doubleCoins() {
      if (state !== "over" || adBusy || !last || !mayDouble(ads, last, last.before)) return 0;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const earned = await runAd(() => platform.showRewarded("double_coins"));
      if (!earned) return 0;
      ads.rewardedHere = ads.doubled = true;
      store.data.coins += last.coins;
      store.save(0);
      sfx.record();
      return last.coins * 2;
    }
    async function leaveOver(next) {
      if (adBusy) return;
      // TODO SDK: Werbung: Interstitial nur zwischen zwei Runden (ytgame.ads)
      if (state === "over" && adsAvailable(platform) && mayShowInterstitial(ads, {
        great: last && last.great
      })) {
        await runAd(() => platform.showInterstitial());
        interstitialShown(ads);
      }
      next();
    }
    function togglePause() {
      if (state === "play") {
        state = "paused";
        audio.setPaused(true);
        hud.hand(null);
        hud.stick(null);
        input?.reset();
        screens.pause();
      } else if (state === "paused") resume();
    }
    function resume() {
      if (state !== "paused") return;
      state = "play";
      screens.hide();
      input?.reset();
      audio.setPaused(sdkPaused);
      hud.controls(settings().controls, isTouch());
    }
    const lootCol = (i) => i === "gem" ? TURQ : i === "ring" ? PINK : GOLD;
    function handle(events) {
      for (const e of events) {
        switch (e.type) {
          case "floor": {
            arrive = 1;
            lastTick = -1;
            hud.lift(null);
            music.setWorld(e.world);
            music.setBoss(!!e.boss);
            shotCount = 0;
            const n = FIRST[e.n], sv = store.data;
            if (e.boss) {
              hud.hint({
                director: "boss"
              }[e.boss] || e.boss, t("boss." + e.boss), t(`boss.${e.boss}.t`), "boss", 4200);
              sfx.boss();
            } else if (n && n !== "boss" && n !== "tongue" && n !== "hide") hud.hint({
              dark: "bulb",
              pattern: "pattern",
              mirror: "mirror"
            }[n] || n, t("new." + n), t(`new.${n}.t`), "", 4200);
            else {
              const f = run.floor, has = {
                cam: f.watchers.some((w) => w.kind === "cam"),
                laser: f.lasers.length > 0,
                dog: f.dogs.length > 0,
                mirror: f.mirrors && f.mirrors.length > 0,
                pattern: !!f.pattern,
                dark: f.lightSwitch >= 0
              };
              const k = Object.keys(has).find((x) => has[x] && !sv.met[x]);
              if (k) {
                sv.met[k] = true;
                hud.hint({
                  dark: "bulb"
                }[k] || k, t("new." + k), t(`new.${k}.t`));
              }
            }
            if (n) sv.met[n] = true;
            if (tut && e.n === 3) {
              sv.tutorial.done = true;
              tut = null;
              hud.hand(null);
              store.save();
            }
            break;
          }
          case "tongue":
            sfx.tongue();
            squash = 1;
            break;
          case "grab": {
            const big = e.what === "main";
            sfx.grab(e.combo, big);
            particles.burst(e.x, e.y, [
              lootCol(e.item),
              "#fff",
              GOLD
            ], big ? 26 : 9, big ? 4 : 2.4, big ? 0.16 : 0.1);
            particles.text(e.x, e.y, `+${e.value}`, big ? GOLD : lootCol(e.item), big ? 0.72 : 0.46);
            if (e.combo > 1) particles.text(run.player.x, run.player.y - 0.7, t("msg.combo", {
              n: e.combo
            }), "#fff", 0.4 + Math.min(0.4, e.combo * 0.05), 0.8);
            if (big) {
              slow(0.35, 0.35);
              addShake(0.3);
              particles.ring(e.x, e.y, GOLD, 2.2);
              vibrate(35);
            } else vibrate(8);
            break;
          }
          case "unsealed":
            sfx.unseal();
            particles.burst(e.x, e.y, [
              "#dff4ff",
              "#8fd0ff",
              "#fff"
            ], 22, 3.4, 0.12);
            hud.banner(t("msg.unsealed"), "turq", 900);
            break;
          case "open":
            sfx.open();
            particles.ring(e.x, e.y, TURQ, 2.4, 0.8);
            hud.banner(t(run.locked ? "msg.locked" : "msg.open"), run.locked ? "red" : "turq", 1e3);
            break;
          case "lock":
            if (!e.locked) {
              sfx.open();
              particles.ring(e.x, e.y, TURQ, 2, 0.7);
            }
            break;
          case "switch":
            sfx.switchIt();
            particles.ring(e.x, e.y, e.what === "light" ? "#4ac3ff" : "#ff3b6a", 1.6);
            break;
          case "lights":
            sfx.lights();
            break;
          case "hidden":
            sfx.hidden();
            particles.ring(e.x, e.y, "#8dffd8", 0.9, 0.35);
            if (tut && tut.waiting) {
              tut.waiting = false;
              tut.hideShown = true;
              hud.hand(null);
              hud.banner(t("tut.hidden"), "turq", 1100);
              slowT = 0;
            }
            break;
          case "notice":
            sfx.notice();
            break;
          case "curious":
            sfx.curious();
            break;
          case "alarm":
          case "again":
            sfx.alarm();
            hud.banner(t("msg.alarm"), "red", 800);
            addShake(0.25);
            vibrate(50);
            break;
          case "called":
            sfx.alarm();
            break;
          case "gaveup":
          case "dogtired":
            sfx.close();
            break;
          case "bump":
            sfx.bump();
            particles.burst(e.x, e.y, "#fff", 8, 2, 0.1);
            addShake(0.2);
            break;
          case "close":
            sfx.close();
            slow(0.55, 0.3);
            hud.banner(t("msg.close"), "gold", 900);
            vibrate(20);
            particles.burst(e.x, e.y, [
              "#8dffd8",
              "#fff"
            ], 14, 2.6, 0.1);
            break;
          case "bark":
            sfx.bark();
            hud.banner(t("msg.alarm"), "red", 800);
            addShake(0.2);
            break;
          case "laser":
            sfx.laser();
            vignette = 0.6;
            break;
          case "flash":
            sfx.flash();
            if (!reducedMotion) renderer.flash(time);
            break;
          case "snapped":
            vignette = 0.8;
            break;
          case "hurry":
            sfx.hurry();
            break;
          case "timeup":
            sfx.timeup();
            hud.banner(t("msg.timeup"), "red", 1500);
            break;
          case "night":
            sfx.curious();
            particles.ring(e.x, e.y, "#ffb057", 1.6);
            break;
          case "tail":
            sfx.tail();
            hud.banner(t(e.free ? "msg.free" : "msg.tail"), e.free ? "turq" : "red", 1300);
            addShake(0.7);
            vibrate(90);
            particles.puff(e.x, e.y, "rgba(230,255,220,0.7)", 12);
            particles.burst(e.x, e.y, [
              "#fff",
              GOLD
            ], 16, 3, 0.12);
            hud.hand(null);
            break;
          case "over":
            sfx.over();
            music.setScene("over");
            slow(1.2, 0.4);
            addShake(0.8);
            vibrate(140);
            hud.hand(null);
            break;
          case "cleared": {
            sfx.cleared(e.stars);
            sfx.doors();
            hud.hand(null);
            const next = run.phase === "lift" ? e.n + 1 : 0, fresh = next && worldOf(next) !== worldOf(e.n);
            hud.lift(e, next, fresh ? t("world." + worldOf(next)) : e.grown ? t("msg.grown") : "", (k) => sfx.star(k), lookOf(store.data.cosmetics));
            if (rival && !rivalPassed && e.n >= rival.floor) {
              rivalPassed = true;
              hud.passed(rival.look, t("rival.passed"));
            } else if (!run.daily && !recordShown && store.data.best.floor > 0 && e.n > store.data.best.floor) {
              recordShown = true;
              setTimeout(() => {
                if (state === "play") hud.banner(t("msg.record"), "gold", 1100);
              }, 500);
              sfx.record();
            }
            break;
          }
          default:
        }
      }
    }
    function tutorial() {
      if (!tut || state !== "play" || run.phase !== "play") return;
      const p = run.player, f = run.floor, at = renderer.pointScreen(p.x, p.y), touch = isTouch();
      if (tut.moved < 1.1) {
        const y = Math.min(renderer.size.h - 100, at.y + renderer.size.s * 1.1);
        hud.hand("drag", at.x, y, t(touch ? "tut.drag" : "tut.keys"));
        return;
      }
      const target = run.target();
      if (!tut.tongued && target) {
        const q = renderer.pointScreen(target.x, target.y);
        hud.hand("tap", q.x, q.y, t(touch ? "tut.tap" : "tut.click"));
        if (run.stats.grabs > 0 && run.floorT > 0 && p.tongue) tut.tongued = true;
        return;
      }
      if (f.n >= 2 && !tut.hideShown) {
        const near = run.guards.some((g) => g.kind === "guard" && (g.alert > 0.02 || Math.hypot(g.x - p.x, g.y - p.y) < 3.4 && g.seen));
        if (near && p.mag > 0) {
          tut.waiting = true;
          slow(0.25, 0.22);
        }
        if (tut.waiting) {
          hud.hand("release", at.x, at.y + renderer.size.s * 0.8, t("tut.release"));
          return;
        }
      }
      if (run.open && f.n === 1) {
        const q = renderer.pointScreen(f.exit % 9 + 0.5, Math.floor(f.exit / 9) + 0.5);
        hud.hand("word", q.x, q.y - renderer.size.s * 1.1, t("tut.lift"));
        return;
      }
      hud.hand(null);
    }
    function readInput(dt) {
      if (bot && autopilot) {
        const b = bot.input(run, dt);
        return b;
      }
      const s = input ? input.read() : {
        mx: 0,
        my: 0
      }, [mx, my] = renderer.toRoom(s.mx, s.my), out = {
        mx,
        my,
        tongue: press
      };
      press = false;
      if (settings().autoTongue && !out.tongue) {
        autoT -= dt;
        if (autoT <= 0 && !run.player.tongue) {
          const g = run.target();
          if (g && g.kind !== "light" && run.maxAlert() < 0.3) {
            out.tongue = true;
            autoT = 0.3;
          }
        }
      }
      return out;
    }
    function advance(dt) {
      time += dt;
      if (!adBusy && !sdkPaused) ads.sessionTime += dt;
      if (state === "offer" && !adBusy) {
        offerT += dt;
        screens.offerTime?.(1 - offerT / ADS.offerTime);
        if (offerT > ADS.offerTime) declineOffer();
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
      while (acc >= STEP && steps < 8) {
        acc -= STEP;
        steps++;
        const before = run.player, x = before.x, y = before.y;
        run.step(STEP, readInput(STEP));
        if (run.player === before) {
          const d = Math.hypot(before.x - x, before.y - y);
          walk += d * 9;
          stepD += d;
          if (tut && run.phase === "play") tut.moved += d;
          if (stepD > 0.62) {
            stepD = 0;
            sfx.step(before.mag > PLAYER.slow);
            if (before.mag > 0.8) particles.puff(before.x, before.y + 0.15, "rgba(220,210,255,0.25)", 1);
          }
        }
        handle(run.events);
        if (run.phase === "over") break;
      }
      if (acc > STEP * 4) acc = 0;
      particles.update(dt * scale);
      shake = Math.max(0, shake - dt * 2.6);
      vignette = Math.max(0, vignette - dt * 1.6);
      arrive = Math.max(0, arrive - dt * 2.5);
      squash = Math.max(0, squash - dt * 6);
      const p = run.player, alert = run.phase === "play" ? run.maxAlert() : 0, hunted = alert > 1;
      reach = run.phase === "play" && (p.mag > 0 || run.floorT < 2) ? Math.min(0.8, reach + dt * 4) : Math.max(0, reach - dt * 2.5);
      if (hunted) vignette = Math.max(vignette, 0.5 + 0.2 * Math.sin(time * 7));
      if (alert > 0.08 && !hunted) sfx.warn(alert);
      for (const g of run.guards) if (g.w && g.w.flash && g.state === "patrol" && g.flashIn < 1.25) {
        const k = Math.floor(g.flashIn / 0.42);
        if (k !== shotCount) {
          shotCount = k;
          sfx.shutter(1 - g.flashIn / 1.25);
        }
      }
      if (!run.clockOut && run.clock < 5 && run.phase === "play") {
        const s = Math.ceil(run.clock);
        if (s !== lastTick) {
          lastTick = s;
          sfx.tick();
        }
      }
      for (const o of run.dogs) if (o.state === "sleep" && Math.random() < dt * 0.9) particles.note(o.x + 0.3, o.y - 0.4, "#d8ccff");
      if (run.floor.sleeper >= 0 && Math.random() < dt * 0.7) particles.note(run.floor.sleeper % 9 + 0.7, Math.floor(run.floor.sleeper / 9) - 0.4, "#d8ccff");
      music.setAlarm(hunted);
      music.setLayer(alert > 0.3 ? 2 : run.floorT > 6 || run.open ? 1 : 0);
      hud.update(run);
      hud.mark(nextMark());
      tutorial();
      if (run.phase === "over") {
        overT += dt;
        if (overT > 1.35) ended();
      }
      if (run.phase === "done") {
        overT += dt;
        if (overT > 1.5) ended();
      }
    }
    function doorsNow() {
      if (!run) return 0;
      if (run.phase === "lift" || run.phase === "done") {
        const u = (run.phaseT - 0.3) / 0.4;
        return u <= 0 ? 0 : Math.min(1, u * u * (3 - 2 * Math.min(1, u)));
      }
      if (run.phase === "play" && run.floorT < 0.42 && !run.floorHits && state !== "over") {
        const u = run.floorT / 0.42;
        return 1 - u * u;
      }
      return 0;
    }
    function render(dt = 1 / 60) {
      if (state === "title") {
        renderer.renderTitle(time, dt);
        return;
      }
      const s = shake * 6;
      renderer.render(run, {
        time,
        dt,
        particles,
        walk,
        magpie: rival && !rivalPassed && run.floorNo === rival.floor && run.phase === "play" ? rival.look : -1,
        reach,
        squash,
        arrive,
        vignette,
        doors: doorsNow(),
        shake: s ? {
          x: Math.sin(time * 71) * s,
          y: Math.cos(time * 83) * s
        } : null
      });
    }
    function measure(dt) {
      if (settings().quality !== "auto" || state !== "play") return;
      frameSum += dt;
      frameN++;
      if (frameN < 90) return;
      slowFrames = frameSum / frameN > 0.024 ? slowFrames + 1 : 0;
      frameSum = frameN = 0;
      if (slowFrames >= 2) {
        slowFrames = 0;
        if (renderer.quality === "high") renderer.setQuality("medium");
        else if (renderer.quality === "medium") renderer.setQuality("low");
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
      setInput(i) {
        input = i;
      },
      chest,
      wear,
      buyItem,
      showTitle,
      nextStart,
      play: () => play(),
      restart: () => leaveOver(() => run && run.daily ? playDaily() : play()),
      takeOffer,
      declineOffer,
      doubleCoins,
      get ads() {
        return ads;
      },
      showDaily,
      playDaily,
      jump(n, seed) {
        autopilot = true;
        play({
          seed,
          start: n
        });
      },
      toMenu: () => leaveOver(showTitle),
      resume,
      togglePause,
      advance,
      render,
      measure,
      tongue() {
        if (state === "play") {
          press = true;
          hud.pressTongue();
        }
      },
      layout() {
        renderer.resize();
        hud.layout(renderer.size);
        if (state === "play") hud.controls(settings().controls, isTouch());
      },
      setControls() {
        if (state === "play") hud.controls(settings().controls, isTouch());
      },
      sdkPause() {
        sdkPaused = true;
        audio.setPaused(true);
        if (state === "play") togglePause();
      },
      sdkResume() {
        sdkPaused = false;
        audio.setPaused(state === "paused" || adBusy);
      },
      setAutopilot(v) {
        autopilot = !!v;
        if (autopilot && run) bot = createBot("good", run.seed);
        return autopilot;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/CHAMELOOT/src/main.js
  async function boot() {
    const app = document.getElementById("app"), canvas = document.getElementById("world");
    const platform = await createPlatform();
    // TODO SDK: Spiel bereit (1/2): firstFrameReady – erstes Bild mit Ladebildschirm ist sichtbar
    platform.firstFrameReady();
    const store = createSaveStore(platform);
    const fontsReady = document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load("40px 'Lilita One'"), document.fonts.load("20px 'Fredoka'")]), new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();
    await store.load();
    const settings = store.data.settings;
    let platformLang = "en";
    // TODO SDK: Sprache: kommt von YouTube (getLanguage), nie navigator.language
    try {
      platformLang = await platform.getLanguage();
    } catch {
    }
    setLanguage(resolveLanguage(settings.lang, platformLang));
    await fontsReady.catch(() => {
    });
    const params = new URLSearchParams(location.search);
    const isTouch = () => matchMedia("(pointer: coarse)").matches || !platform.isPlayables && params.get("touch") === "1";
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const audio = createAudioEngine();
    // TODO SDK: Ton: YouTube-Stummschaltung beachten (isAudioEnabled)
    audio.setPlatformEnabled(platform.isAudioEnabled());
    // TODO SDK: Ton: auf YouTube-Stummschaltung reagieren (onAudioEnabledChange)
    platform.onAudioEnabledChange((v) => audio.setPlatformEnabled(v));
    audio.setVolumes(settings.music, settings.sfx);
    audio.start();
    const music = createMusic(audio), sfx = createSfx(audio);
    music.start();
    let renderer;
    try {
      renderer = createRenderer(canvas);
    } catch {
      app.querySelector(".screens").innerHTML = `<section class="screen message"><div class="mid">${t("nocanvas")}</div></section>`;
      // TODO SDK: Spiel bereit (2/2): gameReady – erst wenn das Menü bedienbar ist
      platform.gameReady();
      return;
    }
    if (settings.quality !== "auto") renderer.setQuality(settings.quality);
    let game = null;
    const screens = createScreens(app, {
      onClick: () => {
        audio.unlock();
        sfx.click();
      },
      showTitle: () => game.showTitle(),
      onPlay: () => game.play(),
      onStartFloor: () => game.nextStart(),
      onAgain: () => game.restart(),
      onResume: () => game.resume(),
      onRestart: () => game.restart(),
      onMenu: () => game.toMenu(),
      drawPhoto: (cv, r) => renderer.drawPhoto(cv, r),
      getSettings: () => ({ ...store.data.settings }),
      onSetting: (key, value) => {
        store.data.settings[key] = value;
        if (key === "music" || key === "sfx") audio.setVolumes(store.data.settings.music, store.data.settings.sfx);
        if (key === "quality") renderer.setQuality(value === "auto" ? "high" : value);
        if (key === "lang") setLanguage(resolveLanguage(value, platformLang));
        if (key === "controls") game.setControls();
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
    addMetaScreens(screens, {
      save: () => store.data,
      showTitle: () => game.showTitle(),
      onEquip: (id) => game.wear(id),
      onBuy: (id) => game.buyItem(id),
      onSeen: (id) => {
        const c = store.data.cosmetics;
        c.fresh = c.fresh.filter((x) => x !== id);
        store.save();
      },
      onOpenChest: (after) => game.chest(after),
      onOffer: () => game.takeOffer(),
      onDecline: () => game.declineOffer(),
      onDouble: () => game.doubleCoins(),
      onDailyMenu: () => game.showDaily(),
      onDaily: () => game.playDaily(),
      onLevelUp: () => sfx.cleared(3),
      onClick: () => {
        audio.unlock();
        sfx.click();
      }
    });
    const hud = createHud(app, { onPause: () => game.togglePause() });
    const particles = createParticles();
    game = createGame({ app, platform, store, audio, music, sfx, renderer, particles, screens, hud, isTouch, reducedMotion, autopilot: !platform.isPlayables && params.get("autopilot") === "1", seed: platform.isPlayables ? 0 : Number(params.get("seed")) || 0 });
    const input = createInput(app, {
      onAnyPress: () => audio.unlock(),
      mode: () => store.data.settings.controls,
      onTongue: () => game.tongue(),
      onStick: (s) => hud.stick(game.state === "play" && isTouch() ? s : null),
      onSpace: () => {
        if (screens.current) screens.primary()?.click();
        else game.tongue();
      },
      onEnter: () => screens.primary()?.click(),
      onPause: () => {
        if (screens.current === "settings" && game.paused) {
          screens.pause();
          return;
        }
        game.togglePause();
      },
      onRestart: () => {
        if (game.paused || game.state === "over") game.restart();
      }
    });
    game.setInput(input);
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
      if (debugApi && debugApi.freeze) return;
      game.advance(dt);
      game.render(dt);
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
            store.data.settings.lang = next;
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
      if (platform.debugPanelWanted || settings.debug) toggleDebug(true);
      window.__chameloot = debugApi = {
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
        freeze: false,
        advance: (n = 1, dt = 1 / 60) => {
          for (let i = 0; i < n; i++) game.advance(dt);
          game.render(dt);
        },
        jump: (n, sec = 0, seed = 5) => {
          game.jump(n, seed);
          for (let i = 0; i < sec * 60; i++) game.advance(1 / 60);
          game.render(1 / 60);
          return [game.run.floorNo, game.run.phase, game.run.floorT.toFixed(1)];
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
