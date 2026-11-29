// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/meta/cosmetics.js
  var RARITY = {
    common: 120,
    rare: 300,
    epic: 650,
    legendary: 1200
  };
  var item = (id, slot, rarity, data = {}) => ({
    id,
    slot,
    rarity,
    price: data.price ?? RARITY[rarity],
    ...data
  });
  var COLORS = [
    item("c_cyan", "color", "common", {
      price: 0,
      body: "#38e8ff",
      dark: "#1588b8",
      glow: "#39f3ff"
    }),
    item("c_lime", "color", "common", {
      body: "#9dff4a",
      dark: "#4e9a12",
      glow: "#a8ff3d"
    }),
    item("c_sun", "color", "common", {
      body: "#ffc23d",
      dark: "#c27a0a",
      glow: "#ffd04a"
    }),
    item("c_grape", "color", "rare", {
      body: "#b77bff",
      dark: "#6a2ec2",
      glow: "#c08aff"
    }),
    item("c_coral", "color", "rare", {
      body: "#ff7a6a",
      dark: "#c2382a",
      glow: "#ff8a7a"
    }),
    item("c_mint", "color", "rare", {
      body: "#6affd2",
      dark: "#16a87e",
      glow: "#6affd2"
    }),
    item("c_snow", "color", "epic", {
      body: "#f2f8ff",
      dark: "#9cb4d6",
      glow: "#ffffff"
    }),
    item("c_night", "color", "epic", {
      body: "#2a2f5a",
      dark: "#11142c",
      glow: "#5a7aff"
    }),
    item("c_gold", "color", "legendary", {
      body: "#ffe36b",
      dark: "#c28a10",
      glow: "#fff2a0"
    }),
    item("c_chrome", "color", "legendary", {
      body: "#d6e2f0",
      dark: "#5a6a80",
      glow: "#ffffff"
    })
  ];
  var BARRELS = [
    item("b_std", "barrel", "common", {
      price: 0,
      shape: "std"
    }),
    item("b_long", "barrel", "common", {
      shape: "long"
    }),
    item("b_wide", "barrel", "rare", {
      shape: "wide"
    }),
    item("b_double", "barrel", "epic", {
      shape: "double"
    }),
    item("b_star", "barrel", "legendary", {
      shape: "star"
    })
  ];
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
    nl: [
      "h",
      "#ae1c28",
      "#ffffff",
      "#21468b"
    ],
    be: [
      "v",
      "#000000",
      "#fdda24",
      "#ef3340"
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
    ie: [
      "v",
      "#169b62",
      "#ffffff",
      "#ff883e"
    ],
    es: [
      "h",
      "#aa151b",
      "#f1bf00",
      "#f1bf00",
      "#aa151b"
    ],
    hu: [
      "h",
      "#ce2939",
      "#ffffff",
      "#477050"
    ],
    lt: [
      "h",
      "#fdb913",
      "#006a44",
      "#c1272d"
    ]
  };
  var TOPPERS = [
    item("t_antenna", "topper", "common", {
      price: 0,
      shape: "antenna"
    }),
    item("t_none", "topper", "common", {
      price: 0,
      shape: "none"
    }),
    item("t_cap", "topper", "common", {
      shape: "cap"
    }),
    item("t_party", "topper", "rare", {
      shape: "party"
    }),
    item("t_tophat", "topper", "epic", {
      shape: "tophat"
    }),
    item("t_propeller", "topper", "epic", {
      shape: "propeller"
    }),
    item("t_crown", "topper", "legendary", {
      shape: "crown"
    }),
    ...Object.entries(NATIONS).map(([code2, flag]) => item("t_flag_" + code2, "topper", "rare", {
      shape: "pennant",
      flag,
      code: code2
    }))
  ];
  var TRAILS = [
    item("r_std", "trail", "common", {
      price: 0,
      color: null
    }),
    item("r_pink", "trail", "common", {
      color: "#ff5fd8"
    }),
    item("r_ice", "trail", "rare", {
      color: "#a8f0ff"
    }),
    item("r_fire", "trail", "epic", {
      color: "#ff7a1f",
      sparks: true
    }),
    item("r_rainbow", "trail", "legendary", {
      color: "rainbow"
    })
  ];
  var BOOMS = [
    item("x_std", "boom", "common", {
      price: 0,
      color: null
    }),
    item("x_pink", "boom", "rare", {
      color: "#ff5fd8"
    }),
    item("x_green", "boom", "rare", {
      color: "#9dff3c"
    }),
    item("x_blue", "boom", "epic", {
      color: "#5ab8ff"
    }),
    item("x_gold", "boom", "legendary", {
      color: "#ffe36b"
    })
  ];
  var CATALOG = [
    ...COLORS,
    ...BARRELS,
    ...TOPPERS,
    ...TRAILS,
    ...BOOMS
  ];
  var BY_ID = Object.fromEntries(CATALOG.map((i) => [
    i.id,
    i
  ]));
  var SLOTS = [
    "color",
    "barrel",
    "topper",
    "trail",
    "boom"
  ];
  var DEFAULT_EQUIPPED = {
    color: "c_cyan",
    barrel: "b_std",
    topper: "t_antenna",
    trail: "r_std",
    boom: "x_std"
  };
  var FREE = CATALOG.filter((i) => i.price === 0).map((i) => i.id);
  var owns = (save, id) => FREE.includes(id) || save.cosmetics.owned.includes(id);
  function buy(save, id) {
    const it = BY_ID[id];
    if (!it || owns(save, id) || save.wallet.coins < it.price) return false;
    save.wallet.coins -= it.price;
    save.cosmetics.owned.push(id);
    save.stats.bought++;
    return true;
  }
  function equip(save, id) {
    const it = BY_ID[id];
    if (!it || !owns(save, id)) return false;
    save.cosmetics.equipped[it.slot] = id;
    return true;
  }
  function ensureCosmetics(c) {
    if (!Array.isArray(c.owned)) c.owned = [];
    c.owned = c.owned.filter((id) => BY_ID[id]);
    for (const slot of SLOTS) if (!BY_ID[c.equipped?.[slot]] || BY_ID[c.equipped[slot]].slot !== slot) c.equipped[slot] = DEFAULT_EQUIPPED[slot];
  }
  function heroLook(equipped) {
    const e = {
      ...DEFAULT_EQUIPPED,
      ...equipped
    };
    const col = BY_ID[e.color] || BY_ID.c_cyan;
    return {
      body: col.body,
      bodyDark: col.dark,
      glow: col.glow,
      barrelShape: (BY_ID[e.barrel] || BY_ID.b_std).shape,
      topper: BY_ID[e.topper] || BY_ID.t_antenna,
      trail: (BY_ID[e.trail] || BY_ID.r_std).color,
      boom: (BY_ID[e.boom] || BY_ID.x_std).color
    };
  }
  function randomUnowned(save, rng) {
    const weights = {
      common: 6,
      rare: 3,
      epic: 1.2,
      legendary: 0.4
    };
    const pool = CATALOG.filter((i) => !owns(save, i.id));
    if (!pool.length) return null;
    let total = 0;
    for (const i of pool) total += weights[i.rarity];
    let r = rng() * total;
    for (const i of pool) {
      r -= weights[i.rarity];
      if (r <= 0) return i;
    }
    return pool[pool.length - 1];
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/meta/save.js
  var SAVE_VERSION = 3;
  var SAVE_BUDGET = 64 * 1024;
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
        longAim: false,
        noClock: false,
        lang: "auto",
        quality: "auto",
        debug: false
      },
      best: {
        stage: 0
      },
      progress: {
        stage: 1
      },
      helped: {},
      loadout: [],
      tutorial: {
        aim: false,
        drive: false,
        weapons: false,
        wind: false
      },
      stats: {
        duels: 0,
        wins: 0,
        losses: 0,
        shots: 0,
        hits: 0,
        trees: 0,
        abyss: 0,
        playTime: 0,
        directHits: 0,
        oneShot: 0,
        flawless: 0,
        bosses: 0,
        bought: 0,
        weaponsUsed: {}
      },
      counters: {
        duels: 0
      },
      // since v2: rewards (phase 2)
      wallet: {
        coins: 0
      },
      profile: {
        xp: 0
      },
      stars: {},
      upgrades: {},
      specials: [],
      cosmetics: {
        owned: [],
        equipped: {
          ...DEFAULT_EQUIPPED
        }
      },
      missions: {
        daily: {
          date: "",
          list: []
        },
        weekly: {
          week: "",
          list: []
        }
      },
      streak: {
        count: 0,
        best: 0,
        last: ""
      },
      chest: {
        count: 0,
        pending: 0,
        opened: 0
      },
      medals: {},
      achievements: {},
      seen: {
        shop: false,
        wardrobe: false,
        missions: false,
        modes: false
      },
      // since v3: modes (phase 3), local records
      records: {
        survival: {
          best: 0,
          date: ""
        },
        daily: {
          day: "",
          best: 0,
          attempts: 0,
          won: false
        },
        dailyDays: 0,
        dailyBestEver: 0,
        free: {
          easy: 0,
          medium: 0,
          hard: 0
        }
      },
      free: {
        world: "glutcanyon",
        level: "medium",
        loadout: []
      }
    };
  }
  var isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  var MIGRATIONS = {
    // v2 → v3: modes arrive. New fields start empty (defaults); nothing to convert.
    2: (data) => data,
    // v1 → v2: rewards arrive. Stages already cleared count with 1 star each and bring
    // their coins, so nobody starts from zero.
    1: (data) => {
      const best = Math.max(0, Math.floor(Number(data?.best?.stage) || 0));
      data.stars = {};
      for (let s = 1; s <= best; s++) data.stars[s] = 1;
      data.wallet = {
        coins: best * 30
      };
      data.profile = {
        xp: best * 55
      };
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
    out.best.stage = Math.max(0, Math.floor(out.best.stage));
    out.progress.stage = Math.max(1, Math.min(out.best.stage + 1, Math.floor(out.progress.stage)));
    if (!CONTROL_MODES.includes(out.settings.controls)) out.settings.controls = "anywhere";
    out.loadout = out.loadout.filter((x) => typeof x === "string").slice(0, 4);
    if (!isObject(out.helped)) out.helped = {};
    ensureCosmetics(out.cosmetics);
    for (const k of [
      "stars",
      "upgrades",
      "medals",
      "achievements"
    ]) if (!isObject(out[k])) out[k] = {};
    if (!isObject(out.stats.weaponsUsed)) out.stats.weaponsUsed = {};
    out.specials = out.specials.filter((x) => x === "ice" || x === "sparks");
    for (const k of [
      "daily",
      "weekly"
    ]) if (!Array.isArray(out.missions[k].list)) out.missions[k].list = [];
    return out;
  }
  function serialize(data) {
    const str = JSON.stringify(data);
    if (typeof str.isWellFormed === "function" && !str.isWellFormed()) throw new Error("save not well-formed");
    return str;
  }
  function recordSurvival(save, defeated, day) {
    const r = save.records.survival;
    const newBest = defeated > r.best;
    if (newBest) {
      r.best = defeated;
      r.date = day;
    }
    return {
      newBest,
      best: r.best
    };
  }
  function recordDaily(save, day, won, shots) {
    const rec = save.records;
    if (rec.daily.day !== day) {
      rec.daily = {
        day,
        best: 0,
        attempts: 0,
        won: false
      };
      rec.dailyDays++;
    }
    const d = rec.daily;
    d.attempts++;
    let newBest = false, firstWin = false;
    if (won) {
      if (!d.won) firstWin = true;
      d.won = true;
      if (!d.best || shots < d.best) {
        d.best = shots;
        newBest = true;
      }
      if (!rec.dailyBestEver || shots < rec.dailyBestEver) rec.dailyBestEver = shots;
    }
    return {
      newBest,
      firstWin,
      best: d.best,
      attempts: d.attempts
    };
  }
  function recordFree(save, level, won) {
    if (won && save.records.free[level] !== void 0) save.records.free[level]++;
  }
  function recordDuel(save, result, helped) {
    const st = save.stats;
    st.duels++;
    save.counters.duels++;
    st.shots += result.playerShots;
    st.hits += result.playerHits;
    st.trees += result.trees || 0;
    st.playTime += result.time || 0;
    let newBest = false;
    if (result.winner === "player") {
      st.wins++;
      if (result.abyss) st.abyss++;
      if (result.stage > save.best.stage) {
        save.best.stage = result.stage;
        newBest = true;
      }
      if (helped) save.helped[result.stage] = true;
      else delete save.helped[result.stage];
      save.progress.stage = Math.max(save.progress.stage, result.stage + 1);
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/i18n/de.js
  var de_default = {
    "title.play": "SPIELEN",
    "title.stage": "Stufe {n}",
    "title.best": "Beste Stufe: {n}",
    "title.first": "Dein erstes Duell",
    "title.portrait": "Quer spielt es sich sch\xF6ner",
    "title.keys": "Pfeile zielen \xB7 A/D fahren \xB7 Leertaste feuern \xB7 1\u20134 Waffen",
    "hud.you": "DU",
    "hud.stage": "STUFE {n}",
    "hud.boss": "BOSS",
    "hud.wind": "WIND",
    "hud.fuel": "SPRIT",
    "hud.angle": "WINKEL",
    "hud.power": "KRAFT",
    "hud.fire": "FEUER",
    "banner.direct": "VOLLTREFFER!",
    "banner.wind": "WIND!",
    "banner.clock": "12 SEKUNDEN!",
    "banner.boss": "BOSS!",
    "banner.two": "ZWEI GEGNER!",
    "banner.newWeapon": "NEU: {w}",
    "banner.abyss": "AB IN DIE TIEFE!",
    "banner.yourTurn": "DU BIST DRAN",
    "banner.timeout": "ZEIT!",
    "banner.empty": "LEER",
    "tut.drag": "Ziehen",
    "tut.fire": "Feuer!",
    "tut.drive": "Fahren",
    "tut.weapon": "Waffe",
    "weapon.shell": "Kracher",
    "weapon.fan": "F\xE4cher",
    "weapon.bouncer": "H\xFCpfer",
    "weapon.driller": "Bohrer",
    "weapon.wall": "Erdwall",
    "weapon.bigboom": "Gro\xDFer Bumm",
    "weapon.ember": "Glutregen",
    "loadout.title": "W\xC4HLE 3 WAFFEN",
    "loadout.go": "LOS!",
    "loadout.always": "immer dabei",
    "pause.title": "PAUSE",
    "pause.resume": "WEITER",
    "pause.restart": "Neustart",
    "pause.settings": "Einstellungen",
    "pause.menu": "Men\xFC",
    "win.title": "SIEG!",
    "win.stage": "Stufe {n} geschafft",
    "win.next": "WEITER",
    "win.again": "Nochmal",
    "win.record": "NEUER REKORD!",
    "win.helped": "mit Hilfe gewonnen",
    "lose.title": "KNAPP!",
    "lose.stage": "Stufe {n}",
    "lose.again": "NOCHMAL",
    "over.menu": "Men\xFC",
    "over.shots": "Sch\xFCsse",
    "over.hits": "Trefferquote",
    "over.time": "Zeit",
    "tip.trail": "Tipp: Die gestrichelte Linie zeigt deinen letzten Schuss. Korrigiere ein bisschen.",
    "tip.fine": "Tipp: Mit + und \u2212 \xE4nderst du Winkel und Kraft um genau 1.",
    "tip.drive": "Tipp: Fahr hinter einen Felsturm, dann bist du in Deckung.",
    "tip.driller": "Tipp: Der Bohrer gr\xE4bt unter den Gegner. Ohne Boden st\xFCrzt er ab!",
    "tip.wind": "Tipp: Der Wind schiebt dein Geschoss. Ziel dagegen.",
    "tip.cover": "Tipp: Ein hoher Bogenschuss fliegt \xFCber T\xFCrme.",
    "set.title": "EINSTELLUNGEN",
    "set.music": "Musik",
    "set.sfx": "Effekte",
    "set.haptics": "Vibration",
    "set.shake": "Bildschirmwackeln",
    "set.controls": "Steuerung",
    "set.ctl.anywhere": "\xDCberall",
    "set.ctl.moveLeft": "Bewegen links",
    "set.ctl.moveRight": "Bewegen rechts",
    "set.longAim": "Lange Zielhilfe",
    "set.noClock": "Ohne Zug-Uhr",
    "set.helpNote": "Mit Hilfe gewonnene Stufen z\xE4hlen normal.",
    "set.lang": "Sprache",
    "set.quality": "Grafik",
    "set.q.auto": "Auto",
    "set.q.high": "Hoch",
    "set.q.medium": "Mittel",
    "set.q.low": "Niedrig",
    "set.debug": "Testpanel",
    "set.back": "ZUR\xDCCK",
    "on": "An",
    "off": "Aus",
    "lang.auto": "Auto",
    "nocanvas": "Dieses Ger\xE4t kann das Spiel nicht anzeigen.",
    "readonly": "Speichern geht gerade nicht.",
    // phase 2: rewards
    "title.shop": "Laden",
    "title.wardrobe": "Garderobe",
    "title.missions": "Aufgaben",
    "title.trophies": "Erfolge",
    "title.level": "Level {n}",
    "streak.toast": "Serie Tag {d}: +{n} M\xFCnzen",
    "streak.title": "T\xE4gliche Serie",
    "streak.day": "Tag {d}",
    "streak.note": "Ein verpasster Tag kostet nur einen Tag.",
    "shop.title": "LADEN",
    "shop.weapons": "Waffen",
    "shop.skins": "Skins",
    "shop.buy": "Kaufen",
    "shop.owned": "Gekauft",
    "shop.max": "MAX",
    "shop.locked": "ab Stufe {n}",
    "shop.level": "Stufe {n}/3",
    "upg.damage": "+10 % Schaden",
    "upg.radius": "+10 % Radius",
    "shop.special": "Spezialwaffe, 2 pro Duell",
    "wardrobe.title": "GARDEROBE",
    "wardrobe.equip": "Anlegen",
    "wardrobe.equipped": "Angelegt",
    "wardrobe.get": "Im Laden",
    "slot.color": "Farbe",
    "slot.barrel": "Kanone",
    "slot.topper": "Aufsatz",
    "slot.trail": "Leuchtspur",
    "slot.boom": "Explosion",
    "rarity.common": "Gew\xF6hnlich",
    "rarity.rare": "Selten",
    "rarity.epic": "Episch",
    "rarity.legendary": "Legend\xE4r",
    "weapon.ice": "Eisbombe",
    "weapon.sparks": "Funkenregen",
    "missions.title": "AUFGABEN",
    "missions.daily": "Heute",
    "missions.weekly": "Diese Woche",
    "missions.done": "Geschafft!",
    "mission.win": "Gewinne {n} Duelle",
    "mission.play": "Spiele {n} Duelle",
    "mission.hitBouncer": "Triff {n}-mal mit dem H\xFCpfer",
    "mission.hitFan": "Triff {n}-mal mit dem F\xE4cher",
    "mission.trees": "F\xE4lle {n} B\xE4ume",
    "mission.direct": "Schaffe {n} Volltreffer",
    "mission.stars": "Sammle {n} Sterne",
    "mission.abyss": "St\xFCrze {n} Gegner in die Tiefe",
    "mission.rock": "Sprenge {n} Brocken Gel\xE4nde",
    "mission.boss": "Besiege {n} Boss",
    "chest.title": "\xDCberraschungskiste",
    "chest.in": "Kiste in {n} Duellen",
    "chest.ready": "Kiste bereit!",
    "chest.open": "\xD6FFNEN",
    "chest.coins": "+{n} M\xFCnzen",
    "chest.skin": "Neu: {name}",
    "chest.special": "Spezialwaffe: {name}!",
    "chest.ok": "SUPER",
    "trophies.title": "ERFOLGE",
    "trophies.medals": "Boss-Medaillen",
    "trophies.achievements": "Erfolge",
    "world.glutcanyon": "Glutcanyon",
    "world.frost": "Frostspitzen",
    "world.mushroom": "Leuchtpilzwald",
    "world.scrap": "Schrottstadt",
    "world.volcano": "Vulkanherz",
    "over.coins": "M\xFCnzen",
    "over.xp": "XP",
    "over.levelUp": "LEVEL {n}!",
    "over.missionDone": "Aufgabe geschafft: +{n}",
    "over.newAch": "Erfolg: {name}",
    "over.medal": "Medaille: {name}",
    "over.chest": "\xDCberraschungskiste!",
    "over.chestIn": "Kiste in {n} Duellen",
    "over.halfCoins": "mit Hilfe: halbe M\xFCnzen",
    "ach.firstWin": "Erster Sieg",
    "ach.firstWin.d": "Gewinne dein erstes Duell",
    "ach.abyss": "Ab in die Tiefe",
    "ach.abyss.d": "Sprenge einen Gegner in den Abgrund",
    "ach.oneShot": "Ein Schuss",
    "ach.oneShot.d": "Gewinne mit einem einzigen Schuss",
    "ach.trees100": "Holzf\xE4ller",
    "ach.trees100.d": "F\xE4lle 100 B\xE4ume",
    "ach.direct25": "Scharfsch\xFCtze",
    "ach.direct25.d": "25 Volltreffer",
    "ach.boss1": "Bossbezwinger",
    "ach.boss1.d": "Besiege deinen ersten Boss",
    "ach.stage25": "Weit gekommen",
    "ach.stage25.d": "Schaffe Stufe 25",
    "ach.stage50": "Halbe Hundert",
    "ach.stage50.d": "Schaffe Stufe 50",
    "ach.stage100": "Legende",
    "ach.stage100.d": "Schaffe Stufe 100",
    "ach.flawless": "Unber\xFChrt",
    "ach.flawless.d": "Gewinne ohne Schaden",
    "ach.stars3x10": "Sternenj\xE4ger",
    "ach.stars3x10.d": "3 Sterne in 10 Stufen",
    "ach.allWeapons": "Waffennarr",
    "ach.allWeapons.d": "Benutze alle 6 Grundwaffen",
    "ach.shopper": "Erster Einkauf",
    "ach.shopper.d": "Kaufe etwas im Laden",
    "ach.streak7": "Treue Woche",
    "ach.streak7.d": "Erreiche Tag 7 der Serie",
    "ach.duels50": "Dauerfeuer",
    "ach.duels50.d": "Spiele 50 Duelle",
    "item.c_cyan": "T\xFCrkis",
    "item.c_lime": "Limette",
    "item.c_sun": "Sonne",
    "item.c_grape": "Traube",
    "item.c_coral": "Koralle",
    "item.c_mint": "Minze",
    "item.c_snow": "Schnee",
    "item.c_night": "Nacht",
    "item.c_gold": "Gold",
    "item.c_chrome": "Chrom",
    "item.b_std": "Standard",
    "item.b_long": "Lang",
    "item.b_wide": "Breit",
    "item.b_double": "Doppelt",
    "item.b_star": "Sternspitze",
    "item.t_antenna": "Antenne",
    "item.t_none": "Ohne",
    "item.t_cap": "Kappe",
    "item.t_party": "Partyhut",
    "item.t_tophat": "Zylinder",
    "item.t_propeller": "Propeller",
    "item.t_crown": "Krone",
    "item.r_std": "Standard",
    "item.r_pink": "Pink",
    "item.r_ice": "Eis",
    "item.r_fire": "Feuer",
    "item.r_rainbow": "Regenbogen",
    "item.x_std": "Standard",
    "item.x_pink": "Pink",
    "item.x_green": "Gr\xFCn",
    "item.x_blue": "Blau",
    "item.x_gold": "Gold",
    "item.t_flag_de": "Wimpel Deutschland",
    "item.t_flag_at": "Wimpel \xD6sterreich",
    "item.t_flag_fr": "Wimpel Frankreich",
    "item.t_flag_it": "Wimpel Italien",
    "item.t_flag_nl": "Wimpel Niederlande",
    "item.t_flag_be": "Wimpel Belgien",
    "item.t_flag_pl": "Wimpel Polen",
    "item.t_flag_ua": "Wimpel Ukraine",
    "item.t_flag_ie": "Wimpel Irland",
    "item.t_flag_es": "Wimpel Spanien",
    "item.t_flag_hu": "Wimpel Ungarn",
    "item.t_flag_lt": "Wimpel Litauen",
    // phase 3: modes
    "title.modes": "Modi",
    "modes.title": "MODI",
    "mode.ladder": "Stufenleiter",
    "mode.ladder.d": "Endlose Duelle, jede Stufe eine feste Karte.",
    "mode.survival": "\xDCberlebenskette",
    "mode.survival.d": "Ein Bot nach dem anderen. Leben f\xFCllt sich nur teilweise auf.",
    "mode.daily": "Tagesduell",
    "mode.daily.d": "Heute f\xFCr alle gleich: Karte, Wind, Gegner. Wie wenig Sch\xFCsse brauchst du?",
    "mode.free": "Freies Duell",
    "mode.free.d": "Welt und Bot-St\xE4rke frei w\xE4hlbar, alle Waffen. Ohne Belohnungen.",
    "mode.opponent": "GEGNER {n}",
    "records.stage": "Beste Stufe: {n}",
    "records.survival": "Rekord: {n} Gegner",
    "records.dailyToday": "Heute: {n} Sch\xFCsse",
    "records.dailyOpen": "Heute noch offen",
    "records.free": "Siege: Leicht {e} \xB7 Mittel {m} \xB7 Schwer {h}",
    "free.world": "Welt",
    "free.bot": "Bot-St\xE4rke",
    "free.easy": "Leicht",
    "free.medium": "Mittel",
    "free.hard": "Schwer",
    "free.note": "\xDCbungsplatz: alle Waffen, keine Zug-Uhr, keine M\xFCnzen.",
    "free.wins": "{n} Siege",
    "free.noRewards": "Freies Duell: ohne Belohnungen",
    "survival.over": "KETTE VORBEI",
    "survival.result": "{n} Gegner besiegt",
    "daily.result": "Geschafft mit {n} Sch\xFCssen",
    "daily.best": "BESTWERT HEUTE!",
    "daily.retry": "Versuch {n}: probier es nochmal",
    "daily.again": "BESSER?",
    // phase 4: ads
    "ad.second": "ZWEITE CHANCE?",
    "ad.secondText": "Mit {n} Lebenspunkten weiterk\xE4mpfen.",
    "ad.watch": "WEITERK\xC4MPFEN",
    "ad.no": "Nein danke",
    "ad.badge": "Werbung",
    "ad.double": "M\xFCnzen \xD72",
    "ad.doubled": "Verdoppelt!",
    "ad.revived": "WEITER GEHT\u2019S!"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/i18n/en.js
  var en_default = {
    "title.play": "PLAY",
    "title.stage": "Stage {n}",
    "title.best": "Best stage: {n}",
    "title.first": "Your first duel",
    "title.portrait": "Plays nicer sideways",
    "title.keys": "Arrows aim \xB7 A/D drive \xB7 Space fire \xB7 1\u20134 weapons",
    "hud.you": "YOU",
    "hud.stage": "STAGE {n}",
    "hud.boss": "BOSS",
    "hud.wind": "WIND",
    "hud.fuel": "FUEL",
    "hud.angle": "ANGLE",
    "hud.power": "POWER",
    "hud.fire": "FIRE",
    "banner.direct": "DIRECT HIT!",
    "banner.wind": "WIND!",
    "banner.clock": "12 SECONDS!",
    "banner.boss": "BOSS!",
    "banner.two": "TWO ENEMIES!",
    "banner.newWeapon": "NEW: {w}",
    "banner.abyss": "INTO THE ABYSS!",
    "banner.yourTurn": "YOUR TURN",
    "banner.timeout": "TIME!",
    "banner.empty": "EMPTY",
    "tut.drag": "Drag",
    "tut.fire": "Fire!",
    "tut.drive": "Drive",
    "tut.weapon": "Weapon",
    "weapon.shell": "Shell",
    "weapon.fan": "Fan",
    "weapon.bouncer": "Bouncer",
    "weapon.driller": "Driller",
    "weapon.wall": "Dirt Wall",
    "weapon.bigboom": "Big Boom",
    "weapon.ember": "Ember Rain",
    "loadout.title": "PICK 3 WEAPONS",
    "loadout.go": "GO!",
    "loadout.always": "always on board",
    "pause.title": "PAUSE",
    "pause.resume": "RESUME",
    "pause.restart": "Restart",
    "pause.settings": "Settings",
    "pause.menu": "Menu",
    "win.title": "VICTORY!",
    "win.stage": "Stage {n} cleared",
    "win.next": "NEXT",
    "win.again": "Again",
    "win.record": "NEW BEST!",
    "win.helped": "won with help",
    "lose.title": "SO CLOSE!",
    "lose.stage": "Stage {n}",
    "lose.again": "AGAIN",
    "over.menu": "Menu",
    "over.shots": "Shots",
    "over.hits": "Hit rate",
    "over.time": "Time",
    "tip.trail": "Tip: the dashed line shows your last shot. Adjust a little from there.",
    "tip.fine": "Tip: the + and \u2212 buttons change angle and power by exactly 1.",
    "tip.drive": "Tip: drive behind a rock tower to take cover.",
    "tip.driller": "Tip: the Driller digs under the enemy. Without ground it falls!",
    "tip.wind": "Tip: wind pushes your shell. Aim against it.",
    "tip.cover": "Tip: a high lob flies over towers.",
    "set.title": "SETTINGS",
    "set.music": "Music",
    "set.sfx": "Effects",
    "set.haptics": "Vibration",
    "set.shake": "Screen shake",
    "set.controls": "Controls",
    "set.ctl.anywhere": "Anywhere",
    "set.ctl.moveLeft": "Move left",
    "set.ctl.moveRight": "Move right",
    "set.longAim": "Long aiming help",
    "set.noClock": "No turn clock",
    "set.helpNote": "Stages won with help count normally.",
    "set.lang": "Language",
    "set.quality": "Graphics",
    "set.q.auto": "Auto",
    "set.q.high": "High",
    "set.q.medium": "Medium",
    "set.q.low": "Low",
    "set.debug": "Test panel",
    "set.back": "BACK",
    "on": "On",
    "off": "Off",
    "lang.auto": "Auto",
    "nocanvas": "This device cannot show the game.",
    "readonly": "Saving is not available right now.",
    // phase 2: rewards
    "title.shop": "Shop",
    "title.wardrobe": "Wardrobe",
    "title.missions": "Missions",
    "title.trophies": "Trophies",
    "title.level": "Level {n}",
    "streak.toast": "Streak day {d}: +{n} coins",
    "streak.title": "Daily streak",
    "streak.day": "Day {d}",
    "streak.note": "A missed day only costs one day.",
    "shop.title": "SHOP",
    "shop.weapons": "Weapons",
    "shop.skins": "Skins",
    "shop.buy": "Buy",
    "shop.owned": "Owned",
    "shop.max": "MAX",
    "shop.locked": "from stage {n}",
    "shop.level": "Level {n}/3",
    "upg.damage": "+10% damage",
    "upg.radius": "+10% radius",
    "shop.special": "Special weapon, 2 per duel",
    "wardrobe.title": "WARDROBE",
    "wardrobe.equip": "Equip",
    "wardrobe.equipped": "Equipped",
    "wardrobe.get": "In the shop",
    "slot.color": "Colour",
    "slot.barrel": "Barrel",
    "slot.topper": "Topper",
    "slot.trail": "Trail",
    "slot.boom": "Explosion",
    "rarity.common": "Common",
    "rarity.rare": "Rare",
    "rarity.epic": "Epic",
    "rarity.legendary": "Legendary",
    "weapon.ice": "Ice Bomb",
    "weapon.sparks": "Spark Rain",
    "missions.title": "MISSIONS",
    "missions.daily": "Today",
    "missions.weekly": "This week",
    "missions.done": "Done!",
    "mission.win": "Win {n} duels",
    "mission.play": "Play {n} duels",
    "mission.hitBouncer": "Hit {n} times with the Bouncer",
    "mission.hitFan": "Hit {n} times with the Fan",
    "mission.trees": "Knock down {n} trees",
    "mission.direct": "Land {n} direct hits",
    "mission.stars": "Collect {n} stars",
    "mission.abyss": "Send {n} enemies into the abyss",
    "mission.rock": "Blast {n} chunks of ground",
    "mission.boss": "Beat {n} boss",
    "chest.title": "Surprise chest",
    "chest.in": "Chest in {n} duels",
    "chest.ready": "Chest ready!",
    "chest.open": "OPEN",
    "chest.coins": "+{n} coins",
    "chest.skin": "New: {name}",
    "chest.special": "Special weapon: {name}!",
    "chest.ok": "GREAT",
    "trophies.title": "TROPHIES",
    "trophies.medals": "Boss medals",
    "trophies.achievements": "Achievements",
    "world.glutcanyon": "Ember Canyon",
    "world.frost": "Frost Peaks",
    "world.mushroom": "Glow Forest",
    "world.scrap": "Scrap City",
    "world.volcano": "Volcano Heart",
    "over.coins": "Coins",
    "over.xp": "XP",
    "over.levelUp": "LEVEL {n}!",
    "over.missionDone": "Mission done: +{n}",
    "over.newAch": "Achievement: {name}",
    "over.medal": "Medal: {name}",
    "over.chest": "Surprise chest!",
    "over.chestIn": "Chest in {n} duels",
    "over.halfCoins": "with help: half coins",
    "ach.firstWin": "First win",
    "ach.firstWin.d": "Win your first duel",
    "ach.abyss": "Into the abyss",
    "ach.abyss.d": "Blast an enemy into the abyss",
    "ach.oneShot": "One shot",
    "ach.oneShot.d": "Win with a single shot",
    "ach.trees100": "Lumberjack",
    "ach.trees100.d": "Knock down 100 trees",
    "ach.direct25": "Sharpshooter",
    "ach.direct25.d": "25 direct hits",
    "ach.boss1": "Boss breaker",
    "ach.boss1.d": "Beat your first boss",
    "ach.stage25": "Going far",
    "ach.stage25.d": "Clear stage 25",
    "ach.stage50": "Half a hundred",
    "ach.stage50.d": "Clear stage 50",
    "ach.stage100": "Legend",
    "ach.stage100.d": "Clear stage 100",
    "ach.flawless": "Untouched",
    "ach.flawless.d": "Win without taking damage",
    "ach.stars3x10": "Star hunter",
    "ach.stars3x10.d": "3 stars on 10 stages",
    "ach.allWeapons": "Arsenal",
    "ach.allWeapons.d": "Use all 6 basic weapons",
    "ach.shopper": "First purchase",
    "ach.shopper.d": "Buy something in the shop",
    "ach.streak7": "Loyal week",
    "ach.streak7.d": "Reach day 7 of the streak",
    "ach.duels50": "Rapid fire",
    "ach.duels50.d": "Play 50 duels",
    "item.c_cyan": "Teal",
    "item.c_lime": "Lime",
    "item.c_sun": "Sun",
    "item.c_grape": "Grape",
    "item.c_coral": "Coral",
    "item.c_mint": "Mint",
    "item.c_snow": "Snow",
    "item.c_night": "Night",
    "item.c_gold": "Gold",
    "item.c_chrome": "Chrome",
    "item.b_std": "Standard",
    "item.b_long": "Long",
    "item.b_wide": "Wide",
    "item.b_double": "Double",
    "item.b_star": "Star tip",
    "item.t_antenna": "Antenna",
    "item.t_none": "None",
    "item.t_cap": "Cap",
    "item.t_party": "Party hat",
    "item.t_tophat": "Top hat",
    "item.t_propeller": "Propeller",
    "item.t_crown": "Crown",
    "item.r_std": "Standard",
    "item.r_pink": "Pink",
    "item.r_ice": "Ice",
    "item.r_fire": "Fire",
    "item.r_rainbow": "Rainbow",
    "item.x_std": "Standard",
    "item.x_pink": "Pink",
    "item.x_green": "Green",
    "item.x_blue": "Blue",
    "item.x_gold": "Gold",
    "item.t_flag_de": "Germany pennant",
    "item.t_flag_at": "Austria pennant",
    "item.t_flag_fr": "France pennant",
    "item.t_flag_it": "Italy pennant",
    "item.t_flag_nl": "Netherlands pennant",
    "item.t_flag_be": "Belgium pennant",
    "item.t_flag_pl": "Poland pennant",
    "item.t_flag_ua": "Ukraine pennant",
    "item.t_flag_ie": "Ireland pennant",
    "item.t_flag_es": "Spain pennant",
    "item.t_flag_hu": "Hungary pennant",
    "item.t_flag_lt": "Lithuania pennant",
    // phase 3: modes
    "title.modes": "Modes",
    "modes.title": "MODES",
    "mode.ladder": "Stage ladder",
    "mode.ladder.d": "Endless duels, every stage a fixed map.",
    "mode.survival": "Survival chain",
    "mode.survival.d": "One bot after another. Health only partly refills.",
    "mode.daily": "Daily duel",
    "mode.daily.d": "The same for everyone today: map, wind, enemy. How few shots do you need?",
    "mode.free": "Free duel",
    "mode.free.d": "Pick the world and bot strength, all weapons. No rewards.",
    "mode.opponent": "ENEMY {n}",
    "records.stage": "Best stage: {n}",
    "records.survival": "Record: {n} enemies",
    "records.dailyToday": "Today: {n} shots",
    "records.dailyOpen": "Not played today",
    "records.free": "Wins: easy {e} \xB7 medium {m} \xB7 hard {h}",
    "free.world": "World",
    "free.bot": "Bot strength",
    "free.easy": "Easy",
    "free.medium": "Medium",
    "free.hard": "Hard",
    "free.note": "Practice: all weapons, no turn clock, no coins.",
    "free.wins": "{n} wins",
    "free.noRewards": "Free duel: no rewards",
    "survival.over": "CHAIN OVER",
    "survival.result": "{n} enemies beaten",
    "daily.result": "Won with {n} shots",
    "daily.best": "BEST TODAY!",
    "daily.retry": "Try {n}: have another go",
    "daily.again": "BETTER?",
    // phase 4: ads
    "ad.second": "SECOND CHANCE?",
    "ad.secondText": "Fight on with {n} health.",
    "ad.watch": "FIGHT ON",
    "ad.no": "No thanks",
    "ad.badge": "Ad",
    "ad.double": "Coins \xD72",
    "ad.doubled": "Doubled!",
    "ad.revived": "BACK IN THE FIGHT!"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/core/constants.js
  var W = 1600;
  var H = 640;
  var CELL = 4;
  var GW = W / CELL;
  var GH = H / CELL;
  var DT = 1 / 120;
  var GRAVITY = 400;
  var WIND_ACC = 7;
  var MAX_SPEED = 840;
  var WIND_MAX_CAP = 10;
  var TANK = {
    size: 1.3,
    width: 40,
    radius: 18,
    centerUp: 14,
    pivotUp: 18,
    barrel: 26,
    hp: 100,
    fuel: 100,
    fuelPerUnit: 0.72,
    driveSpeed: 62,
    climb: 7,
    maxDrop: 34,
    slideSpeed: 26,
    fallDamageFrom: 70
  };
  var TURN_CLOCK = 12;
  var CLOCK_FROM_STAGE = 4;
  var WIND_FROM_STAGE = 4;
  var SELF_SAFE_TIME = 0.12;

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/render/style.js
  var STYLES = {
    neon: {
      outline: "rgba(10, 4, 20, 0.95)",
      outlineWidth: 2,
      glow: 1,
      font: "'Lilita One', 'Fredoka', system-ui, sans-serif"
    },
    comic: {
      outline: "#1b1030",
      outlineWidth: 3.5,
      glow: 0.25,
      font: "'Lilita One', 'Fredoka', system-ui, sans-serif"
    }
  };
  var WORLDS = {
    glutcanyon: {
      sky: [
        "#0b0320",
        "#2a0a3d",
        "#6b1a3a",
        "#c2412b"
      ],
      stars: "rgba(255, 236, 214, 0.9)",
      moon: "#ffd9a8",
      farHills: "#3a0f2e",
      nearHills: "#55152b",
      hills: "mesa",
      liquid: "lava",
      lava: [
        "#ffef8a",
        "#ff8a1f",
        "#d81e1e"
      ],
      lavaGlow: "rgba(255, 110, 30, 0.55)",
      rim: [
        255,
        196,
        96
      ],
      rimDark: [
        228,
        104,
        46
      ],
      rock: [
        [
          222,
          92,
          54
        ],
        [
          196,
          68,
          48
        ],
        [
          170,
          52,
          50
        ],
        [
          140,
          40,
          54
        ]
      ],
      deep: [
        70,
        18,
        42
      ],
      lit: "rgba(255, 178, 96, 0.38)",
      dirt: [
        [
          150,
          92,
          60
        ],
        [
          124,
          72,
          50
        ]
      ],
      dirtRim: [
        214,
        152,
        98
      ],
      tree: "burnt",
      treeTrunk: "#2a1020",
      treeEmber: "#ff9a3c",
      crater: "rgba(255, 120, 40, 0.9)",
      debris: "rock"
    },
    frost: {
      sky: [
        "#020b24",
        "#0b2452",
        "#1f4f8a",
        "#6fb3d9"
      ],
      stars: "rgba(220, 240, 255, 0.95)",
      moon: "#e8f6ff",
      farHills: "#16325c",
      nearHills: "#1f4677",
      hills: "peaks",
      liquid: "water",
      lava: [
        "#bff4ff",
        "#3fb8ff",
        "#1452a8"
      ],
      lavaGlow: "rgba(80, 190, 255, 0.45)",
      rim: [
        240,
        252,
        255
      ],
      rimDark: [
        150,
        210,
        245
      ],
      rock: [
        [
          120,
          168,
          214
        ],
        [
          96,
          142,
          196
        ],
        [
          78,
          118,
          176
        ],
        [
          62,
          96,
          156
        ]
      ],
      deep: [
        20,
        32,
        78
      ],
      lit: "rgba(230, 248, 255, 0.45)",
      dirt: [
        [
          200,
          220,
          236
        ],
        [
          176,
          200,
          222
        ]
      ],
      dirtRim: [
        255,
        255,
        255
      ],
      ice: {
        fill: [
          168,
          232,
          255
        ],
        rim: [
          255,
          255,
          255
        ]
      },
      tree: "pine",
      treeTrunk: "#183052",
      treeEmber: "#bff4ff",
      crater: "rgba(140, 220, 255, 0.9)",
      debris: "ice"
    },
    mushroom: {
      sky: [
        "#05021a",
        "#1a0a3e",
        "#3a1066",
        "#7a2a8a"
      ],
      stars: "rgba(230, 210, 255, 0.9)",
      moon: "#e6ffd0",
      farHills: "#1e0b3a",
      nearHills: "#2c1052",
      hills: "domes",
      liquid: "goo",
      lava: [
        "#eaff9a",
        "#9dff3c",
        "#2aa84a"
      ],
      lavaGlow: "rgba(150, 255, 80, 0.45)",
      rim: [
        190,
        255,
        140
      ],
      rimDark: [
        90,
        200,
        120
      ],
      rock: [
        [
          96,
          66,
          150
        ],
        [
          80,
          54,
          132
        ],
        [
          66,
          44,
          116
        ],
        [
          54,
          36,
          100
        ]
      ],
      deep: [
        22,
        10,
        46
      ],
      lit: "rgba(170, 255, 150, 0.32)",
      dirt: [
        [
          120,
          86,
          70
        ],
        [
          100,
          70,
          58
        ]
      ],
      dirtRim: [
        170,
        130,
        100
      ],
      shroom: {
        cap: [
          255,
          70,
          180
        ],
        spot: [
          255,
          230,
          250
        ],
        stem: [
          240,
          225,
          210
        ]
      },
      tree: "shroom",
      treeTrunk: "#efe2d2",
      treeEmber: "#3dfcff",
      crater: "rgba(160, 255, 120, 0.9)",
      debris: "shroom"
    },
    scrap: {
      sky: [
        "#04040c",
        "#141a2c",
        "#2b3048",
        "#6a5a5a"
      ],
      stars: "rgba(255, 240, 220, 0.6)",
      moon: "#ffe0a0",
      farHills: "#1a1e2e",
      nearHills: "#242a3e",
      hills: "skyline",
      liquid: "oil",
      lava: [
        "#ffd27a",
        "#ff7a3c",
        "#3a2a40"
      ],
      lavaGlow: "rgba(255, 140, 60, 0.35)",
      rim: [
        255,
        214,
        120
      ],
      rimDark: [
        200,
        140,
        80
      ],
      rock: [
        [
          120,
          112,
          120
        ],
        [
          104,
          96,
          108
        ],
        [
          88,
          80,
          96
        ],
        [
          72,
          66,
          84
        ]
      ],
      deep: [
        26,
        24,
        38
      ],
      lit: "rgba(255, 220, 160, 0.25)",
      dirt: [
        [
          130,
          100,
          80
        ],
        [
          110,
          84,
          68
        ]
      ],
      dirtRim: [
        190,
        150,
        110
      ],
      build: {
        wall: [
          70,
          78,
          110
        ],
        wall2: [
          58,
          64,
          94
        ],
        window: [
          255,
          214,
          110
        ],
        frame: [
          30,
          34,
          52
        ]
      },
      tree: "antenna",
      treeTrunk: "#2a2e40",
      treeEmber: "#ff4a4a",
      crater: "rgba(255, 160, 70, 0.85)",
      debris: "metal"
    },
    volcano: {
      sky: [
        "#080000",
        "#260404",
        "#5a0c08",
        "#b02a10"
      ],
      stars: "rgba(255, 200, 160, 0.6)",
      moon: "#ff9a5a",
      farHills: "#2a0606",
      nearHills: "#3c0a08",
      hills: "cones",
      liquid: "lava",
      lava: [
        "#fff6a0",
        "#ff6a10",
        "#b80c0c"
      ],
      lavaGlow: "rgba(255, 90, 20, 0.7)",
      rim: [
        255,
        150,
        60
      ],
      rimDark: [
        200,
        60,
        30
      ],
      rock: [
        [
          74,
          52,
          56
        ],
        [
          62,
          42,
          48
        ],
        [
          52,
          34,
          42
        ],
        [
          42,
          28,
          36
        ]
      ],
      deep: [
        30,
        8,
        10
      ],
      lit: "rgba(255, 110, 40, 0.42)",
      dirt: [
        [
          90,
          60,
          50
        ],
        [
          76,
          50,
          44
        ]
      ],
      dirtRim: [
        160,
        100,
        70
      ],
      tree: "basalt",
      treeTrunk: "#1a0a0a",
      treeEmber: "#ff6a1a",
      crater: "rgba(255, 90, 20, 1)",
      debris: "rock"
    }
  };
  function worldStyle(id, round = 0) {
    const base = WORLDS[id] || WORLDS.glutcanyon;
    if (!round) return base;
    const k = Math.max(0.55, 1 - 0.18 * round);
    const dim = (c) => c.map((v) => Math.round(v * k));
    const dimHex = (h) => {
      const n = parseInt(h.slice(1), 16);
      return "#" + [
        n >> 16,
        n >> 8 & 255,
        n & 255
      ].map((v) => Math.round(v * k).toString(16).padStart(2, "0")).join("");
    };
    return {
      ...base,
      sky: base.sky.map(dimHex),
      farHills: dimHex(base.farHills),
      nearHills: dimHex(base.nearHills),
      rock: base.rock.map(dim),
      deep: dim(base.deep),
      dirt: base.dirt.map(dim)
    };
  }
  var TANKS = {
    hero: {
      body: "#38e8ff",
      bodyDark: "#1588b8",
      track: "#20263f",
      barrel: "#d8fbff",
      glow: "#39f3ff",
      eye: "#ffffff",
      pupil: "#12032b"
    },
    enemies: [
      {
        body: "#ff4fa8",
        bodyDark: "#a3226a",
        track: "#2a1630",
        barrel: "#ffd0e8",
        glow: "#ff3dd8",
        eye: "#ffffff",
        pupil: "#12032b",
        brow: true
      },
      {
        body: "#b8ff4a",
        bodyDark: "#5e9a12",
        track: "#1e2a14",
        barrel: "#f0ffd0",
        glow: "#a8ff3d",
        eye: "#ffffff",
        pupil: "#12032b",
        brow: true,
        slit: true
      }
    ],
    boss: {
      body: "#3a1424",
      bodyDark: "#1a0710",
      track: "#12060c",
      barrel: "#ff8a3c",
      glow: "#ff5a1f",
      eye: "#ffe36b",
      pupil: "#5a0000",
      brow: true,
      crown: "#ff8a3c",
      cracks: "#ff6a1f"
    }
  };
  var FX = {
    shell: "#ffe36b",
    fan: "#7dfcff",
    bouncer: "#a8ff3d",
    driller: "#ffb03c",
    wall: "#d9a46a",
    bigboom: "#ff5a1f",
    ember: "#ff7a2a",
    ice: "#a8f0ff",
    sparks: "#ff9af0",
    bomblet: "#ff9a3c",
    fire: [
      "#fff6c8",
      "#ffd04a",
      "#ff7a1f",
      "#d8261e"
    ],
    smoke: "rgba(60, 26, 54, 0.55)",
    spark: "#ffd77a",
    aim: "rgba(255, 255, 255, 0.95)",
    aimLong: "rgba(255, 240, 160, 0.75)",
    trail: "rgba(125, 252, 255, 0.45)",
    damage: "#ffffff",
    damageBig: "#ffe14d"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/core/terrain.js
  var AIR = 0;
  var ROCK = 1;
  var DIRT = 2;
  var ICE = 3;
  var BUILD = 4;
  var SHROOM = 5;
  function createTerrain() {
    const cells = new Uint8Array(GW * GH);
    const t2 = {
      cells,
      gw: GW,
      gh: GH,
      version: 0,
      cell(gx, gy) {
        if (gx < 0 || gx >= GW || gy < 0) return AIR;
        if (gy >= GH) return AIR;
        return cells[gy * GW + gx];
      },
      solid(wx, wy) {
        if (wy < 0 || wx < 0 || wx >= W || wy >= H) return false;
        return cells[(wy / CELL | 0) * GW + (wx / CELL | 0)] !== AIR;
      },
      set(gx, gy, v) {
        if (gx < 0 || gx >= GW || gy < 0 || gy >= GH) return;
        cells[gy * GW + gx] = v;
      },
      // Top of the first solid cell at or below wy (scanning at most maxDown units).
      // Returns null if there is none (abyss or open air).
      surfaceBelow(wx, wy, maxDown = H) {
        if (wx < 0 || wx >= W) return null;
        const gx = wx / CELL | 0;
        let gy = Math.max(0, Math.floor(wy / CELL));
        const end = Math.min(GH - 1, Math.floor((wy + maxDown) / CELL));
        for (; gy <= end; gy++) if (cells[gy * GW + gx] !== AIR) return gy * CELL;
        return null;
      },
      // Highest solid point of a column (null over an abyss).
      top(wx) {
        return t2.surfaceBelow(wx, 0, H);
      },
      // Removes a disc. Returns the number of removed cells.
      carve(wx, wy, r) {
        let removed = 0;
        const r2 = r * r;
        const x0 = Math.max(0, Math.floor((wx - r) / CELL)), x1 = Math.min(GW - 1, Math.floor((wx + r) / CELL));
        const y0 = Math.max(0, Math.floor((wy - r) / CELL)), y1 = Math.min(GH - 1, Math.floor((wy + r) / CELL));
        for (let gy = y0; gy <= y1; gy++) {
          const cy = gy * CELL + CELL / 2 - wy;
          for (let gx = x0; gx <= x1; gx++) {
            const cx = gx * CELL + CELL / 2 - wx;
            if (cx * cx + cy * cy <= r2) {
              const i = gy * GW + gx;
              if (cells[i] !== AIR) {
                cells[i] = AIR;
                removed++;
              }
            }
          }
        }
        if (removed) t2.version++;
        return removed;
      },
      // Adds material in a disc, but never inside a protected area (keep(wx, wy) → true).
      fill(wx, wy, r, mat = DIRT, keep = null) {
        let added = 0;
        const r2 = r * r;
        const x0 = Math.max(0, Math.floor((wx - r) / CELL)), x1 = Math.min(GW - 1, Math.floor((wx + r) / CELL));
        const y0 = Math.max(0, Math.floor((wy - r) / CELL)), y1 = Math.min(GH - 1, Math.floor((wy + r) / CELL));
        for (let gy = y0; gy <= y1; gy++) {
          const py = gy * CELL + CELL / 2;
          for (let gx = x0; gx <= x1; gx++) {
            const px = gx * CELL + CELL / 2;
            const dx = px - wx, dy = py - wy;
            if (dx * dx + dy * dy > r2) continue;
            const i = gy * GW + gx;
            if (cells[i] !== AIR) continue;
            if (keep && keep(px, py)) continue;
            cells[i] = mat;
            added++;
          }
        }
        if (added) t2.version++;
        return added;
      },
      // Rock that no longer touches the ground breaks off. Returns the removed cells
      // as a flat list [gx, gy, material, …] for the debris particles.
      collapse() {
        const seen = new Uint8Array(GW * GH);
        const queue = new Int32Array(GW * GH);
        let head = 0, tail = 0;
        const base = (GH - 1) * GW;
        for (let gx = 0; gx < GW; gx++) {
          const i = base + gx;
          if (cells[i] !== AIR) {
            seen[i] = 1;
            queue[tail++] = i;
          }
        }
        while (head < tail) {
          const i = queue[head++];
          const gx = i % GW;
          const n1 = i - GW, n2 = i + GW;
          if (n1 >= 0 && !seen[n1] && cells[n1] !== AIR) {
            seen[n1] = 1;
            queue[tail++] = n1;
          }
          if (n2 < cells.length && !seen[n2] && cells[n2] !== AIR) {
            seen[n2] = 1;
            queue[tail++] = n2;
          }
          if (gx > 0 && !seen[i - 1] && cells[i - 1] !== AIR) {
            seen[i - 1] = 1;
            queue[tail++] = i - 1;
          }
          if (gx < GW - 1 && !seen[i + 1] && cells[i + 1] !== AIR) {
            seen[i + 1] = 1;
            queue[tail++] = i + 1;
          }
        }
        const out = [];
        for (let i = 0; i < cells.length; i++) {
          if (cells[i] !== AIR && !seen[i]) {
            out.push(i % GW, i / GW | 0, cells[i]);
            cells[i] = AIR;
          }
        }
        if (out.length) t2.version++;
        return out;
      },
      // Is this column an abyss (no ground at all)?
      isAbyss(wx) {
        return t2.top(wx) === null;
      },
      clone() {
        const c = createTerrain();
        c.cells.set(cells);
        c.version = t2.version;
        return c;
      }
    };
    return t2;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/render/tankdraw.js
  var TAU = Math.PI * 2;
  function createTankLook() {
    return {
      blink: 0,
      nextBlink: 2 + Math.random() * 3,
      squash: 0,
      shock: 0,
      mood: "normal",
      flash: 0,
      tilt: 0,
      hop: 0,
      wobble: 0,
      lookX: 1,
      lookY: 0,
      barrel: 0
    };
  }
  function updateTankLook(v, tank, dt, ground) {
    v.nextBlink -= dt;
    if (v.nextBlink <= 0) {
      v.blink = 0.14;
      v.nextBlink = 2 + Math.random() * 3.5;
    }
    v.blink = Math.max(0, v.blink - dt);
    v.squash = Math.max(0, v.squash - dt * 3.5);
    v.shock = Math.max(0, v.shock - dt);
    v.flash = Math.max(0, v.flash - dt * 3);
    v.wobble = tank.driving > 0 ? v.wobble + dt * 30 : 0;
    if (ground) {
      const target = Math.max(-0.45, Math.min(0.45, Math.atan2(ground.r - ground.l, ground.w)));
      v.tilt += (target - v.tilt) * Math.min(1, dt * 10);
    }
    const a = tank.angle * Math.PI / 180;
    v.lookX += (Math.cos(a) - v.lookX) * Math.min(1, dt * 8);
    v.lookY += (-Math.sin(a) * 0.6 - v.lookY) * Math.min(1, dt * 8);
    if (v.mood === "happy") v.hop += dt;
    if (v.mood === "sad") v.barrel = Math.min(1, v.barrel + dt * 1.5);
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function drawTank(ctx, tank, v, colors, style, time, size, glowSprite) {
    const hopY = v.mood === "happy" ? -Math.abs(Math.sin(v.hop * 7)) * 9 : 0;
    const bob = v.wobble ? Math.sin(v.wobble) * 0.8 : 0;
    ctx.save();
    ctx.translate(tank.x, tank.y + hopY + bob * 0.5);
    ctx.scale(size, size);
    ctx.rotate(v.tilt + (v.wobble ? Math.sin(v.wobble * 0.7) * 0.03 : 0));
    const sq = Math.sin(Math.min(1, v.squash) * Math.PI) * 0.22;
    ctx.scale(1 + sq, 1 - sq * 0.9);
    if (style.glow > 0) {
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.35 * style.glow;
      ctx.drawImage(glowSprite(colors.glow), -34, -44, 68, 56);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }
    const ol = style.outline, lw = style.outlineWidth;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const sad = v.barrel;
    let ang = tank.angle * Math.PI / 180;
    if (sad > 0) ang = ang * (1 - sad) + (tank.angle > 90 ? Math.PI * 1.15 : -Math.PI * 0.15) * sad;
    ctx.save();
    ctx.translate(0, -18);
    ctx.rotate(-ang - v.tilt);
    const recoil = Math.sin(Math.min(1, v.squash) * Math.PI) * 5;
    const shape = colors.barrelShape || "std";
    const len = shape === "long" ? 34 : 28, thick = shape === "wide" ? 9 : 6;
    const tube = (y, h) => {
      roundRect(ctx, -2 - recoil, y - h / 2, len, h, h / 2);
      ctx.fillStyle = colors.barrel;
      ctx.fill();
      ctx.strokeStyle = ol;
      ctx.lineWidth = lw;
      ctx.stroke();
      ctx.fillStyle = colors.bodyDark;
      ctx.fillRect(len - 7 - recoil, y - h / 2, 4, h);
    };
    if (shape === "double") {
      tube(-2.6, 4);
      tube(2.6, 4);
    } else tube(0, thick);
    if (shape === "star") {
      ctx.fillStyle = "#ffe36b";
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const r = k % 2 ? 2.4 : 5.5, a = k / 10 * TAU;
        ctx.lineTo(len - 1 - recoil + Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    roundRect(ctx, -20, -10, 40, 10, 5);
    ctx.fillStyle = colors.track;
    ctx.fill();
    ctx.strokeStyle = ol;
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    const roll = tank.x * 0.4 % 9;
    for (let i = -15; i <= 15; i += 9) {
      ctx.beginPath();
      ctx.arc(i + (roll > 4.5 ? 0.6 : 0), -5, 2.2, 0, TAU);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(-19, -9);
    ctx.lineTo(-17, -16);
    ctx.quadraticCurveTo(-15, -31, 0, -31);
    ctx.quadraticCurveTo(15, -31, 17, -16);
    ctx.lineTo(19, -9);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -31, 0, -9);
    g.addColorStop(0, colors.body);
    g.addColorStop(1, colors.bodyDark);
    ctx.fillStyle = v.flash > 0 ? "#ffffff" : g;
    ctx.fill();
    ctx.strokeStyle = ol;
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.ellipse(-7, -26, 5, 2.2, -0.4, 0, TAU);
    ctx.fill();
    if (colors.cracks) {
      ctx.strokeStyle = colors.cracks;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-12, -12);
      ctx.lineTo(-8, -16);
      ctx.lineTo(-10, -20);
      ctx.moveTo(11, -11);
      ctx.lineTo(8, -15);
      ctx.lineTo(12, -19);
      ctx.stroke();
    }
    if (colors.crown) {
      ctx.fillStyle = colors.crown;
      ctx.beginPath();
      ctx.moveTo(-9, -29);
      ctx.lineTo(-7, -37);
      ctx.lineTo(-3, -31);
      ctx.lineTo(0, -39);
      ctx.lineTo(3, -31);
      ctx.lineTo(7, -37);
      ctx.lineTo(9, -29);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ol;
      ctx.lineWidth = lw * 0.8;
      ctx.stroke();
    }
    if (colors.topper) drawTopper(ctx, colors.topper, ol, lw, time);
    ctx.fillStyle = "rgba(10,4,20,0.55)";
    ctx.beginPath();
    ctx.ellipse(0, -21, 11, 6.5, 0, 0, TAU);
    ctx.fill();
    const shock = v.shock > 0 || v.mood === "shock";
    const blink = v.blink > 0 && !shock ? 0.12 : 1;
    for (const side of [
      -1,
      1
    ]) {
      const ex = side * 5, ey = -21.5;
      ctx.save();
      ctx.translate(ex, ey);
      if (v.mood === "happy") {
        ctx.strokeStyle = colors.eye;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 1.5, 3, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        ctx.restore();
        continue;
      }
      const rx = shock ? 4.6 : 4, ry = (shock ? 5.6 : colors.slit ? 3.6 : 5) * blink;
      ctx.fillStyle = colors.eye;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, Math.max(0.5, ry), 0, 0, TAU);
      ctx.fill();
      if (blink > 0.5) {
        const pr = shock ? 1.4 : 2.2;
        ctx.fillStyle = colors.pupil;
        ctx.beginPath();
        ctx.arc(v.lookX * 1.6, v.lookY * 1.6 + (v.mood === "sad" ? 1.5 : 0), pr, 0, TAU);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(v.lookX * 1.6 - 0.8, v.lookY * 1.6 - 1, 0.7, 0, TAU);
        ctx.fill();
      }
      if (v.mood === "sad") {
        ctx.fillStyle = colors.bodyDark;
        ctx.fillRect(-5, -6, 10, 5);
      }
      ctx.restore();
      if (colors.brow && v.mood !== "happy") {
        ctx.strokeStyle = ol;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(ex - side * 4, ey - 6.5);
        ctx.lineTo(ex + side * 3, ey - 4.2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function drawTopper(ctx, tp, ol, lw, time) {
    const shape = tp.shape;
    if (!shape || shape === "none") return;
    ctx.save();
    ctx.translate(0, -30);
    ctx.strokeStyle = ol;
    ctx.lineWidth = lw * 0.8;
    if (shape === "antenna" || shape === "pennant") {
      ctx.strokeStyle = "#d8fbff";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(6, 1);
      ctx.lineTo(9, -15);
      ctx.stroke();
      if (shape === "antenna") {
        ctx.fillStyle = "#ff5fd8";
        ctx.beginPath();
        ctx.arc(9, -15, 2.2, 0, TAU);
        ctx.fill();
      } else {
        const [dir, ...cols] = tp.flag;
        const wave = Math.sin(time * 6) * 1.2;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(9, -15);
        ctx.lineTo(21, -12 + wave);
        ctx.lineTo(21, -5 + wave);
        ctx.lineTo(9, -8);
        ctx.closePath();
        ctx.clip();
        cols.forEach((c, i) => {
          ctx.fillStyle = c;
          if (dir === "h") ctx.fillRect(9, -15 + i * 10 / cols.length, 13, 10 / cols.length + 0.4);
          else ctx.fillRect(9 + i * 12 / cols.length, -16, 12 / cols.length + 0.4, 12);
        });
        ctx.restore();
      }
    } else if (shape === "cap") {
      ctx.fillStyle = "#ff4a6a";
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 5, 0, Math.PI, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(4, -1.5, 9, 2.5);
    } else if (shape === "party") {
      ctx.fillStyle = "#7dfcff";
      ctx.beginPath();
      ctx.moveTo(-6, 1);
      ctx.lineTo(0, -16);
      ctx.lineTo(6, 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#ff5fd8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-4, -4);
      ctx.lineTo(3, -3);
      ctx.moveTo(-2, -9);
      ctx.lineTo(2, -8);
      ctx.stroke();
      ctx.fillStyle = "#ffe36b";
      ctx.beginPath();
      ctx.arc(0, -16, 2.2, 0, TAU);
      ctx.fill();
    } else if (shape === "tophat") {
      ctx.fillStyle = "#1b1030";
      ctx.fillRect(-9, -1, 18, 3);
      ctx.fillRect(-6, -14, 12, 14);
      ctx.fillStyle = "#ff5fd8";
      ctx.fillRect(-6, -4, 12, 2.5);
    } else if (shape === "propeller") {
      ctx.fillStyle = "#ffe36b";
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 4, 0, Math.PI, TAU);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-0.8, -8, 1.6, 6);
      const k = Math.cos(time * 25);
      ctx.fillStyle = "#ff4a6a";
      ctx.beginPath();
      ctx.ellipse(0, -8, 11 * Math.abs(k) + 1, 1.8, 0, 0, TAU);
      ctx.fill();
    } else if (shape === "crown") {
      ctx.fillStyle = "#ffe36b";
      ctx.beginPath();
      ctx.moveTo(-8, 1);
      ctx.lineTo(-7, -8);
      ctx.lineTo(-3, -3);
      ctx.lineTo(0, -10);
      ctx.lineTo(3, -3);
      ctx.lineTo(7, -8);
      ctx.lineTo(8, 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ff3d6e";
      ctx.beginPath();
      ctx.arc(0, -3, 1.6, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/render/renderer.js
  var TAU2 = Math.PI * 2;
  function createRenderer(canvas) {
    const ctx = canvas.getContext("2d", {
      alpha: false
    });
    if (!ctx) throw new Error("no 2d context");
    let cssW = 1, cssH = 1, dpr = 1;
    let quality = "high";
    const style = STYLES.neon;
    let world = WORLDS.glutcanyon;
    const sprites = /* @__PURE__ */ new Map();
    const glowSprite = (color) => {
      let s = sprites.get(color);
      if (s) return s;
      s = document.createElement("canvas");
      s.width = s.height = 64;
      const g = s.getContext("2d");
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.18, color);
      grad.addColorStop(0.5, hexA(color, 0.35));
      grad.addColorStop(1, hexA(color, 0));
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      sprites.set(color, s);
      return s;
    };
    let sky = null;
    function buildSky() {
      sky = document.createElement("canvas");
      sky.width = Math.max(1, Math.round(cssW * dpr));
      sky.height = Math.max(1, Math.round(cssH * dpr));
      const g = sky.getContext("2d");
      const grad = g.createLinearGradient(0, 0, 0, sky.height);
      world.sky.forEach((c, i) => grad.addColorStop(i / (world.sky.length - 1), c));
      g.fillStyle = grad;
      g.fillRect(0, 0, sky.width, sky.height);
      let seed = 7;
      const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      g.fillStyle = world.stars;
      const n = Math.round(sky.width * sky.height / 5200);
      for (let i = 0; i < n; i++) {
        const y = rnd() * sky.height * 0.7;
        g.globalAlpha = 0.25 + rnd() * 0.75 * (1 - y / sky.height);
        const r = (rnd() < 0.08 ? 1.6 : 0.8) * dpr;
        g.beginPath();
        g.arc(rnd() * sky.width, y, r, 0, TAU2);
        g.fill();
      }
      g.globalAlpha = 1;
      const mx = sky.width * 0.78, my = sky.height * 0.2, mr = Math.min(sky.width, sky.height) * 0.07;
      const halo = g.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 4);
      halo.addColorStop(0, "rgba(255,210,160,0.35)");
      halo.addColorStop(1, "rgba(255,210,160,0)");
      g.fillStyle = halo;
      g.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
      g.fillStyle = world.moon;
      g.beginPath();
      g.arc(mx, my, mr, 0, TAU2);
      g.fill();
      g.fillStyle = "rgba(180,90,90,0.25)";
      g.beginPath();
      g.arc(mx - mr * 0.3, my - mr * 0.2, mr * 0.25, 0, TAU2);
      g.arc(mx + mr * 0.35, my + mr * 0.3, mr * 0.18, 0, TAU2);
      g.fill();
    }
    let hills = [];
    function buildHills() {
      hills = [
        0.25,
        0.5
      ].map((par, layer) => {
        let seed = 11 + layer * 31;
        const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
        const pts = [], lights = [];
        let x = -W;
        const base = layer ? 170 : 240, vary = layer ? 130 : 160;
        while (x < W * 2.2) {
          const h = base + rnd() * vary, w = 60 + rnd() * 160;
          if (world.hills === "peaks") {
            pts.push([
              x,
              H - h * 0.4
            ], [
              x + w * 0.5,
              H - h * 1.2
            ], [
              x + w,
              H - h * 0.4
            ]);
          } else if (world.hills === "domes") {
            for (let k = 0; k <= 6; k++) pts.push([
              x + w * k / 6,
              H - h * 0.5 - Math.sin(Math.PI * k / 6) * h * 0.6
            ]);
          } else if (world.hills === "skyline") {
            const bw = 30 + rnd() * 60, bh = h * (0.6 + rnd() * 0.8);
            pts.push([
              x,
              H - bh
            ], [
              x + bw,
              H - bh
            ]);
            for (let wy = H - bh + 10; wy < H - 20; wy += 14) for (let wx = x + 6; wx < x + bw - 6; wx += 12) if (rnd() < 0.3) lights.push([
              wx,
              wy
            ]);
            x += bw - w;
          } else if (world.hills === "cones") {
            pts.push([
              x,
              H - h * 0.3
            ], [
              x + w * 0.42,
              H - h * 1.1
            ], [
              x + w * 0.58,
              H - h * 1.1
            ], [
              x + w,
              H - h * 0.3
            ]);
            lights.push([
              x + w * 0.5,
              H - h * 1.1
            ]);
          } else {
            const flat = rnd() < 0.45;
            pts.push([
              x,
              H - h
            ], [
              x + w * (flat ? 0.15 : 0.5),
              H - h - (flat ? 0 : rnd() * 40)
            ], [
              x + w,
              H - h + rnd() * 30
            ]);
          }
          x += w;
        }
        return {
          par,
          pts,
          lights,
          color: layer ? world.nearHills : world.farHills
        };
      });
    }
    buildHills();
    const tCanvas = document.createElement("canvas");
    const tCtx = tCanvas.getContext("2d");
    const tex = document.createElement("canvas");
    let tRes = 0, tVersion = -1, tRef = null, tRefMap = null;
    function buildTexture(res) {
      tex.width = Math.round(W * res);
      tex.height = Math.round(H * res);
      const g = tex.getContext("2d");
      g.setTransform(res, 0, 0, res, 0, 0);
      const bands = world.rock;
      let seed = 3;
      const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      for (let y = 0, i = 0; y < H; i++) {
        const h = 10 + rnd() * 22;
        g.fillStyle = `rgb(${bands[i % bands.length].join(",")})`;
        g.beginPath();
        g.moveTo(0, y + h + 8);
        for (let x = 0; x <= W; x += 40) g.lineTo(x, y + Math.sin(x * 0.011 + i * 1.7) * 6 + Math.sin(x * 0.037 + i) * 2);
        g.lineTo(W, y + h + 12);
        g.lineTo(W, H);
        g.lineTo(0, H);
        g.closePath();
        g.fill();
        y += h;
      }
      g.strokeStyle = "rgba(30,6,24,0.35)";
      g.lineWidth = 1.2;
      for (let k = 0; k < 220; k++) {
        const x = rnd() * W, y = rnd() * H, l = 4 + rnd() * 10;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + l, y + (rnd() - 0.5) * 4);
        g.stroke();
      }
      const dark = g.createLinearGradient(0, H * 0.62, 0, H);
      dark.addColorStop(0, "rgba(0,0,0,0)");
      dark.addColorStop(1, `rgba(${world.deep.join(",")},0.7)`);
      g.fillStyle = dark;
      g.fillRect(0, 0, W, H);
    }
    function shapePath(g, cells, match, edges) {
      const half = CELL / 2;
      const at = (gx, gy) => gx < 0 ? at(0, gy) : gx >= GW ? at(GW - 1, gy) : gy < 0 ? 0 : gy >= GH ? at(gx, GH - 1) : match(cells[gy * GW + gx]) ? 1 : 0;
      g.beginPath();
      for (let gy = -1; gy < GH; gy++) {
        let run = -1;
        for (let gx = -1; gx < GW; gx++) {
          const tl = at(gx, gy), tr = at(gx + 1, gy), br = at(gx + 1, gy + 1), bl = at(gx, gy + 1);
          const c = tl * 8 + tr * 4 + br * 2 + bl;
          const x0 = gx * CELL + half, y0 = gy * CELL + half, x1 = x0 + CELL, y1 = y0 + CELL;
          if (c === 15) {
            if (run < 0) run = x0;
            continue;
          }
          if (run >= 0) {
            g.rect(run, y0, x0 - run + 0.6, CELL + 0.6);
            run = -1;
          }
          if (c === 0) continue;
          const xm = x0 + half, ym = y0 + half;
          const P = {
            TL: [
              x0,
              y0
            ],
            TR: [
              x1,
              y0
            ],
            BR: [
              x1,
              y1
            ],
            BL: [
              x0,
              y1
            ],
            T: [
              xm,
              y0
            ],
            R: [
              x1,
              ym
            ],
            B: [
              xm,
              y1
            ],
            L: [
              x0,
              ym
            ]
          };
          const poly = POLYS[c];
          g.moveTo(P[poly[0]][0], P[poly[0]][1]);
          for (let i = 1; i < poly.length; i++) g.lineTo(P[poly[i]][0], P[poly[i]][1]);
          g.closePath();
          if (edges) for (const [a, b] of EDGES[c]) edges.push(P[a][0], P[a][1], P[b][0], P[b][1]);
        }
        if (run >= 0) g.rect(run, gy * CELL + half, (GW - 1) * CELL + half - run + CELL, CELL + 0.6);
      }
    }
    function buildTerrain(terrain) {
      const res = quality === "low" ? 0.5 : quality === "medium" ? 0.75 : 1;
      if (res !== tRes) {
        tRes = res;
        tCanvas.width = Math.round(W * res);
        tCanvas.height = Math.round(H * res);
        buildTexture(res);
      }
      const g = tCtx, cells = terrain.cells;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, tCanvas.width, tCanvas.height);
      g.setTransform(res, 0, 0, res, 0, 0);
      const edges = [];
      g.fillStyle = "#fff";
      shapePath(g, cells, (v) => v !== 0, edges);
      g.fill();
      g.globalCompositeOperation = "source-in";
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(tex, 0, 0);
      g.globalCompositeOperation = "source-over";
      g.setTransform(res, 0, 0, res, 0, 0);
      const present = /* @__PURE__ */ new Set();
      for (let i = 0; i < cells.length; i++) if (cells[i] > 1) present.add(cells[i]);
      if (present.has(2)) {
        g.fillStyle = `rgb(${world.dirt[0].join(",")})`;
        shapePath(g, cells, (v) => v === 2, null);
        g.fill();
      }
      if (present.has(ICE)) {
        const ice = world.ice || {
          fill: [
            168,
            232,
            255
          ],
          rim: [
            255,
            255,
            255
          ]
        };
        const gr = g.createLinearGradient(0, 0, 0, H);
        gr.addColorStop(0, `rgb(${ice.rim.join(",")})`);
        gr.addColorStop(0.5, `rgb(${ice.fill.join(",")})`);
        gr.addColorStop(1, `rgb(${ice.fill.map((v) => v * 0.6).join(",")})`);
        g.save();
        shapePath(g, cells, (v) => v === ICE, null);
        g.fillStyle = gr;
        g.fill();
        g.clip();
        g.strokeStyle = "rgba(255,255,255,0.55)";
        g.lineWidth = 2;
        g.beginPath();
        for (let x = -H; x < W; x += 26) {
          g.moveTo(x, H);
          g.lineTo(x + H, 0);
        }
        g.stroke();
        g.restore();
      }
      const towers = tRefMap && tRefMap.towers || [];
      if (present.has(BUILD)) {
        const b = world.build || {
          wall: [
            70,
            78,
            110
          ],
          wall2: [
            58,
            64,
            94
          ],
          window: [
            255,
            214,
            110
          ],
          frame: [
            30,
            34,
            52
          ]
        };
        g.save();
        shapePath(g, cells, (v) => v === BUILD, null);
        g.fillStyle = `rgb(${b.wall.join(",")})`;
        g.fill();
        g.clip();
        for (const tw of towers) {
          if (tw.kind !== "building") continue;
          const x0 = tw.x - tw.w * 0.7, x1 = tw.x + tw.w * 0.7;
          g.fillStyle = `rgb(${b.wall2.join(",")})`;
          g.fillRect(x0, tw.top, (x1 - x0) * 0.35, H);
          let k = Math.floor(tw.x);
          for (let y = tw.top + 8; y < H; y += 14) {
            for (let x = x0 + 5; x < x1 - 6; x += 10) {
              k = k * 1103515245 + 12345 >>> 0;
              g.fillStyle = (k >> 8) % 3 ? `rgba(${b.window.join(",")},0.9)` : `rgb(${b.frame.join(",")})`;
              g.fillRect(x, y, 6, 8);
            }
          }
        }
        g.restore();
      }
      if (present.has(SHROOM)) {
        const m = world.shroom || {
          cap: [
            255,
            70,
            180
          ],
          spot: [
            255,
            230,
            250
          ],
          stem: [
            240,
            225,
            210
          ]
        };
        g.save();
        shapePath(g, cells, (v) => v === SHROOM, null);
        g.fillStyle = `rgb(${m.stem.join(",")})`;
        g.fill();
        g.clip();
        for (const tw of towers) {
          if (tw.kind !== "shroom") continue;
          g.fillStyle = `rgb(${m.cap.join(",")})`;
          g.fillRect(tw.x - tw.w * 2, tw.top - 4, tw.w * 4, 32);
          g.fillStyle = `rgb(${m.spot.join(",")})`;
          for (let k = -2; k <= 2; k++) {
            g.beginPath();
            g.arc(tw.x + k * tw.w * 0.32, tw.top + 9 + k % 2 * 5, 3.5, 0, TAU2);
            g.fill();
          }
        }
        g.restore();
      }
      g.lineCap = "round";
      g.lineJoin = "round";
      const rim = (width, color, op = "source-over") => {
        g.globalCompositeOperation = op;
        g.strokeStyle = color;
        g.lineWidth = width;
        g.beginPath();
        for (let i = 0; i < edges.length; i += 4) {
          g.moveTo(edges[i], edges[i + 1]);
          g.lineTo(edges[i + 2], edges[i + 3]);
        }
        g.stroke();
      };
      rim(18, world.lit, "source-atop");
      rim(7, `rgba(${world.rimDark.join(",")},0.55)`);
      rim(3.2, `rgb(${world.rim.join(",")})`);
      rim(1.2, "rgba(255,240,200,0.9)");
      g.globalCompositeOperation = "source-over";
      tVersion = terrain.version;
      tRef = terrain;
    }
    function useWorld(w) {
      world = w;
      buildSky();
      buildHills();
      tRes = 0;
      tVersion = -1;
    }
    let cam = null;
    const setWorld = () => {
      const s = cam.scale();
      const o = cam.toScreen(0, 0);
      ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * o.x, dpr * o.y);
    };
    const setScreen = () => ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    function drawPath(path, color, width, dash) {
      if (!path || path.length < 4) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash || []);
      ctx.beginPath();
      ctx.moveTo(path[0], path[1]);
      for (let i = 2; i < path.length; i += 2) ctx.lineTo(path[i], path[i + 1]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    return {
      glowSprite,
      get quality() {
        return quality;
      },
      setQuality(q) {
        quality = q;
        tVersion = -1;
        this.resize();
      },
      get size() {
        return {
          w: cssW,
          h: cssH
        };
      },
      resize() {
        cssW = Math.max(1, canvas.clientWidth);
        cssH = Math.max(1, canvas.clientHeight);
        const maxDpr = quality === "low" ? 1 : quality === "medium" ? 1.5 : 2;
        dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
        canvas.width = Math.max(1, Math.round(cssW * dpr));
        canvas.height = Math.max(1, Math.round(cssH * dpr));
        buildSky();
      },
      // s: everything the game wants on screen this frame
      draw(s) {
        cam = s.cam;
        if (s.world && s.world !== world) useWorld(s.world);
        const scale = cam.scale();
        const duel = s.duel;
        setScreen();
        ctx.globalAlpha = 1;
        ctx.drawImage(sky, 0, 0, cssW, cssH);
        for (const h of hills) {
          ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
          const o = cam.toScreen(0, 0);
          const ox = o.x / scale + (cam.x - W / 2) * (1 - h.par);
          const oy = o.y / scale + (cam.y - H / 2) * (1 - h.par) * 0.5;
          ctx.translate(ox, oy);
          ctx.fillStyle = h.color;
          ctx.beginPath();
          ctx.moveTo(h.pts[0][0], H + 400);
          for (const p of h.pts) ctx.lineTo(p[0], p[1]);
          ctx.lineTo(h.pts[h.pts.length - 1][0], H + 400);
          ctx.closePath();
          ctx.fill();
          if (h.lights.length) {
            ctx.fillStyle = world.hills === "cones" ? world.lava[1] : "rgba(255,214,110,0.55)";
            for (const [lx, ly] of h.lights) {
              if (world.hills === "cones") {
                ctx.globalAlpha = 0.6;
                ctx.drawImage(glowSprite(world.lava[1]), lx - 30, ly - 30, 60, 60);
                ctx.globalAlpha = 1;
              } else ctx.fillRect(lx, ly, 4, 5);
            }
          }
        }
        if (!duel) return;
        setWorld();
        const lg = ctx.createLinearGradient(0, H - 260, 0, H);
        lg.addColorStop(0, "rgba(255,90,30,0)");
        lg.addColorStop(0.6, world.lavaGlow);
        lg.addColorStop(1, world.lava[1]);
        ctx.fillStyle = lg;
        ctx.fillRect(-W, H - 260, W * 3, 260);
        const lava = ctx.createLinearGradient(0, H - 14, 0, H + 40);
        lava.addColorStop(0, world.lava[0]);
        lava.addColorStop(0.3, world.lava[1]);
        lava.addColorStop(1, world.lava[2]);
        ctx.fillStyle = lava;
        const t2 = s.time;
        ctx.beginPath();
        ctx.moveTo(-W, H + 60);
        for (let x = -W; x <= W * 2; x += 40) ctx.lineTo(x, H - 10 + Math.sin(x * 0.03 + t2 * 2) * 3);
        ctx.lineTo(W * 2, H + 60);
        ctx.closePath();
        ctx.fill();
        if (s.world && s.world !== world) useWorld(s.world);
        tRefMap = duel.map;
        if (duel.terrain !== tRef || duel.terrain.version !== tVersion) buildTerrain(duel.terrain);
        ctx.drawImage(tCanvas, 0, 0, W, H);
        const lt = duel.terrain.top(2) ?? H, rt = duel.terrain.top(W - 2) ?? H;
        ctx.fillStyle = `rgb(${world.rock[3].join(",")})`;
        ctx.fillRect(-W, lt, W, H);
        ctx.fillRect(W, rt, W, H);
        ctx.fillStyle = `rgb(${world.rimDark.join(",")})`;
        ctx.fillRect(-W, lt, W, 4);
        ctx.fillRect(W, rt, W, 4);
        ctx.fillStyle = `rgb(${world.deep.join(",")})`;
        ctx.fillRect(-W, H, W * 3, 600);
        if (style.glow > 0) {
          ctx.globalCompositeOperation = "lighter";
          for (const c of s.craters) {
            const k = 1 - c.age / c.life;
            if (k <= 0) continue;
            ctx.globalAlpha = k * 0.8 * style.glow;
            ctx.strokeStyle = world.crater;
            ctx.lineWidth = 3 + 5 * k;
            ctx.beginPath();
            ctx.arc(c.x, c.y, c.r + 1, 0, TAU2);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = "source-over";
        }
        for (const tr of duel.trees) {
          if (tr.state === "gone") continue;
          const a = tr.state === "up" ? tr.lean + Math.sin(t2 * 1.3 + tr.x) * 0.02 : tr.dir * (Math.PI / 2) * easeOutBounce(tr.fall);
          const fade = tr.state === "down" ? Math.max(0, 1 - (tr.downAge || 0) / 2.5) : 1;
          if (fade <= 0) continue;
          ctx.save();
          ctx.globalAlpha = fade;
          ctx.translate(tr.x, tr.y + 1);
          ctx.rotate(a);
          drawDecor(tr, t2, fade);
          ctx.globalCompositeOperation = "source-over";
          ctx.restore();
        }
        if (s.trail) drawPath(s.trail, FX.trail, 1.6 / scale * 1.2, [
          5 / scale,
          6 / scale
        ]);
        if (s.aim) {
          ctx.globalAlpha = 1;
          drawAim(s.aim, scale);
        }
        for (const tank of duel.tanks) {
          if (tank.gone) continue;
          const look = s.looks.get(tank.id);
          const colors = tank.team === "player" ? s.hero || TANKS.hero : tank.boss ? TANKS.boss : TANKS.enemies[tank.look % TANKS.enemies.length];
          ctx.globalAlpha = tank.alive ? 1 : 0.55;
          drawTank(ctx, tank, look, colors, style, t2, tank.scale * s.boost, glowSprite);
          ctx.globalAlpha = 1;
          if (s.turnTank === tank && tank.alive && s.showTurnMarker) {
            const y = tank.y - 44 * tank.scale * s.boost - 6 - Math.abs(Math.sin(t2 * 4)) * 5;
            ctx.fillStyle = tank.team === "player" ? TANKS.hero.glow : colors.glow;
            ctx.beginPath();
            const k = 5 * s.boost;
            ctx.moveTo(tank.x - k, y - k * 1.2);
            ctx.lineTo(tank.x + k, y - k * 1.2);
            ctx.lineTo(tank.x, y);
            ctx.closePath();
            ctx.fill();
          }
        }
        for (const p of s.shells) {
          const col = p.color && p.color !== "rainbow" ? p.color : FX[p.kind === "bomblet" ? "bomblet" : p.weapon] || FX.shell;
          if (p.hist.length > 3) {
            ctx.globalCompositeOperation = "lighter";
            ctx.strokeStyle = col;
            ctx.lineCap = "round";
            for (let i = 2; i < p.hist.length; i += 2) {
              const k = i / p.hist.length;
              ctx.globalAlpha = k * 0.7;
              if (p.color === "rainbow") ctx.strokeStyle = `hsl(${(i * 12 + s.time * 200) % 360},100%,62%)`;
              ctx.lineWidth = (1 + 4 * k) * s.boost;
              ctx.beginPath();
              ctx.moveTo(p.hist[i - 2], p.hist[i - 1]);
              ctx.lineTo(p.hist[i], p.hist[i + 1]);
              ctx.stroke();
            }
            ctx.globalAlpha = 1;
          }
          ctx.globalCompositeOperation = "lighter";
          const r = (p.big ? 22 : 13) * s.boost;
          ctx.drawImage(glowSprite(col), p.x - r, p.y - r, r * 2, r * 2);
          ctx.globalCompositeOperation = "source-over";
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(p.x, p.y, (p.big ? 4.5 : 3) * s.boost, 0, TAU2);
          ctx.fill();
        }
        s.particles.draw(ctx, glowSprite, scale);
        setScreen();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (const f of s.floaters) {
          const k = f.age / f.life;
          const p = cam.toScreen(f.x, f.y);
          const size = f.size * (k < 0.15 ? 0.6 + k / 0.15 * 0.55 : 1.15 - Math.min(0.15, k - 0.15));
          ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
          ctx.font = `${Math.round(size)}px ${style.font}`;
          ctx.lineWidth = Math.max(3, size * 0.16);
          ctx.strokeStyle = "rgba(18,3,43,0.9)";
          ctx.strokeText(f.text, p.x, p.y - k * 46);
          ctx.fillStyle = f.color;
          ctx.fillText(f.text, p.x, p.y - k * 46);
        }
        ctx.globalAlpha = 1;
        for (const p of s.shells) {
          const sp = cam.toScreen(p.x, p.y);
          if (sp.y < cam.view.y + 4) {
            const x = Math.max(cam.view.x + 14, Math.min(cam.view.x + cam.view.w - 14, sp.x));
            const y = cam.view.y + 14;
            ctx.fillStyle = FX[p.weapon] || FX.shell;
            ctx.beginPath();
            ctx.moveTo(x, y - 9);
            ctx.lineTo(x - 8, y + 5);
            ctx.lineTo(x + 8, y + 5);
            ctx.closePath();
            ctx.fill();
          }
        }
        if (s.flash > 0) {
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = Math.min(0.7, s.flash);
          ctx.fillStyle = s.flashColor || "#ffcc88";
          ctx.fillRect(0, 0, cssW, cssH);
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = "source-over";
        }
        if (s.vignette > 0) {
          const g = ctx.createRadialGradient(cssW / 2, cssH / 2, Math.min(cssW, cssH) * 0.3, cssW / 2, cssH / 2, Math.max(cssW, cssH) * 0.75);
          g.addColorStop(0, "rgba(0,0,0,0)");
          g.addColorStop(1, `rgba(10,0,20,${0.6 * s.vignette})`);
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, cssW, cssH);
        }
      }
    };
    function drawDecor(tr, t2, fade) {
      const h = tr.h, kind = world.tree;
      const glowAt = (pts, size = 10) => {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = fade * (0.6 + 0.4 * Math.sin(t2 * 3 + tr.x));
        for (const [px, py] of pts) ctx.drawImage(glowSprite(world.treeEmber), px - size / 2, py - size / 2, size, size);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = fade;
      };
      ctx.lineCap = "round";
      if (kind === "pine") {
        ctx.fillStyle = world.treeTrunk;
        ctx.fillRect(-2, -h * 0.25, 4, h * 0.25);
        for (let k = 0; k < 3; k++) {
          const y0 = -h * (0.2 + k * 0.27), wdt = h * (0.36 - k * 0.08);
          ctx.fillStyle = "#1f5a6a";
          ctx.beginPath();
          ctx.moveTo(-wdt, y0);
          ctx.lineTo(0, y0 - h * 0.38);
          ctx.lineTo(wdt, y0);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#eaf8ff";
          ctx.beginPath();
          ctx.moveTo(-wdt * 0.5, y0 - h * 0.19);
          ctx.lineTo(0, y0 - h * 0.38);
          ctx.lineTo(wdt * 0.5, y0 - h * 0.19);
          ctx.closePath();
          ctx.fill();
        }
        return;
      }
      if (kind === "shroom") {
        ctx.fillStyle = world.treeTrunk;
        ctx.fillRect(-2.5, -h * 0.7, 5, h * 0.7);
        ctx.fillStyle = tr.kind === 1 ? "#3dfcff" : tr.kind === 2 ? "#ff5fd8" : "#b8ff4a";
        ctx.beginPath();
        ctx.ellipse(0, -h * 0.7, h * 0.32, h * 0.2, 0, Math.PI, TAU2);
        ctx.fill();
        glowAt([
          [
            0,
            -h * 0.78
          ]
        ], h * 0.9);
        return;
      }
      if (kind === "antenna") {
        ctx.strokeStyle = world.treeTrunk;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-h * 0.15, 0);
        ctx.lineTo(0, -h);
        ctx.lineTo(h * 0.15, 0);
        ctx.moveTo(-h * 0.1, -h * 0.35);
        ctx.lineTo(h * 0.1, -h * 0.35);
        ctx.moveTo(-h * 0.06, -h * 0.65);
        ctx.lineTo(h * 0.06, -h * 0.65);
        ctx.stroke();
        if (Math.sin(t2 * 4 + tr.x) > 0) glowAt([
          [
            0,
            -h
          ]
        ], 12);
        return;
      }
      if (kind === "basalt") {
        ctx.fillStyle = world.treeTrunk;
        ctx.fillRect(-4, -h * 0.8, 8, h * 0.8);
        ctx.fillStyle = "rgba(255,106,26,0.7)";
        ctx.fillRect(-1, -h * 0.75, 2, h * 0.6);
        glowAt([
          [
            0,
            -h * 0.8
          ]
        ], 12);
        return;
      }
      ctx.strokeStyle = world.treeTrunk;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -h);
      ctx.moveTo(0, -h * 0.55);
      ctx.lineTo(-h * 0.28, -h * 0.82);
      ctx.moveTo(0, -h * 0.7);
      ctx.lineTo(h * 0.25, -h * 0.95);
      if (tr.kind === 1) {
        ctx.moveTo(0, -h * 0.35);
        ctx.lineTo(h * 0.22, -h * 0.5);
      }
      ctx.stroke();
      glowAt([
        [
          0,
          -h
        ],
        [
          -h * 0.28,
          -h * 0.82
        ],
        [
          h * 0.25,
          -h * 0.95
        ]
      ]);
    }
    function drawAim(aim, scale) {
      const { muzzle: muzzle2, path, long } = aim;
      if (path && path.length >= 4) {
        ctx.fillStyle = long ? FX.aimLong : FX.aim;
        const n = path.length / 2;
        for (let i = 0; i < n; i++) {
          const k = long ? 1 - i / n * 0.6 : 1 - i / n;
          const r = (long ? 2.2 : 3) / Math.max(0.6, scale) * k + 0.6;
          ctx.globalAlpha = Math.max(0.15, k);
          ctx.beginPath();
          ctx.arc(path[i * 2], path[i * 2 + 1], r, 0, TAU2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      if (muzzle2) {
        const r = 34 * aim.boost;
        ctx.lineWidth = 4 / Math.max(0.5, scale);
        ctx.strokeStyle = "rgba(255,255,255,0.18)";
        ctx.beginPath();
        ctx.arc(muzzle2.px, muzzle2.py, r, Math.PI, TAU2);
        ctx.stroke();
        ctx.strokeStyle = aim.color;
        const a = aim.angle * Math.PI / 180;
        const span = aim.power / 100 * 0.9;
        ctx.beginPath();
        ctx.arc(muzzle2.px, muzzle2.py, r, -a - span / 2, -a + span / 2);
        ctx.stroke();
      }
    }
  }
  var POLYS = {
    1: [
      "L",
      "B",
      "BL"
    ],
    2: [
      "B",
      "R",
      "BR"
    ],
    3: [
      "L",
      "R",
      "BR",
      "BL"
    ],
    4: [
      "T",
      "TR",
      "R"
    ],
    5: [
      "L",
      "T",
      "TR",
      "R",
      "B",
      "BL"
    ],
    6: [
      "T",
      "TR",
      "BR",
      "B"
    ],
    7: [
      "L",
      "T",
      "TR",
      "BR",
      "BL"
    ],
    8: [
      "TL",
      "T",
      "L"
    ],
    9: [
      "TL",
      "T",
      "B",
      "BL"
    ],
    10: [
      "TL",
      "T",
      "R",
      "BR",
      "B",
      "L"
    ],
    11: [
      "TL",
      "T",
      "R",
      "BR",
      "BL"
    ],
    12: [
      "TL",
      "TR",
      "R",
      "L"
    ],
    13: [
      "TL",
      "TR",
      "R",
      "B",
      "BL"
    ],
    14: [
      "TL",
      "TR",
      "BR",
      "B",
      "L"
    ]
  };
  var EDGES = {
    1: [
      [
        "L",
        "B"
      ]
    ],
    2: [
      [
        "B",
        "R"
      ]
    ],
    3: [
      [
        "L",
        "R"
      ]
    ],
    4: [
      [
        "T",
        "R"
      ]
    ],
    5: [
      [
        "L",
        "T"
      ],
      [
        "R",
        "B"
      ]
    ],
    6: [
      [
        "T",
        "B"
      ]
    ],
    7: [
      [
        "L",
        "T"
      ]
    ],
    8: [
      [
        "T",
        "L"
      ]
    ],
    9: [
      [
        "T",
        "B"
      ]
    ],
    10: [
      [
        "T",
        "R"
      ],
      [
        "B",
        "L"
      ]
    ],
    11: [
      [
        "T",
        "R"
      ]
    ],
    12: [
      [
        "L",
        "R"
      ]
    ],
    13: [
      [
        "R",
        "B"
      ]
    ],
    14: [
      [
        "B",
        "L"
      ]
    ]
  };
  function easeOutBounce(x) {
    const n1 = 7.5625, d1 = 2.75;
    if (x < 1 / d1) return n1 * x * x;
    if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
    if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
    return n1 * (x -= 2.625 / d1) * x + 0.984375;
  }
  function hexA(color, a) {
    if (color.startsWith("#") && color.length === 7) {
      const r = parseInt(color.slice(1, 3), 16), g = parseInt(color.slice(3, 5), 16), b = parseInt(color.slice(5, 7), 16);
      return `rgba(${r},${g},${b},${a})`;
    }
    return color.replace(/rgba?\(([^)]+)\)/, (_, inner) => {
      const p = inner.split(",").slice(0, 3).join(",");
      return `rgba(${p},${a})`;
    });
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/render/camera.js
  function createCamera() {
    const cam = {
      x: W / 2,
      y: H / 2,
      zoom: 1,
      tx: W / 2,
      ty: H / 2,
      tzoom: 1,
      fit: 1,
      view: {
        x: 0,
        y: 0,
        w: 1,
        h: 1
      },
      top: 0,
      bottom: H,
      reserve: 0,
      shakeT: 0,
      shakeAmp: 0,
      shakeX: 0,
      shakeY: 0,
      punch: 0,
      rate: 4
    };
    cam.layout = (view, fieldTop, groundBottom = H, reserve = 0) => {
      cam.view = view;
      cam.top = Math.max(-60, Math.min(H * 0.4, fieldTop - 130));
      cam.bottom = Math.min(H, Math.max(cam.top + 200, groundBottom + 40));
      if (reserve < 0) {
        cam.fit = Math.max(0.05, Math.min(view.w / W, view.h / (H - cam.top)));
        cam.reserve = (H - cam.bottom) * cam.fit;
        return;
      }
      cam.reserve = Math.max(0, Math.min(view.h * 0.45, reserve));
      const usable = Math.max(1, view.h - cam.reserve);
      cam.fit = Math.max(0.05, Math.min(view.w / W, usable / (cam.bottom - cam.top)));
    };
    cam.overview = () => {
      cam.tx = W / 2;
      const s = cam.fit;
      cam.ty = cam.bottom - (cam.view.h - cam.reserve - cam.view.h / 2) / s;
      cam.tzoom = 1;
      cam.rate = 3.5;
    };
    cam.follow = (x, y, zoom = 1.45) => {
      cam.tx = x;
      cam.ty = y;
      cam.tzoom = zoom;
      cam.rate = 5;
    };
    cam.closeUp = (x, y, zoom = 2.4) => {
      cam.tx = x;
      cam.ty = y;
      cam.tzoom = zoom;
      cam.rate = 6;
    };
    cam.shake = (amp, time = 0.35) => {
      cam.shakeAmp = Math.max(cam.shakeAmp, amp);
      cam.shakeT = Math.max(cam.shakeT, time);
    };
    cam.kick = (amount) => {
      cam.punch = Math.max(cam.punch, amount);
    };
    cam.update = (dt, allowShake = true) => {
      const k = 1 - Math.exp(-cam.rate * dt);
      cam.x += (cam.tx - cam.x) * k;
      cam.y += (cam.ty - cam.y) * k;
      cam.zoom += (cam.tzoom - cam.zoom) * k;
      cam.punch = Math.max(0, cam.punch - dt * 1.6);
      if (cam.shakeT > 0 && allowShake) {
        cam.shakeT -= dt;
        const a = cam.shakeAmp * Math.max(0, cam.shakeT / 0.35);
        cam.shakeX = (Math.random() * 2 - 1) * a;
        cam.shakeY = (Math.random() * 2 - 1) * a;
        if (cam.shakeT <= 0) cam.shakeAmp = 0;
      } else {
        cam.shakeX = cam.shakeY = 0;
        cam.shakeT = 0;
      }
      clamp();
    };
    cam.snap = () => {
      cam.x = cam.tx;
      cam.y = cam.ty;
      cam.zoom = cam.tzoom;
      clamp();
    };
    function clamp() {
      const s = cam.scale();
      const halfW = cam.view.w / 2 / s, halfH = cam.view.h / 2 / s;
      if (halfW * 2 < W) cam.x = Math.max(halfW, Math.min(W - halfW, cam.x));
      else cam.x = W / 2;
      if (cam.zoom > 1.02) {
        const top = Math.min(cam.top, -200), bottom = H + 120;
        if (halfH * 2 < bottom - top) cam.y = Math.max(top + halfH, Math.min(bottom - halfH, cam.y));
      }
    }
    cam.scale = () => cam.fit * cam.zoom * (1 + cam.punch * 0.08);
    cam.toScreen = (wx, wy) => {
      const s = cam.scale();
      return {
        x: cam.view.x + cam.view.w / 2 + (wx - cam.x) * s + cam.shakeX,
        y: cam.view.y + cam.view.h / 2 + (wy - cam.y) * s + cam.shakeY
      };
    };
    cam.toWorld = (sx, sy) => {
      const s = cam.scale();
      return {
        x: (sx - cam.view.x - cam.view.w / 2 - cam.shakeX) / s + cam.x,
        y: (sy - cam.view.y - cam.view.h / 2 - cam.shakeY) / s + cam.y
      };
    };
    return cam;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/render/particles.js
  var MAX = 1400;
  function createParticles() {
    const pool = [];
    for (let i = 0; i < MAX; i++) pool.push({
      alive: false
    });
    let count = 0;
    let amount = 1;
    function spawn(p) {
      if (count >= MAX) return null;
      for (let i = 0; i < MAX; i++) {
        const q = pool[i];
        if (!q.alive) {
          Object.assign(q, {
            alive: true,
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            g: 0,
            drag: 0,
            life: 1,
            age: 0,
            size: 3,
            grow: 0,
            rot: 0,
            vr: 0,
            color: "#fff",
            glow: false,
            kind: "dot"
          }, p);
          count++;
          return q;
        }
      }
      return null;
    }
    const n = (k) => Math.max(1, Math.round(k * amount));
    return {
      get count() {
        return count;
      },
      get amount() {
        return amount;
      },
      setAmount(a) {
        amount = Math.max(0.2, Math.min(1, a));
      },
      spawn,
      n,
      clear() {
        for (const p of pool) p.alive = false;
        count = 0;
      },
      update(dt) {
        for (const p of pool) {
          if (!p.alive) continue;
          p.age += dt;
          if (p.age >= p.life) {
            p.alive = false;
            count--;
            continue;
          }
          p.vy += p.g * dt;
          if (p.drag) {
            const f = Math.max(0, 1 - p.drag * dt);
            p.vx *= f;
            p.vy *= f;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.size += p.grow * dt;
          p.rot += p.vr * dt;
          if (p.ground && p.ground(p)) {
            p.vy *= -0.3;
            p.vx *= 0.6;
            p.vr *= 0.5;
          }
        }
      },
      // draws with a world→screen transform already set on ctx
      draw(ctx, glowSprite, scale) {
        for (const p of pool) {
          if (!p.alive || p.glow) continue;
          const k = 1 - p.age / p.life;
          ctx.globalAlpha = Math.min(1, k * (p.alpha ?? 1) * 1.4);
          ctx.fillStyle = p.color;
          if (p.kind === "chunk") {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            ctx.restore();
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, Math.max(0.3, p.size), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalCompositeOperation = "lighter";
        for (const p of pool) {
          if (!p.alive || !p.glow) continue;
          const k = 1 - p.age / p.life;
          if (p.kind === "ring") {
            ctx.globalAlpha = k * 0.9;
            ctx.strokeStyle = p.color;
            ctx.lineWidth = Math.max(1 / scale, p.width * k);
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.stroke();
            continue;
          }
          ctx.globalAlpha = Math.min(1, k * (p.alpha ?? 1));
          const s = p.size * 2;
          ctx.drawImage(glowSprite(p.color), p.x - s, p.y - s, s * 2, s * 2);
        }
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/audio/music.js
  var SONGS = [
    {
      bpm: 124,
      wave: "sawtooth",
      arp: "square",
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
      bassPattern: [
        0,
        0,
        12,
        0,
        0,
        12,
        0,
        10,
        0,
        0,
        12,
        0,
        0,
        7,
        12,
        0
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
          2
        ],
        [
          8,
          76,
          4
        ],
        [
          12,
          74,
          4
        ],
        [
          16,
          70,
          3
        ],
        [
          19,
          72,
          1
        ],
        [
          20,
          74,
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
          3
        ],
        [
          35,
          77,
          1
        ],
        [
          36,
          76,
          2
        ],
        [
          38,
          74,
          2
        ],
        [
          40,
          72,
          4
        ],
        [
          44,
          76,
          4
        ],
        [
          48,
          73,
          3
        ],
        [
          51,
          76,
          1
        ],
        [
          52,
          79,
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
      bpm: 128,
      wave: "triangle",
      arp: "sine",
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
          57,
          61,
          64
        ],
        [
          54,
          57,
          61
        ]
      ],
      bass: [
        35,
        31,
        33,
        30
      ],
      bassPattern: [
        0,
        12,
        0,
        12,
        0,
        12,
        0,
        12,
        0,
        12,
        0,
        12,
        7,
        12,
        10,
        12
      ],
      lead: [
        [
          0,
          83,
          2
        ],
        [
          2,
          81,
          2
        ],
        [
          4,
          78,
          4
        ],
        [
          8,
          81,
          2
        ],
        [
          10,
          83,
          2
        ],
        [
          12,
          86,
          4
        ],
        [
          16,
          85,
          4
        ],
        [
          20,
          81,
          4
        ],
        [
          24,
          78,
          8
        ],
        [
          32,
          83,
          2
        ],
        [
          34,
          81,
          2
        ],
        [
          36,
          78,
          4
        ],
        [
          40,
          76,
          4
        ],
        [
          44,
          78,
          4
        ],
        [
          48,
          81,
          6
        ],
        [
          56,
          78,
          8
        ]
      ]
    },
    {
      bpm: 118,
      wave: "square",
      arp: "triangle",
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
      bassPattern: [
        0,
        0,
        7,
        0,
        12,
        0,
        7,
        0,
        0,
        0,
        7,
        0,
        12,
        10,
        7,
        5
      ],
      lead: [
        [
          0,
          76,
          1
        ],
        [
          2,
          79,
          1
        ],
        [
          4,
          83,
          2
        ],
        [
          6,
          81,
          2
        ],
        [
          8,
          79,
          4
        ],
        [
          14,
          76,
          2
        ],
        [
          16,
          74,
          2
        ],
        [
          18,
          76,
          2
        ],
        [
          20,
          79,
          4
        ],
        [
          24,
          78,
          8
        ],
        [
          32,
          76,
          1
        ],
        [
          34,
          79,
          1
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
          84,
          4
        ],
        [
          44,
          83,
          4
        ],
        [
          48,
          81,
          4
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
    },
    {
      bpm: 126,
      wave: "sawtooth",
      arp: "sawtooth",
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
      bassPattern: [
        0,
        0,
        0,
        12,
        0,
        0,
        10,
        0,
        0,
        0,
        0,
        12,
        0,
        7,
        0,
        10
      ],
      lead: [
        [
          0,
          67,
          4
        ],
        [
          4,
          70,
          2
        ],
        [
          6,
          72,
          2
        ],
        [
          8,
          74,
          6
        ],
        [
          16,
          72,
          4
        ],
        [
          20,
          70,
          2
        ],
        [
          22,
          67,
          2
        ],
        [
          24,
          65,
          8
        ],
        [
          32,
          67,
          4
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
          77,
          6
        ],
        [
          48,
          75,
          4
        ],
        [
          52,
          74,
          4
        ],
        [
          56,
          70,
          8
        ]
      ]
    },
    {
      bpm: 132,
      wave: "square",
      arp: "sawtooth",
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
      bassPattern: [
        0,
        0,
        12,
        0,
        0,
        0,
        12,
        0,
        0,
        0,
        12,
        0,
        10,
        0,
        7,
        0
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
  for (const sg of SONGS) sg.leadAt = new Map(sg.lead.map(([st, m, l]) => [
    st,
    [
      m,
      l
    ]
  ]));
  function createMusic(a) {
    let timer = 0, step = 0, nextTime = 0;
    let mood = "menu", tension = 0, roll = 0;
    let SONG = SONGS[0], pending = 0;
    const stepTime = () => 60 / SONG.bpm / 4;
    function playStep(s, t2) {
      const out = a.nodes.musicFilter, n = a.nodes;
      const bar = Math.floor(s / 16) % 4, st = s % 16, spb = stepTime();
      const beat = mood === "aim" || mood === "flight";
      if (beat) {
        if (st % 4 === 0) kick(a, out, t2, 1);
        if (tension && (st === 6 || st === 14)) kick(a, out, t2, 0.55);
        if (st === 4 || st === 12) snare(a, out, t2, 0.6);
        if (st % 2 === 1) hat(a, out, t2, st % 4 === 3 ? 0.75 : 0.4, st === 15);
        if (tension && st % 2 === 0) hat(a, out, t2, 0.25);
      }
      if (mood !== "over" && st % 1 === 0 && (beat || st % 2 === 0)) {
        const midi = SONG.bass[bar] + SONG.bassPattern[st];
        if (beat || st % 4 === 0) bass(a, out, t2, midi, spb * (beat ? 0.9 : 3), beat ? 0.95 : 0.55, beat ? 0.8 : 0.3);
      }
      if (st === 0) pad(a, out, t2, SONG.chords[bar], spb * 16, beat ? 0.55 : 1);
      if (mood === "menu" && st % 2 === 0) {
        const c = SONG.chords[bar];
        const seq = [
          c[0],
          c[1],
          c[2],
          c[1] + 12,
          c[2],
          c[0] + 12,
          c[2] + 12,
          c[1] + 12
        ];
        pluck(a, out, t2, seq[st / 2 % 8] + 12, 0.45, "triangle");
      }
      if (beat && st % 2 === 0) {
        const c = SONG.chords[bar];
        pluck(a, out, t2, c[st / 2 % 3] + 24, 0.35, SONG.arp, 0.09);
      }
      if (tension || mood === "flight") {
        const note = SONG.leadAt.get(s % 64);
        if (note && tension) lead(a, out, n.delaySend, t2, note[0], spb * note[1], 0.7, SONG.wave);
      }
      if (mood === "flight") {
        roll = Math.min(1, roll + 0.03);
        const hits = roll > 0.6 ? 4 : roll > 0.25 ? 2 : 1;
        for (let i = 0; i < hits; i++) {
          noiseBurst(a, out, t2 + i * spb / hits, {
            dur: 0.06,
            vol: 0.12 + roll * 0.22,
            type: "bandpass",
            from: 1700 + roll * 1500,
            q: 0.9
          });
        }
      }
    }
    function schedule() {
      if (!a.ready) return;
      const now = a.ctx.currentTime;
      if (nextTime < now - 0.25 || nextTime > now + 1) nextTime = now + 0.05;
      while (nextTime < now + 0.13) {
        if (step % 16 === 0 && SONGS[pending] !== SONG) {
          SONG = SONGS[pending];
          step = 0;
        }
        playStep(step % 64, nextTime);
        nextTime += stepTime();
        step++;
      }
    }
    function applyFilter() {
      if (!a.ctx) return;
      const cutoff = mood === "menu" ? 1800 : mood === "over" ? 900 : mood === "aim" ? 950 + tension * 600 : 9e3;
      a.nodes.musicFilter.frequency.setTargetAtTime(cutoff, a.ctx.currentTime, mood === "flight" ? 0.4 : 0.2);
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
      get mood() {
        return mood;
      },
      setMood(m) {
        if (m === mood) return;
        mood = m;
        if (m !== "flight") roll = 0;
        applyFilter();
      },
      setTension(v) {
        tension = v ? 1 : 0;
        applyFilter();
      },
      setWorld(i) {
        pending = (i % SONGS.length + SONGS.length) % SONGS.length;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/audio/sfx.js
  function createSfx(a) {
    const ok = () => a.ready;
    const out = () => a.nodes.sfx;
    const now = () => a.ctx.currentTime;
    let whistle = null, engine = null;
    function startWhistle() {
      if (!ok() || whistle) return;
      const ctx = a.ctx;
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = 900;
      const g = ctx.createGain();
      g.gain.value = 0;
      g.gain.setTargetAtTime(0.07, now(), 0.08);
      o.connect(g).connect(out());
      o.start();
      whistle = {
        o,
        g
      };
    }
    function stopWhistle() {
      if (!whistle) return;
      const w = whistle;
      whistle = null;
      try {
        w.g.gain.setTargetAtTime(0, now(), 0.03);
        w.o.stop(now() + 0.2);
      } catch {
      }
    }
    function startEngine() {
      if (!ok() || engine) return;
      const ctx = a.ctx;
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = 52;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 11;
      const lg = ctx.createGain();
      lg.gain.value = 8;
      lfo.connect(lg).connect(o.frequency);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 420;
      const g = ctx.createGain();
      g.gain.value = 0;
      g.gain.setTargetAtTime(0.12, now(), 0.05);
      o.connect(lp).connect(g).connect(out());
      o.start();
      lfo.start();
      engine = {
        o,
        lfo,
        g
      };
    }
    function stopEngine() {
      if (!engine) return;
      const e = engine;
      engine = null;
      try {
        e.g.gain.setTargetAtTime(0, now(), 0.05);
        e.o.stop(now() + 0.3);
        e.lfo.stop(now() + 0.3);
      } catch {
      }
    }
    return {
      // ---------- shots
      fire(weapon) {
        if (!ok()) return;
        const t2 = now(), o = out();
        const low = {
          shell: 90,
          fan: 120,
          bouncer: 140,
          driller: 75,
          wall: 100,
          bigboom: 55,
          ember: 65
        }[weapon] || 90;
        kick(a, o, t2, weapon === "bigboom" ? 1.3 : 1);
        tone(a, o, t2, {
          type: "triangle",
          from: low * 2,
          to: low * 0.6,
          dur: 0.22,
          vol: 0.5
        });
        noiseBurst(a, o, t2, {
          dur: weapon === "bigboom" ? 0.45 : 0.25,
          vol: 0.4,
          type: "lowpass",
          from: 2400,
          to: 300
        });
        if (weapon === "fan") for (let i = 1; i <= 2; i++) tone(a, o, t2 + i * 0.045, {
          type: "square",
          from: 520 + i * 80,
          to: 260,
          dur: 0.08,
          vol: 0.12
        });
        if (weapon === "bouncer") tone(a, o, t2 + 0.05, {
          type: "sine",
          from: 400,
          to: 900,
          dur: 0.12,
          vol: 0.15
        });
        if (weapon === "driller") noiseBurst(a, o, t2 + 0.05, {
          dur: 0.2,
          vol: 0.15,
          type: "bandpass",
          from: 300,
          to: 900,
          q: 4
        });
      },
      whistle(heightFactor) {
        if (!whistle) startWhistle();
        if (whistle) whistle.o.frequency.setTargetAtTime(500 + 1100 * Math.max(0, Math.min(1, heightFactor)), now(), 0.05);
      },
      stopWhistle,
      // ---------- impacts
      explode(size = 1, big = false) {
        if (!ok()) return;
        const t2 = now(), o = out();
        kick(a, o, t2, 1.2 + size * 0.3);
        tone(a, o, t2, {
          type: "sine",
          from: big ? 120 : 160,
          to: 30,
          dur: big ? 1.1 : 0.55,
          vol: big ? 0.9 : 0.65
        });
        noiseBurst(a, o, t2, {
          dur: big ? 1.6 : 0.7,
          vol: big ? 0.75 : 0.5,
          type: "lowpass",
          from: big ? 3e3 : 2200,
          to: 120
        });
        if (big) {
          kick(a, o, t2 + 0.09, 1.2);
          noiseBurst(a, o, t2 + 0.15, {
            dur: 1.4,
            vol: 0.35,
            type: "bandpass",
            from: 600,
            to: 90,
            q: 0.6
          });
        }
      },
      crumble(amount = 1) {
        if (!ok()) return;
        const t2 = now(), o = out();
        const n = Math.min(10, 3 + Math.round(amount * 4));
        for (let i = 0; i < n; i++) {
          noiseBurst(a, o, t2 + 0.08 + i * 0.05 + Math.random() * 0.04, {
            dur: 0.08,
            vol: 0.12,
            type: "bandpass",
            from: 500 + Math.random() * 1500,
            q: 2
          });
        }
        noiseBurst(a, o, t2 + 0.1, {
          dur: 0.6 + amount * 0.3,
          vol: 0.12,
          type: "highpass",
          from: 2500
        });
      },
      treeCrack() {
        if (!ok()) return;
        const t2 = now(), o = out();
        noiseBurst(a, o, t2, {
          dur: 0.05,
          vol: 0.35,
          type: "highpass",
          from: 1800
        });
        noiseBurst(a, o, t2 + 0.06, {
          dur: 0.04,
          vol: 0.25,
          type: "bandpass",
          from: 1200,
          q: 3
        });
        tone(a, o, t2 + 0.5, {
          type: "triangle",
          from: 120,
          to: 60,
          dur: 0.18,
          vol: 0.2
        });
      },
      bounce() {
        if (ok()) {
          tone(a, out(), now(), {
            type: "sine",
            from: 260,
            to: 620,
            dur: 0.12,
            vol: 0.3
          });
          noiseBurst(a, out(), now(), {
            dur: 0.1,
            vol: 0.2,
            type: "lowpass",
            from: 900
          });
        }
      },
      dig() {
        if (ok()) noiseBurst(a, out(), now(), {
          dur: 0.45,
          vol: 0.3,
          type: "bandpass",
          from: 200,
          to: 600,
          q: 3
        });
      },
      split() {
        if (ok()) for (let i = 0; i < 5; i++) tone(a, out(), now() + i * 0.03, {
          type: "square",
          from: 900 - i * 90,
          to: 300,
          dur: 0.1,
          vol: 0.1
        });
      },
      hurt() {
        if (ok()) {
          tone(a, out(), now(), {
            type: "square",
            from: 520,
            to: 180,
            dur: 0.18,
            vol: 0.22
          });
          tone(a, out(), now() + 0.05, {
            type: "sine",
            from: 880,
            to: 660,
            dur: 0.12,
            vol: 0.12
          });
        }
      },
      direct() {
        if (ok()) {
          const t2 = now();
          [
            72,
            76,
            79,
            84
          ].forEach((m, i) => pluck(a, out(), t2 + i * 0.05, m, 1.1, "square", 0.18));
        }
      },
      slide() {
        if (ok()) noiseBurst(a, out(), now(), {
          dur: 0.9,
          vol: 0.14,
          type: "bandpass",
          from: 700,
          to: 350,
          q: 1.5
        });
      },
      fall() {
        if (ok()) tone(a, out(), now(), {
          type: "sine",
          from: 700,
          to: 150,
          dur: 0.9,
          vol: 0.2
        });
      },
      land() {
        if (ok()) {
          kick(a, out(), now(), 0.7);
          noiseBurst(a, out(), now(), {
            dur: 0.25,
            vol: 0.2,
            type: "lowpass",
            from: 800
          });
        }
      },
      sizzle() {
        if (ok()) {
          noiseBurst(a, out(), now(), {
            dur: 1.2,
            vol: 0.4,
            type: "highpass",
            from: 3e3,
            to: 6e3
          });
          tone(a, out(), now(), {
            type: "sine",
            from: 90,
            to: 40,
            dur: 0.8,
            vol: 0.5
          });
        }
      },
      engine(on) {
        on ? startEngine() : stopEngine();
      },
      blocked() {
        if (ok()) tone(a, out(), now(), {
          type: "square",
          from: 140,
          to: 110,
          dur: 0.1,
          vol: 0.12
        });
      },
      // ---------- interface
      tick(left) {
        if (ok()) tone(a, out(), now(), {
          type: "square",
          from: left === 1 ? 1320 : 990,
          dur: 0.05,
          vol: 0.18
        });
      },
      aimTick() {
        if (ok()) tone(a, out(), now(), {
          type: "sine",
          from: 1400,
          dur: 0.02,
          vol: 0.05
        });
      },
      weapon() {
        if (ok()) {
          tone(a, out(), now(), {
            type: "triangle",
            from: 600,
            to: 900,
            dur: 0.07,
            vol: 0.2
          });
        }
      },
      click() {
        if (ok()) tone(a, out(), now(), {
          type: "sine",
          from: 760,
          to: 520,
          dur: 0.06,
          vol: 0.18
        });
      },
      wind() {
        if (ok()) noiseBurst(a, out(), now(), {
          dur: 0.6,
          vol: 0.12,
          type: "bandpass",
          from: 500,
          to: 1400,
          q: 0.8
        });
      },
      turn() {
        if (ok()) tone(a, out(), now(), {
          type: "triangle",
          from: 660,
          to: 990,
          dur: 0.1,
          vol: 0.12
        });
      },
      win() {
        if (!ok()) return;
        const t2 = now();
        [
          [
            67,
            0
          ],
          [
            71,
            0.1
          ],
          [
            74,
            0.2
          ],
          [
            79,
            0.32
          ],
          [
            74,
            0.48
          ],
          [
            79,
            0.58
          ]
        ].forEach(([m, d]) => pluck(a, out(), t2 + d, m, 1.4, "square", d > 0.5 ? 0.55 : 0.16));
        kick(a, out(), t2, 0.8);
      },
      lose() {
        if (!ok()) return;
        const t2 = now();
        [
          [
            67,
            0
          ],
          [
            65,
            0.16
          ],
          [
            62,
            0.32
          ],
          [
            60,
            0.5
          ]
        ].forEach(([m, d], i) => pluck(a, out(), t2 + d, m, 1, "triangle", i === 3 ? 0.6 : 0.2));
      },
      unlock() {
        if (ok()) {
          const t2 = now();
          [
            72,
            76,
            79,
            84,
            88
          ].forEach((m, i) => pluck(a, out(), t2 + i * 0.07, m, 1.1, "triangle", 0.25));
        }
      },
      // phase 2: rewards and world materials
      coin() {
        if (ok()) {
          const t2 = now();
          pluck(a, out(), t2, 88, 0.9, "square", 0.08);
          pluck(a, out(), t2 + 0.05, 93, 0.9, "square", 0.12);
        }
      },
      levelUp() {
        if (ok()) {
          const t2 = now();
          [
            72,
            76,
            79,
            84,
            88,
            91
          ].forEach((m, i) => pluck(a, out(), t2 + i * 0.06, m, 1.2, "square", 0.22));
          kick(a, out(), t2, 0.6);
        }
      },
      chest() {
        if (ok()) {
          const t2 = now();
          noiseBurst(a, out(), t2, {
            dur: 0.3,
            vol: 0.3,
            type: "bandpass",
            from: 400,
            to: 2400,
            q: 1
          });
          [
            79,
            83,
            86,
            91
          ].forEach((m, i) => pluck(a, out(), t2 + 0.25 + i * 0.07, m, 1.1, "triangle", 0.4));
        }
      },
      buy() {
        if (ok()) {
          const t2 = now();
          pluck(a, out(), t2, 84, 1, "square", 0.1);
          pluck(a, out(), t2 + 0.08, 91, 1, "square", 0.25);
        }
      },
      star(i) {
        if (ok()) pluck(a, out(), now(), 79 + i * 5, 1.2, "triangle", 0.35);
      },
      splinter() {
        if (ok()) {
          const t2 = now();
          for (let i = 0; i < 6; i++) tone(a, out(), t2 + i * 0.03, {
            type: "sine",
            from: 2400 + Math.random() * 2e3,
            to: 1800,
            dur: 0.12,
            vol: 0.12
          });
          noiseBurst(a, out(), t2, {
            dur: 0.4,
            vol: 0.2,
            type: "highpass",
            from: 4e3
          });
        }
      },
      metal() {
        if (ok()) {
          const t2 = now();
          tone(a, out(), t2, {
            type: "square",
            from: 180,
            to: 90,
            dur: 0.5,
            vol: 0.25
          });
          noiseBurst(a, out(), t2, {
            dur: 0.8,
            vol: 0.35,
            type: "bandpass",
            from: 900,
            to: 300,
            q: 2
          });
          for (let i = 0; i < 4; i++) tone(a, out(), t2 + 0.15 + i * 0.09, {
            type: "triangle",
            from: 700 - i * 80,
            to: 500,
            dur: 0.08,
            vol: 0.12
          });
        }
      },
      pop() {
        if (ok()) {
          tone(a, out(), now(), {
            type: "sine",
            from: 300,
            to: 900,
            dur: 0.12,
            vol: 0.3
          });
          noiseBurst(a, out(), now(), {
            dur: 0.2,
            vol: 0.15,
            type: "lowpass",
            from: 1200
          });
        }
      },
      freeze() {
        if (ok()) {
          const t2 = now();
          noiseBurst(a, out(), t2, {
            dur: 0.6,
            vol: 0.3,
            type: "highpass",
            from: 3e3,
            to: 7e3
          });
          tone(a, out(), t2, {
            type: "sine",
            from: 1800,
            to: 2600,
            dur: 0.4,
            vol: 0.15
          });
        }
      },
      stopAll() {
        stopWhistle();
        stopEngine();
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/input/input.js
  function createInput(el, cb) {
    let drag = null;
    const keysDown = /* @__PURE__ */ new Set();
    el.addEventListener("pointerdown", (e) => {
      cb.onAnyPress?.(e);
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (drag || !cb.canAim(e.clientX, e.clientY)) return;
      drag = {
        id: e.pointerId,
        x0: e.clientX,
        y0: e.clientY,
        moved: false
      };
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
      }
    });
    el.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      const d = Math.hypot(dx, dy);
      if (d > 10 || drag.moved) {
        drag.moved = true;
        cb.onAim(dx, dy, d);
      }
    });
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const moved = drag.moved;
      drag = null;
      cb.onAimEnd?.(moved);
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("wheel", (e) => {
      if (!cb.wheelActive()) return;
      e.preventDefault();
      cb.onFine("power", e.deltaY < 0 ? 1 : -1);
    }, {
      passive: false
    });
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    window.addEventListener("keydown", (e) => {
      cb.onAnyPress?.(e);
      const k = e.key;
      if (k === "Escape" || k === "p" || k === "P") {
        cb.onPause();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (k === "Enter") {
        cb.onEnter();
        e.preventDefault();
        return;
      }
      if (cb.inMenu()) {
        if (k === " ") {
          cb.onEnter();
          e.preventDefault();
        }
        return;
      }
      let handled = true;
      if (k === "ArrowUp") cb.onFine("angle", 1);
      else if (k === "ArrowDown") cb.onFine("angle", -1);
      else if (k === "ArrowRight") cb.onFine("power", 1);
      else if (k === "ArrowLeft") cb.onFine("power", -1);
      else if (k === "a" || k === "A") {
        keysDown.add("left");
        cb.onDrive(driveDir());
      } else if (k === "d" || k === "D") {
        keysDown.add("right");
        cb.onDrive(driveDir());
      } else if (k === " ") {
        if (!e.repeat) cb.onFire();
      } else if (k >= "1" && k <= "4") cb.onSlot(Number(k) - 1);
      else if (k === "r" || k === "R") {
        if (!e.repeat) cb.onRestart();
      } else handled = false;
      if (handled) e.preventDefault();
    });
    window.addEventListener("keyup", (e) => {
      const k = e.key;
      if (k === "a" || k === "A") {
        keysDown.delete("left");
        cb.onDrive(driveDir());
      }
      if (k === "d" || k === "D") {
        keysDown.delete("right");
        cb.onDrive(driveDir());
      }
    });
    window.addEventListener("blur", () => {
      keysDown.clear();
      cb.onDrive(0);
      drag = null;
    });
    function driveDir() {
      return (keysDown.has("right") ? 1 : 0) - (keysDown.has("left") ? 1 : 0);
    }
    return {
      get dragging() {
        return !!drag;
      },
      cancel() {
        drag = null;
        keysDown.clear();
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/ui/icons.js
  var svg = (body, vb = "0 0 32 32") => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;
  var WEAPON_ICONS = {
    shell: svg(`<circle cx="16" cy="16" r="8" fill="${FX.shell}"/><circle cx="13" cy="13" r="2.5" fill="#fff" opacity=".8"/>`),
    fan: svg(`<circle cx="8" cy="20" r="5" fill="${FX.fan}"/><circle cx="16" cy="11" r="5" fill="${FX.fan}"/><circle cx="24" cy="20" r="5" fill="${FX.fan}"/>`),
    bouncer: svg(`<path d="M3 26 Q8 6 13 26 Q17 13 21 26 Q24 19 27 26" stroke="${FX.bouncer}" stroke-width="2.5" fill="none" stroke-dasharray="3 3"/><circle cx="27" cy="22" r="4.5" fill="${FX.bouncer}"/>`),
    driller: svg(`<path d="M9 6 L23 6 L16 28 Z" fill="${FX.driller}"/><path d="M11 11 L21 11 M12.5 16 L19.5 16 M14 21 L18 21" stroke="#5a2a00" stroke-width="2"/>`),
    wall: svg(`<path d="M2 27 Q16 2 30 27 Z" fill="${FX.wall}"/><path d="M8 22 Q16 10 24 22" stroke="#fff3" stroke-width="2" fill="none"/>`),
    bigboom: svg(`<path d="M16 2 L19.5 11 L29 9 L22 16 L29 23 L19.5 21 L16 30 L12.5 21 L3 23 L10 16 L3 9 L12.5 11 Z" fill="${FX.bigboom}"/><circle cx="16" cy="16" r="5" fill="#ffe36b"/>`),
    ice: svg(`<path d="M16 3 L16 29 M4.7 9.5 L27.3 22.5 M4.7 22.5 L27.3 9.5" stroke="${FX.ice}" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="16" r="4" fill="#fff"/>`),
    sparks: svg(`<circle cx="16" cy="9" r="5" fill="${FX.sparks}"/><circle cx="7" cy="22" r="3" fill="${FX.sparks}"/><circle cx="16" cy="25" r="3" fill="${FX.sparks}"/><circle cx="25" cy="22" r="3" fill="${FX.sparks}"/><path d="M16 14 L7 19 M16 14 L16 22 M16 14 L25 19" stroke="${FX.sparks}" stroke-width="1.5" stroke-dasharray="2 2"/>`),
    ember: svg(`<path d="M16 3 C22 11 25 15 22 22 C20 27 12 27 10 22 C8 17 12 15 13 10 C15 14 17 14 16 3 Z" fill="${FX.ember}"/>`)
  };
  var ICONS = {
    left: svg('<path d="M20 6 L9 16 L20 26" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
    right: svg('<path d="M12 6 L23 16 L12 26" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
    plus: svg('<path d="M16 7 V25 M7 16 H25" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>'),
    minus: svg('<path d="M7 16 H25" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>'),
    angle: svg('<path d="M5 26 H27 M5 26 L22 9" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M14 26 A9 9 0 0 0 11.5 19.5" stroke="#ffe14d" stroke-width="2.5" fill="none"/>'),
    power: svg('<path d="M4 24 L9 24 L9 18 L14 18 L14 12 L19 12 L19 7 L26 7" stroke="#fff" stroke-width="3" fill="none" stroke-linejoin="round"/>'),
    gear: svg('<path d="M16 10a6 6 0 1 0 0 12a6 6 0 1 0 0-12z" fill="none" stroke="#fff" stroke-width="3"/><path d="M16 2v5M16 25v5M2 16h5M25 16h5M6 6l3.5 3.5M22.5 22.5L26 26M6 26l3.5-3.5M22.5 9.5L26 6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'),
    hand: svg('<path d="M20 30 C12 30 9 26 7 21 L4.5 15.5 C3.8 14 5.6 12.8 6.8 14 L10 17.5 L10 5 C10 3 13 3 13 5 L13 14 L13 3.5 C13 1.5 16 1.5 16 3.5 L16 14 L16 4.5 C16 2.5 19 2.5 19 4.5 L19 14.5 L19 7 C19 5 22 5 22 7 L22 19 C22 25 23 30 20 30 Z" fill="#fff" stroke="#12032b" stroke-width="1.6" stroke-linejoin="round"/>'),
    heart: svg('<path d="M16 28 C6 20 3 15 3 10.5 C3 6.5 6 4 9.5 4 C12.5 4 14.5 6 16 8 C17.5 6 19.5 4 22.5 4 C26 4 29 6.5 29 10.5 C29 15 26 20 16 28 Z" fill="#ff3d6e"/>')
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/core/weapons.js
  var WEAPONS = {
    shell: {
      id: "shell",
      kind: "shell",
      radius: 38,
      damage: 48,
      ammo: Infinity,
      unlock: 1
    },
    fan: {
      id: "fan",
      kind: "fan",
      radius: 25,
      damage: 21,
      ammo: 3,
      unlock: 3,
      spread: 5.5,
      count: 3
    },
    bouncer: {
      id: "bouncer",
      kind: "bouncer",
      radius: 34,
      damage: 42,
      ammo: 2,
      unlock: 5,
      bounces: 3
    },
    driller: {
      id: "driller",
      kind: "driller",
      radius: 50,
      damage: 40,
      ammo: 2,
      unlock: 7,
      dig: 110
    },
    wall: {
      id: "wall",
      kind: "wall",
      radius: 60,
      damage: 6,
      ammo: 2,
      unlock: 9
    },
    bigboom: {
      id: "bigboom",
      kind: "big",
      radius: 96,
      damage: 72,
      ammo: 1,
      unlock: 11
    },
    // boss only: splits into five glowing bomblets at the top of its arc
    ember: {
      id: "ember",
      kind: "ember",
      radius: 24,
      damage: 10,
      ammo: Infinity,
      unlock: Infinity,
      count: 5
    },
    // special weapons (phase 2): bought in the shop for coins or found in the chest
    ice: {
      id: "ice",
      kind: "ice",
      radius: 72,
      damage: 16,
      ammo: 2,
      unlock: Infinity,
      special: true,
      price: 450
    },
    sparks: {
      id: "sparks",
      kind: "sparks",
      radius: 18,
      damage: 10,
      ammo: 2,
      unlock: Infinity,
      special: true,
      price: 550,
      count: 7
    }
  };
  var SPECIALS = [
    "ice",
    "sparks"
  ];
  var UPGRADE_COST = [
    150,
    350,
    700
  ];
  function upgradeFactors(id, level = 0) {
    const lv = Math.max(0, Math.min(3, level | 0));
    if (id === "wall") return {
      damage: 1,
      radius: 1 + 0.1 * lv
    };
    return {
      damage: 1 + 0.1 * ((lv >= 1) + (lv >= 3)),
      radius: lv >= 2 ? 1.1 : 1
    };
  }
  function upgradedWeapon(id, level = 0) {
    const w = WEAPONS[id];
    if (!level) return w;
    const f = upgradeFactors(id, level);
    return {
      ...w,
      damage: Math.round(w.damage * f.damage),
      radius: Math.round(w.radius * f.radius),
      level
    };
  }
  var PLAYER_WEAPONS = [
    "shell",
    "fan",
    "bouncer",
    "driller",
    "wall",
    "bigboom"
  ];
  var SLOTS2 = 4;
  function unlockedWeapons(stage, owned = []) {
    return [
      ...PLAYER_WEAPONS.filter((id) => WEAPONS[id].unlock <= stage),
      ...SPECIALS.filter((id) => owned.includes(id))
    ];
  }
  var ORDER = [
    ...PLAYER_WEAPONS,
    ...SPECIALS
  ];
  function weaponUnlockedAt(stage) {
    return PLAYER_WEAPONS.find((id) => WEAPONS[id].unlock === stage) || null;
  }
  function makeLoadout(stage, remembered = [], owned = []) {
    const open = unlockedWeapons(stage, owned);
    const out = [
      "shell"
    ];
    for (const id of remembered) if (id !== "shell" && open.includes(id) && !out.includes(id) && out.length < SLOTS2) out.push(id);
    for (let i = open.length - 1; i >= 0 && out.length < SLOTS2; i--) if (!out.includes(open[i])) out.push(open[i]);
    return out.sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  }
  var needsChoice = (stage, owned = []) => unlockedWeapons(stage, owned).length > SLOTS2;
  function freshAmmo(loadout) {
    const ammo = {};
    for (const id of loadout) ammo[id] = WEAPONS[id].ammo;
    return ammo;
  }
  function damageAt(weapon, dist, tankRadius2) {
    const d = Math.max(0, dist - tankRadius2);
    if (d >= weapon.radius) return 0;
    const f = 1 - d / weapon.radius;
    return Math.round(weapon.damage * (0.35 + 0.65 * f));
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/core/worlds.js
  var WORLD_IDS = [
    "glutcanyon",
    "frost",
    "mushroom",
    "scrap",
    "volcano"
  ];
  function worldOf(stage) {
    const block = Math.floor((Math.max(1, stage) - 1) / 10);
    const index = block % WORLD_IDS.length;
    return {
      index,
      id: WORLD_IDS[index],
      round: Math.floor(block / WORLD_IDS.length)
    };
  }
  var WORLD_MAP = {
    glutcanyon: {
      tower: "rock",
      canyons: 1,
      trees: 1
    },
    frost: {
      tower: "spire",
      canyons: 1,
      trees: 1.2
    },
    mushroom: {
      tower: "shroom",
      canyons: 0.8,
      trees: 1.5
    },
    scrap: {
      tower: "building",
      canyons: 0.8,
      trees: 0.8
    },
    volcano: {
      tower: "rock",
      canyons: 1.5,
      trees: 0.7
    }
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/meta/progression.js
  var pad2 = (n) => String(n).padStart(2, "0");
  var dayKey = (d = /* @__PURE__ */ new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  function weekKey(d = /* @__PURE__ */ new Date()) {
    const t2 = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const day = t2.getUTCDay() || 7;
    t2.setUTCDate(t2.getUTCDate() + 4 - day);
    const y0 = new Date(Date.UTC(t2.getUTCFullYear(), 0, 1));
    return `${t2.getUTCFullYear()}-W${pad2(Math.ceil(((t2 - y0) / 864e5 + 1) / 7))}`;
  }
  var daysBetween = (a, b) => Math.round((Date.parse(b + "T12:00:00") - Date.parse(a + "T12:00:00")) / 864e5);
  var xpForLevel = (lv) => 100 + 45 * (lv - 1);
  function levelOf(xp) {
    let lv = 1, rest = Math.max(0, xp);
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
  var LEVEL_COINS = 50;
  function parShots(info) {
    if (info.boss) return 5;
    if (info.enemies > 1) return 6;
    return 4;
  }
  function starsFor(result, info) {
    if (result.winner !== "player") return 0;
    let s = 1;
    if (result.playerShots <= parShots(info)) s = 2;
    if (s === 2 && result.playerHp >= 50) s = 3;
    return s;
  }
  function coinsFor(result, stars, helped) {
    if (result.winner !== "player") return 5;
    let c = 20 + 2 * Math.min(result.stage, 60) + 10 * stars;
    if (result.boss) c *= 2;
    return helped ? Math.floor(c / 2) : c;
  }
  function xpFor(result, stars) {
    return result.winner === "player" ? 40 + 15 * stars + 5 * result.playerHits : 15 + 5 * result.playerHits;
  }
  var DAILY = [
    {
      id: "win",
      base: 2,
      coins: 60
    },
    {
      id: "play",
      base: 3,
      coins: 40
    },
    {
      id: "hitBouncer",
      base: 3,
      coins: 70,
      needs: "bouncer"
    },
    {
      id: "hitFan",
      base: 4,
      coins: 60,
      needs: "fan"
    },
    {
      id: "trees",
      base: 8,
      coins: 50
    },
    {
      id: "direct",
      base: 3,
      coins: 60
    },
    {
      id: "stars",
      base: 4,
      coins: 60
    },
    {
      id: "abyss",
      base: 1,
      coins: 90
    },
    {
      id: "rock",
      base: 60,
      coins: 50
    }
  ];
  var WEEKLY = [
    {
      id: "boss",
      base: 1,
      coins: 300
    },
    {
      id: "stars",
      base: 15,
      coins: 250
    },
    {
      id: "win",
      base: 10,
      coins: 250
    },
    {
      id: "trees",
      base: 50,
      coins: 200
    },
    {
      id: "direct",
      base: 15,
      coins: 250
    },
    {
      id: "abyss",
      base: 4,
      coins: 300
    }
  ];
  function pick(pool, n, seed, ok) {
    const list = pool.filter(ok);
    const out = [];
    let s = seed >>> 0 || 1;
    while (out.length < n && list.length) {
      s = s * 1103515245 + 12345 >>> 0;
      out.push(list.splice(s % list.length, 1)[0]);
    }
    return out;
  }
  var hashStr = (str) => {
    let h = 7;
    for (const ch of str) h = h * 31 + ch.charCodeAt(0) >>> 0;
    return h;
  };
  function ensureMissions(save, today = dayKey(), week = weekKey(), stage = save.best.stage + 1) {
    const lv = levelOf(save.profile.xp).level;
    const has = (id) => id !== "bouncer" && id !== "fan" ? true : stage >= WEAPONS[id].unlock;
    const make = (m, grow) => ({
      id: m.id,
      target: Math.max(1, Math.round(m.base * grow)),
      progress: 0,
      coins: m.coins,
      done: false
    });
    if (save.missions.daily.date !== today) {
      const grow = 1 + Math.min(1, (lv - 1) * 0.05);
      save.missions.daily = {
        date: today,
        list: pick(DAILY, 3, hashStr(today), (m) => !m.needs || has(m.needs)).map((m) => make(m, grow))
      };
    }
    if (save.missions.weekly.week !== week) {
      save.missions.weekly = {
        week,
        list: pick(WEEKLY, 3, hashStr(week), () => true).map((m) => make(m, 1))
      };
    }
  }
  function duelCounts(result, stars) {
    const st = result.stats || {};
    const hb = st.hitsByWeapon || {};
    return {
      win: result.winner === "player" ? 1 : 0,
      play: 1,
      hitBouncer: hb.bouncer || 0,
      hitFan: hb.fan || 0,
      trees: result.trees || 0,
      direct: st.directHits || 0,
      stars,
      abyss: st.abyssKills || 0,
      rock: Math.floor((st.rock || 0) / 50),
      boss: result.boss && result.winner === "player" ? 1 : 0
    };
  }
  function advanceMissions(list, counts) {
    const done = [];
    for (const m of list) {
      if (m.done) continue;
      m.progress = Math.min(m.target, m.progress + (counts[m.id] || 0));
      if (m.progress >= m.target) {
        m.done = true;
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
    250
  ];
  function checkStreak(save, today = dayKey()) {
    const s = save.streak;
    if (s.last === today) return null;
    if (!s.last) s.count = 1;
    else {
      const gap = daysBetween(s.last, today);
      if (gap <= 0) return null;
      const missed = gap - 1;
      s.count = Math.max(0, s.count - missed) + 1;
    }
    s.last = today;
    s.best = Math.max(s.best, s.count);
    const day = (s.count - 1) % 7 + 1;
    const coins = STREAK_COINS[day - 1];
    save.wallet.coins += coins;
    if (day === 7) save.chest.pending++;
    return {
      day,
      coins,
      count: s.count,
      chest: day === 7
    };
  }
  var ACHIEVEMENTS = [
    {
      id: "firstWin",
      coins: 50,
      test: (s) => s.stats.wins >= 1
    },
    {
      id: "abyss",
      coins: 100,
      test: (s) => s.stats.abyss >= 1
    },
    {
      id: "oneShot",
      coins: 150,
      test: (s) => s.stats.oneShot >= 1
    },
    {
      id: "trees100",
      coins: 150,
      test: (s) => s.stats.trees >= 100
    },
    {
      id: "direct25",
      coins: 150,
      test: (s) => s.stats.directHits >= 25
    },
    {
      id: "boss1",
      coins: 150,
      test: (s) => s.stats.bosses >= 1
    },
    {
      id: "stage25",
      coins: 200,
      test: (s) => s.best.stage >= 25
    },
    {
      id: "stage50",
      coins: 400,
      test: (s) => s.best.stage >= 50
    },
    {
      id: "stage100",
      coins: 800,
      test: (s) => s.best.stage >= 100
    },
    {
      id: "flawless",
      coins: 150,
      test: (s) => s.stats.flawless >= 1
    },
    {
      id: "stars3x10",
      coins: 200,
      test: (s) => Object.values(s.stars).filter((v) => v >= 3).length >= 10
    },
    {
      id: "allWeapons",
      coins: 150,
      test: (s) => PLAYER_WEAPONS.every((id) => s.stats.weaponsUsed[id])
    },
    {
      id: "shopper",
      coins: 50,
      test: (s) => s.stats.bought >= 1
    },
    {
      id: "streak7",
      coins: 200,
      test: (s) => s.streak.best >= 7
    },
    {
      id: "duels50",
      coins: 200,
      test: (s) => s.stats.duels >= 50
    }
  ];
  function checkAchievements(save) {
    const out = [];
    for (const a of ACHIEVEMENTS) {
      if (save.achievements[a.id]) continue;
      if (a.test(save)) {
        save.achievements[a.id] = dayKey();
        save.wallet.coins += a.coins;
        out.push(a);
      }
    }
    return out;
  }
  var medalId = (world, round) => round ? `${world}_${round + 1}` : world;
  var MEDAL_WORLDS = WORLD_IDS;
  var CHEST_EVERY = 5;
  function openChest(save, rnd = Math.random) {
    if (save.chest.pending <= 0) return null;
    save.chest.pending--;
    save.chest.opened++;
    const roll = rnd();
    const missing = SPECIALS.filter((id) => !save.specials.includes(id));
    if (roll < 0.08 && missing.length) {
      const id = missing[Math.floor(rnd() * missing.length)];
      save.specials.push(id);
      return {
        kind: "special",
        id
      };
    }
    if (roll < 0.55) {
      const it = randomUnowned(save, rnd);
      if (it) {
        save.cosmetics.owned.push(it.id);
        return {
          kind: "skin",
          id: it.id,
          rarity: it.rarity
        };
      }
    }
    const coins = 60 + Math.floor(rnd() * 6) * 20;
    save.wallet.coins += coins;
    return {
      kind: "coins",
      coins
    };
  }
  function upgradePrice(save, id) {
    const lv = save.upgrades[id] || 0;
    return lv >= 3 ? null : UPGRADE_COST[lv];
  }
  function buyUpgrade(save, id) {
    const p = upgradePrice(save, id);
    if (p === null || save.wallet.coins < p) return false;
    save.wallet.coins -= p;
    save.upgrades[id] = (save.upgrades[id] || 0) + 1;
    save.stats.bought++;
    return true;
  }
  function buySpecial(save, id) {
    const w = WEAPONS[id];
    if (!w || !w.special || save.specials.includes(id) || save.wallet.coins < w.price) return false;
    save.wallet.coins -= w.price;
    save.specials.push(id);
    save.stats.bought++;
    return true;
  }
  function applyDuel(save, result, info, helped, today = dayKey(), week = weekKey()) {
    ensureMissions(save, today, week);
    const stars = starsFor(result, info);
    const prevStars = save.stars[result.stage] || 0;
    if (stars > prevStars) save.stars[result.stage] = stars;
    const coins = coinsFor(result, stars, helped);
    const xp = xpFor(result, stars);
    const before = levelOf(save.profile.xp);
    save.wallet.coins += coins;
    save.profile.xp += xp;
    const after = levelOf(save.profile.xp);
    const levelUps = after.level - before.level;
    if (levelUps > 0) save.wallet.coins += levelUps * LEVEL_COINS;
    const st = save.stats, ds = result.stats || {};
    st.directHits += ds.directHits || 0;
    for (const [id, n] of Object.entries(ds.weaponsUsed || {})) st.weaponsUsed[id] = (st.weaponsUsed[id] || 0) + n;
    if (result.winner === "player") {
      if (result.playerShots === 1) st.oneShot++;
      if (result.playerHp >= 100) st.flawless++;
    }
    let medal = null;
    if (result.boss && result.winner === "player") {
      st.bosses++;
      const id = medalId(result.world, result.round || 0);
      if (!save.medals[id]) {
        save.medals[id] = today;
        medal = id;
      }
    }
    const counts = duelCounts(result, stars);
    const missionsDone = [
      ...advanceMissions(save.missions.daily.list, counts),
      ...advanceMissions(save.missions.weekly.list, counts)
    ];
    for (const m of missionsDone) save.wallet.coins += m.coins;
    save.chest.count++;
    let chest = false;
    if (save.chest.count >= CHEST_EVERY) {
      save.chest.count = 0;
      save.chest.pending++;
      chest = true;
    }
    const achievements = checkAchievements(save);
    return {
      stars,
      prevStars,
      coins,
      xp,
      before,
      after,
      levelUps,
      levelCoins: levelUps * LEVEL_COINS,
      missionsDone,
      achievements,
      chest,
      chestIn: CHEST_EVERY - save.chest.count,
      medal,
      missions: {
        daily: save.missions.daily.list,
        weekly: save.missions.weekly.list
      }
    };
  }
  function applyModeDuel(save, result, coins, today = dayKey(), week = weekKey()) {
    ensureMissions(save, today, week);
    const xp = xpFor(result, result.winner === "player" ? 1 : 0);
    const before = levelOf(save.profile.xp);
    save.wallet.coins += coins;
    save.profile.xp += xp;
    const after = levelOf(save.profile.xp);
    const levelUps = after.level - before.level;
    if (levelUps > 0) save.wallet.coins += levelUps * LEVEL_COINS;
    const ds = result.stats || {};
    save.stats.directHits += ds.directHits || 0;
    for (const [id, n] of Object.entries(ds.weaponsUsed || {})) save.stats.weaponsUsed[id] = (save.stats.weaponsUsed[id] || 0) + n;
    const counts = duelCounts(result, 0);
    const missionsDone = [
      ...advanceMissions(save.missions.daily.list, counts),
      ...advanceMissions(save.missions.weekly.list, counts)
    ];
    for (const m of missionsDone) save.wallet.coins += m.coins;
    save.chest.count++;
    let chest = false;
    if (save.chest.count >= CHEST_EVERY) {
      save.chest.count = 0;
      save.chest.pending++;
      chest = true;
    }
    const achievements = checkAchievements(save);
    return {
      stars: 0,
      coins,
      xp,
      before,
      after,
      levelUps,
      levelCoins: levelUps * LEVEL_COINS,
      missionsDone,
      achievements,
      chest,
      chestIn: CHEST_EVERY - save.chest.count,
      medal: null
    };
  }
  function mergeRewards(a, b) {
    if (!a) return b;
    return {
      ...b,
      before: a.before,
      coins: a.coins + b.coins,
      xp: a.xp + b.xp,
      levelUps: a.levelUps + b.levelUps,
      levelCoins: a.levelCoins + b.levelCoins,
      missionsDone: [
        ...a.missionsDone,
        ...b.missionsDone
      ],
      achievements: [
        ...a.achievements,
        ...b.achievements
      ],
      chest: a.chest || b.chest
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/ui/meta-screens.js
  var coin = (n) => `<span class="coin"></span>${n}`;
  var itemName = (id) => t("item." + id);
  function addMetaScreens(screens, show, cb) {
    let previewStop = null;
    const stopPreview = () => {
      if (previewStop) {
        previewStop();
        previewStop = null;
      }
    };
    const header = (title) => `
    <div class="meta-head">
      <button class="btn small back">${t("set.back")}</button>
      <h2 class="mid">${title}</h2>
      <div class="wallet">${coin(cb.save().wallet.coins)}</div>
    </div>`;
    const wire = (el, redraw) => {
      el.querySelector(".back").addEventListener("click", () => {
        stopPreview();
        cb.onMenu();
      });
      return redraw;
    };
    function preview(canvas, lookFn) {
      const ctx = canvas.getContext("2d");
      const v = createTankLook();
      v.mood = "happy";
      const tank = {
        x: 0,
        y: 0,
        angle: 60,
        driving: 0
      };
      let raf = 0, last = performance.now(), time = 0, alive = true;
      const glow = (color) => {
        const c = document.createElement("canvas");
        c.width = c.height = 64;
        const g = c.getContext("2d");
        const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, color);
        gr.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = gr;
        g.fillRect(0, 0, 64, 64);
        return c;
      };
      const cache = /* @__PURE__ */ new Map();
      const sprite = (c) => {
        if (!cache.has(c)) cache.set(c, glow(c));
        return cache.get(c);
      };
      function frame(now) {
        if (!alive) return;
        const dt = Math.min(0.05, (now - last) / 1e3);
        last = now;
        time += dt;
        updateTankLook(v, tank, dt, null);
        tank.angle = 90 + Math.sin(time * 0.9) * 50;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (canvas.width !== Math.round(w * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        const s = Math.min(w, h) / 60;
        ctx.translate(w / 2, h * 0.82);
        ctx.scale(Math.cos(time * 1.2) * 0.25 + 0.95, 1);
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.beginPath();
        ctx.ellipse(0, 2, 26 * s, 5 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        const colors = {
          ...TANKS.hero,
          ...lookFn()
        };
        drawTank(ctx, tank, v, colors, STYLES.neon, time, s, sprite);
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);
      return () => {
        alive = false;
        cancelAnimationFrame(raf);
      };
    }
    screens.shop = (tab = "weapons") => {
      stopPreview();
      const save = cb.save();
      const el = show("meta shop", `${header(t("shop.title"))}
      <div class="tabs"><button class="tab ${tab === "weapons" ? "on" : ""}" data-tab="weapons">${t("shop.weapons")}</button><button class="tab ${tab === "skins" ? "on" : ""}" data-tab="skins">${t("shop.skins")}</button></div>
      <div class="meta-list"></div>`);
      wire(el);
      el.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => screens.shop(b.dataset.tab)));
      const list = el.querySelector(".meta-list");
      if (tab === "weapons") {
        const best = save.best.stage + 1;
        let html = "";
        for (const id of PLAYER_WEAPONS) {
          const w = WEAPONS[id], lv = save.upgrades[id] || 0, price = upgradePrice(save, id);
          const locked = w.unlock > best;
          const next = lv < 3 ? upgradeFactors(id, lv + 1).radius > upgradeFactors(id, lv).radius ? t("upg.radius") : t("upg.damage") : "";
          html += `<div class="mrow ${locked ? "locked" : ""}">
          <div class="mico">${WEAPON_ICONS[id]}</div>
          <div class="mtxt"><b>${t("weapon." + id)}</b><small>${t("shop.level", {
            n: lv
          })}${next ? " \xB7 " + next : ""}</small>
            <div class="pips">${[
            1,
            2,
            3
          ].map((k) => `<i class="${k <= lv ? "on" : ""}"></i>`).join("")}</div></div>
          ${locked ? `<small class="mlock">${t("shop.locked", {
            n: w.unlock
          })}</small>` : price === null ? `<b class="mmax">${t("shop.max")}</b>` : `<button class="btn small buy" data-up="${id}" ${save.wallet.coins < price ? "disabled" : ""}>${coin(price)}</button>`}
        </div>`;
        }
        for (const id of SPECIALS) {
          const w = WEAPONS[id], has = save.specials.includes(id);
          html += `<div class="mrow special">
          <div class="mico">${WEAPON_ICONS[id]}</div>
          <div class="mtxt"><b>${t("weapon." + id)}</b><small>${t("shop.special")}</small></div>
          ${has ? `<b class="mmax">${t("shop.owned")}</b>` : `<button class="btn small buy" data-sp="${id}" ${save.wallet.coins < w.price ? "disabled" : ""}>${coin(w.price)}</button>`}
        </div>`;
        }
        list.innerHTML = html;
      } else {
        list.innerHTML = SLOTS.map((slot) => `<h3 class="mslot">${t("slot." + slot)}</h3><div class="sgrid">${CATALOG.filter((i) => i.slot === slot).map((i) => {
          const have = owns(save, i.id);
          return `<button class="scard r-${i.rarity} ${have ? "have" : ""}" data-skin="${i.id}" ${!have && save.wallet.coins < i.price ? "disabled" : ""}>
          ${swatch(i)}<b>${itemName(i.id)}</b><small>${have ? t("shop.owned") : coin(i.price)}</small></button>`;
        }).join("")}</div>`).join("");
      }
      list.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b || b.disabled) return;
        let ok = false;
        if (b.dataset.up) ok = cb.onUpgrade(b.dataset.up);
        else if (b.dataset.sp) ok = cb.onSpecial(b.dataset.sp);
        else if (b.dataset.skin && !owns(save, b.dataset.skin)) ok = cb.onBuySkin(b.dataset.skin);
        if (ok) screens.shop(tab);
      });
    };
    screens.wardrobe = (slot = "color") => {
      stopPreview();
      const save = cb.save();
      const el = show("meta wardrobe", `${header(t("wardrobe.title"))}
      <div class="ward">
        <canvas class="preview"></canvas>
        <div class="ward-side">
          <div class="tabs">${SLOTS.map((sl) => `<button class="tab ${sl === slot ? "on" : ""}" data-slot="${sl}">${t("slot." + sl)}</button>`).join("")}</div>
          <div class="sgrid">${CATALOG.filter((i) => i.slot === slot).map((i) => {
        const have = owns(save, i.id), on = save.cosmetics.equipped[slot] === i.id;
        return `<button class="scard r-${i.rarity} ${on ? "on" : ""} ${have ? "have" : "missing"}" data-id="${i.id}">
              ${swatch(i)}<b>${itemName(i.id)}</b><small>${on ? t("wardrobe.equipped") : have ? t("wardrobe.equip") : coin(i.price)}</small></button>`;
      }).join("")}</div>
        </div>
      </div>`);
      wire(el);
      el.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => screens.wardrobe(b.dataset.slot)));
      el.querySelector(".sgrid").addEventListener("click", (e) => {
        const b = e.target.closest(".scard");
        if (!b) return;
        const id = b.dataset.id;
        if (!owns(save, id)) {
          screens.shop("skins");
          return;
        }
        cb.onEquip(id);
        screens.wardrobe(slot);
      });
      previewStop = preview(el.querySelector(".preview"), () => heroLook(save.cosmetics.equipped));
      cb.markSeen("wardrobe");
    };
    screens.missions = () => {
      stopPreview();
      const save = cb.save();
      cb.ensureMissions();
      const m = save.missions;
      const row = (x) => `<div class="mrow mis ${x.done ? "done" : ""}">
      <div class="mtxt"><b>${t("mission." + x.id, {
        n: x.target
      })}</b>
      <div class="bar"><i style="transform:scaleX(${x.progress / x.target})"></i></div><small>${x.progress} / ${x.target}</small></div>
      <b class="mreward">${x.done ? "\u2713" : coin(x.coins)}</b></div>`;
      const day = save.streak.count ? (save.streak.count - 1) % 7 + 1 : 0;
      const el = show("meta missions", `${header(t("missions.title"))}
      <div class="meta-list">
        <h3 class="mslot">${t("streak.title")}</h3>
        <div class="streak">${STREAK_COINS.map((c, i) => `<div class="sday ${i < day ? "got" : ""} ${i === 6 ? "big" : ""}"><small>${t("streak.day", {
        d: i + 1
      })}</small><b>${coin(c)}</b></div>`).join("")}</div>
        <small class="snote">${t("streak.note")}</small>
        <h3 class="mslot">${t("missions.daily")}</h3>${m.daily.list.map(row).join("")}
        <h3 class="mslot">${t("missions.weekly")}</h3>${m.weekly.list.map(row).join("")}
        <h3 class="mslot">${t("chest.title")}</h3>
        <div class="mrow"><div class="mico chest-ico"></div><div class="mtxt"><b>${save.chest.pending ? t("chest.ready") : t("chest.in", {
        n: CHEST_EVERY - save.chest.count
      })}</b></div>
        ${save.chest.pending ? `<button class="btn small open-chest">${t("chest.open")}</button>` : ""}</div>
      </div>`);
      wire(el);
      el.querySelector(".open-chest")?.addEventListener("click", () => cb.onOpenChest(() => screens.missions()));
      cb.markSeen("missions");
    };
    screens.trophies = () => {
      stopPreview();
      const save = cb.save();
      const el = show("meta trophies", `${header(t("trophies.title"))}
      <div class="meta-list">
        <h3 class="mslot">${t("trophies.medals")}</h3>
        <div class="medals">${MEDAL_WORLDS.map((w) => `<div class="medal ${save.medals[medalId(w, 0)] ? "got" : ""}"><i></i><small>${t("world." + w)}</small></div>`).join("")}</div>
        <h3 class="mslot">${t("trophies.achievements")}</h3>
        ${ACHIEVEMENTS.map((a) => `<div class="mrow ach ${save.achievements[a.id] ? "done" : ""}">
          <div class="mtxt"><b>${t("ach." + a.id)}</b><small>${t("ach." + a.id + ".d")}</small></div>
          <b class="mreward">${save.achievements[a.id] ? "\u2713" : coin(a.coins)}</b></div>`).join("")}
      </div>`);
      wire(el);
    };
    screens.chest = (res, done) => {
      const ov = document.createElement("div");
      ov.className = "chest-overlay";
      let text = "";
      if (res.kind === "coins") text = t("chest.coins", {
        n: res.coins
      });
      else if (res.kind === "skin") text = t("chest.skin", {
        name: `${t("slot." + BY_ID[res.id].slot)} \xB7 ${itemName(res.id)}`
      });
      else text = t("chest.special", {
        name: t("weapon." + res.id)
      });
      ov.innerHTML = `<div class="chest-box"><div class="chest-lid"></div><div class="chest-body"></div><div class="chest-rays"></div></div>
      <div class="chest-prize">${res.kind === "skin" ? swatch(BY_ID[res.id]) : res.kind === "special" ? WEAPON_ICONS[res.id] : '<span class="coin big"></span>'}<b>${text}</b></div>
      <button class="btn primary chest-ok">${t("chest.ok")}</button>`;
      document.getElementById("app").appendChild(ov);
      requestAnimationFrame(() => ov.classList.add("open"));
      ov.querySelector(".chest-ok").addEventListener("click", () => {
        ov.remove();
        cb.onClick?.();
        done?.();
      });
    };
    screens.modes = () => {
      stopPreview();
      const save = cb.save(), rec = save.records;
      const today = cb.today();
      const daily = rec.daily.day === today ? rec.daily : null;
      const el = show("meta modes", `${header(t("modes.title"))}
      <div class="mode-grid">
        <button class="mode-card ladder" data-mode="ladder"><b>${t("mode.ladder")}</b><small>${t("mode.ladder.d")}</small>
          <em>${t("records.stage", {
        n: save.best.stage
      })}</em></button>
        <button class="mode-card survival" data-mode="survival"><b>${t("mode.survival")}</b><small>${t("mode.survival.d")}</small>
          <em>${t("records.survival", {
        n: rec.survival.best
      })}</em></button>
        <button class="mode-card daily" data-mode="daily"><b>${t("mode.daily")}</b><small>${t("mode.daily.d")}</small>
          <em>${daily && daily.best ? t("records.dailyToday", {
        n: daily.best
      }) : t("records.dailyOpen")}</em></button>
        <button class="mode-card free" data-mode="free"><b>${t("mode.free")}</b><small>${t("mode.free.d")}</small>
          <em>${t("records.free", {
        e: rec.free.easy,
        m: rec.free.medium,
        h: rec.free.hard
      })}</em></button>
      </div>`);
      wire(el);
      el.querySelectorAll(".mode-card").forEach((b) => b.addEventListener("click", () => {
        const m = b.dataset.mode;
        if (m === "free") screens.freeSetup();
        else if (m === "ladder") cb.onPlay();
        else cb.onMode(m);
      }));
      cb.markSeen("modes");
    };
    screens.freeSetup = () => {
      const save = cb.save();
      let world = save.free.world, level = save.free.level;
      const el = show("meta free", `${header(t("mode.free").toUpperCase())}
      <div class="meta-list">
        <h3 class="mslot">${t("free.world")}</h3><div class="tabs worlds">${MEDAL_WORLDS.map((w) => `<button class="tab" data-w="${w}">${t("world." + w)}</button>`).join("")}</div>
        <h3 class="mslot">${t("free.bot")}</h3><div class="tabs levels">${[
        "easy",
        "medium",
        "hard"
      ].map((l) => `<button class="tab" data-l="${l}">${t("free." + l)}</button>`).join("")}</div>
        <small class="snote">${t("free.note")}</small>
        <button class="btn primary go-free">${t("loadout.go")}</button>
      </div>`);
      wire(el);
      const paint = () => {
        el.querySelectorAll("[data-w]").forEach((b) => b.classList.toggle("on", b.dataset.w === world));
        el.querySelectorAll("[data-l]").forEach((b) => b.classList.toggle("on", b.dataset.l === level));
      };
      el.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.dataset.w) world = b.dataset.w;
        if (b.dataset.l) level = b.dataset.l;
        paint();
      });
      el.querySelector(".go-free").addEventListener("click", () => cb.onMode("free", {
        world,
        level
      }));
      paint();
    };
    screens.stopPreview = stopPreview;
  }
  function swatch(i) {
    if (!i) return "";
    if (i.slot === "color") return `<i class="sw" style="background:linear-gradient(180deg,${i.body},${i.dark})"></i>`;
    if (i.slot === "trail" || i.slot === "boom") {
      const c = i.color === "rainbow" ? "linear-gradient(90deg,#ff3d6e,#ffe14d,#7dff8a,#39f3ff,#b45cff)" : i.color || (i.slot === "boom" ? "#ff8a1f" : "#ffe36b");
      return `<i class="sw ${i.slot}" style="background:${c}"></i>`;
    }
    if (i.shape === "pennant") {
      const [dir, ...cols] = i.flag;
      const stops = cols.map((c, k) => `${c} ${k * 100 / cols.length}% ${(k + 1) * 100 / cols.length}%`).join(",");
      return `<i class="sw flag" style="background:linear-gradient(${dir === "h" ? "180deg" : "90deg"},${stops})"></i>`;
    }
    const sym = {
      std: "\u25AC",
      long: "\u2501",
      wide: "\u25AE",
      double: "\u2550",
      star: "\u2726",
      antenna: "\u2307",
      none: "\u2013",
      cap: "\u25D3",
      party: "\u25B2",
      tophat: "\u2580",
      propeller: "\u2722",
      crown: "\u265B"
    }[i.shape] || "\u2022";
    return `<i class="sw sym">${sym}</i>`;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/ui/screens.js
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
      el.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (b && !b.disabled) cb.onClick?.();
      });
      return el;
    }
    const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
    const screens = {
      get current() {
        return current2;
      },
      hide() {
        host.innerHTML = "";
        current2 = null;
      },
      title(info) {
        const dot = (k) => info.news && info.news[k] ? '<i class="dot"></i>' : "";
        const el = show("title", `
        <div class="title-top">
          <div class="lvl"><b>${info.level.level}</b><div class="xpbar"><i style="transform:scaleX(${info.level.into / info.level.need})"></i></div></div>
          <div class="wallet"><span class="coin"></span>${info.coins}</div>
        </div>
        <div class="logo"><span>BOOM</span><span>RIDGE</span></div>
        <div class="title-best">${info.best > 0 ? t("title.best", {
          n: info.best
        }) : t("title.first")}</div>
        <button class="btn play">${t("title.play")}<small>${t("title.stage", {
          n: info.stage
        })} \xB7 ${t("world." + info.world)}</small></button>
        <div class="menu-row">
          <button class="mbtn modes-btn" data-go="modes">${t("title.modes")}${dot("modes")}</button>
          <button class="mbtn" data-go="shop">${t("title.shop")}${dot("shop")}</button>
          <button class="mbtn" data-go="wardrobe">${t("title.wardrobe")}${dot("wardrobe")}</button>
          <button class="mbtn" data-go="missions">${t("title.missions")}${dot("missions")}</button>
          <button class="mbtn" data-go="trophies">${t("title.trophies")}</button>
        </div>
        ${info.portrait ? `<div class="hint-portrait">\u21BB ${t("title.portrait")}</div>` : ""}
        ${info.keys ? `<div class="keys">${t("title.keys")}</div>` : ""}
        <button class="icon-btn settings-btn" aria-label="${t("set.title")}">${ICONS.gear}</button>`);
        el.querySelector(".play").addEventListener("click", () => cb.onPlay());
        el.querySelectorAll(".mbtn").forEach((b) => b.addEventListener("click", () => screens[b.dataset.go]()));
        el.querySelector(".settings-btn").addEventListener("click", () => {
          backTo = () => cb.onMenu();
          screens.settings();
        });
        return el;
      },
      loadout(stage, open, chosen, done) {
        let pick2 = chosen.filter((id) => id !== "shell" && open.includes(id)).slice(0, SLOTS2 - 1);
        const el = show("loadout", `
        <h2 class="mid">${t("loadout.title")}</h2>
        <div class="wgrid"></div>
        <button class="btn primary go">${t("loadout.go")}</button>`);
        const grid = el.querySelector(".wgrid");
        const render = () => {
          grid.innerHTML = [
            ...PLAYER_WEAPONS,
            ...SPECIALS
          ].filter((id) => open.includes(id)).map((id) => {
            const fixed = id === "shell";
            const on = fixed || pick2.includes(id);
            const ammo = Number.isFinite(WEAPONS[id].ammo) ? `\xD7${WEAPONS[id].ammo}` : "\u221E";
            return `<button class="wcard ${on ? "on" : ""} ${fixed ? "fixed" : ""}" data-id="${id}">
            ${WEAPON_ICONS[id]}<b>${t("weapon." + id)}</b><small>${fixed ? t("loadout.always") : ammo}</small></button>`;
          }).join("");
          el.querySelector(".go").disabled = pick2.length !== SLOTS2 - 1;
        };
        grid.addEventListener("click", (e) => {
          const b = e.target.closest(".wcard");
          if (!b || b.classList.contains("fixed")) return;
          const id = b.dataset.id;
          if (pick2.includes(id)) pick2 = pick2.filter((x) => x !== id);
          else if (pick2.length < SLOTS2 - 1) pick2.push(id);
          else {
            pick2.shift();
            pick2.push(id);
          }
          render();
        });
        el.querySelector(".go").addEventListener("click", () => done([
          "shell",
          ...pick2
        ]));
        render();
      },
      pause() {
        const el = show("pause", `
        <h2 class="big">${t("pause.title")}</h2>
        <button class="btn primary resume">${t("pause.resume")}</button>
        <div class="row">
          <button class="btn small restart">${t("pause.restart")}</button>
          <button class="btn small settings-open">${t("pause.settings")}</button>
          <button class="btn small menu">${t("pause.menu")}</button>
        </div>`);
        el.querySelector(".resume").addEventListener("click", () => cb.onResume());
        el.querySelector(".restart").addEventListener("click", () => cb.onRestart());
        el.querySelector(".menu").addEventListener("click", () => cb.onMenu());
        el.querySelector(".settings-open").addEventListener("click", () => {
          backTo = () => screens.pause();
          screens.settings();
        });
      },
      settings() {
        const s = cb.getSettings();
        const toggle = (key, label) => `<div class="set-row"><span>${t(label)}</span><button class="toggle ${s[key] ? "on" : ""}" data-key="${key}">${t(s[key] ? "on" : "off")}</button></div>`;
        const choice = (key, label, values, lab) => `<div class="set-row"><span>${t(label)}</span><div class="choices">${values.map((v) => `<button class="choice ${s[key] === v ? "on" : ""}" data-key="${key}" data-value="${v}">${lab(v)}</button>`).join("")}</div></div>`;
        const el = show("settings", `
        <h2 class="mid">${t("set.title")}</h2>
        <div class="settings-list">
          <div class="set-row"><span>${t("set.music")}</span><input type="range" min="0" max="1" step="0.05" value="${s.music}" data-key="music"></div>
          <div class="set-row"><span>${t("set.sfx")}</span><input type="range" min="0" max="1" step="0.05" value="${s.sfx}" data-key="sfx"></div>
          ${choice("controls", "set.controls", CONTROL_MODES, (v) => t("set.ctl." + v))}
          ${toggle("longAim", "set.longAim")}
          ${toggle("noClock", "set.noClock")}
          <div class="set-note">${t("set.helpNote")}</div>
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
        <button class="btn primary back">${t("set.back")}</button>`);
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
      // r: { win, stage, newBest, shots, hits, time, helped, tip }
      over(r) {
        if (r.rewards) r.rewards.canDouble = r.canDouble;
        const rate = r.shots ? Math.round(100 * r.hits / r.shots) : 0;
        const stats = `<div class="over-stats">
          <div class="stat"><b>${r.shots}</b><small>${t("over.shots")}</small></div>
          <div class="stat"><b>${rate}%</b><small>${t("over.hits")}</small></div>
          <div class="stat"><b>${fmtTime(r.time)}</b><small>${t("over.time")}</small></div>
        </div>`;
        const el = r.win ? show("over", `
          <div class="over-title">${t("win.title")}</div>
          <div class="stars"><i></i><i></i><i></i></div>
          <div class="over-sub">${t("win.stage", {
          n: r.stage
        })}${r.newBest ? ` \xB7 <b class="rec">${t("win.record")}</b>` : ""}</div>
          ${r.helped ? `<div class="over-note">${t("over.halfCoins")}</div>` : ""}
          ${stats}
          ${rewards(r.rewards)}
          <button class="btn again next">${t("win.next")}</button>
          <div class="row"><button class="btn small retry">${t("win.again")}</button><button class="btn small menu">${t("over.menu")}</button></div>`, "win") : show("over", `
          <div class="over-title">${t("lose.title")}</div>
          <div class="over-sub">${t("lose.stage", {
          n: r.stage
        })}</div>
          ${stats}
          ${r.tip ? `<div class="over-tip">${t(r.tip)}</div>` : ""}
          ${rewards(r.rewards)}
          <button class="btn again retry">${t("lose.again")}</button>
          <div class="row"><button class="btn small menu">${t("over.menu")}</button></div>`, "lose");
        el.querySelector(".next")?.addEventListener("click", () => cb.onNext());
        el.querySelector(".retry").addEventListener("click", () => cb.onAgain());
        el.querySelector(".menu").addEventListener("click", () => cb.onMenu());
        const nStars = r.rewards ? r.rewards.stars : r.win ? 1 : 0;
        if (r.win) el.querySelectorAll(".stars i").forEach((s, i) => setTimeout(() => {
          s.classList.add(i < nStars ? "lit" : "dim");
          if (i < nStars) cb.onStar?.(i);
        }, 300 + i * 260));
        if (r.rewards) animateRewards(el, r.rewards);
        wireDouble(el, r.rewards);
        el.querySelector(".open-chest")?.addEventListener("click", () => cb.onOpenChest(() => el.querySelector(".chest-line")?.remove()));
      },
      // phase 2 rewards on the result screen
      // result of a survival chain, daily duel or free duel
      modeOver(r) {
        if (r.rewards) r.rewards.canDouble = r.canDouble;
        let title, sub, big;
        if (r.mode === "survival") {
          title = t("survival.over");
          sub = t("survival.result", {
            n: r.value
          }) + (r.newBest ? ` \xB7 <b class="rec">${t("win.record")}</b>` : ` \xB7 ${t("records.survival", {
            n: r.best
          })}`);
          big = t("lose.again");
        } else if (r.mode === "daily") {
          title = r.win ? t("win.title") : t("lose.title");
          sub = r.win ? t("daily.result", {
            n: r.value
          }) + (r.newBest ? ` \xB7 <b class="rec">${t("daily.best")}</b>` : ` \xB7 ${t("records.dailyToday", {
            n: r.best
          })}`) : t("daily.retry", {
            n: r.attempts
          });
          big = r.win ? t("daily.again") : t("lose.again");
        } else {
          title = r.win ? t("win.title") : t("lose.title");
          sub = `${t("mode.free")} \xB7 ${t("free." + r.level)} \xB7 ${t("free.wins", {
            n: r.wins
          })}`;
          big = t("lose.again");
        }
        const el = show("over", `
        <div class="over-title">${title}</div>
        <div class="over-sub">${sub}</div>
        <div class="over-stats">
          <div class="stat"><b>${r.shots}</b><small>${t("over.shots")}</small></div>
          <div class="stat"><b>${r.shots ? Math.round(100 * r.hits / r.shots) : 0}%</b><small>${t("over.hits")}</small></div>
          <div class="stat"><b>${fmtTime(r.time)}</b><small>${t("over.time")}</small></div>
        </div>
        ${r.mode === "free" ? `<div class="over-note">${t("free.noRewards")}</div>` : rewards(r.rewards)}
        <button class="btn again retry">${big}</button>
        <div class="row"><button class="btn small modes-back">${t("title.modes")}</button><button class="btn small menu">${t("over.menu")}</button></div>`, r.win || r.mode === "survival" && r.value > 0 ? "win" : "lose");
        el.querySelector(".retry").addEventListener("click", () => cb.onAgain());
        el.querySelector(".menu").addEventListener("click", () => cb.onMenu());
        el.querySelector(".modes-back").addEventListener("click", () => {
          cb.onMenu();
          screens.modes();
        });
        if (r.rewards) animateRewards(el, r.rewards);
        wireDouble(el, r.rewards);
        el.querySelector(".open-chest")?.addEventListener("click", () => cb.onOpenChest(() => el.querySelector(".chest-line")?.remove()));
      },
      // rewarded ad offer after a defeat (always optional)
      secondChance(o) {
        const el = show("over offer", `
        <div class="over-title">${t("ad.second")}</div>
        <div class="over-sub">${t("ad.secondText", {
          n: o.hp
        })}</div>
        <button class="btn again watch"><span class="ad-badge">${t("ad.badge")}</span>${t("ad.watch")}</button>
        <div class="row"><button class="btn small no">${t("ad.no")}</button></div>`, "lose");
        el.querySelector(".watch").addEventListener("click", () => cb.onSecondChance());
        el.querySelector(".no").addEventListener("click", () => cb.onDecline());
      },
      message(text) {
        show("message", `<div class="mid">${text}</div>`);
      },
      toast(text, time = 2.6) {
        const el = document.createElement("div");
        el.className = "toast";
        el.textContent = text;
        app.appendChild(el);
        setTimeout(() => el.remove(), time * 1e3);
      },
      // primary button for Enter / Space on menus
      primary() {
        const el = host.querySelector(".play, .resume, .next, .retry, .go:not(:disabled), .back");
        return el;
      }
    };
    function rewards(rw) {
      if (!rw) return "";
      const lines = [];
      for (const m of rw.missionsDone) lines.push(`<li>\u2713 ${t("mission." + m.id, {
        n: m.target
      })} <b>+${m.coins}</b></li>`);
      for (const a of rw.achievements) lines.push(`<li>\u2605 ${t("over.newAch", {
        name: t("ach." + a.id)
      })} <b>+${a.coins}</b></li>`);
      if (rw.medal) lines.push(`<li>\u25C9 ${t("over.medal", {
        name: t("world." + rw.medal.split("_")[0])
      })}</li>`);
      return `<div class="rewards">
      <div class="rw-row"><span class="coin"></span><b class="rw-coins">0</b><small>${t("over.coins")}</small>
        <div class="rw-xp"><span class="rw-lvl">${rw.before.level}</span><div class="xpbar"><i style="transform:scaleX(${rw.before.into / rw.before.need})"></i></div><small>+${rw.xp} ${t("over.xp")}</small></div></div>
      ${lines.length ? `<ul class="rw-list">${lines.join("")}</ul>` : ""}
      ${rw.canDouble ? `<button class="btn small double"><span class="ad-badge">${t("ad.badge")}</span>${t("ad.double")}</button>` : ""}
      <div class="chest-line">${rw.chestPending ? `<b>${t("over.chest")}</b><button class="btn small open-chest">${t("chest.open")}</button>` : `<small>${t("over.chestIn", {
        n: rw.chestIn
      })}</small>`}</div>
    </div>`;
    }
    function wireDouble(el, rw) {
      const b = el.querySelector(".double");
      if (!b) return;
      b.addEventListener("click", async () => {
        b.disabled = true;
        const ok = await cb.onDouble();
        if (ok) {
          b.textContent = t("ad.doubled");
          const c = el.querySelector(".rw-coins");
          if (c && rw) c.textContent = String(Number(c.textContent) + rw.coins);
        } else b.disabled = false;
      });
    }
    function animateRewards(el, rw) {
      const coinsEl = el.querySelector(".rw-coins");
      const total = rw.coins + rw.levelCoins + rw.missionsDone.reduce((s, m) => s + m.coins, 0) + rw.achievements.reduce((s, a) => s + a.coins, 0);
      let shown = 0;
      const step = Math.max(1, Math.ceil(total / 30));
      const tick = setInterval(() => {
        if (!coinsEl.isConnected) {
          clearInterval(tick);
          return;
        }
        shown = Math.min(total, shown + step);
        coinsEl.textContent = shown;
        cb.onCoinTick?.();
        if (shown >= total) clearInterval(tick);
      }, 45);
      const bar = el.querySelector(".rw-xp .xpbar i"), lvl = el.querySelector(".rw-lvl");
      setTimeout(() => {
        if (!bar.isConnected) return;
        if (rw.levelUps > 0) {
          bar.style.transform = "scaleX(1)";
          setTimeout(() => {
            if (!bar.isConnected) return;
            lvl.textContent = rw.after.level;
            lvl.classList.add("up");
            bar.style.transition = "none";
            bar.style.transform = "scaleX(0)";
            void bar.offsetWidth;
            bar.style.transition = "";
            bar.style.transform = `scaleX(${rw.after.into / rw.after.need})`;
            screens.toast(t("over.levelUp", {
              n: rw.after.level
            }), 1.8);
            cb.onLevelUp?.();
          }, 700);
        } else bar.style.transform = `scaleX(${rw.after.into / rw.after.need})`;
      }, 900);
    }
    addMetaScreens(screens, show, cb);
    return screens;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/ui/hud.js
  function createHud(app, cb) {
    const root = document.createElement("div");
    root.className = "hud";
    root.hidden = true;
    root.innerHTML = `
    <button class="pause-btn" aria-label="pause"><i></i><i></i></button>
    <div class="plates left"></div>
    <div class="mid">
      <div class="stage"></div>
      <div class="wind"><span class="w-arrow"></span><b class="w-num"></b></div>
    </div>
    <div class="clock" hidden><b></b></div>
    <div class="plates right"></div>`;
    app.appendChild(root);
    const banner = document.createElement("div");
    banner.className = "banner";
    app.appendChild(banner);
    const botWeapon = document.createElement("div");
    botWeapon.className = "bot-weapon";
    botWeapon.hidden = true;
    app.appendChild(botWeapon);
    const hand = document.createElement("div");
    hand.className = "tut-hand";
    hand.hidden = true;
    hand.innerHTML = `<div class="hand-ico">${ICONS.hand}</div><span></span>`;
    app.appendChild(hand);
    const zone = document.createElement("div");
    zone.className = "aim-zone";
    zone.hidden = true;
    app.appendChild(zone);
    const $ = (s) => root.querySelector(s);
    $(".pause-btn").addEventListener("click", () => cb.onPause());
    $(".pause-btn").addEventListener("pointerdown", (e) => e.stopPropagation());
    let plates = [];
    let bannerTimer = 0;
    return {
      el: root,
      show(v) {
        root.hidden = !v;
        if (!v) {
          botWeapon.hidden = true;
          hand.hidden = true;
          zone.hidden = true;
        }
      },
      setup(duel, label) {
        const left = $(".plates.left"), right = $(".plates.right");
        left.innerHTML = "";
        right.innerHTML = "";
        plates = duel.tanks.map((tank) => {
          const el = document.createElement("div");
          el.className = `plate ${tank.team === "player" ? "hero" : tank.boss ? "boss" : "enemy e" + tank.look}`;
          el.innerHTML = `<span class="name">${tank.team === "player" ? t("hud.you") : tank.boss ? t("hud.boss") : ""}</span><div class="bar"><i></i><em></em></div><b></b>`;
          (tank.team === "player" ? left : right).appendChild(el);
          return {
            el,
            tank,
            shown: tank.hp
          };
        });
        $(".stage").textContent = label || t("hud.stage", {
          n: duel.stage
        });
        root.classList.toggle("boss", duel.info.boss);
        $(".wind").hidden = duel.info.windMax <= 0;
        $(".clock").hidden = true;
      },
      update(duel, dt) {
        for (const p of plates) {
          const k = Math.max(0, p.tank.hp) / p.tank.maxHp;
          p.shown += (p.tank.hp - p.shown) * Math.min(1, dt * 3);
          p.el.querySelector(".bar i").style.transform = `scaleX(${k})`;
          p.el.querySelector(".bar em").style.transform = `scaleX(${Math.max(0, p.shown) / p.tank.maxHp})`;
          p.el.querySelector("b").textContent = Math.max(0, Math.ceil(p.tank.hp));
          p.el.classList.toggle("low", p.tank.hp > 0 && p.tank.hp < 30);
          p.el.classList.toggle("dead", !p.tank.alive);
          p.el.classList.toggle("turn", duel.current === p.tank && duel.phase === "aim");
        }
        const w = duel.wind;
        $(".w-num").textContent = Math.abs(w);
        $(".w-arrow").style.transform = `scaleX(${w < 0 ? -1 : 1})`;
        $(".w-arrow").style.opacity = w === 0 ? 0.25 : 1;
        $(".w-arrow").style.width = `${14 + Math.abs(w) * 2.6}px`;
        const clockOn = duel.clockOn && duel.phase === "aim" && duel.current.team === "player";
        const c = $(".clock");
        c.hidden = !clockOn;
        if (clockOn) {
          const left = Math.max(0, Math.ceil(duel.clock));
          c.querySelector("b").textContent = left;
          c.classList.toggle("urgent", left <= 3);
          c.style.setProperty("--k", Math.max(0, duel.clock / 12));
        }
      },
      windChanged() {
        const el = $(".wind");
        el.classList.remove("pulse");
        void el.offsetWidth;
        el.classList.add("pulse");
      },
      banner(text, kind = "", time = 1.3) {
        clearTimeout(bannerTimer);
        banner.className = `banner show ${kind}`;
        banner.textContent = text;
        bannerTimer = setTimeout(() => {
          banner.className = "banner";
        }, time * 1e3);
      },
      clearBanner() {
        clearTimeout(bannerTimer);
        banner.className = "banner";
      },
      botWeapon(id, screenPos) {
        if (!id) {
          botWeapon.hidden = true;
          return;
        }
        botWeapon.hidden = false;
        botWeapon.innerHTML = `${WEAPON_ICONS[id]}<span>${t("weapon." + id)}</span>`;
        if (screenPos) {
          botWeapon.style.left = `${screenPos.x}px`;
          botWeapon.style.top = `${screenPos.y}px`;
        }
      },
      // tutorial hand: kind 'drag' (from → to, repeating), 'tap' (pulses on a spot)
      hand(opts) {
        if (!opts) {
          hand.hidden = true;
          return;
        }
        hand.hidden = false;
        hand.className = `tut-hand ${opts.kind}`;
        hand.querySelector("span").textContent = opts.word || "";
        hand.style.setProperty("--x0", `${opts.from.x}px`);
        hand.style.setProperty("--y0", `${opts.from.y}px`);
        hand.style.setProperty("--x1", `${(opts.to || opts.from).x}px`);
        hand.style.setProperty("--y1", `${(opts.to || opts.from).y}px`);
      },
      zone(rect) {
        if (!rect) {
          zone.hidden = true;
          return;
        }
        zone.hidden = false;
        Object.assign(zone.style, {
          left: `${rect.x}px`,
          top: `${rect.y}px`,
          width: `${rect.w}px`,
          height: `${rect.h}px`
        });
      },
      rect() {
        return root.getBoundingClientRect();
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/ui/controls.js
  function createControls(app, cb) {
    const root = document.createElement("div");
    root.className = "controls";
    root.hidden = true;
    root.innerHTML = `
    <div class="ctl-group ctl-move">
      <div class="drive">
        <button class="cbtn drive-btn" data-drive="-1" aria-label="left">${ICONS.left}</button>
        <div class="fuel"><i></i><small></small></div>
        <button class="cbtn drive-btn" data-drive="1" aria-label="right">${ICONS.right}</button>
      </div>
      <div class="weapons"></div>
    </div>
    <div class="ctl-group ctl-shoot">
      <div class="fine">
        <div class="fine-col">
          <button class="cbtn fine-btn" data-fine="angle" data-d="1" aria-label="angle up">${ICONS.plus}</button>
          <div class="fine-val"><span class="v-angle">45\xB0</span><small class="l-angle"></small></div>
          <button class="cbtn fine-btn" data-fine="angle" data-d="-1" aria-label="angle down">${ICONS.minus}</button>
        </div>
        <div class="fine-col">
          <button class="cbtn fine-btn" data-fine="power" data-d="1" aria-label="power up">${ICONS.plus}</button>
          <div class="fine-val"><span class="v-power">60</span><small class="l-power"></small></div>
          <button class="cbtn fine-btn" data-fine="power" data-d="-1" aria-label="power down">${ICONS.minus}</button>
        </div>
      </div>
      <button class="fire-btn"><span></span></button>
    </div>`;
    app.appendChild(root);
    const $ = (sel) => root.querySelector(sel);
    const weaponsEl = $(".weapons");
    const fireBtn = $(".fire-btn");
    const fuelEl = $(".fuel");
    let enabled = false;
    let slots = [];
    const held = /* @__PURE__ */ new Map();
    function press(btn, e) {
      if (!enabled) return;
      e.preventDefault();
      try {
        btn.setPointerCapture(e.pointerId);
      } catch {
      }
      btn.classList.add("down");
      cb.onAnyPress?.();
      if (btn.dataset.drive) {
        held.set(e.pointerId, btn);
        cb.onDrive(Number(btn.dataset.drive));
      } else if (btn.dataset.fine) {
        const fire = () => cb.onFine(btn.dataset.fine, Number(btn.dataset.d));
        fire();
        const state = {
          btn,
          timer: setTimeout(function rep() {
            fire();
            state.timer = setTimeout(rep, 70);
          }, 380)
        };
        held.set(e.pointerId, state);
      }
    }
    function release(e) {
      const h = held.get(e.pointerId);
      if (!h) return;
      held.delete(e.pointerId);
      const btn = h.btn || h;
      btn.classList.remove("down");
      if (h.timer) clearTimeout(h.timer);
      if (btn.dataset.drive) cb.onDrive(0);
    }
    root.querySelectorAll(".drive-btn, .fine-btn").forEach((btn) => {
      btn.addEventListener("pointerdown", (e) => press(btn, e));
      btn.addEventListener("pointerup", release);
      btn.addEventListener("pointercancel", release);
      btn.addEventListener("lostpointercapture", release);
      btn.addEventListener("contextmenu", (e) => e.preventDefault());
    });
    fireBtn.addEventListener("pointerdown", (e) => {
      if (!enabled) return;
      e.preventDefault();
      cb.onAnyPress?.();
      fireBtn.classList.add("down");
      cb.onFire();
    });
    const up = () => fireBtn.classList.remove("down");
    fireBtn.addEventListener("pointerup", up);
    fireBtn.addEventListener("pointercancel", up);
    weaponsEl.addEventListener("pointerdown", (e) => {
      const b = e.target.closest(".wslot");
      if (!b || !enabled) return;
      e.preventDefault();
      cb.onAnyPress?.();
      cb.onWeapon(b.dataset.id);
    });
    root.addEventListener("pointerdown", (e) => e.stopPropagation());
    function releaseAll() {
      for (const [, h] of held) {
        const btn = h.btn || h;
        btn.classList.remove("down");
        if (h.timer) clearTimeout(h.timer);
      }
      held.clear();
      cb.onDrive(0);
    }
    return {
      el: root,
      show(v) {
        root.hidden = !v;
        if (!v) releaseAll();
      },
      setEnabled(v) {
        enabled = v;
        root.classList.toggle("waiting", !v);
        if (!v) releaseAll();
      },
      setMode(mode, portrait) {
        root.dataset.mode = mode;
        root.classList.toggle("portrait", portrait);
      },
      setLabels() {
        $(".fire-btn span").textContent = t("hud.fire");
        $(".l-angle").textContent = t("hud.angle");
        $(".l-power").textContent = t("hud.power");
        fuelEl.querySelector("small").textContent = t("hud.fuel");
      },
      setLoadout(loadout) {
        weaponsEl.innerHTML = loadout.map((id, i) => `
        <button class="wslot" data-id="${id}" aria-label="${t("weapon." + id)}">
          ${WEAPON_ICONS[id]}<b class="ammo"></b><kbd>${i + 1}</kbd>
        </button>`).join("");
        slots = [
          ...weaponsEl.querySelectorAll(".wslot")
        ];
      },
      update(tank) {
        if (!tank) return;
        $(".v-angle").textContent = `${Math.round(tank.angle > 90 ? 180 - tank.angle : tank.angle)}\xB0`;
        $(".v-power").textContent = `${Math.round(tank.power)}`;
        const f = Math.max(0, tank.fuel) / 100;
        fuelEl.querySelector("i").style.transform = `scaleY(${f})`;
        fuelEl.classList.toggle("empty", f <= 0);
        for (const s of slots) {
          const id = s.dataset.id;
          const n = tank.ammo[id];
          s.classList.toggle("on", tank.weapon === id);
          s.classList.toggle("out", !(n > 0));
          s.querySelector(".ammo").textContent = Number.isFinite(n) ? n : "\u221E";
        }
      },
      blinkFuel(v) {
        fuelEl.classList.toggle("blink", v);
      },
      highlight(name) {
        root.querySelectorAll(".hint").forEach((e) => e.classList.remove("hint"));
        const el = name === "fire" ? fireBtn : name === "drive" ? $('.drive-btn[data-drive="1"]') : name === "weapon" ? slots[1] : null;
        if (el) el.classList.add("hint");
        return el;
      },
      rect(name) {
        const el = name === "fire" ? fireBtn : name === "drive" ? $('.drive-btn[data-drive="1"]') : name === "weapon" ? slots[1] : null;
        return el ? el.getBoundingClientRect() : null;
      },
      groups() {
        return {
          move: $(".ctl-move").getBoundingClientRect(),
          shoot: $(".ctl-shoot").getBoundingClientRect()
        };
      },
      releaseAll
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/core/difficulty.js
  var BOT_FLOOR = {
    angle: 2.1,
    power: 3.3
  };
  function botScatter(stage) {
    const k = Math.exp(-(stage - 1) / 16);
    return {
      angle: BOT_FLOOR.angle + 4.2 * k,
      power: BOT_FLOOR.power + 5.6 * k
    };
  }
  function windMax(stage) {
    if (stage < WIND_FROM_STAGE) return 0;
    return Math.min(WIND_MAX_CAP, 2 + (stage - WIND_FROM_STAGE) * 0.3);
  }
  var hasClock = (stage) => stage >= CLOCK_FROM_STAGE;
  var isBoss = (stage) => stage % 10 === 0;
  function complexity(stage) {
    const c = 1 - Math.exp(-(stage - 1) / 22);
    return c + Math.max(0, stage - 60) * 4e-3;
  }
  function enemyCount(stage) {
    if (stage <= 10 || isBoss(stage)) return 1;
    const p = Math.min(0.75, 0.22 + (stage - 11) * 0.012);
    return createRng(hashSeed("enemies", stage)).chance(p) ? 2 : 1;
  }
  function bossHp(stage) {
    return Math.min(260, 150 + (stage / 10 - 1) * 15);
  }
  function stageSeed(stage) {
    return hashSeed("boomridge-stage", stage);
  }
  function stageInfo(stage) {
    const w = worldOf(stage);
    return {
      world: w.id,
      worldIndex: w.index,
      round: w.round,
      stage,
      seed: stageSeed(stage),
      boss: isBoss(stage),
      enemies: enemyCount(stage),
      windMax: windMax(stage),
      clock: hasClock(stage),
      scatter: botScatter(stage),
      complexity: complexity(stage) + w.round * 0.15,
      tutorial: stage <= 3 ? stage : 0,
      loop: Math.floor((stage - 1) / 10)
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/core/mapgen.js
  function valueNoise(rng, spacing) {
    const knots = [];
    const n = Math.ceil(W / spacing) + 2;
    for (let i = 0; i < n; i++) knots.push(rng.range(-1, 1));
    return (x) => {
      const f = x / spacing, i = Math.floor(f), t2 = f - i;
      const s = t2 * t2 * (3 - 2 * t2);
      return knots[i] * (1 - s) + knots[i + 1] * s;
    };
  }
  function generateMap(info, attempt = 0, override = {}) {
    const rng = createRng(hashSeed(info.seed, "map", attempt));
    const c = Math.min(1.3, override.complexity ?? info.complexity);
    const tut = override.tutorial ?? info.tutorial;
    const wm = WORLD_MAP[info.world] || WORLD_MAP.glutcanyon;
    const flat = !!override.flat;
    const terrain = createTerrain();
    const enemies = info.enemies;
    const spawns = [
      {
        x: Math.round(rng.range(0.1, 0.19) * W)
      }
    ];
    if (tut === 1 || flat) spawns[0].x = Math.round(0.17 * W);
    if (enemies === 1) spawns.push({
      x: Math.round((tut === 1 || flat ? 0.72 : info.boss ? rng.range(0.76, 0.86) : rng.range(0.7, 0.88)) * W)
    });
    else spawns.push({
      x: Math.round(rng.range(0.55, 0.64) * W)
    }, {
      x: Math.round(rng.range(0.8, 0.9) * W)
    });
    const base = H * rng.range(0.56, 0.64);
    const amp = flat || tut === 1 ? 16 : 34 + 100 * Math.min(1, c);
    const n1 = valueNoise(rng, 380), n2 = valueNoise(rng, 150), n3 = valueNoise(rng, 55);
    const h = new Float32Array(GW);
    for (let gx = 0; gx < GW; gx++) {
      const x = gx * CELL + CELL / 2;
      h[gx] = base + amp * (n1(x) * 0.65 + n2(x) * 0.28) + Math.min(amp, 30) * n3(x) * 0.25;
    }
    const lo = spawns[0].x, hi = spawns[spawns.length - 1].x;
    if (!flat && tut !== 1) {
      const dip = rng.range(10, 30 + 70 * Math.min(1, c));
      for (let gx = 0; gx < GW; gx++) {
        const x = gx * CELL;
        if (x > lo && x < hi) h[gx] += dip * Math.sin(Math.PI * (x - lo) / (hi - lo));
      }
    }
    for (const s of spawns) {
      const g = Math.floor(s.x / CELL), half = 9, blend = 6;
      let avg = 0;
      for (let i = -half; i <= half; i++) avg += h[Math.max(0, Math.min(GW - 1, g + i))];
      avg /= half * 2 + 1;
      for (let i = -half - blend; i <= half + blend; i++) {
        const gi = g + i;
        if (gi < 0 || gi >= GW) continue;
        const w = Math.abs(i) <= half ? 1 : 1 - (Math.abs(i) - half) / (blend + 1);
        h[gi] = h[gi] * (1 - w) + avg * w;
      }
    }
    for (let gx = 0; gx < GW; gx++) h[gx] = Math.max(H * 0.3, Math.min(H - 60, h[gx]));
    const nearSpawn = (x, d) => spawns.some((s) => Math.abs(s.x - x) < d);
    const voidCol = new Uint8Array(GW);
    const canyons = [];
    const canyonCount = flat || tut ? 0 : Math.min(3, Math.round(rng.range(0.2, 0.9 + 1.7 * Math.min(1, c)) * wm.canyons));
    for (let k = 0; k < canyonCount; k++) {
      for (let tries = 0; tries < 12; tries++) {
        const width = rng.range(36, 56 + 60 * Math.min(1, c));
        const x = rng.range(lo + 80, hi - 80);
        if (nearSpawn(x, width / 2 + 75)) continue;
        if (canyons.some((cn) => Math.abs(cn.x - x) < (cn.w + width) / 2 + 70)) continue;
        canyons.push({
          x,
          w: width
        });
        for (let gx = Math.floor((x - width / 2) / CELL); gx <= Math.floor((x + width / 2) / CELL); gx++) if (gx >= 0 && gx < GW) voidCol[gx] = 1;
        break;
      }
    }
    for (let gx = 0; gx < GW; gx++) {
      if (voidCol[gx]) continue;
      for (let gy = Math.floor(h[gx] / CELL); gy < GH; gy++) terrain.set(gx, gy, ROCK);
    }
    const fillRect = (x0, y0, x1, y1, mat = ROCK) => {
      for (let gy = Math.max(0, Math.floor(y0 / CELL)); gy <= Math.min(GH - 1, Math.floor(y1 / CELL)); gy++) {
        for (let gx = Math.max(0, Math.floor(x0 / CELL)); gx <= Math.min(GW - 1, Math.floor(x1 / CELL)); gx++) terrain.set(gx, gy, mat);
      }
    };
    const surfaceAt = (x) => h[Math.max(0, Math.min(GW - 1, Math.floor(x / CELL)))];
    const towers = [];
    let towerCount = 0;
    if (tut === 2) towerCount = 1;
    else if (!flat && tut !== 1) towerCount = Math.min(6, Math.round(rng.range(0.4 + 1.2 * c, 1.2 + 3.2 * c)));
    for (let k = 0; k < towerCount; k++) {
      for (let tries = 0; tries < 14; tries++) {
        const w = rng.range(26, 48);
        let x;
        const coverChance = 0.25 + 0.5 * Math.min(1, c);
        if (tut === 2) x = (lo + hi) / 2;
        else if (k === 0 && rng.chance(coverChance)) {
          const e = spawns[1 + Math.floor(rng.next() * (spawns.length - 1))];
          x = e.x + (e.x > lo ? -1 : 1) * rng.range(60, 95);
        } else x = rng.range(lo + 60, hi - 40);
        if (nearSpawn(x, w / 2 + 66)) continue;
        if (towers.some((tw) => Math.abs(tw.x - x) < (tw.w + w) / 2 + 40)) continue;
        let blocked = false;
        for (let gx = Math.floor((x - w / 2 - 8) / CELL); gx <= Math.floor((x + w / 2 + 8) / CELL); gx++) if (voidCol[gx]) blocked = true;
        if (blocked) continue;
        const ground = Math.min(surfaceAt(x - w / 2), surfaceAt(x), surfaceAt(x + w / 2));
        const height = tut === 2 ? 115 : rng.range(70, 110 + 230 * Math.min(1, c));
        const top = Math.max(H * 0.12, ground - height);
        const cap = rng.range(4, 8 + 14 * Math.min(1, c));
        const base2 = Math.max(surfaceAt(x - w / 2), surfaceAt(x + w / 2)) + 8;
        const capH = rng.range(10, 18);
        const kind = tut ? "rock" : wm.tower;
        if (kind === "spire") {
          for (let y = top; y <= base2; y += CELL) {
            const k2 = Math.pow((y - top) / Math.max(1, base2 - top), 0.8);
            const half = Math.max(4, (w / 2 + cap * 0.6) * k2);
            fillRect(x - half, y, x + half, y + CELL, ICE);
          }
        } else if (kind === "shroom") {
          fillRect(x - w * 0.24, top + capH, x + w * 0.24, base2, SHROOM);
          const rx = w * 0.85 + cap, ry = capH + 8;
          for (let y = top; y <= top + ry; y += CELL) {
            const dy = (y - (top + ry)) / ry;
            const half = rx * Math.sqrt(Math.max(0, 1 - dy * dy));
            fillRect(x - half, y, x + half, y + CELL, SHROOM);
          }
        } else if (kind === "building") {
          fillRect(x - w * 0.7, top, x + w * 0.7, base2, BUILD);
        } else {
          fillRect(x - w / 2, top, x + w / 2, base2);
          fillRect(x - w / 2 - cap, top, x + w / 2 + cap, top + capH);
        }
        terrain.fill(x - w / 2, ground + 6, w * 0.45, ROCK);
        terrain.fill(x + w / 2, ground + 6, w * 0.45, ROCK);
        towers.push({
          x,
          w,
          top,
          kind
        });
        break;
      }
    }
    for (const cn of canyons) {
      for (const side of [
        -1,
        1
      ]) {
        const x = cn.x + side * (cn.w / 2 + 6);
        terrain.fill(x, surfaceAt(x) + 2, 10, ROCK);
      }
    }
    const boulders = flat ? 0 : rng.int(2, 5);
    for (let k = 0; k < boulders; k++) {
      const x = rng.range(40, W - 40);
      if (nearSpawn(x, 55)) continue;
      const top = terrain.top(x);
      if (top === null) continue;
      const r = rng.range(9, 17);
      terrain.fill(x, top + r * 0.3, r, ROCK);
    }
    terrain.collapse();
    const trees = [];
    const treeCount = flat ? 3 : Math.round(rng.int(4, 9) * wm.trees);
    for (let k = 0; k < treeCount * 3 && trees.length < treeCount; k++) {
      const x = rng.range(30, W - 30);
      if (nearSpawn(x, 36)) continue;
      if (trees.some((t2) => Math.abs(t2.x - x) < 26)) continue;
      const top = terrain.top(x);
      if (top === null) continue;
      if (terrain.top(x - 6) === null || terrain.top(x + 6) === null) continue;
      if (Math.abs(terrain.top(x - 6) - top) > 10 || Math.abs(terrain.top(x + 6) - top) > 10) continue;
      trees.push({
        x,
        y: top,
        h: rng.range(26, 46),
        lean: rng.range(-0.08, 0.08),
        kind: rng.int(0, 2),
        state: "up",
        fall: 0,
        dir: 1
      });
    }
    const tanks = spawns.map((s) => ({
      x: s.x,
      y: terrain.top(s.x) ?? H - 40
    }));
    return {
      terrain,
      trees,
      spawns: tanks,
      canyons,
      towers,
      attempt
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/core/ballistics.js
  var rad = (deg) => deg * Math.PI / 180;
  function tankScale(tank) {
    return tank.scale || 1;
  }
  function hitsTank(tank, px, py) {
    const s = tankScale(tank);
    const lx = (px - tank.x) / s, ly = (py - tank.y) / s;
    if (ly > 3 || ly < -34) return false;
    if (ly >= -11) return Math.abs(lx) <= 22;
    const k = (ly + 11) / 23;
    return Math.abs(lx) <= 21.5 * Math.sqrt(Math.max(0, 1 - k * k));
  }
  function tankCenter(tank) {
    return {
      x: tank.x,
      y: tank.y - TANK.centerUp * tankScale(tank)
    };
  }
  function tankRadius(tank) {
    return TANK.radius * tankScale(tank);
  }
  function muzzle(tank, angle) {
    const s = tankScale(tank);
    const px = tank.x, py = tank.y - TANK.pivotUp * s;
    const a = rad(angle);
    return {
      px,
      py,
      x: px + Math.cos(a) * TANK.barrel * s,
      y: py - Math.sin(a) * TANK.barrel * s
    };
  }
  function launchVelocity(angle, power) {
    const a = rad(angle), v = Math.max(0, Math.min(100, power)) / 100 * MAX_SPEED;
    return {
      vx: Math.cos(a) * v,
      vy: -Math.sin(a) * v
    };
  }
  function stepShell(p, dt, terrain, tanks, wind) {
    p.vx += wind * WIND_ACC * dt;
    p.vy += GRAVITY * dt;
    p.age += dt;
    const dx = p.vx * dt, dy = p.vy * dt;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 2));
    for (let i = 0; i < n; i++) {
      const px = p.x, py = p.y;
      p.x += dx / n;
      p.y += dy / n;
      if (p.x < -40 || p.x > W + 40 || p.y > H + 10) return {
        type: "out",
        x: p.x,
        y: p.y
      };
      for (const t2 of tanks) {
        if (!t2.alive) continue;
        if (t2 === p.owner && p.age < SELF_SAFE_TIME) continue;
        if (hitsTank(t2, p.x, p.y)) return {
          type: "tank",
          x: p.x,
          y: p.y,
          tank: t2
        };
      }
      if (terrain.solid(p.x, p.y)) return {
        type: "ground",
        x: p.x,
        y: p.y,
        px,
        py
      };
    }
    return null;
  }
  function groundNormal(terrain, x, y) {
    let nx = 0, ny = 0;
    for (let oy = -10; oy <= 10; oy += 4) {
      for (let ox = -10; ox <= 10; ox += 4) {
        if (ox * ox + oy * oy > 110) continue;
        if (terrain.solid(x + ox, y + oy)) {
          nx -= ox;
          ny -= oy;
        }
      }
    }
    const l = Math.hypot(nx, ny);
    return l > 0 ? {
      x: nx / l,
      y: ny / l
    } : {
      x: 0,
      y: -1
    };
  }
  function simulateShot(terrain, tanks, shooter, angle, power, wind, opts = {}) {
    const m = muzzle(shooter, angle);
    const v = launchVelocity(angle, power);
    const p = {
      x: m.x,
      y: m.y,
      vx: v.vx,
      vy: v.vy,
      age: 0,
      owner: shooter
    };
    const path = opts.record ? [
      m.x,
      m.y
    ] : null;
    const dt = opts.dt || DT;
    const maxTime = opts.maxTime ?? 9;
    if (terrain.solid(m.x, m.y)) return {
      type: "ground",
      x: m.x,
      y: m.y,
      t: 0,
      path,
      blocked: true
    };
    let step = 0;
    for (let t2 = 0; t2 < maxTime; t2 += dt) {
      const hit = stepShell(p, dt, terrain, tanks, wind);
      step++;
      if (path && step % (opts.record | 0 || 2) === 0) path.push(p.x, p.y);
      if (hit) {
        if (path) path.push(hit.x, hit.y);
        return {
          ...hit,
          t: p.age,
          path,
          apexY: p.apexY ?? p.y
        };
      }
      if (opts.stopAt && opts.stopAt(p)) return {
        type: "stop",
        x: p.x,
        y: p.y,
        t: p.age,
        path
      };
    }
    return {
      type: "timeout",
      x: p.x,
      y: p.y,
      t: p.age,
      path
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/core/bot.js
  var FIRST_SHOTS = [
    1.7,
    1.25,
    1
  ];
  var PAIR_SCATTER = 1.3;
  function shotError(res, target, shooter) {
    if (res.blocked) return 999;
    if (res.type === "tank") {
      if (res.tank === target) return 0;
      if (res.tank === shooter || res.tank.team === shooter.team) return 900;
    }
    const c = tankCenter(target);
    if (res.type === "out" || res.type === "timeout") return 400 + Math.abs(res.x - c.x);
    return Math.hypot(res.x - c.x, res.y - c.y);
  }
  function solveShot(terrain, tanks, shooter, target, wind, opts = {}) {
    const dir = target.x >= shooter.x ? 1 : -1;
    const step = opts.angleStep || 4;
    let best = {
      angle: dir > 0 ? 45 : 135,
      power: 60,
      err: Infinity,
      t: 0
    };
    const tryShot = (angle, power, dt) => {
      const res = simulateShot(terrain, tanks, shooter, angle, power, wind, {
        dt,
        maxTime: 7
      });
      return {
        angle,
        power,
        err: shotError(res, target, shooter),
        t: res.t
      };
    };
    for (let elev = opts.minElev || 10; elev <= 82; elev += step) {
      const angle = dir > 0 ? elev : 180 - elev;
      let local = null;
      for (let p = 20; p <= 100; p += 5) {
        const r = tryShot(angle, p, 1 / 60);
        if (!local || r.err < local.err) local = r;
      }
      const p0 = local.power;
      for (let p = Math.max(5, p0 - 5); p <= Math.min(100, p0 + 5); p += 1) {
        const r = tryShot(angle, p, void 0);
        if (r.err < local.err || r.err === local.err && r.t < local.t) local = r;
      }
      if (local.err < best.err - 0.5 || Math.abs(local.err - best.err) <= 0.5 && local.t < best.t) best = local;
      if (opts.quick && best.err === 0) break;
    }
    if (best.err > 0 && best.err < 80) {
      const p0 = best.power;
      for (let p = p0 - 1; p <= p0 + 1; p += 0.25) {
        if (p < 0 || p > 100) continue;
        const r = tryShot(best.angle, p, void 0);
        if (r.err < best.err) best = r;
      }
    }
    return best;
  }
  function nearAbyss(terrain, x) {
    for (let dx = -70; dx <= 70; dx += 8) if (x + dx > 0 && x + dx < W && terrain.top(x + dx) === null) return true;
    return false;
  }
  function chooseWeapon(duel, bot, target, rng) {
    const has = (id) => (bot.ammo[id] ?? 0) > 0;
    if (bot.boss && has("ember") && bot.shots % 2 === 1) return "ember";
    if (has("driller") && nearAbyss(duel.terrain, target.x) && rng.chance(0.7)) return "driller";
    if (has("bigboom") && (target.hp <= WEAPONS.bigboom.damage || rng.chance(0.3))) return "bigboom";
    if (has("fan") && rng.chance(0.3)) return "fan";
    if (has("bouncer") && rng.chance(0.25)) return "bouncer";
    return "shell";
  }
  function driveSpots(terrain, bot) {
    const reach = TANK.fuel / TANK.fuelPerUnit - 10;
    const out = [];
    for (const dx of [
      -80,
      -45,
      45,
      80
    ]) {
      if (Math.abs(dx) > reach) continue;
      const x = bot.x + dx;
      if (x < 30 || x > W - 30) continue;
      let ok = true, y = bot.y;
      for (let s = 1; s <= Math.abs(dx) / 5; s++) {
        const xx = bot.x + Math.sign(dx) * s * 5;
        const top = terrain.surfaceBelow(xx, y - TANK.climb - 1, TANK.maxDrop + TANK.climb);
        if (top === null || top < y - TANK.climb - 0.5) {
          ok = false;
          break;
        }
        y = top;
      }
      if (ok && !nearAbyss(terrain, x)) out.push({
        x,
        y
      });
    }
    return out;
  }
  function planTurn(duel, bot, rng) {
    const target = duel.tanks.find((t2) => t2.team === "player" && t2.alive);
    if (!target) return null;
    const terrain = duel.terrain, tanks = duel.tanks, wind = duel.wind;
    const weapon = chooseWeapon(duel, bot, target, rng);
    let best = solveShot(terrain, tanks, bot, target, wind);
    let driveTo = null;
    const blocked = best.err > 30;
    if (blocked || rng.chance(0.22)) {
      for (const spot of driveSpots(terrain, bot)) {
        const ghost = {
          ...bot,
          x: spot.x,
          y: spot.y
        };
        const others = tanks.map((t2) => t2 === bot ? ghost : t2);
        const r = solveShot(terrain, others, ghost, target, wind, {
          angleStep: 6,
          quick: true
        });
        const better = blocked ? r.err < best.err - 5 : r.err <= Math.max(best.err, 4);
        if (better) {
          best = r;
          driveTo = spot.x;
          if (!blocked) break;
        }
      }
    }
    const s = duel.info.scatter;
    const pair = duel.tanks.length > 2 ? PAIR_SCATTER : 1;
    const m = FIRST_SHOTS[Math.min(bot.shots, FIRST_SHOTS.length - 1)] * pair;
    let angle = best.angle + rng.gauss() * s.angle * m;
    let power = best.power + rng.gauss() * s.power * m;
    if (duel.info.tutorial === 1 && bot.shots === 0) power = best.power - 16;
    angle = Math.max(0, Math.min(180, angle));
    power = Math.max(5, Math.min(100, power));
    return {
      weapon,
      angle,
      power,
      driveTo,
      ideal: best
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/core/validate.js
  var HIT_OK = 24;
  function checkMap(map) {
    const { terrain, spawns } = map;
    for (const s of spawns) {
      const half = TANK.width / 2 * TANK.size;
      const l = terrain.top(s.x - half + 2), r = terrain.top(s.x + half - 2);
      if (l === null || r === null) return {
        ok: false,
        reason: "no ground"
      };
      if (Math.abs(l - s.y) > 8 || Math.abs(r - s.y) > 8) return {
        ok: false,
        reason: "uneven"
      };
      for (let dx = -56; dx <= 56; dx += 8) {
        const x = s.x + dx;
        if (x > 0 && x < W && terrain.top(x) === null) return {
          ok: false,
          reason: "abyss next to tank"
        };
      }
      for (let dy = 8; dy <= 56; dy += 4) if (terrain.solid(s.x, s.y - dy)) return {
        ok: false,
        reason: "buried"
      };
    }
    const tanks = spawns.map((s, i) => ({
      x: s.x,
      y: s.y,
      team: i === 0 ? "player" : "bot",
      alive: true,
      scale: s.scale || TANK.size,
      id: i
    }));
    const player = tanks[0];
    for (const e of tanks.slice(1)) {
      const a = solveShot(terrain, tanks, player, e, 0, {
        quick: true
      });
      if (a.err > HIT_OK) return {
        ok: false,
        reason: "player cannot reach enemy",
        err: a.err
      };
      const b = solveShot(terrain, tanks, e, player, 0, {
        quick: true
      });
      if (b.err > HIT_OK) return {
        ok: false,
        reason: "enemy cannot reach player",
        err: b.err
      };
    }
    return {
      ok: true
    };
  }
  function buildStageMap(info, maxAttempts = 30) {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const map2 = generateMap(info, attempt);
      if (info.boss) map2.spawns[1].scale = TANK.size * 1.4;
      const res = checkMap(map2);
      if (res.ok) return map2;
    }
    const map = generateMap(info, 999, {
      flat: true,
      complexity: 0
    });
    if (info.boss) map.spawns[1].scale = TANK.size * 1.4;
    map.fallback = true;
    return map;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/core/duel.js
  var SETTLE_REST = 0.35;
  var SETTLE_MAX = 6;
  var FLIGHT_MAX = 14;
  var PAIR_HP = 70;
  function makeTank(id, team, spawn, extra = {}) {
    return {
      id,
      team,
      x: spawn.x,
      y: spawn.y,
      hp: TANK.hp,
      maxHp: TANK.hp,
      alive: true,
      gone: false,
      angle: team === "player" ? 50 : 130,
      power: 62,
      fuel: TANK.fuel,
      vy: 0,
      falling: false,
      fallStart: 0,
      sliding: 0,
      resting: 0,
      loadout: [
        "shell"
      ],
      ammo: {
        shell: Infinity
      },
      weapon: "shell",
      shots: 0,
      hits: 0,
      scale: TANK.size,
      boss: false,
      cause: null,
      ...extra
    };
  }
  function createDuel(stage, options = {}) {
    const info = options.info || stageInfo(stage);
    const map = options.map || buildStageMap(info);
    const terrain = map.terrain.clone();
    const trees = map.trees.map((t2) => ({
      ...t2
    }));
    const rngWind = createRng(hashSeed(info.seed, "wind"));
    const rngBot = createRng(hashSeed(info.seed, "bot", options.attempt || 0));
    const loadout = options.loadout || makeLoadout(stage);
    const tanks = [
      makeTank(0, "player", map.spawns[0], {
        loadout,
        ammo: freshAmmo(loadout),
        upgrades: options.upgrades || {}
      })
    ];
    if (options.playerHp) tanks[0].hp = Math.max(1, Math.min(TANK.hp, options.playerHp));
    const botWeapons = unlockedWeapons(info.botStage ?? stage);
    const pairHp = map.spawns.length > 2 ? PAIR_HP : TANK.hp;
    for (let i = 1; i < map.spawns.length; i++) {
      const boss = info.boss;
      const lo = boss ? [
        ...botWeapons.filter((id) => id !== "wall"),
        "ember"
      ] : botWeapons.filter((id) => id !== "wall");
      tanks.push(makeTank(i, "bot", map.spawns[i], {
        loadout: lo,
        ammo: freshAmmo(lo),
        hp: boss ? bossHp(stage) : pairHp,
        maxHp: boss ? bossHp(stage) : pairHp,
        scale: TANK.size * (boss ? 1.4 : 1),
        boss,
        look: i - 1
      }));
    }
    const duel = {
      stage,
      info,
      map,
      terrain,
      trees,
      tanks,
      wind: info.windMax > 0 ? Math.round(rngWind.range(-info.windMax, info.windMax)) : 0,
      turn: 0,
      turnCount: 0,
      phase: "aim",
      phaseTime: 0,
      clock: TURN_CLOCK,
      clockOn: info.clock && !options.noClock,
      projectiles: [],
      events: [],
      lastTrail: {},
      time: 0,
      treesFelled: 0,
      result: null,
      rngBot,
      // what the player did in this duel (missions, achievements)
      stats: {
        directHits: 0,
        hitsByWeapon: {},
        abyssKills: 0,
        weaponsUsed: {},
        rock: 0
      },
      get current() {
        return tanks[duel.turn];
      },
      get player() {
        return tanks[0];
      }
    };
    const emit = (type, data = {}) => duel.events.push({
      type,
      ...data
    });
    const footY = (t2, fx) => terrain.surfaceBelow(fx, t2.y - TANK.climb * t2.scale, TANK.climb * t2.scale + 2);
    duel.drive = (dir, dt = DT) => {
      const t2 = duel.current;
      if (duel.phase !== "aim" || !t2.alive || t2.falling || t2.fuel <= 0 || !dir) return false;
      const dx = Math.sign(dir) * TANK.driveSpeed * dt;
      const nx = t2.x + dx;
      if (nx < 20 || nx > W - 20) return false;
      const lead2 = nx + Math.sign(dir) * (TANK.width / 2 - 4) * t2.scale;
      const top = terrain.surfaceBelow(lead2, t2.y - TANK.climb * t2.scale, TANK.climb * t2.scale + TANK.maxDrop);
      if (top === null) {
        emit("edge", {
          tank: t2
        });
        return false;
      }
      if (terrain.solid(lead2, t2.y - TANK.climb * t2.scale - 1)) {
        emit("blocked", {
          tank: t2
        });
        return false;
      }
      t2.x = nx;
      t2.fuel = Math.max(0, t2.fuel - Math.abs(dx) * TANK.fuelPerUnit);
      t2.driving = 0.1;
      return true;
    };
    duel.setAim = (angle, power, t2 = duel.current) => {
      t2.angle = Math.max(0, Math.min(180, angle));
      t2.power = Math.max(0, Math.min(100, power));
    };
    duel.selectWeapon = (id, t2 = duel.current) => {
      if (!t2.loadout.includes(id) || !(t2.ammo[id] > 0)) return false;
      if (t2.weapon !== id) {
        t2.weapon = id;
        emit("weapon", {
          tank: t2,
          weapon: id
        });
      }
      return true;
    };
    duel.fire = () => {
      const t2 = duel.current;
      if (duel.phase !== "aim" || !t2.alive) return false;
      let id = t2.weapon;
      if (!(t2.ammo[id] > 0)) id = "shell";
      const w = t2.upgrades ? upgradedWeapon(id, t2.upgrades[id] || 0) : WEAPONS[id];
      if (Number.isFinite(t2.ammo[id])) t2.ammo[id]--;
      if (t2.team === "player") duel.stats.weaponsUsed[id] = (duel.stats.weaponsUsed[id] || 0) + 1;
      t2.shots++;
      const m = muzzle(t2, t2.angle);
      const angles = w.kind === "fan" ? [
        t2.angle - w.spread,
        t2.angle,
        t2.angle + w.spread
      ] : [
        t2.angle
      ];
      duel.phase = "flight";
      duel.phaseTime = 0;
      emit("fire", {
        tank: t2,
        weapon: id,
        angle: t2.angle,
        power: t2.power,
        x: m.x,
        y: m.y
      });
      if (terrain.solid(m.x, m.y)) {
        explode(m.x, m.y, w, null, t2);
      } else {
        angles.forEach((a, i) => {
          const v = launchVelocity(a, t2.power);
          duel.projectiles.push({
            weapon: w,
            kind: w.kind,
            owner: t2,
            x: m.x,
            y: m.y,
            vx: v.vx,
            vy: v.vy,
            age: 0,
            bounces: 0,
            mode: "fly",
            dig: 0,
            main: i === angles.length >> 1,
            trail: i === angles.length >> 1 ? [
              m.x,
              m.y
            ] : null,
            id: ++duel._pid
          });
        });
      }
      if (!(t2.ammo[t2.weapon] > 0)) t2.weapon = "shell";
      return true;
    };
    duel._pid = 0;
    function explode(x, y, w, direct, owner, extra = {}) {
      const r = w.radius;
      const removed = w.kind === "wall" ? 0 : terrain.carve(x, y, w.kind === "ice" ? r * 0.3 : r);
      if (owner && owner.team === "player") duel.stats.rock += removed;
      if (w.kind === "ice") freeze(x, y, r);
      let total = 0;
      for (const t2 of tanks) {
        if (!t2.alive) continue;
        const c = tankCenter(t2);
        let dmg = damageAt(w, Math.hypot(c.x - x, c.y - y), tankRadius(t2));
        const isDirect = direct === t2;
        if (isDirect) dmg = Math.round(w.damage * 1.2);
        if (dmg <= 0) continue;
        t2.hp = Math.max(0, t2.hp - dmg);
        total += dmg;
        if (owner && owner.team !== t2.team) {
          owner.hits++;
          if (owner.team === "player") {
            duel.stats.hitsByWeapon[w.id] = (duel.stats.hitsByWeapon[w.id] || 0) + 1;
            if (isDirect) duel.stats.directHits++;
          }
        }
        emit("damage", {
          tank: t2,
          amount: dmg,
          direct: isDirect,
          by: owner,
          x: c.x,
          y: c.y - tankRadius(t2)
        });
        if (t2.hp <= 0) kill(t2, "hp");
      }
      if (w.kind === "wall") {
        const keep = (px, py) => tanks.some((t2) => t2.alive && Math.abs(px - t2.x) < (TANK.width / 2 + 6) * t2.scale && py > t2.y - 40 * t2.scale && py < t2.y + 6);
        terrain.fill(x, y + 6, r, 2, keep);
      }
      for (const tr of trees) {
        if (tr.state !== "up") continue;
        if (Math.hypot(tr.x - x, tr.y - tr.h / 2 - y) < r + 14) fellTree(tr, tr.x >= x ? 1 : -1);
      }
      const debris = terrain.collapse();
      emit("explode", {
        x,
        y,
        r,
        weapon: w.id,
        kind: w.kind,
        direct: !!direct,
        removed,
        damage: total,
        owner,
        ...extra
      });
      if (debris.length) emit("collapse", {
        cells: debris
      });
    }
    function freeze(x, y, r) {
      const g0 = Math.max(0, Math.floor((x - r) / 4)), g1 = Math.min(terrain.gw - 1, Math.floor((x + r) / 4));
      for (let gx = g0; gx <= g1; gx++) {
        for (let gy = Math.max(0, Math.floor((y - r) / 4)); gy < Math.min(terrain.gh, Math.floor((y + r) / 4)); gy++) {
          const px = gx * 4 + 2, py = gy * 4 + 2;
          if ((px - x) ** 2 + (py - y) ** 2 > r * r) continue;
          const c = terrain.cell(gx, gy);
          if (!c || c === ICE) continue;
          if (!terrain.cell(gx, gy - 1) || !terrain.cell(gx, gy - 2) || !terrain.cell(gx, gy - 3)) terrain.set(gx, gy, ICE);
        }
      }
      terrain.version++;
      emit("freeze", {
        x,
        y,
        r
      });
    }
    function fellTree(tr, dir) {
      tr.state = "falling";
      tr.dir = dir;
      tr.fall = 0;
      duel.treesFelled++;
      emit("tree", {
        tree: tr
      });
    }
    function kill(t2, cause) {
      if (!t2.alive) return;
      t2.alive = false;
      t2.cause = cause;
      emit("destroyed", {
        tank: t2,
        cause
      });
    }
    function stepProjectile(p, dt) {
      if (p.mode === "dig") {
        const d = 240 * dt;
        p.x += p.dx * d;
        p.y += p.dy * d;
        p.dig -= d;
        p.age += dt;
        terrain.carve(p.x, p.y, 7);
        for (const t2 of tanks) {
          if (!t2.alive || t2 === p.owner) continue;
          if (hitsTank(t2, p.x, p.y)) return explode(p.x, p.y, p.weapon, t2, p.owner), true;
        }
        if (p.dig <= 0 || p.y > H - 2 || p.x < 2 || p.x > W - 2) return explode(p.x, p.y, p.weapon, null, p.owner), true;
        return false;
      }
      const prevVy = p.vy;
      const hit = stepShell(p, dt, terrain, tanks, duel.wind);
      if (p.trail && Math.floor(p.age / dt) % 3 === 0) p.trail.push(p.x, p.y);
      if (!hit && (p.kind === "ember" || p.kind === "sparks") && prevVy < 0 && p.vy >= 0) {
        const offs = p.kind === "sparks" ? [
          -150,
          -100,
          -50,
          0,
          50,
          100,
          150
        ] : [
          -110,
          -55,
          0,
          55,
          110
        ];
        for (const off of offs) {
          duel.projectiles.push({
            ...p,
            kind: "bomblet",
            vx: p.vx + off,
            vy: 0,
            trail: null,
            main: off === 0,
            id: ++duel._pid
          });
        }
        emit("split", {
          x: p.x,
          y: p.y
        });
        return true;
      }
      if (!hit) return false;
      if (p.trail) p.trail.push(hit.x, hit.y);
      if (hit.type === "out") {
        emit("miss", {
          x: hit.x,
          y: hit.y,
          owner: p.owner
        });
        return true;
      }
      const direct = hit.type === "tank" ? hit.tank : null;
      if (p.kind === "bouncer" && !direct && p.bounces < p.weapon.bounces - 1) {
        const n = groundNormal(terrain, hit.x, hit.y);
        const dot = p.vx * n.x + p.vy * n.y;
        p.vx = (p.vx - 2 * dot * n.x) * 0.62;
        p.vy = (p.vy - 2 * dot * n.y) * 0.62;
        if (p.vy > -120) p.vy = Math.min(p.vy, -160);
        p.x = hit.px ?? hit.x;
        p.y = (hit.py ?? hit.y) - 1;
        for (let k = 0; k < 6 && terrain.solid(p.x, p.y); k++) {
          p.x += n.x * 2;
          p.y += n.y * 2;
        }
        p.bounces++;
        emit("bounce", {
          x: hit.x,
          y: hit.y,
          n: p.bounces
        });
        return false;
      }
      if (p.kind === "driller" && !direct) {
        const l = Math.hypot(p.vx, p.vy) || 1;
        p.mode = "dig";
        p.dx = p.vx / l;
        p.dy = Math.max(0.35, p.vy / l);
        const l2 = Math.hypot(p.dx, p.dy);
        p.dx /= l2;
        p.dy /= l2;
        p.dig = p.weapon.dig;
        emit("dig", {
          x: hit.x,
          y: hit.y
        });
        return false;
      }
      explode(hit.x, hit.y, p.weapon, direct, p.owner, {
        main: p.main
      });
      return true;
    }
    function stepTank(t2, dt) {
      if (!t2.alive && t2.gone) return;
      if (t2.driving > 0) t2.driving -= dt;
      const half = (TANK.width / 2 - 3) * t2.scale;
      const hs = [
        footY(t2, t2.x - half),
        footY(t2, t2.x),
        footY(t2, t2.x + half)
      ];
      const any = hs.some((v) => v !== null);
      if (any && t2.vy >= 0) {
        if (t2.falling) {
          const dist = t2.y - t2.fallStart;
          t2.falling = false;
          if (t2.alive && dist > TANK.fallDamageFrom) {
            const dmg = Math.min(25, Math.round((dist - TANK.fallDamageFrom) * 0.12));
            if (dmg > 0) {
              t2.hp = Math.max(0, t2.hp - dmg);
              emit("damage", {
                tank: t2,
                amount: dmg,
                direct: false,
                fall: true,
                x: t2.x,
                y: t2.y - 40
              });
              if (t2.hp <= 0) kill(t2, "fall");
            }
          }
          emit("land", {
            tank: t2,
            dist
          });
        }
        t2.vy = 0;
        t2.y = Math.min(...hs.filter((v) => v !== null));
        const [L, C, R] = hs.map((v) => v !== null);
        let slide = 0;
        if (!C && L !== R) slide = L ? 1 : -1;
        else if (L && R) {
          const onIce = terrain.cell(Math.floor(t2.x / 4), Math.floor((t2.y + 2) / 4)) === ICE;
          if (Math.abs(hs[0] - hs[2]) > (onIce ? 3 : 15) * t2.scale) slide = hs[0] > hs[2] ? -1 : 1;
        }
        if (slide) {
          if (!t2.sliding) emit("slide", {
            tank: t2,
            dir: slide
          });
          t2.sliding = slide;
          const nx = t2.x + slide * TANK.slideSpeed * dt;
          if (nx > 16 && nx < W - 16) t2.x = nx;
          else t2.sliding = 0;
          t2.resting = 0;
        } else {
          t2.sliding = 0;
          t2.resting += dt;
        }
        return;
      }
      if (!t2.falling) {
        t2.falling = true;
        t2.fallStart = t2.y;
        t2.sliding = 0;
        const doomed = terrain.top(t2.x) === null;
        emit("fall", {
          tank: t2,
          doomed
        });
      }
      t2.resting = 0;
      t2.vy = Math.min(700, t2.vy + GRAVITY * 1.2 * dt);
      const ny = t2.y + t2.vy * dt;
      const land = terrain.surfaceBelow(t2.x, t2.y, ny - t2.y + 1);
      if (land !== null && land <= ny) {
        t2.y = land;
        t2.vy = 1e-4;
      } else t2.y = ny;
      if (t2.y > H + 30) {
        t2.gone = true;
        t2.falling = false;
        if (t2.alive) {
          t2.hp = 0;
          kill(t2, "abyss");
          if (t2.team === "bot") duel.stats.abyssKills++;
        }
        emit("abyss", {
          tank: t2
        });
      }
    }
    function stepTrees(dt) {
      for (const tr of trees) {
        if (tr.state === "up") {
          if (!terrain.solid(tr.x, tr.y + 2) && !terrain.solid(tr.x, tr.y + 6)) fellTree(tr, 1);
        } else if (tr.state === "falling") {
          tr.fall = Math.min(1, tr.fall + dt * 1.4);
          if (tr.fall >= 1) {
            tr.state = "down";
            emit("treeDown", {
              tree: tr
            });
          }
        }
      }
    }
    const allRest = () => tanks.every((t2) => t2.gone || !t2.falling && !t2.sliding && t2.resting >= SETTLE_REST);
    function finishIfOver() {
      const playerAlive = tanks[0].alive;
      const botsAlive = tanks.some((t2) => t2.team === "bot" && t2.alive);
      if (playerAlive && botsAlive) return false;
      duel.phase = "over";
      const p = tanks[0];
      duel.result = {
        winner: playerAlive ? "player" : "bot",
        stage,
        mode: info.mode || "ladder",
        time: duel.time,
        turns: duel.turnCount,
        playerShots: p.shots,
        playerHits: p.hits,
        playerHp: p.hp,
        botShots: tanks.slice(1).reduce((s, t2) => s + t2.shots, 0),
        abyss: tanks.some((t2) => t2.team === "bot" && t2.cause === "abyss"),
        trees: duel.treesFelled,
        boss: !!info.boss,
        world: info.world,
        round: info.round,
        stats: duel.stats
      };
      emit("over", {
        result: duel.result
      });
      return true;
    }
    function nextTurn() {
      if (finishIfOver()) return;
      let i = duel.turn;
      do {
        i = (i + 1) % tanks.length;
      } while (!tanks[i].alive);
      duel.turn = i;
      duel.turnCount++;
      const t2 = tanks[i];
      t2.fuel = TANK.fuel;
      if (!(t2.ammo[t2.weapon] > 0)) t2.weapon = "shell";
      duel.clock = TURN_CLOCK;
      if (info.windMax > 0) {
        const old = duel.wind;
        duel.wind = Math.max(-info.windMax, Math.min(info.windMax, Math.round(duel.wind + rngWind.range(-2.2, 2.2))));
        emit("wind", {
          from: old,
          to: duel.wind
        });
      }
      duel.phase = "aim";
      duel.phaseTime = 0;
      emit("turn", {
        tank: t2
      });
    }
    duel.step = (dt = DT) => {
      if (duel.phase === "over") {
        for (const t2 of tanks) stepTank(t2, dt);
        stepTrees(dt);
        return;
      }
      duel.time += dt;
      duel.phaseTime += dt;
      if (duel.phase === "aim") {
        const t2 = duel.current;
        if (duel.clockOn && t2.team === "player" && t2.alive) {
          const before = Math.ceil(duel.clock);
          duel.clock -= dt;
          const after = Math.ceil(duel.clock);
          if (after < before && after <= 3 && after > 0) emit("tick", {
            left: after
          });
          if (duel.clock <= 0) {
            emit("timeout", {});
            duel.fire();
          }
        }
        if (!t2.alive) nextTurn();
      } else if (duel.phase === "flight") {
        for (let i = duel.projectiles.length - 1; i >= 0; i--) {
          const p = duel.projectiles[i];
          if (stepProjectile(p, dt)) {
            if (p.trail) duel.lastTrail[p.owner.id] = p.trail;
            duel.projectiles.splice(i, 1);
          }
        }
        if (!duel.projectiles.length || duel.phaseTime > FLIGHT_MAX) {
          duel.projectiles.length = 0;
          duel.phase = "settle";
          duel.phaseTime = 0;
          emit("settle", {});
        }
      }
      for (const t2 of tanks) stepTank(t2, dt);
      stepTrees(dt);
      if (duel.phase === "settle" && (allRest() || duel.phaseTime > SETTLE_MAX)) nextTurn();
    };
    duel.revivePlayer = (hp) => {
      const p = tanks[0];
      if (p.alive || duel.phase !== "over") return false;
      const safe = (xx) => xx > 30 && xx < W - 30 && [
        -24,
        0,
        24
      ].every((d) => terrain.top(xx + d) !== null);
      let x = Math.max(30, Math.min(W - 30, p.x));
      if (!safe(x)) {
        for (let d = 8; d < W; d += 8) {
          if (safe(x - d)) {
            x -= d;
            break;
          }
          if (safe(x + d)) {
            x += d;
            break;
          }
        }
      }
      Object.assign(p, {
        x,
        y: terrain.top(x),
        alive: true,
        gone: false,
        hp,
        vy: 0,
        falling: false,
        sliding: 0,
        resting: 0,
        cause: null,
        fuel: TANK.fuel
      });
      duel.result = null;
      duel.projectiles.length = 0;
      duel.turn = 0;
      duel.clock = TURN_CLOCK;
      duel.phase = "aim";
      duel.phaseTime = 0;
      emit("revive", {
        tank: p
      });
      emit("turn", {
        tank: p
      });
      return true;
    };
    duel.drain = () => {
      const ev = duel.events;
      duel.events = [];
      return ev;
    };
    emit("turn", {
      tank: tanks[0],
      first: true
    });
    return duel;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/core/botcontrol.js
  function createBotTurn(duel, bot, { instant = false, rng = duel.rngBot } = {}) {
    let plan = null;
    let phase = "think";
    let t2 = 0;
    let fireAt = 0;
    const turnTime = 1 + rng.next();
    function begin() {
      plan = planTurn(duel, bot, rng);
      if (!plan) return;
      duel.selectWeapon(plan.weapon, bot);
      duel.events.push({
        type: "botWeapon",
        tank: bot,
        weapon: bot.weapon
      });
    }
    const approach = (from, to, rate, dt) => Math.abs(to - from) <= rate * dt ? to : from + Math.sign(to - from) * rate * dt;
    function step(dt = DT) {
      if (duel.phase !== "aim" || duel.current !== bot) return true;
      t2 += dt;
      if (phase === "think") {
        if (!plan) begin();
        if (!plan) return true;
        if (t2 >= 0.45 || instant) phase = plan.driveTo !== null ? "drive" : "aim";
        return false;
      }
      if (phase === "drive") {
        const dx = plan.driveTo - bot.x;
        if (Math.abs(dx) < 1.5 || !duel.drive(Math.sign(dx), dt)) {
          phase = "aim";
          fireAt = t2 + turnTime * 0.6;
        }
        return false;
      }
      if (phase === "aim") {
        if (!fireAt) fireAt = turnTime;
        duel.setAim(approach(bot.angle, plan.angle, 75, dt), approach(bot.power, plan.power, 55, dt), bot);
        if (bot.angle === plan.angle && bot.power === plan.power && t2 >= fireAt) {
          duel.fire();
          phase = "done";
          return true;
        }
        return false;
      }
      return true;
    }
    if (instant) {
      begin();
      if (plan && plan.driveTo !== null) {
        for (let i = 0; i < 2e3; i++) {
          const dx = plan.driveTo - bot.x;
          if (Math.abs(dx) < 1.5 || !duel.drive(Math.sign(dx), DT)) break;
          duel.step(DT);
        }
      }
      if (plan) {
        duel.setAim(plan.angle, plan.power, bot);
        duel.fire();
      }
      phase = "done";
    }
    return {
      step,
      get plan() {
        return plan;
      },
      get done() {
        return phase === "done";
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/core/aim.js
  function aimFromDrag(dx, dy, dist, ref) {
    let angle = Math.atan2(-dy, dx) * 180 / Math.PI;
    if (angle < 0) angle = dx >= 0 ? 0 : 180;
    const power = Math.max(5, Math.min(100, dist / Math.max(1, ref) * 100));
    return {
      angle: Math.round(angle),
      power: Math.round(power)
    };
  }
  function nudgeAngle(angle, d) {
    const right = angle <= 90;
    const elev = Math.max(0, Math.min(90, Math.round(right ? angle : 180 - angle) + d));
    return right ? elev : 180 - elev;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/core/modes.js
  var SURVIVAL_HEAL = 35;
  function survivalInfo(k, runSeed = 0) {
    const base = stageInfo(2 + 3 * k);
    const world = WORLD_IDS[Math.floor((k - 1) / 3) % WORLD_IDS.length];
    return {
      ...base,
      mode: "survival",
      opponent: k,
      world,
      worldIndex: WORLD_IDS.indexOf(world),
      round: 0,
      seed: hashSeed("survival", runSeed, k),
      boss: false,
      enemies: 1,
      tutorial: 0,
      clock: true,
      botStage: Math.min(11, 2 + 3 * k)
    };
  }
  var survivalCoins = (defeated) => 15 * defeated;
  var utcDay = (d = /* @__PURE__ */ new Date()) => d.toISOString().slice(0, 10);
  function dailyInfo(day = utcDay()) {
    const rng = createRng(hashSeed("daily", day));
    const level = 8 + rng.int(0, 22);
    const base = stageInfo(level);
    const world = WORLD_IDS[rng.int(0, WORLD_IDS.length - 1)];
    return {
      ...base,
      mode: "daily",
      day,
      world,
      worldIndex: WORLD_IDS.indexOf(world),
      round: 0,
      seed: hashSeed("daily-map", day),
      boss: false,
      enemies: 1,
      tutorial: 0,
      clock: true,
      botStage: 11
    };
  }
  var DAILY_COINS = 100;
  var FREE_LEVELS = {
    easy: {
      scatter: botScatter(1),
      wind: 0,
      complexity: 0.25
    },
    medium: {
      scatter: botScatter(6),
      wind: windMax(10),
      complexity: 0.55
    },
    hard: {
      scatter: {
        angle: BOT_FLOOR.angle,
        power: BOT_FLOOR.power
      },
      wind: windMax(30),
      complexity: 1
    }
  };
  function freeInfo(world = "glutcanyon", level = "medium", seed = 1) {
    const lv = FREE_LEVELS[level] || FREE_LEVELS.medium;
    const base = stageInfo(20);
    return {
      ...base,
      mode: "free",
      level,
      world,
      worldIndex: Math.max(0, WORLD_IDS.indexOf(world)),
      round: 0,
      seed: hashSeed("free", world, level, seed),
      boss: false,
      enemies: 1,
      tutorial: 0,
      clock: false,
      scatter: lv.scatter,
      windMax: lv.wind,
      complexity: lv.complexity,
      botStage: 11
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/meta/ads.js
  var INTERSTITIAL_EVERY = 3;
  var INTERSTITIAL_FIRST = 120;
  var SECOND_CHANCE_HP = 30;
  function createAdState() {
    return {
      duelsSince: 0,
      sessionTime: 0,
      rewardedOnThisScreen: false,
      secondChanceUsed: false,
      doubled: false
    };
  }
  var adsAvailable = (platform) => !!platform && platform.name !== "standalone";
  function duelFinished(st) {
    st.duelsSince++;
    st.rewardedOnThisScreen = false;
    st.doubled = false;
  }
  function mayShowInterstitial(st, { newBest = false } = {}) {
    if (st.duelsSince < INTERSTITIAL_EVERY) return false;
    if (st.sessionTime < INTERSTITIAL_FIRST) return false;
    if (newBest) return false;
    if (st.rewardedOnThisScreen) return false;
    return true;
  }
  function interstitialShown(st) {
    st.duelsSince = 0;
  }
  var secondChanceModes = [
    "ladder",
    "survival"
  ];
  function maySecondChance(st, mode) {
    return secondChanceModes.includes(mode) && !st.secondChanceUsed;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/game.js
  var TIPS = [
    "tip.trail",
    "tip.fine",
    "tip.drive",
    "tip.cover"
  ];
  var AIM_REF = 0.36;
  function createGame(deps) {
    const { platform, store, audio, music, sfx, renderer, camera: cam, particles, screens, hud, controls, isTouch, reducedMotion } = deps;
    let world = worldStyle("glutcanyon");
    const g = {
      state: "title",
      paused: false,
      sdkPaused: false,
      duel: null,
      stage: 1,
      time: 0,
      timeScale: 1,
      slowmo: 0,
      slowScale: 1,
      looks: /* @__PURE__ */ new Map(),
      shells: /* @__PURE__ */ new Map(),
      floaters: [],
      craters: [],
      flash: 0,
      flashColor: "#ffcc88",
      flashCount: [],
      driveDir: 0,
      botTurn: null,
      overTimer: 0,
      overShown: false,
      killWatch: null,
      flightTime: 0,
      focus: null,
      focusTimer: 0,
      tut: null,
      aimCache: null,
      helped: false,
      zoneTimer: 0,
      autopilot: !!deps.autopilot,
      autoTimer: 0,
      maps: /* @__PURE__ */ new Map(),
      loadout: null,
      portraitHintShown: false,
      perf: {
        frames: 0,
        time: 0,
        level: 1
      },
      boost: 1,
      shakeOn: true
    };
    const S = () => store.data.settings;
    const haptic = (ms) => {
      if (!S().haptics) return;
      try {
        navigator.vibrate?.(ms);
      } catch {
      }
    };
    const mapFor = (info) => {
      if (!g.maps.has(info.seed)) {
        g.maps.set(info.seed, buildStageMap(info));
        if (g.maps.size > 4) g.maps.delete(g.maps.keys().next().value);
      }
      return g.maps.get(info.seed);
    };
    g.mode = "ladder";
    g.run = null;
    const infoFor = (stage) => {
      if (g.mode === "survival") return survivalInfo(g.run.k, g.run.seed);
      if (g.mode === "daily") return dailyInfo(g.run.day);
      if (g.mode === "free") return freeInfo(g.run.world, g.run.level, g.run.seed);
      return stageInfo(stage);
    };
    const playerStage = () => store.data.best.stage + 1;
    const look = (tank) => {
      if (!g.looks.has(tank.id)) g.looks.set(tank.id, createTankLook());
      return g.looks.get(tank.id);
    };
    const flash = (amount, color = "#ffcc88") => {
      if (reducedMotion) amount *= 0.3;
      const now = g.time;
      g.flashCount = g.flashCount.filter((x) => now - x < 1);
      if (g.flashCount.length >= 3) return;
      g.flashCount.push(now);
      g.flash = Math.max(g.flash, amount);
      g.flashColor = color;
    };
    const shake = (amp, time) => {
      if (!S().shake || reducedMotion) return;
      cam.shake(amp, time);
    };
    const floater = (x, y, text, color = FX.damage, size = 28) => g.floaters.push({
      x,
      y,
      text,
      color,
      size,
      age: 0,
      life: 1.3
    });
    const screenOf = (x, y) => cam.toScreen(x, y);
    const playerTurn = () => g.state === "duel" && g.duel && g.duel.phase === "aim" && g.duel.current.team === "player" && g.duel.player.alive;
    g.layout = () => {
      const app = deps.app;
      const w = app.clientWidth, h = app.clientHeight;
      const portrait = h > w * 1.05;
      controls.setMode(S().controls, portrait);
      deps.app.classList.toggle("portrait", portrait);
      let view = {
        x: 0,
        y: 0,
        w: Math.max(1, w),
        h: Math.max(1, h)
      };
      let reserve = 0;
      if (g.state === "duel" || g.state === "over") {
        const top = hud.el.hidden ? 0 : hud.rect().bottom;
        const gr = controls.el.hidden ? null : controls.groups();
        let y0 = top + 2, y1 = h;
        if (gr && portrait) {
          y0 = Math.max(y0, gr.move.bottom + 2);
          y1 = gr.shoot.top - 2;
        } else if (gr) reserve = h - Math.min(gr.move.top, gr.shoot.top) + 4;
        if (y1 - y0 > 60) view = {
          x: 0,
          y: y0,
          w: Math.max(1, w),
          h: y1 - y0
        };
        else reserve = 0;
        if (portrait) reserve = -1;
      }
      const d = g.duel;
      let fieldTop = H * 0.5, groundBottom = H * 0.6;
      if (d) {
        for (let x = 8; x < W; x += 16) {
          const tp = d.terrain.top(x);
          if (tp !== null) {
            fieldTop = Math.min(fieldTop, tp);
            groundBottom = Math.max(groundBottom, tp);
          }
        }
        for (const tk of d.tanks) if (!tk.gone) groundBottom = Math.max(groundBottom, Math.min(H, tk.y));
      }
      cam.layout(view, fieldTop, groundBottom, reserve);
      g.boost = 1;
      if (!g.focus && !(d && d.phase === "flight")) cam.overview();
      cam.snap();
    };
    function newDuel(stage) {
      g.stage = stage;
      const info = infoFor(stage);
      const map = mapFor(info);
      const wStage = g.mode === "ladder" ? stage : g.mode === "free" ? 11 : playerStage();
      const loadout = makeLoadout(wStage, g.loadout || store.data.loadout, store.data.specials);
      g.duel = createDuel(info.stage, {
        info,
        map,
        loadout,
        noClock: S().noClock,
        attempt: g.mode === "daily" ? 0 : store.data.stats.duels,
        upgrades: g.mode === "ladder" || g.mode === "survival" ? {
          ...store.data.upgrades
        } : {},
        playerHp: g.mode === "survival" ? g.run.hp : 0
      });
      world = worldStyle(g.duel.info.world, g.duel.info.round);
      music.setWorld(g.duel.info.worldIndex);
      g.applySkin();
      g.looks.clear();
      g.shells.clear();
      g.floaters = [];
      g.craters = [];
      particles.clear();
      g.timeScale = 1;
      g.slowmo = 0;
      g.botTurn = null;
      g.overTimer = 0;
      g.overShown = false;
      g.killWatch = null;
      g.focus = null;
      g.aimCache = null;
      g.helped = S().longAim || S().noClock && g.duel.info.clock;
      g.driveDir = 0;
      g.tut = null;
      for (const tk of g.duel.tanks) look(tk);
      return g.duel;
    }
    g.showTitle = () => {
      g.state = "title";
      g.paused = false;
      hud.show(false);
      controls.show(false);
      hud.clearBanner();
      sfx.stopAll();
      newDuel(store.data.progress.stage);
      g.layout();
      music.setMood("menu");
      music.setTension(false);
      const portrait = deps.app.clientHeight > deps.app.clientWidth * 1.05;
      const sd = store.data;
      screens.title({
        best: sd.best.stage,
        stage: sd.progress.stage,
        world: g.duel.info.world,
        portrait,
        keys: !isTouch(),
        coins: sd.wallet.coins,
        level: levelOf(sd.profile.xp),
        news: {
          missions: !sd.seen.missions || sd.chest.pending > 0,
          wardrobe: !sd.seen.wardrobe && sd.cosmetics.owned.length > 0
        }
      });
      if (g.pendingToast) {
        screens.toast(g.pendingToast, 3);
        g.pendingToast = null;
      }
    };
    g.playMode = (mode, opts = {}) => {
      g.mode = mode;
      if (mode === "survival") g.run = {
        k: 1,
        hp: 100,
        defeated: 0,
        seed: Date.now() % 1e5,
        rewards: null
      };
      else if (mode === "daily") g.run = {
        day: utcDay()
      };
      else if (mode === "free") {
        g.run = {
          world: opts.world || "glutcanyon",
          level: opts.level || "medium",
          seed: Date.now() % 1e5
        };
        store.data.free.world = g.run.world;
        store.data.free.level = g.run.level;
      } else g.run = null;
      const stage = mode === "free" ? 11 : mode === "ladder" ? store.data.progress.stage : playerStage();
      chooseWeapons(stage, () => startDuel(stage));
    };
    function chooseWeapons(stage, go) {
      const owned = store.data.specials;
      if (needsChoice(stage, owned)) {
        g.state = "loadout";
        hud.show(false);
        controls.show(false);
        const open = unlockedWeapons(stage, owned);
        const chosen = makeLoadout(stage, store.data.loadout, owned);
        screens.loadout(stage, open, chosen, (picked) => {
          store.data.loadout = picked;
          store.save();
          g.loadout = picked;
          go();
        });
        return;
      }
      g.loadout = null;
      go();
    }
    g.play = (stage = store.data.progress.stage) => {
      g.mode = "ladder";
      g.run = null;
      const owned = store.data.specials;
      if (needsChoice(stage, owned)) {
        g.state = "loadout";
        hud.show(false);
        controls.show(false);
        const open = unlockedWeapons(stage, owned);
        const chosen = makeLoadout(stage, store.data.loadout, owned);
        screens.loadout(stage, open, chosen, (picked) => {
          store.data.loadout = picked;
          store.save();
          g.loadout = picked;
          startDuel(stage);
        });
        return;
      }
      g.loadout = null;
      startDuel(stage);
    };
    function startDuel(stage) {
      screens.hide();
      const d = newDuel(stage);
      g.state = "duel";
      g.paused = false;
      hud.show(true);
      hud.setup(d, modeLabel(d));
      controls.show(true);
      controls.setLabels();
      controls.setLoadout(d.player.loadout);
      controls.update(d.player);
      g.layout();
      cam.overview();
      cam.snap();
      music.setMood("aim");
      music.setTension(d.info.boss);
      const news = [];
      if (g.mode === "survival") news.push(() => hud.banner(t("mode.opponent", {
        n: g.run.k
      }), "world", 1.4));
      if (g.mode === "daily") news.push(() => hud.banner(t("mode.daily").toUpperCase(), "world", 1.4));
      const w = g.mode === "ladder" && stage > 1 ? weaponUnlockedAt(stage) : null;
      if (w) news.push(() => {
        hud.banner(t("banner.newWeapon", {
          w: t("weapon." + w).toUpperCase()
        }), "new", 1.6);
        sfx.unlock();
      });
      if (g.mode === "ladder" && stage > 1 && stage % 10 === 1) news.unshift(() => hud.banner(t("world." + d.info.world).toUpperCase(), "world", 1.8));
      if (d.info.boss) news.push(() => {
        hud.banner(t("banner.boss"), "boss", 1.4);
      });
      else if (d.tanks.length > 2) news.push(() => hud.banner(t("banner.two"), "warn", 1.3));
      if (g.mode === "ladder" && (stage === 4 || !store.data.tutorial.wind && stage >= 4)) {
        news.push(() => {
          hud.banner(t("banner.wind"), "wind", 1.3);
          sfx.wind();
        });
        if (d.clockOn) news.push(() => hud.banner(t("banner.clock"), "clock", 1.3));
        store.data.tutorial.wind = true;
      }
      news.forEach((f, i) => setTimeout(() => {
        if (g.duel === d && g.state === "duel") f();
      }, 150 + i * 1500));
      if (!isTouch() || S().controls !== "anywhere") g.zoneTimer = 2;
      const portrait = deps.app.clientHeight > deps.app.clientWidth * 1.05;
      if (portrait && !g.portraitHintShown) {
        g.portraitHintShown = true;
        screens.toast(t("title.portrait"));
      }
      onTurn(d.current, true);
    }
    g.ads = createAdState();
    g.adBusy = false;
    g.adsAvailable = () => adsAvailable(platform);
    async function runAd(show) {
      g.adBusy = true;
      audio.setPaused(true);
      sfx.stopAll();
      try {
        return await show();
      } catch {
        return false;
      } finally {
        g.adBusy = false;
        if (!g.sdkPaused) audio.setPaused(false);
      }
    }
    async function betweenDuels(go) {
      if (g.state === "over" && g.adsAvailable() && mayShowInterstitial(g.ads, {
        newBest: g.lastNewBest
      })) {
        interstitialShown(g.ads);
        // TODO SDK: Werbung: Interstitial nur zwischen zwei Runden (ytgame.ads)
        await runAd(() => platform.showInterstitial());
      }
      go();
    }
    g.acceptSecondChance = async () => {
      if (g.adBusy || g.state !== "offer") return;
      g.ads.secondChanceUsed = true;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const earned = await runAd(() => platform.showRewarded("second_chance"));
      if (!earned || !g.duel.revivePlayer(SECOND_CHANCE_HP)) {
        showOver();
        return;
      }
      g.state = "duel";
      g.overShown = false;
      g.focus = null;
      g.slowmo = 0;
      g.timeScale = 1;
      for (const tk of g.duel.tanks) {
        const lk = look(tk);
        lk.mood = "normal";
        lk.barrel = 0;
        lk.hop = 0;
      }
      screens.hide();
      controls.show(true);
      g.layout();
      music.setMood("aim");
      hud.banner(t("ad.revived"), "new", 1.4);
    };
    g.declineSecondChance = () => {
      if (g.state === "offer") showOver();
    };
    g.canDouble = () => g.adsAvailable() && !g.ads.doubled && !!(g.lastRewards && g.lastRewards.coins > 0);
    g.doubleCoins = async () => {
      if (g.adBusy || !g.canDouble()) return false;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const earned = await runAd(() => platform.showRewarded("double_coins"));
      if (!earned) return false;
      g.ads.doubled = true;
      g.ads.rewardedOnThisScreen = true;
      store.data.wallet.coins += g.lastRewards.coins;
      store.save(0);
      sfx.buy();
      return true;
    };
    g.restart = () => {
      if (g.state === "over") return betweenDuels(doRestart);
      doRestart();
    };
    function doRestart() {
      if (g.state !== "duel" && g.state !== "over") return;
      screens.hide();
      if (g.mode === "survival") g.run = {
        k: 1,
        hp: 100,
        defeated: 0,
        seed: Date.now() % 1e5,
        rewards: null
      };
      if (g.mode === "free") g.run.seed = Date.now() % 1e5;
      startDuel(g.stage);
    }
    function modeLabel(d) {
      if (g.mode === "survival") return t("mode.opponent", {
        n: g.run.k
      });
      if (g.mode === "daily") return t("mode.daily").toUpperCase();
      if (g.mode === "free") return `${t("mode.free").toUpperCase()} \xB7 ${t("free." + g.run.level)}`;
      return t("hud.stage", {
        n: d.stage
      });
    }
    g.next = () => betweenDuels(() => g.play(store.data.progress.stage));
    function onTurn(tank, first = false) {
      const d = g.duel;
      g.botTurn = null;
      g.focus = null;
      g.aimCache = null;
      cam.overview();
      if (tank.team === "player") {
        controls.setEnabled(true);
        controls.update(tank);
        music.setMood("aim");
        if (!first) sfx.turn();
        if (S().controls !== "anywhere") g.zoneTimer = Math.max(g.zoneTimer, d.stage <= 3 ? 999 : 1.6);
        g.autoTimer = 0.9;
        startTutorial();
      } else {
        controls.setEnabled(false);
        music.setMood("aim");
        g.botTurn = createBotTurn(d, tank);
        hud.hand(null);
      }
    }
    function startTutorial() {
      const d = g.duel, tu = store.data.tutorial;
      g.tut = null;
      if (d.stage === 1 && !tu.aim) g.tut = {
        step: "drag",
        dragged: false
      };
      else if (d.stage === 2 && !tu.drive) {
        g.tut = {
          step: "drive",
          startX: d.player.x
        };
        controls.blinkFuel(true);
        setTimeout(() => controls.blinkFuel(false), 2600);
      } else if (d.stage === 3 && !tu.weapons) g.tut = {
        step: "weapon"
      };
      updateHand();
    }
    function updateHand() {
      const tu = g.tut;
      if (!tu || !playerTurn() || g.paused) {
        hud.hand(null);
        controls.highlight(null);
        return;
      }
      if (tu.step === "drag") {
        const p = screenOf(g.duel.player.x, g.duel.player.y - 30);
        const v = cam.view;
        const from = {
          x: Math.min(v.x + v.w * 0.6, p.x + v.w * 0.12),
          y: v.y + v.h * 0.55
        };
        hud.hand({
          kind: "drag",
          word: t("tut.drag"),
          from,
          to: {
            x: from.x + Math.min(160, v.w * 0.2),
            y: from.y - Math.min(110, v.h * 0.3)
          }
        });
        controls.highlight(null);
      } else {
        const name = tu.step === "fire" ? "fire" : tu.step === "drive" ? "drive" : "weapon";
        const r = controls.rect(name);
        controls.highlight(name);
        if (r) hud.hand({
          kind: "tap",
          word: t(name === "fire" ? "tut.fire" : name === "drive" ? "tut.drive" : "tut.weapon"),
          from: {
            x: r.left + r.width / 2,
            y: r.top + r.height / 2
          }
        });
      }
    }
    function tutorialDone(key) {
      store.data.tutorial[key] = true;
      store.save();
      g.tut = null;
      hud.hand(null);
      controls.highlight(null);
    }
    g.aimDrag = (dx, dy, dist) => {
      if (!playerTurn()) return;
      const p = g.duel.player;
      const ref = Math.max(110, AIM_REF * Math.min(cam.view.w, cam.view.h));
      const aim = aimFromDrag(dx, dy, dist, ref);
      const before = Math.round(p.angle) + Math.round(p.power) * 1e3;
      g.duel.setAim(aim.angle, aim.power);
      if (Math.round(p.angle) + Math.round(p.power) * 1e3 !== before) sfx.aimTick();
      controls.update(p);
      if (g.tut && g.tut.step === "drag") g.tut.dragged = true;
    };
    g.aimEnd = (moved) => {
      if (moved && g.tut && g.tut.step === "drag" && g.tut.dragged) {
        g.tut.step = "fire";
        updateHand();
      }
    };
    g.fine = (what, d) => {
      if (!playerTurn()) return;
      const p = g.duel.player;
      if (what === "angle") {
        g.duel.setAim(nudgeAngle(p.angle, d), p.power);
      } else {
        g.duel.setAim(p.angle, Math.max(0, Math.min(100, Math.round(p.power) + d)));
      }
      sfx.aimTick();
      controls.update(p);
    };
    g.drive = (dir) => {
      g.driveDir = dir;
      if (!dir) sfx.engine(false);
    };
    g.selectWeapon = (id) => {
      if (!playerTurn()) return;
      const p = g.duel.player;
      if (!(p.ammo[id] > 0)) {
        hud.banner(t("banner.empty"), "small", 0.8);
        sfx.blocked();
        return;
      }
      g.duel.selectWeapon(id);
      controls.update(p);
      if (g.tut && g.tut.step === "weapon" && id !== "shell") tutorialDone("weapons");
    };
    g.slot = (i) => {
      const id = g.duel?.player.loadout[i];
      if (id) g.selectWeapon(id);
    };
    g.fire = () => {
      if (!playerTurn()) return;
      g.duel.fire();
    };
    g.togglePause = () => {
      if (g.state !== "duel") return;
      if (g.paused) g.resume();
      else {
        g.paused = true;
        sfx.stopAll();
        controls.releaseAll();
        hud.hand(null);
        music.setMood("menu");
        screens.pause();
      }
    };
    g.resume = () => {
      if (!g.paused) return;
      g.paused = false;
      screens.hide();
      music.setMood(g.duel && g.duel.phase === "flight" ? "flight" : "aim");
      updateHand();
    };
    g.sdkPause = () => {
      g.sdkPaused = true;
      audio.setPaused(true);
      sfx.stopAll();
      controls.releaseAll();
      store.flush();
    };
    g.sdkResume = () => {
      g.sdkPaused = false;
      audio.setPaused(false);
    };
    g.toMenu = () => {
      if (g.state === "over") return betweenDuels(doMenu);
      doMenu();
    };
    function doMenu() {
      g.mode = "ladder";
      g.run = null;
      screens.hide();
      store.flush();
      g.showTitle();
    }
    function onEvents(list) {
      const d = g.duel;
      for (const e of list) {
        switch (e.type) {
          case "turn":
            if (!e.first) onTurn(e.tank);
            break;
          case "weapon":
            if (e.tank.team === "player") sfx.weapon();
            break;
          case "botWeapon": {
            const p = screenOf(e.tank.x, e.tank.y - 60 * e.tank.scale * g.boost);
            hud.botWeapon(e.weapon, p);
            setTimeout(() => hud.botWeapon(null), 1700);
            break;
          }
          case "fire":
            onFire(e);
            break;
          case "explode":
            onExplode(e);
            break;
          case "damage": {
            const big = e.amount >= 30;
            floater(e.x, e.y - 10, `-${e.amount}`, e.direct ? FX.damageBig : FX.damage, big ? 34 : 26);
            const lk = look(e.tank);
            lk.shock = 0.9;
            lk.flash = 1;
            if (e.direct) {
              hud.banner(t("banner.direct"), "direct", 1.2);
              sfx.direct();
            }
            sfx.hurt();
            if (e.tank.team === "player") haptic(e.amount > 25 ? 120 : 50);
            break;
          }
          case "collapse":
            onCollapse(e.cells);
            break;
          case "tree":
            setTimeout(() => sfx.treeCrack(), 60);
            break;
          case "treeDown":
            e.tree.downAge = 0;
            dust(e.tree.x + e.tree.dir * e.tree.h * 0.6, e.tree.y, 6);
            break;
          case "fall":
            sfx.fall();
            if (e.doomed && e.tank.team === "bot" && !d.tanks.some((x) => x.team === "bot" && x.alive && x !== e.tank)) {
              g.focus = {
                tank: e.tank
              };
              g.focusTimer = 2.2;
              slow(0.35, 1.6);
            }
            look(e.tank).shock = 1.5;
            break;
          case "slide":
            sfx.slide();
            look(e.tank).shock = 0.8;
            break;
          case "land":
            if (e.dist > 20) {
              sfx.land();
              dust(e.tank.x, e.tank.y, 10);
              shake(3, 0.2);
            }
            break;
          case "abyss":
            sfx.sizzle();
            splash(e.tank.x);
            if (e.tank.team === "bot") hud.banner(t("banner.abyss"), "direct", 1.6);
            break;
          case "destroyed":
            if (e.cause !== "abyss") {
              const c = tankCenter(e.tank);
              burst(c.x, c.y, 1.2, FX.fire[2]);
              sfx.explode(1.2, false);
            }
            look(e.tank).mood = "sad";
            break;
          case "wind":
            if (e.from !== e.to) {
              hud.windChanged();
            }
            break;
          case "tick":
            sfx.tick(e.left);
            haptic(15);
            break;
          case "timeout":
            hud.banner(t("banner.timeout"), "warn", 0.9);
            break;
          case "bounce":
            sfx.bounce();
            for (let i = 0; i < particles.n(10); i++) particles.spawn({
              x: e.x,
              y: e.y,
              vx: rnd(-120, 120),
              vy: rnd(-180, -40),
              g: 300,
              life: 0.4,
              size: 2,
              color: FX.bouncer,
              glow: true
            });
            break;
          case "dig":
            sfx.dig();
            dust(e.x, e.y, 14);
            break;
          case "freeze":
            sfx.freeze();
            for (let i = 0; i < particles.n(40); i++) {
              const a = rnd(0, Math.PI * 2), r = rnd(0, e.r);
              particles.spawn({
                x: e.x + Math.cos(a) * r,
                y: e.y + Math.sin(a) * r * 0.6,
                vx: rnd(-20, 20),
                vy: rnd(-60, -10),
                life: rnd(0.6, 1.4),
                size: rnd(2, 4),
                color: "#c8f6ff",
                glow: true
              });
            }
            break;
          case "split":
            sfx.split();
            burst(e.x, e.y, 0.4, FX.ember);
            break;
          case "edge":
          case "blocked":
            if (e.tank.team === "player" && g.time - (g.lastBlock || 0) > 0.5) {
              g.lastBlock = g.time;
              sfx.blocked();
            }
            break;
          case "over":
            onOver(e.result);
            break;
          default:
            break;
        }
      }
    }
    function onFire(e) {
      const d = g.duel, tank = e.tank;
      const lk = look(tank);
      lk.squash = 1;
      sfx.fire(e.weapon);
      sfx.engine(false);
      music.setMood("flight");
      controls.setEnabled(false);
      hud.hand(null);
      controls.highlight(null);
      if (tank.team === "player") {
        haptic(30);
        if (g.tut && g.tut.step === "fire") tutorialDone("aim");
        else if (g.tut && g.tut.step === "drag") tutorialDone("aim");
      }
      const a = tank.angle * Math.PI / 180;
      for (let i = 0; i < particles.n(14); i++) {
        const sp = rnd(60, 260);
        const aa = a + rnd(-0.5, 0.5);
        particles.spawn({
          x: e.x,
          y: e.y,
          vx: Math.cos(aa) * sp,
          vy: -Math.sin(aa) * sp,
          drag: 4,
          life: rnd(0.15, 0.35),
          size: rnd(3, 6),
          color: FX.fire[1],
          glow: true
        });
      }
      for (let i = 0; i < particles.n(6); i++) particles.spawn({
        x: e.x,
        y: e.y,
        vx: rnd(-30, 30),
        vy: rnd(-50, -10),
        drag: 1.5,
        life: rnd(0.6, 1.1),
        size: rnd(4, 7),
        grow: 10,
        color: FX.smoke,
        alpha: 0.7
      });
      shake(e.weapon === "bigboom" ? 5 : 2.5, 0.2);
      g.flightTime = 0;
      g.killWatch = null;
      const w = WEAPONS[e.weapon];
      if (w.kind === "shell" || w.kind === "big" || w.kind === "fan") {
        const res = simulateShot(d.terrain, d.tanks, tank, tank.angle, tank.power, d.wind, {
          maxTime: 9
        });
        const enemies = d.tanks.filter((x) => x.alive && x.team !== tank.team);
        if (res.type === "tank" || res.type === "ground") {
          let lethal = 0;
          for (const en of enemies) {
            const c = tankCenter(en);
            const dmg = res.tank === en ? Math.round(w.damage * 1.2) : damageAt(w, Math.hypot(c.x - res.x, c.y - res.y), tankRadius(en));
            if (dmg >= en.hp) lethal++;
          }
          const allDown = enemies.length > 0 && lethal === enemies.length;
          if (allDown || w.kind === "big") g.killWatch = {
            t: res.t,
            big: w.kind === "big",
            win: allDown
          };
        }
      }
    }
    function onExplode(e) {
      const w = WEAPONS[e.weapon] || WEAPONS.shell;
      const big = e.kind === "big";
      const size = e.r / 38;
      const boomColor = e.owner && e.owner.team === "player" && g.heroBoom ? g.heroBoom : FX[e.weapon] || FX.fire[1];
      burst(e.x, e.y, size, boomColor, e.kind !== "wall");
      sfx.explode(size, big);
      if (e.removed > 30) setTimeout(() => sfx.crumble(Math.min(2, e.removed / 300)), 80);
      shake(big ? 16 : 4 + size * 5, big ? 0.7 : 0.35);
      flash(big ? 0.4 : 0.14 * size, big ? "#ffb070" : "#ffcc88");
      cam.kick(big ? 1 : 0.5);
      haptic(big ? 200 : 60);
      if (e.kind === "wall") dust(e.x, e.y, 24);
      if (!g.focus || !g.focus.tank) {
        g.focus = {
          x: e.x,
          y: e.y,
          zoom: big ? 1.25 : 1.6
        };
        g.focusTimer = big ? 1.4 : 0.7;
      }
      if (big && !g.slowmo) slow(0.3, 1.1);
    }
    function onCollapse(cells) {
      const step = Math.max(1, Math.round(cells.length / 3 / Math.max(10, particles.n(90))));
      for (let i = 0; i < cells.length; i += 3 * step) {
        const x = cells[i] * 4 + 2, y = cells[i + 1] * 4 + 2;
        const m = cells[i + 2];
        const col = materialColor(m, cells[i + 1]);
        const big = m === BUILD ? 2 : 1;
        particles.spawn({
          kind: "chunk",
          x,
          y,
          vx: rnd(-40, 40) * big,
          vy: rnd(-60, 20),
          g: 520,
          life: rnd(1.2, 2.2),
          size: rnd(3, 7) * big,
          rot: rnd(0, 6),
          vr: rnd(-6, 6),
          color: col
        });
        if (m === ICE && Math.random() < 0.3) particles.spawn({
          x,
          y,
          vx: rnd(-80, 80),
          vy: rnd(-120, -20),
          g: 300,
          life: 0.6,
          size: 1.8,
          color: "#e8fbff",
          glow: true
        });
      }
      materialSound(cells);
      shake(4, 0.4);
    }
    function materialColor(m, gy = 0) {
      if (m === 2) return `rgb(${world.dirt[0].join(",")})`;
      if (m === ICE) return `rgb(${(world.ice || {
        fill: [
          168,
          232,
          255
        ]
      }).fill.join(",")})`;
      if (m === BUILD) {
        const b = world.build || {
          wall: [
            70,
            78,
            110
          ],
          window: [
            255,
            214,
            110
          ]
        };
        return Math.random() < 0.25 ? `rgb(${b.window.join(",")})` : `rgb(${b.wall.join(",")})`;
      }
      if (m === SHROOM) {
        const sh = world.shroom || {
          cap: [
            255,
            70,
            180
          ],
          stem: [
            240,
            225,
            210
          ]
        };
        return `rgb(${(Math.random() < 0.6 ? sh.cap : sh.stem).join(",")})`;
      }
      return `rgb(${world.rock[(gy >> 2) % world.rock.length].join(",")})`;
    }
    function materialSound(cells) {
      const n = {
        ice: 0,
        build: 0,
        shroom: 0,
        rock: 0
      };
      for (let i = 2; i < cells.length; i += 3) {
        const m = cells[i];
        if (m === ICE) n.ice++;
        else if (m === BUILD) n.build++;
        else if (m === SHROOM) n.shroom++;
        else n.rock++;
      }
      if (n.build > 20) sfx.metal();
      if (n.ice > 20) sfx.splinter();
      if (n.shroom > 20) sfx.pop();
      if (n.rock > 20) sfx.crumble(Math.min(2, n.rock / 150));
    }
    function burst(x, y, size, color, crater = false) {
      const n = particles.n;
      particles.spawn({
        x,
        y,
        life: 0.22,
        size: 30 * size,
        grow: 80,
        color: "#fff6c8",
        glow: true
      });
      particles.spawn({
        kind: "ring",
        x,
        y,
        life: 0.5,
        size: 12 * size,
        grow: 300 * size,
        width: 7,
        color: FX.fire[1],
        glow: true
      });
      for (let i = 0; i < n(14 * size); i++) {
        const a = rnd(0, Math.PI * 2), r = rnd(0, 16) * size;
        particles.spawn({
          x: x + Math.cos(a) * r,
          y: y + Math.sin(a) * r,
          vx: Math.cos(a) * rnd(20, 90),
          vy: Math.sin(a) * rnd(20, 90) - 40,
          drag: 2.2,
          life: rnd(0.45, 0.95),
          size: rnd(10, 20) * size,
          grow: -6,
          color: FX.fire[i % 3 + 1],
          glow: true
        });
      }
      for (let i = 0; i < n(34 * size); i++) {
        const a = rnd(0, Math.PI * 2), sp = rnd(140, 460) * Math.sqrt(size);
        particles.spawn({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 90,
          g: 420,
          drag: 1.1,
          life: rnd(0.5, 1.2),
          size: rnd(1.8, 3.4),
          color: i % 4 ? FX.spark : color,
          glow: true
        });
      }
      for (let i = 0; i < n(12 * size); i++) {
        particles.spawn({
          x: x + rnd(-16, 16) * size,
          y: y + rnd(-12, 4) * size,
          vx: rnd(-28, 28),
          vy: rnd(-55, -18),
          drag: 0.7,
          life: rnd(1.4, 2.8),
          size: rnd(9, 16) * size,
          grow: 16,
          color: "rgba(120, 64, 86, 0.55)",
          alpha: 0.75
        });
      }
      for (let i = 0; i < n(16 * size); i++) {
        const col = world.rock[i % world.rock.length].map((v) => v | 0);
        particles.spawn({
          kind: "chunk",
          x: x + rnd(-8, 8),
          y: y + rnd(-8, 8),
          vx: rnd(-240, 240) * size,
          vy: rnd(-420, -90),
          g: 640,
          life: rnd(0.9, 1.8),
          size: rnd(3.5, 8),
          rot: rnd(0, 6),
          vr: rnd(-12, 12),
          color: `rgb(${col.join(",")})`
        });
      }
      const d = g.duel;
      if (d && crater) {
        const r = 38 * size + 2;
        for (let k = 0; k < 40; k++) {
          const a = k / 40 * Math.PI * 2;
          const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
          if (!d.terrain.solid(px, py)) continue;
          particles.spawn({
            x: px,
            y: py,
            life: rnd(2.5, 4.5),
            size: rnd(2.5, 4.5),
            color: world.treeEmber,
            glow: true,
            alpha: 0.9
          });
        }
      }
    }
    function dust(x, y, k) {
      for (let i = 0; i < particles.n(k); i++) particles.spawn({
        x: x + rnd(-10, 10),
        y,
        vx: rnd(-50, 50),
        vy: rnd(-40, -5),
        drag: 2,
        life: rnd(0.5, 1),
        size: rnd(3, 6),
        grow: 8,
        color: "rgba(150,80,70,0.6)"
      });
    }
    function splash(x) {
      for (let i = 0; i < particles.n(40); i++) particles.spawn({
        x: x + rnd(-14, 14),
        y: H - 12,
        vx: rnd(-140, 140),
        vy: rnd(-420, -120),
        g: 700,
        life: rnd(0.6, 1.2),
        size: rnd(2.5, 5),
        color: i % 2 ? world.lava[0] : world.lava[1],
        glow: true
      });
      shake(8, 0.5);
      flash(0.3, "#ff7a2a");
    }
    const rnd = (a, b) => a + Math.random() * (b - a);
    function slow(scale, time) {
      if (reducedMotion) return;
      g.slowScale = scale;
      g.slowmo = time;
    }
    function onOver(result) {
      const d = g.duel;
      g.overTimer = result.winner === "player" ? 1.8 : 1.6;
      controls.setEnabled(false);
      sfx.engine(false);
      for (const tk of d.tanks) {
        const lk = look(tk);
        const won = result.winner === "player" === (tk.team === "player");
        lk.mood = won && tk.alive ? "happy" : "sad";
      }
      if (result.winner === "player") {
        const last = d.tanks.filter((x) => x.team === "bot").pop();
        if (!g.slowmo) slow(0.35, 1.2);
        if (last && !last.gone) {
          g.focus = {
            tank: last,
            zoom: 2.2
          };
          g.focusTimer = 1.6;
        }
      }
    }
    function finishDuel() {
      const d = g.duel, r = d.result;
      if (r.winner !== "player" && g.adsAvailable() && maySecondChance(g.ads, g.mode)) {
        g.overShown = true;
        g.state = "offer";
        controls.show(false);
        hud.hand(null);
        music.setMood("over");
        screens.secondChance({
          hp: SECOND_CHANCE_HP
        });
        return;
      }
      showOver();
    }
    function showOver() {
      const d = g.duel, r = d.result;
      duelFinished(g.ads);
      g.ads.secondChanceUsed = false;
      if (g.mode !== "ladder") return showModeOver(d, r);
      g.overShown = true;
      g.state = "over";
      hud.clearBanner();
      const helped = g.helped;
      const { newBest } = recordDuel(store.data, r, helped);
      const rewards = applyDuel(store.data, r, d.info, helped);
      rewards.chestPending = store.data.chest.pending > 0;
      store.save(0);
      // TODO SDK: Spielstand senden: Bestwert an YouTube (sendScore)
      if (newBest) platform.sendScore(store.data.best.stage);
      g.lastNewBest = newBest;
      g.lastRewards = rewards;
      hud.hand(null);
      controls.show(false);
      g.layout();
      music.setMood("over");
      music.setTension(false);
      if (r.winner === "player") sfx.win();
      else sfx.lose();
      const tip = r.winner === "player" ? null : d.info.windMax > 0 && store.data.stats.losses % 3 === 1 ? "tip.wind" : TIPS[store.data.stats.losses % TIPS.length];
      screens.over({
        win: r.winner === "player",
        stage: d.stage,
        newBest,
        shots: r.playerShots,
        hits: r.playerHits,
        time: r.time,
        helped,
        tip,
        rewards,
        canDouble: g.canDouble()
      });
    }
    function showModeOver(d, r) {
      const won = r.winner === "player";
      g.overShown = true;
      g.lastNewBest = false;
      hud.clearBanner();
      if (g.mode === "survival" && won) {
        g.run.defeated++;
        g.run.rewards = mergeRewards(g.run.rewards, applyModeDuel(store.data, r, survivalCoins(1)));
        store.data.stats.duels++;
        store.data.stats.wins++;
        store.save();
        g.run.hp = Math.min(100, d.player.hp + SURVIVAL_HEAL);
        g.run.k++;
        sfx.win();
        setTimeout(() => {
          if (g.mode === "survival" && g.state === "duel" && g.duel === d) startDuel(g.stage);
        }, 900);
        return;
      }
      g.state = "over";
      let summary;
      if (g.mode === "survival") {
        const rec = recordSurvival(store.data, g.run.defeated, utcDay());
        g.run.rewards = mergeRewards(g.run.rewards, applyModeDuel(store.data, r, 0));
        store.data.stats.duels++;
        store.data.stats.losses++;
        summary = {
          mode: "survival",
          win: false,
          value: g.run.defeated,
          best: rec.best,
          newBest: rec.newBest,
          rewards: g.run.rewards
        };
      } else if (g.mode === "daily") {
        const rec = recordDaily(store.data, g.run.day, won, r.playerShots);
        const rewards = applyModeDuel(store.data, r, won && rec.firstWin ? DAILY_COINS : 0);
        store.data.stats.duels++;
        won ? store.data.stats.wins++ : store.data.stats.losses++;
        summary = {
          mode: "daily",
          win: won,
          value: r.playerShots,
          best: rec.best,
          newBest: rec.newBest,
          attempts: rec.attempts,
          rewards
        };
      } else {
        recordFree(store.data, g.run.level, won);
        summary = {
          mode: "free",
          win: won,
          level: g.run.level,
          wins: store.data.records.free[g.run.level]
        };
      }
      if (summary.rewards) summary.rewards.chestPending = store.data.chest.pending > 0;
      g.lastRewards = summary.rewards || null;
      g.lastNewBest = !!summary.newBest;
      store.save(0);
      hud.hand(null);
      controls.show(false);
      g.layout();
      music.setMood("over");
      music.setTension(false);
      if (won) sfx.win();
      else sfx.lose();
      screens.modeOver({
        ...summary,
        shots: r.playerShots,
        hits: r.playerHits,
        time: r.time,
        canDouble: g.canDouble()
      });
    }
    g.advance = (dtReal) => {
      g.time += dtReal;
      if (!g.paused && !g.sdkPaused) g.ads.sessionTime += dtReal;
      const d = g.duel;
      if (g.slowmo > 0) {
        g.slowmo -= dtReal;
        g.timeScale = g.slowmo > 0 ? g.slowScale : 1;
      }
      const simDt = g.paused ? 0 : dtReal * g.timeScale;
      if (d && (g.state === "duel" || g.state === "over") && !g.paused) {
        g.acc = (g.acc || 0) + simDt;
        let steps = 0;
        while (g.acc >= DT && steps < 12) {
          g.acc -= DT;
          steps++;
          tick(DT);
        }
        if (steps >= 12) g.acc = 0;
        onEvents(d.drain());
        hud.update(d, dtReal);
        if (playerTurn()) controls.update(d.player);
        if (g.state === "duel" && d.phase === "over" && !g.overShown) {
          g.overTimer -= dtReal;
          if (g.overTimer <= 0) finishDuel();
        }
      }
      if (d) {
        for (const tk of d.tanks) {
          const half = (TANK.width / 2 - 3) * tk.scale;
          const l = d.terrain.surfaceBelow(tk.x - half, tk.y - 14, 30), r = d.terrain.surfaceBelow(tk.x + half, tk.y - 14, 30);
          updateTankLook(look(tk), tk, dtReal, l !== null && r !== null ? {
            l,
            r,
            w: half * 2
          } : null);
        }
        for (const tr of d.trees) if (tr.state === "down") tr.downAge = (tr.downAge || 0) + simDt;
      }
      particles.update(simDt);
      for (const f of g.floaters) f.age += dtReal;
      g.floaters = g.floaters.filter((f) => f.age < f.life);
      for (const c of g.craters) c.age += simDt;
      g.craters = g.craters.filter((c) => c.age < c.life);
      g.flash = Math.max(0, g.flash - dtReal * 3);
      updateCamera(dtReal);
      if (g.zoneTimer > 0) g.zoneTimer -= dtReal;
      showZone();
    };
    function tick(dt) {
      const d = g.duel;
      if (d.phase === "aim") {
        const tk = d.current;
        if (tk.team === "player") {
          if (g.driveDir && g.state === "duel") {
            const moved = d.drive(g.driveDir, dt);
            sfx.engine(moved);
            if (moved && g.tut && g.tut.step === "drive" && Math.abs(d.player.x - g.tut.startX) > 20) tutorialDone("drive");
          }
          if (g.autopilot) autopilotStep(dt);
        } else if (g.botTurn) {
          const drivingBefore = tk.x;
          g.botTurn.step(dt);
          sfx.engine(tk.x !== drivingBefore);
        }
      }
      if (d.phase === "flight") g.flightTime += dt;
      d.step(dt);
      const alive = /* @__PURE__ */ new Set();
      for (const p of d.projectiles) {
        alive.add(p.id);
        let s = g.shells.get(p.id);
        if (!s) {
          s = {
            hist: [],
            weapon: p.weapon.id,
            kind: p.kind,
            big: p.kind === "big",
            color: p.owner.team === "player" ? g.heroTrail : null
          };
          g.shells.set(p.id, s);
        }
        s.x = p.x;
        s.y = p.y;
        s.hist.push(p.x, p.y);
        if (s.hist.length > 36) s.hist.splice(0, 2);
        if (p.mode === "dig" && Math.random() < 0.5) particles.spawn({
          x: p.x,
          y: p.y,
          vx: rnd(-60, 60),
          vy: rnd(-90, -20),
          g: 400,
          life: 0.5,
          size: 2.5,
          color: FX.driller,
          glow: true
        });
      }
      for (const id of g.shells.keys()) if (!alive.has(id)) g.shells.delete(id);
      const main = d.projectiles.find((p) => p.main && p.mode !== "dig") || d.projectiles[0];
      if (main && main.mode !== "dig") sfx.whistle(1 - Math.max(0, Math.min(1, main.y / H)));
      else sfx.stopWhistle();
      if (g.killWatch && d.phase === "flight" && g.flightTime >= g.killWatch.t - 0.45 && !g.slowmo) {
        slow(g.killWatch.win ? 0.25 : 0.4, g.killWatch.win ? 1.5 : 0.9);
        g.killWatch.zoom = true;
      }
      if (d.phase !== "flight" && g.killWatch) g.killWatch = null;
    }
    function autopilotStep(dt) {
      g.autoTimer -= dt;
      if (g.autoTimer > 0) return;
      const d = g.duel;
      const target = d.tanks.find((x) => x.team === "bot" && x.alive);
      if (!target) return;
      const best = solveShot(d.terrain, d.tanks, d.player, target, d.wind, {
        angleStep: 5
      });
      d.setAim(best.angle + (Math.random() - 0.5) * 3, best.power + (Math.random() - 0.5) * 4);
      d.fire();
      g.autoTimer = 0.8;
    }
    function updateCamera(dt) {
      const d = g.duel;
      if (!d) {
        cam.update(dt, false);
        return;
      }
      if (g.focus && g.focusTimer > 0) {
        g.focusTimer -= dt;
        const f = g.focus;
        if (f.tank) cam.closeUp(f.tank.x, Math.min(f.tank.y, H - 60) - 30, f.zoom || 2);
        else cam.follow(f.x, f.y, f.zoom || 1.6);
        if (g.focusTimer <= 0) {
          g.focus = null;
          if (d.phase !== "flight") cam.overview();
        }
      } else if (d.phase === "flight" && d.projectiles.length) {
        const main = d.projectiles.find((p) => p.main) || d.projectiles[0];
        const zoom = g.killWatch && g.killWatch.zoom ? 2.1 : 1.4;
        cam.follow(main.x, Math.max(-150, main.y), zoom);
      } else if (g.state !== "over" || !g.focus) {
        if (!(g.state === "over" && d.result && d.result.winner === "player")) cam.overview();
        else {
          const hero = d.player;
          cam.closeUp(hero.x, hero.y - 30, 1.7);
        }
      }
      cam.update(dt, g.state !== "title");
    }
    function showZone() {
      if (!playerTurn() || g.paused || S().controls === "anywhere" || g.zoneTimer <= 0) {
        hud.zone(null);
        return;
      }
      const v = cam.view;
      const left = S().controls === "moveRight";
      hud.zone({
        x: left ? v.x + 8 : v.x + v.w / 2 + 4,
        y: v.y + 8,
        w: v.w / 2 - 12,
        h: v.h - 16
      });
    }
    function aimInfo() {
      if (!playerTurn() || g.paused) return null;
      const d = g.duel, p = d.player;
      const long = S().longAim;
      const key = `${p.x}|${p.y}|${p.angle}|${p.power}|${long ? d.wind : "x"}|${d.terrain.version}`;
      if (!g.aimCache || g.aimCache.key !== key) {
        const res = simulateShot(d.terrain, d.tanks, p, p.angle, p.power, long ? d.wind : 0, {
          record: 4,
          maxTime: long ? 9 : 0.84
        });
        g.aimCache = {
          key,
          path: res.path
        };
      }
      return {
        path: g.aimCache.path,
        long,
        muzzle: muzzle(p, p.angle),
        angle: p.angle,
        power: p.power,
        boost: g.boost,
        color: TANKS.hero.glow
      };
    }
    g.canAim = (x, y) => {
      if (!playerTurn() || g.paused) return false;
      const v = cam.view;
      if (y < v.y || y > v.y + v.h) return false;
      const mode = S().controls;
      if (mode === "moveLeft") return x >= v.x + v.w / 2;
      if (mode === "moveRight") return x <= v.x + v.w / 2;
      return true;
    };
    g.render = () => {
      const d = g.duel;
      const showAim = playerTurn();
      renderer.draw({
        cam,
        duel: d,
        time: g.time,
        looks: g.looks,
        shells: [
          ...g.shells.values()
        ],
        particles,
        floaters: g.floaters,
        craters: g.craters,
        aim: showAim ? aimInfo() : null,
        trail: showAim && d ? d.lastTrail[0] : null,
        boost: g.boost,
        hero: g.hero,
        world,
        turnTank: d && d.phase === "aim" ? d.current : null,
        showTurnMarker: g.state === "duel",
        flash: g.flash,
        flashColor: g.flashColor,
        vignette: g.timeScale < 1 ? 1 : 0
      });
      if (g.tut && g.tut.step === "drag") updateHand();
    };
    g.measure = (dt) => {
      if (S().quality !== "auto") return;
      const pf = g.perf;
      pf.frames++;
      pf.time += dt;
      if (pf.time < 2) return;
      const avg = pf.time / pf.frames;
      pf.frames = 0;
      pf.time = 0;
      if (avg > 1 / 45 && pf.level > 0) {
        pf.level--;
        particles.setAmount(pf.level === 1 ? 0.6 : 0.3);
        renderer.setQuality(pf.level === 1 ? "medium" : "low");
        g.layout();
      } else if (avg < 1 / 58 && pf.level < 2 && particles.amount < 1) {
        particles.setAmount(Math.min(1, particles.amount + 0.1));
      }
    };
    g.applySkin = () => {
      const h = heroLook(store.data.cosmetics.equipped);
      g.hero = {
        ...TANKS.hero,
        body: h.body,
        bodyDark: h.bodyDark,
        glow: h.glow,
        barrelShape: h.barrelShape,
        topper: h.topper
      };
      g.heroTrail = h.trail;
      g.heroBoom = h.boom;
    };
    g.applySkin();
    g.setControls = () => {
      g.layout();
    };
    g.setNoClock = (v) => {
      if (g.duel) {
        g.duel.clockOn = g.duel.info.clock && !v;
        if (v && g.duel.info.clock) g.helped = true;
      }
    };
    g.setLongAim = (v) => {
      if (v && g.state === "duel") g.helped = true;
      g.aimCache = null;
    };
    g.setAutopilot = (v) => {
      g.autopilot = !!v;
      return g.autopilot;
    };
    return g;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/BOOMRIDGE/src/main.js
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
      onNext: () => game.next(),
      onAgain: () => game.restart(),
      onResume: () => game.resume(),
      onRestart: () => game.restart(),
      onMenu: () => game.toMenu(),
      getSettings: () => ({ ...store.data.settings }),
      onSetting: (key, value) => {
        store.data.settings[key] = value;
        if (key === "music" || key === "sfx") audio.setVolumes(store.data.settings.music, store.data.settings.sfx);
        if (key === "quality") {
          renderer.setQuality(value === "auto" ? "high" : value);
          game.layout();
        }
        if (key === "lang") {
          setLanguage(resolveLanguage(value, platformLang));
          controls.setLabels();
        }
        if (key === "controls") game.setControls();
        if (key === "noClock") game.setNoClock(value);
        if (key === "longAim") game.setLongAim(value);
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
      // phase 2: shop, wardrobe, missions, chest
      save: () => store.data,
      onUpgrade: (id) => {
        const ok = buyUpgrade(store.data, id);
        if (ok) {
          sfx.buy();
          store.save(0);
        }
        return ok;
      },
      onSpecial: (id) => {
        const ok = buySpecial(store.data, id);
        if (ok) {
          sfx.buy();
          store.save(0);
        }
        return ok;
      },
      onBuySkin: (id) => {
        const ok = buy(store.data, id);
        if (ok) {
          equip(store.data, id);
          game.applySkin();
          sfx.buy();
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
      markSeen: (key) => {
        if (!store.data.seen[key]) {
          store.data.seen[key] = true;
          store.save();
        }
      },
      ensureMissions: () => ensureMissions(store.data),
      onOpenChest: (after) => {
        const res = openChest(store.data);
        if (!res) return;
        sfx.chest();
        if (res.kind === "skin") {
        }
        store.save(0);
        screens.chest(res, after);
      },
      onMode: (mode, opts) => game.playMode(mode, opts),
      onSecondChance: () => game.acceptSecondChance(),
      onDecline: () => game.declineSecondChance(),
      onDouble: () => game.doubleCoins(),
      today: () => utcDay(),
      onStar: (i) => sfx.star(i),
      onCoinTick: () => sfx.coin(),
      onLevelUp: () => sfx.levelUp()
    });
    const hud = createHud(app, { onPause: () => game.togglePause() });
    const controls = createControls(app, {
      onAnyPress: () => audio.unlock(),
      onDrive: (dir) => game.drive(dir),
      onFine: (what, d) => game.fine(what, d),
      onFire: () => game.fire(),
      onWeapon: (id) => game.selectWeapon(id)
    });
    controls.setLabels();
    const camera = createCamera();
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
      camera,
      particles,
      screens,
      hud,
      controls,
      isTouch,
      reducedMotion,
      autopilot: !platform.isPlayables && params.get("autopilot") === "1"
    });
    createInput(app, {
      onAnyPress: () => audio.unlock(),
      canAim: (x, y) => game.canAim(x, y),
      onAim: (dx, dy, d) => game.aimDrag(dx, dy, d),
      onAimEnd: (moved) => game.aimEnd(moved),
      wheelActive: () => game.state === "duel" && !game.paused,
      onFine: (what, d) => game.fine(what, d),
      onDrive: (dir) => game.drive(dir),
      onFire: () => game.fire(),
      onSlot: (i) => game.slot(i),
      onPause: () => {
        if (screens.current === "settings" && game.state === "duel") {
          screens.pause();
          return;
        }
        game.togglePause();
      },
      onRestart: () => {
        if (game.state === "duel" || game.state === "over") game.restart();
      },
      onEnter: () => screens.primary()?.click(),
      inMenu: () => !!screens.current
    });
    const resize = () => {
      renderer.resize();
      game.layout();
    };
    new ResizeObserver(resize).observe(app);
    window.addEventListener("resize", resize);
    renderer.resize();
    // TODO SDK: Pause: YouTube pausiert – Spielschleife, Musik und Zeichnen anhalten
    platform.onPause(() => game.sdkPause());
    // TODO SDK: Weiter: YouTube setzt fort – Spiel wieder starten
    platform.onResume(() => game.sdkResume());
    if (streak) game.pendingToast = t("streak.toast", { d: streak.day, n: streak.coins });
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
            controls.setLabels();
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
      window.__boomridge = debugApi = {
        game,
        platform,
        store,
        renderer,
        audio,
        camera,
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
