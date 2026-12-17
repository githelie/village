// =====================================================================
//  BOUCLE PRINCIPALE — démarre tout, sauvegarde, et ne s'arrête jamais.
// =====================================================================
(function (root) {
  const cfg = root.CIV_CONFIG, Sim = root.CivSim, R = root.CivRender, EV = root.CivEventSources;
  const params = new URLSearchParams(location.search);
  const speed = Math.max(0.1, parseFloat(params.get("speed")) || 1);
  // en mode démo, on utilise une sauvegarde à part : les faux spectateurs ne polluent jamais la vraie partie
  const DEMO = !!params.get("demo");
  const KEY = DEMO ? "civ-demo-v3" : "civ-save-v3", BACKUP = DEMO ? "civ-demo-v3-backup" : "civ-save-v3-backup";

  // ---------- chargement ----------
  // ?reset=XXX démarre un NOUVEAU monde, une seule fois par valeur. Chaque monde a un identifiant :
  // toute sauvegarde d'un autre monde (ancienne page encore ouverte, vieux fichier du serveur…) est ignorée.
  const resetToken = params.get("reset");
  let worldId = "";
  try { worldId = localStorage.getItem("civ-world-" + KEY) || ""; } catch (e) {}
  const hadWorld = worldId !== ""; // faux sur une nouvelle adresse (nouvel hébergeur) ou un nouveau navigateur
  const doReset = !!resetToken && worldId !== resetToken;
  if (doReset) { worldId = resetToken; try { localStorage.setItem("civ-world-" + KEY, worldId); } catch (e) {} }
  const sameWorld = s => (s.worldId || "") === worldId;
  function load() {
    if (doReset) {
      try { localStorage.removeItem(KEY); localStorage.removeItem(BACKUP); } catch (e) {}
    } else {
      for (const k of [KEY, BACKUP]) {
        try {
          const raw = localStorage.getItem(k);
          if (raw) { const st = Sim.deserialize(raw); if (st && st.version === 2 && st.villagers && sameWorld(st)) return st; }
        } catch (e) { console.warn("Sauvegarde illisible :", k, e); }
      }
    }
    const fresh = Sim.createWorld(cfg);
    fresh.worldId = worldId;
    // vrai « reset » demandé : le monde neuf gagne. Sinon (nouvelle adresse, nouveau navigateur) :
    // savedAt = 0, donc la sauvegarde gardée par le serveur (même monde) sera reprise au lieu d'être écrasée.
    fresh.savedAt = doReset && hadWorld ? Date.now() : 0;
    return fresh;
  }
  let st = load();
  // monde neuf « en attente » : on ne sauvegarde rien tant que le serveur n'a pas envoyé sa copie
  let waitServer = !DEMO && st.savedAt === 0;

  function save(key) {
    if (waitServer) return;
    st.savedAt = Date.now();
    const data = Sim.serialize(st);
    try { localStorage.setItem(key || KEY, data); } catch (e) { console.warn("Sauvegarde impossible", e); }
    if (!DEMO && !key) EV.send({ type: "save", data }); // copie sur le disque du PC via le serveur
  }
  // le serveur envoie sa sauvegarde : on garde la plus récente des deux
  EV.net.onLoad = data => {
    waitServer = false;
    try {
      const other = Sim.deserialize(data);
      if (!DEMO && other && other.version === 2 && other.villagers && sameWorld(other) && (other.savedAt || 0) > (st.savedAt || 0)) { st = other; console.log("Sauvegarde du serveur chargée"); }
      else save(); // la nôtre est plus récente : on la renvoie au serveur
    } catch (e) { console.warn("Sauvegarde serveur illisible", e); }
  };
  root.addEventListener("beforeunload", () => save());

  // ---------- simulation : tourne même si l'image n'est pas redessinée ----------
  let last = performance.now(), saveT = 0, backupT = 0, waitT = 0;
  setInterval(() => {
    const now = performance.now();
    let dt = Math.min(5, (now - last) / 1000) * speed; last = now;
    try {
      for (const ev of root.GameEvents.drain()) {
        // événements de TEST-DEMO.bat : on montre que la liaison marche, sans toucher à la vraie partie
        if (ev.demo && !DEMO) {
          st.feed.unshift({ text: "✔ Test serveur reçu (" + (ev.name || "?") + ")", t: st.time });
          if (st.feed.length > 6) st.feed.length = 6;
          continue;
        }
        try { Sim.applyEvent(st, cfg, ev); } catch (e) { console.error("Événement ignoré", ev, e); }
      }
      while (dt > 0) { const d = Math.min(0.25, dt); Sim.step(st, cfg, d); dt -= d; }
    } catch (e) { console.error("Erreur de simulation (on continue)", e); }
    if (waitServer && EV.net.connected) { waitT = (waitT || 0) + 0.1; if (waitT > 8) waitServer = false; } // serveur sans sauvegarde
    saveT += 0.1; backupT += 0.1;
    if (saveT >= cfg.saveEverySec) { saveT = 0; save(); }
    if (backupT >= cfg.backupEverySec) { backupT = 0; save(BACKUP); }
  }, 100);

  // ---------- dessin : 30 images/s maximum ----------
  const canvas = document.getElementById("game");
  R.init(canvas);
  let lastDraw = 0;
  function frame(ts) {
    if (ts - lastDraw >= 33) {
      lastDraw = ts;
      try { R.draw(st, cfg, ts / 1000); } catch (e) { console.error("Erreur de dessin (on continue)", e); }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---------- sources d'événements ----------
  EV.keys();
  if (params.get("demo")) EV.startDemo(parseFloat(params.get("demo")) || 1);
  if (params.get("ws")) EV.connect(params.get("ws"));
  // petit voyant en bas à droite quand on attend un serveur : vert = relié, rouge = pas relié
  root.CivNetStatus = () => params.get("ws") ? (EV.net.connected ? "ok" : "off") : null;

  // accès pour les tests

  // ---------- musique d'ambiance : musique.mp3 à côté d'index.html (rien ne se passe si le fichier manque) ----------
  (function music() {
    if (params.get("son") === "0") return;
    const a = new Audio("musique.mp3?v=" + (params.get("v") || "1"));
    a.loop = true; a.volume = Math.min(1, Math.max(0, Number(params.get("volume") || 35) / 100));
    let ok = false;
    const tryPlay = () => { if (ok) return; const p = a.play(); if (p && p.then) p.then(() => { ok = true; }).catch(() => {}); };
    a.addEventListener("error", () => { ok = true; }); // pas de fichier : on abandonne sans bruit
    tryPlay(); setInterval(tryPlay, 5000);
    root.addEventListener("pointerdown", tryPlay); root.addEventListener("keydown", tryPlay);
  })();
  root.CivGame = { get state() { return st; }, save, reset() { st = Sim.createWorld(cfg); save(); } };
})(this);
