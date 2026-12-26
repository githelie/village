// =====================================================================
//  LA GUÊPE FURIEUSE — jeu de live TikTok
//  Rose (et cadeaux à 1 pièce) = piqûre · Rejoindre le Fan Club / s'abonner = FURIE
//  5–29 pièces = triple piqûre · 30–499 = essaim · 500+ = reine des guêpes
// =====================================================================
(function (root) {
  const VERSION = "g1.5";
  const params = new URLSearchParams(location.search);
  const NET = root.GuepeNet;
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const SW = 1080, SH = 1920;          // taille de l'écran du jeu
  const W = 2200, H = 3000;            // taille du parc
  const FONT = "'Segoe UI', 'Arial Black', Arial, sans-serif";

  // ---------- réglages ----------
  const CFG = {
    humans: 16,                 // humains présents dans le parc
    goalStep: 500,              // objectif : +500 piqûres à chaque palier
    likesPerSting: 0,           // (inutilisé : les likes ne font rien)
    chatCoolSec: 60,            // « pique » dans le chat : 1 piqûre par minute et par personne
    idleAutoSec: 12,            // sans activité depuis 12 s, la guêpe frôle un humain (sans jamais piquer)
    sessionGapMin: 30,          // 30 min sans activité = nouveau TOP 3
    furieSec: 5, furieFollowSec: 3,
    exclude: ["laguepefurieuse", "la guepe furieuse"], // la créatrice n'entre pas dans le TOP
    followArrow: { x: 432, tipY: 200, len: 108, text: "FURIE" },
    giftArrow: { x: 775, tipY: 1782, len: 108, text: "PIQÛRE" }
  };

  // ---------- petit générateur aléatoire reproductible (le décor est toujours le même) ----------
  let seed = 12345;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rr = (a, b) => a + Math.random() * (b - a);
  const pickOne = a => a[Math.floor(Math.random() * a.length)];
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

  // =====================================================================
  //  DÉCOR : dessiné une seule fois dans une image (léger pour le PC)
  // =====================================================================
  const bg = document.createElement("canvas"); bg.width = W; bg.height = H;
  const blankets = [], obstacles = [], treesTop = [];
  function buildDecor() {
    const c = bg.getContext("2d");
    // herbe
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#5fae46"); g.addColorStop(1, "#4f9a3c");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) { // taches d'herbe
      c.fillStyle = rnd() < 0.5 ? "rgba(40,110,30,0.18)" : "rgba(150,210,90,0.16)";
      c.beginPath(); c.ellipse(rnd() * W, rnd() * H, 10 + rnd() * 40, 6 + rnd() * 20, rnd() * 3, 0, 7); c.fill();
    }
    c.strokeStyle = "rgba(30,90,25,0.45)"; c.lineWidth = 2;
    for (let i = 0; i < 2200; i++) { const x = rnd() * W, y = rnd() * H; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y - 9); c.moveTo(x + 4, y); c.lineTo(x + 6, y - 8); c.stroke(); }
    // allées
    const path = (pts, w) => {
      for (const [col, lw] of [["#b99a63", w + 10], ["#e2c98f", w]]) {
        c.strokeStyle = col; c.lineWidth = lw; c.lineCap = "round"; c.lineJoin = "round";
        c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
        c.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); c.stroke();
      }
    };
    path([[-50, 900], [600, 1000], [1100, 1500], [1700, 1450], [2300, 1700]], 110);
    path([[1100, -50], [1000, 600], [1100, 1500], [1150, 2300], [900, 3100]], 100);
    path([[-50, 2400], [700, 2250], [1150, 2300], [1800, 2600], [2300, 2550]], 90);
    // étang
    c.fillStyle = "#3d7fb8"; c.beginPath(); c.ellipse(1750, 700, 300, 190, 0.2, 0, 7); c.fill();
    c.fillStyle = "#5aa3dc"; c.beginPath(); c.ellipse(1740, 690, 260, 155, 0.2, 0, 7); c.fill();
    c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 4;
    for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(1650 + rnd() * 200, 620 + rnd() * 140, 30, 8, 0.2, 0, 3); c.stroke(); }
    for (let i = 0; i < 7; i++) { c.fillStyle = "#3f9a4a"; const x = 1560 + rnd() * 380, y = 600 + rnd() * 200; c.beginPath(); c.arc(x, y, 18, 0.4, 6); c.lineTo(x, y); c.fill(); }
    obstacles.push({ x: 1750, y: 700, rx: 300, ry: 190 });
    // bac à sable + toboggan
    c.fillStyle = "#8a5a32"; c.fillRect(300, 1900, 300, 220); c.fillStyle = "#f1d78a"; c.fillRect(316, 1916, 268, 188);
    c.fillStyle = "#e8483f"; c.fillRect(420, 1960, 50, 120); c.fillStyle = "#ffd23c"; c.fillRect(470, 1990, 90, 40);
    // marchand de glaces
    iceCart(c, 1500, 1250);
    // barbecue
    c.fillStyle = "#333"; c.beginPath(); c.arc(760, 1650, 42, 0, 7); c.fill(); c.strokeStyle = "#888"; c.lineWidth = 4;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(728, 1650 + i * 12); c.lineTo(792, 1650 + i * 12); c.stroke(); }
    c.fillStyle = "#c0392b"; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(745 + i * 16, 1645, 9, 5, 0, 0, 7); c.fill(); }
    // nappes de pique-nique
    const spots = [[420, 1250], [700, 640], [1450, 1850], [1700, 2150], [520, 2700], [1500, 2800], [1850, 1150], [300, 520]];
    for (const [x, y] of spots) { const b = { x, y, w: 210, h: 160, rot: rr(-0.4, 0.4), col: pickOne(["#e8483f", "#3f7be8", "#f39c12", "#9b59b6"]) }; blankets.push(b); blanket(c, b); }
    // bancs et poubelles
    for (const [x, y, r] of [[600, 1100, 0.1], [1250, 1600, 1.6], [900, 2150, 0], [1600, 2450, 0.3], [1250, 400, 1.5]]) bench(c, x, y, r);
    // massifs de fleurs
    for (let i = 0; i < 14; i++) flowers(c, 150 + rnd() * (W - 300), 150 + rnd() * (H - 300));
    // arbres (troncs dans le décor, feuillages dessinés par-dessus les personnages)
    for (let i = 0; i < 34; i++) {
      const x = 80 + rnd() * (W - 160), y = 80 + rnd() * (H - 160);
      if (blankets.some(b => dist(x, y, b.x, b.y) < 260) || dist(x, y, 1750, 700) < 380) continue;
      if (Math.abs(y - (900 + (x / W) * 700)) < 120) continue;
      const r = 50 + rnd() * 35;
      c.fillStyle = "rgba(0,0,0,0.22)"; c.beginPath(); c.ellipse(x + 25, y + 30, r * 1.05, r * 0.7, 0, 0, 7); c.fill();
      c.fillStyle = "#6b4426"; c.fillRect(x - 10, y - 5, 20, 40);
      treesTop.push({ x, y: y - r * 0.55, r, tone: rnd() });
    }
    // haie autour du parc
    c.fillStyle = "#2f7a2b";
    for (let x = 0; x < W; x += 46) { c.beginPath(); c.arc(x, 18, 34, 0, 7); c.arc(x, H - 18, 34, 0, 7); c.fill(); }
    for (let y = 0; y < H; y += 46) { c.beginPath(); c.arc(18, y, 34, 0, 7); c.arc(W - 18, y, 34, 0, 7); c.fill(); }
  }
  function blanket(c, b) {
    c.save(); c.translate(b.x, b.y); c.rotate(b.rot);
    c.fillStyle = "rgba(0,0,0,0.18)"; c.fillRect(-b.w / 2 + 8, -b.h / 2 + 10, b.w, b.h);
    c.fillStyle = "#fff"; c.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
    c.fillStyle = b.col; const s = 30;
    for (let i = 0; i < b.w / s; i++) for (let j = 0; j < b.h / s; j++) if ((i + j) % 2 === 0) c.fillRect(-b.w / 2 + i * s, -b.h / 2 + j * s, Math.min(s, b.w - i * s), Math.min(s, b.h - j * s));
    // panier, assiettes, pastèque
    c.fillStyle = "#a0662b"; c.fillRect(-30, -24, 60, 44); c.fillStyle = "#7a4a1c"; c.fillRect(-30, -24, 60, 10);
    c.strokeStyle = "#7a4a1c"; c.lineWidth = 5; c.beginPath(); c.arc(0, -24, 22, Math.PI, 0); c.stroke();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(60, 40, 18, 0, 7); c.arc(-62, 36, 18, 0, 7); c.fill();
    c.fillStyle = "#e74c3c"; c.beginPath(); c.arc(60, 40, 12, Math.PI, 0); c.fill(); c.fillStyle = "#27ae60"; c.fillRect(48, 40, 24, 4);
    c.fillStyle = "#f6c36a"; c.fillRect(-72, 30, 20, 12);
    c.restore();
  }
  function bench(c, x, y, r) {
    c.save(); c.translate(x, y); c.rotate(r);
    c.fillStyle = "rgba(0,0,0,0.2)"; c.fillRect(-58, -6, 120, 34);
    c.fillStyle = "#8b5a2b"; for (let i = 0; i < 3; i++) c.fillRect(-60, -16 + i * 12, 120, 9);
    c.fillStyle = "#333"; c.fillRect(-52, -18, 8, 40); c.fillRect(44, -18, 8, 40);
    c.restore();
    c.fillStyle = "#2c3e50"; c.beginPath(); c.arc(x + 90, y + 10, 16, 0, 7); c.fill();
  }
  function flowers(c, x, y) {
    const cols = ["#ff5e7e", "#ffd23c", "#ffffff", "#b06cff", "#ff8c3c"];
    for (let i = 0; i < 26; i++) { c.fillStyle = cols[Math.floor(rnd() * cols.length)]; c.beginPath(); c.arc(x + (rnd() - 0.5) * 110, y + (rnd() - 0.5) * 70, 5 + rnd() * 3, 0, 7); c.fill(); }
  }
  function iceCart(c, x, y) {
    c.fillStyle = "rgba(0,0,0,0.2)"; c.fillRect(x - 60, y + 10, 130, 40);
    c.fillStyle = "#f7f7f7"; c.fillRect(x - 65, y - 30, 130, 60); c.fillStyle = "#5bc0eb"; c.fillRect(x - 65, y - 30, 130, 14);
    c.fillStyle = "#333"; c.beginPath(); c.arc(x - 40, y + 32, 12, 0, 7); c.arc(x + 40, y + 32, 12, 0, 7); c.fill();
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#ff5e7e" : "#fff"; c.beginPath(); c.moveTo(x, y - 90); c.arc(x, y - 90, 80, i * Math.PI / 4, (i + 1) * Math.PI / 4); c.fill(); }
  }

  // =====================================================================
  //  ÉTAT DU JEU
  // =====================================================================
  const SAVE_KEY = "guepe-v2";
  const S = { total: 0, goal: CFG.goalStep, top: {}, lastActive: 0 };
  try { Object.assign(S, JSON.parse(localStorage.getItem(SAVE_KEY) || "{}")); } catch (e) {}
  if (Date.now() - (S.lastActive || 0) > CFG.sessionGapMin * 60000) S.top = {};
  const save = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} };

  const SKIN = ["#f5d0b0", "#e8b48a", "#c98d5f", "#8d5a3a", "#5e3a22", "#f1c9a5"];
  const HAIR = ["#2b1b10", "#5a3a1c", "#d9a441", "#111", "#8c2f1b", "#cfcfcf", "#e07bb5"];
  const SHIRT = ["#e74c3c", "#3498db", "#2ecc71", "#f1c40f", "#9b59b6", "#e67e22", "#1abc9c", "#ecf0f1", "#ff6fa5", "#34495e"];
  const OUCH = ["AÏE !", "OUILLE !", "AAAH !", "ÇA PIQUE !", "AU SECOURS !", "MAMAN !"];

  const humans = [];
  function newHuman(fromEdge) {
    const h = {
      x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, speed: rr(70, 120), phase: rr(0, 6),
      skin: pickOne(SKIN), hair: pickOne(HAIR), shirt: pickOne(SHIRT), pants: pickOne(["#2c3e50", "#34495e", "#7f6a4f", "#1f3a5f", "#555"]),
      hat: Math.random() < 0.25 ? pickOne(["cap", "sun"]) : null, glasses: Math.random() < 0.2,
      state: "walk", t: 0, swell: 0, ouch: "", wait: 0, scale: rr(1.2, 1.4)
    };
    if (fromEdge) {
      const e = Math.floor(Math.random() * 4);
      h.x = e === 0 ? -40 : e === 1 ? W + 40 : rr(100, W - 100);
      h.y = e === 2 ? -40 : e === 3 ? H + 40 : rr(100, H - 100);
    } else { const b = pickOne(blankets); h.x = b.x + rr(-200, 200); h.y = b.y + rr(-160, 160); }
    pickTarget(h);
    return h;
  }
  function pickTarget(h) {
    if (Math.random() < 0.6) { const b = pickOne(blankets); h.tx = b.x + rr(-130, 130); h.ty = b.y + rr(-110, 110); }
    else { h.tx = rr(150, W - 150); h.ty = rr(150, H - 150); }
    if (obstacles.some(o => ((h.tx - o.x) / o.rx) ** 2 + ((h.ty - o.y) / o.ry) ** 2 < 1.2)) { h.tx = rr(150, 900); h.ty = rr(1000, 2800); }
  }

  const wasp = { x: W / 2, y: 1500, vx: 0, vy: 0, ang: 0, state: "patrol", target: null, by: null, furie: 0, furieBy: null, cool: 0, pulse: 0, home: { x: W / 2, y: 1500 }, homeT: 0 };
  const queue = [];         // piqûres en attente : {by, n}
  const minis = [];         // petites guêpes de l'essaim
  let queen = null;         // reine des guêpes
  const floats = [];        // textes qui s'envolent (dans le monde)
  const banners = [];       // grands messages au centre de l'écran
  const particles = [];
  const likeBank = {}, welcomed = {};
  let hello = null; const helloQ = [], chatCool = {};
  let lastViewer = 0, autoT = 0, shake = 0, combo = { by: null, n: 0, t: 0 }, goalFx = 0;
  const cam = { x: W / 2, y: 1500, z: 1.5 };

  // =====================================================================
  //  SONS (synthétisés, aucun fichier)
  // =====================================================================
  let AC = null; const VOL = params.get("son") === "0" ? 0 : Math.min(1, Number(params.get("volume") || 35) / 100);
  function sfx(type) {
    if (!VOL) return;
    try {
      AC = AC || new (root.AudioContext || root.webkitAudioContext)();
      if (AC.state === "suspended") AC.resume();
      const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
      o.connect(g); g.connect(AC.destination);
      if (type === "sting") { o.type = "sawtooth"; o.frequency.setValueAtTime(320, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.18); g.gain.setValueAtTime(0.12 * VOL, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2); o.start(t); o.stop(t + 0.22); }
      else if (type === "buzz") { o.type = "sawtooth"; o.frequency.setValueAtTime(190, t); const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = 28; lg.gain.value = 25; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + 0.6); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.08 * VOL, t + 0.05); g.gain.exponentialRampToValueAtTime(0.001, t + 0.6); o.start(t); o.stop(t + 0.62); }
      else if (type === "win") { o.type = "triangle"; [523, 659, 784, 1046].forEach((f, i) => o.frequency.setValueAtTime(f, t + i * 0.12)); g.gain.setValueAtTime(0.12 * VOL, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.7); o.start(t); o.stop(t + 0.72); }
    } catch (e) {}
  }

  // =====================================================================
  //  ÉVÉNEMENTS DU LIVE
  // =====================================================================
  const excluded = name => CFG.exclude.indexOf(norm(name)) >= 0;
  function credit(by, n) {
    if (!by) return;
    S.total += n;
    if (!excluded(by)) S.top[by] = (S.top[by] || 0) + n;
    while (S.total >= S.goal) {
      S.goal += CFG.goalStep; goalFx = 4; sfx("win");
      banners.push({ title: "🎉 OBJECTIF ATTEINT !", sub: "Prochain objectif : " + S.goal + " piqûres", t: 4, col: "#ffd447" });
      burst(cam.x, cam.y, 80, ["#ffd447", "#ff5e7e", "#5bc0eb", "#fff"], 900);
    }
    S.lastActive = Date.now(); save();
  }
  function touch() {
    if (Date.now() - (S.lastActive || 0) > CFG.sessionGapMin * 60000) S.top = {};
    S.lastActive = Date.now(); lastViewer = performance.now() / 1000;
  }
  function onEvent(ev) {
    const name = String(ev.name || "Quelqu'un").slice(0, 24);
    if (ev.type === "gift") {
      touch();
      const coins = Number(ev.coins) || 1, count = Math.max(1, Math.min(200, Number(ev.count) || 1));
      const gname = norm(ev.gift);
      if (gname.indexOf("heart me") >= 0 || gname.indexOf("coeur moi") >= 0) return startFurie(name, CFG.furieSec);
      if (coins >= 500) return startQueen(name);
      if (coins >= 30) { for (let i = 0; i < Math.min(count, 5); i++) startSwarm(name, 7 + Math.min(10, Math.floor(coins / 50))); return; }
      queue.push({ by: name, n: count * (coins >= 5 ? 3 : 1) });
      if (count >= 5) banners.push({ title: "🌹 x" + count + " de " + name, sub: "La guêpe passe à l'attaque !", t: 2.2, col: "#ff8fb0" });
    } else if (ev.type === "follow") {
      touch(); startFurie(name, CFG.furieFollowSec);
    } else if (ev.type === "like") {
      // les likes ne déclenchent rien dans le jeu (règle TikTok)
    } else if (ev.type === "join") {
      // simple bonjour à l'arrivée, rien n'est attribué
      const k = norm(name);
      if (!k || excluded(name)) return;
      const now = performance.now() / 1000;
      if (welcomed[k] && now - welcomed[k] < 1800) return; // 1 fois / 30 min / personne
      welcomed[k] = now;
      if (helloQ.length < 4) helloQ.push("👋 Bonjour " + (name.length > 18 ? name.slice(0, 17) + "…" : name) + " !"); // file d'attente
    } else if (ev.type === "chat") {
      // action gratuite : écrire « pique » ou « bzz » = 1 piqûre, 1 fois par minute et par personne
      const w = norm(ev.text).replace(/[^a-z ]/g, " ").trim().split(/\s+/)[0] || "";
      if (!/^(pique|piques|piquer|pik|bzz+|bz+)$/.test(w)) return;
      const k = norm(name), now = performance.now() / 1000;
      if (chatCool[k] && now - chatCool[k] < CFG.chatCoolSec) return;
      chatCool[k] = now; touch();
      queue.push({ by: name, n: 1 });
    }
  }
  function startFurie(by, sec) {
    wasp.furie = Math.max(wasp.furie, sec); wasp.furieBy = by; shake = 0.4; sfx("buzz");
    banners.push({ title: "😡 FURIE !", sub: "déclenchée par " + by, t: 2.4, col: "#ff4d4d" });
  }
  function startSwarm(by, n) {
    sfx("buzz"); shake = 0.6;
    banners.push({ title: "🐝🐝🐝 ESSAIM !", sub: "envoyé par " + by, t: 2.6, col: "#ffd447" });
    const free = humans.filter(h => h.state === "walk" || h.state === "eat").sort(() => Math.random() - 0.5);
    for (let i = 0; i < n; i++) {
      const h = free[i % Math.max(1, free.length)];
      const a = rr(0, 6.28);
      minis.push({ x: wasp.x + Math.cos(a) * 200, y: wasp.y + Math.sin(a) * 200, target: h, by, t: 0, done: false, delay: i * 0.12 });
    }
  }
  function startQueen(by) {
    sfx("buzz"); sfx("win"); shake = 1.2;
    queen = { by, x: cam.x - 900, y: cam.y - 300, t: 0, hits: new Set() };
    banners.push({ title: "👑 REINE DES GUÊPES !", sub: "offerte par " + by, t: 4.5, col: "#ffd447" });
  }

  // =====================================================================
  //  PIQÛRE
  // =====================================================================
  function stingHuman(h, by, sx, sy) {
    if (!h || h.state === "ouch" || h.state === "flee") return false;
    h.state = "ouch"; h.t = 0; h.ouch = pickOne(OUCH); h.swell = 0;
    sfx("sting"); shake = Math.max(shake, 0.18);
    burst(h.x, h.y - 50, 14, ["#fff", "#ffd447", "#ff6b6b"], 380);
    if (by) {
      if (combo.by === by && combo.t > 0) combo.n++; else { combo.by = by; combo.n = 1; }
      combo.t = 2.2;
      const pts = 50 * Math.min(combo.n, 20);
      floats.push({ x: h.x, y: h.y - 110, text: "+" + pts, sub: by, t: 1.4, big: combo.n >= 3 });
      credit(by, 1);
    } else floats.push({ x: h.x, y: h.y - 110, text: "BZZZ", t: 1.1 });
    return true;
  }
  function burst(x, y, n, cols, sp) {
    for (let i = 0; i < n; i++) { const a = rr(0, 6.28), v = rr(sp * 0.3, sp); particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: rr(0.5, 1.1), col: pickOne(cols), s: rr(5, 11) }); }
  }

  // =====================================================================
  //  MISE À JOUR
  // =====================================================================
  function nearestHuman(x, y, filter) {
    let best = null, bd = 1e9;
    for (const h of humans) { if (h.state !== "walk" && h.state !== "eat") continue; if (filter && !filter(h)) continue; const d = dist(x, y, h.x, h.y); if (d < bd) { bd = d; best = h; } }
    return best;
  }
  function update(dt, now) {
    // humains
    for (let i = humans.length - 1; i >= 0; i--) {
      const h = humans[i]; h.t += dt; h.phase += dt * 9; if (h.dodge) h.dodge = Math.max(0, h.dodge - dt);
      if (h.state === "walk") {
        const d = dist(h.x, h.y, h.tx, h.ty);
        if (d < 12) { if (blankets.some(b => dist(h.x, h.y, b.x, b.y) < 160) && Math.random() < 0.6) { h.state = "eat"; h.wait = rr(4, 12); } else pickTarget(h); }
        else { h.x += (h.tx - h.x) / d * h.speed * dt; h.y += (h.ty - h.y) / d * h.speed * dt; }
      } else if (h.state === "eat") { h.wait -= dt; if (h.wait <= 0) { h.state = "walk"; pickTarget(h); } }
      else if (h.state === "ouch") {
        h.swell = Math.min(1, h.swell + dt * 2.5);
        if (h.t > 0.9) { h.state = "flee"; h.t = 0; const a = Math.atan2(h.y - wasp.y, h.x - wasp.x); h.vx = Math.cos(a); h.vy = Math.sin(a); }
      } else if (h.state === "flee") {
        h.x += h.vx * 420 * dt; h.y += h.vy * 420 * dt;
        if (h.x < -80 || h.x > W + 80 || h.y < -80 || h.y > H + 80 || h.t > 6) humans.splice(i, 1);
      }
    }
    while (humans.length < CFG.humans) humans.push(newHuman(true));

    // guêpe principale
    wasp.cool -= dt; wasp.pulse = Math.max(0, wasp.pulse - dt);
    if (wasp.furie > 0) {
      wasp.furie -= dt;
      if (!wasp.target || wasp.target.state !== "walk" && wasp.target.state !== "eat") wasp.target = nearestHuman(wasp.x, wasp.y);
      const tg = wasp.target;
      if (tg) {
        const a = Math.atan2(tg.y - 60 - wasp.y, tg.x - wasp.x) + Math.sin(now * 14) * 0.9; // zigzag
        wasp.vx += (Math.cos(a) * 1500 - wasp.vx) * Math.min(1, dt * 8); wasp.vy += (Math.sin(a) * 1500 - wasp.vy) * Math.min(1, dt * 8);
      }
      for (const h of humans) if ((h.state === "walk" || h.state === "eat") && dist(wasp.x, wasp.y, h.x, h.y - 60) < 70) stingHuman(h, wasp.furieBy);
      if (Math.random() < dt * 30) particles.push({ x: wasp.x + rr(-20, 20), y: wasp.y - 40, vx: rr(-40, 40), vy: -120, t: 0.6, col: "rgba(120,120,120,0.7)", s: rr(10, 18), smoke: true });
    } else if (wasp.state === "attack") {
      const tg = wasp.target;
      if (!tg || tg.state === "flee" || tg.state === "ouch" || humans.indexOf(tg) < 0) { wasp.state = "patrol"; }
      else {
        const dx = tg.x - wasp.x, dy = tg.y - 60 - wasp.y, d = Math.hypot(dx, dy);
        const sp = 1100 + Math.min(1400, queue.length * 40);
        wasp.vx += (dx / d * sp - wasp.vx) * Math.min(1, dt * 7); wasp.vy += (dy / d * sp - wasp.vy) * Math.min(1, dt * 7);
        if (d < 45 && wasp.tease) { // sans spectateur : elle frôle seulement, l'humain esquive
          wasp.tease = false; wasp.state = "patrol"; wasp.cool = 0.6; wasp.vx *= -0.6; wasp.vy = -600;
          tg.dodge = 0.8; floats.push({ x: tg.x, y: tg.y - 120, text: pickOne(["OUF !", "OUSTE !", "PFIOU !", "VA-T'EN !"]), t: 1.1 });
        } else if (d < 45) { stingHuman(tg, wasp.by); wasp.state = "patrol"; wasp.cool = Math.max(0.12, 0.4 - queue.length * 0.02); wasp.vx *= -0.4; wasp.vy = -500; }
      }
    } else {
      // patrouille : tourne autour d'un point qui se déplace doucement
      wasp.homeT -= dt;
      if (wasp.homeT <= 0) { const h = pickOne(humans); if (h) { wasp.home.x = h.x; wasp.home.y = h.y - 160; } wasp.homeT = rr(3, 6); }
      const a = now * 1.6, tx = wasp.home.x + Math.cos(a) * 140, ty = wasp.home.y + Math.sin(a * 1.3) * 70;
      wasp.vx += ((tx - wasp.x) * 2.2 - wasp.vx) * Math.min(1, dt * 3); wasp.vy += ((ty - wasp.y) * 2.2 - wasp.vy) * Math.min(1, dt * 3);
      if (wasp.cool <= 0 && queue.length) {
        const q = queue[0]; q.n--; if (q.n <= 0) queue.shift();
        const tg = nearestHuman(wasp.x, wasp.y);
        if (tg) { wasp.state = "attack"; wasp.target = tg; wasp.by = q.by; wasp.tease = false; }
      }
      // sans activité, elle pique toute seule de temps en temps (sans points)
      autoT -= dt;
      if (!queue.length && now - lastViewer > CFG.idleAutoSec && autoT <= 0) {
        autoT = rr(8, 14); const tg = nearestHuman(wasp.x, wasp.y);
        if (tg) { wasp.state = "attack"; wasp.target = tg; wasp.by = null; wasp.tease = true; }
      }
    }
    wasp.x = clamp(wasp.x + wasp.vx * dt, 40, W - 40); wasp.y = clamp(wasp.y + wasp.vy * dt, 40, H - 40);
    wasp.ang = Math.atan2(wasp.vy, wasp.vx);

    // essaim
    for (let i = minis.length - 1; i >= 0; i--) {
      const m = minis[i]; m.t += dt; if (m.t < m.delay) continue;
      const tg = m.target;
      if (!m.done && tg && humans.indexOf(tg) >= 0) {
        const dx = tg.x - m.x, dy = tg.y - 60 - m.y, d = Math.hypot(dx, dy);
        m.x += dx / Math.max(d, 1) * 1300 * dt + Math.sin(m.t * 20) * 4; m.y += dy / Math.max(d, 1) * 1300 * dt;
        if (d < 35) { stingHuman(tg, m.by); m.done = true; m.vx = rr(-600, 600); m.vy = -900; }
      } else { m.done = true; m.x += (m.vx || 300) * dt; m.y += (m.vy || -900) * dt; }
      if (m.t > 6 || m.y < -100) minis.splice(i, 1);
    }
    // reine
    if (queen) {
      queen.t += dt; queen.x += 520 * dt; queen.y = cam.y - 200 + Math.sin(queen.t * 3) * 120;
      for (const h of humans) if (!queen.hits.has(h) && Math.abs(h.x - queen.x) < 260 && Math.abs(h.y - cam.y) < 1000) { queen.hits.add(h); stingHuman(h, queen.by); }
      if (Math.random() < dt * 40) particles.push({ x: queen.x + rr(-90, 90), y: queen.y + rr(-40, 40), vx: rr(-60, 60), vy: rr(-60, 60), t: 0.8, col: "#ffd447", s: rr(6, 12) });
      if (queen.t > 4.2) queen = null;
    }
    // effets
    for (let i = particles.length - 1; i >= 0; i--) { const p = particles[i]; p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.smoke) p.vy += 600 * dt; if (p.t <= 0) particles.splice(i, 1); }
    for (let i = floats.length - 1; i >= 0; i--) { floats[i].t -= dt; floats[i].y -= 90 * dt; if (floats[i].t <= 0) floats.splice(i, 1); }
    if (banners.length) { banners[0].t -= dt; if (banners[0].t <= 0) banners.shift(); if (banners.length > 4) banners.splice(1, banners.length - 4); }
    if (hello) { hello.t -= dt; if (hello.t <= 0) hello = null; }
    if (!hello && helloQ.length) hello = { text: helloQ.shift(), t: 5 };
    combo.t -= dt; shake = Math.max(0, shake - dt); goalFx = Math.max(0, goalFx - dt);

    // caméra : suit la guêpe (ou la reine), recule pendant les essaims
    const fx = queen ? queen.x : wasp.x, fy = queen ? queen.y + 300 : wasp.y + 40;
    const zt = queen ? 0.95 : minis.length ? 1.15 : wasp.furie > 0 ? 1.3 : wasp.state === "attack" ? 1.5 : 1.38;
    cam.z += (zt - cam.z) * Math.min(1, dt * 2);
    cam.x += (fx - cam.x) * Math.min(1, dt * 3); cam.y += (fy - cam.y) * Math.min(1, dt * 3);
    const hw = SW / 2 / cam.z, hh = SH / 2 / cam.z;
    cam.x = clamp(cam.x, hw, W - hw); cam.y = clamp(cam.y, hh, H - hh);
  }

  // =====================================================================
  //  DESSIN
  // =====================================================================
  function drawHuman(c, h, now) {
    const s = h.scale;
    c.save(); c.translate(h.x, h.y); c.scale(s, s * (h.dodge ? 1 - Math.sin(h.dodge / 0.8 * Math.PI) * 0.3 : 1));
    const moving = h.state === "walk" || h.state === "flee";
    const jump = h.state === "ouch" ? -Math.sin(Math.min(1, h.t / 0.5) * Math.PI) * 50 : 0;
    const bob = moving ? Math.abs(Math.sin(h.phase * (h.state === "flee" ? 1.8 : 1))) * 5 : 0;
    // ombre
    c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.ellipse(0, 4, 26, 10, 0, 0, 7); c.fill();
    c.translate(0, jump - bob);
    const sit = h.state === "eat";
    // jambes
    const sw = moving ? Math.sin(h.phase * (h.state === "flee" ? 1.8 : 1)) * 8 : 0;
    c.fillStyle = h.pants;
    if (sit) { c.fillRect(-16, -18, 32, 16); }
    else { c.fillRect(-13 + sw * 0.3, -30, 11, 30 + sw); c.fillRect(2 - sw * 0.3, -30, 11, 30 - sw); }
    // corps
    c.fillStyle = h.shirt; rrect(c, -20, sit ? -58 : -68, 40, 42, 12); c.fill();
    // bras (en l'air quand il s'enfuit)
    c.strokeStyle = h.skin; c.lineWidth = 9; c.lineCap = "round"; c.beginPath();
    if (h.state === "flee" || h.state === "ouch") { c.moveTo(-18, -60); c.lineTo(-30, -92 + sw); c.moveTo(18, -60); c.lineTo(30, -92 - sw); }
    else { c.moveTo(-19, -60); c.lineTo(-24, -34 - sw); c.moveTo(19, -60); c.lineTo(24, -34 + sw); }
    c.stroke();
    // tête (gonfle après la piqûre)
    const sw2 = h.state === "ouch" || h.state === "flee" ? 1 : 0;
    const hr = 19 + h.swell * 9 * sw2, hy = (sit ? -74 : -84) - h.swell * 4 * sw2;
    c.fillStyle = h.skin; c.beginPath(); c.arc(0, hy, hr, 0, 7); c.fill();
    if (sw2) { c.fillStyle = "rgba(230,40,40," + (0.25 + h.swell * 0.35) + ")"; c.beginPath(); c.arc(0, hy, hr, 0, 7); c.fill(); c.fillStyle = "#ff5a5a"; c.beginPath(); c.arc(hr * 0.35, hy - hr * 0.25, 7 + h.swell * 6, 0, 7); c.fill(); }
    // cheveux
    c.fillStyle = h.hair; c.beginPath(); c.arc(0, hy - 2, hr + 1, Math.PI * 1.05, Math.PI * 1.95); c.fill();
    if (h.hat === "cap") { c.fillStyle = h.shirt; c.beginPath(); c.arc(0, hy - 6, hr, Math.PI, 0); c.fill(); c.fillRect(0, hy - 8, hr + 12, 6); }
    if (h.hat === "sun") { c.fillStyle = "#e8d08a"; c.beginPath(); c.ellipse(0, hy - 10, hr + 14, 7, 0, 0, 7); c.fill(); c.beginPath(); c.arc(0, hy - 12, hr * 0.7, Math.PI, 0); c.fill(); }
    // visage
    if (sw2) { // yeux en croix + bouche qui crie
      c.strokeStyle = "#222"; c.lineWidth = 3;
      for (const ex of [-7, 7]) { c.beginPath(); c.moveTo(ex - 4, hy - 4); c.lineTo(ex + 4, hy + 2); c.moveTo(ex + 4, hy - 4); c.lineTo(ex - 4, hy + 2); c.stroke(); }
      c.fillStyle = "#5a1010"; c.beginPath(); c.ellipse(0, hy + 9, 6, 8, 0, 0, 7); c.fill();
    } else {
      if (h.glasses) { c.fillStyle = "#111"; c.fillRect(-13, hy - 6, 11, 7); c.fillRect(2, hy - 6, 11, 7); c.fillRect(-2, hy - 4, 4, 2); }
      else { c.fillStyle = "#222"; c.beginPath(); c.arc(-7, hy - 2, 2.6, 0, 7); c.arc(7, hy - 2, 2.6, 0, 7); c.fill(); }
      c.strokeStyle = "#7a3b2a"; c.lineWidth = 2.5; c.beginPath(); c.arc(0, hy + 5, 5, 0.2, Math.PI - 0.2); c.stroke();
    }
    c.restore();
    // bulle « AÏE ! »
    if (h.state === "ouch" || (h.state === "flee" && h.t < 1.2)) {
      const y = h.y - 150 * s + jump;
      c.font = "900 38px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
      const w = c.measureText(h.ouch).width + 30;
      c.fillStyle = "#fff"; rrect(c, h.x - w / 2, y - 28, w, 56, 18); c.fill();
      c.beginPath(); c.moveTo(h.x - 10, y + 26); c.lineTo(h.x, y + 44); c.lineTo(h.x + 10, y + 26); c.fill();
      c.fillStyle = "#e01b3c"; c.fillText(h.ouch, h.x, y + 2);
    }
  }
  function drawWasp(c, x, y, size, ang, now, furious, label) {
    c.save(); c.translate(x, y);
    // ombre au sol
    c.fillStyle = "rgba(0,0,0,0.18)"; c.beginPath(); c.ellipse(0, 120 * size / 60, size * 0.9, size * 0.3, 0, 0, 7); c.fill();
    const face = Math.cos(ang) >= 0 ? 1 : -1;
    c.scale(face * size / 60, size / 60);
    c.rotate(Math.sin(now * 6) * 0.06);
    // ailes
    const flap = Math.sin(now * 60) * 0.5 + 0.5;
    c.fillStyle = "rgba(220,240,255,0.65)"; c.strokeStyle = "rgba(120,150,180,0.8)"; c.lineWidth = 3;
    for (const k of [0, 1]) { c.save(); c.translate(-6 + k * 12, -30); c.rotate(-0.6 - flap * 0.7 + k * 0.5); c.beginPath(); c.ellipse(0, -34, 20, 40, 0, 0, 7); c.fill(); c.stroke(); c.restore(); }
    // abdomen rayé
    c.save(); c.beginPath(); c.ellipse(-36, 6, 44, 30, -0.25, 0, 7); c.clip();
    c.fillStyle = furious ? "#ff7a1a" : "#ffd21f"; c.fillRect(-90, -40, 110, 90);
    c.fillStyle = "#1a1a1a"; for (let i = 0; i < 3; i++) c.fillRect(-64 + i * 22, -40, 11, 90);
    c.restore();
    c.strokeStyle = "#1a1a1a"; c.lineWidth = 4; c.beginPath(); c.ellipse(-36, 6, 44, 30, -0.25, 0, 7); c.stroke();
    // dard
    c.fillStyle = "#1a1a1a"; c.beginPath(); c.moveTo(-78, 16); c.lineTo(-104, 24); c.lineTo(-78, 26); c.fill();
    // thorax + tête
    c.fillStyle = furious ? "#ff7a1a" : "#ffd21f"; c.beginPath(); c.ellipse(8, -6, 22, 20, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(36, -12, 22, 0, 7); c.fill();
    // yeux énervés
    c.fillStyle = "#fff"; c.beginPath(); c.ellipse(42, -16, 9, 11, 0, 0, 7); c.fill();
    c.fillStyle = furious ? "#ff2020" : "#111"; c.beginPath(); c.arc(45, -14, 5, 0, 7); c.fill();
    c.strokeStyle = furious ? "#ff2020" : "#fff"; c.lineWidth = 5; c.beginPath(); c.moveTo(30, -34); c.lineTo(54, -26); c.stroke();
    // antennes
    c.strokeStyle = "#1a1a1a"; c.lineWidth = 3; c.beginPath(); c.moveTo(40, -32); c.quadraticCurveTo(48, -56, 62, -58); c.moveTo(32, -32); c.quadraticCurveTo(34, -60, 46, -66); c.stroke();
    // pattes
    c.lineWidth = 4; c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(i * 10, 10); c.lineTo(i * 10 - 6, 28 + Math.sin(now * 10 + i) * 3); } c.stroke();
    c.restore();
    if (label) {
      c.font = "900 " + Math.round(size * 0.55) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
      c.lineWidth = 8; c.strokeStyle = "#000"; c.strokeText(label, x, y - size * 1.9); c.fillStyle = "#ffd447"; c.fillText(label, x, y - size * 1.9);
    }
  }
  function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function outline(text, x, y, size, col, align, stroke) {
    const c = ctx; c.font = "900 " + size + "px " + FONT; c.textAlign = align || "center"; c.textBaseline = "middle";
    c.lineJoin = "round"; c.lineWidth = stroke || Math.max(6, size * 0.16); c.strokeStyle = "rgba(0,0,0,0.9)"; c.strokeText(text, x, y);
    c.fillStyle = col; c.fillText(text, x, y);
  }
  function drawArrow(A, up) {
    const c = ctx, x = A.x, h = A.len, d = up ? 1 : -1, Y = k => A.tipY + d * k;
    const wob = Math.sin(performance.now() / 220) * 8 * d;
    c.save(); c.translate(0, wob);
    c.beginPath();
    c.moveTo(x, Y(0)); c.lineTo(x + 62, Y(84)); c.lineTo(x + 24, Y(72)); c.lineTo(x + 18, Y(h));
    c.lineTo(x - 18, Y(h)); c.lineTo(x - 24, Y(72)); c.lineTo(x - 62, Y(84)); c.closePath();
    c.lineJoin = "round"; c.lineWidth = 14; c.strokeStyle = "rgba(0,0,0,0.85)"; c.stroke();
    c.fillStyle = "#ff2f55"; c.fill();
    outline(A.text, x, Y(h + 46), 64, "#fff");
    c.restore();
  }

  function draw(now) {
    const c = ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    const sx = shake > 0 ? rr(-1, 1) * shake * 30 : 0, sy = shake > 0 ? rr(-1, 1) * shake * 30 : 0;
    // ---- monde ----
    c.save();
    c.translate(SW / 2 + sx, SH / 2 + sy); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
    const vx = cam.x - SW / 2 / cam.z, vy = cam.y - SH / 2 / cam.z, vw = SW / cam.z, vh = SH / cam.z;
    c.drawImage(bg, Math.max(0, vx - 10), Math.max(0, vy - 10), vw + 20, vh + 20, Math.max(0, vx - 10), Math.max(0, vy - 10), vw + 20, vh + 20);
    // humains, triés par profondeur
    const vis = humans.filter(h => h.x > vx - 100 && h.x < vx + vw + 100 && h.y > vy - 50 && h.y < vy + vh + 200).sort((a, b) => a.y - b.y);
    for (const h of vis) drawHuman(c, h, now);
    // feuillages par-dessus
    for (const t of treesTop) {
      if (t.x < vx - 200 || t.x > vx + vw + 200 || t.y < vy - 200 || t.y > vy + vh + 200) continue;
      // feuillage transparent si la guêpe ou un humain est dessous
      const under = dist(t.x, t.y, wasp.x, wasp.y) < t.r * 1.6 || humans.some(h => dist(t.x, t.y, h.x, h.y - 60) < t.r * 1.3);
      c.globalAlpha = under ? 0.45 : 1;
      c.fillStyle = t.tone < 0.5 ? "#2f8a35" : "#3a9c3c";
      c.beginPath(); c.arc(t.x, t.y, t.r, 0, 7); c.arc(t.x - t.r * 0.6, t.y + t.r * 0.25, t.r * 0.7, 0, 7); c.arc(t.x + t.r * 0.6, t.y + t.r * 0.2, t.r * 0.72, 0, 7); c.fill();
      c.fillStyle = "rgba(255,255,255,0.14)"; c.beginPath(); c.arc(t.x - t.r * 0.3, t.y - t.r * 0.35, t.r * 0.45, 0, 7); c.fill();
      c.globalAlpha = 1;
    }
    // particules
    for (const p of particles) { c.globalAlpha = Math.min(1, p.t * 2); c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.s, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    // essaim, guêpe, reine
    for (const m of minis) if (m.t >= m.delay) drawWasp(c, m.x, m.y, 26, m.done ? -1.5 : Math.atan2(m.target.y - m.y, m.target.x - m.x), now + m.delay * 3, false);
    const wsz = 60 * (1 + wasp.pulse * 0.4) * (wasp.furie > 0 ? 1.25 : 1);
    drawWasp(c, wasp.x, wasp.y, wsz, wasp.ang, now, wasp.furie > 0);
    if (queen) drawWasp(c, queen.x, queen.y, 190, 0, now, false, "👑 " + queen.by);
    // textes de points
    for (const f of floats) {
      c.globalAlpha = Math.min(1, f.t * 2);
      c.font = "900 " + (f.big ? 64 : 48) + "px " + FONT; c.textAlign = "center"; c.textBaseline = "middle";
      c.lineWidth = 9; c.strokeStyle = "#000"; c.strokeText(f.text, f.x, f.y); c.fillStyle = f.big ? "#ffd447" : "#fff"; c.fillText(f.text, f.x, f.y);
      if (f.sub) { c.font = "800 30px " + FONT; c.lineWidth = 6; c.strokeText(f.sub, f.x, f.y + 44); c.fillStyle = "#ffe9a8"; c.fillText(f.sub, f.x, f.y + 44); }
    }
    c.globalAlpha = 1;
    c.restore();

    // ---- interface (très peu d'éléments) ----
    // objectif
    const pulse = goalFx > 0 ? 1 + Math.sin(now * 12) * 0.08 : 1;
    outline("🎯 OBJECTIF PIQÛRES", 110, 470, 42, "#fff", "left");
    outline(S.total + " / " + S.goal, 110, 540, Math.round(72 * pulse), "#ffd447", "left");
    // TOP 3
    const top = Object.entries(S.top).sort((a, b) => b[1] - a[1]).slice(0, 3);
    outline("TOP PIQUEURS", 975, 470, 42, "#fff", "right");
    const medals = ["🥇", "🥈", "🥉"];
    if (!top.length) outline("— à toi de jouer ! —", 975, 535, 32, "#ffe9a8", "right");
    top.forEach(([n, v], i) => { const nm = n.length > 13 ? n.slice(0, 12) + "…" : n; outline(medals[i] + " " + nm + "  " + v, 975, 535 + i * 56, 38, i === 0 ? "#ffd447" : "#fff", "right"); });
    // action gratuite
    outline("✍ Écris « pique » dans le chat", SW / 2, 790, 38, "#ffe9a8");
    // combo
    if (combo.t > 0 && combo.n >= 3) outline("COMBO x" + combo.n + " !", SW / 2, 880, Math.round(84 + Math.min(40, combo.n * 2)), "#ff8f3c");
    // grand message
    if (banners.length) {
      const b = banners[0], a = Math.min(1, b.t * 3);
      c.globalAlpha = a;
      outline(b.title, SW / 2, 960, 96, b.col);
      outline(b.sub, SW / 2, 1060, 50, "#fff");
      c.globalAlpha = 1;
    }
    // bonjour aux arrivants
    if (hello) {
      c.globalAlpha = Math.min(1, hello.t * 2);
      c.font = "900 54px " + FONT; const hw = c.measureText(hello.text).width + 60;
      c.fillStyle = "rgba(0,0,0,0.55)"; rrect(c, SW / 2 - hw / 2, 660, hw, 80, 40); c.fill();
      outline(hello.text, SW / 2, 700, 54, "#ffffff"); c.globalAlpha = 1;
    }
    // flèches
    drawArrow(CFG.followArrow, true); drawArrow(CFG.giftArrow, false);
    // version + voyant du serveur
    c.font = "700 22px " + FONT; c.textAlign = "right"; c.textBaseline = "bottom"; c.fillStyle = "rgba(255,255,255,0.6)"; c.fillText(VERSION, SW - 14, SH - 10);
    if (params.get("ws")) { c.fillStyle = NET.net.connected ? "#3ddc84" : "#ff4d4d"; c.beginPath(); c.arc(SW - 100, SH - 22, 8, 0, 7); c.fill(); }
  }

  // =====================================================================
  //  DÉMARRAGE
  // =====================================================================
  buildDecor();
  for (let i = 0; i < CFG.humans; i++) humans.push(newHuman(false));
  let last = performance.now();
  setInterval(() => { // la logique tourne même si l'image n'est pas redessinée
    const t = performance.now(), dt = Math.min(0.1, (t - last) / 1000); last = t;
    try { for (const ev of NET.drain()) onEvent(ev); update(dt, t / 1000); } catch (e) { console.error(e); }
  }, 1000 / 30);
  let lastDraw = 0;
  (function frame(ts) {
    if (ts - lastDraw >= 33) { lastDraw = ts; try { draw(ts / 1000); } catch (e) { console.error(e); } }
    requestAnimationFrame(frame);
  })(0);
  setInterval(save, 15000);

  NET.keys();
  if (params.get("demo")) NET.startDemo(parseFloat(params.get("demo")) || 1);
  if (params.get("ws")) NET.connect(params.get("ws"));
  // musique : la même que le village (musique.mp3 à la racine du site)
  (function music() {
    if (params.get("son") === "0") return;
    const a = new Audio("../musique.mp3?v=" + (params.get("v") || "1"));
    a.loop = true; a.volume = Math.min(1, Math.max(0, Number(params.get("volume") || 35) / 100));
    let ok = false;
    const tryPlay = () => { if (ok) return; const p = a.play(); if (p && p.then) p.then(() => { ok = true; }).catch(() => {}); };
    a.addEventListener("error", () => { ok = true; });
    tryPlay(); setInterval(tryPlay, 5000);
    root.addEventListener("pointerdown", tryPlay);
  })();
  root.Guepe = { onEvent, S, humans, wasp, cam };
})(this);
