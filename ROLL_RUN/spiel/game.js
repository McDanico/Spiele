// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/meta/cosmetics.js
  var hex = (h) => [
    parseInt(h.slice(1, 3), 16) / 255,
    parseInt(h.slice(3, 5), 16) / 255,
    parseInt(h.slice(5, 7), 16) / 255
  ];
  var RARITY = {
    common: {
      price: 150,
      color: "#9fe8ff"
    },
    rare: {
      price: 400,
      color: "#5f9bff"
    },
    epic: {
      price: 900,
      color: "#c56bff"
    },
    legendary: {
      price: 2e3,
      color: "#ffcf3d"
    }
  };
  var STRIPES_H = (cols, weights) => (p) => {
    const t2 = (1 - p[1]) / 2;
    const w = weights || cols.map(() => 1), sum = w.reduce((a, b) => a + b, 0);
    let acc = 0;
    for (let i = 0; i < cols.length; i++) {
      acc += w[i] / sum;
      if (t2 <= acc) return cols[i];
    }
    return cols[cols.length - 1];
  };
  var STRIPES_V = (cols) => (p) => {
    const a = (Math.atan2(p[2], p[0]) / Math.PI + 1) / 2;
    return cols[Math.floor(a * 2 % 1 * cols.length) % cols.length];
  };
  var CROSS = (bg, fg, inner = null, offset = -0.35) => (p) => {
    const nx = Math.cos(offset), nz = -Math.sin(offset);
    const d = Math.min(Math.abs(p[1]), Math.abs(p[0] * nx + p[2] * nz));
    if (inner && d < 0.07) return inner;
    return d < (inner ? 0.17 : 0.13) ? fg : bg;
  };
  var PLUS = (bg, fg) => (p) => {
    const f = Math.abs(p[2]) > 0.55 && (Math.abs(p[1]) < 0.11 && Math.abs(p[0]) < 0.33 || Math.abs(p[0]) < 0.11 && Math.abs(p[1]) < 0.33);
    return f ? fg : bg;
  };
  var DISC = (bg, fg) => (p) => Math.abs(p[2]) > 0.8 ? fg : bg;
  var BANDS = (a, b) => (p) => {
    const j = Math.floor((Math.atan2(p[2], p[0]) / Math.PI + 1) / 2 * 8);
    return j % 2 === 0 !== p[1] < 0 ? a : b;
  };
  var SOLID_RING = (base, ring) => (p) => Math.abs(p[1]) < 0.12 ? ring : base;
  var DOTS = (bg, dot) => (p) => {
    const h = Math.sin(p[0] * 91.7 + p[1] * 47.3 + p[2] * 13.1) * 43758.5;
    return h - Math.floor(h) > 0.93 ? dot : bg;
  };
  var RAINBOW = (p) => {
    const cols = [
      "#ff3d6e",
      "#ff9a3d",
      "#ffe14d",
      "#5dff7a",
      "#39f3ff",
      "#7b6bff",
      "#d65cff"
    ].map(hex);
    return cols[Math.min(cols.length - 1, Math.floor((1 - p[1]) / 2 * cols.length))];
  };
  var C = {
    black: hex("#1a1a1a"),
    red: hex("#e8202a"),
    gold: hex("#ffcc00"),
    white: hex("#f4f4f4"),
    blue: hex("#1f49c7"),
    green: hex("#11924a"),
    orange: hex("#ff8a1f"),
    yellow: hex("#ffd500"),
    sky: hex("#2f7bd8"),
    navy: hex("#123a8c")
  };
  var ball = (id, rarity, pattern, glow = 0.35, extra = {}) => ({
    id: "ball." + id,
    kind: "ball",
    rarity,
    pattern,
    glow,
    ...extra
  });
  var nation = (code2, pattern) => ball("nation." + code2, "rare", pattern, 0.28, {
    nation: code2
  });
  var BALLS = [
    ball("classic", "common", BANDS(hex("#ff8c38"), hex("#ffd36b")), 0.45, {
      free: true
    }),
    ball("cyan", "common", SOLID_RING(hex("#1fc8e8"), hex("#e9ffff")), 0.5),
    ball("magenta", "common", SOLID_RING(hex("#e83dc4"), hex("#ffe0fa")), 0.5),
    ball("lime", "common", BANDS(hex("#6bff4d"), hex("#1f8a3a")), 0.45),
    ball("ice", "rare", DOTS(hex("#bff4ff"), hex("#ffffff")), 0.6),
    ball("lava", "rare", STRIPES_H([
      hex("#2a0a05"),
      hex("#ff5a1f"),
      hex("#2a0a05"),
      hex("#ffb21a"),
      hex("#2a0a05")
    ]), 0.55),
    ball("chrome", "rare", STRIPES_H([
      hex("#e8eef5"),
      hex("#8c97a8"),
      hex("#f8fbff"),
      hex("#6b7487")
    ]), 0.3),
    ball("galaxy", "epic", DOTS(hex("#2a0f5a"), hex("#fff6c8")), 0.55, {
      minLevel: 5
    }),
    ball("rainbow", "epic", RAINBOW, 0.55, {
      minLevel: 5
    }),
    ball("gold", "legendary", SOLID_RING(hex("#ffc83d"), hex("#fff6c8")), 0.8, {
      minLevel: 10
    }),
    ball("plasma", "legendary", STRIPES_V([
      hex("#ff3dd8"),
      hex("#39f3ff"),
      hex("#ffffff")
    ]), 0.9, {
      minLevel: 12
    }),
    // nations (simple flags, no emblems)
    nation("de", STRIPES_H([
      C.black,
      C.red,
      C.gold
    ])),
    nation("at", STRIPES_H([
      C.red,
      C.white,
      C.red
    ])),
    nation("ch", PLUS(C.red, C.white)),
    nation("fr", STRIPES_V([
      C.navy,
      C.white,
      C.red
    ])),
    nation("it", STRIPES_V([
      C.green,
      C.white,
      C.red
    ])),
    nation("nl", STRIPES_H([
      C.red,
      C.white,
      C.navy
    ])),
    nation("be", STRIPES_V([
      C.black,
      C.yellow,
      C.red
    ])),
    nation("pl", STRIPES_H([
      C.white,
      C.red
    ])),
    nation("ua", STRIPES_H([
      C.sky,
      C.yellow
    ])),
    nation("ie", STRIPES_V([
      C.green,
      C.white,
      C.orange
    ])),
    nation("es", STRIPES_H([
      C.red,
      C.yellow,
      C.red
    ], [
      1,
      2,
      1
    ])),
    nation("se", CROSS(C.sky, C.yellow)),
    nation("fi", CROSS(C.white, C.navy)),
    nation("dk", CROSS(C.red, C.white)),
    nation("no", CROSS(C.red, C.white, C.navy)),
    nation("jp", DISC(C.white, C.red)),
    nation("ng", STRIPES_V([
      C.green,
      C.white,
      C.green
    ]))
  ];
  var trail = (id, rarity, colors, extra = {}) => ({
    id: "trail." + id,
    kind: "trail",
    rarity,
    colors: colors.map(hex),
    ...extra
  });
  var TRAILS = [
    trail("classic", "common", [
      "#ff9a3d"
    ], {
      free: true
    }),
    trail("cyan", "common", [
      "#39f3ff"
    ]),
    trail("pink", "common", [
      "#ff4df2"
    ]),
    trail("lime", "common", [
      "#7dff6b"
    ]),
    trail("comet", "rare", [
      "#ffffff"
    ]),
    trail("duo", "rare", [
      "#39f3ff",
      "#ff4df2"
    ]),
    trail("rainbow", "epic", [
      "#ff3d6e",
      "#ffe14d",
      "#5dff7a",
      "#39f3ff",
      "#d65cff"
    ], {
      minLevel: 5
    }),
    trail("gold", "legendary", [
      "#ffd23d",
      "#fff6c8",
      "#ffd23d"
    ], {
      minLevel: 10
    })
  ];
  var fx = (id, rarity, colors, extra = {}) => ({
    id: "fx." + id,
    kind: "fx",
    rarity,
    colors: colors.map(hex),
    ...extra
  });
  var EFFECTS = [
    fx("classic", "common", [
      "#ffd36b",
      "#ff9a3d"
    ], {
      free: true
    }),
    fx("ice", "rare", [
      "#e9ffff",
      "#7fe8ff"
    ]),
    fx("fire", "rare", [
      "#ff5a1f",
      "#ffd21f"
    ]),
    fx("confetti", "epic", [
      "#ff3d6e",
      "#ffe14d",
      "#5dff7a",
      "#39f3ff",
      "#d65cff"
    ], {
      minLevel: 4
    }),
    fx("pixel", "epic", [
      "#7dff6b",
      "#39f3ff"
    ], {
      minLevel: 6
    }),
    fx("stardust", "legendary", [
      "#fff6c8",
      "#c56bff",
      "#39f3ff"
    ], {
      minLevel: 10
    })
  ];
  var CATALOG = [
    ...BALLS,
    ...TRAILS,
    ...EFFECTS
  ];
  var byId = (id) => CATALOG.find((c) => c.id === id);
  var priceOf = (item) => item.price ?? RARITY[item.rarity].price;
  var DEFAULT_EQUIPPED = {
    ball: "ball.classic",
    trail: "trail.classic",
    fx: "fx.classic"
  };
  function ensureCosmetics(c) {
    if (!Array.isArray(c.owned)) c.owned = [];
    for (const item of CATALOG) if (item.free && !c.owned.includes(item.id)) c.owned.push(item.id);
    c.owned = c.owned.filter((id) => byId(id));
    if (!c.equipped || typeof c.equipped !== "object") c.equipped = {
      ...DEFAULT_EQUIPPED
    };
    for (const k of Object.keys(DEFAULT_EQUIPPED)) {
      if (!c.owned.includes(c.equipped[k])) c.equipped[k] = DEFAULT_EQUIPPED[k];
    }
    return c;
  }
  function shopState(save, item, level) {
    if (save.cosmetics.owned.includes(item.id)) return "owned";
    if (item.minLevel && level < item.minLevel) return "level";
    return save.wallet.coins >= priceOf(item) ? "buy" : "coins";
  }
  function buy(save, id, level) {
    const item = byId(id);
    if (!item || shopState(save, item, level) !== "buy") return false;
    save.wallet.coins -= priceOf(item);
    save.stats.bought = (save.stats.bought || 0) + 1;
    save.cosmetics.owned.push(id);
    save.cosmetics.equipped[item.kind] = id;
    return true;
  }
  function equip(save, id) {
    const item = byId(id);
    if (!item || !save.cosmetics.owned.includes(id)) return false;
    save.cosmetics.equipped[item.kind] = id;
    return true;
  }
  function skinFor(save) {
    const eq = save.cosmetics.equipped;
    const b = byId(eq.ball) || BALLS[0], t2 = byId(eq.trail) || TRAILS[0], f = byId(eq.fx) || EFFECTS[0];
    return {
      pattern: b.pattern,
      glow: b.glow,
      trail: t2.colors,
      fx: f.colors,
      ballId: b.id
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/meta/save.js
  var SAVE_VERSION = 3;
  var SAVE_BUDGET = 64 * 1024;
  function defaultSave() {
    return {
      v: SAVE_VERSION,
      settings: {
        music: 0.7,
        sfx: 0.9,
        haptics: true,
        calm: false,
        lang: "auto",
        quality: "auto",
        swipeJump: true,
        tapJump: true,
        rival: true,
        debug: false
      },
      best: {
        score: 0,
        distance: 0,
        combo: 1,
        coins: 0
      },
      top: [],
      stats: {
        runs: 0,
        playTime: 0,
        nearMisses: 0,
        perfects: 0,
        edgeTime: 0,
        coins: 0,
        jumps: 0,
        bought: 0,
        deaths: {
          edge: 0,
          gap: 0,
          block: 0
        }
      },
      tutorial: {
        runs: 0,
        jumped: false,
        steered: false
      },
      legacy: null,
      // since v2: rewards (phase 2)
      wallet: {
        coins: 0
      },
      profile: {
        xp: 0
      },
      cosmetics: {
        owned: [],
        equipped: {
          ...DEFAULT_EQUIPPED
        }
      },
      missions: {
        date: "",
        list: [],
        allDone: false
      },
      streak: {
        count: 0,
        best: 0,
        last: "",
        doubled: ""
      },
      achievements: {
        unlocked: {}
      },
      medals: {
        bronze: 0,
        silver: 0,
        gold: 0
      },
      boxes: {
        runs: 0,
        opened: 0
      },
      seen: {
        shop: false,
        missions: false,
        daily: false,
        boards: false
      },
      // since v3: competition (phase 3)
      daily: {
        date: "",
        best: 0,
        attempts: 0,
        ghost: "",
        beat: {
          easy: false,
          medium: false,
          hard: false
        },
        times: []
      },
      dailyStats: {
        days: 0,
        lastDate: "",
        beat: {
          easy: 0,
          medium: 0,
          hard: 0
        },
        bestEver: 0
      },
      recent: [],
      record: {
        seed: 0,
        score: 0,
        ghost: ""
      }
    };
  }
  var isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  var MIGRATIONS = {
    // v2 → v3: competition. New fields start empty (defaults); nothing to convert.
    2: (data) => data,
    // v1 → v2: rewards arrive. Coins collected so far go into the wallet, and runs
    // already played count as experience, so nobody starts from zero again.
    1: (data) => {
      const st = isObject(data.stats) ? data.stats : {};
      const num = (v) => Number.isFinite(v) ? v : 0;
      data.wallet = {
        coins: Math.floor(num(st.coins))
      };
      data.profile = {
        xp: Math.floor(num(st.runs) * 40 + num(st.nearMisses) * 2)
      };
      return data;
    }
  };
  function fromVersion0(raw) {
    const data = {
      v: 1
    };
    if (isObject(raw) && ("bestDistance" in raw || "bank" in raw || "bestByBuild" in raw)) {
      const n = (x) => Number.isFinite(Number(x)) ? Math.max(0, Math.floor(Number(x))) : 0;
      let bestScore = 0;
      if (isObject(raw.bestByBuild)) for (const v of Object.values(raw.bestByBuild)) bestScore = Math.max(bestScore, n(v));
      data.legacy = {
        bestDistance: n(raw.bestDistance),
        bestScore,
        credits: n(raw.bank)
      };
    }
    return data;
  }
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
  function migrate(raw) {
    let data = isObject(raw) ? raw : {};
    let v = Number.isInteger(data.v) ? data.v : 0;
    if (v <= 0) {
      data = fromVersion0(data);
      v = 1;
    }
    while (v < SAVE_VERSION && MIGRATIONS[v]) {
      data = MIGRATIONS[v](data);
      v++;
    }
    const out = mergeDefaults(defaultSave(), data);
    out.v = Math.max(SAVE_VERSION, v);
    out.top = out.top.filter((e) => isObject(e) && Number.isFinite(e.s)).slice(0, 10);
    ensureCosmetics(out.cosmetics);
    if (!Array.isArray(out.missions.list)) out.missions.list = [];
    if (!isObject(out.achievements.unlocked)) out.achievements.unlocked = {};
    return out;
  }
  function serialize(data) {
    const str = JSON.stringify(data);
    if (typeof str.isWellFormed === "function" && !str.isWellFormed()) throw new Error("save not well-formed");
    return str;
  }
  function countRun(save, run) {
    const st = save.stats;
    st.runs++;
    st.playTime += run.time;
    st.nearMisses += run.stats.nearMisses;
    st.perfects += run.stats.perfects;
    st.edgeTime += run.stats.edgeTime;
    st.coins += run.coins;
    st.jumps += run.stats.jumps;
    if (run.death && st.deaths[run.death.cause] !== void 0) st.deaths[run.death.cause]++;
    save.tutorial.runs++;
  }
  function recordRun(save, run, now = Date.now(), ghost = "") {
    const score = Math.floor(run.score), metres = Math.floor(run.highZ);
    const newBest = score > save.best.score;
    save.best.score = Math.max(save.best.score, score);
    save.best.distance = Math.max(save.best.distance, metres);
    save.best.combo = Math.max(save.best.combo, run.combo.best);
    save.best.coins = Math.max(save.best.coins, run.coins);
    countRun(save, run);
    if (newBest) save.record = {
      seed: run.seed,
      score,
      ghost: ghost || ""
    };
    save.recent.unshift({
      s: score,
      m: metres,
      t: now
    });
    save.recent = save.recent.slice(0, 30);
    let rank = 0;
    if (score > 0) {
      save.top.push({
        s: score,
        m: metres,
        d: Math.floor(now / 864e5) * 864e5
      });
      save.top.sort((a, b) => b.s - a.s);
      save.top = save.top.slice(0, 10);
      rank = save.top.findIndex((e) => e.s === score) + 1;
    }
    return {
      newBest,
      rank
    };
  }
  var BOT_COINS = {
    easy: 20,
    medium: 40,
    hard: 80
  };
  function recordDaily(save, run, day, botTimes, ghost = "") {
    const d = save.daily;
    if (d.date !== day) {
      save.daily = {
        date: day,
        best: 0,
        attempts: 0,
        ghost: "",
        beat: {
          easy: false,
          medium: false,
          hard: false
        },
        times: []
      };
    }
    const dd = save.daily, ds = save.dailyStats;
    countRun(save, run);
    dd.attempts++;
    if (ds.lastDate !== day) {
      ds.days++;
      ds.lastDate = day;
    }
    const time = Math.round(run.time * 100) / 100;
    const newBest = !dd.best || time < dd.best;
    if (newBest) {
      dd.best = time;
      dd.ghost = ghost || "";
    }
    ds.bestEver = ds.bestEver ? Math.min(ds.bestEver, time) : time;
    dd.times.push(time);
    dd.times.sort((a, b) => a - b);
    dd.times = dd.times.slice(0, 5);
    const beaten = [], newlyBeaten = [];
    let coins = 0;
    for (const id of [
      "easy",
      "medium",
      "hard"
    ]) {
      if (time < botTimes[id]) {
        beaten.push(id);
        if (!dd.beat[id]) {
          dd.beat[id] = true;
          ds.beat[id]++;
          coins += BOT_COINS[id];
          newlyBeaten.push(id);
        }
      }
    }
    save.wallet.coins += coins;
    const rank = 1 + [
      "easy",
      "medium",
      "hard"
    ].filter((id) => botTimes[id] <= time).length;
    return {
      time,
      newBest,
      beaten,
      newlyBeaten,
      coins,
      rank,
      best: dd.best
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
            await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/i18n/de.js
  var de_default = {
    "title.slogan": "Tempo. Kante. Deine Linie.",
    "title.tap": "Tippen zum Starten",
    "title.click": "Klicken oder Leertaste",
    "loading": "Laden \u2026",
    "hud.best": "REKORD",
    "hud.newBest": "NEUER REKORD!",
    "pop.edge": "+{n} KANTE",
    "pop.nearMiss": "NEAR MISS +{n}",
    "pop.nearMissN": "NEAR MISS x{c}",
    "pop.perfect": "PERFEKT +{n}",
    "pop.streak": "SERIE +{n}",
    "pop.combo": "KOMBO x{n}!",
    "pop.comboDown": "Kombo x{n}",
    "banner.section": "ABSCHNITT {n}",
    "banner.world": "NEUE WELT",
    "banner.record": "NEUER REKORD!",
    "banner.speed": "TEMPO {n} \u25B2",
    "world.sunset": "Sonnenuntergang",
    "world.night": "Neon-Nacht",
    "world.aurora": "Aurora",
    "world.vapor": "Vaporwave",
    "world.gold": "Gold-Rausch",
    "over.title": "ABGEST\xDCRZT",
    "over.record": "NEUER REKORD!",
    "over.score": "PUNKTE",
    "over.best": "Rekord",
    "over.toBest": "Noch {n} bis zum Rekord",
    "over.distance": "Weite",
    "over.coins": "M\xFCnzen",
    "over.combo": "Beste Kombo",
    "over.nearMisses": "Near Misses",
    "over.again": "NOCHMAL",
    "over.menu": "Men\xFC",
    "tip.edge": "Zieh den Finger zur Bahnmitte, um auf der Bahn zu bleiben.",
    "tip.gap": "L\xFCcke! Nach oben wischen zum Springen \u2013 oder die sichere Seite nehmen.",
    "tip.block": "Rote Bl\xF6cke: seitlich ausweichen. Niedrige kannst du \xFCberspringen (hochwischen).",
    "tip.high": "Hohe Bl\xF6cke kannst du nicht \xFCberspringen \u2013 nimm die L\xFCcke daneben.",
    "tip.keys": "Pfeiltasten lenken, Leertaste springt.",
    "pause.title": "PAUSE",
    "pause.resume": "WEITER",
    "pause.restart": "Neu starten",
    "pause.settings": "Einstellungen",
    "settings.title": "EINSTELLUNGEN",
    "settings.music": "Musik",
    "settings.sfx": "Effekte",
    "settings.haptics": "Vibration",
    "settings.calm": "Ruhiger Blick (weniger Wackeln und Blitze)",
    "settings.swipeJump": "Springen: nach oben wischen",
    "settings.tapJump": "Springen: Tipp mit zweitem Finger",
    "settings.quality": "Grafik",
    "settings.quality.auto": "Auto",
    "settings.quality.high": "Hoch",
    "settings.quality.medium": "Mittel",
    "settings.quality.low": "Niedrig",
    "settings.lang": "Sprache",
    "settings.lang.auto": "Wie YouTube",
    "settings.close": "FERTIG",
    "settings.on": "An",
    "settings.off": "Aus",
    "settings.debug": "Testpanel",
    "save.readonly": "Spielstand konnte nicht geladen werden \u2013 Fortschritt wird diesmal nicht gespeichert.",
    "nogl": "Dein Ger\xE4t kann die 3D-Grafik leider nicht anzeigen.",
    "a11y.pause": "Pause",
    // phase 2: rewards
    "medal.1": "BRONZE",
    "medal.2": "SILBER",
    "medal.3": "GOLD!",
    "pop.medalBonus": "+{n} ABSCHNITTS-BONUS",
    "power.shield": "SCHILD",
    "power.magnet": "MAGNET",
    "power.turbo": "KOMBO-TURBO",
    "pop.shieldSave": "GERETTET!",
    "menu.wardrobe": "Garderobe",
    "menu.missions": "Aufgaben",
    "menu.back": "ZUR\xDCCK",
    "menu.level": "Level {n}",
    "menu.new": "NEU",
    "shop.balls": "Kugeln",
    "shop.trails": "Spuren",
    "shop.fx": "Effekte",
    "shop.equipped": "Angelegt",
    "shop.equip": "Anlegen",
    "shop.level": "ab Level {n}",
    "rarity.common": "Gew\xF6hnlich",
    "rarity.rare": "Selten",
    "rarity.epic": "Episch",
    "rarity.legendary": "Legend\xE4r",
    "missions.title": "AUFGABEN",
    "missions.today": "Heute",
    "missions.done": "Geschafft!",
    "missions.reward": "+{n} M\xFCnzen",
    "missions.allDone": "Alle drei geschafft: +100 M\xFCnzen",
    "missions.streak": "Login-Serie",
    "missions.streakDay": "Tag {n}",
    "missions.achievements": "Erfolge",
    "missions.achCount": "{a} von {b}",
    "streak.toast": "Tag {d} deiner Serie: +{n} M\xFCnzen",
    "mission.nearMiss": "{t} Near Misses in einem Lauf",
    "mission.distance": "{t} m in einem Lauf",
    "mission.combo": "Kombo x{t} erreichen",
    "mission.golds": "{t}\xD7 Gold-Split in einem Lauf",
    "mission.goldSection": "Gold-Split in Abschnitt {t}",
    "mission.coins": "{t} M\xFCnzen sammeln",
    "mission.streaks": "{t} M\xFCnz-Serien in einem Lauf",
    "mission.perfects": "{t} perfekte Landungen in einem Lauf",
    "mission.edge": "{t} s Kantenritt in einem Lauf",
    "mission.powerups": "{t} Power-ups einsammeln",
    "mission.runs": "{t} L\xE4ufe spielen",
    "mission.jumps": "{t}-mal springen",
    "over.coinsEarned": "+{n} M\xFCnzen",
    "over.xp": "+{n} XP",
    "over.levelUp": "LEVEL {n}!",
    "over.medals": "Splits",
    "over.mission": "Aufgabe geschafft: {m}",
    "over.achievement": "Erfolg: {a}",
    "over.box": "\xDCberraschungskiste!",
    "over.boxCoins": "{n} M\xFCnzen",
    "over.newItem": "Neu: {i}",
    "over.newWorld": "Neue Farbwelt: {w}",
    "over.unlockMissions": "Neu freigeschaltet: Tagesaufgaben und Power-ups",
    "over.unlockShop": "Neu freigeschaltet: Garderobe und Erfolge",
    "ach.firstRun": "Erster Lauf",
    "ach.km1": "1 km in einem Lauf",
    "ach.km3": "3 km in einem Lauf",
    "ach.km6": "6 km in einem Lauf",
    "ach.km10": "10 km in einem Lauf",
    "ach.combo4": "Kombo x4",
    "ach.combo8": "Kombo x8",
    "ach.near10": "10 Near Misses in einem Lauf",
    "ach.near100": "100 Near Misses insgesamt",
    "ach.firstGold": "Erster Gold-Split",
    "ach.gold3": "3 Gold-Splits in einem Lauf",
    "ach.gold50": "50 Gold-Splits insgesamt",
    "ach.perfect5": "5 perfekte Landungen in einem Lauf",
    "ach.edge20": "20 s Kantenritt in einem Lauf",
    "ach.coins1000": "1000 M\xFCnzen gesammelt",
    "ach.minutes3": "3 Minuten \xFCberlebt",
    "ach.shield": "Vom Schild gerettet",
    "ach.level5": "Level 5",
    "ach.level10": "Level 10",
    "ach.streak7": "7 Tage am St\xFCck",
    "ach.missionsDay": "Alle Tagesaufgaben an einem Tag",
    "ach.nation": "Mit Nationen-Kugel gerollt",
    "ach.shopper": "3 Teile in der Garderobe gekauft",
    "item.ball.classic": "Glut",
    "item.ball.cyan": "Cyan",
    "item.ball.magenta": "Magenta",
    "item.ball.lime": "Limette",
    "item.ball.ice": "Eis",
    "item.ball.lava": "Lava",
    "item.ball.chrome": "Chrom",
    "item.ball.galaxy": "Galaxie",
    "item.ball.rainbow": "Regenbogen",
    "item.ball.gold": "Gold",
    "item.ball.plasma": "Plasma",
    "item.trail.classic": "Glutspur",
    "item.trail.cyan": "Cyan",
    "item.trail.pink": "Pink",
    "item.trail.lime": "Limette",
    "item.trail.comet": "Komet",
    "item.trail.duo": "Duo",
    "item.trail.rainbow": "Regenbogen",
    "item.trail.gold": "Goldspur",
    "item.fx.classic": "Funken",
    "item.fx.ice": "Eiskristalle",
    "item.fx.fire": "Feuer",
    "item.fx.confetti": "Konfetti",
    "item.fx.pixel": "Pixel",
    "item.fx.stardust": "Sternenstaub",
    "nation.de": "Deutschland",
    "nation.at": "\xD6sterreich",
    "nation.ch": "Schweiz",
    "nation.fr": "Frankreich",
    "nation.it": "Italien",
    "nation.nl": "Niederlande",
    "nation.be": "Belgien",
    "nation.pl": "Polen",
    "nation.ua": "Ukraine",
    "nation.ie": "Irland",
    "nation.es": "Spanien",
    "nation.se": "Schweden",
    "nation.fi": "Finnland",
    "nation.dk": "D\xE4nemark",
    "nation.no": "Norwegen",
    "nation.jp": "Japan",
    "nation.ng": "Nigeria",
    "over.new.ball": "Neue Kugel: {i}",
    "over.new.trail": "Neue Spur: {i}",
    "over.new.fx": "Neuer Effekt: {i}",
    // phase 3: competition
    "mode.daily": "Tages-Strecke",
    "mode.record": "Rekord-Strecke",
    "menu.boards": "Bestenlisten",
    "daily.title": "TAGES-STRECKE",
    "daily.go": "2,4 km \xB7 Schlag die Bots!",
    "daily.best": "Bestzeit {t}",
    "bot.easy": "Leicht",
    "bot.medium": "Mittel",
    "bot.hard": "Schwer",
    "ghost.best": "Bestzeit",
    "ghost.record": "Rekord",
    "ghost.chase": "Fahr gegen deinen Rekord-Ghost",
    "pop.overtake": "\xDCBERHOLT: {n}!",
    "pop.mercy": "Schild geschenkt",
    "race.place": "Platz {p}/{n}",
    "num.decimal": ",",
    "result.title": "IM ZIEL!",
    "result.newBest": "NEUE BESTZEIT!",
    "result.time": "ZEIT",
    "result.best": "Bestzeit {t}",
    "result.you": "Du",
    "result.beat": "{n} geschlagen: +{c} M\xFCnzen",
    "result.crashes": "{n} St\xFCrze",
    "result.noCrash": "Ohne Sturz!",
    "result.endless": "Endlos",
    "boards.title": "BESTENLISTEN",
    "boards.all": "Allzeit",
    "boards.day": "24 Std.",
    "boards.daily": "Tages-Strecke",
    "boards.bots": "Gegen Bots",
    "boards.empty": "Noch keine Eintr\xE4ge \u2013 spiel eine Runde!",
    "boards.youtube": "Deine beste Endlos-Punktzahl erscheint auch in der YouTube-Rangliste.",
    "boards.local": "Diese Listen sind auf diesem Ger\xE4t gespeichert.",
    "boards.days": "Tage gespielt",
    "boards.beatCount": "{n}\xD7 geschlagen",
    "boards.bestEver": "Beste Zeit \xFCberhaupt",
    "boards.today": "Heute",
    "ach.beatHard": "Schwer-Bot geschlagen",
    "ach.daily7": "7 Tages-Strecken gefahren",
    "ach.noCrash": "Tages-Strecke ohne Sturz",
    "ach.ghost": "Den eigenen Rekord-Ghost \xFCberholt",
    // rival
    "rival.name": "Rivale",
    "rival.ahead": "RIVALE {m} m VORAUS",
    "rival.behind": "RIVALE {m} m HINTER DIR",
    "rival.gone": "RIVALE AUSGESCHIEDEN",
    "rival.caught": "RIVALE EINGEHOLT!",
    "rival.coins": "+{n} M\xFCnzen",
    "rival.attack": "Rivale greift an!",
    "rival.out": "RIVALE GEST\xDCRZT!",
    "settings.rival": "Bot-Rivale im Endlos-Modus",
    "over.rival": "Rivale {n}\xD7 eingeholt: +{c} M\xFCnzen",
    "ach.rival5": "Rivale 5\xD7 in einem Lauf eingeholt",
    // phase 4: ads
    "ad.label": "Werbung",
    "ad.continue": "WEITERROLLEN?",
    "ad.continueBtn": "WEITERROLLEN",
    "ad.noThanks": "Nein, danke",
    "ad.continued": "WEITER GEHT\u2019S!",
    "ad.double": "M\xFCnzen \xD72",
    "ad.doubled": "Verdoppelt! +{n}",
    "ad.dailyDouble": "Tagesbelohnung \xD72 (+{n})"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/i18n/en.js
  var en_default = {
    "title.slogan": "Speed. Edge. Your line.",
    "title.tap": "Tap to start",
    "title.click": "Click or press Space",
    "loading": "Loading \u2026",
    "hud.best": "BEST",
    "hud.newBest": "NEW RECORD!",
    "pop.edge": "+{n} EDGE",
    "pop.nearMiss": "NEAR MISS +{n}",
    "pop.nearMissN": "NEAR MISS x{c}",
    "pop.perfect": "PERFECT +{n}",
    "pop.streak": "STREAK +{n}",
    "pop.combo": "COMBO x{n}!",
    "pop.comboDown": "Combo x{n}",
    "banner.section": "SECTION {n}",
    "banner.world": "NEW WORLD",
    "banner.record": "NEW RECORD!",
    "banner.speed": "SPEED {n} \u25B2",
    "world.sunset": "Sunset",
    "world.night": "Neon Night",
    "world.aurora": "Aurora",
    "world.vapor": "Vaporwave",
    "world.gold": "Gold Rush",
    "over.title": "WIPED OUT",
    "over.record": "NEW RECORD!",
    "over.score": "SCORE",
    "over.best": "Best",
    "over.toBest": "{n} to your record",
    "over.distance": "Distance",
    "over.coins": "Coins",
    "over.combo": "Best combo",
    "over.nearMisses": "Near misses",
    "over.again": "AGAIN",
    "over.menu": "Menu",
    "tip.edge": "Drag your finger towards the middle to stay on the track.",
    "tip.gap": "Gap! Swipe up to jump \u2013 or take the safe side.",
    "tip.block": "Red blocks: dodge sideways. Low ones can be jumped (swipe up).",
    "tip.high": "Tall blocks can\u2019t be jumped \u2013 take the opening next to them.",
    "tip.keys": "Arrow keys steer, Space jumps.",
    "pause.title": "PAUSED",
    "pause.resume": "RESUME",
    "pause.restart": "Restart",
    "pause.settings": "Settings",
    "settings.title": "SETTINGS",
    "settings.music": "Music",
    "settings.sfx": "Effects",
    "settings.haptics": "Vibration",
    "settings.calm": "Calm view (less shake and flashes)",
    "settings.swipeJump": "Jump: swipe up",
    "settings.tapJump": "Jump: tap with a second finger",
    "settings.quality": "Graphics",
    "settings.quality.auto": "Auto",
    "settings.quality.high": "High",
    "settings.quality.medium": "Medium",
    "settings.quality.low": "Low",
    "settings.lang": "Language",
    "settings.lang.auto": "Like YouTube",
    "settings.close": "DONE",
    "settings.on": "On",
    "settings.off": "Off",
    "settings.debug": "Test panel",
    "save.readonly": "Your progress could not be loaded \u2013 it won\u2019t be saved this time.",
    "nogl": "Sorry, your device can\u2019t show the 3D graphics.",
    "a11y.pause": "Pause",
    // phase 2: rewards
    "medal.1": "BRONZE",
    "medal.2": "SILVER",
    "medal.3": "GOLD!",
    "pop.medalBonus": "+{n} SECTION BONUS",
    "power.shield": "SHIELD",
    "power.magnet": "MAGNET",
    "power.turbo": "COMBO TURBO",
    "pop.shieldSave": "SAVED!",
    "menu.wardrobe": "Wardrobe",
    "menu.missions": "Missions",
    "menu.back": "BACK",
    "menu.level": "Level {n}",
    "menu.new": "NEW",
    "shop.balls": "Balls",
    "shop.trails": "Trails",
    "shop.fx": "Effects",
    "shop.equipped": "Equipped",
    "shop.equip": "Equip",
    "shop.level": "Level {n}",
    "rarity.common": "Common",
    "rarity.rare": "Rare",
    "rarity.epic": "Epic",
    "rarity.legendary": "Legendary",
    "missions.title": "MISSIONS",
    "missions.today": "Today",
    "missions.done": "Done!",
    "missions.reward": "+{n} coins",
    "missions.allDone": "All three done: +100 coins",
    "missions.streak": "Login streak",
    "missions.streakDay": "Day {n}",
    "missions.achievements": "Achievements",
    "missions.achCount": "{a} of {b}",
    "streak.toast": "Day {d} of your streak: +{n} coins",
    "mission.nearMiss": "{t} near misses in one run",
    "mission.distance": "{t} m in one run",
    "mission.combo": "Reach combo x{t}",
    "mission.golds": "{t}\xD7 gold split in one run",
    "mission.goldSection": "Gold split in section {t}",
    "mission.coins": "Collect {t} coins",
    "mission.streaks": "{t} coin streaks in one run",
    "mission.perfects": "{t} perfect landings in one run",
    "mission.edge": "{t} s edge riding in one run",
    "mission.powerups": "Collect {t} power-ups",
    "mission.runs": "Play {t} runs",
    "mission.jumps": "Jump {t} times",
    "over.coinsEarned": "+{n} coins",
    "over.xp": "+{n} XP",
    "over.levelUp": "LEVEL {n}!",
    "over.medals": "Splits",
    "over.mission": "Mission done: {m}",
    "over.achievement": "Achievement: {a}",
    "over.box": "Surprise box!",
    "over.boxCoins": "{n} coins",
    "over.newItem": "New: {i}",
    "over.newWorld": "New colour world: {w}",
    "over.unlockMissions": "Unlocked: daily missions and power-ups",
    "over.unlockShop": "Unlocked: wardrobe and achievements",
    "ach.firstRun": "First run",
    "ach.km1": "1 km in one run",
    "ach.km3": "3 km in one run",
    "ach.km6": "6 km in one run",
    "ach.km10": "10 km in one run",
    "ach.combo4": "Combo x4",
    "ach.combo8": "Combo x8",
    "ach.near10": "10 near misses in one run",
    "ach.near100": "100 near misses in total",
    "ach.firstGold": "First gold split",
    "ach.gold3": "3 gold splits in one run",
    "ach.gold50": "50 gold splits in total",
    "ach.perfect5": "5 perfect landings in one run",
    "ach.edge20": "20 s edge riding in one run",
    "ach.coins1000": "1000 coins collected",
    "ach.minutes3": "Survived 3 minutes",
    "ach.shield": "Saved by the shield",
    "ach.level5": "Level 5",
    "ach.level10": "Level 10",
    "ach.streak7": "7 days in a row",
    "ach.missionsDay": "All daily missions in one day",
    "ach.nation": "Rolled a nation ball",
    "ach.shopper": "Bought 3 wardrobe items",
    "item.ball.classic": "Ember",
    "item.ball.cyan": "Cyan",
    "item.ball.magenta": "Magenta",
    "item.ball.lime": "Lime",
    "item.ball.ice": "Ice",
    "item.ball.lava": "Lava",
    "item.ball.chrome": "Chrome",
    "item.ball.galaxy": "Galaxy",
    "item.ball.rainbow": "Rainbow",
    "item.ball.gold": "Gold",
    "item.ball.plasma": "Plasma",
    "item.trail.classic": "Ember trail",
    "item.trail.cyan": "Cyan",
    "item.trail.pink": "Pink",
    "item.trail.lime": "Lime",
    "item.trail.comet": "Comet",
    "item.trail.duo": "Duo",
    "item.trail.rainbow": "Rainbow",
    "item.trail.gold": "Gold trail",
    "item.fx.classic": "Sparks",
    "item.fx.ice": "Ice crystals",
    "item.fx.fire": "Fire",
    "item.fx.confetti": "Confetti",
    "item.fx.pixel": "Pixel",
    "item.fx.stardust": "Stardust",
    "nation.de": "Germany",
    "nation.at": "Austria",
    "nation.ch": "Switzerland",
    "nation.fr": "France",
    "nation.it": "Italy",
    "nation.nl": "Netherlands",
    "nation.be": "Belgium",
    "nation.pl": "Poland",
    "nation.ua": "Ukraine",
    "nation.ie": "Ireland",
    "nation.es": "Spain",
    "nation.se": "Sweden",
    "nation.fi": "Finland",
    "nation.dk": "Denmark",
    "nation.no": "Norway",
    "nation.jp": "Japan",
    "nation.ng": "Nigeria",
    "over.new.ball": "New ball: {i}",
    "over.new.trail": "New trail: {i}",
    "over.new.fx": "New effect: {i}",
    // phase 3: competition
    "mode.daily": "Daily course",
    "mode.record": "Record track",
    "menu.boards": "Leaderboards",
    "daily.title": "DAILY COURSE",
    "daily.go": "2.4 km \xB7 Beat the bots!",
    "daily.best": "Best {t}",
    "bot.easy": "Easy",
    "bot.medium": "Medium",
    "bot.hard": "Hard",
    "ghost.best": "Best time",
    "ghost.record": "Record",
    "ghost.chase": "Race your record ghost",
    "pop.overtake": "OVERTAKEN: {n}!",
    "pop.mercy": "Free shield",
    "race.place": "Place {p}/{n}",
    "num.decimal": ".",
    "result.title": "FINISHED!",
    "result.newBest": "NEW BEST TIME!",
    "result.time": "TIME",
    "result.best": "Best {t}",
    "result.you": "You",
    "result.beat": "Beat {n}: +{c} coins",
    "result.crashes": "{n} crashes",
    "result.noCrash": "No crash!",
    "result.endless": "Endless",
    "boards.title": "LEADERBOARDS",
    "boards.all": "All time",
    "boards.day": "24 h",
    "boards.daily": "Daily course",
    "boards.bots": "Vs. bots",
    "boards.empty": "No entries yet \u2013 play a run!",
    "boards.youtube": "Your best endless score also appears in the YouTube leaderboard.",
    "boards.local": "These lists are stored on this device.",
    "boards.days": "Days played",
    "boards.beatCount": "beaten {n}\xD7",
    "boards.bestEver": "Best time ever",
    "boards.today": "Today",
    "ach.beatHard": "Beat the hard bot",
    "ach.daily7": "7 daily courses played",
    "ach.noCrash": "Daily course without a crash",
    "ach.ghost": "Overtook your record ghost",
    // rival
    "rival.name": "Rival",
    "rival.ahead": "RIVAL {m} m AHEAD",
    "rival.behind": "RIVAL {m} m BEHIND",
    "rival.gone": "RIVAL OUT",
    "rival.caught": "RIVAL CAUGHT!",
    "rival.coins": "+{n} coins",
    "rival.attack": "Rival attacks!",
    "rival.out": "RIVAL CRASHED!",
    "settings.rival": "Bot rival in endless mode",
    "over.rival": "Caught the rival {n}\xD7: +{c} coins",
    "ach.rival5": "Caught the rival 5\xD7 in one run",
    // phase 4: ads
    "ad.label": "Ad",
    "ad.continue": "KEEP ROLLING?",
    "ad.continueBtn": "CONTINUE",
    "ad.noThanks": "No, thanks",
    "ad.continued": "HERE WE GO!",
    "ad.double": "Coins \xD72",
    "ad.doubled": "Doubled! +{n}",
    "ad.dailyDouble": "Daily reward \xD72 (+{n})"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/core/constants.js
  var DT = 1 / 120;
  var MAX_CATCH_UP = 0.25;
  var CHUNK = 240;
  var HALF = 3.15;
  var RADIUS = 0.28;
  var EDGE_FALL = RADIUS * 0.25;
  var DEPTH = 2.6;
  var CURVE_GROWTH = {
    from: 1500,
    to: 6e3,
    max: 1.6
  };
  var STEER = 5.8;
  var STEER_CAP = 1.2;
  var FOLLOW_GAIN = 18;
  var SMOOTHING = 18;
  var AIR_STEER = 0.72;
  var TARGET_RANGE = HALF + 1.15;
  var DRIFT = {
    start: 0.35,
    full: 1,
    fromM: 300,
    toM: 1600
  };
  var JUMP_SPEED = 7.1;
  var GRAVITY = 15;
  var PAD_ARC_LENGTH = 26;
  var PAD_ARC_HEIGHT = 2.5;
  var JUMP_BUFFER = 0.12;
  var SPEED_TABLE = [
    [
      0,
      20
    ],
    [
      525,
      22.5
    ],
    [
      1380,
      28.5
    ],
    [
      3180,
      34
    ],
    [
      5370,
      40
    ],
    [
      10770,
      50
    ]
  ];
  var SPEED_TAIL = 1 / 500;
  var ACCEL_UP = 8;
  var ACCEL_DOWN = 15;
  var BOOST_SPEED = 8;
  var BOOST_TIME = 2;
  var COMBO_SPEED = 0.5;
  var OBSTACLE_DEPTH = 1.3;
  var LOW_HEIGHT = 0.82;
  var HIGH_HEIGHT = 1.8;
  var PAD_WIDTH = 1.15;
  var SAFE_BACK = 22;
  var SAFE_KEEP = 40;
  var EDGE_ZONE = 0.45;
  var NEAR_MISS = 0.3;
  var COMBO_MAX = 8;
  var COMBO_TIMEOUT = 4;
  var COMBO_GAIN = {
    edge: 0.6,
    nearMiss: 0.45,
    perfect: 0.4,
    streak: 0.35,
    coin: 0.1,
    gate: 0.3,
    medal: 0.25
  };
  var POINTS = {
    perMeter: 1,
    coin: 10,
    edgePerSecond: 30,
    nearMiss: 100,
    perfect: 75,
    streak: 50
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/core/track.js
  var clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  var smooth = (v) => {
    const x = clamp01(v);
    return x * x * (3 - 2 * x);
  };
  var smoothSlope = (v) => v <= 0 || v >= 1 ? 0 : 6 * v * (1 - v);
  function curveAmp(z) {
    const g = CURVE_GROWTH;
    return 1 + (g.max - 1) * smooth((z - g.from) / (g.to - g.from));
  }
  var baseCurve = (z) => Math.sin(z / 76) * 1.8 + Math.sin(z / 143) * 1.1;
  var baseSlope = (z) => Math.cos(z / 76) * 1.8 / 76 + Math.cos(z / 143) * 1.1 / 143;
  function center(z) {
    return baseCurve(z) * curveAmp(z);
  }
  function centerSlope(z) {
    const g = CURVE_GROWTH;
    const ampSlope = (g.max - 1) * smoothSlope((z - g.from) / (g.to - g.from)) / (g.to - g.from);
    return baseSlope(z) * curveAmp(z) + baseCurve(z) * ampSlope;
  }
  function centerCurvature(z) {
    return (centerSlope(z + 1) - centerSlope(z - 1)) / 2;
  }
  function speedCurve(z) {
    const t2 = SPEED_TABLE;
    if (z <= t2[0][0]) return t2[0][1];
    for (let i = 1; i < t2.length; i++) {
      if (z <= t2[i][0]) {
        const [z0, v0] = t2[i - 1], [z1, v1] = t2[i];
        return v0 + (v1 - v0) * (z - z0) / (z1 - z0);
      }
    }
    const [zl, vl] = t2[t2.length - 1];
    return vl + (z - zl) * SPEED_TAIL;
  }
  var sectionOf = (z) => Math.max(0, Math.floor(z / CHUNK));
  var sectionMid = (z) => (sectionOf(z) + 0.5) * CHUNK;
  function speedAt(z) {
    return speedCurve(sectionMid(z));
  }
  function timeAt(z) {
    const t2 = SPEED_TABLE;
    let sum = 0;
    const piece = (z0, v0, z1, v1) => Math.abs(v1 - v0) < 1e-9 ? (z1 - z0) / v0 : (z1 - z0) / (v1 - v0) * Math.log(v1 / v0);
    for (let i = 1; i < t2.length; i++) {
      const [z0, v0] = t2[i - 1], [z1, v1] = t2[i];
      if (z <= z1) return sum + piece(z0, v0, z, speedCurve(z));
      sum += piece(z0, v0, z1, v1);
    }
    const [zl, vl] = t2[t2.length - 1];
    return sum + piece(zl, vl, z, speedCurve(z));
  }
  function difficultyAt(z) {
    return Math.max(0, (timeAt(sectionMid(z)) - 25) / 155);
  }
  function driftShare(z) {
    return DRIFT.start + (DRIFT.full - DRIFT.start) * smooth((z - DRIFT.fromM) / (DRIFT.toM - DRIFT.fromM));
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/core/level.js
  function createLevel() {
    return {
      obstacles: [],
      gaps: [],
      pads: [],
      coins: [],
      rows: /* @__PURE__ */ new Map(),
      narrows: [],
      signs: [],
      markers: [],
      items: [],
      nextId: 1,
      generatedTo: 0
    };
  }
  function lowerBound(arr, z, key = "z") {
    let lo = 0, hi = arr.length;
    while (lo < hi) {
      const mid = lo + hi >> 1;
      if (arr[mid][key] < z) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }
  function slice(arr, z0, z1, key = "z") {
    const out = [];
    for (let i = lowerBound(arr, z0, key); i < arr.length && arr[i][key] < z1; i++) out.push(arr[i]);
    return out;
  }
  function overlapping(arr, z0, z1, maxLen = 60) {
    const out = [];
    for (let i = lowerBound(arr, z0 - maxLen, "z0"); i < arr.length && arr[i].z0 <= z1; i++) {
      if (arr[i].z1 >= z0) out.push(arr[i]);
    }
    return out;
  }
  function halfAt(level, z) {
    let half = HALF;
    const list = level.narrows;
    for (let i = Math.max(0, lowerBound(list, z - 80, "z0")); i < list.length && list[i].z0 <= z; i++) {
      const n = list[i];
      if (z > n.z1) continue;
      const k = Math.max(0, Math.min(1, (z - n.z0) / n.ease, (n.z1 - z) / n.ease));
      half = Math.min(half, HALF - (HALF - n.min) * k);
    }
    return half;
  }
  function gapAt(level, z) {
    const list = level.gaps;
    for (let i = Math.max(0, lowerBound(list, z - 40, "z0")); i < list.length && list[i].z0 <= z; i++) {
      if (z <= list[i].z1) return list[i];
    }
    return null;
  }
  function obstacleU(o, t2) {
    return o.kind === "move" ? o.u + o.amp * Math.sin(t2 * o.freq + o.phase) : o.u;
  }
  function pruneLevel(level, z) {
    for (const key of [
      "obstacles",
      "pads",
      "coins",
      "signs",
      "markers",
      "items"
    ]) {
      const arr = level[key];
      const n = lowerBound(arr, z);
      if (n > 200) arr.splice(0, n);
    }
    for (const key of [
      "gaps",
      "narrows"
    ]) {
      const arr = level[key];
      let n = 0;
      while (n < arr.length && arr[n].z1 < z) n++;
      if (n > 50) arr.splice(0, n);
    }
    if (level.rows.size > 400) {
      const keep = new Set(level.coins.map((c) => c.row));
      for (const id of level.rows.keys()) if (!keep.has(id)) level.rows.delete(id);
    }
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/core/rng.js
  function hashString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }
  function createRng(seed) {
    let a = seed >>> 0;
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
      pick: (list) => list[Math.floor(next() * list.length)],
      sign: () => next() < 0.5 ? -1 : 1,
      chance: (p) => next() < p
    };
  }
  function stream(seed, name) {
    return createRng(hashString(name + ":" + (seed >>> 0)));
  }
  function dailySeed(date = /* @__PURE__ */ new Date()) {
    const key = date.toISOString().slice(0, 10);
    return hashString("daily:" + key);
  }
  function randomSeed() {
    return Math.floor(Math.random() * 4294967295) >>> 0 || 1;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/render/meshes.js
  var STRIDE = 11;
  function createMeshBuilder(capacity = 0) {
    let data = capacity ? new Float32Array(capacity * STRIDE) : [];
    let count = 0;
    const fixed = !!capacity;
    const push = (x, y, z, nx, ny, nz, r, g, b2, e, role) => {
      if (fixed) {
        if (count * STRIDE >= data.length) return;
        const o = count * STRIDE;
        data[o] = x;
        data[o + 1] = y;
        data[o + 2] = z;
        data[o + 3] = nx;
        data[o + 4] = ny;
        data[o + 5] = nz;
        data[o + 6] = r;
        data[o + 7] = g;
        data[o + 8] = b2;
        data[o + 9] = e;
        data[o + 10] = role;
      } else {
        data.push(x, y, z, nx, ny, nz, r, g, b2, e, role);
      }
      count++;
    };
    const b = {
      get data() {
        return fixed ? data : new Float32Array(data);
      },
      get raw() {
        return data;
      },
      get count() {
        return count;
      },
      reset() {
        count = 0;
        if (!fixed) data = [];
      },
      // Triangle with a flat normal.
      tri(a, c1, c2, col, e = 0, role = 0) {
        const ux = c1[0] - a[0], uy = c1[1] - a[1], uz = c1[2] - a[2];
        const vx = c2[0] - a[0], vy = c2[1] - a[1], vz = c2[2] - a[2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const len = Math.hypot(nx, ny, nz) || 1;
        nx /= len;
        ny /= len;
        nz /= len;
        for (const p of [
          a,
          c1,
          c2
        ]) push(p[0], p[1], p[2], nx, ny, nz, col[0], col[1], col[2], e, role);
      },
      quad(a, c1, c2, d, col, e = 0, role = 0) {
        b.tri(a, c1, c2, col, e, role);
        b.tri(a, c2, d, col, e, role);
      },
      // Axis-aligned box from (x0,y0,z0) to (x1,y1,z1); top gets its own colour.
      box(x0, y0, z0, x1, y1, z1, side, top, e = 0, eTop = e, front = side) {
        b.quad([
          x0,
          y1,
          z0
        ], [
          x1,
          y1,
          z0
        ], [
          x1,
          y1,
          z1
        ], [
          x0,
          y1,
          z1
        ], top, eTop);
        b.quad([
          x0,
          y0,
          z0
        ], [
          x1,
          y0,
          z0
        ], [
          x1,
          y1,
          z0
        ], [
          x0,
          y1,
          z0
        ], front, e);
        b.quad([
          x0,
          y0,
          z0
        ], [
          x0,
          y1,
          z0
        ], [
          x0,
          y1,
          z1
        ], [
          x0,
          y0,
          z1
        ], side, e);
        b.quad([
          x1,
          y0,
          z0
        ], [
          x1,
          y0,
          z1
        ], [
          x1,
          y1,
          z1
        ], [
          x1,
          y1,
          z0
        ], side, e);
        b.quad([
          x0,
          y0,
          z1
        ], [
          x0,
          y1,
          z1
        ], [
          x1,
          y1,
          z1
        ], [
          x1,
          y0,
          z1
        ], side, e);
      }
    };
    return b;
  }
  function buildTrackMesh(level, z0, z1) {
    const m = createMeshBuilder();
    const STEP2 = 1;
    const EDGE_W = 0.16;
    const gaps = overlapping(level.gaps, z0 - 2, z1 + 2);
    const holeAt = (z) => gaps.find((g) => z >= g.z0 && z < g.z1);
    for (let z = z0; z < z1 - 1e-6; z += STEP2) {
      const za = z, zb = Math.min(z1, z + STEP2), zm = (za + zb) / 2;
      const ca = center(za), cb = center(zb);
      const ha = halfAt(level, za), hb = halfAt(level, zb);
      const g = holeAt(zm);
      let spans = [
        [
          -1,
          1
        ]
      ];
      if (g) {
        spans = [];
        const lo = Math.max(-1, g.left / Math.min(ha, hb)), hi = Math.min(1, g.right / Math.min(ha, hb));
        if (lo > -1) spans.push([
          -1,
          lo
        ]);
        if (hi < 1) spans.push([
          hi,
          1
        ]);
      }
      const stripe = Math.floor(za / 12) % 2;
      const narrowGlow = Math.min(ha, hb) < HALF - 0.3 ? 1 : 0;
      for (const [s0, s1] of spans) {
        const P = (s, zz, cc, hh, y = 0) => [
          cc + s * hh,
          y,
          zz
        ];
        const a0 = P(s0, za, ca, ha), a1 = P(s1, za, ca, ha), b1 = P(s1, zb, cb, hb), b0 = P(s0, zb, cb, hb);
        m.quad(a0, b0, b1, a1, [
          1,
          1,
          1
        ], 0, stripe ? 2 : 1);
        if (s0 === -1) m.quad(a0, [
          a0[0],
          -DEPTH,
          za
        ], [
          b0[0],
          -DEPTH,
          zb
        ], b0, [
          1,
          1,
          1
        ], 0, 5);
        if (s1 === 1) m.quad(a1, b1, [
          b1[0],
          -DEPTH,
          zb
        ], [
          a1[0],
          -DEPTH,
          za
        ], [
          0.8,
          0.8,
          0.8
        ], 0, 5);
        if (s0 !== -1) m.quad(a0, b0, [
          b0[0],
          -DEPTH,
          zb
        ], [
          a0[0],
          -DEPTH,
          za
        ], [
          0.6,
          0.6,
          0.6
        ], 0, 5);
        if (s1 !== 1) m.quad(a1, [
          a1[0],
          -DEPTH,
          za
        ], [
          b1[0],
          -DEPTH,
          zb
        ], b1, [
          0.6,
          0.6,
          0.6
        ], 0, 5);
        const e = 0.9 + narrowGlow * 0.6;
        if (s0 === -1) {
          m.quad([
            ca - ha,
            0.01,
            za
          ], [
            cb - hb,
            0.01,
            zb
          ], [
            cb - hb + EDGE_W,
            0.01,
            zb
          ], [
            ca - ha + EDGE_W,
            0.01,
            za
          ], [
            1,
            1,
            1
          ], e, 3);
          m.quad([
            ca - ha - 0.02,
            0.02,
            za
          ], [
            ca - ha - 0.02,
            -0.25,
            za
          ], [
            cb - hb - 0.02,
            -0.25,
            zb
          ], [
            cb - hb - 0.02,
            0.02,
            zb
          ], [
            1,
            1,
            1
          ], e * 0.8, 3);
        }
        if (s1 === 1) {
          m.quad([
            ca + ha - EDGE_W,
            0.01,
            za
          ], [
            cb + hb - EDGE_W,
            0.01,
            zb
          ], [
            cb + hb,
            0.01,
            zb
          ], [
            ca + ha,
            0.01,
            za
          ], [
            1,
            1,
            1
          ], e, 4);
          m.quad([
            ca + ha + 0.02,
            0.02,
            za
          ], [
            cb + hb + 0.02,
            0.02,
            zb
          ], [
            cb + hb + 0.02,
            -0.25,
            zb
          ], [
            ca + ha + 0.02,
            -0.25,
            za
          ], [
            1,
            1,
            1
          ], e * 0.8, 4);
        }
        if (g && Math.abs(za - g.z0) < STEP2 * 0.5 + 1e-6) {
          const l = Math.max(-1, g.left / ha), r = Math.min(1, g.right / ha);
          m.quad([
            ca + l * ha,
            0.015,
            za
          ], [
            ca + l * ha,
            0.015,
            za + 0.25
          ], [
            ca + r * ha,
            0.015,
            za + 0.25
          ], [
            ca + r * ha,
            0.015,
            za
          ], [
            1,
            0.17,
            0.33
          ], 1.2, 0);
        }
      }
      if (Math.floor(za / 6) !== Math.floor(zb / 6) || za % 6 === 0) {
        for (const [s0, s1] of spans) {
          m.quad([
            ca + s0 * ha,
            0.011,
            za
          ], [
            cb + s0 * hb,
            0.011,
            za + 0.12
          ], [
            cb + s1 * hb,
            0.011,
            za + 0.12
          ], [
            ca + s1 * ha,
            0.011,
            za
          ], [
            0.45,
            0.45,
            0.45
          ], 0.2, 3);
        }
      }
      if (!g && Math.floor(za / 4.5) % 2 === 0) {
        m.quad([
          ca - 0.04,
          0.012,
          za
        ], [
          cb - 0.04,
          0.012,
          zb
        ], [
          cb + 0.04,
          0.012,
          zb
        ], [
          ca + 0.04,
          0.012,
          za
        ], [
          1,
          1,
          1
        ], 0.25, 3);
      }
      if (g && za <= g.z0 && zb > g.z0) {
        const l = Math.max(-ha, g.left), r = Math.min(ha, g.right);
        m.quad([
          ca + l,
          0,
          g.z0
        ], [
          ca + r,
          0,
          g.z0
        ], [
          ca + r,
          -DEPTH,
          g.z0
        ], [
          ca + l,
          -DEPTH,
          g.z0
        ], [
          0.7,
          0.7,
          0.7
        ], 0, 5);
      }
      const gateZ = Math.ceil(za / CHUNK) * CHUNK;
      if (gateZ > 0 && gateZ >= za && gateZ < zb) {
        const c = center(gateZ), h = halfAt(level, gateZ);
        const col = [
          1,
          0.96,
          0.78
        ];
        m.box(c - h - 0.5, 0, gateZ - 0.15, c - h - 0.25, 3.2, gateZ + 0.15, col, col, 1.2);
        m.box(c + h + 0.25, 0, gateZ - 0.15, c + h + 0.5, 3.2, gateZ + 0.15, col, col, 1.2);
        m.box(c - h - 0.5, 3, gateZ - 0.12, c + h + 0.5, 3.25, gateZ + 0.12, col, col, 1.4);
        m.quad([
          c - h,
          0.02,
          gateZ - 0.1
        ], [
          c - h,
          0.02,
          gateZ + 0.1
        ], [
          c + h,
          0.02,
          gateZ + 0.1
        ], [
          c + h,
          0.02,
          gateZ - 0.1
        ], col, 1);
      }
    }
    return m.data;
  }
  function buildIslands(seed, z0, z1) {
    const m = createMeshBuilder();
    const rng = createRng((seed ^ Math.floor(z0 / 120) * 2246822519) >>> 0);
    for (let z = z0; z < z1; z += rng.range(16, 34)) {
      const side = rng.sign();
      const dist = rng.range(9, 34);
      const x = center(z) + side * dist;
      const y = -rng.range(3, 16);
      const r = rng.range(1.5, 5);
      const h = rng.range(0.6, 1.4);
      const n = 6;
      const spin = rng.range(0, Math.PI);
      const ring = (rad, yy) => Array.from({
        length: n
      }, (_, i) => {
        const a = spin + i / n * Math.PI * 2;
        return [
          x + Math.cos(a) * rad,
          yy,
          z + Math.sin(a) * rad * 0.8
        ];
      });
      const top = ring(r, y), mid = ring(r, y - h), tip = [
        x,
        y - h - r * rng.range(1.2, 2.2),
        z
      ];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        m.tri([
          x,
          y,
          z
        ], top[j], top[i], [
          1.15,
          1.15,
          1.15
        ], 0, 6);
        m.quad(top[i], top[j], mid[j], mid[i], [
          1,
          1,
          1
        ], 0, 6);
        m.tri(mid[i], mid[j], tip, [
          0.6,
          0.6,
          0.6
        ], 0, 6);
        const k = 1.04;
        const ri = [
          x + (top[i][0] - x) * k,
          y + 0.03,
          z + (top[i][2] - z) * k
        ], rj = [
          x + (top[j][0] - x) * k,
          y + 0.03,
          z + (top[j][2] - z) * k
        ];
        m.quad(top[i], top[j], rj, ri, [
          1,
          1,
          1
        ], 1.1, 7);
      }
      if (rng.chance(0.35)) {
        const ph = rng.range(2, 7);
        m.box(x - 0.25, y, z - 0.25, x + 0.25, y + ph, z + 0.25, [
          0.9,
          0.9,
          0.9
        ], [
          1,
          1,
          1
        ], 1, 1.4);
        const d = m.raw;
        for (let v = m.count - 30; v < m.count; v++) d[v * STRIDE + 10] = 7;
      }
    }
    return m.data;
  }
  function buildBallMesh(skin) {
    const raw = [];
    const LAT = 16, LON = 24;
    const pt = (i, j) => {
      const th = i / LAT * Math.PI, ph = j / LON * Math.PI * 2;
      return [
        Math.sin(th) * Math.cos(ph),
        Math.cos(th),
        Math.sin(th) * Math.sin(ph)
      ];
    };
    const glow = skin.glow ?? 0.4;
    for (let i = 0; i < LAT; i++) {
      for (let j = 0; j < LON; j++) {
        const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1);
        for (const [p, q, r] of [
          [
            a,
            b,
            c
          ],
          [
            a,
            c,
            d
          ]
        ]) {
          const m = [
            (p[0] + q[0] + r[0]) / 3,
            (p[1] + q[1] + r[1]) / 3,
            (p[2] + q[2] + r[2]) / 3
          ];
          const len = Math.hypot(m[0], m[1], m[2]) || 1;
          const raw0 = skin.pattern([
            m[0] / len,
            m[1] / len,
            m[2] / len
          ]);
          const col = raw0.map((c2) => 0.14 + c2 * 0.86);
          const lum = 0.3 * col[0] + 0.6 * col[1] + 0.1 * col[2];
          const e = glow * (0.6 + 0.6 * lum);
          for (const v of [
            p,
            q,
            r
          ]) raw.push(v[0], v[1], v[2], v[0], v[1], v[2], col[0], col[1], col[2], e, 0);
        }
      }
    }
    return new Float32Array(raw);
  }
  var DEFAULT_BALL = {
    pattern: (p) => Math.floor((Math.atan2(p[2], p[0]) / Math.PI + 1) / 2 * 8) % 2 === 0 !== p[1] < 0 ? [
      1,
      0.55,
      0.22
    ] : [
      1,
      0.83,
      0.42
    ],
    glow: 0.45,
    trail: [
      [
        1,
        0.6,
        0.25
      ]
    ],
    fx: [
      [
        1,
        0.83,
        0.42
      ],
      [
        1,
        0.6,
        0.24
      ]
    ]
  };
  function buildGemMesh() {
    const m = createMeshBuilder();
    const top = [
      0,
      1,
      0
    ], bot = [
      0,
      -1,
      0
    ];
    const ring = [
      [
        1,
        0,
        0
      ],
      [
        0,
        0,
        1
      ],
      [
        -1,
        0,
        0
      ],
      [
        0,
        0,
        -1
      ]
    ];
    for (let i = 0; i < 4; i++) {
      const a = ring[i], b = ring[(i + 1) % 4];
      m.tri(top, a, b, [
        1,
        1,
        1
      ], 0.9);
      m.tri(bot, b, a, [
        0.75,
        0.75,
        0.75
      ], 0.7);
    }
    return m.data;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/render/camera.js
  var CAM_BACK = 18;
  var HORIZON = 0.19;
  var UNIT = 0.09;
  function createCamera() {
    const cam = {
      x: 0,
      y: 10,
      z: -CAM_BACK,
      focal: 500,
      roll: 0,
      zoom: 1,
      shakeX: 0,
      shakeY: 0,
      width: 1,
      height: 1,
      ballScreenY: 0.74
    };
    cam.update = (view, w, h, dt, calm, shake = 0, time = 0) => {
      cam.width = w;
      cam.height = h;
      const portrait = h >= w;
      const effW = Math.min(w, h * 0.75);
      cam.ballScreenY = portrait ? 0.74 : 0.78;
      const speedK = Math.max(0, Math.min(1, (view.speed - 20) / 30));
      const backTarget = CAM_BACK * (1 - (calm ? 0.08 : 0.3) * speedK - (calm ? 0 : 0.06) * (view.boost ? 1 : 0));
      cam.back = cam.back ? cam.back + (backTarget - cam.back) * Math.min(1, dt * 2.5) : backTarget;
      cam.focal = UNIT * effW * cam.back;
      const ballPx = (cam.ballScreenY - HORIZON) * h;
      cam.y = cam.back * ballPx / cam.focal;
      cam.z = view.z - cam.back;
      cam.x = center(view.z) + view.u * 0.22;
      const lateral = centerCurvature(view.z + 10) * view.speed * view.speed;
      const rollTarget = calm ? 0 : Math.max(-0.07, Math.min(0.07, -lateral * 0.09 - view.vu * 4e-3));
      cam.roll += (rollTarget - cam.roll) * Math.min(1, dt * 3);
      const s = calm ? shake * 0.25 : shake;
      cam.shakeX = s ? Math.sin(time * 91) * s * 0.06 : 0;
      cam.shakeY = s ? Math.cos(time * 73) * s * 0.04 : 0;
    };
    cam.project = (x, y, z) => {
      const rz = z - cam.z;
      if (rz < 0.5) return null;
      const rx = x - (cam.x + cam.shakeX), ry = y - (cam.y + cam.shakeY);
      const c = Math.cos(cam.roll), s = Math.sin(cam.roll);
      const vx = rx * c - ry * s, vy = rx * s + ry * c;
      return {
        x: cam.width / 2 + cam.focal * vx / rz,
        y: HORIZON * cam.height - cam.focal * vy / rz,
        scale: cam.focal / rz
      };
    };
    return cam;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/render/palettes.js
  var hex2 = (h) => [
    parseInt(h.slice(1, 3), 16) / 255,
    parseInt(h.slice(3, 5), 16) / 255,
    parseInt(h.slice(5, 7), 16) / 255
  ];
  var world = (id, o) => ({
    id,
    skyTop: hex2(o.skyTop),
    skyMid: hex2(o.skyMid),
    horizon: hex2(o.horizon),
    sun: hex2(o.sun),
    sunEdge: hex2(o.sunEdge),
    grid: hex2(o.grid),
    void: hex2(o.void),
    // palette roles used by the track and island meshes (index = role)
    roles: [
      [
        1,
        1,
        1
      ],
      hex2(o.surface),
      hex2(o.surfaceAlt),
      hex2(o.edgeL),
      hex2(o.edgeR),
      hex2(o.wall),
      hex2(o.island),
      hex2(o.rim)
    ]
  });
  var WORLDS = [
    world("sunset", {
      skyTop: "#12032b",
      skyMid: "#5a1663",
      horizon: "#ff5e3a",
      sun: "#ffd86b",
      sunEdge: "#ff3d7f",
      grid: "#ff3dbb",
      void: "#0b0218",
      surface: "#2a1650",
      surfaceAlt: "#231244",
      edgeL: "#33f0ff",
      edgeR: "#ff4df2",
      wall: "#14082c",
      island: "#2c1452",
      rim: "#ff9a3d"
    }),
    world("night", {
      skyTop: "#02010a",
      skyMid: "#0f0a38",
      horizon: "#3c22c8",
      sun: "#8af8ff",
      sunEdge: "#3d6bff",
      grid: "#3df5ff",
      void: "#010108",
      surface: "#141a3e",
      surfaceAlt: "#10153a",
      edgeL: "#3df5ff",
      edgeR: "#ffe14d",
      wall: "#080b22",
      island: "#151a44",
      rim: "#3df5ff"
    }),
    world("aurora", {
      skyTop: "#02101a",
      skyMid: "#073847",
      horizon: "#26d99a",
      sun: "#d2fff1",
      sunEdge: "#2bd9c4",
      grid: "#4dffb8",
      void: "#010a10",
      surface: "#0d2a38",
      surfaceAlt: "#0a2431",
      edgeL: "#7dff6b",
      edgeR: "#c56bff",
      wall: "#06141c",
      island: "#0e2c3a",
      rim: "#7dff6b"
    }),
    world("vapor", {
      skyTop: "#1e0834",
      skyMid: "#6e2585",
      horizon: "#ff8fd8",
      sun: "#fff3a8",
      sunEdge: "#ff5fa2",
      grid: "#ff6bd6",
      void: "#10041c",
      surface: "#33154c",
      surfaceAlt: "#2c1243",
      edgeL: "#5ff6ff",
      edgeR: "#fff26b",
      wall: "#170926",
      island: "#3a1757",
      rim: "#5ff6ff"
    }),
    world("gold", {
      skyTop: "#120700",
      skyMid: "#47180a",
      horizon: "#ff9d1a",
      sun: "#fff0b0",
      sunEdge: "#ffb21a",
      grid: "#ffcf3d",
      void: "#0a0400",
      surface: "#2c1608",
      surfaceAlt: "#261206",
      edgeL: "#ffd23d",
      edgeR: "#3df5ff",
      wall: "#140904",
      island: "#331a0a",
      rim: "#ffcf3d"
    })
  ];
  var SECTIONS_PER_WORLD = 3;
  var COLORS = {
    danger: hex2("#ff2b55"),
    dangerTop: hex2("#ff8aa6"),
    dangerDark: hex2("#9c1238"),
    mover: hex2("#ff3dd8"),
    moverDark: hex2("#8a137a"),
    boost: hex2("#39f3ff"),
    jump: hex2("#b45cff"),
    coin: hex2("#ffcc33"),
    coinDark: hex2("#c47a0a"),
    white: [
      1,
      1,
      1
    ],
    gate: hex2("#fff6c8"),
    marker: hex2("#7dffb0")
  };
  function mixPalette(a, b, t2) {
    const m = (x, y) => x.map((v, i) => v + (y[i] - v) * t2);
    return {
      id: t2 < 0.5 ? a.id : b.id,
      skyTop: m(a.skyTop, b.skyTop),
      skyMid: m(a.skyMid, b.skyMid),
      horizon: m(a.horizon, b.horizon),
      sun: m(a.sun, b.sun),
      sunEdge: m(a.sunEdge, b.sunEdge),
      grid: m(a.grid, b.grid),
      void: m(a.void, b.void),
      roles: a.roles.map((r, i) => m(r, b.roles[i]))
    };
  }
  var POWER_COLORS = {
    shield: hex2("#7dffb0"),
    magnet: hex2("#ffb21a"),
    turbo: hex2("#e9e2ff")
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/render/renderer.js
  var SCENE_VS = `
attribute vec3 aPos; attribute vec3 aNormal; attribute vec3 aColor; attribute float aEmissive; attribute float aRole;
uniform vec3 uCam; uniform vec3 uProj; uniform vec2 uRoll; uniform vec2 uDepth; uniform mat4 uModel;
varying vec3 vColor; varying vec3 vNormal; varying float vEmissive; varying float vRole; varying float vDist;
void main() {
  vec4 w = uModel * vec4(aPos, 1.0);
  vec3 r = w.xyz - uCam;
  float x = r.x * uRoll.x - r.y * uRoll.y;
  float y = r.x * uRoll.y + r.y * uRoll.x;
  vColor = aColor; vNormal = mat3(uModel) * aNormal; vEmissive = aEmissive; vRole = aRole; vDist = r.z;
  gl_Position = vec4(uProj.x * x, uProj.y * y + uProj.z * r.z, r.z * uDepth.x + uDepth.y, r.z);
}`;
  var SCENE_FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vColor; varying vec3 vNormal; varying float vEmissive; varying float vRole; varying float vDist;
uniform vec3 uRoles[8]; uniform vec3 uFog; uniform float uFar; uniform float uGlow; uniform float uAlpha; uniform vec4 uTint;
void main() {
  int role = int(vRole + 0.5);
  vec3 base = vColor;
  for (int i = 1; i < 8; i++) { if (i == role) base = uRoles[i] * vColor; }
  float fog = smoothstep(uFar * 0.45, uFar, vDist);
  if (uGlow > 0.5) {
    vec3 g = mix(base, uTint.rgb, uTint.a) * vEmissive * (1.0 - fog * 0.8);
    gl_FragColor = vec4(g, 1.0);
    return;
  }
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  float light = 0.55 + 0.45 * max(dot(n, normalize(vec3(-0.35, 0.85, -0.4))), 0.0);
  vec3 col = base * light;
  col = mix(col, base * 1.25, clamp(vEmissive, 0.0, 1.0));
  col = mix(col, uTint.rgb, uTint.a);
  col = mix(col, uFog, fog * (1.0 - 0.5 * clamp(vEmissive, 0.0, 1.0)));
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
uniform vec2 uHalf; uniform float uFocal; uniform float uHorizonNdc; uniform vec2 uRoll;
uniform vec3 uCam; uniform float uTime; uniform float uGlow; uniform float uSpeed;
uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uSun; uniform vec3 uSunEdge; uniform vec3 uGrid; uniform vec3 uVoid;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  // view direction of this pixel (camera looks along +z, horizon fixed on screen)
  float sx = vP.x * uHalf.x / uFocal;
  float sy = (vP.y - uHorizonNdc) * uHalf.y / uFocal;
  float dx = sx * uRoll.x + sy * uRoll.y;
  float dy = -sx * uRoll.y + sy * uRoll.x;
  vec3 dir = normalize(vec3(dx, dy, 1.0));
  // sun: fixed ahead, a little above the horizon, synthwave stripes
  vec2 sl = vec2(dir.x, dir.y - 0.085) / 0.16;
  float r = length(sl);
  float disc = 1.0 - smoothstep(0.97, 1.0, r);
  float band = fract(sl.y * 5.0 + uTime * 0.2);
  float cut = sl.y < 0.2 ? step(band, 0.16 + clamp(-sl.y, 0.0, 1.0) * 0.5) : 0.0;
  disc *= 1.0 - cut;
  vec3 sunCol = mix(uSunEdge, uSun, smoothstep(-0.9, 0.8, sl.y));
  float halo = exp(-max(r - 1.0, 0.0) * 1.3);
  if (dir.y > 0.0) {
    float h = dir.y;
    vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.16, h));
    col = mix(col, uTop, smoothstep(0.12, 0.55, h));
    vec2 sp = floor(vec2(dir.x / dir.z * 320.0, h * 420.0));
    float star = step(0.996, hash(sp)) * smoothstep(0.08, 0.35, h);
    float tw = 0.55 + 0.45 * sin(uTime * 2.7 + hash(sp + 3.1) * 40.0);
    if (uGlow > 0.5) {
      gl_FragColor = vec4(sunCol * disc * 0.55 + uSunEdge * halo * 0.08 + vec3(star * tw * 0.6), 1.0);
      return;
    }
    col += vec3(star * tw);
    col += uSunEdge * halo * 0.35;
    col = mix(col, sunCol, disc);
    gl_FragColor = vec4(col, 1.0);
  } else {
    // neon grid on a plane far below the track, scrolling with the run
    float depth = (uCam.y + 46.0) / max(-dir.y, 0.0005);
    vec2 p = vec2(uCam.x, uCam.z) + vec2(dir.x, dir.z) * depth;
    vec2 g = abs(fract(p / 9.0 - 0.5) - 0.5) * 9.0;
    float w = 0.06 + depth * 0.0009;
    float line = max(1.0 - smoothstep(0.0, w, g.x), 1.0 - smoothstep(0.0, w * 1.4, g.y));
    float fade = exp(-depth * 0.0028);
    vec3 col = mix(uHorizon * 0.55, uVoid, smoothstep(0.0, 0.25, -dir.y));
    vec3 grid = uGrid * line * fade;
    if (uGlow > 0.5) {
      gl_FragColor = vec4(grid * 0.55 + uSunEdge * halo * 0.05, 1.0);
      return;
    }
    col += grid * 0.8 + uSunEdge * halo * 0.12;
    gl_FragColor = vec4(col, 1.0);
  }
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
      bloomScale: 0.33,
      islands: true
    },
    medium: {
      dpr: 1.5,
      bloom: true,
      bloomScale: 0.25,
      islands: true
    },
    low: {
      dpr: 1,
      bloom: false,
      bloomScale: 0.25,
      islands: false
    }
  };
  var SEGMENT = 48;
  var VIEW_FAR = 250;
  var NEAR = 0.5;
  function createRenderer(canvas) {
    let gl = null;
    let progScene, progSky, progBlur, progAdd, quadBuf;
    let fbA = null, fbB = null;
    let lost = false;
    let qualityName = "high", quality = QUALITY.high;
    let width = 1, height = 1;
    const segments = /* @__PURE__ */ new Map();
    const islands = /* @__PURE__ */ new Map();
    let level = null, seed = 1;
    let ball2 = {
      buffer: null,
      count: 0
    }, ghostBall = {
      buffer: null,
      count: 0
    }, gem = {
      buffer: null,
      count: 0
    };
    let skin = DEFAULT_BALL;
    const solid = createMeshBuilder(24e3);
    const glow = createMeshBuilder(16e3);
    let solidBuf = null, glowBuf = null;
    const model = new Float32Array(16), ident = new Float32Array([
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
        p.u[info.name.replace("[0]", "")] = gl.getUniformLocation(p, info.name);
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
      solidBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, solidBuf);
      gl.bufferData(gl.ARRAY_BUFFER, solid.raw.byteLength, gl.DYNAMIC_DRAW);
      glowBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, glowBuf);
      gl.bufferData(gl.ARRAY_BUFFER, glow.raw.byteLength, gl.DYNAMIC_DRAW);
      segments.clear();
      islands.clear();
      fbA = fbB = null;
      gem = {
        buffer: null,
        count: 0
      };
      setSkin(skin);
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
    const freeTarget = (t2) => {
      if (t2) {
        gl.deleteFramebuffer(t2.fb);
        gl.deleteTexture(t2.tex);
        gl.deleteRenderbuffer(t2.depth);
      }
    };
    function resize() {
      if (!gl || lost) return;
      const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
      const dpr = Math.min(quality.dpr, window.devicePixelRatio || 1);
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
    function setLevel(l, s) {
      if (gl) {
        for (const seg of segments.values()) gl.deleteBuffer(seg.buffer);
        for (const isl of islands.values()) gl.deleteBuffer(isl.buffer);
      }
      segments.clear();
      islands.clear();
      level = l;
      seed = s;
    }
    function setSkin(s) {
      skin = s || DEFAULT_BALL;
      if (!gl) return;
      if (ball2.buffer) gl.deleteBuffer(ball2.buffer);
      if (ghostBall.buffer) gl.deleteBuffer(ghostBall.buffer);
      ball2 = upload(buildBallMesh(skin));
      ghostBall = upload(buildBallMesh({
        pattern: (p) => Math.abs(p[1]) < 0.15 ? [
          1,
          1,
          1
        ] : [
          0.55,
          0.9,
          1
        ],
        glow: 0.7
      }));
      if (!gem.buffer) gem = upload(buildGemMesh());
    }
    function syncStatic(zFrom, zTo) {
      if (!level) return;
      const first = Math.floor(zFrom / SEGMENT), last = Math.floor(zTo / SEGMENT);
      for (const [i, seg] of segments) if (i < first - 1) {
        gl.deleteBuffer(seg.buffer);
        segments.delete(i);
      }
      let budget = segments.size < 3 ? 99 : 1;
      for (let i = Math.max(-1, first); i <= last && budget > 0; i++) {
        if (segments.has(i)) continue;
        if ((i + 1) * SEGMENT > level.generatedTo - 10) break;
        segments.set(i, upload(buildTrackMesh(level, i * SEGMENT, (i + 1) * SEGMENT)));
        budget--;
      }
      if (!quality.islands) return;
      const c0 = Math.floor(zFrom / CHUNK), c1 = Math.floor((zTo + 60) / CHUNK);
      for (const [i, isl] of islands) if (i < c0 - 1) {
        gl.deleteBuffer(isl.buffer);
        islands.delete(i);
      }
      for (let i = Math.max(0, c0); i <= c1; i++) {
        if (islands.has(i)) continue;
        islands.set(i, upload(buildIslands(seed, i * CHUNK, (i + 1) * CHUNK)));
        if (islands.size > 2) break;
      }
    }
    function buildDynamic(f) {
      solid.reset();
      glow.reset();
      const z0 = f.cam.z + 10, z1 = f.view.z + VIEW_FAR;
      const t2 = f.time;
      for (const o of slice(level.obstacles, z0, z1)) {
        if (f.smashed && f.smashed.has(o.id)) continue;
        const x = center(o.z) + obstacleU(o, f.runTime);
        const hw = o.w / 2, d = OBSTACLE_DEPTH / 2;
        const hot = f.highlight === o.id ? 1.5 + Math.sin(t2 * 18) * 0.8 : 0;
        if (o.kind === "move") {
          solid.box(x - hw, 0, o.z - d, x + hw, o.h, o.z + d, COLORS.moverDark, COLORS.mover, 0.5 + hot, 0.8 + hot, COLORS.mover);
          solid.box(x - hw - 0.08, 0.15, o.z - d - 0.02, x - hw + 0.06, o.h - 0.1, o.z + d + 0.02, COLORS.boost, COLORS.boost, 1.3);
          solid.box(x + hw - 0.06, 0.15, o.z - d - 0.02, x + hw + 0.08, o.h - 0.1, o.z + d + 0.02, COLORS.boost, COLORS.boost, 1.3);
        } else if (o.kind === "high") {
          solid.box(x - hw, 0, o.z - d, x + hw, o.h, o.z + d, COLORS.dangerDark, COLORS.danger, 0.25 + hot, 0.7 + hot, COLORS.danger);
          solid.box(x - hw - 0.02, o.h - 0.12, o.z - d - 0.03, x + hw + 0.02, o.h + 0.02, o.z + d + 0.03, COLORS.dangerTop, COLORS.dangerTop, 1.4 + hot);
          for (let sx = x - hw + 0.25; sx < x + hw - 0.15; sx += 0.7) {
            solid.quad([
              sx,
              0.25,
              o.z - d - 0.01
            ], [
              sx + 0.22,
              0.25,
              o.z - d - 0.01
            ], [
              sx + 0.42,
              o.h - 0.3,
              o.z - d - 0.01
            ], [
              sx + 0.2,
              o.h - 0.3,
              o.z - d - 0.01
            ], COLORS.dangerTop, 1 + hot);
          }
        } else {
          solid.box(x - hw, 0, o.z - d, x + hw, o.h, o.z + d, COLORS.danger, COLORS.dangerTop, 0.45 + hot, 0.9 + hot, COLORS.danger);
          solid.box(x - hw - 0.02, o.h - 0.08, o.z - d - 0.03, x + hw + 0.02, o.h + 0.03, o.z + d + 0.03, [
            1,
            0.95,
            0.6
          ], [
            1,
            0.95,
            0.6
          ], 1.3 + hot);
        }
      }
      for (const p of slice(level.pads, z0, z1)) {
        const x = center(p.z) + p.u, hw = p.w / 2;
        const used = f.usedPads.has(p.id);
        const col = p.type === "boost" ? COLORS.boost : COLORS.jump;
        const e = used ? 0.25 : 0.9 + (f.tutorialPad === p.id ? 0.6 + Math.sin(t2 * 8) * 0.5 : 0);
        solid.quad([
          x - hw,
          0.02,
          p.z - 1
        ], [
          x - hw,
          0.02,
          p.z + 2
        ], [
          x + hw,
          0.02,
          p.z + 2
        ], [
          x + hw,
          0.02,
          p.z - 1
        ], col, e * 0.55);
        const pulse = t2 * (p.type === "boost" ? 3 : 2) % 1;
        for (let k = 0; k < 3; k++) {
          const zz = p.z - 0.6 + k * 0.9 + (used ? 0 : pulse * 0.3);
          const a = [
            x - hw * 0.75,
            0.03,
            zz
          ], b = [
            x,
            0.03,
            zz + 0.55
          ], c = [
            x + hw * 0.75,
            0.03,
            zz
          ];
          const a2 = [
            x - hw * 0.75,
            0.03,
            zz + 0.25
          ], c2 = [
            x + hw * 0.75,
            0.03,
            zz + 0.25
          ], b2 = [
            x,
            0.03,
            zz + 0.8
          ];
          solid.quad(a, a2, b2, b, [
            1,
            1,
            1
          ], e * 1.1);
          solid.quad(b, b2, c2, c, [
            1,
            1,
            1
          ], e * 1.1);
        }
        if (f.tutorialPad === p.id) ring(glow, x, 0.05, p.z + 0.5, 1.2 + Math.sin(t2 * 6) * 0.15, 0.12, col, 1.2);
      }
      for (const s of slice(level.signs, z0, z1)) {
        const x = center(s.z) + s.side * (halfAt(level, s.z) + 0.9);
        const col = s.type === "gap" ? COLORS.danger : s.type === "jump" ? COLORS.jump : [
          1,
          0.86,
          0.25
        ];
        solid.box(x - 0.06, 0, s.z - 0.06, x + 0.06, 1.3, s.z + 0.06, [
          0.25,
          0.25,
          0.3
        ], [
          0.4,
          0.4,
          0.45
        ], 0.1);
        solid.box(x - 0.5, 1.3, s.z - 0.05, x + 0.5, 2.2, s.z + 0.05, col, col, 1.1);
        const ic = [
          0.08,
          0.02,
          0.12
        ], zf = s.z - 0.07;
        if (s.type === "gap") {
          solid.quad([
            x - 0.3,
            2,
            zf
          ], [
            x + 0.3,
            2,
            zf
          ], [
            x + 0.05,
            1.5,
            zf
          ], [
            x - 0.05,
            1.5,
            zf
          ], ic, 0);
        } else if (s.type === "jump") {
          solid.quad([
            x - 0.05,
            2.05,
            zf
          ], [
            x + 0.05,
            2.05,
            zf
          ], [
            x + 0.3,
            1.55,
            zf
          ], [
            x - 0.3,
            1.55,
            zf
          ], ic, 0);
        } else {
          solid.quad([
            x - 0.42,
            1.95,
            zf
          ], [
            x - 0.08,
            1.75,
            zf
          ], [
            x - 0.08,
            1.75,
            zf
          ], [
            x - 0.42,
            1.55,
            zf
          ], ic, 0);
          solid.tri([
            x - 0.42,
            1.95,
            zf
          ], [
            x - 0.08,
            1.75,
            zf
          ], [
            x - 0.42,
            1.55,
            zf
          ], ic, 0);
          solid.tri([
            x + 0.42,
            1.95,
            zf
          ], [
            x + 0.42,
            1.55,
            zf
          ], [
            x + 0.08,
            1.75,
            zf
          ], ic, 0);
        }
      }
      for (const c of slice(level.coins, z0, Math.min(z1, f.view.z + 160))) {
        if (f.collected.has(c.id)) continue;
        const x = center(c.z) + c.u, y = c.y + 0.5;
        const spin = Math.abs(Math.cos(t2 * 4 + c.z * 0.3)) * 0.85 + 0.15;
        disc(solid, x, y, c.z, 0.26, spin, COLORS.coinDark, 0.5);
        disc(solid, x, y, c.z - 0.01, 0.18, spin, COLORS.coin, 0.9);
      }
      if (f.finishZ && f.finishZ > z0 && f.finishZ < z1) {
        const fz = f.finishZ, c = center(fz), h = halfAt(level, fz) + 0.7;
        const cols = [
          COLORS.boost,
          COLORS.coin,
          COLORS.mover
        ];
        solid.box(c - h - 0.3, 0, fz - 0.2, c - h, 5.2, fz + 0.2, COLORS.white, COLORS.white, 1.4);
        solid.box(c + h, 0, fz - 0.2, c + h + 0.3, 5.2, fz + 0.2, COLORS.white, COLORS.white, 1.4);
        cols.forEach((col, i) => solid.box(c - h - 0.3, 4.4 + i * 0.35, fz - 0.15, c + h + 0.3, 4.7 + i * 0.35, fz + 0.15, col, col, 1.5));
        cols.forEach((col, i) => solid.quad([
          c - h,
          0.02,
          fz - 0.6 + i * 0.4
        ], [
          c - h,
          0.02,
          fz - 0.3 + i * 0.4
        ], [
          c + h,
          0.02,
          fz - 0.3 + i * 0.4
        ], [
          c + h,
          0.02,
          fz - 0.6 + i * 0.4
        ], col, 1.2));
      }
      {
        const pz0 = Math.ceil((f.cam.z + 3) / 5) * 5, pz1 = Math.min(z1, f.view.z + 140);
        const cl = f.palette.roles[3], cr = f.palette.roles[4];
        for (let pz = pz0; pz < pz1; pz += 5) {
          if (gapAt(level, pz)) continue;
          const c = center(pz), hh = halfAt(level, pz);
          solid.box(c - hh - 0.14, 0, pz - 0.05, c - hh - 0.04, 0.42, pz + 0.05, cl, cl, 1);
          solid.box(c + hh + 0.04, 0, pz - 0.05, c + hh + 0.14, 0.42, pz + 0.05, cr, cr, 1);
        }
      }
      for (const mk of slice(level.markers, Math.max(z0, f.view.z + 2), z1)) {
        ring(glow, center(mk.z) + mk.u, 0.03, mk.z, 0.55, 0.08, COLORS.marker, 0.8);
      }
      if (!f.dead && !f.hideBall) {
        const v0 = f.view, hx = center(v0.z) + v0.u, hy = 0.36 + v0.y, hz = v0.z + 0.05;
        const hc = skin.trail && skin.trail[0] || [
          1,
          0.6,
          0.25
        ];
        const n = 16, pulse = Math.sin(t2 * 4) * 0.02;
        const P = (a, r) => [
          hx + Math.cos(a) * r,
          hy + Math.sin(a) * r,
          hz
        ];
        for (let i = 0; i < n; i++) {
          const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
          glow.tri([
            hx,
            hy,
            hz
          ], P(a0, 0.42), P(a1, 0.42), hc.map((c) => c * 0.3), 1);
          glow.quad(P(a0, 0.42), P(a1, 0.42), P(a1, 0.56 + pulse), P(a0, 0.56 + pulse), hc.map((c) => c * 0.1), 1);
        }
      }
      if (f.shield && !f.dead) {
        const v0 = f.view, sx = center(v0.z) + v0.u, sy = 0.36 + v0.y;
        const n = 20, r = 0.62 + Math.sin(t2 * 6) * 0.04;
        for (let i = 0; i < n; i++) {
          const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
          const p = (a, rr) => [
            sx + Math.cos(a) * rr,
            sy + Math.sin(a) * rr,
            v0.z
          ];
          glow.quad(p(a0, r), p(a1, r), p(a1, r + 0.07), p(a0, r + 0.07), POWER_COLORS.shield, 1);
        }
      }
      const v = f.view;
      const bx = center(v.z) + v.u;
      if (!f.dead && !gapAt(level, v.z) && Math.abs(v.u) < halfAt(level, v.z)) {
        const s = 0.42 + v.y * 0.05;
        const sh = f.palette.roles[1].map((c) => c * 0.35);
        flatDisc(solid, bx, 8e-3, v.z, s, s * 0.75, sh);
      }
      const tr = f.trail;
      if (tr && tr.length > 1) {
        const cols = skin.trail || [
          [
            1,
            0.6,
            0.25
          ]
        ], n = cols.length;
        for (let i = 1; i < tr.length; i++) {
          const a = tr[i - 1], b = tr[i];
          const fa = (i - 1) / tr.length, fb = i / tr.length;
          const wa = 0.03 + 0.2 * fa, wb = 0.03 + 0.2 * fb;
          for (let k = 0; k < n; k++) {
            const s0 = -1 + 2 * k / n, s1 = -1 + 2 * (k + 1) / n;
            const ca = cols[k].map((c) => c * fa * fa * 0.7), cb = cols[k].map((c) => c * fb * fb * 0.7);
            glow.tri([
              a.x + wa * s0,
              a.y,
              a.z
            ], [
              b.x + wb * s0,
              b.y,
              b.z
            ], [
              b.x + wb * s1,
              b.y,
              b.z
            ], cb, 1);
            glow.tri([
              a.x + wa * s0,
              a.y,
              a.z
            ], [
              b.x + wb * s1,
              b.y,
              b.z
            ], [
              a.x + wa * s1,
              a.y,
              a.z
            ], ca, 1);
          }
        }
      }
      for (const it of slice(level.items, z0, z1)) {
        if (f.picked && f.picked.has(it.id)) continue;
        ring(glow, center(it.z) + it.u, 0.04, it.z, 0.5 + Math.sin(t2 * 5 + it.z) * 0.05, 0.07, POWER_COLORS[it.type], 1);
      }
      for (const p of f.particles) {
        const h = p.size;
        glow.quad([
          p.x - h,
          p.y - h,
          p.z
        ], [
          p.x + h,
          p.y - h,
          p.z
        ], [
          p.x + h,
          p.y + h,
          p.z
        ], [
          p.x - h,
          p.y + h,
          p.z
        ], p.color, 1);
      }
    }
    function disc(m, x, y, z, r, sx, col, e) {
      const n = 10;
      for (let i = 0; i < n; i++) {
        const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
        m.tri([
          x,
          y,
          z
        ], [
          x + Math.cos(a0) * r * sx,
          y + Math.sin(a0) * r,
          z
        ], [
          x + Math.cos(a1) * r * sx,
          y + Math.sin(a1) * r,
          z
        ], col, e);
      }
    }
    function flatDisc(m, x, y, z, rx, rz, col) {
      const n = 12;
      for (let i = 0; i < n; i++) {
        const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
        m.tri([
          x,
          y,
          z
        ], [
          x + Math.cos(a0) * rx,
          y,
          z + Math.sin(a0) * rz
        ], [
          x + Math.cos(a1) * rx,
          y,
          z + Math.sin(a1) * rz
        ], col, 0);
      }
    }
    function ring(m, x, y, z, r, w, col, e) {
      const n = 24;
      for (let i = 0; i < n; i++) {
        const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
        const p = (a, rr) => [
          x + Math.cos(a) * rr,
          y,
          z + Math.sin(a) * rr
        ];
        m.quad(p(a0, r), p(a1, r), p(a1, r + w), p(a0, r + w), col, e);
      }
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
      gl.enableVertexAttribArray(a.aRole);
      gl.vertexAttribPointer(a.aRole, 1, gl.FLOAT, false, B, 40);
    }
    function unbindScene() {
      const a = progScene.a;
      for (const k of [
        "aPos",
        "aNormal",
        "aColor",
        "aEmissive",
        "aRole"
      ]) gl.disableVertexAttribArray(a[k]);
    }
    function sceneUniforms(f, glowPass, vw, vh) {
      const u = progScene.u, cam = f.cam;
      gl.useProgram(progScene);
      gl.uniform3f(u.uCam, cam.x + cam.shakeX, cam.y + cam.shakeY, cam.z);
      gl.uniform3f(u.uProj, 2 * cam.focal / vw, 2 * cam.focal / vh, 1 - 2 * HORIZON);
      gl.uniform2f(u.uRoll, Math.cos(cam.roll), Math.sin(cam.roll));
      const far = VIEW_FAR + 30;
      gl.uniform2f(u.uDepth, (far + NEAR) / (far - NEAR), -2 * far * NEAR / (far - NEAR));
      gl.uniform3fv(u.uRoles, f.palette.roles.flat());
      gl.uniform3fv(u.uFog, f.palette.horizon.map((c) => c * 0.6));
      gl.uniform1f(u.uFar, VIEW_FAR + 10);
      gl.uniform1f(u.uGlow, glowPass ? 1 : 0);
      gl.uniform1f(u.uAlpha, 1);
      gl.uniform4f(u.uTint, 0, 0, 0, 0);
      gl.uniformMatrix4fv(u.uModel, false, ident);
    }
    function drawSky(f, glowPass, vw, vh) {
      const p = progSky, u = p.u, pal = f.palette, cam = f.cam;
      gl.useProgram(p);
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(p.a.aPos);
      gl.vertexAttribPointer(p.a.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(u.uHalf, vw / 2, vh / 2);
      gl.uniform1f(u.uFocal, cam.focal);
      gl.uniform1f(u.uHorizonNdc, 1 - 2 * HORIZON);
      gl.uniform2f(u.uRoll, Math.cos(cam.roll), Math.sin(cam.roll));
      gl.uniform3f(u.uCam, cam.x, cam.y, cam.z);
      gl.uniform1f(u.uTime, f.time);
      gl.uniform1f(u.uGlow, glowPass ? 1 : 0);
      gl.uniform1f(u.uSpeed, f.view.speed);
      gl.uniform3fv(u.uTop, pal.skyTop);
      gl.uniform3fv(u.uMid, pal.skyMid);
      gl.uniform3fv(u.uHorizon, pal.horizon);
      gl.uniform3fv(u.uSun, pal.sun);
      gl.uniform3fv(u.uSunEdge, pal.sunEdge);
      gl.uniform3fv(u.uGrid, pal.grid);
      gl.uniform3fv(u.uVoid, pal.void);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disableVertexAttribArray(p.a.aPos);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
    }
    function ballModel(f) {
      const v = f.view, r = 0.36 * (f.ballScale || 1);
      const x = center(v.z) + v.u, y = r + v.y + (f.ballDrop || 0);
      const a = -(f.rollZ ?? v.z) / r * 0.75, lean = -v.vu * 0.05;
      const sq = f.squash || 0;
      const ca = Math.cos(a), sa = Math.sin(a), cl = Math.cos(lean), sl = Math.sin(lean);
      const sxz = r * (1 + sq * 0.25), syy = r * (1 - sq * 0.3);
      model[0] = cl * sxz;
      model[1] = sl * sxz;
      model[2] = 0;
      model[3] = 0;
      model[4] = -sl * ca * syy;
      model[5] = cl * ca * syy;
      model[6] = sa * syy;
      model[7] = 0;
      model[8] = sl * sa * sxz;
      model[9] = -cl * sa * sxz;
      model[10] = ca * sxz;
      model[11] = 0;
      model[12] = x;
      model[13] = y - sq * r * 0.3;
      model[14] = v.z;
      model[15] = 1;
      return model;
    }
    const gemMat = new Float32Array(16);
    function gemModel(x, y, z, spin, s) {
      const c = Math.cos(spin) * s, sn = Math.sin(spin) * s;
      gemMat.set([
        c,
        0,
        -sn,
        0,
        0,
        s * 1.3,
        0,
        0,
        sn,
        0,
        c,
        0,
        x,
        y,
        z,
        1
      ]);
      return gemMat;
    }
    function drawWorld(f, glowPass, vw, vh) {
      sceneUniforms(f, glowPass, vw, vh);
      const u = progScene.u;
      for (const seg of segments.values()) {
        bindScene(seg.buffer);
        gl.drawArrays(gl.TRIANGLES, 0, seg.count);
      }
      if (quality.islands) for (const isl of islands.values()) {
        bindScene(isl.buffer);
        gl.drawArrays(gl.TRIANGLES, 0, isl.count);
      }
      if (solid.count) {
        bindScene(solidBuf);
        gl.drawArrays(gl.TRIANGLES, 0, solid.count);
      }
      if (!f.hideBall && ball2.buffer) {
        bindScene(ball2.buffer);
        gl.uniformMatrix4fv(u.uModel, false, ballModel(f));
        if (f.ballFlash) gl.uniform4f(u.uTint, 1, 1, 1, f.ballFlash);
        gl.drawArrays(gl.TRIANGLES, 0, ball2.count);
        gl.uniform4f(u.uTint, 0, 0, 0, 0);
        gl.uniformMatrix4fv(u.uModel, false, ident);
      }
      if (f.ghosts && f.ghosts.length && ghostBall.buffer) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        bindScene(ghostBall.buffer);
        for (const g of f.ghosts) {
          if (g.z < f.cam.z + 4) continue;
          gemMat.set([
            0.36,
            0,
            0,
            0,
            0,
            0.36,
            0,
            0,
            0,
            0,
            0.36,
            0,
            g.x,
            g.y,
            g.z,
            1
          ]);
          gl.uniformMatrix4fv(u.uModel, false, gemMat);
          gl.uniform4f(u.uTint, g.color[0], g.color[1], g.color[2], 0.6);
          gl.uniform1f(u.uAlpha, glowPass ? 1 : 0.5);
          gl.drawArrays(gl.TRIANGLES, 0, ghostBall.count);
        }
        gl.uniform1f(u.uAlpha, 1);
        gl.uniform4f(u.uTint, 0, 0, 0, 0);
        gl.uniformMatrix4fv(u.uModel, false, ident);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
      if (gem.buffer && level.items.length) {
        bindScene(gem.buffer);
        for (const it of slice(level.items, f.cam.z + 10, f.view.z + VIEW_FAR)) {
          if (f.picked && f.picked.has(it.id)) continue;
          gl.uniformMatrix4fv(u.uModel, false, gemModel(center(it.z) + it.u, 0.75 + Math.sin(f.time * 3 + it.z) * 0.12, it.z, f.time * 2.2 + it.z, 0.42));
          const c = POWER_COLORS[it.type];
          gl.uniform4f(u.uTint, c[0], c[1], c[2], 0.85);
          gl.drawArrays(gl.TRIANGLES, 0, gem.count);
        }
        gl.uniform4f(u.uTint, 0, 0, 0, 0);
        gl.uniformMatrix4fv(u.uModel, false, ident);
      }
      if (glow.count) {
        bindScene(glowBuf);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.depthMask(false);
        gl.drawArrays(gl.TRIANGLES, 0, glow.count);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
      unbindScene();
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
      if (!gl || lost || !level || gl.isContextLost()) return;
      syncStatic(f.cam.z, f.view.z + VIEW_FAR);
      buildDynamic(f);
      for (const [buf, m] of [
        [
          solidBuf,
          solid
        ],
        [
          glowBuf,
          glow
        ]
      ]) {
        if (!m.count) continue;
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, m.raw.byteLength, gl.DYNAMIC_DRAW);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.raw.subarray(0, m.count * STRIDE));
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.DEPTH_TEST);
      drawSky(f, false, width, height);
      drawWorld(f, false, width, height);
      if (fbA && fbB) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbA.fb);
        gl.viewport(0, 0, fbA.w, fbA.h);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        drawSky(f, true, width, height);
        drawWorld(f, true, width, height);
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
          gl.uniform1f(u.uStrength, f.glow ?? 1.2);
          gl.uniform4f(u.uFlash, fl[0], fl[1], fl[2], fl[3]);
        });
        gl.disable(gl.BLEND);
      } else if (f.flash && f.flash[3] > 0) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        const fl = f.flash;
        post(progAdd, null, null, (u) => {
          gl.uniform1f(u.uStrength, 0);
          gl.uniform4f(u.uFlash, fl[0], fl[1], fl[2], fl[3]);
        });
        gl.disable(gl.BLEND);
      }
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
      setLevel,
      setSkin,
      setQuality,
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/core/combo.js
  function createCombo() {
    return {
      level: 1,
      meter: 0,
      idle: 0,
      best: 1
    };
  }
  function addCombo(combo2, amount) {
    combo2.idle = 0;
    combo2.meter += amount;
    let up = false;
    while (combo2.meter >= 1) {
      if (combo2.level < COMBO_MAX) {
        combo2.level++;
        combo2.meter -= 1;
        up = true;
      } else {
        combo2.meter = 1;
        break;
      }
    }
    combo2.best = Math.max(combo2.best, combo2.level);
    return up ? "up" : "";
  }
  function tickCombo(combo2, dt) {
    combo2.idle += dt;
    if (combo2.idle > 1.5) combo2.meter = Math.max(0, combo2.meter - dt * 0.15);
    if (combo2.idle >= COMBO_TIMEOUT) {
      combo2.idle = 0;
      if (combo2.level > 1) {
        combo2.level--;
        combo2.meter = 0.5;
        return "down";
      }
      combo2.meter = 0;
    }
    return "";
  }
  function comboTimeLeft(combo2) {
    return Math.max(0, 1 - combo2.idle / COMBO_TIMEOUT);
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/render/overlay.js
  var FONT = "'Lilita One', 'Fredoka', system-ui, sans-serif";
  function createOverlay(canvas) {
    const ctx = canvas.getContext("2d");
    let w = 1, h = 1, dpr = 1;
    const popups = [];
    let banner = null;
    let scorePulse = 0, comboPulse = 0, lastCombo = 1, lastScore = 0;
    function resize(maxDpr = 2) {
      w = Math.max(1, canvas.clientWidth);
      h = Math.max(1, canvas.clientHeight);
      dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    function popup(text, color = "#fff", size = 1) {
      if (popups.length > 5) popups.shift();
      popups.push({
        text,
        color,
        size,
        life: 1.1,
        max: 1.1,
        slot: popups.length
      });
    }
    function showBanner(text, sub = "", color = "#fff", life = 1.8) {
      banner = {
        text,
        sub,
        color,
        life,
        max: life
      };
    }
    const unit = () => Math.min(w, h);
    function outlined(text, x, y, size, fill, align = "center", stroke = "rgba(10,0,30,0.85)") {
      ctx.font = `${size}px ${FONT}`;
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.lineWidth = Math.max(2, size * 0.16);
      ctx.strokeStyle = stroke;
      ctx.strokeText(text, x, y);
      ctx.fillStyle = fill;
      ctx.fillText(text, x, y);
    }
    function speedLines(f) {
      const k = Math.max(0, Math.min(1, (f.view.speed - 24) / 22));
      if (k <= 0 || f.calm) return;
      const cx = w / 2, cy = HORIZON * h;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = `rgba(255,255,255,${0.12 + 0.25 * k})`;
      const n = Math.round(10 + 16 * k);
      for (let i = 0; i < n; i++) {
        const seed = Math.sin(i * 12.9898 + Math.floor(f.time * 14 + i) * 78.233) * 43758.5453;
        const r = seed - Math.floor(seed);
        const a = r * Math.PI * 2;
        const start = 0.55 + 0.3 * (r * 7 % 1);
        const len = 0.15 + 0.25 * k;
        const R = Math.hypot(w, h) * 0.7;
        ctx.lineWidth = 1 + 2 * k * (r * 13 % 1);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * R * start, cy + Math.sin(a) * R * start);
        ctx.lineTo(cx + Math.cos(a) * R * (start + len), cy + Math.sin(a) * R * (start + len));
        ctx.stroke();
      }
      ctx.restore();
    }
    const fmtTime2 = (s) => {
      const m = Math.floor(s / 60), r = s - m * 60;
      return (m ? m + ":" + r.toFixed(1).padStart(4, "0") : r.toFixed(1)).replace(".", t("num.decimal"));
    };
    const gapText = (g) => (g < 0 ? "\u2212" : "+") + Math.abs(g).toFixed(1).replace(".", t("num.decimal")) + " s";
    function raceHud(f) {
      const u = unit(), r = f.race;
      const top = f.safeTop + u * 0.075;
      outlined(fmtTime2(r.time), w / 2, top, u * 0.1, "#ffffff");
      const bw = Math.min(w * 0.5, u * 0.55), bx = w / 2 - bw / 2, by = top + u * 0.07;
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.fillRect(bx, by, bw, u * 0.012);
      ctx.fillStyle = "#5ff6ff";
      ctx.fillRect(bx, by, bw * r.progress, u * 0.012);
      let line = t("race.place", {
        p: r.place,
        n: r.of
      });
      if (r.gap !== null && r.gap !== void 0) line += "  \xB7  " + gapText(r.gap);
      outlined(line, w / 2, by + u * 0.05, u * 0.038, r.gap !== null && r.gap !== void 0 ? r.gap <= 0 ? "#7dffb0" : "#ff8aa6" : "#ffffff");
    }
    function ghostLabels(f) {
      const u = unit();
      for (const g of f.ghostLabels || []) {
        if (g.at.y < HORIZON * h + 4 || g.at.y > h) continue;
        ctx.globalAlpha = 0.85;
        outlined(g.text, g.at.x, g.at.y - u * 0.02, Math.max(11, Math.min(u * 0.034, g.at.scale * 0.6)), g.color);
        ctx.globalAlpha = 1;
      }
    }
    function hud(f, dt) {
      if (f.race && f.race.daily) {
        raceHud(f);
        comboRing(f, dt, f.safeTop + unit() * 0.26);
        return;
      }
      const u = unit();
      const top = f.safeTop + u * 0.075;
      const score = Math.floor(f.run.score);
      if (score - lastScore >= 50) scorePulse = 1;
      lastScore = score;
      scorePulse = Math.max(0, scorePulse - dt * 4);
      const size = u * 0.1 * (1 + scorePulse * 0.08);
      outlined(formatNumber(score), w / 2, top, size, "#ffffff");
      if (f.race && f.race.rival && (f.race.gap === null || f.race.gap === void 0)) {
        const rv = f.race.rival;
        const text = rv.dist === null ? t("rival.gone") : rv.dist > 0 ? t("rival.ahead", {
          m: Math.round(rv.dist)
        }) : t("rival.behind", {
          m: Math.round(-rv.dist)
        });
        outlined(text, w / 2, top + size * 0.62, u * 0.034, rv.dist !== null && rv.dist <= 0 ? "#7dffb0" : "#ffb35c");
      } else if (f.race && f.race.gap !== null && f.race.gap !== void 0) {
        outlined(gapText(f.race.gap), w / 2, top + size * 0.62, u * 0.036, f.race.gap <= 0 ? "#7dffb0" : "#ff8aa6");
      } else if (f.best > 0) {
        const beat = score > f.best;
        outlined(beat ? t("hud.newBest") : `${t("hud.best")} ${formatNumber(f.best)}`, w / 2, top + size * 0.62, u * 0.032, beat ? "#ffe14d" : "rgba(255,255,255,0.7)");
      }
      comboRing(f, dt, top + size * 1.25);
    }
    function comboRing(f, dt, cy0) {
      const u = unit();
      const combo2 = f.run.combo;
      if (combo2.level !== lastCombo) {
        if (combo2.level > lastCombo) comboPulse = 1;
        lastCombo = combo2.level;
      }
      comboPulse = Math.max(0, comboPulse - dt * 3);
      if (combo2.level > 1 || combo2.meter > 0.05) {
        const cy = cy0, r = u * 0.05 * (1 + comboPulse * 0.25);
        const hue = [
          0,
          190,
          160,
          120,
          55,
          30,
          320,
          285,
          0
        ][combo2.level] ?? 0;
        const col = `hsl(${hue}, 100%, 62%)`;
        ctx.save();
        ctx.lineWidth = u * 9e-3;
        ctx.strokeStyle = "rgba(0,0,0,0.45)";
        ctx.beginPath();
        ctx.arc(w / 2, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = f.lowFx ? 0 : 12;
        ctx.beginPath();
        ctx.arc(w / 2, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * comboTimeLeft(combo2));
        ctx.stroke();
        ctx.lineWidth = u * 5e-3;
        ctx.strokeStyle = "rgba(255,255,255,0.8)";
        ctx.beginPath();
        ctx.arc(w / 2, cy, r * 0.72, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, combo2.meter));
        ctx.stroke();
        ctx.restore();
        outlined("x" + combo2.level, w / 2, cy + 1, r * 0.95, col);
      }
    }
    const POWER_STYLE = {
      shield: [
        "#7dffb0",
        "S"
      ],
      magnet: [
        "#ffb21a",
        "M"
      ],
      turbo: [
        "#e9e2ff",
        "T"
      ]
    };
    function powers(f) {
      const p = f.power;
      if (!p) return;
      const list = [];
      if (p.shield) list.push([
        "shield",
        1
      ]);
      if (p.magnet > 0) list.push([
        "magnet",
        p.magnet / 8
      ]);
      if (p.turbo > 0) list.push([
        "turbo",
        p.turbo / 8
      ]);
      if (!list.length) return;
      const u = unit(), r = u * 0.032, y = f.safeTop + u * 0.075, gap = r * 2.6;
      let x = w - f.safeRight - u * 0.06 - (list.length - 1) * gap;
      for (const [kind, share] of list) {
        const [col, letter] = POWER_STYLE[kind];
        ctx.save();
        ctx.fillStyle = "rgba(10,2,30,0.55)";
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = col;
        ctx.lineWidth = u * 7e-3;
        ctx.beginPath();
        ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * share);
        ctx.stroke();
        ctx.restore();
        outlined(letter, x, y + 1, r * 1.1, col);
        x += gap;
      }
    }
    function drawPopups(f, dt) {
      const u = unit();
      const by = f.ballScreen ? f.ballScreen.y : h * 0.74;
      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        p.life -= dt;
        if (p.life <= 0) {
          popups.splice(i, 1);
          continue;
        }
        const age = 1 - p.life / p.max;
        const slot = popups.length - 1 - i;
        const y = by + u * 0.1 + slot * u * 0.055 - age * u * 0.03;
        const pop = age < 0.12 ? 0.7 + age / 0.12 * 0.4 : 1.1 - Math.min(0.1, age - 0.12);
        ctx.globalAlpha = Math.min(1, p.life / 0.3);
        outlined(p.text, w / 2, Math.min(h - f.safeBottom - u * 0.04, y), u * 0.05 * p.size * pop, p.color);
        ctx.globalAlpha = 1;
      }
    }
    function drawBanner(f, dt) {
      if (!banner) return;
      banner.life -= dt;
      if (banner.life <= 0) {
        banner = null;
        return;
      }
      const u = unit();
      const age = 1 - banner.life / banner.max;
      const s = age < 0.15 ? 0.6 + age / 0.15 * 0.5 : age > 0.8 ? 1.1 - (age - 0.8) * 2 : 1.1 - (age - 0.15) * 0.1;
      ctx.globalAlpha = Math.min(1, banner.life / 0.35);
      const y = Math.min(f.safeTop + u * 0.36, HORIZON * h + u * 0.02);
      outlined(banner.text, w / 2, y, u * 0.09 * s, banner.color);
      if (banner.sub) outlined(banner.sub, w / 2, y + u * 0.07, u * 0.04, "#ffffff");
      ctx.globalAlpha = 1;
    }
    function tutorial(f) {
      const tut = f.tutorial;
      if (!tut) return;
      const u = unit();
      const bx = f.ballScreen ? f.ballScreen.x : w / 2;
      const by = Math.min(h - f.safeBottom - u * 0.12, (f.ballScreen ? f.ballScreen.y : h * 0.74) + u * 0.17);
      const ph = f.time * 1.1 % 1;
      let x = bx, y = by;
      ctx.save();
      ctx.globalAlpha = Math.min(1, tut.alpha ?? 1);
      if (tut.type === "steer") {
        x = bx + Math.sin(ph * Math.PI * 2) * u * 0.16;
        arrow(bx - u * 0.24, by, -1, 0, u);
        arrow(bx + u * 0.24, by, 1, 0, u);
      } else {
        y = by - Math.min(1, ph * 1.6) * u * 0.12;
        arrow(bx, by - u * 0.2, 0, -1, u);
      }
      hand(x, y, u * 0.07);
      ctx.restore();
    }
    function arrow(x, y, dx, dy, u) {
      const s = u * 0.035;
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.beginPath();
      ctx.moveTo(x + dx * s, y + dy * s);
      ctx.lineTo(x - dy * s * 0.8 - dx * s * 0.4, y + dx * s * 0.8 - dy * s * 0.4);
      ctx.lineTo(x + dy * s * 0.8 - dx * s * 0.4, y - dx * s * 0.8 - dy * s * 0.4);
      ctx.closePath();
      ctx.fill();
    }
    function hand(x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "rgba(20,0,50,0.8)";
      ctx.lineWidth = s * 0.12;
      const rr = (x0, y0, ww, hh, r) => ctx.roundRect ? ctx.roundRect(x0, y0, ww, hh, r) : ctx.rect(x0, y0, ww, hh);
      const shape = () => {
        ctx.beginPath();
        rr(-s * 0.18, -s * 0.9, s * 0.36, s * 1, s * 0.18);
        rr(-s * 0.5, -s * 0.15, s * 1, s * 0.85, s * 0.3);
        rr(-s * 0.72, -s * 0.05, s * 0.35, s * 0.5, s * 0.17);
      };
      shape();
      ctx.stroke();
      shape();
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.6)";
      ctx.lineWidth = s * 0.06;
      ctx.beginPath();
      ctx.arc(0, -s * 0.9, s * 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    function deathMarker(f) {
      const d = f.deathMark;
      if (!d) return;
      const u = unit();
      const pulse = 1 + Math.sin(f.time * 10) * 0.12;
      ctx.save();
      ctx.strokeStyle = "#ff2b55";
      ctx.lineWidth = u * 0.012;
      ctx.shadowColor = "#ff2b55";
      ctx.shadowBlur = f.lowFx ? 0 : 16;
      ctx.beginPath();
      ctx.arc(d.x, d.y, u * 0.08 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    function draw(f, dt) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (f.view) speedLines(f);
      deathMarker(f);
      tutorial(f);
      if (!f.hideHud && f.run) {
        ghostLabels(f);
        hud(f, dt);
        powers(f);
      }
      drawPopups(f, dt);
      drawBanner(f, dt);
    }
    function clear() {
      popups.length = 0;
      banner = null;
      lastCombo = 1;
      lastScore = 0;
    }
    return {
      resize,
      draw,
      popup,
      showBanner,
      clear
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/render/particles.js
  var MAX = 700;
  function createParticles() {
    const pool = Array.from({
      length: MAX
    }, () => ({
      alive: false,
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      max: 1,
      size: 0.05,
      size0: 0.05,
      color: [
        1,
        1,
        1
      ],
      col0: [
        1,
        1,
        1
      ],
      grav: 0,
      drag: 0
    }));
    const live = [];
    let cursor = 0;
    let budget = 1;
    function spawn(x, y, z, vx, vy, vz, life, size, color, grav = 9, drag = 0.5) {
      if (budget < 1 && Math.random() > budget) return;
      for (let n = 0; n < MAX; n++) {
        const p = pool[cursor];
        cursor = (cursor + 1) % MAX;
        if (p.alive) continue;
        p.alive = true;
        p.x = x;
        p.y = y;
        p.z = z;
        p.vx = vx;
        p.vy = vy;
        p.vz = vz;
        p.life = life;
        p.max = life;
        p.size0 = p.size = size;
        p.col0 = color;
        p.color = [
          color[0],
          color[1],
          color[2]
        ];
        p.grav = grav;
        p.drag = drag;
        return;
      }
    }
    function update(dt) {
      live.length = 0;
      for (const p of pool) {
        if (!p.alive) continue;
        p.life -= dt;
        if (p.life <= 0) {
          p.alive = false;
          continue;
        }
        const k = Math.max(0, 1 - p.drag * dt);
        p.vx *= k;
        p.vz *= k;
        p.vy -= p.grav * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        const f = p.life / p.max;
        p.size = p.size0 * (0.4 + 0.6 * f);
        p.color[0] = p.col0[0] * f;
        p.color[1] = p.col0[1] * f;
        p.color[2] = p.col0[2] * f;
        live.push(p);
      }
      return live;
    }
    const R = (a, b) => a + Math.random() * (b - a);
    return {
      live,
      update,
      clear() {
        for (const p of pool) p.alive = false;
        live.length = 0;
      },
      setBudget(b) {
        budget = b;
      },
      // sparks flying off the edge the ball rides on
      edgeSparks(x, y, z, side, speed, color) {
        for (let i = 0; i < 3; i++) spawn(x + side * 0.25, y, z + R(-0.2, 0.3), side * R(1, 4), R(1.5, 4), speed * R(0.2, 0.6), R(0.2, 0.45), R(0.04, 0.08), color, 12, 1.5);
      },
      burst(x, y, z, n, color, speed = 4, size = 0.08, life = 0.6, vz = 0) {
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2, b = Math.random() * Math.PI - Math.PI / 2;
          const s = speed * R(0.4, 1);
          spawn(x, y, z, Math.cos(a) * Math.cos(b) * s, Math.sin(b) * s + speed * 0.4, Math.sin(a) * Math.cos(b) * s + vz, life * R(0.6, 1.2), size * R(0.6, 1.3), color, 8, 1.2);
        }
      },
      dust(x, y, z, color, speed) {
        spawn(x + R(-0.15, 0.15), y, z, R(-0.4, 0.4), R(0.2, 0.8), speed * R(0.6, 0.85), R(0.25, 0.5), R(0.03, 0.06), color, 0, 2);
      },
      confetti(x, y, z, n, colors, vz = 0) {
        for (let i = 0; i < n; i++) spawn(x + R(-3, 3), y + R(1, 4), z + R(2, 8), R(-3, 3), R(2, 6), vz + R(-1, 3), R(1.2, 2.2), R(0.08, 0.14), colors[i % colors.length], 3, 0.8);
      },
      rain(x, y, z, n, color, vz) {
        for (let i = 0; i < n; i++) spawn(x + R(-3.5, 3.5), y + R(2, 6), z + R(4, 30), R(-0.5, 0.5), R(-2, 0), vz * R(0.3, 0.7), R(0.6, 1.2), R(0.05, 0.1), color, 5, 0.3);
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/audio/music.js
  var SONGS = [
    {
      bpm: 116,
      wave: "sawtooth",
      arpWave: "triangle",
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
          3
        ],
        [
          3,
          74,
          1
        ],
        [
          4,
          76,
          2
        ],
        [
          6,
          79,
          2
        ],
        [
          8,
          81,
          6
        ],
        [
          16,
          77,
          3
        ],
        [
          19,
          76,
          1
        ],
        [
          20,
          77,
          2
        ],
        [
          22,
          81,
          2
        ],
        [
          24,
          79,
          6
        ],
        [
          32,
          76,
          3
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
          38,
          79,
          2
        ],
        [
          40,
          83,
          4
        ],
        [
          44,
          81,
          4
        ],
        [
          48,
          79,
          3
        ],
        [
          51,
          76,
          1
        ],
        [
          52,
          74,
          4
        ],
        [
          56,
          76,
          8
        ]
      ]
    },
    {
      bpm: 122,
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
          86,
          4
        ],
        [
          8,
          84,
          2
        ],
        [
          10,
          83,
          2
        ],
        [
          12,
          79,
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
          83,
          4
        ],
        [
          24,
          81,
          8
        ],
        [
          32,
          79,
          2
        ],
        [
          34,
          83,
          2
        ],
        [
          36,
          86,
          4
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
          83,
          4
        ],
        [
          52,
          81,
          4
        ],
        [
          56,
          78,
          8
        ]
      ]
    },
    {
      bpm: 110,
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
          4
        ],
        [
          4,
          77,
          2
        ],
        [
          6,
          76,
          2
        ],
        [
          8,
          74,
          4
        ],
        [
          12,
          72,
          4
        ],
        [
          16,
          70,
          4
        ],
        [
          20,
          74,
          4
        ],
        [
          24,
          72,
          8
        ],
        [
          32,
          74,
          4
        ],
        [
          36,
          77,
          2
        ],
        [
          38,
          81,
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
          76,
          4
        ],
        [
          52,
          73,
          4
        ],
        [
          56,
          74,
          8
        ]
      ]
    },
    {
      bpm: 126,
      wave: "square",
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
          79,
          2
        ],
        [
          8,
          84,
          4
        ],
        [
          12,
          82,
          4
        ],
        [
          16,
          80,
          2
        ],
        [
          18,
          79,
          2
        ],
        [
          20,
          75,
          4
        ],
        [
          24,
          77,
          8
        ],
        [
          32,
          72,
          1
        ],
        [
          34,
          72,
          1
        ],
        [
          36,
          75,
          2
        ],
        [
          38,
          79,
          2
        ],
        [
          40,
          86,
          4
        ],
        [
          44,
          84,
          4
        ],
        [
          48,
          83,
          4
        ],
        [
          52,
          79,
          4
        ],
        [
          56,
          84,
          8
        ]
      ]
    }
  ];
  for (const s of SONGS) s.leadAt = new Map(s.lead.map(([st, m, l]) => [
    st,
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
  function layersFor(level, mode) {
    if (mode === "menu") return {
      kick: false,
      snare: false,
      hats: false,
      bass: true,
      pad: true,
      arp: true,
      lead: false
    };
    if (mode === "over") return {
      kick: false,
      snare: false,
      hats: false,
      bass: false,
      pad: true,
      arp: false,
      lead: false
    };
    return {
      kick: level > 0.05,
      hats: level > 0.22,
      snare: level > 0.32,
      bass: true,
      pad: true,
      arp: level > 0.45,
      lead: level > 0.65
    };
  }
  function createMusic(a) {
    let timer = 0, step = 0, nextTime = 0;
    let songIndex = 0, pendingSong = 0;
    let level = 0, mode = "menu", tempo = 1, pendingTempo = 1;
    let layers = layersFor(0, "menu");
    const song = () => SONGS[songIndex];
    const stepTime = () => 60 / (song().bpm * tempo) / 4;
    function playStep(s, t2) {
      const sg = song(), n = a.nodes, out = n.musicFilter;
      const bar = Math.floor(s / 16), st = s % 16, spb = stepTime();
      if (layers.kick && st % 4 === 0) kick(a, out, t2, 0.9);
      if (layers.snare && (st === 4 || st === 12)) snare(a, out, t2, 0.55);
      if (layers.hats && st % 2 === 1) hat(a, out, t2, st % 4 === 3 ? 0.7 : 0.35, st === 15);
      if (layers.bass && st % 2 === 0) bass(a, out, t2, sg.bass[bar] + BASS_PATTERN[st / 2], spb * 1.6, layers.kick ? 0.9 : 0.5, 0.5 + level);
      if (layers.pad && st === 0) pad(a, out, t2, sg.chords[bar], spb * 16, layers.kick ? 0.7 : 1);
      if (layers.lead) {
        const note = sg.leadAt.get(s);
        if (note) lead(a, out, n.delaySend, t2, note[0], spb * note[1], 0.75, sg.wave);
      }
      if (layers.arp && (mode !== "menu" || st % 2 === 0)) {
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
        pluck(a, out, t2, seq[st % 8] + 12, mode === "menu" ? 0.45 : 0.7, sg.arpWave);
      }
    }
    function schedule() {
      if (!a.ready) return;
      const now = a.ctx.currentTime;
      if (nextTime < now - 0.25 || nextTime > now + 1) nextTime = now + 0.05;
      while (nextTime < now + 0.13) {
        const s = step % 64;
        if (s % 16 === 0) {
          if (pendingSong !== songIndex) {
            songIndex = pendingSong;
            step = 0;
          }
          tempo = pendingTempo;
          layers = layersFor(level, mode);
        }
        playStep(step % 64, nextTime);
        nextTime += stepTime();
        step++;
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
      get running() {
        return !!timer;
      },
      setSong(i) {
        pendingSong = (i % SONGS.length + SONGS.length) % SONGS.length;
      },
      setMode(m) {
        if (m === mode) return;
        mode = m;
        layers = layersFor(level, mode);
        if (m === "run") {
          step = Math.floor(step / 16) * 16;
        }
      },
      // speed (m/s) and combo → intensity; the filter opens with it
      setIntensity(speed, combo2, kickIn = true) {
        level = Math.max(0, Math.min(1, (speed - 21) / 28 + (combo2 - 1) * 0.07));
        if (!kickIn) level = Math.min(level, 0.04);
        pendingTempo = 1 + Math.max(0, Math.min(0.14, (speed - 20) / 250));
        if (a.ctx) {
          const cutoff = mode === "menu" ? 1500 : mode === "over" ? 900 : 1200 + level * 14e3;
          a.nodes.musicFilter.frequency.setTargetAtTime(cutoff, a.ctx.currentTime, 0.25);
        }
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/audio/sfx.js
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
    24,
    26,
    28,
    31
  ];
  function createSfx(a) {
    let edge = null;
    let wind = null;
    const out = () => a.nodes.sfx;
    const now = () => a.ctx.currentTime;
    const ok = () => a.ready;
    function ensureEdge() {
      if (edge || !a.ctx) return;
      const ctx = a.ctx;
      const src = ctx.createBufferSource();
      src.buffer = a.noise;
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 5200;
      bp.Q.value = 1.4;
      const g = ctx.createGain();
      g.gain.value = 0;
      src.connect(bp).connect(g).connect(out());
      src.start();
      edge = {
        src,
        bp,
        g
      };
    }
    return {
      coin(index = 1) {
        if (!ok()) return;
        const n = SCALE[Math.min(SCALE.length - 1, index - 1)];
        const t2 = now();
        tone(a, out(), t2, {
          type: "square",
          from: midiToFreq(81 + n),
          to: midiToFreq(81 + n),
          dur: 0.07,
          vol: 0.09
        });
        tone(a, out(), t2 + 0.035, {
          type: "triangle",
          from: midiToFreq(88 + n),
          dur: 0.12,
          vol: 0.12
        });
      },
      streak() {
        if (!ok()) return;
        const t2 = now();
        [
          88,
          92,
          95,
          100
        ].forEach((m, i) => pluck(a, out(), t2 + i * 0.045, m, 1.2, "triangle", 0.25));
      },
      edge(on, intensity = 1) {
        if (!a.ctx) return;
        ensureEdge();
        if (!edge) return;
        const t2 = now();
        edge.g.gain.setTargetAtTime(on && ok() ? 0.05 + 0.05 * intensity : 0, t2, on ? 0.03 : 0.08);
        edge.bp.frequency.setTargetAtTime(4200 + 2400 * intensity, t2, 0.1);
      },
      wind(speed, on) {
        if (!a.ctx) return;
        if (!wind) {
          const ctx = a.ctx;
          const src = ctx.createBufferSource();
          src.buffer = a.noise;
          src.loop = true;
          const f = ctx.createBiquadFilter();
          f.type = "bandpass";
          f.Q.value = 0.6;
          f.frequency.value = 500;
          const g = ctx.createGain();
          g.gain.value = 0;
          src.connect(f).connect(g).connect(out());
          src.start();
          wind = {
            f,
            g
          };
        }
        const k = Math.max(0, Math.min(1, (speed - 18) / 34));
        const t2 = now();
        wind.g.gain.setTargetAtTime(on && ok() ? 0.015 + 0.09 * k * k : 0, t2, 0.3);
        wind.f.frequency.setTargetAtTime(400 + 2600 * k, t2, 0.3);
      },
      nearMiss() {
        if (!ok()) return;
        const t2 = now();
        noiseBurst(a, out(), t2, {
          dur: 0.22,
          vol: 0.22,
          type: "bandpass",
          from: 900,
          to: 4200,
          q: 2
        });
        tone(a, out(), t2 + 0.05, {
          type: "sawtooth",
          from: 660,
          to: 1320,
          dur: 0.12,
          vol: 0.07
        });
      },
      jump() {
        if (!ok()) return;
        tone(a, out(), now(), {
          type: "square",
          from: 260,
          to: 620,
          dur: 0.14,
          vol: 0.1
        });
      },
      land(hard = false) {
        if (!ok()) return;
        const t2 = now();
        tone(a, out(), t2, {
          type: "sine",
          from: hard ? 150 : 120,
          to: 50,
          dur: 0.14,
          vol: hard ? 0.4 : 0.25
        });
        noiseBurst(a, out(), t2, {
          dur: 0.08,
          vol: 0.12,
          type: "lowpass",
          from: 900,
          to: 300
        });
      },
      perfect() {
        if (!ok()) return;
        const t2 = now();
        [
          84,
          88,
          91
        ].forEach((m, i) => tone(a, out(), t2 + i * 0.03, {
          type: "triangle",
          from: midiToFreq(m),
          dur: 0.35,
          vol: 0.12
        }));
      },
      boost() {
        if (!ok()) return;
        const t2 = now();
        noiseBurst(a, out(), t2, {
          dur: 0.5,
          vol: 0.2,
          type: "bandpass",
          from: 400,
          to: 5e3,
          q: 1.5
        });
        tone(a, out(), t2, {
          type: "sawtooth",
          from: 180,
          to: 900,
          dur: 0.4,
          vol: 0.09
        });
      },
      spring() {
        if (!ok()) return;
        const t2 = now();
        tone(a, out(), t2, {
          type: "square",
          from: 200,
          to: 900,
          dur: 0.22,
          vol: 0.12
        });
        tone(a, out(), t2 + 0.08, {
          type: "triangle",
          from: 600,
          to: 1500,
          dur: 0.25,
          vol: 0.08
        });
      },
      comboUp(level) {
        if (!ok()) return;
        const t2 = now(), base = 72 + level * 2;
        [
          0,
          4,
          7,
          12
        ].forEach((d, i) => pluck(a, out(), t2 + i * 0.05, base + d, 1.3, "square", 0.18));
      },
      comboLost() {
        if (!ok()) return;
        tone(a, out(), now(), {
          type: "triangle",
          from: 520,
          to: 180,
          dur: 0.3,
          vol: 0.12
        });
      },
      gate() {
        if (!ok()) return;
        const t2 = now();
        tone(a, out(), t2, {
          type: "sine",
          from: midiToFreq(91),
          dur: 0.5,
          vol: 0.12
        });
        tone(a, out(), t2, {
          type: "sine",
          from: midiToFreq(96),
          dur: 0.6,
          vol: 0.08
        });
      },
      world() {
        if (!ok()) return;
        noiseBurst(a, out(), now(), {
          dur: 1.2,
          vol: 0.18,
          type: "bandpass",
          from: 300,
          to: 6e3,
          q: 0.8
        });
      },
      death() {
        if (!ok()) return;
        const t2 = now();
        noiseBurst(a, out(), t2, {
          dur: 0.6,
          vol: 0.45,
          type: "lowpass",
          from: 3e3,
          to: 120
        });
        tone(a, out(), t2, {
          type: "sawtooth",
          from: 300,
          to: 40,
          dur: 0.8,
          vol: 0.18
        });
      },
      record() {
        if (!ok()) return;
        const t2 = now();
        [
          [
            72,
            0
          ],
          [
            76,
            0.12
          ],
          [
            79,
            0.24
          ],
          [
            84,
            0.36
          ],
          [
            79,
            0.5
          ],
          [
            84,
            0.62
          ]
        ].forEach(([m, d]) => {
          tone(a, out(), t2 + d, {
            type: "square",
            from: midiToFreq(m),
            dur: 0.22,
            vol: 0.09
          });
          tone(a, out(), t2 + d, {
            type: "triangle",
            from: midiToFreq(m + 12),
            dur: 0.25,
            vol: 0.06
          });
        });
      },
      medal(m) {
        if (!ok()) return;
        const t2 = now();
        const notes = m === 3 ? [
          79,
          83,
          86,
          91
        ] : m === 2 ? [
          76,
          79,
          84
        ] : [
          72,
          76
        ];
        notes.forEach((n, i) => {
          tone(a, out(), t2 + i * 0.07, {
            type: "square",
            from: midiToFreq(n),
            dur: 0.18,
            vol: 0.08
          });
          tone(a, out(), t2 + i * 0.07, {
            type: "sine",
            from: midiToFreq(n + 12),
            dur: 0.3,
            vol: 0.06
          });
        });
      },
      power(kind) {
        if (!ok()) return;
        const t2 = now();
        const base = kind === "shield" ? 64 : kind === "magnet" ? 69 : 72;
        [
          0,
          7,
          12,
          19
        ].forEach((d, i) => pluck(a, out(), t2 + i * 0.04, base + d, 1.3, "triangle", 0.3));
      },
      shield() {
        if (!ok()) return;
        const t2 = now();
        noiseBurst(a, out(), t2, {
          dur: 0.4,
          vol: 0.25,
          type: "highpass",
          from: 2e3,
          to: 6e3
        });
        tone(a, out(), t2, {
          type: "sine",
          from: 300,
          to: 1200,
          dur: 0.35,
          vol: 0.18
        });
      },
      levelUp() {
        if (!ok()) return;
        const t2 = now();
        [
          [
            72,
            0
          ],
          [
            76,
            0.08
          ],
          [
            79,
            0.16
          ],
          [
            84,
            0.24
          ],
          [
            88,
            0.36
          ]
        ].forEach(([m, d]) => tone(a, out(), t2 + d, {
          type: "triangle",
          from: midiToFreq(m),
          dur: 0.3,
          vol: 0.1
        }));
      },
      coinTick() {
        if (!ok()) return;
        tone(a, out(), now(), {
          type: "square",
          from: 1800,
          to: 2200,
          dur: 0.03,
          vol: 0.04
        });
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
      },
      stopAll() {
        if (edge && a.ctx) edge.g.gain.setTargetAtTime(0, a.ctx.currentTime, 0.02);
        if (wind && a.ctx) wind.g.gain.setTargetAtTime(0, a.ctx.currentTime, 0.02);
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/input/input.js
  function createInput(el3, opts) {
    const { unitPx, settings, onPause = () => {
    }, onRestart = () => {
    }, onPress = () => {
    } } = opts;
    const pointers = /* @__PURE__ */ new Map();
    let primary = null;
    let dragU = 0, jump = false;
    const keys = /* @__PURE__ */ new Set();
    let enabled = true;
    const stats = {
      swipes: 0,
      taps: 0,
      keys: 0
    };
    const now = () => performance.now();
    const swipeDistance = () => Math.max(28, el3.clientHeight * 0.05);
    function down(e) {
      onPress(e);
      if (!enabled) return;
      if (e.pointerType === "mouse" && e.button === 2) {
        jump = true;
        stats.taps++;
        return;
      }
      if (e.pointerType === "mouse" && e.button !== 0) return;
      try {
        el3.setPointerCapture(e.pointerId);
      } catch {
      }
      const p = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        samples: [
          {
            x: e.clientX,
            y: e.clientY,
            t: now()
          }
        ],
        armed: true
      };
      pointers.set(e.pointerId, p);
      if (primary === null) {
        primary = e.pointerId;
      } else if (settings().tapJump) {
        jump = true;
        stats.taps++;
      }
    }
    function move(e) {
      const p = pointers.get(e.pointerId);
      if (!p || !enabled) return;
      const t2 = now();
      if (e.pointerId === primary) {
        dragU += (e.clientX - p.x) / unitPx();
        p.samples.push({
          x: e.clientX,
          y: e.clientY,
          t: t2
        });
        while (p.samples.length > 2 && t2 - p.samples[0].t > 160) p.samples.shift();
        const first = p.samples[0];
        const dy = first.y - e.clientY, dx = Math.abs(first.x - e.clientX);
        if (p.armed && settings().swipeJump && dy > swipeDistance() && dy > dx * 1.3) {
          jump = true;
          p.armed = false;
          stats.swipes++;
        }
        if (!p.armed && e.clientY > p.y + 2) p.armed = true;
        if (!p.armed && t2 - first.t > 140 && first.y - e.clientY < swipeDistance() * 0.3) p.armed = true;
      }
      p.x = e.clientX;
      p.y = e.clientY;
    }
    function up(e) {
      pointers.delete(e.pointerId);
      if (e.pointerId === primary) {
        primary = null;
        for (const id of pointers.keys()) {
          primary = id;
          break;
        }
      }
    }
    el3.addEventListener("pointerdown", down);
    el3.addEventListener("pointermove", move);
    el3.addEventListener("pointerup", up);
    el3.addEventListener("pointercancel", up);
    el3.addEventListener("lostpointercapture", up);
    el3.addEventListener("contextmenu", (e) => e.preventDefault());
    const STEER_KEYS = {
      arrowleft: -1,
      a: -1,
      arrowright: 1,
      d: 1
    };
    window.addEventListener("keydown", (e) => {
      const k = e.key.toLowerCase();
      if (k === "escape" || k === "p") {
        if (!e.repeat) onPause();
        return;
      }
      if ([
        " ",
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright"
      ].includes(k)) e.preventDefault();
      onPress(e);
      if ((k === "enter" || k === "r") && !e.repeat) {
        onRestart();
        return;
      }
      if (!enabled) return;
      if (k in STEER_KEYS) {
        keys.add(k);
        stats.keys++;
      }
      if ((k === " " || k === "arrowup" || k === "w") && !e.repeat) jump = true;
    });
    window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
    return {
      stats,
      get touching() {
        return primary !== null;
      },
      // Input for the next simulation tick; movement and jump are consumed.
      take() {
        let steer = 0;
        for (const k of keys) steer += STEER_KEYS[k];
        const out = {
          dragU,
          jump,
          steer: Math.max(-1, Math.min(1, steer))
        };
        dragU = 0;
        jump = false;
        return out;
      },
      clear() {
        dragU = 0;
        jump = false;
        keys.clear();
      },
      setEnabled(v) {
        enabled = !!v;
        if (!enabled) {
          dragU = 0;
          jump = false;
          keys.clear();
        }
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/meta/progression.js
  var xpForLevel = (n) => 100 * (n - 1) + 25 * (n - 1) * (n - 2);
  function levelOf(xp) {
    let n = 1;
    while (xpForLevel(n + 1) <= xp) n++;
    return n;
  }
  function levelProgress(xp) {
    const n = levelOf(xp), a = xpForLevel(n), b = xpForLevel(n + 1);
    return {
      level: n,
      into: xp - a,
      need: b - a,
      share: (xp - a) / (b - a)
    };
  }
  var LEVEL_REWARDS = {
    2: {
      coins: 50,
      item: "trail.cyan"
    },
    3: {
      coins: 75,
      item: "ball.cyan"
    },
    4: {
      coins: 100,
      world: "vapor"
    },
    5: {
      coins: 120,
      item: "fx.ice"
    },
    6: {
      coins: 150,
      item: "ball.nation.de"
    },
    7: {
      coins: 150,
      world: "gold"
    },
    8: {
      coins: 200,
      item: "trail.duo"
    },
    10: {
      coins: 300,
      item: "ball.galaxy"
    },
    12: {
      coins: 300,
      item: "fx.confetti"
    },
    15: {
      coins: 500,
      item: "trail.gold"
    }
  };
  var levelReward = (n) => LEVEL_REWARDS[n] || {
    coins: 50 + n * 10
  };
  var WORLD_LEVEL = {
    sunset: 1,
    night: 1,
    aurora: 1,
    vapor: 4,
    gold: 7
  };
  var unlockedWorlds = (level) => WORLDS.map((w, i) => i).filter((i) => level >= (WORLD_LEVEL[WORLDS[i].id] || 1));
  var unlocks = (save) => {
    const runs = save.stats.runs;
    return {
      progress: runs >= 1,
      missions: runs >= 2,
      powerups: runs >= 2,
      shop: runs >= 3,
      achievements: runs >= 3
    };
  };
  var dayKey = (now = Date.now()) => {
    const d = new Date(now);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  var dayBefore = (key) => {
    const [y, m, d] = key.split("-").map(Number);
    return dayKey(new Date(y, m - 1, d - 1).getTime());
  };
  var STREAK_REWARDS = [
    20,
    30,
    40,
    60,
    80,
    100,
    200
  ];
  function checkStreak(save, now = Date.now()) {
    const s = save.streak, today = dayKey(now);
    if (s.last === today) return null;
    s.count = s.last === dayBefore(today) ? s.count + 1 : 1;
    s.best = Math.max(s.best, s.count);
    s.last = today;
    const day = (s.count - 1) % 7 + 1;
    const coins = STREAK_REWARDS[day - 1];
    save.wallet.coins += coins;
    let box = null;
    if (day === 7) box = openBox(save, createRng(hashString("streakbox" + today)));
    return {
      day,
      count: s.count,
      coins,
      box
    };
  }
  var MISSION_TYPES = [
    {
      kind: "nearMiss",
      scope: "run",
      targets: [
        3,
        5,
        8,
        12
      ]
    },
    {
      kind: "distance",
      scope: "run",
      targets: [
        800,
        1500,
        2500,
        4e3
      ]
    },
    {
      kind: "combo",
      scope: "run",
      targets: [
        3,
        4,
        5,
        6
      ]
    },
    {
      kind: "golds",
      scope: "run",
      targets: [
        1,
        1,
        2,
        3
      ]
    },
    {
      kind: "goldSection",
      scope: "run",
      targets: [
        2,
        3,
        4,
        5
      ]
    },
    {
      kind: "coins",
      scope: "total",
      targets: [
        60,
        120,
        200,
        300
      ]
    },
    {
      kind: "streaks",
      scope: "run",
      targets: [
        2,
        3,
        4,
        5
      ]
    },
    {
      kind: "perfects",
      scope: "run",
      targets: [
        2,
        3,
        5,
        7
      ]
    },
    {
      kind: "edge",
      scope: "run",
      targets: [
        5,
        10,
        15,
        25
      ]
    },
    {
      kind: "powerups",
      scope: "total",
      targets: [
        2,
        3,
        5,
        8
      ]
    },
    {
      kind: "runs",
      scope: "total",
      targets: [
        3,
        4,
        5,
        6
      ]
    },
    {
      kind: "jumps",
      scope: "total",
      targets: [
        10,
        20,
        30,
        40
      ]
    }
  ];
  var missionReward = (tier) => ({
    coins: 40 + 20 * tier,
    xp: 75
  });
  function ensureMissions(save, level, now = Date.now()) {
    const today = dayKey(now);
    if (save.missions.date === today && save.missions.list.length === 3) return false;
    const rng = createRng(hashString("missions:" + today));
    const tier = Math.min(3, Math.floor(level / 4));
    const pool = MISSION_TYPES.slice();
    const list = [];
    while (list.length < 3 && pool.length) {
      const type = pool.splice(Math.floor(rng.next() * pool.length), 1)[0];
      list.push({
        kind: type.kind,
        scope: type.scope,
        target: type.targets[tier],
        progress: 0,
        done: false,
        tier
      });
    }
    save.missions = {
      date: today,
      list,
      allDone: false
    };
    return true;
  }
  function runValue(kind, run, mission) {
    switch (kind) {
      case "nearMiss":
        return run.stats.nearMisses;
      case "distance":
        return Math.floor(run.highZ);
      case "combo":
        return run.combo.best;
      case "golds":
        return run.medals[3];
      case "goldSection":
        return run.splits.some((s) => s.index === mission.target - 1 && s.medal === 3) ? mission.target : 0;
      case "coins":
        return run.coins;
      case "streaks":
        return run.stats.streaks;
      case "perfects":
        return run.stats.perfects;
      case "edge":
        return Math.floor(run.stats.edgeTime);
      case "powerups":
        return run.stats.powerups;
      case "runs":
        return 1;
      case "jumps":
        return run.stats.jumps;
      default:
        return 0;
    }
  }
  function updateMissions(save, run) {
    const finished = [];
    for (const m of save.missions.list) {
      if (m.done) continue;
      const v = runValue(m.kind, run, m);
      m.progress = m.scope === "total" ? m.progress + v : Math.max(m.progress, v);
      if (m.progress >= m.target) {
        m.progress = m.target;
        m.done = true;
        const r = missionReward(m.tier);
        save.wallet.coins += r.coins;
        finished.push({
          ...m,
          reward: r
        });
      }
    }
    return finished;
  }
  var ACHIEVEMENTS = [
    {
      id: "firstRun",
      test: (s) => s.stats.runs >= 1
    },
    {
      id: "km1",
      test: (s, r) => r.highZ >= 1e3
    },
    {
      id: "km3",
      test: (s, r) => r.highZ >= 3e3
    },
    {
      id: "km6",
      test: (s, r) => r.highZ >= 6e3
    },
    {
      id: "km10",
      test: (s, r) => r.highZ >= 1e4
    },
    {
      id: "combo4",
      test: (s, r) => r.combo.best >= 4
    },
    {
      id: "combo8",
      test: (s, r) => r.combo.best >= 8
    },
    {
      id: "near10",
      test: (s, r) => r.stats.nearMisses >= 10
    },
    {
      id: "near100",
      test: (s) => s.stats.nearMisses >= 100
    },
    {
      id: "firstGold",
      test: (s, r) => r.medals[3] >= 1
    },
    {
      id: "gold3",
      test: (s, r) => r.medals[3] >= 3
    },
    {
      id: "gold50",
      test: (s) => s.medals.gold >= 50
    },
    {
      id: "perfect5",
      test: (s, r) => r.stats.perfects >= 5
    },
    {
      id: "edge20",
      test: (s, r) => r.stats.edgeTime >= 20
    },
    {
      id: "coins1000",
      test: (s) => s.stats.coins >= 1e3
    },
    {
      id: "minutes3",
      test: (s, r) => r.time >= 180
    },
    {
      id: "shield",
      test: (s, r) => r.stats.shieldSaves >= 1
    },
    {
      id: "level5",
      test: (s) => levelOf(s.profile.xp) >= 5
    },
    {
      id: "level10",
      test: (s) => levelOf(s.profile.xp) >= 10
    },
    {
      id: "streak7",
      test: (s) => s.streak.best >= 7
    },
    {
      id: "missionsDay",
      test: (s) => s.missions.list.length === 3 && s.missions.list.every((m) => m.done)
    },
    {
      id: "nation",
      test: (s) => (byId(s.cosmetics.equipped.ball) || {}).nation
    },
    {
      id: "shopper",
      test: (s) => (s.stats.bought || 0) >= 3
    },
    {
      id: "beatHard",
      test: (s) => s.dailyStats.beat.hard >= 1
    },
    {
      id: "rival5",
      test: (s, r) => (r.rivalCatches || 0) >= 5
    },
    {
      id: "daily7",
      test: (s) => s.dailyStats.days >= 7
    },
    {
      id: "noCrash",
      test: (s, r) => r.mode === "daily" && r.finished && r.revives === 0
    },
    {
      id: "ghost",
      test: (s, r) => !!r.passedGhost
    }
  ];
  var ACHIEVEMENT_REWARD = {
    coins: 50,
    xp: 50
  };
  function checkAchievements(save, run) {
    const got = [];
    for (const a of ACHIEVEMENTS) {
      if (save.achievements.unlocked[a.id]) continue;
      let ok = false;
      try {
        ok = !!a.test(save, run || EMPTY_RUN);
      } catch {
        ok = false;
      }
      if (ok) {
        save.achievements.unlocked[a.id] = Date.now();
        save.wallet.coins += ACHIEVEMENT_REWARD.coins;
        save.profile.xp += ACHIEVEMENT_REWARD.xp;
        got.push(a.id);
      }
    }
    return got;
  }
  var EMPTY_RUN = {
    highZ: 0,
    time: 0,
    coins: 0,
    combo: {
      best: 1
    },
    medals: [
      0,
      0,
      0,
      0
    ],
    splits: [],
    stats: {
      nearMisses: 0,
      perfects: 0,
      edgeTime: 0,
      shieldSaves: 0,
      streaks: 0,
      powerups: 0,
      jumps: 0
    }
  };
  var BOX_EVERY = 5;
  function openBox(save, rng) {
    const missing = CATALOG.filter((c) => !save.cosmetics.owned.includes(c.id) && (c.rarity === "common" || c.rarity === "rare") && !c.minLevel);
    if (missing.length && rng.chance(0.4)) {
      const item = missing[Math.floor(rng.next() * missing.length)];
      save.cosmetics.owned.push(item.id);
      return {
        item: item.id
      };
    }
    const coins = 50 + Math.floor(rng.next() * 11) * 10;
    save.wallet.coins += coins;
    return {
      coins
    };
  }
  function settleRun(save, run, now = Date.now()) {
    const levelBefore = levelOf(save.profile.xp), xpBefore = save.profile.xp;
    const medalCoins = run.medals[1] * 1 + run.medals[2] * 3 + run.medals[3] * 5;
    const rivalCoins = run.rivalCoins || 0;
    const coins = run.coins + medalCoins + rivalCoins;
    save.wallet.coins += coins;
    save.medals.bronze += run.medals[1];
    save.medals.silver += run.medals[2];
    save.medals.gold += run.medals[3];
    let xp = Math.floor(run.highZ / 10) + run.medals[1] * 5 + run.medals[2] * 10 + run.medals[3] * 20 + (run.combo.best - 1) * 10 + run.stats.nearMisses * 2;
    const missions = unlocks(save).missions ? updateMissions(save, run) : [];
    xp += missions.reduce((a, m) => a + m.reward.xp, 0);
    if (missions.length && save.missions.list.every((m) => m.done) && !save.missions.allDone) {
      save.missions.allDone = true;
      save.wallet.coins += 100;
    }
    save.profile.xp += xp;
    const achievements = checkAchievements(save, run);
    const levelAfter = levelOf(save.profile.xp);
    const levelRewards = [];
    for (let n = levelBefore + 1; n <= levelAfter; n++) {
      const r = levelReward(n);
      save.wallet.coins += r.coins;
      if (r.item && byId(r.item) && !save.cosmetics.owned.includes(r.item)) save.cosmetics.owned.push(r.item);
      levelRewards.push({
        level: n,
        ...r
      });
    }
    save.boxes.runs++;
    let box = null;
    if (save.boxes.runs % BOX_EVERY === 0) {
      box = openBox(save, createRng(hashString("box:" + save.boxes.runs + ":" + Math.floor(run.score))));
      save.boxes.opened++;
    }
    ensureCosmetics(save.cosmetics);
    return {
      coins,
      medalCoins,
      xp,
      xpBefore,
      xpAfter: save.profile.xp,
      levelBefore,
      levelAfter,
      levelRewards,
      missions,
      achievements,
      box,
      medals: run.medals.slice(1),
      rival: run.rivalCatches || rivalCoins ? {
        catches: run.rivalCatches || 0,
        coins: rivalCoins
      } : null
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/meta/boards.js
  var DAY_MS = 864e5;
  var allTime = (save) => save.top.slice(0, 10);
  function last24h(save, now = Date.now()) {
    return save.recent.filter((r) => now - r.t < DAY_MS).sort((a, b) => b.s - a.s).slice(0, 10);
  }
  function dailyBoard(save, day, bots) {
    const rows = [];
    if (save.daily.date === day) save.daily.times.forEach((t2, i) => rows.push({
      who: "you",
      time: t2,
      best: i === 0
    }));
    for (const b of bots || []) rows.push({
      who: b.id,
      time: b.time
    });
    return rows.sort((a, b) => a.time - b.time);
  }
  function botRecord(save) {
    const s = save.dailyStats;
    return {
      days: s.days,
      easy: s.beat.easy,
      medium: s.beat.medium,
      hard: s.beat.hard,
      bestEver: s.bestEver
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/ui/meta-screens.js
  var fmtTime = (s) => {
    const m = Math.floor(s / 60), r = s - m * 60;
    return (m ? m + ":" + r.toFixed(2).padStart(5, "0") : r.toFixed(2)).replace(".", t("num.decimal"));
  };
  var fmtSecs = (s) => fmtTime(s) + (s < 60 ? " s" : "");
  var el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== void 0) e.innerHTML = html;
    return e;
  };
  var css = (c) => `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})`;
  var itemName = (item) => item.nation ? t("nation." + item.nation) : t("item." + item.id);
  function drawBallPreview(canvas, item, tilt = 0.5) {
    const size = canvas.width, ctx = canvas.getContext("2d");
    const img = ctx.createImageData(size, size), d = img.data, r = size / 2 - 1;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let py = 0; py < size; py++) {
      for (let px = 0; px < size; px++) {
        const x = (px - size / 2 + 0.5) / r, y = -(py - size / 2 + 0.5) / r, q = x * x + y * y;
        const o = (py * size + px) * 4;
        if (q > 1) {
          d[o + 3] = 0;
          continue;
        }
        const z = Math.sqrt(1 - q);
        const p = [
          x * ct + z * st,
          y,
          -x * st + z * ct
        ];
        const c = item.pattern(p);
        const light = 0.55 + 0.45 * Math.max(0, x * -0.4 + y * 0.6 + z * 0.7);
        const spec = Math.pow(Math.max(0, x * -0.35 + y * 0.5 + z * 0.8), 24) * 0.6;
        d[o] = Math.min(255, (c[0] * light + spec) * 255);
        d[o + 1] = Math.min(255, (c[1] * light + spec) * 255);
        d[o + 2] = Math.min(255, (c[2] * light + spec) * 255);
        d[o + 3] = q > 0.96 ? 180 : 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function drawTrailPreview(canvas, item) {
    const ctx = canvas.getContext("2d"), w = canvas.width, h = canvas.height, n = item.colors.length;
    for (let k = 0; k < n; k++) {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, css(item.colors[k]));
      ctx.fillStyle = g;
      const band = h * 0.5 / n;
      ctx.beginPath();
      ctx.moveTo(0, h / 2 - 1 + (k - n / 2) * band * 0.2);
      ctx.lineTo(w, h * 0.25 + k * band);
      ctx.lineTo(w, h * 0.25 + (k + 1) * band);
      ctx.lineTo(0, h / 2 + 1 + (k - n / 2) * band * 0.2);
      ctx.fill();
    }
  }
  function drawFxPreview(canvas, item) {
    const ctx = canvas.getContext("2d"), w = canvas.width, h = canvas.height;
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, r = i / 26 * w * 0.45;
      ctx.fillStyle = css(item.colors[i % item.colors.length]);
      const s = 3 + i % 3 * 2;
      ctx.fillRect(w / 2 + Math.cos(a) * r - s / 2, h / 2 + Math.sin(a) * r - s / 2, s, s);
    }
  }
  function wardrobeScreen(data, tab = "ball") {
    const { save, level, button } = data;
    const s = el("section", "screen meta wardrobe");
    const head = el("div", "meta-head");
    head.append(button("btn small back", t("menu.back"), data.onBack), el("h1", "mid", t("menu.wardrobe")), coinBadge(save.wallet.coins));
    s.append(head);
    const tabs = el("div", "tabs");
    for (const [k, label] of [
      [
        "ball",
        t("shop.balls")
      ],
      [
        "trail",
        t("shop.trails")
      ],
      [
        "fx",
        t("shop.fx")
      ]
    ]) {
      tabs.append(button("tab" + (k === tab ? " on" : ""), label, () => data.onTab(k)));
    }
    s.append(tabs);
    const grid = el("div", "grid");
    const list = tab === "ball" ? BALLS : tab === "trail" ? TRAILS : EFFECTS;
    for (const item of list) {
      const state = shopState(save, item, level);
      const equipped = save.cosmetics.equipped[item.kind] === item.id;
      const tile = el("div", "tile " + item.rarity + (equipped ? " equipped" : "") + (state === "level" ? " locked" : ""));
      const cv = el("canvas");
      cv.width = cv.height = 72;
      if (tab === "ball") drawBallPreview(cv, item);
      else if (tab === "trail") drawTrailPreview(cv, item);
      else drawFxPreview(cv, item);
      tile.append(cv, el("b", "", itemName(item)), el("small", "rarity", t("rarity." + item.rarity)));
      let action;
      if (equipped) action = el("span", "tag on", t("shop.equipped"));
      else if (state === "owned") action = button("tag", t("shop.equip"), () => data.onEquip(item.id));
      else if (state === "level") action = el("span", "tag", t("shop.level", {
        n: item.minLevel
      }));
      else action = button("tag price" + (state === "coins" ? " poor" : ""), `<i class="coin"></i>${formatNumber(priceOf(item))}`, () => state === "buy" && data.onBuy(item.id));
      tile.append(action);
      tile.style.setProperty("--rar", RARITY[item.rarity].color);
      grid.append(tile);
    }
    s.append(grid);
    return s;
  }
  function coinBadge(coins) {
    return el("div", "coins", `<i class="coin"></i>${formatNumber(coins)}`);
  }
  function missionText(m) {
    return t("mission." + m.kind, {
      t: formatNumber(m.target)
    });
  }
  function missionsScreen(data) {
    const { save, button } = data;
    const s = el("section", "screen meta missions");
    const head = el("div", "meta-head");
    head.append(button("btn small back", t("menu.back"), data.onBack), el("h1", "mid", t("missions.title")), coinBadge(save.wallet.coins));
    s.append(head);
    const box = el("div", "meta-body");
    box.append(el("h2", "", t("missions.streak")));
    const days = el("div", "streak");
    const day = save.streak.count ? (save.streak.count - 1) % 7 + 1 : 0;
    for (let i = 1; i <= 7; i++) {
      const d = el("div", "day" + (i <= day ? " done" : "") + (i === 7 ? " big" : ""));
      d.append(el("small", "", t("missions.streakDay", {
        n: i
      })), el("b", "", "+" + STREAK_REWARDS[i - 1]));
      days.append(d);
    }
    box.append(days);
    if (data.streakDouble) {
      const b = button("btn small ad-double", `\u25B6 ${t("ad.dailyDouble", {
        n: data.streakDouble.amount
      })}<small>${t("ad.label")}</small>`, async () => {
        b.disabled = true;
        if (await data.streakDouble.run()) b.innerHTML = t("ad.doubled", {
          n: data.streakDouble.amount
        });
        else b.disabled = false;
      });
      box.append(b);
    }
    box.append(el("h2", "", t("missions.today")));
    for (const m of save.missions.list) {
      const row = el("div", "mission" + (m.done ? " done" : ""));
      row.append(el("span", "m-text", missionText(m)));
      const bar = el("div", "bar", `<i style="width:${Math.round(100 * Math.min(1, m.progress / m.target))}%"></i>`);
      row.append(bar, el("small", "", m.done ? t("missions.done") : `${formatNumber(m.progress)} / ${formatNumber(m.target)} \xB7 ${t("missions.reward", {
        n: missionReward(m.tier).coins
      })}`));
      box.append(row);
    }
    box.append(el("small", "hint", t("missions.allDone")));
    if (data.showAchievements) {
      const got = save.achievements.unlocked;
      const n = ACHIEVEMENTS.filter((a) => got[a.id]).length;
      box.append(el("h2", "", `${t("missions.achievements")} \xB7 ${t("missions.achCount", {
        a: n,
        b: ACHIEVEMENTS.length
      })}`));
      const list = el("div", "achievements");
      for (const a of ACHIEVEMENTS) list.append(el("div", "ach" + (got[a.id] ? " got" : ""), `<i></i><span>${t("ach." + a.id)}</span>`));
      box.append(list);
    }
    s.append(box);
    return s;
  }
  function boardsScreen(data, tab = "all") {
    const { save, button } = data;
    const s = el("section", "screen meta boards");
    const head = el("div", "meta-head");
    head.append(button("btn small back", t("menu.back"), data.onBack), el("h1", "mid", t("boards.title")), el("span", ""));
    s.append(head);
    const tabs = el("div", "tabs");
    for (const [k, label] of [
      [
        "all",
        t("boards.all")
      ],
      [
        "day",
        t("boards.day")
      ],
      [
        "daily",
        t("boards.daily")
      ],
      [
        "bots",
        t("boards.bots")
      ]
    ]) {
      tabs.append(button("tab" + (k === tab ? " on" : ""), label, () => data.onTab(k)));
    }
    s.append(tabs);
    const body = el("div", "meta-body");
    const list = el("div", "board");
    const row = (place, name, value, cls = "") => list.append(el("div", "board-row " + cls, `<b>${place}</b><span>${name}</span><em>${value}</em>`));
    if (tab === "all" || tab === "day") {
      const rows = tab === "all" ? allTime(save) : last24h(save, Date.now());
      rows.forEach((r, i) => row(i + 1, formatNumber(r.s), `${formatNumber(r.m)} m`, i === 0 ? "top" : ""));
      if (!rows.length) body.append(el("small", "hint", t("boards.empty")));
    } else if (tab === "daily") {
      body.append(el("h2", "", `${t("boards.today")} \xB7 ${data.day}`));
      dailyBoard(save, data.day, data.opp).forEach((r, i) => row(i + 1, r.who === "you" ? t("result.you") : t("bot." + r.who), fmtSecs(r.time), r.who === "you" ? "me" : "bot"));
    } else {
      const b = botRecord(save);
      for (const id of [
        "easy",
        "medium",
        "hard"
      ]) row("", t("bot." + id), t("boards.beatCount", {
        n: b[id]
      }), "bot");
      row("", t("boards.days"), formatNumber(b.days));
      if (b.bestEver) row("", t("boards.bestEver"), fmtSecs(b.bestEver), "top");
    }
    body.append(list);
    body.append(el("small", "hint", (tab === "all" || tab === "day" ? t("boards.youtube") + " " : "") + t("boards.local")));
    s.append(body);
    return s;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/ui/screens.js
  var el2 = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== void 0) e.innerHTML = html;
    return e;
  };
  function createScreens(root, cb) {
    const layer = root.querySelector(".screens") || root.appendChild(el2("div", "screens"));
    const pauseBtn = el2("button", "pause-btn", "<i></i><i></i>");
    pauseBtn.hidden = true;
    pauseBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
    pauseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      cb.onPauseButton();
    });
    root.appendChild(pauseBtn);
    let current2 = null;
    let countUp = null;
    let settingsFrom = null;
    function show(node, name) {
      if (name !== "title" && name !== "loading") node.addEventListener("pointerdown", (e) => e.stopPropagation());
      layer.replaceChildren(node);
      layer.hidden = false;
      current2 = name;
    }
    function hide() {
      layer.replaceChildren();
      layer.hidden = true;
      current2 = null;
      countUp = null;
      rw = null;
    }
    const button = (cls, label, onClick) => {
      const b = el2("button", cls, label);
      b.addEventListener("pointerdown", (e) => e.stopPropagation());
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        cb.onClick();
        onClick();
      });
      return b;
    };
    function title(touch = cb.isTouch()) {
      const info = cb.titleInfo();
      const s = el2("section", "screen title");
      s.append(el2("div", "logo", "<span>ROLL</span><span>RUN</span>"), el2("div", "slogan", t("title.slogan")), el2("div", "tap", touch ? t("title.tap") : t("title.click")));
      const gear = button("icon-btn settings-btn", '<span aria-hidden="true">\u2699</span>', () => settings("title"));
      gear.setAttribute("aria-label", t("pause.settings"));
      s.append(gear);
      if (info.unlocks.progress) {
        const lp = levelProgress(info.save.profile.xp);
        const top = el2("div", "title-top");
        top.append(el2("div", "level-badge", `<b>${lp.level}</b><span><i style="width:${Math.round(lp.share * 100)}%"></i></span>`), coinBadge(info.save.wallet.coins));
        s.append(top);
      }
      const modes = el2("div", "title-menu modes");
      if (info.unlocks.missions) {
        const best = info.save.daily.date === info.today && info.save.daily.best ? `<small>${t("daily.best", {
          t: fmtTime(info.save.daily.best)
        })}</small>` : "";
        modes.append(button("btn menu-btn mode-btn daily" + (info.save.seen.daily ? "" : " fresh"), `${t("mode.daily")}${best}`, () => {
          cb.markSeen("daily");
          cb.onDaily();
        }));
      }
      if (info.hasRecord) modes.append(button("btn menu-btn mode-btn", t("mode.record"), cb.onRecord));
      if (modes.children.length) s.append(modes);
      const menu = el2("div", "title-menu");
      if (info.unlocks.shop) menu.append(button("btn menu-btn" + (info.save.seen.shop ? "" : " fresh"), t("menu.wardrobe"), () => wardrobe("ball")));
      if (info.unlocks.missions) {
        const open = info.save.missions.list.filter((m) => !m.done).length;
        menu.append(button("btn menu-btn" + (info.save.seen.missions ? "" : " fresh"), `${t("menu.missions")}${open ? ` <em>${open}</em>` : ""}`, missions));
      }
      if (info.unlocks.missions) menu.append(button("btn menu-btn" + (info.save.seen.boards ? "" : " fresh"), t("menu.boards"), () => boards("all")));
      if (menu.children.length) s.append(menu);
      if (info.toast) s.append(el2("div", "toast", info.toast));
      show(s, "title");
    }
    function wardrobe(tab = "ball") {
      cb.markSeen("shop");
      const data = cb.wardrobeData();
      show(wardrobeScreen({
        ...data,
        button,
        onBack: () => title(),
        onTab: (k) => wardrobe(k),
        onBuy: (id) => {
          if (cb.onBuy(id)) wardrobe(tab);
        },
        onEquip: (id) => {
          cb.onEquip(id);
          wardrobe(tab);
        }
      }, tab), "wardrobe");
    }
    function boards(tab = "all") {
      cb.markSeen("boards");
      show(boardsScreen({
        ...cb.boardsData(),
        button,
        onBack: () => title(),
        onTab: (k) => boards(k)
      }, tab), "boards");
    }
    function dailyResult(r) {
      const s = el2("section", "screen over daily" + (r.newBest ? " record" : ""));
      s.append(el2("div", "over-title", r.newBest ? t("result.newBest") : t("result.title")));
      s.append(el2("div", "over-label", t("result.time")), el2("div", "over-score", fmtSecs(r.time)));
      s.append(el2("div", "over-sub", `${r.revives ? t("result.crashes", {
        n: r.revives
      }) : t("result.noCrash")} \xB7 ${t("result.best", {
        t: fmtTime(r.best)
      })}`));
      const table = el2("div", "race-table");
      let place = 0;
      for (const row2 of r.board) {
        if (row2.who === "you" && !row2.mine) continue;
        place++;
        const name = row2.who === "you" ? t("result.you") : t("bot." + row2.who);
        table.append(el2("div", "race-row " + row2.who + (row2.mine ? " me" : ""), `<b>${place}.</b><span>${name}</span><em>${fmtSecs(row2.time)}</em>`));
      }
      s.append(table);
      if (r.newlyBeaten.length) s.append(el2("div", "over-tip win", t("result.beat", {
        n: r.newlyBeaten.map((id) => t("bot." + id)).join(", "),
        c: r.coins
      })));
      if (r.rewards) s.append(rewardsBlock(r.rewards));
      const again = button("btn again", t("over.again"), cb.onAgain);
      again.disabled = true;
      setTimeout(() => {
        again.disabled = false;
      }, 350);
      s.append(again);
      const row = el2("div", "row");
      row.append(button("btn small", t("result.endless"), cb.onEndless), button("btn small", t("over.menu"), cb.onMenu));
      s.append(row);
      show(s, "over");
      lastOver = null;
    }
    function missions() {
      cb.markSeen("missions");
      show(missionsScreen({
        ...cb.missionsData(),
        button,
        onBack: () => title()
      }), "missions");
    }
    function pause() {
      const s = el2("section", "screen pause");
      s.append(el2("h1", "big", t("pause.title")));
      s.append(button("btn primary", t("pause.resume"), cb.onResume));
      const row = el2("div", "row");
      row.append(button("btn small", t("pause.restart"), cb.onRestart), button("btn small", t("pause.settings"), () => settings("pause")));
      s.append(row);
      show(s, "pause");
    }
    function settings(from) {
      settingsFrom = from;
      const st = cb.getSettings();
      const s = el2("section", "screen settings");
      s.append(el2("h1", "mid", t("settings.title")));
      const list = el2("div", "settings-list");
      const slider = (key, label) => {
        const row = el2("label", "set-row");
        row.append(el2("span", "", label));
        const input = el2("input");
        input.type = "range";
        input.min = 0;
        input.max = 100;
        input.value = Math.round(st[key] * 100);
        input.addEventListener("input", () => cb.onSetting(key, input.value / 100));
        input.addEventListener("pointerdown", (e) => e.stopPropagation());
        row.append(input);
        list.append(row);
      };
      const toggle = (key, label) => {
        const row = el2("div", "set-row");
        row.append(el2("span", "", label));
        const b = button("toggle" + (st[key] ? " on" : ""), st[key] ? t("settings.on") : t("settings.off"), () => {
          st[key] = !st[key];
          b.classList.toggle("on", st[key]);
          b.textContent = st[key] ? t("settings.on") : t("settings.off");
          cb.onSetting(key, st[key]);
        });
        row.append(b);
        list.append(row);
      };
      const choice = (key, label, options) => {
        const row = el2("div", "set-row");
        row.append(el2("span", "", label));
        const group = el2("div", "choices");
        for (const [value, text] of options) {
          const b = button("choice" + (st[key] === value ? " on" : ""), text, () => {
            st[key] = value;
            for (const c of group.children) c.classList.toggle("on", c === b);
            cb.onSetting(key, value);
            if (key === "lang") settings(settingsFrom);
          });
          group.append(b);
        }
        row.append(group);
        list.append(row);
      };
      slider("music", t("settings.music"));
      slider("sfx", t("settings.sfx"));
      if (cb.canVibrate()) toggle("haptics", t("settings.haptics"));
      toggle("calm", t("settings.calm"));
      toggle("swipeJump", t("settings.swipeJump"));
      toggle("tapJump", t("settings.tapJump"));
      toggle("rival", t("settings.rival"));
      choice("quality", t("settings.quality"), [
        "auto",
        "high",
        "medium",
        "low"
      ].map((q) => [
        q,
        t("settings.quality." + q)
      ]));
      choice("lang", t("settings.lang"), [
        [
          "auto",
          t("settings.lang.auto")
        ],
        ...availableLanguages.map((l) => [
          l,
          l.toUpperCase()
        ])
      ]);
      if (cb.debugAvailable()) toggle("debug", t("settings.debug"));
      s.append(list);
      s.append(button("btn primary", t("settings.close"), () => settingsFrom === "pause" ? pause() : settingsFrom === "over" ? cb.onBackToOver() : title()));
      show(s, "settings");
    }
    function gameOver(r) {
      const s = el2("section", "screen over" + (r.newBest ? " record" : ""));
      s.append(el2("div", "over-title", r.newBest ? t("over.record") : t("over.title")));
      const score = el2("div", "over-score", "0");
      s.append(el2("div", "over-label", t("over.score")), score);
      const sub = el2("div", "over-sub", r.newBest ? "" : r.best - r.score > 0 ? t("over.toBest", {
        n: formatNumber(r.best - r.score)
      }) : `${t("over.best")} ${formatNumber(r.best)}`);
      s.append(sub);
      const stats = el2("div", "over-stats");
      for (const [label, value] of [
        [
          t("over.distance"),
          formatNumber(r.distance) + " m"
        ],
        [
          t("over.coins"),
          formatNumber(r.coins)
        ],
        [
          t("over.combo"),
          "x" + r.combo
        ],
        [
          t("over.nearMisses"),
          formatNumber(r.nearMisses)
        ]
      ]) {
        const box = el2("div", "stat");
        box.append(el2("b", "", value), el2("small", "", label));
        stats.append(box);
      }
      s.append(stats);
      if (r.tip) s.append(el2("div", "over-tip", r.tip));
      if (r.rewards && r.rewards.showProgress) s.append(rewardsBlock(r.rewards));
      if (cb.canDouble()) {
        const dbl = button("btn small ad-double", `\u25B6 ${t("ad.double")}<small>${t("ad.label")}</small>`, async () => {
          dbl.disabled = true;
          const ok = await cb.onDouble();
          if (ok) {
            dbl.innerHTML = t("ad.doubled", {
              n: formatNumber(r.rewards.coins)
            });
            dbl.classList.add("done");
          } else dbl.disabled = false;
        });
        s.append(dbl);
      }
      const again = button("btn again", t("over.again"), cb.onAgain);
      again.disabled = true;
      setTimeout(() => {
        again.disabled = false;
      }, 350);
      s.append(again);
      const row = el2("div", "row");
      row.append(button("btn small", t("over.menu"), cb.onMenu), button("btn small", t("pause.settings"), () => settings("over")));
      s.append(row);
      show(s, "over");
      countUp = {
        el: score,
        from: 0,
        to: r.score,
        t: 0,
        dur: Math.min(1.2, 0.4 + r.score / 2e4)
      };
      if (r.rewards && r.rewards.showProgress) startRewardAnimation(r.rewards);
      lastOver = r;
    }
    let lastOver = null;
    let rw = null;
    function rewardsBlock(R) {
      const box = el2("div", "rewards");
      const line = el2("div", "rw-line");
      const coins = el2("b", "rw-coins", `<i class="coin"></i>+0`);
      const medals = el2("div", "rw-medals");
      [
        "bronze",
        "silver",
        "gold"
      ].forEach((m, i) => {
        if (R.medals[i]) medals.append(el2("span", "medal " + m, `<i></i>${R.medals[i]}\xD7`));
      });
      line.append(coins, medals, el2("span", "rw-xp", t("over.xp", {
        n: formatNumber(R.xp)
      })));
      const lp = levelProgress(R.xpBefore);
      const bar = el2("div", "xpbar", `<span class="lvl">${t("menu.level", {
        n: lp.level
      })}</span><i><b style="width:${Math.round(lp.share * 100)}%"></b></i>`);
      box.append(line, bar);
      const list = el2("div", "rw-list");
      const add = (text, cls = "") => list.append(el2("div", "rw-item rw-" + cls, text));
      const newItem = (id) => t("over.new." + byId(id).kind, {
        i: itemName(byId(id))
      });
      for (const m of R.missions) add("\u2713 " + t("over.mission", {
        m: missionText(m)
      }), "mission");
      for (const a of R.achievements) add("\u2605 " + t("over.achievement", {
        a: t("ach." + a)
      }), "ach");
      for (const lr of R.levelRewards) {
        if (lr.item && byId(lr.item)) add(newItem(lr.item), "new");
      }
      if (R.rival && R.rival.catches) add(t("over.rival", {
        n: R.rival.catches,
        c: R.rival.coins
      }), "ach");
      for (const w of R.newWorlds) add(t("over.newWorld", {
        w: t("world." + w)
      }), "new");
      if (R.box) add(t("over.box") + " " + (R.box.item ? newItem(R.box.item) : t("over.boxCoins", {
        n: R.box.coins
      })), "box");
      if (R.unlockedMissions) add(t("over.unlockMissions"), "unlock");
      if (R.unlockedShop) add(t("over.unlockShop"), "unlock");
      if (list.children.length) box.append(list);
      rw = {
        R,
        coins,
        bar,
        t: 0,
        level: lp.level,
        shownXp: R.xpBefore
      };
      return box;
    }
    function startRewardAnimation() {
      if (rw) rw.t = 0;
    }
    function updateRewards(dt) {
      if (!rw) return;
      rw.t += dt;
      const k = Math.min(1, Math.max(0, (rw.t - 0.4) / 1.2));
      const e = 1 - Math.pow(1 - k, 3);
      const c = Math.round(rw.R.coins * e);
      if (c !== rw.shown) {
        rw.shown = c;
        rw.coins.innerHTML = `<i class="coin"></i>+${formatNumber(c)}`;
        if (c % 3 === 0 && c > 0 && k < 1) cb.onCoinTick();
      }
      const xp = rw.R.xpBefore + (rw.R.xpAfter - rw.R.xpBefore) * e;
      const lp = levelProgress(xp);
      if (lp.level !== rw.level) {
        rw.level = lp.level;
        rw.bar.classList.remove("up");
        void rw.bar.offsetWidth;
        rw.bar.classList.add("up");
        rw.bar.querySelector(".lvl").textContent = t("over.levelUp", {
          n: lp.level
        });
        cb.onLevelUp();
      }
      rw.bar.querySelector("b").style.width = Math.round(lp.share * 100) + "%";
      if (k >= 1) rw = null;
    }
    let offer = null;
    function continueOffer(r) {
      const s = el2("section", "screen over continue");
      s.append(el2("div", "over-title", t("ad.continue")));
      s.append(el2("div", "over-label", t("over.score")), el2("div", "over-score", formatNumber(r.score)));
      const ring = el2("div", "countdown", "<b>6</b>");
      s.append(ring);
      s.append(button("btn again ad", `\u25B6 ${t("ad.continueBtn")}<small>${t("ad.label")}</small>`, cb.onContinue));
      s.append(button("btn small", t("ad.noThanks"), cb.onDecline));
      show(s, "continue");
      offer = {
        t: 6,
        el: ring.querySelector("b")
      };
    }
    function loading() {
      const s = el2("section", "screen loading");
      s.append(el2("div", "logo", "<span>ROLL</span><span>RUN</span>"), el2("div", "loading-bar", "<i></i>"));
      show(s, "loading");
    }
    function message(text) {
      const s = el2("section", "screen message");
      s.append(el2("div", "mid", text));
      show(s, "message");
    }
    return {
      title,
      pause,
      settings,
      gameOver,
      loading,
      message,
      hide,
      backToOver: () => lastOver && gameOver(lastOver),
      get current() {
        return current2;
      },
      setPauseButton(v) {
        pauseBtn.hidden = !v;
        pauseBtn.setAttribute("aria-label", t("a11y.pause"));
      },
      // called by the game loop (stops with it when YouTube pauses the game)
      wardrobe,
      missions,
      boards,
      dailyResult,
      continueOffer,
      update(dt) {
        if (offer && current2 === "continue") {
          offer.t -= dt;
          offer.el.textContent = String(Math.max(0, Math.ceil(offer.t)));
          if (offer.t <= 0) {
            offer = null;
            cb.onDecline();
          }
        } else if (current2 !== "continue") offer = null;
        updateRewards(dt);
        if (!countUp) return;
        countUp.t += dt;
        const k = Math.min(1, countUp.t / countUp.dur);
        const e = 1 - Math.pow(1 - k, 3);
        countUp.el.textContent = formatNumber(countUp.from + (countUp.to - countUp.from) * e);
        if (k >= 1) countUp = null;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/core/patterns.js
  var clamp012 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  var lerp = (a, b, t2) => a + (b - a) * t2;
  var interval = (k) => Math.max(0.42, 1.35 - 0.5 * k);
  var JUMP_PEAK = JUMP_SPEED / GRAVITY;
  function createBuilder(level, z0) {
    const id = () => level.nextId++;
    const sortIn = (arr, item, key = "z") => {
      let i = arr.length;
      while (i > 0 && arr[i - 1][key] > item[key]) i--;
      arr.splice(i, 0, item);
      return item;
    };
    const b = {
      z0,
      block(dz, u, kind = "low", w = 1.2) {
        return sortIn(level.obstacles, {
          id: id(),
          z: z0 + dz,
          u,
          w,
          h: kind === "high" ? HIGH_HEIGHT : LOW_HEIGHT,
          kind
        });
      },
      mover(dz, u, amp, { w = 1.25, freq = 1.5, phase = 0 } = {}) {
        return sortIn(level.obstacles, {
          id: id(),
          z: z0 + dz,
          u,
          w,
          h: LOW_HEIGHT,
          kind: "move",
          amp,
          freq,
          phase
        });
      },
      // A wall of high blocks with one opening at u = open (width ow).
      gate(dz, open, ow) {
        const l0 = -HALF - 0.4, l1 = open - ow / 2, r0 = open + ow / 2, r1 = HALF + 0.4;
        if (l1 - l0 > 0.05) b.block(dz, (l0 + l1) / 2, "high", l1 - l0);
        if (r1 - r0 > 0.05) b.block(dz, (r0 + r1) / 2, "high", r1 - r0);
      },
      // Low block over the full width: must be jumped.
      hurdle(dz) {
        return b.block(dz, 0, "low", 2 * HALF + 0.8);
      },
      gap(dz, len, left = -HALF - 1, right = HALF + 1) {
        return sortIn(level.gaps, {
          id: id(),
          z0: z0 + dz,
          z1: z0 + dz + len,
          left,
          right
        }, "z0");
      },
      pad(dz, u, type) {
        return sortIn(level.pads, {
          id: id(),
          z: z0 + dz,
          u,
          w: PAD_WIDTH,
          type
        });
      },
      narrow(dz0, dz1, min, ease = 15) {
        return sortIn(level.narrows, {
          z0: z0 + dz0,
          z1: z0 + dz1,
          min,
          ease
        }, "z0");
      },
      sign(dz, type, side = 0) {
        if (side === 0) {
          b.sign(dz, type, -1);
          b.sign(dz, type, 1);
          return;
        }
        sortIn(level.signs, {
          z: z0 + dz,
          side,
          type
        });
      },
      marker(dz, u) {
        sortIn(level.markers, {
          z: z0 + dz,
          u
        });
      },
      // Coin row from dz0 to dz1 every `step` metres; uFn / yFn give position and height.
      coins(dz0, dz1, step, uFn, yFn = () => 0) {
        const row = id();
        let total = 0;
        for (let dz = dz0; dz <= dz1 + 1e-6; dz += step) {
          const z = z0 + dz;
          const lim = halfAt(level, z) - 0.5;
          const u = Math.max(-lim, Math.min(lim, uFn(dz)));
          sortIn(level.coins, {
            id: id(),
            z,
            u,
            y: Math.max(0, yFn(dz)),
            row
          });
          total++;
        }
        level.rows.set(row, {
          id: row,
          total
        });
      }
    };
    return b;
  }
  var jumpHeight = (dz, dzPeak, v) => {
    const t2 = (dz - dzPeak) / v + JUMP_PEAK;
    return JUMP_SPEED * t2 - 0.5 * GRAVITY * t2 * t2;
  };
  var through = (pts) => (dz) => {
    if (dz <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      if (dz <= pts[i][0]) {
        const [a, ua] = pts[i - 1], [c, uc] = pts[i];
        return ua + (uc - ua) * (dz - a) / (c - a);
      }
    }
    return pts[pts.length - 1][1];
  };
  var PATTERNS = [
    {
      id: "coinArc",
      minK: 0,
      weight: (k) => Math.max(0.15, 1 - k * 0.8),
      build(b, { v, rng }) {
        const len = v * 1.8, amp = rng.range(0.8, 2), ph = rng.range(0, 6.28);
        b.coins(4, len, 4, (dz) => Math.sin(dz / len * Math.PI * 2 + ph) * amp);
        return len;
      }
    },
    {
      id: "boostLane",
      minK: 0,
      weight: (k) => Math.max(0.3, 0.9 - k * 0.3),
      build(b, { v, rng }) {
        const at = Math.max(18, v * 0.6), u = rng.pick([
          -1.3,
          0,
          1.3
        ]);
        b.coins(2, at - 4, 4, () => u);
        b.pad(at, u, "boost");
        return at + 10;
      }
    },
    {
      id: "block",
      minK: 0,
      weight: (k) => Math.max(0.2, 1 - k * 0.6),
      build(b, { k, v, rng }) {
        const at = Math.max(16, v * 0.7), s = rng.sign();
        const kind = rng.chance(k < 0.3 ? 0.25 : 0.55) ? "high" : "low";
        const w = lerp(1.2, 1.7, clamp012(k));
        b.block(at, s * rng.range(0.9, 1.5), kind, w);
        b.coins(Math.max(2, at - v * 0.5), at + 6, 3, () => -s * 1.6);
        return at + 8;
      }
    },
    {
      id: "slalom",
      minK: 0.05,
      weight: (k) => 0.9 + k * 0.2,
      build(b, { k, v, rng }) {
        const n = 2 + Math.min(3, Math.floor(k * 2.5)), gap = v * interval(k);
        let s = rng.sign();
        const pts = [
          [
            0,
            0
          ]
        ];
        let dz = Math.max(14, v * 0.6);
        for (let i = 0; i < n; i++) {
          const u = s * rng.range(1, 1.5);
          b.block(dz, u, k > 0.4 && rng.chance(0.5) ? "high" : "low", lerp(1.2, 1.5, clamp012(k)));
          pts.push([
            dz,
            -s * 1.5
          ]);
          s = -s;
          dz += gap;
        }
        b.coins(4, dz - gap + 4, 3, through(pts));
        return dz - gap + 8;
      }
    },
    {
      id: "narrow",
      minK: 0,
      weight: () => 0.8,
      build(b, { k, v, rng }) {
        const min = lerp(1.55, 1, clamp012(k / 1.2)), len = v * rng.range(1.6, 2.4), start = Math.max(20, v * 0.9);
        b.sign(start - 18, "narrow");
        b.narrow(start, start + len, min, 15);
        const amp = Math.max(0, min - 0.75), ph = rng.range(0, 6.28);
        b.coins(start + 6, start + len - 6, 4, (dz) => Math.sin(dz / 23 + ph) * amp);
        return start + len + 4;
      }
    },
    {
      // Gap on one side with a safe side and a jump pad (prototype idea: choose your route).
      id: "sideGap",
      minK: 0,
      weight: (k) => Math.max(0.3, 0.8 - k * 0.3),
      build(b, { k, rng }) {
        const s = rng.sign(), x = s * 1.55, padAt = 24;
        const len = lerp(7, 10, clamp012(k));
        b.pad(padAt, x, "jump");
        b.gap(padAt + 11, len, s < 0 ? -HALF - 1 : 0, s < 0 ? 0 : HALF + 1);
        b.sign(padAt - 7, "gap", s);
        b.coins(4, padAt - 3, 3, () => x);
        b.marker(padAt + PAD_ARC_LENGTH, x);
        return padAt + PAD_ARC_LENGTH + 6;
      }
    },
    {
      id: "pendulum",
      minK: 0.15,
      weight: (k) => 0.6 + k * 0.2,
      build(b, { k, v, rng }) {
        const at = Math.max(16, v * 0.7);
        b.mover(at, 0, 1.55, {
          freq: lerp(1.5, 2.2, clamp012(k - 0.6)),
          phase: rng.range(0, 6.28)
        });
        return at + 8;
      }
    },
    {
      id: "edgeRun",
      minK: 0.1,
      weight: () => 0.6,
      build(b, { k, v, rng }) {
        const s = rng.sign(), len = v * 1.4;
        b.coins(4, len, 3, (dz) => s * (HALF - 0.42));
        if (k > 0.4) {
          for (let dz = 10; dz < len - 4; dz += Math.max(10, v * interval(k))) b.block(dz, -s * 0.3, "high", 3.4);
        }
        return len + 4;
      }
    },
    {
      // Low block over the full width: jump is the only way.
      id: "hurdle",
      minK: 0.2,
      jump: true,
      weight: (k) => 0.5 + k * 0.3,
      build(b, { k, v, rng }) {
        const count = k > 0.6 && rng.chance(0.5) ? 2 : 1, step = v * 1.15;
        let dz = Math.max(18, v * 0.8);
        b.sign(dz - v * 1.2, "jump");
        for (let i = 0; i < count; i++) {
          b.hurdle(dz);
          const peak = dz;
          b.coins(dz - v * 0.4, dz + v * 0.4, Math.max(2, v * 0.1), () => 0, (x) => jumpHeight(x, peak, v));
          b.marker(dz + v * JUMP_PEAK, 0);
          dz += step;
        }
        return dz - step + v * 0.6;
      }
    },
    {
      id: "fullGap",
      minK: 0.3,
      jump: true,
      weight: (k) => 0.5 + k * 0.3,
      build(b, { k, v }) {
        const len = lerp(5, 9, clamp012(k)), at = Math.max(18, v * 0.8);
        b.sign(at - v * 1.2, "gap");
        b.gap(at, len);
        const peak = at + len / 2;
        b.coins(at - 2, at + len + 2, Math.max(2, v * 0.1), () => 0, (x) => jumpHeight(x, peak, v));
        b.marker(peak + v * JUMP_PEAK, 0);
        return at + len + v * 0.6;
      }
    },
    {
      // Wall with one opening: only one line is safe.
      id: "gate",
      minK: 0.25,
      weight: (k) => 0.6 + k * 0.4,
      build(b, { k, v, rng }) {
        const ow = lerp(1.6, 1.05, clamp012(k / 1.5)), lim = HALF - ow / 2 - 0.3;
        const open = rng.range(-lim, lim), at = Math.max(18, v * 0.8);
        b.gate(at, open, ow);
        b.coins(Math.max(2, at - v * 0.6), at + 2, 3, () => open);
        return at + 6;
      }
    },
    {
      id: "gateChain",
      minK: 0.55,
      weight: (k) => 0.3 + k * 0.5,
      build(b, { k, v, rng }) {
        const n = 2 + Math.min(2, Math.floor((k - 0.55) * 2.5)), ow = lerp(1.5, 1.05, clamp012(k / 1.5)), lim = HALF - ow / 2 - 0.3;
        const gap = v * Math.max(0.5, interval(k) * 1.15);
        let dz = Math.max(18, v * 0.8);
        const pts = [];
        for (let i = 0; i < n; i++) {
          const open = rng.range(-lim, lim);
          b.gate(dz, open, ow);
          pts.push([
            dz,
            open
          ]);
          dz += gap;
        }
        b.coins(pts[0][0] - 6, pts[pts.length - 1][0], 3, through(pts));
        return dz - gap + 6;
      }
    },
    {
      id: "pendulumPair",
      minK: 0.5,
      weight: (k) => 0.3 + k * 0.3,
      build(b, { k, v, rng }) {
        const at = Math.max(16, v * 0.7), gap = v * interval(k), ph = rng.range(0, 6.28), freq = lerp(1.5, 2.2, clamp012(k - 0.6));
        b.mover(at, 0, 1.55, {
          freq,
          phase: ph
        });
        b.mover(at + gap, 0, 1.55, {
          freq,
          phase: ph + Math.PI
        });
        return at + gap + 8;
      }
    },
    {
      // High block on one half, low block on the other: go to the low side and jump.
      id: "mixed",
      minK: 0.45,
      jump: true,
      weight: (k) => 0.3 + k * 0.3,
      build(b, { v, rng }) {
        const s = rng.sign(), at = Math.max(18, v * 0.9);
        b.block(at, s * (HALF + 0.4) / 2, "high", HALF + 0.4);
        b.block(at, -s * (HALF + 0.4) / 2, "low", HALF + 0.4);
        b.sign(at - v * 1.2, "jump", -s);
        b.coins(at - v * 0.4, at + v * 0.4, Math.max(2, v * 0.1), () => -s * 1.5, (x) => jumpHeight(x, at, v));
        return at + v * 0.6;
      }
    },
    {
      // Jump pad in front of a high wall: only the pad gets you over.
      id: "padWall",
      minK: 0.35,
      jump: true,
      weight: (k) => 0.3 + k * 0.2,
      build(b, { rng }) {
        const u = rng.range(-1.6, 1.6), padAt = 20;
        b.sign(padAt - 12, "jump");
        b.coins(4, padAt - 3, 3, () => u);
        b.pad(padAt, u, "jump");
        b.block(padAt + PAD_ARC_LENGTH / 2, 0, "high", 2 * HALF + 0.8);
        b.marker(padAt + PAD_ARC_LENGTH, u);
        return padAt + PAD_ARC_LENGTH + 6;
      }
    },
    {
      id: "narrowSlalom",
      minK: 0.6,
      weight: (k) => 0.3 + k * 0.3,
      build(b, { k, v, rng }) {
        const len = v * 2.2, start = Math.max(20, v * 0.9), gap = v * Math.max(0.55, interval(k));
        b.sign(start - 18, "narrow");
        b.narrow(start, start + len, 1.55, 12);
        let s = rng.sign();
        const pts = [];
        for (let dz = start + 14; dz < start + len - 10; dz += gap) {
          b.block(dz, s * 0.75, "low", 0.9);
          pts.push([
            dz,
            -s * 0.8
          ]);
          s = -s;
        }
        if (pts.length) b.coins(pts[0][0] - 6, pts[pts.length - 1][0] + 4, 3, through(pts));
        return start + len + 4;
      }
    },
    {
      // Narrow section with a small pendulum inside.
      id: "needle",
      minK: 0.75,
      weight: (k) => 0.2 + k * 0.2,
      build(b, { k, v, rng }) {
        const len = v * 2, start = Math.max(20, v * 0.9);
        b.sign(start - 18, "narrow");
        b.narrow(start, start + len, 1, 12);
        b.mover(start + len / 2, 0, 0.55, {
          w: 0.7,
          freq: lerp(1.8, 2.4, clamp012(k - 0.75)),
          phase: rng.range(0, 6.28)
        });
        return start + len + 4;
      }
    }
  ];
  var INTRO_END = 525;
  function buildIntro(level, b) {
    b.coins(20, 54, 4, () => 0);
    b.pad(60, 0, "boost");
    b.coins(96, 168, 4, (dz) => Math.sin((dz - 96) / 72 * Math.PI * 2) * 1.2);
    b.block(205, -1.2, "low", 1.3);
    b.coins(172, 216, 4, () => 1.4);
    b.sign(242, "narrow");
    b.narrow(260, 320, 1.55, 15);
    b.coins(266, 314, 4, () => 0);
    b.pad(366, 1.55, "jump");
    b.gap(377, 7, 0, HALF + 1);
    b.sign(359, "gap", 1);
    b.coins(346, 363, 3, () => 1.55);
    b.marker(366 + PAD_ARC_LENGTH, 1.55);
    b.block(440, 1.2, "low");
    b.block(470, -1.2, "low");
    b.coins(426, 482, 4, through([
      [
        426,
        0
      ],
      [
        440,
        -1.4
      ],
      [
        470,
        1.4
      ],
      [
        482,
        0.6
      ]
    ]));
    b.pad(505, 0, "boost");
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/core/generator.js
  var spacing = (k) => Math.max(0.4, 1.5 - 0.55 * k);
  var JUMP_ROOM = 1.1;
  var POWERS = [
    "shield",
    "magnet",
    "turbo"
  ];
  var POWER_CHANCE = 0.3;
  function createTrack(seed, options = {}) {
    const level = createLevel();
    const rng = stream(seed, "layout");
    const itemRng = stream(seed, "items");
    const offset = options.offset || 0;
    const intro = options.intro !== false;
    const firstFree = intro ? INTRO_END : 60;
    let cursor = firstFree;
    let last = "";
    let lastJump = false;
    let itemCount = 0;
    if (intro) buildIntro(level, createBuilder(level, 0));
    level.generatedTo = cursor;
    function choose(k) {
      const pool = PATTERNS.filter((p) => k >= p.minK && p.id !== last);
      let sum = 0;
      for (const p of pool) sum += p.weight(k);
      let r = rng.next() * sum;
      for (const p of pool) {
        r -= p.weight(k);
        if (r <= 0) return p;
      }
      return pool[pool.length - 1];
    }
    function ensure(z) {
      while (cursor < z) {
        const k = difficultyAt(cursor + offset), v = speedAt(cursor + offset);
        const p = choose(k);
        if (p.jump || lastJump) cursor += v * Math.max(0, JUMP_ROOM - spacing(k));
        const start = cursor;
        const len = p.build(createBuilder(level, cursor), {
          k,
          v,
          rng
        });
        cursor += len + v * spacing(k);
        if (options.powerups && start > firstFree + 150 && itemRng.chance(POWER_CHANCE)) placeItem(start, start + len, itemRng);
        last = p.id;
        lastJump = !!p.jump;
        level.generatedTo = cursor;
      }
    }
    function placeItem(z0, z1, r) {
      const coins = level.coins.filter((c2) => c2.z >= z0 && c2.z <= z1 - 4 && c2.y === 0);
      if (!coins.length) return;
      coins.sort((a, b) => Math.abs(b.u) - Math.abs(a.u));
      const c = coins[Math.floor(r.next() * Math.min(3, coins.length))];
      level.items.push({
        id: "p" + ++itemCount,
        z: c.z + 2,
        u: c.u,
        type: r.pick(POWERS)
      });
      level.items.sort((a, b) => a.z - b.z);
    }
    return {
      seed,
      level,
      ensure,
      prune: (z) => pruneLevel(level, z),
      get generatedTo() {
        return cursor;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/core/medals.js
  var MEDAL_LIMITS = [
    Infinity,
    0.985,
    0.95,
    0.91
  ];
  var MEDAL_BONUS = [
    0,
    0.25,
    0.5,
    1
  ];
  var plainTime = (index) => CHUNK / speedAt(index * CHUNK + 1);
  function medalFor(index, time) {
    const r = time / plainTime(index);
    let m = 0;
    for (let i = 1; i <= 3; i++) if (r <= MEDAL_LIMITS[i]) m = i;
    return m;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/core/run.js
  var clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  var AHEAD = 420;
  var POWER_TIME = {
    magnet: 8,
    turbo: 8
  };
  function createRun(seed, options = {}) {
    const offset = options.offset || 0;
    const track = createTrack(seed, {
      powerups: options.powerups !== false,
      offset,
      intro: options.intro !== false
    });
    track.ensure(AHEAD);
    return {
      seed,
      mode: options.mode || "endless",
      track,
      level: track.level,
      time: 0,
      z: 0,
      u: 0,
      vu: 0,
      y: 0,
      vy: 0,
      arc: null,
      offset,
      finishZ: options.finishZ || 0,
      finished: false,
      sectionRevived: false,
      speed: speedAt(offset),
      boostT: 0,
      targetU: null,
      jumpBuffer: 0,
      air: null,
      alive: true,
      death: null,
      score: 0,
      highZ: 0,
      coins: 0,
      combo: createCombo(),
      edgeSide: 0,
      edge: {
        time: 0,
        points: 0
      },
      rows: /* @__PURE__ */ new Map(),
      collected: /* @__PURE__ */ new Set(),
      usedPads: /* @__PURE__ */ new Set(),
      passed: /* @__PURE__ */ new Set(),
      safe: [
        {
          z: 0,
          u: 0
        }
      ],
      chunk: 0,
      chunkStart: 0,
      splits: [],
      sectionPoints: 0,
      medals: [
        0,
        0,
        0,
        0
      ],
      power: {
        shield: false,
        magnet: 0,
        turbo: 0
      },
      picked: /* @__PURE__ */ new Set(),
      smashed: /* @__PURE__ */ new Set(),
      invuln: 0,
      revives: 0,
      events: [],
      stats: {
        nearMisses: 0,
        perfects: 0,
        edgeTime: 0,
        jumps: 0,
        streaks: 0,
        maxSpeed: 0,
        pads: 0,
        powerups: 0,
        shieldSaves: 0
      }
    };
  }
  var inAir = (run) => run.y > 0 || !!run.arc;
  function emit(run, type, data = {}) {
    run.events.push({
      type,
      z: run.z,
      u: run.u,
      y: run.y,
      t: run.time,
      ...data
    });
  }
  function points(run, base) {
    const p = base * run.combo.level;
    run.score += p;
    run.sectionPoints += p;
    return p;
  }
  function combo(run, amount) {
    if (addCombo(run.combo, amount) === "up") emit(run, "comboUp", {
      level: run.combo.level
    });
  }
  function die(run, cause, extra = {}) {
    run.alive = false;
    run.death = {
      cause,
      z: run.z,
      u: run.u,
      y: run.y,
      vu: run.vu,
      speed: run.speed,
      time: run.time,
      ...extra
    };
    endEdge(run);
    emit(run, "death", {
      cause,
      ...extra
    });
  }
  function fail(run, cause, extra = {}) {
    if (run.invuln > 0) return false;
    if (!run.power.shield) {
      die(run, cause, extra);
      return true;
    }
    run.power.shield = false;
    run.invuln = 0.6;
    run.stats.shieldSaves++;
    if (cause === "block") run.smashed.add(extra.id);
    if (cause === "edge") {
      const half = halfAt(run.level, run.z);
      run.u = Math.sign(run.u) * (half - 0.6);
      run.vu = 0;
      run.targetU = run.u;
    }
    if (cause === "gap") {
      run.vy = JUMP_SPEED * 1.15;
      run.y = 0.01;
      run.air = {
        kind: "jump",
        cleared: true,
        z0: run.z
      };
    }
    emit(run, "shieldSave", {
      cause,
      ...extra
    });
    return false;
  }
  function endEdge(run) {
    if (run.edge.time > 0.25) emit(run, "edge", {
      points: Math.round(run.edge.points),
      time: run.edge.time,
      side: run.edgeSide
    });
    run.edge.time = 0;
    run.edge.points = 0;
    run.edgeSide = 0;
  }
  function land(run) {
    const air = run.air;
    run.air = null;
    emit(run, "land", {
      kind: air ? air.kind : "jump"
    });
    const half = halfAt(run.level, run.z);
    if (Math.abs(run.u) > half - EDGE_FALL || gapAt(run.level, run.z)) return;
    let perfect = false;
    if (air && air.kind === "jump" && air.cleared && Math.abs(run.vu) < 1.6) perfect = true;
    if (air && air.kind === "pad") {
      const m = slice(run.level.markers, run.z - 5, run.z + 5).find((mk) => Math.abs(mk.u - run.u) < 0.6);
      if (m) perfect = true;
    }
    if (perfect) {
      run.stats.perfects++;
      const p = points(run, POINTS.perfect);
      combo(run, COMBO_GAIN.perfect);
      emit(run, "perfect", {
        points: p
      });
    }
  }
  function tick(run, input, dt = DT) {
    if (!run.alive || run.finished) return;
    const L = run.level;
    run.time += dt;
    if (input.targetU !== void 0 && input.targetU !== null) run.targetU = clamp(input.targetU, -TARGET_RANGE, TARGET_RANGE);
    if (input.dragU) {
      run.targetU = clamp((run.targetU ?? run.u) + input.dragU, -TARGET_RANGE, TARGET_RANGE);
      input.dragU = 0;
    }
    if (input.steer) run.targetU = null;
    if (input.jump) {
      run.jumpBuffer = JUMP_BUFFER;
      input.jump = false;
    }
    run.jumpBuffer = Math.max(0, run.jumpBuffer - dt);
    run.boostT = Math.max(0, run.boostT - dt);
    const target = speedAt(run.z + run.offset) + (run.combo.level - 1) * COMBO_SPEED + (run.boostT > 0 ? BOOST_SPEED : 0) + (run.extraSpeed || 0);
    const diff = target - run.speed;
    run.speed += Math.sign(diff) * Math.min(Math.abs(diff), dt * (diff > 0 ? ACCEL_UP : ACCEL_DOWN));
    run.stats.maxSpeed = Math.max(run.stats.maxSpeed, run.speed);
    const airborne = inAir(run);
    const drift = driftShare(run.z + run.offset) * run.speed * centerSlope(run.z);
    if (run.targetU !== null) run.targetU = clamp(run.targetU - drift * dt, -TARGET_RANGE, TARGET_RANGE);
    const steering = STEER * (airborne ? AIR_STEER : 1);
    const desired = run.targetU === null ? (input.steer || 0) * steering : clamp((run.targetU - run.u) * FOLLOW_GAIN, -steering * STEER_CAP, steering * STEER_CAP);
    run.vu += (desired - run.vu) * Math.min(1, dt * SMOOTHING);
    run.u += (run.vu - drift) * dt;
    const zPrev = run.z;
    run.z += run.speed * dt;
    if (run.arc) {
      const p = (run.z - run.arc.z0) / (run.arc.z1 - run.arc.z0);
      if (p >= 1) {
        run.arc = null;
        run.y = 0;
        land(run);
      } else {
        run.y = Math.sin(Math.PI * Math.max(0, p)) * PAD_ARC_HEIGHT;
      }
    } else if (run.y > 0) {
      run.vy -= GRAVITY * dt;
      run.y += run.vy * dt;
      if (run.y <= 0) {
        run.y = 0;
        run.vy = 0;
        land(run);
      }
    }
    if (run.jumpBuffer > 0 && !inAir(run)) {
      run.jumpBuffer = 0;
      run.vy = JUMP_SPEED;
      run.y = 1e-3;
      run.air = {
        kind: "jump",
        cleared: false,
        z0: run.z
      };
      run.stats.jumps++;
      emit(run, "jump");
    }
    for (const p of slice(L.pads, zPrev - 2.5, run.z + 1.5)) {
      if (run.usedPads.has(p.id) || run.y >= 0.3 || run.arc) continue;
      if (zPrev <= p.z + 2 && run.z >= p.z - 1 && Math.abs(run.u - p.u) < p.w / 2 + RADIUS) {
        run.usedPads.add(p.id);
        run.stats.pads++;
        const centred = Math.abs(run.u - p.u) < 0.3;
        if (p.type === "boost") {
          run.speed = Math.max(run.speed, speedAt(run.z + run.offset) + BOOST_SPEED);
          run.boostT = BOOST_TIME;
        } else {
          run.arc = {
            z0: run.z,
            z1: run.z + PAD_ARC_LENGTH
          };
          run.y = 0.01;
          run.vy = 0;
          run.air = {
            kind: "pad",
            cleared: false,
            z0: run.z
          };
        }
        emit(run, "pad", {
          pad: p.type,
          id: p.id,
          centred
        });
        if (centred) {
          run.stats.perfects++;
          const pts = points(run, POINTS.perfect);
          combo(run, COMBO_GAIN.perfect);
          emit(run, "perfect", {
            points: pts,
            pad: true
          });
        }
      }
    }
    const half = halfAt(L, run.z);
    run.invuln = Math.max(0, run.invuln - dt);
    if (run.y < 0.1 && !run.arc && Math.abs(run.u) > half - EDGE_FALL) {
      if (fail(run, "edge", {
        side: Math.sign(run.u)
      })) return;
    }
    if (run.y < 0.25 && !run.arc) {
      for (const g of overlapping(L.gaps, run.z, run.z)) {
        if (run.z >= g.z0 && run.z <= g.z1 && run.u > g.left - RADIUS * 0.25 && run.u < g.right + RADIUS * 0.25) {
          if (fail(run, "gap", {
            id: g.id
          })) return;
          break;
        }
      }
    }
    const reach = OBSTACLE_DEPTH / 2 + 0.32;
    for (const o of slice(L.obstacles, zPrev - reach - 0.1, run.z + reach + 0.1)) {
      const ou = obstacleU(o, run.time);
      const lateral = Math.abs(run.u - ou) - o.w / 2 - RADIUS;
      const top = o.h + RADIUS * 0.6;
      if (run.smashed.has(o.id)) continue;
      if (run.z + 0.32 >= o.z - OBSTACLE_DEPTH / 2 && zPrev - 0.32 <= o.z + OBSTACLE_DEPTH / 2 && lateral < 0 && run.y < top) {
        if (fail(run, "block", {
          id: o.id,
          kind: o.kind
        })) return;
        continue;
      }
      if (!run.passed.has(o.id) && zPrev < o.z && run.z >= o.z) {
        run.passed.add(o.id);
        const over = lateral < 0;
        if (over && run.air) run.air.cleared = true;
        const close = over ? run.y - top < NEAR_MISS : lateral < NEAR_MISS;
        if (close) {
          run.stats.nearMisses++;
          const pts = points(run, POINTS.nearMiss);
          combo(run, COMBO_GAIN.nearMiss);
          emit(run, "nearMiss", {
            points: pts,
            id: o.id,
            over
          });
        }
      }
    }
    if (run.air && !run.air.cleared) {
      if (overlapping(L.gaps, zPrev, run.z).some((g) => run.u > g.left && run.u < g.right)) run.air.cleared = true;
    }
    for (const it of slice(L.items, zPrev - 1, run.z + 1)) {
      if (run.picked.has(it.id)) continue;
      if (zPrev <= it.z + 0.8 && run.z >= it.z - 0.8 && Math.abs(run.u - it.u) < 0.75 && run.y < 1.6) {
        run.picked.add(it.id);
        run.stats.powerups++;
        if (it.type === "shield") run.power.shield = true;
        else run.power[it.type] = POWER_TIME[it.type];
        emit(run, "power", {
          power: it.type,
          x: it.u
        });
      }
    }
    run.power.magnet = Math.max(0, run.power.magnet - dt);
    run.power.turbo = Math.max(0, run.power.turbo - dt);
    if (run.power.turbo > 0) run.combo.idle = 0;
    const magnet = run.power.magnet > 0;
    for (const c of slice(L.coins, zPrev - 1.3, run.z + (magnet ? 9 : 0.7))) {
      if (run.collected.has(c.id)) continue;
      let row = run.rows.get(c.row);
      if (!row) {
        row = {
          got: 0,
          missed: false
        };
        run.rows.set(c.row, row);
      }
      const touch = zPrev <= c.z + 0.6 && run.z >= c.z - 0.6 && Math.abs(run.u - c.u) < 0.6 && Math.abs(run.y - c.y) < 0.9;
      const pulled = magnet && c.z >= zPrev - 0.6 && Math.abs(run.u - c.u) < 2.6;
      if (touch || pulled) {
        run.collected.add(c.id);
        run.coins++;
        row.got++;
        const total = L.rows.get(c.row)?.total || 1;
        const pts = points(run, POINTS.coin);
        combo(run, COMBO_GAIN.coin);
        emit(run, "coin", {
          points: pts,
          index: row.got,
          total,
          x: c.u,
          cy: c.y,
          cz: c.z,
          pulled: !touch
        });
        if (row.got === total && !row.missed && total >= 3) {
          run.stats.streaks++;
          const bonus = points(run, POINTS.streak);
          combo(run, COMBO_GAIN.streak);
          emit(run, "streak", {
            points: bonus,
            count: total
          });
        }
      } else if (c.z + 0.6 < run.z && !row.missed && !magnet) {
        row.missed = true;
      }
    }
    const onGround = !inAir(run);
    const edgeDist = half - Math.abs(run.u);
    const side = onGround && edgeDist < EDGE_ZONE ? Math.sign(run.u) : 0;
    if (side !== run.edgeSide) endEdge(run);
    if (side) {
      run.edgeSide = side;
      run.edge.time += dt;
      run.stats.edgeTime += dt;
      run.edge.points += points(run, POINTS.edgePerSecond * dt);
      combo(run, COMBO_GAIN.edge * dt);
    }
    if (tickCombo(run.combo, dt) === "down") emit(run, "comboDown", {
      level: run.combo.level
    });
    if (run.z > run.highZ) {
      points(run, (run.z - run.highZ) * POINTS.perMeter);
      run.highZ = run.z;
    }
    if (onGround && run.z - run.safe[run.safe.length - 1].z > 3) {
      const nearGap = overlapping(L.gaps, run.z - 30, run.z + 30).length > 0;
      const nearBlock = slice(L.obstacles, run.z - 12, run.z + 12).length > 0;
      if (!nearGap && !nearBlock && edgeDist > 0.8) {
        run.safe.push({
          z: run.z,
          u: run.u
        });
        if (run.safe.length > SAFE_KEEP) run.safe.shift();
      }
    }
    if (run.z >= (run.chunk + 1) * CHUNK) {
      const time = run.time - run.chunkStart;
      const medal = run.sectionRevived ? 0 : medalFor(run.chunk + Math.round(run.offset / CHUNK), time);
      const bonus = Math.round(run.sectionPoints * MEDAL_BONUS[medal]);
      run.score += bonus;
      run.medals[medal]++;
      combo(run, COMBO_GAIN.gate + COMBO_GAIN.medal * medal);
      run.splits.push({
        index: run.chunk,
        time,
        medal
      });
      emit(run, "chunk", {
        index: run.chunk,
        time,
        medal,
        bonus
      });
      run.chunk++;
      run.chunkStart = run.time;
      run.sectionPoints = 0;
      run.sectionRevived = false;
    }
    if (run.finishZ && run.z >= run.finishZ) {
      run.finished = true;
      endEdge(run);
      emit(run, "finish", {
        time: run.time
      });
      return;
    }
    if (run.track.generatedTo < run.z + AHEAD) {
      run.track.ensure(run.z + AHEAD);
      run.track.prune(run.z - 60);
    }
  }
  function revive(run) {
    if (run.alive || !run.death) return false;
    const back = Math.max(SAFE_BACK, run.death.speed * 1.6);
    const point = [
      ...run.safe
    ].reverse().find((p) => p.z <= run.death.z - back) || run.safe[0];
    run.alive = true;
    run.z = point.z;
    run.u = point.u;
    run.targetU = point.u;
    run.vu = 0;
    run.y = 0;
    run.vy = 0;
    run.arc = null;
    run.air = null;
    run.boostT = 0;
    run.jumpBuffer = 0;
    run.speed = speedAt(run.z + run.offset);
    run.sectionRevived = true;
    for (const id of [
      ...run.usedPads
    ]) {
      const pad2 = run.level.pads.find((p) => p.id === id);
      if (pad2 && pad2.z >= point.z) run.usedPads.delete(id);
    }
    for (const o of slice(run.level.obstacles, point.z - 5, run.death.z + 5)) run.passed.delete(o.id);
    run.revives++;
    const again = run.lastDeathZ !== void 0 && Math.abs(run.death.z - run.lastDeathZ) < 6;
    run.lastDeathZ = run.death.z;
    if (again) run.power.shield = true;
    run.death = null;
    emit(run, "revive", {
      mercy: again
    });
    return true;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/core/bot.js
  var BOT_LEVELS = {
    perfect: {
      reaction: 0.1,
      horizon: 3,
      aim: 0,
      overlook: 0,
      jumpNoise: 0,
      margin: 0.05
    },
    average: {
      reaction: 0.28,
      horizon: 1.6,
      aim: 0.1,
      overlook: 0.015,
      jumpNoise: 0.06,
      margin: 0.08
    },
    beginner: {
      reaction: 0.45,
      horizon: 1.15,
      aim: 0.18,
      overlook: 0.035,
      jumpNoise: 0.1,
      margin: 0.1
    }
  };
  var STEP = 0.12;
  var LIMIT = 3.3;
  var BINS = Math.round(2 * LIMIT / STEP) + 1;
  var binU = (b) => -LIMIT + b * STEP;
  var uBin = (u) => Math.max(0, Math.min(BINS - 1, Math.round((u + LIMIT) / STEP)));
  var PLAN_EVERY = 1 / 15;
  var BLOCKED = 1e9;
  function createBot(levelName = "perfect", seed = 1) {
    const cfg = BOT_LEVELS[levelName] || BOT_LEVELS.perfect;
    const rng = createRng(seed * 2654435761 >>> 0 || 7);
    const queue = [];
    let current2 = {
      target: 0,
      jumpAt: null
    };
    let nextPlan = 0;
    let lastJumpAt = null;
    let aimOffset = 0;
    let revives = 0;
    const overlooked = /* @__PURE__ */ new Map();
    const overlooks = (id) => {
      if (!cfg.overlook) return false;
      if (!overlooked.has(id)) overlooked.set(id, rng.chance(cfg.overlook));
      return overlooked.get(id);
    };
    function plan(run) {
      const L = run.level, v = Math.max(5, run.speed), z = run.z, t2 = run.time;
      const horizon = Math.max(14, v * cfg.horizon);
      const m = cfg.margin;
      const caution = 0.3 + cfg.aim * 3;
      const rows = [];
      let landZ = z;
      const heightAt = (zz) => {
        if (run.arc) {
          const p = (zz - run.arc.z0) / (run.arc.z1 - run.arc.z0);
          return p >= 1 ? 0 : Math.sin(Math.PI * Math.max(0, p)) * PAD_ARC_HEIGHT;
        }
        if (run.y > 0) {
          const tt = (zz - z) / v;
          return Math.max(0, run.y + run.vy * tt - 0.5 * GRAVITY * tt * tt);
        }
        return 0;
      };
      if (run.arc) landZ = run.arc.z1;
      else if (run.y > 0) landZ = z + v * (run.vy + Math.sqrt(run.vy * run.vy + 2 * GRAVITY * run.y)) / GRAVITY;
      for (const o of slice(L.obstacles, z - 0.8, z + horizon)) {
        if (overlooks(o.id)) continue;
        const flying = o.z < landZ && heightAt(o.z) > o.h + RADIUS * 0.6 + 0.05;
        if (flying) continue;
        const ou = obstacleU(o, t2 + (o.z - z) / v);
        const wobble = o.kind === "move" ? o.amp * o.freq * 0.03 : 0;
        const half = o.w / 2 + RADIUS + m + wobble;
        let row = rows.find((r) => Math.abs(r.z - o.z) < 0.5);
        if (!row) rows.push(row = {
          z: o.z,
          blocks: []
        });
        const jumpable = o.h < 1 && o.z >= landZ;
        row.blocks.push([
          ou - half,
          ou + half,
          jumpable ? "jump" : "block"
        ]);
      }
      for (const g of overlapping(L.gaps, z, z + horizon)) {
        if (overlooks(g.id)) continue;
        for (const gz of [
          g.z0 + 0.4,
          (g.z0 + g.z1) / 2,
          g.z1 - 0.4
        ]) {
          if (gz < z + 0.3 || gz < landZ && heightAt(gz) > 0.3) continue;
          rows.push({
            z: gz,
            blocks: [
              [
                g.left - RADIUS * 0.25 - m - 0.06,
                g.right + RADIUS * 0.25 + m + 0.06,
                "jump"
              ]
            ],
            gap: g
          });
        }
      }
      for (let ez = z + 1.5; ez < z + horizon; ez += 2.5) rows.push({
        z: ez,
        blocks: [],
        edge: true
      });
      rows.sort((a, b) => a.z - b.z);
      for (const p of slice(L.pads, z + 1, z + horizon)) {
        if (p.type !== "jump" || run.usedPads.has(p.id)) continue;
        const covered = rows.filter((r) => r.z > p.z && r.z < p.z + PAD_ARC_LENGTH);
        const wall = covered.some((r) => r.blocks.some((bk) => bk[2] === "block" && bk[0] <= -HALF && bk[1] >= HALF));
        if (wall) {
          const kept = rows.filter((r) => r.z <= p.z);
          kept.push({
            z: p.z,
            blocks: [
              [
                -LIMIT - 1,
                p.u - 0.3,
                "block"
              ],
              [
                p.u + 0.3,
                LIMIT + 1,
                "block"
              ]
            ]
          });
          rows.length = 0;
          rows.push(...kept);
          break;
        }
      }
      const local = rows.map((r) => {
        const half = Math.min(halfAt(L, r.z - 1.3), halfAt(L, r.z), halfAt(L, r.z + 1.3)) - EDGE_FALL - m;
        const cost = new Float64Array(BINS);
        for (let b = 0; b < BINS; b++) {
          const u = binU(b);
          if (Math.abs(u) > half) {
            cost[b] = BLOCKED;
            continue;
          }
          let c = Math.abs(u) * 0.02 + Math.max(0, caution - (half - Math.abs(u))) * 1.5;
          for (const [lo, hi, kind] of r.blocks) {
            if (u > lo && u < hi) c = Math.max(c, kind === "jump" ? 2 : BLOCKED);
            else c += Math.max(0, caution - Math.min(Math.abs(u - lo), Math.abs(u - hi))) * 1.5;
          }
          cost[b] = c;
        }
        return cost;
      });
      const vmax = STEER * STEER_CAP * 0.82;
      const n = rows.length;
      const best = new Array(n);
      for (let i = n - 1; i >= 0; i--) {
        const row = new Float64Array(BINS);
        const next = i + 1 < n ? best[i + 1] : null;
        const reach = next ? Math.floor(vmax * (rows[i + 1].z - rows[i].z) / v / STEP) : 0;
        for (let b = 0; b < BINS; b++) {
          if (local[i][b] >= BLOCKED) {
            row[b] = BLOCKED;
            continue;
          }
          let tail = 0;
          if (next) {
            tail = BLOCKED;
            const moveCost = 4e-3 * (1 + i * 0.15);
            for (let d = -reach; d <= reach; d++) {
              const bb = b + d;
              if (bb < 0 || bb >= BINS) continue;
              const c = next[bb] + Math.abs(d) * moveCost;
              if (c < tail) tail = c;
            }
          }
          row[b] = local[i][b] + tail;
        }
        best[i] = row;
      }
      let target = run.targetU ?? run.u, jumpAt = null;
      if (n) {
        const reach0 = Math.max(1, Math.floor(vmax * Math.max(0, (rows[0].z - z) / v - 0.05) / STEP));
        const b0 = uBin(run.u);
        let pick = -1, pickCost = Infinity;
        for (let d = -reach0; d <= reach0; d++) {
          const b2 = b0 + d;
          if (b2 < 0 || b2 >= BINS) continue;
          const c = best[0][b2] + Math.abs(d) * 4e-3;
          if (c < pickCost) {
            pickCost = c;
            pick = b2;
          }
        }
        if (pick < 0 || pickCost >= BLOCKED) {
          pick = b0;
          for (let d = -reach0; d <= reach0; d++) {
            const b2 = b0 + d;
            if (b2 >= 0 && b2 < BINS && local[0][b2] < local[0][pick]) pick = b2;
          }
        }
        let b = pick, targetBin = -1, limit = LIMIT;
        const lookZ = z + v * 0.35;
        for (let i = 0; i < n; i++) {
          if (targetBin < 0) {
            limit = Math.min(limit, halfAt(L, rows[i].z) - EDGE_FALL - m);
            if (rows[i].blocks.length || rows[i].z >= lookZ) targetBin = b;
          }
          if (local[i][b] >= 2 && local[i][b] < BLOCKED) {
            const r = rows[i];
            const cz = r.gap ? (r.gap.z0 + r.gap.z1) / 2 : r.z;
            jumpAt = t2 + (cz - z) / v - JUMP_PEAK;
            break;
          }
          if (i + 1 < n) {
            const reach = Math.floor(vmax * (rows[i + 1].z - rows[i].z) / v / STEP);
            let nb = b, nc = Infinity;
            for (let d = -reach; d <= reach; d++) {
              const bb = b + d;
              if (bb < 0 || bb >= BINS) continue;
              const c = best[i + 1][bb] + Math.abs(d) * 4e-3 * (1 + i * 0.15);
              if (c < nc) {
                nc = c;
                nb = bb;
              }
            }
            b = nb;
          }
        }
        target = Math.max(-limit, Math.min(limit, binU(targetBin >= 0 ? targetBin : b)));
      }
      if (cfg.aim) {
        aimOffset += (rng.range(-1, 1) * cfg.aim - aimOffset) * 0.3;
        target += aimOffset;
      }
      return {
        target,
        jumpAt
      };
    }
    return {
      level: levelName,
      // Called every simulation tick; returns the input for this tick.
      think(run) {
        const input = {};
        if (run.revives !== revives) {
          revives = run.revives;
          for (const k of overlooked.keys()) overlooked.set(k, false);
          queue.length = 0;
          current2 = {
            target: run.u,
            jumpAt: null
          };
          nextPlan = 0;
        }
        if (run.time >= nextPlan) {
          nextPlan = run.time + PLAN_EVERY;
          const p = plan(run);
          if (p.jumpAt !== null && cfg.jumpNoise) p.jumpAt += rng.range(-0.4, 1) * cfg.jumpNoise;
          queue.push({
            at: run.time + cfg.reaction,
            ...p
          });
        }
        while (queue.length && queue[0].at <= run.time) current2 = queue.shift();
        input.targetU = current2.target;
        if (current2.jumpAt !== null && run.time >= current2.jumpAt && current2.jumpAt !== lastJumpAt && !inAir(run)) {
          lastJumpAt = current2.jumpAt;
          input.jump = true;
        }
        return input;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/core/ghost.js
  var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function toBase64(bytes) {
    let out = "";
    for (let i = 0; i < bytes.length; i += 3) {
      const a = bytes[i], b = bytes[i + 1] ?? 0, c = bytes[i + 2] ?? 0;
      const n = a << 16 | b << 8 | c;
      out += B64[n >> 18 & 63] + B64[n >> 12 & 63] + (i + 1 < bytes.length ? B64[n >> 6 & 63] : "=") + (i + 2 < bytes.length ? B64[n & 63] : "=");
    }
    return out;
  }
  function fromBase64(str) {
    const clean = str.replace(/=+$/, "");
    const out = new Uint8Array(Math.floor(clean.length * 3 / 4));
    let o = 0;
    for (let i = 0; i < clean.length; i += 4) {
      const v = (k) => k < clean.length ? B64.indexOf(clean[k]) : 0;
      const n = v(i) << 18 | v(i + 1) << 12 | v(i + 2) << 6 | v(i + 3);
      if (o < out.length) out[o++] = n >> 16 & 255;
      if (o < out.length) out[o++] = n >> 8 & 255;
      if (o < out.length) out[o++] = n & 255;
    }
    return out;
  }
  function createRecorder(interval2 = 0.1, maxSamples = 2e3) {
    const samples = [];
    let next = 0;
    return {
      samples,
      interval: interval2,
      record(run) {
        if (samples.length >= maxSamples) return;
        while (run.time >= next && samples.length < maxSamples) {
          samples.push({
            t: next,
            z: run.z,
            u: run.u,
            y: run.y
          });
          next += interval2;
        }
      },
      get full() {
        return samples.length >= maxSamples;
      }
    };
  }
  function encodeGhost(samples, interval2) {
    const bytes = new Uint8Array(samples.length * 6);
    const view = new DataView(bytes.buffer);
    let lastZ = 0;
    samples.forEach((s, i) => {
      const dz = Math.max(0, Math.min(65535, Math.round((s.z - lastZ) * 100)));
      lastZ += dz / 100;
      view.setUint16(i * 6, dz);
      view.setInt16(i * 6 + 2, Math.max(-32768, Math.min(32767, Math.round(s.u * 1e3))));
      view.setUint16(i * 6 + 4, Math.max(0, Math.min(65535, Math.round(s.y * 1e3))));
    });
    return `g1|${Math.round(interval2 * 1e3)}|${toBase64(bytes)}`;
  }
  function decodeGhost(str) {
    if (typeof str !== "string" || !str.startsWith("g1|")) return null;
    const parts = str.split("|");
    const interval2 = Number(parts[1]) / 1e3;
    if (!(interval2 > 0) || parts.length !== 3) return null;
    try {
      const bytes = fromBase64(parts[2]);
      const view = new DataView(bytes.buffer);
      const samples = [];
      let z = 0;
      for (let i = 0; i + 6 <= bytes.length; i += 6) {
        z += view.getUint16(i) / 100;
        samples.push({
          t: i / 6 * interval2,
          z,
          u: view.getInt16(i + 2) / 1e3,
          y: view.getUint16(i + 4) / 1e3
        });
      }
      return samples.length ? {
        interval: interval2,
        samples
      } : null;
    } catch {
      return null;
    }
  }
  function ghostAt(ghost, t2) {
    const s = ghost.samples, k = t2 / ghost.interval;
    if (k <= 0) return s[0];
    if (k >= s.length - 1) return {
      ...s[s.length - 1],
      ended: true
    };
    const i = Math.floor(k), f = k - i, a = s[i], b = s[i + 1];
    return {
      t: t2,
      z: a.z + (b.z - a.z) * f,
      u: a.u + (b.u - a.u) * f,
      y: a.y + (b.y - a.y) * f
    };
  }
  function ghostTimeAt(ghost, z) {
    const s = ghost.samples;
    if (z <= s[0].z) return 0;
    let lo = 0, hi = s.length - 1;
    if (z > s[hi].z) return null;
    while (hi - lo > 1) {
      const mid = lo + hi >> 1;
      if (s[mid].z < z) lo = mid;
      else hi = mid;
    }
    const a = s[lo], b = s[hi];
    return a.t + (b.t - a.t) * ((z - a.z) / (b.z - a.z || 1));
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/core/daily.js
  var DAILY_SECTIONS = 10;
  var DAILY_OFFSET_SECTIONS = 2;
  var DAILY_FINISH = DAILY_SECTIONS * CHUNK;
  var dailyOptions = () => ({
    mode: "daily",
    offset: DAILY_OFFSET_SECTIONS * CHUNK,
    finishZ: DAILY_FINISH,
    intro: false,
    powerups: true
  });
  var utcDay = (date = /* @__PURE__ */ new Date()) => date.toISOString().slice(0, 10);
  var dailySeedFor = (date = /* @__PURE__ */ new Date()) => dailySeed(date);
  var OPPONENTS = [
    {
      id: "easy",
      factor: 1.2
    },
    {
      id: "medium",
      factor: 1.08
    },
    {
      id: "hard",
      factor: 1
    }
  ];
  function createDailyRun(seed) {
    return createRun(seed, dailyOptions());
  }
  function raceBot(seed, maxTime = 400) {
    const run = createDailyRun(seed);
    const bot = createBot("perfect", seed);
    const rec = createRecorder(0.1, 6e3);
    for (let i = 0; i < Math.round(maxTime / DT) && !run.finished; i++) {
      if (!run.alive) revive(run);
      const input = bot.think(run);
      run.events.length = 0;
      tick(run, input);
      rec.record(run);
    }
    rec.samples.push({
      t: run.time,
      z: run.z,
      u: run.u,
      y: run.y
    });
    return {
      time: run.time,
      finished: run.finished,
      ghost: {
        interval: rec.interval,
        samples: rec.samples
      },
      revives: run.revives
    };
  }
  function opponents(race) {
    return OPPONENTS.map((o) => ({
      ...o,
      time: race.time * o.factor,
      ghost: race.ghost
    }));
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/core/rival.js
  var RIVAL = {
    headStart: 1.6,
    lead: 60,
    catchCoins: 10,
    outBonus: 50,
    attackSpeed: 9
  };
  function createRival(seed, options = {}) {
    const run = createRun(seed, {
      ...options,
      powerups: false
    });
    const bot = createBot("perfect", (seed ^ 1540483477) >>> 0);
    const rival = {
      run,
      bot,
      catches: 0,
      coins: 0,
      chasing: false,
      out: false,
      readyAt: 0
    };
    for (let i = 0; i < Math.round(RIVAL.headStart / DT); i++) stepRival(rival);
    return rival;
  }
  function stepRival(rival) {
    const r = rival.run;
    if (rival.out) return;
    if (!r.alive) {
      rival.out = true;
      return;
    }
    const input = rival.bot.think(r);
    r.events.length = 0;
    tick(r, input, DT);
    r.combo.level = 1;
    r.combo.meter = 0;
  }
  function judgeRival(rival, player) {
    if (rival.out) {
      if (!rival.outPaid && player.alive) {
        rival.outPaid = true;
        rival.coins += RIVAL.outBonus;
        return "out";
      }
      return "";
    }
    const r = rival.run;
    if (!rival.chasing && player.z > r.z + 1 && player.time >= rival.readyAt) {
      rival.catches++;
      rival.coins += RIVAL.catchCoins * Math.min(rival.catches, 5);
      rival.chasing = true;
      r.extraSpeed = RIVAL.attackSpeed;
      return "caught";
    }
    if (rival.chasing && r.z > player.z + RIVAL.lead) {
      rival.chasing = false;
      r.extraSpeed = 0;
      rival.readyAt = player.time + 1;
    }
    return "";
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/game.js
  var FIRST_PAD_Z = 60;
  var TIP_RUNS = 5;
  function createGame(deps) {
    const { platform, store, audio, music, sfx, renderer, overlay, input, screens, camera, particles, debug } = deps;
    const save = () => store.data;
    const settings = () => store.data.settings;
    let state = "title";
    let run = null;
    let prev = null;
    let acc = 0;
    let raf = 0, last = 0;
    let sdkPaused = false;
    let time = 0;
    let timeScale = 1, hitStop = 0, slowMo = 0;
    let shake = 0, flash = [
      0,
      0,
      0,
      0
    ], squash = 0, ballFlash = 0;
    let deathT = 0, deathView = null;
    let palette = WORLDS[0], paletteFrom = WORLDS[0], paletteTo = WORLDS[0], paletteT = 1;
    let worldIndex = 0;
    let trail2 = [];
    let recordShown = false;
    let musicKicked = false;
    let nearChain = {
      n: 0,
      t: -9
    };
    let steeredAmount = 0;
    let bot = null;
    let autopilot = !!debug.autopilot;
    let titleRoll = 0;
    let frames = {
      n: 0,
      sum: 0,
      window: 0,
      downgrades: 0
    };
    let lastResult = null;
    let skin = skinFor(save());
    let worldSeq = [
      0,
      1,
      2
    ];
    let mode = "endless";
    let recorder = null;
    let ghosts = [];
    let dailyCache = null;
    let finishT = 0;
    let rival = null;
    const GHOST_COLORS = {
      rival: [
        1,
        0.62,
        0.2
      ],
      pb: [
        1,
        1,
        1
      ],
      easy: [
        0.45,
        1,
        0.6
      ],
      medium: [
        1,
        0.85,
        0.3
      ],
      hard: [
        0.95,
        0.5,
        1
      ]
    };
    const haptic = (ms) => {
      if (!settings().haptics || typeof navigator === "undefined" || !navigator.vibrate) return;
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
      try {
        navigator.vibrate(ms);
      } catch {
      }
    };
    const reduced = () => settings().calm || deps.prefersReducedMotion;
    const MEDAL_CSS = [
      "#ffffff",
      "#ffb27a",
      "#e6f0ff",
      "#ffe14d"
    ];
    const POWER_CSS = {
      shield: "#7dffb0",
      magnet: "#ffb21a",
      turbo: "#e9e2ff"
    };
    function applySkin() {
      skin = skinFor(save());
      renderer.setSkin(skin);
    }
    const fxColor = (i) => skin.fx[i % skin.fx.length];
    const worldForChunk = (chunk) => worldSeq[Math.floor(chunk / SECTIONS_PER_WORLD) % worldSeq.length];
    function ensureDaily() {
      const day = utcDay();
      if (!dailyCache || dailyCache.day !== day) {
        const seed = dailySeedFor();
        const race = raceBot(seed);
        dailyCache = {
          day,
          seed,
          race,
          opp: opponents(race)
        };
      }
      return dailyCache;
    }
    function newRun(m = mode) {
      mode = m;
      worldSeq = unlockedWorlds(levelOf(save().profile.xp));
      ghosts = [];
      const s = save();
      if (mode === "daily") {
        const d = ensureDaily();
        run = createDailyRun(d.seed);
        for (const o of d.opp) ghosts.push({
          id: o.id,
          ghost: o.ghost,
          factor: o.factor,
          color: GHOST_COLORS[o.id],
          label: t("bot." + o.id),
          ahead: false
        });
        const pb = s.daily.date === d.day && decodeGhost(s.daily.ghost);
        if (pb) ghosts.push({
          id: "pb",
          ghost: pb,
          factor: 1,
          color: GHOST_COLORS.pb,
          label: t("ghost.best"),
          ahead: false
        });
      } else if (mode === "record" && decodeGhost(s.record.ghost)) {
        run = createRun(s.record.seed, {
          powerups: unlocks(s).powerups
        });
        ghosts.push({
          id: "pb",
          ghost: decodeGhost(s.record.ghost),
          factor: 1,
          color: GHOST_COLORS.pb,
          label: t("ghost.record"),
          ahead: false
        });
      } else {
        mode = "endless";
        run = createRun(randomSeed(), {
          powerups: unlocks(s).powerups
        });
      }
      recorder = mode === "daily" ? createRecorder(0.1, 6e3) : createRecorder(0.25, 1920);
      rival = mode === "endless" && unlocks(s).powerups && s.settings.rival !== false ? createRival(run.seed) : null;
      finishT = 0;
      prev = snapshot(run);
      acc = 0;
      renderer.setLevel(run.level, run.seed);
      particles.clear();
      overlay.clear();
      trail2 = [];
      recordShown = false;
      musicKicked = false;
      nearChain = {
        n: 0,
        t: -9
      };
      steeredAmount = 0;
      worldIndex = 0;
      palette = paletteFrom = paletteTo = WORLDS[0];
      paletteT = 1;
      deathT = 0;
      deathView = null;
      timeScale = 1;
      hitStop = 0;
      slowMo = 0;
      shake = 0;
      squash = 0;
      bot = autopilot ? createBot("perfect", run.seed) : null;
      music.setSong(0);
    }
    function start() {
      if (!run || run.time > 0 || !run.alive) newRun(mode);
      state = "run";
      screens.hide();
      screens.setPauseButton(true);
      input.clear();
      input.setEnabled(true);
      music.setMode("run");
      audio.unlock();
      if (mode === "daily") overlay.showBanner(t("daily.title"), t("daily.go"), "#5ff6ff", 2);
      if (mode === "record") overlay.showBanner(t("mode.record"), t("ghost.chase"), "#ffffff", 2);
    }
    async function again() {
      if (adBusy) return;
      if (state === "over" || state === "finished") await maybeInterstitial();
      continueUsed = false;
      newRun();
      start();
    }
    const snapshot = (r) => ({
      z: r.z,
      u: r.u,
      y: r.y,
      vu: r.vu,
      speed: r.speed
    });
    function step(dt) {
      acc += Math.min(dt, MAX_CATCH_UP);
      while (acc >= DT && run.alive && !run.finished) {
        prev = snapshot(run);
        let inp = input.take();
        if (bot) {
          const b = bot.think(run);
          inp = {
            ...inp,
            targetU: b.targetU,
            jump: inp.jump || b.jump,
            dragU: 0
          };
        }
        steeredAmount += Math.abs(inp.dragU || 0) + Math.abs(inp.steer || 0) * DT * 3;
        tick(run, inp, DT);
        acc -= DT;
        recorder.record(run);
        if (rival && run.alive) rivalStep();
        handleEvents();
        if (run.finished) {
          finish();
          break;
        }
        if (!run.alive) {
          die2();
          break;
        }
      }
    }
    function handleEvents() {
      for (const e of run.events) {
        const wx = center(e.z) + e.u;
        switch (e.type) {
          case "coin":
            sfx.coin(e.index);
            particles.burst(center(e.cz) + e.x, e.cy + 0.5, e.cz, 5, COLORS.coin, 3, 0.07, 0.4, run.speed * 0.6);
            particles.burst(center(e.cz) + e.x, e.cy + 0.5, e.cz, 3, fxColor(e.index), 3, 0.05, 0.35, run.speed * 0.6);
            if (e.index >= 3 && e.index % 3 === 0) haptic(8);
            break;
          case "streak":
            sfx.streak();
            overlay.popup(t("pop.streak", {
              n: e.points
            }), "#ffe14d");
            haptic(15);
            break;
          case "nearMiss": {
            sfx.nearMiss();
            nearChain = run.time - nearChain.t < 1.6 ? {
              n: nearChain.n + 1,
              t: run.time
            } : {
              n: 1,
              t: run.time
            };
            overlay.popup(nearChain.n > 1 ? t("pop.nearMissN", {
              c: nearChain.n
            }) : t("pop.nearMiss", {
              n: e.points
            }), "#ff6bd6", 1.1);
            particles.burst(wx, 0.6, e.z + 1, 10, [
              1,
              1,
              1
            ], 4, 0.06, 0.35, run.speed * 0.5);
            shake = Math.max(shake, 0.6);
            haptic(20);
            break;
          }
          case "perfect":
            sfx.perfect();
            overlay.popup(t("pop.perfect", {
              n: e.points
            }), "#7dffb0", 1.1);
            particles.burst(wx, 0.3, e.z, 16, COLORS.marker, 4, 0.08, 0.5, run.speed * 0.4);
            flashOnce([
              0.3,
              1,
              0.6
            ], 0.12);
            break;
          case "jump":
            sfx.jump();
            save().tutorial.jumped = true;
            break;
          case "land":
            sfx.land(e.kind === "pad");
            squash = 1;
            shake = Math.max(shake, e.kind === "pad" ? 0.7 : 0.35);
            for (let i = 0; i < 8; i++) particles.dust(wx, 0.05, e.z, fxColor(i), run.speed * 0.7);
            haptic(10);
            break;
          case "pad":
            if (e.pad === "boost") {
              sfx.boost();
              particles.rain(center(e.z), 0, e.z, 50, COLORS.boost, run.speed);
              flashOnce([
                0.2,
                0.9,
                1
              ], 0.18);
              shake = Math.max(shake, 0.5);
              if (!musicKicked) musicKicked = true;
            } else {
              sfx.spring();
              particles.burst(wx, 0.2, e.z, 14, COLORS.jump, 3, 0.07, 0.5, run.speed * 0.5);
            }
            haptic(12);
            break;
          case "edge":
            if (e.points >= 10) overlay.popup(t("pop.edge", {
              n: e.points
            }), "#5ff6ff");
            break;
          case "comboUp":
            sfx.comboUp(e.level);
            overlay.popup(t("pop.combo", {
              n: e.level
            }), "#ffe14d", 1.25);
            if (e.level >= 4) flashOnce([
              1,
              0.9,
              0.3
            ], 0.1);
            break;
          case "comboDown":
            sfx.comboLost();
            overlay.popup(t("pop.comboDown", {
              n: e.level
            }), "rgba(255,255,255,0.75)", 0.8);
            break;
          case "chunk": {
            const next = e.index + 1;
            const speed = t("banner.speed", {
              n: Math.round(speedAt(run.z))
            });
            const split = formatTime(e.time) + " s";
            const w = worldForChunk(next);
            flashOnce([
              1,
              0.95,
              0.75
            ], 0.12);
            shake = Math.max(shake, 0.4);
            if (e.medal) {
              sfx.medal(e.medal);
              overlay.popup(t("pop.medalBonus", {
                n: e.bonus
              }), MEDAL_CSS[e.medal], 1.1);
              if (e.medal === 3) particles.confetti(center(run.z), 0, run.z, 40, [
                COLORS.coin,
                [
                  1,
                  1,
                  1
                ],
                COLORS.coin
              ], run.speed * 0.8);
              haptic(e.medal === 3 ? [
                20,
                30,
                20
              ] : 15);
            } else {
              sfx.gate();
            }
            if (w !== worldIndex) {
              worldIndex = w;
              paletteFrom = palette;
              paletteTo = WORLDS[w];
              paletteT = 0;
              sfx.world();
              music.setSong(w);
              overlay.showBanner(e.medal ? t("medal." + e.medal) : t("banner.world"), `${t("world." + WORLDS[w].id)} \xB7 ${split} \xB7 ${speed}`, e.medal ? MEDAL_CSS[e.medal] : "#ffffff", 2.2);
              particles.confetti(center(run.z), 0, run.z, 50, [
                COLORS.boost,
                COLORS.coin,
                COLORS.mover,
                COLORS.marker
              ], run.speed * 0.8);
            } else {
              overlay.showBanner(e.medal ? t("medal." + e.medal) : t("banner.section", {
                n: next + 1
              }), `${split} \xB7 ${speed}`, e.medal ? MEDAL_CSS[e.medal] : "#ffffff", 1.6);
            }
            break;
          }
          case "power":
            sfx.power(e.power);
            overlay.popup(t("power." + e.power), POWER_CSS[e.power], 1.2);
            particles.burst(center(e.z) + e.x, 0.8, e.z + 1, 22, POWER_COLORS[e.power], 4, 0.08, 0.6, run.speed * 0.6);
            haptic(15);
            break;
          case "revive":
            if (e.mercy) overlay.popup(t("pop.mercy"), POWER_CSS.shield, 1.1);
            break;
          case "shieldSave":
            sfx.shield();
            overlay.popup(t("pop.shieldSave"), POWER_CSS.shield, 1.4);
            particles.burst(wx, 0.5, e.z + 1, 40, POWER_COLORS.shield, 6, 0.1, 0.8, run.speed * 0.4);
            flashOnce([
              0.4,
              1,
              0.7
            ], 0.3);
            shake = Math.max(shake, 1.1);
            haptic([
              30,
              30,
              30
            ]);
            break;
          default:
            break;
        }
      }
      run.events.length = 0;
      const best = save().best.score;
      if (mode !== "daily" && !recordShown && best > 0 && run.score > best) {
        recordShown = true;
        sfx.record();
        overlay.showBanner(t("banner.record"), "", "#ffe14d", 2);
        particles.confetti(center(run.z), 0, run.z, 70, [
          COLORS.coin,
          COLORS.boost,
          COLORS.mover,
          [
            1,
            1,
            1
          ]
        ], run.speed * 0.8);
        haptic([
          30,
          40,
          30
        ]);
      }
    }
    function flashOnce(rgb, a) {
      const k = reduced() ? 0.3 : 1;
      if (flash[3] < a * k) flash = [
        rgb[0],
        rgb[1],
        rgb[2],
        a * k
      ];
    }
    function die2() {
      state = "dying";
      deathT = 0;
      if (mode === "daily") {
        hitStop = 0.08;
        slowMo = 0.3;
        sfx.death();
        sfx.edge(false);
        shake = 1.2;
        flashOnce([
          1,
          0.15,
          0.3
        ], 0.25);
        haptic(40);
        input.setEnabled(false);
        return;
      }
      hitStop = 0.12;
      slowMo = 0.9;
      deathView = {
        ...snapshot(run),
        x: center(run.z) + run.u
      };
      sfx.death();
      sfx.edge(false);
      shake = 1.6;
      flashOnce([
        1,
        0.15,
        0.3
      ], 0.3);
      haptic(60);
      music.setMode("over");
      screens.setPauseButton(false);
      input.setEnabled(false);
      if (run.death.cause === "block") {
        particles.burst(deathView.x, 0.4, run.z, 40, fxColor(0), 6, 0.1, 0.9, 2);
        particles.burst(deathView.x, 0.4, run.z, 20, COLORS.danger, 5, 0.08, 0.7, 0);
      }
    }
    function finalizeRun() {
      const s = save();
      const before = s.best.score;
      const unlockedBefore = unlocks(s);
      const worldsBefore = unlockedWorlds(levelOf(s.profile.xp)).length;
      run.rivalCoins = rival ? rival.coins : 0;
      run.rivalCatches = rival ? rival.catches : 0;
      const { newBest } = recordRun(s, run, Date.now(), encodeGhost(recorder.samples, recorder.interval));
      const rewards = settleRun(s, run);
      const unlockedAfter = unlocks(s);
      rewards.unlockedMissions = !unlockedBefore.missions && unlockedAfter.missions;
      rewards.unlockedShop = !unlockedBefore.shop && unlockedAfter.shop;
      rewards.newWorlds = unlockedWorlds(rewards.levelAfter).slice(worldsBefore).map((i) => WORLDS[i].id);
      rewards.showProgress = unlockedAfter.progress;
      // TODO SDK: Spielstand senden: Bestwert an YouTube (sendScore)
      if (newBest) platform.sendScore(s.best.score);
      store.save(0);
      lastResult = {
        score: Math.floor(run.score),
        best: Math.max(before, Math.floor(run.score)),
        newBest: newBest && before > 0,
        distance: Math.floor(run.highZ),
        coins: run.coins,
        combo: run.combo.best,
        nearMisses: run.stats.nearMisses,
        tip: tipFor(run, s),
        rewards
      };
      adPlayTime += run.time;
    }
    function rivalStep() {
      stepRival(rival);
      const r = judgeRival(rival, run);
      if (r === "caught") {
        sfx.medal(3);
        overlay.showBanner(t("rival.caught"), t("rival.coins", {
          n: Math.min(rival.catches, 5) * 10
        }), "#ffb35c", 1.6);
        particles.confetti(center(run.z), 0, run.z, 40, [
          [
            1,
            0.62,
            0.2
          ],
          COLORS.coin,
          [
            1,
            1,
            1
          ]
        ], run.speed * 0.8);
        haptic([
          20,
          30,
          20
        ]);
      } else if (r === "out") {
        sfx.record();
        overlay.showBanner(t("rival.out"), t("rival.coins", {
          n: 50
        }), "#ffb35c", 2);
      }
      if (r === "caught") overlay.popup(t("rival.attack"), "#ffb35c", 1);
    }
    function comeback() {
      revive(run);
      prev = snapshot(run);
      acc = 0;
      trail2 = [];
      state = "run";
      input.clear();
      input.setEnabled(true);
      handleEvents();
    }
    function finish() {
      state = "finished";
      finishT = 0;
      sfx.edge(false);
      input.setEnabled(false);
      screens.setPauseButton(false);
      const s = save(), d = ensureDaily();
      const botTimes = Object.fromEntries(d.opp.map((o) => [
        o.id,
        o.time
      ]));
      const unlockedBefore = unlocks(s);
      const worldsBefore = unlockedWorlds(levelOf(s.profile.xp)).length;
      const rec = recordDaily(s, run, d.day, botTimes, encodeGhost(recorder.samples, recorder.interval));
      const rewards = settleRun(s, run);
      rewards.unlockedMissions = !unlockedBefore.missions && unlocks(s).missions;
      rewards.unlockedShop = !unlockedBefore.shop && unlocks(s).shop;
      rewards.newWorlds = unlockedWorlds(rewards.levelAfter).slice(worldsBefore).map((i) => WORLDS[i].id);
      rewards.showProgress = true;
      rewards.coins += rec.coins;
      store.save(0);
      sfx.record();
      particles.confetti(center(run.z), 0, run.z, 90, [
        COLORS.coin,
        COLORS.boost,
        COLORS.mover,
        COLORS.marker
      ], run.speed * 0.5);
      haptic([
        30,
        40,
        30
      ]);
      music.setMode("over");
      adPlayTime += run.time;
      rewardedThisOver = false;
      lastResult = {
        daily: true,
        ...rec,
        revives: run.revives,
        rewards,
        board: dailyBoard(s, d.day, d.opp).map((r) => ({
          ...r,
          mine: r.who === "you" && r.time === rec.time
        }))
      };
      setTimeout(() => {
        if (state === "finished") screens.dailyResult(lastResult);
      }, 900);
    }
    function tipFor(r, s) {
      if (s.stats.runs > TIP_RUNS) return "";
      const d = r.death;
      if (!d) return "";
      if (d.cause === "edge") return t("tip.edge");
      if (d.cause === "gap") return t("tip.gap");
      if (d.cause === "block") return d.kind === "high" ? t("tip.high") : t("tip.block");
      return "";
    }
    const adsAvailable = () => platform.name !== "standalone";
    const INTERSTITIAL_GAP = 180;
    let adBusy = false, continueUsed = false, doubled = false, adPlayTime = 0, rewardedThisOver = false;
    async function runAd(show) {
      adBusy = true;
      audio.setPaused(true);
      music.stop();
      input.setEnabled(false);
      try {
        return await show();
      } catch {
        return false;
      } finally {
        adBusy = false;
        if (!sdkPaused) {
          audio.setPaused(false);
          music.start();
        }
      }
    }
    const canContinue = () => adsAvailable() && !continueUsed && (mode === "endless" || mode === "record") && run.time > 15;
    async function acceptContinue() {
      if (adBusy || state !== "continue") return;
      continueUsed = true;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const earned = await runAd(() => platform.showRewarded("continue_run"));
      if (!earned) {
        showGameOver();
        return;
      }
      revive(run);
      prev = snapshot(run);
      acc = 0;
      trail2 = [];
      deathView = null;
      hitStop = 0;
      slowMo = 0;
      state = "run";
      screens.hide();
      screens.setPauseButton(true);
      input.clear();
      input.setEnabled(true);
      music.setMode("run");
      handleEvents();
      overlay.showBanner(t("ad.continued"), "", "#7dffb0", 1.4);
    }
    async function doubleCoins() {
      if (adBusy || doubled || !lastResult || !lastResult.rewards) return false;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const earned = await runAd(() => platform.showRewarded("double_coins"));
      if (!earned) return false;
      doubled = true;
      rewardedThisOver = true;
      save().wallet.coins += lastResult.rewards.coins;
      store.save(0);
      sfx.record();
      return true;
    }
    async function doubleStreak(amount) {
      if (adBusy) return false;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const earned = await runAd(() => platform.showRewarded("double_daily"));
      if (!earned) return false;
      save().wallet.coins += amount;
      save().streak.doubled = save().streak.last;
      store.save(0);
      sfx.record();
      return true;
    }
    async function maybeInterstitial() {
      const s = save();
      if (!adsAvailable() || s.stats.runs < 3 || adPlayTime < INTERSTITIAL_GAP) return;
      if (lastResult && lastResult.newBest) return;
      if (rewardedThisOver) return;
      adPlayTime = 0;
      // TODO SDK: Werbung: Interstitial nur zwischen zwei Runden (ytgame.ads)
      await runAd(() => platform.showInterstitial());
    }
    function finishDeath() {
      if (canContinue()) {
        state = "continue";
        screens.continueOffer({
          score: Math.floor(run.score)
        });
        return;
      }
      showGameOver();
    }
    function showGameOver() {
      finalizeRun();
      doubled = false;
      rewardedThisOver = false;
      state = "over";
      screens.gameOver(lastResult);
      if (lastResult.newBest && lastResult.score > 0) {
        sfx.record();
        particles.confetti(center(run.z), 0, run.z, 90, [
          COLORS.coin,
          COLORS.boost,
          COLORS.mover,
          COLORS.marker
        ], 0);
      }
    }
    function viewNow() {
      if (!run) return {
        z: 0,
        u: 0,
        y: 0,
        vu: 0,
        speed: 20
      };
      if (state === "finished") {
        const k = Math.min(finishT, 2.5);
        return {
          z: run.z + run.speed * (k - k * k / 5),
          u: run.u,
          y: 0,
          vu: 0,
          speed: run.speed * Math.max(0.2, 1 - k / 2.5)
        };
      }
      if (state === "dying" || state === "over") {
        const d = run.death, k = Math.min(deathT, 1.4);
        const roll = d.cause === "block" ? 0 : d.speed * 0.45 * (k - k * k * 0.3);
        return {
          z: d.z + roll,
          u: d.u + d.vu * k * 0.4,
          y: d.y,
          vu: d.vu,
          speed: d.speed * 0.5
        };
      }
      const a = Math.max(0, Math.min(1, acc / DT));
      return {
        z: prev.z + (run.z - prev.z) * a,
        u: prev.u + (run.u - prev.u) * a,
        y: prev.y + (run.y - prev.y) * a,
        vu: run.vu,
        speed: run.speed,
        boost: run.boostT > 0
      };
    }
    function tutorialHint(view) {
      if (state !== "run" || save().tutorial.runs >= 2) return null;
      const z = view.z;
      const steered = steeredAmount > 0.8;
      if (!save().tutorial.jumped && z > 168 && z < 203) return {
        type: "jump",
        alpha: Math.min(1, (z - 168) / 6)
      };
      if (!steered && (z > 6 && z < 48 || z > 120 && z < 168)) return {
        type: "steer",
        alpha: 1
      };
      return null;
    }
    function frame(now) {
      raf = 0;
      if (sdkPaused) return;
      const real = Math.min(0.1, Math.max(0, (now - last) / 1e3 || 0));
      last = now;
      advance(real);
      raf = requestAnimationFrame(frame);
    }
    function advance(real) {
      if (state === "run" && settings().quality === "auto" && real > 0) {
        frames.sum += real;
        frames.n++;
        frames.window += real;
        if (frames.window > 2.5) {
          const avg = frames.sum / frames.n;
          if (avg > 0.021 && renderer.quality !== "low") {
            renderer.setQuality(renderer.quality === "high" ? "medium" : "low");
            particles.setBudget(renderer.quality === "low" ? 0.5 : 0.8);
            frames.downgrades++;
          }
          frames.sum = 0;
          frames.n = 0;
          frames.window = 0;
        }
      }
      let dt = real;
      if (hitStop > 0) {
        hitStop -= real;
        dt = 0;
      } else if (slowMo > 0) {
        slowMo -= real;
        dt = real * 0.35;
      }
      time += real;
      if (state === "run") step(dt * timeScale);
      if (state === "dying") {
        deathT += dt;
        if (mode === "daily" ? deathT > 0.55 : deathT > 0.85) {
          if (mode === "daily") comeback();
          else finishDeath();
        }
      }
      if (state === "finished") finishT += real;
      if (state === "over") deathT += real;
      if (paletteT < 1) {
        paletteT = Math.min(1, paletteT + real / 2);
        palette = mixPalette(paletteFrom, paletteTo, paletteT);
      }
      const view = viewNow();
      const w = renderer.size.width, h = renderer.size.height;
      camera.update(view, w, h, real, reduced(), shake, time);
      shake = Math.max(0, shake - real * 4);
      squash = Math.max(0, squash - real * 6);
      flash[3] = Math.max(0, flash[3] - real * 1.6);
      const ballX = center(view.z) + view.u, ballY = 0.36 + view.y;
      if (state === "run") {
        trail2.push({
          x: ballX,
          y: ballY * 0.5 + 0.04,
          z: view.z
        });
        if (trail2.length > 12) trail2.shift();
        if (run.edgeSide) {
          particles.edgeSparks(ballX, 0.05, view.z, run.edgeSide, run.speed, palette.roles[run.edgeSide < 0 ? 3 : 4]);
          sfx.edge(true, Math.min(1, run.combo.level / 5));
        } else {
          sfx.edge(false);
        }
        if (view.y === 0 && Math.random() < 0.3) particles.dust(ballX, 0.04, view.z - 0.3, [
          0.5,
          0.4,
          0.8
        ], run.speed * 0.8);
        music.setIntensity(run.speed, run.combo.level, musicKicked);
        sfx.wind(run.speed, true);
      } else if (state === "title") {
        titleRoll += real * 6;
        if (Math.random() < 0.4) particles.dust(ballX, 0.04, view.z - 0.3, [
          0.6,
          0.4,
          0.9
        ], 2);
        music.setIntensity(20, 1, false);
      } else {
        if (trail2.length) trail2.shift();
        sfx.wind(0, false);
      }
      const live = particles.update(real);
      let ballDrop = 0, hideBall = false;
      if (run && (state === "dying" || state === "over")) {
        const k = deathT;
        if (run.death.cause === "block") hideBall = k > 0.05;
        else ballDrop = -0.5 * 15 * k * k;
      }
      const highlight = run && run.death && run.death.cause === "block" ? run.death.id : null;
      const ghostViews = ghostPositions(view);
      renderer.render({
        cam: camera,
        view,
        palette,
        time,
        runTime: run ? run.time : 0,
        trail: trail2,
        particles: live,
        collected: run ? run.collected : /* @__PURE__ */ new Set(),
        usedPads: run ? run.usedPads : /* @__PURE__ */ new Set(),
        highlight,
        tutorialPad: save().tutorial.runs < 3 && view.z < FIRST_PAD_Z + 2 ? padIdAt(FIRST_PAD_Z) : null,
        flash,
        glow: 1.15 + (run ? Math.min(0.5, (run.combo.level - 1) * 0.07) : 0),
        dead: state === "dying" || state === "over",
        hideBall,
        ballDrop,
        squash,
        rollZ: state === "title" ? titleRoll : void 0,
        ballFlash,
        picked: run ? run.picked : null,
        smashed: run ? run.smashed : null,
        shield: run && run.power.shield && state === "run",
        ghosts: ghostViews,
        finishZ: run ? run.finishZ : 0
      });
      let deathMark = null;
      if (run && run.death && (state === "dying" || state === "over")) {
        const d = run.death;
        let wx = center(d.z) + d.u, wz = d.z;
        if (d.cause === "block") {
          const o = slice(run.level.obstacles, d.z - 3, d.z + 3).find((ob) => ob.id === d.id);
          if (o) {
            wx = center(o.z) + obstacleU(o, d.time);
            wz = o.z;
          }
        }
        deathMark = camera.project(wx, 0.5, wz);
      }
      const ballScreen = camera.project(ballX, ballY, view.z);
      const race = raceInfo(view, ghostViews);
      overlay.draw({
        run: state === "title" ? null : run,
        view,
        time,
        best: save().best.score,
        safeTop: deps.safeArea().top,
        safeBottom: deps.safeArea().bottom,
        safeRight: deps.safeArea().right || 0,
        ballScreen,
        tutorial: tutorialHint(view),
        deathMark,
        calm: reduced(),
        lowFx: renderer.quality === "low",
        hideHud: state !== "run" && state !== "paused",
        power: run && state === "run" ? run.power : null,
        race,
        ghostLabels: ghostViews.map((g) => ({
          text: g.label,
          color: g.css,
          at: camera.project(g.x, g.y + 0.7, g.z)
        })).filter((g) => g.at)
      }, real);
      screens.update(real);
    }
    function ghostPositions(view) {
      if (!run || state === "title") return [];
      const out = [];
      if (rival && !rival.out && state !== "over") {
        const r = rival.run, c = GHOST_COLORS.rival;
        if (r.z > camera.z + 4) out.push({
          x: center(r.z) + r.u,
          y: 0.36 + r.y,
          z: r.z,
          color: c,
          label: t("rival.name"),
          id: "rival",
          css: "#ffb35c"
        });
      }
      for (const g of ghosts) {
        const p = ghostAt(g.ghost, run.time / g.factor);
        const ahead = view.z > p.z;
        if (state === "run" && ahead && !g.ahead && run.time > 1.5) {
          overlay.popup(t("pop.overtake", {
            n: g.label
          }), "#ffffff", 1.15);
          if (g.id === "pb") run.passedGhost = true;
          sfx.medal(g.id === "hard" || g.id === "pb" ? 3 : 2);
          haptic(20);
        }
        g.ahead = ahead;
        if (p.ended && ahead) continue;
        const c = g.color;
        out.push({
          x: center(p.z) + p.u,
          y: 0.36 + p.y,
          z: p.z,
          color: c,
          label: g.label,
          id: g.id,
          css: `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})`
        });
      }
      return out;
    }
    function raceInfo(view) {
      if (!run || state === "title") return null;
      const pb = ghosts.find((g) => g.id === "pb");
      let gap = null;
      if (pb) {
        const gt = ghostTimeAt(pb.ghost, view.z);
        if (gt !== null) gap = run.time - gt;
      }
      if (mode === "daily") {
        const place = 1 + ghosts.filter((g) => g.id !== "pb" && !g.ahead).length;
        return {
          daily: true,
          time: run.time,
          progress: Math.min(1, run.z / run.finishZ),
          gap,
          place,
          of: 1 + ghosts.filter((g) => g.id !== "pb").length
        };
      }
      if (rival) return {
        gap,
        rival: {
          dist: rival.out ? null : rival.run.z - view.z,
          chasing: rival.chasing,
          catches: rival.catches
        }
      };
      return gap !== null ? {
        gap
      } : null;
    }
    function padIdAt(z) {
      const p = run && slice(run.level.pads, z - 0.5, z + 0.5)[0];
      return p ? p.id : null;
    }
    function pauseMenu() {
      if (state !== "run") return;
      state = "paused";
      sfx.edge(false);
      input.setEnabled(false);
      screens.setPauseButton(false);
      screens.pause();
      music.setMode("menu");
      store.save(0);
    }
    function resume() {
      if (state !== "paused") return;
      state = "run";
      screens.hide();
      screens.setPauseButton(true);
      input.clear();
      input.setEnabled(true);
      music.setMode("run");
      last = performance.now();
    }
    function togglePause() {
      if (state === "run") pauseMenu();
      else if (state === "paused" && screens.current === "pause") resume();
    }
    function sdkPause() {
      if (sdkPaused) return;
      sdkPaused = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      audio.setPaused(true);
      music.stop();
      sfx.edge(false);
      input.setEnabled(false);
      if (state === "run") pauseMenu();
      store.flush();
    }
    function sdkResume() {
      if (!sdkPaused) return;
      sdkPaused = false;
      audio.setPaused(false);
      music.start();
      if (state === "title" || state === "over") input.setEnabled(false);
      last = performance.now();
      if (!raf) raf = requestAnimationFrame(frame);
    }
    return {
      get state() {
        return state;
      },
      get run() {
        return run;
      },
      get sdkPaused() {
        return sdkPaused;
      },
      get autopilot() {
        return autopilot;
      },
      applySkin,
      showTitle() {
        applySkin();
        newRun("endless");
        state = "title";
        screens.title();
        screens.setPauseButton(false);
        music.setMode("menu");
      },
      begin() {
        last = performance.now();
        if (!raf && !sdkPaused) raf = requestAnimationFrame(frame);
      },
      // a tap/click/key anywhere
      press() {
        if (state === "title" && screens.current === "title") start();
      },
      restartKey() {
        if (state === "over" || state === "finished") again();
        else if (state === "title" && screens.current === "title") start();
      },
      again,
      resume,
      togglePause,
      pauseMenu,
      get mode() {
        return mode;
      },
      startMode(m) {
        continueUsed = false;
        newRun(m);
        start();
      },
      dailyInfo() {
        return ensureDaily();
      },
      restart() {
        again();
      },
      async toMenu() {
        if (adBusy) return;
        if (state === "over" || state === "finished") await maybeInterstitial();
        mode = "endless";
        this.showTitle();
      },
      acceptContinue,
      declineContinue: () => {
        if (state === "continue" && !adBusy) showGameOver();
      },
      doubleCoins,
      doubleStreak,
      get adsAvailable() {
        return adsAvailable();
      },
      get canDouble() {
        return adsAvailable() && !doubled && !!lastResult && !!lastResult.rewards && lastResult.rewards.coins > 0;
      },
      backToOver() {
        screens.backToOver();
      },
      sdkPause,
      sdkResume,
      advance,
      setAutopilot(v) {
        autopilot = !!v;
        bot = autopilot && run ? createBot("perfect", run.seed) : null;
        return autopilot;
      },
      get frames() {
        return frames;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/ROLL_RUN/src/main.js
  async function boot() {
    const app = document.getElementById("app");
    const world2 = document.getElementById("world");
    const fx2 = document.getElementById("fx");
    const platform = await createPlatform();
    // TODO SDK: Spiel bereit (1/2): firstFrameReady – erstes Bild mit Ladebildschirm ist sichtbar
    platform.firstFrameReady();
    const store = createSaveStore(platform);
    const loadingSave = store.load();
    const fontsReady = document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load("40px 'Lilita One'"), document.fonts.load("20px 'Fredoka'")]), new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();
    await loadingSave;
    const settings = store.data.settings;
    const streak = checkStreak(store.data);
    ensureMissions(store.data, levelOf(store.data.profile.xp));
    store.save(0);
    let toast = null;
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
    const probe = document.getElementById("safe");
    const safeArea = () => {
      const cs = getComputedStyle(probe);
      return { top: parseFloat(cs.paddingTop) || 0, bottom: parseFloat(cs.paddingBottom) || 0, right: parseFloat(cs.paddingRight) || 0 };
    };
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
    let game = null;
    const screens = createScreens(app, {
      onPauseButton: () => game.togglePause(),
      onResume: () => game.resume(),
      onRestart: () => game.restart(),
      onAgain: () => game.again(),
      onBackToOver: () => game.backToOver(),
      onClick: () => {
        audio.unlock();
        sfx.click();
      },
      getSettings: () => ({ ...store.data.settings }),
      onSetting: (key, value) => {
        store.data.settings[key] = value;
        if (key === "music" || key === "sfx") audio.setVolumes(store.data.settings.music, store.data.settings.sfx);
        if (key === "quality") renderer.setQuality(value === "auto" ? "high" : value);
        if (key === "lang") setLanguage(resolveLanguage(value, platformLang));
        if (key === "debug") toggleDebug(value);
        store.save();
      },
      canVibrate: () => typeof navigator !== "undefined" && typeof navigator.vibrate === "function",
      debugAvailable: () => !platform.isPlayables,
      isTouch,
      onMenu: () => game.toMenu(),
      onDaily: () => game.startMode("daily"),
      onContinue: () => game.acceptContinue(),
      onDecline: () => game.declineContinue(),
      canDouble: () => game.canDouble,
      onDouble: () => game.doubleCoins(),
      onRecord: () => game.startMode("record"),
      onEndless: () => game.startMode("endless"),
      boardsData: () => {
        const d = game.dailyInfo();
        return { save: store.data, day: d.day, opp: d.opp };
      },
      titleInfo: () => {
        const s = store.data, u = unlocks(s);
        let msg = null;
        if (toast === null && streak && u.missions) {
          toast = t("streak.toast", { d: streak.day, n: streak.coins });
          msg = toast;
        }
        ensureMissions(s, levelOf(s.profile.xp));
        return { save: s, level: levelOf(s.profile.xp), unlocks: u, toast: msg, today: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), hasRecord: !!s.record.ghost };
      },
      wardrobeData: () => ({ save: store.data, level: levelOf(store.data.profile.xp) }),
      missionsData: () => {
        const s = store.data;
        const day = s.streak.count ? (s.streak.count - 1) % 7 + 1 : 0;
        const canDouble = game.adsAvailable && day > 0 && s.streak.last && s.streak.doubled !== s.streak.last && s.streak.last === dayKey();
        const amount = day ? STREAK_REWARDS[day - 1] : 0;
        return { save: s, showAchievements: unlocks(s).achievements, streakDouble: canDouble ? { amount, run: () => game.doubleStreak(amount) } : null };
      },
      markSeen: (key) => {
        if (!store.data.seen[key]) {
          store.data.seen[key] = true;
          store.save();
        }
      },
      onBuy: (id) => {
        const ok = buy(store.data, id, levelOf(store.data.profile.xp));
        if (ok) {
          sfx.record();
          game.applySkin();
          store.save(0);
        }
        return ok;
      },
      onEquip: (id) => {
        if (equip(store.data, id)) {
          game.applySkin();
          store.save();
        }
      },
      onCoinTick: () => sfx.coinTick(),
      onLevelUp: () => sfx.levelUp()
    });
    let renderer;
    try {
      renderer = createRenderer(world2);
    } catch (e) {
      screens.message(t("nogl"));
      // TODO SDK: Spiel bereit (2/2): gameReady – erst wenn das Menü bedienbar ist
      platform.gameReady();
      return;
    }
    if (settings.quality !== "auto") renderer.setQuality(settings.quality);
    const overlay = createOverlay(fx2);
    const camera = createCamera();
    const particles = createParticles();
    const unitPx = () => 0.09 * Math.min(app.clientWidth, app.clientHeight * 0.75);
    const input = createInput(app, {
      unitPx,
      settings: () => store.data.settings,
      onPause: () => game && game.togglePause(),
      onRestart: () => game && game.restartKey(),
      onPress: (e) => {
        audio.unlock();
        if (game && (e.type === "pointerdown" || e.key === " ")) game.press();
      }
    });
    const params = new URLSearchParams(location.search);
    game = createGame({
      platform,
      store,
      audio,
      music,
      sfx,
      renderer,
      overlay,
      input,
      screens,
      camera,
      particles,
      safeArea,
      isTouch,
      prefersReducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
      debug: { autopilot: !platform.isPlayables && params.get("autopilot") === "1" }
    });
    const resize = () => {
      renderer.resize();
      overlay.resize(renderer.quality === "low" ? 1.5 : 2);
    };
    new ResizeObserver(resize).observe(app);
    window.addEventListener("resize", resize);
    resize();
    // TODO SDK: Pause: YouTube pausiert – Spielschleife, Musik und Zeichnen anhalten
    platform.onPause(() => game.sdkPause());
    // TODO SDK: Weiter: YouTube setzt fort – Spiel wieder starten
    platform.onResume(() => game.sdkResume());
    game.showTitle();
    game.begin();
    // TODO SDK: Spiel bereit (2/2): gameReady – erst wenn das Menü bedienbar ist
    platform.gameReady();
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
      window.__rollrun = { game, platform, store, renderer, audio, advance: (n = 1, dt = 1 / 60) => {
        for (let i = 0; i < n; i++) game.advance(dt);
      } };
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
