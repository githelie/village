// =====================================================================
//  SIMULATION — la vie du village. Aucun dessin ici : uniquement l'état.
//  Fonctionne dans le navigateur ET dans Node (tests de rythme).
// =====================================================================
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CivSim = factory();
})(this, function () {
  const COLS = 30, ROWS = 53, TILE = 6;
  const T = { GRASS: 0, WATER: 1, TREE: 2, ROCK: 3, STUMP: 4 };
  const SPEED = 6; // pixels (internes) par seconde = 1 case/s
  const CX = 15, CY = 33; // centre du village (case)

  // ---------- hasard reproductible ----------
  function rngNext(state) {
    let t = (state.rng = (state.rng + 0x6d2b79f5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function hash(x, y, s) {
    let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 982451653)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function vnoise(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const idx = (x, y) => y * COLS + x;
  const inMap = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;

  // ---------- création du monde ----------
  function riverX(y, seed) {
    return 25 + Math.sin(y / 6 + seed % 7) * 1.6 + Math.sin(y / 13 + 1) * 1.1;
  }
  function createWorld(cfg) {
    const s = cfg.seed | 0;
    const n = COLS * ROWS;
    const st = {
      version: 2, seed: s, rng: s ^ 0x5bd1e995, time: 0,
      tiles: new Array(n).fill(T.GRASS), tvar: new Array(n).fill(0),
      gold: new Array(n).fill(0), regrow: new Array(n).fill(0),
      occ: new Array(n).fill(0), // 0 = libre, sinon id de bâtiment
      buildings: [], villagers: [], nextId: 1,
      res: { food: 0, wood: 0, stone: 0, gold: 0 },
      era: 0, birthProgress: 0, foodTimer: 0, brainTimer: 0,
      likeGauge: 0, festivalT: 0, goldenT: 0, partyT: 0,
      weather: { type: "clear", t: 600 },
      followers: {}, // uid -> villager id
      cooldowns: {}, // "cmd|uid" -> time, "cmd" -> time
      feed: [], announce: null, fx: [],
      stats: { births: 0, follows: 0, gifts: 0, likes: 0, eraTimes: [0] }
    };
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const i = idx(x, y);
      st.tvar[i] = Math.floor(hash(x, y, s + 9) * 4);
      const d = Math.hypot(x - CX, y - CY);
      const nn = vnoise(x / 5, y / 5, s) * 0.7 + vnoise(x / 2.5, y / 2.5, s + 1) * 0.3;
      if (Math.abs(x - riverX(y, s)) < 1.1) st.tiles[i] = T.WATER;
      else if (d < 5) st.tiles[i] = T.GRASS;
      else if (nn > 0.6) st.tiles[i] = T.TREE;
      else if (vnoise(x / 3, y / 3, s + 2) > 0.73 || hash(x, y, s + 3) > 0.985) {
        st.tiles[i] = T.ROCK;
        st.gold[i] = hash(x, y, s + 4) < 0.15 ? 1 : 0;
      }
    }
    // centre du village
    addBuilding(st, cfg, "center", CX, CY, true);
    for (let k = 0; k < cfg.startVillagers; k++) spawnVillager(st, null, null);
    return st;
  }

  // ---------- bâtiments ----------
  let BAND = [CY - 7, CY + 3]; // bande visible à l'écran (sous les panneaux, au-dessus des commentaires TikTok)
  function canPlace(st, x, y, size) {
    for (let dy = 0; dy < size; dy++) for (let dx = 0; dx < size; dx++) {
      const xx = x + dx, yy = y + dy;
      if (!inMap(xx, yy) || yy < BAND[0] || yy > BAND[1]) return false;
      const i = idx(xx, yy), t = st.tiles[i];
      if (st.occ[i] || (t !== T.GRASS && t !== T.STUMP)) return false;
    }
    return true;
  }
  function findSpot(st, size, near) {
    // d'abord dans la bande bien visible ; si elle est pleine, on s'autorise plus large
    for (const band of [[CY - 7, CY + 3], [CY - 9, CY + 6], [24, ROWS - 4]]) {
      BAND = band;
      const spot = findSpotIn(st, size, near);
      if (spot) return spot;
    }
    return null;
  }
  function findSpotIn(st, size, near) {
    const ox = near ? near[0] : CX, oy = near ? near[1] : CY;
    for (let r = 1; r < 40; r++) {
      const cand = [];
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = ox + dx, y = oy + dy;
        // laisser des allées : pas de bâtiment collé à un autre en diagonale serrée
        if ((x + y) % 2 === 0 && size === 1 && r < 3) continue;
        if (canPlace(st, x, y, size)) cand.push([x, y]);
      }
      if (cand.length) return cand[Math.floor(rngNext(st) * cand.length)];
    }
    return null;
  }
  function addBuilding(st, cfg, type, x, y, done, extra) {
    const def = type === "center" ? { size: 1, work: 0 } : cfg.buildings[type];
    const b = Object.assign({
      id: st.nextId++, type, x, y, size: def.size || 1,
      work: done ? def.work : 0, need: def.work, done: !!done, era: st.era, born: st.time
    }, extra || {});
    for (let dy = 0; dy < b.size; dy++) for (let dx = 0; dx < b.size; dx++) {
      const i = idx(x + dx, y + dy);
      st.occ[i] = b.id;
      st.tiles[i] = T.GRASS;
      st.regrow[i] = 0;
    }
    st.buildings.push(b);
    st.tilesDirty = true;
    return b;
  }
  function count(st, type, includeSites) {
    let n = 0;
    for (const b of st.buildings) if (b.type === type && (b.done || includeSites)) n++;
    return n;
  }
  function affordable(st, cost) {
    for (const k in cost) if ((st.res[k] || 0) < cost[k]) return false;
    return true;
  }
  function payOwed(st, b) {
    if (!b.owed) return;
    let left = 0;
    for (const k in b.owed) { const take = Math.min(Math.floor(st.res[k] || 0), b.owed[k]); st.res[k] -= take; b.owed[k] -= take; left += b.owed[k]; }
    if (left <= 0) { delete b.owed; if (b.donor) addFeed(st, "✔ " + label(b.type) + " de " + b.donor + " : matériaux reçus, les bâtisseurs y vont !"); }
  }
  function queueBuilding(st, cfg, type, free) {
    const def = cfg.buildings[type];
    if (!def) return null;
    if (def.max && count(st, type, true) >= def.max) return null; // bâtiments spéciaux : nombre limité
    if (!free && !affordable(st, def.cost)) return null;
    const spot = findSpot(st, def.size, type === "farm" ? [CX, CY + 2] : null);
    if (!spot) return null;
    if (!free) {
      for (const k in def.cost) st.res[k] -= def.cost[k];
      // on montre où partent les ressources : sinon les joueurs croient que leur cadeau a disparu
      const spent = Object.keys(def.cost).map(k => "-" + def.cost[k] + " " + RICON[k]).join(" ");
      if (spent && st.fx && st.feed) { addFeed(st, "🔨 Le village construit : " + label(type) + " (" + spent + ")"); floatText(st, spent); }
    }
    return addBuilding(st, cfg, type, spot[0], spot[1], def.work === 0);
  }
  // stock maximum par ressource (grandit avec l'ère et la population)
  const Y = (cfg, k) => (cfg.yields && cfg.yields[k] !== undefined ? cfg.yields[k] : 1);
  function storage(st, cfg) { return (cfg.storageBase || 150) * (st.era + 1) + (cfg.storagePerVillager || 10) * st.villagers.length; }
  function capacity(st, cfg) {
    const cap = cfg.houseCapacity[Math.min(st.era, cfg.houseCapacity.length - 1)];
    return 4 + count(st, "house") * cap; // le centre loge 4 personnes
  }

  // ---------- habitants ----------
  const FIRST = ["Ana", "Bo", "Cali", "Dov", "Eli", "Fen", "Gus", "Hana", "Ilo", "Jun", "Kai", "Lou", "Mia", "Noé", "Oya", "Pim", "Ria", "Sol", "Tao", "Uma", "Vic", "Wen", "Yaël", "Zia"];
  // un même pseudo = un seul habitant (TikTok n'envoie pas toujours le même identifiant selon l'événement)
  const keyName = x => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
  function spawnVillager(st, uid, name) {
    if (uid && name) {
      const k = keyName(name);
      const old = k && st.villagers.find(o => o.name && o.uid && keyName(o.name) === k);
      if (old) { st.followers[uid] = old.id; old.lastSeen = st.time; return old; }
    }
    const v = {
      id: st.nextId++, uid: uid || null, name: name || null,
      npcName: FIRST[Math.floor(rngNext(st) * FIRST.length)],
      x: CX * TILE + 3 + (rngNext(st) - 0.5) * 8, y: CY * TILE + 3 + (rngNext(st) - 0.5) * 8,
      job: "wood", state: "idle", timer: rngNext(st) * 2, tx: 0, ty: 0, target: -1,
      carry: null, born: st.time, lastSeen: st.time, look: Math.floor(rngNext(st) * 6),
      bubble: null, xp: 0
    };
    st.villagers.push(v);
    if (uid) st.followers[uid] = v.id;
    return v;
  }
  function findVillager(st, id) {
    for (const v of st.villagers) if (v.id === id) return v;
    return null;
  }
  function nearestTile(st, v, type, wantGold) {
    let best = -1, bd = 1e9;
    const vx = v.x / TILE, vy = v.y / TILE;
    for (let i = 0; i < st.tiles.length; i++) {
      if (st.tiles[i] !== type) continue;
      if (wantGold !== undefined && st.gold[i] !== wantGold) continue;
      if (st.reserved && st.reserved[i]) continue;
      const x = i % COLS, y = (i / COLS) | 0;
      const d = (x - vx) * (x - vx) + (y - vy) * (y - vy) + rngNext(st) * 6;
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  function goTo(v, px, py, state) { v.tx = px; v.ty = py; v.state = state; }
  function moveToward(v, dt) {
    const dx = v.tx - v.x, dy = v.ty - v.y, d = Math.hypot(dx, dy);
    const stepLen = SPEED * dt;
    if (d <= stepLen) { v.x = v.tx; v.y = v.ty; return true; }
    v.x += (dx / d) * stepLen; v.y += (dy / d) * stepLen;
    return false;
  }
  function mult(st) {
    let m = 1;
    if (st.festivalT > 0) m *= 1.5;
    if (st.goldenT > 0) m *= 2;
    return m;
  }

  // ---------- réveil du village ----------
  // énergie = secondes pendant lesquelles tout le village travaille
  const awake = st => (st.energy || 0) > 0;
  const active = (st, v) => awake(st) || (v.awakeT || 0) > 0;
  function wakeVillage(st, cfg, sec, limit) {
    const was = awake(st), top = limit || cfg.wake.max, cur = st.energy || 0;
    if (cur < top) st.energy = Math.min(top, cur + sec);
    st.energyTop = Math.max(60, st.energyTop || 0, st.energy); // repère de la jauge
    if (was) return;
    st.energyTop = Math.max(60, st.energy);
    addFeed(st, "☀ Le village se réveille !");
    let k = 0;
    for (const v of st.villagers) if (v.state === "sleep" || v.state === "stroll") {
      v.state = "idle"; v.timer = rngNext(st) * 1.5;
      if (k++ < 3 && !v.bubble) v.bubble = { text: "Au boulot !", t: 2.5 };
    }
  }
  function wakeOne(st, v, sec) {
    v.awakeT = Math.max(v.awakeT || 0, sec);
    if (v.state === "sleep" || v.state === "stroll") { v.state = "idle"; v.timer = 0.2; }
  }
  // personne ne participe : on flâne ou on dort autour du feu
  function rest(st, v) {
    release(st, v); v.target = -1;
    const a = rngNext(st) * Math.PI * 2, near = Math.hypot(v.x - (CX * TILE + 3), v.y - (CY * TILE + 5)) < 26;
    if (near && rngNext(st) < 0.6) { v.state = "sleep"; v.timer = 20 + rngNext(st) * 40; return; }
    const r = 9 + rngNext(st) * 14;
    goTo(v, CX * TILE + 3 + Math.cos(a) * r, CY * TILE + 5 + Math.sin(a) * r * 0.8, "stroll");
  }

  function updateVillager(st, cfg, v, dt0) {
    const dt = dt0 * (st.motivT > 0 ? 2 : 1); // « Motivés ! » : tout va deux fois plus vite
    if (v.awakeT > 0) v.awakeT = Math.max(0, v.awakeT - dt0);
    if (v.bubble) { v.bubble.t -= dt; if (v.bubble.t <= 0) v.bubble = null; }
    switch (v.state) {
      case "idle": {
        v.timer -= dt;
        if (v.timer > 0) return;
        if (!active(st, v)) { rest(st, v); return; }
        pickTask(st, cfg, v);
        return;
      }
      case "toWork": {
        if (moveToward(v, dt)) { v.state = "working"; v.timer = workTime(v.job); }
        return;
      }
      case "working": {
        if (v.job === "build") {
          const b = st.buildings.find(bb => bb.id === v.target);
          if (!b || b.done || b.owed || !active(st, v)) { v.state = "idle"; v.timer = 0.5; return; }
          b.work += dt * mult(st);
          if (b.work >= b.need) { b.done = true; b.doneAt = st.time; b.era = st.era; addFeed(st, "Nouveau bâtiment : " + label(b.type)); st.tilesDirty = true; }
          return;
        }
        v.timer -= dt;
        if (v.timer > 0) return;
        finishWork(st, cfg, v);
        return;
      }
      case "toHome": {
        if (moveToward(v, dt)) {
          if (v.carry) { st.res[v.carry.type] = Math.max(st.res[v.carry.type], Math.min(storage(st, cfg), st.res[v.carry.type] + v.carry.amt)); v.carry = null; } // ne rogne jamais les cadeaux
          v.state = "idle"; v.timer = 1 + rngNext(st) * 3;
        }
        return;
      }
      case "sleep": {
        v.timer -= dt0;
        if (v.timer <= 0) { v.state = "idle"; v.timer = 0; }
        return;
      }
      case "stroll":
      case "wander": {
        if (moveToward(v, dt)) { v.state = "idle"; v.timer = 2 + rngNext(st) * 5; }
        return;
      }
    }
  }
  let WT = null;
  function workTime(job) { return (WT && WT[job]) || 8; }
  function release(st, v) { if (st.reserved && v.target >= 0 && v.job !== "build") st.reserved[v.target] = 0; }

  function pickTask(st, cfg, v) {
    if (!st.reserved) st.reserved = {};
    v.target = -1;
    if (v.job === "build") {
      const sites = st.buildings.filter(b => !b.done && !b.owed && !b.project);
      if (sites.length) {
        const b = sites[v.id % sites.length];
        v.target = b.id;
        goTo(v, b.x * TILE + 3 + (rngNext(st) - 0.5) * 5, b.y * TILE + 7, "toWork");
        return;
      }
      v.job = "wood";
    }
    if (v.job === "farm" && st.res.food < storage(st, cfg) * 0.98) {
      const farms = st.buildings.filter(b => b.type === "farm" && b.done);
      if (farms.length) {
        const b = farms[v.id % farms.length];
        v.target = b.id;
        goTo(v, b.x * TILE + 1 + rngNext(st) * 4, b.y * TILE + 1 + rngNext(st) * 4, "toWork");
        return;
      }
      v.job = "wood";
    }
    if (v.job === "gather" && st.res.food < storage(st, cfg) * 0.98) {
      // cueillette / chasse en lisière de forêt (on ne coupe pas l'arbre)
      const i = nearestTile(st, v, T.TREE);
      if (i >= 0) { const x = i % COLS, y = (i / COLS) | 0; goTo(v, x * TILE + 3 + (rngNext(st) - 0.5) * 6, y * TILE + 9, "toWork"); return; }
    }
    const resKey = v.job === "wood" ? "wood" : (v.job === "farm" || v.job === "gather") ? "food" : v.job;
    const full = st.res[resKey] !== undefined && st.res[resKey] >= storage(st, cfg) * 0.98;
    if (!full && (v.job === "wood" || v.job === "stone" || v.job === "gold")) {
      const type = v.job === "wood" ? T.TREE : T.ROCK;
      const i = nearestTile(st, v, type, v.job === "gold" ? 1 : undefined);
      if (i >= 0) {
        st.reserved[i] = 1; v.target = i;
        const x = i % COLS, y = (i / COLS) | 0;
        goTo(v, x * TILE + 3, y * TILE + 8, "toWork");
        return;
      }
    }
    // rien à faire : promenade près du centre
    goTo(v, Math.max(1, Math.min(COLS - 2, CX + (rngNext(st) - 0.5) * 18)) * TILE, Math.max(27, Math.min(ROWS - 5, CY + (rngNext(st) - 0.5) * 12)) * TILE, "wander");
  }

  function finishWork(st, cfg, v) {
    const m = mult(st);
    if (v.job === "wood") {
      if (v.target >= 0 && st.tiles[v.target] === T.TREE) {
        st.tiles[v.target] = T.STUMP; st.regrow[v.target] = 900 + rngNext(st) * 900; st.tilesDirty = true;
        v.carry = { type: "wood", amt: Y(cfg, "wood") * m };
      }
    } else if (v.job === "stone" || v.job === "gold") {
      const gold = v.target >= 0 && st.gold[v.target];
      v.carry = gold && rngNext(st) < 0.5 ? { type: "gold", amt: Y(cfg, "gold") * m } : { type: "stone", amt: Y(cfg, "stone") * m };
    } else if (v.job === "gather") {
      v.carry = { type: "food", amt: Y(cfg, "gather") * m };
    } else if (v.job === "farm") {
      const rain = st.weather.type === "rain" ? 1.5 : 1;
      v.carry = { type: "food", amt: Y(cfg, "farm") * m * rain };
    }
    release(st, v);
    v.xp += 1;
    goTo(v, CX * TILE + 3 + (rngNext(st) - 0.5) * 6, CY * TILE + 8 + (rngNext(st) - 0.5) * 3, "toHome");
  }

  // ---------- le "cerveau" du village (toutes les 3 s) ----------
  function brain(st, cfg) {
    const pop = st.villagers.length;
    const goal = nextGoal(st, cfg), busy = st.buildings.some(b => !b.done && !b.project);
    // jauges pleines : on laisse un moment aux spectateurs, puis le village lance le chantier lui-même
    const ready = goal && !busy && goal.items.every(i => i.have >= i.need);
    if (!ready) st.readyT = 0;
    else if (st.claim && st.claim.type === goal.type) { // stock plein + réservation : le chantier part tout de suite à son nom
      const c = st.claim, b = queueBuilding(st, cfg, goal.type);
      if (b) {
        b.donor = c.name; nextClaim(st); st.readyT = 0;
        addFeed(st, "🏗 " + label(goal.type) + " de " + c.name + " : c'est parti !");
        toast(st, "🏗 " + label(goal.type) + " de " + c.name + " !", "Le stock est plein, le chantier démarre", "go");
        sayDonor(st, c.uid, "Ma maison !");
        if (cfg.zoomFollowSec && !st.fx.some(f => f.type === "focus")) st.fx.push({ type: "focus", bid: b.id, t: cfg.zoomFollowSec, d: cfg.zoomFollowSec });
      }
    }
    else if (cfg.autoBuild !== false && awake(st)) {
      st.readyT = (st.readyT || 0) + 3;
      if (st.readyT >= (cfg.autoBuildDelaySec || 0) && queueBuilding(st, cfg, goal.type)) st.readyT = 0;
    }
    // les chantiers en attente se servent dans le stock dès qu'il y a de quoi (le plus ancien d'abord)
    for (const b of st.buildings) if (!b.done && b.owed) payOwed(st, b);
    // répartition des métiers
    const nSites = st.buildings.filter(b => !b.done && !b.owed && !b.project).length;
    const farms = count(st, "farm");
    const builders = nSites ? Math.min(pop, Math.max(1, Math.min(nSites * 2, 1 + Math.floor(pop / 10)))) : 0;
    // nourriture : fermiers sur les fermes, le reste en cueilleurs/chasseurs
    const foodWorkers = Math.min(pop - builders, Math.max(1, Math.ceil(pop / (st.era === 0 ? 3 : 6))));
    const farmers = Math.min(farms, foodWorkers);
    const gatherers = foodWorkers - farmers;
    const rest = Math.max(0, pop - builders - foodWorkers);
    const goldMiners = st.era >= 1 ? Math.max(1, Math.round(rest * 0.15)) : 0;
    const miners = Math.round(rest * (cfg.stoneShare !== undefined ? cfg.stoneShare : 0.25)); // part des tailleurs de pierre
    const plan = [];
    for (let i = 0; i < builders; i++) plan.push("build");
    for (let i = 0; i < farmers; i++) plan.push("farm");
    for (let i = 0; i < gatherers; i++) plan.push("gather");
    for (let i = 0; i < Math.min(goldMiners, rest); i++) plan.push("gold");
    for (let i = 0; i < miners; i++) plan.push("stone");
    // on garde les métiers actuels autant que possible (moins de va-et-vient)
    const want = {};
    for (const j of plan) want[j] = (want[j] || 0) + 1;
    const have = {};
    const free = [];
    for (const v of st.villagers) {
      if ((want[v.job] || 0) > (have[v.job] || 0)) have[v.job] = (have[v.job] || 0) + 1;
      else free.push(v);
    }
    for (const v of free) {
      let job = "wood";
      for (const j in want) if ((have[j] || 0) < want[j]) { job = j; break; }
      have[job] = (have[job] || 0) + 1;
      if (v.job !== job) { release(st, v); v.job = job; if (v.state === "toWork" || v.state === "working") { v.state = "idle"; v.timer = 0.2; } }
    }
    feedProject(st, cfg);
    checkEra(st, cfg);
  }

  const RICON = { food: "🍖", wood: "🪵", stone: "🪨", gold: "🪙" };
  // conditions pour LANCER le Grand projet
  function prereqItems(st, cfg) {
    const next = cfg.eras[st.era].next;
    const items = [{ label: "habitants", have: st.villagers.length, need: next.pop }];
    for (const type in next.buildings) items.push({ label: label(type, next.buildings[type] > 1), have: count(st, type), need: next.buildings[type] });
    // toutes les maisons en chantier doivent être terminées avant de lancer le Grand projet
    const pending = st.buildings.filter(b => b.type === "house" && !b.done).length;
    if (pending) items.push({ label: "maisons à finir", have: 0, need: pending });
    return items;
  }
  function eraProgress(st, cfg) {
    const next = cfg.eras[st.era].next;
    if (!next) return null;
    const nextName = cfg.eras[st.era + 1].name;
    const minH = cfg.eras[st.era].minHours || 0;
    const dur = { label: "durée", have: Math.floor((st.time - (st.stats.eraTimes[st.era] || 0)) / 3600), need: minH, unit: "h" };
    const part = items => { let p = 0; for (const it of items) p += Math.min(1, it.have / it.need); return p / items.length; };
    if (!st.project) {
      const items = prereqItems(st, cfg);
      return { phase: 1, items, ratio: part(items) * 0.4, nextName, title: "Pour lancer le Grand projet" };
    }
    const items = [];
    for (const k in st.project.need) items.push({ label: RICON[k], have: Math.floor(st.project.have[k] || 0), need: st.project.need[k], icon: true });
    if (minH) items.push(dur);
    return { phase: 2, items, ratio: 0.4 + part(items) * 0.6, nextName, title: "🏛 Grand projet" };
  }
  function checkEra(st, cfg) {
    const next = cfg.eras[st.era].next;
    if (!next) return;
    if (!st.project) {
      if (prereqItems(st, cfg).every(it => it.have >= it.need)) {
        const w = queueBuilding(st, cfg, "wonder", true);
        st.project = { need: Object.assign({}, next.project || {}), have: {}, bid: w ? w.id : null };
        if (w) w.done = false, w.need = 1, w.work = 0, w.project = true;
        st.announce = { title: "GRAND PROJET !", sub: "Remplissez-le pour passer à : " + cfg.eras[st.era + 1].name, t: 7 };
        addFeed(st, "🏛 Le Grand projet est lancé !");
        if (w && cfg.zoomStatueSec) st.fx.push({ type: "focus", bid: w.id, t: 6, d: 6 });
      }
      return;
    }
    const pr = eraProgress(st, cfg);
    if (pr.items.every(it => it.have >= it.need)) {
      const w = st.buildings.find(b => b.id === st.project.bid);
      if (w) { w.done = true; w.doneAt = st.time; w.project = false; w.eraBuilt = st.era; }
      st.project = null;
      st.era++;
      st.stats.eraTimes.push(st.time);
      st.announce = { title: cfg.eras[st.era].name, sub: "Le village entre dans une nouvelle ère !", t: 8 };
      addFeed(st, "★ " + cfg.eras[st.era].name + " !");
      st.fx.push({ type: "fireworks", t: 8 });
      st.tilesDirty = true;
    }
  }
  // le surplus des réserves part dans le Grand projet
  function feedProject(st, cfg) {
    if (!st.project) return;
    const reserve = cfg.projectReserve || 40;
    for (const k in st.project.need) {
      const missing = st.project.need[k] - (st.project.have[k] || 0);
      const give = Math.max(0, Math.min(missing, Math.floor((st.res[k] || 0) - reserve)));
      if (give > 0) { st.res[k] -= give; st.project.have[k] = (st.project.have[k] || 0) + give; }
    }
    const w = st.buildings.find(b => b.id === st.project.bid);
    if (w) { let h = 0, n = 0; for (const k in st.project.need) { h += Math.min(st.project.have[k] || 0, st.project.need[k]); n += st.project.need[k]; } w.work = n ? h / n : 0; }
  }

  const LABELS = { house: ["maison", "maisons"], farm: ["ferme", "fermes"], forge: ["forge", "forges"], wall: ["muraille", "murailles"], castle: ["château", "châteaux"], cathedral: ["cathédrale", "cathédrales"], factory: ["usine", "usines"], statue: ["statue", "statues"], monument: ["monument", "monuments"], wonder: ["Grand projet", "Grands projets"], center: ["centre", "centres"] };
  function label(type, plural) { const l = LABELS[type] || [type, type]; return plural ? l[1] : l[0]; }
  function addFeed(st, text) {
    st.feed.unshift({ text, t: st.time });
    if (st.feed.length > 6) st.feed.length = 6;
  }

  // bâtiments vraiment utiles maintenant (jamais de maisons en trop)
  function usefulTypes(st, cfg) {
    const cand = [], next = cfg.eras[st.era].next, pop = st.villagers.length;
    if (!st.project && next && next.buildings) for (const type in next.buildings) {
      const def = cfg.buildings[type];
      if (def.minEra !== undefined && st.era < def.minEra) continue;
      if (count(st, type, true) < next.buildings[type]) cand.push(type);
    }
    const cap = cfg.houseCapacity[Math.min(st.era, cfg.houseCapacity.length - 1)];
    const room = capacity(st, cfg) + (count(st, "house", true) - count(st, "house")) * cap;
    // dans une ère qui demande des maisons, on s'arrête pile à ce nombre (10 à l'âge de pierre)
    const houseMax = next && next.buildings && next.buildings.house;
    if (!houseMax && room - pop <= 2 && !cand.includes("house")) cand.push("house");
    if (count(st, "farm", true) < Math.max(1, Math.ceil(pop / 8)) && !cand.includes("farm")) cand.push("farm");
    return cand;
  }
  function costItems(st, cfg, type) {
    const cost = cfg.buildings[type].cost;
    return Object.keys(cost).map(k => ({ res: k, have: Math.floor(st.res[k] || 0), need: cost[k] }));
  }
  // prochain bâtiment voulu par le village (null = rien à construire pour l'instant)
  function nextGoal(st, cfg) {
    const type = usefulTypes(st, cfg)[0];
    if (!type) return null;
    const next = cfg.eras[st.era].next, target = !st.project && next && next.buildings && next.buildings[type];
    return { type, label: label(type), plural: label(type, true), word: WORDS[type], items: costItems(st, cfg, type), have: count(st, type), need: target && count(st, type, true) < target ? target : 0 };
  }
  // mots du chat qui lancent un chantier
  const WORDS = { house: "maison", farm: "ferme", forge: "forge", wall: "muraille", castle: "château", cathedral: "cathédrale", factory: "usine" };
  const plain = x => String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function buildWord(text) {
    const w = plain(text).split(/[^a-z0-9]+/).filter(Boolean);
    if (!w.length || w.length > 3) return null; // « elle est belle ta maison » reste un simple commentaire
    for (const t in WORDS) { const k = plain(WORDS[t]); if (w.includes(k) || w.includes(k + "s")) return t; }
    return null;
  }
  // renvoie ce que l'habitant répond à la personne (ou null : simple commentaire)
  // une seule maison par pseudo (chantier en cours compris)
  function ownsHouse(st, name) {
    const me = normName(name || "");
    return !!me && st.buildings.some(b => b.type === "house" && b.donor && normName(b.donor) === me);
  }
  function askBuilding(st, cfg, type, uid, name) {
    const who = "build|" + (uid || name), useful = usefulTypes(st, cfg);
    if (type === "house" && ownsHouse(st, name)) {
      toast(st, "🏠 " + name + " a déjà sa maison !", "Aide les autres à construire la leur 🤝", "wait");
      return "Tu as déjà ta maison !";
    }
    if (useful[0] !== type) { // un seul objectif à la fois : rien d'autre ne vide les jauges
      const g = useful[0];
      return g ? "Plutôt : " + WORDS[g] + " !" : "On a tout ce qu'il faut !";
    }
    const miss = costItems(st, cfg, type).filter(i => i.have < i.need);
    if (miss.length) {
      const manque = "Il manque " + miss.map(i => (i.need - i.have) + " " + RNAME[i.res] + " " + RICON[i.res]).join(" et ");
      // le premier qui écrit le mot réserve le prochain bâtiment : il portera son nom quand le stock sera plein
      if (!st.claim || st.claim.type !== type) {
        st.claim = { type, name, uid };
        addFeed(st, "🔖 " + name + " réserve : " + label(type));
        toast(st, "🔖 " + name + " réserve " + label(type) + " !", manque, "wait");
        return "Réservé à mon nom !";
      }
      // déjà réservé par quelqu'un d'autre : on prend la place suivante dans la file
      st.claimQ = st.claimQ || [];
      const me = normName(name);
      if (normName(st.claim.name) !== me && !st.claimQ.some(q => q.type === type && normName(q.name) === me) && st.claimQ.length < 10) {
        st.claimQ.push({ type, name, uid });
        addFeed(st, "🔖 " + name + " réserve la " + (st.claimQ.filter(q => q.type === type).length + 1) + "e " + label(type));
      }
      toast(st, "🔖 " + name + " : " + (type === "castle" ? "le prochain " : "la prochaine ") + label(type) + " est à toi !", "Aide d'abord " + st.claim.name + " · " + manque, "wait");
      return "Il manque " + miss.map(i => (i.need - i.have) + " " + RICON[i.res]).join(" ");
    }
    if (st.claim && st.claim.type === type) { name = st.claim.name; uid = st.claim.uid; } // la réservation reste prioritaire
    if (onCooldown(st, who, cfg.buildCooldownUserSec)) return "Encore un peu de patience !";
    if (onCooldown(st, "build", cfg.buildCooldownGlobalSec)) return "Un chantier vient de partir !";
    const b = queueBuilding(st, cfg, type);
    if (!b) return "Plus de place ici !";
    st.cooldowns[who] = st.time; st.cooldowns.build = st.time;
    b.donor = name; nextClaim(st);
    addFeed(st, "🏗 " + name + " lance : " + label(type));
    wakeVillage(st, cfg, cfg.wake.build);
    toast(st, "🏗 " + name + " lance le chantier !", "Stock utilisé : " + costItems(st, cfg, type).map(i => "-" + i.need + " " + RICON[i.res]).join("  "), "go");
    if (cfg.zoomFollowSec && !st.fx.some(f => f.type === "focus")) st.fx.push({ type: "focus", bid: b.id, t: cfg.zoomFollowSec, d: cfg.zoomFollowSec });
    return "C'est parti !";
  }
  // un cadeau = des paquets de récolte, rangés dans le stock. Ordre fixe et régulier selon cfg.harvest (aucun hasard).
  function harvestGift(st, cfg, units, coins, count) {
    const got = {};
    const T = (cfg.giftByCoins || []).find(t => coins >= t.min && coins <= t.max);
    if (!T) return got;
    const add = (k, n) => { if (n > 0) got[k] = (got[k] || 0) + n; };
    for (let i = 0; i < Math.min(count, 500); i++) {
      add("food", T.food || 0); add("wood", T.wood || 0); add("stone", T.stone || 0); add("gold", T.gold || 0);
      if (!T.gold && cfg.smallGoldEvery) { // petit cadeau : de temps en temps, une pièce d'or
        st.smallGiftN = (st.smallGiftN || 0) + 1;
        if (st.smallGiftN % cfg.smallGoldEvery === 0) add("gold", 1);
      }
      if (T.ws) { // bois OU pierre, à tour de rôle
        const P = cfg.wsPattern || ["wood", "wood", "wood", "stone"];
        st.wsTurn = ((st.wsTurn || 0) + 1) % P.length;
        add(P[st.wsTurn], T.ws);
      }
    }
    for (const k in got) st.res[k] += got[k];
    return got;
  }
  // grand message lisible de loin. tone : "good" | "wait" | "go"
  function toast(st, title, sub, tone) {
    st.fx = st.fx.filter(f => f.type !== "toast");
    st.fx.push({ type: "toast", title, sub, tone, t: 4.5, d: 4.5 });
  }
  const RNAME = { food: "nourriture", wood: "bois", stone: "pierres", gold: "or" };
  function jobs(st) {
    const j = { food: 0, build: 0, other: 0 };
    for (const v of st.villagers) { if (v.job === "gather" || v.job === "farm") j.food++; else if (v.job === "build") j.build++; else j.other++; }
    return j;
  }

  // ---------- événements surprises ----------
  function randomEvents(st, cfg, dt) {
    if (!st.critters) st.critters = [];
    // déplacement des animaux
    for (const cr of st.critters) {
      cr.x += cr.vx * dt; cr.y += Math.sin((st.time + cr.id) * 2) * 2 * dt;
      cr.t -= dt;
      if (cr.kind === "boar" && awake(st) && !cr.caught && cr.t < cr.d / 2) {
        cr.caught = true; cr.vx *= 2.5;
        const n = (cfg.events && cfg.events.boarFood) || 5;
        st.res.food += n; floatText(st, "+" + n + " 🍖");
        addFeed(st, "🐗 Les chasseurs ont attrapé un sanglier ! +" + n + " 🍖");
        const h = st.villagers.find(v => v.job === "gather") || st.villagers[0];
        if (h) h.bubble = { text: "Je l'ai eu !", t: 4 };
      }
    }
    st.critters = st.critters.filter(cr => cr.t > 0);
    // prochain événement
    if (st.nextEvent === undefined) st.nextEvent = st.time + 120;
    if (st.time < st.nextEvent) return;
    const E = cfg.events || {};
    st.nextEvent = st.time + (E.minSec || 180) + rngNext(st) * ((E.maxSec || 300) - (E.minSec || 180));
    const r = rngNext(st), y = (CY + (rngNext(st) - 0.5) * 10) * TILE, left = rngNext(st) < 0.5;
    const critter = (kind, speed, life) => st.critters.push({ id: st.nextId++, kind, x: left ? -6 : COLS * TILE + 6, y, vx: (left ? 1 : -1) * speed, t: life, d: life });
    if (r < 0.35) {
      critter("boar", (COLS * TILE + 12) / 20, 20);
      addFeed(st, "🐗 Un sanglier traverse le village !");
    } else if (r < 0.55) {
      critter("wolf", (COLS * TILE + 12) / 16, 16);
      addFeed(st, "🐺 Un loup rôde… les habitants se méfient");
      for (const v of st.villagers) if (rngNext(st) < 0.4) v.bubble = { text: "😱", t: 3 };
    } else if (r < 0.75 && awake(st)) {
      const v = st.villagers[Math.floor(rngNext(st) * st.villagers.length)];
      const kind = st.era >= 1 && rngNext(st) < 0.5 ? "gold" : "stone", n = (E.treasure || 5);
      st.res[kind] += n; floatText(st, "+" + n + (kind === "gold" ? " 🪙" : " 🪨"));
      if (v) { v.bubble = { text: "Un trésor !", t: 5 }; st.fx.push({ type: "sparkle", vid: v.id, t: 3 }); }
      addFeed(st, "💎 " + (v ? (v.name || v.npcName) : "Quelqu'un") + " a trouvé un trésor ! +" + n + (kind === "gold" ? " 🪙" : " 🪨"));
    } else if (r < 0.9) {
      st.weather = { type: "rain", t: 60, storm: true };
      st.fx.push({ type: "lightning", t: 60 });
      addFeed(st, "⛈ Orage sur le village !");
    } else {
      critter("deer", (COLS * TILE + 12) / 14, 14);
      addFeed(st, "🦌 Une biche passe près des champs");
    }
  }

  // ---------- un pas de simulation ----------
  function step(st, cfg, dt) {
    WT = cfg.workTimes || null;
    st.time += dt;
    // repousse des arbres
    if (Math.floor(st.time) !== Math.floor(st.time - dt)) {
      for (let i = 0; i < st.regrow.length; i++) {
        if (st.tiles[i] === T.STUMP && !st.occ[i]) {
          st.regrow[i] -= 1;
          if (st.regrow[i] <= 0) { st.tiles[i] = T.TREE; st.tilesDirty = true; }
        }
      }
    }
    if (st.session && cfg.podium && Math.floor(st.time) !== Math.floor(st.time - dt) && st.time - st.session.last > (cfg.podium.gapMin || 30) * 60) closeSession(st, cfg);
    // météo
    st.weather.t -= dt;
    if (st.weather.t <= 0) {
      if (st.weather.type === "rain") st.weather = { type: "clear", t: 900 + rngNext(st) * 2400 };
      else st.weather = { type: "rain", t: 90 + rngNext(st) * 180 };
    }
    const up = awake(st);
    if (up) {
      st.energy = Math.max(0, st.energy - dt);
      if (st.energy <= 0) addFeed(st, "😴 Le village se rendort…");
    }
    // motivation (likes)
    if (st.motivT > 0) st.motivT = Math.max(0, st.motivT - dt);
    // petits événements surprises : il se passe toujours quelque chose
    randomEvents(st, cfg, dt);
    // bonus temporaires
    st.festivalT = Math.max(0, st.festivalT - dt);
    st.goldenT = Math.max(0, st.goldenT - dt);
    st.partyT = Math.max(0, st.partyT - dt);
    // repas
    st.foodTimer += dt;
    if (st.foodTimer >= 60) {
      st.foodTimer -= 60;
      const wasFed = st.res.food > 0;
      st.res.food = Math.max(0, st.res.food - st.villagers.length * cfg.foodPerVillagerPerMin);
      if (wasFed && st.res.food <= 0 && st.villagers.length && !(st.time - (st.hungryAt || -999) < 300)) { // tombé à zéro (annonce max 1 fois / 5 min)
        st.hungryAt = st.time;
        addFeed(st, "😩 Le village a faim !");
        toast(st, "😩 Le village a faim !", "Envoie des roses 🌹 pour nourrir les habitants", "wait");
        let k = 0;
        for (const v of st.villagers) if (!v.bubble && k++ < 3) v.bubble = { text: "J'ai faim… 🌹 ?", t: 8 };
      }
    }
    // naissances
    const era = cfg.eras[st.era];
    if (up && st.villagers.length < Math.min(capacity(st, cfg), cfg.maxVillagers || 450) && st.res.food >= cfg.birthFoodCost) {
      st.birthProgress += dt / (era.birthIntervalH * 3600);
    }
    while (st.birthProgress >= 1 && st.villagers.length < capacity(st, cfg) && st.res.food >= cfg.birthFoodCost) {
      st.birthProgress -= 1;
      st.res.food -= cfg.birthFoodCost;
      spawnVillager(st, null, null);
      st.stats.births++;
      addFeed(st, "Une naissance au village !");
    }
    // cerveau
    st.brainTimer += dt;
    if (st.brainTimer >= 3) { st.brainTimer = 0; brain(st, cfg); }
    // habitants
    for (const v of st.villagers) updateVillager(st, cfg, v, dt);
    // effets visuels qui expirent
    if (st.announce) { st.announce.t -= dt; if (st.announce.t <= 0) st.announce = null; }
    for (const f of st.fx) f.t -= dt;
    st.fx = st.fx.filter(f => f.t > 0);
  }

  // ---------- événements du live ----------
  function markSeen(st, cfg, uid, name) {
    if (!uid || !st.followers[uid]) return null;
    const v = findVillager(st, st.followers[uid]);
    if (!v) return null;
    if (name) v.name = name;
    if (st.time - v.lastSeen > cfg.returnAfterSec) {
      v.bubble = { text: v.name + " est de retour !", t: 8 };
      st.fx.push({ type: "sparkle", vid: v.id, t: 3 });
      addFeed(st, v.name + " est de retour !");
    }
    v.lastSeen = st.time;
    return v;
  }
  function onCooldown(st, key, sec) {
    const last = st.cooldowns[key];
    if (last !== undefined && st.time - last < sec) return true;
    return false;
  }
  function giftTier(cfg, gift, coins) {
    // nom simplifié : minuscules, sans accents, sans apostrophes ni ponctuation ni espaces
    const norm = x => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
    const n = norm(gift);
    const R = cfg.giftRules;
    if (n) for (const k in R) if (R[k].names && R[k].names.some(x => norm(x) === n)) return k;
    for (const k in R) if (R[k].coins && R[k].coins === coins) return k;
    return null; // cadeau "plaisir" : pas d'effet sur le jeu
  }

  // si le donateur a un habitant (abonné), il le dit dans une bulle
  function floatText(st, text) { st.fx.push({ type: "float", text, t: 3, d: 3 }); }
  function sayDonor(st, uid, text) {
    if (!uid || !st.followers[uid]) return;
    const v = findVillager(st, st.followers[uid]);
    if (v) v.bubble = { text, t: 6 };
  }

  // ---------- podium de la session ----------
  const normName = x => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
  function excluded(cfg, name) {
    const P = cfg.podium; if (!P || !P.exclude) return false;
    const n = normName(name); return P.exclude.some(x => normName(x) === n);
  }
  function statueFor(st, cfg, name, sub) {
    const b = queueBuilding(st, cfg, "statue", true);
    if (!b) return null;
    b.donor = name;
    if (cfg.zoomStatueSec) st.fx.push({ type: "focus", bid: b.id, t: cfg.zoomStatueSec, d: cfg.zoomStatueSec, big: name, kind: "statue" });
    st.fx.push({ type: "sparkle", t: 4 });
    st.announce = { title: "Merci " + name + " !", sub: sub || "Une statue à ton nom", t: 5 };
    return b;
  }
  function closeSession(st, cfg) {
    const S = st.session; st.session = null;
    if (!S || !cfg.podium) return;
    for (const v of st.villagers) if (v.podium) v.podium = 0;
    const list = Object.values(S.donors).sort((a, b) => b.coins - a.coins).slice(0, 3);
    list.forEach((d, i) => {
      const need = (cfg.podium.medalMin || [])[i] !== undefined ? cfg.podium.medalMin[i] : cfg.podium.crownMin;
      if (d.coins < need) return;
      let v = d.uid && st.followers[d.uid] ? findVillager(st, st.followers[d.uid]) : null;
      if (!v && st.villagers.length < (cfg.maxVillagers || 450)) v = spawnVillager(st, d.uid || ("p" + d.name), d.name);
      if (v) { v.podium = i + 1; v.lastSeen = st.time; }
      if (i === 0 && d.coins >= cfg.podium.statueMin && !(S.statued && S.statued[normName(d.name)])) {
        statueFor(st, cfg, d.name, "Champion(ne) de la session : une statue !");
        addFeed(st, "🏆 " + d.name + " est champion(ne) de la session !");
      } else addFeed(st, (i === 0 ? "🥇 " : i === 1 ? "🥈 " : "🥉 ") + d.name + " sur le podium de la session");
    });
  }
  function sessionTouch(st, cfg) {
    if (!cfg.podium) return;
    const gap = (cfg.podium.gapMin || 30) * 60;
    if (st.session && st.time - st.session.last > gap) closeSession(st, cfg);
    if (!st.session) st.session = { donors: {}, last: st.time };
    st.session.last = st.time;
  }

  // la réservation suivante de la file prend la place de celle qui vient d'être servie
  function nextClaim(st) {
    st.claim = null;
    while (st.claimQ && st.claimQ.length) { // on saute ceux qui ont déjà eu leur maison entre-temps
      const q = st.claimQ.shift();
      if (q.type === "house" && ownsHouse(st, q.name)) continue;
      st.claim = q; break;
    }
  }
  function target0(st, v) { return v || st.villagers[0] || { }; }
  function applyEvent(st, cfg, ev) {
    if (ev.type === "gift" || ev.type === "like" || ev.type === "chat" || ev.type === "follow" || ev.type === "join") sessionTouch(st, cfg);
    const name = (ev.name || "Anonyme").slice(0, 20);
    // identifiant TikTok parfois absent ou faux ("0", "inconnu") : on se rabat sur le pseudo
    let uid = ev.uid ? String(ev.uid) : null;
    if (!uid || uid === "0" || uid === "inconnu" || uid === "undefined" || uid === "null") uid = keyName(name) ? "n:" + keyName(name) : null;
    // abonné(e) d'avant le live : il/elle reçoit son habitant dès qu'il/elle se manifeste
    if (ev.follower && uid && ev.type !== "follow" && !(st.followers[uid] && findVillager(st, st.followers[uid]))) {
      const v = spawnVillager(st, uid, name);
      v.bubble = { text: "Coucou, c'est " + name + " !", t: 8 };
      st.fx.push({ type: "sparkle", vid: v.id, t: 3 });
      addFeed(st, "👑 " + name + " (abonné·e) arrive au village !");
    }
    switch (ev.type) {
      case "join": { // arrivée d'un spectateur : accueil pour tous, grande fête pour les super fans
        const lv = Number(ev.fanLevel) || 0;
        if (!uid || !name) return;
        const nn = normName(name);
        if (nn === "laguepefurieuse" || nn === "la guepe furieuse") return; // pas d'accueil pour la créatrice
        st.joinSeen = st.joinSeen || {};
        if (st.joinSeen[uid] !== undefined && st.time - st.joinSeen[uid] < 1800) return; // 1 accueil / 30 min / personne
        st.joinSeen[uid] = st.time;
        const ks = Object.keys(st.joinSeen); if (ks.length > 300) for (const k of ks) if (st.time - st.joinSeen[k] > 1800) delete st.joinSeen[k];
        if (lv < (cfg.superFanLevel || 10) || excluded(cfg, name)) {
          // accueil simple : son habitant (s'il en a un) ou un habitant au hasard lui fait coucou
          let w = st.followers[uid] ? findVillager(st, st.followers[uid]) : null;
          if (w) { w.lastSeen = st.time; wakeOne(st, w, cfg.wake.followSelf); w.bubble = { text: "Me revoilà ! 👋", t: 7 }; }
          else if (st.villagers.length) {
            const pool = st.villagers.filter(o => !o.bubble);
            w = (pool.length ? pool : st.villagers)[Math.floor(st.time * 7) % (pool.length || st.villagers.length)];
            wakeOne(st, w, cfg.wake.comment || 20);
            w.bubble = { text: "Coucou " + name + " ! 👋", t: 7 };
          }
          addFeed(st, "👋 Bienvenue " + name + " !");
          // bandeau : pas plus d'un toutes les 6 s pour ne pas masquer les autres annonces
          if (!(st.time - (st.welcomeAt || -99) < 6) && !st.fx.some(f => f.type === "toast")) {
            st.welcomeAt = st.time;
            const hasV = st.followers[uid] && findVillager(st, st.followers[uid]);
            toast(st, "👋 Bienvenue " + name + " !", hasV ? "Ton habitant t'attendait !" : "Abonne-toi pour avoir ton habitant !", "go");
          }
          return;
        }
        let v = st.followers[uid] ? findVillager(st, st.followers[uid]) : null;
        if (!v && st.villagers.length < (cfg.maxVillagers || 450)) v = spawnVillager(st, uid, name);
        if (!v) return;
        v.name = name; v.lastSeen = st.time;
        wakeOne(st, v, cfg.wake.followSelf);
        v.bubble = { text: "Coucou, je suis là ! ⭐", t: 8 };
        for (const o of st.villagers) if (o !== v && !o.bubble && Math.abs(o.x - v.x) + Math.abs(o.y - v.y) < 40) o.bubble = { text: "👋", t: 4 };
        st.fx.push({ type: "sparkle", vid: v.id, t: 4 });
        addFeed(st, "⭐ Super fan : " + name + " (niveau " + lv + ") est arrivé·e !");
        if (cfg.zoomFollowSec && !st.fx.some(f => f.type === "focus")) st.fx.push({ type: "focus", vid: v.id, t: cfg.zoomFollowSec, d: cfg.zoomFollowSec });
        return;
      }
      case "follow": {
        st.stats.follows++;
        if (uid && st.followers[uid] && findVillager(st, st.followers[uid])) {
          markSeen(st, cfg, uid, name);
          return;
        }
        const v = spawnVillager(st, uid, name);
        wakeVillage(st, cfg, cfg.wake.followVillage); wakeOne(st, v, cfg.wake.followSelf);
        let hello = 0;
        for (const o of st.villagers) if (o !== v && !o.bubble && hello++ < 4) o.bubble = { text: "👋", t: 5 };
        v.bubble = { text: "Salut, c'est " + name + " !", t: 8 };
        st.fx.push({ type: "sparkle", vid: v.id, t: 3 });
        addFeed(st, name + " rejoint le village !");
        if (cfg.zoomFollowSec && !st.fx.some(f => f.type === "focus")) st.fx.push({ type: "focus", vid: v.id, t: cfg.zoomFollowSec, d: cfg.zoomFollowSec });
        return;
      }
      case "like": {
        markSeen(st, cfg, uid, name);
        const n = Math.max(1, ev.count | 0);
        st.stats.likes += n;
        st.likeGauge += n;
        wakeVillage(st, cfg, Math.max(n * cfg.wake.likeEach, cfg.wake.like - (st.energy || 0)), cfg.wake.likeMax);
        st.likeBoost = (st.likeBoost || 0) + n;
        if (st.likeBoost >= (cfg.likeBoostEvery || 10)) {
          st.likeBoost %= (cfg.likeBoostEvery || 10);
          if (!(st.motivT > 0)) addFeed(st, "💨 Les habitants sont motivés !");
          st.motivT = Math.max(st.motivT || 0, cfg.likeBoostSec || 20);
        }
        // retour visuel immédiat : « +4 ❤ » au-dessus du village et petits cœurs
        floatText(st, "+" + n + " ❤");
        if (!st.fx.some(f => f.type === "hearts")) st.fx.push({ type: "hearts", t: 2 });
        if (st.likeGauge >= cfg.likeGoal) {
          st.likeGauge -= cfg.likeGoal;
          st.festivalT = cfg.festivalSec;
          st.birthProgress += cfg.festivalBirthBonus;
          st.fx.push({ type: "fireworks", t: cfg.festivalSec });
          st.announce = { title: "FESTIVAL !", sub: "Tout le village fait la fête !", t: 5 };
          addFeed(st, "🎆 Le village fait la fête !");
        }
        return;
      }
      case "gift": {
        st.stats.gifts++;
        markSeen(st, cfg, uid, name);
        const count = Math.max(1, ev.count | 0);
        const coins = Math.max(1, ev.coins || 1); // valeur d'UN cadeau
        const tier = giftTier(cfg, ev.gift, coins), total = coins * count;
        if (st.session && !excluded(cfg, name)) {
          const key = uid || name, D = st.session.donors[key] = st.session.donors[key] || { uid, name, coins: 0 };
          D.coins += total; D.name = name;
        }
        if (cfg.bigGiftStatue && coins >= cfg.bigGiftStatue && !excluded(cfg, name) && statueFor(st, cfg, name) && st.session) (st.session.statued = st.session.statued || {})[normName(name)] = 1;
        wakeVillage(st, cfg, cfg.wake.gift * Math.pow(total, 0.35));
        const units = count * Math.round(cfg.giftUnits * (coins <= cfg.giftFullCoins ? coins : cfg.giftFullCoins * Math.pow(coins / cfg.giftFullCoins, cfg.giftBigPower))); // un combo x10 = 10 fois la récolte
        const got = harvestGift(st, cfg, units, coins, count);
        const list = Object.keys(got).map(k => "+" + got[k] + " " + RICON[k]).join(" ");
        for (const b of st.buildings) if (!b.done && b.owed) payOwed(st, b);
        feedProject(st, cfg);
        floatText(st, list);
        const goal = nextGoal(st, cfg);
        const baby1 = cfg.babyEveryFood || 100, stock = [];
        if (got.wood || got.stone) stock.push("dans le stock" + (goal ? " : " + goal.items.map(i => RICON[i.res] + " " + i.have + "/" + i.need).join("   ") : ""));
        if (got.food) { const f = (st.foodGift || 0) + got.food; stock.push(f >= baby1 ? "un bébé arrive ! 🍼" : "bébé dans " + (baby1 - f) + " 🍖"); }
        if (got.gold) stock.push("trésor du village : " + Math.floor(st.res.gold + (st.project && st.project.have.gold || 0)) + " 🪙");
        toast(st, name + " a récolté " + (Object.keys(got).length > 1 ? ["wood", "stone", "food", "gold"].filter(k => got[k]).map(k => got[k] + RICON[k]).join("  ") : Object.keys(got).map(k => got[k] + " " + RNAME[k] + " " + RICON[k] + " !").join("")),
          "→ " + stock.slice(0, 2).join("  ·  "), "good");
        st.fx.push({ type: "sparkle", t: 3 });
        addFeed(st, "❤ Merci " + name + " ! " + list);
        sayDonor(st, uid, "J'aide le village !");
        st.foodGift = (st.foodGift || 0) + (got.food || 0);
        for (let k = 0; k < 5 && st.foodGift >= (cfg.babyEveryFood || 100); k++) {
          st.foodGift -= (cfg.babyEveryFood || 100);
          if (st.villagers.length >= (cfg.maxVillagers || 450)) break;
          const baby = spawnVillager(st, null, null);
          st.stats.births++;
          addFeed(st, "🍼 Un bébé est né !");
          st.fx.push({ type: "sparkle", vid: baby.id, t: 3 });
        }
        if (cfg.giftStatues && (tier === "medium" || tier === "big")) {
          const type = tier === "big" ? "monument" : "statue";
          const b = queueBuilding(st, cfg, type, true);
          if (b) { b.donor = name; if (cfg.zoomStatueSec) st.fx.push({ type: "focus", bid: b.id, t: cfg.zoomStatueSec, d: cfg.zoomStatueSec, big: name, kind: type }); }
          for (let i = 0; i < (cfg.giftRules[tier].newVillagers || 0); i++) spawnVillager(st, null, null);
          st.fx.push({ type: tier === "big" ? "fireworks" : "sparkle", t: tier === "big" ? 12 : 4 });
          st.announce = { title: "Merci " + name + " !", sub: tier === "big" ? "Un monument à ton nom" : "Une statue est érigée", t: 5 };
        }
        return;
      }
      case "chat": {
        const text = String(ev.text || "").trim();
        if (!text) return;
        const v = markSeen(st, cfg, uid, name);
        const cmdKey = plain(text).trim().split(/\s+/)[0].replace(/[^a-z0-9!]/g, "").replace(/(.)!+$/, "$1");
        const cmd = cfg.commands[cmdKey];
        if (cmd) {
          const ku = cmdKey + "|" + (uid || name);
          if (onCooldown(st, ku, cmd.cooldownPerUserSec) || onCooldown(st, cmdKey, cmd.cooldownGlobalSec)) return;
          st.cooldowns[ku] = st.time; st.cooldowns[cmdKey] = st.time;
          if (cmd.action === "rain") {
            st.weather = { type: "rain", t: cmd.durationSec };
            addFeed(st, name + " appelle la pluie");
          } else if (cmd.action === "feast") {
            if ((st.res.food || 0) < cmd.cost) {
              target0(st, v).bubble = { text: "Pas assez à manger (" + cmd.cost + " 🍖)", t: 5 };
              delete st.cooldowns[ku]; delete st.cooldowns[cmdKey];
              return;
            }
            st.res.food -= cmd.cost;
            st.motivT = Math.max(st.motivT || 0, cmd.durationSec);
            st.partyT = Math.max(st.partyT || 0, 20);
            st.fx.push({ type: "confetti", t: 6 });
            for (const o of st.villagers) wakeOne(st, o, cfg.wake.comment);
            addFeed(st, "🍗 " + name + " offre un festin ! (−" + cmd.cost + " 🍖)");
            toast(st, "🍗 FESTIN offert par " + name + " !", "Les habitants travaillent 2x plus vite", "go");
          } else if (cmd.action === "party") {
            st.partyT = cmd.durationSec;
            st.fx.push({ type: "confetti", t: cmd.durationSec });
            addFeed(st, name + " lance la fête !");
          }
          return;
        }
        const target = v || st.villagers[Math.floor(rngNext(st) * st.villagers.length)];
        if (!target) return;
        wakeOne(st, target, cfg.wake.comment);
        const type = buildWord(text), answer = type && askBuilding(st, cfg, type, uid, name);
        target.bubble = { text: answer ? (v ? "" : name.slice(0, 12) + " : ") + answer : (v ? "" : name + " : ") + text.slice(0, 40), t: 6 };
        return;
      }
    }
  }

  // ---------- sauvegarde ----------
  function serialize(st) {
    const copy = Object.assign({}, st);
    delete copy.fx; delete copy.announce; delete copy.reserved; delete copy.tilesDirty; delete copy.critters;
    return JSON.stringify(copy);
  }
  function deserialize(json) {
    const st = JSON.parse(json);
    st.fx = []; st.announce = null; st.reserved = {}; st.tilesDirty = true;
    for (const v of st.villagers) { if (v.state === "working" || v.state === "toWork") { v.state = "idle"; v.timer = 1; } }
    for (const bad of ["0", "inconnu", "undefined", "null"]) if (st.followers && bad in st.followers) delete st.followers[bad];
    for (const v of st.villagers) if (v.name && (v.uid === "0" || v.uid === "inconnu")) { v.uid = "n:" + keyName(v.name); st.followers[v.uid] = v.id; }
    // doublons (même pseudo) : on garde le plus ancien habitant, les autres redeviennent des villageois anonymes
    const keep = {};
    for (const v of st.villagers.slice().sort((a, b) => a.id - b.id)) {
      if (!v.uid || !v.name) continue;
      const k = keyName(v.name); if (!k) continue;
      if (!keep[k]) { keep[k] = v; continue; }
      const o = keep[k];
      for (const u in st.followers) if (st.followers[u] === v.id) st.followers[u] = o.id;
      if (v.podium && (!o.podium || v.podium < o.podium)) o.podium = v.podium;
      o.lastSeen = Math.max(o.lastSeen || 0, v.lastSeen || 0);
      v.uid = null; v.name = null; v.podium = 0;
    }
    // une seule maison par pseudo : les maisons en trop gardent leur place mais perdent le nom
    const houseOf = {};
    for (const b of st.buildings.slice().sort((a, b) => a.id - b.id)) {
      if (b.type !== "house" || !b.donor) continue;
      const k = normName(b.donor);
      if (houseOf[k]) delete b.donor; else houseOf[k] = true;
    }
    if (st.claim && st.claim.type === "house" && houseOf[normName(st.claim.name)]) nextClaim(st);
    return st;
  }

  return { COLS, ROWS, TILE, T, CX, CY, createWorld, step, applyEvent, serialize, deserialize, eraProgress, feedProject, capacity, storage, count, label, jobs, nextGoal, awake };
});
