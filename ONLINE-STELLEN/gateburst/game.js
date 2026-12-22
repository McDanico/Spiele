// Gebündelt aus src/ für die YouTube-Playables-Abgabe (nicht verschleiert).
// Alle Stellen für das YouTube SDK sind mit "TODO SDK" markiert.
"use strict";
(() => {
  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/platform/youtube.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/platform/platform.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/render/palette.js
  var ARMY = {
    own: "#39f3ff",
    ownLight: "#d8fdff",
    ownDark: "#0a6b7a",
    enemy: "#ff8a1f",
    enemyLight: "#ffd2a0",
    enemyDark: "#8a3200",
    helmet: "#ff4d1a",
    shield: "#ffc46b",
    trap: "#ff2b55",
    gold: "#ffe14d",
    white: "#ffffff",
    ink: "#0b0420",
    // figure details (13.12.2026: bigger, tougher figures)
    cape: "#0a4f8a",
    blade: "#eefcff",
    horn: "#f3e2bd",
    steel: "#4a4e68",
    steelLight: "#8d93b8",
    wood: "#6b3410",
    eye: "#fff36b",
    face: "#2a0a06",
    giant: "#d23a1a",
    giantArmor: "#3a0f1c",
    hpBack: "#2a0a14",
    hp: "#ff3b3b"
  };
  var WORLD_COLORS = {
    night: {
      name: "NIGHT BASTION",
      bg: "#090b2a",
      bg2: "#151a52",
      floor: "#1b1f63",
      edge: "#a36bff",
      edge2: "#6d3bff",
      wall: "#221a5c",
      wallTop: "#3a2e8a"
    },
    acid: {
      name: "ACID YARD",
      bg: "#04140c",
      bg2: "#0a2a18",
      floor: "#0e3a22",
      edge: "#b6ff3a",
      edge2: "#5ccf1f",
      wall: "#103022",
      wallTop: "#1d5236"
    },
    rose: {
      name: "ROSE SPIRE",
      bg: "#170622",
      bg2: "#2c0c3e",
      floor: "#3a1050",
      edge: "#ff3dc8",
      edge2: "#c21f9a",
      wall: "#2e0b40",
      wallTop: "#55186e"
    }
  };
  var GATE_COLORS = {
    normal: "#39f3ff",
    hot: "#ffffff",
    trap: "#ff2b55",
    closed: "#5a5a80",
    value: "#ffe14d"
  };
  var SKIN_BODY = {
    std: [
      "#ffffff",
      "#8fe9ff",
      "#39f3ff"
    ],
    mint: [
      "#eafff6",
      "#7dffc8",
      "#2fe0a0"
    ],
    lilac: [
      "#f4ecff",
      "#c3a2ff",
      "#8a5cff"
    ],
    sun: [
      "#fffbe0",
      "#ffe14d",
      "#ffc21f"
    ],
    candy: [
      "#ffeef8",
      "#ff9ad6",
      "#ff4fb0"
    ],
    lime: [
      "#f6ffe0",
      "#c6ff5a",
      "#8adf1f"
    ],
    night: [
      "#8a92c8",
      "#2a2f6a",
      "#6b7cff"
    ],
    crimson: [
      "#ffd8e0",
      "#ff5a7a",
      "#d2163e"
    ],
    chrome: [
      "#ffffff",
      "#b8c0d8",
      "#6a7494"
    ],
    gold: [
      "#fff6c8",
      "#ffd23f",
      "#c28a10"
    ],
    shadow: [
      "#4a4a5a",
      "#121218",
      "#39f3ff"
    ]
  };
  var SKIN_TRAIL = {
    std: "#39f3ff",
    white: "#ffffff",
    mint: "#7dffc8",
    gold: "#ffe14d",
    pink: "#ff5fd8",
    violet: "#a87dff",
    lime: "#b6ff3a",
    rainbow: "rainbow"
  };
  var RAINBOW = [
    "#ff3b6b",
    "#ffd21f",
    "#7dff6a",
    "#39f3ff",
    "#a87dff"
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
  var MEDAL_COLORS = [
    "#555577",
    "#d08a4a",
    "#cfd6e6",
    "#ffd23f"
  ];
  var LADDER = {
    me: "#39f3ff",
    record: "#ffe14d",
    fallen: "#6a6a8a",
    rivals: {
      pip: "#9dff5a",
      rex: "#b98cff",
      titan: "#ff4f6d",
      daily: "#f0f0ff"
    }
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/meta/cosmetics.js
  var item = (id, slot, rarity, data = {}) => ({
    id,
    slot,
    rarity,
    ...data
  });
  var BODY_RARITY = {
    std: "common",
    mint: "common",
    lilac: "common",
    sun: "rare",
    candy: "rare",
    lime: "rare",
    night: "epic",
    crimson: "epic",
    chrome: "epic",
    shadow: "legendary",
    gold: "legendary"
  };
  var TRAIL_RARITY = {
    std: "common",
    white: "common",
    mint: "common",
    gold: "rare",
    pink: "rare",
    violet: "epic",
    lime: "epic",
    rainbow: "legendary"
  };
  var BODIES = Object.keys(SKIN_BODY).map((k) => item("c_" + k, "body", BODY_RARITY[k] || "common", {
    key: k
  }));
  var FLAGS = [
    item("f_none", "flag", "common", {
      code: null
    }),
    ...Object.keys(NATIONS).map((code2) => item("f_" + code2, "flag", "rare", {
      code: code2
    }))
  ];
  var TRAILS = Object.keys(SKIN_TRAIL).map((k) => item("t_" + k, "trail", TRAIL_RARITY[k] || "common", {
    key: k
  }));
  var ITEMS = [
    ...BODIES,
    ...FLAGS,
    ...TRAILS
  ];
  var BY_ID = Object.fromEntries(ITEMS.map((i) => [
    i.id,
    i
  ]));
  var SLOTS = [
    "body",
    "flag",
    "trail"
  ];
  var DEFAULTS = {
    body: "c_std",
    flag: "f_none",
    trail: "t_std"
  };
  var LEVEL_UNLOCKS = [
    "t_white",
    "c_mint",
    "f_de",
    "c_lilac",
    "t_mint",
    "f_at",
    "f_ch",
    "c_sun",
    "t_gold",
    "f_fr",
    "f_it",
    "c_candy",
    "t_pink",
    "f_es",
    "f_nl",
    "c_lime",
    "f_pl",
    "f_ua",
    "c_night",
    "t_violet",
    "f_be",
    "f_ie",
    "f_se",
    "c_crimson",
    "t_lime",
    "c_chrome",
    "c_shadow",
    "c_gold",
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
  function randomUnowned(c, rnd = Math.random) {
    const left = ITEMS.filter((i) => !c.owned.includes(i.id));
    if (!left.length) return null;
    return left[Math.floor(rnd() * left.length)].id;
  }
  function skinLook(c) {
    const eq = c?.equipped || DEFAULTS;
    const body = BY_ID[eq.body] || BY_ID.c_std, flag = BY_ID[eq.flag] || BY_ID.f_none, trail = BY_ID[eq.trail] || BY_ID.t_std;
    return {
      body: SKIN_BODY[body.key],
      flag: flag.code ? NATIONS[flag.code] : null,
      trail: SKIN_TRAIL[trail.key]
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/meta/save.js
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
        autoBurst: false,
        lang: "auto",
        quality: "auto",
        debug: false
      },
      best: {
        kills: 0,
        wave: 0
      },
      stats: {
        runs: 0,
        kills: 0,
        bursts: 0,
        bestBurst: 0,
        giants: 0,
        playTime: 0
      },
      tutorial: {
        done: false
      },
      counters: {
        runs: 0
      },
      // phase 2: rewards
      coins: 0,
      profile: {
        xp: 0
      },
      workshop: {
        fire: 0,
        gates: 0,
        wall: 0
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
      seen: {},
      // phase 3: competition (only on this device)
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
        wave: 0,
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
    out.best.kills = Math.max(0, Math.floor(out.best.kills));
    out.best.wave = Math.max(0, Math.floor(out.best.wave));
    if (!CONTROL_MODES.includes(out.settings.controls)) out.settings.controls = "anywhere";
    for (const k of [
      "music",
      "sfx"
    ]) out.settings[k] = Math.max(0, Math.min(1, out.settings[k]));
    out.coins = Math.max(0, Math.floor(out.coins));
    out.profile.xp = Math.max(0, Math.floor(out.profile.xp));
    for (const k of Object.keys(out.workshop)) out.workshop[k] = Math.max(0, Math.min(10, Math.floor(Number(out.workshop[k]) || 0)));
    ensureCosmetics(out.cosmetics);
    if (!Array.isArray(out.missions.list)) out.missions.list = [];
    out.rival.tier = Math.max(0, Math.min(2, Math.floor(out.rival.tier)));
    out.rival.beaten = [
      0,
      1,
      2
    ].map((i) => Math.max(0, Math.floor(Number(out.rival.beaten[i]) || 0)));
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
    st.kills += r.kills;
    st.bursts += r.bursts || 0;
    st.bestBurst = Math.max(st.bestBurst, r.bestBurst || 0);
    st.giants += r.giants || 0;
    st.playTime += r.time || 0;
    save.counters.runs++;
    const newBest = !r.daily && r.kills > save.best.kills;
    const newWave = !r.daily && r.wave > save.best.wave;
    if (newBest) save.best.kills = r.kills;
    if (newWave) save.best.wave = r.wave;
    if (r.wave >= 3) save.tutorial.done = true;
    return {
      newBest,
      newWave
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/i18n/de.js
  var de_default = {
    "title.play": "SPIELEN",
    "title.best": "Rekord: {n} Gegner \xB7 Welle {w}",
    "title.first": "Schie\xDF durch die Tore. Mach eine Armee draus!",
    "title.keys": "Maus oder \u2190\u2192 = fahren \xB7 Esc = Pause",
    "hud.wave": "WELLE {n}",
    "hud.kills": "Gegner",
    "hud.wall": "Mauer",
    "hud.burst": "BURST",
    "banner.wave": "WELLE {n}",
    "banner.boss": "RIESE!",
    "banner.gates": "ALLE TORE OFFEN!",
    "banner.trap": "FALLENTOR!",
    "banner.clear": "WELLE GESCHAFFT!",
    "banner.giantDown": "RIESE BESIEGT!",
    "banner.record": "NEUER REKORD!",
    "world.night": "NIGHT BASTION",
    "world.acid": "ACID YARD",
    "world.rose": "ROSE SPIRE",
    "pop.empty": "LEER",
    "pop.full": "VOLL",
    "tut.drag": "ZIEHEN",
    "tut.tap": "TIPPEN",
    "tut.click": "KLICK",
    "tut.move": "FAHREN",
    "cards.title": "W\xE4hle eine Karte",
    "card.double.name": "Doppelrohr",
    "card.double.text": "Die Kanone feuert 1 Soldaten mehr pro Schuss.",
    "card.rapid.name": "Schnellfeuer",
    "card.rapid.text": "Feuerrate +25 %.",
    "card.wide.name": "Weite Tore",
    "card.wide.text": "Tore werden 25 % breiter.",
    "card.upgrade.name": "Aufwertung",
    "card.upgrade.text": "Alle \xD72-Tore werden zu \xD73-Toren.",
    "card.mortar.name": "M\xF6rtel",
    "card.mortar.text": "Die Mauer heilt sofort um 30 %.",
    "card.supply.name": "Vorrat",
    "card.supply.text": "Zu jeder Welle st\xFCrmen aus jedem Tor 8 Soldaten los.",
    "card.rush.name": "Sturmlauf",
    "card.rush.text": "Deine Soldaten laufen 30 % schneller.",
    "card.armor.name": "Panzermauer",
    "card.armor.text": "Die Mauer wird 25 % st\xE4rker.",
    "card.level": "Stufe {n}",
    "pause": "Pause",
    "pause.title": "PAUSE",
    "pause.resume": "WEITER",
    "pause.restart": "Neu starten",
    "pause.settings": "Einstellungen",
    "pause.menu": "Men\xFC",
    "over.title": "DIE MAUER IST GEFALLEN",
    "over.kills": "Gegner besiegt",
    "over.wave": "Welle {n}",
    "over.best": "Rekord: {n}",
    "over.record": "NEUER REKORD!",
    "over.again": "NOCHMAL",
    "over.menu": "Men\xFC",
    "over.bigBurst": "Gr\xF6\xDFte Armee",
    "over.time": "Zeit",
    "over.tip.1": "Schie\xDF durch das Tor mit der gr\xF6\xDFten Zahl.",
    "over.tip.2": "Ziel auf die Seite, von der die meisten Gegner kommen.",
    "over.tip.3": "Rote Tore sind Fallen: Dort verpufft dein Schuss.",
    "over.tip.4": "Gegner durchgekommen? Fahr die Kanone unter sie.",
    "over.tip.5": "Bleib an einem Tor: Deine Trupps verschmelzen zu einer riesigen Armee.",
    "set.title": "Einstellungen",
    "set.music": "Musik",
    "set.sfx": "Effekte",
    "set.controls": "Touch-Steuerung",
    "set.ctl.anywhere": "\xDCberall",
    "set.ctl.moveLeft": "Bewegen links",
    "set.ctl.moveRight": "Bewegen rechts",
    "set.autoBurst": "Auto-Ausl\xF6sen",
    "set.autoBurstNote": "Tore l\xF6sen aus, wenn Gegner nah kommen (nie Fallentore)",
    "set.shake": "Wackeln",
    "set.haptics": "Vibration",
    "set.lang": "Sprache",
    "lang.auto": "Auto",
    "set.quality": "Grafik",
    "set.q.auto": "Auto",
    "set.q.high": "Hoch",
    "set.q.medium": "Mittel",
    "set.q.low": "Niedrig",
    "set.debug": "Testpanel",
    "set.back": "ZUR\xDCCK",
    on: "An",
    off: "Aus",
    nocanvas: "Dein Browser kann dieses Spiel nicht zeichnen.",
    // phase 2: new cards
    "card.slayer.name": "Riesent\xF6ter",
    "card.slayer.text": "Deine Soldaten treffen Riesen doppelt so hart.",
    "card.volley.name": "Salve",
    "card.volley.text": "Jeder 4. Schuss ist ein Dreifachschuss.",
    "card.proof.name": "Fallenschutz",
    "card.proof.text": "Rote Tore lassen deinen Schuss unver\xE4ndert durch.",
    "card.magnet.name": "Weitblick",
    "card.magnet.text": "Deine Trupps finden Gegner aus 50 % mehr Entfernung.",
    "card.frost.name": "Frost",
    "card.frost.text": "Alle Gegner laufen 10 % langsamer.",
    "card.golden.name": "Goldtor",
    "card.golden.text": "Jede Welle wird das beste Tor eine Stufe st\xE4rker.",
    "card.repair.name": "Flickwerk",
    "card.repair.text": "Nach jeder Welle heilt die Mauer um 4 %.",
    "card.breaker.name": "Schildbrecher",
    "card.breaker.text": "Schildtr\xE4ger brauchen nur 2 Soldaten statt 3.",
    "card.thorns.name": "Stachelmauer",
    "card.thorns.text": "Gegner an der Mauer richten 20 % weniger Schaden an.",
    "card.ricochet.name": "Abpraller",
    "card.ricochet.text": "Sch\xFCsse neben die Tore prallen ins n\xE4chste Tor.",
    "card.rally.name": "Kampfgeist",
    "card.rally.text": "Jeder deiner Soldaten k\xE4mpft 25 % st\xE4rker.",
    "card.reinforce.name": "Verst\xE4rkung",
    "card.reinforce.text": "Kommt ein Riese, st\xFCrmen aus jedem Tor 30 Soldaten.",
    "card.chains.name": "Riesenfessel",
    "card.chains.text": "Riesen laufen 30 % langsamer.",
    "card.bounty.name": "Kopfgeld",
    "card.bounty.text": "Jeder besiegte Riese heilt die Mauer um 15 %.",
    "card.laststand.name": "Letztes Gefecht",
    "card.laststand.text": "F\xE4llt die Mauer unter 25 %, heilt sie einmal um 40 %.",
    "card.greed.name": "Goldgier",
    "card.greed.text": "30 % mehr M\xFCnzen in dieser Runde.",
    // phase 2: menus and rewards
    "menu.shop": "Werkstatt",
    "menu.deck": "Karten",
    "menu.wardrobe": "Garderobe",
    "menu.tasks": "Aufgaben",
    "menu.trophies": "Troph\xE4en",
    back: "ZUR\xDCCK",
    lvl: "Level {n}",
    xp: "+{n} XP",
    coins: "{n} M\xFCnzen",
    "shop.title": "Werkstatt",
    "shop.note": "Gilt in jeder Runde. M\xFCnzen gibt es f\xFCr besiegte Gegner, Wellen, Aufgaben und Level.",
    "shop.fire.name": "Feuerrate",
    "shop.fire.text": "+3 % Sch\xFCsse pro Stufe",
    "shop.gates.name": "Torkraft",
    "shop.gates.text": "+3 % Chance pro Stufe, dass ein Tor eine Stufe st\xE4rker ist",
    "shop.wall.name": "Mauer",
    "shop.wall.text": "+5 % Mauerleben pro Stufe",
    "shop.buy": "Kaufen",
    "shop.max": "Voll",
    "shop.step": "Stufe {n}/10",
    "deck.title": "Kartenstapel",
    "deck.count": "{n} von {m} Karten",
    "deck.locked": "ab Level {n}",
    "deck.note": "Jedes Level bringt eine neue Karte in den Stapel.",
    "wardrobe.title": "Garderobe",
    "wardrobe.note": "Skins gibt es nur durch Level und Kisten. Deine Soldaten bleiben immer cyan.",
    "slot.body": "Kanone",
    "slot.flag": "Fahne",
    "slot.trail": "Sch\xFCsse",
    "locked.level": "ab Level {n}",
    "locked.chest": "aus der Kiste",
    "rarity.common": "gew\xF6hnlich",
    "rarity.rare": "selten",
    "rarity.epic": "episch",
    "rarity.legendary": "legend\xE4r",
    "skin.c_std": "Standard",
    "skin.c_mint": "Minze",
    "skin.c_lilac": "Flieder",
    "skin.c_sun": "Sonne",
    "skin.c_candy": "Bonbon",
    "skin.c_lime": "Limette",
    "skin.c_night": "Nacht",
    "skin.c_crimson": "Karmin",
    "skin.c_chrome": "Chrom",
    "skin.c_gold": "Gold",
    "skin.c_shadow": "Schatten",
    "skin.f_none": "Keine",
    "skin.t_std": "Cyan",
    "skin.t_white": "Wei\xDF",
    "skin.t_mint": "Minze",
    "skin.t_gold": "Gold",
    "skin.t_pink": "Pink",
    "skin.t_violet": "Violett",
    "skin.t_lime": "Limette",
    "skin.t_rainbow": "Regenbogen",
    "tasks.title": "Aufgaben",
    "tasks.new": "Jeden Tag gibt es drei neue Aufgaben.",
    "tasks.done": "Aufgabe geschafft!",
    "task.kills": "Besiege {n} Gegner",
    "task.wave": "Erreiche Welle {n}",
    "task.giants": "Besiege {n} Riesen",
    "task.army": "Bau eine Armee aus {n} Soldaten",
    "task.runs": "Spiele {n} Runden",
    "task.cards": "W\xE4hle {n} Karten",
    "task.clean": "\xDCberstehe {n} Wellen ohne Mauerschaden",
    "streak.title": "Tagesserie",
    "streak.day": "Tag {d}",
    "streak.toast": "Tag {d} der Serie: +{n} M\xFCnzen",
    "chest.open": "KISTE \xD6FFNEN",
    "chest.title": "\xDCberraschungskiste!",
    "chest.pending": "Noch {n} Kiste(n)",
    "chest.next": "Kiste in {n} Runden",
    "trophies.title": "Troph\xE4en",
    "medals.title": "Medaillen pro Welt",
    "medal.0": "\u2014",
    "medal.1": "Bronze",
    "medal.2": "Silber",
    "medal.3": "Gold",
    "medal.hint": "Welt geschafft: Bronze \xB7 mit halber Mauer: Silber \xB7 mit 80 % Mauer: Gold",
    "medal.new": "{m} in {w}!",
    "new.card": "Neue Karte",
    "new.skin": "Neuer Skin",
    "new.ach": "Erfolg",
    "ach.wave10": "Erreiche Welle 10",
    "ach.wave20": "Erreiche Welle 20",
    "ach.wave30": "Erreiche Welle 30",
    "ach.kills10k": "10.000 Gegner besiegt",
    "ach.kills100k": "100.000 Gegner besiegt",
    "ach.kills1m": "1 Million Gegner besiegt",
    "ach.giant1": "Ersten Riesen besiegt",
    "ach.giants25": "25 Riesen besiegt",
    "ach.army250": "Armee aus 250",
    "ach.army1000": "Armee aus 1.000",
    "ach.gold1": "Erste Goldmedaille",
    "ach.gold3": "Gold in allen drei Welten",
    "ach.shop1": "Ein Werkstatt-Teil voll",
    "ach.shopAll": "Werkstatt komplett",
    "ach.deck": "Alle Karten im Stapel",
    "ach.streak7": "7 Tage in Folge gespielt",
    "over.coins": "M\xFCnzen",
    // phase 3: wave ladder, rivals, daily run
    "hud.ladder": "Wellenleiter",
    "title.rival": "Rivale {name} \xB7 kommt bis Welle {w}",
    "title.daily": "TAGESLAUF",
    "title.dailyNew": "Neue Tore heute \xB7 alle Karten",
    "title.dailyBest": "Heute: {n} Gegner \xB7 Welle {w}",
    "rival.pip": "PIP",
    "rival.rex": "REX",
    "rival.titan": "TITAN",
    "rival.daily": "TAGESBOT",
    "banner.rival": "{name} \xDCBERHOLT!",
    "banner.further": "SO WEIT WIE NIE!",
    "banner.daily": "TAGESLAUF",
    "over.waveLabel": "Welle",
    "over.rivalWin": "{name} geschlagen!",
    "over.rivalNext": "N\xE4chster Rivale: {name} \xB7 bis Welle {w}",
    "over.rivalMiss": "{name} kam bis Welle {w}",
    "over.dailyRecord": "BESTWERT HEUTE!",
    "over.dailyBest": "Bester heute: {n}",
    "over.dailyNote": "Z\xE4hlt nicht f\xFCr die Bestenliste \xB7 morgen neue Tore",
    // phase 4: ads (always optional)
    "repair.title": "DIE MAUER F\xC4LLT!",
    "repair.text": "Werbung ansehen und mit halber Mauer weiterk\xE4mpfen?",
    "repair.yes": "MAUER REPARIEREN",
    "repair.no": "Nein danke",
    "banner.repaired": "MAUER REPARIERT!",
    "over.double": "M\xFCnzen verdoppeln",
    "over.doubled": "M\xFCnzen verdoppelt!",
    "ad.none": "Gerade keine Werbung da",
    "ad.label": "Werbung"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/i18n/en.js
  var en_default = {
    "title.play": "PLAY",
    "title.best": "Best: {n} enemies \xB7 wave {w}",
    "title.first": "Shoot through the gates. Build an army!",
    "title.keys": "Mouse or \u2190\u2192 = move \xB7 Esc = pause",
    "hud.wave": "WAVE {n}",
    "hud.kills": "enemies",
    "hud.wall": "wall",
    "hud.burst": "BURST",
    "banner.wave": "WAVE {n}",
    "banner.boss": "GIANT!",
    "banner.gates": "ALL GATES OPEN!",
    "banner.trap": "TRAP GATE!",
    "banner.clear": "WAVE CLEARED!",
    "banner.giantDown": "GIANT DOWN!",
    "banner.record": "NEW RECORD!",
    "world.night": "NIGHT BASTION",
    "world.acid": "ACID YARD",
    "world.rose": "ROSE SPIRE",
    "pop.empty": "EMPTY",
    "pop.full": "FULL",
    "tut.drag": "DRAG",
    "tut.tap": "TAP",
    "tut.click": "CLICK",
    "tut.move": "MOVE",
    "cards.title": "Pick a card",
    "card.double.name": "Double barrel",
    "card.double.text": "The cannon fires 1 more soldier per shot.",
    "card.rapid.name": "Rapid fire",
    "card.rapid.text": "Fire rate +25 %.",
    "card.wide.name": "Wide gates",
    "card.wide.text": "Gates get 25 % wider.",
    "card.upgrade.name": "Upgrade",
    "card.upgrade.text": "All \xD72 gates become \xD73 gates.",
    "card.mortar.name": "Mortar",
    "card.mortar.text": "The wall heals 30 % at once.",
    "card.supply.name": "Supplies",
    "card.supply.text": "Each wave, 8 soldiers storm out of every gate.",
    "card.rush.name": "Rush",
    "card.rush.text": "Your soldiers run 30 % faster.",
    "card.armor.name": "Armored wall",
    "card.armor.text": "The wall gets 25 % stronger.",
    "card.level": "level {n}",
    "pause": "Pause",
    "pause.title": "PAUSE",
    "pause.resume": "RESUME",
    "pause.restart": "Restart",
    "pause.settings": "Settings",
    "pause.menu": "Menu",
    "over.title": "THE WALL FELL",
    "over.kills": "enemies defeated",
    "over.wave": "Wave {n}",
    "over.best": "Best: {n}",
    "over.record": "NEW RECORD!",
    "over.again": "AGAIN",
    "over.menu": "Menu",
    "over.bigBurst": "Biggest army",
    "over.time": "Time",
    "over.tip.1": "Shoot through the gate with the biggest number.",
    "over.tip.2": "Aim at the side most enemies come from.",
    "over.tip.3": "Red gates are traps: your shot is lost there.",
    "over.tip.4": "Enemies that came through? Move the cannon below them.",
    "over.tip.5": "Stay at one gate: your squads merge into a huge army.",
    "set.title": "Settings",
    "set.music": "Music",
    "set.sfx": "Effects",
    "set.controls": "Touch controls",
    "set.ctl.anywhere": "Anywhere",
    "set.ctl.moveLeft": "Move left",
    "set.ctl.moveRight": "Move right",
    "set.autoBurst": "Auto burst",
    "set.autoBurstNote": "Gates burst when enemies come close (never trap gates)",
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
    "set.back": "BACK",
    on: "On",
    off: "Off",
    nocanvas: "Your browser cannot draw this game.",
    // phase 2: new cards
    "card.slayer.name": "Giant slayer",
    "card.slayer.text": "Your soldiers hit giants twice as hard.",
    "card.volley.name": "Volley",
    "card.volley.text": "Every 4th shot is a triple shot.",
    "card.proof.name": "Trap guard",
    "card.proof.text": "Red gates let your shot pass unchanged.",
    "card.magnet.name": "Far sight",
    "card.magnet.text": "Your squads find enemies from 50 % further away.",
    "card.frost.name": "Frost",
    "card.frost.text": "All enemies move 10 % slower.",
    "card.golden.name": "Golden gate",
    "card.golden.text": "Each wave, the best gate gets one step stronger.",
    "card.repair.name": "Patchwork",
    "card.repair.text": "The wall heals 4 % after every wave.",
    "card.breaker.name": "Shield breaker",
    "card.breaker.text": "Shield bearers need only 2 soldiers instead of 3.",
    "card.thorns.name": "Spiked wall",
    "card.thorns.text": "Enemies at the wall deal 20 % less damage.",
    "card.ricochet.name": "Ricochet",
    "card.ricochet.text": "Shots that miss a gate bounce into the nearest one.",
    "card.rally.name": "Fighting spirit",
    "card.rally.text": "Each of your soldiers fights 25 % harder.",
    "card.reinforce.name": "Reinforcements",
    "card.reinforce.text": "When a giant comes, 30 soldiers storm out of every gate.",
    "card.chains.name": "Giant chains",
    "card.chains.text": "Giants move 30 % slower.",
    "card.bounty.name": "Bounty",
    "card.bounty.text": "Every defeated giant heals the wall by 15 %.",
    "card.laststand.name": "Last stand",
    "card.laststand.text": "When the wall drops below 25 %, it heals 40 % once.",
    "card.greed.name": "Gold rush",
    "card.greed.text": "30 % more coins this run.",
    // phase 2: menus and rewards
    "menu.shop": "Workshop",
    "menu.deck": "Cards",
    "menu.wardrobe": "Wardrobe",
    "menu.tasks": "Tasks",
    "menu.trophies": "Trophies",
    back: "BACK",
    lvl: "Level {n}",
    xp: "+{n} XP",
    coins: "{n} coins",
    "shop.title": "Workshop",
    "shop.note": "Works in every run. Coins come from enemies, waves, tasks and levels.",
    "shop.fire.name": "Fire rate",
    "shop.fire.text": "+3 % shots per step",
    "shop.gates.name": "Gate power",
    "shop.gates.text": "+3 % chance per step that a gate is one step stronger",
    "shop.wall.name": "Wall",
    "shop.wall.text": "+5 % wall per step",
    "shop.buy": "Buy",
    "shop.max": "Max",
    "shop.step": "Step {n}/10",
    "deck.title": "Card deck",
    "deck.count": "{n} of {m} cards",
    "deck.locked": "from level {n}",
    "deck.note": "Every level adds a new card to the deck.",
    "wardrobe.title": "Wardrobe",
    "wardrobe.note": "Skins come only from levels and chests. Your soldiers always stay cyan.",
    "slot.body": "Cannon",
    "slot.flag": "Flag",
    "slot.trail": "Shots",
    "locked.level": "from level {n}",
    "locked.chest": "from a chest",
    "rarity.common": "common",
    "rarity.rare": "rare",
    "rarity.epic": "epic",
    "rarity.legendary": "legendary",
    "skin.c_std": "Standard",
    "skin.c_mint": "Mint",
    "skin.c_lilac": "Lilac",
    "skin.c_sun": "Sun",
    "skin.c_candy": "Candy",
    "skin.c_lime": "Lime",
    "skin.c_night": "Night",
    "skin.c_crimson": "Crimson",
    "skin.c_chrome": "Chrome",
    "skin.c_gold": "Gold",
    "skin.c_shadow": "Shadow",
    "skin.f_none": "None",
    "skin.t_std": "Cyan",
    "skin.t_white": "White",
    "skin.t_mint": "Mint",
    "skin.t_gold": "Gold",
    "skin.t_pink": "Pink",
    "skin.t_violet": "Violet",
    "skin.t_lime": "Lime",
    "skin.t_rainbow": "Rainbow",
    "tasks.title": "Tasks",
    "tasks.new": "Three new tasks every day.",
    "tasks.done": "Task done!",
    "task.kills": "Defeat {n} enemies",
    "task.wave": "Reach wave {n}",
    "task.giants": "Defeat {n} giants",
    "task.army": "Build an army of {n} soldiers",
    "task.runs": "Play {n} runs",
    "task.cards": "Pick {n} cards",
    "task.clean": "Survive {n} waves without wall damage",
    "streak.title": "Daily streak",
    "streak.day": "Day {d}",
    "streak.toast": "Day {d} of your streak: +{n} coins",
    "chest.open": "OPEN CHEST",
    "chest.title": "Surprise chest!",
    "chest.pending": "{n} chest(s) left",
    "chest.next": "Chest in {n} runs",
    "trophies.title": "Trophies",
    "medals.title": "Medals per world",
    "medal.0": "\u2014",
    "medal.1": "Bronze",
    "medal.2": "Silver",
    "medal.3": "Gold",
    "medal.hint": "World cleared: bronze \xB7 with half the wall: silver \xB7 with 80 % wall: gold",
    "medal.new": "{m} in {w}!",
    "new.card": "New card",
    "new.skin": "New skin",
    "new.ach": "Achievement",
    "ach.wave10": "Reach wave 10",
    "ach.wave20": "Reach wave 20",
    "ach.wave30": "Reach wave 30",
    "ach.kills10k": "10,000 enemies defeated",
    "ach.kills100k": "100,000 enemies defeated",
    "ach.kills1m": "1 million enemies defeated",
    "ach.giant1": "First giant defeated",
    "ach.giants25": "25 giants defeated",
    "ach.army250": "Army of 250",
    "ach.army1000": "Army of 1,000",
    "ach.gold1": "First gold medal",
    "ach.gold3": "Gold in all three worlds",
    "ach.shop1": "One workshop part maxed",
    "ach.shopAll": "Workshop complete",
    "ach.deck": "All cards in the deck",
    "ach.streak7": "Played 7 days in a row",
    "over.coins": "coins",
    // phase 3: wave ladder, rivals, daily run
    "hud.ladder": "Wave ladder",
    "title.rival": "Rival {name} \xB7 makes it to wave {w}",
    "title.daily": "DAILY RUN",
    "title.dailyNew": "New gates today \xB7 all cards",
    "title.dailyBest": "Today: {n} enemies \xB7 wave {w}",
    "rival.pip": "PIP",
    "rival.rex": "REX",
    "rival.titan": "TITAN",
    "rival.daily": "DAILY BOT",
    "banner.rival": "{name} PASSED!",
    "banner.further": "FURTHER THAN EVER!",
    "banner.daily": "DAILY RUN",
    "over.waveLabel": "Wave",
    "over.rivalWin": "You beat {name}!",
    "over.rivalNext": "Next rival: {name} \xB7 up to wave {w}",
    "over.rivalMiss": "{name} made it to wave {w}",
    "over.dailyRecord": "BEST TODAY!",
    "over.dailyBest": "Best today: {n}",
    "over.dailyNote": "Not on the leaderboard \xB7 new gates tomorrow",
    // phase 4: ads (always optional)
    "repair.title": "THE WALL IS FALLING!",
    "repair.text": "Watch an ad and fight on with half a wall?",
    "repair.yes": "REPAIR THE WALL",
    "repair.no": "No thanks",
    "banner.repaired": "WALL REPAIRED!",
    "over.double": "Double coins",
    "over.doubled": "Coins doubled!",
    "ad.none": "No ad right now",
    "ad.label": "Ad"
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/i18n/i18n.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/core/data.js
  var FIELD = {
    w: 100,
    top: -20,
    bottom: 172,
    spawnY: -14,
    wallY: 70,
    wallHalf: 3,
    gateHalf: 8.5,
    gateX: [
      19,
      50,
      81
    ],
    frontY: 64,
    ownWallY: 162,
    cannonY: 154,
    cannonMin: 7,
    cannonMax: 93
  };
  var FUNNEL = {
    neckY: 16,
    neckHalf: 17,
    openY: 54
  };
  var funnelHalf = (y) => {
    if (y <= FUNNEL.neckY) return FUNNEL.neckHalf;
    if (y >= FUNNEL.openY) return 50;
    return FUNNEL.neckHalf + (50 - FUNNEL.neckHalf) * (y - FUNNEL.neckY) / (FUNNEL.openY - FUNNEL.neckY);
  };
  var CANNON = {
    speed: 190,
    fireRate: 10,
    shotSpeed: 150
  };
  var GATE = {
    widthFx: 0.25,
    // values rolled at the start of every wave (w = weight)
    values: [
      {
        op: "mul",
        n: 2,
        w: 38
      },
      {
        op: "mul",
        n: 3,
        w: 30
      },
      {
        op: "add",
        n: 3,
        w: 16
      },
      {
        op: "mul",
        n: 5,
        w: 16
      }
    ],
    traps: [
      {
        op: "sub",
        n: 1
      },
      {
        op: "div",
        n: 2
      }
    ],
    trapFrom: 3,
    trapChance: 0.8,
    // fair waves (feedback: sometimes many enemies, but only small multipliers): the wave size
    // follows the best usable gate by luck (×3 and +3: normal wave, ×5: up to 15 % more;
    // workshop and cards don't count). Together with: the trap never takes the only ×3+ gate.
    fair: {
      ref: 3,
      exp: 0.8,
      min: 0.75,
      max: 1.15,
      add: 3
    }
  };
  var BURST = {
    speed: 34,
    seek: 45,
    merge: true,
    join: 8,
    bigMoment: 100,
    moments: [
      100,
      250,
      500,
      1e3,
      2500
    ]
  };
  var CLASH = {
    base: 30,
    perRadius: 16
  };
  var WALL = {
    hp: 140,
    safeWaves: 2,
    safeMin: 12
  };
  var ENEMY = {
    grunt: {
      hp: 1,
      dmg: 1,
      speed: 1,
      from: 1
    },
    shield: {
      hp: 3,
      dmg: 3,
      speed: 0.85,
      from: 3
    },
    runner: {
      hp: 1,
      dmg: 1,
      speed: 2,
      from: 4
    },
    giant: {
      hp: 0,
      dmg: 70,
      speed: 0.5,
      from: 5
    }
  };
  var WAVES = {
    breakTime: 3,
    cardEvery: 3,
    warnTime: 2,
    growth: 1.14,
    base: 165,
    tutorialBase: 30,
    speedBase: 9.5,
    speedMax: 14,
    speedK: 7,
    spawnMin: 7,
    spawnMax: 15,
    bossFrom: 5,
    bossEvery: 5,
    worldEvery: 10,
    giantBase: 300,
    giantGrowth: 1.7
  };
  var CARDS = [
    {
      id: "double",
      max: 2,
      lv: 1
    },
    {
      id: "rapid",
      max: 4,
      lv: 1
    },
    {
      id: "wide",
      max: 3,
      lv: 1
    },
    {
      id: "upgrade",
      max: 1,
      lv: 1
    },
    {
      id: "mortar",
      max: 99,
      lv: 1
    },
    {
      id: "supply",
      max: 3,
      lv: 1
    },
    {
      id: "rush",
      max: 2,
      lv: 1
    },
    {
      id: "armor",
      max: 2,
      lv: 1
    },
    {
      id: "slayer",
      max: 2,
      lv: 2
    },
    {
      id: "volley",
      max: 2,
      lv: 3
    },
    {
      id: "proof",
      max: 1,
      lv: 4
    },
    {
      id: "magnet",
      max: 2,
      lv: 5
    },
    {
      id: "frost",
      max: 2,
      lv: 6
    },
    {
      id: "golden",
      max: 1,
      lv: 7
    },
    {
      id: "repair",
      max: 3,
      lv: 8
    },
    {
      id: "breaker",
      max: 1,
      lv: 9
    },
    {
      id: "thorns",
      max: 2,
      lv: 10
    },
    {
      id: "ricochet",
      max: 1,
      lv: 11
    },
    {
      id: "rally",
      max: 2,
      lv: 12
    },
    {
      id: "reinforce",
      max: 1,
      lv: 13
    },
    {
      id: "chains",
      max: 1,
      lv: 14
    },
    {
      id: "bounty",
      max: 1,
      lv: 15
    },
    {
      id: "laststand",
      max: 1,
      lv: 16
    },
    {
      id: "greed",
      max: 2,
      lv: 17
    }
  ];
  var CARD_FX = {
    double: 1,
    rapid: 0.25,
    wide: 0.25,
    mortar: 0.3,
    supply: 8,
    rush: 0.3,
    armor: 0.25,
    slayer: 1,
    volley: 4,
    proof: 1,
    magnet: 0.5,
    frost: 0.1,
    repair: 0.04,
    breaker: 1,
    thorns: 0.2,
    rally: 0.25,
    reinforce: 30,
    chains: 0.3,
    bounty: 0.15,
    laststand: 0.4,
    greed: 0.3
  };
  var CARD_CORE = [
    "double",
    "rapid",
    "golden",
    "volley"
  ];
  var startDeck = () => CARDS.filter((c) => c.lv <= 1).map((c) => c.id);
  var deckForLevel = (level) => CARDS.filter((c) => c.lv <= level).map((c) => c.id);
  var WORKSHOP = {
    max: 10,
    items: [
      "fire",
      "gates",
      "wall"
    ],
    fx: {
      fire: 0.03,
      gates: 0.03,
      wall: 0.05
    },
    cost: {
      base: 200,
      growth: 1.45
    }
  };
  var META = {
    coinsPerKill: 1 / 45,
    coinsPerWave: 5,
    xpPerKill: 1 / 72,
    xpPerWave: 10,
    xpLevel: {
      base: 400,
      per: 250
    },
    levelCoins: 50,
    chestEvery: 5,
    chest: {
      coins: 150,
      perWave: 10,
      xp: 120
    },
    streakCoins: [
      40,
      50,
      60,
      80,
      100,
      120,
      400
    ],
    medalWall: [
      0.5,
      0.8
    ]
  };
  var RIVALS = {
    tiers: [
      {
        id: "pip",
        wave: 7,
        coins: 150
      },
      {
        id: "rex",
        wave: 12,
        coins: 300
      },
      {
        id: "titan",
        wave: 18,
        coins: 500
      }
    ],
    // seconds after the start when wave w begins (index w), middle of the bot runs
    pace: [
      0,
      2,
      12,
      22,
      34,
      47,
      66,
      81,
      95,
      108,
      122,
      139,
      155,
      172,
      185,
      201,
      225,
      243,
      262,
      281,
      303,
      330,
      357,
      383,
      405
    ],
    later: 22
  };
  var DAILY = {
    bot: "casual",
    handicap: 1,
    min: 6,
    max: 15
  };
  var ADS = {
    every: 3,
    firstAfter: 120,
    repairShare: 0.5,
    offerTime: 6
  };
  var MASS = {
    budget: 300,
    perGroup: 45,
    figure: 7.2
  };
  var radiusOf = (count, giant = false) => giant ? 6.5 : Math.min(20, 1.15 * Math.sqrt(Math.max(1, count)) + 0.9);
  function speedOfWave(w) {
    const k = 1 - Math.exp(-(w - 1) / WAVES.speedK);
    return WAVES.speedBase + (WAVES.speedMax - WAVES.speedBase) * k;
  }
  function enemiesInWave(w, tutorial = false) {
    const base = tutorial && w === 1 ? WAVES.tutorialBase : WAVES.base;
    return Math.round(base * Math.pow(WAVES.growth, w - 1));
  }
  var isBossWave = (w) => w >= WAVES.bossFrom && (w - WAVES.bossFrom) % WAVES.bossEvery === 0;
  function giantHp(w) {
    const k = Math.max(0, Math.floor((w - WAVES.bossFrom) / WAVES.bossEvery));
    return Math.round(WAVES.giantBase * Math.pow(WAVES.giantGrowth, k));
  }
  function mixOfWave(w) {
    const shield = w >= ENEMY.shield.from ? Math.min(0.3, 0.1 + 0.02 * (w - ENEMY.shield.from)) : 0;
    const runner = w >= ENEMY.runner.from ? Math.min(0.3, 0.1 + 0.02 * (w - ENEMY.runner.from)) : 0;
    return {
      shield,
      runner
    };
  }
  var WORLDS = [
    "night",
    "acid",
    "rose"
  ];
  var worldOfWave = (w) => WORLDS[Math.floor((w - 1) / WAVES.worldEvery) % WORLDS.length];
  function applyGate(value, n) {
    switch (value.op) {
      case "mul":
        return n * value.n;
      case "add":
        return n > 0 ? n + value.n : 0;
      case "sub":
        return Math.max(0, n - value.n);
      case "div":
        return Math.floor(n / value.n);
      default:
        return n;
    }
  }
  function betterValue(v) {
    if (v.op === "mul") return {
      op: "mul",
      n: v.n < 3 ? 3 : v.n < 5 ? 5 : v.n < 8 ? 8 : v.n
    };
    if (v.op === "add") return {
      op: "add",
      n: v.n < 5 ? 5 : v.n < 8 ? 8 : v.n
    };
    return v;
  }
  var valueLabel = (v) => ({
    mul: "\xD7",
    add: "+",
    sub: "\u2212",
    div: "\xF7"
  })[v.op] + v.n;

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/render/renderer.js
  var GOLDEN = 2.399963;
  var DISPLAY = "'Lilita One', 'Arial Black', sans-serif";
  var ORDER_CACHE = /* @__PURE__ */ new Map();
  function orderFor(k) {
    let o = ORDER_CACHE.get(k);
    if (o) return o;
    o = [];
    for (let i = 0; i < k; i++) {
      const a = i * GOLDEN, rr = Math.sqrt((i + 0.5) / k);
      o.push({
        dx: Math.cos(a) * rr,
        dy: Math.sin(a) * rr,
        ph: i * 1.7 % 6.28
      });
    }
    o.sort((p, q) => p.dy - q.dy);
    if (ORDER_CACHE.size > 400) ORDER_CACHE.clear();
    ORDER_CACHE.set(k, o);
    return o;
  }
  var shortNumber = (n) => {
    n = Math.ceil(n);
    if (n >= 1e5) return Math.round(n / 1e3) + "k";
    if (n >= 1e4) return (n / 1e3).toFixed(1).replace(".0", "") + "k";
    return String(n);
  };
  function createRenderer(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no 2d canvas");
    let W = 0, H = 0, dpr = 1, quality = "high";
    const v = {
      s: 4,
      cx: 0,
      oy: 0,
      landscape: false,
      fieldL: 0,
      fieldR: 0,
      topY: -40
    };
    let world = "night", bg = null, bgKey = "", oldBg = null, worldFade = 0;
    let sprites = null, spriteKey = "";
    let vignette = null;
    const face = {
      mood: "idle",
      moodT: 0,
      recoil: 0,
      look: 0,
      blink: 2,
      jump: 0
    };
    const persp = (y) => 0.8 + 0.2 * Math.max(0, Math.min(1, (y - v.topY) / (FIELD.bottom - v.topY)));
    const X = (x, y) => v.cx + (x - 50) * v.s * persp(y);
    const Y = (y) => v.oy + y * v.s;
    const S = (y) => v.s * persp(y);
    function resize() {
      const r = canvas.getBoundingClientRect();
      const cw = Math.max(1, Math.round(r.width)), ch = Math.round(r.height);
      if (ch <= 0) return false;
      const maxDpr = quality === "high" ? 2 : quality === "medium" ? 1.5 : 1;
      const nd = Math.min(maxDpr, window.devicePixelRatio || 1);
      if (cw === W && ch === H && nd === dpr) return true;
      W = cw;
      H = ch;
      dpr = nd;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      layout();
      return true;
    }
    function layout() {
      const wide = W > H * 1.2;
      const hud = wide ? 0 : Math.min(56, H * 0.09);
      const top = wide ? -6 : FIELD.top;
      v.s = Math.max(0.5, Math.min(W / 100, (H - hud) / (FIELD.bottom - top)));
      v.cx = W / 2;
      v.oy = H - 4 - FIELD.bottom * v.s;
      v.topY = Math.min(FIELD.top, -v.oy / v.s);
      v.landscape = W > 100 * v.s + 40;
      v.fieldL = v.cx - 50 * v.s;
      v.fieldR = v.cx + 50 * v.s;
      bgKey = "";
      spriteKey = "";
      vignette = null;
    }
    function buildBackground(name) {
      const C = WORLD_COLORS[name];
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(W * dpr));
      c.height = Math.max(1, Math.round(H * dpr));
      const g = c.getContext("2d");
      g.scale(dpr, dpr);
      const grad = g.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, C.bg);
      grad.addColorStop(0.5, C.bg2);
      grad.addColorStop(1, C.bg);
      g.fillStyle = grad;
      g.fillRect(0, 0, W, H);
      g.fillStyle = C.floor;
      g.globalAlpha = 0.55;
      g.beginPath();
      g.moveTo(X(0, v.topY), Y(v.topY));
      g.lineTo(X(100, v.topY), Y(v.topY));
      g.lineTo(X(100, FIELD.bottom), Y(FIELD.bottom));
      g.lineTo(X(0, FIELD.bottom), Y(FIELD.bottom));
      g.fill();
      g.globalAlpha = 1;
      g.strokeStyle = C.edge;
      g.lineWidth = 1;
      g.globalAlpha = 0.16;
      for (let x = 0; x <= 100; x += 10) {
        g.beginPath();
        g.moveTo(X(x, v.topY), Y(v.topY));
        g.lineTo(X(x, FIELD.bottom), Y(FIELD.bottom));
        g.stroke();
      }
      for (let y = Math.ceil(v.topY / 10) * 10; y <= FIELD.bottom; y += 10) {
        g.beginPath();
        g.moveTo(X(0, y), Y(y));
        g.lineTo(X(100, y), Y(y));
        g.stroke();
      }
      g.globalAlpha = 0.5;
      g.lineWidth = 3;
      for (const x of [
        0,
        100
      ]) {
        g.beginPath();
        g.moveTo(X(x, v.topY), Y(v.topY));
        g.lineTo(X(x, FIELD.bottom), Y(FIELD.bottom));
        g.stroke();
      }
      g.globalAlpha = 1;
      const fy = [];
      for (let y = v.topY; y <= FUNNEL.openY + 0.01; y += 2) fy.push(y);
      for (const side of [
        -1,
        1
      ]) {
        g.fillStyle = C.bg;
        g.globalAlpha = 0.88;
        g.beginPath();
        g.moveTo(X(side < 0 ? 0 : 100, v.topY), Y(v.topY));
        for (const y of fy) g.lineTo(X(50 + side * funnelHalf(y), y), Y(y));
        g.lineTo(X(side < 0 ? 0 : 100, FUNNEL.openY), Y(FUNNEL.openY));
        g.closePath();
        g.fill();
        g.globalAlpha = 1;
        for (const [a, w] of [
          [
            0.3,
            7
          ],
          [
            0.95,
            2.5
          ]
        ]) {
          g.globalAlpha = a;
          g.strokeStyle = C.edge;
          g.lineWidth = w;
          g.beginPath();
          fy.forEach((y, i) => (i ? g.lineTo : g.moveTo).call(g, X(50 + side * funnelHalf(y), y), Y(y)));
          g.stroke();
        }
        g.globalAlpha = 1;
        g.fillStyle = C.edge2;
        for (let y = Math.ceil(v.topY / 12) * 12; y < FUNNEL.openY; y += 12) {
          const px = X(50 + side * funnelHalf(y), y), py = Y(y), ps = Math.max(3, v.s * 1.3 * persp(y));
          g.fillRect(px - ps / 2, py - ps * 2, ps, ps * 2);
        }
      }
      const fog = g.createLinearGradient(0, 0, 0, Y(10));
      fog.addColorStop(0, C.bg);
      fog.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = fog;
      g.fillRect(0, 0, W, Y(10));
      if (v.landscape) {
        for (const side of [
          -1,
          1
        ]) {
          const x0 = side < 0 ? 0 : v.fieldR + 6, x1 = side < 0 ? v.fieldL - 6 : W;
          const sg = g.createLinearGradient(x0, 0, x1, 0);
          sg.addColorStop(side < 0 ? 0 : 1, "rgba(0,0,0,0.55)");
          sg.addColorStop(side < 0 ? 1 : 0, "rgba(0,0,0,0.1)");
          g.fillStyle = sg;
          g.fillRect(x0, 0, x1 - x0, H);
          g.strokeStyle = C.edge;
          for (let i = 1; i < 7; i++) {
            const px = side < 0 ? x1 - i * (x1 - x0) / 7 : x0 + i * (x1 - x0) / 7;
            g.globalAlpha = 0.25 - i * 0.03;
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(px, H);
            g.lineTo(px + side * i * 6, H * 0.15);
            g.stroke();
            g.globalAlpha = 0.35 - i * 0.04;
            g.fillStyle = C.edge;
            g.fillRect(px + side * i * 6 - 3, H * 0.15 - 3, 6, 6);
          }
          g.globalAlpha = 1;
        }
      }
      return c;
    }
    function glowSprite(size, painter, glow, color) {
      const pad3 = Math.ceil(size * 0.6);
      const c = document.createElement("canvas");
      const px = Math.ceil((size + pad3 * 2) * dpr);
      c.width = c.height = px;
      const g = c.getContext("2d");
      g.scale(dpr, dpr);
      g.translate(size / 2 + pad3, size / 2 + pad3);
      if (glow) {
        g.shadowColor = color;
        g.shadowBlur = size * 0.45;
      }
      painter(g, size / 10);
      g.shadowBlur = 0;
      painter(g, size / 10, true);
      return {
        c,
        size: size + pad3 * 2
      };
    }
    const TAU = Math.PI * 2;
    const P = ARMY;
    const pen = (g, u) => {
      g.lineWidth = 0.42 * u;
      g.strokeStyle = P.ink;
      g.lineJoin = "round";
      g.lineCap = "round";
    };
    const part = (g, second, fill, path) => {
      g.fillStyle = fill;
      g.beginPath();
      path();
      g.fill();
      if (second) g.stroke();
    };
    const ownFig = (g, u, second, frame) => {
      pen(g, u);
      const st = frame ? 0.5 * u : 0;
      part(g, second, P.ownDark, () => {
        g.rect(-1.9 * u, 2 * u + st, 1.4 * u, 2.8 * u - st);
        g.rect(0.5 * u, 2 * u + 0.5 * u - st, 1.4 * u, 2.3 * u + st);
      });
      part(g, second, P.cape, () => {
        g.moveTo(-2.4 * u, -1.3 * u);
        g.lineTo(2.4 * u, -1.3 * u);
        g.lineTo(2.9 * u + (frame ? 0.4 : -0.2) * u, 3.4 * u);
        g.quadraticCurveTo(0, 4.1 * u, -2.9 * u + (frame ? 0.4 : -0.2) * u, 3.4 * u);
        g.closePath();
      });
      if (second) {
        g.strokeStyle = P.own;
        g.globalAlpha = 0.6;
        g.beginPath();
        g.moveTo(0, -0.8 * u);
        g.lineTo(0, 3.2 * u);
        g.stroke();
        g.globalAlpha = 1;
        g.strokeStyle = P.ink;
      }
      part(g, second, P.own, () => {
        g.ellipse(-2.5 * u, -1.1 * u, 1.4 * u, 1.05 * u, 0, 0, TAU);
      });
      part(g, second, P.own, () => {
        g.ellipse(2.5 * u, -1.1 * u, 1.4 * u, 1.05 * u, 0, 0, TAU);
      });
      g.save();
      g.translate(3.1 * u, -0.1 * u);
      g.rotate(frame ? 1.05 : 0.18);
      part(g, second, P.blade, () => {
        g.moveTo(-0.5 * u, -0.4 * u);
        g.lineTo(-0.5 * u, -4.6 * u);
        g.lineTo(0, -5.6 * u);
        g.lineTo(0.5 * u, -4.6 * u);
        g.lineTo(0.5 * u, -0.4 * u);
        g.closePath();
      });
      part(g, second, P.gold, () => {
        g.rect(-1.3 * u, -0.6 * u, 2.6 * u, 0.75 * u);
      });
      g.restore();
      part(g, second, P.ownDark, () => g.arc(-3.3 * u, 0.9 * u, 2.2 * u, 0, TAU));
      part(g, second, P.own, () => g.arc(-3.3 * u, 0.9 * u, 1.45 * u, 0, TAU));
      part(g, second, P.ownLight, () => g.arc(-3.3 * u, 0.9 * u, 0.55 * u, 0, TAU));
      part(g, second, P.own, () => g.arc(0, -2.9 * u, 1.95 * u, 0, TAU));
      if (second) {
        g.fillStyle = P.ownLight;
        g.beginPath();
        g.arc(-0.6 * u, -3.5 * u, 0.6 * u, 0, TAU);
        g.fill();
      }
      part(g, second, P.gold, () => {
        g.moveTo(-0.55 * u, -3.9 * u);
        g.quadraticCurveTo(-0.7 * u, -6.1 * u, 1.9 * u, -5.9 * u);
        g.quadraticCurveTo(0.7 * u, -5.1 * u, 0.55 * u, -3.9 * u);
        g.closePath();
      });
    };
    const brute = (g, u, second, frame, weapon = "club", c = {}) => {
      pen(g, u);
      const body = c.body || P.enemy, dark = c.dark || P.enemyDark, helm = c.helm || P.helmet;
      const st = frame ? 0.55 * u : 0;
      part(g, second, dark, () => {
        g.rect(-2.1 * u, 2.2 * u, 1.6 * u, 2.6 * u - st);
        g.rect(0.5 * u, 2.2 * u, 1.6 * u, 2.05 * u + st);
      });
      if (weapon === "club" || weapon === "hammer") {
        g.save();
        g.translate(-3.1 * u, 0.5 * u);
        g.rotate(frame ? -1 : -0.25);
        part(g, second, P.wood, () => g.rect(-0.42 * u, -4.4 * u, 0.84 * u, 4.8 * u));
        if (weapon === "hammer") part(g, second, P.steel, () => g.rect(-2 * u, -6.2 * u, 4 * u, 2.2 * u));
        else {
          part(g, second, P.steel, () => g.ellipse(0, -4.7 * u, 1.2 * u, 1.5 * u, 0, 0, TAU));
          if (second) {
            g.fillStyle = P.steelLight;
            for (const [sx, sy] of [
              [
                -1.5,
                -4.7
              ],
              [
                1.5,
                -4.7
              ],
              [
                0,
                -6.5
              ]
            ]) {
              g.beginPath();
              g.arc(sx * u, sy * u, 0.42 * u, 0, TAU);
              g.fill();
            }
          }
        }
        g.restore();
      }
      part(g, second, body, () => {
        g.moveTo(-3.5 * u, -1.7 * u);
        g.lineTo(3.5 * u, -1.7 * u);
        g.lineTo(2.5 * u, 2.9 * u);
        g.lineTo(-2.5 * u, 2.9 * u);
        g.closePath();
      });
      if (second) {
        g.fillStyle = dark;
        g.globalAlpha = 0.55;
        g.beginPath();
        g.moveTo(-1.8 * u, -1.2 * u);
        g.lineTo(1.8 * u, -1.2 * u);
        g.lineTo(1.2 * u, 1.2 * u);
        g.lineTo(-1.2 * u, 1.2 * u);
        g.closePath();
        g.fill();
        g.globalAlpha = 1;
      }
      part(g, second, dark, () => g.rect(-2.6 * u, 1.7 * u, 5.2 * u, 0.85 * u));
      part(g, second, P.horn, () => {
        g.moveTo(-3.3 * u, -1.5 * u);
        g.lineTo(-4.5 * u, -3.1 * u);
        g.lineTo(-2.3 * u, -1.9 * u);
        g.closePath();
        g.moveTo(3.3 * u, -1.5 * u);
        g.lineTo(4.5 * u, -3.1 * u);
        g.lineTo(2.3 * u, -1.9 * u);
        g.closePath();
      });
      if (weapon === "blades") {
        for (const sx of [
          -1,
          1
        ]) {
          g.save();
          g.translate(sx * 3.2 * u, 0.6 * u);
          g.rotate(sx * (frame ? 0.9 : 0.35));
          part(g, second, P.blade, () => {
            g.moveTo(-0.35 * u, 0);
            g.quadraticCurveTo(sx * 1.6 * u, -2.4 * u, 0.2 * u * sx, -4.4 * u);
            g.lineTo(0.35 * u, 0);
            g.closePath();
          });
          g.restore();
        }
      }
      part(g, second, helm, () => g.arc(0, -3.1 * u, 2.05 * u, 0, TAU));
      part(g, second, P.horn, () => {
        g.moveTo(-1.5 * u, -4 * u);
        g.quadraticCurveTo(-3.9 * u, -4.4 * u, -3.4 * u, -6.7 * u);
        g.quadraticCurveTo(-2.7 * u, -4.9 * u, -0.7 * u, -4.8 * u);
        g.closePath();
        g.moveTo(1.5 * u, -4 * u);
        g.quadraticCurveTo(3.9 * u, -4.4 * u, 3.4 * u, -6.7 * u);
        g.quadraticCurveTo(2.7 * u, -4.9 * u, 0.7 * u, -4.8 * u);
        g.closePath();
      });
      part(g, second, P.face, () => {
        g.moveTo(-1.5 * u, -3.7 * u);
        g.lineTo(1.5 * u, -3.7 * u);
        g.lineTo(1.1 * u, -1.6 * u);
        g.lineTo(-1.1 * u, -1.6 * u);
        g.closePath();
      });
      g.fillStyle = P.eye;
      g.beginPath();
      g.moveTo(-1.25 * u, -3.25 * u);
      g.lineTo(-0.25 * u, -2.85 * u);
      g.lineTo(-1.15 * u, -2.6 * u);
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(1.25 * u, -3.25 * u);
      g.lineTo(0.25 * u, -2.85 * u);
      g.lineTo(1.15 * u, -2.6 * u);
      g.closePath();
      g.fill();
      if (second) {
        g.fillStyle = P.horn;
        for (const tx of [
          -0.6,
          0,
          0.6
        ]) {
          g.beginPath();
          g.moveTo((tx - 0.22) * u, -1.75 * u);
          g.lineTo(tx * u, -2.2 * u);
          g.lineTo((tx + 0.22) * u, -1.75 * u);
          g.fill();
        }
      }
    };
    const gruntFig = (g, u, second, frame) => brute(g, u, second, frame, "club");
    const shieldFig = (g, u, second, frame) => {
      brute(g, u, second, frame, "none");
      pen(g, u);
      part(g, second, P.steel, () => {
        g.roundRect ? g.roundRect(-3.4 * u, -1.3 * u, 6.8 * u, 6.3 * u, 0.9 * u) : g.rect(-3.4 * u, -1.3 * u, 6.8 * u, 6.3 * u);
      });
      if (second) {
        g.strokeStyle = P.enemy;
        g.lineWidth = 0.5 * u;
        g.beginPath();
        g.roundRect ? g.roundRect(-2.8 * u, -0.7 * u, 5.6 * u, 5.1 * u, 0.6 * u) : g.rect(-2.8 * u, -0.7 * u, 5.6 * u, 5.1 * u);
        g.stroke();
        g.fillStyle = P.horn;
        g.beginPath();
        g.arc(0, 1.4 * u, 1.35 * u, 0, TAU);
        g.fill();
        g.fillRect(-0.8 * u, 2.2 * u, 1.6 * u, 0.9 * u);
        g.fillStyle = P.ink;
        g.beginPath();
        g.arc(-0.5 * u, 1.3 * u, 0.36 * u, 0, TAU);
        g.arc(0.5 * u, 1.3 * u, 0.36 * u, 0, TAU);
        g.fill();
        g.fillStyle = P.steelLight;
        for (const [rx, ry] of [
          [
            -2.6,
            -0.5
          ],
          [
            2.6,
            -0.5
          ],
          [
            -2.6,
            4.2
          ],
          [
            2.6,
            4.2
          ]
        ]) {
          g.beginPath();
          g.arc(rx * u, ry * u, 0.3 * u, 0, TAU);
          g.fill();
        }
      }
    };
    const runnerFig = (g, u, second, frame) => {
      if (second) {
        g.strokeStyle = P.enemyLight;
        g.lineWidth = 0.45 * u;
        g.globalAlpha = 0.65;
        for (const x of [
          -2.2,
          0,
          2.2
        ]) {
          g.beginPath();
          g.moveTo(x * u, -7 * u);
          g.lineTo(x * u, -9.6 * u);
          g.stroke();
        }
        g.globalAlpha = 1;
      }
      g.save();
      g.rotate(frame ? 0.16 : 0.06);
      g.scale(0.86, 1);
      brute(g, u, second, frame, "blades", {
        body: P.helmet,
        helm: P.enemyDark
      });
      g.restore();
    };
    const dot = (g, u) => {
      g.fillStyle = P.ownLight;
      g.beginPath();
      g.arc(0, 0, 2.4 * u, 0, TAU);
      g.fill();
    };
    function shadowSprite(color) {
      const c = document.createElement("canvas");
      c.width = 64;
      c.height = 32;
      const g = c.getContext("2d");
      const rg = g.createRadialGradient(32, 16, 2, 32, 16, 32);
      rg.addColorStop(0, color);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = rg;
      g.setTransform(1, 0, 0, 0.5, 0, 8);
      g.fillRect(0, 0, 64, 64);
      return c;
    }
    function blobSprite(color) {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const g = c.getContext("2d");
      const rg = g.createRadialGradient(64, 64, 4, 64, 64, 64);
      rg.addColorStop(0, "#ffffff");
      rg.addColorStop(0.25, color);
      rg.addColorStop(0.7, color + "88");
      rg.addColorStop(1, color + "00");
      g.fillStyle = rg;
      g.fillRect(0, 0, 128, 128);
      return c;
    }
    let skin = {
      body: SKIN_BODY.std,
      flag: null,
      trail: SKIN_TRAIL.std
    };
    function shotSprites(f) {
      const cols = skin.trail === "rainbow" ? RAINBOW : [
        skin.trail || ARMY.own
      ];
      const shotDot = (c) => (g, u, crisp) => {
        g.fillStyle = c;
        g.beginPath();
        g.arc(0, 0, 2.6 * u, 0, TAU);
        g.fill();
        if (crisp) {
          g.fillStyle = P.ownLight;
          g.beginPath();
          g.arc(0, 0, 1.1 * u, 0, TAU);
          g.fill();
        }
      };
      return cols.map((c) => glowSprite(f * 0.25, shotDot(c), true, c));
    }
    function buildSprites() {
      const f = Math.max(12, MASS.figure * v.s);
      const two = (size, fig, color) => [
        0,
        1
      ].map((fr) => glowSprite(size, (g, u, s2) => fig(g, u, s2, fr), true, color));
      const [own0, own1] = two(f, ownFig, ARMY.own);
      const [grunt0, grunt1] = two(f, gruntFig, ARMY.enemy);
      const [shield0, shield1] = two(f * 1.05, shieldFig, ARMY.enemy);
      const [runner0, runner1] = two(f, runnerFig, ARMY.enemy);
      sprites = {
        f,
        own0,
        own1,
        grunt0,
        grunt1,
        shield0,
        shield1,
        runner0,
        runner1,
        shot: glowSprite(f * 0.25, dot, true, ARMY.own),
        shots: shotSprites(f),
        shadowOwn: shadowSprite("rgba(57,243,255,0.55)"),
        shadowEnemy: shadowSprite("rgba(255,138,31,0.5)"),
        blobOwn: blobSprite(ARMY.own),
        blobEnemy: blobSprite(ARMY.enemy)
      };
    }
    function buildVignette() {
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(W / 2));
      c.height = Math.max(1, Math.round(H / 2));
      const g = c.getContext("2d");
      const rg = g.createRadialGradient(c.width / 2, c.height / 2, Math.min(c.width, c.height) * 0.3, c.width / 2, c.height / 2, Math.max(c.width, c.height) * 0.72);
      rg.addColorStop(0, "rgba(255,0,40,0)");
      rg.addColorStop(1, "rgba(255,20,60,0.75)");
      g.fillStyle = rg;
      g.fillRect(0, 0, c.width, c.height);
      return c;
    }
    function drawSprite(sp, x, y, scale = 1) {
      const w = sp.size * scale;
      ctx.drawImage(sp.c, x - w / 2, y - w / 2, w, w);
    }
    let noText = false;
    function label(text, x, y, size, color = "#fff", outline = ARMY.ink) {
      if (noText) return;
      ctx.font = `${Math.round(size)}px ${DISPLAY}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = Math.max(2, size * 0.2);
      ctx.strokeStyle = outline;
      ctx.strokeText(text, x, y);
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
    }
    function drawSquad(q, side, cap, t2) {
      const n = Math.ceil(q.n);
      if (n <= 0) return;
      const sc = persp(q.y);
      const k = Math.min(n, cap);
      const fw = sprites.f / v.s;
      const Rw = Math.max(q.r, Math.sqrt(k) * fw * 0.33);
      const lift = side === "enemy" && q.state === "front" ? fw * 0.85 : 0;
      const cx = X(q.x, q.y - lift), cy = Y(q.y - lift), R = Rw * v.s * sc;
      const sh = side === "own" ? sprites.shadowOwn : sprites.shadowEnemy;
      ctx.drawImage(sh, cx - R * 1.4, cy - R * 0.5 + sprites.f * 0.35 * sc, R * 2.8, R * 1.3);
      const kind = side === "own" ? "own" : sprites[q.type + "0"] ? q.type : "grunt";
      if (k < n) {
        const b = side === "own" ? sprites.blobOwn : sprites.blobEnemy;
        ctx.globalAlpha = 0.8;
        ctx.drawImage(b, cx - R * 1.3, cy - R * 1.05, R * 2.6, R * 2.1);
        ctx.globalAlpha = 1;
      }
      const o = orderFor(k);
      const walk = q.fight ? 15 : 8;
      const dir = side === "own" ? -1 : 1;
      for (const p of o) {
        const ph = t2 * walk + p.ph;
        const s1 = Math.sin(ph);
        const bob = Math.abs(s1) * 0.7 * v.s * sc;
        const lunge = q.fight ? s1 * 0.9 * v.s * sc * dir : 0;
        drawSprite(sprites[kind + (s1 > 0 ? 1 : 0)], cx + p.dx * R, cy + p.dy * R * 0.7 - bob + lunge, sc);
      }
      if (n >= 10 || k < n && n >= 6) {
        const size = Math.max(13, Math.min(38, (10 + Math.sqrt(n) * 0.9) * v.s * 0.3)) * (q.big ? 1.25 : 1);
        label(shortNumber(n), cx, cy - R * 0.7 - sprites.f * 0.55 * sc - size * 0.4, size, side === "own" ? ARMY.ownLight : ARMY.enemyLight);
      }
    }
    function drawGiant(e, t2) {
      const sc = persp(e.y);
      const u = v.s * sc * 1.9;
      const stomp = Math.abs(Math.sin(t2 * 4));
      const x = X(e.x, e.y), y = Y(e.y) - stomp * 0.25 * u;
      ctx.drawImage(sprites.shadowEnemy, x - 7 * u, y + 3.6 * u + stomp * 0.25 * u, 14 * u, 4.5 * u);
      ctx.save();
      ctx.translate(x, y);
      ctx.shadowColor = ARMY.trap;
      ctx.shadowBlur = 3 * u;
      const frame = Math.sin(t2 * 4) > 0 ? 1 : 0;
      brute(ctx, u, false, frame, "hammer", {
        body: ARMY.giant,
        dark: ARMY.giantArmor,
        helm: ARMY.giantArmor
      });
      ctx.shadowBlur = 0;
      brute(ctx, u, true, frame, "hammer", {
        body: ARMY.giant,
        dark: ARMY.giantArmor,
        helm: ARMY.giantArmor
      });
      ctx.fillStyle = ARMY.gold;
      ctx.strokeStyle = ARMY.ink;
      ctx.lineWidth = 0.3 * u;
      ctx.beginPath();
      ctx.moveTo(-1.6 * u, -4.6 * u);
      for (let i = 0; i <= 4; i++) ctx.lineTo((-1.6 + i * 0.8) * u, (i % 2 ? -5.4 : -6.6) * u);
      ctx.lineTo(1.6 * u, -4.6 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      const bw = 12 * u, bh = Math.max(5, 0.9 * u), by = y - 9.5 * u;
      const share = e.hpMax ? Math.max(0, e.hp / e.hpMax) : 1;
      ctx.fillStyle = ARMY.hpBack;
      ctx.fillRect(x - bw / 2, by, bw, bh);
      ctx.fillStyle = ARMY.hp;
      ctx.fillRect(x - bw / 2, by, bw * share, bh);
      ctx.strokeStyle = ARMY.ink;
      ctx.lineWidth = 2;
      ctx.strokeRect(x - bw / 2, by, bw, bh);
      label(shortNumber(e.hp), x, by - Math.max(12, 2.2 * u), Math.max(16, 3.2 * u), ARMY.gold);
    }
    function drawWall(run, hot, t2) {
      const C = WORLD_COLORS[world];
      const y0 = FIELD.wallY - FIELD.wallHalf, y1 = FIELD.wallY + FIELD.wallHalf;
      const segs = [];
      let x = 0;
      const gh = run.gateHalf ? run.gateHalf() : FIELD.gateHalf;
      for (const g of run.gates) {
        segs.push([
          x,
          g.x - gh - 1.5
        ]);
        x = g.x + gh + 1.5;
      }
      segs.push([
        x,
        100
      ]);
      for (const [a, b] of segs) {
        ctx.fillStyle = C.wallTop;
        quad(a, y0, b, y0, b, FIELD.wallY, a, FIELD.wallY);
        ctx.fillStyle = C.wall;
        quad(a, FIELD.wallY, b, FIELD.wallY, b, y1, a, y1);
        ctx.strokeStyle = C.edge;
        ctx.lineWidth = Math.max(2, v.s * 0.55);
        ctx.beginPath();
        ctx.moveTo(X(a, FIELD.wallY), Y(FIELD.wallY));
        ctx.lineTo(X(b, FIELD.wallY), Y(FIELD.wallY));
        ctx.stroke();
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = Math.max(4, v.s * 1.4);
        ctx.beginPath();
        ctx.moveTo(X(a, FIELD.wallY), Y(FIELD.wallY));
        ctx.lineTo(X(b, FIELD.wallY), Y(FIELD.wallY));
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      for (const g of run.gates) drawGate(run, g, g.i === hot, t2);
    }
    function quad(x1, y1, x2, y2, x3, y3, x4, y4) {
      ctx.beginPath();
      ctx.moveTo(X(x1, y1), Y(y1));
      ctx.lineTo(X(x2, y2), Y(y2));
      ctx.lineTo(X(x3, y3), Y(y3));
      ctx.lineTo(X(x4, y4), Y(y4));
      ctx.closePath();
      ctx.fill();
    }
    function drawGate(run, g, hot, t2) {
      const gh = run.gateHalf ? run.gateHalf() : FIELD.gateHalf;
      const yTop = FIELD.wallY - 8, yBot = FIELD.wallY + FIELD.wallHalf;
      const xl = g.x - gh, xr = g.x + gh;
      const col = !g.open ? GATE_COLORS.closed : g.trap ? GATE_COLORS.trap : GATE_COLORS.normal;
      const blink = g.flash > 0.2 ? Math.sin(t2 * 30) > 0 ? 1 : 0.2 : 0;
      const glow = g.flash > 0 ? 1 : 0;
      const pulse = g.open && !g.trap ? 0.5 + 0.5 * Math.sin(t2 * 5 + g.i) : 0;
      const px0 = X(xl, yBot), px1 = X(xr, yBot), py0 = Y(yTop), py1 = Y(yBot);
      const grad = ctx.createLinearGradient(0, py0, 0, py1);
      grad.addColorStop(0, col + (g.open ? glow ? "88" : "55" : "22"));
      grad.addColorStop(1, col + (g.open ? glow ? "ff" : "cc" : "44"));
      ctx.fillStyle = grad;
      ctx.fillRect(px0, py0, px1 - px0, py1 - py0);
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(2.5, v.s * (hot ? 1 : 0.7));
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.moveTo(px0, py1);
      ctx.lineTo(px0, py0);
      ctx.lineTo(px1, py0);
      ctx.lineTo(px1, py1);
      ctx.stroke();
      ctx.globalAlpha = 0.25 + 0.2 * pulse + 0.35 * glow + 0.5 * blink;
      ctx.lineWidth = Math.max(6, v.s * 2.4);
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (!g.open) {
        ctx.strokeStyle = "#8888aa";
        ctx.lineWidth = Math.max(2, v.s * 0.6);
        ctx.beginPath();
        for (let i = 1; i < 5; i++) {
          const xx = px0 + (px1 - px0) * i / 5;
          ctx.moveTo(xx, py0);
          ctx.lineTo(xx, py1);
        }
        ctx.stroke();
        return;
      }
      const vs = Math.max(16, v.s * 6.4);
      label(valueLabel(g.value), (px0 + px1) / 2, py0 + (py1 - py0) * 0.5, vs * (1 + glow * 0.1), g.trap ? "#ffd0d8" : GATE_COLORS.value);
      if (hot) {
        const cx = (px0 + px1) / 2, fs = Math.max(12, v.s * 3.6);
        const ay = Y(FIELD.wallY + 6) + Math.sin(t2 * 8) * 2;
        ctx.fillStyle = g.trap ? GATE_COLORS.trap : "#ffffff";
        ctx.beginPath();
        ctx.moveTo(cx, ay - fs * 0.4);
        ctx.lineTo(cx + fs * 0.5, ay + fs * 0.15);
        ctx.lineTo(cx - fs * 0.5, ay + fs * 0.15);
        ctx.closePath();
        ctx.fill();
      }
    }
    function drawOwnWall(run, t2) {
      const y0 = FIELD.ownWallY + 1, y1 = FIELD.bottom;
      const k = run.wall / run.wallMax;
      const col = k > 0.5 ? ARMY.own : k > 0.25 ? ARMY.gold : ARMY.trap;
      ctx.fillStyle = WORLD_COLORS[world].wall;
      quad(0, y0, 100, y0, 100, y1, 0, y1);
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(2, v.s * 0.6);
      ctx.globalAlpha = 0.5 + 0.5 * k;
      ctx.beginPath();
      ctx.moveTo(X(0, y0), Y(y0));
      ctx.lineTo(X(100, y0), Y(y0));
      ctx.stroke();
      ctx.globalAlpha = 0.25 * (0.5 + k);
      ctx.lineWidth = Math.max(6, v.s * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (k < 0.5) {
        ctx.strokeStyle = "rgba(0,0,0,0.6)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 6 * (1 - k); i++) {
          const cx = 8 + i * 37 % 86;
          ctx.moveTo(X(cx, y0), Y(y0));
          ctx.lineTo(X(cx + 3, y0 + 3), Y(y0 + 3));
          ctx.lineTo(X(cx + 1, y1), Y(y1));
        }
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(255,255,255,0.25)";
      ctx.lineWidth = Math.max(2, v.s * 0.5);
      const ry = FIELD.cannonY + 4;
      ctx.beginPath();
      ctx.moveTo(X(FIELD.cannonMin - 3, ry), Y(ry));
      ctx.lineTo(X(FIELD.cannonMax + 3, ry), Y(ry));
      ctx.stroke();
    }
    function drawCannon(run, aimX, t2, dt) {
      face.recoil = Math.max(0, face.recoil - dt * 9);
      face.jump = Math.max(0, face.jump - dt * 2.2);
      face.moodT -= dt;
      if (face.moodT <= 0 && face.mood !== "sad") face.mood = "idle";
      face.blink -= dt;
      if (face.blink < -0.12) face.blink = 2 + Math.random() * 3;
      const k = run.wall / run.wallMax;
      const sweat = k <= 0.25 && run.phase !== "over";
      const u = v.s * persp(FIELD.cannonY) * 1.05;
      const x = X(run.cannon.x, FIELD.cannonY);
      const jumpY = -Math.sin(face.jump * Math.PI) * 4 * u;
      const y = Y(FIELD.cannonY) + jumpY;
      const sq = face.recoil * 0.14;
      const cheer = face.mood === "cheer";
      ctx.save();
      ctx.translate(x, y);
      ctx.drawImage(sprites.shadowOwn, -9 * u, 2.5 * u - jumpY, 18 * u, 6 * u);
      ctx.fillStyle = "#1a1440";
      ctx.strokeStyle = ARMY.own;
      ctx.lineWidth = Math.max(1.5, 0.45 * u);
      for (const wx of [
        -4,
        4
      ]) {
        ctx.beginPath();
        ctx.arc(wx * u, 3.2 * u, 1.9 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.scale(1 + sq, 1 - sq);
      ctx.save();
      ctx.translate(0, -3 * u);
      ctx.rotate(cheer ? Math.sin(t2 * 18) * 0.12 : 0);
      const bl = (6.8 - face.recoil * 1.8 + (cheer ? 1.5 : 0)) * u;
      const bg2 = ctx.createLinearGradient(-2.2 * u, 0, 2.2 * u, 0);
      bg2.addColorStop(0, skin.body[1]);
      bg2.addColorStop(0.5, skin.body[0]);
      bg2.addColorStop(1, skin.body[1]);
      ctx.fillStyle = bg2;
      ctx.strokeStyle = ARMY.ink;
      ctx.lineWidth = Math.max(1.5, 0.5 * u);
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(-2.2 * u, -bl, 4.4 * u, bl, 1.2 * u) : ctx.rect(-2.2 * u, -bl, 4.4 * u, bl);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = skin.body[2];
      ctx.fillRect(-2.6 * u, -bl - 0.4 * u, 5.2 * u, 1.4 * u);
      ctx.restore();
      if (skin.flag) {
        const [o, ...cols] = skin.flag;
        const fx = 3.6 * u, fy = -12.5 * u, fw = 6 * u, fh = 4 * u;
        const wave = Math.sin(t2 * 6) * 0.6 * u;
        ctx.strokeStyle = ARMY.ink;
        ctx.lineWidth = Math.max(1.5, 0.45 * u);
        ctx.beginPath();
        ctx.moveTo(fx, -1 * u);
        ctx.lineTo(fx, fy);
        ctx.stroke();
        cols.forEach((c, i) => {
          ctx.fillStyle = c;
          if (o === "h") ctx.fillRect(fx, fy + i * fh / cols.length + wave * (i % 2 ? 0.3 : 0), fw, fh / cols.length + 0.5);
          else ctx.fillRect(fx + i * fw / cols.length, fy + wave * 0.3 * i, fw / cols.length + 0.5, fh);
        });
        ctx.strokeRect(fx, fy, fw, fh);
      }
      const body = ctx.createLinearGradient(0, -5 * u, 0, 3 * u);
      body.addColorStop(0, skin.body[0]);
      body.addColorStop(1, skin.body[1]);
      ctx.fillStyle = body;
      ctx.strokeStyle = ARMY.ink;
      ctx.lineWidth = Math.max(1.5, 0.55 * u);
      ctx.beginPath();
      ctx.ellipse(0, -0.5 * u, 5.6 * u, 4.4 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const look = Math.max(-1, Math.min(1, (aimX - run.cannon.x) / 30));
      const wow = face.mood === "wow";
      const sad = face.mood === "sad";
      for (const ex of [
        -2,
        2
      ]) {
        ctx.save();
        ctx.translate(ex * u, -1.2 * u);
        if (cheer) {
          ctx.strokeStyle = ARMY.ink;
          ctx.lineWidth = Math.max(1.5, 0.6 * u);
          ctx.beginPath();
          ctx.arc(0, 0.4 * u, 1.1 * u, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();
        } else if (face.blink < 0) {
          ctx.strokeStyle = ARMY.ink;
          ctx.lineWidth = Math.max(1.5, 0.5 * u);
          ctx.beginPath();
          ctx.moveTo(-1 * u, 0);
          ctx.lineTo(1 * u, 0);
          ctx.stroke();
        } else {
          const er = (wow ? 1.75 : 1.4) * u;
          ctx.fillStyle = "#fff";
          ctx.strokeStyle = ARMY.ink;
          ctx.lineWidth = Math.max(1, 0.4 * u);
          ctx.beginPath();
          ctx.ellipse(0, 0, er, er * (sad ? 0.75 : 1.15), 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = ARMY.ink;
          ctx.beginPath();
          ctx.arc(look * 0.55 * u, (sad ? 0.4 : -0.35) * u, (wow ? 0.55 : 0.7) * u, 0, Math.PI * 2);
          ctx.fill();
          if (sad) {
            ctx.strokeStyle = ARMY.ink;
            ctx.beginPath();
            ctx.moveTo(-1.4 * u, -1.6 * u + (ex < 0 ? 0.6 * u : 0));
            ctx.lineTo(1.4 * u, -1.6 * u + (ex > 0 ? 0.6 * u : 0));
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      ctx.strokeStyle = ARMY.ink;
      ctx.lineWidth = Math.max(1.2, 0.45 * u);
      ctx.beginPath();
      if (wow) ctx.arc(0, 1.7 * u, 0.7 * u, 0, Math.PI * 2);
      else if (sad) ctx.arc(0, 2.6 * u, 1 * u, Math.PI * 1.15, Math.PI * 1.85);
      else ctx.arc(0, 1.2 * u, (cheer ? 1.4 : 0.9) * u, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      if (sweat) {
        ctx.fillStyle = "#8fe9ff";
        const d = t2 * 1.6 % 1;
        ctx.globalAlpha = 1 - d;
        ctx.beginPath();
        ctx.ellipse(5.4 * u, (-3 + d * 5) * u, 0.7 * u, 1 * u, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-5.6 * u, (-2 + (d + 0.5) % 1 * 5) * u, 0.6 * u, 0.9 * u, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      if (sad) {
        ctx.fillStyle = "#8fe9ff";
        ctx.beginPath();
        ctx.ellipse(-2.4 * u, (0.8 + t2 % 1 * 2) * u, 0.45 * u, 0.7 * u, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    function drawMarchers(t2, density) {
      const rows = 6;
      const yTop = v.topY - 4;
      ctx.globalAlpha = 0.22;
      for (let r = 0; r < rows; r++) {
        const yy = yTop + (t2 * 2.2 + r * 3) % (rows * 3);
        const cnt = Math.round(4 + density * 5);
        for (let i = 0; i < cnt; i++) {
          const xx = 50 - FUNNEL.neckHalf + 2 + (i * 37 + r * 13) % (FUNNEL.neckHalf * 2 - 4);
          drawSprite(sprites.grunt0, X(xx, yy), Y(yy) + Math.sin(t2 * 6 + i) * 1.5, persp(yy) * 0.32);
        }
      }
      ctx.globalAlpha = 1;
    }
    function drawWarnings(run, t2) {
      for (const w of run.warnings) {
        if (!w.shown) continue;
        const blink = Math.sin(t2 * 14) > -0.3;
        const x = X(w.x, 0), y = Math.max(Y(v.topY) + 50, 70);
        const r = Math.max(16, v.s * 5);
        ctx.globalAlpha = blink ? 1 : 0.5;
        ctx.fillStyle = w.type === "giant" ? ARMY.trap : ARMY.gold;
        ctx.strokeStyle = ARMY.ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, y - r);
        ctx.lineTo(x + r * 1.05, y + r * 0.75);
        ctx.lineTo(x - r * 1.05, y + r * 0.75);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        const sp = w.type === "giant" ? sprites.grunt0 : sprites[w.type + "0"];
        drawSprite(sp, x, y + r * 0.25, w.type === "giant" ? 0.6 : 0.42);
        label("!", x + r * 1.1, y - r * 0.6, r * 0.9, "#fff");
        ctx.globalAlpha = 1;
      }
    }
    function drawParticles(p) {
      ctx.globalCompositeOperation = "lighter";
      for (const q of p.pool) {
        if (!q.on) continue;
        const a = 1 - q.age / q.life;
        const x = X(q.x, q.y), y = Y(q.y), s = v.s * persp(q.y);
        ctx.globalAlpha = a;
        if (q.kind === "ring") {
          ctx.strokeStyle = q.color;
          ctx.lineWidth = Math.max(1, s * 0.6 * a);
          ctx.beginPath();
          ctx.arc(x, y, s * q.size * (1 + q.age * 6), 0, Math.PI * 2);
          ctx.stroke();
        } else if (q.kind === "confetti") {
          ctx.globalCompositeOperation = "source-over";
          ctx.fillStyle = q.color;
          const w = s * q.size * Math.abs(Math.cos(q.age * q.spin));
          ctx.fillRect(x - w / 2, y - s * 0.4, w + 1, s * 0.8);
          ctx.globalCompositeOperation = "lighter";
        } else {
          ctx.fillStyle = q.color;
          const w = Math.max(1.5, s * q.size);
          ctx.fillRect(x - w / 2, y - w / 2, w, w);
        }
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      for (const tx of p.texts) {
        const a = Math.min(1, (tx.life - tx.age) * 4);
        const grow = Math.min(1, tx.age * 10);
        ctx.globalAlpha = a;
        label(tx.str, X(tx.x, tx.y), Y(tx.y), Math.max(12, tx.size * v.s * (0.6 + 0.4 * grow)), tx.color);
      }
      ctx.globalAlpha = 1;
    }
    function render(run, opts = {}) {
      if (!W || !H) return;
      const t2 = opts.time || 0;
      const dt = opts.dt || 1 / 60;
      if (!sprites || spriteKey !== `${v.s}:${dpr}`) {
        buildSprites();
        spriteKey = `${v.s}:${dpr}`;
      }
      const key = `${world}:${W}:${H}:${dpr}`;
      if (bgKey !== key) {
        bg = buildBackground(world);
        bgKey = key;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.drawImage(bg, 0, 0, W, H);
      if (oldBg && worldFade > 0) {
        worldFade = Math.max(0, worldFade - dt * 0.8);
        ctx.globalAlpha = worldFade;
        ctx.drawImage(oldBg, 0, 0, W, H);
        ctx.globalAlpha = 1;
        const yy = (1 - worldFade) * H;
        ctx.fillStyle = WORLD_COLORS[world].edge;
        ctx.globalAlpha = 0.5 * worldFade;
        ctx.fillRect(0, yy - 6, W, 12);
        ctx.globalAlpha = 1;
        if (worldFade === 0) oldBg = null;
      }
      if (!run) return;
      const sh = opts.shake || {
        x: 0,
        y: 0
      };
      ctx.setTransform(dpr, 0, 0, dpr, sh.x * dpr, sh.y * dpr);
      const budget = quality === "low" ? 110 : quality === "medium" ? 190 : MASS.budget;
      const groups = [];
      for (const e of run.enemies) if (e.type !== "giant") groups.push(e);
      for (const s of run.own) groups.push(s);
      let total = 0;
      for (const q of groups) total += Math.min(Math.ceil(q.n), MASS.perGroup);
      let cap = MASS.perGroup;
      while (total > budget && cap > 6) {
        cap = Math.floor(cap * 0.8);
        total = 0;
        for (const q of groups) total += Math.min(Math.ceil(q.n), cap);
      }
      drawMarchers(t2, Math.min(1, run.wave / 20));
      const hot = opts.hotGate ?? -1;
      const above = [], below = [];
      for (const e of run.enemies) (e.y < FIELD.wallY ? above : below).push(e);
      for (const s of run.own) (s.y < FIELD.wallY ? above : below).push(s);
      above.sort((a, b) => a.y - b.y);
      below.sort((a, b) => a.y - b.y);
      const draw = (q) => q.side === "own" ? drawSquad(q, "own", cap, t2) : q.type === "giant" ? drawGiant(q, t2) : drawSquad(q, "enemy", cap, t2);
      for (const q of above) draw(q);
      drawWall(run, hot, t2);
      for (const q of below) draw(q);
      const shotSp = sprites.shots;
      run.shots.forEach((s, i) => drawSprite(shotSp[i % shotSp.length], X(s.x, s.y), Y(s.y), persp(s.y) * (s.big ? 1.8 : s.n > 1 ? 1.3 : 1)));
      drawOwnWall(run, t2);
      drawCannon(run, opts.aimX ?? run.cannon.x, t2, dt);
      if (opts.particles) drawParticles(opts.particles);
      drawWarnings(run, t2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const k = run.wall / run.wallMax;
      if (k <= 0.25 && run.phase !== "title") {
        if (!vignette) vignette = buildVignette();
        ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t2 * 6);
        ctx.drawImage(vignette, 0, 0, W, H);
        ctx.globalAlpha = 1;
      }
      if (opts.flash > 0) {
        ctx.fillStyle = "#ffffff";
        ctx.globalAlpha = Math.min(0.6, opts.flash);
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
      }
    }
    return {
      resize,
      render,
      get size() {
        return {
          w: W,
          h: H,
          s: v.s,
          landscape: v.landscape
        };
      },
      get quality() {
        return quality;
      },
      setQuality(q) {
        quality = q;
        W = 0;
        resize();
      },
      setSkin(look) {
        skin = {
          body: look.body || SKIN_BODY.std,
          flag: look.flag || null,
          trail: look.trail || SKIN_TRAIL.std
        };
        if (sprites) sprites.shots = shotSprites(sprites.f);
      },
      setWorld(name, animate = true) {
        if (name === world) return;
        if (animate && bg) {
          oldBg = bg;
          worldFade = 1;
        }
        world = name;
        bgKey = "";
      },
      get world() {
        return world;
      },
      // input helpers
      pxPerUnit: () => v.s * persp(FIELD.cannonY),
      toWorldX: (px) => 50 + (px - v.cx) / (v.s * persp(FIELD.cannonY)),
      gateScreen: (i) => ({
        x: X(FIELD.gateX[i], FIELD.wallY),
        y: Y(FIELD.wallY)
      }),
      pointScreen: (x, y) => ({
        x: X(x, y),
        y: Y(y)
      }),
      mood(m, time = 1.2) {
        if (face.mood === "sad" && m !== "idle") return;
        face.mood = m;
        face.moodT = time;
        if (m === "cheer") face.jump = 1;
      },
      recoil() {
        face.recoil = 1;
      },
      setNoText(v2) {
        noText = !!v2;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/render/particles.js
  var MAX = 700;
  function createParticles() {
    const pool = [];
    for (let i = 0; i < MAX; i++) pool.push({
      on: false
    });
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
            drag: 0.9,
            size: 1,
            kind: "spark"
          }, p);
          return q;
        }
      }
      return null;
    }
    return {
      pool,
      texts,
      spark(x, y, color, n = 4, speed = 30) {
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2, v = speed * (0.4 + Math.random() * 0.8);
          add({
            x,
            y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            life: 0.25 + Math.random() * 0.25,
            color,
            size: 0.5 + Math.random() * 0.5
          });
        }
      },
      puff(x, y, color, r = 2) {
        add({
          kind: "ring",
          x,
          y,
          vx: 0,
          vy: 0,
          life: 0.35,
          color,
          size: r
        });
      },
      confetti(x, y, n = 60) {
        const colors = [
          "#39f3ff",
          "#ffe14d",
          "#ff3dc8",
          "#b6ff3a",
          "#ffffff"
        ];
        for (let i = 0; i < n; i++) {
          const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = 40 + Math.random() * 70;
          add({
            kind: "confetti",
            x,
            y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            g: 60,
            drag: 0.98,
            life: 1.4 + Math.random(),
            color: colors[i % colors.length],
            size: 0.9,
            spin: Math.random() * 6
          });
        }
      },
      text(x, y, str, color = "#fff", size = 5, life = 0.9, vy = -14) {
        if (texts.length > 40) texts.shift();
        texts.push({
          x,
          y,
          str,
          color,
          size,
          life,
          age: 0,
          vy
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
        }
        for (let i = texts.length - 1; i >= 0; i--) {
          const t2 = texts[i];
          t2.age += dt;
          t2.y += t2.vy * dt;
          t2.vy *= Math.pow(0.9, dt * 60);
          if (t2.age >= t2.life) texts.splice(i, 1);
        }
      },
      clear() {
        for (const p of pool) p.on = false;
        texts.length = 0;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/audio/engine.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/audio/synth.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/audio/music.js
  var SONGS = {
    night: {
      bpm: 122,
      wave: "square",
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
          56,
          59
        ]
      ],
      bass: [
        33,
        29,
        31,
        28
      ],
      melody: [
        [
          0,
          76,
          2
        ],
        [
          2,
          72,
          2
        ],
        [
          4,
          69,
          2
        ],
        [
          6,
          72,
          2
        ],
        [
          8,
          76,
          3
        ],
        [
          11,
          77,
          1
        ],
        [
          12,
          76,
          4
        ],
        [
          16,
          72,
          2
        ],
        [
          18,
          69,
          2
        ],
        [
          20,
          65,
          4
        ],
        [
          24,
          67,
          2
        ],
        [
          26,
          69,
          2
        ],
        [
          28,
          71,
          4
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
          76,
          4
        ],
        [
          44,
          74,
          2
        ],
        [
          46,
          72,
          2
        ],
        [
          48,
          71,
          3
        ],
        [
          51,
          72,
          1
        ],
        [
          52,
          74,
          2
        ],
        [
          54,
          71,
          2
        ],
        [
          56,
          69,
          8
        ]
      ]
    },
    acid: {
      bpm: 126,
      wave: "sawtooth",
      chords: [
        [
          52,
          55,
          59
        ],
        [
          53,
          57,
          60
        ],
        [
          52,
          55,
          59
        ],
        [
          50,
          53,
          57
        ]
      ],
      bass: [
        28,
        29,
        28,
        26
      ],
      melody: [
        [
          0,
          76,
          1
        ],
        [
          1,
          76,
          1
        ],
        [
          2,
          77,
          2
        ],
        [
          4,
          76,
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
          71,
          4
        ],
        [
          16,
          76,
          1
        ],
        [
          17,
          76,
          1
        ],
        [
          18,
          79,
          2
        ],
        [
          20,
          77,
          2
        ],
        [
          22,
          76,
          2
        ],
        [
          24,
          74,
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
          4
        ],
        [
          48,
          79,
          2
        ],
        [
          50,
          77,
          2
        ],
        [
          52,
          76,
          4
        ],
        [
          56,
          76,
          8
        ]
      ]
    },
    rose: {
      bpm: 128,
      wave: "square",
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
      melody: [
        [
          0,
          74,
          3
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
          76,
          4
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
          77,
          2
        ],
        [
          22,
          79,
          2
        ],
        [
          24,
          81,
          8
        ],
        [
          32,
          86,
          3
        ],
        [
          35,
          84,
          1
        ],
        [
          36,
          82,
          4
        ],
        [
          40,
          81,
          2
        ],
        [
          42,
          79,
          2
        ],
        [
          44,
          77,
          4
        ],
        [
          48,
          76,
          2
        ],
        [
          50,
          77,
          2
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
    }
  };
  for (const s of Object.values(SONGS)) s.at = new Map(s.melody.map(([st, m, l]) => [
    st,
    [
      m,
      l
    ]
  ]));
  function createMusic(a) {
    let timer = 0, step = 0, nextTime = 0;
    let scene = "menu", world = "night", layer = 0, alarm = false, giant = false;
    const song = () => SONGS[world] || SONGS.night;
    const stepTime = () => 60 / song().bpm / 4;
    function playStep(s, t2) {
      const out = a.nodes.musicFilter, n = a.nodes;
      const S = song();
      const bar = Math.floor(s / 16) % 4, st = s % 16, spb = stepTime();
      if (scene === "over") {
        if (st === 0 && bar % 2 === 0) pad(a, out, t2, S.chords[bar].map((m) => m - 12), spb * 32, 0.8);
        return;
      }
      if (scene === "cards" || scene === "menu") {
        if (st === 0) pad(a, out, t2, S.chords[bar], spb * 16, 0.55);
        if (st === 0 || st === 8) kick(a, out, t2, scene === "menu" ? 0.55 : 0.35);
        if (scene === "menu" && st % 4 === 2) pluck(a, out, t2, S.chords[bar][st / 2 % 3] + 12, 0.4, "triangle", 0.2);
        if (scene === "menu" && (st === 4 || st === 12)) snare(a, out, t2, 0.25);
        return;
      }
      if (st % 4 === 0) kick(a, out, t2, 0.85);
      if (st === 0) pad(a, out, t2, S.chords[bar], spb * 16, 0.45);
      if (layer >= 1) {
        if (st === 4 || st === 12) snare(a, out, t2, 0.6);
        if (st === 14 || st === 15) snare(a, out, t2, 0.28);
      }
      if (layer >= 2) {
        hat(a, out, t2, st % 2 ? 0.3 : 0.16, st % 4 === 2);
        if (st % 2 === 0) bass(a, out, t2, S.bass[bar] + (st % 8 === 6 ? 12 : 0), spb * 1.7, 0.8, 0.5);
      }
      if (layer >= 3) {
        const note = S.at.get(s % 64);
        if (note) lead(a, out, n.delaySend, t2, note[0], spb * note[1], 0.65, S.wave);
        if (st % 2 === 1) snare(a, out, t2, 0.12);
      }
      if (alarm && (st === 0 || st === 8) && bar % 2 === 1) {
        tone(a, out, t2, {
          type: "square",
          from: 988,
          to: 988,
          dur: spb * 1.6,
          vol: 0.06
        });
        tone(a, out, t2 + spb * 2, {
          type: "square",
          from: 740,
          to: 740,
          dur: spb * 1.6,
          vol: 0.06
        });
      }
      if (giant) {
        if (st === 0 || st === 6 || st === 10) bass(a, out, t2, S.bass[bar] - 12, spb * 3, 1, 0.2);
        if (st === 0) tone(a, out, t2, {
          type: "sawtooth",
          from: 55,
          to: 41,
          dur: spb * 14,
          vol: 0.12
        });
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
    }
    function applyFilter() {
      if (!a.ctx) return;
      const cutoff = scene === "play" ? 1400 + layer * 900 + (giant ? 600 : 0) : scene === "over" ? 800 : scene === "cards" ? 1100 : 2e3;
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
      get world() {
        return world;
      },
      setScene(s) {
        if (s !== scene && (s === "play" || s === "menu")) step = 0;
        scene = s;
        if (s !== "play") {
          giant = false;
          alarm = false;
        }
        applyFilter();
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
          applyFilter();
        }
      },
      setAlarm(v) {
        alarm = !!v;
      },
      setGiant(v) {
        if (giant !== !!v) {
          giant = !!v;
          applyFilter();
        }
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/audio/sfx.js
  function createSfx(a) {
    const ok = () => a.ready;
    const out = () => a.nodes.sfx;
    const now = () => a.ctx.currentTime;
    const last = {};
    const limit = (key, gap) => {
      const t2 = performance.now();
      if (t2 - (last[key] || 0) < gap) return false;
      last[key] = t2;
      return true;
    };
    return {
      shot() {
        if (!ok() || !limit("shot", 70)) return;
        tone(a, out(), now(), {
          type: "sine",
          from: 620,
          to: 240,
          dur: 0.06,
          vol: 0.12
        });
      },
      fill(k) {
        if (!ok() || !limit("fill", 55)) return;
        const f = 700 + k * 900;
        tone(a, out(), now(), {
          type: "square",
          from: f,
          to: f,
          dur: 0.03,
          vol: 0.035
        });
      },
      burst(size) {
        if (!ok()) return;
        const t2 = now(), o = out();
        const big = Math.min(1, size / 300);
        kick(a, o, t2, 1);
        noiseBurst(a, o, t2, {
          dur: 0.35 + big * 0.3,
          vol: 0.35,
          type: "lowpass",
          from: 2400,
          to: 200
        });
        tone(a, o, t2, {
          type: "sine",
          from: 90,
          to: 40,
          dur: 0.4 + big * 0.3,
          vol: 0.5
        });
        const steps = 4 + Math.round(big * 8);
        for (let i = 0; i < steps; i++) tone(a, o, t2 + 0.05 + i * 0.045, {
          type: "square",
          from: 440 * Math.pow(2, i / 6),
          to: 440 * Math.pow(2, i / 6),
          dur: 0.05,
          vol: 0.05
        });
      },
      fizzle() {
        if (!ok() || !limit("fizzle", 90)) return;
        noiseBurst(a, out(), now(), {
          dur: 0.06,
          vol: 0.06,
          type: "highpass",
          from: 3e3
        });
      },
      empty() {
        if (!ok()) return;
        tone(a, out(), now(), {
          type: "square",
          from: 200,
          to: 150,
          dur: 0.12,
          vol: 0.12
        });
      },
      clash() {
        if (!ok() || !limit("clash", 45)) return;
        noiseBurst(a, out(), now(), {
          dur: 0.05,
          vol: 0.1,
          type: "bandpass",
          from: 2500 + Math.random() * 3e3,
          q: 2
        });
      },
      wallHit(dmg) {
        if (!ok() || !limit("wall", 120)) return;
        const t2 = now(), o = out();
        tone(a, o, t2, {
          type: "sine",
          from: 120,
          to: 50,
          dur: 0.25,
          vol: Math.min(0.7, 0.3 + dmg * 0.02)
        });
        noiseBurst(a, o, t2, {
          dur: 0.15,
          vol: 0.2,
          type: "lowpass",
          from: 500
        });
      },
      horn() {
        if (!ok()) return;
        const t2 = now(), o = out();
        tone(a, o, t2, {
          type: "sawtooth",
          from: 146,
          to: 146,
          dur: 0.35,
          vol: 0.18,
          attack: 0.04
        });
        tone(a, o, t2 + 0.4, {
          type: "sawtooth",
          from: 110,
          to: 104,
          dur: 0.6,
          vol: 0.2,
          attack: 0.04
        });
      },
      trap() {
        if (!ok()) return;
        const t2 = now();
        for (let i = 0; i < 3; i++) tone(a, out(), t2 + i * 0.13, {
          type: "square",
          from: 520,
          to: 380,
          dur: 0.1,
          vol: 0.08
        });
      },
      gateOpen() {
        if (!ok()) return;
        const t2 = now();
        tone(a, out(), t2, {
          type: "triangle",
          from: 220,
          to: 880,
          dur: 0.5,
          vol: 0.18,
          curve: "lin"
        });
      },
      wave(boss) {
        if (!ok()) return;
        const t2 = now(), o = out();
        for (let i = 0; i < 6; i++) snare(a, o, t2 + i * 0.06, 0.25 + i * 0.07);
        kick(a, o, t2 + 0.38, 1);
        if (boss) tone(a, o, t2 + 0.38, {
          type: "sawtooth",
          from: 65,
          to: 49,
          dur: 1.2,
          vol: 0.25
        });
      },
      bell() {
        if (!ok()) return;
        const t2 = now(), o = out();
        for (const [f, d] of [
          [
            1046,
            0
          ],
          [
            1318,
            0.08
          ],
          [
            1568,
            0.16
          ]
        ]) {
          tone(a, o, t2 + d, {
            type: "sine",
            from: f,
            to: f,
            dur: 0.9,
            vol: 0.14
          });
          tone(a, o, t2 + d, {
            type: "sine",
            from: f * 2.7,
            to: f * 2.7,
            dur: 0.3,
            vol: 0.03
          });
        }
      },
      pick() {
        if (!ok()) return;
        const t2 = now();
        [
          784,
          988,
          1175,
          1568
        ].forEach((f, i) => lead(a, out(), null, t2 + i * 0.07, 12 * Math.log2(f / 440) + 69, 0.12, 0.9, "square"));
      },
      giantDown() {
        if (!ok()) return;
        const t2 = now(), o = out();
        kick(a, o, t2, 1);
        [
          67,
          71,
          74,
          79,
          83
        ].forEach((m, i) => lead(a, o, null, t2 + 0.1 + i * 0.1, m, i === 4 ? 0.5 : 0.12, 1, "sawtooth"));
      },
      over() {
        if (!ok()) return;
        const t2 = now(), o = out();
        [
          72,
          68,
          65,
          60,
          55
        ].forEach((m, i) => lead(a, o, null, t2 + i * 0.18, m, 0.25, 0.9, "triangle"));
        tone(a, o, t2, {
          type: "sine",
          from: 200,
          to: 40,
          dur: 1.2,
          vol: 0.3
        });
      },
      record() {
        if (!ok()) return;
        const t2 = now();
        [
          72,
          76,
          79,
          84
        ].forEach((m, i) => lead(a, out(), null, t2 + i * 0.09, m, i === 3 ? 0.4 : 0.1, 1, "square"));
      },
      click() {
        if (!ok()) return;
        tone(a, out(), now(), {
          type: "triangle",
          from: 900,
          to: 700,
          dur: 0.05,
          vol: 0.12
        });
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/input/input.js
  var TAP_MOVE = 10;
  var TAP_TIME = 320;
  var DRAG_GAIN = 1.5;
  function classifyPress(distPx, ms) {
    if (distPx > TAP_MOVE) return "drag";
    return ms <= TAP_TIME ? "tap" : "hold";
  }
  var dragToWorld = (dxPx, pxPerUnit) => dxPx * DRAG_GAIN / Math.max(0.01, pxPerUnit);
  function createInput(el, cb) {
    const touches = /* @__PURE__ */ new Map();
    const keys = {
      left: false,
      right: false
    };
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
        if (e.button !== 0) return;
        cb.onPoint(p.x);
        cb.onBurst("mouse");
        return;
      }
      const mode = cb.mode();
      let role = "drag";
      if (mode === "moveLeft") role = p.x < p.w / 2 ? "drag" : "button";
      else if (mode === "moveRight") role = p.x >= p.w / 2 ? "drag" : "button";
      touches.set(e.pointerId, {
        x0: p.x,
        y0: p.y,
        lastX: p.x,
        t0: performance.now(),
        dist: 0,
        role
      });
      if (role === "button") cb.onBurst("button");
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
      }
    });
    el.addEventListener("pointermove", (e) => {
      const p = local(e);
      if (e.pointerType === "mouse") {
        cb.onPoint(p.x);
        return;
      }
      const t2 = touches.get(e.pointerId);
      if (!t2 || t2.role !== "drag") return;
      t2.dist = Math.max(t2.dist, Math.hypot(p.x - t2.x0, p.y - t2.y0));
      const dx = p.x - t2.lastX;
      t2.lastX = p.x;
      if (dx) cb.onMove(dx);
    });
    const end = (e, cancelled) => {
      const t2 = touches.get(e.pointerId);
      if (!t2) return;
      touches.delete(e.pointerId);
      if (cancelled || t2.role !== "drag" || cb.mode() !== "anywhere") return;
      if (classifyPress(t2.dist, performance.now() - t2.t0) === "tap") cb.onBurst("tap");
    };
    el.addEventListener("pointerup", (e) => end(e, false));
    el.addEventListener("pointercancel", (e) => end(e, true));
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    window.addEventListener("keydown", (e) => {
      cb.onAnyPress?.();
      const k = e.key;
      if (k === "Escape" || k === "p" || k === "P") {
        cb.onPause();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      let handled = true;
      if (k === "ArrowLeft" || k === "a" || k === "A") keys.left = true;
      else if (k === "ArrowRight" || k === "d" || k === "D") keys.right = true;
      else if (k === " ") {
        if (!e.repeat) cb.onSpace();
      } else if (k === "Enter") cb.onEnter();
      else if (k === "r" || k === "R") {
        if (!e.repeat) cb.onRestart();
      } else if (k >= "1" && k <= "3") cb.onCard(Number(k) - 1);
      else handled = false;
      if (handled) e.preventDefault();
    });
    window.addEventListener("keyup", (e) => {
      const k = e.key;
      if (k === "ArrowLeft" || k === "a" || k === "A") keys.left = false;
      if (k === "ArrowRight" || k === "d" || k === "D") keys.right = false;
    });
    window.addEventListener("blur", () => {
      keys.left = keys.right = false;
      touches.clear();
    });
    return {
      keyDir: () => (keys.right ? 1 : 0) - (keys.left ? 1 : 0),
      reset() {
        touches.clear();
        keys.left = keys.right = false;
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/ui/icons.js
  var svg = (body, vb = "0 0 24 24") => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;
  var ICONS = {
    gear: svg('<path fill="currentColor" d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm9 4.6v-2.2l-2.3-.6a7 7 0 0 0-.7-1.7l1.2-2-1.6-1.6-2 1.2a7 7 0 0 0-1.7-.7L13.3 3h-2.2l-.6 2.3a7 7 0 0 0-1.7.7l-2-1.2-1.6 1.6 1.2 2a7 7 0 0 0-.7 1.7L3 10.9v2.2l2.3.6c.2.6.4 1.2.7 1.7l-1.2 2 1.6 1.6 2-1.2c.5.3 1.1.5 1.7.7l.6 2.3h2.2l.6-2.3c.6-.2 1.2-.4 1.7-.7l2 1.2 1.6-1.6-1.2-2c.3-.5.5-1.1.7-1.7l2.3-.6Z"/>'),
    hand: svg('<path fill="#fff" stroke="#12032b" stroke-width="1.3" stroke-linejoin="round" d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10l.4-.1V8.6a1.5 1.5 0 0 1 3 0v1.7a1.5 1.5 0 0 1 3 .2v1.2a1.5 1.5 0 0 1 2.6 1v3.6c0 3.6-2.6 6.2-6.2 6.2h-1.6c-2 0-3.5-.9-4.6-2.5L5 15.1a1.6 1.6 0 0 1 2.5-2L9 14.6Z"/>'),
    burst: svg('<path fill="currentColor" d="M12 2l2.2 5.3L20 6l-3.3 4.7L22 13l-5.6 1.2L18 20l-6-3.3L6 20l1.6-5.8L2 13l5.3-2.3L4 6l5.8 1.3Z"/>'),
    wall: svg('<path fill="currentColor" d="M3 6h18v4H3zm0 6h8v4H3zm10 0h8v4h-8zM3 18h18v3H3z"/>'),
    skull: svg('<path fill="currentColor" d="M12 2C7 2 4 5.6 4 10c0 2.6 1 4.4 2.5 5.5V19a1 1 0 0 0 1 1h1v-2h2v2h3v-2h2v2h1a1 1 0 0 0 1-1v-3.5C19 14.4 20 12.6 20 10c0-4.4-3-8-8-8Zm-3.5 7.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm7 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z"/>'),
    card: {
      double: svg('<rect x="5" y="3" width="5" height="16" rx="2" fill="#39f3ff"/><rect x="14" y="3" width="5" height="16" rx="2" fill="#39f3ff"/><rect x="3" y="17" width="18" height="4" rx="2" fill="#fff"/>'),
      rapid: svg('<path fill="#ffe14d" d="M13 2 4 14h6l-1 8 9-12h-6z"/>'),
      wide: svg('<path fill="none" stroke="#39f3ff" stroke-width="2.5" d="M6 21V8a6 6 0 0 1 12 0v13"/><path fill="#fff" d="M1 13l4-3v6zM23 13l-4-3v6z"/>'),
      upgrade: svg('<path fill="#ffe14d" d="M12 3l7 8h-4v9H9v-9H5z"/>'),
      mortar: svg('<path fill="#b6ff3a" d="M3 9h8v4H3zm10 0h8v4h-8zM3 15h18v5H3z"/><path fill="#fff" d="M11 1h2v3h3v2h-3v3h-2V6H8V4h3z"/>'),
      supply: svg('<rect x="4" y="8" width="16" height="12" rx="2" fill="#c08040"/><path fill="#ffe14d" d="M4 8l3-5h10l3 5z"/><circle cx="12" cy="14" r="2.5" fill="#39f3ff"/>'),
      rush: svg('<path fill="#39f3ff" d="M4 18l6-6-6-6h4l6 6-6 6zm8 0l6-6-6-6h4l6 6-6 6z"/>'),
      armor: svg('<path fill="#39f3ff" d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z"/><path fill="#fff" d="M7 10h10v3H7z"/>'),
      slayer: svg('<path fill="#d23a1a" d="M5 20h14l-2-9H7z"/><path fill="#ffe14d" d="M6 9l3-4 3 3 3-3 3 4z"/><path stroke="#fff" stroke-width="2.4" d="M4 4l16 16"/>'),
      volley: svg('<circle cx="6" cy="16" r="3" fill="#39f3ff"/><circle cx="12" cy="10" r="3" fill="#39f3ff"/><circle cx="18" cy="16" r="3" fill="#39f3ff"/><path fill="#fff" d="M11 2h2v4h-2z"/>'),
      proof: svg('<rect x="3" y="6" width="18" height="14" rx="2" fill="#ff2b55"/><path fill="none" stroke="#fff" stroke-width="2.6" d="M7 13l3 3 7-7"/>'),
      magnet: svg('<path fill="none" stroke="#39f3ff" stroke-width="4" d="M6 4v8a6 6 0 0 0 12 0V4"/><path fill="#fff" d="M4 2h4v4H4zm12 0h4v4h-4z"/>'),
      frost: svg('<path stroke="#bdefff" stroke-width="2.2" d="M12 2v20M3.5 7l17 10M3.5 17l17-10"/><circle cx="12" cy="12" r="2.5" fill="#fff"/>'),
      golden: svg('<rect x="4" y="5" width="16" height="15" rx="2" fill="#ffd23f"/><path fill="#7a4a00" d="M8 15l2-5 2 3 2-3 2 5z"/>'),
      repair: svg('<path fill="#b6ff3a" d="M3 12h8v4H3zm10 0h8v4h-8zM3 18h18v3H3z"/><path fill="#fff" d="M10 2h4v3h3v4h-3v2h-4V9H7V5h3z"/>'),
      breaker: svg('<path fill="#ffc46b" d="M5 3h14v11c0 4-3.5 6.5-7 8-3.5-1.5-7-4-7-8z"/><path stroke="#0b0420" stroke-width="2.4" fill="none" d="M12 3l-2 6 4 3-2 9"/>'),
      thorns: svg('<path fill="#8a93c8" d="M2 14h20v8H2z"/><path fill="#fff" d="M3 14l2-6 2 6zm5 0l2-8 2 8zm5 0l2-6 2 6zm5 0l2-8 2 8z"/>'),
      ricochet: svg('<path fill="none" stroke="#39f3ff" stroke-width="2.6" stroke-linecap="round" d="M4 20L12 6l8 14"/><circle cx="12" cy="6" r="3" fill="#fff"/>'),
      rally: svg('<path fill="#39f3ff" d="M5 21V3h2v18z"/><path fill="#ffe14d" d="M7 4h12l-3 4 3 4H7z"/>'),
      reinforce: svg('<circle cx="7" cy="9" r="3" fill="#39f3ff"/><circle cx="17" cy="9" r="3" fill="#39f3ff"/><circle cx="12" cy="7" r="3.4" fill="#d8fdff"/><path fill="#39f3ff" d="M2 21c0-4 2-7 5-7s5 3 5 7zm10 0c0-4 2-7 5-7s5 3 5 7z"/>'),
      chains: svg('<g fill="none" stroke="#c8cde8" stroke-width="2.6"><rect x="2" y="9" width="9" height="6" rx="3"/><rect x="8" y="9" width="8" height="6" rx="3"/><rect x="13" y="9" width="9" height="6" rx="3"/></g>'),
      bounty: svg('<circle cx="12" cy="12" r="9" fill="#ffd23f"/><path fill="#d23a1a" d="M7 10l2-3 3 2 3-2 2 3-2 6H9z"/>'),
      laststand: svg('<path fill="#ff2b55" d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/><path fill="#fff" d="M11 7h2v5h-2zm0 7h2v2h-2z"/>'),
      greed: svg('<circle cx="9" cy="14" r="6" fill="#ffd23f" stroke="#8a5a00" stroke-width="1.5"/><circle cx="15" cy="9" r="6" fill="#ffe14d" stroke="#8a5a00" stroke-width="1.5"/>')
    },
    coin: svg('<circle cx="12" cy="12" r="9" fill="#ffd23f" stroke="#8a5a00" stroke-width="2"/><path fill="#8a5a00" d="M11 7h2v10h-2z"/>'),
    play: svg('<path fill="currentColor" d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5Z"/>'),
    star: svg('<path fill="#ffd23f" d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/>'),
    shop: svg('<path fill="currentColor" d="M21 7.5a5 5 0 0 1-6.6 4.7L6 20.6a2 2 0 0 1-2.8-2.8l8.4-8.4A5 5 0 0 1 17.5 3l-3 3 .9 2.6L18 9.5z"/>'),
    deck: svg('<rect x="3" y="5" width="11" height="15" rx="2" fill="currentColor" opacity="0.55" transform="rotate(-10 8 12)"/><rect x="9" y="4" width="11" height="15" rx="2" fill="currentColor"/>'),
    wardrobe: svg('<ellipse cx="12" cy="15" rx="8" ry="6" fill="currentColor"/><rect x="9.5" y="2" width="5" height="9" rx="1.5" fill="currentColor"/>'),
    tasks: svg('<path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" d="M4 6l2 2 3-4M4 13l2 2 3-4M4 20l2 2 3-4M12 6h9M12 13h9M12 20h9"/>'),
    trophy: svg('<path fill="currentColor" d="M7 3h10v3h4v2a5 5 0 0 1-5 5 5 5 0 0 1-3 2.6V18h3v3H8v-3h3v-2.4A5 5 0 0 1 8 13a5 5 0 0 1-5-5V6h4zm-2 5a3 3 0 0 0 2 2.8V8zm14 0h-2v2.8A3 3 0 0 0 19 8z"/>')
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/meta/progression.js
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
  var levelNow = (save) => levelOf(save.profile.xp).level;
  var deckOf = (save) => deckForLevel(levelNow(save));
  var MAX_CARD_LEVEL = Math.max(...CARDS.map((c) => c.lv));
  var cardOfLevel = (lv) => CARDS.find((c) => c.lv === lv)?.id || null;
  var coinsForRun = (r) => Math.round((r.kills * META.coinsPerKill + r.wave * META.coinsPerWave) * (r.coinBonus || 1));
  var xpForRun = (r) => Math.round(r.kills * META.xpPerKill + r.wave * META.xpPerWave);
  function addXp(save, xp) {
    const before = levelOf(save.profile.xp);
    save.profile.xp += Math.max(0, Math.round(xp));
    const after = levelOf(save.profile.xp);
    const unlocked = [], cards = [];
    for (let lv = before.level + 1; lv <= after.level; lv++) {
      const id = unlockForLevel(lv);
      if (id && grant(save.cosmetics, id)) unlocked.push(id);
      const card = cardOfLevel(lv);
      if (card) cards.push(card);
      save.coins += META.levelCoins;
    }
    return {
      before,
      after,
      unlocked,
      cards,
      xp: Math.round(xp)
    };
  }
  var workshopCost = (step) => Math.round(WORKSHOP.cost.base * Math.pow(WORKSHOP.cost.growth, step - 1));
  function nextCost(save, item2) {
    const lv = save.workshop[item2] || 0;
    return lv >= WORKSHOP.max ? null : workshopCost(lv + 1);
  }
  function buyWorkshop(save, item2) {
    if (!WORKSHOP.items.includes(item2)) return false;
    const cost = nextCost(save, item2);
    if (cost == null || save.coins < cost) return false;
    save.coins -= cost;
    save.workshop[item2] = (save.workshop[item2] || 0) + 1;
    return true;
  }
  var workshopFull = (save) => WORKSHOP.items.every((i) => (save.workshop[i] || 0) >= WORKSHOP.max);
  function medalFor(frac) {
    if (frac == null) return 0;
    if (frac >= META.medalWall[1]) return 3;
    if (frac >= META.medalWall[0]) return 2;
    return 1;
  }
  var TASKS = [
    {
      id: "kills",
      base: 2500,
      per: 400,
      coins: 90,
      xp: 90,
      from: 0
    },
    {
      id: "wave",
      base: 5,
      per: 0.6,
      coins: 100,
      xp: 100,
      from: 0,
      kind: "max"
    },
    {
      id: "giants",
      base: 1,
      per: 0.1,
      coins: 110,
      xp: 100,
      from: 5
    },
    {
      id: "army",
      base: 30,
      per: 5,
      coins: 100,
      xp: 90,
      from: 3,
      kind: "max"
    },
    {
      id: "runs",
      base: 3,
      per: 0,
      coins: 80,
      xp: 80,
      from: 0
    },
    {
      id: "cards",
      base: 3,
      per: 0.15,
      coins: 80,
      xp: 80,
      from: 3
    },
    {
      id: "clean",
      base: 4,
      per: 0.25,
      coins: 90,
      xp: 90,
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
    const best = save.best.wave;
    const pool = TASKS.filter((m) => best >= m.from);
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
        done: false,
        max: m.kind === "max"
      });
    }
    save.missions = {
      date: today,
      list: out
    };
    return true;
  }
  var runCounts = (r) => ({
    kills: r.kills,
    wave: r.wave,
    giants: r.giants || 0,
    army: r.bestBurst || 0,
    runs: 1,
    cards: r.cards || 0,
    clean: r.cleanWaves || 0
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
      if (gap <= 0) return null;
      s.count = gap === 1 ? s.count + 1 : 1;
    }
    s.last = today;
    s.best = Math.max(s.best, s.count);
    const day = (s.count - 1) % 7 + 1;
    const coins = META.streakCoins[day - 1];
    save.coins += coins;
    if (day === 7) save.chest.pending++;
    return {
      day,
      coins,
      chest: day === 7
    };
  }
  var gold = (s) => Object.values(s.medals).filter((m) => m === 3).length;
  var ACHIEVEMENTS = [
    {
      id: "wave10",
      test: (s) => s.best.wave >= 10,
      xp: 100
    },
    {
      id: "wave20",
      test: (s) => s.best.wave >= 20,
      xp: 250
    },
    {
      id: "wave30",
      test: (s) => s.best.wave >= 30,
      xp: 500
    },
    {
      id: "kills10k",
      test: (s) => s.stats.kills >= 1e4,
      xp: 100
    },
    {
      id: "kills100k",
      test: (s) => s.stats.kills >= 1e5,
      xp: 300
    },
    {
      id: "kills1m",
      test: (s) => s.stats.kills >= 1e6,
      xp: 800
    },
    {
      id: "giant1",
      test: (s) => s.stats.giants >= 1,
      xp: 80
    },
    {
      id: "giants25",
      test: (s) => s.stats.giants >= 25,
      xp: 250
    },
    {
      id: "army250",
      test: (s) => s.stats.bestBurst >= 250,
      xp: 150
    },
    {
      id: "army1000",
      test: (s) => s.stats.bestBurst >= 1e3,
      xp: 400
    },
    {
      id: "gold1",
      test: (s) => gold(s) >= 1,
      xp: 150
    },
    {
      id: "gold3",
      test: (s) => gold(s) >= 3,
      xp: 400
    },
    {
      id: "shop1",
      test: (s) => Object.values(s.workshop).some((v) => v >= WORKSHOP.max),
      xp: 200
    },
    {
      id: "shopAll",
      test: (s) => workshopFull(s),
      xp: 600
    },
    {
      id: "deck",
      test: (s) => levelNow(s) >= MAX_CARD_LEVEL,
      xp: 300
    },
    {
      id: "streak7",
      test: (s) => s.streak.best >= 7,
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
  function openChest(save, rnd = Math.random) {
    if (save.chest.pending <= 0) return null;
    save.chest.pending--;
    save.chest.opened++;
    const n = save.best.wave;
    const coins = META.chest.coins + META.chest.perWave * n;
    save.coins += coins;
    const skin = randomUnowned(save.cosmetics, rnd);
    if (skin) grant(save.cosmetics, skin);
    const lv = addXp(save, META.chest.xp + 5 * n);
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
    const medals = [];
    (r.worlds || []).forEach((frac, k) => {
      const m = medalFor(frac);
      if (m > (save.medals[k] || 0)) {
        save.medals[k] = m;
        medals.push({
          world: k,
          medal: m
        });
      }
    });
    const chest = save.counters.runs > 0 && save.counters.runs % META.chestEvery === 0;
    if (chest) save.chest.pending++;
    const xp = xpForRun(r);
    const level = addXp(save, xp);
    ensureMissions(save, today);
    const missions = advanceMissions(save, runCounts(r));
    const mxp = missions.reduce((a, m) => a + m.xp, 0);
    const level2 = mxp ? addXp(save, mxp) : null;
    const achievements = checkAchievements(save, today);
    const axp = achievements.reduce((a, x) => a + x.xp, 0);
    const level3 = axp ? addXp(save, axp) : null;
    const parts = [
      level,
      level2,
      level3
    ].filter(Boolean);
    return {
      coins,
      coinsTotal: save.coins,
      xp: xp + mxp + axp,
      medals,
      missions,
      achievements,
      chest,
      unlocked: parts.flatMap((p) => p.unlocked),
      cards: parts.flatMap((p) => p.cards),
      levelBefore: level.before,
      levelAfter: levelOf(save.profile.xp)
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/ui/meta-screens.js
  var stripes = (flag) => {
    const [o, ...cols] = flag;
    const dir = o === "h" ? "to bottom" : "to right";
    return `linear-gradient(${dir},${cols.map((c, i) => `${c} ${i * 100 / cols.length}%, ${c} ${(i + 1) * 100 / cols.length}%`).join(",")})`;
  };
  var trailBg = (key) => SKIN_TRAIL[key] === "rainbow" ? `linear-gradient(90deg,${RAINBOW.join(",")})` : SKIN_TRAIL[key];
  function skinName(id) {
    const it = BY_ID[id];
    if (!it) return id;
    if (it.code) return it.code.toUpperCase();
    return t("skin." + id);
  }
  function swatch(it) {
    if (it.slot === "body") {
      const c = SKIN_BODY[it.key];
      return `<i class="sw body" style="background:radial-gradient(circle at 35% 30%,${c[0]},${c[1]} 70%);border-color:${c[2]}"></i>`;
    }
    if (it.slot === "flag") return it.code ? `<i class="sw flag" style="background:${stripes(NATIONS[it.code])}"></i>` : '<i class="sw flag none"></i>';
    return `<i class="sw trail" style="background:${trailBg(it.key)};box-shadow:0 0 10px ${SKIN_TRAIL[it.key] === "rainbow" ? "#fff" : SKIN_TRAIL[it.key]}"></i>`;
  }
  function cannonPreview(save) {
    const eq = save.cosmetics.equipped;
    const c = SKIN_BODY[BY_ID[eq.body]?.key || "std"];
    const flag = BY_ID[eq.flag]?.code;
    const tr = BY_ID[eq.trail]?.key || "std";
    return `<div class="cprev">
    <i class="shot s1" style="background:${trailBg(tr)}"></i><i class="shot s2" style="background:${trailBg(tr)}"></i>
    ${flag ? `<i class="pole"></i><i class="cflag" style="background:${stripes(NATIONS[flag])}"></i>` : ""}
    <i class="barrel" style="background:linear-gradient(90deg,${c[1]},${c[0]},${c[1]})"><b style="background:${c[2]}"></b></i>
    <i class="cbody" style="background:linear-gradient(${c[0]},${c[1]})"><b></b><b></b></i>
    <i class="wheel w1"></i><i class="wheel w2"></i></div>`;
  }
  function addMetaScreens(screens, show, cb) {
    const save = () => cb.save();
    const bar = (k) => `<div class="xpbar"><i style="transform:scaleX(${Math.max(0, Math.min(1, k))})"></i></div>`;
    const coinChip = (n) => `<span class="coin-chip">${ICONS.coin}<b>${formatNumber(n)}</b></span>`;
    const back = (el) => el.querySelector(".back").addEventListener("click", () => cb.onMenu());
    function taskRow(m) {
      return `<div class="task ${m.done ? "done" : ""}">
      <div class="task-text">${t("task." + m.id, {
        n: formatNumber(m.target)
      })}</div>
      <div class="task-bar"><i style="transform:scaleX(${m.progress / m.target})"></i><span>${m.done ? "\u2713" : `${formatNumber(m.progress)}/${formatNumber(m.target)}`}</span></div>
      <div class="task-prize">${ICONS.coin}${m.coins} \xB7 ${m.xp} XP</div></div>`;
    }
    const cardTile = (id, locked, lv) => `<div class="dcard ${locked ? "locked" : ""}"><span class="card-ico">${ICONS.card[id] || ""}</span><b>${t(`card.${id}.name`)}</b><small>${locked ? t("deck.locked", {
      n: lv
    }) : t(`card.${id}.text`)}</small></div>`;
    screens.rewardBlock = (r) => {
      const s = save();
      const before = r.levelBefore;
      const news = [
        ...r.cards.map((id) => `<div class="news card-new"><small>${t("new.card")}</small>${cardTile(id, false)}</div>`),
        ...r.medals.map((m) => `<div class="news medal-new" style="--m:${MEDAL_COLORS[m.medal]}"><small>${t("world." + WORLDS[m.world])}</small><b>${t("medal." + m.medal)}</b></div>`),
        ...r.achievements.map((a) => `<div class="news ach-new">${ICONS.star}<span><small>${t("new.ach")}</small><b>${t("ach." + a.id)}</b></span></div>`)
      ].join("");
      const unlocked = r.unlocked.length ? `<div class="unlocked">${t("new.skin")}: ${r.unlocked.map((id) => `<span>${swatch(BY_ID[id])}${skinName(id)}</span>`).join("")}</div>` : "";
      const tasks = s.missions.list.length ? `<div class="tasks mini">${s.missions.list.map(taskRow).join("")}</div>` : "";
      const left = META.chestEvery - s.counters.runs % META.chestEvery;
      const chest = s.chest.pending > 0 ? `<button class="btn chest-btn">${t("chest.open")}</button>` : `<div class="note">${t("chest.next", {
        n: left
      })}</div>`;
      return `<div class="rewards">
      <div class="coin-gain">${ICONS.coin}<b class="ccount">+0</b><small>${t("over.coins")}</small></div>
      <div class="lvlrow"><b class="lv">${t("lvl", {
        n: before.level
      })}</b>${bar(before.into / before.need)}<span class="xpgain">${t("xp", {
        n: r.xp
      })}</span></div>
      ${news ? `<div class="news-row">${news}</div>` : ""}
      ${unlocked}${tasks}${chest}
    </div>`;
    };
    screens.animateRewards = (el, r) => {
      const cc = el.querySelector(".ccount");
      const t0 = performance.now();
      const coinStep = () => {
        if (!cc.isConnected) return;
        const u = Math.min(1, (performance.now() - t0) / 1100);
        cc.textContent = "+" + formatNumber(Math.round(r.coins * (1 - (1 - u) ** 3)));
        if (u < 1) requestAnimationFrame(coinStep);
        else cb.onCoins?.();
      };
      setTimeout(() => requestAnimationFrame(coinStep), 400);
      const row = el.querySelector(".lvlrow");
      const fill = row.querySelector(".xpbar i"), lv = row.querySelector(".lv");
      let level = r.levelBefore.level;
      const target = r.levelAfter;
      let k = r.levelBefore.into / r.levelBefore.need;
      const end = target.into / target.need;
      const step = () => {
        if (!el.isConnected) return;
        const goal = level < target.level ? 1 : end;
        k = Math.min(goal, k + 0.025);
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
      setTimeout(() => requestAnimationFrame(step), 900);
      const cbtn = el.querySelector(".chest-btn");
      cbtn?.addEventListener("click", () => cb.onOpenChest(() => {
        if (save().chest.pending <= 0) cbtn.remove();
      }));
    };
    screens.chest = (res, after) => {
      const el = document.createElement("div");
      el.className = "chest-pop";
      el.innerHTML = `<div class="chest-box"><div class="chest-lid"></div><div class="chest-body"></div></div>
      <h3>${t("chest.title")}</h3>
      <div class="chest-items">
        <div class="ci">${ICONS.coin}<b>+${formatNumber(res.coins)}</b></div>
        <div class="ci"><b>${t("xp", {
        n: res.xp
      })}</b></div>
        ${res.skin ? `<div class="ci skin">${swatch(BY_ID[res.skin])}<b>${skinName(res.skin)}</b><small>${t("rarity." + BY_ID[res.skin].rarity)}</small></div>` : ""}
      </div>
      <button class="btn primary ok">OK</button>`;
      el.addEventListener("pointerdown", (e) => e.stopPropagation());
      el.querySelector(".ok").addEventListener("click", () => {
        el.remove();
        after?.();
      });
      document.querySelector("#app").appendChild(el);
      setTimeout(() => el.classList.add("open"), 40);
    };
    screens.shop = () => {
      const s = save();
      const el = show("shop", `
      <h2 class="mid">${t("shop.title")}</h2>
      ${coinChip(s.coins)}
      <div class="shop-list">${WORKSHOP.items.map((id) => {
        const lv = s.workshop[id] || 0, cost = nextCost(s, id);
        return `<div class="shop-item">
          <div class="shop-text"><b>${t(`shop.${id}.name`)}</b><small>${t(`shop.${id}.text`)}</small>
            <div class="pips">${Array.from({
          length: WORKSHOP.max
        }, (_, i) => `<i class="${i < lv ? "on" : ""}"></i>`).join("")}</div></div>
          ${cost == null ? `<span class="shop-max">${t("shop.max")}</span>` : `<button class="btn buy" data-id="${id}" ${s.coins < cost ? "disabled" : ""}>${ICONS.coin}${formatNumber(cost)}</button>`}
        </div>`;
      }).join("")}</div>
      <div class="note">${t("shop.note")}</div>
      <button class="btn primary back primary-action">${t("back")}</button>`);
      el.querySelectorAll(".buy").forEach((b) => b.addEventListener("click", () => {
        if (cb.onBuy(b.dataset.id)) screens.shop();
      }));
      back(el);
      cb.markSeen("shop");
    };
    screens.deck = () => {
      const s = save();
      const lv = levelOf(s.profile.xp).level;
      const have = CARDS.filter((c) => c.lv <= lv).length;
      const el = show("deck", `
      <h2 class="mid">${t("deck.title")}</h2>
      <div class="note">${t("deck.count", {
        n: have,
        m: CARDS.length
      })} \xB7 ${t("lvl", {
        n: lv
      })}</div>
      <div class="deck-grid">${CARDS.map((c) => cardTile(c.id, c.lv > lv, c.lv)).join("")}</div>
      <div class="note">${t("deck.note")}</div>
      <button class="btn primary back primary-action">${t("back")}</button>`);
      back(el);
      cb.markSeen("deck");
    };
    screens.wardrobe = (slot = "body") => {
      const s = save();
      const items = ITEMS.filter((i) => i.slot === slot);
      const el = show("wardrobe", `
      <h2 class="mid">${t("wardrobe.title")}</h2>
      <div class="prev-box">${cannonPreview(s)}</div>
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
      <div class="note">${t("wardrobe.note")}</div>
      <button class="btn primary back primary-action">${t("back")}</button>`);
      el.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => screens.wardrobe(b.dataset.slot)));
      el.querySelectorAll(".skin:not(.locked)").forEach((b) => b.addEventListener("click", () => {
        cb.onEquip(b.dataset.id);
        screens.wardrobe(slot);
      }));
      back(el);
      cb.markSeen("wardrobe");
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
      <div class="streak">${META.streakCoins.map((c, i) => `<div class="sday ${i < day ? "on" : ""} ${i === 6 ? "big" : ""}"><small>${t("streak.day", {
        d: i + 1
      })}</small><b>${c}</b></div>`).join("")}</div>
      ${s.chest.pending ? `<button class="btn chest-btn">${t("chest.open")}</button><div class="note">${t("chest.pending", {
        n: s.chest.pending
      })}</div>` : `<div class="note">${t("chest.next", {
        n: META.chestEvery - s.counters.runs % META.chestEvery
      })}</div>`}
      <button class="btn primary back primary-action">${t("back")}</button>`);
      back(el);
      el.querySelector(".chest-btn")?.addEventListener("click", () => cb.onOpenChest(() => screens.tasks()));
      cb.markSeen("tasks");
    };
    screens.trophies = () => {
      const s = save();
      const el = show("trophies", `
      <h2 class="mid">${t("trophies.title")}</h2>
      <h3>${t("medals.title")}</h3>
      <div class="medal-row">${WORLDS.map((w, k) => {
        const m = s.medals[k] || 0;
        return `<div class="wmedal m${m}" style="--m:${MEDAL_COLORS[m]}"><i></i><b>${t("world." + w)}</b><small>${t("medal." + m)}</small></div>`;
      }).join("")}</div>
      <div class="note">${t("medal.hint")}</div>
      <div class="ach-list">${ACHIEVEMENTS.map((a) => `<div class="ach ${s.achievements[a.id] ? "got" : ""}">${ICONS.star}<span>${t("ach." + a.id)}</span><small>${s.achievements[a.id] ? "\u2713" : a.xp + " XP"}</small></div>`).join("")}</div>
      <button class="btn primary back primary-action">${t("back")}</button>`);
      back(el);
      cb.markSeen("trophies");
    };
    screens.metaBar = (info) => `
    <div class="meta-top"><span class="lvchip"><b>${t("lvl", {
      n: info.level.level
    })}</b>${bar(info.level.into / info.level.need)}</span>${coinChip(info.coins)}</div>
    <div class="menu-row">${[
      "shop",
      "deck",
      "wardrobe",
      "tasks",
      "trophies"
    ].map((k) => `<button class="mbtn" data-go="${k}"><span class="mico">${ICONS[k === "shop" ? "shop" : k === "trophies" ? "trophy" : k]}</span>${t("menu." + k)}${info.news[k] ? '<i class="dot"></i>' : ""}</button>`).join("")}</div>`;
    screens.MAX_CARD_LEVEL = MAX_CARD_LEVEL;
    return screens;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/ui/screens.js
  var rivalColor = (id) => LADDER.rivals[id] || LADDER.fallen;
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
        const el = show("title", `
        <div class="logo"><span>GATE</span><span>BURST</span></div>
        <div class="title-best">${info.best > 0 ? t("title.best", {
          n: formatNumber(info.best),
          w: info.wave
        }) : t("title.first")}</div>
        ${info.rival ? `<div class="title-rival" style="color:${rivalColor(info.rival.id)}"><i></i><span>${t("title.rival", {
          name: info.rival.name,
          w: info.rival.wave
        })}</span></div>` : ""}
        ${info.meta ? screens.metaBar(info.meta) : ""}
        <button class="btn play primary-action${info.daily ? " with-daily" : ""}">${t("title.play")}</button>
        ${info.daily ? `<button class="daily-btn">${t("title.daily")}<small>${info.daily.best > 0 ? t("title.dailyBest", {
          n: formatNumber(info.daily.best),
          w: info.daily.wave
        }) : t("title.dailyNew")}</small>${info.daily.best > 0 ? "" : '<span class="dot"></span>'}</button>` : ""}
        ${info.keys ? `<div class="keys">${t("title.keys")}</div>` : ""}
        <button class="icon-btn settings-btn" aria-label="${t("set.title")}">${ICONS.gear}</button>`);
        el.querySelector(".play").addEventListener("click", () => cb.onPlay());
        el.querySelector(".daily-btn")?.addEventListener("click", () => cb.onDaily());
        el.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => screens[b.dataset.go]()));
        el.querySelector(".settings-btn").addEventListener("click", () => {
          backTo = () => cb.onMenu();
          screens.settings();
        });
      },
      pause() {
        const el = show("pause", `
        <h2 class="big">${t("pause.title")}</h2>
        <button class="btn primary resume primary-action">${t("pause.resume")}</button>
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
        const toggle = (key, label, note) => `<div class="set-row"><span>${t(label)}${note ? `<small>${t(note)}</small>` : ""}</span><button class="toggle ${s[key] ? "on" : ""}" data-key="${key}">${t(s[key] ? "on" : "off")}</button></div>`;
        const choice = (key, label, values, lab) => `<div class="set-row"><span>${t(label)}</span><div class="choices">${values.map((v) => `<button class="choice ${s[key] === v ? "on" : ""}" data-key="${key}" data-value="${v}">${lab(v)}</button>`).join("")}</div></div>`;
        const el = show("settings", `
        <h2 class="mid">${t("set.title")}</h2>
        <div class="settings-list">
          <div class="set-row"><span>${t("set.music")}</span><input type="range" min="0" max="1" step="0.05" value="${s.music}" data-key="music"></div>
          <div class="set-row"><span>${t("set.sfx")}</span><input type="range" min="0" max="1" step="0.05" value="${s.sfx}" data-key="sfx"></div>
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
      // offer: card ids, levels: id → current level
      cards(offer, levels) {
        const el = show("cards", `
        <h2 class="mid">${t("cards.title")}</h2>
        <div class="card-row">
          ${offer.map((id, i) => `
            <button class="card${i === 0 ? " primary-action" : ""}" data-i="${i}">
              <kbd>${i + 1}</kbd>
              <span class="card-ico">${ICONS.card[id] || ""}</span>
              <b>${t(`card.${id}.name`)}</b>
              <small>${t(`card.${id}.text`)}</small>
              ${levels[id] ? `<em>${t("card.level", {
          n: levels[id] + 1
        })}</em>` : ""}
            </button>`).join("")}
        </div>`);
        el.querySelectorAll(".card").forEach((b) => b.addEventListener("click", () => cb.onCard(Number(b.dataset.i))));
      },
      // r: { kills, wave, best, newBest, bestBurst, time, tip, daily, rival }
      // rival: { name, id, wave, beaten, coins, next: { name, id, wave } | null }
      over(r) {
        const mins = Math.floor(r.time / 60), secs = String(Math.floor(r.time % 60)).padStart(2, "0");
        const rv = r.rival;
        const rivalLine = !rv ? "" : rv.beaten ? `<div class="over-rival win" style="color:${rivalColor(rv.id)}"><i></i><b>${t("over.rivalWin", {
          name: rv.name
        })}</b>${rv.coins ? `<small>+${formatNumber(rv.coins)} ${t("over.coins")}</small>` : ""}</div>
           ${rv.next ? `<div class="over-rival" style="color:${rivalColor(rv.next.id)}"><i></i><span>${t("over.rivalNext", {
          name: rv.next.name,
          w: rv.next.wave
        })}</span></div>` : ""}` : `<div class="over-rival" style="color:${rivalColor(rv.id)}"><i></i><span>${t("over.rivalMiss", {
          name: rv.name,
          w: rv.wave
        })}</span></div>`;
        const record = r.daily ? r.newBest ? `<span class="rec">${t("over.dailyRecord")}</span>` : t("over.dailyBest", {
          n: formatNumber(r.best)
        }) : r.newBest ? `<span class="rec">${t("over.record")}</span>` : t("over.best", {
          n: formatNumber(r.best)
        });
        const el = show("over", `
        ${r.daily ? `<div class="over-mode">${t("title.daily")}</div>` : ""}
        <div class="over-title">${t("over.title")}</div>
        <div class="score-row">
          <div class="score"><b class="count">0</b><small>${t("over.kills")}</small></div>
          <div class="over-wave"><b>${r.wave}</b><small>${t("over.waveLabel")}</small></div>
        </div>
        <div class="over-record">${record}</div>
        ${rivalLine}
        ${r.daily ? `<div class="over-note">${t("over.dailyNote")}</div>` : ""}
        <div class="over-stats">
          <div class="stat"><b>${formatNumber(r.bestBurst)}</b><small>${t("over.bigBurst")}</small></div>
          <div class="stat"><b>${mins}:${secs}</b><small>${t("over.time")}</small></div>
        </div>
        ${r.rewards ? screens.rewardBlock(r.rewards) : ""}
        ${r.canDouble ? `<button class="btn ad-btn double-btn">${ICONS.play}<span>${t("over.double")}</span><em>${t("ad.label")}</em></button>` : ""}
        ${r.tip ? `<div class="over-tip">${t(r.tip)}</div>` : ""}
        <div class="over-actions"><button class="btn again retry primary-action">${t("over.again")}</button>
        <button class="btn small menu">${t("over.menu")}</button></div>`, r.newBest ? "win" : "lose");
        el.querySelector(".retry").addEventListener("click", () => cb.onAgain());
        el.querySelector(".menu").addEventListener("click", () => cb.onMenu());
        if (r.rewards) screens.animateRewards(el, r.rewards);
        const dbl = el.querySelector(".double-btn");
        dbl?.addEventListener("click", async () => {
          dbl.disabled = true;
          const res = await cb.onDouble();
          if (current2 !== "over") return;
          if (res && res.earned) {
            dbl.outerHTML = `<div class="ad-done">${ICONS.coin}<b>${t("over.doubled")}</b></div>`;
            const cc = el.querySelector(".ccount");
            if (cc) cc.textContent = "+" + formatNumber(res.coins);
          } else if (res) {
            dbl.querySelector("span").textContent = t("ad.none");
          }
        });
        const c = el.querySelector(".count");
        const t0 = performance.now();
        const step = () => {
          if (current2 !== "over") return;
          const u = Math.min(1, (performance.now() - t0) / 900);
          c.textContent = formatNumber(Math.round(r.kills * (1 - (1 - u) ** 3)));
          if (u < 1) setTimeout(step, 30);
          else if (r.newBest) cb.onRecord?.();
        };
        step();
      },
      // the wall fell: watch an ad to repair it (once per run), the bar runs out after `secs`
      repair(secs) {
        const el = show("repair", `
        <h2 class="mid">${t("repair.title")}</h2>
        <div class="repair-ico">${ICONS.wall}</div>
        <p class="repair-text">${t("repair.text")}</p>
        <button class="btn primary ad-btn repair-yes primary-action">${ICONS.play}<span>${t("repair.yes")}</span><em>${t("ad.label")}</em></button>
        <div class="offer-bar"><i style="animation-duration:${secs}s"></i></div>
        <button class="btn small repair-no">${t("repair.no")}</button>`);
        el.querySelector(".repair-yes").addEventListener("click", (e) => {
          e.currentTarget.disabled = true;
          cb.onRepair(true);
        });
        el.querySelector(".repair-no").addEventListener("click", () => cb.onRepair(false));
      },
      message(text) {
        show("message", `<div class="mid">${text}</div>`);
      }
    };
    return addMetaScreens(screens, show, cb);
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/ui/hud.js
  var FLAG = '<svg viewBox="0 0 16 16"><path d="M3 1v14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M4 2h9l-2.5 3.2L13 8.5H4z" fill="currentColor"/></svg>';
  var MINI_CANNON = '<svg viewBox="0 0 20 16"><rect x="8" y="0.5" width="4" height="8" rx="1.6" fill="currentColor"/><path d="M2 15a8 7 0 0 1 16 0z" fill="currentColor"/><circle cx="7.5" cy="11" r="1.4" fill="#0b0420"/><circle cx="12.5" cy="11" r="1.4" fill="#0b0420"/></svg>';
  function createHud(app, cb) {
    const el = document.createElement("div");
    el.className = "hud";
    el.hidden = true;
    el.innerHTML = `
    <div class="topbar">
      <button class="pause-btn" aria-label="${t("pause")}"><i></i><i></i></button>
      <div class="wavebox"><div class="wave-label"></div><div class="wave-bar"><i></i></div></div>
      <div class="kills"><span class="ico">${ICONS.skull}</span><b>0</b></div>
      <div class="wallbar" aria-label="${t("hud.wall")}"><span class="ico">${ICONS.wall}</span><div class="bar"><i></i></div></div>
    </div>
    <div class="ladder" hidden aria-label="${t("hud.ladder")}">
      <div class="lad-track"><i class="lad-fill"></i></div>
      <div class="lad-ticks"></div>
      <div class="lad-flag" hidden>${FLAG}</div>
      <div class="lad-rival" hidden><span class="lad-name"></span>${MINI_CANNON}</div>
      <div class="lad-me"></div>
    </div>
    <div class="zone drag-zone" hidden><span>${ICONS.hand}</span><em></em></div>
    <div class="zone burst-zone" hidden><span>${ICONS.burst}</span><em>${t("hud.burst")}</em></div>`;
    app.appendChild(el);
    const banner = document.createElement("div");
    banner.className = "banner";
    app.appendChild(banner);
    const hand = document.createElement("div");
    hand.className = "tut-hand";
    hand.hidden = true;
    hand.innerHTML = `<div class="hand-ico">${ICONS.hand}</div><span></span>`;
    app.appendChild(hand);
    const toast = document.createElement("div");
    toast.className = "toast";
    app.appendChild(toast);
    const $ = (s) => el.querySelector(s);
    $(".pause-btn").addEventListener("pointerdown", (e) => e.stopPropagation());
    $(".pause-btn").addEventListener("click", () => cb.onPause());
    let bannerTimer = 0, toastTimer = 0, zoneTimer = 0;
    let shownKills = -1, shownWall = -1, shownWave = "";
    let lad = null;
    const pct = (p) => `${Math.max(0, Math.min(100, p / lad.top * 100))}%`;
    function ladderScale(need) {
      const top = Math.max(10, Math.ceil((need + 2) / 5) * 5);
      if (lad.top === top) return;
      lad.top = top;
      const ticks = [];
      for (let w = 5; w < top; w += 5) ticks.push(`<b style="bottom:${pct(w)}">${w}</b>`);
      $(".lad-ticks").innerHTML = ticks.join("");
      const flag = $(".lad-flag");
      flag.hidden = !(lad.best > 0);
      flag.style.bottom = pct(lad.best);
    }
    return {
      el,
      show(v) {
        el.hidden = !v;
        if (!v) {
          hand.hidden = true;
          banner.className = "banner";
        }
      },
      set(run) {
        const label = t("hud.wave", {
          n: Math.max(1, run.wave)
        });
        if (label !== shownWave) {
          shownWave = label;
          $(".wave-label").textContent = label;
        }
        const k = run.waveTotal > 0 ? 1 - run.waveLeft / run.waveTotal : 0;
        $(".wave-bar i").style.transform = `scaleX(${run.phase === "wave" ? Math.max(0, Math.min(1, k)) : 1})`;
        if (run.kills !== shownKills) {
          shownKills = run.kills;
          $(".kills b").textContent = formatNumber(run.kills);
        }
        const w = Math.round(run.wall / run.wallMax * 100);
        if (w !== shownWall) {
          if (w < shownWall) {
            const b = $(".wallbar");
            b.classList.remove("hit");
            void b.offsetWidth;
            b.classList.add("hit");
          }
          shownWall = w;
          $(".wallbar .bar i").style.transform = `scaleX(${Math.max(0, w / 100)})`;
          $(".wallbar").classList.toggle("low", w <= 25);
          $(".wallbar").classList.toggle("mid", w > 25 && w <= 50);
        }
      },
      // controls: 'anywhere' | 'moveLeft' | 'moveRight'; show: show the zones for a while
      controls(mode, show, touch) {
        el.dataset.controls = mode;
        const drag = $(".drag-zone"), burst = $(".burst-zone");
        clearTimeout(zoneTimer);
        const split = mode !== "anywhere";
        burst.hidden = !touch || !split;
        drag.hidden = !touch || !split && !show;
        $(".drag-zone em").textContent = t("tut.move");
        drag.classList.toggle("fade", !split);
        if (touch && !split && show) zoneTimer = setTimeout(() => {
          drag.hidden = true;
        }, 3500);
      },
      banner(text, kind = "") {
        clearTimeout(bannerTimer);
        banner.textContent = text;
        banner.className = "banner";
        void banner.offsetWidth;
        banner.className = `banner show ${kind}`;
        bannerTimer = setTimeout(() => {
          banner.className = "banner";
        }, 1400);
      },
      // tutorial hand at screen point; kind 'drag' (left-right) or 'tap'
      hand(kind, x, y, word) {
        if (!kind) {
          hand.hidden = true;
          return;
        }
        hand.hidden = false;
        hand.className = `tut-hand ${kind}`;
        hand.style.left = `${x}px`;
        hand.style.top = `${y}px`;
        hand.querySelector("span").textContent = word || "";
      },
      toast(text) {
        clearTimeout(toastTimer);
        toast.textContent = text;
        toast.classList.add("show");
        toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
      },
      reset() {
        shownKills = -1;
        shownWall = -1;
        shownWave = "";
      },
      // ladder({ best, rival: { name, id, wave } | null }) at the start of a run; null hides it
      ladder(cfg) {
        const box = $(".ladder");
        box.hidden = !cfg;
        if (!cfg) {
          lad = null;
          return;
        }
        lad = {
          top: 0,
          best: cfg.best || 0,
          rival: cfg.rival
        };
        $(".lad-me").style.background = LADDER.me;
        $(".lad-flag").style.color = LADDER.record;
        const rv = $(".lad-rival");
        rv.hidden = !cfg.rival;
        if (cfg.rival) {
          rv.style.color = LADDER.rivals[cfg.rival.id] || LADDER.fallen;
          rv.classList.remove("down");
          $(".lad-name").textContent = cfg.rival.name;
        }
        ladderScale(Math.max(lad.best, cfg.rival ? cfg.rival.wave : 0));
        this.ladderAt(0, cfg.rival ? {
          p: 0,
          down: false
        } : null);
      },
      // p: where you are (waves), rp: where the rival is ({ p, down })
      ladderAt(p, rp) {
        if (!lad) return;
        if (p > lad.top - 1) ladderScale(p);
        $(".lad-me").style.bottom = pct(p);
        $(".lad-fill").style.transform = `scaleY(${Math.max(0, Math.min(1, p / lad.top))})`;
        $(".lad-flag").classList.toggle("passed", lad.best > 0 && p >= lad.best);
        if (rp && lad.rival) {
          const rv = $(".lad-rival");
          rv.style.bottom = pct(rp.p);
          if (rp.down !== rv.classList.contains("down")) {
            rv.classList.toggle("down", rp.down);
            if (rp.down) rv.style.color = LADDER.fallen;
          }
          rv.classList.toggle("passed", p >= lad.rival.wave);
        }
      }
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/core/rng.js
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/core/sim.js
  var nextId = 1;
  function createRun(opts = {}) {
    const seed = opts.seed ?? 1;
    const shop = {
      fire: 0,
      gates: 0,
      wall: 0,
      ...opts.workshop || {}
    };
    const deck = new Set(opts.deck || startDeck());
    const wallStart = Math.round(WALL.hp * (1 + WORKSHOP.fx.wall * shop.wall));
    const rng = {
      wave: createRng(hashSeed(seed, "wave")),
      gate: createRng(hashSeed(seed, "gate")),
      card: createRng(hashSeed(seed, "card"))
    };
    const run = {
      seed,
      tutorial: !!opts.tutorial,
      t: 0,
      wave: 0,
      phase: "break",
      phaseT: 0,
      wall: wallStart,
      wallMax: wallStart,
      workshop: shop,
      lastStand: false,
      kills: 0,
      killsF: 0,
      cannon: {
        x: 50,
        fireT: 0.5
      },
      gates: FIELD.gateX.map((x, i) => ({
        i,
        x,
        n: 0,
        value: {
          op: "mul",
          n: 2
        },
        trap: false,
        open: true,
        flash: 0
      })),
      own: [],
      enemies: [],
      shots: [],
      plan: [],
      planT: 0,
      waveTotal: 0,
      waveLeft: 0,
      cards: {},
      offer: null,
      warnings: [],
      seen: {
        shield: false,
        runner: false,
        giant: false
      },
      events: [],
      stats: {
        bursts: 0,
        bestBurst: 0,
        passed: 0,
        shots: 0,
        escaped: 0,
        leaked: 0,
        giants: 0,
        cards: 0,
        waveTime: 0,
        cleanWaves: 0,
        worlds: []
      },
      waveHit: false
    };
    const ev = (type, data = {}) => run.events.push({
      type,
      ...data
    });
    const stacks = (id) => run.cards[id] || 0;
    run.gateHalf = () => FIELD.gateHalf * (1 + GATE.widthFx * stacks("wide"));
    run.fireRate = () => CANNON.fireRate * (1 + CARD_FX.rapid * stacks("rapid")) * (1 + WORKSHOP.fx.fire * shop.fire);
    run.coinBonus = () => 1 + CARD_FX.greed * stacks("greed");
    const slow = (e) => (1 - CARD_FX.frost * stacks("frost")) * (e.type === "giant" ? 1 - CARD_FX.chains * stacks("chains") : 1);
    const heal = (k) => {
      run.wall = Math.min(run.wallMax, run.wall + run.wallMax * k);
    };
    run.perShot = () => 1 + CARD_FX.double * stacks("double");
    run.burstSpeed = () => BURST.speed * (1 + CARD_FX.rush * stacks("rush"));
    run.openGates = () => run.gates.filter((g) => g.open);
    run.gateAt = (x) => {
      let best = null;
      for (const g of run.gates) if (g.open && (!best || Math.abs(g.x - x) < Math.abs(best.x - x))) best = g;
      return best;
    };
    function rollBase(w) {
      if (w <= 2 && run.tutorial) return {
        op: "mul",
        n: 3
      };
      let sum = 0;
      for (const v of GATE.values) sum += v.w;
      let r = rng.gate.next() * sum;
      for (const v of GATE.values) {
        r -= v.w;
        if (r <= 0) return {
          op: v.op,
          n: v.n
        };
      }
      return {
        op: "mul",
        n: 2
      };
    }
    const upgrade = (v) => stacks("upgrade") && v.op === "mul" && v.n === 2 ? {
      op: "mul",
      n: 3
    } : v;
    function rollGates(w) {
      const before = run.gates.map((g) => g.open);
      for (const g of run.gates) {
        g.open = !(run.tutorial && w <= 2 && g.i !== 1);
        g.trap = false;
        g.base = rollBase(w);
        g.value = upgrade(g.base);
      }
      const open = run.openGates();
      if (w >= GATE.trapFrom && open.length > 1 && rng.gate.chance(GATE.trapChance)) {
        const g = open[Math.floor(rng.gate.next() * open.length)];
        g.trap = true;
        g.base = g.value = {
          ...GATE.traps[Math.floor(rng.gate.next() * GATE.traps.length)]
        };
        g.flash = 1.5;
        ev("trap", {
          gate: g.i,
          wave: w
        });
      }
      const usable = open.filter((g) => !g.trap);
      if (!usable.some((g) => g.base.op === "mul" && g.base.n >= 3)) {
        const g = usable[Math.floor(rng.gate.next() * usable.length)];
        g.base = {
          op: "mul",
          n: 3
        };
        g.value = upgrade(g.base);
      }
      const power2 = Math.max(...usable.map((g) => g.base.op === "add" ? GATE.fair.add : g.base.n));
      run.fair = Math.max(GATE.fair.min, Math.min(GATE.fair.max, Math.pow(power2 / GATE.fair.ref, GATE.fair.exp)));
      run.rolledFor = w;
      run.gates.forEach((g, i) => {
        if (g.open && !before[i]) ev("gateOpen", {
          gate: i
        });
      });
      if (shop.gates > 0 && !(run.tutorial && w <= 2)) {
        for (const g of open) if (!g.trap && rng.gate.chance(WORKSHOP.fx.gates * shop.gates)) g.value = betterValue(g.value);
      }
      if (stacks("golden")) {
        let best = null;
        for (const g of open) if (!g.trap && (!best || applyGate(g.value, 1) > applyGate(best.value, 1))) best = g;
        if (best) best.value = betterValue(best.value);
      }
    }
    function planWave(w) {
      const total = Math.round(enemiesInWave(w, run.tutorial) * (run.tutorial && w <= 2 ? 1 : run.fair));
      const mix = mixOfWave(w);
      const dur = Math.min(WAVES.spawnMax, WAVES.spawnMin + 0.45 * (w - 1));
      const groupSize = Math.max(2, Math.min(45, 2 + total / 12));
      const counts = {
        shield: Math.round(total * mix.shield),
        runner: Math.round(total * mix.runner)
      };
      counts.grunt = Math.max(0, total - counts.shield - counts.runner);
      const plan = [];
      for (const type of [
        "grunt",
        "shield",
        "runner"
      ]) {
        let left = counts[type];
        const size = type === "grunt" ? groupSize : Math.max(2, groupSize * 0.6);
        while (left > 0) {
          const n = Math.min(left, Math.max(1, Math.round(size * rng.wave.range(0.55, 1.45))));
          left -= n;
          const early = type === "grunt" ? 0 : WAVES.warnTime + 0.3;
          plan.push({
            type,
            n,
            t: rng.wave.range(early, dur),
            ...laneSpot()
          });
        }
      }
      if (isBossWave(w)) plan.push({
        type: "giant",
        n: 1,
        t: dur * 0.45 + WAVES.warnTime,
        fair: run.fair,
        ...laneSpot()
      });
      plan.sort((a, b) => a.t - b.t);
      run.waveTotal = plan.reduce((s, p) => s + p.n, 0);
      for (const type of [
        "shield",
        "runner",
        "giant"
      ]) {
        const first = plan.find((p) => p.type === type);
        if (first && (type === "giant" || !run.seen[type])) {
          run.warnings.push({
            type,
            x: first.x,
            at: first.t - WAVES.warnTime,
            until: first.t + 0.4,
            shown: false
          });
          run.seen[type] = true;
        }
      }
      return plan;
    }
    function laneSpot() {
      const gate = Math.floor(rng.wave.next() * 3);
      const lim = FUNNEL.neckHalf - 3;
      const x = 50 + Math.max(-lim, Math.min(lim, (FIELD.gateX[gate] - 50) * 0.4 + rng.wave.range(-6, 6)));
      return {
        gate,
        x
      };
    }
    const targetGate = (gi) => run.gates[gi] && run.gates[gi].open ? run.gates[gi] : run.gateAt(FIELD.gateX[gi] ?? 50);
    function spawn(p, hold) {
      const def = ENEMY[p.type];
      const hpPer = p.type === "giant" ? Math.round(giantHp(run.wave) * (p.fair ?? 1)) : p.type === "shield" ? Math.max(1, def.hp - CARD_FX.breaker * stacks("breaker")) : def.hp;
      const s = {
        id: nextId++,
        side: "enemy",
        type: p.type,
        n: p.n,
        hpPer,
        hp: p.n * hpPer,
        hpMax: p.n * hpPer,
        x: p.x,
        y: FIELD.spawnY - (hold ? rng.wave.range(0, 5) : 0),
        r: radiusOf(p.n, p.type === "giant"),
        speed: speedOfWave(run.wave) * def.speed,
        state: hold ? "hold" : "march",
        gate: targetGate(p.gate ?? 1).i,
        want: p.gate ?? 1,
        fight: false,
        born: run.t
      };
      run.enemies.push(s);
      if (p.type === "giant") {
        ev("giant", {
          x: s.x
        });
        if (stacks("reinforce") && !hold) {
          for (const g of run.openGates()) if (!g.trap) release(g, CARD_FX.reinforce, true);
        }
      }
    }
    function startWave() {
      run.wave++;
      run.phase = "wave";
      run.phaseT = 0;
      run.planT = 0;
      const w = run.wave;
      if (run.rolledFor !== w) rollGates(w);
      if (stacks("supply")) {
        for (const g of run.openGates()) if (!g.trap) release(g, CARD_FX.supply * stacks("supply"), true);
      }
      if (run.plannedFor !== w) run.plan = planWave(w);
      run.plannedFor = w;
      for (const e of run.enemies) {
        if (e.state === "hold") {
          e.state = "march";
          e.gate = targetGate(e.want ?? e.gate).i;
        }
      }
      ev("wave", {
        wave: w,
        world: worldOfWave(w),
        boss: isBossWave(w)
      });
    }
    function endWave() {
      run.stats.waveTime = run.t;
      if (!run.waveHit) run.stats.cleanWaves++;
      run.waveHit = false;
      if (run.wave % WAVES.worldEvery === 0) {
        const k = run.wave / WAVES.worldEvery - 1;
        if (k < 3) run.stats.worlds[k] = run.wall / run.wallMax;
      }
      if (stacks("repair")) heal(CARD_FX.repair * stacks("repair"));
      ev("clear", {
        wave: run.wave
      });
      if (run.wave % WAVES.cardEvery === 0 && opts.cards !== false) {
        offerCards();
        run.phase = "cards";
      } else {
        startBreak();
      }
    }
    function startBreak() {
      run.phase = "break";
      run.phaseT = 0;
      const w = run.wave + 1;
      const keepWave = run.wave;
      run.wave = w;
      rollGates(w);
      run.plan = planWave(w);
      run.plannedFor = w;
      while (run.plan.length && run.plan[0].t < 1.2 && run.plan[0].type !== "giant") spawn(run.plan.shift(), true);
      run.wave = keepWave;
    }
    function offerCards() {
      const pool = CARDS.filter((c) => deck.has(c.id) && stacks(c.id) < c.max && !(c.id === "mortar" && run.wall >= run.wallMax));
      const offer = [];
      const core = pool.filter((c) => CARD_CORE.includes(c.id));
      if (core.length) {
        const c = core[Math.floor(rng.card.next() * core.length)];
        offer.push(c.id);
        pool.splice(pool.indexOf(c), 1);
      }
      while (offer.length < 3 && pool.length) offer.push(pool.splice(Math.floor(rng.card.next() * pool.length), 1)[0].id);
      if (offer.length > 1) {
        const j = Math.floor(rng.card.next() * offer.length);
        [offer[0], offer[j]] = [
          offer[j],
          offer[0]
        ];
      }
      run.offer = offer;
      ev("cards", {
        offer
      });
    }
    run.chooseCard = (i) => {
      if (run.phase !== "cards" || !run.offer) return false;
      const id = run.offer[Math.max(0, Math.min(run.offer.length - 1, i))];
      run.cards[id] = stacks(id) + 1;
      run.stats.cards++;
      if (id === "mortar") run.wall = Math.min(run.wallMax, run.wall + run.wallMax * CARD_FX.mortar);
      if (id === "armor") {
        const add = Math.round(WALL.hp * CARD_FX.armor);
        run.wallMax += add;
        run.wall += add;
      }
      if (id === "upgrade") {
        for (const g of run.gates) if (!g.trap) g.value = upgrade(g.value);
      }
      run.offer = null;
      ev("card", {
        id
      });
      startBreak();
      return true;
    };
    function release(g, n, raw = false) {
      if (n <= 0) return 0;
      const x = g.x, y = FIELD.wallY - FIELD.wallHalf - 1;
      let s = null;
      for (const o of run.own) {
        if (o.fight || o.n <= 0) continue;
        if (Math.hypot(o.x - x, o.y - y) <= o.r + BURST.join) {
          s = o;
          break;
        }
      }
      if (s) {
        s.n += n;
        s.r = radiusOf(s.n);
      } else {
        s = {
          id: nextId++,
          side: "own",
          n,
          x,
          y,
          r: radiusOf(n),
          speed: run.burstSpeed(),
          fight: false,
          born: run.t,
          big: false,
          moment: 0
        };
        run.own.push(s);
      }
      run.stats.passed += n;
      ev("pass", {
        gate: g.i,
        n,
        raw
      });
      return n;
    }
    function crowdMoments() {
      for (const s of run.own) {
        const n = Math.floor(s.n);
        if (n > run.stats.bestBurst) run.stats.bestBurst = n;
        const m = s.moment || 0;
        if (m < BURST.moments.length && n >= BURST.moments[m]) {
          s.moment = m + 1;
          s.big = true;
          run.stats.bursts++;
          ev("crowd", {
            x: s.x,
            y: s.y,
            size: BURST.moments[m]
          });
        }
      }
    }
    function hurt(e, amount) {
      const use = Math.min(amount, e.hp);
      if (use <= 0) return 0;
      const before = e.n;
      e.hp -= use;
      if (e.hp < 1e-6) e.hp = 0;
      e.n = e.hp > 0 ? Math.ceil(e.hp / e.hpPer - 1e-9) : 0;
      const killed = e.type === "giant" ? use : before - e.n;
      run.killsF += killed;
      run.kills = Math.floor(run.killsF + 1e-6);
      if (killed > 0 || e.hp === 0) ev("kill", {
        x: e.x,
        y: e.y,
        n: killed,
        kind: e.type,
        dead: e.hp === 0
      });
      if (e.hp === 0 && e.type === "giant") {
        run.stats.giants++;
        ev("giantDown", {
          x: e.x,
          y: e.y
        });
        if (stacks("bounty") && run.phase !== "over") heal(CARD_FX.bounty * stacks("bounty"));
      }
      e.r = radiusOf(e.n, e.type === "giant");
      return use;
    }
    const clashRate = (ra, rb) => CLASH.base + CLASH.perRadius * (ra + rb);
    const power = (e) => (1 + CARD_FX.rally * stacks("rally")) * (e.type === "giant" ? 1 + CARD_FX.slayer * stacks("slayer") : 1);
    function moveOwn(s, dt) {
      let best = null, bd = BURST.seek * (1 + CARD_FX.magnet * stacks("magnet"));
      for (const e of run.enemies) {
        if (e.hp <= 0 || e.state !== "march" && e.state !== "front") continue;
        if (e.y > s.y + 6) continue;
        const d2 = Math.hypot(e.x - s.x, e.y - s.y) - e.r - s.r;
        if (d2 < bd) {
          bd = d2;
          best = e;
        }
      }
      s.target = best ? best.id : 0;
      let tx, ty;
      if (best) {
        tx = best.x;
        ty = best.y;
      } else {
        tx = 50 + (s.x - 50) * (s.y < FUNNEL.openY ? 0.6 : 1);
        ty = s.y - 20;
      }
      const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy) || 1;
      const step = Math.min(d, s.speed * dt);
      s.x += dx / d * step;
      s.y += dy / d * step;
      s.y = Math.min(s.y, FIELD.wallY - FIELD.wallHalf - 1);
      const lim = Math.max(0, funnelHalf(s.y) - s.r * 0.6);
      s.x = Math.max(50 - lim, Math.min(50 + lim, s.x));
    }
    function mergeOwn() {
      for (let i = 0; i < run.own.length; i++) {
        const a = run.own[i];
        if (a.n <= 0) continue;
        for (let j = i + 1; j < run.own.length; j++) {
          const b = run.own[j];
          if (b.n <= 0) continue;
          const rr = (a.r + b.r) * 0.55;
          if ((a.x - b.x) ** 2 + (a.y - b.y) ** 2 > rr * rr) continue;
          const n = a.n + b.n;
          a.x = (a.x * a.n + b.x * b.n) / n;
          a.y = (a.y * a.n + b.y * b.n) / n;
          a.n = n;
          a.r = radiusOf(n);
          a.big = a.big || b.big || n >= BURST.bigMoment;
          a.speed = Math.max(a.speed, b.speed);
          b.n = 0;
          ev("merge", {
            x: a.x,
            y: a.y,
            n: Math.ceil(n)
          });
        }
      }
      run.own = run.own.filter((o) => o.n > 0);
    }
    run.step = (dt, input = {}) => {
      run.events.length = 0;
      if (run.phase === "cards") return run;
      run.t += dt;
      run.phaseT += dt;
      const over = run.phase === "over";
      const c = run.cannon;
      if (!over) {
        if (typeof input.targetX === "number") {
          const tx = Math.max(FIELD.cannonMin, Math.min(FIELD.cannonMax, input.targetX));
          const step = CANNON.speed * dt;
          c.x += Math.max(-step, Math.min(step, tx - c.x));
        }
        c.fireT += dt * run.fireRate();
        while (c.fireT >= 1) {
          c.fireT -= 1;
          const every = stacks("volley") ? CARD_FX.volley + 1 - stacks("volley") : 0;
          const triple = every && run.stats.shots % every === every - 1;
          run.shots.push({
            x: c.x + (run.perShot() > 1 ? run.stats.shots % 2 ? 1.2 : -1.2 : 0),
            y: FIELD.cannonY - 5,
            n: run.perShot() * (triple ? 3 : 1),
            big: triple
          });
          run.stats.shots++;
          ev("shot", {
            x: c.x
          });
        }
      }
      if (run.phase === "break" && run.phaseT >= WAVES.breakTime) startWave();
      if (run.phase === "wave") {
        run.planT += dt;
        while (run.plan.length && run.plan[0].t <= run.planT) spawn(run.plan.shift(), false);
        for (const w of run.warnings) if (!w.shown && run.planT >= w.at) {
          w.shown = true;
          ev("warn", {
            kind: w.type,
            x: w.x
          });
        }
        run.warnings = run.warnings.filter((w) => run.planT < w.until);
      }
      const wallFace = FIELD.wallY + FIELD.wallHalf;
      for (let i = run.shots.length - 1; i >= 0; i--) {
        const s = run.shots[i];
        s.y -= CANNON.shotSpeed * dt;
        let gone = false;
        for (const e of run.enemies) {
          if (e.state !== "through" || e.hp <= 0) continue;
          const dx = e.x - s.x, dy = e.y - s.y;
          if (dx * dx + dy * dy < (e.r + 1) * (e.r + 1)) {
            const k = power(e);
            s.n -= hurt(e, s.n * k) / k;
            ev("spark", {
              x: s.x,
              y: s.y
            });
            if (s.n <= 1e-6) {
              gone = true;
              break;
            }
          }
        }
        if (!gone && s.y <= wallFace) {
          let g = run.gateAt(s.x);
          if (g && Math.abs(g.x - s.x) > run.gateHalf() && stacks("ricochet")) {
            let best = null;
            for (const o of run.gates) if (o.open && !o.trap && (!best || Math.abs(o.x - s.x) < Math.abs(best.x - s.x))) best = o;
            if (best) {
              g = best;
              s.x = g.x;
            }
          }
          if (g && Math.abs(g.x - s.x) <= run.gateHalf()) {
            const n = g.trap && stacks("proof") ? s.n : applyGate(g.value, s.n);
            g.flash = Math.max(g.flash, 0.12);
            if (g.trap) ev("trap", {
              gate: g.i,
              hit: true
            });
            if (n > 0) release(g, n);
            else ev("fizzle", {
              gate: g.i,
              x: s.x,
              y: wallFace
            });
          } else {
            ev("fizzle", {
              x: s.x,
              y: wallFace
            });
          }
          gone = true;
        }
        if (gone) run.shots.splice(i, 1);
      }
      for (const s of run.own) s.fight = false;
      for (const e of run.enemies) e.fight = false;
      for (const s of run.own) {
        for (const e of run.enemies) {
          if (e.hp <= 0 || s.n <= 0) continue;
          const dx = e.x - s.x, dy = e.y - s.y, rr = e.r + s.r;
          if (dx * dx + dy * dy < rr * rr * 0.8) {
            s.fight = e.fight = true;
            const k = power(e);
            const used = hurt(e, Math.min(s.n, clashRate(s.r, e.r) * dt) * k) / k;
            s.n -= used;
            if (s.n < 1e-6) s.n = 0;
            s.r = radiusOf(s.n);
            if (used > 0) ev("clash", {
              x: (s.x + e.x) / 2,
              y: (s.y + e.y) / 2
            });
          }
        }
      }
      for (let i = run.own.length - 1; i >= 0; i--) {
        const s = run.own[i];
        if (s.n <= 0) {
          run.own.splice(i, 1);
          continue;
        }
        if (!s.fight) moveOwn(s, dt);
        if (s.y < FIELD.top - s.r - 4) {
          run.stats.escaped += Math.ceil(s.n);
          ev("escape", {
            x: s.x,
            n: Math.ceil(s.n)
          });
          run.own.splice(i, 1);
        }
      }
      if (BURST.merge) mergeOwn();
      crowdMoments();
      for (const e of run.enemies) {
        if (e.hp <= 0 || e.fight) continue;
        const g = run.gates[e.gate];
        if (e.state === "march") {
          if (!g.open) {
            e.gate = targetGate(e.want ?? e.gate).i;
            continue;
          }
          const inLane = e.y < FUNNEL.neckY;
          const tx = inLane ? e.x : g.x, ty = inLane ? FUNNEL.neckY + 0.5 : FIELD.frontY - e.r * 0.45;
          const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
          const step = e.speed * slow(e) * dt;
          if (!inLane && d <= step) {
            e.x = tx;
            e.y = ty;
            e.state = "front";
          } else if (d > 0) {
            const k = Math.min(1, step / d);
            e.x += dx * k;
            e.y += dy * k;
          }
          if (inLane && e.y >= FUNNEL.neckY) e.y = FUNNEL.neckY;
          const lim = Math.max(0, funnelHalf(e.y) - e.r * 0.5);
          e.x = Math.max(50 - lim, Math.min(50 + lim, e.x));
        } else if (e.state === "front") {
          e.state = "through";
          e.y = Math.max(e.y, FIELD.wallY - FIELD.wallHalf - e.r * 0.3);
        } else if (e.state === "through") {
          e.y += e.speed * slow(e) * dt;
          if (e.y >= FIELD.ownWallY) {
            const dmg = (e.type === "giant" ? ENEMY.giant.dmg : e.n * ENEMY[e.type].dmg) * (1 - CARD_FX.thorns * stacks("thorns"));
            run.stats.leaked += e.n;
            if (!over) {
              run.wall -= dmg;
              run.waveHit = true;
              if (run.wave <= WALL.safeWaves) run.wall = Math.max(run.wall, WALL.safeMin);
              if (stacks("laststand") && !run.lastStand && run.wall > 0 && run.wall < run.wallMax * 0.25) {
                run.lastStand = true;
                heal(CARD_FX.laststand);
                ev("laststand", {});
              }
            }
            ev("wallHit", {
              x: e.x,
              dmg,
              kind: e.type
            });
            e.hp = 0;
            e.leaked = true;
          }
        }
      }
      for (let i = 0; i < run.enemies.length; i++) {
        const a = run.enemies[i];
        if (a.state !== "front" || a.hp <= 0) continue;
        for (let j = i + 1; j < run.enemies.length; j++) {
          const b = run.enemies[j];
          if (b.state !== "front" || b.hp <= 0 || b.gate !== a.gate || b.type !== a.type || a.type === "giant") continue;
          a.hp += b.hp;
          a.n += b.n;
          b.hp = 0;
          b.n = 0;
          b.merged = true;
          a.r = radiusOf(a.n);
          a.y = FIELD.frontY - a.r * 0.45;
        }
      }
      run.enemies = run.enemies.filter((e) => e.hp > 0);
      for (const g of run.gates) if (g.flash > 0) g.flash -= dt;
      if (!over && run.wall <= 0) {
        run.wall = 0;
        run.overFrom = {
          phase: run.phase,
          phaseT: run.phaseT
        };
        run.phase = "over";
        run.phaseT = 0;
        ev("over", {
          kills: run.kills,
          wave: run.wave
        });
        return run;
      }
      if (run.phase === "wave" && !run.plan.length && !run.enemies.some((e) => e.state !== "hold")) endWave();
      run.waveLeft = run.plan.reduce((s, p) => s + p.n, 0) + run.enemies.reduce((s, e) => s + (e.state === "hold" ? 0 : e.n), 0);
      return run;
    };
    run.revive = (share) => {
      if (run.phase !== "over" || run.revived || !run.overFrom) return false;
      run.revived = true;
      run.wall = Math.max(1, run.wallMax * share);
      run.lastStand = false;
      run.enemies = run.enemies.filter((e) => e.state !== "through" && e.state !== "front");
      run.phase = run.overFrom.phase;
      run.phaseT = run.overFrom.phaseT;
      run.events.length = 0;
      ev("revive", {});
      return true;
    };
    run.phase = "break";
    run.phaseT = WAVES.breakTime - (opts.firstDelay ?? 1.5);
    run.wave = 1;
    rollGates(1);
    run.plan = planWave(1);
    run.plannedFor = 1;
    run.wave = 0;
    return run;
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/core/bot.js
  var PROFILES = {
    good: {
      think: 0.1,
      chase: 1,
      trapAvoid: 1,
      gateHold: 0,
      smart: 1,
      randomCards: false,
      wobble: 1
    },
    casual: {
      think: 0.3,
      chase: 0.7,
      trapAvoid: 0.85,
      gateHold: 2.5,
      smart: 0.6,
      randomCards: true,
      wobble: 3
    },
    beginner: {
      think: 0.5,
      chase: 0.4,
      trapAvoid: 0.5,
      gateHold: 4.5,
      smart: 0.35,
      randomCards: true,
      wobble: 5
    }
  };
  var CARD_ORDER = [
    "double",
    "rapid",
    "golden",
    "upgrade",
    "volley",
    "proof",
    "slayer",
    "rally",
    "wide",
    "magnet",
    "frost",
    "ricochet",
    "laststand",
    "armor",
    "repair",
    "thorns",
    "breaker",
    "bounty",
    "chains",
    "reinforce",
    "rush",
    "supply",
    "greed",
    "mortar"
  ];
  function createBot(kind = "good", seed = 1) {
    const p = PROFILES[kind];
    const rng = createRng(hashSeed(seed, "bot", kind));
    let thinkT = 0, targetX = 50, holdGate = 1, holdT = 0;
    const worth = (g) => g.trap ? -1 : applyGate(g.value, 1);
    function pressure(run, g) {
      let sum = 0;
      for (const e of run.enemies) {
        if (e.state === "hold" || e.state === "through") continue;
        const near = 1 / (1 + Math.abs(e.x - g.x) / 15);
        sum += e.hp * near * (e.y > 20 ? 1.5 : 1);
      }
      return sum;
    }
    function bestGate(run, open) {
      let best = null, bv = -Infinity;
      for (const g of open) {
        if (g.trap) continue;
        const v = worth(g) * (1 + pressure(run, g) / 200);
        if (v > bv) {
          bv = v;
          best = g;
        }
      }
      return best;
    }
    function decide(run) {
      if (kind === "idle") return;
      const open = run.gates.filter((g2) => g2.open);
      const leak = run.enemies.filter((e) => e.state === "through").sort((a, b) => b.y - a.y)[0];
      if (leak && rng.next() < p.chase) {
        targetX = leak.x;
        return;
      }
      holdT -= p.think;
      const g = run.gates[holdGate];
      const stale = holdT <= 0 || !g || !g.open || g.trap && rng.next() < p.trapAvoid;
      if (kind === "good" || stale) {
        let pick;
        if (rng.next() < p.smart) pick = bestGate(run, open);
        if (!pick) {
          const choices = open.filter((x) => !(x.trap && rng.next() < p.trapAvoid));
          pick = choices[Math.floor(rng.next() * choices.length)] || open[0];
        }
        holdGate = pick ? pick.i : 1;
        holdT = p.gateHold * rng.range(0.6, 1.4);
      }
      targetX = run.gates[holdGate].x + rng.range(-p.wobble, p.wobble);
    }
    return {
      kind,
      input(run, dt) {
        thinkT -= dt;
        if (thinkT <= 0) {
          thinkT = p ? p.think : 1;
          decide(run);
        }
        return {
          targetX
        };
      },
      chooseCard(offer) {
        if (!offer || !offer.length) return 0;
        if (!p || p.randomCards) return Math.floor(rng.next() * offer.length);
        let best = 0;
        for (let i = 1; i < offer.length; i++) if (CARD_ORDER.indexOf(offer[i]) < CARD_ORDER.indexOf(offer[best])) best = i;
        return best;
      }
    };
  }
  function playRun(createRun2, { kind = "good", seed = 1, tutorial = false, deck, workshop, maxTime = 1200, dt = 1 / 60, onStep } = {}) {
    const run = createRun2({
      seed,
      tutorial,
      deck,
      workshop
    });
    const bot = createBot(kind, seed);
    while (run.phase !== "over" && run.t < maxTime) {
      if (run.phase === "cards") {
        run.chooseCard(bot.chooseCard(run.offer));
        continue;
      }
      run.step(dt, bot.input(run, dt));
      if (onStep) onStep(run);
    }
    return {
      time: run.t,
      wave: run.wave,
      kills: run.kills,
      bestBurst: run.stats.bestBurst,
      bursts: run.stats.bursts,
      cards: run.cards,
      over: run.phase === "over",
      run
    };
  }

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/meta/ads.js
  function createAdState() {
    return {
      runsSince: 0,
      sessionTime: 0,
      rewardedOnThisScreen: false,
      doubled: false
    };
  }
  var adsAvailable = (platform) => !!platform && platform.name !== "standalone";
  function runFinished(st) {
    st.runsSince++;
    st.rewardedOnThisScreen = false;
    st.doubled = false;
  }
  function mayShowInterstitial(st, { newBest = false } = {}) {
    if (st.runsSince < ADS.every) return false;
    if (st.sessionTime < ADS.firstAfter) return false;
    if (newBest || st.rewardedOnThisScreen) return false;
    return true;
  }
  function interstitialShown(st) {
    st.runsSince = 0;
  }
  var mayRepair = (run, mode) => mode === "endless" && !run.tutorial && !run.revived && run.phase === "over";
  var mayDouble = (st, mode, coins) => mode === "endless" && !st.doubled && coins > 0;

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/meta/rivals.js
  function rivalFor(save) {
    const tier = Math.max(0, Math.min(RIVALS.tiers.length - 1, save.rival.tier | 0));
    const r = RIVALS.tiers[tier];
    return {
      id: r.id,
      wave: r.wave,
      tier,
      coins: save.rival.beaten[tier] ? 0 : r.coins,
      starts: null
    };
  }
  var startOf = (rival, w) => {
    const own = rival.starts && rival.starts[w];
    if (own != null) return own;
    const p = RIVALS.pace;
    return w < p.length ? p[w] : p[p.length - 1] + (w - p.length + 1) * RIVALS.later;
  };
  function rivalPos(rival, t2) {
    if (t2 < startOf(rival, 1)) return {
      p: 0,
      down: false
    };
    if (t2 >= startOf(rival, rival.wave + 1)) return {
      p: rival.wave,
      down: true
    };
    let w = 1;
    while (w < rival.wave && t2 >= startOf(rival, w + 1)) w++;
    const a = startOf(rival, w), b = startOf(rival, w + 1);
    return {
      p: w - 1 + Math.max(0, Math.min(1, (t2 - a) / Math.max(0.1, b - a))),
      down: false
    };
  }
  function progressOf(run) {
    if (run.wave <= 0) return 0;
    if (run.phase === "wave" || run.phase === "over") {
      const k = run.waveTotal > 0 ? 1 - run.waveLeft / run.waveTotal : 0;
      return run.wave - 1 + Math.max(0, Math.min(0.98, k));
    }
    return run.wave;
  }
  function recordRival(save, wave) {
    const rival = rivalFor(save);
    if (wave <= rival.wave) return {
      rival,
      beaten: false,
      coins: 0,
      next: null
    };
    const first = !save.rival.beaten[rival.tier];
    save.rival.beaten[rival.tier] = (save.rival.beaten[rival.tier] || 0) + 1;
    const coins = first ? RIVALS.tiers[rival.tier].coins : 0;
    save.coins += coins;
    let next = null;
    if (rival.tier < RIVALS.tiers.length - 1 && save.rival.tier <= rival.tier) {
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
  var dailySeed = (day) => hashSeed("gateburst-daily", day);
  var dailyDeck = () => CARDS.map((c) => c.id);
  var dailyOptions = (day) => ({
    seed: dailySeed(day),
    deck: dailyDeck(),
    workshop: {
      fire: 0,
      gates: 0,
      wall: 0
    },
    tutorial: false,
    daily: true
  });
  var dailyCache = /* @__PURE__ */ new Map();
  function dailyRival(day) {
    if (dailyCache.has(day)) return dailyCache.get(day);
    const starts = [];
    let last = 0;
    const res = playRun((opts) => createRun({
      ...opts,
      ...dailyOptions(day)
    }), {
      kind: DAILY.bot,
      seed: dailySeed(day),
      maxTime: 900,
      onStep: (run) => {
        if (run.phase === "wave" && run.wave !== last) {
          last = run.wave;
          starts[run.wave] = run.t;
        }
      }
    });
    const fell = res.wave;
    starts[fell + 1] = res.time;
    const wave = Math.max(DAILY.min, Math.min(DAILY.max, fell - DAILY.handicap));
    if (wave < fell) starts.length = wave + 2;
    if (wave > fell) starts.length = fell + 1;
    const rival = {
      id: "daily",
      wave,
      tier: -1,
      coins: 0,
      starts,
      botWave: fell
    };
    dailyCache.set(day, rival);
    return rival;
  }
  function recordDaily(save, r, day, rival) {
    const d = save.daily;
    if (d.date !== day) {
      d.date = day;
      d.best = 0;
      d.wave = 0;
      d.runs = 0;
      d.beat = false;
    }
    d.runs++;
    const newBest = r.kills > d.best;
    if (newBest) {
      d.best = r.kills;
      d.wave = r.wave;
    }
    const beaten = !!rival && r.wave > rival.wave;
    if (beaten) d.beat = true;
    return {
      newBest,
      best: d.best,
      wave: d.wave,
      runs: d.runs,
      beaten
    };
  }
  var dailyToday = (save, day) => save.daily.date === day ? save.daily : {
    date: day,
    best: 0,
    wave: 0,
    runs: 0,
    beat: false
  };

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/game.js
  var STEP = 1 / 60;
  var clampX = (x) => Math.max(FIELD.cannonMin, Math.min(FIELD.cannonMax, x));
  function createGame(env) {
    const { platform, store, audio, music, sfx, renderer, particles, screens, hud, isTouch, reducedMotion } = env;
    const settings = () => store.data.settings;
    let state = "title";
    let pausedFrom = "play";
    let run = null, bot = null, autopilot = !!env.autopilot;
    let demo = null, demoBot = null;
    let acc = 0, time = 0, slowT = 0;
    let aimX = 50, passT = 0, trapT = 0;
    let lastFlash = -1;
    let shake = 0, flash = 0, overT = 0, overShown = false, cardT = 0;
    let sdkPaused = false;
    let tut = null;
    let seenTrap = false, killFx = 0;
    let frameSum = 0, frameN = 0, slowFrames = 0;
    let input = null;
    let mode = "endless", day = "", rival = null, flagWave = 0, passed = {
      rival: false,
      flag: false
    };
    const later = [];
    const ads = createAdState();
    let adBusy = false, offerT = 0, lastOver = null;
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
    const rivalName = (rv) => t("rival." + rv.id);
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
    function newDemo() {
      demo = createRun({
        seed: Math.random() * 1e9 | 0,
        firstDelay: 0.2
      });
      demoBot = createBot("good", 7);
    }
    function showTitle() {
      state = "title";
      run = null;
      if (!demo) newDemo();
      hud.show(false);
      hud.hand(null);
      renderer.setWorld("night", false);
      renderer.mood("idle");
      music.setScene("menu");
      music.setWorld("night");
      audio.setPaused(false);
      const sv = store.data;
      const b = sv.best;
      const news = {
        shop: !sv.seen.shop && sv.coins > 0,
        deck: !sv.seen.deck && levelOf(sv.profile.xp).level > 1,
        wardrobe: !sv.seen.wardrobe && sv.cosmetics.owned.length > 3,
        tasks: !sv.seen.tasks || sv.chest.pending > 0,
        trophies: !sv.seen.trophies && Object.keys(sv.achievements).length > 0
      };
      const rv = rivalFor(sv);
      const today = dailyToday(sv, dayKey());
      screens.title({
        best: b.kills,
        wave: b.wave,
        keys: !isTouch(),
        meta: {
          level: levelOf(sv.profile.xp),
          coins: sv.coins,
          news
        },
        rival: sv.tutorial.done ? {
          id: rv.id,
          name: rivalName(rv),
          wave: rv.wave
        } : null,
        daily: sv.tutorial.done ? {
          best: today.best,
          wave: today.wave
        } : null
      });
    }
    function play(m = mode) {
      mode = m === "daily" && store.data.tutorial.done ? "daily" : "endless";
      if (mode === "daily") {
        day = dayKey();
        run = createRun(dailyOptions(day));
        rival = dailyRival(day);
        flagWave = dailyToday(store.data, day).wave;
      } else {
        run = createRun({
          seed: Math.random() * 1e9 | 0,
          tutorial: !store.data.tutorial.done,
          deck: deckOf(store.data),
          workshop: {
            ...store.data.workshop
          }
        });
        rival = run.tutorial ? null : rivalFor(store.data);
        flagWave = store.data.best.wave;
      }
      passed = {
        rival: false,
        flag: false
      };
      later.length = 0;
      bot = autopilot ? createBot("good", run.seed) : null;
      state = "play";
      acc = 0;
      slowT = 0;
      shake = 0;
      flash = 0;
      overT = 0;
      overShown = false;
      cardT = 0;
      aimX = 50;
      seenTrap = false;
      passT = 0;
      trapT = 0;
      particles.clear();
      input?.reset();
      screens.hide();
      hud.reset();
      hud.show(true);
      hud.controls("anywhere", true, isTouch());
      renderer.setWorld("night", false);
      renderer.mood("idle");
      music.setWorld("night");
      music.setScene("play");
      music.setLayer(0);
      music.setGiant(false);
      music.setAlarm(false);
      audio.setPaused(false);
      tut = run.tutorial ? {
        step: "drag",
        moved: 0,
        t: 0
      } : null;
      hud.set(run);
      hud.ladder(run.tutorial ? null : {
        best: flagWave,
        rival: rival && {
          id: rival.id,
          name: rivalName(rival),
          wave: rival.wave
        }
      });
      if (mode === "daily") hud.banner(t("banner.daily"), "gold");
    }
    function cheer(text) {
      later.push({
        at: time + 1.1,
        fn: () => {
          hud.banner(text, "gold");
          sfx.record();
          particles.confetti(50, FIELD.wallY - 25, 70);
          renderer.mood("cheer", 2);
          vibrate(40);
        }
      });
    }
    function checkPasses(w) {
      if (rival && !passed.rival && w > rival.wave) {
        passed.rival = true;
        cheer(t("banner.rival", {
          name: rivalName(rival)
        }));
      }
      if (flagWave > 0 && !passed.flag && w > flagWave) {
        passed.flag = true;
        if (!(rival && rival.wave === flagWave)) cheer(t("banner.further"));
      }
    }
    function openCards() {
      state = "cards";
      cardT = 0;
      music.setScene("cards");
      sfx.bell();
      hud.hand(null);
      screens.cards(run.offer, run.cards);
    }
    function chooseCard(i) {
      if (state !== "cards" || !run || !run.offer || i < 0 || i >= run.offer.length) return;
      run.chooseCard(i);
      sfx.pick();
      screens.hide();
      state = "play";
      music.setScene("play");
    }
    function wallFell() {
      if (adsAvailable(platform) && mayRepair(run, mode)) {
        state = "repair";
        offerT = 0;
        hud.show(false);
        hud.hand(null);
        screens.repair(ADS.offerTime);
      } else {
        finishRun();
      }
    }
    async function acceptRepair() {
      if (state !== "repair" || adBusy) return;
      // TODO SDK: Werbung: Rewarded nur nach freiwilligem Klick (ytgame.ads)
      const earned = await runAd(() => platform.showRewarded("repair_wall"));
      if (state !== "repair") return;
      if (!earned || !run.revive(ADS.repairShare)) {
        finishRun();
        return;
      }
      state = "play";
      overT = 0;
      slowT = 0;
      shake = 0;
      acc = 0;
      screens.hide();
      hud.show(true);
      hud.reset();
      music.setScene("play");
      renderer.mood("cheer", 1.5);
      hud.banner(t("banner.repaired"), "gold");
      particles.confetti(50, FIELD.ownWallY - 6, 70);
      sfx.giantDown();
    }
    function declineRepair() {
      if (state !== "repair" || adBusy) return;
      finishRun();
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
      if (state === "over" && adsAvailable(platform) && mayShowInterstitial(ads, {
        newBest: !!lastOver?.newBest
      })) {
        // TODO SDK: Werbung: Interstitial nur zwischen zwei Runden (ytgame.ads)
        await runAd(() => platform.showInterstitial());
        interstitialShown(ads);
      }
      next();
    }
    function finishRun() {
      overShown = true;
      state = "over";
      later.length = 0;
      screens.hide();
      runFinished(ads);
      hud.show(false);
      const save = store.data;
      const daily = mode === "daily";
      const r = {
        kills: run.kills,
        wave: run.wave,
        bursts: run.stats.bursts,
        bestBurst: run.stats.bestBurst,
        giants: run.stats.giants,
        time: run.t,
        cards: run.stats.cards,
        cleanWaves: run.stats.cleanWaves,
        worlds: run.stats.worlds,
        coinBonus: run.coinBonus(),
        daily
      };
      const res = recordRun(save, r);
      let rv = null, best = save.best.kills, newBest = res.newBest;
      if (daily) {
        const d = recordDaily(save, r, day, rival);
        best = d.best;
        newBest = d.newBest;
        rv = {
          id: rival.id,
          name: rivalName(rival),
          wave: rival.wave,
          beaten: d.beaten,
          coins: 0,
          next: null
        };
      } else if (rival) {
        const x = recordRival(save, r.wave);
        rv = {
          id: x.rival.id,
          name: rivalName(x.rival),
          wave: x.rival.wave,
          beaten: x.beaten,
          coins: x.coins,
          next: x.next && {
            id: x.next.id,
            name: rivalName(x.next),
            wave: x.next.wave
          }
        };
      }
      const rewards = applyRun(save, r);
      store.save(0);
      // TODO SDK: Spielstand senden: Bestwert an YouTube (sendScore)
      if (res.newBest) platform.sendScore(save.best.kills);
      let tip = null;
      if (run.stats.leaked > run.kills * 0.4) tip = "over.tip.4";
      else if (run.stats.bestBurst < 100) tip = "over.tip.5";
      else if (run.wave < 8) tip = `over.tip.${1 + Math.floor(Math.random() * 5)}`;
      lastOver = {
        coins: rewards.coins,
        newBest
      };
      const canDouble = adsAvailable(platform) && mayDouble(ads, mode, rewards.coins);
      screens.over({
        ...r,
        best,
        newBest,
        tip,
        rewards,
        rival: rv,
        canDouble
      });
    }
    function togglePause() {
      if (state === "play" || state === "cards") {
        pausedFrom = state;
        state = "paused";
        audio.setPaused(true);
        hud.hand(null);
        screens.pause();
      } else if (state === "paused") {
        resume();
      }
    }
    function resume() {
      if (state !== "paused") return;
      audio.setPaused(sdkPaused);
      if (pausedFrom === "cards") {
        state = "cards";
        screens.cards(run.offer, run.cards);
        music.setScene("cards");
      } else {
        state = "play";
        screens.hide();
      }
    }
    function handle(events) {
      for (const e of events) {
        switch (e.type) {
          case "shot":
            sfx.shot();
            renderer.recoil();
            break;
          case "pass": {
            if (time - passT > 0.09) {
              passT = time;
              const g = run.gates[e.gate];
              sfx.fill(Math.min(1, e.n / 10));
              particles.spark(g.x + (Math.random() - 0.5) * 8, FIELD.wallY - 4, ARMY.ownLight, e.raw ? 6 : 2, 30);
            }
            break;
          }
          case "crowd": {
            const big = e.size >= BURST.bigMoment;
            sfx.burst(e.size);
            particles.text(e.x, e.y - 10, `${shortNumber(e.size)}!`, ARMY.ownLight, 9 + Math.min(6, e.size / 300), 1.3, -10);
            particles.spark(e.x, e.y, ARMY.own, 30, 70);
            if (big) {
              slowT = Math.max(slowT, e.size >= 500 ? 0.5 : 0.3);
              if (!reducedMotion && time - lastFlash > 0.34) {
                flash = 0.2;
                lastFlash = time;
              }
              addShake(0.5);
              renderer.mood("cheer", 1.4);
              vibrate(35);
            }
            break;
          }
          case "fizzle":
            if (e.gate !== void 0) {
              if (time - trapT > 0.12) {
                trapT = time;
                sfx.empty();
                particles.spark(e.x, e.y, "#ff6b8a", 3, 25);
              }
            } else if (time - passT > 0.09) {
              passT = time;
              sfx.fizzle();
              particles.spark(e.x, e.y, "#8fa0ff", 2, 15);
            }
            break;
          case "kill":
            if (killFx < 40) {
              killFx++;
              particles.puff(e.x, e.y, e.kind === "giant" ? ARMY.gold : ARMY.enemy, e.dead ? 3 : 1.5);
            }
            break;
          case "clash":
            if (killFx < 40) {
              killFx++;
              particles.spark(e.x, e.y, ARMY.own, 2, 30);
              particles.spark(e.x, e.y, ARMY.enemy, 2, 30);
            }
            sfx.clash();
            break;
          case "gateFight":
            if (killFx < 40 && Math.random() < 0.3) {
              killFx++;
              const g = run.gates[e.gate];
              particles.spark(g.x + (Math.random() - 0.5) * 12, FIELD.wallY - 4, Math.random() < 0.5 ? ARMY.own : ARMY.enemy, 2, 25);
            }
            sfx.clash();
            break;
          case "spark":
            if (killFx < 40) {
              killFx++;
              particles.spark(e.x, e.y, ARMY.own, 2, 25);
            }
            break;
          case "wallHit":
            sfx.wallHit(e.dmg);
            particles.spark(e.x, FIELD.ownWallY, ARMY.enemy, 8, 40);
            addShake(e.kind === "giant" ? 0.9 : 0.25);
            vibrate(e.kind === "giant" ? 80 : 20);
            break;
          case "warn":
            sfx.horn();
            if (e.kind === "giant") renderer.mood("wow", 2);
            break;
          case "giant":
            music.setGiant(true);
            hud.banner(t("banner.boss"), "boss");
            renderer.mood("wow", 2.5);
            addShake(0.5);
            break;
          case "giantDown":
            particles.confetti(e.x, e.y, 80);
            sfx.giantDown();
            hud.banner(t("banner.giantDown"), "gold");
            music.setGiant(run.enemies.some((x) => x.type === "giant" && x.hp > 0));
            renderer.mood("cheer", 2);
            break;
          case "laststand":
            hud.banner(t("card.laststand.name") + "!", "gold");
            sfx.giantDown();
            addShake(0.4);
            break;
          case "trap":
            if (e.hit) break;
            sfx.trap();
            if (!seenTrap) {
              seenTrap = true;
              hud.banner(t("banner.trap"), "boss");
            }
            break;
          case "gateOpen":
            if (e.gate === 0) {
              sfx.gateOpen();
              hud.banner(t("banner.gates"), "gold");
            }
            break;
          case "wave": {
            const w = e.world;
            if (w !== renderer.world) {
              renderer.setWorld(w, true);
              music.setWorld(w);
              hud.banner(t("world." + w), "world");
            } else {
              hud.banner(t("banner.wave", {
                n: e.wave
              }), e.boss ? "boss" : "");
            }
            sfx.wave(e.boss);
            checkPasses(e.wave);
            if (e.wave >= 3 && run.tutorial && !store.data.tutorial.done) {
              store.data.tutorial.done = true;
              store.save();
            }
            break;
          }
          case "escape":
            particles.text(Math.max(8, Math.min(92, e.x)), FIELD.top + 8, `+${e.n}`, ARMY.own, 4, 0.7, 6);
            break;
          case "over":
            sfx.over();
            renderer.mood("sad", 99);
            slowT = 1.3;
            addShake(0.8);
            music.setScene("over");
            hud.hand(null);
            vibrate(120);
            break;
          default:
        }
      }
    }
    function tutorial(dt) {
      if (!tut || state !== "play" || tut.step === "done") return;
      tut.t += dt;
      if (tut.step === "drag") {
        const c = renderer.pointScreen(run.cannon.x, FIELD.cannonY - 22);
        hud.hand("drag", c.x, c.y, isTouch() ? t("tut.drag") : t("tut.move"));
        if (tut.moved > 18 || tut.t > 9) {
          tut.step = "done";
          hud.hand(null);
        }
      }
    }
    function advance(dt) {
      time += dt;
      ads.sessionTime += dt;
      if (state === "repair" && !adBusy) {
        offerT += dt;
        if (offerT > ADS.offerTime) declineRepair();
        return;
      }
      killFx = Math.max(0, killFx - dt * 60);
      if (state === "title" && demo) {
        for (let k = 0; k < 2 && demo; k++) {
          if (demo.phase === "cards") demo.chooseCard(demoBot.chooseCard(demo.offer));
          demo.step(dt / 2, demoBot.input(demo, dt / 2));
          if (demo.phase === "over" || demo.t > 150) newDemo();
        }
        return;
      }
      if (state === "cards" && autopilot) {
        cardT += dt;
        if (cardT > 0.9) chooseCard(bot.chooseCard(run.offer));
      }
      if (state !== "play" && !(state === "over" && !overShown)) {
        if (state === "over") particles.update(dt);
        return;
      }
      const dir = input ? input.keyDir() : 0;
      if (dir) {
        aimX = clampX(aimX + dir * 110 * dt);
        if (tut) tut.moved += Math.abs(dir) * 110 * dt;
      }
      slowT = Math.max(0, slowT - dt);
      const scale = slowT > 0 ? run.phase === "over" ? 0.3 : 0.38 : 1;
      acc += dt * scale;
      let steps = 0;
      while (acc >= STEP && steps < 8) {
        acc -= STEP;
        steps++;
        const inp = bot && autopilot ? bot.input(run, STEP) : {
          targetX: aimX
        };
        if (bot && autopilot) aimX = inp.targetX;
        run.step(STEP, inp);
        handle(run.events);
        if (run.phase === "cards") {
          openCards();
          break;
        }
      }
      if (acc > STEP * 4) acc = 0;
      particles.update(dt * scale);
      shake = Math.max(0, shake - dt * 2.5);
      flash = Math.max(0, flash - dt * 2);
      const crowd = run.enemies.reduce((s, e) => s + (e.state === "hold" ? 0 : e.n), 0);
      music.setLayer(run.phase === "wave" ? crowd < 25 ? 1 : crowd < 90 ? 2 : 3 : 0);
      music.setAlarm(run.wall <= run.wallMax * 0.5 && run.phase !== "over");
      hud.set(run);
      hud.ladderAt(progressOf(run), rival ? rivalPos(rival, run.t) : null);
      while (later.length && later[0].at <= time) later.shift().fn();
      tutorial(dt);
      if (run.phase === "over" && !overShown) {
        overT += dt;
        if (overT > 1.4) wallFell();
      }
    }
    function render() {
      const r = state === "title" ? demo : run;
      const s = shake * 7;
      renderer.render(r, {
        time,
        dt: 1 / 60,
        particles,
        shake: s ? {
          x: (Math.random() - 0.5) * s,
          y: (Math.random() - 0.5) * s
        } : null,
        flash,
        hotGate: r && state !== "title" && r.phase !== "over" ? r.gateAt(r.cannon.x)?.i : -1,
        aimX: r && state !== "title" ? aimX : r ? r.cannon.x : 50
      });
    }
    function measure(dt) {
      if (settings().quality !== "auto" || state !== "play") return;
      frameSum += dt;
      frameN++;
      if (frameN >= 90) {
        const avg = frameSum / frameN;
        frameSum = 0;
        frameN = 0;
        if (avg > 0.024) slowFrames++;
        else slowFrames = 0;
        if (slowFrames >= 2) {
          slowFrames = 0;
          const q = renderer.quality;
          if (q === "high") renderer.setQuality("medium");
          else if (q === "medium") renderer.setQuality("low");
        }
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
      get aimX() {
        return aimX;
      },
      setInput(i) {
        input = i;
      },
      get mode() {
        return mode;
      },
      showTitle,
      play: () => play("endless"),
      playDaily: () => play("daily"),
      restart: () => {
        if (state === "over") leaveOver(() => play(mode));
        else play(mode);
      },
      acceptRepair,
      declineRepair,
      doubleCoins,
      get adBusy() {
        return adBusy;
      },
      toMenu() {
        if (state === "over") leaveOver(showTitle);
        else showTitle();
      },
      resume,
      togglePause,
      chooseCard,
      advance,
      render,
      measure,
      layout() {
        renderer.resize();
        if (run && state !== "title") hud.controls("anywhere", false, isTouch());
      },
      setControls() {
        if (run) hud.controls("anywhere", true, isTouch());
      },
      // input
      moveBy(dxPx) {
        if (state !== "play") return;
        const d = dragToWorld(dxPx, renderer.pxPerUnit());
        aimX = clampX(aimX + d);
        if (tut) tut.moved += Math.abs(d);
      },
      pointAt(px) {
        if (state !== "play") return;
        const nx = clampX(renderer.toWorldX(px));
        if (tut) tut.moved += Math.abs(nx - aimX);
        aimX = nx;
      },
      // taps no longer do anything in a round: the gates send soldiers out on their own
      burst() {
      },
      sdkPause() {
        sdkPaused = true;
        audio.setPaused(true);
        if (state === "play" || state === "cards") togglePause();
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

  // PLAYABLES-ABGABE/_werkzeug/_arbeit/GATEBURST/src/main.js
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
    renderer.setSkin(skinLook(store.data.cosmetics));
    let game = null;
    const screens = createScreens(app, {
      onClick: () => {
        audio.unlock();
        sfx.click();
      },
      onPlay: () => game.play(),
      onDaily: () => game.playDaily(),
      onRepair: (yes) => yes ? game.acceptRepair() : game.declineRepair(),
      onDouble: () => game.doubleCoins(),
      onAgain: () => game.restart(),
      onResume: () => game.resume(),
      onRestart: () => game.restart(),
      onMenu: () => game.toMenu(),
      onCard: (i) => game.chooseCard(i),
      onRecord: () => sfx.record(),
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
      // phase 2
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
        if (!buyWorkshop(store.data, id)) return false;
        sfx.pick();
        store.save();
        return true;
      },
      onEquip: (id) => {
        if (equip(store.data.cosmetics, id)) {
          renderer.setSkin(skinLook(store.data.cosmetics));
          store.save();
        }
      },
      onOpenChest: (after) => {
        const res = openChest(store.data);
        if (!res) return;
        sfx.giantDown();
        store.save();
        screens.chest(res, after);
      },
      onLevelUp: () => sfx.record(),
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
      mode: () => "anywhere",
      // since the gates send soldiers out on their own: drag anywhere
      onMove: (dx) => game.moveBy(dx),
      onPoint: (x) => game.pointAt(x),
      onBurst: () => game.burst(),
      onSpace: () => {
        if (screens.current) screens.primary()?.click();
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
      },
      onCard: (i) => game.chooseCard(i)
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
    if (streak) setTimeout(() => hud.toast(t("streak.toast", { d: streak.day, n: streak.coins })), 900);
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
      window.__gateburst = debugApi = {
        game,
        platform,
        store,
        renderer,
        audio,
        music,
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
