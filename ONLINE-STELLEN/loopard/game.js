// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/render/palette.js
  var C = {
    ink: "#04121c",
    cream: "#f6ffe9",
    sun: "#ffe23d",
    sunLight: "#fffbd0",
    sunDeep: "#ff9d1c",
    danger: "#ff3d4a",
    dangerDark: "#4b0d22",
    dangerMid: "#8c1530",
    dangerLight: "#ff8a6b",
    spike: "#ffb199",
    heart: "#ff5470",
    light: "#ffd24a",
    white: "#ffffff"
  };
  var ANIMAL_COLORS = {
    hare: [
      "#ffffff",
      "#d5fff1",
      "#5fc9b4",
      "#7dffe0"
    ],
    lizard: [
      "#e6ff9a",
      "#9bef3a",
      "#3f8a1c",
      "#a8ff4a"
    ],
    bird: [
      "#ffd9f4",
      "#ff6fcf",
      "#a02a86",
      "#ff7fd8"
    ],
    owl: [
      "#e3d4ff",
      "#a98bff",
      "#5637a8",
      "#b79bff"
    ],
    fox: [
      "#dcf4ff",
      "#62bdff",
      "#1f5fb0",
      "#7fd0ff"
    ],
    beetle: [
      "#fff6b8",
      "#ffc928",
      "#a86400",
      "#ffdf5e"
    ]
  };
  var WORLD_COLORS = {
    jungle: {
      base: "#0e5a58",
      mid: "#0b4350",
      dark: "#062a3a",
      edge: "#042029",
      leaf: "#13706a",
      leaf2: "#1f9a7c",
      accent: "#4dffb8",
      accent2: "#ff7ad1",
      rim: "#38e0a8"
    },
    savanna: {
      base: "#2a4f86",
      mid: "#213f72",
      dark: "#122650",
      edge: "#0b1a3a",
      leaf: "#6a5f7a",
      leaf2: "#c09a58",
      accent: "#ffd98a",
      accent2: "#9fc4ff",
      rim: "#ffcf7a"
    },
    tundra: {
      base: "#2c74a6",
      mid: "#1f5a8a",
      dark: "#0f3560",
      edge: "#0a2548",
      leaf: "#3a93bf",
      leaf2: "#a5e8ff",
      accent: "#d5faff",
      accent2: "#d9b8ff",
      rim: "#9fefff"
    },
    coral: {
      base: "#1d4596",
      mid: "#18347a",
      dark: "#0e1c50",
      edge: "#091238",
      leaf: "#a83a80",
      leaf2: "#ff7a80",
      accent: "#ff9a8a",
      accent2: "#5ff0ff",
      rim: "#ff8a9a"
    },
    ruins: {
      base: "#2a3f66",
      mid: "#22315a",
      dark: "#141c3e",
      edge: "#0d132c",
      leaf: "#3a4f7a",
      leaf2: "#52709a",
      accent: "#62ffd9",
      accent2: "#c58bff",
      rim: "#b07aff"
    }
  };
  var FUR = {
    std: [
      "#ffe9a8",
      "#ffb22e",
      "#b85a10",
      "#7a3208",
      "#6dffe2"
    ],
    snow: [
      "#ffffff",
      "#dfeeff",
      "#7f9cc4",
      "#3a5a8a",
      "#7fd8ff"
    ],
    mint: [
      "#e8fff2",
      "#7fe8c0",
      "#2a8a72",
      "#10524a",
      "#fff27a"
    ],
    rose: [
      "#ffe3ee",
      "#ff9fc4",
      "#b04a80",
      "#7a1f55",
      "#fff0a0"
    ],
    sand: [
      "#fff0d2",
      "#e8b878",
      "#8f5a2c",
      "#5a3210",
      "#ffd05a"
    ],
    moss: [
      "#eaffb0",
      "#a4c93f",
      "#4d6a16",
      "#2a3e08",
      "#ff9ae0"
    ],
    coral: [
      "#ffd9c8",
      "#ff7a5c",
      "#a82f2a",
      "#6a1220",
      "#7ffff0"
    ],
    night: [
      "#9fb4ff",
      "#4456c8",
      "#1a2266",
      "#0a0f3a",
      "#ffe23d"
    ],
    violet: [
      "#ecd2ff",
      "#a865f0",
      "#572a9c",
      "#2c0f5c",
      "#7dffb0"
    ],
    ember: [
      "#ffcf8a",
      "#e0401f",
      "#6a0f10",
      "#2c0508",
      "#ffb02e"
    ],
    ice: [
      "#f2ffff",
      "#8fe6ff",
      "#2f8fc0",
      "#0f4a78",
      "#ffffff"
    ],
    shadow: [
      "#8a8fa8",
      "#2c3048",
      "#0c0e1c",
      "#05060e",
      "#ff4fd0"
    ],
    galaxy: [
      "#d9c8ff",
      "#5a2fb8",
      "#1a0c4a",
      "#0c0428",
      "#6ff5ff"
    ],
    gold: [
      "#fffbd8",
      "#ffd84a",
      "#b87a08",
      "#8a4a00",
      "#ffffff"
    ]
  };
  var NATIONS = {
    de: [
      "h",
      "#1c1c1c",
      "#e0202c",
      "#ffd02e"
    ],
    at: [
      "h",
      "#e63946",
      "#ffffff",
      "#e63946"
    ],
    ch: [
      "x",
      "#e0202c",
      "#ffffff"
    ],
    fr: [
      "v",
      "#2747b8",
      "#ffffff",
      "#e63946"
    ],
    it: [
      "v",
      "#1f9a4c",
      "#ffffff",
      "#e0343f"
    ],
    es: [
      "h",
      "#d8232f",
      "#ffcf2e",
      "#d8232f"
    ],
    nl: [
      "h",
      "#d23341",
      "#ffffff",
      "#2a4fa8"
    ],
    pl: [
      "h",
      "#ffffff",
      "#e0304a"
    ],
    ua: [
      "h",
      "#2f7fe0",
      "#ffdc3a"
    ],
    be: [
      "v",
      "#1c1c1c",
      "#ffd93d",
      "#e63946"
    ],
    ie: [
      "v",
      "#1fa05a",
      "#ffffff",
      "#ff9a3d"
    ],
    se: [
      "y",
      "#2a6fc0",
      "#ffd23d"
    ],
    br: [
      "d",
      "#1fa04a",
      "#ffdf3a",
      "#2747b8"
    ],
    jp: [
      "o",
      "#ffffff",
      "#e0304a"
    ],
    tr: [
      "m",
      "#e02a38",
      "#ffffff"
    ],
    pt: [
      "v",
      "#1f8a4c",
      "#e02a38"
    ]
  };
  var vestColors = (code2) => NATIONS[code2] || null;
  var LINE = {
    std: [
      "#ffb52e",
      "#ffe23d",
      "#ffffff"
    ],
    mint: [
      "#1fd6a0",
      "#6dffcf",
      "#ffffff"
    ],
    sky: [
      "#2f8fff",
      "#7fd0ff",
      "#ffffff"
    ],
    rose: [
      "#ff3d9a",
      "#ff9ad0",
      "#ffffff"
    ],
    lime: [
      "#7fd61f",
      "#c8ff5a",
      "#ffffff"
    ],
    violet: [
      "#7f3dff",
      "#c49aff",
      "#ffffff"
    ],
    ember: [
      "#ff4a1f",
      "#ff9a4a",
      "#fff2c0"
    ],
    ice: [
      "#5fd0ff",
      "#e0fbff",
      "#ffffff"
    ],
    rainbow: "rainbow"
  };
  var RAINBOW = [
    "#ff5a6e",
    "#ff9f3d",
    "#ffe23d",
    "#7dff6a",
    "#5ad8ff",
    "#b48aff"
  ];
  var LANTERN = {
    std: [
      "#fff0a8",
      "#ffcf4a",
      "#7a4a1a"
    ],
    moon: [
      "#ffffff",
      "#bcd8ff",
      "#5a6a8a"
    ],
    leaf: [
      "#d8ffb0",
      "#8fff5a",
      "#2f6a2a"
    ],
    heart: [
      "#ffd0e0",
      "#ff5a8a",
      "#8a1f4a"
    ],
    star: [
      "#fffbd0",
      "#ffe23d",
      "#8a5a00"
    ],
    drop: [
      "#d0f8ff",
      "#4ad8ff",
      "#1f5a8a"
    ],
    flame: [
      "#ffe0a0",
      "#ff6a2a",
      "#5a1a0a"
    ],
    crystal: [
      "#f0d8ff",
      "#b46aff",
      "#3a1f7a"
    ]
  };
  var RARITY = {
    common: "#8fd8c0",
    rare: "#5ab8ff",
    epic: "#c07aff",
    legendary: "#ffc83a"
  };
  var MEDAL_COLORS = [
    "#2a5560",
    "#d08a4a",
    "#cfe0ea",
    "#ffd23d"
  ];
  var RIVAL = {
    cub: "#c79bff",
    hunter: "#8f6bff",
    queen: "#ff5ad0",
    daily: "#7fd0ff"
  };
  var NOXA = {
    look: {
      fur: [
        "#7a6aa8",
        "#2a2146",
        "#120c26",
        "#0a0618",
        "#ff5ad0"
      ],
      vest: null,
      lantern: LANTERN.crystal,
      lanternKind: "crystal"
    },
    line: [
      "#8f3dff",
      "#c58bff",
      "#ffffff"
    ]
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/core/data.js
  var FIELD = {
    w: 100,
    h: 164,
    pad: 5
  };
  var LOU = {
    speed: 62,
    accel: 11,
    r: 3.6,
    hearts: 3,
    maxHearts: 3,
    invulnerable: 2.6,
    slow: 14,
    sprint: {
      mul: 2.1,
      time: 0.26,
      cool: 3
    }
  };
  var TRAIL = {
    spacing: 1.6,
    length: 150,
    burn: 60,
    minArea: 45,
    skip: 5,
    snapFrom: 20,
    snap: {
      start: 8.5,
      end: 3,
      nights: 7
    }
  };
  var LIGHT = {
    max: 100,
    sink: 2.7,
    growth: 1.09,
    boss: 0.75,
    low: 28,
    fill: 4.2,
    fillValue: 0.5,
    pack: 0.09,
    night: 8,
    bossDown: 35,
    bossCome: 15,
    breakFree: true
  };
  var SCORE = {
    base: 10,
    max: 8,
    night: 100,
    enemy: 30,
    boss: 1500,
    bossHit: 300
  };
  var COMBO = {
    max: 8,
    time: 4,
    fever: 5,
    after: 3,
    big: 5,
    perAnimal: 0.4
  };
  var ANIMALS = {
    hare: {
      value: 1,
      from: 1,
      weight: 5,
      pack: [
        3,
        5
      ],
      r: 3.6
    },
    lizard: {
      value: 1.2,
      from: 2,
      weight: 3.4,
      pack: [
        3,
        4
      ],
      r: 3.6
    },
    bird: {
      value: 1,
      from: 3,
      weight: 2.4,
      pack: [
        4,
        6
      ],
      r: 3
    },
    owl: {
      value: 2.5,
      from: 4,
      weight: 2,
      pack: [
        2,
        3
      ],
      r: 4
    },
    fox: {
      value: 3,
      from: 6,
      weight: 1.7,
      pack: [
        2,
        3
      ],
      r: 3.8
    },
    beetle: {
      value: 6,
      from: 2,
      weight: 0,
      pack: [
        1,
        1
      ],
      r: 3.2
    }
  };
  var SPECIES = Object.keys(ANIMALS);
  var SHINY = 0.012;
  var BEETLE = {
    every: 34,
    stay: 10
  };
  var POP = {
    base: 9,
    per: 0.45,
    max: 15
  };
  var packTarget = (night) => Math.min(POP.max, POP.base + POP.per * (night - 1));
  var GOAL = {
    base: 20,
    per: 7,
    boss: 0.55
  };
  var goalOf = (night) => Math.round((GOAL.base + GOAL.per * Math.pow(night - 1, 0.9)) * (night % 3 === 0 ? GOAL.boss : 1));
  var lightSink = (night) => LIGHT.sink * Math.pow(LIGHT.growth, night - 1);
  var ENEMIES = {
    thorn: {
      r: 4.2,
      speed: 10
    },
    biter: {
      r: 4,
      speed: 15,
      rest: 4,
      smell: 40,
      from: 46
    },
    mine: {
      r: 4,
      speed: 5
    },
    crow: {
      r: 4,
      speed: 34
    }
  };
  var enemyPace = (night) => 1 + 1.1 * (1 - Math.exp(-(night - 1) / 14));
  var enemyPlan = (night) => ({
    thorn: night < 2 ? 0 : Math.min(7, 1 + Math.floor((night - 1) * 0.42)),
    biter: night < 3 ? 0 : Math.min(5, 1 + Math.floor((night - 3) / 4)),
    mine: night < 5 ? 0 : Math.min(5, 1 + Math.floor((night - 5) / 4)),
    crow: night < 4 ? 0 : Math.max(6, 17 - night * 0.6)
  });
  var RESPAWN = 7;
  var WARN = 1.5;
  var BOSSES = [
    "thornking",
    "crowqueen",
    "snapper",
    "jelly"
  ];
  var BOSS = {
    every: 3,
    hp: 3,
    r: {
      thornking: 9.5,
      crowqueen: 9,
      snapper: 9.5,
      jelly: 9
    },
    warn: 1.8
  };
  var WORLDS = [
    "jungle",
    "savanna",
    "tundra",
    "coral",
    "ruins"
  ];
  var WORLD_ANIMAL = {
    jungle: "hare",
    savanna: "lizard",
    tundra: "owl",
    coral: "bird",
    ruins: "fox"
  };
  var worldIndex = (night) => Math.floor((night - 1) / 3) % WORLDS.length;
  var worldOf = (night) => WORLDS[worldIndex(night)];
  var isBossNight = (night) => night % BOSS.every === 0;
  var BREAK = 1.7;
  var CHARMS = [
    {
      id: "long",
      max: 4,
      lv: 1,
      core: true
    },
    {
      id: "swift",
      max: 4,
      lv: 1
    },
    {
      id: "magnet",
      max: 3,
      lv: 1
    },
    {
      id: "heart",
      max: 9,
      lv: 1
    },
    {
      id: "echo",
      max: 2,
      lv: 1
    },
    {
      id: "ember",
      max: 5,
      lv: 1,
      core: true
    },
    {
      id: "feast",
      max: 5,
      lv: 1,
      core: true
    },
    {
      id: "spring",
      max: 3,
      lv: 2
    },
    {
      id: "rhythm",
      max: 3,
      lv: 3
    },
    {
      id: "armor",
      max: 2,
      lv: 5
    },
    {
      id: "medley",
      max: 3,
      lv: 7
    },
    {
      id: "lure",
      max: 2,
      lv: 9
    },
    {
      id: "gold",
      max: 2,
      lv: 11
    },
    {
      id: "thornlight",
      max: 3,
      lv: 13
    },
    {
      id: "blaze",
      max: 3,
      lv: 15
    }
  ];
  var CHARM = {
    long: 0.16,
    swift: 0.07,
    magnet: 2.6,
    echo: 1.1,
    ember: 0.88,
    feast: 0.18,
    spring: 0.72,
    rhythm: 0.9,
    medley: 0.5,
    gold: 0.55,
    thornlight: 7,
    blaze: 2
  };
  var deckForLevel = (lv) => CHARMS.filter((c) => c.lv <= lv).map((c) => c.id);
  var startDeck = () => deckForLevel(1);
  var TUTORIAL = {
    calm: 25,
    minLight: 34,
    snap: 11
  };
  var META = {
    coinPerAnimal: 0.35,
    coinPerNight: 4,
    coinPerBoss: 12,
    xpPerAnimal: 0.45,
    xpPerNight: 7,
    xpPerBoss: 15,
    xpLevel: {
      base: 90,
      per: 42
    },
    levelCoins: 20,
    chestEvery: 5,
    chest: {
      coins: 50,
      perNight: 6,
      xp: 40,
      item: 0.3
    },
    streak: [
      30,
      40,
      50,
      60,
      80,
      100,
      150
    ],
    price: {
      common: 200,
      rare: 600,
      epic: 1800,
      legendary: 4e3
    },
    stars: {
      hare: [
        50,
        500,
        3e3
      ],
      lizard: [
        40,
        400,
        2500
      ],
      bird: [
        40,
        400,
        2500
      ],
      owl: [
        20,
        200,
        1200
      ],
      fox: [
        15,
        150,
        900
      ],
      beetle: [
        5,
        40,
        200
      ]
    },
    starCoins: [
      20,
      80,
      300
    ],
    shinyCoins: 100
  };
  var RIVALS = [
    {
      id: "cub",
      score: 6e3,
      coins: 100
    },
    {
      id: "hunter",
      score: 33e3,
      coins: 250
    },
    {
      id: "queen",
      score: 95e3,
      coins: 600
    }
  ];
  var DAILY = {
    from: 9e3,
    step: 1e3,
    steps: 16
  };
  var TWISTS = [
    "dark",
    "swift",
    "thorns",
    "gold",
    "many"
  ];
  var ADS = {
    every: 3,
    firstAfter: 120
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/meta/cosmetics.js
  var SLOTS = [
    "fur",
    "vest",
    "line",
    "form",
    "lantern"
  ];
  var RARITIES = [
    "common",
    "rare",
    "epic",
    "legendary"
  ];
  var R = {
    fur: {
      std: 0,
      mint: 0,
      rose: 0,
      sand: 0,
      moss: 1,
      coral: 1,
      snow: 1,
      night: 2,
      violet: 2,
      ember: 2,
      ice: 2,
      shadow: 3,
      galaxy: 3,
      gold: 3
    },
    vest: {
      none: 0,
      ...Object.fromEntries(Object.keys(NATIONS).map((k) => [
        k,
        1
      ]))
    },
    line: {
      std: 0,
      mint: 0,
      sky: 0,
      rose: 0,
      lime: 1,
      violet: 1,
      ember: 2,
      ice: 2,
      rainbow: 3
    },
    form: {
      smooth: 0,
      pearls: 1,
      wave: 1,
      stars: 2,
      hearts: 2,
      braid: 3
    },
    lantern: {
      std: 0,
      leaf: 0,
      moon: 1,
      drop: 1,
      heart: 1,
      star: 2,
      flame: 2,
      crystal: 3
    }
  };
  var SPECIAL = {
    "line.mint": {
      level: 2
    },
    "fur.mint": {
      level: 4
    },
    "lantern.leaf": {
      level: 6
    },
    "form.pearls": {
      level: 8
    },
    "line.violet": {
      level: 10
    },
    "fur.snow": {
      level: 12
    },
    "lantern.star": {
      level: 16
    },
    "fur.violet": {
      level: 19
    },
    "form.hearts": {
      level: 22
    },
    "line.rainbow": {
      level: 26
    },
    "fur.galaxy": {
      level: 32
    },
    "fur.shadow": {
      chest: true
    },
    "form.braid": {
      chest: true
    },
    "lantern.flame": {
      chest: true
    },
    "line.ice": {
      chest: true
    },
    "lantern.moon": {
      stars: 6
    },
    "fur.ember": {
      stars: 11
    },
    "lantern.crystal": {
      stars: 15
    },
    "fur.gold": {
      stars: 18
    }
  };
  var DATA = {
    fur: FUR,
    line: LINE,
    lantern: LANTERN
  };
  var ITEMS = SLOTS.flatMap((slot) => Object.entries(R[slot]).map(([key, r]) => {
    const id = `${slot}.${key}`, rarity = RARITIES[r], way = SPECIAL[id];
    return {
      id,
      slot,
      key,
      rarity,
      ...way || {
        price: slot === "vest" ? 500 : META.price[rarity]
      }
    };
  }));
  var BY_ID = Object.fromEntries(ITEMS.map((i) => [
    i.id,
    i
  ]));
  var DEFAULTS = {
    fur: "fur.std",
    vest: "vest.none",
    line: "line.std",
    form: "form.smooth",
    lantern: "lantern.std"
  };
  var defaultItems = () => ({
    owned: Object.values(DEFAULTS),
    worn: {
      ...DEFAULTS
    }
  });
  function ensureItems(c) {
    c.owned = [
      ...new Set((Array.isArray(c.owned) ? c.owned : []).filter((id) => BY_ID[id]).concat(Object.values(DEFAULTS)))
    ];
    for (const s of SLOTS) if (BY_ID[c.worn[s]]?.slot !== s || !c.owned.includes(c.worn[s])) c.worn[s] = DEFAULTS[s];
    return c;
  }
  var owns = (c, id) => c.owned.includes(id);
  function grant(c, id) {
    if (!BY_ID[id] || owns(c, id)) return false;
    c.owned.push(id);
    return true;
  }
  function wear(c, id) {
    if (!owns(c, id)) return false;
    c.worn[BY_ID[id].slot] = id;
    return true;
  }
  function buy(save, id) {
    const it = BY_ID[id];
    if (!it || !it.price || owns(save.items, id) || save.coins < it.price) return false;
    save.coins -= it.price;
    return grant(save.items, id);
  }
  var itemOfLevel = (lv) => ITEMS.find((i) => i.level === lv)?.id || null;
  function chestItem(c, rnd) {
    const pool = ITEMS.filter((i) => !owns(c, i.id) && (i.price || i.chest)).map((i) => ({
      id: i.id,
      w: [
        8,
        5,
        2,
        1
      ][RARITIES.indexOf(i.rarity)] * (i.chest ? 3 : i.slot === "vest" ? 0.4 : 1)
    }));
    let r = rnd() * pool.reduce((a, p) => a + p.w, 0);
    for (const p of pool) if ((r -= p.w) < 0) return p.id;
    return pool.length ? pool[pool.length - 1].id : null;
  }
  function lookOf(c, tryOn = null) {
    const w = {
      ...c.worn
    };
    if (tryOn && BY_ID[tryOn]) w[BY_ID[tryOn].slot] = tryOn;
    const key = (s) => BY_ID[w[s]].key;
    return {
      look: {
        fur: DATA.fur[key("fur")],
        vest: vestColors(key("vest")),
        lantern: DATA.lantern[key("lantern")],
        lanternKind: key("lantern")
      },
      line: DATA.line[key("line")],
      form: key("form")
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/meta/save.js
  var SAVE_VERSION = 3;
  var CONTROL_MODES = [
    "anywhere",
    "stickLeft",
    "stickRight"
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
        lang: "auto",
        quality: "auto",
        debug: false
      },
      best: {
        score: 0,
        night: 0
      },
      stats: {
        runs: 0,
        animals: 0,
        loops: 0,
        bestLoop: 0,
        bestPure: 0,
        fevers: 0,
        bosses: 0,
        bossLine: 0,
        bestClean: 0,
        enemies: 0,
        playTime: 0
      },
      tutorial: {
        done: false
      },
      hints: {},
      counters: {
        runs: 0
      },
      // v2: rewards
      coins: 0,
      profile: {
        xp: 0
      },
      items: defaultItems(),
      book: Object.fromEntries(SPECIES.map((k) => [
        k,
        {
          n: 0,
          shiny: 0
        }
      ])),
      medals: {},
      tasks: {
        date: "",
        list: []
      },
      streak: {
        count: 0,
        best: 0,
        last: ""
      },
      achievements: {},
      chest: {
        pending: 0,
        opened: 0
      },
      seen: {
        wardrobe: true,
        book: true,
        tasks: true,
        trophies: true,
        charms: true
      },
      // v3: NOXA and the daily night
      rival: {
        tier: 0,
        beaten: {}
      },
      daily: {
        date: "",
        best: 0,
        night: 0,
        runs: 0,
        beat: false
      }
    };
  }
  var isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  var MIGRATIONS = {
    1: (d) => ({
      ...d,
      v: 2
    }),
    2: (d) => ({
      ...d,
      v: 3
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
      else if (typeof v === typeof d) out[key] = v;
      else out[key] = d;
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
    for (const k of [
      "score",
      "night"
    ]) out.best[k] = Math.max(0, Math.floor(out.best[k]));
    if (!CONTROL_MODES.includes(out.settings.controls)) out.settings.controls = "anywhere";
    out.coins = Math.max(0, Math.floor(out.coins));
    out.profile.xp = Math.max(0, Math.floor(out.profile.xp));
    ensureItems(out.items);
    out.tasks.list = out.tasks.list.filter((m) => isObject(m) && typeof m.id === "string" && m.target > 0);
    for (const k of [
      "music",
      "sfx"
    ]) out.settings[k] = Math.max(0, Math.min(1, out.settings[k]));
    return out;
  }
  function serialize(data) {
    const str = JSON.stringify(data);
    if (typeof str.isWellFormed === "function" && !str.isWellFormed()) throw new Error("save not well-formed");
    return str;
  }
  function recordRun(save, r) {
    const st = save.stats, s = r.stats;
    st.runs++;
    st.animals += s.animals;
    st.loops += s.loops;
    st.fevers += s.fevers;
    st.bosses += s.bosses;
    st.enemies += s.enemies;
    st.bestLoop = Math.max(st.bestLoop, s.bestLoop);
    st.bestPure = Math.max(st.bestPure, s.bestPure);
    st.bossLine = Math.max(st.bossLine, s.worlds.length);
    st.bestClean = Math.max(st.bestClean, s.cleanNights);
    st.playTime += r.time;
    save.counters.runs++;
    save.tutorial.done = true;
    const newBest = !r.daily && r.score > save.best.score;
    if (newBest) save.best.score = r.score;
    if (!r.daily && r.night > save.best.night) save.best.night = r.night;
    return {
      newBest
    };
  }
  function createSaveStore(platform, onStatus = () => {
  }) {
    let data = defaultSave();
    let canSave = false;
    let dirty = false;
    let timer = 0;
    let writing = null;
    async function flush() {
      clearTimeout(timer);
      if (!canSave || !dirty) return;
      if (writing) return writing.then(flush);
      dirty = false;
      onStatus("saving");
      writing = (async () => {
        try {
          // TODO SDK: Speichern: Spielstand in die YouTube-Cloud (saveData), erst nach loadData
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
          try {
            // TODO SDK: Laden: Spielstand aus der YouTube-Cloud (loadData)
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/i18n/de.js
  var de_default = {
    "title.play": "SPIELEN",
    "title.best": "Rekord: {n}",
    "title.night": "Nacht {n}",
    "title.first": "Zieh eine Schleife. Fang das Leuchten!",
    "title.keys": "Maus oder WASD = laufen \xB7 Klick oder Leertaste = Sprint \xB7 Esc = Pause",
    "hud.night": "NACHT {n}",
    "hud.goal": "Tiere",
    "hud.light": "Laternenlicht",
    "hud.hearts": "Herzen",
    "banner.night": "NACHT {n}",
    "banner.goal": "Fang {n}",
    "banner.clear": "NACHT GESCHAFFT!",
    "banner.fever": "SCHLEIFEN-FIEBER!",
    "banner.bossDown": "BOSS GEFANGEN!",
    "banner.heart": "+1 Herz",
    "banner.go": "WEITER GEHT\u2019S!",
    "banner.record": "NEUER REKORD!",
    "world.jungle": "GLIMMER\xADDSCHUNGEL",
    "world.savanna": "MOND\xADSAVANNE",
    "world.tundra": "EISKRISTALL-TUNDRA",
    "world.coral": "KORALLEN\xADGRUND",
    "world.ruins": "NEON-RUINEN",
    "boss.thornking": "DORNENK\xD6NIG",
    "boss.crowqueen": "KR\xC4HENK\xD6NIGIN",
    "boss.snapper": "SCHNAPPER",
    "boss.jelly": "LEUCHTQUALLE",
    "boss.hint": "{n}\xD7 einkreisen!",
    "pop.good1": "GUT!",
    "pop.good2": "SUPER!",
    "pop.good3": "MEGA!",
    "pop.good4": "WAHNSINN!",
    "pop.fizzle": "VERPUFFT",
    "pop.shiny": "SCHILLERND!",
    "pop.steal": "GEKLAUT!",
    "pop.armor": "H\xC4LT!",
    "tut.circle": "EINKREISEN!",
    "tut.more": "ALLE AUF EINMAL!",
    "hint.tear": "Gegner zerrei\xDFen deine Spur",
    "hint.mine": "Stachelkugel in der Schleife: verpufft",
    "hint.steal": "Die Kr\xE4he klaut Tiere: kreis sie ein!",
    "hint.low": "Fang Tiere f\xFCr neues Licht!",
    "hint.enemy": "Auch Gegner kannst du einkreisen",
    "hint.mixed": "Nur eine Tierart: viel mehr Punkte",
    "charm.title": "W\xE4hl einen Gl\xFCcksbringer",
    "charm.level": "Stufe {n}",
    "charm.long.name": "Lange Spur",
    "charm.long.text": "Deine Spur wird 16 % l\xE4nger",
    "charm.swift.name": "Flinke Pfoten",
    "charm.swift.text": "Lou l\xE4uft 7 % schneller",
    "charm.magnet.name": "Magnetfell",
    "charm.magnet.text": "Tiere neben der Schleife kommen mit",
    "charm.heart.name": "Neues Herz",
    "charm.heart.text": "Sofort ein Herz zur\xFCck",
    "charm.echo.name": "Echo-Schleife",
    "charm.echo.text": "Jede Schleife f\xE4ngt ein zweites Mal",
    "charm.ember.name": "Sparflamme",
    "charm.ember.text": "Das Licht sinkt 12 % langsamer",
    "charm.feast.name": "Lichtfutter",
    "charm.feast.text": "Tiere geben 18 % mehr Licht",
    "charm.spring.name": "Sprungfeder",
    "charm.spring.text": "Der Sprint ist viel schneller bereit",
    "charm.rhythm.name": "Im Takt",
    "charm.rhythm.text": "Deine Combo h\xE4lt l\xE4nger",
    "charm.armor.name": "Spurschutz",
    "charm.armor.text": "Einmal pro Nacht h\xE4lt die Spur",
    "charm.medley.name": "Bunte Mischung",
    "charm.medley.text": "Gemischte Schleifen: 50 % mehr Punkte",
    "charm.lure.name": "Lockruf",
    "charm.lure.text": "Jede Gruppe hat ein Tier mehr",
    "charm.gold.name": "Goldnase",
    "charm.gold.text": "Goldk\xE4fer kommen \xF6fter",
    "charm.thornlight.name": "Dornlicht",
    "charm.thornlight.text": "Eingekreiste Gegner geben Licht",
    "charm.blaze.name": "Fieberglut",
    "charm.blaze.text": "Das Fieber dauert 2 s l\xE4nger",
    pause: "Pause",
    "pause.title": "PAUSE",
    "pause.resume": "WEITER",
    "pause.restart": "Neustart",
    "pause.settings": "Einstellungen",
    "pause.menu": "Men\xFC",
    "over.title": "GUTE NACHT!",
    "over.points": "Punkte",
    "over.best": "Rekord: {n}",
    "over.record": "NEUER REKORD!",
    "over.again": "NOCHMAL",
    "over.menu": "Men\xFC",
    "over.night": "Nacht",
    "over.animals": "Tiere",
    "over.bestLoop": "Beste Schleife",
    "over.combo": "Beste Combo",
    "over.coins": "M\xFCnzen",
    "by.dark": "Die Laterne ist ausgegangen",
    "by.thorn": "Ein Dornling hat dich erwischt",
    "by.biter": "Ein Bei\xDFer hat dich erwischt",
    "by.mine": "Du hast eine Stachelkugel ber\xFChrt",
    "by.crow": "Die Kr\xE4he hat dich erwischt",
    "by.thornking": "Der Dornenk\xF6nig hat dich erwischt",
    "by.crowqueen": "Die Kr\xE4henk\xF6nigin hat dich erwischt",
    "by.snapper": "Der Schnapper hat dich erwischt",
    "by.jelly": "Die Qualle hat dich erwischt",
    "tip.dark": "Gr\xF6\xDFere Schleifen geben viel mehr Licht.",
    "tip.small": "Warte, bis drei oder mehr in der Schleife sind.",
    "tip.mixed": "Nur eine Tierart: Die Punkte wachsen im Quadrat.",
    "tip.tear": "Schlie\xDF die Schleife, bevor ein Gegner die Spur erreicht.",
    "tip.hurt": "Der Sprint rettet dich (tippen oder Leertaste).",
    "tip.combo": "Alle 4 Sekunden eine Schleife: Die Combo steigt bis \xD78.",
    "set.title": "Einstellungen",
    "set.music": "Musik",
    "set.sfx": "Effekte",
    "set.controls": "Touch-Steuerung",
    "set.ctl.anywhere": "\xDCberall",
    "set.ctl.stickLeft": "Links",
    "set.ctl.stickRight": "Rechts",
    "set.ctlNote.anywhere": "\xDCberall ziehen, tippen = Sprint",
    "set.ctlNote.stickLeft": "Stick links, rechts tippen = Sprint",
    "set.ctlNote.stickRight": "Stick rechts, links tippen = Sprint",
    "set.shake": "Bildwackeln",
    "set.haptics": "Vibration",
    "set.lang": "Sprache",
    "lang.auto": "Auto",
    "set.quality": "Grafik",
    "set.q.auto": "Auto",
    "set.q.high": "Hoch",
    "set.q.medium": "Mittel",
    "set.q.low": "Niedrig",
    "set.debug": "Test-Leiste",
    back: "ZUR\xDCCK",
    on: "An",
    off: "Aus",
    nocanvas: "Dein Browser kann dieses Spiel nicht zeichnen.",
    // Phase 2
    "menu.wardrobe": "Garderobe",
    "menu.book": "Tierbuch",
    "menu.tasks": "Aufgaben",
    "menu.trophies": "Troph\xE4en",
    "menu.charms": "Gl\xFCck",
    lvl: "Level {n}",
    xp: "+{n} XP",
    coins: "{n} M\xFCnzen",
    "animal.hare": "Gl\xFChhase",
    "animal.lizard": "Flitzer-Echse",
    "animal.bird": "Schwarmvogel",
    "animal.owl": "Schleicher-Eule",
    "animal.fox": "Geisterfuchs",
    "animal.beetle": "Goldk\xE4fer",
    "enemy.thorn": "Dornling",
    "enemy.biter": "Bei\xDFer",
    "enemy.mine": "Stachelkugel",
    "enemy.crow": "Schatten-Kr\xE4he",
    "book.title": "Tierbuch",
    "book.caught": "{n} gefangen",
    "book.next": "n\xE4chster Stern bei {n}",
    "book.full": "alle Sterne",
    "book.unknown": "ab Nacht {n}",
    "book.shiny": "schillernd \xD7{n}",
    "book.noShiny": "schillerndes fehlt noch",
    "wardrobe.title": "Garderobe",
    "slot.fur": "Fell",
    "slot.vest": "Weste",
    "slot.line": "Spur",
    "slot.form": "Form",
    "slot.lantern": "Laterne",
    "wear.on": "angezogen",
    "wear.put": "ANZIEHEN",
    "wear.buy": "KAUFEN",
    "wear.need": "{n} M\xFCnzen fehlen",
    "wear.level": "ab Level {n}",
    "wear.chest": "nur aus Truhen",
    "wear.star": "braucht {n} Sterne im Tierbuch",
    "rarity.common": "gew\xF6hnlich",
    "rarity.rare": "selten",
    "rarity.epic": "episch",
    "rarity.legendary": "legend\xE4r",
    "fur.std": "Lou",
    "fur.snow": "Schneeleopard",
    "fur.mint": "Minze",
    "fur.rose": "Ros\xE9",
    "fur.sand": "W\xFCste",
    "fur.moss": "Moos",
    "fur.coral": "Koralle",
    "fur.night": "Mitternacht",
    "fur.violet": "Violett",
    "fur.ember": "Glut",
    "fur.ice": "Eis",
    "fur.shadow": "Schatten",
    "fur.galaxy": "Galaxie",
    "fur.gold": "Pures Gold",
    "vest.none": "Keine",
    "vest.de": "Deutschland",
    "vest.at": "\xD6sterreich",
    "vest.ch": "Schweiz",
    "vest.fr": "Frankreich",
    "vest.it": "Italien",
    "vest.es": "Spanien",
    "vest.nl": "Niederlande",
    "vest.pl": "Polen",
    "vest.ua": "Ukraine",
    "vest.be": "Belgien",
    "vest.ie": "Irland",
    "vest.se": "Schweden",
    "vest.br": "Brasilien",
    "vest.jp": "Japan",
    "vest.tr": "T\xFCrkei",
    "vest.pt": "Portugal",
    "line.std": "Sonnenstrahl",
    "line.mint": "Minze",
    "line.sky": "Himmel",
    "line.rose": "Ros\xE9",
    "line.lime": "Limette",
    "line.violet": "Violett",
    "line.ember": "Lava",
    "line.ice": "Eis",
    "line.rainbow": "Regenbogen",
    "form.smooth": "Band",
    "form.pearls": "Perlen",
    "form.wave": "Welle",
    "form.stars": "Sterne",
    "form.hearts": "Herzen",
    "form.braid": "Zopf",
    "lantern.std": "Laterne",
    "lantern.moon": "Mond",
    "lantern.leaf": "Blatt",
    "lantern.heart": "Herz",
    "lantern.star": "Stern",
    "lantern.drop": "Tropfen",
    "lantern.flame": "Flamme",
    "lantern.crystal": "Kristall",
    "charms.title": "Gl\xFCcksbringer",
    "charms.note": "Mit jedem Level kommen neue dazu.",
    "charms.count": "{n} von {m}",
    "charms.locked": "ab Level {n}",
    "tasks.title": "Aufgaben",
    "tasks.new": "Jeden Tag drei neue Aufgaben",
    "tasks.done": "Aufgabe geschafft!",
    "task.animals": "Fang {n} Tiere",
    "task.night": "Erreiche Nacht {n}",
    "task.big": "Fang {n} in einer Schleife",
    "task.fever": "Schaff {n}\xD7 Schleifen-Fieber",
    "task.runs": "Spiel {n} Runden",
    "task.enemies": "Kreis {n} Gegner ein",
    "task.boss": "Fang {n} Bosse",
    "task.pure": "Schlie\xDF {n} Schleifen mit nur einer Tierart",
    "task.beetle": "Fang {n} Goldk\xE4fer",
    "streak.title": "Tagesserie",
    "streak.day": "Tag {d}",
    "streak.toast": "Tag {d} in Folge: +{n} M\xFCnzen",
    "chest.title": "\xDCberraschungstruhe!",
    "chest.open": "\xD6FFNEN",
    "chest.next": "Runden bis zur Truhe: {n}",
    "chest.pending": "{n} wartet",
    "chest.got": "Du bekommst",
    "chest.take": "SUPER!",
    "trophies.title": "Troph\xE4en",
    "medals.title": "Medaillen",
    "medal.0": "noch keine",
    "medal.1": "Bronze",
    "medal.2": "Silber",
    "medal.3": "Gold",
    "medal.hint": "Welt geschafft mit 1, 2 oder 3 Herzen = Bronze, Silber, Gold",
    "medal.new": "{m}: {w}",
    "new.charm": "Neuer Gl\xFCcksbringer",
    "new.item": "Neu in der Garderobe",
    "new.ach": "Troph\xE4e",
    "new.star": "Neuer Stern",
    "new.level": "LEVEL {n}!",
    "ach.loop5": "5 in einer Schleife",
    "ach.loop10": "10 in einer Schleife",
    "ach.loop15": "15 in einer Schleife",
    "ach.pure8": "8 von einer Art in einer Schleife",
    "ach.night5": "Erreiche Nacht 5",
    "ach.night10": "Erreiche Nacht 10",
    "ach.night16": "Erreiche Nacht 16",
    "ach.night25": "Erreiche Nacht 25",
    "ach.fever1": "Erstes Schleifen-Fieber",
    "ach.fever50": "50\xD7 Schleifen-Fieber",
    "ach.boss1": "Erster Boss gefangen",
    "ach.boss4": "Alle vier Bosse gefangen",
    "ach.boss50": "50 Bosse gefangen",
    "ach.animals1k": "1.000 Tiere",
    "ach.animals10k": "10.000 Tiere",
    "ach.animals50k": "50.000 Tiere",
    "ach.shiny1": "Erstes schillerndes Tier",
    "ach.shiny6": "Jede Art schillernd",
    "ach.book": "Alle Sterne im Tierbuch",
    "ach.gold1": "Erste Goldmedaille",
    "ach.gold5": "Gold in allen Welten",
    "ach.score100k": "100.000 Punkte in einer Runde",
    "ach.score500k": "500.000 Punkte in einer Runde",
    "ach.clean3": "3 N\xE4chte ohne Kratzer",
    "ach.streak7": "7 Tage in Folge",
    "ach.items25": "25 Dinge in der Garderobe",
    "ach.rival": "K\xF6nigin NOXA geschlagen",
    // Phase 3
    "rival.cub": "NOXA, das Junge",
    "rival.hunter": "NOXA, die J\xE4gerin",
    "rival.queen": "K\xF6nigin NOXA",
    "rival.daily": "NOXA",
    "title.rival": "{name} hat {n}",
    "title.daily": "TAGESNACHT",
    "title.dailyNew": "F\xFCr alle gleich, t\xE4glich neu",
    "title.dailyBest": "Heute: {n}",
    "banner.rival": "NOXA GESCHLAGEN!",
    "banner.further": "NEUER REKORD!",
    "banner.daily": "TAGESNACHT",
    "noxa.hello": "Fang mich doch!",
    "over.rivalWin": "{name} geschlagen!",
    "over.rivalNext": "Als N\xE4chstes: {name} mit {n}",
    "over.rivalMiss": "Noch {n} bis {name}",
    "over.dailyRecord": "HEUTE AM BESTEN!",
    "over.dailyBest": "Heute am besten: {n}",
    "over.dailyNote": "Z\xE4hlt nicht f\xFCr die Bestenliste \xB7 morgen neue Nacht",
    "twist.dark": "Dunkle Nacht: Licht sinkt schneller, mehr Punkte",
    "twist.swift": "Rennnacht: Die Tiere sind schneller",
    "twist.thorns": "Dornennacht: ein Dornling mehr",
    "twist.gold": "Goldnacht: viele Goldk\xE4fer",
    "twist.many": "Schwarmnacht: gr\xF6\xDFere Gruppen",
    // Phase 4
    "revive.title": "NOCH EIN LICHT?",
    "revive.text": "Halbes Licht, mindestens ein Herz",
    "revive.yes": "WEITER",
    "revive.no": "Nein danke",
    "over.double": "M\xFCnzen verdoppeln",
    "over.doubled": "M\xFCnzen verdoppelt!",
    "ad.none": "Gerade keine Werbung da",
    "ad.label": "Werbung"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/i18n/en.js
  var en_default = {
    "title.play": "PLAY",
    "title.best": "Best: {n}",
    "title.night": "Night {n}",
    "title.first": "Draw a loop. Catch the glow!",
    "title.keys": "Mouse or WASD = run \xB7 click or space = sprint \xB7 Esc = pause",
    "hud.night": "NIGHT {n}",
    "hud.goal": "animals",
    "hud.light": "Lantern light",
    "hud.hearts": "Hearts",
    "banner.night": "NIGHT {n}",
    "banner.goal": "Catch {n}",
    "banner.clear": "NIGHT CLEARED!",
    "banner.fever": "LOOP FEVER!",
    "banner.bossDown": "BOSS CAUGHT!",
    "banner.heart": "+1 heart",
    "banner.go": "AND ON!",
    "banner.record": "NEW RECORD!",
    "world.jungle": "GLIMMER JUNGLE",
    "world.savanna": "MOON SAVANNA",
    "world.tundra": "ICE CRYSTAL TUNDRA",
    "world.coral": "CORAL DEEP",
    "world.ruins": "NEON RUINS",
    "boss.thornking": "THORN KING",
    "boss.crowqueen": "CROW QUEEN",
    "boss.snapper": "SNAPPER",
    "boss.jelly": "GLOW JELLY",
    "boss.hint": "Loop it {n}\xD7!",
    "pop.good1": "NICE!",
    "pop.good2": "SUPER!",
    "pop.good3": "MEGA!",
    "pop.good4": "INSANE!",
    "pop.fizzle": "FIZZLE",
    "pop.shiny": "SHINY!",
    "pop.steal": "STOLEN!",
    "pop.armor": "HOLDS!",
    "tut.circle": "CIRCLE THEM!",
    "tut.more": "ALL AT ONCE!",
    "hint.tear": "Enemies tear your trail",
    "hint.mine": "Spike ball in the loop: fizzle",
    "hint.steal": "The crow steals animals: loop it!",
    "hint.low": "Catch animals for new light!",
    "hint.enemy": "You can loop enemies too",
    "hint.mixed": "One species only: far more points",
    "charm.title": "Pick a lucky charm",
    "charm.level": "level {n}",
    "charm.long.name": "Long Trail",
    "charm.long.text": "Your trail gets 16 % longer",
    "charm.swift.name": "Quick Paws",
    "charm.swift.text": "Lou runs 7 % faster",
    "charm.magnet.name": "Magnet Fur",
    "charm.magnet.text": "Animals next to the loop come along",
    "charm.heart.name": "New Heart",
    "charm.heart.text": "One heart back at once",
    "charm.echo.name": "Echo Loop",
    "charm.echo.text": "Every loop catches a second time",
    "charm.ember.name": "Slow Flame",
    "charm.ember.text": "The light sinks 12 % slower",
    "charm.feast.name": "Light Feast",
    "charm.feast.text": "Animals give 18 % more light",
    "charm.spring.name": "Spring Step",
    "charm.spring.text": "Sprint is ready much sooner",
    "charm.rhythm.name": "In Rhythm",
    "charm.rhythm.text": "Your combo lasts longer",
    "charm.armor.name": "Trail Guard",
    "charm.armor.text": "Once a night your trail holds",
    "charm.medley.name": "Mixed Bag",
    "charm.medley.text": "Mixed loops: 50 % more points",
    "charm.lure.name": "Animal Call",
    "charm.lure.text": "Every pack has one more animal",
    "charm.gold.name": "Gold Nose",
    "charm.gold.text": "Golden beetles come more often",
    "charm.thornlight.name": "Thorn Light",
    "charm.thornlight.text": "Looped enemies give light",
    "charm.blaze.name": "Fever Blaze",
    "charm.blaze.text": "Loop fever lasts 2 s longer",
    pause: "Pause",
    "pause.title": "PAUSE",
    "pause.resume": "RESUME",
    "pause.restart": "Restart",
    "pause.settings": "Settings",
    "pause.menu": "Menu",
    "over.title": "GOOD NIGHT!",
    "over.points": "points",
    "over.best": "Best: {n}",
    "over.record": "NEW RECORD!",
    "over.again": "AGAIN",
    "over.menu": "Menu",
    "over.night": "Night",
    "over.animals": "Animals",
    "over.bestLoop": "Best loop",
    "over.combo": "Best combo",
    "over.coins": "coins",
    "by.dark": "The lantern went out",
    "by.thorn": "A thornling got you",
    "by.biter": "A biter got you",
    "by.mine": "You touched a spike ball",
    "by.crow": "The crow got you",
    "by.thornking": "The Thorn King got you",
    "by.crowqueen": "The Crow Queen got you",
    "by.snapper": "The Snapper got you",
    "by.jelly": "The jelly got you",
    "tip.dark": "Bigger loops give much more light.",
    "tip.small": "Wait until three or more are inside the loop.",
    "tip.mixed": "One species only: points grow squared.",
    "tip.tear": "Close the loop before an enemy reaches your trail.",
    "tip.hurt": "Sprint gets you out of trouble (tap or space).",
    "tip.combo": "Loop again within 4 seconds: the combo climbs to \xD78.",
    "set.title": "Settings",
    "set.music": "Music",
    "set.sfx": "Effects",
    "set.controls": "Touch controls",
    "set.ctl.anywhere": "Anywhere",
    "set.ctl.stickLeft": "Left",
    "set.ctl.stickRight": "Right",
    "set.ctlNote.anywhere": "Drag anywhere, tap = sprint",
    "set.ctlNote.stickLeft": "Stick on the left, tap right = sprint",
    "set.ctlNote.stickRight": "Stick on the right, tap left = sprint",
    "set.shake": "Screen shake",
    "set.haptics": "Vibration",
    "set.lang": "Language",
    "lang.auto": "Auto",
    "set.quality": "Graphics",
    "set.q.auto": "Auto",
    "set.q.high": "High",
    "set.q.medium": "Medium",
    "set.q.low": "Low",
    "set.debug": "Test panel",
    back: "BACK",
    on: "On",
    off: "Off",
    nocanvas: "Your browser cannot draw this game.",
    // phase 2
    "menu.wardrobe": "Wardrobe",
    "menu.book": "Animals",
    "menu.tasks": "Tasks",
    "menu.trophies": "Trophies",
    "menu.charms": "Charms",
    lvl: "Level {n}",
    xp: "+{n} XP",
    coins: "{n} coins",
    "animal.hare": "Glow Hare",
    "animal.lizard": "Dash Lizard",
    "animal.bird": "Flock Bird",
    "animal.owl": "Sneak Owl",
    "animal.fox": "Ghost Fox",
    "animal.beetle": "Golden Beetle",
    "enemy.thorn": "Thornling",
    "enemy.biter": "Biter",
    "enemy.mine": "Spike Ball",
    "enemy.crow": "Shadow Crow",
    "book.title": "Animal book",
    "book.caught": "{n} caught",
    "book.next": "next star at {n}",
    "book.full": "all stars",
    "book.unknown": "from night {n}",
    "book.shiny": "shiny \xD7{n}",
    "book.noShiny": "shiny one still missing",
    "wardrobe.title": "Wardrobe",
    "slot.fur": "Fur",
    "slot.vest": "Vest",
    "slot.line": "Trail",
    "slot.form": "Shape",
    "slot.lantern": "Lantern",
    "wear.on": "wearing",
    "wear.put": "WEAR",
    "wear.buy": "BUY",
    "wear.need": "{n} coins missing",
    "wear.level": "from level {n}",
    "wear.chest": "only in chests",
    "wear.star": "needs {n} stars in the book",
    "rarity.common": "common",
    "rarity.rare": "rare",
    "rarity.epic": "epic",
    "rarity.legendary": "legendary",
    "fur.std": "Lou",
    "fur.snow": "Snow Leopard",
    "fur.mint": "Mint",
    "fur.rose": "Rose",
    "fur.sand": "Desert",
    "fur.moss": "Moss",
    "fur.coral": "Coral",
    "fur.night": "Midnight",
    "fur.violet": "Violet",
    "fur.ember": "Ember",
    "fur.ice": "Ice",
    "fur.shadow": "Shadow",
    "fur.galaxy": "Galaxy",
    "fur.gold": "Solid Gold",
    "vest.none": "None",
    "vest.de": "Germany",
    "vest.at": "Austria",
    "vest.ch": "Switzerland",
    "vest.fr": "France",
    "vest.it": "Italy",
    "vest.es": "Spain",
    "vest.nl": "Netherlands",
    "vest.pl": "Poland",
    "vest.ua": "Ukraine",
    "vest.be": "Belgium",
    "vest.ie": "Ireland",
    "vest.se": "Sweden",
    "vest.br": "Brazil",
    "vest.jp": "Japan",
    "vest.tr": "T\xFCrkiye",
    "vest.pt": "Portugal",
    "line.std": "Sunbeam",
    "line.mint": "Mint",
    "line.sky": "Sky",
    "line.rose": "Rose",
    "line.lime": "Lime",
    "line.violet": "Violet",
    "line.ember": "Lava",
    "line.ice": "Ice",
    "line.rainbow": "Rainbow",
    "form.smooth": "Ribbon",
    "form.pearls": "Pearls",
    "form.wave": "Wave",
    "form.stars": "Stars",
    "form.hearts": "Hearts",
    "form.braid": "Braid",
    "lantern.std": "Lantern",
    "lantern.moon": "Moon",
    "lantern.leaf": "Leaf",
    "lantern.heart": "Heart",
    "lantern.star": "Star",
    "lantern.drop": "Drop",
    "lantern.flame": "Flame",
    "lantern.crystal": "Crystal",
    "charms.title": "Lucky charms",
    "charms.note": "New charms join with your level.",
    "charms.count": "{n} of {m}",
    "charms.locked": "from level {n}",
    "tasks.title": "Tasks",
    "tasks.new": "Three new tasks every day",
    "tasks.done": "Task done!",
    "task.animals": "Catch {n} animals",
    "task.night": "Reach night {n}",
    "task.big": "Catch {n} in one loop",
    "task.fever": "Reach loop fever {n}\xD7",
    "task.runs": "Play {n} runs",
    "task.enemies": "Loop {n} enemies",
    "task.boss": "Catch {n} bosses",
    "task.pure": "Close {n} loops with one species",
    "task.beetle": "Catch {n} golden beetles",
    "streak.title": "Daily streak",
    "streak.day": "Day {d}",
    "streak.toast": "Day {d} in a row: +{n} coins",
    "chest.title": "Surprise chest!",
    "chest.open": "OPEN",
    "chest.next": "Runs until the chest: {n}",
    "chest.pending": "{n} waiting",
    "chest.got": "You got",
    "chest.take": "GREAT!",
    "trophies.title": "Trophies",
    "medals.title": "Medals",
    "medal.0": "none yet",
    "medal.1": "Bronze",
    "medal.2": "Silver",
    "medal.3": "Gold",
    "medal.hint": "World cleared with 1, 2 or 3 hearts = bronze, silver, gold",
    "medal.new": "{m}: {w}",
    "new.charm": "New charm",
    "new.item": "New in the wardrobe",
    "new.ach": "Trophy",
    "new.star": "New star",
    "new.level": "LEVEL {n}!",
    "ach.loop5": "5 in one loop",
    "ach.loop10": "10 in one loop",
    "ach.loop15": "15 in one loop",
    "ach.pure8": "8 of one species in one loop",
    "ach.night5": "Reach night 5",
    "ach.night10": "Reach night 10",
    "ach.night16": "Reach night 16",
    "ach.night25": "Reach night 25",
    "ach.fever1": "First loop fever",
    "ach.fever50": "50 loop fevers",
    "ach.boss1": "First boss caught",
    "ach.boss4": "All four bosses caught",
    "ach.boss50": "50 bosses caught",
    "ach.animals1k": "1,000 animals",
    "ach.animals10k": "10,000 animals",
    "ach.animals50k": "50,000 animals",
    "ach.shiny1": "First shiny animal",
    "ach.shiny6": "Every species shiny",
    "ach.book": "All stars in the book",
    "ach.gold1": "First gold medal",
    "ach.gold5": "Gold in all worlds",
    "ach.score100k": "100,000 points in one run",
    "ach.score500k": "500,000 points in one run",
    "ach.clean3": "3 nights without a scratch",
    "ach.streak7": "7 days in a row",
    "ach.items25": "25 things in the wardrobe",
    "ach.rival": "NOXA the Queen beaten",
    // phase 3
    "rival.cub": "NOXA the Cub",
    "rival.hunter": "NOXA the Huntress",
    "rival.queen": "NOXA the Queen",
    "rival.daily": "NOXA",
    "title.rival": "{name} has {n}",
    "title.daily": "DAILY NIGHT",
    "title.dailyNew": "Same for everyone \xB7 new every day",
    "title.dailyBest": "Today: {n}",
    "banner.rival": "NOXA BEATEN!",
    "banner.further": "NEW RECORD!",
    "banner.daily": "DAILY NIGHT",
    "noxa.hello": "Try to catch me!",
    "over.rivalWin": "You beat {name}!",
    "over.rivalNext": "Next: {name} with {n}",
    "over.rivalMiss": "{n} more to beat {name}",
    "over.dailyRecord": "BEST TODAY!",
    "over.dailyBest": "Best today: {n}",
    "over.dailyNote": "Not on the leaderboard \xB7 a new night tomorrow",
    "twist.dark": "Dark night: light sinks faster, more points",
    "twist.swift": "Racing night: animals are faster",
    "twist.thorns": "Thorn night: one more thornling",
    "twist.gold": "Golden night: many golden beetles",
    "twist.many": "Swarm night: bigger packs",
    // phase 4
    "revive.title": "ONE MORE LIGHT?",
    "revive.text": "Half the light, at least one heart",
    "revive.yes": "GO ON",
    "revive.no": "No thanks",
    "over.double": "Double coins",
    "over.doubled": "Coins doubled!",
    "ad.none": "No ad right now",
    "ad.label": "Ad"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/render/view.js
  function createView() {
    const v = {
      W: 1,
      H: 1,
      s: 4,
      ox: 0,
      oy: 0,
      turned: false,
      side: false,
      fw: 0,
      fh: 0
    };
    v.layout = (W2, H) => {
      v.W = W2;
      v.H = H;
      v.turned = W2 > H * 1.05;
      const lw = v.turned ? FIELD.h : FIELD.w, lh = v.turned ? FIELD.w : FIELD.h;
      const bar2 = Math.max(52, Math.min(74, H * 0.095));
      const rim = 3.2;
      const top = Math.min(W2 / (lw + rim * 2), (H - bar2) / (lh + rim));
      const sideW = 112;
      const side = v.turned ? Math.min((W2 - sideW * 2) / lw, H / (lh + rim * 2)) : 0;
      v.side = side > top;
      v.s = Math.max(0.4, v.side ? side : top);
      v.fw = lw * v.s;
      v.fh = lh * v.s;
      v.ox = (W2 - v.fw) / 2;
      const free = H - (v.side ? 0 : bar2) - v.fh;
      v.oy = (v.side ? 0 : bar2) + free * (v.turned ? 0.5 : 0.22);
      v.bar = bar2;
    };
    v.X = (x, y) => v.ox + (v.turned ? y : x) * v.s;
    v.Y = (x, y) => v.oy + (v.turned ? x : y) * v.s;
    v.point = (x, y) => ({
      x: v.X(x, y),
      y: v.Y(x, y)
    });
    v.dir = (dx, dy) => v.turned ? {
      x: dy,
      y: dx
    } : {
      x: dx,
      y: dy
    };
    v.world = (px, py) => {
      const a = (px - v.ox) / v.s, b = (py - v.oy) / v.s;
      return v.turned ? {
        x: b,
        y: a
      } : {
        x: a,
        y: b
      };
    };
    return v;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/render/critters.js
  var BOX = 26;
  var paths = /* @__PURE__ */ new Map();
  var P = (d) => {
    let p = paths.get(d);
    if (!p) {
      p = new Path2D(d);
      paths.set(d, p);
    }
    return p;
  };
  function tools(g) {
    const T = {
      ell(x, y, rx, ry, fill, rot = 0, line = 0) {
        g.beginPath();
        g.ellipse(x, y, rx, ry, rot, 0, 7);
        if (fill) {
          g.fillStyle = fill;
          g.fill();
        }
        if (line) {
          g.lineWidth = line;
          g.strokeStyle = C.ink;
          g.stroke();
        }
      },
      shape(d, fill, line = 0, stroke = C.ink) {
        const p = P(d);
        if (fill) {
          g.fillStyle = fill;
          g.fill(p);
        }
        if (line) {
          g.lineWidth = line;
          g.strokeStyle = stroke;
          g.lineJoin = "round";
          g.lineCap = "round";
          g.stroke(p);
        }
      },
      line(d, stroke, w) {
        g.lineWidth = w;
        g.strokeStyle = stroke;
        g.lineJoin = "round";
        g.lineCap = "round";
        g.stroke(P(d));
      },
      // big shiny eye
      eye(x, y, r, o = {}) {
        T.ell(x, y, r * (o.wide || 0.92), r, o.white || "#fff", 0, o.line ?? 0.5);
        T.ell(x + (o.lx || 0) * r * 0.35, y + (o.ly || 0) * r * 0.35, r * (o.pupil || 0.62), r * (o.pupil || 0.62) * 1.12, o.color || C.ink);
        T.ell(x - r * 0.18 + (o.lx || 0) * r * 0.3, y - r * 0.32, r * 0.26, r * 0.26, "#fff");
      },
      grad(y0, y1, a, b) {
        const q = g.createLinearGradient(0, y0, 0, y1);
        q.addColorStop(0, a);
        q.addColorStop(1, b);
        return q;
      },
      halo(r, color, a = 0.5) {
        const q = g.createRadialGradient(0, 0, r * 0.2, 0, 0, r);
        q.addColorStop(0, color);
        q.addColorStop(1, color + "00");
        g.globalAlpha = a;
        g.fillStyle = q;
        g.fillRect(-r, -r, 2 * r, 2 * r);
        g.globalAlpha = 1;
      }
    };
    return T;
  }
  var DRAW = {
    hare(g, f) {
      const T = tools(g), [li, ma, da, gl] = ANIMAL_COLORS.hare;
      T.halo(12, gl, 0.42);
      const hop = f === 1;
      g.save();
      if (hop) {
        g.rotate(-0.16);
        g.scale(1.1, 0.94);
      }
      T.shape(hop ? "M-2 -5C-7 -9 -10 -11 -9.5 -8.5C-9 -6 -5 -4 -2 -3Z" : "M-2.6 -4C-6 -9 -5.8 -12.2 -3.8 -12C-1.6 -11.6 -0.6 -8 -0.6 -4Z", ma, 0.8);
      T.shape(hop ? "M1 -5C-3 -10 -6 -12.4 -5.4 -9.8C-5 -7.4 -1 -4 1 -3Z" : "M1 -4C0.4 -9.4 1.6 -12.6 3.6 -12.2C5.6 -11.6 4.6 -7.4 3.2 -4Z", li, 0.8);
      if (!hop) {
        T.shape("M-3 -5C-4.6 -8.4 -4.4 -10.4 -3.6 -10.4C-2.4 -10 -1.8 -7.6 -1.7 -5Z", "#ff9ec4");
        T.shape("M1.9 -5C1.6 -8.4 2.4 -10.6 3.4 -10.4C4.4 -10 3.4 -7 2.8 -5Z", "#ff9ec4");
      }
      T.ell(-6.6, 4.4, 2.3, 2.3, li, 0, 0.8);
      T.ell(-1.4, 3.8, 6.2, 5, T.grad(-1, 9, li, ma), 0, 0.9);
      T.ell(-3.4, 8, 2.7, 1.5, li, 0, 0.7);
      T.ell(2.8, 8, 2.3, 1.4, li, 0, 0.7);
      T.ell(1.8, -1, 5.2, 4.7, T.grad(-6, 4, li, ma), 0, 0.9);
      T.eye(0.4, -1.4, 1.5);
      T.eye(4.6, -1.4, 1.4);
      T.ell(2.8, 0.7, 0.8, 0.55, "#ff7aa8");
      T.ell(-1.4, 1, 1, 0.6, "rgba(255,120,170,0.5)");
      T.ell(6, 0.9, 0.7, 0.5, "rgba(255,120,170,0.5)");
      T.ell(-3, 2.6, 1, 0.8, da);
      T.ell(-5, 4.6, 0.8, 0.7, da);
      g.restore();
    },
    lizard(g, f) {
      const T = tools(g), [li, ma, da, gl] = ANIMAL_COLORS.lizard;
      T.halo(12, gl, 0.38);
      const k = f ? 1 : -1;
      T.line(`M-2 0C-5 ${1.5 * k} -7 ${-3 * k} -11.6 ${1.6 * k}`, C.ink, 3.9);
      T.line(`M-2 0C-5 ${1.5 * k} -7 ${-3 * k} -11.6 ${1.6 * k}`, ma, 2.5);
      for (const [x, y, dx] of [
        [
          2.6,
          3.6,
          k
        ],
        [
          2.6,
          -3.6,
          -k
        ],
        [
          -2.4,
          3.4,
          -k
        ],
        [
          -2.4,
          -3.4,
          k
        ]
      ]) {
        T.line(`M${x} ${y * 0.5}L${x + dx * 1.4} ${y * 1.45}`, C.ink, 2.4);
        T.line(`M${x} ${y * 0.5}L${x + dx * 1.4} ${y * 1.45}`, ma, 1.3);
        T.ell(x + dx * 1.6, y * 1.5, 1.1, 1.1, li, 0, 0.4);
      }
      T.ell(0, 0, 5.2, 3.2, T.grad(-3, 3, li, ma), 0, 0.9);
      for (const x of [
        -3,
        -0.4,
        2
      ]) T.ell(x, 0, 0.9, 1.6, da);
      T.shape("M3.4 -3C6 -4.6 10.6 -2.6 11.2 0C10.6 2.6 6 4.6 3.4 3C2.6 1 2.6 -1 3.4 -3Z", ma, 0.9);
      T.eye(6.2, -2.8, 1.6, {
        lx: 0.6
      });
      T.eye(6.2, 2.8, 1.6, {
        lx: 0.6
      });
      T.ell(9.8, -0.7, 0.3, 0.3, da);
      T.ell(9.8, 0.7, 0.3, 0.3, da);
    },
    bird(g, f) {
      const T = tools(g), [li, ma, da, gl] = ANIMAL_COLORS.bird;
      T.halo(11, gl, 0.4);
      const w = [
        -7,
        0,
        6
      ][f] ?? 0;
      T.shape("M-4 1L-10 -1.6L-8.6 1.4L-10.4 4L-4 3.4Z", da, 0.8);
      T.shape(`M1 0C-1 ${w * 0.7 - 1} -4 ${w - 2} -7 ${w - 1.4}C-5.6 ${w * 0.5 + 2} -4 3 -1 3Z`, da, 0.8);
      T.ell(0, 1, 5.6, 4.3, T.grad(-3, 5, li, ma), 0, 0.9);
      T.ell(1.4, 3, 3.4, 1.9, li);
      T.shape("M5 -0.6L10 1L5 2.6Z", "#ffd23d", 0.8);
      T.shape("M0.6 -3C0 -6 -1.6 -6.6 -2.6 -6.4C-1.8 -5.2 -1.6 -4 -1.4 -2.8Z", ma, 0.7);
      T.eye(2.8, -0.6, 1.7, {
        lx: 0.5
      });
      T.shape(`M-0.6 0.4C-2 ${w * 0.8} -5 ${w * 1.15} -8 ${w * 1.2}C-6.6 ${w * 0.4 + 3} -4 4.4 -0.8 3Z`, ma, 0.8);
    },
    owl(g, f) {
      const T = tools(g), [li, ma, da, gl] = ANIMAL_COLORS.owl;
      T.halo(12, gl, 0.42);
      const k = f ? 2.6 : 0;
      T.shape(`M-6 -1C-${9 + k} ${1 - k} -${9.4 + k} ${6 - k} -6 8Z`, da, 0.8);
      T.shape(`M6 -1C${9 + k} ${1 - k} ${9.4 + k} ${6 - k} 6 8Z`, da, 0.8);
      T.shape("M-6.6 -5L-7.4 -11L-2.4 -7.6H2.4L7.4 -11L6.6 -5C8.4 0 7.6 9.4 0 9.6C-7.6 9.4 -8.4 0 -6.6 -5Z", T.grad(-9, 9, ma, da), 0.9);
      T.ell(0, 4.6, 4.3, 4, li);
      for (const [x, y] of [
        [
          -1.8,
          3
        ],
        [
          1.8,
          3
        ],
        [
          0,
          4.8
        ],
        [
          -1.8,
          6.4
        ],
        [
          1.8,
          6.4
        ]
      ]) T.shape(`M${x - 0.9} ${y}L${x} ${y + 1.2}L${x + 0.9} ${y}`, null, 0.5, ma);
      T.ell(-3, -2.6, 3.7, 3.7, li, 0, 0.7);
      T.ell(3, -2.6, 3.7, 3.7, li, 0, 0.7);
      T.eye(-3, -2.6, 2.6, {
        white: "#ffe98a",
        pupil: f ? 0.42 : 0.66
      });
      T.eye(3, -2.6, 2.6, {
        white: "#ffe98a",
        pupil: f ? 0.42 : 0.66
      });
      T.shape("M-1 -1.2L0 1.4L1 -1.2Z", "#ff9d1c", 0.6);
      T.ell(-2.2, 9.6, 1.5, 0.8, "#ff9d1c", 0, 0.5);
      T.ell(2.2, 9.6, 1.5, 0.8, "#ff9d1c", 0, 0.5);
    },
    fox(g, f) {
      const T = tools(g), [li, ma, da, gl] = ANIMAL_COLORS.fox;
      T.halo(12.5, gl, 0.55);
      const k = f ? 1.4 : -0.6;
      T.shape(`M-3 5C-9 7 -12 1 -8.6 -${4 + k}C-8.8 -1 -6 -1 -6.6 -${7 + k}C-3 -4 -2 0 -1 3Z`, T.grad(-8, 6, li, ma), 0.8);
      T.shape(`M-4.6 1C-5 5 -5.4 8 -4 9.4C-2.8 ${8 + k * 0.4} -1.6 ${8 + k * 0.4} -0.6 9.6C0.6 ${8 - k * 0.4} 2 ${8 - k * 0.4} 3 9.4C4.6 8 4.6 4 4.6 1Z`, T.grad(0, 9, ma, "rgba(98,189,255,0.35)"), 0.8);
      T.shape("M-5 -4.4L-5 -11L-0.4 -7.6H3.6L8 -11L8 -4.4C8.4 -1 5 3.4 1.5 3.6C-2 3.4 -5.4 -1 -5 -4.4Z", T.grad(-9, 3, li, ma), 0.9);
      T.shape("M-3.9 -6.6L-3.9 -9L-1.9 -7.4Z", da);
      T.shape("M6.9 -6.6L6.9 -9L4.9 -7.4Z", da);
      T.shape("M-1.4 0C-0.4 -1.4 3.4 -1.4 4.4 0C3.8 2 2.6 3 1.5 3C0.4 3 -0.8 2 -1.4 0Z", "#fff");
      T.shape("M-3.4 -3.4Q-1.6 -5.4 -0.2 -3Q-1.8 -2 -3.4 -3.4Z", C.ink);
      T.shape("M6.4 -3.4Q4.6 -5.4 3.2 -3Q4.8 -2 6.4 -3.4Z", C.ink);
      T.ell(-1.4, -3.7, 0.5, 0.5, "#fff");
      T.ell(4.2, -3.7, 0.5, 0.5, "#fff");
      T.ell(1.5, 0.4, 0.9, 0.7, C.ink);
    },
    beetle(g, f) {
      const T = tools(g), [li, ma, da, gl] = ANIMAL_COLORS.beetle;
      T.halo(13, gl, 0.7);
      const k = f ? 1 : -1;
      for (const y of [
        -1,
        1
      ]) for (const x of [
        -3.4,
        0,
        3.4
      ]) {
        T.line(`M${x} ${y * 3}L${x + k * y * 0.8 + (x > 0 ? 1 : -1)} ${y * 7.6}`, C.ink, 1.3);
      }
      T.line("M6 -1.4Q9 -4 10.4 -3.4", C.ink, 1);
      T.line("M6 1.4Q9 4 10.4 3.4", C.ink, 1);
      T.ell(5.6, 0, 3, 3.3, da, 0, 0.9);
      T.ell(-0.8, 0, 6.6, 5.6, T.grad(-5, 5, li, ma), 0, 1);
      T.line("M5.2 0H-7.2", da, 0.9);
      T.ell(-1, -2.8, 1.2, 1, da);
      T.ell(-1, 2.8, 1.2, 1, da);
      T.ell(-4.2, -2, 0.8, 0.7, da);
      T.ell(-4.2, 2, 0.8, 0.7, da);
      T.ell(1.8, -3, 1.6, 0.7, "#fff", -0.4);
      T.eye(6.6, -1.9, 1.2, {
        lx: 0.7
      });
      T.eye(6.6, 1.9, 1.2, {
        lx: 0.7
      });
    },
    // ---------------------------------------------------------------- enemies
    thorn(g) {
      const T = tools(g);
      T.halo(13, C.danger, 0.4);
      g.beginPath();
      for (let i = 0; i < 11; i++) {
        const a = i / 11 * 6.2832, w = 0.2, R3 = i % 2 ? 11.4 : 10.2;
        g[i ? "lineTo" : "moveTo"](Math.cos(a - w) * 7, Math.sin(a - w) * 7);
        g.lineTo(Math.cos(a) * R3, Math.sin(a) * R3);
        g.lineTo(Math.cos(a + w) * 7, Math.sin(a + w) * 7);
      }
      g.closePath();
      g.fillStyle = C.spike;
      g.fill();
      g.lineWidth = 0.9;
      g.strokeStyle = C.ink;
      g.lineJoin = "round";
      g.stroke();
      T.ell(0, 0, 7.4, 7.4, C.dangerMid, 0, 0.9);
      T.ell(-1.5, -1.8, 4.6, 4.4, "#b8203c");
      for (const a of [
        0.6,
        2.2,
        3.9,
        5.3
      ]) T.shape(`M${Math.cos(a) * 5 - 0.8} ${Math.sin(a) * 5 + 0.7}L${Math.cos(a) * 5} ${Math.sin(a) * 5 - 1.4}L${Math.cos(a) * 5 + 0.8} ${Math.sin(a) * 5 + 0.7}Z`, C.spike);
    },
    thornface(g) {
      const T = tools(g);
      T.shape("M-5 -2.6L-0.8 -0.6L-1.4 1.8C-3 2.6 -5 1.4 -5 -2.6Z", "#fff35a", 0.6);
      T.shape("M5 -2.6L0.8 -0.6L1.4 1.8C3 2.6 5 1.4 5 -2.6Z", "#fff35a", 0.6);
      T.ell(-2.4, 0.5, 0.7, 0.9, C.ink);
      T.ell(2.4, 0.5, 0.7, 0.9, C.ink);
      T.shape("M-3 4.4L-1.5 3.4L0 4.4L1.5 3.4L3 4.4", null, 0.9);
    },
    biter(g, f) {
      const T = tools(g);
      T.halo(13, C.danger, 0.4);
      T.ell(-4.4, 8.4, 2.3, 1.5, C.dangerDark, 0, 0.8);
      T.ell(2, 8.4, 2.3, 1.5, C.dangerDark, 0, 0.8);
      const o = f ? 0.62 : 0.16;
      T.ell(-1, 1, 7.4, 6.8, "#3a0a1c", 0, 0.9);
      g.save();
      g.translate(-5, 1.4);
      g.rotate(o * 0.8);
      T.shape("M0 0L13.6 0C13 5.4 7 7.4 1 6.6C-2.4 5.6 -2.6 2 0 0Z", C.dangerMid, 0.9);
      for (let i = 0; i < 5; i++) T.shape(`M${2.4 + i * 2.3} 0.3L${3.5 + i * 2.3} -2.7L${4.6 + i * 2.3} 0.3Z`, "#fff", 0.5);
      g.restore();
      g.save();
      g.translate(-5, 1.4);
      g.rotate(-o);
      T.shape("M0 0C-3.6 -3 -2 -9.4 5 -9.4C10.4 -9.4 14 -5 14.4 0Z", T.grad(-9, 0, "#ff5a4a", C.dangerMid), 0.9);
      for (let i = 0; i < 5; i++) T.shape(`M${2.4 + i * 2.4} -0.3L${3.6 + i * 2.4} 2.8L${4.8 + i * 2.4} -0.3Z`, "#fff", 0.5);
      T.shape("M-1.6 -6.4L-4.4 -10.4L1 -8.8Z", C.spike, 0.7);
      T.shape("M2 -9L2.4 -13L5.4 -9.4Z", C.spike, 0.7);
      T.shape("M4.6 -7.4L10.4 -5C10 -2.6 6 -2.6 4.6 -7.4Z", "#fff35a", 0.6);
      T.ell(8, -4.8, 0.8, 1, C.ink);
      g.restore();
    },
    mine(g) {
      const T = tools(g);
      T.halo(13, "#ff2b8a", 0.45);
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * 6.2832 + 0.2;
        g.beginPath();
        g.moveTo(Math.cos(a) * 5, Math.sin(a) * 5);
        g.lineTo(Math.cos(a) * 11.6, Math.sin(a) * 11.6);
        g.lineWidth = 1.7;
        g.strokeStyle = C.ink;
        g.lineCap = "round";
        g.stroke();
        g.lineWidth = 0.8;
        g.strokeStyle = "#ff8ac0";
        g.stroke();
        T.ell(Math.cos(a) * 11.6, Math.sin(a) * 11.6, 0.9, 0.9, "#ffd0e6");
      }
      T.ell(0, 0, 6.2, 6.2, "#250a2c", 0, 0.9);
      T.ell(-1.6, -2, 2.6, 1.8, "#5a2a66", -0.6);
      T.ell(0, 0.6, 3, 3, "#ff2b6a", 0, 0.6);
      T.ell(0, 0.6, 1.6, 1.6, "#ffd0c0");
      T.line("M-3.6 -2.6L-1 -1.4M3.6 -2.6L1 -1.4", C.ink, 1.1);
    },
    crow(g, f) {
      const T = tools(g);
      const w = [
        -1,
        0,
        1
      ][f] ?? 0;
      T.halo(13, "#7a4aff", 0.35);
      for (const s of [
        -1,
        1
      ]) {
        g.save();
        g.scale(1, s);
        g.rotate(w * 0.16);
        T.shape(`M2 1C1 5 -1 ${10 - Math.abs(w) * 2} -3 ${12.4 - Math.abs(w) * 2.4}L-3.4 9L-6 10.4L-5.4 7L-8 7.4L-5 1Z`, "#1a1236", 0.8, "#8a6aff");
        g.restore();
      }
      T.shape("M-5 -1.6L-11 -3L-9.6 0L-11 3L-5 1.6Z", "#1a1236", 0.8, "#8a6aff");
      T.ell(0, 0, 6, 3.3, "#2a1c52", 0, 0.8);
      T.ell(5.6, 0, 3, 2.8, "#2a1c52", 0, 0.8);
      T.shape("M7.8 -1.4L12.4 0L7.8 1.4Z", "#ffcf5a", 0.7);
      T.ell(6.4, -1.5, 0.9, 0.8, "#ff4a5a");
      T.ell(6.4, 1.5, 0.9, 0.8, "#ff4a5a");
    }
  };
  var TURNS = {
    lizard: true,
    beetle: true,
    crow: true
  };
  function createSprites() {
    const cache = /* @__PURE__ */ new Map();
    let px = 4;
    return {
      setScale(p) {
        p = Math.max(1.2, Math.round(p * 4) / 4);
        if (p !== px) {
          px = p;
          cache.clear();
        }
      },
      get(kind, frame = 0, tint = "") {
        const key = kind + frame + tint;
        let c = cache.get(key);
        if (!c) {
          c = document.createElement("canvas");
          c.width = c.height = Math.ceil(BOX * px);
          const g = c.getContext("2d");
          g.setTransform(px, 0, 0, px, c.width / 2, c.height / 2);
          DRAW[kind](g, frame);
          if (tint === "white") {
            g.globalCompositeOperation = "source-atop";
            g.fillStyle = "rgba(255,255,255,0.8)";
            g.fillRect(-BOX, -BOX, BOX * 2, BOX * 2);
          }
          cache.set(key, c);
        }
        return c;
      }
    };
  }
  function portrait(kind, size, frame = 0) {
    const c = document.createElement("canvas");
    const d = Math.min(2, typeof window !== "undefined" && window.devicePixelRatio || 1);
    c.width = c.height = Math.round(size * d);
    c.style.width = c.style.height = size + "px";
    const g = c.getContext("2d"), k = size * d / BOX;
    g.setTransform(k, 0, 0, k, c.width / 2, c.height / 2);
    DRAW[kind](g, frame);
    if (kind === "thorn") DRAW.thornface(g, 0);
    return c;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/render/lou.js
  var TAU = Math.PI * 2;
  var STD_LOOK = {
    fur: FUR.std,
    vest: null,
    lantern: LANTERN.std,
    lanternKind: "std"
  };
  function paintVest(g, v, x, y, w, h) {
    const [kind, ...c] = v, n = c.length, r = Math.min(w, h) * 0.3, cx = x + w / 2, cy = y + h * 0.54;
    if (kind === "h" || kind === "v") {
      c.forEach((col, i) => {
        g.fillStyle = col;
        if (kind === "v") g.fillRect(x + w * i / n, y, w / n + 0.6, h);
        else g.fillRect(x, y + h * i / n, w, h / n + 0.6);
      });
      return;
    }
    g.fillStyle = c[0];
    g.fillRect(x, y, w, h);
    g.fillStyle = c[1];
    g.beginPath();
    if (kind === "x") {
      g.fillRect(cx - r * 0.3, cy - r, r * 0.6, r * 2);
      g.fillRect(cx - r, cy - r * 0.3, r * 2, r * 0.6);
    } else if (kind === "y") {
      g.fillRect(x + w * 0.3, y, w * 0.15, h);
      g.fillRect(x, cy - h * 0.09, w, h * 0.18);
    } else if (kind === "o") {
      g.arc(cx, cy, r, 0, TAU);
      g.fill();
    } else if (kind === "m") {
      g.arc(cx, cy, r, 0, TAU);
      g.fill();
      g.fillStyle = c[0];
      g.beginPath();
      g.arc(cx + r * 0.36, cy, r * 0.8, 0, TAU);
      g.fill();
    } else {
      g.moveTo(cx, cy - r * 1.4);
      g.lineTo(cx + r * 1.7, cy);
      g.lineTo(cx, cy + r * 1.4);
      g.lineTo(cx - r * 1.7, cy);
      g.closePath();
      g.fill();
      g.fillStyle = c[2];
      g.beginPath();
      g.arc(cx, cy, r * 0.62, 0, TAU);
      g.fill();
    }
  }
  function lantern(g, x, y, k, look, glow, swing = 0) {
    const [glass, light, metal] = look.lantern;
    g.save();
    g.translate(x, y);
    g.rotate(swing);
    g.scale(k, k);
    if (glow > 0.02) {
      const q = g.createRadialGradient(0, 2.4, 0.4, 0, 2.4, 6.5);
      q.addColorStop(0, light);
      q.addColorStop(1, light + "00");
      g.globalAlpha *= 0.75 * glow;
      g.fillStyle = q;
      g.beginPath();
      g.arc(0, 2.4, 6.5, 0, TAU);
      g.fill();
      g.globalAlpha /= 0.75 * glow;
    }
    g.strokeStyle = C.ink;
    g.lineWidth = 0.45;
    g.lineJoin = "round";
    g.beginPath();
    switch (look.lanternKind) {
      case "moon":
        g.arc(0, 2.4, 2, 0.7, 5.5);
        g.arc(0.9, 2.4, 1.5, 5.1, 1.2, true);
        break;
      case "leaf":
        g.moveTo(0, 0.2);
        g.quadraticCurveTo(2.8, 2, 0, 5);
        g.quadraticCurveTo(-2.8, 2, 0, 0.2);
        break;
      case "heart":
        g.moveTo(0, 4.6);
        g.bezierCurveTo(-3.6, 2.2, -1.8, -0.4, 0, 1.4);
        g.bezierCurveTo(1.8, -0.4, 3.6, 2.2, 0, 4.6);
        break;
      case "star":
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 1.1 : 2.5;
          g[i ? "lineTo" : "moveTo"](Math.cos(a) * r, 2.5 + Math.sin(a) * r);
        }
        break;
      case "drop":
        g.moveTo(0, 0);
        g.bezierCurveTo(1, 1.6, 2, 2.4, 2, 3.4);
        g.arc(0, 3.4, 2, 0, Math.PI);
        g.bezierCurveTo(-2, 2.4, -1, 1.6, 0, 0);
        break;
      case "flame":
        g.moveTo(0.3, -0.4);
        g.bezierCurveTo(0.6, 1.4, 2.4, 2, 1.8, 3.8);
        g.bezierCurveTo(1.2, 5.4, -1.4, 5.4, -1.9, 3.8);
        g.bezierCurveTo(-2.3, 2.4, -0.9, 2, 0.3, -0.4);
        break;
      case "crystal":
        g.moveTo(0, 0);
        g.lineTo(1.6, 1.4);
        g.lineTo(1.3, 3.8);
        g.lineTo(0, 5.2);
        g.lineTo(-1.3, 3.8);
        g.lineTo(-1.6, 1.4);
        break;
      default:
        g.moveTo(-1.2, 0.8);
        g.quadraticCurveTo(-2.4, 2.6, -1.3, 4.2);
        g.lineTo(1.3, 4.2);
        g.quadraticCurveTo(2.4, 2.6, 1.2, 0.8);
    }
    g.closePath();
    g.fillStyle = glow > 0.02 ? glass : "#3a4450";
    g.fill();
    g.stroke();
    g.fillStyle = metal;
    g.fillRect(-1, -0.2, 2, 1);
    g.strokeRect(-1, -0.2, 2, 1);
    if (look.lanternKind === "std") {
      g.fillRect(-1.5, 4.1, 3, 0.8);
      g.strokeRect(-1.5, 4.1, 3, 0.8);
    }
    if (glow > 0.02) {
      g.fillStyle = "#fff";
      g.globalAlpha *= 0.9;
      g.beginPath();
      g.ellipse(-0.5, 2.1, 0.4, 0.8, 0.3, 0, TAU);
      g.fill();
      g.globalAlpha /= 0.9;
    }
    g.restore();
  }
  function drawLou(g, x, y, s, st, look = STD_LOOK) {
    const [li, ma, da, spot, glow] = look.fur;
    const { dx, dy } = st, hx = st.hx * 0.8, hy = st.hy * 0.8;
    const sx = 0, sy = 0;
    const run = st.run, ph = st.gait;
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.lineCap = "round";
    g.lineJoin = "round";
    g.fillStyle = "rgba(0,8,16,0.4)";
    g.beginPath();
    g.ellipse((sx + hx) / 2, (sy + hy) / 2 + 2.6, 6.4, 3.6, Math.atan2(-hy, -hx), 0, TAU);
    g.fill();
    const nx = -dy, ny = dx;
    const t2 = st.tail;
    if (t2 && t2.length > 1) {
      for (const [w, col] of [
        [
          2.5,
          C.ink
        ],
        [
          1.6,
          ma
        ]
      ]) {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(hx, hy);
        for (let i = 0; i < t2.length - 1; i++) g.quadraticCurveTo(t2[i].x, t2[i].y, (t2[i].x + t2[i + 1].x) / 2, (t2[i].y + t2[i + 1].y) / 2);
        g.stroke();
      }
      const e = t2[t2.length - 1], e0 = t2[t2.length - 2];
      g.strokeStyle = da;
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo((e0.x + e.x) / 2, (e0.y + e.y) / 2);
      g.lineTo(e.x, e.y);
      g.stroke();
    }
    const swing = Math.sin(ph) * run, swing2 = Math.cos(ph) * run;
    const paw = (px, py, k, side, big) => {
      const qx = px + nx * side * 3.7 + dx * k * 3.3, qy = py + ny * side * 3.7 + dy * k * 3.3 + 1.5;
      g.strokeStyle = C.ink;
      g.lineWidth = 3.1;
      g.beginPath();
      g.moveTo(px + nx * side * 1.8, py + ny * side * 1.8 + 0.4);
      g.lineTo(qx, qy);
      g.stroke();
      g.strokeStyle = da;
      g.lineWidth = 2;
      g.stroke();
      g.fillStyle = li;
      g.beginPath();
      g.ellipse(qx, qy + 0.2, big, big * 0.82, 0, 0, TAU);
      g.fill();
      g.lineWidth = 0.5;
      g.strokeStyle = C.ink;
      g.stroke();
    };
    paw(hx, hy, -swing + 0.1, 1, 1.35);
    paw(hx, hy, -swing2 + 0.1, -1, 1.35);
    paw(sx, sy, swing + 0.45, 1, 1.55);
    paw(sx, sy, swing2 + 0.45, -1, 1.55);
    const bob = Math.abs(Math.sin(ph)) * run * 0.7;
    const mx = (sx + hx) / 2 + nx * swing * 0.35, my = (sy + hy) / 2 + ny * swing * 0.35 - bob;
    const spine = () => {
      g.beginPath();
      g.moveTo(hx, hy);
      g.quadraticCurveTo(mx, my, sx, sy - bob * 0.5);
      g.stroke();
    };
    const mass = (grow, up, waist, hip, sh) => {
      g.lineWidth = waist + grow * 2;
      g.save();
      g.translate(0, up);
      spine();
      g.beginPath();
      g.ellipse(hx + nx * swing * 0.2, hy, hip + grow, hip * 0.94 + grow, 0, 0, TAU);
      g.fill();
      g.beginPath();
      g.ellipse(sx, sy - bob * 0.5, sh + grow, sh * 0.94 + grow, 0, 0, TAU);
      g.fill();
      g.restore();
    };
    g.strokeStyle = g.fillStyle = C.ink;
    mass(0.65, 0, 5.4, 3.85, 3.5);
    g.strokeStyle = g.fillStyle = da;
    mass(0, 0, 5.4, 3.85, 3.5);
    g.strokeStyle = g.fillStyle = ma;
    mass(-0.5, -0.6, 5.4, 3.85, 3.5);
    g.save();
    g.translate(0, -1.5);
    g.strokeStyle = li;
    g.globalAlpha = 0.6;
    g.lineWidth = 1.5;
    spine();
    g.globalAlpha = 1;
    g.restore();
    const at = (k) => ({
      x: hx + (sx - hx) * k + (mx - (sx + hx) / 2) * 4 * k * (1 - k) * 0.5,
      y: hy + (sy - hy) * k + (my - (sy + hy) / 2) * 4 * k * (1 - k) * 0.5 - 0.5
    });
    if (look.vest) {
      const cols = look.vest.slice(1), n = cols.length;
      g.save();
      g.lineCap = "butt";
      const kind = look.vest[0], band = (a0, b0, c, w) => {
        const a = at(a0), b = at(b0);
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
      }, disc = (c, r, o = 0) => {
        const p = at(0.55 + o);
        g.fillStyle = c;
        g.beginPath();
        g.arc(p.x, p.y, r, 0, TAU);
        g.fill();
      };
      if (kind !== "v" && kind !== "h") {
        band(0.24, 0.86, cols[0], 5.8);
        if (kind === "x") {
          band(0.34, 0.76, cols[1], 1.1);
          band(0.46, 0.64, cols[1], 3.2);
        } else if (kind === "y") {
          band(0.24, 0.86, cols[1], 1.1);
          band(0.58, 0.72, cols[1], 5.8);
        } else {
          disc(cols[1], kind === "d" ? 2 : 1.7);
          if (kind === "m") disc(cols[0], 1.35, 0.1);
          if (kind === "d") disc(cols[2], 1);
        }
      } else if (kind === "v") {
        const a = at(0.24), b = at(0.86);
        cols.forEach((c, i) => {
          const o = ((i + 0.5) / n - 0.5) * 5.8;
          g.strokeStyle = c;
          g.lineWidth = 5.8 / n + 0.12;
          g.beginPath();
          g.moveTo(a.x + nx * o, a.y + ny * o);
          g.lineTo(b.x + nx * o, b.y + ny * o);
          g.stroke();
        });
      } else {
        cols.forEach((c, i) => {
          const a = at(0.86 - 0.62 * i / n), b = at(0.86 - 0.62 * (i + 1) / n - 0.01);
          g.strokeStyle = c;
          g.lineWidth = 5.8;
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo(b.x, b.y);
          g.stroke();
        });
      }
      g.restore();
    } else {
      const R3 = [
        [
          -0.3,
          0.1
        ],
        [
          -0.02,
          2.1
        ],
        [
          0,
          -2.1
        ],
        [
          0.2,
          0
        ],
        [
          0.5,
          1.5
        ],
        [
          0.52,
          -1.5
        ],
        [
          0.8,
          0.2
        ],
        [
          0.98,
          2.1
        ],
        [
          1,
          -2.1
        ]
      ];
      R3.forEach(([k, o], i) => {
        const p = at(k), px = p.x + nx * o, py = p.y + ny * o;
        g.fillStyle = spot;
        g.beginPath();
        g.ellipse(px, py, 1.05, 0.95, 0, 0, TAU);
        g.fill();
        const on = st.ready >= 1 || i / R3.length < st.ready;
        g.fillStyle = on ? glow : da;
        g.beginPath();
        g.ellipse(px, py, 0.55, 0.5, 0, 0, TAU);
        g.fill();
      });
    }
    const hr = 4.1, cx = sx + dx * 3.5, cy = sy + dy * 2.9 - 1.9 - bob;
    lantern(g, sx + dx * 2.6, sy + dy * 2.2 + 1.5, 0.5, look, st.light, -dx * 0.35 * run + Math.sin(ph) * 0.15);
    const fx = dx * 1.5, fy = dy * 1.25;
    for (const side of [
      -1,
      1
    ]) {
      const ex2 = cx + side * 3 - fx * 0.55, ey2 = cy - 3.1 - fy * 0.35;
      g.fillStyle = ma;
      g.strokeStyle = C.ink;
      g.lineWidth = 0.65;
      g.beginPath();
      g.arc(ex2, ey2, 1.75, 0, TAU);
      g.fill();
      g.stroke();
      g.fillStyle = dy < -0.55 ? da : "#ff9ab0";
      g.beginPath();
      g.arc(ex2 + fx * 0.12, ey2 + 0.2, 0.9, 0, TAU);
      g.fill();
    }
    const q = g.createLinearGradient(0, cy - hr, 0, cy + hr);
    q.addColorStop(0, li);
    q.addColorStop(0.35, ma);
    q.addColorStop(1, ma);
    g.fillStyle = q;
    g.strokeStyle = C.ink;
    g.lineWidth = 0.7;
    g.beginPath();
    g.ellipse(cx, cy, hr * 1.1, hr, 0, 0, TAU);
    g.fill();
    g.stroke();
    g.save();
    g.beginPath();
    g.ellipse(cx, cy, hr * 1.08, hr * 0.97, 0, 0, TAU);
    g.clip();
    g.fillStyle = spot;
    for (const [ox, oy, r] of [
      [
        0,
        -3.2,
        0.7
      ],
      [
        -1.5,
        -2.7,
        0.55
      ],
      [
        1.5,
        -2.7,
        0.55
      ],
      [
        -3.7,
        -0.4,
        0.6
      ],
      [
        3.7,
        -0.4,
        0.6
      ]
    ]) {
      g.beginPath();
      g.ellipse(cx + ox + fx * 0.7, cy + oy + fy * 0.9 + 0.2, r, r * 0.8, 0, 0, TAU);
      g.fill();
    }
    const ex = cx + fx, ey = cy + fy;
    g.fillStyle = "#fff8e8";
    g.beginPath();
    g.ellipse(ex + fx * 0.15 - 0.85, ey + 1.7, 1.35, 1.1, 0, 0, TAU);
    g.ellipse(ex + fx * 0.15 + 0.85, ey + 1.7, 1.35, 1.1, 0, 0, TAU);
    g.fill();
    g.fillStyle = "#5a1a2a";
    g.beginPath();
    g.ellipse(ex + fx * 0.25, ey + 1.05, 0.72, 0.5, 0, 0, TAU);
    g.fill();
    const mood = st.mood;
    g.strokeStyle = "#5a1a2a";
    g.lineWidth = 0.32;
    g.beginPath();
    if (mood === "cheer") {
      g.fillStyle = "#8a1f3a";
      g.ellipse(ex + fx * 0.2, ey + 2.35, 1, 0.75, 0, 0, Math.PI);
      g.fill();
    } else if (mood === "ouch") {
      g.ellipse(ex, ey + 2.6, 0.6, 0.5, 0, 0, TAU);
      g.stroke();
    } else {
      g.moveTo(ex - 0.9, ey + 2.1);
      g.quadraticCurveTo(ex - 0.4, ey + 2.7, ex, ey + 2.1);
      g.quadraticCurveTo(ex + 0.4, ey + 2.7, ex + 0.9, ey + 2.1);
      g.stroke();
    }
    g.restore();
    const open = Math.max(0.08, 1 - st.blink);
    for (const side of [
      -1,
      1
    ]) {
      const x0 = ex + side * 1.75 - (side === Math.sign(dx) ? 0 : fx * 0.08), y0 = ey - 0.6;
      if (mood === "ouch") {
        g.strokeStyle = C.ink;
        g.lineWidth = 0.6;
        g.beginPath();
        g.moveTo(x0 - side * 0.9, y0 - 0.8);
        g.lineTo(x0 + side * 0.4 * -1, y0);
        g.lineTo(x0 - side * 0.9, y0 + 0.8);
        g.stroke();
        continue;
      }
      if (mood === "cheer") {
        g.strokeStyle = C.ink;
        g.lineWidth = 0.65;
        g.beginPath();
        g.arc(x0, y0 + 0.4, 1, Math.PI * 1.1, Math.PI * 1.9);
        g.stroke();
        continue;
      }
      g.fillStyle = "#fff";
      g.strokeStyle = C.ink;
      g.lineWidth = 0.45;
      g.beginPath();
      g.ellipse(x0, y0, 1.3, 1.55 * open, 0, 0, TAU);
      g.fill();
      g.stroke();
      if (open > 0.4) {
        g.fillStyle = "#0a4a52";
        g.beginPath();
        g.ellipse(x0 + dx * 0.35, y0 + dy * 0.35, 0.92, 1.1 * open, 0, 0, TAU);
        g.fill();
        g.fillStyle = "#fff";
        g.beginPath();
        g.arc(x0 - 0.25 + dx * 0.3, y0 - 0.45 + dy * 0.3, 0.38, 0, TAU);
        g.fill();
      }
    }
    g.restore();
  }
  function drawBigLou(g, x, y, size, o = {}, look = STD_LOOK) {
    const [li, ma, da, spot, glow] = look.fur;
    const t2 = o.t || 0, k = size / 100, breathe = Math.sin(t2 * 2.1);
    const lx = o.lookX || 0, ly = o.lookY || 0, mood = o.mood || "idle";
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    g.lineJoin = "round";
    g.lineCap = "round";
    const E = (cx, cy, rx, ry, f, rot = 0, w = 2.4) => {
      g.beginPath();
      g.ellipse(cx, cy, rx, ry, rot, 0, TAU);
      if (f) {
        g.fillStyle = f;
        g.fill();
      }
      if (w) {
        g.lineWidth = w;
        g.strokeStyle = C.ink;
        g.stroke();
      }
    };
    const grad = (y0, y1, a, b) => {
      const q = g.createLinearGradient(0, y0, 0, y1);
      q.addColorStop(0, a);
      q.addColorStop(1, b);
      return q;
    };
    const rosette = (cx, cy, r, rot = 0) => {
      E(cx, cy, r, r * 0.86, spot, rot, 0);
      E(cx + r * 0.1, cy, r * 0.5, r * 0.44, glow, rot, 0);
    };
    E(0, 49, 38, 7, "rgba(0,8,16,0.4)", 0, 0);
    const sw = Math.sin(t2 * 1.7) * 4;
    const tail = () => {
      g.beginPath();
      g.moveTo(20, 41);
      g.bezierCurveTo(48, 46, 56 + sw * 0.4, 28, 45 + sw * 0.5, 14);
      g.bezierCurveTo(38 + sw, 4, 48 + sw, -6, 54 + sw, 0);
      g.stroke();
    };
    if (!o.noTail) {
      g.strokeStyle = C.ink;
      g.lineWidth = 12.5;
      tail();
      g.strokeStyle = ma;
      g.lineWidth = 8;
      tail();
    }
    if (o.line) {
      const L2 = o.line, tip = () => {
        g.beginPath();
        g.moveTo(45 + sw * 0.5, 14);
        g.bezierCurveTo(38 + sw, 4, 48 + sw, -6, 54 + sw, 0);
        g.stroke();
      };
      for (const [w, c, a] of [
        [
          17,
          L2[0],
          0.22
        ],
        [
          13,
          L2[0],
          0.35
        ],
        [
          8.4,
          L2[1],
          1
        ],
        [
          3,
          L2[2],
          1
        ]
      ]) {
        g.strokeStyle = c;
        g.globalAlpha = a;
        g.lineWidth = w;
        tip();
      }
      g.globalAlpha = 1;
    }
    E(-20, 36, 14, 13, da);
    E(20, 36, 14, 13, da);
    g.beginPath();
    g.moveTo(-17, -2);
    g.bezierCurveTo(-27, 14, -28, 46, -14, 48);
    g.lineTo(14, 48);
    g.bezierCurveTo(28, 46, 27, 14, 17, -2);
    g.closePath();
    g.fillStyle = grad(0, 48, ma, da);
    g.fill();
    g.lineWidth = 2.4;
    g.strokeStyle = C.ink;
    g.stroke();
    if (look.vest) {
      g.save();
      g.beginPath();
      g.moveTo(-17, -2);
      g.bezierCurveTo(-24, 10, -25, 24, -23, 33);
      g.lineTo(23, 33);
      g.bezierCurveTo(25, 24, 24, 10, 17, -2);
      g.closePath();
      g.clip();
      paintVest(g, look.vest, -26, look.vest[0] === "h" ? 4 : -3, 52, look.vest[0] === "h" ? 29 : 36);
      g.restore();
      g.lineWidth = 1.8;
      g.strokeStyle = C.ink;
      g.beginPath();
      g.moveTo(-23, 33);
      g.lineTo(23, 33);
      g.stroke();
    } else {
      E(0, 20 + breathe * 0.4, 11.5, 17, "#fff4da", 0, 0);
      rosette(-19, 14, 3.4);
      rosette(-21, 26, 3);
      rosette(19, 14, 3.4);
      rosette(21, 26, 3);
    }
    for (const s of [
      -1,
      1
    ]) {
      g.beginPath();
      g.moveTo(s * 13.4, 18);
      g.bezierCurveTo(s * 15, 30, s * 14, 40, s * 14, 45);
      g.lineTo(s * 3, 45);
      g.bezierCurveTo(s * 3, 38, s * 4, 30, s * 4.4, 22);
      g.fillStyle = grad(20, 46, ma, li);
      g.fill();
      g.lineWidth = 2.2;
      g.strokeStyle = C.ink;
      g.stroke();
      E(s * 8.6, 46, 8.2, 5.2, li);
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(s * 6.6, 45);
      g.lineTo(s * 6.6, 48.6);
      g.moveTo(s * 10.6, 45);
      g.lineTo(s * 10.6, 48.6);
      g.stroke();
    }
    g.lineWidth = 6.4;
    g.strokeStyle = C.ink;
    g.beginPath();
    g.moveTo(-17, 2);
    g.quadraticCurveTo(0, 13, 17, 2);
    g.stroke();
    g.lineWidth = 3.6;
    g.strokeStyle = "#1fc9b0";
    g.stroke();
    lantern(g, 0, 8.6, 2.6, look, o.light ?? 1, Math.sin(t2 * 2.3) * 0.12);
    g.save();
    g.translate(lx * 2.4, -17 + breathe * 0.8 + ly * 1.4);
    g.rotate(lx * 0.05 + (mood === "cheer" ? Math.sin(t2 * 7) * 0.05 : 0));
    const twitch = Math.max(0, Math.sin(t2 * 0.9) - 0.93) * 14 * Math.sin(t2 * 40);
    for (const s of [
      -1,
      1
    ]) {
      g.save();
      g.translate(s * 24, -20);
      g.rotate(s * 0.2 + (s > 0 ? twitch * 0.12 : 0));
      E(0, 0, 11, 11.4, ma);
      E(0, 1.4, 6, 6.6, "#ff9ab0", 0, 0);
      g.restore();
    }
    g.beginPath();
    g.moveTo(0, -28);
    g.bezierCurveTo(22, -29, 35, -14, 34, 1);
    g.bezierCurveTo(34, 14, 20, 24, 0, 24);
    g.bezierCurveTo(-20, 24, -34, 14, -34, 1);
    g.bezierCurveTo(-35, -14, -22, -29, 0, -28);
    g.fillStyle = grad(-28, 20, li, ma);
    g.fill();
    g.lineWidth = 2.6;
    g.strokeStyle = C.ink;
    g.stroke();
    g.fillStyle = spot;
    for (const [a, b, r] of [
      [
        0,
        -21,
        2.6
      ],
      [
        -7,
        -20,
        2.2
      ],
      [
        7,
        -20,
        2.2
      ],
      [
        -3.6,
        -14.6,
        1.8
      ],
      [
        3.6,
        -14.6,
        1.8
      ]
    ]) {
      g.beginPath();
      g.ellipse(a + lx * 2, b, r, r * 1.25, a * 0.03, 0, TAU);
      g.fill();
    }
    for (const s of [
      -1,
      1
    ]) {
      rosette(s * 28.5, -3, 2.6);
      rosette(s * 27, 6, 2.2);
    }
    const fx = lx * 2.6, fy = ly * 2;
    E(-9 + fx, 12 + fy, 11, 8.4, "#fff8e8", 0, 0);
    E(9 + fx, 12 + fy, 11, 8.4, "#fff8e8", 0, 0);
    E(fx, 17 + fy, 7.4, 5.4, "#fff8e8", 0, 0);
    g.globalAlpha = 0.5;
    E(-22 + fx, 9 + fy, 4.6, 3, "#ff7a7a", 0, 0);
    E(22 + fx, 9 + fy, 4.6, 3, "#ff7a7a", 0, 0);
    g.globalAlpha = 1;
    g.fillStyle = "#5a1a2a";
    g.beginPath();
    g.moveTo(-4.6 + fx, 6 + fy);
    g.quadraticCurveTo(fx, 4 + fy, 4.6 + fx, 6 + fy);
    g.quadraticCurveTo(3 + fx, 10.4 + fy, fx, 10.6 + fy);
    g.quadraticCurveTo(-3 + fx, 10.4 + fy, -4.6 + fx, 6 + fy);
    g.fill();
    g.strokeStyle = "#5a1a2a";
    g.lineWidth = 1.7;
    if (mood === "cheer") {
      g.fillStyle = "#8a1f3a";
      g.beginPath();
      g.moveTo(-8 + fx, 13 + fy);
      g.quadraticCurveTo(fx, 15 + fy, 8 + fx, 13 + fy);
      g.quadraticCurveTo(6 + fx, 23 + fy, fx, 23 + fy);
      g.quadraticCurveTo(-6 + fx, 23 + fy, -8 + fx, 13 + fy);
      g.fill();
      E(fx, 20 + fy, 3.6, 2.2, "#ff7a90", 0, 0);
    } else if (mood === "sad") {
      g.beginPath();
      g.moveTo(-6 + fx, 18 + fy);
      g.quadraticCurveTo(fx, 12.4 + fy, 6 + fx, 18 + fy);
      g.stroke();
    } else {
      g.beginPath();
      g.moveTo(fx, 10.6 + fy);
      g.lineTo(fx, 13 + fy);
      g.moveTo(-8 + fx, 13 + fy);
      g.quadraticCurveTo(-4 + fx, 18 + fy, fx, 13 + fy);
      g.quadraticCurveTo(4 + fx, 18 + fy, 8 + fx, 13 + fy);
      g.stroke();
    }
    g.strokeStyle = "rgba(255,255,255,0.75)";
    g.lineWidth = 0.9;
    for (const s of [
      -1,
      1
    ]) for (const b of [
      -2,
      1,
      4
    ]) {
      g.beginPath();
      g.moveTo(s * 15 + fx, 11 + b * 0.6 + fy);
      g.lineTo(s * 33 + fx, 9 + b * 2 + fy);
      g.stroke();
    }
    const blink = mood === "cheer" ? 0 : t2 % 3.7 < 0.13 ? 0.08 : 1;
    for (const s of [
      -1,
      1
    ]) {
      const ex = s * 14 + fx, ey = -4 + fy;
      if (mood === "cheer") {
        g.lineWidth = 3;
        g.strokeStyle = C.ink;
        g.beginPath();
        g.arc(ex, ey + 3, 6.6, Math.PI * 1.1, Math.PI * 1.9);
        g.stroke();
        continue;
      }
      E(ex, ey, 8.6, 10 * blink, "#ffffff", 0, 2.2);
      if (blink > 0.5) {
        const px = ex + lx * 2.4, py = ey + ly * 2.6 + 0.6;
        E(px, py, 6.6, 7.8, "#12a08e", 0, 0);
        E(px, py + 0.8, 4.4, 5.6, "#04222a", 0, 0);
        E(px - 2.2, py - 3.2, 2.5, 2.7, "#fff", 0, 0);
        E(px + 2.4, py + 3.4, 1.2, 1.2, "#bffff2", 0, 0);
      }
      if (mood === "sad") {
        g.lineWidth = 2.2;
        g.strokeStyle = C.ink;
        g.beginPath();
        g.moveTo(ex - s * 8, ey - 13);
        g.lineTo(ex + s * 7, ey - 9.6 + 1);
        g.stroke();
      }
    }
    g.restore();
    g.restore();
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/render/trail.js
  var lerp = (a, b, k) => a + (b - a) * k;
  var TAU2 = Math.PI * 2;
  function shape(g, kind, x, y, r) {
    g.beginPath();
    if (kind === "stars") for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.46 : r;
      g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    else if (kind === "hearts") {
      g.moveTo(x, y + r * 0.95);
      g.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.35, x, y - r * 0.4);
      g.bezierCurveTo(x + r * 0.8, y - r * 1.35, x + r * 1.7, y - r * 0.2, x, y + r * 0.95);
    } else g.arc(x, y, r, 0, TAU2);
    g.closePath();
  }
  function drawTrail(g, pts, s, o) {
    const n = pts.length;
    if (n < 2) return;
    const line = o.line, form = o.form || "smooth", keys = o.keys, rainbow = line === "rainbow" || o.fever, parts = Math.min(9, Math.ceil(n / 8));
    const thick = (f) => lerp(o.even ? 1 : 0.35, 1, f) * (o.fever ? 1.45 : 1) * (o.width || 1);
    const colour = (f) => rainbow ? RAINBOW[Math.floor(f * 9 + o.time * 9) % RAINBOW.length] : line[1];
    g.lineJoin = "round";
    const mid = (p, i) => ({
      x: (p[i].x + p[i + 1].x) / 2,
      y: (p[i].y + p[i + 1].y) / 2
    });
    const path = (p, a, b) => {
      const st = a > 0 ? mid(p, a - 1) : p[0];
      g.beginPath();
      g.moveTo(st.x, st.y);
      for (let i = a; i < b; i++) {
        const m = mid(p, i);
        g.quadraticCurveTo(p[i].x, p[i].y, m.x, m.y);
      }
      if (b === n - 1) g.lineTo(p[b].x, p[b].y);
      g.stroke();
    };
    const stroke = (p, layer, k0) => {
      if (layer === 0 && !rainbow) {
        g.lineCap = "round";
        g.strokeStyle = line[0];
        for (const [w, a] of [
          [
            5.6,
            0.16
          ],
          [
            3.8,
            0.22
          ]
        ]) {
          g.globalAlpha = (o.alpha ?? 1) * a;
          g.lineWidth = Math.max(1, w * k0 * thick(0.7) * s);
          path(p, 0, n - 1);
        }
        return;
      }
      g.lineCap = layer ? "round" : "butt";
      for (let k = 0; k < parts; k++) {
        const a = Math.floor(k * (n - 1) / parts), b = Math.floor((k + 1) * (n - 1) / parts);
        if (b <= a) continue;
        const f = (k + 1) / parts, main = rainbow ? RAINBOW[Math.floor(k + o.time * 9) % RAINBOW.length] : line[1];
        g.strokeStyle = layer === 0 ? main : layer === 1 ? main : rainbow ? "#ffffff" : line[2];
        g.globalAlpha = (o.alpha ?? 1) * (layer === 0 ? 0.3 : 1);
        g.lineWidth = Math.max(1, [
          5.2,
          2.1,
          0.8
        ][layer] * k0 * thick(f) * s);
        path(p, a, b);
      }
    };
    const beside = (phase, amp) => pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const q = Math.sin((keys ? keys[i] : i) * 0.95 + phase) * amp * s * Math.min(1, (n - 1 - i) / 4);
      return {
        x: p.x - (b.y - a.y) / l * q,
        y: p.y + (b.x - a.x) / l * q
      };
    });
    stroke(pts, 0, 1);
    if (form === "wave") {
      const w = beside(0, 1.25);
      stroke(w, 1, 0.8);
      stroke(w, 2, 0.8);
    } else if (form === "braid") {
      const a = beside(0, 1.15), b = beside(Math.PI, 1.15);
      stroke(a, 1, 0.62);
      stroke(b, 2, 1.35);
    } else if (form === "smooth") {
      stroke(pts, 1, 1);
      stroke(pts, 2, 1);
    } else {
      stroke(pts, 1, 0.42);
      const every = form === "pearls" ? 2 : 4;
      for (let i = 0; i < n - 1; i++) {
        const key = keys ? keys[i] : i;
        if (key % every) continue;
        const f = i / n, r = (form === "pearls" ? 1.35 : 2.1) * thick(f) * s;
        g.globalAlpha = o.alpha ?? 1;
        g.fillStyle = colour(f);
        shape(g, form, pts[i].x, pts[i].y, r);
        g.fill();
        g.fillStyle = rainbow ? "#ffffff" : line[2];
        g.globalAlpha *= 0.9;
        shape(g, form, pts[i].x - r * 0.12, pts[i].y - r * 0.12, r * 0.42);
        g.fill();
      }
    }
    g.globalAlpha = 1;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/render/bosses.js
  var TAU3 = Math.PI * 2;
  function drawBoss(g, x, y, s, b, time, look) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.lineJoin = "round";
    g.lineCap = "round";
    const T = tools(g), hit = b.stun > 0;
    const wob = hit ? Math.sin(time * 22) * 0.6 : 0;
    g.translate(wob, 0);
    const k = b.st === "enter" ? Math.min(1, b.t / 1.2) : 1;
    g.scale(k, k);
    g.globalAlpha = Math.min(1, k * 1.2);
    ({
      thornking,
      crowqueen,
      snapper,
      jelly
    })[b.kind](g, T, b, time, look, hit);
    if (hit) for (let i = 0; i < 4; i++) {
      const a = time * 5 + i * TAU3 / 4;
      T.shape(starAt(Math.cos(a) * 8, -b.r - 1.5 + Math.sin(a) * 1.8, 1.5), C.sun, 0.4);
    }
    g.restore();
  }
  var starAt = (x, y, r) => {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r;
      d += `${i ? "L" : "M"}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`;
    }
    return d + "Z";
  };
  var brows = (T, l, y, w) => {
    T.line(`M${-l} ${y - w}L${-l * 0.25} ${y}`, C.ink, 1.3);
    T.line(`M${l} ${y - w}L${l * 0.25} ${y}`, C.ink, 1.3);
  };
  function thornking(g, T, b, time, look, hit) {
    const aim = b.st === "aim";
    T.ell(0, 9.5, 9, 2.6, "rgba(0,8,16,0.4)");
    T.halo(17, C.danger, 0.4 + (aim ? 0.25 : 0));
    if (aim) g.translate(Math.sin(time * 50) * 0.35, 0);
    g.save();
    g.rotate(b.spin);
    for (const [n, R3, r, col, off] of [
      [
        14,
        13.4,
        8.6,
        C.dangerDark,
        0.2
      ],
      [
        14,
        12.2,
        8,
        C.spike,
        0
      ]
    ]) {
      g.beginPath();
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU3 + off, w = 0.19, q = R3 - i % 3 * 0.8;
        g[i ? "lineTo" : "moveTo"](Math.cos(a - w) * r, Math.sin(a - w) * r);
        g.lineTo(Math.cos(a + 0.09) * q, Math.sin(a + 0.09) * q);
        g.lineTo(Math.cos(a + w) * r, Math.sin(a + w) * r);
      }
      g.closePath();
      g.fillStyle = col;
      g.fill();
      g.lineWidth = 0.8;
      g.strokeStyle = C.ink;
      g.stroke();
    }
    T.ell(0, 0, 9, 9, C.dangerMid, 0, 0.9);
    T.ell(-2, -2.4, 6, 5.4, "#b8203c");
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU3;
      T.shape(`M${(Math.cos(a) * 6.4 - 0.9).toFixed(1)} ${(Math.sin(a) * 6.4 + 0.8).toFixed(1)}L${(Math.cos(a) * 6.4).toFixed(1)} ${(Math.sin(a) * 6.4 - 1.8).toFixed(1)}L${(Math.cos(a) * 6.4 + 0.9).toFixed(1)} ${(Math.sin(a) * 6.4 + 0.8).toFixed(1)}Z`, C.spike);
    }
    g.restore();
    for (const e of [
      -1,
      1
    ]) if (hit) {
      T.line(`M${e * 3.4 - 1.4} -2.4L${e * 3.4 + 1.4} 0.4M${e * 3.4 + 1.4} -2.4L${e * 3.4 - 1.4} 0.4`, C.ink, 1);
    } else T.eye(e * 3.4, -1, 2.3, {
      white: "#fff35a",
      pupil: aim ? 0.35 : 0.5,
      lx: look.x,
      ly: look.y
    });
    if (!hit) brows(T, 5.8, -2.6, 2);
    T.shape(hit ? "M-2.6 4.6Q0 2.8 2.6 4.6" : "M-4.4 3.2Q0 5.4 4.4 3.2Q3.4 7 0 7Q-3.4 7 -4.4 3.2Z", hit ? null : "#2a0612", 0.8);
    if (!hit) {
      T.shape("M-2.8 4L-2 5.6L-1.2 4.4Z", "#fff");
      T.shape("M2.8 4L2 5.6L1.2 4.4Z", "#fff");
    }
    T.shape("M-5.4 -7L-6.4 -13L-3 -10L0 -14.4L3 -10L6.4 -13L5.4 -7Q0 -8.8 -5.4 -7Z", "#ffc83a", 0.9);
    T.ell(0, -9.6, 1, 1.1, "#ff3d6a", 0, 0.4);
  }
  function crowqueen(g, T, b, time, look, hit) {
    const air = b.st === "fly" || b.st === "lift";
    const h = b.st === "fly" ? 7 : b.st === "lift" ? b.t * 12 : 0;
    T.ell(0, 9, air ? 7 : 9.5, air ? 2.4 : 3, "rgba(0,8,16,0.45)");
    g.translate(0, -h);
    if (air) g.scale(1.12, 1.12);
    T.halo(17, "#8a4aff", 0.4);
    const flap = air ? Math.sin(time * 14) * 0.5 : Math.sin(time * 2) * 0.06 + 0.12;
    for (const e of [
      -1,
      1
    ]) {
      g.save();
      g.scale(e, 1);
      g.translate(4, -1);
      g.rotate(flap - (air ? 0.1 : -0.5));
      T.shape("M0 -3C6 -8 13 -8 17 -4L13.6 -2.6L15.4 1.4L11 0.8L11.8 5L7.4 3.4L6.6 7.4L2 5Z", "#1c1440", 0.9, "#a07aff");
      T.shape("M2 -2C6 -5 10 -5.4 13 -4", null, 0.7, "#5a3fae");
      g.restore();
    }
    T.shape("M-4 6L-5 12L-1.6 9.4L0 12.6L1.6 9.4L5 12L4 6Z", "#1c1440", 0.8, "#a07aff");
    T.ell(0, 1.4, 6.8, 7.4, "#2a1c5a", 0, 0.9);
    T.ell(0, 3.6, 4.4, 4.6, "#3f2c80");
    T.shape("M-6.6 -1.6L-4.6 1.6L-3 -0.6L-1.2 2.2L0 0L1.2 2.2L3 -0.6L4.6 1.6L6.6 -1.6Q0 -5 -6.6 -1.6Z", "#c9b8ff", 0.7);
    T.ell(0, -5, 5.2, 4.8, "#2a1c5a", 0, 0.9);
    for (const e of [
      -1,
      1
    ]) if (hit) T.line(`M${e * 2.4 - 1} -6.4L${e * 2.4 + 1} -4.4M${e * 2.4 + 1} -6.4L${e * 2.4 - 1} -4.4`, "#fff", 0.8);
    else T.eye(e * 2.4, -5.4, 1.8, {
      white: "#ff5a7a",
      pupil: 0.5,
      lx: look.x,
      ly: look.y
    });
    if (!hit) brows(T, 4.4, -6.8, 1.6);
    T.shape("M-1.7 -4L0 0.4L1.7 -4Q0 -5 -1.7 -4Z", "#ffcf5a", 0.7);
    T.shape("M-3.6 -8.8L-4.6 -13L-1.8 -11L0 -14.4L1.8 -11L4.6 -13L3.6 -8.8Q0 -10 -3.6 -8.8Z", "#ff5ad0", 0.8);
    T.ell(0, -10.8, 0.8, 0.9, "#fff");
  }
  function snapper(g, T, b, time, look, hit) {
    const open = b.st === "gulp" ? 0.12 + Math.abs(Math.sin(time * 7)) * 0.12 : b.st === "aim" ? 0.55 : b.st === "leap" ? 0.75 : 0.22 + Math.sin(time * 3) * 0.06;
    const h = b.st === "leap" ? Math.sin(Math.min(1, b.t / 0.55) * Math.PI) * 7 : 0;
    T.ell(0, 9, 9.6, 3, "rgba(0,8,16,0.45)");
    g.translate(0, -h);
    T.halo(17, C.danger, 0.4);
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI + 0.22 - 0.22 + 0.22;
      g.save();
      g.translate(0, 3);
      g.rotate(a - Math.PI / 2 + Math.sin(time * 2 + i) * 0.05);
      T.shape("M-2.6 3C-4 8 -1.6 11 0 12.6C1.6 11 4 8 2.6 3Z", i % 2 ? "#1f6a4a" : "#2f8a56", 0.8);
      g.restore();
    }
    T.ell(0, 3, 9.4, 6.6, "#3a0a1c", 0, 0.9);
    T.shape(`M-9.6 ${1 + open * 3}C-8 ${12 + open * 2} 8 ${12 + open * 2} 9.6 ${1 + open * 3}Q0 ${6 + open * 5} -9.6 ${1 + open * 3}Z`, C.dangerMid, 0.9);
    for (let i = -3; i <= 3; i++) T.shape(`M${i * 2.5 - 1.1} ${4.4 + open * 4 - Math.abs(i) * 0.7}L${i * 2.5} ${1.6 + open * 3.4 - Math.abs(i) * 0.6}L${i * 2.5 + 1.1} ${4.4 + open * 4 - Math.abs(i) * 0.7}Z`, "#fff", 0.5);
    const u = -open * 7;
    T.shape(`M-9.8 ${1.6 + u * 0.3}C-11 ${-8 + u} -4 ${-10 + u} 0 ${-10 + u}C4 ${-10 + u} 11 ${-8 + u} 9.8 ${1.6 + u * 0.3}Q0 ${4 + u} -9.8 ${1.6 + u * 0.3}Z`, T.grad(-14, 2, "#ff5a4a", C.dangerMid), 1);
    for (let i = -3; i <= 3; i++) T.shape(`M${i * 2.5 - 1.1} ${2 + u * (1 - Math.abs(i) * 0.18)}L${i * 2.5} ${4.8 + u * (1 - Math.abs(i) * 0.18)}L${i * 2.5 + 1.1} ${2 + u * (1 - Math.abs(i) * 0.18)}Z`, "#fff", 0.5);
    for (const e of [
      -1,
      1
    ]) {
      T.ell(e * 5.2, -8.6 + u, 3.2, 3.2, "#ff5a4a", 0, 0.9);
      if (hit) T.line(`M${e * 5.2 - 1.3} ${-10 + u}L${e * 5.2 + 1.3} ${-7.4 + u}M${e * 5.2 + 1.3} ${-10 + u}L${e * 5.2 - 1.3} ${-7.4 + u}`, C.ink, 0.9);
      else T.eye(e * 5.2, -8.6 + u, 2.2, {
        white: "#fff35a",
        pupil: b.st === "gulp" ? 0.8 : 0.45,
        lx: look.x,
        ly: look.y
      });
    }
    for (const [px, py] of [
      [
        -6,
        -4
      ],
      [
        6.4,
        -4.4
      ],
      [
        0,
        -7.4
      ]
    ]) T.ell(px, py + u, 1, 0.8, "#ffb199");
  }
  function jelly(g, T, b, time, look, hit) {
    const p = b.st === "aim" ? 1 + b.t * 0.22 : 1 + Math.sin(time * 2.6) * 0.04;
    T.ell(0, 10, 8, 2.6, "rgba(0,8,16,0.4)");
    T.halo(19, "#ff2b8a", b.st === "aim" ? 0.75 : 0.45);
    for (let i = -3; i <= 3; i++) {
      const w = Math.sin(time * 3 + i) * 1.6;
      T.line(`M${i * 2.4} 3C${i * 2.6 + w} 7 ${i * 2.8 - w} 9 ${i * 3 + w * 0.8} ${13 - Math.abs(i)}`, C.ink, 2.3);
      T.line(`M${i * 2.4} 3C${i * 2.6 + w} 7 ${i * 2.8 - w} 9 ${i * 3 + w * 0.8} ${13 - Math.abs(i)}`, i % 2 ? "#ff7ac0" : "#ff3d8a", 1.3);
    }
    g.save();
    g.scale(p, 2 - p);
    T.shape("M-9.6 3.4C-11 -6 -6 -11.4 0 -11.4C6 -11.4 11 -6 9.6 3.4Q7.6 1.6 6.2 4Q4.4 1.8 3 4.4Q1.4 2 0 4.6Q-1.4 2 -3 4.4Q-4.4 1.8 -6.2 4Q-7.6 1.6 -9.6 3.4Z", T.grad(-11, 4, "rgba(255,170,215,0.95)", "rgba(170,20,90,0.95)"), 1);
    T.ell(0, -5.4, 5.4, 3.8, "#ffd23d", 0, 0.6);
    T.ell(0, -5.4, 3.2, 2.2, "#fff6c8");
    T.ell(-4.6, -7.6, 1.8, 1, "rgba(255,255,255,0.8)", -0.6);
    g.restore();
    for (const e of [
      -1,
      1
    ]) if (hit) T.line(`M${e * 3.4 - 1.2} -1.6L${e * 3.4 + 1.2} 1M${e * 3.4 + 1.2} -1.6L${e * 3.4 - 1.2} 1`, C.ink, 0.9);
    else T.eye(e * 3.6, -0.4, 2, {
      pupil: 0.5,
      lx: look.x,
      ly: look.y
    });
    if (!hit) brows(T, 5.6, -2, 1.5);
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/render/world.js
  var TAU4 = Math.PI * 2;
  function paintWorld(world, view, dpr, low) {
    const { W: W2, H, s, ox, oy, fw, fh } = view;
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(W2 * dpr));
    c.height = Math.max(1, Math.round(H * dpr));
    const g = c.getContext("2d");
    g.scale(dpr, dpr);
    const K = WORLD_COLORS[world], R3 = createRng(hashSeed("world", world));
    g.lineJoin = "round";
    g.lineCap = "round";
    g.fillStyle = K.edge;
    g.fillRect(0, 0, W2, H);
    const cx = ox + fw / 2, cy = oy + fh / 2;
    const r = 7 * s;
    const field = new Path2D();
    field.roundRect(ox, oy, fw, fh, r);
    g.save();
    g.clip(field);
    let q = g.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(fw, fh) / 2);
    q.addColorStop(0, K.base);
    q.addColorStop(0.6, K.mid);
    q.addColorStop(1, K.dark);
    g.fillStyle = q;
    g.fillRect(ox, oy, fw, fh);
    for (let i = 0; i < 9; i++) {
      const x = ox + R3.next() * fw, y = oy + R3.next() * fh, rr = (14 + R3.next() * 22) * s;
      q = g.createRadialGradient(x, y, 0, x, y, rr);
      const col = i % 3 ? K.leaf2 : K.accent;
      q.addColorStop(0, col);
      q.addColorStop(1, col + "00");
      g.globalAlpha = i % 3 ? 0.2 : 0.07;
      g.fillStyle = q;
      g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    g.globalAlpha = 1;
    GROUND[world](g, K, R3, {
      ox,
      oy,
      fw,
      fh,
      s
    });
    for (const [w, a] of [
      [
        16,
        0.14
      ],
      [
        9,
        0.2
      ],
      [
        4,
        0.28
      ]
    ]) {
      g.strokeStyle = K.edge;
      g.globalAlpha = a;
      g.lineWidth = w * s;
      g.stroke(field);
    }
    g.globalAlpha = 1;
    g.restore();
    g.strokeStyle = K.rim;
    g.globalAlpha = 0.16;
    g.lineWidth = 2.6 * s;
    g.stroke(field);
    g.globalAlpha = 0.5;
    g.lineWidth = 0.5 * s;
    g.stroke(field);
    g.globalAlpha = 1;
    const spots = [];
    const per = 2 * (fw + fh), stepU = (low ? 9 : 6.5) * s;
    for (let d = 0; d < per; d += stepU * (0.8 + R3.next() * 0.4)) {
      let x, y, nx, ny;
      if (d < fw) {
        x = ox + d;
        y = oy;
        nx = 0;
        ny = -1;
      } else if (d < fw + fh) {
        x = ox + fw;
        y = oy + d - fw;
        nx = 1;
        ny = 0;
      } else if (d < 2 * fw + fh) {
        x = ox + fw - (d - fw - fh);
        y = oy + fh;
        nx = 0;
        ny = 1;
      } else {
        x = ox;
        y = oy + fh - (d - 2 * fw - fh);
        nx = -1;
        ny = 0;
      }
      spots.push({
        x,
        y,
        a: Math.atan2(ny, nx),
        nx,
        ny
      });
    }
    const outer = Math.max(ox, oy, W2 - ox - fw, H - oy - fh);
    for (let row = Math.min(9, Math.ceil(outer / (9 * s))); row >= 0; row--) {
      for (const p of spots) {
        if (row && R3.next() < 0.25) continue;
        const off = (row * 9 + 1.2 + R3.next() * 1.5) * s, x = p.x + p.nx * off, y = p.y + p.ny * off;
        if (x < -20 * s || x > W2 + 20 * s || y < -20 * s || y > H + 20 * s) continue;
        EDGE[world](g, K, R3, x, y, p.a, s, row);
      }
      if (row) {
        g.fillStyle = K.edge;
        g.globalAlpha = 0.22;
        g.fillRect(0, 0, W2, Math.max(0, oy - 2 * s));
        g.fillRect(0, oy + fh + 2 * s, W2, H);
        g.fillRect(0, oy - 2 * s, Math.max(0, ox - 2 * s), fh + 4 * s);
        g.fillRect(ox + fw + 2 * s, oy - 2 * s, W2, fh + 4 * s);
        g.globalAlpha = 1;
      }
    }
    return c;
  }
  var leaf = (g, x, y, len, w, a, fill, vein, line) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(len * 0.25, -w, len * 0.75, -w * 0.9, len, 0);
    g.bezierCurveTo(len * 0.75, w * 0.9, len * 0.25, w, 0, 0);
    g.fillStyle = fill;
    g.fill();
    if (line) {
      g.strokeStyle = line;
      g.lineWidth = len * 0.045;
      g.stroke();
    }
    if (vein) {
      g.strokeStyle = vein;
      g.lineWidth = len * 0.035;
      g.beginPath();
      g.moveTo(len * 0.05, 0);
      g.lineTo(len * 0.86, 0);
      for (const k of [
        0.3,
        0.5,
        0.68
      ]) {
        g.moveTo(len * k, 0);
        g.lineTo(len * (k + 0.13), -w * 0.42);
        g.moveTo(len * k, 0);
        g.lineTo(len * (k + 0.13), w * 0.42);
      }
      g.stroke();
    }
    g.restore();
  };
  var glowDot = (g, x, y, r, col, a = 0.6) => {
    const q = g.createRadialGradient(x, y, 0, x, y, r * 3.4);
    q.addColorStop(0, col);
    q.addColorStop(1, col + "00");
    g.globalAlpha = a * 0.6;
    g.fillStyle = q;
    g.beginPath();
    g.arc(x, y, r * 3.4, 0, TAU4);
    g.fill();
    g.globalAlpha = a;
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, r, 0, TAU4);
    g.fill();
    g.globalAlpha = 1;
  };
  var GROUND = {
    jungle(g, K, R3, f) {
      for (let i = 0; i < 26; i++) {
        const x = f.ox + R3.next() * f.fw, y = f.oy + R3.next() * f.fh, l = (5 + R3.next() * 5) * f.s, a = R3.next() * TAU4;
        g.globalAlpha = 0.34;
        leaf(g, x, y, l, l * 0.34, a, K.leaf, K.dark);
        if (i % 2) leaf(g, x, y, l * 0.8, l * 0.28, a + 0.8, K.leaf, K.dark);
      }
      g.globalAlpha = 1;
      for (let i = 0; i < 26; i++) glowDot(g, f.ox + R3.next() * f.fw, f.oy + R3.next() * f.fh, (0.25 + R3.next() * 0.3) * f.s, i % 4 ? K.accent : K.accent2, 0.35);
    },
    savanna(g, K, R3, f) {
      g.strokeStyle = K.leaf2;
      for (let i = 0; i < 60; i++) {
        const x = f.ox + R3.next() * f.fw, y = f.oy + R3.next() * f.fh;
        g.globalAlpha = 0.3;
        g.lineWidth = 0.4 * f.s;
        g.beginPath();
        for (let k = -2; k <= 2; k++) {
          g.moveTo(x + k * 0.5 * f.s, y);
          g.quadraticCurveTo(x + k * 0.7 * f.s, y - 2 * f.s, x + k * 1.5 * f.s, y - (3.4 - Math.abs(k) * 0.5) * f.s);
        }
        g.stroke();
      }
      g.fillStyle = K.dark;
      for (let i = 0; i < 12; i++) {
        g.globalAlpha = 0.3;
        g.beginPath();
        g.ellipse(f.ox + R3.next() * f.fw, f.oy + R3.next() * f.fh, (2 + R3.next() * 4) * f.s, (1 + R3.next() * 1.6) * f.s, 0, 0, TAU4);
        g.fill();
      }
      g.globalAlpha = 1;
      for (let i = 0; i < 16; i++) glowDot(g, f.ox + R3.next() * f.fw, f.oy + R3.next() * f.fh, 0.25 * f.s, K.accent, 0.4);
    },
    tundra(g, K, R3, f) {
      g.strokeStyle = K.leaf2;
      for (let i = 0; i < 12; i++) {
        let x = f.ox + R3.next() * f.fw, y = f.oy + R3.next() * f.fh, a = R3.next() * TAU4;
        g.globalAlpha = 0.2;
        g.lineWidth = 0.4 * f.s;
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < 5; k++) {
          a += R3.range(-0.8, 0.8);
          x += Math.cos(a) * 5 * f.s;
          y += Math.sin(a) * 5 * f.s;
          g.lineTo(x, y);
          if (k === 2) {
            g.lineTo(x + Math.cos(a + 1) * 4 * f.s, y + Math.sin(a + 1) * 4 * f.s);
            g.moveTo(x, y);
          }
        }
        g.stroke();
      }
      g.fillStyle = "#ffffff";
      for (let i = 0; i < 14; i++) {
        g.globalAlpha = 0.06;
        g.beginPath();
        g.ellipse(f.ox + R3.next() * f.fw, f.oy + R3.next() * f.fh, (6 + R3.next() * 9) * f.s, (3 + R3.next() * 4) * f.s, R3.next(), 0, TAU4);
        g.fill();
      }
      for (let i = 0; i < 18; i++) {
        const x = f.ox + R3.next() * f.fw, y = f.oy + R3.next() * f.fh, r = (0.8 + R3.next()) * f.s;
        g.globalAlpha = 0.3;
        g.lineWidth = 0.22 * f.s;
        g.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = k * Math.PI / 3;
          g.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
          g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        g.stroke();
      }
      g.globalAlpha = 1;
    },
    coral(g, K, R3, f) {
      g.strokeStyle = "#6fa8ff";
      for (let i = 0; i < 26; i++) {
        const x = f.ox + R3.next() * f.fw, y = f.oy + R3.next() * f.fh;
        g.globalAlpha = 0.13;
        g.lineWidth = 0.6 * f.s;
        for (let k = 0; k < 3; k++) {
          g.beginPath();
          g.moveTo(x - 6 * f.s, y + k * 1.9 * f.s);
          g.quadraticCurveTo(x - 3 * f.s, y + (k * 1.9 - 1.6) * f.s, x, y + k * 1.9 * f.s);
          g.quadraticCurveTo(x + 3 * f.s, y + (k * 1.9 + 1.6) * f.s, x + 6 * f.s, y + k * 1.9 * f.s);
          g.stroke();
        }
      }
      for (let i = 0; i < 7; i++) {
        const x = f.ox + R3.next() * f.fw, y = f.oy + R3.next() * f.fh, r = 2 * f.s, o = R3.next();
        g.globalAlpha = 0.3;
        g.fillStyle = K.leaf2;
        g.beginPath();
        for (let k = 0; k < 10; k++) {
          const a = o + k * TAU4 / 10, q = k % 2 ? r * 0.45 : r;
          g[k ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q);
        }
        g.closePath();
        g.fill();
      }
      g.globalAlpha = 1;
      for (let i = 0; i < 20; i++) glowDot(g, f.ox + R3.next() * f.fw, f.oy + R3.next() * f.fh, 0.3 * f.s, i % 3 ? K.accent2 : K.accent, 0.35);
    },
    ruins(g, K, R3, f) {
      const t2 = 13 * f.s;
      for (let y = f.oy; y < f.oy + f.fh; y += t2) for (let x = f.ox - (y - f.oy) / t2 % 2 * t2 * 0.5; x < f.ox + f.fw; x += t2) {
        const n = R3.next();
        g.globalAlpha = 0.1 + n * 0.22;
        g.fillStyle = K.leaf;
        g.beginPath();
        g.roundRect(x + 0.4 * f.s, y + 0.4 * f.s, t2 - 0.8 * f.s, t2 - 0.8 * f.s, 1.6 * f.s);
        g.fill();
        if (n > 0.86) {
          g.globalAlpha = 0.34;
          g.strokeStyle = n > 0.93 ? K.accent2 : K.accent;
          g.lineWidth = 0.45 * f.s;
          g.beginPath();
          g.arc(x + t2 / 2, y + t2 / 2, t2 * 0.27, 0.4, 5.6);
          g.stroke();
          g.beginPath();
          g.arc(x + t2 / 2, y + t2 / 2, t2 * 0.12, 2, 7.4);
          g.stroke();
        }
      }
      g.globalAlpha = 1;
    }
  };
  var EDGE = {
    jungle(g, K, R3, x, y, a, s, row) {
      const n = 3;
      for (let i = 0; i < n; i++) {
        const l = (8 + R3.next() * 5) * s;
        leaf(g, x, y, l, l * 0.36, a + (i - 1) * 0.75 + R3.range(-0.2, 0.2), i === 1 ? K.leaf2 : K.leaf, row ? null : K.dark, K.edge);
      }
      leaf(g, x, y, 3 * s, 1.3 * s, a + Math.PI + R3.range(-0.5, 0.5), K.leaf2, null, K.edge);
      if (R3.chance(0.22)) glowDot(g, x + R3.range(-2, 2) * s, y + R3.range(-2, 2) * s, 0.7 * s, R3.chance(0.5) ? K.accent : K.accent2, 0.8);
    },
    savanna(g, K, R3, x, y, a, s, row) {
      if (row && R3.chance(0.14)) {
        g.fillStyle = K.leaf;
        g.strokeStyle = K.edge;
        g.lineWidth = 1.4 * s;
        g.beginPath();
        g.moveTo(x, y + 6 * s);
        g.lineTo(x, y - 2 * s);
        g.stroke();
        g.lineWidth = 0.5 * s;
        g.beginPath();
        g.ellipse(x, y - 4 * s, 9 * s, 3.4 * s, 0, 0, TAU4);
        g.fill();
        g.stroke();
        return;
      }
      for (let i = 0; i < 7; i++) {
        const l = (6 + R3.next() * 6) * s, b = a + (i - 3) * 0.3 + R3.range(-0.1, 0.1);
        g.strokeStyle = K.edge;
        g.lineWidth = 1.5 * s;
        const ex = x + Math.cos(b) * l, ey = y + Math.sin(b) * l;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + Math.cos(b + 0.3) * l * 0.5, y + Math.sin(b + 0.3) * l * 0.5, ex, ey);
        g.stroke();
        g.strokeStyle = i % 2 ? K.leaf2 : K.leaf;
        g.lineWidth = 0.9 * s;
        g.stroke();
        if (i === 3) {
          g.fillStyle = K.accent;
          g.globalAlpha = row ? 0.4 : 0.9;
          g.beginPath();
          g.ellipse(ex, ey, 1.6 * s, 0.7 * s, b, 0, TAU4);
          g.fill();
          g.globalAlpha = 1;
        }
      }
      if (R3.chance(0.3)) {
        g.fillStyle = "#33466a";
        g.strokeStyle = K.edge;
        g.lineWidth = 0.5 * s;
        g.beginPath();
        g.ellipse(x, y, 3 * s, 2.2 * s, 0, 0, TAU4);
        g.fill();
        g.stroke();
      }
    },
    tundra(g, K, R3, x, y, a, s, row) {
      for (let i = 0; i < 3; i++) {
        const l = (6 + R3.next() * 7) * s, w = (1.5 + R3.next()) * s, b = a + (i - 1) * 0.6 + R3.range(-0.2, 0.2);
        g.save();
        g.translate(x, y);
        g.rotate(b);
        g.beginPath();
        g.moveTo(-1.5 * s, -w);
        g.lineTo(l * 0.75, -w * 0.9);
        g.lineTo(l, 0);
        g.lineTo(l * 0.75, w * 0.9);
        g.lineTo(-1.5 * s, w);
        g.closePath();
        g.fillStyle = K.leaf;
        g.fill();
        g.strokeStyle = K.edge;
        g.lineWidth = 0.6 * s;
        g.stroke();
        g.fillStyle = K.leaf2;
        g.globalAlpha = row ? 0.35 : 0.75;
        g.beginPath();
        g.moveTo(-s, -w * 0.8);
        g.lineTo(l * 0.74, -w * 0.7);
        g.lineTo(l * 0.95, 0);
        g.lineTo(-s, -w * 0.1);
        g.closePath();
        g.fill();
        g.globalAlpha = 1;
        g.restore();
      }
      if (!R3.chance(0.45)) return;
      const k = 0.7 + R3.next() * 0.9;
      g.fillStyle = "#dff6ff";
      g.globalAlpha = row ? 0.25 : 0.9;
      g.beginPath();
      g.ellipse(x, y, 3 * k * s, 1.7 * k * s, a + Math.PI / 2, 0, TAU4);
      g.ellipse(x + Math.cos(a) * 1.4 * k * s, y + Math.sin(a) * 1.4 * k * s, 1.9 * k * s, 1.4 * k * s, 0, 0, TAU4);
      g.fill();
      g.globalAlpha = 1;
    },
    coral(g, K, R3, x, y, a, s, row) {
      const col = R3.pick([
        K.leaf2,
        K.leaf,
        "#7a4ad0",
        "#2f8f9a"
      ]);
      if (R3.chance(0.6)) {
        const arm = (x0, y0, b, l, w, d) => {
          const x1 = x0 + Math.cos(b) * l, y1 = y0 + Math.sin(b) * l;
          for (const [ww, cc] of [
            [
              w + 0.9 * s,
              K.edge
            ],
            [
              w,
              col
            ]
          ]) {
            g.strokeStyle = cc;
            g.lineWidth = ww;
            g.beginPath();
            g.moveTo(x0, y0);
            g.lineTo(x1, y1);
            g.stroke();
          }
          if (d) {
            arm(x1, y1, b - 0.55, l * 0.7, w * 0.8, d - 1);
            arm(x1, y1, b + 0.5, l * 0.7, w * 0.8, d - 1);
          } else if (!row) {
            g.fillStyle = "#ffe0d8";
            g.beginPath();
            g.arc(x1, y1, w * 0.3, 0, TAU4);
            g.fill();
          }
        };
        arm(x, y, a + R3.range(-0.2, 0.2), 4.4 * s, 1.9 * s, 2);
      } else for (let i = 0; i < 3; i++) {
        const b = a + (i - 1) * 0.5, l = (5 + R3.next() * 4) * s, ex = x + Math.cos(b) * l, ey = y + Math.sin(b) * l;
        for (const [w, cc] of [
          [
            3.6,
            K.edge
          ],
          [
            2.7,
            col
          ]
        ]) {
          g.strokeStyle = cc;
          g.lineWidth = w * s;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(ex, ey);
          g.stroke();
        }
        g.fillStyle = K.edge;
        g.beginPath();
        g.ellipse(ex, ey, 0.9 * s, 0.7 * s, b, 0, TAU4);
        g.fill();
      }
      if (R3.chance(0.2)) glowDot(g, x, y, 0.6 * s, K.accent2, 0.7);
    },
    ruins(g, K, R3, x, y, a, s, row) {
      const w = (6 + R3.next() * 4) * s, h = (6 + R3.next() * 5) * s;
      g.save();
      g.translate(x + Math.cos(a) * h * 0.5, y + Math.sin(a) * h * 0.5);
      g.rotate(a + Math.PI / 2 + R3.range(-0.12, 0.12));
      g.fillStyle = R3.chance(0.5) ? K.leaf : K.leaf2;
      g.strokeStyle = K.edge;
      g.lineWidth = 0.7 * s;
      g.beginPath();
      g.moveTo(-w / 2, h / 2);
      g.lineTo(-w / 2, -h / 2 + R3.next() * 2 * s);
      g.lineTo(-w * 0.1, -h / 2);
      g.lineTo(w / 2, -h / 2 + R3.next() * 2.5 * s);
      g.lineTo(w / 2, h / 2);
      g.closePath();
      g.fill();
      g.stroke();
      if (R3.chance(0.55)) {
        const col = R3.chance(0.5) ? K.accent : K.accent2;
        for (const [lw, al] of [
          [
            1.8,
            0.22
          ],
          [
            0.5,
            0.95
          ]
        ]) {
          g.strokeStyle = col;
          g.lineWidth = lw * s;
          g.globalAlpha = row ? al * 0.5 : al;
          g.beginPath();
          g.arc(0, 0, w * 0.22, 0.6, 5.7);
          g.stroke();
        }
        g.globalAlpha = 1;
      }
      g.restore();
      if (R3.chance(0.35)) leaf(g, x, y, 5 * s, 1.7 * s, a + R3.range(-0.8, 0.8), "#1f6a5a", null, K.edge);
    }
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/render/flash.js
  var FLASH_GAP = 0.36;
  var createFlashGate = () => {
    let last = -9;
    return (t2) => {
      if (t2 - last < FLASH_GAP && t2 >= last) return false;
      last = t2;
      return true;
    };
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/core/geom.js
  function cross(px, py, qx, qy, ax, ay, bx, by) {
    const rx = qx - px, ry = qy - py, sx = bx - ax, sy = by - ay;
    const d = rx * sy - ry * sx;
    if (Math.abs(d) < 1e-9) return -1;
    const t2 = ((ax - px) * sy - (ay - py) * sx) / d;
    const u = ((ax - px) * ry - (ay - py) * rx) / d;
    return t2 >= 0 && t2 <= 1 && u >= 0 && u <= 1 ? t2 : -1;
  }
  function area(poly) {
    let s = 0;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) s += poly[j].x * poly[i].y - poly[i].x * poly[j].y;
    return Math.abs(s) / 2;
  }
  function perimeter(poly) {
    let s = 0;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) s += Math.hypot(poly[i].x - poly[j].x, poly[i].y - poly[j].y);
    return s;
  }
  function inside(poly, x, y) {
    let w = 0;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[j], b = poly[i];
      const side = (b.x - a.x) * (y - a.y) - (x - a.x) * (b.y - a.y);
      if (a.y <= y) {
        if (b.y > y && side > 0) w++;
      } else if (b.y <= y && side < 0) w--;
    }
    return w !== 0;
  }
  function segDist(px, py, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const l = dx * dx + dy * dy;
    const t2 = l > 0 ? Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / l)) : 0;
    return Math.hypot(px - a.x - t2 * dx, py - a.y - t2 * dy);
  }
  function edgeDist(poly, x, y) {
    let m = Infinity;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) m = Math.min(m, segDist(x, y, poly[j], poly[i]));
    return m;
  }
  function centroid(poly) {
    let x = 0, y = 0;
    for (const p of poly) {
      x += p.x;
      y += p.y;
    }
    return {
      x: x / poly.length,
      y: y / poly.length
    };
  }
  function nearTrail(trail, spacing, x, y, limit) {
    let best = -1, bd = limit;
    for (let i = trail.length - 1; i >= 0; ) {
      const d = Math.hypot(trail[i].x - x, trail[i].y - y);
      if (d < bd) {
        bd = d;
        best = i;
      }
      i -= Math.max(1, Math.floor((d - limit) / spacing));
    }
    return best < 0 ? null : {
      i: best,
      d: bd
    };
  }
  function findLoop(trail, p, q, opts) {
    const { spacing, skip, snap, snapFrom, minArea } = opts;
    const n = trail.length;
    if (n < skip + 3) return null;
    const step = Math.hypot(q.x - p.x, q.y - p.y);
    const reach = spacing + step + 0.5;
    for (let i = n - 2 - skip; i >= 0; ) {
      const a = trail[i];
      const d = Math.hypot(a.x - q.x, a.y - q.y);
      if (d > reach) {
        i -= Math.max(1, Math.floor((d - reach) / spacing));
        continue;
      }
      const b = trail[i + 1];
      const t2 = cross(p.x, p.y, q.x, q.y, a.x, a.y, b.x, b.y);
      if (t2 >= 0) {
        const poly2 = [
          {
            x: p.x + (q.x - p.x) * t2,
            y: p.y + (q.y - p.y) * t2
          }
        ];
        for (let k = i + 1; k < n; k++) poly2.push({
          x: trail[k].x,
          y: trail[k].y
        });
        if (area(poly2) >= minArea) return {
          i,
          poly: poly2,
          snapped: false
        };
      }
      i--;
    }
    if (snap <= 0 || n < snapFrom) return null;
    const old = trail.slice(0, n - snapFrom + 1);
    const hit = nearTrail(old, spacing, q.x, q.y, snap);
    if (!hit || step < 1e-6) return null;
    const c = trail[hit.i];
    const toward = ((c.x - q.x) * (q.x - p.x) + (c.y - q.y) * (q.y - p.y)) / (hit.d * step + 1e-9);
    if (toward < 0.25) return null;
    const poly = [
      {
        x: q.x,
        y: q.y
      }
    ];
    for (let k = hit.i; k < n; k++) poly.push({
      x: trail[k].x,
      y: trail[k].y
    });
    const ar = area(poly), pe = perimeter(poly);
    if (ar < minArea * 2 || ar / (pe * pe) < 0.022) return null;
    return {
      i: hit.i,
      poly,
      snapped: true
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/render/renderer.js
  var TAU5 = Math.PI * 2;
  var clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  var lerp2 = (a, b, k) => a + (b - a) * k;
  var SIZE = {
    hare: 13.5,
    lizard: 13,
    bird: 15.5,
    owl: 13.5,
    fox: 14,
    beetle: 12.5,
    thorn: 13,
    biter: 13.5,
    mine: 13.5,
    crow: 14.5
  };
  var FONT = "'Lilita One', 'Arial Black', sans-serif";
  function createRenderer(canvas) {
    const g = canvas.getContext("2d", {
      alpha: false
    });
    if (!g) throw new Error("no canvas");
    const view = createView();
    const sprites2 = createSprites();
    let quality = "high", dpr = 1, W2 = 0, H = 0;
    let world = "jungle", bg = null, bgKey = "", old = null, fade = 0;
    let look = STD_LOOK, line = LINE.std, form = "smooth";
    const body = {
      ready: false,
      hx: 0,
      hy: 7,
      dx: 0,
      dy: -1,
      gait: 0,
      run: 0,
      blink: 0,
      tail: []
    };
    const fx = {
      loops: [],
      burns: [],
      flyers: [],
      prints: [],
      key: 0,
      noxa: null
    };
    const flashGate = createFlashGate();
    let moodKind = "idle", moodT = 0, printD = 0;
    const motes = Array.from({
      length: 26
    }, (_, i) => ({
      x: i * 37.7 % 100,
      y: i * 61.3 % 164,
      p: i * 1.7
    }));
    function resize() {
      const r = canvas.parentElement.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return false;
      const cap = quality === "high" ? 2 : quality === "medium" ? 1.5 : 1;
      const d = Math.min(cap, window.devicePixelRatio || 1);
      const w = Math.round(r.width), h = Math.round(r.height);
      if (w === W2 && h === H && d === dpr) return true;
      W2 = w;
      H = h;
      dpr = d;
      canvas.width = Math.round(W2 * dpr);
      canvas.height = Math.round(H * dpr);
      view.layout(W2, H);
      sprites2.setScale(view.s * 13.5 / BOX * dpr);
      bgKey = "";
      old = null;
      fade = 0;
      return true;
    }
    function background() {
      const key = world + quality;
      if (key !== bgKey) {
        bg = paintWorld(world, view, dpr, quality === "low");
        bgKey = key;
      }
      return bg;
    }
    const X = view.X, Y2 = view.Y;
    const path = (pts, close) => {
      g.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        g[i ? "lineTo" : "moveTo"](X(p.x, p.y), Y2(p.x, p.y));
      }
      if (close) g.closePath();
    };
    function sprite(kind, x, y, dir, size, frame = 0, tint = "", alpha = 1, sq = 1) {
      const img = sprites2.get(kind, frame, tint), w = size * view.s;
      const d = view.dir(Math.cos(dir), Math.sin(dir));
      g.save();
      g.translate(X(x, y), Y2(x, y));
      g.globalAlpha = alpha;
      if (TURNS[kind]) g.rotate(Math.atan2(d.y, d.x));
      else if (d.x < 0) g.scale(-1, 1);
      g.scale(1 / sq, sq);
      g.drawImage(img, -w / 2, -w / 2, w, w);
      g.restore();
    }
    const glow = (x, y, r, color, a) => {
      const px = X(x, y), py = Y2(x, y), rr = r * view.s;
      const q = g.createRadialGradient(px, py, 0, px, py, rr);
      q.addColorStop(0, color);
      q.addColorStop(1, color + "00");
      g.globalAlpha = a;
      g.fillStyle = q;
      g.fillRect(px - rr, py - rr, rr * 2, rr * 2);
      g.globalAlpha = 1;
    };
    const circle = (x, y, r) => {
      g.beginPath();
      g.arc(X(x, y), Y2(x, y), Math.max(0, r * view.s), 0, TAU5);
    };
    function strokeLine(pts, o) {
      const n = pts.length;
      if (n < 2) return;
      for (let i = 0; i < n - 1; i++) if (pts[i].k === void 0) pts[i].k = fx.key++;
      drawTrail(g, pts.map((p) => ({
        x: X(p.x, p.y),
        y: Y2(p.x, p.y)
      })), view.s, {
        ...o,
        line,
        form,
        keys: pts.map((p) => p.k ?? fx.key)
      });
    }
    function closing(run) {
      const tr = run.trail, lou = run.lou, skip = Math.ceil(26 / TRAIL.spacing);
      let best = -1, bd = run.snapNow() + 17;
      for (let i = tr.length - 1 - skip; i >= 0; i -= 1) {
        const d = Math.hypot(tr[i].x - lou.x, tr[i].y - lou.y);
        if (d < bd) {
          bd = d;
          best = i;
        }
      }
      return best < 0 ? null : {
        i: best,
        d: bd
      };
    }
    function updateBody(lou, dt) {
      const v = Math.hypot(lou.vx, lou.vy);
      if (!body.ready || Math.hypot(body.hx - lou.x, body.hy - lou.y) > 40) {
        body.hx = lou.x;
        body.hy = lou.y + 6;
        body.ready = true;
        body.tail = [
          1,
          2,
          3
        ].map((k) => ({
          x: lou.x,
          y: lou.y + 6 + k * 2.4
        }));
      }
      if (v > 4) {
        const k = 1 - Math.exp(-14 * dt);
        body.dx += (lou.vx / v - body.dx) * k;
        body.dy += (lou.vy / v - body.dy) * k;
        const l = Math.hypot(body.dx, body.dy) || 1;
        body.dx /= l;
        body.dy /= l;
      }
      const wx = lou.x - body.dx * 6, wy = lou.y - body.dy * 6, kk = 1 - Math.exp(-7 * dt);
      body.hx += (wx - body.hx) * kk;
      body.hy += (wy - body.hy) * kk;
      const d = Math.hypot(body.hx - lou.x, body.hy - lou.y) || 1, want = clamp(d, 5.2, 6.4);
      body.hx = lou.x + (body.hx - lou.x) / d * want;
      body.hy = lou.y + (body.hy - lou.y) / d * want;
      let px = body.hx, py = body.hy;
      for (const t2 of body.tail) {
        const q = Math.hypot(t2.x - px, t2.y - py) || 1;
        t2.x = px + (t2.x - px) / q * 2.5;
        t2.y = py + (t2.y - py) / q * 2.5;
        px = t2.x;
        py = t2.y;
      }
      body.run += (clamp(v / 50, 0, 1.25) - body.run) * (1 - Math.exp(-10 * dt));
      body.gait += dt * (4 + v * 0.22);
      printD += v * dt;
      if (printD > 5.5 && quality !== "low") {
        printD = 0;
        const s = fx.side = -(fx.side || 1);
        fx.prints.push({
          x: body.hx - body.dy * s * 2.4,
          y: body.hy + body.dx * s * 2.4,
          age: 0
        });
        if (fx.prints.length > 26) fx.prints.shift();
      }
    }
    function louAt(run, o) {
      const lou = run.lou;
      if (lou.inv > 0 && run.phase !== "over" && Math.sin(o.time * 18) > 0.6) return;
      const h = view.dir(body.hx - lou.x, body.hy - lou.y), d = view.dir(body.dx, body.dy);
      const blink = o.time % 3.3 < 0.12 ? 1 : 0;
      drawLou(g, X(lou.x, lou.y), Y2(lou.x, lou.y), view.s, {
        hx: h.x,
        hy: h.y,
        dx: d.x,
        dy: d.y,
        gait: body.gait,
        run: body.run,
        blink,
        mood: run.phase === "over" ? "ouch" : moodT > 0 ? moodKind : "idle",
        ready: 1 - lou.cool / run.sprintCool(),
        light: clamp(run.light / LIGHT.max, run.light > 0 ? 0.25 : 0, 1),
        tail: body.tail.map((t2) => view.dir(t2.x - lou.x, t2.y - lou.y))
      }, look);
      g.globalAlpha = 1;
    }
    function noxaAt(dt, time) {
      const n = fx.noxa;
      if (!n) return;
      n.age += dt;
      const x = -16 + n.age * 46, y = FIELD.h + 1.5, s = view.s;
      if (x > 150) {
        fx.noxa = null;
        return;
      }
      const pts = [];
      for (let i = 0; i < 24; i++) {
        const px = x - 7 - (23 - i) * 1.9;
        pts.push({
          x: X(px, y + Math.sin(px * 0.16) * 1.6),
          y: Y2(px, y + Math.sin(px * 0.16) * 1.6)
        });
      }
      drawTrail(g, pts, s, {
        line: NOXA.line,
        time
      });
      const d = view.dir(1, 0), yy = y + Math.sin(x * 0.16) * 1.6;
      drawLou(g, X(x, yy), Y2(x, yy), s, {
        hx: -d.x * 6,
        hy: -d.y * 6,
        dx: d.x,
        dy: d.y,
        gait: n.age * 14,
        run: 1,
        blink: 0,
        mood: "idle",
        ready: 1,
        light: 1,
        tail: [
          1,
          2,
          3
        ].map((k) => ({
          x: -d.x * (6 + k * 2.4),
          y: -d.y * (6 + k * 2.4)
        }))
      }, NOXA.look);
    }
    function render(run, o) {
      if (!W2) return;
      const s = view.s, dt = o.dt || 0, time = o.time, lou = run.lou, K = WORLD_COLORS[world];
      updateBody(lou, dt);
      moodT = Math.max(0, moodT - dt);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.globalAlpha = 1;
      g.drawImage(background(), 0, 0, W2, H);
      if (old && fade > 0) {
        g.globalAlpha = fade;
        g.drawImage(old, 0, 0, W2, H);
        g.globalAlpha = 1;
        fade -= dt * 1.3;
        if (fade <= 0) old = null;
      }
      if (o.shake) g.translate(o.shake.x, o.shake.y);
      const L2 = clamp(run.light / LIGHT.max, 0, 1);
      g.globalCompositeOperation = "lighter";
      glow(lou.x, lou.y, 20 + 14 * L2, K.accent, 0.13 + 0.1 * L2);
      for (let i = fx.prints.length - 1; i >= 0; i--) {
        const p = fx.prints[i];
        p.age += dt;
        if (p.age > 1.5) {
          fx.prints.splice(i, 1);
          continue;
        }
        const k = 1 - p.age / 1.5;
        g.globalAlpha = 0.5 * k;
        g.fillStyle = K.accent;
        circle(p.x, p.y, 1.15 + 0.6 * (1 - k));
        g.fill();
        for (let t2 = -1; t2 <= 1; t2++) {
          circle(p.x + t2 * 1.1, p.y - 1.7, 0.42);
          g.fill();
        }
      }
      if (quality === "high") for (const m of motes) {
        const x = m.x + Math.sin(time * 0.3 + m.p) * 5, y = (m.y + time * (1.2 + m.p % 1.4)) % 164;
        g.globalAlpha = 0.22 + 0.2 * Math.sin(time * 1.6 + m.p * 3);
        g.fillStyle = m.p % 3 < 1 ? K.accent2 : K.accent;
        circle(x, y, 0.42);
        g.fill();
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
      for (let i = fx.loops.length - 1; i >= 0; i--) {
        const e = fx.loops[i];
        e.age += dt;
        const k = 1 - e.age / e.life;
        if (k <= 0) {
          fx.loops.splice(i, 1);
          continue;
        }
        path(e.poly, true);
        g.globalAlpha = (e.bright ? 0.42 : 0.2) * k * k;
        g.fillStyle = e.color;
        g.fill();
        g.globalAlpha = k;
        g.strokeStyle = e.color;
        g.lineWidth = (1.4 + (1 - k) * 3.4) * s;
        g.lineJoin = "round";
        g.stroke();
        g.globalAlpha = 1;
      }
      for (let i = fx.burns.length - 1; i >= 0; i--) {
        const b2 = fx.burns[i];
        b2.age += dt;
        const k = 1 - b2.age / 0.5;
        if (k <= 0) {
          fx.burns.splice(i, 1);
          continue;
        }
        g.globalAlpha = k * 0.8;
        g.strokeStyle = C.danger;
        g.lineWidth = 1.6 * k * s;
        g.setLineDash([
          2 * s,
          2.4 * s
        ]);
        path(b2.line);
        g.stroke();
        g.setLineDash([]);
        g.globalAlpha = 1;
      }
      const cl = run.phase !== "over" && run.phase !== "break" && run.trail.length > 14 ? closing(run) : null;
      let poly = null;
      if (cl) {
        poly = run.trail.slice(cl.i);
        poly.push({
          x: lou.x,
          y: lou.y
        });
        path(poly, true);
        g.globalAlpha = 0.13;
        g.fillStyle = line === "rainbow" ? RAINBOW[2] : line[1];
        g.fill();
        const p = run.trail[cl.i], near = clamp(1 - (cl.d - run.snapNow()) / 17, 0, 1);
        g.globalAlpha = 0.35 + 0.65 * near;
        g.strokeStyle = "#ffffff";
        g.lineWidth = 0.8 * s;
        g.setLineDash([
          1.6 * s,
          2 * s
        ]);
        g.lineDashOffset = -time * 18 * s;
        g.beginPath();
        g.moveTo(X(lou.x, lou.y), Y2(lou.x, lou.y));
        g.lineTo(X(p.x, p.y), Y2(p.x, p.y));
        g.stroke();
        g.setLineDash([]);
        circle(p.x, p.y, 2 + Math.sin(time * 12) * 0.4);
        g.lineWidth = 0.7 * s;
        g.stroke();
        g.globalAlpha = 1;
      }
      strokeLine(run.phase === "over" ? run.trail : run.trail.concat({
        x: lou.x,
        y: lou.y
      }), {
        time,
        fever: run.fever > 0
      });
      if (run.armor > 0 && run.trail.length > 2) {
        path(run.trail);
        g.globalAlpha = 0.5;
        g.strokeStyle = "#ffffff";
        g.lineWidth = 0.35 * s;
        g.setLineDash([
          0.4 * s,
          2.6 * s
        ]);
        g.stroke();
        g.setLineDash([]);
        g.globalAlpha = 1;
      }
      for (const e of run.enemies) if (e.warn > 0) {
        const k = 1 - e.warn / WARN;
        g.strokeStyle = C.danger;
        g.globalAlpha = 0.5 + 0.4 * Math.sin(time * 14);
        g.lineWidth = 0.9 * s;
        circle(e.x, e.y, 9 - 4 * k);
        g.stroke();
        g.globalAlpha = 0.25;
        g.fillStyle = C.danger;
        circle(e.x, e.y, 5 * k);
        g.fill();
        g.globalAlpha = 1;
      }
      const b = run.boss;
      if (b) {
        if (b.kind === "snapper" && (b.st === "aim" || b.st === "leap")) {
          g.strokeStyle = C.danger;
          g.globalAlpha = 0.8;
          g.lineWidth = 1 * s;
          circle(b.tx, b.ty, b.r);
          g.stroke();
          g.globalAlpha = 0.2;
          g.fillStyle = C.danger;
          g.fill();
          g.globalAlpha = 1;
        }
        if (b.kind === "thornking" && b.st === "aim") {
          g.strokeStyle = C.danger;
          g.lineWidth = 2.2 * s;
          g.globalAlpha = 0.7;
          g.setLineDash([
            3 * s,
            3 * s
          ]);
          g.lineDashOffset = -time * 30 * s;
          g.beginPath();
          g.moveTo(X(b.x, b.y), Y2(b.x, b.y));
          g.lineTo(X(b.x + Math.cos(b.dir) * 34, b.y + Math.sin(b.dir) * 34), Y2(b.x + Math.cos(b.dir) * 34, b.y + Math.sin(b.dir) * 34));
          g.stroke();
          g.setLineDash([]);
          g.globalAlpha = 1;
        }
        if (b.ring) {
          const k = b.ring.r / 36;
          g.globalAlpha = 1 - k * 0.6;
          g.strokeStyle = "#ff4aa0";
          g.lineWidth = 1.8 * s;
          circle(b.ring.x, b.ring.y, b.ring.r);
          g.stroke();
          g.strokeStyle = "#fff";
          g.lineWidth = 0.5 * s;
          g.stroke();
          g.globalAlpha = 1;
        }
      }
      for (const a of run.animals) {
        const born = Math.min(1, a.age / 0.25), hop = a.kind === "hare" && a.st === "hop" ? Math.sin((1 - a.t / 0.34) * Math.PI) : 0;
        const marked = poly && !a.held && inside(poly, a.x, a.y);
        let fr = 0;
        if (a.kind === "bird") fr = [
          0,
          1,
          2,
          1
        ][Math.floor(time * 11 + a.seed * 9) % 4];
        else if (a.kind === "owl") fr = a.st === "flee" ? 1 : 0;
        else if (a.v > 5 || a.st === "hop") fr = a.kind === "hare" ? 1 : Math.floor(time * 12) % 2;
        const bounce = marked ? Math.abs(Math.sin(time * 10 + a.seed * 5)) * 1.1 : 0;
        g.fillStyle = "rgba(0,8,16,0.35)";
        g.globalAlpha = a.fade * born * (1 - a.gone / 0.6);
        g.beginPath();
        g.ellipse(X(a.x, a.y), Y2(a.x, a.y) + 3.9 * s, 3.4 * s * (1 - hop * 0.25), 1.2 * s, 0, 0, TAU5);
        g.fill();
        if (marked) {
          g.strokeStyle = "#fff";
          g.globalAlpha = 0.75;
          g.lineWidth = 0.6 * s;
          circle(a.x, a.y, 5.6);
          g.stroke();
        }
        if (a.shiny || a.kind === "beetle") {
          g.globalCompositeOperation = "lighter";
          glow(a.x, a.y, 9 + Math.sin(time * 6) * 1.2, a.shiny ? "#fff0a0" : "#ffc928", 0.55);
          g.globalCompositeOperation = "source-over";
        }
        g.globalAlpha = 1;
        g.save();
        g.translate(0, -(hop * 3 + bounce) * s);
        sprite(a.kind, a.x, a.y, a.dir, SIZE[a.kind] * (0.4 + 0.6 * born) * (marked ? 1.08 : 1), fr, "", a.fade * (1 - a.gone / 0.6), 1 + hop * 0.1);
        if (a.shiny) for (let k = 0; k < 3; k++) {
          const q = time * 2 + k * 2.1;
          g.fillStyle = "#fff";
          g.globalAlpha = 0.6 + 0.4 * Math.sin(time * 9 + k);
          star(X(a.x, a.y) + Math.cos(q) * 5 * s, Y2(a.x, a.y) + Math.sin(q) * 4 * s, 1.1 * s);
        }
        g.globalAlpha = 1;
        g.restore();
      }
      if (!o.calm) {
        const dark = Math.pow(1 - L2, 1.35), px = X(lou.x, lou.y), py = Y2(lou.x, lou.y), r0 = lerp2(26, 60, L2) * s, r1 = lerp2(70, 190, L2) * s;
        const q = g.createRadialGradient(px, py, r0, px, py, r1);
        q.addColorStop(0, "rgba(1,6,14,0)");
        q.addColorStop(1, `rgba(1,6,14,${(0.16 + 0.68 * dark).toFixed(3)})`);
        g.fillStyle = q;
        g.fillRect(-20, -20, W2 + 40, H + 40);
      }
      for (const e of run.enemies) {
        if (e.warn > 0) {
          const k = 1 - e.warn / WARN;
          if (k > 0.55) sprite(e.kind, e.x, e.y, e.dir, SIZE[e.kind] * (k - 0.55) * 1.6, 0, "", 0.7);
          continue;
        }
        const resting = e.rest > 0, wob = resting ? Math.sin(time * 9) * 0.06 : 0;
        g.fillStyle = "rgba(0,8,16,0.4)";
        g.beginPath();
        g.ellipse(X(e.x, e.y), Y2(e.x, e.y) + (e.kind === "crow" ? 7 : 4.4) * s, 4 * s, 1.4 * s, 0, 0, TAU5);
        g.fill();
        if (e.kind === "thorn") {
          g.save();
          g.translate(X(e.x, e.y), Y2(e.x, e.y));
          g.rotate(e.spin * (Math.cos(e.dir) < 0 ? -1 : 1));
          const w = SIZE.thorn * s;
          g.drawImage(sprites2.get("thorn"), -w / 2, -w / 2, w, w);
          g.restore();
          const w2 = SIZE.thorn * s;
          g.drawImage(sprites2.get("thornface"), X(e.x, e.y) - w2 / 2, Y2(e.x, e.y) - w2 / 2, w2, w2);
        } else {
          const fr = e.kind === "crow" ? Math.floor(time * 12) % 3 : e.kind === "biter" ? resting ? 0 : Math.floor(time * (e.st === "hunt" ? 9 : 4)) % 2 : 0;
          sprite(e.kind, e.x, e.y, e.dir, SIZE[e.kind] * (e.kind === "mine" ? 1 + Math.sin(time * 3 + e.id) * 0.05 : 1), fr, "", resting && e.kind === "biter" ? 0.75 : 1, 1 + wob);
        }
      }
      if (b) {
        const d = view.dir(lou.x - b.x, lou.y - b.y), l = Math.hypot(d.x, d.y) || 1;
        drawBoss(g, X(b.x, b.y), Y2(b.x, b.y), s, b, time, {
          x: d.x / l,
          y: d.y / l
        });
        if (b.st !== "enter") for (let i = 0; i < b.hpMax; i++) {
          const x = X(b.x, b.y) + (i - (b.hpMax - 1) / 2) * 5.4 * s, y = Y2(b.x, b.y) - (b.r + 9 + (b.kind === "crowqueen" && b.st === "fly" ? 7 : 0)) * s;
          const on = i < b.hp;
          g.lineWidth = 2.1 * s;
          g.strokeStyle = C.ink;
          g.beginPath();
          g.arc(x, y, 1.7 * s, 0, TAU5);
          g.stroke();
          g.lineWidth = 1.1 * s;
          g.strokeStyle = on ? C.danger : C.sun;
          g.stroke();
        }
      }
      if (o.combo > 1 || run.fever > 0) {
        const k = run.fever > 0 ? run.fever / 5 : clamp(run.comboT / 4, 0, 1), px = X(lou.x, lou.y), py = Y2(lou.x, lou.y);
        g.lineCap = "round";
        g.lineWidth = 1.5 * s;
        g.strokeStyle = "rgba(4,18,28,0.4)";
        circle(lou.x, lou.y, 10);
        g.stroke();
        g.lineWidth = 0.9 * s;
        g.strokeStyle = run.fever > 0 ? RAINBOW[Math.floor(time * 8) % 6] : o.combo >= 5 ? C.sunDeep : "#7dffd0";
        g.beginPath();
        g.arc(px, py, 10 * s, -Math.PI / 2, -Math.PI / 2 + TAU5 * Math.min(1, k));
        g.stroke();
        if (!o.noText) {
          const f = (5 + Math.min(3, o.combo * 0.35)) * s;
          g.font = `${f.toFixed(1)}px ${FONT}`;
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.lineJoin = "round";
          const tx = clamp(px + 12 * s, f, W2 - f), ty = Math.max(f, py - 11 * s);
          g.lineWidth = f * 0.24;
          g.strokeStyle = C.ink;
          g.strokeText("\xD7" + o.combo, tx, ty);
          g.fillStyle = o.combo >= 5 ? C.sun : "#fff";
          g.fillText("\xD7" + o.combo, tx, ty);
        }
      }
      noxaAt(dt, time);
      louAt(run, o);
      for (let i = fx.flyers.length - 1; i >= 0; i--) {
        const f = fx.flyers[i];
        f.age += dt;
        const k = (f.age - f.delay) / 0.42;
        if (k >= 1) {
          fx.flyers.splice(i, 1);
          continue;
        }
        const q = clamp(k, 0, 1), e = q * q, up = Math.sin(q * Math.PI) * 9;
        const x = lerp2(f.x, lou.x, e), y = lerp2(f.y, lou.y, e);
        g.save();
        g.translate(0, -(up + (k < 0 ? Math.abs(Math.sin(f.age * 14)) * 2 : 0)) * s);
        sprite(f.kind, x, y, f.dir, SIZE[f.kind] * lerp2(1.15, 0.35, e), 0, k < 0 && f.age < 0.09 ? "white" : "");
        g.restore();
      }
      drawParticles(o.particles, o.noText);
      if (!o.calm && run.phase !== "over") {
        const low = run.light < LIGHT.low;
        if (low || run.fever > 0) {
          const a = low ? 0.28 + 0.16 * Math.sin(time * 5) : 0.3, col = low ? "#ff3d4a" : RAINBOW[Math.floor(time * 3) % 6];
          const q = g.createRadialGradient(W2 / 2, H / 2, Math.min(W2, H) * 0.45, W2 / 2, H / 2, Math.hypot(W2, H) * 0.56);
          q.addColorStop(0, col + "00");
          q.addColorStop(1, col);
          g.globalAlpha = a;
          g.fillStyle = q;
          g.fillRect(-20, -20, W2 + 40, H + 40);
          g.globalAlpha = 1;
        }
      }
      if (o.after) o.after(g, view);
    }
    function star(x, y, r) {
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, q = i % 2 ? r * 0.3 : r;
        g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q);
      }
      g.fill();
    }
    function drawParticles(ps, noText) {
      if (!ps) return;
      const s = view.s;
      for (const p of ps.pool) {
        if (!p.on) continue;
        const k = 1 - p.age / p.life, x = X(p.x, p.y), y = Y2(p.x, p.y);
        g.globalAlpha = Math.min(1, k * 1.6);
        g.fillStyle = p.color;
        if (p.kind === "ring") {
          g.strokeStyle = p.color;
          g.lineWidth = (0.4 + k * 1.6) * s;
          g.beginPath();
          g.arc(x, y, p.size * (1 - k * k) * s, 0, TAU5);
          g.stroke();
        } else if (p.kind === "petal") {
          g.save();
          g.translate(x, y);
          g.rotate(p.spin);
          g.beginPath();
          g.ellipse(0, 0, p.size * s * 1.3, p.size * s * 0.6, 0, 0, TAU5);
          g.fill();
          g.restore();
        } else {
          g.beginPath();
          g.arc(x, y, Math.max(0.6, p.size * k * s), 0, TAU5);
          g.fill();
        }
      }
      g.globalAlpha = 1;
      if (noText) return;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineJoin = "round";
      for (const t2 of ps.texts) {
        const k = t2.age / t2.life, pop = k < 0.12 ? 0.5 + k / 0.12 * 0.65 : k < 0.2 ? 1.15 - (k - 0.12) / 0.08 * 0.15 : 1;
        const px = Math.max(12, t2.size * s * pop);
        g.font = `${px.toFixed(1)}px ${FONT}`;
        const w = g.measureText(t2.str).width / 2 + 6;
        const x = clamp(X(t2.x, t2.y), w, W2 - w), y = clamp(Y2(t2.x, t2.y) - (t2.up + k * 9) * s, px, H - px * (t2.sub ? 1.9 : 1));
        g.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
        g.lineWidth = px * 0.2;
        g.strokeStyle = C.ink;
        g.strokeText(t2.str, x, y);
        g.fillStyle = t2.color;
        g.fillText(t2.str, x, y);
        if (t2.sub) {
          const q = Math.max(11, t2.sub.size * s * pop), y2 = y + px * 0.55 + q * 0.6;
          g.font = `${q.toFixed(1)}px ${FONT}`;
          g.lineWidth = q * 0.2;
          g.strokeText(t2.sub.str, x, y2);
          g.fillStyle = t2.sub.color;
          g.fillText(t2.sub.str, x, y2);
        }
      }
      g.globalAlpha = 1;
    }
    return {
      view,
      sprites: sprites2,
      resize,
      render,
      get quality() {
        return quality;
      },
      get dpr() {
        return dpr;
      },
      get size() {
        return {
          W: W2,
          H
        };
      },
      get world() {
        return world;
      },
      setQuality(q) {
        if (q !== quality) {
          quality = q;
          W2 = 0;
          resize();
        }
      },
      setLook(l, ln, fm) {
        look = l || STD_LOOK;
        line = ln || LINE.std;
        form = fm || "smooth";
      },
      get look() {
        return look;
      },
      get line() {
        return line;
      },
      setWorld(w, animate = true) {
        if (w === world) return;
        if (animate && W2) {
          old = background();
          fade = 1;
        }
        world = w;
        bgKey = "";
      },
      mood(kind, t2 = 1) {
        moodKind = kind;
        moodT = t2;
      },
      clear() {
        fx.loops.length = fx.burns.length = fx.flyers.length = fx.prints.length = 0;
        fx.noxa = null;
        body.ready = false;
        moodT = 0;
      },
      // effects
      loop(e, time) {
        fx.loops.push({
          poly: e.poly,
          age: 0,
          life: e.n ? 0.55 : 0.35,
          color: e.color || (line === "rainbow" ? RAINBOW[2] : line[1]),
          bright: e.n > 0 && flashGate(time)
        });
        if (fx.loops.length > 6) fx.loops.shift();
      },
      burn(line2) {
        if (line2.length > 2) fx.burns.push({
          line: line2,
          age: 0
        });
      },
      fly(got) {
        got.forEach((a, i) => fx.flyers.push({
          kind: a.kind,
          x: a.x,
          y: a.y,
          dir: 0,
          age: 0,
          delay: 0.12 + i * 0.045
        }));
      },
      noxa() {
        fx.noxa = {
          age: 0
        };
      },
      fx,
      body
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/render/particles.js
  var MAX = 420;
  function createParticles(rand = Math.random) {
    const pool = [];
    for (let i = 0; i < MAX; i++) pool.push({
      on: false
    });
    const texts = [];
    let cursor = 0;
    function add(p) {
      for (let k = 0; k < 40; k++) {
        const q = pool[cursor];
        cursor = (cursor + 1) % MAX;
        if (!q.on) {
          Object.assign(q, {
            on: true,
            age: 0,
            g: 0,
            drag: 0.92,
            size: 1,
            kind: "dot",
            spin: 0
          }, p);
          return;
        }
      }
    }
    const burst = (x, y, n, speed, make) => {
      for (let i = 0; i < n; i++) {
        const a = rand() * Math.PI * 2, v = speed * (0.35 + rand() * 0.8);
        add({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          ...make(i)
        });
      }
    };
    return {
      pool,
      texts,
      spark: (x, y, color, n = 6, speed = 34) => burst(x, y, n, speed, () => ({
        life: 0.3 + rand() * 0.35,
        color,
        size: 0.5 + rand() * 0.6
      })),
      // an enemy bursts into petals
      petals: (x, y, colors, n = 14) => burst(x, y, n, 34, (i) => ({
        kind: "petal",
        life: 0.8 + rand() * 0.6,
        color: colors[i % colors.length],
        size: 1 + rand() * 0.8,
        spin: rand() * 6
      })),
      ring: (x, y, color, r = 10, life = 0.5) => add({
        kind: "ring",
        x,
        y,
        vx: 0,
        vy: 0,
        life,
        color,
        size: r
      }),
      // up: so far above the spot on the screen (not in the field: that lies on its side in landscape); sub: small second line
      text(x, y, str, color = "#fff", size = 6, life = 1, up = 0, sub = null) {
        if (texts.length > 14) texts.shift();
        texts.push({
          x,
          y,
          str,
          color,
          size,
          life,
          up,
          sub,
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
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.spin += dt * 5;
        }
        for (let i = texts.length - 1; i >= 0; i--) {
          texts[i].age += dt;
          if (texts[i].age >= texts[i].life) texts.splice(i, 1);
        }
      },
      clear() {
        for (const p of pool) p.on = false;
        texts.length = 0;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/audio/music.js
  var SONGS = {
    jungle: {
      bpm: 108,
      chords: [
        [
          57,
          60,
          64
        ],
        [
          53,
          57,
          60
        ],
        [
          48,
          55,
          64
        ],
        [
          55,
          59,
          62
        ]
      ],
      bass: [
        33,
        29,
        36,
        31
      ],
      melody: [
        [
          0,
          76
        ],
        [
          3,
          79
        ],
        [
          6,
          81
        ],
        [
          8,
          79
        ],
        [
          11,
          76
        ],
        [
          14,
          72
        ],
        [
          16,
          74
        ],
        [
          19,
          72
        ],
        [
          22,
          69
        ],
        [
          24,
          72
        ],
        [
          28,
          74
        ],
        [
          32,
          76
        ],
        [
          35,
          79
        ],
        [
          38,
          84
        ],
        [
          40,
          83
        ],
        [
          43,
          79
        ],
        [
          46,
          76
        ],
        [
          48,
          74
        ],
        [
          51,
          76
        ],
        [
          54,
          74
        ],
        [
          56,
          71
        ],
        [
          60,
          67
        ]
      ]
    },
    savanna: {
      bpm: 104,
      chords: [
        [
          62,
          66,
          69
        ],
        [
          59,
          62,
          66
        ],
        [
          55,
          59,
          62
        ],
        [
          57,
          61,
          64
        ]
      ],
      bass: [
        38,
        35,
        31,
        33
      ],
      melody: [
        [
          0,
          78
        ],
        [
          2,
          81
        ],
        [
          6,
          78
        ],
        [
          8,
          76
        ],
        [
          12,
          74
        ],
        [
          16,
          74
        ],
        [
          18,
          78
        ],
        [
          22,
          74
        ],
        [
          24,
          71
        ],
        [
          28,
          69
        ],
        [
          32,
          71
        ],
        [
          34,
          74
        ],
        [
          38,
          79
        ],
        [
          40,
          78
        ],
        [
          44,
          74
        ],
        [
          48,
          76
        ],
        [
          50,
          73
        ],
        [
          54,
          76
        ],
        [
          56,
          81
        ],
        [
          60,
          73
        ]
      ]
    },
    tundra: {
      bpm: 100,
      chords: [
        [
          52,
          59,
          67
        ],
        [
          48,
          55,
          64
        ],
        [
          55,
          62,
          71
        ],
        [
          50,
          57,
          66
        ]
      ],
      bass: [
        28,
        36,
        31,
        38
      ],
      melody: [
        [
          0,
          83
        ],
        [
          6,
          79
        ],
        [
          12,
          76
        ],
        [
          16,
          84
        ],
        [
          22,
          79
        ],
        [
          28,
          76
        ],
        [
          32,
          86
        ],
        [
          36,
          83
        ],
        [
          40,
          79
        ],
        [
          44,
          74
        ],
        [
          48,
          81
        ],
        [
          52,
          78
        ],
        [
          56,
          74
        ],
        [
          60,
          78
        ]
      ]
    },
    coral: {
      bpm: 112,
      chords: [
        [
          53,
          57,
          60
        ],
        [
          50,
          57,
          65
        ],
        [
          58,
          62,
          65
        ],
        [
          48,
          55,
          64
        ]
      ],
      bass: [
        29,
        38,
        34,
        36
      ],
      melody: [
        [
          0,
          72
        ],
        [
          2,
          77
        ],
        [
          4,
          81
        ],
        [
          8,
          79
        ],
        [
          10,
          77
        ],
        [
          14,
          72
        ],
        [
          16,
          74
        ],
        [
          18,
          77
        ],
        [
          20,
          81
        ],
        [
          24,
          77
        ],
        [
          28,
          74
        ],
        [
          32,
          77
        ],
        [
          34,
          82
        ],
        [
          36,
          86
        ],
        [
          40,
          82
        ],
        [
          44,
          77
        ],
        [
          48,
          79
        ],
        [
          50,
          76
        ],
        [
          52,
          84
        ],
        [
          56,
          79
        ],
        [
          60,
          76
        ]
      ]
    },
    ruins: {
      bpm: 116,
      chords: [
        [
          59,
          62,
          66
        ],
        [
          55,
          59,
          62
        ],
        [
          52,
          59,
          67
        ],
        [
          54,
          58,
          61
        ]
      ],
      bass: [
        35,
        31,
        28,
        30
      ],
      melody: [
        [
          0,
          78
        ],
        [
          3,
          78
        ],
        [
          6,
          74
        ],
        [
          8,
          83
        ],
        [
          12,
          81
        ],
        [
          14,
          78
        ],
        [
          16,
          79
        ],
        [
          19,
          79
        ],
        [
          22,
          74
        ],
        [
          24,
          71
        ],
        [
          28,
          74
        ],
        [
          32,
          76
        ],
        [
          35,
          79
        ],
        [
          38,
          83
        ],
        [
          40,
          86
        ],
        [
          44,
          83
        ],
        [
          48,
          82
        ],
        [
          51,
          78
        ],
        [
          54,
          73
        ],
        [
          56,
          70
        ],
        [
          60,
          73
        ]
      ]
    }
  };
  for (const s of Object.values(SONGS)) s.at = new Map(s.melody);
  function marimba(a, dest, t2, midi, vol = 1, send = null) {
    pluck(a, dest, t2, midi, vol * 1.5, "sine", 0.42);
    pluck(a, dest, t2, midi + 24, vol * 0.35, "sine", 0.07);
    if (send) pluck(a, send, t2, midi, vol * 0.5, "sine", 0.3);
  }
  var conga = (a, dest, t2, f, vol) => tone(a, dest, t2, {
    type: "sine",
    from: f * 1.5,
    to: f,
    dur: 0.13,
    vol
  });
  function createMusic(a) {
    let timer = 0, step = 0, next = 0;
    let scene = "menu", world = "jungle", layer = 0, boss = false, fever = false, low = false;
    const song = () => SONGS[world];
    const len = () => 60 / (song().bpm * (fever ? 1.06 : 1)) / 4;
    function play(s, t2) {
      const n = a.nodes, out = n.musicFilter, S2 = song(), bar2 = Math.floor(s / 16) % 4, st = s % 16, d = len(), ch = S2.chords[bar2];
      if (st === 0) pad(a, out, t2, ch, d * 16, scene === "over" ? 0.7 : 0.4);
      if (scene === "over") {
        if (st % 8 === 0) marimba(a, out, t2, ch[(st / 8 + bar2) % 3], 0.4, n.delaySend);
        return;
      }
      const calm = scene === "choice";
      if (st === 0 || st === 6 || st === 10 || !calm && st === 14) bass(a, out, t2, S2.bass[bar2] + (st === 14 ? 7 : 0) + (S2.bass[bar2] < 32 ? 12 : 0), d * 2.4, calm ? 0.45 : 0.75, 0.12);
      if (st % 2 === 0) hat(a, out, t2, st % 4 === 2 ? 0.2 : 0.1);
      const lay = scene === "menu" ? 2 : calm ? 0 : fever ? 3 : layer;
      if (lay >= 1) {
        if (st === 0 || st === 8) kick(a, out, t2, 0.62);
        if (st === 3 || st === 6 || st === 11) conga(a, out, t2, 190, 0.2);
        if (st === 4 || st === 12 || st === 14) conga(a, out, t2, 280, 0.17);
        if (st === 12) noiseBurst(a, out, t2, {
          dur: 0.07,
          vol: 0.11,
          type: "bandpass",
          from: 1500,
          q: 1.4
        });
      }
      if (lay >= 2) {
        const m = S2.at.get(s % 64);
        if (m) marimba(a, out, t2, m, scene === "menu" ? 0.62 : 0.8, n.delaySend);
      }
      if (lay >= 3) marimba(a, out, t2, ch[[
        0,
        1,
        2,
        1
      ][st % 4]] + 12, 0.26);
      if (boss) {
        if (st === 0 || st === 3 || st === 8 || st === 11) {
          conga(a, out, t2, 82, 0.5);
        }
        if (st % 4 === 2) conga(a, out, t2, 120, 0.2);
        if (st === 0 && bar2 % 2 === 0) tone(a, out, t2, {
          type: "sawtooth",
          from: 58,
          to: 46,
          dur: d * 14,
          vol: 0.09
        });
      }
      if (low && st % 8 === 0) tone(a, out, t2, {
        type: "sine",
        from: 74,
        to: 52,
        dur: 0.18,
        vol: 0.32
      });
    }
    function schedule() {
      if (!a.ready) return;
      const now = a.ctx.currentTime;
      if (next < now - 0.25 || next > now + 1) next = now + 0.05;
      while (next < now + 0.13) {
        play(step % 64, next);
        next += len();
        step++;
      }
    }
    function filter() {
      if (!a.ctx) return;
      const f = scene === "play" ? 2600 + layer * 900 + (fever ? 4e3 : 0) : scene === "over" ? 900 : scene === "choice" ? 1300 : 3400;
      a.nodes.musicFilter.frequency.setTargetAtTime(f, a.ctx.currentTime, 0.35);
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
      get scene() {
        return scene;
      },
      get layer() {
        return layer;
      },
      get world() {
        return world;
      },
      get running() {
        return !!timer;
      },
      setScene(s) {
        if (s !== scene && s === "play" && scene !== "choice") step = 0;
        scene = s;
        if (s !== "play") {
          boss = fever = low = false;
        }
        filter();
      },
      setWorld(w) {
        if (SONGS[w] && w !== world) {
          world = w;
          step = 0;
        }
      },
      setLayer(l) {
        if (l !== layer) {
          layer = l;
          filter();
        }
      },
      setBoss(v) {
        boss = !!v;
      },
      setLow(v) {
        low = !!v;
      },
      setFever(v) {
        if (fever !== !!v) {
          fever = !!v;
          filter();
        }
      },
      chordNow: () => song().chords[Math.floor(Math.max(0, step - 1) % 64 / 16)]
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/audio/sfx.js
  function createSfx(a, music) {
    const last = {};
    const ok = (key, gap = 0) => {
      if (!a.ready) return false;
      if (!gap) return true;
      const t2 = performance.now();
      if (t2 - (last[key] || 0) < gap) return false;
      last[key] = t2;
      return true;
    };
    const out = () => a.nodes.sfx, now = () => a.ctx.currentTime;
    const notes = (n) => {
      const c = music.chordNow().map((m) => {
        while (m < 60) m += 12;
        return m;
      }).sort((x, y) => x - y);
      return Array.from({
        length: n
      }, (_, i) => c[i % 3] + 12 * Math.floor(i / 3));
    };
    const voice2 = {
      hare: [
        900,
        1400,
        "sine"
      ],
      lizard: [
        1500,
        2100,
        "triangle"
      ],
      bird: [
        1900,
        2700,
        "sine"
      ],
      owl: [
        420,
        340,
        "sine"
      ],
      fox: [
        700,
        1100,
        "triangle"
      ],
      beetle: [
        2200,
        3300,
        "sine"
      ]
    };
    return {
      // n animals caught, combo 1..8
      loop(n, combo, pure) {
        if (!ok()) return;
        const t2 = now(), o = out(), count = Math.min(9, 2 + n), up = Math.min(12, (combo - 1) * 1.6);
        notes(count).forEach((m, i) => {
          marimba(a, o, t2 + i * 0.052, Math.min(100, Math.round(m + (up >= 12 ? 12 : 0))), 1.5 + 0.08 * i, a.nodes.delaySend);
          if (pure && n > 2) tone(a, o, t2 + i * 0.052, {
            type: "triangle",
            from: 440 * 2 ** ((m + 12 - 69) / 12),
            dur: 0.16,
            vol: 0.05 + combo * 4e-3
          });
        });
        noiseBurst(a, o, t2, {
          dur: 0.22,
          vol: 0.13,
          type: "bandpass",
          from: 600,
          to: 3600,
          q: 1.2
        });
        if (n >= 5) kick(a, o, t2, 0.8);
      },
      animal(kind, i) {
        if (!ok("animal", 30)) return;
        const v = voice2[kind];
        tone(a, out(), now() + 0.2 + i * 0.045, {
          type: v[2],
          from: v[0],
          to: v[1],
          dur: 0.09,
          vol: 0.075
        });
      },
      empty() {
        if (ok("empty", 90)) noiseBurst(a, out(), now(), {
          dur: 0.16,
          vol: 0.09,
          type: "bandpass",
          from: 1400,
          to: 500,
          q: 1.5
        });
      },
      fizzle() {
        if (!ok()) return;
        const t2 = now();
        noiseBurst(a, out(), t2, {
          dur: 0.35,
          vol: 0.26,
          type: "highpass",
          from: 2400,
          to: 600
        });
        tone(a, out(), t2, {
          type: "triangle",
          from: 420,
          to: 110,
          dur: 0.32,
          vol: 0.22
        });
      },
      tear(big) {
        if (!ok("tear", 80)) return;
        const t2 = now();
        noiseBurst(a, out(), t2, {
          dur: big ? 0.24 : 0.1,
          vol: big ? 0.28 : 0.13,
          type: "bandpass",
          from: 2600,
          to: 700,
          q: 1.4
        });
        if (big) tone(a, out(), t2, {
          type: "triangle",
          from: 520,
          to: 180,
          dur: 0.24,
          vol: 0.2
        });
      },
      hurt() {
        if (!ok()) return;
        const t2 = now();
        tone(a, out(), t2, {
          type: "triangle",
          from: 700,
          to: 160,
          dur: 0.3,
          vol: 0.36
        });
        kick(a, out(), t2, 0.9);
        noiseBurst(a, out(), t2, {
          dur: 0.12,
          vol: 0.2,
          from: 900
        });
      },
      sprint() {
        if (ok()) noiseBurst(a, out(), now(), {
          dur: 0.2,
          vol: 0.17,
          type: "bandpass",
          from: 700,
          to: 2800,
          q: 1.2
        });
      },
      ready() {
        if (ok()) tone(a, out(), now(), {
          type: "sine",
          from: 1100,
          to: 1500,
          dur: 0.07,
          vol: 0.05
        });
      },
      warn() {
        if (!ok("warn", 250)) return;
        const t2 = now();
        for (const d of [
          0,
          0.14
        ]) tone(a, out(), t2 + d, {
          type: "triangle",
          from: 330,
          to: 290,
          dur: 0.11,
          vol: 0.13
        });
      },
      steal() {
        if (!ok()) return;
        const t2 = now();
        for (const d of [
          0,
          0.12
        ]) tone(a, out(), t2 + d, {
          type: "sawtooth",
          from: 640,
          to: 420,
          dur: 0.1,
          vol: 0.09
        });
      },
      banish() {
        if (!ok("banish", 60)) return;
        const t2 = now();
        notes(3).forEach((m, i) => tone(a, out(), t2 + i * 0.05, {
          type: "sine",
          from: 440 * 2 ** ((m + 12 - 69) / 12),
          dur: 0.2,
          vol: 0.1
        }));
      },
      fever() {
        if (!ok()) return;
        const t2 = now();
        notes(9).forEach((m, i) => marimba(a, out(), t2 + i * 0.045, m, 1.8, a.nodes.delaySend));
        kick(a, out(), t2, 1);
        noiseBurst(a, out(), t2, {
          dur: 0.7,
          vol: 0.18,
          type: "highpass",
          from: 1200,
          to: 7e3
        });
      },
      boss() {
        if (!ok()) return;
        const t2 = now();
        for (const d of [
          0,
          0.42
        ]) {
          tone(a, out(), t2 + d, {
            type: "sawtooth",
            from: 98,
            to: 62,
            dur: 0.5,
            vol: 0.22
          });
          kick(a, out(), t2 + d, 1);
        }
      },
      aim() {
        if (!ok("aim", 200)) return;
        tone(a, out(), now(), {
          type: "triangle",
          from: 180,
          to: 420,
          dur: 0.5,
          vol: 0.16
        });
      },
      go() {
        if (!ok("go", 150)) return;
        noiseBurst(a, out(), now(), {
          dur: 0.35,
          vol: 0.24,
          type: "lowpass",
          from: 1600,
          to: 240
        });
        kick(a, out(), now(), 0.8);
      },
      bossHit() {
        if (!ok()) return;
        const t2 = now();
        kick(a, out(), t2, 1);
        tone(a, out(), t2, {
          type: "square",
          from: 240,
          to: 90,
          dur: 0.24,
          vol: 0.13
        });
        notes(6).forEach((m, i) => marimba(a, out(), t2 + 0.06 + i * 0.05, m + 12, 1.6));
      },
      win() {
        if (!ok()) return;
        const t2 = now();
        notes(8).forEach((m, i) => marimba(a, out(), t2 + i * 0.08, m, 1.9, a.nodes.delaySend));
        notes(3).forEach((m) => tone(a, out(), t2 + 0.66, {
          type: "triangle",
          from: 440 * 2 ** ((m + 12 - 69) / 12),
          dur: 0.8,
          vol: 0.1
        }));
      },
      night() {
        if (!ok()) return;
        const t2 = now();
        notes(4).forEach((m, i) => marimba(a, out(), t2 + i * 0.11, m, 1.2, a.nodes.delaySend));
      },
      pick() {
        if (!ok()) return;
        const t2 = now();
        [
          0,
          2,
          4
        ].forEach((k, i) => marimba(a, out(), t2 + i * 0.06, notes(5)[k] + 12, 1.4));
      },
      low() {
        if (!ok()) return;
        const t2 = now();
        for (const d of [
          0,
          0.2,
          0.4
        ]) tone(a, out(), t2 + d, {
          type: "sine",
          from: 520,
          to: 440,
          dur: 0.14,
          vol: 0.14
        });
      },
      over() {
        if (!ok()) return;
        const t2 = now();
        [
          0,
          1,
          2,
          3
        ].forEach((i) => marimba(a, out(), t2 + i * 0.19, notes(4)[3 - i] - 5, 1.6, a.nodes.delaySend));
      },
      coin() {
        if (ok("coin", 45)) tone(a, out(), now(), {
          type: "sine",
          from: 1500,
          to: 2e3,
          dur: 0.07,
          vol: 0.09
        });
      },
      click() {
        if (ok()) marimba(a, out(), now(), 79, 0.9);
      },
      record() {
        this.win();
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/input/input.js
  var TAP_MOVE = 12;
  var TAP_TIME = 260;
  var STICK = 34;
  var DEAD = 5;
  function pull(anchor, p, reach = STICK) {
    let dx = p.x - anchor.x, dy = p.y - anchor.y;
    const d = Math.hypot(dx, dy);
    if (d > reach) {
      anchor.x = p.x - dx / d * reach;
      anchor.y = p.y - dy / d * reach;
      dx = p.x - anchor.x;
      dy = p.y - anchor.y;
    }
    const l = Math.min(d, reach);
    if (l < DEAD) return {
      x: 0,
      y: 0
    };
    const k = Math.min(1, (l - DEAD) / (reach - DEAD) + 0.25) / l;
    return {
      x: dx * k,
      y: dy * k
    };
  }
  function toPointer(lou, p, unit) {
    const dx = p.x - lou.x, dy = p.y - lou.y, d = Math.hypot(dx, dy);
    if (d < 3.4 * unit) return {
      x: 0,
      y: 0
    };
    const k = Math.min(1, d / (11 * unit)) / d;
    return {
      x: dx * k,
      y: dy * k
    };
  }
  function keyVector(k) {
    const x = (k.right ? 1 : 0) - (k.left ? 1 : 0), y = (k.down ? 1 : 0) - (k.up ? 1 : 0), l = Math.hypot(x, y) || 1;
    return {
      x: x / l,
      y: y / l
    };
  }
  var stickSide = (mode, x, w) => mode === "stickLeft" ? x < w / 2 : mode === "stickRight" ? x >= w / 2 : true;
  var KEYS = {
    ArrowLeft: "left",
    a: "left",
    ArrowRight: "right",
    d: "right",
    ArrowUp: "up",
    w: "up",
    ArrowDown: "down",
    s: "down"
  };
  function createInput(el, cb) {
    const touches = /* @__PURE__ */ new Map(), keys = {};
    let mouse = null, last = "touch";
    const local = (e) => {
      const r = el.getBoundingClientRect();
      return {
        x: e.clientX - r.left,
        y: e.clientY - r.top,
        w: r.width
      };
    };
    el.addEventListener("pointerdown", (e) => {
      cb.onAnyPress?.();
      const p = local(e);
      if (e.pointerType === "mouse") {
        if (e.button === 0) {
          last = "mouse";
          mouse = p;
          cb.onSprint();
        }
        return;
      }
      last = "touch";
      const mode = cb.mode();
      if (!stickSide(mode, p.x, p.w)) {
        cb.onSprint();
        return;
      }
      touches.set(e.pointerId, {
        anchor: {
          x: p.x,
          y: p.y
        },
        p,
        t0: performance.now(),
        far: 0,
        x0: p.x,
        y0: p.y
      });
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
      }
    });
    el.addEventListener("pointermove", (e) => {
      const p = local(e);
      if (e.pointerType === "mouse") {
        last = "mouse";
        mouse = p;
        return;
      }
      const t2 = touches.get(e.pointerId);
      if (!t2) return;
      t2.p = p;
      t2.far = Math.max(t2.far, Math.hypot(p.x - t2.x0, p.y - t2.y0));
    });
    const end = (e) => {
      const t2 = touches.get(e.pointerId);
      if (!t2) return;
      touches.delete(e.pointerId);
      if (e.type === "pointerup" && t2.far < TAP_MOVE && performance.now() - t2.t0 < TAP_TIME) cb.onSprint();
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "mouse" && last === "mouse") mouse = null;
    });
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    window.addEventListener("keydown", (e) => {
      cb.onAnyPress?.();
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === "Escape" || k === "p") {
        if (!e.repeat) cb.onPause();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^(INPUT|SELECT)$/.test(e.target?.tagName || "")) return;
      if (KEYS[k]) {
        keys[KEYS[k]] = true;
        last = "keys";
      } else if (k === " ") {
        if (!e.repeat) cb.onSpace();
      } else if (k === "Enter") {
        if (!e.repeat) cb.onEnter();
      } else if (k === "r") {
        if (!e.repeat) cb.onRestart();
      } else if (k >= "1" && k <= "3") cb.onPick(Number(k) - 1);
      else return;
      e.preventDefault();
    });
    window.addEventListener("keyup", (e) => {
      const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (k) keys[k] = false;
    });
    const reset = () => {
      touches.clear();
      for (const k of Object.keys(keys)) keys[k] = false;
    };
    window.addEventListener("blur", reset);
    return {
      // louAt: Lou on the screen, unit: px per world unit → wanted direction on the screen
      vector(louAt, unit) {
        const kv = keyVector(keys);
        if (kv.x || kv.y) return kv;
        for (const t2 of touches.values()) return pull(t2.anchor, t2.p);
        if (last === "mouse" && mouse) return toPointer(louAt, mouse, unit);
        return {
          x: 0,
          y: 0
        };
      },
      get stick() {
        for (const t2 of touches.values()) return t2.anchor;
        return null;
      },
      get touching() {
        return touches.size > 0;
      },
      get kind() {
        return last;
      },
      reset
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/ui/icons.js
  var S = (body, vb = "0 0 24 24") => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;
  var I = "#04303a";
  var Y = "#ffc21a";
  var R2 = "#ff5470";
  var G = "#19b892";
  var B = "#3a8fe0";
  var V = "#8a5ae0";
  var W = "#ffffff";
  var L = (d, c = "currentColor", w = 2.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  var F = (d, c, s = I) => `<path d="${d}" fill="${c}" stroke="${s}" stroke-width="1.5" stroke-linejoin="round"/>`;
  var HEART = "M12 20.5C5 15.6 3 12 3 8.6 3 5.8 5.1 4 7.4 4 9.4 4 11 5.1 12 6.9 13 5.1 14.6 4 16.6 4 18.9 4 21 5.8 21 8.6c0 3.4-2 7-9 11.9Z";
  var PAW = "M12 12.4c-3 0-5.6 2.7-5.6 5.2 0 1.8 1.3 2.9 2.9 2.9 1 0 1.8-.5 2.7-.5s1.700.5 2.700.5c1.600 0 2.900-1.100 2.900-2.900 0-2.500-2.600-5.200-5.600-5.200Z";
  var toes = (c) => [
    [
      5,
      11.2
    ],
    [
      9,
      6.6
    ],
    [
      15,
      6.6
    ],
    [
      19,
      11.2
    ]
  ].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="2.700" fill="${c}"/>`).join("");
  var LOGO = `<svg class="logo-svg" viewBox="0 0 430 132" role="img" aria-label="LOOPARD">
  <defs><linearGradient id="lg-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b9ffe4"/></linearGradient></defs>
  <g font-family="'Lilita One','Arial Black',sans-serif" font-size="96" stroke="#04222c" stroke-width="16" stroke-linejoin="round" paint-order="stroke" fill="url(#lg-a)">
    <text x="8" y="100" textLength="44" lengthAdjust="spacingAndGlyphs">L</text><text x="204" y="100" textLength="218" lengthAdjust="spacingAndGlyphs">PARD</text></g>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path id="lg-l" d="M128 68C116 40 104 36 92 36 73 36 62 50 62 68s11 32 30 32c12 0 24-4 36-32s24-32 36-32c19 0 30 14 30 32s-11 32-30 32c-12 0-24-4-36-32Z"/>
    <use href="#lg-l" stroke="#04222c" stroke-width="33"/><use href="#lg-l" stroke="#ff9d1c" stroke-width="22"/><use href="#lg-l" stroke="#ffe23d" stroke-width="17"/><use class="logo-run" href="#lg-l" stroke="#fffbe0" stroke-width="6"/></g></svg>`;
  var ICONS = {
    gear: S(`<circle cx="12" cy="12" r="3.200" fill="none" stroke="currentColor" stroke-width="2.600"/>${L("M12 2.800v3M12 18.200v3M2.800 12h3M18.200 12h3M5.500 5.500l2.100 2.100M16.400 16.400l2.100 2.100M18.500 5.500l-2.100 2.100M7.600 16.400l-2.100 2.100")}`),
    heart: S(`<path d="${HEART}" fill="currentColor" stroke="${I}" stroke-width="1.800"/>`),
    paw: S(`<path d="${PAW}" fill="currentColor"/>${toes("currentColor")}`),
    lantern: S(`${L("M8 6.500C8 2.500 16 2.500 16 6.500", "#c98a3a", 2)}<path d="M7.500 8h9c3 4 2.500 8 0 11h-9c-2.500-3-3-7 0-11Z" fill="#ffe98a" stroke="${I}" stroke-width="1.600"/><path d="M12 10c2.500 3 2.500 6 0 7-2.500-1-2.500-4 0-7Z" fill="#ff9d1c"/><path d="M7 6.500h10v2H7zM7 18.500h10v2.300H7z" fill="#7a4a1a" stroke="${I}" stroke-width="1.200"/>`),
    loop: S(L("M5 17C2 12 5 5 11.500 5S21 11 18 16s-10 4-10-1 7-5 9-2")),
    play: S(`<path d="M8 4.800c0-1.200 1.200-1.800 2.200-1.200l10 6.800c.9.600.9 2 0 2.600l-10 7c-1 .700-2.200 0-2.200-1.200Z" fill="currentColor"/>`),
    back: S(L("M14.500 5l-7 7 7 7", "currentColor", 3.2)),
    coin: S(`<circle cx="12" cy="12" r="9.200" fill="${Y}" stroke="${I}" stroke-width="1.800"/><circle cx="12" cy="12" r="6.200" fill="none" stroke="#a86400" stroke-width="1.300"/><g transform="translate(4.800 4.600) scale(.6)"><path d="${PAW}" fill="#a86400"/>${toes("#a86400")}</g>`),
    star: S(F("M12 2.500l2.900 6.200 6.700.8-5 4.600 1.400 6.700L12 17.400l-6 3.400 1.400-6.700-5-4.600 6.700-.8Z", Y)),
    starOff: S(`<path d="M12 2.500l2.900 6.200 6.700.8-5 4.600 1.400 6.700L12 17.400l-6 3.400 1.400-6.700-5-4.600 6.700-.8Z" fill="rgba(4,48,58,.16)"/>`),
    lock: S(`${L("M8 11V8a4 4 0 0 1 8 0v3", "currentColor", 2.4)}<rect x="5" y="10.500" width="14" height="10" rx="3.500" fill="currentColor"/>`),
    check: S(L("M4.500 12.500l5 5 10-11", "currentColor", 3.6)),
    hanger: S(L("M10 7a2.300 2.300 0 1 1 3.200 2.100c-.8.400-1.200.9-1.200 1.900l8.500 5.200c1.300.9.700 2.800-.9 2.800H4.400c-1.600 0-2.200-1.900-.9-2.800L12 11", "currentColor", 2.2)),
    book: S(L("M12 6.500C9.500 4.500 6 4.200 3 5v13.500c3-.8 6.500-.5 9 1.500 2.500-2 6-2.300 9-1.500V5c-3-.8-6.500-.5-9 1.500ZM12 6.500V20", "currentColor", 2.2)),
    tasks: S(L("M3.500 6l1.700 1.700L8.300 4.500M3.500 12.500l1.700 1.700 3.100-3.200M3.500 19l1.700 1.700 3.100-3.200M12 6h8.500M12 12.500h8.500M12 19h8.500", "currentColor", 2.3)),
    trophy: S(L("M7.500 4h9v5.500a4.500 4.500 0 0 1-9 0ZM7.500 6H4c0 3 1.200 4.700 3.800 5M16.500 6H20c0 3-1.200 4.700-3.800 5M12 14v4M8 20.500h8", "currentColor", 2.2)),
    clover: S(`<g fill="currentColor"><circle cx="9" cy="8" r="3.900"/><circle cx="15" cy="8" r="3.900"/><circle cx="9" cy="14" r="3.900"/><circle cx="15" cy="14" r="3.900"/></g>${L("M12.500 13c.5 3 1.500 5.500 4 8", "currentColor", 2.2)}`),
    moon: S(`<path d="M20 14.500A8.500 8.500 0 1 1 10.500 3.500 7 7 0 0 0 20 14.500Z" fill="currentColor"/>`),
    chest: S(`${F("M3 11c0-4 2-6.500 5-6.500h8c3 0 5 2.500 5 6.500v1H3Z", "#ff9d4a")}${F("M3 12h18v7.500H3Z", "#d8702a")}${F("M10 9.500h4v6h-4Z", Y)}`),
    noxa: S(`<path d="M4 4l4.500 3h7L20 4l.5 8c0 5-4 8.500-8.500 8.500S3.500 17 3.500 12Z" fill="currentColor" stroke="${I}" stroke-width="1.300" stroke-linejoin="round"/><path d="M6.500 11.500l4 1.500c-1 1.800-3.500 1.500-4-1.500ZM17.500 11.500l-4 1.500c1 1.800 3.500 1.500 4-1.500Z" fill="#fff35a"/><path d="M11 16h2l-1 1.200Z" fill="${I}"/>`),
    charm: {
      long: S(L("M3 18c4 3 7-1 5-5S9 5 14 5s8 4 6 8-7 3-6 0", Y, 3.2)),
      swift: S(`<g transform="translate(3 1) scale(.95)"><path d="${PAW}" fill="${G}"/>${toes(G)}</g>${L("M1.500 7h3M1 11h2.500M1.500 15h3", I, 2)}`),
      magnet: S(`${L("M6 4v8a6 6 0 0 0 12 0V4", R2, 4.6)}${L("M6 3.500v2M18 3.500v2", W, 4.6)}`),
      heart: S(F(HEART, R2)),
      echo: S(`<circle cx="12" cy="12" r="3" fill="${Y}"/>${L("M12 5.500a6.500 6.500 0 1 0 6.500 6.500", Y, 2.6)}${L("M12 1.800A10.200 10.200 0 1 0 22.200 12", G, 2.2)}`),
      ember: S(F("M12.500 2c.5 4 5.500 6 5.500 11.500A6 6 0 0 1 6 14c0-3 2-4 2.500-7 1.500 1 2 2 2.200 3.200C12 8 12.500 5 12.500 2Z", "#ff8a2a") + F("M12 12c2 2 2.500 3 2.500 4.500a2.500 2.500 0 0 1-5 0C9.500 15 11 14 12 12Z", "#ffe98a", "none")),
      feast: S(F("M4 11h16c0 5-3 8.500-8 8.500S4 16 4 11Z", G) + [
        8,
        12,
        16
      ].map((x) => `<circle cx="${x}" cy="${x === 12 ? 6 : 8}" r="2.300" fill="${Y}" stroke="${I}" stroke-width="1.200"/>`).join("")),
      spring: S(L("M6 20h12M7 16.500l10-2.500M7 13l10-2.500M7 9.500L17 7", B, 2.6) + L("M12 5V2M9.500 4L12 1.500 14.500 4", Y, 2.2)),
      rhythm: S(L("M9 18V6l10-2v11", V, 2.8) + `<circle cx="6.500" cy="18" r="3" fill="${V}"/><circle cx="16.500" cy="15.500" r="3" fill="${V}"/>`),
      armor: S(F("M12 2.500l8 2.500v6.500c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10V5Z", B) + L("M8 13c2-4 6 2 8-2", Y, 2.6)),
      medley: S(`<circle cx="8" cy="8.500" r="4.600" fill="${R2}" stroke="${I}" stroke-width="1.300"/><circle cx="16.200" cy="9" r="4.600" fill="${B}" stroke="${I}" stroke-width="1.300"/><circle cx="12" cy="16" r="4.600" fill="${Y}" stroke="${I}" stroke-width="1.300"/>`),
      lure: S(F("M3 9.500h4l8-5v15l-8-5H3Z", G) + L("M18 9c1.500 2 1.500 4 0 6M20.700 6.500c2.600 3.500 2.600 7.500 0 11", I, 2)),
      gold: S(F("M12 5c4 0 6.500 3.300 6.500 7.500S16 20.500 12 20.500 5.500 16.700 5.500 12.500 8 5 12 5Z", Y) + L("M12 5v15.500M8 3l2 2.500M16 3l-2 2.500", I, 1.6)),
      thornlight: S(F("M12 1.500l2 4.300 4.500-1.600-1.600 4.500 4.600 2-4.600 2 1.600 4.500-4.500-1.600-2 4.600-2-4.600-4.500 1.600 1.600-4.500-4.600-2 4.600-2L5.500 4.200 10 5.800Z", "#b8203c") + `<circle cx="12" cy="10.700" r="3" fill="${Y}"/>`),
      blaze: S(F("M12 1.500c1 4 6.500 5.500 6.500 12A6.500 6.500 0 0 1 5.500 14c0-3.500 2.500-5 3-8 1 .8 1.700 1.700 2 3 1-2 1.500-4 1.500-7.500Z", V) + L("M9 15.500a3 3 0 1 0 3-3", Y, 2.2))
    }
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/ui/hero.js
  var TAU6 = Math.PI * 2;
  var sprites = null;
  function mountHero(canvas, opts) {
    const g = canvas.getContext("2d");
    sprites ||= createSprites();
    let t2 = Math.random() * 2, last = 0, px = 0, py = 0, tx = 0, ty = 0;
    const point = (e) => {
      const r = canvas.getBoundingClientRect();
      if (!r.width) return;
      tx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width * 0.6)));
      ty = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height * 0.4) / (r.height * 0.6)));
    };
    window.addEventListener("pointermove", point);
    function frame(now) {
      if (!canvas.isConnected) {
        window.removeEventListener("pointermove", point);
        return;
      }
      requestAnimationFrame(frame);
      const dt = last ? Math.min(0.05, (now - last) / 1e3) : 0.016;
      last = now;
      t2 += dt;
      px += (tx - px) * dt * 5;
      py += (ty - py) * dt * 5;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (w < 8 || h < 8) return;
      const d = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
        canvas.width = Math.round(w * d);
        canvas.height = Math.round(h * d);
      }
      g.setTransform(d, 0, 0, d, 0, 0);
      g.clearRect(0, 0, w, h);
      paintHero(g, w, h, t2, {
        ...opts(),
        lookX: px || Math.sin(t2 * 0.6) * 0.5,
        lookY: py
      });
    }
    requestAnimationFrame(frame);
  }
  function paintHero(g, w, h, t2, o) {
    sprites ||= createSprites();
    const size = Math.min(h * (o.friends ? 0.9 : 0.96), w * (o.friends ? 0.74 : 0.78)), x = w / 2 - (o.friends ? 0 : size * 0.07), y = h * (o.friends ? 0.49 : 0.5);
    const line = o.line === "rainbow" ? null : o.line;
    const col = (i) => line ? line[i] : i === 2 ? "#fff" : RAINBOW[Math.floor(t2 * 4) % 6];
    if (o.friends) {
      const rx = Math.min(w * 0.47, size * 0.72), ry = rx * 0.25, cy = y + size * 0.42;
      const q = g.createRadialGradient(x, cy, 0, x, cy, rx);
      q.addColorStop(0, col(0) + "aa");
      q.addColorStop(1, col(0) + "00");
      g.save();
      g.translate(0, cy);
      g.scale(1, ry / rx);
      g.translate(0, -cy);
      g.fillStyle = q;
      g.beginPath();
      g.arc(x, cy, rx, 0, TAU6);
      g.fill();
      g.restore();
      const arc = (a0, a1) => drawTrail(g, Array.from({
        length: 41
      }, (_, i) => {
        const a = a0 + (a1 - a0) * i / 40;
        return {
          x: x + Math.cos(a) * rx,
          y: cy + Math.sin(a) * ry
        };
      }), size * 0.02, {
        line: o.line,
        form: o.form,
        time: t2 * 0.4,
        even: true
      });
      arc(Math.PI, TAU6);
      const friend = (kind, fx, fy, k, flip, ph) => {
        sprites.setScale(8);
        const hop = Math.abs(Math.sin(t2 * 3 + ph)) * size * 0.035, sz = size * k;
        const f = kind === "bird" ? [
          0,
          1,
          2,
          1
        ][Math.floor(t2 * 9 + ph) % 4] : 0;
        g.save();
        g.translate(x + fx * size, y + fy * size - hop);
        if (flip) g.scale(-1, 1);
        g.drawImage(sprites.get(kind, f), -sz / 2, -sz / 2, sz, sz);
        g.restore();
      };
      friend("owl", -0.5, 0.17, 0.3, false, 1);
      friend("fox", 0.53, 0.2, 0.32, true, 2);
      friend("bird", -0.46, -0.3 + Math.sin(t2 * 1.3) * 0.03, 0.27, false, 0);
      drawBigLou(g, x, y, size, {
        t: t2,
        ...o,
        line: line || [
          "#ff7ad1",
          "#ffe23d",
          "#ffffff"
        ]
      }, o.look);
      arc(0, Math.PI);
      friend("hare", -0.36, 0.42, 0.28, false, 0.4);
      friend("hare", 0.36, 0.44, 0.25, true, 1.7);
      friend("beetle", 0.5, -0.24 + Math.sin(t2 * 1.7) * 0.04, 0.17, true, 3);
    } else {
      if (o.trail) drawTrail(g, Array.from({
        length: 49
      }, (_, i) => {
        const k = i / 48;
        return {
          x: x + (k - 0.5) * Math.min(w * 0.94, size * 1.7),
          y: y + size * (0.44 + 0.045 * Math.sin(k * 7 + t2))
        };
      }), size * 0.02, {
        line: o.line,
        form: o.form,
        time: t2 * 0.4,
        even: true
      });
      drawBigLou(g, x, y, size, {
        t: t2,
        ...o,
        line: line || [
          "#ff7ad1",
          "#ffe23d",
          "#ffffff"
        ]
      }, o.look);
    }
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/meta/progression.js
  var pad2 = (n) => String(n).padStart(2, "0");
  var dayKey = (d = /* @__PURE__ */ new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  var dayNumber = (key) => Math.round(Date.parse(key + "T12:00:00Z") / 864e5);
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
  var levelNow = (save) => levelOf(save.profile.xp).level;
  var deckOf = (save) => deckForLevel(levelNow(save));
  function addXp(save, xp) {
    const before = levelOf(save.profile.xp);
    save.profile.xp += Math.max(0, Math.round(xp));
    const after = levelOf(save.profile.xp), items = [], charms = [];
    for (let lv = before.level + 1; lv <= after.level; lv++) {
      const id = itemOfLevel(lv);
      if (id && grant(save.items, id)) {
        items.push(id);
        save.seen.wardrobe = false;
      }
      const c = CHARMS.filter((x) => x.lv === lv).map((x) => x.id);
      if (c.length) {
        charms.push(...c);
        save.seen.charms = false;
      }
      save.coins += META.levelCoins;
    }
    return {
      before,
      after,
      items,
      charms
    };
  }
  var starsOf = (save, kind) => META.stars[kind].filter((n) => (save.book[kind]?.n || 0) >= n).length;
  var starTotal = (save) => SPECIES.reduce((a, k) => a + starsOf(save, k), 0);
  function fillBook(save, s) {
    const stars = [], shiny = [], items = [];
    let coins2 = 0;
    for (const kind of SPECIES) {
      const b = save.book[kind], had = starsOf(save, kind);
      b.n += s.bySpecies[kind] || 0;
      for (let k = had; k < starsOf(save, kind); k++) {
        stars.push({
          kind,
          star: k + 1
        });
        coins2 += META.starCoins[k];
      }
      if (s.shiny[kind]) {
        if (!b.shiny) {
          shiny.push(kind);
          coins2 += META.shinyCoins;
        }
        b.shiny += s.shiny[kind];
      }
    }
    const total = starTotal(save);
    for (const i of ITEMS) if (i.stars && total >= i.stars && grant(save.items, i.id)) {
      items.push(i.id);
      save.seen.wardrobe = false;
    }
    if (stars.length || shiny.length) save.seen.book = false;
    save.coins += coins2;
    return {
      stars,
      shiny,
      items,
      coins: coins2
    };
  }
  var TASKS = [
    {
      id: "animals",
      base: 120,
      per: 18,
      coins: 60,
      xp: 50,
      from: 0,
      round: 10
    },
    {
      id: "night",
      base: 3,
      per: 0.6,
      coins: 70,
      xp: 60,
      from: 0,
      max: true
    },
    {
      id: "big",
      base: 5,
      per: 0.25,
      coins: 60,
      xp: 50,
      from: 0,
      max: true
    },
    {
      id: "fever",
      base: 2,
      per: 0.4,
      coins: 60,
      xp: 50,
      from: 3
    },
    {
      id: "runs",
      base: 3,
      per: 0,
      coins: 50,
      xp: 40,
      from: 0
    },
    {
      id: "enemies",
      base: 5,
      per: 1,
      coins: 60,
      xp: 50,
      from: 3
    },
    {
      id: "boss",
      base: 1,
      per: 0.18,
      coins: 80,
      xp: 70,
      from: 4
    },
    {
      id: "pure",
      base: 15,
      per: 2,
      coins: 60,
      xp: 50,
      from: 2
    },
    {
      id: "beetle",
      base: 3,
      per: 0.35,
      coins: 70,
      xp: 60,
      from: 3
    }
  ];
  function ensureTasks(save, today = dayKey()) {
    if (save.tasks.date === today && save.tasks.list.length) return false;
    const rng = createRng(hashSeed("loopard-tasks", today)), best = save.best.night, pool = TASKS.filter((x) => best >= x.from), list = [];
    while (list.length < 3 && pool.length) {
      const x = pool.splice(Math.floor(rng.next() * pool.length), 1)[0], q = x.round || 1;
      list.push({
        id: x.id,
        target: Math.max(1, Math.round((x.base + x.per * best) / q) * q),
        progress: 0,
        coins: x.coins,
        xp: x.xp,
        max: !!x.max,
        done: false
      });
    }
    save.tasks = {
      date: today,
      list
    };
    save.seen.tasks = false;
    return true;
  }
  var countsOf = (r, s) => ({
    animals: s.animals,
    night: r.night,
    big: s.bestLoop,
    fever: s.fevers,
    runs: 1,
    enemies: s.enemies,
    boss: s.bosses,
    pure: s.pure,
    beetle: s.beetles
  });
  function advanceTasks(save, counts) {
    const done = [];
    for (const m of save.tasks.list) {
      if (m.done) continue;
      const v = counts[m.id] || 0;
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
    const s = save.streak;
    if (s.last === today) return null;
    const gap = s.last ? dayNumber(today) - dayNumber(s.last) : 0;
    if (s.last && gap <= 0) return null;
    s.count = gap === 1 ? s.count + 1 : 1;
    s.last = today;
    s.best = Math.max(s.best, s.count);
    const day = (s.count - 1) % 7 + 1, coins2 = META.streak[day - 1];
    save.coins += coins2;
    if (day === 7) save.chest.pending++;
    return {
      day,
      coins: coins2,
      chest: day === 7
    };
  }
  var golds = (s) => WORLDS.filter((_, k) => s.medals[k] === 3).length;
  var shinies = (s) => SPECIES.filter((k) => s.book[k].shiny > 0).length;
  var A = (id, xp, test) => ({
    id,
    xp,
    test
  });
  var ACHIEVEMENTS = [
    A("loop5", 40, (s) => s.stats.bestLoop >= 5),
    A("loop10", 100, (s) => s.stats.bestLoop >= 10),
    A("loop15", 300, (s) => s.stats.bestLoop >= 15),
    A("pure8", 120, (s) => s.stats.bestPure >= 8),
    A("night5", 60, (s) => s.best.night >= 5),
    A("night10", 150, (s) => s.best.night >= 10),
    A("night16", 400, (s) => s.best.night >= 16),
    A("night25", 900, (s) => s.best.night >= 25),
    A("fever1", 40, (s) => s.stats.fevers >= 1),
    A("fever50", 250, (s) => s.stats.fevers >= 50),
    A("boss1", 60, (s) => s.stats.bosses >= 1),
    A("boss4", 250, (s) => s.stats.bossLine >= 4),
    A("boss50", 400, (s) => s.stats.bosses >= 50),
    A("animals1k", 80, (s) => s.stats.animals >= 1e3),
    A("animals10k", 300, (s) => s.stats.animals >= 1e4),
    A("animals50k", 900, (s) => s.stats.animals >= 5e4),
    A("shiny1", 80, (s) => shinies(s) >= 1),
    A("shiny6", 500, (s) => shinies(s) >= 6),
    A("book", 600, (s) => starTotal(s) >= 18),
    A("gold1", 120, (s) => golds(s) >= 1),
    A("gold5", 600, (s) => golds(s) >= 5),
    A("score100k", 250, (s) => s.best.score >= 1e5),
    A("score500k", 900, (s) => s.best.score >= 5e5),
    A("clean3", 120, (s) => s.stats.bestClean >= 3),
    A("streak7", 200, (s) => s.streak.best >= 7),
    A("items25", 300, (s) => s.items.owned.length - Object.keys(DEFAULTS).length >= 25),
    A("rival", 500, (s) => !!s.rival?.beaten?.[2])
  ];
  function checkAchievements(save, today = dayKey()) {
    const got = ACHIEVEMENTS.filter((a) => !save.achievements[a.id] && a.test(save));
    for (const a of got) save.achievements[a.id] = today;
    if (got.length) save.seen.trophies = false;
    return got;
  }
  var chestIn = (save) => META.chestEvery - save.counters.runs % META.chestEvery;
  function openChest(save, rnd = Math.random) {
    if (save.chest.pending <= 0) return null;
    save.chest.pending--;
    const first = save.chest.opened++ === 0;
    const coins2 = META.chest.coins + META.chest.perNight * save.best.night;
    save.coins += coins2;
    const item = first || rnd() < META.chest.item ? chestItem(save.items, rnd) : null;
    if (item) {
      grant(save.items, item);
      save.seen.wardrobe = false;
    }
    return {
      coins: coins2,
      xp: META.chest.xp,
      item,
      level: addXp(save, META.chest.xp)
    };
  }
  var coinsForRun = (r) => Math.round(r.stats.animals * META.coinPerAnimal + r.night * META.coinPerNight * (r.stats.animals ? 1 : 0) + r.stats.bosses * META.coinPerBoss);
  var xpForRun = (r) => Math.round(r.stats.animals * META.xpPerAnimal + r.night * META.xpPerNight * (r.stats.animals ? 1 : 0) + r.stats.bosses * META.xpPerBoss);
  function applyRun(save, r, today = dayKey()) {
    const s = r.stats, coins2 = coinsForRun(r), medals = [], before = levelOf(save.profile.xp);
    save.coins += coins2;
    s.worlds.forEach((hearts, k) => {
      const w = k % WORLDS.length, m = Math.max(1, Math.min(3, hearts));
      if (m > (save.medals[w] || 0)) {
        save.medals[w] = m;
        medals.push({
          world: w,
          medal: m
        });
        save.seen.trophies = false;
      }
    });
    const chest = save.counters.runs % META.chestEvery === 0;
    if (chest) save.chest.pending++;
    const book = fillBook(save, s);
    ensureTasks(save, today);
    const tasks = advanceTasks(save, countsOf(r, s));
    let xp = xpForRun(r) + tasks.reduce((a, m) => a + m.xp, 0);
    const l1 = addXp(save, xp);
    const achievements = checkAchievements(save, today), axp = achievements.reduce((a, x) => a + x.xp, 0);
    const l2 = addXp(save, axp);
    xp += axp;
    return {
      coins: coins2,
      xp,
      medals,
      tasks,
      achievements,
      chest,
      stars: book.stars,
      shiny: book.shiny,
      items: [
        ...book.items,
        ...l1.items,
        ...l2.items
      ],
      charms: [
        ...l1.charms,
        ...l2.charms
      ],
      before,
      after: levelOf(save.profile.xp)
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/ui/paint.js
  function paintItem(canvas, id, size, line = LINE.std) {
    const it = BY_ID[id], d = Math.min(2, window.devicePixelRatio || 1), g = canvas.getContext("2d"), w = size;
    canvas.width = canvas.height = Math.round(size * d);
    canvas.style.width = canvas.style.height = size + "px";
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, w, w);
    g.lineJoin = "round";
    g.lineCap = "round";
    const curve = () => Array.from({
      length: 25
    }, (_, i) => {
      const k = i / 24;
      return {
        x: w * (0.1 + 0.8 * k),
        y: w * (0.5 + 0.24 * Math.sin(k * 6.6))
      };
    });
    if (it.slot === "fur") {
      const s = w * 1.2;
      drawBigLou(g, w / 2, w * 0.54 + s * 0.17, s, {
        t: 1,
        noTail: true
      }, {
        ...STD_LOOK,
        fur: FUR[it.key]
      });
    } else if (it.slot === "vest") {
      const cols = NATIONS[it.key], body = () => {
        g.beginPath();
        g.moveTo(w * 0.3, w * 0.14);
        g.quadraticCurveTo(w * 0.5, w * 0.34, w * 0.7, w * 0.14);
        g.lineTo(w * 0.86, w * 0.3);
        g.quadraticCurveTo(w * 0.76, w * 0.5, w * 0.8, w * 0.86);
        g.lineTo(w * 0.2, w * 0.86);
        g.quadraticCurveTo(w * 0.24, w * 0.5, w * 0.14, w * 0.3);
        g.closePath();
      };
      body();
      g.save();
      g.clip();
      if (cols) {
        g.fillStyle = cols[1];
        g.fillRect(0, 0, w, w);
        const lying = cols[0] === "h";
        paintVest(g, cols, w * 0.14, lying ? w * 0.2 : 0, w * 0.72, lying ? w * 0.66 : w * 0.9);
      } else {
        g.fillStyle = "rgba(4,48,58,.1)";
        g.fillRect(0, 0, w, w);
      }
      g.restore();
      body();
      g.strokeStyle = C.ink;
      g.lineWidth = Math.max(1.5, w * 0.04);
      g.stroke();
    } else if (it.slot === "line" || it.slot === "form") {
      g.fillStyle = "#0b3a48";
      g.beginPath();
      g.arc(w / 2, w / 2, w * 0.48, 0, 7);
      g.fill();
      g.save();
      g.clip();
      drawTrail(g, curve(), w * 0.047, {
        line: it.slot === "line" ? LINE[it.key] : line,
        form: it.slot === "form" ? it.key : "smooth",
        time: 0,
        even: true
      });
      g.restore();
    } else {
      g.fillStyle = "#0b3a48";
      g.beginPath();
      g.arc(w / 2, w / 2, w * 0.48, 0, 7);
      g.fill();
      lantern(g, w / 2, w * 0.24, w * 0.115, {
        lantern: LANTERN[it.key],
        lanternKind: it.key
      }, 1);
    }
  }
  function paintAll(el, line) {
    el.querySelectorAll("canvas[data-item]").forEach((c) => paintItem(c, c.dataset.item, Number(c.dataset.size) || 56, line));
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/ui/meta-screens.js
  var itemName = (id) => t(id);
  var pic = (id, size) => `<canvas data-item="${id}" data-size="${size}"></canvas>`;
  var bar = (k) => `<div class="xpbar"><i style="transform:scaleX(${Math.max(0, Math.min(1, k)).toFixed(3)})"></i></div>`;
  var coins = (n) => `<span class="chip coin-chip">${ICONS.coin}<b>${formatNumber(n)}</b></span>`;
  var MENU = [
    [
      "wardrobe",
      "hanger"
    ],
    [
      "book",
      "book"
    ],
    [
      "tasks",
      "tasks"
    ],
    [
      "trophies",
      "trophy"
    ],
    [
      "charms",
      "clover"
    ]
  ];
  function addMetaScreens(screens, cb) {
    const save = () => cb.save();
    const sheet = (name, title, body, extra = "") => {
      const el = screens.show(`sheet ${name}`, `<div class="leaf panel sheet-panel"><div class="s-head"><h2>${title}</h2>${extra}</div><div class="s-body">${body}</div><button class="btn sun back primary-action">${ICONS.back}<b>${t("back")}</b></button></div>`);
      screens.on(el, ".back", () => screens.back());
      cb.markSeen(name);
      return el;
    };
    const taskRow = (m) => `<div class="task ${m.done ? "done" : ""}"><span>${t("task." + m.id, {
      n: formatNumber(m.target)
    })}</span><div class="t-bar"><i style="transform:scaleX(${m.progress / m.target})"></i><b>${m.done ? "\u2713" : `${formatNumber(m.progress)}/${formatNumber(m.target)}`}</b></div><em>${ICONS.coin}${m.coins}</em></div>`;
    screens.metaBar = (info) => `<div class="meta"><div class="m-top"><span class="chip lv"><b>${t("lvl", {
      n: info.level.level
    })}</b>${bar(info.level.into / info.level.need)}</span>${coins(info.coins)}</div>
    <div class="m-row">${MENU.map(([k, ico]) => `<button class="m-btn" data-go="${k}"><span>${ICONS[ico]}</span><small>${t("menu." + k)}</small>${info.news[k] ? '<i class="dot"></i>' : ""}</button>`).join("")}</div></div>`;
    screens.wardrobe = (slot = "fur", selected = null) => {
      const s = save();
      let sel = selected || s.items.worn[slot];
      const items = ITEMS.filter((i) => i.slot === slot);
      const el = sheet("wardrobe", t("wardrobe.title"), `
      <div class="w-body"><div class="w-prev"><canvas class="hero"></canvas><div class="w-act"></div></div>
      <div class="w-right"><div class="tabs">${SLOTS.map((x) => `<button class="tab ${x === slot ? "on" : ""}" data-slot="${x}">${t("slot." + x)}</button>`).join("")}</div>
      <div class="w-grid">${items.map((it) => `<button class="w-item ${owns(s.items, it.id) ? "" : "locked"}" data-id="${it.id}" style="--r:${RARITY[it.rarity]}">${pic(it.id, 58)}<small>${itemName(it.id)}</small><i class="w-mark"></i></button>`).join("")}</div></div></div>`, coins(s.coins));
      paintAll(el, lookOf(s.items).line);
      screens.hero(el, () => ({
        ...lookOf(s.items, sel),
        trail: true,
        mood: owns(s.items, sel) ? "idle" : "idle"
      }));
      const act = el.querySelector(".w-act");
      function draw() {
        const it = BY_ID[sel], own = owns(s.items, sel), on = s.items.worn[slot] === sel;
        el.querySelectorAll(".w-item").forEach((b) => {
          const i = BY_ID[b.dataset.id], o = owns(s.items, i.id);
          b.classList.toggle("sel", i.id === sel);
          b.classList.toggle("on", s.items.worn[slot] === i.id);
          b.classList.toggle("locked", !o);
          b.querySelector(".w-mark").innerHTML = s.items.worn[slot] === i.id ? ICONS.check : o ? "" : i.price ? ICONS.coin : ICONS.lock;
        });
        el.querySelector(".coin-chip b").textContent = formatNumber(s.coins);
        const way = it.price ? "" : it.level ? t("wear.level", {
          n: it.level
        }) : it.chest ? t("wear.chest") : it.stars ? t("wear.star", {
          n: it.stars
        }) : "";
        act.innerHTML = `<b>${itemName(sel)}</b><small style="--r:${RARITY[it.rarity]}">${t("rarity." + it.rarity)}</small>
        ${on ? `<span class="w-on">${ICONS.check}${t("wear.on")}</span>` : own ? `<button class="btn sun put"><b>${t("wear.put")}</b></button>` : it.price ? `<button class="btn sun buy" ${s.coins < it.price ? "disabled" : ""}>${ICONS.coin}<b>${formatNumber(it.price)}</b></button>${s.coins < it.price ? `<span class="w-need">${t("wear.need", {
          n: formatNumber(it.price - s.coins)
        })}</span>` : ""}` : `<span class="w-need">${ICONS.lock}${way}</span>`}`;
        act.querySelector(".put")?.addEventListener("click", () => {
          cb.onWear(sel);
          draw();
        });
        act.querySelector(".buy")?.addEventListener("click", () => {
          if (cb.onBuy(sel)) draw();
        });
      }
      screens.on(el, ".w-item", (b) => {
        sel = b.dataset.id;
        if (owns(s.items, sel)) cb.onWear(sel);
        draw();
      });
      screens.on(el, ".tab", (b) => screens.wardrobe(b.dataset.slot));
      draw();
    };
    screens.book = () => {
      const s = save();
      const el = sheet("book", t("book.title"), `<div class="b-grid">${SPECIES.map((k) => {
        const b = s.book[k], st = starsOf(s, k), next = META.stars[k][st], known = b.n > 0;
        return `<div class="b-card ${known ? "" : "unknown"} ${b.shiny ? "shiny" : ""}" style="--c:${ANIMAL_COLORS[k][1]}"><div class="b-pic" data-kind="${k}"></div><div class="b-txt"><b>${known ? t("animal." + k) : "???"}</b>
        <div class="b-stars">${[
          0,
          1,
          2
        ].map((i) => i < st ? ICONS.star : ICONS.starOff).join("")}</div>
        <small>${known ? t("book.caught", {
          n: formatNumber(b.n)
        }) + " \xB7 " + (next ? t("book.next", {
          n: formatNumber(next)
        }) : t("book.full")) : t("book.unknown", {
          n: ANIMALS[k].from
        })}</small>
        <small class="b-shiny">${b.shiny ? t("book.shiny", {
          n: b.shiny
        }) : t("book.noShiny")}</small></div></div>`;
      }).join("")}</div>`, `<span class="chip">${ICONS.star}<b>${starTotal(s)}/18</b></span>`);
      el.querySelectorAll(".b-pic").forEach((p) => p.appendChild(portrait(p.dataset.kind, 74)));
    };
    screens.tasks = () => {
      cb.ensureTasks();
      const s = save(), day = s.streak.count ? (s.streak.count - 1) % 7 + 1 : 0;
      const el = sheet("tasks", t("tasks.title"), `${s.chest.pending ? chestLine(s) : ""}<div class="task-list">${s.tasks.list.map(taskRow).join("")}</div><p class="note">${t("tasks.new")}</p>
      <h3>${t("streak.title")}</h3><div class="streak">${META.streak.map((c, i) => `<div class="${i < day ? "on" : ""}"><small>${i + 1}</small>${i === 6 ? ICONS.chest : ICONS.coin}<b>${c}</b></div>`).join("")}</div>
      ${s.chest.pending ? "" : chestLine(s)}`, coins(s.coins));
      screens.on(el, ".chest-btn", () => cb.onChest(() => {
        screens.tasks();
      }));
    };
    const chestLine = (s) => s.chest.pending ? `<button class="btn chest-btn">${ICONS.chest}<b>${t("chest.open")}</b></button>` : `<div class="chest-in">${ICONS.chest}<span>${t("chest.next", {
      n: chestIn(s)
    })}</span></div>`;
    screens.trophies = () => {
      const s = save();
      sheet("trophies", t("trophies.title"), `<div class="medals">${WORLDS.map((w, k) => {
        const m = s.medals[k] || 0;
        return `<div class="medal m${m}" style="--m:${MEDAL_COLORS[m]}"><i>${m ? ICONS.paw : ""}</i><b>${t("world." + w)}</b><small>${t("medal." + m)}</small></div>`;
      }).join("")}</div><p class="note">${t("medal.hint")}</p>
      <div class="achs">${ACHIEVEMENTS.map((a) => `<div class="ach ${s.achievements[a.id] ? "got" : ""}">${s.achievements[a.id] ? ICONS.star : ICONS.starOff}<span>${t("ach." + a.id)}</span><small>${s.achievements[a.id] ? "\u2713" : t("xp", {
        n: a.xp
      })}</small></div>`).join("")}</div>`, `<span class="chip">${ICONS.trophy}<b>${Object.keys(s.achievements).length}/${ACHIEVEMENTS.length}</b></span>`);
    };
    screens.charmBook = () => {
      const lv = levelOf(save().profile.xp).level;
      sheet("charms-book", t("charms.title"), `<p class="note">${t("charms.note")}</p><div class="c-grid">${CHARMS.map((c) => {
        const ok = c.lv <= lv;
        return `<div class="c-card ${ok ? "" : "locked"}"><span>${ok ? ICONS.charm[c.id] : ICONS.lock}</span><div><b>${t(`charm.${c.id}.name`)}</b><small>${ok ? t(`charm.${c.id}.text`) : t("charms.locked", {
          n: c.lv
        })}</small></div></div>`;
      }).join("")}</div>`, `<span class="chip">${ICONS.clover}<b>${t("charms.count", {
        n: CHARMS.filter((c) => c.lv <= lv).length,
        m: CHARMS.length
      })}</b></span>`);
      cb.markSeen("charms");
    };
    screens.chest = (r, then) => {
      const el = document.createElement("div");
      el.className = "chest-pop";
      el.innerHTML = `<h2>${t("chest.title")}</h2><div class="c-box">${ICONS.chest}<i></i></div><div class="c-got"><span class="chip">${ICONS.coin}<b>+${formatNumber(r.coins)}</b></span><span class="chip"><b>${t("xp", {
        n: r.xp
      })}</b></span>${r.item ? `<div class="c-item" style="--r:${RARITY[BY_ID[r.item].rarity]}">${pic(r.item, 84)}<b>${itemName(r.item)}</b><small>${t("rarity." + BY_ID[r.item].rarity)}</small></div>` : ""}</div><button class="btn sun ok"><b>${t("chest.take")}</b></button>`;
      el.addEventListener("pointerdown", (e) => e.stopPropagation());
      el.querySelector(".ok").addEventListener("click", () => {
        el.remove();
        then?.();
      });
      screens.host.appendChild(el);
      paintAll(el, lookOf(save().items).line);
    };
    screens.rewardBlock = (r) => {
      const s = save();
      const news = [
        ...r.charms.map((id) => `<div class="n-chip"><span class="n-ico">${ICONS.charm[id]}</span><span><small>${t("new.charm")}</small><b>${t(`charm.${id}.name`)}</b></span></div>`),
        ...r.items.map((id) => `<div class="n-chip">${pic(id, 34)}<span><small>${t("new.item")}</small><b>${itemName(id)}</b></span></div>`),
        ...r.medals.map((m) => `<div class="n-chip"><i class="n-medal" style="--m:${MEDAL_COLORS[m.medal]}">${ICONS.paw}</i><span><small>${t("world." + WORLDS[m.world])}</small><b>${t("medal." + m.medal)}</b></span></div>`),
        ...r.stars.map((x) => `<div class="n-chip"><span class="n-ico">${ICONS.star}</span><span><small>${t("new.star")}</small><b>${t("animal." + x.kind)}</b></span></div>`),
        ...r.achievements.map((a) => `<div class="n-chip"><span class="n-ico gold">${ICONS.trophy}</span><span><small>${t("new.ach")}</small><b>${t("ach." + a.id)}</b></span></div>`),
        ...r.tasks.map((m) => `<div class="n-chip"><span class="n-ico ok">${ICONS.check}</span><span><small>${t("tasks.done")}</small><b>${t("task." + m.id, {
          n: formatNumber(m.target)
        })}</b></span></div>`)
      ];
      return `<div class="rewards"><div class="r-row"><span class="r-coins">${ICONS.coin}<b>+0</b></span><span class="r-lv">${t("lvl", {
        n: r.before.level
      })}</span>${bar(r.before.into / r.before.need)}<small>${t("xp", {
        n: r.xp
      })}</small></div>${news.length ? `<div class="news">${news.join("")}</div>` : ""}${chestLine(s)}</div>`;
    };
    screens.animateRewards = (el, r) => {
      paintAll(el, lookOf(save().items).line);
      const c = el.querySelector(".r-coins b"), lv = el.querySelector(".r-lv"), fill = el.querySelector(".r-row .xpbar i");
      let level = r.before.level, k = r.before.into / r.before.need, n = 0;
      const end = r.after.into / r.after.need;
      const step = () => {
        if (!c.isConnected) return;
        n = Math.min(1, n + 0.05);
        if (!c.dataset.done) c.textContent = "+" + formatNumber(Math.round(r.coins * n));
        k = Math.min(level < r.after.level ? 1 : end, k + 0.035);
        if (k >= 1 && level < r.after.level) {
          level++;
          k = 0;
          lv.textContent = t("lvl", {
            n: level
          });
          lv.classList.remove("up");
          void lv.offsetWidth;
          lv.classList.add("up");
          cb.onLevelUp?.();
        }
        fill.style.transform = `scaleX(${k.toFixed(3)})`;
        if (n < 1) cb.onCoin?.();
        if (n < 1 || level < r.after.level || k < end) setTimeout(step, 33);
      };
      setTimeout(step, 700);
      screens.on(el, ".chest-btn", (b) => cb.onChest(() => {
        if (!save().chest.pending) b.outerHTML = chestLine(save());
      }));
    };
    return screens;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/ui/screens.js
  var ring = (label, cls = "") => `<button class="ring primary-action ${cls}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="r0" cx="60" cy="60" r="50"/><circle class="r1" cx="60" cy="60" r="50"/><circle class="r2" cx="60" cy="60" r="50"/></svg><b>${label}</b></button>`;
  function createScreens(app, cb) {
    const host = app.querySelector(".screens");
    let current2 = null, backTo = null;
    function show(name, html, cls = "") {
      host.innerHTML = "";
      const el = document.createElement("section");
      el.className = `screen ${name} ${cls}`;
      el.innerHTML = html;
      host.appendChild(el);
      current2 = name.split(" ").pop();
      el.addEventListener("pointerdown", (e) => e.stopPropagation());
      el.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (b && !b.disabled) cb.onClick?.();
      });
      return el;
    }
    const on = (el, sel, fn) => el.querySelectorAll(sel).forEach((b) => b.addEventListener("click", (e) => fn(b, e)));
    const hero = (el, opts) => {
      const c = el.querySelector(".hero");
      if (c) mountHero(c, () => ({
        ...cb.heroLook(),
        light: 1,
        ...typeof opts === "function" ? opts() : opts
      }));
    };
    const screens = {
      show,
      on,
      hero,
      host,
      get current() {
        return current2;
      },
      hide() {
        host.innerHTML = "";
        current2 = null;
      },
      primary() {
        return host.querySelector(".chest-pop .ok") || host.querySelector(".primary-action");
      },
      back() {
        const f = backTo;
        backTo = null;
        (f || cb.onMenu)();
      },
      setBack(f) {
        backTo = f;
      },
      // info: { best, night, keys, meta, rival, daily }
      title(info) {
        const el = show("title", `
        <button class="round gear" aria-label="${t("set.title")}">${ICONS.gear}</button>
        <div class="t-logo">${LOGO}</div>
        <canvas class="hero"></canvas>
        <div class="t-info">
          <div class="t-best">${info.best > 0 ? `<b>${t("title.best", {
          n: formatNumber(info.best)
        })}</b><span>${t("title.night", {
          n: info.night
        })}</span>` : `<b>${t("title.first")}</b>`}</div>
          ${info.rival ? `<div class="t-rival" style="--c:${RIVAL[info.rival.id]}">${ICONS.noxa}<span>${t("title.rival", {
          name: info.rival.name,
          n: formatNumber(info.rival.score)
        })}</span></div>` : ""}
        </div>
        <div class="t-play">${ring(t("title.play"), "play")}
          ${info.daily ? `<button class="leaf-btn daily">${ICONS.moon}<span><b>${t("title.daily")}</b><small>${info.daily.best > 0 ? t("title.dailyBest", {
          n: formatNumber(info.daily.best)
        }) : t("title.dailyNew")}</small></span>${info.daily.best > 0 ? "" : '<i class="dot"></i>'}</button>` : ""}
        </div>
        ${info.meta ? screens.metaBar(info.meta) : ""}
        ${info.keys ? `<div class="keys">${t("title.keys")}</div>` : ""}`);
        hero(el, {
          friends: true
        });
        on(el, ".play", () => cb.onPlay());
        on(el, ".daily", () => cb.onDaily());
        on(el, "[data-go]", (b) => {
          backTo = null;
          if (b.dataset.go === "charms") screens.charmBook();
          else screens[b.dataset.go]();
        });
        on(el, ".gear", () => {
          backTo = null;
          screens.settings();
        });
      },
      pause() {
        const el = show("pause", `
        <div class="leaf panel">
          <h2>${t("pause.title")}</h2>
          <button class="btn sun resume primary-action">${ICONS.play}<b>${t("pause.resume")}</b></button>
          <button class="btn restart">${ICONS.loop}<b>${t("pause.restart")}</b></button>
          <button class="btn settings-open">${ICONS.gear}<b>${t("pause.settings")}</b></button>
          <button class="btn menu">${ICONS.back}<b>${t("pause.menu")}</b></button>
        </div>`);
        on(el, ".resume", () => cb.onResume());
        on(el, ".restart", () => cb.onRestart());
        on(el, ".menu", () => cb.onMenu());
        on(el, ".settings-open", () => {
          backTo = () => screens.pause();
          screens.settings();
        });
      },
      settings() {
        const s = cb.getSettings();
        const row = (label, body, note = "") => `<div class="set-row"><span>${t(label)}${note}</span>${body}</div>`;
        const toggle = (key, label) => row(label, `<button class="toggle ${s[key] ? "on" : ""}" data-key="${key}" aria-pressed="${!!s[key]}"><i></i><em>${t(s[key] ? "on" : "off")}</em></button>`);
        const choice = (key, label, values, lab, note) => row(label, `<div class="choices">${values.map((v) => `<button class="choice ${s[key] === v ? "on" : ""}" data-key="${key}" data-value="${v}">${lab(v)}</button>`).join("")}</div>`, note);
        const el = show("settings", `
        <div class="leaf panel wide">
          <h2>${t("set.title")}</h2>
          <div class="list">
            ${row("set.music", `<input type="range" min="0" max="1" step="0.05" value="${s.music}" data-key="music" aria-label="${t("set.music")}">`)}
            ${row("set.sfx", `<input type="range" min="0" max="1" step="0.05" value="${s.sfx}" data-key="sfx" aria-label="${t("set.sfx")}">`)}
            ${choice("controls", "set.controls", [
          "anywhere",
          "stickLeft",
          "stickRight"
        ], (v) => t("set.ctl." + v), `<small class="ctl-note">${t("set.ctlNote." + s.controls)}</small>`)}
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
          <button class="btn sun back primary-action">${ICONS.back}<b>${t("back")}</b></button>
        </div>`);
        el.querySelectorAll("input[type=range]").forEach((r) => r.addEventListener("input", () => cb.onSetting(r.dataset.key, Number(r.value))));
        on(el, ".toggle", (b) => {
          const v = !cb.getSettings()[b.dataset.key];
          cb.onSetting(b.dataset.key, v);
          b.classList.toggle("on", v);
          b.setAttribute("aria-pressed", v);
          b.querySelector("em").textContent = t(v ? "on" : "off");
        });
        on(el, ".choice", (b) => {
          cb.onSetting(b.dataset.key, b.dataset.value);
          if (b.dataset.key === "lang") {
            screens.settings();
            return;
          }
          el.querySelectorAll(`.choice[data-key="${b.dataset.key}"]`).forEach((x) => x.classList.toggle("on", x === b));
          if (b.dataset.key === "controls") el.querySelector(".ctl-note").textContent = t("set.ctlNote." + b.dataset.value);
        });
        on(el, ".back", () => screens.back());
      },
      // offer: charm ids, levels: id → how often already taken
      charms(offer, levels, night) {
        const el = show("charms", `
        <h2 class="glow">${t("banner.clear")}</h2><p class="sub">${t("charm.title")}</p>
        <div class="charm-row">${offer.map((id, i) => `
          <button class="leaf charm" data-i="${i}" style="--d:${i * 0.07}s"><span class="ico">${ICONS.charm[id]}</span><span class="txt"><b>${t(`charm.${id}.name`)}</b><small>${t(`charm.${id}.text`)}</small></span>${levels[id] && id !== "heart" ? `<em>${t("charm.level", {
          n: levels[id] + 1
        })}</em>` : ""}<kbd>${i + 1}</kbd></button>`).join("")}
        </div>`);
        el.dataset.night = night;
        on(el, ".charm", (b) => cb.onCharm(Number(b.dataset.i)));
      },
      // r: { score, night, best, newBest, animals, bestLoop, combo, by, tip, daily, rival, rewards, canDouble }
      over(r) {
        const rv = r.rival;
        const rivalLine = !rv ? "" : rv.beaten ? `<div class="o-rival win" style="--c:${RIVAL[rv.id]}">${ICONS.noxa}<b>${t("over.rivalWin", {
          name: rv.name
        })}</b>${rv.coins ? `<em>+${formatNumber(rv.coins)}${ICONS.coin}</em>` : ""}</div>${rv.next ? `<div class="o-rival" style="--c:${RIVAL[rv.next.id]}">${ICONS.noxa}<span>${t("over.rivalNext", {
          name: rv.next.name,
          n: formatNumber(rv.next.score)
        })}</span></div>` : ""}` : `<div class="o-rival" style="--c:${RIVAL[rv.id]}">${ICONS.noxa}<span>${t("over.rivalMiss", {
          name: rv.name,
          n: formatNumber(rv.missing)
        })}</span></div>`;
        const record = r.daily ? r.newBest ? `<span class="rec">${t("over.dailyRecord")}</span>` : t("over.dailyBest", {
          n: formatNumber(r.best)
        }) : r.newBest ? `<span class="rec">${t("over.record")}</span>` : t("over.best", {
          n: formatNumber(r.best)
        });
        const el = show("over", `
        <div class="o-left"><canvas class="hero small"></canvas><div class="o-by">${t("by." + r.by)}</div>
          ${r.tip ? `<div class="o-tip">${t(r.tip)}</div>` : ""}</div>
        <div class="leaf panel o-card"><div class="o-a">
          <h2>${r.daily ? t("title.daily") : t("over.title")}</h2>
          <div class="o-score"><b class="count">0</b><small>${t("over.points")}</small></div>
          <div class="o-record">${record}</div>
          ${rivalLine}</div><div class="o-b">
          <div class="o-stats"><div><b>${r.night}</b><small>${t("over.night")}</small></div><div><b>${formatNumber(r.animals)}</b><small>${t("over.animals")}</small></div><div><b>${r.bestLoop}</b><small>${t("over.bestLoop")}</small></div><div><b>\xD7${r.combo}</b><small>${t("over.combo")}</small></div></div>
          ${r.rewards ? screens.rewardBlock(r.rewards) : ""}
          ${r.canDouble ? `<button class="btn ad double">${ICONS.play}<b>${t("over.double")}</b><em>${t("ad.label")}</em></button>` : ""}
          ${r.daily ? `<div class="o-note">${t("over.dailyNote")}</div>` : ""}
        </div></div>
        <div class="o-actions">${ring(t("over.again"), "again")}<button class="btn menu">${ICONS.back}<b>${t("over.menu")}</b></button></div>`, r.newBest || rv?.beaten ? "win" : "");
        hero(el, {
          mood: r.newBest || rv?.beaten ? "cheer" : "sad",
          light: r.newBest ? 1 : 0.15
        });
        on(el, ".again", () => cb.onAgain());
        on(el, ".menu", () => cb.onMenu());
        if (r.rewards) screens.animateRewards(el, r.rewards);
        on(el, ".double", async (b) => {
          b.disabled = true;
          const res = await cb.onDouble();
          if (current2 !== "over") return;
          if (res && res.earned) {
            b.outerHTML = `<div class="ad-done">${ICONS.coin}<b>${t("over.doubled")}</b></div>`;
            const c2 = el.querySelector(".r-coins b");
            if (c2) {
              c2.dataset.done = "1";
              c2.textContent = "+" + formatNumber(res.coins);
            }
          } else b.querySelector("b").textContent = t("ad.none");
        });
        const c = el.querySelector(".count"), t0 = performance.now();
        const step = () => {
          if (current2 !== "over" || !c.isConnected) return;
          const u = Math.min(1, (performance.now() - t0) / 900);
          c.textContent = formatNumber(Math.round(r.score * (1 - (1 - u) ** 3)));
          if (u < 1) setTimeout(step, 30);
          else if (r.newBest) cb.onRecord?.();
        };
        step();
      },
      // the lantern is out: one more light?
      revive(sec) {
        const el = show("revive", `<canvas class="hero small"></canvas><div class="leaf panel"><h2>${t("revive.title")}</h2><p>${t("revive.text")}</p>
        <div class="v-time"><i style="animation-duration:${sec}s"></i></div>
        <button class="btn sun yes primary-action">${ICONS.play}<b>${t("revive.yes")}</b><em>${t("ad.label")}</em></button><button class="btn no"><b>${t("revive.no")}</b></button></div>`);
        hero(el, {
          mood: "sad",
          light: 0.15
        });
        on(el, ".yes", () => cb.onRevive());
        on(el, ".no", () => cb.onNoRevive());
      },
      message(text) {
        show("message", `<div class="leaf panel"><p>${text}</p></div>`);
      }
    };
    return addMetaScreens(screens, cb);
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/ui/hud.js
  function createHud(app, cb) {
    const el = document.createElement("div");
    el.className = "hud";
    el.hidden = true;
    el.innerHTML = `
    <div class="h-left"><button class="round pause-btn"><i></i><i></i></button><div class="hearts">${ICONS.heart.repeat(3)}</div></div>
    <div class="h-mid"><div class="night"></div><div class="goal"><span class="paw">${ICONS.paw}</span><div class="gbar"><i></i></div><b></b></div></div>
    <div class="h-right"><b class="score">0</b><div class="chase"></div></div>
    <div class="light"><span class="lan">${ICONS.lantern}</span><div class="lbar"><i></i><u></u></div></div>`;
    app.appendChild(el);
    const add = (cls) => {
      const d = document.createElement("div");
      d.className = cls;
      app.appendChild(d);
      return d;
    };
    const banner = add("banner"), hint = add("hint"), toast = add("toast"), stick = add("stick");
    stick.innerHTML = "<i></i>";
    stick.hidden = true;
    const $ = (s) => el.querySelector(s);
    const pauseBtn = $(".pause-btn"), hearts = [
      ...el.querySelectorAll(".hearts svg")
    ], light = $(".light"), lbar = $(".lbar i"), score = $(".score"), goal = $(".goal b"), gbar = $(".gbar i"), night = $(".night"), chase = $(".chase");
    pauseBtn.setAttribute("aria-label", t("pause"));
    pauseBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
    pauseBtn.addEventListener("click", () => cb.onPause());
    let was = {}, bannerT = 0, hintT = 0, toastT = 0, shown = 0;
    const pop = (e, cls) => {
      e.classList.remove(cls);
      void e.offsetWidth;
      e.classList.add(cls);
    };
    return {
      el,
      show(v) {
        el.hidden = !v;
        if (!v) {
          banner.className = "banner";
          hint.classList.remove("on");
          stick.hidden = true;
        }
      },
      layout(view) {
        el.classList.toggle("side", view.side);
        el.style.setProperty("--bar", view.bar + "px");
        el.style.setProperty("--sidew", Math.max(96, view.ox - 8) + "px");
        app.style.setProperty("--fieldy", view.oy + "px");
      },
      reset() {
        was = {};
        shown = 0;
        chase.innerHTML = "";
        hint.classList.remove("on");
      },
      set(run, dt = 0) {
        if (run.hearts !== was.hearts) {
          hearts.forEach((h, i) => h.classList.toggle("off", i >= run.hearts));
          if (run.hearts < was.hearts) pop($(".hearts"), "hit");
          was.hearts = run.hearts;
        }
        const n = run.phase === "boss" ? "boss" + run.boss?.kind : run.night;
        if (n !== was.night) {
          was.night = n;
          night.textContent = run.phase === "boss" && run.boss ? t("boss." + run.boss.kind) : t("hud.night", {
            n: run.night
          });
          el.classList.toggle("is-boss", run.phase === "boss");
        }
        const g = run.phase === "boss" ? run.boss ? `${run.boss.hpMax - run.boss.hp}/${run.boss.hpMax}` : "\u2713" : `${Math.min(run.caught, run.goal)}/${run.goal}`;
        if (g !== was.goal) {
          was.goal = g;
          goal.textContent = g;
          const k = run.phase === "boss" ? run.boss ? 1 - run.boss.hp / run.boss.hpMax : 1 : run.caught / run.goal;
          gbar.style.transform = `scaleX(${Math.min(1, k)})`;
          pop($(".goal"), "bump");
        }
        if (shown !== run.score) {
          const d = run.score - shown;
          shown = dt && Math.abs(d) > 1 ? shown + d * Math.min(1, dt * 9) : run.score;
          if (Math.abs(run.score - shown) < 1) shown = run.score;
          const s = formatNumber(shown);
          if (s !== was.score) {
            was.score = s;
            score.textContent = s;
          }
        }
        const l = Math.round(run.light * 2) / 200;
        if (l !== was.light) {
          was.light = l;
          lbar.style.transform = `scaleX(${l})`;
          light.classList.toggle("low", l < 0.28);
        }
      },
      gain() {
        pop(light, "gain");
      },
      // small line under the points: who is next (rival or own record)
      chase(html) {
        if (was.chase !== html) {
          was.chase = html;
          chase.innerHTML = html;
        }
      },
      banner(text, kind = "", sub = "") {
        clearTimeout(bannerT);
        banner.innerHTML = `<b></b>${sub ? "<small></small>" : ""}`;
        banner.querySelector("b").textContent = text;
        if (sub) banner.querySelector("small").textContent = sub;
        banner.className = "banner";
        void banner.offsetWidth;
        banner.className = `banner on ${kind}`;
        bannerT = setTimeout(() => {
          banner.className = "banner";
        }, 1700);
      },
      quiet() {
        clearTimeout(bannerT);
        banner.className = "banner";
        hint.classList.remove("on");
      },
      hint(text) {
        clearTimeout(hintT);
        hint.textContent = text;
        hint.classList.add("on");
        hintT = setTimeout(() => hint.classList.remove("on"), 3e3);
      },
      toast(text) {
        clearTimeout(toastT);
        toast.textContent = text;
        toast.classList.add("on");
        toastT = setTimeout(() => toast.classList.remove("on"), 2400);
      },
      stick(p, v) {
        if (!p) {
          stick.hidden = true;
          return;
        }
        stick.hidden = false;
        stick.style.transform = `translate(${p.x}px,${p.y}px)`;
        stick.firstChild.style.transform = `translate(${v.x * 30}px,${v.y * 30}px)`;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/core/sim.js
  var TAU7 = Math.PI * 2;
  var clamp2 = (v, a, b) => Math.max(a, Math.min(b, v));
  var dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function createRun(opts = {}) {
    const seed = (opts.seed ?? 1) >>> 0;
    const what = createRng(hashSeed(seed, "what"));
    const where = createRng(hashSeed(seed, "where"));
    const move = createRng(hashSeed(seed, "move"));
    const offerRng = createRng(hashSeed(seed, "offer"));
    const shinyRng = createRng(hashSeed(seed, "shiny"));
    const deck = opts.deck || startDeck();
    const twist = opts.twist || "";
    const tutorial = !!opts.tutorial;
    let nextId = 1;
    const lou = {
      x: 50,
      y: 98,
      vx: 0,
      vy: 0,
      inv: 0,
      sprintT: 0,
      cool: 0,
      speed: 0
    };
    const run = {
      seed,
      tutorial,
      twist,
      t: 0,
      phase: "night",
      phaseT: 0,
      night: 0,
      world: "jungle",
      lou,
      trail: [],
      hearts: LOU.hearts,
      light: LIGHT.max,
      score: 0,
      combo: 0,
      comboT: 0,
      fever: 0,
      armor: 0,
      goal: 0,
      caught: 0,
      animals: [],
      enemies: [],
      boss: null,
      echoes: [],
      charms: {},
      offer: null,
      events: [],
      revived: false,
      overBy: "",
      stats: {
        loops: 0,
        animals: 0,
        bestLoop: 0,
        bestPure: 0,
        bestCombo: 0,
        fevers: 0,
        tears: 0,
        nibbles: 0,
        hurts: 0,
        bosses: 0,
        enemies: 0,
        charms: 0,
        bySpecies: {},
        shiny: {},
        mixed: 0,
        pure: 0,
        snapped: 0,
        cleanNights: 0,
        worlds: [],
        beetles: 0
      },
      step,
      chooseCharm,
      revive,
      maxTrail,
      snapNow,
      sprintCool,
      lightSinkNow,
      loopPoints,
      speedNow
    };
    let spawnT = 0, beetleT = BEETLE.every * 0.6, crowT = 9, enemyWait = [], bossT = 0, nightHurt = false, lowSaid = false, bossDue = false;
    const lv = (id) => run.charms[id] || 0;
    const emit = (type, data = {}) => run.events.push({
      type,
      ...data
    });
    function maxTrail() {
      return TRAIL.length * (1 + CHARM.long * lv("long"));
    }
    function speedNow() {
      return LOU.speed * (1 + CHARM.swift * lv("swift"));
    }
    function sprintCool() {
      return LOU.sprint.cool * Math.pow(CHARM.spring, lv("spring"));
    }
    function snapNow() {
      const s = TRAIL.snap;
      const k = Math.min(1, (run.night - 1) / s.nights);
      const v = s.start + (s.end - s.start) * k;
      return tutorial && run.night === 1 ? Math.max(v, TUTORIAL.snap) : v;
    }
    function lightSinkNow() {
      let v = lightSink(run.night) * Math.pow(CHARM.ember, lv("ember"));
      if (run.phase === "boss") v *= LIGHT.boss;
      if (twist === "dark") v *= 1.12;
      return v;
    }
    function startNight() {
      run.night++;
      const w = worldOf(run.night);
      const changed = w !== run.world || run.night === 1;
      run.world = w;
      run.phase = "night";
      run.phaseT = 0;
      run.goal = goalOf(run.night);
      run.caught = 0;
      run.armor = lv("armor");
      nightHurt = false;
      bossDue = isBossNight(run.night);
      spawnT = 0;
      enemyWait = [];
      const plan = enemyPlan(run.night);
      let at = run.night === 2 ? 5 : 2.5;
      for (const kind of [
        "thorn",
        "biter",
        "mine"
      ]) {
        const n = plan[kind] + (twist === "thorns" && kind === "thorn" ? 1 : 0);
        for (let i = 0; i < n; i++) {
          enemyWait.push({
            kind,
            t: at
          });
          at += 2.2;
        }
      }
      crowT = 7 + what.next() * 4;
      emit("night", {
        night: run.night,
        world: w,
        changed,
        goal: run.goal,
        boss: bossDue
      });
    }
    function endNight() {
      for (const e of run.enemies) emit("banish", {
        x: e.x,
        y: e.y,
        kind: e.kind,
        calm: true
      });
      run.enemies.forEach(letGo);
      run.enemies.length = 0;
      enemyWait = [];
      if (!nightHurt) run.stats.cleanNights++;
      run.light = Math.min(LIGHT.max, run.light + LIGHT.night);
      run.score += SCORE.night * run.night;
      emit("nightClear", {
        night: run.night
      });
      makeOffer();
      run.phase = "choice";
      run.phaseT = 0;
    }
    function makeOffer() {
      const pool = CHARMS.filter((c) => deck.includes(c.id) && lv(c.id) < c.max && (c.id !== "heart" || run.hearts < LOU.maxHearts));
      const out = [];
      const core = pool.filter((c) => c.core);
      if (core.length) out.push(offerRng.pick(core));
      const heart = pool.find((c) => c.id === "heart");
      if (heart && run.hearts === 1 && offerRng.chance(0.6)) out.push(heart);
      while (out.length < 3) {
        const rest = pool.filter((c) => !out.includes(c));
        if (!rest.length) break;
        out.push(offerRng.pick(rest));
      }
      run.offer = out.map((c) => c.id).sort(() => offerRng.next() - 0.5);
    }
    function chooseCharm(i) {
      if (run.phase !== "choice" || !run.offer) return false;
      const id = run.offer[i];
      if (!id) return false;
      run.charms[id] = lv(id) + 1;
      if (id === "heart") run.hearts = Math.min(LOU.maxHearts, run.hearts + 1);
      run.stats.charms++;
      run.offer = null;
      run.phase = "break";
      run.phaseT = 0;
      clearTrail();
      run.world = worldOf(run.night + 1);
      emit("charm", {
        id
      });
      return true;
    }
    function freeSpot(rng, far, pad3 = 12) {
      let x = 0, y = 0;
      for (let k = 0; k < 8; k++) {
        x = rng.range(pad3, FIELD.w - pad3);
        y = rng.range(pad3, FIELD.h - pad3);
        if (Math.hypot(x - lou.x, y - lou.y) >= far && !(run.boss && dist(run.boss, {
          x,
          y
        }) < run.boss.r + 14)) break;
      }
      return {
        x,
        y
      };
    }
    function addAnimal(kind, x, y, extra = {}) {
      const a = {
        id: nextId++,
        kind,
        x: clamp2(x, FIELD.pad, FIELD.w - FIELD.pad),
        y: clamp2(y, FIELD.pad, FIELD.h - FIELD.pad),
        vx: 0,
        vy: 0,
        dir: move.next() * TAU7,
        t: 0.3 + move.next() * 1.2,
        st: "rest",
        age: 0,
        r: ANIMALS[kind].r,
        shiny: shinyRng.chance(SHINY),
        seed: move.next(),
        gone: 0,
        fade: 1,
        ...extra
      };
      run.animals.push(a);
      return a;
    }
    function spawnPack() {
      const pool = Object.keys(ANIMALS).filter((k) => ANIMALS[k].weight > 0 && run.night >= ANIMALS[k].from);
      const w = (k) => ANIMALS[k].weight * (WORLD_ANIMAL[run.world] === k ? 1.8 : 1) * (ANIMALS[k].from === run.night ? 2.2 : 1);
      let sum = pool.reduce((s, k) => s + w(k), 0), pickAt = what.next() * sum, kind = pool[0];
      for (const k of pool) {
        pickAt -= w(k);
        if (pickAt <= 0) {
          kind = k;
          break;
        }
      }
      const [lo, hi] = ANIMALS[kind].pack;
      const n = what.int(lo, hi) + lv("lure") + (twist === "many" ? 1 : 0);
      const c = freeSpot(where, run.t < 1 ? 16 : 24, 16);
      const pack = nextId++, flock = kind === "bird" ? pack : 0;
      const dir = move.next() * TAU7;
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + where.next(), r = 4 + 5.5 * Math.sqrt(i / Math.max(1, n - 1));
        addAnimal(kind, c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, flock ? {
          flock,
          dir,
          slot: i
        } : {
          dir: move.next() * TAU7,
          pack
        });
      }
      emit("spawn", {
        kind,
        x: c.x,
        y: c.y,
        n
      });
    }
    function addEnemy(kind, at) {
      const p = at || freeSpot(where, 38, 10);
      const a = where.next() * TAU7;
      run.enemies.push({
        id: nextId++,
        kind,
        x: p.x,
        y: p.y,
        dir: a,
        vx: 0,
        vy: 0,
        r: ENEMIES[kind].r,
        warn: WARN,
        t: 0,
        rest: 0,
        st: "go",
        prey: null,
        spin: 0
      });
      emit("warn", {
        kind,
        x: p.x,
        y: p.y
      });
    }
    function addCrow() {
      const side = where.chance(0.5) ? -8 : FIELD.w + 8;
      run.enemies.push({
        id: nextId++,
        kind: "crow",
        x: side,
        y: where.range(20, FIELD.h - 20),
        dir: 0,
        vx: 0,
        vy: 0,
        r: ENEMIES.crow.r,
        warn: 0,
        t: 0,
        rest: 0,
        st: "hunt",
        prey: null,
        spin: 0
      });
      emit("warn", {
        kind: "crow",
        x: side,
        y: run.enemies[run.enemies.length - 1].y
      });
    }
    function clearTrail() {
      run.trail.length = 0;
    }
    function tear(i, kind) {
      const tr = run.trail;
      if (tr.length < 4 || run.fever > 0) return "";
      const { x, y } = tr[i];
      if (run.armor > 0) {
        run.armor--;
        emit("armor", {
          x,
          y
        });
        return "armor";
      }
      const big = i >= tr.length * 0.5;
      const line = tr.splice(0, i + 2);
      if (big) {
        run.combo = 0;
        run.comboT = 0;
        run.stats.tears++;
      } else run.stats.nibbles++;
      emit(big ? "tear" : "nibble", {
        x,
        y,
        kind,
        line
      });
      return big ? "torn" : "nibble";
    }
    function growTrail() {
      const tr = run.trail;
      if (!tr.length) {
        tr.push({
          x: lou.x,
          y: lou.y
        });
        return;
      }
      let last = tr[tr.length - 1];
      let d = Math.hypot(lou.x - last.x, lou.y - last.y);
      while (d >= TRAIL.spacing) {
        const k = TRAIL.spacing / d;
        last = {
          x: last.x + (lou.x - last.x) * k,
          y: last.y + (lou.y - last.y) * k
        };
        tr.push(last);
        d = Math.hypot(lou.x - last.x, lou.y - last.y);
      }
      const max = Math.ceil(maxTrail() / TRAIL.spacing);
      if (tr.length > max) tr.splice(0, tr.length - max);
    }
    function loopPoints(list) {
      const kinds = new Set(list.filter((a) => a.kind !== "beetle").map((a) => a.kind));
      const n = list.length;
      const values = list.reduce((s, a) => s + ANIMALS[a.kind].value, 0);
      const pure = kinds.size <= 1;
      const pts = pure ? values / Math.max(1, n) * n * n : values * (1 + CHARM.medley * lv("medley"));
      return {
        pure,
        points: Math.round(pts * SCORE.base)
      };
    }
    function closeLoop(hit, echo = false) {
      const poly = hit.poly;
      const grab = 1.4 + CHARM.magnet * lv("magnet");
      const isIn = (o) => inside(poly, o.x, o.y) || edgeDist(poly, o.x, o.y) < grab;
      const c = centroid(poly);
      if (!echo) {
        run.stats.loops++;
        if (hit.snapped) run.stats.snapped++;
        clearTrail();
        const mine = run.enemies.find((e) => e.kind === "mine" && e.warn <= 0 && inside(poly, e.x, e.y));
        if (mine && run.fever <= 0) {
          mine.rest = 1;
          emit("fizzle", {
            x: mine.x,
            y: mine.y,
            poly
          });
          return;
        }
      }
      let banished = 0;
      for (let i = run.enemies.length - 1; i >= 0; i--) {
        const e = run.enemies[i];
        if (e.warn > 0 || !inside(poly, e.x, e.y)) continue;
        if (e.kind === "mine" && run.fever <= 0) continue;
        run.enemies.splice(i, 1);
        letGo(e);
        if (e.kind !== "crow") enemyWait.push({
          kind: e.kind,
          t: RESPAWN
        });
        banished++;
        run.stats.enemies++;
        if (lv("thornlight")) run.light = Math.min(LIGHT.max, run.light + CHARM.thornlight * lv("thornlight"));
        emit("banish", {
          x: e.x,
          y: e.y,
          kind: e.kind
        });
      }
      const got = run.animals.filter((a) => a.age > 0.15 && a.fade > 0.25 && isIn(a));
      const b = run.boss;
      let bossHit = false;
      if (b && !echo && b.st !== "fly" && b.stun <= 0 && inside(poly, b.x, b.y) && edgeDist(poly, b.x, b.y) >= b.r * 0.72) {
        bossHit = true;
        b.hp--;
        b.stun = 1.6;
        b.st = "stun";
        b.t = 0;
        run.score += SCORE.bossHit * Math.max(1, run.combo);
        run.light = Math.min(LIGHT.max, run.light + 12);
        emit("bossHit", {
          x: b.x,
          y: b.y,
          hp: b.hp,
          kind: b.kind
        });
      }
      const any = got.length || banished || bossHit;
      if (any && !echo) {
        const before = run.combo;
        run.combo = Math.min(COMBO.max, run.combo + 1 + Math.floor(got.length / COMBO.big));
        run.comboT = COMBO.time + COMBO.perAnimal * got.length + CHARM.rhythm * lv("rhythm");
        run.stats.bestCombo = Math.max(run.stats.bestCombo, run.combo);
        if (run.combo >= COMBO.max && before < COMBO.max && run.fever <= 0) {
          run.fever = COMBO.fever + CHARM.blaze * lv("blaze");
          run.stats.fevers++;
          emit("fever", {
            on: true
          });
        }
      }
      let points = banished * SCORE.enemy * Math.max(1, run.combo), pure = true;
      if (got.length) {
        const p = loopPoints(got);
        pure = p.pure;
        points += p.points * Math.max(1, run.combo);
        if (twist === "dark") points = Math.round(points * 1.25);
        let light = 0;
        for (const a of got) {
          light += LIGHT.fill + LIGHT.fillValue * ANIMALS[a.kind].value;
          run.stats.bySpecies[a.kind] = (run.stats.bySpecies[a.kind] || 0) + 1;
          if (a.shiny) run.stats.shiny[a.kind] = (run.stats.shiny[a.kind] || 0) + 1;
          if (a.kind === "beetle") run.stats.beetles++;
        }
        run.light = Math.min(LIGHT.max, run.light + light * (1 + LIGHT.pack * (got.length - 1)) * (1 + CHARM.feast * lv("feast")));
        run.animals = run.animals.filter((a) => !got.includes(a));
        run.caught += got.length;
        run.stats.animals += got.length;
        run.stats.bestLoop = Math.max(run.stats.bestLoop, got.length);
        if (pure) {
          run.stats.pure++;
          run.stats.bestPure = Math.max(run.stats.bestPure, got.length);
        } else run.stats.mixed++;
      }
      run.score += points;
      if (run.light > LIGHT.low + 8) lowSaid = false;
      emit("loop", {
        poly,
        x: c.x,
        y: c.y,
        n: got.length,
        points,
        pure,
        combo: Math.max(1, run.combo),
        echo,
        snapped: !!hit.snapped,
        banished,
        bossHit,
        size: area(poly),
        got: got.map((a) => ({
          kind: a.kind,
          x: a.x,
          y: a.y,
          shiny: a.shiny
        }))
      });
      if (!echo && any && lv("echo")) for (let k = 1; k <= lv("echo"); k++) run.echoes.push({
        poly,
        t: CHARM.echo * k
      });
      if (b && b.hp <= 0) bossDown();
    }
    function hurt(e, kind) {
      if (lou.inv > 0 || run.phase === "over") return;
      run.hearts--;
      run.stats.hurts++;
      nightHurt = true;
      lou.inv = LOU.invulnerable;
      run.combo = 0;
      run.comboT = 0;
      clearTrail();
      const d = Math.max(0.1, dist(lou, e));
      lou.vx = (lou.x - e.x) / d * 70;
      lou.vy = (lou.y - e.y) / d * 70;
      emit("hurt", {
        x: lou.x,
        y: lou.y,
        hearts: run.hearts,
        kind
      });
      if (run.hearts <= 0) over(kind);
    }
    function over(by) {
      if (run.phase === "over") return;
      run.overFrom = run.phase;
      run.phase = "over";
      run.phaseT = 0;
      run.overBy = by;
      emit("over", {
        by
      });
    }
    function revive() {
      if (run.phase !== "over" || run.revived) return false;
      run.revived = true;
      run.phase = run.overFrom || "night";
      run.hearts = Math.max(1, run.hearts);
      run.light = Math.max(run.light, LIGHT.max * 0.5);
      lou.inv = 3.5;
      lowSaid = false;
      clearTrail();
      for (const e of run.enemies) {
        const d = Math.max(1, dist(lou, e));
        if (d < 45) {
          e.x = clamp2(lou.x + (e.x - lou.x) / d * 45, 8, FIELD.w - 8);
          e.y = clamp2(lou.y + (e.y - lou.y) / d * 45, 8, FIELD.h - 8);
          e.rest = 1.5;
        }
      }
      emit("revive");
      return true;
    }
    function moveLou(dt, input) {
      let ix = input.x || 0, iy = input.y || 0;
      const l = Math.hypot(ix, iy);
      if (l > 1) {
        ix /= l;
        iy /= l;
      }
      lou.inv = Math.max(0, lou.inv - dt);
      lou.cool = Math.max(0, lou.cool - dt);
      if (input.sprint && lou.cool <= 0 && run.phase !== "over") {
        lou.sprintT = LOU.sprint.time;
        lou.cool = sprintCool();
        emit("sprint", {
          x: lou.x,
          y: lou.y
        });
      }
      let sp = speedNow();
      if (lou.sprintT > 0) {
        lou.sprintT -= dt;
        sp *= LOU.sprint.mul;
        if (l < 0.3) {
          const v = Math.hypot(lou.vx, lou.vy) || 1;
          ix = lou.vx / v;
          iy = lou.vy / v;
        }
      }
      const k = 1 - Math.exp(-LOU.accel * dt * (lou.sprintT > 0 ? 1.8 : 1));
      lou.vx += (ix * sp - lou.vx) * k;
      lou.vy += (iy * sp - lou.vy) * k;
      const px = lou.x, py = lou.y;
      lou.x = clamp2(lou.x + lou.vx * dt, LOU.r, FIELD.w - LOU.r);
      lou.y = clamp2(lou.y + lou.vy * dt, LOU.r, FIELD.h - LOU.r);
      lou.speed = Math.hypot(lou.x - px, lou.y - py) / dt;
      if (run.phase === "break") {
        clearTrail();
        return;
      }
      if (lou.speed < LOU.slow) {
        const n = Math.max(1, Math.round(TRAIL.burn * dt / TRAIL.spacing));
        if (run.trail.length > 1) run.trail.splice(0, Math.min(n, run.trail.length - 1));
      }
      if (lou.x !== px || lou.y !== py) {
        const hit = findLoop(run.trail, {
          x: px,
          y: py
        }, lou, {
          spacing: TRAIL.spacing,
          skip: TRAIL.skip,
          snap: snapNow(),
          snapFrom: TRAIL.snapFrom,
          minArea: TRAIL.minArea
        });
        if (hit) closeLoop(hit);
        else growTrail();
      }
    }
    const pace = () => (1 + 0.45 * (1 - Math.exp(-(run.night - 1) / 10))) * (twist === "swift" ? 1.2 : 1);
    function turnIn(a, m = 12) {
      if (a.x < m || a.x > FIELD.w - m || a.y < m || a.y > FIELD.h - m) {
        a.dir = Math.atan2(FIELD.h / 2 - a.y + move.range(-40, 40), FIELD.w / 2 - a.x + move.range(-25, 25));
        return true;
      }
      return false;
    }
    function homeward(a) {
      let x = 0, y = 0, n = 0;
      for (const o of run.animals) if (o !== a && o.pack === a.pack && !o.held) {
        x += o.x;
        y += o.y;
        n++;
      }
      if (!n) return;
      x /= n;
      y /= n;
      if (Math.hypot(x - a.x, y - a.y) > 9) a.dir = Math.atan2(y - a.y, x - a.x) + move.range(-0.6, 0.6);
    }
    function letGo(e) {
      const a = e.st === "carry" && e.prey;
      if (!a) return;
      a.held = false;
      a.x = clamp2(a.x, 6, FIELD.w - 6);
      a.y = clamp2(a.y, 6, FIELD.h - 6);
    }
    function stepAnimals(dt) {
      const p = pace();
      for (const a of run.animals) {
        a.age += dt;
        if (a.held) continue;
        a.t -= dt;
        let v = 0;
        if (a.kind === "hare") {
          if (a.t <= 0) {
            if (a.st === "rest") {
              a.st = "hop";
              a.t = 0.34;
              a.dir += move.range(-1.3, 1.3);
              homeward(a);
              turnIn(a);
            } else {
              a.st = "rest";
              a.t = move.range(0.55, 1.5) / p;
            }
          }
          v = a.st === "hop" ? 21 * p : 0;
        } else if (a.kind === "lizard") {
          if (a.t <= 0) {
            if (a.st === "rest") {
              a.st = "dash";
              a.t = move.range(0.3, 0.55);
              a.dir += (move.chance(0.5) ? 1 : -1) * move.range(0.7, 1.7);
              homeward(a);
              turnIn(a, 14);
            } else {
              a.st = "rest";
              a.t = move.range(0.8, 1.7) / p;
            }
          }
          v = a.st === "dash" ? 36 * p : 0;
        } else if (a.kind === "bird") {
          const lead = run.animals.find((o) => o.flock === a.flock && !o.held);
          if (lead === a) {
            a.dir += Math.sin(run.t * 0.9 + a.seed * 9) * 1.1 * dt;
            const m = 20;
            if (a.x < m || a.x > FIELD.w - m || a.y < m || a.y > FIELD.h - m) {
              const want = Math.atan2(FIELD.h / 2 - a.y, FIELD.w / 2 - a.x);
              a.dir += Math.atan2(Math.sin(want - a.dir), Math.cos(want - a.dir)) * 1.8 * dt;
            }
            v = 11 * p;
          } else {
            const s = a.slot || 1, tx = lead.x - Math.cos(lead.dir) * (3 + s * 2) + Math.cos(lead.dir + 1.57) * (s % 2 ? 1 : -1) * (2 + s * 1.3);
            const ty = lead.y - Math.sin(lead.dir) * (3 + s * 2) + Math.sin(lead.dir + 1.57) * (s % 2 ? 1 : -1) * (2 + s * 1.3);
            a.dir = Math.atan2(ty - a.y, tx - a.x);
            v = Math.min(22 * p, Math.hypot(tx - a.x, ty - a.y) * 3);
          }
          a.st = "fly";
        } else if (a.kind === "owl") {
          const d = dist(a, lou);
          if (d < 24) {
            const away = Math.atan2(a.y - lou.y, a.x - lou.x);
            a.dir = away;
            a.st = "flee";
            v = 20 * p * (1 - d / 30);
            if (a.x < 9 || a.x > FIELD.w - 9) {
              a.dir = Math.sin(away) >= 0 ? 1.57 : -1.57;
            }
            if (a.y < 9 || a.y > FIELD.h - 9) {
              a.dir = Math.cos(away) >= 0 ? 0 : 3.14;
            }
          } else {
            a.st = "rest";
            if (a.t <= 0) {
              a.t = move.range(1, 2.5);
              a.dir = move.next() * TAU7;
              turnIn(a);
            }
            v = 3;
          }
        } else if (a.kind === "fox") {
          if (a.st === "rest" && a.t <= 0) {
            a.st = "fade";
            a.t = 0.55;
          } else if (a.st === "fade") {
            a.fade = Math.max(0, a.t / 0.55);
            if (a.t <= 0) {
              const d = move.next() * TAU7, l = move.range(14, 24);
              const fx = a.x, fy = a.y;
              a.x = clamp2(a.x + Math.cos(d) * l, 10, FIELD.w - 10);
              a.y = clamp2(a.y + Math.sin(d) * l, 10, FIELD.h - 10);
              a.dir = d;
              a.st = "come";
              a.t = 0.4;
              emit("blink", {
                x: fx,
                y: fy,
                x2: a.x,
                y2: a.y
              });
            }
          } else if (a.st === "come") {
            a.fade = 1 - Math.max(0, a.t / 0.4);
            if (a.t <= 0) {
              a.st = "rest";
              a.fade = 1;
              a.t = move.range(2.4, 3.8) / p;
            }
          }
          v = a.st === "rest" ? 4 : 0;
        } else if (a.kind === "beetle") {
          a.dir += Math.sin(run.t * 3 + a.seed * 9) * 2.2 * dt;
          turnIn(a);
          v = 15 * p;
          a.st = "walk";
          if (a.age > BEETLE.stay) a.gone += dt;
        }
        a.x = clamp2(a.x + Math.cos(a.dir) * v * dt, FIELD.pad, FIELD.w - FIELD.pad);
        a.y = clamp2(a.y + Math.sin(a.dir) * v * dt, FIELD.pad, FIELD.h - FIELD.pad);
        a.v = v;
      }
      run.animals = run.animals.filter((a) => a.gone < 0.6);
    }
    function stepEnemies(dt) {
      const p = enemyPace(run.night);
      for (let i = run.enemies.length - 1; i >= 0; i--) {
        const e = run.enemies[i];
        e.t += dt;
        if (e.warn > 0) {
          e.warn -= dt;
          if (e.warn <= 0) emit("enemy", {
            kind: e.kind,
            x: e.x,
            y: e.y
          });
          continue;
        }
        if (e.rest > 0) {
          e.rest -= dt;
          if (e.kind !== "mine") {
            touch(e, false);
            continue;
          }
        }
        let v = ENEMIES[e.kind].speed * p;
        if (e.kind === "thorn") {
          e.dir += Math.sin(run.t * 0.7 + e.id) * 0.5 * dt;
          if (e.x < 7 || e.x > FIELD.w - 7) e.dir = Math.PI - e.dir + move.range(-0.4, 0.4);
          if (e.y < 7 || e.y > FIELD.h - 7) e.dir = -e.dir + move.range(-0.4, 0.4);
          if (run.night > 3) steer(e, lou, Math.min(0.9, 0.1 * (run.night - 3)), dt);
        } else if (e.kind === "biter") {
          const n = run.trail.length * TRAIL.spacing > ENEMIES.biter.from ? nearTrail(run.trail, TRAIL.spacing, e.x, e.y, ENEMIES.biter.smell) : null;
          if (n) {
            e.st = "hunt";
            steer(e, run.trail[n.i], 6, dt);
          } else {
            e.st = "go";
            v *= 0.45;
            if (run.night > 6) steer(e, lou, 0.8, dt);
            else e.dir += Math.sin(run.t * 0.8 + e.id * 3) * 1.2 * dt;
            if (e.x < 12 || e.x > FIELD.w - 12 || e.y < 12 || e.y > FIELD.h - 12) steer(e, {
              x: 50,
              y: FIELD.h / 2
            }, 3, dt);
          }
        } else if (e.kind === "mine") {
          e.dir += Math.sin(run.t * 0.4 + e.id * 2) * 0.6 * dt;
          if (e.x < 14 || e.x > FIELD.w - 14 || e.y < 14 || e.y > FIELD.h - 14) steer(e, {
            x: 50,
            y: FIELD.h / 2
          }, 2, dt);
        } else if (e.kind === "crow") {
          if (e.st === "hunt") {
            if (!e.prey || !run.animals.includes(e.prey) || e.prey.held) {
              let best = null, bd = 1e9;
              for (const a of run.animals) {
                const d = dist(a, e);
                if (!a.held && a.age > 0.5 && d < bd) {
                  bd = d;
                  best = a;
                }
              }
              e.prey = best;
            }
            if (e.t > 9 || !e.prey) {
              e.st = "leave";
            } else {
              steer(e, e.prey, 5, dt);
              if (dist(e, e.prey) < 3) {
                e.prey.held = true;
                e.st = "carry";
                emit("steal", {
                  x: e.x,
                  y: e.y,
                  kind: e.prey.kind
                });
              }
            }
          } else {
            e.dir = turnTo(e.dir, Math.atan2(-8 - e.y + (e.y > FIELD.h / 2 ? FIELD.h + 16 : 0), e.x < 50 ? -20 : 20), 3 * dt);
            v *= e.st === "carry" ? 0.42 : 0.8;
          }
          e.x += Math.cos(e.dir) * v * dt;
          e.y += Math.sin(e.dir) * v * dt;
          if (e.prey && e.st === "carry") {
            e.prey.x = e.x;
            e.prey.y = e.y + 2.5;
          }
          if (e.st !== "hunt" && (e.x < -9 || e.x > FIELD.w + 9 || e.y < -9 || e.y > FIELD.h + 9)) {
            if (e.st === "carry") run.animals = run.animals.filter((a) => a !== e.prey);
            run.enemies.splice(i, 1);
          }
          continue;
        }
        e.v = v;
        e.spin += v * dt * 0.12;
        e.x = clamp2(e.x + Math.cos(e.dir) * v * dt, 5, FIELD.w - 5);
        e.y = clamp2(e.y + Math.sin(e.dir) * v * dt, 5, FIELD.h - 5);
        touch(e, true);
      }
    }
    const turnTo = (d, want, k) => d + clamp2(Math.atan2(Math.sin(want - d), Math.cos(want - d)), -k, k);
    function steer(e, to, rate, dt) {
      e.dir = turnTo(e.dir, Math.atan2(to.y - e.y, to.x - e.x), rate * dt);
    }
    function touch(e, trailToo) {
      if (dist(e, lou) < e.r + LOU.r - 1.2) {
        hurt(e, e.kind);
        if (e.kind === "biter") e.rest = 1.2;
      }
      if (!trailToo || e.kind === "mine" || run.trail.length < 6) return;
      const n = nearTrail(run.trail, TRAIL.spacing, e.x, e.y, e.r * 0.8);
      if (n && n.i < run.trail.length - 3) {
        const r = tear(n.i, e.kind);
        if (r) e.rest = e.kind === "biter" ? ENEMIES.biter.rest : 0.8;
      }
    }
    function startBoss() {
      const cycle = Math.floor(run.night / BOSS.every) - 1;
      const kind = BOSSES[cycle % BOSSES.length];
      const hp = Math.min(6, BOSS.hp + Math.floor(cycle / BOSSES.length));
      run.phase = "boss";
      run.phaseT = 0;
      run.light = Math.min(LIGHT.max, run.light + LIGHT.bossCome);
      for (const e of run.enemies) emit("banish", {
        x: e.x,
        y: e.y,
        kind: e.kind,
        calm: true
      });
      run.enemies.forEach(letGo);
      run.enemies.length = 0;
      enemyWait = [];
      const y = lou.y > FIELD.h / 2 ? 42 : FIELD.h - 42;
      run.boss = {
        kind,
        hp,
        hpMax: hp,
        x: 50,
        y,
        r: BOSS.r[kind],
        dir: Math.PI / 2,
        st: "enter",
        t: 0,
        stun: 0,
        spin: 0,
        tx: 50,
        ty: y,
        ring: null,
        pace: 0.8 + cycle * 0.1,
        look: 0
      };
      emit("boss", {
        kind,
        x: 50,
        y
      });
    }
    function bossDown() {
      const b = run.boss;
      run.boss = null;
      run.stats.bosses++;
      run.stats.worlds.push(run.hearts);
      run.score += SCORE.boss * Math.ceil(run.night / 3);
      run.hearts = Math.min(LOU.maxHearts, run.hearts + 1);
      run.light = Math.min(LIGHT.max, run.light + LIGHT.bossDown);
      emit("bossDown", {
        x: b.x,
        y: b.y,
        kind: b.kind
      });
      bossT = 1.6;
    }
    function bossTear(b, r) {
      if (run.trail.length < 6) return;
      const n = nearTrail(run.trail, TRAIL.spacing, b.x, b.y, r);
      if (n && n.i < run.trail.length - 3) tear(n.i, b.kind);
    }
    const moveBoss = (b, v, dt) => {
      b.x = clamp2(b.x + Math.cos(b.dir) * v * dt, b.r + 9, FIELD.w - b.r - 9);
      b.y = clamp2(b.y + Math.sin(b.dir) * v * dt, b.r + 9, FIELD.h - b.r - 9);
      b.spin += v * dt * 0.07;
    };
    function stepBoss(dt) {
      const b = run.boss;
      b.t += dt;
      const angry = 1 + 0.18 * (b.hpMax - b.hp);
      if (b.st === "enter") {
        if (b.t > BOSS.warn) {
          b.st = "walk";
          b.t = 0;
        }
        return;
      }
      if (b.stun > 0) {
        b.stun -= dt;
        if (b.stun <= 0) {
          b.st = b.kind === "crowqueen" ? "lift" : "walk";
          b.t = 0;
          b.ring = null;
        }
        return;
      }
      let harmless = false;
      if (b.kind === "thornking") {
        if (b.st === "walk") {
          if (dist(b, {
            x: b.tx,
            y: b.ty
          }) < 6) {
            b.tx = move.range(24, 76);
            b.ty = move.range(30, FIELD.h - 30);
          }
          b.dir = turnTo(b.dir, Math.atan2(b.ty - b.y, b.tx - b.x), 2 * dt);
          moveBoss(b, 9 * b.pace * angry, dt);
          if (b.t > 4.6 / angry) {
            b.st = "aim";
            b.t = 0;
            emit("bossAim", {
              kind: b.kind,
              x: b.x,
              y: b.y
            });
          }
        } else if (b.st === "aim") {
          b.dir = Math.atan2(lou.y - b.y, lou.x - b.x);
          if (b.t > 1.05) {
            b.st = "charge";
            b.t = 0;
            emit("bossGo", {
              kind: b.kind,
              x: b.x,
              y: b.y
            });
          }
        } else {
          moveBoss(b, 44 * b.pace * (1 - b.t / 1.5), dt);
          if (b.t > 0.95) {
            b.st = "walk";
            b.t = 0;
            b.tx = b.x;
            b.ty = b.y;
          }
        }
      } else if (b.kind === "crowqueen") {
        if (b.st === "walk") {
          if (b.t > 4.6 / Math.sqrt(angry * b.pace)) {
            b.st = "lift";
            b.t = 0;
          }
          if (!b.called && b.t > 1.4) {
            b.called = true;
            addCrow();
          }
        } else if (b.st === "lift") {
          harmless = true;
          if (b.t > 0.4) {
            b.st = "fly";
            b.t = 0;
            b.called = false;
            b.tx = move.range(26, 74);
            b.ty = move.range(34, FIELD.h - 34);
            b.fx = b.x;
            b.fy = b.y;
            emit("bossGo", {
              kind: b.kind,
              x: b.x,
              y: b.y
            });
          }
        } else {
          harmless = true;
          const k = Math.min(1, b.t / 1.7), s = k * k * (3 - 2 * k);
          b.x = b.fx + (b.tx - b.fx) * s;
          b.y = b.fy + (b.ty - b.fy) * s;
          if (k >= 1) {
            b.st = "walk";
            b.t = 0;
            emit("bossLand", {
              kind: b.kind,
              x: b.x,
              y: b.y
            });
          }
        }
      } else if (b.kind === "snapper") {
        if (b.st === "walk") {
          const n = run.trail.length > 12 ? nearTrail(run.trail, TRAIL.spacing, b.x, b.y, 200) : null;
          const to = n ? run.trail[n.i] : lou;
          b.dir = turnTo(b.dir, Math.atan2(to.y - b.y, to.x - b.x), 3 * dt);
          moveBoss(b, 5 * b.pace, dt);
          if (b.t > 2.4 / angry) {
            b.st = "aim";
            b.t = 0;
            const d = Math.min(34, dist(b, to));
            b.tx = clamp2(b.x + Math.cos(b.dir) * d, 20, 80);
            b.ty = clamp2(b.y + Math.sin(b.dir) * d, 20, FIELD.h - 20);
            emit("bossAim", {
              kind: b.kind,
              x: b.x,
              y: b.y
            });
          }
        } else if (b.st === "aim") {
          if (b.t > 0.8) {
            b.st = "leap";
            b.t = 0;
            b.fx = b.x;
            b.fy = b.y;
            emit("bossGo", {
              kind: b.kind,
              x: b.x,
              y: b.y
            });
          }
        } else if (b.st === "leap") {
          harmless = true;
          const k = Math.min(1, b.t / 0.55);
          b.x = b.fx + (b.tx - b.fx) * k;
          b.y = b.fy + (b.ty - b.fy) * k;
          if (k >= 1) {
            b.st = "gulp";
            b.t = 0;
            emit("bossLand", {
              kind: b.kind,
              x: b.x,
              y: b.y
            });
          }
        } else {
          if (b.t > 3 / Math.sqrt(angry * b.pace)) {
            b.st = "walk";
            b.t = 0;
          }
        }
      } else {
        if (dist(b, {
          x: b.tx,
          y: b.ty
        }) < 6) {
          b.tx = move.range(26, 74);
          b.ty = move.range(34, FIELD.h - 34);
        }
        b.dir = turnTo(b.dir, Math.atan2(b.ty - b.y, b.tx - b.x), 1.6 * dt);
        moveBoss(b, (b.st === "aim" ? 2 : 8) * b.pace, dt);
        if (b.st === "walk" && b.t > 4.4 / Math.sqrt(angry * b.pace)) {
          b.st = "aim";
          b.t = 0;
          emit("bossAim", {
            kind: b.kind,
            x: b.x,
            y: b.y
          });
        }
        if (b.st === "aim" && b.t > 0.9) {
          b.st = "walk";
          b.t = 0;
          b.ring = {
            x: b.x,
            y: b.y,
            r: b.r
          };
          emit("bossGo", {
            kind: b.kind,
            x: b.x,
            y: b.y
          });
        }
        if (b.ring) {
          b.ring.r += 34 * dt;
          for (let i = run.trail.length - 4; i >= 0; i--) {
            const q = run.trail[i];
            if (Math.abs(Math.hypot(q.x - b.ring.x, q.y - b.ring.y) - b.ring.r) < 1.2) {
              tear(i, "jelly");
              break;
            }
          }
          if (b.ring.r > 36) b.ring = null;
        }
      }
      if (!harmless) {
        bossTear(b, b.r * 0.92);
        if (dist(b, lou) < b.r + LOU.r - 1.6) hurt(b, b.kind);
      }
    }
    function step(dt, input = {}) {
      run.events = [];
      if (run.phase === "choice") return;
      run.phaseT += dt;
      if (run.phase === "over") return;
      run.t += dt;
      if (run.phase === "break") {
        moveLou(dt, input);
        stepAnimals(dt);
        if (run.phaseT >= BREAK) startNight();
        return;
      }
      moveLou(dt, input);
      if (run.phase === "over") return;
      stepAnimals(dt);
      stepEnemies(dt);
      if (run.phase === "over") return;
      if (run.boss) stepBoss(dt);
      if (run.phase === "over") return;
      for (let i = run.echoes.length - 1; i >= 0; i--) {
        const e = run.echoes[i];
        e.t -= dt;
        if (e.t <= 0) {
          run.echoes.splice(i, 1);
          if (run.animals.some((a) => inside(e.poly, a.x, a.y))) closeLoop({
            poly: e.poly
          }, true);
        }
      }
      if (run.fever > 0) {
        run.fever -= dt;
        if (run.fever <= 0) {
          run.fever = 0;
          run.combo = COMBO.after;
          run.comboT = COMBO.time;
          emit("fever", {
            on: false
          });
        }
      } else if (run.comboT > 0) {
        run.comboT -= dt;
        if (run.comboT <= 0) {
          run.comboT = 0;
          if (run.combo > 1) emit("comboLost", {
            combo: run.combo
          });
          run.combo = 0;
        }
      }
      spawnT -= dt;
      const alive = run.animals.length;
      const want = packTarget(run.night) * (run.boss ? 0.6 : 1);
      if (spawnT <= 0 && alive < want) {
        spawnPack();
        spawnT = alive < want * 0.5 ? 0.35 : 1.3;
      }
      if (run.night >= ANIMALS.beetle.from) {
        beetleT -= dt * (1 + (twist === "gold" ? 1.5 : 0));
        if (beetleT <= 0) {
          beetleT = BEETLE.every * Math.pow(CHARM.gold, lv("gold")) * what.range(0.8, 1.2);
          const s = freeSpot(where, 30);
          addAnimal("beetle", s.x, s.y);
          emit("spawn", {
            kind: "beetle",
            x: s.x,
            y: s.y,
            n: 1
          });
        }
      }
      if (run.phase === "night") {
        for (let i = enemyWait.length - 1; i >= 0; i--) {
          enemyWait[i].t -= dt;
          if (enemyWait[i].t <= 0) {
            addEnemy(enemyWait[i].kind);
            enemyWait.splice(i, 1);
          }
        }
        const every = enemyPlan(run.night).crow;
        if (every) {
          crowT -= dt;
          if (crowT <= 0) {
            crowT = every * what.range(0.8, 1.25);
            addCrow();
          }
        }
      }
      run.light -= lightSinkNow() * dt;
      if (tutorial && run.t < TUTORIAL.calm) run.light = Math.max(run.light, TUTORIAL.minLight);
      if (run.light < LIGHT.low && !lowSaid) {
        lowSaid = true;
        emit("lowLight");
      }
      if (run.light <= 0) {
        run.light = 0;
        over("dark");
        return;
      }
      if (run.phase === "night" && run.caught >= run.goal) {
        if (bossDue) {
          bossDue = false;
          startBoss();
        } else endNight();
      } else if (run.phase === "boss" && !run.boss) {
        bossT -= dt;
        if (bossT <= 0) endNight();
      }
    }
    startNight();
    spawnPack();
    spawnPack();
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/core/bot.js
  var TAU8 = Math.PI * 2;
  var PROFILES = {
    good: {
      sizes: [
        9,
        14,
        20,
        26
      ],
      think: 0.08,
      wobble: 0.6,
      dodge: 1,
      speed: 1,
      pure: 1,
      risk: 1,
      sprint: true
    },
    small: {
      sizes: [
        7,
        10
      ],
      think: 0.08,
      wobble: 0.6,
      dodge: 1,
      speed: 1,
      pure: 0.6,
      risk: 1,
      sprint: true,
      maxN: 3
    },
    large: {
      sizes: [
        16,
        22
      ],
      think: 0.08,
      wobble: 0.6,
      dodge: 1,
      speed: 1,
      pure: 1,
      risk: 0.5,
      sprint: true,
      greedy: true
    },
    casual: {
      sizes: [
        10,
        15
      ],
      think: 0.55,
      wobble: 2.4,
      dodge: 0.8,
      speed: 0.8,
      pure: 0.5,
      risk: 0.6,
      sprint: false
    },
    beginner: {
      sizes: [
        8,
        12
      ],
      think: 1.5,
      wobble: 4.5,
      dodge: 0.62,
      speed: 0.6,
      pure: 0,
      risk: 0.2,
      sprint: false
    }
  };
  var CHARM_ORDER = [
    "heart",
    "long",
    "feast",
    "ember",
    "echo",
    "magnet",
    "swift",
    "rhythm",
    "medley",
    "armor",
    "blaze",
    "lure",
    "thornlight",
    "spring",
    "gold"
  ];
  function createBot(kind = "good", seed = 1) {
    const rng = createRng(hashSeed(seed, "bot", kind));
    const p = PROFILES[kind];
    let plan = null, wait = 0, wT = 0, wx = 0, wy = 0, ang = 0, cT = 0;
    if (kind === "idle") return {
      input: () => ({
        x: 0,
        y: 0
      }),
      chooseCharm: () => 0
    };
    if (kind === "wild") {
      return {
        input(run, dt) {
          wT -= dt;
          if (wT <= 0) {
            wT = 0.15 + rng.next() * 0.45;
            ang = rng.next() * TAU8;
          }
          return {
            x: Math.cos(ang),
            y: Math.sin(ang),
            sprint: rng.next() < 0.03
          };
        },
        chooseCharm: () => 0
      };
    }
    if (kind === "circles") {
      let cx = 50, cy = 82;
      return {
        input(run, dt) {
          cT -= dt;
          if (cT <= 0) {
            cT = 3;
            cx = rng.range(25, 75);
            cy = rng.range(28, FIELD.h - 28);
          }
          const l = run.lou, a = Math.atan2(l.y - cy, l.x - cx) + 0.5;
          const tx = cx + Math.cos(a) * 15, ty = cy + Math.sin(a) * 15, d = Math.hypot(tx - l.x, ty - l.y) || 1;
          return {
            x: (tx - l.x) / d,
            y: (ty - l.y) / d
          };
        },
        chooseCharm: () => 0
      };
    }
    const dangerous = (run) => {
      const out = run.enemies.filter((e) => e.kind !== "crow" && e.warn < 0.8);
      const b = run.boss;
      if (b && b.stun <= 0 && b.st !== "fly" && b.st !== "leap") out.push(b);
      return out;
    };
    function rate(run, cx, cy, r, members) {
      const l = run.lou;
      const per = TAU8 * r;
      if (per > run.maxTrail() * 0.93 || cx - r < 3 || cx + r > FIELD.w - 3 || cy - r < 3 || cy + r > FIELD.h - 3) return -1;
      const enter = Math.abs(Math.hypot(l.x - cx, l.y - cy) - r);
      const time = (enter + per) / (run.speedNow() * p.speed) + 0.15;
      const n = members.length;
      const pts = run.loopPoints(members);
      const need = 1 + Math.max(0, 1 - run.light / 70) * 2.5;
      let v = n * 6 * need + (p.pure ? pts.points * 0.5 * p.pure * (p.greedy ? 2 : 1) : 0);
      if (run.boss && members.boss) v += 160;
      let risk = 0;
      for (const e of dangerous(run)) {
        if (e === run.boss && members.boss) continue;
        const d = Math.hypot(e.x - cx, e.y - cy), gap = Math.abs(d - r);
        if (e.kind === "mine" && d < r + 2) return -1;
        if (e.kind === "biter") {
          const hunt = Math.max(0, time - 46 / (run.speedNow() * p.speed)) * (e.v || 15);
          if (gap < e.r + hunt + 2) risk += 0.75;
        } else {
          let g = gap;
          for (const k of [
            0.5,
            1
          ]) {
            const tt = time * k, v2 = e.v || 10;
            g = Math.min(g, Math.abs(Math.hypot(e.x + Math.cos(e.dir) * v2 * tt - cx, e.y + Math.sin(e.dir) * v2 * tt - cy) - r));
          }
          if (g < e.r + 1.5) risk += 0.85;
          else if (g < e.r + 7) risk += 0.3;
        }
        if (e.kind === "thorn" && d < r - e.r - 3) v += 10;
      }
      return v * Math.max(0.04, 1 - risk * p.risk) / time;
    }
    function choose(run) {
      let best = null, bv = 0;
      const ready = run.animals.filter((a) => !a.held && a.kind !== "fox" || a.fade > 0.6);
      for (const a of ready) {
        for (const R3 of p.sizes) {
          const near = ready.filter((b2) => Math.hypot(b2.x - a.x, b2.y - a.y) < R3);
          let cx = 0, cy = 0;
          for (const b2 of near) {
            cx += b2.x;
            cy += b2.y;
          }
          cx /= near.length;
          cy /= near.length;
          const far = near.reduce((m, b2) => Math.max(m, Math.hypot(b2.x - cx, b2.y - cy)), 0);
          const r = Math.max(p.greedy ? 14 : 8, far + 5.5);
          cx = Math.max(r + 3.5, Math.min(FIELD.w - r - 3.5, cx));
          cy = Math.max(r + 3.5, Math.min(FIELD.h - r - 3.5, cy));
          const members = ready.filter((b2) => Math.hypot(b2.x - cx, b2.y - cy) < r - 1);
          if (!members.length || p.maxN && members.length > p.maxN) continue;
          const v = rate(run, cx, cy, r, members) * (1 + (kind === "beginner" ? rng.next() * 0.8 : 0));
          if (v > bv) {
            bv = v;
            best = {
              cx,
              cy,
              r,
              ids: members.map((b2) => b2.id),
              boss: false
            };
          }
        }
      }
      const b = run.boss;
      if (b && b.st !== "fly" && b.st !== "enter" && b.st !== "lift") {
        const r = b.r + (kind === "beginner" ? 10 : 8.5);
        const m = [];
        m.boss = true;
        const cx = Math.max(r + 3.5, Math.min(FIELD.w - r - 3.5, b.x)), cy = Math.max(r + 3.5, Math.min(FIELD.h - r - 3.5, b.y));
        const v = rate(run, cx, cy, r, m) * (run.light < 25 ? 0.4 : 1);
        if (v > bv * 0.9) best = {
          cx,
          cy,
          r,
          ids: [],
          boss: true
        };
      }
      if (best) {
        const l = run.lou;
        best.a0 = Math.atan2(l.y - best.cy, l.x - best.cx);
        best.turn = 0;
        best.last = best.a0;
        best.t = 0;
        best.on = false;
        const side = l.vx * -(l.y - best.cy) + l.vy * (l.x - best.cx);
        best.dir = side >= 0 ? 1 : -1;
        best.ex = rng.gauss() * p.wobble;
        best.ey = rng.gauss() * p.wobble;
        best.er = Math.abs(rng.gauss()) * p.wobble * 0.6;
      }
      return best;
    }
    return {
      get plan() {
        return plan;
      },
      input(run, dt) {
        const l = run.lou;
        wait -= dt;
        const closed = run.events.some((e) => e.type === "loop" || e.type === "tear" || e.type === "hurt" || e.type === "fizzle" || e.type === "night");
        if (closed || plan && plan.on && run.events.some((e) => e.type === "nibble") && run.trail.length < 12) {
          plan = null;
          wait = p.think * (0.6 + rng.next() * 0.8);
        }
        if (plan) {
          plan.t += dt;
          const alive = plan.boss ? run.boss && run.boss.st !== "fly" ? [
            run.boss
          ] : [] : run.animals.filter((a) => plan.ids.includes(a.id) && !a.held);
          if (!alive.length || plan.t > 5) plan = null;
          else {
            let cx = 0, cy = 0;
            for (const a of alive) {
              cx += a.x;
              cy += a.y;
            }
            cx /= alive.length;
            cy /= alive.length;
            const far = alive.reduce((m2, a) => Math.max(m2, Math.hypot(a.x - cx, a.y - cy)), 0);
            const r = plan.boss ? plan.r : Math.max(8, Math.min(plan.r * 1.25, far + 5.5));
            const k = Math.min(1, dt * 3);
            plan.r += (r - plan.r) * k;
            plan.cx += (Math.max(plan.r + 3.5, Math.min(FIELD.w - plan.r - 3.5, cx)) - plan.cx) * k;
            plan.cy += (Math.max(plan.r + 3.5, Math.min(FIELD.h - plan.r - 3.5, cy)) - plan.cy) * k;
          }
        }
        if (run.phase === "break") plan = null;
        if (!plan && wait <= 0 && run.phase !== "break") {
          plan = choose(run);
          if (!plan) wait = 0.2;
        }
        wT -= dt;
        if (wT <= 0) {
          wT = 0.25;
          wx = rng.gauss() * p.wobble * 0.12;
          wy = rng.gauss() * p.wobble * 0.12;
        }
        let x = 0, y = 0;
        if (plan) {
          const cx = plan.cx + plan.ex, cy = plan.cy + plan.ey, r = plan.r + plan.er;
          const a = Math.atan2(l.y - cy, l.x - cx), d = Math.hypot(l.x - cx, l.y - cy);
          if (!plan.on && Math.abs(d - r) < 5) {
            plan.on = true;
            plan.turn = 0;
          }
          if (plan.on) plan.turn += Math.atan2(Math.sin(a - plan.last), Math.cos(a - plan.last)) * plan.dir;
          plan.last = a;
          let tx, ty, old = null;
          const n = run.trail.length;
          if (plan.on && plan.turn > TAU8 * 0.76 && n > 14) {
            let bd = 1e9;
            for (let i = 0; i < n * 0.45; i++) {
              const q = run.trail[i], dd = Math.hypot(q.x - l.x, q.y - l.y);
              if (dd < bd) {
                bd = dd;
                old = q;
              }
            }
          }
          if (old) {
            const dd = Math.hypot(old.x - l.x, old.y - l.y) || 1;
            tx = old.x + (old.x - l.x) / dd * 6;
            ty = old.y + (old.y - l.y) / dd * 6;
          } else {
            const na = a + plan.dir * Math.min(0.9, 9 / r);
            tx = cx + Math.cos(na) * r;
            ty = cy + Math.sin(na) * r;
          }
          const m2 = Math.hypot(tx - l.x, ty - l.y) || 1;
          x = (tx - l.x) / m2;
          y = (ty - l.y) / m2;
        }
        let sprint = false;
        for (const e of dangerous(run)) {
          const dx = l.x - e.x, dy = l.y - e.y, d = Math.hypot(dx, dy) || 1, safe = e.r + LOU.r + (plan && plan.boss ? 3 : 7);
          if (d < safe) {
            const k = (1 - (d - e.r - LOU.r) / (safe - e.r - LOU.r)) * 1.6 * p.dodge;
            x += dx / d * k;
            y += dy / d * k;
            if (p.sprint && d < e.r + LOU.r + 1.5 && l.cool <= 0) sprint = true;
          }
        }
        if (run.boss && run.boss.st === "charge") {
          const b = run.boss, dx = l.x - b.x, dy = l.y - b.y, s = Math.cos(b.dir) * dy - Math.sin(b.dir) * dx;
          if (Math.hypot(dx, dy) < 45 && Math.abs(s) < 16) {
            const k = 1.4 * p.dodge * (s >= 0 ? 1 : -1);
            x += -Math.sin(b.dir) * k;
            y += Math.cos(b.dir) * k;
          }
        }
        const m = Math.hypot(x, y);
        if (m > 1) {
          x /= m;
          y /= m;
        }
        return {
          x: (x + wx) * p.speed,
          y: (y + wy) * p.speed,
          sprint
        };
      },
      chooseCharm(offer, run) {
        if (kind === "beginner" || kind === "casual") return Math.floor(rng.next() * offer.length);
        let best = 0, br = 99;
        offer.forEach((id, i) => {
          const r = CHARM_ORDER.indexOf(id) + (id === "heart" && run && run.hearts > 1 ? 4 : 0);
          if (r < br) {
            br = r;
            best = i;
          }
        });
        return best;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/meta/rivals.js
  var rivalFor = (save) => {
    const tier = Math.max(0, Math.min(RIVALS.length - 1, save.rival.tier | 0));
    return {
      ...RIVALS[tier],
      tier
    };
  };
  function recordRival(save, score) {
    const rival = rivalFor(save);
    if (score <= rival.score) return {
      ...rival,
      beaten: false,
      missing: rival.score - score + 1,
      coins: 0,
      next: null
    };
    const first = !save.rival.beaten[rival.tier];
    save.rival.beaten[rival.tier] = (save.rival.beaten[rival.tier] || 0) + 1;
    if (first) save.coins += rival.coins;
    let next = null;
    if (rival.tier < RIVALS.length - 1) {
      save.rival.tier = rival.tier + 1;
      next = rivalFor(save);
    }
    return {
      ...rival,
      beaten: true,
      coins: first ? rival.coins : 0,
      next
    };
  }
  var twistOf = (day) => TWISTS[(dayNumber(day) % TWISTS.length + TWISTS.length) % TWISTS.length];
  var dailyOptions = (day) => ({
    seed: hashSeed("loopard-daily", day),
    deck: CHARMS.map((c) => c.id),
    twist: twistOf(day),
    tutorial: false
  });
  var dailyRival = (day) => ({
    id: "daily",
    tier: -1,
    score: DAILY.from + hashSeed("loopard-noxa", day) % DAILY.steps * DAILY.step,
    coins: 0
  });
  var dailyToday = (save, day) => save.daily.date === day ? save.daily : {
    date: day,
    best: 0,
    night: 0,
    runs: 0,
    beat: false
  };
  function recordDaily(save, r, day) {
    const d = save.daily = {
      ...dailyToday(save, day)
    }, rival = dailyRival(day);
    d.runs++;
    const newBest = r.score > d.best;
    if (newBest) {
      d.best = r.score;
      d.night = r.night;
    }
    const beaten = r.score > rival.score;
    d.beat ||= beaten;
    return {
      newBest,
      best: d.best,
      rival: {
        ...rival,
        beaten,
        missing: Math.max(0, rival.score - r.score + 1),
        next: null
      }
    };
  }
  function chaseOf(score, rival, best) {
    const marks = [];
    if (rival) marks.push({
      kind: "rival",
      id: rival.id,
      score: rival.score
    });
    if (best > 0) marks.push({
      kind: "best",
      score: best
    });
    return marks.filter((m) => score <= m.score).sort((a, b) => a.score - b.score)[0] || null;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/meta/ads.js
  var createAdState = () => ({
    runsSince: 0,
    sessionTime: 0,
    rewarded: false,
    doubled: false
  });
  var adsAvailable = (platform) => !!platform && platform.name !== "standalone";
  function runFinished(st) {
    st.runsSince++;
    st.doubled = false;
  }
  function runStarted(st) {
    st.rewarded = false;
  }
  function mayShowInterstitial(st, { newBest = false } = {}) {
    return st.runsSince >= ADS.every && st.sessionTime >= ADS.firstAfter && !newBest && !st.rewarded;
  }
  function interstitialShown(st) {
    st.runsSince = 0;
  }
  var mayRevive = (run, mode) => mode === "endless" && !run.tutorial && !run.revived && run.phase === "over" && run.stats.animals > 0;
  var mayDouble = (st, coins2, tutorial = false) => !tutorial && !st.doubled && coins2 > 0;

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/render/guide.js
  var TAU9 = Math.PI * 2;
  var HAND = "M-3 -1V-11.500a2.600 2.600 0 0 1 5.200 0V-3l1 .1V-4.500a2.500 2.500 0 0 1 5 0v2l1 .1a2.400 2.400 0 0 1 4.600 1v6c0 6-4.200 9.600-9.800 9.600-4.600 0-7.300-2.200-9.400-5.800L-10.500 .8a2.500 2.500 0 0 1 4-2.900Z";
  var hand = null;
  function drawGuide(g, view, run, st, word) {
    if (run.phase !== "night" || run.trail.length > 45) return;
    let list = run.animals.filter((a2) => a2.pack === st.pack && !a2.held);
    if (list.length < 2) {
      let best = null, bd = 1e9;
      for (const a2 of run.animals) {
        const edge = Math.max(0, 20 - Math.min(a2.x, 100 - a2.x)) + Math.max(0, 20 - Math.min(a2.y, 164 - a2.y)), d = Math.hypot(a2.x - run.lou.x, a2.y - run.lou.y) + edge * 3;
        if (d < bd) {
          bd = d;
          best = a2;
        }
      }
      if (!best) return;
      st.pack = best.pack;
      list = run.animals.filter((a2) => a2.pack === st.pack);
    }
    const x = list.reduce((s2, a2) => s2 + a2.x, 0) / list.length, y = list.reduce((s2, a2) => s2 + a2.y, 0) / list.length;
    const r = Math.min(24, Math.max(...list.map((a2) => Math.hypot(a2.x - x, a2.y - y))) + 8);
    st.x = st.x === void 0 ? x : st.x + (x - st.x) * 0.08;
    st.y = st.y === void 0 ? y : st.y + (y - st.y) * 0.08;
    st.r = st.r === void 0 ? r : st.r + (r - st.r) * 0.08;
    const p = view.point(st.x, st.y), l = view.point(run.lou.x, run.lou.y), s = view.s, R3 = st.r * s;
    const a0 = Math.atan2(l.y - p.y, l.x - p.x), k = Math.min(1, st.t % 2.1 / 1.6), a = a0 + k * TAU9;
    g.save();
    g.lineCap = "round";
    g.strokeStyle = "rgba(255,255,255,0.55)";
    g.lineWidth = 0.8 * s;
    g.setLineDash([
      1.8 * s,
      2.6 * s
    ]);
    g.beginPath();
    g.arc(p.x, p.y, R3, 0, TAU9);
    g.stroke();
    g.setLineDash([]);
    g.strokeStyle = C.sun;
    g.globalAlpha = 0.85;
    g.lineWidth = 1.7 * s;
    g.beginPath();
    g.arc(p.x, p.y, R3, a0, a);
    g.stroke();
    g.globalAlpha = 1;
    g.save();
    g.translate(p.x + Math.cos(a) * R3, p.y + Math.sin(a) * R3 + 11 * s * 0.42);
    g.scale(s * 0.42, s * 0.42);
    hand ||= new Path2D(HAND);
    g.fillStyle = "#fff";
    g.strokeStyle = C.ink;
    g.lineWidth = 2;
    g.lineJoin = "round";
    g.fill(hand);
    g.stroke(hand);
    g.restore();
    const px = Math.max(17, 5.6 * s), ty = p.y - R3 - px > view.oy ? p.y - R3 - px * 0.8 : p.y + R3 + px * 0.9;
    g.font = `${px}px 'Lilita One', 'Arial Black', sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "round";
    const w = g.measureText(word).width / 2 + 8, tx = Math.max(w, Math.min(view.W - w, p.x));
    g.lineWidth = px * 0.24;
    g.strokeStyle = C.ink;
    g.strokeText(word, tx, ty);
    g.fillStyle = "#fff";
    g.fillText(word, tx, ty);
    g.restore();
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/game.js
  var STEP = 1 / 60;
  var ENEMY_PETALS = {
    thorn: [
      "#ff7ad1",
      "#ffb199",
      "#ffe23d"
    ],
    biter: [
      "#ff9d1c",
      "#ffe23d",
      "#ff7a5c"
    ],
    mine: [
      "#ff9ad0",
      "#c49aff"
    ],
    crow: [
      "#8a6aff",
      "#c9b8ff"
    ]
  };
  var randomSeed = () => Math.random() * 4294967295 >>> 0;
  function createGame(env) {
    const { platform, store, audio, music, sfx, renderer, particles, screens, hud, isTouch, reducedMotion } = env;
    const settings = () => store.data.settings;
    let state = "title";
    let pausedFrom = "play", sdkPaused = false;
    let run = null, bot = null, autopilot = !!env.autopilot;
    let demo = null, demoBot = null;
    let input = null, acc = 0, time = 0, slowT = 0, slowK = 1, shake = 0, sprintWish = 0, overT = 0, overShown = false, choiceT = 0;
    let guide = null, wasCool = 0;
    let frameSum = 0, frameN = 0, slowFrames = 0;
    let mode = "endless", day = dayKey(), rival = null, said = {}, chaseWas = "";
    const ads = createAdState();
    let adBusy = false, reviveT = 0, lastOver = null;
    const later = [];
    const vibrate = (ms) => {
      if (settings().haptics) {
        try {
          navigator.vibrate?.(ms);
        } catch {
        }
      }
    };
    const addShake = (v) => {
      if (settings().shake && !reducedMotion) shake = Math.min(1, shake + v);
    };
    const slow = (sec, k) => {
      if (sec > slowT) {
        slowT = sec;
        slowK = k;
      }
    };
    const after = (sec, fn) => later.push({
      at: time + sec,
      fn
    });
    function hint(id, wait = 0) {
      if (store.data.hints[id] || autopilot) return;
      store.data.hints[id] = true;
      after(wait, () => hud.hint(t("hint." + id)));
      store.save();
    }
    const applyLook = () => {
      const l = lookOf(store.data.items);
      renderer.setLook(l.look, l.line, l.form);
    };
    const nameOf = (rv) => t("rival." + rv.id);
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
    function newDemo() {
      demo = createRun({
        seed: randomSeed()
      });
      demoBot = createBot("good", 7);
      renderer.clear();
    }
    function showTitle() {
      state = "title";
      run = null;
      bot = null;
      newDemo();
      particles.clear();
      later.length = 0;
      hud.show(false);
      renderer.setWorld("jungle", false);
      music.setWorld("jungle");
      music.setScene("menu");
      audio.setPaused(sdkPaused);
      applyLook();
      titleScreen();
    }
    function titleScreen() {
      const d = store.data, today = dayKey();
      const streak = checkStreak(d, today);
      ensureTasks(d, today);
      if (streak || d.tasks.date === today) store.save();
      const known = d.counters.runs > 0, b = d.best, rv = rivalFor(d);
      screens.title({
        best: b.score,
        night: b.night,
        keys: !isTouch(),
        rival: known ? {
          ...rv,
          name: nameOf(rv)
        } : null,
        daily: known ? dailyToday(d, today) : null,
        meta: known ? {
          level: levelOf(d.profile.xp),
          coins: d.coins,
          news: Object.fromEntries(Object.entries(d.seen).map(([k, v]) => [
            k,
            !v || k === "tasks" && d.chest.pending > 0
          ]))
        } : null
      });
      if (streak && known) hud.toast(t("streak.toast", {
        d: streak.day,
        n: streak.coins
      }));
    }
    function play(m = "endless") {
      if (adBusy) return;
      mode = m === "daily" ? "daily" : "endless";
      day = dayKey();
      const daily = mode === "daily";
      run = createRun(daily ? dailyOptions(day) : {
        seed: randomSeed(),
        tutorial: !store.data.tutorial.done,
        deck: deckOf(store.data)
      });
      bot = autopilot ? createBot("good", run.seed) : null;
      demo = null;
      lastOver = null;
      said = {};
      chaseWas = "";
      rival = run.tutorial ? null : daily ? dailyRival(day) : rivalFor(store.data);
      state = "play";
      acc = 0;
      slowT = 0;
      shake = 0;
      sprintWish = 0;
      overT = 0;
      overShown = false;
      choiceT = 0;
      wasCool = 0;
      later.length = 0;
      runStarted(ads);
      particles.clear();
      renderer.clear();
      input?.reset();
      applyLook();
      renderer.setWorld("jungle", false);
      music.setWorld("jungle");
      music.setScene("play");
      music.setLayer(1);
      music.setBoss(false);
      music.setFever(false);
      music.setLow(false);
      audio.setPaused(sdkPaused);
      screens.hide();
      hud.reset();
      hud.show(true);
      hud.layout(renderer.view);
      hud.set(run);
      guide = run.tutorial ? {
        loops: 0,
        pack: 0,
        t: 0
      } : null;
      handle(run.events);
      run.events = [];
      if (daily) after(1.9, () => hud.hint(t("twist." + run.twist)));
      showChase();
    }
    function openChoice() {
      state = "choice";
      choiceT = 0;
      hud.quiet();
      music.setScene("choice");
      sfx.night();
      screens.charms(run.offer, run.charms, run.night);
    }
    function chooseCharm(i) {
      if (state !== "choice" || choiceT < 0.25 || !run.chooseCharm(i)) return;
      sfx.pick();
      input?.reset();
      screens.hide();
      state = "play";
      music.setScene("play");
      if (run.world !== renderer.world) {
        renderer.setWorld(run.world, true);
        music.setWorld(run.world);
      }
    }
    function offerRevive() {
      state = "revive";
      reviveT = 0;
      overShown = true;
      hud.quiet();
      screens.revive(8);
    }
    async function acceptRevive() {
      if (state !== "revive" || adBusy) return;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const earned = await runAd(() => platform.showRewarded("one_more_light"));
      if (state !== "revive") return;
      ads.rewarded = true;
      if (!earned || !run.revive()) {
        finishRun();
        return;
      }
      state = "play";
      overT = 0;
      overShown = false;
      slowT = 0;
      shake = 0;
      acc = 0;
      input?.reset();
      screens.hide();
      hud.show(true);
      music.setScene("play");
      renderer.mood("cheer", 1.4);
      handle(run.events);
      run.events = [];
    }
    function declineRevive() {
      if (state === "revive" && !adBusy) finishRun();
    }
    function finishRun() {
      overShown = true;
      state = "over";
      later.length = 0;
      hud.show(false);
      const d = store.data, s = run.stats, daily = mode === "daily", r = {
        score: run.score,
        night: run.night,
        time: run.t,
        stats: s,
        daily
      };
      const rec = recordRun(d, r);
      const rv = daily ? null : run.tutorial && r.score <= rivalFor(d).score ? null : recordRival(d, r.score);
      const dayRes = daily ? recordDaily(d, r, day) : null;
      const rewards = applyRun(d, r, dayKey());
      runFinished(ads);
      const newBest = daily ? dayRes.newBest : rec.newBest;
      store.save(0);
      // TODO SDK: Spielstand senden: Bestwert an YouTube (sendScore)
      if (rec.newBest) platform.sendScore(d.best.score);
      const shownRival = daily ? dayRes.rival : rv;
      if (shownRival) {
        shownRival.name = nameOf(shownRival);
        if (shownRival.next) shownRival.next.name = nameOf(shownRival.next);
      }
      lastOver = {
        coins: rewards.coins,
        newBest,
        tutorial: run.tutorial
      };
      screens.over({
        ...r,
        best: daily ? dayRes.best : d.best.score,
        newBest,
        animals: s.animals,
        bestLoop: s.bestLoop,
        combo: s.bestCombo,
        by: run.overBy,
        tip: tipFor(s),
        rival: shownRival,
        rewards,
        canDouble: adsAvailable(platform) && mayDouble(ads, rewards.coins, run.tutorial)
      });
    }
    async function doubleCoins() {
      if (state !== "over" || adBusy || !lastOver || !mayDouble(ads, lastOver.coins, lastOver.tutorial)) return null;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const earned = await runAd(() => platform.showRewarded("double_coins"));
      if (!earned) return {
        earned: false
      };
      ads.rewarded = true;
      ads.doubled = true;
      store.data.coins += lastOver.coins;
      store.save(0);
      sfx.coin();
      return {
        earned: true,
        coins: lastOver.coins * 2
      };
    }
    async function leaveOver(next) {
      if (adBusy) return;
      if (state === "over" && adsAvailable(platform) && mayShowInterstitial(ads, {
        newBest: !!lastOver?.newBest
      })) {
        interstitialShown(ads);
        // TODO SDK: Werbung: Interstitial nur zwischen zwei Runden (ytgame.ads)
        await runAd(() => platform.showInterstitial());
      }
      next();
    }
    function chest(then) {
      const r = openChest(store.data);
      if (!r) return;
      store.save(0);
      sfx.win();
      screens.chest(r, then);
    }
    function showChase() {
      const best = mode === "daily" ? dailyToday(store.data, day).best : store.data.best.score;
      const c = run.tutorial ? null : chaseOf(run.score, said.rival ? null : rival, best);
      const key = c ? c.kind + c.score : "";
      if (key === chaseWas) return;
      chaseWas = key;
      hud.chase(!c ? "" : c.kind === "rival" ? `<span style="color:${RIVAL[c.id]}">${ICONS.noxa}</span>${formatNumber(c.score)}` : `${ICONS.star}${formatNumber(c.score)}`);
    }
    function competition() {
      const best = mode === "daily" ? 0 : store.data.best.score;
      if (rival && !said.rival) {
        if (!said.hello && run.score > rival.score * 0.35 && run.phase === "night") {
          said.hello = true;
          noxa();
        }
        if (run.score > rival.score) {
          said.rival = true;
          hud.banner(t("banner.rival"), "gold");
          sfx.win();
          renderer.mood("cheer", 2);
        }
      }
      if (best > 0 && !said.best && run.score > best && !run.tutorial) {
        said.best = true;
        after(said.rival ? 0.1 : 0, () => {
          hud.banner(t("banner.record"), "gold");
          sfx.record();
        });
      }
      showChase();
    }
    function noxa() {
      renderer.noxa();
      after(0.9, () => particles.text(26, FIELD.h - 9, t("noxa.hello"), "#e3b8ff", 6, 1.9));
    }
    function tipFor(s) {
      const per = s.animals / Math.max(1, s.loops);
      if (run.night > 9) return null;
      if (run.overBy !== "dark") return s.tears > 4 ? "tip.tear" : "tip.hurt";
      if (per < 2) return "tip.small";
      if (s.mixed > s.pure * 1.5) return "tip.mixed";
      return s.bestCombo < 5 ? "tip.combo" : "tip.dark";
    }
    function togglePause() {
      if (adBusy) return;
      if (state === "play" || state === "choice") {
        if (state === "play" && run.phase === "over") return;
        pausedFrom = state;
        state = "paused";
        audio.setPaused(true);
        input?.reset();
        hud.quiet();
        screens.pause();
      } else if (state === "paused") resume();
    }
    function resume() {
      if (state !== "paused") return;
      audio.setPaused(sdkPaused);
      input?.reset();
      state = pausedFrom;
      if (state === "choice") {
        screens.charms(run.offer, run.charms, run.night);
        choiceT = 1;
      } else screens.hide();
    }
    function handle(events) {
      for (const e of events) {
        switch (e.type) {
          case "night": {
            renderer.setWorld(e.world, true);
            music.setWorld(e.world);
            if (e.changed) hud.banner(t("world." + e.world), "", `${t("banner.night", {
              n: e.night
            })} \xB7 ${t("banner.goal", {
              n: e.goal
            })}`);
            else hud.banner(t("banner.night", {
              n: e.night
            }), "", t("banner.goal", {
              n: e.goal
            }));
            if (e.night > 1) sfx.night();
            break;
          }
          case "loop": {
            renderer.loop({
              poly: e.poly,
              n: e.n,
              color: run.fever > 0 ? RAINBOW[Math.floor(time * 7) % 6] : e.echo ? "#7dffe0" : void 0
            }, time);
            if (e.n) {
              renderer.fly(e.got);
              sfx.loop(e.n, e.combo, e.pure);
              e.got.slice(0, 5).forEach((a, i) => sfx.animal(a.kind, i));
              for (const a of e.got) particles.spark(a.x, a.y, ANIMAL_COLORS[a.kind][3], e.n > 8 ? 4 : 7, 38);
              const cheer = e.n >= 12 ? 4 : e.n >= 9 ? 3 : e.n >= 6 ? 2 : e.n >= 4 ? 1 : 0;
              particles.text(e.x, e.y, `+${formatNumber(e.points)}`, e.pure && e.n > 2 ? C.sun : "#ffffff", Math.min(15, 6 + e.n * 0.8), 1.05, 4, cheer ? {
                str: t("pop.good" + cheer),
                color: "#7dffd0",
                size: 5 + cheer
              } : null);
              for (const a of e.got) if (a.shiny) {
                particles.text(a.x, a.y, t("pop.shiny"), "#fff0a0", 7, 1.6, 15);
                particles.petals(a.x, a.y, [
                  "#fff",
                  "#ffe23d",
                  "#7dffe0"
                ], 18);
                sfx.win();
              }
              hud.gain();
              if (e.n >= 5) {
                slow(0.16 + Math.min(0.2, e.n * 0.014), 0.35);
                addShake(0.16 + Math.min(0.4, e.n * 0.03));
                renderer.mood("cheer", 1.1);
                vibrate(20 + e.n * 3);
              } else if (e.n >= 3) renderer.mood("cheer", 0.7);
              if (!e.pure && e.n >= 3) hint("mixed", 0.7);
              if (guide && e.n) guide.loops++;
            } else if (!e.banished && !e.bossHit) sfx.empty();
            break;
          }
          case "fizzle":
            renderer.loop({
              poly: e.poly,
              n: 0,
              color: C.danger
            }, time);
            particles.text(e.x, e.y, t("pop.fizzle"), "#ff8a94", 6.5, 1.1, 8);
            particles.ring(e.x, e.y, "#ff9ad0", 14);
            particles.spark(e.x, e.y, C.danger, 16, 60);
            sfx.fizzle();
            hint("mine", 0.4);
            addShake(0.2);
            break;
          case "tear":
          case "nibble":
            renderer.burn(e.line);
            particles.spark(e.x, e.y, C.danger, e.type === "tear" ? 12 : 6, 45);
            sfx.tear(e.type === "tear");
            hint("tear", 0.2);
            break;
          case "armor":
            particles.text(e.x, e.y, t("pop.armor"), "#9fd6ff", 6, 1, 6);
            particles.ring(e.x, e.y, "#9fd6ff", 9);
            sfx.banish();
            break;
          case "warn":
            if (e.kind !== "crow") {
              sfx.warn();
              if (e.kind === "thorn") hint("enemy", 4);
            }
            break;
          case "banish":
            particles.petals(e.x, e.y, ENEMY_PETALS[e.kind], e.calm ? 9 : 16);
            particles.ring(e.x, e.y, "#ffd9ec", 9);
            if (!e.calm) sfx.banish();
            break;
          case "steal":
            particles.text(e.x, e.y, t("pop.steal"), "#c9b8ff", 6, 1.1, 8);
            sfx.steal();
            hint("steal", 0.2);
            break;
          case "blink":
            particles.spark(e.x, e.y, ANIMAL_COLORS.fox[3], 5, 22);
            break;
          case "spawn":
            if (e.kind === "beetle") particles.ring(e.x, e.y, "#ffdf5e", 10, 0.7);
            break;
          case "sprint":
            sfx.sprint();
            particles.ring(e.x, e.y, WORLD_COLORS[run.world].accent, 9, 0.35);
            break;
          case "hurt":
            sfx.hurt();
            addShake(0.8);
            vibrate(90);
            slow(0.2, 0.3);
            particles.spark(e.x, e.y, C.heart, 18, 70);
            particles.ring(e.x, e.y, C.heart, 16);
            renderer.mood("ouch", 0.9);
            break;
          case "fever":
            music.setFever(e.on);
            if (e.on) {
              sfx.fever();
              hud.banner(t("banner.fever"), run.stats.fevers > 1 ? "gold mini" : "gold");
              particles.ring(run.lou.x, run.lou.y, "#ffe23d", 40, 0.8);
              renderer.mood("cheer", 2);
              slow(0.3, 0.35);
              vibrate(50);
            }
            break;
          case "comboLost":
            if (e.combo >= 3) particles.text(run.lou.x, run.lou.y, `\xD7${e.combo}`, "#8fb4c0", 5, 0.7, 11);
            break;
          case "lowLight":
            sfx.low();
            hint("low");
            break;
          case "boss":
            music.setBoss(true);
            sfx.boss();
            addShake(0.4);
            hud.banner(t("boss." + e.kind), renderer.view.Y(e.x, e.y) < renderer.view.H * 0.52 ? "boss low" : "boss", t("boss.hint", {
              n: run.boss.hpMax
            }));
            break;
          case "bossAim":
            sfx.aim();
            break;
          case "bossGo":
            sfx.go();
            break;
          case "bossLand":
            sfx.go();
            addShake(0.35);
            particles.ring(e.x, e.y, "#ffffff", 18, 0.45);
            break;
          case "bossHit":
            sfx.bossHit();
            addShake(0.5);
            slow(0.35, 0.25);
            vibrate(50);
            particles.ring(e.x, e.y, C.sun, 24, 0.7);
            particles.petals(e.x, e.y, [
              "#ffe23d",
              "#ff7ad1",
              "#7dffe0"
            ], 22);
            renderer.mood("cheer", 1);
            break;
          case "bossDown":
            music.setBoss(false);
            sfx.win();
            slow(0.8, 0.3);
            addShake(0.7);
            vibrate(150);
            hud.banner(t("banner.bossDown"), "gold", t("banner.heart"));
            for (let i = 0; i < 4; i++) particles.petals(e.x + (i % 2 ? 7 : -7), e.y + (i > 1 ? 7 : -7), [
              "#ffe23d",
              "#ff7ad1",
              "#7dffe0",
              "#c49aff",
              "#ffffff"
            ], 20);
            particles.ring(e.x, e.y, "#ffe23d", 60, 1.1);
            renderer.mood("cheer", 3);
            break;
          case "nightClear":
            particles.ring(run.lou.x, run.lou.y, "#7dffe0", 50, 0.9);
            renderer.mood("cheer", 2);
            break;
          case "revive":
            particles.ring(run.lou.x, run.lou.y, "#ffe23d", 50, 0.9);
            break;
          case "over":
            music.setScene("over");
            sfx.over();
            slow(1, 0.35);
            addShake(0.5);
            break;
          default:
        }
      }
    }
    function stepDemo(dt) {
      acc += dt;
      while (acc >= STEP) {
        acc -= STEP;
        if (demo.phase === "choice") demo.chooseCharm(demoBot.chooseCharm(demo.offer, demo));
        demo.step(STEP, demoBot.input(demo, STEP));
        for (const e of demo.events) if (e.type === "loop") {
          renderer.loop({
            poly: e.poly,
            n: 0
          }, time);
          renderer.fly(e.got);
        } else if (e.type === "banish") particles.petals(e.x, e.y, ENEMY_PETALS[e.kind], 8);
        if (demo.world !== renderer.world) renderer.setWorld(demo.world, true);
        if (demo.phase === "over" || demo.night > 6) {
          newDemo();
          renderer.setWorld("jungle", true);
        }
      }
      particles.update(dt);
    }
    function advance(dt) {
      time += dt;
      ads.sessionTime += dt;
      if (state === "title") {
        stepDemo(dt);
        return;
      }
      if (state === "choice") {
        choiceT += dt;
        particles.update(dt);
        if (autopilot && choiceT > 0.8) chooseCharm(bot.chooseCharm(run.offer, run));
        return;
      }
      if (state === "revive") {
        particles.update(dt);
        if (!adBusy) {
          reviveT += dt;
          if (reviveT > 8) finishRun();
        }
        return;
      }
      if (state !== "play") {
        if (state === "over") particles.update(dt);
        return;
      }
      slowT = Math.max(0, slowT - dt);
      const k = slowT > 0 ? slowK : 1;
      acc += dt * k;
      sprintWish = Math.max(0, sprintWish - dt);
      const v = renderer.view;
      const at = input ? input.vector(v.point(run.lou.x, run.lou.y), v.s) : {
        x: 0,
        y: 0
      };
      let steps = 0;
      while (acc >= STEP && steps < 8) {
        acc -= STEP;
        steps++;
        let want;
        if (bot) want = bot.input(run, STEP);
        else {
          const d = v.dir(at.x, at.y);
          want = {
            x: d.x,
            y: d.y,
            sprint: sprintWish > 0 && run.lou.cool <= 0
          };
          if (want.sprint) sprintWish = 0;
        }
        run.step(STEP, want);
        handle(run.events);
        if (run.phase === "choice") break;
      }
      if (steps >= 8) acc = 0;
      if (run.phase === "choice") {
        run.events = [];
        hud.set(run, 0);
        openChoice();
        return;
      }
      if (wasCool > 0 && run.lou.cool <= 0) sfx.ready();
      wasCool = run.lou.cool;
      particles.update(dt * k);
      shake = Math.max(0, shake - dt * 2.6);
      music.setLayer(run.phase === "break" ? 1 : run.combo >= 5 ? 3 : run.combo >= 2 || run.stats.loops > 2 ? 2 : 1);
      music.setLow(run.light < LIGHT.low && run.phase !== "over");
      hud.set(run, dt);
      competition();
      if (input && settings().controls !== "anywhere") hud.stick(input.stick, at);
      while (later.length && later[0].at <= time) later.shift().fn();
      if (guide) {
        guide.t += dt;
        if (guide.loops >= 3 || run.t > 40) guide = null;
      }
      if (run.phase === "over" && !overShown) {
        overT += dt;
        if (overT > 1.25) {
          if (adsAvailable(platform) && mayRevive(run, mode)) offerRevive();
          else finishRun();
        }
      }
    }
    function render(dt = STEP) {
      const r = state === "title" ? demo : run;
      if (!r) return;
      const s = shake * shake * 11, a = time * 47;
      const frozen = state === "paused" || state === "choice" || state === "revive";
      renderer.render(r, {
        time,
        dt: frozen ? 0 : dt,
        particles,
        calm: state === "title",
        shake: s > 0.2 ? {
          x: Math.sin(a) * s,
          y: Math.cos(a * 1.3) * s
        } : null,
        noText: !!env.noText,
        combo: state !== "title" && run.phase !== "over" ? run.combo : 0,
        after: guide && state === "play" ? (g, view) => drawGuide(g, view, run, guide, t(guide.loops ? "tut.more" : "tut.circle")) : null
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
        if (q !== "low") renderer.setQuality(q === "high" ? "medium" : "low");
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
      setNoText(v) {
        env.noText = v;
      },
      get mode() {
        return mode;
      },
      get adBusy() {
        return adBusy;
      },
      get ads() {
        return ads;
      },
      showTitle,
      titleScreen,
      play: () => play("endless"),
      playDaily: () => play("daily"),
      restart: () => leaveOver(() => play(mode)),
      toMenu: () => leaveOver(showTitle),
      acceptRevive,
      declineRevive,
      doubleCoins,
      chest,
      noxa,
      wear(id) {
        if (wear(store.data.items, id)) {
          store.save();
          applyLook();
          sfx.pick();
        }
      },
      buy(id) {
        if (!buy(store.data, id)) return false;
        wear(store.data.items, id);
        store.save(0);
        applyLook();
        sfx.win();
        return true;
      },
      ensureTasks() {
        if (ensureTasks(store.data)) store.save();
      },
      markSeen(k) {
        if (store.data.seen[k] === false) {
          store.data.seen[k] = true;
          store.save();
        }
      },
      resume,
      togglePause,
      chooseCharm,
      advance,
      render,
      measure,
      sprint() {
        if (state === "play") sprintWish = 0.22;
      },
      layout() {
        if (renderer.resize()) hud.layout(renderer.view);
      },
      sdkPause() {
        sdkPaused = true;
        if (state === "play" || state === "choice") togglePause();
        audio.setPaused(true);
      },
      sdkResume() {
        sdkPaused = false;
        audio.setPaused(state === "paused");
      },
      setAutopilot(v) {
        autopilot = !!v;
        bot = autopilot && run ? createBot("good", run.seed) : null;
        return autopilot;
      },
      FIELD
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/LOOPARD/src/main.js
  async function boot() {
    const app = document.getElementById("app");
    const canvas = document.getElementById("world");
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
    const isTouch = () => matchMedia("(pointer: coarse)").matches;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const audio = createAudioEngine();
    // TODO SDK: Ton: YouTube-Stummschaltung beachten (isAudioEnabled)
    audio.setPlatformEnabled(platform.isAudioEnabled());
    // TODO SDK: Ton: auf YouTube-Stummschaltung reagieren (onAudioEnabledChange)
    platform.onAudioEnabledChange((v) => audio.setPlatformEnabled(v));
    audio.setVolumes(settings.music, settings.sfx);
    audio.start();
    const music = createMusic(audio);
    const sfx = createSfx(audio, music);
    music.start();
    let renderer;
    try {
      renderer = createRenderer(canvas);
    } catch (e) {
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
      onPlay: () => game.play(),
      onDaily: () => game.playDaily(),
      onAgain: () => game.restart(),
      onResume: () => game.resume(),
      onRestart: () => game.restart(),
      onMenu: () => game.toMenu(),
      onRevive: () => game.acceptRevive(),
      onNoRevive: () => game.declineRevive(),
      onDouble: () => game.doubleCoins(),
      onChest: (then) => game.chest(then),
      onWear: (id) => game.wear(id),
      onBuy: (id) => game.buy(id),
      onCoin: () => sfx.coin(),
      onLevelUp: () => sfx.night(),
      save: () => store.data,
      markSeen: (k) => game.markSeen(k),
      ensureTasks: () => game.ensureTasks(),
      onCharm: (i) => game.chooseCharm(i),
      onRecord: () => sfx.record(),
      getSettings: () => ({ ...store.data.settings }),
      onSetting: (key, value) => {
        store.data.settings[key] = value;
        if (key === "music" || key === "sfx") audio.setVolumes(store.data.settings.music, store.data.settings.sfx);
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
      heroLook: () => lookOf(store.data.items),
      canVibrate: () => typeof navigator !== "undefined" && typeof navigator.vibrate === "function",
      debugAvailable: () => !platform.isPlayables
    });
    const hud = createHud(app, { onPause: () => game.togglePause() });
    const particles = createParticles();
    const params = new URLSearchParams(location.search);
    game = createGame({
      app,
      platform,
      store,
      audio,
      music,
      sfx,
      renderer,
      particles,
      screens,
      hud,
      isTouch,
      reducedMotion,
      autopilot: !platform.isPlayables && params.get("autopilot") === "1"
    });
    const input = createInput(app, {
      onAnyPress: () => audio.unlock(),
      mode: () => game.state === "play" ? store.data.settings.controls : "anywhere",
      onSprint: () => game.sprint(),
      onSpace: () => {
        if (screens.current) screens.primary()?.click();
        else game.sprint();
      },
      onEnter: () => screens.primary()?.click(),
      onPause: () => {
        if (game.paused ? screens.current === "settings" : game.state === "title" && screens.current !== "title") {
          screens.back();
          return;
        }
        game.togglePause();
      },
      onRestart: () => {
        if (game.paused || game.state === "over") game.restart();
      },
      onPick: (i) => game.chooseCharm(i)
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
    let last = 0;
    let debugApi = null;
    function frame(now) {
      requestAnimationFrame(frame);
      if (game.sdkPaused) {
        last = 0;
        return;
      }
      const dt = last ? Math.min(0.05, (now - last) / 1e3) : 1 / 60;
      last = now;
      if (debugApi && debugApi.freeze) {
        game.render(0);
        return;
      }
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
            const i = availableLanguages.indexOf(languageCode());
            const next = availableLanguages[(i + 1) % availableLanguages.length];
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
      window.__loopard = debugApi = {
        game,
        platform,
        store,
        renderer,
        audio,
        music,
        particles,
        screens,
        hud,
        input,
        freeze: params.get("freeze") === "1",
        advance: (n = 1, dt = 1 / 60) => {
          for (let i = 0; i < n; i++) {
            game.advance(dt);
            game.render(dt);
          }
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
