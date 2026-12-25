// =====================================================================
//  DESSIN — pixel art. Lit l'état de la simulation, ne le modifie jamais.
//  Monde dessiné en 180x320 puis agrandi x6 en 1080x1920 (léger pour un vieux PC).
// =====================================================================
(function (root) {
  const S = root.CivSim;
  const W = 180, H = 320, SCALE = 6;
  const T = S.T, TILE = S.TILE;

  const PAL = {
    grass: ["#5b9e3c", "#63a742", "#56953a", "#5fa23e"], grassDark: "#4a8530", grassLight: "#79b84f",
    water: "#3b7dd8", waterLight: "#6fa8f0", waterDark: "#2c62b3",
    treeDark: "#2f6b2a", tree: "#3d8a33", treeLight: "#56a946", trunk: "#6b4423",
    rock: "#8a8a8a", rockLight: "#b3b3b3", rockDark: "#5e5e5e", gold: "#ffd447",
    stump: "#7a5230", soil: "#8b6a3e", soilDark: "#6e5130",
    wheat: "#e8c95a", wheatGreen: "#9cc94a",
    skin: ["#f1c27d", "#e0ac69", "#c68642", "#8d5524", "#ffdbac", "#a0662f"],
    shirt: { gather: "#2e9e6a", wood: "#b5482f", stone: "#7d7d9c", gold: "#d4a017", farm: "#4f8f3a", build: "#d9822b", idle: "#8e5ea2" },
    window: "#ffd966"
  };

  // style des maisons selon l'ère : [mur, toit, porte]
  const HOUSE_STYLE = [
    ["#8a6a3d", "#c9a75a", "#4a3520"], // pierre : huttes en paille
    ["#a07850", "#b5652e", "#4a3520"], // bronze : torchis
    ["#9c8b73", "#7a4a2a", "#3d2a1a"], // fer : bois
    ["#b0a89a", "#a63d2e", "#3d2a1a"], // moyen âge : pierre + tuiles
    ["#e3d6b8", "#3d5fa6", "#5a3a20"], // renaissance
    ["#a84d3a", "#4a4a52", "#2a2a2a"], // industrielle : brique
    ["#dfe6ea", "#5d6d7e", "#34495e"]  // moderne
  ];

  let canvas, ctx, low, lctx, terrain, tctx;
  let cam = { sx: 0, sy: 0, z: 1, big: null };
  // position à l'écran (pleine résolution) d'un point du monde, en tenant compte du zoom
  const sxp = x => (x - cam.sx) * SCALE * cam.z, syp = y => (y - cam.sy) * SCALE * cam.z;
  const particles = [];
  let lastFx = new Set();

  const RES = 2; // 2 petits pixels par unité du monde : dessin 2x plus fin
  function init(c) {
    canvas = c; ctx = canvas.getContext("2d");
    low = document.createElement("canvas"); low.width = W * RES; low.height = H * RES; lctx = low.getContext("2d");
    terrain = document.createElement("canvas"); terrain.width = W * RES; terrain.height = H * RES; tctx = terrain.getContext("2d");
    lctx.setTransform(RES, 0, 0, RES, 0, 0); tctx.setTransform(RES, 0, 0, RES, 0, 0);
  }

  const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x | 0, y | 0, w || 1, h || 1); };
  function h2(x, y) { let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

  // ---------------- terrain (mis en cache) ----------------
  function drawTerrain(st) { root.CivSprites.drawTerrain(tctx, st, S.COLS, S.ROWS); }

  function drawTree(c, x, y, sway) {
    const X = x * TILE, Y = y * TILE;
    px(c, X + 2, Y + 4, 2, 2, PAL.trunk);
    px(c, X + 1 + sway, Y, 4, 1, PAL.tree);
    px(c, X + sway, Y + 1, 6, 3, PAL.tree);
    px(c, X + 1 + sway, Y + 4, 4, 1, PAL.treeDark);
    px(c, X + 1 + sway, Y + 1, 2, 1, PAL.treeLight);
    px(c, X + 4 + sway, Y + 3, 1, 1, PAL.treeDark);
  }

  // ---------------- bâtiments ----------------
  function drawBuilding(c, st, b, t, night) {
    const X = b.x * TILE, Y = b.y * TILE, era = st.era;
    if (!b.done) {
      const p = b.need ? b.work / b.need : 1;
      const sz = b.size * TILE;
      px(c, X, Y + sz - 1, sz, 1, PAL.soilDark);
      px(c, X, Y + 1, 1, sz - 1, "#a0773f"); px(c, X + sz - 1, Y + 1, 1, sz - 1, "#a0773f");
      const hh = Math.max(1, Math.round((sz - 2) * p));
      px(c, X + 1, Y + sz - 1 - hh, sz - 2, hh, "#c49a5c");
      px(c, X, Y + 1, sz, 1, "#a0773f");
      return;
    }
    switch (b.type) {
      case "center": {
        if (era < 3) { // feu de camp
          px(c, X + 1, Y + 4, 4, 1, PAL.rockDark);
          const f = Math.floor(t * 6) % 3;
          px(c, X + 2, Y + 2, 2, 2, "#ff8c1a"); px(c, X + 2 + (f === 1 ? 1 : 0), Y + 1, 1, 1, "#ffd13b");
          px(c, X + 2, Y + 3, 2, 1, "#ff5a1a");
        } else { // puits / fontaine
          px(c, X + 1, Y + 2, 4, 3, PAL.rockLight); px(c, X + 2, Y + 3, 2, 1, PAL.water);
          px(c, X + 1, Y, 1, 2, PAL.trunk); px(c, X + 4, Y, 1, 2, PAL.trunk); px(c, X + 1, Y, 4, 1, "#7a4a2a");
        }
        break;
      }
      case "house": {
        const s = HOUSE_STYLE[Math.min(era, HOUSE_STYLE.length - 1)];
        if (era === 0) {
          px(c, X + 2, Y + 1, 2, 1, s[1]); px(c, X + 1, Y + 2, 4, 1, s[1]); px(c, X, Y + 3, 6, 2, s[1]);
          px(c, X + 2, Y + 4, 2, 2, s[2]);
          if (night) px(c, X + 2, Y + 4, 2, 1, "#ff9d3b");
        } else {
          px(c, X + 1, Y + 3, 4, 3, s[0]);
          px(c, X + 2, Y, 2, 1, s[1]); px(c, X + 1, Y + 1, 4, 1, s[1]); px(c, X, Y + 2, 6, 1, s[1]);
          px(c, X + 3, Y + 4, 1, 2, s[2]);
          px(c, X + 1, Y + 4, 1, 1, night ? PAL.window : "#5b6f80");
          if (era >= 5) px(c, X + 4, Y, 1, 2, "#555");
        }
        break;
      }
      case "farm": {
        px(c, X, Y, TILE, TILE, PAL.soil);
        const ripe = (Math.floor(st.time / 300) + b.id) % 3;
        for (let r = 0; r < 3; r++) px(c, X, Y + r * 2, TILE, 1, ripe === 0 ? PAL.wheatGreen : PAL.wheat);
        break;
      }
      case "forge": {
        px(c, X, Y + 2, 6, 4, "#4d4d4d"); px(c, X, Y + 1, 6, 1, "#333");
        px(c, X + 4, Y - 1, 1, 2, "#333");
        const g = Math.floor(t * 4) % 2;
        px(c, X + 1, Y + 3, 2, 2, g ? "#ff7b1a" : "#ffb03b");
        break;
      }
      case "wall": {
        px(c, X, Y + 1, 6, 5, "#8f8f8f"); px(c, X, Y + 1, 6, 1, "#b0b0b0");
        px(c, X, Y, 1, 1, "#8f8f8f"); px(c, X + 2, Y, 1, 1, "#8f8f8f"); px(c, X + 4, Y, 1, 1, "#8f8f8f");
        px(c, X + 2, Y + 3, 1, 1, "#6e6e6e"); px(c, X + 4, Y + 4, 1, 1, "#6e6e6e");
        break;
      }
      case "castle": {
        px(c, X + 1, Y + 4, 10, 8, "#9c9c9c"); px(c, X, Y + 1, 3, 11, "#878787"); px(c, X + 9, Y + 1, 3, 11, "#878787");
        px(c, X, Y, 1, 1, "#878787"); px(c, X + 2, Y, 1, 1, "#878787"); px(c, X + 9, Y, 1, 1, "#878787"); px(c, X + 11, Y, 1, 1, "#878787");
        px(c, X + 5, Y + 8, 2, 4, "#3d2a1a");
        px(c, X + 5, Y + 1, 1, 3, "#555"); px(c, X + 6, Y + 1, 2, 1, Math.floor(t * 2) % 2 ? "#c0392b" : "#e74c3c");
        px(c, X + 1, Y + 4, 1, 1, night ? PAL.window : "#444"); px(c, X + 10, Y + 4, 1, 1, night ? PAL.window : "#444");
        break;
      }
      case "cathedral": {
        px(c, X + 1, Y + 5, 10, 7, "#e3d6b8"); px(c, X + 4, Y + 1, 4, 4, "#e3d6b8");
        px(c, X + 5, Y - 3, 2, 4, "#3d5fa6"); px(c, X + 5, Y - 4, 1, 1, PAL.gold);
        px(c, X + 5, Y + 7, 2, 2, night ? "#ffcf6b" : "#c0392b"); px(c, X + 5, Y + 9, 2, 3, "#5a3a20");
        px(c, X + 2, Y + 7, 1, 2, night ? PAL.window : "#5b6f80"); px(c, X + 9, Y + 7, 1, 2, night ? PAL.window : "#5b6f80");
        break;
      }
      case "factory": {
        px(c, X, Y + 5, 12, 7, "#a84d3a");
        for (let k = 0; k < 3; k++) { px(c, X + k * 4, Y + 3, 2, 2, "#a84d3a"); px(c, X + k * 4 + 2, Y + 4, 2, 1, "#a84d3a"); }
        px(c, X + 9, Y - 2, 2, 7, "#6e3326");
        for (let k = 0; k < 4; k++) px(c, X + 2 + k * 2, Y + 8, 1, 1, night ? PAL.window : "#5b6f80");
        break;
      }
      case "wonder": { // Grand projet terminé : temple de l'ère (colonnes + fronton)
        const pal = [["#a89a80", "#7a6a50"], ["#c9a26b", "#8a5a2b"], ["#9c9c9c", "#6e6e6e"], ["#b0a89a", "#a63d2e"], ["#e3d6b8", "#3d5fa6"], ["#a84d3a", "#4a4a52"], ["#dfe6ea", "#5d6d7e"]][Math.min(b.eraBuilt || 0, 6)];
        px(c, X, Y + 15, 18, 3, PAL.rockDark); px(c, X + 1, Y + 14, 16, 1, pal[0]);
        for (let k = 0; k < 4; k++) px(c, X + 2 + k * 4, Y + 6, 2, 8, pal[0]);
        px(c, X + 1, Y + 4, 16, 2, pal[0]); px(c, X + 3, Y + 2, 12, 2, pal[1]); px(c, X + 6, Y, 6, 2, pal[1]);
        px(c, X + 8, Y + 8, 2, 6, "#3d2a1a");
        if (Math.floor(t * 2 + b.id) % 7 === 0) px(c, X + 9, Y + 1, 1, 1, PAL.gold);
        break;
      }
      case "monument": { // 18x18 : grand socle à marches + grande figure dorée
        px(c, X, Y + 15, 18, 3, PAL.rockDark); px(c, X + 1, Y + 13, 16, 2, "#9a9a9a"); px(c, X + 3, Y + 11, 12, 2, PAL.rockLight);
        px(c, X + 3, Y + 11, 12, 1, "#e0e0e0");
        px(c, X + 8, Y + 1, 2, 2, "#ffe680");                                   // tête
        px(c, X + 7, Y + 3, 4, 5, PAL.gold); px(c, X + 6, Y + 4, 6, 3, PAL.gold); // corps
        px(c, X + 12, Y, 1, 5, PAL.gold); px(c, X + 11, Y - 1, 3, 1, "#ffe680"); // bras levé + flambeau
        px(c, X + 12, Y - 2, 1, 1, Math.floor(t * 6) % 2 ? "#ff8c1a" : "#ffd13b");
        px(c, X + 5, Y + 4, 1, 3, PAL.gold);
        px(c, X + 7, Y + 8, 1, 3, "#c9a227"); px(c, X + 10, Y + 8, 1, 3, "#c9a227");
        px(c, X + 8, Y + 4, 1, 2, "#fff6b0");
        if (Math.floor(t * 2 + b.id) % 5 === 0) px(c, X + 13, Y + 2, 1, 1, "#ffffff");
        break;
      }
      case "statue": { // 12x12 : socle en pierre + personnage doré
        px(c, X + 1, Y + 9, 10, 3, PAL.rockDark); px(c, X + 2, Y + 8, 8, 2, PAL.rockLight); px(c, X + 2, Y + 8, 8, 1, "#d6d6d6");
        px(c, X + 5, Y + 1, 2, 2, "#ffe680");                 // tête
        px(c, X + 4, Y + 3, 4, 3, PAL.gold);                  // corps
        px(c, X + 3, Y + 2, 1, 3, PAL.gold); px(c, X + 8, Y + 1, 1, 3, PAL.gold); // bras levé
        px(c, X + 4, Y + 6, 1, 2, "#c9a227"); px(c, X + 7, Y + 6, 1, 2, "#c9a227"); // jambes
        px(c, X + 5, Y + 3, 1, 1, "#fff6b0");                 // reflet
        if (Math.floor(t * 2 + b.id) % 6 === 0) px(c, X + 8, Y, 1, 1, "#ffffff"); // éclat
        break;
      }
    }
  }

  // ---------------- habitants ----------------
  function drawVillager(c, st, v, t) {
    const x = Math.round(v.x) - 1, y = Math.round(v.y) - 4;
    const moving = v.state === "toWork" || v.state === "toHome" || v.state === "wander";
    const bob = moving ? Math.floor(t * 8 + v.id) % 2 : 0;
    const party = st.partyT > 0 ? Math.floor(t * 6 + v.id) % 2 : 0;
    const shirt = v.uid ? "#e84393" : (PAL.shirt[v.state === "working" || v.state === "toWork" ? v.job : "idle"] || PAL.shirt.idle);
    px(c, x, y - party, 3, 1, v.uid ? "#ffd447" : "#3b2a1a");        // cheveux (couronne dorée = abonné)
    px(c, x, y + 1 - party, 3, 1, PAL.skin[v.look]);                   // visage
    px(c, x, y + 2 - party, 3, 1, shirt);                               // corps
    px(c, x + (bob ? 0 : 2), y + 3, 1, 1, "#2d2d3a");                   // jambes
    px(c, x + (bob ? 2 : 0), y + 3, 1, 1, "#2d2d3a");
    if (v.carry) px(c, x + 3, y + 1, 1, 2, v.carry.type === "wood" ? PAL.trunk : v.carry.type === "food" ? PAL.wheat : v.carry.type === "gold" ? PAL.gold : PAL.rockLight);
    if (v.state === "working" && v.job !== "farm") {
      const sw = Math.floor(t * 5 + v.id) % 2;
      px(c, x + 3, y + (sw ? 0 : 2), 1, 1, "#ccc");
    }
  }

  // ---------------- particules ----------------
  function spawnFx(st) {
    const cur = new Set();
    for (const f of st.fx) cur.add(f);
    // nouveaux effets
    for (const f of st.fx) {
      if (lastFx.has(f)) continue;
      if (f.type === "sparkle" && f.vid) {
        const v = st.villagers.find(vv => vv.id === f.vid);
        if (v) for (let k = 0; k < 14; k++) particles.push({ x: v.x, y: v.y - 2, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.9) * 30, life: 1.2, col: "#fff59d", g: 20 });
      }
    }
    lastFx = cur;
    const has = type => st.fx.some(f => f.type === type);
    if (has("fireworks") && Math.random() < 0.06) {
      const x = 20 + Math.random() * 140, y = 70 + Math.random() * 120;
      const col = ["#ff5e5e", "#ffd447", "#5ee1ff", "#c77dff", "#7dff8a"][Math.floor(Math.random() * 5)];
      for (let k = 0; k < 26; k++) { const a = Math.random() * 6.28, sp = 10 + Math.random() * 25; particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1 + Math.random() * 0.6, col, g: 12 }); }
    }
    if (has("petals") && Math.random() < 0.7) particles.push({ x: Math.random() * W, y: 40, vx: (Math.random() - 0.5) * 10, vy: 15 + Math.random() * 10, life: 7, col: Math.random() < 0.5 ? "#ff8fb1" : "#ffc2d4", g: 0, sway: 1 });
    if (has("hearts") && Math.random() < 0.6) particles.push({ x: 20 + Math.random() * 140, y: 240, vx: (Math.random() - 0.5) * 8, vy: -15 - Math.random() * 10, life: 3, col: Math.random() < 0.5 ? "#ff4d7d" : "#ff9db8", g: 0, sway: 1 });
    if (has("confetti") && Math.random() < 0.8) particles.push({ x: Math.random() * W, y: 40, vx: (Math.random() - 0.5) * 20, vy: 20 + Math.random() * 15, life: 6, col: ["#ff5e5e", "#ffd447", "#5ee1ff", "#7dff8a"][Math.floor(Math.random() * 4)], g: 0 });
    if (particles.length > 400) particles.splice(0, particles.length - 400);
  }
  function drawParticles(c, dt, t) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt; if (p.life <= 0 || p.y > H) { particles.splice(i, 1); continue; }
      p.vy += (p.g || 0) * dt; p.x += (p.vx + (p.sway ? Math.sin(t * 3 + i) * 8 : 0)) * dt; p.y += p.vy * dt;
      px(c, p.x, p.y, 1, 1, p.col);
    }
  }

  // ---------------- lumière du jour ----------------
  function daylight(st, cfg) {
    const ph = (st.time / cfg.dayLengthSec + 0.3) % 1; // 0 = minuit ; la partie commence le matin
    const sun = Math.cos((ph - 0.5) * Math.PI * 2); // -1 nuit .. 1 midi
    return { ph, dark: Math.max(0, Math.min(0.5, (0.15 - sun) * 0.6)), dusk: Math.max(0, 0.35 - Math.abs(sun)) };
  }

  // ---------------- HUD (pleine résolution) ----------------
  // images des cadeaux envoyées par le serveur : gardées en mémoire mais plus jamais affichées
  let giftUrls = {};
  try { giftUrls = JSON.parse(localStorage.getItem("civ-gift-images") || "{}"); } catch (e) {}
  function setGiftImages(map) {
    Object.assign(giftUrls, map || {});
    try { localStorage.setItem("civ-gift-images", JSON.stringify(giftUrls)); } catch (e) {}
  }
  function roundRect(c, x, y, w, h, r, fill) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fillStyle = fill; c.fill(); }
  function text(c, s, x, y, size, col, align, weight) {
    c.font = (weight || "700") + " " + size + "px 'Segoe UI', Arial, sans-serif";
    c.textAlign = align || "left"; c.textBaseline = "middle";
    c.lineWidth = Math.max(3, size / 7); c.strokeStyle = "rgba(0,0,0,0.85)"; c.strokeText(s, x, y);
    c.fillStyle = col; c.fillText(s, x, y);
  }
  function fmt(n) { n = Math.floor(n); return n >= 10000 ? (n / 1000).toFixed(1) + "k" : String(n); }

  function drawHUD(st, cfg, light) {
    const c = ctx;
    // tout est décalé vers le bas pour passer sous l'interface TikTok (nom, objectifs, coffres)
    const hs = cfg.hudScale || 1;
    c.save(); c.translate(540 * (1 - hs), cfg.hudOffsetY || 0); c.scale(hs, hs);
    const BOX = "rgba(20,16,30,0.78)";
    // ---- bandeau : ère, ressources, progression ----
    roundRect(c, 24, 0, 1032, 246, 28, BOX);
    text(c, cfg.eras[st.era].name, 540, 44, 54, "#ffd447", "center", "900");
    const r = st.res, pop = st.villagers.length;
    const items = [["👥", pop], ["🍖", fmt(r.food)], ["🪵", fmt(r.wood)], ["🪨", fmt(r.stone)], ["🪙", fmt(r.gold)]];
    items.forEach((it, k) => { const x = 40 + k * 206; text(c, it[0], x, 108, 46, "#fff", "left", "400"); text(c, it[1], x + 58, 108, 46, "#fff", "left", "900"); });
    const pr = S.eraProgress(st, cfg);
    if (pr) {
      roundRect(c, 50, 140, 980, 44, 22, "rgba(255,255,255,0.15)");
      roundRect(c, 50, 140, Math.max(44, 980 * pr.ratio), 44, 22, "#ffb43b");
      text(c, "→ " + pr.nextName + "  " + Math.floor(pr.ratio * 100) + "%", 540, 162, 34, "#fff", "center", "900");
      const short = it => it.label === "habitants" ? "👥" : it.label === "durée" ? "⏳" : it.label === "maisons" ? "🏠" : it.label;
      const line = (pr.phase === 2 ? "🏛 " : "") + pr.items.map(it => short(it) + " " + fmt(Math.min(it.have, it.need)) + (it.unit || "") + "/" + fmt(it.need) + (it.unit || "")).join("   ");
      text(c, line, 540, 220, line.length > 40 ? 30 : 36, pr.phase === 2 ? "#ffe08a" : "#ffffff", "center", "900");
    } else text(c, "Ère finale atteinte !", 540, 190, 34, "#ffd447", "center", "900");

    if (cam.focus) { c.restore(); drawAnnounce(st); return; } // pendant un zoom, on dégage la vue

    // ---- panneau : énergie du village + objectif ----
    const PY = 258, PH = 286, up = S.awake(st);
    roundRect(c, 24, PY, 1032, PH, 26, up ? BOX : "rgba(34,26,70,0.86)");
    if (up) {
      const e = Math.min(1, st.energy / Math.max(60, st.energyTop || 60)), low = st.energy < 20;
      text(c, "⚡ Le village travaille !", 54, PY + 44, 42, "#7dff8a", "left", "900");
      roundRect(c, 640, PY + 28, 386, 32, 16, "rgba(255,255,255,0.15)");
      roundRect(c, 640, PY + 28, Math.max(32, 386 * e), 32, 16, low && Math.floor(performance.now() / 400) % 2 ? "#ff6b6b" : low ? "#ffb347" : "#7dff8a");
    } else {
      const pulse = 1 + Math.sin(performance.now() / 350) * 0.03;
      text(c, "😴 Tapote l'écran pour réveiller le village !", 540, PY + 44, Math.round(40 * pulse), "#ffd447", "center", "900");
    }
    const ICON = { food: "🍖", wood: "🪵", stone: "🪨", gold: "🪙" };
    const BICON = { house: "🏠", farm: "🌾", forge: "⚒", wall: "🧱", castle: "🏰", cathedral: "⛪", factory: "🏭" };
    const site = st.buildings.find(b => !b.done && !b.project), ng = S.nextGoal(st, cfg);
    const cap1 = x => x.charAt(0).toUpperCase() + x.slice(1);
    const y2 = PY + 120, y3 = PY + 190, y4 = PY + 246, NAMES = { wood: "Bois", stone: "Pierres", gold: "Or", food: "Nourriture" };
    // ligne 2 : une jauge par ressource de l'objectif
    if (ng) {
      const n = ng.items.length, w = (972 - (n - 1) * 24) / n;
      ng.items.forEach((it, k) => {
        const x = 54 + k * (w + 24), ok = it.have >= it.need, p = Math.min(1, it.have / it.need);
        roundRect(c, x, y2 - 32, w, 64, 24, "rgba(255,255,255,0.15)");
        roundRect(c, x, y2 - 32, Math.max(48, w * p), 64, 24, ok ? "#2fae4e" : it.res === "wood" ? "#b5722f" : it.res === "stone" ? "#7d7d9c" : "#c9971c");
        text(c, ICON[it.res] + " " + (n < 3 ? NAMES[it.res] + " " : "") + it.have + "/" + it.need + (ok ? " ✔" : ""), x + w / 2, y2, n < 3 ? 40 : 34, "#fff", "center", "900");
      });
    } else if (st.project) {
      const full = Object.keys(st.project.need).every(k => (st.project.have[k] || 0) >= st.project.need[k]);
      const wait = ((cfg.eras[st.era].minHours || 0) * 3600 - (st.time - (st.stats.eraTimes[st.era] || 0))) / 60;
      text(c, full && wait > 0 ? "⏳ Nouvelle ère dans " + (wait > 90 ? Math.ceil(wait / 60) + " h" : Math.ceil(wait) + " min") : "🏛 Remplissez le Grand projet ensemble !", 540, y2 + 20, 42, "#ffe08a", "center", "900");
    } else text(c, "👥 Le village attend de nouveaux habitants", 540, y2 + 20, 40, "#fff", "center", "900");
    // ligne 3 : où on en est
    if (ng) text(c, (BICON[ng.type] || "") + " " + (ng.need ? cap1(ng.plural) + " " + ng.have + "/" + ng.need : "Prochain : " + ng.label), 54, y3, 44, "#fff", "left", "900");
    // à droite de la ligne 3 / ligne 4 : le chantier en cours, sinon le mot à écrire quand tout est prêt
    const ready = ng && ng.items.every(i => i.have >= i.need);
    const feteTurn = !ready && Math.floor(performance.now() / 6000) % 2 === 1; // une fois sur deux : le festin
    if (feteTurn) {
      const ok = (st.res.food || 0) >= 50;
      text(c, ok ? "🍗 Écris fete : festin pour le village !" : "🍗 Festin dès 50 🍖 : écris fete !", 540, y4, Math.round(40 * (1 + Math.sin(performance.now() / 300) * 0.04)), "#ffd27a", "center", "900");
    } else if (site) {
      const p = site.need ? Math.min(1, site.work / site.need) : 1, nm = "🔨 " + cap1(S.label(site.type)) + (site.donor ? " de " + site.donor : "");
      text(c, nm.length > 26 ? nm.slice(0, 25) + "…" : nm, 54, y4, 36, "#ffb347", "left", "900");
      roundRect(c, 640, y4 - 16, 290, 32, 16, "rgba(255,255,255,0.15)");
      roundRect(c, 640, y4 - 16, Math.max(32, 290 * p), 32, 16, "#ffb347");
      text(c, Math.floor(p * 100) + "%", 1030, y4, 34, "#fff", "right", "900");
    } else if (ready) text(c, "✅ STOCK PLEIN → écris " + ng.word.toUpperCase() + " !", 540, y4, Math.round(44 * (1 + Math.sin(performance.now() / 250) * 0.04)), "#7dff8a", "center", "900");
    else if (ng && st.claim && st.claim.type === ng.type) { // réservation : on invite les autres à aider (la suivante sera pour eux)
      const nm = st.claim.name.length > 14 ? st.claim.name.slice(0, 13) + "…" : st.claim.name;
      const t = "🤝 Aide " + nm + ", puis écris " + ng.word.toUpperCase() + " !";
      text(c, t, 540, y4, Math.min(38, Math.floor(1700 / t.length)), "#ffe08a", "center", "900"); }
    else if (ng) text(c, "✍ Écris " + ng.word.toUpperCase() + (ng.type === "castle" ? " : il portera ton nom !" : " : elle portera ton nom !"), 540, y4, Math.round(40 * (1 + Math.sin(performance.now() / 300) * 0.04)), "#7dff8a", "center", "900");

    // ---- bonus actifs + derniers messages (gros, sous le panneau) ----
    let by = PY + PH + 14;
    if (st.goldenT > 0) { roundRect(c, 24, by, 1032, 56, 20, "rgba(255,190,40,0.9)"); text(c, "✨ RÉCOLTE x2  " + Math.ceil(st.goldenT) + " s", 540, by + 28, 32, "#fff", "center", "900"); by += 64; }
    if (st.motivT > 0) { roundRect(c, 24, by, 1032, 56, 20, "rgba(80,200,255,0.9)"); text(c, "💨 MOTIVÉS ! x2  " + Math.ceil(st.motivT) + " s", 540, by + 28, 32, "#fff", "center", "900"); by += 64; }
    if ((st.res.food || 0) <= 0 && st.villagers.length) { // famine : bandeau rouge permanent tant qu'il n'y a rien à manger
      const pulse = 1 + Math.sin(performance.now() / 250) * 0.04;
      roundRect(c, 24, by, 1032, 56, 20, "rgba(200,40,50,0.92)");
      text(c, "😩 Le village a faim ! Tapote pour réveiller les cueilleurs", 540, by + 28, Math.round(32 * pulse), "#fff", "center", "900"); by += 64;
    }
    if (st.festivalT > 0) { roundRect(c, 24, by, 1032, 56, 20, "rgba(255,77,125,0.9)"); text(c, "🎆 FESTIVAL  " + Math.ceil(st.festivalT) + " s", 540, by + 28, 32, "#fff", "center", "900"); by += 64; }
    // grand message (récolte, « pas encore », chantier lancé) : il prend la place du fil pendant quelques secondes
    const tst = st.fx.find(f => f.type === "toast");
    if (tst) {
      const pop = Math.min(1, (tst.d - tst.t) * 5), fit = (s, size, max, w) => { c.font = w + " " + size + "px 'Segoe UI', Arial, sans-serif"; return Math.min(size, Math.floor(size * max / c.measureText(s).width)); };
      c.globalAlpha = Math.min(1, tst.t * 2) * pop;
      roundRect(c, 24, by, 1032, 148, 28, tst.tone === "wait" ? "rgba(170,44,60,0.95)" : tst.tone === "go" ? "rgba(196,112,20,0.95)" : "rgba(30,125,60,0.95)");
      text(c, tst.title, 540, by + 50, fit(tst.title, 50, 970, "900"), "#fff", "center", "900");
      text(c, tst.sub, 540, by + 108, fit(tst.sub, 40, 970, "900"), "#ffe9a8", "center", "900");
      c.globalAlpha = 1;
    }
    for (const f of tst ? [] : st.feed.slice(0, 2)) {
      const age = st.time - f.t;
      if (age > 60) continue;
      c.globalAlpha = Math.max(0.35, 1 - age / 60);
      const t = f.text.length > 34 ? f.text.slice(0, 33) + "…" : f.text;
      roundRect(c, 24, by, 1032, 60, 20, "rgba(20,16,30,0.78)");
      text(c, t, 46, by + 30, 36, "#fff", "left", "900");
      c.globalAlpha = 1; by += 68;
    }
    // ce que rapportent les cadeaux : une ligne qui change toutes les 5 s, toujours au même endroit
    const GIFT_TIPS = [
      "🎁 Tes cadeaux construisent le village !",
      "🌹 Cadeau à 1 pièce → +5 🍖",
      "🎁 5 pièces → 10 🪵  ·  30 pièces → 40 🪵",
      "🪨 1 cadeau sur 4 donne de la pierre au lieu du bois",
      "🎁 100 pièces → 80 🪵  ·  1 cadeau sur 20 → +1 🪙",
      "💎 500 pièces et + → 🪵 + 🪨 + 🪙 + TA STATUE !",
      "🔥 Combo x10 = 10 fois plus de ressources !"
    ];
    const base = PY + PH + 14, gy = Math.max(tst ? by + 156 : by, base + 136);
    const tip = GIFT_TIPS[Math.floor(performance.now() / 5000) % GIFT_TIPS.length];
    roundRect(c, 24, gy, 1032, 60, 20, "rgba(120,60,170,0.85)");
    c.font = "900 36px 'Segoe UI', Arial, sans-serif";
    const gsz = Math.min(36, Math.floor(36 * 990 / c.measureText(tip).width));
    text(c, tip, 540, gy + 30, gsz, "#ffe9a8", "center", "900");
    c.restore();
    drawAnnounce(st);
  }

  // flèche fixe vers le bouton « Suivre » (le jeu bouge derrière, elle jamais)
  function drawArrow(A, up) {
    if (!A || !A.show) return;
    const c = ctx, x = A.x, h = A.len || 236, d = up ? 1 : -1, Y = k => A.tipY + d * k;
    c.beginPath();
    c.moveTo(x, Y(0)); c.lineTo(x + 62, Y(84)); c.lineTo(x + 24, Y(72)); c.lineTo(x + 18, Y(h));
    c.lineTo(x - 18, Y(h)); c.lineTo(x - 24, Y(72)); c.lineTo(x - 62, Y(84)); c.closePath();
    c.lineJoin = "round"; c.lineWidth = 14; c.strokeStyle = "rgba(0,0,0,0.85)"; c.stroke();
    c.fillStyle = "#ff2f55"; c.fill();
    text(c, A.text, x, Y(h + 12 + (A.size || 68) / 2), A.size || 68, "#fff", "center", "900");
  }

  function drawAnnounce(st) {
    if (!st.announce || cam.big) return;
    const c = ctx;
    c.globalAlpha = Math.min(1, st.announce.t);
    roundRect(c, 90, 1040, 900, 200, 36, "rgba(20,16,30,0.82)");
    text(c, st.announce.title, 540, 1110, 66, "#ffd447", "center", "900");
    text(c, st.announce.sub, 540, 1186, 36, "#fff", "center", "700");
    c.globalAlpha = 1;
  }

  // noms des abonnés + bulles (pleine résolution)
  function drawLabels(st, cfg) {
    const c = ctx;
    // nom des donateurs sur les chantiers et les statues
    for (const b of st.buildings) {
      if (!b.donor) continue;
      const star = b.type === "statue" || b.type === "monument";
      const recent = !b.done || star || (b.doneAt !== undefined && st.time - b.doneAt < 300);
      // une fois finie depuis 5 min, la maison garde le nom de son propriétaire, en plus discret
      const icon = star ? "★ " : (!b.done ? "🔨 " : (b.type === "house" ? "🏠 " : "🏛 "));
      text(c, icon + b.donor, sxp((b.x + b.size / 2) * TILE), syp(b.y * TILE - 2), (recent ? 22 : 16) * Math.min(2, cam.z), star ? "#ffd447" : (recent ? "#ffb347" : "#ffe7c2"), "center", "800");
    }
    if (cam.big) { // gros nom sous la statue pendant le zoom
      roundRect(c, 140, syp(cam.ty) + 130, 800, 120, 30, "rgba(20,16,30,0.8)");
      text(c, "★ " + (cam.kind === "monument" ? "Monument" : "Statue") + " de " + cam.big + " ★", 540, syp(cam.ty) + 190, 52, "#ffd447", "center", "900");
    }
    // textes qui montent au-dessus du village (+10 🪵…)
    let fk = 0;
    for (const f of st.fx) {
      if (f.type !== "float") continue;
      const a = Math.min(1, f.t);
      c.globalAlpha = a;
      text(c, f.text, sxp(S.CX * TILE + 3) + (fk % 3 - 1) * 90, syp(S.CY * TILE - 4) - (f.d - f.t) * 60 - fk * 8, 40, "#ffffff", "center", "900");
      c.globalAlpha = 1; fk++;
    }
    // bulles (commentaires, « Bienvenue », « est de retour »…)
    for (const v of st.villagers) {
      if (!v.bubble) continue;
      const X = sxp(v.x), Y = syp(v.y - 5);
      c.font = "800 32px 'Segoe UI', Arial, sans-serif";
      const txt = v.bubble.text.length > 34 ? v.bubble.text.slice(0, 33) + "…" : v.bubble.text;
      const w = Math.min(760, c.measureText(txt).width + 36);
      const bx = Math.max(10, Math.min(1070 - w, X - w / 2));
      roundRect(c, bx, Y - 92, w, 54, 18, "rgba(255,255,255,0.96)");
      c.fillStyle = "#222"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(txt, bx + w / 2, Y - 65);
    }
    // dormeurs : 💤 qui monte
    for (const v of st.villagers) if (v.state === "sleep" && !v.bubble) {
      const k = (performance.now() / 1600 + v.id * 0.37) % 1;
      c.globalAlpha = 1 - k; text(c, "z", sxp(v.x - 4) + k * 26, syp(v.y - 7) - k * 46 - (v.uid ? 30 : 0), 26 + k * 18, "#dfe8ff", "center", "900"); c.globalAlpha = 1;
    }
    // nom de CHAQUE abonné au-dessus de son habitant (les plus actifs d'abord, 25 max pour rester lisible)
    const fol = st.villagers.filter(v => v.uid && v.name && !v.bubble).sort((a, b) => (b.podium ? 1e12 : 0) + (b.lastSeen || 0) - (a.podium ? 1e12 : 0) - (a.lastSeen || 0)).slice(0, 25);
    const MED = ["", "🥇 ", "🥈 ", "🥉 "];
    for (const v of fol) {
      const X = sxp(v.x), Y = syp(v.y - 5);
      const recent = st.time - (v.lastSeen || 0) < 900;
      const nm = v.name.length > 14 ? v.name.slice(0, 13) + "…" : v.name;
      if (v.podium) text(c, MED[v.podium] + nm, X, Y - 18, 32, "#ffd447", "center", "900");
      else text(c, "👑 " + nm, X, Y - 16, recent ? 30 : 24, recent ? "#ffd447" : "#fff3c4", "center", "900");
    }
  }

  // ---------------- réalisateur : choisit les plans et glisse de l'un à l'autre ----------------
  const dir = { z: 0, x: 0, y: 0, until: 0, n: 0, shot: null, up: null, lastVid: 0 };
  function director(st, cfg, t, dt, z0, hx, hy) {
    const D = cfg.director;
    if (!D || !D.on) return { z: z0, x: hx, y: hy };
    const up = S.awake(st);
    if (!dir.z) { dir.z = z0; dir.x = hx; dir.y = hy; }
    const site = st.buildings.find(b => !b.done && !b.project), beast = (st.critters || []).find(c => c.x > 20 && c.x < W - 20);
    const person = () => {
      // d'abord les spectateurs, les plus récents en tête, jamais deux fois de suite le même
      const busy = st.villagers.filter(v => v.id !== dir.lastVid && (!up || v.state !== "sleep"));
      const fans = busy.filter(v => v.uid).sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0)).slice(0, 8);
      const pool = fans.length ? fans : busy, v = pool[Math.floor(Math.random() * pool.length)];
      if (v) dir.lastVid = v.id;
      return v ? { kind: "person", vid: v.id } : { kind: "wide" };
    };
    const gone = dir.shot && ((dir.shot.vid && !st.villagers.some(v => v.id === dir.shot.vid)) || (dir.shot.bid && !st.buildings.some(b => b.id === dir.shot.bid)) || (dir.shot.kind === "beast" && !beast));
    if (!dir.shot || t > dir.until || dir.up !== up || gone) {
      // un plan large sur trois : on garde toujours une vue d'ensemble ; le réveil et l'endormissement se voient en large
      const k = dir.up !== up ? 0 : ++dir.n % 3;
      dir.shot = k === 0 ? { kind: "wide" } : beast && k === 1 ? { kind: "beast" } : site && up && k === 2 ? { kind: "site", bid: site.id } : person();
      if (dir.up !== up) dir.n = 0;
      dir.up = up; dir.until = t + (up ? D.shotSec : D.sleepSec);
    }
    let z = z0, x = hx, y = hy;
    const sh = dir.shot;
    if (sh.kind === "person") { const v = st.villagers.find(v => v.id === sh.vid); z = D.zoomPerson; x = v.x; y = v.y - 3; }
    else if (sh.kind === "site") { const b = st.buildings.find(b => b.id === sh.bid); z = D.zoomSite; x = (b.x + b.size / 2) * TILE; y = (b.y + b.size / 2) * TILE; }
    else if (sh.kind === "beast" && beast) { z = 2.3; x = beast.x; y = beast.y; }
    else { x += Math.sin(t * 0.35) * 9; y += Math.cos(t * 0.27) * 5; } // plan large : léger travelling
    const g = 1 - Math.exp(-dt * (up ? D.glide : D.glide * 0.5));
    dir.z += (z - dir.z) * g; dir.x += (x - dir.x) * g; dir.y += (y - dir.y) * g;
    return dir;
  }

  // ---------------- image complète ----------------
  let lastT = 0;
  function draw(st, cfg, realT) {
    const dt = Math.min(0.1, (realT - lastT) || 0.016); lastT = realT;
    if (st.tilesDirty) { drawTerrain(st); st.tilesDirty = false; }
    const c = lctx, t = realT;
    c.drawImage(terrain, 0, 0, W, H);
    // eau animée
    for (let i = 0; i < 30; i++) {
      const k = Math.floor(h2(i, Math.floor(t * 1.5)) * st.tiles.length);
      if (st.tiles[k] === T.WATER) px(c, (k % S.COLS) * TILE + Math.floor(h2(k, i) * 5), Math.floor(k / S.COLS) * TILE + Math.floor(h2(i, k) * 5), 2, 1, PAL.waterLight);
    }
    const light = daylight(st, cfg);
    const night = light.dark > 0.25;
    // objets triés par profondeur (y) : bâtiments et habitants (les arbres sont dans le décor)
    const list = [];
    for (const b of st.buildings) list.push({ y: (b.y + b.size) * TILE - 1, k: 1, b });
    for (const v of st.villagers) list.push({ y: v.y, k: 2, v });
    list.sort((a, b) => a.y - b.y);
    for (const o of list) {
      if (o.k === 1) root.CivSprites.drawBuilding(c, st, o.b, t, night);
      else {
        const v = o.v;
        const shirt = v.uid ? "#e84393" : (PAL.shirt[v.state === "working" || v.state === "toWork" ? v.job : "idle"] || PAL.shirt.idle);
        root.CivSprites.drawVillager(c, st, v, t, shirt);
      }
    }
    // animaux de passage
    for (const cr of (st.critters || [])) root.CivSprites.drawCritter(c, cr, t);
    // pluie
    if (st.weather.type === "rain") {
      c.fillStyle = "rgba(40,60,90,0.18)"; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 70; i++) { const x = (h2(i, 1) * W + t * 20) % W, y = (h2(i, 2) * H + t * 140) % H; px(c, x, y, 1, 2, "rgba(170,200,255,0.7)"); }
    }
    // éclairs pendant l'orage
    if (st.fx.some(f => f.type === "lightning") && Math.floor(t * 3) % 17 === 0) { c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(0, 0, W, H); }
    // nuit
    if (light.dark > 0) { c.fillStyle = "rgba(10,14,50," + light.dark + ")"; c.fillRect(0, 0, W, H); }
    if (light.dusk > 0) { c.fillStyle = "rgba(255,120,40," + light.dusk * 0.25 + ")"; c.fillRect(0, 0, W, H); }
    // lumières par-dessus la nuit
    if (night) {
      const F = root.CivSprites.F;
      for (const b of st.buildings) {
        if (!b.done) continue;
        const X = b.x * TILE, Y = b.y * TILE;
        if (b.type === "house" && st.era > 0) { F(c, X, Y, 1, 6, 4, 4, "rgba(255,210,100,0.35)"); F(c, X, Y, 2, 7, 2, 2, PAL.window); }
        if (b.type === "house" && st.era === 0) F(c, X, Y, 5, 8, 3, 3, "#ff9d3b");
        if (b.type === "center" && st.era < 3) { c.fillStyle = "rgba(255,150,50,0.22)"; c.fillRect(X - 4, Y - 4, 14, 14); F(c, X, Y, 4, 4, 4, 4, "#ffb03b"); }
        if (b.type === "forge") F(c, X, Y, 3, 7, 2, 3, "#ff7b1a");
        if (b.type === "castle") { F(c, X, Y, 2, 9, 2, 2, PAL.window); F(c, X, Y, 20, 9, 2, 2, PAL.window); }
      }
    }
    spawnFx(st);
    drawParticles(c, dt, t);

    // ---- caméra : zoom sur une statue / un nouvel abonné ----
    // caméra de base : rapprochée sur le village (personnages plus gros), elle recule quand le village s'agrandit
    const nb = st.buildings.length;
    const base = director(st, cfg, t, dt, Math.max(cfg.cameraZoomMin || 1.25, (cfg.cameraZoom || 1.8) - nb / 50), S.CX * TILE + 3, S.CY * TILE + 3);
    const z0 = base.z, vx0 = base.x, vy0 = base.y;
    let z = z0, tx = vx0, ty = vy0, focus = false, big = null, kind = null;
    const f = st.fx.find(e => e.type === "focus");
    if (f) {
      let fx = null, fy = null;
      if (f.bid) { const bb = st.buildings.find(e => e.id === f.bid); if (bb) { fx = (bb.x + bb.size / 2) * TILE; fy = (bb.y + bb.size / 2) * TILE; } }
      if (f.vid) { const vv = st.villagers.find(e => e.id === f.vid); if (vv) { fx = vv.x; fy = vv.y - 2; } }
      if (fx !== null) {
        const el = f.d - f.t, ease = Math.min(1, el / 1, f.t / 1); // 1 s pour zoomer, 1 s pour revenir
        const k = ease * ease * (3 - 2 * ease);
        z = z0 + ((cfg.zoomFactor || 3.2) - z0) * k;
        tx = vx0 + (fx - vx0) * k; ty = vy0 + (fy - vy0) * k;
        focus = k > 0.05 && !!f.big; big = k > 0.9 ? f.big : null; kind = f.kind;
      }
    }
    const vw = W / z, vh = H / z;
    // le village se place vers le bas-milieu de l'écran (sous les panneaux, au-dessus des commentaires TikTok)
    let sx = tx - vw / 2, sy = ty - vh * ((cfg.villageScreenY || 1300) / 1920);
    sx = Math.max(0, Math.min(W - vw, sx)); sy = Math.max(0, Math.min(H - vh, sy));
    cam = { sx, sy, z, focus, big, kind, tx, ty };
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(low, cam.sx * RES, cam.sy * RES, W / cam.z * RES, H / cam.z * RES, 0, 0, W * SCALE, H * SCALE);
    drawLabels(st, cfg);
    drawHUD(st, cfg, light);
    drawArrow(cfg.followArrow, true); drawArrow(cfg.giftArrow, false);
    if (cfg.version) { ctx.globalAlpha = 0.6; text(ctx, "v" + cfg.version, 1005, 1890, 18, "#ffffff", "right", "600"); ctx.globalAlpha = 1; }
    const ns = root.CivNetStatus && root.CivNetStatus();
    if (ns) { ctx.beginPath(); ctx.arc(1050, 1890, 12, 0, 6.3); ctx.fillStyle = ns === "ok" ? "#2ecc71" : "#e74c3c"; ctx.fill(); }
  }

  root.CivRender = { init, draw, W, H, SCALE, setGiftImages };
})(this);
