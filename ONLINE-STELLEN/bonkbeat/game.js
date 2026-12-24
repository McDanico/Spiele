// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/render/palette.js
  var INK = "#2a1048";
  var PAPER = "#fff1d6";
  var PAPER_DARK = "#f1d9ae";
  var CORAL = "#ff5d5d";
  var YELLOW = "#ffcf33";
  var NOTE = {
    bonk: {
      fill: "#6a2fe0",
      light: "#a57bff",
      dark: "#3a1496"
    },
    tak: {
      fill: "#ffc21f",
      light: "#ffe98a",
      dark: "#b06a00"
    },
    one: {
      fill: "#ff5d5d",
      light: "#ffa79b",
      dark: "#a81f3a"
    }
  };
  var JUDGE = {
    perfect: "#ffd93b",
    good: "#7df0c8",
    bad: "#ff6b7d",
    info: "#ffffff"
  };
  var TURN = {
    monster: "#ff5d5d",
    you: "#2f9dff",
    wait: "#b79be0",
    roll: "#ffb400"
  };
  var WORLD = {
    garage: {
      sky: [
        "#3b1a86",
        "#7a2fc0"
      ],
      wall: "#5a28a8",
      line: "#46209a",
      accent: "#ff7a59",
      accent2: "#ffd23f",
      floor: [
        "#d9573f",
        "#8f2a4c"
      ],
      crowd: "#1d0a3d",
      beams: [
        "#ffd23f",
        "#ff7ab8",
        "#8f7bff"
      ],
      low: [
        "#4a1c8f",
        "#25104f"
      ]
    },
    jungle: {
      sky: [
        "#1b1f6e",
        "#0f7a78"
      ],
      wall: "#0d5a62",
      line: "#0a474f",
      accent: "#ff8a4a",
      accent2: "#c8f04a",
      floor: [
        "#c9772f",
        "#6e2f4d"
      ],
      crowd: "#0d1638",
      beams: [
        "#c8f04a",
        "#ffcf5a",
        "#54e0c0"
      ],
      low: [
        "#17505e",
        "#132050"
      ]
    },
    ice: {
      sky: [
        "#4353c8",
        "#a4b8ff"
      ],
      wall: "#7d92ee",
      line: "#6379dd",
      accent: "#ff7fb0",
      accent2: "#e8fbff",
      floor: [
        "#dff4ff",
        "#8a8fe0"
      ],
      crowd: "#27246e",
      beams: [
        "#e8fbff",
        "#ff9ccb",
        "#9fd8ff"
      ],
      low: [
        "#4c55bd",
        "#2b2a78"
      ]
    },
    volcano: {
      sky: [
        "#3a0d3f",
        "#c23a34"
      ],
      wall: "#5c1640",
      line: "#430e34",
      accent: "#ff8a1f",
      accent2: "#ffe04a",
      floor: [
        "#7b2b46",
        "#35102f"
      ],
      crowd: "#1e0620",
      beams: [
        "#ffb02e",
        "#ff5a3c",
        "#ffe04a"
      ],
      low: [
        "#5e1838",
        "#280a26"
      ]
    },
    space: {
      sky: [
        "#160a45",
        "#5a1c9e"
      ],
      wall: "#2b1270",
      line: "#3a1c8c",
      accent: "#ff5fd0",
      accent2: "#6af2ff",
      floor: [
        "#b44df0",
        "#3a1a96"
      ],
      crowd: "#0d0530",
      beams: [
        "#ff5fd0",
        "#6af2ff",
        "#fff07a"
      ],
      low: [
        "#3a1688",
        "#160a45"
      ]
    }
  };
  var MON = {
    blobbo: [
      "#ff6f91",
      "#c22f63",
      "#ffb3c4",
      "#ffe27a"
    ],
    zottel: [
      "#8a5cf0",
      "#4d25a8",
      "#bfa2ff",
      "#ffb347"
    ],
    grumm: [
      "#8c3b5e",
      "#4a1838",
      "#c46a8c",
      "#f4ecff"
    ],
    quakko: [
      "#58c94a",
      "#1f7d3c",
      "#b8f28a",
      "#ff7a59"
    ],
    schnapp: [
      "#3fae5a",
      "#1c6b45",
      "#e84a7a",
      "#fff1d6"
    ],
    tuka: [
      "#ff8a2b",
      "#b0441a",
      "#ffd23f",
      "#2f7de0"
    ],
    pingo: [
      "#2f3f9e",
      "#1a2262",
      "#f4f8ff",
      "#ff8a3c"
    ],
    brrr: [
      "#8fdcff",
      "#3f8fd8",
      "#e6faff",
      "#ff7fb0"
    ],
    schneck: [
      "#f2a6c8",
      "#b4588f",
      "#ffd9ea",
      "#6f8dff"
    ],
    klunk: [
      "#6d4a5e",
      "#3a2236",
      "#94707f",
      "#ff9a2e"
    ],
    funki: [
      "#ff7a1f",
      "#d1301f",
      "#ffe04a",
      "#5a0f2a"
    ],
    knips: [
      "#e8443a",
      "#8e1a35",
      "#ff9477",
      "#ffe9c9"
    ],
    zyklo: [
      "#3fd0b8",
      "#14786f",
      "#a9f7e4",
      "#ff5fd0"
    ],
    robob: [
      "#9aa6d8",
      "#4a5592",
      "#dfe5ff",
      "#ffcf33"
    ],
    kreiso: [
      "#ffb84d",
      "#b8602a",
      "#ffe3a1",
      "#ff5fd0"
    ]
  };
  var BODY = {
    std: [
      "#3aa0ff",
      "#1b5fc4",
      "#a9dcff"
    ],
    mint: [
      "#35cfa5",
      "#138064",
      "#b6f7e2"
    ],
    coral: [
      "#ff7469",
      "#bd3443",
      "#ffc9b8"
    ],
    sun: [
      "#ffc52e",
      "#c07a0a",
      "#fff0a8"
    ],
    plum: [
      "#9a56e8",
      "#5a25a5",
      "#ddc0ff"
    ],
    leaf: [
      "#7cc93e",
      "#3f7f1d",
      "#dcf7ae"
    ],
    rose: [
      "#ff7fc0",
      "#bd3a86",
      "#ffd3ea"
    ],
    night: [
      "#3b4283",
      "#1c2050",
      "#9aa6ea"
    ],
    chrome: [
      "#c9d3ea",
      "#76819f",
      "#ffffff"
    ],
    gold: [
      "#ffd23f",
      "#b27700",
      "#fffbd0"
    ],
    shadow: [
      "#3a2350",
      "#1a0c2a",
      "#8f5cff"
    ]
  };
  var DRUM = {
    std: [
      "#ff5d5d",
      "#a82a49",
      "#ffe9c4"
    ],
    wood: [
      "#c98444",
      "#7a431c",
      "#ffe0ad"
    ],
    mint: [
      "#2fc9a3",
      "#12765f",
      "#eafff7"
    ],
    steel: [
      "#a8b4d4",
      "#58648c",
      "#ffffff"
    ],
    bongo: [
      "#e2a04a",
      "#7f4a1a",
      "#fff0cc"
    ],
    electro: [
      "#4a3cf0",
      "#241a8c",
      "#7df9ff"
    ],
    gong: [
      "#ffc93c",
      "#a86a08",
      "#fff7c4"
    ],
    toy: [
      "#ff8fd0",
      "#b43f8a",
      "#c8f7ff"
    ],
    thunder: [
      "#4b2a78",
      "#200f3d",
      "#ffe14d"
    ]
  };
  var MALLET = {
    std: [
      "#ffe0ad",
      "#ffcf33",
      "#ff5d5d"
    ],
    mint: [
      "#eafff7",
      "#35cfa5",
      "#ffffff"
    ],
    berry: [
      "#ffd9ea",
      "#e8447f",
      "#ffd9ea"
    ],
    carrot: [
      "#5fbf4a",
      "#ff8a2b",
      "#ffb56b"
    ],
    candy: [
      "#ffffff",
      "#ff5d8f",
      "#ffffff"
    ],
    bone: [
      "#fff6e2",
      "#fff6e2",
      "#e0cba6"
    ],
    star: [
      "#7a3cf0",
      "#ffe14d",
      "#fff7c4"
    ],
    comet: [
      "#ffffff",
      "#6af2ff",
      "#ff5fd0"
    ],
    gold: [
      "#ffe58a",
      "#ffd23f",
      "#fffbd0"
    ]
  };
  var LIGHTS = {
    std: null,
    sunset: [
      "#ff8a4a",
      "#ff5d8f",
      "#ffd23f"
    ],
    ocean: [
      "#4ad8ff",
      "#4a7bff",
      "#a0fff0"
    ],
    candy: [
      "#ff8fd0",
      "#ffe98a",
      "#8ff0ff"
    ],
    lime: [
      "#c8f04a",
      "#5fe08a",
      "#fff07a"
    ],
    royal: [
      "#c79bff",
      "#ffd23f",
      "#8f5cff"
    ],
    disco: [
      "#ff5f5f",
      "#ffd23f",
      "#4ad8ff",
      "#8dff7a",
      "#ff7af0"
    ]
  };
  var NATIONS = {
    de: [
      "h",
      "#1b1b1b",
      "#e2001a",
      "#ffcc00"
    ],
    at: [
      "h",
      "#ed2939",
      "#ffffff",
      "#ed2939"
    ],
    fr: [
      "v",
      "#2142ab",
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
    be: [
      "v",
      "#1b1b1b",
      "#fae042",
      "#ed2939"
    ],
    ie: [
      "v",
      "#169b62",
      "#ffffff",
      "#ff883e"
    ],
    ro: [
      "v",
      "#002b7f",
      "#fcd116",
      "#ce1126"
    ],
    ng: [
      "v",
      "#008751",
      "#ffffff",
      "#008751"
    ],
    id: [
      "h",
      "#ce1126",
      "#ffffff"
    ],
    pe: [
      "v",
      "#d91023",
      "#ffffff",
      "#d91023"
    ],
    co: [
      "h",
      "#fcd116",
      "#003893",
      "#ce1126"
    ],
    hu: [
      "h",
      "#cd2a3e",
      "#ffffff",
      "#436f4d"
    ]
  };
  var RARITY = {
    common: "#b79be0",
    rare: "#38a7ff",
    epic: "#e04ad8",
    legendary: "#ffb400"
  };
  var MEDAL = [
    "#cdb9e4",
    "#d98a4a",
    "#c9d3ea",
    "#ffc93c"
  ];
  var CONFETTI = [
    "#ff5d5d",
    "#ffcf33",
    "#7a3cf0",
    "#38a7ff",
    "#ffffff",
    "#17c7a4"
  ];

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/meta/cosmetics.js
  var HAT_KEYS = [
    "none",
    "band",
    "cap",
    "party",
    "crown",
    "phones",
    "top",
    "cowboy",
    "viking",
    "mush",
    "punk",
    "halo",
    "disco"
  ];
  var R = {
    body: {
      std: 0,
      mint: 0,
      coral: 0,
      sun: 1,
      plum: 1,
      leaf: 0,
      rose: 1,
      night: 2,
      chrome: 2,
      gold: 3,
      shadow: 3
    },
    drum: {
      std: 0,
      wood: 0,
      mint: 0,
      bongo: 1,
      steel: 1,
      toy: 1,
      electro: 2,
      gong: 2,
      thunder: 3
    },
    mallet: {
      std: 0,
      mint: 0,
      berry: 0,
      carrot: 1,
      candy: 1,
      bone: 1,
      star: 2,
      comet: 2,
      gold: 3
    },
    hat: {
      none: 0,
      band: 0,
      cap: 0,
      party: 0,
      phones: 1,
      cowboy: 1,
      mush: 1,
      top: 1,
      viking: 2,
      punk: 2,
      halo: 2,
      disco: 3,
      crown: 3
    },
    lights: {
      std: 0,
      sunset: 0,
      ocean: 1,
      lime: 1,
      candy: 1,
      royal: 2,
      disco: 3
    }
  };
  var RARITY_ORDER = [
    "common",
    "rare",
    "epic",
    "legendary"
  ];
  var PRICE = {
    common: 150,
    rare: 600,
    epic: 1800,
    legendary: 5e3
  };
  var SLOTS = [
    "drum",
    "mallet",
    "body",
    "hat",
    "lights",
    "flag"
  ];
  var src = {
    body: Object.keys(BODY),
    drum: Object.keys(DRUM),
    mallet: Object.keys(MALLET),
    hat: HAT_KEYS,
    lights: Object.keys(LIGHTS)
  };
  var ITEMS = [
    ...SLOTS.filter((s) => s !== "flag").flatMap((slot) => src[slot].map((key) => ({
      id: slot + "_" + key,
      slot,
      key,
      rarity: RARITY_ORDER[R[slot][key] || 0]
    }))),
    {
      id: "flag_none",
      slot: "flag",
      key: "none",
      rarity: "common"
    },
    ...Object.keys(NATIONS).map((key) => ({
      id: "flag_" + key,
      slot: "flag",
      key,
      rarity: "common"
    }))
  ];
  var BY_ID = Object.fromEntries(ITEMS.map((i) => [
    i.id,
    i
  ]));
  var DEFAULTS = {
    drum: "drum_std",
    mallet: "mallet_std",
    body: "body_std",
    hat: "hat_none",
    lights: "lights_std",
    flag: "flag_none"
  };
  var LEVEL_UNLOCKS = [
    "hat_band",
    "mallet_mint",
    "drum_wood",
    "flag_de",
    "body_mint",
    "hat_cap",
    "lights_sunset",
    "mallet_carrot",
    "drum_bongo",
    "flag_ch0",
    "body_sun",
    "hat_phones",
    "mallet_star",
    "lights_royal",
    "drum_electro",
    "hat_viking",
    "body_chrome",
    "drum_gong",
    "mallet_gold",
    "hat_crown",
    "body_gold",
    "lights_disco",
    "drum_thunder"
  ].map((id) => id === "flag_ch0" ? "flag_at" : id);
  var EACH = 15;
  var unlockLevel = (i) => i < EACH ? i + 2 : EACH + 1 + 2 * (i - EACH + 1);
  var unlockForLevel = (level) => LEVEL_UNLOCKS.find((_, i) => unlockLevel(i) === level) || null;
  var levelOfUnlock = (id) => {
    const i = LEVEL_UNLOCKS.indexOf(id);
    return i < 0 ? null : unlockLevel(i);
  };
  var defaultCosmetics = () => ({
    owned: Object.values(DEFAULTS),
    equipped: {
      ...DEFAULTS
    }
  });
  function ensureCosmetics(c) {
    c.owned = (Array.isArray(c.owned) ? c.owned : []).filter((id, i, l) => BY_ID[id] && l.indexOf(id) === i);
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
  function buy(save, id) {
    const it = BY_ID[id];
    if (!it || save.cosmetics.owned.includes(id) || save.coins < PRICE[it.rarity]) return false;
    save.coins -= PRICE[it.rarity];
    save.cosmetics.owned.push(id);
    return equip(save.cosmetics, id);
  }
  function randomUnowned(c, rnd = Math.random) {
    const left = ITEMS.filter((i) => i.rarity !== "legendary" && !c.owned.includes(i.id));
    if (!left.length) return null;
    const w = {
      common: 6,
      rare: 4,
      epic: 1.6
    };
    let r = rnd() * left.reduce((s, i) => s + w[i.rarity], 0);
    for (const i of left) {
      r -= w[i.rarity];
      if (r <= 0) return i.id;
    }
    return left[left.length - 1].id;
  }
  function lookOf(c, tryOn = {}) {
    const eq = {
      ...c?.equipped || DEFAULTS,
      ...tryOn
    }, key = (s) => (BY_ID[eq[s]] || BY_ID[DEFAULTS[s]]).key;
    return {
      body: key("body"),
      drum: key("drum"),
      mallet: key("mallet"),
      hat: key("hat"),
      lights: key("lights"),
      flag: key("flag") === "none" ? null : key("flag")
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/core/data.js
  var TICKS = 12;
  var BEATS = 4;
  var HEARTS = 5;
  var WINDOW = {
    perfect: 0.055,
    good: 0.11,
    outer: 0.19,
    helpPerfect: [
      0.08,
      0.068,
      0.06
    ],
    helpGood: [
      0.165,
      0.145,
      0.125
    ]
  };
  var windowsFor = (level) => ({
    perfect: WINDOW.helpPerfect[level - 1] ?? WINDOW.perfect,
    good: WINDOW.helpGood[level - 1] ?? WINDOW.good,
    outer: Math.max(WINDOW.outer, (WINDOW.helpGood[level - 1] ?? 0) + 0.04)
  });
  var TEMPO = {
    base: 96,
    span: 58,
    soft: 11,
    creep: 0.35,
    boss: 1.07
  };
  var bpmFor = (level) => TEMPO.base + TEMPO.span * (1 - Math.exp(-(level - 1) / TEMPO.soft)) + TEMPO.creep * (level - 1);
  var LOAD = {
    base: 1.7,
    per: 0.62,
    late: 0.36,
    lateFrom: 9,
    round: 0.1,
    boss: 0.15
  };
  var loadFor = (level, round, boss) => LOAD.base + LOAD.per * Math.min(level - 1, LOAD.lateFrom) + LOAD.late * Math.max(0, level - 1 - LOAD.lateFrom) + LOAD.round * Math.min(round, 8) + (boss ? LOAD.boss : 0);
  var DUEL = {
    hp: 3.5,
    hpPer: 0.17,
    hpFirst: 2.7,
    hpBoss: 1.15,
    finaleAt: 0.24,
    good: 0.62,
    layerBoost: 0.1,
    firstMaxRounds: 8,
    recover: 0.4,
    twoBarsFrom: 9,
    lead: 0.42
  };
  var ROLL = {
    bars: 2,
    need: 9
  };
  var HURT = {
    miss: 0.5,
    stray: 0.35,
    wrong: 0.5,
    freeStrays: 1,
    perRound: 1.5,
    growFrom: 6,
    grow: 0.07,
    heal: 0.5
  };
  var hurtFactor = (level) => 1 + HURT.grow * Math.max(0, level - HURT.growFrom);
  var SCORE = {
    perfect: 100,
    good: 50,
    roll: 40,
    clean: 150,
    ko: 500,
    koPer: 150,
    streakStep: 10,
    streakGain: 0.5,
    streakMax: 5,
    oneDrum: 0.7
  };
  var multFor = (streak) => Math.min(SCORE.streakMax, 1 + Math.floor(streak / SCORE.streakStep) * SCORE.streakGain);
  var LAYERS = 3;
  var WORLDS = [
    "garage",
    "jungle",
    "ice",
    "volcano",
    "space"
  ];
  var MONSTERS = {
    garage: [
      "blobbo",
      "zottel"
    ],
    jungle: [
      "quakko",
      "schnapp",
      "tuka"
    ],
    ice: [
      "pingo",
      "brrr",
      "schneck"
    ],
    volcano: [
      "klunk",
      "funki",
      "knips"
    ],
    space: [
      "zyklo",
      "robob",
      "kreiso"
    ]
  };
  var ALL_MONSTERS = [
    ...Object.values(MONSTERS).flat(),
    "grumm"
  ];
  var isBoss = (no) => no % 4 === 3;
  var worldIndex = (no) => Math.floor(no <= 3 ? 0 : (no - 4) / 4 + 1) % WORLDS.length;
  var worldOf = (no) => WORLDS[worldIndex(no)];
  function monsterOf(no) {
    if (isBoss(no)) return "grumm";
    const list = MONSTERS[worldOf(no)];
    return list[(no <= 3 ? no - 1 : (no - 4) % 4) % list.length];
  }
  var TRICK_INTRO = {
    4: "hold",
    5: "memory",
    6: "echo",
    8: "fog",
    9: "reverse",
    10: "parts"
  };
  var TRICK_POOL_FROM = 11;
  var TRICKS = [
    "hold",
    "memory",
    "echo",
    "fog",
    "reverse",
    "parts"
  ];
  var TRICK_CHANCE = 0.6;
  var TRICK_DOUBLE_FROM = 15;
  var TRICK_DOUBLE = 0.35;
  var TRICK_PAIRS = [
    [
      "hold",
      "memory"
    ],
    [
      "hold",
      "fog"
    ],
    [
      "memory",
      "reverse"
    ],
    [
      "fog",
      "reverse"
    ],
    [
      "echo",
      "memory"
    ],
    [
      "hold",
      "reverse"
    ],
    [
      "echo",
      "fog"
    ]
  ];
  var CALIB = {
    max: 0.12,
    keep: 24,
    min: 8,
    step: 0.012,
    share: 0.35
  };
  var META = {
    coinsPerKo: 8,
    coinsPerClean: 1,
    coinsPerBoss: 10,
    xpPerKo: 14,
    xpPerClean: 3,
    xpBase: 10,
    xpLevel: {
      base: 70,
      per: 60
    },
    levelCoins: 40,
    medalShare: [
      0.6,
      0.82
    ],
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
      coins: 40,
      perKo: 3,
      xp: 30
    },
    schoolCoins: 25,
    schoolRow: 4
  };
  var SCHOOL = {
    tempos: [
      84,
      104,
      126
    ],
    lessons: [
      {
        id: "quarters",
        cells: 1,
        target: 1.4,
        pads: 1
      },
      {
        id: "eighths",
        cells: 2,
        target: 2.6,
        pads: 1
      },
      {
        id: "two",
        cells: 2,
        target: 2.9,
        pads: 2
      },
      {
        id: "offbeat",
        cells: 3,
        target: 3.4,
        pads: 2
      },
      {
        id: "hold",
        cells: 2,
        target: 2.8,
        pads: 2,
        trick: "hold"
      },
      {
        id: "triplets",
        cells: 5,
        target: 4.6,
        pads: 2,
        feel: "t"
      },
      {
        id: "sixteenths",
        cells: 8,
        target: 5.6,
        pads: 2,
        feel: "s"
      },
      {
        id: "memory",
        cells: 3,
        target: 3.2,
        pads: 2,
        trick: "memory"
      }
    ]
  };
  var RIVALS = [
    {
      points: 1e4,
      coins: 120
    },
    {
      points: 55e3,
      coins: 250
    },
    {
      points: 17e4,
      coins: 500
    }
  ];
  var DAILY = {
    levels: [
      2,
      3,
      5,
      6,
      8,
      11
    ],
    bot: "casual",
    share: 0.8,
    tricks: 3
  };
  var ADS = {
    every: 3,
    firstAfter: 120,
    encoreHearts: 3,
    offerTime: 7
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/meta/save.js
  var SAVE_VERSION = 1;
  function defaultSave() {
    return {
      v: SAVE_VERSION,
      settings: {
        music: 0.7,
        sfx: 0.95,
        haptics: false,
        shake: true,
        oneDrum: false,
        swap: false,
        calib: 0,
        calibAuto: true,
        lang: "auto",
        quality: "auto",
        debug: false
      },
      best: {
        score: 0,
        duel: 0
      },
      stats: {
        runs: 0,
        kos: 0,
        bosses: 0,
        perfect: 0,
        clean: 0,
        flawless: 0,
        bestStreak: 0,
        bestCleanRow: 0,
        playTime: 0,
        dailies: 0
      },
      tutorial: {
        done: false
      },
      counters: {
        runs: 0
      },
      coins: 0,
      profile: {
        xp: 0
      },
      cosmetics: defaultCosmetics(),
      posters: {},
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
      school: {},
      seen: {},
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
        kos: 0,
        runs: 0,
        beat: false
      }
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
    const int = (v2, max = Infinity) => Math.max(0, Math.min(max, Math.floor(Number(v2) || 0)));
    out.best.score = int(out.best.score);
    out.best.duel = int(out.best.duel);
    for (const k of [
      "music",
      "sfx"
    ]) out.settings[k] = Math.max(0, Math.min(1, out.settings[k]));
    out.settings.calib = Math.max(-CALIB.max, Math.min(CALIB.max, out.settings.calib));
    out.coins = int(out.coins);
    out.profile.xp = int(out.profile.xp);
    ensureCosmetics(out.cosmetics);
    if (!Array.isArray(out.missions.list)) out.missions.list = [];
    out.missions.list = out.missions.list.filter((m) => isObject(m) && m.id && m.target > 0);
    out.rival.tier = int(out.rival.tier, 2);
    out.rival.beaten = [
      0,
      1,
      2
    ].map((i) => int(out.rival.beaten[i]));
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
      "kos",
      "bosses",
      "perfect",
      "clean",
      "flawless"
    ]) st[k] += r[k] || 0;
    st.bestStreak = Math.max(st.bestStreak, r.bestStreak || 0);
    st.bestCleanRow = Math.max(st.bestCleanRow, r.bestCleanRow || 0);
    st.playTime += Math.round(r.time || 0);
    const newBest = !r.daily && r.score > save.best.score;
    if (newBest) save.best.score = r.score;
    if (!r.daily) save.best.duel = Math.max(save.best.duel, r.kos);
    if (r.kos >= 1) save.tutorial.done = true;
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/i18n/de.js
  var de_default = {
    "dec": ",",
    "back": "Zur\xFCck",
    "nocanvas": "Dein Browser kann das Spiel leider nicht zeichnen.",
    "taki": "TAKI",
    "title.play": "SPIELEN",
    "title.first": "H\xF6r zu. Trommel nach. BONK!",
    "title.best": "Rekord {n}",
    "title.daily": "TAGESKONZERT",
    "title.dailyBest": "Heute: {n}",
    "title.dailyNew": "Heute neu",
    "title.schoolSub": "\xDCben ohne Druck",
    "title.keys": "Tasten F und J \xB7 Maus links und rechts \xB7 P Pause",
    "pause.title": "PAUSE",
    "pause.resume": "WEITER",
    "pause.restart": "Neu starten",
    "pause.menu": "Zum Men\xFC",
    "pause.school": "Zur Trommelschule",
    "set.title": "Einstellungen",
    "set.music": "Musik",
    "set.sfx": "Trommeln und Effekte",
    "set.calib": "Takt-Abgleich",
    "set.calibSub": "Wenn Treffer sich zu fr\xFCh oder zu sp\xE4t anf\xFChlen",
    "set.calibOpen": "\xD6ffnen",
    "set.oneDrum": "Eine Trommel",
    "set.oneDrumSub": "Hilfe: Jede Seite z\xE4hlt, 80 % Punkte",
    "set.swap": "Trommeln tauschen",
    "set.swapSub": "BONK rechts, TAK links",
    "set.shake": "Wackeln bei Treffern",
    "set.haptics": "Vibration",
    "set.lang": "Sprache",
    "set.quality": "Grafik",
    "set.q.auto": "Auto",
    "set.q.high": "Hoch",
    "set.q.medium": "Mittel",
    "set.q.low": "Sparsam",
    "set.debug": "Test-Leiste",
    "lang.auto": "Auto",
    "calib.title": "Takt-Abgleich",
    "calib.text": "Tipp im Takt auf die Trommel. Nach 8 Schl\xE4gen stimmt alles.",
    "calib.tap": "TIPP!",
    "calib.more": "noch {n}",
    "calib.ok": "Passt!",
    "calib.offset": "Verschiebung",
    "calib.offsetSub": "Plus, wenn deine Schl\xE4ge sp\xE4t ankommen",
    "calib.auto": "Von selbst anpassen",
    "calib.autoSub": "Lernt beim Spielen mit",
    "calib.zero": "Auf 0 stellen",
    "encore.title": "ZUGABE?",
    "encore.text": "Mit 3 Herzen weiterspielen. Deine {n} Punkte bleiben.",
    "encore.yes": "WEITERSPIELEN",
    "encore.no": "Nein, danke",
    "ad.label": "Werbung",
    "ad.none": "Gerade keine Werbung",
    "bar.roll": "WIRBEL! SCHNELL TROMMELN!",
    "bar.you": "DU",
    "bar.listen": "H\xD6R ZU",
    "bar.wait": "WARTEN",
    "bar.ready": "GLEICH \u2026",
    "bar.new": "NEU",
    "bar.duel": "DUELL {n}",
    "bar.ko": "K.O.!",
    "bar.leave": "N\xC4CHSTER!",
    "bar.full": "VOLL!",
    "pad.one": "BONK",
    "pad.bonk": "BONK",
    "pad.tak": "TAK",
    "judge.perfect": "PERFEKT!",
    "judge.good": "GUT",
    "judge.early": "ZU FR\xDCH",
    "judge.late": "ZU SP\xC4T",
    "judge.miss": "VERPASST",
    "judge.wrong": "ANDERE TROMMEL",
    "judge.stray": "DANEBEN",
    "judge.held": "GEHALTEN!",
    "judge.dropped": "LOSGELASSEN",
    "judge.clean": "SAUBER!",
    "judge.flawless": "GANZ PERFEKT!",
    "judge.streak": "{n} AM ST\xDCCK!",
    "judge.ko": "BONK!",
    "layer.1": "BASS DAZU!",
    "layer.2": "AKKORDE DAZU!",
    "layer.3": "MELODIE DAZU!",
    "banner.encore": "ZUGABE!",
    "banner.full": "VOLLER WIRBEL!",
    "banner.switch": "TAKTWECHSEL!",
    "banner.roll": "TROMMELWIRBEL!",
    "banner.rollSub": "Gleich so schnell du kannst!",
    "banner.recover": "ES STEHT WIEDER AUF!",
    "banner.leave": "DER N\xC4CHSTE, BITTE!",
    "banner.over": "AUS DEM TAKT!",
    "banner.boss": "BOSS-DUELL!",
    "banner.two": "ZWEI TROMMELN!",
    "banner.twoSub": "links \u25CF BONK \xB7 rechts \u2605 TAK",
    "banner.twoSubSwap": "links \u2605 TAK \xB7 rechts \u25CF BONK",
    "banner.daily": "TAGESKONZERT",
    "banner.rival": "TAKI GESCHLAGEN!",
    "banner.best": "NEUER REKORD!",
    "trick.hold": "HALTEN!",
    "trick.hold.sub": "Dr\xFCcken und bis zum Ende halten",
    "trick.memory": "MERKEN!",
    "trick.memory.sub": "Die Zeichen verschwinden",
    "trick.echo": "ECHO!",
    "trick.echo.sub": "Erst einen Takt warten",
    "trick.fog": "NEBEL!",
    "trick.fog.sub": "H\xF6r genau hin",
    "trick.reverse": "R\xDCCKW\xC4RTS!",
    "trick.reverse.sub": "Die Leiste l\xE4uft von rechts nach links",
    "trick.parts": "HAPPEN!",
    "trick.parts.sub": "Halber Takt, halbe Antwort",
    "world.garage": "Garage",
    "world.jungle": "Dschungel",
    "world.ice": "Eis",
    "world.volcano": "Vulkan",
    "world.space": "Weltraum",
    "mon.blobbo": "Blobbo",
    "mon.zottel": "Zottel",
    "mon.quakko": "Quakko",
    "mon.schnapp": "Schnapp",
    "mon.tuka": "Tuka",
    "mon.pingo": "Pingo",
    "mon.brrr": "Brrr",
    "mon.schneck": "Schneck",
    "mon.klunk": "Klunk",
    "mon.funki": "Funki",
    "mon.knips": "Knips",
    "mon.zyklo": "Zyklo",
    "mon.robob": "Robob",
    "mon.kreiso": "Kreiso",
    "mon.grumm": "Maestro Grumm",
    "over.title": "Fast!",
    "over.titleZero": "Trommel mit!",
    "over.titleGood": "Starker Auftritt!",
    "over.done": "Konzert geschafft!",
    "over.by": "{name} hat dich rausgetrommelt",
    "over.record": "NEUER REKORD!",
    "over.dailyRecord": "TAGESBESTE!",
    "over.best": "Rekord {n}",
    "over.dailyBest": "Heute {n}",
    "over.kos": "Monster besiegt",
    "over.perfect": "perfekt",
    "over.streak": "l\xE4ngste Serie",
    "over.time": "Spielzeit",
    "over.takiWin": "Taki geschlagen!",
    "over.takiMiss": "Noch {n} Punkte bis Taki",
    "over.takiNext": "N\xE4chste Marke: {n}",
    "over.again": "NOCHMAL",
    "over.menu": "Men\xFC",
    "over.double": "M\xFCnzen verdoppeln",
    "over.doubled": "Verdoppelt!",
    "over.tip.stray": "Tipp: Nur auf die Zeichen schlagen. Extra-Schl\xE4ge kosten Herzen.",
    "over.tip.wrong": "Tipp: Violett \u25CF ist links, Gelb \u2605 ist rechts.",
    "over.tip.wrongSwap": "Tipp: Gelb \u2605 ist links, Violett \u25CF ist rechts.",
    "over.tip.watch": "Tipp: Schlag genau, wenn der L\xE4ufer das Zeichen trifft.",
    "over.tip.layers": "Tipp: Saubere Takte holen Bass, Akkorde und Melodie dazu. Dann wirkt jeder Schlag st\xE4rker.",
    "over.tip.heal": "Tipp: Ein ganz perfekter Takt heilt ein halbes Herz.",
    "over.tip.school": "Tipp: In der Trommelschule kannst du schwere Takte in Ruhe \xFCben.",
    "gain.medal": "Medaille: {w}",
    "gain.poster": "Neues Plakat: {name}",
    "gain.item": "Neu: {name}",
    "gain.task": "Aufgabe geschafft",
    "chest.title": "\xDCberraschungskiste",
    "chest.ready": "Kiste \xF6ffnen!",
    "chest.open": "\xD6ffnen ({n})",
    "chest.wait": "Noch {n} Auftritte",
    "chest.ok": "SUPER!",
    "wardrobe.title": "Garderobe",
    "wardrobe.wear": "Anziehen",
    "wardrobe.on": "Angezogen",
    "wardrobe.level": "oder mit Stufe {n}",
    "rar.common": "Normal",
    "rar.rare": "Selten",
    "rar.epic": "Episch",
    "rar.legendary": "Legend\xE4r",
    "slot.drum": "Trommel",
    "slot.mallet": "Schl\xE4gel",
    "slot.body": "Farbe",
    "slot.hat": "Hut",
    "slot.lights": "Licht",
    "slot.flag": "Nation",
    "posters.title": "Plakate",
    "posters.count": "{n}\xD7 besiegt",
    "posters.medals": "Medaillen gibt es, wenn du eine ganze B\xFChne schaffst: Silber ab {a} %, Gold ab {b} % perfekten Schl\xE4gen.",
    "tasks.title": "Aufgaben",
    "tasks.done": "Geschafft!",
    "tasks.new": "Morgen gibt es drei neue.",
    "task.kos": "Besiege {n} Monster",
    "task.perfect": "Triff {n}-mal perfekt",
    "task.clean": "Spiele {n} saubere Takte",
    "task.streak": "Triff {n}-mal am St\xFCck",
    "task.runs": "Spiele {n} Auftritte",
    "task.boss": "Besiege Maestro Grumm {n}\xD7",
    "task.flawless": "Spiele {n} ganz perfekte Takte",
    "task.reach": "Besiege {n} Monster in einem Auftritt",
    "streak.title": "Tage am St\xFCck",
    "streak.day": "Tag {n}",
    "streak.toast": "Tag {d}: +{n} M\xFCnzen",
    "trophies.title": "Troph\xE4en",
    "trophies.level": "Stufe {n}",
    "trophies.taki": "Takis Marke {i} von {of}: {n} Punkte",
    "trophies.takiAll": "Alle Marken von Taki geschlagen!",
    "stat.duel": "meiste Monster",
    "ach.ko1": "Erster Bonk",
    "ach.ko1.sub": "Besiege ein Monster",
    "ach.boss1": "Grumm verstummt",
    "ach.boss1.sub": "Besiege Maestro Grumm",
    "ach.duel5": "F\xFCnferpack",
    "ach.duel5.sub": "5 Monster in einem Auftritt",
    "ach.duel10": "Zehnerkarte",
    "ach.duel10.sub": "10 Monster in einem Auftritt",
    "ach.duel15": "Tour-Star",
    "ach.duel15.sub": "15 Monster in einem Auftritt",
    "ach.duel20": "Legende der B\xFChne",
    "ach.duel20.sub": "20 Monster in einem Auftritt",
    "ach.streak25": "Im Fluss",
    "ach.streak25.sub": "25 Treffer am St\xFCck",
    "ach.streak75": "Uhrwerk",
    "ach.streak75.sub": "75 Treffer am St\xFCck",
    "ach.streak150": "Unaufhaltsam",
    "ach.streak150.sub": "150 Treffer am St\xFCck",
    "ach.row5": "Blitzsauber",
    "ach.row5.sub": "5 saubere Takte in Folge",
    "ach.row12": "Studio-Qualit\xE4t",
    "ach.row12.sub": "12 saubere Takte in Folge",
    "ach.flawless25": "Goldenes Ohr",
    "ach.flawless25.sub": "25 ganz perfekte Takte",
    "ach.perfect1k": "Tausend Volltreffer",
    "ach.perfect1k.sub": "1.000 perfekte Schl\xE4ge",
    "ach.perfect10k": "Taktmaschine",
    "ach.perfect10k.sub": "10.000 perfekte Schl\xE4ge",
    "ach.kos100": "Monster-Schreck",
    "ach.kos100.sub": "100 Monster besiegt",
    "ach.posters": "Volle Plakatwand",
    "ach.posters.sub": "Alle 15 Monster besiegt",
    "ach.gold1": "Goldene B\xFChne",
    "ach.gold1.sub": "Eine Goldmedaille",
    "ach.gold5": "Goldene Tour",
    "ach.gold5.sub": "Gold auf allen 5 B\xFChnen",
    "ach.taki": "Takis Meister",
    "ach.taki.sub": "Alle drei Marken geschlagen",
    "ach.daily7": "Stammgast",
    "ach.daily7.sub": "7 Tageskonzerte gespielt",
    "ach.days7": "Woche im Takt",
    "ach.days7.sub": "7 Tage am St\xFCck da",
    "ach.school": "Schulabschluss",
    "ach.school.sub": "Alle Lektionen geschafft",
    "ach.wardrobe": "Kleiderschrank",
    "ach.wardrobe.sub": "Die H\xE4lfte aller Sachen",
    "school.title": "Trommelschule",
    "school.text": "Spiele {n} saubere Takte in Folge. Hier verlierst du keine Herzen.",
    "school.goal": "{n} saubere Takte in Folge",
    "school.passed": "GESCHAFFT!",
    "school.coins": "+{n} M\xFCnzen",
    "school.tempo0": "Langsam",
    "school.tempo1": "Mittel",
    "school.tempo2": "Schnell",
    "school.quarters": "Viertel",
    "school.quarters.sub": "Immer auf die Zahl",
    "school.eighths": "Achtel",
    "school.eighths.sub": "Auch dazwischen",
    "school.two": "Zwei Trommeln",
    "school.two.sub": "BONK und TAK im Wechsel",
    "school.offbeat": "Neben dem Takt",
    "school.offbeat.sub": "Schl\xE4ge zwischen den Zahlen",
    "school.hold": "Halten",
    "school.hold.sub": "Dr\xFCcken und halten",
    "school.triplets": "Triolen",
    "school.triplets.sub": "Drei auf einen Schlag",
    "school.sixteenths": "Sechzehntel",
    "school.sixteenths.sub": "Ganz schnelle Paare",
    "school.memory": "Merken",
    "school.memory.sub": "Die Zeichen verschwinden",
    "item.drum_std": "Tournee-Trommel",
    "item.drum_wood": "Holztrommel",
    "item.drum_mint": "Minztrommel",
    "item.drum_bongo": "Bongos",
    "item.drum_steel": "Stahltrommel",
    "item.drum_toy": "Spielzeugtrommel",
    "item.drum_electro": "Elektro-Pads",
    "item.drum_gong": "Gong",
    "item.drum_thunder": "Donnertrommel",
    "item.mallet_std": "Filzschl\xE4gel",
    "item.mallet_mint": "Minzschl\xE4gel",
    "item.mallet_berry": "Beerenschl\xE4gel",
    "item.mallet_carrot": "M\xF6hren",
    "item.mallet_candy": "Lutscher",
    "item.mallet_bone": "Knochen",
    "item.mallet_star": "Sterne",
    "item.mallet_comet": "Kometen",
    "item.mallet_gold": "Goldschl\xE4gel",
    "item.body_std": "Bonk-Blau",
    "item.body_mint": "Minze",
    "item.body_coral": "Koralle",
    "item.body_sun": "Sonne",
    "item.body_plum": "Pflaume",
    "item.body_leaf": "Blatt",
    "item.body_rose": "Rosa",
    "item.body_night": "Nacht",
    "item.body_chrome": "Chrom",
    "item.body_gold": "Gold",
    "item.body_shadow": "Schatten",
    "item.hat_none": "Nur Haare",
    "item.hat_band": "Stirnband",
    "item.hat_cap": "M\xFCtze",
    "item.hat_party": "Partyhut",
    "item.hat_phones": "Kopfh\xF6rer",
    "item.hat_cowboy": "Cowboyhut",
    "item.hat_mush": "Pilzhut",
    "item.hat_top": "Zylinder",
    "item.hat_viking": "Wikingerhelm",
    "item.hat_punk": "Irokese",
    "item.hat_halo": "Heiligenschein",
    "item.hat_disco": "Discokugel",
    "item.hat_crown": "Krone",
    "item.lights_std": "B\xFChnenlicht",
    "item.lights_sunset": "Abendrot",
    "item.lights_ocean": "Ozean",
    "item.lights_lime": "Limette",
    "item.lights_candy": "Zuckerwatte",
    "item.lights_royal": "K\xF6niglich",
    "item.lights_disco": "Disco",
    "flag_none": "Keine",
    "flag_de": "Deutschland",
    "flag_at": "\xD6sterreich",
    "flag_fr": "Frankreich",
    "flag_it": "Italien",
    "flag_es": "Spanien",
    "flag_nl": "Niederlande",
    "flag_pl": "Polen",
    "flag_ua": "Ukraine",
    "flag_be": "Belgien",
    "flag_ie": "Irland",
    "flag_ro": "Rum\xE4nien",
    "flag_ng": "Nigeria",
    "flag_id": "Indonesien",
    "flag_pe": "Peru",
    "flag_co": "Kolumbien",
    "flag_hu": "Ungarn"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/i18n/en.js
  var en_default = {
    "dec": ".",
    "back": "Back",
    "nocanvas": "Your browser cannot draw this game.",
    "taki": "TAKI",
    "title.play": "PLAY",
    "title.first": "Listen. Drum it back. BONK!",
    "title.best": "Best {n}",
    "title.daily": "DAILY GIG",
    "title.dailyBest": "Today: {n}",
    "title.dailyNew": "New today",
    "title.schoolSub": "Practice, no pressure",
    "title.keys": "Keys F and J \xB7 mouse left and right \xB7 P pause",
    "pause.title": "PAUSED",
    "pause.resume": "RESUME",
    "pause.restart": "Restart",
    "pause.menu": "Main menu",
    "pause.school": "Back to drum school",
    "set.title": "Settings",
    "set.music": "Music",
    "set.sfx": "Drums and effects",
    "set.calib": "Beat check",
    "set.calibSub": "If your hits feel early or late",
    "set.calibOpen": "Open",
    "set.oneDrum": "One drum",
    "set.oneDrumSub": "Easier: every side counts, 80 % points",
    "set.swap": "Swap drums",
    "set.swapSub": "BONK right, TAK left",
    "set.shake": "Screen shake",
    "set.haptics": "Vibration",
    "set.lang": "Language",
    "set.quality": "Graphics",
    "set.q.auto": "Auto",
    "set.q.high": "High",
    "set.q.medium": "Medium",
    "set.q.low": "Low",
    "set.debug": "Test panel",
    "lang.auto": "Auto",
    "calib.title": "Beat check",
    "calib.text": "Tap the drum on the beat. After 8 taps you are set.",
    "calib.tap": "TAP!",
    "calib.more": "{n} more",
    "calib.ok": "All set!",
    "calib.offset": "Offset",
    "calib.offsetSub": "Plus if your taps arrive late",
    "calib.auto": "Adjust by itself",
    "calib.autoSub": "Learns while you play",
    "calib.zero": "Reset to 0",
    "encore.title": "ENCORE?",
    "encore.text": "Play on with 3 hearts and keep your {n} points.",
    "encore.yes": "PLAY ON",
    "encore.no": "No, thanks",
    "ad.label": "Ad",
    "ad.none": "No ad right now",
    "bar.roll": "ROLL! DRUM FAST!",
    "bar.you": "YOU",
    "bar.listen": "LISTEN",
    "bar.wait": "WAIT",
    "bar.ready": "READY \u2026",
    "bar.new": "NEW",
    "bar.duel": "DUEL {n}",
    "bar.ko": "K.O.!",
    "bar.leave": "NEXT ONE!",
    "bar.full": "FULL!",
    "pad.one": "BONK",
    "pad.bonk": "BONK",
    "pad.tak": "TAK",
    "judge.perfect": "PERFECT!",
    "judge.good": "GOOD",
    "judge.early": "TOO EARLY",
    "judge.late": "TOO LATE",
    "judge.miss": "MISSED",
    "judge.wrong": "OTHER DRUM",
    "judge.stray": "OFF BEAT",
    "judge.held": "HELD!",
    "judge.dropped": "LET GO",
    "judge.clean": "CLEAN!",
    "judge.flawless": "FLAWLESS!",
    "judge.streak": "{n} IN A ROW!",
    "judge.ko": "BONK!",
    "layer.1": "BASS IS IN!",
    "layer.2": "CHORDS ARE IN!",
    "layer.3": "MELODY IS IN!",
    "banner.encore": "ENCORE!",
    "banner.full": "FULL ROLL!",
    "banner.switch": "TEMPO SWITCH!",
    "banner.roll": "DRUM ROLL!",
    "banner.rollSub": "Get ready to go wild!",
    "banner.recover": "BACK ON ITS FEET!",
    "banner.leave": "NEXT ONE, PLEASE!",
    "banner.over": "OUT OF TIME!",
    "banner.boss": "BOSS DUEL!",
    "banner.two": "TWO DRUMS!",
    "banner.twoSub": "left \u25CF BONK \xB7 right \u2605 TAK",
    "banner.twoSubSwap": "left \u2605 TAK \xB7 right \u25CF BONK",
    "banner.daily": "DAILY GIG",
    "banner.rival": "YOU BEAT TAKI!",
    "banner.best": "NEW BEST!",
    "trick.hold": "HOLD IT!",
    "trick.hold.sub": "Press and hold to the end",
    "trick.memory": "REMEMBER!",
    "trick.memory.sub": "The signs disappear",
    "trick.echo": "ECHO!",
    "trick.echo.sub": "Wait one bar first",
    "trick.fog": "FOG!",
    "trick.fog.sub": "Listen closely",
    "trick.reverse": "REVERSE!",
    "trick.reverse.sub": "The bar runs right to left",
    "trick.parts": "BITES!",
    "trick.parts.sub": "Half a bar, half an answer",
    "world.garage": "Garage",
    "world.jungle": "Jungle",
    "world.ice": "Ice",
    "world.volcano": "Volcano",
    "world.space": "Space",
    "mon.blobbo": "Blobbo",
    "mon.zottel": "Shaggy",
    "mon.quakko": "Croako",
    "mon.schnapp": "Snappy",
    "mon.tuka": "Tuka",
    "mon.pingo": "Pingo",
    "mon.brrr": "Brrr",
    "mon.schneck": "Swirly",
    "mon.klunk": "Klunk",
    "mon.funki": "Sparky",
    "mon.knips": "Clicky",
    "mon.zyklo": "Cyclo",
    "mon.robob": "Robob",
    "mon.kreiso": "Spinno",
    "mon.grumm": "Maestro Grumm",
    "over.title": "So close!",
    "over.titleZero": "Drum along!",
    "over.titleGood": "What a show!",
    "over.done": "Gig complete!",
    "over.by": "{name} drummed you out",
    "over.record": "NEW BEST!",
    "over.dailyRecord": "BEST OF THE DAY!",
    "over.best": "Best {n}",
    "over.dailyBest": "Today {n}",
    "over.kos": "Monsters beaten",
    "over.perfect": "perfect",
    "over.streak": "longest streak",
    "over.time": "play time",
    "over.takiWin": "You beat Taki!",
    "over.takiMiss": "{n} points to catch Taki",
    "over.takiNext": "Next mark: {n}",
    "over.again": "AGAIN",
    "over.menu": "Menu",
    "over.double": "Double the coins",
    "over.doubled": "Doubled!",
    "over.tip.stray": "Tip: Only hit the signs. Extra hits cost hearts.",
    "over.tip.wrong": "Tip: Purple \u25CF is left, yellow \u2605 is right.",
    "over.tip.wrongSwap": "Tip: Yellow \u2605 is left, purple \u25CF is right.",
    "over.tip.watch": "Tip: Hit exactly when the runner meets the sign.",
    "over.tip.layers": "Tip: Clean bars add bass, chords and melody. Then every hit is stronger.",
    "over.tip.heal": "Tip: A flawless bar heals half a heart.",
    "over.tip.school": "Tip: Drum school lets you practice tricky bars in peace.",
    "gain.medal": "Medal: {w}",
    "gain.poster": "New poster: {name}",
    "gain.item": "New: {name}",
    "gain.task": "Task done",
    "chest.title": "Surprise chest",
    "chest.ready": "Open your chest!",
    "chest.open": "Open ({n})",
    "chest.wait": "{n} more runs",
    "chest.ok": "GREAT!",
    "wardrobe.title": "Wardrobe",
    "wardrobe.wear": "Wear",
    "wardrobe.on": "Wearing",
    "wardrobe.level": "or at level {n}",
    "rar.common": "Common",
    "rar.rare": "Rare",
    "rar.epic": "Epic",
    "rar.legendary": "Legendary",
    "slot.drum": "Drum",
    "slot.mallet": "Mallet",
    "slot.body": "Colour",
    "slot.hat": "Hat",
    "slot.lights": "Lights",
    "slot.flag": "Nation",
    "posters.title": "Posters",
    "posters.count": "beaten {n}\xD7",
    "posters.medals": "You earn a medal for finishing a stage: silver from {a} %, gold from {b} % perfect hits.",
    "tasks.title": "Tasks",
    "tasks.done": "Done!",
    "tasks.new": "Three new ones tomorrow.",
    "task.kos": "Beat {n} monsters",
    "task.perfect": "Land {n} perfect hits",
    "task.clean": "Play {n} clean bars",
    "task.streak": "Hit {n} in a row",
    "task.runs": "Play {n} runs",
    "task.boss": "Beat Maestro Grumm {n}\xD7",
    "task.flawless": "Play {n} flawless bars",
    "task.reach": "Beat {n} monsters in one run",
    "streak.title": "Days in a row",
    "streak.day": "Day {n}",
    "streak.toast": "Day {d}: +{n} coins",
    "trophies.title": "Trophies",
    "trophies.level": "Level {n}",
    "trophies.taki": "Taki's mark {i} of {of}: {n} points",
    "trophies.takiAll": "You beat all of Taki's marks!",
    "stat.duel": "most monsters",
    "ach.ko1": "First bonk",
    "ach.ko1.sub": "Beat a monster",
    "ach.boss1": "Grumm goes quiet",
    "ach.boss1.sub": "Beat Maestro Grumm",
    "ach.duel5": "Five down",
    "ach.duel5.sub": "5 monsters in one run",
    "ach.duel10": "Ten down",
    "ach.duel10.sub": "10 monsters in one run",
    "ach.duel15": "Tour star",
    "ach.duel15.sub": "15 monsters in one run",
    "ach.duel20": "Legend of the stage",
    "ach.duel20.sub": "20 monsters in one run",
    "ach.streak25": "In the flow",
    "ach.streak25.sub": "25 hits in a row",
    "ach.streak75": "Clockwork",
    "ach.streak75.sub": "75 hits in a row",
    "ach.streak150": "Unstoppable",
    "ach.streak150.sub": "150 hits in a row",
    "ach.row5": "Squeaky clean",
    "ach.row5.sub": "5 clean bars in a row",
    "ach.row12": "Studio quality",
    "ach.row12.sub": "12 clean bars in a row",
    "ach.flawless25": "Golden ear",
    "ach.flawless25.sub": "25 flawless bars",
    "ach.perfect1k": "A thousand bull's-eyes",
    "ach.perfect1k.sub": "1,000 perfect hits",
    "ach.perfect10k": "Beat machine",
    "ach.perfect10k.sub": "10,000 perfect hits",
    "ach.kos100": "Monster menace",
    "ach.kos100.sub": "100 monsters beaten",
    "ach.posters": "Full poster wall",
    "ach.posters.sub": "All 15 monsters beaten",
    "ach.gold1": "Golden stage",
    "ach.gold1.sub": "One gold medal",
    "ach.gold5": "Golden tour",
    "ach.gold5.sub": "Gold on all 5 stages",
    "ach.taki": "Taki's master",
    "ach.taki.sub": "All three marks beaten",
    "ach.daily7": "Regular",
    "ach.daily7.sub": "7 daily gigs played",
    "ach.days7": "A week on beat",
    "ach.days7.sub": "7 days in a row",
    "ach.school": "Graduated",
    "ach.school.sub": "All lessons passed",
    "ach.wardrobe": "Full closet",
    "ach.wardrobe.sub": "Half of all items",
    "school.title": "Drum school",
    "school.text": "Play {n} clean bars in a row. You cannot lose hearts here.",
    "school.goal": "{n} clean bars in a row",
    "school.passed": "PASSED!",
    "school.coins": "+{n} coins",
    "school.tempo0": "Slow",
    "school.tempo1": "Medium",
    "school.tempo2": "Fast",
    "school.quarters": "Quarters",
    "school.quarters.sub": "Right on the beat",
    "school.eighths": "Eighths",
    "school.eighths.sub": "In between, too",
    "school.two": "Two drums",
    "school.two.sub": "BONK and TAK in turn",
    "school.offbeat": "Off the beat",
    "school.offbeat.sub": "Hits between the beats",
    "school.hold": "Holding",
    "school.hold.sub": "Press and hold",
    "school.triplets": "Triplets",
    "school.triplets.sub": "Three per beat",
    "school.sixteenths": "Sixteenths",
    "school.sixteenths.sub": "Very fast pairs",
    "school.memory": "Memory",
    "school.memory.sub": "The signs disappear",
    "item.drum_std": "Tour drum",
    "item.drum_wood": "Wooden drum",
    "item.drum_mint": "Mint drum",
    "item.drum_bongo": "Bongos",
    "item.drum_steel": "Steel drum",
    "item.drum_toy": "Toy drum",
    "item.drum_electro": "Electro pads",
    "item.drum_gong": "Gong",
    "item.drum_thunder": "Thunder drum",
    "item.mallet_std": "Felt mallets",
    "item.mallet_mint": "Mint mallets",
    "item.mallet_berry": "Berry mallets",
    "item.mallet_carrot": "Carrots",
    "item.mallet_candy": "Lollipops",
    "item.mallet_bone": "Bones",
    "item.mallet_star": "Stars",
    "item.mallet_comet": "Comets",
    "item.mallet_gold": "Golden mallets",
    "item.body_std": "Bonk blue",
    "item.body_mint": "Mint",
    "item.body_coral": "Coral",
    "item.body_sun": "Sun",
    "item.body_plum": "Plum",
    "item.body_leaf": "Leaf",
    "item.body_rose": "Rose",
    "item.body_night": "Night",
    "item.body_chrome": "Chrome",
    "item.body_gold": "Gold",
    "item.body_shadow": "Shadow",
    "item.hat_none": "Just hair",
    "item.hat_band": "Headband",
    "item.hat_cap": "Cap",
    "item.hat_party": "Party hat",
    "item.hat_phones": "Headphones",
    "item.hat_cowboy": "Cowboy hat",
    "item.hat_mush": "Mushroom hat",
    "item.hat_top": "Top hat",
    "item.hat_viking": "Viking helmet",
    "item.hat_punk": "Mohawk",
    "item.hat_halo": "Halo",
    "item.hat_disco": "Disco ball",
    "item.hat_crown": "Crown",
    "item.lights_std": "Stage lights",
    "item.lights_sunset": "Sunset",
    "item.lights_ocean": "Ocean",
    "item.lights_lime": "Lime",
    "item.lights_candy": "Cotton candy",
    "item.lights_royal": "Royal",
    "item.lights_disco": "Disco",
    "flag_none": "None",
    "flag_de": "Germany",
    "flag_at": "Austria",
    "flag_fr": "France",
    "flag_it": "Italy",
    "flag_es": "Spain",
    "flag_nl": "Netherlands",
    "flag_pl": "Poland",
    "flag_ua": "Ukraine",
    "flag_be": "Belgium",
    "flag_ie": "Ireland",
    "flag_ro": "Romania",
    "flag_ng": "Nigeria",
    "flag_id": "Indonesia",
    "flag_pe": "Peru",
    "flag_co": "Colombia",
    "flag_hu": "Hungary"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/core/clock.js
  function createClock(nowFn = () => performance.now() / 1e3) {
    let base = 0, held = 0, running = false, manual = false, man = 0;
    const clock = {
      now: () => manual ? man : nowFn(),
      song: (p = clock.now()) => running ? p - base : held,
      toPerf: (song) => song + base,
      get running() {
        return running;
      },
      start(at = 0) {
        base = clock.now() - at;
        held = at;
        running = true;
      },
      pause() {
        held = clock.song();
        running = false;
      },
      resume() {
        if (running) return;
        base = clock.now() - held;
        running = true;
      },
      shift(d) {
        base += d;
      },
      // tests and pictures: time only moves with add()
      setManual(v) {
        if (v === manual) return;
        const s = clock.song();
        manual = v;
        if (v) man = nowFn();
        if (running) base = clock.now() - s;
      },
      get manual() {
        return manual;
      },
      add(dt) {
        man += dt;
      }
    };
    return clock;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/render/draw.js
  var TAU = Math.PI * 2;
  var clamp01 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
  var lerp = (a, b, k) => a + (b - a) * k;
  var ease = (k) => 1 - (1 - k) ** 3;
  function circle(c, x, y, r) {
    c.beginPath();
    c.arc(x, y, Math.max(0, r), 0, TAU);
  }
  function oval(c, x, y, rx, ry, rot = 0) {
    c.beginPath();
    c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU);
  }
  function rrect(c, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function paint(c, fill, lw = 3, stroke = INK) {
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (lw) {
      c.lineWidth = lw;
      c.strokeStyle = stroke;
      c.lineJoin = "round";
      c.lineCap = "round";
      c.stroke();
    }
  }
  function poly(c, pts, close = true) {
    c.beginPath();
    pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    if (close) c.closePath();
  }
  function smooth(c, pts) {
    const n = pts.length, m = (i) => pts[(i + n) % n];
    c.beginPath();
    c.moveTo((m(-1)[0] + m(0)[0]) / 2, (m(-1)[1] + m(0)[1]) / 2);
    for (let i = 0; i < n; i++) {
      const p = m(i), q = m(i + 1);
      c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
    }
    c.closePath();
  }
  function star(c, x, y, r, points = 5, inner = 0.5, rot = -Math.PI / 2) {
    c.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const a = rot + i * Math.PI / points, q = i % 2 ? r * inner : r;
      c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    c.closePath();
  }
  function limb(c, x1, y1, x2, y2, w, color, bend = 0, dark = INK) {
    const mx = (x1 + x2) / 2 + bend, my = (y1 + y2) / 2 + Math.abs(bend) * 0.3;
    c.lineCap = "round";
    for (const [lw, col] of [
      [
        w + 5,
        dark
      ],
      [
        w,
        color
      ]
    ]) {
      c.beginPath();
      c.moveTo(x1, y1);
      c.quadraticCurveTo(mx, my, x2, y2);
      c.lineWidth = lw;
      c.strokeStyle = col;
      c.stroke();
    }
  }
  function eye(c, x, y, r, p, side = 1, white = "#fff") {
    const mood = p.mood;
    if (mood === "ko") {
      c.beginPath();
      c.moveTo(x - r * 0.6, y - r * 0.6);
      c.lineTo(x + r * 0.6, y + r * 0.6);
      c.moveTo(x + r * 0.6, y - r * 0.6);
      c.lineTo(x - r * 0.6, y + r * 0.6);
      c.lineWidth = r * 0.42;
      c.strokeStyle = INK;
      c.lineCap = "round";
      c.stroke();
      return;
    }
    if (mood === "happy") {
      c.beginPath();
      c.arc(x, y + r * 0.25, r * 0.75, Math.PI * 1.1, Math.PI * 1.9);
      c.lineWidth = r * 0.4;
      c.strokeStyle = INK;
      c.lineCap = "round";
      c.stroke();
      return;
    }
    const blink = p.blink ? 0.12 : 1;
    const R2 = mood === "wow" ? r * 1.18 : r;
    oval(c, x, y, R2, R2 * blink);
    paint(c, white, 2.6);
    if (blink < 1) return;
    if (mood === "dizzy") {
      c.beginPath();
      for (let a = 0; a < 11; a += 0.4) {
        const q = a / 11 * R2 * 0.75;
        c.lineTo(x + Math.cos(a + p.time * 5) * q, y + Math.sin(a + p.time * 5) * q);
      }
      c.lineWidth = 2;
      c.strokeStyle = INK;
      c.stroke();
      return;
    }
    const lx = (p.lookX || 0) * R2 * 0.34, ly = (p.lookY || 0) * R2 * 0.34, pr = R2 * (mood === "wow" ? 0.36 : 0.5);
    circle(c, x + lx, y + ly, pr);
    c.fillStyle = INK;
    c.fill();
    circle(c, x + lx - pr * 0.35, y + ly - pr * 0.4, pr * 0.34);
    c.fillStyle = "#fff";
    c.fill();
    if (mood === "angry" || mood === "sad") {
      const d = (mood === "angry" ? 1 : -1) * side;
      c.beginPath();
      c.moveTo(x - R2 * 1.1, y - R2 * 1.05 - d * R2 * 0.42);
      c.lineTo(x + R2 * 1.1, y - R2 * 1.05 + d * R2 * 0.42);
      c.lineWidth = R2 * 0.42;
      c.strokeStyle = INK;
      c.lineCap = "round";
      c.stroke();
    }
  }
  function mouth(c, x, y, w, p, { teeth = null, inside = "#5a1030", tongue = "#ff7a8a" } = {}) {
    const o = clamp01(p.open || 0);
    if (p.mood === "ko" || p.mood === "dizzy") {
      c.beginPath();
      for (let i = 0; i <= 8; i++) c.lineTo(x - w / 2 + w * i / 8, y + (i % 2 ? 3.4 : -1.5));
      c.lineWidth = 3;
      c.strokeStyle = INK;
      c.stroke();
      return;
    }
    const sad = p.mood === "sad" || p.mood === "angry";
    if (o < 0.12) {
      c.beginPath();
      c.moveTo(x - w / 2, y);
      c.quadraticCurveTo(x, y + (sad ? -w * 0.22 : w * 0.3), x + w / 2, y);
      c.lineWidth = 3.2;
      c.strokeStyle = INK;
      c.lineCap = "round";
      c.stroke();
      return;
    }
    const h = w * (0.25 + 0.55 * o);
    c.save();
    c.beginPath();
    c.moveTo(x - w / 2, y);
    c.quadraticCurveTo(x, y - h * 0.22, x + w / 2, y);
    c.quadraticCurveTo(x + w * 0.42, y + h, x, y + h);
    c.quadraticCurveTo(x - w * 0.42, y + h, x - w / 2, y);
    c.closePath();
    c.fillStyle = inside;
    c.fill();
    c.clip();
    oval(c, x, y + h * 0.98, w * 0.3, h * 0.42);
    c.fillStyle = tongue;
    c.fill();
    if (teeth) {
      c.fillStyle = "#fff";
      const n = teeth === "fangs" ? 2 : 4;
      for (let i = 0; i < n; i++) {
        if (teeth === "fangs") {
          const fx = x + (i ? 1 : -1) * w * 0.26;
          poly(c, [
            [
              fx - w * 0.09,
              y - 4
            ],
            [
              fx + w * 0.09,
              y - 4
            ],
            [
              fx,
              y + h * 0.42
            ]
          ]);
        } else c.beginPath(), c.rect(x - w * 0.34 + i * w * 0.175, y - 4, w * 0.155, h * 0.24 + 4);
        c.fill();
      }
    }
    c.restore();
    c.beginPath();
    c.moveTo(x - w / 2, y);
    c.quadraticCurveTo(x, y - h * 0.22, x + w / 2, y);
    c.quadraticCurveTo(x + w * 0.42, y + h, x, y + h);
    c.quadraticCurveTo(x - w * 0.42, y + h, x - w / 2, y);
    c.closePath();
    c.lineWidth = 3;
    c.strokeStyle = INK;
    c.stroke();
  }
  var shade = (c, x0, y0, x1, y1, a, b) => {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/render/monsters.js
  var DX = 37;
  var DY = -13;
  var DR = 15;
  function drums(c, p) {
    for (const s of [
      -1,
      1
    ]) {
      const x = s * DX, hit = s < 0 ? p.flashL : p.flashR;
      c.beginPath();
      c.moveTo(x - DR, DY);
      c.lineTo(x - DR * 0.8, 1);
      c.quadraticCurveTo(x, 6, x + DR * 0.8, 1);
      c.lineTo(x + DR, DY);
      c.closePath();
      paint(c, s < 0 ? "#4d25a8" : "#d98a00", 2.6);
      oval(c, x, DY, DR + hit * 1.5, DR * 0.42 - hit * 1.2);
      paint(c, s < 0 ? hit > 0.1 ? "#c9adff" : "#8a5cf0" : hit > 0.1 ? "#fffbd6" : "#ffd23f", 2.6);
    }
  }
  function arms(c, p, { sx = 24, sy = -48, w = 9, color, hand = 6.5, handColor = color, claw = false, stick = false }) {
    for (const s of [
      -1,
      1
    ]) {
      const a = s < 0 ? p.armL : p.armR;
      const hx = s * lerp(DX - 2, DX + 13, a), hy = lerp(DY - 5, -62, a);
      limb(c, s * sx, sy, hx, hy, w, color, s * 9);
      if (stick) {
        c.beginPath();
        c.moveTo(hx, hy);
        c.lineTo(hx - s * 5, hy - 22 + 30 * (1 - a));
        c.lineWidth = 3.4;
        c.strokeStyle = "#fff";
        c.stroke();
      }
      circle(c, hx, hy, hand);
      paint(c, handColor, 2.6);
      if (claw) for (const k of [
        -1,
        0,
        1
      ]) {
        poly(c, [
          [
            hx + k * 4 - 1.6,
            hy + hand - 2
          ],
          [
            hx + k * 4 + 1.6,
            hy + hand - 2
          ],
          [
            hx + k * 4,
            hy + hand + 4
          ]
        ]);
        paint(c, "#fff", 1.4);
      }
    }
  }
  var feet = (c, color, d = 15, r = 9) => {
    for (const s of [
      -1,
      1
    ]) {
      oval(c, s * d, -3, r, 5.5);
      paint(c, color, 2.6);
    }
  };
  var DRAW = {
    // a wobbling pudding
    blobbo(c, p, [m, d, l, x]) {
      const w = Math.sin(p.time * 7) * 1.6;
      c.beginPath();
      c.moveTo(-36, 0);
      c.bezierCurveTo(-44, -30, -34 + w, -92, 0 + w, -92);
      c.bezierCurveTo(34 + w, -92, 44, -30, 36, 0);
      c.quadraticCurveTo(24, 7, 12, 0);
      c.quadraticCurveTo(0, 7, -12, 0);
      c.quadraticCurveTo(-24, 7, -36, 0);
      c.closePath();
      paint(c, shade(c, 0, -92, 0, 0, l, m), 3.4);
      c.save();
      c.globalAlpha = 0.5;
      for (const [bx, by, r] of [
        [
          -20,
          -22,
          4
        ],
        [
          22,
          -34,
          5
        ],
        [
          12,
          -16,
          3
        ],
        [
          -24,
          -48,
          3
        ]
      ]) {
        circle(c, bx, by + Math.sin(p.time * 2 + bx) * 3, r);
        c.fillStyle = "#fff";
        c.fill();
      }
      c.restore();
      oval(c, -15 + w, -78, 8, 4, -0.6);
      c.fillStyle = "rgba(255,255,255,0.75)";
      c.fill();
      circle(c, 3 + w, -96, 7);
      paint(c, "#ff3f5f", 2.8);
      c.beginPath();
      c.moveTo(4 + w, -102);
      c.quadraticCurveTo(8, -112, 14, -112);
      c.lineWidth = 3;
      c.strokeStyle = "#2f7d3c";
      c.stroke();
      eye(c, -12, -56, 10, p, -1);
      eye(c, 12, -56, 10, p, 1);
      mouth(c, 0, -37, 24, p);
      drums(c, p);
      arms(c, p, {
        sx: 33,
        sy: -42,
        w: 8,
        color: m
      });
    },
    // shaggy, with one crooked horn
    zottel(c, p, [m, d, l, x]) {
      feet(c, d, 17, 11);
      const pts = [];
      const n = 22;
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + i / n * TAU, r = i % 2 ? 1 : 0.86;
        pts.push([
          Math.cos(a) * 40 * r,
          -48 + Math.sin(a) * 46 * r + Math.sin(p.time * 4 + i) * 0.8
        ]);
      }
      poly(c, pts);
      paint(c, shade(c, 0, -94, 0, 0, m, d), 3.4);
      for (const s of [
        -1,
        1
      ]) {
        c.beginPath();
        c.moveTo(s * 18, -84);
        c.quadraticCurveTo(s * 36, -94, s * (s < 0 ? 26 : 34), s < 0 ? -116 : -106);
        c.quadraticCurveTo(s * 22, -100, s * 7, -90);
        c.closePath();
        paint(c, x, 2.8);
      }
      oval(c, 0, -46, 25, 26);
      c.fillStyle = l;
      c.fill();
      eye(c, -10, -62, 9.5, p, -1);
      eye(c, 11, -63, 7.5, p, 1);
      mouth(c, 0, -44, 30, {
        ...p,
        open: Math.max(0.25, p.open)
      }, {
        teeth: "fangs"
      });
      c.beginPath();
      for (let i = -2; i <= 2; i++) {
        c.moveTo(i * 7, -92);
        c.lineTo(i * 9, -102 - (i % 2 ? 0 : 5));
      }
      c.lineWidth = 4;
      c.strokeStyle = m;
      c.stroke();
      drums(c, p);
      arms(c, p, {
        sx: 33,
        sy: -56,
        w: 12,
        color: m,
        hand: 8.5,
        handColor: d,
        claw: true
      });
    },
    // the conductor: tailcoat, moustache, wild white hair, a different hat on every stage
    grumm(c, p, [m, d, l, x]) {
      feet(c, "#1d1030", 14, 12);
      for (const s of [
        -1,
        1
      ]) {
        poly(c, [
          [
            s * 10,
            -30
          ],
          [
            s * 40,
            -34
          ],
          [
            s * 44,
            2
          ],
          [
            s * 26,
            -4
          ]
        ]);
        paint(c, "#2a1048", 3);
      }
      smooth(c, [
        [
          -44,
          -8
        ],
        [
          -46,
          -44
        ],
        [
          -30,
          -78
        ],
        [
          0,
          -86
        ],
        [
          30,
          -78
        ],
        [
          46,
          -44
        ],
        [
          44,
          -8
        ],
        [
          0,
          2
        ]
      ]);
      paint(c, "#3a1a5c", 3.4);
      poly(c, [
        [
          -13,
          -66
        ],
        [
          13,
          -66
        ],
        [
          17,
          -4
        ],
        [
          -17,
          -4
        ]
      ]);
      paint(c, "#fff8ea", 2.6);
      for (const y of [
        -40,
        -26,
        -13
      ]) {
        circle(c, 0, y, 2.2);
        c.fillStyle = "#ffcf33";
        c.fill();
      }
      smooth(c, [
        [
          -31,
          -84
        ],
        [
          -34,
          -106
        ],
        [
          -16,
          -122
        ],
        [
          0,
          -124
        ],
        [
          16,
          -122
        ],
        [
          34,
          -106
        ],
        [
          31,
          -84
        ],
        [
          0,
          -68
        ]
      ]);
      paint(c, shade(c, 0, -122, 0, -72, l, m), 3.2);
      for (const s of [
        -1,
        1
      ]) {
        smooth(c, [
          [
            s * 26,
            -122
          ],
          [
            s * 44,
            -124
          ],
          [
            s * 48,
            -108
          ],
          [
            s * 42,
            -94
          ],
          [
            s * 31,
            -92
          ],
          [
            s * 32,
            -108
          ]
        ]);
        paint(c, x, 2.8);
      }
      const W = p.world;
      if (W === "jungle") {
        for (let i = -3; i <= 3; i++) {
          oval(c, i * 8, -130 - (3 - Math.abs(i)) * 4, 5, 13, i * 0.18);
          paint(c, i % 2 ? "#c8f04a" : "#2fb36a", 2.4);
        }
      } else if (W === "ice") {
        poly(c, [
          [
            -24,
            -118
          ],
          [
            -16,
            -140
          ],
          [
            -8,
            -122
          ],
          [
            0,
            -146
          ],
          [
            8,
            -122
          ],
          [
            16,
            -140
          ],
          [
            24,
            -118
          ]
        ]);
        paint(c, "#e6faff", 2.8);
      } else if (W === "volcano") {
        for (const s of [
          -1,
          1
        ]) {
          c.beginPath();
          c.moveTo(s * 10, -122);
          c.quadraticCurveTo(s * 34, -132, s * 24, -150);
          c.quadraticCurveTo(s * 46, -128, s * 28, -114);
          c.closePath();
          paint(c, "#ff9a2e", 2.8);
        }
      } else if (W === "space") {
        c.beginPath();
        c.arc(0, -98, 46, Math.PI * 1.02, Math.PI * 1.98);
        c.lineWidth = 3;
        c.strokeStyle = "#6af2ff";
        c.stroke();
        circle(c, 0, -150, 6);
        paint(c, "#ff5fd0", 2.6);
        c.beginPath();
        c.moveTo(0, -144);
        c.lineTo(0, -136);
        c.stroke();
      } else {
        rrect(c, -20, -148, 40, 28, 3);
        paint(c, "#2a1048", 2.8);
        rrect(c, -30, -125, 60, 7, 3);
        paint(c, "#2a1048", 2.8);
        c.fillStyle = "#ff5d5d";
        c.fillRect(-19, -133, 38, 6);
      }
      eye(c, -12, -101, 9, p, -1);
      eye(c, 13, -101, 9, p, 1);
      circle(c, 13, -101, 12.5);
      paint(c, null, 2.6, "#ffcf33");
      oval(c, 0, -91, 6.5, 5.5);
      paint(c, "#ff7a6b", 2.6);
      if (p.open > 0.15) {
        oval(c, 0, -76, 9, 4 + p.open * 6);
        paint(c, "#4a0d28", 2.6);
      }
      for (const s of [
        -1,
        1
      ]) {
        c.beginPath();
        c.moveTo(0, -86);
        c.quadraticCurveTo(s * 22, -92, s * 36, -77 - p.open * 4);
        c.quadraticCurveTo(s * 39, -88, s * 43, -84);
        c.quadraticCurveTo(s * 39, -68, s * 22, -73);
        c.quadraticCurveTo(s * 9, -74, 0, -81);
        c.closePath();
        paint(c, x, 2.6);
      }
      for (const s of [
        -1,
        1
      ]) {
        poly(c, [
          [
            0,
            -64
          ],
          [
            s * 14,
            -71
          ],
          [
            s * 14,
            -57
          ]
        ]);
        paint(c, "#ff5d5d", 2.4);
      }
      drums(c, p);
      arms(c, p, {
        sx: 36,
        sy: -58,
        w: 12,
        color: "#3a1a5c",
        hand: 7.5,
        handColor: "#fff",
        stick: true
      });
    },
    // frog with a throat like a balloon
    quakko(c, p, [m, d, l, x]) {
      for (const s of [
        -1,
        1
      ]) {
        oval(c, s * 34, -10, 15, 12);
        paint(c, d, 3);
      }
      smooth(c, [
        [
          -46,
          -10
        ],
        [
          -44,
          -46
        ],
        [
          -24,
          -66
        ],
        [
          0,
          -68
        ],
        [
          24,
          -66
        ],
        [
          44,
          -46
        ],
        [
          46,
          -10
        ],
        [
          0,
          2
        ]
      ]);
      paint(c, shade(c, 0, -70, 0, 0, m, d), 3.4);
      for (const s of [
        -1,
        1
      ]) {
        circle(c, s * 21, -70, 15);
        paint(c, m, 3.2);
        eye(c, s * 21, -71, 10.5, p, s, "#fff7b0");
      }
      const sac = 12 + p.open * 15;
      c.beginPath();
      c.moveTo(-34, -47);
      c.quadraticCurveTo(0, -36 + p.open * 6, 34, -47);
      c.lineWidth = 3.6;
      c.strokeStyle = INK;
      c.stroke();
      oval(c, 0, -26 + p.open * 2, sac * 1.35, sac);
      paint(c, l, 3);
      oval(c, -sac * 0.5, -30, sac * 0.28, sac * 0.18, -0.5);
      c.fillStyle = "#fff";
      c.fill();
      for (const [a, b, r] of [
        [
          -34,
          -26,
          4
        ],
        [
          36,
          -32,
          5
        ],
        [
          30,
          -18,
          3
        ]
      ]) {
        circle(c, a, b, r);
        c.fillStyle = d;
        c.fill();
      }
      drums(c, p);
      arms(c, p, {
        sx: 38,
        sy: -36,
        w: 8,
        color: m,
        hand: 8,
        handColor: x
      });
    },
    // a snapping plant in its pot
    schnapp(c, p, [m, d, l, x]) {
      const sway = Math.sin(p.time * 3) * 3;
      limb(c, 0, -18, sway, -58, 11, m, 8);
      poly(c, [
        [
          -24,
          -26
        ],
        [
          24,
          -26
        ],
        [
          17,
          1
        ],
        [
          -17,
          1
        ]
      ]);
      paint(c, "#ff8a4a", 3.2);
      rrect(c, -28, -32, 56, 9, 3);
      paint(c, "#ffab73", 3);
      const o = 0.18 + p.open * 0.5;
      c.save();
      c.translate(sway, -66);
      for (const s of [
        -1,
        1
      ]) {
        c.save();
        c.rotate(0);
        c.translate(0, s < 0 ? -o * 12 : o * 10);
        c.beginPath();
        if (s < 0) {
          c.moveTo(-42, 0);
          c.bezierCurveTo(-46, -46, 46, -46, 42, 0);
        } else {
          c.moveTo(-40, 0);
          c.bezierCurveTo(-38, 30, 38, 30, 40, 0);
        }
        c.closePath();
        paint(c, s < 0 ? shade(c, 0, -36, 0, 0, l, "#b82a5a") : l, 3.4);
        for (let i = -3; i <= 3; i++) {
          poly(c, [
            [
              i * 11 - 4.5,
              0
            ],
            [
              i * 11 + 4.5,
              0
            ],
            [
              i * 11,
              s < 0 ? 9 : -8
            ]
          ]);
          paint(c, x, 2);
        }
        c.restore();
      }
      for (const [a, b] of [
        [
          -24,
          -31
        ],
        [
          2,
          -38
        ],
        [
          25,
          -30
        ]
      ]) {
        circle(c, a, b - o * 12 + 12, 3.6);
        c.fillStyle = "rgba(255,255,255,0.45)";
        c.fill();
      }
      eye(c, -14, -33 - o * 12, 9, p, -1);
      eye(c, 14, -33 - o * 12, 9, p, 1);
      c.restore();
      drums(c, p);
      for (const s of [
        -1,
        1
      ]) {
        const a = s < 0 ? p.armL : p.armR, hx = s * lerp(DX, DX + 12, a), hy = lerp(DY - 6, -56, a);
        limb(c, s * 6, -38, hx, hy, 5, m, s * 6);
        c.save();
        c.translate(hx, hy);
        c.rotate(s * (0.7 - a * 1.1));
        oval(c, 0, 0, 13, 7);
        paint(c, m, 2.6);
        c.beginPath();
        c.moveTo(-9, 0);
        c.lineTo(9, 0);
        c.lineWidth = 1.6;
        c.strokeStyle = d;
        c.stroke();
        c.restore();
      }
    },
    // totem bird with a huge beak
    tuka(c, p, [m, d, l, x]) {
      for (let i = -2; i <= 2; i++) {
        c.save();
        c.translate(i * 7, -92);
        c.rotate(i * 0.3 + Math.sin(p.time * 4 + i) * 0.05);
        oval(c, 0, -13, 5.5, 17);
        paint(c, [
          "#e8447f",
          l,
          x,
          l,
          "#35cfa5"
        ][i + 2], 2.6);
        c.restore();
      }
      rrect(c, -29, -96, 58, 60, 12);
      paint(c, shade(c, 0, -96, 0, -36, m, d), 3.4);
      rrect(c, -34, -42, 68, 42, 10);
      paint(c, x, 3.4);
      for (let i = -2; i <= 2; i++) {
        poly(c, [
          [
            i * 13 - 6,
            -36
          ],
          [
            i * 13 + 6,
            -36
          ],
          [
            i * 13,
            -23
          ]
        ]);
        paint(c, i % 2 ? l : "#fff1d6", 2);
      }
      c.fillStyle = INK;
      for (let i = -2; i <= 2; i++) c.fillRect(i * 12 - 3, -14, 6, 4);
      for (const s of [
        -1,
        1
      ]) {
        circle(c, s * 14, -77, 13);
        c.fillStyle = "#fff1d6";
        c.fill();
        eye(c, s * 14, -77, 9.5, p, s);
      }
      const o = p.open * 11;
      c.beginPath();
      c.moveTo(-17, -58 + o * 0.4);
      c.quadraticCurveTo(0, -38 + o, 17, -58 + o * 0.4);
      c.closePath();
      paint(c, "#c2342c", 2.8);
      c.beginPath();
      c.moveTo(-21, -62);
      c.quadraticCurveTo(0, -80, 21, -62);
      c.quadraticCurveTo(13, -46, 0, -42);
      c.quadraticCurveTo(-13, -46, -21, -62);
      c.closePath();
      paint(c, shade(c, 0, -74, 0, -42, l, "#ff9a1f"), 3);
      drums(c, p);
      arms(c, p, {
        sx: 30,
        sy: -62,
        w: 10,
        color: "#35cfa5",
        hand: 7,
        handColor: "#e8447f"
      });
    },
    // penguin with headphones
    pingo(c, p, [m, d, l, x]) {
      for (const s of [
        -1,
        1
      ]) {
        oval(c, s * 15, -2, 13, 6);
        paint(c, x, 2.8);
      }
      smooth(c, [
        [
          -34,
          -10
        ],
        [
          -37,
          -46
        ],
        [
          -28,
          -84
        ],
        [
          0,
          -98
        ],
        [
          28,
          -84
        ],
        [
          37,
          -46
        ],
        [
          34,
          -10
        ],
        [
          0,
          0
        ]
      ]);
      paint(c, shade(c, 0, -98, 0, 0, m, d), 3.4);
      smooth(c, [
        [
          -23,
          -10
        ],
        [
          -26,
          -38
        ],
        [
          -19,
          -66
        ],
        [
          0,
          -58
        ],
        [
          19,
          -66
        ],
        [
          26,
          -38
        ],
        [
          23,
          -10
        ],
        [
          0,
          -3
        ]
      ]);
      c.fillStyle = l;
      c.fill();
      eye(c, -11, -70, 8.5, p, -1);
      eye(c, 11, -70, 8.5, p, 1);
      const o = p.open * 7;
      poly(c, [
        [
          -8,
          -57 + o * 0.5
        ],
        [
          8,
          -57 + o * 0.5
        ],
        [
          0,
          -48 + o
        ]
      ]);
      paint(c, "#d9641f", 2.4);
      poly(c, [
        [
          -11,
          -59
        ],
        [
          11,
          -59
        ],
        [
          0,
          -50
        ]
      ]);
      paint(c, x, 2.6);
      c.beginPath();
      c.arc(0, -74, 37, Math.PI * 1.08, Math.PI * 1.92);
      c.lineWidth = 9;
      c.strokeStyle = INK;
      c.stroke();
      c.lineWidth = 5;
      c.strokeStyle = "#ff5d8f";
      c.stroke();
      for (const s of [
        -1,
        1
      ]) {
        rrect(c, s * 34 - 7, -84, 14, 23, 6);
        paint(c, "#ff5d8f", 2.8);
      }
      rrect(c, -28, -45, 56, 9, 4);
      paint(c, "#ffcf33", 2.6);
      rrect(c, 10, -41, 10, 20, 3);
      paint(c, "#ffcf33", 2.6);
      drums(c, p);
      arms(c, p, {
        sx: 32,
        sy: -40,
        w: 10,
        color: m,
        hand: 6,
        handColor: d
      });
    },
    // shivering ice cube
    brrr(c, p, [m, d, l, x]) {
      const sh = Math.sin(p.time * 42) * 0.7;
      feet(c, d, 18, 9);
      c.save();
      c.translate(sh, 0);
      poly(c, [
        [
          -36,
          -10
        ],
        [
          -38,
          -70
        ],
        [
          -22,
          -86
        ],
        [
          30,
          -86
        ],
        [
          40,
          -72
        ],
        [
          38,
          -10
        ],
        [
          22,
          -3
        ],
        [
          -24,
          -3
        ]
      ]);
      paint(c, shade(c, -30, -86, 30, 0, l, m), 3.6);
      poly(c, [
        [
          -38,
          -70
        ],
        [
          -22,
          -86
        ],
        [
          30,
          -86
        ],
        [
          40,
          -72
        ],
        [
          22,
          -66
        ],
        [
          -22,
          -64
        ]
      ]);
      c.fillStyle = "rgba(255,255,255,0.75)";
      c.fill();
      c.beginPath();
      c.moveTo(-22, -64);
      c.lineTo(-24, -4);
      c.moveTo(-30, -50);
      c.lineTo(-30, -30);
      c.lineWidth = 2.4;
      c.strokeStyle = "rgba(255,255,255,0.9)";
      c.stroke();
      c.beginPath();
      c.moveTo(30, -58);
      c.lineTo(23, -46);
      c.lineTo(31, -39);
      c.lineWidth = 2.2;
      c.strokeStyle = d;
      c.stroke();
      smooth(c, [
        [
          -34,
          -80
        ],
        [
          -24,
          -98
        ],
        [
          -4,
          -95
        ],
        [
          10,
          -103
        ],
        [
          30,
          -94
        ],
        [
          38,
          -79
        ],
        [
          20,
          -83
        ],
        [
          8,
          -74
        ],
        [
          -6,
          -83
        ],
        [
          -20,
          -75
        ]
      ]);
      paint(c, "#fff", 3);
      eye(c, -11, -50, 9.5, p, -1);
      eye(c, 13, -50, 9.5, p, 1);
      circle(c, -23, -37, 4.5);
      c.fillStyle = x;
      c.fill();
      circle(c, 26, -37, 4.5);
      c.fill();
      rrect(c, -12, -33, 26, 9 + p.open * 9, 3);
      paint(c, "#fff", 2.8);
      c.beginPath();
      for (let i = 1; i < 5; i++) {
        c.moveTo(-12 + i * 5.2, -33);
        c.lineTo(-12 + i * 5.2, -24 + p.open * 9);
      }
      c.moveTo(-12, -28.5 + p.open * 4.5);
      c.lineTo(14, -28.5 + p.open * 4.5);
      c.lineWidth = 1.8;
      c.strokeStyle = INK;
      c.stroke();
      c.restore();
      drums(c, p);
      arms(c, p, {
        sx: 35,
        sy: -42,
        w: 9,
        color: m,
        hand: 7,
        handColor: "#ff7fb0"
      });
    },
    // snail with a crystal house
    schneck(c, p, [m, d, l, x]) {
      smooth(c, [
        [
          -46,
          -2
        ],
        [
          -42,
          -14
        ],
        [
          -10,
          -18
        ],
        [
          30,
          -14
        ],
        [
          50,
          -2
        ],
        [
          0,
          3
        ]
      ]);
      paint(c, d, 3.2);
      c.save();
      c.translate(13, -48);
      circle(c, 0, 0, 34);
      paint(c, shade(c, -20, -30, 20, 30, "#b9c8ff", x), 3.6);
      c.beginPath();
      for (let a = 0; a < 14; a += 0.25) {
        const r = 2 + a * 2.1;
        c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c.lineWidth = 4;
      c.strokeStyle = "#fff";
      c.stroke();
      for (const a of [
        -2.4,
        -1.6,
        -0.8,
        0
      ]) {
        c.save();
        c.rotate(a + Math.PI / 2);
        poly(c, [
          [
            -6,
            -32
          ],
          [
            6,
            -32
          ],
          [
            0,
            -46
          ]
        ]);
        paint(c, "#e6faff", 2.6);
        c.restore();
      }
      c.restore();
      smooth(c, [
        [
          -40,
          -4
        ],
        [
          -43,
          -40
        ],
        [
          -36,
          -60
        ],
        [
          -18,
          -62
        ],
        [
          -8,
          -44
        ],
        [
          -6,
          -8
        ],
        [
          -20,
          0
        ]
      ]);
      paint(c, shade(c, 0, -62, 0, 0, l, m), 3.2);
      for (const s of [
        -1,
        1
      ]) {
        const ex = -25 + s * 10, ey = -86 + Math.sin(p.time * 5 + s) * 2;
        limb(c, -25 + s * 5, -58, ex, ey, 4.5, m, s * 2);
        eye(c, ex, ey - 4, 9.5, p, s);
      }
      mouth(c, -26, -42, 18, p);
      circle(c, -38, -36, 3.6);
      c.fillStyle = "#ff7f9f";
      c.fill();
      drums(c, p);
      arms(c, p, {
        sx: 22,
        sy: -26,
        w: 7,
        color: m,
        hand: 6
      });
    },
    // rock golem, glowing cracks
    klunk(c, p, [m, d, l, x]) {
      for (const s of [
        -1,
        1
      ]) {
        rrect(c, s * 20 - 11, -16, 22, 17, 4);
        paint(c, d, 3);
      }
      poly(c, [
        [
          -42,
          -18
        ],
        [
          -46,
          -50
        ],
        [
          -30,
          -66
        ],
        [
          28,
          -68
        ],
        [
          46,
          -52
        ],
        [
          42,
          -18
        ],
        [
          18,
          -8
        ],
        [
          -20,
          -8
        ]
      ]);
      paint(c, shade(c, 0, -70, 0, 0, l, m), 3.6);
      poly(c, [
        [
          -25,
          -62
        ],
        [
          -29,
          -88
        ],
        [
          -14,
          -104
        ],
        [
          16,
          -105
        ],
        [
          30,
          -90
        ],
        [
          26,
          -62
        ]
      ]);
      paint(c, shade(c, 0, -105, 0, -62, l, m), 3.6);
      const g = 0.6 + 0.4 * Math.sin(p.time * 5);
      c.save();
      c.lineCap = "round";
      c.lineJoin = "round";
      for (const [lw, col] of [
        [
          7,
          "rgba(255,120,30,0.45)"
        ],
        [
          3,
          x
        ]
      ]) {
        c.lineWidth = lw * (0.8 + g * 0.3);
        c.strokeStyle = col;
        c.beginPath();
        c.moveTo(-30, -40);
        c.lineTo(-17, -33);
        c.lineTo(-19, -20);
        c.moveTo(33, -48);
        c.lineTo(20, -38);
        c.lineTo(24, -22);
        c.moveTo(-3, -57);
        c.lineTo(4, -44);
        c.lineTo(-2, -32);
        c.stroke();
      }
      c.restore();
      eye(c, -11, -87, 8, p, -1, "#ffe9a0");
      eye(c, 12, -87, 8, p, 1, "#ffe9a0");
      mouth(c, 0, -74, 22, {
        ...p,
        open: p.open * 0.7
      }, {
        teeth: "flat",
        inside: "#ff7a1f",
        tongue: "#ffe04a"
      });
      drums(c, p);
      arms(c, p, {
        sx: 40,
        sy: -50,
        w: 13,
        color: m,
        hand: 11,
        handColor: l
      });
    },
    // little flame
    funki(c, p, [m, d, l, x]) {
      const f = (i) => Math.sin(p.time * 9 + i * 2.1) * 3.4;
      smooth(c, [
        [
          -26,
          -4
        ],
        [
          -36,
          -30
        ],
        [
          -30 + f(1),
          -58
        ],
        [
          -34 + f(2),
          -84
        ],
        [
          -15,
          -76
        ],
        [
          -4 + f(3),
          -116
        ],
        [
          12,
          -82
        ],
        [
          31 + f(4),
          -92
        ],
        [
          29,
          -56
        ],
        [
          37,
          -28
        ],
        [
          26,
          -4
        ],
        [
          0,
          1
        ]
      ]);
      paint(c, shade(c, 0, -116, 0, 0, d, m), 3.4);
      smooth(c, [
        [
          -17,
          -6
        ],
        [
          -23,
          -28
        ],
        [
          -13 + f(2) * 0.5,
          -56
        ],
        [
          0 + f(1) * 0.6,
          -80
        ],
        [
          13,
          -54
        ],
        [
          23,
          -28
        ],
        [
          17,
          -6
        ],
        [
          0,
          -3
        ]
      ]);
      c.fillStyle = l;
      c.fill();
      eye(c, -10, -44, 9, p, -1);
      eye(c, 11, -44, 9, p, 1);
      mouth(c, 0, -28, 23, {
        ...p,
        open: Math.max(p.open, 0.2)
      }, {
        teeth: "fangs",
        inside: x
      });
      for (const s of [
        -1,
        1
      ]) {
        poly(c, [
          [
            s * 17,
            -64
          ],
          [
            s * 33,
            -76
          ],
          [
            s * 27,
            -56
          ]
        ]);
        paint(c, x, 2.6);
      }
      drums(c, p);
      arms(c, p, {
        sx: 28,
        sy: -36,
        w: 7,
        color: d,
        hand: 7,
        handColor: l
      });
    },
    // crab with giant claws
    knips(c, p, [m, d, l, x]) {
      for (const s of [
        -1,
        1
      ]) for (const k of [
        0,
        1,
        2
      ]) limb(c, s * 26, -18, s * (40 + k * 7), -2 - (2 - k) * 1, 5, d, s * 5);
      smooth(c, [
        [
          -46,
          -22
        ],
        [
          -36,
          -50
        ],
        [
          0,
          -60
        ],
        [
          36,
          -50
        ],
        [
          46,
          -22
        ],
        [
          26,
          -8
        ],
        [
          -26,
          -8
        ]
      ]);
      paint(c, shade(c, 0, -60, 0, -8, l, m), 3.6);
      for (const [a, b, r] of [
        [
          -20,
          -48,
          4
        ],
        [
          0,
          -53,
          5
        ],
        [
          21,
          -47,
          4
        ]
      ]) {
        circle(c, a, b, r);
        c.fillStyle = "rgba(255,255,255,0.4)";
        c.fill();
      }
      for (const s of [
        -1,
        1
      ]) {
        limb(c, s * 11, -54, s * 14, -74, 5, m, s * 2);
        eye(c, s * 14, -79, 10, p, s);
      }
      mouth(c, 0, -34, 28, p, {
        teeth: "flat"
      });
      drums(c, p);
      for (const s of [
        -1,
        1
      ]) {
        const a = s < 0 ? p.armL : p.armR, hx = s * lerp(DX, DX + 14, a), hy = lerp(DY - 12, -70, a);
        limb(c, s * 38, -32, hx, hy + 6, 8, m, s * 8);
        c.save();
        c.translate(hx, hy);
        c.rotate(s * 0.3);
        const g = 0.25 + a * 0.35;
        for (const k of [
          -1,
          1
        ]) {
          c.save();
          c.rotate(k * g);
          smooth(c, [
            [
              k * 1,
              10
            ],
            [
              k * 12,
              2
            ],
            [
              k * 14,
              -14
            ],
            [
              k * 3,
              -25
            ],
            [
              k * 5,
              -8
            ]
          ]);
          paint(c, k < 0 ? m : l, 3);
          c.restore();
        }
        c.restore();
      }
    },
    // one eye, many tentacles
    zyklo(c, p, [m, d, l, x]) {
      for (let i = -2; i <= 2; i++) {
        const w = Math.sin(p.time * 4 + i) * 4;
        limb(c, i * 11, -26, i * 17 + w, -1, 8, i % 2 ? d : m, i * 3);
      }
      for (const s of [
        -1,
        1
      ]) {
        limb(c, s * 12, -88, s * 22, -108 + Math.sin(p.time * 5 + s) * 2, 3.4, m, s * 3);
        circle(c, s * 22, -110 + Math.sin(p.time * 5 + s) * 2, 6);
        paint(c, x, 2.6);
      }
      smooth(c, [
        [
          -36,
          -24
        ],
        [
          -42,
          -62
        ],
        [
          -24,
          -92
        ],
        [
          0,
          -98
        ],
        [
          24,
          -92
        ],
        [
          42,
          -62
        ],
        [
          36,
          -24
        ],
        [
          0,
          -14
        ]
      ]);
      paint(c, shade(c, 0, -98, 0, -14, l, m), 3.4);
      eye(c, 0, -65, 21, p, 1);
      for (const [a, b, r] of [
        [
          -29,
          -44,
          4
        ],
        [
          30,
          -42,
          5
        ],
        [
          22,
          -86,
          3.4
        ]
      ]) {
        circle(c, a, b, r);
        c.fillStyle = d;
        c.fill();
      }
      mouth(c, 0, -36, 24, p);
      drums(c, p);
      arms(c, p, {
        sx: 34,
        sy: -40,
        w: 8,
        color: m,
        hand: 6.5,
        handColor: x
      });
    },
    // walking boombox
    robob(c, p, [m, d, l, x]) {
      for (const s of [
        -1,
        1
      ]) {
        rrect(c, s * 20 - 8, -14, 16, 14, 3);
        paint(c, d, 3);
      }
      limb(c, 18, -84, 27, -108, 3, l);
      circle(c, 27, -110, 5);
      paint(c, p.beat < 0.3 ? "#ff5d5d" : x, 2.6);
      c.beginPath();
      c.arc(-4, -84, 24, Math.PI, 0);
      c.lineWidth = 9;
      c.strokeStyle = INK;
      c.stroke();
      c.lineWidth = 4.6;
      c.strokeStyle = l;
      c.stroke();
      rrect(c, -44, -86, 88, 74, 9);
      paint(c, shade(c, 0, -86, 0, -12, m, d), 3.6);
      rrect(c, -36, -80, 72, 30, 6);
      paint(c, "#1d1450", 3);
      if (p.mood === "ko" || p.mood === "dizzy") {
        eye(c, -16, -65, 10, p, -1);
        eye(c, 16, -65, 10, p, 1);
      } else {
        c.fillStyle = x;
        for (const s of [
          -1,
          1
        ]) {
          const h = p.blink ? 2 : p.mood === "wow" ? 19 : 14;
          rrect(c, s * 17 - 7 + (p.lookX || 0) * 3, -65 - h / 2 + (p.lookY || 0) * 2, 14, h, 3);
          c.fill();
          if (p.mood === "angry") {
            c.save();
            c.fillStyle = "#1d1450";
            poly(c, [
              [
                s * 5,
                -66
              ],
              [
                s * 28,
                -82
              ],
              [
                s * 5,
                -82
              ]
            ]);
            c.fill();
            c.restore();
          }
        }
      }
      for (const s of [
        -1,
        1
      ]) {
        const k = 1 + (1 - p.beat) * 0.12 + p.open * 0.12;
        circle(c, s * 22, -31, 14);
        paint(c, "#1d1450", 2.8);
        circle(c, s * 22, -31, 9.5 * k);
        paint(c, x, 2.2);
        circle(c, s * 22, -31, 3.5);
        c.fillStyle = INK;
        c.fill();
      }
      for (let i = 0; i < 4; i++) {
        c.fillStyle = i <= p.open * 4 ? "#7df0c8" : "#1d1450";
        c.fillRect(-3, -23 - i * 6, 6, 4);
      }
      drums(c, p);
      arms(c, p, {
        sx: 44,
        sy: -48,
        w: 8,
        color: l,
        hand: 7.5,
        handColor: "#ff5d5d"
      });
    },
    // a planet with sunglasses
    kreiso(c, p, [m, d, l, x]) {
      const y = -54 + Math.sin(p.time * 3) * 2;
      oval(c, 0, -1, 26, 4);
      c.fillStyle = "rgba(0,0,0,0.25)";
      c.fill();
      c.save();
      c.translate(0, y);
      c.rotate(-0.22);
      c.beginPath();
      c.ellipse(0, 4, 58, 15, 0, Math.PI, TAU);
      c.lineWidth = 12;
      c.strokeStyle = INK;
      c.stroke();
      c.lineWidth = 7;
      c.strokeStyle = x;
      c.stroke();
      c.restore();
      c.save();
      circle(c, 0, y, 38);
      c.fillStyle = shade(c, -20, y - 38, 20, y + 38, l, m);
      c.fill();
      c.clip();
      c.fillStyle = d;
      c.globalAlpha = 0.35;
      for (const [a, h] of [
        [
          -26,
          6
        ],
        [
          8,
          8
        ],
        [
          24,
          5
        ]
      ]) {
        oval(c, 0, y + a, 46, h, -0.22);
        c.fill();
      }
      c.restore();
      circle(c, 0, y, 38);
      paint(c, null, 3.6);
      if (p.mood === "angry" || p.mood === "ok") {
        for (const s of [
          -1,
          1
        ]) {
          rrect(c, s * 13 - 11, y - 18, 22, 15, 6);
          paint(c, "#2a1048", 2.8);
          c.beginPath();
          c.moveTo(s * 13 - 5, y - 14);
          c.lineTo(s * 13 - 1, y - 14);
          c.lineWidth = 3;
          c.strokeStyle = "#6af2ff";
          c.stroke();
        }
        c.beginPath();
        c.moveTo(-3, y - 13);
        c.lineTo(3, y - 13);
        c.lineWidth = 4;
        c.strokeStyle = INK;
        c.stroke();
      } else {
        eye(c, -13, y - 11, 9.5, p, -1);
        eye(c, 13, y - 11, 9.5, p, 1);
      }
      mouth(c, 0, y + 6, 24, p, {
        teeth: "flat"
      });
      c.save();
      c.translate(0, y);
      c.rotate(-0.22);
      c.beginPath();
      c.ellipse(0, 4, 58, 15, 0, 0.12, Math.PI - 0.12);
      c.lineWidth = 12;
      c.strokeStyle = INK;
      c.stroke();
      c.lineWidth = 7;
      c.strokeStyle = x;
      c.stroke();
      c.restore();
      drums(c, p);
      for (const s of [
        -1,
        1
      ]) {
        const a = s < 0 ? p.armL : p.armR, hx = s * lerp(DX, DX + 14, a), hy = lerp(DY - 6, -60, a);
        circle(c, hx, hy, 9);
        paint(c, l, 2.8);
        star(c, hx, hy, 5, 5);
        c.fillStyle = x;
        c.fill();
      }
    }
  };
  var monsterHeight = (id) => id === "grumm" ? 140 : id === "quakko" || id === "knips" ? 92 : 112;
  function drawMonster(c, id, pose) {
    const p = {
      time: 0,
      mood: "ok",
      open: 0,
      blink: false,
      lookX: 0,
      lookY: 0.4,
      armL: 0.5,
      armR: 0.5,
      flashL: 0,
      flashR: 0,
      beat: 0.5,
      world: "garage",
      ...pose
    };
    c.save();
    c.lineJoin = "round";
    (DRAW[id] || DRAW.blobbo)(c, p, MON[id] || MON.blobbo);
    c.restore();
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/render/bonk.js
  var HATS = {
    none() {
    },
    band(c) {
      smooth(c, [
        [
          -34,
          -73
        ],
        [
          0,
          -85
        ],
        [
          34,
          -73
        ],
        [
          35,
          -65
        ],
        [
          0,
          -75
        ],
        [
          -35,
          -65
        ]
      ]);
      paint(c, "#ffcf33", 2.8);
      star(c, 0, -78, 5);
      c.fillStyle = "#ff5d5d";
      c.fill();
    },
    cap(c) {
      c.beginPath();
      c.arc(0, -72, 31, Math.PI, 0);
      c.closePath();
      paint(c, "#ff5d5d", 3);
      smooth(c, [
        [
          4,
          -76
        ],
        [
          44,
          -78
        ],
        [
          50,
          -70
        ],
        [
          6,
          -68
        ]
      ]);
      paint(c, "#ffcf33", 3);
      circle(c, 0, -103, 4);
      paint(c, "#ffcf33", 2.4);
    },
    party(c) {
      poly(c, [
        [
          -19,
          -86
        ],
        [
          19,
          -86
        ],
        [
          4,
          -128
        ]
      ]);
      paint(c, "#ff8fd0", 3);
      for (const [x, y] of [
        [
          -6,
          -94
        ],
        [
          7,
          -100
        ],
        [
          1,
          -112
        ]
      ]) {
        circle(c, x, y, 3);
        c.fillStyle = "#fff";
        c.fill();
      }
      star(c, 4, -130, 8);
      paint(c, "#ffcf33", 2.4);
    },
    crown(c) {
      poly(c, [
        [
          -25,
          -84
        ],
        [
          -29,
          -114
        ],
        [
          -13,
          -100
        ],
        [
          0,
          -120
        ],
        [
          13,
          -100
        ],
        [
          29,
          -114
        ],
        [
          25,
          -84
        ]
      ]);
      paint(c, "#ffd23f", 3);
      for (const x of [
        -15,
        0,
        15
      ]) {
        circle(c, x, -91, 3.4);
        c.fillStyle = x ? "#38a7ff" : "#ff5d5d";
        c.fill();
      }
    },
    phones(c) {
      c.beginPath();
      c.arc(0, -62, 39, Math.PI * 1.08, Math.PI * 1.92);
      c.lineWidth = 10;
      c.strokeStyle = INK;
      c.stroke();
      c.lineWidth = 5.5;
      c.strokeStyle = "#17c7a4";
      c.stroke();
      for (const s of [
        -1,
        1
      ]) {
        rrect(c, s * 37 - 8, -68, 16, 25, 7);
        paint(c, "#17c7a4", 3);
      }
    },
    top(c) {
      rrect(c, -20, -122, 40, 38, 4);
      paint(c, "#2a1048", 3);
      rrect(c, -33, -90, 66, 8, 4);
      paint(c, "#2a1048", 3);
      c.fillStyle = "#ff5d5d";
      c.fillRect(-19, -99, 38, 7);
    },
    cowboy(c) {
      smooth(c, [
        [
          -52,
          -88
        ],
        [
          -20,
          -82
        ],
        [
          20,
          -82
        ],
        [
          52,
          -88
        ],
        [
          28,
          -74
        ],
        [
          -28,
          -74
        ]
      ]);
      paint(c, "#b86b35", 3);
      smooth(c, [
        [
          -22,
          -82
        ],
        [
          -20,
          -112
        ],
        [
          -6,
          -106
        ],
        [
          0,
          -110
        ],
        [
          6,
          -106
        ],
        [
          20,
          -112
        ],
        [
          22,
          -82
        ]
      ]);
      paint(c, "#d08a4c", 3);
      c.fillStyle = "#ffcf33";
      c.fillRect(-20, -90, 40, 5);
    },
    viking(c) {
      c.beginPath();
      c.arc(0, -74, 30, Math.PI, 0);
      c.closePath();
      paint(c, "#a8b4d4", 3);
      rrect(c, -33, -79, 66, 9, 3);
      paint(c, "#ffcf33", 3);
      for (const s of [
        -1,
        1
      ]) {
        c.beginPath();
        c.moveTo(s * 25, -88);
        c.quadraticCurveTo(s * 50, -90, s * 48, -118);
        c.quadraticCurveTo(s * 36, -104, s * 18, -100);
        c.closePath();
        paint(c, "#fff1d6", 3);
      }
    },
    mush(c) {
      c.beginPath();
      c.moveTo(-42, -76);
      c.bezierCurveTo(-46, -122, 46, -122, 42, -76);
      c.quadraticCurveTo(0, -66, -42, -76);
      c.closePath();
      paint(c, "#ff4a4a", 3);
      for (const [x, y, r] of [
        [
          -20,
          -91,
          7
        ],
        [
          6,
          -100,
          8
        ],
        [
          26,
          -86,
          5
        ]
      ]) {
        circle(c, x, y, r);
        c.fillStyle = "#fff";
        c.fill();
      }
    },
    punk(c) {
      for (let i = -3; i <= 3; i++) {
        poly(c, [
          [
            i * 7 - 5,
            -80 + Math.abs(i) * 2
          ],
          [
            i * 7 + 5,
            -80 + Math.abs(i) * 2
          ],
          [
            i * 10,
            -112 + Math.abs(i) * 6
          ]
        ]);
        paint(c, i % 2 ? "#ff5fd0" : "#6af2ff", 2.6);
      }
    },
    halo(c, t2) {
      oval(c, 0, -106 + Math.sin(t2 * 3) * 2, 25, 7);
      c.lineWidth = 9;
      c.strokeStyle = INK;
      c.stroke();
      c.lineWidth = 5;
      c.strokeStyle = "#ffe98a";
      c.stroke();
    },
    disco(c, t2) {
      circle(c, 0, -106, 21);
      paint(c, "#c9d3ea", 3);
      c.save();
      circle(c, 0, -106, 20);
      c.clip();
      for (let y = -3; y < 4; y++) for (let x = -3; x < 4; x++) {
        c.fillStyle = [
          "#ff8fd0",
          "#8ff0ff",
          "#ffffff",
          "#ffe98a",
          "#b79be0"
        ][Math.abs(x * 3 + y * 5 + Math.floor(t2 * 2)) % 5];
        c.fillRect(x * 7 - 3, -109 + y * 7, 5.6, 5.6);
      }
      c.restore();
    }
  };
  var HAT_KEYS2 = Object.keys(HATS);
  function flagFill(c, code2, x, y, w, h) {
    const [dir, ...cols] = NATIONS[code2];
    cols.forEach((col, i) => {
      c.fillStyle = col;
      if (dir === "h") c.fillRect(x, y + h * i / cols.length, w, h / cols.length + 0.5);
      else c.fillRect(x + w * i / cols.length, y, w / cols.length + 0.5, h);
    });
  }
  function mallet(c, x, y, angle, len, key, scale = 1) {
    const [stick, head, stripe] = MALLET[key] || MALLET.std;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.beginPath();
    c.moveTo(0, 6);
    c.lineTo(0, -len);
    c.lineCap = "round";
    c.lineWidth = 7.5 * scale;
    c.strokeStyle = INK;
    c.stroke();
    c.lineWidth = 4 * scale;
    c.strokeStyle = stick;
    c.stroke();
    const r = 19 * scale;
    if (key === "star") {
      star(c, 0, -len, r * 1.35, 5, 0.55);
      paint(c, head, 3);
    } else if (key === "bone") {
      for (const s of [
        -1,
        1
      ]) {
        circle(c, s * r * 0.5, -len - r * 0.3, r * 0.6);
        paint(c, head, 3);
      }
      rrect(c, -r * 0.7, -len - r * 0.2, r * 1.4, r * 0.8, 4);
      c.fillStyle = head;
      c.fill();
    } else {
      oval(c, 0, -len, r * 1.12, r);
      paint(c, head, 3);
      c.save();
      oval(c, 0, -len, r * 1.05, r * 0.94);
      c.clip();
      c.strokeStyle = stripe;
      c.lineWidth = 3.4 * scale;
      c.beginPath();
      c.moveTo(-r * 1.2, -len + r * 0.42);
      c.quadraticCurveTo(0, -len + r * 0.95, r * 1.2, -len + r * 0.42);
      c.stroke();
      c.restore();
      oval(c, -r * 0.4, -len - r * 0.4, r * 0.3, r * 0.18, -0.6);
      c.fillStyle = "rgba(255,255,255,0.85)";
      c.fill();
    }
    c.restore();
  }
  function drawDrum(c, x, y, r, { shell = "std", skin = "bonk", hit = 0, flag = null, glow = 0 } = {}) {
    const [a, b, rim] = DRUM[shell] || DRUM.std;
    const h = r * 0.95, e = 0.36;
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.moveTo(-r, 0);
    c.lineTo(-r * 0.84, h);
    c.quadraticCurveTo(0, h + r * 0.34, r * 0.84, h);
    c.lineTo(r, 0);
    c.closePath();
    c.save();
    c.clip();
    if (flag) flagFill(c, flag, -r, 0, r * 2, h + r * 0.35);
    else {
      c.fillStyle = shade(c, -r, 0, r, 0, a, b);
      c.fillRect(-r, 0, r * 2, h + r * 0.4);
    }
    if (!flag) {
      c.strokeStyle = rim;
      c.lineWidth = r * 0.055;
      c.beginPath();
      const n = 7;
      for (let i = 0; i <= n; i++) {
        const px = -r + 2 * r * i / n;
        c.lineTo(px * (i % 2 ? 0.86 : 1), i % 2 ? h * 1.1 : r * 0.12);
      }
      c.stroke();
    }
    c.fillStyle = "rgba(20,0,50,0.22)";
    c.fillRect(r * 0.35, 0, r, h * 1.5);
    c.restore();
    c.beginPath();
    c.moveTo(-r, 0);
    c.lineTo(-r * 0.84, h);
    c.quadraticCurveTo(0, h + r * 0.34, r * 0.84, h);
    c.lineTo(r, 0);
    paint(c, null, Math.max(2.5, r * 0.06));
    if (glow > 0) {
      oval(c, 0, 0, r * (1.12 + glow * 0.18), r * e * (1.2 + glow * 0.3));
      c.globalAlpha = Math.min(1, glow);
      c.fillStyle = skin === "tak" ? "#fff3b0" : skin === "one" ? "#ffc0b0" : "#d6bcff";
      c.fill();
      c.globalAlpha = 1;
    }
    oval(c, 0, 0, r * 1.04, r * e * 1.1);
    paint(c, rim, Math.max(2.5, r * 0.06));
    const cols = {
      bonk: [
        "#8a5cf0",
        "#5a25c9"
      ],
      tak: [
        "#ffe07a",
        "#ffb71a"
      ],
      one: [
        "#ff9a85",
        "#ff5d5d"
      ]
    }[skin];
    oval(c, 0, hit * r * 0.05, r * 0.92, r * e * (0.95 - hit * 0.12));
    c.fillStyle = shade(c, 0, -r * e, 0, r * e, cols[0], cols[1]);
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = "rgba(42,16,72,0.5)";
    c.stroke();
    oval(c, -r * 0.35, -r * e * 0.42, r * 0.3, r * 0.055, -0.1);
    c.fillStyle = "rgba(255,255,255,0.45)";
    c.fill();
    c.restore();
  }
  function drawBonk(c, pose, look = {}) {
    const p = {
      time: 0,
      mood: "ok",
      open: 0,
      lookX: 0,
      lookY: -0.4,
      armL: 0.6,
      armR: 0.6,
      beat: 0.5,
      jump: 0,
      reach: 0,
      blink: false,
      ...pose
    };
    const [m, d, l] = look.taki ? [
      "#ff7fc0",
      "#bd3a86",
      "#ffd3ea"
    ] : BODY[look.body] || BODY.std;
    const bob = 1 - Math.pow(1 - p.beat, 2) * 0 - (p.beat < 0.25 ? (0.25 - p.beat) * 0.16 : 0);
    c.save();
    c.lineJoin = "round";
    c.translate(0, -p.jump);
    c.scale(2 - bob, bob);
    for (const s of [
      -1,
      1
    ]) {
      oval(c, s * 15, -4, 12, 7);
      paint(c, d, 3);
    }
    if (look.taki) {
      smooth(c, [
        [
          24,
          -80
        ],
        [
          48,
          -92
        ],
        [
          58,
          -66
        ],
        [
          48,
          -40
        ],
        [
          42,
          -62
        ],
        [
          30,
          -66
        ]
      ]);
      paint(c, "#7a3cf0", 3);
    }
    smooth(c, [
      [
        -33,
        -14
      ],
      [
        -40,
        -44
      ],
      [
        -28,
        -78
      ],
      [
        0,
        -90
      ],
      [
        28,
        -78
      ],
      [
        40,
        -44
      ],
      [
        33,
        -14
      ],
      [
        0,
        -2
      ]
    ]);
    paint(c, shade(c, -20, -90, 24, 0, m, d), 3.6);
    oval(c, 0, -25, 22, 18);
    c.fillStyle = l;
    c.fill();
    oval(c, -20, -70, 7, 4, -0.7);
    c.fillStyle = "rgba(255,255,255,0.6)";
    c.fill();
    if (look.flag) {
      c.save();
      smooth(c, [
        [
          -33,
          -14
        ],
        [
          -40,
          -44
        ],
        [
          -28,
          -78
        ],
        [
          0,
          -90
        ],
        [
          28,
          -78
        ],
        [
          40,
          -44
        ],
        [
          33,
          -14
        ],
        [
          0,
          -2
        ]
      ]);
      c.clip();
      c.translate(0, -34);
      c.rotate(-0.62);
      flagFill(c, look.flag, -60, -8, 120, 16);
      c.lineWidth = 2.4;
      c.strokeStyle = INK;
      c.strokeRect(-60, -8, 120, 16);
      c.restore();
    }
    if (look.taki) {
      smooth(c, [
        [
          -34,
          -70
        ],
        [
          -20,
          -92
        ],
        [
          4,
          -97
        ],
        [
          28,
          -88
        ],
        [
          36,
          -70
        ],
        [
          16,
          -80
        ],
        [
          -8,
          -76
        ]
      ]);
      paint(c, "#7a3cf0", 3);
    } else if (!look.hat || look.hat === "none" || look.hat === "band" || look.hat === "phones" || look.hat === "halo") for (const [x, y, r] of [
      [
        -7,
        -102,
        -0.35
      ],
      [
        2,
        -108,
        0.02
      ],
      [
        11,
        -101,
        0.42
      ]
    ]) {
      c.save();
      c.translate(x * 0.6, -84);
      c.rotate(r + Math.sin(p.time * 6) * 0.05);
      poly(c, [
        [
          -5,
          0
        ],
        [
          5,
          0
        ],
        [
          0,
          y + 84 - 2
        ]
      ]);
      paint(c, m, 3);
      c.restore();
    }
    const q = {
      ...p
    };
    eye(c, -13, -58, 12.5, q, -1);
    eye(c, 13, -58, 12.5, q, 1);
    for (const s of [
      -1,
      1
    ]) {
      circle(c, s * 27, -43, 4.6);
      c.fillStyle = "rgba(255,110,130,0.75)";
      c.fill();
    }
    mouth(c, 0, -40, 22, p);
    if (!look.taki) HATS[look.hat || "none"]?.(c, p.time);
    for (const s of [
      -1,
      1
    ]) {
      const a = s < 0 ? p.armL : p.armR;
      const hx = s * lerp(46, 41, a), hy = lerp(-26, -72, a);
      limb(c, s * 31, -46, hx, hy, 9, m, s * 5);
      mallet(c, hx, hy, s * lerp(1.95 - p.reach * 0.1, 0.12, a), 34 + p.reach * 10, look.taki ? "berry" : look.mallet);
      circle(c, hx, hy, 8);
      paint(c, d, 3);
    }
    c.restore();
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/render/stage.js
  var DECOR = {
    garage(c, L, W, r) {
      const bh = Math.max(14, L.h * 0.022), bw = bh * 2.4;
      c.fillStyle = W.wall;
      c.fillRect(0, 0, L.w, L.ground);
      c.strokeStyle = W.line;
      c.lineWidth = 2;
      c.beginPath();
      for (let y = 0, row = 0; y < L.ground; y += bh, row++) {
        c.moveTo(0, y);
        c.lineTo(L.w, y);
        for (let x = row % 2 ? bw / 2 : 0; x < L.w; x += bw) {
          c.moveTo(x, y);
          c.lineTo(x, y + bh);
        }
      }
      c.stroke();
      for (let i = 0; i < L.w * L.ground / 9e3; i++) {
        const row = r.int(0, L.ground / bh), x = r.int(0, L.w / bw) * bw + (row % 2 ? bw / 2 : 0);
        c.fillStyle = r.chance(0.5) ? "rgba(255,255,255,0.05)" : "rgba(20,0,60,0.12)";
        c.fillRect(x + 1, row * bh + 1, bw - 2, bh - 2);
      }
      const u = L.unit;
      for (const [px, py, rot, col, col2] of [
        [
          0.13,
          0.28,
          -0.09,
          "#ff5d5d",
          "#ffcf33"
        ],
        [
          0.88,
          0.24,
          0.07,
          "#ffcf33",
          "#7a3cf0"
        ],
        [
          0.9,
          0.6,
          -0.05,
          "#17c7a4",
          "#fff1d6"
        ]
      ]) {
        c.save();
        c.translate(L.w * px, L.ground * py);
        c.rotate(rot);
        const pw = u * 0.62, ph = u * 0.84;
        c.fillStyle = "rgba(20,0,50,0.3)";
        c.fillRect(-pw / 2 + 4, -ph / 2 + 5, pw, ph);
        c.fillStyle = col;
        c.fillRect(-pw / 2, -ph / 2, pw, ph);
        star(c, 0, -ph * 0.08, pw * 0.36, 9, 0.6);
        c.fillStyle = col2;
        c.fill();
        c.fillStyle = "rgba(42,16,72,0.55)";
        c.fillRect(-pw * 0.36, ph * 0.28, pw * 0.72, ph * 0.06);
        c.fillRect(-pw * 0.26, ph * 0.38, pw * 0.52, ph * 0.05);
        c.restore();
      }
      for (const s of [
        -1,
        1
      ]) for (const k of [
        0,
        1
      ]) {
        const aw = u * 0.72, ah = u * 0.52, x = L.mx + s * (L.stageW * 0.53 + aw * 0.22) - aw / 2, y = L.ground - ah * (k + 1) + 2;
        rrect(c, x, y, aw, ah, 6);
        c.fillStyle = "#25104f";
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = INK;
        c.stroke();
        for (const q of [
          0.3,
          0.7
        ]) {
          circle(c, x + aw * q, y + ah * 0.54, ah * 0.3);
          c.fillStyle = "#4a2a86";
          c.fill();
          circle(c, x + aw * q, y + ah * 0.54, ah * 0.12);
          c.fillStyle = W.accent;
          c.fill();
        }
      }
    },
    jungle(c, L, W, r) {
      circle(c, L.w * 0.72, L.ground * 0.3, L.unit * 0.85);
      c.fillStyle = "#ffb36b";
      c.fill();
      for (const [col, base, amp] of [
        [
          "#127078",
          0.52,
          0.16
        ],
        [
          "#0d5a62",
          0.66,
          0.14
        ]
      ]) {
        c.beginPath();
        c.moveTo(0, L.ground);
        for (let x = 0; x <= L.w + 20; x += 14) c.lineTo(x, L.ground * (base + Math.sin(x * 0.021 + base * 40) * amp * 0.4 + Math.abs(Math.sin(x * 0.11)) * -0.05));
        c.lineTo(L.w, L.ground);
        c.closePath();
        c.fillStyle = col;
        c.fill();
      }
      const leaf = (x, y, s, a, col) => {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(s * 0.4, -s * 0.36, s, 0);
        c.quadraticCurveTo(s * 0.4, s * 0.36, 0, 0);
        c.fillStyle = col;
        c.fill();
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(s * 0.9, 0);
        c.strokeStyle = "rgba(0,0,0,0.18)";
        c.lineWidth = 2;
        c.stroke();
        c.restore();
      };
      for (const side of [
        0,
        1
      ]) for (let i = 0; i < 9; i++) {
        const x = side ? L.w + 6 : -6, y = L.ground * (0.02 + i * 0.12), a = side ? Math.PI - 0.5 + r.range(-0.4, 1) : 0.5 + r.range(-1, 0.4);
        leaf(x, y, L.unit * r.range(0.7, 1.15), a, r.pick([
          "#0a474f",
          "#1c8a5e",
          "#2fae5f",
          "#145c4c"
        ]));
      }
      c.strokeStyle = "#0a474f";
      c.lineWidth = 5;
      for (let i = 0; i < 5; i++) {
        const x = L.w * (0.1 + i * 0.2);
        c.beginPath();
        c.moveTo(x, 0);
        c.quadraticCurveTo(x + 26, L.ground * 0.14, x + r.range(-12, 20), L.ground * r.range(0.14, 0.3));
        c.stroke();
      }
      for (const s of [
        -1,
        1
      ]) {
        const x = L.mx + s * L.stageW * 0.6;
        c.fillStyle = "#6e3a2a";
        c.fillRect(x - 5, L.ground - L.unit * 0.95, 10, L.unit * 0.95);
        smooth(c, [
          [
            x - 13,
            L.ground - L.unit * 0.95
          ],
          [
            x - 10,
            L.ground - L.unit * 1.15
          ],
          [
            x,
            L.ground - L.unit * 1.4
          ],
          [
            x + 11,
            L.ground - L.unit * 1.12
          ],
          [
            x + 13,
            L.ground - L.unit * 0.95
          ]
        ]);
        c.fillStyle = "#ffb02e";
        c.fill();
      }
    },
    ice(c, L, W, r) {
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        const y = L.ground * (0.14 + i * 0.1);
        c.moveTo(0, y);
        for (let x = 0; x <= L.w + 20; x += 20) c.lineTo(x, y + Math.sin(x * 0.014 + i * 2) * L.ground * 0.06);
        for (let x = L.w; x >= 0; x -= 20) c.lineTo(x, y + L.ground * 0.11 + Math.sin(x * 0.014 + i * 2 + 0.6) * L.ground * 0.06);
        c.closePath();
        c.fillStyle = [
          "rgba(130,255,226,0.32)",
          "rgba(255,160,220,0.3)",
          "rgba(200,190,255,0.35)"
        ][i];
        c.fill();
      }
      for (let i = 0; i < 9; i++) {
        const x = L.w * (i / 8) + r.range(-20, 20), h = L.unit * r.range(0.8, 1.9), w = h * 0.42;
        poly(c, [
          [
            x - w,
            L.ground
          ],
          [
            x - w * 0.6,
            L.ground - h * 0.7
          ],
          [
            x,
            L.ground - h
          ],
          [
            x + w * 0.5,
            L.ground - h * 0.75
          ],
          [
            x + w,
            L.ground
          ]
        ]);
        c.fillStyle = i % 2 ? "#8fa4f4" : "#a9bcff";
        c.fill();
        poly(c, [
          [
            x,
            L.ground - h
          ],
          [
            x + w * 0.5,
            L.ground - h * 0.75
          ],
          [
            x + w,
            L.ground
          ],
          [
            x + w * 0.1,
            L.ground
          ]
        ]);
        c.fillStyle = "rgba(70,80,190,0.35)";
        c.fill();
      }
      for (let x = 0; x < L.w; x += 26) {
        const h = r.range(14, L.ground * 0.13);
        poly(c, [
          [
            x,
            -2
          ],
          [
            x + 22,
            -2
          ],
          [
            x + 11,
            h
          ]
        ]);
        c.fillStyle = "#e8f6ff";
        c.fill();
      }
    },
    volcano(c, L, W, r) {
      const x = L.w * 0.5, w = Math.max(L.w * 0.42, L.unit * 1.6);
      poly(c, [
        [
          x - w,
          L.ground
        ],
        [
          x - w * 0.26,
          L.ground * 0.22
        ],
        [
          x + w * 0.26,
          L.ground * 0.22
        ],
        [
          x + w,
          L.ground
        ]
      ]);
      c.fillStyle = "#4a1238";
      c.fill();
      smooth(c, [
        [
          x - w * 0.25,
          L.ground * 0.22
        ],
        [
          x + w * 0.25,
          L.ground * 0.22
        ],
        [
          x + w * 0.12,
          L.ground * 0.36
        ],
        [
          x + w * 0.17,
          L.ground * 0.62
        ],
        [
          x + w * 0.02,
          L.ground * 0.44
        ],
        [
          x - w * 0.1,
          L.ground * 0.7
        ],
        [
          x - w * 0.12,
          L.ground * 0.36
        ]
      ]);
      c.fillStyle = "#ff8a1f";
      c.fill();
      for (let i = 0; i < 26; i++) {
        circle(c, x + r.range(-w * 0.6, w * 0.6), r.range(0, L.ground * 0.3), r.range(1.5, 4));
        c.fillStyle = r.pick([
          "#ffe04a",
          "#ff8a1f"
        ]);
        c.fill();
      }
      for (const s of [
        0,
        1
      ]) for (let i = 0; i < 4; i++) {
        const px = s ? L.w - i * L.unit * 0.36 : i * L.unit * 0.36, h = L.unit * (1.9 - i * 0.42);
        poly(c, [
          [
            px - L.unit * 0.4,
            L.ground
          ],
          [
            px - 6,
            L.ground - h
          ],
          [
            px + 9,
            L.ground - h * 0.9
          ],
          [
            px + L.unit * 0.4,
            L.ground
          ]
        ]);
        c.fillStyle = i % 2 ? "#35102f" : "#2a0b2a";
        c.fill();
      }
    },
    space(c, L, W, r) {
      for (let i = 0; i < 90; i++) {
        circle(c, r.next() * L.w, r.next() * L.ground, r.range(0.8, 2.4));
        c.fillStyle = r.pick([
          "#fff",
          "#ffd6f4",
          "#bff6ff"
        ]);
        c.fill();
      }
      circle(c, L.w * 0.14, L.ground * 0.3, L.unit * 0.42);
      c.fillStyle = shade(c, 0, L.ground * 0.2, 0, L.ground * 0.4, "#ff8fd0", "#8f3cc8");
      c.fill();
      circle(c, L.w * 0.9, L.ground * 0.52, L.unit * 0.26);
      c.fillStyle = "#6af2ff";
      c.fill();
      c.save();
      c.translate(L.w * 0.9, L.ground * 0.52);
      c.rotate(-0.3);
      oval(c, 0, 0, L.unit * 0.44, L.unit * 0.1);
      c.lineWidth = 5;
      c.strokeStyle = "#ffcf33";
      c.stroke();
      c.restore();
      const R2 = L.unit * 0.3, bx = L.w * 0.74, by = L.ground * 0.17 + R2;
      c.fillStyle = "#b79be0";
      c.fillRect(bx - 1.5, 0, 3, by - R2);
      c.save();
      circle(c, bx, by, R2);
      c.clip();
      for (let y = -5; y < 6; y++) for (let x = -5; x < 6; x++) {
        c.fillStyle = r.pick([
          "#e8d6ff",
          "#ff9ce0",
          "#9af6ff",
          "#fff",
          "#b79be0"
        ]);
        c.fillRect(bx + x * R2 * 0.24, by + y * R2 * 0.24, R2 * 0.21, R2 * 0.21);
      }
      c.restore();
    }
  };
  function paintWorld(world, L, dpr) {
    const cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.round(L.w * dpr));
    cv.height = Math.max(1, Math.round(L.h * dpr));
    const c = cv.getContext("2d");
    c.scale(dpr, dpr);
    const W = WORLD[world], r = createRng(world.length * 977 + 5);
    c.fillStyle = shade(c, 0, 0, 0, L.ground, W.sky[0], W.sky[1]);
    c.fillRect(0, 0, L.w, L.h);
    DECOR[world](c, L, W, r);
    c.fillStyle = shade(c, 0, 0, 0, L.ground * 0.5, "rgba(25,5,60,0.55)", "rgba(25,5,60,0)");
    c.fillRect(0, 0, L.w, L.ground);
    c.fillStyle = shade(c, 0, L.ground, 0, L.h, W.low[0], W.low[1]);
    c.fillRect(0, L.ground - 1, L.w, L.h - L.ground + 1);
    const sw = L.stageW / 2, sh = L.stageH;
    c.save();
    c.translate(L.mx, L.ground);
    c.beginPath();
    c.moveTo(-sw, 0);
    c.lineTo(-sw, sh * 0.55);
    c.quadraticCurveTo(0, sh * 1.75, sw, sh * 0.55);
    c.lineTo(sw, 0);
    c.closePath();
    c.fillStyle = W.floor[1];
    c.fill();
    c.lineWidth = 3.5;
    c.strokeStyle = INK;
    c.stroke();
    oval(c, 0, 0, sw, sh * 0.62);
    c.fillStyle = shade(c, 0, -sh * 0.6, 0, sh * 0.6, W.floor[1], W.floor[0]);
    c.fill();
    c.stroke();
    c.restore();
    oval(c, L.bx, L.bGround, L.bSize * 0.78, L.bSize * 0.2);
    c.fillStyle = W.floor[0];
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = INK;
    c.stroke();
    oval(c, L.bx, L.bGround, L.bSize * 0.62, L.bSize * 0.145);
    c.lineWidth = 3;
    c.strokeStyle = W.accent2;
    c.stroke();
    return cv;
  }
  function drawBulbs(c, L, world, beatNo) {
    const W = WORLD[world], sw = L.stageW / 2, sh = L.stageH, n = Math.max(7, Math.round(L.stageW / 26));
    for (let i = 0; i <= n; i++) {
      const u = i / n * 2 - 1, x = L.mx + u * sw * 0.95, y = L.ground + sh * (0.62 * Math.sqrt(Math.max(0, 1 - u * u * 0.9)) + 0.3);
      circle(c, x, y, Math.max(2.4, sh * 0.075));
      c.fillStyle = (i + beatNo) % 3 === 0 ? "#fffbe0" : W.accent2;
      c.globalAlpha = (i + beatNo) % 3 === 0 ? 1 : 0.55;
      c.fill();
      c.globalAlpha = 1;
      c.lineWidth = 1.5;
      c.strokeStyle = INK;
      c.stroke();
    }
  }
  function drawBeams(c, L, world, lights, time, power, focus) {
    const cols = LIGHTS[lights] || WORLD[world].beams;
    c.save();
    c.globalCompositeOperation = "lighter";
    const n = L.w > L.h * 1.2 ? 5 : 4;
    for (let i = 0; i < n; i++) {
      const x0 = L.w * ((i + 0.5) / n), aim = focus === "you" ? L.bx : L.mx, spread = L.w * 0.34 * (i / (n - 1) - 0.5);
      const x1 = aim + spread + Math.sin(time * 0.7 + i * 1.7) * L.unit * 0.35, y1 = focus === "you" ? L.bGround : L.ground + L.stageH * 0.3;
      const wd = L.unit * 0.42;
      const col = cols[i % cols.length];
      const g = c.createLinearGradient(x0, 0, x1, y1);
      g.addColorStop(0, col + "88");
      g.addColorStop(1, col + "00");
      c.globalAlpha = 0.22 + power * 0.34;
      c.fillStyle = g;
      poly(c, [
        [
          x0 - 5,
          0
        ],
        [
          x0 + 5,
          0
        ],
        [
          x1 + wd,
          y1
        ],
        [
          x1 - wd,
          y1
        ]
      ]);
      c.fill();
    }
    c.restore();
  }
  function drawCrowd(c, L, world, beat, beatNo, layer, time) {
    const W = WORLD[world], s = L.crowd, y0 = L.crowdY;
    const step = s * 1.12, n = Math.ceil(L.w / step) + 1;
    for (let i = 0; i < n; i++) {
      const kind = (i * 7 + 3) % 5, big = 0.82 + i * 5 % 4 * 0.1, x = i * step + i * 13 % 5 * s * 0.06;
      if (L.gap && Math.abs(x - L.bx) < L.gap) continue;
      const on = (i + beatNo) % 2 === 0, k = Math.sin(Math.min(1, beat * 1.4) * Math.PI);
      const y = y0 - k * s * (on ? 0.2 : 0.05) * (0.7 + layer * 0.25);
      const r = s * 0.5 * big;
      c.fillStyle = W.crowd;
      c.beginPath();
      c.arc(x, y, r, Math.PI, 0);
      c.lineTo(x + r * 1.05, y0 + s);
      c.lineTo(x - r * 1.05, y0 + s);
      c.closePath();
      c.fill();
      if (kind === 0) for (const q of [
        -1,
        1
      ]) {
        poly(c, [
          [
            x + q * r * 0.3,
            y - r * 0.85
          ],
          [
            x + q * r * 0.85,
            y - r * 1.45
          ],
          [
            x + q * r * 0.9,
            y - r * 0.4
          ]
        ]);
        c.fill();
      }
      else if (kind === 1) for (const q of [
        -1,
        1
      ]) {
        circle(c, x + q * r * 0.72, y - r * 0.82, r * 0.36);
        c.fill();
      }
      else if (kind === 2) {
        c.fillRect(x - 1.5, y - r * 1.7, 3, r);
        circle(c, x, y - r * 1.75, r * 0.2);
        c.fill();
      } else if (kind === 3) {
        poly(c, [
          [
            x - r * 0.7,
            y - r * 0.6
          ],
          [
            x,
            y - r * 1.65
          ],
          [
            x + r * 0.7,
            y - r * 0.6
          ]
        ]);
        c.fill();
      }
      if (layer >= 2 && i % (layer >= 3 ? 1 : 2) === 0) {
        c.lineWidth = r * 0.36;
        c.lineCap = "round";
        c.strokeStyle = W.crowd;
        for (const q of [
          -1,
          1
        ]) {
          c.beginPath();
          c.moveTo(x + q * r * 0.8, y + r * 0.4);
          c.lineTo(x + q * r * (1.05 + 0.2 * Math.sin(time * 5 + i)), y - r * (0.9 + k * 0.5));
          c.stroke();
        }
      }
      c.fillStyle = W.accent2;
      c.globalAlpha = 0.85;
      for (const q of [
        -1,
        1
      ]) {
        circle(c, x + q * r * 0.33, y - r * 0.18, r * 0.12);
        c.fill();
      }
      c.globalAlpha = 1;
    }
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/render/renderer.js
  var FONT = "'Lilita One', sans-serif";
  function layoutFor(w, h, safe = {
    t: 0,
    b: 0
  }) {
    const L = {
      w,
      h,
      ratio: w / h
    };
    if (L.ratio < 0.8) {
      L.mode = "tall";
      L.top = safe.t + Math.max(w < 330 ? 96 : 56, h * 0.07);
      L.ground = h * 0.435;
      L.mx = w / 2;
      L.mScale = Math.min((L.ground - L.top - Math.min(46, h * 0.055)) / 122, w * 0.96 / 126);
      L.stageW = Math.min(w * 0.94, L.mScale * 150);
      L.stageH = Math.min(40, h * 0.045);
      L.bar = {
        x: w * 0.03,
        y: h * 0.513,
        w: w * 0.94,
        h: Math.min(112, h * 0.128)
      };
      L.bx = w / 2;
      L.bGround = h * 0.832;
      L.bSize = Math.min(h * 0.16, w * 0.42);
      L.padR = Math.min(w * 0.235, h * 0.125);
      L.padY = Math.min(h * 0.845, h - safe.b - L.padR * 1.42);
      L.padX = [
        w * 0.245,
        w * 0.755
      ];
      L.crowd = Math.min(34, w * 0.082);
      L.crowdY = L.bar.y - L.crowd * 0.5;
      L.gap = 0;
      L.hp = {
        x: w / 2,
        y: L.top + 14,
        w: w * 0.7
      };
    } else if (L.ratio < 2.7) {
      L.mode = "wide";
      L.top = safe.t + 6;
      L.ground = h * 0.5;
      L.mx = w / 2;
      L.mScale = Math.min((L.ground - L.top - Math.max(30, h * 0.07)) / 122, w * 0.5 / 126);
      L.stageW = Math.min(w * 0.62, L.mScale * 165);
      L.stageH = Math.min(40, h * 0.055);
      L.bx = w / 2;
      L.bGround = h * 0.975;
      L.bSize = h * 0.235;
      L.padR = Math.min(w * 0.12, h * 0.23);
      L.padY = h * 0.67;
      L.padX = [
        Math.max(L.padR * 1.12, w * 0.13),
        Math.min(w - L.padR * 1.12, w * 0.87)
      ];
      const bw = Math.min(w - 2 * (L.padX[0] + L.padR * 1.12), h * 1.35, 900);
      L.bar = {
        x: (w - bw) / 2,
        y: h * 0.565,
        w: bw,
        h: Math.min(130, h * 0.16)
      };
      L.crowd = Math.min(46, h * 0.075);
      L.crowdY = L.ground + L.stageH * 1.05 + L.crowd * 0.35;
      L.gap = 0;
      L.hp = {
        x: w / 2,
        y: L.top + 12,
        w: Math.min(w * 0.34, 420)
      };
    } else {
      L.mode = "ultra";
      L.top = safe.t + 4;
      L.ground = h * 0.86;
      L.mx = w * 0.3;
      L.mScale = Math.min((L.ground - L.top - 34) / 122, w * 0.3 / 126);
      L.stageW = Math.min(w * 0.24, L.mScale * 150);
      L.stageH = h * 0.08;
      const bw = Math.min(w * 0.27, 620);
      L.bar = {
        x: (w - bw) / 2,
        y: h * 0.4,
        w: bw,
        h: Math.min(100, h * 0.32)
      };
      L.bx = w * 0.7;
      L.bGround = h * 0.92;
      L.bSize = h * 0.62;
      L.padR = Math.min(w * 0.08, h * 0.32);
      L.padY = h * 0.48;
      L.padX = [
        L.padR * 1.25,
        w - L.padR * 1.25
      ];
      L.crowd = h * 0.1;
      L.crowdY = h * 0.94;
      L.gap = 0;
      L.hp = {
        x: L.mx,
        y: L.top + 12,
        w: w * 0.18
      };
    }
    L.big = Math.max(1, Math.min(1.8, L.mode === "tall" ? Math.min(h / 900, w / 480) : L.mode === "wide" ? Math.min(h / 620, w / 1e3) : 1));
    L.hp.y += 14 * (L.big - 1);
    L.unit = Math.max(40, Math.min(w * 0.26, h * 0.17));
    return L;
  }
  function createRenderer(canvas) {
    const c = canvas.getContext("2d", {
      alpha: false
    });
    if (!c) throw new Error("no canvas");
    let L = layoutFor(390, 844), dpr = 1, quality = "high", noText = false;
    let world = "garage", bg = null, oldBg = null, bgFade = 1;
    let look = {};
    const pads = [
      {
        at: -9,
        kind: ""
      },
      {
        at: -9,
        kind: ""
      }
    ];
    const waves = [];
    const mon = {
      id: null,
      since: -9,
      state: "in",
      hurtAt: -9,
      hurtPow: 0,
      mood: null,
      moodTill: 0,
      x: 0
    };
    const bonk = {
      mood: null,
      till: 0,
      jumpAt: -9
    };
    let time = 0, tutPulse = 0;
    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return false;
      const cap = quality === "high" ? 2 : quality === "medium" ? 1.5 : 1;
      dpr = Math.min(cap, window.devicePixelRatio || 1);
      const W = Math.round(w * dpr), H = Math.round(h * dpr);
      if (canvas.width !== W || canvas.height !== H || L.w !== w || L.h !== h || !bg) {
        canvas.width = W;
        canvas.height = H;
        const cs = getComputedStyle(document.documentElement);
        const px = (k) => parseFloat(cs.getPropertyValue(k)) || 0;
        L = layoutFor(w, h, {
          t: px("--st"),
          b: px("--sb")
        });
        bg = paintWorld(world, L, Math.min(dpr, 1.5));
        oldBg = null;
        bgFade = 1;
      }
      return true;
    }
    function setWorld(id, soft = true) {
      if (id === world && bg) return;
      world = id;
      oldBg = soft ? bg : null;
      bgFade = oldBg ? 0 : 1;
      bg = paintWorld(world, L, Math.min(dpr, 1.5));
    }
    function label(str, x, y, size, color, { align = "center", stroke = INK, sw = 0.2, base = "middle" } = {}) {
      if (noText) return;
      c.font = `${size}px ${FONT}`;
      c.textAlign = align;
      c.textBaseline = base;
      c.lineJoin = "round";
      if (stroke) {
        c.lineWidth = size * sw;
        c.strokeStyle = stroke;
        c.strokeText(str, x, y);
      }
      c.fillStyle = color;
      c.fillText(str, x, y);
    }
    const fit = (str, size, max) => {
      c.font = `${size}px ${FONT}`;
      const m = c.measureText(str).width;
      return m > max ? size * max / m : size;
    };
    function noteShape(x, y, r, kind) {
      const N = NOTE[kind];
      if (kind === "tak") {
        star(c, x, y, r * 1.24, 5, 0.6);
        paint(c, N.fill, 3);
        star(c, x, y, r * 0.5, 5, 0.6);
        c.fillStyle = N.light;
        c.fill();
      } else {
        circle(c, x, y, r);
        paint(c, N.fill, 3);
        circle(c, x, y, r * 0.52);
        c.fillStyle = N.light;
        c.fill();
        if (kind === "bonk") {
          circle(c, x, y, r * 0.24);
          c.fillStyle = N.dark;
          c.fill();
        }
      }
    }
    const kindOf = (r, n) => r.pads === 1 ? "one" : n.pad ? "tak" : "bonk";
    function drawBar(run, t2, view) {
      const B = L.bar, b = run.block;
      if (!b) return;
      const r = run.round, kind = b.kind;
      const bouncing = 1 - clamp01((t2 - b.t0) / b.spb % 1 * 3);
      const roll = kind === "roll" || kind === "rollIn";
      const showRound = r && (kind === "call" || kind === "answer" || kind === "rest");
      const nextPart = showRound && r.parts.find((p) => p.t0 > t2);
      const soon = nextPart && nextPart.kind === "answer" && nextPart.t0 - t2 < b.spb * 0.5;
      const you = kind === "answer" && !(nextPart && nextPart.kind === "call" && nextPart.t0 - t2 < b.spb * 0.12) || soon;
      const col = roll ? TURN.roll : you ? TURN.you : kind === "call" ? TURN.monster : TURN.wait;
      const grow = you ? 1 + bouncing * 0.012 : 1;
      c.save();
      c.translate(B.x + B.w / 2, B.y + B.h / 2);
      c.scale(grow, grow);
      c.translate(-B.w / 2, -B.h / 2);
      c.fillStyle = "rgba(20,0,50,0.32)";
      rrect(c, 3, 6, B.w, B.h, 16);
      c.fill();
      rrect(c, 0, 0, B.w, B.h, 16);
      c.fillStyle = PAPER;
      c.fill();
      c.lineWidth = 6;
      c.strokeStyle = col;
      c.stroke();
      rrect(c, -3, -3, B.w + 6, B.h + 6, 18);
      c.lineWidth = 2.6;
      c.strokeStyle = INK;
      c.stroke();
      for (const x of [
        0,
        B.w
      ]) {
        circle(c, x, B.h / 2, 7);
        c.fillStyle = col;
        c.fill();
        c.lineWidth = 2.4;
        c.strokeStyle = INK;
        c.stroke();
      }
      const th = Math.max(20, B.h * 0.27);
      const word = roll ? t("bar.roll") : you ? t("bar.you") : kind === "call" ? t("bar.listen") : kind === "rest" ? t("bar.wait") : kind === "count" ? t("bar.ready") : kind === "enter" ? t("bar.new") : "\u266A";
      const ts = fit(word, th * 0.86, B.w * 0.46);
      c.font = `${ts}px ${FONT}`;
      const tw = Math.max(th * 2.6, c.measureText(word).width + th);
      if (!noText) {
        rrect(c, 14, -th * 0.72, tw, th, 8);
        paint(c, col, 2.6);
        label(word, 14 + tw / 2, -th * 0.2, ts, "#fff", {
          sw: 0.16
        });
      }
      const lr = Math.max(8, th * 0.42);
      for (let i = 0; i < 3; i++) {
        const on = i < run.layer, x = B.w - 20 - lr - (2 - i) * lr * 2.35, y = -th * 0.24, pop = on ? 1 + bouncing * 0.12 : 0.86;
        circle(c, x, y, lr * pop);
        paint(c, on ? [
          "#ff5d5d",
          "#ffcf33",
          "#17c7a4"
        ][i] : "#8f7bb5", 2.4);
        c.fillStyle = on ? "#fff" : "rgba(255,255,255,0.4)";
        const s = lr * 0.9;
        if (i === 0) {
          oval(c, x - s * 0.12, y + s * 0.34, s * 0.34, s * 0.25, -0.3);
          c.fill();
          c.fillRect(x + s * 0.12, y - s * 0.62, s * 0.15, s);
        } else if (i === 1) for (const k of [
          -1,
          0,
          1
        ]) c.fillRect(x - s * 0.5, y + k * s * 0.32 - s * 0.09, s, s * 0.18);
        else star(c, x, y, s * 0.68, 5, 0.5), c.fill();
      }
      if (roll) drawRoll(run, t2, B, kind, b);
      else if (!showRound) drawCount(run, t2, B, b);
      else drawPattern(run, r, t2, B, b, you, bouncing);
      c.restore();
    }
    function drawCount(run, t2, B, b) {
      const beat = Math.floor((t2 - b.t0) / b.spb + 1e-4);
      if (b.kind === "enter") {
        const left = b.beats - beat;
        if (left > 4) {
          const s = t("bar.duel", {
            n: b.duel.no
          });
          label(s, B.w / 2, B.h * 0.52, fit(s, B.h * 0.42, B.w * 0.8), CORAL, {
            stroke: null
          });
          return;
        }
        dotsCount(B, 4, 4 - left, t2, b, (i) => String(i + 1));
      } else if (b.kind === "count") dotsCount(B, 3, beat, t2, b, (i) => String(3 - i));
      else {
        const s = b.kind === "ko" ? t("bar.ko") : t("bar.leave");
        label(s, B.w / 2, B.h * 0.54, fit(s, B.h * 0.5, B.w * 0.86), CORAL, {
          stroke: null
        });
      }
    }
    function dotsCount(B, n, at, t2, b, text) {
      for (let i = 0; i < n; i++) {
        const x = B.w * ((i + 0.5) / n), on = i === at, k = on ? 1 + (1 - clamp01((t2 - b.t0) / b.spb % 1 * 3)) * 0.35 : 1, r = B.h * 0.25;
        circle(c, x, B.h * 0.54, r * k);
        c.fillStyle = on ? CORAL : i < at ? PAPER_DARK : "rgba(42,16,72,0.08)";
        c.fill();
        if (on) {
          c.lineWidth = 3;
          c.strokeStyle = INK;
          c.stroke();
        }
        label(text(i), x, B.h * 0.55, B.h * 0.36 * k, on ? "#fff" : "rgba(42,16,72,0.45)", {
          stroke: on ? INK : null
        });
      }
    }
    function drawRoll(run, t2, B, kind, b) {
      const R2 = run.roll;
      if (kind === "rollIn") {
        dotsCount(B, 4, Math.floor((t2 - b.t0) / b.spb + 1e-4), t2, b, (i) => String(i + 1));
        return;
      }
      const m = 18, n = Math.round((R2.t1 - R2.t0) / R2.step), w = (B.w - m * 2) / (n / 2), now = (t2 - R2.t0) / R2.step;
      for (let i = 0; i < n; i++) {
        const row = i >= n / 2 ? 1 : 0, x = m + i % (n / 2) * w, y2 = B.h * (0.17 + row * 0.24), on = R2.used.has(i);
        rrect(c, x + 1, y2, w - 2, B.h * 0.19, 4);
        c.fillStyle = on ? YELLOW : i <= now ? PAPER_DARK : "rgba(42,16,72,0.1)";
        c.fill();
        if (on) {
          c.lineWidth = 2;
          c.strokeStyle = INK;
          c.stroke();
        }
      }
      const k = clamp01(R2.hits / R2.need), y = B.h * 0.7, h = B.h * 0.2;
      rrect(c, m, y, B.w - m * 2, h, h / 2);
      c.fillStyle = "rgba(42,16,72,0.15)";
      c.fill();
      if (k > 0) {
        rrect(c, m, y, Math.max(h, (B.w - m * 2) * k), h, h / 2);
        c.fillStyle = k >= 1 ? "#17c7a4" : CORAL;
        c.fill();
      }
      rrect(c, m, y, B.w - m * 2, h, h / 2);
      c.lineWidth = 2.4;
      c.strokeStyle = INK;
      c.stroke();
      if (k >= 1) label(t("bar.full"), B.w / 2, y + h * 0.54, h * 0.95, "#fff", {
        sw: 0.24
      });
    }
    function drawPattern(run, r, t2, B, b, you, bouncing) {
      const beats = r.bars * BEATS, two = r.bars === 2 && B.w < 560, rows = two ? 2 : 1, perRow = beats / rows;
      const rev = r.tricks.includes("reverse"), mem = r.tricks.includes("memory"), fog = r.tricks.includes("fog");
      const m = Math.max(28, B.w * 0.085), span = B.w - m * 1.6;
      const cr = Math.min(B.h * (two ? 0.13 : 0.17), span / perRow * 0.27, 21);
      r.gap ??= r.notes.reduce((g, n, i, l) => i ? Math.min(g, n.beat - l[i - 1].beat) : g, 4);
      const nr = Math.max(9, Math.min(cr, span / perRow * r.gap * 0.6)), burst = Math.max(1.3, Math.min(1.75, span / perRow * r.gap / nr * 0.95));
      const pos = (beat) => {
        const row = Math.min(rows - 1, Math.floor(beat / perRow + 1e-6)), k = (beat - row * perRow) / perRow;
        return [
          rev ? B.w - m - k * span : m + k * span,
          B.h * (two ? 0.3 + row * 0.42 : 0.47),
          row
        ];
      };
      for (let row = 0; row < rows; row++) {
        const y = pos(row * perRow)[1];
        c.fillStyle = "rgba(42,16,72,0.18)";
        rrect(c, m * 0.55, y - 2.5, B.w - m * 1.1, 5, 2.5);
        c.fill();
      }
      const part = r.parts.find((p) => p.kind !== "rest" && t2 >= p.t0 && t2 < p.t1);
      const cur = part ? part.from + (t2 - part.t0) / r.spb : -1;
      for (let k = 0; k < beats; k++) {
        const [x, y] = pos(k), on = cur >= k && cur < k + 1;
        c.fillStyle = "rgba(42,16,72,0.3)";
        c.fillRect(x - 1.5, y - nr * 1.25, 3, nr * 2.5);
        if (!two) label(String(k % 4 + 1), x, B.h * 0.85, B.h * (on ? 0.23 + bouncing * 0.07 : 0.17), on ? you ? TURN.you : TURN.monster : "rgba(42,16,72,0.38)", {
          stroke: null
        });
      }
      if (rev && !noText) {
        const y = B.h * 0.13;
        c.fillStyle = "rgba(42,16,72,0.5)";
        for (let i = 0; i < 3; i++) {
          const x = B.w * (0.7 - i * 0.2);
          poly(c, [
            [
              x,
              y - 5
            ],
            [
              x,
              y + 5
            ],
            [
              x - 11,
              y
            ]
          ]);
          c.fill();
        }
      }
      if (r.fresh && b.kind !== "answer" || r.tricks.length && b.kind === "rest") {
      }
      for (const n of r.notes) {
        const [x, y] = pos(n.beat), K = kindOf(r, n), yy = y;
        const called = t2 >= n.callT;
        if (!called) continue;
        const age = t2 - n.callT, pop = age < 0.18 ? 1 + (1 - age / 0.18) * 0.7 : 1;
        const answering = you || t2 >= r.parts.find((p) => p.kind === "answer").t0 - 0.05;
        if (n.holdBeats) {
          const [x2] = pos(Math.min(beats - 0.01, n.beat + n.holdBeats));
          const hidden = mem && answering && !n.state;
          if (!hidden) {
            const a = Math.min(x, x2), q = Math.abs(x2 - x);
            rrect(c, a, yy - nr * 0.62, q, nr * 1.24, nr * 0.62);
            paint(c, NOTE[K].light, 2.6);
            if (n.holding || n.holdOk) {
              const k = n.holdOk ? 1 : clamp01((t2 - n.t) / (n.end - n.t));
              rrect(c, rev ? x - q * k : a, yy - nr * 0.62, q * k, nr * 1.24, nr * 0.62);
              c.fillStyle = NOTE[K].fill;
              c.fill();
            }
          }
        }
        if (n.state && n.state !== "none") {
          drawJudged(n, x, yy, nr, K, t2, burst);
          continue;
        }
        if (mem && answering) {
          const wait = n.t - t2;
          if (wait > -0.2) {
            circle(c, x, yy, 3);
            c.fillStyle = "rgba(42,16,72,0)";
            c.fill();
          }
          continue;
        }
        noteShape(x, yy, nr * pop, K);
        if (age < 0.25) {
          circle(c, x, yy, nr * (1.2 + age * 7));
          c.lineWidth = 3 * (1 - age * 4);
          c.strokeStyle = NOTE[K].fill;
          c.stroke();
        }
        if (answering) {
          const d = (n.t - t2) / r.spb;
          if (d > 0 && d < 1) {
            circle(c, x, yy, nr * (1.1 + d * 1.5));
            c.lineWidth = 3;
            c.globalAlpha = 1 - d;
            c.strokeStyle = NOTE[K].dark;
            c.stroke();
            c.globalAlpha = 1;
          }
        }
      }
      if (mem && (you || b.kind === "answer")) {
        const k = 0.5 + 0.5 * bouncing;
        label("?", B.w / 2, B.h * 0.3, B.h * 0.3 + k * 4, "rgba(122,60,240,0.32)", {
          stroke: null
        });
      }
      if (fog) drawFog(B, t2, two);
      if (fog) for (const n of r.notes) {
        const a = t2 - n.callT;
        if (a >= 0 && a < 0.34) {
          const [x, y] = pos(n.beat);
          c.globalAlpha = 1 - a / 0.5;
          noteShape(x, y, nr * 1.25, kindOf(r, n));
          c.globalAlpha = 1;
        }
      }
      if (cur >= 0) {
        const [x, y] = pos(Math.min(beats - 1e-3, cur)), hop = Math.abs(Math.sin(cur % 1 * Math.PI)) * cr * 0.8;
        const col = part.kind === "answer" ? TURN.you : TURN.monster;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(x, y - cr * 1.7);
        c.lineTo(x, y + cr * 1.5);
        c.lineWidth = 7;
        c.strokeStyle = INK;
        c.stroke();
        c.lineWidth = 3.6;
        c.strokeStyle = col;
        c.stroke();
        circle(c, x, y - cr * 1.7 - hop * 0.7, cr * 0.62);
        paint(c, col, 2.6);
        circle(c, x - cr * 0.18, y - cr * 1.86 - hop * 0.7, cr * 0.17);
        c.fillStyle = "#fff";
        c.fill();
      }
    }
    function drawJudged(n, x, y, r, K, t2, burst) {
      const a = Math.max(0, t2 - (n.hitAt ?? n.t)), pop = a < 0.16 ? 1 + (1 - a / 0.16) * 0.55 : 1;
      if (n.state === "perfect") {
        star(c, x, y, r * burst * pop, 12, 0.78, a * 1.4);
        c.fillStyle = JUDGE.perfect;
        c.fill();
        c.lineWidth = 2.4;
        c.strokeStyle = INK;
        c.stroke();
        noteShape(x, y, r * 0.86 * pop, K);
      } else if (n.state === "good") {
        noteShape(x, y, r * 0.95 * pop, K);
        circle(c, x, y, r * 1.3 * pop);
        c.lineWidth = 3.2;
        c.strokeStyle = "#17a98a";
        c.stroke();
      } else {
        c.globalAlpha = 0.45;
        circle(c, x, y, r);
        c.fillStyle = "#9a8bad";
        c.fill();
        c.globalAlpha = 1;
        circle(c, x, y, r);
        c.lineWidth = 2.4;
        c.strokeStyle = "rgba(42,16,72,0.5)";
        c.stroke();
        c.beginPath();
        const q = r * 0.62 * pop;
        c.moveTo(x - q, y - q);
        c.lineTo(x + q, y + q);
        c.moveTo(x + q, y - q);
        c.lineTo(x - q, y + q);
        c.lineWidth = 5;
        c.lineCap = "round";
        c.strokeStyle = "#d92b4b";
        c.stroke();
      }
    }
    function drawFog(B, t2, two) {
      c.save();
      rrect(c, 3, 3, B.w - 6, B.h - 6, 13);
      c.clip();
      for (let i = 0; i < 9; i++) {
        const x = B.w * (0.24 + i * 0.066) + Math.sin(t2 * 0.9 + i) * 6, y = B.h * (0.36 + i % 3 * 0.13);
        circle(c, x, y, B.h * 0.26);
        c.fillStyle = i % 2 ? "#cfc0ea" : "#e2d6f6";
        c.fill();
      }
      if (two) for (let i = 0; i < 6; i++) {
        circle(c, B.w * (0.3 + i * 0.09), B.h * 0.78, B.h * 0.2);
        c.fillStyle = "#d8caef";
        c.fill();
      }
      c.restore();
    }
    function drawHp(run) {
      const d = run.duel, H = L.hp, h = (L.mode === "tall" ? 15 : 13) * L.big, x = H.x - H.w / 2, k = clamp01(d.hp / d.hpMax);
      if (run.mode === "school" || noText) return;
      const name = t("mon." + d.monster) + (d.monster === "grumm" && Math.floor(d.no / 4) > 0 && run.mode !== "daily" ? " " + [
        "",
        "II",
        "III",
        "IV",
        "V",
        "VI",
        "VII",
        "VIII",
        "IX",
        "X"
      ][Math.min(9, Math.floor(d.no / 4))] : "");
      label(name, H.x, H.y - 3 * L.big, (L.mode === "tall" ? 21 : 18) * L.big, d.boss ? YELLOW : "#fff");
      const y = H.y + (L.mode === "tall" ? 12 : 9) * L.big;
      rrect(c, x, y, H.w, h, h / 2);
      c.fillStyle = "rgba(30,8,60,0.75)";
      c.fill();
      if (k > 0.01) {
        rrect(c, x, y, Math.max(h, H.w * k), h, h / 2);
        c.fillStyle = shade(c, x, y, x, y + h, d.boss ? "#ffe07a" : "#ff9a85", d.boss ? "#ff9a1f" : CORAL);
        c.fill();
      }
      rrect(c, x, y, H.w, h, h / 2);
      c.lineWidth = 3;
      c.strokeStyle = INK;
      c.stroke();
      c.fillStyle = "#fff";
      c.fillRect(x + H.w * 0.24 - 1, y + 2, 2.4, h - 4);
    }
    function armFor(run, pad3, t2) {
      let k = 0.45, flash = 0, hop = 0, open = 0;
      for (const r of [
        run.prevRound,
        run.round,
        run.nextRound
      ]) {
        if (!r) continue;
        for (const n of r.notes) {
          const d = t2 - n.callT, held = n.holdBeats * r.spb;
          if (r.pads === 1 ? n.i % 2 !== pad3 : n.pad !== pad3) continue;
          if (d < 0 && d > -0.2) k = d < -0.08 ? lerp(0.45, 1, clamp01((d + 0.2) / 0.12)) : lerp(1, 0, clamp01((d + 0.08) / 0.08));
          else if (held && d >= 0 && d < held) {
            k = 0.12 + 0.12 * Math.abs(Math.sin(t2 * 38));
            flash = 0.8;
            open = 0.8;
          } else if (d >= 0 && d < 0.2) {
            k = lerp(0, 0.45, ease(d / 0.2));
            flash = Math.max(flash, 1 - d / 0.2);
            hop = Math.max(hop, Math.sin(clamp01(d / 0.2) * Math.PI));
            open = Math.max(open, 1 - d / 0.24);
          }
        }
      }
      return {
        k,
        flash,
        hop,
        open
      };
    }
    function drawTheMonster(run, t2, view) {
      const d = run.duel, b = run.block;
      if (!b) return;
      const id = d.monster, S2 = L.mScale * Math.min(1.12, 122 / (monsterHeight(id) + 8)) * (d.boss ? 1.04 : 1);
      let x = L.mx, y = L.ground + L.stageH * 0.1, rot = 0, sx = 1, sy = 1, alpha = 1;
      const beat = (t2 - b.t0) / b.spb % 1;
      const A = armFor(run, 0, t2), R2 = armFor(run, 1, t2);
      let mood = view.time < mon.moodTill ? mon.mood : d.hp < d.hpMax * 0.4 ? "angry" : "ok";
      const playing = b.kind === "call";
      if (b.kind === "enter") {
        const k = clamp01((t2 - b.t0) / (b.spb * 1.7));
        y -= Math.abs(Math.sin(k * Math.PI * 1.5)) * L.h * 0.12 * (1 - k);
        x += (1 - ease(k)) * L.w * 0.7;
        mood = k < 1 ? "happy" : d.boss ? "angry" : "ok";
      }
      if (b.kind === "rollIn" || b.kind === "roll") {
        mood = "dizzy";
        rot = Math.sin(t2 * 9) * 0.07;
      }
      if (b.kind === "ko") {
        const s = (t2 - b.t0) / (b.beats * b.spb), k = view.reduced ? s : s < 0.4 ? s * 0.32 : 0.128 + (s - 0.4) * 1.45;
        mood = "ko";
        rot = k * 9;
        x += Math.sin(k * 3) * L.w * 0.28;
        y -= Math.sin(clamp01(k * 0.72) * Math.PI) * L.h * 0.3 + k * L.h * 0.16;
        const q = Math.max(0.05, 1 - k * 0.95);
        sx = sy = q;
        alpha = k > 0.85 ? Math.max(0, 1 - (k - 0.85) * 6) : 1;
      }
      if (b.kind === "leave") {
        const k = clamp01((t2 - b.t0) / (b.beats * b.spb));
        x -= ease(k) * L.w * 0.8;
        mood = "happy";
        y -= Math.abs(Math.sin(k * 14)) * 12;
      }
      const hurt = clamp01(1 - (view.time - mon.hurtAt) / 0.32) * mon.hurtPow;
      const sq = playing || b.kind === "answer" ? beat < 0.22 ? (0.22 - beat) * 0.18 : 0 : 0;
      y -= Math.max(A.hop, R2.hop) * 7 * S2;
      sx *= 1 + sq * 0.6 + hurt * 0.1;
      sy *= 1 - sq - hurt * 0.12;
      x += Math.sin(view.time * 60) * hurt * 5;
      rot += Math.sin(view.time * 30) * hurt * 0.05;
      c.save();
      c.globalAlpha = alpha;
      if (b.kind !== "ko") {
        oval(c, x, L.ground + L.stageH * 0.12, 44 * S2 * (1 - Math.max(A.hop, R2.hop) * 0.1), 7 * S2);
        c.fillStyle = "rgba(30,5,60,0.3)";
        c.fill();
      }
      c.translate(x, y);
      if (b.kind === "ko") {
        c.translate(0, -48 * S2);
        c.rotate(rot);
        c.translate(0, 48 * S2 * sx);
      } else c.rotate(rot);
      c.scale(S2 * sx, S2 * sy);
      const p = {
        time: view.time,
        mood,
        open: mood === "ok" || mood === "angry" ? Math.max(A.open, R2.open) : mood === "wow" ? 0.8 : mood === "happy" ? 0.55 : 0.2,
        blink: view.time % 3.4 < 0.1,
        lookX: playing ? Math.sin(t2 * 2) * 0.5 : L.mode === "ultra" ? 0.9 : 0,
        lookY: playing ? 0 : 0.9,
        armL: mood === "ko" ? 1 : A.k,
        armR: mood === "ko" ? 1 : R2.k,
        flashL: A.flash,
        flashR: R2.flash,
        beat,
        world
      };
      drawMonster(c, id, p);
      c.restore();
      mon.x = x;
      mon.y = y - 55 * S2;
    }
    function armOfBonk(i, view, ready) {
      const a = view.time - pads[i].at;
      const rest = ready ? 0.86 : 0.42;
      return pads[i].held ? 0.06 + 0.12 * Math.abs(Math.sin(view.time * 40)) : a < 0.05 ? 0 : a < 0.2 ? lerp(0, rest, ease((a - 0.05) / 0.15)) : rest;
    }
    function drawPlayer(run, t2, view) {
      const b = run && run.block, kind = b ? b.kind : "title";
      const beat = b ? (t2 - b.t0) / b.spb % 1 : 0;
      const ready = kind === "answer" || kind === "roll" || kind === "rollIn" || kind === "count";
      const s = L.bSize / 100;
      const jumpA = view.time - bonk.jumpAt, jump = jumpA < 0.5 ? Math.sin(jumpA / 0.5 * Math.PI) * 22 : kind === "ko" ? Math.abs(Math.sin(t2 / b.spb * Math.PI)) * 24 : 0;
      const mood = run && run.over ? "dizzy" : view.time < bonk.till ? bonk.mood : kind === "ko" ? "happy" : run && run.hearts <= 1.5 && kind !== "enter" ? "sad" : "ok";
      c.save();
      c.translate(L.bx, L.bGround);
      c.scale(s, s);
      drawBonk(c, {
        time: view.time,
        mood,
        open: mood === "happy" ? 0.8 : mood === "wow" ? 0.7 : kind === "roll" ? 0.8 : 0,
        lookY: ready ? -0.3 : -1,
        lookX: L.mode === "ultra" ? -0.9 : 0,
        armL: kind === "ko" ? 1 : armOfBonk(0, view, ready),
        armR: kind === "ko" ? 1 : armOfBonk(1, view, ready),
        beat,
        jump,
        reach: 1,
        blink: view.time % 4.1 < 0.1
      }, look);
      c.restore();
    }
    function drawPads(run, view) {
      const one = !run || run.duel.pads === 1;
      for (const i of [
        0,
        1
      ]) {
        const skin = one ? "one" : (view.swap ? 1 - i : i) ? "tak" : "bonk";
        const a = view.time - pads[i].at, hit = pads[i].held ? 0.7 : clamp01(1 - a / 0.16);
        const k = 1 - hit * 0.05;
        c.save();
        c.translate(L.padX[i], L.padY);
        c.scale(1 + hit * 0.03, k);
        c.translate(-L.padX[i], -L.padY);
        const next = view.hint === (i === 0 ? "L" : "R") || view.hint === "both";
        drawDrum(c, L.padX[i], L.padY, L.padR, {
          shell: look.drum,
          skin,
          hit,
          flag: null,
          glow: Math.max(hit, view.ready ? 0.28 + 0.14 * Math.sin(view.time * 8) : 0, next ? 0.9 : 0)
        });
        c.restore();
        const text = view.keys ? view.keys[i] : one ? t("pad.one") : skin === "tak" ? t("pad.tak") : t("pad.bonk");
        label(text, L.padX[i], L.padY + L.padR * 0.66, L.padR * 0.34, "#fff", {
          sw: 0.24
        });
      }
    }
    function drawWaves(view) {
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i], k = (view.time - w.at) / 0.26;
        if (k >= 1) {
          waves.splice(i, 1);
          continue;
        }
        const x0 = L.padX[w.pad], y0 = L.padY, x1 = mon.x || L.mx, y1 = mon.y || L.ground - 60;
        const a = Math.atan2(y1 - y0, x1 - x0);
        c.save();
        c.globalAlpha = 1 - k * 0.6;
        c.lineCap = "round";
        for (let q = 0; q < 3; q++) {
          const kk = clamp01(k - q * 0.09), x = lerp(x0, x1, kk), y = lerp(y0, y1, kk), r = 16 + kk * 34 + q * 3;
          c.beginPath();
          c.arc(x, y, r, a - 0.7, a + 0.7);
          c.lineWidth = 7 - q * 1.6;
          c.strokeStyle = w.color;
          c.stroke();
        }
        c.restore();
      }
    }
    function render(run, view) {
      time = view.time;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.globalAlpha = 1;
      if (!bg) return;
      c.drawImage(bg, 0, 0, L.w, L.h);
      if (oldBg && bgFade < 1) {
        bgFade = Math.min(1, bgFade + view.dt * 1.4);
        c.globalAlpha = 1 - bgFade;
        c.drawImage(oldBg, 0, 0, L.w, L.h);
        c.globalAlpha = 1;
        if (bgFade >= 1) oldBg = null;
      }
      if (view.shake) c.translate(view.shake.x, view.shake.y);
      const b = run && run.block, t2 = view.t;
      const abs = b ? b.beat0 + (t2 - b.t0) / b.spb : view.menuBeat ?? view.time * 1.7, beat = (abs % 1 + 1) % 1, beatNo = Math.floor(abs);
      const layer = run ? run.layer : 2, you = b && (b.kind === "answer" || b.kind === "roll");
      if (quality !== "low") drawBeams(c, L, world, look.lights, view.time, layer / 3, view.title ? "both" : you ? "you" : "monster");
      drawBulbs(c, L, world, beatNo);
      if (view.title) {
        drawTitle(view, beat, beatNo);
        if (view.particles) view.particles.draw(c, noText);
        return;
      }
      if (!run || !b) return;
      if (run.duel.world !== world) setWorld(run.duel.world);
      if (b.kind !== "done") drawTheMonster(run, t2, view);
      drawCrowd(c, L, world, beat, beatNo, layer, view.time);
      if (view.zones > 0) {
        const y = L.bar.y + L.bar.h + 14, one = run.duel.pads === 1;
        for (const i of [
          0,
          1
        ]) {
          const tak = view.swap ? i === 0 : i === 1;
          c.globalAlpha = 0.16 * view.zones;
          c.fillStyle = one ? "#ff9a85" : tak ? "#ffd23f" : "#a57bff";
          rrect(c, i ? L.w / 2 + 4 : 6, y, L.w / 2 - 10, L.h - y - 6, 22);
          c.fill();
          c.globalAlpha = 0.75 * view.zones;
          c.setLineDash([
            12,
            9
          ]);
          c.lineWidth = 3.5;
          c.strokeStyle = "#fff";
          c.stroke();
          c.setLineDash([]);
        }
        c.globalAlpha = 1;
      }
      drawPlayer(run, t2, view);
      drawBar(run, t2, view);
      drawPads(run, view);
      drawWaves(view);
      drawHp(run);
      view.particles?.draw(c, noText);
      if (view.flash > 0) {
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.globalAlpha = view.flash;
        c.fillStyle = "#fff6da";
        c.fillRect(0, 0, L.w, L.h);
        c.globalAlpha = 1;
      }
    }
    function drawTitle(view, beat, beatNo) {
      const tall = L.mode === "tall", size = tall ? Math.min(L.w * 0.86, L.h * 0.38) : L.h * 0.66;
      const dy = tall && view.first ? 0.115 : 0;
      const x = tall ? L.w / 2 : L.w * (L.mode === "ultra" ? 0.3 : 0.29), y = tall ? L.h * (0.665 + dy) : L.h * 0.97, s = size / 100;
      const band = tall ? [
        [
          0.17,
          0.44,
          "zottel"
        ],
        [
          0.83,
          0.44,
          "quakko"
        ],
        [
          0.5,
          0.4,
          "grumm"
        ]
      ] : [
        [
          0.07,
          0.6,
          "zottel"
        ],
        [
          0.52,
          0.62,
          "quakko"
        ],
        [
          0.29,
          0.5,
          "grumm"
        ]
      ];
      if (tall && !view.first) band.pop();
      for (const [bx, by, id] of band) {
        const k = beatNo % 2 === (id === "grumm" ? 0 : 1) ? 1 - beat : 0.2, q = (tall ? L.w * 0.42 : L.h * 0.4) / 115;
        c.save();
        c.translate(L.w * bx, L.h * (by + dy) - Math.sin(beat * Math.PI) * 8);
        c.scale(q, q);
        drawMonster(c, id, {
          time: view.time,
          mood: "ok",
          open: k * 0.7,
          armL: beatNo % 2 ? k : 0.8,
          armR: beatNo % 2 ? 0.8 : k,
          lookX: L.w * bx < x ? 0.5 : -0.5,
          lookY: 0.7,
          blink: view.time % 3.1 < 0.1,
          beat,
          world
        });
        c.restore();
      }
      const save = [
        L.crowdY,
        L.crowd
      ];
      L.crowd = tall ? L.w * 0.09 : L.h * 0.1;
      L.crowdY = tall ? L.h * (0.455 + dy) : L.h * 0.66;
      drawCrowd(c, L, world, beat, beatNo, 3, view.time);
      [L.crowdY, L.crowd] = save;
      oval(c, x, y, size * 0.72, size * 0.16);
      c.fillStyle = WORLD[world].floor[0];
      c.fill();
      c.lineWidth = 4;
      c.strokeStyle = INK;
      c.stroke();
      const step = Math.floor(beat * 2) + beatNo % 2 * 2, a = beat * 2 % 1, up = (k) => k ? lerp(0, 1, ease(clamp01(a * 1.6))) : 0.95 - 0.95 * clamp01((a - 0.72) / 0.28);
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      drawBonk(c, {
        time: view.time,
        mood: beatNo % 8 === 7 ? "happy" : "ok",
        open: 0.65,
        lookX: Math.sin(view.time * 0.8) * 0.4,
        lookY: 0.1,
        armL: up(step % 2 === 0),
        armR: up(step % 2 === 1),
        beat,
        jump: beatNo % 8 === 7 ? Math.sin(beat * Math.PI) * 12 : 0,
        reach: 0,
        blink: view.time % 4 < 0.12
      }, look);
      drawDrum(c, -33, -13, 25, {
        shell: look.drum,
        skin: "bonk",
        hit: step % 2 === 0 ? 1 - a : 0
      });
      drawDrum(c, 33, -13, 25, {
        shell: look.drum,
        skin: "tak",
        hit: step % 2 === 1 ? 1 - a : 0
      });
      c.restore();
    }
    return {
      get quality() {
        return quality;
      },
      get world() {
        return world;
      },
      get layout() {
        return L;
      },
      get noText() {
        return noText;
      },
      resize,
      render,
      setWorld,
      setQuality(q) {
        if (q !== quality) {
          quality = q;
          bg = null;
          resize();
        }
      },
      setNoText(v) {
        noText = !!v;
      },
      setLook(l) {
        look = l || {};
      },
      get look() {
        return look;
      },
      monster: () => ({
        x: mon.x || L.mx,
        y: mon.y || L.ground - 60
      }),
      // reactions
      pad(i, at, held = false) {
        pads[i].at = at;
        pads[i].held = held;
      },
      padUp(i) {
        pads[i].held = false;
      },
      wave(i, at, color) {
        if (waves.length < 8) waves.push({
          pad: i,
          at,
          color
        });
      },
      hurtMonster(at, pow) {
        mon.hurtAt = at + 0.14;
        mon.hurtPow = pow;
      },
      monsterMood(m, till) {
        mon.mood = m;
        mon.moodTill = till;
      },
      bonkMood(m, till) {
        bonk.mood = m;
        bonk.till = till;
      },
      bonkJump(at) {
        bonk.jumpAt = at;
      },
      reset() {
        waves.length = 0;
        pads.forEach((p) => {
          p.at = -9;
          p.held = false;
        });
        mon.moodTill = 0;
        bonk.till = 0;
        mon.hurtAt = -9;
        bonk.jumpAt = -9;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/render/particles.js
  var MAX = 420;
  function createParticles() {
    const pool = Array.from({
      length: MAX
    }, () => ({
      on: false
    }));
    let cursor = 0;
    const texts = [];
    function add(p) {
      for (let k = 0; k < MAX; k++) {
        const q = pool[cursor];
        cursor = (cursor + 1) % MAX;
        if (!q.on) {
          Object.assign(q, {
            on: true,
            age: 0,
            g: 0,
            drag: 0.93,
            size: 4,
            spin: 0,
            rot: 0,
            kind: "dot"
          }, p);
          return;
        }
      }
    }
    const rnd = (a, b) => a + (b - a) * Math.random();
    return {
      pool,
      texts,
      spark(x, y, color, n = 6, speed = 260, size = 5) {
        for (let i = 0; i < n; i++) {
          const a = rnd(0, TAU), v = speed * rnd(0.35, 1);
          add({
            x,
            y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            life: rnd(0.25, 0.5),
            color,
            size: size * rnd(0.6, 1.1),
            kind: i % 3 ? "dot" : "star"
          });
        }
      },
      ring(x, y, color, r = 40, life = 0.35) {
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
      note(x, y, color) {
        add({
          kind: "note",
          x,
          y,
          vx: rnd(-40, 40),
          vy: rnd(-150, -80),
          life: rnd(0.8, 1.3),
          color,
          size: rnd(9, 15),
          drag: 0.985,
          spin: rnd(-1, 1)
        });
      },
      confetti(x, y, n = 60, power = 1) {
        for (let i = 0; i < n; i++) {
          const a = -Math.PI / 2 + rnd(-1.15, 1.15), v = rnd(260, 720) * power;
          add({
            kind: "conf",
            x,
            y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            g: 620,
            drag: 0.975,
            life: rnd(1.3, 2.4),
            color: CONFETTI[i % CONFETTI.length],
            size: rnd(5, 9),
            spin: rnd(-9, 9),
            rot: rnd(0, 6)
          });
        }
      },
      text(x, y, str, color, size = 28, life = 0.7, vy = -70, tag = null) {
        if (tag !== null) {
          const i = texts.findIndex((q) => q.tag === tag);
          if (i >= 0) texts.splice(i, 1);
        }
        if (texts.length > 14) texts.shift();
        texts.push({
          x,
          y,
          str,
          color,
          size,
          life,
          age: 0,
          vy,
          tag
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
          p.vy = p.vy * d + p.g * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.spin * dt;
        }
        for (let i = texts.length - 1; i >= 0; i--) {
          const t2 = texts[i];
          t2.age += dt;
          t2.y += t2.vy * dt;
          t2.vy *= Math.pow(0.9, dt * 60);
          if (t2.age >= t2.life) texts.splice(i, 1);
        }
      },
      draw(c, noText) {
        for (const p of pool) {
          if (!p.on) continue;
          const k = 1 - p.age / p.life;
          c.globalAlpha = Math.min(1, k * 2);
          c.fillStyle = p.color;
          if (p.kind === "dot") {
            c.beginPath();
            c.arc(p.x, p.y, p.size * k, 0, TAU);
            c.fill();
          } else if (p.kind === "star") {
            star(c, p.x, p.y, p.size * 1.6 * k, 4, 0.4, p.age * 6);
            c.fill();
          } else if (p.kind === "ring") {
            c.beginPath();
            c.arc(p.x, p.y, p.size * (0.4 + 0.6 * (1 - k * k)), 0, TAU);
            c.lineWidth = 7 * k;
            c.strokeStyle = p.color;
            c.stroke();
          } else if (p.kind === "conf") {
            c.save();
            c.translate(p.x, p.y);
            c.rotate(p.rot);
            c.scale(1, Math.abs(Math.cos(p.age * 9 + p.rot)) * 0.8 + 0.2);
            c.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.3);
            c.restore();
          } else if (p.kind === "note") {
            c.save();
            c.translate(p.x, p.y);
            c.rotate(p.rot * 0.3);
            const s = p.size;
            c.beginPath();
            c.ellipse(-s * 0.2, s * 0.45, s * 0.42, s * 0.3, -0.4, 0, TAU);
            c.fill();
            c.fillRect(s * 0.1, -s * 0.8, s * 0.16, s * 1.3);
            c.beginPath();
            c.moveTo(s * 0.1, -s * 0.8);
            c.quadraticCurveTo(s * 0.75, -s * 0.5, s * 0.6, 0);
            c.quadraticCurveTo(s * 0.5, -s * 0.35, s * 0.1, -s * 0.35);
            c.fill();
            c.restore();
          }
        }
        c.globalAlpha = 1;
        if (noText) return;
        for (const t2 of texts) {
          const k = t2.age / t2.life, s = t2.size * (k < 0.14 ? 0.6 + k / 0.14 * 0.6 : 1.2 - Math.min(0.2, (k - 0.14) * 2));
          c.save();
          c.translate(t2.x, t2.y);
          c.rotate(-0.06);
          c.globalAlpha = k > 0.65 ? (1 - k) / 0.35 : 1;
          c.font = `${s}px 'Lilita One', sans-serif`;
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.lineJoin = "round";
          c.lineWidth = Math.max(4, s * 0.24);
          c.strokeStyle = INK;
          c.strokeText(t2.str, 0, 0);
          c.fillStyle = t2.color;
          c.fillText(t2.str, 0, 0);
          c.restore();
        }
        c.globalAlpha = 1;
      },
      clear() {
        for (const p of pool) p.on = false;
        texts.length = 0;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/audio/engine.js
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
    function build2() {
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
    const sync = {
      list: [],
      off: 0,
      valid: false,
      latency: 0
    };
    function measure() {
      if (!ctx || ctx.state !== "running") {
        sync.list.length = 0;
        sync.valid = false;
        return;
      }
      const now = performance.now() / 1e3;
      let off, exact = false;
      try {
        const ts = ctx.getOutputTimestamp ? ctx.getOutputTimestamp() : null;
        if (ts && ts.contextTime > 0 && ts.performanceTime > 0 && Math.abs(now - ts.performanceTime / 1e3) < 0.5) {
          off = ts.contextTime - ts.performanceTime / 1e3;
          exact = true;
        }
      } catch {
      }
      if (!exact) off = ctx.currentTime - now - (ctx.outputLatency || ctx.baseLatency || 0);
      sync.list.push(off);
      if (sync.list.length > 24) sync.list.shift();
      const s = [
        ...sync.list
      ].sort((a, b) => a - b);
      const target = exact ? s[s.length >> 1] : s[s.length - 1];
      if (!sync.valid || Math.abs(target - sync.off) > 0.03) sync.off = target;
      else sync.off += (target - sync.off) * 0.15;
      sync.valid = true;
      sync.latency = Math.max(0, Math.min(0.25, ctx.currentTime - (now + sync.off)));
    }
    const audible = () => state.platformEnabled && !state.muted && !state.paused;
    function apply() {
      if (!ctx) return;
      const t2 = ctx.currentTime;
      clearTimeout(suspendTimer);
      nodes.music.gain.setTargetAtTime(state.music * 0.5, t2, 0.05);
      nodes.sfx.gain.setTargetAtTime(state.sfx * 0.85, t2, 0.02);
      if (audible()) {
        sync.list.length = 0;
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
      measure,
      get latency() {
        return sync.latency;
      },
      // when to start a sound so that it is heard at game-clock time p (seconds)
      ctxTime: (p) => Math.max(ctx.currentTime, p + sync.off),
      get offset() {
        return sync.off;
      },
      get muted() {
        return state.muted;
      },
      get audible() {
        return audible();
      },
      // Create the context as early as possible; the browser may keep it suspended until a tap.
      start() {
        if (!ctx) build2();
        if (ctx && audible() && ctx.state !== "running") ctx.resume().catch(() => {
        });
      },
      // Call from a user gesture (pointerdown / keydown).
      unlock() {
        if (!ctx) build2();
        if (!ctx) return;
        if (audible() && ctx.state !== "running") ctx.resume().catch(() => {
        });
        try {
          const src2 = ctx.createBufferSource();
          src2.buffer = ctx.createBuffer(1, 1, 22050);
          src2.connect(ctx.destination);
          src2.start(0);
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/audio/synth.js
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
    const src2 = a.ctx.createBufferSource();
    src2.buffer = a.noise;
    src2.loop = true;
    src2.start(t2, Math.random() * 0.5);
    src2.stop(t2 + dur);
    return src2;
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/audio/kits.js
  var KITS = {
    std: {
      0(a, o, t2, v) {
        tone(a, o, t2, {
          type: "sine",
          from: 175,
          to: 62,
          dur: 0.34,
          vol: 0.95 * v
        });
        tone(a, o, t2, {
          type: "triangle",
          from: 330,
          to: 110,
          dur: 0.07,
          vol: 0.4 * v
        });
        noiseBurst(a, o, t2, {
          dur: 0.03,
          vol: 0.22 * v,
          type: "lowpass",
          from: 1800
        });
      },
      1(a, o, t2, v) {
        tone(a, o, t2, {
          type: "triangle",
          from: 980,
          to: 760,
          dur: 0.09,
          vol: 0.55 * v
        });
        noiseBurst(a, o, t2, {
          dur: 0.07,
          vol: 0.5 * v,
          type: "bandpass",
          from: 2600,
          q: 1.2
        });
      }
    },
    wood: {
      0(a, o, t2, v) {
        tone(a, o, t2, {
          type: "sine",
          from: 262,
          to: 220,
          dur: 0.22,
          vol: 0.8 * v
        });
        tone(a, o, t2, {
          type: "sine",
          from: 880,
          to: 780,
          dur: 0.05,
          vol: 0.3 * v
        });
      },
      1(a, o, t2, v) {
        tone(a, o, t2, {
          type: "sine",
          from: 1320,
          to: 1240,
          dur: 0.08,
          vol: 0.6 * v
        });
        tone(a, o, t2, {
          type: "triangle",
          from: 2640,
          to: 2400,
          dur: 0.03,
          vol: 0.25 * v
        });
      }
    },
    mint: {
      0(a, o, t2, v) {
        tone(a, o, t2, {
          type: "sine",
          from: 140,
          to: 55,
          dur: 0.4,
          vol: 1 * v
        });
        noiseBurst(a, o, t2, {
          dur: 0.05,
          vol: 0.15 * v,
          type: "highpass",
          from: 4e3
        });
      },
      1(a, o, t2, v) {
        noiseBurst(a, o, t2, {
          dur: 0.16,
          vol: 0.55 * v,
          type: "bandpass",
          from: 1900,
          q: 0.7
        });
        tone(a, o, t2, {
          type: "triangle",
          from: 240,
          to: 170,
          dur: 0.08,
          vol: 0.4 * v
        });
      }
    },
    steel: {
      0(a, o, t2, v) {
        for (const [m, g] of [
          [
            1,
            0.6
          ],
          [
            2,
            0.3
          ],
          [
            3.01,
            0.14
          ]
        ]) tone(a, o, t2, {
          type: "sine",
          from: 220 * m,
          to: 218 * m,
          dur: 0.42 / Math.sqrt(m),
          vol: g * v
        });
      },
      1(a, o, t2, v) {
        for (const [m, g] of [
          [
            1,
            0.5
          ],
          [
            2,
            0.26
          ],
          [
            3.02,
            0.13
          ]
        ]) tone(a, o, t2, {
          type: "sine",
          from: 660 * m,
          to: 655 * m,
          dur: 0.32 / Math.sqrt(m),
          vol: g * v
        });
      }
    },
    bongo: {
      0(a, o, t2, v) {
        tone(a, o, t2, {
          type: "sine",
          from: 290,
          to: 205,
          dur: 0.2,
          vol: 0.9 * v
        });
        noiseBurst(a, o, t2, {
          dur: 0.02,
          vol: 0.25 * v,
          type: "bandpass",
          from: 1400
        });
      },
      1(a, o, t2, v) {
        tone(a, o, t2, {
          type: "sine",
          from: 560,
          to: 430,
          dur: 0.12,
          vol: 0.8 * v
        });
        noiseBurst(a, o, t2, {
          dur: 0.025,
          vol: 0.35 * v,
          type: "bandpass",
          from: 2600
        });
      }
    },
    electro: {
      0(a, o, t2, v) {
        tone(a, o, t2, {
          type: "sawtooth",
          from: 420,
          to: 60,
          dur: 0.24,
          vol: 0.4 * v
        });
        tone(a, o, t2, {
          type: "sine",
          from: 120,
          to: 48,
          dur: 0.3,
          vol: 0.8 * v
        });
      },
      1(a, o, t2, v) {
        for (const d of [
          0,
          0.012,
          0.026
        ]) noiseBurst(a, o, t2 + d, {
          dur: d ? 0.09 : 0.02,
          vol: 0.45 * v,
          type: "bandpass",
          from: 1500,
          q: 1
        });
        tone(a, o, t2, {
          type: "square",
          from: 1600,
          to: 500,
          dur: 0.06,
          vol: 0.1 * v
        });
      }
    },
    gong: {
      0(a, o, t2, v) {
        for (const [f, g, d] of [
          [
            98,
            0.6,
            0.7
          ],
          [
            147,
            0.3,
            0.55
          ],
          [
            233,
            0.2,
            0.4
          ],
          [
            377,
            0.1,
            0.3
          ]
        ]) tone(a, o, t2, {
          type: "sine",
          from: f,
          to: f * 0.985,
          dur: d,
          vol: g * v
        });
      },
      1(a, o, t2, v) {
        for (const [f, g, d] of [
          [
            1046,
            0.4,
            0.4
          ],
          [
            2210,
            0.2,
            0.22
          ],
          [
            3140,
            0.1,
            0.14
          ]
        ]) tone(a, o, t2, {
          type: "sine",
          from: f,
          to: f,
          dur: d,
          vol: g * v
        });
      }
    },
    toy: {
      0(a, o, t2, v) {
        tone(a, o, t2, {
          type: "triangle",
          from: 210,
          to: 420,
          dur: 0.12,
          vol: 0.7 * v,
          curve: "lin"
        });
        tone(a, o, t2 + 0.05, {
          type: "sine",
          from: 420,
          to: 150,
          dur: 0.12,
          vol: 0.45 * v
        });
      },
      1(a, o, t2, v) {
        tone(a, o, t2, {
          type: "square",
          from: 900,
          to: 1700,
          dur: 0.07,
          vol: 0.2 * v,
          curve: "lin"
        });
        tone(a, o, t2, {
          type: "sine",
          from: 1700,
          to: 1300,
          dur: 0.1,
          vol: 0.3 * v
        });
      }
    },
    thunder: {
      0(a, o, t2, v) {
        tone(a, o, t2, {
          type: "sine",
          from: 110,
          to: 36,
          dur: 0.55,
          vol: 1 * v
        });
        noiseBurst(a, o, t2, {
          dur: 0.35,
          vol: 0.4 * v,
          type: "lowpass",
          from: 900,
          to: 120
        });
      },
      1(a, o, t2, v) {
        noiseBurst(a, o, t2, {
          dur: 0.12,
          vol: 0.7 * v,
          type: "highpass",
          from: 2500,
          to: 900
        });
        tone(a, o, t2, {
          type: "sawtooth",
          from: 1200,
          to: 200,
          dur: 0.07,
          vol: 0.18 * v
        });
      }
    }
  };
  var KIT_KEYS = Object.keys(KITS);
  function drumHit(a, dest, t2, pad3, kit = "std", vol = 1) {
    (KITS[kit] || KITS.std)[pad3 ? 1 : 0](a, dest, t2, vol);
  }
  function drumRoll(a, dest, t2, len, pad3, kit, vol) {
    for (let x = 0.055; x < len; x += 0.055) drumHit(a, dest, t2 + x, pad3, kit, vol * 0.4);
  }
  var VOICE = {
    blobbo: 1.2,
    zottel: 0.75,
    grumm: 0.55,
    quakko: 0.9,
    schnapp: 1,
    tuka: 1.5,
    pingo: 1.35,
    brrr: 1.1,
    schneck: 1.25,
    klunk: 0.5,
    funki: 1.6,
    knips: 1.15,
    zyklo: 0.85,
    robob: 0.7,
    kreiso: 0.95
  };
  function monsterHit(a, dest, t2, pad3, id, vol = 1) {
    const k = VOICE[id] || 1, f = (pad3 ? 520 : 190) * k;
    drumHit(a, dest, t2, pad3, "std", vol * 0.72);
    tone(a, dest, t2, {
      type: id === "robob" || id === "kreiso" ? "square" : "sawtooth",
      from: f * 1.25,
      to: f * 0.8,
      dur: pad3 ? 0.09 : 0.13,
      vol: 0.17 * vol,
      attack: 8e-3
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/audio/music.js
  var MENU_BPM = 112;
  var map = (list) => new Map(list.map(([s, m, l]) => [
    s,
    [
      m,
      l
    ]
  ]));
  var SONGS = {
    garage: {
      chords: [
        [
          52,
          59,
          62,
          67
        ],
        [
          52,
          59,
          62,
          67
        ],
        [
          57,
          60,
          64,
          67
        ],
        [
          55,
          59,
          62,
          66
        ]
      ],
      bass: [
        28,
        28,
        33,
        31
      ],
      melody: map([
        [
          0,
          76,
          2
        ],
        [
          3,
          79,
          1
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
          71,
          3
        ],
        [
          14,
          74,
          1
        ],
        [
          15,
          76,
          1
        ],
        [
          16,
          76,
          2
        ],
        [
          19,
          79,
          1
        ],
        [
          20,
          83,
          3
        ],
        [
          24,
          81,
          2
        ],
        [
          27,
          79,
          1
        ],
        [
          28,
          76,
          3
        ],
        [
          32,
          81,
          2
        ],
        [
          35,
          84,
          1
        ],
        [
          36,
          81,
          2
        ],
        [
          39,
          79,
          1
        ],
        [
          40,
          76,
          4
        ],
        [
          46,
          74,
          1
        ],
        [
          47,
          76,
          1
        ],
        [
          48,
          78,
          3
        ],
        [
          51,
          79,
          1
        ],
        [
          52,
          78,
          2
        ],
        [
          54,
          74,
          2
        ],
        [
          56,
          71,
          5
        ]
      ]),
      groove(a, o, t2, st) {
        if (st === 0 || st === 10) kick(a, o, t2, 0.72);
        if (st === 4 || st === 12) snare(a, o, t2, 0.3);
        if (st % 2 === 0) hat(a, o, t2, st % 4 === 2 ? 0.42 : 0.24, st === 14);
      },
      playBass(a, o, t2, st, r, s) {
        const L = {
          0: [
            0,
            2
          ],
          3: [
            0,
            1
          ],
          6: [
            12,
            1.4
          ],
          8: [
            0,
            1
          ],
          11: [
            10,
            1
          ],
          14: [
            7,
            1.6
          ]
        }[st];
        if (L) bass(a, o, t2, r + L[0], s * L[1], 0.95, 0.7);
      },
      playChords(a, o, t2, st, ch, s) {
        if (st === 2 || st === 6 || st === 7 || st === 13) for (const m of ch) pluck(a, o, t2, m + 12, 0.55, "sawtooth", s * (st === 6 ? 1.6 : 0.9));
      },
      playLead(a, o, d, t2, m, l) {
        lead(a, o, d, t2, m, l, 0.55, "square");
      }
    },
    jungle: {
      chords: [
        [
          50,
          57,
          60,
          65
        ],
        [
          48,
          55,
          60,
          64
        ],
        [
          50,
          57,
          60,
          65
        ],
        [
          55,
          59,
          62,
          67
        ]
      ],
      bass: [
        38,
        36,
        38,
        31
      ],
      melody: map([
        [
          0,
          77,
          3
        ],
        [
          3,
          79,
          1
        ],
        [
          4,
          81,
          4
        ],
        [
          10,
          79,
          2
        ],
        [
          12,
          77,
          2
        ],
        [
          14,
          74,
          2
        ],
        [
          16,
          76,
          6
        ],
        [
          24,
          72,
          2
        ],
        [
          26,
          74,
          2
        ],
        [
          28,
          76,
          4
        ],
        [
          32,
          77,
          3
        ],
        [
          35,
          79,
          1
        ],
        [
          36,
          81,
          2
        ],
        [
          38,
          84,
          4
        ],
        [
          44,
          81,
          2
        ],
        [
          46,
          79,
          2
        ],
        [
          48,
          83,
          3
        ],
        [
          51,
          81,
          1
        ],
        [
          52,
          79,
          4
        ],
        [
          58,
          77,
          1
        ],
        [
          60,
          74,
          4
        ]
      ]),
      groove(a, o, t2, st) {
        if (st === 0 || st === 7 || st === 10) kick(a, o, t2, st ? 0.45 : 0.72);
        hat(a, o, t2, st % 4 === 0 ? 0.26 : 0.13);
        const p = {
          3: 330,
          5: 262,
          9: 330,
          11: 392,
          14: 262
        }[st];
        if (p) tone(a, o, t2, {
          type: "sine",
          from: p * 1.15,
          to: p,
          dur: 0.12,
          vol: 0.13
        });
      },
      playBass(a, o, t2, st, r, s) {
        const L = {
          0: [
            0,
            3
          ],
          6: [
            7,
            2
          ],
          8: [
            12,
            2
          ],
          12: [
            7,
            2
          ],
          14: [
            5,
            1.5
          ]
        }[st];
        if (L) {
          pluck(a, o, t2, r + L[0], 2.6, "triangle", s * (L[1] + 1.5));
        }
      },
      playChords(a, o, t2, st, ch) {
        const i = [
          0,
          2,
          1,
          3,
          2,
          1,
          3,
          2
        ][(st >> 1) % 8];
        if (st % 2 === 0) pluck(a, o, t2, ch[i] + 12, 0.95, "sine", 0.26);
      },
      playLead(a, o, d, t2, m, l) {
        lead(a, o, d, t2, m, l, 0.7, "triangle");
      }
    },
    ice: {
      chords: [
        [
          57,
          60,
          64,
          69
        ],
        [
          53,
          57,
          60,
          65
        ],
        [
          48,
          55,
          60,
          64
        ],
        [
          55,
          59,
          62,
          67
        ]
      ],
      bass: [
        33,
        29,
        36,
        31
      ],
      melody: map([
        [
          0,
          81,
          2
        ],
        [
          2,
          84,
          2
        ],
        [
          4,
          88,
          4
        ],
        [
          8,
          86,
          2
        ],
        [
          10,
          84,
          2
        ],
        [
          12,
          83,
          4
        ],
        [
          16,
          81,
          2
        ],
        [
          18,
          84,
          2
        ],
        [
          20,
          81,
          4
        ],
        [
          24,
          77,
          2
        ],
        [
          26,
          79,
          2
        ],
        [
          28,
          81,
          4
        ],
        [
          32,
          79,
          2
        ],
        [
          34,
          84,
          2
        ],
        [
          36,
          88,
          4
        ],
        [
          40,
          91,
          2
        ],
        [
          42,
          88,
          2
        ],
        [
          44,
          84,
          4
        ],
        [
          48,
          86,
          3
        ],
        [
          51,
          88,
          1
        ],
        [
          52,
          86,
          2
        ],
        [
          54,
          83,
          2
        ],
        [
          56,
          79,
          6
        ]
      ]),
      groove(a, o, t2, st) {
        if (st % 4 === 0) kick(a, o, t2, 0.62);
        if (st % 4 === 2) hat(a, o, t2, 0.36, true);
        if (st === 4 || st === 12) noiseBurst(a, o, t2, {
          dur: 0.09,
          vol: 0.13,
          type: "bandpass",
          from: 1700
        });
      },
      playBass(a, o, t2, st, r, s) {
        if (st % 2 === 0) bass(a, o, t2, r + (st % 4 === 2 ? 12 : 0), s * 1.5, 0.75, 0.5);
      },
      playChords(a, o, t2, st, ch, s) {
        if (st === 0) pad(a, o, t2, ch, s * 15, 0.7);
        if (st % 4 !== 1) pluck(a, o, t2, ch[st * 3 % 4] + 24, 0.36, "sine", 0.2);
      },
      playLead(a, o, d, t2, m, l) {
        lead(a, o, d, t2, m, l, 0.62, "triangle");
        pluck(a, d, t2, m + 12, 0.3, "sine", 0.3);
      }
    },
    volcano: {
      chords: [
        [
          40,
          47,
          52
        ],
        [
          41,
          48,
          53
        ],
        [
          40,
          47,
          52
        ],
        [
          38,
          45,
          50
        ]
      ],
      bass: [
        28,
        29,
        28,
        26
      ],
      melody: map([
        [
          0,
          76,
          2
        ],
        [
          2,
          77,
          1
        ],
        [
          3,
          76,
          1
        ],
        [
          4,
          72,
          2
        ],
        [
          6,
          71,
          2
        ],
        [
          8,
          76,
          6
        ],
        [
          16,
          77,
          2
        ],
        [
          18,
          79,
          1
        ],
        [
          19,
          77,
          1
        ],
        [
          20,
          76,
          2
        ],
        [
          22,
          72,
          2
        ],
        [
          24,
          77,
          6
        ],
        [
          32,
          83,
          2
        ],
        [
          34,
          84,
          1
        ],
        [
          35,
          83,
          1
        ],
        [
          36,
          79,
          2
        ],
        [
          38,
          77,
          2
        ],
        [
          40,
          76,
          4
        ],
        [
          44,
          77,
          2
        ],
        [
          46,
          79,
          2
        ],
        [
          48,
          74,
          2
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
          54,
          81,
          2
        ],
        [
          56,
          83,
          7
        ]
      ]),
      groove(a, o, t2, st) {
        if ([
          0,
          3,
          6,
          8,
          11
        ].includes(st)) kick(a, o, t2, st % 8 ? 0.45 : 0.75);
        if (st === 4 || st === 12) snare(a, o, t2, 0.42);
        if (st % 4 === 0) hat(a, o, t2, 0.45, true);
      },
      playBass(a, o, t2, st, r, s) {
        if (st % 2 === 0 || st === 7 || st === 15) bass(a, o, t2, r, s * 0.9, 0.95, 0.9);
      },
      playChords(a, o, t2, st, ch, s) {
        const L = {
          0: 5,
          6: 2,
          8: 5,
          14: 2
        }[st];
        if (L) for (const m of ch) {
          lead(a, o, null, t2, m, s * L, 0.34, "sawtooth");
        }
      },
      playLead(a, o, d, t2, m, l) {
        lead(a, o, d, t2, m, l, 0.6, "sawtooth");
      }
    },
    space: {
      chords: [
        [
          54,
          57,
          61,
          64
        ],
        [
          50,
          54,
          57,
          61
        ],
        [
          57,
          61,
          64,
          68
        ],
        [
          52,
          56,
          59,
          64
        ]
      ],
      bass: [
        30,
        26,
        33,
        28
      ],
      melody: map([
        [
          0,
          78,
          3
        ],
        [
          3,
          81,
          3
        ],
        [
          6,
          85,
          2
        ],
        [
          8,
          83,
          3
        ],
        [
          11,
          81,
          3
        ],
        [
          14,
          80,
          2
        ],
        [
          16,
          78,
          3
        ],
        [
          19,
          76,
          3
        ],
        [
          22,
          74,
          2
        ],
        [
          24,
          76,
          6
        ],
        [
          32,
          85,
          3
        ],
        [
          35,
          88,
          3
        ],
        [
          38,
          85,
          2
        ],
        [
          40,
          83,
          3
        ],
        [
          43,
          81,
          3
        ],
        [
          46,
          83,
          2
        ],
        [
          48,
          80,
          3
        ],
        [
          51,
          83,
          3
        ],
        [
          54,
          88,
          2
        ],
        [
          56,
          87,
          6
        ]
      ]),
      groove(a, o, t2, st) {
        if (st % 4 === 0) kick(a, o, t2, 0.7);
        if (st % 4 === 2) hat(a, o, t2, 0.5, true);
        else if (st % 2) hat(a, o, t2, 0.15);
        if (st === 4 || st === 12) snare(a, o, t2, 0.34);
      },
      playBass(a, o, t2, st, r, s) {
        if (st % 2 === 0) bass(a, o, t2, r + (st % 4 === 2 ? 12 : 0) + (st === 14 ? -5 : 0), s * 1.4, 0.9, 0.8);
      },
      playChords(a, o, t2, st, ch, s) {
        if (st === 0) pad(a, o, t2, ch.map((m) => m + 12), s * 6, 0.6);
        if (st === 3 || st === 6 || st === 10 || st === 14) for (const m of ch) pluck(a, o, t2, m + 12, 0.5, "sawtooth", s * 1.2);
      },
      playLead(a, o, d, t2, m, l) {
        lead(a, o, d, t2, m, l, 0.55, "square");
      }
    }
  };
  var chordOf = (world, bar = 0) => SONGS[world].chords[bar % 4];
  function createMusic(a, clock) {
    let timer = 0, scene = "menu", world = "garage", run = null, done = -1, layerSeen = 0;
    const out = () => a.nodes.musicFilter;
    function step(S2, abs, t2, spb, layer, kind) {
      const st = (abs % 16 + 16) % 16, bar = ((abs >> 4) % 4 + 4) % 4, s = spb / 4, o = out();
      const quiet = kind === "rest" || kind === "count";
      if (kind === "roll" || kind === "rollIn") {
        if (st % 4 === 0) kick(a, o, t2, 0.75);
        if (kind === "rollIn") {
          snare(a, o, t2, 0.08 + st * 0.02);
          if (st === 0) tone(a, o, t2, {
            type: "sawtooth",
            from: 110,
            to: 220,
            dur: spb * 4,
            vol: 0.05,
            curve: "lin"
          });
        } else {
          if (st % 2 === 0) hat(a, o, t2, 0.4);
          if (st % 4 === 2) bass(a, o, t2, S2.bass[bar] + 12, s * 1.6, 0.6, 0.8);
        }
        return;
      }
      if (kind === "ko") {
        if (st === 0 && abs % 16 === 0) {
          kick(a, o, t2, 1);
          noiseBurst(a, o, t2, {
            dur: 1.1,
            vol: 0.32,
            type: "highpass",
            from: 5200,
            to: 2600
          });
        }
        S2.groove(a, o, t2, st);
        if (st === 0) pad(a, o, t2, S2.chords[bar].map((m) => m + 12), spb * 3.6, 0.9);
        const f = [
          0,
          1,
          2,
          3
        ][st >> 1];
        if (st % 2 === 0 && f !== void 0) lead(a, o, a.nodes.delaySend, t2, S2.chords[0][Math.min(f, S2.chords[0].length - 1)] + 24, s * 1.8, 0.75, "square");
        return;
      }
      if (!quiet || st % 4 === 0) S2.groove(a, o, t2, st);
      if (layer >= 1 && !quiet) S2.playBass(a, o, t2, st, S2.bass[bar], s);
      if (layer >= 2) S2.playChords(a, o, t2, st, S2.chords[bar], s);
      if (layer >= 3 && !quiet) {
        const n = S2.melody.get((abs % 64 + 64) % 64);
        if (n) S2.playLead(a, o, a.nodes.delaySend, t2, n[0], s * n[1]);
      }
    }
    const stick = (t2, hi) => {
      tone(a, a.nodes.sfx, t2, {
        type: "triangle",
        from: hi ? 1900 : 1450,
        to: hi ? 1700 : 1300,
        dur: 0.05,
        vol: 0.32
      });
      noiseBurst(a, a.nodes.sfx, t2, {
        dur: 0.02,
        vol: 0.2,
        type: "highpass",
        from: 3500
      });
    };
    function tick() {
      a.measure();
      if (!a.ready) {
        done = clock.song();
        return;
      }
      const now = clock.song(), ahead = Math.min(DUEL.lead - 0.03, 0.13 + a.latency);
      if (!clock.running) return;
      if (done < now - 0.3 || done > now + 1) done = now;
      const until = now + ahead, at = (song) => a.ctxTime(clock.toPerf(song));
      if (scene === "menu" || scene === "over") {
        const spb = 60 / MENU_BPM, s = spb / 4;
        for (let k = Math.ceil((done + 1e-6) / s); k * s <= until; k++) {
          if (scene === "over") {
            if (k % 32 === 0) pad(a, out(), at(k * s), SONGS[world].chords[(k >> 5) % 4], spb * 8, 0.8);
          } else step(SONGS.garage, k, at(k * s), spb, 2 + (k >> 6) % 2, "menu");
        }
        done = until;
        return;
      }
      if (!run) return;
      for (const b of run.blocks) {
        if (b.t1 <= done || b.t0 > until) continue;
        const S2 = SONGS[b.duel.world], s = b.spb / 4;
        for (let k = 0; k < b.beats * 4; k++) {
          const ts = b.t0 + k * s;
          if (ts <= done || ts > until || ts >= b.t1) continue;
          const t2 = at(ts);
          step(S2, b.beat0 * 4 + k, t2, b.spb, run.layer, b.kind);
          if (k % 4 === 0 && (b.kind === "count" || b.kind === "rollIn" || b.kind === "enter" && k >= b.beats * 4 - 16)) stick(t2, k % 16 === 0);
        }
      }
      for (const r of [
        run.round,
        run.nextRound
      ]) {
        if (!r) continue;
        for (const n of r.notes) {
          if (n.sounded || n.callT > until) continue;
          n.sounded = true;
          if (n.callT < now - 0.05) continue;
          const t2 = at(n.callT), id = run.duel.monster;
          monsterHit(a, a.nodes.sfx, t2, r.pads === 1 ? 0 : n.pad, id, 1);
          if (n.holdBeats) drumRoll(a, a.nodes.sfx, t2, n.holdBeats * r.spb, n.pad, "std", 0.8);
        }
      }
      done = until;
      if (run.layer !== layerSeen) {
        layerSeen = run.layer;
        filter();
      }
    }
    function filter() {
      if (!a.ctx) return;
      const f = scene === "play" ? 2600 + layerSeen * 2600 : scene === "over" ? 900 : 5200;
      a.nodes.musicFilter.frequency.setTargetAtTime(f, a.ctx.currentTime, 0.25);
    }
    return {
      start() {
        if (!timer) {
          timer = setInterval(tick, 25);
          tick();
          filter();
        }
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
      setScene(s, r = null) {
        scene = s;
        run = r;
        done = clock.song();
        layerSeen = r ? r.layer : 0;
        if (r) world = r.duel.world;
        filter();
      },
      setWorld(w) {
        world = w;
      },
      resync() {
        done = clock.song();
      },
      tick
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/audio/sfx.js
  function createSfx(a) {
    let kit = "std", world = "garage", rolling = [
      0,
      0
    ];
    const ok = () => a.ready, o = () => a.nodes.sfx, now = () => a.ctx.currentTime;
    const crowd = (t2, dur, vol) => {
      noiseBurst(a, o(), t2, {
        dur,
        vol,
        type: "bandpass",
        from: 900,
        to: 1500,
        q: 0.6
      });
      noiseBurst(a, o(), t2 + 0.05, {
        dur: dur * 0.8,
        vol: vol * 0.6,
        type: "bandpass",
        from: 1900,
        to: 2600,
        q: 1.5
      });
    };
    return {
      setKit(k) {
        kit = k;
      },
      setWorld(w) {
        world = w;
      },
      drum(pad3, vol = 1) {
        if (ok()) drumHit(a, o(), now(), pad3, kit, vol);
      },
      startRoll(pad3) {
        this.stopRoll(pad3);
        if (!ok()) return;
        rolling[pad3] = setInterval(() => {
          if (ok()) drumHit(a, o(), now(), pad3, kit, 0.45);
        }, 62);
      },
      stopRoll(pad3) {
        clearInterval(rolling[pad3]);
        rolling[pad3] = 0;
      },
      stopRolls() {
        this.stopRoll(0);
        this.stopRoll(1);
      },
      perfect(streak) {
        if (!ok()) return;
        const ch = chordOf(world), n = streak % (ch.length * 2), m = ch[n % ch.length] + 24 + (n >= ch.length ? 12 : 0);
        tone(a, o(), now(), {
          type: "sine",
          from: midiToFreq(m),
          to: midiToFreq(m),
          dur: 0.2,
          vol: 0.13
        });
      },
      bad() {
        if (!ok()) return;
        const t2 = now();
        tone(a, o(), t2, {
          type: "square",
          from: 150,
          to: 96,
          dur: 0.16,
          vol: 0.13
        });
        noiseBurst(a, o(), t2, {
          dur: 0.09,
          vol: 0.18,
          type: "lowpass",
          from: 700
        });
      },
      wrong() {
        if (!ok()) return;
        const t2 = now();
        tone(a, o(), t2, {
          type: "square",
          from: 233,
          to: 220,
          dur: 0.13,
          vol: 0.11
        });
        tone(a, o(), t2, {
          type: "square",
          from: 247,
          to: 233,
          dur: 0.13,
          vol: 0.11
        });
      },
      layer(up, n) {
        if (!ok()) return;
        const t2 = now(), ch = chordOf(world);
        (up ? [
          0,
          1,
          2
        ] : [
          2,
          0
        ]).forEach((i, k) => lead(a, o(), null, t2 + k * 0.06, ch[i] + 12 + (up ? n * 2 : 0), 0.09, up ? 0.7 : 0.45, "triangle"));
        if (up) crowd(t2, 0.45, 0.05 + n * 0.025);
      },
      heal() {
        if (!ok()) return;
        const t2 = now();
        [
          76,
          81,
          88
        ].forEach((m, i) => tone(a, o(), t2 + i * 0.07, {
          type: "sine",
          from: midiToFreq(m),
          to: midiToFreq(m),
          dur: 0.22,
          vol: 0.16
        }));
      },
      ko() {
        if (!ok()) return;
        const t2 = now();
        kick(a, o(), t2, 1);
        noiseBurst(a, o(), t2, {
          dur: 0.5,
          vol: 0.4,
          type: "lowpass",
          from: 3e3,
          to: 150
        });
        tone(a, o(), t2 + 0.1, {
          type: "sine",
          from: 300,
          to: 1500,
          dur: 1,
          vol: 0.13,
          curve: "lin"
        });
        crowd(t2 + 0.1, 1.7, 0.2);
      },
      boss() {
        if (!ok()) return;
        const t2 = now();
        for (const [f, v] of [
          [
            65,
            0.4
          ],
          [
            98,
            0.25
          ],
          [
            139,
            0.15
          ]
        ]) tone(a, o(), t2, {
          type: "sine",
          from: f,
          to: f * 0.97,
          dur: 1.6,
          vol: v
        });
        noiseBurst(a, o(), t2, {
          dur: 1,
          vol: 0.1,
          type: "bandpass",
          from: 3e3
        });
      },
      enter() {
        if (!ok()) return;
        const t2 = now();
        tone(a, o(), t2, {
          type: "sine",
          from: 200,
          to: 620,
          dur: 0.22,
          vol: 0.18,
          curve: "lin"
        });
        tone(a, o(), t2 + 0.42, {
          type: "sine",
          from: 130,
          to: 55,
          dur: 0.3,
          vol: 0.5
        });
      },
      trick() {
        if (!ok()) return;
        const t2 = now();
        [
          67,
          74,
          70,
          79
        ].forEach((m, i) => tone(a, o(), t2 + i * 0.08, {
          type: "triangle",
          from: midiToFreq(m + 12),
          to: midiToFreq(m + 12),
          dur: 0.12,
          vol: 0.2
        }));
      },
      laugh() {
        if (!ok()) return;
        const t2 = now();
        for (let i = 0; i < 4; i++) tone(a, o(), t2 + i * 0.1, {
          type: "sawtooth",
          from: 210 - i * 18,
          to: 150 - i * 14,
          dur: 0.075,
          vol: 0.09
        });
      },
      over() {
        if (!ok()) return;
        const t2 = now();
        [
          67,
          63,
          60,
          55
        ].forEach((m, i) => lead(a, o(), null, t2 + i * 0.2, m, 0.28, 0.9, "triangle"));
        noiseBurst(a, o(), t2, {
          dur: 0.6,
          vol: 0.2,
          type: "lowpass",
          from: 1500,
          to: 100
        });
      },
      record() {
        if (!ok()) return;
        const t2 = now();
        [
          72,
          76,
          79,
          84,
          88
        ].forEach((m, i) => lead(a, o(), null, t2 + i * 0.08, m, i === 4 ? 0.5 : 0.09, 0.9, "square"));
        crowd(t2, 1.2, 0.14);
      },
      coin() {
        if (!ok()) return;
        const t2 = now();
        tone(a, o(), t2, {
          type: "square",
          from: 988,
          to: 988,
          dur: 0.06,
          vol: 0.09
        });
        tone(a, o(), t2 + 0.06, {
          type: "square",
          from: 1319,
          to: 1319,
          dur: 0.16,
          vol: 0.09
        });
      },
      click() {
        if (!ok()) return;
        tone(a, o(), now(), {
          type: "triangle",
          from: 520,
          to: 340,
          dur: 0.06,
          vol: 0.25
        });
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/input/input.js
  var stampOf = (e) => {
    const now = performance.now(), s = e.timeStamp;
    return (s > 0 && s <= now + 5 && now - s < 1e3 ? s : now) / 1e3;
  };
  var sideOf = (x, w) => x < w / 2 ? 0 : 1;
  var KEY_SIDE = {
    f: 0,
    d: 0,
    arrowleft: 0,
    j: 1,
    k: 1,
    arrowright: 1
  };
  function createInput(el, cb) {
    const down = /* @__PURE__ */ new Map();
    const press = (id, side, t2) => {
      if (down.has(id)) return;
      down.set(id, side);
      cb.onHit(side, t2);
    };
    const lift = (id, t2) => {
      if (!down.has(id)) return;
      const side = down.get(id);
      down.delete(id);
      cb.onRelease(side, t2);
    };
    el.addEventListener("pointerdown", (e) => {
      cb.onAnyPress?.();
      if (!cb.active()) return;
      const r = el.getBoundingClientRect();
      let side = sideOf(e.clientX - r.left, r.width);
      if (e.pointerType === "mouse" && e.button === 2) side = cb.brightSide();
      else if (e.pointerType === "mouse" && e.button !== 0) return;
      press("p" + e.pointerId + (e.pointerType === "mouse" ? "_" + e.button : ""), side, stampOf(e));
      e.preventDefault();
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
      }
    });
    const up = (e) => {
      const t2 = stampOf(e);
      if (e.pointerType === "mouse") {
        for (const id of [
          ...down.keys()
        ]) if (id.startsWith("p" + e.pointerId + "_")) {
          if (e.type === "pointercancel" || id.endsWith("_" + e.button)) lift(id, t2);
        }
      } else lift("p" + e.pointerId, t2);
    };
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("mousedown", (e) => {
      if (e.buttons !== 1 && e.buttons !== 2 && cb.active() && !down.has("p1_" + e.button) && down.size) {
        const r = el.getBoundingClientRect();
        press("p1_" + e.button, e.button === 2 ? cb.brightSide() : sideOf(e.clientX - r.left, r.width), stampOf(e));
      }
    });
    el.addEventListener("mouseup", (e) => lift("p1_" + e.button, stampOf(e)));
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    el.addEventListener("touchstart", (e) => {
      if (cb.active() && e.cancelable && !e.target.closest?.("button,input")) e.preventDefault();
    }, {
      passive: false
    });
    window.addEventListener("keydown", (e) => {
      cb.onAnyPress?.();
      const k = e.key.toLowerCase();
      if (k === "escape" || k === "p") {
        if (!e.repeat) cb.onPause();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (cb.active()) {
        const side = KEY_SIDE[k] ?? (k === " " && cb.oneDrum() ? 1 : null);
        if (side !== null && side !== void 0) {
          if (!e.repeat) press("k" + k, side, stampOf(e));
          e.preventDefault();
          return;
        }
      }
      if (k === "enter" || k === " ") {
        if (!e.repeat && cb.onEnter()) e.preventDefault();
      } else if (k === "r") {
        if (!e.repeat) cb.onRestart();
      }
    });
    window.addEventListener("keyup", (e) => lift("k" + e.key.toLowerCase(), stampOf(e)));
    const clear = () => {
      const t2 = performance.now() / 1e3;
      for (const id of [
        ...down.keys()
      ]) lift(id, t2);
    };
    window.addEventListener("blur", clear);
    return {
      reset() {
        down.clear();
      },
      clear,
      get held() {
        return down.size;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/ui/icons.js
  var svg = (body, vb = "0 0 24 24") => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;
  var S = 'stroke="#2a1048" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"';
  var ICONS = {
    heart: svg(`<path fill="currentColor" ${S} d="M12 20.5S3 15 3 8.8A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 9 2.2c0 6.2-9 11.7-9 11.7Z"/>`),
    gear: svg('<path fill="currentColor" d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm9 4.6v-2.2l-2.3-.6a7 7 0 0 0-.7-1.7l1.2-2-1.6-1.6-2 1.2a7 7 0 0 0-1.7-.7L13.3 3h-2.2l-.6 2.3a7 7 0 0 0-1.7.7l-2-1.2-1.6 1.6 1.2 2a7 7 0 0 0-.7 1.7L3 10.9v2.2l2.3.6c.2.6.4 1.2.7 1.7l-1.2 2 1.6 1.6 2-1.2c.5.3 1.1.5 1.7.7l.6 2.3h2.2l.6-2.3c.6-.2 1.2-.4 1.7-.7l2 1.2 1.6-1.6-1.2-2c.3-.5.5-1.1.7-1.7l2.3-.6Z"/>'),
    hand: svg(`<path fill="#fff" ${S} d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10l.4-.1V8.6a1.5 1.5 0 0 1 3 0v1.7a1.5 1.5 0 0 1 3 .2v1.2a1.5 1.5 0 0 1 2.6 1v3.6c0 3.6-2.6 6.2-6.2 6.2h-1.6c-2 0-3.5-.9-4.6-2.5L5 15.1a1.6 1.6 0 0 1 2.5-2L9 14.6Z"/>`),
    coin: svg('<circle cx="12" cy="12" r="9" fill="#ffcf33" stroke="#2a1048" stroke-width="2"/><path fill="#b06a00" d="M10 6.5h6v2.4h-3.6v6.2a2.7 2.7 0 1 1-2.4-2.6z"/>'),
    play: svg('<path fill="currentColor" d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5Z"/>'),
    star: svg(`<path fill="#ffcf33" ${S} d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/>`),
    wardrobe: svg(`<path fill="#ff5d5d" ${S} d="M3 11h18l-2 9H5z"/><ellipse cx="12" cy="11" rx="9" ry="3" fill="#ffe9c4" ${S}/><path ${S} fill="none" d="M4 3l6 7M20 3l-6 7"/><circle cx="4" cy="3.4" r="2.2" fill="#ffcf33" ${S}/><circle cx="20" cy="3.4" r="2.2" fill="#ffcf33" ${S}/>`),
    posters: svg(`<rect x="4" y="2.5" width="16" height="19" rx="1.5" fill="#ffcf33" ${S}/><circle cx="12" cy="10" r="4.6" fill="#7a3cf0" ${S}/><circle cx="10.4" cy="9.5" r="1.3" fill="#fff"/><circle cx="13.8" cy="9.5" r="1.3" fill="#fff"/><path ${S} d="M8 18h8"/>`),
    tasks: svg(`<rect x="4" y="3" width="16" height="18" rx="2" fill="#fff1d6" ${S}/><path fill="none" stroke="#17a98a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M7 8l1.5 1.5L11 6.5M7 15l1.5 1.5L11 13.500"/><path stroke="#2a1048" stroke-width="2" stroke-linecap="round" d="M13.500 8H17M13.500 15H17"/>`),
    trophies: svg(`<path fill="#ffcf33" ${S} d="M7 3h10v7a5 5 0 0 1-10 0zM7 5H3.500c0 3.500 1.500 5 3.800 5.300M17 5h3.500c0 3.500-1.500 5-3.800 5.300M12 15v3M8 21h8l-1-3H9z"/>`),
    chest: svg(`<path fill="#ff5d5d" ${S} d="M3 10h18v10H3z"/><path fill="#ff8a7a" ${S} d="M5 5h14l2 5H3z"/><rect x="10" y="9" width="4" height="5" rx="1" fill="#ffcf33" ${S}/>`),
    school: svg(`<path fill="#17c7a4" ${S} d="M3 5h18v11H3z"/><path ${S} d="M8 21l2-5M16 21l-2-5"/><path fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" d="M7 11v-2M11 12V8M15 11V9.500"/>`),
    drum: svg(`<path fill="#ff5d5d" ${S} d="M3 9v7c0 2.500 4 4 9 4s9-1.500 9-4V9"/><ellipse cx="12" cy="9" rx="9" ry="3.800" fill="#ffe9c4" ${S}/>`),
    lock: svg('<path fill="currentColor" d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Zm2 0h6V7a3 3 0 0 0-6 0Z"/>')
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/ui/pictures.js
  function prepare(cv, css = 0) {
    const r = Math.min(2, window.devicePixelRatio || 1), w = css || cv.clientWidth || 80, h = css || cv.clientHeight || w;
    if (cv.width !== Math.round(w * r)) cv.width = Math.round(w * r);
    if (cv.height !== Math.round(h * r)) cv.height = Math.round(h * r);
    const c = cv.getContext("2d"), k = Math.min(cv.width, cv.height) / 100;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.height);
    c.translate(cv.width / 2, cv.height / 2);
    c.scale(k, k);
    c.lineJoin = "round";
    return c;
  }
  function drawItem(cv, item) {
    const c = prepare(cv);
    if (item.slot === "drum") drawDrum(c, 0, -14, 36, {
      shell: item.key,
      skin: "bonk"
    });
    else if (item.slot === "mallet") {
      mallet(c, -6, 40, 0.42, 56, item.key, 1.15);
    } else if (item.slot === "body") {
      c.translate(0, 62);
      c.scale(1.12, 1.12);
      drawBonk(c, {
        armL: 0.1,
        armR: 0.1,
        beat: 0.5
      }, {
        body: item.key
      });
    } else if (item.slot === "hat") {
      c.translate(0, item.key === "party" ? 88 : 82);
      c.scale(1.02, 1.02);
      drawBonk(c, {
        armL: 0,
        armR: 0,
        beat: 0.5
      }, {
        hat: item.key
      });
    } else if (item.slot === "lights") {
      const l = LIGHTS[item.key] || WORLD.garage.beams;
      l.slice(0, 5).forEach((col, i) => {
        const a = (i - (Math.min(5, l.length) - 1) / 2) * 0.42;
        c.save();
        c.translate(0, -36);
        c.rotate(-a);
        c.beginPath();
        c.moveTo(-3, 0);
        c.lineTo(-13, 78);
        c.lineTo(13, 78);
        c.lineTo(3, 0);
        c.closePath();
        c.globalAlpha = 0.85;
        c.fillStyle = col;
        c.fill();
        c.restore();
      });
      c.globalAlpha = 1;
      circle(c, 0, -36, 11);
      paint(c, "#fff6da", 4);
    } else if (item.slot === "flag") {
      if (item.key === "none") {
        circle(c, 0, 0, 26);
        c.lineWidth = 6;
        c.strokeStyle = "#a58abf";
        c.stroke();
        c.beginPath();
        c.moveTo(-18, 18);
        c.lineTo(18, -18);
        c.stroke();
      } else {
        c.save();
        rrect(c, -36, -25, 72, 50, 6);
        c.clip();
        flagFill(c, item.key, -36, -25, 72, 50);
        c.restore();
        rrect(c, -36, -25, 72, 50, 6);
        c.lineWidth = 4;
        c.strokeStyle = INK;
        c.stroke();
      }
    }
  }
  function drawPreview(cv, look, time) {
    const c = prepare(cv), beat = time * 1.9 % 1, n = Math.floor(time * 1.9);
    const beams = LIGHTS[look.lights] || WORLD.garage.beams;
    beams.forEach((col, i) => {
      const a = (i - (beams.length - 1) / 2) * 0.36 + Math.sin(time * 0.9 + i) * 0.1;
      c.save();
      c.translate(0, -70);
      c.rotate(a);
      c.beginPath();
      c.moveTo(-3, 0);
      c.lineTo(-17, 150);
      c.lineTo(17, 150);
      c.lineTo(3, 0);
      c.closePath();
      c.globalAlpha = 0.34;
      c.fillStyle = col;
      c.fill();
      c.restore();
    });
    c.globalAlpha = 1;
    c.save();
    c.translate(0, 44);
    c.scale(0.72, 0.72);
    const up = (k) => k ? Math.min(1, beat * 1.8) : 0.95 - 0.95 * Math.max(0, (beat - 0.7) / 0.3);
    drawBonk(c, {
      time,
      mood: "ok",
      open: 0.6,
      armL: up(n % 2 === 0),
      armR: up(n % 2 === 1),
      beat,
      lookY: 0.1,
      blink: time % 4 < 0.12
    }, look);
    drawDrum(c, -34, -13, 25, {
      shell: look.drum,
      skin: "bonk",
      hit: n % 2 === 0 ? 1 - beat : 0
    });
    drawDrum(c, 34, -13, 25, {
      shell: look.drum,
      skin: "tak",
      hit: n % 2 === 1 ? 1 - beat : 0
    });
    c.restore();
  }
  function drawPoster(cv, id, known, time = 1, mood = "ok") {
    const c = prepare(cv);
    c.save();
    c.translate(0, 40);
    const k = id === "grumm" ? 0.56 : 0.64;
    c.scale(k, k);
    drawMonster(c, id, {
      time,
      mood,
      open: 0.5,
      armL: 0.8,
      armR: 0.8,
      beat: 0.5,
      world: "garage"
    });
    c.restore();
    if (!known) {
      c.globalCompositeOperation = "source-in";
      c.fillStyle = "#6b4a8f";
      c.fillRect(-300, -300, 600, 600);
      c.globalCompositeOperation = "source-over";
    }
  }
  function drawTaki(cv, happy = false, time = 1) {
    const c = prepare(cv);
    c.translate(0, 62);
    c.scale(1.06, 1.06);
    drawBonk(c, {
      time,
      mood: happy ? "happy" : "sad",
      open: happy ? 0.8 : 0.2,
      armL: 0.15,
      armR: 0.15,
      beat: 0.5,
      lookY: 0
    }, {
      taki: true
    });
  }
  function drawMedal(cv, level, color) {
    const c = prepare(cv);
    c.beginPath();
    c.moveTo(-22, -46);
    c.lineTo(-6, 4);
    c.lineTo(22, -46);
    c.closePath();
    paint(c, "#ff5d5d", 4);
    circle(c, 0, 16, 29);
    paint(c, color, 5);
    star(c, 0, 16, 17);
    c.fillStyle = level ? "#fff6da" : "rgba(42,16,72,0.25)";
    c.fill();
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/meta/progression.js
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
  var coinsForRun = (r) => r.kos * META.coinsPerKo + r.clean * META.coinsPerClean + r.bosses * META.coinsPerBoss;
  var xpForRun = (r) => META.xpBase + r.kos * META.xpPerKo + r.clean * META.xpPerClean;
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
  var medalFor = (share) => share >= META.medalShare[1] ? 3 : share >= META.medalShare[0] ? 2 : 1;
  var TASKS = [
    {
      id: "kos",
      base: 5,
      per: 1.1,
      coins: 45,
      xp: 40
    },
    {
      id: "perfect",
      base: 50,
      per: 16,
      coins: 45,
      xp: 40
    },
    {
      id: "clean",
      base: 8,
      per: 2,
      coins: 45,
      xp: 40
    },
    {
      id: "streak",
      base: 12,
      per: 2.4,
      coins: 50,
      xp: 45,
      max: true
    },
    {
      id: "runs",
      base: 3,
      per: 0,
      coins: 35,
      xp: 30
    },
    {
      id: "boss",
      base: 1,
      per: 0.18,
      coins: 50,
      xp: 45,
      from: 3
    },
    {
      id: "flawless",
      base: 1,
      per: 0.6,
      coins: 50,
      xp: 45,
      from: 2
    },
    {
      id: "reach",
      base: 2,
      per: 0.7,
      coins: 50,
      xp: 45,
      max: true
    }
  ];
  var hashStr = (str) => {
    let h = 7;
    for (const ch of str) h = h * 31 + ch.charCodeAt(0) >>> 0;
    return h;
  };
  function ensureMissions(save, today = dayKey()) {
    if (save.missions.date === today && save.missions.list.length) return false;
    const best = Math.min(14, save.best.duel), pool = TASKS.filter((m) => best >= (m.from || 0)), out = [];
    let s = hashStr("bonk" + today) || 1;
    while (out.length < 3 && pool.length) {
      s = Math.imul(s, 1103515245) + 12345 >>> 0;
      const m = pool.splice((s >>> 8) % pool.length, 1)[0];
      out.push({
        id: m.id,
        target: Math.max(1, Math.round(m.base + m.per * best)),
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
  var runCounts = (r) => ({
    kos: r.kos,
    perfect: r.perfect,
    clean: r.clean,
    streak: r.bestStreak,
    runs: 1,
    boss: r.bosses,
    flawless: r.flawless,
    reach: r.kos
  });
  function advanceMissions(save, counts) {
    const done = [];
    for (const m of save.missions.list) {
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
    if (!s.last) s.count = 1;
    else {
      const gap = daysBetween(s.last, today);
      if (!(gap > 0)) return null;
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
  var posters = (s) => ALL_MONSTERS.filter((id) => s.posters[id] > 0).length;
  var medals = (s, m) => Object.values(s.medals).filter((x) => x >= m).length;
  var ACHIEVEMENTS = [
    {
      id: "ko1",
      test: (s) => s.stats.kos >= 1,
      xp: 30
    },
    {
      id: "boss1",
      test: (s) => s.stats.bosses >= 1,
      xp: 60
    },
    {
      id: "duel5",
      test: (s) => s.best.duel >= 5,
      xp: 80
    },
    {
      id: "duel10",
      test: (s) => s.best.duel >= 10,
      xp: 200
    },
    {
      id: "duel15",
      test: (s) => s.best.duel >= 15,
      xp: 400
    },
    {
      id: "duel20",
      test: (s) => s.best.duel >= 20,
      xp: 800
    },
    {
      id: "streak25",
      test: (s) => s.stats.bestStreak >= 25,
      xp: 60
    },
    {
      id: "streak75",
      test: (s) => s.stats.bestStreak >= 75,
      xp: 200
    },
    {
      id: "streak150",
      test: (s) => s.stats.bestStreak >= 150,
      xp: 500
    },
    {
      id: "row5",
      test: (s) => s.stats.bestCleanRow >= 5,
      xp: 80
    },
    {
      id: "row12",
      test: (s) => s.stats.bestCleanRow >= 12,
      xp: 250
    },
    {
      id: "flawless25",
      test: (s) => s.stats.flawless >= 25,
      xp: 150
    },
    {
      id: "perfect1k",
      test: (s) => s.stats.perfect >= 1e3,
      xp: 200
    },
    {
      id: "perfect10k",
      test: (s) => s.stats.perfect >= 1e4,
      xp: 700
    },
    {
      id: "kos100",
      test: (s) => s.stats.kos >= 100,
      xp: 300
    },
    {
      id: "posters",
      test: (s) => posters(s) >= ALL_MONSTERS.length,
      xp: 600
    },
    {
      id: "gold1",
      test: (s) => medals(s, 3) >= 1,
      xp: 150
    },
    {
      id: "gold5",
      test: (s) => medals(s, 3) >= WORLDS.length,
      xp: 800
    },
    {
      id: "taki",
      test: (s) => s.rival.beaten.every((n) => n > 0),
      xp: 500
    },
    {
      id: "daily7",
      test: (s) => s.stats.dailies >= 7,
      xp: 200
    },
    {
      id: "days7",
      test: (s) => s.streak.best >= 7,
      xp: 200
    },
    {
      id: "school",
      test: (s) => SCHOOL.lessons.every((l) => (s.school[l.id] || 0) >= 1),
      xp: 300
    },
    {
      id: "wardrobe",
      test: (s) => s.cosmetics.owned.length >= Math.ceil(ITEMS.length / 2),
      xp: 400
    }
  ];
  function checkAchievements(save, today = dayKey()) {
    const got = [];
    for (const a of ACHIEVEMENTS) {
      if (save.achievements[a.id] || !a.test(save)) continue;
      save.achievements[a.id] = today;
      got.push(a);
    }
    return got;
  }
  function openChest(save, rnd = Math.random) {
    if (save.chest.pending <= 0) return null;
    save.chest.pending--;
    save.chest.opened++;
    const skin = randomUnowned(save.cosmetics, rnd);
    const coins = (META.chest.coins + META.chest.perKo * Math.min(20, save.best.duel)) * (skin ? 1 : 3);
    save.coins += coins;
    if (skin) grant(save.cosmetics, skin);
    const lv = addXp(save, META.chest.xp);
    return {
      coins,
      skin,
      xp: lv.xp,
      levelUp: lv
    };
  }
  function applyRun(save, r, today = dayKey()) {
    const coins = coinsForRun(r);
    save.coins += coins;
    const newPosters = [];
    for (const id of r.defeated) {
      if (!save.posters[id]) newPosters.push(id);
      save.posters[id] = (save.posters[id] || 0) + 1;
    }
    const got = [];
    for (const { world, share } of r.stages) {
      const m = medalFor(share);
      if (m > (save.medals[world] || 0)) {
        save.medals[world] = m;
        const old = got.find((x) => x.world === world);
        if (old) old.medal = m;
        else got.push({
          world,
          medal: m
        });
      }
    }
    const chest = save.counters.runs > 0 && save.counters.runs % META.chestEvery === 0;
    if (chest) save.chest.pending++;
    const parts = [
      addXp(save, xpForRun(r))
    ];
    ensureMissions(save, today);
    const missions = advanceMissions(save, runCounts(r));
    if (missions.length) parts.push(addXp(save, missions.reduce((a, m) => a + m.xp, 0)));
    const achievements = checkAchievements(save, today);
    if (achievements.length) parts.push(addXp(save, achievements.reduce((a, x) => a + x.xp, 0)));
    return {
      coins,
      coinsTotal: save.coins,
      xp: parts.reduce((a, p) => a + p.xp, 0),
      medals: got,
      missions,
      achievements,
      chest,
      posters: newPosters,
      unlocked: parts.flatMap((p) => p.unlocked),
      levelBefore: parts[0].before,
      levelAfter: levelOf(save.profile.xp)
    };
  }
  function passLesson(save, id, tempoIndex) {
    const had = save.school[id] || 0;
    if (tempoIndex + 1 <= had) return null;
    const coins = META.schoolCoins * (tempoIndex + 1 - had);
    save.school[id] = tempoIndex + 1;
    save.coins += coins;
    return {
      coins,
      achievements: checkAchievements(save)
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/core/patterns.js
  var BAR = TICKS * BEATS;
  var CELLS = {
    q: {
      t: [
        0
      ],
      from: 1,
      w: 5
    },
    r: {
      t: [],
      from: 1,
      w: 1.6
    },
    ee: {
      t: [
        0,
        6
      ],
      from: 2,
      w: 4
    },
    o: {
      t: [
        6
      ],
      from: 3,
      w: 1.6
    },
    ess: {
      t: [
        0,
        6,
        9
      ],
      from: 4,
      w: 2.4
    },
    tr: {
      t: [
        0,
        4,
        8
      ],
      from: 5,
      w: 1.8,
      feel: "t"
    },
    sse: {
      t: [
        0,
        3,
        6
      ],
      from: 6,
      w: 2.2
    },
    dot: {
      t: [
        0,
        9
      ],
      from: 6,
      w: 1.8
    },
    ses: {
      t: [
        0,
        3,
        9
      ],
      from: 8,
      w: 1.4
    },
    ssss: {
      t: [
        0,
        3,
        6,
        9
      ],
      from: 8,
      w: 1.6
    },
    up: {
      t: [
        6,
        9
      ],
      from: 9,
      w: 1.2
    },
    last: {
      t: [
        9
      ],
      from: 10,
      w: 0.8
    },
    tr2: {
      t: [
        4,
        8
      ],
      from: 10,
      w: 0.9,
      feel: "t"
    },
    sy: {
      t: [
        3,
        9
      ],
      from: 12,
      w: 0.8
    },
    in: {
      t: [
        3,
        6,
        9
      ],
      from: 12,
      w: 0.8
    }
  };
  var FORMS = [
    "AABA",
    "ABAB",
    "ABAC",
    "AABC",
    "ABCA",
    "AAAB",
    "ABBA",
    "ABCD"
  ];
  var MIN_GAP = 0.082;
  var MIN_HAND = 0.165;
  var MIN_HAND_ONE = 0.1;
  var pickWeighted = (rng, list) => {
    let r = rng.next() * list.reduce((s, x) => s + x[1], 0);
    for (const [v, w] of list) {
      r -= w;
      if (r <= 0) return v;
    }
    return list[list.length - 1][0];
  };
  function cellsFor(level, feel) {
    return Object.entries(CELLS).filter(([, c]) => c.from <= level && (feel === "t" ? c.feel === "t" || c.t.length <= 1 && !c.t[0] : feel === "s" ? c.feel !== "t" : true)).map(([id, c]) => {
      const plain = id === "q" || id === "r" ? Math.max(0.35, 1 - level * 0.05) : 1;
      return [
        id,
        c.w * plain
      ];
    });
  }
  function makeBar(rng, level, feel) {
    const pool = cellsFor(level, feel);
    const form = level < 3 ? rng.pick(FORMS.slice(0, 5)) : rng.pick(FORMS);
    const motif = {};
    const cells = [];
    for (const ch of form) {
      if (!motif[ch]) motif[ch] = pickWeighted(rng, pool);
      cells.push(motif[ch]);
    }
    if (level < 9 && !CELLS[cells[0]].t.includes(0)) cells[0] = feel === "t" ? "tr" : "q";
    return cells;
  }
  var SCHEMES = {
    back: (beat) => beat % 2,
    off: (beat, tick) => tick % TICKS === 0 ? 0 : 1,
    half: (beat) => beat % 4 < 2 ? 0 : 1,
    swap: (beat, tick, k) => k % 2,
    end: (beat) => beat % 4 === 3 ? 1 : 0,
    offback: (beat, tick) => tick % TICKS === 0 ? beat % 2 : 1 - beat % 2
  };
  function schemesFor(level) {
    if (level <= 2) return [
      "back",
      "end",
      "half"
    ];
    if (level <= 4) return [
      "back",
      "end",
      "half",
      "off"
    ];
    return [
      "back",
      "off",
      "half",
      "swap",
      "end",
      "offback"
    ];
  }
  function build(cells, pads, scheme, rng, level) {
    const notes = [];
    cells.forEach((id, beat) => {
      for (const t2 of CELLS[id].t) notes.push({
        tick: beat * TICKS + t2,
        pad: 0,
        hold: 0
      });
    });
    if (pads === 2) {
      notes.forEach((n, k) => {
        n.pad = SCHEMES[scheme](Math.floor(n.tick / TICKS), n.tick, k);
      });
      if (level >= 7 && notes.length > 3 && rng.chance(Math.min(0.7, (level - 6) * 0.08))) {
        const n = rng.pick(notes);
        n.pad = 1 - n.pad;
      }
    }
    return notes;
  }
  function fixHands(notes, spt, pads) {
    if (pads !== 2) return;
    for (let i = 1; i < notes.length; i++) {
      const n = notes[i];
      const prev = (p) => {
        for (let j = i - 1; j >= 0; j--) if (notes[j].pad === p) return (n.tick - notes[j].tick) * spt;
        return 9;
      };
      if (prev(n.pad) < MIN_HAND && prev(1 - n.pad) >= MIN_HAND) n.pad = 1 - n.pad;
    }
  }
  function addHold(notes, bars, rng) {
    const beats = bars * BEATS;
    const start = rng.pick([
      1,
      2,
      beats - 2,
      beats - 1
    ].filter((b) => b >= 1 && b < beats));
    const len = Math.min(beats - start, rng.chance(0.5) ? 2 : 1);
    const from = start * TICKS, to = from + len * TICKS;
    const rest = notes.filter((n) => n.tick < from || n.tick >= to);
    const pad3 = notes.find((n) => n.tick >= from && n.tick < to)?.pad ?? 0;
    rest.push({
      tick: from,
      pad: pad3,
      hold: len * TICKS - 3
    });
    return rest.sort((a, b) => a.tick - b.tick);
  }
  function valid(p, bpm, pads) {
    const spt = 60 / bpm / TICKS, len = p.bars * BAR;
    if (p.notes.length < Math.max(2, p.bars * 2)) return false;
    for (let b = 0; b < p.bars; b++) if (!p.notes.some((n) => n.tick >= b * BAR && n.tick < (b + 1) * BAR)) return false;
    const last = [
      -9e9,
      -9e9
    ];
    let prev = null;
    for (const n of p.notes) {
      if (n.tick < 0 || n.tick + n.hold > len) return false;
      if (prev) {
        const gap = (n.tick - prev.tick) * spt;
        if (gap < MIN_GAP) return false;
        if (prev.hold && n.tick < prev.tick + prev.hold) return false;
      }
      const lim = pads === 2 ? MIN_HAND : MIN_HAND_ONE;
      if ((n.tick - last[n.pad]) * spt < lim - 1e-9) return false;
      last[n.pad] = n.tick + n.hold;
      prev = n;
    }
    return true;
  }
  function rate(p, bpm, pads) {
    const secs = p.bars * BEATS * 60 / bpm;
    const nps = p.notes.length / secs;
    let sync = 0, changes = 0, irregular = 0;
    p.notes.forEach((n, i) => {
      const k = n.tick % TICKS;
      sync += k === 0 ? 0 : k === 6 ? 0.35 : k === 4 || k === 8 ? 0.6 : 0.75;
      if (k !== 0 && !p.notes.some((m) => m.tick === n.tick - k)) sync += 0.7;
      if (i && p.notes[i - 1].pad !== n.pad) changes++;
      if (i > 1) irregular += Math.abs(n.tick - p.notes[i - 1].tick - (p.notes[i - 1].tick - p.notes[i - 2].tick)) > 0 ? 1 : 0;
    });
    const holds = p.notes.filter((n) => n.hold).length;
    return nps * 0.85 + (sync * 0.36 + (pads === 2 ? changes * 0.11 : 0) + irregular * 0.14 + holds * 0.4) / Math.sqrt(p.bars);
  }
  var keyOf = (p) => p.bars + ":" + p.notes.map((n) => `${n.tick}${n.pad ? "x" : "o"}${n.hold || ""}`).join(" ");
  function generate(opt) {
    const { rng, bpm, level, target, bars = 1, pads = 2, hold = false, feel = null, prev = null } = opt;
    const spt = 60 / bpm / TICKS;
    let best = null, bestD = 1e9;
    const prevKey = prev && keyOf(prev);
    for (let i = 0; i < 36 || !best && i < 400; i++) {
      let cells;
      const vary = prev && prev.bars === bars && !hold && i % 3 === 0;
      if (vary) {
        cells = prev.cells.slice();
        const k = rng.int(1, cells.length - 1);
        cells[k] = pickWeighted(rng, cellsFor(level, feel));
      } else {
        cells = makeBar(rng, level, feel);
        if (bars === 2) {
          const second = cells.slice();
          second[rng.int(2, 3)] = pickWeighted(rng, cellsFor(level, feel));
          if (rng.chance(0.3)) second[1] = pickWeighted(rng, cellsFor(level, feel));
          cells = cells.concat(second);
        }
      }
      const scheme = rng.pick(schemesFor(level));
      let notes = build(cells, pads, scheme, rng, level);
      if (hold) notes = addHold(notes, bars, rng);
      fixHands(notes, spt, pads);
      const p = {
        bars,
        notes,
        cells
      };
      if (!valid(p, bpm, pads) || prevKey && keyOf(p) === prevKey) continue;
      const d = Math.abs(rate(p, bpm, pads) - target) - (vary ? 0.25 : 0) + rng.next() * 0.25;
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best || {
      bars,
      cells: Array(bars * BEATS).fill("q"),
      notes: Array.from({
        length: bars * BEATS
      }, (_, b) => ({
        tick: b * TICKS,
        pad: pads === 2 ? b % 2 : 0,
        hold: 0
      }))
    };
  }
  var fixed = (bars, list) => ({
    bars,
    cells: Array(bars * BEATS).fill("q"),
    notes: list.map(([tick, pad3 = 0, hold = 0]) => ({
      tick,
      pad: pad3,
      hold
    }))
  });

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/core/calib.js
  var median = (list) => {
    const s = [
      ...list
    ].sort((a, b) => a - b), n = s.length;
    return n ? n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2 : 0;
  };
  var clamp = (v) => Math.max(-CALIB.max, Math.min(CALIB.max, v));
  function createCalib(offset = 0, auto = true) {
    const raw = [];
    let off = clamp(offset);
    return {
      get offset() {
        return off;
      },
      get count() {
        return raw.length;
      },
      auto,
      set(v) {
        off = clamp(v);
        raw.length = 0;
      },
      add(d) {
        raw.push(d);
        if (raw.length > CALIB.keep) raw.shift();
      },
      // once per answer: a small step towards the median
      update() {
        if (!this.auto || raw.length < CALIB.min) return off;
        const d = (median(raw) - off) * CALIB.share;
        off = clamp(off + Math.max(-CALIB.step, Math.min(CALIB.step, d)));
        return off;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/core/sim.js
  var PLAYING = /* @__PURE__ */ new Set([
    "call",
    "rest",
    "answer",
    "count",
    "rollIn",
    "roll"
  ]);
  function createRun(opt = {}) {
    const seed = (opt.seed ?? 1) >>> 0;
    const rngP = createRng(hashSeed(seed, "pattern"));
    const rngT = createRng(hashSeed(seed, "trick"));
    const calib = opt.calib || createCalib();
    const daily = opt.daily || null, school = opt.school || null;
    const run = {
      seed,
      t: 0,
      mode: school ? "school" : daily ? "daily" : "endless",
      tutorial: !!opt.tutorial,
      oneDrum: !!opt.oneDrum,
      over: false,
      done: false,
      revived: false,
      hearts: HEARTS,
      heartsMax: HEARTS,
      score: 0,
      streak: 0,
      layer: 0,
      duel: null,
      round: null,
      blocks: [],
      events: [],
      calib,
      roll: null,
      stats: {
        kos: 0,
        perfect: 0,
        good: 0,
        miss: 0,
        stray: 0,
        wrong: 0,
        notes: 0,
        clean: 0,
        flawless: 0,
        rounds: 0,
        rollHits: 0,
        bestStreak: 0,
        bosses: 0,
        defeated: [],
        stages: [],
        maxLayer: 0,
        cleanRow: 0,
        bestCleanRow: 0,
        topLayerTime: 0
      }
    };
    let planEnd = 0, planBeat = 0, last = "none", curBlock = null;
    let snap = null, acc = null;
    const emit = (type, data) => run.events.push({
      type,
      t: run.t,
      ...data
    });
    function startDuel(no) {
      const level = daily ? daily.levels[no - 1] : school ? school.level : no;
      const boss = school ? false : isBoss(daily ? level : no);
      const world = school ? "garage" : daily ? daily.worlds[no - 1] : worldOf(no);
      const monster = school ? "blobbo" : daily ? daily.monsters[no - 1] : monsterOf(no);
      const bpm = school ? school.bpm : bpmFor(level);
      const hpMax = level === 1 ? DUEL.hpFirst : (DUEL.hp + DUEL.hpPer * (level - 1)) * (boss ? DUEL.hpBoss : 1);
      const intro = daily ? null : TRICK_INTRO[level] || null;
      run.duel = {
        no,
        level,
        boss,
        world,
        monster,
        bpm,
        spb: 60 / bpm,
        hpMax,
        hp: hpMax,
        pads: run.oneDrum || (school ? school.pads === 1 : level === 1) ? 1 : 2,
        intro,
        trickShown: false,
        phase2: false,
        rounds: 0,
        feel: null,
        win: windowsFor(daily ? Math.max(4, level) : level),
        hurtTaken: 0,
        prev: null,
        late: false
      };
      if (!acc || acc.world !== worldIndex(no) || acc.lap !== Math.floor(no / 20)) acc = {
        world: worldIndex(no),
        lap: Math.floor(no / 20),
        perfect: 0,
        notes: 0
      };
    }
    function push(kind, beats, spb, data = {}) {
      const b = {
        kind,
        t0: planEnd,
        t1: planEnd + beats * spb,
        beats,
        spb,
        beat0: planBeat,
        duel: run.duel,
        ...data
      };
      run.blocks.push(b);
      planEnd = b.t1;
      planBeat += beats;
      last = kind;
      return b;
    }
    function planEnter() {
      const d = run.duel;
      push("enter", BEATS * (d.no === 1 && !school ? 2 : 1), d.spb);
    }
    function chooseTricks(d) {
      const out = [];
      if (school) return school.trick ? [
        school.trick
      ] : [];
      if (d.level < 4) return out;
      if (d.intro) {
        if (d.rounds === 0) return out;
        if (!d.trickShown || rngT.chance(TRICK_CHANCE)) out.push(d.intro);
        return out;
      }
      if (d.level < TRICK_POOL_FROM && !daily) {
        if (d.level === 7 && rngT.chance(0.45)) out.push(rngT.pick([
          "hold",
          "memory",
          "echo"
        ]));
        return out;
      }
      const pool = daily ? TRICKS.filter((tr) => daily.tricks.includes(tr)) : TRICKS;
      if (!pool.length || !rngT.chance(TRICK_CHANCE)) return out;
      if (d.level >= TRICK_DOUBLE_FROM && rngT.chance(TRICK_DOUBLE)) return [
        ...rngT.pick(TRICK_PAIRS)
      ];
      return [
        rngT.pick(pool)
      ];
    }
    function planRound() {
      const d = run.duel;
      const tricks = chooseTricks(d);
      const harmless = !!(tricks.length && d.intro && !d.trickShown) || run.tutorial && d.no === 1 && d.rounds < 2;
      let bars = d.level >= DUEL.twoBarsFrom && !tricks.includes("parts") && rngP.chance(Math.min(0.75, 0.3 + (d.level - DUEL.twoBarsFrom) * 0.06)) ? 2 : 1;
      if (harmless) bars = 1;
      let p;
      if (school) p = schoolPattern(d);
      else if (d.level === 1 && d.rounds === 0) p = fixed(1, [
        [
          0
        ],
        [
          24
        ]
      ]);
      else if (d.level === 1 && d.rounds === 1) p = fixed(1, [
        [
          0
        ],
        [
          12
        ],
        [
          24
        ]
      ]);
      else if (d.level === 1) p = generate({
        rng: rngP,
        bpm: d.bpm,
        level: 1,
        target: 1.35 + d.rounds * 0.05,
        bars: 1,
        pads: 1,
        prev: d.prev
      });
      else if (d.level === 2 && d.rounds === 0) p = fixed(1, [
        [
          0,
          0
        ],
        [
          12,
          1
        ],
        [
          24,
          0
        ],
        [
          36,
          1
        ]
      ]);
      else {
        p = generate({
          rng: rngP,
          bpm: d.bpm,
          level: d.level,
          target: loadFor(d.level, d.rounds, d.boss) * (harmless ? 0.7 : 1) * (tricks.length ? 0.88 : 1),
          bars,
          pads: d.pads,
          hold: tricks.includes("hold"),
          feel: d.feel,
          prev: d.prev
        });
      }
      const fresh = tricks.length && d.intro && !d.trickShown ? tricks[0] : null;
      if (fresh) d.trickShown = true;
      d.prev = p;
      d.rounds++;
      run.stats.rounds++;
      layRound(p, tricks, harmless, fresh);
    }
    function layRound(p, tricks, harmless, fresh) {
      const d = run.duel, spb = d.spb;
      const r = {
        no: d.rounds,
        bars: p.bars,
        pattern: p,
        tricks,
        harmless,
        fresh,
        spb,
        pads: d.pads,
        notes: p.notes.map((n, i) => ({
          i,
          tick: n.tick,
          beat: n.tick / TICKS,
          pad: n.pad,
          holdBeats: n.hold / TICKS,
          callT: 0,
          t: 0,
          state: null,
          dt: 0,
          called: false,
          holding: false,
          held: 0
        })),
        strays: 0,
        errors: 0,
        hurt: 0,
        evaluated: false,
        t0: planEnd,
        callEnd: 0,
        ansStart: 0,
        end: 0,
        parts: []
      };
      const beats = p.bars * BEATS;
      const place = (from, to, call, block0) => r.notes.forEach((n) => {
        if (n.beat >= from && n.beat < to) n[call ? "callT" : "t"] = block0 + (n.beat - from) * spb;
      });
      const span = (kind, from, to) => {
        const call = kind === "call";
        const t0 = planEnd;
        place(from, to, call, t0);
        r.parts.push({
          kind,
          from,
          to,
          t0,
          t1: t0 + (to - from) * spb
        });
        for (let b = from; b < to; b += BEATS) push(kind, Math.min(BEATS, to - b), spb, {
          round: r,
          from: b
        });
      };
      if (tricks.includes("parts")) {
        for (let b = 0; b < beats; b += 2) {
          span("call", b, b + 2);
          span("answer", b, b + 2);
        }
      } else {
        span("call", 0, beats);
        if (tricks.includes("echo")) {
          r.parts.push({
            kind: "rest",
            t0: planEnd,
            t1: planEnd + BEATS * spb
          });
          push("rest", BEATS, spb, {
            round: r,
            from: 0
          });
        }
        span("answer", 0, beats);
      }
      for (const n of r.notes) {
        n.end = n.t + n.holdBeats * spb;
        n.callEnd = n.callT + n.holdBeats * spb;
      }
      r.end = planEnd;
      r.next = run.nextRound || null;
      run.nextRound = r;
    }
    function schoolPattern(d) {
      const l = school;
      return generate({
        rng: rngP,
        bpm: d.bpm,
        level: l.cells,
        target: l.target,
        bars: 1,
        pads: d.pads,
        hold: l.trick === "hold",
        feel: l.feel || null,
        prev: d.prev
      });
    }
    function planNext() {
      const d = run.duel;
      if (last === "enter" || last === "count") {
        planRound();
        return;
      }
      if (last === "answer") {
        if (d.boss && !d.phase2 && d.hp <= d.hpMax * 0.62) {
          d.phase2 = true;
          d.bpm *= TEMPO.boss;
          d.spb = 60 / d.bpm;
          d.feel = d.level >= 7 ? "t" : null;
          d.prev = null;
          d.switchAt = planEnd;
        }
        const drag = d.level === 1 && !school && d.rounds >= DUEL.firstMaxRounds;
        if (!school && (d.hp <= d.hpMax * DUEL.finaleAt || drag)) {
          d.late = drag && d.hp > d.hpMax * 0.6;
          planRoll();
        } else planRound();
        return;
      }
      if (last === "rollIn") {
        return;
      }
      if (last === "roll") {
        const won = run.roll.hits >= ROLL.need;
        run.roll.won = won;
        if (won || d.level === 1 && !daily) push(won ? "ko" : "leave", BEATS * (d.boss ? 2 : 1), d.spb);
        else {
          d.hp = d.hpMax * DUEL.recover;
          emit("recover", {});
          planRound();
        }
        return;
      }
      if (last === "ko" || last === "leave") {
        if (daily && d.no >= daily.levels.length) {
          run.finishAt = planEnd;
          last = "finish";
          return;
        }
        startNext();
      }
    }
    function startNext() {
      const no = run.duel.no + 1;
      startDuel(no);
      planEnter();
    }
    function planRoll() {
      const d = run.duel;
      push("rollIn", BEATS, d.spb);
      const t0 = planEnd;
      run.roll = {
        t0,
        t1: t0 + ROLL.bars * BEATS * d.spb,
        step: d.spb / 4,
        used: /* @__PURE__ */ new Set(),
        hits: 0,
        need: ROLL.need,
        won: false,
        hp0: null
      };
      for (let b = 0; b < ROLL.bars; b++) push("roll", BEATS, d.spb, {
        part: b
      });
    }
    function hurt(amount, r, why) {
      if (school) return;
      const d = run.duel;
      if (r && r.harmless) return;
      const f = hurtFactor(d.level);
      let a = amount * f;
      if (r) {
        a = Math.min(a, HURT.perRound * f - r.hurt);
        if (a <= 0) return;
        r.hurt += a;
      }
      if (d.no === 1 && !daily) a = Math.min(a, Math.max(0, run.hearts - 1));
      run.hearts = Math.max(0, run.hearts - a);
      if (run.hearts < 0.05) run.hearts = 0;
      d.hurtTaken += a;
      emit("hurt", {
        amount: a,
        why
      });
      if (run.hearts <= 0) {
        run.over = true;
        emit("over", {});
      }
    }
    function breakStreak() {
      if (run.streak >= 10) emit("streakLost", {
        n: run.streak
      });
      run.streak = 0;
    }
    function error(r) {
      r.errors++;
      run.stats.cleanRow = 0;
      breakStreak();
      if (r.errors === 1 && run.layer > 0 && !r.harmless) {
        run.layer--;
        emit("layer", {
          n: run.layer,
          up: false
        });
      }
    }
    function gain(points) {
      const p = Math.round(points * multFor(run.streak) * (run.duel.bpm / 96) * (run.oneDrum ? SCORE.oneDrum : 1));
      if (!school) run.score += p;
      return p;
    }
    const hitMonster = (share) => {
      const d = run.duel;
      const floor = d.hpMax * 0.02;
      d.hp = Math.max(floor, d.hp - share * (1 + DUEL.layerBoost * run.layer));
    };
    const inAnswer = (r, t2) => r.parts.some((p) => p.kind === "answer" && t2 >= p.t0 - r.spb * 0.3 && t2 <= p.t1 + 0.05);
    function hit(tRaw, pad3 = 0) {
      if (run.over || run.done) return {
        kind: "none"
      };
      const t2 = tRaw - calib.offset;
      const roll = run.roll;
      if (roll && !roll.closed && t2 >= roll.t0 - 0.12 && t2 < roll.t1) {
        const slot = Math.max(0, Math.floor((t2 - roll.t0) / roll.step));
        if (roll.used.has(slot)) return {
          kind: "roll",
          extra: true
        };
        roll.used.add(slot);
        if (roll.hp0 === null) roll.hp0 = run.duel.hp;
        roll.hits++;
        run.stats.rollHits++;
        run.duel.hp = roll.hp0 * Math.max(0, 1 - roll.hits / roll.need);
        const pts = gain(SCORE.roll);
        emit("rollHit", {
          n: roll.hits,
          pad: pad3,
          pts,
          full: roll.hits === roll.need
        });
        return {
          kind: "roll"
        };
      }
      let best = null, bestD = 1e9, other = null, otherD = 1e9;
      const w = run.duel.win;
      for (const r2 of [
        run.round,
        run.nextRound
      ]) {
        if (!r2) continue;
        for (const n of r2.notes) {
          if (n.state) continue;
          const dt = t2 - n.t, a = Math.abs(dt);
          if (a > w.outer) continue;
          if (r2.pads === 1 || n.pad === pad3) {
            if (a < bestD) {
              bestD = a;
              best = {
                n,
                r: r2,
                dt
              };
            }
          } else if (a < otherD) {
            otherD = a;
            other = {
              n,
              r: r2,
              dt
            };
          }
        }
      }
      if (best && bestD > w.good && other && otherD < w.good * 0.6) best = null;
      if (!best && other && otherD <= w.good) {
        const { n, r: r2 } = other;
        n.state = "wrong";
        n.dt = other.dt;
        n.hitAt = t2;
        run.stats.wrong++;
        run.stats.notes++;
        bump(r2, false);
        emit("judge", {
          kind: "wrong",
          note: n,
          pad: pad3,
          round: r2
        });
        error(r2);
        hurt(HURT.wrong, r2, "wrong");
        return {
          kind: "wrong",
          note: n
        };
      }
      if (best) {
        const { n, r: r2, dt } = best;
        calib.add(tRaw - n.t);
        n.dt = dt;
        n.hitAt = t2;
        if (bestD <= w.good) {
          const perfect = bestD <= w.perfect;
          n.state = perfect ? "perfect" : "good";
          n.usedPad = pad3;
          run.streak++;
          run.stats.bestStreak = Math.max(run.stats.bestStreak, run.streak);
          run.stats[n.state]++;
          run.stats.notes++;
          bump(r2, perfect);
          const pts = gain(SCORE[n.state]);
          hitMonster((perfect ? 1 : DUEL.good) / r2.notes.length * (n.holdBeats ? 0.6 : 1) * (r2.bars === 2 ? 1.5 : 1));
          if (n.holdBeats) n.holding = true;
          emit("judge", {
            kind: n.state,
            note: n,
            pad: pad3,
            pts,
            round: r2,
            dt
          });
          if (run.streak % 25 === 0) emit("streak", {
            n: run.streak
          });
          return {
            kind: n.state,
            note: n
          };
        }
        n.state = dt < 0 ? "early" : "late";
        run.stats.miss++;
        run.stats.notes++;
        bump(r2, false);
        emit("judge", {
          kind: n.state,
          note: n,
          pad: pad3,
          round: r2,
          dt
        });
        error(r2);
        hurt(HURT.miss, r2, n.state);
        return {
          kind: n.state,
          note: n
        };
      }
      const r = run.round;
      if (r && inAnswer(r, t2)) {
        r.strays++;
        run.stats.stray++;
        emit("judge", {
          kind: "stray",
          pad: pad3,
          round: r,
          at: t2
        });
        if (r.strays === 1) {
          breakStreak();
          r.errors++;
          run.stats.cleanRow = 0;
        } else error(r);
        if (r.strays > HURT.freeStrays) hurt(HURT.stray, r, "stray");
        return {
          kind: "stray"
        };
      }
      return {
        kind: "free"
      };
    }
    function bump(r, perfect) {
      if (r.harmless || !acc) return;
      acc.notes++;
      if (perfect) acc.perfect++;
    }
    function release(tRaw, pad3 = 0) {
      const t2 = tRaw - calib.offset;
      for (const r of [
        run.round,
        run.nextRound
      ]) {
        if (!r) continue;
        for (const n of r.notes) {
          if (!n.holding || n.usedPad !== pad3) continue;
          endHold(n, r, t2);
        }
      }
    }
    function endHold(n, r, t2) {
      n.holding = false;
      n.held = Math.max(0, Math.min(1, (t2 - n.t) / Math.max(0.01, n.end - n.t)));
      const ok = t2 >= n.end - Math.max(0.16, (n.end - n.t) * 0.25);
      n.holdOk = ok;
      if (ok) {
        const pts = gain(SCORE.perfect);
        hitMonster(0.5 / r.notes.length);
        emit("judge", {
          kind: "held",
          note: n,
          pad: n.usedPad,
          pts,
          round: r
        });
      } else {
        emit("judge", {
          kind: "dropped",
          note: n,
          pad: n.usedPad,
          round: r
        });
        error(r);
      }
    }
    function evaluate(r) {
      r.evaluated = true;
      calib.update();
      const all = r.notes.length;
      const perfect = r.notes.filter((n) => n.state === "perfect").length;
      const clean = r.errors === 0 && r.strays === 0;
      r.clean = clean;
      r.flawless = clean && perfect === all;
      if (clean) {
        run.stats.clean++;
        run.stats.cleanRow++;
        run.stats.bestCleanRow = Math.max(run.stats.bestCleanRow, run.stats.cleanRow);
        const pts = gain(SCORE.clean * (r.flawless ? 2 : 1));
        if (run.layer < LAYERS) {
          run.layer++;
          emit("layer", {
            n: run.layer,
            up: true
          });
        }
        run.stats.maxLayer = Math.max(run.stats.maxLayer, run.layer);
        if (r.flawless) {
          run.stats.flawless++;
          if (run.hearts < run.heartsMax) {
            run.hearts = Math.min(run.heartsMax, run.hearts + HURT.heal);
            emit("heal", {});
          }
        }
        emit("clean", {
          flawless: r.flawless,
          pts
        });
      } else {
        emit("sloppy", {
          errors: r.errors,
          hits: perfect + r.notes.filter((n) => n.state === "good").length,
          all
        });
      }
    }
    function enterBlock(b) {
      curBlock = b;
      run.block = b;
      if (b.round && b.round !== run.round) {
        run.round = b.round;
        if (run.nextRound === b.round) run.nextRound = null;
        snap = {
          hp: b.duel.hp,
          score: run.score,
          streak: run.streak
        };
        emit("round", {
          round: b.round,
          fresh: b.round.fresh
        });
        if (b.duel.switchAt && !b.duel.switched) {
          b.duel.switched = true;
          emit("switch", {});
        }
      }
      emit("block", {
        kind: b.kind,
        block: b
      });
      if (b.kind === "enter") emit("duel", {
        duel: b.duel
      });
      if (b.kind === "roll" && b.part === 0) run.roll.hp0 = run.duel.hp;
      if (b.kind === "ko") {
        const d = b.duel;
        run.roll.closed = true;
        d.hp = 0;
        run.stats.kos++;
        run.stats.defeated.push(d.monster);
        const pts = Math.round((SCORE.ko + SCORE.koPer * d.no) * (run.oneDrum ? SCORE.oneDrum : 1));
        run.score += pts;
        if (d.boss) {
          run.stats.bosses++;
          if (acc) run.stats.stages.push({
            world: worldIndex(d.no),
            share: acc.notes ? acc.perfect / acc.notes : 0
          });
          run.hearts = Math.min(run.heartsMax, run.hearts + 1);
        }
        emit("ko", {
          duel: d,
          pts
        });
      }
      if (b.kind === "leave") {
        run.roll.closed = true;
        emit("leave", {
          duel: b.duel
        });
      }
      if (b.kind !== "roll" && b.kind !== "rollIn" && run.roll && run.t > run.roll.t1) run.roll.closed = true;
    }
    function advanceTo(t2) {
      if (run.over || run.done) return;
      if (t2 < run.t) return;
      run.t = t2;
      let guard = 0;
      while (planEnd - t2 < DUEL.lead && last !== "finish" && guard++ < 40) planNext();
      while (true) {
        const i = curBlock ? run.blocks.indexOf(curBlock) : -1;
        const nb = run.blocks[i + 1];
        if (nb && t2 >= nb.t0) enterBlock(nb);
        else break;
      }
      if (run.blocks.length > 24) run.blocks.splice(0, run.blocks.indexOf(curBlock) - 4 > 0 ? run.blocks.indexOf(curBlock) - 4 : 0);
      if (run.finishAt && t2 >= run.finishAt) {
        run.done = true;
        emit("done", {});
        return;
      }
      const w = run.duel.win, judgeT = t2 - calib.offset;
      for (const r of [
        run.prevRound,
        run.round
      ]) {
        if (!r) continue;
        for (const n of r.notes) {
          if (!n.called && t2 >= n.callT) {
            n.called = true;
            emit("call", {
              note: n,
              round: r
            });
          }
          if (!n.state && judgeT > n.t + w.good + 0.03) {
            n.state = "miss";
            run.stats.miss++;
            run.stats.notes++;
            bump(r, false);
            emit("judge", {
              kind: "miss",
              note: n,
              pad: n.pad,
              round: r
            });
            error(r);
            hurt(HURT.miss, r, "miss");
            if (run.over) return;
          }
          if (n.holding && judgeT >= n.end) endHold(n, r, judgeT);
        }
        if (!r.evaluated && t2 >= r.end && r.notes.every((n) => n.state && !n.holding)) evaluate(r);
      }
      run.prevRound = run.round && !run.round.evaluated ? run.round : null;
    }
    function resumeAt(t2 = run.t) {
      const b = curBlock;
      if (!b || run.over || run.done) return false;
      run.t = t2;
      if (!PLAYING.has(b.kind)) return false;
      const d = b.duel;
      const isRoll = b.kind === "roll" || b.kind === "rollIn";
      run.duel = d;
      run.blocks.length = run.blocks.indexOf(b) + 1;
      b.t1 = Math.min(b.t1, t2);
      const r = run.round;
      if (snap && !isRoll) {
        d.hp = Math.min(d.hpMax, Math.max(d.hp, snap.hp));
        run.score = Math.min(run.score, snap.score);
        run.streak = Math.min(run.streak, snap.streak);
      }
      run.nextRound = null;
      planEnd = t2 + 0.12;
      planBeat = Math.ceil((b.beat0 + 0.01) / BEATS) * BEATS + BEATS - 3;
      const c = push("count", 3, d.spb);
      if (isRoll) {
        if (run.roll.hp0 !== null) d.hp = run.roll.hp0;
        const t0 = planEnd;
        run.roll = {
          t0,
          t1: t0 + ROLL.bars * BEATS * d.spb,
          step: d.spb / 4,
          used: /* @__PURE__ */ new Set(),
          hits: 0,
          need: ROLL.need,
          won: false,
          hp0: null
        };
        for (let k = 0; k < ROLL.bars; k++) push("roll", BEATS, d.spb, {
          part: k
        });
      } else {
        r.evaluated = true;
        const harmless = r.harmless;
        layRound(r.pattern, r.tricks, harmless, null);
        run.nextRound.hurt = r.hurt;
        run.prevRound = null;
      }
      return c;
    }
    function revive(hearts) {
      if (!run.over || run.revived) return false;
      run.over = false;
      run.revived = true;
      run.hearts = hearts;
      if (run.round) run.round.hurt = 0;
      resumeAt(run.t);
      return true;
    }
    startDuel(1);
    if (school) run.duel.pads = school.pads;
    planEnter();
    run.advanceTo = advanceTo;
    run.hit = hit;
    run.release = release;
    run.resumeAt = resumeAt;
    run.revive = revive;
    run.multiplier = () => multFor(run.streak);
    run.count = (t2 = run.t) => {
      const b = curBlock;
      return b ? {
        kind: b.kind,
        beat: Math.max(0, Math.min(b.beats - 1e-6, (t2 - b.t0) / b.spb)),
        beats: b.beats,
        block: b
      } : null;
    };
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/core/bot.js
  var BOTS = {
    beginner: {
      sigma: 0.09,
      slip: 0.03,
      roll: 5
    },
    casual: {
      sigma: 0.055,
      slip: 0.016,
      roll: 6.5
    },
    good: {
      sigma: 0.03,
      slip: 75e-4,
      roll: 9
    },
    perfect: {
      sigma: 8e-3,
      slip: 0,
      roll: 10
    },
    idle: {
      idle: true
    },
    masher: {
      mash: 7
    },
    slowmasher: {
      mash: 3.2
    }
  };
  var TRICK_SLIP = {
    memory: 1.6,
    fog: 1.25,
    reverse: 1.3,
    echo: 1.35,
    parts: 1.1,
    hold: 1.1
  };
  function createBot(kind = "casual", seed = 1, opt = {}) {
    const B = BOTS[kind];
    const rng = createRng(hashSeed(seed, "bot", kind));
    const bias = opt.bias || 0;
    const seen = /* @__PURE__ */ new WeakSet();
    let taps = [], nextMash = 0, rollSeen = null;
    const press = (t2, pad3, len = 0.05) => taps.push({
      t: t2,
      pad: pad3,
      down: true
    }, {
      t: t2 + len,
      pad: pad3,
      down: false
    });
    function plan(r, run) {
      const load = rate(r.pattern, run.duel.bpm, r.pads);
      let slip = B.slip * Math.pow(Math.max(0.4, load / 3), 1.7);
      for (const tr of r.tricks) slip *= TRICK_SLIP[tr] || 1;
      for (const n of r.notes) {
        let t2 = n.t + bias + rng.gauss() * B.sigma, pad3 = n.pad;
        const x = rng.next();
        if (x < slip * 0.45) continue;
        if (x < slip * 0.8 && r.pads === 2) pad3 = 1 - pad3;
        else if (x < slip) t2 += rng.chance(0.5) ? 0.17 : -0.17;
        const len = n.holdBeats ? n.holdBeats * r.spb + rng.gauss() * B.sigma : 0.05;
        press(t2, pad3, Math.max(0.04, len));
      }
    }
    function play(run, t1) {
      if (B.idle) return;
      if (B.mash) {
        if (nextMash < run.t - 1) nextMash = run.t;
        while (nextMash <= t1) {
          run.hit(nextMash, rng.chance(0.5) ? 1 : 0);
          run.release(nextMash + 0.04, 0);
          run.release(nextMash + 0.04, 1);
          nextMash += (0.6 + 0.8 * rng.next()) / B.mash;
        }
        return;
      }
      for (const r of [
        run.round,
        run.nextRound
      ]) if (r && !seen.has(r)) {
        seen.add(r);
        taps = taps.filter((x) => x.t < r.t0 + 0.3);
        plan(r, run);
      }
      if (run.roll && run.roll !== rollSeen) {
        rollSeen = run.roll;
        for (let t2 = run.roll.t0 + 0.1, k = 0; t2 < run.roll.t1; t2 += (0.8 + 0.4 * rng.next()) / B.roll, k++) press(t2, k % 2, 0.03);
      }
      if (!taps.length) return;
      taps.sort((a, b) => a.t - b.t);
      while (taps.length && taps[0].t <= t1) {
        const x = taps.shift();
        if (x.down) run.hit(x.t, x.pad);
        else run.release(x.t, x.pad);
      }
    }
    return {
      kind,
      play,
      clear() {
        taps = [];
      }
    };
  }
  function playRun(createRun2, { kind = "casual", seed = 1, maxTime = 1500, onStep = null, bias = 0, ...opt } = {}) {
    const run = createRun2({
      seed,
      ...opt
    });
    const bot = createBot(kind, seed + 77, {
      bias
    });
    let t2 = 0;
    while (!run.over && !run.done && t2 < maxTime) {
      t2 += 1 / 60;
      bot.play(run, t2);
      run.advanceTo(t2);
      onStep?.(run, run.events);
      run.events.length = 0;
    }
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/meta/rivals.js
  function rivalFor(save) {
    const tier = Math.max(0, Math.min(RIVALS.length - 1, save.rival.tier | 0));
    return {
      tier,
      points: RIVALS[tier].points,
      coins: save.rival.beaten[tier] ? 0 : RIVALS[tier].coins
    };
  }
  function recordRival(save, score) {
    const rival = rivalFor(save);
    if (score <= rival.points) return {
      rival,
      beaten: false,
      coins: 0,
      next: null
    };
    const coins = rival.coins;
    save.rival.beaten[rival.tier]++;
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
  var shuffle = (rng, list) => {
    const a = [
      ...list
    ];
    for (let i = a.length - 1; i > 0; i--) {
      const j = rng.int(0, i);
      [a[i], a[j]] = [
        a[j],
        a[i]
      ];
    }
    return a;
  };
  var dailySeed = (day) => hashSeed("bonkbeat-daily", day);
  function dailyOptions(day) {
    const rng = createRng(hashSeed(dailySeed(day), "program"));
    const worlds = shuffle(rng, WORLDS), used = /* @__PURE__ */ new Set();
    const plan = DAILY.levels.map((lv, i) => {
      const world = worlds[Math.min(worlds.length - 1, i >= 5 ? 4 : i)];
      if (isBoss(lv)) return {
        world,
        monster: "grumm"
      };
      const list = MONSTERS[world].filter((m) => !used.has(m)), monster = rng.pick(list.length ? list : MONSTERS[world]);
      used.add(monster);
      return {
        world,
        monster
      };
    });
    return {
      seed: dailySeed(day),
      daily: {
        levels: DAILY.levels,
        worlds: plan.map((p) => p.world),
        monsters: plan.map((p) => p.monster),
        tricks: shuffle(rng, TRICKS).slice(0, DAILY.tricks)
      }
    };
  }
  var cache = /* @__PURE__ */ new Map();
  function dailyRival(day) {
    if (!cache.has(day)) {
      const r = playRun(createRun, {
        kind: DAILY.bot,
        ...dailyOptions(day)
      });
      cache.set(day, {
        daily: true,
        tier: -1,
        points: Math.max(2500, Math.round(r.score * DAILY.share / 100) * 100),
        coins: 0,
        kos: r.stats.kos
      });
    }
    return cache.get(day);
  }
  function recordDaily(save, r, day, rival) {
    const d = save.daily;
    if (d.date !== day) {
      d.date = day;
      d.best = 0;
      d.kos = 0;
      d.runs = 0;
      d.beat = false;
      save.stats.dailies++;
    }
    d.runs++;
    const newBest = r.score > d.best;
    if (newBest) {
      d.best = r.score;
      d.kos = r.kos;
    }
    const beaten = !!rival && r.score > rival.points;
    if (beaten) d.beat = true;
    return {
      newBest,
      best: d.best,
      kos: d.kos,
      beaten
    };
  }
  var dailyToday = (save, day) => save.daily.date === day ? save.daily : {
    date: day,
    best: 0,
    kos: 0,
    runs: 0,
    beat: false
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/ui/meta-screens.js
  var itemName = (id) => t(id.startsWith("flag_") ? id : "item." + id);
  function addMetaScreens(screens, show, on, cb) {
    let raf = 0, slot = "drum", tempo = 0;
    const coins = () => `<span class="coins">${ICONS.coin}<b>${formatNumber(cb.save().coins)}</b></span>`;
    const head = (title, right = coins()) => `<header><button class="back" aria-label="${t("back")}">\u2039</button><h2>${title}</h2>${right}</header>`;
    const home = (el) => on(el, ".back", () => cb.onMenu());
    const loop = (el, fn) => {
      cancelAnimationFrame(raf);
      const step = (now) => {
        if (!el.isConnected) return;
        fn(now / 1e3);
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const bar = (v, max) => `<span class="bar"><i style="transform:scaleX(${Math.min(1, v / max)})"></i></span>`;
    return Object.assign(screens, {
      // ---------------------------------------------------------------- end of the concert
      rewardBlock(r) {
        const w = r.rewards;
        if (!w) return "";
        const chips = [
          ...w.medals.map((m) => `<div class="gain"><canvas data-medal="${m.medal}"></canvas><span>${t("gain.medal", {
            w: t("world." + WORLDS[m.world])
          })}</span></div>`),
          ...w.posters.map((id) => `<div class="gain"><canvas data-poster="${id}"></canvas><span>${t("gain.poster", {
            name: t("mon." + id)
          })}</span></div>`),
          ...w.unlocked.map((id) => `<div class="gain"><canvas data-item="${id}"></canvas><span>${t("gain.item", {
            name: itemName(id)
          })}</span></div>`),
          ...w.missions.map((m) => `<div class="gain"><span class="ico">${ICONS.tasks}</span><span>${t("gain.task")} +${m.coins} ${ICONS.coin}</span></div>`),
          ...w.achievements.map((a) => `<div class="gain"><span class="ico">${ICONS.trophies}</span><span>${t("ach." + a.id)}</span></div>`)
        ];
        return `
        <div class="rewards"><span class="coins big">${ICONS.coin}<b class="ccount">+${formatNumber(w.coins)}</b></span>
          <span class="lvl"><b class="lv">${w.levelAfter.level}</b>${bar(w.levelAfter.into, w.levelAfter.need)}</span></div>
        ${r.canDouble ? `<button class="btn ad double">${ICONS.play}<span>${t("over.double")}</span><em>${t("ad.label")}</em></button>` : ""}
        ${cb.save().chest.pending > 0 ? `<button class="btn chest-open">${ICONS.chest}<span>${t("chest.ready")}</span></button>` : ""}
        ${chips.length ? `<div class="gains">${chips.slice(0, 6).join("")}</div>` : ""}`;
      },
      wireRewards(el, r, still) {
        el.querySelectorAll("canvas[data-medal]").forEach((c) => drawMedal(c, 1, MEDAL[c.dataset.medal]));
        el.querySelectorAll("canvas[data-poster]").forEach((c) => drawPoster(c, c.dataset.poster, true, 1, "dizzy"));
        el.querySelectorAll("canvas[data-item]").forEach((c) => drawItem(c, BY_ID[c.dataset.item]));
        const b = el.querySelector(".lvl .bar i"), w = r.rewards;
        if (b && !still) {
          const to = b.style.transform;
          b.style.transform = `scaleX(${w.levelAfter.level === w.levelBefore.level ? w.levelBefore.into / w.levelBefore.need : 0})`;
          setTimeout(() => {
            b.style.transform = to;
          }, 500);
        }
        if (w && w.levelAfter.level > w.levelBefore.level && !still) el.querySelector(".lvl").classList.add("up");
        on(el, ".chest-open", () => cb.onOpenChest(() => screens.over(r, true)));
        const dbl = el.querySelector(".double");
        dbl?.addEventListener("click", async () => {
          dbl.disabled = true;
          const res = await cb.onDouble();
          if (!el.isConnected) return;
          if (res && res.earned) {
            r.canDouble = false;
            dbl.outerHTML = `<div class="tip">${t("over.doubled")}</div>`;
            el.querySelector(".ccount").textContent = "+" + formatNumber(res.coins);
            r.rewards.coins = res.coins;
          } else dbl.querySelector("span").textContent = t("ad.none");
        });
      },
      // ---------------------------------------------------------------- wardrobe
      wardrobe(tryId = null) {
        cb.markSeen("wardrobe");
        if (tryId) slot = BY_ID[tryId].slot;
        const save = cb.save(), c = save.cosmetics;
        const cur = tryId || c.equipped[slot], it = BY_ID[cur], owned = c.owned.includes(cur), lvl = levelOfUnlock(cur);
        const keep = document.querySelector(".wardrobe .grid")?.scrollTop || 0, sameSlot = document.querySelector(".wardrobe .grid")?.dataset.slot === slot;
        const el = show("wardrobe", `
        <div class="sheet tall-sheet">${head(t("wardrobe.title"))}
          <div class="ward">
            <div class="ward-top"><canvas class="preview"></canvas>
              <div class="ward-info"><b style="--r:${RARITY[it.rarity]}">${itemName(cur)}</b><small class="rar" style="--r:${RARITY[it.rarity]}">${t("rar." + it.rarity)}</small>
              ${owned ? `<button class="btn wear" ${c.equipped[slot] === cur ? "disabled" : ""}>${t(c.equipped[slot] === cur ? "wardrobe.on" : "wardrobe.wear")}</button>` : `<button class="btn buy" ${save.coins < PRICE[it.rarity] ? "disabled" : ""}>${ICONS.coin}${formatNumber(PRICE[it.rarity])}</button>${lvl ? `<small>${t("wardrobe.level", {
          n: lvl
        })}</small>` : ""}`}</div></div>
            <div class="tabs">${SLOTS.map((s) => `<button class="tab ${s === slot ? "on" : ""}" data-slot="${s}">${t("slot." + s)}</button>`).join("")}</div>
            <div class="grid scroll" data-slot="${slot}">${ITEMS.filter((i) => i.slot === slot).map((i) => `<button class="item ${c.owned.includes(i.id) ? "" : "locked"} ${c.equipped[slot] === i.id ? "on" : ""} ${i.id === cur ? "sel" : ""}" data-id="${i.id}" style="--r:${RARITY[i.rarity]}" aria-label="${itemName(i.id)}"><canvas></canvas>${c.owned.includes(i.id) ? "" : `<small>${ICONS.coin}${formatNumber(PRICE[i.rarity])}</small>`}</button>`).join("")}</div>
          </div></div>`);
        home(el);
        el.querySelectorAll(".item").forEach((b) => {
          drawItem(b.querySelector("canvas"), BY_ID[b.dataset.id]);
          b.addEventListener("click", () => {
            if (c.owned.includes(b.dataset.id)) cb.onEquip(b.dataset.id);
            cb.onTry(b.dataset.id);
            screens.wardrobe(b.dataset.id);
          });
        });
        if (sameSlot) el.querySelector(".grid").scrollTop = keep;
        el.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => {
          slot = b.dataset.slot;
          screens.wardrobe();
        }));
        on(el, ".wear", () => {
          cb.onEquip(cur);
          screens.wardrobe(cur);
        });
        on(el, ".buy", () => {
          if (cb.onBuy(cur)) screens.wardrobe(cur);
        });
        const cv = el.querySelector(".preview"), look = lookOf(c, {
          [slot]: cur
        });
        loop(el, (time) => drawPreview(cv, look, time));
      },
      // ---------------------------------------------------------------- poster wall
      posters() {
        cb.markSeen("posters");
        const save = cb.save();
        const el = show("posters", `
        <div class="sheet tall-sheet">${head(t("posters.title"), `<span class="coins"><b>${Object.keys(save.posters).length}/15</b></span>`)}
          <div class="scroll wall">${WORLDS.map((w, i) => `<section class="w-${w}"><h3>${t("world." + w)}<canvas class="medal" data-m="${save.medals[i] || 0}"></canvas></h3>
            <div class="prow">${[
          ...MONSTERS[w],
          ...i === 0 ? [
            "grumm"
          ] : []
        ].map((id) => {
          const n = save.posters[id] || 0;
          return `<div class="poster-card ${n ? "" : "locked"}"><canvas data-id="${id}"></canvas><b>${n ? t("mon." + id) : "???"}</b><small>${n ? t("posters.count", {
            n
          }) : ""}</small></div>`;
        }).join("")}</div></section>`).join("")}
          <p class="note">${t("posters.medals", {
          a: Math.round(META.medalShare[0] * 100),
          b: Math.round(META.medalShare[1] * 100)
        })}</p></div></div>`);
        home(el);
        el.querySelectorAll("canvas[data-id]").forEach((c) => drawPoster(c, c.dataset.id, !!save.posters[c.dataset.id]));
        el.querySelectorAll("canvas.medal").forEach((c) => drawMedal(c, Number(c.dataset.m), MEDAL[c.dataset.m]));
      },
      // ---------------------------------------------------------------- daily tasks, streak, chest
      tasks() {
        cb.markSeen("tasks");
        cb.ensureMissions();
        const save = cb.save(), s = save.streak, day = (s.count - 1) % 7 + 1, left = META.chestEvery - save.counters.runs % META.chestEvery;
        const el = show("tasks", `
        <div class="sheet">${head(t("tasks.title"))}
          <div class="scroll">
            ${save.missions.list.map((m) => `<div class="task ${m.done ? "done" : ""}"><div><b>${t("task." + m.id, {
          n: formatNumber(m.target)
        })}</b>${bar(m.progress, m.target)}<small>${m.done ? t("tasks.done") : `${formatNumber(m.progress)} / ${formatNumber(m.target)}`}</small></div><span class="coins">${ICONS.coin}<b>${m.coins}</b></span></div>`).join("")}
            <p class="note">${t("tasks.new")}</p>
            <h3>${t("streak.title")}</h3>
            <div class="days">${META.streakCoins.map((c, i) => `<div class="${i < day ? "on" : ""} ${i === day - 1 ? "now" : ""}"><small>${t("streak.day", {
          n: i + 1
        })}</small><b>${c}</b>${i === 6 ? ICONS.chest : ICONS.coin}</div>`).join("")}</div>
            <h3>${t("chest.title")}</h3>
            <button class="btn chest-open" ${save.chest.pending ? "" : "disabled"}>${ICONS.chest}<span>${save.chest.pending ? t("chest.open", {
          n: save.chest.pending
        }) : t("chest.wait", {
          n: left
        })}</span></button>
          </div></div>`);
        home(el);
        on(el, ".chest-open", () => cb.onOpenChest(() => screens.tasks()));
      },
      // ---------------------------------------------------------------- trophies, Taki, level
      trophies() {
        cb.markSeen("trophies");
        const save = cb.save(), lv = levelOf(save.profile.xp), rv = rivalFor(save), st = save.stats, got = ACHIEVEMENTS.filter((a) => save.achievements[a.id]).length;
        const hrs = st.playTime >= 3600 ? `${(st.playTime / 3600).toFixed(1).replace(".", t("dec"))} h` : `${Math.round(st.playTime / 60)} min`;
        const el = show("trophies", `
        <div class="sheet">${head(t("trophies.title"), `<span class="coins"><b>${got}/${ACHIEVEMENTS.length}</b></span>`)}
          <div class="scroll">
            <div class="lvl wide"><b class="lv">${lv.level}</b><span>${t("trophies.level", {
          n: lv.level
        })}${bar(lv.into, lv.need)}<small>${formatNumber(lv.into)} / ${formatNumber(lv.need)} XP</small></span></div>
            <div class="over-taki"><canvas class="taki-pic"></canvas><span>${save.rival.beaten.every((n) => n > 0) ? t("trophies.takiAll") : t("trophies.taki", {
          n: formatNumber(rv.points),
          i: rv.tier + 1,
          of: RIVALS.length
        })}</span></div>
            <div class="stats"><div><b>${formatNumber(st.kos)}</b><small>${t("over.kos")}</small></div><div><b>${save.best.duel}</b><small>${t("stat.duel")}</small></div><div><b>${formatNumber(st.bestStreak)}</b><small>${t("over.streak")}</small></div><div><b>${hrs}</b><small>${t("over.time")}</small></div></div>
            ${ACHIEVEMENTS.map((a) => `<div class="ach ${save.achievements[a.id] ? "done" : ""}"><span class="ico">${save.achievements[a.id] ? ICONS.trophies : ICONS.lock}</span><span><b>${t("ach." + a.id)}</b><small>${t("ach." + a.id + ".sub")}</small></span></div>`).join("")}
          </div></div>`);
        home(el);
        drawTaki(el.querySelector(".taki-pic"), true);
      },
      // ---------------------------------------------------------------- drum school
      school() {
        const save = cb.save();
        const el = show("school", `
        <div class="sheet">${head(t("school.title"))}
          <div class="scroll">
            <p>${t("school.text", {
          n: META.schoolRow
        })}</p>
            <div class="choices tempo">${SCHOOL.tempos.map((b, i) => `<button class="choice ${i === tempo ? "on" : ""}" data-i="${i}">${t("school.tempo" + i)}</button>`).join("")}</div>
            <div class="lessons">${SCHOOL.lessons.map((l) => `<button class="lesson" data-id="${l.id}"><b>${t("school." + l.id)}</b><small>${t("school." + l.id + ".sub")}</small><span class="stars">${[
          0,
          1,
          2
        ].map((i) => `<i class="${(save.school[l.id] || 0) > i ? "on" : ""}">${ICONS.star}</i>`).join("")}</span></button>`).join("")}</div>
          </div></div>`);
        home(el);
        el.querySelectorAll(".tempo .choice").forEach((b) => b.addEventListener("click", () => {
          tempo = Number(b.dataset.i);
          el.querySelectorAll(".tempo .choice").forEach((x) => x.classList.toggle("on", x === b));
        }));
        el.querySelectorAll(".lesson").forEach((b) => b.addEventListener("click", () => cb.onSchool(b.dataset.id, tempo)));
      },
      // ---------------------------------------------------------------- surprise chest
      chest(res, after) {
        const it = res.skin && BY_ID[res.skin];
        const el = show("chest", `
        <div class="sheet narrow">
          <h2>${t("chest.title")}</h2>
          <div class="chest-pic">${ICONS.chest}</div>
          ${it ? `<div class="chest-item" style="--r:${RARITY[it.rarity]}"><canvas></canvas><b>${itemName(it.id)}</b><small class="rar">${t("rar." + it.rarity)} \xB7 ${t("slot." + it.slot)}</small></div>` : ""}
          <span class="coins big">${ICONS.coin}<b>+${formatNumber(res.coins)}</b></span>
          ${it ? `<button class="btn wear">${t("wardrobe.wear")}</button>` : ""}
          <button class="ticket ok primary-action"><b>${t("chest.ok")}</b></button>
        </div>`);
        if (it) drawItem(el.querySelector("canvas"), it);
        on(el, ".wear", (e) => {
          cb.onEquip(it.id);
          e.currentTarget.disabled = true;
          e.currentTarget.textContent = t("wardrobe.on");
        });
        on(el, ".ok", () => after());
      },
      // ---------------------------------------------------------------- beat check
      // Eight steady beats; tap along. The middle of the deviations becomes the offset.
      calib(back) {
        const s = cb.getSettings();
        const el = show("calib", `
        <div class="sheet">
          <header><button class="back" aria-label="${t("back")}">\u2039</button><h2>${t("calib.title")}</h2></header>
          <div class="scroll">
            <p>${t("calib.text")}</p>
            <button class="calib-pad"><i></i><b>${t("calib.tap")}</b><small></small></button>
            <div class="set-row"><span>${t("calib.offset")}<small>${t("calib.offsetSub")}</small></span><output></output></div>
            <input type="range" class="wide-range" min="${-CALIB.max * 1e3}" max="${CALIB.max * 1e3}" step="5" value="${Math.round(s.calib * 1e3)}" aria-label="${t("calib.offset")}">
            <div class="set-row"><span>${t("calib.auto")}<small>${t("calib.autoSub")}</small></span><button class="toggle ${s.calibAuto ? "on" : ""}" role="switch" aria-checked="${s.calibAuto}" aria-label="${t("calib.auto")}"><i></i></button></div>
            <button class="btn zero">${t("calib.zero")}</button>
          </div></div>`);
        const range = el.querySelector("input"), out = el.querySelector("output"), pad3 = el.querySelector(".calib-pad"), dot = pad3.querySelector("i"), msg = pad3.querySelector("small");
        const label = () => {
          const v = Number(range.value);
          out.textContent = `${v > 0 ? "+" : ""}${v} ms`;
        };
        const set = (v) => {
          range.value = String(Math.round(v * 1e3));
          cb.onSetting("calib", Number(range.value) / 1e3);
          label();
        };
        label();
        const metro = cb.metronome(), taps = [];
        range.addEventListener("input", () => set(Number(range.value) / 1e3));
        on(el, ".zero", () => {
          taps.length = 0;
          set(0);
        });
        on(el, ".toggle", (e) => {
          const v = !cb.getSettings().calibAuto;
          cb.onSetting("calibAuto", v);
          e.currentTarget.classList.toggle("on", v);
          e.currentTarget.setAttribute("aria-checked", v);
        });
        pad3.addEventListener("pointerdown", (e) => {
          const p = (e.timeStamp > 0 && e.timeStamp <= performance.now() + 5 ? e.timeStamp : performance.now()) / 1e3;
          taps.push(metro.deviation(p));
          if (taps.length > 16) taps.shift();
          pad3.classList.remove("tapped");
          void pad3.offsetWidth;
          pad3.classList.add("tapped");
          if (taps.length >= 8) {
            set(Math.max(-CALIB.max, Math.min(CALIB.max, median(taps))));
            msg.textContent = t("calib.ok");
          } else msg.textContent = t("calib.more", {
            n: 8 - taps.length
          });
        });
        loop(el, () => {
          const b = metro.beat();
          dot.style.transform = `translate(-50%, -50%) scale(${1 + 0.55 * Math.max(0, 1 - b * 3.2)})`;
        });
        on(el, ".back", () => {
          metro.stop();
          back();
        });
      }
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/ui/screens.js
  var LOGO = '<div class="logo" aria-label="BONKBEAT"><span>BONK</span><span>BEAT</span></div>';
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
      el.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (b && !b.disabled) cb.onClick?.();
      });
      return el;
    }
    const on = (el, sel, fn) => el.querySelector(sel)?.addEventListener("click", fn);
    const screens = {
      get current() {
        return current2;
      },
      hide() {
        host.innerHTML = "";
        current2 = null;
      },
      primary() {
        return host.querySelector(".primary-action:not(:disabled)");
      },
      back() {
        const b = host.querySelector(".back");
        if (b) b.click();
        return !!b;
      },
      title(info) {
        const dot = (v) => v ? '<i class="dot"></i>' : "", n = info.news;
        const tile = (go, icon, news) => `<button class="tile" data-go="${go}">${ICONS[icon]}<small>${t(go + ".title")}</small>${dot(news)}</button>`;
        const el = show("title", `
        ${info.open ? `<div class="chips"><button class="chip" data-go="trophies"><b class="lv">${info.level.level}</b><span class="xpbar"><i style="transform:scaleX(${info.level.into / info.level.need})"></i></span></button><button class="chip" data-go="wardrobe">${ICONS.coin}<b>${formatNumber(info.coins)}</b></button></div>` : ""}
        ${LOGO}
        ${info.open ? "" : `<div class="tagline">${t("title.first")}</div>`}
        <div class="menu">
          <button class="ticket play primary-action"><b>${t("title.play")}</b>${info.open ? `<small>${info.best > 0 ? t("title.best", {
          n: formatNumber(info.best)
        }) : ""} \xB7 ${t("taki")} ${formatNumber(info.rival.points)}</small>` : ""}</button>
          ${info.open ? `<div class="pair">
            <button class="ticket small daily"><b>${t("title.daily")}</b><small>${info.daily.best > 0 ? t("title.dailyBest", {
          n: formatNumber(info.daily.best)
        }) : t("title.dailyNew")}</small>${dot(!info.daily.best)}</button>
            <button class="ticket small teal" data-go="school"><b>${t("school.title")}</b><small>${t("title.schoolSub")}</small></button>
          </div>
          <div class="tiles">${tile("wardrobe", "wardrobe", n.wardrobe)}${tile("posters", "posters", n.posters)}${tile("tasks", "tasks", n.tasks)}${tile("trophies", "trophies", n.trophies)}</div>` : ""}
          ${info.touch ? "" : `<div class="keys">${t("title.keys")}</div>`}
        </div>
        <button class="icon-btn settings-btn" aria-label="${t("set.title")}">${ICONS.gear}</button>`, info.open ? "" : "first");
        on(el, ".play", () => cb.onPlay());
        on(el, ".daily", () => cb.onDaily());
        el.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => screens[b.dataset.go]()));
        on(el, ".settings-btn", () => {
          backTo = () => cb.onMenu();
          screens.settings();
        });
      },
      pause(o = {}) {
        const el = show("pause", `
        <div class="sheet narrow">
          <h2>${t("pause.title")}</h2>
          <button class="ticket resume primary-action"><b>${t("pause.resume")}</b></button>
          <button class="btn restart">${t("pause.restart")}</button>
          <button class="btn settings-open">${t("set.title")}</button>
          <button class="btn menu">${t(o.school ? "pause.school" : "pause.menu")}</button>
        </div>`);
        on(el, ".resume", () => cb.onResume());
        on(el, ".restart", () => cb.onRestart());
        on(el, ".menu", () => cb.onMenu());
        on(el, ".settings-open", () => {
          backTo = () => screens.pause(o);
          screens.settings();
        });
      },
      settings() {
        const s = cb.getSettings();
        const row = (label, note, body) => `<div class="set-row"><span>${t(label)}${note ? `<small>${t(note)}</small>` : ""}</span>${body}</div>`;
        const toggle = (key, label, note) => row(label, note, `<button class="toggle ${s[key] ? "on" : ""}" data-key="${key}" role="switch" aria-checked="${!!s[key]}" aria-label="${t(label)}"><i></i></button>`);
        const choice = (key, label, values, lab) => row(label, "", `<div class="choices">${values.map((v) => `<button class="choice ${s[key] === v ? "on" : ""}" data-key="${key}" data-value="${v}">${lab(v)}</button>`).join("")}</div>`);
        const el = show("settings", `
        <div class="sheet">
          <header><button class="back primary-action" aria-label="${t("back")}">\u2039</button><h2>${t("set.title")}</h2></header>
          <div class="scroll">
            ${row("set.music", "", `<input type="range" min="0" max="1" step="0.05" value="${s.music}" data-key="music" aria-label="${t("set.music")}">`)}
            ${row("set.sfx", "", `<input type="range" min="0" max="1" step="0.05" value="${s.sfx}" data-key="sfx" aria-label="${t("set.sfx")}">`)}
            ${row("set.calib", "set.calibSub", `<button class="btn calib-open">${t("set.calibOpen")}</button>`)}
            ${toggle("oneDrum", "set.oneDrum", "set.oneDrumSub")}
            ${toggle("swap", "set.swap", "set.swapSub")}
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
        </div>`);
        el.querySelectorAll("input[type=range]").forEach((r) => r.addEventListener("input", () => cb.onSetting(r.dataset.key, Number(r.value))));
        el.querySelectorAll(".toggle").forEach((b) => b.addEventListener("click", () => {
          const v = !cb.getSettings()[b.dataset.key];
          cb.onSetting(b.dataset.key, v);
          b.classList.toggle("on", v);
          b.setAttribute("aria-checked", v);
        }));
        el.querySelectorAll(".choice").forEach((b) => b.addEventListener("click", () => {
          cb.onSetting(b.dataset.key, b.dataset.value);
          if (b.dataset.key === "lang") {
            screens.settings();
            return;
          }
          el.querySelectorAll(`.choice[data-key="${b.dataset.key}"]`).forEach((x) => x.classList.toggle("on", x === b));
        }));
        on(el, ".calib-open", () => screens.calib(() => screens.settings()));
        on(el, ".back", () => {
          const f = backTo;
          backTo = null;
          (f || cb.onMenu)();
        });
      },
      // hearts are gone: an ad brings 3 back (once per run); the bar runs out after `secs`
      encore(secs, score) {
        const el = show("encore", `
        <div class="sheet narrow">
          <h2>${t("encore.title")}</h2>
          <div class="big-hearts">${ICONS.heart}${ICONS.heart}${ICONS.heart}</div>
          <p>${t("encore.text", {
          n: formatNumber(score)
        })}</p>
          <button class="ticket gold yes primary-action"><b>${ICONS.play}${t("encore.yes")}</b><small>${t("ad.label")}</small></button>
          <div class="offer-bar"><i style="animation-duration:${secs}s"></i></div>
          <button class="btn no">${t("encore.no")}</button>
        </div>`);
        on(el, ".yes", (e) => {
          e.currentTarget.disabled = true;
          cb.onEncore(true);
        });
        on(el, ".no", () => cb.onEncore(false));
      },
      // everything about the finished run; still = without counting up (back from the chest)
      over(r, still = false) {
        const rv = r.rival, mins = Math.floor(r.time / 60), secs = String(Math.floor(r.time % 60)).padStart(2, "0");
        const record = r.newBest ? `<b class="rec">${t(r.daily ? "over.dailyRecord" : "over.record")}</b>` : t(r.daily ? "over.dailyBest" : "over.best", {
          n: formatNumber(r.best)
        });
        const el = show("over", `
        <div class="sheet poster">
          <div class="scroll">
            <div class="over-head"><canvas class="who"></canvas><div>
              <h2>${t(r.done ? "over.done" : r.kos >= 1 ? "over.titleGood" : r.score > 0 ? "over.title" : "over.titleZero")}</h2>
              <p>${r.done ? t("title.daily") : t("over.by", {
          name: t("mon." + r.monster)
        })}</p></div></div>
            <div class="score"><b class="count">${still ? formatNumber(r.score) : 0}</b><small>${record}</small></div>
            ${rv ? `<div class="over-taki ${rv.beaten ? "win" : ""}"><canvas class="taki-pic"></canvas><span>${rv.beaten ? t("over.takiWin") : t("over.takiMiss", {
          n: formatNumber(Math.max(1, rv.points - r.score + 1))
        })}${rv.coins ? ` <b>+${formatNumber(rv.coins)} ${ICONS.coin}</b>` : ""}${rv.next ? `<small>${t("over.takiNext", {
          n: formatNumber(rv.next)
        })}</small>` : ""}</span></div>` : ""}
            <div class="stats">
              <div><b>${r.kos}</b><small>${t("over.kos")}</small></div><div><b>${Math.round(r.share * 100)} %</b><small>${t("over.perfect")}</small></div>
              <div><b>${r.bestStreak}</b><small>${t("over.streak")}</small></div><div><b>${mins}:${secs}</b><small>${t("over.time")}</small></div>
            </div>
            ${r.tip ? `<p class="tip">${t(r.tip)}</p>` : ""}
            ${screens.rewardBlock(r)}
          </div>
          <footer><button class="ticket again primary-action"><b>${t("over.again")}</b></button><button class="btn menu">${t("over.menu")}</button></footer>
        </div>`, r.newBest ? "record" : "");
        on(el, ".again", () => cb.onAgain());
        on(el, ".menu", () => cb.onMenu());
        drawPoster(el.querySelector(".who"), r.done ? "blobbo" : r.monster, true, 1, r.done ? "dizzy" : "happy");
        const tk = el.querySelector(".taki-pic");
        if (tk) drawTaki(tk, !rv.beaten);
        screens.wireRewards(el, r, still);
        if (still) return;
        const c = el.querySelector(".count"), t0 = performance.now();
        const step = () => {
          if (current2 !== "over" || !c.isConnected) return;
          const u = Math.min(1, (performance.now() - t0) / 900);
          c.textContent = formatNumber(Math.round(r.score * (1 - (1 - u) ** 3)));
          if (u < 1) setTimeout(step, 30);
          else if (r.newBest) cb.onRecord?.();
        };
        step();
      }
    };
    return addMetaScreens(screens, show, on, cb);
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/ui/hud.js
  function createHud(app, cb) {
    const el = document.createElement("div");
    el.className = "hud";
    el.hidden = true;
    el.innerHTML = `
    <div class="hearts">${Array.from({
      length: HEARTS
    }, () => `<span class="heart"><i>${ICONS.heart}</i><b>${ICONS.heart}</b></span>`).join("")}</div>
    <div class="points"><b>0</b><div class="taki" hidden><i></i><span></span></div><div class="row-dots" hidden></div></div>
    <div class="mult" hidden></div>
    <button class="pause-btn"><i></i><i></i></button>
    <div class="song-pop"></div>`;
    app.appendChild(el);
    const add = (cls, html = "") => {
      const d = document.createElement("div");
      d.className = cls;
      d.innerHTML = html;
      app.appendChild(d);
      return d;
    };
    const banner = add("banner"), toast = add("toast");
    const hand = add("tut-hand", ICONS.hand);
    hand.hidden = true;
    const $ = (s) => el.querySelector(s), hearts = [
      ...el.querySelectorAll(".heart")
    ];
    const pb = $(".pause-btn");
    pb.setAttribute("aria-label", t("pause.title"));
    pb.addEventListener("pointerdown", (e) => e.stopPropagation());
    pb.addEventListener("click", () => cb.onPause());
    let bannerLeft = 0, toastTimer = 0, popLeft = 0, seen = {}, cfg = {};
    const again = (node, cls) => {
      node.classList.remove(cls);
      void node.offsetWidth;
      node.classList.add(cls);
    };
    return {
      el,
      show(v) {
        el.hidden = !v;
        if (!v) {
          hand.hidden = true;
          banner.className = "banner";
        }
      },
      reset(run, c) {
        seen = {};
        cfg = c;
        $(".taki").hidden = !c.rival;
        $(".row-dots").hidden = !c.school;
        $(".hearts").hidden = !!c.school;
        $(".points > b").hidden = !!c.school;
        if (c.rival) {
          $(".taki span").textContent = `${t("taki")} ${formatNumber(c.rival.points)}`;
          $(".taki").classList.remove("won");
        }
        this.set(run);
      },
      set(run) {
        if (run.hearts !== seen.hearts) {
          seen.hearts = run.hearts;
          hearts.forEach((h, i) => {
            h.querySelector("b").style.clipPath = `inset(0 ${100 - Math.max(0, Math.min(1, run.hearts - i)) * 100}% 0 0)`;
          });
          $(".hearts").classList.toggle("low", run.hearts <= 1.5);
        }
        if (run.score !== seen.score) {
          seen.score = run.score;
          $(".points > b").textContent = formatNumber(run.score);
          if (cfg.rival) {
            const k = Math.min(1, run.score / cfg.rival.points);
            $(".taki i").style.transform = `scaleX(${k})`;
            if (k >= 1) $(".taki").classList.add("won");
          }
        }
        const m = run.multiplier();
        if (m !== seen.mult) {
          const d = $(".mult");
          d.hidden = m <= 1;
          d.textContent = "\xD7" + String(m).replace(".", t("dec"));
          if (m > (seen.mult || 1)) again(d, "bump");
          seen.mult = m;
        }
      },
      hurt() {
        again($(".hearts"), "hit");
      },
      heal() {
        again($(".hearts"), "healed");
      },
      row(n, of) {
        $(".row-dots").innerHTML = Array.from({
          length: of
        }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("");
      },
      pop(text, n) {
        const p = $(".song-pop");
        p.textContent = text;
        p.className = "song-pop l" + n;
        again(p, "show");
        popLeft = 0.9;
      },
      banner(text, sub = "", kind = "", ms = 1700) {
        banner.innerHTML = "";
        const b = document.createElement("b");
        b.textContent = text;
        banner.appendChild(b);
        if (sub) {
          const s = document.createElement("span");
          s.textContent = sub;
          banner.appendChild(s);
        }
        banner.className = "banner";
        void banner.offsetWidth;
        banner.className = `banner show ${kind}`;
        bannerLeft = ms / 1e3;
      },
      // banners run on game time: a pause holds them, too
      tick(dt) {
        if (bannerLeft > 0 && (bannerLeft -= dt) <= 0) banner.className = "banner";
        if (popLeft > 0 && (popLeft -= dt) <= 0) $(".song-pop").classList.remove("show");
      },
      hand(p) {
        if (!p) {
          hand.hidden = true;
          return;
        }
        hand.hidden = false;
        hand.style.transform = `translate(${p.x}px, ${p.y - p.lift * 46}px) rotate(${-8 + p.lift * 16}deg) scale(${1 + p.lift * 0.12})`;
      },
      toast(text) {
        clearTimeout(toastTimer);
        toast.textContent = text;
        toast.classList.add("show");
        toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/meta/ads.js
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
  var mayEncore = (run) => run.mode === "endless" && !run.tutorial && !run.revived && run.over && run.score > 0;
  var mayDouble = (st, mode, coins) => mode === "endless" && !st.doubled && coins > 0;

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/game.js
  var FLASH_GAP = 0.36;
  function flashGate() {
    let last = -9;
    return (now) => {
      if (now - last < FLASH_GAP) return false;
      last = now;
      return true;
    };
  }
  function createGame(env) {
    const { platform, store, clock, audio, music, sfx, renderer, particles, screens, hud, isTouch, reducedMotion } = env;
    const settings = () => store.data.settings;
    let state = "title";
    let run = null, bot = null, autopilot = !!env.autopilot, botKind = "good";
    let time = 0, shake = 0, flash = 0, overT = 0, offerT = 0, sdkPaused = false;
    let mode = "endless", day = "", rival = null, rivalPassed = false, bestPassed = false, school = null;
    let metro = null, lastOver = null, adBusy = false, zones = 0, freshUntil = 0, laughAt = -9;
    const ads = createAdState(), mayFlash = flashGate();
    const oneDrumNow = () => run ? run.oneDrum : settings().oneDrum;
    const padOf = (side) => settings().swap ? 1 - side : side;
    const sideOfPad = (pad3) => settings().swap ? 1 - pad3 : pad3;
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
    const doFlash = (v) => {
      if (!reducedMotion && mayFlash(time)) flash = Math.max(flash, v);
    };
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
        music.resync();
      }
    }
    function showTitle() {
      state = "title";
      run = null;
      school = null;
      hud.show(false);
      hud.hand(null);
      particles.clear();
      renderer.reset();
      renderer.setWorld("garage", false);
      clock.start(0);
      audio.setPaused(sdkPaused);
      music.setWorld("garage");
      music.setScene("menu");
      sfx.setWorld("garage");
      const sv = store.data, today = dailyToday(sv, dayKey()), rv = rivalFor(sv);
      screens.title({
        best: sv.best.score,
        duel: sv.best.duel,
        level: levelOf(sv.profile.xp),
        coins: sv.coins,
        touch: isTouch(),
        open: sv.tutorial.done,
        daily: {
          best: today.best
        },
        rival: {
          tier: rv.tier,
          points: rv.points
        },
        news: {
          wardrobe: !sv.seen.wardrobe && (sv.cosmetics.owned.length > 6 || sv.coins >= 120),
          posters: !sv.seen.posters && Object.keys(sv.posters).length > 0,
          tasks: !sv.seen.tasks || sv.chest.pending > 0,
          trophies: !sv.seen.trophies && Object.keys(sv.achievements).length > 0
        }
      });
    }
    function start(m, opt) {
      mode = m;
      const s = settings();
      const calib = createCalib(s.calib, s.calibAuto);
      const base = {
        oneDrum: s.oneDrum,
        calib
      };
      rival = null;
      rivalPassed = false;
      bestPassed = false;
      if (mode === "daily") {
        day = dayKey();
        run = createRun({
          ...base,
          ...dailyOptions(day)
        });
        rival = dailyRival(day);
      } else if (mode === "school") {
        school = opt || school;
        const l = SCHOOL.lessons.find((x) => x.id === school.id);
        run = createRun({
          ...base,
          seed: Math.random() * 1e9 | 0,
          school: {
            level: 4,
            bpm: SCHOOL.tempos[school.tempo],
            ...l
          }
        });
      } else {
        run = createRun({
          ...base,
          seed: opt?.seed ?? Math.random() * 1e9 | 0,
          tutorial: !store.data.tutorial.done
        });
        if (store.data.tutorial.done) rival = rivalFor(store.data);
      }
      bot = autopilot ? createBot(botKind, run.seed) : null;
      state = "play";
      overT = 0;
      shake = 0;
      flash = 0;
      freshUntil = 0;
      zones = store.data.counters.runs < 3 || mode === "school" ? 1 : 0.8;
      particles.clear();
      renderer.reset();
      env.input?.()?.reset();
      renderer.setWorld(run.duel.world, false);
      screens.hide();
      hud.reset(run, {
        rival: rival ? {
          points: rival.points,
          daily: !!rival.daily
        } : null,
        best: mode === "endless" ? store.data.best.score : 0,
        school: mode === "school"
      });
      hud.show(true);
      clock.start(-0.25);
      audio.setPaused(sdkPaused);
      sfx.setWorld(run.duel.world);
      music.setScene("play", run);
      run.advanceTo(0);
      handle();
    }
    const stopRolls = () => {
      sfx.stopRolls();
      renderer.padUp(0);
      renderer.padUp(1);
    };
    function togglePause() {
      if (state === "play") {
        if (run.over || run.done) return;
        state = "paused";
        clock.pause();
        stopRolls();
        audio.setPaused(true);
        hud.hand(null);
        screens.pause({
          school: mode === "school"
        });
      } else if (state === "paused") resume();
    }
    function resume() {
      if (state !== "paused") return;
      state = "play";
      screens.hide();
      audio.setPaused(sdkPaused);
      run.release(run.t, 0);
      run.release(run.t, 1);
      run.events.length = 0;
      run.resumeAt(run.t);
      bot?.clear();
      clock.resume();
      music.resync();
    }
    function fell() {
      if (adsAvailable(platform) && mayEncore(run)) {
        state = "offer";
        offerT = 0;
        hud.show(false);
        screens.encore(ADS.offerTime, run.score);
      } else finish();
    }
    async function acceptEncore() {
      if (state !== "offer" || adBusy) return;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const earned = await runAd(() => platform.showRewarded("encore"));
      if (state !== "offer") return;
      if (!earned || !run.revive(ADS.encoreHearts)) {
        finish();
        return;
      }
      state = "play";
      overT = 0;
      shake = 0;
      screens.hide();
      hud.show(true);
      hud.set(run);
      bot?.clear();
      clock.start(run.t);
      music.setScene("play", run);
      renderer.bonkMood("happy", time + 1.5);
      renderer.bonkJump(time);
      hud.banner(t("banner.encore"), "", "gold");
      particles.confetti(renderer.layout.w / 2, renderer.layout.h * 0.5, 50);
      sfx.record();
    }
    function declineEncore() {
      if (state === "offer" && !adBusy) finish();
    }
    async function doubleCoins() {
      if (state !== "over" || adBusy || !lastOver || !mayDouble(ads, mode, lastOver.coins)) return null;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const earned = await runAd(() => platform.showRewarded("double_coins"));
      ads.rewardedOnThisScreen = true;
      if (!earned) return {
        earned: false
      };
      ads.doubled = true;
      store.data.coins += lastOver.coins;
      store.save(0);
      return {
        earned: true,
        coins: lastOver.coins * 2,
        total: store.data.coins
      };
    }
    async function leaveOver(next) {
      if (adBusy) return;
      // TODO SDK: Werbung: Interstitial nur zwischen zwei Runden (ytgame.ads)
      if (state === "over" && adsAvailable(platform) && mayShowInterstitial(ads, {
        newBest: !!lastOver?.newBest
      })) {
        await runAd(() => platform.showInterstitial());
        interstitialShown(ads);
      }
      next();
    }
    function applyCalib() {
      if (run) {
        run.calib.auto = settings().calibAuto;
        run.calib.set(settings().calib);
      }
    }
    function saveCalib() {
      if (run && settings().calibAuto && Math.abs(run.calib.offset - settings().calib) > 2e-3) settings().calib = Math.round(run.calib.offset * 1e3) / 1e3;
    }
    function finish() {
      state = "over";
      screens.hide();
      hud.show(false);
      hud.hand(null);
      stopRolls();
      runFinished(ads);
      saveCalib();
      const save = store.data, daily = mode === "daily", st = run.stats;
      const r = {
        score: run.score,
        kos: st.kos,
        bosses: st.bosses,
        perfect: st.perfect,
        good: st.good,
        notes: st.notes,
        clean: st.clean,
        flawless: st.flawless,
        bestStreak: st.bestStreak,
        bestCleanRow: st.bestCleanRow,
        defeated: st.defeated,
        stages: daily ? [] : st.stages,
        time: run.t,
        daily,
        done: run.done
      };
      const res = recordRun(save, r);
      let rv = null, best = save.best.score, newBest = res.newBest;
      if (daily) {
        const d = recordDaily(save, r, day, rival);
        best = d.best;
        newBest = d.newBest;
        rv = {
          points: rival.points,
          beaten: d.beaten,
          coins: 0,
          next: null,
          tier: -1
        };
      } else if (rival) {
        const x = recordRival(save, r.score);
        rv = {
          points: x.rival.points,
          tier: x.rival.tier,
          beaten: x.beaten,
          coins: x.coins,
          next: x.next && x.next.points
        };
      }
      const rewards = applyRun(save, r);
      store.save(0);
      // TODO SDK: Spielstand senden: Bestwert an YouTube (sendScore)
      if (res.newBest) platform.sendScore(save.best.score);
      lastOver = {
        coins: rewards.coins,
        newBest
      };
      music.setWorld(run.duel.world);
      music.setScene("over");
      const share = st.notes ? (st.perfect + st.good) / st.notes : 0;
      const tip = run.done || st.kos >= 8 || newBest && st.kos > 3 ? null : st.stray > st.notes * 0.35 ? "over.tip.stray" : st.wrong > 3 && st.wrong >= st.miss * 0.6 ? settings().swap ? "over.tip.wrongSwap" : "over.tip.wrong" : share < 0.6 ? "over.tip.watch" : st.kos < 6 ? [
        "over.tip.layers",
        "over.tip.heal",
        "over.tip.school"
      ][save.counters.runs % 3] : null;
      screens.over({
        ...r,
        best,
        newBest,
        rewards,
        rival: rv,
        tip,
        duel: run.duel.no,
        monster: run.duel.monster,
        share: st.notes ? st.perfect / st.notes : 0,
        canDouble: adsAvailable(platform) && mayDouble(ads, mode, rewards.coins)
      });
    }
    function quitSchool() {
      saveCalib();
      store.save();
      showTitle();
      screens.school();
    }
    const spot = (side) => {
      const L = renderer.layout;
      return L.mode === "tall" ? [
        side ? L.w * 0.83 : L.w * 0.17,
        L.bar.y + L.bar.h + 34
      ] : L.mode === "wide" ? [
        L.padX[side],
        L.padY - L.padR * 0.75
      ] : [
        L.padX[side],
        L.padY - L.padR * 0.7
      ];
    };
    let lastWord = [
      "",
      -9
    ];
    function word(side, key, color, size = 1) {
      if (lastWord[0] === side + key && time - lastWord[1] < 0.3) return;
      lastWord = [
        side + key,
        time
      ];
      const [x, y] = spot(side), L = renderer.layout;
      particles.text(x, y, t(key), color, Math.max(20, Math.min(34 * L.big, L.w * 0.066)) * L.big * size, 0.62, -60, side);
    }
    function handle() {
      const events = run.events.splice(0);
      for (const e of events) {
        const L = renderer.layout;
        switch (e.type) {
          case "judge":
            onJudge(e);
            break;
          case "rollHit": {
            const side = sideOfPad(e.pad);
            renderer.wave(side, time, "#ffcf33");
            renderer.hurtMonster(time - 0.1, 0.8);
            if (e.n % 2) particles.spark(renderer.monster().x, renderer.monster().y, "#ffcf33", 4, 260);
            addShake(0.12);
            if (e.full) {
              particles.text(L.w / 2, L.bar.y - 24, t("banner.full"), "#ffcf33", Math.min(34 * L.big, L.w * 0.08), 1, -20);
              sfx.record();
            }
            break;
          }
          case "duel":
            onDuel(e.duel);
            break;
          case "round":
            if (e.fresh) onTrick(e.fresh);
            break;
          case "switch":
            hud.banner(t("banner.switch"), "", "boss");
            sfx.boss();
            sfx.laugh();
            addShake(0.4);
            break;
          case "block":
            if (e.kind === "rollIn") {
              hud.banner(t("banner.roll"), t("banner.rollSub"), "gold");
              sfx.trick();
            }
            if (e.kind === "roll") zones = Math.max(zones, 0.9);
            break;
          case "layer":
            sfx.layer(e.up, e.n);
            if (e.up) {
              for (let i = 0; i < 3 + e.n * 2; i++) particles.note(L.w * (0.15 + Math.random() * 0.7), L.crowdY, [
                "#ff5d5d",
                "#ffcf33",
                "#17c7a4"
              ][e.n - 1]);
              hud.pop(t("layer." + e.n), e.n);
            }
            break;
          case "clean": {
            const m = renderer.monster();
            renderer.monsterMood("wow", time + 0.7);
            renderer.bonkMood("happy", time + 0.8);
            const ultra = L.mode === "ultra";
            particles.text(ultra ? L.bar.x + L.bar.w / 2 : m.x, ultra ? L.bar.y + L.bar.h + 36 : L.bar.y - Math.min(84, L.h * 0.135), t(e.flawless ? "judge.flawless" : "judge.clean"), e.flawless ? "#ffd93b" : "#7df0c8", Math.min(40 * L.big, L.w * 0.085, L.h * 0.09), 1, -10);
            if (e.flawless) {
              doFlash(0.13);
              renderer.bonkJump(time);
              particles.confetti(L.bx, L.bGround - L.bSize, 16, 0.7);
            }
            if (mode === "school") schoolRow();
            break;
          }
          case "sloppy":
            if (e.hits < e.all * 0.5 && time - laughAt > 4) {
              laughAt = time;
              sfx.laugh();
              renderer.monsterMood("happy", time + 1);
            }
            if (mode === "school") hud.row(0, META.schoolRow);
            break;
          case "heal":
            sfx.heal();
            hud.heal();
            break;
          case "hurt":
            hud.hurt();
            addShake(0.22 + e.amount * 0.2);
            vibrate(30);
            break;
          case "streak":
            particles.text(L.w / 2, L.bar.y - 26, t("judge.streak", {
              n: e.n
            }), "#ffcf33", Math.min(34 * L.big, L.w * 0.075), 1.1, -30);
            sfx.record();
            renderer.bonkJump(time);
            break;
          case "streakLost":
            break;
          case "recover":
            hud.banner(t("banner.recover"), "", "boss");
            sfx.laugh();
            break;
          case "ko": {
            const m = renderer.monster();
            sfx.ko();
            doFlash(0.42);
            addShake(0.9);
            vibrate(70);
            particles.confetti(m.x, m.y, 80);
            particles.spark(m.x, m.y, "#ffcf33", 26, 520, 8);
            particles.ring(m.x, m.y, "#fff6da", L.unit * 1.7, 0.5);
            particles.text(m.x, Math.max(L.top + 60, m.y - 10), t("judge.ko"), "#ffcf33", Math.min(88, L.w * 0.2), 1.3, -26);
            particles.text(L.w / 2, L.bar.y - 20, "+" + e.pts, "#fff", Math.min(30 * L.big, L.w * 0.07), 1.4, -20);
            renderer.bonkJump(time);
            break;
          }
          case "leave":
            sfx.laugh();
            hud.banner(t("banner.leave"), "", "");
            break;
          case "over":
            stopRolls();
            sfx.over();
            addShake(0.8);
            vibrate(120);
            renderer.bonkMood("dizzy", time + 99);
            renderer.monsterMood("happy", time + 99);
            hud.hand(null);
            hud.banner(t("banner.over"), "", "boss");
            music.setWorld(run.duel.world);
            music.setScene("over");
            break;
          case "done":
            particles.confetti(L.w / 2, L.h * 0.5, 120);
            sfx.record();
            break;
          default:
        }
      }
    }
    function onJudge(e) {
      const side = sideOfPad(e.pad ?? 0), perfect = e.kind === "perfect", L = renderer.layout;
      if (perfect || e.kind === "good" || e.kind === "held") {
        const color = run.duel.pads === 1 ? NOTE.one.light : NOTE[e.pad ? "tak" : "bonk"].light;
        renderer.wave(side, time, color);
        renderer.hurtMonster(time, perfect ? 1 : 0.55);
        if (perfect) {
          sfx.perfect(run.streak);
          particles.spark(L.padX[side], L.padY, "#ffe98a", 7, 320);
        }
        if (e.kind === "held") sfx.perfect(run.streak);
        word(side, "judge." + e.kind, perfect || e.kind === "held" ? JUDGE.perfect : JUDGE.good, perfect ? 1 : 0.86);
        if (e.note && e.note.holdBeats && e.kind !== "held") sfx.startRoll(e.pad);
        vibrate(perfect ? 14 : 8);
        return;
      }
      if (e.kind === "dropped") sfx.stopRoll(e.pad);
      if (e.kind === "miss" || e.kind === "early" || e.kind === "late" || e.kind === "dropped") sfx.bad();
      else sfx.wrong();
      renderer.bonkMood("sad", time + 0.5);
      word(side, "judge." + e.kind, JUDGE.bad, 0.86);
    }
    function onDuel(d) {
      sfx.setWorld(d.world);
      sfx.enter();
      if (mode === "school") {
        hud.banner(t("school." + school.id), t("school.goal", {
          n: META.schoolRow
        }), "gold");
        hud.row(0, META.schoolRow);
        return;
      }
      if (renderer.world !== d.world) {
        renderer.setWorld(d.world, true);
      }
      if (d.boss) {
        hud.banner(t("banner.boss"), t("mon.grumm"), "boss");
        sfx.boss();
        addShake(0.4);
      } else if (d.no === 2 && !run.oneDrum && mode === "endless") hud.banner(t("banner.two"), t(settings().swap ? "banner.twoSubSwap" : "banner.twoSub"), "gold", 3e3);
      else if (d.no > 1 || mode === "daily") hud.banner(t("mon." + d.monster), t("world." + d.world), "");
      if (d.no === 1 && mode === "daily") hud.banner(t("banner.daily"), t("world." + d.world), "gold");
      if (d.no > 3) zones = 0;
    }
    function onTrick(id) {
      hud.banner(t("trick." + id), t("trick." + id + ".sub"), "gold", 3600);
      sfx.trick();
    }
    function schoolRow() {
      const n = Math.min(META.schoolRow, run.stats.cleanRow);
      hud.row(n, META.schoolRow);
      if (n < META.schoolRow || school.passed) return;
      school.passed = true;
      const res = passLesson(store.data, school.id, school.tempo);
      particles.confetti(renderer.layout.w / 2, renderer.layout.h * 0.5, 90);
      sfx.record();
      hud.banner(t("school.passed"), res ? t("school.coins", {
        n: res.coins
      }) : "", "gold", 2600);
      store.save();
    }
    function hit(side, p) {
      if (state !== "play" || run.over || run.done || bot && autopilot) return;
      strike(side, clock.song(p));
    }
    function strike(side, songT) {
      const pad3 = padOf(side);
      sfx.drum(oneDrumNow() || run.duel.pads === 1 ? 0 : pad3);
      const res = run.hit(Math.min(songT, run.t + 0.1), pad3);
      renderer.pad(side, time, !!(res.note && res.note.holding));
      handle();
      hud.set(run);
    }
    function lift(side, p) {
      if (!run) return;
      renderer.padUp(side);
      sfx.stopRoll(padOf(side));
      if (state !== "play" || bot && autopilot) return;
      run.release(clock.song(p), padOf(side));
      handle();
    }
    function tutorial() {
      const r = run.round, b = run.block, L = renderer.layout;
      const help = run.duel.no <= 2 && mode === "endless" && store.data.counters.runs < 3 && r && b && (b.kind === "answer" || b.kind === "call" && r.end - run.t < 0) && r.no <= (run.duel.no === 1 ? 3 : 1);
      if (!help) {
        hud.hand(null);
        return null;
      }
      const n = r.notes.find((x) => !x.state && x.t > run.t - 0.12);
      if (!n) {
        hud.hand(null);
        return null;
      }
      const side = r.pads === 1 ? 1 : sideOfPad(n.pad), d = n.t - run.t;
      hud.hand({
        x: L.padX[side],
        y: L.padY + L.padR * 0.15,
        lift: Math.max(0, Math.min(1, d / 0.24))
      });
      return d < 0.09 && d > -0.1 ? side ? "R" : "L" : null;
    }
    let hint = null;
    function advance(dt) {
      time += dt;
      ads.sessionTime += dt;
      shake = Math.max(0, shake - dt * 2.6);
      flash = Math.max(0, flash - dt * 2.6);
      if (state === "offer" && !adBusy) {
        offerT += dt;
        if (offerT > ADS.offerTime) declineEncore();
      }
      if (state === "paused") return;
      particles.update(dt);
      hud.tick(dt);
      if (state !== "play") return;
      const now = clock.song();
      if (!run.over && !run.done) {
        if (bot && autopilot) {
          botPlay(now);
          if (!run.over) run.advanceTo(now);
        } else run.advanceTo(now);
        handle();
        hud.set(run);
        hint = tutorial();
        if (run.duel.no > 2 || run.t > 40) zones = Math.max(0, zones - dt * 0.6);
        if (rival && !rivalPassed && run.score > rival.points) {
          rivalPassed = true;
          hud.banner(t("banner.rival"), "", "gold");
          sfx.record();
          particles.confetti(renderer.layout.w / 2, renderer.layout.h * 0.3, 60);
        } else if (mode === "endless" && !bestPassed && store.data.best.score > 0 && run.score > store.data.best.score) {
          bestPassed = true;
          hud.banner(t("banner.best"), "", "gold");
          sfx.record();
        }
      } else {
        overT += dt;
        if (overT > (run.done ? 1.2 : 1.6)) {
          if (run.done) finish();
          else fell();
        }
      }
    }
    function botPlay(now) {
      const proxy = Object.create(run, {
        hit: {
          value: (tt, pad3) => {
            strike(sideOfPad(pad3), tt);
            return {};
          }
        },
        release: {
          value: (tt, pad3) => {
            renderer.padUp(sideOfPad(pad3));
            sfx.stopRoll(pad3);
            run.release(tt, pad3);
            handle();
          }
        }
      });
      bot.play(proxy, now);
    }
    function hitch(gap) {
      if (state !== "play" || !clock.running) return;
      clock.shift(gap);
      music.resync();
      if (gap > 0.6 && !run.over && !run.done) {
        run.resumeAt(run.t);
        bot?.clear();
      }
    }
    function render(dt = 1 / 60) {
      const title = state === "title", s = shake * 9, b = run && run.block;
      renderer.render(run, {
        t: title ? clock.song() : run && (run.over || run.done) ? run.t : clock.song(),
        time,
        dt,
        title,
        first: !store.data.tutorial.done,
        particles,
        menuBeat: clock.song() * MENU_BPM / 60,
        shake: s > 0.05 ? {
          x: Math.sin(time * 71) * s,
          y: Math.cos(time * 83) * s * 0.7
        } : null,
        flash,
        swap: settings().swap,
        ready: !!b && (b.kind === "answer" || b.kind === "roll"),
        hint,
        zones: b && (b.kind === "answer" || b.kind === "roll" || b.kind === "call") ? zones * (b.kind === "call" ? 0.45 : 1) : 0,
        reduced: reducedMotion,
        keys: !isTouch() && run && run.duel.no <= 2 ? [
          "F",
          "J"
        ] : null
      });
    }
    function metronome() {
      metro?.stop();
      const P = 0.6, base = performance.now() / 1e3 + 0.35, phase = (p) => ((p - base) / P % 1 + 1) % 1;
      let k = 0;
      music.stop();
      audio.setPaused(sdkPaused);
      const timer = setInterval(() => {
        if (screens.current !== "calib") {
          metro?.stop();
          return;
        }
        audio.measure();
        const now = performance.now() / 1e3;
        if (base + k * P < now - 0.05) k = Math.ceil((now - base) / P);
        while (base + k * P < now + 0.15 + audio.latency) {
          if (audio.ready) drumHit(audio, audio.nodes.sfx, audio.ctxTime(base + k * P), k % 4 === 0 ? 0 : 1, "std", 0.8);
          k++;
        }
      }, 25);
      metro = {
        deviation: (p) => {
          const f = phase(p);
          return (f > 0.5 ? f - 1 : f) * P;
        },
        beat: () => phase(performance.now() / 1e3),
        stop() {
          clearInterval(timer);
          if (!metro) return;
          metro = null;
          music.start();
          music.resync();
          audio.setPaused(sdkPaused || state === "paused");
        }
      };
      return metro;
    }
    let sum = 0, count = 0, slow = 0;
    function measure(dt) {
      if (settings().quality !== "auto" || state !== "play") return;
      sum += dt;
      count++;
      if (count < 90) return;
      slow = sum / count > 0.024 ? slow + 1 : 0;
      sum = 0;
      count = 0;
      if (slow >= 2) {
        slow = 0;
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
      get mode() {
        return mode;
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
      get adBusy() {
        return adBusy;
      },
      get time() {
        return time;
      },
      get rival() {
        return rival;
      },
      LAYERS,
      colors: {
        CORAL,
        TURN
      },
      showTitle,
      play: (opt) => start("endless", opt),
      playDaily: () => start("daily"),
      playSchool: (id, tempo) => start("school", {
        id,
        tempo,
        passed: false
      }),
      quitSchool,
      restart: () => {
        if (state === "over") leaveOver(() => start(mode));
        else {
          if (mode === "school") school = {
            ...school,
            passed: false
          };
          start(mode, mode === "school" ? school : void 0);
        }
      },
      toMenu() {
        if (state === "over") leaveOver(showTitle);
        else if (mode === "school" && run) quitSchool();
        else showTitle();
      },
      acceptEncore,
      declineEncore,
      doubleCoins,
      metronome,
      applyCalib,
      resume,
      togglePause,
      advance,
      render,
      measure,
      hitch,
      hit,
      lift,
      active: () => state === "play" && !!run && !run.over && !run.done,
      layout() {
        renderer.resize();
      },
      sdkPause() {
        sdkPaused = true;
        if (state === "play") togglePause();
        else if (clock.running) clock.pause();
        audio.setPaused(true);
      },
      sdkResume() {
        sdkPaused = false;
        audio.setPaused(state === "paused" && !metro);
        if (state !== "paused" && !clock.running) {
          clock.resume();
          music.resync();
        }
      },
      setAutopilot(v, kind = "good") {
        autopilot = !!v;
        botKind = kind;
        bot = autopilot && run ? createBot(kind, run.seed) : null;
        return autopilot;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BONKBEAT/src/main.js
  async function boot() {
    const app = document.getElementById("app"), canvas = document.getElementById("world");
    const platform = await createPlatform();
    // TODO SDK: Spiel bereit (1/2): firstFrameReady – erstes Bild mit Ladebildschirm ist sichtbar
    platform.firstFrameReady();
    const store = createSaveStore(platform);
    const fontsReady = document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load("40px 'Lilita One'"), document.fonts.load("20px 'Fredoka'")]), new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();
    await store.load();
    const settings = store.data.settings;
    const streak = checkStreak(store.data);
    if (ensureMissions(store.data) || streak) store.save();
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
    const clock = createClock();
    const audio = createAudioEngine();
    // TODO SDK: Ton: YouTube-Stummschaltung beachten (isAudioEnabled)
    audio.setPlatformEnabled(platform.isAudioEnabled());
    // TODO SDK: Ton: auf YouTube-Stummschaltung reagieren (onAudioEnabledChange)
    platform.onAudioEnabledChange((v) => audio.setPlatformEnabled(v));
    audio.setVolumes(settings.music, settings.sfx);
    audio.start();
    const music = createMusic(audio, clock), sfx = createSfx(audio);
    music.start();
    let renderer;
    try {
      renderer = createRenderer(canvas);
    } catch {
      app.querySelector(".screens").innerHTML = `<section class="screen message"><div class="sheet narrow"><p>${t("nocanvas")}</p></div></section>`;
      // TODO SDK: Spiel bereit (2/2): gameReady – erst wenn das Menü bedienbar ist
      platform.gameReady();
      return;
    }
    if (settings.quality !== "auto") renderer.setQuality(settings.quality);
    const dress = () => {
      const look = lookOf(store.data.cosmetics);
      renderer.setLook(look);
      sfx.setKit(look.drum);
    };
    dress();
    let game = null, input = null;
    const screens = createScreens(app, {
      onClick: () => {
        audio.unlock();
        sfx.click();
      },
      onPlay: () => game.play(),
      onDaily: () => game.playDaily(),
      onSchool: (id, tempo) => game.playSchool(id, tempo),
      onEncore: (yes) => yes ? game.acceptEncore() : game.declineEncore(),
      onDouble: () => game.doubleCoins(),
      onAgain: () => game.restart(),
      onResume: () => game.resume(),
      onRestart: () => game.restart(),
      onMenu: () => game.toMenu(),
      onRecord: () => sfx.record(),
      getSettings: () => ({ ...store.data.settings }),
      onSetting: (key, value) => {
        store.data.settings[key] = value;
        if (key === "music" || key === "sfx") audio.setVolumes(store.data.settings.music, store.data.settings.sfx);
        if (key === "quality") renderer.setQuality(value === "auto" ? "high" : value);
        if (key === "lang") setLanguage(resolveLanguage(value, platformLang));
        if (key === "calib" || key === "calibAuto") game.applyCalib();
        if (key === "debug") toggleDebug(value);
        if (key === "haptics" && value) {
          try {
            navigator.vibrate?.(40);
          } catch {
          }
        }
        store.save();
      },
      metronome: () => game.metronome(),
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
        if (!buy(store.data, id)) return false;
        checkAchievements(store.data);
        dress();
        sfx.record();
        store.save();
        return true;
      },
      onEquip: (id) => {
        if (equip(store.data.cosmetics, id)) {
          dress();
          store.save();
        }
      },
      onTry: (id) => {
        if (BY_ID[id].slot === "drum") {
          sfx.setKit(BY_ID[id].key);
          sfx.drum(0);
          setTimeout(() => {
            sfx.drum(1);
            dress();
          }, 190);
        }
      },
      // hear the drum
      onOpenChest: (after) => {
        const res = openChest(store.data);
        if (!res) return;
        sfx.ko();
        store.save();
        screens.chest(res, after);
      },
      canVibrate: () => typeof navigator !== "undefined" && typeof navigator.vibrate === "function",
      debugAvailable: () => !platform.isPlayables && platform.name !== "standalone"
    });
    const hud = createHud(app, { onPause: () => game.togglePause() });
    const particles = createParticles();
    const params = new URLSearchParams(location.search);
    game = createGame({
      platform,
      store,
      clock,
      audio,
      music,
      sfx,
      renderer,
      particles,
      screens,
      hud,
      isTouch,
      reducedMotion,
      input: () => input,
      autopilot: !platform.isPlayables && params.get("autopilot") === "1"
    });
    input = createInput(app, {
      onAnyPress: () => audio.unlock(),
      active: () => game.active(),
      brightSide: () => store.data.settings.swap ? 0 : 1,
      oneDrum: () => store.data.settings.oneDrum || game.run && game.run.duel.pads === 1,
      onHit: (side, p) => game.hit(side, p),
      onRelease: (side, p) => game.lift(side, p),
      onPause: () => {
        if (screens.current && screens.current !== "pause") {
          screens.back();
          return;
        }
        game.togglePause();
      },
      onEnter: () => {
        const b = screens.primary();
        if (b && document.activeElement?.tagName !== "BUTTON") {
          b.click();
          return true;
        }
        return false;
      },
      onRestart: () => {
        if (screens.current === "pause" || screens.current === "over") game.restart();
      }
    });
    const resize = () => {
      game.layout();
    };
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
    if (streak && store.data.tutorial.done) setTimeout(() => hud.toast(t("streak.toast", { d: streak.day, n: streak.coins })), 900);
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
      const gap = last ? (now - last) / 1e3 : 1 / 60, dt = Math.min(0.05, gap);
      last = now;
      if (debugApi && debugApi.freeze) {
        game.render(0);
        return;
      }
      if (gap > 0.25) game.hitch(gap - dt);
      game.advance(dt);
      game.render(dt);
      game.measure(gap);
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
      window.__bonkbeat = debugApi = {
        game,
        platform,
        store,
        renderer,
        audio,
        music,
        sfx,
        clock,
        particles,
        screens,
        hud,
        dress,
        get freeze() {
          return clock.manual;
        },
        set freeze(v) {
          clock.setManual(!!v);
        },
        advance: (n = 1, dt = 1 / 60) => {
          for (let i = 0; i < n; i++) {
            clock.add(dt);
            game.advance(dt);
          }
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
