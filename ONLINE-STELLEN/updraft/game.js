// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/platform/youtube.js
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

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/platform/platform.js
  async function createPlatform(search = typeof location !== "undefined" ? location.search : "") {
    // TODO SDK: Hier wird entschieden: echtes YouTube-SDK (ytgame) oder Spiel ohne YouTube.
    const yt = typeof ytgame !== "undefined" ? ytgame : null;
    if (yt && yt.IN_PLAYABLES_ENV && !/[?&]sdk=mock\b/.test(search)) return createYouTubePlatform(yt);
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
      }
    };
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/systems/cosmetics.js
  var RARITIES = [
    "common",
    "rare",
    "epic",
    "legendary"
  ];
  var RARITY_COLOR = {
    common: "#c9d3e0",
    rare: "#4fb3ff",
    epic: "#b16cff",
    legendary: "#ffc93c"
  };
  var PRICE = {
    common: 120,
    rare: 300,
    epic: 700
  };
  var CATEGORIES = [
    "color",
    "hat",
    "trail",
    "jump",
    "pose"
  ];
  var DEFAULTS = {
    color: "color.classic",
    hat: "hat.none",
    trail: "trail.rainbow",
    jump: "jump.dust",
    pose: "pose.cheer"
  };
  var OUTLINE_COLOR = "#2a1240";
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
  function item(id, rarity, extra = {}, unlock) {
    return {
      id,
      cat: id.split(".")[0],
      rarity,
      ...extra,
      unlock: unlock || {
        type: "coins",
        cost: PRICE[rarity]
      }
    };
  }
  var color = (name, rarity, skin, unlock) => item("color." + name, rarity, {
    skin
  }, unlock);
  var nation = (code2, pattern, flag, body = flag[0]) => item("color." + code2, "rare", {
    skin: {
      body,
      belly: null,
      cheek: "#ff8fa3",
      tuft: flag[flag.length - 1],
      pattern,
      flag
    },
    nation: true
  });
  var ITEMS = [
    // colours
    color("classic", "common", {
      body: "#ffb020",
      belly: "#ffe7a3",
      cheek: "#ff6f91",
      tuft: "#3de0d0"
    }, DEFAULT),
    color("mint", "common", {
      body: "#3de0b0",
      belly: "#c9fff0",
      cheek: "#ff8fb1",
      tuft: "#ffd84d"
    }),
    color("cherry", "common", {
      body: "#ff4d6d",
      belly: "#ffd0d9",
      cheek: "#ffb3c1",
      tuft: "#7dff8a"
    }),
    color("ocean", "common", {
      body: "#3fa9ff",
      belly: "#d3ecff",
      cheek: "#ff8fb1",
      tuft: "#ffe066"
    }),
    color("lime", "common", {
      body: "#9be22d",
      belly: "#ecffc9",
      cheek: "#ff8fb1",
      tuft: "#ff6fb8"
    }),
    color("grape", "common", {
      body: "#a970ff",
      belly: "#eadcff",
      cheek: "#ff8fd0",
      tuft: "#5ef0e4"
    }, level(3)),
    color("midnight", "rare", {
      body: "#2f3a8f",
      belly: "#8fa2ff",
      cheek: "#ff6f91",
      tuft: "#ffd84d"
    }),
    color("bubblegum", "rare", {
      body: "#ff8fd0",
      belly: "#fff0fa",
      cheek: "#ff4fa3",
      tuft: "#5ef0e4"
    }),
    color("lava", "rare", {
      body: "#ff6a00",
      belly: "#ffd27a",
      cheek: "#ff2e2e",
      tuft: "#2a1240"
    }, level(8)),
    color("panda", "epic", {
      body: "#f4f4f4",
      belly: "#ffffff",
      cheek: "#ffb3c1",
      tuft: "#2a1240",
      pattern: "panda"
    }),
    color("galaxy", "epic", {
      body: "#4b2bb5",
      belly: "#8f6bff",
      cheek: "#ff6fd8",
      tuft: "#ffd84d",
      pattern: "stars"
    }, BOX),
    color("gold", "legendary", {
      body: "#ffc93c",
      belly: "#fff3b0",
      cheek: "#ff9f43",
      tuft: "#ffffff",
      pattern: "shine"
    }, achievement("floor_100")),
    color("rainbow", "legendary", {
      body: "#ff4f6d",
      belly: null,
      cheek: "#ffb3c1",
      tuft: "#ffffff",
      pattern: "rainbow"
    }, BOX),
    color("robot", "legendary", {
      body: "#b8c4d6",
      belly: "#e8eef6",
      cheek: "#7ff4ff",
      tuft: "#ff3d5a",
      pattern: "shine"
    }, achievement("bot_pro")),
    // nations (flag colours, earned like any other skin)
    nation("de", "h", [
      "#1b1b1b",
      "#dd0000",
      "#ffce00"
    ]),
    nation("jp", "disc", [
      "#ffffff",
      "#bc002d"
    ]),
    nation("br", "brazil", [
      "#009c3b",
      "#ffdf00",
      "#002776"
    ]),
    nation("us", "usa", [
      "#b22234",
      "#ffffff",
      "#3c3b6e"
    ]),
    nation("fr", "v", [
      "#0055a4",
      "#ffffff",
      "#ef4135"
    ]),
    nation("it", "v", [
      "#009246",
      "#ffffff",
      "#ce2b37"
    ]),
    nation("es", "h3", [
      "#aa151b",
      "#f1bf00",
      "#aa151b"
    ]),
    nation("tr", "crescent", [
      "#e30a17",
      "#ffffff"
    ]),
    nation("gb", "cross", [
      "#012169",
      "#ffffff",
      "#c8102e"
    ]),
    nation("pl", "h", [
      "#ffffff",
      "#dc143c"
    ]),
    // hats & accessories
    item("hat.none", "common", {}, DEFAULT),
    item("hat.cap", "common"),
    item("hat.party", "common"),
    item("hat.flower", "common"),
    item("hat.beanie", "common"),
    item("hat.headphones", "rare"),
    item("hat.shades", "rare"),
    item("hat.wizard", "rare", {}, level(5)),
    item("hat.tophat", "epic"),
    item("hat.horns", "epic"),
    item("hat.propeller", "epic", {}, BOX),
    item("hat.crown", "legendary", {}, achievement("combo_40")),
    item("hat.halo", "legendary", {}, achievement("streak_7")),
    // trails (visible during a combo)
    item("trail.rainbow", "common", {}, DEFAULT),
    item("trail.fire", "rare"),
    item("trail.ice", "rare"),
    item("trail.neon", "epic", {}, level(10)),
    item("trail.stars", "epic", {}, BOX),
    item("trail.gold", "legendary", {}, achievement("score_20000")),
    // jump effects
    item("jump.dust", "common", {}, DEFAULT),
    item("jump.stars", "common"),
    item("jump.hearts", "rare"),
    item("jump.sparks", "rare"),
    item("jump.ring", "epic"),
    item("jump.confetti", "epic", {}, level(15)),
    // victory poses
    item("pose.cheer", "common", {}, DEFAULT),
    item("pose.wave", "common"),
    item("pose.dance", "rare"),
    item("pose.flex", "rare", {}, level(12)),
    item("pose.spin", "epic"),
    item("pose.flip", "legendary", {}, achievement("combo_25"))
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
    for (const cat of CATEGORIES) {
      const id = c.equipped[cat];
      if (!itemById.has(id) || itemById.get(id).cat !== cat || !c.owned.includes(id)) c.equipped[cat] = DEFAULTS[cat];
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
    c.equipped[it.cat] = id;
    return true;
  }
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
  function lookOf(c) {
    const colorItem = itemById.get(c.equipped.color) || itemById.get(DEFAULTS.color);
    return {
      ...colorItem.skin,
      dark: OUTLINE_COLOR,
      hat: c.equipped.hat,
      pose: c.equipped.pose,
      trail: c.equipped.trail,
      jump: c.equipped.jump
    };
  }
  function lookWith(c, id) {
    const it = itemById.get(id);
    if (!it) return lookOf(c);
    return lookOf({
      equipped: {
        ...c.equipped,
        [it.cat]: id
      }
    });
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/systems/save.js
  var SAVE_VERSION = 4;
  function defaultSave() {
    const save = {
      v: SAVE_VERSION,
      settings: {
        music: 0.7,
        sfx: 0.9,
        haptics: true,
        shake: true,
        control: "twin",
        autoJump: false,
        lang: "auto",
        mode: "classic",
        botLevel: "medium"
      },
      stats: {
        runs: 0,
        floors: 0,
        playTime: 0,
        jumps: 0,
        wallBounces: 0,
        bestCombo: 0,
        coins: 0,
        fevers: 0,
        missions: 0,
        bestWorld: 0,
        botWins: 0,
        dailyRuns: 0,
        dailyDays: 0,
        lastDailyDate: ""
      },
      records: {
        classic: {
          floor: 0,
          score: 0,
          combo: 0,
          ghost: "",
          runs: []
        },
        daily: {
          date: "",
          floor: 0,
          score: 0,
          combo: 0,
          ghost: "",
          runs: []
        },
        bot: {
          floor: 0,
          score: 0,
          combo: 0,
          wins: {
            easy: 0,
            medium: 0,
            pro: 0
          },
          losses: {
            easy: 0,
            medium: 0,
            pro: 0
          }
        }
      },
      tutorial: {
        done: false,
        runs: 0
      },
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
      medals: {
        classic: 0,
        daily: 0,
        bot: 0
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
  var MIGRATIONS = {
    // v1 → v2: personal leaderboard. The previous best becomes its first entry.
    1: (data) => {
      const c = data.records && data.records.classic;
      if (c && !Array.isArray(c.runs)) {
        const floor = Number.isFinite(c.floor) ? c.floor : 0;
        c.runs = floor > 0 ? [
          {
            floor,
            score: Number.isFinite(c.score) ? c.score : 0,
            combo: Number.isFinite(c.combo) ? c.combo : 0,
            time: 0,
            date: 0
          }
        ] : [];
      }
      return data;
    },
    // v2 → v3: coins, XP, cosmetics, missions, streak … – all start empty (defaults).
    // The medal for an existing record is granted so returning players keep it.
    2: (data) => {
      const floor = data.records && data.records.classic && Number(data.records.classic.floor) || 0;
      data.medals = {
        classic: [
          25,
          50,
          100,
          200
        ].filter((f) => floor >= f).length
      };
      return data;
    },
    // v3 → v4: game modes (daily tower, vs bot) – new records start empty (defaults).
    3: (data) => data
  };
  var isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  function mergeDefaults(def, data) {
    if (!isObject(data)) return structuredCloneSafe(def);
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
  function structuredCloneSafe(v) {
    return JSON.parse(JSON.stringify(v));
  }
  function migrate(raw) {
    let data = isObject(raw) ? raw : {};
    let v = Number.isInteger(data.v) ? data.v : 0;
    if (v === 0) {
      const num = (x) => Number.isFinite(Number(x)) ? Math.max(0, Math.floor(Number(x))) : 0;
      data = {
        records: {
          classic: {
            floor: num(data.floor),
            score: num(data.score)
          }
        }
      };
      v = 1;
    }
    while (v < SAVE_VERSION && MIGRATIONS[v]) {
      data = MIGRATIONS[v](data);
      v++;
    }
    const out = mergeDefaults(defaultSave(), data);
    out.v = Math.max(SAVE_VERSION, v);
    ensureCosmetics(out.cosmetics);
    return out;
  }
  function createSaveStore(platform) {
    let data = defaultSave();
    let canSave = false;
    let dirty = false;
    let timer = 0;
    async function flush() {
      clearTimeout(timer);
      if (!canSave || !dirty) return;
      dirty = false;
      try {
        // TODO SDK: Speichern: Spielstand in die YouTube-Cloud (saveData), erst nach loadData
        await platform.saveData(JSON.stringify(data));
      } catch (e) {
        dirty = true;
        platform.logWarning("save failed", e);
      }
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
          try {
            // TODO SDK: Laden: Spielstand aus der YouTube-Cloud (loadData)
            raw = await platform.loadData();
          } catch (e) {
            platform.logWarning("load failed", e);
            await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
            continue;
          }
          try {
            data = migrate(raw ? JSON.parse(raw) : null);
          } catch (e) {
            platform.logError("save data unreadable", e);
            data = defaultSave();
          }
          canSave = true;
          return data;
        }
        canSave = false;
        return data;
      },
      save(delay = 500) {
        if (!canSave) return;
        dirty = true;
        clearTimeout(timer);
        timer = setTimeout(flush, delay);
      },
      flush() {
        dirty = dirty || canSave;
        return flush();
      },
      reset() {
        data = defaultSave();
        dirty = true;
        return flush();
      }
    };
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/systems/haptics.js
  function createHaptics(isEnabled) {
    const can = typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
    const pulse = (pattern) => {
      if (!can || !isEnabled()) return;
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

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/audio/engine.js
  function createAudioEngine() {
    const AC = window.AudioContext || window.webkitAudioContext;
    const state = {
      platformEnabled: true,
      paused: false,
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
    const audible = () => state.platformEnabled && !state.paused;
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
      setVolumes(music, sfx) {
        state.music = music;
        state.sfx = sfx;
        apply();
      }
    };
  }
  var midiToFreq = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/audio/synth.js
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

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/audio/music.js
  var SONGS = [
    {
      bpm: 128,
      wave: "square",
      arpWave: "square",
      chords: [
        [
          60,
          64,
          67
        ],
        [
          59,
          62,
          67
        ],
        [
          57,
          60,
          64
        ],
        [
          57,
          60,
          65
        ]
      ],
      bass: [
        36,
        43,
        45,
        41
      ],
      kick: [
        0,
        4,
        8,
        12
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
          81,
          2
        ],
        [
          12,
          79,
          4
        ],
        [
          16,
          74,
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
          3
        ],
        [
          24,
          81,
          2
        ],
        [
          26,
          79,
          2
        ],
        [
          28,
          74,
          4
        ],
        [
          32,
          76,
          2
        ],
        [
          34,
          81,
          2
        ],
        [
          36,
          84,
          3
        ],
        [
          40,
          86,
          2
        ],
        [
          42,
          84,
          2
        ],
        [
          44,
          81,
          4
        ],
        [
          48,
          77,
          2
        ],
        [
          50,
          81,
          2
        ],
        [
          52,
          84,
          2
        ],
        [
          54,
          86,
          2
        ],
        [
          56,
          88,
          4
        ],
        [
          60,
          86,
          2
        ],
        [
          62,
          84,
          2
        ]
      ]
    },
    {
      bpm: 124,
      wave: "sawtooth",
      arpWave: "triangle",
      chords: [
        [
          57,
          60,
          64
        ],
        [
          57,
          60,
          65
        ],
        [
          55,
          60,
          64
        ],
        [
          55,
          59,
          62
        ]
      ],
      bass: [
        45,
        41,
        48,
        43
      ],
      kick: [
        0,
        4,
        8,
        12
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
          81,
          4
        ],
        [
          12,
          79,
          2
        ],
        [
          14,
          76,
          2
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
          74,
          2
        ],
        [
          22,
          72,
          4
        ],
        [
          28,
          74,
          2
        ],
        [
          30,
          76,
          2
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
          84,
          4
        ],
        [
          44,
          83,
          2
        ],
        [
          46,
          81,
          2
        ],
        [
          48,
          79,
          4
        ],
        [
          52,
          81,
          2
        ],
        [
          54,
          79,
          2
        ],
        [
          56,
          76,
          8
        ]
      ]
    },
    {
      bpm: 132,
      wave: "square",
      arpWave: "sawtooth",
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
          61,
          64,
          69
        ]
      ],
      bass: [
        38,
        34,
        36,
        33
      ],
      kick: [
        0,
        4,
        8,
        10,
        12
      ],
      lead: [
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
          4,
          77,
          2
        ],
        [
          6,
          74,
          1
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
          77,
          2
        ],
        [
          14,
          76,
          2
        ],
        [
          16,
          74,
          1
        ],
        [
          18,
          74,
          1
        ],
        [
          20,
          77,
          2
        ],
        [
          22,
          74,
          1
        ],
        [
          24,
          70,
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
          1
        ],
        [
          34,
          72,
          1
        ],
        [
          36,
          76,
          2
        ],
        [
          38,
          72,
          1
        ],
        [
          40,
          79,
          2
        ],
        [
          42,
          77,
          2
        ],
        [
          44,
          76,
          2
        ],
        [
          46,
          72,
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
          4
        ],
        [
          56,
          81,
          6
        ],
        [
          62,
          79,
          2
        ]
      ]
    },
    {
      bpm: 120,
      wave: "triangle",
      arpWave: "sine",
      chords: [
        [
          61,
          66,
          69
        ],
        [
          62,
          66,
          69
        ],
        [
          61,
          64,
          69
        ],
        [
          59,
          64,
          68
        ]
      ],
      bass: [
        42,
        38,
        45,
        40
      ],
      kick: [
        0,
        6,
        8,
        12
      ],
      lead: [
        [
          0,
          85,
          4
        ],
        [
          4,
          81,
          2
        ],
        [
          6,
          78,
          2
        ],
        [
          8,
          81,
          4
        ],
        [
          12,
          76,
          4
        ],
        [
          16,
          78,
          4
        ],
        [
          20,
          81,
          2
        ],
        [
          22,
          86,
          2
        ],
        [
          24,
          85,
          8
        ],
        [
          32,
          81,
          4
        ],
        [
          36,
          76,
          2
        ],
        [
          38,
          81,
          2
        ],
        [
          40,
          85,
          4
        ],
        [
          44,
          88,
          4
        ],
        [
          48,
          83,
          4
        ],
        [
          52,
          80,
          2
        ],
        [
          54,
          76,
          2
        ],
        [
          56,
          80,
          8
        ]
      ]
    },
    {
      bpm: 126,
      wave: "sine",
      arpWave: "triangle",
      chords: [
        [
          62,
          67,
          70
        ],
        [
          63,
          67,
          70
        ],
        [
          62,
          65,
          70
        ],
        [
          60,
          65,
          69
        ]
      ],
      bass: [
        43,
        39,
        46,
        41
      ],
      kick: [
        0,
        4,
        8,
        12
      ],
      lead: [
        [
          0,
          79,
          2
        ],
        [
          2,
          82,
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
          82,
          2
        ],
        [
          12,
          81,
          4
        ],
        [
          16,
          79,
          2
        ],
        [
          18,
          82,
          2
        ],
        [
          20,
          87,
          4
        ],
        [
          24,
          86,
          4
        ],
        [
          28,
          82,
          4
        ],
        [
          32,
          82,
          2
        ],
        [
          34,
          84,
          2
        ],
        [
          36,
          86,
          4
        ],
        [
          40,
          89,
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
          4
        ],
        [
          52,
          81,
          4
        ],
        [
          56,
          77,
          4
        ],
        [
          60,
          79,
          4
        ]
      ]
    }
  ];
  for (const song of SONGS) {
    song.leadAt = new Map(song.lead.map(([s, m, l]) => [
      s,
      [
        m,
        l
      ]
    ]));
    song.kickSet = new Set(song.kick);
  }
  var BASS_PATTERN = [
    0,
    0,
    12,
    0,
    0,
    12,
    7,
    12
  ];
  var CYCLE_TRANSPOSE = [
    0,
    2,
    4,
    -2,
    1
  ];
  var LAYERS = {
    menu: {
      drums: false,
      snare: false,
      hat16: false,
      bass: true,
      pad: true,
      lead: true,
      arp: false,
      cutoff: 1800
    },
    1: {
      drums: true,
      snare: false,
      hat16: false,
      bass: true,
      pad: true,
      lead: false,
      arp: false,
      cutoff: 5200
    },
    2: {
      drums: true,
      snare: true,
      hat16: false,
      bass: true,
      pad: true,
      lead: true,
      arp: false,
      cutoff: 7500
    },
    3: {
      drums: true,
      snare: true,
      hat16: true,
      bass: true,
      pad: true,
      lead: true,
      arp: false,
      cutoff: 9500
    },
    fever: {
      drums: true,
      snare: true,
      hat16: true,
      bass: true,
      pad: true,
      lead: true,
      arp: true,
      cutoff: 18e3
    },
    over: {
      drums: false,
      snare: false,
      hat16: false,
      bass: true,
      pad: true,
      lead: false,
      arp: false,
      cutoff: 700
    }
  };
  var songCount = SONGS.length;
  function createMusic(a) {
    let timer = 0;
    let step2 = 0;
    let nextTime = 0;
    let songIndex = 0;
    let pendingSong = 0;
    let transpose = 0;
    let pendingTranspose = 0;
    let layers = LAYERS.menu;
    let pendingLayers = LAYERS.menu;
    let preset = "menu";
    let fever = false;
    const song = () => SONGS[songIndex];
    const stepTime = () => 60 / song().bpm / 4;
    function playStep(s, t2) {
      const sg = song();
      const n = a.nodes;
      const out = n.musicFilter;
      const bar2 = Math.floor(s / 16);
      const st = s % 16;
      const tr = transpose;
      const spb = stepTime();
      if (layers.drums) {
        if (sg.kickSet.has(st)) kick(a, out, t2, 0.95);
        if (st % 4 === 2) hat(a, out, t2, 0.9, st === 14);
        else if (layers.hat16 && st % 2 === 1) hat(a, out, t2, 0.45);
      }
      if (layers.snare && (st === 4 || st === 12)) snare(a, out, t2, 0.75);
      if (layers.bass && st % 2 === 0) {
        bass(a, out, t2, sg.bass[bar2] + tr + BASS_PATTERN[st / 2], spb * 1.7, layers.drums ? 1 : 0.6, fever ? 1.4 : 1);
      }
      if (layers.pad && st === 0) pad(a, out, t2, sg.chords[bar2].map((m) => m + tr), spb * 16, layers.drums ? 0.8 : 1);
      if (layers.lead) {
        const note = sg.leadAt.get(s);
        if (note) {
          lead(a, out, n.delaySend, t2, note[0] + tr, spb * note[1], layers.drums ? 1 : 0.7, sg.wave);
          if (layers.hat16) lead(a, out, null, t2, note[0] + tr - 12, spb * note[1], 0.35, "triangle");
        }
      }
      if (layers.arp) {
        const c = sg.chords[bar2];
        const seq = [
          c[0],
          c[1],
          c[2],
          c[0] + 12,
          c[1] + 12,
          c[2] + 12,
          c[0] + 12,
          c[2]
        ];
        pluck(a, out, t2, seq[st % 8] + 12 + tr, 0.9, sg.arpWave);
      }
    }
    function schedule() {
      if (!a.ready) return;
      const now = a.ctx.currentTime;
      if (nextTime < now - 0.25 || nextTime > now + 1) nextTime = now + 0.05;
      while (nextTime < now + 0.13) {
        const s = step2 % 64;
        if (s % 16 === 0) {
          if (pendingSong !== songIndex || pendingTranspose !== transpose) {
            songIndex = pendingSong;
            transpose = pendingTranspose;
            step2 = 0;
          }
          layers = pendingLayers;
        }
        playStep(step2 % 64, nextTime);
        nextTime += stepTime();
        step2++;
      }
    }
    function applyFilter() {
      if (!a.ctx) return;
      const f = a.nodes.musicFilter.frequency;
      f.setTargetAtTime(pendingLayers.cutoff, a.ctx.currentTime, preset === "over" ? 0.25 : 0.4);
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
      // world index → song (cycles through the 5 songs, a bit higher each cycle)
      setWorld(world) {
        pendingSong = world % SONGS.length;
        pendingTranspose = CYCLE_TRANSPOSE[Math.floor(world / SONGS.length) % CYCLE_TRANSPOSE.length];
      },
      setWorldNow(world) {
        this.setWorld(world);
        songIndex = pendingSong;
        transpose = pendingTranspose;
        step2 = 0;
      },
      // preset: 'menu' | 1 | 2 | 3 | 'over'; fever overrides while active
      setLevel(p, isFever = false) {
        if (p === preset && isFever === fever) return;
        preset = p;
        fever = isFever;
        pendingLayers = isFever ? LAYERS.fever : LAYERS[p] || LAYERS[1];
        if (isFever || p === "over") layers = pendingLayers;
        applyFilter();
      },
      refresh() {
        applyFilter();
      }
    };
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/audio/sfx.js
  var PENTA = [
    0,
    2,
    4,
    7,
    9
  ];
  function createSfx(a) {
    const out = () => a.nodes.sfx;
    const now = () => a.ctx.currentTime + 5e-3;
    const ok = () => a.ready;
    let lastLand = 0;
    let lastWall = 0;
    return {
      // pitch follows momentum (450 … 698)
      jump(power) {
        if (!ok()) return;
        const k = Math.max(0, Math.min(1, (power - 450) / 248));
        const t2 = now();
        tone(a, out(), t2, {
          type: "square",
          from: 260 + k * 260,
          to: 520 + k * 620,
          dur: 0.13,
          vol: 0.13
        });
        if (k > 0.6) noiseBurst(a, out(), t2, {
          dur: 0.18,
          vol: 0.08 * k,
          type: "highpass",
          from: 1500,
          to: 5e3
        });
      },
      land(impact = 400, combo = 0) {
        if (!ok()) return;
        const t2 = now();
        if (t2 - lastLand < 0.05) return;
        lastLand = t2;
        const k = Math.min(1, impact / 700);
        tone(a, out(), t2, {
          type: "sine",
          from: 170,
          to: 55,
          dur: 0.12,
          vol: 0.25 + k * 0.25
        });
        noiseBurst(a, out(), t2, {
          dur: 0.06,
          vol: 0.05 + k * 0.08,
          type: "lowpass",
          from: 2500,
          to: 400
        });
        if (combo) pluck(a, out(), t2, 72 + PENTA[combo % 5] + 12 * Math.floor(combo / 5), 0.8, "triangle", 0.2);
      },
      // rising note for every jump in a combo
      comboStep(jumps) {
        if (!ok()) return;
        const t2 = now();
        const idx = Math.min(jumps - 1, 14);
        const m = 76 + PENTA[idx % 5] + 12 * Math.floor(idx / 5);
        pluck(a, out(), t2, m, 1.2, "square", 0.12);
        pluck(a, out(), t2 + 0.06, m + 12, 0.7, "triangle", 0.18);
      },
      shout(level2) {
        if (!ok()) return;
        const t2 = now();
        const root = 64 + level2 * 2;
        for (const [i, s] of [
          0,
          4,
          7,
          12
        ].entries()) pluck(a, out(), t2 + i * 0.045, root + s, 1.3, "sawtooth", 0.32);
        noiseBurst(a, out(), t2, {
          dur: 0.35,
          vol: 0.12,
          type: "bandpass",
          from: 600,
          to: 6e3,
          q: 0.8
        });
      },
      comboEnd(floors) {
        if (!ok()) return;
        const t2 = now();
        const n = floors >= 25 ? 6 : floors >= 15 ? 5 : 4;
        for (let i = 0; i < n; i++) pluck(a, out(), t2 + i * 0.055, 72 + [
          0,
          4,
          7,
          12,
          16,
          19
        ][i], 1.2, "square", 0.22);
        tone(a, out(), t2 + n * 0.055, {
          type: "triangle",
          from: midiToFreq(84),
          dur: 0.5,
          vol: 0.18
        });
      },
      comboBreak() {
        if (!ok()) return;
        tone(a, out(), now(), {
          type: "triangle",
          from: 420,
          to: 180,
          dur: 0.18,
          vol: 0.12
        });
      },
      coin() {
        if (!ok()) return;
        const t2 = now();
        tone(a, out(), t2, {
          type: "triangle",
          from: 1319,
          dur: 0.07,
          vol: 0.2
        });
        tone(a, out(), t2 + 0.06, {
          type: "triangle",
          from: 1760,
          dur: 0.22,
          vol: 0.2
        });
      },
      wall(speed) {
        if (!ok()) return;
        const t2 = now();
        if (t2 - lastWall < 0.08) return;
        lastWall = t2;
        const k = Math.min(1, speed / 310);
        tone(a, out(), t2, {
          type: "sine",
          from: 180 + 120 * k,
          to: 420 + 260 * k,
          dur: 0.16,
          vol: 0.22
        });
        noiseBurst(a, out(), t2, {
          dur: 0.05,
          vol: 0.12,
          type: "highpass",
          from: 3e3
        });
      },
      world() {
        if (!ok()) return;
        const t2 = now();
        noiseBurst(a, out(), t2, {
          dur: 0.9,
          vol: 0.2,
          type: "bandpass",
          from: 300,
          to: 9e3,
          q: 1.2
        });
        for (const [i, s] of [
          0,
          7,
          12,
          16,
          19,
          24
        ].entries()) pluck(a, out(), t2 + 0.3 + i * 0.06, 67 + s, 1.3, "sawtooth", 0.4);
      },
      record() {
        if (!ok()) return;
        const t2 = now();
        const seq = [
          [
            72,
            0
          ],
          [
            76,
            0.11
          ],
          [
            79,
            0.22
          ],
          [
            84,
            0.33
          ]
        ];
        for (const [m, d] of seq) tone(a, out(), t2 + d, {
          type: "square",
          from: midiToFreq(m),
          dur: 0.14,
          vol: 0.16
        });
        for (const m of [
          72,
          76,
          79,
          84
        ]) tone(a, out(), t2 + 0.46, {
          type: "sawtooth",
          from: midiToFreq(m),
          dur: 0.8,
          vol: 0.07,
          attack: 0.02
        });
      },
      fever(on) {
        if (!ok()) return;
        const t2 = now();
        if (on) {
          noiseBurst(a, out(), t2, {
            dur: 0.5,
            vol: 0.16,
            type: "bandpass",
            from: 400,
            to: 8e3
          });
          for (let i = 0; i < 6; i++) pluck(a, out(), t2 + i * 0.04, 84 + PENTA[i % 5] + (i > 4 ? 12 : 0), 1, "square", 0.12);
        } else {
          tone(a, out(), t2, {
            type: "triangle",
            from: 880,
            to: 330,
            dur: 0.3,
            vol: 0.12
          });
        }
      },
      fogTick(final = false) {
        if (!ok()) return;
        tone(a, out(), now(), {
          type: "square",
          from: final ? 330 : 220,
          to: final ? 165 : 220,
          dur: final ? 0.4 : 0.15,
          vol: 0.13
        });
      },
      gameOver() {
        if (!ok()) return;
        const t2 = now();
        [
          67,
          64,
          60,
          55
        ].forEach((m, i) => tone(a, out(), t2 + i * 0.16, {
          type: "triangle",
          from: midiToFreq(m),
          to: midiToFreq(m - 1),
          dur: 0.22,
          vol: 0.2
        }));
      },
      levelUp() {
        if (!ok()) return;
        const t2 = now();
        [
          60,
          64,
          67,
          72,
          76,
          79,
          84
        ].forEach((m, i) => pluck(a, out(), t2 + i * 0.06, m, 1.2, "square", 0.18));
        for (const m of [
          72,
          76,
          79
        ]) tone(a, out(), t2 + 0.45, {
          type: "sawtooth",
          from: midiToFreq(m),
          dur: 0.9,
          vol: 0.06,
          attack: 0.03
        });
        noiseBurst(a, out(), t2, {
          dur: 0.6,
          vol: 0.1,
          type: "bandpass",
          from: 500,
          to: 9e3
        });
      },
      medal() {
        if (!ok()) return;
        const t2 = now();
        for (const [i, m] of [
          79,
          84,
          88
        ].entries()) tone(a, out(), t2 + i * 0.09, {
          type: "triangle",
          from: midiToFreq(m),
          dur: 0.7,
          vol: 0.16
        });
      },
      mission() {
        if (!ok()) return;
        const t2 = now();
        tone(a, out(), t2, {
          type: "square",
          from: midiToFreq(76),
          dur: 0.1,
          vol: 0.12
        });
        tone(a, out(), t2 + 0.09, {
          type: "square",
          from: midiToFreq(83),
          dur: 0.25,
          vol: 0.12
        });
      },
      buy() {
        if (!ok()) return;
        const t2 = now();
        for (let i = 0; i < 4; i++) tone(a, out(), t2 + i * 0.06, {
          type: "triangle",
          from: 1319 + i * 120,
          dur: 0.12,
          vol: 0.14
        });
      },
      boxShake() {
        if (!ok()) return;
        tone(a, out(), now(), {
          type: "sine",
          from: 140,
          to: 90,
          dur: 0.12,
          vol: 0.25
        });
      },
      boxOpen(rarity = 0) {
        if (!ok()) return;
        const t2 = now();
        noiseBurst(a, out(), t2, {
          dur: 0.5,
          vol: 0.18,
          type: "bandpass",
          from: 400,
          to: 1e4
        });
        const top = [
          72,
          74,
          76,
          79
        ][rarity] || 72;
        [
          0,
          4,
          7,
          12
        ].forEach((s, i) => pluck(a, out(), t2 + 0.1 + i * 0.07, top + s, 1.3, "sawtooth", 0.4));
      },
      click() {
        if (!ok()) return;
        tone(a, out(), now(), {
          type: "sine",
          from: 900,
          to: 1200,
          dur: 0.05,
          vol: 0.12
        });
      },
      count() {
        if (!ok()) return;
        tone(a, out(), now(), {
          type: "square",
          from: 1400,
          dur: 0.025,
          vol: 0.05
        });
      }
    };
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/core/constants.js
  var WIDTH = 560;
  var GAP = 72;
  var GRAVITY = 1050;
  var MAX_SPEED = 310;
  var STEP = 1 / 120;
  var COYOTE = 0.09;
  var JUMP_BUFFER = 0.14;
  var WALL = 14;
  var WALL_KEEP = 0.9;
  var BOUNCE_LOCK = 0.13;
  var GROUND_ACCEL = 1450;
  var AIR_ACCEL = 820;
  var GROUND_FRICTION = 3.2;
  var AIR_FRICTION = 0.35;
  var FOOT_LAND = 11;
  var FOOT_LEAVE = 12;
  var COMBO_TIME = 3;
  var FEVER_AT = 15;
  var FOG_START_FLOOR = 5;
  var FOG_WARNING = 3;
  var FOG_MAX_LAG = 440;
  var FOG_BASE_SPEED = 38;
  var FOG_SPEED_PER_FLOOR = 0.65;
  var FOG_EXTRA_SPEED_MAX = 52;
  var REVIVE_HOLD = 3;
  var WORLD_SIZE = 25;
  var COIN_HEIGHT = 38;
  var COIN_REACH = 30;
  var CLASSIC_SEED = "updraft-classic-1";
  var jumpPower = (vx) => 450 + Math.min(MAX_SPEED, Math.abs(vx)) * 0.8;
  var worldOf = (floor) => Math.floor(Math.max(0, floor) / WORLD_SIZE);

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/render/color.js
  function hexToRgb(hex) {
    const h2 = hex.replace("#", "");
    const n = parseInt(h2.length === 3 ? h2.split("").map((c) => c + c).join("") : h2, 16);
    return [
      n >> 16 & 255,
      n >> 8 & 255,
      n & 255
    ];
  }
  function rgbToHex([r, g, b]) {
    return "#" + [
      r,
      g,
      b
    ].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
  }
  function mix(a, b, t2) {
    const x = hexToRgb(a), y = hexToRgb(b);
    return rgbToHex([
      x[0] + (y[0] - x[0]) * t2,
      x[1] + (y[1] - x[1]) * t2,
      x[2] + (y[2] - x[2]) * t2
    ]);
  }
  function rgba(hex, alpha) {
    const [r, g, b] = hexToRgb(hex);
    return `rgba(${r},${g},${b},${alpha})`;
  }
  function rgbToHsl([r, g, b]) {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h2 = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      h2 = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h2 /= 6;
    }
    return [
      h2,
      s,
      l
    ];
  }
  function hslToRgb([h2, s, l]) {
    if (s === 0) return [
      l * 255,
      l * 255,
      l * 255
    ];
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const f = (t2) => {
      if (t2 < 0) t2 += 1;
      if (t2 > 1) t2 -= 1;
      if (t2 < 1 / 6) return p + (q - p) * 6 * t2;
      if (t2 < 1 / 2) return q;
      if (t2 < 2 / 3) return p + (q - p) * (2 / 3 - t2) * 6;
      return p;
    };
    return [
      f(h2 + 1 / 3) * 255,
      f(h2) * 255,
      f(h2 - 1 / 3) * 255
    ];
  }
  function hueShift(hex, degrees) {
    const [h2, s, l] = rgbToHsl(hexToRgb(hex));
    return rgbToHex(hslToRgb([
      (h2 + degrees / 360 + 1) % 1,
      s,
      l
    ]));
  }
  function mapColors(obj, fn) {
    if (typeof obj === "string") return obj.startsWith("#") ? fn(obj) : obj;
    if (Array.isArray(obj)) return obj.map((v) => mapColors(v, fn));
    if (obj && typeof obj === "object") {
      const out = {};
      for (const k of Object.keys(obj)) out[k] = mapColors(obj[k], fn);
      return out;
    }
    return obj;
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/render/biomes.js
  var BIOMES = [
    {
      id: "candy",
      nameKey: "world.candy",
      sky: [
        "#ff8fd0",
        "#7ee8fa"
      ],
      far: [
        "#ffffff",
        "#ffe3f4"
      ],
      mid: [
        "#ff4fa3",
        "#2fd4c6",
        "#ffd84d",
        "#ffffff"
      ],
      near: [
        "#ff4fa3",
        "#2fd4c6",
        "#ffd84d",
        "#a78bfa",
        "#ffffff"
      ],
      plat: {
        body: "#ff5fae",
        top: "#ffffff",
        dark: "#8a1d5c",
        accent: "#2fd4c6",
        glow: "#fff2fb"
      },
      wall: {
        a: "#ff9bd2",
        b: "#ffffff",
        line: "#8a1d5c"
      },
      fog: {
        top: "#d27cff",
        bottom: "#4b1580",
        line: "#ffd6ff"
      }
    },
    {
      id: "neon",
      nameKey: "world.neon",
      sky: [
        "#0d0221",
        "#4a0f74"
      ],
      far: [
        "#1c0b3d",
        "#2a0f55",
        "#00f0ff",
        "#ff2ea6",
        "#ffe14d"
      ],
      mid: [
        "#00f0ff",
        "#ff2ea6",
        "#ffe14d",
        "#8b5cf6"
      ],
      near: [
        "#00f0ff",
        "#ff2ea6",
        "#ffffff"
      ],
      plat: {
        body: "#1a0c3a",
        top: "#00f0ff",
        dark: "#05010f",
        accent: "#ff2ea6",
        glow: "#7ff8ff"
      },
      wall: {
        a: "#1d0b40",
        b: "#ff2ea6",
        line: "#00f0ff"
      },
      fog: {
        top: "#ff2ea6",
        bottom: "#24003d",
        line: "#ff8fd6"
      }
    },
    {
      id: "lava",
      nameKey: "world.lava",
      sky: [
        "#2a0303",
        "#ff5a1f"
      ],
      far: [
        "#3d0a04",
        "#5c1206",
        "#ff7a1a"
      ],
      mid: [
        "#ff7a1a",
        "#ffcf3f",
        "#4a0f05"
      ],
      near: [
        "#ffcf3f",
        "#ff7a1a",
        "#ff3d00"
      ],
      plat: {
        body: "#4d1608",
        top: "#ffcf4a",
        dark: "#1a0402",
        accent: "#ff7a1a",
        glow: "#ffe39a"
      },
      wall: {
        a: "#3a0e05",
        b: "#ff7a1a",
        line: "#1a0402"
      },
      fog: {
        top: "#4a4040",
        bottom: "#0b0808",
        line: "#ff9a3c"
      }
    },
    {
      id: "ice",
      nameKey: "world.ice",
      sky: [
        "#0b3a8f",
        "#bfeaff"
      ],
      far: [
        "#a9d8ff",
        "#e6f7ff",
        "#7ee8c8"
      ],
      mid: [
        "#e8fbff",
        "#9fdcff",
        "#ffffff"
      ],
      near: [
        "#ffffff",
        "#dff6ff"
      ],
      plat: {
        body: "#79cfff",
        top: "#ffffff",
        dark: "#0d3f7a",
        accent: "#c7f0ff",
        glow: "#ffffff"
      },
      wall: {
        a: "#a5dbff",
        b: "#ffffff",
        line: "#0d3f7a"
      },
      fog: {
        top: "#ffffff",
        bottom: "#8cc9ff",
        line: "#ffffff"
      }
    },
    {
      id: "space",
      nameKey: "world.space",
      sky: [
        "#05010f",
        "#2b0b5e"
      ],
      far: [
        "#ffffff",
        "#ffe08a",
        "#9b5cff",
        "#ff6fd8"
      ],
      mid: [
        "#ffcc4d",
        "#9b5cff",
        "#ff6fd8",
        "#5ad1ff"
      ],
      near: [
        "#ffffff",
        "#ffe08a"
      ],
      plat: {
        body: "#4b1f96",
        top: "#ffd84a",
        dark: "#160733",
        accent: "#ff6fd8",
        glow: "#fff1a8"
      },
      wall: {
        a: "#1d0b45",
        b: "#ffd84a",
        line: "#0b0322"
      },
      fog: {
        top: "#9b5cff",
        bottom: "#14042e",
        line: "#e3c8ff"
      }
    }
  ];
  var cache = /* @__PURE__ */ new Map();
  function worldPalette(world) {
    const w = Math.max(0, world | 0);
    if (cache.has(w)) return cache.get(w);
    const base = BIOMES[w % BIOMES.length];
    const cycle = Math.floor(w / BIOMES.length);
    const shift = cycle * 47;
    const pal = cycle ? mapColors(base, (c) => hueShift(c, shift)) : base;
    const out = {
      ...pal,
      id: base.id,
      nameKey: base.nameKey,
      world: w,
      cycle
    };
    cache.set(w, out);
    return out;
  }
  var romanCycle = (cycle) => [
    "",
    " II",
    " III",
    " IV",
    " V",
    " VI",
    " VII",
    " VIII",
    " IX",
    " X"
  ][cycle] ?? " " + (cycle + 1);

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/core/rng.js
  function hashString(str) {
    let h2 = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h2 ^= str.charCodeAt(i);
      h2 = Math.imul(h2, 16777619);
    }
    return h2 >>> 0;
  }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function next() {
      a = a + 1831565813 >>> 0;
      let t2 = a;
      t2 = Math.imul(t2 ^ t2 >>> 15, t2 | 1);
      t2 ^= t2 + Math.imul(t2 ^ t2 >>> 7, t2 | 61);
      return ((t2 ^ t2 >>> 14) >>> 0) / 4294967296;
    };
  }
  function createRng(seed) {
    const next = mulberry32(typeof seed === "string" ? hashString(seed) : seed);
    return {
      next,
      range: (min, max) => min + (max - min) * next(),
      int: (min, max) => Math.floor(min + (max - min + 1) * next()),
      pick: (list) => list[Math.floor(next() * list.length)],
      chance: (p) => next() < p
    };
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/render/background.js
  var LAYER_SPEEDS = [
    0.08,
    0.24,
    0.5
  ];
  var TAU = Math.PI * 2;
  function wrap(h2, y, size, fn) {
    fn(y);
    if (y - size < 0) fn(y + h2);
    if (y + size > h2) fn(y - h2);
  }
  function edgeNoise(rng, h2) {
    const waves = [
      1,
      2,
      3,
      5,
      8
    ].map((k) => ({
      k,
      a: rng.range(0.3, 1) / k,
      p: rng.range(0, TAU)
    }));
    return (y) => waves.reduce((s, w) => s + Math.sin(y / h2 * TAU * w.k + w.p) * w.a, 0);
  }
  function sideWalls(g, w, h2, rng, fill, edge, depth) {
    for (const side of [
      0,
      1
    ]) {
      const n = edgeNoise(rng, h2);
      g.beginPath();
      const x0 = side ? w : 0;
      g.moveTo(x0, 0);
      for (let y = 0; y <= h2; y += 6) {
        const d = depth + n(y) * depth * 0.6;
        g.lineTo(side ? w - d : d, y);
      }
      g.lineTo(x0, h2);
      g.closePath();
      g.fillStyle = fill;
      g.fill();
      g.strokeStyle = edge;
      g.lineWidth = 2;
      g.stroke();
    }
  }
  var PAINTERS = {
    candy(g, w, h2, rng, pal, layer) {
      if (layer === 0) {
        const n = Math.round(w * h2 / 55e3) + 4;
        for (let i = 0; i < n; i++) {
          const x = rng.range(0, w), y = rng.range(0, h2), r = rng.range(28, 64);
          wrap(h2, y, r * 2, (yy) => {
            g.fillStyle = rgba(pal.far[i % 2], 0.42);
            for (let k = 0; k < 5; k++) {
              g.beginPath();
              g.arc(x + (k - 2) * r * 0.55, yy + Math.sin(k * 1.7) * r * 0.25, r * (0.55 + k % 2 * 0.25), 0, TAU);
              g.fill();
            }
          });
        }
      } else if (layer === 1) {
        const n = Math.round(w * h2 / 42e3) + 3;
        for (let i = 0; i < n; i++) {
          const x = rng.range(0, w), y = rng.range(0, h2), r = rng.range(11, 24);
          const a = pal.mid[i % 3], b = pal.mid[3];
          const lolly = rng.chance(0.6);
          wrap(h2, y, r * 4, (yy) => {
            g.globalAlpha = 0.75;
            if (lolly) {
              g.strokeStyle = "#ffffff";
              g.lineCap = "round";
              g.lineWidth = r * 0.28;
              g.beginPath();
              g.moveTo(x, yy);
              g.lineTo(x, yy + r * 2.6);
              g.stroke();
              g.fillStyle = a;
              g.beginPath();
              g.arc(x, yy, r, 0, TAU);
              g.fill();
              g.strokeStyle = b;
              g.lineWidth = r * 0.22;
              g.beginPath();
              for (let t2 = 0; t2 < 4.2 * Math.PI; t2 += 0.3) {
                const rr = t2 / (4.2 * Math.PI) * r * 0.82;
                g.lineTo(x + Math.cos(t2) * rr, yy + Math.sin(t2) * rr);
              }
              g.stroke();
            } else {
              g.fillStyle = a;
              g.beginPath();
              g.ellipse(x, yy, r * 1.1, r * 0.7, 0, 0, TAU);
              g.fill();
              for (const s of [
                -1,
                1
              ]) {
                g.beginPath();
                g.moveTo(x + s * r, yy);
                g.lineTo(x + s * r * 1.8, yy - r * 0.6);
                g.lineTo(x + s * r * 1.8, yy + r * 0.6);
                g.fill();
              }
              g.fillStyle = rgba("#ffffff", 0.6);
              g.beginPath();
              g.ellipse(x - r * 0.3, yy - r * 0.25, r * 0.35, r * 0.18, -0.4, 0, TAU);
              g.fill();
            }
            g.globalAlpha = 1;
          });
        }
      } else {
        const n = Math.round(w * h2 / 9e3);
        for (let i = 0; i < n; i++) {
          const x = rng.range(0, w), y = rng.range(0, h2);
          const rot = rng.range(0, Math.PI);
          const c = pal.near[i % pal.near.length];
          if (i % 7 === 0) {
            g.strokeStyle = rgba("#ffffff", 0.5);
            g.lineWidth = 1.5;
            g.beginPath();
            g.arc(x, y, rng.range(4, 9), 0, TAU);
            g.stroke();
            continue;
          }
          g.save();
          g.translate(x, y);
          g.rotate(rot);
          g.fillStyle = rgba(c, 0.85);
          g.beginPath();
          g.roundRect(-1.5, -4.5, 3, 9, 1.5);
          g.fill();
          g.restore();
        }
      }
    },
    neon(g, w, h2, rng, pal, layer) {
      if (layer === 0) {
        const rows = Math.max(8, Math.round(h2 / 14));
        const rowH = h2 / rows;
        let x = rng.range(-20, 10);
        while (x < w) {
          const bw = rng.range(26, 62);
          g.fillStyle = rgba(pal.far[rng.int(0, 1)], 0.92);
          g.fillRect(x, 0, bw, h2);
          const cols = Math.max(1, Math.floor((bw - 6) / 9));
          const lit = rng.range(0.12, 0.35);
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              if (!rng.chance(lit)) continue;
              g.fillStyle = rgba(pal.far[rng.int(2, 4)], rng.range(0.45, 0.9));
              g.fillRect(x + 4 + c * 9, r * rowH + 3, 5, rowH * 0.45);
            }
          }
          x += bw + rng.range(10, 46);
        }
      } else if (layer === 1) {
        const n = Math.round(w * h2 / 5e4) + 3;
        g.lineJoin = "round";
        for (let i = 0; i < n; i++) {
          const x = rng.range(10, w - 10), y = rng.range(0, h2), s = rng.range(14, 30);
          const c = pal.mid[i % pal.mid.length];
          const kind = rng.int(0, 3);
          wrap(h2, y, s * 2, (yy) => {
            const path = () => {
              g.beginPath();
              if (kind === 0) g.roundRect(x - s, yy - s * 0.6, s * 2, s * 1.2, s * 0.3);
              else if (kind === 1) g.arc(x, yy, s * 0.8, 0, TAU);
              else if (kind === 2) {
                g.moveTo(x, yy - s);
                g.lineTo(x + s, yy + s * 0.7);
                g.lineTo(x - s, yy + s * 0.7);
                g.closePath();
              } else {
                g.moveTo(x - s, yy);
                for (let k = 1; k <= 4; k++) g.lineTo(x - s + k * s / 2, yy + (k % 2 ? -s * 0.5 : s * 0.5));
              }
            };
            path();
            g.strokeStyle = rgba(c, 0.22);
            g.lineWidth = 9;
            g.stroke();
            path();
            g.strokeStyle = c;
            g.lineWidth = 2.5;
            g.stroke();
          });
        }
      } else {
        const n = Math.round(w * h2 / 7e3);
        for (let i = 0; i < n; i++) {
          const x = rng.range(0, w), y = rng.range(0, h2);
          g.fillStyle = rgba(pal.near[i % 3], rng.range(0.3, 0.8));
          g.beginPath();
          g.arc(x, y, rng.range(0.8, 2.2), 0, TAU);
          g.fill();
        }
        for (let i = 0; i < 4; i++) {
          const x = rng.range(0, w), y = rng.range(0, h2);
          wrap(h2, y, 80, (yy) => {
            g.strokeStyle = rgba(pal.near[i % 2], 0.25);
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(x, yy);
            g.lineTo(x + 60, yy - 70);
            g.stroke();
          });
        }
      }
    },
    lava(g, w, h2, rng, pal, layer) {
      if (layer === 0) {
        sideWalls(g, w, h2, rng, pal.far[0], rgba(pal.far[2], 0.55), Math.min(70, w * 0.12));
        const n = Math.round(w * h2 / 6e4) + 2;
        for (let i = 0; i < n; i++) {
          const x = rng.range(w * 0.2, w * 0.8), y = rng.range(0, h2), r = rng.range(14, 34);
          wrap(h2, y, r, (yy) => {
            g.fillStyle = rgba(pal.far[1], 0.7);
            g.beginPath();
            for (let k = 0; k < 7; k++) {
              const a = k / 7 * TAU, rr = r * (0.7 + k * 37 % 10 / 25);
              g.lineTo(x + Math.cos(a) * rr, yy + Math.sin(a) * rr);
            }
            g.closePath();
            g.fill();
          });
        }
      } else if (layer === 1) {
        const falls = rng.int(2, 3);
        for (let i = 0; i < falls; i++) {
          const x = rng.range(w * 0.08, w * 0.92), bw = rng.range(10, 22);
          const n = edgeNoise(rng, h2);
          const grad = g.createLinearGradient(x - bw, 0, x + bw, 0);
          grad.addColorStop(0, rgba(pal.mid[0], 0));
          grad.addColorStop(0.5, rgba(pal.mid[1], 0.6));
          grad.addColorStop(1, rgba(pal.mid[0], 0));
          g.fillStyle = grad;
          g.beginPath();
          for (let y = 0; y <= h2; y += 8) g.lineTo(x - bw + n(y) * 5, y);
          for (let y = h2; y >= 0; y -= 8) g.lineTo(x + bw + n(y + 40) * 5, y);
          g.closePath();
          g.fill();
        }
        const rocks = Math.round(w * h2 / 7e4) + 2;
        for (let i = 0; i < rocks; i++) {
          const x = rng.range(0, w), y = rng.range(0, h2), r = rng.range(8, 18);
          wrap(h2, y, r, (yy) => {
            g.fillStyle = pal.mid[2];
            g.strokeStyle = rgba(pal.mid[0], 0.8);
            g.lineWidth = 2;
            g.beginPath();
            for (let k = 0; k < 6; k++) {
              const a = k / 6 * TAU + i, rr = r * (0.75 + k % 3 * 0.15);
              g.lineTo(x + Math.cos(a) * rr, yy + Math.sin(a) * rr);
            }
            g.closePath();
            g.fill();
            g.stroke();
          });
        }
      } else {
        const n = Math.round(w * h2 / 8e3);
        for (let i = 0; i < n; i++) {
          const x = rng.range(0, w), y = rng.range(0, h2), r = rng.range(0.8, 2.4);
          g.fillStyle = rgba(pal.near[i % 3], 0.25);
          g.beginPath();
          g.arc(x, y, r * 3, 0, TAU);
          g.fill();
          g.fillStyle = pal.near[i % 3];
          g.beginPath();
          g.arc(x, y, r, 0, TAU);
          g.fill();
        }
      }
    },
    ice(g, w, h2, rng, pal, layer) {
      if (layer === 0) {
        for (let i = 0; i < 3; i++) {
          const y0 = rng.range(0, h2), amp = rng.range(10, 30), k = rng.int(1, 3), p = rng.range(0, TAU);
          const lw = rng.range(18, 34);
          wrap(h2, y0, 60, (yy) => {
            g.strokeStyle = rgba(pal.far[2], 0.22);
            g.lineWidth = lw;
            g.lineCap = "round";
            g.beginPath();
            for (let x = -20; x <= w + 20; x += 12) g.lineTo(x, yy + Math.sin(x / w * TAU * k + p) * amp);
            g.stroke();
          });
        }
        sideWalls(g, w, h2, rng, rgba(pal.far[0], 0.85), rgba(pal.far[1], 0.9), Math.min(60, w * 0.1));
      } else if (layer === 1) {
        const n = Math.round(w * h2 / 38e3) + 3;
        for (let i = 0; i < n; i++) {
          const x = rng.range(0, w), y = rng.range(0, h2), s = rng.range(8, 20), rot = rng.range(-0.4, 0.4);
          wrap(h2, y, s * 2.2, (yy) => {
            g.save();
            g.translate(x, yy);
            g.rotate(rot);
            g.fillStyle = rgba(pal.mid[1], 0.55);
            g.beginPath();
            g.moveTo(0, -s * 2);
            g.lineTo(s * 0.7, 0);
            g.lineTo(0, s * 2);
            g.lineTo(-s * 0.7, 0);
            g.closePath();
            g.fill();
            g.fillStyle = rgba(pal.mid[2], 0.6);
            g.beginPath();
            g.moveTo(0, -s * 2);
            g.lineTo(s * 0.25, 0);
            g.lineTo(0, s * 1.6);
            g.closePath();
            g.fill();
            g.restore();
          });
        }
      } else {
        const n = Math.round(w * h2 / 6500);
        for (let i = 0; i < n; i++) {
          const x = rng.range(0, w), y = rng.range(0, h2);
          if (i % 9 === 0) {
            const s = rng.range(3, 6);
            g.strokeStyle = rgba("#ffffff", 0.8);
            g.lineWidth = 1.2;
            g.beginPath();
            for (let k = 0; k < 3; k++) {
              const a = k / 3 * Math.PI;
              g.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s);
              g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
            }
            g.stroke();
          } else {
            g.fillStyle = rgba(pal.near[i % 2], rng.range(0.4, 0.9));
            g.beginPath();
            g.arc(x, y, rng.range(0.8, 2.2), 0, TAU);
            g.fill();
          }
        }
      }
    },
    space(g, w, h2, rng, pal, layer) {
      if (layer === 0) {
        for (let i = 0; i < 2; i++) {
          const x = rng.range(0, w), y = rng.range(0, h2), r = rng.range(w * 0.3, w * 0.6);
          wrap(h2, y, r, (yy) => {
            const grad = g.createRadialGradient(x, yy, 0, x, yy, r);
            grad.addColorStop(0, rgba(pal.far[2 + i], 0.28));
            grad.addColorStop(1, rgba(pal.far[2 + i], 0));
            g.fillStyle = grad;
            g.fillRect(x - r, yy - r, r * 2, r * 2);
          });
        }
        const n = Math.round(w * h2 / 1300);
        for (let i = 0; i < n; i++) {
          g.fillStyle = rgba(pal.far[i % 5 === 0 ? 1 : 0], rng.range(0.3, 1));
          const s = rng.range(0.6, 1.7);
          g.fillRect(rng.range(0, w), rng.range(0, h2), s, s);
        }
      } else if (layer === 1) {
        const n = rng.int(1, 2) + Math.round(w / 700);
        for (let i = 0; i < n; i++) {
          const x = rng.range(w * 0.1, w * 0.9), y = rng.range(0, h2), r = rng.range(16, 38);
          const c = pal.mid[i % pal.mid.length];
          wrap(h2, y, r * 2.2, (yy) => {
            const grad = g.createRadialGradient(x - r * 0.4, yy - r * 0.4, r * 0.1, x, yy, r);
            grad.addColorStop(0, "#ffffff");
            grad.addColorStop(0.25, c);
            grad.addColorStop(1, rgba("#000000", 0.6));
            g.fillStyle = grad;
            g.beginPath();
            g.arc(x, yy, r, 0, TAU);
            g.fill();
            if (i % 2 === 0) {
              g.strokeStyle = rgba(pal.mid[(i + 1) % pal.mid.length], 0.7);
              g.lineWidth = 3;
              g.beginPath();
              g.ellipse(x, yy, r * 1.8, r * 0.45, -0.35, 0, TAU);
              g.stroke();
            }
          });
        }
      } else {
        const n = Math.round(w * h2 / 2e4) + 4;
        for (let i = 0; i < n; i++) {
          const x = rng.range(0, w), y = rng.range(0, h2), s = rng.range(2, 5);
          g.fillStyle = rgba(pal.near[i % 2], 0.85);
          g.beginPath();
          g.moveTo(x, y - s);
          g.quadraticCurveTo(x, y, x + s, y);
          g.quadraticCurveTo(x, y, x, y + s);
          g.quadraticCurveTo(x, y, x - s, y);
          g.quadraticCurveTo(x, y, x, y - s);
          g.fill();
        }
      }
    }
  };
  function createBackground() {
    const cache2 = /* @__PURE__ */ new Map();
    let W = 0, H2 = 0, dpr = 1;
    function buildLayer(pal, L) {
      const c = document.createElement("canvas");
      c.width = Math.ceil(W * dpr);
      c.height = Math.ceil(H2 * dpr);
      const g = c.getContext("2d");
      g.scale(dpr, dpr);
      PAINTERS[pal.id](g, W, H2, createRng(`${pal.id}:${L}:${pal.world}`), pal, L);
      return c;
    }
    function tilesFor(pal) {
      let t2 = cache2.get(pal.world);
      if (!t2) {
        if (cache2.size >= 3) cache2.delete(cache2.keys().next().value);
        t2 = [];
        cache2.set(pal.world, t2);
      }
      return t2;
    }
    return {
      setSize(w, h2, d) {
        const nd = Math.min(d, 1.5);
        if (w === W && h2 === H2 && nd === dpr) return;
        W = w;
        H2 = h2;
        dpr = nd;
        cache2.clear();
      },
      prepare(pal) {
        const t2 = tilesFor(pal);
        while (t2.length < LAYER_SPEEDS.length) t2.push(buildLayer(pal, t2.length));
        return t2;
      },
      // Paints one layer of the next world in advance, so that a world change never stutters.
      ahead(pal) {
        const t2 = tilesFor(pal);
        if (t2.length < LAYER_SPEEDS.length) t2.push(buildLayer(pal, t2.length));
      },
      draw(ctx, pal, camPx, alpha, layerCount, devicePx) {
        if (alpha <= 0) return;
        const tiles = this.prepare(pal);
        ctx.globalAlpha = alpha;
        for (let L = 0; L < layerCount; L++) {
          let off = (camPx * LAYER_SPEEDS[L] % H2 + H2) % H2;
          off = Math.round(off * devicePx) / devicePx;
          ctx.drawImage(tiles[L], 0, off - H2, W, H2);
          ctx.drawImage(tiles[L], 0, off, W, H2);
        }
        ctx.globalAlpha = 1;
      }
    };
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/render/particles.js
  var TAU2 = Math.PI * 2;
  function createParticles(max = 360) {
    const pool = Array.from({
      length: max
    }, () => ({
      alive: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      max: 1,
      size: 2,
      color: "#fff",
      type: 0,
      rot: 0,
      vr: 0,
      g: 0,
      drag: 0
    }));
    let cursor = 0;
    let density = 1;
    function spawn(x, y, vx, vy, life, size, color2, type = 0, g = 0, drag = 0) {
      let p = null;
      for (let n = 0; n < max; n++) {
        const c = pool[(cursor + n) % max];
        if (!c.alive) {
          p = c;
          cursor = (cursor + n + 1) % max;
          break;
        }
      }
      if (!p) {
        p = pool[cursor];
        cursor = (cursor + 1) % max;
      }
      p.alive = true;
      p.x = x;
      p.y = y;
      p.vx = vx;
      p.vy = vy;
      p.life = p.max = life;
      p.size = size;
      p.color = color2;
      p.type = type;
      p.g = g;
      p.drag = drag;
      p.rot = Math.random() * TAU2;
      p.vr = (Math.random() - 0.5) * 14;
      return p;
    }
    const count = (n) => Math.max(1, Math.round(n * density));
    const rand = (a, b) => a + Math.random() * (b - a);
    return {
      setDensity(d) {
        density = d;
      },
      clear() {
        for (const p of pool) p.alive = false;
      },
      update(dt) {
        for (const p of pool) {
          if (!p.alive) continue;
          p.life -= dt;
          if (p.life <= 0) {
            p.alive = false;
            continue;
          }
          p.vy -= p.g * dt;
          if (p.drag) {
            const f = Math.exp(-p.drag * dt);
            p.vx *= f;
            p.vy *= f;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vr * dt;
        }
      },
      draw(ctx, toX, toY, k) {
        for (const p of pool) {
          if (!p.alive) continue;
          const a = p.life / p.max;
          const x = toX(p.x), y = toY(p.y);
          ctx.globalAlpha = Math.min(1, a * 1.6);
          ctx.fillStyle = p.color;
          if (p.type === 0) {
            ctx.beginPath();
            ctx.arc(x, y, p.size * k * (0.4 + 0.6 * a), 0, TAU2);
            ctx.fill();
          } else if (p.type === 1) {
            const w = p.size * k * 1.6 * Math.abs(Math.cos(p.rot)) + 0.5;
            const h2 = p.size * k * 0.9;
            ctx.fillRect(x - w / 2, y - h2 / 2, w, h2);
          } else if (p.type === 2) {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = p.size * k;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x - p.vx * 0.045 * k, y + p.vy * 0.045 * k);
            ctx.stroke();
          } else if (p.type === 4) {
            const s = p.size * k * (0.6 + 0.4 * a);
            ctx.beginPath();
            ctx.moveTo(x, y + s * 0.9);
            ctx.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.7, y - s * 1.3, x, y - s * 0.45);
            ctx.bezierCurveTo(x + s * 0.7, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9);
            ctx.fill();
          } else if (p.type === 5) {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 2.5 * k * a + 0.5;
            ctx.beginPath();
            ctx.ellipse(x, y, p.size * k * (1 + (1 - a) * 4), p.size * k * (0.35 + (1 - a) * 1.2), 0, 0, TAU2);
            ctx.stroke();
          } else {
            const s = p.size * k * (0.5 + 0.5 * Math.sin(p.rot * 2) ** 2);
            ctx.fillRect(x - s, y - s * 0.18, s * 2, s * 0.36);
            ctx.fillRect(x - s * 0.18, y - s, s * 0.36, s * 2);
          }
        }
        ctx.globalAlpha = 1;
      },
      dust(x, y, power, color2) {
        const n = count(5 + power * 7);
        for (let i = 0; i < n; i++) {
          const dir = i % 2 ? 1 : -1;
          spawn(x + rand(-8, 8), y + 2, dir * rand(30, 110) * (0.5 + power), rand(10, 60), rand(0.3, 0.55), rand(2.5, 5), color2, 0, 120, 4);
        }
      },
      sparks(x, y, side, color2) {
        const n = count(9);
        for (let i = 0; i < n; i++) {
          spawn(x - side * 4, y + rand(8, 30), -side * rand(80, 260), rand(-60, 200), rand(0.2, 0.45), rand(1.2, 2.2), i % 3 ? color2 : "#ffffff", 2, 500, 3);
        }
      },
      burst(x, y, colors, n, speed = 260, type = 0) {
        n = count(n);
        for (let i = 0; i < n; i++) {
          const a = rand(0, TAU2), s = rand(speed * 0.35, speed);
          spawn(x, y, Math.cos(a) * s, Math.sin(a) * s, rand(0.5, 1.1), rand(2, 4.5), colors[i % colors.length], type, type === 1 ? 260 : 120, 2.2);
        }
      },
      confetti(x, y, n = 70) {
        const colors = [
          "#ff4fa3",
          "#2fd4c6",
          "#ffd84d",
          "#8b5cf6",
          "#ffffff",
          "#3ddc84",
          "#ff7a1a"
        ];
        n = count(n);
        for (let i = 0; i < n; i++) {
          spawn(x + rand(-140, 140), y + rand(0, 60), rand(-160, 160), rand(120, 420), rand(1.2, 2.2), rand(3, 5.5), colors[i % colors.length], 1, 380, 1.4);
        }
      },
      glitter(x, y, color2, n = 6) {
        n = count(n);
        for (let i = 0; i < n; i++) spawn(x + rand(-12, 12), y + rand(-6, 22), rand(-40, 40), rand(20, 90), rand(0.4, 0.8), rand(3, 5), color2, 3, 60, 2);
      },
      streak(x, y, vx, vy, color2, size = 1.4) {
        spawn(x, y, vx, vy, 0.22, size, color2, 2, 0, 0);
      },
      hearts(x, y, n = 6) {
        n = count(n);
        const colors = [
          "#ff4f8b",
          "#ff8fd0",
          "#ffffff"
        ];
        for (let i = 0; i < n; i++) spawn(x + rand(-14, 14), y + rand(0, 10), rand(-60, 60), rand(60, 150), rand(0.6, 1), rand(3.5, 5.5), colors[i % 3], 4, 80, 2);
      },
      ring(x, y, color2) {
        spawn(x, y, 0, 0, 0.45, 9, color2, 5, 0, 0);
      },
      ember(x, y, color2) {
        spawn(x, y, rand(-20, 20), rand(30, 80), rand(0.6, 1.2), rand(1.5, 3), color2, 0, -20, 1);
      }
    };
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/render/fx.js
  function createFx() {
    const texts = Array.from({
      length: 28
    }, () => ({
      alive: false
    }));
    const fx = {
      trauma: 0,
      flash: 0,
      flashColor: "#ffffff",
      sinceFlash: 9,
      slowTime: 0,
      slowScale: 1,
      shouts: [],
      popups: [],
      banner: null,
      comboEnd: null,
      comboPop: 0,
      texts,
      reduced: false,
      shakeEnabled: true,
      update(dt) {
        fx.trauma = Math.max(0, fx.trauma - dt * 1.6);
        fx.flash = Math.max(0, fx.flash - dt * 2.6);
        fx.sinceFlash += dt;
        fx.comboPop = Math.max(0, fx.comboPop - dt * 4);
        if (fx.slowTime > 0) fx.slowTime = Math.max(0, fx.slowTime - dt);
        for (const t2 of texts) {
          if (!t2.alive) continue;
          t2.age += dt;
          t2.y += t2.vy * dt;
          t2.vy *= Math.exp(-2.5 * dt);
          if (t2.age >= t2.life) t2.alive = false;
        }
        for (const list of [
          fx.shouts,
          fx.popups
        ]) {
          for (let i = list.length - 1; i >= 0; i--) {
            list[i].t += dt;
            if (list[i].t >= list[i].dur) list.splice(i, 1);
          }
        }
        if (fx.banner) {
          fx.banner.t += dt;
          if (fx.banner.t >= fx.banner.dur) fx.banner = null;
        }
        if (fx.comboEnd) {
          fx.comboEnd.t += dt;
          if (fx.comboEnd.t >= fx.comboEnd.dur) fx.comboEnd = null;
        }
      },
      // time scale for hit-stop / slow motion
      get timeScale() {
        return fx.slowTime > 0 ? fx.slowScale : 1;
      },
      shake(amount) {
        if (!fx.shakeEnabled || fx.reduced) return;
        fx.trauma = Math.min(1, fx.trauma + amount);
      },
      shakeOffset(time, maxPx) {
        const s = fx.trauma * fx.trauma * maxPx;
        if (s < 0.05) return [
          0,
          0
        ];
        return [
          Math.sin(time * 71.3) * s + Math.sin(time * 37.1) * s * 0.5,
          Math.cos(time * 63.7) * s + Math.sin(time * 29.3) * s * 0.5
        ];
      },
      // At most two full-screen flashes per second (photosensitivity rule: never more than three).
      doFlash(color2 = "#ffffff", amount = 0.6) {
        if (fx.sinceFlash < 0.5) return;
        fx.sinceFlash = 0;
        fx.flashColor = color2;
        fx.flash = Math.max(fx.flash, fx.reduced ? amount * 0.2 : amount);
      },
      slowMo(seconds, scale) {
        fx.slowTime = fx.reduced ? seconds * 0.5 : seconds;
        fx.slowScale = scale;
      },
      floatText(x, y, text, color2 = "#ffffff", size = 1, life = 0.9) {
        const t2 = texts.find((t3) => !t3.alive) || texts[0];
        Object.assign(t2, {
          alive: true,
          x,
          y,
          text,
          color: color2,
          size,
          life,
          age: 0,
          vy: 70
        });
      },
      shout(text, level2) {
        fx.shouts.length = 0;
        fx.shouts.push({
          text,
          level: level2,
          t: 0,
          dur: 1.25
        });
      },
      popup(text, color2 = "#ffffff", dur = 1.4, y = 0.25, size = 1, extra = {}) {
        fx.popups = fx.popups.filter((p) => p.text !== text);
        fx.popups.push({
          text,
          color: color2,
          t: -(extra.delay || 0),
          dur,
          y,
          size,
          sub: extra.sub || ""
        });
      },
      showBanner(title, sub, colors) {
        fx.banner = {
          title,
          sub,
          colors,
          t: 0,
          dur: 2.2
        };
      },
      showComboEnd(label2, bonus) {
        fx.comboEnd = {
          label: label2,
          bonus,
          t: 0,
          dur: 1.7
        };
      },
      clear() {
        fx.trauma = 0;
        fx.flash = 0;
        fx.slowTime = 0;
        fx.shouts.length = 0;
        fx.popups.length = 0;
        fx.banner = null;
        fx.comboEnd = null;
        for (const t2 of texts) t2.alive = false;
      }
    };
    return fx;
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/render/cosmetics-draw.js
  var TAU3 = Math.PI * 2;
  var BODY = {
    x: 0,
    y: -20,
    rx: 15,
    ry: 16
  };
  var TOP = BODY.y - BODY.ry;
  var H = BODY.ry * 2;
  function bodyPath(ctx) {
    ctx.beginPath();
    ctx.ellipse(BODY.x, BODY.y, BODY.rx, BODY.ry, 0, 0, TAU3);
  }
  function hBands(ctx, colors, weights = colors.map(() => 1)) {
    const total = weights.reduce((a, b) => a + b, 0);
    let y = TOP;
    colors.forEach((c, i) => {
      const h2 = H * weights[i] / total;
      ctx.fillStyle = c;
      ctx.fillRect(-BODY.rx - 1, y, BODY.rx * 2 + 2, h2 + 0.5);
      y += h2;
    });
  }
  function vBands(ctx, colors) {
    const w = BODY.rx * 2 / colors.length;
    colors.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(-BODY.rx + i * w, TOP - 1, w + 0.5, H + 2);
    });
  }
  function star(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rr = i % 2 ? r * 0.45 : r;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
  }
  function drawPattern(ctx, skin, time = 0) {
    const p = skin.pattern;
    if (!p) return false;
    const f = skin.flag || [];
    ctx.save();
    bodyPath(ctx);
    ctx.clip();
    switch (p) {
      case "h":
        hBands(ctx, f);
        break;
      case "h3":
        hBands(ctx, f, [
          1,
          2,
          1
        ]);
        break;
      case "v":
        vBands(ctx, f);
        break;
      case "disc":
        ctx.fillStyle = f[1];
        ctx.beginPath();
        ctx.arc(0, -16, 6.5, 0, TAU3);
        ctx.fill();
        break;
      case "brazil":
        ctx.fillStyle = f[1];
        ctx.beginPath();
        ctx.moveTo(0, -31);
        ctx.lineTo(13, -18);
        ctx.lineTo(0, -5);
        ctx.lineTo(-13, -18);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = f[2];
        ctx.beginPath();
        ctx.arc(0, -18, 6, 0, TAU3);
        ctx.fill();
        break;
      case "usa": {
        const stripes = 7;
        for (let i = 0; i < stripes; i++) {
          ctx.fillStyle = i % 2 ? f[1] : f[0];
          ctx.fillRect(-16, TOP + H / stripes * i, 32, H / stripes + 0.5);
        }
        ctx.fillStyle = f[2];
        ctx.fillRect(-16, TOP, 15, 14);
        ctx.fillStyle = "#ffffff";
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) ctx.fillRect(-12 + c * 4, TOP + 3 + r * 4, 1.4, 1.4);
        break;
      }
      case "crescent":
        ctx.fillStyle = f[1];
        ctx.beginPath();
        ctx.arc(-2.5, -17, 6.5, 0, TAU3);
        ctx.fill();
        ctx.fillStyle = f[0];
        ctx.beginPath();
        ctx.arc(-0.8, -17, 5.3, 0, TAU3);
        ctx.fill();
        ctx.fillStyle = f[1];
        star(ctx, 6, -17, 3);
        break;
      case "cross":
        ctx.fillStyle = f[1];
        ctx.fillRect(-3.5, TOP, 7, H);
        ctx.fillRect(-16, -23, 32, 7);
        ctx.fillStyle = f[2];
        ctx.fillRect(-1.8, TOP, 3.6, H);
        ctx.fillRect(-16, -21.2, 32, 3.6);
        break;
      case "panda":
        ctx.fillStyle = "#2a1240";
        for (const s of [
          -1,
          1
        ]) {
          ctx.beginPath();
          ctx.ellipse(s * 5.8, -24, 5.2, 6.2, s * 0.35, 0, TAU3);
          ctx.fill();
        }
        break;
      case "stars":
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        for (const [x, y, r] of [
          [
            -8,
            -30,
            1.4
          ],
          [
            7,
            -31,
            1
          ],
          [
            -10,
            -12,
            1.1
          ],
          [
            9,
            -10,
            1.5
          ],
          [
            3,
            -6,
            0.9
          ],
          [
            -3,
            -33,
            0.8
          ]
        ]) {
          ctx.beginPath();
          ctx.arc(x, y, r * (0.8 + 0.3 * Math.sin(time * 4 + x)), 0, TAU3);
          ctx.fill();
        }
        ctx.fillStyle = "rgba(255,111,216,0.35)";
        ctx.beginPath();
        ctx.ellipse(4, -14, 9, 5, -0.5, 0, TAU3);
        ctx.fill();
        break;
      case "shine": {
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        const x = time * 18 % 60 - 30;
        ctx.beginPath();
        ctx.moveTo(x - 4, TOP);
        ctx.lineTo(x + 4, TOP);
        ctx.lineTo(x - 6, TOP + H);
        ctx.lineTo(x - 14, TOP + H);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case "rainbow":
        hBands(ctx, [
          "#ff4f6d",
          "#ff9f1c",
          "#ffe14d",
          "#3ddc84",
          "#3fa9ff",
          "#a970ff"
        ]);
        break;
      default:
    }
    ctx.restore();
    return p !== "panda" && p !== "stars" && p !== "shine";
  }
  function drawBehind(ctx, skin, outline) {
    if (skin.pattern !== "panda") return;
    ctx.fillStyle = "#2a1240";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    for (const s of [
      -1,
      1
    ]) {
      ctx.beginPath();
      ctx.arc(s * 10, -33, 4.6, 0, TAU3);
      ctx.fill();
      ctx.stroke();
    }
  }
  var HAT_HIDES_TUFT = /* @__PURE__ */ new Set([
    "hat.cap",
    "hat.party",
    "hat.beanie",
    "hat.wizard",
    "hat.tophat",
    "hat.propeller",
    "hat.crown"
  ]);
  function outlined(ctx, fill, outline, w = 1.8) {
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = w;
    ctx.stroke();
  }
  function drawHat(ctx, id, outline, time = 0) {
    switch (id) {
      case "hat.cap":
        ctx.beginPath();
        ctx.ellipse(0, -32.5, 12.5, 7.5, 0, Math.PI, TAU3);
        ctx.closePath();
        outlined(ctx, "#ff4d4d", outline);
        ctx.beginPath();
        ctx.roundRect(3, -34, 15, 4, 2);
        outlined(ctx, "#d62f3c", outline, 1.5);
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(0, -40, 1.6, 0, TAU3);
        ctx.fill();
        break;
      case "hat.party":
        ctx.beginPath();
        ctx.moveTo(-8, -33);
        ctx.lineTo(8, -33);
        ctx.lineTo(1, -53);
        ctx.closePath();
        outlined(ctx, "#3fa9ff", outline);
        ctx.save();
        ctx.clip();
        ctx.fillStyle = "#ffe14d";
        for (let i = 0; i < 4; i++) ctx.fillRect(-10, -50 + i * 5.5, 20, 2.2);
        ctx.restore();
        ctx.beginPath();
        ctx.arc(1, -53.5, 3, 0, TAU3);
        outlined(ctx, "#ff4fa3", outline, 1.4);
        break;
      case "hat.flower":
        for (let i = 0; i < 5; i++) {
          const a = i / 5 * TAU3 + 0.3;
          ctx.beginPath();
          ctx.ellipse(9 + Math.cos(a) * 3.6, -33 + Math.sin(a) * 3.6, 3, 2, a, 0, TAU3);
          outlined(ctx, "#ff8fd0", outline, 1.1);
        }
        ctx.beginPath();
        ctx.arc(9, -33, 2.3, 0, TAU3);
        outlined(ctx, "#ffd84d", outline, 1.1);
        break;
      case "hat.beanie":
        ctx.beginPath();
        ctx.arc(0, -29, 13.5, Math.PI * 1.02, Math.PI * 1.98);
        ctx.closePath();
        outlined(ctx, "#3ddc84", outline);
        ctx.beginPath();
        ctx.roundRect(-14, -32, 28, 5, 2);
        outlined(ctx, "#27b867", outline, 1.4);
        ctx.beginPath();
        ctx.arc(0, -44, 3.4, 0, TAU3);
        outlined(ctx, "#ffffff", outline, 1.4);
        break;
      case "hat.headphones":
        ctx.strokeStyle = outline;
        ctx.lineWidth = 4.4;
        ctx.beginPath();
        ctx.arc(0, -22, 17, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
        ctx.strokeStyle = "#ff4fa3";
        ctx.lineWidth = 2.2;
        ctx.stroke();
        for (const s of [
          -1,
          1
        ]) {
          ctx.beginPath();
          ctx.roundRect(s * 16 - 3.5, -27, 7, 10, 3);
          outlined(ctx, "#ff4fa3", outline, 1.6);
        }
        break;
      case "hat.shades":
        for (const s of [
          -1,
          1
        ]) {
          ctx.beginPath();
          ctx.roundRect(s * 5.6 - 5, -28, 10, 7, 3);
          outlined(ctx, "#14081f", outline, 1.4);
          ctx.fillStyle = "rgba(255,255,255,0.55)";
          ctx.fillRect(s * 5.6 - 3.5, -27, 3, 1.4);
        }
        ctx.strokeStyle = "#14081f";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-1, -25.5);
        ctx.lineTo(1, -25.5);
        ctx.stroke();
        break;
      case "hat.wizard":
        ctx.beginPath();
        ctx.moveTo(-10, -34);
        ctx.quadraticCurveTo(2, -44, 6, -58);
        ctx.lineTo(10, -34);
        ctx.closePath();
        outlined(ctx, "#6b3df0", outline);
        ctx.beginPath();
        ctx.ellipse(0, -34, 15, 3.6, 0, 0, TAU3);
        outlined(ctx, "#5a2fd6", outline, 1.5);
        ctx.fillStyle = "#ffe14d";
        star(ctx, 1, -44, 2.6);
        star(ctx, 5, -38, 1.6);
        break;
      case "hat.tophat":
        ctx.beginPath();
        ctx.roundRect(-9, -54, 18, 20, 2);
        outlined(ctx, "#1b1030", outline);
        ctx.fillStyle = "#ff4d4d";
        ctx.fillRect(-9, -40, 18, 3.4);
        ctx.beginPath();
        ctx.ellipse(0, -34, 15, 3.4, 0, 0, TAU3);
        outlined(ctx, "#1b1030", outline, 1.5);
        break;
      case "hat.horns":
        for (const s of [
          -1,
          1
        ]) {
          ctx.beginPath();
          ctx.moveTo(s * 5, -34);
          ctx.quadraticCurveTo(s * 12, -38, s * 11, -46);
          ctx.quadraticCurveTo(s * 9, -39, s * 10, -32);
          ctx.closePath();
          outlined(ctx, "#e0263f", outline, 1.4);
        }
        break;
      case "hat.propeller": {
        ctx.beginPath();
        ctx.arc(0, -30, 12, Math.PI * 1.05, Math.PI * 1.95);
        ctx.closePath();
        outlined(ctx, "#ffd84d", outline);
        ctx.fillStyle = "#3fa9ff";
        ctx.fillRect(-1, -46, 2, 6);
        const w = Math.cos(time * 25) * 11;
        ctx.beginPath();
        ctx.ellipse(0, -46, Math.abs(w) + 1, 2.2, 0, 0, TAU3);
        outlined(ctx, "#ff4d4d", outline, 1.2);
        break;
      }
      case "hat.crown":
        ctx.beginPath();
        ctx.moveTo(-10, -33);
        ctx.lineTo(-11, -46);
        ctx.lineTo(-5, -40);
        ctx.lineTo(0, -48);
        ctx.lineTo(5, -40);
        ctx.lineTo(11, -46);
        ctx.lineTo(10, -33);
        ctx.closePath();
        outlined(ctx, "#ffc93c", outline);
        ctx.fillStyle = "#ff4f6d";
        ctx.beginPath();
        ctx.arc(0, -38, 1.8, 0, TAU3);
        ctx.fill();
        ctx.fillStyle = "#3fa9ff";
        for (const s of [
          -1,
          1
        ]) {
          ctx.beginPath();
          ctx.arc(s * 6, -37, 1.4, 0, TAU3);
          ctx.fill();
        }
        break;
      case "hat.halo":
        ctx.strokeStyle = "rgba(255,220,90,0.35)";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(0, -47 + Math.sin(time * 3) * 1, 10, 3, 0, 0, TAU3);
        ctx.stroke();
        ctx.strokeStyle = "#ffd84d";
        ctx.lineWidth = 2.4;
        ctx.stroke();
        break;
      default:
    }
  }
  var PALETTES = {
    "trail.fire": [
      "255,243,160",
      "255,176,0",
      "255,90,31",
      "200,29,29"
    ],
    "trail.ice": [
      "255,255,255",
      "191,239,255",
      "111,211,255",
      "64,160,255"
    ],
    "trail.gold": [
      "255,246,194",
      "255,216,77",
      "240,180,20",
      "214,154,0"
    ]
  };
  function trailColor(style, i, n, time, alpha) {
    const pal = PALETTES[style];
    if (pal) return `rgba(${pal[Math.min(pal.length - 1, Math.floor(i / n * pal.length))]},${alpha})`;
    if (style === "trail.neon") return i % 2 ? `rgba(255,46,166,${alpha})` : `rgba(0,240,255,${alpha})`;
    return `hsla(${(time * 260 + i * 22) % 360},100%,62%,${alpha})`;
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/render/character.js
  var clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  var CHEER_TIME = 1.1;
  var DEFAULT_SKIN = {
    body: "#ffb020",
    belly: "#ffe7a3",
    dark: "#2a1240",
    cheek: "#ff6f91",
    tuft: "#3de0d0",
    hat: "hat.none",
    pose: "pose.cheer"
  };
  function createCharacterAnim() {
    return {
      sy: 1,
      vsy: 0,
      legPhase: 0,
      cheer: 0,
      blink: 0,
      nextBlink: 2,
      lookX: 0,
      lookY: 0,
      tilt: 0,
      air: false,
      fast: false,
      sad: false,
      time: 0
    };
  }
  function animJump(a, power) {
    a.sy = 1.16 + clamp((power - 450) / 248, 0, 1) * 0.16;
    a.vsy = 0;
  }
  function animLand(a, impact) {
    a.sy = 0.9 - clamp(impact / 800, 0, 1) * 0.26;
    a.vsy = 0;
  }
  function updateAnim(a, dt, vx, vy, onGround) {
    a.time += dt;
    const target = onGround ? 1 : 1 + clamp(vy / 1700, -0.1, 0.16);
    a.vsy += (target - a.sy) * 320 * dt;
    a.vsy *= Math.exp(-14 * dt);
    a.sy = clamp(a.sy + a.vsy * dt, 0.55, 1.45);
    if (onGround) a.legPhase += Math.abs(vx) * dt * 0.075;
    const f = 1 - Math.exp(-10 * dt);
    a.lookX += (clamp(vx / 310, -1, 1) - a.lookX) * f;
    a.lookY += (clamp(-vy / 700, -1, 1) - a.lookY) * f;
    a.tilt += ((onGround ? 0 : clamp(vx / 1600, -0.16, 0.16)) - a.tilt) * (1 - Math.exp(-12 * dt));
    a.air = !onGround;
    a.fast = Math.abs(vy) > 520;
    a.cheer = Math.max(0, a.cheer - dt);
    a.nextBlink -= dt;
    if (a.nextBlink <= 0) {
      a.blink = 0.12;
      a.nextBlink = 2 + Math.random() * 3;
    }
    a.blink = Math.max(0, a.blink - dt);
  }
  function limb(ctx, x1, y1, x2, y2, fill, outline, w, x3, y3) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    if (x3 !== void 0) ctx.lineTo(x3, y3);
    ctx.strokeStyle = outline;
    ctx.lineWidth = w + 2.4;
    ctx.stroke();
    ctx.strokeStyle = fill;
    ctx.lineWidth = w;
    ctx.stroke();
  }
  function arms(a, pose, cheer, step2, p, time) {
    if (cheer) {
      switch (pose) {
        case "pose.wave":
          return [
            [
              -17,
              -11 + step2
            ],
            [
              15 + Math.sin(time * 18) * 4,
              -37
            ]
          ];
        case "pose.dance": {
          const up = Math.sin(p * Math.PI * 6) > 0;
          return [
            [
              -15,
              up ? -37 : -10
            ],
            [
              15,
              up ? -10 : -37
            ]
          ];
        }
        case "pose.flex":
          return [
            [
              -18,
              -31,
              -19,
              -22
            ],
            [
              18,
              -31,
              19,
              -22
            ]
          ];
        default:
          return [
            [
              -15,
              -38 - Math.sin(time * 20) * 1.5
            ],
            [
              15,
              -38 - Math.sin(time * 20 + 1) * 1.5
            ]
          ];
      }
    }
    if (a.air) return [
      [
        -20,
        -29 + Math.sin(a.legPhase - 1) * 1.5
      ],
      [
        20,
        -29 + Math.sin(a.legPhase + 1) * 1.5
      ]
    ];
    return [
      [
        -17,
        -11 - step2 * 2
      ],
      [
        17,
        -11 + step2 * 2
      ]
    ];
  }
  function drawCharacter(ctx, x, y, k, a, skin = DEFAULT_SKIN, opts = {}) {
    const ghost = !!opts.ghost;
    const outline = ghost ? "rgba(255,255,255,0.85)" : skin.dark || DEFAULT_SKIN.dark;
    const body = ghost ? "rgba(255,255,255,0.35)" : skin.body;
    const cheer = a.cheer > 0;
    const pose = skin.pose || "pose.cheer";
    const p = cheer ? 1 - a.cheer / CHEER_TIME : 0;
    const time = a.time || 0;
    const step2 = a.air ? 0 : Math.sin(a.legPhase);
    const sx = 1 + (1 - a.sy) * 0.9;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k * (opts.size || 1), k * (opts.size || 1));
    if (opts.alpha != null) ctx.globalAlpha = opts.alpha;
    let rot = a.tilt;
    if (cheer && pose === "pose.flip") {
      ctx.translate(0, -Math.sin(p * Math.PI) * 22);
      rot += p * Math.PI * 2;
    } else if (cheer && pose === "pose.dance") {
      rot += Math.sin(p * Math.PI * 6) * 0.18;
    }
    ctx.translate(0, -20);
    ctx.rotate(rot);
    ctx.translate(0, 20);
    if (cheer && pose === "pose.spin") ctx.scale(Math.cos(p * Math.PI * 4) || 0.05, 1);
    if (cheer && pose === "pose.flex") ctx.scale(1 + Math.sin(p * Math.PI * 8) * 0.04, 1);
    ctx.scale(sx, a.sy);
    ctx.lineJoin = "round";
    const legLen = a.air ? 5 : 8;
    for (const side of [
      -1,
      1
    ]) {
      const lift = a.air ? 0 : Math.max(0, step2 * side) * 3;
      ctx.fillStyle = ghost ? body : outline;
      ctx.beginPath();
      ctx.roundRect(side * 5 - 3.5, -legLen - lift - 2, 7, legLen + 2, 3);
      ctx.fill();
    }
    if (!ghost) drawBehind(ctx, skin, outline);
    const [l, r] = arms(a, pose, cheer, step2, p, time);
    for (const [side, end] of [
      [
        -1,
        l
      ],
      [
        1,
        r
      ]
    ]) {
      if (end.length === 4) limb(ctx, side * 11, -21, end[2], end[3], body, outline, 4.2, end[0], end[1]);
      else limb(ctx, side * 11, -21, end[0], end[1], body, outline, 4.2);
    }
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(0, -20, 15, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    let skipBelly = false;
    if (!ghost) skipBelly = drawPattern(ctx, skin, time);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, -20, 15, 16, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (!ghost) {
      if (skin.belly && !skipBelly) {
        ctx.fillStyle = skin.belly;
        ctx.beginPath();
        ctx.ellipse(0, -13.5, 9, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.ellipse(-6, -29, 4, 2.4, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = skin.cheek;
      ctx.globalAlpha *= 0.65;
      for (const side of [
        -1,
        1
      ]) {
        ctx.beginPath();
        ctx.ellipse(side * 9.5, -18.5, 2.6, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha /= 0.65;
    }
    if (ghost || !HAT_HIDES_TUFT.has(skin.hat)) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 4.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, -35);
      ctx.bezierCurveTo(1, -42, 7, -44, 6, -40);
      ctx.stroke();
      ctx.strokeStyle = ghost ? body : skin.tuft;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    const lx = a.lookX * 1.8, ly = a.lookY * 1.6 + (a.sad ? 1.5 : 0);
    for (const side of [
      -1,
      1
    ]) {
      const ex = side * 5.6, ey = -24.5;
      if (cheer) {
        ctx.strokeStyle = outline;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ex, ey + 1.5, 3.2, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        continue;
      }
      if (a.blink > 0) {
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(ex - 3.4, ey);
        ctx.lineTo(ex + 3.4, ey);
        ctx.stroke();
        continue;
      }
      ctx.fillStyle = ghost ? "rgba(255,255,255,0.7)" : "#ffffff";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(ex, ey, 4.4, 5.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ghost ? "rgba(40,20,80,0.7)" : outline;
      ctx.beginPath();
      ctx.arc(ex + lx, ey + ly + 0.4, 2.4, 0, Math.PI * 2);
      ctx.fill();
      if (!ghost) {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(ex + lx + 0.9, ey + ly - 0.6, 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (!ghost) {
      ctx.strokeStyle = outline;
      ctx.fillStyle = outline;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (cheer) {
        ctx.arc(0, -18, 3.6, 0.05 * Math.PI, 0.95 * Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = skin.cheek;
        ctx.beginPath();
        ctx.ellipse(0, -15.6, 1.8, 1, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (a.sad) {
        ctx.arc(0, -14.5, 3, 1.15 * Math.PI, 1.85 * Math.PI);
        ctx.stroke();
      } else if (a.fast) {
        ctx.ellipse(0, -16.5, 1.8, 2.4, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.arc(0, -18.5, 3, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
      if (skin.hat && skin.hat !== "hat.none") drawHat(ctx, skin.hat, outline, time);
    }
    ctx.restore();
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/render/text.js
  var FONT_DISPLAY = '"Lilita One", "Arial Black", "Arial Rounded MT Bold", sans-serif';
  var FONT_UI = '"Fredoka", "Arial Rounded MT Bold", system-ui, sans-serif';
  var OUTLINE = "#1b0b3a";
  function drawText(ctx, text, x, y, size, o = {}) {
    ctx.font = `${o.weight || ""} ${Math.round(size)}px ${o.font || FONT_DISPLAY}`;
    ctx.textAlign = o.align || "center";
    ctx.textBaseline = o.baseline || "middle";
    ctx.lineJoin = "round";
    const lw = o.outline ?? size * 0.14;
    if (o.shadow !== false && lw > 0) {
      ctx.strokeStyle = o.shadowColor || "rgba(20,6,40,0.5)";
      ctx.lineWidth = lw * 2;
      ctx.strokeText(text, x, y + size * 0.09);
    }
    if (lw > 0) {
      ctx.strokeStyle = o.stroke || OUTLINE;
      ctx.lineWidth = lw * 2;
      ctx.strokeText(text, x, y);
    }
    ctx.fillStyle = o.fill || "#ffffff";
    ctx.fillText(text, x, y);
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/render/hud.js
  var TAU4 = Math.PI * 2;
  var SHOUT_COLORS = [
    [
      "#7ff4ff",
      "#2fb6ff"
    ],
    [
      "#d4ff6b",
      "#2fd47e"
    ],
    [
      "#ffe066",
      "#ff5e3a"
    ],
    [
      "#fff1a1",
      "#ffb000"
    ],
    null
  ];
  var easeOutBack = (t2) => 1 + 2.4 * Math.pow(t2 - 1, 3) + 1.4 * Math.pow(t2 - 1, 2);
  function popScale(t2, inDur = 0.18) {
    if (t2 < inDur) return 0.3 + 0.7 * easeOutBack(t2 / inDur);
    return 1;
  }
  function label(ctx, text, x, y, size, align = "left", alpha = 0.9) {
    ctx.font = `700 ${Math.round(size)}px ${FONT_UI}`;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = size * 0.32;
    ctx.strokeStyle = OUTLINE;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.fillText(text, x, y);
  }
  function gradientFill(ctx, x, y, size, colors, time) {
    const g = ctx.createLinearGradient(x, y - size * 0.5, x, y + size * 0.5);
    if (colors) {
      g.addColorStop(0, colors[0]);
      g.addColorStop(1, colors[1]);
    } else {
      for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, `hsl(${(time * 220 + i * 55) % 360},100%,62%)`);
    }
    return g;
  }
  function drawComboRing(ctx, v, state, fx, time) {
    const c = state.run.combo;
    if (c.jumps <= 0) return;
    const u = v.u;
    const x = v.W / 2, y = v.safe.t + 78 * u, R = 31 * u;
    const pop = 1 + fx.comboPop * 0.25;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pop, pop);
    ctx.fillStyle = "rgba(20,6,40,0.62)";
    ctx.beginPath();
    ctx.arc(0, 0, R + 6 * u, 0, TAU4);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = 7 * u;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, TAU4);
    ctx.stroke();
    const k = c.timer / COMBO_TIME;
    ctx.strokeStyle = c.fever ? `hsl(${time * 300 % 360},100%,60%)` : k > 0.5 ? "#3ddc84" : k > 0.25 ? "#ffd84d" : "#ff4d4d";
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + TAU4 * k);
    ctx.stroke();
    drawText(ctx, String(c.floors), 0, 1 * u, (c.floors >= 100 ? 24 : 30) * u, {
      fill: c.fever ? gradientFill(ctx, 0, 0, 30 * u, null, time) : "#ffffff"
    });
    ctx.restore();
    const tag = c.fever ? state.labels.fever : state.labels.combo;
    if (c.fever) drawText(ctx, tag, x, y + R + 18 * u, 17 * u, {
      fill: gradientFill(ctx, x, y + R + 18 * u, 17 * u, null, time)
    });
    else label(ctx, tag, x, y + R + 17 * u, 12 * u, "center");
  }
  function drawCoinIcon(ctx, x, y, r) {
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(x, y + r * 0.18, r + 1.5, 0, TAU4);
    ctx.fill();
    ctx.fillStyle = "#ffb000";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU4);
    ctx.fill();
    ctx.fillStyle = "#ffd84d";
    ctx.beginPath();
    ctx.arc(x, y, r * 0.66, 0, TAU4);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.fillRect(x - r * 0.45, y - r * 0.5, r * 0.25, r * 0.6);
  }
  function drawBotIcon(ctx, x, y, s, color2) {
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.roundRect(x - s - 1.5, y - s * 0.8 - 1.5, s * 2 + 3, s * 1.7 + 3, s * 0.5);
    ctx.fill();
    ctx.fillStyle = color2;
    ctx.beginPath();
    ctx.roundRect(x - s, y - s * 0.8, s * 2, s * 1.7, s * 0.45);
    ctx.fill();
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - s * 0.7, y - s * 0.35, s * 1.4, s * 0.55);
    ctx.fillStyle = "#7ff4ff";
    ctx.fillRect(x - s * 0.55, y - s * 0.22, s * 0.3, s * 0.28);
    ctx.fillRect(x + s * 0.25, y - s * 0.22, s * 0.3, s * 0.28);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = Math.max(1.5, s * 0.22);
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.8);
    ctx.lineTo(x, y - s * 1.3);
    ctx.stroke();
  }
  function drawGhostIcon(ctx, x, y, s) {
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath();
    ctx.arc(x, y, s, Math.PI, 0);
    ctx.lineTo(x + s, y + s);
    for (let i = 0; i < 3; i++) ctx.lineTo(x + s - (i + 0.5) * (2 * s / 3), y + s * (i % 2 ? 1 : 0.6));
    ctx.lineTo(x - s, y + s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(x - s * 0.35, y - s * 0.1, s * 0.2, 0, TAU4);
    ctx.arc(x + s * 0.35, y - s * 0.1, s * 0.2, 0, TAU4);
    ctx.fill();
  }
  function drawTopBar(ctx, v, state) {
    const u = v.u;
    const top = v.safe.t + 30 * u;
    const left = Math.max(v.colX, v.safe.l) + 70 * u;
    label(ctx, state.labels.floor, left, top - 9 * u, 11 * u);
    drawText(ctx, String(state.run.floor), left, top + 14 * u, 30 * u, {
      align: "left"
    });
    const right = Math.min(v.colX + v.colW, v.W - v.safe.r) - 16 * u;
    label(ctx, state.labels.score, right, top - 9 * u, 11 * u, "right");
    drawText(ctx, state.scoreText, right, top + 14 * u, 30 * u, {
      align: "right"
    });
    const coins = String(state.run.coins || 0);
    const cy = top + 44 * u;
    drawText(ctx, coins, right, cy, 17 * u, {
      align: "right",
      fill: "#ffe066"
    });
    ctx.font = `${Math.round(17 * u)}px ${FONT_DISPLAY}`;
    drawCoinIcon(ctx, right - ctx.measureText(coins).width - 12 * u, cy - 1 * u, 7.5 * u);
    const rivalDiff = state.botDiff != null ? state.botDiff : state.ghostDiff;
    if (rivalDiff != null) {
      const gy = top + 44 * u;
      if (state.botDiff != null) drawBotIcon(ctx, left + 8 * u, gy, 8 * u, state.bot?.look?.body || "#ff9f1c");
      else drawGhostIcon(ctx, left + 8 * u, gy, 8 * u);
      const d = rivalDiff;
      const txt = d > 0 ? `+${d}` : d < 0 ? `\u2212${-d}` : "\xB10";
      drawText(ctx, txt, left + 22 * u, gy + 1 * u, 16 * u, {
        align: "left",
        fill: d > 0 ? "#5dff9b" : d < 0 ? "#ff7a7a" : "#ffffff"
      });
    }
  }
  function drawGhostArrow(ctx, v, state, time) {
    const isBot = !!(state.bot && state.bot.visible && state.bot.offscreen);
    const g = isBot ? state.bot : state.ghost;
    if (!g || !g.visible || !g.offscreen) return;
    const u = v.u;
    const x = Math.max(v.colX + 20 * u, Math.min(v.colX + v.colW - 20 * u, g.screenX));
    const up = g.offscreen === "up";
    const y = up ? v.safe.t + 120 * u : v.H - v.safe.b - 40 * u;
    const bob = Math.sin(time * 5) * 3 * u;
    ctx.globalAlpha = 0.8;
    if (isBot) drawBotIcon(ctx, x, y + bob, 9 * u, g.look.body);
    else drawGhostIcon(ctx, x, y + bob, 9 * u);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    const ay = up ? y - 16 * u + bob : y + 18 * u + bob;
    ctx.moveTo(x, ay + (up ? -6 : 6) * u);
    ctx.lineTo(x - 6 * u, ay);
    ctx.lineTo(x + 6 * u, ay);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  function drawShouts(ctx, v, fx, time) {
    for (const s of fx.shouts) {
      const u = v.u;
      const t2 = s.t;
      const out = t2 > s.dur - 0.25 ? (t2 - (s.dur - 0.25)) / 0.25 : 0;
      const scale = popScale(t2, 0.2) * (1 + out * 0.4);
      const size = (50 + s.level * 7) * u;
      const x = v.W / 2, y = v.H * 0.34;
      ctx.save();
      ctx.globalAlpha = 1 - out;
      ctx.translate(x, y);
      ctx.rotate(Math.sin(t2 * 9) * 0.04 * (1 - out) - 0.05);
      ctx.scale(scale, scale);
      drawText(ctx, s.text, 0, 0, size, {
        fill: gradientFill(ctx, 0, 0, size, SHOUT_COLORS[s.level], time),
        outline: size * 0.13
      });
      ctx.restore();
    }
  }
  function drawPopups(ctx, v, fx, time) {
    for (const p of fx.popups) {
      if (p.t < 0) continue;
      const out = p.t > p.dur - 0.3 ? (p.t - (p.dur - 0.3)) / 0.3 : 0;
      const scale = popScale(p.t, 0.2);
      ctx.save();
      ctx.globalAlpha = 1 - out;
      ctx.translate(v.W / 2, v.H * p.y - out * 20 * v.u);
      ctx.scale(scale, scale);
      const size = 34 * v.u * p.size;
      const fill = p.color === "rainbow" ? gradientFill(ctx, 0, 0, size, null, time) : p.color;
      drawText(ctx, p.text, 0, 0, size, {
        fill
      });
      if (p.sub) drawText(ctx, p.sub, 0, size * 0.85, size * 0.48, {
        font: FONT_UI,
        weight: 700
      });
      ctx.restore();
    }
  }
  function drawComboEnd(ctx, v, fx) {
    const c = fx.comboEnd;
    if (!c) return;
    const u = v.u;
    const out = c.t > c.dur - 0.35 ? (c.t - (c.dur - 0.35)) / 0.35 : 0;
    const s = popScale(c.t, 0.22);
    const y = v.safe.t + 150 * u - c.t * 10 * u;
    ctx.save();
    ctx.globalAlpha = 1 - out;
    ctx.translate(v.W / 2, y);
    ctx.scale(s, s);
    drawText(ctx, c.label, 0, 0, 24 * u);
    drawText(ctx, `+${c.bonus}`, 0, 32 * u, 36 * u, {
      fill: "#ffd84d"
    });
    ctx.restore();
  }
  function drawBanner(ctx, v, fx) {
    const b = fx.banner;
    if (!b) return;
    const u = v.u;
    const t2 = b.t;
    const inT = Math.min(1, t2 / 0.28), outT = t2 > b.dur - 0.3 ? (t2 - (b.dur - 0.3)) / 0.3 : 0;
    const slide = (1 - easeOutBack(inT)) * -v.W + outT * outT * v.W * 1.2;
    const y = v.H * 0.42, h2 = 104 * u;
    ctx.save();
    ctx.translate(slide, 0);
    const g = ctx.createLinearGradient(0, y - h2 / 2, v.W, y + h2 / 2);
    g.addColorStop(0, b.colors[0]);
    g.addColorStop(1, b.colors[1]);
    ctx.fillStyle = g;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4 * u;
    ctx.beginPath();
    ctx.moveTo(-20, y - h2 / 2 + 8 * u);
    ctx.lineTo(v.W + 20, y - h2 / 2 - 8 * u);
    ctx.lineTo(v.W + 20, y + h2 / 2 - 8 * u);
    ctx.lineTo(-20, y + h2 / 2 + 8 * u);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawText(ctx, b.sub, v.W / 2, y - 22 * u, 18 * u, {
      font: FONT_UI,
      weight: 700
    });
    drawText(ctx, b.title, v.W / 2, y + 14 * u, 42 * u);
    ctx.restore();
  }
  function drawCountdown(ctx, v, state, time) {
    if (state.countdown == null) return;
    const u = v.u;
    const y = v.H * 0.78;
    const frac = state.countdownFrac;
    const s = 1 + (1 - frac) * 0.35;
    label(ctx, state.countdownLabel, v.W / 2, y - 36 * u, 15 * u, "center", 1);
    ctx.save();
    ctx.translate(v.W / 2, y);
    ctx.scale(s, s);
    drawText(ctx, String(state.countdown), 0, 0, 56 * u, {
      fill: frac > 0.5 ? "#ff6b6b" : "#ffffff"
    });
    ctx.restore();
  }
  function drawHint(ctx, v, state, time) {
    const h2 = state.hint;
    if (!h2) return;
    const u = v.u;
    const y = v.H * 0.66;
    const alpha = Math.min(1, h2.age * 4, (h2.life - h2.age) * 3);
    if (alpha <= 0) return;
    ctx.globalAlpha = alpha;
    ctx.font = `700 ${Math.round(19 * u)}px ${FONT_UI}`;
    const tw = ctx.measureText(h2.text).width;
    const pw = tw + 36 * u, ph = 42 * u;
    const bob = Math.sin(time * 4) * 2 * u;
    ctx.fillStyle = "rgba(20,6,40,0.72)";
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 2.5 * u;
    ctx.beginPath();
    ctx.roundRect(v.W / 2 - pw / 2, y - ph / 2 + bob, pw, ph, ph / 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(h2.text, v.W / 2, y + bob + 1);
    ctx.globalAlpha = 1;
  }
  function drawTouchZones(ctx, v, state, time) {
    const u = v.u;
    const st = state.stick;
    if (st && st.active) {
      const R = state.stickR;
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3 * u;
      ctx.beginPath();
      ctx.arc(st.x0, st.y0, R, 0, TAU4);
      ctx.stroke();
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(st.x0 + Math.max(-1, Math.min(1, (st.x - st.x0) / R)) * R, st.y0, R * 0.42, 0, TAU4);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (!state.touchZones) return;
    const a = state.touchZones;
    const pad2 = 10 * u;
    const bottom = v.H - v.safe.b - pad2;
    const h2 = Math.min(v.H * 0.36, 260 * u);
    const top = bottom - h2;
    const cy = top + h2 / 2;
    const pulse = 1 + Math.sin(time * 3) * 0.04;
    const panel = (x, w) => {
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3 * u;
      ctx.setLineDash([
        10 * u,
        8 * u
      ]);
      ctx.beginPath();
      ctx.roundRect(x, top, w, h2, 26 * u);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
    };
    const runIcon = (x, y) => drawText(ctx, "\u25C0  \u25B6", x, y, 30 * u * pulse, {
      outline: 3 * u,
      shadow: false
    });
    const jumpIcon2 = (x, y) => drawText(ctx, "\u25B2", x, y, 40 * u * pulse, {
      outline: 3 * u,
      shadow: false
    });
    ctx.globalAlpha = a;
    if (state.controlMode === "one") {
      panel(pad2, v.W - pad2 * 2);
      const x = v.W / 2 + Math.sin(time * 2) * Math.min(80 * u, v.W * 0.2);
      ctx.globalAlpha = a * 1.4;
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.arc(x, cy + 18 * u, 30 * u * pulse, 0, TAU4);
      ctx.fill();
      runIcon(v.W / 2, cy + 18 * u);
      if (!state.autoJump) jumpIcon2(v.W / 2, cy - 38 * u);
    } else {
      const half = (v.W - pad2 * 3) / 2;
      const runLeft = state.controlMode !== "twinR";
      const lx = pad2, rx = pad2 * 2 + half;
      panel(lx, half);
      if (!state.autoJump) panel(rx, half);
      ctx.globalAlpha = a * 1.4;
      runIcon((runLeft ? lx : rx) + half / 2, cy);
      if (!state.autoJump) jumpIcon2((runLeft ? rx : lx) + half / 2, cy);
    }
    ctx.globalAlpha = 1;
  }
  function drawFever(ctx, v, time) {
    const w = 22 * v.u;
    const a = 0.38 + 0.18 * Math.sin(time * 10);
    const sides = [
      [
        0,
        0,
        v.W,
        w,
        0,
        0,
        0,
        w
      ],
      [
        0,
        v.H - w,
        v.W,
        w,
        0,
        v.H,
        0,
        v.H - w
      ],
      [
        0,
        0,
        w,
        v.H,
        0,
        0,
        w,
        0
      ],
      [
        v.W - w,
        0,
        w,
        v.H,
        v.W,
        0,
        v.W - w,
        0
      ]
    ];
    sides.forEach(([x, y, ww, hh, x0, y0, x1, y1], i) => {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, `hsla(${(time * 240 + i * 90) % 360},100%,60%,${a})`);
      g.addColorStop(1, `hsla(${(time * 240 + i * 90) % 360},100%,60%,0)`);
      ctx.fillStyle = g;
      ctx.fillRect(x, y, ww, hh);
    });
  }
  function drawHud(ctx, v, fx, state, time) {
    if (state.fever) drawFever(ctx, v, time);
    if (state.hud) {
      drawTouchZones(ctx, v, state, time);
      drawTopBar(ctx, v, state);
      drawComboRing(ctx, v, state, fx, time);
      drawGhostArrow(ctx, v, state, time);
      drawHint(ctx, v, state, time);
      drawCountdown(ctx, v, state, time);
      if (state.keysHint) {
        ctx.globalAlpha = 0.75;
        label(ctx, state.keysHint, v.W / 2, v.H - v.safe.b - 22 * v.u, 12 * v.u, "center");
        ctx.globalAlpha = 1;
      }
    }
    drawComboEnd(ctx, v, fx);
    drawShouts(ctx, v, fx, time);
    drawPopups(ctx, v, fx, time);
    drawBanner(ctx, v, fx);
    if (fx.flash > 0) {
      ctx.globalAlpha = fx.flash;
      ctx.fillStyle = fx.flashColor;
      ctx.fillRect(0, 0, v.W, v.H);
      ctx.globalAlpha = 1;
    }
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/render/renderer.js
  var TAU5 = Math.PI * 2;
  var PLAT_H = 18;
  var TRAIL_LEN = 26;
  function createRenderer(canvas) {
    const ctx = canvas.getContext("2d", {
      alpha: false
    });
    const bg = createBackground();
    const particles = createParticles(360);
    const fx = createFx();
    const hero = createCharacterAnim();
    const ghostAnim = createCharacterAnim();
    const botAnim = createCharacterAnim();
    const flashes = /* @__PURE__ */ new Map();
    const trail = {
      xs: new Float32Array(TRAIL_LEN),
      ys: new Float32Array(TRAIL_LEN),
      n: 0,
      head: 0,
      strength: 0
    };
    const wallFlash = [
      0,
      0
    ];
    const v = {
      W: 1,
      H: 1,
      dpr: 1,
      colX: 0,
      colW: 1,
      scale: 1,
      cam: 0,
      u: 1,
      safe: {
        t: 0,
        r: 0,
        b: 0,
        l: 0
      }
    };
    const quality = {
      maxDpr: 2,
      layers: 3,
      particles: 1
    };
    let time = 0;
    let safeProbe = null;
    let trailStyle = "trail.rainbow";
    let aheadFrame = 0;
    const sx = (x) => v.colX + x * v.scale;
    const sy = (y) => v.H - (y - v.cam) * v.scale;
    function readSafeArea() {
      if (!safeProbe) {
        safeProbe = document.createElement("div");
        safeProbe.style.cssText = "position:fixed;inset:0;pointer-events:none;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)";
        document.body.appendChild(safeProbe);
      }
      const cs = getComputedStyle(safeProbe);
      v.safe = {
        t: parseFloat(cs.paddingTop) || 0,
        r: parseFloat(cs.paddingRight) || 0,
        b: parseFloat(cs.paddingBottom) || 0,
        l: parseFloat(cs.paddingLeft) || 0
      };
    }
    function resize() {
      const W = Math.max(1, canvas.clientWidth), H2 = Math.max(1, canvas.clientHeight);
      v.dpr = Math.min(window.devicePixelRatio || 1, quality.maxDpr);
      canvas.width = Math.round(W * v.dpr);
      canvas.height = Math.round(H2 * v.dpr);
      v.W = W;
      v.H = H2;
      v.colW = Math.min(W, H2 * 0.8);
      v.colX = (W - v.colW) / 2;
      v.scale = v.colW / WIDTH;
      v.u = Math.min(W, H2 * 0.62) / 400;
      readSafeArea();
      bg.setSize(W, H2, v.dpr);
    }
    let menuView = false;
    function updateCamera(dt, run, snap) {
      const viewH = v.H / v.scale;
      const py = run.py + (run.y - run.py) * run.alpha;
      let target = py - viewH * 0.36;
      target = Math.max(target, menuView ? -viewH * 0.3 : -viewH * 0.1);
      if (run.fog.active) target = Math.max(target, run.fog.y - viewH * 0.14);
      v.cam = snap ? target : v.cam + (target - v.cam) * (1 - Math.exp(-dt * 6));
    }
    function worldBlend() {
      const centerFloor = (v.cam + v.H / v.scale * 0.5) / GAP;
      const pos = Math.max(0, centerFloor) / WORLD_SIZE;
      const i = Math.floor(pos);
      const frac = pos - i;
      const t2 = frac > 0.86 ? (frac - 0.86) / 0.14 : 0;
      return {
        a: worldPalette(i),
        b: worldPalette(i + 1),
        t: t2,
        frac
      };
    }
    function drawSky(pa, pb, t2) {
      const g = ctx.createLinearGradient(0, 0, 0, v.H);
      g.addColorStop(0, t2 ? mix(pa.sky[0], pb.sky[0], t2) : pa.sky[0]);
      g.addColorStop(1, t2 ? mix(pa.sky[1], pb.sky[1], t2) : pa.sky[1]);
      ctx.fillStyle = g;
      ctx.fillRect(-20, -20, v.W + 40, v.H + 40);
    }
    function drawSides(pal) {
      if (v.colX < 2) return;
      ctx.fillStyle = "rgba(10,0,25,0.32)";
      ctx.fillRect(-20, -20, v.colX + 20, v.H + 40);
      ctx.fillRect(v.colX + v.colW, -20, v.colX + 20, v.H + 40);
      const pw = 12 * v.scale;
      for (const x of [
        v.colX - pw,
        v.colX + v.colW
      ]) {
        ctx.fillStyle = pal.wall.line;
        ctx.fillRect(x, -20, pw, v.H + 40);
      }
    }
    function drawWalls(pal) {
      const w = 7 * v.scale;
      const stripe = 36 * v.scale;
      const off = (v.cam * v.scale % stripe + stripe) % stripe;
      for (const [i, x] of [
        [
          0,
          v.colX
        ],
        [
          1,
          v.colX + v.colW - w
        ]
      ]) {
        ctx.fillStyle = pal.wall.a;
        ctx.fillRect(x, -20, w, v.H + 40);
        ctx.fillStyle = rgba(pal.wall.b, 0.55);
        for (let y = off - stripe; y < v.H + stripe; y += stripe) ctx.fillRect(x, y, w, stripe * 0.4);
        ctx.fillStyle = pal.wall.line;
        ctx.fillRect(i ? x : x + w - 1.5, -20, 1.5, v.H + 40);
        if (wallFlash[i] > 0) {
          ctx.fillStyle = `rgba(255,255,255,${wallFlash[i] * 3})`;
          ctx.fillRect(x, -20, w + 4, v.H + 40);
        }
      }
    }
    function drawPlatform(p, pal, flash) {
      const x = sx(p.x), w = p.w * v.scale, y = sy(p.y), h2 = PLAT_H * v.scale, k = v.scale;
      const P = pal.plat;
      const r = Math.min(h2 * 0.5, 7 * k);
      ctx.fillStyle = "rgba(15,0,30,0.22)";
      ctx.beginPath();
      ctx.roundRect(x + 3 * k, y + 5 * k, w, h2, r);
      ctx.fill();
      ctx.lineWidth = 2 * k;
      ctx.strokeStyle = P.dark;
      ctx.fillStyle = P.body;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h2, r);
      ctx.fill();
      switch (pal.id) {
        case "candy": {
          ctx.stroke();
          ctx.fillStyle = P.top;
          ctx.beginPath();
          ctx.roundRect(x + 1.5 * k, y + 1 * k, w - 3 * k, h2 * 0.42, r * 0.8);
          ctx.fill();
          const drips = Math.max(2, Math.floor(p.w / 46));
          for (let d = 0; d < drips; d++) {
            const dx = x + (d + 0.5 + (p.i * 7 + d * 3) % 5 * 0.08) / drips * w;
            ctx.beginPath();
            ctx.arc(dx, y + h2 * 0.42, (2.2 + (p.i + d) % 3) * k, 0, Math.PI);
            ctx.fill();
          }
          const cols = [
            P.accent,
            "#ffd84d",
            "#a78bfa"
          ];
          for (let s = 0; s < 5; s++) {
            ctx.fillStyle = cols[(p.i + s) % 3];
            ctx.fillRect(x + (s * 37 + p.i * 13) % 100 / 100 * (w - 8 * k) + 4 * k, y + 2.5 * k, 3 * k, 1.6 * k);
          }
          break;
        }
        case "neon": {
          ctx.strokeStyle = rgba(P.top, 0.3);
          ctx.lineWidth = 6 * k;
          ctx.stroke();
          ctx.strokeStyle = P.top;
          ctx.lineWidth = 2 * k;
          ctx.stroke();
          ctx.fillStyle = P.accent;
          ctx.fillRect(x + 6 * k, y + h2 - 4 * k, w - 12 * k, 1.6 * k);
          break;
        }
        case "lava": {
          ctx.stroke();
          ctx.fillStyle = P.top;
          ctx.fillRect(x + 3 * k, y + 1.5 * k, w - 6 * k, 2.4 * k);
          ctx.strokeStyle = P.accent;
          ctx.lineWidth = 1.6 * k;
          ctx.beginPath();
          for (let c = 0; c < 2; c++) {
            const cx = x + w * (0.25 + c * 0.45 + p.i * 3 % 7 * 0.02);
            ctx.moveTo(cx, y + 5 * k);
            ctx.lineTo(cx + 5 * k, y + 8 * k);
            ctx.lineTo(cx + 1 * k, y + 11 * k);
            ctx.lineTo(cx + 7 * k, y + h2 - 1 * k);
          }
          ctx.stroke();
          ctx.fillStyle = rgba(P.accent, 0.3 + 0.15 * Math.sin(time * 3 + p.i));
          ctx.fillRect(x + 6 * k, y + h2 + 1 * k, w - 12 * k, 3 * k);
          break;
        }
        case "ice": {
          ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255,0.9)";
          const icicles = Math.max(2, Math.floor(p.w / 40));
          for (let c = 0; c < icicles; c++) {
            const ix = x + (c + 0.5) / icicles * w + ((p.i * 5 + c) % 3 - 1) * 4 * k;
            const len = (5 + (p.i + c * 7) % 4 * 2.5) * k;
            ctx.beginPath();
            ctx.moveTo(ix - 2.6 * k, y + h2 - 1 * k);
            ctx.lineTo(ix + 2.6 * k, y + h2 - 1 * k);
            ctx.lineTo(ix, y + h2 + len);
            ctx.closePath();
            ctx.fill();
          }
          ctx.fillStyle = P.top;
          ctx.beginPath();
          ctx.roundRect(x - 1 * k, y - 2.5 * k, w + 2 * k, h2 * 0.48, r);
          ctx.fill();
          ctx.strokeStyle = P.dark;
          ctx.lineWidth = 1.2 * k;
          ctx.stroke();
          break;
        }
        default: {
          ctx.stroke();
          ctx.fillStyle = P.top;
          ctx.fillRect(x + 2 * k, y + 1 * k, w - 4 * k, 2.6 * k);
          const lights = Math.max(2, Math.floor(p.w / 30));
          for (let c = 0; c < lights; c++) {
            const on = Math.sin(time * 4 + c * 1.3 + p.i) > -0.2;
            ctx.fillStyle = on ? c % 2 ? P.accent : P.top : rgba(P.top, 0.25);
            ctx.beginPath();
            ctx.arc(x + (c + 0.5) / lights * w, y + h2 * 0.66, 1.7 * k, 0, TAU5);
            ctx.fill();
          }
        }
      }
      if (p.i > 0 && p.i % 10 === 0) {
        const label2 = String(p.i);
        const bx = p.wide ? x + w / 2 : x + w - 14 * k;
        drawText(ctx, label2, bx, y + h2 * 0.55, 11 * k, {
          fill: p.i % 50 === 0 ? "#ffd84d" : "#ffffff",
          outline: 2.2 * k,
          shadow: false
        });
      }
      if (flash > 0) {
        ctx.fillStyle = rgba(P.glow, Math.min(1, flash * 1.4));
        ctx.beginPath();
        ctx.roundRect(x - 2 * k, y - 2 * k, w + 4 * k, h2 + 4 * k, r);
        ctx.fill();
      }
    }
    function drawGround(pal) {
      const y = sy(0) + PLAT_H * v.scale;
      if (y > v.H + 20) return;
      const g = ctx.createLinearGradient(0, y, 0, v.H);
      g.addColorStop(0, pal.plat.body);
      g.addColorStop(1, pal.plat.dark);
      ctx.fillStyle = g;
      ctx.fillRect(v.colX, y, v.colW, v.H - y + 30);
      ctx.fillStyle = rgba(pal.plat.top, 0.35);
      const s = 26 * v.scale;
      for (let row = 0; row < 6; row++) {
        for (let x = v.colX + row % 2 * s * 0.5; x < v.colX + v.colW; x += s) {
          ctx.beginPath();
          ctx.arc(x, y + 14 * v.scale + row * s * 0.7, 3 * v.scale, 0, TAU5);
          ctx.fill();
        }
      }
    }
    function drawRecordLine(floor, label2, bot = false) {
      const y = sy(floor * GAP) - 1;
      if (y < -30 || y > v.H + 30) return;
      const x0 = v.colX, x1 = v.colX + v.colW;
      const main = bot ? "#ff5a6e" : "#ffd84d";
      ctx.save();
      ctx.strokeStyle = bot ? "rgba(255,90,110,0.35)" : "rgba(255,216,77,0.35)";
      ctx.lineWidth = 9 * v.u;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x1, y);
      ctx.stroke();
      ctx.setLineDash([
        14 * v.u,
        9 * v.u
      ]);
      ctx.lineDashOffset = -time * 40;
      ctx.strokeStyle = bot ? "#ff98a5" : "#ffe680";
      ctx.lineWidth = 3 * v.u;
      ctx.stroke();
      ctx.restore();
      const text = `${label2} \xB7 ${floor}`;
      ctx.font = `700 ${Math.round(13 * v.u)}px ${FONT_UI}`;
      const tw = ctx.measureText(text).width;
      const px = bot ? x1 - 16 * v.u - tw - 34 * v.u : x0 + 16 * v.u, ph = 22 * v.u;
      ctx.fillStyle = main;
      ctx.strokeStyle = "#1b0b3a";
      ctx.lineWidth = 2.5 * v.u;
      ctx.beginPath();
      ctx.roundRect(px, y - ph / 2, tw + 34 * v.u, ph, ph / 2);
      ctx.fill();
      ctx.stroke();
      drawCrown(px + 13 * v.u, y, 7 * v.u);
      ctx.fillStyle = "#1b0b3a";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(text, px + 24 * v.u, y + 1);
    }
    function drawCrown(x, y, s) {
      ctx.fillStyle = "#1b0b3a";
      ctx.beginPath();
      ctx.moveTo(x - s, y + s * 0.6);
      ctx.lineTo(x - s, y - s * 0.4);
      ctx.lineTo(x - s * 0.5, y + s * 0.05);
      ctx.lineTo(x, y - s * 0.7);
      ctx.lineTo(x + s * 0.5, y + s * 0.05);
      ctx.lineTo(x + s, y - s * 0.4);
      ctx.lineTo(x + s, y + s * 0.6);
      ctx.closePath();
      ctx.fill();
    }
    function drawFog(run, pal) {
      const f = run.fog;
      if (f.warnAt !== null && !f.active) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 9);
        const g2 = ctx.createLinearGradient(0, v.H * 0.72, 0, v.H);
        g2.addColorStop(0, rgba(pal.fog.top, 0));
        g2.addColorStop(1, rgba(pal.fog.top, 0.25 + 0.3 * pulse));
        ctx.fillStyle = g2;
        ctx.fillRect(-20, v.H * 0.72, v.W + 40, v.H * 0.3);
        return;
      }
      if (!f.active) return;
      const fy = sy(f.y);
      if (fy > v.H + 60) return;
      const top = fy - 34 * v.scale;
      const g = ctx.createLinearGradient(0, top, 0, fy + 170 * v.scale);
      g.addColorStop(0, rgba(pal.fog.top, 0));
      g.addColorStop(0.22, rgba(pal.fog.top, 0.7));
      g.addColorStop(1, rgba(pal.fog.bottom, 0.97));
      ctx.fillStyle = g;
      ctx.fillRect(-20, top, v.W + 40, v.H - top + 40);
      ctx.strokeStyle = pal.fog.line;
      ctx.lineWidth = 3 * v.u;
      ctx.beginPath();
      for (let x = -10; x <= v.W + 10; x += 10) {
        const y = fy + Math.sin(x / (26 * v.u) + time * 2.2) * 5 * v.u + Math.sin(x / (61 * v.u) - time * 1.3) * 4 * v.u;
        x === -10 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = rgba(pal.fog.line, 0.5);
      for (let i = 0; i < 9; i++) {
        const bx = (i * 97.3 + time * 13 * (i % 3 + 1)) % (v.W + 40) - 20;
        const by = fy + 30 * v.u + ((i * 53 - time * 40) % (120 * v.u) + 120 * v.u) % (120 * v.u);
        ctx.beginPath();
        ctx.arc(bx, by, (2 + i % 3 * 1.5) * v.u, 0, TAU5);
        ctx.fill();
      }
    }
    function pushTrail(x, y, strength) {
      trail.head = (trail.head + 1) % TRAIL_LEN;
      trail.xs[trail.head] = x;
      trail.ys[trail.head] = y;
      trail.n = Math.min(TRAIL_LEN, trail.n + 1);
      trail.strength += (strength - trail.strength) * 0.15;
    }
    function drawTrail() {
      if (trail.strength < 0.03 || trail.n < 3) return;
      const s = trail.strength;
      ctx.lineCap = "round";
      for (let i = 1; i < trail.n; i++) {
        const a = (trail.head - i + 1 + TRAIL_LEN) % TRAIL_LEN;
        const b = (trail.head - i + TRAIL_LEN) % TRAIL_LEN;
        const k = 1 - i / trail.n;
        ctx.strokeStyle = trailColor(trailStyle, i, trail.n, time, (0.25 + 0.6 * s) * k);
        ctx.lineWidth = (3 + 13 * s) * k * v.scale;
        ctx.beginPath();
        ctx.moveTo(sx(trail.xs[a]), sy(trail.ys[a]));
        ctx.lineTo(sx(trail.xs[b]), sy(trail.ys[b]));
        ctx.stroke();
      }
    }
    function drawCoin(x, y, phase) {
      const k = v.scale;
      const r = 8.5 * k;
      const yy = y + Math.sin(time * 3 + phase) * 2 * k;
      const w = r * (0.22 + 0.78 * Math.abs(Math.cos(time * 3.2 + phase)));
      ctx.fillStyle = "rgba(255,216,77,0.22)";
      ctx.beginPath();
      ctx.arc(x, yy, r * 1.7, 0, TAU5);
      ctx.fill();
      ctx.fillStyle = "#2a1240";
      ctx.beginPath();
      ctx.ellipse(x, yy, w + 1.6 * k, r + 1.6 * k, 0, 0, TAU5);
      ctx.fill();
      ctx.fillStyle = "#ffb000";
      ctx.beginPath();
      ctx.ellipse(x, yy, w, r, 0, 0, TAU5);
      ctx.fill();
      ctx.fillStyle = "#ffd84d";
      ctx.beginPath();
      ctx.ellipse(x, yy, w * 0.68, r * 0.68, 0, 0, TAU5);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.fillRect(x - w * 0.45, yy - r * 0.5, Math.max(1, w * 0.22), r * 0.55);
    }
    function drawWorldTexts() {
      for (const t2 of fx.texts) {
        if (!t2.alive) continue;
        const k = t2.age / t2.life;
        const pop = t2.age < 0.12 ? 0.6 + t2.age / 0.12 * 0.55 : 1.15 - Math.min(0.15, (t2.age - 0.12) * 0.6);
        ctx.globalAlpha = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
        drawText(ctx, t2.text, sx(t2.x), sy(t2.y), 18 * v.u * t2.size * pop, {
          fill: t2.color
        });
        ctx.globalAlpha = 1;
      }
    }
    return {
      fx,
      particles,
      view: v,
      quality,
      resize,
      sx,
      sy,
      setQuality(level2) {
        if (level2 === "low") {
          quality.maxDpr = 1.25;
          quality.layers = 2;
          quality.particles = 0.5;
        } else {
          quality.maxDpr = 2;
          quality.layers = 3;
          quality.particles = 1;
        }
        particles.setDensity(quality.particles);
        resize();
      },
      setMenuView(on) {
        menuView = on;
      },
      resetRun(run) {
        particles.clear();
        fx.clear();
        flashes.clear();
        trail.n = 0;
        trail.strength = 0;
        Object.assign(hero, createCharacterAnim());
        updateCamera(0, run, true);
      },
      // per-frame animation update (dt already includes slow motion)
      update(dt, run, opts = {}) {
        time += dt;
        fx.update(dt);
        particles.update(dt);
        for (const [k, t2] of flashes) {
          const n = t2 - dt * 3.2;
          n <= 0 ? flashes.delete(k) : flashes.set(k, n);
        }
        wallFlash[0] = Math.max(0, wallFlash[0] - dt);
        wallFlash[1] = Math.max(0, wallFlash[1] - dt);
        updateCamera(dt, run, false);
        updateAnim(hero, dt, run.vx, run.vy, run.ground !== null);
        hero.sad = run.state === "lost";
        const comboStrength = run.combo.jumps > 0 ? Math.min(1, 0.25 + run.combo.floors / 28) : 0;
        const ix = run.px + (run.x - run.px) * run.alpha;
        const iy = run.py + (run.y - run.py) * run.alpha;
        pushTrail(ix, iy + 18, comboStrength);
        if (trailStyle === "trail.stars" && comboStrength > 0 && Math.random() < 0.5) {
          particles.glitter(ix, iy + 10, Math.random() < 0.5 ? "#ffe066" : "#ffffff", 1);
        }
        if (opts.ghost) updateAnim(ghostAnim, dt, opts.ghost.vx || 0, opts.ghost.vy || 0, Math.abs(opts.ghost.vy || 0) < 5);
        if (opts.bot) updateAnim(botAnim, dt, opts.bot.vx, opts.bot.vy, opts.bot.state === "wait");
        if (!fx.reduced && run.state === "playing" && (Math.abs(run.vx) > MAX_SPEED * 0.85 || run.vy > 640) && Math.random() < 0.6) {
          particles.streak(ix + (Math.random() - 0.5) * 30, iy + 10 + Math.random() * 30, -run.vx * 0.9, -run.vy * 0.5, "rgba(255,255,255,0.75)", 1.2);
        }
      },
      // events from the game
      jump(power) {
        animJump(hero, power);
      },
      land(floor, impact) {
        animLand(hero, impact);
        flashes.set(floor, 1);
      },
      wall(side) {
        wallFlash[side < 0 ? 0 : 1] = 0.12;
      },
      cheer() {
        hero.cheer = 1.1;
      },
      botJump() {
        animJump(botAnim, 600);
      },
      botLand() {
        animLand(botAnim, 450);
      },
      botCheer() {
        botAnim.cheer = 1.1;
      },
      draw(state) {
        const { run } = state;
        ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
        const { a: pa, b: pb, t: t2, frac } = worldBlend();
        if (frac > 0.3 && ++aheadFrame % 10 === 0) bg.ahead(pb);
        drawSky(pa, pb, t2);
        const camPx = v.cam * v.scale;
        bg.draw(ctx, pa, camPx, 1, quality.layers, v.dpr);
        if (t2 > 0) bg.draw(ctx, pb, camPx, t2, quality.layers, v.dpr);
        const [ox, oy] = fx.shakeOffset(time, 14 * v.u);
        ctx.setTransform(v.dpr, 0, 0, v.dpr, ox * v.dpr, oy * v.dpr);
        const fogPal = t2 > 0.5 ? pb : pa;
        drawSides(pa);
        drawWalls(pa);
        drawGround(worldPalette(0));
        if (state.recordFloor > 0 && !run.recordBroken) drawRecordLine(state.recordFloor, state.recordLabel);
        if (state.botLine) drawRecordLine(state.botLine.floor, state.botLine.label, true);
        const viewH = v.H / v.scale;
        const first = Math.max(0, Math.floor((v.cam - 40) / GAP));
        const last = Math.ceil((v.cam + viewH + 40) / GAP);
        for (let i = first; i <= last; i++) {
          const p = run.tower.get(i);
          drawPlatform(p, worldPalette(Math.floor(i / WORLD_SIZE)), flashes.get(i) || 0);
        }
        for (let i = first; i <= last; i++) {
          const coins = run.tower.get(i).coins;
          if (!coins || !coins.length) continue;
          const py = run.tower.get(i).y;
          for (let c = 0; c < coins.length; c++) {
            if (run.collected && run.collected.has(i * 8 + c)) continue;
            drawCoin(sx(coins[c].x), sy(py + coins[c].y), i * 1.7 + c);
          }
        }
        const k = v.scale;
        if (state.ghost && state.ghost.visible) {
          const gx = sx(state.ghost.x), gy = sy(state.ghost.y);
          if (gy > -60 && gy < v.H + 60) drawCharacter(ctx, gx, gy, k, ghostAnim, DEFAULT_SKIN, {
            ghost: true,
            alpha: 0.55,
            size: 1.2
          });
        }
        if (state.bot && state.bot.visible) {
          const bx = sx(state.bot.x), by = sy(state.bot.y);
          if (by > -80 && by < v.H + 80) {
            drawCharacter(ctx, bx, by, k, botAnim, state.bot.look, {
              size: 1.2
            });
            drawText(ctx, state.bot.label, bx, by - 62 * k, 12 * v.u, {
              fill: state.bot.look.body,
              outline: 3 * v.u,
              shadow: false
            });
          }
        }
        drawTrail();
        const ix = run.px + (run.x - run.px) * run.alpha;
        const iy = run.py + (run.y - run.py) * run.alpha;
        const under = state.under;
        if (under) {
          const d = Math.max(0, iy - under.y);
          ctx.fillStyle = `rgba(15,0,30,${0.28 * Math.max(0.25, 1 - d / 300)})`;
          ctx.beginPath();
          ctx.ellipse(sx(ix), sy(under.y) + 1, 15 * k * Math.max(0.5, 1 - d / 500), 4 * k, 0, 0, TAU5);
          ctx.fill();
        }
        trailStyle = state.look?.trail || "trail.rainbow";
        drawCharacter(ctx, sx(ix), sy(iy), k, hero, state.look || DEFAULT_SKIN, {
          size: menuView ? 1.9 : 1.2
        });
        particles.draw(ctx, sx, sy, k);
        drawFog(run, fogPal);
        drawWorldTexts();
        ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
        drawHud(ctx, v, fx, state, time, pa);
      }
    };
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/input/input.js
  var clamp2 = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  var DEAD_ZONE = 0.14;
  function createInput(target, opts) {
    const keys = /* @__PURE__ */ new Set();
    const pointers = /* @__PURE__ */ new Map();
    const stick = {
      active: false,
      id: null,
      x0: 0,
      y0: 0,
      x: 0,
      y: 0,
      value: 0
    };
    let jumpQueued = false;
    let jumpHeld = 0;
    let holdId = null;
    let device = matchMedia("(pointer: coarse)").matches ? "touch" : "keyboard";
    const out = {
      steer: 0,
      jump: false,
      hold: false
    };
    const radius = () => clamp2(Math.min(innerWidth, innerHeight) * 0.12, 38, 70);
    function setDevice(d) {
      if (d !== device) {
        device = d;
        opts.onDevice?.(d);
      }
      opts.onGesture?.();
    }
    function startStick(e) {
      stick.active = true;
      stick.id = e.pointerId;
      stick.x0 = stick.x = e.clientX;
      stick.y0 = stick.y = e.clientY;
    }
    target.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      setDevice(e.pointerType === "mouse" ? "mouse" : "touch");
      if (!opts.isPlaying()) return;
      e.preventDefault();
      try {
        target.setPointerCapture(e.pointerId);
      } catch {
      }
      const p = {
        role: "jump",
        x0: e.clientX,
        y0: e.clientY,
        t0: performance.now(),
        moved: 0
      };
      if (opts.getControlMode() === "one") {
        if (holdId === null) {
          p.role = "one";
          holdId = e.pointerId;
          startStick(e);
        } else {
          jumpQueued = true;
        }
      } else if ((opts.getControlMode() === "twinR" ? e.clientX >= innerWidth / 2 : e.clientX < innerWidth / 2) && !stick.active) {
        p.role = "stick";
        startStick(e);
      } else {
        jumpQueued = true;
        jumpHeld++;
      }
      pointers.set(e.pointerId, p);
    }, {
      passive: false
    });
    target.addEventListener("pointermove", (e) => {
      const p = pointers.get(e.pointerId);
      if (!p) return;
      p.moved = Math.max(p.moved, Math.hypot(e.clientX - p.x0, e.clientY - p.y0));
      if (stick.active && stick.id === e.pointerId) {
        stick.x = e.clientX;
        stick.y = e.clientY;
        const r = radius();
        const dx = stick.x - stick.x0;
        if (Math.abs(dx) > r) stick.x0 = stick.x - Math.sign(dx) * r;
      }
    });
    function release(e) {
      const p = pointers.get(e.pointerId);
      if (!p) return;
      pointers.delete(e.pointerId);
      if (p.role === "jump") jumpHeld = Math.max(0, jumpHeld - 1);
      if (p.role === "one") {
        holdId = null;
        if (performance.now() - p.t0 < 220 && p.moved < 14) jumpQueued = true;
      }
      if (stick.id === e.pointerId) {
        stick.active = false;
        stick.id = null;
        stick.value = 0;
      }
    }
    for (const type of [
      "pointerup",
      "pointercancel",
      "lostpointercapture"
    ]) target.addEventListener(type, release);
    target.addEventListener("contextmenu", (e) => e.preventDefault());
    const JUMP_KEYS = [
      " ",
      "arrowup",
      "w"
    ];
    window.addEventListener("keydown", (e) => {
      const k = e.key.toLowerCase();
      setDevice("keyboard");
      if (opts.onKey?.(k, e)) return;
      if (!opts.isPlaying()) return;
      if ([
        " ",
        "arrowleft",
        "arrowright",
        "arrowup",
        "arrowdown"
      ].includes(k)) e.preventDefault();
      keys.add(k);
      if (JUMP_KEYS.includes(k) && !e.repeat) jumpQueued = true;
    });
    window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
    return {
      get device() {
        return device;
      },
      get stick() {
        return stick;
      },
      get jumpPressed() {
        return jumpHeld > 0;
      },
      get holding() {
        return holdId !== null;
      },
      read() {
        const right = keys.has("d") || keys.has("arrowright");
        const left = keys.has("a") || keys.has("arrowleft");
        let steer = (right ? 1 : 0) - (left ? 1 : 0);
        if (stick.active) {
          const v = clamp2((stick.x - stick.x0) / radius(), -1, 1);
          const a = Math.abs(v);
          stick.value = a < DEAD_ZONE ? 0 : Math.sign(v) * (a - DEAD_ZONE) / (1 - DEAD_ZONE);
          if (stick.value) steer = stick.value;
        }
        out.steer = steer;
        out.jump = jumpQueued || jumpHeld > 0 || JUMP_KEYS.some((k) => keys.has(k));
        out.hold = holdId !== null;
        jumpQueued = false;
        return out;
      },
      reset() {
        keys.clear();
        pointers.clear();
        stick.active = false;
        stick.id = null;
        stick.value = 0;
        jumpHeld = 0;
        holdId = null;
        jumpQueued = false;
      }
    };
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/ui/lang/de.js
  var de_default = {
    "loading": "L\xC4DT \u2026",
    "menu.play": "SPIELEN",
    "menu.record": "REKORD",
    "menu.recordValue": "Etage {floor} \xB7 {score} Pkt.",
    "menu.noRecord": "Noch kein Rekord \u2013 leg los!",
    "menu.settings": "Einstellungen",
    "menu.mode.classic": "KLASSISCH",
    "hud.floor": "ETAGE",
    "hud.score": "PUNKTE",
    "hud.combo": "KOMBO",
    "hud.fever": "FEVER!",
    "hud.record": "DEIN REKORD",
    "hud.ghost": "GHOST",
    "shout.good": "GUT!",
    "shout.super": "SUPER!",
    "shout.insane": "WAHNSINN!",
    "shout.legendary": "LEGEND\xC4R!",
    "shout.godlike": "G\xD6TTLICH!",
    "combo.end": "KOMBO {n}!",
    "popup.newRecord": "NEUER REKORD!",
    "popup.fogIn": "NEBEL IN {n}",
    "popup.fog": "NEBEL STEIGT!",
    "popup.fever": "FEVER!",
    "world.label": "WELT {n}",
    "world.candy": "BONBON-TURM",
    "world.neon": "NEON-STADT",
    "world.lava": "LAVA-KERN",
    "world.ice": "EIS-GIPFEL",
    "world.space": "WELTALL",
    "tut.move.touch": "Links wischen: laufen",
    "tut.move.touchR": "Rechts wischen: laufen",
    "tut.move.one": "Irgendwo ziehen: laufen",
    "tut.move.keys": "\u2190 \u2192 laufen",
    "tut.jump.touch": "Rechts tippen: springen",
    "tut.jump.touchR": "Links tippen: springen",
    "tut.jump.one": "Tippen: springen \xB7 halten: springt von selbst",
    "tut.jump.auto": "Springt von selbst \u2013 du lenkst nur",
    "tut.jump.keys": "LEERTASTE: springen",
    "tut.runup": "Anlauf = h\xF6her!",
    "tut.combo": "2+ Etagen = Kombo!",
    "tut.fog": "Klettere dem Nebel davon!",
    "tip.wall": "W\xE4nde werfen dich mit Schwung zur\xFCck",
    "tip.brake": "Gegenlenken bremst",
    "tip.ring": "Spring weiter, bevor der Ring leer ist",
    "tip.fever": "Ab 15er-Kombo: FEVER!",
    "tip.record": "Die Linie zeigt deinen Rekord",
    "keys.hint": "\u2190 \u2192 / A D laufen \xB7 LEERTASTE springen \xB7 ESC Pause",
    "pause.title": "PAUSE",
    "pause.resume": "WEITER",
    "pause.restart": "NEUSTART",
    "pause.menu": "MEN\xDC",
    "pause.settings": "EINSTELLUNGEN",
    "over.title": "VOM NEBEL ERWISCHT!",
    "over.score": "PUNKTE",
    "over.floor": "ETAGE",
    "over.combo": "BESTE KOMBO",
    "over.comboShort": "KOMBO",
    "over.time": "ZEIT",
    "over.newRecord": "NEUER REKORD!",
    "over.toRecord": "Nur noch {n} Etagen bis zu deinem Rekord!",
    "over.toRecordOne": "Nur noch 1 Etage bis zu deinem Rekord!",
    "over.again": "NOCHMAL",
    "offer.title": "WEITERKLETTERN?",
    "offer.floor": "ETAGE",
    "offer.text": "Zur\xFCck auf Etage {n}. Der Nebel wartet kurz.",
    "offer.yes": "WEITER",
    "offer.yesSub": "mit kurzer Werbung",
    "offer.no": "ERGEBNIS",
    "offer.noSub": "ohne Werbung",
    "offer.back": "WEITER GEHT\u2019S!",
    "ad.double": "M\xDCNZEN \xD72",
    "ad.doubleSub": "Werbung: +{n}",
    "ad.doubled": "M\xDCNZEN VERDOPPELT!",
    "ad.none": "WEITER OHNE WERBUNG",
    "ad.noneSub": "Werbung nicht verf\xFCgbar oder abgebrochen.",
    "over.menu": "MEN\xDC",
    "lb.title": "BESTENLISTE",
    "lb.me": "MEINE RUNS",
    "lb.world": "WELTWEIT",
    "lb.byFloor": "ETAGEN",
    "lb.byScore": "PUNKTE",
    "lb.floorUnit": "Etage",
    "lb.pointsUnit": "Pkt.",
    "lb.combo": "Kombo {n}",
    "lb.you": "DU",
    "lb.player": "Spieler",
    "lb.today": "heute",
    "lb.older": "fr\xFCher",
    "lb.empty": "Noch keine L\xE4ufe \u2013 spiel eine Runde!",
    "lb.worldEmpty": "Noch niemand eingetragen. Spiel eine Runde und sei der Erste!",
    "lb.loading": "L\xE4dt \u2026",
    "lb.yourRank": "Dein Platz: {n}",
    "lb.notRanked": "Du bist in dieser Liste noch nicht dabei.",
    "lb.youtube": "Die weltweite Rangliste zeigt YouTube direkt beim Spiel an (nach Punkten).",
    "lb.unavailable": "Die weltweite Rangliste gibt es in der Online-Version des Spiels.",
    "lb.readonly": "Du siehst die weltweite Liste. Eigene L\xE4ufe erscheinen hier, sobald du zum Mitspielen eingeladen bist.",
    "lb.error": "Die Rangliste ist gerade nicht erreichbar. Versuch es gleich noch mal.",
    "lb.example": "Beispieldaten (lokaler Testmodus)",
    "menu.board": "Bestenliste",
    "over.boardRank": "Platz {n} deiner besten L\xE4ufe!",
    "settings.title": "EINSTELLUNGEN",
    "settings.music": "Musik",
    "settings.sfx": "Effekte",
    "settings.haptics": "Vibration",
    "settings.shake": "Bildschirmwackeln",
    "settings.controls": "Steuerung",
    "settings.controls.twin": "Laufen links",
    "settings.controls.twinR": "Laufen rechts",
    "settings.controls.one": "\xDCberall",
    "settings.controls.twinHelp": "Linke H\xE4lfte wischen = laufen \xB7 rechte H\xE4lfte tippen = springen",
    "settings.controls.twinRHelp": "Rechte H\xE4lfte wischen = laufen \xB7 linke H\xE4lfte tippen = springen",
    "settings.controls.oneHelp": "Irgendwo ziehen = laufen \xB7 tippen = springen \xB7 halten = springt von selbst",
    "settings.autoJump": "Auto-Sprung",
    "settings.language": "Sprache",
    "settings.lang.auto": "Automatisch",
    "settings.reset": "Fortschritt zur\xFCcksetzen",
    "settings.back": "ZUR\xDCCK",
    "settings.on": "An",
    "settings.off": "Aus",
    "confirm.reset": "Wirklich den ganzen Fortschritt l\xF6schen? Das kann nicht r\xFCckg\xE4ngig gemacht werden.",
    "confirm.yes": "JA, L\xD6SCHEN",
    "confirm.no": "ABBRECHEN",
    // Phase 2: progression, wardrobe, missions
    "meta.level": "LV {n}",
    "menu.wardrobe": "Garderobe",
    "menu.progress": "Aufgaben & Erfolge",
    "menu.box": "\xDCberraschungskiste \xF6ffnen",
    "menu.missions": "TAGESAUFGABEN",
    "missions.refreshH": "Neue Aufgaben in {n} Std.",
    "missions.refreshM": "Neue Aufgaben in {n} Min.",
    "missions.done": "Erledigt",
    "mission.floor": "Erreiche Etage {n}",
    "mission.combo": "Schaffe eine {n}er-Kombo",
    "mission.score": "Hol {n} Punkte in einem Lauf",
    "mission.coinsRun": "Sammle {n} M\xFCnzen in einem Lauf",
    "mission.coinsDay": "Sammle heute {n} M\xFCnzen",
    "mission.runs": "Spiele {n} Runden",
    "mission.walls": "Pralle {n}\xD7 von der Wand ab",
    "mission.floorsDay": "Klettere heute {n} Etagen",
    "mission.fever": "Erreiche {n}\xD7 FEVER",
    "mission.world": "Erreiche Welt {n}",
    "popup.mission": "AUFGABE ERLEDIGT!",
    "popup.medal": "{medal}-MEDAILLE!",
    "medal.bronze": "BRONZE",
    "medal.silver": "SILBER",
    "medal.gold": "GOLD",
    "medal.diamond": "DIAMANT",
    "over.coins": "M\xDCNZEN",
    "over.toMedal": "Nur noch {n} Etagen bis {medal}!",
    "over.toMedalOne": "Nur noch 1 Etage bis {medal}!",
    "over.levelUp": "LEVEL {n}!",
    "over.coinsPlus": "+{n} M\xFCnzen",
    "over.newItem": "Neu: {item}",
    "over.box": "\xDCBERRASCHUNGSKISTE!",
    "over.openBox": "\xD6FFNEN",
    "over.achievement": "Erfolg: {name}",
    "over.medal": "{medal}-Medaille",
    "over.xp": "+{n} XP",
    "wardrobe.title": "GARDEROBE",
    "cat.color": "Farben",
    "cat.hat": "H\xFCte",
    "cat.trail": "Spuren",
    "cat.jump": "Spr\xFCnge",
    "cat.pose": "Posen",
    "rarity.common": "Gew\xF6hnlich",
    "rarity.rare": "Selten",
    "rarity.epic": "Episch",
    "rarity.legendary": "Legend\xE4r",
    "wardrobe.equip": "ANLEGEN",
    "wardrobe.equipped": "ANGELEGT",
    "wardrobe.buy": "KAUFEN \xB7 {n}",
    "wardrobe.needCoins": "Noch {n} M\xFCnzen n\xF6tig",
    "wardrobe.lockLevel": "Ab Level {n}",
    "wardrobe.lockAch": "Erfolg: {name}",
    "wardrobe.lockBox": "Nur aus \xDCberraschungskisten",
    "wardrobe.owned": "{n}/{total} gesammelt",
    "wardrobe.hintTrail": "Die Spur siehst du w\xE4hrend einer Kombo.",
    "wardrobe.hintPose": "Die Pose zeigt dein Held beim Rekord und beim Level-Up.",
    "buy.confirm": "{item} f\xFCr {n} M\xFCnzen kaufen?",
    "buy.yes": "KAUFEN",
    "buy.no": "ABBRECHEN",
    "buy.done": "Gekauft!",
    "progress.title": "FORTSCHRITT",
    "progress.missions": "AUFGABEN",
    "progress.achievements": "ERFOLGE",
    "progress.medals": "Medaillen \xB7 Klassisch",
    "progress.streak": "Login-Serie: {n} Tage",
    "progress.unlocked": "{n}/{total} freigeschaltet",
    "streak.title": "TAGESBONUS",
    "streak.day": "Tag {n}",
    "streak.claim": "ABHOLEN",
    "streak.count": "{n}-Tage-Serie!",
    "streak.hint": "Komm morgen wieder, die Belohnung w\xE4chst!",
    "streak.box": "+ Kiste",
    "box.title": "\xDCBERRASCHUNGSKISTE",
    "box.tap": "Tippen zum \xD6ffnen",
    "box.coins": "{n} M\xFCnzen",
    "box.allOwned": "Du hast schon alles gesammelt!",
    "box.equip": "ANLEGEN",
    "box.continue": "WEITER",
    "box.new": "NEU!",
    "toast.achievement": "ERFOLG!",
    "coins.label": "M\xFCnzen",
    "ach.first_run": "Erster Aufstieg",
    "ach.first_run.d": "Beende deine erste Runde",
    "ach.runs_25": "Stammgast",
    "ach.runs_25.d": "Spiele 25 Runden",
    "ach.runs_100": "Turmbewohner",
    "ach.runs_100.d": "Spiele 100 Runden",
    "ach.floor_25": "Bonbon-Bezwinger",
    "ach.floor_25.d": "Erreiche Etage 25",
    "ach.floor_50": "Neon-L\xE4ufer",
    "ach.floor_50.d": "Erreiche Etage 50",
    "ach.floor_100": "Hundert hoch",
    "ach.floor_100.d": "Erreiche Etage 100",
    "ach.floor_200": "Himmelsst\xFCrmer",
    "ach.floor_200.d": "Erreiche Etage 200",
    "ach.combo_10": "Kombo-Starter",
    "ach.combo_10.d": "Schaffe eine 10er-Kombo",
    "ach.combo_25": "Legend\xE4r",
    "ach.combo_25.d": "Schaffe eine 25er-Kombo",
    "ach.combo_40": "G\xF6ttlich",
    "ach.combo_40.d": "Schaffe eine 40er-Kombo",
    "ach.fever_1": "Fieberhaft",
    "ach.fever_1.d": "Erreiche den FEVER-Modus",
    "ach.fever_25": "Dauerfieber",
    "ach.fever_25.d": "Erreiche 25\xD7 FEVER",
    "ach.coins_100": "Sparschwein",
    "ach.coins_100.d": "Sammle 100 M\xFCnzen",
    "ach.coins_1000": "Schatzmeister",
    "ach.coins_1000.d": "Sammle 1.000 M\xFCnzen",
    "ach.walls_100": "Flipper",
    "ach.walls_100.d": "Pralle 100\xD7 von der Wand ab",
    "ach.score_5000": "Punktej\xE4ger",
    "ach.score_5000.d": "Hol 5.000 Punkte in einem Lauf",
    "ach.score_20000": "Highscore-Held",
    "ach.score_20000.d": "Hol 20.000 Punkte in einem Lauf",
    "ach.world_5": "Astronaut",
    "ach.world_5.d": "Erreiche das Weltall",
    "ach.streak_7": "Treue Seele",
    "ach.streak_7.d": "Spiele 7 Tage in Folge",
    "ach.missions_10": "Pflichtbewusst",
    "ach.missions_10.d": "Erledige 10 Tagesaufgaben",
    "ach.level_10": "Aufsteiger",
    "ach.level_10.d": "Erreiche Level 10",
    "ach.collector_15": "Sammler",
    "ach.collector_15.d": "Sammle 15 Gegenst\xE4nde",
    "item.color.classic": "Klassik",
    "item.color.mint": "Minze",
    "item.color.cherry": "Kirsche",
    "item.color.ocean": "Ozean",
    "item.color.lime": "Limette",
    "item.color.grape": "Traube",
    "item.color.midnight": "Mitternacht",
    "item.color.bubblegum": "Kaugummi",
    "item.color.lava": "Lava",
    "item.color.panda": "Panda",
    "item.color.galaxy": "Galaxie",
    "item.color.gold": "Gold",
    "item.color.rainbow": "Regenbogen",
    "item.color.de": "Deutschland",
    "item.color.jp": "Japan",
    "item.color.br": "Brasilien",
    "item.color.us": "USA",
    "item.color.fr": "Frankreich",
    "item.color.it": "Italien",
    "item.color.es": "Spanien",
    "item.color.tr": "T\xFCrkei",
    "item.color.gb": "Gro\xDFbritannien",
    "item.color.pl": "Polen",
    "item.hat.none": "Ohne",
    "item.hat.cap": "Kappe",
    "item.hat.party": "Partyhut",
    "item.hat.flower": "Blume",
    "item.hat.beanie": "M\xFCtze",
    "item.hat.headphones": "Kopfh\xF6rer",
    "item.hat.shades": "Sonnenbrille",
    "item.hat.wizard": "Zauberhut",
    "item.hat.tophat": "Zylinder",
    "item.hat.horns": "H\xF6rner",
    "item.hat.propeller": "Propellerm\xFCtze",
    "item.hat.crown": "Krone",
    "item.hat.halo": "Heiligenschein",
    "item.trail.rainbow": "Regenbogen",
    "item.trail.fire": "Feuer",
    "item.trail.ice": "Eis",
    "item.trail.neon": "Neon",
    "item.trail.stars": "Sternenstaub",
    "item.trail.gold": "Gold",
    "item.jump.dust": "Staub",
    "item.jump.stars": "Sterne",
    "item.jump.hearts": "Herzen",
    "item.jump.sparks": "Funken",
    "item.jump.ring": "Druckwelle",
    "item.jump.confetti": "Konfetti",
    "item.pose.cheer": "Jubel",
    "item.pose.wave": "Winken",
    "item.pose.dance": "Tanz",
    "item.pose.flex": "Muskeln",
    "item.pose.spin": "Pirouette",
    "item.pose.flip": "Salto",
    // Phase 3: modes, bot, daily tower
    "mode.classic": "KLASSISCH",
    "mode.daily": "TAGESTURM",
    "mode.bot": "GEGEN BOT",
    "bot.easy": "LEICHT",
    "bot.medium": "MITTEL",
    "bot.pro": "PROFI",
    "bot.label": "BOT",
    "bot.vs": "BOT: {level}",
    "bot.goal": "Klettere h\xF6her als der Bot!",
    "bot.passed": "BOT \xDCBERHOLT DICH!",
    "bot.youPassed": "DU HAST DEN BOT \xDCBERHOLT!",
    "bot.crash": "BOT ABGEST\xDCRZT!",
    "bot.crashSub": "Etage {n} \u2013 \xFCberbiete sie!",
    "bot.win": "SIEG!",
    "bot.winSub": "Du hast den Bot geschlagen!",
    "daily.popup": "TAGESTURM",
    "daily.sub": "Heute f\xFCr alle gleich",
    "menu.recordDaily": "HEUTE",
    "menu.dailyNone": "Noch kein Versuch heute",
    "menu.botWins": "SIEGE GEGEN DEN BOT",
    "menu.botWinsValue": "Leicht {e} \xB7 Mittel {m} \xB7 Profi {p}",
    "over.win": "SIEG!",
    "over.lose": "DER BOT WAR BESSER!",
    "over.you": "DU",
    "over.bot": "BOT",
    "over.botBonus": "+{n} Sieg-Bonus",
    "over.botGoal": "Der Bot kam bis Etage {n} \u2013 fast geschafft!",
    "lb.dailyNote": "Heutiger Tagesturm",
    "progress.medalsMode": "Medaillen \xB7 {mode}",
    "mission.bot": "Besiege den Bot \u201E{n}\u201C",
    "mission.daily": "Spiele {n}\xD7 den Tagesturm",
    "ach.bot_easy": "Bot-B\xE4ndiger",
    "ach.bot_easy.d": "Besiege den leichten Bot",
    "ach.bot_medium": "Maschinenst\xFCrmer",
    "ach.bot_medium.d": "Besiege den mittleren Bot",
    "ach.bot_pro": "Mensch schl\xE4gt Maschine",
    "ach.bot_pro.d": "Besiege den Profi-Bot",
    "ach.daily_7": "Turm des Tages",
    "ach.daily_7.d": "Spiele den Tagesturm an 7 Tagen",
    "item.color.robot": "Roboter"
  };

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/ui/lang/en.js
  var en_default = {
    "loading": "LOADING \u2026",
    "menu.play": "PLAY",
    "menu.record": "BEST",
    "menu.recordValue": "Floor {floor} \xB7 {score} pts",
    "menu.noRecord": "No record yet \u2013 go for it!",
    "menu.settings": "Settings",
    "menu.mode.classic": "CLASSIC",
    "hud.floor": "FLOOR",
    "hud.score": "SCORE",
    "hud.combo": "COMBO",
    "hud.fever": "FEVER!",
    "hud.record": "YOUR BEST",
    "hud.ghost": "GHOST",
    "shout.good": "GOOD!",
    "shout.super": "SUPER!",
    "shout.insane": "INSANE!",
    "shout.legendary": "LEGENDARY!",
    "shout.godlike": "GODLIKE!",
    "combo.end": "COMBO {n}!",
    "popup.newRecord": "NEW RECORD!",
    "popup.fogIn": "FOG IN {n}",
    "popup.fog": "THE FOG RISES!",
    "popup.fever": "FEVER!",
    "world.label": "WORLD {n}",
    "world.candy": "CANDY TOWER",
    "world.neon": "NEON CITY",
    "world.lava": "LAVA CORE",
    "world.ice": "ICE PEAK",
    "world.space": "OUTER SPACE",
    "tut.move.touch": "Swipe left side: run",
    "tut.move.touchR": "Swipe right side: run",
    "tut.move.one": "Drag anywhere: run",
    "tut.move.keys": "\u2190 \u2192 run",
    "tut.jump.touch": "Tap right side: jump",
    "tut.jump.touchR": "Tap left side: jump",
    "tut.jump.one": "Tap: jump \xB7 hold: jumps by itself",
    "tut.jump.auto": "Jumps by itself \u2013 just steer",
    "tut.jump.keys": "SPACE: jump",
    "tut.runup": "Run-up = higher!",
    "tut.combo": "2+ floors = combo!",
    "tut.fog": "Climb away from the fog!",
    "tip.wall": "Walls bounce you back with speed",
    "tip.brake": "Steer against to brake",
    "tip.ring": "Keep jumping before the ring runs out",
    "tip.fever": "Combo 15+: FEVER!",
    "tip.record": "The line shows your best",
    "keys.hint": "\u2190 \u2192 / A D run \xB7 SPACE jump \xB7 ESC pause",
    "pause.title": "PAUSED",
    "pause.resume": "RESUME",
    "pause.restart": "RESTART",
    "pause.menu": "MENU",
    "pause.settings": "SETTINGS",
    "over.title": "CAUGHT BY THE FOG!",
    "over.score": "SCORE",
    "over.floor": "FLOOR",
    "over.combo": "BEST COMBO",
    "over.comboShort": "COMBO",
    "over.time": "TIME",
    "over.newRecord": "NEW RECORD!",
    "over.toRecord": "Only {n} floors to your record!",
    "over.toRecordOne": "Only 1 floor to your record!",
    "over.again": "AGAIN",
    "offer.title": "KEEP CLIMBING?",
    "offer.floor": "FLOOR",
    "offer.text": "Back to floor {n}. The fog waits a moment.",
    "offer.yes": "CONTINUE",
    "offer.yesSub": "with a short ad",
    "offer.no": "RESULTS",
    "offer.noSub": "without an ad",
    "offer.back": "KEEP CLIMBING!",
    "ad.double": "COINS \xD72",
    "ad.doubleSub": "Watch ad: +{n}",
    "ad.doubled": "COINS DOUBLED!",
    "ad.none": "NO REWARD",
    "ad.noneSub": "The ad was not available or was closed early.",
    "over.menu": "MENU",
    "lb.title": "LEADERBOARD",
    "lb.me": "MY RUNS",
    "lb.world": "WORLDWIDE",
    "lb.byFloor": "FLOORS",
    "lb.byScore": "POINTS",
    "lb.floorUnit": "Floor",
    "lb.pointsUnit": "pts",
    "lb.combo": "Combo {n}",
    "lb.you": "YOU",
    "lb.player": "Player",
    "lb.today": "today",
    "lb.older": "earlier",
    "lb.empty": "No runs yet \u2013 play a round!",
    "lb.worldEmpty": "Nobody here yet. Play a round and be the first!",
    "lb.loading": "Loading \u2026",
    "lb.yourRank": "Your rank: {n}",
    "lb.notRanked": "You are not on this list yet.",
    "lb.youtube": "YouTube shows the worldwide ranking right next to the game (by points).",
    "lb.unavailable": "The worldwide ranking is available in the online version of the game.",
    "lb.readonly": "You can see the worldwide list. Your runs appear here once you are invited to play along.",
    "lb.error": "The leaderboard cannot be reached right now. Try again in a moment.",
    "lb.example": "Example data (local test mode)",
    "menu.board": "Leaderboard",
    "over.boardRank": "Rank {n} of your best runs!",
    "settings.title": "SETTINGS",
    "settings.music": "Music",
    "settings.sfx": "Sound effects",
    "settings.haptics": "Vibration",
    "settings.shake": "Screen shake",
    "settings.controls": "Controls",
    "settings.controls.twin": "Run on left",
    "settings.controls.twinR": "Run on right",
    "settings.controls.one": "Anywhere",
    "settings.controls.twinHelp": "Swipe left half = run \xB7 tap right half = jump",
    "settings.controls.twinRHelp": "Swipe right half = run \xB7 tap left half = jump",
    "settings.controls.oneHelp": "Drag anywhere = run \xB7 tap = jump \xB7 hold = jumps by itself",
    "settings.autoJump": "Auto jump",
    "settings.language": "Language",
    "settings.lang.auto": "Automatic",
    "settings.reset": "Reset progress",
    "settings.back": "BACK",
    "settings.on": "On",
    "settings.off": "Off",
    "confirm.reset": "Really delete all progress? This cannot be undone.",
    "confirm.yes": "YES, DELETE",
    "confirm.no": "CANCEL",
    // Phase 2: progression, wardrobe, missions
    "meta.level": "LV {n}",
    "menu.wardrobe": "Wardrobe",
    "menu.progress": "Missions & achievements",
    "menu.box": "Open surprise box",
    "menu.missions": "DAILY MISSIONS",
    "missions.refreshH": "New missions in {n} h",
    "missions.refreshM": "New missions in {n} min",
    "missions.done": "Done",
    "mission.floor": "Reach floor {n}",
    "mission.combo": "Land a {n}-floor combo",
    "mission.score": "Score {n} points in one run",
    "mission.coinsRun": "Collect {n} coins in one run",
    "mission.coinsDay": "Collect {n} coins today",
    "mission.runs": "Play {n} rounds",
    "mission.walls": "Bounce off the walls {n}\xD7",
    "mission.floorsDay": "Climb {n} floors today",
    "mission.fever": "Reach FEVER {n}\xD7",
    "mission.world": "Reach world {n}",
    "popup.mission": "MISSION COMPLETE!",
    "popup.medal": "{medal} MEDAL!",
    "medal.bronze": "BRONZE",
    "medal.silver": "SILVER",
    "medal.gold": "GOLD",
    "medal.diamond": "DIAMOND",
    "over.coins": "COINS",
    "over.toMedal": "Only {n} floors to {medal}!",
    "over.toMedalOne": "Only 1 floor to {medal}!",
    "over.levelUp": "LEVEL {n}!",
    "over.coinsPlus": "+{n} coins",
    "over.newItem": "New: {item}",
    "over.box": "SURPRISE BOX!",
    "over.openBox": "OPEN",
    "over.achievement": "Achievement: {name}",
    "over.medal": "{medal} medal",
    "over.xp": "+{n} XP",
    "wardrobe.title": "WARDROBE",
    "cat.color": "Colours",
    "cat.hat": "Hats",
    "cat.trail": "Trails",
    "cat.jump": "Jumps",
    "cat.pose": "Poses",
    "rarity.common": "Common",
    "rarity.rare": "Rare",
    "rarity.epic": "Epic",
    "rarity.legendary": "Legendary",
    "wardrobe.equip": "EQUIP",
    "wardrobe.equipped": "EQUIPPED",
    "wardrobe.buy": "BUY \xB7 {n}",
    "wardrobe.needCoins": "{n} more coins needed",
    "wardrobe.lockLevel": "From level {n}",
    "wardrobe.lockAch": "Achievement: {name}",
    "wardrobe.lockBox": "Only from surprise boxes",
    "wardrobe.owned": "{n}/{total} collected",
    "wardrobe.hintTrail": "You see your trail during a combo.",
    "wardrobe.hintPose": "Your hero strikes this pose on records and level-ups.",
    "buy.confirm": "Buy {item} for {n} coins?",
    "buy.yes": "BUY",
    "buy.no": "CANCEL",
    "buy.done": "Bought!",
    "progress.title": "PROGRESS",
    "progress.missions": "MISSIONS",
    "progress.achievements": "ACHIEVEMENTS",
    "progress.medals": "Medals \xB7 Classic",
    "progress.streak": "Login streak: {n} days",
    "progress.unlocked": "{n}/{total} unlocked",
    "streak.title": "DAILY BONUS",
    "streak.day": "Day {n}",
    "streak.claim": "CLAIM",
    "streak.count": "{n}-day streak!",
    "streak.hint": "Come back tomorrow \u2013 the reward grows!",
    "streak.box": "+ Box",
    "box.title": "SURPRISE BOX",
    "box.tap": "Tap to open",
    "box.coins": "{n} coins",
    "box.allOwned": "You already collected everything!",
    "box.equip": "EQUIP",
    "box.continue": "CONTINUE",
    "box.new": "NEW!",
    "toast.achievement": "ACHIEVEMENT!",
    "coins.label": "Coins",
    "ach.first_run": "First climb",
    "ach.first_run.d": "Finish your first round",
    "ach.runs_25": "Regular",
    "ach.runs_25.d": "Play 25 rounds",
    "ach.runs_100": "Tower dweller",
    "ach.runs_100.d": "Play 100 rounds",
    "ach.floor_25": "Candy conqueror",
    "ach.floor_25.d": "Reach floor 25",
    "ach.floor_50": "Neon runner",
    "ach.floor_50.d": "Reach floor 50",
    "ach.floor_100": "One hundred up",
    "ach.floor_100.d": "Reach floor 100",
    "ach.floor_200": "Sky stormer",
    "ach.floor_200.d": "Reach floor 200",
    "ach.combo_10": "Combo starter",
    "ach.combo_10.d": "Land a 10-floor combo",
    "ach.combo_25": "Legendary",
    "ach.combo_25.d": "Land a 25-floor combo",
    "ach.combo_40": "Godlike",
    "ach.combo_40.d": "Land a 40-floor combo",
    "ach.fever_1": "Feverish",
    "ach.fever_1.d": "Reach FEVER mode",
    "ach.fever_25": "Fever forever",
    "ach.fever_25.d": "Reach FEVER 25\xD7",
    "ach.coins_100": "Piggy bank",
    "ach.coins_100.d": "Collect 100 coins",
    "ach.coins_1000": "Treasurer",
    "ach.coins_1000.d": "Collect 1,000 coins",
    "ach.walls_100": "Pinball",
    "ach.walls_100.d": "Bounce off the walls 100\xD7",
    "ach.score_5000": "Point hunter",
    "ach.score_5000.d": "Score 5,000 points in one run",
    "ach.score_20000": "High score hero",
    "ach.score_20000.d": "Score 20,000 points in one run",
    "ach.world_5": "Astronaut",
    "ach.world_5.d": "Reach outer space",
    "ach.streak_7": "Loyal soul",
    "ach.streak_7.d": "Play 7 days in a row",
    "ach.missions_10": "Dutiful",
    "ach.missions_10.d": "Complete 10 daily missions",
    "ach.level_10": "Rising star",
    "ach.level_10.d": "Reach level 10",
    "ach.collector_15": "Collector",
    "ach.collector_15.d": "Collect 15 items",
    "item.color.classic": "Classic",
    "item.color.mint": "Mint",
    "item.color.cherry": "Cherry",
    "item.color.ocean": "Ocean",
    "item.color.lime": "Lime",
    "item.color.grape": "Grape",
    "item.color.midnight": "Midnight",
    "item.color.bubblegum": "Bubblegum",
    "item.color.lava": "Lava",
    "item.color.panda": "Panda",
    "item.color.galaxy": "Galaxy",
    "item.color.gold": "Gold",
    "item.color.rainbow": "Rainbow",
    "item.color.de": "Germany",
    "item.color.jp": "Japan",
    "item.color.br": "Brazil",
    "item.color.us": "USA",
    "item.color.fr": "France",
    "item.color.it": "Italy",
    "item.color.es": "Spain",
    "item.color.tr": "Turkey",
    "item.color.gb": "Great Britain",
    "item.color.pl": "Poland",
    "item.hat.none": "None",
    "item.hat.cap": "Cap",
    "item.hat.party": "Party hat",
    "item.hat.flower": "Flower",
    "item.hat.beanie": "Beanie",
    "item.hat.headphones": "Headphones",
    "item.hat.shades": "Shades",
    "item.hat.wizard": "Wizard hat",
    "item.hat.tophat": "Top hat",
    "item.hat.horns": "Horns",
    "item.hat.propeller": "Propeller cap",
    "item.hat.crown": "Crown",
    "item.hat.halo": "Halo",
    "item.trail.rainbow": "Rainbow",
    "item.trail.fire": "Fire",
    "item.trail.ice": "Ice",
    "item.trail.neon": "Neon",
    "item.trail.stars": "Stardust",
    "item.trail.gold": "Gold",
    "item.jump.dust": "Dust",
    "item.jump.stars": "Stars",
    "item.jump.hearts": "Hearts",
    "item.jump.sparks": "Sparks",
    "item.jump.ring": "Shockwave",
    "item.jump.confetti": "Confetti",
    "item.pose.cheer": "Cheer",
    "item.pose.wave": "Wave",
    "item.pose.dance": "Dance",
    "item.pose.flex": "Flex",
    "item.pose.spin": "Pirouette",
    "item.pose.flip": "Backflip",
    // Phase 3: modes, bot, daily tower
    "mode.classic": "CLASSIC",
    "mode.daily": "DAILY",
    "mode.bot": "VS BOT",
    "bot.easy": "EASY",
    "bot.medium": "MEDIUM",
    "bot.pro": "PRO",
    "bot.label": "BOT",
    "bot.vs": "BOT: {level}",
    "bot.goal": "Climb higher than the bot!",
    "bot.passed": "THE BOT PASSED YOU!",
    "bot.youPassed": "YOU PASSED THE BOT!",
    "bot.crash": "BOT CRASHED!",
    "bot.crashSub": "Floor {n} \u2013 beat it!",
    "bot.win": "VICTORY!",
    "bot.winSub": "You beat the bot!",
    "daily.popup": "DAILY TOWER",
    "daily.sub": "The same for everyone today",
    "menu.recordDaily": "TODAY",
    "menu.dailyNone": "No attempt today yet",
    "menu.botWins": "WINS VS BOT",
    "menu.botWinsValue": "Easy {e} \xB7 Medium {m} \xB7 Pro {p}",
    "over.win": "VICTORY!",
    "over.lose": "THE BOT WON!",
    "over.you": "YOU",
    "over.bot": "BOT",
    "over.botBonus": "+{n} victory bonus",
    "over.botGoal": "The bot reached floor {n} \u2013 so close!",
    "lb.dailyNote": "Today's daily tower",
    "progress.medalsMode": "Medals \xB7 {mode}",
    "mission.bot": "Beat the {n} bot",
    "mission.daily": "Play the daily tower {n}\xD7",
    "ach.bot_easy": "Bot tamer",
    "ach.bot_easy.d": "Beat the easy bot",
    "ach.bot_medium": "Machine breaker",
    "ach.bot_medium.d": "Beat the medium bot",
    "ach.bot_pro": "Human beats machine",
    "ach.bot_pro.d": "Beat the pro bot",
    "ach.daily_7": "Tower of the day",
    "ach.daily_7.d": "Play the daily tower on 7 days",
    "item.color.robot": "Robot"
  };

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/ui/i18n.js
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
  function formatTime(seconds) {
    const s = Math.floor(seconds);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/systems/dates.js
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
  function msUntilTomorrow(now = /* @__PURE__ */ new Date()) {
    const t2 = new Date(now);
    t2.setHours(24, 0, 0, 0);
    return t2 - now;
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/core/bot.js
  var BOT_LEVELS = {
    easy: {
      rank: 1,
      speed: 0.55,
      end: [
        30,
        50
      ],
      hop: [
        1,
        2
      ],
      pause: 0.18,
      reward: 30,
      color: "#3ddc84"
    },
    medium: {
      rank: 2,
      speed: 0.9,
      end: [
        70,
        110
      ],
      hop: [
        1,
        3
      ],
      pause: 0.1,
      reward: 80,
      color: "#ff9f1c"
    },
    pro: {
      rank: 3,
      speed: 1.35,
      end: [
        140,
        200
      ],
      hop: [
        2,
        3
      ],
      pause: 0.05,
      reward: 200,
      color: "#ff3d5a"
    }
  };
  var BOT_LEVEL_IDS = Object.keys(BOT_LEVELS);
  function createBot(level2, seed) {
    const cfg = BOT_LEVELS[level2] || BOT_LEVELS.medium;
    const rng = createRng(`bot:${seed}:${level2}`);
    return {
      level: BOT_LEVELS[level2] ? level2 : "medium",
      cfg,
      rng,
      end: rng.int(cfg.end[0], cfg.end[1]),
      floor: 0,
      x: WIDTH / 2 + 60,
      y: 0,
      vx: 0,
      vy: 0,
      state: "wait",
      wait: 1.2,
      t: 0,
      hop: null,
      time: 0
    };
  }
  function startHop(b, tower, events) {
    const { cfg, rng } = b;
    const n = rng.int(cfg.hop[0], cfg.hop[1]);
    const to = Math.min(b.end, b.floor + n);
    const p = tower.get(to);
    const toX = p.x + p.w * rng.range(0.25, 0.75);
    const climbed = Math.max(1, to - b.floor);
    b.hop = {
      from: b.floor,
      to,
      fromX: b.x,
      fromY: b.y,
      toX,
      toY: p.y,
      dur: Math.max(0.45, climbed / cfg.speed * 0.8),
      arc: 36 + climbed * 22
    };
    b.state = "hop";
    b.t = 0;
    events.push({
      kind: "botJump",
      from: b.floor,
      to
    });
  }
  function stepBot(b, tower, dt, events) {
    b.time += dt;
    if (b.state === "wait") {
      b.vx = 0;
      b.vy = 0;
      b.wait -= dt;
      if (b.wait <= 0) startHop(b, tower, events);
      return;
    }
    if (b.state === "hop") {
      const h2 = b.hop;
      b.t += dt;
      const k = Math.min(1, b.t / h2.dur);
      const px = b.x, py = b.y;
      b.x = h2.fromX + (h2.toX - h2.fromX) * k;
      b.y = h2.fromY + (h2.toY - h2.fromY) * k + Math.sin(k * Math.PI) * h2.arc;
      b.vx = (b.x - px) / dt;
      b.vy = (b.y - py) / dt;
      if (k >= 1) {
        b.floor = h2.to;
        b.y = h2.toY;
        events.push({
          kind: "botLand",
          floor: b.floor
        });
        if (b.floor >= b.end) {
          b.state = "crash";
          b.t = 0;
          b.vy = 380;
          b.vx = (b.x > WIDTH / 2 ? -1 : 1) * 140;
          events.push({
            kind: "botCrash",
            floor: b.floor
          });
        } else {
          b.state = "wait";
          b.wait = b.rng.chance(b.cfg.pause) ? b.rng.range(0.6, 1.3) : b.rng.range(0.05, 0.22);
        }
      }
      return;
    }
    if (b.state === "crash") {
      b.t += dt;
      b.vy -= GRAVITY * dt;
      b.x = Math.max(14, Math.min(WIDTH - 14, b.x + b.vx * dt));
      b.y += b.vy * dt;
      if (b.t > 2.5) b.state = "gone";
    }
  }
  var botFinalFloor = (b) => b.state === "crash" || b.state === "gone" ? b.end : b.floor;

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/systems/progression.js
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
  function runXp(s) {
    if (!(s.floor > 0)) return 0;
    return Math.max(5, s.floor * 2 + Math.round((s.comboScore || 0) / 25) + (s.coinCount || 0) * 3 + (s.newRecord ? 25 : 0));
  }
  var levelCoins = (lvl) => 25 + 5 * lvl;
  var MEDALS = [
    {
      tier: 1,
      key: "bronze",
      floor: 25,
      coins: 50,
      color: "#e0915a"
    },
    {
      tier: 2,
      key: "silver",
      floor: 50,
      coins: 100,
      color: "#dfe6ef"
    },
    {
      tier: 3,
      key: "gold",
      floor: 100,
      coins: 250,
      color: "#ffd84d"
    },
    {
      tier: 4,
      key: "diamond",
      floor: 200,
      coins: 600,
      color: "#7ff4ff"
    }
  ];
  var medalTier = (floor) => MEDALS.reduce((t2, m) => floor >= m.floor ? m.tier : t2, 0);
  var nextMedal = (tier) => MEDALS[tier] || null;
  var MISSION_TYPES = {
    floor: {
      mode: "max",
      stat: "floor",
      targets: [
        20,
        35,
        55,
        80
      ]
    },
    combo: {
      mode: "max",
      stat: "bestCombo",
      targets: [
        6,
        10,
        15,
        22
      ]
    },
    score: {
      mode: "max",
      stat: "score",
      targets: [
        500,
        1200,
        2500,
        5e3
      ]
    },
    coinsRun: {
      mode: "max",
      stat: "coinCount",
      targets: [
        6,
        12,
        20,
        30
      ]
    },
    coinsDay: {
      mode: "sum",
      stat: "coinCount",
      targets: [
        20,
        40,
        70,
        110
      ]
    },
    runs: {
      mode: "sum",
      stat: "runs",
      targets: [
        3,
        4,
        5,
        7
      ]
    },
    walls: {
      mode: "sum",
      stat: "wallBounces",
      targets: [
        10,
        20,
        30,
        45
      ]
    },
    floorsDay: {
      mode: "sum",
      stat: "floor",
      targets: [
        60,
        120,
        200,
        300
      ]
    },
    fever: {
      mode: "sum",
      stat: "fevers",
      targets: [
        1,
        1,
        2,
        3
      ]
    },
    world: {
      mode: "max",
      stat: "world",
      targets: [
        1,
        1,
        2,
        3
      ]
    },
    bot: {
      mode: "max",
      stat: "botWin",
      targets: [
        1,
        2,
        2,
        3
      ]
    },
    daily: {
      mode: "sum",
      stat: "dailyRuns",
      targets: [
        1,
        1,
        2,
        3
      ]
    }
  };
  var EXCLUSIVE = [
    [
      "coinsRun",
      "coinsDay"
    ],
    [
      "floor",
      "floorsDay",
      "world"
    ]
  ];
  function generateMissions(date, lvl = 1) {
    const rng = createRng("missions:" + date);
    const tier = Math.min(3, Math.floor((lvl - 1) / 6));
    const types = Object.keys(MISSION_TYPES);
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
      coins: 30 + tier * 15,
      xp: 50 + tier * 25
    }));
  }
  function missionValue(m, run) {
    const t2 = MISSION_TYPES[m.type];
    if (!t2) return m.progress;
    const v = run[t2.stat] || 0;
    return t2.mode === "max" ? Math.max(m.progress, v) : m.progress + v;
  }
  function liveCompleted(missions, run) {
    return missions.filter((m) => !m.done && m.type !== "runs" && missionValue(m, run) >= m.target);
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
  var A = (id, value, target, coins, item2) => ({
    id,
    value,
    target,
    coins,
    item: item2
  });
  var ACHIEVEMENTS = [
    A("first_run", (d) => d.stats.runs, 1, 20),
    A("runs_25", (d) => d.stats.runs, 25, 100),
    A("runs_100", (d) => d.stats.runs, 100, 300),
    A("floor_25", (d) => d.records.classic.floor, 25, 50),
    A("floor_50", (d) => d.records.classic.floor, 50, 100),
    A("floor_100", (d) => d.records.classic.floor, 100, 200, "color.gold"),
    A("floor_200", (d) => d.records.classic.floor, 200, 500),
    A("combo_10", (d) => d.stats.bestCombo, 10, 50),
    A("combo_25", (d) => d.stats.bestCombo, 25, 200, "pose.flip"),
    A("combo_40", (d) => d.stats.bestCombo, 40, 400, "hat.crown"),
    A("fever_1", (d) => d.stats.fevers, 1, 50),
    A("fever_25", (d) => d.stats.fevers, 25, 250),
    A("coins_100", (d) => d.stats.coins, 100, 50),
    A("coins_1000", (d) => d.stats.coins, 1e3, 300),
    A("walls_100", (d) => d.stats.wallBounces, 100, 80),
    A("score_5000", (d) => d.records.classic.score, 5e3, 150),
    A("score_20000", (d) => d.records.classic.score, 2e4, 400, "trail.gold"),
    A("world_5", (d) => d.stats.bestWorld, 4, 300),
    A("streak_7", (d) => d.streak.best, 7, 200, "hat.halo"),
    A("missions_10", (d) => d.stats.missions, 10, 150),
    A("level_10", (d) => levelFromXp(d.profile.xp).level, 10, 200),
    A("collector_15", (d) => d.cosmetics.owned.length, 15, 200),
    A("bot_easy", (d) => d.records.bot.wins.easy, 1, 50),
    A("bot_medium", (d) => d.records.bot.wins.medium, 1, 150),
    A("bot_pro", (d) => d.records.bot.wins.pro, 1, 500, "color.robot"),
    A("daily_7", (d) => d.stats.dailyDays, 7, 250)
  ];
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
  var BOX_FALLBACK_COINS = 100;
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
  function applyRun(data, s, today) {
    ensureDaily(data, today);
    const mode = s.mode || "classic";
    const botCfg = mode === "bot" && BOT_LEVELS[s.botLevel];
    s = {
      ...s,
      botWin: botCfg && s.botWon ? botCfg.rank : 0,
      dailyRuns: mode === "daily" ? 1 : 0
    };
    const before = levelFromXp(data.profile.xp);
    const report = {
      runCoins: s.coins || 0,
      coins: s.coins || 0,
      xp: runXp(s),
      xpBefore: data.profile.xp,
      levelBefore: before.level,
      missions: data.daily.missions.map((m) => ({
        ...m
      })),
      missionsDone: [],
      medals: [],
      levelUps: [],
      achievements: [],
      box: false,
      bot: botCfg ? {
        level: s.botLevel,
        won: !!s.botWon,
        bonus: s.botWon ? botCfg.reward : 0
      } : null
    };
    data.wallet.coins += report.runCoins;
    data.stats.coins += report.runCoins;
    data.stats.fevers += s.fevers || 0;
    data.stats.bestWorld = Math.max(data.stats.bestWorld, s.world || 0);
    if (report.bot && report.bot.won) {
      data.wallet.coins += report.bot.bonus;
      report.coins += report.bot.bonus;
      data.stats.botWins++;
    }
    for (const m of commitMissions(data.daily.missions, {
      ...s,
      runs: 1
    })) {
      data.wallet.coins += m.coins;
      report.coins += m.coins;
      report.xp += m.xp;
      data.stats.missions++;
      report.missionsDone.push(m.id);
    }
    report.missionsAfter = data.daily.missions.map((m) => ({
      ...m
    }));
    const tier = medalTier(s.floor);
    const had = data.medals[mode] || 0;
    for (let t2 = had + 1; t2 <= tier; t2++) {
      const m = MEDALS[t2 - 1];
      data.wallet.coins += m.coins;
      report.coins += m.coins;
      report.medals.push(m);
    }
    data.medals[mode] = Math.max(had, tier);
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
  var achievementById = new Map(ACHIEVEMENTS.map((a) => [
    a.id,
    a
  ]));

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/render/preview.js
  var TAU6 = Math.PI * 2;
  var CONFETTI = [
    "#ff4fa3",
    "#2fd4c6",
    "#ffd84d",
    "#8b5cf6",
    "#ffffff"
  ];
  function spawnJumpEffect(particles, id, x, y) {
    switch (id) {
      case "jump.stars":
        particles.burst(x, y + 4, [
          "#ffe066",
          "#ffffff",
          "#ffd84d"
        ], 8, 170, 3);
        break;
      case "jump.hearts":
        particles.hearts(x, y + 4, 6);
        break;
      case "jump.sparks":
        particles.burst(x, y + 4, [
          "#7ff4ff",
          "#ffffff",
          "#3fa9ff"
        ], 10, 280, 2);
        break;
      case "jump.ring":
        particles.ring(x, y + 2, "#ffffff");
        particles.ring(x, y + 2, "#7ff4ff");
        break;
      case "jump.confetti":
        particles.burst(x, y + 10, CONFETTI, 14, 210, 1);
        break;
      default:
        particles.dust(x, y, 0.2, "rgba(255,255,255,0.8)");
    }
  }
  function createPreview(canvas, getLook, opts = {}) {
    const ctx = canvas.getContext("2d");
    const anim = createCharacterAnim();
    const parts = createParticles(90);
    const trail = [];
    const hop = opts.hop !== false;
    let raf = 0, last = 0, running = false;
    let x = 0, y = 0, vy = 0, t2 = 0, nextHop = 0.5, hops = 0, poseTimer = opts.poseEvery || 0;
    let W = 1, H2 = 1, dpr = 1, k = 1;
    function resize() {
      const r = canvas.getBoundingClientRect();
      W = Math.max(1, r.width);
      H2 = Math.max(1, r.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H2 * dpr);
      k = Math.min(H2 / (hop ? 100 : 62), W / 60);
    }
    const ground = () => H2 - Math.max(8, H2 * 0.08);
    const toX = (wx) => W / 2 + wx * k;
    const toY = (wy) => ground() - wy * k;
    function step2(dt) {
      t2 += dt;
      const look = getLook();
      let vx = 0;
      if (hop) {
        if (y <= 0 && vy <= 0) {
          y = 0;
          nextHop -= dt;
          if (nextHop <= 0 && anim.cheer <= 0) {
            vy = 330;
            animJump(anim, 560);
            spawnJumpEffect(parts, look.jump, x, 0);
            hops++;
            nextHop = 1.05;
          }
        } else {
          vy -= 900 * dt;
          y += vy * dt;
          if (y <= 0) {
            y = 0;
            vy = 0;
            animLand(anim, 420);
            parts.dust(x, 0, 0.3, "rgba(255,255,255,0.7)");
            if (hops % 3 === 0) anim.cheer = CHEER_TIME;
          }
        }
        x = Math.sin(t2 * 1.3) * 16;
        vx = Math.cos(t2 * 1.3) * 21;
      }
      if (opts.poseEvery) {
        poseTimer -= dt;
        if (poseTimer <= 0) {
          poseTimer = opts.poseEvery;
          anim.cheer = CHEER_TIME;
        }
      }
      updateAnim(anim, dt, vx, vy, y <= 0);
      parts.update(dt);
      trail.unshift(x, y + 18);
      if (trail.length > 36) trail.length = 36;
    }
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H2);
      const look = getLook();
      ctx.fillStyle = "rgba(15,0,30,0.32)";
      ctx.beginPath();
      ctx.ellipse(toX(x), toY(0) + 2, 16 * k * Math.max(0.5, 1 - y / 160), 4 * k, 0, 0, TAU6);
      ctx.fill();
      if (hop && look.trail && y > 4) {
        const n = trail.length / 2;
        ctx.lineCap = "round";
        for (let i = 1; i < n; i++) {
          const f = 1 - i / n;
          ctx.strokeStyle = trailColor(look.trail, i, n, t2, 0.75 * f);
          ctx.lineWidth = 10 * f * k;
          ctx.beginPath();
          ctx.moveTo(toX(trail[(i - 1) * 2]), toY(trail[(i - 1) * 2 + 1]));
          ctx.lineTo(toX(trail[i * 2]), toY(trail[i * 2 + 1]));
          ctx.stroke();
        }
      }
      drawCharacter(ctx, toX(x), toY(y), k, anim, look);
      parts.draw(ctx, toX, toY, k);
    }
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1e3 || 0);
      last = now;
      step2(dt);
      draw();
      if (running) raf = requestAnimationFrame(frame);
    }
    return {
      start() {
        if (running) return;
        running = true;
        resize();
        last = performance.now();
        raf = requestAnimationFrame(frame);
      },
      stop() {
        running = false;
        cancelAnimationFrame(raf);
      },
      cheer() {
        anim.cheer = CHEER_TIME;
      },
      resize
    };
  }
  function star2(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rr = i % 2 ? r * 0.45 : r;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
  }
  function heart(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.9);
    ctx.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.7, y - s * 1.3, x, y - s * 0.45);
    ctx.bezierCurveTo(x + s * 0.7, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9);
    ctx.fill();
  }
  function jumpIcon(ctx, id, w, h2) {
    const cx = w / 2, cy = h2 / 2, s = Math.min(w, h2);
    switch (id) {
      case "jump.stars":
        ctx.fillStyle = "#ffe066";
        star2(ctx, cx, cy - s * 0.05, s * 0.22);
        ctx.fillStyle = "#ffffff";
        star2(ctx, cx - s * 0.25, cy + s * 0.15, s * 0.1);
        star2(ctx, cx + s * 0.26, cy + s * 0.12, s * 0.12);
        break;
      case "jump.hearts":
        ctx.fillStyle = "#ff4f8b";
        heart(ctx, cx, cy, s * 0.16);
        ctx.fillStyle = "#ff8fd0";
        heart(ctx, cx - s * 0.24, cy + s * 0.14, s * 0.08);
        heart(ctx, cx + s * 0.24, cy + s * 0.1, s * 0.09);
        break;
      case "jump.sparks":
        ctx.strokeStyle = "#7ff4ff";
        ctx.lineWidth = s * 0.05;
        ctx.lineCap = "round";
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * TAU6;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * s * 0.12, cy + Math.sin(a) * s * 0.12);
          ctx.lineTo(cx + Math.cos(a) * s * 0.32, cy + Math.sin(a) * s * 0.32);
          ctx.stroke();
        }
        break;
      case "jump.ring":
        ctx.lineWidth = s * 0.05;
        for (const [r, c] of [
          [
            0.34,
            "#7ff4ff"
          ],
          [
            0.22,
            "#ffffff"
          ]
        ]) {
          ctx.strokeStyle = c;
          ctx.beginPath();
          ctx.ellipse(cx, cy, s * r, s * r * 0.4, 0, 0, TAU6);
          ctx.stroke();
        }
        break;
      case "jump.confetti":
        CONFETTI.forEach((c, i) => {
          ctx.fillStyle = c;
          ctx.save();
          ctx.translate(cx + Math.cos(i * 1.3) * s * 0.25, cy + Math.sin(i * 2.1) * s * 0.2);
          ctx.rotate(i);
          ctx.fillRect(-s * 0.06, -s * 0.03, s * 0.12, s * 0.06);
          ctx.restore();
        });
        break;
      default:
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        for (const [dx, dy, r] of [
          [
            -0.2,
            0.1,
            0.1
          ],
          [
            0,
            0.04,
            0.14
          ],
          [
            0.2,
            0.1,
            0.1
          ]
        ]) {
          ctx.beginPath();
          ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, TAU6);
          ctx.fill();
        }
    }
  }
  function drawThumb(canvas, item2, look) {
    const r = canvas.getBoundingClientRect();
    const W = Math.max(1, r.width), H2 = Math.max(1, r.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H2 * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H2);
    if (item2.cat === "trail") {
      ctx.lineCap = "round";
      const n = 14;
      for (let i = 0; i < n; i++) {
        const t0 = i / n, t1 = (i + 1) / n;
        const p = (tt) => [
          W * 0.12 + tt * W * 0.76,
          H2 * 0.62 - Math.sin(tt * Math.PI) * H2 * 0.32
        ];
        const [x0, y0] = p(t0), [x1, y1] = p(t1);
        ctx.strokeStyle = trailColor(item2.id, n - i, n, 0.8, 0.95);
        ctx.lineWidth = H2 * 0.18 * (0.35 + 0.65 * t1);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      return;
    }
    if (item2.cat === "jump") {
      jumpIcon(ctx, item2.id, W, H2);
      return;
    }
    const anim = createCharacterAnim();
    if (item2.cat === "pose") {
      anim.cheer = CHEER_TIME * (item2.id === "pose.flip" ? 0.75 : 0.5);
      anim.time = 0.4;
    }
    const k = Math.min(H2 / (item2.cat === "hat" ? 62 : 52), W / 40);
    drawCharacter(ctx, W / 2, H2 - H2 * 0.06, k, anim, look || DEFAULT_SKIN);
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/ui/meta.js
  function h(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }
  var coinIcon = () => h("i", "coin");
  var itemName = (id) => t("item." + id);
  var achName = (id) => t("ach." + id);
  var BOT_NAMES = [
    "easy",
    "medium",
    "pro"
  ];
  function missionText(m) {
    if (m.type === "bot") return t("mission.bot", {
      n: t("bot." + BOT_NAMES[m.target - 1])
    });
    return t("mission." + m.type, {
      n: m.type === "world" ? m.target + 1 : formatNumber(m.target)
    });
  }
  function refreshText() {
    const ms = msUntilTomorrow();
    const hours = Math.floor(ms / 36e5);
    return hours >= 1 ? t("missions.refreshH", {
      n: hours
    }) : t("missions.refreshM", {
      n: Math.max(1, Math.ceil(ms / 6e4))
    });
  }
  function bar(fraction, cls = "bar") {
    const b = h("span", cls);
    const fill = h("i");
    fill.style.width = Math.round(Math.max(0, Math.min(1, fraction)) * 100) + "%";
    b.append(fill);
    return b;
  }
  function lockText(it) {
    const u = it.unlock;
    if (u.type === "level") return t("wardrobe.lockLevel", {
      n: u.level
    });
    if (u.type === "achievement") return t("wardrobe.lockAch", {
      name: achName(u.id)
    });
    if (u.type === "box") return t("wardrobe.lockBox");
    return "";
  }
  function createMetaUI(root, { handlers, show }) {
    const data = () => handlers.data();
    const sound = (name) => handlers.sound?.(name);
    root.insertAdjacentHTML("beforeend", `
  <section class="screen wardrobe" data-screen="wardrobe" hidden>
    <div class="screen-head">
      <h2 class="title small" data-i18n="wardrobe.title"></h2>
      <div class="coin-pill"><i class="coin"></i><b class="coins-val">0</b></div>
    </div>
    <div class="wardrobe-stage"><canvas id="wardrobePreview"></canvas></div>
    <div class="item-info">
      <div class="ii-text"><b id="wiName"></b><small id="wiRarity"></small></div>
      <button class="btn btn-primary btn-sm" id="wiAction"></button>
    </div>
    <p class="ii-hint" id="wiHint"></p>
    <div class="segmented cat-tabs" id="catTabs">
      ${CATEGORIES.map((c) => `<button data-cat="${c}" data-i18n="cat.${c}"></button>`).join("")}
    </div>
    <div class="item-grid" id="itemGrid"></div>
    <p class="owned-count" id="ownedCount"></p>
    <button class="btn btn-primary" data-action="back" data-i18n="settings.back"></button>
  </section>

  <section class="screen progress" data-screen="progress" hidden>
    <h2 class="title small" data-i18n="progress.title"></h2>
    <div class="segmented" id="progressTabs">
      <button data-ptab="missions" data-i18n="progress.missions"></button>
      <button data-ptab="achievements" data-i18n="progress.achievements"></button>
    </div>
    <div class="progress-card" id="progressCard"></div>
    <button class="btn btn-primary" data-action="back" data-i18n="settings.back"></button>
  </section>

  <div class="modal-layer" id="modal" hidden><div class="modal-box" id="modalBox" role="dialog" aria-modal="true"></div></div>
  <div class="toasts" id="toasts" aria-live="polite"></div>`);
    const $ = (s) => root.querySelector(s);
    let wardrobeCat = "color";
    let selected = null;
    let progressTab = "missions";
    let modalClose = null;
    const wardrobePreview = createPreview($("#wardrobePreview"), () => selected ? lookWith(data().cosmetics, selected) : lookOf(data().cosmetics), {
      hop: true
    });
    let overPreview = null;
    function setCoins(value, animate = false) {
      for (const el of root.querySelectorAll(".coins-val")) {
        if (!animate) {
          el.textContent = formatNumber(value);
          continue;
        }
        const from = Number(el.dataset.v || 0);
        const start = performance.now();
        const stepAnim = (now) => {
          const k = Math.min(1, (now - start) / 700);
          el.textContent = formatNumber(from + (value - from) * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(stepAnim);
        };
        requestAnimationFrame(stepAnim);
      }
      for (const el of root.querySelectorAll(".coins-val")) el.dataset.v = value;
    }
    function toast(title, text, color2 = "#ffd84d") {
      const el = h("div", "toast");
      el.style.setProperty("--c", color2);
      el.append(h("b", "", title), h("span", "", text));
      $("#toasts").append(el);
      setTimeout(() => el.classList.add("out"), 2600);
      setTimeout(() => el.remove(), 3100);
    }
    function toastAchievements(list = []) {
      list.forEach((a, i) => setTimeout(() => {
        toast(t("toast.achievement"), `${achName(a.id)} \xB7 +${a.coins}`, "#7dff8a");
        sound("mission");
      }, 400 + i * 900));
    }
    function openModal(build, onClose) {
      const box = $("#modalBox");
      box.replaceChildren();
      build(box);
      $("#modal").hidden = false;
      modalClose = onClose || null;
      box.querySelector(".btn-primary")?.focus({
        preventScroll: true
      });
    }
    function closeModal() {
      if ($("#modal").hidden) return false;
      $("#modal").hidden = true;
      const cb = modalClose;
      modalClose = null;
      cb?.();
      return true;
    }
    $("#modal").addEventListener("click", (e) => {
      if (e.target.id === "modal") closeModal();
    });
    function renderMenu() {
      const d = data();
      const lv = levelFromXp(d.profile.xp);
      const bar1 = $("#menuBar");
      if (bar1) {
        bar1.replaceChildren();
        const pill = h("button", "level-pill");
        pill.dataset.action = "progress";
        pill.append(h("b", "", t("meta.level", {
          n: lv.level
        })), bar(lv.into / lv.need, "xp"));
        const coins = h("button", "coin-pill");
        coins.dataset.action = "wardrobe";
        coins.append(coinIcon(), h("b", "coins-val", formatNumber(d.wallet.coins)));
        bar1.append(pill, coins);
      }
      const card = $("#menuMissions");
      if (card) {
        card.replaceChildren();
        const head = h("span", "mc-head");
        head.append(h("span", "", t("menu.missions")), h("small", "", refreshText()));
        card.append(head);
        for (const m of d.daily.missions) {
          const row = h("span", "mission" + (m.done ? " done" : ""));
          row.append(h("span", "m-text", missionText(m)));
          if (m.done) row.append(h("span", "m-check", "\u2713"));
          else row.append(bar(m.progress / m.target), h("span", "m-val", `${formatNumber(m.progress)}/${formatNumber(m.target)}`));
          card.append(row);
        }
      }
      const boxBtn = $("#menuBox");
      if (boxBtn) {
        boxBtn.hidden = d.boxes.pending <= 0;
        boxBtn.querySelector("b").textContent = d.boxes.pending;
      }
      setCoins(d.wallet.coins);
    }
    function renderWardrobe() {
      const d = data();
      const c = d.cosmetics;
      for (const b of $("#catTabs").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.cat === wardrobeCat));
      const grid = $("#itemGrid");
      grid.replaceChildren();
      const items = itemsIn(wardrobeCat).slice().sort((a, b) => (a.unlock.type === "default" ? -1 : 0) - (b.unlock.type === "default" ? -1 : 0) || RARITIES.indexOf(a.rarity) - RARITIES.indexOf(b.rarity));
      const base = lookOf(c);
      for (const it of items) {
        const owned = c.owned.includes(it.id);
        const tile = h("button", `tile r-${it.rarity}`);
        tile.dataset.item = it.id;
        tile.style.setProperty("--rc", RARITY_COLOR[it.rarity]);
        if (owned) tile.classList.add("owned");
        else tile.classList.add("locked");
        if (c.equipped[it.cat] === it.id) tile.classList.add("equipped");
        if (selected === it.id) tile.classList.add("selected");
        const cv = h("canvas");
        tile.append(cv, h("span", "t-name", itemName(it.id)));
        if (!owned) {
          const badge = h("span", "t-badge");
          if (it.unlock.type === "coins") badge.append(coinIcon(), document.createTextNode(formatNumber(it.unlock.cost)));
          else badge.append(h("i", "lock"));
          tile.append(badge);
        }
        grid.append(tile);
        requestAnimationFrame(() => drawThumb(cv, it, it.cat === "color" || it.cat === "hat" ? lookWith(c, it.id) : base));
      }
      const total = ITEMS.length;
      $("#ownedCount").textContent = t("wardrobe.owned", {
        n: c.owned.length,
        total
      });
      renderItemInfo();
      setCoins(d.wallet.coins);
    }
    function renderItemInfo() {
      const d = data();
      const c = d.cosmetics;
      const id = selected || c.equipped[wardrobeCat];
      const it = itemById.get(id);
      const action = $("#wiAction");
      $("#wiName").textContent = itemName(id);
      const rar = $("#wiRarity");
      rar.textContent = t("rarity." + it.rarity);
      rar.style.color = RARITY_COLOR[it.rarity];
      let hint = it.cat === "trail" ? t("wardrobe.hintTrail") : it.cat === "pose" ? t("wardrobe.hintPose") : "";
      action.disabled = false;
      action.dataset.do = "";
      if (c.owned.includes(id)) {
        if (c.equipped[it.cat] === id) {
          action.textContent = t("wardrobe.equipped");
          action.disabled = true;
        } else {
          action.textContent = t("wardrobe.equip");
          action.dataset.do = "equip";
        }
      } else if (it.unlock.type === "coins") {
        action.textContent = t("wardrobe.buy", {
          n: formatNumber(it.unlock.cost)
        });
        action.dataset.do = "buy";
        if (d.wallet.coins < it.unlock.cost) {
          action.disabled = true;
          hint = t("wardrobe.needCoins", {
            n: formatNumber(it.unlock.cost - d.wallet.coins)
          });
        }
      } else {
        action.textContent = lockText(it);
        action.disabled = true;
      }
      $("#wiHint").textContent = hint;
    }
    $("#catTabs").addEventListener("click", (e) => {
      const b = e.target.closest("[data-cat]");
      if (!b) return;
      handlers.click?.();
      wardrobeCat = b.dataset.cat;
      selected = null;
      renderWardrobe();
    });
    $("#itemGrid").addEventListener("click", (e) => {
      const tile = e.target.closest("[data-item]");
      if (!tile) return;
      handlers.click?.();
      selected = tile.dataset.item;
      for (const el of $("#itemGrid").querySelectorAll(".tile")) el.classList.toggle("selected", el === tile);
      wardrobePreview.cheer();
      renderItemInfo();
    });
    $("#wiAction").addEventListener("click", () => {
      const id = selected || data().cosmetics.equipped[wardrobeCat];
      const action = $("#wiAction").dataset.do;
      if (action === "equip") {
        handlers.equip(id);
        sound("click");
        renderWardrobe();
      } else if (action === "buy") {
        const it = itemById.get(id);
        openModal((box) => {
          box.append(h("h3", "", t("buy.yes")));
          const cv = h("canvas", "modal-thumb");
          box.append(cv, h("p", "", t("buy.confirm", {
            item: itemName(id),
            n: formatNumber(it.unlock.cost)
          })));
          const yes = h("button", "btn btn-primary", t("buy.yes"));
          const no = h("button", "btn btn-ghost", t("buy.no"));
          yes.onclick = () => {
            const res = handlers.buy(id);
            closeModal();
            if (res.ok) {
              handlers.equip(id);
              sound("buy");
              toast(t("buy.done"), itemName(id), RARITY_COLOR[it.rarity]);
              toastAchievements(res.achievements);
              wardrobePreview.cheer();
              setCoins(data().wallet.coins, true);
            }
            renderWardrobe();
          };
          no.onclick = () => closeModal();
          box.append(yes, no);
          requestAnimationFrame(() => drawThumb(cv, it, it.cat === "color" || it.cat === "hat" ? lookWith(data().cosmetics, id) : lookOf(data().cosmetics)));
        });
      }
    });
    function renderProgress() {
      const d = data();
      for (const b of $("#progressTabs").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.ptab === progressTab));
      const card = $("#progressCard");
      card.replaceChildren();
      if (progressTab === "missions") {
        const head = h("div", "p-head");
        head.append(h("b", "", t("progress.streak", {
          n: d.streak.count || 0
        })), h("small", "", refreshText()));
        card.append(head);
        for (const m of d.daily.missions) {
          const row = h("div", "p-mission" + (m.done ? " done" : ""));
          const text = h("div", "pm-text");
          text.append(h("b", "", missionText(m)));
          const reward = h("small", "pm-reward");
          reward.append(coinIcon(), document.createTextNode(` ${m.coins} \xB7 ${t("over.xp", {
            n: m.xp
          })}`));
          text.append(reward);
          row.append(text);
          if (m.done) row.append(h("span", "m-check big", "\u2713"));
          else {
            const right = h("div", "pm-progress");
            right.append(bar(m.progress / m.target), h("small", "", `${formatNumber(m.progress)}/${formatNumber(m.target)}`));
            row.append(right);
          }
          card.append(row);
        }
        return;
      }
      for (const mode of [
        "classic",
        "daily",
        "bot"
      ]) {
        const medals = h("div", "medal-row");
        medals.append(h("small", "medal-title", t("progress.medalsMode", {
          mode: t("mode." + mode)
        })));
        const strip = h("div", "medals");
        for (const m of MEDALS) {
          const got = (d.medals[mode] || 0) >= m.tier;
          const md = h("div", "medal" + (got ? " got" : ""));
          md.style.setProperty("--mc", m.color);
          md.append(h("i"), h("b", "", t("medal." + m.key)), h("small", "", String(m.floor)));
          strip.append(md);
        }
        medals.append(strip);
        card.append(medals);
      }
      const unlockedCount = Object.keys(d.achievements.unlocked).filter((id) => achievementById.has(id)).length;
      card.append(h("p", "p-count", t("progress.unlocked", {
        n: unlockedCount,
        total: ACHIEVEMENTS.length
      })));
      for (const a of ACHIEVEMENTS) {
        const got = !!d.achievements.unlocked[a.id];
        const row = h("div", "ach" + (got ? " got" : ""));
        const icon = h("span", "ach-icon", got ? "\u2605" : "\u2606");
        const text = h("div", "ach-text");
        text.append(h("b", "", achName(a.id)), h("small", "", t("ach." + a.id + ".d")));
        const reward = h("small", "ach-reward");
        reward.append(coinIcon(), document.createTextNode(` ${a.coins}${a.item ? " + " + itemName(a.item) : ""}`));
        text.append(reward);
        row.append(icon, text);
        if (!got) {
          const v = Math.min(a.target, a.value(d) || 0);
          const right = h("div", "pm-progress");
          right.append(bar(v / a.target), h("small", "", `${formatNumber(v)}/${formatNumber(a.target)}`));
          row.append(right);
        }
        card.append(row);
      }
    }
    $("#progressTabs").addEventListener("click", (e) => {
      const b = e.target.closest("[data-ptab]");
      if (!b) return;
      handlers.click?.();
      progressTab = b.dataset.ptab;
      renderProgress();
    });
    function openStreak(status) {
      openModal((box) => {
        box.classList.add("streak-box");
        box.append(h("h3", "", t("streak.title")), h("p", "streak-count", t("streak.count", {
          n: status.count
        })));
        const days = h("div", "streak-days");
        STREAK_REWARDS.forEach((coins, i) => {
          const day = i + 1;
          const tile = h("div", "day" + (day < status.day ? " past" : day === status.day ? " today" : ""));
          tile.append(h("small", "", t("streak.day", {
            n: day
          })));
          const v = h("b");
          v.append(coinIcon(), document.createTextNode(String(coins)));
          tile.append(v);
          if (day === 7) tile.append(h("span", "gift-mini", t("streak.box")));
          days.append(tile);
        });
        box.append(days);
        const claim = h("button", "btn btn-primary", `${t("streak.claim")} \xB7 +${status.coins}`);
        claim.onclick = () => {
          const res = handlers.claimStreak();
          sound("buy");
          closeModal();
          if (res) {
            setCoins(data().wallet.coins, true);
            toastAchievements(res.achievements);
          }
          renderMenu();
        };
        box.append(claim, h("small", "streak-hint", t("streak.hint")));
      });
    }
    function openBoxModal(onDone) {
      openModal((box) => {
        box.classList.add("box-modal");
        box.append(h("h3", "", t("box.title")));
        const gift = h("button", "gift");
        gift.setAttribute("aria-label", t("box.tap"));
        gift.append(h("span", "gift-lid"), h("span", "gift-base"));
        const hint = h("p", "gift-hint", t("box.tap"));
        box.append(gift, hint);
        let opening = false;
        gift.onclick = () => {
          if (opening) return;
          opening = true;
          gift.classList.add("shake");
          [
            0,
            300,
            600
          ].forEach((d) => setTimeout(() => sound("boxShake"), d));
          setTimeout(() => {
            const res = handlers.openBox();
            gift.remove();
            hint.remove();
            if (!res) {
              closeModal();
              return;
            }
            const reveal = h("div", "reveal");
            if (res.item) {
              const it = res.item;
              sound("boxOpen:" + RARITIES.indexOf(it.rarity));
              const cv = h("canvas", "modal-thumb big");
              reveal.style.setProperty("--rc", RARITY_COLOR[it.rarity]);
              reveal.append(h("span", "new-badge", t("box.new")), cv, h("b", "", itemName(it.id)));
              const r = h("small", "", t("rarity." + it.rarity));
              r.style.color = RARITY_COLOR[it.rarity];
              reveal.append(r);
              box.append(reveal);
              requestAnimationFrame(() => drawThumb(cv, it, it.cat === "color" || it.cat === "hat" ? lookWith(data().cosmetics, it.id) : lookOf(data().cosmetics)));
              const equip2 = h("button", "btn btn-primary", t("box.equip"));
              equip2.onclick = () => {
                handlers.equip(it.id);
                closeModal();
              };
              const cont = h("button", "btn btn-ghost", t("box.continue"));
              cont.onclick = () => closeModal();
              box.append(equip2, cont);
            } else {
              sound("buy");
              const v = h("b", "reveal-coins");
              v.append(coinIcon(), document.createTextNode(t("box.coins", {
                n: res.coins
              })));
              reveal.append(h("p", "", t("box.allOwned")), v);
              box.append(reveal);
              const cont = h("button", "btn btn-primary", t("box.continue"));
              cont.onclick = () => closeModal();
              box.append(cont);
            }
            toastAchievements(res.achievements);
            setCoins(data().wallet.coins, true);
          }, 900);
        };
      }, () => {
        renderMenu();
        onDone?.();
      });
    }
    function showReport(report) {
      const d = data();
      const details = $("#overDetails");
      details.replaceChildren();
      if (report.result && report.result.bot) {
        const b = report.result.bot;
        const vs = h("div", "vs-row" + (b.won ? " won" : " lost"));
        const you = h("div", "vs-side you");
        you.append(h("small", "", t("over.you")), h("b", "", String(report.result.floor)));
        const mid = h("span", "vs-mid", ":");
        const them = h("div", "vs-side bot");
        them.append(h("small", "", `${t("over.bot")} \xB7 ${t("bot." + b.level)}`), h("b", "", String(b.botFloor)));
        vs.append(you, mid, them);
        details.append(vs);
      }
      const xpRow = h("div", "xp-row");
      const lvLabel = h("b", "xp-level", t("meta.level", {
        n: report.levelBefore
      }));
      const xpBar = bar(0, "xp-bar");
      const xpGain = h("small", "xp-gain", t("over.xp", {
        n: report.xp
      }));
      xpRow.append(lvLabel, xpBar, xpGain);
      details.append(xpRow);
      const missions = h("div", "over-missions");
      const rows = report.missions.map((m, i) => {
        const after = report.missionsAfter[i];
        const row = h("div", "mission" + (m.done ? " done" : ""));
        row.append(h("span", "m-text", missionText(m)));
        if (m.done) row.append(h("span", "m-check", "\u2713"));
        else {
          const b = bar(m.progress / m.target);
          row.append(b, h("span", "m-val", `${formatNumber(after.progress)}/${formatNumber(after.target)}`));
          row._bar = b.firstChild;
          row._to = after.progress / after.target;
          row._done = after.done;
          row._coins = after.coins;
        }
        missions.append(row);
        return row;
      });
      details.append(missions);
      const chips = h("div", "chips");
      for (const m of report.medals) {
        const c = h("span", "chip medal-chip", t("over.medal", {
          medal: t("medal." + m.key)
        }));
        c.style.setProperty("--c", m.color);
        chips.append(c);
      }
      for (const a of report.achievements) chips.append(h("span", "chip ach-chip", t("over.achievement", {
        name: achName(a.id)
      })));
      if (report.bot && report.bot.won) {
        const c = h("span", "chip ach-chip");
        c.append(coinIcon(), document.createTextNode(" " + t("over.botBonus", {
          n: report.bot.bonus
        })));
        chips.append(c);
      }
      if (report.coins > report.runCoins) {
        const c = h("span", "chip coin-chip");
        c.append(coinIcon(), document.createTextNode(" " + t("over.coinsPlus", {
          n: formatNumber(report.coins)
        })));
        chips.append(c);
      }
      details.append(chips);
      const levelBox = h("div", "levelups");
      details.append(levelBox);
      setTimeout(() => {
        rows.forEach((row, i) => {
          if (!row._bar) return;
          setTimeout(() => {
            row._bar.style.width = Math.round(row._to * 100) + "%";
            if (row._done) setTimeout(() => {
              row.classList.add("done", "just-done");
              row.replaceChildren(h("span", "m-text", row.firstChild.textContent), h("span", "m-check", `\u2713 +${row._coins}`));
              sound("mission");
            }, 450);
          }, i * 180);
        });
      }, 700);
      const start = performance.now() + 1100;
      const from = report.xpBefore, to = report.xpAfter;
      let shown = report.levelBefore;
      const stepXp = (now) => {
        const k = Math.max(0, Math.min(1, (now - start) / 1300));
        const cur = from + (to - from) * (1 - Math.pow(1 - k, 2));
        const lv = levelFromXp(cur);
        xpBar.firstChild.style.width = Math.round(lv.into / lv.need * 100) + "%";
        if (lv.level > shown) {
          shown = lv.level;
          lvLabel.textContent = t("meta.level", {
            n: shown
          });
          const info = report.levelUps.find((l) => l.level === shown);
          const box = h("div", "levelup");
          box.append(h("b", "", t("over.levelUp", {
            n: shown
          })));
          const parts = [];
          if (info) {
            parts.push(t("over.coinsPlus", {
              n: info.coins
            }));
            for (const it of info.items) parts.push(t("over.newItem", {
              item: itemName(it.id)
            }));
          }
          box.append(h("small", "", parts.join(" \xB7 ")));
          levelBox.replaceChildren(box);
          sound("levelUp");
          overPreview?.cheer();
        }
        if (k < 1) requestAnimationFrame(stepXp);
        else setCoins(data().wallet.coins, true);
      };
      requestAnimationFrame(stepXp);
      const boxBtn = $("#overBox");
      boxBtn.hidden = d.boxes.pending <= 0;
      if (report.newRecord || report.levelUps.length) setTimeout(() => overPreview?.cheer(), 300);
      if (report.medals.length) setTimeout(() => sound("medal"), 500);
    }
    function nextGoalText(floor, mode = "classic") {
      const d = data();
      const next = nextMedal(d.medals[mode] || 0);
      if (next && next.floor - floor > 0 && next.floor - floor <= 30) {
        const n = next.floor - floor;
        const medal = t("medal." + next.key);
        return n === 1 ? t("over.toMedalOne", {
          medal
        }) : t("over.toMedal", {
          n,
          medal
        });
      }
      return "";
    }
    function onScreen(name) {
      if (name === "wardrobe") {
        selected = null;
        renderWardrobe();
        wardrobePreview.start();
      } else wardrobePreview.stop();
      if (name === "progress") renderProgress();
      if (name === "menu") renderMenu();
      if (name === "over") {
        if (!overPreview) overPreview = createPreview($("#overHero"), () => lookOf(data().cosmetics), {
          hop: false,
          poseEvery: 3.2
        });
        overPreview.start();
      } else overPreview?.stop();
    }
    return {
      renderMenu,
      renderWardrobe,
      renderProgress,
      onScreen,
      showReport,
      nextGoalText,
      openStreak,
      openBoxModal,
      closeModal,
      toast,
      toastAchievements,
      get modalOpen() {
        return !$("#modal").hidden;
      },
      setProgressTab(tab) {
        progressTab = tab;
      }
    };
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/ui/screens.js
  var GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.5 7.5 0 0 0-1.7-1L15 3h-4l-.4 2.9a7.5 7.5 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.5 7.5 0 0 0 1.7 1L11 21h4l.4-2.9a7.5 7.5 0 0 0 1.7-1l2.5 1 2-3.5zM13 15.5A3.5 3.5 0 1 1 13 8.5a3.5 3.5 0 0 1 0 7z"/></svg>';
  var TROPHY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.9V17h3v3H8v-3h3v-2.1A5 5 0 0 1 8.4 12H8a4 4 0 0 1-4-4V5h3V3zm-1 4v1a2 2 0 0 0 1.3 1.9A10 10 0 0 1 7 7H6zm11 0a10 10 0 0 1-.3 2.9A2 2 0 0 0 18 8V7h-1z"/></svg>';
  var SHIRT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 3l-5 3 2 5 2-1v11h10V10l2 1 2-5-5-3c-.6 1.4-2.1 2.4-4 2.4S8.6 4.4 8 3z"/></svg>';
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/></svg>';
  var GIFT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9h18v4H3zM5 13h14v8H5zM11 9h2v12h-2zM12 9c-1-3-5-5-6-3s3 3 6 3zm0 0c1-3 5-5 6-3s-3 3-6 3z"/></svg>';
  var AD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm5.5 4v8l7-4z"/></svg>';
  var LOGO = "UPDRAFT".split("").map((c, i) => `<span style="--i:${i}">${c}</span>`).join("");
  function template() {
    return `
  <section class="screen menu" data-screen="menu" hidden>
    <div class="menu-bar" id="menuBar"></div>
    <div class="menu-top">
      <div class="logo" aria-label="UPDRAFT">${LOGO}</div>
      <div class="segmented mode-select" id="modeSelect">
        <button data-mode="classic" data-i18n="mode.classic"></button>
        <button data-mode="daily" data-i18n="mode.daily"></button>
        <button data-mode="bot" data-i18n="mode.bot"></button>
      </div>
      <div class="segmented bot-select" id="botSelect" hidden>
        <button data-bot="easy" data-i18n="bot.easy"></button>
        <button data-bot="medium" data-i18n="bot.medium"></button>
        <button data-bot="pro" data-i18n="bot.pro"></button>
      </div>
      <div class="record-card">
        <small id="menuRecordLabel"></small>
        <strong id="menuRecord"></strong>
      </div>
      <button class="missions-card" id="menuMissions" data-action="missions"></button>
    </div>
    <div class="menu-spacer"></div>
    <button class="btn btn-primary btn-xl pulse" data-action="play"><span data-i18n="menu.play"></span></button>
    <div class="menu-row">
      <button class="btn-round gift-btn" id="menuBox" data-action="openBox" data-i18n-label="menu.box" hidden>${GIFT}<b>1</b></button>
      <button class="btn-round" data-action="wardrobe" data-i18n-label="menu.wardrobe">${SHIRT}</button>
      <button class="btn-round" data-action="progress" data-i18n-label="menu.progress">${STAR}</button>
      <button class="btn-round" data-action="board" data-i18n-label="menu.board">${TROPHY}</button>
      <button class="btn-round" data-action="settings" data-i18n-label="menu.settings">${GEAR}</button>
    </div>
  </section>

  <section class="screen pause" data-screen="pause" hidden>
    <h2 class="title" data-i18n="pause.title"></h2>
    <button class="btn btn-primary btn-xl" data-action="resume" data-i18n="pause.resume"></button>
    <button class="btn btn-secondary" data-action="restart" data-i18n="pause.restart"></button>
    <button class="btn btn-secondary" data-action="settings" data-i18n="pause.settings"></button>
    <button class="btn btn-ghost" data-action="menu" data-i18n="pause.menu"></button>
  </section>

  <section class="screen offer" data-screen="offer" hidden>
    <h2 class="title" data-i18n="offer.title"></h2>
    <div class="offer-floor"><small data-i18n="offer.floor"></small><strong id="offerFloor">0</strong></div>
    <p class="offer-text" id="offerText"></p>
    <div class="offer-row">
      <button class="btn btn-offer btn-ad" data-action="continueRun"><b>${AD}<span data-i18n="offer.yes"></span></b><small data-i18n="offer.yesSub"></small></button>
      <button class="btn btn-offer btn-secondary" data-action="declineContinue"><b><span data-i18n="offer.no"></span></b><small data-i18n="offer.noSub"></small></button>
    </div>
  </section>

  <section class="screen over" data-screen="over" hidden>
    <div class="over-info">
    <h2 class="over-title" data-i18n="over.title"></h2>
    <div class="over-hero-row">
      <canvas id="overHero" class="over-hero"></canvas>
      <div class="score-big">
        <div class="badge-record" id="overBadge" hidden data-i18n="over.newRecord"></div>
        <small data-i18n="over.score"></small>
        <strong id="overScore">0</strong>
      </div>
    </div>
    <div class="stats">
      <div><small data-i18n="over.floor"></small><b id="overFloor">0</b></div>
      <div><small data-i18n="over.comboShort"></small><b id="overCombo">0</b></div>
      <div><small data-i18n="over.coins"></small><b id="overCoins">0</b></div>
      <div><small data-i18n="over.time"></small><b id="overTime">0:00</b></div>
    </div>
    <div class="over-details" id="overDetails"></div>
    <p class="goal" id="overGoal"></p>
    </div>
    <div class="over-actions">
    <div class="over-extras">
      <button class="btn btn-box" id="overBox" data-action="openBox" hidden>${GIFT}<span data-i18n="over.box"></span></button>
      <button class="btn btn-double btn-ad" id="overDouble" data-action="doubleCoins" hidden>${AD}<span><b data-i18n="ad.double"></b><small id="overDoubleSub"></small></span></button>
    </div>
    <button class="btn btn-primary btn-xxl" data-action="again" data-i18n="over.again"></button>
    <div class="menu-row">
      <button class="btn btn-ghost" data-action="menu" data-i18n="over.menu"></button>
      <button class="btn-round" data-action="board" data-i18n-label="menu.board">${TROPHY}</button>
    </div>
    </div>
  </section>

  <section class="screen board" data-screen="board" hidden>
    <h2 class="title" data-i18n="lb.title"></h2>
    <div class="segmented board-mode" data-board="mode">
      <button data-value="classic" data-i18n="mode.classic"></button>
      <button data-value="daily" data-i18n="mode.daily"></button>
    </div>
    <div class="segmented board-tabs" data-board="scope">
      <button data-value="me" data-i18n="lb.me"></button>
      <button data-value="world" data-i18n="lb.world"></button>
    </div>
    <div class="segmented board-metric" data-board="metric">
      <button data-value="floor" data-i18n="lb.byFloor"></button>
      <button data-value="score" data-i18n="lb.byScore"></button>
    </div>
    <div class="board-card">
      <ol class="board-list" id="boardList"></ol>
      <p class="board-note" id="boardNote"></p>
    </div>
    <button class="btn btn-primary" data-action="back" data-i18n="settings.back"></button>
  </section>

  <section class="screen settings" data-screen="settings" hidden>
    <h2 class="title" data-i18n="settings.title"></h2>
    <div class="settings-card">
      <label class="row"><span data-i18n="settings.music"></span><input type="range" min="0" max="100" data-setting="music"></label>
      <label class="row"><span data-i18n="settings.sfx"></span><input type="range" min="0" max="100" data-setting="sfx"></label>
      <div class="row"><span data-i18n="settings.haptics"></span><button class="toggle" data-toggle="haptics"></button></div>
      <div class="row"><span data-i18n="settings.shake"></span><button class="toggle" data-toggle="shake"></button></div>
      <div class="row col">
        <span data-i18n="settings.controls"></span>
        <div class="segmented" data-choice="control">
          <button data-value="one" data-i18n="settings.controls.one"></button>
          <button data-value="twin" data-i18n="settings.controls.twin"></button>
          <button data-value="twinR" data-i18n="settings.controls.twinR"></button>
        </div>
        <small class="help" id="controlHelp"></small>
      </div>
      <div class="row"><span data-i18n="settings.autoJump"></span><button class="toggle" data-toggle="autoJump"></button></div>
      <div class="row col">
        <span data-i18n="settings.language"></span>
        <div class="segmented" data-choice="lang">
          <button data-value="auto" data-i18n="settings.lang.auto"></button>
          <button data-value="de">Deutsch</button>
          <button data-value="en">English</button>
        </div>
      </div>
      <button class="btn-danger" data-action="askReset" data-i18n="settings.reset"></button>
    </div>
    <button class="btn btn-primary" data-action="back" data-i18n="settings.back"></button>
  </section>

  <section class="screen confirm" data-screen="confirm" hidden>
    <div class="dialog">
      <p data-i18n="confirm.reset"></p>
      <button class="btn btn-danger-big" data-action="confirmReset" data-i18n="confirm.yes"></button>
      <button class="btn btn-ghost" data-action="cancelReset" data-i18n="confirm.no"></button>
    </div>
  </section>

  <button class="pause-btn" id="pauseBtn" data-action="pause" hidden aria-label="Pause"><i></i><i></i></button>`;
  }
  function createUI(root, handlers) {
    root.insertAdjacentHTML("beforeend", template());
    const $ = (sel) => root.querySelector(sel);
    const meta = createMetaUI(root, {
      handlers,
      show: (name) => show(name)
    });
    let current2 = "loading";
    let returnTo = "menu";
    const board = {
      scope: "me",
      metric: "floor",
      mode: "classic",
      request: 0
    };
    let countAnim = 0;
    let keyboardUser = false;
    root.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action],[data-toggle],[data-choice] button,[data-board] button,[data-mode],[data-bot]");
      if (!btn) return;
      handlers.click?.();
      if (btn.dataset.mode) handlers.setting("mode", btn.dataset.mode);
      else if (btn.dataset.bot) handlers.setting("botLevel", btn.dataset.bot);
      else if (btn.parentElement.dataset.board) {
        board[btn.parentElement.dataset.board] = btn.dataset.value;
        renderBoard();
      } else if (btn.dataset.action) {
        const a = btn.dataset.action;
        if (a === "settings" || a === "board" || a === "wardrobe" || a === "progress" || a === "missions") {
          returnTo = current2;
          if (a === "missions") meta.setProgressTab("missions");
          if (a === "board") board.mode = handlers.data().settings.mode === "daily" ? "daily" : "classic";
          show(a === "missions" ? "progress" : a);
          if (a === "board") renderBoard();
        } else if (a === "openBox") meta.openBoxModal();
        else if (a === "back") show(returnTo);
        else if (a === "askReset") show("confirm");
        else if (a === "cancelReset") show("settings");
        else handlers[a]?.();
      } else if (btn.dataset.toggle) {
        const key = btn.dataset.toggle;
        handlers.setting(key, btn.getAttribute("aria-pressed") !== "true");
      } else {
        const group = btn.parentElement.dataset.choice;
        handlers.setting(group, btn.dataset.value);
      }
    });
    root.addEventListener("input", (e) => {
      const key = e.target.dataset.setting;
      if (key) handlers.setting(key, Number(e.target.value) / 100);
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Tab") keyboardUser = true;
    });
    window.addEventListener("pointerdown", () => {
      keyboardUser = false;
    });
    function show(name) {
      current2 = name;
      for (const s of root.querySelectorAll("[data-screen]")) s.hidden = s.dataset.screen !== name;
      $("#pauseBtn").hidden = name !== "play";
      meta.onScreen(name);
      if (name !== "over") cancelAnimationFrame(countAnim);
      const primary = root.querySelector(`[data-screen="${name}"] .btn-primary`);
      if (primary && keyboardUser) primary.focus({
        preventScroll: true
      });
    }
    function dateLabel(ms) {
      if (!ms) return t("lb.older");
      const d = new Date(ms);
      if (d.toDateString() === (/* @__PURE__ */ new Date()).toDateString()) return t("lb.today");
      return new Intl.DateTimeFormat(languageCode() === "de" ? "de-DE" : "en-US", {
        day: "2-digit",
        month: "2-digit",
        year: "2-digit"
      }).format(d);
    }
    function boardRow(r, rank, world) {
      const li = document.createElement("li");
      if (rank <= 3) li.classList.add("top" + rank);
      if (r.isMe) li.classList.add("me");
      const byScore2 = board.metric === "score";
      const rankEl = document.createElement("span");
      rankEl.className = "rank";
      rankEl.textContent = rank;
      const who = document.createElement("span");
      who.className = "who";
      const name = document.createElement("b");
      name.textContent = world ? r.name || t("lb.player") : dateLabel(r.date);
      if (world && r.isMe) {
        const you = document.createElement("i");
        you.className = "you-badge";
        you.textContent = t("lb.you");
        name.append(" ", you);
      }
      const sub = document.createElement("small");
      const other = byScore2 ? `${t("lb.floorUnit")} ${r.floor}` : `${formatNumber(r.score)} ${t("lb.pointsUnit")}`;
      const parts = [
        other
      ];
      if (r.combo) parts.push(t("lb.combo", {
        n: r.combo
      }));
      if (r.time) parts.push(formatTime(r.time));
      sub.textContent = parts.join(" \xB7 ");
      who.append(name, sub);
      const main = document.createElement("span");
      main.className = "main";
      main.textContent = byScore2 ? formatNumber(r.score) : String(r.floor);
      const unit = document.createElement("small");
      unit.textContent = byScore2 ? t("lb.pointsUnit") : t("lb.floorUnit");
      main.append(unit);
      li.append(rankEl, who, main);
      return li;
    }
    async function renderBoard() {
      for (const group of root.querySelectorAll("[data-board]")) {
        const value = board[group.dataset.board];
        for (const b of group.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.value === value));
      }
      const list = $("#boardList"), note = $("#boardNote");
      const req = ++board.request;
      list.replaceChildren();
      note.textContent = board.scope === "world" ? t("lb.loading") : "";
      const res = await handlers.boardData(board.scope, board.metric, board.mode);
      if (req !== board.request) return;
      const world = board.scope === "world";
      res.rows.forEach((r, i) => list.append(boardRow(r, i + 1, world)));
      let text = "";
      if (!world) text = res.rows.length ? board.mode === "daily" ? t("lb.dailyNote") : "" : t("lb.empty");
      else if (res.status === "youtube") text = t("lb.youtube");
      else if (res.status === "unavailable") text = t("lb.unavailable");
      else if (res.status === "error") text = t("lb.error");
      else {
        const lines = [];
        if (board.mode === "daily") lines.push(t("lb.dailyNote"));
        if (!res.rows.length) lines.push(t("lb.worldEmpty"));
        else lines.push(res.myRank ? t("lb.yourRank", {
          n: res.myRank
        }) : t("lb.notRanked"));
        if (res.status === "readonly") lines.push(t("lb.readonly"));
        if (res.example) lines.push(t("lb.example"));
        text = lines.join("\n");
      }
      note.textContent = text;
    }
    function renderTexts() {
      for (const el of root.querySelectorAll("[data-i18n]")) el.textContent = t(el.dataset.i18n);
      for (const el of root.querySelectorAll("[data-i18n-label]")) el.setAttribute("aria-label", t(el.dataset.i18nLabel));
      const loading = document.querySelector('[data-screen="loading"] small');
      if (loading) loading.textContent = t("loading");
    }
    function setSettings(s) {
      for (const el of root.querySelectorAll("[data-setting]")) el.value = Math.round((s[el.dataset.setting] ?? 0) * 100);
      for (const el of root.querySelectorAll("[data-toggle]")) {
        const on = !!s[el.dataset.toggle];
        el.setAttribute("aria-pressed", String(on));
        el.textContent = t(on ? "settings.on" : "settings.off");
      }
      for (const group of root.querySelectorAll("[data-choice]")) {
        const value = s[group.dataset.choice];
        for (const b of group.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.value === value));
      }
      for (const b of root.querySelectorAll("[data-mode]")) b.setAttribute("aria-pressed", String(b.dataset.mode === s.mode));
      for (const b of root.querySelectorAll("[data-bot]")) b.setAttribute("aria-pressed", String(b.dataset.bot === s.botLevel));
      $("#botSelect").hidden = s.mode !== "bot";
      $("#controlHelp").textContent = t(s.control === "one" ? "settings.controls.oneHelp" : s.control === "twinR" ? "settings.controls.twinRHelp" : "settings.controls.twinHelp");
    }
    function setRecord() {
      const d = handlers.data();
      const mode = d.settings.mode;
      const label2 = $("#menuRecordLabel"), value = $("#menuRecord");
      if (mode === "bot") {
        const w = d.records.bot.wins;
        label2.textContent = t("menu.botWins");
        value.textContent = t("menu.botWinsValue", {
          e: w.easy,
          m: w.medium,
          p: w.pro
        });
      } else if (mode === "daily") {
        const rec = d.records.daily;
        const today = handlers.today();
        label2.textContent = t("menu.recordDaily");
        value.textContent = rec.date === today && rec.floor > 0 ? t("menu.recordValue", {
          floor: rec.floor,
          score: formatNumber(rec.score)
        }) : t("menu.dailyNone");
      } else {
        const rec = d.records.classic;
        label2.textContent = t("menu.record");
        value.textContent = rec.floor > 0 ? t("menu.recordValue", {
          floor: rec.floor,
          score: formatNumber(rec.score)
        }) : t("menu.noRecord");
      }
    }
    function showGameOver(r, tick2, report) {
      show("over");
      const title = root.querySelector(".over-title");
      title.textContent = r.bot ? t(r.bot.won ? "over.win" : "over.lose") : t("over.title");
      title.classList.toggle("win", !!(r.bot && r.bot.won));
      $("#overBadge").hidden = !r.newRecord;
      $("#overFloor").textContent = r.floor;
      $("#overCombo").textContent = r.combo;
      $("#overCoins").textContent = report ? formatNumber(report.runCoins) : "0";
      $("#overTime").textContent = formatTime(r.time);
      let goal = "";
      if (!r.newRecord && r.prevFloor > 0 && r.prevFloor - r.floor <= 25 && r.prevFloor > r.floor) {
        const n = r.prevFloor - r.floor;
        goal = n === 1 ? t("over.toRecordOne") : t("over.toRecord", {
          n
        });
      }
      if (r.rank && (r.rank <= 3 || !goal) && !r.newRecord) goal = t("over.boardRank", {
        n: r.rank
      });
      goal = meta.nextGoalText(r.floor, r.mode) || goal;
      if (r.bot && !r.bot.won && r.bot.botFloor - r.floor <= 15) goal = t("over.botGoal", {
        n: r.bot.botFloor
      });
      $("#overGoal").textContent = goal;
      if (report) meta.showReport({
        ...report,
        newRecord: r.newRecord,
        result: r
      });
      const el = $("#overScore");
      const start = performance.now();
      const dur = Math.min(1100, 400 + r.score / 20);
      let lastTick = 0;
      const stepAnim = (now) => {
        const k = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - k, 3);
        el.textContent = formatNumber(r.score * eased);
        if (now - lastTick > 55 && k < 1) {
          lastTick = now;
          tick2?.();
        }
        if (k < 1) countAnim = requestAnimationFrame(stepAnim);
      };
      el.textContent = "0";
      countAnim = requestAnimationFrame(stepAnim);
    }
    function showOffer(floor) {
      $("#offerFloor").textContent = floor;
      $("#offerText").textContent = t("offer.text", {
        n: floor
      });
      show("offer");
    }
    function showDoubleOffer(coins) {
      $("#overDouble").hidden = !(coins > 0);
      $("#overDoubleSub").textContent = t("ad.doubleSub", {
        n: formatNumber(coins)
      });
    }
    function showDoubled(total) {
      $("#overDouble").hidden = true;
      $("#overCoins").textContent = formatNumber(total);
    }
    return {
      show,
      showOffer,
      showDoubleOffer,
      showDoubled,
      meta,
      back: () => show(returnTo),
      get current() {
        return current2;
      },
      renderTexts,
      setSettings,
      setRecord,
      showGameOver
    };
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/core/tower.js
  var MARGIN = 28;
  var MIN_WIDTH = 150;
  var MAX_SHIFT = 300;
  function baseWidth(i) {
    const difficulty = Math.min(1, i / 90);
    return Math.max(MIN_WIDTH, 236 - difficulty * 76);
  }
  var isWideFloor = (i) => i === 0 || i % WORLD_SIZE === 0;
  var PATTERNS = [
    {
      id: "random",
      weight: 35
    },
    {
      id: "zigzag",
      weight: 25
    },
    {
      id: "stairs",
      weight: 25
    },
    {
      id: "drift",
      weight: 15
    }
  ];
  var coinChance = (i) => Math.min(0.42, 0.16 + i * 25e-4);
  function createTower(seed) {
    const rng = createRng("tower:" + seed);
    const coinRng = createRng("coins:" + seed);
    const list = [];
    let pattern = "random";
    let patternLeft = 0;
    let dir = 1;
    let side = 0;
    function nextPattern() {
      let roll = rng.next() * 100;
      for (const p of PATTERNS) {
        roll -= p.weight;
        if (roll <= 0) return p.id;
      }
      return "random";
    }
    function generate(i) {
      if (isWideFloor(i)) return {
        i,
        x: 0,
        w: WIDTH,
        y: i * GAP,
        cx: WIDTH / 2,
        wide: true
      };
      const prev = list[i - 1];
      const w = Math.round(Math.max(MIN_WIDTH, baseWidth(i) * rng.range(0.92, 1.1)));
      const lo = MARGIN + w / 2;
      const hi = WIDTH - MARGIN - w / 2;
      if (patternLeft <= 0) {
        pattern = nextPattern();
        patternLeft = rng.int(4, 9);
        dir = rng.chance(0.5) ? 1 : -1;
        side = rng.chance(0.5) ? 0 : 1;
      }
      patternLeft--;
      const prevCx = prev.wide ? rng.range(lo, hi) : prev.cx;
      let cx;
      switch (pattern) {
        case "zigzag":
          side = 1 - side;
          cx = side ? rng.range(hi - 70, hi) : rng.range(lo, lo + 70);
          break;
        case "stairs":
          cx = prevCx + dir * rng.range(70, 135);
          if (cx > hi || cx < lo) {
            dir = -dir;
            cx = prevCx + dir * rng.range(70, 135);
          }
          break;
        case "drift":
          cx = prevCx + rng.range(-65, 65);
          break;
        default:
          cx = rng.range(lo, hi);
      }
      cx = Math.max(lo, Math.min(hi, cx));
      if (!prev.wide && Math.abs(cx - prevCx) > MAX_SHIFT) cx = prevCx + Math.sign(cx - prevCx) * MAX_SHIFT;
      cx = Math.max(lo, Math.min(hi, cx));
      const x = Math.round(cx - w / 2);
      return {
        i,
        x,
        w,
        y: i * GAP,
        cx: x + w / 2,
        wide: false
      };
    }
    function coinsFor(p) {
      if (p.i === 0) return [];
      if (p.wide) return [
        -2,
        -1,
        0,
        1,
        2
      ].map((k) => ({
        x: WIDTH / 2 + k * 46,
        y: COIN_HEIGHT + (2 - Math.abs(k)) * 12
      }));
      if (coinRng.next() >= coinChance(p.i)) return [];
      const cx = p.x + p.w * coinRng.range(0.3, 0.7);
      if (coinRng.next() >= 0.25) return [
        {
          x: cx,
          y: COIN_HEIGHT
        }
      ];
      return [
        -1,
        0,
        1
      ].map((k) => ({
        x: Math.max(p.x + 10, Math.min(p.x + p.w - 10, cx + k * 26)),
        y: COIN_HEIGHT + (k === 0 ? 8 : 0)
      }));
    }
    return {
      seed,
      get(i) {
        if (i < 0) return null;
        while (list.length <= i) {
          const p = generate(list.length);
          p.coins = coinsFor(p);
          list.push(p);
        }
        return list[i];
      }
    };
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/core/combo.js
  var SHOUTS = [
    {
      at: 4,
      key: "good"
    },
    {
      at: 8,
      key: "super"
    },
    {
      at: 15,
      key: "insane"
    },
    {
      at: 25,
      key: "legendary"
    },
    {
      at: 40,
      key: "godlike"
    }
  ];
  var comboBonus = (floors) => floors * floors * 2;
  function createCombo() {
    return {
      floors: 0,
      jumps: 0,
      timer: 0,
      level: 0,
      fever: false
    };
  }
  function comboEnd(c, out) {
    if (c.jumps === 0) return 0;
    const valid2 = c.jumps >= 2;
    const bonus = valid2 ? comboBonus(c.floors) : 0;
    out.push({
      kind: "comboEnd",
      floors: c.floors,
      jumps: c.jumps,
      bonus,
      valid: valid2
    });
    if (c.fever) out.push({
      kind: "fever",
      on: false
    });
    c.floors = 0;
    c.jumps = 0;
    c.timer = 0;
    c.level = 0;
    c.fever = false;
    return bonus;
  }
  function comboLand(c, climbed, out) {
    if (climbed >= 2) {
      if (c.timer > 0 && c.jumps > 0) {
        c.floors += climbed;
        c.jumps++;
      } else {
        c.floors = climbed;
        c.jumps = 1;
        c.level = 0;
      }
      c.timer = COMBO_TIME;
      out.push({
        kind: "comboUp",
        floors: c.floors,
        jumps: c.jumps,
        climbed
      });
      while (c.level < SHOUTS.length && c.floors >= SHOUTS[c.level].at) {
        out.push({
          kind: "shout",
          level: c.level,
          key: SHOUTS[c.level].key,
          floors: c.floors
        });
        c.level++;
      }
      if (!c.fever && c.floors >= FEVER_AT) {
        c.fever = true;
        out.push({
          kind: "fever",
          on: true
        });
      }
      return 0;
    }
    return comboEnd(c, out);
  }
  function comboTick(c, dt, out) {
    if (c.timer <= 0) return 0;
    c.timer = Math.max(0, c.timer - dt);
    return c.timer === 0 ? comboEnd(c, out) : 0;
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/core/ghost.js
  var GHOST_DT = 0.1;
  var GHOST_MAX_SAMPLES = 6e3;
  var Y_STEP = 2;
  var Y_MAX = 65535 * Y_STEP;
  var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var B64_INDEX = new Map([
    ...B64
  ].map((c, i) => [
    c,
    i
  ]));
  function bytesToBase64(bytes) {
    let out = "";
    for (let i = 0; i < bytes.length; i += 3) {
      const a = bytes[i], b = bytes[i + 1], c = bytes[i + 2];
      const n = a << 16 | (b ?? 0) << 8 | (c ?? 0);
      out += B64[n >> 18 & 63] + B64[n >> 12 & 63];
      out += b === void 0 ? "=" : B64[n >> 6 & 63];
      out += c === void 0 ? "=" : B64[n & 63];
    }
    return out;
  }
  function base64ToBytes(str) {
    const clean = str.replace(/=+$/, "");
    const bytes = new Uint8Array(Math.floor(clean.length * 3 / 4));
    let o = 0;
    for (let i = 0; i < clean.length; i += 4) {
      const n = B64_INDEX.get(clean[i]) << 18 | (B64_INDEX.get(clean[i + 1]) ?? 0) << 12 | (B64_INDEX.get(clean[i + 2]) ?? 0) << 6 | (B64_INDEX.get(clean[i + 3]) ?? 0);
      if (o < bytes.length) bytes[o++] = n >> 16 & 255;
      if (o < bytes.length) bytes[o++] = n >> 8 & 255;
      if (o < bytes.length) bytes[o++] = n & 255;
    }
    return bytes;
  }
  function encodeGhost(samples) {
    const n = Math.min(GHOST_MAX_SAMPLES, Math.floor(samples.length / 2));
    const bytes = new Uint8Array(n * 3);
    for (let i = 0; i < n; i++) {
      const x = Math.max(0, Math.min(WIDTH, samples[i * 2]));
      const y = Math.max(0, Math.min(Y_MAX, samples[i * 2 + 1]));
      const yv = Math.round(y / Y_STEP);
      bytes[i * 3] = Math.round(x / WIDTH * 255);
      bytes[i * 3 + 1] = yv >> 8;
      bytes[i * 3 + 2] = yv & 255;
    }
    return bytesToBase64(bytes);
  }
  function decodeGhost(str) {
    if (typeof str !== "string" || !str) return null;
    try {
      const bytes = base64ToBytes(str);
      const n = Math.floor(bytes.length / 3);
      if (!n) return null;
      const xs = new Float32Array(n);
      const ys = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        xs[i] = bytes[i * 3] / 255 * WIDTH;
        ys[i] = (bytes[i * 3 + 1] << 8 | bytes[i * 3 + 2]) * Y_STEP;
      }
      return {
        xs,
        ys,
        length: n,
        duration: (n - 1) * GHOST_DT
      };
    } catch {
      return null;
    }
  }
  function sampleGhost(g, t2, out) {
    const f = Math.max(0, t2 / GHOST_DT);
    const i = Math.floor(f);
    if (i >= g.length - 1) {
      out.x = g.xs[g.length - 1];
      out.y = g.ys[g.length - 1];
      out.vx = 0;
      out.done = true;
      return out;
    }
    const k = f - i;
    out.x = g.xs[i] + (g.xs[i + 1] - g.xs[i]) * k;
    out.y = g.ys[i] + (g.ys[i + 1] - g.ys[i]) * k;
    out.vx = (g.xs[i + 1] - g.xs[i]) / GHOST_DT;
    out.vy = (g.ys[i + 1] - g.ys[i]) / GHOST_DT;
    out.done = false;
    return out;
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/core/run.js
  var clamp3 = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  function createRun(opts = {}) {
    const tower = opts.tower || createTower(opts.seed || CLASSIC_SEED);
    return {
      mode: opts.mode || "classic",
      seed: tower.seed,
      tower,
      state: "playing",
      time: 0,
      acc: 0,
      alpha: 0,
      x: WIDTH / 2,
      y: 0,
      vx: 0,
      vy: 0,
      px: WIDTH / 2,
      py: 0,
      ground: 0,
      lastFloor: 0,
      floor: 0,
      highestY: 0,
      coyote: COYOTE,
      buffer: 0,
      jumpLatch: false,
      bounceLock: 0,
      combo: createCombo(),
      score: 0,
      comboScore: 0,
      world: 0,
      recordFloor: opts.recordFloor || 0,
      recordBroken: false,
      fog: {
        active: false,
        warnAt: null,
        y: -FOG_MAX_LAG * 2,
        speed: 0,
        hold: 0
      },
      revives: 0,
      stats: {
        jumps: 0,
        wallBounces: 0,
        bestCombo: 0,
        combos: 0,
        maxClimb: 0,
        fevers: 0
      },
      coins: 0,
      coinCount: 0,
      collected: /* @__PURE__ */ new Set(),
      ghostRec: [],
      nextSample: 0,
      events: [],
      reason: null
    };
  }
  function land(s, p, impact) {
    const ev = s.events;
    s.y = p.y;
    s.vy = 0;
    s.ground = p.i;
    s.coyote = COYOTE;
    const climbed = p.i - s.lastFloor;
    const fresh = Math.max(0, p.i - s.floor);
    let points = 0;
    if (fresh > 0) {
      points = fresh * 10;
      s.score += points;
      s.floor = p.i;
    }
    if (climbed > s.stats.maxClimb) s.stats.maxClimb = climbed;
    ev.push({
      kind: "land",
      floor: p.i,
      climbed,
      fresh,
      points,
      x: s.x,
      y: p.y,
      impact,
      wide: p.wide
    });
    const before = ev.length;
    const bonus = comboLand(s.combo, climbed, ev);
    if (bonus) {
      s.score += bonus;
      s.comboScore += bonus;
    }
    for (let i = before; i < ev.length; i++) {
      if (ev[i].kind === "comboEnd" && ev[i].valid) s.stats.combos++;
      if (ev[i].kind === "fever" && ev[i].on) s.stats.fevers++;
    }
    if (s.combo.jumps >= 2 && s.combo.floors > s.stats.bestCombo) s.stats.bestCombo = s.combo.floors;
    s.lastFloor = p.i;
    if (fresh > 0) {
      const w = worldOf(s.floor);
      if (w > s.world) {
        s.world = w;
        ev.push({
          kind: "world",
          world: w
        });
      }
      if (!s.recordBroken && s.recordFloor > 0 && s.floor > s.recordFloor) {
        s.recordBroken = true;
        ev.push({
          kind: "record",
          floor: s.floor,
          previous: s.recordFloor
        });
      }
    }
  }
  function updateFog(s, dt) {
    const f = s.fog;
    const ev = s.events;
    if (!f.active) {
      f.y = s.highestY - FOG_MAX_LAG * 2;
      if (f.warnAt === null && s.floor >= FOG_START_FLOOR) {
        f.warnAt = s.time + FOG_WARNING;
        ev.push({
          kind: "fogWarning",
          seconds: FOG_WARNING
        });
      }
      if (f.warnAt !== null && s.time >= f.warnAt) {
        f.active = true;
        f.y = s.highestY - FOG_MAX_LAG;
        ev.push({
          kind: "fogStart"
        });
      }
      return;
    }
    f.speed = FOG_BASE_SPEED + Math.min(FOG_EXTRA_SPEED_MAX, s.floor * FOG_SPEED_PER_FLOOR);
    if (f.hold > 0) {
      f.hold = Math.max(0, f.hold - dt);
      f.speed = 0;
    }
    f.y = Math.max(f.y + f.speed * dt, s.highestY - FOG_MAX_LAG);
    if (s.y < f.y - 8) {
      s.state = "lost";
      s.reason = "fog";
      ev.push({
        kind: "lost",
        reason: "fog"
      });
    }
  }
  function collectCoins(s) {
    const cy = s.y + 20;
    const base = Math.floor(s.y / GAP);
    const reach2 = COIN_REACH * COIN_REACH;
    for (let i = Math.max(0, base - 1); i <= base + 1; i++) {
      const p = s.tower.get(i);
      const coins = p && p.coins;
      if (!coins || !coins.length) continue;
      for (let k = 0; k < coins.length; k++) {
        const key = i * 8 + k;
        if (s.collected.has(key)) continue;
        const c = coins[k];
        const dx = c.x - s.x, dy = p.y + c.y - cy;
        if (dx * dx + dy * dy < reach2) {
          s.collected.add(key);
          const value = s.combo.fever ? 2 : 1;
          s.coins += value;
          s.coinCount++;
          s.events.push({
            kind: "coin",
            x: c.x,
            y: p.y + c.y,
            value
          });
        }
      }
    }
  }
  function tick(s, input, dt) {
    const ev = s.events;
    s.px = s.x;
    s.py = s.y;
    s.time += dt;
    const before = ev.length;
    const bonus = comboTick(s.combo, dt, ev);
    if (bonus) {
      s.score += bonus;
      s.comboScore += bonus;
    }
    for (let i = before; i < ev.length; i++) if (ev[i].kind === "comboEnd" && ev[i].valid) s.stats.combos++;
    s.bounceLock = Math.max(0, s.bounceLock - dt);
    s.buffer = Math.max(0, s.buffer - dt);
    if (input.jump && !s.jumpLatch) s.buffer = JUMP_BUFFER;
    s.jumpLatch = !!input.jump;
    if (input.autoJump && s.ground !== null) s.buffer = JUMP_BUFFER;
    if (s.ground !== null) {
      const p = s.tower.get(s.ground);
      if (s.x + FOOT_LEAVE < p.x || s.x - FOOT_LEAVE > p.x + p.w) s.ground = null;
    }
    s.coyote = s.ground !== null ? COYOTE : Math.max(0, s.coyote - dt);
    const onGround = s.ground !== null;
    const steer = clamp3(input.steer || 0, -1, 1);
    if (s.bounceLock === 0) s.vx += steer * (onGround ? GROUND_ACCEL : AIR_ACCEL) * dt;
    const friction = (onGround ? GROUND_FRICTION : AIR_FRICTION) * (1 - Math.abs(steer));
    if (friction > 0) s.vx *= Math.exp(-friction * dt);
    s.vx = clamp3(s.vx, -MAX_SPEED, MAX_SPEED);
    s.x += s.vx * dt;
    if (s.x < WALL || s.x > WIDTH - WALL) {
      const left = s.x < WALL;
      const speed = Math.abs(s.vx);
      s.x = left ? WALL : WIDTH - WALL;
      s.vx = (left ? 1 : -1) * speed * WALL_KEEP;
      s.bounceLock = BOUNCE_LOCK;
      if (speed > 80) s.stats.wallBounces++;
      ev.push({
        kind: "wall",
        side: left ? -1 : 1,
        speed,
        x: s.x,
        y: s.y
      });
    }
    if (s.buffer > 0 && s.coyote > 0) {
      s.vy = jumpPower(s.vx);
      s.ground = null;
      s.coyote = 0;
      s.buffer = 0;
      s.stats.jumps++;
      ev.push({
        kind: "jump",
        power: s.vy,
        x: s.x,
        y: s.y,
        vx: s.vx
      });
    }
    if (s.ground === null) {
      const oldY = s.y;
      s.vy -= GRAVITY * dt;
      s.y += s.vy * dt;
      if (s.vy <= 0) {
        const impact = -s.vy;
        const top = Math.floor(oldY / GAP);
        const bottom = Math.max(0, Math.ceil(s.y / GAP));
        for (let i = top; i >= bottom; i--) {
          const p = s.tower.get(i);
          if (p && oldY >= p.y && s.y <= p.y && s.x + FOOT_LAND > p.x && s.x - FOOT_LAND < p.x + p.w) {
            land(s, p, impact);
            break;
          }
        }
      }
    }
    if (s.y > s.highestY) s.highestY = s.y;
    collectCoins(s);
    updateFog(s, dt);
    if (s.time >= s.nextSample && s.ghostRec.length < GHOST_MAX_SAMPLES * 2) {
      s.ghostRec.push(s.x, s.y);
      s.nextSample += GHOST_DT;
    }
  }
  function step(s, input, frameDt) {
    if (s.state !== "playing") return;
    s.acc += clamp3(frameDt, 0, 0.25);
    while (s.acc >= STEP) {
      tick(s, input, STEP);
      s.acc -= STEP;
      if (s.state !== "playing") {
        s.acc = 0;
        break;
      }
    }
    s.alpha = s.acc / STEP;
  }
  function reviveRun(s) {
    if (s.state !== "lost" || s.revives > 0) return false;
    const p = s.tower.get(s.floor);
    s.revives++;
    s.state = "playing";
    s.reason = null;
    s.x = s.px = p.x + p.w / 2;
    s.y = s.py = p.y;
    s.vx = s.vy = 0;
    s.ground = s.lastFloor = p.i;
    s.highestY = p.y;
    s.coyote = COYOTE;
    s.buffer = 0;
    s.jumpLatch = true;
    s.bounceLock = 0;
    s.acc = 0;
    s.alpha = 0;
    s.combo = createCombo();
    s.fog.y = p.y - FOG_MAX_LAG;
    s.fog.speed = 0;
    s.fog.hold = REVIVE_HOLD;
    s.events.push({
      kind: "revive",
      floor: p.i
    });
    return true;
  }
  function platformUnder(s) {
    for (let i = Math.floor(s.y / GAP); i >= 0; i--) {
      const p = s.tower.get(i);
      if (p && s.x >= p.x && s.x <= p.x + p.w) return p;
    }
    return null;
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/ui/tutorial.js
  var STEPS = [
    "move",
    "jump",
    "runup",
    "combo"
  ];
  var TIPS = [
    "tip.wall",
    "tip.ring",
    "tip.brake",
    "tip.fever",
    "tip.record"
  ];
  function createTutorial({ firstRun, runNumber, device, controlMode, autoJump = () => false }) {
    let i = 0;
    let stepAge = 0;
    let moved = 0;
    let done = !firstRun;
    let tipShown = false;
    let hint = null;
    let override = null;
    function stepText(step2) {
      const dev = device();
      const mode = controlMode();
      const touchKey = mode === "one" ? "one" : mode === "twinR" ? "touchR" : "touch";
      if (step2 === "move") return t(dev === "keyboard" ? "tut.move.keys" : "tut.move." + touchKey);
      if (step2 === "jump") return t(autoJump() ? "tut.jump.auto" : dev === "keyboard" ? "tut.jump.keys" : "tut.jump." + touchKey);
      return t("tut." + step2);
    }
    return {
      get done() {
        return done;
      },
      update(dt, run, events) {
        if (override) {
          override.age += dt;
          if (override.age >= override.life) override = null;
        }
        if (firstRun && events.some((e) => e.kind === "fogWarning")) override = {
          text: t("tut.fog"),
          age: 0,
          life: 3
        };
        if (!done) {
          const step2 = STEPS[i];
          stepAge += dt;
          let complete = false;
          if (step2 === "move") {
            moved += Math.abs(run.vx) * dt;
            complete = moved > 160;
          } else if (step2 === "jump") complete = events.some((e) => e.kind === "jump");
          else if (step2 === "runup") complete = events.some((e) => e.kind === "land" && e.climbed >= 2) || stepAge > 9;
          else if (step2 === "combo") complete = events.some((e) => e.kind === "comboUp" && e.jumps >= 2) || stepAge > 10;
          if (complete) {
            i++;
            stepAge = 0;
            hint = null;
            if (i >= STEPS.length) done = true;
          } else {
            if (!hint || hint.key !== step2) hint = {
              key: step2,
              text: "",
              age: 0,
              life: Infinity
            };
            hint.text = stepText(step2);
            hint.age += dt;
          }
        } else if (!tipShown && runNumber >= 1 && runNumber <= 4 && run.time > 0.8) {
          tipShown = true;
          const k = TIPS[(runNumber - 1) % TIPS.length];
          hint = {
            key: k,
            text: t(k),
            age: 0,
            life: 3.4
          };
        } else if (hint && hint.life !== Infinity) {
          hint.age += dt;
          if (hint.age >= hint.life) hint = null;
        }
        return override || hint;
      }
    };
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/systems/records.js
  var RANKED_MODES = [
    "classic",
    "daily"
  ];
  var dailySeed = (date) => "daily:" + date;
  function emptyDaily(date) {
    return {
      date,
      floor: 0,
      score: 0,
      combo: 0,
      ghost: "",
      runs: []
    };
  }
  function modeRecords(data, mode, today) {
    if (mode === "daily") {
      if (data.records.daily.date !== today) data.records.daily = emptyDaily(today);
      return data.records.daily;
    }
    return data.records[mode] || data.records.classic;
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/systems/ads.js
  var ADS = {
    continueTime: 20,
    continueFloor: 15,
    doubleMinCoins: 5,
    gapSeconds: 180,
    gapRuns: 3,
    tapGuard: 0.5
  };
  var createAdState = () => ({
    busy: false,
    time: 0,
    runs: 0,
    doubled: false,
    rewarded: false
  });
  var adsAvailable = (platform) => !!platform && platform.name !== "standalone";
  var mayContinue = (st, run, botBeaten = false) => !st.busy && run.mode !== "daily" && run.revives === 0 && !botBeaten && run.time >= ADS.continueTime && run.floor >= ADS.continueFloor;
  var mayDouble = (st, result) => !st.busy && !st.doubled && !!result && result.mode !== "daily" && result.coins >= ADS.doubleMinCoins;
  var mayInterstitial = (st, result) => !st.busy && !st.rewarded && !!result && result.mode !== "daily" && !result.newRecord && !(result.bot && result.bot.won) && st.runs >= ADS.gapRuns && st.time >= ADS.gapSeconds;

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/game.js
  var BOT_LOOKS = Object.fromEntries(Object.entries(BOT_LEVELS).map(([id, cfg]) => [
    id,
    {
      body: cfg.color,
      belly: "#ffffff",
      cheek: "#7ff4ff",
      tuft: "#ffffff",
      dark: "#2a1240",
      hat: "hat.shades",
      pose: "pose.flex"
    }
  ]));
  var BURST_COLORS = [
    "#ffd84d",
    "#ff4fa3",
    "#2fd4c6",
    "#ffffff",
    "#8b5cf6"
  ];
  function createGame(deps) {
    const { platform, save, audio, music, sfx, renderer, input, ui, haptics, platformLanguage, leaderboard } = deps;
    const fx = renderer.fx;
    const particles = renderer.particles;
    const settings = () => save.data.settings;
    let state = "menu";
    let run = createRun({
      seed: CLASSIC_SEED
    });
    let ghost = null;
    let ghostMaxY = 0;
    const ghostPos = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      done: false
    };
    let sdkPaused = false;
    let rafId = 0;
    let last = performance.now();
    let displayScore = 0;
    let dyingTime = 0;
    let menuTime = 0;
    let tutorial = null;
    let hint = null;
    let countdownLast = null;
    let groundTime = 0;
    let runNumber = 0;
    const perf = {
      time: 0,
      frames: 0,
      slow: 0,
      low: false
    };
    let labels = {};
    const drawState = {
      stickR: 50
    };
    let look = lookOf(save.data.cosmetics);
    let announcedMedal = 0;
    const announcedMissions = /* @__PURE__ */ new Set();
    let missionCheck = 0;
    let streakPrompted = false;
    let bot = null;
    let botWon = false;
    let botLead = 0;
    let lastOvertake = -10;
    const ads = createAdState();
    let offerTime = 0;
    let lastResult = null;
    let frozen = false;
    let testInput = null;
    function refreshLabels() {
      labels = {
        floor: t("hud.floor"),
        score: t("hud.score"),
        combo: t("hud.combo"),
        fever: t("hud.fever")
      };
    }
    function applySettings() {
      const s = settings();
      audio.setVolumes(s.music, s.sfx);
      fx.shakeEnabled = s.shake;
      setLanguage(resolveLanguage(s.lang, platformLanguage));
      refreshLabels();
      ui.renderTexts();
      ui.setSettings(s);
      ui.setRecord(save.data.records.classic);
    }
    function changeSetting(key, value) {
      const s = settings();
      if (!(key in s)) return;
      s[key] = value;
      applySettings();
      if (key === "haptics" && value) haptics.medium();
      save.save();
    }
    function startRun() {
      audio.unlock();
      const mode = [
        "classic",
        "daily",
        "bot"
      ].includes(settings().mode) ? settings().mode : "classic";
      const today = localDate();
      const rec = modeRecords(save.data, mode, today);
      const seed = mode === "classic" ? CLASSIC_SEED : mode === "daily" ? dailySeed(today) : "bot:" + Date.now();
      run = createRun({
        seed,
        mode,
        recordFloor: mode === "bot" ? 0 : rec.floor
      });
      ghost = mode === "bot" ? null : decodeGhost(rec.ghost);
      bot = mode === "bot" ? createBot(settings().botLevel, seed) : null;
      botWon = false;
      botLead = 0;
      lastOvertake = -10;
      ghostMaxY = 0;
      renderer.resetRun(run);
      input.reset();
      displayScore = 0;
      dyingTime = 0;
      countdownLast = null;
      groundTime = 0;
      hint = null;
      announcedMedal = save.data.medals[mode] || 0;
      announcedMissions.clear();
      missionCheck = 0;
      ensureDaily(save.data, localDate());
      runNumber = save.data.stats.runs;
      tutorial = createTutorial({
        firstRun: !save.data.tutorial.done,
        runNumber,
        device: () => input.device,
        controlMode: () => settings().control,
        autoJump: () => settings().autoJump
      });
      state = "playing";
      renderer.setMenuView(false);
      ui.show("play");
      audio.setPaused(sdkPaused);
      music.setWorldNow(0);
      music.setLevel(1, false);
      if (!sdkPaused) music.start();
      last = performance.now();
      if (mode === "daily") fx.popup(t("daily.popup"), "#7ff4ff", 1.8, 0.3, 0.9, {
        sub: t("daily.sub")
      });
      if (bot) fx.popup(t("bot.vs", {
        level: t("bot." + bot.level)
      }), bot.cfg.color, 1.8, 0.3, 0.9, {
        sub: t("bot.goal")
      });
    }
    function handleBot(e) {
      if (e.kind === "botJump") renderer.botJump();
      else if (e.kind === "botLand") renderer.botLand();
      else if (e.kind === "botCrash") {
        fx.popup(t("bot.crash"), "#ff8a9a", 2.2, 0.3, 0.9, {
          sub: t("bot.crashSub", {
            n: e.floor
          })
        });
        sfx.comboBreak();
        haptics.medium();
      }
    }
    function updateBot(dt) {
      const events = [];
      stepBot(bot, run.tower, dt, events);
      for (const e of events) handleBot(e);
      const climbing = bot.state === "wait" || bot.state === "hop";
      if (climbing) {
        const lead2 = Math.sign(run.floor - bot.floor);
        if (lead2 !== 0 && lead2 !== botLead) {
          if (botLead !== 0 && run.time - lastOvertake > 2.5) {
            lastOvertake = run.time;
            if (lead2 < 0) fx.popup(t("bot.passed"), "#ff8a9a", 1.5, 0.22, 0.8);
            else fx.popup(t("bot.youPassed"), "#7dff8a", 1.5, 0.22, 0.8);
            sfx.mission();
          }
          botLead = lead2;
        }
      }
      if (!botWon && run.floor > bot.end && !climbing) {
        botWon = true;
        fx.popup(t("bot.win"), "rainbow", 2.4, 0.3, 1.2, {
          sub: t("bot.winSub")
        });
        particles.confetti(run.x, run.y + 120, 90);
        sfx.record();
        renderer.cheer();
        fx.shake(0.35);
        haptics.heavy();
      }
    }
    function pause() {
      if (state !== "playing") return;
      state = "paused";
      input.reset();
      music.stop();
      ui.show("pause");
      save.flush();
    }
    function resume() {
      if (state !== "paused" || sdkPaused) return;
      state = "playing";
      input.reset();
      music.start();
      ui.show("play");
      last = performance.now();
    }
    function toMenu() {
      state = "menu";
      run = createRun({
        seed: CLASSIC_SEED
      });
      ghost = null;
      renderer.setMenuView(true);
      renderer.resetRun(run);
      ensureDaily(save.data, localDate());
      ui.setRecord(save.data.records.classic);
      ui.show("menu");
      const streak = streakStatus(save.data, localDate());
      if (streak.claimable && !streakPrompted) {
        streakPrompted = true;
        setTimeout(() => {
          if (state === "menu" && ui.current === "menu") ui.meta.openStreak(streak);
        }, 600);
      }
      music.setWorldNow(0);
      music.setLevel("menu");
      if (!sdkPaused) music.start();
    }
    function startDying() {
      state = "dying";
      dyingTime = 0;
      sfx.gameOver();
      music.setLevel("over");
      fx.shake(0.3);
      haptics.heavy();
    }
    async function runAd(show) {
      ads.busy = true;
      music.stop();
      audio.setPaused(true);
      try {
        return await show();
      } catch {
        return false;
      } finally {
        ads.busy = false;
        if (!sdkPaused) {
          audio.setPaused(false);
          music.start();
        }
      }
    }
    function offerContinue() {
      state = "offer";
      offerTime = 0;
      storeBest(modeRecords(save.data, run.mode, localDate()));
      save.flush();
      ui.showOffer(run.floor);
    }
    async function acceptContinue() {
      if (state !== "offer" || ads.busy || offerTime < ADS.tapGuard) return;
      const current2 = run;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const earned = await runAd(() => platform.showRewarded("continue_run"));
      if (run !== current2 || state !== "offer") return;
      if (!earned || !reviveRun(run)) {
        finishRun();
        ui.meta.toast(t("ad.none"), t("ad.noneSub"), "#7ff4ff");
        return;
      }
      renderer.resetRun(run);
      input.reset();
      countdownLast = null;
      groundTime = 0;
      state = "playing";
      ui.show("play");
      last = performance.now();
    }
    function declineContinue() {
      if (state === "offer" && !ads.busy && offerTime >= ADS.tapGuard) finishRun();
    }
    async function doubleCoins() {
      if (state !== "over" || !adsAvailable(platform) || !mayDouble(ads, lastResult)) return;
      const result = lastResult;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const earned = await runAd(() => platform.showRewarded("double_coins"));
      if (!earned) {
        ui.meta.toast(t("ad.none"), t("ad.noneSub"), "#7ff4ff");
        return;
      }
      ads.doubled = true;
      ads.rewarded = true;
      save.data.wallet.coins += result.coins;
      save.flush();
      ui.showDoubled(result.coins * 2);
      ui.meta.toast(t("ad.doubled"), t("over.coinsPlus", {
        n: formatNumber(result.coins)
      }));
      sfx.mission();
    }
    async function leaveOver(next) {
      if (ads.busy) return;
      if (state === "over" && adsAvailable(platform) && mayInterstitial(ads, lastResult)) {
        ads.time = 0;
        ads.runs = 0;
        // TODO SDK: Werbung: Interstitial nur zwischen zwei Runden (ytgame.ads)
        await runAd(() => platform.showInterstitial());
      }
      next();
    }
    function storeBest(rec) {
      if (run.mode !== "bot" && (run.floor > rec.floor || run.floor === rec.floor && run.floor > 0 && !rec.ghost)) {
        rec.floor = run.floor;
        rec.ghost = encodeGhost(run.ghostRec);
      }
      rec.score = Math.max(rec.score, run.score);
      rec.combo = Math.max(rec.combo, run.stats.bestCombo);
    }
    function finishRun() {
      const data = save.data;
      const mode = run.mode;
      const today = localDate();
      const rec = modeRecords(data, mode, today);
      const prevFloor = mode === "daily" ? rec.floor : run.recordFloor;
      const result = {
        mode,
        score: run.score,
        floor: run.floor,
        combo: run.stats.bestCombo,
        time: run.time,
        coins: run.coins,
        prevFloor,
        newRecord: mode !== "bot" && run.floor > prevFloor && run.floor > 0
      };
      let won = false;
      if (mode === "bot") {
        won = run.floor > bot.end;
        rec.floor = Math.max(rec.floor, run.floor);
        if (won) rec.wins[bot.level]++;
        else rec.losses[bot.level]++;
        result.bot = {
          level: bot.level,
          won,
          botFloor: bot.end
        };
      }
      storeBest(rec);
      if (mode === "daily" && data.stats.lastDailyDate !== today) {
        data.stats.lastDailyDate = today;
        data.stats.dailyDays++;
      }
      if (mode === "daily") data.stats.dailyRuns++;
      const ranks = leaderboard.recordRun({
        floor: run.floor,
        score: run.score,
        combo: run.stats.bestCombo,
        time: Math.round(run.time * 10) / 10,
        date: Date.now()
      }, mode);
      result.rank = Math.min(ranks.rankFloor || Infinity, ranks.rankScore || Infinity);
      if (result.rank === Infinity) result.rank = null;
      const st = data.stats;
      st.runs++;
      st.floors += run.floor;
      st.playTime += run.time;
      st.jumps += run.stats.jumps;
      st.wallBounces += run.stats.wallBounces;
      st.bestCombo = Math.max(st.bestCombo, run.stats.bestCombo);
      data.tutorial.runs++;
      if (tutorial && tutorial.done) data.tutorial.done = true;
      if (data.tutorial.runs >= 2) data.tutorial.done = true;
      const report = applyRun(data, {
        mode,
        botLevel: bot ? bot.level : null,
        botWon: won,
        floor: run.floor,
        score: run.score,
        comboScore: run.comboScore,
        bestCombo: run.stats.bestCombo,
        coins: run.coins,
        coinCount: run.coinCount,
        wallBounces: run.stats.wallBounces,
        fevers: run.stats.fevers,
        world: run.world,
        newRecord: result.newRecord
      }, localDate());
      ads.runs++;
      ads.doubled = false;
      ads.rewarded = false;
      lastResult = result;
      save.flush();
      state = "over";
      ui.showGameOver(result, () => sfx.count(), report);
      ui.showDoubleOffer(adsAvailable(platform) && mayDouble(ads, result) ? result.coins : 0);
      if (result.newRecord || won) setTimeout(() => sfx.record(), 300);
      if (bot && !won) renderer.botCheer();
    }
    function handle(e) {
      switch (e.kind) {
        case "jump":
          sfx.jump(e.power);
          renderer.jump(e.power);
          spawnJumpEffect(particles, look.jump, e.x, e.y);
          break;
        case "coin":
          sfx.coin();
          particles.glitter(e.x, e.y, "#ffd84d", 5);
          fx.floatText(e.x, e.y + 16, "+" + e.value, "#ffe066", 0.65, 0.6);
          break;
        case "land": {
          renderer.land(e.floor, e.impact);
          const pal = worldPalette(worldOf(e.floor));
          particles.dust(e.x, e.y, Math.min(1, e.impact / 700), pal.plat.glow);
          const inCombo = run.combo.jumps > 0 && e.climbed >= 2;
          sfx.land(e.impact, inCombo ? run.combo.jumps : 0);
          if (e.points > 0) fx.floatText(e.x, e.y + 46, "+" + e.points, inCombo ? "#ffd84d" : "#ffffff", 0.85 + Math.min(0.5, e.points / 80));
          if (inCombo) haptics.light();
          if (e.fresh > 0) {
            const tier = medalTier(run.floor);
            if (tier > announcedMedal) {
              announcedMedal = tier;
              const m = MEDALS[tier - 1];
              fx.popup(t("popup.medal", {
                medal: t("medal." + m.key)
              }), m.color, 2, 0.6, 0.9, {
                delay: e.wide ? 1.4 : 0
              });
              setTimeout(() => sfx.medal(), e.wide ? 1400 : 0);
            }
          }
          break;
        }
        case "wall":
          if (e.speed > 60) {
            sfx.wall(e.speed);
            renderer.wall(e.side);
            particles.sparks(e.x, e.y, e.side, "#ffe14d");
            if (e.speed > 220) fx.shake(0.08);
          }
          break;
        case "comboUp":
          fx.comboPop = 1;
          if (e.jumps >= 2) sfx.comboStep(e.jumps);
          break;
        case "shout":
          fx.shout(t("shout." + e.key), e.level);
          sfx.shout(e.level);
          fx.shake(0.16 + e.level * 0.1);
          haptics.medium();
          particles.burst(run.x, run.y + 24, BURST_COLORS, 12 + e.level * 8, 240 + e.level * 40, e.level >= 2 ? 3 : 0);
          if (e.level >= 3) {
            fx.slowMo(0.55, 0.35);
            fx.doFlash("#ffffff", 0.35);
          }
          break;
        case "fever":
          sfx.fever(e.on);
          if (e.on) {
            fx.popup(t("popup.fever"), "rainbow", 1.2, 0.5, 1.1);
            fx.doFlash("#ffffff", 0.3);
          }
          break;
        case "comboEnd":
          if (e.valid) {
            fx.showComboEnd(t("combo.end", {
              n: e.floors
            }), formatNumber(e.bonus));
            sfx.comboEnd(e.floors);
            fx.shake(Math.min(0.6, 0.1 + e.floors / 50));
            e.floors >= 15 ? haptics.heavy() : haptics.medium();
            particles.burst(run.x, run.y + 30, [
              "#ffd84d",
              "#ffffff",
              "#ffb000"
            ], 10 + Math.min(30, e.floors), 260, 3);
          } else {
            sfx.comboBreak();
          }
          break;
        case "fogWarning":
          countdownLast = null;
          break;
        case "fogStart":
          fx.popup(t("popup.fog"), "#ffb3b3", 1.4, 0.3);
          sfx.fogTick(true);
          haptics.medium();
          break;
        case "world": {
          const pal = worldPalette(e.world);
          fx.showBanner(t(pal.nameKey) + romanCycle(pal.cycle), t("world.label", {
            n: e.world + 1
          }), [
            pal.sky[0],
            pal.plat.body
          ]);
          sfx.world();
          fx.shake(0.45);
          fx.doFlash("#ffffff", 0.45);
          music.setWorld(e.world);
          renderer.cheer();
          haptics.heavy();
          particles.confetti(run.x, run.y + 60, 50);
          break;
        }
        case "record":
          fx.popup(t("popup.newRecord"), "#ffd84d", 2.2, 0.24, 1.15);
          sfx.record();
          particles.confetti(run.x, run.y + 140, 90);
          renderer.cheer();
          fx.shake(0.35);
          haptics.heavy();
          break;
        case "revive":
          fx.popup(t("offer.back"), "#7dff8a", 1.6, 0.3, 1);
          particles.burst(run.x, run.y + 24, BURST_COLORS, 24, 280, 3);
          renderer.cheer();
          sfx.mission();
          break;
        default:
      }
    }
    function updateGhost() {
      if (!ghost) return null;
      sampleGhost(ghost, run.time, ghostPos);
      if (ghostPos.y > ghostMaxY) ghostMaxY = ghostPos.y;
      const visible = !ghostPos.done || run.time < ghost.duration + 1.2;
      return visible;
    }
    function updatePlaying(dt) {
      const scaled = dt * fx.timeScale;
      const raw = testInput ? testInput(run) : input.read();
      ads.time += dt;
      if (run.ground !== null) groundTime += scaled;
      else groundTime = 0;
      const autoJump = settings().control === "one" && raw.hold && Math.abs(raw.steer) > 0.2 && (Math.abs(run.vx) > MAX_SPEED * 0.7 || groundTime > 0.3) || // setting "auto jump": jumps by itself after a short moment on the platform (time to steer)
      settings().autoJump && groundTime > 0.12;
      step(run, {
        steer: raw.steer,
        jump: raw.jump,
        autoJump
      }, scaled);
      if (bot) updateBot(scaled);
      const events = run.events;
      run.events = [];
      for (const e of events) handle(e);
      hint = tutorial ? tutorial.update(scaled, run, events) : null;
      missionCheck -= dt;
      if (missionCheck <= 0) {
        missionCheck = 0.25;
        const live = {
          floor: run.floor,
          bestCombo: Math.max(run.stats.bestCombo, run.combo.jumps >= 2 ? run.combo.floors : 0),
          score: run.score,
          coinCount: run.coinCount,
          wallBounces: run.stats.wallBounces,
          fevers: run.stats.fevers,
          world: run.world
        };
        for (const m of liveCompleted(save.data.daily.missions, live)) {
          if (announcedMissions.has(m.id)) continue;
          announcedMissions.add(m.id);
          fx.popup(t("popup.mission"), "#7dff8a", 2, 0.2, 0.75, {
            sub: missionText(m)
          });
          sfx.mission();
          haptics.medium();
        }
      }
      const f = run.fog;
      if (f.warnAt !== null && !f.active) {
        const n = Math.ceil(f.warnAt - run.time);
        if (n !== countdownLast && n > 0) {
          countdownLast = n;
          sfx.fogTick(false);
        }
      }
      const level2 = run.floor >= 20 || run.combo.floors >= 8 ? 3 : run.floor >= 6 || run.combo.floors >= 4 ? 2 : 1;
      music.setLevel(level2, run.combo.fever);
      displayScore += (run.score - displayScore) * Math.min(1, dt * 12);
      if (run.score - displayScore < 1) displayScore = run.score;
      const ghostVisible = updateGhost();
      renderer.update(scaled, run, {
        ghost: ghostVisible ? ghostPos : null,
        bot
      });
      if (run.state === "lost") startDying();
    }
    function update(dt) {
      switch (state) {
        case "playing":
          updatePlaying(dt);
          break;
        case "dying":
          dyingTime += dt;
          renderer.update(dt, run);
          if (dyingTime > 1.15) {
            if (adsAvailable(platform) && mayContinue(ads, run, botWon)) offerContinue();
            else finishRun();
          }
          break;
        case "offer":
          offerTime += dt;
          renderer.update(dt, run);
          break;
        case "menu":
          menuTime += dt;
          if (menuTime > 3.2) {
            menuTime = 0;
            renderer.cheer();
          }
          renderer.update(dt, run);
          break;
        case "over":
          renderer.update(dt, run);
          break;
        default:
      }
    }
    function draw() {
      const s = drawState;
      const playing = state === "playing" || state === "paused" || state === "dying";
      s.run = run;
      s.mode = state;
      s.hud = playing;
      s.labels = labels;
      s.scoreText = formatNumber(displayScore);
      s.recordFloor = playing || state === "offer" ? run.recordFloor : save.data.records.classic.floor;
      s.recordLabel = t("hud.record");
      s.fever = state === "playing" && run.combo.fever;
      s.look = look;
      s.under = platformUnder(run);
      s.hint = state === "playing" ? hint : null;
      s.controlMode = settings().control;
      s.autoJump = !!settings().autoJump;
      s.stick = state === "playing" ? input.stick : null;
      s.stickR = Math.max(38, Math.min(70, Math.min(innerWidth, innerHeight) * 0.12));
      const touch = input.device === "touch";
      const early = save.data.stats.runs < 3;
      s.touchZones = !(touch && state === "playing") ? 0 : early && (!tutorial?.done || run.time < 5) ? 0.32 : run.time < 2.5 ? 0.24 * (1 - run.time / 2.5) : 0;
      s.keysHint = !touch && state === "playing" && save.data.stats.runs < 2 && run.time < 12 ? t("keys.hint") : null;
      const f = run.fog;
      if (state === "playing" && f.warnAt !== null && !f.active) {
        const remaining = f.warnAt - run.time;
        s.countdown = Math.max(1, Math.ceil(remaining));
        s.countdownFrac = Math.ceil(remaining) - remaining;
        s.countdownLabel = t("popup.fogIn", {
          n: ""
        }).trim();
      } else {
        s.countdown = null;
      }
      if (bot && playing) {
        const v = renderer.view;
        const bsy = renderer.sy(bot.y);
        const climbing = bot.state === "wait" || bot.state === "hop";
        s.bot = s.bot || {};
        Object.assign(s.bot, {
          visible: bot.state !== "gone",
          x: bot.x,
          y: bot.y,
          look: BOT_LOOKS[bot.level],
          label: t("bot.label"),
          screenX: renderer.sx(bot.x),
          offscreen: climbing ? bsy < 40 ? "up" : bsy > v.H + 10 ? "down" : null : null
        });
        s.botDiff = run.floor - botFinalFloor(bot);
        s.botLine = climbing ? null : {
          floor: bot.end,
          label: t("bot.label")
        };
      } else {
        s.bot = null;
        s.botDiff = null;
        s.botLine = null;
      }
      if (ghost && playing && (!ghostPos.done || run.time < ghost.duration + 1.2)) {
        const gsy = renderer.sy(ghostPos.y);
        const v = renderer.view;
        s.ghost = s.ghost || {};
        s.ghost.visible = true;
        s.ghost.x = ghostPos.x;
        s.ghost.y = ghostPos.y;
        s.ghost.screenX = renderer.sx(ghostPos.x);
        s.ghost.offscreen = gsy < 40 ? "up" : gsy > v.H + 10 ? "down" : null;
        s.ghostDiff = run.floor - Math.floor(ghostMaxY / GAP + 0.01);
      } else {
        if (s.ghost) s.ghost.visible = false;
        s.ghostDiff = null;
      }
      renderer.draw(s);
    }
    function monitorPerformance(dt) {
      if (perf.low || state !== "playing") return;
      perf.time += dt;
      perf.frames++;
      if (perf.time >= 2) {
        const avg = perf.time / perf.frames;
        perf.slow = avg > 1 / 45 ? perf.slow + 1 : 0;
        perf.time = 0;
        perf.frames = 0;
        if (perf.slow >= 2) {
          perf.low = true;
          renderer.setQuality("low");
        }
      }
    }
    function frame(now) {
      rafId = 0;
      if (sdkPaused) return;
      const rawDt = (now - last) / 1e3;
      last = now;
      if (!frozen) {
        if (state === "playing" && rawDt > 1) pause();
        const dt = Math.min(Math.max(rawDt, 0), 0.1);
        monitorPerformance(dt);
        update(dt);
      }
      draw();
      rafId = requestAnimationFrame(frame);
    }
    function loop() {
      if (!rafId && !sdkPaused) {
        last = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    }
    // TODO SDK: Pause: YouTube pausiert – Spielschleife, Musik und Zeichnen anhalten
    platform.onPause(() => {
      sdkPaused = true;
      if (state === "playing") pause();
      else if ((state === "dying" || state === "offer") && !ads.busy) finishRun();
      music.stop();
      audio.setPaused(true);
      cancelAnimationFrame(rafId);
      rafId = 0;
      save.flush();
    });
    // TODO SDK: Weiter: YouTube setzt fort – Spiel wieder starten
    platform.onResume(() => {
      if (!sdkPaused) return;
      sdkPaused = false;
      if (!ads.busy) {
        audio.setPaused(false);
        if (state !== "paused") music.start();
      }
      loop();
    });
    // TODO SDK: Ton: YouTube-Stummschaltung beachten (isAudioEnabled)
    audio.setPlatformEnabled(platform.isAudioEnabled());
    // TODO SDK: Ton: auf YouTube-Stummschaltung reagieren (onAudioEnabledChange)
    platform.onAudioEnabledChange((enabled) => audio.setPlatformEnabled(enabled));
    function onKey(k, e) {
      if (ads.busy) return false;
      if (k === "escape" || k === "p") {
        if (ui.meta.modalOpen) ui.meta.closeModal();
        else if (state === "offer") declineContinue();
        else if (state === "playing") pause();
        else if (state === "paused" && ui.current === "pause") resume();
        else if (ui.meta.modalOpen) ui.meta.closeModal();
        else if ([
          "settings",
          "board",
          "wardrobe",
          "progress"
        ].includes(ui.current)) ui.back();
        else if (ui.current === "confirm") ui.show("settings");
        return true;
      }
      if (e.repeat) return false;
      if (k === "r" && (state === "playing" || state === "paused" || state === "over")) {
        leaveOver(startRun);
        return true;
      }
      if (k === "enter" && e.target?.tagName !== "BUTTON") {
        if (state === "menu" && ui.current === "menu") startRun();
        else if (state === "offer") declineContinue();
        else if (state === "over" && ui.current === "over") leaveOver(startRun);
        return state !== "playing";
      }
      return false;
    }
    return {
      handlers: {
        play: startRun,
        again: () => leaveOver(startRun),
        restart: startRun,
        continueRun: acceptContinue,
        declineContinue,
        doubleCoins,
        resume,
        pause,
        menu: () => leaveOver(toMenu),
        setting: changeSetting,
        confirmReset: async () => {
          await save.reset();
          applySettings();
          toMenu();
        },
        click: () => sfx.click(),
        data: () => save.data,
        equip: (id) => {
          if (!equip(save.data.cosmetics, id)) return false;
          look = lookOf(save.data.cosmetics);
          save.save();
          return true;
        },
        buy: (id) => {
          const ok = buy(save.data, id);
          const achievements = ok ? evaluateAchievements(save.data) : [];
          if (ok) save.flush();
          return {
            ok,
            achievements
          };
        },
        openBox: () => {
          const res = openBox(save.data);
          save.flush();
          return res;
        },
        claimStreak: () => {
          const res = claimStreak(save.data, localDate());
          save.flush();
          return res;
        },
        today: () => localDate(),
        sound: (name) => {
          if (name.startsWith("boxOpen")) sfx.boxOpen(Number(name.split(":")[1]) || 0);
          else sfx[name]?.();
          if (name === "levelUp" || name.startsWith("boxOpen")) haptics.heavy();
        },
        boardData: async (scope, metric, mode = "classic") => scope === "world" ? leaderboard.world(metric, mode) : {
          status: "ok",
          rows: leaderboard.personal(metric, mode)
        }
      },
      onKey,
      isPlaying: () => state === "playing",
      // test helper for local development (?dev=1)
      debug: {
        get run() {
          return run;
        },
        get state() {
          return state;
        },
        get ads() {
          return ads;
        },
        set freeze(v) {
          frozen = !!v;
        },
        set input(fn) {
          testInput = fn;
        },
        // moves the time by hand (60 steps per second)
        advance(seconds, until = null) {
          for (let i = Math.round(seconds * 60); i > 0; i--) {
            update(1 / 60);
            if (until && until()) return true;
          }
          return false;
        },
        draw
      },
      start() {
        ensureDaily(save.data, localDate());
        applySettings();
        fx.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
        toMenu();
        loop();
      },
      resize() {
        renderer.resize();
      },
      unlockAudio() {
        audio.unlock();
        if (!sdkPaused && !ads.busy && state !== "paused") music.start();
      }
    };
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/core/plausibility.js
  var isCount = (v) => Number.isFinite(v) && v >= 0 && Math.floor(v) === v;
  function isPlausibleRun({ floor, score, time, combo } = {}) {
    if (!isCount(floor) || !isCount(score)) return false;
    if (!Number.isFinite(time) || time < 0) return false;
    if (floor > 2e4) return false;
    const base = floor * 10;
    if (score < base) return false;
    const maxComboBonus = 2 * Math.pow(floor * 2 + 30, 2);
    if (score - base > maxComboBonus) return false;
    if (floor > 10 && time > 0 && time < floor * 0.2) return false;
    if (combo != null && (!Number.isFinite(combo) || combo < 0 || combo > floor * 2 + 30)) return false;
    return true;
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/systems/leaderboard.js
  var PERSONAL_MAX = 10;
  var valid = (e) => e && Number.isFinite(e.floor) && Number.isFinite(e.score);
  var byFloor = (a, b) => b.floor - a.floor || b.score - a.score || (a.date || 0) - (b.date || 0);
  var byScore = (a, b) => b.score - a.score || b.floor - a.floor || (a.date || 0) - (b.date || 0);
  function sortRuns(list, metric) {
    return (Array.isArray(list) ? list : []).filter(valid).slice().sort(metric === "score" ? byScore : byFloor);
  }
  function insertRun(list, entry, max = PERSONAL_MAX) {
    const all = [
      ...Array.isArray(list) ? list.filter(valid) : [],
      entry
    ];
    const topFloor = sortRuns(all, "floor").slice(0, max);
    const topScore = sortRuns(all, "score").slice(0, max);
    return {
      list: all.filter((e) => topFloor.includes(e) || topScore.includes(e)),
      rankFloor: topFloor.indexOf(entry) + 1 || null,
      rankScore: topScore.indexOf(entry) + 1 || null
    };
  }
  function createLeaderboard({ save, loadWorld, today = localDate }) {
    let worldReady = Promise.resolve(null);
    const classic = () => save.data.records.classic;
    const records = (mode) => modeRecords(save.data, mode, today());
    return {
      // Connects the world leaderboard in the background (never blocks the menu).
      init() {
        worldReady = Promise.resolve().then(() => loadWorld?.()).then((world) => {
          if (world?.backfill) world.backfill(sortRuns(classic().runs, "floor")[0], sortRuns(classic().runs, "score")[0]);
          return world || null;
        }).catch(() => null);
        return worldReady;
      },
      recordRun(entry, mode = "classic") {
        if (!(entry.floor > 0) || !RANKED_MODES.includes(mode)) return {
          rankFloor: null,
          rankScore: null
        };
        const rec = records(mode);
        const r = insertRun(rec.runs, entry);
        rec.runs = r.list;
        if (isPlausibleRun(entry)) worldReady.then((w) => w?.submit(entry, mode)).catch(() => {
        });
        return r;
      },
      personal(metric, mode = "classic") {
        return sortRuns(records(mode).runs, metric).slice(0, PERSONAL_MAX);
      },
      async world(metric, mode = "classic") {
        const w = await worldReady;
        if (!w) return {
          status: "unavailable",
          rows: []
        };
        try {
          return await w.top(metric, mode);
        } catch {
          return {
            status: "error",
            rows: []
          };
        }
      }
    };
  }

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/platform/youtube-board.js
  function createYouTubeBoard(platform, save) {
    // TODO SDK: Bestenliste auf YouTube: Bestwert per sendScore senden.
    return {
      async submit(entry, mode = "classic") {
        if (mode !== "classic") return;
        const best = save.data.records.classic.score;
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

  // ../PLAYABLES-ABGABE/_werkzeug/_arbeit/UPDRAFT/src/main.js
  function worldBoardLoader(platform, save, devMode) {
    if (platform.isPlayables) return () => createYouTubeBoard(platform, save);
    if (window.claude && typeof window.claude.use === "function") {
      return () => Promise.reject(new Error("not in this package")).then((m) => m.createArtifactBoard(localDate));
    }
    if (devMode) return () => Promise.reject(new Error("not in this package")).then((m) => m.createMockBoard(save));
    return null;
  }
  function fontsReady(timeout = 2500) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    const load = Promise.all([
      document.fonts.load('40px "Lilita One"'),
      document.fonts.load('700 20px "Fredoka"')
    ]).catch(() => {
    });
    return Promise.race([load, new Promise((r) => setTimeout(r, timeout))]);
  }
  async function boot() {
    const platform = await createPlatform();
    // TODO SDK: Spiel bereit (1/2): firstFrameReady – erstes Bild mit Ladebildschirm ist sichtbar
    requestAnimationFrame(() => requestAnimationFrame(() => platform.firstFrameReady()));
    const save = createSaveStore(platform);
    // TODO SDK: Sprache: kommt von YouTube (getLanguage), nie navigator.language
    const [, language] = await Promise.all([save.load(), platform.getLanguage(), fontsReady()]);
    setLanguage(resolveLanguage(save.data.settings.lang, language));
    const canvas = document.getElementById("game");
    const renderer = createRenderer(canvas);
    renderer.resize();
    const audio = createAudioEngine();
    const music = createMusic(audio);
    const sfx = createSfx(audio);
    const haptics = createHaptics(() => save.data.settings.haptics);
    const devMode = !platform.isPlayables && new URLSearchParams(location.search).get("dev") === "1";
    const leaderboard = createLeaderboard({ save, loadWorld: worldBoardLoader(platform, save, devMode) });
    let game = null;
    const handlers = new Proxy({}, { get: (_, key) => game?.handlers[key] });
    const ui = createUI(document.getElementById("ui"), handlers);
    const input = createInput(canvas, {
      isPlaying: () => game?.isPlaying() ?? false,
      getControlMode: () => save.data.settings.control,
      onKey: (k, e) => game?.onKey(k, e) ?? false,
      onGesture: () => game?.unlockAudio()
    });
    game = createGame({ platform, save, audio, music, sfx, renderer, input, ui, haptics, platformLanguage: language, leaderboard });
    const unlock = () => game.unlockAudio();
    window.addEventListener("pointerdown", unlock, { capture: true });
    window.addEventListener("keydown", unlock, { capture: true });
    new ResizeObserver(() => game.resize()).observe(canvas);
    if (devMode) window.__updraft = { game, save, renderer, leaderboard, ui };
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
