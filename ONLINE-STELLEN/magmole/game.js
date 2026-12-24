// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/render/palette.js
  var WORLD = {
    garden: {
      soil: [
        "#a8643a",
        "#7d4527"
      ],
      speck: [
        "#c98a54",
        "#5e3019"
      ],
      rim: "#e2a468",
      back: [
        "#3b1f1c",
        "#2a1418"
      ],
      stone: [
        "#a49a8c",
        "#6e655c"
      ],
      rock: [
        "#4d4550",
        "#332d3a",
        "#776c7c"
      ],
      sand: "#e6c06a",
      accent: "#8bd450",
      dark: [
        22,
        9,
        16
      ]
    },
    crystal: {
      soil: [
        "#6a4a8c",
        "#4a2f6b"
      ],
      speck: [
        "#9270ba",
        "#33204e"
      ],
      rim: "#b893e6",
      back: [
        "#241540",
        "#170c2c"
      ],
      stone: [
        "#a7a0c8",
        "#6c6390"
      ],
      rock: [
        "#3a3560",
        "#262142",
        "#6a62a0"
      ],
      sand: "#d8b8f0",
      accent: "#5ff0e0",
      dark: [
        14,
        7,
        30
      ]
    },
    ice: {
      soil: [
        "#5d8fae",
        "#3a6484"
      ],
      speck: [
        "#8fc3de",
        "#28495f"
      ],
      rim: "#c6ecfb",
      back: [
        "#123049",
        "#0a1e32"
      ],
      stone: [
        "#c4dbe8",
        "#7d9db2"
      ],
      rock: [
        "#33506b",
        "#20364c",
        "#6f94b0"
      ],
      sand: "#e4f2f7",
      accent: "#ffffff",
      dark: [
        5,
        16,
        32
      ]
    },
    city: {
      soil: [
        "#5f7a4c",
        "#405a38"
      ],
      speck: [
        "#86a468",
        "#2c4028"
      ],
      rim: "#a9c97f",
      back: [
        "#17281f",
        "#0d1a16"
      ],
      stone: [
        "#c0b48e",
        "#867b5b"
      ],
      rock: [
        "#4f5a48",
        "#343d31",
        "#828d70"
      ],
      sand: "#dccf8e",
      accent: "#ffd23f",
      dark: [
        6,
        18,
        14
      ]
    },
    reactor: {
      soil: [
        "#7a3a34",
        "#4f2024"
      ],
      speck: [
        "#a9584a",
        "#351217"
      ],
      rim: "#e07a56",
      back: [
        "#2a0f16",
        "#18070d"
      ],
      stone: [
        "#9a8f98",
        "#5f5660"
      ],
      rock: [
        "#3c3f4c",
        "#262833",
        "#6d7284"
      ],
      sand: "#e8a45a",
      accent: "#5dffb0",
      dark: [
        26,
        4,
        8
      ]
    }
  };
  var SKY = [
    [
      "#7fd0f5",
      "#fbe6b8"
    ],
    [
      "#5bb8f0",
      "#d8f3ff"
    ],
    [
      "#f79a5b",
      "#ffd98a"
    ],
    [
      "#5a4aa8",
      "#f28a7a"
    ],
    [
      "#1c2352",
      "#4d4a8c"
    ]
  ];
  var GARDEN = {
    grass: "#6fbf3f",
    grassDark: "#3f8a2c",
    hill: "#58a838",
    far: "#8fcf6a",
    fence: "#fff4dc",
    fenceShade: "#d8b98a",
    flower: [
      "#ffd23f",
      "#ff7a59",
      "#ff9ed2",
      "#fff"
    ],
    wood: "#8a4b25",
    door: "#c9402c",
    window: "#ffe58a"
  };
  var GEM = {
    copper: [
      "#ffb27a",
      "#d86a2c",
      "#7e3410"
    ],
    amber: [
      "#ffe58a",
      "#ffb01f",
      "#a35a00"
    ],
    emerald: [
      "#9dffc0",
      "#1fd46c",
      "#0a7a3c"
    ],
    ruby: [
      "#ff9db0",
      "#ff2f5a",
      "#96092e"
    ],
    diamond: [
      "#ffffff",
      "#9be8ff",
      "#3b9bd0"
    ]
  };
  var LAVA = {
    hot: "#fff4b0",
    light: "#ffc23a",
    mid: "#ff7a14",
    deep: "#d32b06",
    dark: "#8a1204"
  };
  var UI = {
    ink: "#1f0f12",
    gold: "#ffc93a",
    cream: "#fff1d6",
    orange: "#ff8a1f",
    red: "#ff4326",
    teal: "#5ff0e0",
    green: "#8bd450"
  };
  var FUR = {
    plum: [
      "#8a6a9c",
      "#5b4270",
      "#38264a"
    ],
    cocoa: [
      "#b98a63",
      "#80583a",
      "#4e3220"
    ],
    ash: [
      "#aab0ba",
      "#737a86",
      "#474c56"
    ],
    honey: [
      "#ffd98a",
      "#e3a23c",
      "#94601a"
    ],
    moss: [
      "#a9c987",
      "#6b9150",
      "#3d5a2d"
    ],
    rose: [
      "#ffc0cf",
      "#ea7f9c",
      "#a0405f"
    ],
    ocean: [
      "#8fd3f0",
      "#3a8fc0",
      "#1c527a"
    ],
    snow: [
      "#ffffff",
      "#dfe6ee",
      "#9aa8b8"
    ],
    ember: [
      "#ffb07a",
      "#d8482a",
      "#7c1a12"
    ],
    night: [
      "#5a5f8c",
      "#2b2e52",
      "#14162e"
    ],
    gold: [
      "#fff2a8",
      "#f5b81f",
      "#a86a00"
    ]
  };
  var HATS = [
    "miner",
    "red",
    "viking",
    "chef",
    "straw",
    "propeller",
    "wizard",
    "diver",
    "crown"
  ];
  var HAT_COLOR = {
    miner: [
      "#ffd23f",
      "#d89a10"
    ],
    red: [
      "#ff5a48",
      "#b3261c"
    ],
    viking: [
      "#b9c2cc",
      "#6f7a86"
    ],
    chef: [
      "#ffffff",
      "#d5dbe2"
    ],
    straw: [
      "#f3d88a",
      "#c29a45"
    ],
    propeller: [
      "#4cc3f0",
      "#1c7aa8"
    ],
    wizard: [
      "#7a5cf0",
      "#4429a8"
    ],
    diver: [
      "#e8a640",
      "#96600f"
    ],
    crown: [
      "#ffdf5a",
      "#c98a00"
    ]
  };
  var GOGGLES = {
    brass: "#d99a3a",
    steel: "#b8c3cf",
    mint: "#4fe0a8",
    pink: "#ff7ab8",
    lava: "#ff5a1f",
    ice: "#8fe6ff",
    gold: "#ffd23f"
  };
  var TRAILS = {
    dirt: null,
    spark: [
      "#ffd23f",
      "#fff4b0"
    ],
    mint: [
      "#5dffb0",
      "#c8ffe4"
    ],
    bubble: [
      "#7ad7ff",
      "#ffffff"
    ],
    petal: [
      "#ff9ed2",
      "#ffd6ec"
    ],
    star: [
      "#fff",
      "#ffe58a"
    ],
    rainbow: [
      "#ff5a5a",
      "#ffb01f",
      "#ffe84a",
      "#5dff7a",
      "#5ac8ff",
      "#b57aff"
    ]
  };
  var NATIONS = {
    de: [
      "h",
      "#1c1c1c",
      "#dd2222",
      "#ffce00"
    ],
    at: [
      "h",
      "#ed2939",
      "#ffffff",
      "#ed2939"
    ],
    ch: [
      "v",
      "#d52b1e",
      "#ffffff",
      "#d52b1e"
    ],
    fr: [
      "v",
      "#1f3fa8",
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
      "#1f6fd0",
      "#ffd500"
    ],
    se: [
      "h",
      "#1a6aa7",
      "#fecc00",
      "#1a6aa7"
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
    br: [
      "h",
      "#009c3b",
      "#ffdf00",
      "#002776"
    ],
    us: [
      "h",
      "#b22234",
      "#ffffff",
      "#3c3b6e"
    ],
    jp: [
      "v",
      "#ffffff",
      "#bc002d",
      "#ffffff"
    ],
    gb: [
      "v",
      "#012169",
      "#ffffff",
      "#c8102e"
    ],
    tr: [
      "h",
      "#e30a17",
      "#ffffff",
      "#e30a17"
    ],
    in: [
      "h",
      "#ff9933",
      "#ffffff",
      "#138808"
    ]
  };
  var MEDAL = [
    "#5a4a44",
    "#d98a4a",
    "#cfd8e2",
    "#ffd23f"
  ];
  var RIVAL = [
    "#cfd8e2",
    "#7ad7ff",
    "#ff7a59"
  ];

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/meta/cosmetics.js
  var RARE = {
    fur: {
      plum: "common",
      cocoa: "common",
      ash: "common",
      honey: "common",
      moss: "rare",
      rose: "rare",
      ocean: "rare",
      snow: "epic",
      ember: "epic",
      night: "epic",
      gold: "legendary"
    },
    hat: {
      miner: "common",
      red: "common",
      straw: "common",
      chef: "rare",
      propeller: "rare",
      viking: "rare",
      diver: "epic",
      wizard: "epic",
      crown: "legendary"
    },
    goggles: {
      brass: "common",
      steel: "common",
      mint: "rare",
      pink: "rare",
      lava: "epic",
      ice: "epic",
      gold: "legendary"
    },
    trail: {
      dirt: "common",
      spark: "common",
      mint: "rare",
      bubble: "rare",
      petal: "rare",
      star: "epic",
      rainbow: "legendary"
    }
  };
  var list = (slot, keys) => keys.map((key) => ({
    id: `${slot}_${key}`,
    slot,
    key,
    rarity: RARE[slot][key] || "common"
  }));
  var SLOTS = [
    "fur",
    "hat",
    "goggles",
    "trail",
    "scarf"
  ];
  var ITEMS = [
    ...list("fur", Object.keys(FUR)),
    ...list("hat", HATS),
    ...list("goggles", Object.keys(GOGGLES)),
    ...list("trail", Object.keys(TRAILS)),
    {
      id: "scarf_none",
      slot: "scarf",
      key: null,
      rarity: "common"
    },
    ...Object.keys(NATIONS).map((code2) => ({
      id: "scarf_" + code2,
      slot: "scarf",
      key: code2,
      rarity: "rare",
      nation: true
    }))
  ];
  var BY_ID = Object.fromEntries(ITEMS.map((i) => [
    i.id,
    i
  ]));
  var DEFAULTS = {
    fur: "fur_plum",
    hat: "hat_miner",
    goggles: "goggles_brass",
    trail: "trail_dirt",
    scarf: "scarf_none"
  };
  var LEVEL_UNLOCKS = [
    "hat_red",
    "trail_spark",
    "fur_cocoa",
    "scarf_de",
    "goggles_steel",
    "hat_straw",
    "fur_honey",
    "trail_mint",
    "scarf_at",
    "hat_chef",
    "fur_moss",
    "scarf_ch",
    "goggles_mint",
    "hat_propeller",
    "trail_bubble",
    "fur_ocean",
    "scarf_fr",
    "hat_viking",
    "goggles_pink",
    "fur_rose",
    "trail_petal",
    "scarf_it",
    "fur_snow",
    "hat_diver",
    "scarf_ua",
    "goggles_lava",
    "fur_ember",
    "trail_star",
    "hat_wizard",
    "goggles_ice",
    "fur_night",
    "scarf_br",
    "goggles_gold",
    "trail_rainbow",
    "fur_gold",
    "hat_crown"
  ];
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
    for (const s of SLOTS) {
      const id = c.equipped[s];
      if (BY_ID[id]?.slot !== s || !c.owned.includes(id)) c.equipped[s] = DEFAULTS[s];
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
  var WEIGHT = {
    common: 6,
    rare: 4,
    epic: 2,
    legendary: 1
  };
  function randomUnowned(c, rnd = Math.random) {
    const left = ITEMS.filter((i) => !c.owned.includes(i.id));
    let q = rnd() * left.reduce((a, i) => a + WEIGHT[i.rarity], 0);
    for (const i of left) {
      q -= WEIGHT[i.rarity];
      if (q < 0) return i.id;
    }
    return left.length ? left.at(-1).id : null;
  }
  var lookOf = (c) => Object.fromEntries(SLOTS.map((s) => [
    s,
    BY_ID[c?.equipped?.[s]]?.key ?? BY_ID[DEFAULTS[s]].key
  ]));

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/meta/save.js
  var SAVE_VERSION = 2;
  var CONTROL_MODES = [
    "anywhere",
    "left",
    "right"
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
        shaft: 0
      },
      stats: {
        runs: 0,
        shafts: 0,
        cores: 0,
        gems: 0,
        chests: 0,
        worms: 0,
        plugs: 0,
        beetles: 0,
        dug: 0,
        bestLead: 0,
        playTime: 0
      },
      tutorial: {
        done: false,
        dyn: false
      },
      intro: {},
      counters: {
        runs: 0
      },
      // since version 2: rewards and competition
      coins: 0,
      profile: {
        xp: 0
      },
      cosmetics: defaultCosmetics(),
      workshop: {
        drill: 0,
        lamp: 0,
        legs: 0,
        helmet: 0
      },
      finds: {},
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
        shaft: 0,
        runs: 0,
        beat: false
      },
      seen: {}
    };
  }
  var isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  var MIGRATIONS = {
    // the first test build knew only records: what was already played becomes coins and XP
    1: (d) => {
      const s = isObject(d.stats) ? d.stats : {}, n = (k) => Number.isFinite(s[k]) ? Math.max(0, s[k]) : 0;
      return {
        ...d,
        v: 2,
        coins: Math.min(600, Math.round(n("gems") * 0.5 + n("shafts") * 6)),
        profile: {
          xp: Math.min(2500, Math.round(n("runs") * 10 + n("shafts") * 14 + n("gems") * 0.4))
        }
      };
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
    out.best.score = Math.max(0, Math.floor(out.best.score));
    out.best.shaft = Math.max(0, Math.floor(out.best.shaft));
    if (!CONTROL_MODES.includes(out.settings.controls)) out.settings.controls = "anywhere";
    for (const k of [
      "music",
      "sfx"
    ]) out.settings[k] = Math.max(0, Math.min(1, out.settings[k]));
    out.coins = Math.max(0, Math.floor(out.coins));
    out.profile.xp = Math.max(0, Math.floor(out.profile.xp));
    ensureCosmetics(out.cosmetics);
    for (const k of [
      "drill",
      "lamp",
      "legs",
      "helmet"
    ]) out.workshop[k] = Math.max(0, Math.min(10, Math.floor(out.workshop[k])));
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
    const st = save.stats, s = r.stats || {};
    st.runs++;
    for (const k of [
      "shafts",
      "cores",
      "gems",
      "chests",
      "worms",
      "plugs",
      "beetles"
    ]) st[k] += s[k] || 0;
    st.dug += Math.round(s.dug || 0);
    st.bestLead = Math.max(st.bestLead, s.bestLead || 0);
    st.playTime += r.time || 0;
    save.counters.runs++;
    const newBest = !r.daily && r.score > save.best.score, newShaft = !r.daily && r.shaft > save.best.shaft;
    if (newBest) save.best.score = r.score;
    if (newShaft) save.best.shaft = r.shaft;
    if (r.shaft >= 2) save.tutorial.done = true;
    return {
      newBest,
      newShaft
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/i18n/de.js
  var de_default = {
    on: "An",
    off: "Aus",
    pause: "Pause",
    nocanvas: "Dieses Ger\xE4t kann das Spiel leider nicht zeichnen.",
    "title.play": "GRABEN!",
    "title.best": "Rekord {n} \xB7 Schacht {s}",
    "title.first": "Grab tief. Schnapp den Kern. Renn!",
    "title.keys": "Pfeiltasten oder Maus halten \xB7 Leertaste = Dynamit",
    "pause.title": "PAUSE",
    "pause.resume": "WEITER",
    "pause.restart": "Neu starten",
    "pause.settings": "Einstellungen",
    "pause.menu": "Men\xFC",
    "set.title": "Einstellungen",
    "set.music": "Musik",
    "set.sfx": "Ger\xE4usche",
    "set.shake": "Bild wackelt",
    "set.haptics": "Vibration",
    "set.controls": "Steuerung",
    "set.c.anywhere": "\xDCberall",
    "set.c.left": "Links",
    "set.c.right": "Rechts",
    "set.c.note.anywhere": "Ziehen, wo du willst. Tippen = Dynamit.",
    "set.c.note.left": "Links lenken, rechts tippen = Dynamit.",
    "set.c.note.right": "Rechts lenken, links tippen = Dynamit.",
    "set.lang": "Sprache",
    "lang.auto": "Auto",
    "set.quality": "Grafik",
    "set.q.auto": "Auto",
    "set.q.high": "Hoch",
    "set.q.medium": "Mittel",
    "set.q.low": "Niedrig",
    "set.debug": "Test-Leiste",
    "set.back": "ZUR\xDCCK",
    "hud.shaft": "Schacht {n}",
    "hud.lamp": "Lampe",
    "hud.lava": "Lava",
    "hud.way": "R\xFCckweg",
    "hud.way.good": "sicher",
    "hud.way.mid": "knapp",
    "hud.way.bad": "zu lang",
    "hud.dyn": "Dynamit",
    "hud.helmet": "Helm",
    "tut.drag": "ZIEHEN",
    "tut.keys": "PFEILTASTEN / MAUS HALTEN",
    "tut.core": "HOL DEN KERN!",
    "tut.out": "RAUS HIER!",
    "tut.tap": "TIPPEN = DYNAMIT",
    "tut.space": "LEERTASTE = DYNAMIT",
    "ban.shaft": "SCHACHT {n}",
    "ban.retry": "NOCHMAL RUNTER",
    "ban.flee": "RAUS!",
    "ban.lampOut": "LAMPE AUS \u2013 RAUS!",
    "ban.worm": "LAVAWURM!",
    "ban.plug": "LAVA GESTOPPT!",
    "ban.helmet": "HELM H\xC4LT!",
    "ban.wormHit": "VOLLTREFFER!",
    "ban.revive": "WEITER GEHT\u2019S!",
    "world.0": "GARTENBODEN",
    "world.1": "KRISTALLH\xD6HLE",
    "world.2": "EISZEIT",
    "world.3": "VERSUNKENE STADT",
    "world.4": "ERDREAKTOR",
    "new": "NEU",
    "new.boulder": "Felsbrocken",
    "new.boulder.t": "Fallen, wenn du drunter gr\xE4bst. Halten Lava auf!",
    "new.gas": "Gasblasen",
    "new.gas.t": "Platzen bei Ber\xFChrung und schleudern dich weg.",
    "new.worm": "Lavawurm",
    "new.worm.t": "Jagt dich nach oben. Dynamit bet\xE4ubt ihn!",
    "new.vein": "Lava-Adern",
    "new.vein.t": "Hei\xDFe Taschen. Nicht anbohren!",
    "new.beetle": "K\xE4fer",
    "new.beetle.t": "Sch\xFCtten deinen Tunnel zu. Lauf sie um!",
    "new.crawler": "Kriecher",
    "new.crawler.t": "Kreuzen den Weg und werfen dich um.",
    "new.sand": "Treibsand",
    "new.sand.t": "Rieselt hinter dir wieder zu.",
    "home.done": "GESCHAFFT!",
    "home.close": "HAARSCHARF!",
    "home.boss": "WURM ABGEH\xC4NGT!",
    "home.none": "OHNE KERN \u2026",
    "home.loot": "Beute",
    "home.core": "Kern",
    "home.lead": "Vorsprung {s} s",
    "home.helmetBack": "Neuer Helm!",
    "home.lostHelmet": "Helm weg!",
    "home.worm": "Wurm",
    "over.lava": "GEGRILLT!",
    "over.worm": "VERSCHLUCKT!",
    "over.dark": "SCHICHT IM SCHACHT",
    "over.score": "Punkte",
    "over.record": "NEUER REKORD!",
    "over.best": "Rekord: {n}",
    "over.shaft": "Sch\xE4chte",
    "over.gems": "Edelsteine",
    "over.lead": "Bester Vorsprung",
    "over.time": "Zeit",
    "over.again": "NOCHMAL",
    "over.menu": "Men\xFC",
    "tip.straight": "Tipp: Ein gerader Tunnel ist ein schneller R\xFCckweg.",
    "tip.dyn": "Tipp: Dynamit sprengt Stein und bet\xE4ubt den Wurm.",
    "tip.boulder": "Tipp: Lass Felsbrocken hinter dir fallen. Sie halten die Lava auf.",
    "tip.lamp": "Tipp: Leuchtkristalle laden die Lampe auf.",
    "tip.way": "Tipp: Wird \u201ER\xFCckweg\u201C rot, grab dich gerade zum Kern.",
    // phase 2: rewards
    "dec": ",",
    "lvl": "Level {n}",
    "menu.shop": "Werkstatt",
    "menu.wardrobe": "Garderobe",
    "menu.tasks": "Aufgaben",
    "menu.collection": "Sammlung",
    "shop.drill": "Bohrer",
    "shop.drill.t": "Gr\xE4bt schneller.",
    "shop.lamp": "Lampe",
    "shop.lamp.t": "Leuchtet l\xE4nger.",
    "shop.legs": "Beine",
    "shop.legs.t": "Rennen schneller.",
    "shop.helmet": "Helm",
    "shop.helmet.t": "Schiebt die Lava weiter weg.",
    "shop.max": "MAX",
    "shop.note": "M\xFCnzen gibt es nur f\xFCrs Spielen.",
    "wardrobe.note": "Alles wird erspielt. Gesperrtes kannst du anprobieren.",
    "slot.fur": "Fell",
    "slot.hat": "Helm",
    "slot.goggles": "Brille",
    "slot.trail": "Spur",
    "slot.scarf": "Schal",
    "rarity.common": "Gew\xF6hnlich",
    "rarity.rare": "Selten",
    "rarity.epic": "Episch",
    "rarity.legendary": "Legend\xE4r",
    "locked.level": "ab Level {n}",
    "locked.chest": "aus der Kiste",
    "item.fur_plum": "Pflaume",
    "item.fur_cocoa": "Kakao",
    "item.fur_ash": "Asche",
    "item.fur_honey": "Honig",
    "item.fur_moss": "Moos",
    "item.fur_rose": "Rose",
    "item.fur_ocean": "Ozean",
    "item.fur_snow": "Schnee",
    "item.fur_ember": "Glut",
    "item.fur_night": "Nacht",
    "item.fur_gold": "Gold",
    "item.hat_miner": "Grubenhelm",
    "item.hat_red": "Feuerwehr",
    "item.hat_viking": "Wikinger",
    "item.hat_chef": "Kochm\xFCtze",
    "item.hat_straw": "Strohhut",
    "item.hat_propeller": "Propeller",
    "item.hat_wizard": "Zauberer",
    "item.hat_diver": "Taucher",
    "item.hat_crown": "Krone",
    "item.goggles_brass": "Messing",
    "item.goggles_steel": "Stahl",
    "item.goggles_mint": "Minze",
    "item.goggles_pink": "Pink",
    "item.goggles_lava": "Lava",
    "item.goggles_ice": "Eis",
    "item.goggles_gold": "Gold",
    "item.trail_dirt": "Erde",
    "item.trail_spark": "Funken",
    "item.trail_mint": "Minze",
    "item.trail_bubble": "Blasen",
    "item.trail_petal": "Bl\xFCten",
    "item.trail_star": "Sterne",
    "item.trail_rainbow": "Regenbogen",
    "item.scarf_none": "Ohne",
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
    "nation.br": "Brasilien",
    "nation.us": "USA",
    "nation.jp": "Japan",
    "nation.gb": "Gro\xDFbritannien",
    "nation.tr": "T\xFCrkei",
    "nation.in": "Indien",
    "task.gems": "Sammle {n} Edelsteine",
    "task.shaft": "Schaffe {n} Sch\xE4chte in einer Runde",
    "task.cores": "Bring {n} Kerne nach oben",
    "task.lead": "{n} s Vorsprung vor der Lava",
    "task.runs": "Spiel {n} Runden",
    "task.chests": "\xD6ffne {n} Truhen",
    "task.beetles": "\xDCberrenne {n} K\xE4fer",
    "task.worms": "H\xE4ng den Lavawurm ab: {n}\xD7",
    "task.finds": "Grab {n} Fundst\xFCcke aus",
    "tasks.new": "Morgen gibt es drei neue Aufgaben.",
    "streak.title": "Tage in Folge",
    "streak.day": "Tag {d}",
    "chest.open": "KISTE \xD6FFNEN",
    "chest.next": "Noch {n}\xD7 spielen bis zur \xDCberraschungskiste",
    "chest.title": "\xDCBERRASCHUNG!",
    "tab.finds": "Fundbuch",
    "tab.medals": "Medaillen",
    "tab.ach": "Erfolge",
    "finds.count": "{n} von {m} gefunden",
    "find.ammonite": "Ammonit",
    "find.boot": "Alter Stiefel",
    "find.coin": "Goldm\xFCnze",
    "find.trilobite": "Trilobit",
    "find.egg": "Dino-Ei",
    "find.amberfly": "Bernstein-Fliege",
    "find.tusk": "Mammutzahn",
    "find.fish": "Eisfisch",
    "find.axe": "Steinaxt",
    "find.vase": "Amphore",
    "find.mask": "Goldmaske",
    "find.idol": "Steinkopf",
    "find.meteor": "Meteorit",
    "find.skull": "Dino-Sch\xE4del",
    "find.cog": "Riesen-Zahnrad",
    "medal.0": "Noch keine",
    "medal.1": "Bronze",
    "medal.2": "Silber",
    "medal.3": "Gold",
    "medal.note": "Schaff beide Sch\xE4chte einer Welt. Je weniger Edelsteine liegen bleiben, desto besser.",
    "ach.shaft5": "Schacht 5 erreicht",
    "ach.shaft10": "Schacht 10 erreicht",
    "ach.shaft20": "Schacht 20 erreicht",
    "ach.score50k": "50.000 Punkte in einer Runde",
    "ach.gems1k": "1.000 Edelsteine",
    "ach.gems10k": "10.000 Edelsteine",
    "ach.gems50k": "50.000 Edelsteine",
    "ach.plug1": "Lava mit einem Felsbrocken gestoppt",
    "ach.plugs20": "Lava 20-mal gestoppt",
    "ach.worm1": "Lavawurm abgeh\xE4ngt",
    "ach.worms50": "50 Lavaw\xFCrmer abgeh\xE4ngt",
    "ach.lead8": "8 Sekunden Vorsprung",
    "ach.beetles100": "100 K\xE4fer \xFCberrannt",
    "ach.finds5": "5 Fundst\xFCcke im Buch",
    "ach.findsAll": "Fundbuch voll",
    "ach.gold1": "Erste Goldmedaille",
    "ach.gold5": "Gold in allen Welten",
    "ach.shop1": "Ein Werkzeug auf MAX",
    "ach.shopAll": "Alles auf MAX",
    "ach.streak7": "7 Tage in Folge",
    "news.find": "Neues Fundst\xFCck",
    "news.item": "Neu in der Garderobe",
    "news.task": "Aufgabe geschafft",
    "news.ach": "Erfolg",
    "news.home": "Dein Bau w\xE4chst",
    "home.size.1": "Ein Fenster",
    "home.size.2": "Ein Kamin",
    "home.size.3": "Eine Fahne",
    "home.size.4": "Ein Blumenbeet",
    "home.size.5": "Ein Diamant",
    "home.size.6": "Ein Palast",
    "goal.best": "Nur noch {n} Punkte bis zu deinem Rekord",
    "goal.level": "Nur noch {n} XP bis Level {l}",
    "goal.task": "{what}: nur noch {n}",
    "goal.chest": "Nur noch {n}\xD7 spielen bis zur \xDCberraschungskiste",
    "streak.toast": "Tag {d} in Folge: +{n} M\xFCnzen",
    // phase 3 and 4: competition, ads
    "daily.title": "Tagesschacht",
    "rival.name": "Dachs Bodo",
    "rival.digs": "Dachs Bodo gr\xE4bt mit",
    "rival.rookie": "Lehrling",
    "rival.digger": "Hauer",
    "rival.foreman": "Steiger",
    "rival.out": "{r} h\xF6rt bei {n} auf. Hol ihn dir!",
    "rival.won": "{r}: geschlagen!",
    "rival.next": "N\xE4chstes Mal kommt er als {x}: {n} Punkte.",
    "rival.lost": "{r} lag noch {n} Punkte vorn.",
    "ban.rival": "BODO GESCHLAGEN!",
    "ban.record": "NEUER REKORD!",
    "mark.best": "Rekord",
    "mark.today": "Heute",
    "over.today": "BESTE RUNDE HEUTE!",
    "over.todaybest": "Heute dein Bester: {n}",
    "over.double": "M\xFCnzen \xD72",
    "offer.title": "HEISS, HEISS!",
    "offer.text": "Schau eine Werbung an: Die Lava weicht zur\xFCck und du rennst weiter.",
    "offer.yes": "WEITERRENNEN",
    "offer.no": "Nein, abrechnen"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/i18n/en.js
  var en_default = {
    on: "On",
    off: "Off",
    pause: "Pause",
    nocanvas: "Sorry, this device cannot draw the game.",
    "title.play": "DIG!",
    "title.best": "Best {n} \xB7 Shaft {s}",
    "title.first": "Dig deep. Grab the core. Run!",
    "title.keys": "Arrow keys or hold the mouse \xB7 Space = dynamite",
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
    "set.c.anywhere": "Anywhere",
    "set.c.left": "Left",
    "set.c.right": "Right",
    "set.c.note.anywhere": "Drag anywhere. Tap = dynamite.",
    "set.c.note.left": "Steer left, tap right = dynamite.",
    "set.c.note.right": "Steer right, tap left = dynamite.",
    "set.lang": "Language",
    "lang.auto": "Auto",
    "set.quality": "Graphics",
    "set.q.auto": "Auto",
    "set.q.high": "High",
    "set.q.medium": "Medium",
    "set.q.low": "Low",
    "set.debug": "Test bar",
    "set.back": "BACK",
    "hud.shaft": "Shaft {n}",
    "hud.lamp": "Lamp",
    "hud.lava": "Lava",
    "hud.way": "Way back",
    "hud.way.good": "safe",
    "hud.way.mid": "tight",
    "hud.way.bad": "too long",
    "hud.dyn": "Dynamite",
    "hud.helmet": "Helmet",
    "tut.drag": "DRAG",
    "tut.keys": "ARROW KEYS / HOLD MOUSE",
    "tut.core": "GRAB THE CORE!",
    "tut.out": "GET OUT!",
    "tut.tap": "TAP = DYNAMITE",
    "tut.space": "SPACE = DYNAMITE",
    "ban.shaft": "SHAFT {n}",
    "ban.retry": "DOWN AGAIN",
    "ban.flee": "RUN!",
    "ban.lampOut": "LAMP OUT \u2013 RUN!",
    "ban.worm": "LAVA WORM!",
    "ban.plug": "LAVA BLOCKED!",
    "ban.helmet": "HELMET SAVED YOU!",
    "ban.wormHit": "DIRECT HIT!",
    "ban.revive": "KEEP GOING!",
    "world.0": "GARDEN SOIL",
    "world.1": "CRYSTAL CAVE",
    "world.2": "ICE AGE",
    "world.3": "SUNKEN CITY",
    "world.4": "EARTH REACTOR",
    "new": "NEW",
    "new.boulder": "Boulders",
    "new.boulder.t": "Fall when you dig below. They hold back lava!",
    "new.gas": "Gas pockets",
    "new.gas.t": "Burst when touched and throw you away.",
    "new.worm": "Lava worm",
    "new.worm.t": "Hunts you to the top. Dynamite stuns it!",
    "new.vein": "Lava veins",
    "new.vein.t": "Hot pockets. Do not drill them!",
    "new.beetle": "Beetles",
    "new.beetle.t": "Fill up your tunnel. Run them over!",
    "new.crawler": "Crawlers",
    "new.crawler.t": "Cross your way and knock you over.",
    "new.sand": "Quicksand",
    "new.sand.t": "Trickles shut behind you.",
    "home.done": "MADE IT!",
    "home.close": "SO CLOSE!",
    "home.boss": "WORM OUTRUN!",
    "home.none": "NO CORE \u2026",
    "home.loot": "Loot",
    "home.core": "Core",
    "home.lead": "Lead {s} s",
    "home.helmetBack": "New helmet!",
    "home.lostHelmet": "Helmet lost!",
    "home.worm": "Worm",
    "over.lava": "ROASTED!",
    "over.worm": "SWALLOWED!",
    "over.dark": "LIGHTS OUT",
    "over.score": "Points",
    "over.record": "NEW RECORD!",
    "over.best": "Best: {n}",
    "over.shaft": "Shafts",
    "over.gems": "Gems",
    "over.lead": "Best lead",
    "over.time": "Time",
    "over.again": "AGAIN",
    "over.menu": "Menu",
    "tip.straight": "Tip: a straight tunnel is a fast way back.",
    "tip.dyn": "Tip: dynamite blasts stone and stuns the worm.",
    "tip.boulder": "Tip: let boulders drop behind you. They hold back the lava.",
    "tip.lamp": "Tip: glowing crystals refill your lamp.",
    "tip.way": "Tip: when \u201CWay back\u201D turns red, dig straight to the core.",
    // phase 2: rewards
    "dec": ".",
    "lvl": "Level {n}",
    "menu.shop": "Workshop",
    "menu.wardrobe": "Wardrobe",
    "menu.tasks": "Tasks",
    "menu.collection": "Collection",
    "shop.drill": "Drill",
    "shop.drill.t": "Digs faster.",
    "shop.lamp": "Lamp",
    "shop.lamp.t": "Shines longer.",
    "shop.legs": "Legs",
    "shop.legs.t": "Run faster.",
    "shop.helmet": "Helmet",
    "shop.helmet.t": "Pushes the lava further back.",
    "shop.max": "MAX",
    "shop.note": "Coins only come from playing.",
    "wardrobe.note": "Everything is earned. Try on locked things for a look.",
    "slot.fur": "Fur",
    "slot.hat": "Hat",
    "slot.goggles": "Goggles",
    "slot.trail": "Trail",
    "slot.scarf": "Scarf",
    "rarity.common": "Common",
    "rarity.rare": "Rare",
    "rarity.epic": "Epic",
    "rarity.legendary": "Legendary",
    "locked.level": "at level {n}",
    "locked.chest": "from a chest",
    "item.fur_plum": "Plum",
    "item.fur_cocoa": "Cocoa",
    "item.fur_ash": "Ash",
    "item.fur_honey": "Honey",
    "item.fur_moss": "Moss",
    "item.fur_rose": "Rose",
    "item.fur_ocean": "Ocean",
    "item.fur_snow": "Snow",
    "item.fur_ember": "Ember",
    "item.fur_night": "Night",
    "item.fur_gold": "Gold",
    "item.hat_miner": "Miner",
    "item.hat_red": "Fire crew",
    "item.hat_viking": "Viking",
    "item.hat_chef": "Chef",
    "item.hat_straw": "Straw hat",
    "item.hat_propeller": "Propeller",
    "item.hat_wizard": "Wizard",
    "item.hat_diver": "Diver",
    "item.hat_crown": "Crown",
    "item.goggles_brass": "Brass",
    "item.goggles_steel": "Steel",
    "item.goggles_mint": "Mint",
    "item.goggles_pink": "Pink",
    "item.goggles_lava": "Lava",
    "item.goggles_ice": "Ice",
    "item.goggles_gold": "Gold",
    "item.trail_dirt": "Dirt",
    "item.trail_spark": "Sparks",
    "item.trail_mint": "Mint",
    "item.trail_bubble": "Bubbles",
    "item.trail_petal": "Petals",
    "item.trail_star": "Stars",
    "item.trail_rainbow": "Rainbow",
    "item.scarf_none": "None",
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
    "nation.br": "Brazil",
    "nation.us": "USA",
    "nation.jp": "Japan",
    "nation.gb": "Great Britain",
    "nation.tr": "T\xFCrkiye",
    "nation.in": "India",
    "task.gems": "Collect {n} gems",
    "task.shaft": "Clear {n} shafts in one run",
    "task.cores": "Bring up {n} cores",
    "task.lead": "Beat the lava by {n} s",
    "task.runs": "Play {n} runs",
    "task.chests": "Open {n} chests",
    "task.beetles": "Run over {n} beetles",
    "task.worms": "Outrun the lava worm: {n}\xD7",
    "task.finds": "Dig up {n} finds",
    "tasks.new": "Three new tasks tomorrow.",
    "streak.title": "Days in a row",
    "streak.day": "Day {d}",
    "chest.open": "OPEN CHEST",
    "chest.next": "Play {n}\xD7 more for the surprise chest",
    "chest.title": "SURPRISE!",
    "tab.finds": "Finds",
    "tab.medals": "Medals",
    "tab.ach": "Feats",
    "finds.count": "{n} of {m} found",
    "find.ammonite": "Ammonite",
    "find.boot": "Old boot",
    "find.coin": "Gold coin",
    "find.trilobite": "Trilobite",
    "find.egg": "Dino egg",
    "find.amberfly": "Amber fly",
    "find.tusk": "Mammoth tusk",
    "find.fish": "Ice fish",
    "find.axe": "Stone axe",
    "find.vase": "Amphora",
    "find.mask": "Gold mask",
    "find.idol": "Stone head",
    "find.meteor": "Meteorite",
    "find.skull": "Dino skull",
    "find.cog": "Giant cog",
    "medal.0": "None yet",
    "medal.1": "Bronze",
    "medal.2": "Silver",
    "medal.3": "Gold",
    "medal.note": "Clear both shafts of a world. The fewer gems you leave, the better.",
    "ach.shaft5": "Reach shaft 5",
    "ach.shaft10": "Reach shaft 10",
    "ach.shaft20": "Reach shaft 20",
    "ach.score50k": "50,000 points in one run",
    "ach.gems1k": "1,000 gems",
    "ach.gems10k": "10,000 gems",
    "ach.gems50k": "50,000 gems",
    "ach.plug1": "Block the lava with a boulder",
    "ach.plugs20": "Block the lava 20 times",
    "ach.worm1": "Outrun a lava worm",
    "ach.worms50": "Outrun 50 lava worms",
    "ach.lead8": "8 seconds ahead of the lava",
    "ach.beetles100": "Run over 100 beetles",
    "ach.finds5": "5 finds in the book",
    "ach.findsAll": "Complete the book of finds",
    "ach.gold1": "First gold medal",
    "ach.gold5": "Gold in every world",
    "ach.shop1": "One tool at MAX",
    "ach.shopAll": "Everything at MAX",
    "ach.streak7": "7 days in a row",
    "news.find": "New find",
    "news.item": "New in the wardrobe",
    "news.task": "Task done",
    "news.ach": "Feat",
    "news.home": "Your burrow grows",
    "home.size.1": "A window",
    "home.size.2": "A chimney",
    "home.size.3": "A flag",
    "home.size.4": "A flower bed",
    "home.size.5": "A diamond",
    "home.size.6": "A palace",
    "goal.best": "Only {n} points to your best",
    "goal.level": "Only {n} XP to level {l}",
    "goal.task": "{what}: only {n} to go",
    "goal.chest": "Play {n}\xD7 more for the surprise chest",
    "streak.toast": "Day {d} in a row: +{n} coins",
    // phase 3 and 4: competition, ads
    "daily.title": "Daily shaft",
    "rival.name": "Badger Bodo",
    "rival.digs": "Badger Bodo digs too",
    "rival.rookie": "Rookie",
    "rival.digger": "Digger",
    "rival.foreman": "Foreman",
    "rival.out": "{r} stops at {n}. Go get him!",
    "rival.won": "{r}: beaten!",
    "rival.next": "Next time he is a {x}: {n} points.",
    "rival.lost": "{r} was still {n} points ahead.",
    "ban.rival": "BODO BEATEN!",
    "ban.record": "NEW RECORD!",
    "mark.best": "Best",
    "mark.today": "Today",
    "over.today": "BEST RUN TODAY!",
    "over.todaybest": "Your best today: {n}",
    "over.double": "Coins \xD72",
    "offer.title": "TOO HOT!",
    "offer.text": "Watch an ad: the lava pulls back and you run on.",
    "offer.yes": "KEEP RUNNING",
    "offer.no": "No, settle up"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/core/data.js
  var GRID = {
    c: 2,
    w: 18,
    wall: 1
  };
  var M = {
    open: 0,
    soil: 1,
    stone: 2,
    rock: 3,
    sand: 4,
    boulder: 5
  };
  var MOLE = {
    dig: 3.25,
    run: 1.7,
    hard: [
      1,
      1,
      0.52,
      0,
      1.08,
      0
    ],
    carve: 0.82,
    body: 0.5,
    hit: 0.42,
    accel: 16,
    turn: 13
  };
  var LAMP = {
    base: 50,
    perShaft: -0.8,
    min: 34,
    perDepth: 0.3,
    crystal: 0.34,
    warn: 0.28,
    r0: 2.7,
    r1: 6.4
  };
  var GEMS = {
    copper: {
      v: 10,
      from: 0
    },
    amber: {
      v: 20,
      from: 0.12
    },
    emerald: {
      v: 35,
      from: 0.34
    },
    ruby: {
      v: 55,
      from: 0.55
    },
    diamond: {
      v: 90,
      from: 0.76
    }
  };
  var LOOT = {
    chest: 150,
    fossil: 120,
    core: 200,
    chain: 0.1,
    chainMax: 1,
    chainTime: 2.6,
    beetle: 60,
    plug: 150,
    wormHit: 200,
    wormOut: 400,
    lead: 40,
    factor: 0.2
  };
  var SHAFT = {
    depth: 33,
    depthPer: 1.4,
    depthLate: 0.6,
    lateFrom: 14,
    ledgeEvery: 6.2,
    gap: 3.6
  };
  var LAVA2 = {
    f0: 1.95,
    f1: 1.17,
    fTau: 2.7,
    late: 0.03,
    lateFrom: 5,
    min: 1.06,
    delay0: 1.7,
    delay1: 0.6,
    delayTau: 9,
    refill: 1,
    spread: 15,
    melt: 3.4,
    seep: 0.5,
    cool: 7,
    spill: 6,
    back: 3.2,
    hold: 1.6,
    reviveBack: 8,
    reviveHold: 2.6
  };
  var WORM = {
    every: 4,
    delay: 1.9,
    over: 1.12,
    accel: 0.02,
    soil: 1.8,
    stun: 3.2,
    lunge: 1.75,
    lungeEvery: 4.2,
    refill: 0.6,
    fair: 0.92
  };
  var BOULDER = {
    r: 0.95,
    shake: 0.6,
    g: 26,
    vmax: 11,
    drill: 1.25,
    stun: 0.8
  };
  var GAS = {
    r: 1.05,
    fuse: 0.45,
    blast: 2.3,
    kick: 10,
    stun: 0.3,
    lamp: 0.1
  };
  var DYNAMITE = {
    fuse: 0.75,
    blast: 2.7,
    max: 3,
    start: 1
  };
  var BEETLE = {
    speed: 3.4,
    every: 6.5,
    len: 0.8,
    safe: 5,
    max: 2
  };
  var CRAWLER = {
    speed: 2.1,
    r: 0.55,
    stun: 0.6,
    max: 4,
    fast: 1.5
  };
  var SAND = {
    back: 5.5
  };
  var FROM = {
    boulder: 2,
    gas: 3,
    worm: 4,
    vein: 5,
    beetle: 6,
    crawler: 7,
    sand: 9
  };
  var WORLDS = [
    "garden",
    "crystal",
    "ice",
    "city",
    "reactor"
  ];
  var SHAFTS_PER_WORLD = 2;
  var worldOf = (n) => Math.floor((n - 1) / SHAFTS_PER_WORLD) % WORLDS.length;
  var HOME_TIME = 2.1;
  var GRAB_TIME = 0.95;
  var OVER_TIME = 1.5;
  var lavaFactor = (n) => Math.max(LAVA2.min, LAVA2.f1 + (LAVA2.f0 - LAVA2.f1) * Math.exp(-(n - 1) / LAVA2.fTau) - LAVA2.late * Math.max(0, n - LAVA2.lateFrom));
  var lavaDelay = (n) => LAVA2.delay1 + (LAVA2.delay0 - LAVA2.delay1) * Math.exp(-(n - 1) / LAVA2.delayTau);
  var depthOf = (n) => SHAFT.depth + SHAFT.depthPer * (Math.min(n, SHAFT.lateFrom) - 1) + SHAFT.depthLate * Math.max(0, n - SHAFT.lateFrom);
  var shaftFactor = (n) => 1 + LOOT.factor * (n - 1);
  var isBoss = (n) => n % WORM.every === 0;
  var lampTime = (n) => Math.max(LAMP.min, LAMP.base + LAMP.perShaft * (n - 1)) + LAMP.perDepth * (depthOf(n) - SHAFT.depth);
  var WORKSHOP = {
    items: [
      "drill",
      "lamp",
      "legs",
      "helmet"
    ],
    max: 10,
    step: {
      drill: 0.02,
      lamp: 0.04,
      legs: 0.012,
      helmet: 0.08
    },
    cost: {
      base: 110,
      growth: 1.52
    }
  };
  var META = {
    coins: {
      gem: 0.5,
      chest: 6,
      shaft: 6
    },
    xp: {
      run: 10,
      shaft: 14,
      gem: 0.4
    },
    xpLevel: {
      base: 120,
      per: 55
    },
    levelCoins: 40,
    findCoins: 20,
    findNew: 60,
    chestEvery: 5,
    chest: {
      coins: 60,
      perShaft: 8,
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
    ],
    homeEvery: 2
  };
  var FINDS = [
    [
      "ammonite",
      "boot",
      "coin"
    ],
    [
      "trilobite",
      "egg",
      "amberfly"
    ],
    [
      "tusk",
      "fish",
      "axe"
    ],
    [
      "vase",
      "mask",
      "idol"
    ],
    [
      "meteor",
      "skull",
      "cog"
    ]
  ];
  var findOf = (world, roll) => FINDS[WORLDS.indexOf(world)][roll < 0.62 ? 0 : roll < 0.94 ? 1 : 2];
  var RIVALS = [
    {
      id: "rookie",
      score: 3500,
      shafts: 2,
      coins: 150
    },
    {
      id: "digger",
      score: 13e3,
      shafts: 5,
      coins: 350
    },
    {
      id: "foreman",
      score: 3e4,
      shafts: 9,
      coins: 800
    }
  ];
  var RIVAL_PACE = {
    first: 27,
    per: 34,
    grow: 1.35
  };
  var DAILY = {
    bot: "casual",
    share: 0.8,
    min: 2500,
    max: 26e3,
    maxTime: 420
  };
  var ADS = {
    every: 3,
    firstAfter: 120,
    offerTime: 6
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/core/grid.js
  var C = GRID.c;
  var GW = GRID.w * C;
  function createGrid(depthUnits) {
    const h = Math.ceil(depthUnits * C);
    return {
      w: GW,
      h,
      mat: new Uint8Array(GW * h).fill(M.soil),
      lava: new Uint8Array(GW * h),
      fill: new Uint8Array(GW * h),
      version: 0
    };
  }
  var cx = (ix) => (ix + 0.5) / C;
  var cellAt = (v) => Math.floor(v * C);
  var inside = (g, ix, iy) => ix >= 0 && ix < g.w && iy >= 0 && iy < g.h;
  function matAt(g, x, y) {
    const ix = Math.floor(x * C), iy = Math.floor(y * C);
    if (iy < 0) return ix < 0 || ix >= g.w ? M.rock : M.open;
    if (ix < 0 || ix >= g.w || iy >= g.h) return M.rock;
    return g.mat[iy * g.w + ix];
  }
  function eachInCircle(g, x, y, r, fn) {
    const x0 = Math.max(0, Math.floor((x - r) * C)), x1 = Math.min(g.w - 1, Math.floor((x + r) * C));
    const y0 = Math.max(0, Math.floor((y - r) * C)), y1 = Math.min(g.h - 1, Math.floor((y + r) * C));
    const r2 = r * r;
    for (let iy = y0; iy <= y1; iy++) {
      const dy = cx(iy) - y;
      for (let ix = x0; ix <= x1; ix++) {
        const dx = cx(ix) - x;
        if (dx * dx + dy * dy <= r2) fn(iy * g.w + ix, ix, iy);
      }
    }
  }
  var NX = [
    1,
    -1,
    0,
    0,
    1,
    1,
    -1,
    -1
  ];
  var NY = [
    0,
    0,
    1,
    -1,
    1,
    -1,
    1,
    -1
  ];
  var FAR = 1 << 29;
  var FIELD_UNIT = 10 * C;
  var buckets = Array.from({
    length: 256
  }, () => []);
  function field(g, sources, cost, wide = true, out = null) {
    const { w, h, mat } = g;
    const dist = out && out.length === w * h ? out.fill(FAR) : new Int32Array(w * h).fill(FAR);
    const step = new Uint8Array(w * h);
    for (let i = 0; i < step.length; i++) step[i] = cost[mat[i]];
    if (wide) {
      for (let iy = 0; iy < h; iy++) for (let ix = 0; ix < w; ix++) {
        const m = mat[iy * w + ix];
        if (m !== M.rock) continue;
        for (let k = 0; k < 8; k++) {
          const jx = ix + NX[k], jy = iy + NY[k];
          if (jx >= 0 && jx < w && jy >= 0 && jy < h) step[jy * w + jx] = 0;
        }
      }
    }
    const lava = g.lava;
    for (let i = 0; i < lava.length; i++) {
      if (lava[i] < 2) continue;
      const ix = i % w, iy = i / w | 0;
      for (let jy = Math.max(0, iy - 3); jy <= Math.min(h - 1, iy + 3); jy++) for (let jx = Math.max(0, ix - 3); jx <= Math.min(w - 1, ix + 3); jx++) step[jy * w + jx] = 0;
    }
    let pending = 0;
    for (const b of buckets) b.length = 0;
    for (const i of sources) {
      dist[i] = 0;
      buckets[0].push(i);
      pending++;
    }
    for (let d = 0; pending > 0; d++) {
      const b = buckets[d & 255];
      while (b.length) {
        const i = b.pop();
        pending--;
        if (dist[i] !== d) continue;
        const ix = i % w, iy = i / w | 0;
        for (let k = 0; k < 8; k++) {
          const jx = ix + NX[k], jy = iy + NY[k];
          if (jx < 0 || jx >= w || jy < 0 || jy >= h) continue;
          const j = jy * w + jx;
          const c = step[j];
          if (!c) continue;
          if (k >= 4 && (!step[iy * w + jx] || !step[jy * w + ix])) continue;
          const nd = d + (k < 4 ? c : Math.round(c * 1.414));
          if (nd < dist[j]) {
            dist[j] = nd;
            buckets[nd & 255].push(j);
            pending++;
          }
        }
      }
    }
    return dist;
  }
  function snap(g, dist, x, y) {
    const ix = Math.max(0, Math.min(g.w - 1, cellAt(x))), iy = Math.max(0, Math.min(g.h - 1, cellAt(y)));
    let best = -1, bd = FAR;
    for (let r = 0; r <= 3 && best < 0; r++) {
      for (let jy = iy - r; jy <= iy + r; jy++) for (let jx = ix - r; jx <= ix + r; jx++) {
        if (!inside(g, jx, jy)) continue;
        const v = dist[jy * g.w + jx];
        if (v < bd) {
          bd = v;
          best = jy * g.w + jx;
        }
      }
    }
    return best;
  }
  function descend(g, dist, from, n) {
    const out = [];
    let i = from;
    for (let s = 0; s < n && i >= 0 && dist[i] > 0 && dist[i] < FAR; s++) {
      const ix = i % g.w, iy = i / g.w | 0;
      let bi = -1, bv = dist[i];
      for (let k = 0; k < 8; k++) {
        const jx = ix + NX[k], jy = iy + NY[k];
        if (!inside(g, jx, jy)) continue;
        const j = jy * g.w + jx, v = dist[j];
        if (v < bv) {
          bv = v;
          bi = j;
        }
      }
      if (bi < 0) break;
      out.push(bi);
      i = bi;
    }
    return out;
  }
  var topRow = (g) => {
    const s = [];
    for (let ix = 0; ix < g.w; ix++) if (g.mat[ix] !== M.rock) s.push(ix);
    return s;
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/render/figures.js
  var INK = UI.ink;
  var TAU = Math.PI * 2;
  var DEFAULT_LOOK = {
    fur: "plum",
    hat: "miner",
    goggles: "brass",
    trail: "dirt",
    scarf: null
  };
  function ell(c, x, y, rx, ry, a = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, a, 0, TAU);
  }
  function fs(c, fill, w = 0.07, stroke = INK) {
    c.fillStyle = fill;
    c.fill();
    if (w) {
      c.lineWidth = w;
      c.strokeStyle = stroke;
      c.stroke();
    }
  }
  function drawMole(c, x, y, k, o = {}) {
    const look = {
      ...DEFAULT_LOOK,
      ...o.look
    };
    const fur = FUR[look.fur] || FUR.plum;
    const t2 = o.t || 0, face = o.face || 1, mood = o.mood || "idle";
    let a = o.a ?? 0;
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    if (o.stand) {
      c.scale(face, 1);
    } else if (face > 0) c.rotate(a);
    else {
      c.scale(-1, 1);
      c.rotate(Math.PI - a);
    }
    const sq = o.squash || 0;
    c.scale(1 + sq, 1 - sq);
    c.lineJoin = c.lineCap = "round";
    const step = Math.sin(t2 * 22) * (o.run || 0), bob = Math.abs(Math.cos(t2 * 22)) * 0.05 * (o.run || 0) + Math.sin(t2 * 2.4) * 0.015;
    c.translate(0, -bob);
    const shiver = mood === "fear" ? Math.sin(t2 * 60) * 0.012 : 0;
    c.translate(shiver, 0);
    c.beginPath();
    c.moveTo(-0.72, 0.1);
    c.quadraticCurveTo(-1, 0.05 + step * 0.1, -1.02, -0.18 + step * 0.12);
    c.lineWidth = 0.17;
    c.strokeStyle = INK;
    c.stroke();
    c.lineWidth = 0.09;
    c.strokeStyle = "#f7a3a8";
    c.stroke();
    for (const [fx, ph] of [
      [
        -0.38,
        -1
      ],
      [
        0.3,
        1
      ]
    ]) {
      ell(c, fx + step * 0.16 * ph, 0.52, 0.2, 0.13);
      fs(c, "#d9767f", 0.06);
    }
    const g = c.createLinearGradient(0, -0.6, 0, 0.6);
    g.addColorStop(0, fur[0]);
    g.addColorStop(0.45, fur[1]);
    g.addColorStop(1, fur[2]);
    c.beginPath();
    c.moveTo(-0.8, 0.12);
    c.bezierCurveTo(-0.86, -0.42, -0.42, -0.64, 0.05, -0.62);
    c.bezierCurveTo(0.5, -0.6, 0.72, -0.34, 0.8, -0.02);
    c.bezierCurveTo(0.84, 0.28, 0.55, 0.52, 0.1, 0.55);
    c.bezierCurveTo(-0.4, 0.58, -0.76, 0.48, -0.8, 0.12);
    fs(c, g, 0.08);
    ell(c, 0.05, 0.3, 0.46, 0.2, -0.05);
    c.fillStyle = fur[0];
    c.globalAlpha *= 0.75;
    c.fill();
    c.globalAlpha /= 0.75;
    if (look.scarf && NATIONS[look.scarf]) {
      const [, ...cols] = NATIONS[look.scarf];
      c.save();
      c.beginPath();
      c.moveTo(-0.2, -0.6);
      c.quadraticCurveTo(-0.02, 0, -0.14, 0.57);
      c.lineTo(0.1, 0.56);
      c.quadraticCurveTo(0.22, 0, 0.04, -0.62);
      c.closePath();
      c.clip();
      cols.forEach((col, i) => {
        c.fillStyle = col;
        c.fillRect(-0.24, -0.66 + i * 1.3 / cols.length, 0.5, 1.3 / cols.length + 0.02);
      });
      c.restore();
      c.beginPath();
      c.moveTo(-0.2, -0.6);
      c.quadraticCurveTo(-0.02, 0, -0.14, 0.57);
      c.moveTo(0.04, -0.62);
      c.quadraticCurveTo(0.22, 0, 0.1, 0.56);
      c.lineWidth = 0.05;
      c.strokeStyle = INK;
      c.stroke();
      for (let i = 0; i < cols.length; i++) {
        const w = Math.sin(t2 * 9 + i) * 0.06;
        c.beginPath();
        c.moveTo(-0.14, -0.42 + i * 0.1);
        c.quadraticCurveTo(-0.5, -0.62 + i * 0.1 + w, -0.86, -0.5 + i * 0.1 - w);
        c.lineWidth = 0.1;
        c.strokeStyle = cols[i];
        c.stroke();
      }
    }
    ell(c, 0.72, 0.1, 0.27, 0.2, 0.1);
    fs(c, "#f3c6a8", 0.065);
    ell(c, 0.95, 0, 0.115, 0.1);
    fs(c, "#ff6f86", 0.055);
    ell(c, 0.92, -0.035, 0.035, 0.025);
    c.fillStyle = "#fff";
    c.fill();
    c.lineWidth = 0.055;
    c.strokeStyle = INK;
    if (mood === "joy") {
      c.beginPath();
      c.arc(0.68, 0.17, 0.13, 0.1, Math.PI - 0.1);
      c.closePath();
      fs(c, "#a32638", 0.05);
    } else if (mood === "fear" || mood === "dizzy") {
      ell(c, 0.7, 0.24, 0.075, 0.085);
      fs(c, "#6b1426", 0.05);
    } else if (mood === "sad") {
      c.beginPath();
      c.arc(0.7, 0.33, 0.1, Math.PI + 0.3, -0.3);
      c.stroke();
    } else {
      c.beginPath();
      c.moveTo(0.56, 0.22);
      c.quadraticCurveTo(0.7, 0.32, 0.84, 0.2);
      c.stroke();
      c.beginPath();
      c.rect(0.66, 0.24, 0.09, 0.1);
      fs(c, "#fff", 0.035);
    }
    c.lineWidth = 0.025;
    c.strokeStyle = INK;
    for (const d of [
      -0.04,
      0.05
    ]) {
      c.beginPath();
      c.moveTo(0.62, 0.1 + d);
      c.lineTo(0.36, 0.1 + d * 4);
      c.stroke();
    }
    const ring = GOGGLES[look.goggles] || GOGGLES.brass;
    c.beginPath();
    c.moveTo(-0.6, -0.36);
    c.quadraticCurveTo(-0.1, -0.2, 0.24, -0.2);
    c.lineWidth = 0.13;
    c.strokeStyle = INK;
    c.stroke();
    c.lineWidth = 0.075;
    c.strokeStyle = "#7a4a2a";
    c.stroke();
    const blink = mood !== "fear" && t2 % 3.7 < 0.12;
    for (const [ex, ey, er] of [
      [
        0.62,
        -0.23,
        0.2
      ],
      [
        0.24,
        -0.24,
        0.245
      ]
    ]) {
      ell(c, ex, ey, er + 0.045, er + 0.045);
      fs(c, ring, 0.06);
      ell(c, ex, ey, er, er);
      c.fillStyle = blink ? fur[1] : "#fffdf5";
      c.fill();
      c.lineWidth = 0.035;
      c.stroke();
      if (blink) {
        c.beginPath();
        c.moveTo(ex - er * 0.7, ey);
        c.quadraticCurveTo(ex, ey + er * 0.4, ex + er * 0.7, ey);
        c.lineWidth = 0.05;
        c.stroke();
        continue;
      }
      if (mood === "joy") {
        c.beginPath();
        c.arc(ex, ey + er * 0.35, er * 0.6, Math.PI + 0.25, -0.25);
        c.lineWidth = 0.075;
        c.stroke();
      } else if (mood === "dizzy") {
        c.beginPath();
        for (let i = 0; i < 14; i++) {
          const q = i * 0.8 + t2 * 9, rr = er * 0.06 * i;
          c.lineTo(ex + Math.cos(q) * rr, ey + Math.sin(q) * rr);
        }
        c.lineWidth = 0.045;
        c.stroke();
      } else {
        const pr = mood === "fear" ? er * 0.3 : er * 0.55;
        const px = ex + er * (o.eyeX ?? 0.28), py = ey + er * (o.eyeY ?? (mood === "sad" ? 0.35 : 0.05));
        ell(c, px, py, pr, pr);
        c.fillStyle = INK;
        c.fill();
        ell(c, px + pr * 0.3, py - pr * 0.35, pr * 0.35, pr * 0.35);
        c.fillStyle = "#fff";
        c.fill();
        if (mood === "dig") {
          c.beginPath();
          c.moveTo(ex - er, ey - er * 0.75);
          c.lineTo(ex + er * 0.9, ey - er * 0.35);
          c.lineWidth = 0.1;
          c.strokeStyle = fur[2];
          c.stroke();
          c.strokeStyle = INK;
        }
        if (mood === "sad") {
          ell(c, ex - er * 0.2, ey + er * 1.2 + t2 * 0.5 % 0.3, 0.05, 0.08);
          fs(c, "#8fe6ff", 0.02);
        }
      }
    }
    if (o.helmet === false) {
      for (let i = -2; i <= 2; i++) {
        c.beginPath();
        c.moveTo(0.1 + i * 0.09, -0.58);
        c.lineTo(0.08 + i * 0.16, -0.82 - (i & 1 ? 0.06 : 0));
        c.lineWidth = 0.08;
        c.strokeStyle = INK;
        c.stroke();
      }
    } else drawHat(c, look.hat, t2);
    const dr = o.drill || 0;
    c.save();
    c.translate(0.5, 0.33);
    if (o.stand && !o.drillOut) c.rotate(-0.5);
    if (dr) c.translate(Math.sin(t2 * 70) * 0.018, Math.cos(t2 * 83) * 0.018);
    c.beginPath();
    c.rect(-0.2, -0.13, 0.42, 0.26);
    fs(c, "#d8452e", 0.06);
    c.fillStyle = "#ffd23f";
    c.fillRect(-0.06, -0.1, 0.09, 0.2);
    c.beginPath();
    c.moveTo(0.22, -0.2);
    c.lineTo(0.84, 0);
    c.lineTo(0.22, 0.2);
    c.closePath();
    fs(c, "#dfe6ee", 0.06);
    c.save();
    c.clip();
    c.lineWidth = 0.055;
    c.strokeStyle = "#7c8896";
    const sp = t2 * (dr ? 5 : 0.4) % 0.2;
    for (let i = -1; i < 5; i++) {
      c.beginPath();
      c.moveTo(0.2 + i * 0.2 + sp, -0.24);
      c.lineTo(0.34 + i * 0.2 + sp, 0.24);
      c.stroke();
    }
    c.restore();
    c.restore();
    for (const [fx, ph] of [
      [
        -0.5,
        1
      ],
      [
        0.12,
        -1
      ]
    ]) {
      ell(c, fx + step * 0.18 * ph, 0.56, 0.22, 0.13);
      fs(c, "#f7a3a8", 0.06);
    }
    ell(c, 0.38, 0.32, 0.17, 0.15);
    fs(c, "#f7a3a8", 0.06);
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(0.46, 0.25 + i * 0.08);
      c.lineTo(0.58, 0.24 + i * 0.09);
      c.lineWidth = 0.05;
      c.strokeStyle = "#fff4e0";
      c.stroke();
    }
    if (o.carry) drawCore(c, -0.36, -0.82, 0.62, t2);
    if (mood === "dizzy") for (let i = 0; i < 3; i++) {
      const q = t2 * 5 + i * 2.1;
      star(c, Math.cos(q) * 0.6 + 0.2, -0.95 + Math.sin(q) * 0.16, 0.12, "#ffd23f");
    }
    c.restore();
  }
  function drawHat(c, id, t2) {
    const [l, d] = HAT_COLOR[id] || HAT_COLOR.miner;
    c.save();
    c.translate(0.1, -0.5);
    c.rotate(-0.08);
    const dome = (w, h) => {
      c.beginPath();
      c.moveTo(-w, 0.02);
      c.bezierCurveTo(-w, -h * 1.25, w, -h * 1.25, w, 0.02);
      c.closePath();
    };
    if (id === "chef") {
      for (const [x, y, r] of [
        [
          -0.24,
          -0.4,
          0.22
        ],
        [
          0.02,
          -0.5,
          0.26
        ],
        [
          0.27,
          -0.4,
          0.21
        ]
      ]) {
        ell(c, x, y, r, r);
        fs(c, l, 0.07);
      }
      c.beginPath();
      c.rect(-0.34, -0.3, 0.7, 0.32);
      fs(c, l, 0.06);
      c.fillStyle = l;
      c.fillRect(-0.26, -0.42, 0.52, 0.2);
    } else if (id === "wizard") {
      c.beginPath();
      c.moveTo(-0.4, 0);
      c.quadraticCurveTo(-0.12, -0.5, -0.32, -1);
      c.quadraticCurveTo(0.22, -0.6, 0.42, 0);
      c.closePath();
      fs(c, l, 0.07);
      star(c, 0.02, -0.34, 0.11, "#ffd23f");
      star(c, -0.13, -0.66, 0.07, "#ffd23f");
      ell(c, 0, 0.02, 0.62, 0.11);
      fs(c, d, 0.06);
    } else if (id === "crown") {
      c.beginPath();
      c.moveTo(-0.42, 0.02);
      c.lineTo(-0.5, -0.46);
      c.lineTo(-0.22, -0.22);
      c.lineTo(0, -0.58);
      c.lineTo(0.22, -0.22);
      c.lineTo(0.5, -0.46);
      c.lineTo(0.42, 0.02);
      c.closePath();
      fs(c, l, 0.07);
      for (const x of [
        -0.24,
        0,
        0.24
      ]) {
        ell(c, x, -0.09, 0.055, 0.055);
        fs(c, x ? "#5ff0e0" : "#ff2f5a", 0.03);
      }
    } else {
      dome(id === "straw" ? 0.36 : 0.46, id === "diver" ? 0.52 : 0.42);
      fs(c, l, 0.075);
      if (id === "miner" || id === "red") {
        c.beginPath();
        c.moveTo(-0.05, -0.42);
        c.quadraticCurveTo(0.03, -0.2, 0, 0);
        c.lineWidth = 0.1;
        c.strokeStyle = d;
        c.stroke();
      }
      if (id === "viking") for (const s of [
        -1,
        1
      ]) {
        c.beginPath();
        c.moveTo(s * 0.36, -0.2);
        c.quadraticCurveTo(s * 0.72, -0.2, s * 0.66, -0.66);
        c.quadraticCurveTo(s * 0.5, -0.4, s * 0.28, -0.36);
        c.closePath();
        fs(c, "#fff4dc", 0.06);
      }
      if (id === "propeller") {
        c.fillStyle = "#ff5a48";
        c.fillRect(-0.06, -0.42, 0.12, 0.4);
        c.beginPath();
        c.moveTo(0, -0.42);
        c.lineTo(0, -0.56);
        c.lineWidth = 0.06;
        c.strokeStyle = INK;
        c.stroke();
        ell(c, 0, -0.58, 0.42 * Math.abs(Math.cos(t2 * 12)) + 0.05, 0.06);
        fs(c, "#ffd23f", 0.05);
      }
      if (id === "straw") {
        ell(c, 0, 0, 0.72, 0.12);
        fs(c, l, 0.06);
        c.fillStyle = "#d8452e";
        c.fillRect(-0.34, -0.15, 0.68, 0.1);
      } else {
        c.beginPath();
        c.moveTo(-0.52, 0);
        c.quadraticCurveTo(0.1, -0.08, 0.66, 0.04);
        c.lineWidth = 0.18;
        c.strokeStyle = INK;
        c.stroke();
        c.lineWidth = 0.1;
        c.strokeStyle = d;
        c.stroke();
      }
    }
    ell(c, 0.36, -0.2, 0.14, 0.14);
    fs(c, "#6b5a4a", 0.055);
    ell(c, 0.39, -0.2, 0.09, 0.09);
    c.fillStyle = "#fffbe0";
    c.fill();
    c.restore();
  }
  function star(c, x, y, r, col) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const q = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      c.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr);
    }
    c.closePath();
    c.fillStyle = col;
    c.fill();
    c.lineWidth = r * 0.25;
    c.strokeStyle = INK;
    c.stroke();
  }
  function drawCore(c, x, y, r, t2) {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    const p = 1 + Math.sin(t2 * 6) * 0.05;
    c.rotate(Math.sin(t2 * 1.5) * 0.2);
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const q = i / 8 * TAU, rr = (i % 2 ? 0.56 : 0.66) * p;
      c.lineTo(Math.cos(q) * rr, Math.sin(q) * rr);
    }
    c.closePath();
    const g = c.createRadialGradient(-0.1, -0.15, 0.05, 0, 0, 0.68);
    g.addColorStop(0, "#fffde0");
    g.addColorStop(0.35, "#ffe14d");
    g.addColorStop(0.75, "#ff8a1f");
    g.addColorStop(1, "#e2380c");
    fs(c, g, 0.09);
    c.lineWidth = 0.05;
    c.strokeStyle = "rgba(160,40,0,0.7)";
    c.beginPath();
    c.moveTo(-0.4, -0.1);
    c.lineTo(-0.1, 0.1);
    c.lineTo(0.05, -0.25);
    c.moveTo(-0.1, 0.1);
    c.lineTo(0.1, 0.42);
    c.moveTo(0.2, 0.05);
    c.lineTo(0.48, 0.16);
    c.stroke();
    c.restore();
  }
  function drawGem(c, kind, x, y, r, t2 = 0) {
    const [l, m, d] = GEM[kind];
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    c.rotate(Math.sin(t2 * 1.6 + x * 3) * 0.12);
    c.lineJoin = "round";
    const poly2 = (pts) => {
      c.beginPath();
      pts.forEach((p) => c.lineTo(p[0], p[1]));
      c.closePath();
    };
    if (kind === "copper") {
      poly2([
        [
          -0.8,
          0.3
        ],
        [
          -0.5,
          -0.5
        ],
        [
          0.1,
          -0.75
        ],
        [
          0.7,
          -0.35
        ],
        [
          0.85,
          0.3
        ],
        [
          0.3,
          0.7
        ],
        [
          -0.4,
          0.68
        ]
      ]);
      fs(c, m, 0.2, d);
      poly2([
        [
          -0.45,
          -0.1
        ],
        [
          -0.15,
          -0.5
        ],
        [
          0.3,
          -0.4
        ],
        [
          0.1,
          0
        ]
      ]);
      c.fillStyle = l;
      c.fill();
    } else if (kind === "amber") {
      c.beginPath();
      c.moveTo(0, -0.95);
      c.bezierCurveTo(1, 0, 0.75, 0.85, 0, 0.85);
      c.bezierCurveTo(-0.75, 0.85, -1, 0, 0, -0.95);
      fs(c, m, 0.2, d);
      ell(c, -0.25, 0.2, 0.18, 0.32, 0.3);
      c.fillStyle = l;
      c.fill();
    } else if (kind === "emerald") {
      poly2([
        [
          -0.5,
          -0.85
        ],
        [
          0.5,
          -0.85
        ],
        [
          0.82,
          -0.5
        ],
        [
          0.82,
          0.5
        ],
        [
          0.5,
          0.85
        ],
        [
          -0.5,
          0.85
        ],
        [
          -0.82,
          0.5
        ],
        [
          -0.82,
          -0.5
        ]
      ]);
      fs(c, m, 0.2, d);
      poly2([
        [
          -0.4,
          -0.5
        ],
        [
          0.4,
          -0.5
        ],
        [
          0.4,
          0.5
        ],
        [
          -0.4,
          0.5
        ]
      ]);
      c.fillStyle = l;
      c.globalAlpha *= 0.75;
      c.fill();
    } else if (kind === "ruby") {
      poly2([
        [
          0,
          -0.95
        ],
        [
          0.85,
          -0.2
        ],
        [
          0.5,
          0.85
        ],
        [
          -0.5,
          0.85
        ],
        [
          -0.85,
          -0.2
        ]
      ]);
      fs(c, m, 0.2, d);
      poly2([
        [
          0,
          -0.6
        ],
        [
          0.4,
          -0.1
        ],
        [
          0,
          0.25
        ],
        [
          -0.4,
          -0.1
        ]
      ]);
      c.fillStyle = l;
      c.fill();
    } else {
      poly2([
        [
          -0.55,
          -0.7
        ],
        [
          0.55,
          -0.7
        ],
        [
          0.98,
          -0.2
        ],
        [
          0,
          0.95
        ],
        [
          -0.98,
          -0.2
        ]
      ]);
      fs(c, m, 0.18, d);
      poly2([
        [
          -0.55,
          -0.7
        ],
        [
          0,
          -0.2
        ],
        [
          0.55,
          -0.7
        ]
      ]);
      c.fillStyle = l;
      c.fill();
      poly2([
        [
          -0.42,
          -0.2
        ],
        [
          0.42,
          -0.2
        ],
        [
          0,
          0.7
        ]
      ]);
      c.fillStyle = l;
      c.globalAlpha *= 0.7;
      c.fill();
    }
    c.restore();
  }
  function drawChest(c, x, y, r) {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    c.lineJoin = "round";
    c.beginPath();
    c.rect(-0.85, -0.1, 1.7, 0.85);
    fs(c, "#9a5426", 0.12);
    c.beginPath();
    c.moveTo(-0.9, -0.1);
    c.bezierCurveTo(-0.9, -0.95, 0.9, -0.95, 0.9, -0.1);
    c.closePath();
    fs(c, "#b96a30", 0.12);
    c.fillStyle = "#ffd23f";
    c.fillRect(-0.62, -0.66, 0.2, 1.38);
    c.fillRect(0.42, -0.66, 0.2, 1.38);
    c.beginPath();
    c.rect(-0.2, -0.26, 0.4, 0.42);
    fs(c, "#ffe58a", 0.1);
    ell(c, 0, -0.06, 0.07, 0.07);
    c.fillStyle = INK;
    c.fill();
    c.restore();
  }
  function drawCrystal(c, x, y, r, t2) {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    c.lineJoin = "round";
    for (const [a, h, w] of [
      [
        -0.55,
        0.9,
        0.24
      ],
      [
        0.5,
        0.95,
        0.24
      ],
      [
        0,
        1.25,
        0.32
      ]
    ]) {
      c.save();
      c.translate(0, 0.65);
      c.rotate(a);
      c.beginPath();
      c.moveTo(-w, 0);
      c.lineTo(-w, -h * 0.72);
      c.lineTo(0, -h);
      c.lineTo(w, -h * 0.72);
      c.lineTo(w, 0);
      c.closePath();
      fs(c, "#4fe9da", 0.1, "#0c5a66");
      c.beginPath();
      c.moveTo(-w * 0.55, -0.05);
      c.lineTo(-w * 0.55, -h * 0.68);
      c.lineTo(0, -h * 0.85);
      c.lineTo(0, -0.05);
      c.closePath();
      c.fillStyle = `rgba(235,255,252,${0.75 + Math.sin(t2 * 3) * 0.2})`;
      c.fill();
      c.restore();
    }
    c.restore();
  }
  function drawDynamite(c, x, y, r, t2, lit = false) {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    c.rotate(-0.25);
    c.lineJoin = "round";
    for (const o of [
      -0.42,
      0.42,
      0
    ]) {
      c.beginPath();
      c.rect(o - 0.22, -0.5, 0.44, 1.15);
      fs(c, o ? "#d8352c" : "#ff5a48", 0.09);
    }
    c.fillStyle = "#ffe58a";
    c.fillRect(-0.66, -0.05, 1.32, 0.24);
    c.beginPath();
    c.moveTo(0, -0.5);
    c.quadraticCurveTo(0.1, -0.85, 0.4, -0.9);
    c.lineWidth = 0.1;
    c.strokeStyle = "#fff1d6";
    c.stroke();
    if (lit) {
      star(c, 0.42, -0.92, 0.22 + Math.sin(t2 * 40) * 0.08, "#ffd23f");
    }
    c.restore();
  }
  function drawFossil(c, x, y, r) {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    c.lineCap = c.lineJoin = "round";
    ell(c, 0, 0, 0.92, 0.86);
    fs(c, "#cbb48c", 0.12);
    c.beginPath();
    for (let i = 0; i < 34; i++) {
      const q = i * 0.36, rr = 0.06 + i * 0.021;
      c.lineTo(Math.cos(q) * rr, Math.sin(q) * rr);
    }
    c.lineWidth = 0.17;
    c.strokeStyle = "#7a5f3a";
    c.stroke();
    c.lineWidth = 0.06;
    for (let i = 0; i < 12; i++) {
      const q = i / 12 * TAU;
      c.beginPath();
      c.moveTo(Math.cos(q) * 0.62, Math.sin(q) * 0.62);
      c.lineTo(Math.cos(q) * 0.8, Math.sin(q) * 0.76);
      c.stroke();
    }
    c.restore();
  }
  function drawBoulder(c, b, r, t2, tint) {
    c.save();
    c.translate(b.x + (b.state === "shake" ? Math.sin(t2 * 55) * 0.06 : 0), b.y);
    c.rotate(b.rot);
    c.lineJoin = "round";
    c.beginPath();
    for (let i = 0; i < 9; i++) {
      const q = i / 9 * TAU, rr = r * (0.97 + 0.07 * Math.sin(i * 2.7 + b.id));
      c.lineTo(Math.cos(q) * rr, Math.sin(q) * rr);
    }
    c.closePath();
    fs(c, tint[1], 0.1);
    c.beginPath();
    c.moveTo(-r * 0.6, -r * 0.35);
    c.lineTo(-r * 0.05, -r * 0.75);
    c.lineTo(r * 0.45, -r * 0.4);
    c.lineTo(r * 0.1, -r * 0.05);
    c.closePath();
    c.fillStyle = tint[0];
    c.fill();
    c.lineWidth = 0.05;
    c.strokeStyle = "rgba(20,10,14,0.55)";
    c.beginPath();
    c.moveTo(r * 0.1, -r * 0.05);
    c.lineTo(r * 0.3, r * 0.5);
    c.moveTo(-r * 0.6, r * 0.1);
    c.lineTo(-r * 0.15, r * 0.3);
    c.stroke();
    const crack = Math.max(1 - b.hp, b.heat / 3.4);
    if (crack > 0.02) {
      c.lineWidth = 0.08;
      c.strokeStyle = b.heat > 0.1 ? LAVA.light : INK;
      for (let i = 0; i < Math.ceil(crack * 6); i++) {
        const q = i * 2.2 + 0.4;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(Math.cos(q) * r * 0.45, Math.sin(q) * r * 0.5);
        c.lineTo(Math.cos(q + 0.25) * r * 0.9, Math.sin(q + 0.25) * r * 0.9);
        c.stroke();
      }
    }
    c.restore();
  }
  function drawBeetle(c, x, y, a, t2) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.lineCap = c.lineJoin = "round";
    c.lineWidth = 0.08;
    c.strokeStyle = INK;
    for (let i = -1; i <= 1; i++) for (const s of [
      -1,
      1
    ]) {
      const w = Math.sin(t2 * 20 + i * 2 + s) * 0.1;
      c.beginPath();
      c.moveTo(i * 0.25, s * 0.3);
      c.lineTo(i * 0.32 + w, s * 0.62);
      c.stroke();
    }
    ell(c, -0.1, 0, 0.55, 0.43);
    fs(c, "#2fae7a", 0.08);
    c.beginPath();
    c.moveTo(-0.62, 0);
    c.lineTo(0.35, 0);
    c.stroke();
    for (const [dx, dy] of [
      [
        -0.3,
        0.2
      ],
      [
        -0.3,
        -0.2
      ],
      [
        0.05,
        0.21
      ],
      [
        0.05,
        -0.21
      ]
    ]) {
      ell(c, dx, dy, 0.08, 0.08);
      c.fillStyle = "#c9ff7a";
      c.fill();
    }
    ell(c, 0.48, 0, 0.23, 0.27);
    fs(c, "#1c5a4a", 0.07);
    c.beginPath();
    c.moveTo(0.62, -0.14);
    c.quadraticCurveTo(0.95, -0.24, 0.92, 0);
    c.moveTo(0.62, 0.14);
    c.quadraticCurveTo(0.95, 0.24, 0.92, 0.02);
    c.stroke();
    for (const s of [
      -1,
      1
    ]) {
      ell(c, 0.52, s * 0.13, 0.085, 0.085);
      c.fillStyle = "#fff";
      c.fill();
      ell(c, 0.55, s * 0.13, 0.04, 0.04);
      c.fillStyle = INK;
      c.fill();
    }
    c.restore();
  }
  function drawCrawler(c, k, t2) {
    c.save();
    c.translate(k.x, k.y);
    c.scale(k.dir, 1);
    c.lineJoin = "round";
    for (let i = 7; i >= 0; i--) {
      const y = Math.sin(t2 * 9 - i * 0.8) * 0.11, r = 0.42 - i * 0.022;
      ell(c, -i * 0.36, y, r, r);
      fs(c, i % 2 ? "#ff9ed2" : "#ffc0e2", 0.07);
    }
    for (const s of [
      -0.12,
      0.14
    ]) {
      ell(c, 0.16 + s, -0.16, 0.12, 0.14);
      fs(c, "#fff", 0.04);
      ell(c, 0.2 + s, -0.15, 0.055, 0.065);
      c.fillStyle = INK;
      c.fill();
    }
    c.beginPath();
    c.arc(0.2, 0.08, 0.13, 0.1, 2.6);
    c.lineWidth = 0.06;
    c.strokeStyle = INK;
    c.stroke();
    c.restore();
  }
  function drawWorm(c, w, t2) {
    const body = w.body;
    c.lineJoin = "round";
    for (let i = body.length - 1; i > 0; i -= 3) {
      const p = body[i], k = 1 - i / 60, r = 0.94 * k + Math.sin(t2 * 8 - i * 0.4) * 0.04;
      ell(c, p.x, p.y, r, r);
      fs(c, i % 2 ? "#ff7a14" : "#ff9a24", 0.1, "#5a1206");
      const q = body[Math.max(0, i - 1)], a = Math.atan2(q.y - p.y, q.x - p.x);
      c.save();
      c.translate(p.x, p.y);
      c.rotate(a);
      c.beginPath();
      c.moveTo(-0.24, -r);
      c.quadraticCurveTo(0.26, 0, -0.24, r);
      c.quadraticCurveTo(-0.02, 0, -0.24, -r);
      fs(c, "#4a1712", 0.05);
      c.restore();
    }
    c.save();
    c.translate(w.x + (w.state === "stun" ? Math.sin(t2 * 40) * 0.05 : 0), w.y);
    c.rotate(w.a);
    if (Math.cos(w.a) < -0.05) c.scale(1, -1);
    const open = w.state === "stun" ? 0.15 : w.lungeT > 0.6 ? 0.75 : 0.35 + Math.sin(t2 * 11) * 0.18;
    for (const s of [
      -1,
      1
    ]) {
      c.save();
      c.rotate(s * open);
      c.beginPath();
      c.moveTo(0.3, s * 0.72);
      c.quadraticCurveTo(1.35, s * 0.8, 1.6, s * 0.12);
      c.quadraticCurveTo(1, s * 0.3, 0.5, s * 0.16);
      c.closePath();
      fs(c, "#4a1712", 0.09, "#1f0806");
      for (const q of [
        0.75,
        1.05
      ]) {
        c.beginPath();
        c.moveTo(q, s * 0.27);
        c.lineTo(q + 0.14, s * 0.02);
        c.lineTo(q + 0.26, s * 0.25);
        c.closePath();
        c.fillStyle = "#fff4dc";
        c.fill();
      }
      c.restore();
    }
    ell(c, 0, 0, 1.02, 0.96);
    const g = c.createRadialGradient(0.5, 0, 0.1, 0, 0, 1.05);
    g.addColorStop(0, "#fff4b0");
    g.addColorStop(0.35, "#ffb020");
    g.addColorStop(1, "#e24308");
    fs(c, g, 0.11, "#3a0c06");
    for (const [px, py, pa] of [
      [
        -0.72,
        0,
        0
      ],
      [
        -0.42,
        -0.72,
        0.75
      ],
      [
        -0.42,
        0.72,
        -0.75
      ]
    ]) {
      c.save();
      c.translate(px, py);
      c.rotate(pa);
      c.beginPath();
      c.moveTo(0.1, -0.2);
      c.lineTo(-0.52, 0);
      c.lineTo(0.1, 0.2);
      c.closePath();
      fs(c, "#6b2418", 0.06, "#1f0806");
      c.restore();
    }
    c.beginPath();
    c.moveTo(0.02, -0.94);
    c.bezierCurveTo(-1.25, -0.85, -1.25, 0.85, 0.02, 0.94);
    c.bezierCurveTo(-0.42, 0.45, -0.42, -0.45, 0.02, -0.94);
    fs(c, "#4a1712", 0.08, "#1f0806");
    const angry = w.state !== "stun";
    for (const e of [
      -1,
      1
    ]) {
      ell(c, 0.2, e * 0.4, 0.27, 0.25);
      fs(c, angry ? "#fff9d8" : "#cfd8e2", 0.07, "#1f0806");
      ell(c, angry ? 0.31 : 0.2, e * 0.36, 0.1, 0.1);
      c.fillStyle = "#1f0806";
      c.fill();
      if (angry) {
        c.beginPath();
        c.moveTo(0.3, e * 0.1);
        c.lineTo(0.56, e * 0.74);
        c.lineWidth = 0.15;
        c.lineCap = "round";
        c.strokeStyle = "#1f0806";
        c.stroke();
      }
    }
    c.beginPath();
    c.moveTo(0.74, -0.36);
    c.quadraticCurveTo(0.92, 0, 0.74, 0.36);
    c.quadraticCurveTo(0.6, 0, 0.74, -0.36);
    c.fillStyle = "#5a0f06";
    c.fill();
    c.restore();
  }
  var poly = (c, ...p) => {
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath();
  };
  var line = (c, col, w, ...p) => {
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  };
  var dot = (c, x, y, r, col) => {
    ell(c, x, y, r, r);
    c.fillStyle = col;
    c.fill();
  };
  var FIND = {
    ammonite: null,
    boot(c) {
      c.beginPath();
      c.moveTo(-0.5, -0.85);
      c.lineTo(0.18, -0.85);
      c.lineTo(0.16, 0.02);
      c.quadraticCurveTo(0.9, 0.1, 0.9, 0.55);
      c.lineTo(-0.56, 0.55);
      c.closePath();
      fs(c, "#9a5a34", 0.13);
      c.beginPath();
      c.rect(-0.62, 0.52, 1.56, 0.24);
      fs(c, "#4a2a1c", 0.1);
      c.beginPath();
      c.rect(-0.58, -0.95, 0.84, 0.22);
      fs(c, "#c98a54", 0.1);
      for (let i = 0; i < 3; i++) line(c, "#ffe2b0", 0.08, -0.12, -0.5 + i * 0.24, 0.14, -0.42 + i * 0.24);
    },
    coin(c) {
      ell(c, 0, 0, 0.86, 0.86);
      fs(c, "#ffc93a", 0.13);
      ell(c, 0, 0, 0.6, 0.6);
      c.lineWidth = 0.09;
      c.strokeStyle = "#a86a00";
      c.stroke();
      star(c, 0, 0.02, 0.44, "#fff2a8");
    },
    trilobite(c) {
      ell(c, 0, 0.1, 0.62, 0.84);
      fs(c, "#8f7ab8", 0.12);
      c.beginPath();
      c.moveTo(-0.76, -0.24);
      c.quadraticCurveTo(0, -1.35, 0.76, -0.24);
      c.quadraticCurveTo(0, -0.02, -0.76, -0.24);
      fs(c, "#b39adf", 0.12);
      for (let i = 0; i < 5; i++) {
        const y = 0.05 + i * 0.17, w = 0.54 - i * 0.075;
        line(c, "#4a3a70", 0.07, -w, y + 0.05, 0, y - 0.04, w, y + 0.05);
      }
      line(c, "#4a3a70", 0.07, -0.18, -0.1, -0.1, 0.85);
      line(c, "#4a3a70", 0.07, 0.18, -0.1, 0.1, 0.85);
      dot(c, -0.36, -0.45, 0.11, INK);
      dot(c, 0.36, -0.45, 0.11, INK);
    },
    egg(c) {
      c.beginPath();
      c.moveTo(0, -0.92);
      c.bezierCurveTo(0.55, -0.9, 0.76, 0.1, 0.62, 0.45);
      c.bezierCurveTo(0.45, 0.98, -0.45, 0.98, -0.62, 0.45);
      c.bezierCurveTo(-0.76, 0.1, -0.55, -0.9, 0, -0.92);
      fs(c, "#d8f0c8", 0.13);
      for (const [x, y, r] of [
        [
          -0.25,
          -0.35,
          0.15
        ],
        [
          0.28,
          -0.1,
          0.19
        ],
        [
          -0.3,
          0.3,
          0.17
        ],
        [
          0.15,
          0.55,
          0.13
        ],
        [
          0.12,
          -0.62,
          0.1
        ]
      ]) dot(c, x, y, r, "#7cc06a");
    },
    amberfly(c) {
      c.beginPath();
      c.moveTo(-0.3, -0.82);
      c.bezierCurveTo(0.6, -1, 1, -0.2, 0.74, 0.4);
      c.bezierCurveTo(0.5, 0.98, -0.5, 0.92, -0.76, 0.35);
      c.bezierCurveTo(-0.95, -0.2, -0.8, -0.7, -0.3, -0.82);
      fs(c, "#ffb01f", 0.13);
      c.fillStyle = "rgba(255,246,200,0.9)";
      ell(c, -0.26, -0.12, 0.34, 0.15, 0.6);
      c.fill();
      ell(c, 0.26, -0.12, 0.34, 0.15, -0.6);
      c.fill();
      ell(c, 0, 0.14, 0.12, 0.34);
      c.fillStyle = "#4a2208";
      c.fill();
      dot(c, 0, -0.24, 0.13, "#4a2208");
      dot(c, -0.38, -0.55, 0.1, "#fff2c0");
    },
    tusk(c) {
      c.beginPath();
      c.moveTo(-0.85, -0.5);
      c.bezierCurveTo(-0.6, 0.7, 0.5, 0.9, 0.92, -0.62);
      c.bezierCurveTo(0.55, 0.15, -0.1, 0.25, -0.35, -0.62);
      c.closePath();
      fs(c, "#fff1d6", 0.13);
      c.beginPath();
      c.moveTo(-0.9, -0.42);
      c.lineTo(-0.3, -0.55);
      c.lineTo(-0.24, -0.25);
      c.lineTo(-0.82, -0.1);
      c.closePath();
      fs(c, "#b98a63", 0.1);
      line(c, "#d9bd94", 0.07, -0.4, 0.15, 0.05, 0.36, 0.45, 0.18);
    },
    fish(c) {
      c.beginPath();
      c.rect(-0.9, -0.72, 1.8, 1.44);
      fs(c, "#a9dcf2", 0.12);
      c.beginPath();
      c.moveTo(0.6, 0);
      c.quadraticCurveTo(0.1, -0.62, -0.35, 0);
      c.lineTo(-0.68, -0.32);
      c.lineTo(-0.68, 0.32);
      c.lineTo(-0.35, 0);
      c.quadraticCurveTo(0.1, 0.62, 0.6, 0);
      fs(c, "#ff8a5a", 0.1);
      dot(c, 0.32, -0.08, 0.09, INK);
      line(c, "#fff", 0.09, -0.72, -0.5, -0.4, -0.54);
      line(c, "#fff", 0.09, 0.45, 0.52, 0.72, 0.46);
    },
    axe(c) {
      c.save();
      c.rotate(0.6);
      c.beginPath();
      c.rect(-0.12, -0.75, 0.26, 1.7);
      fs(c, "#a5683c", 0.11);
      poly(c, -0.16, -0.72, 0.62, -0.95, 0.88, -0.45, 0.6, -0.02, -0.16, -0.28);
      fs(c, "#b8c3cf", 0.12);
      line(c, "#fff", 0.07, 0.6, -0.8, 0.76, -0.45, 0.58, -0.18);
      line(c, "#ffe2b0", 0.1, -0.2, -0.66, 0.22, -0.3);
      line(c, "#ffe2b0", 0.1, -0.2, -0.34, 0.22, -0.66);
      c.restore();
    },
    vase(c) {
      for (const f of [
        -1,
        1
      ]) {
        c.beginPath();
        c.ellipse(f * 0.5, -0.3, 0.3, 0.34, 0, 0, TAU);
        c.lineWidth = 0.24;
        c.strokeStyle = INK;
        c.stroke();
        c.lineWidth = 0.11;
        c.strokeStyle = "#d8743c";
        c.stroke();
      }
      c.beginPath();
      c.moveTo(-0.34, -0.9);
      c.lineTo(0.34, -0.9);
      c.lineTo(0.24, -0.55);
      c.bezierCurveTo(0.95, -0.1, 0.6, 0.6, 0.28, 0.88);
      c.lineTo(-0.28, 0.88);
      c.bezierCurveTo(-0.6, 0.6, -0.95, -0.1, -0.24, -0.55);
      c.closePath();
      fs(c, "#d8743c", 0.12);
      line(c, "#2c1a18", 0.13, -0.56, 0.02, 0.56, 0.02);
      line(c, "#ffe2b0", 0.08, -0.5, 0.22, -0.3, 0.38, -0.1, 0.22, 0.1, 0.38, 0.3, 0.22, 0.5, 0.38);
    },
    mask(c) {
      c.beginPath();
      c.moveTo(-0.7, -0.75);
      c.quadraticCurveTo(0, -1.15, 0.7, -0.75);
      c.quadraticCurveTo(0.78, 0.5, 0, 0.95);
      c.quadraticCurveTo(-0.78, 0.5, -0.7, -0.75);
      fs(c, "#ffc93a", 0.13);
      c.fillStyle = "#1f7f8f";
      for (let i = -2; i <= 2; i++) c.fillRect(i * 0.26 - 0.06, -0.88, 0.12, 0.3);
      for (const f of [
        -1,
        1
      ]) {
        ell(c, f * 0.3, -0.18, 0.2, 0.12, f * 0.2);
        c.fillStyle = INK;
        c.fill();
        dot(c, f * 0.3, -0.18, 0.05, "#5ff0e0");
      }
      line(c, "#a86a00", 0.09, 0, -0.1, -0.1, 0.22, 0.1, 0.22);
      ell(c, 0, 0.5, 0.24, 0.1);
      c.fillStyle = "#a32638";
      c.fill();
    },
    idol(c) {
      c.beginPath();
      c.rect(-0.56, 0.62, 1.12, 0.3);
      fs(c, "#6f7a5e", 0.11);
      c.beginPath();
      c.moveTo(-0.5, 0.64);
      c.lineTo(-0.56, -0.7);
      c.quadraticCurveTo(0, -1.12, 0.56, -0.7);
      c.lineTo(0.5, 0.64);
      c.closePath();
      fs(c, "#9aa684", 0.12);
      line(c, INK, 0.12, -0.44, -0.34, 0.44, -0.34);
      dot(c, -0.24, -0.18, 0.1, "#ff5a2a");
      dot(c, 0.24, -0.18, 0.1, "#ff5a2a");
      poly(c, -0.1, -0.3, 0.1, -0.3, 0.18, 0.2, -0.18, 0.2);
      fs(c, "#b6c19e", 0.08);
      line(c, INK, 0.1, -0.24, 0.42, 0.24, 0.42);
    },
    meteor(c) {
      poly(c, -0.8, 0.1, -0.55, -0.6, 0.1, -0.85, 0.72, -0.5, 0.86, 0.2, 0.42, 0.8, -0.35, 0.78);
      fs(c, "#5a5568", 0.13);
      line(c, "#ff7a14", 0.16, -0.5, 0.2, -0.1, -0.1, 0.1, 0.3, 0.6, 0);
      line(c, "#ffe58a", 0.07, -0.5, 0.2, -0.1, -0.1, 0.1, 0.3, 0.6, 0);
      dot(c, -0.15, -0.5, 0.14, "#3c3848");
      dot(c, 0.35, 0.52, 0.11, "#3c3848");
    },
    skull(c) {
      c.beginPath();
      c.moveTo(-0.85, -0.1);
      c.bezierCurveTo(-0.9, -0.85, 0, -0.95, 0.2, -0.5);
      c.lineTo(0.92, -0.18);
      c.lineTo(0.9, 0.22);
      c.lineTo(0.1, 0.26);
      c.lineTo(-0.2, 0.55);
      c.closePath();
      fs(c, "#fff1d6", 0.13);
      c.beginPath();
      c.moveTo(-0.3, 0.5);
      c.lineTo(0.78, 0.44);
      c.lineTo(0.66, 0.74);
      c.lineTo(-0.2, 0.86);
      c.closePath();
      fs(c, "#e4cfa6", 0.12);
      dot(c, -0.34, -0.3, 0.2, INK);
      dot(c, 0.62, -0.06, 0.07, INK);
      for (let i = 0; i < 4; i++) {
        poly(c, 0.16 + i * 0.18, 0.22, 0.3 + i * 0.18, 0.22, 0.23 + i * 0.18, 0.44);
        c.fillStyle = "#fff";
        c.fill();
        c.lineWidth = 0.04;
        c.strokeStyle = INK;
        c.stroke();
      }
    },
    cog(c) {
      c.beginPath();
      for (let i = 0; i < 32; i++) {
        const r = i >> 1 & 1 ? 0.92 : 0.68, q = (i + 0.5) / 32 * TAU;
        c.lineTo(Math.cos(q) * r, Math.sin(q) * r);
      }
      c.closePath();
      fs(c, "#49c4a0", 0.12);
      ell(c, 0, 0, 0.42, 0.42);
      fs(c, "#17463a", 0.09);
      dot(c, 0, 0, 0.24, "#b8ffe0");
      dot(c, -0.06, -0.07, 0.09, "#fff");
    }
  };
  function drawFind(c, id, x, y, r) {
    if (!FIND[id]) {
      drawFossil(c, x, y, r);
      return;
    }
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    c.lineCap = c.lineJoin = "round";
    FIND[id](c);
    c.restore();
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/render/renderer.js
  var TAU2 = Math.PI * 2;
  var TILE = 8;
  var W = GRID.w;
  var hash = (a, b = 0, s = 0) => {
    let h = Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 461845907) ^ Math.imul(s + 97, 2246822519);
    h = Math.imul(h ^ h >>> 13, 1274126177);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  };
  var clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function createRenderer(canvas) {
    const ctx = canvas.getContext("2d", {
      alpha: false
    });
    if (!ctx) throw new Error("no canvas");
    const dark = document.createElement("canvas"), dc = dark.getContext("2d");
    const size = {
      w: 390,
      h: 844,
      s: 34,
      dpr: 1
    };
    let quality = "high", noText = false, zoom = 1, look = {
      ...DEFAULT_LOOK
    };
    let tiles = /* @__PURE__ */ new Map(), shaft = null, res = 48, wallPattern = null, wallWorld = "";
    const cam = {
      x: W / 2,
      y: 0,
      vx: 0,
      vy: 0,
      set: false
    };
    let mood = "idle", moodT = 0, squash = 0, homeSize2 = 0, warmed = 0;
    function resize() {
      const r = canvas.parentElement.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return false;
      size.w = r.width;
      size.h = r.height;
      size.dpr = Math.min(quality === "low" ? 1 : quality === "medium" ? 1.5 : 2, window.devicePixelRatio || 1);
      canvas.width = Math.round(size.w * size.dpr);
      canvas.height = Math.round(size.h * size.dpr);
      size.s = clamp(Math.min(size.w / 11.2, size.h / 11.5), 21, 76) * zoom;
      const nr = Math.round(clamp(size.s * size.dpr, 24, quality === "low" ? 36 : zoom > 1 ? 128 : 64));
      if (nr !== res) {
        res = nr;
        tiles.clear();
      }
      dark.width = Math.max(8, Math.ceil(size.w / 7));
      dark.height = Math.max(8, Math.ceil(size.h / 7));
      cam.set = false;
      return true;
    }
    function rockCell(c, g, ix, iy, P) {
      const x = ix / C, y = iy / C, u = 1 / C, q = 0.2, o = 0.012;
      const rock = (jx, jy) => jx < 0 || jx >= g.w || jy >= g.h || jy >= 0 && g.mat[jy * g.w + jx] === M.rock;
      const up = rock(ix, iy - 1), dn = rock(ix, iy + 1), lf = rock(ix - 1, iy), rt = rock(ix + 1, iy);
      const tl = !up && !lf ? q : 0, tr = !up && !rt ? q : 0, bl = !dn && !lf ? q : 0, br = !dn && !rt ? q : 0;
      const h = hash(ix + (iy >> 1 & 1) >> 1, iy >> 1, 5);
      c.beginPath();
      c.moveTo(x + tl - o, y - o);
      c.lineTo(x + u - tr + o, y - o);
      c.lineTo(x + u + o, y + tr - o);
      c.lineTo(x + u + o, y + u - br + o);
      c.lineTo(x + u - br + o, y + u + o);
      c.lineTo(x + bl - o, y + u + o);
      c.lineTo(x - o, y + u - bl + o);
      c.lineTo(x - o, y + tl - o);
      c.closePath();
      c.fillStyle = h > 0.55 ? P.rock[1] : P.rock[0];
      c.fill();
      if (hash(ix, iy, 9) > 0.7) {
        c.fillStyle = "rgba(255,255,255,0.08)";
        c.beginPath();
        c.moveTo(x + 0.06, y + 0.4);
        c.lineTo(x + 0.2, y + 0.1);
        c.lineTo(x + 0.42, y + 0.2);
        c.lineTo(x + 0.3, y + 0.44);
        c.fill();
      }
      c.lineCap = "round";
      if (!up) {
        c.strokeStyle = P.rock[2];
        c.lineWidth = 0.11;
        c.beginPath();
        if (tl) {
          c.moveTo(x + 0.04, y + tl);
          c.lineTo(x + tl, y + 0.05);
        } else c.moveTo(x, y + 0.05);
        c.lineTo(x + u - tr, y + 0.05);
        if (tr) c.lineTo(x + u - 0.04, y + tr);
        c.stroke();
      }
      c.fillStyle = "rgba(10,6,14,0.5)";
      if (!dn) c.fillRect(x + bl, y + u - 0.09, u - bl - br, 0.1);
      if (!rt) c.fillRect(x + u - 0.07, y + tr, 0.07, u - tr - br);
      if (!lf) {
        c.fillStyle = "rgba(255,255,255,0.13)";
        c.fillRect(x, y + tl, 0.06, u - tl - bl);
      }
    }
    function cutCell(c, g, ix, iy, P, rimOnly) {
      const x = cx(ix), y = cx(iy);
      if (rimOnly !== false) {
        c.globalCompositeOperation = "source-atop";
        c.fillStyle = P.rim;
        c.beginPath();
        c.arc(x, y, 0.57, 0, TAU2);
        c.fill();
      }
      if (rimOnly !== true) {
        c.globalCompositeOperation = "destination-out";
        c.fillStyle = "#000";
        c.beginPath();
        c.arc(x, y, 0.435, 0, TAU2);
        c.fill();
      }
      c.globalCompositeOperation = "source-over";
    }
    function decor(c, k, P, world) {
      const y0 = k * TILE, g = shaft.grid;
      for (let i = 0; i < 95; i++) {
        const x = hash(i, k, 1) * W, y = y0 + hash(i, k, 2) * TILE, r = 0.05 + hash(i, k, 3) * 0.14;
        c.fillStyle = P.speck[i & 1];
        c.beginPath();
        c.ellipse(x, y, r * 1.3, r, hash(i, k, 4) * 3, 0, TAU2);
        c.fill();
      }
      c.lineCap = "round";
      for (let i = 0; i < 5; i++) {
        const y = y0 + (i + hash(i, k, 6)) * TILE / 5;
        c.strokeStyle = i & 1 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.1)";
        c.lineWidth = 0.1 + hash(i, k, 7) * 0.25;
        c.beginPath();
        for (let x = 0; x <= W; x += 0.75) c.lineTo(x, y + Math.sin(x * 0.55 + i * 2 + k) * 0.35);
        c.stroke();
      }
      for (let i = 0; i < 9; i++) {
        const x = 1.4 + hash(i, k, 11) * (W - 2.8), y = y0 + 0.7 + hash(i, k, 12) * (TILE - 1.4), q = hash(i, k, 13);
        if (g.mat[Math.min(g.h - 1, Math.floor(y * C)) * g.w + Math.floor(x * C)] !== M.soil) continue;
        c.save();
        c.translate(x, y);
        c.rotate((q - 0.5) * 1.2);
        if (world === "garden") {
          c.strokeStyle = "rgba(255,226,180,0.5)";
          c.lineWidth = 0.1;
          if (i % 3) {
            c.beginPath();
            c.moveTo(0, -0.6);
            c.quadraticCurveTo(0.3, -0.1, -0.05, 0.5);
            c.moveTo(0.1, -0.15);
            c.quadraticCurveTo(0.4, 0, 0.5, 0.3);
            c.stroke();
          } else {
            c.beginPath();
            c.moveTo(-0.3, 0);
            c.lineTo(0.3, 0);
            c.stroke();
            c.fillStyle = "rgba(255,226,180,0.5)";
            for (const s of [
              -1,
              1
            ]) for (const v of [
              -1,
              1
            ]) {
              c.beginPath();
              c.arc(s * 0.34, v * 0.08, 0.1, 0, TAU2);
              c.fill();
            }
          }
        } else if (world === "crystal") {
          c.fillStyle = i % 2 ? "rgba(95,240,224,0.4)" : "rgba(255,140,240,0.34)";
          for (const a of [
            -0.5,
            0,
            0.5
          ]) {
            c.save();
            c.rotate(a);
            c.beginPath();
            c.moveTo(-0.1, 0.1);
            c.lineTo(0, -0.62);
            c.lineTo(0.1, 0.1);
            c.fill();
            c.restore();
          }
        } else if (world === "ice") {
          c.strokeStyle = "rgba(255,255,255,0.4)";
          c.lineWidth = 0.07;
          for (let j = 0; j < 3; j++) {
            c.beginPath();
            c.moveTo(-0.45, 0);
            c.lineTo(0.45, 0);
            c.moveTo(0.25, -0.13);
            c.lineTo(0.4, 0);
            c.lineTo(0.25, 0.13);
            c.stroke();
            c.rotate(TAU2 / 6);
          }
        } else if (world === "city") {
          c.fillStyle = "rgba(230,215,160,0.38)";
          c.strokeStyle = "rgba(20,30,20,0.35)";
          c.lineWidth = 0.05;
          if (i % 2) for (let j = 0; j < 4; j++) {
            c.beginPath();
            c.rect(-0.55 + j % 2 * 0.5 + (j > 1 ? 0.2 : 0), j > 1 ? 0 : -0.26, 0.46, 0.22);
            c.fill();
            c.stroke();
          }
          else {
            c.fillRect(-0.2, -0.5, 0.4, 0.95);
            c.fillRect(-0.32, -0.62, 0.64, 0.15);
            c.fillRect(-0.32, 0.42, 0.64, 0.15);
          }
        } else {
          c.strokeStyle = "rgba(190,205,220,0.35)";
          c.lineWidth = 0.2;
          c.beginPath();
          c.moveTo(-0.6, 0);
          c.lineTo(0.1, 0);
          c.lineTo(0.1, 0.5);
          c.stroke();
          c.fillStyle = i % 2 ? "rgba(93,255,176,0.7)" : "rgba(255,210,63,0.7)";
          c.beginPath();
          c.arc(-0.6, 0, 0.12, 0, TAU2);
          c.fill();
        }
        c.restore();
      }
    }
    function paintTile(k, cv) {
      const g = shaft.grid, P = WORLD[shaft.world];
      cv.width = Math.ceil(W * res);
      cv.height = Math.ceil(TILE * res);
      const c = cv.getContext("2d");
      c.setTransform(res, 0, 0, res, 0, -k * TILE * res);
      const y0 = k * TILE, bottom = Math.min(shaft.H, y0 + TILE);
      if (bottom <= y0) return;
      const gr = c.createLinearGradient(0, 0, 0, shaft.H);
      gr.addColorStop(0, P.soil[0]);
      gr.addColorStop(1, P.soil[1]);
      c.fillStyle = gr;
      c.fillRect(0, y0, W, bottom - y0);
      decor(c, k, P, shaft.world);
      const r0 = Math.max(0, y0 * C - 1), r1 = Math.min(g.h - 1, Math.ceil(bottom * C));
      const each = (fn) => {
        for (let iy = r0; iy <= r1; iy++) for (let ix = 0; ix < g.w; ix++) fn(g.mat[iy * g.w + ix], ix, iy);
      };
      each((m, ix, iy) => {
        if (m === M.stone) {
          c.fillStyle = "rgba(25,14,16,0.6)";
          c.beginPath();
          c.arc(cx(ix), cx(iy), 0.42, 0, TAU2);
          c.fill();
        }
      });
      each((m, ix, iy) => {
        const x = cx(ix), y = cx(iy);
        if (m === M.stone) {
          const j = (hash(ix, iy) - 0.5) * 0.12, r = 0.23 + hash(ix, iy, 2) * 0.05;
          c.fillStyle = P.stone[1];
          c.beginPath();
          c.ellipse(x + j, y - j, r + 0.03, r, j * 6, 0, TAU2);
          c.fill();
          c.fillStyle = P.stone[0];
          c.beginPath();
          c.ellipse(x + j - 0.03, y - j - 0.05, r * 0.78, r * 0.62, j * 6, 0, TAU2);
          c.fill();
        } else if (m === M.sand) {
          c.fillStyle = P.sand;
          c.beginPath();
          c.arc(x, y, 0.36, 0, TAU2);
          c.fill();
          c.fillStyle = "rgba(120,70,20,0.45)";
          for (let q = 0; q < 3; q++) {
            c.beginPath();
            c.arc(x + (hash(ix, iy, q) - 0.5) * 0.5, y + (hash(ix, iy, q + 5) - 0.5) * 0.5, 0.045, 0, TAU2);
            c.fill();
          }
        }
      });
      const hole = (m) => m === M.open || m === M.boulder;
      each((m, ix, iy) => {
        if (hole(m)) cutCell(c, g, ix, iy, P, true);
      });
      each((m, ix, iy) => {
        if (hole(m)) cutCell(c, g, ix, iy, P, false);
      });
      each((m, ix, iy) => {
        if (m === M.rock) rockCell(c, g, ix, iy, P);
      });
      if (k === 0) {
        for (let i = 0; i < W * 5; i++) {
          const x = i / 5 + hash(i, 1) * 0.1;
          if (g.mat[clamp(Math.floor(x * C), 0, g.w - 1)] === M.open) continue;
          c.fillStyle = i & 1 ? GARDEN.grass : GARDEN.grassDark;
          c.beginPath();
          c.moveTo(x - 0.14, 0);
          c.lineTo(x + (hash(i, 3) - 0.5) * 0.2, 0.28 + hash(i, 2) * 0.3);
          c.lineTo(x + 0.14, 0);
          c.fill();
        }
      }
    }
    function tile2(k) {
      let t2 = tiles.get(k);
      if (!t2) {
        if (tiles.size > Math.ceil(size.h / size.s / TILE) + 3) {
          let far = null, fd = -1;
          for (const q of tiles.keys()) if (Math.abs(q - k) > fd) {
            fd = Math.abs(q - k);
            far = q;
          }
          t2 = tiles.get(far);
          tiles.delete(far);
        } else t2 = {
          cv: document.createElement("canvas")
        };
        t2.dirty = true;
        tiles.set(k, t2);
      }
      if (t2.dirty) {
        paintTile(k, t2.cv);
        t2.dirty = false;
      }
      return t2.cv;
    }
    function applyChanges(run) {
      if (!run.changed.length) return;
      const g = run.grid, P = WORLD[shaft.world], many = run.changed.length > 400;
      for (const i of run.changed) {
        const ix = i % g.w, iy = i / g.w | 0, m = g.mat[i];
        const ks = /* @__PURE__ */ new Set([
          Math.floor((iy - 1) / C / TILE),
          Math.floor((iy + 1) / C / TILE)
        ]);
        for (const k of ks) {
          const t2 = tiles.get(k);
          if (!t2 || t2.dirty) continue;
          if (many || m !== M.open && m !== M.boulder) {
            t2.dirty = true;
            continue;
          }
          const c = t2.cv.getContext("2d");
          cutCell(c, g, ix, iy, P);
          for (let jy = iy - 1; jy <= iy + 1; jy++) for (let jx = ix - 1; jx <= ix + 1; jx++) {
            if (jx >= 0 && jy >= 0 && jx < g.w && jy < g.h && g.mat[jy * g.w + jx] === M.rock) rockCell(c, g, jx, jy, P);
          }
        }
      }
      run.changed.length = 0;
    }
    function backWall(P, world) {
      if (wallPattern && wallWorld === world) return wallPattern;
      wallWorld = world;
      const cv = document.createElement("canvas");
      cv.width = cv.height = 192;
      const c = cv.getContext("2d");
      c.fillStyle = P.back[0];
      c.fillRect(0, 0, 192, 192);
      for (let i = 0; i < 46; i++) {
        const x = hash(i, 1, 31) * 192, y = hash(i, 2, 31) * 192, r = 5 + hash(i, 3, 31) * 17;
        c.fillStyle = i % 3 ? P.back[1] : "rgba(255,255,255,0.025)";
        for (const ox of [
          -192,
          0,
          192
        ]) for (const oy of [
          -192,
          0,
          192
        ]) {
          c.beginPath();
          c.ellipse(x + ox, y + oy, r, r * 0.6, hash(i, 4) * 3, 0, TAU2);
          c.fill();
        }
      }
      return wallPattern = ctx.createPattern(cv, "repeat");
    }
    function garden(c, n, t2, vw, left, top) {
      const sky = SKY[Math.floor((n - 1) / 2) % SKY.length], night = Math.floor((n - 1) / 2) % SKY.length === 4;
      const g = c.createLinearGradient(0, Math.min(top, -9), 0, 0);
      g.addColorStop(0, sky[0]);
      g.addColorStop(1, sky[1]);
      c.fillStyle = g;
      c.fillRect(left - 1, top - 1, vw + 2, -top + 1.2);
      if (night) for (let i = 0; i < 40; i++) {
        c.fillStyle = `rgba(255,255,255,${0.4 + 0.5 * Math.abs(Math.sin(t2 + i))})`;
        c.fillRect(left + hash(i, 5) * vw, -3 - hash(i, 6) * 14, 0.07, 0.07);
      }
      c.fillStyle = night ? "#fdf6d8" : "#fff3b8";
      c.beginPath();
      c.arc(W / 2 + 4.4, -6.6, night ? 0.9 : 1.2, 0, TAU2);
      c.fill();
      c.fillStyle = "rgba(255,255,255,0.75)";
      for (let i = 0; i < 4; i++) {
        const x = left - 4 + (i * 7.3 + t2 * 0.25) % (vw + 8), y = -7.5 - i % 3 * 2;
        for (const [dx, r] of [
          [
            0,
            0.7
          ],
          [
            0.9,
            0.95
          ],
          [
            1.9,
            0.65
          ]
        ]) {
          c.beginPath();
          c.arc(x + dx, y, r, 0, TAU2);
          c.fill();
        }
        c.fillRect(x - 0.4, y, 2.7, 0.6);
      }
      c.fillStyle = GARDEN.far;
      c.beginPath();
      c.moveTo(left - 1, 0.4);
      for (let x = left - 1; x <= left + vw + 1.5; x += 0.8) c.lineTo(x, -2.1 - Math.sin(x * 0.35) * 0.8 - Math.sin(x * 0.13 + 1) * 0.8);
      c.lineTo(left + vw + 1.5, 0.4);
      c.fill();
      for (let x = Math.floor(left) - 1; x < left + vw + 1; x += 0.95) {
        c.fillStyle = GARDEN.fenceShade;
        c.fillRect(x - 0.3, -1.25, 1, 0.16);
        c.fillRect(x - 0.3, -0.65, 1, 0.16);
        c.fillStyle = GARDEN.fence;
        c.beginPath();
        c.moveTo(x - 0.2, 0.1);
        c.lineTo(x - 0.2, -1.5);
        c.lineTo(x, -1.78);
        c.lineTo(x + 0.2, -1.5);
        c.lineTo(x + 0.2, 0.1);
        c.fill();
      }
      for (const [x, h, k] of [
        [
          2.6,
          2.7,
          0
        ],
        [
          3.7,
          2.1,
          1
        ],
        [
          15.9,
          2.4,
          2
        ],
        [
          16.9,
          1.9,
          3
        ],
        [
          -3,
          2.5,
          0
        ],
        [
          21,
          2.6,
          1
        ]
      ]) {
        const sway = Math.sin(t2 * 1.3 + x) * 0.12;
        c.strokeStyle = GARDEN.grassDark;
        c.lineWidth = 0.13;
        c.beginPath();
        c.moveTo(x, 0.1);
        c.quadraticCurveTo(x, -h * 0.5, x + sway, -h);
        c.stroke();
        c.fillStyle = GARDEN.flower[k];
        for (let i = 0; i < 9; i++) {
          const q = i / 9 * TAU2;
          c.beginPath();
          c.ellipse(x + sway + Math.cos(q) * 0.36, -h + Math.sin(q) * 0.36, 0.2, 0.13, q, 0, TAU2);
          c.fill();
        }
        c.fillStyle = "#7a4a22";
        c.beginPath();
        c.arc(x + sway, -h, 0.24, 0, TAU2);
        c.fill();
      }
      burrow(c, 12.9, homeSize2, t2);
      c.fillStyle = GARDEN.grass;
      c.fillRect(left - 1, -0.12, vw + 2, 0.5);
      for (let x = Math.floor(left * 3) / 3; x < left + vw + 1; x += 0.33) {
        c.fillStyle = hash(Math.round(x * 3), 8) > 0.5 ? GARDEN.grass : GARDEN.grassDark;
        c.beginPath();
        c.moveTo(x - 0.13, 0);
        c.lineTo(x + Math.sin(t2 * 1.6 + x) * 0.07, -0.34 - hash(Math.round(x * 3), 7) * 0.2);
        c.lineTo(x + 0.13, 0);
        c.fill();
      }
      c.fillStyle = "#7a4426";
      c.beginPath();
      c.ellipse(7.4, 0, 0.85, 0.42, 0, Math.PI, TAU2);
      c.fill();
      c.beginPath();
      c.ellipse(10.6, 0, 0.85, 0.42, 0, Math.PI, TAU2);
      c.fill();
      c.fillStyle = "#a8643a";
      c.beginPath();
      c.ellipse(7.3, -0.03, 0.5, 0.26, 0, Math.PI, TAU2);
      c.fill();
      c.beginPath();
      c.ellipse(10.5, -0.03, 0.5, 0.26, 0, Math.PI, TAU2);
      c.fill();
    }
    function burrow(c, x, k, t2) {
      c.save();
      c.translate(x, 0);
      c.lineJoin = "round";
      c.lineWidth = 0.09;
      c.strokeStyle = UI.ink;
      const r = 1.35 + Math.min(k, 6) * 0.1;
      if (k >= 2) {
        c.fillStyle = "#b8543a";
        c.beginPath();
        c.rect(0.55, -r * 1.42, 0.42, 1);
        c.fill();
        c.stroke();
        c.fillStyle = "rgba(255,255,255,0.6)";
        for (let i = 0; i < 3; i++) {
          const q = (t2 * 0.4 + i / 3) % 1;
          c.beginPath();
          c.arc(0.76 + Math.sin(t2 + i) * 0.15, -r * 1.45 - q * 1.6, 0.14 + q * 0.2, 0, TAU2);
          c.globalAlpha = 1 - q;
          c.fill();
        }
        c.globalAlpha = 1;
      }
      c.fillStyle = GARDEN.hill;
      c.beginPath();
      c.moveTo(-r * 1.15, 0.1);
      c.bezierCurveTo(-r, -r * 1.5, r, -r * 1.5, r * 1.15, 0.1);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = GARDEN.door;
      c.beginPath();
      c.arc(-0.25, -0.5, 0.52, 0, TAU2);
      c.fill();
      c.stroke();
      c.fillStyle = "#ffd23f";
      c.beginPath();
      c.arc(0.05, -0.48, 0.07, 0, TAU2);
      c.fill();
      if (k >= 1) {
        c.fillStyle = GARDEN.window;
        c.beginPath();
        c.arc(0.68, -0.72, 0.26, 0, TAU2);
        c.fill();
        c.stroke();
        c.beginPath();
        c.moveTo(0.68, -0.98);
        c.lineTo(0.68, -0.46);
        c.moveTo(0.42, -0.72);
        c.lineTo(0.94, -0.72);
        c.lineWidth = 0.05;
        c.stroke();
      }
      if (k >= 3) {
        c.lineWidth = 0.09;
        c.beginPath();
        c.moveTo(-0.7, -r * 1.02);
        c.lineTo(-0.7, -r * 1.75);
        c.stroke();
        c.fillStyle = "#ff7a59";
        c.beginPath();
        c.moveTo(-0.7, -r * 1.75);
        c.lineTo(0.1 + Math.sin(t2 * 4) * 0.08, -r * 1.6);
        c.lineTo(-0.7, -r * 1.42);
        c.fill();
      }
      if (k >= 4) for (const dx of [
        -1.5,
        1.55
      ]) {
        c.fillStyle = "#ff9ed2";
        c.beginPath();
        c.arc(dx, -0.35, 0.18, 0, TAU2);
        c.fill();
        c.fillStyle = "#ffd23f";
        c.beginPath();
        c.arc(dx, -0.35, 0.08, 0, TAU2);
        c.fill();
      }
      if (k >= 5) drawGem(c, "diamond", -0.25, -r * 1.28, 0.24, t2);
      c.restore();
    }
    function lavaRuns(run, y0, y1) {
      const g = run.grid, out = [];
      for (let iy = Math.max(0, Math.floor(y0 * C)); iy <= Math.min(g.h - 1, Math.ceil(y1 * C)); iy++) {
        let a = -1;
        for (let ix = 0; ix <= g.w; ix++) {
          const on = ix < g.w && g.lava[iy * g.w + ix] > 0;
          if (on && a < 0) a = ix;
          if (!on && a >= 0) {
            out.push([
              a,
              ix,
              iy
            ]);
            a = -1;
          }
        }
      }
      return out;
    }
    function drawLava(run, runs, t2) {
      if (!runs.length) return;
      const g = run.grid, lv = run.lavaOn ? run.lavaY : 0;
      const topY = Math.max(lv, runs[0][2] / C);
      const gr = ctx.createLinearGradient(0, topY - 0.3, 0, topY + 9);
      gr.addColorStop(0, LAVA.light);
      gr.addColorStop(0.1, LAVA.mid);
      gr.addColorStop(0.5, LAVA.deep);
      gr.addColorStop(1, LAVA.dark);
      ctx.fillStyle = gr;
      const crest = [];
      ctx.beginPath();
      for (const [a, b, iy] of runs) if (g.lava[iy * g.w + a] !== 1) {
        for (let ix = a; ix < b; ix++) if (iy === 0 || !g.lava[(iy - 1) * g.w + ix]) crest.push(ix / C, iy / C);
      }
      for (const [a, b, iy] of runs) if (g.lava[iy * g.w + a] !== 1) ctx.rect(a / C - 0.13, iy / C - 0.02, (b - a) / C + 0.26, 0.64);
      ctx.save();
      ctx.fillStyle = "#ff6a14";
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      for (const [a, b, iy] of runs) {
        if (g.lava[iy * g.w + a] !== 1) continue;
        let y = iy / C;
        const own = g.lava[iy * g.w + a] === 1;
        if (own && y < lv && lv < y + 0.5) y = lv;
        ctx.rect(a / C - 0.13, y - 0.02, (b - a) / C + 0.26, (iy + 1) / C - y + 0.14);
        for (let ix = a; ix < b; ix++) if (iy === 0 || !g.lava[(iy - 1) * g.w + ix] && g.mat[(iy - 1) * g.w + ix] === M.open) crest.push(ix / C, y);
      }
      ctx.fill();
      for (const [a, b, iy] of runs) for (let ix = a; ix < b; ix++) {
        const h = hash(ix, iy, 3);
        if (h > 0.16) continue;
        const q = (t2 * (0.35 + h * 2) + h * 40) % 1, r = Math.sin(q * Math.PI) * (0.14 + h * 1.6);
        ctx.fillStyle = h > 0.08 ? "rgba(255,150,40,0.75)" : "rgba(255,214,90,0.8)";
        ctx.beginPath();
        ctx.ellipse(cx(ix) + Math.sin(t2 + ix) * 0.12, cx(iy) - q * 0.3, r, r * 0.75, 0, 0, TAU2);
        ctx.fill();
      }
      ctx.fillStyle = LAVA.hot;
      ctx.beginPath();
      for (let i = 0; i < crest.length; i += 2) {
        const x = crest[i], y = crest[i + 1], w0 = Math.sin(x * 2.2 + t2 * 5) * 0.07, w1 = Math.sin((x + 0.5) * 2.2 + t2 * 5) * 0.07;
        ctx.moveTo(x - 0.02, y + w0 - 0.06);
        ctx.lineTo(x + 0.52, y + w1 - 0.06);
        ctx.lineTo(x + 0.52, y + w1 + 0.13);
        ctx.lineTo(x - 0.02, y + w0 + 0.13);
      }
      ctx.fill();
    }
    function lightHole(x, y, r, a = 1, soft = 0.45) {
      const g = dc.createRadialGradient(x, y, r * soft, x, y, r);
      g.addColorStop(0, `rgba(0,0,0,${a})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      dc.fillStyle = g;
      dc.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function darkness(run, o, runs, P, vx, vy, t2) {
      const k = size.s * dark.width / size.w, m = run.mole;
      dc.setTransform(1, 0, 0, 1, 0, 0);
      dc.globalCompositeOperation = "source-over";
      dc.clearRect(0, 0, dark.width, dark.height);
      const flee = run.phase === "flee" || run.phase === "grab" || run.phase === "over";
      const c = P.dark;
      dc.fillStyle = flee && run.lavaOn ? `rgba(${Math.min(60, c[0] + 26)},${c[1] >> 1},${c[2] >> 1},0.68)` : `rgba(${c[0]},${c[1]},${c[2]},0.82)`;
      const surf = (0 - vy) * k;
      dc.fillRect(0, Math.max(0, surf), dark.width, dark.height);
      dc.globalCompositeOperation = "destination-out";
      if (surf > -4 * k) {
        const g = dc.createLinearGradient(0, surf, 0, surf + 4.5 * k);
        g.addColorStop(0, "rgba(0,0,0,0.95)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        dc.fillStyle = g;
        dc.fillRect(0, surf, dark.width, 4.5 * k);
      }
      const X = (x) => (x - vx) * k, Y = (y) => (y - vy) * k;
      const flick = run.lamp < LAMP.warn && run.phase === "dig" ? Math.sin(t2 * 7) > -0.2 ? 1 : 0.8 : 1 + Math.sin(t2 * 9) * 0.01;
      const lamp = flee || run.phase === "home" ? 6.2 : (LAMP.r0 + (LAMP.r1 - LAMP.r0) * Math.pow(run.lamp, 0.8)) * flick;
      lightHole(X(m.x), Y(m.y), lamp * k, 1, 0.5);
      lightHole(X(m.x + Math.cos(m.a) * lamp * 0.5), Y(m.y + Math.sin(m.a) * lamp * 0.5), lamp * 0.8 * k, 0.8, 0.2);
      if (!run.hasCore) lightHole(X(run.shaft.core.x), Y(run.shaft.core.y), 3.4 * k, 0.95, 0.3);
      for (const it of run.items) if (!it.taken && it.kind === "crystal") lightHole(X(it.x), Y(it.y), 1.9 * k, 0.8, 0.1);
      for (const l of o.lights || []) lightHole(X(l.x), Y(l.y), l.r * k, Math.min(1, l.a), 0.2);
      if (run.worm && run.worm.state !== "wait") {
        lightHole(X(run.worm.x), Y(run.worm.y), 4.6 * k, 1, 0.3);
        for (let i = 5; i < run.worm.body.length; i += 8) lightHole(X(run.worm.body[i].x), Y(run.worm.body[i].y), 2.4 * k, 0.8, 0.2);
      }
      for (const [a, b, iy] of runs) if (iy % 3 === 0 || iy === runs[0][2]) for (let x = a / C + 0.5; x < b / C; x += 1.6) lightHole(X(x), Y(cx(iy)), 2.5 * k, 0.75, 0.05);
      dc.fillStyle = "#000";
      for (const [a, b, iy] of runs) dc.fillRect(X(a / C - 0.1), Y(iy / C - 0.15), ((b - a) / C + 0.2) * k, 0.8 * k);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(dark, 0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
    function glow(x, y, r, col, a) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = a;
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.globalAlpha = 1;
    }
    function moveCam(run, dt) {
      const m = run.mole, vh = size.h / size.s, vw = size.w / size.s;
      const flee = run.phase === "flee" || run.phase === "grab";
      let ty = m.y + (flee ? -0.07 : 0.09) * vh, tx = m.x + (run.phase === "dig" ? Math.cos(m.a) * 0.5 : 0);
      if (run.phase === "home") ty = -0.12 * vh;
      if (ty + vh / 2 > run.shaft.H + 1.6) ty = Math.max(m.y - vh * 0.2, run.shaft.H + 1.6 - vh / 2);
      if (vw >= W) tx = W / 2;
      else tx = clamp(tx, vw / 2 - 0.25, W - vw / 2 + 0.25);
      if (!cam.set) {
        cam.x = tx;
        cam.y = ty;
        cam.vx = cam.vy = 0;
        cam.set = true;
        return;
      }
      const w = flee ? 6.5 : 5.2;
      for (const [p, v, g] of [
        [
          "x",
          "vx",
          tx
        ],
        [
          "y",
          "vy",
          ty
        ]
      ]) {
        const a = w * w * (g - cam[p]) - 2 * w * cam[v];
        cam[v] += a * dt;
        cam[p] += cam[v] * dt;
      }
    }
    const api = {
      size,
      cam,
      get quality() {
        return quality;
      },
      setQuality(q) {
        quality = q;
        tiles.clear();
        resize();
      },
      setNoText(v) {
        noText = v;
      },
      setZoom(k) {
        zoom = k;
        resize();
      },
      setLook(l) {
        look = {
          ...DEFAULT_LOOK,
          ...l
        };
      },
      get look() {
        return look;
      },
      setHomeSize(k) {
        homeSize2 = k;
      },
      resize,
      snapCam() {
        cam.set = false;
      },
      mood(m, secs = 1) {
        mood = m;
        moodT = secs;
      },
      squash(v) {
        squash = v;
      },
      toWorld: (px, py) => ({
        x: cam.x + (px - size.w / 2) / size.s,
        y: cam.y + (py - size.h / 2) / size.s
      }),
      toScreen: (x, y) => ({
        x: (x - cam.x) * size.s + size.w / 2,
        y: (y - cam.y) * size.s + size.h / 2
      }),
      // o: { time, dt, particles, shake, flash, iris: 0..1, lights: [], arrows, idle }
      render(run, o) {
        const t2 = o.time, dt = o.dt || 0, m = run.mole;
        if (run.shaft !== shaft) {
          shaft = run.shaft;
          tiles.forEach((q) => {
            q.dirty = true;
          });
          cam.set = false;
          run.changed.length = 0;
          warmed = 0;
        }
        const P = WORLD[shaft.world];
        applyChanges(run);
        if (moodT > 0) moodT -= dt;
        squash *= Math.pow(0.86, dt * 60);
        moveCam(run, dt);
        const s = size.s, vw = size.w / s, vh = size.h / s;
        const sx = o.shake ? o.shake.x : 0, sy = o.shake ? o.shake.y : 0;
        const vx = cam.x - vw / 2 - sx, vy = cam.y - vh / 2 - sy;
        const D2 = size.dpr;
        ctx.setTransform(s * D2, 0, 0, s * D2, -vx * s * D2, -vy * s * D2);
        if (vy < 0) garden(ctx, run.n, t2, vw, vx, vy);
        if (vy + vh > 0) {
          const pat = backWall(P, shaft.world);
          ctx.save();
          ctx.beginPath();
          ctx.rect(Math.max(0, vx), Math.max(0, vy), Math.min(W, vw), Math.min(vh, shaft.H));
          ctx.clip();
          ctx.scale(1 / 44, 1 / 44);
          ctx.fillStyle = pat;
          ctx.fillRect(vx * 44, Math.max(0, vy) * 44, vw * 44, vh * 44 + 44);
          ctx.restore();
        }
        const runs = lavaRuns(run, vy - 1, vy + vh + 1);
        drawLava(run, runs, t2);
        for (const q of run.gas) {
          if (q.state === "gone" || q.y < vy - 2 || q.y > vy + vh + 2) continue;
          const f = q.state === "fuse" ? 1 + q.t * 0.4 : 1;
          ctx.fillStyle = q.state === "fuse" && Math.sin(t2 * 16) > 0 ? "#eaff9a" : "#9bdc4a";
          for (let i = 0; i < 6; i++) {
            const a = i / 6 * TAU2 + t2 * 0.5;
            ctx.globalAlpha = 0.5;
            ctx.beginPath();
            ctx.arc(q.x + Math.cos(a) * 0.45 * f, q.y + Math.sin(a) * 0.45 * f, (0.5 + Math.sin(t2 * 3 + i) * 0.06) * f, 0, TAU2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
        if (!run.hasCore) {
          const c = shaft.core;
          ctx.fillStyle = P.rock[0];
          ctx.strokeStyle = UI.ink;
          ctx.lineWidth = 0.08;
          ctx.beginPath();
          ctx.moveTo(c.x - 0.75, shaft.depth + 0.75);
          ctx.lineTo(c.x - 0.4, c.y + 0.75);
          ctx.lineTo(c.x + 0.4, c.y + 0.75);
          ctx.lineTo(c.x + 0.75, shaft.depth + 0.75);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.imageSmoothingEnabled = true;
        const k0 = Math.max(0, Math.floor(vy / TILE)), k1 = Math.min(Math.floor(shaft.H / TILE), Math.floor((vy + vh) / TILE));
        for (let k = k0; k <= k1; k++) ctx.drawImage(tile2(k), 0, k * TILE, W, TILE + 0.012);
        if (warmed !== k1 && k1 + 1 <= Math.floor(shaft.H / TILE)) {
          warmed = k1;
          tile2(k1 + 1);
        }
        ctx.fillStyle = P.rock[1];
        const gy = Math.max(0, vy);
        if (vx < 0) ctx.fillRect(vx - 1, gy, -vx + 1.02, vh + 2);
        if (vx + vw > W) ctx.fillRect(W - 0.02, gy, vx + vw - W + 1, vh + 2);
        if (vy + vh > shaft.H) ctx.fillRect(vx - 1, shaft.H - 0.02, vw + 2, vy + vh - shaft.H + 2);
        if (vx < 0 || vx + vw > W) {
          ctx.fillStyle = P.rock[0];
          for (let iy = Math.floor(gy / 1.6); iy < (vy + vh) / 1.6; iy++) for (const side of [
            -1,
            1
          ]) for (let i = 0; i < Math.ceil((vw - W) / 2 / 2.2) + 1; i++) {
            const x = side < 0 ? -1.3 - i * 2.2 - (iy & 1) : W + 1.3 + i * 2.2 + (iy & 1);
            if (iy * 1.6 + 0.8 > 0.8) {
              ctx.beginPath();
              ctx.ellipse(x, iy * 1.6 + 0.8, 0.95, 0.62, hash(i, iy) - 0.5, 0, TAU2);
              ctx.fill();
            }
          }
        }
        const seen = (x, y, r = 1.5) => y > vy - r && y < vy + vh + r && x > vx - r && x < vx + vw + r;
        if (!run.hasCore && seen(shaft.core.x, shaft.core.y)) drawCore(ctx, shaft.core.x, shaft.core.y + Math.sin(t2 * 2.2) * 0.08, 0.95, t2);
        for (const it of run.items) {
          if (it.taken || !seen(it.x, it.y)) continue;
          if (it.kind === "gem") drawGem(ctx, it.gem, it.x, it.y, 0.33, t2);
          else if (it.kind === "chest") drawChest(ctx, it.x, it.y, 0.72);
          else if (it.kind === "crystal") drawCrystal(ctx, it.x, it.y, 0.62, t2);
          else if (it.kind === "dynamite") drawDynamite(ctx, it.x, it.y, 0.55, t2);
          else if (it.kind === "fossil") drawFind(ctx, findOf(shaft.world, it.roll), it.x, it.y, 0.62);
        }
        for (const b of run.boulders) if (b.state !== "gone" && seen(b.x, b.y)) drawBoulder(ctx, b, 0.95, t2, P.stone);
        for (const b of run.bombs) if (!b.done) drawDynamite(ctx, b.x, b.y, 0.55 + b.t * 0.12, t2, true);
        for (const k of run.beetles) if (k.alive && seen(k.x, k.y)) drawBeetle(ctx, k.x, k.y, k.a, t2);
        for (const k of run.crawlers) if (k.alive && seen(k.x, k.y, 3)) drawCrawler(ctx, k, t2);
        if (run.worm && run.worm.state !== "wait") drawWorm(ctx, run.worm, t2);
        if (o.arrows && o.arrows.length > 4) {
          ctx.lineCap = ctx.lineJoin = "round";
          const step = 4, off = Math.floor(t2 * 9) % step;
          for (let i = 3 + off; i < o.arrows.length - 2; i += step) {
            const p = o.arrows[i], q = o.arrows[i - 2], a = Math.atan2(p.y - q.y, p.x - q.x), k = 1 - i / o.arrows.length;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(a);
            ctx.globalAlpha = 0.25 + 0.6 * k;
            ctx.beginPath();
            ctx.moveTo(-0.16, -0.28);
            ctx.lineTo(0.14, 0);
            ctx.lineTo(-0.16, 0.28);
            ctx.lineWidth = 0.24;
            ctx.strokeStyle = "rgba(40,10,0,0.6)";
            ctx.stroke();
            ctx.lineWidth = 0.13;
            ctx.strokeStyle = "#ffe58a";
            ctx.stroke();
            ctx.restore();
          }
          ctx.globalAlpha = 1;
        }
        drawParticles(o.particles, false);
        const over = run.phase === "over";
        let md = moodT > 0 ? mood : m.stun > 0 ? "dizzy" : run.phase === "flee" ? "fear" : run.phase === "home" ? run.last && run.last.hasCore ? "joy" : "sad" : run.phase === "grab" ? "joy" : m.digging > 0.3 ? "dig" : "idle";
        if (over) md = "fear";
        const onTop = m.y < -0.1;
        let my = m.y, sq = squash;
        if (run.phase === "home") {
          my = Math.min(m.y, -0.62) - Math.abs(Math.sin(run.phaseT * 7)) * (run.last && run.last.hasCore ? 1.1 : 0.1);
          sq += Math.cos(run.phaseT * 14) * 0.05;
        }
        if (run.phase === "grab") my -= Math.sin(Math.min(1, run.phaseT / 0.5) * Math.PI / 2) * 0.35;
        if (onTop) {
          ctx.fillStyle = "rgba(0,0,0,0.22)";
          ctx.beginPath();
          ctx.ellipse(m.x, 0, 0.8, 0.14, 0, 0, TAU2);
          ctx.fill();
        }
        if (over) {
          const k = clamp(run.phaseT / 0.9, 0, 1);
          my += k * 0.5;
          ctx.globalAlpha = 1 - k * 0.85;
        }
        drawMole(ctx, m.x, my, 1.02, {
          a: m.a,
          face: m.face,
          t: t2,
          run: m.moving ? 1 : 0,
          drill: run.phase === "dig" || m.digging > 0.2 ? m.moving ? 1 : 0.2 : 0,
          mood: md,
          look,
          helmet: run.helmet,
          squash: sq,
          carry: run.hasCore && !over,
          stand: onTop || run.phase === "grab" || run.phase === "home",
          eyeX: Math.cos(t2 * 0.9) * 0.1 + 0.24
        });
        ctx.globalAlpha = 1;
        if (m.safe > 0 && m.dash <= 0 && !over) {
          ctx.strokeStyle = `rgba(255,240,180,${0.35 + 0.3 * Math.sin(t2 * 14)})`;
          ctx.lineWidth = 0.09;
          ctx.beginPath();
          ctx.arc(m.x, m.y, 1.12, 0, TAU2);
          ctx.stroke();
        }
        darkness(run, o, runs, P, vx, vy, t2);
        ctx.globalCompositeOperation = "lighter";
        if (quality !== "low") {
          if (!run.hasCore && seen(shaft.core.x, shaft.core.y, 4)) glow(shaft.core.x, shaft.core.y, 3 + Math.sin(t2 * 3) * 0.2, "rgba(255,150,40,0.7)", 0.6);
          if (run.phase === "dig" && !onTop) glow(m.x + Math.cos(m.a) * 1.3, m.y + Math.sin(m.a) * 1.3, 2.6, "rgba(255,226,150,0.5)", 0.35 * Math.min(1, run.lamp * 2));
          let last = -9;
          for (const [a, b, iy] of runs) {
            if (iy / C - last < 1.4 && iy / C !== last) continue;
            last = iy / C;
            glow((a + b) / 2 / C, iy / C, 1.6 + (b - a) / C * 0.5, "rgba(255,90,10,0.55)", 0.5);
          }
          for (const it of run.items) if (!it.taken && it.kind === "crystal" && seen(it.x, it.y)) glow(it.x, it.y, 1.5, "rgba(60,240,220,0.5)", 0.5 + Math.sin(t2 * 3) * 0.12);
          if (run.worm && run.worm.state !== "wait") glow(run.worm.x, run.worm.y, 3.6, "rgba(255,110,20,0.6)", 0.55);
        }
        for (const it of run.items) {
          if (it.taken || it.kind === "crystal" || !seen(it.x, it.y)) continue;
          const q = (t2 * 0.5 + hash(Math.round(it.x * 10), Math.round(it.y * 10))) % 1;
          if (q > 0.24) continue;
          const r = Math.sin(q / 0.24 * Math.PI) * (it.kind === "gem" ? 0.34 : 0.5);
          ctx.fillStyle = it.kind === "gem" ? "#ffe9b8" : "#ffffff";
          ctx.beginPath();
          const x = it.x + 0.12, y = it.y - 0.14;
          ctx.moveTo(x, y - r);
          ctx.lineTo(x + r * 0.18, y - r * 0.18);
          ctx.lineTo(x + r, y);
          ctx.lineTo(x + r * 0.18, y + r * 0.18);
          ctx.lineTo(x, y + r);
          ctx.lineTo(x - r * 0.18, y + r * 0.18);
          ctx.lineTo(x - r, y);
          ctx.lineTo(x - r * 0.18, y - r * 0.18);
          ctx.fill();
        }
        ctx.globalCompositeOperation = "source-over";
        if (run.phase === "dig" && !onTop) {
          const c = shaft.core, d = Math.hypot(c.x - m.x, c.y - m.y);
          if (d > 5) {
            const a = Math.atan2(c.y - m.y, c.x - m.x), r = 2.15 + Math.sin(t2 * 5) * 0.1;
            ctx.save();
            ctx.translate(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r);
            ctx.rotate(a);
            ctx.lineJoin = "round";
            ctx.beginPath();
            ctx.moveTo(0.36, 0);
            ctx.lineTo(-0.18, -0.3);
            ctx.lineTo(-0.06, 0);
            ctx.lineTo(-0.18, 0.3);
            ctx.closePath();
            ctx.lineWidth = 0.14;
            ctx.strokeStyle = "rgba(60,14,0,0.85)";
            ctx.stroke();
            ctx.fillStyle = "#ffb01f";
            ctx.fill();
            ctx.restore();
          }
        }
        drawParticles(o.particles, true);
        if (!noText) {
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.lineJoin = "round";
          for (const q of o.particles.texts) {
            const k = Math.min(1, q.age / 0.1), f = q.age > q.life * 0.7 ? 1 - (q.age - q.life * 0.7) / (q.life * 0.3) : 1;
            ctx.globalAlpha = clamp(f, 0, 1);
            ctx.font = `${q.size * (0.6 + 0.4 * k)}px "Lilita One", sans-serif`;
            ctx.lineWidth = q.size * 0.22;
            ctx.strokeStyle = UI.ink;
            ctx.strokeText(q.str, q.x, q.y);
            ctx.fillStyle = q.color;
            ctx.fillText(q.str, q.x, q.y);
          }
          ctx.globalAlpha = 1;
        }
        ctx.setTransform(D2, 0, 0, D2, 0, 0);
        if (o.heat > 0.02) {
          const g = ctx.createLinearGradient(0, size.h, 0, size.h * 0.55);
          g.addColorStop(0, `rgba(255,80,10,${0.55 * o.heat})`);
          g.addColorStop(1, "rgba(255,80,10,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, size.h * 0.55, size.w, size.h * 0.45);
        }
        if (o.flash > 0) {
          ctx.fillStyle = `rgba(255,240,200,${Math.min(0.5, o.flash)})`;
          ctx.fillRect(0, 0, size.w, size.h);
        }
        if (o.iris !== void 0 && o.iris < 1) {
          const p = api.toScreen(m.x, Math.max(-0.6, m.y)), R = Math.hypot(size.w, size.h) * o.iris * o.iris;
          ctx.fillStyle = "#1a0c0e";
          ctx.beginPath();
          ctx.rect(0, 0, size.w, size.h);
          ctx.arc(p.x, p.y, Math.max(0.01, R), 0, TAU2, true);
          ctx.fill();
        }
      },
      // the title picture: evening garden, below it a cut through the earth with lava
      title(o) {
        const t2 = o.time, D2 = size.dpr, w = size.w, h = size.h;
        const wide = w > h * 1.15, S = Math.min(w / 11, h / (wide ? 9 : 17));
        ctx.setTransform(D2, 0, 0, D2, 0, 0);
        const ground = h * (wide ? 0.62 : 0.53);
        const X02 = w * (wide ? 0.29 : 0.5);
        ctx.save();
        ctx.translate(X02 - 9 * S, ground);
        ctx.scale(S, S);
        const left = -(X02 - 9 * S) / S, vw = w / S, top = -ground / S;
        garden(ctx, 5, t2, vw, left, top);
        const P = WORLD.garden, H = (h - ground) / S + 1;
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, P.soil[0]);
        g.addColorStop(0.55, P.soil[1]);
        g.addColorStop(1, "#3a1518");
        ctx.fillStyle = g;
        ctx.fillRect(left - 1, 0, vw + 2, H + 1);
        for (let i = 0; i < 120; i++) {
          ctx.fillStyle = P.speck[i & 1];
          ctx.beginPath();
          ctx.ellipse(left + hash(i, 1, 77) * vw, 0.4 + hash(i, 2, 77) * H, 0.1 + hash(i, 3) * 0.14, 0.08 + hash(i, 4) * 0.08, hash(i, 5) * 3, 0, TAU2);
          ctx.fill();
        }
        const path = () => {
          ctx.beginPath();
          ctx.moveTo(9, -0.4);
          ctx.bezierCurveTo(9, 2.2, 6.2, 2.4, 6.4, 4.4);
          ctx.bezierCurveTo(6.6, 6.2, 11.6, 5.6, 11.6, 7.8);
          ctx.bezierCurveTo(11.6, 9.6, 9, 9.6, 9, H + 2);
        };
        ctx.lineCap = "round";
        path();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = P.rim;
        ctx.stroke();
        ctx.lineWidth = 2.15;
        ctx.strokeStyle = P.back[0];
        ctx.stroke();
        const lv = H - 2.4 + Math.sin(t2 * 0.8) * 0.25;
        ctx.save();
        ctx.beginPath();
        ctx.rect(left - 1, lv, vw + 2, H + 2);
        ctx.clip();
        path();
        ctx.lineWidth = 2.15;
        ctx.strokeStyle = LAVA.mid;
        ctx.stroke();
        ctx.restore();
        const lg = ctx.createLinearGradient(0, H - 1.7, 0, H + 0.4);
        lg.addColorStop(0, LAVA.light);
        lg.addColorStop(0.35, LAVA.mid);
        lg.addColorStop(1, LAVA.deep);
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.moveTo(left - 1, H + 1);
        for (let x = left - 1; x <= left + vw + 1; x += 0.3) ctx.lineTo(x, H - 1.55 + Math.sin(x * 1.1 + t2 * 1.7) * 0.16 + Math.sin(x * 0.4 - t2) * 0.2);
        ctx.lineTo(left + vw + 1, H + 1);
        ctx.fill();
        ctx.globalCompositeOperation = "lighter";
        glow(9, H, Math.max(6, vw * 0.55), "rgba(255,90,10,0.6)", 0.6);
        ctx.globalCompositeOperation = "source-over";
        const gems = [
          [
            "ruby",
            3.7,
            3.2
          ],
          [
            "emerald",
            13.9,
            2.6
          ],
          [
            "diamond",
            14.4,
            6.1
          ],
          [
            "amber",
            4,
            6.6
          ],
          [
            "ruby",
            8.9,
            4
          ],
          [
            "amber",
            13.1,
            4.4
          ],
          [
            "emerald",
            5,
            5
          ],
          [
            "diamond",
            0.4,
            3
          ],
          [
            "emerald",
            18.6,
            4.2
          ],
          [
            "amber",
            21.5,
            2.2
          ],
          [
            "ruby",
            -2.4,
            1.6
          ],
          [
            "ruby",
            24.5,
            3.4
          ]
        ];
        for (const [k2, x, y] of gems) if (y < H - 2) drawGem(ctx, k2, x, y, 0.5, t2);
        const bob = Math.sin(t2 * 1.9) * 0.1;
        ctx.save();
        ctx.beginPath();
        ctx.rect(left - 1, top - 1, vw + 2, -top + 1.25);
        ctx.clip();
        const k = wide ? 3.3 : 3.5;
        drawMole(ctx, 9 - 0.25, -1.05 * k / 3.5 + bob - 0.35, k, {
          stand: true,
          face: 1,
          t: t2,
          run: 0,
          drill: Math.sin(t2 * 0.7) > 0.75 ? 1 : 0,
          mood: o.mood || (Math.sin(t2 * 0.7) > 0.75 ? "joy" : "idle"),
          look,
          helmet: true,
          squash: Math.sin(t2 * 1.9) * 0.018,
          eyeX: Math.sin(t2 * 0.8) * 0.3,
          eyeY: Math.sin(t2 * 0.5) * 0.12
        });
        ctx.restore();
        ctx.fillStyle = "#7a4426";
        for (const [x, r] of [
          [
            6.2,
            1.1
          ],
          [
            7.6,
            0.8
          ],
          [
            11.9,
            1.15
          ],
          [
            10.7,
            0.8
          ]
        ]) {
          ctx.beginPath();
          ctx.ellipse(x, 0.18, r, r * 0.62, 0, Math.PI, TAU2);
          ctx.fill();
        }
        ctx.fillStyle = "#a8643a";
        for (const [x, r] of [
          [
            6,
            0.75
          ],
          [
            12.1,
            0.75
          ]
        ]) {
          ctx.beginPath();
          ctx.ellipse(x, 0.1, r, r * 0.55, 0, Math.PI, TAU2);
          ctx.fill();
        }
        ctx.restore();
      },
      // Mogul alone on a small canvas (wardrobe)
      portrait(cv, l, t2, mood2 = null) {
        const r = cv.getBoundingClientRect(), D2 = Math.min(2, window.devicePixelRatio || 1);
        if (r.width < 2) return;
        if (cv.width !== Math.round(r.width * D2) || cv.height !== Math.round(r.height * D2)) {
          cv.width = Math.round(r.width * D2);
          cv.height = Math.round(r.height * D2);
        }
        const c = cv.getContext("2d");
        c.setTransform(D2, 0, 0, D2, 0, 0);
        c.clearRect(0, 0, r.width, r.height);
        const k = Math.min(r.width / 3.1, r.height / 2.3);
        const tr = TRAILS[l.trail];
        if (tr) for (let i = 0; i < 16; i++) {
          const q = (t2 * 0.8 + i / 16) % 1;
          c.fillStyle = tr[i % tr.length];
          c.globalAlpha = 1 - q;
          c.beginPath();
          c.arc(r.width / 2 - k * (0.7 + q * 1.1), r.height * 0.62 + Math.sin(i * 2.3) * k * 0.3, k * 0.07, 0, TAU2);
          c.fill();
        }
        c.globalAlpha = 1;
        drawMole(c, r.width / 2, r.height * 0.64, k, {
          stand: true,
          drillOut: true,
          face: 1,
          t: t2,
          run: 0.35,
          drill: 0.4,
          mood: mood2 || (Math.sin(t2) > 0.5 ? "joy" : "idle"),
          look: l,
          helmet: !mood2,
          eyeX: Math.sin(t2 * 0.8) * 0.3
        });
      }
    };
    function drawParticles(ps, front) {
      if (!ps) return;
      for (const p of ps.pool) {
        if (!p.on) continue;
        const isFront = p.kind !== "crumb" && p.kind !== "smoke";
        if (isFront !== front) continue;
        const k = 1 - p.age / p.life;
        ctx.globalAlpha = p.kind === "smoke" ? k * 0.55 : Math.min(1, k * 2);
        if (p.kind === "ring") {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 0.16 * k + 0.02;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1.15 - k * k), 0, TAU2);
          ctx.stroke();
          continue;
        }
        ctx.fillStyle = p.color;
        if (p.kind === "smoke") {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1.4 - k * 0.8), 0, TAU2);
          ctx.fill();
        } else if (p.kind === "spark") {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * k, 0, TAU2);
          ctx.fill();
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          const q = p.size;
          if (p.kind === "confetti") ctx.fillRect(-q, -q * 0.5 * Math.abs(Math.cos(p.rot * 2)), q * 2, q * Math.abs(Math.cos(p.rot * 2)) + 0.03);
          else ctx.fillRect(-q / 2, -q / 2, q, q * 0.8);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    }
    return api;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/render/particles.js
  var MAX = 520;
  function createParticles() {
    const pool = [];
    for (let i = 0; i < MAX; i++) pool.push({
      on: false
    });
    let cursor = 0;
    const texts = [];
    const rnd = (a, b) => a + Math.random() * (b - a);
    function add(p) {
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
      crumbs(x, y, colors, n = 3, speed = 4, a = null) {
        for (let i = 0; i < n; i++) {
          const b = a === null ? rnd(0, 6.283) : a + Math.PI + rnd(-1, 1), v = speed * rnd(0.3, 1);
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
        let ty = y;
        for (const t2 of texts) if (t2.age < 0.25 && Math.abs(t2.x - x) < 1.6 && Math.abs(t2.y - ty) < 0.6) ty = t2.y - 0.65;
        if (texts.length > 24) texts.shift();
        texts.push({
          x,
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
          p.vy = p.vy * d + p.g * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.spin * dt;
        }
        for (let i = texts.length - 1; i >= 0; i--) {
          const t2 = texts[i];
          t2.age += dt;
          t2.y -= dt * 1.6 * (1 - t2.age / t2.life);
          if (t2.age >= t2.life) texts.splice(i, 1);
        }
      },
      clear() {
        for (const p of pool) p.on = false;
        texts.length = 0;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/audio/music.js
  var DIG = [
    [
      [
        0,
        67,
        2
      ],
      [
        3,
        70,
        1
      ],
      [
        4,
        72,
        3
      ],
      [
        8,
        70,
        2
      ],
      [
        11,
        67,
        1
      ],
      [
        12,
        65,
        3
      ],
      [
        16,
        67,
        2
      ],
      [
        19,
        70,
        1
      ],
      [
        20,
        74,
        3
      ],
      [
        24,
        72,
        5
      ],
      [
        32,
        75,
        2
      ],
      [
        35,
        74,
        1
      ],
      [
        36,
        72,
        3
      ],
      [
        40,
        70,
        2
      ],
      [
        43,
        72,
        1
      ],
      [
        44,
        67,
        3
      ],
      [
        48,
        65,
        2
      ],
      [
        51,
        67,
        1
      ],
      [
        52,
        70,
        2
      ],
      [
        54,
        66,
        2
      ],
      [
        56,
        67,
        6
      ]
    ],
    [
      [
        0,
        74,
        1
      ],
      [
        2,
        72,
        1
      ],
      [
        4,
        70,
        2
      ],
      [
        7,
        67,
        1
      ],
      [
        8,
        70,
        3
      ],
      [
        16,
        75,
        1
      ],
      [
        18,
        74,
        1
      ],
      [
        20,
        70,
        2
      ],
      [
        23,
        72,
        1
      ],
      [
        24,
        74,
        3
      ],
      [
        32,
        79,
        2
      ],
      [
        35,
        77,
        1
      ],
      [
        36,
        74,
        2
      ],
      [
        40,
        72,
        1
      ],
      [
        42,
        74,
        1
      ],
      [
        44,
        70,
        3
      ],
      [
        48,
        69,
        2
      ],
      [
        51,
        72,
        1
      ],
      [
        52,
        66,
        3
      ],
      [
        56,
        67,
        6
      ]
    ],
    [
      [
        2,
        79,
        1
      ],
      [
        6,
        74,
        1
      ],
      [
        10,
        77,
        1
      ],
      [
        14,
        74,
        1
      ],
      [
        18,
        75,
        1
      ],
      [
        22,
        70,
        1
      ],
      [
        26,
        74,
        2
      ],
      [
        34,
        79,
        1
      ],
      [
        38,
        82,
        1
      ],
      [
        42,
        81,
        1
      ],
      [
        46,
        77,
        1
      ],
      [
        50,
        78,
        1
      ],
      [
        54,
        74,
        1
      ],
      [
        58,
        79,
        3
      ]
    ]
  ];
  var FLEE = [
    [
      [
        0,
        67,
        1
      ],
      [
        2,
        67,
        1
      ],
      [
        3,
        70,
        1
      ],
      [
        6,
        72,
        2
      ],
      [
        8,
        74,
        3
      ],
      [
        14,
        72,
        1
      ],
      [
        16,
        70,
        1
      ],
      [
        18,
        70,
        1
      ],
      [
        19,
        72,
        1
      ],
      [
        22,
        70,
        2
      ],
      [
        24,
        67,
        5
      ],
      [
        32,
        75,
        1
      ],
      [
        34,
        75,
        1
      ],
      [
        35,
        74,
        1
      ],
      [
        38,
        72,
        2
      ],
      [
        40,
        70,
        3
      ],
      [
        46,
        72,
        1
      ],
      [
        48,
        74,
        1
      ],
      [
        50,
        74,
        1
      ],
      [
        51,
        78,
        1
      ],
      [
        54,
        74,
        2
      ],
      [
        56,
        79,
        6
      ]
    ],
    [
      [
        0,
        79,
        3
      ],
      [
        4,
        77,
        1
      ],
      [
        6,
        75,
        1
      ],
      [
        8,
        74,
        3
      ],
      [
        12,
        72,
        3
      ],
      [
        16,
        70,
        1
      ],
      [
        18,
        72,
        1
      ],
      [
        20,
        74,
        1
      ],
      [
        22,
        75,
        1
      ],
      [
        24,
        74,
        6
      ],
      [
        32,
        82,
        3
      ],
      [
        36,
        81,
        1
      ],
      [
        38,
        79,
        1
      ],
      [
        40,
        77,
        3
      ],
      [
        44,
        75,
        3
      ],
      [
        48,
        74,
        1
      ],
      [
        50,
        75,
        1
      ],
      [
        52,
        78,
        1
      ],
      [
        54,
        81,
        1
      ],
      [
        56,
        79,
        6
      ]
    ]
  ];
  var CHORDS = [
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
      48,
      51,
      55
    ],
    [
      50,
      54,
      57
    ]
  ];
  var ROOTS = [
    31,
    27,
    24,
    26
  ];
  var at = (list2) => list2.map((m) => new Map(m.map(([s, n, l]) => [
    s,
    [
      n,
      l
    ]
  ])));
  var D = at(DIG);
  var F = at(FLEE);
  var WORLDS2 = [
    {
      key: 0,
      dig: 0,
      flee: 0,
      wave: "triangle",
      bpm: 104,
      fast: 148
    },
    {
      key: 2,
      dig: 2,
      flee: 1,
      wave: "sine",
      bpm: 98,
      fast: 146
    },
    {
      key: 5,
      dig: 1,
      flee: 0,
      wave: "triangle",
      bpm: 102,
      fast: 150
    },
    {
      key: -2,
      dig: 0,
      flee: 1,
      wave: "square",
      bpm: 106,
      fast: 152
    },
    {
      key: 3,
      dig: 1,
      flee: 0,
      wave: "sawtooth",
      bpm: 110,
      fast: 156
    }
  ];
  function createMusic(a) {
    let timer = 0, step = 0, nextTime = 0, scene = "menu", world = 0, heat = 0, boss = false;
    const W2 = () => WORLDS2[world % WORLDS2.length];
    const spb = () => 60 / (scene === "flee" ? W2().fast : scene === "dig" ? W2().bpm : 92) / 4;
    const clank = (t2, v, f = 1) => {
      const out = a.nodes.musicFilter;
      tone(a, out, t2, {
        type: "square",
        from: 1180 * f,
        to: 1120 * f,
        dur: 0.09,
        vol: 0.05 * v
      });
      tone(a, out, t2, {
        type: "triangle",
        from: 2630 * f,
        to: 2580 * f,
        dur: 0.16,
        vol: 0.05 * v
      });
      noiseBurst(a, out, t2, {
        dur: 0.05,
        vol: 0.12 * v,
        from: 3200,
        q: 2
      });
    };
    function play(s, t0) {
      const out = a.nodes.musicFilter, w = W2(), k = w.key, len = spb(), bar2 = s >> 4 & 3, st = s & 15;
      const t2 = t0 + (scene !== "flee" && st & 1 ? len * 0.3 : 0);
      const ch = CHORDS[bar2].map((m) => m + k), root = ROOTS[bar2] + k + (ROOTS[bar2] + k < 27 ? 12 : 0);
      if (scene === "over") {
        if (st === 0 && bar2 % 2 === 0) pad(a, out, t2, ch.map((m) => m - 12), len * 30, 0.9);
        return;
      }
      if (scene === "menu" || scene === "home") {
        if (st === 0) pad(a, out, t2, ch, len * 15, 0.5);
        if (st === 0 || st === 10) bass(a, out, t2, root, len * 3, 0.55, 0.15);
        if (st === 0 || st === 8) kick(a, out, t2, 0.4);
        if (st === 12) clank(t2, 0.8, 0.9);
        const n2 = D[0].get(s);
        if (n2 && scene === "menu") pluck(a, out, t2, n2[0] + k, 0.75, "triangle", 0.32);
        return;
      }
      if (scene === "dig") {
        if (st === 0 || st === 7 || st === 8) kick(a, out, t2, st === 7 ? 0.4 : 0.75);
        if (st === 4 || st === 12) {
          clank(t2, 1, bar2 === 3 && st === 12 ? 1.12 : 1);
          snare(a, out, t2, 0.22);
        }
        if (st % 2 === 0) hat(a, out, t2, st % 4 === 2 ? 0.4 : 0.2);
        if (st === 15) hat(a, out, t2, 0.25);
        const walk = {
          0: 0,
          3: 0,
          6: 7,
          8: 12,
          11: 10,
          14: 7
        }[st];
        if (walk !== void 0) bass(a, out, t2, root + walk, len * 1.8, 0.7, 0.25);
        if (st === 2 || st === 10) for (const m of ch) pluck(a, out, t2, m + 12, 0.32, "square", 0.09);
        const n2 = D[w.dig].get(s);
        if (n2) w.wave === "sawtooth" || w.wave === "square" ? lead(a, out, a.nodes.delaySend, t2, n2[0] + k, len * n2[1], 0.42, w.wave) : lead(a, out, a.nodes.delaySend, t2, n2[0] + k, len * n2[1], 1, w.wave);
        return;
      }
      if (st % 4 === 0) kick(a, out, t2, 0.95);
      if (st === 4 || st === 12) snare(a, out, t2, 0.6);
      if (heat > 0.5 && (st === 13 || st === 14 || st === 15)) snare(a, out, t2, 0.25);
      hat(a, out, t2, st % 2 ? 0.3 : 0.18, st % 4 === 2);
      if (st % 2 === 0) bass(a, out, t2, root + (st % 8 === 6 ? 12 : st % 8 === 4 ? 7 : 0), len * 1.5, 0.85, 0.5 + heat * 0.5);
      if (st === 0 || st === 3 || st === 6) for (const m of ch) lead(a, out, null, t2, m, len * (st === 6 ? 3 : 1.4), 0.36, "sawtooth");
      const n = F[w.flee].get(s);
      if (n) lead(a, out, a.nodes.delaySend, t2, n[0] + k, len * n[1], 0.62, "square");
      if (heat > 0.35 && (st === 0 || st === 8)) tone(a, out, t2, {
        type: "square",
        from: st ? 740 : 988,
        dur: len * 3,
        vol: 0.035 + heat * 0.03
      });
      if (boss) {
        if (st === 0) tone(a, out, t2, {
          type: "sawtooth",
          from: 58,
          to: 41,
          dur: len * 14,
          vol: 0.13
        });
        if (st === 6 || st === 10) bass(a, out, t2, root - 12, len * 3, 0.9, 0.2);
      }
    }
    function schedule() {
      if (!a.ready) return;
      const now = a.ctx.currentTime;
      if (nextTime < now - 0.25 || nextTime > now + 1) nextTime = now + 0.05;
      while (nextTime < now + 0.13) {
        play(step & 63, nextTime);
        nextTime += spb();
        step++;
      }
    }
    function filter() {
      if (!a.ctx) return;
      const f = scene === "flee" ? 3600 + heat * 5e3 : scene === "dig" ? 3400 : scene === "over" ? 800 : 2300;
      a.nodes.musicFilter.frequency.setTargetAtTime(f, a.ctx.currentTime, 0.25);
    }
    return {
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
      get scene() {
        return scene;
      },
      get world() {
        return world;
      },
      get heat() {
        return heat;
      },
      setScene(s) {
        if (s === scene) return;
        scene = s;
        step = 0;
        if (s !== "flee") {
          heat = 0;
          boss = false;
        }
        filter();
      },
      setWorld(w) {
        world = w | 0;
      },
      setHeat(v) {
        v = Math.max(0, Math.min(1, v));
        if (Math.abs(v - heat) > 0.08) {
          heat = v;
          filter();
        }
      },
      setBoss(v) {
        boss = !!v;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/audio/sfx.js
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
    const last = {};
    let loops = null, loopCtx = null;
    const go = (id, gap, fn) => {
      if (!a.ready) return;
      const t2 = a.ctx.currentTime;
      if (gap && t2 - (last[id] ?? -9) < gap) return;
      last[id] = t2;
      fn(a.nodes.sfx, t2);
    };
    const T = (o, t2, p) => tone(a, o, t2, p), N = (o, t2, p) => noiseBurst(a, o, t2, p);
    const arp = (o, t2, notes, gap = 0.07, wave = "square", vol = 0.13, dur = 0.16) => notes.forEach((m, i) => T(o, t2 + i * gap, {
      type: wave,
      from: midiToFreq(m),
      dur,
      vol
    }));
    const boom = (o, t2, v = 1) => {
      N(o, t2, {
        type: "lowpass",
        from: 1400,
        to: 70,
        dur: 0.7,
        vol: 0.75 * v
      });
      T(o, t2, {
        type: "sine",
        from: 130,
        to: 32,
        dur: 0.6,
        vol: 0.7 * v
      });
    };
    function ensureLoops() {
      if (loopCtx === a.ctx || !a.ctx) return !!loops;
      const c = a.ctx;
      loopCtx = c;
      const mk = (type, freq, q) => {
        const n = c.createBufferSource();
        n.buffer = a.noise;
        n.loop = true;
        const f = c.createBiquadFilter();
        f.type = type;
        f.frequency.value = freq;
        f.Q.value = q;
        const g = c.createGain();
        g.gain.value = 0;
        n.connect(f).connect(g).connect(a.nodes.sfx);
        n.start();
        return {
          g,
          f
        };
      };
      const drill = c.createOscillator();
      drill.type = "sawtooth";
      drill.frequency.value = 62;
      const df = c.createBiquadFilter();
      df.type = "lowpass";
      df.frequency.value = 420;
      const dg = c.createGain();
      dg.gain.value = 0;
      drill.connect(df).connect(dg).connect(a.nodes.sfx);
      drill.start();
      loops = {
        drill,
        dg,
        crumble: mk("bandpass", 620, 0.8),
        rumble: mk("lowpass", 130, 0.6)
      };
      return true;
    }
    return {
      // dig 0…1 (how much earth flies), heat 0…1 (lava close), hard: stone
      loops(dig, heat, hard) {
        if (!a.ready || !ensureLoops()) return;
        const t2 = a.ctx.currentTime;
        loops.dg.gain.setTargetAtTime(0.075 * dig, t2, 0.05);
        loops.drill.frequency.setTargetAtTime(hard ? 92 : 62 + dig * 8, t2, 0.06);
        loops.crumble.g.gain.setTargetAtTime(0.1 * dig, t2, 0.05);
        loops.crumble.f.frequency.setTargetAtTime(hard ? 1500 : 620, t2, 0.05);
        loops.rumble.g.gain.setTargetAtTime(0.55 * heat, t2, 0.15);
      },
      click: () => go("click", 0.03, (o, t2) => {
        T(o, t2, {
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
      crumb: () => go("crumb", 0.07, (o, t2) => N(o, t2, {
        type: "bandpass",
        from: 500 + Math.random() * 500,
        to: 260,
        dur: 0.07,
        vol: 0.13,
        q: 1.2
      })),
      grind: () => go("grind", 0.08, (o, t2) => {
        N(o, t2, {
          type: "bandpass",
          from: 2600 + Math.random() * 900,
          dur: 0.05,
          vol: 0.16,
          q: 5
        });
      }),
      gem: (chain) => go("gem", 0, (o, t2) => {
        const m = 72 + SCALE[Math.min(SCALE.length - 1, chain)];
        T(o, t2, {
          type: "triangle",
          from: midiToFreq(m),
          dur: 0.22,
          vol: 0.24
        });
        T(o, t2 + 0.05, {
          type: "sine",
          from: midiToFreq(m + 12),
          dur: 0.3,
          vol: 0.14
        });
      }),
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
      fossil: () => go("fossil", 0, (o, t2) => arp(o, t2, [
        62,
        69,
        74,
        81
      ], 0.1, "sine", 0.24, 0.4)),
      crystal: () => go("crystal", 0, (o, t2) => arp(o, t2, [
        76,
        83,
        88,
        95
      ], 0.045, "sine", 0.17, 0.35)),
      pick: () => go("pick", 0.05, (o, t2) => arp(o, t2, [
        60,
        67,
        72
      ], 0.05, "square", 0.1)),
      fuse: () => go("fuse", 0.1, (o, t2) => N(o, t2, {
        type: "highpass",
        from: 4200,
        dur: 0.7,
        vol: 0.12
      })),
      empty: () => go("empty", 0.2, (o, t2) => T(o, t2, {
        type: "square",
        from: 190,
        to: 130,
        dur: 0.12,
        vol: 0.12
      })),
      boom: (v) => go("boom", 0.05, (o, t2) => boom(o, t2, v)),
      hiss: () => go("hiss", 0.1, (o, t2) => N(o, t2, {
        type: "highpass",
        from: 2400,
        to: 6500,
        dur: 0.45,
        vol: 0.2
      })),
      creak: () => go("creak", 0.15, (o, t2) => {
        N(o, t2, {
          type: "bandpass",
          from: 240,
          to: 420,
          dur: 0.4,
          vol: 0.4,
          q: 4
        });
        T(o, t2, {
          type: "sawtooth",
          from: 70,
          to: 90,
          dur: 0.35,
          vol: 0.08
        });
      }),
      thud: (v = 1) => go("thud", 0.05, (o, t2) => {
        kick(a, o, t2, 0.9 * v);
        N(o, t2, {
          type: "lowpass",
          from: 700,
          to: 90,
          dur: 0.25,
          vol: 0.5 * v
        });
      }),
      crash: () => go("crash", 0.05, (o, t2) => {
        N(o, t2, {
          from: 1500,
          to: 300,
          dur: 0.35,
          vol: 0.45
        });
        for (let i = 0; i < 4; i++) N(o, t2 + 0.05 + i * 0.05, {
          from: 900 + i * 300,
          dur: 0.05,
          vol: 0.2,
          q: 3
        });
      }),
      bonk: () => go("bonk", 0.2, (o, t2) => {
        T(o, t2, {
          type: "triangle",
          from: 420,
          to: 150,
          dur: 0.16,
          vol: 0.4
        });
        T(o, t2 + 0.12, {
          type: "sine",
          from: 900,
          to: 1300,
          dur: 0.25,
          vol: 0.1
        });
      }),
      plug: () => go("plug", 0.2, (o, t2) => {
        kick(a, o, t2, 1);
        N(o, t2, {
          type: "lowpass",
          from: 900,
          to: 80,
          dur: 0.4,
          vol: 0.6
        });
        arp(o, t2 + 0.1, [
          67,
          71,
          74,
          79
        ], 0.07, "square", 0.12, 0.22);
      }),
      cool: () => go("cool", 0.2, (o, t2) => N(o, t2, {
        type: "highpass",
        from: 5200,
        to: 1800,
        dur: 0.6,
        vol: 0.18
      })),
      core: () => go("core", 0, (o, t2) => {
        boom(o, t2, 0.5);
        arp(o, t2, [
          55,
          62,
          67,
          74,
          79,
          86
        ], 0.055, "square", 0.13, 0.35);
        T(o, t2, {
          type: "sine",
          from: 180,
          to: 720,
          dur: 0.6,
          vol: 0.2
        });
      }),
      alarm: () => go("alarm", 0.5, (o, t2) => {
        boom(o, t2, 0.9);
        for (let i = 0; i < 3; i++) T(o, t2 + 0.1 + i * 0.3, {
          type: "sawtooth",
          from: 440,
          to: 880,
          dur: 0.26,
          vol: 0.12,
          curve: "lin"
        });
      }),
      lampLow: () => go("lampLow", 1, (o, t2) => {
        for (let i = 0; i < 2; i++) T(o, t2 + i * 0.16, {
          type: "square",
          from: 660,
          to: 600,
          dur: 0.1,
          vol: 0.12
        });
      }),
      lampOut: () => go("lampOut", 1, (o, t2) => T(o, t2, {
        type: "sawtooth",
        from: 500,
        to: 60,
        dur: 0.6,
        vol: 0.18
      })),
      geyser: () => go("geyser", 0.2, (o, t2) => {
        N(o, t2, {
          type: "bandpass",
          from: 400,
          to: 3200,
          dur: 0.5,
          vol: 0.45
        });
        T(o, t2, {
          type: "sine",
          from: 160,
          to: 640,
          dur: 0.4,
          vol: 0.25
        });
      }),
      helmet: () => go("helmet", 0.1, (o, t2) => {
        T(o, t2, {
          type: "square",
          from: 1560,
          to: 1300,
          dur: 0.3,
          vol: 0.14
        });
        N(o, t2, {
          from: 3e3,
          to: 700,
          dur: 0.3,
          vol: 0.4
        });
        T(o, t2, {
          type: "sine",
          from: 150,
          to: 600,
          dur: 0.45,
          vol: 0.3
        });
      }),
      roar: () => go("roar", 0.8, (o, t2) => {
        T(o, t2, {
          type: "sawtooth",
          from: 110,
          to: 48,
          dur: 0.9,
          vol: 0.3
        });
        T(o, t2, {
          type: "square",
          from: 83,
          to: 40,
          dur: 0.9,
          vol: 0.14
        });
        N(o, t2, {
          type: "bandpass",
          from: 700,
          to: 180,
          dur: 0.9,
          vol: 0.4,
          q: 1.5
        });
      }),
      chomp: () => go("chomp", 0.25, (o, t2) => N(o, t2, {
        type: "lowpass",
        from: 500,
        to: 120,
        dur: 0.12,
        vol: 0.3
      })),
      chitter: () => go("chitter", 0.5, (o, t2) => {
        for (let i = 0; i < 6; i++) T(o, t2 + i * 0.045, {
          type: "square",
          from: 900 + i % 2 * 500,
          dur: 0.03,
          vol: 0.06
        });
      }),
      squash: () => go("squash", 0.06, (o, t2) => {
        N(o, t2, {
          type: "lowpass",
          from: 1600,
          to: 200,
          dur: 0.12,
          vol: 0.4
        });
        T(o, t2, {
          type: "triangle",
          from: 500,
          to: 120,
          dur: 0.12,
          vol: 0.25
        });
      }),
      home: (close) => go("home", 0.2, (o, t2) => {
        arp(o, t2, close ? [
          67,
          71,
          74,
          79,
          83,
          86,
          91
        ] : [
          67,
          71,
          74,
          79
        ], 0.08, "square", 0.14, 0.28);
        arp(o, t2, [
          55,
          59,
          62,
          67
        ], 0.08, "triangle", 0.2, 0.3);
      }),
      sad: () => go("sad", 0.3, (o, t2) => arp(o, t2, [
        62,
        60,
        57
      ], 0.16, "triangle", 0.2, 0.3)),
      count: (k) => go("count", 0.045, (o, t2) => T(o, t2, {
        type: "square",
        from: 500 + k * 700,
        dur: 0.04,
        vol: 0.07
      })),
      over: () => go("over", 0.5, (o, t2) => {
        boom(o, t2, 0.8);
        arp(o, t2 + 0.15, [
          62,
          58,
          55,
          50,
          43
        ], 0.17, "sawtooth", 0.12, 0.35);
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
      pop: () => go("pop", 0.03, (o, t2) => pluck(a, o, t2, 79 + Math.random() * 6, 1.4, "triangle", 0.1)),
      horn: () => go("horn", 0.6, (o, t2) => {
        T(o, t2, {
          type: "sawtooth",
          from: 98,
          dur: 0.7,
          vol: 0.2
        });
        T(o, t2, {
          type: "sawtooth",
          from: 147,
          dur: 0.7,
          vol: 0.14
        });
      })
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/input/input.js
  var STICK = {
    dead: 9,
    radius: 54,
    tapTime: 210,
    tapMove: 9
  };
  function stickVector(x0, y0, x, y) {
    const dx = x - x0, dy = y - y0, d = Math.hypot(dx, dy);
    return d < STICK.dead ? null : {
      dx: dx / d,
      dy: dy / d
    };
  }
  function dragBase(p) {
    const dx = p.x - p.x0, dy = p.y - p.y0, d = Math.hypot(dx, dy);
    if (d > STICK.radius) {
      p.x0 = p.x - dx / d * STICK.radius;
      p.y0 = p.y - dy / d * STICK.radius;
    }
  }
  function roleOf(mode, x, width, busy) {
    if (mode === "left") return x < width / 2 ? "stick" : "dynamite";
    if (mode === "right") return x >= width / 2 ? "stick" : "dynamite";
    return busy ? "dynamite" : "stick";
  }
  function createInput(el, cb) {
    let stick = null, mouse = null, fire = 0;
    const keys = /* @__PURE__ */ new Set();
    const local = (e) => {
      const r = el.getBoundingClientRect();
      return {
        x: e.clientX - r.left,
        y: e.clientY - r.top,
        w: r.width
      };
    };
    const dynamite = () => {
      fire = 2;
    };
    el.addEventListener("pointerdown", (e) => {
      cb.onAnyPress?.();
      const p = local(e);
      if (e.pointerType === "mouse") {
        if (e.button === 2) dynamite();
        else if (e.button === 0) mouse = {
          x: p.x,
          y: p.y
        };
        return;
      }
      if (roleOf(cb.mode(), p.x, p.w, !!stick) === "dynamite") {
        if (cb.active()) dynamite();
        return;
      }
      if (stick) return;
      stick = {
        id: e.pointerId,
        x0: p.x,
        y0: p.y,
        sx: p.x,
        sy: p.y,
        x: p.x,
        y: p.y,
        t: performance.now(),
        far: 0
      };
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
      }
      cb.onStick?.(stick);
    });
    el.addEventListener("pointermove", (e) => {
      const p = local(e);
      if (e.pointerType === "mouse") {
        if (mouse) {
          mouse.x = p.x;
          mouse.y = p.y;
        }
        return;
      }
      if (!stick || stick.id !== e.pointerId) return;
      stick.x = p.x;
      stick.y = p.y;
      stick.far = Math.max(stick.far, Math.hypot(p.x - stick.sx, p.y - stick.sy));
      dragBase(stick);
      cb.onStick?.(stick);
    });
    const up = (e, cancelled) => {
      if (e.pointerType === "mouse") {
        mouse = null;
        return;
      }
      if (!stick || stick.id !== e.pointerId) return;
      if (!cancelled && cb.mode() === "anywhere" && cb.active() && stick.far < STICK.tapMove && performance.now() - stick.t < STICK.tapTime) dynamite();
      stick = null;
      cb.onStick?.(null);
    };
    el.addEventListener("pointerup", (e) => up(e, false));
    el.addEventListener("pointercancel", (e) => up(e, true));
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    const DIR = {
      arrowleft: "l",
      a: "l",
      arrowright: "r",
      d: "r",
      arrowup: "u",
      w: "u",
      arrowdown: "d",
      s: "d"
    };
    window.addEventListener("keydown", (e) => {
      cb.onAnyPress?.();
      const k = e.key.toLowerCase();
      if (k === "escape" || k === "p") {
        cb.onPause();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target && e.target.tagName === "INPUT") return;
      if (DIR[k]) keys.add(DIR[k]);
      else if (k === " ") {
        if (!e.repeat) {
          if (cb.active()) dynamite();
          else cb.onEnter();
        }
      } else if (k === "enter") cb.onEnter();
      else if (k === "r") {
        if (!e.repeat) cb.onRestart();
      } else return;
      e.preventDefault();
    });
    window.addEventListener("keyup", (e) => {
      const k = DIR[e.key.toLowerCase()];
      if (k) keys.delete(k);
    });
    const reset = () => {
      keys.clear();
      stick = null;
      mouse = null;
      fire = 0;
      cb.onStick?.(null);
    };
    window.addEventListener("blur", reset);
    return {
      reset,
      dynamite,
      // the wish of the player for this step: { dx, dy, dyn }
      read(toWorld, mole) {
        const dyn = fire > 0;
        if (fire > 0) fire--;
        let dx = (keys.has("r") ? 1 : 0) - (keys.has("l") ? 1 : 0), dy = (keys.has("d") ? 1 : 0) - (keys.has("u") ? 1 : 0);
        if (!dx && !dy && stick) {
          const v = stickVector(stick.x0, stick.y0, stick.x, stick.y);
          if (v) ({ dx, dy } = v);
        }
        if (!dx && !dy && mouse) {
          const p = toWorld(mouse.x, mouse.y), ax = p.x - mole.x, ay = p.y - mole.y, d = Math.hypot(ax, ay);
          if (d > 0.35) {
            dx = ax / d;
            dy = ay / d;
          }
        }
        return {
          dx,
          dy,
          dyn
        };
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/ui/icons.js
  var svg = (body, vb = "0 0 24 24") => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;
  var K = "#1f0f12";
  var ICONS = {
    gear: svg(`<path fill="currentColor" d="M10 2h4l.6 2.8 1.9.8 2.4-1.6 2.8 2.8-1.6 2.4.8 1.9L23.6 12v0L21 13.9l-.8 1.9 1.6 2.4-2.8 2.8-2.4-1.6-1.9.8L14 23h-4l-.7-2.8-1.9-.8L5 21l-2.8-2.8 1.6-2.4L3 13.9.4 13v-2L3 10.1l.8-1.9L2.2 5.8 5 3l2.4 1.6 1.9-.8zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/>`),
    hand: svg(`<path fill="#fff" stroke="${K}" stroke-width="1.5" stroke-linejoin="round" d="M8.5 12V4.3a1.7 1.7 0 0 1 3.4 0V9.5l5.4 1.1c1.7.4 2.7 1.7 2.5 3.5l-.6 4.5c-.3 2-1.6 3.2-3.6 3.2h-3.8c-1.5 0-2.7-.6-3.6-1.8l-4-5.6c-1-1.5.8-3.1 2.2-2z"/>`),
    lamp: svg(`<path fill="none" stroke="${K}" stroke-width="2.2" d="M8 6a4 4 0 0 1 8 0"/><path fill="#6d6271" stroke="${K}" stroke-width="1.5" d="M6 6h12v3H6zM5 19h14v3.5H5z"/><path fill="#ffd23f" stroke="${K}" stroke-width="1.5" d="M7 9h10l1.5 10h-13z"/><path fill="#fff" d="M12 11c.5 2 2 2.5 2 4.5a2 2 0 0 1-4 0c0-2 1.5-2.5 2-4.5z"/>`),
    lava: svg(`<path fill="#ff5a14" stroke="${K}" stroke-width="1.5" stroke-linejoin="round" d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 2.5 2 3 3.5C12 8 12 5 12 2z"/><path fill="#ffd23f" d="M12 12c1 2 2.5 2.5 2.5 5a2.5 2.5 0 0 1-5 0c0-2 2-2.5 2.5-5z"/>`),
    way: svg(`<path fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M7 21v-5a4 4 0 0 1 4-4h1a4 4 0 0 0 4-4V4M11.5 7.5 16 3l4.5 4.5"/>`),
    dynamite: svg(`<g stroke="${K}" stroke-width="1.5"><rect x="4" y="9" width="5.5" height="13" rx="1.5" fill="#e8352a"/><rect x="14.5" y="9" width="5.5" height="13" rx="1.5" fill="#e8352a"/><rect x="9" y="8" width="6" height="14" rx="1.5" fill="#ff5a48"/><rect x="3" y="13" width="18" height="4" fill="#ffe0a0"/></g><path fill="none" stroke="${K}" stroke-width="1.7" d="M12 8c0-4 3-3 4-6"/><circle cx="16.5" cy="2.5" r="2" fill="#ffd23f"/>`),
    helmet: svg(`<path fill="#ffd23f" stroke="${K}" stroke-width="1.6" stroke-linejoin="round" d="M3 17a9 9 0 0 1 18 0h2v3H1v-3z"/><circle cx="12" cy="12" r="3.2" fill="#fff" stroke="${K}" stroke-width="1.6"/>`),
    core: svg(`<circle cx="12" cy="12" r="9" fill="#ff7a14" stroke="${K}" stroke-width="1.7"/><circle cx="12" cy="12" r="5" fill="#ffd23f"/><circle cx="10.5" cy="10.5" r="2" fill="#fff"/>`),
    gem: svg(`<path fill="#ff2f5a" stroke="${K}" stroke-width="1.6" stroke-linejoin="round" d="M6 4h12l4 6-10 11L2 10z"/><path fill="#ff9db0" d="M7 5.5h4L9 10H4z"/>`),
    mole: svg(`<ellipse cx="12" cy="13" rx="9" ry="8" fill="#8a6a9c" stroke="${K}" stroke-width="1.6"/><circle cx="8.5" cy="11" r="2.3" fill="#fff"/><circle cx="15.5" cy="11" r="2.3" fill="#fff"/><circle cx="9" cy="11" r="1" fill="${K}"/><circle cx="15" cy="11" r="1" fill="${K}"/><ellipse cx="12" cy="15.5" rx="2.5" ry="1.8" fill="#ff9ab0"/>`),
    coin: svg(`<circle cx="12" cy="12" r="9.5" fill="#ffc93a" stroke="#7a4300" stroke-width="2"/><path fill="none" stroke="#7a4300" stroke-width="2.2" stroke-linejoin="round" d="M7.5 16V8.5L12 13l4.5-4.5V16"/>`),
    play: svg('<path fill="currentColor" d="M6 3.5v17a1.2 1.2 0 0 0 1.8 1l14-8.5a1.2 1.2 0 0 0 0-2l-14-8.5A1.2 1.2 0 0 0 6 3.5Z"/>'),
    star: svg('<path fill="#ffd23f" stroke="#7a4300" stroke-width="1.2" d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/>'),
    calendar: svg(`<path fill="#fff1d6" stroke="${K}" stroke-width="1.7" stroke-linejoin="round" d="M3 5h18v16H3z"/><path fill="#ff4326" stroke="${K}" stroke-width="1.7" d="M3 5h18v5H3z"/><path stroke="${K}" stroke-width="2.2" stroke-linecap="round" d="M8 2.5v4M16 2.5v4"/><circle cx="12" cy="15.5" r="2.8" fill="#ff8a1f"/>`),
    shop: svg('<path fill="currentColor" d="M14 2c4 0 7 2 8.5 5.5L18 6l-1.8 1.8L18 9.6 7.6 20a2.6 2.6 0 0 1-3.7-3.7L13.3 7c.3-.9-.2-3.5-3.3-4 1-.7 2.5-1 4-1z"/>'),
    wardrobe: svg('<path fill="currentColor" d="M8 3c1 2.5 7 2.5 8 0l6 3.5-2.5 5L17 10.5V21H7V10.5l-2.5 1L2 6.5z"/>'),
    tasks: svg('<path fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" d="M3 5.5l2 2 3-4M3 12.5l2 2 3-4M3 19.5l2 2 3-4M12 6h9M12 13h9M12 20h9"/>'),
    book: svg('<path fill="currentColor" d="M4 3h13a3 3 0 0 1 3 3v15H6.5A2.5 2.5 0 0 1 4 18.5zM7 6v8h9V6zm0 11.5V19h11v-1.5z"/>'),
    trophy: svg('<path fill="currentColor" d="M7 3h10v3h4v2a5 5 0 0 1-5 5 5 5 0 0 1-3 2.6V18h3v3H8v-3h3v-2.4A5 5 0 0 1 8 13a5 5 0 0 1-5-5V6h4zm-2 5a3 3 0 0 0 2 2.8V8zm14 0h-2v2.8A3 3 0 0 0 19 8z"/>'),
    chest: svg(`<path fill="#b86a2c" stroke="${K}" stroke-width="1.6" d="M3 10a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v10H3z"/><path stroke="${K}" stroke-width="1.6" d="M3 12h18"/><rect x="9.5" y="10" width="5" height="5.5" rx="1" fill="#ffd23f" stroke="${K}" stroke-width="1.5"/>`),
    badger: svg(`<path fill="#fff" stroke="${K}" stroke-width="1.6" d="M12 3c6 0 9 4 9 9s-4 9-9 9-9-4-9-9 3-9 9-9z"/><path fill="${K}" d="M7 4.5 9.5 20H8C5 18 5 9 5 6zM17 4.5 14.5 20H16c3-2 3-11 3-14z"/><circle cx="8" cy="11" r="1.3" fill="#fff"/><circle cx="16" cy="11" r="1.3" fill="#fff"/><ellipse cx="12" cy="17.5" rx="2" ry="1.5" fill="${K}"/>`)
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/meta/progression.js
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
  var levelNow = (save) => levelOf(save.profile.xp).level;
  var homeSize = (save) => Math.min(6, Math.floor((levelNow(save) - 1) / META.homeEvery));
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
  var coinsForRun = (r) => Math.round((r.gems || 0) * META.coins.gem + (r.chests || 0) * META.coins.chest + (r.shafts || 0) * META.coins.shaft);
  var xpForRun = (r) => Math.round(META.xp.run + (r.shafts || 0) * META.xp.shaft + (r.gems || 0) * META.xp.gem);
  var workshopCost = (step) => Math.round(WORKSHOP.cost.base * Math.pow(WORKSHOP.cost.growth, step - 1) / 5) * 5;
  var nextCost = (save, item) => (save.workshop[item] || 0) >= WORKSHOP.max ? null : workshopCost((save.workshop[item] || 0) + 1);
  function buyWorkshop(save, item) {
    const cost = WORKSHOP.items.includes(item) ? nextCost(save, item) : null;
    if (cost == null || save.coins < cost) return false;
    save.coins -= cost;
    save.workshop[item] = (save.workshop[item] || 0) + 1;
    return true;
  }
  var workshopFull = (save) => WORKSHOP.items.every((i) => (save.workshop[i] || 0) >= WORKSHOP.max);
  var TASKS = [
    {
      id: "gems",
      base: 90,
      per: 14,
      coins: 90,
      xp: 80,
      from: 0
    },
    {
      id: "shaft",
      base: 2,
      per: 0.6,
      coins: 100,
      xp: 90,
      from: 0,
      max: true
    },
    {
      id: "cores",
      base: 5,
      per: 0.9,
      coins: 90,
      xp: 80,
      from: 0
    },
    {
      id: "lead",
      base: 3,
      per: 0.12,
      coins: 90,
      xp: 80,
      from: 2,
      max: true
    },
    {
      id: "runs",
      base: 3,
      per: 0,
      coins: 70,
      xp: 70,
      from: 0
    },
    {
      id: "chests",
      base: 5,
      per: 0.8,
      coins: 90,
      xp: 80,
      from: 0
    },
    {
      id: "beetles",
      base: 3,
      per: 0.4,
      coins: 90,
      xp: 80,
      from: 7
    },
    {
      id: "worms",
      base: 1,
      per: 0.12,
      coins: 110,
      xp: 100,
      from: 5
    },
    {
      id: "finds",
      base: 2,
      per: 0.1,
      coins: 90,
      xp: 80,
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
    const best = save.best.shaft, pool = TASKS.filter((m) => best >= m.from), out = [];
    let s = hashStr(today) || 1;
    while (out.length < 3 && pool.length) {
      s = Math.imul(s, 1103515245) + 12345 >>> 0;
      const m = pool.splice((s >>> 8) % pool.length, 1)[0];
      out.push({
        id: m.id,
        target: Math.max(1, Math.round(m.base + m.per * Math.min(best, 25))),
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
    gems: r.gems || 0,
    shaft: r.shafts || 0,
    cores: r.cores || 0,
    lead: Math.floor(r.bestLead || 0),
    runs: 1,
    chests: r.chests || 0,
    beetles: r.beetles || 0,
    worms: r.worms || 0,
    finds: (r.finds || []).length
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
    const gap = s.last ? daysBetween(s.last, today) : 99;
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
  var golds = (s) => Object.values(s.medals).filter((m) => m === 3).length;
  var FIND_COUNT = FINDS.flat().length;
  var findsOwned = (s) => Object.keys(s.finds).length;
  var ACHIEVEMENTS = [
    {
      id: "shaft5",
      test: (s) => s.best.shaft >= 5,
      xp: 80
    },
    {
      id: "shaft10",
      test: (s) => s.best.shaft >= 10,
      xp: 200
    },
    {
      id: "shaft20",
      test: (s) => s.best.shaft >= 20,
      xp: 500
    },
    {
      id: "score50k",
      test: (s) => s.best.score >= 5e4,
      xp: 300
    },
    {
      id: "gems1k",
      test: (s) => s.stats.gems >= 1e3,
      xp: 100
    },
    {
      id: "gems10k",
      test: (s) => s.stats.gems >= 1e4,
      xp: 300
    },
    {
      id: "gems50k",
      test: (s) => s.stats.gems >= 5e4,
      xp: 800
    },
    {
      id: "plug1",
      test: (s) => s.stats.plugs >= 1,
      xp: 100
    },
    {
      id: "plugs20",
      test: (s) => s.stats.plugs >= 20,
      xp: 300
    },
    {
      id: "worm1",
      test: (s) => s.stats.worms >= 1,
      xp: 100
    },
    {
      id: "worms50",
      test: (s) => s.stats.worms >= 50,
      xp: 400
    },
    {
      id: "lead8",
      test: (s) => s.stats.bestLead >= 8,
      xp: 150
    },
    {
      id: "beetles100",
      test: (s) => s.stats.beetles >= 100,
      xp: 200
    },
    {
      id: "finds5",
      test: (s) => findsOwned(s) >= 5,
      xp: 150
    },
    {
      id: "findsAll",
      test: (s) => findsOwned(s) >= FIND_COUNT,
      xp: 700
    },
    {
      id: "gold1",
      test: (s) => golds(s) >= 1,
      xp: 150
    },
    {
      id: "gold5",
      test: (s) => golds(s) >= WORLDS.length,
      xp: 600
    },
    {
      id: "shop1",
      test: (s) => Object.values(s.workshop).some((v) => v >= WORKSHOP.max),
      xp: 200
    },
    {
      id: "shopAll",
      test: (s) => workshopFull(s),
      xp: 700
    },
    {
      id: "streak7",
      test: (s) => s.streak.best >= 7,
      xp: 200
    }
  ];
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
    const coins = META.chest.coins + META.chest.perShaft * save.best.shaft;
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
    const homeBefore = homeSize(save), levelBefore = levelOf(save.profile.xp);
    let coins = coinsForRun(r), xp = xpForRun(r);
    const finds = [];
    for (const id of r.finds || []) {
      if (save.finds[id]) {
        save.finds[id]++;
        coins += META.findCoins;
      } else {
        save.finds[id] = 1;
        coins += META.findNew;
        finds.push(id);
      }
    }
    save.coins += coins;
    const medals = [];
    (r.worlds || []).forEach((m, k) => {
      if (m && (r.shafts || 0) >= (k + 1) * SHAFTS_PER_WORLD && m > (save.medals[k] || 0)) {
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
    const missions = advanceMissions(save, runCounts(r));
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
      levelAfter: levelOf(save.profile.xp),
      homeGrew: homeSize(save) > homeBefore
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/ui/meta-screens.js
  var pct = (k) => Math.max(0, Math.min(100, k * 100)).toFixed(1) + "%";
  var bar = (k) => `<span class="xpbar"><i style="width:${pct(k)}"></i></span>`;
  var stripes = ([dir, ...cols]) => `linear-gradient(${dir === "h" ? "to bottom" : "to right"},${cols.map((c, i) => `${c} ${i * 100 / cols.length}%, ${c} ${(i + 1) * 100 / cols.length}%`).join(",")})`;
  var itemName = (id) => {
    const it = BY_ID[id];
    return !it ? id : it.nation ? t("nation." + it.key) : t("item." + id);
  };
  var coinChip = (n) => `<span class="coins plate">${ICONS.coin}<b>${formatNumber(n)}</b></span>`;
  var findCanvas = (id, known) => `<canvas class="find" width="96" height="96" data-find="${id}" data-known="${known ? 1 : 0}"></canvas>`;
  function paintFinds(el) {
    for (const cv of el.querySelectorAll("canvas.find")) {
      const c = cv.getContext("2d");
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, 96, 96);
      drawFind(c, cv.dataset.find, 48, 48, 38);
      if (cv.dataset.known !== "1") {
        c.globalCompositeOperation = "source-in";
        c.fillStyle = "#2a1614";
        c.fillRect(0, 0, 96, 96);
        c.globalCompositeOperation = "source-over";
      }
    }
  }
  function tile(it) {
    if (it.slot === "trail") {
      const c = TRAILS[it.key];
      return `<i class="sw trail" style="background:${c ? `linear-gradient(90deg,${c.join(",")})` : "#7d4527"}"></i>`;
    }
    if (it.slot === "scarf") return `<i class="sw" style="background:${it.key ? stripes(NATIONS[it.key]) : "transparent"}"></i>`;
    return `<canvas class="who" data-slot="${it.slot}" data-key="${it.key}"></canvas>`;
  }
  var taskRow = (m) => `<div class="task ${m.done ? "done" : ""}"><div><span>${t("task." + m.id, {
    n: formatNumber(m.target)
  })}</span>${bar(m.progress / m.target)}</div><b>${m.done ? "\u2713" : `${formatNumber(m.progress)}/${formatNumber(m.target)}`}</b><small>${ICONS.coin}${m.coins}</small></div>`;
  function addMetaScreens(screens, { show, on, save, cb, app }) {
    const back = (el, f = () => cb.onMenu()) => on(el, ".back", f);
    const backBtn = () => `<button class="btn back primary-action">${t("set.back")}</button>`;
    screens.shop = (bought = "") => {
      const s = save();
      const el = show("shop meta", `<div class="board wide">
      <h2>${t("menu.shop")}</h2>${coinChip(s.coins)}
      <div class="list">${WORKSHOP.items.map((id) => {
        const lv = s.workshop[id] || 0, cost = nextCost(s, id), now = Math.round(lv * WORKSHOP.step[id] * 1e3) / 10;
        return `<div class="shop-item ${bought === id ? "bought" : ""}"><div class="shop-text"><b>${t("shop." + id)}</b><small>${t(`shop.${id}.t`)} <em>+${formatNumber(now)}${now % 1 ? t("dec") + String(Math.round(now * 10) % 10) : ""} %</em></small>
          <div class="pips">${Array.from({
          length: WORKSHOP.max
        }, (_, i) => `<i class="${i < lv ? "on" : ""}"></i>`).join("")}</div></div>
          ${cost == null ? `<span class="shop-max">${t("shop.max")}</span>` : `<button class="btn buy" data-id="${id}" ${s.coins < cost ? "disabled" : ""}>${ICONS.coin}<span>${formatNumber(cost)}</span></button>`}</div>`;
      }).join("")}</div>
      <p class="note">${t("shop.note")}</p>${backBtn()}</div>`);
      on(el, ".buy", (b) => {
        if (cb.onBuy(b.dataset.id)) screens.shop(b.dataset.id);
      });
      back(el);
    };
    screens.wardrobe = (slot = "hat") => {
      const s = save(), items = ITEMS.filter((i) => i.slot === slot);
      const el = show("wardrobe meta", `<div class="board wide">
      <h2>${t("menu.wardrobe")}</h2>
      <canvas class="mirror"></canvas>
      <div class="tabs">${SLOTS.map((x) => `<button class="tab ${x === slot ? "on" : ""}" data-slot="${x}">${t("slot." + x)}</button>`).join("")}</div>
      <div class="items">${items.map((it) => {
        const own = s.cosmetics.owned.includes(it.id), lv = levelOfUnlock(it.id);
        return `<button class="item r-${it.rarity} ${own ? "" : "locked"} ${s.cosmetics.equipped[slot] === it.id ? "on" : ""}" data-id="${it.id}">${tile(it)}<b>${itemName(it.id)}</b><small>${own ? t("rarity." + it.rarity) : lv ? t("locked.level", {
          n: lv
        }) : t("locked.chest")}</small></button>`;
      }).join("")}</div>
      <p class="note">${t("wardrobe.note")}</p>${backBtn()}</div>`);
      let look = lookOf(s.cosmetics), t0 = performance.now(), tryId = null;
      const mirror = el.querySelector(".mirror");
      const draw = () => cb.portrait(mirror, look, (performance.now() - t0) / 1e3);
      const loop = () => {
        if (!mirror.isConnected) return;
        draw();
        requestAnimationFrame(loop);
      };
      draw();
      requestAnimationFrame(loop);
      el.querySelectorAll(".who").forEach((cv) => cb.portrait(cv, {
        ...lookOf(s.cosmetics),
        scarf: null,
        trail: "dirt",
        [cv.dataset.slot]: cv.dataset.key
      }, 1));
      on(el, ".tab", (b) => screens.wardrobe(b.dataset.slot));
      on(el, ".item", (b) => {
        const it = BY_ID[b.dataset.id];
        if (!b.classList.contains("locked")) {
          cb.onEquip(it.id);
          el.querySelectorAll(".item").forEach((x) => x.classList.toggle("on", x === b));
          look = lookOf(save().cosmetics);
          tryId = null;
        } else {
          tryId = tryId === it.id ? null : it.id;
          look = {
            ...lookOf(save().cosmetics),
            ...tryId ? {
              [it.slot]: it.key
            } : {}
          };
        }
        el.querySelectorAll(".item").forEach((x) => x.classList.toggle("try", x.dataset.id === tryId));
        draw();
      });
      back(el);
    };
    screens.tasks = () => {
      cb.ensureMissions();
      const s = save(), day = s.streak.count ? (s.streak.count - 1) % 7 + 1 : 0;
      const el = show("tasks meta", `<div class="board wide">
      <h2>${t("menu.tasks")}</h2>
      <div class="list">${s.missions.list.map(taskRow).join("")}</div>
      <p class="note">${t("tasks.new")}</p>
      <h3>${t("streak.title")}</h3>
      <div class="streak">${META.streakCoins.map((c, i) => `<div class="${i < day ? "on" : ""} ${i === 6 ? "big" : ""}"><small>${t("streak.day", {
        d: i + 1
      })}</small>${i === 6 ? ICONS.chest : ICONS.coin}<b>${c}</b></div>`).join("")}</div>
      ${s.chest.pending ? `<button class="btn chest-btn">${ICONS.chest}<span>${t("chest.open")}</span></button>` : `<p class="note">${t("chest.next", {
        n: chestIn(s)
      })}</p>`}
      ${backBtn()}</div>`);
      on(el, ".chest-btn", () => cb.onOpenChest(() => screens.tasks()));
      back(el);
    };
    screens.collection = (tab = "finds") => {
      const s = save();
      const body = tab === "finds" ? `<p class="note">${t("finds.count", {
        n: findsOwned(s),
        m: FIND_COUNT
      })}</p><div class="shelves">${FINDS.map((ids, w) => `<div class="shelf"><h3>${t("world." + w)}</h3><div>${ids.map((id) => `<div class="fitem ${s.finds[id] ? "got" : ""}">${findCanvas(id, !!s.finds[id])}<b>${s.finds[id] ? t("find." + id) : "???"}</b>${s.finds[id] > 1 ? `<em>\xD7${s.finds[id]}</em>` : ""}</div>`).join("")}</div></div>`).join("")}</div>` : tab === "medals" ? `<div class="medals">${WORLDS.map((_, k) => {
        const m = s.medals[k] || 0;
        return `<div class="medal ${m ? "" : "none"}" style="--m:${MEDAL[m]}"><i>${ICONS.gem}</i><b>${t("world." + k)}</b><small>${t("medal." + m)}</small></div>`;
      }).join("")}</div><p class="note">${t("medal.note")}</p>` : `<div class="list ach">${ACHIEVEMENTS.map((a) => `<div class="${s.achievements[a.id] ? "got" : ""}">${ICONS.star}<span>${t("ach." + a.id)}</span><small>${s.achievements[a.id] ? "\u2713" : a.xp + " XP"}</small></div>`).join("")}</div>`;
      const el = show("collection meta", `<div class="board wide">
      <h2>${t("menu.collection")}</h2>
      <div class="tabs">${[
        "finds",
        "medals",
        "ach"
      ].map((x) => `<button class="tab ${x === tab ? "on" : ""}" data-tab="${x}">${t("tab." + x)}</button>`).join("")}</div>
      ${body}${backBtn()}</div>`);
      paintFinds(el);
      on(el, ".tab", (b) => screens.collection(b.dataset.tab));
      back(el);
    };
    screens.metaTop = (s) => {
      const l = levelOf(s.profile.xp);
      return `<div class="meta-top"><span class="lvl plate"><b>${t("lvl", {
        n: l.level
      })}</b>${bar(l.into / l.need)}</span>${coinChip(s.coins)}</div>`;
    };
    screens.metaMenu = (news) => `<div class="menu-row">${[
      [
        "shop",
        "shop"
      ],
      [
        "wardrobe",
        "wardrobe"
      ],
      [
        "tasks",
        "tasks"
      ],
      [
        "collection",
        "book"
      ]
    ].map(([k, ic]) => `<button class="mbtn plate" data-go="${k}">${ICONS[ic]}<span>${t("menu." + k)}</span>${news[k] ? '<i class="dot"></i>' : ""}</button>`).join("")}</div>`;
    screens.rewards = (r, goal) => {
      const s = save(), b = r.levelBefore;
      const news = [
        ...r.streak ? [
          `<div class="news"><i>${ICONS.coin}</i><span><small>${t("streak.title")} +${r.streak.coins}</small><b>${t("streak.day", {
            d: r.streak.day
          })}</b></span></div>`
        ] : [],
        ...r.finds.map((id) => `<div class="news">${findCanvas(id, true)}<span><small>${t("news.find")}</small><b>${t("find." + id)}</b></span></div>`),
        ...r.unlocked.map((id) => `<div class="news r-${BY_ID[id].rarity}">${tile(BY_ID[id])}<span><small>${t("news.item")}</small><b>${itemName(id)}</b></span></div>`),
        ...r.medals.map((m) => `<div class="news" style="--m:${MEDAL[m.medal]}"><i class="mdl">${ICONS.gem}</i><span><small>${t("world." + m.world)}</small><b>${t("medal." + m.medal)}</b></span></div>`),
        ...r.missions.map((m) => `<div class="news"><i>${ICONS.tasks}</i><span><small>${t("news.task")} +${m.coins}</small><b>${t("task." + m.id, {
          n: formatNumber(m.target)
        })}</b></span></div>`),
        ...r.achievements.map((a) => `<div class="news"><i>${ICONS.star}</i><span><small>${t("news.ach")}</small><b>${t("ach." + a.id)}</b></span></div>`),
        ...r.homeGrew ? [
          `<div class="news"><i>${ICONS.mole}</i><span><small>${t("news.home")}</small><b>${t("home.size." + homeSize(s))}</b></span></div>`
        ] : []
      ];
      return `<div class="rewards">
      <div class="gain">${ICONS.coin}<b class="ccount">+${formatNumber(r.coins)}</b><span class="lvlrow"><b class="lv">${t("lvl", {
        n: b.level
      })}</b>${bar(b.into / b.need)}<small>+${formatNumber(r.xp)} XP</small></span></div>
      ${news.length ? `<div class="news-row">${news.slice(0, 6).join("")}</div>` : ""}
      ${goal ? `<div class="goal">${ICONS.star}<span>${goal[1].id ? t("goal.task", {
        what: t("task." + goal[1].id, {
          n: formatNumber(s.missions.list.find((m) => m.id === goal[1].id).target)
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
      el.querySelectorAll(".who").forEach((cv) => cb.portrait(cv, {
        ...lookOf(save().cosmetics),
        scarf: null,
        trail: "dirt",
        [cv.dataset.slot]: cv.dataset.key
      }, 1));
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
      el.querySelectorAll(".who").forEach((cv) => cb.portrait(cv, {
        ...lookOf(save().cosmetics),
        scarf: null,
        trail: "dirt",
        [cv.dataset.slot]: cv.dataset.key
      }, 1));
      el.querySelector(".ok").addEventListener("click", () => {
        cb.onClick?.();
        el.remove();
        after?.();
      });
    };
    return screens;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/ui/screens.js
  var LOGO = '<div class="logo"><span>MAG</span><span>MOLE</span></div>';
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
    const on = (el, sel, fn) => el.querySelectorAll(sel).forEach((b) => b.addEventListener("click", (e) => fn(e.currentTarget)));
    const duel = (r) => {
      const d = r.duel;
      if (!d?.rival) return "";
      const name = r.daily ? t("rival.name") : `${t("rival.name")}, ${t("rival." + d.rival.id)}`;
      return `<div class="duel ${d.beaten ? "won" : ""}">${ICONS.badger}<span>${d.beaten ? `${t("rival.won", {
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
      },
      primary() {
        return host.querySelector(".primary-action");
      },
      title(info) {
        const el = show("title", `
        ${LOGO}
        <div class="title-best">${info.best > 0 ? t("title.best", {
          n: formatNumber(info.best),
          s: info.shaft
        }) : t("title.first")}</div>
        <div class="title-low">
          ${screens.metaMenu(info.news)}
          <button class="btn play primary-action">${t("title.play")}</button>
          <button class="btn small daily-btn">${ICONS.calendar}<span>${t("daily.title")}</span>${info.daily.best ? `<em>${formatNumber(info.daily.best)}${info.daily.beat ? " \u2713" : ""}</em>` : ""}</button>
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
        const s = cb.getSettings();
        const toggle = (key, label) => `<div class="set-row"><span>${t(label)}</span><button class="toggle ${s[key] ? "on" : ""}" data-key="${key}">${t(s[key] ? "on" : "off")}</button></div>`;
        const choice = (key, label, values, lab, note = "") => `<div class="set-row"><span>${t(label)}${note}</span><div class="choices">${values.map((v) => `<button class="choice ${s[key] === v ? "on" : ""}" data-key="${key}" data-value="${v}">${lab(v)}</button>`).join("")}</div></div>`;
        const el = show("settings", `<div class="board wide">
        <h2>${t("set.title")}</h2>
        <div class="settings-list">
          ${choice("controls", "set.controls", CONTROL_MODES, (v) => t("set.c." + v), `<small class="cnote">${t("set.c.note." + s.controls)}</small>`)}
          <div class="set-row"><span>${t("set.music")}</span><input type="range" min="0" max="1" step="0.05" value="${s.music}" data-key="music" aria-label="${t("set.music")}"></div>
          <div class="set-row"><span>${t("set.sfx")}</span><input type="range" min="0" max="1" step="0.05" value="${s.sfx}" data-key="sfx" aria-label="${t("set.sfx")}"></div>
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
      // the lava got him: watch an ad for a second chance, or let the bar run out
      offer(secs) {
        const el = show("offer", `<div class="board"><h2>${t("offer.title")}</h2><canvas class="mirror"></canvas><p class="note">${t("offer.text")}</p>
        <button class="btn ad-btn accept">${ICONS.play}<span>${t("offer.yes")}</span></button><div class="offer-bar"><i style="animation-duration:${secs}s"></i></div>
        <button class="btn small decline">${t("offer.no")}</button></div>`);
        cb.portrait(el.querySelector(".mirror"), null, 1, "fear");
        on(el, ".accept", (b) => {
          b.disabled = true;
          el.querySelector(".decline").disabled = true;
          cb.onOffer(true);
        });
        on(el, ".decline", () => cb.onOffer(false));
      },
      // r: { reason, score, shafts, gems, bestLead, time, best, newBest, tip }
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
            <div class="stat"><b>${r.shafts}</b><small>${t("over.shaft")}</small></div>
            <div class="stat"><b>${r.gems}</b><small>${t("over.gems")}</small></div>
            <div class="stat"><b>${r.bestLead.toFixed(1)} s</b><small>${t("over.lead")}</small></div>
            <div class="stat"><b>${time}</b><small>${t("over.time")}</small></div>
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
      },
      message(text) {
        show("message", `<div class="board">${text}</div>`);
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/ui/notices.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/ui/hud.js
  function createHud(app, cb) {
    const mk = (cls, html = "") => {
      const e = document.createElement("div");
      e.className = cls;
      e.innerHTML = html;
      app.appendChild(e);
      return e;
    };
    const el = mk("hud", `
    <div class="topbar">
      <button class="pause-btn plate" aria-label="${t("pause")}"><i></i><i></i></button>
      <div class="shaft plate"><b></b></div>
      <div class="points"><b>0</b><small></small></div>
      <div class="hel" aria-label="${t("hud.helmet")}">${ICONS.helmet}</div>
      <button class="dyn plate" aria-label="${t("hud.dyn")}"><span>${ICONS.dynamite}</span><b>1</b></button>
    </div>
    <div class="gaugebar"><span class="ico"></span><div class="bar"><i></i></div><div class="way"><span>${ICONS.way}</span><b></b></div></div>
    <div class="depth"><div class="dtrack"><i class="dlava"></i></div><span class="dcore">${ICONS.core}</span><span class="dme">${ICONS.mole}</span></div>
    <div class="mark" hidden><span></span><b></b></div>`);
    el.hidden = true;
    const banner = mk("banner"), card = mk("newcard"), tally = mk("tally"), toast = mk("toast");
    const hand = mk("tut-hand", `<div class="hand-ico">${ICONS.hand}</div><span></span>`), hint = mk("tut-hint");
    const stick = mk("stick", "<i></i>");
    const zones = mk("zones", `<div class="z zs"><span>${ICONS.hand}</span></div><div class="z zd"><span>${ICONS.dynamite}</span></div>`);
    hand.hidden = true;
    stick.hidden = true;
    zones.hidden = true;
    card.hidden = true;
    tally.hidden = true;
    const $ = (s) => el.querySelector(s), E = {
      points: $(".points b"),
      carry: $(".points small"),
      shaft: $(".shaft b"),
      hel: $(".hel"),
      dyn: $(".dyn"),
      dynN: $(".dyn b"),
      ico: $(".gaugebar .ico"),
      bar: $(".gaugebar .bar i"),
      gb: $(".gaugebar"),
      way: $(".way"),
      wayB: $(".way b"),
      me: $(".dme"),
      core: $(".dcore"),
      lava: $(".dlava"),
      mark: $(".mark")
    };
    for (const b of el.querySelectorAll("button")) b.addEventListener("pointerdown", (e) => e.stopPropagation());
    $(".pause-btn").addEventListener("click", () => cb.onPause());
    $(".dyn").addEventListener("click", () => cb.onDynamite());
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
    const paint = {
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
        card.querySelector("span").appendChild(i.icon);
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
      },
      zones(i) {
        zones.className = "zones " + i.mode;
        zones.hidden = false;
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
      },
      zones() {
        zones.hidden = true;
      }
    };
    const lane = createNotices({
      show: (i) => paint[i.kind](i),
      hide: (i) => wipe[i.kind]()
    });
    const AT_TALLY = [
      "banner"
    ];
    return {
      el,
      lane,
      show(v) {
        el.hidden = !v;
        if (!v) {
          lane.clear();
          card.hidden = true;
          hand.hidden = true;
          tally.hidden = true;
          stick.hidden = true;
          clearTimeout(tt);
          toast.classList.remove("show");
        }
      },
      reset() {
        shown = {};
        scoreShown = 0;
        tally.hidden = true;
        lane.clear();
        clearTimeout(tt);
        toast.classList.remove("show");
      },
      set(run, dt) {
        lane.update(dt, tally.hidden ? null : AT_TALLY);
        const flee = run.phase === "flee" || run.phase === "grab" || run.phase === "over" && run.lavaOn;
        set("n", run.n, (n) => {
          E.shaft.textContent = t("hud.shaft", {
            n
          });
        });
        const goal = run.score;
        scoreShown = scoreShown >= goal ? goal : Math.min(goal, scoreShown + Math.max(1, (goal - scoreShown) * Math.min(1, dt * 7)));
        set("score", Math.round(scoreShown), (v) => {
          E.points.textContent = formatNumber(v);
        });
        set("carry", run.carry, (v) => {
          E.carry.textContent = v ? "+" + formatNumber(v) : "";
          if (v) pop(E.carry);
        });
        set("hel", run.helmet, (v) => {
          E.hel.classList.toggle("gone", !v);
          if (el.offsetParent) pop(E.hel);
        });
        set("dyn", run.dynamite, (v) => {
          E.dynN.textContent = v;
          E.dyn.classList.toggle("none", !v);
          pop(E.dyn);
        });
        set("mode", flee, (v) => {
          E.ico.innerHTML = v ? ICONS.lava : ICONS.lamp;
          E.gb.classList.toggle("flee", v);
          E.gb.classList.remove("low");
        });
        const m = run.mole, H = run.shaft.depth;
        const w0 = run.worm && run.worm.state !== "wait" ? run.worm : null;
        const dist = !run.lavaOn ? 12 : w0 ? Math.max(0, Math.hypot(w0.x - m.x, w0.y - m.y) - 1.2) : Math.max(0, run.lavaY - m.y);
        const k = flee ? Math.min(1, dist / 12) : run.lamp;
        set("bar", Math.round(k * 200), (v) => {
          E.bar.style.transform = `scaleX(${v / 200})`;
        });
        set("low", k < (flee ? 0.25 : 0.28), (v) => E.gb.classList.toggle("low", v));
        const s = run.safety(), w = run.phase !== "dig" || m.y < 3 ? "" : s > 1.32 ? "good" : s > 1.08 ? "mid" : "bad";
        set("way", w, (v) => {
          E.way.className = "way " + v;
          E.wayB.textContent = v ? `${t("hud.way")}: ${t("hud.way." + v)}` : "";
        });
        const p = (y) => Math.max(0, Math.min(100, y / H * 100));
        set("me", Math.round(p(m.y) * 3), (v) => {
          E.me.style.top = v / 3 + "%";
        });
        set("core", !run.hasCore, (v) => {
          E.core.hidden = !v;
        });
        set("dl", run.lavaOn ? Math.round(p(w0 ? w0.y : run.lavaY) * 3) : 300, (v) => {
          E.lava.style.transform = `scaleY(${1 - v / 300})`;
        });
      },
      // the next mark to beat: { icon, color, text } or null
      mark(m) {
        E.mark.hidden = !m;
        if (m) {
          E.mark.style.setProperty("--c", m.color);
          E.mark.querySelector("span").innerHTML = m.icon;
          E.mark.querySelector("b").textContent = m.text;
        }
      },
      markDone() {
        E.mark.classList.remove("done");
        void E.mark.offsetWidth;
        E.mark.classList.add("done");
      },
      // big words: at once, or with `wait` when it is their turn
      banner(text, look = "", sub = "", wait = 0) {
        const item = {
          kind: "banner",
          text,
          look,
          sub,
          time: 1.5,
          wait
        };
        if (wait) lane.push(item);
        else lane.urgent(item);
      },
      // a sign that introduces something new
      card(icon, title, text) {
        lane.push({
          kind: "card",
          icon,
          title,
          text,
          time: 4.3
        });
      },
      // rows: [label, number]
      tally(title, rows, note, bad) {
        for (const k of [
          "card",
          "hint",
          "toast",
          "zones"
        ]) lane.drop(k);
        tally.className = "tally" + (bad ? " bad" : "");
        tally.innerHTML = `<h3></h3>${rows.map((r, i) => `<div style="animation-delay:${0.18 + i * 0.16}s"><span>${r[0]}</span><b>+${formatNumber(r[1])}</b></div>`).join("")}${note ? `<em>${note}</em>` : ""}`;
        tally.querySelector("h3").textContent = title;
        tally.hidden = false;
      },
      tallyOff() {
        tally.hidden = true;
      },
      hand(kind, x, y, word) {
        if (!kind) {
          hand.hidden = true;
          return;
        }
        hand.hidden = false;
        hand.className = `tut-hand ${kind}`;
        hand.style.left = `${x}px`;
        hand.style.top = `${y}px`;
        hand.lastChild.textContent = word || "";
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
      },
      stick(s) {
        stick.hidden = !s;
        if (!s) return;
        stick.style.left = s.x0 + "px";
        stick.style.top = s.y0 + "px";
        stick.firstChild.style.transform = `translate(${s.x - s.x0}px, ${s.y - s.y0}px)`;
      },
      // left/right mode: show both halves for a moment at the start
      zones(mode, touch) {
        if (mode !== "anywhere" && touch) lane.push({
          kind: "zones",
          mode,
          time: 3.2
        });
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/core/shaft.js
  var PLAIN = [
    10,
    10,
    10,
    0,
    10,
    10
  ];
  var X0 = GRID.wall + 0.6;
  var X1 = GRID.w - GRID.wall - 0.6;
  function buildShaft(seed, n) {
    for (let k = 0; k < 20; k++) {
      const s = tryShaft(seed, n, k);
      if (s) return s;
    }
    return tryShaft(seed, 1, 99, true);
  }
  function tryShaft(seed, n, attempt, simple = false) {
    const L = createRng(hashSeed(seed, "layout", n, attempt));
    const T = createRng(hashSeed(seed, "loot", n, attempt));
    const Z = createRng(hashSeed(seed, "hazard", n, attempt));
    const depth = depthOf(n), H = depth + 1.6;
    const g = createGrid(H);
    const { w, h, mat } = g;
    const boss = isBoss(n);
    const late = 1 - Math.exp(-(n - 1) / 9);
    for (let iy = 0; iy < h; iy++) for (let ix = 0; ix < w; ix++) {
      const wob = GRID.wall + (Math.sin(iy * 0.31 + seed % 7) + Math.sin(iy * 0.13 + 2)) * 0.22;
      if (iy > 5 && (cx(ix) < wob || cx(ix) > GRID.w - wob)) mat[iy * w + ix] = M.rock;
      else if (iy <= 5 && (ix < 2 || ix >= w - 2)) mat[iy * w + ix] = M.rock;
      if (iy >= h - 2) mat[iy * w + ix] = M.rock;
    }
    const start = {
      x: GRID.w / 2,
      y: -0.75
    };
    const core = {
      x: n === 1 ? GRID.w / 2 + (L.chance(0.5) ? 3 : -3) : L.range(X0 + 2.4, X1 - 2.4),
      y: depth - 1.5
    };
    const ledges = [];
    if (!simple) {
      let y = n === 1 ? 10 : L.range(7, 9);
      let side = L.chance(0.5) ? 1 : -1;
      while (y < depth - 5.5) {
        const share = Math.min(0.68, L.range(0.34, 0.5) + 0.2 * late);
        const kind = n > 2 && L.chance(0.35) ? "mid" : "side";
        const len = share * GRID.w;
        const a = kind === "mid" ? (GRID.w - len) / 2 + L.range(-1.4, 1.4) : side > 0 ? GRID.w - GRID.wall - len : GRID.wall;
        const b = a + len;
        const th = L.range(0.55, 0.85), ph = L.range(0, 6), amp = L.range(0.15, 0.5);
        if (kind !== "mid" || a - GRID.wall >= SHAFT.gap && GRID.w - GRID.wall - b >= SHAFT.gap) {
          for (let iy = 0; iy < h - 2; iy++) for (let ix = 0; ix < w; ix++) {
            const px = cx(ix), py = cx(iy);
            if (px < a || px > b) continue;
            const edge = Math.min(1, Math.min(kind === "side" && side < 0 ? 9 : px - a, kind === "side" && side > 0 ? 9 : b - px) / 0.8 + 0.35);
            if (Math.abs(py - y - Math.sin(px * 0.7 + ph) * amp) < th * edge) mat[iy * w + ix] = M.rock;
          }
          ledges.push({
            y,
            a,
            b,
            kind
          });
          side = -side;
        }
        y += SHAFT.ledgeEvery * L.range(0.85, 1.25);
      }
    }
    const stones = Math.round((n === 1 ? 3 : 4 + 10 * late) * depth / 26);
    for (let i = 0; i < stones; i++) {
      const y = depth * Math.pow(L.range(0.05, 1), 0.7), x = L.range(X0, X1), r = L.range(0.8, 1.5 + 0.7 * late);
      const sq = L.range(0.7, 1.4);
      eachInCircle(g, x, y, r * 1.4, (c, ix, iy) => {
        if (mat[c] !== M.soil) return;
        if (Math.hypot((cx(ix) - x) / sq, (cx(iy) - y) * sq) < r) mat[c] = M.stone;
      });
    }
    eachInCircle(g, core.x, core.y, 1.75, (c) => {
      if ((c / w | 0) < h - 2) mat[c] = M.open;
    });
    const up = field(g, topRow(g), PLAIN);
    const c0 = snap(g, up, core.x, core.y);
    if (c0 < 0 || up[c0] >= FAR) return null;
    const way = descend(g, up, c0, 2e3).map((i) => ({
      x: cx(i % w),
      y: cx(i / w | 0)
    }));
    const length = up[c0] / FIELD_UNIT;
    const free = (x, y, r) => {
      let ok = x > X0 && x < X1 && y > 2 && y < depth - 1;
      if (ok) eachInCircle(g, x, y, r, (c) => {
        if (mat[c] === M.rock || mat[c] === M.open) ok = false;
      });
      return ok;
    };
    const items = [], used = [];
    const clear = (x, y, r) => used.every((u) => Math.hypot(u.x - x, u.y - y) > u.r + r);
    const put = (kind, x, y, extra) => {
      items.push({
        kind,
        x,
        y,
        taken: false,
        ...extra
      });
    };
    const reach = (x, y) => {
      const i = snap(g, up, x, y);
      return i >= 0 && up[i] < FAR;
    };
    const find = (rng, r, fn, tries = 40) => {
      for (let i = 0; i < tries; i++) {
        const p = fn();
        if (free(p.x, p.y, r) && clear(p.x, p.y, r) && reach(p.x, p.y)) return p;
      }
      return null;
    };
    used.push({
      x: core.x,
      y: core.y,
      r: 2.2
    });
    const anywhere = (rng) => () => ({
      x: rng.range(X0 + 0.5, X1 - 0.5),
      y: rng.range(3, depth - 2)
    });
    const nearWay = (rng, lo, hi) => () => {
      const p = way[rng.int(3, way.length - 4)];
      const d = rng.range(lo, hi) * (rng.chance(0.5) ? 1 : -1);
      return {
        x: p.x + d,
        y: p.y + rng.range(-1, 1)
      };
    };
    const boulders = [], gas = [], veins = [], crawlers = [];
    if (n >= FROM.boulder) {
      const count = Math.round((boss ? 5 : 2.4) + 4 * late);
      for (let i = 0; i < count; i++) {
        const p = find(Z, BOULDER.r + 0.35, i % 2 ? anywhere(Z) : nearWay(Z, 0, 1.6));
        if (!p) continue;
        boulders.push({
          x: p.x,
          y: p.y
        });
        used.push({
          ...p,
          r: BOULDER.r + 0.4
        });
      }
    }
    if (n >= FROM.gas) {
      const count = n === FROM.gas ? 3 : Math.round(1.4 + 4 * late);
      for (let i = 0; i < count; i++) {
        const p = find(Z, GAS.r + 0.2, i % 2 ? anywhere(Z) : nearWay(Z, 0.6, 2.6));
        if (!p) continue;
        gas.push({
          x: p.x,
          y: p.y
        });
        used.push({
          ...p,
          r: GAS.r + 0.3
        });
      }
    }
    if (n >= FROM.vein && !boss) {
      const count = Math.round(1.5 + 4 * late);
      for (let i = 0; i < count; i++) {
        const p = find(Z, 1.6, anywhere(Z));
        if (!p || Math.abs(p.x - start.x) + p.y < 6 || gas.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < GAS.blast + 1.9)) continue;
        if (ledges.some((l) => p.y - l.y - 0.6 < 3.8 && l.y + 0.6 - p.y < LAVA2.spill && !(p.x > l.a + 1.5 && p.x < l.b - 1.5))) continue;
        const cells = [];
        eachInCircle(g, p.x, p.y, Z.range(0.7, 0.95), (c) => cells.push(c));
        const spill = [
          ...cells
        ], col = new Set(cells.map((c) => c % w));
        for (const ix of col) for (let iy = Math.floor(p.y * C); iy < Math.min(h, (p.y + LAVA2.spill) * C) && mat[iy * w + ix] !== M.rock; iy++) spill.push(iy * w + ix);
        const was = spill.map((c) => g.lava[c]);
        spill.forEach((c) => {
          g.lava[c] = 2;
        });
        const test = field(g, topRow(g), PLAIN), k0 = snap(g, test, core.x, core.y);
        for (let q = spill.length - 1; q >= 0; q--) g.lava[spill[q]] = was[q];
        if (k0 < 0 || test[k0] > up[c0] * 1.25) continue;
        for (const c of cells) g.lava[c] = 2;
        eachInCircle(g, p.x, p.y, 1.45, (c) => {
          if (mat[c] === M.soil && !cells.includes(c)) mat[c] = M.stone;
        });
        veins.push({
          x: p.x,
          y: p.y,
          cells
        });
        used.push({
          ...p,
          r: 2
        });
      }
    }
    if (n >= FROM.crawler) {
      const count = Math.min(CRAWLER.max, 1 + Math.floor((n - FROM.crawler) / 5));
      for (let i = 0; i < count; i++) crawlers.push({
        y: Z.range(0.3, 0.85) * depth,
        dir: Z.chance(0.5) ? 1 : -1
      });
    }
    const sand = [];
    if (n >= FROM.sand) {
      const count = 2 + Math.floor((n - FROM.sand) / 4);
      for (let i = 0; i < count; i++) {
        const p = nearWay(Z, 0, 1.2)(), r = Z.range(1.3, 2);
        eachInCircle(g, p.x, p.y, r, (c, ix, iy) => {
          if (mat[c] === M.soil && iy > 5) mat[c] = M.sand;
        });
        sand.push({
          x: p.x,
          y: p.y,
          r
        });
      }
    }
    const gemFor = (y) => {
      const q = Math.min(0.98, y / depth + T.range(-0.12, 0.16) + 0.1 * late);
      let kind = "copper";
      for (const k of Object.keys(GEMS)) if (q >= GEMS[k].from) kind = k;
      return kind;
    };
    const strings = Math.round(6 + depth / 9 + 2.5 * late);
    for (let i = 0; i < strings; i++) {
      const p = i === 0 ? {
        x: start.x,
        y: 3.2
      } : i < 4 ? nearWay(T, 0, 1.6)() : anywhere(T)();
      let a = i === 0 ? Math.PI / 2 : T.range(0, Math.PI), bend = i === 0 ? 0 : T.range(-0.45, 0.45);
      const kind = gemFor(p.y);
      const len = T.int(4, 6);
      let x = p.x, y = p.y, placed = 0;
      for (let k = 0; k < len; k++) {
        if (free(x, y, 0.45) && clear(x, y, 0.35) && reach(x, y)) {
          put("gem", x, y, {
            gem: kind
          });
          used.push({
            x,
            y,
            r: 0.35
          });
          placed++;
        }
        x += Math.cos(a) * 1.05;
        y += Math.sin(a) * 1.05;
        a += bend;
      }
      if (!placed) continue;
    }
    const chests = 1 + (T.chance(0.35 + 0.3 * late) ? 1 : 0);
    for (let i = 0; i < chests; i++) {
      const p = find(T, 0.8, i === 0 && n <= 2 ? nearWay(T, 2, 4) : anywhere(T));
      if (!p) continue;
      put("chest", p.x, p.y);
      used.push({
        ...p,
        r: 0.9
      });
      if (n > 1) eachInCircle(g, p.x, p.y, 1.35, (c) => {
        if (mat[c] === M.soil) mat[c] = M.stone;
      });
    }
    const crystals = 2 + (depth > 38 ? 1 : 0) + (depth > 50 ? 1 : 0);
    for (let i = 0; i < crystals; i++) {
      const lo = 0.2 + 0.6 * i / crystals, hi = lo + 0.6 / crystals;
      const p = find(T, 0.6, () => {
        const q = way[Math.floor((1 - T.range(lo, hi)) * (way.length - 1))];
        return {
          x: q.x + T.range(-2.4, 2.4),
          y: q.y + T.range(-1, 1)
        };
      });
      if (p) {
        put("crystal", p.x, p.y);
        used.push({
          ...p,
          r: 0.6
        });
      }
    }
    if (n === 2 || n === 3 || n > 3 && T.chance(boss ? 0.8 : 0.4)) {
      const p = find(T, 0.6, nearWay(T, 0.5, 3));
      if (p) {
        put("dynamite", p.x, p.y);
        used.push({
          ...p,
          r: 0.6
        });
      }
    }
    if (n > 1 && T.chance(n === 2 ? 1 : 0.45)) {
      const p = find(T, 0.7, () => ({
        x: T.range(X0 + 0.5, X1 - 0.5),
        y: T.range(0.45, 0.92) * depth
      }));
      if (p) {
        put("fossil", p.x, p.y, {
          roll: T.next()
        });
        used.push({
          ...p,
          r: 0.7
        });
      }
    }
    return {
      n,
      seed,
      attempt,
      depth,
      H,
      boss,
      world: WORLDS[worldOf(n)],
      grid: g,
      start,
      core,
      way,
      length,
      ledges,
      items,
      boulders,
      gas,
      veins,
      crawlers,
      sand
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/core/sim.js
  var STEP = 1 / 60;
  var RUN = MOLE.dig * MOLE.run;
  var HOME_COST = [
    10,
    19,
    33,
    0,
    18,
    32
  ];
  var PLAIN2 = [
    10,
    10,
    10,
    0,
    10,
    10
  ];
  var WORM_COST = [
    10,
    18,
    24,
    0,
    14,
    26
  ];
  var DIGGABLE = [
    false,
    true,
    true,
    false,
    true,
    false
  ];
  var TAU3 = Math.PI * 2;
  function createRun(opts = {}) {
    const { seed = 1, tutorial = false, workshop = {}, startShaft = 1, daily = false } = opts;
    const up = (id) => 1 + (workshop[id] || 0) * WORKSHOP.step[id];
    const rng = createRng(hashSeed(seed, "sim"));
    const run = {
      seed,
      tutorial,
      daily,
      phase: "dig",
      t: 0,
      phaseT: 0,
      shaftT: 0,
      n: startShaft,
      tries: 0,
      score: 0,
      helmet: true,
      revived: false,
      dynamite: DYNAMITE.start,
      reason: "",
      mole: {
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        a: Math.PI / 2,
        face: 1,
        moving: false,
        digging: 0,
        stun: 0,
        dash: 0,
        kx: 0,
        ky: 0,
        safe: 0
      },
      shaft: null,
      grid: null,
      lamp: 1,
      lampMax: 1,
      carry: 0,
      chain: 0,
      chainT: 0,
      hasCore: false,
      boulders: [],
      gas: [],
      bombs: [],
      beetles: [],
      crawlers: [],
      worm: null,
      items: [],
      lavaOn: false,
      lavaT: 0,
      lavaY: 99,
      blocked: false,
      hold: 0,
      home: null,
      homeLen: 0,
      idealLen: 0,
      last: null,
      changed: [],
      refilled: false,
      events: [],
      stats: {
        shafts: 0,
        cores: 0,
        gems: 0,
        chests: 0,
        fossils: [],
        beetles: 0,
        plugs: 0,
        booms: 0,
        boulders: 0,
        bestLead: 0,
        close: 0,
        worms: 0,
        dug: 0,
        deepest: 0,
        clean: 0,
        worlds: []
      }
    };
    const m = run.mole;
    let g = null, idealUp = null, arrive = null, lr = 0, homeT = 0, floodT = 0, looseT = 0, wormT = 0;
    let sandBack = [], refill = null, heat = null, trail = [], wormField = null, dynLatch = false, homeBuf = null, wormBuf = null;
    const emit = (type, data = {}) => run.events.push({
      ...data,
      type
    });
    const speedDig = MOLE.dig * up("drill"), speedRun = RUN * up("legs");
    function openShaft() {
      const s = buildShaft(hashSeed(seed, run.n, run.tries), run.n);
      run.shaft = s;
      g = run.grid = s.grid;
      run.items = s.items;
      run.boulders = s.boulders.map((b, i) => ({
        id: i,
        x: b.x,
        y: b.y,
        vy: 0,
        state: "rest",
        t: 0,
        hp: 1,
        heat: 0,
        rot: i * 1.7 % TAU3
      }));
      run.gas = s.gas.map((p) => ({
        ...p,
        state: "rest",
        t: 0
      }));
      run.crawlers = s.crawlers.map((p) => ({
        x: p.dir > 0 ? 2.2 : GRID.w - 2.2,
        y: p.y,
        y0: p.y,
        dir: p.dir,
        alive: true,
        awake: false,
        t: 0,
        cool: 0
      }));
      run.bombs = [];
      run.beetles = [];
      run.worm = null;
      for (const p of s.gas) eachInCircle(g, p.x, p.y, GAS.r, (c) => {
        if (g.mat[c] !== M.rock) g.mat[c] = M.open;
      });
      s.veins.forEach((v, k) => {
        for (const c of v.cells) {
          g.mat[c] = M.open;
          g.lava[c] = 2 + k;
        }
        v.age = 0;
      });
      for (const b of run.boulders) stamp(b, true);
      heat = new Float32Array(g.w * g.h);
      refill = new Uint8Array(g.w * g.h);
      homeBuf = null;
      wormBuf = null;
      wormField = null;
      idealUp = field(g, topRow(g), PLAIN2);
      Object.assign(m, {
        x: s.start.x,
        y: s.start.y,
        vx: 0,
        vy: 0,
        a: Math.PI / 2,
        stun: 0,
        dash: 0,
        kx: 0,
        ky: 0,
        safe: 0,
        digging: 0
      });
      run.lampMax = lampTime(run.n) * up("lamp");
      run.lamp = 1;
      run.carry = 0;
      run.chain = 0;
      run.chainT = 0;
      run.hasCore = false;
      run.lavaOn = false;
      run.lavaT = 0;
      run.lavaY = 999;
      run.blocked = false;
      run.hold = 0;
      run.shaftT = 0;
      run.changed.length = 0;
      sandBack = [];
      trail = [
        {
          x: m.x,
          y: 0.2
        }
      ];
      setPhase("dig");
      refreshHome();
      emit("shaft", {
        n: run.n,
        world: s.world,
        boss: s.boss,
        retry: run.tries > 0
      });
    }
    function setPhase(p) {
      run.phase = p;
      run.phaseT = 0;
    }
    function open(c) {
      if (g.mat[c] === M.open) return;
      g.mat[c] = M.open;
      g.fill[c] = 0;
      refill[c] = 0;
      g.version++;
      run.changed.push(c);
    }
    function close(c, mat) {
      if (g.lava[c]) return;
      g.mat[c] = mat;
      g.fill[c] = 1;
      refill[c] = mat === M.stone ? 0 : mat;
      g.version++;
      run.refilled = true;
      run.changed.push(c);
    }
    function stamp(b, on) {
      eachInCircle(g, b.x, b.y, BOULDER.r, (c) => {
        if (g.mat[c] === M.rock) return;
        if (on) {
          g.mat[c] = M.boulder;
          run.changed.push(c);
        } else if (g.mat[c] === M.boulder) {
          g.mat[c] = M.open;
          run.changed.push(c);
        }
      });
      g.version++;
    }
    function shatter(b, why) {
      if (b.state === "gone") return;
      stamp(b, false);
      b.state = "gone";
      for (const o of run.boulders) if (o.state !== "gone" && o !== b) stamp(o, true);
      run.stats.boulders++;
      emit("shatter", {
        x: b.x,
        y: b.y,
        why
      });
    }
    function unsupported(b) {
      const iy = Math.floor((b.y + BOULDER.r + 0.12) * C);
      if (iy >= g.h) return false;
      for (let ix = Math.floor((b.x - 0.4) * C); ix <= Math.floor((b.x + 0.4) * C); ix++) if (g.mat[iy * g.w + ix] !== M.open) return false;
      return true;
    }
    function stepBoulders(dt) {
      for (const b of run.boulders) {
        if (b.state === "gone") continue;
        if (b.state === "rest") {
          if (Math.abs(b.y - m.y) < 14 && unsupported(b)) {
            b.state = "shake";
            b.t = 0;
            emit("shake", {
              x: b.x,
              y: b.y
            });
          }
        } else if (b.state === "shake") {
          b.t += dt;
          if (b.t >= BOULDER.shake) {
            b.state = "fall";
            b.vy = 1.5;
          }
        } else if (b.state === "fall") {
          stamp(b, false);
          b.vy = Math.min(BOULDER.vmax, b.vy + BOULDER.g * dt);
          let left = b.vy * dt, landed = false;
          while (left > 0) {
            const s = Math.min(0.1, left);
            left -= s;
            b.y += s;
            if (!unsupported(b)) {
              landed = true;
              break;
            }
          }
          b.rot += b.vy * dt * 0.5;
          eachInCircle(g, b.x, b.y, BOULDER.r, (c) => {
            if (DIGGABLE[g.mat[c]]) open(c);
          });
          stamp(b, true);
          if (run.worm && run.worm.state !== "wait" && Math.hypot(run.worm.x - b.x, run.worm.y - b.y) < 1.8) {
            shatter(b, "worm");
            hurtWorm();
            continue;
          }
          if (Math.hypot(m.x - b.x, m.y - b.y) < BOULDER.r + 0.4 && b.y < m.y + 0.3) {
            m.stun = BOULDER.stun;
            m.vx = m.vy = 0;
            emit("bonk", {
              x: m.x,
              y: m.y
            });
            shatter(b, "mole");
            continue;
          }
          if (landed) {
            b.state = "rest";
            b.vy = 0;
            emit("land", {
              x: b.x,
              y: b.y + BOULDER.r
            });
          }
        }
        if (run.lavaOn && b.state !== "gone") {
          let hot = false;
          eachInCircle(g, b.x, b.y, BOULDER.r + 0.55, (c) => {
            if (g.lava[c] === 1) hot = true;
          });
          if (hot) {
            b.heat += dt;
            if (run.blocked && b.heat > 0.25 && !b.paid && run.phase === "flee") {
              b.paid = true;
              run.stats.plugs++;
              const pts = Math.round(LOOT.plug * shaftFactor(run.n));
              run.score += pts;
              emit("plug", {
                x: b.x,
                y: b.y,
                pts
              });
            }
            if (b.heat > LAVA2.melt) shatter(b, "melt");
          }
        }
      }
    }
    function blast(x, y, r, kind) {
      eachInCircle(g, x, y, r, (c) => {
        if (DIGGABLE[g.mat[c]]) open(c);
      });
      for (const b of run.boulders) if (b.state !== "gone" && Math.hypot(b.x - x, b.y - y) < r + 0.5) shatter(b, "blast");
      for (const q of run.gas) if (q.state === "rest" && Math.hypot(q.x - x, q.y - y) < r + 1) {
        q.state = "fuse";
        q.t = GAS.fuse * 0.6;
      }
      for (const k of run.beetles) if (k.alive && Math.hypot(k.x - x, k.y - y) < r + 0.4) squash(k);
      for (const k of run.crawlers) if (k.alive && Math.hypot(k.x - x, k.y - y) < r + 0.4) {
        k.alive = false;
        emit("squash", {
          x: k.x,
          y: k.y,
          pts: 0
        });
      }
      if (run.worm && Math.hypot(run.worm.x - x, run.worm.y - y) < r + 1.4) hurtWorm();
      run.stats.booms++;
      if (kind === "dynamite" && run.lavaOn) run.hold = Math.max(run.hold, 0.8);
      emit("boom", {
        x,
        y,
        r,
        kind
      });
    }
    function stepGas(dt) {
      for (const q of run.gas) {
        if (q.state === "rest") {
          if (Math.hypot(m.x - q.x, m.y - q.y) < GAS.r + MOLE.carve + 0.1) {
            q.state = "fuse";
            q.t = 0;
            emit("hiss", {
              x: q.x,
              y: q.y
            });
          } else if (run.lavaOn && run.lavaY < q.y + GAS.r) {
            const c = Math.floor(q.y * C) * g.w + Math.floor(q.x * C);
            if (g.lava[c] === 1) {
              q.state = "fuse";
              q.t = 0;
              emit("hiss", {
                x: q.x,
                y: q.y
              });
            }
          }
        } else if (q.state === "fuse") {
          q.t += dt;
          if (q.t >= GAS.fuse) {
            q.state = "gone";
            blast(q.x, q.y, GAS.blast, "gas");
            const d = Math.hypot(m.x - q.x, m.y - q.y);
            if (d < GAS.blast + 1.2) {
              const k = GAS.kick * (1 - d / (GAS.blast + 3));
              m.kx = (m.x - q.x) / (d || 1) * k;
              m.ky = (m.y - q.y) / (d || 1) * k;
              m.stun = Math.max(m.stun, GAS.stun);
              if (run.phase === "dig") run.lamp = Math.max(0.05, run.lamp - GAS.lamp);
            }
          }
        }
      }
      for (const b of run.bombs) {
        if (b.done) continue;
        b.t += dt;
        if (b.t >= DYNAMITE.fuse) {
          b.done = true;
          blast(b.x, b.y, DYNAMITE.blast, "dynamite");
        }
      }
      if (run.bombs.length && run.bombs.every((b) => b.done)) run.bombs.length = 0;
    }
    function squash(k) {
      k.alive = false;
      const pts = Math.round(LOOT.beetle * shaftFactor(run.n));
      run.score += pts;
      run.stats.beetles++;
      emit("squash", {
        x: k.x,
        y: k.y,
        pts
      });
    }
    const SOLID = [
      0,
      1,
      1.3,
      3,
      0.9,
      1.7
    ];
    function solidity(a, flee) {
      const dx = Math.cos(a), dy = Math.sin(a);
      let s = 0;
      for (let i = 0; i < 3; i++) {
        const d = 0.75 + i * 0.5, w = i === 0 ? 0.42 : i === 1 ? 0.33 : 0.25;
        for (let j = -1; j <= 1; j++) {
          const x = m.x + dx * d - dy * j * 0.45, y = m.y + dy * d + dx * j * 0.45;
          const ix = Math.floor(x * C), iy = Math.floor(y * C);
          let v = SOLID[matAt(g, x, y)];
          if (iy >= 0 && iy < g.h && ix >= 0 && ix < g.w && g.lava[iy * g.w + ix]) v = flee ? 1.4 : 2;
          s += v * w / 3;
        }
      }
      return s;
    }
    function guide(a) {
      const flee = run.phase === "flee";
      const price = flee ? 0.8 : 1.75;
      let best = a, bv = Infinity;
      for (let k = 0; k <= 6; k++) {
        for (const sgn of k ? [
          1,
          -1
        ] : [
          1
        ]) {
          const off = k * 11;
          const v = solidity(a + sgn * off * Math.PI / 180, flee) + off / 60 * price;
          if (v < bv - 1e-6) {
            bv = v;
            best = a + sgn * off * Math.PI / 180;
          }
        }
      }
      return best;
    }
    function frontSpeed(a) {
      let share = 0, hard = 0, k = 0;
      for (const off of [
        -0.75,
        -0.35,
        0,
        0.35,
        0.75
      ]) {
        const t2 = matAt(g, m.x + Math.cos(a + off) * (MOLE.carve + 0.2), m.y + Math.sin(a + off) * (MOLE.carve + 0.2));
        if (DIGGABLE[t2]) {
          share += 0.2;
          hard += MOLE.hard[t2];
          k++;
        }
      }
      const f = Math.max(0, Math.min(1, (share - 0.15) / 0.5));
      m.digging = f;
      m.hard = f > 0.2 && hard / k < 0.8;
      const dig = k ? speedDig * hard / k : speedDig;
      return speedRun + (dig - speedRun) * f;
    }
    function collide() {
      const r = MOLE.body;
      for (let pass = 0; pass < 3; pass++) {
        let hit = false;
        const x0 = Math.floor((m.x - r) * C), x1 = Math.floor((m.x + r) * C), y0 = Math.floor((m.y - r) * C), y1 = Math.floor((m.y + r) * C);
        for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
          if (iy < 0) continue;
          const t2 = ix < 0 || ix >= g.w || iy >= g.h ? M.rock : g.mat[iy * g.w + ix];
          if (t2 !== M.rock && t2 !== M.boulder) continue;
          const nx = Math.max(ix / C, Math.min((ix + 1) / C, m.x)), ny = Math.max(iy / C, Math.min((iy + 1) / C, m.y));
          const dx = m.x - nx, dy = m.y - ny, d = Math.hypot(dx, dy);
          if (d >= r) continue;
          hit = true;
          if (d > 1e-4) {
            m.x += dx / d * (r - d);
            m.y += dy / d * (r - d);
          } else m.y -= 0.05;
        }
        if (!hit) break;
      }
      if (m.y < -0.75) m.y = -0.75;
      if (m.y < 0.2) m.x = Math.max(1.7, Math.min(GRID.w - 1.7, m.x));
    }
    function stepMole(dt, inp) {
      m.safe = Math.max(0, m.safe - dt);
      let ix = inp.dx || 0, iy = inp.dy || 0;
      const mag = Math.hypot(ix, iy);
      m.moving = false;
      let tx = 0, ty = 0;
      if (m.dash > 0) {
        m.dash -= dt;
        const p = homeward(3);
        const a = p ? Math.atan2(p.y - m.y, p.x - m.x) : -Math.PI / 2;
        m.a = a;
        tx = Math.cos(a) * 12.5;
        ty = Math.sin(a) * 12.5;
        m.vx = tx;
        m.vy = ty;
        m.moving = true;
      } else if (m.stun > 0) {
        m.stun -= dt;
      } else if (mag > 0.25) {
        const a = guide(Math.atan2(iy, ix));
        const v = frontSpeed(a);
        tx = Math.cos(a) * v;
        ty = Math.sin(a) * v;
        m.moving = true;
        let da = a - m.a;
        while (da > Math.PI) da -= TAU3;
        while (da < -Math.PI) da += TAU3;
        m.a += da * Math.min(1, MOLE.turn * dt);
        if (Math.abs(Math.cos(a)) > 0.3) m.face = Math.cos(a) > 0 ? 1 : -1;
      } else m.digging = 0;
      if (m.dash <= 0) {
        const k = Math.min(1, MOLE.accel * dt);
        m.vx += (tx - m.vx) * k;
        m.vy += (ty - m.vy) * k;
      }
      const decay = Math.exp(-dt * 6);
      m.kx *= decay;
      m.ky *= decay;
      const ox = m.x, oy = m.y;
      m.x += (m.vx + m.kx) * dt;
      m.y += (m.vy + m.ky) * dt;
      collide();
      if (m.moving && m.dash <= 0) {
        const v = Math.hypot(m.vx, m.vy) || 1, wedged = Math.hypot(m.x - ox, m.y - oy) < v * dt * 0.35;
        for (const b of run.boulders) {
          if (b.state === "gone" || b.state === "fall") continue;
          const dx = b.x - m.x, dy = b.y - m.y, d = Math.hypot(dx, dy);
          if (d < BOULDER.r + MOLE.body + 0.45 && (dx * m.vx + dy * m.vy) / d / v > (wedged ? -1 : 0.5)) {
            b.hp -= dt / BOULDER.drill;
            m.digging = 1;
            if (rng.chance(0.2)) emit("grind", {
              x: m.x + dx / d * 0.8,
              y: m.y + dy / d * 0.8
            });
            if (b.hp <= 0) shatter(b, "drill");
          }
        }
      }
      let cut = 0, kind = 0;
      if (m.y > -0.6) {
        eachInCircle(g, m.x, m.y, MOLE.carve, (c) => {
          const t2 = g.mat[c];
          if (!DIGGABLE[t2]) return;
          if (t2 === M.sand) sandBack.push({
            c,
            t: SAND.back
          });
          open(c);
          cut++;
          kind = Math.max(kind, t2);
        });
      }
      if (cut) {
        run.stats.dug += cut;
        emit("dig", {
          x: m.x + Math.cos(m.a) * 0.8,
          y: m.y + Math.sin(m.a) * 0.8,
          n: cut,
          mat: kind
        });
      }
      run.stats.deepest = Math.max(run.stats.deepest, m.y);
      if (run.phase === "dig") {
        const l = trail[trail.length - 1];
        if (Math.hypot(m.x - l.x, m.y - l.y) > 0.5 && m.y > 0) trail.push({
          x: m.x,
          y: m.y
        });
      }
      return Math.hypot(m.x - ox, m.y - oy);
    }
    function homeward(k = 4) {
      if (!run.home) return null;
      if (m.y < 0.9) return {
        x: m.x,
        y: m.y - 2
      };
      const i = snap(g, run.home, m.x, m.y);
      if (i < 0) return null;
      const p = descend(g, run.home, i, k);
      if (p.length < k) return {
        x: p.length ? cx(p[p.length - 1] % g.w) : m.x,
        y: -1
      };
      const e = p[p.length - 1];
      return {
        x: cx(e % g.w),
        y: cx(e / g.w | 0)
      };
    }
    function refreshHome() {
      homeT = run.phase === "flee" ? 0.2 : 0.5;
      homeBuf = run.home = field(g, topRow(g), HOME_COST, true, homeBuf);
      if (m.y < 0.3) {
        run.homeLen = 0;
        run.idealLen = 0;
        return;
      }
      const i = snap(g, run.home, m.x, m.y), j = snap(g, idealUp, m.x, m.y);
      run.homeLen = i >= 0 && run.home[i] < FAR ? run.home[i] / FIELD_UNIT : 0;
      run.idealLen = j >= 0 && idealUp[j] < FAR ? idealUp[j] / FIELD_UNIT : 0;
    }
    function stepLoot(dt) {
      run.chainT -= dt;
      if (run.chainT <= 0) run.chain = 0;
      const f = shaftFactor(run.n);
      for (const it of run.items) {
        if (it.taken) continue;
        const d = Math.hypot(it.x - m.x, it.y - m.y);
        if (d > (it.kind === "gem" ? 1 : 1.15)) continue;
        it.taken = true;
        if (it.kind === "gem" || it.kind === "chest") {
          run.chain++;
          run.chainT = LOOT.chainTime;
          const base = it.kind === "gem" ? GEMS[it.gem].v : LOOT.chest;
          const pts = Math.round(base * f * (1 + Math.min(LOOT.chainMax, LOOT.chain * (run.chain - 1))));
          run.carry += pts;
          if (it.kind === "gem") run.stats.gems++;
          else run.stats.chests++;
          emit(it.kind, {
            x: it.x,
            y: it.y,
            gem: it.gem,
            pts,
            chain: run.chain
          });
        } else if (it.kind === "fossil") {
          const pts = Math.round(LOOT.fossil * f);
          run.carry += pts;
          run.stats.fossils.push({
            world: run.shaft.world,
            roll: it.roll
          });
          emit("fossil", {
            x: it.x,
            y: it.y,
            pts,
            roll: it.roll
          });
        } else if (it.kind === "crystal") {
          run.lamp = Math.min(1, run.lamp + LAMP.crystal);
          emit("crystal", {
            x: it.x,
            y: it.y
          });
        } else if (it.kind === "dynamite") {
          run.dynamite = Math.min(DYNAMITE.max, run.dynamite + 1);
          emit("gotDynamite", {
            x: it.x,
            y: it.y
          });
        }
      }
    }
    function refillTime(x, y) {
      const now = field(g, topRow(g), HOME_COST), i = snap(g, now, x, y);
      const put = [];
      for (let c = 0; c < refill.length; c++) if (refill[c] && g.mat[c] === refill[c]) {
        put.push(c);
        g.mat[c] = M.open;
      }
      const free = put.length ? field(g, topRow(g), HOME_COST) : now;
      for (const c of put) g.mat[c] = refill[c];
      return i >= 0 && now[i] < FAR && free[i] < FAR ? Math.max(0, now[i] - free[i]) / FIELD_UNIT / RUN : 0;
    }
    function startFlee(withCore) {
      let src;
      if (withCore) src = {
        x: run.shaft.core.x,
        y: run.shaft.core.y
      };
      else {
        const seen = field(g, [
          snap(g, run.home, m.x, Math.max(0.3, m.y))
        ], [
          10,
          0,
          0,
          0,
          0,
          0
        ], false);
        let c = -1;
        for (let i = seen.length - 1; i >= 0 && c < 0; i--) if (seen[i] < FAR) c = i;
        src = c >= 0 ? {
          x: cx(c % g.w),
          y: cx(c / g.w | 0)
        } : {
          x: m.x,
          y: 0.5
        };
      }
      const delay = lavaDelay(run.n) + (withCore ? 0 : 1.2);
      const i0 = snap(g, idealUp, src.x, src.y);
      const way = [
        i0,
        ...descend(g, idealUp, i0, 4e3)
      ];
      const total = idealUp[i0], T = total / FIELD_UNIT / RUN;
      const extra = refillTime(src.x, src.y) / Math.max(1, T);
      const f = lavaFactor(run.n) * (1 + extra * LAVA2.refill) * (run.shaft.boss && withCore ? 1.7 : 1);
      arrive = new Float32Array(g.h + 1);
      const at2 = new Float32Array(g.h + 1).fill(0);
      for (const i of way) {
        const r = i / g.w | 0;
        at2[r] = Math.max(at2[r], (total - idealUp[i]) / FIELD_UNIT / RUN);
      }
      let mx = 0;
      for (let r = g.h; r >= 0; r--) {
        mx = Math.max(mx, at2[r] || 0);
        arrive[r] = delay + f * mx;
      }
      arrive[0] = delay + f * total / FIELD_UNIT / RUN;
      lr = Math.min(g.h - 1, Math.floor(src.y * C) + 1);
      run.lavaOn = true;
      run.lavaT = 0;
      run.lavaY = (lr + 1) / C;
      run.source = src;
      run.lavaTotal = arrive[0];
      if (run.shaft.boss && withCore) {
        run.worm = {
          x: run.shaft.core.x,
          y: run.shaft.depth + 0.6,
          a: -Math.PI / 2,
          state: "wait",
          t: WORM.delay,
          v: wormSpeed(total / FIELD_UNIT, lavaFactor(run.n) * WORM.fair + extra * WORM.refill),
          body: [],
          hits: 0,
          lunge: WORM.lungeEvery,
          lungeT: 0,
          crunch: 0
        };
      }
      setPhase("flee");
      refreshHome();
      emit("flee", {
        core: withCore,
        x: src.x,
        y: src.y
      });
    }
    function wormSpeed(len, f) {
      const T = len / RUN;
      return Math.min(RUN / f * WORM.over, len / Math.max(0.5 * T, f * T - WORM.delay) / (1 + WORM.accel * f * T / 2));
    }
    function levelAt(T) {
      while (lr > 0 && arrive[lr - 1] <= T) lr--;
      if (lr <= 0) return 0;
      const a = arrive[lr], b = arrive[lr - 1];
      const k = b > a ? Math.max(0, Math.min(1, (T - a) / (b - a))) : 0;
      return (lr - k) / C;
    }
    function pushBack(y) {
      const r = Math.max(0, Math.min(g.h - 1, Math.floor(y * C)));
      run.lavaT = Math.min(run.lavaT, Math.max(0, arrive[r]));
      lr = Math.min(g.h - 1, r + 1);
      while (lr < g.h - 1 && arrive[lr] > run.lavaT) lr++;
      run.lavaY = levelAt(run.lavaT);
      for (let i = 0; i < g.lava.length; i++) if (g.lava[i] === 1 && cx(i / g.w | 0) < run.lavaY) g.lava[i] = 0;
    }
    const grow = [];
    function stepLava(dt) {
      if (run.hold > 0) run.hold -= dt;
      else if (!run.blocked) run.lavaT += dt;
      run.lavaY = levelAt(run.lavaT);
      floodT -= dt;
      if (floodT > 0) return;
      const tick = 0.5 / LAVA2.spread * 2 / C;
      floodT += tick;
      const { w, h, mat, lava, fill } = g;
      if (run.lavaT > 0.25) {
        eachInCircle(g, run.source.x, run.source.y, 0.8, (c) => {
          if (mat[c] === M.open && cx(c / w | 0) >= run.lavaY) lava[c] = 1;
        });
      }
      grow.length = 0;
      let top = h;
      const r0 = Math.max(0, Math.floor(run.lavaY * C) - 1);
      for (let iy = r0; iy < h; iy++) for (let ix = 0; ix < w; ix++) {
        const i = iy * w + ix;
        if (lava[i] !== 1) continue;
        if (iy < top) top = iy;
        for (let k = 0; k < 4; k++) {
          const jx = ix + (k === 0 ? 1 : k === 1 ? -1 : 0), jy = iy + (k === 2 ? 1 : k === 3 ? -1 : 0);
          if (jx < 0 || jx >= w || jy < 0 || jy >= h || cx(jy) < run.lavaY) continue;
          const j = jy * w + jx;
          if (lava[j] === 1) continue;
          if (mat[j] === M.open) grow.push(j);
          else if (fill[j]) {
            heat[j] += tick;
            if (heat[j] > LAVA2.seep) {
              heat[j] = 0;
              open(j);
              grow.push(j);
            }
          }
        }
      }
      for (const j of grow) lava[j] = 1;
      const was = run.blocked;
      run.blocked = top < h && run.lavaY * C < top - 2.2;
      if (run.blocked && !was) emit("blocked", {});
    }
    function stepLoose(dt) {
      const veins = run.shaft.veins;
      if (!veins.length) return;
      looseT -= dt;
      if (looseT > 0) return;
      looseT += 1 / 12;
      const { w, h, mat, lava } = g;
      for (let iy = h - 2; iy >= 0; iy--) {
        const flip = (iy + run.t * 12 | 0) & 1;
        for (let k = 0; k < w; k++) {
          const ix = flip ? w - 1 - k : k, i = iy * w + ix, v = lava[i];
          if (v < 2) continue;
          const vein = veins[v - 2];
          let j = i + w;
          if (!(mat[j] === M.open && !lava[j])) {
            const s = flip ? 1 : -1;
            j = i + w + s;
            if (!(mat[j] === M.open && !lava[j] && mat[i + s] === M.open)) j = i + w - s;
            if (!(mat[j] === M.open && !lava[j] && mat[i - s] === M.open)) {
              j = lava[i - w] >= 2 || vein.age > 0 && rng.chance(0.12) ? i + s : -1;
              if (j < 0 || !(mat[j] === M.open && !lava[j])) continue;
            }
          }
          lava[j] = v;
          lava[i] = 0;
          if (!vein.age) {
            vein.age = 1e-3;
            emit("vein", {
              x: vein.x,
              y: vein.y
            });
          }
        }
      }
      veins.forEach((vein, k) => {
        if (!vein.age || vein.cold) return;
        vein.age += 1 / 12;
        if (vein.age > LAVA2.cool) {
          vein.cold = true;
          for (let i = 0; i < lava.length; i++) if (lava[i] === k + 2) {
            lava[i] = 0;
            if (mat[i] === M.open) close(i, M.stone);
          }
          emit("cool", {
            x: vein.x,
            y: vein.y
          });
        }
      });
    }
    function touchLava() {
      if (m.safe > 0 || m.dash > 0) return false;
      let hot = false;
      eachInCircle(g, m.x, m.y, MOLE.hit, (c) => {
        if (g.lava[c]) hot = true;
      });
      return hot;
    }
    function quench() {
      run.shaft.veins.forEach((v, k) => {
        const cells = [];
        for (let i = 0; i < g.lava.length; i++) if (g.lava[i] === k + 2) cells.push(i);
        if (!cells.some((i) => Math.hypot(cx(i % g.w) - m.x, cx(i / g.w | 0) - m.y) < 2.5)) return;
        for (const i of cells) {
          g.lava[i] = 0;
          run.changed.push(i);
        }
        v.cold = true;
        emit("cool", {
          x: m.x,
          y: m.y
        });
      });
    }
    function burn(reason) {
      if (run.n === 1 && run.phase === "flee" && reason !== "dark") {
        m.dash = 0.5;
        m.safe = 1;
        m.stun = 0;
        pushBack(Math.min(run.shaft.depth, m.y + 2.6));
        run.hold = 1.1;
        emit("geyser", {
          x: m.x,
          y: m.y
        });
        return;
      }
      if (run.helmet) {
        run.helmet = false;
        const strong = up("helmet");
        m.stun = 0;
        m.safe = 1.6;
        quench();
        if (run.phase === "flee") {
          m.dash = 0.55 * strong;
          pushBack(Math.min(run.shaft.depth, m.y + LAVA2.back * strong));
          run.hold = LAVA2.hold * strong;
          if (run.worm) {
            run.worm.state = "stun";
            run.worm.t = 1.7 * strong;
          }
        } else {
          m.ky = -9;
          m.stun = 0.25;
        }
        emit("helmet", {
          x: m.x,
          y: m.y,
          reason
        });
        return;
      }
      run.reason = reason;
      setPhase("over");
      emit("over", {
        reason,
        x: m.x,
        y: m.y
      });
    }
    function hurtWorm() {
      const w = run.worm;
      if (!w || w.state === "wait") return;
      if (w.state !== "stun" || w.t < 1) {
        w.hits++;
        const pts = Math.round(LOOT.wormHit * shaftFactor(run.n));
        run.score += pts;
        emit("wormHit", {
          x: w.x,
          y: w.y,
          pts
        });
      }
      w.state = "stun";
      w.t = WORM.stun;
    }
    function stepWorm(dt) {
      const w = run.worm;
      if (!w) return;
      if (w.state === "wait") {
        w.t -= dt;
        if (w.t <= 0) {
          w.state = "hunt";
          emit("worm", {
            x: w.x,
            y: w.y
          });
        }
        return;
      }
      if (w.state === "stun") {
        w.t -= dt;
        if (w.t <= 0) {
          w.state = "hunt";
          emit("wormRoar", {
            x: w.x,
            y: w.y
          });
        }
        return;
      }
      if (run.hold > 0 && run.revived) return;
      w.age = (w.age || 0) + dt;
      wormT -= dt;
      if (wormT <= 0 || !wormField) {
        wormT = 0.25;
        wormBuf = wormField = field(g, [
          Math.max(0, snap(g, run.home, m.x, Math.max(0.3, m.y)))
        ], WORM_COST, true, wormBuf);
      }
      const d = Math.hypot(m.x - w.x, m.y - w.y);
      let mul = 1;
      if (w.lungeT > 0) {
        w.lungeT -= dt;
        mul = w.lungeT > 0.6 ? 0.3 : WORM.lunge;
      } else {
        w.lunge -= dt;
        if (w.lunge <= 0 && d < 9 && d > 3) {
          w.lunge = WORM.lungeEvery;
          w.lungeT = 1.15;
          emit("wormRoar", {
            x: w.x,
            y: w.y
          });
        }
      }
      let tx = m.x, ty = m.y;
      if (d > 1.6) {
        const i = snap(g, wormField, w.x, Math.min(run.shaft.depth, w.y));
        const p = i >= 0 ? descend(g, wormField, i, 3) : [];
        if (p.length) {
          const e = p[p.length - 1];
          tx = cx(e % g.w);
          ty = cx(e / g.w | 0);
        }
      }
      const a = Math.atan2(ty - w.y, tx - w.x);
      let da = a - w.a;
      while (da > Math.PI) da -= TAU3;
      while (da < -Math.PI) da += TAU3;
      w.a += da * Math.min(1, 9 * dt);
      const mat = matAt(g, w.x + Math.cos(w.a) * 1.1, w.y + Math.sin(w.a) * 1.1);
      const v = w.v * (1 + WORM.accel * w.age) * mul * 10 / (WORM_COST[mat] || 10);
      w.x += Math.cos(a) * v * dt;
      w.y += Math.sin(a) * v * dt;
      w.y = Math.max(0.4, w.y);
      let cut = 0;
      eachInCircle(g, w.x, w.y, 0.95, (c) => {
        if (DIGGABLE[g.mat[c]]) {
          open(c);
          cut++;
        }
      });
      if (cut && rng.chance(0.3)) emit("wormDig", {
        x: w.x,
        y: w.y
      });
      for (const b of run.boulders) if (b.state !== "gone" && b.state !== "fall" && Math.hypot(b.x - w.x, b.y - w.y) < 1.7) {
        shatter(b, "worm");
        w.state = "stun";
        w.t = 0.8;
      }
      const l = w.body[0];
      if (!l || Math.hypot(l.x - w.x, l.y - w.y) > 0.25) {
        w.body.unshift({
          x: w.x,
          y: w.y
        });
        if (w.body.length > 44) w.body.pop();
      }
      if (d < 0.95 + 0.3 && m.safe <= 0 && m.dash <= 0) burn("worm");
    }
    function stepCreatures(dt) {
      if (run.n >= FROM.beetle && run.phase === "dig") {
        const want = Math.min(BEETLE.max, 1 + Math.floor((run.n - FROM.beetle) / 5));
        if (run.beetles.length < want && trail.length > 26 + run.beetles.length * 18) {
          run.beetles.push({
            x: trail[0].x,
            y: trail[0].y,
            i: 0,
            alive: true,
            next: BEETLE.every * 0.8,
            a: 0,
            plugs: 0
          });
          emit("beetle", {
            x: trail[0].x,
            y: trail[0].y
          });
        }
      }
      for (const k of run.beetles) {
        if (!k.alive) continue;
        const c = Math.floor(k.y * C) * g.w + Math.floor(k.x * C);
        if (g.lava[c] === 1) {
          k.alive = false;
          continue;
        }
        const far = Math.hypot(k.x - m.x, k.y - m.y);
        if (far < 1.15) {
          squash(k);
          continue;
        }
        const p = trail[k.i + 1];
        if (!p || far < BEETLE.safe) continue;
        const d = Math.hypot(p.x - k.x, p.y - k.y), s = BEETLE.speed * dt;
        if (d <= s) k.i++;
        else {
          k.a = Math.atan2(p.y - k.y, p.x - k.x);
          k.x += (p.x - k.x) / d * s;
          k.y += (p.y - k.y) / d * s;
          k.next -= s;
        }
        if (k.next <= 0) {
          k.next = BEETLE.every;
          k.plugs++;
          const q = trail[Math.max(0, k.i - 2)];
          if (q.y > 1.5) {
            eachInCircle(g, q.x, q.y, BEETLE.len + 0.2, (j) => {
              if (g.mat[j] === M.open && !g.lava[j]) close(j, M.soil);
            });
            emit("fill", {
              x: q.x,
              y: q.y
            });
          }
        }
      }
      for (const k of run.crawlers) {
        if (!k.alive) continue;
        k.cool -= dt;
        if (!k.awake) {
          if (Math.abs(k.y - m.y) < 8) {
            k.awake = true;
            emit("crawler", {
              x: k.x,
              y: k.y
            });
          } else continue;
        }
        k.t += dt;
        const c = Math.max(0, Math.floor(k.y * C)) * g.w + Math.max(0, Math.min(g.w - 1, Math.floor(k.x * C)));
        if (g.lava[c] === 1) {
          k.alive = false;
          emit("squash", {
            x: k.x,
            y: k.y,
            pts: 0
          });
          continue;
        }
        const ahead = matAt(g, k.x + k.dir * 0.85, k.y);
        if (ahead === M.rock || ahead === M.boulder || run.shaft.veins.some((v2) => !v2.cold && Math.hypot(v2.x - k.x, v2.y - k.y) < 2.4 && (v2.x - k.x) * k.dir > 0)) k.dir = -k.dir;
        const v = CRAWLER.speed * Math.min(CRAWLER.fast, 1 + 0.03 * (run.n - FROM.crawler));
        k.x += k.dir * v * dt;
        const ny = k.y0 + Math.sin(k.t * 0.9) * 0.6;
        if (matAt(g, k.x, ny + Math.sign(ny - k.y) * 0.5) !== M.rock) k.y = ny;
        eachInCircle(g, k.x, k.y, CRAWLER.r, (j) => {
          if (DIGGABLE[g.mat[j]]) open(j);
        });
        if (k.cool <= 0 && m.dash <= 0 && Math.hypot(k.x - m.x, k.y - m.y) < 1.05) {
          k.cool = 2.2;
          m.stun = CRAWLER.stun;
          m.kx = Math.sign(m.x - k.x || 1) * 5;
          m.ky = -3;
          emit("bump", {
            x: k.x,
            y: k.y
          });
        }
      }
      for (let i = sandBack.length - 1; i >= 0; i--) {
        const s = sandBack[i];
        s.t -= dt;
        if (s.t > 0) continue;
        const x = cx(s.c % g.w), y = cx(s.c / g.w | 0);
        if (Math.hypot(x - m.x, y - m.y) < 1.4) {
          s.t = 0.4;
          continue;
        }
        sandBack.splice(i, 1);
        if (g.mat[s.c] === M.open && !g.lava[s.c]) close(s.c, M.sand);
      }
    }
    function arriveHome() {
      const f = shaftFactor(run.n);
      const lead2 = run.worm ? Math.min(20, Math.hypot(run.worm.x - m.x, run.worm.y - m.y) / Math.max(1, run.worm.v)) : Math.max(0, run.lavaTotal - run.lavaT);
      const res = {
        n: run.n,
        loot: run.carry,
        core: 0,
        lead: 0,
        leadTime: lead2,
        boss: 0,
        close: false,
        hasCore: run.hasCore,
        helmetBack: false,
        lostHelmet: false,
        left: run.items.filter((i) => i.kind === "gem" && !i.taken).length
      };
      if (run.hasCore) {
        res.core = Math.round(LOOT.core * f);
        res.lead = Math.round(LOOT.lead * f * Math.min(12, lead2));
        res.close = lead2 < 1.6;
        run.stats.cores++;
        run.stats.shafts++;
        if (res.close) run.stats.close++;
        run.stats.bestLead = Math.max(run.stats.bestLead, lead2);
        if (run.worm) {
          res.boss = Math.round(LOOT.wormOut * f);
          run.stats.worms++;
          if (!run.helmet) {
            run.helmet = true;
            res.helmetBack = true;
          }
        }
        const w = worldOf(run.n), lap = run.n > WORLDS.length * 2 ? 1 : 0;
        if (!lap) run.stats.worlds[w] = Math.min(run.stats.worlds[w] ?? 99, res.left > 14 ? 1 : res.left > 6 ? 2 : 3);
      }
      res.total = res.loot + res.core + res.lead + res.boss;
      run.score += res.total;
      run.carry = 0;
      run.last = res;
      setPhase("home");
      emit("home", res);
      if (!run.hasCore) {
        if (run.helmet) {
          run.helmet = false;
          res.lostHelmet = true;
        } else {
          run.reason = "dark";
          setPhase("over");
          emit("over", {
            reason: "dark",
            x: m.x,
            y: m.y
          });
        }
      }
    }
    run.step = (dt, inp = {}) => {
      run.events.length = 0;
      run.refilled = false;
      run.t += dt;
      run.phaseT += dt;
      run.shaftT += dt;
      const press = !!inp.dyn && !dynLatch;
      dynLatch = !!inp.dyn;
      if (run.phase === "dig" || run.phase === "flee") {
        if (press) {
          if (run.dynamite > 0 && m.y > 0.4) {
            run.dynamite--;
            run.bombs.push({
              x: m.x,
              y: m.y,
              t: 0,
              done: false
            });
            emit("drop", {
              x: m.x,
              y: m.y
            });
          } else emit("noDynamite", {});
        }
        stepMole(dt, inp);
        stepBoulders(dt);
        stepGas(dt);
        stepCreatures(dt);
        stepLoose(dt);
        stepLoot(dt);
        homeT -= dt;
        if (homeT <= 0) refreshHome();
      }
      if (run.phase === "dig") {
        const before = run.lamp;
        const free = tutorial && run.n === 1 && run.lamp < 0.35 && run.shaftT < 75;
        if (!free) run.lamp = Math.max(0, run.lamp - dt / run.lampMax);
        if (before >= LAMP.warn && run.lamp < LAMP.warn) emit("lampLow", {});
        if (touchLava()) burn("lava");
        else if (Math.hypot(m.x - run.shaft.core.x, m.y - run.shaft.core.y) < 1.35) {
          run.hasCore = true;
          m.vx = m.vy = 0;
          m.stun = 0;
          setPhase("grab");
          emit("core", {
            x: run.shaft.core.x,
            y: run.shaft.core.y
          });
        } else if (run.lamp <= 0) {
          emit("lampOut", {});
          startFlee(false);
        }
      } else if (run.phase === "grab") {
        if (run.phaseT >= GRAB_TIME) startFlee(true);
      } else if (run.phase === "flee") {
        stepLava(dt);
        if (run.worm) stepWorm(dt);
        if (run.phase === "flee") {
          if (m.y < -0.2) arriveHome();
          else if (touchLava()) burn("lava");
        }
      } else if (run.phase === "home") {
        if (run.phaseT >= HOME_TIME) {
          if (run.hasCore) {
            run.n++;
            run.tries = 0;
          } else run.tries++;
          openShaft();
        }
      }
    };
    run.canRevive = () => run.phase === "over" && !run.revived && run.reason !== "dark" && run.lavaOn;
    run.revive = () => {
      if (!run.canRevive()) return false;
      run.revived = true;
      run.reason = "";
      setPhase("flee");
      m.stun = 0;
      m.safe = 2.5;
      m.dash = 0.7;
      pushBack(Math.min(run.shaft.depth, m.y + LAVA2.reviveBack));
      run.hold = LAVA2.reviveHold;
      if (run.worm) {
        const w = run.worm, tail = w.body[Math.min(w.body.length - 1, 36)];
        if (tail) {
          w.x = tail.x;
          w.y = tail.y;
          w.body.splice(0, 36);
        }
        w.state = "stun";
        w.t = LAVA2.reviveHold + 0.8;
      }
      refreshHome();
      emit("revive", {
        x: m.x,
        y: m.y
      });
      return true;
    };
    run.wayHome = (k) => {
      if (!run.home || m.y < 0.6) return [];
      const i = snap(g, run.home, m.x, m.y);
      return i < 0 ? [] : descend(g, run.home, i, k).map((c) => ({
        x: cx(c % g.w),
        y: cx(c / g.w | 0)
      }));
    };
    run.homeward = homeward;
    run.safety = () => run.homeLen > 0.5 && run.idealLen > 0.5 ? lavaFactor(run.n) * run.idealLen / run.homeLen : lavaFactor(run.n);
    run.isOver = () => run.phase === "over" && run.phaseT >= OVER_TIME;
    openShaft();
    run.events.length = 0;
    run.events.push({
      type: "shaft",
      n: run.n,
      world: run.shaft.world,
      boss: run.shaft.boss,
      retry: false
    });
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/core/bot.js
  var DIG_COST = [
    7,
    11,
    21,
    0,
    12,
    40
  ];
  var KINDS = {
    //          reaction, steering error (rad), hesitation per s, how much detour it accepts, lamp reserve, uses dynamite
    novice: {
      react: 0.34,
      err: 0.62,
      stop: 0.3,
      stopLen: 0.75,
      greed: 1,
      detour: 34,
      reserve: 0.3,
      dyn: 0,
      look: 5,
      slack: 0
    },
    casual: {
      react: 0.22,
      err: 0.36,
      stop: 0.13,
      stopLen: 0.45,
      greed: 1,
      detour: 28,
      reserve: 0.3,
      dyn: 0.3,
      look: 5,
      slack: 1.05
    },
    good: {
      react: 0.12,
      err: 0.16,
      stop: 0.04,
      stopLen: 0.25,
      greed: 1,
      detour: 24,
      reserve: 0.3,
      dyn: 0.8,
      look: 4,
      slack: 1.16
    },
    straight: {
      react: 0.05,
      err: 0.04,
      stop: 0,
      stopLen: 0,
      greed: 0,
      detour: 0,
      reserve: 0.2,
      dyn: 0,
      look: 4,
      slack: 9
    },
    zigzag: {
      react: 0.05,
      err: 0.04,
      stop: 0,
      stopLen: 0,
      greed: 1,
      detour: 60,
      reserve: 0.2,
      dyn: 0,
      look: 4,
      slack: 0
    }
  };
  function createBot(kind = "good", seed = 1) {
    const rng = createRng(hashSeed(seed, "bot", kind));
    if (kind === "idle") return {
      kind,
      input: () => ({
        dx: 0,
        dy: 0,
        dyn: false
      })
    };
    if (kind === "wild") {
      let t2 = 0, a = 0, tap = false;
      return {
        kind,
        input(run, dt = STEP) {
          t2 -= dt;
          tap = false;
          if (t2 <= 0) {
            t2 = rng.range(0.15, 0.6);
            a = rng.range(0, Math.PI * 2);
            tap = rng.chance(0.2);
          }
          return {
            dx: Math.cos(a),
            dy: Math.sin(a),
            dyn: tap
          };
        }
      };
    }
    const K2 = KINDS[kind];
    let lx = 0, ly = 0, slow = 0, shaft = null, goal = null, dist = null, used = 0, think = 0, dir = {
      x: 0,
      y: 1
    }, stop = 0, err = 0, errT = 0, coreField = null, coreV = -1, planT = 0;
    const value = (it) => it.kind === "gem" ? GEMS[it.gem].v * 1.5 : it.kind === "chest" ? LOOT.chest : it.kind === "fossil" ? LOOT.fossil : it.kind === "dynamite" ? 60 : 0;
    let wayNo = 0;
    function pick(run) {
      const m = run.mole, core = run.shaft.core;
      if (kind === "zigzag") {
        const y = 5 + 5.5 * wayNo;
        if (y > core.y - 3) return null;
        wayNo++;
        return {
          kind: "point",
          x: wayNo % 2 ? 3 : 15,
          y
        };
      }
      if (run.lamp < 0.5) {
        let c = null, bd = 9;
        for (const it of run.items) if (!it.taken && it.kind === "crystal") {
          const d = Math.hypot(it.x - m.x, it.y - m.y);
          if (d < bd && it.y > m.y - 4) {
            bd = d;
            c = it;
          }
        }
        if (c) return c;
      }
      const lampLeft = run.lamp * run.lampMax;
      const need = Math.hypot(core.x - m.x, core.y - m.y) * 1.25 / 3.2;
      if (!K2.greed || used > K2.detour || lampLeft * (1 - K2.reserve) < need) return null;
      if (K2.slack && run.safety() < K2.slack) return null;
      let best = null, bv = 0;
      const base = Math.hypot(core.x - m.x, core.y - m.y);
      for (const it of run.items) {
        if (it.taken || it.skip) continue;
        const v = value(it);
        if (!v) continue;
        const d = Math.hypot(it.x - m.x, it.y - m.y);
        if (d > 11) continue;
        const extra = d + Math.hypot(core.x - it.x, core.y - it.y) - base;
        if (used + extra > K2.detour || (lampLeft - (d + extra) / 3) * (1 - K2.reserve) < need) continue;
        const s = v / (extra * 1.3 + d * 0.5 + 1.2);
        if (s > bv) {
          bv = s;
          best = it;
        }
      }
      return bv > (kind === "novice" ? 4 : 5) ? best : null;
    }
    function aim(run, f, k) {
      const m = run.mole, g = run.grid;
      if (m.y < 0.3) return null;
      const i = snap(g, f, m.x, m.y);
      if (i < 0 || f[i] >= FAR) return null;
      const p = descend(g, f, i, k);
      if (!p.length) return null;
      const e = p[p.length - 1];
      return {
        x: cx(e % g.w),
        y: cx(e / g.w | 0)
      };
    }
    return {
      kind,
      input(run, dt = STEP) {
        const m = run.mole;
        if (run.shaft !== shaft) {
          shaft = run.shaft;
          goal = null;
          dist = null;
          coreField = null;
          used = 0;
          think = 0;
          wayNo = 0;
          dir = {
            x: 0,
            y: 1
          };
        }
        if (run.phase !== "dig" && run.phase !== "flee") return {
          dx: 0,
          dy: 0,
          dyn: false
        };
        think -= dt;
        errT -= dt;
        planT -= dt;
        if (errT <= 0) {
          errT = rng.range(0.25, 0.6);
          err = rng.gauss() * K2.err;
        }
        if (stop > 0) {
          stop -= dt;
          return {
            dx: 0,
            dy: 0,
            dyn: false
          };
        }
        if (K2.stop && rng.chance(K2.stop * dt)) {
          stop = rng.range(0.5, 1) * K2.stopLen * 1.5;
        }
        let dyn = false;
        if (think <= 0) {
          think = K2.react;
          slow = Math.hypot(m.x - lx, m.y - ly) < 0.06 ? slow + 1 : 0;
          lx = m.x;
          ly = m.y;
          const look = slow > 3 ? 1 + (slow & 1) : K2.look;
          let p = null;
          if (run.phase === "dig") {
            if (goal && goal.taken) goal = null;
            if (!goal && planT <= 0) {
              planT = 0.3;
              goal = pick(run);
              if (goal) {
                const g = run.grid;
                dist = field(g, [
                  Math.floor(goal.y * 2) * g.w + Math.floor(goal.x * 2)
                ], DIG_COST);
                const i = snap(g, dist, m.x, Math.max(0.3, m.y));
                if (i < 0 || dist[i] >= FAR) {
                  goal.skip = true;
                  goal = null;
                } else {
                  const c2 = run.shaft.core;
                  used += Math.max(0, Math.hypot(goal.x - m.x, goal.y - m.y) + Math.hypot(c2.x - goal.x, c2.y - goal.y) - Math.hypot(c2.x - m.x, c2.y - m.y));
                  goal.since = run.t;
                }
              }
            }
            if (goal && run.t - goal.since > 9) {
              goal.skip = true;
              goal = null;
            }
            if (goal) {
              const d2 = Math.hypot(goal.x - m.x, goal.y - m.y);
              if (goal.kind === "point" && d2 < 1.5) goal.taken = true;
              p = d2 < 1.6 ? goal : aim(run, dist, look) || goal;
            } else {
              if (!coreField || run.t - coreV > 2) {
                const g = run.grid, c2 = run.shaft.core;
                coreField = field(g, [
                  Math.floor(c2.y * 2) * g.w + Math.floor(c2.x * 2)
                ], DIG_COST);
                coreV = run.t;
              }
              p = aim(run, coreField, look) || (m.y < 0.4 ? {
                x: m.x,
                y: 3
              } : run.shaft.core);
            }
          } else {
            p = run.homeward(look) || {
              x: m.x,
              y: m.y - 3
            };
            if (K2.dyn && run.dynamite > 0 && run.worm && run.worm.state === "hunt") {
              const d2 = Math.hypot(run.worm.x - m.x, run.worm.y - m.y);
              if (d2 < 5.5 && d2 > 2 && rng.chance(K2.dyn * 0.4)) dyn = true;
            }
          }
          const d = Math.hypot(p.x - m.x, p.y - m.y) || 1;
          dir = {
            x: (p.x - m.x) / d,
            y: (p.y - m.y) / d
          };
        }
        const c = Math.cos(err), s = Math.sin(err);
        return {
          dx: dir.x * c - dir.y * s,
          dy: dir.x * s + dir.y * c,
          dyn
        };
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/meta/rivals.js
  function rivalFor(save) {
    const tier = Math.max(0, Math.min(RIVALS.length - 1, save.rival.tier | 0)), r = RIVALS[tier], P = RIVAL_PACE;
    const steps = Array.from({
      length: r.shafts
    }, (_, i) => [
      P.first + P.per * i,
      Math.round(r.score * Math.pow((i + 1) / r.shafts, P.grow) / 10) * 10
    ]);
    return {
      id: r.id,
      tier,
      score: r.score,
      coins: save.rival.beaten[tier] ? 0 : r.coins,
      steps
    };
  }
  function rivalAt(rival, t2) {
    let s = 0;
    for (const [when, pts] of rival.steps) if (t2 >= when) s = pts;
    else break;
    return s;
  }
  function recordRival(save, score) {
    const rival = rivalFor(save);
    if (score <= rival.score) return {
      rival,
      beaten: false,
      coins: 0,
      next: null
    };
    const first = !save.rival.beaten[rival.tier], coins = first ? RIVALS[rival.tier].coins : 0;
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
  var dailySeed = (day) => hashSeed("magmole-daily", day);
  var dailyOptions = (day) => ({
    seed: dailySeed(day),
    workshop: {},
    tutorial: false,
    daily: true
  });
  function dailyJob(day) {
    const run = createRun(dailyOptions(day)), bot = createBot(DAILY.bot, dailySeed(day)), steps = [];
    const job = {
      day,
      rival: null,
      tick(ms = 4, now = () => Date.now()) {
        if (job.rival) return job.rival;
        const end = now() + ms;
        do {
          for (let i = 0; i < 40 && run.phase !== "over" && run.t < DAILY.maxTime; i++) {
            run.step(STEP, bot.input(run, STEP));
            for (const e of run.events) if (e.type === "home") steps.push([
              run.t,
              run.score
            ]);
          }
          if (run.phase === "over" || run.t >= DAILY.maxTime) {
            job.rival = finish(run.score, steps);
            break;
          }
        } while (now() < end);
        return job.rival;
      }
    };
    return job;
  }
  function finish(raw, steps) {
    const score = Math.round(Math.max(DAILY.min, Math.min(DAILY.max, raw * DAILY.share)) / 10) * 10, k = raw > 0 ? score / raw : 0;
    const own = steps.filter((s) => s[1] > 0).map(([t2, s]) => [
      t2,
      Math.round(s * k)
    ]);
    if (!own.length) own.push([
      RIVAL_PACE.first,
      score
    ]);
    own.at(-1)[1] = score;
    return {
      id: "daily",
      tier: -1,
      score,
      coins: 0,
      steps: own
    };
  }
  var dailyToday = (save, day) => save.daily.date === day ? save.daily : {
    date: day,
    best: 0,
    shaft: 0,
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
      d.shaft = r.shaft;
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/meta/ads.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/game.js
  function createGame(env) {
    const { platform, store, audio, music, sfx, renderer, particles, screens, hud, isTouch, reducedMotion } = env;
    const settings = () => store.data.settings;
    let state = "title";
    let run = null, bot = null, autopilot = !!env.autopilot, input = null;
    let acc = 0, time = 0, slowT = 0, slowK = 1, sdkPaused = false;
    let shake = 0, flash = 0, lastFlash = -9, heat = 0, lights = [], arrows = [], arrowT = 0, irisHold = 0, digFx = 0;
    let tut = null, cheered = null, slowDone = false, retry = false;
    let mode = "endless", day = "", firstRound = false, rival = null, job = null, mark = null, bestAtStart = 0, passed = {};
    const ads = createAdState();
    let adBusy = false, offerT = 0, offered = false, lastOver = null;
    let frameSum = 0, frameN = 0, slowFrames = 0;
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
    const addFlash = (v) => {
      if (!reducedMotion && time - lastFlash > 0.4) {
        flash = v;
        lastFlash = time;
      }
    };
    const slow = (secs, k) => {
      slowT = secs;
      slowK = k;
    };
    const light = (x, y, r, life) => lights.push({
      x,
      y,
      r,
      a: 1,
      life,
      age: 0
    });
    function dress() {
      renderer.setLook(lookOf(store.data.cosmetics));
      renderer.setHomeSize(homeSize(store.data));
    }
    function streak() {
      if (!store.data.stats.runs) return null;
      const s = checkStreak(store.data);
      if (s) store.save();
      return s;
    }
    function dailyWork() {
      const today = mode === "daily" && state !== "title" ? day : dayKey();
      if (!job || job.day !== today) job = dailyJob(today);
      if (!job.rival) job.tick(3);
      return job.rival;
    }
    function news() {
      const s = store.data;
      return {
        shop: WORKSHOP.items.some((i) => {
          const c = nextCost(s, i);
          return c != null && c <= s.coins;
        }),
        wardrobe: !!s.seen.wardrobe,
        tasks: s.chest.pending > 0,
        collection: !!s.seen.collection
      };
    }
    function showTitle() {
      state = "title";
      dress();
      ensureMissions(store.data);
      run = null;
      hud.show(false);
      const s = streak();
      if (s) hud.toast(t("streak.toast", {
        d: s.day,
        n: s.coins
      }));
      particles.clear();
      sfx.loops(0, 0);
      music.setScene("menu");
      music.setWorld(0);
      audio.setPaused(sdkPaused);
      const b = store.data.best;
      screens.title({
        best: b.score,
        shaft: b.shaft,
        keys: !isTouch(),
        save: store.data,
        news: news(),
        daily: dailyToday(store.data, dayKey())
      });
    }
    function play(m = "endless", test = null) {
      mode = m;
      day = dayKey();
      firstRound = !store.data.tutorial.done;
      run = createRun(mode === "daily" ? dailyOptions(day) : {
        seed: Math.random() * 1e9 | 0,
        tutorial: firstRound,
        workshop: {
          ...store.data.workshop
        },
        ...test
      });
      rival = mode === "daily" ? dailyWork() : firstRound ? null : rivalFor(store.data);
      bestAtStart = mode === "daily" ? dailyToday(store.data, day).best : store.data.best.score;
      mark = null;
      passed = {};
      offered = false;
      dress();
      bot = autopilot ? createBot("good", run.seed) : null;
      state = "play";
      acc = 0;
      slowT = 0;
      shake = 0;
      flash = 0;
      heat = 0;
      lights = [];
      arrows = [];
      cheered = null;
      tut = run.tutorial ? {
        step: "drag",
        dug: 0,
        t: 0
      } : null;
      particles.clear();
      input?.reset();
      screens.hide();
      hud.reset();
      hud.show(true);
      hud.hint("");
      hud.mark(null);
      renderer.snapCam();
      audio.setPaused(sdkPaused);
      handle(run.events);
      hud.zones(settings().controls, isTouch());
    }
    const rivalName = () => t("rival.name");
    function marks() {
      if (mode === "daily" && !rival) rival = dailyWork();
      let m = null;
      if (rival && !passed.rival) {
        if (run.score > rival.score) {
          passed.rival = true;
          hud.banner(t("ban.rival"), "gold", "", 4);
          sfx.fanfare();
          particles.confetti(run.mole.x, run.mole.y - 1, 40);
        } else {
          const now = rivalAt(rival, run.t), out = run.t >= rival.steps.at(-1)[0];
          if (out && !passed.out) {
            passed.out = true;
            hud.note(t("rival.out", {
              r: rivalName(),
              n: formatNumber(rival.score)
            }));
          }
          m = {
            key: "r" + now + out,
            icon: ICONS.badger,
            color: RIVAL[Math.max(0, rival.tier)],
            text: now ? `${rivalName()} ${formatNumber(now)}${out ? " \u2715" : ""}` : t("rival.digs")
          };
        }
      }
      if (bestAtStart > 0 && !passed.best && run.score > bestAtStart) {
        passed.best = true;
        hud.banner(t("ban.record"), "gold", "", 4);
        sfx.fanfare();
      }
      if (!m && bestAtStart > 0 && !passed.best) m = {
        key: "b",
        icon: ICONS.star,
        color: UI.gold,
        text: `${t(mode === "daily" ? "mark.today" : "mark.best")} ${formatNumber(bestAtStart)}`
      };
      if (m?.key !== mark?.key) hud.mark(m);
      mark = m;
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
        sfx.loops(0, 0);
        hud.show(false);
        screens.offer(ADS.offerTime);
      } else finishRun();
    }
    async function acceptOffer() {
      if (state !== "offer" || adBusy) return;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const earned = await runAd(() => platform.showRewarded("heat_push"));
      if (state !== "offer") return;
      if (!earned || !run.revive()) {
        finishRun();
        return;
      }
      state = "play";
      acc = 0;
      slowT = 0;
      shake = 0;
      slowDone = false;
      input?.reset();
      screens.hide();
      hud.show(true);
      mark = null;
      handle(run.events);
      run.events.length = 0;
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
      hud.hint("");
      sfx.loops(0, 0);
      const save = store.data, s = run.stats;
      const r = {
        score: run.score,
        shaft: run.n,
        shafts: s.shafts,
        gems: s.gems,
        bestLead: s.bestLead,
        time: run.t,
        reason: run.reason || "lava",
        stats: s,
        daily: mode === "daily"
      };
      const res = recordRun(save, r);
      const rewards = applyRun(save, {
        ...s,
        score: run.score,
        finds: s.fossils.map((f) => findOf(f.world, f.roll))
      });
      const duel = mode === "daily" ? {
        ...recordDaily(save, r, day, rival),
        rival
      } : firstRound ? null : recordRival(save, run.score);
      if (mode === "daily") res.newBest = duel.newBest;
      roundFinished(ads, run.revived);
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
      let tip = null;
      if (run.reason === "dark") tip = "tip.lamp";
      else if (run.reason === "worm") tip = "tip.dyn";
      else if (run.safetyAtCore !== void 0 && run.safetyAtCore < 1.15) tip = "tip.straight";
      else if (run.n < 8) tip = [
        "tip.boulder",
        "tip.way",
        "tip.straight"
      ][Math.floor(Math.random() * 3)];
      screens.over({
        ...r,
        best: mode === "daily" ? duel.best : save.best.score,
        newBest: res.newBest,
        duel,
        canDouble: adsAvailable(platform) && mayDouble(ads, mode, rewards.coins, firstRound),
        tip: rewards.finds.length + rewards.unlocked.length + rewards.missions.length + (rewards.streak ? 1 : 0) > 1 ? null : tip,
        rewards,
        goal: mode === "daily" ? null : nextGoal(save, r)
      });
    }
    function togglePause() {
      if (state === "play") {
        state = "paused";
        sfx.loops(0, 0);
        audio.setPaused(true);
        screens.pause();
      } else if (state === "paused") resume();
    }
    function resume() {
      if (state !== "paused") return;
      state = "play";
      input?.reset();
      audio.setPaused(sdkPaused);
      screens.hide();
    }
    function icon(kind) {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 92;
      const c = cv.getContext("2d");
      c.translate(46, 46);
      const P = WORLD.garden.stone;
      if (kind === "boulder") {
        c.scale(42, 42);
        drawBoulder(c, {
          id: 0,
          x: 0,
          y: 0,
          state: "rest",
          rot: 0.4,
          heat: 0,
          hp: 1
        }, 0.95, 0, P);
      } else if (kind === "beetle") {
        c.scale(56, 56);
        drawBeetle(c, 0, 0, 0, 0);
      } else if (kind === "crawler") {
        c.scale(30, 30);
        drawCrawler(c, {
          x: 0,
          y: 0,
          dir: 1,
          t: 0
        }, 0);
      } else if (kind === "worm") {
        c.scale(34, 34);
        drawWorm(c, {
          x: 0,
          y: 0,
          a: 0,
          body: [],
          state: "hunt",
          lungeT: 0
        }, 0);
      } else {
        c.fillStyle = kind === "gas" ? "#9bdc4a" : kind === "vein" ? "#ff6a14" : "#d8a040";
        c.strokeStyle = "#1f0f12";
        c.lineWidth = 5;
        for (let k = 0; k < 2; k++) for (const [x, y, r] of [
          [
            -14,
            6,
            20
          ],
          [
            14,
            10,
            18
          ],
          [
            2,
            -12,
            21
          ]
        ]) {
          c.beginPath();
          c.arc(x, y, r + (k ? 0 : 3), 0, 7);
          if (k) c.fill();
          else c.stroke();
        }
      }
      return cv;
    }
    function introduce(n) {
      if (typeof document === "undefined") return false;
      const kind = Object.keys(FROM).find((k) => FROM[k] === n);
      if (!kind) return false;
      hud.card(icon(kind), t("new." + kind), t(`new.${kind}.t`));
      return true;
    }
    function handle(events) {
      const P = WORLD[run.shaft.world], soil = [
        P.soil[0],
        P.rim,
        P.speck[0]
      ];
      for (const e of events) {
        switch (e.type) {
          case "shaft": {
            music.setWorld(worldOf(e.n));
            music.setScene("dig");
            hud.tallyOff();
            const w = worldOf(e.n), fresh = !e.retry && (e.n === 1 || worldOf(e.n - 1) !== w);
            if (!run.tutorial || e.n > 1) hud.banner(e.retry ? t("ban.retry") : t("ban.shaft", {
              n: e.n
            }), e.boss ? "hot" : "", fresh ? run.daily && e.n === 1 ? t("daily.title") : t("world." + w) : "", 4);
            if (!e.retry) introduce(e.n);
            retry = e.retry;
            slowDone = false;
            arrows = [];
            break;
          }
          case "dig":
            sfx.crumb();
            digFx = Math.min(1, digFx + 0.5);
            particles.crumbs(e.x, e.y, soil, Math.min(3, 1 + (e.n >> 1)), 4.5, run.mole.a);
            if (tut) tut.dug += e.n;
            break;
          case "grind":
            sfx.grind();
            particles.spark(e.x, e.y, "#ffe58a", 3, 6);
            break;
          case "gem": {
            const c = GEM[e.gem];
            sfx.gem(e.chain | 0);
            particles.spark(e.x, e.y, c[0], 9, 7);
            particles.ring(e.x, e.y, c[1], 0.9);
            particles.text(e.x, e.y - 0.7, "+" + formatNumber(e.pts) + (e.chain > 1 ? ` \xD7${e.chain}` : ""), c[0], 0.55 + Math.min(0.3, e.chain * 0.03));
            light(e.x, e.y, 2, 0.3);
            break;
          }
          case "chest":
            sfx.chest();
            particles.confetti(e.x, e.y, 26);
            particles.text(e.x, e.y - 0.9, "+" + formatNumber(e.pts), "#ffd23f", 0.95, 1.1);
            light(e.x, e.y, 4, 0.7);
            vibrate(20);
            break;
          case "fossil":
            sfx.fossil();
            particles.spark(e.x, e.y, "#fff1d6", 18, 6);
            particles.ring(e.x, e.y, "#fff1d6", 1.6, 0.5);
            particles.text(e.x, e.y - 0.9, "+" + formatNumber(e.pts), "#fff1d6", 0.85, 1.1);
            light(e.x, e.y, 4, 0.7);
            break;
          // what it was is told on the end screen
          case "crystal":
            sfx.crystal();
            particles.spark(e.x, e.y, "#5ff0e0", 20, 9);
            particles.ring(e.x, e.y, "#5ff0e0", 2.6, 0.5);
            light(e.x, e.y, 7, 0.8);
            break;
          case "gotDynamite":
            sfx.pick();
            particles.ring(e.x, e.y, "#ff5a48", 1.2);
            particles.text(e.x, e.y - 0.8, "+1", "#ff8a6a", 0.8);
            break;
          case "drop":
            sfx.fuse();
            store.data.tutorial.dyn = true;
            hud.hint("");
            break;
          case "noDynamite":
            sfx.empty();
            break;
          case "boom":
            sfx.boom(e.kind === "gas" ? 0.7 : 1);
            particles.smoke(e.x, e.y, e.kind === "gas" ? "#c8f07a" : "#ffb35a", 16, 0.9, 6);
            particles.spark(e.x, e.y, "#fff2a0", 26, 13);
            particles.crumbs(e.x, e.y, soil, 16, 10);
            particles.ring(e.x, e.y, "#fff2a0", e.r * 1.1, 0.35);
            light(e.x, e.y, 7, 0.4);
            addShake(0.55);
            addFlash(0.18);
            vibrate(40);
            break;
          case "hiss":
            sfx.hiss();
            break;
          case "shake":
            sfx.creak();
            particles.crumbs(e.x, e.y + 0.9, soil, 6, 2);
            break;
          case "land":
            sfx.thud(0.8);
            particles.crumbs(e.x, e.y, soil, 10, 5);
            addShake(0.2);
            break;
          case "shatter":
            sfx.crash();
            particles.crumbs(e.x, e.y, [
              P.stone[0],
              P.stone[1]
            ], 18, 7);
            addShake(0.2);
            break;
          case "bonk":
            sfx.bonk();
            particles.spark(e.x, e.y - 0.5, "#fff", 8, 5);
            addShake(0.35);
            vibrate(50);
            break;
          case "plug":
            sfx.plug();
            hud.banner(t("ban.plug"), "gold");
            particles.text(e.x, e.y - 1.2, "+" + formatNumber(e.pts), "#ffd23f", 1, 1.2);
            particles.smoke(e.x, e.y + 0.6, "#d8c0b0", 12, 0.8, 4);
            renderer.mood("joy", 1.2);
            addShake(0.4);
            break;
          case "vein":
            particles.ember(e.x, e.y, 6);
            break;
          case "cool":
            sfx.cool();
            particles.smoke(e.x, e.y, "#c8b8b0", 8, 0.6, 1.5);
            break;
          case "core":
            sfx.core();
            music.setScene("home");
            renderer.squash(0.25);
            particles.ring(e.x, e.y, "#ffd23f", 3.4, 0.6);
            particles.spark(e.x, e.y, "#ffd23f", 34, 12);
            light(e.x, e.y, 9, 1.2);
            addFlash(0.2);
            addShake(0.3);
            vibrate(40);
            run.safetyAtCore = run.safety();
            break;
          case "lampOut":
            sfx.lampOut();
            hud.banner(t("ban.lampOut"), "hot");
            break;
          case "lampLow":
            sfx.lampLow();
            break;
          case "flee":
            sfx.alarm();
            music.setScene("flee");
            addShake(0.8);
            vibrate(90);
            if (e.core) hud.banner(t("ban.flee"), "hot");
            particles.ember(e.x, e.y, 14);
            break;
          case "geyser":
            sfx.geyser();
            particles.ember(e.x, e.y, 26);
            particles.smoke(e.x, e.y, "#ffb35a", 14, 0.8, 5);
            addShake(0.5);
            vibrate(50);
            break;
          case "helmet":
            sfx.helmet();
            hud.banner(t("ban.helmet"), "hot");
            renderer.squash(0.3);
            slow(0.35, 0.35);
            particles.crumbs(e.x, e.y - 0.6, [
              "#ffd23f",
              "#d89a10",
              "#fff"
            ], 16, 9);
            particles.ember(e.x, e.y, 20);
            addFlash(0.25);
            addShake(0.7);
            vibrate(100);
            break;
          case "worm":
            sfx.roar();
            music.setBoss(true);
            hud.banner(t("ban.worm"), "hot");
            addShake(0.8);
            vibrate(100);
            break;
          case "wormRoar":
            sfx.roar();
            addShake(0.3);
            break;
          case "wormHit":
            sfx.boom(0.8);
            hud.banner(t("ban.wormHit"), "gold");
            particles.text(e.x, e.y - 1.2, "+" + formatNumber(e.pts), "#ffd23f", 1, 1.2);
            particles.ember(e.x, e.y, 26);
            slow(0.25, 0.4);
            break;
          case "wormDig":
            sfx.chomp();
            particles.crumbs(e.x, e.y, soil, 5, 5);
            break;
          case "beetle":
          case "crawler":
            sfx.chitter();
            break;
          case "fill":
            particles.crumbs(e.x, e.y, soil, 2, 2);
            break;
          case "bump":
            sfx.bonk();
            addShake(0.3);
            vibrate(40);
            break;
          case "squash":
            sfx.squash();
            particles.spark(e.x, e.y, "#c8f07a", 10, 6);
            if (e.pts) particles.text(e.x, e.y - 0.6, "+" + formatNumber(e.pts), "#c8f07a", 0.7);
            break;
          case "home": {
            music.setScene("home");
            sfx.loops(0, 0);
            const good = e.hasCore;
            if (good) {
              sfx.home(e.close);
              particles.confetti(run.mole.x, -0.5, e.boss || e.close ? 90 : 46);
              vibrate(30);
            } else sfx.sad();
            const rows = [];
            if (e.loot) rows.push([
              t("home.loot"),
              e.loot
            ]);
            if (e.core) rows.push([
              t("home.core"),
              e.core
            ]);
            if (e.boss) rows.push([
              t("home.worm"),
              e.boss
            ]);
            if (e.lead) rows.push([
              t("home.lead", {
                s: e.leadTime.toFixed(1)
              }),
              e.lead
            ]);
            hud.hint("");
            hud.tally(!good ? t("home.none") : e.boss ? t("home.boss") : e.close ? t("home.close") : t("home.done"), rows, !good ? t("home.lostHelmet") : e.helmetBack ? t("home.helmetBack") : "", !good);
            if (tut && good) {
              tut = null;
              store.data.tutorial.done = true;
              store.save();
            }
            break;
          }
          case "over":
            sfx.over();
            music.setScene("over");
            hud.tallyOff();
            hud.hint("");
            hud.hand(null);
            if (e.reason !== "dark") {
              slow(0.9, 0.3);
              particles.ember(e.x, e.y, 40);
              particles.smoke(e.x, e.y, "#5a4a48", 16, 0.9, 3);
              addShake(0.8);
            }
            vibrate(150);
            break;
          case "revive":
            sfx.geyser();
            music.setScene("flee");
            hud.banner(t("ban.revive"), "gold");
            particles.ember(e.x, e.y, 40);
            particles.ring(e.x, e.y, "#fff2a0", 5, 0.7);
            break;
          default:
        }
      }
    }
    function tutorial(dt) {
      if (!tut) return;
      tut.t += dt;
      const m = run.mole, p = renderer.toScreen(m.x, m.y);
      if (tut.step === "drag") {
        hud.hand("down", p.x + (isTouch() ? 0 : 60), p.y + 74, isTouch() ? t("tut.drag") : t("tut.keys"));
        if (tut.dug > 16) {
          tut.step = "core";
          tut.t = 0;
          hud.hand(null);
          hud.hint(t("tut.core"), 5);
        }
      } else if (tut.step === "core") {
        if (run.phase === "flee") {
          tut.step = "out";
          tut.t = 0;
          hud.hint("");
          hud.hand("up", p.x + 60, p.y + 60, "");
        }
      } else if (tut.step === "out") {
        hud.hand(tut.t < 3.5 && run.phase === "flee" ? "up" : null, p.x + 70, p.y + 60, "");
        if (run.phase !== "flee") hud.hand(null);
      }
    }
    function dynamiteHint() {
      if (store.data.tutorial.dyn || run.n < 2 || run.dynamite < 1 || run.phase !== "dig") return;
      if (run.mole.y > 6) hud.hint(t(isTouch() ? "tut.tap" : "tut.space"), 3.6, () => {
        store.data.tutorial.dyn = true;
      });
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
      while (acc >= STEP && steps < 6) {
        acc -= STEP;
        steps++;
        const inp = bot && autopilot ? bot.input(run, STEP) : input ? input.read(renderer.toWorld, run.mole) : {
          dx: 0,
          dy: 0,
          dyn: false
        };
        run.step(STEP, inp);
        handle(run.events);
      }
      if (acc > STEP * 4) acc = 0;
      const m = run.mole;
      particles.update(dt * scale);
      for (let i = lights.length - 1; i >= 0; i--) {
        const l = lights[i];
        l.age += dt;
        l.a = 1 - l.age / l.life;
        if (l.a <= 0) lights.splice(i, 1);
      }
      shake = Math.max(0, shake - dt * 2.4);
      flash = Math.max(0, flash - dt * 1.2);
      let near = 0;
      if (run.phase === "flee") {
        const d = run.worm && run.worm.state !== "wait" ? Math.hypot(run.worm.x - m.x, run.worm.y - m.y) - 1 : run.lavaY - m.y;
        near = Math.max(0, Math.min(1, 1 - (d - 1) / 8));
      }
      heat += (near - heat) * Math.min(1, dt * 4);
      music.setHeat(heat);
      if (run.phase === "flee" && Math.random() < dt * (6 + heat * 26)) {
        const w = renderer.size.w / renderer.size.s;
        particles.ember(m.x + (Math.random() - 0.5) * w * 0.8, m.y + 3 + Math.random() * 6, 1);
      }
      if (run.phase === "flee" && !slowDone && m.y < 1.4 && heat > 0.45) {
        slowDone = true;
        slow(0.55, 0.4);
      }
      digFx = Math.max(0, digFx - dt * 5);
      sfx.loops(run.phase === "dig" || run.phase === "flee" ? digFx : 0, run.phase === "flee" ? 0.25 + heat * 0.75 : 0, m.hard);
      const tr = TRAILS[renderer.look.trail];
      if (tr && m.moving && Math.random() < dt * 26) particles.spark(m.x - Math.cos(m.a) * 0.6, m.y - Math.sin(m.a) * 0.6, tr[Math.random() * tr.length | 0], 1, 1.5);
      arrowT -= dt;
      if (run.phase === "flee") {
        if (arrowT <= 0) {
          arrowT = 0.12;
          arrows = run.wayHome(30);
        }
      } else arrows.length = 0;
      hud.set(run, dt);
      tutorial(dt);
      dynamiteHint();
      marks();
      if (run.isOver()) ended();
    }
    function irisNow() {
      if (!run || state === "title") return 1;
      if (run.phase === "home") return Math.max(0, Math.min(1, (HOME_TIME - run.phaseT) / 0.38));
      if (run.phase === "dig" && run.shaftT < 0.4 && (run.n > 1 || retry)) return run.shaftT / 0.4;
      return 1;
    }
    function render() {
      if (!renderer.size.w) return;
      if (state === "title" || !run) {
        renderer.title({
          time
        });
        return;
      }
      const s = shake * shake * 0.35;
      renderer.render(run, {
        time,
        dt: state === "play" ? 1 / 60 : 0,
        particles,
        lights,
        arrows,
        shake: s > 2e-3 ? {
          x: Math.sin(time * 71) * s,
          y: Math.cos(time * 59) * s
        } : null,
        flash,
        heat: run.phase === "flee" || run.phase === "over" ? heat : 0,
        iris: irisNow()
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
      setInput(i) {
        input = i;
      },
      showTitle,
      play,
      resume,
      togglePause,
      advance,
      render,
      measure,
      restart: () => {
        if (state === "over") leaveOver(() => play(mode));
        else play(mode);
      },
      toMenu: () => {
        if (state === "over") leaveOver(showTitle);
        else showTitle();
      },
      acceptOffer,
      declineOffer,
      doubleCoins,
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
      setAutopilot(v) {
        autopilot = !!v;
        if (autopilot && run) bot = createBot("good", run.seed);
        return autopilot;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/MAGMOLE/src/main.js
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
    const isTouch = () => matchMedia("(pointer: coarse)").matches;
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
      app.querySelector(".screens").innerHTML = `<section class="screen message"><div class="board">${t("nocanvas")}</div></section>`;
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
      onDaily: () => game.play("daily"),
      onOffer: (yes) => yes ? game.acceptOffer() : game.declineOffer(),
      onDouble: () => game.doubleCoins(),
      onAgain: () => game.restart(),
      onResume: () => game.resume(),
      onRestart: () => game.restart(),
      onMenu: () => game.toMenu(),
      onRecord: () => sfx.fanfare(),
      onCount: (k) => sfx.count(k),
      getSave: () => store.data,
      onGo: (k) => {
        delete store.data.seen[k];
        store.save();
        screens[k]();
      },
      onBuy: (id) => {
        const ok = buyWorkshop(store.data, id);
        if (ok) {
          sfx.fanfare();
          store.save(0);
        }
        return ok;
      },
      onEquip: (id) => {
        if (equip(store.data.cosmetics, id)) {
          renderer.setLook(lookOf(store.data.cosmetics));
          sfx.pick();
          store.save();
        }
      },
      portrait: (cv, look, time, mood) => renderer.portrait(cv, look || lookOf(store.data.cosmetics), time, mood),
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
      onLevelUp: () => sfx.fanfare(),
      getSettings: () => ({ ...store.data.settings }),
      onSetting: (key, value) => {
        const s = store.data.settings;
        s[key] = value;
        if (key === "music" || key === "sfx") audio.setVolumes(s.music, s.sfx);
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
    let input = null;
    const hud = createHud(app, { onPause: () => game.togglePause(), onDynamite: () => {
      if (game.playing) input.dynamite();
    } });
    const particles = createParticles();
    const params = new URLSearchParams(location.search);
    game = createGame({ app, platform, store, audio, music, sfx, renderer, particles, screens, hud, isTouch, reducedMotion, autopilot: !platform.isPlayables && params.get("autopilot") === "1" });
    input = createInput(app, {
      onAnyPress: () => audio.unlock(),
      mode: () => store.data.settings.controls,
      active: () => game.playing,
      onStick: (s) => hud.stick(s && game.playing ? s : null),
      onEnter: () => screens.primary()?.click(),
      onPause: () => {
        if (screens.current === "settings" && game.paused) screens.pause();
        else game.togglePause();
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
      window.__magmole = debugApi = {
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
        // play on with the bot until f(run) is true, then show a calm picture
        until: (f, max = 4e4) => {
          for (let i = 0; i < max && game.state === "play" && !f(game.run); i++) game.advance(1 / 60);
          renderer.snapCam();
          game.render();
          const r = game.run;
          return [game.state, r && r.phase, r && r.n, r && r.score];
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
