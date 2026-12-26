// =====================================================================
//  LA GUÊPE FURIEUSE — jeu de live TikTok
//  Rose (et cadeaux à 1 pièce) = piqûre · Rejoindre le Fan Club / s'abonner = FURIE
//  5–29 pièces = triple piqûre · 30–499 = essaim · 500+ = reine des guêpes
// =====================================================================
(function (root) {
  const VERSION = "g1.6";
  const params = new URLSearchParams(location.search);
  const NET = root.GuepeNet;
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const SW = 1080, SH = 1920;          // taille de l'écran du jeu
  const W = 2200, H = 3000;            // taille du parc
  const AVATAR = "data:image/webp;base64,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";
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
    // avatar de la Guêpe Furieuse dans le parc (à la place du bac à sable)
    const av = new Image();
    av.onload = () => { c.save(); c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.ellipse(450, 2135, 150, 34, 0, 0, 7); c.fill(); c.drawImage(av, 450 - av.width / 2, 2130 - av.height); c.restore(); };
    av.src = AVATAR;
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
  const SAVE_KEY = "guepe-v3";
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
    outline("1 piqûre gratuite par minute", SW / 2, 834, 28, "#ffffff");
    // combo
    if (combo.t > 0 && combo.n >= 3) outline("COMBO x" + combo.n + " !", SW / 2, 900, Math.round(84 + Math.min(40, combo.n * 2)), "#ff8f3c");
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
