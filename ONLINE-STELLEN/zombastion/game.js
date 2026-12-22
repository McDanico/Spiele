// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/core/data.js
  var ZTYPES = {
    walker: {
      hp: 22,
      speed: 24,
      dmg: 4,
      rate: 1.5,
      coins: 3,
      r: 14.4,
      h: 54,
      head: 10.8,
      cost: 1,
      score: 10
    },
    runner: {
      hp: 12,
      speed: 70,
      dmg: 3,
      rate: 1,
      coins: 3,
      r: 12,
      h: 46.8,
      head: 8.6,
      cost: 0.9,
      score: 15
    },
    brute: {
      hp: 130,
      speed: 15,
      dmg: 15,
      rate: 2.2,
      coins: 13,
      r: 25.2,
      h: 78,
      head: 14.4,
      cost: 6,
      score: 60
    },
    shield: {
      hp: 36,
      shield: 50,
      speed: 20,
      dmg: 5,
      rate: 1.5,
      coins: 7,
      r: 15.6,
      h: 56.4,
      head: 11.3,
      cost: 3,
      score: 30
    },
    boss: {
      hp: 300,
      speed: 11,
      dmg: 30,
      rate: 2.5,
      coins: 60,
      r: 38.4,
      h: 115.2,
      head: 21.6,
      cost: 0,
      score: 400
    }
  };
  var BOSS = {
    coins: (n) => 50 + 18 * n
  };
  var FIRST_NIGHT = {
    walker: 1,
    runner: 2,
    brute: 4,
    shield: 7,
    boss: 5
  };
  var CURVE = {
    // hit points: anchor points fitted from bot results (tools/fit.js), straight lines
    // in between, and beyond the last anchor it keeps growing without a cap
    hp: (n) => lerpAnchors(HP_ANCHORS, n, 0.5),
    speed: (n) => 1 + 0.22 * (1 - Math.exp(-(n - 1) / 10)),
    dmg: (n) => 1 + 0.06 * (n - 1),
    budget: (n) => 12 + 7.2 * (n - 1) + 0.11 * (n - 1) ** 2,
    spawnTime: (n) => Math.min(115, 46 + 3 * (n - 1)),
    maxCount: (n) => Math.round(16 + 0.85 * Math.min(115, 46 + 3 * (n - 1))),
    morningBonus: (n) => 12 + 6 * n
  };
  var HP_ANCHORS = [
    [
      1,
      1
    ],
    [
      2,
      3
    ],
    [
      3,
      3.6
    ],
    [
      4,
      5.2
    ],
    [
      5,
      7
    ],
    [
      6,
      8.9
    ],
    [
      7,
      9.7
    ],
    [
      8,
      10.3
    ],
    [
      9,
      10.7
    ],
    [
      10,
      11.2
    ],
    [
      11,
      13.5
    ],
    [
      14,
      18
    ],
    [
      20,
      23.5
    ],
    [
      22,
      27.5
    ],
    [
      26,
      31.5
    ],
    [
      30,
      34.5
    ],
    [
      34,
      36.5
    ]
  ];
  function lerpAnchors(pts, n, slopeAfter) {
    if (n <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1] = pts[i];
      if (n <= x1) {
        const [x0, y0] = pts[i - 1];
        return y0 + (y1 - y0) * (n - x0) / (x1 - x0);
      }
    }
    const [xl, yl] = pts[pts.length - 1];
    return yl + slopeAfter * (n - xl);
  }
  var MAX_ALIVE = 60;
  var ERAS = [
    "wood",
    "stone",
    "steel"
  ];
  var ERA_UNLOCK = [
    0,
    10,
    20
  ];
  var ERA_PRICE = [
    0,
    300,
    900
  ];
  var TOWERS = {
    shooter: [
      {
        cost: [
          25,
          35,
          50,
          70
        ],
        crew: [
          1,
          2,
          3,
          4
        ],
        dmg: [
          7,
          6.6,
          6.3,
          6
        ],
        rate: 1,
        range: [
          180,
          186,
          192,
          198
        ]
      },
      {
        cost: [
          70,
          60,
          80,
          105,
          140,
          180
        ],
        crew: [
          1,
          2,
          3,
          4,
          5,
          6
        ],
        dmg: [
          9.5,
          9.2,
          8.9,
          8.6,
          8.6,
          8.6
        ],
        rate: 1.1,
        range: [
          200,
          204,
          208,
          212,
          216,
          220
        ]
      },
      // steel: machine gun nests, many fast and weak shots
      {
        cost: [
          170,
          150,
          190,
          240,
          300,
          370
        ],
        crew: [
          1,
          2,
          3,
          4,
          5,
          6
        ],
        dmg: [
          4.2,
          4.1,
          4,
          3.9,
          3.9,
          3.9
        ],
        rate: 3.6,
        range: [
          210,
          214,
          218,
          222,
          226,
          230
        ]
      }
    ],
    thrower: [
      {
        cost: [
          40,
          50,
          70,
          95
        ],
        crew: [
          1,
          2,
          3,
          4
        ],
        dmg: [
          14,
          12.5,
          12,
          11.5
        ],
        rate: 0.42,
        range: [
          200,
          206,
          212,
          218
        ],
        radius: 40
      },
      {
        cost: [
          90,
          80,
          105,
          140,
          185,
          240
        ],
        crew: [
          1,
          2,
          3,
          4,
          5,
          6
        ],
        dmg: [
          22,
          21,
          20,
          19.5,
          19.5,
          19.5
        ],
        rate: 0.42,
        range: [
          220,
          224,
          228,
          232,
          236,
          240
        ],
        radius: 50
      },
      // steel: mortars, slow and heavy
      {
        cost: [
          200,
          170,
          220,
          280,
          350,
          430
        ],
        crew: [
          1,
          2,
          3,
          4,
          5,
          6
        ],
        dmg: [
          40,
          38,
          37,
          36,
          36,
          36
        ],
        rate: 0.36,
        range: [
          240,
          244,
          248,
          252,
          256,
          260
        ],
        radius: 62
      }
    ]
  };
  var BIG_BONUS = 1.6;
  var TRAP = [
    {
      cost: [
        30,
        40,
        55,
        75
      ],
      dps: [
        7,
        10,
        14,
        18
      ],
      slow: 0.85,
      burn: 0
    },
    {
      cost: [
        80,
        70,
        90,
        120,
        160,
        210
      ],
      dps: [
        11,
        15,
        20,
        25,
        31,
        38
      ],
      slow: 0.55,
      burn: 3
    },
    {
      cost: [
        160,
        140,
        180,
        230,
        290,
        360
      ],
      dps: [
        26,
        33,
        41,
        50,
        60,
        72
      ],
      slow: 0.75,
      burn: 0,
      mines: true
    }
  ];
  var GATE_HP = {
    base: 100,
    perLevel: 0.5,
    eraMul: [
      1,
      1.5,
      2.1
    ]
  };
  var GATE_COST = [
    0,
    35,
    55,
    85,
    120,
    165,
    220,
    280
  ];
  var GUARDS = {
    count: [
      0,
      1,
      2,
      2,
      3,
      3,
      3,
      3,
      3
    ],
    power: (lvl) => 1 + 0.2 * Math.max(0, lvl - 1),
    hp: 60,
    dps: 6,
    respawn: 7,
    eraMul: [
      1,
      1.5,
      2.2
    ],
    cost: [
      40,
      55,
      80,
      110,
      150,
      200,
      260,
      330
    ]
  };
  var HERO_STATS = {
    dmg: [
      12,
      20,
      30
    ],
    perLevel: 0.25,
    head: 2.5,
    cooldown: 0.45,
    cost: [
      0,
      40,
      70,
      110,
      160,
      220,
      290,
      370,
      460,
      560
    ]
  };
  var SPECIAL = {
    need: (lvl) => Math.max(8, 13 - Math.floor(lvl / 2)),
    // wood: a volley of fire arrows, stone: a fire pot
    volley: {
      arrows: 6,
      radius: 34,
      spread: 62,
      dmg: 16,
      burn: 4,
      burnT: 3
    },
    pot: {
      radius: 88,
      dmg: 70,
      burn: 6,
      burnT: 4
    },
    shards: {
      radius: 105,
      dmg: 150
    },
    perLevel: 0.2
  };
  var TUTORIAL = {
    plot: 3,
    afterKills: 3,
    guardNight: 2,
    trapNight: 3,
    trap: 1,
    trapPrice: 15
  };
  var SCORE = {
    head: 5,
    combo: 4,
    gate: 300
  };
  var DAILY = {
    nightFrom: 6,
    nightSpan: 12,
    startCoins: 60
  };
  var RIVALS = [
    {
      id: "pebble",
      skill: "casual",
      coins: 30
    },
    {
      id: "mortar",
      skill: "weak",
      coins: 60
    },
    {
      id: "rust",
      skill: "standard",
      coins: 100
    }
  ];
  var ENDLESS = {
    castleNight: 6,
    startCoins: 60,
    breakTime: 20,
    nightAt: (k) => 3 + k + Math.floor(k * k / 24)
  };
  var ADS = {
    every: 3,
    firstNight: 4,
    firstSeconds: 120,
    repairGate: 0.5
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/core/layout.js
  var W = 540;
  var DT = 1 / 60;
  var WALL = {
    far: 792,
    near: 834,
    h: 34
  };
  var GATE = {
    x: 270,
    y: 784,
    w: 68,
    h: 30
  };
  var HERO = {
    x: 270,
    y: 818,
    z: 40
  };
  var AIM_BASE_Y = 770;
  var FIELD = {
    top: 16,
    bottom: 786,
    left: 10,
    right: 530
  };
  var LANE_POINTS = [
    [
      [
        96,
        -40
      ],
      [
        96,
        360
      ],
      [
        186,
        596
      ],
      [
        248,
        758
      ]
    ],
    [
      [
        270,
        -40
      ],
      [
        270,
        758
      ]
    ],
    [
      [
        444,
        -40
      ],
      [
        444,
        360
      ],
      [
        354,
        596
      ],
      [
        292,
        758
      ]
    ]
  ];
  var PLOTS = [
    {
      x: 183,
      y: 240
    },
    {
      x: 357,
      y: 240
    },
    {
      x: 196,
      y: 462
    },
    {
      x: 344,
      y: 462
    },
    {
      x: 104,
      y: 632
    },
    {
      x: 436,
      y: 632
    },
    {
      x: 158,
      y: 726
    },
    {
      x: 382,
      y: 726
    }
  ];
  var PLOT_R = 27;
  var TRAPS = [
    {
      lane: 0,
      x: 96,
      y: 290,
      w: 46,
      h: 54
    },
    {
      lane: 1,
      x: 270,
      y: 520,
      w: 46,
      h: 54
    },
    {
      lane: 2,
      x: 444,
      y: 290,
      w: 46,
      h: 54
    }
  ];
  var GUARD_SLOTS = [
    {
      x: 232,
      y: 740
    },
    {
      x: 270,
      y: 734
    },
    {
      x: 308,
      y: 740
    }
  ];
  var ENGAGE = 38;
  var CITY_SLOTS = [
    {
      x: 150,
      y: 892
    },
    {
      x: 392,
      y: 892
    },
    {
      x: 70,
      y: 872
    },
    {
      x: 470,
      y: 872
    },
    {
      x: 205,
      y: 935
    },
    {
      x: 335,
      y: 935
    },
    {
      x: 105,
      y: 940
    },
    {
      x: 435,
      y: 940
    },
    {
      x: 30,
      y: 930
    },
    {
      x: 510,
      y: 930
    },
    {
      x: 250,
      y: 885
    },
    {
      x: 290,
      y: 885
    }
  ];
  var KEEP = {
    x: 270,
    y: 905
  };
  function buildPath(pts) {
    const segs = [];
    let len = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const l = Math.hypot(x1 - x0, y1 - y0);
      segs.push({
        x0,
        y0,
        dx: (x1 - x0) / l,
        dy: (y1 - y0) / l,
        l,
        start: len
      });
      len += l;
    }
    return {
      segs,
      len,
      pts
    };
  }
  var LANES = LANE_POINTS.map(buildPath);
  function posAt(path, d, out = {}) {
    const segs = path.segs;
    let s = segs[segs.length - 1];
    if (d <= 0) s = segs[0];
    else for (const g of segs) if (d <= g.start + g.l) {
      s = g;
      break;
    }
    const k = Math.max(0, Math.min(s.l, d - s.start));
    out.x = s.x0 + s.dx * k;
    out.y = s.y0 + s.dy * k;
    out.dx = s.dx;
    out.dy = s.dy;
    return out;
  }
  function openLanes(night) {
    return night <= 1 ? [
      1
    ] : night === 2 ? [
      1,
      0
    ] : [
      1,
      0,
      2
    ];
  }
  function trapOpen(night, i) {
    return night >= 3 && openLanes(night).includes(TRAPS[i].lane);
  }
  function inTrap(trap, x, y) {
    return Math.abs(x - trap.x) <= trap.w / 2 && Math.abs(y - trap.y) <= trap.h / 2;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/core/castle.js
  function defaultCastle() {
    return {
      era: 0,
      plots: PLOTS.map(() => null),
      traps: TRAPS.map(() => 0),
      gate: 1,
      guards: 0,
      hero: 1,
      city: 0
    };
  }
  function sanitizeCastle(c) {
    const d = defaultCastle();
    if (!c || typeof c !== "object") return d;
    const int = (v, lo, hi, def) => Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.floor(v))) : def;
    const out = {
      ...c
    };
    out.era = int(c.era, 0, ERAS.length - 1, 0);
    const tiers = out.era;
    out.plots = PLOTS.map((_, i) => {
      const p = Array.isArray(c.plots) ? c.plots[i] : null;
      if (!p || !TOWERS[p.kind]) return null;
      return {
        ...p,
        kind: p.kind,
        lvl: int(p.lvl, 1, TOWERS[p.kind][tiers].dmg.length, 1)
      };
    });
    out.traps = TRAPS.map((_, i) => int(Array.isArray(c.traps) ? c.traps[i] : 0, 0, TRAP[tiers].dps.length, 0));
    out.gate = int(c.gate, 1, GATE_COST.length, 1);
    out.guards = int(c.guards, 0, GUARDS.cost.length, 0);
    out.hero = int(c.hero, 1, HERO_STATS.cost.length, 1);
    out.city = int(c.city, 0, 999, 0);
    return out;
  }
  function towerStats(castle, plot) {
    const tier = TOWERS[plot.kind][castle.era];
    const i = Math.min(plot.lvl, tier.dmg.length) - 1;
    return {
      kind: plot.kind,
      dmg: tier.dmg[i],
      crew: tier.crew[i],
      rate: tier.rate,
      range: tier.range[i],
      radius: tier.radius || 0,
      lvl: plot.lvl,
      maxLvl: tier.dmg.length
    };
  }
  function trapStats(castle, lvl) {
    const tier = TRAP[castle.era];
    const i = Math.min(lvl, tier.dps.length) - 1;
    return {
      dps: tier.dps[i],
      slow: tier.slow,
      burn: tier.burn,
      lvl,
      maxLvl: tier.dps.length
    };
  }
  function gateMax(castle) {
    return Math.round(GATE_HP.base * (1 + GATE_HP.perLevel * (castle.gate - 1)) * GATE_HP.eraMul[castle.era]);
  }
  function guardStats(castle) {
    const lvl = castle.guards;
    const p = GUARDS.power(lvl) * GUARDS.eraMul[castle.era];
    return {
      count: GUARDS.count[Math.min(lvl, GUARDS.count.length - 1)],
      hp: GUARDS.hp * p,
      dps: GUARDS.dps * p,
      respawn: GUARDS.respawn
    };
  }
  function heroStats(castle) {
    const lvl = castle.hero;
    return {
      dmg: HERO_STATS.dmg[castle.era] * (1 + HERO_STATS.perLevel * (lvl - 1)),
      head: HERO_STATS.head,
      cooldown: HERO_STATS.cooldown,
      need: SPECIAL.need(lvl),
      specialMul: 1 + SPECIAL.perLevel * (lvl - 1)
    };
  }
  function price(castle, buy, ctx = {}) {
    const era = castle.era;
    switch (buy.what) {
      case "plot": {
        const p = castle.plots[buy.i];
        if (!p) {
          if (!TOWERS[buy.kind]) return null;
          if (ctx.tutorialPrice != null && buy.kind === "shooter") return ctx.tutorialPrice;
          return TOWERS[buy.kind][era].cost[0];
        }
        const c = TOWERS[p.kind][era].cost;
        return p.lvl < c.length ? c[p.lvl] : null;
      }
      case "trap": {
        if (ctx.night != null && !trapOpen(ctx.night, buy.i)) return null;
        const c = TRAP[era].cost, lvl = castle.traps[buy.i];
        if (lvl === 0 && ctx.trapPrice != null) return ctx.trapPrice;
        return lvl < c.length ? c[lvl] : null;
      }
      case "gate":
        return castle.gate < GATE_COST.length ? GATE_COST[castle.gate] : null;
      case "guards":
        return castle.guards < GUARDS.cost.length ? GUARDS.cost[castle.guards] : null;
      case "hero":
        return castle.hero < HERO_STATS.cost.length ? HERO_STATS.cost[castle.hero] : null;
      case "era": {
        const next = era + 1;
        if (next >= ERAS.length) return null;
        if ((ctx.best ?? 0) < ERA_UNLOCK[next]) return null;
        return ERA_PRICE[next];
      }
      default:
        return null;
    }
  }
  function purchase(castle, bank, buy, ctx = {}) {
    const cost = price(castle, buy, ctx);
    if (cost == null || bank.coins < cost) return null;
    bank.coins -= cost;
    switch (buy.what) {
      case "plot":
        if (!castle.plots[buy.i]) castle.plots[buy.i] = {
          kind: buy.kind,
          lvl: 1
        };
        else castle.plots[buy.i].lvl++;
        break;
      case "trap":
        castle.traps[buy.i]++;
        break;
      case "gate":
        castle.gate++;
        break;
      case "guards":
        castle.guards++;
        break;
      case "hero":
        castle.hero++;
        break;
      case "era":
        advanceEra(castle);
        break;
    }
    return cost;
  }
  function advanceEra(castle) {
    castle.era = Math.min(ERAS.length - 1, castle.era + 1);
    castle.plots = castle.plots.map((p) => p ? {
      ...p,
      lvl: Math.min(p.lvl, TOWERS[p.kind][castle.era].dmg.length)
    } : null);
    castle.traps = castle.traps.map((l) => Math.min(l, TRAP[castle.era].dps.length));
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/meta/cosmetics.js
  var item = (id, slot, rarity, data = {}) => ({
    id,
    slot,
    rarity,
    ...data
  });
  var NATIONS = {
    de: [
      "h",
      "#000000",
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
      "#d52b1e",
      "#ffffff",
      "#d52b1e"
    ],
    fr: [
      "v",
      "#0055a4",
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
      "#aa151b",
      "#f1bf00",
      "#aa151b"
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
      "#000000",
      "#fdda24",
      "#ef3340"
    ],
    ie: [
      "v",
      "#169b62",
      "#ffffff",
      "#ff883e"
    ],
    se: [
      "h",
      "#006aa7",
      "#fecc00",
      "#006aa7"
    ]
  };
  var OUTFITS = [
    item("o_std", "outfit", "common", {
      colors: null
    }),
    item("o_sky", "outfit", "common", {
      colors: [
        "#3a8ee0",
        "#2563a8"
      ]
    }),
    item("o_plum", "outfit", "common", {
      colors: [
        "#8a4ac2",
        "#5e2a8e"
      ]
    }),
    item("o_forest", "outfit", "rare", {
      colors: [
        "#2f7d4a",
        "#1d5231"
      ]
    }),
    item("o_night", "outfit", "rare", {
      colors: [
        "#2a2f5a",
        "#151832"
      ]
    }),
    item("o_rose", "outfit", "rare", {
      colors: [
        "#ff6fae",
        "#c23a78"
      ]
    }),
    item("o_ember", "outfit", "epic", {
      colors: [
        "#ff7a1f",
        "#b8420a"
      ]
    }),
    item("o_frost", "outfit", "epic", {
      colors: [
        "#bdefff",
        "#6aa8c8"
      ]
    }),
    item("o_gold", "outfit", "legendary", {
      colors: [
        "#ffd84a",
        "#c28a10"
      ]
    }),
    ...Object.entries(NATIONS).map(([code2, flag]) => item("o_flag_" + code2, "outfit", "rare", {
      flag,
      code: code2
    }))
  ];
  var BANNERS = [
    item("b_std", "banner", "common", {
      color: null
    }),
    item("b_blue", "banner", "common", {
      color: "#3a6ee0"
    }),
    item("b_purple", "banner", "common", {
      color: "#8a3ad0"
    }),
    item("b_green", "banner", "rare", {
      color: "#2fae5a"
    }),
    item("b_black", "banner", "rare", {
      color: "#1c1c24"
    }),
    item("b_pink", "banner", "epic", {
      color: "#ff4fb0"
    }),
    item("b_gold", "banner", "legendary", {
      color: "#ffd23f"
    })
  ];
  var TRAILS = [
    item("t_std", "trail", "common", {
      color: null
    }),
    item("t_cyan", "trail", "common", {
      color: "#39f3ff"
    }),
    item("t_green", "trail", "common", {
      color: "#7dff6a"
    }),
    item("t_pink", "trail", "rare", {
      color: "#ff5fd8"
    }),
    item("t_violet", "trail", "rare", {
      color: "#a87dff"
    }),
    item("t_white", "trail", "epic", {
      color: "#ffffff"
    }),
    item("t_rainbow", "trail", "legendary", {
      color: "rainbow"
    })
  ];
  var ITEMS = [
    ...OUTFITS,
    ...BANNERS,
    ...TRAILS
  ];
  var BY_ID = Object.fromEntries(ITEMS.map((i) => [
    i.id,
    i
  ]));
  var SLOTS = [
    "outfit",
    "banner",
    "trail"
  ];
  var DEFAULTS = {
    outfit: "o_std",
    banner: "b_std",
    trail: "t_std"
  };
  var LEVEL_UNLOCKS = [
    "t_cyan",
    "o_sky",
    "b_blue",
    "o_flag_de",
    "t_green",
    "o_plum",
    "b_purple",
    "o_flag_at",
    "o_flag_ch",
    "t_pink",
    "o_forest",
    "b_green",
    "o_flag_fr",
    "o_flag_it",
    "o_night",
    "t_violet",
    "b_black",
    "o_flag_es",
    "o_rose",
    "o_flag_nl",
    "o_flag_pl",
    "o_flag_ua",
    "o_ember",
    "b_pink",
    "t_white",
    "o_flag_be",
    "o_flag_ie",
    "o_flag_se",
    "o_frost",
    "o_gold",
    "b_gold",
    "t_rainbow"
  ];
  function defaultCosmetics() {
    return {
      owned: Object.values(DEFAULTS),
      equipped: {
        ...DEFAULTS
      }
    };
  }
  function ensureCosmetics(c) {
    if (!Array.isArray(c.owned)) c.owned = [];
    c.owned = c.owned.filter((id) => BY_ID[id]);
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
  function unlockForLevel(level) {
    return LEVEL_UNLOCKS[level - 2] || null;
  }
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
  function randomUnowned(c, rnd = Math.random) {
    const left = ITEMS.filter((i) => !c.owned.includes(i.id));
    if (!left.length) return null;
    return left[Math.floor(rnd() * left.length)].id;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/meta/save.js
  var SAVE_VERSION = 4;
  var CONTROL_MODES = [
    "tap",
    "sling",
    "aimLeft",
    "aimRight"
  ];
  function defaultSave() {
    return {
      v: SAVE_VERSION,
      settings: {
        music: 0.7,
        sfx: 0.9,
        haptics: false,
        shake: true,
        controls: "tap",
        autoAim: false,
        lang: "auto",
        quality: "auto",
        debug: false
      },
      siege: {
        night: 1,
        best: 0,
        coins: 0,
        castle: defaultCastle()
      },
      tutorial: {
        aim: false,
        build: false,
        guard: false,
        trap: false,
        era: false,
        special: false,
        seen: {}
      },
      stats: {
        nights: 0,
        losses: 0,
        kills: 0,
        heads: 0,
        shots: 0,
        hits: 0,
        bosses: 0,
        specials: 0,
        bestCombo: 0,
        playTime: 0,
        builds: 0,
        bossFlawless: 0
      },
      counters: {
        nights: 0,
        sinceAd: 0
      },
      // since v3: rewards (phase 2)
      profile: {
        xp: 0
      },
      cosmetics: defaultCosmetics(),
      missions: {
        date: "",
        list: []
      },
      streak: {
        count: 0,
        best: 0,
        last: ""
      },
      medals: {},
      achievements: {},
      chest: {
        pending: 0,
        opened: 0
      },
      seen: {
        wardrobe: false,
        tasks: false,
        trophies: false,
        modes: false
      },
      // since v4: modes (phase 3), records only on this device / in this save
      records: {
        daily: {
          day: "",
          best: 0,
          attempts: 0,
          rivals: {},
          beaten: {}
        },
        dailyBest: 0,
        dailyDays: 0,
        endless: 0
      }
    };
  }
  var isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  var MIGRATIONS = {
    // v3 → v4 (phase 3): records of the new modes start empty, nothing to convert.
    3: (data) => data,
    // v1 → v2 (02.12.2026): tapping becomes the default control; the old "anywhere"
    // (pull and release anywhere) is now called "sling" and stays available.
    // v2 → v3 (phase 2): rewards arrive. Nights already survived count as bronze medals
    // and bring a little XP, so nobody starts at zero.
    2: (data) => {
      const best = Math.max(0, Math.floor(Number(data?.siege?.best) || 0));
      data.medals = {};
      for (let n = 1; n <= best; n++) data.medals[n] = 1;
      data.profile = {
        xp: best * 40
      };
      return data;
    },
    1: (data) => {
      if (isObject(data.settings) && data.settings.controls === "anywhere") data.settings.controls = "tap";
      return data;
    }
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
    const s = out.siege;
    s.best = Math.max(0, Math.floor(s.best));
    s.night = Math.max(1, Math.min(s.best + 1, Math.floor(s.night)));
    s.coins = Math.max(0, Math.floor(s.coins));
    s.castle = sanitizeCastle(s.castle);
    if (!CONTROL_MODES.includes(out.settings.controls)) out.settings.controls = "tap";
    for (const k of [
      "music",
      "sfx"
    ]) out.settings[k] = Math.max(0, Math.min(1, out.settings[k]));
    if (!isObject(out.tutorial.seen)) out.tutorial.seen = {};
    ensureCosmetics(out.cosmetics);
    for (const k of [
      "medals",
      "achievements"
    ]) if (!isObject(out[k])) out[k] = {};
    if (!Array.isArray(out.missions.list)) out.missions.list = [];
    out.profile.xp = Math.max(0, Math.floor(out.profile.xp));
    out.chest.pending = Math.max(0, Math.floor(out.chest.pending));
    return out;
  }
  function serialize(data) {
    const str = JSON.stringify(data);
    if (typeof str.isWellFormed === "function" && !str.isWellFormed()) throw new Error("save not well-formed");
    return str;
  }
  function addNightStats(save, stats) {
    const st = save.stats;
    st.kills += stats.kills;
    st.heads += stats.heads;
    st.shots += stats.shots;
    st.hits += stats.hits;
    st.specials += stats.specials || 0;
    st.bestCombo = Math.max(st.bestCombo, stats.bestCombo || 0);
    st.playTime += stats.time || 0;
  }
  function recordDaily(save, day, score, rivals) {
    const rec = save.records;
    if (rec.daily.day !== day) rec.daily = {
      day,
      best: 0,
      attempts: 0,
      rivals: {},
      beaten: {}
    };
    const d = rec.daily;
    if (d.attempts === 0) rec.dailyDays++;
    d.rivals = {
      ...rivals
    };
    d.attempts++;
    const newBest = score > d.best;
    if (newBest) d.best = score;
    rec.dailyBest = Math.max(rec.dailyBest, score);
    const beaten = Object.keys(rivals).filter((id) => score > rivals[id] && !d.beaten[id]);
    for (const id of beaten) d.beaten[id] = true;
    return {
      newBest,
      best: d.best,
      attempts: d.attempts,
      beaten
    };
  }
  function recordEndless(save, survived) {
    const newBest = survived > save.records.endless;
    if (newBest) save.records.endless = survived;
    return {
      newBest,
      best: save.records.endless
    };
  }
  function recordNight(save, night, won, stats) {
    const st = save.stats;
    addNightStats(save, stats);
    let newBest = false;
    if (won) {
      st.nights++;
      save.counters.nights++;
      save.counters.sinceAd++;
      if (night % 5 === 0) st.bosses++;
      if (night > save.siege.best) {
        save.siege.best = night;
        newBest = true;
      }
      save.siege.night = Math.max(save.siege.night, night + 1);
    } else {
      st.losses++;
    }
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/i18n/de.js
  var de_default = {
    "title.play": "SPIELEN",
    "title.night": "Nacht {n}",
    "title.best": "H\xF6chste Nacht: {n}",
    "title.first": "Halte das Tor bis zum Morgen!",
    "title.keys": "Klicken oder gedr\xFCckt halten = schie\xDFen \xB7 Rechtsklick oder Leertaste = Spezialschuss \xB7 Esc = Pause",
    "title.portrait": "Hochkant spielt es sich am besten",
    "title.era.0": "Holzpalisade",
    "title.era.1": "Steinburg",
    "title.era.2": "Stahlfestung",
    "hud.night": "NACHT {n}",
    "hud.day": "BAU-TAG",
    "banner.night": "NACHT {n}",
    "banner.wave": "WELLE {n}",
    "banner.last": "LETZTE WELLE!",
    "banner.boss": "DER BOSS KOMMT!",
    "banner.lane": "NEUER WEG!",
    "banner.era.1": "STEINBURG!",
    "banner.era.2": "STAHLFESTUNG!",
    "banner.sunrise": "SONNENAUFGANG!",
    "banner.guard": "TORWACHE!",
    "pop.head": "KOPF!",
    "pop.block": "KLONK!",
    "pop.combo": "{n}\xD7 SERIE",
    "pop.break": "T\xDCR KAPUTT!",
    "type.walker": "SCHLURFER",
    "type.runner": "RENNER",
    "type.brute": "BROCKEN",
    "type.shield": "SCHILDTR\xC4GER",
    "type.boss": "BOSS",
    "type.guard": "TORWACHE",
    "type.trap": "FALLE",
    "tut.drag": "ZIEHEN",
    "tut.tap": "TIPPEN",
    "tut.special": "SPEZIAL!",
    "b.shooter.0": "Bogensch\xFCtze",
    "b.shooter.1": "Armbrust",
    "b.shooter.2": "MG-Stand",
    "b.thrower.0": "Speerwerfer",
    "b.thrower.1": "Kanone",
    "b.thrower.2": "M\xF6rser",
    "b.trap.0": "Stachelgrube",
    "b.trap.1": "Pechrinne",
    "b.trap.2": "Minen",
    "b.upgrade": "Verbessern",
    "b.max": "MAX",
    "b.gate": "Tor",
    "b.guards": "Torwache",
    "b.hero": "W\xE4chter",
    "b.level": "Stufe {n}",
    "b.era": "Steinburg",
    "day.start": "NACHT {n} STARTEN",
    "day.era.1": "STEINBURG BAUEN",
    "day.era.2": "STAHLFESTUNG BAUEN",
    "day.eraLocked.1": "Steinburg ab Nacht {n}",
    "day.eraLocked.2": "Stahlfestung ab Nacht {n}",
    "day.hint": "Tippe auf Baupl\xE4tze, das Tor oder die Fallen",
    "morning.title": "GESCHAFFT!",
    "morning.survived": "Nacht {n} \xFCberstanden",
    "morning.loot": "Beute",
    "morning.bonus": "Morgenbonus",
    "morning.gate": "Tor",
    "morning.kills": "Zombies",
    "morning.heads": "Kopftreffer",
    "morning.next": "ZUM BAU-TAG",
    "morning.record": "NEUER REKORD!",
    "over.title": "DAS TOR F\xC4LLT!",
    "over.night": "Nacht {n}",
    "over.again": "NOCHMAL",
    "over.day": "Erst bauen",
    "over.menu": "Men\xFC",
    "over.kept": "M\xFCnzen und Bauten bleiben dir",
    "tip.brute": "Brocken haben das Tor eingeschlagen. Werfer treffen Brocken besonders hart.",
    "tip.shield": "Schildtr\xE4ger am Tor. Pfeile prallen an der T\xFCr ab, Fallen und Werfer helfen.",
    "tip.runner": "Renner sind durchgekommen. Sch\xFCtzen nahe am Tor fangen sie ab.",
    "tip.boss": "Der Boss war zu stark. Heb dir den Spezialschuss f\xFCr ihn auf!",
    "tip.towers": "Bau mehr Verteidiger auf die Baupl\xE4tze.",
    "tip.many": "Zu viele am Tor. Verbessere das Tor und die Torwache.",
    "tip.era": "Bau das n\xE4chste Zeitalter (Steinburg oder Stahlfestung), es macht alles st\xE4rker.",
    "pause.title": "PAUSE",
    "pause.resume": "WEITER",
    "pause.restart": "Nacht neu starten",
    "pause.settings": "Einstellungen",
    "pause.menu": "Men\xFC",
    "set.title": "EINSTELLUNGEN",
    "set.music": "Musik",
    "set.sfx": "Effekte",
    "set.controls": "Steuerung",
    "set.ctl.tap": "Tippen",
    "set.ctl.sling": "Schleuder",
    "set.ctl.aimLeft": "Zielen links",
    "set.ctl.aimRight": "Zielen rechts",
    "set.autoAim": "Auto-Zielen",
    "set.autoAimNote": "Tippen neben die Zombies schie\xDFt auf den, der dem Tor am n\xE4chsten ist",
    "set.shake": "Wackeln",
    "set.haptics": "Vibration",
    "set.lang": "Sprache",
    "set.quality": "Grafik",
    "set.q.auto": "Auto",
    "set.q.high": "Hoch",
    "set.q.medium": "Mittel",
    "set.q.low": "Niedrig",
    "set.debug": "Testpanel",
    "set.back": "ZUR\xDCCK",
    "lang.auto": "Auto",
    on: "AN",
    off: "AUS",
    special: "Spezialschuss",
    pause: "Pause",
    coins: "M\xFCnzen",
    nocanvas: "Dein Ger\xE4t kann dieses Spiel leider nicht anzeigen.",
    // ---- phase 2: rewards
    "menu.wardrobe": "Garderobe",
    "menu.tasks": "Aufgaben",
    "menu.trophies": "Erfolge",
    "lvl": "Level {n}",
    "lvl.up": "LEVEL {n}!",
    "xp": "+{n} XP",
    "medal.0": "Keine Medaille",
    "medal.1": "Bronze",
    "medal.2": "Silber",
    "medal.3": "Gold",
    "medal.hint.1": "\xDCberstanden",
    "medal.hint.2": "Tor \xFCber der H\xE4lfte",
    "medal.hint.3": "Tor unbesch\xE4digt",
    "medals.count": "{g} Gold \xB7 {s} Silber \xB7 {b} Bronze",
    "chest.open": "KISTE \xD6FFNEN",
    "chest.title": "\xDCBERRASCHUNGSKISTE",
    "chest.got": "Darin",
    "chest.pending": "{n} Kiste(n) warten",
    "chest.boss": "Der Boss hat eine Kiste fallen lassen!",
    "new.skin": "Neu in der Garderobe",
    "streak.toast": "Tag {d} in Folge: +{n} M\xFCnzen",
    "streak.toast7": "Tag 7 in Folge: +{n} M\xFCnzen und eine Kiste!",
    "streak.title": "Serie",
    "streak.day": "Tag {d}",
    "tasks.title": "TAGESAUFGABEN",
    "tasks.done": "Erledigt!",
    "tasks.new": "Neue Aufgaben gibt es morgen",
    "task.runners": "{n} Renner besiegen",
    "task.heads": "{n} Kopftreffer landen",
    "task.kills": "{n} Zombies besiegen",
    "task.flawless": "Eine Nacht ohne Torschaden \xFCberstehen",
    "task.nights": "{n} N\xE4chte \xFCberstehen",
    "task.brutes": "{n} Brocken besiegen",
    "task.shields": "{n} Schildtr\xE4ger besiegen",
    "task.specials": "{n} Spezialsch\xFCsse abfeuern",
    "task.builds": "{n}-mal bauen oder verbessern",
    "task.combo": "Eine Serie von 10 Treffern",
    "trophies.title": "ERFOLGE",
    "ach.night5": "Nacht 5 \xFCberstanden",
    "ach.night10": "Nacht 10 \xFCberstanden",
    "ach.night20": "Nacht 20 \xFCberstanden",
    "ach.night30": "Nacht 30 \xFCberstanden",
    "ach.stone": "Steinburg gebaut",
    "ach.steel": "Stahlfestung gebaut",
    "ach.heads100": "100 Kopftreffer",
    "ach.heads1000": "1000 Kopftreffer",
    "ach.kills1000": "1000 Zombies besiegt",
    "ach.kills10000": "10 000 Zombies besiegt",
    "ach.bossFlawless": "Boss ohne Torschaden",
    "ach.gold10": "10 Goldmedaillen",
    "ach.crew6": "Turm mit 6 Mann",
    "ach.combo25": "Serie von 25 Treffern",
    "ach.streak7": "7 Tage in Folge gespielt",
    "ach.level10": "Level 10 erreicht",
    "ach.got": "Erfolg: {name}",
    "wardrobe.title": "GARDEROBE",
    "slot.outfit": "Outfit",
    "slot.banner": "Banner",
    "slot.trail": "Leuchtspur",
    "locked.level": "Level {n}",
    "locked.chest": "Kiste",
    "rarity.common": "Gew\xF6hnlich",
    "rarity.rare": "Selten",
    "rarity.epic": "Episch",
    "rarity.legendary": "Legend\xE4r",
    "back": "ZUR\xDCCK",
    "over.xp": "Erfahrung",
    "skin.o_std": "Wache",
    "skin.o_sky": "Himmel",
    "skin.o_plum": "Pflaume",
    "skin.o_forest": "Wald",
    "skin.o_night": "Nacht",
    "skin.o_rose": "Rose",
    "skin.o_ember": "Glut",
    "skin.o_frost": "Frost",
    "skin.o_gold": "Gold",
    "skin.b_std": "Wappen",
    "skin.b_blue": "Blau",
    "skin.b_purple": "Lila",
    "skin.b_green": "Gr\xFCn",
    "skin.b_black": "Schwarz",
    "skin.b_pink": "Pink",
    "skin.b_gold": "Gold",
    "skin.t_std": "Glut",
    "skin.t_cyan": "Cyan",
    "skin.t_green": "Gift",
    "skin.t_pink": "Pink",
    "skin.t_violet": "Violett",
    "skin.t_white": "Blitz",
    "skin.t_rainbow": "Regenbogen",
    // phase 3: modes
    "menu.modes": "Modi",
    "modes.title": "MODI",
    "mode.play": "LOS",
    "mode.locked": "ab Nacht 3",
    "mode.siege": "Belagerung",
    "mode.siege.d": "Deine Burg, Nacht f\xFCr Nacht.",
    "mode.daily": "Tagesnacht",
    "mode.daily.d": "Heute f\xFCr alle gleich: Burg, Startgeld, Zombies. Sammle Punkte und schlage drei Rivalen.",
    "mode.endless": "Endlos-Sturm",
    "mode.endless.d": "N\xE4chte am St\xFCck mit kurzen Bau-Pausen, bis das Tor f\xE4llt.",
    "mode.round": "Sturm {n}",
    "mode.break": "STURM {n} STARTEN \xB7 {s}",
    "rival.pebble": "Sir Kiesel",
    "rival.mortar": "Lady M\xF6rtel",
    "rival.rust": "Hauptmann Rost",
    "rival.you": "Du",
    "rival.passed": "{name} \xFCberholt!",
    "rival.prize": "+{n} Baugeld f\xFCr besiegte Rivalen",
    "daily.points": "{n} Punkte",
    "daily.best": "BESTWERT HEUTE!",
    "daily.today": "Heute: {n} Punkte",
    "daily.open": "Heute noch offen",
    "endless.over": "STURM VORBEI",
    "endless.result": "{n} N\xE4chte am St\xFCck",
    "endless.best": "Rekord: {n} N\xE4chte",
    "endless.result1": "1 Nacht \xFCberstanden",
    "endless.best1": "Rekord: 1 Nacht",
    // phase 4: ads
    "ad.badge": "Werbung",
    "ad.repair": "TOR REPARIEREN",
    "ad.repairText": "Mit halbem Tor weiterk\xE4mpfen?",
    "ad.no": "OHNE WERBUNG WEITER",
    "ad.repaired": "TOR REPARIERT!",
    "ad.double": "Beute \xD72",
    "ad.doubled": "+{n} dazu!"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/i18n/en.js
  var en_default = {
    "title.play": "PLAY",
    "title.night": "Night {n}",
    "title.best": "Best night: {n}",
    "title.first": "Hold the gate until sunrise!",
    "title.keys": "Click or hold = shoot \xB7 Right click or Space = special shot \xB7 Esc = pause",
    "title.portrait": "Plays best upright",
    "title.era.0": "Wooden palisade",
    "title.era.1": "Stone keep",
    "title.era.2": "Steel fortress",
    "hud.night": "NIGHT {n}",
    "hud.day": "BUILD DAY",
    "banner.night": "NIGHT {n}",
    "banner.wave": "WAVE {n}",
    "banner.last": "LAST WAVE!",
    "banner.boss": "THE BOSS IS COMING!",
    "banner.lane": "NEW PATH!",
    "banner.era.1": "STONE KEEP!",
    "banner.era.2": "STEEL FORTRESS!",
    "banner.sunrise": "SUNRISE!",
    "banner.guard": "GATE GUARD!",
    "pop.head": "HEADSHOT!",
    "pop.block": "CLANG!",
    "pop.combo": "{n}\xD7 STREAK",
    "pop.break": "DOOR BROKEN!",
    "type.walker": "SHAMBLER",
    "type.runner": "RUNNER",
    "type.brute": "BRUTE",
    "type.shield": "SHIELD",
    "type.boss": "BOSS",
    "type.guard": "GATE GUARD",
    "type.trap": "TRAP",
    "tut.drag": "PULL",
    "tut.tap": "TAP",
    "tut.special": "SPECIAL!",
    "b.shooter.0": "Archer",
    "b.shooter.1": "Crossbow",
    "b.shooter.2": "Machine gun",
    "b.thrower.0": "Spear thrower",
    "b.thrower.1": "Cannon",
    "b.thrower.2": "Mortar",
    "b.trap.0": "Spike pit",
    "b.trap.1": "Pitch trench",
    "b.trap.2": "Mines",
    "b.upgrade": "Upgrade",
    "b.max": "MAX",
    "b.gate": "Gate",
    "b.guards": "Gate guards",
    "b.hero": "Warden",
    "b.level": "Level {n}",
    "b.era": "Stone keep",
    "day.start": "START NIGHT {n}",
    "day.era.1": "BUILD STONE KEEP",
    "day.era.2": "BUILD STEEL FORTRESS",
    "day.eraLocked.1": "Stone keep from night {n}",
    "day.eraLocked.2": "Steel fortress from night {n}",
    "day.hint": "Tap building spots, the gate or the traps",
    "morning.title": "YOU HELD!",
    "morning.survived": "Night {n} survived",
    "morning.loot": "Loot",
    "morning.bonus": "Morning bonus",
    "morning.gate": "Gate",
    "morning.kills": "Zombies",
    "morning.heads": "Headshots",
    "morning.next": "TO THE BUILD DAY",
    "morning.record": "NEW RECORD!",
    "over.title": "THE GATE FELL!",
    "over.night": "Night {n}",
    "over.again": "AGAIN",
    "over.day": "Build first",
    "over.menu": "Menu",
    "over.kept": "You keep your coins and buildings",
    "tip.brute": "Brutes smashed the gate. Throwers hit brutes extra hard.",
    "tip.shield": "Shields at the gate. Arrows bounce off the door, traps and throwers help.",
    "tip.runner": "Runners got through. Shooters close to the gate catch them.",
    "tip.boss": "The boss was too strong. Save your special shot for it!",
    "tip.towers": "Build more defenders on the building spots.",
    "tip.many": "Too many at the gate. Upgrade the gate and the gate guards.",
    "tip.era": "Build the next era (stone keep or steel fortress), it makes everything stronger.",
    "pause.title": "PAUSED",
    "pause.resume": "RESUME",
    "pause.restart": "Restart night",
    "pause.settings": "Settings",
    "pause.menu": "Menu",
    "set.title": "SETTINGS",
    "set.music": "Music",
    "set.sfx": "Effects",
    "set.controls": "Controls",
    "set.ctl.tap": "Tap",
    "set.ctl.sling": "Slingshot",
    "set.ctl.aimLeft": "Aim left",
    "set.ctl.aimRight": "Aim right",
    "set.autoAim": "Auto-aim",
    "set.autoAimNote": "Tapping next to the zombies shoots the one closest to the gate",
    "set.shake": "Screen shake",
    "set.haptics": "Vibration",
    "set.lang": "Language",
    "set.quality": "Graphics",
    "set.q.auto": "Auto",
    "set.q.high": "High",
    "set.q.medium": "Medium",
    "set.q.low": "Low",
    "set.debug": "Test panel",
    "set.back": "BACK",
    "lang.auto": "Auto",
    on: "ON",
    off: "OFF",
    special: "Special shot",
    pause: "Pause",
    coins: "Coins",
    nocanvas: "Sorry, your device cannot show this game.",
    // ---- phase 2: rewards
    "menu.wardrobe": "Wardrobe",
    "menu.tasks": "Tasks",
    "menu.trophies": "Trophies",
    "lvl": "Level {n}",
    "lvl.up": "LEVEL {n}!",
    "xp": "+{n} XP",
    "medal.0": "No medal",
    "medal.1": "Bronze",
    "medal.2": "Silver",
    "medal.3": "Gold",
    "medal.hint.1": "Survived",
    "medal.hint.2": "Gate above half",
    "medal.hint.3": "Gate untouched",
    "medals.count": "{g} gold \xB7 {s} silver \xB7 {b} bronze",
    "chest.open": "OPEN CHEST",
    "chest.title": "SURPRISE CHEST",
    "chest.got": "Inside",
    "chest.pending": "{n} chest(s) waiting",
    "chest.boss": "The boss dropped a chest!",
    "new.skin": "New in the wardrobe",
    "streak.toast": "Day {d} in a row: +{n} coins",
    "streak.toast7": "Day 7 in a row: +{n} coins and a chest!",
    "streak.title": "Streak",
    "streak.day": "Day {d}",
    "tasks.title": "DAILY TASKS",
    "tasks.done": "Done!",
    "tasks.new": "New tasks tomorrow",
    "task.runners": "Defeat {n} runners",
    "task.heads": "Land {n} headshots",
    "task.kills": "Defeat {n} zombies",
    "task.flawless": "Survive a night without gate damage",
    "task.nights": "Survive {n} nights",
    "task.brutes": "Defeat {n} brutes",
    "task.shields": "Defeat {n} shield bearers",
    "task.specials": "Fire {n} special shots",
    "task.builds": "Build or upgrade {n} times",
    "task.combo": "A streak of 10 hits",
    "trophies.title": "TROPHIES",
    "ach.night5": "Survived night 5",
    "ach.night10": "Survived night 10",
    "ach.night20": "Survived night 20",
    "ach.night30": "Survived night 30",
    "ach.stone": "Built the stone keep",
    "ach.steel": "Built the steel fortress",
    "ach.heads100": "100 headshots",
    "ach.heads1000": "1000 headshots",
    "ach.kills1000": "1000 zombies defeated",
    "ach.kills10000": "10,000 zombies defeated",
    "ach.bossFlawless": "Boss without gate damage",
    "ach.gold10": "10 gold medals",
    "ach.crew6": "Tower with a crew of 6",
    "ach.combo25": "A streak of 25 hits",
    "ach.streak7": "Played 7 days in a row",
    "ach.level10": "Reached level 10",
    "ach.got": "Trophy: {name}",
    "wardrobe.title": "WARDROBE",
    "slot.outfit": "Outfit",
    "slot.banner": "Banner",
    "slot.trail": "Arrow trail",
    "locked.level": "Level {n}",
    "locked.chest": "Chest",
    "rarity.common": "Common",
    "rarity.rare": "Rare",
    "rarity.epic": "Epic",
    "rarity.legendary": "Legendary",
    "back": "BACK",
    "over.xp": "Experience",
    "skin.o_std": "Guard",
    "skin.o_sky": "Sky",
    "skin.o_plum": "Plum",
    "skin.o_forest": "Forest",
    "skin.o_night": "Night",
    "skin.o_rose": "Rose",
    "skin.o_ember": "Ember",
    "skin.o_frost": "Frost",
    "skin.o_gold": "Gold",
    "skin.b_std": "Crest",
    "skin.b_blue": "Blue",
    "skin.b_purple": "Purple",
    "skin.b_green": "Green",
    "skin.b_black": "Black",
    "skin.b_pink": "Pink",
    "skin.b_gold": "Gold",
    "skin.t_std": "Glow",
    "skin.t_cyan": "Cyan",
    "skin.t_green": "Toxic",
    "skin.t_pink": "Pink",
    "skin.t_violet": "Violet",
    "skin.t_white": "Flash",
    "skin.t_rainbow": "Rainbow",
    // phase 3: modes
    "menu.modes": "Modes",
    "modes.title": "MODES",
    "mode.play": "GO",
    "mode.locked": "from night 3",
    "mode.siege": "Siege",
    "mode.siege.d": "Your castle, night after night.",
    "mode.daily": "Daily night",
    "mode.daily.d": "The same for everyone today: castle, coins, zombies. Score points and beat three rivals.",
    "mode.endless": "Endless storm",
    "mode.endless.d": "Nights in a row with short building breaks, until the gate falls.",
    "mode.round": "Storm {n}",
    "mode.break": "START STORM {n} \xB7 {s}",
    "rival.pebble": "Sir Pebble",
    "rival.mortar": "Lady Mortar",
    "rival.rust": "Captain Rust",
    "rival.you": "You",
    "rival.passed": "Passed {name}!",
    "rival.prize": "+{n} building money for beaten rivals",
    "daily.points": "{n} points",
    "daily.best": "BEST TODAY!",
    "daily.today": "Today: {n} points",
    "daily.open": "Not played today",
    "endless.over": "STORM OVER",
    "endless.result": "{n} nights in a row",
    "endless.best": "Record: {n} nights",
    "endless.result1": "1 night survived",
    "endless.best1": "Record: 1 night",
    // phase 4: ads
    "ad.badge": "Ad",
    "ad.repair": "REPAIR THE GATE",
    "ad.repairText": "Fight on with half the gate?",
    "ad.no": "GO ON WITHOUT AD",
    "ad.repaired": "GATE REPAIRED!",
    "ad.double": "Loot \xD72",
    "ad.doubled": "+{n} more!"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/core/shot.js
  var ARROW_SPEED = 1700;
  var AIM_GAIN = 2.4;
  var FORGIVE = 3;
  function flightTime(dx, dy) {
    return 0.16 + Math.hypot(dx, dy) / ARROW_SPEED;
  }
  function aimFromDrag(dxw, dyw) {
    const x = HERO.x - dxw * AIM_GAIN;
    const y = AIM_BASE_Y - Math.max(0, dyw) * AIM_GAIN;
    return clampAim(x, y);
  }
  function clampAim(x, y) {
    return {
      x: Math.max(FIELD.left, Math.min(FIELD.right, x)),
      y: Math.max(FIELD.top, Math.min(FIELD.bottom, y))
    };
  }
  function createArrow(tx, ty, from = HERO) {
    const dx = tx - from.x, dy = ty - from.y;
    const dist = Math.hypot(dx, dy);
    return {
      x0: from.x,
      y0: from.y,
      z0: from.z,
      tx,
      ty,
      t: 0,
      T: flightTime(dx, dy),
      arc: 14 + dist * 0.16
    };
  }
  function arrowAt(a, t2, out = {}) {
    const u = Math.max(0, Math.min(1, t2 / a.T));
    out.x = a.x0 + (a.tx - a.x0) * u;
    out.y = a.y0 + (a.ty - a.y0) * u;
    out.z = a.z0 * (1 - u) + a.arc * 4 * u * (1 - u);
    out.u = u;
    return out;
  }
  function shapeOf(z) {
    const s = z.def;
    return {
      x: z.x,
      y: z.y,
      r: s.r * (z.scale || 1),
      h: s.h * (z.scale || 1),
      head: s.head * (z.scale || 1)
    };
  }
  function hitTest(zombies, px, py, forgive = FORGIVE) {
    let best = null;
    for (const z of zombies) {
      if (z.dead) continue;
      const s = shapeOf(z);
      if (best && s.y <= best.z.y) continue;
      const hy = s.y - s.h + s.head;
      const head = (px - s.x) ** 2 + (py - hy) ** 2 <= s.head * s.head;
      const body = Math.abs(px - s.x) <= s.r + forgive && py <= s.y + forgive && py >= hy - s.head - forgive;
      if (head || body) best = {
        z,
        head
      };
    }
    return best;
  }
  function predict(z, t2, out = {}) {
    if (z.state !== "walk") {
      out.x = z.x;
      out.y = z.y;
      return out;
    }
    const p = posAt(LANES[z.lane], z.d + z.speed * z.slowNow * t2);
    out.x = p.x + -p.dy * z.off;
    out.y = p.y + p.dx * z.off;
    return out;
  }
  function leadAim(z, k = 0.5) {
    let t2 = flightTime(z.x - HERO.x, z.y - HERO.y);
    let p = predict(z, t2);
    t2 = flightTime(p.x - HERO.x, p.y - HERO.y);
    p = predict(z, t2);
    const s = shapeOf(z);
    return clampAim(p.x, p.y - s.h * k);
  }
  var TAP_TOLERANCE = 10;
  function tapAim(zombies, px, py) {
    const hit = hitTest(zombies, px, py, TAP_TOLERANCE);
    if (!hit) {
      const c2 = clampAim(px, py);
      return {
        x: c2.x,
        y: c2.y,
        z: null
      };
    }
    const z = hit.z, s = shapeOf(z);
    const hy = s.y - s.h + s.head;
    let rx = Math.max(-s.r * 0.6, Math.min(s.r * 0.6, px - z.x));
    let up = Math.max(4, Math.min(s.h - s.head * 0.3, z.y - py));
    if (hit.head) {
      rx = Math.max(-s.head * 0.5, Math.min(s.head * 0.5, px - z.x));
      up = Math.max(s.h - s.head * 1.5, Math.min(s.h - s.head * 0.5, z.y - py));
    }
    let t2 = flightTime(z.x - HERO.x, z.y - HERO.y);
    let p = predict(z, t2);
    t2 = flightTime(p.x - HERO.x, p.y - HERO.y);
    p = predict(z, t2);
    const c = clampAim(p.x + rx, p.y - up);
    return {
      x: c.x,
      y: c.y,
      z,
      head: hit.head
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/render/palette.js
  var DAY = {
    grass: "#78c850",
    grass2: "#86d45a",
    grassDark: "#5aa83c",
    tuft: "#4f9a34",
    flower: [
      "#ffe14d",
      "#ff7ab8",
      "#ffffff",
      "#8fd3ff"
    ],
    path: "#dcae6e",
    pathEdge: "#b98549",
    pathDot: "#c79858",
    forest: "#3f8a3a",
    forestDark: "#2c6a2e",
    trunk: "#7a4a24",
    rock: "#a9a9b8",
    rockDark: "#7d7d90",
    court: "#c9b48a",
    courtDark: "#a8946b",
    fog: "rgba(255,255,255,0)",
    shadow: "rgba(30,40,20,0.28)"
  };
  var ERA = [
    {
      wall: "#a8692f",
      wallLight: "#cf8c47",
      wallDark: "#704118",
      plank: "#b97a3d",
      moss: "#5f9e3a",
      banner: "#3fae5a",
      roof: "#c2462e",
      roofDark: "#8e2f1f",
      trim: "#e2b877",
      metal: "#7d7f8e",
      tunic: "#3c9a4c",
      tunicDark: "#2a6e36",
      helmet: "#9c6a36",
      helmetRim: "#c9c9d6"
    },
    {
      wall: "#8f93a3",
      wallLight: "#b9bdcb",
      wallDark: "#5e6273",
      plank: "#a3a7b6",
      moss: "#6f8f5a",
      banner: "#e0383e",
      roof: "#3a5bd0",
      roofDark: "#283f96",
      trim: "#f1ead2",
      metal: "#c9ccd8",
      tunic: "#d8343c",
      tunicDark: "#9a2128",
      helmet: "#b9bdcb",
      helmetRim: "#e9ecf4"
    },
    {
      wall: "#6f7a86",
      wallLight: "#9ca8b4",
      wallDark: "#3f4852",
      plank: "#7f8a96",
      moss: "#55604e",
      banner: "#ffd21f",
      roof: "#2b333c",
      roofDark: "#1b2128",
      trim: "#ffd21f",
      metal: "#dfe6ee",
      tunic: "#5a6b3a",
      tunicDark: "#38451f",
      helmet: "#5f6b5a",
      helmetRim: "#c9d2c0",
      rivet: "#c9d3dd",
      stripe: "#1a1a1a"
    }
  ];
  var ZOMBIE = {
    skin: "#7fa082",
    skinDark: "#5d7c63",
    skinLight: "#a3c3a2",
    shirt: [
      "#6b5ca8",
      "#4f7aa8",
      "#a85c6b",
      "#7a8a4a"
    ],
    pants: "#3c3f63",
    eye: "#7dff3a",
    eyeGlow: "rgba(125,255,58,0.55)",
    mouth: "#2b1d2e",
    door: "#9a6a3a",
    doorDark: "#6a4422",
    bone: "#efe6c8",
    boss: "#6f7fa6",
    bossDark: "#4f5d80"
  };
  var FX = {
    arrow: "#ffb347",
    arrowGlow: "rgba(255,150,40,0.6)",
    torch: "#ffd84d",
    torchGlow: "rgba(255,190,60,0.5)",
    muzzle: "#fff5c2",
    dust: "#9be37a",
    dustNight: "#7dff6a",
    coin: "#ffd23f",
    coinDark: "#d18b00",
    fire: "#ff8a1f",
    fireCore: "#ffe14d",
    spark: "#ffffff",
    warn: "#ff2b55",
    heal: "#7dff9a",
    head: "#ffe14d",
    range: "rgba(255,255,255,0.18)",
    rangeEdge: "rgba(255,255,255,0.65)"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/render/shapes.js
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function circle(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
  }
  function ellipse(ctx, x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  }
  function shadow(ctx, rx, ry = rx * 0.42, a = 0.3) {
    ctx.fillStyle = `rgba(10,10,30,${a})`;
    ellipse(ctx, 2, 1, rx, ry);
    ctx.fill();
  }
  function block(ctx, x, y, w, d, h, top, front, edge) {
    ctx.fillStyle = front;
    ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.fillStyle = top;
    ctx.fillRect(x - w / 2, y - h - d, w, d);
    if (edge) {
      ctx.fillStyle = edge;
      ctx.fillRect(x - w / 2, y - h - 1, w, 2);
    }
  }
  function drawZombie(ctx, type, frame, variant = 0, opts = {}) {
    const ph = frame / 4 * Math.PI * 2;
    const step = Math.sin(ph), bob = Math.abs(Math.cos(ph)) * 1.4;
    const flash = !!opts.flash;
    const C = flash ? {
      skin: "#ffffff",
      skinDark: "#f0f0f0",
      skinLight: "#ffffff",
      shirt: "#ffffff",
      pants: "#e8e8e8",
      door: "#ffffff",
      doorDark: "#eeeeee"
    } : {
      skin: type === "boss" ? ZOMBIE.boss : ZOMBIE.skin,
      skinDark: type === "boss" ? ZOMBIE.bossDark : ZOMBIE.skinDark,
      skinLight: ZOMBIE.skinLight,
      shirt: ZOMBIE.shirt[variant % ZOMBIE.shirt.length],
      pants: ZOMBIE.pants,
      door: ZOMBIE.door,
      doorDark: ZOMBIE.doorDark
    };
    const S = ({
      walker: 1,
      runner: 0.88,
      shield: 1.04,
      brute: 1.55,
      boss: 2.3
    }[type] || 1) * 1.2;
    ctx.save();
    ctx.scale(S, S);
    shadow(ctx, type === "brute" ? 14 : 11, 4.6, flash ? 0 : 0.32);
    ctx.fillStyle = C.pants;
    const lean = type === "runner" ? -3 : 0;
    rr(ctx, -6 + step * 1.5, -13 + Math.max(0, step) * 2, 5, 13 - Math.max(0, step) * 2, 2);
    ctx.fill();
    rr(ctx, 1 - step * 1.5, -13 + Math.max(0, -step) * 2, 5, 13 - Math.max(0, -step) * 2, 2);
    ctx.fill();
    ctx.translate(lean * 0.3, -bob);
    const bw = type === "brute" || type === "boss" ? 26 : type === "runner" ? 16 : 19;
    ctx.fillStyle = C.shirt;
    rr(ctx, -bw / 2, -28, bw, 17, 6);
    ctx.fill();
    if (!flash) {
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      rr(ctx, -bw / 2, -16, bw, 5, 3);
      ctx.fill();
      ctx.fillStyle = C.skin;
      ctx.beginPath();
      ctx.moveTo(2, -26);
      ctx.lineTo(6, -22);
      ctx.lineTo(3, -18);
      ctx.lineTo(5, -14);
      ctx.lineTo(0, -16);
      ctx.closePath();
      ctx.fill();
    }
    const sway = step * 2;
    ctx.fillStyle = C.skin;
    if (type === "runner") {
      rr(ctx, -bw / 2 - 4, -27 + sway, 5, 12, 2.5);
      ctx.fill();
      rr(ctx, bw / 2 - 1, -27 - sway, 5, 12, 2.5);
      ctx.fill();
    } else {
      const fist = type === "brute" || type === "boss" ? 5.5 : 3.6;
      rr(ctx, -bw / 2 - 5, -27, 6, 13 + sway, 3);
      ctx.fill();
      rr(ctx, bw / 2 - 1, -27, 6, 13 - sway, 3);
      ctx.fill();
      circle(ctx, -bw / 2 - 2, -13 + sway, fist);
      ctx.fill();
      circle(ctx, bw / 2 + 2, -13 - sway, fist);
      ctx.fill();
      if (!flash) {
        ctx.fillStyle = C.skinDark;
        circle(ctx, -bw / 2 - 2, -12 + sway, fist * 0.55);
        ctx.fill();
        circle(ctx, bw / 2 + 2, -12 - sway, fist * 0.55);
        ctx.fill();
      }
    }
    const hr = type === "brute" || type === "boss" ? 7.8 : type === "runner" ? 8.2 : 9;
    const hy = type === "brute" || type === "boss" ? -34 : -36;
    ctx.fillStyle = C.skin;
    circle(ctx, 0, hy, hr);
    ctx.fill();
    if (!flash) {
      ctx.fillStyle = C.skinLight;
      circle(ctx, -hr * 0.35, hy - hr * 0.4, hr * 0.35);
      ctx.fill();
      ctx.fillStyle = C.skinDark;
      circle(ctx, hr * 0.45, hy + hr * 0.15, hr * 0.28);
      ctx.fill();
      ctx.strokeStyle = "#2b2a40";
      ctx.lineWidth = 1.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-2, hy - hr + 0.5);
      ctx.lineTo(-4, hy - hr - 3);
      ctx.moveTo(1, hy - hr + 0.3);
      ctx.lineTo(2, hy - hr - 3.5);
      ctx.stroke();
      const ey = hy - 1;
      ctx.fillStyle = ZOMBIE.eyeGlow;
      circle(ctx, -3.4, ey, 3.4);
      ctx.fill();
      circle(ctx, 3.4, ey, 3.4);
      ctx.fill();
      ctx.fillStyle = ZOMBIE.eye;
      circle(ctx, -3.4, ey, 2.2);
      ctx.fill();
      circle(ctx, 3.4, ey, 2.4);
      ctx.fill();
      ctx.fillStyle = "#eaffd8";
      circle(ctx, -2.8, ey - 0.8, 0.8);
      ctx.fill();
      circle(ctx, 4, ey - 0.8, 0.8);
      ctx.fill();
      ctx.strokeStyle = ZOMBIE.mouth;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-3.5, hy + 4.2);
      ctx.lineTo(-1, hy + 3.4);
      ctx.lineTo(1.5, hy + 4.6);
      ctx.lineTo(3.6, hy + 3.8);
      ctx.stroke();
      if (type === "brute" || type === "boss") {
        ctx.fillStyle = C.skinDark;
        rr(ctx, -6, hy - 5.5, 12, 3, 1.5);
        ctx.fill();
      }
      if (type === "boss") {
        ctx.fillStyle = ZOMBIE.bone;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 3 - 1.4, hy - hr + 1);
          ctx.lineTo(i * 3, hy - hr - 5 - (i === 0 ? 2 : 0));
          ctx.lineTo(i * 3 + 1.4, hy - hr + 1);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
    if (type === "shield" && opts.door) {
      ctx.fillStyle = C.doorDark;
      rr(ctx, -14, -38, 28, 34, 2);
      ctx.fill();
      ctx.fillStyle = C.door;
      rr(ctx, -12.5, -36.5, 25, 31, 1.5);
      ctx.fill();
      if (!flash) {
        ctx.strokeStyle = C.doorDark;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 1; i < 4; i++) {
          ctx.moveTo(-12.5 + i * 6.25, -36);
          ctx.lineTo(-12.5 + i * 6.25, -6);
        }
        ctx.moveTo(-12, -29);
        ctx.lineTo(12, -13);
        ctx.stroke();
        ctx.fillStyle = "#d9c27a";
        circle(ctx, 8, -21, 1.6);
        ctx.fill();
        ctx.fillStyle = ZOMBIE.eye;
        circle(ctx, -3.4, -38.5, 1.8);
        ctx.fill();
        circle(ctx, 3.4, -38.5, 1.8);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  function drawHero(ctx, era, pose, o) {
    const E = ERA[era];
    const t2 = o.t || 0;
    ctx.save();
    const sq = pose === "aim" ? 1 - o.pull * 0.12 : 1 + Math.sin(t2 * 3) * 0.02;
    const jump = o.jump || 0;
    ctx.translate(o.shake || 0, -jump);
    shadow(ctx, 11, 4, 0.35);
    ctx.scale(1 + (1 - sq) * 0.6, sq);
    ctx.fillStyle = "#4a3a2a";
    rr(ctx, -7, -9, 5, 9, 2);
    ctx.fill();
    rr(ctx, 2, -9, 5, 9, 2);
    ctx.fill();
    const of = o.outfit;
    ctx.fillStyle = of?.colors ? of.colors[0] : E.tunic;
    rr(ctx, -10, -24, 20, 17, 7);
    ctx.fill();
    if (of?.flag) {
      const [dir, ...cols] = of.flag;
      ctx.save();
      rr(ctx, -10, -24, 20, 17, 7);
      ctx.clip();
      cols.forEach((c, i) => {
        ctx.fillStyle = c;
        if (dir === "h") ctx.fillRect(-10, -24 + 17 * i / cols.length, 20, 17 / cols.length + 0.5);
        else ctx.fillRect(-10 + 20 * i / cols.length, -24, 20 / cols.length + 0.5, 17);
      });
      ctx.restore();
    }
    ctx.fillStyle = of?.colors ? of.colors[1] : E.tunicDark;
    rr(ctx, -10, -12, 20, 4, 2);
    ctx.fill();
    ctx.fillStyle = "#6b4423";
    rr(ctx, -10, -15, 20, 3, 1.5);
    ctx.fill();
    if (pose === "front") {
      ctx.fillStyle = "#f2c69a";
      const up = o.cheer ? 1 : 0;
      rr(ctx, -14, -22 - up * 10, 5, 11, 2.5);
      ctx.fill();
      rr(ctx, 9, -22 - up * 10, 5, 11, 2.5);
      ctx.fill();
      ctx.fillStyle = "#f2c69a";
      circle(ctx, 0, -31, 9);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ellipse(ctx, -3.4, -31.5, 3, 3.6);
      ctx.fill();
      ellipse(ctx, 3.4, -31.5, 3, 3.6);
      ctx.fill();
      ctx.fillStyle = "#1a1030";
      circle(ctx, -3.1, -31, 1.7);
      ctx.fill();
      circle(ctx, 3.7, -31, 1.7);
      ctx.fill();
      ctx.fillStyle = "#fff";
      circle(ctx, -2.6, -31.8, 0.6);
      ctx.fill();
      circle(ctx, 4.2, -31.8, 0.6);
      ctx.fill();
      ctx.strokeStyle = "#a0522d";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, -27.5, 2.5, 0.2, Math.PI - 0.2);
      ctx.stroke();
      const slip = (o.slip || 0) * 4.5;
      ctx.fillStyle = E.helmet;
      ctx.beginPath();
      ctx.arc(0, -34 + slip, 10, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = E.helmetRim;
      rr(ctx, -11.5, -35 + slip, 23, 3, 1.5);
      ctx.fill();
      if (era === 1) {
        ctx.fillStyle = E.banner;
        rr(ctx, -1, -46 + slip, 2, 6, 1);
        ctx.fill();
      }
    } else {
      const a = o.angle ?? -Math.PI / 2;
      ctx.fillStyle = "#f2c69a";
      rr(ctx, -13, -23, 5, 9, 2.5);
      ctx.fill();
      rr(ctx, 8, -23, 5, 9, 2.5);
      ctx.fill();
      ctx.fillStyle = "#7a4a2a";
      circle(ctx, 0, -31, 8.6);
      ctx.fill();
      const slip = (o.slip || 0) * 3;
      ctx.fillStyle = E.helmet;
      ctx.beginPath();
      ctx.arc(0, -33 + slip, 10, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = E.helmetRim;
      rr(ctx, -11.5, -34 + slip, 23, 3, 1.5);
      ctx.fill();
      ctx.save();
      ctx.translate(0, -24);
      ctx.rotate(a + Math.PI / 2);
      const pull = o.pull || 0;
      if (era === 0) {
        ctx.strokeStyle = "#8a5526";
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        const bend = 4 + pull * 5;
        ctx.beginPath();
        ctx.moveTo(-12, -6);
        ctx.quadraticCurveTo(0, -10 - bend, 12, -6);
        ctx.stroke();
        ctx.strokeStyle = "#f3ead2";
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(-12, -6);
        ctx.lineTo(0, -6 + pull * 9);
        ctx.lineTo(12, -6);
        ctx.stroke();
      } else if (era === 2) {
        ctx.fillStyle = "#3a4048";
        rr(ctx, -5, -20 + pull * 2, 10, 20, 3);
        ctx.fill();
        ctx.fillStyle = "#ffd21f";
        ctx.fillRect(-5, -12 + pull * 2, 10, 3);
        ctx.fillStyle = "#1a1d22";
        circle(ctx, 0, -20 + pull * 2, 3.5);
        ctx.fill();
      } else {
        ctx.fillStyle = "#6b4423";
        rr(ctx, -2.2, -16, 4.4, 20, 1.5);
        ctx.fill();
        ctx.strokeStyle = "#c9ccd8";
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-11, -12 + pull * 2);
        ctx.quadraticCurveTo(0, -17, 11, -12 + pull * 2);
        ctx.stroke();
        ctx.strokeStyle = "#f3ead2";
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(-11, -12 + pull * 2);
        ctx.lineTo(0, -10 + pull * 6);
        ctx.lineTo(11, -12 + pull * 2);
        ctx.stroke();
      }
      if (o.loaded && era < 2) {
        ctx.strokeStyle = "#f2e2c0";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -6 + pull * 9);
        ctx.lineTo(0, -24 + pull * 9);
        ctx.stroke();
        ctx.fillStyle = FX.arrow;
        ctx.beginPath();
        ctx.moveTo(-2.4, -22 + pull * 9);
        ctx.lineTo(0, -27 + pull * 9);
        ctx.lineTo(2.4, -22 + pull * 9);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function crewSlots(n) {
    const rows = n <= 3 ? [
      n
    ] : [
      Math.floor(n / 2),
      Math.ceil(n / 2)
    ];
    const out = [];
    rows.forEach((m, r) => {
      for (let i = 0; i < m; i++) out.push({
        x: (i - (m - 1) / 2) * 11 + (rows.length === 2 && r === 0 ? 5 : 0),
        y: rows.length === 2 ? r === 0 ? -10 : 3 : 0
      });
    });
    return out;
  }
  function drawTower(ctx, kind, era, lvl, crew, night) {
    const E = ERA[era];
    const n = crew.length;
    const wide = n > 3 ? 16 : n > 1 ? 6 + (n - 2) * 5 : 0;
    shadow(ctx, 20 + wide / 2, 8, 0.3);
    const slots = crewSlots(n);
    if (kind === "shooter") {
      const h = 26 + Math.min(lvl, 4) * 3 + era * 6;
      if (era === 2) {
        block(ctx, 0, 0, 30 + wide, 18 + (n > 3 ? 6 : 0), h - 8, E.wallLight, E.wall);
        ctx.fillStyle = E.rivet;
        for (let x = -13 - wide / 2; x < 14 + wide / 2; x += 9) {
          circle(ctx, x, -h + 12, 1.2);
          ctx.fill();
          circle(ctx, x, -4, 1.2);
          ctx.fill();
        }
        for (let x = -15 - wide / 2; x < 15 + wide / 2; x += 8) {
          ctx.fillStyle = x / 8 % 2 ? E.banner : E.stripe;
          ctx.fillRect(x, -h + 16, 8, 3);
        }
        ctx.fillStyle = "#b8a27a";
        for (let x = -14 - wide / 2; x < 14 + wide / 2; x += 7) {
          ellipse(ctx, x + 3, -h + 8 - (n > 3 ? 6 : 0) - 14, 4, 2.5);
          ctx.fill();
        }
      } else if (era === 0) {
        ctx.fillStyle = E.wallDark;
        ctx.fillRect(-12 - wide / 2, -h, 4, h);
        ctx.fillRect(8 + wide / 2, -h, 4, h);
        ctx.strokeStyle = E.wallDark;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-10, -h + 4);
        ctx.lineTo(10, -4);
        ctx.moveTo(10, -h + 4);
        ctx.lineTo(-10, -4);
        ctx.stroke();
        block(ctx, 0, -h + 4, 30 + wide, 14 + (n > 3 ? 6 : 0), 8, E.wallLight, E.wall, E.trim);
      } else {
        block(ctx, 0, 0, 28 + wide, 16 + (n > 3 ? 6 : 0), h, E.wallLight, E.wall);
        ctx.fillStyle = E.wallDark;
        for (let y = -h + 6; y < -2; y += 7) for (let x = -14 - wide / 2 + (y / 7 % 2 ? 0 : 4); x < 14 + wide / 2; x += 8) ctx.fillRect(x, y, 6, 1.2);
        ctx.fillStyle = E.wallLight;
        for (let x = -14 - wide / 2; x < 14 + wide / 2; x += 7) ctx.fillRect(x, -h - 20 - (n > 3 ? 6 : 0), 4, 5);
        ctx.fillStyle = E.banner;
        ctx.fillRect(-14 - wide / 2, -h + 2, 6, 10);
      }
      slots.forEach((sl, k) => {
        const c = crew[k];
        const recoil = c.fireT < 0.15 ? (0.15 - c.fireT) * 20 : 0;
        ctx.save();
        ctx.translate(sl.x, -h - 8 + sl.y + (era === 2 ? 2 : 0));
        if (n > 3) ctx.scale(0.9, 0.9);
        drawSoldier(ctx, era, c.angle, recoil, era === 2 ? "gun" : "bow");
        if (era === 2 && c.fireT < 0.05) {
          ctx.rotate(c.angle + Math.PI / 2);
          ctx.fillStyle = FX.muzzle;
          circle(ctx, 0, -26, 3.5);
          ctx.fill();
        }
        ctx.restore();
      });
      levelPips(ctx, lvl, -h - 34);
    } else {
      if (era === 0) {
        block(ctx, 0, 0, 30 + wide, 18 + (n > 3 ? 6 : 0), 16, E.wallLight, E.wall, E.trim);
        slots.forEach((sl, k) => {
          const c = crew[k];
          ctx.save();
          ctx.translate(sl.x, -22 + sl.y);
          if (n > 3) ctx.scale(0.9, 0.9);
          drawSpearman(ctx, era, c.angle, c.fireT);
          ctx.restore();
        });
      } else if (era === 2) {
        block(ctx, 0, 0, 34 + wide, 20 + (n > 3 ? 6 : 0), 14, E.wallLight, E.wall);
        for (let x = -17 - wide / 2; x < 17 + wide / 2; x += 8) {
          ctx.fillStyle = x / 8 % 2 ? E.banner : E.stripe;
          ctx.fillRect(x, -7, 8, 3);
        }
        slots.forEach((sl, k) => {
          const c = crew[k];
          const kick2 = c.fireT < 0.2 ? (0.2 - c.fireT) * 15 : 0;
          ctx.save();
          ctx.translate(sl.x, -22 + sl.y);
          const sc = n === 1 ? 1 : n <= 3 ? 0.8 : 0.7;
          ctx.scale(sc, sc);
          ctx.fillStyle = "#2b3036";
          ctx.beginPath();
          ctx.moveTo(-6, 2);
          ctx.lineTo(-4.5, -16 + kick2);
          ctx.lineTo(4.5, -16 + kick2);
          ctx.lineTo(6, 2);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#14171a";
          ellipse(ctx, 0, -16 + kick2, 4.5, 2.2);
          ctx.fill();
          ctx.fillStyle = "#ffd21f";
          ctx.fillRect(-5.5, -6, 11, 2.5);
          if (c.fireT < 0.1) {
            ctx.fillStyle = "rgba(220,220,230,0.8)";
            circle(ctx, 0, -22, 6);
            ctx.fill();
          }
          ctx.restore();
        });
      } else {
        block(ctx, 0, 0, 34 + wide, 20 + (n > 3 ? 6 : 0), 18, E.wallLight, E.wall);
        ctx.fillStyle = E.wallDark;
        for (let x = -17 - wide / 2; x < 17 + wide / 2; x += 8) ctx.fillRect(x, -10, 6, 1.2);
        slots.forEach((sl, k) => {
          const c = crew[k];
          const recoil = c.fireT < 0.15 ? (0.15 - c.fireT) * 20 : 0;
          ctx.save();
          ctx.translate(sl.x, -26 + sl.y);
          const sc = n === 1 ? 1 : n <= 3 ? 0.75 : 0.68;
          ctx.scale(sc, sc);
          ctx.save();
          ctx.rotate(c.angle + Math.PI / 2);
          ctx.fillStyle = "#2a2a36";
          rr(ctx, -5.5, -22 + recoil * 1.5, 11, 24, 4);
          ctx.fill();
          ctx.fillStyle = "#454558";
          rr(ctx, -4, -21 + recoil * 1.5, 3, 20, 1.5);
          ctx.fill();
          if (c.fireT < 0.08) {
            ctx.fillStyle = FX.muzzle;
            circle(ctx, 0, -26, 7);
            ctx.fill();
          }
          ctx.restore();
          ctx.fillStyle = "#5a4a3a";
          circle(ctx, -9, 2, 3.5);
          ctx.fill();
          circle(ctx, 9, 2, 3.5);
          ctx.fill();
          ctx.restore();
        });
      }
      levelPips(ctx, lvl, era === 0 ? -50 : -58);
    }
    if (night && era >= 1 && kind === "shooter") {
      ctx.fillStyle = "rgba(80,240,255,0.25)";
      circle(ctx, 10, -34, 8);
      ctx.fill();
    }
  }
  function drawSpearman(ctx, era, angle, fireT) {
    const E = ERA[era];
    ctx.fillStyle = E.tunic;
    rr(ctx, -6, -12, 12, 11, 4);
    ctx.fill();
    ctx.fillStyle = "#7a4a2a";
    circle(ctx, 0, -16, 5);
    ctx.fill();
    ctx.fillStyle = E.helmet;
    ctx.beginPath();
    ctx.arc(0, -17, 6, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.translate(4, -12);
    ctx.rotate(angle + Math.PI / 2 + (fireT < 0.25 ? -0.6 + fireT * 2.4 : 0));
    if (fireT > 0.5) {
      ctx.strokeStyle = "#d8c9a8";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.lineTo(0, -16);
      ctx.stroke();
      ctx.fillStyle = E.metal;
      ctx.beginPath();
      ctx.moveTo(-2.2, -14);
      ctx.lineTo(0, -20);
      ctx.lineTo(2.2, -14);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  function levelPips(ctx, lvl, y) {
    for (let i = 0; i < lvl; i++) {
      ctx.fillStyle = "#ffe14d";
      ctx.beginPath();
      const x = (i - (lvl - 1) / 2) * 6;
      ctx.moveTo(x, y - 3);
      ctx.lineTo(x + 2.4, y);
      ctx.lineTo(x, y + 3);
      ctx.lineTo(x - 2.4, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  function drawSoldier(ctx, era, angle, recoil = 0, weapon = "bow", swing = 0) {
    const E = ERA[era];
    ctx.fillStyle = E.tunic;
    rr(ctx, -6, -12, 12, 11, 4);
    ctx.fill();
    ctx.fillStyle = "#7a4a2a";
    circle(ctx, 0, -16, 5);
    ctx.fill();
    ctx.fillStyle = E.helmet;
    ctx.beginPath();
    ctx.arc(0, -17, 6, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.translate(0, -10);
    ctx.rotate(angle + Math.PI / 2);
    if (weapon === "gun") {
      ctx.fillStyle = "#23272c";
      rr(ctx, -1.6, -15 + recoil * 0.5, 3.2, 16, 1);
      ctx.fill();
      ctx.fillStyle = "#5a4a3a";
      rr(ctx, -2.2, -2, 4.4, 5, 1);
      ctx.fill();
    } else if (weapon === "bow") {
      if (era === 0) {
        ctx.strokeStyle = "#8a5526";
        ctx.lineWidth = 1.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-7, -5 + recoil * 0.3);
        ctx.quadraticCurveTo(0, -11, 7, -5 + recoil * 0.3);
        ctx.stroke();
      } else {
        ctx.fillStyle = "#6b4423";
        rr(ctx, -1.4, -11 + recoil * 0.3, 2.8, 12, 1);
        ctx.fill();
        ctx.strokeStyle = "#c9ccd8";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-7, -8);
        ctx.quadraticCurveTo(0, -11, 7, -8);
        ctx.stroke();
      }
    } else {
      ctx.rotate(Math.sin(swing * 14) * 0.9);
      ctx.fillStyle = "#e9ecf4";
      rr(ctx, -1.2, -14, 2.4, 12, 1);
      ctx.fill();
      ctx.fillStyle = "#8a6a3a";
      ctx.fillRect(-3, -3, 6, 2);
    }
    ctx.restore();
  }
  function drawGuard(ctx, era, state, swing, down) {
    const E = ERA[era];
    if (down) {
      ctx.globalAlpha *= 0.45;
      ctx.fillStyle = E.tunic;
      rr(ctx, -9, -5, 18, 7, 3);
      ctx.fill();
      ctx.fillStyle = E.helmet;
      circle(ctx, 11, -2, 4.5);
      ctx.fill();
      return;
    }
    shadow(ctx, 9, 3.6, 0.3);
    ctx.fillStyle = "#4a3a2a";
    rr(ctx, -5, -7, 4, 7, 2);
    ctx.fill();
    rr(ctx, 1, -7, 4, 7, 2);
    ctx.fill();
    ctx.save();
    ctx.translate(0, -6);
    drawSoldier(ctx, era, -Math.PI / 2, 0, "sword", state === "fight" ? swing : 0);
    ctx.restore();
    ctx.fillStyle = era === 0 ? "#a8692f" : era === 2 ? "#7f8a96" : "#c9ccd8";
    circle(ctx, -7, -12, 5.5);
    ctx.fill();
    ctx.fillStyle = era === 0 ? "#e2b877" : E.banner;
    circle(ctx, -7, -12, 2.2);
    ctx.fill();
  }
  function drawHouse(ctx, i, era, grow = 1) {
    const E = ERA[era];
    const roofs = [
      "#c2462e",
      "#3a5bd0",
      "#d8a23a",
      "#8a4ac2",
      "#2f9a6a"
    ];
    const w = 30 + i % 3 * 6, d = 16, h = 16 + i % 2 * 6;
    ctx.save();
    ctx.scale(1, grow);
    shadow(ctx, w * 0.6, 7, 0.25);
    block(ctx, 0, 0, w, d, h, era === 0 ? "#e8d3a8" : "#dcdfe8", era === 0 ? "#cdb282" : "#b9bdcb");
    ctx.fillStyle = roofs[i % roofs.length];
    ctx.beginPath();
    ctx.moveTo(-w / 2 - 3, -h - d + 4);
    ctx.lineTo(0, -h - d - 12);
    ctx.lineTo(w / 2 + 3, -h - d + 4);
    ctx.lineTo(w / 2 + 3, -h + 2);
    ctx.lineTo(-w / 2 - 3, -h + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.fillRect(-w / 2 - 3, -h - 2, w + 6, 4);
    ctx.fillStyle = "#5a3a22";
    rr(ctx, -3, -10, 6, 10, 2);
    ctx.fill();
    ctx.fillStyle = "#ffe9a8";
    ctx.fillRect(-w / 2 + 4, -h + 5, 5, 5);
    ctx.fillRect(w / 2 - 9, -h + 5, 5, 5);
    ctx.restore();
  }
  function drawKeep(ctx, era, banner) {
    const E = banner ? {
      ...ERA[era],
      banner
    } : ERA[era];
    shadow(ctx, 34, 11, 0.3);
    if (era === 0) {
      block(ctx, 0, 0, 48, 30, 62, E.wallLight, E.wall);
      ctx.fillStyle = E.wallDark;
      for (let x = -24; x < 24; x += 6) ctx.fillRect(x, -62, 1.4, 62);
      ctx.fillStyle = E.roof;
      ctx.beginPath();
      ctx.moveTo(-30, -88);
      ctx.lineTo(0, -116);
      ctx.lineTo(30, -88);
      ctx.lineTo(30, -62);
      ctx.lineTo(-30, -62);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = E.roofDark;
      ctx.fillRect(-30, -66, 60, 4);
    } else if (era === 2) {
      block(ctx, 0, 0, 60, 36, 96, E.wallLight, E.wall);
      ctx.fillStyle = E.rivet;
      for (let y = -90; y < -4; y += 12) for (let x = -27; x <= 27; x += 18) {
        circle(ctx, x, y, 1.5);
        ctx.fill();
      }
      for (let x = -30; x < 30; x += 10) {
        ctx.fillStyle = x / 10 % 2 ? E.banner : E.stripe;
        ctx.fillRect(x, -40, 10, 6);
      }
      ctx.fillStyle = E.wallDark;
      ctx.fillRect(-1.5, -170, 3, 40);
      ctx.fillStyle = "#ff3b3b";
      circle(ctx, 0, -172, 3);
      ctx.fill();
      ctx.fillStyle = "#bff6ff";
      ctx.fillRect(-24, -80, 10, 14);
      ctx.fillRect(14, -80, 10, 14);
    } else {
      block(ctx, 0, 0, 56, 34, 84, E.wallLight, E.wall);
      ctx.fillStyle = E.wallDark;
      for (let y = -80; y < -2; y += 8) for (let x = -28 + (y / 8 % 2 ? 0 : 5); x < 28; x += 10) ctx.fillRect(x, y, 8, 1.4);
      ctx.fillStyle = E.wallLight;
      for (let x = -28; x < 28; x += 9) ctx.fillRect(x, -124, 6, 8);
      ctx.fillStyle = E.banner;
      ctx.fillRect(-4, -150, 3, 30);
      ctx.beginPath();
      ctx.moveTo(-1, -150);
      ctx.lineTo(16, -144);
      ctx.lineTo(-1, -137);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-22, -70, 9, 18);
      ctx.fillRect(13, -70, 9, 18);
    }
    ctx.fillStyle = "#3a2414";
    rr(ctx, -7, -20, 14, 20, 6);
    ctx.fill();
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/render/layers.js
  function makeCanvas(w, h) {
    const c = typeof OffscreenCanvas !== "undefined" && false ? new OffscreenCanvas(w, h) : document.createElement("canvas");
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  }
  function worldTransform(ctx, view, k = 1) {
    ctx.setTransform(view.s * view.dpr * k, 0, 0, view.s * view.dpr * k, view.ox * view.dpr * k, view.oy * view.dpr * k);
  }
  function visibleWorld(view) {
    return {
      x0: -view.ox / view.s,
      x1: (view.cw - view.ox) / view.s,
      y0: -view.oy / view.s,
      y1: (view.ch - view.oy) / view.s
    };
  }
  function nightTint(ctx, w, h, atop = false) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (atop) {
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = "rgba(38,32,120,0.5)";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
      return;
    }
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = "#6f70d6";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "rgba(40,20,90,0.16)";
    ctx.fillRect(0, 0, w, h);
  }
  function renderGround(view, night) {
    const c = makeCanvas(view.cw * view.dpr, view.ch * view.dpr);
    const ctx = c.getContext("2d");
    const P = DAY;
    const vis = visibleWorld(view);
    worldTransform(ctx, view);
    const rng = createRng(4711);
    ctx.fillStyle = P.grass;
    ctx.fillRect(vis.x0 - 10, vis.y0 - 10, vis.x1 - vis.x0 + 20, vis.y1 - vis.y0 + 20);
    for (let i = 0; i < 160; i++) {
      const x = rng.range(vis.x0, vis.x1), y = rng.range(vis.y0, vis.y1);
      ctx.fillStyle = rng.chance(0.5) ? P.grass2 : P.grassDark;
      ctx.globalAlpha = 0.5;
      ellipse(ctx, x, y, rng.range(14, 40), rng.range(8, 22));
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const tree = (x, y, r) => {
      ctx.fillStyle = "rgba(10,30,10,0.25)";
      ellipse(ctx, x + 4, y + 4, r, r * 0.6);
      ctx.fill();
      ctx.fillStyle = P.forestDark;
      circle(ctx, x, y - r * 0.3, r);
      ctx.fill();
      ctx.fillStyle = P.forest;
      circle(ctx, x - r * 0.25, y - r * 0.55, r * 0.72);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      circle(ctx, x - r * 0.4, y - r * 0.8, r * 0.3);
      ctx.fill();
    };
    const trees = [];
    for (let y = vis.y0 - 20; y < 780; y += 34) {
      for (let x = vis.x0 - 20; x < 22; x += 32) trees.push([
        x + rng.range(-8, 8),
        y + rng.range(-8, 8),
        rng.range(16, 24)
      ]);
      for (let x = 520; x < vis.x1 + 30; x += 32) trees.push([
        x + rng.range(-8, 8),
        y + rng.range(-8, 8),
        rng.range(16, 24)
      ]);
    }
    for (let x = vis.x0 - 20; x < vis.x1 + 20; x += 30) for (let y = vis.y0 - 30; y < -6; y += 28) trees.push([
      x + rng.range(-8, 8),
      y + rng.range(-6, 6),
      rng.range(16, 22)
    ]);
    trees.sort((a, b) => a[1] - b[1]).forEach((t2) => tree(...t2));
    const lane = (pts, w, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.lineTo(pts[pts.length - 1][0], WALL.far);
      ctx.stroke();
    };
    for (const pts of LANE_POINTS) lane(pts, 50, P.pathEdge);
    for (const pts of LANE_POINTS) lane(pts, 42, P.path);
    ctx.fillStyle = P.pathEdge;
    ellipse(ctx, 270, 760, 70, 34);
    ctx.fill();
    ctx.fillStyle = P.path;
    ellipse(ctx, 270, 760, 64, 30);
    ctx.fill();
    for (let i = 0; i < 220; i++) {
      const L = LANE_POINTS[i % 3];
      const k = rng.next();
      const seg = Math.min(L.length - 2, Math.floor(k * (L.length - 1)));
      const u = k * (L.length - 1) - seg;
      const x = L[seg][0] + (L[seg + 1][0] - L[seg][0]) * u + rng.range(-16, 16);
      const y = L[seg][1] + (L[seg + 1][1] - L[seg][1]) * u + rng.range(-6, 6);
      ctx.fillStyle = P.pathDot;
      circle(ctx, x, y, rng.range(1.2, 3));
      ctx.fill();
    }
    for (let i = 0; i < 260; i++) {
      const x = rng.range(10, 530), y = rng.range(0, 780);
      if (nearLane(x, y, 36) || nearPlot(x, y, 34) || nearTrap(x, y)) continue;
      if (rng.chance(0.2)) {
        ctx.fillStyle = P.flower[rng.int(0, 3)];
        circle(ctx, x, y, 2.2);
        ctx.fill();
      } else if (rng.chance(0.08)) {
        ctx.fillStyle = P.rockDark;
        ellipse(ctx, x + 1, y + 1.5, 7, 4.5);
        ctx.fill();
        ctx.fillStyle = P.rock;
        ellipse(ctx, x, y, 6.5, 4);
        ctx.fill();
      } else {
        ctx.strokeStyle = P.tuft;
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x - 3, y);
        ctx.lineTo(x - 4, y - 5);
        ctx.moveTo(x, y);
        ctx.lineTo(x, y - 7);
        ctx.moveTo(x + 3, y);
        ctx.lineTo(x + 4, y - 5);
        ctx.stroke();
      }
    }
    for (const p of PLOTS) {
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ellipse(ctx, p.x + 2, p.y + 3, PLOT_R, PLOT_R * 0.62);
      ctx.fill();
      ctx.fillStyle = "#9c9cae";
      ellipse(ctx, p.x, p.y, PLOT_R, PLOT_R * 0.62);
      ctx.fill();
      ctx.fillStyle = "#c2c2d2";
      ellipse(ctx, p.x, p.y - 2, PLOT_R - 4, PLOT_R * 0.62 - 4);
      ctx.fill();
    }
    for (const t2 of TRAPS) {
      ctx.strokeStyle = "rgba(80,50,20,0.55)";
      ctx.lineWidth = 2;
      ctx.setLineDash([
        5,
        4
      ]);
      ctx.strokeRect(t2.x - t2.w / 2, t2.y - t2.h / 2, t2.w, t2.h);
      ctx.setLineDash([]);
    }
    ctx.fillStyle = P.court;
    ctx.fillRect(vis.x0 - 10, WALL.near - 4, vis.x1 - vis.x0 + 20, vis.y1 - WALL.near + 20);
    if (night) nightTint(ctx, c.width, c.height);
    return c;
  }
  function nearLane(x, y, d) {
    for (const pts of LANE_POINTS) {
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
        const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy;
        const u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l2));
        if (Math.hypot(x - x0 - dx * u, y - y0 - dy * u) < d) return true;
      }
    }
    return y > 700 && Math.abs(x - 270) < 90;
  }
  var nearPlot = (x, y, d) => PLOTS.some((p) => Math.hypot(p.x - x, p.y - y) < d);
  var nearTrap = (x, y) => TRAPS.some((t2) => Math.abs(t2.x - x) < t2.w && Math.abs(t2.y - y) < t2.h);
  function renderFront(view, era, city, night, banner = null) {
    const E = ERA[era];
    const topWorld = WALL.far - WALL.h - 70;
    const top = Math.max(0, Math.floor((view.oy + topWorld * view.s) * view.dpr));
    const c = makeCanvas(view.cw * view.dpr, Math.max(1, view.ch * view.dpr - top));
    const ctx = c.getContext("2d");
    const vis = visibleWorld(view);
    ctx.setTransform(view.s * view.dpr, 0, 0, view.s * view.dpr, view.ox * view.dpr, view.oy * view.dpr - top);
    const rng = createRng(99 + era);
    ctx.fillStyle = DAY.courtDark;
    for (let i = 0; i < 90; i++) {
      const x = rng.range(vis.x0, vis.x1), y = rng.range(WALL.near + 4, vis.y1);
      rr(ctx, x, y, rng.range(6, 14), rng.range(3, 6), 2);
      ctx.fill();
    }
    const items = [
      {
        y: KEEP.y,
        draw: () => drawKeep(ctx, era, banner),
        x: KEEP.x
      }
    ];
    for (let i = 0; i < Math.min(city, CITY_SLOTS.length); i++) {
      const s = CITY_SLOTS[i];
      items.push({
        x: s.x,
        y: s.y,
        draw: () => drawHouse(ctx, i, era)
      });
    }
    for (let x = -60; x > vis.x0 - 40; x -= 70) items.push({
      x,
      y: 900 + x / 70 % 2 * 30,
      draw: /* @__PURE__ */ ((k) => () => drawHouse(ctx, k, era))(Math.abs(x))
    });
    for (let x = 600; x < vis.x1 + 40; x += 70) items.push({
      x,
      y: 900 + x / 70 % 2 * 30,
      draw: /* @__PURE__ */ ((k) => () => drawHouse(ctx, k, era))(x)
    });
    items.sort((a, b) => a.y - b.y);
    const wallItems = [];
    drawWall(ctx, era, vis, banner);
    for (const it of items) {
      ctx.save();
      ctx.translate(it.x, it.y);
      it.draw();
      ctx.restore();
    }
    if (night) nightTint(ctx, c.width, c.height, true);
    return {
      canvas: c,
      top,
      wallItems
    };
  }
  function drawWall(ctx, era, vis, banner) {
    const E = ERA[era];
    const flag = banner || E.banner;
    const x0 = vis.x0 - 20, x1 = vis.x1 + 20;
    const far = WALL.far, near = WALL.near, h = WALL.h;
    ctx.fillStyle = E.wallDark;
    ctx.fillRect(x0, near - h, x1 - x0, h);
    if (era === 0) {
      for (let x = Math.floor(x0 / 9) * 9; x < x1; x += 9) {
        ctx.fillStyle = x / 9 % 2 ? E.wall : E.plank;
        rr(ctx, x, near - h, 8, h, 3);
        ctx.fill();
      }
      ctx.fillStyle = E.moss;
      for (let x = Math.floor(x0 / 47) * 47; x < x1; x += 47) {
        ellipse(ctx, x + 12, near - 6, 9, 4);
        ctx.fill();
      }
    } else if (era === 1) {
      ctx.fillStyle = E.wall;
      ctx.fillRect(x0, near - h, x1 - x0, h);
      ctx.fillStyle = E.wallDark;
      for (let y = near - h + 6; y < near; y += 8) for (let x = Math.floor(x0 / 12) * 12 + (y / 8 % 2 ? 0 : 6); x < x1; x += 12) ctx.fillRect(x, y, 10, 1.3);
    } else {
      for (let x = Math.floor(x0 / 30) * 30; x < x1; x += 30) {
        ctx.fillStyle = x / 30 % 2 ? E.wall : E.plank;
        ctx.fillRect(x, near - h, 29, h);
        ctx.fillStyle = E.rivet;
        for (const ry of [
          near - h + 4,
          near - 4
        ]) {
          circle(ctx, x + 4, ry, 1.3);
          ctx.fill();
          circle(ctx, x + 25, ry, 1.3);
          ctx.fill();
        }
      }
      for (let x = Math.floor(x0 / 12) * 12; x < x1; x += 12) {
        ctx.fillStyle = E.banner;
        ctx.fillRect(x, near - 12, 6, 5);
        ctx.fillStyle = E.stripe;
        ctx.fillRect(x + 6, near - 12, 6, 5);
      }
    }
    ctx.fillStyle = E.wallLight;
    ctx.fillRect(x0, far - h, x1 - x0, near - far);
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    for (let x = Math.floor(x0 / 14) * 14; x < x1; x += 14) ctx.fillRect(x, far - h, 1.2, near - far);
    if (era === 0) {
      for (let x = Math.floor(x0 / 9) * 9; x < x1; x += 9) {
        if (Math.abs(x + 4 - GATE.x) < GATE.w / 2 + 4) continue;
        ctx.fillStyle = x / 9 % 2 ? E.wall : E.plank;
        ctx.beginPath();
        ctx.moveTo(x, far - h + 4);
        ctx.lineTo(x, far - h - 8);
        ctx.lineTo(x + 4, far - h - 15);
        ctx.lineTo(x + 8, far - h - 8);
        ctx.lineTo(x + 8, far - h + 4);
        ctx.closePath();
        ctx.fill();
      }
    } else if (era === 1) {
      for (let x = Math.floor(x0 / 16) * 16; x < x1; x += 16) {
        if (Math.abs(x + 5 - GATE.x) < GATE.w / 2 + 6) continue;
        block(ctx, x + 5, far - h + 4, 10, 6, 12, E.wallLight, E.wall);
      }
    } else {
      ctx.fillStyle = E.wall;
      ctx.fillRect(x0, far - h - 8, x1 - x0, 12);
      ctx.fillStyle = E.wallLight;
      ctx.fillRect(x0, far - h - 11, x1 - x0, 4);
      for (let x = Math.floor(x0 / 14) * 14; x < x1; x += 14) {
        if (Math.abs(x + 7 - GATE.x) < GATE.w / 2 + 4) continue;
        ctx.fillStyle = E.banner;
        ctx.fillRect(x, far - h - 6, 7, 6);
        ctx.fillStyle = E.stripe;
        ctx.fillRect(x + 7, far - h - 6, 7, 6);
      }
    }
    for (const side of [
      -1,
      1
    ]) {
      const x = GATE.x + side * (GATE.w / 2 + 14);
      block(ctx, x, near, 28, near - far + 10, h + 26, E.wallLight, E.wall);
      ctx.fillStyle = flag;
      ctx.fillRect(x - 5, near - h - 18, 10, 16);
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.beginPath();
      ctx.moveTo(x - 5, near - h - 2);
      ctx.lineTo(x, near - h - 7);
      ctx.lineTo(x + 5, near - h - 2);
      ctx.closePath();
      ctx.fill();
      if (era === 1) {
        ctx.fillStyle = E.wallLight;
        for (let k = -12; k < 12; k += 8) ctx.fillRect(x + k, far - 10 - h - 26 - 8, 5, 6);
      }
      if (era === 2) {
        ctx.fillStyle = E.wallDark;
        ctx.fillRect(x - 5, far - 10 - h - 26 - 10, 10, 8);
        ctx.fillStyle = "#bff6ff";
        circle(ctx, x, far - 10 - h - 26 - 6, 3);
        ctx.fill();
      }
    }
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/render/renderer.js
  var SPRITE_BOX = {
    w: 64,
    h: 60,
    ox: 32,
    oy: 52
  };
  function createRenderer(canvas) {
    const ctx = canvas.getContext("2d", {
      alpha: false
    });
    if (!ctx) throw new Error("no canvas");
    let quality = "high";
    let view = {
      s: 1,
      ox: 0,
      oy: 0,
      dpr: 1,
      cw: 1,
      ch: 1
    };
    let layers = {};
    let sprites = /* @__PURE__ */ new Map();
    const glowCache = /* @__PURE__ */ new Map();
    function computeView(cw, ch, dpr) {
      const landscape = cw > ch * 0.95;
      const y0 = landscape ? 44 : -30, y1 = landscape ? 860 : 965;
      const s = Math.min(cw / W, ch / (y1 - y0));
      const ox = (cw - W * s) / 2;
      const extra = ch - (y1 - y0) * s;
      const oy = extra * 0.3 - y0 * s;
      return {
        s,
        ox,
        oy,
        dpr,
        cw,
        ch,
        landscape
      };
    }
    function resize() {
      const r = canvas.getBoundingClientRect();
      const cw = Math.max(1, Math.round(r.width)), ch = Math.max(1, Math.round(r.height));
      if (r.width < 2 || r.height < 2) return false;
      const maxDpr = quality === "low" ? 1 : quality === "medium" ? 1.5 : 2;
      const dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      view = computeView(cw, ch, dpr);
      layers = {};
      sprites = /* @__PURE__ */ new Map();
      glowCache.clear();
      return true;
    }
    function layer(key, make) {
      if (!layers[key]) layers[key] = make();
      return layers[key];
    }
    function invalidateFront() {
      for (const k of Object.keys(layers)) if (k.startsWith("front")) delete layers[k];
    }
    function sprite(type, variant, door, flash, frame) {
      const key = type + variant + (door ? "d" : "") + (flash ? "f" : "") + frame;
      let c = sprites.get(key);
      if (c) return c;
      const S = ({
        walker: 1,
        runner: 0.88,
        shield: 1.04,
        brute: 1.55,
        boss: 2.3
      }[type] || 1) * 1.2;
      const k = view.s * view.dpr;
      c = makeCanvas(SPRITE_BOX.w * S * k, SPRITE_BOX.h * S * k);
      const g = c.getContext("2d");
      g.setTransform(k, 0, 0, k, SPRITE_BOX.ox * S * k, SPRITE_BOX.oy * S * k);
      drawZombie(g, type, frame, variant, {
        door,
        flash
      });
      c.S = S;
      sprites.set(key, c);
      return c;
    }
    function glow(color, r = 32) {
      const key = color + r;
      let c = glowCache.get(key);
      if (c) return c;
      c = makeCanvas(r * 2, r * 2);
      const g = c.getContext("2d");
      const grad = g.createRadialGradient(r, r, 0, r, r, r);
      grad.addColorStop(0, color);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, r * 2, r * 2);
      glowCache.set(key, c);
      return c;
    }
    function drawGlow(color, x, y, r, a = 1) {
      if (quality === "low") return;
      const g = glow(color);
      ctx.globalAlpha = a;
      ctx.globalCompositeOperation = "lighter";
      ctx.drawImage(g, x - r, y - r, r * 2, r * 2);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    }
    function draw(sc) {
      const k = view.s * view.dpr;
      const light = sc.light;
      const era = sc.era;
      const t2 = sc.t;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const shx = (sc.shake?.x || 0) * k, shy = (sc.shake?.y || 0) * k;
      if (light < 1) ctx.drawImage(layer("groundDay", () => renderGround(view, false)), shx, shy);
      if (light > 0) {
        ctx.globalAlpha = light;
        ctx.drawImage(layer("groundNight", () => renderGround(view, true)), shx, shy);
        ctx.globalAlpha = 1;
      }
      ctx.setTransform(k, 0, 0, k, view.ox * view.dpr + shx, view.oy * view.dpr + shy);
      const N = sc.night;
      const castle = sc.castle;
      for (let i = 0; i < TRAPS.length; i++) {
        const lvl = castle.traps[i];
        const tr = TRAPS[i];
        if (lvl > 0) drawTrap(tr, era, lvl, N ? N.traps.find((x) => x.i === i)?.hot || 0 : 0, t2);
        if (sc.trapOpen?.[i] && lvl === 0 && sc.showPlus) plus(tr.x, tr.y, sc.glowTraps?.includes(i), t2, "#ffb347");
      }
      PLOTS.forEach((p, i) => {
        if (!castle.plots[i] && sc.showPlus) plus(p.x, p.y, sc.glowPlots?.includes(i), t2, "#ffffff");
        else if (sc.glowPlots?.includes(i)) ring(p.x, p.y, PLOT_R + 6 + Math.sin(t2 * 6) * 3, "#ffe14d");
      });
      if (sc.glowGate) ring(GATE.x, GATE.y - 10, 50 + Math.sin(t2 * 6) * 4, "#ffe14d");
      for (const rg of sc.ranges || []) {
        ctx.fillStyle = FX.range;
        ellipse(ctx, rg.x, rg.y, rg.r, rg.r);
        ctx.fill();
        ctx.strokeStyle = FX.rangeEdge;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([
          6,
          5
        ]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (sc.laneFlash) for (const [lane, until] of Object.entries(sc.laneFlash)) {
        if (until < t2) continue;
        const on = Math.floor(t2 * 8) % 2 === 0;
        if (!on) continue;
        const p = LANE_POINTS[lane][0];
        ctx.fillStyle = "rgba(255,43,85,0.35)";
        ctx.fillRect(p[0] - 26, -60, 52, 150);
      }
      for (const sh of sc.shadows || []) {
        if (sh.until < t2) continue;
        const p = LANE_POINTS[sh.lane][0];
        const a = Math.min(1, (sh.until - t2) * 1.5) * (sh.big ? 0.5 : 0.35);
        ctx.fillStyle = `rgba(0,0,0,${a})`;
        ellipse(ctx, p[0], 30 + Math.sin(t2 * 3) * 4, sh.big ? 70 : 40, sh.big ? 26 : 15);
        ctx.fill();
      }
      for (const lane of sc.newLanes || []) laneArrow(lane, t2);
      const items = [];
      if (N) for (const z of N.zombies) items.push({
        y: z.y,
        kind: "z",
        o: z
      });
      castle.plots.forEach((p, i) => {
        if (p) items.push({
          y: PLOTS[i].y,
          kind: "t",
          o: p,
          i
        });
      });
      if (N) for (const g of N.guards) items.push({
        y: g.y,
        kind: "g",
        o: g
      });
      else for (let i = 0; i < guardCount(castle); i++) items.push({
        y: GUARD_SLOTS[[
          1,
          0,
          2
        ][i]].y,
        kind: "g",
        o: {
          x: GUARD_SLOTS[[
            1,
            0,
            2
          ][i]].x,
          y: GUARD_SLOTS[[
            1,
            0,
            2
          ][i]].y,
          state: "ready",
          swing: 0
        }
      });
      items.sort((a, b) => a.y - b.y);
      for (const it of items) {
        if (it.kind === "z") drawZ(it.o, t2, sc);
        else if (it.kind === "t") {
          const tw = N ? N.towers.find((x) => x.i === it.i) : null;
          let crew = tw ? tw.crew : null;
          if (!crew) {
            const tier = TOWERS[it.o.kind][era];
            const n = tier.crew[Math.min(it.o.lvl, tier.crew.length) - 1];
            crew = Array.from({
              length: n
            }, (_, k2) => ({
              angle: -Math.PI / 2 + Math.sin(t2 * 0.7 + it.i + k2 * 1.3) * 0.3,
              fireT: 9
            }));
          }
          ctx.save();
          ctx.translate(PLOTS[it.i].x, PLOTS[it.i].y);
          drawTower(ctx, it.o.kind, era, it.o.lvl, crew, light > 0.5);
          ctx.restore();
          if (tw && tw.fireT < 0.1 && light > 0.3) drawGlow(FX.arrowGlow, PLOTS[it.i].x, PLOTS[it.i].y - 50, 22, 0.6);
        } else {
          const g = it.o;
          const sl = {
            x: g.x,
            y: g.y
          };
          let gx = sl.x, gy = sl.y;
          if (g.state === "fight" && g.target && !g.target.dead) {
            gx += (g.target.x - gx) * 0.55;
            gy += (g.target.y + 8 - gy) * 0.55;
          }
          ctx.save();
          ctx.translate(gx, gy);
          drawGuard(ctx, era, g.state, g.swing || 0, g.state === "down");
          ctx.restore();
          if (g.state === "down" && N) {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(gx, gy - 16, 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - g.t / N.guardRespawn));
            ctx.stroke();
          }
        }
      }
      if (N) {
        for (const b of N.bolts) {
          const dx = b.target.x - b.x0, dy = b.target.y - b.y0, l = Math.hypot(dx, dy) || 1;
          ctx.strokeStyle = era === 0 ? "#f2e2c0" : era === 2 ? "#ffe680" : "#c9ccd8";
          ctx.lineWidth = era === 2 ? 2 : 1.6;
          ctx.beginPath();
          ctx.moveTo(b.x - dx / l * 7, b.y - 30 * (1 - b.t / b.T) - dy / l * 7);
          ctx.lineTo(b.x, b.y - 30 * (1 - b.t / b.T));
          ctx.stroke();
        }
        for (const l of N.lobs) {
          if (l.t < 0) continue;
          const p = arrowAt(l, l.t, tmpA);
          ctx.fillStyle = "rgba(0,0,0,0.25)";
          ellipse(ctx, p.x, p.y, 5, 2.5);
          ctx.fill();
          if (l.kind === "spear") {
            const q = arrowAt(l, Math.min(l.T, l.t + 0.04), tmpB);
            const a = Math.atan2(q.y - q.z - (p.y - p.z), q.x - p.x);
            ctx.save();
            ctx.translate(p.x, p.y - p.z);
            ctx.rotate(a);
            ctx.fillStyle = "#d8c9a8";
            ctx.fillRect(-12, -1, 18, 2);
            ctx.fillStyle = "#c9ccd8";
            ctx.beginPath();
            ctx.moveTo(6, -3);
            ctx.lineTo(12, 0);
            ctx.lineTo(6, 3);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          } else if (l.kind === "ball" || l.kind === "shell") {
            ctx.fillStyle = "#1e1e28";
            circle(ctx, p.x, p.y - p.z, l.kind === "shell" ? 4 : 5);
            ctx.fill();
            if (l.kind === "shell" && light > 0.3) drawGlow("rgba(255,200,80,0.5)", p.x, p.y - p.z, 10, 0.6);
          } else if (l.kind === "shards") {
            ctx.fillStyle = "#5a6470";
            circle(ctx, p.x, p.y - p.z, 7);
            ctx.fill();
            ctx.fillStyle = "#ffd21f";
            ctx.fillRect(p.x - 7, p.y - p.z - 1.5, 14, 3);
            drawGlow("rgba(120,240,255,0.6)", p.x, p.y - p.z, 22);
          } else {
            ctx.fillStyle = l.kind === "pot" ? "#6b4423" : FX.arrow;
            circle(ctx, p.x, p.y - p.z, l.kind === "pot" ? 7 : 3);
            ctx.fill();
            drawGlow(FX.arrowGlow, p.x, p.y - p.z, l.kind === "pot" ? 26 : 14);
          }
        }
        for (const a of N.arrows) drawArrow(a, light, sc.skin?.trail, t2);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const bn = sc.skin?.banner || null;
      const fd = layer("frontDay" + era + "_" + sc.city + bn, () => renderFront(view, era, sc.city, false, bn));
      if (light < 1) ctx.drawImage(fd.canvas, shx, fd.top + shy);
      if (light > 0) {
        const fnl = layer("frontNight" + era + "_" + sc.city + bn, () => renderFront(view, era, sc.city, true, bn));
        ctx.globalAlpha = light;
        ctx.drawImage(fnl.canvas, shx, fnl.top + shy);
        ctx.globalAlpha = 1;
      }
      ctx.setTransform(k, 0, 0, k, view.ox * view.dpr + shx, view.oy * view.dpr + shy);
      drawGate(sc, era, light, t2);
      if (sc.grow) {
        const s = CITY_SLOTS[sc.grow.i % CITY_SLOTS.length];
        ctx.save();
        ctx.translate(s.x, s.y);
        if (sc.grow.k < 1) scaffold(0, 0, 40, 40, sc.grow.k);
        else drawHouse(ctx, sc.grow.i, era, Math.min(1, 0.6 + (sc.grow.pop || 0) * 0.4));
        ctx.restore();
      }
      if (light > 0.2) torches(light, t2, era);
      ctx.save();
      ctx.translate(HERO.x, HERO.y - HERO.z);
      drawHero(ctx, era, sc.hero.pose, sc.hero);
      ctx.restore();
      if (sc.aim?.on) drawAim(sc.aim, light, t2);
      drawParticles(sc.particles, light);
      if (sc.eraScene > 0) scaffold(270, WALL.near, 560, 120, sc.eraScene);
      if (sc.warnings) warningBar(sc.warnings, t2);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (light > 0.05) vignette(light);
      if (sc.rays > 0) rays(sc.rays, t2);
      if (sc.flash > 0) {
        ctx.fillStyle = `rgba(255,255,255,${sc.flash})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
    const tmpA = {}, tmpB = {};
    function guardCount(castle) {
      return [
        0,
        1,
        2,
        2,
        3,
        3,
        3,
        3,
        3
      ][Math.min(castle.guards, 8)];
    }
    function plus(x, y, hot, t2, color) {
      const a = hot ? 0.9 : 0.55;
      ctx.globalAlpha = a;
      ctx.fillStyle = color;
      const s = hot ? 1 + Math.sin(t2 * 7) * 0.15 : 1;
      ctx.fillRect(x - 9 * s, y - 2.5 * s, 18 * s, 5 * s);
      ctx.fillRect(x - 2.5 * s, y - 9 * s, 5 * s, 18 * s);
      ctx.globalAlpha = 1;
      if (hot) ring(x, y, PLOT_R + 5 + Math.sin(t2 * 6) * 3, "#ffe14d");
    }
    function ring(x, y, r, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ellipse(ctx, x, y, r, r * 0.62);
      ctx.stroke();
    }
    function laneArrow(lane, t2) {
      const p = LANE_POINTS[lane];
      const y = 60 + t2 * 120 % 140;
      const x = p[0][0];
      ctx.fillStyle = "rgba(255,225,77,0.85)";
      ctx.beginPath();
      ctx.moveTo(x - 16, y);
      ctx.lineTo(x + 16, y);
      ctx.lineTo(x, y + 18);
      ctx.closePath();
      ctx.fill();
    }
    function drawTrap(tr, era, lvl, hot, t2) {
      const x = tr.x, y = tr.y, w = tr.w, h = tr.h;
      if (era === 0) {
        ctx.fillStyle = "#4a2f1a";
        rr(ctx, x - w / 2, y - h / 2, w, h, 5);
        ctx.fill();
        ctx.fillStyle = "#2b1a0e";
        rr(ctx, x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, 4);
        ctx.fill();
        const up = hot > 0 ? 1 : 0.55;
        ctx.fillStyle = "#d9d9e6";
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
          const sx = x - w / 2 + 8 + c * ((w - 16) / 3), sy = y - h / 2 + 12 + r * ((h - 20) / 2);
          ctx.beginPath();
          ctx.moveTo(sx - 3, sy);
          ctx.lineTo(sx, sy - 7 * up - lvl);
          ctx.lineTo(sx + 3, sy);
          ctx.closePath();
          ctx.fill();
        }
      } else if (era === 2) {
        ctx.fillStyle = "rgba(40,40,50,0.35)";
        rr(ctx, x - w / 2, y - h / 2, w, h, 6);
        ctx.fill();
        for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
          const mx = x - w / 4 + c * (w / 2), my = y - h / 4 + r * (h / 2);
          ctx.fillStyle = "#3f4852";
          ellipse(ctx, mx, my, 8, 5);
          ctx.fill();
          ctx.fillStyle = "#7f8a96";
          ellipse(ctx, mx, my - 1.5, 6, 3.5);
          ctx.fill();
          const on = Math.floor(t2 * 2 + r + c) % 2 === 0;
          ctx.fillStyle = on ? "#ff3b3b" : "#5a1a1a";
          circle(ctx, mx, my - 2, 1.6);
          ctx.fill();
        }
        if (hot > 0 && Math.floor(t2 * 12) % 3 === 0) {
          drawGlow("rgba(255,220,120,0.8)", x, y, 40, 0.8);
        }
      } else {
        ctx.fillStyle = "#121018";
        rr(ctx, x - w / 2, y - h / 2, w, h, 8);
        ctx.fill();
        ctx.fillStyle = "rgba(120,110,160,0.35)";
        ellipse(ctx, x - 6, y - 8, 10, 4);
        ctx.fill();
        if (hot > 0) {
          for (let i = 0; i < 5; i++) {
            const fx = x - w / 2 + 6 + i * (w - 12) / 4, fh = 10 + Math.sin(t2 * 13 + i) * 4;
            ctx.fillStyle = FX.fire;
            ctx.beginPath();
            ctx.moveTo(fx - 4, y + 6);
            ctx.quadraticCurveTo(fx, y + 6 - fh * 2, fx + 4, y + 6);
            ctx.fill();
          }
          drawGlow(FX.torchGlow, x, y, 40, 0.8);
        }
      }
      ctx.fillStyle = "#ffe14d";
      for (let i = 0; i < lvl; i++) {
        circle(ctx, x - (lvl - 1) * 4 + i * 8, y + h / 2 + 5, 2);
        ctx.fill();
      }
    }
    function drawZ(z, t2, sc) {
      const frame = z.state === "walk" ? Math.floor((z.age * z.speed * 0.11 + z.id) % 4) : Math.floor((z.age * 3 + z.id) % 2) * 2;
      const door = z.type === "shield" && z.shield > 0;
      const img = sprite(z.type, z.id % 4, door, z.flash > 0, frame);
      const S = img.S;
      const k = 1 / (view.s * view.dpr);
      let lunge = 0;
      if (z.state !== "walk") lunge = Math.max(0, Math.sin((1 - z.atk / z.rate) * Math.PI)) * 4;
      const spawnFade = Math.min(1, z.age * 2);
      ctx.globalAlpha = spawnFade;
      ctx.drawImage(img, z.x - SPRITE_BOX.ox * S, z.y - SPRITE_BOX.oy * S + lunge, img.width * k, img.height * k);
      ctx.globalAlpha = 1;
      if (sc.light > 0.3) {
        const hy = z.y - z.def.h * (z.boss ? 1 : 1) + z.def.head;
        drawGlow(ZOMBIE.eyeGlow, z.x, hy - 2, z.def.head * 1.4, 0.55);
      }
      if (z.burnT > 0) {
        drawGlow(FX.torchGlow, z.x, z.y - z.def.h * 0.5, z.def.r * 2.4, 0.7);
      }
      if ((z.type === "brute" || z.type === "shield") && z.hp < z.max) {
        const w = z.def.r * 2, y = z.y - z.def.h - 10;
        ctx.fillStyle = "rgba(0,0,0,0.5)";
        ctx.fillRect(z.x - w / 2, y, w, 4);
        ctx.fillStyle = "#ff4d6d";
        ctx.fillRect(z.x - w / 2, y, w * Math.max(0, z.hp / z.max), 4);
      }
    }
    function drawArrow(a, light, trail, t2) {
      const tc = trail === "rainbow" ? `hsl(${t2 * 360 % 360},100%,60%)` : trail;
      const p = arrowAt(a, a.t, tmpA);
      const q = arrowAt(a, Math.max(0, a.t - 0.05), tmpB);
      const x1 = p.x, y1 = p.y - p.z, x0 = q.x, y0 = q.y - q.z;
      const ang = Math.atan2(y1 - y0, x1 - x0);
      ctx.fillStyle = "rgba(0,0,0,0.2)";
      ellipse(ctx, p.x, p.y, 4, 1.6);
      ctx.fill();
      if (light > 0.2 || tc) {
        ctx.globalAlpha = tc ? 0.75 : 0.45;
        ctx.strokeStyle = tc || "rgb(255,150,40)";
        ctx.lineWidth = tc ? 5 : 4;
        ctx.lineCap = "round";
        const q2 = arrowAt(a, Math.max(0, a.t - 0.12), tmpB);
        ctx.beginPath();
        ctx.moveTo(tc ? q2.x : x0, tc ? q2.y - q2.z : y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(ang);
      ctx.fillStyle = "#f2e2c0";
      ctx.fillRect(-14, -1, 14, 2);
      ctx.fillStyle = FX.arrow;
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.lineTo(6, 0);
      ctx.lineTo(0, 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ff6a6a";
      ctx.fillRect(-15, -2.5, 4, 5);
      ctx.restore();
      if (light > 0.2) drawGlow(FX.arrowGlow, x1, y1, 16, 0.9);
    }
    function drawGate(sc, era, light, t2) {
      const E = ERA[era];
      const g = sc.gate || {
        crack: 0,
        shake: 0,
        broken: false
      };
      const x = GATE.x + (g.shake || 0) * Math.sin(t2 * 60) * 2, y = GATE.y, w = GATE.w, h = GATE.h;
      if (g.broken) {
        ctx.fillStyle = E.wallDark;
        ctx.save();
        ctx.translate(x, y);
        ctx.transform(1, 0, -0.2, 0.3, 0, 0);
        rr(ctx, -w / 2, -h, w, h, 3);
        ctx.fill();
        ctx.restore();
        return;
      }
      ctx.fillStyle = E.wallDark;
      rr(ctx, x - w / 2 - 3, y - h - 3, w + 6, h + 3, 4);
      ctx.fill();
      ctx.fillStyle = era === 0 ? "#8a5526" : era === 2 ? "#5f6b78" : "#6b4423";
      rr(ctx, x - w / 2, y - h, w, h, 3);
      ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      for (let i = 1; i < 6; i++) ctx.fillRect(x - w / 2 + i * w / 6, y - h, 1.4, h);
      ctx.fillStyle = era === 0 ? "#5a5a6a" : era === 2 ? "#ffd21f" : "#c9ccd8";
      ctx.fillRect(x - w / 2, y - h + 6, w, 3);
      ctx.fillRect(x - w / 2, y - 9, w, 3);
      ctx.strokeStyle = "#1a0c06";
      ctx.lineWidth = 1.8;
      ctx.lineCap = "round";
      const cr = g.crack || 0;
      ctx.beginPath();
      if (cr >= 1) {
        ctx.moveTo(x - 10, y - h);
        ctx.lineTo(x - 4, y - h + 9);
        ctx.lineTo(x - 12, y - h + 16);
      }
      if (cr >= 2) {
        ctx.moveTo(x + 18, y - h + 2);
        ctx.lineTo(x + 10, y - 14);
        ctx.lineTo(x + 20, y - 4);
        ctx.moveTo(x - 4, y - h + 9);
        ctx.lineTo(x + 6, y - h + 20);
      }
      if (cr >= 3) {
        ctx.moveTo(x - 30, y - 12);
        ctx.lineTo(x - 18, y - 18);
        ctx.lineTo(x - 6, y - 6);
        ctx.moveTo(x + 2, y - 2);
        ctx.lineTo(x + 4, y - h + 4);
      }
      ctx.stroke();
    }
    function torches(light, t2, era) {
      if (era === 2) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (const [i, sx] of [
          [
            0,
            GATE.x - 48
          ],
          [
            1,
            GATE.x + 48
          ]
        ]) {
          const sy = WALL.far - WALL.h - 46;
          const a = -Math.PI / 2 + Math.sin(t2 * 0.45 + i * 2.2) * 0.75;
          const len = 640, half = 0.11;
          const g = ctx.createLinearGradient(sx, sy, sx + Math.cos(a) * len, sy + Math.sin(a) * len);
          g.addColorStop(0, `rgba(120,240,255,${0.32 * light})`);
          g.addColorStop(1, "rgba(120,240,255,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + Math.cos(a - half) * len, sy + Math.sin(a - half) * len);
          ctx.lineTo(sx + Math.cos(a + half) * len, sy + Math.sin(a + half) * len);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        for (const x of [
          40,
          140,
          400,
          500
        ]) drawGlow("rgba(120,240,255,0.45)", x, WALL.far - WALL.h - 10, 26, light);
        return;
      }
      const xs = [
        40,
        140,
        205,
        335,
        400,
        500
      ];
      for (const [i, x] of xs.entries()) {
        const y = WALL.far - WALL.h - 6;
        const f = 1 + Math.sin(t2 * 11 + i * 2) * 0.12 + Math.sin(t2 * 23 + i) * 0.06;
        ctx.fillStyle = "#5a3a22";
        ctx.fillRect(x - 1.5, y - 10, 3, 12);
        ctx.fillStyle = FX.fire;
        circle(ctx, x, y - 13, 4 * f);
        ctx.fill();
        ctx.fillStyle = FX.fireCore;
        circle(ctx, x, y - 13, 2 * f);
        ctx.fill();
        drawGlow(FX.torchGlow, x, y - 12, 46 * f, light * 0.9);
      }
    }
    function drawAim(aim, light, t2) {
      const from = {
        x: HERO.x,
        y: HERO.y,
        z: HERO.z + 20
      };
      const dx = aim.x - from.x, dy = aim.y - from.y, dist = Math.hypot(dx, dy);
      const arc = 14 + dist * 0.16;
      ctx.fillStyle = aim.ok ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.45)";
      const n = Math.max(6, Math.floor(dist / 22));
      for (let i = 1; i < n; i++) {
        const u = i / n;
        const x = from.x + dx * u, y = from.y + dy * u, z = from.z * (1 - u) + arc * 4 * u * (1 - u);
        circle(ctx, x, y - z, 2.2 - u * 0.6);
        ctx.fill();
      }
      const r = 12 + Math.sin(t2 * 10) * 1.2;
      ctx.strokeStyle = aim.head ? "#ffe14d" : aim.ok ? "#ffffff" : "rgba(255,255,255,0.6)";
      ctx.lineWidth = 2.5;
      circle(ctx, aim.x, aim.y, r);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(aim.x - r - 5, aim.y);
      ctx.lineTo(aim.x - r + 4, aim.y);
      ctx.moveTo(aim.x + r - 4, aim.y);
      ctx.lineTo(aim.x + r + 5, aim.y);
      ctx.moveTo(aim.x, aim.y - r - 5);
      ctx.lineTo(aim.x, aim.y - r + 4);
      ctx.moveTo(aim.x, aim.y + r - 4);
      ctx.lineTo(aim.x, aim.y + r + 5);
      ctx.stroke();
      if (aim.target) {
        const z = aim.target;
        ctx.strokeStyle = aim.head ? "#ffe14d" : "rgba(255,255,255,0.8)";
        ctx.lineWidth = 2;
        if (aim.head) {
          circle(ctx, z.x, z.y - z.def.h + z.def.head, z.def.head + 3);
          ctx.stroke();
        } else {
          ellipse(ctx, z.x, z.y + 1, z.def.r + 4, 5);
          ctx.stroke();
        }
      }
    }
    function drawParticles(ps, light) {
      if (!ps) return;
      for (const p of ps.pool) {
        if (!p.alive) continue;
        const a = 1 - p.t / p.life;
        const y = p.y - p.z;
        switch (p.kind) {
          case "puff":
            ctx.globalAlpha = a * 0.75;
            ctx.fillStyle = p.color;
            circle(ctx, p.x, y, Math.max(0.5, p.size));
            ctx.fill();
            break;
          case "spark":
            ctx.globalAlpha = a;
            ctx.fillStyle = p.color;
            circle(ctx, p.x, y, p.size);
            ctx.fill();
            if (light > 0.3) {
              ctx.globalAlpha = 1;
              drawGlow(FX.arrowGlow, p.x, y, p.size * 5, a * 0.5);
            }
            break;
          case "chip":
            ctx.globalAlpha = a;
            ctx.fillStyle = p.color;
            ctx.save();
            ctx.translate(p.x, y);
            ctx.rotate(p.rot);
            ctx.fillRect(-p.size, -p.size / 2, p.size * 2, p.size);
            ctx.restore();
            break;
          case "flame":
            ctx.globalAlpha = a;
            ctx.fillStyle = a > 0.5 ? FX.fireCore : FX.fire;
            circle(ctx, p.x, y, Math.max(0.5, p.size));
            ctx.fill();
            ctx.globalAlpha = 1;
            drawGlow(FX.torchGlow, p.x, y, p.size * 4, a * 0.6);
            break;
          case "ring":
            ctx.globalAlpha = a;
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 3;
            ellipse(ctx, p.x, p.y, p.size, p.size * 0.62);
            ctx.stroke();
            break;
          case "coin":
            ctx.globalAlpha = 1;
            ctx.fillStyle = FX.coinDark;
            ellipse(ctx, p.x, y + 0.8, p.size, p.size * Math.abs(Math.cos(p.t * 9)) + 1);
            ctx.fill();
            ctx.fillStyle = FX.coin;
            ellipse(ctx, p.x, y, p.size, p.size * Math.abs(Math.cos(p.t * 9)) + 1);
            ctx.fill();
            if (light > 0.3) drawGlow("rgba(255,210,60,0.5)", p.x, y, 12, 0.6);
            break;
          case "text": {
            const s = p.size * (p.t < 0.12 ? 0.6 + p.t / 0.12 * 0.6 : 1.2 - Math.min(0.2, p.t - 0.12));
            ctx.globalAlpha = Math.min(1, a * 2);
            ctx.font = `${s}px 'Lilita One', sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.lineWidth = s * 0.22;
            ctx.strokeStyle = "#1a0a2e";
            ctx.strokeText(p.text, p.x, y);
            ctx.fillStyle = p.color;
            ctx.fillText(p.text, p.x, y);
            break;
          }
          default:
            ctx.globalAlpha = a;
            ctx.fillStyle = p.color;
            circle(ctx, p.x, y, p.size);
            ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    function scaffold(x, y, w, h, k) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, k * 3) * (k > 0.85 ? (1 - k) / 0.15 : 1);
      ctx.strokeStyle = "#c98a46";
      ctx.lineWidth = 2.4;
      const cols = Math.max(2, Math.round(w / 30));
      ctx.beginPath();
      for (let i = 0; i <= cols; i++) {
        const sx = x - w / 2 + i * w / cols;
        ctx.moveTo(sx, y);
        ctx.lineTo(sx, y - h * Math.min(1, k * 2));
      }
      for (let j = 1; j <= 3; j++) {
        const sy = y - h * j / 3.2;
        if (k * 2 > j / 3) {
          ctx.moveTo(x - w / 2, sy);
          ctx.lineTo(x + w / 2, sy);
        }
      }
      ctx.stroke();
      ctx.restore();
    }
    function warningBar(ws, t2) {
      for (const w of ws) {
        const x = LANE_POINTS[w.lane][0][0];
        const y = 14;
        const urgent = w.in < 1;
        ctx.fillStyle = w.type === "runner" ? "rgba(255,43,85,0.85)" : w.type === "boss" ? "rgba(255,138,31,0.9)" : "rgba(20,14,50,0.75)";
        rr(ctx, x - 17, y - 15, 34, 30, 9);
        ctx.fill();
        ctx.strokeStyle = urgent && Math.floor(t2 * 8) % 2 ? "#ffffff" : "rgba(255,255,255,0.4)";
        ctx.lineWidth = 2;
        rr(ctx, x - 17, y - 15, 34, 30, 9);
        ctx.stroke();
        ctx.save();
        ctx.translate(x, y + 13);
        const S = {
          walker: 0.62,
          runner: 0.62,
          shield: 0.58,
          brute: 0.42,
          boss: 0.3
        }[w.type] || 0.6;
        ctx.scale(S, S);
        drawZombie(ctx, w.type, 0, 0, {
          door: w.type === "shield"
        });
        ctx.restore();
      }
    }
    function vignette(light) {
      const v = layer("vignette", () => {
        const c = makeCanvas(canvas.width, canvas.height);
        const g = c.getContext("2d");
        const grad = g.createRadialGradient(c.width / 2, c.height * 0.55, Math.min(c.width, c.height) * 0.3, c.width / 2, c.height * 0.55, Math.max(c.width, c.height) * 0.75);
        grad.addColorStop(0, "rgba(10,5,40,0)");
        grad.addColorStop(1, "rgba(10,5,40,0.65)");
        g.fillStyle = grad;
        g.fillRect(0, 0, c.width, c.height);
        return c;
      });
      ctx.globalAlpha = light;
      ctx.drawImage(v, 0, 0);
      ctx.globalAlpha = 1;
    }
    function rays(k, t2) {
      const w = canvas.width, h = canvas.height;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const a = Math.sin(Math.min(1, k) * Math.PI) * 0.5;
      for (let i = 0; i < 5; i++) {
        const x = ((k * 0.9 + i * 0.22) % 1.3 - 0.15) * w;
        ctx.fillStyle = `rgba(255,200,120,${a * (0.35 + i % 2 * 0.2)})`;
        ctx.beginPath();
        ctx.moveTo(x, -10);
        ctx.lineTo(x + w * 0.08, -10);
        ctx.lineTo(x - w * 0.25, h + 10);
        ctx.lineTo(x - w * 0.4, h + 10);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    return {
      get view() {
        return view;
      },
      get quality() {
        return quality;
      },
      resize,
      draw,
      invalidateFront,
      setQuality(q) {
        quality = q;
        resize();
      },
      // screen (CSS px relative to the canvas) → ground point in world units
      toWorld(px, py) {
        return {
          x: (px - view.ox) / view.s,
          y: (py - view.oy) / view.s
        };
      },
      toScreen(x, y, z = 0) {
        return {
          x: view.ox + x * view.s,
          y: view.oy + (y - z) * view.s
        };
      },
      get scale() {
        return view.s;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/render/particles.js
  var MAX = 700;
  function createParticles() {
    const pool = [];
    for (let i = 0; i < MAX; i++) pool.push({
      alive: false
    });
    let budget = 1;
    function spawn(o) {
      if (o.kind !== "coin" && o.kind !== "text" && Math.random() > budget) return null;
      for (const p of pool) {
        if (p.alive) continue;
        Object.assign(p, {
          alive: true,
          x: 0,
          y: 0,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          g: 0,
          drag: 0,
          t: 0,
          life: 1,
          size: 3,
          grow: 0,
          color: "#fff",
          kind: "dot",
          text: "",
          glow: false,
          rot: 0,
          vr: 0,
          tx: 0,
          ty: 0,
          onArrive: null
        }, o);
        return p;
      }
      return null;
    }
    return {
      pool,
      setBudget(v) {
        budget = v;
      },
      spawn,
      clear() {
        for (const p of pool) p.alive = false;
      },
      count() {
        let n = 0;
        for (const p of pool) if (p.alive) n++;
        return n;
      },
      update(dt) {
        for (const p of pool) {
          if (!p.alive) continue;
          p.t += dt;
          if (p.t >= p.life) {
            p.alive = false;
            if (p.onArrive) p.onArrive(p);
            continue;
          }
          if (p.kind === "coin") {
            const u = p.t / p.life, e = u * u * (3 - 2 * u);
            p.x = p.x0 + (p.tx - p.x0) * e;
            p.y = p.y0 + (p.ty - p.y0) * e;
            p.z = 10 + Math.sin(u * Math.PI) * p.arc;
            continue;
          }
          p.vx *= 1 - p.drag * dt;
          p.vy *= 1 - p.drag * dt;
          p.vz -= p.g * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;
          if (p.z < 0 && p.g) {
            p.z = 0;
            p.vz *= -0.35;
            p.vx *= 0.6;
            p.vy *= 0.6;
          }
          p.size += p.grow * dt;
          p.rot += p.vr * dt;
        }
      },
      // Burst helpers
      dust(x, y, color, n = 12, big = 1) {
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2, v = (20 + Math.random() * 50) * big;
          spawn({
            kind: "puff",
            x: x + Math.cos(a) * 4,
            y: y + Math.sin(a) * 3,
            z: 6 + Math.random() * 20 * big,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v * 0.6,
            vz: 10 + Math.random() * 30,
            drag: 3,
            size: (5 + Math.random() * 6) * big,
            grow: 10 * big,
            life: 0.5 + Math.random() * 0.5,
            color
          });
        }
      },
      sparks(x, y, z, color, n = 8, speed = 120) {
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2, v = speed * (0.4 + Math.random() * 0.8);
          spawn({
            kind: "spark",
            x,
            y,
            z,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v * 0.6,
            vz: 40 + Math.random() * 90,
            g: 260,
            drag: 1.5,
            size: 1.6 + Math.random() * 1.4,
            life: 0.3 + Math.random() * 0.35,
            color,
            glow: true
          });
        }
      },
      chips(x, y, z, color, n = 6) {
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 90;
          spawn({
            kind: "chip",
            x,
            y,
            z,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v * 0.5,
            vz: 60 + Math.random() * 90,
            g: 320,
            drag: 0.8,
            size: 2 + Math.random() * 2.5,
            life: 0.7 + Math.random() * 0.5,
            color,
            vr: (Math.random() - 0.5) * 20
          });
        }
      },
      fire(x, y, r, n = 14) {
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2, d = Math.random() * r;
          spawn({
            kind: "flame",
            x: x + Math.cos(a) * d,
            y: y + Math.sin(a) * d * 0.7,
            z: Math.random() * 6,
            vz: 30 + Math.random() * 40,
            drag: 1,
            size: 4 + Math.random() * 5,
            grow: -4,
            life: 0.4 + Math.random() * 0.5,
            glow: true
          });
        }
      },
      smoke(x, y, z, n = 6, size = 8) {
        for (let i = 0; i < n; i++) spawn({
          kind: "puff",
          x: x + (Math.random() - 0.5) * 10,
          y,
          z,
          vx: (Math.random() - 0.5) * 20,
          vz: 20 + Math.random() * 20,
          drag: 1,
          size,
          grow: 14,
          life: 0.8 + Math.random() * 0.6,
          color: "rgba(90,90,110,0.5)"
        });
      },
      ring(x, y, r, color, life = 0.45) {
        spawn({
          kind: "ring",
          x,
          y,
          size: r * 0.3,
          grow: r * 1.6 / life,
          life,
          color
        });
      },
      text(x, y, z, text, color, size = 18, life = 1) {
        spawn({
          kind: "text",
          x,
          y,
          z,
          vz: 30,
          drag: 2,
          text,
          color,
          size,
          life
        });
      },
      coin(x, y, tx, ty, delay = 0, onArrive) {
        spawn({
          kind: "coin",
          x0: x,
          y0: y,
          x,
          y,
          tx,
          ty,
          arc: 60 + Math.random() * 40,
          life: 0.75 + delay,
          size: 4.5,
          onArrive
        });
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/audio/music.js
  var NIGHT2 = [
    {
      bpm: 96,
      wave: "triangle",
      chords: [
        [
          62,
          65,
          69
        ],
        [
          60,
          64,
          67
        ],
        [
          58,
          62,
          65
        ],
        [
          60,
          64,
          69
        ]
      ],
      bass: [
        38,
        36,
        34,
        36
      ],
      melody: [
        [
          0,
          74,
          2
        ],
        [
          2,
          76,
          2
        ],
        [
          4,
          77,
          3
        ],
        [
          7,
          76,
          1
        ],
        [
          8,
          74,
          4
        ],
        [
          12,
          72,
          2
        ],
        [
          14,
          69,
          2
        ],
        [
          16,
          72,
          2
        ],
        [
          18,
          74,
          2
        ],
        [
          20,
          76,
          4
        ],
        [
          24,
          74,
          2
        ],
        [
          26,
          72,
          2
        ],
        [
          28,
          74,
          4
        ],
        [
          32,
          77,
          2
        ],
        [
          34,
          79,
          2
        ],
        [
          36,
          81,
          3
        ],
        [
          39,
          79,
          1
        ],
        [
          40,
          77,
          4
        ],
        [
          44,
          76,
          2
        ],
        [
          46,
          74,
          2
        ],
        [
          48,
          72,
          3
        ],
        [
          51,
          74,
          1
        ],
        [
          52,
          76,
          2
        ],
        [
          54,
          72,
          2
        ],
        [
          56,
          74,
          8
        ]
      ]
    },
    {
      bpm: 108,
      wave: "sawtooth",
      chords: [
        [
          55,
          58,
          62
        ],
        [
          51,
          55,
          58
        ],
        [
          53,
          57,
          60
        ],
        [
          50,
          54,
          57
        ]
      ],
      bass: [
        31,
        27,
        29,
        26
      ],
      melody: [
        [
          0,
          67,
          3
        ],
        [
          3,
          67,
          1
        ],
        [
          4,
          70,
          2
        ],
        [
          6,
          74,
          2
        ],
        [
          8,
          72,
          4
        ],
        [
          12,
          70,
          4
        ],
        [
          16,
          63,
          3
        ],
        [
          19,
          63,
          1
        ],
        [
          20,
          67,
          2
        ],
        [
          22,
          70,
          2
        ],
        [
          24,
          69,
          8
        ],
        [
          32,
          67,
          3
        ],
        [
          35,
          67,
          1
        ],
        [
          36,
          70,
          2
        ],
        [
          38,
          74,
          2
        ],
        [
          40,
          79,
          4
        ],
        [
          44,
          77,
          4
        ],
        [
          48,
          75,
          3
        ],
        [
          51,
          74,
          1
        ],
        [
          52,
          72,
          2
        ],
        [
          54,
          70,
          2
        ],
        [
          56,
          67,
          8
        ]
      ]
    },
    {
      bpm: 116,
      wave: "sawtooth",
      chords: [
        [
          64,
          67,
          71
        ],
        [
          60,
          64,
          67
        ],
        [
          62,
          66,
          69
        ],
        [
          59,
          62,
          66
        ]
      ],
      bass: [
        40,
        36,
        38,
        35
      ],
      melody: [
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
          83,
          4
        ],
        [
          8,
          81,
          2
        ],
        [
          10,
          79,
          2
        ],
        [
          12,
          78,
          4
        ],
        [
          16,
          76,
          2
        ],
        [
          18,
          74,
          2
        ],
        [
          20,
          76,
          4
        ],
        [
          24,
          71,
          8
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
          83,
          2
        ],
        [
          38,
          86,
          2
        ],
        [
          40,
          88,
          4
        ],
        [
          44,
          86,
          4
        ],
        [
          48,
          84,
          2
        ],
        [
          50,
          83,
          2
        ],
        [
          52,
          81,
          4
        ],
        [
          56,
          83,
          8
        ]
      ]
    }
  ];
  var DAY2 = {
    bpm: 104,
    chords: [
      [
        67,
        71,
        74
      ],
      [
        64,
        67,
        71
      ],
      [
        60,
        64,
        67
      ],
      [
        62,
        66,
        69
      ]
    ],
    bass: [
      43,
      40,
      36,
      38
    ],
    melody: [
      [
        0,
        79,
        2
      ],
      [
        2,
        83,
        2
      ],
      [
        4,
        81,
        4
      ],
      [
        8,
        79,
        2
      ],
      [
        10,
        76,
        2
      ],
      [
        12,
        74,
        4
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
        2
      ],
      [
        22,
        83,
        2
      ],
      [
        24,
        86,
        8
      ],
      [
        32,
        84,
        2
      ],
      [
        34,
        83,
        2
      ],
      [
        36,
        81,
        4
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
        79,
        4
      ],
      [
        48,
        81,
        2
      ],
      [
        50,
        79,
        2
      ],
      [
        52,
        78,
        4
      ],
      [
        56,
        79,
        8
      ]
    ]
  };
  for (const s of [
    ...NIGHT2,
    DAY2
  ]) s.at = new Map(s.melody.map(([st, m, l]) => [
    st,
    [
      m,
      l
    ]
  ]));
  function tom(a, dest, t2, midi, vol = 1) {
    tone(a, dest, t2, {
      type: "sine",
      from: midiToFreq(midi) * 1.6,
      to: midiToFreq(midi),
      dur: 0.28,
      vol: 0.55 * vol
    });
    noiseBurst(a, dest, t2, {
      dur: 0.06,
      vol: 0.12 * vol,
      type: "lowpass",
      from: 1200
    });
  }
  function createMusic(a) {
    let timer = 0, step = 0, nextTime = 0;
    let scene = "menu", era = 0, layer = 0, boss = false, cutUntil = 0;
    const song = () => scene === "night" ? NIGHT2[era] || NIGHT2[0] : DAY2;
    const stepTime = () => 60 / (boss ? song().bpm * 1.1 : song().bpm) / 4;
    let fanfareQueue = [];
    function playStep(s, t2) {
      const out = a.nodes.musicFilter, n = a.nodes;
      const S = song();
      const bar = Math.floor(s / 16) % 4, st = s % 16, spb = stepTime();
      if (t2 < cutUntil) return;
      if (scene === "over") {
        if (st === 0 && bar % 2 === 0) pad(a, out, t2, S.chords[bar].map((m) => m - 12), spb * 32, 0.8);
        return;
      }
      if (scene === "night") {
        const wood = era === 0;
        const steel = era === 2;
        if (st === 0 || st === 8 || steel && (st === 4 || st === 12)) wood ? tom(a, out, t2, 41, 1) : kick(a, out, t2, 0.9);
        if (st === 0) pad(a, out, t2, S.chords[bar], spb * 16, boss ? 0.5 : 0.7);
        if (layer >= 1 || boss) {
          if (wood) {
            if (st === 4 || st === 12) tom(a, out, t2, 48, 0.7);
            if (st === 6 || st === 14) tom(a, out, t2, 45, 0.5);
            if (st % 2 === 1) hat(a, out, t2, 0.25);
          } else if (steel) {
            if (st === 4 || st === 12) snare(a, out, t2, 0.55);
            hat(a, out, t2, st % 2 ? 0.35 : 0.18, st % 4 === 2);
            if (st % 2 === 0) pluck(a, out, t2, S.chords[bar][st / 2 % 3] + 12, 0.35, "square", 0.08);
          } else {
            if (st === 4 || st === 12) snare(a, out, t2, 0.7);
            if (st === 14 || st === 15) snare(a, out, t2, 0.35);
            if (st % 2 === 1) hat(a, out, t2, 0.3);
          }
        }
        if (layer >= 2 || boss) {
          if (st % 4 === 2) noiseBurst(a, out, t2, {
            dur: 0.05,
            vol: 0.1,
            type: "highpass",
            from: 5e3
          });
          if (st === 10) wood ? tom(a, out, t2, 52, 0.5) : kick(a, out, t2, 0.5);
        }
        if (layer >= 3 || boss) {
          if (st % 2 === 0) bass(a, out, t2, S.bass[bar] + (st % 8 === 6 ? 7 : 0), spb * 1.8, 0.8, 0.5);
          const note = S.at.get(s % 64);
          if (note) lead(a, out, n.delaySend, t2, note[0] + (boss ? -12 : 0), spb * note[1], wood ? 0.8 : 0.65, S.wave);
        }
        if (boss && st % 4 === 0) tom(a, out, t2, 36, 0.9);
        return;
      }
      const soft = scene === "menu" ? 0.8 : 1;
      if (st === 0) pad(a, out, t2, S.chords[bar], spb * 16, 0.6 * soft);
      if (st % 4 === 0) bass(a, out, t2, S.bass[bar], spb * 3, 0.45 * soft, 0.2);
      if (st % 2 === 0) {
        const c = S.chords[bar];
        const seq = [
          c[0],
          c[1],
          c[2],
          c[1] + 12,
          c[2],
          c[1]
        ];
        pluck(a, out, t2, seq[st / 2 % 6], 0.55 * soft, "triangle", 0.25);
      }
      if (scene === "day") {
        const note = S.at.get(s % 64);
        if (note && bar % 2 === 0) pluck(a, out, t2, note[0], 0.5, "sine", spb * note[1] * 0.9);
        if (st === 8) hat(a, out, t2, 0.15);
      }
    }
    function schedule() {
      if (!a.ready) return;
      const now = a.ctx.currentTime;
      if (nextTime < now - 0.25 || nextTime > now + 1) nextTime = now + 0.05;
      while (nextTime < now + 0.13) {
        playStep(step % 64, nextTime);
        nextTime += stepTime();
        step++;
      }
      while (fanfareQueue.length) {
        const f = fanfareQueue.shift();
        const t2 = now + 0.05;
        const notes = [
          [
            0,
            67
          ],
          [
            0.14,
            71
          ],
          [
            0.28,
            74
          ],
          [
            0.42,
            79
          ],
          [
            0.7,
            79
          ],
          [
            0.84,
            83
          ]
        ];
        notes.forEach(([dt, m], i) => lead(a, a.nodes.sfx, null, t2 + dt, m + f, i >= 4 ? 0.5 : 0.13, 1.1, "sawtooth"));
        kick(a, a.nodes.sfx, t2, 0.8);
        snare(a, a.nodes.sfx, t2 + 0.7, 0.6);
      }
    }
    function applyFilter() {
      if (!a.ctx) return;
      const cutoff = scene === "night" ? 1500 + layer * 900 + (boss ? 1500 : 0) : scene === "over" ? 900 : 2600;
      a.nodes.musicFilter.frequency.setTargetAtTime(cutoff, a.ctx.currentTime, 0.4);
    }
    return {
      start() {
        if (timer) return;
        timer = setInterval(schedule, 25);
        schedule();
        applyFilter();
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
      get layer() {
        return layer;
      },
      setScene(s, e = era) {
        if (s !== scene) step = 0;
        scene = s;
        era = e;
        if (s !== "night") {
          layer = 0;
          boss = false;
        }
        applyFilter();
      },
      setLayer(l) {
        layer = Math.max(layer, l);
        if (l === 0) layer = 0;
        applyFilter();
      },
      setBoss(v) {
        boss = !!v;
        applyFilter();
      },
      bossCut() {
        if (a.ctx) cutUntil = a.ctx.currentTime + 0.8;
      },
      fanfare() {
        fanfareQueue.push(0);
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/audio/sfx.js
  function createSfx(a) {
    const ok = () => a.ready;
    const out = () => a.nodes.sfx;
    const now = () => a.ctx.currentTime;
    let creak = null;
    let lastCoin = 0, lastTower = 0;
    return {
      // ---------- aiming
      creakStart() {
        if (!ok() || creak) return;
        const ctx = a.ctx;
        const o = ctx.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = 90;
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 23;
        const lg = ctx.createGain();
        lg.gain.value = 12;
        lfo.connect(lg).connect(o.frequency);
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = 700;
        bp.Q.value = 3;
        const g = ctx.createGain();
        g.gain.value = 0;
        o.connect(bp).connect(g).connect(out());
        o.start();
        lfo.start();
        creak = {
          o,
          lfo,
          g,
          bp
        };
      },
      creak(pull) {
        if (!creak) return;
        const t2 = now();
        creak.o.frequency.setTargetAtTime(80 + pull * 160, t2, 0.05);
        creak.bp.frequency.setTargetAtTime(500 + pull * 1300, t2, 0.05);
        creak.g.gain.setTargetAtTime(0.03 + pull * 0.1, t2, 0.04);
      },
      creakStop() {
        if (!creak) return;
        const c = creak;
        creak = null;
        try {
          c.g.gain.setTargetAtTime(0, now(), 0.02);
          c.o.stop(now() + 0.15);
          c.lfo.stop(now() + 0.15);
        } catch {
        }
      },
      release() {
        if (!ok()) return;
        const t2 = now(), o = out();
        noiseBurst(a, o, t2, {
          dur: 0.16,
          vol: 0.35,
          type: "bandpass",
          from: 2400,
          to: 900,
          q: 1.2
        });
        tone(a, o, t2, {
          type: "triangle",
          from: 220,
          to: 110,
          dur: 0.08,
          vol: 0.25
        });
      },
      // ---------- hits
      hit(head, combo = 0) {
        if (!ok()) return;
        const t2 = now(), o = out();
        tone(a, o, t2, {
          type: "sine",
          from: 520,
          to: 180,
          dur: 0.09,
          vol: 0.45
        });
        if (head) {
          tone(a, o, t2 + 0.07, {
            type: "sine",
            from: 900,
            to: 320,
            dur: 0.09,
            vol: 0.45
          });
          tone(a, o, t2 + 0.02, {
            type: "square",
            from: 1400,
            to: 1800,
            dur: 0.06,
            vol: 0.08
          });
        }
      },
      thunk() {
        if (!ok()) return;
        noiseBurst(a, out(), now(), {
          dur: 0.07,
          vol: 0.18,
          type: "lowpass",
          from: 700
        });
      },
      clang(v = 1) {
        if (!ok()) return;
        const t2 = now(), o = out();
        tone(a, o, t2, {
          type: "square",
          from: 1300,
          to: 1250,
          dur: 0.18,
          vol: 0.12 * v
        });
        tone(a, o, t2, {
          type: "triangle",
          from: 1870,
          to: 1800,
          dur: 0.25,
          vol: 0.1 * v
        });
      },
      puff(big = 1) {
        if (!ok()) return;
        const t2 = now();
        noiseBurst(a, out(), t2, {
          dur: 0.25 * big,
          vol: 0.3,
          type: "lowpass",
          from: 1600 / big,
          to: 200
        });
        if (big > 1.5) kick(a, out(), t2, 0.7);
      },
      coin(streak = 0) {
        if (!ok()) return;
        const t2 = now();
        if (t2 - lastCoin < 0.035) return;
        lastCoin = t2;
        const m = 84 + Math.min(16, streak);
        pluck(a, out(), t2, m, 0.9, "square", 0.08);
        pluck(a, out(), t2 + 0.05, m + 7, 0.7, "square", 0.1);
      },
      // ---------- castle
      build() {
        if (!ok()) return;
        const t2 = now(), o = out();
        for (let i = 0; i < 3; i++) {
          tone(a, o, t2 + i * 0.11, {
            type: "square",
            from: 300,
            to: 120,
            dur: 0.05,
            vol: 0.18
          });
          noiseBurst(a, o, t2 + i * 0.11, {
            dur: 0.05,
            vol: 0.2,
            type: "bandpass",
            from: 1800
          });
        }
      },
      hammer() {
        if (!ok()) return;
        const t2 = now();
        tone(a, out(), t2, {
          type: "square",
          from: 420,
          to: 160,
          dur: 0.05,
          vol: 0.16
        });
        noiseBurst(a, out(), t2, {
          dur: 0.04,
          vol: 0.16,
          type: "bandpass",
          from: 2200
        });
      },
      scaffold() {
        if (!ok()) return;
        const t2 = now();
        for (let i = 0; i < 4; i++) tone(a, out(), t2 + i * 0.09, {
          type: "triangle",
          from: 200 + i * 40,
          to: 150,
          dur: 0.07,
          vol: 0.18
        });
      },
      upgrade() {
        if (!ok()) return;
        const t2 = now();
        [
          72,
          76,
          79,
          84
        ].forEach((m, i) => pluck(a, out(), t2 + i * 0.06, m, 0.9, "triangle", 0.18));
      },
      deny() {
        if (!ok()) return;
        tone(a, out(), now(), {
          type: "square",
          from: 180,
          to: 140,
          dur: 0.14,
          vol: 0.12
        });
      },
      gateHit(heavy) {
        if (!ok()) return;
        const t2 = now(), o = out();
        kick(a, o, t2, heavy ? 1.1 : 0.6);
        tone(a, o, t2, {
          type: "sawtooth",
          from: heavy ? 90 : 120,
          to: 60,
          dur: 0.25,
          vol: heavy ? 0.25 : 0.12
        });
        noiseBurst(a, o, t2, {
          dur: 0.18,
          vol: heavy ? 0.3 : 0.15,
          type: "lowpass",
          from: 900
        });
      },
      crack() {
        if (!ok()) return;
        const t2 = now();
        for (let i = 0; i < 4; i++) noiseBurst(a, out(), t2 + i * 0.03, {
          dur: 0.05,
          vol: 0.3,
          type: "highpass",
          from: 2500 + i * 500
        });
      },
      guardDown() {
        if (!ok()) return;
        tone(a, out(), now(), {
          type: "triangle",
          from: 330,
          to: 140,
          dur: 0.3,
          vol: 0.18
        });
      },
      // ---------- warnings
      shriek() {
        if (!ok()) return;
        const t2 = now();
        tone(a, out(), t2, {
          type: "sawtooth",
          from: 700,
          to: 1500,
          dur: 0.22,
          vol: 0.12
        });
        tone(a, out(), t2 + 0.2, {
          type: "sawtooth",
          from: 1500,
          to: 900,
          dur: 0.25,
          vol: 0.1
        });
      },
      rumble() {
        if (!ok()) return;
        const t2 = now();
        noiseBurst(a, out(), t2, {
          dur: 0.9,
          vol: 0.35,
          type: "lowpass",
          from: 140,
          to: 60
        });
        tone(a, out(), t2, {
          type: "sine",
          from: 50,
          to: 38,
          dur: 0.9,
          vol: 0.4
        });
      },
      drum() {
        if (!ok()) return;
        const t2 = now();
        kick(a, out(), t2 + 0.8, 1.4);
        tone(a, out(), t2 + 0.8, {
          type: "sine",
          from: 90,
          to: 40,
          dur: 0.9,
          vol: 0.7
        });
      },
      horn() {
        if (!ok()) return;
        const t2 = now();
        tone(a, out(), t2, {
          type: "sawtooth",
          from: 147,
          to: 147,
          dur: 0.5,
          vol: 0.08,
          attack: 0.08
        });
        tone(a, out(), t2 + 0.45, {
          type: "sawtooth",
          from: 196,
          to: 196,
          dur: 0.6,
          vol: 0.08,
          attack: 0.06
        });
      },
      // ---------- towers, special, slow motion
      tower(kind, era) {
        if (!ok()) return;
        const t2 = now();
        if (t2 - lastTower < 0.06) return;
        lastTower = t2;
        if (kind === "shooter") noiseBurst(a, out(), t2, {
          dur: 0.06,
          vol: 0.06,
          type: "bandpass",
          from: 2600
        });
        else if (era === 1) {
          kick(a, out(), t2, 0.5);
          noiseBurst(a, out(), t2, {
            dur: 0.2,
            vol: 0.12,
            type: "lowpass",
            from: 1500,
            to: 200
          });
        } else tone(a, out(), t2, {
          type: "triangle",
          from: 160,
          to: 80,
          dur: 0.12,
          vol: 0.1
        });
      },
      boom(kind) {
        if (!ok()) return;
        const t2 = now();
        if (kind === "pot") {
          kick(a, out(), t2, 1.2);
          noiseBurst(a, out(), t2, {
            dur: 0.9,
            vol: 0.5,
            type: "lowpass",
            from: 2500,
            to: 150
          });
        } else if (kind === "fire") noiseBurst(a, out(), t2, {
          dur: 0.3,
          vol: 0.18,
          type: "bandpass",
          from: 1200,
          to: 400
        });
        else if (kind === "ball") {
          kick(a, out(), t2, 0.7);
          noiseBurst(a, out(), t2, {
            dur: 0.3,
            vol: 0.2,
            type: "lowpass",
            from: 1200,
            to: 150
          });
        } else noiseBurst(a, out(), t2, {
          dur: 0.1,
          vol: 0.12,
          type: "lowpass",
          from: 900
        });
      },
      bell() {
        if (!ok()) return;
        const t2 = now();
        tone(a, out(), t2, {
          type: "sine",
          from: 1568,
          to: 1568,
          dur: 0.8,
          vol: 0.22
        });
        tone(a, out(), t2, {
          type: "sine",
          from: 2350,
          to: 2350,
          dur: 0.5,
          vol: 0.08
        });
      },
      special(era) {
        if (!ok()) return;
        const t2 = now();
        if (era === 0) noiseBurst(a, out(), t2, {
          dur: 0.6,
          vol: 0.35,
          type: "bandpass",
          from: 600,
          to: 3e3,
          q: 0.8
        });
        else {
          noiseBurst(a, out(), t2, {
            dur: 0.4,
            vol: 0.3,
            type: "lowpass",
            from: 400,
            to: 2e3
          });
          tone(a, out(), t2, {
            type: "sine",
            from: 200,
            to: 400,
            dur: 0.4,
            vol: 0.2
          });
        }
      },
      whoosh() {
        if (!ok()) return;
        noiseBurst(a, out(), now(), {
          dur: 0.5,
          vol: 0.2,
          type: "bandpass",
          from: 300,
          to: 1600,
          q: 0.7
        });
      },
      defeat() {
        if (!ok()) return;
        const t2 = now();
        kick(a, out(), t2, 1.4);
        noiseBurst(a, out(), t2, {
          dur: 1.1,
          vol: 0.5,
          type: "lowpass",
          from: 2e3,
          to: 100
        });
        [
          64,
          60,
          57,
          52
        ].forEach((m, i) => pluck(a, out(), t2 + 0.3 + i * 0.22, m, 1, "sawtooth", 0.35));
        snare(a, out(), t2 + 0.05, 0.6);
      },
      chest() {
        if (!ok()) return;
        const t2 = now();
        noiseBurst(a, out(), t2, {
          dur: 0.3,
          vol: 0.25,
          type: "bandpass",
          from: 400,
          to: 1200
        });
        [
          72,
          76,
          79,
          84,
          88
        ].forEach((m, i) => pluck(a, out(), t2 + 0.25 + i * 0.07, m, 1, "triangle", 0.3));
      },
      levelUp() {
        if (!ok()) return;
        const t2 = now();
        [
          67,
          71,
          74,
          79,
          83
        ].forEach((m, i) => pluck(a, out(), t2 + i * 0.06, m, 1, "square", 0.2));
        kick(a, out(), t2, 0.5);
      },
      click() {
        if (!ok()) return;
        tone(a, out(), now(), {
          type: "triangle",
          from: 900,
          to: 600,
          dur: 0.05,
          vol: 0.12
        });
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/input/input.js
  var TAP_MOVE = 12;
  var TAP_TIME = 380;
  function createInput(el, cb) {
    let drag = null;
    const local = (e) => {
      const r = el.getBoundingClientRect();
      return {
        x: e.clientX - r.left,
        y: e.clientY - r.top
      };
    };
    el.addEventListener("pointerdown", (e) => {
      cb.onAnyPress?.(e);
      const p = local(e);
      if (e.pointerType === "mouse" && e.button === 2) {
        cb.onRightClick(p.x, p.y);
        return;
      }
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (drag) return;
      const mode = cb.onPress(p.x, p.y);
      drag = {
        id: e.pointerId,
        x0: p.x,
        y0: p.y,
        t0: performance.now(),
        mode,
        aiming: false
      };
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
      }
    });
    el.addEventListener("pointermove", (e) => {
      const p = local(e);
      if (!drag) {
        if (e.pointerType === "mouse") cb.onHover(p.x, p.y);
        return;
      }
      if (e.pointerId !== drag.id) return;
      if (drag.mode === "fire") {
        cb.onHoldMove(p.x, p.y);
        return;
      }
      const dx = p.x - drag.x0, dy = p.y - drag.y0;
      if (drag.mode === "aim" && !drag.aiming && Math.hypot(dx, dy) > TAP_MOVE) {
        drag.aiming = true;
        cb.onAimStart();
      }
      if (drag.aiming) cb.onAim(dx, dy);
    });
    const end = (e, cancelled) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      const p = local(e);
      if (d.mode === "fire") {
        cb.onHoldEnd();
        return;
      }
      if (d.aiming) cb.onAimEnd(cancelled);
      else if (!cancelled && performance.now() - d.t0 < TAP_TIME * 3 && Math.hypot(p.x - d.x0, p.y - d.y0) <= TAP_MOVE * 1.5) cb.onTap(d.x0, d.y0);
    };
    el.addEventListener("pointerup", (e) => end(e, false));
    el.addEventListener("pointercancel", (e) => end(e, true));
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    el.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "mouse" && !drag) cb.onHover(-1, -1);
    });
    window.addEventListener("keydown", (e) => {
      cb.onAnyPress?.(e);
      const k = e.key;
      if (k === "Escape" || k === "p" || k === "P") {
        cb.onPause();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      let handled = true;
      if (k === "Enter") cb.onEnter();
      else if (k === " ") {
        if (!e.repeat) cb.onSpace();
      } else if (k === "r" || k === "R") {
        if (!e.repeat) cb.onRestart();
      } else if (k >= "1" && k <= "3") cb.onSlot(Number(k) - 1);
      else handled = false;
      if (handled) e.preventDefault();
    });
    window.addEventListener("blur", () => {
      if (drag?.aiming) cb.onAimEnd(true);
      if (drag?.mode === "fire") cb.onHoldEnd();
      drag = null;
    });
    return {
      get dragging() {
        return !!drag && (drag.aiming || drag.mode === "fire");
      },
      cancel() {
        if (drag?.aiming) cb.onAimEnd(true);
        if (drag?.mode === "fire") cb.onHoldEnd();
        drag = null;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/ui/icons.js
  var svg = (body, vb = "0 0 24 24") => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;
  var ICONS = {
    gear: svg('<path fill="currentColor" d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm9 4.6v-2.2l-2.3-.6a7 7 0 0 0-.7-1.7l1.2-2-1.6-1.6-2 1.2a7 7 0 0 0-1.7-.7L13.3 3h-2.2l-.6 2.3a7 7 0 0 0-1.7.7l-2-1.2-1.6 1.6 1.2 2a7 7 0 0 0-.7 1.7L3 10.9v2.2l2.3.6c.2.6.4 1.2.7 1.7l-1.2 2 1.6 1.6 2-1.2c.5.3 1.1.5 1.7.7l.6 2.3h2.2l.6-2.3c.6-.2 1.2-.4 1.7-.7l2 1.2 1.6-1.6-1.2-2c.3-.5.5-1.1.7-1.7l2.3-.6Z"/>'),
    coin: svg('<circle cx="12" cy="12" r="9" fill="#ffd23f" stroke="#b06f00" stroke-width="2"/><path d="M12 7v10M9.5 9.5h4a1.8 1.8 0 0 1 0 3.5h-3a1.8 1.8 0 0 0 0 3.5h4" stroke="#b06f00" stroke-width="1.8" fill="none" stroke-linecap="round"/>'),
    shooter: svg('<path d="M6 3c6 4 6 14 0 18" stroke="#c98a46" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M6 3v18" stroke="#f3ead2" stroke-width="1.2"/><path d="M4 12h15" stroke="#f3ead2" stroke-width="2"/><path d="M17 9l4 3-4 3z" fill="#ffb347"/>'),
    thrower: svg('<path d="M3 19L19 5" stroke="#d8c9a8" stroke-width="2.6" stroke-linecap="round"/><path d="M17 3l4 0 0 4z" fill="#c9ccd8"/><circle cx="7" cy="18" r="3.5" fill="#2a2a36"/>'),
    trap: svg('<rect x="2" y="13" width="20" height="8" rx="2" fill="#4a2f1a"/><path d="M5 14l2-8 2 8M10 14l2-9 2 9M15 14l2-8 2 8" fill="#d9d9e6"/>'),
    gate: svg('<path d="M4 21V9a8 8 0 0 1 16 0v12z" fill="#8a5526"/><path d="M4 12h16M4 17h16M12 3v18" stroke="#5a3a1a" stroke-width="1.6"/>'),
    guards: svg('<circle cx="10" cy="13" r="7" fill="#c9ccd8"/><circle cx="10" cy="13" r="3" fill="#e0383e"/><path d="M17 3v13" stroke="#e9ecf4" stroke-width="2.6" stroke-linecap="round"/><path d="M14 15h6" stroke="#8a6a3a" stroke-width="2.4"/>'),
    hero: svg('<path d="M3 13a9 9 0 0 1 18 0z" fill="#9c6a36"/><rect x="2" y="12" width="20" height="3" rx="1.5" fill="#c9c9d6"/><circle cx="9" cy="18" r="2" fill="#fff"/><circle cx="15" cy="18" r="2" fill="#fff"/><circle cx="9.3" cy="18.3" r="1" fill="#1a1030"/><circle cx="15.3" cy="18.3" r="1" fill="#1a1030"/>'),
    up: svg('<path d="M12 4l8 9h-5v7H9v-7H4z" fill="#7dff9a" stroke="#1a5a2a" stroke-width="1.4" stroke-linejoin="round"/>'),
    castle: svg('<path d="M3 21V8h3v3h3V8h2v3h2V8h2v3h3V8h3v13z" fill="#b9bdcb"/><path d="M10 21v-5a2 2 0 0 1 4 0v5z" fill="#3a2414"/><path d="M11 2v5M11 2l5 1.5L11 5" fill="#e0383e" stroke="#e0383e" stroke-width="1.2"/>'),
    fire: svg('<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z" fill="#ff8a1f"/><path d="M12 11c1 2 3 3 3 5a3 3 0 0 1-6 0c0-1.5 1-2.5 1.5-3 .2 1 .8 1.5 1.5 1.5 0-1.5-.5-2.5 0-3.5z" fill="#ffe14d"/>'),
    hand: svg('<path d="M9 3.5a1.5 1.5 0 0 1 3 0V11l.4-.1V8.5a1.5 1.5 0 0 1 3 0V11l.4-.1V9.5a1.5 1.5 0 0 1 3 0v6c0 3.6-2.6 6.5-6.2 6.5h-1.2c-2 0-3.6-.9-4.8-2.4L3.6 16a1.6 1.6 0 0 1 2.4-2l3 2.8z" fill="#fff" stroke="#1a0a2e" stroke-width="1.3" stroke-linejoin="round"/>'),
    star: svg('<path d="M12 2l3 7 7.5.6-5.7 5 1.8 7.4L12 18l-6.6 4 1.8-7.4-5.7-5L9 9z" fill="#ffe14d"/>')
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/meta/progression.js
  var pad2 = (n) => String(n).padStart(2, "0");
  var dayKey = (d = /* @__PURE__ */ new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  var daysBetween = (a, b) => Math.round((Date.parse(b + "T12:00:00") - Date.parse(a + "T12:00:00")) / 864e5);
  var xpForLevel = (lv) => 150 + 70 * (lv - 1);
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
  var KILL_XP = {
    walker: 1,
    runner: 1,
    shield: 2,
    brute: 4,
    boss: 40
  };
  var LEVEL_COINS = 40;
  function xpForNight(night, won, stats, medal) {
    let xp = 0;
    for (const [type, n] of Object.entries(stats.killedTypes || {})) xp += (KILL_XP[type] || 1) * n;
    if (won) xp += 25 + 3 * night + [
      0,
      0,
      10,
      25
    ][medal];
    return xp;
  }
  function medalFor(won, gateFrac, gateDamage) {
    if (!won) return 0;
    if (gateDamage <= 0) return 3;
    return gateFrac > 0.5 ? 2 : 1;
  }
  var TASKS = [
    {
      id: "runners",
      base: 15,
      per: 0.6,
      coins: 70,
      xp: 50,
      from: 2
    },
    {
      id: "heads",
      base: 10,
      per: 0.3,
      coins: 60,
      xp: 50,
      from: 1
    },
    {
      id: "kills",
      base: 60,
      per: 3,
      coins: 60,
      xp: 40,
      from: 1
    },
    {
      id: "flawless",
      base: 1,
      per: 0,
      coins: 90,
      xp: 70,
      from: 2
    },
    {
      id: "nights",
      base: 2,
      per: 0,
      coins: 70,
      xp: 60,
      from: 1
    },
    {
      id: "brutes",
      base: 4,
      per: 0.25,
      coins: 80,
      xp: 60,
      from: 4
    },
    {
      id: "shields",
      base: 6,
      per: 0.25,
      coins: 80,
      xp: 60,
      from: 7
    },
    {
      id: "specials",
      base: 4,
      per: 0,
      coins: 60,
      xp: 50,
      from: 2
    },
    {
      id: "builds",
      base: 5,
      per: 0,
      coins: 60,
      xp: 40,
      from: 1
    },
    {
      id: "combo",
      base: 1,
      per: 0,
      coins: 80,
      xp: 60,
      from: 2
    }
  ];
  var hashStr = (str) => {
    let h = 7;
    for (const ch of str) h = h * 31 + ch.charCodeAt(0) >>> 0;
    return h;
  };
  function ensureMissions(save, today = dayKey()) {
    if (save.missions.date === today && save.missions.list.length) return false;
    const best = save.siege.best;
    const pool = TASKS.filter((m) => best + 1 >= m.from);
    const out = [];
    let s = hashStr(today) || 1;
    while (out.length < 3 && pool.length) {
      s = s * 1103515245 + 12345 >>> 0;
      const m = pool.splice(s % pool.length, 1)[0];
      out.push({
        id: m.id,
        target: Math.max(1, Math.round(m.base + m.per * best)),
        progress: 0,
        coins: m.coins,
        xp: m.xp,
        done: false
      });
    }
    save.missions = {
      date: today,
      list: out
    };
    return true;
  }
  function nightCounts(r) {
    const k = r.stats.killedTypes || {};
    return {
      runners: k.runner || 0,
      brutes: k.brute || 0,
      shields: k.shield || 0,
      heads: r.stats.heads || 0,
      kills: r.stats.kills || 0,
      specials: r.stats.specials || 0,
      nights: r.won ? 1 : 0,
      flawless: r.won && r.medal === 3 ? 1 : 0,
      combo: (r.bestCombo || 0) >= 10 ? 1 : 0
    };
  }
  function advanceMissions(save, counts) {
    const done = [];
    for (const m of save.missions.list) {
      if (m.done) continue;
      m.progress = Math.min(m.target, m.progress + (counts[m.id] || 0));
      if (m.progress >= m.target) {
        m.done = true;
        save.siege.coins += m.coins;
        done.push(m);
      }
    }
    return done;
  }
  var STREAK_COINS = [
    30,
    40,
    50,
    60,
    80,
    100,
    300
  ];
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
    const day = (s.count - 1) % 7 + 1;
    const coins = STREAK_COINS[day - 1];
    save.siege.coins += coins;
    if (day === 7) save.chest.pending++;
    return {
      day,
      coins,
      chest: day === 7
    };
  }
  var ACHIEVEMENTS = [
    {
      id: "night5",
      test: (s) => s.siege.best >= 5,
      xp: 50
    },
    {
      id: "night10",
      test: (s) => s.siege.best >= 10,
      xp: 100
    },
    {
      id: "night20",
      test: (s) => s.siege.best >= 20,
      xp: 200
    },
    {
      id: "night30",
      test: (s) => s.siege.best >= 30,
      xp: 300
    },
    {
      id: "stone",
      test: (s) => s.siege.castle.era >= 1,
      xp: 100
    },
    {
      id: "steel",
      test: (s) => s.siege.castle.era >= 2,
      xp: 200
    },
    {
      id: "heads100",
      test: (s) => s.stats.heads >= 100,
      xp: 100
    },
    {
      id: "heads1000",
      test: (s) => s.stats.heads >= 1e3,
      xp: 250
    },
    {
      id: "kills1000",
      test: (s) => s.stats.kills >= 1e3,
      xp: 150
    },
    {
      id: "kills10000",
      test: (s) => s.stats.kills >= 1e4,
      xp: 400
    },
    {
      id: "bossFlawless",
      test: (s) => s.stats.bossFlawless >= 1,
      xp: 150
    },
    {
      id: "gold10",
      test: (s) => Object.values(s.medals).filter((m) => m === 3).length >= 10,
      xp: 150
    },
    {
      id: "crew6",
      test: (s) => s.siege.castle.plots.some((p) => p && p.lvl >= 6),
      xp: 100
    },
    {
      id: "combo25",
      test: (s) => s.stats.bestCombo >= 25,
      xp: 100
    },
    {
      id: "streak7",
      test: (s) => s.streak.best >= 7,
      xp: 150
    },
    {
      id: "level10",
      test: (s) => levelOf(s.profile.xp).level >= 10,
      xp: 200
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
  function addXp(save, xp) {
    const before = levelOf(save.profile.xp);
    save.profile.xp += Math.max(0, Math.round(xp));
    const after = levelOf(save.profile.xp);
    const unlocked = [];
    for (let lv = before.level + 1; lv <= after.level; lv++) {
      const id = unlockForLevel(lv);
      if (id && grant(save.cosmetics, id)) unlocked.push(id);
      save.siege.coins += LEVEL_COINS;
    }
    return {
      before,
      after,
      unlocked,
      xp: Math.round(xp)
    };
  }
  function openChest(save, rnd = Math.random) {
    if (save.chest.pending <= 0) return null;
    save.chest.pending--;
    save.chest.opened++;
    const n = save.siege.best;
    const coins = 100 + 15 * n;
    save.siege.coins += coins;
    const skin = randomUnowned(save.cosmetics, rnd);
    if (skin) grant(save.cosmetics, skin);
    const lv = addXp(save, 60 + 4 * n);
    return {
      coins,
      skin,
      xp: lv.xp,
      levelUp: lv
    };
  }
  function applyNight(save, r) {
    const medal = medalFor(r.won, r.gateFrac, r.gateDamage);
    if (medal > (save.medals[r.night] || 0)) save.medals[r.night] = medal;
    if (r.won && r.bossNight) {
      save.chest.pending++;
      if (r.gateDamage <= 0) save.stats.bossFlawless++;
    }
    const xp = xpForNight(r.night, r.won, r.stats, medal);
    const level = addXp(save, xp);
    ensureMissions(save);
    const missions = advanceMissions(save, nightCounts({
      ...r,
      medal
    }));
    const mxp = missions.reduce((a, m) => a + m.xp, 0);
    const level2 = mxp ? addXp(save, mxp) : null;
    const achievements = checkAchievements(save);
    const axp = achievements.reduce((a, x) => a + x.xp, 0);
    const level3 = axp ? addXp(save, axp) : null;
    const unlocked = [
      ...level.unlocked,
      ...level2?.unlocked || [],
      ...level3?.unlocked || []
    ];
    return {
      medal,
      xp: xp + mxp + axp,
      missions,
      achievements,
      unlocked,
      chest: r.won && r.bossNight,
      levelBefore: level.before,
      levelAfter: levelOf(save.profile.xp)
    };
  }
  function countBuild(save) {
    ensureMissions(save);
    return advanceMissions(save, {
      builds: 1
    });
  }
  function applyMode(save, r, coins = 0) {
    const before = levelOf(save.profile.xp);
    const xp = xpForNight(r.night, r.won, r.stats, 0);
    const unlocked = [
      ...addXp(save, xp).unlocked
    ];
    ensureMissions(save);
    const missions = advanceMissions(save, nightCounts({
      ...r,
      medal: 0
    }));
    const achievements = checkAchievements(save);
    let extra = 0;
    for (const x of [
      ...missions,
      ...achievements
    ]) {
      extra += x.xp;
      unlocked.push(...addXp(save, x.xp).unlocked);
    }
    save.siege.coins += coins;
    return {
      medal: null,
      xp: xp + extra,
      missions,
      achievements,
      unlocked,
      chest: false,
      levelBefore: before,
      levelAfter: levelOf(save.profile.xp)
    };
  }
  function mergeRewards(a, b) {
    if (!a) return b;
    return {
      ...b,
      levelBefore: a.levelBefore,
      xp: a.xp + b.xp,
      missions: [
        ...a.missions,
        ...b.missions
      ],
      achievements: [
        ...a.achievements,
        ...b.achievements
      ],
      unlocked: [
        ...a.unlocked,
        ...b.unlocked
      ]
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/ui/meta-screens.js
  function skinName(id) {
    const it = BY_ID[id];
    if (!it) return id;
    if (it.code) return it.code.toUpperCase();
    return t("skin." + id);
  }
  function swatch(it) {
    if (it.slot === "outfit") {
      if (it.flag) {
        const [o, ...cols] = it.flag;
        const dir = o === "h" ? "to bottom" : "to right";
        const stops = cols.map((c3, i) => `${c3} ${i * 100 / cols.length}%, ${c3} ${(i + 1) * 100 / cols.length}%`).join(",");
        return `<i class="sw" style="background:linear-gradient(${dir},${stops})"></i>`;
      }
      const c2 = it.colors || [
        "#3c9a4c",
        "#2a6e36"
      ];
      return `<i class="sw" style="background:linear-gradient(${c2[0]},${c2[1]})"></i>`;
    }
    if (it.slot === "banner") return `<i class="sw banner" style="background:${it.color || "#e0383e"}"></i>`;
    const c = it.color === "rainbow" ? "linear-gradient(90deg,#ff3b3b,#ffd21f,#7dff6a,#39f3ff,#a87dff)" : it.color || "#ffb347";
    return `<i class="sw trail" style="background:${c}"></i>`;
  }
  function heroPreview(canvas, save, era = 0) {
    const g = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    g.setTransform(h / 60, 0, 0, h / 60, w / 2, h * 0.92);
    drawHero(g, era, "front", {
      t: performance.now() / 1e3,
      cheer: true,
      jump: 0,
      outfit: BY_ID[save.cosmetics.equipped.outfit],
      banner: BY_ID[save.cosmetics.equipped.banner]?.color
    });
  }
  function addMetaScreens(screens, show, cb) {
    const save = () => cb.save();
    function bar(k) {
      return `<div class="xpbar"><i style="transform:scaleX(${Math.max(0, Math.min(1, k))})"></i></div>`;
    }
    function taskRow(m) {
      return `<div class="task ${m.done ? "done" : ""}">
      <div class="task-text">${t("task." + m.id, {
        n: m.target
      })}</div>
      <div class="task-bar"><i style="transform:scaleX(${m.progress / m.target})"></i><span>${m.done ? "\u2713" : `${m.progress}/${m.target}`}</span></div>
      <div class="task-prize">${ICONS.coin}${m.coins} \xB7 ${m.xp} XP</div></div>`;
    }
    screens.rewardBlock = (r) => {
      const s = save();
      const before = r.levelBefore, after = r.levelAfter;
      const medal = r.medal != null && r.won !== false ? `<div class="medal m${r.medal}" title="${t("medal.hint." + r.medal)}"><b>${t("medal." + r.medal)}</b><small>${t("medal.hint." + r.medal)}</small></div>` : "";
      const unlocked = r.unlocked?.length ? `<div class="unlocked">${t("new.skin")}: ${r.unlocked.map((id) => `<span>${swatch(BY_ID[id])}${skinName(id)}</span>`).join("")}</div>` : "";
      const tasks = s.missions.list.length ? `<div class="tasks mini">${s.missions.list.map(taskRow).join("")}</div>` : "";
      const chest = s.chest.pending > 0 ? `<button class="btn chest-btn">${t("chest.open")}</button>` : "";
      return `<div class="rewards">
      ${medal}
      <div class="lvlrow"><b class="lv">${t("lvl", {
        n: before.level
      })}</b>${bar(before.into / before.need)}<span class="xpgain">${t("xp", {
        n: r.xp
      })}</span></div>
      ${unlocked}${tasks}${chest}
    </div>`;
    };
    screens.animateRewards = (el, r) => {
      const row = el.querySelector(".lvlrow");
      if (!row) return;
      const fill = row.querySelector(".xpbar i"), lv = row.querySelector(".lv");
      let level = r.levelBefore.level;
      const target = r.levelAfter;
      let k = r.levelBefore.into / r.levelBefore.need;
      const end = target.into / target.need;
      const step = () => {
        if (!el.isConnected) return;
        const goal = level < target.level ? 1 : end;
        k = Math.min(goal, k + 0.03);
        fill.style.transform = `scaleX(${k})`;
        if (k >= 1 && level < target.level) {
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
        if (level < target.level || k < end) requestAnimationFrame(step);
      };
      setTimeout(() => requestAnimationFrame(step), 500);
      const cbtn = el.querySelector(".chest-btn");
      cbtn?.addEventListener("click", () => cb.onOpenChest(() => {
        if (save().chest.pending <= 0) cbtn.remove();
      }));
    };
    screens.chest = (res, after) => {
      const prev = screens.current;
      const el = document.createElement("div");
      el.className = "chest-pop";
      el.innerHTML = `<div class="chest-box"><div class="chest-lid"></div><div class="chest-body"></div></div>
      <h3>${t("chest.title")}</h3>
      <div class="chest-items">
        <div class="ci">${ICONS.coin}<b>+${res.coins}</b></div>
        <div class="ci"><b>${t("xp", {
        n: res.xp
      })}</b></div>
        ${res.skin ? `<div class="ci skin">${swatch(BY_ID[res.skin])}<b>${skinName(res.skin)}</b><small>${t("rarity." + BY_ID[res.skin].rarity)}</small></div>` : ""}
      </div>
      <button class="btn primary ok primary-action">OK</button>`;
      el.addEventListener("pointerdown", (e) => e.stopPropagation());
      el.querySelector(".ok").addEventListener("click", () => {
        el.remove();
        after?.();
      });
      document.querySelector("#app").appendChild(el);
      setTimeout(() => el.classList.add("open"), 40);
      return prev;
    };
    screens.rivalTable = (rivals, own, coins = 0) => {
      const rows = RIVALS.map((r) => ({
        name: t("rival." + r.id),
        s: rivals[r.id],
        coins: r.coins
      }));
      if (own > 0) rows.push({
        name: t("rival.you"),
        s: own,
        me: true
      });
      rows.sort((a, b) => b.s - a.s);
      return `<div class="rivals">${rows.map((x) => `<div class="rival ${x.me ? "me" : own > x.s ? "beaten" : ""}"><span>${x.name}</span><b>${x.s}</b></div>`).join("")}
      ${coins ? `<div class="rival-prize">${ICONS.coin} ${t("rival.prize", {
        n: coins
      })}</div>` : ""}</div>`;
    };
    screens.modes = () => {
      const s = save(), open = cb.modesOpen(), today = cb.today();
      const rec = s.records.daily.day === today ? s.records.daily : null;
      const card = (mode, best, body = "") => `<div class="mode-card ${mode}"><h3>${t("mode." + mode)}</h3><p>${t("mode." + mode + ".d")}</p>${body}
      <div class="mode-foot"><small>${best}</small><button class="btn small go" data-mode="${mode}" ${mode !== "siege" && !open ? "disabled" : ""}>${mode !== "siege" && !open ? t("mode.locked") : t("mode.play")}</button></div></div>`;
      const el = show("modes", `
      <h2 class="mid">${t("modes.title")}</h2>
      <div class="mode-list">
        ${card("siege", t("title.best", {
        n: s.siege.best
      }))}
        ${card("daily", rec && rec.best ? t("daily.today", {
        n: rec.best
      }) : t("daily.open"), open ? '<div class="rival-slot">\u2026</div>' : "")}
        ${card("endless", t(s.records.endless === 1 ? "endless.best1" : "endless.best", {
        n: s.records.endless
      }))}
      </div>
      <button class="btn primary back primary-action">${t("back")}</button>`);
      el.querySelector(".back").addEventListener("click", () => cb.onMenu());
      el.querySelectorAll(".go").forEach((b) => b.addEventListener("click", () => b.dataset.mode === "siege" ? cb.onPlay() : cb.onMode(b.dataset.mode)));
      if (open) setTimeout(() => {
        const slot = el.querySelector(".rival-slot");
        if (slot && slot.isConnected) slot.innerHTML = screens.rivalTable(cb.dailyData().rivals, rec ? rec.best : 0);
      }, 60);
      cb.markSeen("modes");
    };
    screens.tasks = () => {
      const s = save();
      cb.ensureMissions();
      const day = s.streak.count ? (s.streak.count - 1) % 7 + 1 : 0;
      const el = show("tasks", `
      <h2 class="mid">${t("tasks.title")}</h2>
      <div class="tasks">${s.missions.list.map(taskRow).join("")}</div>
      <div class="note">${t("tasks.new")}</div>
      <h3>${t("streak.title")}</h3>
      <div class="streak">${Array.from({
        length: 7
      }, (_, i) => `<div class="sday ${i < day ? "on" : ""} ${i === 6 ? "big" : ""}"><small>${t("streak.day", {
        d: i + 1
      })}</small><b>${[
        30,
        40,
        50,
        60,
        80,
        100,
        300
      ][i]}</b></div>`).join("")}</div>
      ${s.chest.pending ? `<button class="btn chest-btn">${t("chest.open")}</button><div class="note">${t("chest.pending", {
        n: s.chest.pending
      })}</div>` : ""}
      <button class="btn primary back primary-action">${t("back")}</button>`);
      el.querySelector(".back").addEventListener("click", () => cb.onMenu());
      el.querySelector(".chest-btn")?.addEventListener("click", () => cb.onOpenChest(() => screens.tasks()));
      cb.markSeen("tasks");
    };
    screens.trophies = () => {
      const s = save();
      const m = Object.values(s.medals);
      const count = (v) => m.filter((x) => x === v).length;
      const el = show("trophies", `
      <h2 class="mid">${t("trophies.title")}</h2>
      <div class="medal-sum"><span class="dot g"></span>${t("medals.count", {
        g: count(3),
        s: count(2),
        b: count(1)
      })}</div>
      <div class="ach-list">${ACHIEVEMENTS.map((a) => `<div class="ach ${s.achievements[a.id] ? "got" : ""}">${ICONS.star}<span>${t("ach." + a.id)}</span><small>${s.achievements[a.id] ? "\u2713" : a.xp + " XP"}</small></div>`).join("")}</div>
      <button class="btn primary back primary-action">${t("back")}</button>`);
      el.querySelector(".back").addEventListener("click", () => cb.onMenu());
      cb.markSeen("trophies");
    };
    screens.wardrobe = (slot = "outfit") => {
      const s = save();
      const lv = levelOf(s.profile.xp).level;
      const items = ITEMS.filter((i) => i.slot === slot);
      const el = show("wardrobe", `
      <h2 class="mid">${t("wardrobe.title")}</h2>
      <canvas class="preview" width="180" height="180"></canvas>
      <div class="tabs">${SLOTS.map((x) => `<button class="tab ${x === slot ? "on" : ""}" data-slot="${x}">${t("slot." + x)}</button>`).join("")}</div>
      <div class="skins">${items.map((it) => {
        const owned = s.cosmetics.owned.includes(it.id);
        const on = s.cosmetics.equipped[slot] === it.id;
        const lock = levelOfUnlock(it.id);
        return `<button class="skin r-${it.rarity} ${owned ? "" : "locked"} ${on ? "on" : ""}" data-id="${it.id}" ${owned ? "" : "disabled"}>
          ${swatch(it)}<b>${skinName(it.id)}</b><small>${owned ? t("rarity." + it.rarity) : lock ? t("locked.level", {
          n: lock
        }) : t("locked.chest")}</small></button>`;
      }).join("")}</div>
      <div class="note">${t("lvl", {
        n: lv
      })}</div>
      <button class="btn primary back primary-action">${t("back")}</button>`);
      const cv = el.querySelector(".preview");
      let raf = 0;
      const loop = () => {
        if (!cv.isConnected) return;
        heroPreview(cv, s, cb.era());
        raf = requestAnimationFrame(loop);
      };
      loop();
      el.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => {
        cancelAnimationFrame(raf);
        screens.wardrobe(b.dataset.slot);
      }));
      el.querySelectorAll(".skin:not(.locked)").forEach((b) => b.addEventListener("click", () => {
        cb.onEquip(b.dataset.id);
        el.querySelectorAll(".skin").forEach((x) => x.classList.toggle("on", x === b));
      }));
      el.querySelector(".back").addEventListener("click", () => {
        cancelAnimationFrame(raf);
        cb.onMenu();
      });
      cb.markSeen("wardrobe");
    };
    return screens;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/ui/screens.js
  function createScreens(app, cb) {
    const host = app.querySelector(".screens");
    let current2 = null;
    let backTo = null;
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
        const dot = (k) => info.news && info.news[k] ? '<i class="dot"></i>' : "";
        const el = show("title", `
        <div class="title-top">
          <div class="lvl"><b>${info.level.level}</b><div class="xpbar"><i style="transform:scaleX(${info.level.into / info.level.need})"></i></div></div>
          <div class="wallet"><span class="coin-ico">${ICONS.coin}</span>${info.coins}</div>
        </div>
        <div class="logo"><span>ZOMB</span><span>ASTION</span></div>
        <div class="title-best">${info.best > 0 ? t("title.best", {
          n: info.best
        }) : t("title.first")}</div>
        <button class="btn play primary-action">${t("title.play")}<small>${t("title.night", {
          n: info.night
        })} \xB7 ${t("title.era." + info.era)}</small></button>
        <div class="menu-row">
          <button class="mbtn modes-btn" data-go="modes">${t("menu.modes")}${dot("modes")}</button>
          <button class="mbtn" data-go="wardrobe">${t("menu.wardrobe")}${dot("wardrobe")}</button>
          <button class="mbtn" data-go="tasks">${t("menu.tasks")}${dot("tasks")}</button>
          <button class="mbtn" data-go="trophies">${t("menu.trophies")}${dot("trophies")}</button>
        </div>
        ${info.landscape ? `<div class="hint-portrait">\u21BB ${t("title.portrait")}</div>` : ""}
        ${info.keys ? `<div class="keys">${t("title.keys")}</div>` : ""}
        <button class="icon-btn settings-btn" aria-label="${t("set.title")}">${ICONS.gear}</button>`);
        el.querySelector(".play").addEventListener("click", () => cb.onPlay());
        el.querySelectorAll(".mbtn").forEach((b) => b.addEventListener("click", () => screens[b.dataset.go]()));
        el.querySelector(".settings-btn").addEventListener("click", () => {
          backTo = () => cb.onMenu();
          screens.settings();
        });
      },
      pause(canRestart = true) {
        const el = show("pause", `
        <h2 class="big">${t("pause.title")}</h2>
        <button class="btn primary resume primary-action">${t("pause.resume")}</button>
        <div class="row">
          ${canRestart ? `<button class="btn small restart">${t("pause.restart")}</button>` : ""}
          <button class="btn small settings-open">${t("pause.settings")}</button>
          <button class="btn small menu">${t("pause.menu")}</button>
        </div>`);
        el.querySelector(".resume").addEventListener("click", () => cb.onResume());
        el.querySelector(".restart")?.addEventListener("click", () => cb.onRestart());
        el.querySelector(".menu").addEventListener("click", () => cb.onMenu());
        el.querySelector(".settings-open").addEventListener("click", () => {
          backTo = () => screens.pause(canRestart);
          screens.settings();
        });
      },
      settings() {
        const s = cb.getSettings();
        const toggle = (key, label, note) => `<div class="set-row"><span>${t(label)}${note ? `<small>${t(note)}</small>` : ""}</span><button class="toggle ${s[key] ? "on" : ""}" data-key="${key}">${t(s[key] ? "on" : "off")}</button></div>`;
        const choice = (key, label, values, lab) => `<div class="set-row"><span>${t(label)}</span><div class="choices">${values.map((v) => `<button class="choice ${s[key] === v ? "on" : ""}" data-key="${key}" data-value="${v}">${lab(v)}</button>`).join("")}</div></div>`;
        const el = show("settings", `
        <h2 class="mid">${t("set.title")}</h2>
        <div class="settings-list">
          <div class="set-row"><span>${t("set.music")}</span><input type="range" min="0" max="1" step="0.05" value="${s.music}" data-key="music"></div>
          <div class="set-row"><span>${t("set.sfx")}</span><input type="range" min="0" max="1" step="0.05" value="${s.sfx}" data-key="sfx"></div>
          ${choice("controls", "set.controls", CONTROL_MODES, (v) => t("set.ctl." + v))}
          ${toggle("autoAim", "set.autoAim", "set.autoAimNote")}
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
        <button class="btn primary back primary-action">${t("set.back")}</button>`);
        el.querySelectorAll("input[type=range]").forEach((r) => r.addEventListener("input", () => cb.onSetting(r.dataset.key, Number(r.value))));
        el.querySelectorAll(".toggle").forEach((b) => b.addEventListener("click", () => {
          const v = !cb.getSettings()[b.dataset.key];
          cb.onSetting(b.dataset.key, v);
          b.classList.toggle("on", v);
          b.textContent = t(v ? "on" : "off");
        }));
        el.querySelectorAll(".choice").forEach((b) => b.addEventListener("click", () => {
          cb.onSetting(b.dataset.key, b.dataset.value);
          if (b.dataset.key === "lang") {
            screens.settings();
            return;
          }
          el.querySelectorAll(`.choice[data-key="${b.dataset.key}"]`).forEach((x) => x.classList.toggle("on", x === b));
        }));
        el.querySelector(".back").addEventListener("click", () => {
          const f = backTo;
          backTo = null;
          (f || cb.onMenu)();
        });
      },
      // r: { night, loot, bonus, gate (0..1), kills, heads, newBest }
      morning(r) {
        const el = show("morning", `
        <div class="over-title">${t("morning.title")}</div>
        <div class="over-sub">${t("morning.survived", {
          n: r.night
        })}${r.newBest ? ` \xB7 <b class="rec">${t("morning.record")}</b>` : ""}</div>
        <div class="loot"><span class="coin-ico">${ICONS.coin}</span><b class="count">0</b></div>
        <div class="over-stats">
          <div class="stat"><b>${r.loot}</b><small>${t("morning.loot")}</small></div>
          <div class="stat"><b>+${r.bonus}</b><small>${t("morning.bonus")}</small></div>
          <div class="stat"><b>${Math.round(r.gate * 100)}%</b><small>${t("morning.gate")}</small></div>
          <div class="stat"><b>${r.kills}</b><small>${t("morning.kills")}</small></div>
          <div class="stat"><b>${r.heads}</b><small>${t("morning.heads")}</small></div>
        </div>
        ${r.rewards ? screens.rewardBlock(r.rewards) : ""}
        ${cb.canDouble?.() ? `<button class="btn double"><span class="ad-badge">${t("ad.badge")}</span>${t("ad.double")}</button>` : ""}
        <button class="btn again next primary-action">${t("morning.next")}</button>`, "win");
        if (r.rewards) screens.animateRewards(el, r.rewards);
        el.querySelector(".next").addEventListener("click", () => cb.onToDay());
        const dbl = el.querySelector(".double");
        dbl?.addEventListener("click", async () => {
          dbl.disabled = true;
          if (await cb.onDouble()) {
            dbl.textContent = t("ad.doubled", {
              n: total
            });
            el.querySelector(".count").textContent = 2 * total;
          } else dbl.disabled = false;
        });
        const total = r.loot + r.bonus;
        const c = el.querySelector(".count");
        const t0 = performance.now();
        let lastTick = 0;
        const step = (now) => {
          if (current2 !== "morning") return;
          const u = Math.min(1, (now - t0) / 1100);
          const v = Math.round(total * (1 - (1 - u) ** 3));
          c.textContent = v;
          if (now - lastTick > 70 && u < 1) {
            lastTick = now;
            cb.onCoinTick?.(u);
          }
          if (u < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      },
      // the gate fell: repair it with a rewarded ad, or go on without one (both equally big)
      repairOffer(o) {
        const el = show("over offer", `
        <div class="over-title">${t("over.title")}</div>
        <div class="over-sub">${t("ad.repairText", {
          n: o.percent
        })}</div>
        <button class="btn offer-btn watch"><span class="ad-badge">${t("ad.badge")}</span>${t("ad.repair")}</button>
        <button class="btn offer-btn no">${t("ad.no")}</button>`, "lose");
        el.querySelector(".watch").addEventListener("click", () => {
          el.querySelectorAll("button").forEach((b) => {
            b.disabled = true;
          });
          cb.onRepair();
        });
        el.querySelector(".no").addEventListener("click", () => cb.onDeclineRepair());
      },
      // r: { night, tip, kills, gate }
      over(r) {
        const el = show("over", `
        <div class="over-title">${t("over.title")}</div>
        <div class="over-sub">${t("over.night", {
          n: r.night
        })}</div>
        ${r.tip ? `<div class="over-tip">${t(r.tip)}</div>` : ""}
        <div class="over-note">${t("over.kept")}</div>
        ${r.rewards ? screens.rewardBlock({
          ...r.rewards,
          won: false
        }) : ""}
        <button class="btn again retry primary-action">${t("over.again")}</button>
        <div class="row"><button class="btn small today">${t("over.day")}</button><button class="btn small menu">${t("over.menu")}</button></div>`, "lose");
        el.querySelector(".retry").addEventListener("click", () => cb.onAgain());
        el.querySelector(".today").addEventListener("click", () => cb.onToDay());
        el.querySelector(".menu").addEventListener("click", () => cb.onMenu());
        if (r.rewards) screens.animateRewards(el, r.rewards);
      },
      // end of a daily night or an endless storm
      modeOver(r) {
        const daily = r.mode === "daily";
        const sub = daily ? t("daily.points", {
          n: r.score
        }) + (r.newBest ? ` \xB7 <b class="rec">${t("daily.best")}</b>` : ` \xB7 ${t("daily.today", {
          n: r.best
        })}`) : t(r.survived === 1 ? "endless.result1" : "endless.result", {
          n: r.survived
        }) + (r.newBest ? ` \xB7 <b class="rec">${t("morning.record")}</b>` : ` \xB7 ${t(r.best === 1 ? "endless.best1" : "endless.best", {
          n: r.best
        })}`);
        const el = show("over", `
        <div class="over-title">${daily ? t(r.won ? "morning.title" : "over.title") : t("endless.over")}</div>
        <div class="over-sub">${sub}</div>
        ${daily ? screens.rivalTable(r.rivals, r.score, r.coins) : ""}
        <div class="over-stats">
          <div class="stat"><b>${r.kills}</b><small>${t("morning.kills")}</small></div>
          <div class="stat"><b>${r.heads}</b><small>${t("morning.heads")}</small></div>
          ${daily ? `<div class="stat"><b>${Math.round(r.gate * 100)}%</b><small>${t("morning.gate")}</small></div>` : ""}
        </div>
        ${r.rewards ? screens.rewardBlock(r.rewards) : ""}
        <button class="btn again retry primary-action">${t("over.again")}</button>
        <div class="row"><button class="btn small to-modes">${t("menu.modes")}</button><button class="btn small menu">${t("over.menu")}</button></div>`, r.won || r.survived > 0 ? "win" : "lose");
        el.querySelector(".retry").addEventListener("click", () => cb.onAgain());
        el.querySelector(".to-modes").addEventListener("click", () => {
          cb.onMenu();
          screens.modes();
        });
        el.querySelector(".menu").addEventListener("click", () => cb.onMenu());
        if (r.rewards) screens.animateRewards(el, r.rewards);
      },
      message(text) {
        show("message", `<div class="mid">${text}</div>`);
      }
    };
    addMetaScreens(screens, show, cb);
    return screens;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/ui/hud.js
  function createHud(app, cb) {
    const el = document.createElement("div");
    el.className = "hud";
    el.hidden = true;
    el.innerHTML = `
    <div class="topbar">
      <button class="pause-btn" aria-label="${t("pause")}"><i></i><i></i></button>
      <div class="mid">
        <div class="night-label"></div>
        <div class="waves"></div>
      </div>
      <div class="gatebar" aria-label="gate"><span class="gate-ico">${ICONS.gate}</span><div class="bar"><i></i><em></em></div></div>
      <div class="coins"><span class="coin-ico">${ICONS.coin}</span><b>0</b></div>
    </div>
    <div class="scorebar" hidden><b>0</b><div class="track"><i></i></div></div>
    <div class="bossbar" hidden><span>BOSS</span><div class="bar"><i></i></div></div>
    <button class="special-btn" aria-label="${t("special")}"><svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><circle class="fill" cx="50" cy="50" r="44"/></svg><span class="ico">${ICONS.fire}</span></button>
    <div class="aim-zone" hidden><span>${ICONS.hand}</span></div>
    <div class="daybar" hidden>
      <button class="era-btn" hidden></button>
      <div class="day-hint"></div>
      <button class="btn start-btn"></button>
    </div>`;
    app.appendChild(el);
    const banner = document.createElement("div");
    banner.className = "banner";
    app.appendChild(banner);
    const card = document.createElement("div");
    card.className = "intro-card";
    card.hidden = true;
    card.innerHTML = '<canvas width="160" height="160"></canvas><b></b>';
    app.appendChild(card);
    const hand = document.createElement("div");
    hand.className = "tut-hand";
    hand.hidden = true;
    hand.innerHTML = `<div class="hand-ico">${ICONS.hand}</div><span></span>`;
    app.appendChild(hand);
    const toast = document.createElement("div");
    toast.className = "toast";
    app.appendChild(toast);
    const $ = (s) => el.querySelector(s);
    const stop = (e) => e.stopPropagation();
    for (const b of el.querySelectorAll("button")) b.addEventListener("pointerdown", stop);
    $(".pause-btn").addEventListener("click", () => cb.onPause());
    $(".special-btn").addEventListener("click", () => cb.onSpecial());
    $(".start-btn").addEventListener("click", () => cb.onStartNight());
    $(".era-btn").addEventListener("click", () => cb.onEra());
    let bannerTimer = 0, toastTimer = 0, cardTimer = 0;
    let shownCoins = -1, waveKey = "", scoreKey = "";
    const api = {
      el,
      show(v) {
        el.hidden = !v;
        if (!v) {
          hand.hidden = true;
          card.hidden = true;
        }
      },
      mode(m) {
        el.dataset.mode = m;
        $(".daybar").hidden = m !== "day";
        $(".special-btn").hidden = m !== "night";
      },
      setNight(label) {
        $(".night-label").textContent = label;
      },
      setWaves(count, current2) {
        const key = count + ":" + current2;
        if (key === waveKey) return;
        waveKey = key;
        $(".waves").innerHTML = Array.from({
          length: count
        }, (_, i) => `<i class="${i < current2 ? "done" : i === current2 ? "now" : ""}"></i>`).join("");
      },
      setGate(k, hit) {
        $(".gatebar .bar i").style.transform = `scaleX(${Math.max(0, k)})`;
        $(".gatebar").classList.toggle("low", k < 0.34);
        if (hit) {
          const b = $(".gatebar");
          b.classList.remove("hit");
          void b.offsetWidth;
          b.classList.add("hit");
        }
      },
      setCoins(n) {
        if (n === shownCoins) return;
        const up = n > shownCoins && shownCoins >= 0;
        shownCoins = n;
        $(".coins b").textContent = n;
        if (up) {
          const c = $(".coins");
          c.classList.remove("bump");
          void c.offsetWidth;
          c.classList.add("bump");
        }
      },
      coinTarget() {
        const r = $(".coins").getBoundingClientRect();
        return {
          x: r.left + r.width / 2,
          y: r.top + r.height / 2
        };
      },
      setBoss(z) {
        const bb = $(".bossbar");
        if (!z) {
          bb.hidden = true;
          return;
        }
        bb.hidden = false;
        bb.querySelector("i").style.transform = `scaleX(${Math.max(0, z.hp / z.max)})`;
      },
      // daily night: points, a line for the own record, a mark per rival. null = hidden
      setScore(o) {
        const sb = $(".scorebar");
        sb.hidden = !o;
        if (!o) {
          scoreKey = "";
          return;
        }
        const top = Math.max(o.record || 0, ...Object.values(o.rivals)) * 1.12;
        const key = `${o.record}|${Object.values(o.rivals).join()}`;
        if (key !== scoreKey) {
          scoreKey = key;
          sb.querySelectorAll(".mark").forEach((m) => m.remove());
          const mark = (v, cls, text) => {
            const m = document.createElement("span");
            m.className = "mark " + cls;
            m.style.left = `${Math.min(100, 100 * v / top)}%`;
            m.dataset.v = v;
            m.textContent = text;
            sb.querySelector(".track").appendChild(m);
          };
          RIVALS.forEach((r, i) => mark(o.rivals[r.id], i % 2 ? "rival low" : "rival", String(i + 1)));
          if (o.record > 0) mark(o.record, "record", "");
        }
        sb.querySelector("b").textContent = o.score;
        sb.querySelector(".track i").style.transform = `scaleX(${Math.min(1, o.score / top)})`;
        sb.querySelectorAll(".mark").forEach((m) => m.classList.toggle("done", o.score > Number(m.dataset.v)));
      },
      dayLabel(text) {
        $(".start-btn").textContent = text;
      },
      setSpecial(k, ready) {
        const b = $(".special-btn");
        b.style.setProperty("--k", Math.max(0, Math.min(1, k)));
        b.classList.toggle("ready", !!ready);
      },
      setControls(mode, showZone) {
        el.dataset.controls = mode;
        $(".aim-zone").hidden = !showZone;
      },
      aimZoneRect() {
        const z = $(".aim-zone");
        if (z.hidden) return null;
        return z.getBoundingClientRect();
      },
      specialRect() {
        return $(".special-btn").getBoundingClientRect();
      },
      day(o) {
        $(".start-btn").textContent = o.label || t("day.start", {
          n: o.night
        });
        const e = $(".era-btn");
        e.hidden = !o.era;
        if (o.era) {
          e.disabled = !!o.era.locked || !o.era.affordable;
          e.classList.toggle("glow", !o.era.locked && o.era.affordable);
          e.innerHTML = o.era.locked ? `<span class="ico">${ICONS.castle}</span><span>${t("day.eraLocked." + o.era.next, {
            n: o.era.from
          })}</span>` : `<span class="ico">${ICONS.castle}</span><span>${t("day.era." + o.era.next)}</span><small>${ICONS.coin}${o.era.price}</small>`;
        }
        $(".day-hint").textContent = o.hint ? t("day.hint") : "";
      },
      banner(text, cls = "", ms = 1300) {
        banner.className = "banner";
        void banner.offsetWidth;
        banner.textContent = text;
        banner.className = `banner show ${cls}`;
        clearTimeout(bannerTimer);
        bannerTimer = setTimeout(() => {
          banner.className = "banner";
        }, ms);
      },
      intro(kind, word) {
        const c = card.querySelector("canvas");
        const g = c.getContext("2d");
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, 160, 160);
        const s = {
          walker: 2.4,
          runner: 2.6,
          shield: 2.3,
          brute: 1.6,
          boss: 1.05,
          guard: 3.6,
          trap: 3
        }[kind] || 2.4;
        g.setTransform(s, 0, 0, s, 80, 150);
        if (kind === "guard") drawGuard(g, 0, "ready", 0, false);
        else if (kind !== "trap") drawZombie(g, kind, 1, 1, {
          door: kind === "shield"
        });
        card.querySelector("b").textContent = word;
        card.hidden = false;
        card.classList.remove("show");
        void card.offsetWidth;
        card.classList.add("show");
        clearTimeout(cardTimer);
        cardTimer = setTimeout(() => {
          card.hidden = true;
        }, 1700);
      },
      // tutorial hand: at screen point, gesture 'drag' (pull down) or 'tap', one word
      hand(at, gesture, word) {
        if (!at) {
          hand.hidden = true;
          return;
        }
        hand.hidden = false;
        hand.className = `tut-hand ${gesture}`;
        hand.style.left = at.x + "px";
        hand.style.top = at.y + "px";
        hand.querySelector("span").textContent = word || "";
      },
      toast(text, ms = 2200) {
        toast.textContent = text;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("show"), ms);
      }
    };
    return api;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/ui/buildmenu.js
  function createBuildMenu(app, cb) {
    const el = document.createElement("div");
    el.className = "buildmenu";
    el.hidden = true;
    app.appendChild(el);
    let opts = [], onPick = null;
    el.addEventListener("pointerdown", (e) => {
      if (e.target === el) {
        e.stopPropagation();
        api.close();
      }
    });
    const api = {
      get open() {
        return !el.hidden;
      },
      // at: screen point (CSS px), options: [{ icon, label, price, disabled, note }]
      show(at, options, pick) {
        opts = options;
        onPick = pick;
        const W2 = app.clientWidth, H = app.clientHeight;
        const R = Math.max(86, Math.min(112, Math.min(W2, H) * 0.22));
        const size = Math.max(74, Math.min(92, Math.min(W2, H) * 0.19));
        const n = options.length;
        const up = at.y > R + size;
        const spread = n === 1 ? 0 : n === 2 ? 1.1 : 1.9;
        el.innerHTML = "";
        el.hidden = false;
        options.forEach((o, i) => {
          const a = (up ? -Math.PI / 2 : Math.PI / 2) + (n === 1 ? 0 : (i / (n - 1) - 0.5) * spread);
          let x = at.x + Math.cos(a) * R, y = at.y + Math.sin(a) * R;
          x = Math.max(size / 2 + 4, Math.min(W2 - size / 2 - 4, x));
          y = Math.max(size / 2 + 50, Math.min(H - size / 2 - 4, y));
          const b = document.createElement("button");
          b.className = `bm-opt ${o.disabled ? "off" : ""} ${o.hot ? "hot" : ""}`;
          b.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px`;
          b.innerHTML = `<span class="ico">${ICONS[o.icon] || ""}</span><b>${o.label}</b>` + (o.price != null ? `<small>${ICONS.coin}${o.price}</small>` : o.note ? `<small class="note">${o.note}</small>` : "") + `<kbd>${i + 1}</kbd>`;
          b.addEventListener("pointerdown", (e) => e.stopPropagation());
          b.addEventListener("click", (e) => {
            e.stopPropagation();
            api.pick(i);
          });
          el.appendChild(b);
        });
      },
      pick(i) {
        const o = opts[i];
        if (!o) return;
        if (o.disabled) {
          cb.onDenied?.();
          const b = el.children[i];
          b?.classList.remove("shake");
          void b?.offsetWidth;
          b?.classList.add("shake");
          return;
        }
        const f = onPick;
        api.close();
        f?.(o);
      },
      close() {
        if (el.hidden) return;
        el.hidden = true;
        el.innerHTML = "";
        opts = [];
        onPick = null;
        cb.onClose?.();
      }
    };
    return api;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/core/waves.js
  var WAVE_GAP = 5;
  function nightPlan(n, salt = null) {
    n = Math.max(1, Math.floor(n));
    const rng = createRng(salt == null ? hashSeed("waves", n) : hashSeed("waves", n, salt));
    const lanes = openLanes(n);
    const waveCount = n === 1 ? 3 : n <= 3 ? 4 : 5;
    const spawnTime = CURVE.spawnTime(n);
    let hpMul = CURVE.hp(n);
    const spdMul = CURVE.speed(n);
    const dmgMul = CURVE.dmg(n);
    const boss = n % 5 === 0;
    const budget = CURVE.budget(n) * (boss ? 0.85 : 1);
    const counts = {
      walker: 0,
      runner: 0,
      brute: 0,
      shield: 0
    };
    const share = {
      runner: n >= FIRST_NIGHT.runner ? Math.min(0.12, 0.05 + 0.01 * (n - 2)) : 0,
      brute: n >= FIRST_NIGHT.brute ? Math.min(0.3, 0.12 + 0.01 * (n - 4)) : 0,
      shield: n >= FIRST_NIGHT.shield ? Math.min(0.18, 0.08 + 6e-3 * (n - 7)) : 0
    };
    let rest = budget;
    const typeHp = {
      walker: 1,
      runner: 1,
      brute: 1,
      shield: 1
    };
    for (const k of [
      "runner",
      "brute",
      "shield"
    ]) {
      if (!share[k]) continue;
      const exact = budget * share[k] / ZTYPES[k].cost;
      counts[k] = Math.max(1, Math.round(exact));
      typeHp[k] = Math.max(0.7, Math.min(1.3, exact / counts[k]));
      rest -= exact * ZTYPES[k].cost;
    }
    counts.walker = Math.max(3, Math.round(rest / ZTYPES.walker.cost));
    const total = counts.walker + counts.runner + counts.brute + counts.shield;
    const maxCount = CURVE.maxCount(n);
    if (total > maxCount) {
      const before = sumHp(counts);
      const k = maxCount / total;
      for (const t3 of Object.keys(counts)) counts[t3] = Math.max(t3 === "walker" ? 3 : counts[t3] ? 1 : 0, Math.round(counts[t3] * k));
      hpMul *= before / sumHp(counts);
    }
    const weights = Array.from({
      length: waveCount
    }, (_, k) => 1 + 0.4 * k);
    const wsum = weights.reduce((a, b) => a + b, 0);
    const waveLen = weights.map((w) => (spawnTime - WAVE_GAP * (waveCount - 1)) * w / wsum);
    const pools = Array.from({
      length: waveCount
    }, () => []);
    const deal = (type, count, from) => {
      const ws = weights.map((w, k) => k >= from ? w * (type === "walker" || type === "runner" ? 1 : 1 + k * 0.5) : 0);
      const s = ws.reduce((a, b) => a + b, 0);
      let given = 0;
      for (let k = 0; k < waveCount; k++) {
        const c = k === waveCount - 1 ? count - given : Math.round(count * ws[k] / s);
        for (let i = 0; i < c; i++) pools[k].push(type);
        given += c;
      }
    };
    deal("walker", counts.walker, 0);
    deal("runner", counts.runner, n === FIRST_NIGHT.runner ? 1 : 0);
    deal("brute", counts.brute, n === FIRST_NIGHT.brute ? 2 : 1);
    deal("shield", counts.shield, n === FIRST_NIGHT.shield ? 2 : 1);
    const spawns = [];
    const waveStarts = [];
    let t2 = 2;
    for (let k = 0; k < waveCount; k++) {
      waveStarts.push(t2);
      const pool = pools[k];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = rng.int(0, i);
        [pool[i], pool[j]] = [
          pool[j],
          pool[i]
        ];
      }
      const heavy = {
        walker: 0,
        runner: 0.5,
        shield: 1,
        brute: 1.5
      };
      pool.sort((a, b) => heavy[a] - heavy[b] + (rng.next() - 0.5) * 2.2);
      const len = waveLen[k];
      let laneTurn = rng.int(0, lanes.length - 1);
      pool.forEach((type, i) => {
        const at = t2 + len * (i + rng.range(0.1, 0.9)) / Math.max(1, pool.length);
        laneTurn = (laneTurn + (rng.chance(0.65) ? 1 : 2)) % lanes.length;
        spawns.push({
          t: at,
          lane: lanes[laneTurn],
          type,
          off: rng.range(-11, 11),
          wave: k
        });
      });
      if (boss && k === waveCount - 1) spawns.push({
        t: t2 + len * 0.35,
        lane: 1,
        type: "boss",
        off: 0,
        wave: k
      });
      t2 += len + WAVE_GAP;
    }
    spawns.sort((a, b) => a.t - b.t);
    return {
      n,
      lanes,
      waveCount,
      waveStarts,
      spawns,
      hpMul,
      spdMul,
      dmgMul,
      spawnTime,
      boss,
      counts,
      typeHp
    };
  }
  function sumHp(c) {
    return c.walker * ZTYPES.walker.hp + c.runner * ZTYPES.runner.hp + c.brute * ZTYPES.brute.hp + c.shield * (ZTYPES.shield.hp + ZTYPES.shield.shield * 0.5);
  }
  function bossHp(n) {
    const k = ZTYPES.boss.hp / 300;
    return k * (n <= 10 ? 840 + 172 * Math.max(0, n - 5) : 1700 + 2600 * Math.sqrt((n - 10) / 5));
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/core/night.js
  var WARN_TIME = 3;
  function createNight({ night, castle, bank, seen = null, cap = MAX_ALIVE, unlosable = night === 1, events = true, salt = null }) {
    const plan = nightPlan(night, salt);
    const N = {
      night,
      plan,
      castle,
      bank,
      state: "run",
      time: 0,
      spawnClock: 0,
      next: 0,
      wave: -1,
      zombies: [],
      arrows: [],
      bolts: [],
      lobs: [],
      towers: [],
      traps: [],
      guards: [],
      gate: {
        hp: 0,
        max: 0,
        crack: 0
      },
      hero: {
        cd: 0,
        charge: 0,
        need: 12,
        dmg: 10,
        head: 2.5,
        specialMul: 1,
        combo: 0,
        bestCombo: 0,
        cooldown: 0.3,
        lastShot: -9
      },
      stats: {
        shots: 0,
        hits: 0,
        heads: 0,
        blocks: 0,
        kills: 0,
        coins: 0,
        gateDamage: 0,
        specials: 0,
        killsBy: {},
        killedTypes: {},
        dmgBy: {},
        gateBy: {},
        leakedBy: {},
        leaked: 0,
        score: 0
      },
      events: [],
      warned: /* @__PURE__ */ new Set(),
      cap,
      unlosable,
      lastKill: null,
      ids: 0
    };
    const emit = events ? (type, data = {}) => {
      data.type = type;
      N.events.push(data);
    } : () => {
    };
    const tmp = {};
    function refresh(first = false) {
      const old = N.towers;
      N.towers = [];
      castle.plots.forEach((p, i) => {
        if (!p) return;
        const s = towerStats(castle, p);
        const prev = old.find((t2) => t2.i === i);
        const crew = Array.from({
          length: s.crew
        }, (_, k) => {
          const old2 = prev && prev.crew[k];
          return old2 ? old2 : {
            cd: 0.4 + i * 0.07 + k / (s.rate * s.crew),
            angle: -Math.PI / 2,
            fireT: 9
          };
        });
        N.towers.push({
          i,
          x: PLOTS[i].x,
          y: PLOTS[i].y,
          ...s,
          crew,
          angle: prev ? prev.angle : -Math.PI / 2,
          fireT: prev ? prev.fireT : 9
        });
      });
      N.traps = [];
      castle.traps.forEach((lvl, i) => {
        if (lvl > 0) N.traps.push({
          i,
          ...TRAPS[i],
          ...trapStats(castle, lvl),
          hot: 0
        });
      });
      const gs = guardStats(castle);
      while (N.guards.length < gs.count) {
        const slot = [
          1,
          0,
          2
        ][N.guards.length];
        N.guards.push({
          slot,
          x: GUARD_SLOTS[slot].x,
          y: GUARD_SLOTS[slot].y,
          hp: gs.hp,
          max: gs.hp,
          dps: gs.dps,
          state: "ready",
          target: null,
          t: 0,
          swing: 0
        });
      }
      for (const g of N.guards) {
        const k = g.max ? g.hp / g.max : 1;
        g.max = gs.hp;
        g.hp = gs.hp * k;
        g.dps = gs.dps;
      }
      N.guardRespawn = gs.respawn;
      const max = gateMax(castle);
      if (first) N.gate.hp = max;
      else N.gate.hp += Math.max(0, max - N.gate.max);
      N.gate.max = max;
      const h = heroStats(castle);
      Object.assign(N.hero, {
        dmg: h.dmg,
        head: h.head,
        need: h.need,
        specialMul: h.specialMul,
        cooldown: h.cooldown
      });
    }
    refresh(true);
    function spawn(s) {
      const def = ZTYPES[s.type];
      const isBoss = s.type === "boss";
      const hp = isBoss ? bossHp(night) : def.hp * plan.hpMul * (plan.typeHp[s.type] || 1);
      const slow1 = night === 1 ? 0.85 : 1;
      const z = {
        id: ++N.ids,
        type: s.type,
        def,
        lane: s.lane,
        d: 0,
        off: s.off,
        wave: s.wave,
        hp,
        max: hp,
        shield: def.shield ? def.shield * plan.hpMul : 0,
        shieldMax: def.shield ? def.shield * plan.hpMul : 0,
        speed: def.speed * plan.spdMul * slow1,
        dmg: def.dmg * plan.dmgMul,
        rate: def.rate,
        state: "walk",
        atk: def.rate * 0.6,
        engaged: null,
        x: 0,
        y: 0,
        age: 0,
        flash: 0,
        flashAt: -9,
        slowNow: 1,
        burnT: 0,
        burnDps: 0,
        scale: 1,
        hitT: -9,
        coins: isBoss ? BOSS.coins(night) : def.coins,
        dead: false,
        boss: isBoss
      };
      place(z);
      N.zombies.push(z);
      if (seen && !seen[s.type]) {
        seen[s.type] = true;
        emit("newType", {
          z,
          kind: s.type
        });
      }
      emit("spawn", {
        z
      });
      if (isBoss) emit("bossIn", {
        z
      });
    }
    function place(z) {
      const p = posAt(LANES[z.lane], z.d, tmp);
      z.x = p.x - p.dy * z.off;
      z.y = p.y + p.dx * z.off;
    }
    function damage(z, amount, src) {
      if (z.dead || amount <= 0) return "none";
      const front = src === "hero" || src === "head" || src === "bolt";
      if (z.shield > 0 && front) {
        N.stats.blocks++;
        emit("block", {
          z
        });
        return "block";
      }
      if (z.shield > 0 && (src === "area" || src === "special")) {
        z.shield -= amount;
        if (z.shield <= 0) {
          z.shield = 0;
          emit("shieldBreak", {
            z
          });
        }
      }
      const dealt = Math.min(amount, z.hp);
      N.stats.dmgBy[src] = (N.stats.dmgBy[src] || 0) + dealt;
      z.hp -= amount;
      if (src !== "burn" && src !== "trap" && N.time - z.flashAt > 0.45) {
        z.flash = 0.09;
        z.flashAt = N.time;
      }
      if (z.hp <= 0) kill(z, src);
      return "hit";
    }
    function kill(z, src) {
      z.dead = true;
      z.hp = 0;
      if (z.engaged) {
        z.engaged.state = "ready";
        z.engaged.target = null;
        z.engaged = null;
      }
      bank.coins += z.coins;
      N.stats.coins += z.coins;
      N.stats.kills++;
      N.stats.score += z.def.score;
      N.stats.killsBy[src] = (N.stats.killsBy[src] || 0) + 1;
      N.stats.killedTypes[z.type] = (N.stats.killedTypes[z.type] || 0) + 1;
      const last = N.next >= plan.spawns.length && N.zombies.every((o) => o.dead);
      N.lastKill = z;
      emit("kill", {
        z,
        src,
        coins: z.coins,
        last
      });
    }
    function areaDamage(x, y, radius, dmg, burnDps = 0, burnT = 0, src = "area") {
      let n = 0;
      for (const z of N.zombies) {
        if (z.dead) continue;
        const r = radius + z.def.r * z.scale * 0.6;
        if ((z.x - x) ** 2 + (z.y - y) ** 2 > r * r) continue;
        n++;
        if (burnDps) {
          z.burnDps = Math.max(z.burnDps, burnDps);
          z.burnT = Math.max(z.burnT, burnT);
        }
        damage(z, src === "area" && (z.type === "brute" || z.boss) ? dmg * BIG_BONUS : dmg, src);
      }
      return n;
    }
    const inRange = [];
    function targetsInRange(x, y, range) {
      inRange.length = 0;
      for (const z of N.zombies) {
        if (z.dead || z.y < 8) continue;
        if ((z.x - x) ** 2 + (z.y - y) ** 2 > range * range) continue;
        z._p = z.d / LANES[z.lane].len + (z.state !== "walk" ? 1 : 0);
        inRange.push(z);
      }
      inRange.sort((a, b) => b._p - a._p);
      return inRange;
    }
    function firstInRange(x, y, range) {
      let best = null, bestP = -1;
      for (const z of N.zombies) {
        if (z.dead || z.y < 8) continue;
        if ((z.x - x) ** 2 + (z.y - y) ** 2 > range * range) continue;
        const p = z.d / LANES[z.lane].len + (z.state !== "walk" ? 1 : 0);
        if (p > bestP) {
          bestP = p;
          best = z;
        }
      }
      return best;
    }
    N.fire = (tx, ty) => {
      if (N.state !== "run" || N.hero.cd > 0) return false;
      N.hero.cd = N.hero.cooldown;
      const a = createArrow(tx, ty);
      a.kind = "hero";
      N.arrows.push(a);
      N.stats.shots++;
      N.hero.lastShot = N.time;
      emit("shoot", {
        a
      });
      return true;
    };
    N.specialReady = () => N.hero.charge >= N.hero.need;
    N.specialTarget = () => {
      let best = null, bestScore = 0;
      const R = 80;
      for (const c of N.zombies) {
        if (c.dead || c.y < 30) continue;
        const pc = predict(c, 0.6);
        let score = 0;
        for (const z of N.zombies) {
          if (z.dead) continue;
          if ((z.x - pc.x) ** 2 + (z.y - pc.y) ** 2 <= R * R) score += 1 + z.d / LANES[z.lane].len + (z.def.cost || 3) * 0.15;
        }
        if (score > bestScore) {
          bestScore = score;
          best = {
            x: pc.x,
            y: pc.y
          };
        }
      }
      return best;
    };
    N.fireSpecial = (tx, ty) => {
      if (N.state !== "run" || !N.specialReady()) return false;
      let target = tx != null ? {
        x: tx,
        y: ty
      } : N.specialTarget();
      if (!target) return false;
      N.hero.charge = 0;
      N.stats.specials++;
      const mul = N.hero.specialMul;
      if (castle.era === 0) {
        const v = SPECIAL.volley;
        for (let i = 0; i < v.arrows; i++) {
          const ang = i / v.arrows * Math.PI * 2 + 0.4;
          const rr2 = i === 0 ? 0 : v.spread * (0.55 + 0.45 * (i * 37 % 10) / 10);
          const x = target.x + Math.cos(ang) * rr2, y = target.y + Math.sin(ang) * rr2 * 0.8;
          N.lobs.push(lob(HERO.x, HERO.y, HERO.z, x, y, 0.5 + i * 0.07, {
            kind: "fire",
            radius: v.radius,
            dmg: v.dmg * mul,
            burnDps: v.burn * mul,
            burnT: v.burnT,
            arc: 120
          }));
        }
      } else if (castle.era === 1) {
        const p = SPECIAL.pot;
        N.lobs.push(lob(HERO.x, HERO.y, HERO.z, target.x, target.y, 0.75, {
          kind: "pot",
          radius: p.radius,
          dmg: p.dmg * mul,
          burnDps: p.burn * mul,
          burnT: p.burnT,
          arc: 200
        }));
      } else {
        const p = SPECIAL.shards;
        N.lobs.push(lob(HERO.x, HERO.y, HERO.z, target.x, target.y, 0.7, {
          kind: "shards",
          radius: p.radius,
          dmg: p.dmg * mul,
          arc: 180
        }));
      }
      emit("special", {
        x: target.x,
        y: target.y,
        era: castle.era
      });
      return true;
    };
    function lob(x0, y0, z0, tx, ty, T, o) {
      return {
        x0,
        y0,
        z0,
        tx,
        ty,
        t: 0,
        T,
        arc: o.arc || 90,
        ...o
      };
    }
    N.build = (buy, ctx = {}) => {
      const paid = purchase(castle, bank, buy, {
        ...ctx,
        night
      });
      if (paid == null) return null;
      refresh();
      emit("build", {
        buy,
        paid
      });
      return paid;
    };
    N.refresh = () => refresh();
    N.warnings = () => {
      const out = [];
      const seenLane = /* @__PURE__ */ new Set();
      for (let i = N.next; i < plan.spawns.length; i++) {
        const s = plan.spawns[i];
        const dt = s.t - N.spawnClock;
        if (dt > WARN_TIME) break;
        if (seenLane.has(s.lane)) continue;
        seenLane.add(s.lane);
        out.push({
          lane: s.lane,
          type: s.type,
          in: dt
        });
      }
      return out;
    };
    N.step = (dt = DT) => {
      if (N.state !== "run") return;
      N.time += dt;
      const hero = N.hero;
      hero.cd = Math.max(0, hero.cd - dt);
      const alive = N.zombies.length;
      if (alive < N.cap) N.spawnClock += dt;
      while (N.next < plan.spawns.length && plan.spawns[N.next].t <= N.spawnClock) spawn(plan.spawns[N.next++]);
      if (N.zombies.length > (N.maxAlive || 0)) N.maxAlive = N.zombies.length;
      let w = N.wave;
      while (w + 1 < plan.waveStarts.length && plan.waveStarts[w + 1] <= N.spawnClock) w++;
      if (w !== N.wave) {
        N.wave = w;
        emit("wave", {
          i: w,
          last: w === plan.waveCount - 1
        });
      }
      for (let i = N.next; i < plan.spawns.length; i++) {
        const s = plan.spawns[i];
        if (s.t - N.spawnClock > WARN_TIME) break;
        if (!N.warned.has(i)) {
          N.warned.add(i);
          if (s.type !== "walker") emit("warn", {
            lane: s.lane,
            kind: s.type
          });
        }
      }
      for (const z of N.zombies) {
        if (z.dead) continue;
        z.age += dt;
        z.flash = Math.max(0, z.flash - dt);
        z.slowNow = 1;
        for (const tr of N.traps) {
          if (!inTrap(tr, z.x, z.y)) continue;
          tr.hot = 0.3;
          z.slowNow = Math.min(z.slowNow, tr.slow);
          if (tr.burn) {
            z.burnDps = Math.max(z.burnDps, tr.dps * 0.4);
            z.burnT = Math.max(z.burnT, tr.burn);
          }
          damage(z, tr.dps * dt, "trap");
          if (z.dead) break;
        }
        if (z.dead) continue;
        if (z.burnT > 0) {
          z.burnT -= dt;
          damage(z, z.burnDps * dt, "burn");
          if (z.dead) continue;
          if (z.burnT <= 0) z.burnDps = 0;
        }
        const len = LANES[z.lane].len;
        if (z.state === "walk") {
          z.d += z.speed * z.slowNow * dt;
          if (!z.boss && z.d >= len - ENGAGE && z.d < len - ENGAGE + 30) {
            const g = freeGuard(z);
            if (g) {
              z.state = "fight";
              z.engaged = g;
              g.state = "fight";
              g.target = z;
              g.swing = 0;
              z.atk = z.rate * 0.5;
            }
          }
          if (z.d >= len) {
            z.d = len;
            z.state = "gate";
            z.atk = z.rate * 0.4;
            N.stats.leaked++;
            N.stats.leakedBy[z.type] = (N.stats.leakedBy[z.type] || 0) + 1;
          }
          place(z);
        } else if (z.state === "fight") {
          const g = z.engaged;
          if (!g || g.target !== z || g.state !== "fight") {
            z.state = "walk";
            z.engaged = null;
            continue;
          }
          z.atk -= dt;
          if (z.atk <= 0) {
            z.atk = z.rate;
            g.hp -= z.dmg * 1.2;
            emit("guardHit", {
              g,
              z
            });
            if (g.hp <= 0) {
              g.hp = 0;
              g.state = "down";
              g.t = N.guardRespawn;
              g.target = null;
              z.engaged = null;
              z.state = "walk";
              emit("guardDown", {
                g
              });
            }
          }
        } else if (z.state === "gate") {
          z.atk -= dt;
          if (z.atk <= 0) {
            z.atk = z.rate;
            hitGate(z);
            if (N.state !== "run") return;
          }
        }
      }
      for (const g of N.guards) {
        g.swing += dt;
        if (g.state === "fight") {
          const z = g.target;
          if (!z || z.dead) {
            g.state = "ready";
            g.target = null;
            continue;
          }
          damage(z, g.dps * dt, "guard");
        } else if (g.state === "down") {
          g.t -= dt;
          if (g.t <= 0) {
            g.state = "ready";
            g.hp = g.max;
            emit("guardBack", {
              g
            });
          }
        } else {
          g.hp = Math.min(g.max, g.hp + g.max * 0.08 * dt);
        }
      }
      for (const t2 of N.towers) {
        t2.fireT += dt;
        let list = null;
        for (let k = 0; k < t2.crew.length; k++) {
          const c = t2.crew[k];
          c.cd -= dt;
          c.fireT += dt;
          if (c.cd > 0) continue;
          if (!list) list = targetsInRange(t2.x, t2.y, t2.range).slice();
          if (!list.length) {
            c.cd = 0.1;
            continue;
          }
          const z = list[k % list.length];
          c.cd = 1 / t2.rate;
          c.fireT = 0;
          t2.fireT = 0;
          c.angle = t2.angle = Math.atan2(z.y - t2.y, z.x - t2.x);
          const ox = (k - (t2.crew.length - 1) / 2) * 7;
          if (t2.kind === "shooter") {
            const dist = Math.hypot(z.x - t2.x, z.y - t2.y);
            N.bolts.push({
              x0: t2.x + ox,
              y0: t2.y,
              z0: 34,
              target: z,
              t: 0,
              T: 0.06 + dist / 950,
              dmg: t2.dmg,
              era: castle.era,
              x: t2.x + ox,
              y: t2.y,
              z: 34
            });
          } else {
            const T = 0.8;
            const p = predict(z, castle.era === 2 ? 1 : T);
            N.lobs.push(lob(t2.x + ox, t2.y, 36, p.x, p.y, castle.era === 2 ? 1 : T, {
              kind: [
                "spear",
                "ball",
                "shell"
              ][castle.era],
              radius: t2.radius,
              dmg: t2.dmg,
              arc: castle.era === 2 ? 220 : 110
            }));
          }
          emit("towerShot", {
            t: t2,
            k
          });
        }
      }
      for (const a of N.arrows) {
        a.t += dt;
        if (a.t < a.T) continue;
        a.done = true;
        const hit = hitTest(N.zombies, a.tx, a.ty);
        if (!hit) {
          hero.combo = 0;
          emit("miss", {
            x: a.tx,
            y: a.ty
          });
          continue;
        }
        N.stats.hits++;
        const res = damage(hit.z, hero.dmg * (hit.head ? hero.head : 1), hit.head ? "head" : "hero");
        if (res === "block") {
          emit("blocked", {
            z: hit.z,
            x: a.tx,
            y: a.ty
          });
          continue;
        }
        if (hit.head) N.stats.heads++;
        hero.combo++;
        hero.bestCombo = Math.max(hero.bestCombo, hero.combo);
        const was = hero.charge >= hero.need;
        hero.charge = Math.min(hero.need, hero.charge + (hit.head ? 2 : 1));
        hit.z.hitT = N.time;
        emit("hit", {
          z: hit.z,
          head: hit.head,
          x: a.tx,
          y: a.ty,
          combo: hero.combo,
          killed: hit.z.dead
        });
        if (!was && hero.charge >= hero.need) emit("specialReady");
      }
      if (N.arrows.length && N.arrows.some((a) => a.done)) N.arrows = N.arrows.filter((a) => !a.done);
      for (const b of N.bolts) {
        b.t += dt;
        const z = b.target;
        const u = Math.min(1, b.t / b.T);
        b.x = b.x0 + (z.x - b.x0) * u;
        b.y = b.y0 + (z.y - z.def.h * 0.5 - b.y0) * u;
        if (b.t < b.T) continue;
        b.done = true;
        if (!z.dead) damage(z, b.dmg, "bolt");
      }
      if (N.bolts.length) N.bolts = N.bolts.filter((b) => !b.done);
      for (const l of N.lobs) {
        l.t += dt;
        if (l.t < l.T) continue;
        l.done = true;
        const n = areaDamage(l.tx, l.ty, l.radius, l.dmg, l.burnDps || 0, l.burnT || 0, l.kind === "fire" || l.kind === "pot" || l.kind === "shards" ? "special" : "area");
        emit("boom", {
          x: l.tx,
          y: l.ty,
          r: l.radius,
          kind: l.kind,
          n
        });
      }
      if (N.lobs.length) N.lobs = N.lobs.filter((l) => !l.done);
      if (N.zombies.some((z) => z.dead)) N.zombies = N.zombies.filter((z) => !z.dead);
      for (const tr of N.traps) tr.hot = Math.max(0, tr.hot - dt);
      if (N.next >= plan.spawns.length && N.zombies.length === 0 && N.state === "run") {
        N.state = "won";
        emit("won");
      }
    };
    function freeGuard(z) {
      let best = null, bd = 1e9;
      for (const g of N.guards) {
        if (g.state !== "ready") continue;
        const d = (g.x - z.x) ** 2 + (g.y - z.y) ** 2;
        if (d < bd) {
          bd = d;
          best = g;
        }
      }
      return best;
    }
    function hitGate(z) {
      const gate = N.gate;
      const before = gate.hp;
      gate.hp -= z.dmg;
      if (N.unlosable) gate.hp = Math.max(1, gate.hp);
      N.stats.gateDamage += before - gate.hp;
      N.stats.gateBy[z.type] = (N.stats.gateBy[z.type] || 0) + (before - gate.hp);
      const k = gate.hp / gate.max;
      const crack = k <= 0.25 ? 3 : k <= 0.5 ? 2 : k <= 0.75 ? 1 : 0;
      emit("gateHit", {
        z,
        dmg: before - gate.hp,
        heavy: z.type === "brute" || z.boss
      });
      if (crack > gate.crack) {
        gate.crack = crack;
        emit("crack", {
          stage: crack
        });
      }
      if (gate.hp <= 0) {
        gate.hp = 0;
        N.state = "lost";
        emit("lost", {
          z
        });
      }
    }
    N.repairGate = (part) => {
      if (N.state !== "lost" || N.repaired) return false;
      N.repaired = true;
      N.state = "run";
      N.gate.hp = N.gate.max * part;
      N.gate.crack = part <= 0.25 ? 3 : part <= 0.5 ? 2 : part <= 0.75 ? 1 : 0;
      for (const z of N.zombies) {
        const len = LANES[z.lane].len;
        if (z.d < len * 0.6) continue;
        z.d = len * (z.boss ? 0.7 : 0.6) - z.id % 5 * 9;
        z.state = "walk";
        z.engaged = null;
        z.atk = z.rate * 0.6;
        place(z);
      }
      for (const g of N.guards) {
        g.state = "ready";
        g.target = null;
        g.hp = g.max;
      }
      emit("repaired");
      return true;
    };
    N.loseReason = () => {
      const byType = {};
      for (const z of N.zombies) if (z.state === "gate") byType[z.type] = (byType[z.type] || 0) + 1;
      if (byType.boss) return "boss";
      if ((byType.brute || 0) >= 1) return "brute";
      if ((byType.shield || 0) >= 2) return "shield";
      if ((byType.runner || 0) >= 3) return "runner";
      return N.towers.length < 3 ? "towers" : "many";
    };
    return N;
  }
  function runNight(N, player, maxTime = 600) {
    while (N.state === "run" && N.time < maxTime) {
      player(N, DT);
      N.step(DT);
      N.events.length = 0;
    }
    return N;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/core/bot.js
  var SKILL = {
    casual: {
      sigma: 26,
      every: 0.7,
      headAim: 0.5
    },
    weak: {
      sigma: 16,
      every: 0.75,
      headAim: 0.5
    },
    standard: {
      sigma: 11,
      every: 0.55,
      headAim: 0.6
    },
    strong: {
      sigma: 6,
      every: 0.47,
      headAim: 0.72
    },
    perfect: {
      sigma: 0,
      every: 0.45,
      headAim: 0.85
    }
  };
  function botTarget(N) {
    let best = null, bp = -1;
    for (const z of N.zombies) {
      if (z.dead || z.y < 40) continue;
      if (z.shield > 0 && N.zombies.length > 1) {
        continue;
      }
      const p = z.d / LANES[z.lane].len + (z.state !== "walk" ? 1 : 0);
      if (p > bp) {
        bp = p;
        best = z;
      }
    }
    if (!best) {
      for (const z of N.zombies) if (!z.dead && z.y >= 40) {
        best = z;
        break;
      }
    }
    return best;
  }
  function createBotPlayer(skill = SKILL.standard, seed = 1) {
    const rng = createRng(hashSeed("bot", seed));
    let wait = 0.6;
    return (N, dt) => {
      wait -= dt;
      if (N.specialReady()) {
        const t2 = N.specialTarget();
        if (t2) N.fireSpecial(t2.x + rng.gauss() * skill.sigma, t2.y + rng.gauss() * skill.sigma);
      }
      if (wait > 0 || N.hero.cd > 0) return;
      const z = botTarget(N);
      if (!z) return;
      const k = z.shield > 0 ? 0.5 : skill.headAim;
      if (skill.mode !== "sling") {
        const sh = shapeOf(z);
        const s2 = skill.sigma * (z.type === "runner" ? 1.3 : 1);
        const a = tapAim(N.zombies, z.x + rng.gauss() * s2, z.y - sh.h * k + rng.gauss() * s2 * 0.9);
        N.fire(a.x, a.y);
        wait = skill.every * rng.range(0.85, 1.15);
        return;
      }
      const p = leadAim(z, k);
      const far = 0.7 + 0.6 * Math.min(1, flightTime(p.x - HERO.x, p.y - HERO.y) / 0.6);
      const s = skill.sigma * far * (z.type === "runner" ? 1.25 : 1);
      N.fire(p.x + rng.gauss() * s, p.y + rng.gauss() * s * 0.9);
      wait = skill.every * rng.range(0.85, 1.15);
    };
  }
  var ORDER = [
    [
      "plot",
      3,
      "shooter"
    ],
    [
      "plot",
      2,
      "shooter"
    ],
    [
      "guards"
    ],
    [
      "plot",
      0,
      "thrower"
    ],
    [
      "plot",
      3
    ],
    [
      "gate"
    ],
    [
      "trap",
      1
    ],
    [
      "plot",
      1,
      "shooter"
    ],
    [
      "hero"
    ],
    [
      "gate"
    ],
    [
      "plot",
      2
    ],
    [
      "guards"
    ],
    [
      "plot",
      4,
      "thrower"
    ],
    [
      "plot",
      5,
      "shooter"
    ],
    [
      "trap",
      0
    ],
    [
      "trap",
      2
    ],
    [
      "plot",
      0
    ],
    [
      "gate"
    ],
    [
      "hero"
    ],
    [
      "plot",
      6,
      "thrower"
    ],
    [
      "plot",
      7,
      "shooter"
    ],
    [
      "gate"
    ],
    [
      "plot",
      1
    ],
    [
      "plot",
      4
    ],
    [
      "plot",
      5
    ],
    [
      "guards"
    ],
    [
      "gate"
    ],
    [
      "plot",
      3
    ],
    [
      "plot",
      2
    ],
    [
      "hero"
    ],
    [
      "plot",
      6
    ],
    [
      "plot",
      7
    ]
  ];
  function toBuy([what, i, kind]) {
    return what === "plot" ? kind ? {
      what,
      i,
      kind
    } : {
      what,
      i
    } : what === "trap" ? {
      what,
      i
    } : {
      what
    };
  }
  function standardBuild(castle, bank, ctx) {
    const bought = [];
    const eraPrice = price(castle, {
      what: "era"
    }, ctx);
    if (eraPrice != null) {
      if (bank.coins >= eraPrice) {
        purchase(castle, bank, {
          what: "era"
        }, ctx);
        bought.push("era");
      } else if (castle.era + 1 < ERA_UNLOCK.length) return bought;
    }
    const nextEra = castle.era + 1;
    const reserve = nextEra < ERA_UNLOCK.length && (ctx.best ?? 0) >= ERA_UNLOCK[nextEra] ? ERA_PRICE[nextEra] : 0;
    const spendable = () => bank.coins - reserve;
    let progress = true;
    while (progress) {
      progress = false;
      for (const step of ORDER) {
        const buy = toBuy(step);
        if (buy.what === "plot" && !buy.kind && !castle.plots[buy.i]) continue;
        if (buy.what === "plot" && buy.kind && castle.plots[buy.i]) continue;
        const c = price(castle, buy, ctx);
        if (c == null) continue;
        if (!isPending(castle, step)) continue;
        if (spendable() < c) return bought;
        purchase(castle, bank, buy, ctx);
        bought.push(step.join(":"));
        progress = true;
        break;
      }
    }
    for (; ; ) {
      let best = null, bc = Infinity;
      const all = [
        ...PLOTS.map((_, i) => ({
          what: "plot",
          i
        })).filter((b) => castle.plots[b.i]),
        ...TRAPS.map((_, i) => ({
          what: "trap",
          i
        })),
        {
          what: "gate"
        },
        {
          what: "guards"
        },
        {
          what: "hero"
        }
      ];
      for (const b of all) {
        const c = price(castle, b, ctx);
        if (c != null && c < bc) {
          bc = c;
          best = b;
        }
      }
      if (!best || spendable() < bc) break;
      purchase(castle, bank, best, ctx);
      bought.push(best.what + (best.i != null ? ":" + best.i : "") + "+");
    }
    return bought;
  }
  function isPending(castle, step) {
    const [what, i, kind] = step;
    const occurrences = ORDER.filter((s) => s[0] === what && s[1] === i && (what !== "plot" || !!s[2] === !!kind));
    const idx = occurrences.indexOf(step);
    if (what === "plot") {
      const p = castle.plots[i];
      if (kind) return !p;
      return p && p.lvl < idx + 2;
    }
    if (what === "trap") return castle.traps[i] < idx + 1;
    if (what === "gate") return castle.gate < idx + 2;
    if (what === "guards") return castle.guards < idx + 1;
    if (what === "hero") return castle.hero < idx + 2;
    return true;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/core/campaign.js
  function tutorialSetup(castle, night) {
    if (night === TUTORIAL.guardNight && castle.guards === 0) castle.guards = 1;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/core/modes.js
  function nightScore(N) {
    const won = N.state === "won";
    const gate = won ? Math.round(SCORE.gate * Math.max(0, N.gate.hp) / N.gate.max) : 0;
    return N.stats.score + SCORE.head * N.stats.heads + SCORE.combo * (N.hero.bestCombo || 0) + gate;
  }
  var liveScore = (N) => N.stats.score + SCORE.head * N.stats.heads + SCORE.combo * (N.hero.bestCombo || 0);
  function presetCastle(n) {
    const castle = defaultCastle();
    const bank = {
      coins: 0
    };
    for (let k = 1; k < n; k++) {
      bank.coins += typicalLoot(k) + CURVE.morningBonus(k);
      standardBuild(castle, bank, {
        night: k + 1,
        best: k
      });
      castle.city = k;
    }
    if (castle.guards === 0 && n >= 2) castle.guards = 1;
    return {
      castle,
      coins: bank.coins
    };
  }
  function typicalLoot(n) {
    const base = n <= 14 ? 12 + 23 * n : 334 + 13.5 * (n - 14);
    return Math.round(base * (n % 5 === 0 ? 1.9 : 1));
  }
  var utcDay = (d = /* @__PURE__ */ new Date()) => d.toISOString().slice(0, 10);
  function dailyInfo(day = utcDay()) {
    const rng = createRng(hashSeed("zombastion-daily", day));
    let night = DAILY.nightFrom + rng.int(0, DAILY.nightSpan);
    if (night % 5 === 0) night++;
    const pre = presetCastle(night);
    return {
      day,
      night,
      castle: pre.castle,
      coins: DAILY.startCoins,
      seed: hashSeed("daily-bot", day)
    };
  }
  function rivalScores(info) {
    const scores = [];
    for (const r of RIVALS) {
      const castle = JSON.parse(JSON.stringify(info.castle));
      const bank = {
        coins: info.coins
      };
      const N = createNight({
        night: info.night,
        castle,
        bank,
        salt: info.day,
        events: false,
        unlosable: false
      });
      runNight(N, createBotPlayer(SKILL[r.skill], info.seed));
      scores.push(nightScore(N));
    }
    scores.sort((a, b) => a - b);
    return Object.fromEntries(RIVALS.map((r, i) => [
      r.id,
      scores[i]
    ]));
  }
  function endlessStart() {
    const pre = presetCastle(ENDLESS.castleNight);
    return {
      castle: pre.castle,
      coins: ENDLESS.startCoins,
      round: 1,
      night: ENDLESS.nightAt(1),
      best: ENDLESS.nightAt(1) - 1,
      survived: 0
    };
  }
  function endlessNext(run) {
    run.coins += CURVE.morningBonus(run.night);
    run.survived++;
    run.best = run.night;
    run.round++;
    run.night = ENDLESS.nightAt(run.round);
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/meta/ads.js
  var createAdState = () => ({
    busy: false,
    playTime: 0,
    rewarded: false,
    doubled: false
  });
  var adsAvailable = (platform) => !!platform && platform.name !== "standalone";
  function mayInterstitial(st, night, sinceAd) {
    return !st.busy && !st.rewarded && night >= ADS.firstNight && sinceAd >= ADS.every && st.playTime >= ADS.firstSeconds;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/game.js
  var MODES_FROM = 3;
  function createGame(d) {
    const { platform, store, audio, music, sfx, renderer, particles, screens, hud, menu } = d;
    const S = () => g.run || store.data.siege;
    const bank = {
      get coins() {
        return S().coins;
      },
      set coins(v) {
        S().coins = v;
      }
    };
    const g = {
      state: "boot",
      paused: false,
      sdkPaused: false,
      autopilot: !!d.autopilot,
      N: null,
      mode: "siege",
      run: null,
      breakLeft: 0,
      t: 0,
      acc: 0,
      light: 0,
      lightTo: 0,
      slow: {
        until: 0,
        scale: 1
      },
      timer: 0,
      shake: {
        x: 0,
        y: 0,
        a: 0
      },
      flash: 0,
      rays: 0,
      eraScene: 0,
      displayEra: 0,
      hero: {
        pose: "front",
        pull: 0,
        angle: -Math.PI / 2,
        slip: 0,
        jump: 0,
        cheer: false,
        loaded: true,
        shake: 0,
        t: 0
      },
      aim: {
        on: false,
        x: 0,
        y: 0,
        ok: false,
        head: false,
        target: null,
        pull: 0
      },
      gate: {
        crack: 0,
        shake: 0,
        broken: false
      },
      ranges: [],
      laneFlash: {},
      shadows: [],
      newLanes: [],
      newLaneUntil: 0,
      glowPlots: [],
      glowTraps: [],
      glowGate: false,
      inFlight: 0,
      grow: null,
      tutPrice: null,
      handFor: null,
      result: null,
      bot: null,
      botDayT: 0,
      frameTimes: []
    };
    const settings = () => store.data.settings;
    const tut = () => store.data.tutorial;
    const shakeOn = () => settings().shake && !d.reducedMotion;
    g.showTitle = () => {
      g.state = "title";
      g.N = null;
      g.mode = "siege";
      g.run = null;
      hud.setScore(null);
      g.paused = false;
      g.lightTo = 0;
      menu?.close();
      hud.show(false);
      g.hero.pose = "front";
      g.displayEra = S().castle.era;
      music.setScene("menu", S().castle.era);
      screens.title(titleInfo());
    };
    function titleInfo() {
      const s = store.data;
      return {
        best: S().best,
        night: S().night,
        era: S().castle.era,
        landscape: isLandscape(),
        keys: !d.isTouch(),
        level: levelOf(s.profile.xp),
        coins: S().coins,
        news: {
          wardrobe: !s.seen.wardrobe,
          tasks: !s.seen.tasks || s.chest.pending > 0,
          trophies: !s.seen.trophies,
          modes: !s.seen.modes && g.modesOpen()
        }
      };
    }
    g.titleInfo = titleInfo;
    g.play = () => {
      g.mode = "siege";
      g.run = null;
      screens.hide();
      startNight(true);
    };
    g.modesOpen = () => store.data.siege.best >= MODES_FROM;
    let daily = null;
    g.dailyData = () => {
      const day = utcDay();
      if (!daily || daily.day !== day) {
        daily = dailyInfo(day);
        const rec = store.data.records.daily;
        daily.rivals = rec.day === day && RIVALS.every((r) => rec.rivals[r.id] > 0) ? rec.rivals : rivalScores(daily);
      }
      return daily;
    };
    g.playMode = (mode) => {
      if (!g.modesOpen()) return;
      g.mode = mode;
      newRun();
      screens.hide();
      startNight(true);
    };
    function newRun() {
      if (g.mode === "daily") {
        const info = g.dailyData();
        g.run = {
          castle: JSON.parse(JSON.stringify(info.castle)),
          coins: info.coins,
          night: info.night,
          best: info.night - 1,
          day: info.day,
          passed: {}
        };
      } else if (g.mode === "endless") g.run = {
        ...endlessStart(),
        rewards: null
      };
      else g.run = null;
    }
    function nightLabel() {
      if (g.mode === "daily") return t("mode.daily");
      if (g.mode === "endless") return t("mode.round", {
        n: g.run.round
      });
      return t("hud.night", {
        n: S().night
      });
    }
    function startNight(withDusk) {
      const n = S().night;
      const castle = S().castle;
      const before = castle.guards;
      if (g.mode === "siege") tutorialSetup(castle, n);
      const freeGuard = before === 0 && castle.guards > 0;
      g.N = createNight({
        night: n,
        castle,
        bank,
        seen: tut().seen,
        unlosable: g.mode === "siege" && n === 1,
        salt: g.mode === "daily" ? g.run.day : null
      });
      g.inFlight = 0;
      g.gate = {
        crack: 0,
        shake: 0,
        broken: false
      };
      g.aim.on = false;
      g.hero.pose = "aim";
      g.hero.cheer = false;
      g.laneFlash = {};
      g.shadows = [];
      g.result = null;
      g.tutPrice = null;
      g.glowPlots = [];
      g.glowTraps = [];
      g.glowGate = false;
      particles.clear();
      menu?.close();
      screens.hide();
      hud.show(true);
      hud.mode("night");
      hud.setNight(nightLabel());
      hud.setGate(1);
      if (g.mode === "daily") hud.setScore({
        score: 0,
        record: dailyBest(),
        rivals: g.dailyData().rivals
      });
      else hud.setScore(null);
      hud.setBoss(null);
      applyControls();
      g.bot = g.autopilot ? createBotPlayer(SKILL.standard, n) : null;
      g.newLanes = [];
      const prevLanes = g.mode !== "siege" ? openLanes(n) : n > 1 ? openLanes(n - 1) : [];
      for (const l of openLanes(n)) if (!prevLanes.includes(l) && n > 1) g.newLanes.push(l);
      g.newLaneUntil = g.t + 4;
      music.setScene("night", castle.era);
      music.setLayer(0);
      if (withDusk) {
        g.state = "dusk";
        g.timer = 1.1;
        g.lightTo = 1;
        hud.banner(g.mode === "siege" ? t("banner.night", {
          n
        }) : nightLabel().toUpperCase(), "night");
        sfx.horn();
      } else {
        g.state = "night";
        g.light = g.lightTo = 1;
      }
      applyControls();
      if (freeGuard) setTimeout(() => {
        if (g.N && g.N.night === n) {
          hud.intro("guard", t("type.guard"));
          slowmo(0.35, 1.2);
        }
      }, withDusk ? 1200 : 200);
      if (g.newLanes.length) setTimeout(() => {
        if (g.N && g.N.night === n) hud.banner(t("banner.lane"), "lane");
      }, withDusk ? 1300 : 300);
      store.save();
    }
    g.restart = () => {
      if (ads.busy) return;
      if (g.state !== "night" && g.state !== "over" && g.state !== "fall" && g.state !== "dusk") return;
      g.paused = false;
      audio.setPaused(false);
      if (g.mode !== "siege") newRun();
      startNight(false);
    };
    const dailyBest = () => store.data.records.daily.day === utcDay() ? store.data.records.daily.best : 0;
    const ads = g.ads = createAdState();
    async function runAd(show) {
      ads.busy = true;
      audio.setPaused(true);
      try {
        return await show();
      } catch {
        return false;
      } finally {
        ads.busy = false;
        audio.setPaused(g.sdkPaused || g.paused);
      }
    }
    g.canDouble = () => adsAvailable(platform) && !ads.doubled && g.state === "morning" && g.mode === "siege";
    g.doubleLoot = async () => {
      if (ads.busy || !g.canDouble()) return false;
      const extra = g.result.loot + g.result.bonus;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      if (!await runAd(() => platform.showRewarded("double_loot"))) return false;
      ads.doubled = ads.rewarded = true;
      store.data.siege.coins += extra;
      store.flush();
      return true;
    };
    g.repairGate = async () => {
      if (ads.busy || g.state !== "offer") return;
      const N = g.N;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const earned = await runAd(() => platform.showRewarded("repair_gate"));
      if (g.N !== N || g.state !== "offer") return;
      if (!earned || !N.repairGate(ADS.repairGate)) {
        finishLoss();
        return;
      }
      ads.rewarded = true;
      g.state = "night";
      g.acc = 0;
      g.gate = {
        crack: N.gate.crack,
        shake: 0,
        broken: false
      };
      g.hero.pose = "aim";
      screens.hide();
      hud.mode("night");
      hud.setGate(N.gate.hp / N.gate.max);
      hud.banner(t("ad.repaired"), "sun");
      applyControls();
      music.setScene("night", S().castle.era);
      sfx.build();
      particles.dust(GATE.x, GATE.y, "rgba(230,210,170,0.8)", 16, 1.4);
    };
    g.declineRepair = () => {
      if (g.state === "offer" && !ads.busy) finishLoss();
    };
    g.next = () => g.toDay();
    g.toDay = () => {
      if (ads.busy) return;
      const c = store.data.counters;
      if (g.state === "morning" && g.mode === "siege" && adsAvailable(platform) && mayInterstitial(ads, g.result.night, c.sinceAd)) {
        c.sinceAd = 0;
        store.save();
        // TODO SDK: Werbung: Interstitial nur zwischen zwei Runden (ytgame.ads)
        return runAd(() => platform.showInterstitial()).then(enterDay);
      }
      enterDay();
    };
    function enterDay() {
      g.handFor = null;
      hud.hand(null);
      lastHand = "";
      if (g.mode === "daily") {
        g.showTitle();
        return;
      }
      g.state = "day";
      g.N = null;
      g.breakLeft = g.mode === "endless" ? g.breakLeft > 0 ? g.breakLeft : ENDLESS.breakTime : 0;
      g.paused = false;
      g.lightTo = 0;
      g.rays = 0;
      screens.hide();
      hud.show(true);
      hud.mode("day");
      hud.setNight(t("hud.day"));
      hud.setBoss(null);
      hud.setGate(1);
      hud.setWaves(0, 0);
      g.hero.pose = "front";
      g.gate = {
        crack: 0,
        shake: 0,
        broken: false
      };
      applyControls();
      music.setScene("day", S().castle.era);
      ads.rewarded = false;
      g.glowTraps = [];
      if (g.mode === "siege" && S().night >= TUTORIAL.trapNight && !tut().trap && S().castle.traps.every((l) => l === 0)) g.glowTraps = [
        TUTORIAL.trap
      ];
      refreshDay();
    }
    function refreshDay() {
      const next = S().castle.era + 1;
      let era = null;
      if (next < ERA_UNLOCK.length) {
        const locked = S().best < ERA_UNLOCK[next];
        era = {
          next,
          locked,
          from: ERA_UNLOCK[next],
          price: ERA_PRICE[next],
          affordable: bank.coins >= ERA_PRICE[next]
        };
        if (locked && S().best < ERA_UNLOCK[next] - 3) era = null;
      }
      hud.day({
        night: S().night,
        era,
        hint: S().best < 3,
        label: g.mode === "endless" ? breakLabel() : null
      });
    }
    const breakLabel = () => t("mode.break", {
      n: S().round,
      s: Math.max(0, Math.ceil(g.breakLeft))
    });
    g.startNight = () => {
      if (g.state !== "day") return;
      g.breakLeft = 0;
      menu?.close();
      startNight(true);
    };
    g.toMenu = () => {
      if (ads.busy) return;
      if (g.N && g.state === "night") {
      }
      audio.setPaused(false);
      store.flush();
      g.showTitle();
    };
    function onWon() {
      const N = g.N;
      g.handFor = null;
      hud.hand(null);
      lastHand = "";
      g.hold = null;
      const n = N.night;
      g.state = "dawn";
      g.timer = 2.4;
      g.lightTo = 0;
      g.rays = 1e-3;
      g.aim.on = false;
      g.hero.pose = "front";
      g.hero.cheer = true;
      hud.mode("cinema");
      hud.banner(t("banner.sunrise"), "sun");
      music.fanfare();
      if (g.mode !== "siege") {
        modeNight(true);
        return;
      }
      const bonus = CURVE.morningBonus(n);
      bank.coins += bonus;
      const { newBest } = recordNight(store.data, n, true, {
        ...N.stats,
        bestCombo: N.hero.bestCombo,
        time: N.time
      });
      S().castle.city++;
      g.result = {
        night: n,
        loot: N.stats.coins,
        bonus,
        gate: N.gate.hp / N.gate.max,
        kills: N.stats.kills,
        heads: N.stats.heads,
        newBest
      };
      g.result.rewards = applyNight(store.data, {
        night: n,
        won: true,
        stats: N.stats,
        gateFrac: N.repaired ? 0 : N.gate.hp / N.gate.max,
        gateDamage: N.stats.gateDamage,
        bestCombo: N.hero.bestCombo,
        bossNight: n % 5 === 0
      });
      rewardToasts(g.result.rewards);
      ads.doubled = false;
      // TODO SDK: Spielstand senden: Bestwert an YouTube (sendScore)
      if (newBest) platform.sendScore(S().best);
      store.flush();
    }
    function onLost() {
      const N = g.N;
      g.handFor = null;
      hud.hand(null);
      lastHand = "";
      g.hold = null;
      g.state = "fall";
      g.timer = 1.3;
      g.gate.broken = true;
      g.aim.on = false;
      slowmo(0.3, 0.9);
      if (shakeOn()) addShake(10);
      sfx.defeat();
      music.setScene("over", S().castle.era);
      particles.chips(GATE.x, GATE.y, 20, "#8a5526", 18);
      particles.dust(GATE.x, GATE.y, "rgba(200,180,150,0.7)", 16, 1.6);
      if (g.mode !== "siege") modeNight(false);
    }
    function finishLoss() {
      const N = g.N;
      const reason = N.loseReason();
      const nextEra = S().castle.era + 1;
      const tip = nextEra < ERA_UNLOCK.length && S().best >= ERA_UNLOCK[nextEra] ? "tip.era" : "tip." + reason;
      recordNight(store.data, N.night, false, {
        ...N.stats,
        bestCombo: N.hero.bestCombo,
        time: N.time
      });
      g.result = {
        night: N.night,
        tip
      };
      g.result.rewards = applyNight(store.data, {
        night: N.night,
        won: false,
        stats: N.stats,
        gateFrac: 0,
        gateDamage: N.stats.gateDamage,
        bestCombo: N.hero.bestCombo,
        bossNight: false
      });
      rewardToasts(g.result.rewards);
      store.flush();
      g.state = "over";
      hud.mode("cinema");
      screens.over(g.result);
      if (g.autopilot) setTimeout(() => {
        if (g.state === "over") g.restart();
      }, 600);
    }
    function modeNight(won) {
      const N = g.N;
      const full = {
        ...N.stats,
        bestCombo: N.hero.bestCombo,
        time: N.time
      };
      const r = {
        night: N.night,
        won,
        stats: N.stats,
        bestCombo: N.hero.bestCombo
      };
      addNightStats(store.data, full);
      if (g.mode === "daily") {
        const score = nightScore(N), rivals = g.dailyData().rivals;
        const rec = recordDaily(store.data, g.run.day, score, rivals);
        const coins = RIVALS.filter((x) => rec.beaten.includes(x.id)).reduce((a, x) => a + x.coins, 0);
        const rewards = applyMode(store.data, r, coins);
        g.result = {
          mode: "daily",
          won,
          score,
          rivals,
          ...rec,
          coins,
          gate: Math.max(0, N.gate.hp) / N.gate.max,
          kills: N.stats.kills,
          heads: N.stats.heads,
          rewards
        };
        hud.setScore({
          score,
          record: rec.best,
          rivals
        });
      } else {
        g.run.rewards = mergeRewards(g.run.rewards, applyMode(store.data, r));
        if (won) {
          endlessNext(g.run);
          g.run.castle.city++;
        } else {
          const rec = recordEndless(store.data, g.run.survived);
          g.result = {
            mode: "endless",
            won: false,
            survived: g.run.survived,
            ...rec,
            kills: N.stats.kills,
            heads: N.stats.heads,
            rewards: g.run.rewards
          };
        }
      }
      store.flush();
    }
    function rewardToasts(r) {
      let delay = 2600;
      for (const a of r.achievements) {
        setTimeout(() => hud.toast(t("ach.got", {
          name: t("ach." + a.id)
        })), delay);
        delay += 2400;
      }
      if (r.chest) setTimeout(() => hud.toast(t("chest.boss")), delay);
    }
    function ctxFor() {
      const c = {
        night: S().night,
        best: S().best
      };
      if (g.mode !== "siege") return c;
      if (g.tutPrice != null && !S().castle.plots[TUTORIAL.plot]) c.tutorialPrice = g.tutPrice;
      if (S().night >= TUTORIAL.trapNight && !tut().trap && S().castle.traps.every((l) => l === 0)) c.trapPrice = TUTORIAL.trapPrice;
      return c;
    }
    function buy(b) {
      const c = ctxFor();
      let paid;
      if (g.N && g.state === "night") paid = g.N.build(b, c);
      else paid = purchase(S().castle, bank, b, c);
      if (paid == null) {
        sfx.deny();
        return false;
      }
      const at = b.what === "plot" ? PLOTS[b.i] : b.what === "trap" ? TRAPS[b.i] : {
        x: GATE.x,
        y: GATE.y
      };
      particles.dust(at.x, at.y, "rgba(230,210,170,0.8)", 14, 1.2);
      particles.chips(at.x, at.y, 20, "#c98a46", 6);
      const upgrade = b.what === "plot" && S().castle.plots[b.i].lvl > 1 || b.what === "gate" || b.what === "guards" || b.what === "hero" || b.what === "trap" && S().castle.traps[b.i] > 1;
      upgrade ? sfx.upgrade() : sfx.build();
      if (b.what === "plot" && b.i === TUTORIAL.plot) {
        tut().build = true;
        g.tutPrice = null;
        g.glowPlots = [];
      }
      if (b.what === "trap") {
        tut().trap = true;
        g.glowTraps = [];
      }
      if (b.what === "gate" && g.N) hud.setGate(g.N.gate.hp / g.N.gate.max);
      haptic(20);
      store.data.stats.builds++;
      for (const m of countBuild(store.data)) {
        addXp(store.data, m.xp);
        hud.toast(t("tasks.done") + " " + t("task." + m.id, {
          n: m.target
        }));
      }
      store.save();
      if (g.state === "day") refreshDay();
      return true;
    }
    g.buyEra = () => {
      if (g.state !== "day") return;
      const c = {
        night: S().night,
        best: S().best
      };
      const p = price(S().castle, {
        what: "era"
      }, c);
      if (p == null || bank.coins < p) {
        sfx.deny();
        return;
      }
      menu?.close();
      g.displayEra = S().castle.era;
      purchase(S().castle, bank, {
        what: "era"
      }, c);
      tut().era = true;
      g.state = "era";
      g.timer = 3.4;
      g.eraScene = 1e-3;
      hud.mode("cinema");
      sfx.scaffold();
      store.flush();
    };
    function optionsFor(target) {
      const castle = S().castle, era = castle.era, c = ctxFor();
      const opt = (icon, label, buyObj, extra = {}) => {
        const p = price(castle, buyObj, c);
        return {
          icon,
          label,
          price: p,
          disabled: p == null || bank.coins < p,
          buy: buyObj,
          ...extra
        };
      };
      if (target.kind === "plot") {
        const p = castle.plots[target.i];
        if (!p) {
          return [
            opt("shooter", t("b.shooter." + era), {
              what: "plot",
              i: target.i,
              kind: "shooter"
            }, {
              hot: g.tutPrice != null && target.i === TUTORIAL.plot
            }),
            opt("thrower", t("b.thrower." + era), {
              what: "plot",
              i: target.i,
              kind: "thrower"
            })
          ];
        }
        const st = towerStats(castle, p);
        if (p.lvl >= st.maxLvl) return [
          {
            icon: p.kind,
            label: t("b.max"),
            note: t("b.level", {
              n: p.lvl
            }),
            disabled: true
          }
        ];
        return [
          opt("up", t("b.upgrade"), {
            what: "plot",
            i: target.i
          }, {
            note: t("b.level", {
              n: p.lvl + 1
            })
          })
        ];
      }
      if (target.kind === "trap") {
        const lvl = castle.traps[target.i];
        const o = opt(lvl ? "up" : "trap", lvl ? t("b.upgrade") : t("b.trap." + era), {
          what: "trap",
          i: target.i
        }, {
          hot: g.glowTraps.includes(target.i)
        });
        if (o.price == null && lvl) return [
          {
            icon: "trap",
            label: t("b.max"),
            disabled: true
          }
        ];
        return [
          o
        ];
      }
      const lv = (v, max) => v >= max ? t("b.max") : t("b.level", {
        n: v + 1
      });
      return [
        opt("gate", t("b.gate"), {
          what: "gate"
        }),
        opt("guards", t("b.guards"), {
          what: "guards"
        }),
        opt("hero", t("b.hero"), {
          what: "hero"
        })
      ];
    }
    function openMenuFor(target, at) {
      const opts = optionsFor(target);
      sfx.click();
      g.menuTarget = target;
      if (target.kind === "plot" && S().castle.plots[target.i]) {
        const st = towerStats(S().castle, S().castle.plots[target.i]);
        g.ranges = [
          {
            x: PLOTS[target.i].x,
            y: PLOTS[target.i].y,
            r: st.range
          }
        ];
      } else g.ranges = [];
      menu.show(at, opts, (o) => {
        if (o.buy) buy(o.buy);
      });
    }
    function pick(px, py) {
      const w = renderer.toWorld(px, py);
      const castle = S().castle;
      for (let i = 0; i < PLOTS.length; i++) {
        const p = PLOTS[i];
        const tall = castle.plots[i] ? 60 : 0;
        if (Math.abs(w.x - p.x) < PLOT_R + 8 && w.y > p.y - PLOT_R - tall && w.y < p.y + PLOT_R) return {
          kind: "plot",
          i
        };
      }
      for (let i = 0; i < TRAPS.length; i++) {
        const tr = TRAPS[i];
        if (!trapOpen(S().night, i) && !castle.traps[i]) continue;
        if (Math.abs(w.x - tr.x) < tr.w / 2 + 8 && Math.abs(w.y - tr.y) < tr.h / 2 + 8) return {
          kind: "trap",
          i
        };
      }
      if (Math.abs(w.x - GATE.x) < 60 && w.y > GATE.y - 50 && w.y < 850) return {
        kind: "gate"
      };
      return null;
    }
    g.press = (x, y) => {
      if (g.state !== "night" || g.paused || menu?.open) return "none";
      const mode = settings().controls;
      if (mode !== "tap") return g.canAim(x, y) ? "aim" : "none";
      if (!g.N) return "none";
      const w = renderer.toWorld(x, y);
      const a = tapAim(g.N.zombies, w.x, w.y);
      if (!a.z && pick(x, y)) return "none";
      if (!a.z && settings().autoAim) {
        autoShot();
        g.hold = {
          x,
          y
        };
        return "fire";
      }
      g.hold = {
        x,
        y
      };
      holdFire(true);
      return "fire";
    };
    g.holdMove = (x, y) => {
      if (g.hold) {
        g.hold.x = x;
        g.hold.y = y;
      }
    };
    g.holdEnd = () => {
      g.hold = null;
      g.aim.on = false;
    };
    function holdFire(first) {
      if (!g.N || !g.hold) return;
      const w = renderer.toWorld(g.hold.x, g.hold.y);
      const a = tapAim(g.N.zombies, w.x, w.y);
      g.aim.on = true;
      g.aim.ok = true;
      g.aim.x = a.x;
      g.aim.y = a.y;
      g.aim.target = a.z;
      g.aim.head = !!a.head;
      g.hero.pose = "aim";
      g.hero.angle = Math.atan2(a.y - (HERO.y - HERO.z - 24), a.x - HERO.x);
      if (!a.z && !first) {
        if (settings().autoAim) autoShot();
        return;
      }
      if (g.N.hero.cd > 0) return;
      g.hero.pull = 1;
      if (g.N.fire(a.x, a.y) && !tut().aim) {
        tut().aim = true;
        store.save();
      }
    }
    g.canAim = (x, y) => {
      if (g.state !== "night" || g.paused || menu?.open) return false;
      const mode = settings().controls;
      if (mode === "sling" || mode === "tap") return true;
      const r = hud.aimZoneRect();
      const rect = d.app.getBoundingClientRect ? d.app.getBoundingClientRect() : {
        left: 0,
        top: 0
      };
      if (!r) return true;
      const cx = x + rect.left, cy = y + rect.top;
      return cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
    };
    g.aimStart = () => {
      if (!g.N) return;
      g.aim.on = true;
      g.aim.pull = 0;
      sfx.creakStart();
    };
    g.aimMove = (dx, dy) => {
      if (!g.aim.on || !g.N) return;
      const s = renderer.scale || 1;
      const p = aimFromDrag(dx / s, dy / s);
      g.aim.x = p.x;
      g.aim.y = p.y;
      const len = Math.hypot(dx, dy);
      g.aim.pull = Math.min(1, len / (0.32 * Math.min(d.app.clientWidth || 400, d.app.clientHeight || 800)));
      g.aim.ok = dy > 4;
      const h = hitTest(g.N.zombies, p.x, p.y);
      g.aim.target = h ? h.z : null;
      g.aim.head = !!(h && h.head);
      g.hero.pose = "aim";
      g.hero.pull = g.aim.pull;
      g.hero.angle = Math.atan2(p.y - (HERO.y - HERO.z - 24), p.x - HERO.x);
      sfx.creak(g.aim.pull);
    };
    g.aimEnd = (cancelled) => {
      if (!g.aim.on) return;
      g.aim.on = false;
      sfx.creakStop();
      if (cancelled || !g.N || !g.aim.ok || g.paused) return;
      if (g.N.fire(g.aim.x, g.aim.y)) {
        if (!tut().aim) {
          tut().aim = true;
          store.save();
        }
      }
    };
    g.tap = (x, y) => {
      if (g.paused) return;
      if (menu?.open) {
        menu.close();
        return;
      }
      if (g.state !== "night" && g.state !== "day") return;
      const target = pick(x, y);
      if (target) {
        openMenuFor(target, {
          x,
          y
        });
        return;
      }
      if (g.state === "night" && settings().autoAim && g.N) autoShot();
    };
    function autoShot() {
      const z = botTarget(g.N);
      if (!z) return;
      const p = leadAim(z, 0.3);
      g.hero.angle = Math.atan2(p.y - (HERO.y - HERO.z - 24), p.x - HERO.x);
      g.N.fire(p.x, p.y);
    }
    g.hover = (x, y) => {
      if (menu?.open) return;
      g.ranges = [];
      if (x < 0 || g.state !== "night" && g.state !== "day") return;
      const target = pick(x, y);
      if (target?.kind === "plot" && S().castle.plots[target.i]) {
        const st = towerStats(S().castle, S().castle.plots[target.i]);
        g.ranges = [
          {
            x: PLOTS[target.i].x,
            y: PLOTS[target.i].y,
            r: st.range
          }
        ];
      }
    };
    g.special = (px, py) => {
      if (g.state !== "night" || g.paused || !g.N) return;
      if (!g.N.specialReady()) {
        sfx.deny();
        return;
      }
      let ok;
      if (px != null) {
        const w = renderer.toWorld(px, py);
        ok = g.N.fireSpecial(w.x, w.y);
      } else ok = g.N.fireSpecial();
      if (ok) {
        g.handFor = null;
        hud.hand(null);
      }
    };
    g.slot = (i) => {
      if (menu?.open) menu.pick(i);
    };
    g.menuClosed = () => {
      g.ranges = [];
      g.menuTarget = null;
    };
    g.togglePause = () => {
      if (g.state === "title" || g.state === "boot") return;
      if (g.state === "over" || g.state === "morning" || g.state === "offer") return;
      g.paused ? g.resume() : pause();
    };
    function pause() {
      g.paused = true;
      g.aim.on = false;
      g.hold = null;
      sfx.creakStop();
      menu?.close();
      audio.setPaused(true);
      store.flush();
      screens.pause(g.state === "night" || g.state === "dusk");
    }
    g.resume = () => {
      if (!g.paused) return;
      g.paused = false;
      audio.setPaused(g.sdkPaused);
      screens.hide();
    };
    g.sdkPause = () => {
      g.sdkPaused = true;
      audio.setPaused(true);
      store.flush();
      if (!g.paused && (g.state === "night" || g.state === "dusk")) pause();
    };
    g.sdkResume = () => {
      g.sdkPaused = false;
      audio.setPaused(g.paused);
    };
    g.setControls = () => applyControls();
    function applyControls() {
      const mode = settings().controls;
      hud.setControls(mode, (mode === "aimLeft" || mode === "aimRight") && (g.state === "night" || g.state === "dusk"));
    }
    g.setAutopilot = (v) => {
      g.autopilot = !!v;
      g.bot = v && g.N ? createBotPlayer(SKILL.standard, 1) : null;
      return g.autopilot;
    };
    function slowmo(scale, dur) {
      const k = d.reducedMotion ? Math.max(scale, 0.6) : scale;
      g.slow = {
        until: g.t + dur,
        scale: k
      };
      sfx.whoosh();
    }
    function addShake(a) {
      g.shake.a = Math.max(g.shake.a, a);
    }
    function haptic(ms) {
      if (settings().haptics) try {
        navigator.vibrate?.(ms);
      } catch {
      }
    }
    function handleEvents() {
      const N = g.N;
      for (const e of N.events) {
        switch (e.type) {
          case "shoot":
            sfx.release();
            g.hero.slip = Math.min(1, g.hero.slip + 0.3);
            g.hero.loaded = false;
            setTimeout(() => {
              g.hero.loaded = true;
            }, 220);
            break;
          case "hit": {
            sfx.hit(e.head, e.combo);
            g.hero.slip = 0;
            const z = e.z;
            particles.sparks(e.x, e.y, 0, e.head ? "#ffe14d" : "#ffffff", e.head ? 12 : 5, e.head ? 150 : 90);
            if (e.head) particles.text(z.x, z.y - z.def.h - 6, 10, t("pop.head"), "#ffe14d", 26, 0.9);
            if (e.combo >= 5 && e.combo % 5 === 0) particles.text(z.x, z.y - z.def.h - 30, 10, t("pop.combo", {
              n: e.combo
            }), "#7dff9a", 20, 1);
            haptic(e.head ? 25 : 10);
            break;
          }
          case "miss":
            sfx.thunk();
            particles.dust(e.x, e.y, "rgba(180,170,220,0.5)", 4, 0.5);
            break;
          case "blocked":
            sfx.clang();
            particles.sparks(e.x, e.y, 0, "#ffe9a8", 8, 120);
            particles.text(e.z.x, e.z.y - e.z.def.h - 4, 10, t("pop.block"), "#c9ccd8", 16, 0.6);
            break;
          case "shieldBreak":
            particles.chips(e.z.x, e.z.y, 20, "#9a6a3a", 12);
            particles.text(e.z.x, e.z.y - 60, 10, t("pop.break"), "#ffb347", 16, 0.9);
            sfx.crack();
            break;
          case "kill": {
            const z = e.z;
            const big = z.boss ? 3 : z.type === "brute" ? 1.8 : 1;
            particles.dust(z.x, z.y, "rgba(125,255,106,0.75)", z.boss ? 40 : 12 + big * 4, big);
            particles.dust(z.x, z.y, "rgba(60,120,60,0.6)", 6, big * 0.8);
            sfx.puff(big);
            const n = Math.min(6, Math.max(1, Math.ceil(e.coins / 2)));
            g.inFlight += e.coins;
            for (let i = 0; i < n; i++) {
              const share = e.coins / n;
              particles.coin(z.x, z.y, KEEP.x + (Math.random() - 0.5) * 30, KEEP.y - 40, i * 0.06, () => {
                g.inFlight = Math.max(0, g.inFlight - share);
                sfx.coin(N.hero.combo);
              });
            }
            if (z.boss) {
              slowmo(0.25, 1.6);
              g.flash = 0.5;
              g.hero.cheer = true;
              setTimeout(() => {
                g.hero.cheer = false;
              }, 1500);
              hud.setBoss(null);
              if (shakeOn()) addShake(8);
              music.setBoss(false);
            } else if (e.last) slowmo(0.3, 1.1);
            break;
          }
          case "gateHit": {
            g.gate.shake = e.heavy ? 1 : 0.5;
            sfx.gateHit(e.heavy);
            particles.chips(GATE.x + (Math.random() - 0.5) * 50, GATE.y - 10, 18, "#8a5526", e.heavy ? 6 : 2);
            if (e.heavy && shakeOn()) addShake(e.z.boss ? 9 : 6);
            if (e.heavy) haptic(40);
            hud.setGate(N.gate.hp / N.gate.max, true);
            break;
          }
          case "crack":
            sfx.crack();
            g.gate.crack = e.stage;
            particles.chips(GATE.x, GATE.y - 15, 20, "#5a3a1a", 10);
            break;
          case "warn":
            if (e.kind === "runner") {
              g.laneFlash[e.lane] = g.t + 1.6;
              sfx.shriek();
            } else if (e.kind === "brute") {
              g.shadows.push({
                lane: e.lane,
                until: g.t + 2.4
              });
              sfx.rumble();
              if (shakeOn()) addShake(2.5);
            } else if (e.kind === "boss") {
              g.shadows.push({
                lane: e.lane,
                until: g.t + 3,
                big: true
              });
              music.bossCut();
              sfx.drum();
            }
            break;
          case "bossIn":
            hud.banner(t("banner.boss"), "boss", 1600);
            hud.setBoss(e.z);
            slowmo(0.35, 1.3);
            music.setBoss(true);
            break;
          case "newType":
            if (e.kind !== "walker") {
              hud.intro(e.kind, t("type." + e.kind));
              slowmo(0.35, 1.3);
            }
            break;
          case "wave":
            if (e.i > 0) hud.banner(e.last ? t("banner.last") : t("banner.wave", {
              n: e.i + 1
            }), e.last ? "last" : "wave", 1100);
            if (e.i > 0) sfx.horn();
            music.setLayer(e.last ? 3 : Math.min(2, e.i + (e.i > 0 ? 1 : 0)));
            break;
          case "towerShot":
            sfx.tower(e.t.kind, S().castle.era);
            break;
          case "boom":
            if (e.kind === "shards") {
              particles.sparks(e.x, e.y, 6, "#bff6ff", 26, 260);
              particles.ring(e.x, e.y, e.r, "#7ff0ff");
              particles.dust(e.x, e.y, "rgba(200,200,210,0.6)", 12, 1.4);
              sfx.boom("pot");
              if (shakeOn()) addShake(6);
            } else if (e.kind === "fire" || e.kind === "pot") {
              particles.fire(e.x, e.y, e.r * 0.8, e.kind === "pot" ? 26 : 10);
              particles.ring(e.x, e.y, e.r, "#ffb347");
              sfx.boom(e.kind);
              if (e.kind === "pot" && shakeOn()) addShake(5);
            } else {
              particles.dust(e.x, e.y, "rgba(200,180,150,0.6)", 8, 0.8);
              if (e.kind === "ball" || e.kind === "shell") {
                particles.sparks(e.x, e.y, 2, "#ffd27a", e.kind === "shell" ? 10 : 6);
                particles.ring(e.x, e.y, e.r, "rgba(255,255,255,0.6)");
              }
              sfx.boom(e.kind === "shell" ? "ball" : e.kind);
            }
            break;
          case "special":
            sfx.special(e.era);
            break;
          case "specialReady":
            sfx.bell();
            if (!tut().special) {
              tut().special = true;
              g.handFor = "special";
              setTimeout(() => {
                if (g.handFor === "special") {
                  g.handFor = null;
                  hud.hand(null);
                }
              }, 5e3);
            }
            break;
          case "guardDown":
            sfx.guardDown();
            break;
          case "guardHit":
            if (Math.random() < 0.3) sfx.clang(0.4);
            break;
          default:
            break;
        }
      }
      N.events.length = 0;
    }
    g.advance = (dt) => {
      g.t += dt;
      if (g.sdkPaused || g.paused) return;
      if (g.state === "night") ads.playTime += dt;
      g.hero.t += dt;
      const scale = g.t < g.slow.until ? g.slow.scale : 1;
      g.light += Math.sign(g.lightTo - g.light) * Math.min(Math.abs(g.lightTo - g.light), dt / (g.state === "dawn" ? 2.2 : 1));
      g.shake.a = Math.max(0, g.shake.a - dt * 30);
      g.shake.x = (Math.random() - 0.5) * g.shake.a;
      g.shake.y = (Math.random() - 0.5) * g.shake.a;
      g.flash = Math.max(0, g.flash - dt * 2);
      g.gate.shake = Math.max(0, g.gate.shake - dt * 3);
      if (!g.aim.on) g.hero.pull = Math.max(0, g.hero.pull - dt * 8);
      g.hero.jump = g.hero.cheer ? Math.abs(Math.sin(g.hero.t * 7)) * 8 : 0;
      g.hero.shake = g.gate.crack >= 2 && g.state === "night" ? (Math.random() - 0.5) * 1.2 : 0;
      particles.update(dt * scale);
      switch (g.state) {
        case "dusk":
          g.timer -= dt;
          if (g.timer <= 0) {
            g.state = "night";
          }
          break;
        case "night": {
          g.acc += dt * scale;
          const N = g.N;
          let steps = 0;
          while (g.acc >= DT && steps < 8) {
            g.acc -= DT;
            steps++;
            if (g.bot) g.bot(N, DT);
            if (g.autopilot && !N.castle.plots[TUTORIAL.plot] && g.tutPrice != null) buy({
              what: "plot",
              i: TUTORIAL.plot,
              kind: "shooter"
            });
            N.step(DT);
            handleEvents();
            if (N.state !== "run") break;
          }
          if (steps >= 8) g.acc = 0;
          if (g.hold) holdFire(false);
          nightTutorial();
          hud.setWaves(N.plan.waveCount, Math.max(0, N.wave));
          hud.setSpecial(N.hero.charge / N.hero.need, N.specialReady());
          const boss = N.zombies.find((z) => z.boss);
          if (boss) hud.setBoss(boss);
          if (g.mode === "daily") dailyScore(N);
          if (N.state === "won") onWon();
          else if (N.state === "lost") onLost();
          break;
        }
        case "dawn":
          g.timer -= dt;
          g.rays = Math.min(1, g.rays + dt / 2.4);
          if (g.timer <= 0 && g.mode !== "siege") {
            g.rays = 0;
            if (g.mode === "endless") g.toDay();
            else endMode();
            break;
          }
          if (g.timer <= 0) {
            g.state = "morning";
            g.rays = 0;
            g.grow = {
              i: S().castle.city - 1,
              k: 0,
              pop: 0
            };
            screens.morning(g.result);
            if (g.autopilot) setTimeout(() => {
              if (g.state === "morning") g.toDay();
            }, 600);
          }
          break;
        case "morning":
          if (g.grow) {
            const before = g.grow.k;
            g.grow.k += dt / 1.6;
            if (Math.floor(before * 5) !== Math.floor(g.grow.k * 5) && g.grow.k < 1) sfx.hammer();
            if (g.grow.k >= 1) {
              if (!g.grow.popped) {
                g.grow.popped = true;
                sfx.build();
                particles.dust(cityPos(g.grow.i).x, cityPos(g.grow.i).y, "rgba(230,210,170,0.8)", 16, 1.3);
              }
              g.grow.pop = Math.min(1, g.grow.pop + dt * 3);
              if (g.grow.pop >= 1) {
                g.grow = null;
                renderer.invalidateFront?.();
              }
            }
          }
          break;
        case "fall":
          g.timer -= dt;
          if (g.timer <= 0 && g.mode !== "siege") {
            endMode();
            break;
          }
          if (g.timer <= 0) {
            if (adsAvailable(platform) && !g.N.repaired && !g.autopilot) {
              g.state = "offer";
              hud.mode("cinema");
              screens.repairOffer({
                percent: Math.round(ADS.repairGate * 100)
              });
            } else finishLoss();
          }
          break;
        case "day":
          if (g.mode === "endless" && !g.autopilot) {
            const sec = Math.ceil(g.breakLeft);
            g.breakLeft -= dt;
            if (g.breakLeft <= 0) {
              g.startNight();
              break;
            }
            if (Math.ceil(g.breakLeft) !== sec) hud.dayLabel(breakLabel());
          }
          if (g.autopilot) {
            g.botDayT += dt;
            if (g.botDayT > 0.6) {
              g.botDayT = 0;
              const c = ctxFor();
              if (price(S().castle, {
                what: "era"
              }, c) != null && bank.coins >= ERA_PRICE[S().castle.era + 1]) g.buyEra();
              else {
                standardBuild(S().castle, bank, c);
                store.save();
                g.startNight();
              }
            }
          }
          dayTutorial();
          break;
        case "era":
          g.timer -= dt;
          g.eraScene = Math.min(1, 1 - g.timer / 3.4);
          if (Math.random() < dt * 8) particles.dust(Math.random() * 540, 800 + Math.random() * 40, "rgba(220,210,190,0.7)", 3, 1.4);
          if (Math.floor((g.timer + dt) * 3) !== Math.floor(g.timer * 3)) sfx.hammer();
          if (g.eraScene > 0.75 && g.displayEra !== S().castle.era) {
            g.displayEra = S().castle.era;
            g.flash = 0.9;
            renderer.invalidateFront?.();
            hud.banner(t("banner.era." + S().castle.era), "era", 1800);
            music.fanfare();
            if (shakeOn()) addShake(6);
            g.hero.cheer = true;
          }
          if (g.timer <= 0) {
            g.eraScene = 0;
            g.hero.cheer = false;
            g.toDay();
          }
          break;
        default:
          break;
      }
      if (g.state !== "era" && g.state !== "title") g.displayEra = S().castle.era;
      if (g.state === "night" || g.state === "day" || g.state === "dusk" || g.state === "era") hud.setCoins(Math.max(0, Math.round(bank.coins - g.inFlight)));
    };
    function endMode() {
      g.state = "over";
      hud.mode("cinema");
      screens.modeOver(g.result);
      if (g.autopilot) setTimeout(() => {
        if (g.state === "over") g.restart();
      }, 600);
    }
    function dailyScore(N) {
      const s = liveScore(N), rivals = g.dailyData().rivals, rec = dailyBest();
      hud.setScore({
        score: s,
        record: rec,
        rivals
      });
      for (const r of RIVALS) {
        if (s > rivals[r.id] && !g.run.passed[r.id]) {
          g.run.passed[r.id] = true;
          hud.toast(t("rival.passed", {
            name: t("rival." + r.id)
          }));
          sfx.bell();
        }
      }
      if (rec > 0 && s > rec && !g.run.passed.record) {
        g.run.passed.record = true;
        hud.banner(t("morning.record"), "sun");
        sfx.bell();
      }
    }
    function cityPos(i) {
      return {
        x: [
          150,
          392,
          70,
          470,
          205,
          335,
          105,
          435,
          30,
          510,
          250,
          290
        ][i % 12],
        y: [
          892,
          892,
          872,
          872,
          935,
          935,
          940,
          940,
          930,
          930,
          885,
          885
        ][i % 12]
      };
    }
    function nightTutorial() {
      const N = g.N;
      const tt = tut();
      let hand = null;
      if (!tt.aim && N.stats.shots > 0) {
        tt.aim = true;
        store.save();
      }
      const wantBuild = g.mode === "siege" && N.night === 1 && !tt.build && !S().castle.plots[TUTORIAL.plot] && N.stats.kills >= TUTORIAL.afterKills;
      if (wantBuild && g.tutPrice == null) g.tutPrice = Math.max(1, bank.coins);
      if (N.night === 1 && !tt.aim && !wantBuild) {
        if (settings().controls === "tap") {
          const z = N.zombies.find((q) => q.y > 60);
          if (z) hand = {
            at: renderer.toScreen(z.x, z.y - z.def.h * 0.5),
            gesture: "tap",
            word: t("tut.tap")
          };
        } else hand = {
          at: renderer.toScreen(270, 560),
          gesture: "drag",
          word: t("tut.drag")
        };
      } else if (wantBuild) {
        g.glowPlots = [
          TUTORIAL.plot
        ];
        const p = PLOTS[TUTORIAL.plot];
        hand = {
          at: renderer.toScreen(p.x, p.y),
          gesture: "tap",
          word: t("tut.tap")
        };
      } else if (g.handFor === "special") {
        const r = hud.specialRect();
        const a = d.app.getBoundingClientRect ? d.app.getBoundingClientRect() : {
          left: 0,
          top: 0
        };
        hand = {
          at: {
            x: r.left - a.left + r.width / 2,
            y: r.top - a.top + r.height / 2
          },
          gesture: "tap",
          word: t("tut.special")
        };
      }
      if (g.menuTarget) hand = null;
      showHand(hand);
    }
    function dayTutorial() {
      let hand = null;
      if (g.glowTraps.length && !g.menuTarget) {
        const tr = TRAPS[g.glowTraps[0]];
        hand = {
          at: renderer.toScreen(tr.x, tr.y),
          gesture: "tap",
          word: t("tut.tap")
        };
      }
      showHand(hand);
    }
    let lastHand = "";
    function showHand(h) {
      const key = h ? `${Math.round(h.at.x)},${Math.round(h.at.y)},${h.gesture},${h.word}` : "";
      if (key === lastHand) return;
      lastHand = key;
      hud.hand(h ? h.at : null, h?.gesture, h?.word);
    }
    g.render = () => {
      const castle = S().castle;
      const N = g.N;
      const era = g.displayEra;
      const shownCastle = era === castle.era ? castle : {
        ...castle,
        era,
        plots: castle.plots
      };
      const eq = store.data.cosmetics.equipped;
      g.hero.outfit = BY_ID[eq.outfit];
      renderer.draw({
        skin: {
          banner: BY_ID[eq.banner]?.color || null,
          trail: BY_ID[eq.trail]?.color || null
        },
        t: g.t,
        light: g.light,
        era,
        city: g.grow || g.state === "dawn" ? Math.max(0, castle.city - 1) : castle.city,
        castle: shownCastle,
        night: N && (g.state === "night" || g.state === "dusk" || g.state === "fall" || g.state === "offer" || g.state === "dawn") ? N : null,
        hero: g.hero,
        aim: g.aim,
        gate: g.gate,
        ranges: g.ranges,
        glowPlots: g.glowPlots,
        glowTraps: g.glowTraps,
        glowGate: g.glowGate,
        showPlus: g.state === "day" || g.state === "night",
        trapOpen: TRAPS.map((_, i) => trapOpen(S().night, i)),
        laneFlash: g.laneFlash,
        shadows: g.shadows,
        newLanes: g.t < g.newLaneUntil && (g.state === "night" || g.state === "dusk") ? g.newLanes : [],
        warnings: N && g.state === "night" ? N.warnings() : null,
        particles,
        shake: g.shake,
        flash: d.reducedMotion ? 0 : g.flash,
        rays: g.rays,
        eraScene: g.state === "era" ? g.eraScene : 0,
        grow: g.grow
      });
    };
    let slowFrames = 0, lowered = 0;
    g.measure = (dt) => {
      if (settings().quality !== "auto") return;
      if (dt > 1 / 40) slowFrames++;
      else slowFrames = Math.max(0, slowFrames - 0.5);
      if (slowFrames > 90 && lowered < 2) {
        lowered++;
        slowFrames = 0;
        renderer.setQuality(lowered === 1 ? "medium" : "low");
        particles.setBudget(lowered === 1 ? 0.6 : 0.35);
      }
    };
    g.layout = () => {
      renderer.resize?.();
      applyControls();
      if (g.state === "title" && screens.current === "title") screens.title(titleInfo());
    };
    function isLandscape() {
      const a = d.app;
      return (a.clientWidth || 0) > (a.clientHeight || 1) * 1.1;
    }
    return g;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ZOMBASTION/src/main.js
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
    const streak = checkStreak(store.data);
    ensureMissions(store.data);
    if (streak) store.save(0);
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
    const sfx = createSfx(audio);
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
      onAgain: () => game.restart(),
      onResume: () => game.resume(),
      onRestart: () => game.restart(),
      onMenu: () => game.toMenu(),
      onToDay: () => game.toDay(),
      onCoinTick: (u) => sfx.coin(Math.floor(u * 12)),
      getSettings: () => ({ ...store.data.settings }),
      onSetting: (key, value) => {
        store.data.settings[key] = value;
        if (key === "music" || key === "sfx") audio.setVolumes(store.data.settings.music, store.data.settings.sfx);
        if (key === "quality") {
          renderer.setQuality(value === "auto" ? "high" : value);
        }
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
      debugAvailable: () => !platform.isPlayables,
      // phase 2
      save: () => store.data,
      era: () => store.data.siege.castle.era,
      ensureMissions: () => {
        if (ensureMissions(store.data)) store.save();
      },
      markSeen: (key) => {
        if (!store.data.seen[key]) {
          store.data.seen[key] = true;
          store.save();
        }
      },
      onEquip: (id) => {
        if (equip(store.data.cosmetics, id)) {
          sfx.click();
          store.save();
        }
      },
      onOpenChest: (after) => {
        const res = openChest(store.data);
        if (!res) return;
        sfx.chest();
        store.save(0);
        screens.chest(res, after);
      },
      onLevelUp: () => sfx.levelUp(),
      // phase 4: ads
      canDouble: () => game.canDouble(),
      onDouble: () => game.doubleLoot(),
      onRepair: () => game.repairGate(),
      onDeclineRepair: () => game.declineRepair(),
      // phase 3: modes
      modesOpen: () => game.modesOpen(),
      dailyData: () => game.dailyData(),
      today: () => utcDay(),
      onMode: (mode) => game.playMode(mode)
    });
    const hud = createHud(app, {
      onPause: () => game.togglePause(),
      onSpecial: () => {
        audio.unlock();
        game.special();
      },
      onStartNight: () => {
        audio.unlock();
        sfx.click();
        game.startNight();
      },
      onEra: () => {
        audio.unlock();
        game.buyEra();
      }
    });
    const menu = createBuildMenu(app, { onClose: () => game.menuClosed(), onDenied: () => sfx.deny() });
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
      menu,
      isTouch,
      reducedMotion,
      autopilot: !platform.isPlayables && params.get("autopilot") === "1"
    });
    createInput(app, {
      onAnyPress: () => audio.unlock(),
      onPress: (x, y) => game.press(x, y),
      onHoldMove: (x, y) => game.holdMove(x, y),
      onHoldEnd: () => game.holdEnd(),
      onAimStart: () => game.aimStart(),
      onAim: (dx, dy) => game.aimMove(dx, dy),
      onAimEnd: (cancelled) => game.aimEnd(cancelled),
      onTap: (x, y) => game.tap(x, y),
      onHover: (x, y) => game.hover(x, y),
      onRightClick: (x, y) => game.special(x, y),
      onSpace: () => {
        if (screens.current) screens.primary()?.click();
        else game.special();
      },
      onPause: () => {
        if (screens.current === "settings" && game.paused) {
          screens.pause(game.state === "night");
          return;
        }
        game.togglePause();
      },
      onRestart: () => {
        if (game.paused || game.state === "over") game.restart();
      },
      onSlot: (i) => game.slot(i),
      onEnter: () => screens.primary()?.click()
    });
    const resize = () => game.layout();
    new ResizeObserver(resize).observe(app);
    window.addEventListener("resize", resize);
    renderer.resize();
    // TODO SDK: Pause: YouTube pausiert – Spielschleife, Musik und Zeichnen anhalten
    platform.onPause(() => game.sdkPause());
    // TODO SDK: Weiter: YouTube setzt fort – Spiel wieder starten
    platform.onResume(() => game.sdkResume());
    game.showTitle();
    game.layout();
    // TODO SDK: Spiel bereit (2/2): gameReady – erst wenn das Menü bedienbar ist
    platform.gameReady();
    if (streak) setTimeout(() => hud.toast(streak.chest ? t("streak.toast7", { n: streak.coins }) : t("streak.toast", { d: streak.day, n: streak.coins })), 800);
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
      window.__zombastion = debugApi = {
        game,
        platform,
        store,
        renderer,
        audio,
        particles,
        freeze: false,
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
