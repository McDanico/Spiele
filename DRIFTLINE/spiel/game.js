// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/platform/platform.js
  async function createPlatform() {
    // TODO SDK: Hier wird entschieden: echtes YouTube-SDK (ytgame) oder Spiel ohne YouTube.
    const yt = typeof ytgame !== "undefined" ? ytgame : null;
    if (yt && yt.IN_PLAYABLES_ENV) return createYouTubePlatform(yt);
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
      devPanelWanted: false
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/systems/cosmetics.js
  var RARITY_COLOR = {
    common: "#c9d3e0",
    rare: "#4fb3ff",
    epic: "#b16cff",
    legendary: "#ffc93c"
  };
  var PRICE = {
    common: 150,
    rare: 350,
    epic: 800
  };
  var SLOTS = {
    board: "board",
    suit: "suit",
    trail: "trail",
    flag: "trail"
  };
  var DEFAULTS = {
    board: "board.neon",
    suit: "suit.pink",
    trail: "trail.cyan"
  };
  var hex = (h) => [
    1,
    3,
    5
  ].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) / 2.55) / 100);
  var DEFAULT = {
    type: "default"
  };
  var BOX = {
    type: "box"
  };
  var level = (n) => ({
    type: "level",
    level: n
  });
  var achievement = (id) => ({
    type: "achievement",
    id
  });
  function item(id, rarity, look, unlock) {
    return {
      id,
      cat: id.split(".")[0],
      rarity,
      look,
      unlock: unlock || {
        type: "coins",
        cost: PRICE[rarity]
      }
    };
  }
  var board = (name, rarity, deck, glow, unlock) => item("board." + name, rarity, {
    board: hex(deck),
    glow: hex(glow)
  }, unlock);
  var suit = (name, rarity, color, unlock) => item("suit." + name, rarity, {
    suit: hex(color)
  }, unlock);
  var trail = (name, rarity, colors, unlock) => item("trail." + name, rarity, {
    trail: colors.map(hex)
  }, unlock);
  var flag = (code2, colors) => item("flag." + code2, "rare", {
    trail: colors.map(hex)
  });
  var ITEMS = [
    board("neon", "common", "#1a0f33", "#5ff6ff", DEFAULT),
    board("sunset", "common", "#3a0f2e", "#ff9a3d"),
    board("lime", "common", "#0f2a1a", "#9bff4f"),
    board("candy", "common", "#ffffff", "#ff3d9a", level(3)),
    board("ice", "rare", "#cfefff", "#7fd8ff"),
    board("magma", "rare", "#2a0a05", "#ff4a1f", level(6)),
    board("chrome", "epic", "#d9e2ef", "#ffffff", achievement("speed_200")),
    board("galaxy", "epic", "#1b0b4a", "#c46cff", BOX),
    board("gold", "legendary", "#ffcf4a", "#fff2a8", achievement("gold_all")),
    board("robot", "legendary", "#9aa7bd", "#ff3d5a", achievement("rival_hard_5")),
    suit("pink", "common", "#ff3d9a", DEFAULT),
    suit("cyan", "common", "#2cc6e8"),
    suit("lime", "common", "#7ee03a"),
    suit("white", "common", "#f2f0ff", level(3)),
    suit("black", "rare", "#1c1430"),
    suit("orange", "rare", "#ff8a1f"),
    suit("violet", "epic", "#8a3dff", BOX),
    suit("legend", "legendary", "#ffd34d", achievement("endless_10000")),
    trail("cyan", "common", [
      "#5ff6ff"
    ], DEFAULT),
    trail("pink", "common", [
      "#ff5fb5"
    ]),
    trail("mint", "common", [
      "#5fffc0"
    ]),
    trail("fire", "rare", [
      "#ff3d1f",
      "#ffb21f",
      "#ff3d1f"
    ]),
    trail("ice", "rare", [
      "#7fd8ff",
      "#ffffff",
      "#7fd8ff"
    ]),
    trail("synth", "epic", [
      "#ff3d9a",
      "#5ff6ff"
    ], BOX),
    trail("rainbow", "epic", [
      "#ff3d5a",
      "#ffb21f",
      "#7dff4f",
      "#3dc6ff",
      "#a53dff"
    ], level(10)),
    trail("golden", "legendary", [
      "#fff2a8",
      "#ffcf4a",
      "#fff2a8"
    ], achievement("stars_all")),
    // Flag trails (stripes in flag colours)
    flag("de", [
      "#1b1b1b",
      "#dd0000",
      "#ffce00"
    ]),
    flag("at", [
      "#ed2939",
      "#ffffff",
      "#ed2939"
    ]),
    flag("ch", [
      "#ff0000",
      "#ffffff",
      "#ff0000"
    ]),
    flag("fr", [
      "#0055a4",
      "#ffffff",
      "#ef4135"
    ]),
    flag("it", [
      "#009246",
      "#ffffff",
      "#ce2b37"
    ]),
    flag("es", [
      "#aa151b",
      "#f1bf00",
      "#aa151b"
    ]),
    flag("nl", [
      "#ae1c28",
      "#ffffff",
      "#21468b"
    ]),
    flag("pl", [
      "#ffffff",
      "#dc143c"
    ]),
    flag("gb", [
      "#012169",
      "#ffffff",
      "#c8102e"
    ]),
    flag("us", [
      "#b22234",
      "#ffffff",
      "#3c3b6e"
    ]),
    flag("br", [
      "#009c3b",
      "#ffdf00",
      "#002776"
    ]),
    flag("jp", [
      "#ffffff",
      "#bc002d",
      "#ffffff"
    ]),
    flag("tr", [
      "#e30a17",
      "#ffffff",
      "#e30a17"
    ]),
    flag("ua", [
      "#0057b7",
      "#ffd700"
    ])
  ];
  var itemById = new Map(ITEMS.map((i) => [
    i.id,
    i
  ]));
  var itemsIn = (cat) => ITEMS.filter((i) => i.cat === cat);
  function ensureCosmetics(c) {
    if (!Array.isArray(c.owned)) c.owned = [];
    c.owned = c.owned.filter((id) => itemById.has(id));
    for (const it of ITEMS) if (it.unlock.type === "default" && !c.owned.includes(it.id)) c.owned.push(it.id);
    if (!c.equipped || typeof c.equipped !== "object") c.equipped = {
      ...DEFAULTS
    };
    for (const slot of Object.keys(DEFAULTS)) {
      const id = c.equipped[slot];
      const it = itemById.get(id);
      if (!it || SLOTS[it.cat] !== slot || !c.owned.includes(id)) c.equipped[slot] = DEFAULTS[slot];
    }
    return c;
  }
  var isOwned = (c, id) => c.owned.includes(id);
  function grant(c, id) {
    if (!itemById.has(id) || c.owned.includes(id)) return false;
    c.owned.push(id);
    return true;
  }
  function equip(c, id) {
    const it = itemById.get(id);
    if (!it || !c.owned.includes(id)) return false;
    c.equipped[SLOTS[it.cat]] = id;
    return true;
  }
  var isEquipped = (c, id) => Object.values(c.equipped).includes(id);
  function buy(data, id) {
    const it = itemById.get(id);
    if (!it || it.unlock.type !== "coins" || isOwned(data.cosmetics, id)) return false;
    if (data.wallet.coins < it.unlock.cost) return false;
    data.wallet.coins -= it.unlock.cost;
    grant(data.cosmetics, id);
    return true;
  }
  var itemsForLevel = (lvl) => ITEMS.filter((i) => i.unlock.type === "level" && i.unlock.level === lvl);
  var BOX_WEIGHT = {
    common: 55,
    rare: 30,
    epic: 12,
    legendary: 3
  };
  function boxPool(owned) {
    return ITEMS.filter((i) => (i.unlock.type === "coins" || i.unlock.type === "box") && !owned.includes(i.id));
  }
  function pickBoxItem(owned, rnd = Math.random) {
    const pool = boxPool(owned);
    if (!pool.length) return null;
    const total = pool.reduce((s, i) => s + BOX_WEIGHT[i.rarity], 0);
    let roll = rnd() * total;
    for (const i of pool) {
      roll -= BOX_WEIGHT[i.rarity];
      if (roll < 0) return i;
    }
    return pool[pool.length - 1];
  }
  function lookOf(c, override = null) {
    const eq = {
      ...c.equipped
    };
    if (override) {
      const it = itemById.get(override);
      if (it) eq[SLOTS[it.cat]] = override;
    }
    const b = itemById.get(eq.board) || itemById.get(DEFAULTS.board);
    const s = itemById.get(eq.suit) || itemById.get(DEFAULTS.suit);
    const t2 = itemById.get(eq.trail) || itemById.get(DEFAULTS.trail);
    return {
      board: b.look.board,
      glow: b.look.glow,
      suit: s.look.suit,
      skin: [
        1,
        0.8,
        0.62
      ],
      trail: t2.look.trail
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/core/math.js
  var clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  var smoothstep = (t2) => t2 * t2 * (3 - 2 * t2);
  var wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  var lerpAngle = (a, b, t2) => a + wrapAngle(b - a) * t2;
  var deg = (d) => d * Math.PI / 180;
  var forwardOf = (h) => ({
    x: Math.sin(h),
    z: Math.cos(h)
  });
  var rightOf = (h) => ({
    x: Math.cos(h),
    z: -Math.sin(h)
  });
  var headingOf = (vx, vz) => Math.atan2(vx, vz);
  function hashSeed(value) {
    const s = String(value);
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function createRng(seed) {
    let a = typeof seed === "number" ? seed >>> 0 : hashSeed(seed);
    const next = () => {
      a = a + 1831565813 >>> 0;
      let t2 = a;
      t2 = Math.imul(t2 ^ t2 >>> 15, t2 | 1);
      t2 ^= t2 + Math.imul(t2 ^ t2 >>> 7, t2 | 61);
      return ((t2 ^ t2 >>> 14) >>> 0) / 4294967296;
    };
    return {
      next,
      range: (lo, hi) => lo + (hi - lo) * next(),
      int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
      sign: () => next() < 0.5 ? -1 : 1,
      pick: (list) => list[Math.floor(next() * list.length)]
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/systems/dates.js
  function localDate(d = /* @__PURE__ */ new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  var toUtcNoon = (s) => {
    const [y, m, d] = String(s).split("-").map(Number);
    return Date.UTC(y, (m || 1) - 1, d || 1, 12);
  };
  function dayDiff(a, b) {
    if (!a || !b) return Infinity;
    return Math.round((toUtcNoon(b) - toUtcNoon(a)) / 864e5);
  }
  function utcDate(d = /* @__PURE__ */ new Date()) {
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
  }
  function msUntilUtcTomorrow(now = /* @__PURE__ */ new Date()) {
    const t2 = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
    return t2 - now.getTime();
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/content/courses.js
  var COURSES = [
    {
      id: "first-light",
      rev: 2,
      palette: "sunrise",
      song: 0,
      onboarding: true,
      y: 300,
      assist: {
        from: 0.8,
        to: 0.7
      },
      ramps: [
        {
          length: 380,
          width: 140,
          shift: 10,
          profile: "flow"
        }
      ],
      goal: {
        gap: 21.9,
        side: 12.2,
        drop: 18.1,
        yaw: 0.3,
        width: 140,
        length: 260
      }
    },
    {
      id: "thumb-school",
      rev: 2,
      palette: "sunrise",
      song: 0,
      onboarding: true,
      tutorial: "arrows",
      y: 320,
      assist: {
        from: 0.45,
        to: 0
      },
      ramps: [
        {
          length: 260,
          width: 120,
          shift: 14
        },
        {
          length: 260,
          width: 110,
          shift: -16,
          gap: 39.2,
          side: 0.1,
          drop: 4.7
        }
      ],
      goal: {
        gap: 25.7,
        side: 16.2,
        drop: 16.3,
        yaw: -3.6,
        width: 130,
        length: 260
      }
    },
    {
      id: "sunset-run",
      rev: 3,
      palette: "sunset",
      song: 1,
      y: 340,
      ramps: [
        {
          length: 360,
          width: 100,
          shift: 10
        },
        {
          length: 360,
          width: 96,
          gap: 95.9,
          side: 6,
          drop: 10,
          yaw: 20
        },
        {
          length: 360,
          width: 92,
          gap: 141,
          side: -24.6,
          drop: 45.6,
          yaw: -25
        },
        {
          length: 360,
          width: 92,
          gap: 162.4,
          side: 33.1,
          drop: 29.9,
          yaw: 20
        }
      ],
      goal: {
        gap: 55.3,
        side: 26.8,
        drop: 29.1,
        yaw: 6.3,
        width: 140,
        length: 300
      }
    },
    {
      id: "cloud-arc",
      rev: 2,
      palette: "aurora",
      song: 2,
      y: 600,
      ramps: [
        {
          length: 520,
          width: 104,
          turn: 45,
          profile: "flow"
        },
        {
          length: 520,
          width: 100,
          turn: -60,
          profile: "flow",
          gap: 119,
          side: -2.5,
          drop: 11.6
        }
      ],
      goal: {
        gap: 56.5,
        side: 11.7,
        drop: 13.3,
        yaw: 2.9,
        width: 120,
        length: 300
      }
    },
    {
      id: "hook",
      rev: 3,
      palette: "sunset",
      song: 1,
      y: 420,
      ramps: [
        {
          length: 380,
          width: 100
        },
        {
          length: 380,
          width: 96,
          gap: 140.6,
          side: 57.8,
          drop: 21.6,
          yaw: 45
        },
        {
          length: 380,
          width: 96,
          gap: 196.8,
          side: 79.5,
          drop: 39.8,
          yaw: 45
        }
      ],
      goal: {
        gap: 56.7,
        side: 25.6,
        drop: 26.8,
        yaw: 5.5,
        width: 140,
        length: 300
      }
    },
    {
      id: "skyfall",
      rev: 4,
      palette: "ember",
      song: 4,
      y: 520,
      ramps: [
        {
          length: 380,
          width: 100,
          shift: 15
        },
        {
          length: 380,
          width: 96,
          gap: 119.7,
          side: -4.4,
          drop: 37.8
        },
        {
          length: 380,
          width: 92,
          gap: 192.9,
          side: 5.9,
          drop: 51.6,
          yaw: 15
        },
        {
          length: 380,
          width: 92,
          gap: 263.2,
          side: 37.5,
          drop: 81.1,
          yaw: -15
        }
      ],
      goal: {
        gap: 57.6,
        side: 25.7,
        drop: 26.9,
        yaw: 5.6,
        width: 140,
        length: 300
      }
    },
    {
      id: "side-switch",
      rev: 3,
      palette: "aurora",
      song: 2,
      y: 380,
      ramps: [
        {
          length: 340,
          width: 96
        },
        {
          length: 340,
          width: 92,
          line: -12,
          gap: 69.9,
          side: 26.8,
          drop: 2.8,
          yaw: -25
        },
        {
          length: 340,
          width: 90,
          gap: 89.4,
          side: -34.9,
          drop: 6,
          yaw: 25
        },
        {
          length: 340,
          width: 88,
          line: -12,
          gap: 147.8,
          side: 23.1,
          drop: 23.3,
          yaw: -25
        },
        {
          length: 340,
          width: 88,
          gap: 189.9,
          side: -19.6,
          drop: 35.4,
          yaw: 25
        }
      ],
      goal: {
        gap: 56.2,
        side: 26,
        drop: 27.6,
        yaw: 5.7,
        width: 140,
        length: 300
      }
    },
    {
      id: "crosswind",
      rev: 3,
      palette: "midnight",
      song: 3,
      y: 340,
      ramps: [
        {
          length: 280,
          width: 86
        },
        {
          length: 280,
          width: 82,
          gap: 106,
          side: 24.2,
          drop: 14.2,
          yaw: 35
        },
        {
          length: 280,
          width: 80,
          line: -12,
          gap: 84.6,
          side: 31.2,
          drop: 2.6,
          yaw: -35
        },
        {
          length: 280,
          width: 78,
          gap: 144.4,
          side: -4.1,
          drop: 21.7,
          yaw: 35
        },
        {
          length: 280,
          width: 76,
          line: -12,
          gap: 186.2,
          side: -5,
          drop: 35.4,
          yaw: -35
        },
        {
          length: 280,
          width: 74,
          gap: 194.7,
          side: 3.1,
          drop: 37.8,
          yaw: 35
        }
      ],
      goal: {
        gap: 55.9,
        side: 25.6,
        drop: 27,
        yaw: 5.4,
        width: 140,
        length: 300
      }
    },
    {
      id: "spiral",
      rev: 3,
      palette: "aurora",
      song: 2,
      y: 700,
      ramps: [
        {
          length: 460,
          width: 104,
          turn: 55,
          profile: "flow"
        },
        {
          length: 460,
          width: 100,
          turn: 55,
          profile: "flow",
          gap: 140.8,
          side: -2.5,
          drop: 18.7
        },
        {
          length: 460,
          width: 96,
          turn: 55,
          profile: "flow",
          gap: 242.9,
          side: -1.4,
          drop: 32
        }
      ],
      goal: {
        gap: 60.9,
        side: 15.4,
        drop: 14.9,
        yaw: -2.7,
        width: 140,
        length: 300
      }
    },
    {
      id: "pulse",
      rev: 4,
      palette: "ember",
      song: 4,
      y: 400,
      ramps: [
        {
          length: 420,
          width: 92
        },
        {
          length: 200,
          width: 84,
          gap: 126.1,
          side: 37.3,
          drop: 18.3,
          yaw: 30
        },
        {
          length: 420,
          width: 90,
          gap: 107.3,
          side: 0.6,
          drop: 8
        },
        {
          length: 200,
          width: 80,
          gap: 180.3,
          side: -62.3,
          drop: 60.1,
          yaw: -30
        },
        {
          length: 420,
          width: 88,
          gap: 134.8,
          side: 17.4,
          drop: 23.5
        },
        {
          length: 200,
          width: 80,
          gap: 187.8,
          side: 70.8,
          drop: 40.7,
          yaw: 30
        }
      ],
      goal: {
        gap: 56.3,
        side: 25.2,
        drop: 26.1,
        yaw: 5,
        width: 140,
        length: 300
      }
    },
    {
      id: "serpentine",
      rev: 4,
      palette: "sunrise",
      song: 0,
      y: 700,
      ramps: [
        {
          length: 420,
          width: 100,
          turn: 60,
          profile: "flow"
        },
        {
          length: 420,
          width: 96,
          turn: -70,
          profile: "flow",
          gap: 91.8,
          side: -2.8,
          drop: 8.4
        },
        {
          length: 420,
          width: 92,
          turn: 70,
          profile: "flow",
          gap: 115.4,
          side: 4.8,
          drop: 11.9
        },
        {
          length: 420,
          width: 90,
          turn: -60,
          profile: "flow",
          gap: 190,
          side: 0,
          drop: 18.5
        }
      ],
      goal: {
        gap: 60.6,
        side: 11.5,
        drop: 12.8,
        yaw: 3.8,
        width: 140,
        length: 300
      }
    },
    {
      id: "free-fall",
      rev: 2,
      palette: "ember",
      song: 4,
      y: 800,
      ramps: [
        {
          length: 300,
          width: 104,
          shift: 20,
          profile: "flow"
        },
        {
          length: 300,
          width: 100,
          shift: -20,
          profile: "flow",
          gap: 105.7,
          side: 1.8,
          drop: 81.4
        },
        {
          length: 300,
          width: 96,
          shift: 20,
          profile: "flow",
          gap: 230.5,
          side: 4.6,
          drop: 82.7
        },
        {
          length: 300,
          width: 96,
          gap: 270.4,
          side: 4.2,
          drop: 88.3
        }
      ],
      goal: {
        gap: 55.9,
        side: 25.9,
        drop: 27,
        yaw: 4.7,
        width: 130,
        length: 420
      }
    },
    {
      id: "needle",
      rev: 3,
      palette: "midnight",
      song: 3,
      y: 360,
      ramps: [
        {
          length: 300,
          width: 72
        },
        {
          length: 300,
          width: 64,
          gap: 88,
          side: 3.5,
          drop: 7.9,
          yaw: 15
        },
        {
          length: 300,
          width: 58,
          gap: 124,
          side: -13.6,
          drop: 34.3,
          yaw: -15
        },
        {
          length: 300,
          width: 52,
          gap: 135.4,
          side: 21.2,
          drop: 22,
          yaw: 15
        },
        {
          length: 300,
          width: 48,
          gap: 171.5,
          side: -8.5,
          drop: 50.3,
          yaw: -15
        },
        {
          length: 300,
          width: 44,
          gap: 165.7,
          side: 32.9,
          drop: 31,
          yaw: 15
        }
      ],
      goal: {
        gap: 55.9,
        side: 26.7,
        drop: 28.8,
        yaw: 6.1,
        width: 140,
        length: 300
      }
    },
    {
      id: "neon-finale",
      rev: 4,
      palette: "midnight",
      song: 3,
      y: 760,
      ramps: [
        {
          length: 340,
          width: 92
        },
        {
          length: 420,
          width: 88,
          turn: 50,
          profile: "flow",
          gap: 117.2,
          side: 11.6,
          drop: 13.2,
          yaw: 20
        },
        {
          length: 340,
          width: 84,
          gap: 108.2,
          side: 0.6,
          drop: 0.1,
          yaw: 60
        },
        {
          length: 300,
          width: 70,
          line: -12,
          gap: 190.8,
          side: 15.8,
          drop: 38.5,
          yaw: -30
        },
        {
          length: 300,
          width: 56,
          gap: 194.3,
          side: -25.3,
          drop: 38.4,
          yaw: 30
        }
      ],
      goal: {
        gap: 56.3,
        side: 26.7,
        drop: 28.8,
        yaw: 6,
        width: 140,
        length: 300
      }
    }
  ];
  var courseById = (id) => COURSES.find((c) => c.id === id);
  var nextCourseId = (id) => {
    const i = COURSES.findIndex((c) => c.id === id);
    return i >= 0 && i + 1 < COURSES.length ? COURSES[i + 1].id : null;
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/systems/unlocks.js
  var MAX_STARS = COURSES.length * 3;
  var starsOn = (save, id) => save.courses[id] && save.courses[id].medal || 0;
  var totalStars = (save) => COURSES.reduce((n, c) => n + starsOn(save, c.id), 0);
  var isFinished = (rec) => !!(rec && (rec.best > 0 || rec.medal > 0 || rec.old && rec.old.best > 0));
  function courseState(save, index) {
    const c = COURSES[index];
    const finished = isFinished(save.courses[c.id]);
    if (index === 0) return {
      open: true,
      finished,
      prevDone: true
    };
    const prevDone = isFinished(save.courses[COURSES[index - 1].id]);
    return {
      open: prevDone || finished,
      finished,
      prevDone
    };
  }
  var isOpen = (save, id) => {
    const i = COURSES.findIndex((c) => c.id === id);
    return i >= 0 && courseState(save, i).open;
  };
  var endlessOpen = (save) => isFinished(save.courses["first-light"]);
  var hardcoreOpen = (save, id) => isFinished(save.courses[id]);
  function currentCourseIndex(save) {
    const i = COURSES.findIndex((c, k) => courseState(save, k).open && !courseState(save, k).finished);
    return i >= 0 ? i : COURSES.length - 1;
  }
  function newlyOpened(before, save) {
    return COURSES.filter((c, i) => !before.includes(c.id) && courseState(save, i).open).map((c) => c.id);
  }
  var openIds = (save) => COURSES.filter((c, i) => courseState(save, i).open).map((c) => c.id);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/systems/progression.js
  var xpToNext = (lvl) => 100 + 50 * (lvl - 1) + 5 * (lvl - 1) ** 2;
  function levelFromXp(total) {
    let lvl = 1;
    let rest = Math.max(0, Math.floor(total || 0));
    while (rest >= xpToNext(lvl) && lvl < 999) {
      rest -= xpToNext(lvl);
      lvl++;
    }
    return {
      level: lvl,
      into: rest,
      need: xpToNext(lvl)
    };
  }
  var levelCoins = (lvl) => 30 + 5 * lvl;
  function runXp(r) {
    let xp = r.perfects * 5 + r.coinsPicked * 2 + r.bestCombo * 4;
    if (r.mode === "endless") xp += Math.floor((r.distance || 0) / 40);
    else if (r.finished) xp += 40 + (r.medal || 0) * 10 + (r.newBest ? 25 : 0);
    return Math.max(5, Math.round(xp));
  }
  var finishCoins = (r) => r.finished ? 10 + (r.hardcore ? 15 : 0) : 0;
  var MEDAL_COINS = [
    0,
    20,
    40,
    80
  ];
  var MISSION_TYPES = {
    speed: {
      mode: "max",
      stat: "topSpeed",
      targets: [
        80,
        90,
        95,
        100
      ]
    },
    combo: {
      mode: "max",
      stat: "bestCombo",
      targets: [
        2,
        3,
        4,
        6
      ]
    },
    perfects: {
      mode: "sum",
      stat: "perfects",
      targets: [
        6,
        12,
        20,
        30
      ]
    },
    finishes: {
      mode: "sum",
      stat: "finished",
      targets: [
        2,
        3,
        5,
        7
      ]
    },
    clean: {
      mode: "sum",
      stat: "clean",
      targets: [
        1,
        2,
        3,
        4
      ]
    },
    medal: {
      mode: "max",
      stat: "medal",
      targets: [
        1,
        2,
        2,
        3
      ]
    },
    coins: {
      mode: "sum",
      stat: "coinsPicked",
      targets: [
        20,
        40,
        70,
        100
      ]
    },
    endless: {
      mode: "max",
      stat: "distance",
      targets: [
        1200,
        2500,
        4e3,
        6e3
      ]
    },
    endlessRuns: {
      mode: "sum",
      stat: "endlessRun",
      targets: [
        1,
        1,
        2,
        3
      ]
    },
    hardcore: {
      mode: "sum",
      stat: "hardcoreFinish",
      targets: [
        1,
        1,
        1,
        2
      ]
    },
    rival: {
      mode: "max",
      stat: "rivalWin",
      targets: [
        1,
        2,
        2,
        3
      ]
    },
    daily: {
      mode: "sum",
      stat: "dailyFinish",
      targets: [
        1,
        1,
        1,
        2
      ]
    }
  };
  var EXCLUSIVE = [
    [
      "endless",
      "endlessRuns"
    ],
    [
      "finishes",
      "clean"
    ]
  ];
  function generateMissions(date, lvl = 1) {
    const rng = createRng("missions:" + date);
    const tier = Math.min(3, Math.floor((lvl - 1) / 5));
    const types = Object.keys(MISSION_TYPES).filter((t2) => t2 !== "hardcore" || lvl >= 4);
    for (let i = types.length - 1; i > 0; i--) {
      const j = Math.floor(rng.next() * (i + 1));
      [types[i], types[j]] = [
        types[j],
        types[i]
      ];
    }
    const picked = [];
    for (const type of types) {
      if (picked.length === 3) break;
      if (EXCLUSIVE.some((group) => group.includes(type) && group.some((t2) => picked.includes(t2)))) continue;
      picked.push(type);
    }
    return picked.map((type) => ({
      id: `${date}:${type}`,
      type,
      target: MISSION_TYPES[type].targets[tier],
      progress: 0,
      done: false,
      coins: 40 + tier * 20,
      xp: 50 + tier * 25
    }));
  }
  function missionValue(m, run) {
    const t2 = MISSION_TYPES[m.type];
    if (!t2) return m.progress;
    const v = run[t2.stat] || 0;
    return t2.mode === "max" ? Math.max(m.progress, v) : m.progress + v;
  }
  function commitMissions(missions, run) {
    const done = [];
    for (const m of missions) {
      if (m.done) continue;
      m.progress = Math.min(m.target, missionValue(m, run));
      if (m.progress >= m.target) {
        m.done = true;
        done.push(m);
      }
    }
    return done;
  }
  function ensureDaily(data, today) {
    if (data.daily.date !== today || !Array.isArray(data.daily.missions) || data.daily.missions.length !== 3) {
      data.daily = {
        date: today,
        missions: generateMissions(today, levelFromXp(data.profile.xp).level)
      };
    }
    return data.daily;
  }
  var golds = (d) => COURSES.filter((c) => d.courses[c.id] && d.courses[c.id].medal >= 3).length;
  var A = (id, value, target, coins, item2) => ({
    id,
    value,
    target,
    coins,
    item: item2
  });
  var ACHIEVEMENTS = [
    A("first_finish", (d) => d.stats.finishes, 1, 20),
    A("finish_25", (d) => d.stats.finishes, 25, 100),
    A("finish_100", (d) => d.stats.finishes, 100, 300),
    A("clean_10", (d) => d.stats.cleanFinishes, 10, 120),
    A("gold_1", golds, 1, 50),
    A("gold_7", golds, 7, 200),
    A("gold_all", golds, COURSES.length, 600, "board.gold"),
    A("stars_20", totalStars, 20, 150),
    A("stars_all", totalStars, MAX_STARS, 600, "trail.golden"),
    // ids kept from before the speed cap (saves store them); now: reach / hold top speed
    A("speed_150", (d) => d.stats.topSpeed, 98, 100),
    A("speed_200", (d) => d.stats.capStreak || 0, 10, 300, "board.chrome"),
    A("combo_4", (d) => d.stats.bestCombo, 4, 60),
    A("combo_8", (d) => d.stats.bestCombo, 8, 250),
    A("perfects_100", (d) => d.stats.perfects, 100, 150),
    A("endless_2000", (d) => d.endless.best, 2e3, 80),
    A("endless_5000", (d) => d.endless.best, 5e3, 200),
    A("endless_10000", (d) => d.endless.best, 1e4, 500, "suit.legend"),
    A("coins_500", (d) => d.stats.coins, 500, 50),
    A("coins_5000", (d) => d.stats.coins, 5e3, 300),
    A("hardcore_1", (d) => d.stats.hardcoreFinishes, 1, 100),
    A("streak_7", (d) => d.streak.best, 7, 200),
    A("missions_10", (d) => d.stats.missions, 10, 150),
    A("level_10", (d) => levelFromXp(d.profile.xp).level, 10, 200),
    A("collector_15", (d) => d.cosmetics.owned.length, 15, 200),
    A("rival_easy", (d) => d.stats.rivalWins, 1, 30),
    A("rival_hard", (d) => d.stats.hardRivalCourses, 1, 200),
    A("rival_hard_5", (d) => d.stats.hardRivalCourses, 5, 500, "board.robot"),
    A("daily_7", (d) => d.stats.dailyDays, 7, 250)
  ];
  var achievementById = new Map(ACHIEVEMENTS.map((a) => [
    a.id,
    a
  ]));
  function evaluateAchievements(data) {
    const unlocked = [];
    for (const a of ACHIEVEMENTS) {
      if (data.achievements.unlocked[a.id]) continue;
      if ((a.value(data) || 0) >= a.target) {
        data.achievements.unlocked[a.id] = Date.now();
        data.wallet.coins += a.coins;
        if (a.item) grant(data.cosmetics, a.item);
        unlocked.push(a);
      }
    }
    if (unlocked.length) unlocked.push(...evaluateAchievements(data));
    return unlocked;
  }
  var STREAK_REWARDS = [
    20,
    30,
    40,
    50,
    60,
    80,
    150
  ];
  function streakStatus(data, today) {
    const s = data.streak;
    if (s.last === today) return {
      claimable: false,
      count: s.count,
      day: (s.count - 1) % 7 + 1
    };
    const count = dayDiff(s.last, today) === 1 ? s.count + 1 : 1;
    const day = (count - 1) % 7 + 1;
    return {
      claimable: true,
      count,
      day,
      coins: STREAK_REWARDS[day - 1],
      box: day === 7
    };
  }
  function claimStreak(data, today) {
    const st = streakStatus(data, today);
    if (!st.claimable) return null;
    data.streak.count = st.count;
    data.streak.best = Math.max(data.streak.best, st.count);
    data.streak.last = today;
    data.wallet.coins += st.coins;
    if (st.box) data.boxes.pending++;
    st.achievements = evaluateAchievements(data);
    return st;
  }
  var BOX_EVERY = 5;
  var BOX_FALLBACK_COINS = 150;
  function openBox(data, rnd = Math.random) {
    if (data.boxes.pending <= 0) return null;
    data.boxes.pending--;
    data.boxes.opened++;
    const it = pickBoxItem(data.cosmetics.owned, rnd);
    if (!it) {
      data.wallet.coins += BOX_FALLBACK_COINS;
      return {
        coins: BOX_FALLBACK_COINS,
        achievements: evaluateAchievements(data)
      };
    }
    grant(data.cosmetics, it.id);
    return {
      item: it,
      achievements: evaluateAchievements(data)
    };
  }
  var SEASON = {
    id: "season-1",
    active: false,
    tiers: Array.from({
      length: 30
    }, (_, i) => ({
      tier: i + 1,
      xp: 250 * (i + 1),
      reward: (i + 1) % 10 === 0 ? {
        box: 1,
        coins: 200
      } : (i + 1) % 5 === 0 ? {
        box: 1
      } : {
        coins: 40 + 10 * i
      }
    }))
  };
  function addSeasonXp(data, xp) {
    if (!SEASON.active) return;
    if (data.season.id !== SEASON.id) data.season = {
      id: SEASON.id,
      xp: 0,
      claimed: []
    };
    data.season.xp += xp;
  }
  function addXp(data, xp) {
    const before = levelFromXp(data.profile.xp);
    data.profile.xp += xp;
    const after = levelFromXp(data.profile.xp);
    const levelUps = [];
    for (let lvl = before.level + 1; lvl <= after.level; lvl++) {
      const coins = levelCoins(lvl);
      data.wallet.coins += coins;
      levelUps.push({
        level: lvl,
        coins,
        items: itemsForLevel(lvl).filter((i) => grant(data.cosmetics, i.id))
      });
    }
    addSeasonXp(data, xp);
    return levelUps;
  }
  function applyRun(data, r, today) {
    ensureDaily(data, today);
    const run = {
      ...r,
      finished: r.finished ? 1 : 0,
      clean: r.finished && !r.falls ? 1 : 0,
      endlessRun: r.mode === "endless" ? 1 : 0,
      hardcoreFinish: r.finished && r.hardcore ? 1 : 0,
      rivalWin: r.rivalWin || 0,
      dailyFinish: r.finished && r.mode === "daily" ? 1 : 0,
      medal: r.medal || 0,
      distance: r.distance || 0
    };
    const before = levelFromXp(data.profile.xp);
    const report = {
      pickedCoins: r.coinsPicked || 0,
      finishCoins: finishCoins(r),
      coins: 0,
      xp: runXp(r),
      xpBefore: data.profile.xp,
      levelBefore: before.level,
      missionsDone: [],
      medalCoins: 0,
      levelUps: [],
      achievements: [],
      box: false
    };
    report.rivalCoins = r.rivalCoins || 0;
    report.coins = report.pickedCoins + report.finishCoins + report.rivalCoins;
    for (let t2 = (r.prevMedal || 0) + 1; t2 <= (r.medal || 0); t2++) report.medalCoins += MEDAL_COINS[t2];
    report.coins += report.medalCoins;
    data.wallet.coins += report.coins;
    data.stats.coins += report.pickedCoins;
    if (run.clean) data.stats.cleanFinishes++;
    if (run.hardcoreFinish) data.stats.hardcoreFinishes++;
    for (const m of commitMissions(data.daily.missions, run)) {
      data.wallet.coins += m.coins;
      report.coins += m.coins;
      report.xp += m.xp;
      data.stats.missions++;
      report.missionsDone.push(m.id);
    }
    report.missions = data.daily.missions.map((m) => ({
      ...m
    }));
    data.profile.xp += report.xp;
    const after = levelFromXp(data.profile.xp);
    for (let lvl = before.level + 1; lvl <= after.level; lvl++) {
      const coins = levelCoins(lvl);
      data.wallet.coins += coins;
      report.coins += coins;
      const items = itemsForLevel(lvl).filter((i) => grant(data.cosmetics, i.id));
      report.levelUps.push({
        level: lvl,
        coins,
        items
      });
    }
    report.xpAfter = data.profile.xp;
    report.levelAfter = after.level;
    report.achievements = evaluateAchievements(data);
    for (const a of report.achievements) report.coins += a.coins;
    if (data.stats.runs > 0 && data.stats.runs % BOX_EVERY === 0) {
      data.boxes.pending++;
      report.box = true;
    }
    addSeasonXp(data, report.xp);
    return report;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/systems/save.js
  var SAVE_VERSION = 4;
  var SAVE_BUDGET = 64 * 1024;
  function defaultSave() {
    const save = {
      v: SAVE_VERSION,
      settings: {
        music: 0.7,
        sfx: 0.9,
        haptics: true,
        calm: false,
        view: "ego",
        lang: "auto",
        deadzone: 0.02,
        travel: 0.18,
        freeLook: false,
        quality: "auto",
        minimap: false,
        rival: "none"
      },
      progress: {
        onboarding: 0,
        selected: ""
      },
      courses: {},
      endless: {
        best: 0,
        runs: 0,
        top: []
      },
      dailyCourse: {
        date: "",
        best: 0,
        medal: 0,
        ghost: "",
        runs: 0,
        beat: {}
      },
      stats: {
        runs: 0,
        finishes: 0,
        playTime: 0,
        perfects: 0,
        bestCombo: 0,
        topSpeed: 0,
        respawns: 0,
        coins: 0,
        missions: 0,
        cleanFinishes: 0,
        hardcoreFinishes: 0,
        rivalWins: 0,
        hardRivalCourses: 0,
        dailyDays: 0,
        lastDailyDate: "",
        capStreak: 0
      },
      active: null,
      legacy: null,
      // since v2: rewards
      wallet: {
        coins: 0
      },
      profile: {
        xp: 0
      },
      cosmetics: {
        owned: [],
        equipped: {
          ...DEFAULTS
        }
      },
      achievements: {
        unlocked: {}
      },
      daily: {
        date: "",
        missions: []
      },
      streak: {
        count: 0,
        best: 0,
        last: ""
      },
      boxes: {
        pending: 0,
        opened: 0
      },
      season: {
        id: "",
        xp: 0,
        claimed: []
      }
    };
    ensureCosmetics(save.cosmetics);
    return save;
  }
  var COURSE_DEFAULT = () => ({
    best: 0,
    medal: 0,
    ghost: "",
    runs: 0,
    hardcore: 0,
    top: [],
    beat: {},
    old: null,
    rev: 1
  });
  function courseRecord(save, id) {
    if (!isObject(save.courses[id])) save.courses[id] = COURSE_DEFAULT();
    return save.courses[id];
  }
  var MIGRATIONS = {
    // v1 → v2: coins, XP, wardrobe, missions … start empty (defaults). Medals that
    // were already won pay their coins now, so returning players are not worse off.
    1: (data) => {
      let coins = 0;
      for (const rec of Object.values(data.courses || {})) {
        const m = rec && Number.isInteger(rec.medal) ? Math.min(3, Math.max(0, rec.medal)) : 0;
        for (let t2 = 1; t2 <= m; t2++) coins += MEDAL_COINS[t2];
      }
      data.wallet = {
        coins
      };
      return data;
    },
    // v2 → v3: personal lists. The best time / distance so far becomes the first entry.
    2: (data) => {
      for (const rec of Object.values(data.courses || {})) {
        if (rec && Number.isFinite(rec.best) && rec.best > 0 && !Array.isArray(rec.top)) rec.top = [
          {
            t: rec.best,
            d: 0
          }
        ];
      }
      const e = data.endless;
      if (e && Number.isFinite(e.best) && e.best > 0 && !Array.isArray(e.top)) e.top = [
        {
          m: e.best,
          d: 0
        }
      ];
      return data;
    },
    // v3 → v4: today's daily course is built differently (surf style), so its record
    // starts fresh. (Rebuilt hand-made courses are handled by `rev`, see migrate.)
    3: (data) => {
      if (isObject(data.dailyCourse)) Object.assign(data.dailyCourse, {
        best: 0,
        medal: 0,
        ghost: "",
        beat: {}
      });
      return data;
    }
  };
  var isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  function mergeDefaults(def, data) {
    if (!isObject(data)) return JSON.parse(JSON.stringify(def));
    const out = {};
    for (const key of Object.keys(data)) out[key] = data[key];
    for (const key of Object.keys(def)) {
      const d = def[key], v = data[key];
      if (d === null) out[key] = v ?? null;
      else if (Array.isArray(d)) out[key] = Array.isArray(v) ? v : d.slice();
      else if (isObject(d)) out[key] = mergeDefaults(d, v);
      else if (typeof d === "number") out[key] = typeof v === "number" && Number.isFinite(v) ? v : d;
      else if (typeof v === typeof d) out[key] = v;
      else out[key] = d;
    }
    return out;
  }
  function fromPrototype(raw) {
    const legacy = {};
    const add = (obj) => {
      if (!isObject(obj)) return;
      for (const [k, n] of Object.entries(obj)) if (Number.isFinite(n) && n > 0 && n < 180) legacy[k] = n;
    };
    add(raw.bests);
    add(raw.legacyBests);
    add(raw.courseBests);
    return {
      v: 1,
      courses: {},
      legacy: Object.keys(legacy).length ? legacy : null
    };
  }
  function migrate(raw) {
    let data = isObject(raw) ? raw : {};
    let v = Number.isInteger(data.v) ? data.v : 0;
    if (v === 0) {
      data = fromPrototype(data);
      v = 1;
    }
    while (v < SAVE_VERSION && MIGRATIONS[v]) {
      data = MIGRATIONS[v](data);
      v++;
    }
    const out = mergeDefaults(defaultSave(), data);
    out.v = Math.max(SAVE_VERSION, v);
    ensureCosmetics(out.cosmetics);
    for (const [id, rec] of Object.entries(out.courses)) {
      if (!isObject(rec)) delete out.courses[id];
      else out.courses[id] = mergeDefaults(COURSE_DEFAULT(), rec);
    }
    for (const c of COURSES) {
      const rec = out.courses[c.id];
      const want = c.rev || 1;
      if (!rec || rec.rev === want) continue;
      if (rec.best > 0) rec.old = {
        best: rec.best,
        top: rec.top
      };
      rec.best = 0;
      rec.top = [];
      rec.ghost = "";
      rec.rev = want;
    }
    return out;
  }
  function serialize(data) {
    const str = JSON.stringify(data);
    if (typeof str.isWellFormed === "function" && !str.isWellFormed()) throw new Error("save not well-formed");
    return str;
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
            await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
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
      },
      reset() {
        const settings = data.settings;
        data = defaultSave();
        ensureCosmetics(data.cosmetics);
        data.settings = settings;
        if (canSave) dirty = true;
        return flush();
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/systems/haptics.js
  function createHaptics(isEnabled) {
    const can = typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
    const pulse = (pattern) => {
      if (!can || !isEnabled()) return;
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
      try {
        navigator.vibrate(pattern);
      } catch {
      }
    };
    return {
      light: () => pulse(8),
      medium: () => pulse(18),
      heavy: () => pulse([
        30,
        40,
        45
      ]),
      pulse
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/audio/music.js
  var SONGS = [
    {
      bpm: 112,
      wave: "triangle",
      arpWave: "sine",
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
          55,
          59,
          62
        ],
        [
          52,
          55,
          59
        ]
      ],
      bass: [
        33,
        29,
        31,
        28
      ],
      lead: [
        [
          0,
          76,
          4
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
          14,
          71,
          2
        ],
        [
          16,
          72,
          6
        ],
        [
          24,
          69,
          4
        ],
        [
          28,
          71,
          4
        ],
        [
          32,
          76,
          4
        ],
        [
          38,
          79,
          2
        ],
        [
          40,
          77,
          4
        ],
        [
          46,
          76,
          2
        ],
        [
          48,
          74,
          6
        ],
        [
          56,
          72,
          4
        ],
        [
          60,
          71,
          4
        ]
      ]
    },
    {
      bpm: 118,
      wave: "sawtooth",
      arpWave: "triangle",
      chords: [
        [
          62,
          65,
          69
        ],
        [
          58,
          62,
          65
        ],
        [
          60,
          64,
          67
        ],
        [
          57,
          61,
          64
        ]
      ],
      bass: [
        38,
        34,
        36,
        33
      ],
      lead: [
        [
          0,
          74,
          3
        ],
        [
          3,
          72,
          1
        ],
        [
          4,
          74,
          2
        ],
        [
          6,
          77,
          4
        ],
        [
          12,
          76,
          2
        ],
        [
          14,
          74,
          2
        ],
        [
          16,
          70,
          3
        ],
        [
          19,
          69,
          1
        ],
        [
          20,
          70,
          2
        ],
        [
          22,
          74,
          4
        ],
        [
          28,
          72,
          4
        ],
        [
          32,
          72,
          3
        ],
        [
          35,
          70,
          1
        ],
        [
          36,
          72,
          2
        ],
        [
          38,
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
          76,
          2
        ],
        [
          48,
          73,
          4
        ],
        [
          52,
          76,
          2
        ],
        [
          54,
          79,
          2
        ],
        [
          56,
          81,
          8
        ]
      ]
    },
    {
      bpm: 108,
      wave: "triangle",
      arpWave: "sine",
      chords: [
        [
          54,
          57,
          61
        ],
        [
          50,
          54,
          57
        ],
        [
          52,
          56,
          59
        ],
        [
          49,
          52,
          56
        ]
      ],
      bass: [
        30,
        26,
        28,
        25
      ],
      lead: [
        [
          0,
          78,
          6
        ],
        [
          8,
          76,
          4
        ],
        [
          12,
          73,
          4
        ],
        [
          16,
          74,
          6
        ],
        [
          24,
          76,
          4
        ],
        [
          28,
          78,
          4
        ],
        [
          32,
          81,
          6
        ],
        [
          40,
          80,
          4
        ],
        [
          44,
          76,
          4
        ],
        [
          48,
          78,
          8
        ],
        [
          56,
          73,
          8
        ]
      ]
    },
    {
      bpm: 124,
      wave: "square",
      arpWave: "square",
      chords: [
        [
          52,
          55,
          59
        ],
        [
          48,
          52,
          55
        ],
        [
          50,
          54,
          57
        ],
        [
          47,
          50,
          54
        ]
      ],
      bass: [
        28,
        24,
        26,
        23
      ],
      lead: [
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
          79,
          2
        ],
        [
          20,
          84,
          4
        ],
        [
          24,
          83,
          4
        ],
        [
          28,
          79,
          4
        ],
        [
          32,
          76,
          2
        ],
        [
          34,
          78,
          2
        ],
        [
          36,
          79,
          4
        ],
        [
          40,
          81,
          4
        ],
        [
          44,
          78,
          4
        ],
        [
          48,
          79,
          4
        ],
        [
          52,
          76,
          4
        ],
        [
          56,
          74,
          4
        ],
        [
          60,
          71,
          4
        ]
      ]
    },
    {
      bpm: 128,
      wave: "sawtooth",
      arpWave: "sawtooth",
      chords: [
        [
          60,
          63,
          67
        ],
        [
          56,
          60,
          63
        ],
        [
          58,
          62,
          65
        ],
        [
          55,
          59,
          62
        ]
      ],
      bass: [
        36,
        32,
        34,
        31
      ],
      lead: [
        [
          0,
          72,
          1
        ],
        [
          2,
          72,
          1
        ],
        [
          4,
          75,
          2
        ],
        [
          6,
          72,
          1
        ],
        [
          8,
          79,
          2
        ],
        [
          10,
          77,
          2
        ],
        [
          12,
          75,
          2
        ],
        [
          14,
          74,
          2
        ],
        [
          16,
          72,
          1
        ],
        [
          18,
          72,
          1
        ],
        [
          20,
          75,
          2
        ],
        [
          22,
          72,
          1
        ],
        [
          24,
          68,
          4
        ],
        [
          28,
          70,
          4
        ],
        [
          32,
          70,
          1
        ],
        [
          34,
          70,
          1
        ],
        [
          36,
          74,
          2
        ],
        [
          38,
          70,
          1
        ],
        [
          40,
          77,
          2
        ],
        [
          42,
          75,
          2
        ],
        [
          44,
          74,
          2
        ],
        [
          46,
          70,
          2
        ],
        [
          48,
          71,
          4
        ],
        [
          52,
          74,
          4
        ],
        [
          56,
          79,
          6
        ],
        [
          62,
          77,
          2
        ]
      ]
    }
  ];
  for (const song of SONGS) song.leadAt = new Map(song.lead.map(([s, m, l]) => [
    s,
    [
      m,
      l
    ]
  ]));
  var BASS_PATTERN = [
    0,
    12,
    0,
    12,
    0,
    12,
    7,
    12
  ];
  var songCount = SONGS.length;
  function layersFor(level2, menu) {
    if (menu) return {
      kick: false,
      snare: false,
      hats: false,
      bass: true,
      pad: true,
      lead: true,
      arp: false
    };
    return {
      kick: level2 > 0.12,
      snare: level2 > 0.38,
      hats: level2 > 0.38,
      bass: true,
      pad: true,
      arp: level2 > 0.62,
      lead: level2 > 0.8
    };
  }
  function createMusic(a) {
    let timer = 0, step2 = 0, nextTime = 0;
    let songIndex = 0, pendingSong = 0;
    let level2 = 0, menu = true;
    let layers = layersFor(0, true);
    const song = () => SONGS[songIndex];
    const stepTime = () => 60 / song().bpm / 4;
    function playStep(s, t2) {
      const sg = song(), n = a.nodes, out = n.musicFilter;
      const bar = Math.floor(s / 16), st = s % 16, spb = stepTime();
      if (layers.kick && st % 4 === 0) kick(a, out, t2, 0.9);
      if (layers.snare && (st === 4 || st === 12)) snare(a, out, t2, 0.6);
      if (layers.hats && st % 2 === 1) hat(a, out, t2, st % 4 === 3 ? 0.7 : 0.35, st === 15);
      if (layers.bass && st % 2 === 0) bass(a, out, t2, sg.bass[bar] + BASS_PATTERN[st / 2], spb * 1.6, layers.kick ? 0.9 : 0.55, 0.6 + level2);
      if (layers.pad && st === 0) pad(a, out, t2, sg.chords[bar], spb * 16, layers.kick ? 0.75 : 1);
      if (layers.lead) {
        const note = sg.leadAt.get(s);
        if (note) lead(a, out, n.delaySend, t2, note[0], spb * note[1], menu ? 0.5 : 0.8, sg.wave);
      }
      if (layers.arp) {
        const c = sg.chords[bar];
        const seq = [
          c[0],
          c[1],
          c[2],
          c[0] + 12,
          c[2],
          c[1] + 12,
          c[0] + 12,
          c[2] + 12
        ];
        pluck(a, out, t2, seq[st % 8] + 12, 0.75, sg.arpWave);
      }
    }
    function schedule() {
      if (!a.ready) return;
      const now = a.ctx.currentTime;
      if (nextTime < now - 0.25 || nextTime > now + 1) nextTime = now + 0.05;
      while (nextTime < now + 0.13) {
        const s = step2 % 64;
        if (s % 16 === 0) {
          if (pendingSong !== songIndex) {
            songIndex = pendingSong;
            step2 = 0;
          }
          layers = layersFor(level2, menu);
        }
        playStep(step2 % 64, nextTime);
        nextTime += stepTime();
        step2++;
      }
    }
    return {
      start() {
        if (timer) return;
        timer = setInterval(schedule, 25);
        schedule();
      },
      stop() {
        clearInterval(timer);
        timer = 0;
      },
      setSong(i) {
        pendingSong = (i % SONGS.length + SONGS.length) % SONGS.length;
      },
      setMenu(v) {
        menu = !!v;
        if (menu) layers = layersFor(0, true);
      },
      // speed in m/s → intensity; the filter follows continuously
      setSpeed(speed) {
        level2 = Math.max(0, Math.min(1, (speed - 25) / 75));
        if (a.ctx) {
          const cutoff = menu ? 1400 : 900 + level2 * 15e3;
          a.nodes.musicFilter.frequency.setTargetAtTime(cutoff, a.ctx.currentTime, 0.3);
        }
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/audio/sfx.js
  function createSfx(a) {
    let loops = null;
    function ensureLoops() {
      if (loops || !a.ctx) return loops;
      const ctx = a.ctx;
      const make = (type, freq, q) => {
        const src = ctx.createBufferSource();
        src.buffer = a.noise;
        src.loop = true;
        const f = ctx.createBiquadFilter();
        f.type = type;
        f.frequency.value = freq;
        f.Q.value = q;
        const g = ctx.createGain();
        g.gain.value = 0;
        src.connect(f).connect(g).connect(a.nodes.sfx);
        src.start();
        return {
          f,
          g
        };
      };
      loops = {
        wind: make("bandpass", 400, 0.7),
        rumble: make("lowpass", 160, 0.7),
        grind: make("bandpass", 2400, 2.5)
      };
      return loops;
    }
    const now = () => a.ctx.currentTime;
    const ok = () => a.ready;
    return {
      // speed m/s, grinding = on a ramp and steering hard. In first person the wind
      // is right at your ears: louder, with a low rumble that grows with speed.
      update(speed, grounded, carve, active, ego = false) {
        if (!a.ctx || !ensureLoops()) return;
        const t2 = now();
        const v = active ? Math.min(1, speed / 105) : 0;
        loops.wind.g.gain.setTargetAtTime(v * (ego ? 0.4 : 0.28), t2, 0.12);
        loops.wind.f.frequency.setTargetAtTime(250 + v * (ego ? 1800 : 1500), t2, 0.15);
        loops.rumble.g.gain.setTargetAtTime(v * v * (ego ? 0.45 : 0.2), t2, 0.2);
        const g = active && grounded ? Math.min(1, speed / 90) * (0.25 + carve * 0.75) : 0;
        loops.grind.g.gain.setTargetAtTime(g * 0.07, t2, 0.05);
        loops.grind.f.frequency.setTargetAtTime(1600 + Math.min(speed, 110) * 26, t2, 0.1);
      },
      silenceLoops() {
        if (!loops) return;
        const t2 = now();
        loops.wind.g.gain.setTargetAtTime(0, t2, 0.03);
        loops.rumble.g.gain.setTargetAtTime(0, t2, 0.03);
        loops.grind.g.gain.setTargetAtTime(0, t2, 0.03);
      },
      land(strength) {
        if (!ok()) return;
        const t2 = now();
        tone(a, a.nodes.sfx, t2, {
          type: "sine",
          from: 140,
          to: 45,
          dur: 0.22,
          vol: 0.35 + strength * 0.4
        });
        noiseBurst(a, a.nodes.sfx, t2, {
          dur: 0.16,
          vol: 0.12 + strength * 0.25,
          type: "lowpass",
          from: 900,
          to: 200
        });
      },
      perfect(combo) {
        if (!ok()) return;
        const t2 = now();
        const base = 79 + Math.min(combo, 12);
        pluck(a, a.nodes.sfx, t2, base, 1.4, "sine", 0.35);
        pluck(a, a.nodes.sfx, t2 + 0.07, base + 7, 1.1, "sine", 0.4);
        if (combo > 1) pluck(a, a.nodes.sfx, t2 + 0.14, base + 12, 1, "triangle", 0.45);
      },
      comboBreak() {
        if (!ok()) return;
        tone(a, a.nodes.sfx, now(), {
          type: "triangle",
          from: 520,
          to: 180,
          dur: 0.3,
          vol: 0.18
        });
      },
      fall() {
        if (!ok()) return;
        tone(a, a.nodes.sfx, now(), {
          type: "sawtooth",
          from: 600,
          to: 90,
          dur: 0.45,
          vol: 0.12
        });
      },
      respawn() {
        if (!ok()) return;
        const t2 = now();
        tone(a, a.nodes.sfx, t2, {
          type: "sine",
          from: 300,
          to: 900,
          dur: 0.18,
          vol: 0.18
        });
      },
      countdown(final) {
        if (!ok()) return;
        tone(a, a.nodes.sfx, now(), {
          type: "square",
          from: final ? 880 : 440,
          dur: final ? 0.35 : 0.12,
          vol: 0.12
        });
      },
      finish() {
        if (!ok()) return;
        const t2 = now();
        [
          72,
          76,
          79,
          84
        ].forEach((m, i) => tone(a, a.nodes.sfx, t2 + i * 0.09, {
          type: "square",
          from: midiToFreq(m),
          dur: 0.3,
          vol: 0.12
        }));
        noiseBurst(a, a.nodes.sfx, t2 + 0.36, {
          dur: 0.6,
          vol: 0.12,
          type: "highpass",
          from: 3e3,
          to: 8e3
        });
      },
      medal(rank) {
        if (!ok()) return;
        const t2 = now();
        const notes = rank >= 3 ? [
          84,
          88,
          91,
          96
        ] : rank === 2 ? [
          79,
          83,
          86
        ] : [
          76,
          79
        ];
        notes.forEach((m, i) => pluck(a, a.nodes.sfx, t2 + i * 0.08, m, 1.3, "triangle", 0.5));
      },
      newBest() {
        if (!ok()) return;
        const t2 = now();
        [
          76,
          81,
          85,
          88,
          93
        ].forEach((m, i) => pluck(a, a.nodes.sfx, t2 + i * 0.06, m, 1.2, "square", 0.25));
      },
      takeoff(speed) {
        if (!ok()) return;
        noiseBurst(a, a.nodes.sfx, now(), {
          dur: 0.25,
          vol: 0.06 + Math.min(speed, 150) / 1500,
          type: "bandpass",
          from: 600,
          to: 2400,
          q: 1.2
        });
      },
      // Coins chime a little higher the more you collect in a row.
      coin(total = 1) {
        if (!ok()) return;
        const t2 = now();
        const m = 88 + total % 5 * 2;
        pluck(a, a.nodes.sfx, t2, m, 0.9, "square", 0.12);
        pluck(a, a.nodes.sfx, t2 + 0.05, m + 7, 0.7, "square", 0.16);
      },
      click() {
        if (!ok()) return;
        tone(a, a.nodes.sfx, now(), {
          type: "square",
          from: 1200,
          to: 900,
          dur: 0.05,
          vol: 0.08
        });
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/core/constants.js
  var DT = 1 / 120;
  var MAX_FRAME = 0.25;
  var GRAVITY = 22;
  var AIR_ACCEL = 90;
  var AIR_CAP = 18;
  var FACE_CAP = 4;
  var FACE_SLOPE = 1.25;
  var SECTION = 6;
  var START_SPEED = 32;
  var TIME_LIMIT = 180;
  var FOOT = 0.06;
  var BUMPS = 4;
  var RIDGE_DESCENT = 0.25;
  var KICK_LENGTH = 48;
  var KICK_RISE = 0.22;
  var FLOW_EXIT = 180;
  var TURN_RATE = 1.75;
  var YAW_GAIN = 3;
  var YAW_LEAD = 0.3;
  var SPEED_CAP = 100;
  var CAP_DRAG = 2;
  var PHYSICS_VERSION = 6;

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/core/hall.js
  var HALL = {
    wallOut: 3,
    wallTop: 16,
    wallBelow: 30,
    panel: 30,
    window: 10,
    pieces: 3,
    beamEvery: 2,
    beamAfterLanding: 60,
    start: 24,
    endGap: 40,
    minLength: 140
  };
  function hallPanels(r) {
    const out = {
      o: r.width / 2 + HALL.wallOut,
      drop: r.width / 2 * FACE_SLOPE + HALL.wallBelow,
      panels: []
    };
    if (r.length < HALL.minLength) return out;
    const end = r.length - HALL.endGap;
    for (let s = HALL.start; s + HALL.panel <= end; s += HALL.panel + HALL.window) out.panels.push(s);
    return out;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/core/course.js
  var AIR = -1;
  var START = -2;
  var GOAL = -3;
  var CELL = 24;
  function ridgeDrop(r, s) {
    const L = r.length, k = r.descent;
    if (r.profile === "flow") {
      const lip2 = Math.max(0, L - FLOW_EXIT);
      if (s <= lip2) return -k * s;
      const t2 = clamp((s - lip2) / FLOW_EXIT, 0, 1);
      return -k * lip2 + FLOW_EXIT * (-k * t2 + 0.4 * (t2 * t2 * t2 - 0.5 * t2 * t2 * t2 * t2));
    }
    const lip = Math.max(0, L - KICK_LENGTH);
    return -k * Math.min(s, lip) + KICK_RISE * Math.max(0, s - lip);
  }
  function arcPoint(r, s) {
    const k = r.turn / r.length;
    const h = r.heading + k * s;
    if (Math.abs(k) < 1e-9) {
      return {
        x: r.x + Math.sin(r.heading) * s,
        z: r.z + Math.cos(r.heading) * s,
        h
      };
    }
    return {
      x: r.x + (Math.cos(r.heading) - Math.cos(h)) / k,
      z: r.z + (Math.sin(h) - Math.sin(r.heading)) / k,
      h
    };
  }
  function rampPoint(r, s, offset = 0) {
    s = clamp(s, 0, r.length);
    const p = arcPoint(r, s);
    const right = rightOf(p.h);
    const shift = r.shift * smoothstep(s / r.length) + offset;
    return {
      x: p.x + right.x * shift,
      y: r.y + ridgeDrop(r, s) - Math.abs(offset) * FACE_SLOPE,
      z: p.z + right.z * shift,
      h: p.h,
      s
    };
  }
  function rampNearest(r, x, z, hint = -1) {
    const path = r.path;
    let lo = 0, hi = path.length - 1;
    if (hint >= 0) {
      const i = Math.round(hint / r.pathStep);
      lo = Math.max(0, i - 12);
      hi = Math.min(path.length - 1, i + 12);
    }
    let best = Infinity, at = lo;
    for (let i = lo; i <= hi; i++) {
      const d = (path[i].x - x) ** 2 + (path[i].z - z) ** 2;
      if (d < best) {
        best = d;
        at = i;
      }
    }
    if (hint >= 0 && (at === lo && lo > 0 || at === hi && hi < path.length - 1)) return rampNearest(r, x, z, -1);
    let s = path[at].s;
    for (const j of [
      at - 1,
      at
    ]) {
      if (j < 0 || j + 1 >= path.length) continue;
      const a = path[j], b = path[j + 1];
      const dx = b.x - a.x, dz = b.z - a.z, len2 = dx * dx + dz * dz;
      const t2 = clamp(((x - a.x) * dx + (z - a.z) * dz) / len2, 0, 1);
      const px = a.x + dx * t2, pz = a.z + dz * t2;
      const d = (px - x) ** 2 + (pz - z) ** 2;
      if (d <= best + 1e-9) {
        best = d;
        s = a.s + (b.s - a.s) * t2;
      }
    }
    return s;
  }
  function rampLateral(r, s, x, z) {
    const c = rampPoint(r, s, 0);
    const right = rightOf(c.h);
    return (x - c.x) * right.x + (z - c.z) * right.z;
  }
  function makeSurface(a, b, c, index, side) {
    const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
    const vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
    const ny = uz * vx - ux * vz;
    const slope = -(uy * vz - uz * vy) / ny;
    const grade = -(ux * vy - uy * vx) / ny;
    const len = Math.hypot(slope, 1, grade);
    return {
      ax: a.x,
      ay: a.y,
      az: a.z,
      slope,
      grade,
      nx: -slope / len,
      ny: 1 / len,
      nz: -grade / len,
      v: [
        a,
        b,
        c
      ],
      index,
      side,
      minX: Math.min(a.x, b.x, c.x),
      maxX: Math.max(a.x, b.x, c.x),
      minZ: Math.min(a.z, b.z, c.z),
      maxZ: Math.max(a.z, b.z, c.z),
      mark: 0
    };
  }
  var surfaceHeight = (p, x, z) => p.ay + p.slope * (x - p.ax) + p.grade * (z - p.az);
  function surfaceContains(p, x, z) {
    const [a, b, c] = p.v;
    const c1 = (b.x - a.x) * (z - a.z) - (b.z - a.z) * (x - a.x);
    const c2 = (c.x - b.x) * (z - b.z) - (c.z - b.z) * (x - b.x);
    const c3 = (a.x - c.x) * (z - c.z) - (a.z - c.z) * (x - c.x);
    const e = 1e-4;
    return c1 >= -e && c2 >= -e && c3 >= -e || c1 <= e && c2 <= e && c3 <= e;
  }
  function addToGrid(course, p) {
    const x0 = Math.floor(p.minX / CELL), x1 = Math.floor(p.maxX / CELL);
    const z0 = Math.floor(p.minZ / CELL), z1 = Math.floor(p.maxZ / CELL);
    for (let ix = x0; ix <= x1; ix++) {
      for (let iz = z0; iz <= z1; iz++) {
        const key = (ix + 5e4) * 1e5 + (iz + 5e4);
        let list = course.grid.get(key);
        if (!list) course.grid.set(key, list = []);
        list.push(p);
      }
    }
    course.surfaces.push(p);
    const b = course.bounds;
    b.minX = Math.min(b.minX, p.minX);
    b.maxX = Math.max(b.maxX, p.maxX);
    b.minZ = Math.min(b.minZ, p.minZ);
    b.maxZ = Math.max(b.maxZ, p.maxZ);
    b.minY = Math.min(b.minY, p.v[0].y, p.v[1].y, p.v[2].y);
  }
  var queryStamp = 1;
  function querySurfaces(course, x0, z0, x1, z1, out) {
    out.length = 0;
    const stamp = ++queryStamp;
    const ax = Math.floor((Math.min(x0, x1) - 0.5) / CELL), bx = Math.floor((Math.max(x0, x1) + 0.5) / CELL);
    const az = Math.floor((Math.min(z0, z1) - 0.5) / CELL), bz = Math.floor((Math.max(z0, z1) + 0.5) / CELL);
    for (let ix = ax; ix <= bx; ix++) {
      for (let iz = az; iz <= bz; iz++) {
        const list = course.grid.get((ix + 5e4) * 1e5 + (iz + 5e4));
        if (!list) continue;
        for (const p of list) {
          if (p.mark === stamp) continue;
          p.mark = stamp;
          out.push(p);
        }
      }
    }
    return out;
  }
  function addWall(course, a, b, bot0, top0, bot1, top1, index) {
    const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz);
    if (len < 1e-6) return;
    const w = {
      ax: a.x,
      az: a.z,
      bx: b.x,
      bz: b.z,
      bot0,
      top0,
      bot1,
      top1,
      index,
      nx: -dz / len,
      nz: dx / len,
      minX: Math.min(a.x, b.x),
      maxX: Math.max(a.x, b.x),
      minZ: Math.min(a.z, b.z),
      maxZ: Math.max(a.z, b.z),
      mark: 0
    };
    const x0 = Math.floor(w.minX / CELL), x1 = Math.floor(w.maxX / CELL);
    const z0 = Math.floor(w.minZ / CELL), z1 = Math.floor(w.maxZ / CELL);
    for (let ix = x0; ix <= x1; ix++) {
      for (let iz = z0; iz <= z1; iz++) {
        const key = (ix + 5e4) * 1e5 + (iz + 5e4);
        let list = course.wallGrid.get(key);
        if (!list) course.wallGrid.set(key, list = []);
        list.push(w);
      }
    }
    course.walls.push(w);
  }
  function queryWalls(course, x0, z0, x1, z1, out) {
    out.length = 0;
    if (!course.wallGrid) return out;
    const stamp = ++queryStamp;
    const ax = Math.floor((Math.min(x0, x1) - 0.5) / CELL), bx = Math.floor((Math.max(x0, x1) + 0.5) / CELL);
    const az = Math.floor((Math.min(z0, z1) - 0.5) / CELL), bz = Math.floor((Math.max(z0, z1) + 0.5) / CELL);
    for (let ix = ax; ix <= bx; ix++) {
      for (let iz = az; iz <= bz; iz++) {
        const list = course.wallGrid.get((ix + 5e4) * 1e5 + (iz + 5e4));
        if (!list) continue;
        for (const w of list) {
          if (w.mark === stamp) continue;
          w.mark = stamp;
          out.push(w);
        }
      }
    }
    return out;
  }
  function addRampWalls(course, r) {
    const half = r.width / 2, depth = 7;
    for (const s of [
      0,
      r.length
    ]) {
      const c = rampPoint(r, s, 0), L = rampPoint(r, s, -half), R = rampPoint(r, s, half);
      addWall(course, L, c, L.y - depth, L.y, L.y - depth, c.y, r.index);
      addWall(course, c, R, R.y - depth, c.y, R.y - depth, R.y, r.index);
    }
    const { o, drop, panels } = hallPanels(r);
    const len = HALL.panel / HALL.pieces;
    for (const s of panels) {
      for (const side of [
        -1,
        1
      ]) {
        for (let k = 0; k < HALL.pieces; k++) {
          const s0 = s + k * len, s1 = s0 + len;
          const y0 = rampPoint(r, s0, 0).y, y1 = rampPoint(r, s1, 0).y;
          addWall(course, rampPoint(r, s0, side * o), rampPoint(r, s1, side * o), y0 - drop, y0 + HALL.wallTop, y1 - drop, y1 + HALL.wallTop, r.index);
        }
      }
    }
  }
  function addPlatform(course, origin, h, width, length, y, index) {
    const f = forwardOf(h), r = rightOf(h);
    const corner = (side, along) => ({
      x: origin.x + r.x * side * width / 2 + f.x * along,
      y,
      z: origin.z + r.z * side * width / 2 + f.z * along
    });
    const a = corner(-1, 0), b = corner(1, 0), c = corner(1, length), d = corner(-1, length);
    addToGrid(course, makeSurface(a, b, c, index, 0));
    addToGrid(course, makeSurface(a, c, d, index, 0));
    return {
      x: origin.x,
      z: origin.z,
      y,
      heading: h,
      width,
      length,
      corners: [
        a,
        b,
        c,
        d
      ]
    };
  }
  function buildRamp(course, spec, entry) {
    const index = course.ramps.length;
    const r = {
      index,
      x: entry.x,
      z: entry.z,
      y: entry.y,
      heading: entry.heading,
      turn: deg(spec.turn || 0),
      length: spec.length,
      width: spec.width,
      shift: spec.shift || 0,
      profile: spec.profile || "kick",
      descent: spec.descent ?? RIDGE_DESCENT,
      line: spec.line ?? 12,
      path: [],
      sections: []
    };
    r.pathStep = 2;
    const steps = Math.ceil(r.length / r.pathStep);
    r.pathStep = r.length / steps;
    for (let i = 0; i <= steps; i++) {
      const p = rampPoint(r, i * r.pathStep, 0);
      r.path.push({
        s: p.s,
        x: p.x,
        z: p.z,
        y: p.y
      });
    }
    const n = Math.ceil(r.length / SECTION);
    const half = r.width / 2;
    let minY = Infinity;
    for (let i = 0; i < n; i++) {
      const s0 = r.length * i / n, s1 = r.length * (i + 1) / n;
      const c0 = rampPoint(r, s0, 0), c1 = rampPoint(r, s1, 0);
      const sec = {
        s0,
        s1,
        c0,
        c1,
        edges: {}
      };
      for (const side of [
        -1,
        1
      ]) {
        const e0 = rampPoint(r, s0, side * half), e1 = rampPoint(r, s1, side * half);
        sec.edges[side] = [
          e0,
          e1
        ];
        addToGrid(course, makeSurface(c0, e0, e1, index, side));
        addToGrid(course, makeSurface(c0, e1, c1, index, side));
        minY = Math.min(minY, e0.y, e1.y);
      }
      r.sections.push(sec);
    }
    r.minY = minY;
    if (course.solidWalls) addRampWalls(course, r);
    const end = rampPoint(r, r.length, 0);
    r.exit = {
      x: end.x,
      y: end.y,
      z: end.z,
      heading: end.h
    };
    course.ramps.push(r);
    return r;
  }
  function chainEntry(exit, spec) {
    const f = forwardOf(exit.heading), r = rightOf(exit.heading);
    const gap = spec.gap ?? 70, side = spec.side ?? 0;
    return {
      x: exit.x + f.x * gap + r.x * side,
      z: exit.z + f.z * gap + r.z * side,
      y: exit.y - (spec.drop ?? 45),
      heading: exit.heading + deg(spec.yaw || 0)
    };
  }
  function appendRamp(course, spec) {
    const prev = course.ramps[course.ramps.length - 1];
    const entry = prev ? chainEntry(prev.exit, spec) : {
      x: course.origin.x,
      z: course.origin.z,
      y: course.origin.y,
      heading: course.origin.heading
    };
    return buildRamp(course, spec, entry);
  }
  function setGoal(course, spec = {}) {
    const last = course.ramps[course.ramps.length - 1];
    const e = chainEntry(last.exit, {
      gap: 45,
      side: 12,
      drop: 32,
      ...spec
    });
    course.goal = addPlatform(course, e, e.heading, spec.width ?? 100, spec.length ?? 200, e.y, GOAL);
    return course.goal;
  }
  function createCourse(spec) {
    const course = {
      id: spec.id,
      spec,
      seamHold: spec.seamHold !== false,
      solidWalls: spec.solidWalls !== false,
      finishArch: spec.finishArch !== false,
      speedCap: spec.speedCap !== false,
      csSteer: spec.csSteer !== false,
      origin: {
        x: spec.x ?? 0,
        z: spec.z ?? 0,
        y: spec.y ?? 400,
        heading: deg(spec.heading || 0)
      },
      ramps: [],
      surfaces: [],
      grid: /* @__PURE__ */ new Map(),
      walls: [],
      wallGrid: /* @__PURE__ */ new Map(),
      bounds: {
        minX: Infinity,
        maxX: -Infinity,
        minZ: Infinity,
        maxZ: -Infinity,
        minY: Infinity
      },
      goal: null,
      start: null
    };
    const st = {
      back: 77,
      front: 18,
      side: 12,
      rise: 25,
      width: 44,
      spawnBack: 65,
      ...spec.start || {}
    };
    const h = course.origin.heading, f = forwardOf(h), r = rightOf(h);
    const sx = course.origin.x + r.x * st.side, sz = course.origin.z + r.z * st.side;
    const startY = course.origin.y + st.rise;
    course.start = addPlatform(course, {
      x: sx - f.x * st.back,
      z: sz - f.z * st.back
    }, h, st.width, st.back - st.front, startY, START);
    course.start.spawn = {
      x: sx - f.x * st.spawnBack,
      y: startY,
      z: sz - f.z * st.spawnBack,
      heading: h
    };
    for (const rs of spec.ramps || []) appendRamp(course, rs);
    if (spec.goal !== null && course.ramps.length) setGoal(course, spec.goal || {});
    return course;
  }
  function removeLastRamp(course) {
    const r = course.ramps.pop();
    if (!r) return;
    course.surfaces = course.surfaces.filter((p) => p.index !== r.index);
    for (const [key, list] of course.grid) {
      const kept = list.filter((p) => p.index !== r.index);
      if (kept.length) course.grid.set(key, kept);
      else course.grid.delete(key);
    }
    course.walls = course.walls.filter((w) => w.index !== r.index);
    for (const [key, list] of course.wallGrid) {
      const kept = list.filter((w) => w.index !== r.index);
      if (kept.length) course.wallGrid.set(key, kept);
      else course.wallGrid.delete(key);
    }
  }
  function routeLength(course) {
    return course.ramps.reduce((n, r) => n + r.length, 0);
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/render/meshes.js
  var STRIDE = 12;
  function createMeshBuilder() {
    const data = [];
    const builder = {
      data,
      get count() {
        return data.length / STRIDE;
      },
      // Triangle with a flat normal. c = colour per vertex or one colour.
      tri(a, b, c, color, emissive = 0, uv = null) {
        const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
        const vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const len = Math.hypot(nx, ny, nz) || 1;
        nx /= len;
        ny /= len;
        nz /= len;
        const cols = Array.isArray(color[0]) ? color : [
          color,
          color,
          color
        ];
        const uvs = uv || [
          [
            0,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            0
          ]
        ];
        [
          a,
          b,
          c
        ].forEach((p, i) => {
          data.push(p.x, p.y, p.z, nx, ny, nz, cols[i][0], cols[i][1], cols[i][2], emissive, uvs[i][0], uvs[i][1]);
        });
      },
      quad(a, b, c, d, color, emissive = 0, uv = null) {
        const cols = Array.isArray(color[0]) ? color : [
          color,
          color,
          color,
          color
        ];
        const uvs = uv || [
          [
            0,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            0
          ],
          [
            0,
            0
          ]
        ];
        builder.tri(a, b, c, [
          cols[0],
          cols[1],
          cols[2]
        ], emissive, [
          uvs[0],
          uvs[1],
          uvs[2]
        ]);
        builder.tri(a, c, d, [
          cols[0],
          cols[2],
          cols[3]
        ], emissive, [
          uvs[0],
          uvs[2],
          uvs[3]
        ]);
      },
      // Axis-aligned box in a local frame (origin, right, up, forward vectors as {x,y,z}).
      box(o, R, U, F, w, h, l, color, emissive = 0) {
        const p = (x, y, z) => ({
          x: o.x + R.x * x + U.x * y + F.x * z,
          y: o.y + R.y * x + U.y * y + F.y * z,
          z: o.z + R.z * x + U.z * y + F.z * z
        });
        const x0 = -w / 2, x1 = w / 2, y0 = 0, y1 = h, z0 = 0, z1 = l;
        builder.quad(p(x0, y1, z0), p(x0, y1, z1), p(x1, y1, z1), p(x1, y1, z0), color, emissive);
        builder.quad(p(x0, y0, z0), p(x1, y0, z0), p(x1, y0, z1), p(x0, y0, z1), color, emissive);
        builder.quad(p(x0, y0, z0), p(x0, y1, z0), p(x1, y1, z0), p(x1, y0, z0), color, emissive);
        builder.quad(p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1), color, emissive);
        builder.quad(p(x0, y0, z0), p(x0, y0, z1), p(x0, y1, z1), p(x0, y1, z0), color, emissive);
        builder.quad(p(x1, y0, z0), p(x1, y1, z0), p(x1, y1, z1), p(x1, y0, z1), color, emissive);
      }
    };
    return builder;
  }
  var mix = (a, b, t2) => [
    a[0] + (b[0] - a[0]) * t2,
    a[1] + (b[1] - a[1]) * t2,
    a[2] + (b[2] - a[2]) * t2
  ];
  var lift = (p, dy) => ({
    x: p.x,
    y: p.y + dy,
    z: p.z
  });
  var STRIPES = [
    [
      3.2,
      4.2,
      "edge",
      0.55
    ],
    [
      5.4,
      6,
      "light",
      0.25
    ]
  ];
  function buildRamp2(mb, r, pal) {
    const face = pal.faces[r.index % pal.faces.length];
    const dark = mix(face, pal.faceDark, 0.75);
    const half = r.width / 2;
    const n = r.sections.length;
    const depth = 7;
    for (let i = 0; i < n; i++) {
      const sec = r.sections[i];
      const { c0, c1, s0, s1 } = sec;
      for (const side of [
        -1,
        1
      ]) {
        const [e0, e1] = sec.edges[side];
        const ridgeCol = side < 0 ? mix(face, pal.faceDark, 0.15) : face;
        const uvC0 = [
          s0,
          0
        ], uvC1 = [
          s1,
          0
        ], uvE0 = [
          s0,
          half
        ], uvE1 = [
          s1,
          half
        ];
        mb.tri(c0, e0, e1, [
          ridgeCol,
          dark,
          dark
        ], 0, [
          uvC0,
          uvE0,
          uvE1
        ]);
        mb.tri(c0, e1, c1, [
          ridgeCol,
          dark,
          ridgeCol
        ], 0, [
          uvC0,
          uvE1,
          uvC1
        ]);
        const in0 = rampPoint(r, s0, side * (half - 0.6)), in1 = rampPoint(r, s1, side * (half - 0.6));
        mb.quad(lift(in0, 0.05), lift(e0, 0.05), lift(e1, 0.05), lift(in1, 0.05), pal.edge, 1);
        for (const [from, to, col, em] of STRIPES) {
          const a02 = rampPoint(r, s0, side * (half - from)), a12 = rampPoint(r, s1, side * (half - from));
          const b03 = rampPoint(r, s0, side * (half - to)), b13 = rampPoint(r, s1, side * (half - to));
          mb.quad(lift(a02, 0.04), lift(b03, 0.04), lift(b13, 0.04), lift(a12, 0.04), col === "edge" ? pal.edge : mix(face, pal.ridge, 0.6), em);
        }
        const b02 = lift(e0, -depth), b12 = lift(e1, -depth);
        mb.quad(e0, b02, b12, e1, pal.under, 0);
      }
      const [l0, l1] = sec.edges[-1], [r0, r1] = sec.edges[1];
      mb.quad(lift(l0, -depth), lift(r0, -depth), lift(r1, -depth), lift(l1, -depth), pal.under, 0);
      const a0 = rampPoint(r, s0, -0.5), a1 = rampPoint(r, s1, -0.5), b0 = rampPoint(r, s0, 0.5), b1 = rampPoint(r, s1, 0.5);
      mb.quad(lift(a0, 0.06), lift(c0, 0.09), lift(c1, 0.09), lift(a1, 0.06), pal.ridge, 1);
      mb.quad(lift(c0, 0.09), lift(b0, 0.06), lift(b1, 0.06), lift(c1, 0.09), pal.ridge, 1);
    }
    for (const s of [
      0,
      r.length
    ]) {
      const c = rampPoint(r, s, 0), L = rampPoint(r, s, -half), R = rampPoint(r, s, half);
      mb.tri(c, L, lift(L, -depth), pal.under);
      mb.tri(c, lift(L, -depth), lift(R, -depth), pal.under);
      mb.tri(c, lift(R, -depth), R, pal.under);
    }
    const lipL = rampPoint(r, r.length - 0.8, -half), lipR = rampPoint(r, r.length - 0.8, half);
    const endL = rampPoint(r, r.length, -half), endR = rampPoint(r, r.length, half);
    const endC = rampPoint(r, r.length, 0), lipC = rampPoint(r, r.length - 0.8, 0);
    mb.quad(lift(lipL, 0.07), lift(endL, 0.07), lift(endC, 0.1), lift(lipC, 0.1), pal.edge, 1);
    mb.quad(lift(lipC, 0.1), lift(endC, 0.1), lift(endR, 0.07), lift(lipR, 0.07), pal.edge, 1);
    const line = r.line;
    for (let s = 30; s < r.length - 30; s += 36) {
      const tip = rampPoint(r, s + 3, line), l = rampPoint(r, s, line - 1.6), rr = rampPoint(r, s, line + 1.6);
      const mid = rampPoint(r, s + 1.2, line);
      mb.quad(lift(l, 0.08), lift(mid, 0.08), lift(tip, 0.08), lift(l, 0.08), pal.ridge, 0.7);
      mb.quad(lift(mid, 0.08), lift(rr, 0.08), lift(rr, 0.08), lift(tip, 0.08), pal.ridge, 0.7);
    }
  }
  function hallLayout(r, course = null) {
    const land = course && course.botProfile && course.botProfile.landings && course.botProfile.landings[r.index];
    const beamFrom = land && Number.isFinite(land.along) ? land.along + HALL.beamAfterLanding : Infinity;
    const out = {
      ...hallPanels(r),
      beams: []
    };
    const end = r.length - HALL.endGap;
    out.panels.forEach((s, n) => {
      const sb = s + HALL.panel + HALL.window / 2;
      if (n % HALL.beamEvery === 0 && s + HALL.panel + HALL.window <= end && sb >= beamFrom) out.beams.push(sb);
    });
    return out;
  }
  function buildHall(mb, r, pal, course) {
    const L = hallLayout(r, course);
    if (!L.panels.length) return;
    const face = pal.faces[r.index % pal.faces.length];
    const wallCol = mix(pal.under, face, 0.22);
    const beamCol = mix(pal.under, face, 0.12);
    const light = mix(face, pal.ridge, 0.55);
    const { o, drop } = L;
    const ridgeY = (s) => rampPoint(r, s, 0).y;
    const at = (s, side, dy, extra = 0) => {
      const p = rampPoint(r, s, side * (o + extra));
      return {
        x: p.x,
        y: ridgeY(s) + dy,
        z: p.z
      };
    };
    for (const s of L.panels) {
      for (const side of [
        -1,
        1
      ]) {
        const steps = HALL.pieces, len = HALL.panel / steps;
        for (let k = 0; k < steps; k++) {
          const s0 = s + k * len, s1 = s0 + len;
          const top0 = at(s0, side, HALL.wallTop), top1 = at(s1, side, HALL.wallTop);
          const bot0 = at(s0, side, -drop), bot1 = at(s1, side, -drop);
          const back0 = at(s0, side, HALL.wallTop, 2.5), back1 = at(s1, side, HALL.wallTop, 2.5);
          mb.quad(bot0, top0, top1, bot1, wallCol, 0);
          mb.quad(top0, back0, back1, top1, wallCol, 0);
          for (const [y0, y1, col, em] of [
            [
              HALL.wallTop - 1.2,
              HALL.wallTop,
              pal.edge,
              1
            ],
            [
              -6,
              -4.6,
              pal.edge,
              0.7
            ],
            [
              -11,
              -10.2,
              light,
              0.45
            ]
          ]) {
            mb.quad(at(s0, side, y0, -0.15), at(s0, side, y1, -0.15), at(s1, side, y1, -0.15), at(s1, side, y0, -0.15), col, em);
          }
        }
        for (const sp of [
          s,
          s + HALL.panel
        ]) {
          mb.quad(at(sp - 0.6, side, -drop, -0.2), at(sp - 0.6, side, HALL.wallTop, -0.2), at(sp + 0.6, side, HALL.wallTop, -0.2), at(sp + 0.6, side, -drop, -0.2), pal.edge, 0.6);
        }
      }
    }
    for (const sb of L.beams) {
      const left = at(sb, -1, 0), right = at(sb, 1, 0);
      const f = forwardOf(rampPoint(r, sb, 0).h);
      const F = {
        x: f.x,
        y: 0,
        z: f.z
      };
      const dx = right.x - left.x, dz = right.z - left.z, w = Math.hypot(dx, dz);
      const Rv = {
        x: dx / w,
        y: 0,
        z: dz / w
      }, U = {
        x: 0,
        y: 1,
        z: 0
      };
      const mid = {
        x: (left.x + right.x) / 2 - F.x * 2,
        y: ridgeY(sb) + HALL.wallTop - 3,
        z: (left.z + right.z) / 2 - F.z * 2
      };
      mb.box(mid, Rv, U, F, w, 3, 4, beamCol, 0);
      const g0 = {
        x: mid.x - Rv.x * w / 2,
        y: mid.y - 0.05,
        z: mid.z - Rv.z * w / 2
      };
      const g1 = {
        x: mid.x + Rv.x * w / 2,
        y: mid.y - 0.05,
        z: mid.z + Rv.z * w / 2
      };
      mb.quad(g0, g1, {
        x: g1.x + F.x * 4,
        y: g1.y,
        z: g1.z + F.z * 4
      }, {
        x: g0.x + F.x * 4,
        y: g0.y,
        z: g0.z + F.z * 4
      }, pal.edge, 0.9);
    }
  }
  function buildTowers(mb, r, pal) {
    const rng = createRng(1009 + r.index * 7919);
    const face = pal.faces[(r.index + 1) % pal.faces.length];
    const body = mix(pal.under, face, 0.15);
    const count = rng.int(1, 2);
    for (let i = 0; i < count; i++) {
      const s = rng.range(0, r.length);
      const side = rng.sign();
      const c = rampPoint(r, s, side * (r.width / 2 + rng.range(140, 320)));
      const f = forwardOf(rng.range(0, Math.PI * 2));
      const F = {
        x: f.x,
        y: 0,
        z: f.z
      }, R = {
        x: f.z,
        y: 0,
        z: -f.x
      }, U = {
        x: 0,
        y: 1,
        z: 0
      };
      const w = rng.range(14, 26), top = rampPoint(r, s, 0).y + rng.range(10, 70), bottom = top - 420;
      mb.box({
        x: c.x,
        y: bottom,
        z: c.z
      }, R, U, F, w, top - bottom, w, body, 0);
      for (const y of [
        top - 2,
        top - 14,
        top - 26
      ]) {
        mb.box({
          x: c.x,
          y,
          z: c.z
        }, R, U, {
          x: F.x,
          y: 0,
          z: F.z
        }, w + 0.6, y === top - 2 ? 2 : 0.9, w + 0.6, pal.edge, y === top - 2 ? 1 : 0.6);
      }
    }
  }
  function buildPlatform(mb, p, pal, isGoal) {
    const R = rightOf(p.heading), F = forwardOf(p.heading), U = {
      x: 0,
      y: 1,
      z: 0
    };
    const R3 = {
      x: R.x,
      y: 0,
      z: R.z
    }, F3 = {
      x: F.x,
      y: 0,
      z: F.z
    };
    const o = {
      x: p.x,
      y: p.y - 6,
      z: p.z
    };
    mb.box(o, R3, U, F3, p.width, 6, p.length, isGoal ? mix(pal.goal, pal.faceDark, 0.55) : pal.start, 0);
    const at = (x, z, y = 0.05) => ({
      x: p.x + R.x * x + F.x * z,
      y: p.y + y,
      z: p.z + R.z * x + F.z * z
    });
    const w = p.width / 2;
    mb.quad(at(-w, 0), at(-w + 0.8, 0), at(-w + 0.8, p.length), at(-w, p.length), isGoal ? pal.goal : pal.edge, 1);
    mb.quad(at(w - 0.8, 0), at(w, 0), at(w, p.length), at(w - 0.8, p.length), isGoal ? pal.goal : pal.edge, 1);
    if (isGoal) {
      const cells = 12, cw = p.width / cells;
      for (let row = 0; row < 2; row++) {
        for (let i = 0; i < cells; i++) {
          const col = (i + row) % 2 ? [
            0.08,
            0.04,
            0.12
          ] : [
            1,
            1,
            1
          ];
          mb.quad(at(-w + i * cw, 6 + row * cw, 0.06), at(-w + (i + 1) * cw, 6 + row * cw, 0.06), at(-w + (i + 1) * cw, 6 + (row + 1) * cw, 0.06), at(-w + i * cw, 6 + (row + 1) * cw, 0.06), col, row ? 0 : 0.2);
        }
      }
      const archAt = {
        x: p.x + F.x * 8,
        y: p.y,
        z: p.z + F.z * 8
      };
      const H = 34;
      mb.box({
        x: archAt.x - R.x * (w + 2),
        y: archAt.y,
        z: archAt.z - R.z * (w + 2)
      }, R3, U, F3, 3, H, 3, pal.goal, 1);
      mb.box({
        x: archAt.x + R.x * (w + 2),
        y: archAt.y,
        z: archAt.z + R.z * (w + 2)
      }, R3, U, F3, 3, H, 3, pal.goal, 1);
      mb.box({
        x: archAt.x,
        y: archAt.y + H,
        z: archAt.z
      }, R3, U, F3, p.width + 7, 3, 3, pal.goal, 1);
    } else {
      for (let z = 4; z < p.length - 2; z += 9) mb.quad(at(-0.4, z), at(0.4, z), at(0.4, z + 3), at(-0.4, z + 3), pal.edge, 0.35);
    }
  }
  function buildCourseMesh(course, pal, fromRamp = 0, toRamp = course.ramps.length, withPlatforms = true) {
    const mb = createMeshBuilder();
    for (let i = fromRamp; i < toRamp; i++) {
      buildRamp2(mb, course.ramps[i], pal);
      buildHall(mb, course.ramps[i], pal, course);
      buildTowers(mb, course.ramps[i], pal);
    }
    if (withPlatforms) {
      if (course.start) buildPlatform(mb, course.start, pal, false);
      if (course.goal) buildPlatform(mb, course.goal, pal, true);
    }
    return new Float32Array(mb.data);
  }
  function buildRiderMesh(skin) {
    const mb = createMeshBuilder();
    const R = {
      x: 1,
      y: 0,
      z: 0
    }, U = {
      x: 0,
      y: 1,
      z: 0
    }, F = {
      x: 0,
      y: 0,
      z: 1
    };
    const board2 = skin.board, glow = skin.glow, suit2 = skin.suit, skinTone = skin.skin;
    mb.box({
      x: 0,
      y: 0.08,
      z: -1.25
    }, R, U, F, 0.95, 0.14, 2.3, board2, 0);
    mb.box({
      x: 0,
      y: 0.14,
      z: 1
    }, R, {
      x: 0,
      y: 0.6,
      z: 0.8
    }, F, 0.85, 0.12, 0.5, board2, 0);
    mb.box({
      x: 0,
      y: 0.22,
      z: -1.1
    }, R, U, F, 0.18, 0.02, 2, glow, 1);
    mb.box({
      x: -0.5,
      y: 0.1,
      z: -1.2
    }, R, U, F, 0.07, 0.1, 2.25, glow, 1);
    mb.box({
      x: 0.5,
      y: 0.1,
      z: -1.2
    }, R, U, F, 0.07, 0.1, 2.25, glow, 1);
    mb.box({
      x: 0,
      y: 0,
      z: -1.15
    }, R, U, F, 0.75, 0.06, 2.1, glow, 0.8);
    mb.box({
      x: 0,
      y: 0.22,
      z: -0.55
    }, R, U, F, 0.3, 0.75, 0.28, suit2, 0);
    mb.box({
      x: 0,
      y: 0.22,
      z: 0.35
    }, R, U, F, 0.3, 0.75, 0.28, suit2, 0);
    mb.box({
      x: 0,
      y: 0.92,
      z: -0.4
    }, R, U, F, 0.5, 0.8, 0.85, suit2, 0);
    mb.box({
      x: 0,
      y: 1.42,
      z: -0.95
    }, R, {
      x: 0,
      y: 0.3,
      z: -0.95
    }, F, 0.2, 0.75, 0.2, suit2, 0);
    mb.box({
      x: 0,
      y: 1.42,
      z: 0.55
    }, R, {
      x: 0,
      y: 0.3,
      z: 0.95
    }, F, 0.2, 0.75, 0.2, suit2, 0);
    mb.box({
      x: 0,
      y: 1.72,
      z: -0.2
    }, R, U, F, 0.42, 0.44, 0.42, skinTone, 0);
    mb.box({
      x: 0.23,
      y: 1.82,
      z: -0.2
    }, R, U, F, 0.06, 0.12, 0.36, glow, 1);
    return new Float32Array(mb.data);
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/render/mat.js
  function perspective(out, fovY, aspect, near, far) {
    const f = 1 / Math.tan(fovY / 2), nf = 1 / (near - far);
    out.fill(0);
    out[0] = f / aspect;
    out[5] = f;
    out[10] = (far + near) * nf;
    out[11] = -1;
    out[14] = 2 * far * near * nf;
    return out;
  }
  function lookAt(out, eye, target, up = [
    0,
    1,
    0
  ]) {
    let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
    let len = Math.hypot(zx, zy, zz) || 1;
    zx /= len;
    zy /= len;
    zz /= len;
    let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
    len = Math.hypot(xx, xy, xz) || 1;
    xx /= len;
    xy /= len;
    xz /= len;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    out[0] = xx;
    out[1] = yx;
    out[2] = zx;
    out[3] = 0;
    out[4] = xy;
    out[5] = yy;
    out[6] = zy;
    out[7] = 0;
    out[8] = xz;
    out[9] = yz;
    out[10] = zz;
    out[11] = 0;
    out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
    out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
    out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
    out[15] = 1;
    return out;
  }
  function multiply(out, a, b) {
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }
  function basis(out, right, up, fwd, pos, scale = 1) {
    out[0] = right[0] * scale;
    out[1] = right[1] * scale;
    out[2] = right[2] * scale;
    out[3] = 0;
    out[4] = up[0] * scale;
    out[5] = up[1] * scale;
    out[6] = up[2] * scale;
    out[7] = 0;
    out[8] = fwd[0] * scale;
    out[9] = fwd[1] * scale;
    out[10] = fwd[2] * scale;
    out[11] = 0;
    out[12] = pos[0];
    out[13] = pos[1];
    out[14] = pos[2];
    out[15] = 1;
    return out;
  }
  var identity = () => new Float32Array([
    1,
    0,
    0,
    0,
    0,
    1,
    0,
    0,
    0,
    0,
    1,
    0,
    0,
    0,
    0,
    1
  ]);
  function normalize3(v) {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [
      v[0] / l,
      v[1] / l,
      v[2] / l
    ];
  }
  function cross3(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }
  function cameraMatrix(out, proj, view, eye, target, up, fovY, aspect) {
    perspective(proj, fovY, aspect, 0.5, 9e3);
    proj[0] = -proj[0];
    lookAt(view, eye, target, up);
    return multiply(out, proj, view);
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/render/renderer.js
  var SCENE_VS = `
attribute vec3 aPos; attribute vec3 aNormal; attribute vec3 aColor; attribute float aEmissive; attribute vec2 aUV;
uniform mat4 uViewProj; uniform mat4 uModel;
varying vec3 vColor; varying vec3 vNormal; varying float vEmissive; varying vec2 vUV; varying vec3 vWorld;
void main() {
  vec4 w = uModel * vec4(aPos, 1.0);
  vWorld = w.xyz; vNormal = mat3(uModel) * aNormal; vColor = aColor; vEmissive = aEmissive; vUV = aUV;
  gl_Position = uViewProj * w;
}`;
  var SCENE_FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vColor; varying vec3 vNormal; varying float vEmissive; varying vec2 vUV; varying vec3 vWorld;
uniform vec3 uSunDir; uniform vec3 uSkyCol; uniform vec3 uGroundCol; uniform vec3 uFogCol;
uniform float uFogDensity; uniform vec3 uEye; uniform float uGlow; uniform float uAlpha; uniform vec4 uTint; uniform float uGrid;
void main() {
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  float d = length(vWorld - uEye);
  float fog = 1.0 - exp(-d * uFogDensity);
  if (uGlow > 0.5) {
    vec3 g = mix(vColor, uTint.rgb, uTint.a) * vEmissive * (1.0 - fog * 0.7);
    gl_FragColor = vec4(g, 1.0);
    return;
  }
  float diff = max(dot(n, uSunDir), 0.0);
  vec3 amb = mix(uGroundCol, uSkyCol, n.y * 0.5 + 0.5);
  vec3 lit = vColor * (amb * 0.6 + diff * vec3(0.95, 0.85, 0.8));
  if (uGrid > 0.0) {
    float gu = abs(fract(vUV.x / 6.0 - 0.5) - 0.5) * 6.0;
    float gv = abs(fract(vUV.y / 4.0 - 0.5) - 0.5) * 4.0;
    float line = (1.0 - smoothstep(0.0, 0.14, gu)) * 0.55 + (1.0 - smoothstep(0.0, 0.12, gv)) * 0.35;
    lit += vColor * line * uGrid * (1.0 - smoothstep(60.0, 260.0, d));
  }
  vec3 col = mix(lit, vColor * 1.35, vEmissive);
  col = mix(col, uTint.rgb, uTint.a);
  col = mix(col, uFogCol, fog * (1.0 - 0.55 * vEmissive));
  gl_FragColor = vec4(col, uAlpha);
}`;
  var SKY_VS = `
attribute vec2 aPos; varying vec2 vP;
void main() { vP = aPos; gl_Position = vec4(aPos, 0.9999, 1.0); }`;
  var SKY_FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vP;
uniform vec3 uRight; uniform vec3 uUp; uniform vec3 uFwd; uniform vec2 uTan;
uniform vec3 uEye; uniform float uCloudY; uniform float uTime; uniform vec3 uSunDir;
uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uSun; uniform vec3 uSunEdge;
uniform vec3 uCloud; uniform vec3 uCloudShade; uniform float uGlow; uniform float uOctaves;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) {
    if (float(i) >= uOctaves) break;
    v += a * noise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5;
  }
  return v;
}
void main() {
  vec3 dir = normalize(uFwd + vP.x * uTan.x * uRight + vP.y * uTan.y * uUp);
  // Sun disc with synthwave stripes
  vec3 sUp = normalize(vec3(0.0, 1.0, 0.0) - uSunDir * uSunDir.y);
  vec3 sRight = cross(sUp, uSunDir);
  vec2 sl = vec2(dot(dir, sRight), dot(dir, sUp)) / 0.2;
  float facing = step(0.0, dot(dir, uSunDir));
  float r = length(sl);
  float disc = (1.0 - smoothstep(0.97, 1.0, r)) * facing;
  float band = fract(sl.y * 6.0 + uTime * 0.15);
  float cut = sl.y < 0.15 ? step(band, 0.18 + clamp(-sl.y, 0.0, 1.0) * 0.45) : 0.0;
  disc *= 1.0 - cut;
  vec3 sunCol = mix(uSunEdge, uSun, smoothstep(-0.9, 0.7, sl.y));
  float halo = exp(-max(r - 1.0, 0.0) * 1.6) * facing;
  if (uGlow > 0.5) {
    vec3 g = sunCol * disc * 0.45 + uSunEdge * halo * 0.12 * step(-0.02, dir.y);
    gl_FragColor = vec4(g, 1.0);
    return;
  }
  vec3 col;
  if (dir.y > -0.002) {
    float h = dir.y;
    col = mix(uHorizon, uMid, smoothstep(0.0, 0.22, h));
    col = mix(col, uTop, smoothstep(0.18, 0.8, h));
    vec2 sp = floor(vec2(atan(dir.x, dir.z) * 260.0, h * 260.0));
    float star = step(0.996, hash(sp)) * smoothstep(0.25, 0.6, h);
    col += vec3(star) * (0.6 + 0.4 * sin(uTime * 3.0 + hash(sp) * 40.0));
    col += uSunEdge * halo * 0.3;
    col = mix(col, sunCol * 0.92, disc);
  } else {
    float t = (uCloudY - uEye.y) / dir.y;
    vec2 p = uEye.xz + dir.xz * t;
    vec2 q = p * 0.0045 + vec2(uTime * 0.012, uTime * 0.004);
    float n = fbm(q);
    float n2 = fbm(q * 2.7 + vec2(3.1, 1.7));
    float puff = smoothstep(0.25, 0.85, n * 0.75 + n2 * 0.35);
    float toSun = pow(max(dot(normalize(vec3(dir.x, 0.0, dir.z)), normalize(vec3(uSunDir.x, 0.0, uSunDir.z))), 0.0), 3.0);
    col = mix(uCloudShade, uCloud, puff);
    col += uSunEdge * toSun * puff * 0.35;
    float fog = 1.0 - exp(-t * 0.00055);
    col = mix(col, uHorizon, fog);
    col += uSunEdge * halo * 0.25;
  }
  gl_FragColor = vec4(col, 1.0);
}`;
  var POST_VS = `
attribute vec2 aPos; varying vec2 vUV;
void main() { vUV = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;
  var BLUR_FS = `
precision mediump float;
varying vec2 vUV; uniform sampler2D uTex; uniform vec2 uDir;
void main() {
  vec3 c = texture2D(uTex, vUV).rgb * 0.227;
  c += texture2D(uTex, vUV + uDir * 1.385).rgb * 0.316;
  c += texture2D(uTex, vUV - uDir * 1.385).rgb * 0.316;
  c += texture2D(uTex, vUV + uDir * 3.231).rgb * 0.07;
  c += texture2D(uTex, vUV - uDir * 3.231).rgb * 0.07;
  gl_FragColor = vec4(c, 1.0);
}`;
  var ADD_FS = `
precision mediump float;
varying vec2 vUV; uniform sampler2D uTex; uniform float uStrength; uniform vec4 uFlash;
void main() { gl_FragColor = vec4(texture2D(uTex, vUV).rgb * uStrength + uFlash.rgb * uFlash.a, 1.0); }`;
  var QUALITY = {
    high: {
      dpr: 2,
      bloom: true,
      octaves: 5,
      bloomScale: 0.33
    },
    medium: {
      dpr: 1.5,
      bloom: true,
      octaves: 4,
      bloomScale: 0.25
    },
    low: {
      dpr: 1,
      bloom: false,
      octaves: 3,
      bloomScale: 0.25
    }
  };
  function createRenderer(canvas) {
    let gl = null;
    let progScene, progSky, progBlur, progAdd;
    let quadBuf;
    let fbA = null, fbB = null;
    let lost = false;
    let quality = QUALITY.high;
    let qualityName = "high";
    let width = 1, height = 1, dpr = 1;
    let course = null, palette2 = null;
    let chunks = [];
    let riderBuf = null, riderCount = 0, ghostBuf = null, ghostCount = 0;
    const dyn = {
      buffer: null,
      data: new Float32Array(STRIDE * 3 * 4e3),
      count: 0
    };
    const view = new Float32Array(16), proj = new Float32Array(16), viewProj = new Float32Array(16);
    const model = identity(), ident = identity();
    let skins = {
      rider: null,
      ghost: null
    };
    function compile(vs, fs) {
      const make = (type, src) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
        return sh;
      };
      const p = gl.createProgram();
      gl.attachShader(p, make(gl.VERTEX_SHADER, vs));
      gl.attachShader(p, make(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      p.u = {};
      const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) {
        const info = gl.getActiveUniform(p, i);
        p.u[info.name] = gl.getUniformLocation(p, info.name);
      }
      p.a = {};
      const m = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES);
      for (let i = 0; i < m; i++) {
        const info = gl.getActiveAttrib(p, i);
        p.a[info.name] = gl.getAttribLocation(p, info.name);
      }
      return p;
    }
    function init() {
      gl = canvas.getContext("webgl", {
        alpha: false,
        antialias: true,
        depth: true,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false
      }) || canvas.getContext("experimental-webgl");
      if (!gl) throw new Error("WebGL unavailable");
      progScene = compile(SCENE_VS, SCENE_FS);
      progSky = compile(SKY_VS, SKY_FS);
      progBlur = compile(POST_VS, BLUR_FS);
      progAdd = compile(POST_VS, ADD_FS);
      quadBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
        -1,
        -1,
        3,
        -1,
        -1,
        3
      ]), gl.STATIC_DRAW);
      dyn.buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, dyn.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, dyn.data.byteLength, gl.DYNAMIC_DRAW);
      fbA = fbB = null;
      chunks = [];
      if (course) setCourse(course, palette2);
      if (skins.rider) setSkins(skins.rider, skins.ghost);
    }
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      lost = true;
    }, false);
    canvas.addEventListener("webglcontextrestored", () => {
      lost = false;
      init();
      resize();
    }, false);
    function makeTarget(w, h) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      const depth = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return {
        fb,
        tex,
        depth,
        w,
        h
      };
    }
    function freeTarget(t2) {
      if (!t2) return;
      gl.deleteFramebuffer(t2.fb);
      gl.deleteTexture(t2.tex);
      gl.deleteRenderbuffer(t2.depth);
    }
    function resize() {
      if (!gl || lost) return;
      const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
      dpr = Math.min(quality.dpr, window.devicePixelRatio || 1);
      width = w;
      height = h;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      freeTarget(fbA);
      freeTarget(fbB);
      fbA = fbB = null;
      if (quality.bloom) {
        const bw = Math.max(2, Math.round(canvas.width * quality.bloomScale)), bh = Math.max(2, Math.round(canvas.height * quality.bloomScale));
        fbA = makeTarget(bw, bh);
        fbB = makeTarget(bw, bh);
      }
    }
    function upload(data) {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      return {
        buffer,
        count: data.length / STRIDE
      };
    }
    function setCourse(c, pal) {
      course = c;
      palette2 = pal;
      if (!gl) return;
      for (const ch of chunks) gl.deleteBuffer(ch.buffer);
      chunks = [];
      const upto = c.committed ?? c.ramps.length;
      chunks.push({
        ...upload(buildCourseMesh(c, pal, 0, upto, true)),
        from: 0,
        to: upto,
        goal: !!c.goal
      });
    }
    function syncCourse() {
      if (!course || !gl) return;
      const upto = course.committed ?? course.ramps.length;
      const last = chunks[chunks.length - 1];
      if (last && last.to < upto) {
        chunks.push({
          ...upload(buildCourseMesh(course, palette2, last.to, upto, false)),
          from: last.to,
          to: upto
        });
      }
      if (course.goal && !chunks.some((ch) => ch.goal)) {
        chunks.push({
          ...upload(buildCourseMesh({
            ramps: [],
            start: null,
            goal: course.goal
          }, palette2, 0, 0, true)),
          from: upto,
          to: upto,
          goal: true
        });
      }
    }
    function dropBehind(segment) {
      while (chunks.length > 2 && chunks[1].to < segment - 2) {
        gl.deleteBuffer(chunks[1].buffer);
        chunks.splice(1, 1);
      }
    }
    function setSkins(rider, ghost) {
      skins = {
        rider,
        ghost
      };
      if (!gl) return;
      if (riderBuf) gl.deleteBuffer(riderBuf);
      if (ghostBuf) gl.deleteBuffer(ghostBuf);
      const r = upload(buildRiderMesh(rider));
      riderBuf = r.buffer;
      riderCount = r.count;
      const g = upload(buildRiderMesh(ghost));
      ghostBuf = g.buffer;
      ghostCount = g.count;
    }
    function bindScene(buffer) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      const a = progScene.a, B = STRIDE * 4;
      gl.enableVertexAttribArray(a.aPos);
      gl.vertexAttribPointer(a.aPos, 3, gl.FLOAT, false, B, 0);
      gl.enableVertexAttribArray(a.aNormal);
      gl.vertexAttribPointer(a.aNormal, 3, gl.FLOAT, false, B, 12);
      gl.enableVertexAttribArray(a.aColor);
      gl.vertexAttribPointer(a.aColor, 3, gl.FLOAT, false, B, 24);
      gl.enableVertexAttribArray(a.aEmissive);
      gl.vertexAttribPointer(a.aEmissive, 1, gl.FLOAT, false, B, 36);
      gl.enableVertexAttribArray(a.aUV);
      gl.vertexAttribPointer(a.aUV, 2, gl.FLOAT, false, B, 40);
    }
    function disableScene() {
      const a = progScene.a;
      for (const k of [
        "aPos",
        "aNormal",
        "aColor",
        "aEmissive",
        "aUV"
      ]) gl.disableVertexAttribArray(a[k]);
    }
    function dynPush(p, n, c, e) {
      if (dyn.count >= dyn.data.length / STRIDE) return;
      const o = dyn.count * STRIDE, d = dyn.data;
      d[o] = p[0];
      d[o + 1] = p[1];
      d[o + 2] = p[2];
      d[o + 3] = n[0];
      d[o + 4] = n[1];
      d[o + 5] = n[2];
      d[o + 6] = c[0];
      d[o + 7] = c[1];
      d[o + 8] = c[2];
      d[o + 9] = e;
      d[o + 10] = 0;
      d[o + 11] = 0;
      dyn.count++;
    }
    const up3 = [
      0,
      1,
      0
    ];
    function dynQuad(a, b, c, d, col, e = 1) {
      dynPush(a, up3, col, e);
      dynPush(b, up3, col, e);
      dynPush(c, up3, col, e);
      dynPush(a, up3, col, e);
      dynPush(c, up3, col, e);
      dynPush(d, up3, col, e);
    }
    function buildDynamic(f, camRight, camUp) {
      dyn.count = 0;
      const tr = f.trail;
      if (tr && tr.length > 1) {
        const cols = f.trailColors || [
          [
            0.37,
            0.96,
            1
          ]
        ];
        const n = cols.length;
        for (let i = 1; i < tr.length; i++) {
          const a = tr[i - 1], b = tr[i];
          const fade0 = (i - 1) / tr.length, fade1 = i / tr.length;
          const w0 = 0.05 + (n > 1 ? 0.5 : 0.32) * fade0, w1 = 0.05 + (n > 1 ? 0.5 : 0.32) * fade1;
          const p = (q, w, u) => [
            q.x + q.rx * w * u,
            q.y + q.ry * w * u + 0.15,
            q.z + q.rz * w * u
          ];
          for (let k = 0; k < n; k++) {
            const u0 = -1 + 2 * k / n, u1 = -1 + 2 * (k + 1) / n;
            const c0 = cols[k].map((v) => v * fade0 * 0.6), c1 = cols[k].map((v) => v * fade1 * 0.6);
            dynPush(p(a, w0, u0), up3, c0, 1);
            dynPush(p(a, w0, u1), up3, c0, 1);
            dynPush(p(b, w1, u1), up3, c1, 1);
            dynPush(p(a, w0, u0), up3, c0, 1);
            dynPush(p(b, w1, u1), up3, c1, 1);
            dynPush(p(b, w1, u0), up3, c1, 1);
          }
        }
      }
      for (const c of f.coins || []) {
        const spin = Math.abs(Math.cos(c.spin)) * 0.8 + 0.2;
        const disc = (radius, col, e) => {
          const seg = 8;
          for (let i = 0; i < seg; i++) {
            const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
            const pt = (a) => [
              c.x + (camRight[0] * Math.cos(a) * spin + camUp[0] * Math.sin(a)) * radius,
              c.y + (camRight[1] * Math.cos(a) * spin + camUp[1] * Math.sin(a)) * radius,
              c.z + (camRight[2] * Math.cos(a) * spin + camUp[2] * Math.sin(a)) * radius
            ];
            dynPush([
              c.x,
              c.y,
              c.z
            ], up3, col, e);
            dynPush(pt(a0), up3, col, e);
            dynPush(pt(a1), up3, col, e);
          }
        };
        disc(0.8, [
          0.75,
          0.42,
          0.04
        ], 0.55);
        disc(0.55, [
          0.95,
          0.66,
          0.12
        ], 0.6);
      }
      for (const s of f.particles || []) {
        const h = s.size;
        const rx = camRight[0] * h, ry = camRight[1] * h, rz = camRight[2] * h;
        const ux = camUp[0] * h, uy = camUp[1] * h, uz = camUp[2] * h;
        dynQuad([
          s.x - rx - ux,
          s.y - ry - uy,
          s.z - rz - uz
        ], [
          s.x + rx - ux,
          s.y + ry - uy,
          s.z + rz - uz
        ], [
          s.x + rx + ux,
          s.y + ry + uy,
          s.z + rz + uz
        ], [
          s.x - rx + ux,
          s.y - ry + uy,
          s.z - rz + uz
        ], s.color, 1);
      }
      const m = f.marker;
      if (m) {
        const seg = 28;
        for (let i = 0; i < seg; i++) {
          const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
          const ring = (a, r) => [
            m.x + Math.cos(a) * r,
            m.y + 0.4,
            m.z + Math.sin(a) * r
          ];
          dynQuad(ring(a0, m.r), ring(a1, m.r), ring(a1, m.r + 0.9), ring(a0, m.r + 0.9), m.color, 1);
        }
      }
    }
    function setSceneUniforms(glowPass, eye) {
      const u = progScene.u, pal = palette2;
      gl.uniformMatrix4fv(u.uViewProj, false, viewProj);
      gl.uniform3fv(u.uSunDir, sunLight);
      gl.uniform3fv(u.uSkyCol, pal.skyMid);
      gl.uniform3fv(u.uGroundCol, pal.cloudShade);
      gl.uniform3fv(u.uFogCol, pal.horizon);
      gl.uniform1f(u.uFogDensity, 9e-4);
      gl.uniform3fv(u.uEye, eye);
      gl.uniform1f(u.uGlow, glowPass ? 1 : 0);
      gl.uniform1f(u.uAlpha, 1);
      gl.uniform4f(u.uTint, 0, 0, 0, 0);
      gl.uniform1f(u.uGrid, glowPass ? 0 : 1);
    }
    let sunLight = [
      0,
      1,
      0
    ];
    let sunDir = [
      0,
      0.1,
      1
    ];
    function drawSky(f, glowPass, R, U, F) {
      const p = progSky, u = p.u, pal = palette2;
      gl.useProgram(p);
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(p.a.aPos);
      gl.vertexAttribPointer(p.a.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.uniform3fv(u.uRight, R);
      gl.uniform3fv(u.uUp, U);
      gl.uniform3fv(u.uFwd, F);
      const tanY = Math.tan(f.cam.fov / 2);
      gl.uniform2f(u.uTan, tanY * width / height, tanY);
      gl.uniform3fv(u.uEye, f.cam.eye);
      gl.uniform1f(u.uCloudY, f.cloudY);
      gl.uniform1f(u.uTime, f.time);
      gl.uniform3fv(u.uSunDir, sunDir);
      gl.uniform3fv(u.uTop, pal.skyTop);
      gl.uniform3fv(u.uMid, pal.skyMid);
      gl.uniform3fv(u.uHorizon, pal.horizon);
      gl.uniform3fv(u.uSun, pal.sun);
      gl.uniform3fv(u.uSunEdge, pal.sunEdge);
      gl.uniform3fv(u.uCloud, pal.cloud);
      gl.uniform3fv(u.uCloudShade, pal.cloudShade);
      gl.uniform1f(u.uGlow, glowPass ? 1 : 0);
      gl.uniform1f(u.uOctaves, quality.octaves);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disableVertexAttribArray(p.a.aPos);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
    }
    function riderModel(r) {
      return basis(model, r.right, r.up, r.fwd, [
        r.x,
        r.y,
        r.z
      ], r.scale || 1);
    }
    function drawWorld(f, glowPass) {
      gl.useProgram(progScene);
      setSceneUniforms(glowPass, f.cam.eye);
      const u = progScene.u;
      gl.uniformMatrix4fv(u.uModel, false, ident);
      for (const ch of chunks) {
        bindScene(ch.buffer);
        gl.drawArrays(gl.TRIANGLES, 0, ch.count);
      }
      gl.uniform1f(u.uGrid, 0);
      if (f.rider && riderBuf) {
        bindScene(riderBuf);
        gl.uniformMatrix4fv(u.uModel, false, riderModel(f.rider));
        if (f.rider.flash) gl.uniform4f(u.uTint, 1, 1, 1, f.rider.flash);
        gl.drawArrays(gl.TRIANGLES, 0, riderCount);
        gl.uniform4f(u.uTint, 0, 0, 0, 0);
      }
      if (f.ghosts && f.ghosts.length && ghostBuf) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        bindScene(ghostBuf);
        for (const g of f.ghosts) {
          gl.uniformMatrix4fv(u.uModel, false, riderModel(g));
          gl.uniform4f(u.uTint, g.color[0], g.color[1], g.color[2], 0.55);
          gl.uniform1f(u.uAlpha, glowPass ? 1 : g.alpha);
          gl.drawArrays(gl.TRIANGLES, 0, ghostCount);
        }
        gl.uniform1f(u.uAlpha, 1);
        gl.uniform4f(u.uTint, 0, 0, 0, 0);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
      if (dyn.count) {
        gl.uniformMatrix4fv(u.uModel, false, ident);
        gl.bindBuffer(gl.ARRAY_BUFFER, dyn.buffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn.data.subarray(0, dyn.count * STRIDE));
        bindScene(dyn.buffer);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.depthMask(false);
        gl.drawArrays(gl.TRIANGLES, 0, dyn.count);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
      disableScene();
    }
    function post(prog, target, tex, setup) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
      gl.viewport(0, 0, target ? target.w : canvas.width, target ? target.h : canvas.height);
      gl.useProgram(prog);
      gl.disable(gl.DEPTH_TEST);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(prog.a.aPos);
      gl.vertexAttribPointer(prog.a.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(prog.u.uTex, 0);
      setup(prog.u);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disableVertexAttribArray(prog.a.aPos);
      gl.enable(gl.DEPTH_TEST);
    }
    function render(f) {
      if (!gl || lost || !course || !palette2) return;
      if (gl.isContextLost()) return;
      syncCourse();
      if (f.segment !== void 0) dropBehind(f.segment);
      const aspect = width / height;
      const eye = f.cam.eye.slice(), target = f.cam.target.slice();
      if (f.shake) {
        eye[0] += f.shake[0];
        eye[1] += f.shake[1];
        eye[2] += f.shake[2];
        target[0] += f.shake[0] * 0.5;
        target[1] += f.shake[1] * 0.5;
        target[2] += f.shake[2] * 0.5;
      }
      const up = f.cam.up || [
        0,
        1,
        0
      ];
      cameraMatrix(viewProj, proj, view, eye, target, up, f.cam.fov, aspect);
      f.cam.eye = eye;
      const F = normalize3([
        target[0] - eye[0],
        target[1] - eye[1],
        target[2] - eye[2]
      ]);
      const Rrh = normalize3(cross3(F, up));
      const U = cross3(Rrh, F);
      const R = [
        -Rrh[0],
        -Rrh[1],
        -Rrh[2]
      ];
      const h = course.ramps[0] ? course.ramps[0].heading : 0;
      sunDir = normalize3([
        Math.sin(h) * 0.99,
        0.085,
        Math.cos(h) * 0.99
      ]);
      sunLight = normalize3([
        Math.sin(h) * 0.6 + 0.3,
        0.75,
        Math.cos(h) * 0.6
      ]);
      buildDynamic(f, R, U);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(palette2.horizon[0], palette2.horizon[1], palette2.horizon[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.CULL_FACE);
      gl.frontFace(gl.CW);
      drawSky(f, false, R, U, F);
      drawWorld(f, false);
      if (fbA && fbB) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbA.fb);
        gl.viewport(0, 0, fbA.w, fbA.h);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        drawSky(f, true, R, U, F);
        drawWorld(f, true);
        post(progBlur, fbB, fbA.tex, (u) => gl.uniform2f(u.uDir, 1 / fbA.w, 0));
        post(progBlur, fbA, fbB.tex, (u) => gl.uniform2f(u.uDir, 0, 1 / fbA.h));
        post(progBlur, fbB, fbA.tex, (u) => gl.uniform2f(u.uDir, 2 / fbA.w, 0));
        post(progBlur, fbA, fbB.tex, (u) => gl.uniform2f(u.uDir, 0, 2 / fbA.h));
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        const fl = f.flash || [
          0,
          0,
          0,
          0
        ];
        post(progAdd, null, fbA.tex, (u) => {
          gl.uniform1f(u.uStrength, f.glow ?? 1.1);
          gl.uniform4f(u.uFlash, fl[0], fl[1], fl[2], fl[3]);
        });
        gl.disable(gl.BLEND);
      }
    }
    function project(x, y, z) {
      const v = viewProj;
      const cx = v[0] * x + v[4] * y + v[8] * z + v[12];
      const cy = v[1] * x + v[5] * y + v[9] * z + v[13];
      const cw = v[3] * x + v[7] * y + v[11] * z + v[15];
      if (cw <= 0.1) return null;
      return {
        x: (cx / cw * 0.5 + 0.5) * width,
        y: (1 - (cy / cw * 0.5 + 0.5)) * height
      };
    }
    function setQuality(name) {
      if (!QUALITY[name] || name === qualityName) return;
      qualityName = name;
      quality = QUALITY[name];
      resize();
    }
    init();
    return {
      resize,
      render,
      setCourse,
      setSkins,
      setQuality,
      project,
      get quality() {
        return qualityName;
      },
      get size() {
        return {
          width,
          height
        };
      },
      get lost() {
        return lost || !gl || gl.isContextLost();
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/input/input.js
  function steerFromDrag(dx, width, deadzone, travel) {
    const dz = deadzone * width, full = Math.max(dz + 1, travel * width);
    const d = Math.abs(dx);
    if (d <= dz) return 0;
    return Math.sign(dx) * clamp((d - dz) / (full - dz), 0, 1);
  }
  function createInput(target, opts) {
    const state = {
      steer: 0,
      touchSteer: 0,
      keySteer: 0,
      device: matchMedia("(pointer: coarse)").matches ? "touch" : "desktop",
      anchor: null,
      look: null,
      lookYaw: 0,
      lookPitch: 0,
      keys: /* @__PURE__ */ new Set()
    };
    const width = () => Math.max(1, target.clientWidth || window.innerWidth);
    function onDown(e) {
      if (!opts.isPlaying()) return;
      state.device = e.pointerType === "mouse" ? "desktop" : "touch";
      opts.onGesture?.();
      if (!state.anchor) {
        state.anchor = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          cx: e.clientX
        };
        try {
          target.setPointerCapture(e.pointerId);
        } catch {
        }
      } else if (!state.look && opts.freeLook()) {
        state.look = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY
        };
        try {
          target.setPointerCapture(e.pointerId);
        } catch {
        }
      }
      e.preventDefault();
    }
    function onMove(e) {
      const a = state.anchor;
      if (a && e.pointerId === a.id) {
        a.cx = e.clientX;
        const w = width(), full = opts.travel() * w;
        if (a.cx - a.x > full) a.x = a.cx - full;
        if (a.x - a.cx > full) a.x = a.cx + full;
        state.touchSteer = steerFromDrag(a.cx - a.x, w, opts.deadzone(), opts.travel());
      } else if (state.look && e.pointerId === state.look.id) {
        state.lookYaw = clamp((e.clientX - state.look.x) / width() * 2.2, -1.4, 1.4);
        state.lookPitch = clamp((e.clientY - state.look.y) / width() * 1.2, -0.5, 0.5);
      }
    }
    function onUp(e) {
      if (state.anchor && e.pointerId === state.anchor.id) {
        state.anchor = null;
        state.touchSteer = 0;
      }
      if (state.look && e.pointerId === state.look.id) state.look = null;
    }
    target.addEventListener("pointerdown", onDown);
    target.addEventListener("pointermove", onMove);
    target.addEventListener("pointerup", onUp);
    target.addEventListener("pointercancel", onUp);
    target.addEventListener("lostpointercapture", onUp);
    target.addEventListener("contextmenu", (e) => e.preventDefault());
    const STEER_KEYS = {
      a: -1,
      arrowleft: -1,
      d: 1,
      arrowright: 1
    };
    window.addEventListener("keydown", (e) => {
      const k = e.key.toLowerCase();
      if (k === "escape") {
        opts.onKey?.("escape", e);
        return;
      }
      if (STEER_KEYS[k] !== void 0) {
        state.device = "desktop";
        state.keys.add(k);
        if (opts.isPlaying()) e.preventDefault();
        opts.onGesture?.();
        return;
      }
      if (!e.repeat) opts.onKey?.(k, e);
    });
    window.addEventListener("keyup", (e) => state.keys.delete(e.key.toLowerCase()));
    return {
      state,
      get device() {
        return state.device;
      },
      // Called once per frame.
      update(dt) {
        let target2 = 0;
        for (const k of state.keys) target2 += STEER_KEYS[k] || 0;
        target2 = clamp(target2, -1, 1);
        const rate = target2 === 0 ? 12 : 5.5;
        state.keySteer += clamp(target2 - state.keySteer, -rate * dt, rate * dt);
        state.steer = clamp(state.touchSteer + state.keySteer, -1, 1);
        if (!state.look) {
          state.lookYaw *= Math.exp(-dt * 5);
          state.lookPitch *= Math.exp(-dt * 5);
        }
        return state.steer;
      },
      reset() {
        state.anchor = null;
        state.look = null;
        state.touchSteer = 0;
        state.keySteer = 0;
        state.steer = 0;
        state.keys.clear();
        state.lookYaw = 0;
        state.lookPitch = 0;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/i18n/de.js
  var de_default = {
    "loading": "L\xC4DT \u2026",
    "tagline": "Surf den Sonnenuntergang",
    "menu.play": "FAHREN",
    "menu.playCourse": "FAHREN \xB7 {name}",
    "menu.endless": "ENDLOS-DRIFT",
    "menu.endlessDesc": "3 Leben. Wie weit kommst du?",
    "menu.endlessBest": "Rekord: {m} m",
    "menu.best": "Bestzeit {t}",
    "menu.oldBest": "Neu gebaut \xB7 vorher {t}",
    "menu.map": "STRECKEN",
    "menu.mapSub": "{n} von {total} geschafft",
    "map.title": "STRECKEN",
    "map.back": "Men\xFC",
    "map.goldTime": "Gold {t}",
    "map.locked": "Erst \u201E{name}\u201C schaffen",
    "menu.noBest": "Noch nicht gefahren",
    "menu.continue": "LAUF FORTSETZEN",
    "menu.settings": "Einstellungen",
    "menu.allDone": "Du bist alle Strecken gefahren. Neue Strecken kommen \u2013 hol dir Gold!",
    "menu.tapToStart": "TIPPEN ZUM LOSFAHREN",
    "menu.hardcore": "Hardcore",
    "menu.hardcoreDesc": "Kein Respawn: ein Sturz beendet den Lauf.",
    "course.first-light.name": "Erstes Licht",
    "course.first-light.desc": "Dein erster Ritt. Einfach genie\xDFen.",
    "course.thumb-school.name": "Daumenschule",
    "course.thumb-school.desc": "Daumen zur hohen Seite \u2013 mehr ist es nicht.",
    "course.sunset-run.name": "Sonnenbahn",
    "course.sunset-run.desc": "Vier lange Rampen, sanfte Ecken. Tempo mitnehmen.",
    "course.cloud-arc.name": "Wolkenbogen",
    "course.cloud-arc.desc": "Zwei lange Kurven-Rampen. Leg dich in den Bogen.",
    "course.crosswind.name": "Seitenwind",
    "course.crosswind.desc": "Sechs Rampen im Zickzack. Fr\xFCh umlenken.",
    "course.skyfall.name": "H\xF6henflug",
    "course.skyfall.desc": "Tiefe Drops, lange Fl\xFCge. Ruhig bleiben.",
    "course.side-switch.name": "Flankenwechsel",
    "course.side-switch.desc": "Wechsle bei jedem Sprung die Seite der Rampe.",
    "course.pulse.name": "Taktwechsel",
    "course.pulse.desc": "Lange und kurze Rampen im Wechsel. Rhythmus finden.",
    "course.needle.name": "Nadel\xF6hr",
    "course.needle.desc": "Die Rampen werden immer schmaler. Ruhige Hand!",
    "course.hook.name": "Haken",
    "course.hook.desc": "Zwei scharfe Ecken nach rechts. In der Luft in die Kurve lenken.",
    "course.spiral.name": "Spirale",
    "course.spiral.desc": "Drei Kurven-Rampen, immer nach rechts.",
    "course.serpentine.name": "Serpentine",
    "course.serpentine.desc": "Vier lange B\xF6gen im Wechsel. Schwung durch jede Kurve.",
    "course.free-fall.name": "Weitflug",
    "course.free-fall.desc": "Riesige Spr\xFCnge \xFCber das Wolkenmeer. In der Luft nachlenken.",
    "course.neon-finale.name": "Neon-Finale",
    "course.neon-finale.desc": "Alles auf einmal: Bogen, scharfe Ecke, Seitenwechsel, schmale Landung.",
    "course.endless.name": "Endlos-Drift",
    "menu.progress": "Fortschritt",
    "menu.wardrobe": "Garderobe",
    "menu.box": "Kiste \xF6ffnen ({n})",
    "menu.missions": "Tagesaufgaben",
    "menu.needPrev": "Erst die Strecke davor schaffen",
    "mission.speed": "Erreiche {n} m/s",
    "mission.combo": "Kombo von {n} perfekten Landungen",
    "mission.perfects": "{n} perfekte Landungen",
    "mission.finishes": "Schaffe {n} Strecken",
    "mission.clean": "{n}\xD7 ins Ziel ohne Sturz",
    "mission.medal1": "Hol eine Medaille",
    "mission.medal2": "Hol Silber oder Gold",
    "mission.medal3": "Hol eine Goldmedaille",
    "mission.coins": "Sammle {n} M\xFCnzen",
    "mission.endless": "Endlos-Drift: {n} m weit",
    "mission.endlessRuns": "Fahre {n}\xD7 Endlos-Drift",
    "mission.hardcore": "Schaffe {n} Hardcore-Lauf",
    "result.levelUp": "LEVEL {n}!",
    "result.box": "\xDCberraschungskiste!",
    "result.openBox": "\xD6FFNEN",
    "result.coins": "M\xFCnzen",
    "wardrobe.cat.board": "Board",
    "wardrobe.cat.suit": "Anzug",
    "wardrobe.cat.trail": "Spur",
    "wardrobe.cat.flag": "Flaggen",
    "wardrobe.price": "{n} M\xFCnzen",
    "wardrobe.lockLevel": "ab Level {n}",
    "wardrobe.lockAch": "Erfolg: {name}",
    "wardrobe.lockBox": "nur aus der Kiste",
    "wardrobe.equipped": "angelegt",
    "wardrobe.owned": "deins",
    "wardrobe.equip": "ANLEGEN",
    "wardrobe.buy": "FREISCHALTEN \xB7 {n}",
    "wardrobe.needCoins": "Noch {n} M\xFCnzen sammeln",
    "wardrobe.pick": "Tippe ein Teil an",
    "wardrobe.earned": "{n} von {total} erspielt \u2013 alles nur durch Fahren, nie gegen Geld.",
    "rarity.common": "Gew\xF6hnlich",
    "rarity.rare": "Selten",
    "rarity.epic": "Episch",
    "rarity.legendary": "Legend\xE4r",
    "progress.missions": "Aufgaben",
    "progress.achievements": "Erfolge",
    "progress.level": "Level {n}",
    "progress.newTomorrow": "Morgen gibt es drei neue Aufgaben. Login-Serie:",
    "streak.title": "Tagesbonus \xB7 Tag {n}",
    "streak.coins": "+{n} M\xFCnzen",
    "streak.box": "+{n} M\xFCnzen und eine \xDCberraschungskiste!",
    "streak.claim": "ABHOLEN",
    "box.title": "\xDCberraschungskiste",
    "box.ok": "SUPER",
    "item.board.neon": "Neon",
    "item.board.sunset": "Abendrot",
    "item.board.lime": "Limette",
    "item.board.candy": "Bonbon",
    "item.board.ice": "Eis",
    "item.board.magma": "Magma",
    "item.board.chrome": "Chrom",
    "item.board.galaxy": "Galaxie",
    "item.board.gold": "Gold",
    "item.suit.pink": "Pink",
    "item.suit.cyan": "T\xFCrkis",
    "item.suit.lime": "Limette",
    "item.suit.white": "Wei\xDF",
    "item.suit.black": "Schwarz",
    "item.suit.orange": "Orange",
    "item.suit.violet": "Violett",
    "item.suit.legend": "Legende",
    "item.trail.cyan": "T\xFCrkis",
    "item.trail.pink": "Pink",
    "item.trail.mint": "Minze",
    "item.trail.fire": "Feuer",
    "item.trail.ice": "Frost",
    "item.trail.synth": "Synthwave",
    "item.trail.rainbow": "Regenbogen",
    "item.trail.golden": "Goldspur",
    "item.flag.de": "Deutschland",
    "item.flag.at": "\xD6sterreich",
    "item.flag.ch": "Schweiz",
    "item.flag.fr": "Frankreich",
    "item.flag.it": "Italien",
    "item.flag.es": "Spanien",
    "item.flag.nl": "Niederlande",
    "item.flag.pl": "Polen",
    "item.flag.gb": "Gro\xDFbritannien",
    "item.flag.us": "USA",
    "item.flag.br": "Brasilien",
    "item.flag.jp": "Japan",
    "item.flag.tr": "T\xFCrkei",
    "item.flag.ua": "Ukraine",
    "ach.first_finish": "Erstes Ziel",
    "achd.first_finish": "Ins Ziel kommen",
    "ach.finish_25": "Stammgast",
    "achd.finish_25": "{n}-mal ins Ziel",
    "ach.finish_100": "Wolkenprofi",
    "achd.finish_100": "{n}-mal ins Ziel",
    "ach.clean_10": "Sauberer Stil",
    "achd.clean_10": "{n}-mal ohne Sturz ins Ziel",
    "ach.gold_1": "Goldjunge",
    "achd.gold_1": "Erste Goldmedaille",
    "ach.gold_7": "Goldrausch",
    "achd.gold_7": "Gold auf {n} Strecken",
    "ach.gold_all": "Alles Gold",
    "achd.gold_all": "Gold auf allen {n} Strecken",
    "ach.stars_20": "Sternensammler",
    "achd.stars_20": "{n} Sterne",
    "ach.stars_all": "Sternenhimmel",
    "achd.stars_all": "Alle {n} Sterne",
    "ach.speed_150": "\xDCberschall",
    "achd.speed_150": "H\xF6chsttempo erreichen",
    "ach.speed_200": "Lichtgeschwindigkeit",
    "achd.speed_200": "{n} s am St\xFCck auf H\xF6chsttempo",
    "ach.combo_4": "Im Fluss",
    "achd.combo_4": "Kombo von {n}",
    "ach.combo_8": "Unaufhaltsam",
    "achd.combo_8": "Kombo von {n}",
    "ach.perfects_100": "Federleicht",
    "achd.perfects_100": "{n} perfekte Landungen",
    "ach.endless_2000": "Weitflieger",
    "achd.endless_2000": "Endlos-Drift: {n} m",
    "ach.endless_5000": "Langstrecke",
    "achd.endless_5000": "Endlos-Drift: {n} m",
    "ach.endless_10000": "Endlos",
    "achd.endless_10000": "Endlos-Drift: {n} m",
    "ach.coins_500": "Sparschwein",
    "achd.coins_500": "{n} M\xFCnzen gesammelt",
    "ach.coins_5000": "Schatzkammer",
    "achd.coins_5000": "{n} M\xFCnzen gesammelt",
    "ach.hardcore_1": "Ohne Netz",
    "achd.hardcore_1": "Einen Hardcore-Lauf schaffen",
    "ach.streak_7": "Treue Seele",
    "achd.streak_7": "{n} Tage in Folge gespielt",
    "ach.missions_10": "Pflichtbewusst",
    "achd.missions_10": "{n} Tagesaufgaben erledigt",
    "ach.level_10": "Aufsteiger",
    "achd.level_10": "Level {n} erreichen",
    "ach.collector_15": "Modebewusst",
    "achd.collector_15": "{n} Teile in der Garderobe",
    "mission.rival1": "Schlage Bot Leicht",
    "mission.rival2": "Schlage Bot Mittel",
    "mission.rival3": "Schlage Bot Schwer",
    "mission.daily": "Schaffe die Tages-Strecke",
    "ach.rival_easy": "Erster Sieg",
    "achd.rival_easy": "Einen Bot-Gegner schlagen",
    "ach.rival_hard": "Maschinenst\xFCrmer",
    "achd.rival_hard": "Den schweren Bot schlagen",
    "ach.rival_hard_5": "Bot-Bezwinger",
    "achd.rival_hard_5": "Schweren Bot auf {n} Strecken schlagen",
    "ach.daily_7": "Tagesform",
    "achd.daily_7": "Tages-Strecke an {n} Tagen fahren",
    "item.board.robot": "Roboter",
    "menu.daily": "TAGES-STRECKE",
    "menu.dailyDesc": "F\xFCr alle gleich \xB7 neu in {h}",
    "menu.dailyBest": "Heute: {t}",
    "menu.rival": "Gegner",
    "menu.rivalNone": "Aus",
    "rival.easy": "Leicht",
    "rival.medium": "Mittel",
    "rival.hard": "Schwer",
    "rival.bot": "Bot {level}",
    "menu.boards": "Ranglisten",
    "pop.rivalPassed": "\xDCBERHOLT!",
    "pop.rivalLost": "BOT VORN",
    "result.rivalWin": "Sieg gegen Bot {level}!",
    "result.rivalLose": "Bot {level} war {t} s schneller",
    "result.rivalBonus": "+{n} M\xFCnzen Sieg-Bonus",
    "result.rank": "Platz {n} deiner Zeiten",
    "result.dailyDone": "Tages-Strecke vom {d}",
    "boards.title": "RANGLISTEN",
    "boards.course": "Strecke",
    "boards.daily": "Tag",
    "boards.endless": "Endlos",
    "boards.mine": "Deine Zeiten und die Bots",
    "boards.you": "Du",
    "boards.empty": "Noch keine Fahrt.",
    "boards.world": "Weltweit",
    "boards.youtube": "Die weltweite Rangliste (Endlos-Weite) zeigt YouTube direkt neben dem Spiel.",
    "boards.unavailable": "Eine weltweite Liste gibt es in der YouTube-Version.",
    "boards.readonly": "Du kannst die Liste ansehen, aber nicht eintragen.",
    "boards.error": "Liste gerade nicht erreichbar.",
    "boards.example": "Beispieldaten (Testmodus)",
    "boards.someone": "Fahrer",
    "boards.loading": "L\xE4dt \u2026",
    "boards.scopeNote": "Freunde-, L\xE4nder- und 24-h-Listen bietet YouTube Playables nicht an; die Tages-Liste gilt f\xFCr den UTC-Tag.",
    "boards.endlessMine": "Deine besten Weiten",
    "boards.dailyMine": "Heute",
    "course.daily.name": "Tages-Strecke",
    "result.doubleXp": "DOPPELTE XP",
    "result.doubleXpNote": "freiwillig \xB7 mit Werbung",
    "result.doubled": "XP verdoppelt",
    "hud.speed": "m/s",
    "hud.lives": "LEBEN",
    "hud.distance": "m",
    "hud.combo": "KOMBO \xD7{m}",
    "pop.perfect": "PERFEKT",
    "pop.good": "SAUBER",
    "pop.hard": "HARTE LANDUNG",
    "pop.comboBreak": "KOMBO WEG",
    "pop.respawn": "+ verlorene Zeit",
    "pop.lifeLost": "LEBEN WEG",
    "pop.stage": "STUFE {n}/{total}",
    "pop.stageEndless": "STUFE {n}",
    "hud.stage": "Stufe {n}/{total}",
    "hud.stageEndless": "Stufe {n}",
    "pop.topSpeed": "H\xD6CHSTTEMPO!",
    "pop.capStreak": "{s} s H\xD6CHSTTEMPO",
    "pop.go": "LOS!",
    "pop.newBest": "NEUE BESTZEIT!",
    "tips.title": "So surfst du",
    "tips.highKeys": "Zur hohen Seite der Rampe dr\xFCcken: links vom Grat D (\u2192), rechts A (\u2190). Taste halten = oben bleiben.",
    "tips.highTouch": "Daumen zur hohen Seite der Rampe ziehen und halten \u2013 so bleibst du oben. Loslassen = abrutschen.",
    "tips.curve": "In Kurven in die Kurve hinein lenken, sonst f\xE4hrst du die Wand hoch.",
    "tips.land": "Sanft landen: Jeder harte Aufprall kostet viel Tempo.",
    "tips.speed": "Tempo fr\xFCh aufbauen und bis 100 m/s halten.",
    "pause.title": "PAUSE",
    "pause.resume": "WEITER",
    "pause.restart": "NEUSTART",
    "pause.menu": "MEN\xDC",
    "pause.settings": "EINSTELLUNGEN",
    "result.finish": "ZIEL!",
    "result.time": "ZEIT",
    "result.newBest": "NEUE BESTZEIT!",
    "result.best": "Bestzeit: {t}",
    "result.again": "NOCHMAL",
    "result.next": "N\xC4CHSTE STRECKE",
    "result.menu": "MEN\xDC",
    "result.gold": "GOLD",
    "result.silver": "SILBER",
    "result.bronze": "BRONZE",
    "result.noMedal": "Noch keine Medaille",
    "result.toNext": "{t} s schneller f\xFCr {medal}",
    "result.topSpeed": "H\xF6chsttempo",
    "result.perfects": "Perfekte Landungen",
    "result.combo": "Beste Kombo",
    "result.points": "Stilpunkte",
    "result.falls": "St\xFCrze",
    "result.over": "LAUF VORBEI",
    "result.fell": "Gest\xFCrzt \u2013 im Hardcore-Lauf gibt es keinen Respawn.",
    "result.timeout": "Zeitlimit erreicht (3 Minuten).",
    "result.distance": "WEITE",
    "result.endlessBest": "NEUER WEITEN-REKORD!",
    "result.lastCourse": "Das war vorerst die letzte Strecke \u2013 neue kommen bald. Jag deine Zeiten oder fahr Endlos-Drift!",
    "result.firstDone": "Geschafft! Als N\xE4chstes: eine einzige Regel.",
    "settings.title": "EINSTELLUNGEN",
    "settings.music": "Musik",
    "settings.sfx": "Effekte",
    "settings.haptics": "Vibration",
    "settings.view": "Kamera",
    "settings.view.ego": "Ich-Sicht",
    "settings.view.chase": "Von hinten",
    "settings.calm": "Ruhiger Blick (weniger Wackeln und Zoom)",
    "settings.lang": "Sprache",
    "settings.lang.auto": "Automatisch",
    "settings.travel": "Lenkweg",
    "settings.deadzone": "Totzone",
    "settings.freeLook": "Zweiter Finger: freier Blick",
    "settings.quality": "Grafik",
    "settings.quality.auto": "Automatisch",
    "settings.quality.high": "Hoch",
    "settings.quality.medium": "Mittel",
    "settings.quality.low": "Niedrig",
    "settings.minimap": "Minikarte",
    "settings.close": "FERTIG",
    "settings.reset": "Fortschritt zur\xFCcksetzen",
    "settings.resetConfirm": "Wirklich alle Zeiten und den Fortschritt l\xF6schen?",
    "settings.resetYes": "L\xD6SCHEN",
    "settings.resetNo": "BEHALTEN",
    "settings.on": "An",
    "settings.off": "Aus",
    "settings.devPanel": "Testpanel (SDK-Mock)",
    "hint.touch": "Daumen zur hohen Seite der Rampe ziehen und halten",
    "hint.desktop": "A / D oder \u2190 \u2192: zur hohen Seite dr\xFCcken und halten \xB7 Esc: Pause",
    "save.error": "Speichern fehlgeschlagen \u2013 neuer Versuch folgt.",
    "save.readonly": "Spielstand konnte nicht geladen werden. Spielen geht, Speichern ist aus.",
    "webgl.missing": "3D-Grafik ist auf diesem Ger\xE4t nicht verf\xFCgbar."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/i18n/en.js
  var en_default = {
    "loading": "LOADING \u2026",
    "tagline": "Surf the sunset",
    "menu.play": "RIDE",
    "menu.playCourse": "RIDE \xB7 {name}",
    "menu.endless": "ENDLESS DRIFT",
    "menu.endlessDesc": "3 lives. How far can you go?",
    "menu.endlessBest": "Best: {m} m",
    "menu.best": "Best {t}",
    "menu.oldBest": "Rebuilt \xB7 before {t}",
    "menu.map": "COURSES",
    "menu.mapSub": "{n} of {total} finished",
    "map.title": "COURSES",
    "map.back": "Menu",
    "map.goldTime": "Gold {t}",
    "map.locked": "Finish \u201C{name}\u201D first",
    "menu.noBest": "Not ridden yet",
    "menu.continue": "CONTINUE RUN",
    "menu.settings": "Settings",
    "menu.allDone": "You have ridden every course. New courses are coming \u2013 keep chasing gold!",
    "menu.tapToStart": "TAP TO RIDE",
    "menu.hardcore": "Hardcore",
    "menu.hardcoreDesc": "No respawn: one fall ends the run.",
    "course.first-light.name": "First Light",
    "course.first-light.desc": "Your first ride. Just enjoy it.",
    "course.thumb-school.name": "Thumb School",
    "course.thumb-school.desc": "Thumb towards the high side \u2013 that is all.",
    "course.sunset-run.name": "Sunset Run",
    "course.sunset-run.desc": "Four long ramps, gentle corners. Carry your speed.",
    "course.cloud-arc.name": "Cloud Arc",
    "course.cloud-arc.desc": "Two long curving banks. Lean into the arc.",
    "course.crosswind.name": "Crosswind",
    "course.crosswind.desc": "Six zigzag ramps. Switch sides early.",
    "course.skyfall.name": "Skyfall",
    "course.skyfall.desc": "Deep drops, long flights. Stay calm.",
    "course.side-switch.name": "Side Switch",
    "course.side-switch.desc": "Switch to the other face on every jump.",
    "course.pulse.name": "Pulse",
    "course.pulse.desc": "Long and short ramps take turns. Find the rhythm.",
    "course.needle.name": "Needle",
    "course.needle.desc": "The ramps keep getting narrower. Steady thumb!",
    "course.hook.name": "Hook",
    "course.hook.desc": "Two sharp corners to the right. Steer into the turn in the air.",
    "course.spiral.name": "Spiral",
    "course.spiral.desc": "Three curving banks, always to the right.",
    "course.serpentine.name": "Serpentine",
    "course.serpentine.desc": "Four long alternating bends. Carry speed through each.",
    "course.free-fall.name": "Free Flight",
    "course.free-fall.desc": "Huge jumps over the clouds. Steer in the air.",
    "course.neon-finale.name": "Neon Finale",
    "course.neon-finale.desc": "Everything at once: a bend, a sharp corner, a side switch, a narrow landing.",
    "course.endless.name": "Endless Drift",
    "menu.progress": "Progress",
    "menu.wardrobe": "Wardrobe",
    "menu.box": "Open box ({n})",
    "menu.missions": "Daily missions",
    "menu.needPrev": "Finish the course before first",
    "mission.speed": "Reach {n} m/s",
    "mission.combo": "Combo of {n} perfect landings",
    "mission.perfects": "{n} perfect landings",
    "mission.finishes": "Finish {n} courses",
    "mission.clean": "Finish {n}\xD7 without a fall",
    "mission.medal1": "Win a medal",
    "mission.medal2": "Win silver or gold",
    "mission.medal3": "Win a gold medal",
    "mission.coins": "Collect {n} coins",
    "mission.endless": "Endless Drift: reach {n} m",
    "mission.endlessRuns": "Ride Endless Drift {n}\xD7",
    "mission.hardcore": "Finish {n} hardcore run",
    "result.levelUp": "LEVEL {n}!",
    "result.box": "Surprise box!",
    "result.openBox": "OPEN",
    "result.coins": "Coins",
    "wardrobe.cat.board": "Board",
    "wardrobe.cat.suit": "Suit",
    "wardrobe.cat.trail": "Trail",
    "wardrobe.cat.flag": "Flags",
    "wardrobe.price": "{n} coins",
    "wardrobe.lockLevel": "from level {n}",
    "wardrobe.lockAch": "Achievement: {name}",
    "wardrobe.lockBox": "box only",
    "wardrobe.equipped": "equipped",
    "wardrobe.owned": "owned",
    "wardrobe.equip": "EQUIP",
    "wardrobe.buy": "UNLOCK \xB7 {n}",
    "wardrobe.needCoins": "Collect {n} more coins",
    "wardrobe.pick": "Tap an item",
    "wardrobe.earned": "{n} of {total} earned \u2013 only by riding, never for money.",
    "rarity.common": "Common",
    "rarity.rare": "Rare",
    "rarity.epic": "Epic",
    "rarity.legendary": "Legendary",
    "progress.missions": "Missions",
    "progress.achievements": "Achievements",
    "progress.level": "Level {n}",
    "progress.newTomorrow": "Three new missions tomorrow. Login streak:",
    "streak.title": "Daily bonus \xB7 day {n}",
    "streak.coins": "+{n} coins",
    "streak.box": "+{n} coins and a surprise box!",
    "streak.claim": "COLLECT",
    "box.title": "Surprise box",
    "box.ok": "NICE",
    "item.board.neon": "Neon",
    "item.board.sunset": "Sunset",
    "item.board.lime": "Lime",
    "item.board.candy": "Candy",
    "item.board.ice": "Ice",
    "item.board.magma": "Magma",
    "item.board.chrome": "Chrome",
    "item.board.galaxy": "Galaxy",
    "item.board.gold": "Gold",
    "item.suit.pink": "Pink",
    "item.suit.cyan": "Cyan",
    "item.suit.lime": "Lime",
    "item.suit.white": "White",
    "item.suit.black": "Black",
    "item.suit.orange": "Orange",
    "item.suit.violet": "Violet",
    "item.suit.legend": "Legend",
    "item.trail.cyan": "Cyan",
    "item.trail.pink": "Pink",
    "item.trail.mint": "Mint",
    "item.trail.fire": "Fire",
    "item.trail.ice": "Frost",
    "item.trail.synth": "Synthwave",
    "item.trail.rainbow": "Rainbow",
    "item.trail.golden": "Golden",
    "item.flag.de": "Germany",
    "item.flag.at": "Austria",
    "item.flag.ch": "Switzerland",
    "item.flag.fr": "France",
    "item.flag.it": "Italy",
    "item.flag.es": "Spain",
    "item.flag.nl": "Netherlands",
    "item.flag.pl": "Poland",
    "item.flag.gb": "United Kingdom",
    "item.flag.us": "USA",
    "item.flag.br": "Brazil",
    "item.flag.jp": "Japan",
    "item.flag.tr": "T\xFCrkiye",
    "item.flag.ua": "Ukraine",
    "ach.first_finish": "First finish",
    "achd.first_finish": "Reach a finish",
    "ach.finish_25": "Regular",
    "achd.finish_25": "Finish {n} times",
    "ach.finish_100": "Cloud pro",
    "achd.finish_100": "Finish {n} times",
    "ach.clean_10": "Clean style",
    "achd.clean_10": "Finish {n} times without a fall",
    "ach.gold_1": "Golden",
    "achd.gold_1": "First gold medal",
    "ach.gold_7": "Gold rush",
    "achd.gold_7": "Gold on {n} courses",
    "ach.gold_all": "All gold",
    "achd.gold_all": "Gold on all {n} courses",
    "ach.stars_20": "Star collector",
    "achd.stars_20": "{n} stars",
    "ach.stars_all": "Starry sky",
    "achd.stars_all": "All {n} stars",
    "ach.speed_150": "Supersonic",
    "achd.speed_150": "Reach top speed",
    "ach.speed_200": "Light speed",
    "achd.speed_200": "{n} s in a row at top speed",
    "ach.combo_4": "In the flow",
    "achd.combo_4": "Combo of {n}",
    "ach.combo_8": "Unstoppable",
    "achd.combo_8": "Combo of {n}",
    "ach.perfects_100": "Feather light",
    "achd.perfects_100": "{n} perfect landings",
    "ach.endless_2000": "Long hauler",
    "achd.endless_2000": "Endless Drift: {n} m",
    "ach.endless_5000": "Distance rider",
    "achd.endless_5000": "Endless Drift: {n} m",
    "ach.endless_10000": "Endless",
    "achd.endless_10000": "Endless Drift: {n} m",
    "ach.coins_500": "Piggy bank",
    "achd.coins_500": "Collect {n} coins",
    "ach.coins_5000": "Treasury",
    "achd.coins_5000": "Collect {n} coins",
    "ach.hardcore_1": "No safety net",
    "achd.hardcore_1": "Finish a hardcore run",
    "ach.streak_7": "Loyal",
    "achd.streak_7": "Play {n} days in a row",
    "ach.missions_10": "Dutiful",
    "achd.missions_10": "Complete {n} daily missions",
    "ach.level_10": "Rising",
    "achd.level_10": "Reach level {n}",
    "ach.collector_15": "Stylish",
    "achd.collector_15": "Own {n} wardrobe items",
    "mission.rival1": "Beat the easy bot",
    "mission.rival2": "Beat the medium bot",
    "mission.rival3": "Beat the hard bot",
    "mission.daily": "Finish the daily course",
    "ach.rival_easy": "First win",
    "achd.rival_easy": "Beat a bot rival",
    "ach.rival_hard": "Machine breaker",
    "achd.rival_hard": "Beat the hard bot",
    "ach.rival_hard_5": "Bot slayer",
    "achd.rival_hard_5": "Beat the hard bot on {n} courses",
    "ach.daily_7": "Daily rider",
    "achd.daily_7": "Ride the daily course on {n} days",
    "item.board.robot": "Robot",
    "menu.daily": "DAILY COURSE",
    "menu.dailyDesc": "Same for everyone \xB7 new in {h}",
    "menu.dailyBest": "Today: {t}",
    "menu.rival": "Rival",
    "menu.rivalNone": "Off",
    "rival.easy": "Easy",
    "rival.medium": "Medium",
    "rival.hard": "Hard",
    "rival.bot": "{level} bot",
    "menu.boards": "Leaderboards",
    "pop.rivalPassed": "OVERTAKEN!",
    "pop.rivalLost": "BOT AHEAD",
    "result.rivalWin": "You beat the {level} bot!",
    "result.rivalLose": "The {level} bot was {t} s faster",
    "result.rivalBonus": "+{n} coins win bonus",
    "result.rank": "#{n} of your times",
    "result.dailyDone": "Daily course of {d}",
    "boards.title": "LEADERBOARDS",
    "boards.course": "Course",
    "boards.daily": "Daily",
    "boards.endless": "Endless",
    "boards.mine": "Your times and the bots",
    "boards.you": "You",
    "boards.empty": "No runs yet.",
    "boards.world": "Worldwide",
    "boards.youtube": "YouTube shows the worldwide ranking (Endless distance) right next to the game.",
    "boards.unavailable": "A worldwide list is available in the YouTube version.",
    "boards.readonly": "You can view the list but not enter it.",
    "boards.error": "List not reachable right now.",
    "boards.example": "Example data (test mode)",
    "boards.someone": "Rider",
    "boards.loading": "Loading \u2026",
    "boards.scopeNote": "YouTube Playables offers no friends, country or 24 h lists; the daily list covers the UTC day.",
    "boards.endlessMine": "Your best distances",
    "boards.dailyMine": "Today",
    "course.daily.name": "Daily course",
    "result.doubleXp": "DOUBLE XP",
    "result.doubleXpNote": "optional \xB7 watch an ad",
    "result.doubled": "XP doubled",
    "hud.speed": "m/s",
    "hud.lives": "LIVES",
    "hud.distance": "m",
    "hud.combo": "COMBO \xD7{m}",
    "pop.perfect": "PERFECT",
    "pop.good": "NICE",
    "pop.hard": "HARD LANDING",
    "pop.comboBreak": "COMBO LOST",
    "pop.respawn": "+ lost time",
    "pop.lifeLost": "LIFE LOST",
    "pop.stage": "STAGE {n}/{total}",
    "pop.stageEndless": "STAGE {n}",
    "hud.stage": "Stage {n}/{total}",
    "hud.stageEndless": "Stage {n}",
    "pop.topSpeed": "TOP SPEED!",
    "pop.capStreak": "{s} s TOP SPEED",
    "pop.go": "GO!",
    "pop.newBest": "NEW BEST!",
    "tips.title": "How to surf",
    "tips.highKeys": "Push towards the high side: left of the ridge D (\u2192), right of it A (\u2190). Hold the key to stay up.",
    "tips.highTouch": "Pull your thumb towards the high side and hold it \u2013 that keeps you up. Let go = slide off.",
    "tips.curve": "In curves steer into the curve, or you ride up the wall.",
    "tips.land": "Land smoothly: every hard hit costs a lot of speed.",
    "tips.speed": "Build speed early and hold it at 100 m/s.",
    "pause.title": "PAUSED",
    "pause.resume": "RESUME",
    "pause.restart": "RESTART",
    "pause.menu": "MENU",
    "pause.settings": "SETTINGS",
    "result.finish": "FINISH!",
    "result.time": "TIME",
    "result.newBest": "NEW BEST TIME!",
    "result.best": "Best: {t}",
    "result.again": "AGAIN",
    "result.next": "NEXT COURSE",
    "result.menu": "MENU",
    "result.gold": "GOLD",
    "result.silver": "SILVER",
    "result.bronze": "BRONZE",
    "result.noMedal": "No medal yet",
    "result.toNext": "{t} s faster for {medal}",
    "result.topSpeed": "Top speed",
    "result.perfects": "Perfect landings",
    "result.combo": "Best combo",
    "result.points": "Style points",
    "result.falls": "Falls",
    "result.over": "RUN OVER",
    "result.fell": "You fell \u2013 hardcore runs have no respawn.",
    "result.timeout": "Time limit reached (3 minutes).",
    "result.distance": "DISTANCE",
    "result.endlessBest": "NEW RECORD DISTANCE!",
    "result.lastCourse": "That was the last course for now \u2013 more are coming soon. Chase your times or ride Endless Drift!",
    "result.firstDone": "You made it! Next: one simple rule.",
    "settings.title": "SETTINGS",
    "settings.music": "Music",
    "settings.sfx": "Effects",
    "settings.haptics": "Vibration",
    "settings.view": "Camera",
    "settings.view.ego": "First person",
    "settings.view.chase": "Behind",
    "settings.calm": "Calm view (less shaking and zoom)",
    "settings.lang": "Language",
    "settings.lang.auto": "Auto",
    "settings.travel": "Steering distance",
    "settings.deadzone": "Dead zone",
    "settings.freeLook": "Second finger: free look",
    "settings.quality": "Graphics",
    "settings.quality.auto": "Auto",
    "settings.quality.high": "High",
    "settings.quality.medium": "Medium",
    "settings.quality.low": "Low",
    "settings.minimap": "Mini map",
    "settings.close": "DONE",
    "settings.reset": "Reset progress",
    "settings.resetConfirm": "Really delete all times and progress?",
    "settings.resetYes": "DELETE",
    "settings.resetNo": "KEEP",
    "settings.on": "On",
    "settings.off": "Off",
    "settings.devPanel": "Test panel (SDK mock)",
    "hint.touch": "Pull your thumb towards the high side of the ramp and hold it",
    "hint.desktop": "A / D or \u2190 \u2192: push towards the high side and hold \xB7 Esc: pause",
    "save.error": "Saving failed \u2013 will retry.",
    "save.readonly": "Saved progress could not be loaded. You can play; saving is off.",
    "webgl.missing": "3D graphics are not available on this device."
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/i18n/i18n.js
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
  function t(key, params) {
    let s = current[key] ?? en_default[key] ?? key;
    if (params) s = s.replace(/\{(\w+)\}/g, (_, k) => params[k] ?? "");
    return s;
  }
  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "\u2013";
    const m = Math.floor(seconds / 60);
    const s = seconds - m * 60;
    const sec = s.toFixed(2).padStart(5, "0");
    return m > 0 ? `${m}:${sec}` : s.toFixed(2);
  }
  function formatNumber(n) {
    return Math.floor(n).toLocaleString(code === "de" ? "de-DE" : "en-US");
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/ui/hud.js
  var ARROW = '<svg viewBox="0 0 120 80"><path d="M10 28 H70 V8 L112 40 L70 72 V52 H10 Z" fill="#ffe066" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>';
  function createHud(root) {
    root.innerHTML = `
    <div class="hud-progress"><i></i></div>
    <div class="hud-top">
      <button class="hud-pause" data-hud="pause" aria-label="Pause"><i></i></button>
      <div><div class="hud-time">0.00</div><div class="hud-ghost" hidden></div><div class="hud-lives" hidden></div><div class="hud-coins"><i class="coin"></i><span>0</span></div></div>
      <div class="hud-speed"><b>0</b><small>m/s</small><span class="hud-stage"></span></div>
    </div>
    <div class="hud-combo" hidden></div>
    <div class="popups"></div>
    <div class="steer-ring" hidden><div class="base"></div><div class="knob"></div></div>
    <div class="tutorial" hidden><div class="arrow">${ARROW}</div><div class="thumb"></div></div>
    <div class="start-hint" hidden><div class="swipe"><i></i></div><span></span></div>
    <div class="save-warn" hidden></div>`;
    const $ = (s) => root.querySelector(s);
    const el = {
      progress: $(".hud-progress i"),
      time: $(".hud-time"),
      ghost: $(".hud-ghost"),
      lives: $(".hud-lives"),
      speed: $(".hud-speed b"),
      speedBox: $(".hud-speed"),
      combo: $(".hud-combo"),
      popups: $(".popups"),
      ring: $(".steer-ring"),
      knob: $(".steer-ring .knob"),
      tutorial: $(".tutorial"),
      startHint: $(".start-hint"),
      startText: $(".start-hint span"),
      saveWarn: $(".save-warn"),
      pause: $(".hud-pause"),
      coins: $(".hud-coins span"),
      coinBox: $(".hud-coins"),
      stage: $(".hud-stage")
    };
    let lastCombo = 0;
    const cache = {};
    const setText = (k, node, v) => {
      if (cache[k] !== v) {
        node.textContent = v;
        cache[k] = v;
      }
    };
    return {
      el,
      show(v) {
        root.hidden = !v;
      },
      // d: { time, speed, ghostDelta, combo, mult, lives, distance, progress, mode }
      update(d) {
        setText("time", el.time, d.mode === "endless" ? formatNumber(d.distance) + " m" : formatTime(d.time));
        setText("speed", el.speed, String(Math.round(d.speed)));
        setText("stage", el.stage, d.stage ? d.stages ? t("hud.stage", {
          n: d.stage,
          total: d.stages
        }) : t("hud.stageEndless", {
          n: d.stage
        }) : "");
        const k = Math.min(1, d.speed / SPEED_CAP);
        el.speedBox.classList.toggle("max", !!d.atCap);
        const hue = 185 - k * 230;
        el.speedBox.style.setProperty("--speed-col", `hsl(${hue < 0 ? hue + 360 : hue}, 100%, ${60 + k * 15}%)`);
        el.progress.style.width = `${Math.round(d.progress * 1e3) / 10}%`;
        if (d.ghostDelta === null || d.ghostDelta === void 0) {
          el.ghost.hidden = true;
        } else {
          el.ghost.hidden = false;
          const ahead = d.ghostDelta <= 0;
          setText("ghost", el.ghost, (d.ghostLabel ? d.ghostLabel + " " : "") + (ahead ? "\u2212" : "+") + Math.abs(d.ghostDelta).toFixed(2));
          el.ghost.className = "hud-ghost " + (ahead ? "ahead" : "behind");
        }
        if (cache.coinsN !== d.coins) {
          if ((cache.coinsN || 0) < d.coins) {
            el.coinBox.classList.remove("bump");
            void el.coinBox.offsetWidth;
            el.coinBox.classList.add("bump");
          }
          cache.coinsN = d.coins;
          el.coins.textContent = String(d.coins || 0);
        }
        el.lives.hidden = d.mode !== "endless";
        if (d.mode === "endless") setText("lives", el.lives, "\u2665".repeat(Math.max(0, d.lives)) + "\u2661".repeat(Math.max(0, 3 - d.lives)));
        if (d.combo > 0) {
          el.combo.hidden = false;
          setText("combo", el.combo, t("hud.combo", {
            m: d.mult.toFixed(2).replace(/\.?0+$/, "")
          }));
          if (d.combo !== lastCombo) {
            el.combo.classList.remove("bump");
            void el.combo.offsetWidth;
            el.combo.classList.add("bump");
            setTimeout(() => el.combo.classList.remove("bump"), 160);
          }
        } else {
          el.combo.hidden = true;
        }
        lastCombo = d.combo;
      },
      popup(text, kind = "info", side = "") {
        const p = document.createElement("div");
        p.className = `popup ${kind} ${side}`;
        p.textContent = text;
        const live = el.popups.children.length;
        p.style.top = `${live * 38}px`;
        el.popups.appendChild(p);
        setTimeout(() => p.remove(), 1150);
        while (el.popups.children.length > 4) el.popups.firstChild.remove();
      },
      clearPopups() {
        el.popups.innerHTML = "";
      },
      // First person keeps the middle of the screen free: popups move up and get smaller.
      setView(mode) {
        root.classList.toggle("ego", mode === "ego");
      },
      steerRing(anchor, steer, travelPx) {
        if (!anchor) {
          el.ring.hidden = true;
          return;
        }
        el.ring.hidden = false;
        el.ring.style.transform = `translate(${anchor.x}px, ${anchor.y}px)`;
        el.knob.style.transform = `translateX(${steer * Math.min(60, travelPx)}px)`;
      },
      tutorial(dir) {
        if (!dir) {
          el.tutorial.hidden = true;
          return;
        }
        el.tutorial.hidden = false;
        el.tutorial.classList.toggle("left", dir < 0);
      },
      startHint(text) {
        if (text === null) {
          el.startHint.hidden = true;
          return;
        }
        el.startHint.hidden = false;
        el.startText.textContent = text;
      },
      saveWarning(text) {
        el.saveWarn.hidden = !text;
        if (text) el.saveWarn.textContent = text;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/content/medals.js
  var MEDALS = {
    "first-light": {
      bot: 10.425,
      gold: 10.74,
      silver: 11.99,
      bronze: 14.08
    },
    "thumb-school": {
      bot: 14.608,
      gold: 15.05,
      silver: 16.8,
      bronze: 19.73
    },
    "sunset-run": {
      bot: 29.267,
      gold: 30.15,
      silver: 33.66,
      bronze: 39.52
    },
    "cloud-arc": {
      bot: 19.583,
      gold: 20.18,
      silver: 22.53,
      bronze: 26.44
    },
    "hook": {
      bot: 23.017,
      gold: 23.71,
      silver: 26.47,
      bronze: 31.08
    },
    "skyfall": {
      bot: 31.65,
      gold: 32.6,
      silver: 36.4,
      bronze: 42.73
    },
    "side-switch": {
      bot: 31.6,
      gold: 32.55,
      silver: 36.34,
      bronze: 42.66
    },
    "crosswind": {
      bot: 33.808,
      gold: 34.83,
      silver: 38.88,
      bronze: 45.65
    },
    "spiral": {
      bot: 25.25,
      gold: 26.01,
      silver: 29.04,
      bronze: 34.09
    },
    "pulse": {
      bot: 36.9,
      gold: 38.01,
      silver: 42.44,
      bronze: 49.82
    },
    "serpentine": {
      bot: 29.458,
      gold: 30.35,
      silver: 33.88,
      bronze: 39.77
    },
    "free-fall": {
      bot: 29.9,
      gold: 30.8,
      silver: 34.39,
      bronze: 40.37
    },
    "needle": {
      bot: 36.667,
      gold: 37.77,
      silver: 42.17,
      bronze: 49.51
    },
    "neon-finale": {
      bot: 31.45,
      gold: 32.4,
      silver: 36.17,
      bronze: 42.46
    }
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/ui/screens.js
  var esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
  var medalClass = (m) => "m" + (m || 0);
  var shortDate = (iso) => iso && iso.length >= 10 ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.` : "";
  var hoursLeft = (ms) => {
    const h = Math.floor(ms / 36e5), m = Math.floor(ms / 6e4) % 60;
    return h > 0 ? `${h} h ${m} min` : `${m} min`;
  };
  var rgb = (c) => `rgb(${c.map((v) => Math.round(v * 255)).join(",")})`;
  var medalName = (m) => [
    t("result.noMedal"),
    t("result.bronze"),
    t("result.silver"),
    t("result.gold")
  ][m || 0];
  function createScreens(root, actions) {
    let current2 = null;
    let lastData = null;
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-action]");
      if (!b || !root.contains(b)) return;
      actions.click?.();
      actions[b.dataset.action]?.(b.dataset.arg, b);
    });
    root.addEventListener("input", (e) => {
      const el = e.target;
      if (el.dataset && el.dataset.setting) actions.setting?.(el.dataset.setting, Number(el.value));
    });
    function mount(html, name) {
      root.querySelectorAll(".screen").forEach((el2) => el2.remove());
      if (!html) {
        current2 = null;
        return;
      }
      const wrap = document.createElement("div");
      wrap.innerHTML = html;
      const el = wrap.firstElementChild;
      el.dataset.screen = name;
      root.appendChild(el);
      current2 = name;
    }
    const stars = (n) => "\u2605".repeat(n) + "\u2606".repeat(3 - n);
    function topBar(d) {
      const lv = d.level;
      return `<div class="topbar">
      <button class="pill level" data-action="openProgress" aria-label="${esc(t("menu.progress"))}">
        <b>${lv.level}</b><span class="xpbar"><i style="width:${Math.round(lv.into / lv.need * 100)}%"></i></span>
      </button>
      <span class="pill stars">\u2605 ${d.stars}/${MAX_STARS}</span>
      <button class="pill coins" data-action="openWardrobe" aria-label="${esc(t("menu.wardrobe"))}"><i class="coin"></i>${esc(formatNumber(d.save.wallet.coins))}</button>
    </div>`;
    }
    function menu(d) {
      const save = d.save;
      const sel = d.selected;
      const doneCount = d.states.filter((st) => st.finished).length;
      const missions = (save.daily.missions || []).map((m) => `<div class="mission${m.done ? " done" : ""}"><span>${esc(missionText(m))}</span><span class="mbar"><i style="width:${Math.round(m.progress / m.target * 100)}%"></i></span></div>`).join("");
      return `<section class="screen menu">
      ${topBar(d)}
      <div class="menu-head"><div class="logo">DRIFTLINE</div><div class="tagline">${esc(t("tagline"))}</div></div>
      <button class="btn big pulse" data-action="play" data-arg="${sel}">${esc(t("menu.play"))}<small>${esc(t(`course.${sel}.name`))}</small></button>
      <button class="btn alt map-btn" data-action="openMap">${esc(t("menu.map"))}<small>${esc(t("menu.mapSub", {
        n: doneCount,
        total: COURSES.length
      }))}</small></button>
      ${save.active ? `<button class="btn ghosty" data-action="continueRun">${esc(t("menu.continue"))}</button>` : ""}
      <div class="row-buttons">
        <button class="btn ghosty" data-action="openWardrobe">${esc(t("menu.wardrobe"))}</button>
        <button class="btn ghosty" data-action="openProgress">${esc(t("menu.progress"))}</button>
        <button class="btn ghosty" data-action="openBoards">${esc(t("menu.boards"))}</button>
        ${save.boxes.pending > 0 ? `<button class="btn alt pulse" data-action="openBox">${esc(t("menu.box", {
        n: save.boxes.pending
      }))}</button>` : ""}
      </div>
      ${d.daily ? `<div class="cards"><button class="card wide daily" data-action="daily">
          <b>${esc(t("menu.daily"))} \xB7 ${esc(shortDate(d.daily.record.date))}</b>
          <span class="desc">${esc(t("menu.dailyDesc", {
        h: hoursLeft(d.daily.msLeft)
      }))}</span>
          <span class="best"><i class="medal ${medalClass(d.daily.record.medal)}"></i>${d.daily.record.best > 0 ? esc(t("menu.dailyBest", {
        t: formatTime(d.daily.record.best)
      })) : esc(t("menu.noBest"))}</span>
        </button></div>` : ""}
      <div class="rival-row"><span>${esc(t("menu.rival"))}</span><div class="seg">${[
        "none",
        "easy",
        "medium",
        "hard"
      ].map((l) => `<button class="${(d.rival || "none") === l ? "on" : ""}" data-action="rival" data-arg="${l}">${esc(l === "none" ? t("menu.rivalNone") : t("rival." + l))}</button>`).join("")}</div></div>
      <button class="missions-card" data-action="openProgress"><b>${esc(t("menu.missions"))}</b>${missions}</button>
      ${d.endlessOpen ? `<div class="cards">
        <button class="card wide" data-action="endless">
          <b>${esc(t("menu.endless"))}</b>
          <span class="desc">${esc(t("menu.endlessDesc"))}</span>
          <span class="best">${save.endless.best > 0 ? esc(t("menu.endlessBest", {
        m: formatNumber(save.endless.best)
      })) : ""}</span>
        </button>
      </div>` : ""}
      ${doneCount === COURSES.length ? `<div class="note">${esc(t("menu.allDone"))}</div>` : ""}
      <div class="menu-foot">
        ${d.hardcoreOpen ? `<button class="btn ghosty" data-action="hardcore" data-arg="${sel}">${esc(t("menu.hardcore"))}<small>${esc(t("menu.hardcoreDesc"))}</small></button>` : "<span></span>"}
        <button class="icon-btn" data-action="openSettings" aria-label="${esc(t("menu.settings"))}">\u2699</button>
      </div>
      ${d.saveNote ? `<div class="note">${esc(d.saveNote)}</div>` : ""}
    </section>`;
    }
    function missionText(m) {
      if (m.type === "medal") return t("mission.medal" + m.target);
      if (m.type === "rival") return t("mission.rival" + m.target);
      return t("mission." + m.type, {
        n: formatNumber(m.target)
      });
    }
    function tapStart() {
      return `<section class="screen tap-start" data-action="play" data-arg="first-light">
      <div class="logo">DRIFTLINE</div>
      <button class="btn huge pulse" data-action="play" data-arg="first-light">${esc(t("menu.tapToStart"))}</button>
    </section>`;
    }
    function pause(d = {}) {
      const tips = [
        "tips.high" + (d.device === "touch" ? "Touch" : "Keys"),
        "tips.curve",
        "tips.land",
        "tips.speed"
      ];
      return `<section class="screen dim">
      <div class="panel">
        <div class="title">${esc(t("pause.title"))}</div>
        <div class="tips"><b>${esc(t("tips.title"))}</b><ul>${tips.map((k) => `<li>${esc(t(k))}</li>`).join("")}</ul></div>
        <button class="btn big" data-action="resume">${esc(t("pause.resume"))}</button>
        <button class="btn alt" data-action="restart">${esc(t("pause.restart"))}</button>
        <button class="btn ghosty" data-action="openSettings">${esc(t("pause.settings"))}</button>
        <button class="btn ghosty" data-action="menu">${esc(t("pause.menu"))}</button>
      </div>
    </section>`;
    }
    function result(d) {
      if (d.mode === "endless") {
        return `<section class="screen result">
        <div class="center">
          <div class="kicker">${esc(t("result.distance"))}</div>
          <div class="big-time">${esc(formatNumber(d.distance))} m</div>
          ${d.newBest ? `<div class="banner">${esc(t("result.endlessBest"))}</div>` : `<div class="hint-line">${esc(t("menu.endlessBest", {
          m: formatNumber(d.best)
        }))}</div>`}
          <div class="chips">${chips(d)}</div>
          ${rewards(d)}
        </div>
        <div class="result-actions">
          <button class="btn huge" data-action="again">${esc(t("result.again"))}</button>
          <button class="btn ghosty" data-action="menu">${esc(t("result.menu"))}</button>
          ${d.boxesPending ? `<button class="btn alt" data-action="openBox">\u{1F381}</button>` : '<button class="btn ghosty" data-action="openSettings">\u2699</button>'}
        </div>
      </section>`;
      }
      if (!d.won) {
        return `<section class="screen result">
        <div class="center">
          <div class="kicker">${esc(t("result.over"))}</div>
          <div class="hint-line">${esc(d.reason === "time" ? t("result.timeout") : t("result.fell"))}</div>
          <div class="chips">${chips(d)}</div>
          ${rewards(d)}
        </div>
        <div class="result-actions">
          <button class="btn huge" data-action="again">${esc(t("result.again"))}</button>
          <button class="btn ghosty" data-action="menu">${esc(t("result.menu"))}</button>
        </div>
      </section>`;
      }
      const m = d.medal;
      const toNext = d.toNext ? `<div class="hint-line">${esc(t("result.toNext", {
        t: d.toNext.gap.toFixed(2),
        medal: medalName(d.toNext.medal)
      }))}</div>` : "";
      const lastNote = d.isLast ? `<div class="hint-line">${esc(t("result.lastCourse"))}</div>` : d.firstDone ? `<div class="hint-line">${esc(t("result.firstDone"))}</div>` : "";
      return `<section class="screen result">
      <div class="center">
        <div class="kicker">${esc(d.dailyDate ? t("result.dailyDone", {
        d: shortDate(d.dailyDate)
      }) : t(`course.${d.courseId}.name`))} \xB7 ${esc(t("result.finish"))}</div>
        ${m ? `<div class="medal-big ${medalClass(m)}"><span>${esc(medalName(m))}</span></div>` : ""}
        <div class="big-time" data-count="${d.time}">${esc(formatTime(d.time))}</div>
        ${d.newBest ? `<div class="banner">${esc(t("result.newBest"))}</div>` : d.best ? `<div class="hint-line">${esc(t("result.best", {
        t: formatTime(d.best)
      }))}</div>` : ""}
        ${toNext}
        ${d.rival ? `<div class="hint-line rival-line ${d.rival.won ? "won" : ""}">${esc(d.rival.won ? t("result.rivalWin", {
        level: t("rival." + d.rival.level)
      }) : t("result.rivalLose", {
        level: t("rival." + d.rival.level),
        t: d.rival.gap.toFixed(2)
      }))}${d.rival.bonus ? " \xB7 " + esc(t("result.rivalBonus", {
        n: d.rival.bonus
      })) : ""}</div>` : ""}
        ${d.rank ? `<div class="hint-line small">${esc(t("result.rank", {
        n: d.rank
      }))}</div>` : ""}
        <div class="chips">${chips(d)}</div>
        ${rewards(d)}
        ${d.nextLocked ? `<div class="hint-line">\u{1F512} ${esc(t("menu.needPrev"))}</div>` : ""}
        ${lastNote}
      </div>
      <div class="result-actions">
        <button class="btn huge" data-action="again">${esc(t("result.again"))}</button>
        ${d.nextId ? `<button class="btn alt" data-action="next" data-arg="${d.nextId}">${esc(t("result.next"))}</button>` : ""}
        ${d.boxesPending ? `<button class="btn alt" data-action="openBox">\u{1F381} ${esc(t("result.openBox"))}</button>` : ""}
        <button class="btn ghosty" data-action="menu">${esc(t("result.menu"))}</button>
      </div>
    </section>`;
    }
    function rewards(d) {
      const r = d.report;
      if (!r) return "";
      const offerDouble = !d.doubled && r.xp > 0 && d.canReward;
      const lvBefore = levelFromXp(r.xpBefore), lvAfter = levelFromXp(r.xpAfter);
      const from = lvAfter.level > lvBefore.level ? 0 : Math.round(lvBefore.into / lvBefore.need * 100);
      const to = Math.round(lvAfter.into / lvAfter.need * 100);
      const items = [];
      for (const l of r.levelUps) items.push(`<span class="chip hot">${esc(t("result.levelUp", {
        n: l.level
      }))}</span>`);
      for (const id of r.missionsDone) items.push(`<span class="chip good">\u2713 ${esc(missionText(r.missions.find((m) => m.id === id)))}</span>`);
      for (const a of r.achievements) items.push(`<span class="chip hot">\u{1F3C6} ${esc(t("ach." + a.id))}</span>`);
      for (const id of d.opened || []) items.push(`<span class="chip good">\u{1F513} ${esc(t(`course.${id}.name`))}</span>`);
      if (r.box) items.push(`<span class="chip hot">\u{1F381} ${esc(t("result.box"))}</span>`);
      return `<div class="rewards">
      <div class="reward-row"><span class="coin-gain"><i class="coin"></i>+${esc(formatNumber(r.coins))}</span><span class="xp-gain">+${esc(formatNumber(r.xp))} XP</span></div>
      <div class="xp-line"><b>${lvAfter.level}</b><span class="xpbar big"><i style="--from:${from}%;--to:${to}%"></i></span></div>
      ${offerDouble ? `<button class="btn alt small-btn" data-action="doubleXp">${esc(t("result.doubleXp"))}<small>${esc(t("result.doubleXpNote"))}</small></button>` : d.doubled ? `<div class="hint-line small">\u2713 ${esc(t("result.doubled"))}</div>` : ""}
      ${items.length ? `<div class="chips">${items.join("")}</div>` : ""}
    </div>`;
    }
    function chips(d) {
      const list = [
        [
          t("result.topSpeed"),
          Math.round(d.topSpeed) + " m/s"
        ],
        [
          t("result.perfects"),
          d.perfects
        ],
        [
          t("result.combo"),
          "\xD7" + d.bestCombo
        ],
        [
          t("result.points"),
          formatNumber(d.points)
        ],
        [
          t("result.coins"),
          d.coinsPicked
        ]
      ];
      if (d.falls) list.push([
        t("result.falls"),
        d.falls
      ]);
      return list.map(([k, v]) => `<span class="chip">${esc(k)}<b>${esc(v)}</b></span>`).join("");
    }
    function settings(d) {
      const s = d.save.settings;
      const toggle = (key, label) => `<div class="row"><span>${esc(label)}</span><button class="toggle${s[key] ? " on" : ""}" data-action="toggle" data-arg="${key}">${esc(s[key] ? t("settings.on") : t("settings.off"))}</button></div>`;
      const seg = (key, options) => `<div class="seg">${options.map(([v, label]) => `<button class="${s[key] === v ? "on" : ""}" data-action="choose" data-arg="${key}:${v}">${esc(label)}</button>`).join("")}</div>`;
      return `<section class="screen dim">
      <div class="panel">
        <div class="title">${esc(t("settings.title"))}</div>
        <div class="row"><span>${esc(t("settings.music"))}</span><input type="range" min="0" max="1" step="0.05" value="${s.music}" data-setting="music" aria-label="${esc(t("settings.music"))}"></div>
        <div class="row"><span>${esc(t("settings.sfx"))}</span><input type="range" min="0" max="1" step="0.05" value="${s.sfx}" data-setting="sfx" aria-label="${esc(t("settings.sfx"))}"></div>
        ${d.canVibrate ? toggle("haptics", t("settings.haptics")) : ""}
        <div class="row"><span>${esc(t("settings.view"))}</span>${seg("view", [
        [
          "ego",
          t("settings.view.ego")
        ],
        [
          "chase",
          t("settings.view.chase")
        ]
      ])}</div>
        ${toggle("calm", t("settings.calm"))}
        <div class="row"><span>${esc(t("settings.travel"))}</span><input type="range" min="0.08" max="0.32" step="0.01" value="${s.travel}" data-setting="travel" aria-label="${esc(t("settings.travel"))}"></div>
        <div class="row"><span>${esc(t("settings.deadzone"))}</span><input type="range" min="0" max="0.06" step="0.005" value="${s.deadzone}" data-setting="deadzone" aria-label="${esc(t("settings.deadzone"))}"></div>
        ${d.device === "touch" ? toggle("freeLook", t("settings.freeLook")) : ""}
        <div class="row"><span>${esc(t("settings.quality"))}</span>${seg("quality", [
        [
          "auto",
          t("settings.quality.auto")
        ],
        [
          "high",
          t("settings.quality.high")
        ],
        [
          "medium",
          t("settings.quality.medium")
        ],
        [
          "low",
          t("settings.quality.low")
        ]
      ])}</div>
        <div class="row"><span>${esc(t("settings.lang"))}</span>${seg("lang", [
        [
          "auto",
          t("settings.lang.auto")
        ],
        [
          "de",
          "DE"
        ],
        [
          "en",
          "EN"
        ]
      ])}</div>
        <button class="btn big" data-action="closeSettings">${esc(t("settings.close"))}</button>
        ${d.confirmReset ? `<div class="row"><span>${esc(t("settings.resetConfirm"))}</span></div><div class="row"><button class="btn ghosty" data-action="resetNo">${esc(t("settings.resetNo"))}</button><button class="btn" data-action="resetYes">${esc(t("settings.resetYes"))}</button></div>` : `<button class="small-link" data-action="resetAsk">${esc(t("settings.reset"))}</button>`}
        ${d.mock ? `<button class="small-link" data-action="devPanel">${esc(t("settings.devPanel"))}</button>` : ""}
        <span class="version" data-action="versionTap">DRIFTLINE ${esc(d.version)}</span>
      </div>
    </section>`;
    }
    function swatch(it) {
      const look = it.look;
      if (look.trail) return `<i class="swatch" style="background:linear-gradient(90deg,${look.trail.map((c, k, a) => `${rgb(c)} ${k / a.length * 100}% ${(k + 1) / a.length * 100}%`).join(",")})"></i>`;
      if (look.board) return `<i class="swatch" style="background:${rgb(look.board)};box-shadow:inset 0 -6px 0 ${rgb(look.glow)},0 0 10px ${rgb(look.glow)}"></i>`;
      return `<i class="swatch" style="background:${rgb(look.suit)}"></i>`;
    }
    function lockText(it, d) {
      const u = it.unlock;
      if (u.type === "coins") return t("wardrobe.price", {
        n: formatNumber(u.cost)
      });
      if (u.type === "level") return t("wardrobe.lockLevel", {
        n: u.level
      });
      if (u.type === "achievement") return t("wardrobe.lockAch", {
        name: t("ach." + u.id)
      });
      if (u.type === "box") return t("wardrobe.lockBox");
      return "";
    }
    function wardrobe(d) {
      const c = d.save.cosmetics;
      const tabs = [
        "board",
        "suit",
        "trail",
        "flag"
      ].map((cat) => `<button class="${d.cat === cat ? "on" : ""}" data-action="wardrobeCat" data-arg="${cat}">${esc(t("wardrobe.cat." + cat))}</button>`).join("");
      const grid = itemsIn(d.cat).map((it) => {
        const owned = isOwned(c, it.id), eq = isEquipped(c, it.id);
        return `<button class="item${d.selected === it.id ? " selected" : ""}${owned ? "" : " locked"}" data-action="wardrobeSelect" data-arg="${it.id}" style="--rar:${RARITY_COLOR[it.rarity]}">
        ${swatch(it)}<b>${esc(t("item." + it.id))}</b>
        <small>${eq ? "\u2713 " + esc(t("wardrobe.equipped")) : owned ? esc(t("wardrobe.owned")) : esc(lockText(it, d))}</small>
      </button>`;
      }).join("");
      let action = "";
      const sel = d.selected && itemById.get(d.selected);
      if (sel) {
        const owned = isOwned(c, sel.id);
        if (owned && isEquipped(c, sel.id)) action = `<button class="btn ghosty" disabled>\u2713 ${esc(t("wardrobe.equipped"))}</button>`;
        else if (owned) action = `<button class="btn big" data-action="wardrobeEquip" data-arg="${sel.id}">${esc(t("wardrobe.equip"))}</button>`;
        else if (sel.unlock.type === "coins") {
          const can = d.save.wallet.coins >= sel.unlock.cost;
          action = can ? `<button class="btn big" data-action="wardrobeBuy" data-arg="${sel.id}">${esc(t("wardrobe.buy", {
            n: formatNumber(sel.unlock.cost)
          }))}</button>` : `<div class="hint-line">${esc(t("wardrobe.needCoins", {
            n: formatNumber(sel.unlock.cost - d.save.wallet.coins)
          }))}</div>`;
        } else action = `<div class="hint-line">\u{1F512} ${esc(lockText(sel, d))}</div>`;
      }
      return `<section class="screen wardrobe">
      <div class="topbar"><span class="title small">${esc(t("menu.wardrobe"))}</span><span class="pill coins"><i class="coin"></i>${esc(formatNumber(d.save.wallet.coins))}</span></div>
      <div class="stage-space"></div>
      <div class="panel wide">
        <div class="seg tabs">${tabs}</div>
        <div class="items">${grid}</div>
        <div class="w-action">${sel ? `<span class="w-name" style="color:${RARITY_COLOR[sel.rarity]}">${esc(t("item." + sel.id))} \xB7 ${esc(t("rarity." + sel.rarity))}</span>` : `<span class="w-name">${esc(t("wardrobe.pick"))}</span>`}${action}</div>
        <div class="hint-line small">${esc(t("wardrobe.earned", {
        n: c.owned.length,
        total: ITEMS.length
      }))}</div>
        <button class="btn ghosty" data-action="closeWardrobe">${esc(t("settings.close"))}</button>
      </div>
    </section>`;
    }
    function progress(d) {
      const tab = d.tab;
      const tabs = [
        "missions",
        "achievements"
      ].map((k) => `<button class="${tab === k ? "on" : ""}" data-action="progressTab" data-arg="${k}">${esc(t("progress." + k))}</button>`).join("");
      let body;
      if (tab === "missions") {
        body = (d.save.daily.missions || []).map((m) => `<div class="mission big${m.done ? " done" : ""}">
        <span>${m.done ? "\u2713 " : ""}${esc(missionText(m))}</span>
        <span class="mbar"><i style="width:${Math.round(m.progress / m.target * 100)}%"></i></span>
        <small>${esc(formatNumber(m.progress))}/${esc(formatNumber(m.target))} \xB7 <i class="coin"></i>${m.coins} \xB7 ${m.xp} XP</small>
      </div>`).join("") + `<div class="hint-line small">${esc(t("progress.newTomorrow"))}</div>
      <div class="streak">${STREAK_REWARDS.map((c, i) => `<span class="day${i < (d.save.streak.count - 1) % 7 + 1 && d.save.streak.count ? " got" : ""}"><b>${i + 1}</b>${i === 6 ? "\u{1F381}" : c}</span>`).join("")}</div>`;
      } else {
        body = `<div class="ach-grid">${ACHIEVEMENTS.map((a) => {
          const got = !!d.save.achievements.unlocked[a.id];
          const v = Math.min(a.target, a.value(d.save) || 0);
          return `<div class="ach${got ? " got" : ""}"><b>${got ? "\u{1F3C6} " : ""}${esc(t("ach." + a.id))}</b><small>${esc(t("achd." + a.id, {
            n: formatNumber(a.target)
          }))}</small>
          ${got ? "" : `<span class="mbar"><i style="width:${Math.round(v / a.target * 100)}%"></i></span>`}<small><i class="coin"></i>${a.coins}${a.item ? " + " + esc(t("item." + a.item)) : ""}</small></div>`;
        }).join("")}</div>`;
      }
      return `<section class="screen dim">
      <div class="panel wide">
        <div class="title small">${esc(t("menu.progress"))} \xB7 ${esc(t("progress.level", {
        n: d.level.level
      }))}</div>
        <div class="seg tabs">${tabs}</div>
        <div class="progress-body">${body}</div>
        <button class="btn ghosty" data-action="closeProgress">${esc(t("settings.close"))}</button>
      </div>
    </section>`;
    }
    function boards(d) {
      const tabs = [
        "course",
        "daily",
        "endless"
      ].map((k) => `<button class="${d.tab === k ? "on" : ""}" data-action="boardsTab" data-arg="${k}">${esc(t("boards." + k))}</button>`).join("");
      let body = "";
      const rowHtml = (rank, name, value, me) => `<div class="lb-row${me ? " me" : ""}"><b>${rank}</b><span>${esc(name)}</span><em>${esc(value)}</em></div>`;
      if (d.tab === "course" || d.tab === "daily") {
        body += `<div class="lb-head">${esc(d.tab === "course" ? t(`course.${d.courseId}.name`) : t("menu.daily") + " \xB7 " + shortDate(d.date || ""))} \xB7 ${esc(t("boards.mine"))}</div>`;
        body += d.rows.length ? d.rows.map((r, i) => rowHtml(i + 1, r.kind === "me" ? t("boards.you") : t("rival.bot", {
          level: t("rival." + r.level)
        }), formatTime(r.time), r.kind === "me")).join("") : `<div class="hint-line">${esc(t("boards.empty"))}</div>`;
      } else {
        body += `<div class="lb-head">${esc(t("boards.endlessMine"))}</div>`;
        body += d.endless.length ? d.endless.map((e, i) => rowHtml(i + 1, t("boards.you"), formatNumber(e.m) + " m", i === 0)).join("") : `<div class="hint-line">${esc(t("boards.empty"))}</div>`;
      }
      if (d.tab !== "course") {
        body += `<div class="lb-head">${esc(t("boards.world"))}</div>`;
        const w = d.world;
        if (d.loading || !w) body += `<div class="hint-line small">${esc(t("boards.loading"))}</div>`;
        else if (w.status === "youtube") body += `<div class="hint-line small">${esc(t("boards.youtube"))}</div>`;
        else if (w.status === "unavailable" || w.status === "unsupported") body += `<div class="hint-line small">${esc(t("boards.unavailable"))}</div>`;
        else if (w.status === "error") body += `<div class="hint-line small">${esc(t("boards.error"))}</div>`;
        else {
          if (w.example) body += `<div class="hint-line small">${esc(t("boards.example"))}</div>`;
          if (w.status === "readonly") body += `<div class="hint-line small">${esc(t("boards.readonly"))}</div>`;
          body += w.rows.length ? w.rows.map((r, i) => rowHtml(i + 1, r.isMe ? t("boards.you") : r.name || t("boards.someone"), d.tab === "endless" ? formatNumber(r.value) + " m" : formatTime(r.value), r.isMe)).join("") : `<div class="hint-line">${esc(t("boards.empty"))}</div>`;
        }
        body += `<div class="hint-line small">${esc(t("boards.scopeNote"))}</div>`;
      }
      return `<section class="screen dim">
      <div class="panel wide">
        <div class="title small">${esc(t("boards.title"))}</div>
        <div class="seg tabs">${tabs}</div>
        <div class="progress-body">${body}</div>
        <button class="btn ghosty" data-action="closeBoards">${esc(t("settings.close"))}</button>
      </div>
    </section>`;
    }
    function dialogHtml(kind, d) {
      if (kind === "streak") {
        return `<div class="dialog-layer"><div class="panel dialog" role="dialog" aria-modal="true">
        <div class="title small">${esc(t("streak.title", {
          n: d.day
        }))}</div>
        <div class="streak">${STREAK_REWARDS.map((c, i) => `<span class="day${i < d.day ? " got" : ""}${i === d.day - 1 ? " now" : ""}"><b>${i + 1}</b>${i === 6 ? "\u{1F381}" : c}</span>`).join("")}</div>
        <div class="hint-line">${esc(d.box ? t("streak.box", {
          n: d.coins
        }) : t("streak.coins", {
          n: d.coins
        }))}</div>
        <button class="btn big pulse" data-action="claimStreak">${esc(t("streak.claim"))}</button>
      </div></div>`;
      }
      if (kind === "box") {
        const it = d.item;
        return `<div class="dialog-layer"><div class="panel dialog" role="dialog" aria-modal="true">
        <div class="title small">${esc(t("box.title"))}</div>
        ${it ? `<div class="box-item" style="--rar:${RARITY_COLOR[it.rarity]}">${swatch(it)}<b>${esc(t("item." + it.id))}</b><small>${esc(t("rarity." + it.rarity))}</small></div>` : `<div class="box-item"><i class="coin big"></i><b>+${d.coins}</b></div>`}
        <button class="btn big" data-action="closeDialog">${esc(t("box.ok"))}</button>
      </div></div>`;
      }
      return "";
    }
    const MAP_ROW = 104;
    const mapX = (i) => 50 + 30 * Math.sin(i * 1.15);
    function courseMap(d) {
      const save = d.save;
      const rows = COURSES.length;
      const height = rows * MAP_ROW;
      const pts = COURSES.map((c2, i) => `${mapX(i).toFixed(1)},${(i * MAP_ROW + MAP_ROW / 2).toFixed(0)}`).join(" ");
      const doneUpTo = d.states.reduce((n, st2, i) => st2.finished ? i : n, -1);
      const donePts = COURSES.slice(0, doneUpTo + 2).map((c2, i) => `${mapX(i).toFixed(1)},${(i * MAP_ROW + MAP_ROW / 2).toFixed(0)}`).join(" ");
      const nodes = COURSES.map((c2, i) => {
        const st2 = d.states[i];
        const rec2 = save.courses[c2.id];
        const medal = rec2 && rec2.medal || 0;
        const cls = [
          "node",
          st2.open ? st2.finished ? "done" : "open" : "locked",
          "m" + medal,
          i === d.current ? "current" : "",
          c2.id === d.selected ? "selected" : ""
        ].join(" ");
        return `<button class="${cls}" style="left:${mapX(i).toFixed(1)}%;top:${i * MAP_ROW + MAP_ROW / 2}px" data-action="mapSelect" data-arg="${c2.id}" aria-label="${esc(String(i + 1) + " " + t(`course.${c2.id}.name`))}">
        <b>${st2.open ? i + 1 : "\u{1F512}"}</b>
        ${st2.open ? `<span class="node-stars">${stars(medal)}</span>` : ""}
      </button>`;
      }).join("");
      const sel = COURSES.findIndex((c2) => c2.id === d.selected);
      const c = COURSES[sel];
      const rec = save.courses[c.id];
      const st = d.states[sel];
      const best = rec && rec.best > 0 ? t("menu.best", {
        t: formatTime(rec.best)
      }) : rec && rec.old && rec.old.best > 0 ? t("menu.oldBest", {
        t: formatTime(rec.old.best)
      }) : t("menu.noBest");
      const m = MEDALS[c.id];
      return `<section class="screen map">
      <div class="map-head">
        <button class="btn ghosty small-btn" data-action="closeMap">\u2190 ${esc(t("map.back"))}</button>
        <b>${esc(t("map.title"))}</b>
        <span class="pill stars">\u2605 ${d.stars}/${MAX_STARS}</span>
      </div>
      <div class="map-path" style="height:${height}px">
        <svg class="map-line" viewBox="0 0 100 ${height}" preserveAspectRatio="none" aria-hidden="true">
          <polyline points="${pts}" class="todo"/>
          ${doneUpTo >= 0 ? `<polyline points="${donePts}" class="done"/>` : ""}
        </svg>
        ${nodes}
      </div>
      <div class="map-sheet">
        <div class="sheet-title"><span class="num">${String(sel + 1).padStart(2, "0")}</span> ${esc(t(`course.${c.id}.name`))} <span class="stars-line">${stars(rec && rec.medal || 0)}</span></div>
        <div class="desc">${esc(t(`course.${c.id}.desc`))}</div>
        <div class="best"><i class="medal ${medalClass(rec && rec.medal)}"></i>${esc(best)}${m ? ` \xB7 <span class="gold-time">${esc(t("map.goldTime", {
        t: formatTime(m.gold)
      }))}</span>` : ""}</div>
        ${d.note ? `<div class="hint-line">\u{1F512} ${esc(d.note)}</div>` : ""}
        <div class="sheet-buttons">
          <button class="btn big" data-action="play" data-arg="${c.id}" ${st.open ? "" : "disabled"}>${esc(t("menu.play"))}</button>
          ${st.finished ? `<button class="btn ghosty" data-action="hardcore" data-arg="${c.id}">${esc(t("menu.hardcore"))}</button>` : ""}
        </div>
      </div>
    </section>`;
    }
    const builders = {
      menu,
      tapStart,
      pause,
      result,
      settings,
      wardrobe,
      progress,
      boards,
      map: courseMap
    };
    return {
      get current() {
        return current2;
      },
      show(name, data = {}) {
        lastData = data;
        mount(builders[name](data), name);
        if (name === "result") countUp(root.querySelector(".big-time[data-count]"));
      },
      hide() {
        mount(null);
      },
      dialog(kind, data) {
        root.querySelector(".dialog-layer")?.remove();
        const wrap = document.createElement("div");
        wrap.innerHTML = dialogHtml(kind, data);
        if (wrap.firstElementChild) root.appendChild(wrap.firstElementChild);
      },
      closeDialog() {
        root.querySelector(".dialog-layer")?.remove();
      },
      refresh() {
        if (current2) this.show(current2, lastData);
      }
    };
  }
  function countUp(el) {
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = Number(el.dataset.count);
    const t0 = performance.now(), dur = 700;
    const tick2 = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      el.textContent = formatTime(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1 && el.isConnected) requestAnimationFrame(tick2);
    };
    requestAnimationFrame(tick2);
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/ui/fx.js
  function createFx(canvas) {
    const ctx = canvas.getContext("2d");
    let w = 1, h = 1, dpr = 1;
    const lines = [];
    const confetti = [];
    let flash = {
      a: 0,
      color: "255,255,255"
    };
    let lastFlash = -1;
    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = Math.max(1, canvas.clientWidth);
      h = Math.max(1, canvas.clientHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    function spawnLine() {
      const a = Math.random() * Math.PI * 2;
      lines.push({
        a,
        r: 0.35 + Math.random() * 0.2,
        len: 0.06 + Math.random() * 0.1,
        v: 1.6 + Math.random() * 1.6,
        life: 1
      });
    }
    return {
      resize,
      // Flash at most 3× per second (photosensitivity guideline).
      flash(color = "255,255,255", strength = 0.35, now = performance.now()) {
        if (now - lastFlash < 340) return;
        lastFlash = now;
        flash = {
          a: strength,
          color
        };
      },
      confetti(n = 140) {
        const colors = [
          "#ff3d9a",
          "#ffe066",
          "#5ff6ff",
          "#ff9a3d",
          "#7b3dff",
          "#ffffff"
        ];
        for (let i = 0; i < n; i++) {
          confetti.push({
            x: w * (0.2 + Math.random() * 0.6),
            y: h * 0.35 + Math.random() * 40,
            vx: (Math.random() - 0.5) * 520,
            vy: -250 - Math.random() * 520,
            rot: Math.random() * 6,
            vr: (Math.random() - 0.5) * 14,
            size: 6 + Math.random() * 7,
            color: colors[i % colors.length],
            life: 2.6 + Math.random()
          });
        }
      },
      clear() {
        lines.length = 0;
        confetti.length = 0;
        flash.a = 0;
      },
      // speed in m/s; calm = reduced motion
      draw(dt, speed, calm) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        const k = Math.max(0, Math.min(1, (speed - 70) / 30));
        if (k > 0 && !calm) {
          const want = Math.floor(k * 40);
          while (lines.length < want) spawnLine();
        }
        const cx = w / 2, cy = h * 0.45, R = Math.hypot(w, h) * 0.55;
        ctx.lineCap = "round";
        for (let i = lines.length - 1; i >= 0; i--) {
          const l = lines[i];
          l.r += l.v * dt;
          l.life -= dt * 1.4;
          if (l.r > 1.1 || l.life <= 0 || k === 0) {
            lines.splice(i, 1);
            continue;
          }
          const r0 = l.r * R, r1 = (l.r + l.len) * R;
          ctx.strokeStyle = `rgba(255,255,255,${0.12 + 0.35 * k * l.life})`;
          ctx.lineWidth = 1.5 + k * 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(l.a) * r0, cy + Math.sin(l.a) * r0);
          ctx.lineTo(cx + Math.cos(l.a) * r1, cy + Math.sin(l.a) * r1);
          ctx.stroke();
        }
        if (k > 0) {
          const g = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.35, cx, cy, R);
          g.addColorStop(0, "rgba(255,61,154,0)");
          g.addColorStop(1, `rgba(255,61,154,${0.22 * k})`);
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }
        if (flash.a > 0.01) {
          ctx.fillStyle = `rgba(${flash.color},${flash.a})`;
          ctx.fillRect(0, 0, w, h);
          flash.a *= Math.exp(-dt * 9);
        }
        for (let i = confetti.length - 1; i >= 0; i--) {
          const c = confetti[i];
          c.vy += 900 * dt;
          c.vx *= Math.exp(-dt * 1.2);
          c.vy *= Math.exp(-dt * 0.8);
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.rot += c.vr * dt;
          c.life -= dt;
          if (c.life <= 0 || c.y > h + 30) {
            confetti.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(c.rot);
          ctx.fillStyle = c.color;
          ctx.globalAlpha = Math.min(1, c.life);
          ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
          ctx.restore();
        }
        return lines.length > 0 || confetti.length > 0 || flash.a > 0.01;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/core/physics.js
  function createRunState(course, opts = {}) {
    const sp = course.start.spawn;
    const f = forwardOf(sp.heading);
    return {
      physics: PHYSICS_VERSION,
      x: sp.x,
      y: sp.y + FOOT,
      z: sp.z,
      vx: f.x * START_SPEED,
      vy: 0,
      vz: f.z * START_SPEED,
      yaw: sp.heading,
      autoYaw: opts.autoYaw !== false,
      time: 0,
      remainder: 0,
      status: "playing",
      contact: START,
      segment: -1,
      along: 0,
      transfer: null,
      airTime: 0,
      maxSpeed: START_SPEED,
      events: [],
      prev: null,
      respawns: 0
    };
  }
  var speedOf = (s) => Math.hypot(s.vx, s.vy, s.vz);
  var groundSpeedOf = (s) => Math.hypot(s.vx, s.vz);
  function autoTurn(s, course) {
    const ground = Math.hypot(s.vx, s.vz);
    if (ground < 1) return 0;
    let want = headingOf(s.vx, s.vz);
    const r = s.contact >= 0 ? course.ramps[s.contact] : null;
    if (r && course.csSteer) {
      want = rampPoint(r, Math.min(r.length, s.along + ground * YAW_LEAD), 0).h;
    } else if (r && r.turn) {
      const ahead = rampPoint(r, Math.min(r.length, s.along + ground * YAW_LEAD), 0).h;
      want += clamp(wrapAngle(ahead - rampPoint(r, s.along, 0).h), -0.6, 0.6);
    }
    return clamp(wrapAngle(want - s.yaw) * YAW_GAIN, -1, 1);
  }
  var candidates = [];
  var wallCandidates = [];
  function wallHit(course, ox, oy, oz, tx, ty, tz) {
    let best = null;
    const dx = tx - ox, dz = tz - oz;
    for (const w of queryWalls(course, ox, oz, tx, tz, wallCandidates)) {
      const ex = w.bx - w.ax, ez = w.bz - w.az;
      const den = dx * ez - dz * ex;
      if (Math.abs(den) < 1e-12) continue;
      const qx = w.ax - ox, qz = w.az - oz;
      const t2 = (qx * ez - qz * ex) / den;
      const u = (qx * dz - qz * dx) / den;
      if (t2 < 0 || t2 > 1 || u < 0 || u > 1 || best && t2 >= best.t) continue;
      const y = oy + (ty - oy) * t2;
      const top = w.top0 + (w.top1 - w.top0) * u, bot = w.bot0 + (w.bot1 - w.bot0) * u;
      if (y >= top - 0.05 || y <= bot) continue;
      best = {
        t: t2,
        w
      };
    }
    return best;
  }
  function tick(s, input, course) {
    const previousContact = s.contact;
    const startX = s.x, startZ = s.z;
    s.time += DT;
    const turn = s.autoYaw ? autoTurn(s, course) : clamp(input.turn || 0, -1, 1);
    s.yaw += turn * TURN_RATE * DT;
    const steer = clamp(input.steer || 0, -1, 1);
    const sign = Math.sign(steer);
    const nx = Math.cos(s.yaw) * sign, nz = -Math.sin(s.yaw) * sign;
    const projection = s.vx * nx + s.vz * nz;
    const cap = previousContact >= 0 && course.csSteer ? FACE_CAP : AIR_CAP;
    const add = Math.min(AIR_ACCEL * DT * Math.abs(steer), Math.max(0, cap - projection));
    s.vx += nx * add;
    s.vz += nz * add;
    s.vy -= GRAVITY * DT;
    const ground = Math.hypot(s.vx, s.vz);
    if (course.speedCap !== false && ground > SPEED_CAP) {
      const k = (ground - (ground - SPEED_CAP) * CAP_DRAG * DT) / ground;
      s.vx *= k;
      s.vz *= k;
    }
    const speedBefore = speedOf(s);
    let ox = s.x, oy = s.y, oz = s.z;
    let remaining = DT, contact = AIR;
    for (let bump = 0; bump < BUMPS && remaining > 1e-7; bump++) {
      const tx = ox + s.vx * remaining, ty = oy + s.vy * remaining, tz = oz + s.vz * remaining;
      let hit = null, best = 2, hx = 0, hz = 0;
      for (const p of querySurfaces(course, ox, oz, tx, tz, candidates)) {
        const a = oy - surfaceHeight(p, ox, oz), b = ty - surfaceHeight(p, tx, tz);
        if (a >= -0.12 && b < FOOT && a > b + 1e-10) {
          const t2 = clamp((a - FOOT) / (a - b), 0, 1);
          const x = ox + (tx - ox) * t2, z = oz + (tz - oz) * t2;
          if (t2 < best && surfaceContains(p, x, z)) {
            best = t2;
            hit = p;
            hx = x;
            hz = z;
          }
        }
      }
      const wh = wallHit(course, ox, oy, oz, tx, ty, tz);
      if (wh && (!hit || wh.t < best)) {
        let nx2 = wh.w.nx, nz2 = wh.w.nz;
        if (s.vx * nx2 + s.vz * nz2 > 0) {
          nx2 = -nx2;
          nz2 = -nz2;
        }
        const into2 = s.vx * nx2 + s.vz * nz2;
        s.vx -= nx2 * into2;
        s.vz -= nz2 * into2;
        if (-into2 > 3) s.events.push({
          type: "wall",
          impact: -into2
        });
        ox += (tx - ox) * wh.t + nx2 * 0.02;
        oy += (ty - oy) * wh.t;
        oz += (tz - oz) * wh.t + nz2 * 0.02;
        remaining *= 1 - wh.t;
        continue;
      }
      if (!hit) {
        ox = tx;
        oy = ty;
        oz = tz;
        break;
      }
      const into = s.vx * hit.nx + s.vy * hit.ny + s.vz * hit.nz;
      if (into < 0) {
        s.vx -= hit.nx * into;
        s.vy -= hit.ny * into;
        s.vz -= hit.nz * into;
      }
      contact = hit.index;
      ox = hx;
      oy = surfaceHeight(hit, hx, hz) + FOOT + 1e-6;
      oz = hz;
      remaining *= 1 - best;
      if (best === 0 && remaining > 0) {
        ox += s.vx * remaining;
        oy += s.vy * remaining;
        oz += s.vz * remaining;
        remaining = 0;
      }
    }
    s.x = ox;
    s.y = oy;
    s.z = oz;
    s.contact = AIR;
    for (const p of querySurfaces(course, s.x, s.z, s.x, s.z, candidates)) {
      if ((p.index === contact || p.index === previousContact) && surfaceContains(p, s.x, s.z) && Math.abs(s.y - surfaceHeight(p, s.x, s.z) - FOOT) < 0.13 && s.vy - p.slope * s.vx - p.grade * s.vz < 0.5) {
        s.contact = p.index;
        break;
      }
    }
    if (course.seamHold && s.contact === AIR && previousContact >= 0) {
      for (const p of querySurfaces(course, s.x, s.z, s.x, s.z, candidates)) {
        if (p.index !== previousContact || !surfaceContains(p, s.x, s.z)) continue;
        const gap = s.y - surfaceHeight(p, s.x, s.z) - FOOT;
        if (gap < -0.12 || gap > 0.2) continue;
        const v = s.vx * p.nx + s.vy * p.ny + s.vz * p.nz;
        s.vx -= v * p.nx;
        s.vy -= v * p.ny;
        s.vz -= v * p.nz;
        s.y = surfaceHeight(p, s.x, s.z) + FOOT + 1e-6;
        s.contact = previousContact;
        break;
      }
    }
    const airBefore = s.airTime;
    s.airTime = s.contact === AIR ? s.airTime + DT : 0;
    s.maxSpeed = Math.max(s.maxSpeed, speedOf(s));
    updateRoute(s, course, previousContact, speedBefore, airBefore);
    if (s.contact === GOAL || throughGoal(course, startX, startZ, s)) {
      s.status = "won";
      s.events.push({
        type: "finish",
        time: s.time
      });
      return;
    }
    if (isLost(s, course)) {
      s.status = "fell";
      s.events.push({
        type: "fell",
        segment: s.segment
      });
      return;
    }
    if (s.time >= TIME_LIMIT) s.status = "timeout";
  }
  function updateRoute(s, course, previousContact, speedBefore, airBefore) {
    const ramps = course.ramps;
    if (s.contact >= 0) {
      if (s.contact !== s.segment || s.transfer) {
        const r = ramps[s.contact];
        const along = rampNearest(r, s.x, s.z, -1);
        const speed = speedOf(s);
        if (s.contact !== s.segment) {
          s.events.push({
            type: "land",
            ramp: s.contact,
            along,
            speedBefore,
            speed,
            airTime: airBefore,
            impact: speedBefore - speed
          });
          s.landing = {
            ramp: s.contact,
            along,
            speed
          };
        }
        s.segment = s.contact;
        s.along = along;
        s.transfer = null;
      } else {
        s.along = rampNearest(ramps[s.segment], s.x, s.z, s.along);
      }
    } else if (s.segment >= 0 && ramps[s.segment]) {
      const r = ramps[s.segment];
      if (!s.transfer) {
        s.along = rampNearest(r, s.x, s.z, s.along);
        if (previousContact >= 0 && s.contact === AIR) s.events.push({
          type: "takeoff",
          ramp: s.segment,
          along: s.along
        });
        if (s.contact === AIR && s.along >= r.length - 12) s.transfer = {
          from: s.segment,
          x: s.x,
          z: s.z
        };
      }
    }
  }
  var GOAL_ARCH = {
    along: 8,
    height: 34
  };
  function throughGoal(course, x0, z0, s) {
    const g = course.goal;
    if (!g || !course.finishArch) return false;
    const f = forwardOf(g.heading);
    const a0 = (x0 - g.x) * f.x + (z0 - g.z) * f.z, a1 = (s.x - g.x) * f.x + (s.z - g.z) * f.z;
    if (!(a0 < GOAL_ARCH.along && a1 >= GOAL_ARCH.along)) return false;
    const lateral = (s.x - g.x) * f.z - (s.z - g.z) * f.x;
    return Math.abs(lateral) <= g.width / 2 + 2 && s.y >= g.y - 3 && s.y <= g.y + GOAL_ARCH.height;
  }
  function isLost(s, course) {
    const ramps = course.ramps;
    const b = course.bounds;
    if (s.x < b.minX - 400 || s.x > b.maxX + 400 || s.z < b.minZ - 400 || s.z > b.maxZ + 400) return true;
    if (s.contact !== AIR) return false;
    if (s.airTime > 8) return true;
    const cur = ramps[s.segment];
    const next = ramps[s.segment + 1];
    if (!cur) return s.y < Math.min(course.start.y, ramps[0] ? ramps[0].minY : course.start.y) - 30;
    if (!s.transfer && Math.abs(rampLateral(cur, s.along, s.x, s.z)) > cur.width / 2 && s.y < rampPoint(cur, s.along, cur.width / 2).y - 4) return true;
    if (s.transfer && next) {
      let target = next, sn = rampNearest(next, s.x, s.z);
      const after = ramps[s.segment + 2];
      if (after && sn > next.length - 1) {
        target = after;
        sn = rampNearest(after, s.x, s.z);
      }
      const ref = sn < 0.5 ? Math.min(target.length, 80) : sn;
      if (s.y < rampPoint(target, ref, target.width / 2).y - 8) return true;
    }
    if (s.transfer && !next && course.goal && s.y < course.goal.y - 15) return true;
    const nextLow = next ? next.minY : course.goal ? course.goal.y : -Infinity;
    return s.y < Math.min(cur.minY, nextLow) - 30;
  }
  function step(s, input, course, elapsed = DT) {
    if (s.status !== "playing") return s;
    elapsed = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
    const accepted = Math.min(elapsed, MAX_FRAME);
    s.time += elapsed - accepted;
    s.remainder += accepted;
    while (s.remainder >= DT && s.status === "playing") {
      s.prev = {
        x: s.x,
        y: s.y,
        z: s.z,
        yaw: s.yaw
      };
      tick(s, typeof input === "function" ? input(s) : input, course);
      s.remainder -= DT;
    }
    return s;
  }
  function respawn(s, course, index = s.segment) {
    const ramps = course.ramps;
    s.events.length = 0;
    s.status = "playing";
    s.transfer = null;
    s.airTime = 0;
    s.respawns++;
    s.prev = null;
    if (index < 0 || !ramps[index]) {
      const time = s.time, respawns = s.respawns, autoYaw = s.autoYaw;
      Object.assign(s, createRunState(course, {
        autoYaw
      }), {
        time,
        respawns
      });
      return s;
    }
    const r = ramps[index];
    const bot = course.botProfile && course.botProfile.landings[index];
    if (bot) {
      Object.assign(s, {
        x: bot.x,
        y: bot.y,
        z: bot.z,
        vx: bot.vx,
        vy: bot.vy,
        vz: bot.vz,
        yaw: bot.yaw,
        along: bot.along
      });
    } else {
      const along = clamp(s.landing && s.landing.ramp === index ? s.landing.along : 10, 8, Math.max(8, r.length - 90));
      const speed = Math.max(START_SPEED, s.landing && s.landing.ramp === index ? s.landing.speed * 0.9 : 0);
      const p = rampPoint(r, along, r.line >= 0 ? 8 : -8);
      const f = forwardOf(p.h);
      const grade = rampPoint(r, Math.min(r.length, along + 1), 0).y - rampPoint(r, along, 0).y;
      Object.assign(s, {
        x: p.x,
        y: p.y + FOOT + 1e-6,
        z: p.z,
        vx: f.x * speed,
        vy: grade * speed,
        vz: f.z * speed,
        yaw: p.h,
        along
      });
    }
    s.contact = index;
    s.segment = index;
    s.landing = {
      ramp: index,
      along: s.along,
      speed: groundSpeedOf(s)
    };
    return s;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/core/bot.js
  var BOT_SKILLS = {
    hard: {
      look: 0.65,
      minLook: 25,
      gain: 0.9,
      damp: 0.7,
      line: 1
    },
    medium: {
      look: 0.6,
      minLook: 25,
      gain: 0.8,
      damp: 0.7,
      line: 1,
      lag: 0.1,
      wobble: 3,
      wobbleRate: 0.7
    },
    easy: {
      look: 0.55,
      minLook: 22,
      gain: 0.7,
      damp: 0.65,
      line: 1,
      lag: 0.22,
      wobble: 6,
      wobbleRate: 0.45
    }
  };
  function botTarget(s, course, skill = BOT_SKILLS.hard) {
    const ramps = course.ramps;
    const speed = groundSpeedOf(s);
    const ahead = Math.max(skill.minLook, speed * skill.look);
    if (s.segment < 0) {
      const r2 = ramps[0];
      return rampPoint(r2, Math.min(r2.length, 30), r2.line * skill.line);
    }
    const r = ramps[s.segment];
    const next = ramps[s.segment + 1];
    if (!s.transfer && !(next && s.along > r.length - 8)) {
      const wob = skill.wobble ? Math.sin(s.time * skill.wobbleRate * Math.PI * 2 + r.index * 1.7) * skill.wobble : 0;
      return rampPoint(r, Math.min(r.length, s.along + ahead), r.line * skill.line + wob);
    }
    if (next) {
      if (!s.transfer) return rampPoint(next, 0, next.line * skill.line);
      const along = (s.x - next.x) * Math.sin(next.heading) + (s.z - next.z) * Math.cos(next.heading);
      const s0 = along > 0 ? rampNearest(next, s.x, s.z, -1) : along;
      return rampPoint(next, Math.min(next.length, Math.max(0, s0 + ahead)), next.line * skill.line);
    }
    const g = course.goal;
    if (!g) return rampPoint(r, r.length, r.line * skill.line);
    const f = {
      x: Math.sin(g.heading),
      z: Math.cos(g.heading)
    };
    const into = Math.min(80, g.length * 0.5);
    return {
      x: g.x + f.x * into,
      y: g.y,
      z: g.z + f.z * into,
      h: g.heading
    };
  }
  function botSteer(s, course, skill = BOT_SKILLS.hard) {
    const p = botTarget(s, course, skill);
    const c = Math.cos(p.h), sn = Math.sin(p.h);
    const side = (p.x - s.x) * c - (p.z - s.z) * sn;
    const sideSpeed = s.vx * c - s.vz * sn;
    return clamp(side * skill.gain - sideSpeed * skill.damp, -1, 1);
  }
  function botInput(course, skill = BOT_SKILLS.hard) {
    if (!skill.lag) return (s) => ({
      steer: botSteer(s, course, skill)
    });
    let out = 0, lastTime = null;
    return (s) => {
      const want = botSteer(s, course, skill);
      const dt = lastTime === null ? 0 : Math.max(0, s.time - lastTime);
      lastTime = s.time;
      out += (want - out) * Math.min(1, dt / skill.lag);
      return {
        steer: out
      };
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/core/validate.js
  var SIM_DT = 1 / 60;
  function profileCourse(course, skill = BOT_SKILLS.hard) {
    const s = createRunState(course);
    const landings = [];
    const input = botInput(course, skill);
    let topSpeed = 0;
    let pending = null;
    const path = [];
    let tick2 = 0;
    while (s.status === "playing" && s.time < 180) {
      step(s, input, course, SIM_DT);
      if (tick2++ % 6 === 0) path.push({
        x: s.x,
        y: s.y,
        z: s.z,
        air: s.contact === -1,
        seg: s.segment,
        transfer: !!s.transfer
      });
      topSpeed = Math.max(topSpeed, groundSpeedOf(s));
      for (const e of s.events) {
        if (e.type === "land" && !landings[e.ramp]) pending = {
          ramp: e.ramp,
          at: s.time + 0.25
        };
      }
      s.events.length = 0;
      if (pending && s.time >= pending.at && s.contact === pending.ramp) {
        landings[pending.ramp] = snapshot(s);
        pending = null;
      }
    }
    return {
      ok: s.status === "won",
      time: s.time,
      status: s.status,
      landings,
      topSpeed,
      respawns: 0,
      path
    };
  }
  function snapshot(s) {
    return {
      x: s.x,
      y: s.y,
      z: s.z,
      vx: s.vx,
      vy: s.vy,
      vz: s.vz,
      yaw: s.yaw,
      along: s.along,
      speed: groundSpeedOf(s)
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/content/medal-rule.js
  var MEDAL_FACTORS = {
    gold: 1.03,
    silver: 1.15,
    bronze: 1.35
  };
  function medalFor(time, medals) {
    if (!medals || !(time > 0)) return 0;
    return time <= medals.gold ? 3 : time <= medals.silver ? 2 : time <= medals.bronze ? 1 : 0;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/content/generator.js
  var SIM_DT2 = 1 / 60;
  var MAX_TRIES = 6;
  function rampShape(rng, i, ease = 0) {
    const k = 1 - ease;
    const d = i * k;
    const flow = i > 4 && rng.next() < Math.min(0.3, i * 0.02) * k;
    const cornered = !flow && i > 1 && rng.next() < Math.min(0.75, 0.25 + d * 0.03);
    const corner = cornered ? Math.round(rng.sign() * (12 + Math.min(48, d * 1.6)) * k) : 0;
    const lineSize = Math.round(rng.range(8, 14));
    return {
      length: flow ? rng.int(380, 480) : rng.int(280, 400),
      width: Math.round(34 + 76 * Math.exp(-d / 14) + 12 * ease),
      profile: flow ? "flow" : "kick",
      shift: flow || corner ? 0 : Math.round(rng.sign() * rng.range(0, 6 + Math.min(14, d * 0.6))),
      turn: flow ? Math.round(rng.sign() * (15 + Math.min(60, d * 2))) : 0,
      flight: (0.8 + 0.6 * (1 - Math.exp(-d / 20))) * (1 - 0.3 * ease) + rng.range(0, 0.2),
      // where on the face the landing is aimed; sharp corners ride on the corner's side
      line: Math.abs(corner) >= 25 ? Math.sign(corner) * lineSize : lineSize,
      corner
    };
  }
  var FIRST_RAMP = {
    length: 320,
    width: 110,
    profile: "kick",
    shift: 10,
    turn: 0
  };
  var SAFE_SHAPE = {
    length: 280,
    width: 120,
    profile: "kick",
    shift: 0,
    turn: 0,
    flight: 1,
    line: 12,
    corner: 0
  };
  function cloneRun(s) {
    return {
      ...s,
      events: [],
      transfer: s.transfer && {
        ...s.transfer
      },
      landing: s.landing && {
        ...s.landing
      },
      prev: null
    };
  }
  function snapshot2(s) {
    return {
      x: s.x,
      y: s.y,
      z: s.z,
      vx: s.vx,
      vy: s.vy,
      vz: s.vz,
      yaw: s.yaw,
      along: s.along,
      speed: groundSpeedOf(s)
    };
  }
  function flightPoint(course, from, flight, governor = true) {
    const s = cloneRun(from);
    const ride2 = botInput(course);
    const input = (st) => st.transfer ? {
      steer: 0
    } : ride2(st);
    const limit = s.time + 30;
    let airborneAt = 0;
    while (s.status === "playing" && s.time < limit) {
      step(s, input, course, SIM_DT2);
      if (s.transfer && !airborneAt) airborneAt = s.time;
      if (!airborneAt) continue;
      const maxFall = Math.max(2, Math.min(45, 45 - (groundSpeedOf(s) - 80) * 0.7));
      if (s.time - airborneAt >= flight || governor && -s.vy > maxFall) return s;
    }
    return null;
  }
  function rideTo(course, from, index) {
    const s = cloneRun(from);
    const r = course.ramps[index];
    const input = botInput(course);
    const limit = s.time + 40;
    let pendingAt = 0;
    while (s.status === "playing" && s.time < limit) {
      step(s, input, course, SIM_DT2);
      for (const e of s.events) if (e.type === "land" && e.ramp === index) pendingAt = s.time + 0.25;
      s.events.length = 0;
      if (s.segment > index) return null;
      if (pendingAt && s.time >= pendingAt && s.contact === index) {
        if (s.along > Math.min(r.length - 80, r.length * 0.5)) return null;
        return survivesToEnd(course, s, r) ? {
          state: s,
          snap: snapshot2(s)
        } : null;
      }
    }
    return null;
  }
  function firstTouch(course, from, index) {
    const s = cloneRun(from);
    const input = botInput(course);
    const limit = s.time + 30;
    while (s.status === "playing" && s.time < limit) {
      step(s, input, course, SIM_DT2);
      for (const e of s.events) if (e.type === "land" && e.ramp === index) return e.along;
      s.events.length = 0;
      if (s.segment > index) return null;
    }
    return null;
  }
  var MAX_HOP = 4;
  function survivesToEnd(course, from, r) {
    const s = cloneRun(from);
    const input = botInput(course);
    const limit = s.time + 15;
    while (s.status === "playing" && s.time < limit) {
      step(s, input, course, SIM_DT2);
      if (s.segment === r.index && s.along < r.length - 10 && s.y - rampPoint(r, s.along, 0).y > MAX_HOP) return false;
      if (s.along >= r.length - 10) return true;
    }
    return false;
  }
  function createGeneratedCourse(seed, opts = {}) {
    const course = createCourse({
      id: opts.id || "endless",
      y: 600,
      ramps: [],
      goal: null
    });
    course.endless = !opts.length;
    course.seed = seed;
    course.botProfile = {
      ok: true,
      landings: [],
      time: 0
    };
    const rng = createRng("ramps:" + seed);
    let bot = null;
    function addFirst() {
      appendRamp(course, FIRST_RAMP);
      const s = createRunState(course);
      const input = botInput(course);
      let pendingAt = 0;
      while (s.status === "playing" && s.time < 30) {
        step(s, input, course, SIM_DT2);
        for (const e of s.events) if (e.type === "land" && e.ramp === 0) pendingAt = s.time + 0.25;
        s.events.length = 0;
        if (pendingAt && s.time >= pendingAt && s.contact === 0) break;
      }
      bot = s;
      course.botProfile.landings[0] = snapshot2(s);
    }
    function* tryShape(i, shape) {
      const prev = course.ramps[i - 1];
      const { corner = 0, flight, ...rest } = shape;
      const p = flightPoint(course, bot, flight);
      yield;
      if (!p) return false;
      const descent = RIDGE_DESCENT * Math.max(0, Math.min(1, (150 - groundSpeedOf(p)) / 40));
      const heading = prev.exit.heading + corner * Math.PI / 180;
      const found = yield* settleSteps(course, bot, i, prev, heading, {
        ...rest,
        descent
      }, p);
      if (!found) return false;
      appendRamp(course, found.params);
      bot = found.res.state;
      course.botProfile.landings[i] = found.res.snap;
      return true;
    }
    function* addRamp() {
      const i = course.ramps.length;
      if (i === 0) {
        addFirst();
        return true;
      }
      for (let attempt = 0; attempt < MAX_TRIES; attempt++) {
        if (yield* tryShape(i, rampShape(rng, i + (opts.offset || 0), attempt / MAX_TRIES))) return true;
      }
      for (const flight of [
        0.5,
        0.35,
        0.7,
        0.25
      ]) {
        if (yield* tryShape(i, {
          ...SAFE_SHAPE,
          flight
        })) return true;
      }
      course.stuck = true;
      const v = bot ? groundSpeedOf(bot) : 60;
      setGoal(course, {
        gap: v * 0.6,
        side: 12,
        drop: 10,
        width: 220,
        length: Math.max(300, v * 5)
      });
      return false;
    }
    let job = null;
    course.committed = 0;
    const now = () => typeof performance !== "undefined" ? performance.now() : Date.now();
    course.ensureAhead = (segment, ahead = 3, budget = Infinity) => {
      const want = opts.length ? Math.min(opts.length, segment + 1 + ahead) : segment + 1 + ahead;
      const t0 = now();
      while (!course.stuck && (job || course.committed < want)) {
        if (!job) job = addRamp();
        const r = job.next();
        if (r.done) {
          job = null;
          if (r.value) course.committed = course.ramps.length;
        }
        if (now() - t0 >= budget) break;
      }
      return course.committed;
    };
    function placeGoal() {
      const last = course.ramps[course.ramps.length - 1];
      const p = bot && flightPoint(course, bot, 0.9);
      if (!p) {
        setGoal(course, {
          width: 160,
          length: 300
        });
        return;
      }
      const h = headingOf(p.vx, p.vz), f = forwardOf(h);
      const ex = p.x - f.x * 30, ez = p.z - f.z * 30;
      const xf = forwardOf(last.exit.heading), xr = rightOf(last.exit.heading);
      const dx = ex - last.exit.x, dz = ez - last.exit.z;
      setGoal(course, {
        gap: dx * xf.x + dz * xf.z,
        side: dx * xr.x + dz * xr.z,
        drop: last.exit.y - (p.y - 1),
        yaw: wrapAngle(h - last.exit.heading) * 180 / Math.PI,
        width: 160,
        length: 300
      });
    }
    course.ensureAhead(-1, opts.length || 3);
    if (opts.length && !course.stuck) placeGoal();
    return course;
  }
  function distanceOf(course, s) {
    let d = 0;
    for (let i = 0; i < s.segment && i < course.ramps.length; i++) d += course.ramps[i].length;
    if (s.segment >= 0) d += Math.min(s.along, course.ramps[s.segment].length);
    return Math.max(0, Math.floor(d));
  }
  function* settleSteps(course, bot, i, prev, heading, shape, p0) {
    let target = {
      x: p0.x,
      y: p0.y,
      z: p0.z
    };
    const descent = shape.descent ?? RIDGE_DESCENT;
    const arc = -p0.vy / Math.max(1, Math.hypot(p0.vx, p0.vz));
    const along = arc >= descent ? 14 : clamp(0.6 / (descent - arc), 3, 14);
    for (let round = 0; round < 10; round++) {
      const params = {
        ...shape,
        ...placeAt(prev, target, heading, shape, along)
      };
      appendRamp(course, params);
      const at = firstTouch(course, bot, i);
      yield;
      let res = null;
      if (at !== null && at >= 4 && at <= 45) res = rideTo(course, bot, i);
      const q = res ? null : passHeight(course, bot, target.y, i);
      removeLastRamp(course);
      yield;
      if (res && Math.abs(params.side) <= 90 && res.snap.speed >= 0.75 * groundSpeedOf(bot)) return {
        params,
        res
      };
      if (at !== null && at > 45) {
        const f = forwardOf(heading), d = at - 15;
        target = {
          x: target.x + f.x * d,
          y: target.y - (shape.descent ?? RIDGE_DESCENT) * d,
          z: target.z + f.z * d
        };
        continue;
      }
      if (!q) return null;
      if (q.wall) {
        target = {
          ...target,
          y: target.y - 2.5
        };
        continue;
      }
      const moved = Math.hypot(q.x - target.x, q.z - target.z);
      if (round > 3 && moved < 1) return null;
      target = {
        x: target.x + (q.x - target.x) * 0.8,
        y: target.y,
        z: target.z + (q.z - target.z) * 0.8
      };
    }
    return null;
  }
  function placeAt(prev, p, h, shape, along = 14) {
    const f = forwardOf(h), r = rightOf(h);
    const lateral = shape.line + shape.shift * smoothstep(along / shape.length);
    const ex = p.x - f.x * along - r.x * lateral;
    const ez = p.z - f.z * along - r.z * lateral;
    const ey = p.y - 1 + Math.abs(shape.line) * FACE_SLOPE + (shape.descent ?? RIDGE_DESCENT) * along;
    const xf = forwardOf(prev.exit.heading), xr = rightOf(prev.exit.heading);
    const dx = ex - prev.exit.x, dz = ez - prev.exit.z;
    return {
      gap: dx * xf.x + dz * xf.z,
      side: dx * xr.x + dz * xr.z,
      drop: prev.exit.y - ey,
      yaw: wrapAngle(h - prev.exit.heading) * 180 / Math.PI
    };
  }
  function passHeight(course, from, y, index) {
    const s = cloneRun(from);
    const input = botInput(course);
    const limit = s.time + 30;
    let airborne = false;
    while (s.status === "playing" && s.time < limit) {
      const py = s.y;
      step(s, input, course, SIM_DT2);
      if (s.transfer) airborne = true;
      if (airborne && s.contact === index) return {
        x: s.x,
        z: s.z
      };
      if (airborne && s.events.some((e) => e.type === "wall")) return {
        x: s.x,
        z: s.z,
        wall: true
      };
      s.events.length = 0;
      if (airborne && py >= y && s.y < y && s.vy < 0) return {
        x: s.x,
        z: s.z
      };
      if (s.segment > index) return null;
    }
    return null;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/game/assist.js
  function assistWeight(course, s) {
    const a = course.spec.assist;
    if (!a) return 0;
    const total = routeLength(course) || 1;
    let done = 0;
    for (let i = 0; i < s.segment; i++) done += course.ramps[i].length;
    if (s.segment >= 0) done += s.along;
    const t2 = clamp(done / total, 0, 1);
    return a.from + (a.to - a.from) * t2;
  }
  function assistedSteer(course, s, playerSteer) {
    const w = assistWeight(course, s);
    if (w <= 0) return playerSteer;
    return clamp(playerSteer * (1 - w) + botSteer(s, course) * w, -1, 1);
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/game/ghost.js
  var GHOST_HZ = 5;
  var STEP = 0.5;
  var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function toBase64(bytes) {
    let out = "";
    for (let i = 0; i < bytes.length; i += 3) {
      const a = bytes[i], b = bytes[i + 1] ?? 0, c = bytes[i + 2] ?? 0;
      const n = a << 16 | b << 8 | c;
      out += B64[n >> 18 & 63] + B64[n >> 12 & 63];
      out += i + 1 < bytes.length ? B64[n >> 6 & 63] : "=";
      out += i + 2 < bytes.length ? B64[n & 63] : "=";
    }
    return out;
  }
  function fromBase64(str) {
    const clean = str.replace(/=+$/, "");
    const bytes = [];
    for (let i = 0; i < clean.length; i += 4) {
      const n = B64.indexOf(clean[i]) << 18 | B64.indexOf(clean[i + 1]) << 12 | (B64.indexOf(clean[i + 2] ?? "A") & 63) << 6 | B64.indexOf(clean[i + 3] ?? "A") & 63;
      bytes.push(n >> 16 & 255);
      if (i + 2 < clean.length) bytes.push(n >> 8 & 255);
      if (i + 3 < clean.length) bytes.push(n & 255);
    }
    return bytes;
  }
  function createGhostRecorder() {
    const points = [];
    let next = 0;
    return {
      points,
      // Call every physics frame with the run time; keeps one sample per 1/HZ s.
      sample(time, x, y, z) {
        while (time >= next) {
          points.push([
            x,
            y,
            z
          ]);
          next += 1 / GHOST_HZ;
        }
      }
    };
  }
  function encodeGhost(points) {
    if (!points.length) return "";
    const [x0, y0, z0] = points[0];
    const bytes = [];
    let px = x0, py = y0, pz = z0;
    for (let i = 1; i < points.length; i++) {
      const p = points[i];
      for (const [k, prev] of [
        [
          0,
          px
        ],
        [
          1,
          py
        ],
        [
          2,
          pz
        ]
      ]) {
        const q = Math.max(-127, Math.min(127, Math.round((p[k] - prev) / STEP)));
        bytes.push(q & 255);
      }
      px += (bytes[bytes.length - 3] << 24 >> 24) * STEP;
      py += (bytes[bytes.length - 2] << 24 >> 24) * STEP;
      pz += (bytes[bytes.length - 1] << 24 >> 24) * STEP;
    }
    return [
      "g1",
      x0.toFixed(2),
      y0.toFixed(2),
      z0.toFixed(2),
      toBase64(bytes)
    ].join("|");
  }
  function decodeGhost(str) {
    if (typeof str !== "string" || !str.startsWith("g1|")) return null;
    const parts = str.split("|");
    if (parts.length !== 5) return null;
    let x = Number(parts[1]), y = Number(parts[2]), z = Number(parts[3]);
    if (![
      x,
      y,
      z
    ].every(Number.isFinite)) return null;
    const bytes = fromBase64(parts[4]);
    const points = [
      [
        x,
        y,
        z
      ]
    ];
    for (let i = 0; i + 2 < bytes.length; i += 3) {
      x += (bytes[i] << 24 >> 24) * STEP;
      y += (bytes[i + 1] << 24 >> 24) * STEP;
      z += (bytes[i + 2] << 24 >> 24) * STEP;
      points.push([
        x,
        y,
        z
      ]);
    }
    return points;
  }
  function ghostAt(points, t2) {
    if (!points || points.length < 2) return null;
    const f = t2 * GHOST_HZ;
    const i = Math.floor(f);
    if (i >= points.length - 1) return {
      x: points.at(-1)[0],
      y: points.at(-1)[1],
      z: points.at(-1)[2],
      done: true,
      heading: 0
    };
    const u = f - i;
    const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
    const cr = (k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u * u * u);
    const dx = p2[0] - p1[0], dz = p2[2] - p1[2];
    return {
      x: cr(0),
      y: cr(1),
      z: cr(2),
      heading: Math.atan2(dx, dz),
      done: false
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/content/coins.js
  var PICK_RADIUS = 3.4;
  var ROW = 4;
  var ROW_SPACING = 7;
  var ROW_EVERY = 75;
  function rampCoins(r) {
    const out = [];
    for (let start = 45; start + ROW * ROW_SPACING < r.length - 25; start += ROW_EVERY) {
      for (let k = 0; k < ROW; k++) {
        const s = start + k * ROW_SPACING;
        const p = rampPoint(r, s, r.line + Math.sin(start * 0.05 + k * 0.9) * 2);
        out.push({
          x: p.x,
          y: p.y + 1.3,
          z: p.z,
          seg: r.index
        });
      }
    }
    return out;
  }
  function flightCoins(course) {
    const path = course.botProfile && course.botProfile.path;
    if (!path) return [];
    const out = [];
    let last = null;
    for (const p of path) {
      if (!p.transfer || !p.air || p.seg < 0) {
        last = null;
        continue;
      }
      if (last && Math.hypot(p.x - last.x, p.z - last.z) < 26) continue;
      out.push({
        x: p.x,
        y: p.y + 1,
        z: p.z,
        seg: p.seg,
        air: true
      });
      last = p;
    }
    return out;
  }
  function ensureCoins(course) {
    if (!course.coins) {
      course.coins = [];
      course.coinRamps = 0;
      if (!course.endless) course.coins.push(...flightCoins(course));
    }
    const upto = course.committed ?? course.ramps.length;
    while (course.coinRamps < upto) {
      course.coins.push(...rampCoins(course.ramps[course.coinRamps]));
      course.coinRamps++;
    }
    return course.coins;
  }
  function pickCoins(coins, taken, x, y, z, segment) {
    const got = [];
    for (let i = 0; i < coins.length; i++) {
      const c = coins[i];
      if (taken.has(i) || c.seg < segment - 1 || c.seg > segment + 1) continue;
      const dy = c.y - (y + 0.9);
      if (Math.abs(dy) < 3.2 && Math.hypot(c.x - x, c.z - z) < PICK_RADIUS) {
        taken.add(i);
        got.push(i);
      }
    }
    return got;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/game/run.js
  var AT_CAP = 0.97;
  var RESPAWN_DELAY = 0.35;
  var PERFECT_LOSS = 0.07;
  var HARD_LOSS = 0.15;
  var ENDLESS_LIVES = 3;
  function landingGrade(loss) {
    return loss < PERFECT_LOSS ? "perfect" : loss < HARD_LOSS ? "good" : "hard";
  }
  var comboMultiplier = (combo) => 1 + Math.min(combo, 8) * 0.5;
  function progressTrack(course, points) {
    const out = [];
    let seg = -1;
    for (const [x, , z] of points) {
      const next = course.ramps[seg + 1];
      if (next) {
        const signed = (x - next.x) * Math.sin(next.heading) + (z - next.z) * Math.cos(next.heading);
        if (signed > 0) {
          const along = rampNearest(next, x, z, -1);
          if (Math.abs(rampLateral(next, along, x, z)) < next.width) seg++;
        }
      }
      let d = 0;
      for (let i = 0; i < seg; i++) d += course.ramps[i].length;
      if (seg >= 0) d += Math.min(rampNearest(course.ramps[seg], x, z, -1), course.ramps[seg].length);
      out.push(Math.max(d, out.length ? out[out.length - 1] : 0));
    }
    return out;
  }
  function makeTrack(course, points, scale = 1) {
    return {
      points,
      progress: progressTrack(course, points),
      scale
    };
  }
  function trackDelta(track, p, t2) {
    const prog = track.progress;
    let i = 0;
    while (i < prog.length && prog[i] < p) i++;
    if (i >= prog.length) return null;
    const prev = i > 0 ? prog[i - 1] : 0;
    const frac = prog[i] > prev ? (p - prev) / (prog[i] - prev) : 0;
    const trackTime = Math.max(0, (i - 1 + frac) / GHOST_HZ) * track.scale;
    return t2 - trackTime;
  }
  function createRun(course, opts = {}) {
    const mode = opts.mode || "time";
    const s = createRunState(course);
    const recorder = createGhostRecorder();
    const ghost = opts.ghost ? makeTrack(course, opts.ghost) : null;
    const rival = opts.rival ? makeTrack(course, opts.rival.points, opts.rival.time / opts.rival.sourceTime) : null;
    const run = {
      course,
      mode,
      state: s,
      lives: mode === "endless" ? ENDLESS_LIVES : Infinity,
      phase: "riding",
      respawnIn: 0,
      combo: 0,
      bestCombo: 0,
      perfects: 0,
      points: 0,
      coins: ensureCoins(course),
      taken: /* @__PURE__ */ new Set(),
      coinsPicked: 0,
      topSpeed: 0,
      falls: 0,
      capStreak: 0,
      bestCapStreak: 0,
      atCap: false,
      recorder,
      ghost,
      events: [],
      get time() {
        return s.time;
      },
      get distance() {
        return distanceOf(course, s);
      }
    };
    const emit = (e) => run.events.push(e);
    function onPhysicsEvents() {
      for (const e of s.events) {
        if (e.type === "land") {
          const loss = e.speedBefore > 1 ? Math.max(0, 1 - e.speed / e.speedBefore) : 0;
          const grade = e.airTime < 0.25 ? "touch" : landingGrade(loss);
          if (grade === "perfect") {
            run.combo++;
            run.perfects++;
            run.bestCombo = Math.max(run.bestCombo, run.combo);
            const gain = Math.round(50 * comboMultiplier(run.combo - 1));
            run.points += gain;
            emit({
              type: "land",
              grade,
              loss,
              combo: run.combo,
              points: gain,
              ramp: e.ramp,
              impact: e.impact
            });
          } else if (grade === "touch") {
            emit({
              type: "land",
              grade,
              loss,
              combo: run.combo,
              points: 0,
              ramp: e.ramp,
              impact: e.impact
            });
          } else {
            const broke = run.combo > 0;
            run.combo = 0;
            const gain = grade === "good" ? 10 : 0;
            run.points += gain;
            emit({
              type: "land",
              grade,
              loss,
              combo: 0,
              points: gain,
              broke,
              ramp: e.ramp,
              impact: e.impact
            });
          }
        } else if (e.type === "takeoff") {
          emit({
            type: "takeoff",
            ramp: e.ramp
          });
        } else if (e.type === "wall") {
          if (e.impact > 15 && run.combo > 0) {
            run.combo = 0;
            emit({
              type: "wall",
              impact: e.impact,
              broke: true
            });
          } else emit({
            type: "wall",
            impact: e.impact,
            broke: false
          });
        }
      }
      s.events.length = 0;
    }
    function fell() {
      run.falls++;
      const broke = run.combo > 0;
      run.combo = 0;
      if (mode === "hardcore") {
        run.phase = "over";
        emit({
          type: "over",
          reason: "fell",
          broke
        });
        return;
      }
      if (mode === "endless") {
        run.lives--;
        if (run.lives <= 0) {
          run.phase = "over";
          emit({
            type: "over",
            reason: "lives",
            broke
          });
          return;
        }
      }
      run.phase = "respawning";
      run.respawnIn = RESPAWN_DELAY;
      emit({
        type: "fell",
        broke,
        lives: run.lives
      });
    }
    run.update = (dt, playerSteer = 0) => {
      if (run.phase === "finished" || run.phase === "over") return run;
      if (run.phase === "respawning") {
        run.respawnIn -= dt;
        s.time += dt;
        if (run.respawnIn <= 0) {
          respawn(s, course, s.segment);
          run.phase = "riding";
          emit({
            type: "respawn",
            segment: s.segment
          });
        }
        return run;
      }
      const steerOf = (st) => typeof playerSteer === "function" ? playerSteer(st) : playerSteer;
      const input = (st) => ({
        steer: course.spec.assist ? assistedSteer(course, st, steerOf(st)) : steerOf(st)
      });
      step(s, input, course, dt);
      onPhysicsEvents();
      recorder.sample(s.time, s.x, s.y, s.z);
      run.topSpeed = Math.max(run.topSpeed, groundSpeedOf(s));
      const atCap = groundSpeedOf(s) >= SPEED_CAP * AT_CAP;
      if (atCap && !run.atCap) emit({
        type: "cap"
      });
      run.atCap = atCap;
      run.capStreak = atCap ? run.capStreak + dt : 0;
      run.bestCapStreak = Math.max(run.bestCapStreak, run.capStreak);
      if (course.ensureAhead) {
        course.ensureAhead(s.segment, 3, opts.genBudget ?? 4);
        ensureCoins(course);
      }
      const got = pickCoins(run.coins, run.taken, s.x, s.y, s.z, s.segment);
      if (got.length) {
        run.coinsPicked += got.length;
        emit({
          type: "coin",
          count: got.length,
          total: run.coinsPicked
        });
      }
      if (s.status === "won") {
        run.phase = "finished";
        emit({
          type: "finish",
          time: s.time
        });
      } else if (s.status === "fell") {
        fell();
      } else if (s.status === "timeout") {
        run.phase = "over";
        emit({
          type: "over",
          reason: "time"
        });
      }
      return run;
    };
    run.ghostDelta = () => ghost && run.phase === "riding" ? trackDelta(ghost, distanceOf(course, s), s.time) : null;
    run.rivalDelta = () => rival && run.phase === "riding" ? trackDelta(rival, distanceOf(course, s), s.time) : null;
    run.nearFinish = () => {
      if (!course.goal || run.phase !== "riding") return false;
      const last = course.ramps.length - 1;
      if (s.segment !== last || !s.transfer) return false;
      const g = course.goal;
      const d = Math.hypot(g.x - s.x, g.z - s.z);
      return d / Math.max(20, groundSpeedOf(s)) < 0.9;
    };
    run.speed = () => speedOf(s);
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/systems/ads.js
  var AD_RULES = {
    firstAfter: 180,
    everyRuns: 3,
    minGap: 180,
    triggers: [
      "menu",
      "next"
    ]
  };
  function createAdPolicy(rules = AD_RULES) {
    const st = {
      rideTime: 0,
      runsSinceAd: 0,
      rideSinceAd: 0,
      shown: 0
    };
    return {
      state: st,
      // after every finished/ended run
      runEnded(seconds) {
        st.rideTime += seconds;
        st.rideSinceAd += seconds;
        st.runsSinceAd++;
      },
      // May an interstitial be shown at this moment?
      allowed(trigger) {
        if (!rules.triggers.includes(trigger)) return false;
        if (st.rideTime < rules.firstAfter) return false;
        if (st.runsSinceAd < rules.everyRuns) return false;
        if (st.shown > 0 && st.rideSinceAd < rules.minGap) return false;
        return true;
      },
      shown() {
        st.shown++;
        st.runsSinceAd = 0;
        st.rideSinceAd = 0;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/render/palettes.js
  var hex2 = (h) => [
    1,
    3,
    5
  ].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  function palette(p) {
    const out = {};
    for (const [k, v] of Object.entries(p)) out[k] = Array.isArray(v) ? v.map(hex2) : typeof v === "string" ? hex2(v) : v;
    return out;
  }
  var PALETTES = {
    sunrise: palette({
      skyTop: "#2a0b5e",
      skyMid: "#b0258f",
      horizon: "#ff8a4c",
      sun: "#ffd66b",
      sunEdge: "#ff4f8b",
      cloud: "#ffb08a",
      cloudShade: "#7a2a8c",
      fog: "#e76a8a",
      faces: [
        "#ff5fa2",
        "#ffa24c",
        "#ffdf5a"
      ],
      faceDark: "#5a1d6e",
      edge: "#fff2a8",
      ridge: "#ffffff",
      under: "#3a1250",
      start: "#4c2a7a",
      goal: "#ffe066",
      ghost: "#7df9ff"
    }),
    sunset: palette({
      skyTop: "#1b0640",
      skyMid: "#8e1f9b",
      horizon: "#ff5e62",
      sun: "#ffcf5c",
      sunEdge: "#ff3d7f",
      cloud: "#ff9a8b",
      cloudShade: "#5a1c7a",
      fog: "#d8508a",
      faces: [
        "#ff3d7f",
        "#ff8c42",
        "#c63dff"
      ],
      faceDark: "#3d0f5c",
      edge: "#7df9ff",
      ridge: "#fff7d6",
      under: "#2a0a45",
      start: "#3f2270",
      goal: "#ffe066",
      ghost: "#7df9ff"
    }),
    aurora: palette({
      skyTop: "#060b3a",
      skyMid: "#3a1d8f",
      horizon: "#ff6fb5",
      sun: "#c8fff4",
      sunEdge: "#5cf2d6",
      cloud: "#b69cff",
      cloudShade: "#2d1a6b",
      fog: "#7b5cd6",
      faces: [
        "#25e3c2",
        "#4f8bff",
        "#b45cff"
      ],
      faceDark: "#16205a",
      edge: "#ff6fd8",
      ridge: "#e9fffb",
      under: "#120d3d",
      start: "#2a2470",
      goal: "#7dffb0",
      ghost: "#ffd36e"
    }),
    midnight: palette({
      skyTop: "#03031c",
      skyMid: "#25106b",
      horizon: "#ff2fa0",
      sun: "#ff9be0",
      sunEdge: "#9b3dff",
      cloud: "#6a4bd8",
      cloudShade: "#160d45",
      fog: "#4a2a9c",
      faces: [
        "#3d5cff",
        "#a93dff",
        "#ff3dbb"
      ],
      faceDark: "#0e0f45",
      edge: "#3dfff0",
      ridge: "#ffffff",
      under: "#08082a",
      start: "#1f1a5c",
      goal: "#3dfff0",
      ghost: "#ffe066"
    }),
    ember: palette({
      skyTop: "#2b0420",
      skyMid: "#a3123f",
      horizon: "#ffb347",
      sun: "#fff1a8",
      sunEdge: "#ff5a1f",
      cloud: "#ffb070",
      cloudShade: "#6e1035",
      fog: "#e0573f",
      faces: [
        "#ff4e1f",
        "#ffb21f",
        "#ff1f6b"
      ],
      faceDark: "#4a0c22",
      edge: "#fff27a",
      ridge: "#ffffff",
      under: "#2e0716",
      start: "#4a1530",
      goal: "#fff27a",
      ghost: "#7df9ff"
    })
  };
  var PALETTE_ORDER = [
    "sunset",
    "aurora",
    "midnight",
    "ember",
    "sunrise"
  ];
  function paletteFor(name, fallbackIndex = 0) {
    return PALETTES[name] || PALETTES[PALETTE_ORDER[fallbackIndex % PALETTE_ORDER.length]];
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/content/daily.js
  var DAILY_RAMPS = 6;
  function createDailyCourse(date) {
    for (let variant = 0; variant < 5; variant++) {
      const seed = "daily:" + date + (variant ? ":" + variant : "");
      const offset = createRng("offset:" + date).int(3, 14);
      const course = createGeneratedCourse(seed, {
        id: "daily",
        length: DAILY_RAMPS,
        offset
      });
      if (course.stuck) continue;
      const profile = profileCourse(course);
      if (!profile.ok) continue;
      course.botProfile = {
        ...profile,
        landings: course.botProfile.landings.map((l, i) => l || profile.landings[i])
      };
      const rng = createRng(seed);
      const up = (t2) => Math.ceil(t2 * 100) / 100;
      course.spec = {
        id: "daily",
        date,
        seed,
        offset,
        palette: rng.pick(PALETTE_ORDER),
        song: rng.int(0, 4)
      };
      course.medals = {
        bot: profile.time,
        gold: up(profile.time * MEDAL_FACTORS.gold),
        silver: up(profile.time * MEDAL_FACTORS.silver),
        bronze: up(profile.time * MEDAL_FACTORS.bronze)
      };
      return course;
    }
    return null;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/game/rivals.js
  var SIM_DT3 = 1 / 60;
  var RIVAL_FACTOR = {
    easy: 1.3,
    medium: 1.12,
    hard: 1
  };
  var RIVAL_BONUS = {
    easy: 15,
    medium: 40,
    hard: 100
  };
  function ride(course, level2) {
    const run = createRun(course, {
      mode: "time",
      genBudget: Infinity
    });
    const input = botInput(course, BOT_SKILLS[level2]);
    while ((run.phase === "riding" || run.phase === "respawning") && run.time < 180) {
      run.update(SIM_DT3, (st) => input(st).steer);
      run.events.length = 0;
    }
    return {
      finished: run.phase === "finished",
      time: run.time,
      falls: run.falls,
      points: run.recorder.points
    };
  }
  function recordRival(course, level2, hardRide = null) {
    const hard = hardRide || ride(course, "hard");
    let own = level2 === "hard" ? hard : ride(course, level2);
    const ownLine = own.finished && own.falls === 0;
    if (!ownLine) own = hard;
    return {
      level: level2,
      time: Math.round(hard.time * RIVAL_FACTOR[level2] * 1e3) / 1e3,
      sourceTime: own.time,
      points: own.points,
      ownLine
    };
  }
  var rivalClock = (rival, t2) => t2 * rival.sourceTime / rival.time;
  function rivalFor(course, level2) {
    course.rivals = course.rivals || {};
    if (!course.rivals.hardRide) course.rivals.hardRide = ride(course, "hard");
    if (!course.rivals[level2]) course.rivals[level2] = recordRival(course, level2, course.rivals.hardRide);
    return course.rivals[level2];
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/render/camera.js
  var EYE = 1.6;
  var EGO_H_FOV = 1.75;
  var LEAN = 0.16;
  var MAX_TURN = 1.15;
  var MAX_PITCH = 0.5;
  function createCamera() {
    const cam = {
      mode: "ego",
      heading: 0,
      eyeY: 0,
      pitch: 0,
      air: 0,
      ready: false,
      fovReady: false,
      eye: [
        0,
        0,
        0
      ],
      target: [
        0,
        0,
        0
      ],
      up: [
        0,
        1,
        0
      ],
      fov: 1.2,
      lookYaw: 0,
      lookPitch: 0,
      side: [
        0,
        0
      ]
    };
    cam.update = (dt, o) => cam.mode === "ego" ? updateEgo(dt, o) : updateChase(dt, o);
    function updateChase(dt, o) {
      cam.up = [
        0,
        1,
        0
      ];
      const ground = Math.hypot(o.vx, o.vz);
      const velHeading = ground > 3 ? Math.atan2(o.vx, o.vz) : cam.heading;
      const lookHeading = o.look ? Math.atan2(o.look.x - o.x, o.look.z - o.z) : velHeading;
      const desired = lerpAngle(velHeading, lookHeading, 0.3);
      if (!cam.ready) {
        cam.heading = desired;
        cam.eyeY = o.y;
        cam.ready = true;
      }
      cam.heading += wrapAngle(desired - cam.heading) * (1 - Math.exp(-dt * 3.5));
      cam.eyeY += (o.y - cam.eyeY) * (1 - Math.exp(-dt * 9));
      const portrait = o.aspect < 0.9;
      const dist = (portrait ? 16 : 12) + clamp(o.speed - 40, 0, 120) * 0.035;
      const height = portrait ? 9.5 : 5.5;
      const h = cam.heading + cam.lookYaw;
      const f = forwardOf(h);
      const outX = o.out ? o.out.x : 0, outZ = o.out ? o.out.z : 0;
      cam.side[0] += (outX - cam.side[0]) * (1 - Math.exp(-dt * 2.5));
      cam.side[1] += (outZ - cam.side[1]) * (1 - Math.exp(-dt * 2.5));
      const sideDist = portrait ? 8 : 6;
      cam.eye[0] = o.x - f.x * dist + cam.side[0] * sideDist;
      cam.eye[1] = cam.eyeY + height + Math.hypot(cam.side[0], cam.side[1]) * 4.5;
      cam.eye[2] = o.z - f.z * dist + cam.side[1] * sideDist;
      const ahead = portrait ? 26 : 32;
      const down = (portrait ? 9 : 5) + cam.lookPitch * 30;
      cam.target[0] = o.x + f.x * ahead;
      cam.target[1] = cam.eyeY - down + (portrait ? 0 : 1);
      cam.target[2] = o.z + f.z * ahead;
      const baseV = portrait ? 1.36 : 1.08;
      const kick2 = clamp((o.speed - 60) / 120, 0, 1) * (o.calm ? 0.04 : 0.22);
      cam.fov = baseV + kick2;
      return cam;
    }
    function updateEgo(dt, o) {
      const ground = Math.hypot(o.vx, o.vz);
      const velHeading = ground > 3 ? Math.atan2(o.vx, o.vz) : cam.heading;
      cam.air += ((o.out ? 0 : 1) - cam.air) * (1 - Math.exp(-dt * 2.5));
      const desired = o.yaw !== void 0 ? o.yaw : velHeading;
      const fall = Math.atan2(o.vy || 0, Math.max(ground, 1));
      let desiredPitch = clamp(-0.1 + Math.min(0, fall) * 0.35, -0.45, 0.05);
      if (o.look && o.look.y !== void 0) {
        const aim = Math.atan2(o.look.y - (o.y + EYE), Math.max(Math.hypot(o.look.x - o.x, o.look.z - o.z), 1));
        desiredPitch += (clamp(-0.05 + aim * 0.4, -0.4, 0.05) - desiredPitch) * cam.air;
      }
      if (!cam.ready) {
        cam.heading = desired;
        cam.pitch = desiredPitch;
        cam.air = o.out ? 0 : 1;
        cam.ready = true;
      }
      const dh = wrapAngle(desired - cam.heading) * (1 - Math.exp(-dt * 7));
      cam.heading += clamp(dh, -MAX_TURN * dt, MAX_TURN * dt);
      const dp = (desiredPitch - cam.pitch) * (1 - Math.exp(-dt * 2.5));
      cam.pitch += clamp(dp, -MAX_PITCH * dt, MAX_PITCH * dt);
      cam.eyeY = o.y + EYE;
      const h = cam.heading + cam.lookYaw;
      const p = clamp(cam.pitch - cam.lookPitch * 0.8, -1.2, 0.6);
      cam.eye[0] = o.x;
      cam.eye[1] = o.y + EYE;
      cam.eye[2] = o.z;
      cam.target[0] = o.x + Math.sin(h) * Math.cos(p) * 30;
      cam.target[1] = cam.eye[1] + Math.sin(p) * 30;
      cam.target[2] = o.z + Math.cos(h) * Math.cos(p) * 30;
      const k = o.calm || !o.up ? 0 : LEAN;
      const u = o.up || [
        0,
        1,
        0
      ];
      cam.up = [
        u[0] * k,
        1 - k + u[1] * k,
        u[2] * k
      ];
      const vFromH = 2 * Math.atan(Math.tan(EGO_H_FOV / 2) / Math.max(o.aspect, 0.3));
      const kick2 = clamp((o.speed - 60) / 120, 0, 1) * (o.calm ? 0.03 : 0.14);
      const fov = clamp(vFromH, 1, 1.7) + kick2;
      cam.fov = cam.fovReady ? cam.fov + (fov - cam.fov) * (1 - Math.exp(-dt * 2)) : fov;
      cam.fovReady = true;
      return cam;
    }
    cam.snap = () => {
      cam.ready = false;
      cam.fovReady = false;
    };
    return cam;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/game.js
  var VERSION = "0.11.1 \xB7 ruhiger Blick";
  var GHOST_SKIN = {
    board: [
      0.6,
      0.9,
      1
    ],
    glow: [
      0.6,
      0.95,
      1
    ],
    suit: [
      0.6,
      0.9,
      1
    ],
    skin: [
      0.8,
      0.95,
      1
    ]
  };
  function createGame(env) {
    const { platform, save, renderer, input, hud, screens, fx, audio, music, sfx, haptics } = env;
    const leaderboard = env.leaderboard || null;
    const camera = createCamera();
    const ads = env.adPolicy || createAdPolicy();
    const courseCache = /* @__PURE__ */ new Map();
    const g = {
      scene: "boot",
      run: null,
      course: null,
      courseId: null,
      mode: "time",
      ghostPoints: null,
      sdkPaused: false,
      raf: 0,
      last: 0,
      trail: [],
      particles: [],
      shake: 0,
      slowmo: 0,
      finishTimer: 0,
      up: [
        0,
        1,
        0
      ],
      flash: 0,
      speedMarks: /* @__PURE__ */ new Set(),
      tutorialFor: 0,
      hintUntil: 0,
      menuAngle: 0,
      confirmReset: false,
      settingsFrom: null,
      versionTaps: 0,
      frameTimes: [],
      qualityCheckAt: 0,
      resultData: null,
      saveNote: "",
      look: null,
      coinSpin: 0,
      wardrobe: {
        cat: "board",
        selected: null
      },
      progressTab: "missions",
      dialog: null
    };
    const settings = () => save.data.settings;
    const calm = () => settings().calm || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const now = () => performance.now();
    function prepareCourse(id) {
      if (courseCache.has(id)) return courseCache.get(id);
      const spec = courseById(id);
      const course = createCourse(spec);
      course.botProfile = profileCourse(course);
      courseCache.set(id, course);
      return course;
    }
    function selectedId() {
      const sel = save.data.progress.selected;
      return courseById(sel) && isOpen(save.data, sel) ? sel : COURSES[0].id;
    }
    function applyLook() {
      g.look = lookOf(save.data.cosmetics);
      renderer.setSkins(g.look, GHOST_SKIN);
    }
    const today = () => localDate();
    let dailyCache = null;
    function getDaily() {
      const day = utcDate();
      if (!dailyCache || dailyCache.spec.date !== day) dailyCache = createDailyCourse(day);
      return dailyCache;
    }
    function dailyRecord() {
      const d = save.data.dailyCourse;
      if (d.date !== utcDate()) Object.assign(d, {
        date: utcDate(),
        best: 0,
        medal: 0,
        ghost: "",
        runs: 0,
        beat: {}
      });
      return d;
    }
    const medalsOf = (id, course) => id === "daily" ? course.medals : MEDALS[id];
    const recordOf = (id) => id === "daily" ? dailyRecord() : courseRecord(save.data, id);
    function startRun(id, mode = "time", snapshot3 = null) {
      if (mode === "endless" || mode === "daily" ? !endlessOpen(save.data) && !snapshot3 : !isOpen(save.data, id)) return;
      if (mode === "hardcore" && !hardcoreOpen(save.data, id)) return;
      g.openBefore = openIds(save.data);
      input.reset();
      fx.clear();
      hud.clearPopups();
      let course, spec;
      if (mode === "endless") {
        const seed = snapshot3 ? snapshot3.seed : "endless-" + Math.floor(Math.random() * 1e9).toString(36);
        course = createGeneratedCourse(seed);
        course.spec = {
          id: "endless",
          palette: "midnight",
          song: 3
        };
        spec = course.spec;
        id = "endless";
      } else if (mode === "daily") {
        course = getDaily();
        if (!course) return;
        spec = course.spec;
        id = "daily";
      } else {
        course = prepareCourse(id);
        spec = course.spec;
      }
      g.course = course;
      g.courseId = id;
      g.mode = mode;
      const rec = mode === "endless" ? null : mode === "daily" ? dailyRecord() : save.data.courses[id];
      g.ghostPoints = rec && rec.ghost ? decodeGhost(rec.ghost) : null;
      const level2 = settings().rival;
      g.rival = (mode === "time" || mode === "daily") && level2 && level2 !== "none" ? rivalFor(course, level2) : null;
      g.rivalAhead = null;
      g.run = createRun(course, {
        mode: mode === "daily" ? "time" : mode,
        ghost: g.ghostPoints,
        rival: g.rival
      });
      if (snapshot3) {
        if (mode === "endless") while (course.committed < snapshot3.state.segment + 4 && !course.stuck) course.ensureAhead(snapshot3.state.segment, 3);
        Object.assign(g.run.state, snapshot3.state, {
          events: [],
          prev: null
        });
        g.run.lives = snapshot3.lives ?? g.run.lives;
        g.run.resumed = true;
      }
      renderer.setCourse(course, paletteFor(spec.palette));
      music.setSong(spec.song || 0);
      music.setMenu(false);
      camera.snap();
      g.trail.length = 0;
      g.particles.length = 0;
      g.shake = 0;
      g.slowmo = 0;
      g.finishTimer = 0;
      g.flash = 0;
      g.speedMarks.clear();
      g.tutorialFor = 0;
      const runs = save.data.stats.runs;
      g.hintUntil = runs < 3 || spec.onboarding && !snapshot3 ? now() + 3200 : 0;
      g.stageShown = snapshot3 && snapshot3.state ? Math.max(0, snapshot3.state.segment) : 0;
      save.data.active = null;
      g.scene = "riding";
      screens.hide();
      hud.show(true);
      hud.popup(t("pop.go"), "perfect");
      sfx.countdown(true);
      ensureLoop();
    }
    function finishRun() {
      const run = g.run;
      const st = save.data.stats;
      ads.runEnded(run.time);
      st.runs++;
      st.playTime += run.time;
      st.perfects += run.perfects;
      st.bestCombo = Math.max(st.bestCombo, run.bestCombo);
      st.topSpeed = Math.max(st.topSpeed, Math.round(run.topSpeed));
      st.capStreak = Math.max(st.capStreak || 0, Math.round(run.bestCapStreak * 10) / 10);
      st.respawns += run.falls;
      const base = {
        mode: g.mode,
        courseId: g.courseId,
        topSpeed: run.topSpeed,
        perfects: run.perfects,
        bestCombo: run.bestCombo,
        points: run.points,
        falls: run.falls,
        coinsPicked: run.coinsPicked
      };
      let progress = {
        mode: g.mode,
        courseId: g.courseId,
        finished: false,
        medal: 0,
        prevMedal: 0,
        newBest: false,
        perfects: run.perfects,
        bestCombo: run.bestCombo,
        topSpeed: run.topSpeed,
        coinsPicked: run.coinsPicked,
        falls: run.falls,
        hardcore: g.mode === "hardcore"
      };
      let data;
      if (g.mode === "endless") {
        const distance = run.distance;
        const newBest = distance > save.data.endless.best;
        save.data.endless.runs++;
        if (newBest) save.data.endless.best = distance;
        data = {
          ...base,
          distance,
          best: save.data.endless.best,
          newBest
        };
        progress = {
          ...progress,
          distance,
          newBest
        };
        // TODO SDK: Spielstand senden: Bestwert an YouTube (sendScore)
        if (newBest && !leaderboard) platform.sendScore(save.data.endless.best);
        data.rank = leaderboard ? leaderboard.recordEndless(distance, run.time) : null;
      } else if (run.phase === "finished") {
        st.finishes++;
        const rec = recordOf(g.courseId);
        rec.runs++;
        const time = Math.round(run.time * 1e3) / 1e3;
        const medals = medalsOf(g.courseId, g.course);
        const medal = medalFor(time, medals);
        if (g.mode === "hardcore" && (!rec.hardcore || time < rec.hardcore)) rec.hardcore = time;
        const isBest = !rec.best || time < rec.best;
        if (isBest) {
          rec.best = time;
          if (g.course.spec.rev) rec.rev = g.course.spec.rev;
          if (!run.resumed) rec.ghost = encodeGhost(run.recorder.points);
        }
        const prevMedal = rec.medal || 0;
        rec.medal = Math.max(prevMedal, medal);
        progress = {
          ...progress,
          finished: true,
          medal,
          prevMedal,
          newBest: isBest
        };
        const order = [
          [
            "gold",
            3
          ],
          [
            "silver",
            2
          ],
          [
            "bronze",
            1
          ]
        ];
        let toNext = null;
        if (medal < 3 && medals) {
          const [key, rank] = order.find(([, r]) => r === medal + 1);
          toNext = {
            medal: rank,
            gap: Math.max(0.01, time - medals[key])
          };
        }
        if (g.rival) {
          const won = time < g.rival.time;
          rec.beat = rec.beat || {};
          let bonus = 0;
          if (won) {
            st.rivalWins++;
            if (!rec.beat[g.rival.level]) {
              rec.beat[g.rival.level] = true;
              bonus = RIVAL_BONUS[g.rival.level];
              if (g.rival.level === "hard" && g.courseId !== "daily") st.hardRivalCourses++;
            }
          }
          progress.rivalWin = won ? {
            easy: 1,
            medium: 2,
            hard: 3
          }[g.rival.level] : 0;
          progress.rivalCoins = bonus;
          base.rival = {
            level: g.rival.level,
            won,
            gap: Math.abs(time - g.rival.time),
            bonus
          };
        }
        if (g.courseId === "daily") {
          if (st.lastDailyDate !== rec.date) {
            st.lastDailyDate = rec.date;
            st.dailyDays++;
          }
          leaderboard?.recordDaily(rec.date, rec.best, g.course.medals.bot);
        } else {
          base.rank = leaderboard ? leaderboard.recordCourse(g.courseId, time) : null;
        }
        if (g.courseId === "first-light") save.data.progress.onboarding = Math.max(save.data.progress.onboarding, 1);
        if (g.courseId === "thumb-school") save.data.progress.onboarding = Math.max(save.data.progress.onboarding, 2);
        const nextId = g.courseId === "daily" ? null : nextCourseId(g.courseId);
        data = {
          ...base,
          won: true,
          time,
          best: rec.best,
          newBest: isBest,
          medal,
          toNext,
          nextId,
          isLast: !nextId && g.courseId !== "daily",
          firstDone: g.courseId === "first-light",
          dailyDate: g.courseId === "daily" ? g.course.spec.date : null
        };
        if (isBest) sfx.newBest();
        if (medal) setTimeout(() => sfx.medal(medal), 450);
      } else {
        data = {
          ...base,
          won: false,
          reason: run.events.find((e) => e.type === "over")?.reason || "fell"
        };
      }
      data.report = applyRun(save.data, progress, today());
      data.opened = newlyOpened(g.openBefore || [], save.data);
      data.coinsTotal = save.data.wallet.coins;
      if (data.nextId && !isOpen(save.data, data.nextId)) {
        const i = COURSES.findIndex((c) => c.id === data.nextId);
        data.nextLocked = courseState(save.data, i);
        data.nextId = null;
      } else if (data.nextId && (save.data.progress.selected === g.courseId || !save.data.progress.selected)) {
        save.data.progress.selected = data.nextId;
      }
      if (data.report.levelUps.some((l) => l.items.length)) applyLook();
      save.data.active = null;
      save.save(0);
      data.boxesPending = save.data.boxes.pending;
      data.canReward = !!platform.showRewarded;
      g.resultData = data;
      g.scene = "result";
      hud.show(false);
      music.setMenu(true);
      screens.show("result", data);
    }
    async function atBreak(trigger, then) {
      if (!ads.allowed(trigger)) {
        then();
        return;
      }
      ads.shown();
      g.adShowing = true;
      stopLoop();
      input.reset();
      audio.setPaused(true);
      music.stop();
      sfx.silenceLoops();
      // TODO SDK: Werbung: Interstitial nur zwischen zwei Runden (ytgame.ads)
      try {
        await platform.showInterstitial();
      } catch {
      }
      g.adShowing = false;
      if (!g.sdkPaused) {
        audio.setPaused(false);
        music.start();
        ensureLoop();
      }
      then();
    }
    function goMenu() {
      if (g.scene === "riding" || g.scene === "paused") save.data.active = null;
      g.scene = "menu";
      g.run = null;
      hud.show(false);
      fx.clear();
      showMenu();
    }
    function showMenu() {
      const id = selectedId();
      const course = prepareCourse(id);
      g.course = course;
      renderer.setCourse(course, paletteFor(course.spec.palette));
      music.setSong(course.spec.song || 0);
      music.setMenu(true);
      if (save.data.progress.onboarding === 0 && !save.data.courses["first-light"]) screens.show("tapStart");
      else {
        ensureDaily(save.data, today());
        screens.show("menu", menuData(id));
        const st = streakStatus(save.data, today());
        if (st.claimable && save.data.stats.runs > 0) showDialog("streak", st);
      }
      ensureLoop();
    }
    function menuData(id = selectedId()) {
      return {
        save: save.data,
        selected: id,
        saveNote: g.saveNote,
        level: levelFromXp(save.data.profile.xp),
        stars: totalStars(save.data),
        states: COURSES.map((c, i) => courseState(save.data, i)),
        endlessOpen: endlessOpen(save.data),
        hardcoreOpen: hardcoreOpen(save.data, id),
        daily: endlessOpen(save.data) ? {
          record: dailyRecord(),
          msLeft: msUntilUtcTomorrow()
        } : null,
        rival: settings().rival
      };
    }
    function showMap(note = "") {
      screens.show("map", {
        save: save.data,
        states: COURSES.map((c, i) => courseState(save.data, i)),
        selected: g.mapSel || selectedId(),
        current: currentCourseIndex(save.data),
        stars: totalStars(save.data),
        note
      });
      if (!note) document.querySelector?.(".map .node.selected")?.scrollIntoView?.({
        block: "center"
      });
    }
    function showDialog(kind, data) {
      g.dialog = {
        kind,
        data
      };
      screens.dialog(kind, data);
    }
    function pauseRun() {
      if (g.scene !== "riding") return;
      g.scene = "paused";
      input.reset();
      sfx.silenceLoops();
      screens.show("pause", {
        device: input.device
      });
    }
    function resumeRun() {
      if (g.scene !== "paused" || g.sdkPaused) return;
      g.scene = "riding";
      input.reset();
      screens.hide();
      g.last = 0;
      ensureLoop();
    }
    function onRunEvents() {
      const run = g.run;
      for (const e of run.events) {
        const sp = groundSpeedOf(run.state);
        if (e.type === "land") {
          if (e.ramp > (g.stageShown ?? 0)) {
            g.stageShown = e.ramp;
            const total = g.course.endless ? 0 : g.course.ramps.length;
            hud.popup(total ? t("pop.stage", {
              n: e.ramp + 1,
              total
            }) : t("pop.stageEndless", {
              n: e.ramp + 1
            }), "info", "side-l");
          }
          if (e.grade === "perfect") {
            hud.popup(`${t("pop.perfect")} +${e.points}`, "perfect");
            if (!calm()) fx.flash("255,240,180", 0.22);
            g.flash = 0.6;
            sfx.perfect(e.combo);
            haptics.light();
            burst(run.state, 18, [
              1,
              0.95,
              0.5
            ], 9);
          } else if (e.grade === "good") {
            hud.popup(t("pop.good"), "good");
            sfx.land(0.35);
            if (e.broke) {
              hud.popup(t("pop.comboBreak"), "bad", "side-r");
              sfx.comboBreak();
            }
          } else if (e.grade === "hard") {
            hud.popup(t("pop.hard"), "bad");
            g.shake = Math.max(g.shake, calm() ? 0.25 : 1);
            sfx.land(1);
            haptics.medium();
            burst(run.state, 12, [
              1,
              0.6,
              0.4
            ], 6);
            if (e.broke) {
              hud.popup(t("pop.comboBreak"), "bad", "side-r");
              sfx.comboBreak();
            }
          } else {
            sfx.land(0.15);
          }
        } else if (e.type === "wall") {
          const k = Math.min(1, e.impact / 60);
          g.shake = Math.max(g.shake, (calm() ? 0.3 : 1.4) * k);
          sfx.land(0.5 + k * 0.5);
          if (k > 0.3) haptics.medium();
          if (e.broke) {
            hud.popup(t("pop.comboBreak"), "bad", "side-r");
            sfx.comboBreak();
          }
        } else if (e.type === "cap") {
          if (!g.speedMarks.has("cap")) {
            g.speedMarks.add("cap");
            hud.popup(t("pop.topSpeed"), "perfect", "side-l");
          }
        } else if (e.type === "takeoff") {
          sfx.takeoff(sp);
        } else if (e.type === "coin") {
          sfx.coin(e.total);
        } else if (e.type === "fell") {
          sfx.fall();
          haptics.heavy();
          hud.popup(g.mode === "endless" ? t("pop.lifeLost") : t("pop.respawn"), "bad");
          if (e.broke) sfx.comboBreak();
        } else if (e.type === "respawn") {
          sfx.respawn();
          camera.snap();
          g.trail.length = 0;
          burst(run.state, 20, g.look.trail[0], 7);
        } else if (e.type === "finish") {
          sfx.finish();
          fx.confetti(calm() ? 60 : 160);
          haptics.medium();
          g.finishTimer = 1.1;
          g.scene = "finishing";
        } else if (e.type === "over") {
          sfx.fall();
          g.finishTimer = 0.6;
          g.scene = "finishing";
        }
      }
      run.events.length = 0;
      for (const mark of [
        5,
        10
      ]) {
        if (run.capStreak >= mark && !g.speedMarks.has(mark)) {
          g.speedMarks.add(mark);
          hud.popup(t("pop.capStreak", {
            s: mark
          }), "good", "side-l");
        }
      }
    }
    function burst(s, n, color, power) {
      const max = renderer.quality === "low" ? 60 : 160;
      for (let i = 0; i < n && g.particles.length < max; i++) {
        const a = Math.random() * Math.PI * 2, u = Math.random();
        g.particles.push({
          x: s.x,
          y: s.y + 0.4,
          z: s.z,
          vx: Math.cos(a) * power * (0.4 + u) + s.vx * 0.3,
          vy: Math.random() * power,
          vz: Math.sin(a) * power * (0.4 + u) + s.vz * 0.3,
          life: 0.5 + Math.random() * 0.4,
          size: 0.07 + Math.random() * 0.08,
          color: color.map((v) => v * 0.7)
        });
      }
    }
    function riderPose(s, alpha, steer, dt) {
      const p = s.prev;
      const x = p ? p.x + (s.x - p.x) * alpha : s.x;
      const y = p ? p.y + (s.y - p.y) * alpha : s.y;
      const z = p ? p.z + (s.z - p.z) * alpha : s.z;
      const h = groundSpeedOf(s) > 2 ? Math.atan2(s.vx, s.vz) : s.yaw;
      const fwd0 = [
        Math.sin(h),
        0,
        Math.cos(h)
      ];
      const right0 = [
        Math.cos(h),
        0,
        -Math.sin(h)
      ];
      let target;
      const r = s.contact >= 0 ? g.course.ramps[s.contact] : null;
      if (r) {
        const side = Math.sign(rampLateral(r, s.along, s.x, s.z)) || 1;
        const th = Math.atan(FACE_SLOPE);
        const rr = forwardOf(rampPoint(r, s.along, 0).h);
        const rightR = [
          rr.z,
          0,
          -rr.x
        ];
        target = [
          rightR[0] * side * Math.sin(th),
          Math.cos(th),
          rightR[2] * side * Math.sin(th)
        ];
      } else {
        const lean = -steer * 0.45;
        target = [
          right0[0] * Math.sin(lean),
          Math.cos(lean),
          right0[2] * Math.sin(lean)
        ];
      }
      const k = 1 - Math.exp(-dt * 12);
      g.up = normalize3([
        g.up[0] + (target[0] - g.up[0]) * k,
        g.up[1] + (target[1] - g.up[1]) * k,
        g.up[2] + (target[2] - g.up[2]) * k
      ]);
      const right = normalize3(cross3(g.up, fwd0));
      const fwd = cross3(right, g.up);
      return {
        x,
        y: y - 0.06,
        z,
        right,
        up: g.up,
        fwd,
        scale: 1.6,
        flash: g.flash,
        h,
        right0
      };
    }
    function nextLanding(s) {
      const c = g.course, r = c.ramps[s.segment];
      const next = c.ramps[s.segment + 1];
      const near = s.segment < 0 || s.transfer || r && s.along > r.length - 45;
      if (!near) return null;
      if (s.segment < 0) return rampPoint(c.ramps[0], 30, c.ramps[0].line);
      if (next && (c.committed === void 0 || s.segment + 1 < c.committed)) return rampPoint(next, 20, next.line);
      if (c.goal) {
        const f = forwardOf(c.goal.heading);
        return {
          x: c.goal.x + f.x * 30,
          y: c.goal.y,
          z: c.goal.z + f.z * 30
        };
      }
      return null;
    }
    function lookPoint(s) {
      const m = nextLanding(s);
      if (m) return m;
      const r = g.course.ramps[Math.max(0, s.segment)];
      return r ? rampPoint(r, Math.min(r.length, s.along + 70), r.line) : null;
    }
    function ghostsAwayFromEye(list) {
      const out = [];
      for (const gh of list) {
        const d = Math.hypot(gh.x - camera.eye[0], gh.y - camera.eye[1], gh.z - camera.eye[2]);
        const k = clamp((d - 4) / 8, 0, 1);
        if (k > 0) out.push({
          ...gh,
          alpha: gh.alpha * k
        });
      }
      return out;
    }
    const camSurfaces = [];
    function keepCameraAbove(course, cam) {
      const [x, y, z] = cam.eye;
      let top = -Infinity;
      for (const p of querySurfaces(course, x - 4, z - 4, x + 4, z + 4, camSurfaces)) {
        if (surfaceContains(p, x, z)) top = Math.max(top, surfaceHeight(p, x, z));
      }
      if (y < top + 3) {
        const lift2 = top + 3 - y;
        cam.eye[1] += lift2;
        cam.eyeY += lift2 * 0.5;
      }
    }
    function faceSide(s) {
      const r = s.contact >= 0 ? g.course.ramps[s.contact] : null;
      if (!r) return null;
      const side = Math.sign(rampLateral(r, s.along, s.x, s.z)) || 1;
      const h = rampPoint(r, s.along, 0).h;
      return {
        x: Math.cos(h) * side,
        z: -Math.sin(h) * side
      };
    }
    function progressOf(s) {
      const c = g.course;
      if (c.endless) return 0;
      let total = 0, done = 0;
      for (let i = 0; i < c.ramps.length; i++) {
        total += c.ramps[i].length;
        if (i < s.segment) done += c.ramps[i].length;
      }
      if (s.segment >= 0) done += Math.min(s.along, c.ramps[s.segment].length);
      if (s.contact === GOAL) return 1;
      return total ? clamp(done / total, 0, 1) : 0;
    }
    function updateParticles(dt, s, steer) {
      if (s.contact >= 0 && Math.abs(steer) > 0.45 && groundSpeedOf(s) > 35 && g.particles.length < 140) {
        const pal = paletteFor(g.course.spec.palette);
        for (let i = 0; i < 2; i++) {
          g.particles.push({
            x: s.x + (Math.random() - 0.5),
            y: s.y + 0.1,
            z: s.z + (Math.random() - 0.5),
            vx: -s.vx * 0.05 + (Math.random() - 0.5) * 6,
            vy: 2 + Math.random() * 5,
            vz: -s.vz * 0.05 + (Math.random() - 0.5) * 6,
            life: 0.3 + Math.random() * 0.25,
            size: 0.05 + Math.random() * 0.05,
            color: pal.edge.map((v) => v * 0.8)
          });
        }
      }
      for (let i = g.particles.length - 1; i >= 0; i--) {
        const p = g.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          g.particles.splice(i, 1);
          continue;
        }
        p.vy -= 18 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
      }
    }
    function updateTrail(pose) {
      g.trail.push({
        x: pose.x,
        y: pose.y,
        z: pose.z,
        rx: pose.right[0],
        ry: pose.right[1],
        rz: pose.right[2]
      });
      while (g.trail.length > 18) g.trail.shift();
    }
    function tutorialArrow(dt, s, steer) {
      const spec = g.course.spec;
      if (spec.tutorial !== "arrows" || s.contact === AIR || s.contact === START) {
        hud.tutorial(0);
        return;
      }
      const need = botSteer(s, g.course);
      const wrong = Math.abs(need) > 0.35 && (Math.abs(steer) < 0.15 || Math.sign(steer) !== Math.sign(need));
      g.tutorialFor = wrong ? g.tutorialFor + dt : 0;
      hud.tutorial(g.tutorialFor > 0.15 ? Math.sign(need) : 0);
    }
    function ensureLoop() {
      if (g.raf || g.sdkPaused) return;
      g.last = 0;
      g.raf = requestAnimationFrame(frame);
    }
    function stopLoop() {
      if (g.raf) cancelAnimationFrame(g.raf);
      g.raf = 0;
    }
    function frame(ts) {
      g.raf = 0;
      if (g.sdkPaused) return;
      const dt = g.last ? Math.min(0.25, (ts - g.last) / 1e3) : 1 / 60;
      g.last = ts;
      const t0 = now();
      if (g.scene === "riding" || g.scene === "finishing") rideFrame(dt);
      else if (g.scene === "paused") renderPaused();
      else menuFrame(dt);
      monitorQuality(now() - t0, dt);
      g.raf = requestAnimationFrame(frame);
    }
    function rideFrame(dt) {
      const run = g.run, s = run.state;
      let steer = g.scene === "riding" ? input.update(dt) : 0;
      if (g.autopilot && g.scene === "riding") steer = botSteer(s, g.course);
      if (g.scene === "riding") {
        if (run.nearFinish() && g.slowmo === 0) g.slowmo = 1.2;
        const scale = g.slowmo > 0 ? calm() ? 0.6 : 0.35 : 1;
        if (g.slowmo > 0) g.slowmo = Math.max(1e-4, g.slowmo - dt);
        run.update(dt * scale, steer);
        onRunEvents();
        tutorialArrow(dt, s, steer);
        if (g.hintUntil && (now() > g.hintUntil || Math.abs(steer) > 0.3)) g.hintUntil = 0;
        hud.startHint(g.hintUntil ? t(input.device === "touch" ? "hint.touch" : "hint.desktop") : null);
      } else {
        g.finishTimer -= dt;
        if (g.finishTimer <= 0) {
          finishRun();
          return;
        }
      }
      const alpha = clamp(s.remainder / DT, 0, 1);
      const pose = riderPose(s, alpha, steer, dt);
      if (run.phase !== "respawning") updateTrail(pose);
      updateParticles(dt, s, steer);
      const speed = groundSpeedOf(s);
      camera.lookYaw = input.state.lookYaw;
      camera.lookPitch = input.state.lookPitch;
      const ego = camera.mode === "ego";
      camera.update(dt, {
        x: pose.x,
        y: pose.y,
        z: pose.z,
        vx: s.vx,
        vy: s.vy,
        vz: s.vz,
        yaw: s.yaw,
        speed,
        look: lookPoint(s),
        out: faceSide(s),
        up: pose.up,
        calm: calm(),
        aspect: renderer.size.width / renderer.size.height
      });
      if (!ego) keepCameraAbove(g.course, camera);
      g.shake *= Math.exp(-dt * 7);
      g.flash *= Math.exp(-dt * 6);
      const shake = g.shake * (ego ? 0.3 : 1);
      const sh = shake > 0.02 ? [
        (Math.random() - 0.5) * shake,
        (Math.random() - 0.5) * shake,
        (Math.random() - 0.5) * shake
      ] : null;
      const ghosts = [];
      if (g.ghostPoints && run.phase !== "finished") {
        const gp = ghostAt(g.ghostPoints, s.time);
        if (gp && !gp.done) {
          const f = [
            Math.sin(gp.heading),
            0,
            Math.cos(gp.heading)
          ];
          ghosts.push({
            x: gp.x,
            y: gp.y - 0.06,
            z: gp.z,
            right: [
              f[2],
              0,
              -f[0]
            ],
            up: [
              0,
              1,
              0
            ],
            fwd: f,
            scale: 1.6,
            alpha: 0.4,
            color: paletteFor(g.course.spec.palette).ghost
          });
        }
      }
      let rivalDelta = null;
      if (g.rival && run.phase !== "finished") {
        const rp = ghostAt(g.rival.points, rivalClock(g.rival, s.time));
        if (rp && !rp.done) {
          const f = [
            Math.sin(rp.heading),
            0,
            Math.cos(rp.heading)
          ];
          ghosts.push({
            x: rp.x,
            y: rp.y - 0.06,
            z: rp.z,
            right: [
              f[2],
              0,
              -f[0]
            ],
            up: [
              0,
              1,
              0
            ],
            fwd: f,
            scale: 1.6,
            alpha: 0.55,
            color: [
              1,
              0.45,
              0.15
            ]
          });
        }
        rivalDelta = run.rivalDelta();
        if (rivalDelta !== null && g.scene === "riding") {
          const ahead = rivalDelta < 0;
          if (g.rivalAhead !== null && ahead !== g.rivalAhead && s.time > 2) {
            hud.popup(t(ahead ? "pop.rivalPassed" : "pop.rivalLost"), ahead ? "perfect" : "bad", "side-l");
            if (ahead) sfx.perfect(2);
          }
          g.rivalAhead = ahead;
        }
      }
      let m = run.phase === "riding" ? nextLanding(s) : null;
      if (m && ego && Math.hypot(m.x - camera.eye[0], m.y - camera.eye[1], m.z - camera.eye[2]) < 45) m = null;
      const pal = paletteFor(g.course.spec.palette);
      g.coinSpin += dt * 4;
      const coins = [];
      for (let i = 0; i < run.coins.length; i++) {
        const c = run.coins[i];
        if (run.taken.has(i) || c.seg < s.segment - 1 || c.seg > s.segment + 2) continue;
        coins.push({
          x: c.x,
          y: c.y + Math.sin(g.coinSpin + i) * 0.15,
          z: c.z,
          spin: g.coinSpin + i * 0.4
        });
      }
      renderer.render({
        cam: camera,
        rider: run.phase === "respawning" || ego ? null : pose,
        ghosts: ego ? ghostsAwayFromEye(ghosts) : ghosts,
        trail: g.trail,
        trailColors: g.look.trail,
        particles: g.particles,
        coins,
        marker: m ? {
          x: m.x,
          y: m.y,
          z: m.z,
          r: 5,
          color: pal.edge
        } : null,
        time: now() / 1e3,
        cloudY: g.course.bounds.minY - 140,
        shake: sh,
        segment: s.segment,
        glow: renderer.quality === "high" ? 1.25 : 1.05
      });
      fx.draw(dt, run.phase === "riding" ? speed : 0, calm());
      hud.update({
        time: run.time,
        speed,
        ghostDelta: g.rival ? rivalDelta : run.ghostDelta(),
        ghostLabel: g.rival ? t("rival.bot", {
          level: t("rival." + g.rival.level)
        }) : "",
        combo: run.combo,
        mult: comboMultiplier(run.combo),
        lives: run.lives,
        distance: run.distance,
        progress: progressOf(s),
        mode: g.mode,
        coins: run.coinsPicked,
        stage: Math.max(0, s.segment) + 1,
        stages: g.course.endless ? 0 : g.course.ramps.length,
        atCap: run.atCap
      });
      const a = input.state.anchor;
      hud.steerRing(a ? {
        x: a.x,
        y: a.y
      } : null, input.state.touchSteer, settings().travel * renderer.size.width);
      music.setSpeed(speed);
      sfx.update(speed, s.contact >= 0, Math.abs(steer), run.phase === "riding" && g.scene === "riding", ego);
    }
    function renderPaused() {
      if (!g.run) return;
      fx.draw(0, 0, true);
    }
    function menuFrame(dt) {
      const c = g.course;
      if (!c) return;
      if (screens.current === "wardrobe") {
        wardrobeFrame(dt);
        return;
      }
      g.menuAngle += dt * 0.07;
      const b = c.bounds;
      const cx = (b.minX + b.maxX) / 2, cz = (b.minZ + b.maxZ) / 2;
      const span = Math.max(b.maxX - b.minX, b.maxZ - b.minZ, 300);
      const cy = (c.start.y + (c.goal ? c.goal.y : b.minY)) / 2;
      const r = span * 0.75;
      camera.eye[0] = cx + Math.sin(g.menuAngle) * r;
      camera.eye[1] = cy + span * 0.35;
      camera.eye[2] = cz + Math.cos(g.menuAngle) * r;
      camera.target[0] = cx;
      camera.target[1] = cy - span * 0.05;
      camera.target[2] = cz;
      camera.fov = 0.9;
      camera.up = [
        0,
        1,
        0
      ];
      renderer.render({
        cam: camera,
        rider: null,
        ghosts: [],
        trail: [],
        particles: [],
        marker: null,
        time: now() / 1e3,
        cloudY: b.minY - 140,
        glow: 1.1
      });
      fx.draw(dt, 0, true);
      music.setSpeed(0);
      sfx.update(0, false, 0, false);
    }
    function wardrobeFrame(dt) {
      const c = g.course;
      g.menuAngle += dt * 0.5;
      const sp = c.start.spawn;
      const h = sp.heading;
      const f = [
        Math.sin(h),
        0,
        Math.cos(h)
      ], r = [
        Math.cos(h),
        0,
        -Math.sin(h)
      ];
      const pose = {
        x: sp.x,
        y: sp.y,
        z: sp.z,
        right: r,
        up: [
          0,
          1,
          0
        ],
        fwd: f,
        scale: 1.6
      };
      const trail2 = [];
      for (let i = 18; i >= 0; i--) trail2.push({
        x: sp.x - f[0] * i * 0.9 + Math.sin(i * 0.5 + g.menuAngle * 3) * 0.6 * r[0],
        y: sp.y,
        z: sp.z - f[2] * i * 0.9 + Math.sin(i * 0.5 + g.menuAngle * 3) * 0.6 * r[2],
        rx: r[0],
        ry: 0,
        rz: r[2]
      });
      const portrait = renderer.size.width < renderer.size.height;
      const radius = portrait ? 15 : 9;
      camera.eye[0] = sp.x + Math.sin(h + g.menuAngle) * radius;
      camera.eye[1] = sp.y + (portrait ? 5.5 : 3.8);
      camera.eye[2] = sp.z + Math.cos(h + g.menuAngle) * radius;
      camera.target[0] = sp.x;
      camera.target[1] = sp.y - (portrait ? 3.2 : 0.5);
      camera.target[2] = sp.z;
      camera.fov = portrait ? 0.95 : 0.8;
      camera.up = [
        0,
        1,
        0
      ];
      const look = g.previewLook || g.look;
      renderer.render({
        cam: camera,
        rider: pose,
        ghosts: [],
        trail: trail2,
        trailColors: look.trail,
        particles: [],
        marker: null,
        time: now() / 1e3,
        cloudY: c.bounds.minY - 140,
        glow: 1.1
      });
      fx.draw(dt, 0, true);
      music.setSpeed(0);
      sfx.update(0, false, 0, false);
    }
    function showWardrobe() {
      const w = g.wardrobe;
      const id = w.selected;
      g.previewLook = id ? lookOf(save.data.cosmetics, id) : g.look;
      renderer.setSkins(g.previewLook, GHOST_SKIN);
      screens.show("wardrobe", {
        save: save.data,
        cat: w.cat,
        selected: id,
        level: levelFromXp(save.data.profile.xp)
      });
      ensureLoop();
    }
    function leaveWardrobe() {
      g.wardrobe.selected = null;
      g.previewLook = null;
      applyLook();
      showMenu();
    }
    async function showBoards(tab) {
      g.boardsTab = tab;
      const id = selectedId();
      const data = {
        tab,
        courseId: id,
        loading: tab !== "course"
      };
      if (tab === "course") {
        const course = prepareCourse(id);
        data.rows = leaderboard ? leaderboard.courseTable(id, [
          "easy",
          "medium",
          "hard"
        ].map((l) => rivalFor(course, l))) : [];
      } else if (tab === "daily") {
        const rec = dailyRecord();
        const course = getDaily();
        data.rows = course ? [
          ...rec.best > 0 ? [
            {
              kind: "me",
              time: rec.best,
              best: true
            }
          ] : [],
          ...[
            "easy",
            "medium",
            "hard"
          ].map((l) => ({
            kind: "rival",
            level: l,
            time: rivalFor(course, l).time
          }))
        ].sort((a, b) => a.time - b.time) : [];
        data.date = rec.date;
      } else {
        data.endless = leaderboard ? leaderboard.endlessTop() : [];
      }
      screens.show("boards", data);
      if (tab === "course" || !leaderboard) return;
      const world = await leaderboard.world(tab === "daily" ? "daily" : "endless");
      if (screens.current === "boards" && g.boardsTab === tab) screens.show("boards", {
        ...data,
        loading: false,
        world
      });
    }
    function showProgress() {
      ensureDaily(save.data, today());
      screens.show("progress", {
        save: save.data,
        tab: g.progressTab,
        level: levelFromXp(save.data.profile.xp),
        stars: totalStars(save.data)
      });
    }
    function monitorQuality(work, dt) {
      if (settings().quality !== "auto") return;
      g.frameTimes.push(dt);
      if (g.frameTimes.length < 90) return;
      const avg = g.frameTimes.reduce((a, b) => a + b, 0) / g.frameTimes.length;
      g.frameTimes.length = 0;
      if (avg > 1 / 45) {
        if (renderer.quality === "high") renderer.setQuality("medium");
        else if (renderer.quality === "medium") renderer.setQuality("low");
      }
    }
    function applySettings() {
      const s = settings();
      camera.mode = s.view === "chase" ? "chase" : "ego";
      camera.snap();
      hud.setView(camera.mode);
      audio.setVolumes(s.music, s.sfx);
      if (s.quality !== "auto") renderer.setQuality(s.quality);
      setLanguage(resolveLanguage(s.lang, env.platformLanguage));
    }
    function openSettings() {
      g.settingsFrom = screens.current;
      g.confirmReset = false;
      renderSettings();
    }
    function renderSettings() {
      screens.show("settings", {
        save: save.data,
        confirmReset: g.confirmReset,
        version: VERSION,
        canVibrate: typeof navigator.vibrate === "function",
        device: input.device,
        mock: !platform.isPlayables
      });
    }
    function closeSettings() {
      save.save(0);
      const from = g.settingsFrom;
      g.settingsFrom = null;
      if (from === "pause") screens.show("pause", {
        device: input.device
      });
      else if (from === "result" && g.resultData) screens.show("result", g.resultData);
      else showMenu();
    }
    const actions = {
      click: () => sfx.click(),
      openWardrobe: () => {
        g.wardrobe.selected = null;
        showWardrobe();
      },
      wardrobeCat: (cat) => {
        g.wardrobe.cat = cat;
        g.wardrobe.selected = null;
        showWardrobe();
      },
      wardrobeSelect: (id) => {
        g.wardrobe.selected = id;
        showWardrobe();
      },
      wardrobeBuy: (id) => {
        if (buy(save.data, id)) {
          equip(save.data.cosmetics, id);
          evaluateAchievements(save.data);
          save.save(0);
          sfx.medal(2);
          applyLook();
        }
        showWardrobe();
      },
      wardrobeEquip: (id) => {
        if (equip(save.data.cosmetics, id)) {
          save.save();
          applyLook();
        }
        showWardrobe();
      },
      closeWardrobe: leaveWardrobe,
      openProgress: () => {
        g.progressTab = "missions";
        showProgress();
      },
      progressTab: (tab) => {
        g.progressTab = tab;
        showProgress();
      },
      closeProgress: () => showMenu(),
      claimStreak: () => {
        const st = claimStreak(save.data, today());
        save.save(0);
        if (st) sfx.medal(1);
        g.dialog = null;
        screens.closeDialog();
        screens.show("menu", menuData());
      },
      openBox: () => {
        const res = openBox(save.data);
        if (!res) return;
        save.save(0);
        sfx.newBest();
        if (!calm()) fx.confetti(80);
        showDialog("box", res);
      },
      closeDialog: () => {
        g.dialog = null;
        screens.closeDialog();
        if (screens.current === "menu") screens.show("menu", menuData());
        else if (screens.current === "result" && g.resultData) screens.show("result", {
          ...g.resultData,
          coinsTotal: save.data.wallet.coins,
          boxesPending: save.data.boxes.pending
        });
      },
      play: (id) => startRun(courseById(id) ? id : selectedId(), "time"),
      hardcore: (id) => startRun(courseById(id) ? id : selectedId(), "hardcore"),
      endless: () => startRun("endless", "endless"),
      daily: () => startRun("daily", "daily"),
      rival: (level2) => {
        settings().rival = [
          "easy",
          "medium",
          "hard"
        ].includes(level2) ? level2 : "none";
        save.save();
        screens.show("menu", menuData());
      },
      openBoards: (tab) => showBoards(tab || "course"),
      boardsTab: (tab) => showBoards(tab),
      closeBoards: () => showMenu(),
      openMap: () => {
        g.mapSel = selectedId();
        showMap();
      },
      closeMap: () => showMenu(),
      mapSelect: (id) => {
        const i = COURSES.findIndex((c) => c.id === id);
        if (i < 0) return;
        if (!isOpen(save.data, id)) {
          sfx.comboBreak();
          showMap(t("map.locked", {
            name: t(`course.${COURSES[i - 1].id}.name`)
          }));
          return;
        }
        g.mapSel = id;
        save.data.progress.selected = id;
        save.save();
        showMap();
      },
      select: (id) => {
        if (!courseById(id)) return;
        if (!isOpen(save.data, id)) {
          sfx.comboBreak();
          return;
        }
        save.data.progress.selected = id;
        save.save();
        showMenu();
      },
      continueRun: () => {
        const a = save.data.active;
        if (!a) return;
        startRun(a.courseId, a.mode, a);
      },
      resume: resumeRun,
      restart: () => startRun(g.courseId, g.mode),
      again: () => startRun(g.courseId, g.mode),
      next: (id) => atBreak("next", () => startRun(courseById(id) ? id : selectedId(), "time")),
      menu: () => g.scene === "result" ? atBreak("menu", goMenu) : goMenu(),
      doubleXp: async () => {
        const d = g.resultData;
        if (!d || !d.report || d.doubled || g.adShowing) return;
        g.adShowing = true;
        stopLoop();
        audio.setPaused(true);
        music.stop();
        let earned = false;
        // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
        try {
          earned = await platform.showRewarded("double_xp");
        } catch {
          earned = false;
        }
        g.adShowing = false;
        if (!g.sdkPaused) {
          audio.setPaused(false);
          music.start();
          ensureLoop();
        }
        if (!earned) return;
        const extra = d.report.xp;
        d.report.levelUps.push(...addXp(save.data, extra));
        d.report.xp += extra;
        d.report.xpAfter = save.data.profile.xp;
        d.doubled = true;
        save.save(0);
        sfx.newBest();
        screens.show("result", {
          ...d,
          coinsTotal: save.data.wallet.coins,
          boxesPending: save.data.boxes.pending
        });
      },
      openSettings,
      closeSettings,
      setting: (key, value) => {
        settings()[key] = value;
        applySettings();
      },
      toggle: (key) => {
        settings()[key] = !settings()[key];
        applySettings();
        renderSettings();
      },
      choose: (arg) => {
        const [key, value] = arg.split(":");
        settings()[key] = value;
        applySettings();
        if (key === "quality" && value === "auto") renderer.setQuality(input.device === "touch" ? "medium" : "high");
        renderSettings();
      },
      resetAsk: () => {
        g.confirmReset = true;
        renderSettings();
      },
      resetNo: () => {
        g.confirmReset = false;
        renderSettings();
      },
      resetYes: async () => {
        await save.reset();
        courseCache.clear();
        g.confirmReset = false;
        applySettings();
        renderSettings();
      },
      versionTap: () => {
        if (++g.versionTaps >= 5 && !platform.isPlayables) env.showDevPanel?.();
      },
      devPanel: () => env.showDevPanel?.()
    };
    function onKey(k) {
      if (k === "escape") {
        if (g.dialog) actions.closeDialog();
        else if (screens.current === "settings") closeSettings();
        else if (screens.current === "wardrobe") leaveWardrobe();
        else if (screens.current === "progress" || screens.current === "boards" || screens.current === "map") showMenu();
        else if (g.scene === "riding") pauseRun();
        else if (g.scene === "paused") resumeRun();
        else if (g.scene === "result") goMenu();
        return;
      }
      if (k === "p" && g.scene === "riding") pauseRun();
      else if (k === "r" && (g.scene === "riding" || g.scene === "result" || g.scene === "paused") && g.courseId) startRun(g.courseId, g.mode);
      else if ((k === "enter" || k === " ") && g.scene === "result") startRun(g.courseId, g.mode);
    }
    function snapshotRun() {
      if (!g.run || g.run.phase !== "riding" || g.mode === "hardcore") return null;
      const s = g.run.state;
      const keep = [
        "x",
        "y",
        "z",
        "vx",
        "vy",
        "vz",
        "yaw",
        "time",
        "remainder",
        "contact",
        "segment",
        "along",
        "airTime",
        "maxSpeed",
        "respawns",
        "status"
      ];
      const state = {};
      for (const k of keep) state[k] = s[k];
      state.transfer = s.transfer ? {
        ...s.transfer
      } : null;
      state.landing = s.landing ? {
        ...s.landing
      } : null;
      return {
        courseId: g.courseId,
        mode: g.mode,
        seed: g.course.seed,
        lives: g.run.lives,
        state
      };
    }
    function onSdkPause() {
      if (g.sdkPaused) return;
      g.sdkPaused = true;
      stopLoop();
      input.reset();
      audio.setPaused(true);
      music.stop();
      if (g.scene === "riding") {
        save.data.active = snapshotRun();
        g.scene = "paused";
        screens.show("pause", {
          device: input.device
        });
      }
      save.flush();
    }
    function onSdkResume() {
      if (!g.sdkPaused) return;
      g.sdkPaused = false;
      if (g.adShowing) return;
      audio.setPaused(false);
      music.start();
      renderer.resize();
      fx.resize();
      ensureLoop();
    }
    return {
      actions,
      onKey,
      isPlaying: () => g.scene === "riding",
      unlockAudio: () => audio.unlock(),
      resize() {
        renderer.resize();
        fx.resize();
      },
      onSdkPause,
      onSdkResume,
      setSaveNote(text) {
        g.saveNote = text;
        hud.saveWarning(text);
        if (g.scene === "menu") screens.refresh();
      },
      refreshTexts() {
        screens.refresh();
      },
      start() {
        applyLook();
        applySettings();
        ensureDaily(save.data, today());
        if (evaluateAchievements(save.data).length) save.save();
        if (settings().quality === "auto") renderer.setQuality(input.device === "touch" ? "medium" : "high");
        g.scene = "menu";
        showMenu();
        music.start();
      },
      debug: g,
      setAutopilot(v) {
        g.autopilot = !!v;
      },
      ads,
      // Test helper (local only): advance n frames of dt seconds without requestAnimationFrame.
      advance(n = 60, dt = 1 / 60) {
        for (let i = 0; i < n; i++) {
          if (g.scene === "riding" || g.scene === "finishing") rideFrame(dt);
          else if (g.scene === "menu" || g.scene === "result") menuFrame(dt);
        }
        return {
          scene: g.scene,
          time: g.run && g.run.time,
          segment: g.run && g.run.state.segment,
          phase: g.run && g.run.phase
        };
      },
      startRun,
      finishRun,
      goMenu
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/systems/records.js
  var TOP_TIMES = 5;
  var TOP_ENDLESS = 10;
  function insertTime(list, time, date = Date.now()) {
    const entry = {
      t: Math.round(time * 1e3) / 1e3,
      d: date
    };
    const all = [
      ...Array.isArray(list) ? list.filter((e) => e && e.t > 0) : [],
      entry
    ].sort((a, b) => a.t - b.t || a.d - b.d);
    const top = all.slice(0, TOP_TIMES);
    const rank = top.indexOf(entry) + 1 || null;
    return {
      list: top,
      rank
    };
  }
  function insertDistance(list, metres, date = Date.now()) {
    const entry = {
      m: Math.floor(metres),
      d: date
    };
    const all = [
      ...Array.isArray(list) ? list.filter((e) => e && e.m > 0) : [],
      entry
    ].sort((a, b) => b.m - a.m || a.d - b.d);
    const top = all.slice(0, TOP_ENDLESS);
    return {
      list: top,
      rank: top.indexOf(entry) + 1 || null
    };
  }
  function courseTable(times, rivals) {
    const rows = (times || []).map((e, i) => ({
      kind: "me",
      time: e.t,
      date: e.d,
      best: i === 0
    }));
    for (const r of rivals) rows.push({
      kind: "rival",
      level: r.level,
      time: r.time
    });
    return rows.sort((a, b) => a.time - b.time);
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/core/plausibility.js
  var plausibleTime = (time, botTime) => Number.isFinite(time) && time > 0 && time < 180 && (!botTime || time >= botTime * 0.8);
  var plausibleDistance = (m, time) => Number.isFinite(m) && m >= 0 && m <= 1e6 && (!time || m <= time * 260 + 500);

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/systems/leaderboard.js
  function createLeaderboard({ save, loadWorld }) {
    let worldReady = Promise.resolve(null);
    const data = () => save.data;
    return {
      init() {
        worldReady = Promise.resolve().then(() => loadWorld?.()).catch(() => null).then((w) => w || null);
        worldReady.then((w) => {
          if (!w) return;
          const d = data();
          if (d.endless.best > 0) w.submit("endless", {
            value: d.endless.best
          });
          if (d.dailyCourse.best > 0) w.submit("daily", {
            value: d.dailyCourse.best,
            date: d.dailyCourse.date
          });
        });
        return worldReady;
      },
      // A finished course run. Returns the rank among your own top times.
      recordCourse(id, time) {
        const rec = data().courses[id];
        const r = insertTime(rec.top, time);
        rec.top = r.list;
        return r.rank;
      },
      recordEndless(metres, time) {
        const e = data().endless;
        const r = insertDistance(e.top, metres);
        e.top = r.list;
        if (plausibleDistance(metres, time)) worldReady.then((w) => w?.submit("endless", {
          value: e.best,
          time
        })).catch(() => {
        });
        return r.rank;
      },
      recordDaily(date, time, botTime) {
        if (plausibleTime(time, botTime)) worldReady.then((w) => w?.submit("daily", {
          value: data().dailyCourse.best,
          date
        })).catch(() => {
        });
      },
      courseTable(id, rivals) {
        const rec = data().courses[id];
        return courseTable(rec ? rec.top : [], rivals);
      },
      endlessTop() {
        return data().endless.top || [];
      },
      // world(board, scope) → { status: 'ok'|'youtube'|'unavailable'|'unsupported'|'error'|'readonly', rows, myRank, example }
      async world(board2, scope = "world", date = null) {
        if (scope !== "world" && scope !== "24h") return {
          status: "unsupported",
          rows: []
        };
        const w = await worldReady;
        if (!w) return {
          status: "unavailable",
          rows: []
        };
        try {
          return await w.top(board2, date);
        } catch {
          return {
            status: "error",
            rows: []
          };
        }
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/platform/youtube-board.js
  function createYouTubeBoard(platform, save) {
    // TODO SDK: Bestenliste auf YouTube: Bestwert per sendScore senden.
    return {
      async submit(board2) {
        if (board2 !== "endless") return;
        const best = save.data.endless.best;
        if (best > 0) await platform.sendScore(best);
      },
      async top() {
        return {
          status: "youtube",
          rows: []
        };
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/DRIFTLINE/src/main.js
  function worldBoardLoader(platform, save) {
    if (platform.isPlayables) return () => createYouTubeBoard(platform, save);
    if (window.claude && typeof window.claude.use === "function") {
      return () => Promise.reject(new Error("not in this package")).then((m) => m.createArtifactBoard(utcDate));
    }
    if (platform.devPanelWanted) return () => Promise.reject(new Error("not in this package")).then((m) => m.createMockBoard(save));
    return null;
  }
  function fontsReady(timeout = 2e3) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    const load = Promise.all([document.fonts.load('40px "Lilita One"'), document.fonts.load('600 20px "Fredoka"')]).catch(() => {
    });
    return Promise.race([load, new Promise((r) => setTimeout(r, timeout))]);
  }
  async function boot() {
    const platform = await createPlatform();
    // TODO SDK: Spiel bereit (1/2): firstFrameReady – erstes Bild mit Ladebildschirm ist sichtbar
    requestAnimationFrame(() => platform.firstFrameReady());
    let game = null;
    const save = createSaveStore(platform, (status) => {
      if (!game) return;
      if (status === "error") game.setSaveNote(t("save.error"));
      else if (status === "readonly") game.setSaveNote(t("save.readonly"));
      else if (status === "ok") game.setSaveNote("");
    });
    // TODO SDK: Sprache: kommt von YouTube (getLanguage), nie navigator.language
    const [, language] = await Promise.all([save.load(), platform.getLanguage(), fontsReady()]);
    setLanguage(resolveLanguage(save.data.settings.lang, language));
    const canvas = document.getElementById("world");
    let renderer;
    try {
      renderer = createRenderer(canvas);
    } catch (e) {
      platform.logError("webgl", e);
      const loading = document.querySelector('[data-screen="loading"] small');
      if (loading) loading.textContent = t("webgl.missing");
      // TODO SDK: Spiel bereit (2/2): gameReady – erst wenn das Menü bedienbar ist
      platform.gameReady();
      return;
    }
    renderer.resize();
    const fx = createFx(document.getElementById("fx"));
    fx.resize();
    const audio = createAudioEngine();
    // TODO SDK: Ton: YouTube-Stummschaltung beachten (isAudioEnabled)
    audio.setPlatformEnabled(platform.isAudioEnabled());
    const music = createMusic(audio);
    const sfx = createSfx(audio);
    const haptics = createHaptics(() => save.data.settings.haptics);
    const hud = createHud(document.getElementById("hud"));
    const actions = new Proxy({}, { get: (_, key) => game?.actions[key] });
    const screens = createScreens(document.getElementById("ui"), actions);
    hud.el.pause.addEventListener("click", () => game?.onKey("escape"));
    const input = createInput(canvas, {
      isPlaying: () => game?.isPlaying() ?? false,
      onKey: (k) => game?.onKey(k),
      onGesture: () => game?.unlockAudio(),
      travel: () => save.data.settings.travel,
      deadzone: () => save.data.settings.deadzone,
      freeLook: () => save.data.settings.freeLook
    });
    let devPanel = null;
    const showDevPanel = async () => {
      if (platform.isPlayables || devPanel) return;
      const { addDevPanel } = await Promise.reject(new Error("not in this package"));
      platform.rememberDevPanel(true);
      devPanel = addDevPanel(platform, {
        toggleLanguage: () => {
          const s = save.data.settings;
          s.lang = s.lang === "de" || s.lang === "auto" && document.documentElement.lang === "de" ? "en" : "de";
          setLanguage(s.lang);
          save.save(0);
          game.refreshTexts();
        }
      });
    };
    const leaderboard = createLeaderboard({ save, loadWorld: worldBoardLoader(platform, save) });
    game = createGame({ platform, save, renderer, input, hud, screens, fx, audio, music, sfx, haptics, platformLanguage: language, showDevPanel, leaderboard });
    // TODO SDK: Pause: YouTube pausiert – Spielschleife, Musik und Zeichnen anhalten
    platform.onPause(() => game.onSdkPause());
    // TODO SDK: Weiter: YouTube setzt fort – Spiel wieder starten
    platform.onResume(() => game.onSdkResume());
    // TODO SDK: Ton: auf YouTube-Stummschaltung reagieren (onAudioEnabledChange)
    platform.onAudioEnabledChange((enabled) => audio.setPlatformEnabled(enabled));
    audio.start();
    const unlock = () => game.unlockAudio();
    window.addEventListener("pointerdown", unlock, { capture: true });
    window.addEventListener("keydown", unlock, { capture: true });
    const onResize = () => game.resize();
    new ResizeObserver(onResize).observe(document.getElementById("app"));
    window.addEventListener("resize", onResize);
    if (!platform.isPlayables && platform.devPanelWanted) showDevPanel();
    if (!platform.isPlayables) {
      window.__driftline = { game, save, renderer, platform, input };
      if (/[?&]autopilot=1/.test(location.search)) game.setAutopilot(true);
    }
    game.start();
    document.querySelector('[data-screen="loading"]')?.remove();
    // TODO SDK: Spiel bereit (2/2): gameReady – erst wenn das Menü bedienbar ist
    requestAnimationFrame(() => platform.gameReady());
    leaderboard.init();
  }
  boot().catch((err) => {
    console.error(err);
    const el = document.querySelector('[data-screen="loading"] small');
    if (el) el.textContent = "Fehler beim Laden / Loading error";
  });
})();
