// =====================================================================
//  DESSINS DÉTAILLÉS (pixel art 2x plus fin)
//  Le monde reste en unités "monde" (1 case = 6 unités). Ici on dessine
//  avec des demi-unités : 1 case = 12 petits pixels → 2 fois plus de détails.
// =====================================================================
(function (root) {
  const TILE = 6;
  // F : un petit pixel (ou un rectangle de petits pixels) à la position (X,Y) du monde + décalage fin (x,y)
  const F = (c, X, Y, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(X + x / 2, Y + y / 2, (w || 1) / 2, (h || 1) / 2); };
  function hh(x, y, s) { let h = Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(s | 0, 83492791); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

  const C = {
    grass: ["#5fa83f", "#66b044", "#5aa03c", "#62ac41"], grassDark: "#4b8d33", grassDeep: "#41802c", grassLight: "#82c45a",
    flower: ["#fff3a8", "#ffffff", "#ff9fc3", "#a9d8ff"],
    water: "#3d86dd", waterLight: "#7fb6f2", waterDark: "#2c66b8", foam: "#d6ecff",
    rock: "#9a9a9e", rockLight: "#c3c3c8", rockDark: "#6a6a70", rockDeep: "#55555b", gold: "#ffd447", goldDark: "#c99a12",
    trunk: "#7a4e2a", trunkDark: "#5a381c",
    leaf: "#3f9a3a", leafDark: "#2c7430", leafDeep: "#225a26", leafLight: "#6cc25a",
    soil: "#8f6b40", soilDark: "#6f5130", wheat: "#ecc95c", wheatDark: "#c9a23a", sprout: "#8fd056",
    skin: ["#f3c89a", "#e2ad78", "#c98a55", "#8d5a34", "#ffdcb5", "#a96c3c"],
    hair: ["#3b2a1a", "#6b4423", "#1f1f24", "#c48a3a", "#8a2f1f", "#d9c08a"],
    pants: "#3a3f5c", shoe: "#2a2a30", window: "#ffd966", windowGlow: "rgba(255,210,100,0.35)"
  };
  // style des maisons selon l'ère : mur, mur ombre, toit, toit ombre, porte, cadre
  const HOUSE = [
    null, // âge de pierre : hutte (dessin spécial)
    ["#b08458", "#8f6640", "#b5652e", "#8a4720", "#4a3520", "#d9b98a"], // bronze : torchis
    ["#a08a6c", "#7f6a50", "#7a4a2a", "#5a3218", "#3d2a1a", "#c8b494"], // fer : bois
    ["#bdb5a6", "#958d80", "#b0402f", "#86301f", "#3d2a1a", "#e4ddd0"], // moyen âge : pierre + tuiles
    ["#ece0c2", "#c9bc9c", "#3f63ad", "#2c4884", "#5a3a20", "#ffffff"], // renaissance
    ["#b0533e", "#8a3e2d", "#4d4d57", "#36363e", "#2a2a2a", "#d8a08f"], // industrielle : brique
    ["#e3eaee", "#c2ccd2", "#5d6d7e", "#445263", "#34495e", "#ffffff"]  // moderne
  ];

  // ---------------- terrain ----------------
  function grassTile(c, X, Y, x, y, s, v) {
    F(c, X, Y, 0, 0, 12, 12, C.grass[v]);
    for (let k = 0; k < 5; k++) {
      const gx = Math.floor(hh(x, y, s + k) * 11), gy = Math.floor(hh(y, x, s + k * 7) * 10);
      F(c, X, Y, gx, gy, 1, 2, k % 2 ? C.grassDark : C.grassDeep);
    }
    if (hh(x, y, s + 50) > 0.55) F(c, X, Y, Math.floor(hh(x, y, 9) * 10), Math.floor(hh(y, x, 9) * 10), 2, 1, C.grassLight);
    if (hh(x, y, s + 77) > 0.9) { const fx = 2 + Math.floor(hh(x, y, 3) * 8), fy = 2 + Math.floor(hh(y, x, 3) * 8); F(c, X, Y, fx, fy, 1, 1, C.flower[Math.floor(hh(x, y, 5) * 4)]); F(c, X, Y, fx, fy + 1, 1, 1, C.grassDeep); }
  }
  function waterTile(c, st, X, Y, x, y, COLS) {
    const i = y * COLS + x, T = root.CivSim.T;
    F(c, X, Y, 0, 0, 12, 12, C.water);
    for (let k = 0; k < 2; k++) F(c, X, Y, Math.floor(hh(x, y, k) * 8), 2 + Math.floor(hh(y, x, k) * 8), 3, 1, C.waterLight);
    const land = j => j < 0 || j >= st.tiles.length || st.tiles[j] !== T.WATER;
    if (x > 0 && land(i - 1)) { F(c, X, Y, 0, 0, 1, 12, C.foam); F(c, X, Y, 1, 0, 1, 12, C.waterLight); }
    if (x < COLS - 1 && land(i + 1)) { F(c, X, Y, 11, 0, 1, 12, C.foam); F(c, X, Y, 10, 0, 1, 12, C.waterLight); }
    if (land(i - COLS)) F(c, X, Y, 0, 0, 12, 1, C.waterDark);
  }
  function rock(c, X, Y, gold) {
    F(c, X, Y, 4, 3, 4, 1, C.rock); F(c, X, Y, 3, 4, 6, 1, C.rock); F(c, X, Y, 2, 5, 8, 4, C.rock); F(c, X, Y, 3, 9, 7, 1, C.rockDark);
    F(c, X, Y, 4, 4, 2, 1, C.rockLight); F(c, X, Y, 3, 5, 2, 2, C.rockLight); F(c, X, Y, 8, 6, 2, 3, C.rockDark); F(c, X, Y, 4, 10, 6, 1, "rgba(0,0,0,0.25)");
    if (gold) { F(c, X, Y, 5, 6, 1, 1, C.gold); F(c, X, Y, 7, 5, 1, 1, C.gold); F(c, X, Y, 6, 8, 1, 1, C.goldDark); }
  }
  function stump(c, X, Y) { F(c, X, Y, 4, 6, 4, 3, C.trunk); F(c, X, Y, 4, 5, 4, 1, "#b88a5a"); F(c, X, Y, 5, 5, 2, 1, "#d6aa76"); F(c, X, Y, 4, 9, 5, 1, "rgba(0,0,0,0.25)"); }
  function tree(c, X, Y, x, y) {
    const r = hh(x, y, 1), ox = Math.floor(hh(x, y, 2) * 3) - 1, oy = Math.floor(hh(y, x, 4) * 2);
    F(c, X, Y, 3 + ox, 11, 7, 1, "rgba(0,0,0,0.22)"); // ombre
    if (r < 0.28) { // sapin
      F(c, X, Y, 5 + ox, 9, 2, 3, C.trunkDark);
      const rows = [[5, 2, -1], [4, 4, 1], [3, 6, 3], [4, 4, 4], [2, 8, 5], [3, 6, 6], [1, 10, 7], [2, 8, 8]];
      for (const q of rows) { F(c, X, Y, q[0] + ox, q[2] + oy, q[1], 2, "#2f7d3c"); F(c, X, Y, q[0] + q[1] - 2 + ox, q[2] + oy, 2, 2, "#225e2d"); }
      F(c, X, Y, 5 + ox, -1 + oy, 1, 3, "#5fae5a");
      return;
    }
    const leaf = r < 0.6 ? C.leaf : "#4aa341", dark = r < 0.6 ? C.leafDark : "#338a35";
    F(c, X, Y, 5 + ox, 8, 2, 4, C.trunk); F(c, X, Y, 6 + ox, 8, 1, 4, C.trunkDark);
    const rows = [[4, 4, -2], [2, 8, -1], [1, 10, 0], [1, 10, 1], [1, 10, 2], [1, 10, 3], [1, 10, 4], [2, 8, 5], [3, 6, 6], [4, 4, 7]];
    for (const q of rows) F(c, X, Y, q[0] + ox, q[2] + oy, q[1], 1, leaf);
    F(c, X, Y, 7 + ox, 1 + oy, 3, 5, dark); F(c, X, Y, 6 + ox, 5 + oy, 4, 2, dark); F(c, X, Y, 4 + ox, 6 + oy, 5, 1, C.leafDeep);
    F(c, X, Y, 3 + ox, 0 + oy, 2, 2, C.leafLight); F(c, X, Y, 2 + ox, 2 + oy, 2, 1, C.leafLight); F(c, X, Y, 5 + ox, -1 + oy, 2, 1, C.leafLight);
    if (r > 0.88) { F(c, X, Y, 6 + ox, 2 + oy, 1, 1, "#e85a4a"); F(c, X, Y, 3 + ox, 4 + oy, 1, 1, "#e85a4a"); } // quelques pommiers
  }
  function drawTerrain(c, st, COLS, ROWS) {
    const T = root.CivSim.T, s = st.seed | 0;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const i = y * COLS + x, X = x * TILE, Y = y * TILE, t = st.tiles[i];
      if (t === T.WATER) waterTile(c, st, X, Y, x, y, COLS); else grassTile(c, X, Y, x, y, s, st.tvar[i]);
    }
    // rochers, souches et arbres (dans le cache : ils ne bougent pas, et le vieux PC souffle)
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const i = y * COLS + x, X = x * TILE, Y = y * TILE, t = st.tiles[i];
      if (t === T.ROCK) rock(c, X, Y, st.gold[i]);
      else if (t === T.STUMP && !st.occ[i]) stump(c, X, Y);
      else if (t === T.TREE) tree(c, X, Y, x, y);
    }
  }

  // ---------------- chantier ----------------
  function site(c, X, Y, size, p) {
    const n = size * 12;
    F(c, X, Y, 0, n - 2, n, 2, C.soilDark); F(c, X, Y, 1, 2, n - 2, n - 4, "rgba(143,107,64,0.55)");
    const hgt = Math.max(1, Math.round((n - 5) * p));
    F(c, X, Y, 2, n - 2 - hgt, n - 4, hgt, "#c49a5c");
    for (let k = 2; k < n - 2; k += 4) F(c, X, Y, k, n - 2 - hgt, 2, 1, "#a87a40");
    F(c, X, Y, 1, 1, 1, n - 2, "#7a5230"); F(c, X, Y, n - 2, 1, 1, n - 2, "#7a5230"); // poteaux
    F(c, X, Y, 1, 1, n - 2, 1, "#9a6a38"); F(c, X, Y, 1, Math.floor(n / 2), n - 2, 1, "#9a6a38"); // planches
  }

  // ---------------- bâtiments ----------------
  function house(c, X, Y, era, night) {
    if (era === 0) { // hutte de paille
      F(c, X, Y, 1, 11, 11, 1, "rgba(0,0,0,0.25)");
      const rows = [[5, 2, 1], [4, 4, 2], [4, 4, 3], [3, 6, 4], [3, 6, 5], [2, 8, 6], [2, 8, 7], [1, 10, 8], [1, 10, 9], [1, 10, 10]];
      for (const r of rows) F(c, X, Y, r[0], r[2], r[1], 1, "#d2ad5c");
      for (let k = 2; k < 11; k += 2) F(c, X, Y, 1 + (k % 4), k, 1, 1, "#a8853c");
      F(c, X, Y, 7, 4, 2, 6, "#b8923f"); F(c, X, Y, 6, 0, 1, 2, "#7a5230");
      F(c, X, Y, 5, 7, 3, 4, "#3a2a16"); F(c, X, Y, 5, 7, 3, 1, "#5a4020");
      if (night) F(c, X, Y, 5, 8, 3, 3, "#ff9d3b");
      return;
    }
    const s = HOUSE[Math.min(era, HOUSE.length - 1)];
    F(c, X, Y, 1, 11, 11, 1, "rgba(0,0,0,0.25)");
    F(c, X, Y, 1, 6, 10, 5, s[0]); F(c, X, Y, 8, 6, 3, 5, s[1]);           // murs
    const roof = [[5, 2, 0], [4, 4, 1], [3, 6, 2], [2, 8, 3], [1, 10, 4], [0, 12, 5]];
    for (const r of roof) { F(c, X, Y, r[0], r[2], r[1], 1, s[2]); F(c, X, Y, r[0] + r[1] - 2, r[2], 2, 1, s[3]); }
    F(c, X, Y, 0, 5, 12, 1, s[3]);
    if (era >= 3) { F(c, X, Y, 8, 0, 2, 3, "#6e6e74"); F(c, X, Y, 8, 0, 2, 1, "#4a4a50"); } // cheminée
    F(c, X, Y, 5, 8, 2, 3, s[4]); F(c, X, Y, 5, 8, 2, 1, s[5]);              // porte
    F(c, X, Y, 2, 7, 2, 2, night ? C.window : "#5b6f80"); F(c, X, Y, 2, 7, 2, 1, s[5]); // fenêtre
    if (night) { F(c, X, Y, 1, 6, 4, 4, C.windowGlow); }
  }
  function drawBuilding(c, st, b, t, night) {
    const X = b.x * TILE, Y = b.y * TILE;
    if (!b.done) { site(c, X, Y, b.size, b.need ? Math.min(1, b.work / b.need) : 0); return; }
    const era = st.era;
    switch (b.type) {
      case "center": {
        if (era < 3) { // feu de camp
          F(c, X, Y, 2, 9, 8, 2, "rgba(0,0,0,0.25)");
          for (const p of [[2, 8], [4, 9], [6, 9], [8, 8], [3, 7], [8, 7]]) F(c, X, Y, p[0], p[1], 2, 1, C.rockDark);
          F(c, X, Y, 3, 8, 6, 1, "#6b4423");
          const f = Math.floor(t * 8) % 3;
          F(c, X, Y, 4, 5, 4, 3, "#ff6a1a"); F(c, X, Y, 5, 3 + (f === 1 ? 1 : 0), 2, 3, "#ffb53b"); F(c, X, Y, 5 + (f === 2 ? 1 : 0), 2, 1, 2, "#fff0a0");
          F(c, X, Y, 6, 1 - f, 1, 1, "rgba(200,200,200,0.5)");
        } else { // puits
          F(c, X, Y, 2, 6, 8, 5, C.rockLight); F(c, X, Y, 3, 7, 6, 2, C.water); F(c, X, Y, 2, 10, 8, 1, C.rockDark);
          F(c, X, Y, 2, 1, 1, 5, C.trunk); F(c, X, Y, 9, 1, 1, 5, C.trunk); F(c, X, Y, 1, 0, 10, 2, "#8a3e2d"); F(c, X, Y, 5, 2, 1, 4, "#c8c8c8");
        }
        break;
      }
      case "house": house(c, X, Y, era, night); break;
      case "farm": {
        F(c, X, Y, 0, 0, 12, 12, C.soil);
        const ripe = (Math.floor(st.time / 300) + b.id) % 3;
        for (let r = 0; r < 4; r++) {
          F(c, X, Y, 0, r * 3 + 2, 12, 1, C.soilDark);
          for (let k = 1; k < 12; k += 2) { F(c, X, Y, k, r * 3, 1, 2, ripe === 0 ? C.sprout : C.wheat); if (ripe) F(c, X, Y, k, r * 3, 1, 1, C.wheatDark); }
        }
        F(c, X, Y, 0, 0, 12, 1, "#a0773f"); F(c, X, Y, 0, 11, 12, 1, "#a0773f");
        break;
      }
      case "forge": {
        F(c, X, Y, 0, 11, 12, 1, "rgba(0,0,0,0.25)");
        F(c, X, Y, 0, 4, 12, 7, "#55555c"); F(c, X, Y, 0, 3, 12, 1, "#3a3a40"); F(c, X, Y, 1, 1, 10, 2, "#6e3a22");
        F(c, X, Y, 8, -3, 2, 5, "#3a3a40");
        const g = Math.floor(t * 5) % 2;
        F(c, X, Y, 2, 6, 4, 4, "#2a1a10"); F(c, X, Y, 3, 7, 2, 3, g ? "#ff7b1a" : "#ffb03b");
        F(c, X, Y, 7, 8, 4, 1, "#9a9aa0"); F(c, X, Y, 8, 9, 2, 2, "#6a6a70"); // enclume
        break;
      }
      case "wall": {
        F(c, X, Y, 0, 3, 12, 8, "#9a9a9e"); F(c, X, Y, 0, 11, 12, 1, "rgba(0,0,0,0.25)");
        for (let k = 0; k < 12; k += 4) F(c, X, Y, k, 1, 2, 2, "#9a9a9e");
        for (let r = 0; r < 4; r++) for (let k = (r % 2) * 2; k < 12; k += 4) F(c, X, Y, k, 4 + r * 2, 3, 1, "#7c7c82");
        F(c, X, Y, 0, 3, 12, 1, "#c0c0c5");
        break;
      }
      case "castle": {
        F(c, X, Y, 1, 22, 23, 2, "rgba(0,0,0,0.25)");
        F(c, X, Y, 3, 8, 18, 15, "#a4a4a8"); F(c, X, Y, 15, 8, 6, 15, "#8a8a8e");
        for (const tx of [0, 18]) { F(c, X, Y, tx, 3, 6, 20, "#909094"); for (let k = 0; k < 6; k += 2) F(c, X, Y, tx + k, 1, 1, 2, "#909094"); F(c, X, Y, tx + 2, 8, 2, 3, "#3a3a40"); }
        for (let k = 3; k < 21; k += 3) F(c, X, Y, k, 6, 2, 2, "#a4a4a8");
        F(c, X, Y, 9, 15, 6, 8, "#3d2a1a"); F(c, X, Y, 9, 14, 6, 1, "#6e6e74");
        F(c, X, Y, 11, -2, 1, 8, "#555"); F(c, X, Y, 12, -2, 4, 3, Math.floor(t * 2) % 2 ? "#c0392b" : "#e74c3c");
        if (night) { F(c, X, Y, 2, 9, 2, 2, C.window); F(c, X, Y, 20, 9, 2, 2, C.window); }
        break;
      }
      case "cathedral": {
        F(c, X, Y, 1, 22, 23, 2, "rgba(0,0,0,0.25)");
        F(c, X, Y, 2, 10, 20, 13, "#e8dcc0"); F(c, X, Y, 16, 10, 6, 13, "#cbbf9f");
        F(c, X, Y, 8, 2, 8, 9, "#e8dcc0"); F(c, X, Y, 10, -5, 4, 7, "#3f63ad"); F(c, X, Y, 11, -7, 2, 2, C.gold);
        F(c, X, Y, 10, 13, 4, 4, night ? "#ffcf6b" : "#c0392b"); F(c, X, Y, 11, 14, 2, 2, "#ffd966");
        F(c, X, Y, 10, 18, 4, 5, "#5a3a20");
        for (const wx of [4, 19]) F(c, X, Y, wx, 13, 2, 5, night ? C.window : "#5b6f80");
        break;
      }
      case "factory": {
        F(c, X, Y, 1, 22, 23, 2, "rgba(0,0,0,0.25)");
        F(c, X, Y, 0, 10, 24, 13, "#b0533e");
        for (let k = 0; k < 3; k++) { F(c, X, Y, k * 8, 6, 4, 4, "#b0533e"); F(c, X, Y, k * 8 + 4, 8, 4, 2, "#8a3e2d"); }
        F(c, X, Y, 18, -4, 4, 14, "#6e3326");
        for (let k = 0; k < 4; k++) F(c, X, Y, 3 + k * 5, 14, 3, 3, night ? C.window : "#5b6f80");
        F(c, X, Y, 18, -6 - Math.floor(t * 3) % 3, 3, 2, "rgba(200,200,200,0.6)");
        break;
      }
      case "statue": { // 24x24
        F(c, X, Y, 1, 22, 23, 2, "rgba(0,0,0,0.25)");
        F(c, X, Y, 2, 18, 20, 5, C.rockDark); F(c, X, Y, 4, 16, 16, 3, C.rockLight); F(c, X, Y, 4, 16, 16, 1, "#e0e0e4");
        F(c, X, Y, 10, 2, 4, 4, "#ffe680");                    // tête
        F(c, X, Y, 9, 6, 6, 6, C.gold); F(c, X, Y, 13, 6, 2, 6, C.goldDark); // corps
        F(c, X, Y, 7, 6, 2, 5, C.gold); F(c, X, Y, 15, 1, 2, 6, C.gold);     // bras levé
        F(c, X, Y, 9, 12, 2, 4, C.goldDark); F(c, X, Y, 13, 12, 2, 4, C.goldDark);
        F(c, X, Y, 10, 7, 1, 3, "#fff6b0");
        if (Math.floor(t * 2 + b.id) % 6 === 0) F(c, X, Y, 16, 0, 1, 1, "#ffffff");
        break;
      }
      case "monument": { // 36x36
        F(c, X, Y, 0, 33, 36, 3, "rgba(0,0,0,0.25)");
        F(c, X, Y, 0, 29, 36, 5, C.rockDark); F(c, X, Y, 2, 25, 32, 4, "#a8a8ac"); F(c, X, Y, 6, 21, 24, 4, C.rockLight); F(c, X, Y, 6, 21, 24, 1, "#e6e6ea");
        F(c, X, Y, 16, 2, 4, 4, "#ffe680");
        F(c, X, Y, 14, 6, 8, 9, C.gold); F(c, X, Y, 19, 6, 3, 9, C.goldDark);
        F(c, X, Y, 22, -2, 2, 9, C.gold); F(c, X, Y, 21, -3, 4, 2, "#ffe680");
        F(c, X, Y, 22, -6, 2, 3, Math.floor(t * 6) % 2 ? "#ff8c1a" : "#ffd13b");
        F(c, X, Y, 11, 7, 3, 6, C.gold);
        F(c, X, Y, 14, 15, 3, 6, C.goldDark); F(c, X, Y, 19, 15, 3, 6, C.goldDark);
        F(c, X, Y, 16, 8, 2, 4, "#fff6b0");
        if (Math.floor(t * 2 + b.id) % 5 === 0) F(c, X, Y, 26, 4, 1, 1, "#ffffff");
        break;
      }
      case "wonder": { // temple de fin d'ère, 36x36
        const pal = [["#b8aa8e", "#8a7a5e"], ["#d2ad78", "#9a6a38"], ["#a8a8ac", "#77777c"], ["#c4bcac", "#b0402f"], ["#ece0c2", "#3f63ad"], ["#b0533e", "#4d4d57"], ["#e3eaee", "#5d6d7e"]][Math.min(b.eraBuilt || 0, 6)];
        F(c, X, Y, 0, 33, 36, 3, "rgba(0,0,0,0.25)");
        F(c, X, Y, 0, 30, 36, 3, C.rockDark); F(c, X, Y, 2, 28, 32, 2, pal[0]);
        for (let k = 0; k < 5; k++) { F(c, X, Y, 4 + k * 6, 13, 3, 15, pal[0]); F(c, X, Y, 6 + k * 6, 13, 1, 15, "rgba(0,0,0,0.15)"); }
        F(c, X, Y, 2, 10, 32, 3, pal[0]); F(c, X, Y, 6, 6, 24, 4, pal[1]); F(c, X, Y, 12, 2, 12, 4, pal[1]); F(c, X, Y, 16, 0, 4, 2, pal[1]);
        F(c, X, Y, 16, 20, 4, 8, "#3d2a1a");
        if (Math.floor(t * 2 + b.id) % 7 === 0) F(c, X, Y, 18, 1, 1, 1, C.gold);
        break;
      }
    }
  }

  // ---------------- habitants ----------------
  function drawVillager(c, st, v, t, shirtCol) {
    const X = Math.round(v.x * 2) / 2, Y = Math.round(v.y * 2) / 2; // pieds
    if (v.state === "sleep") { // allongé, les yeux fermés
      const skin = C.skin[v.look % C.skin.length], hair = v.uid ? "#ffd447" : C.hair[(v.look + v.id) % C.hair.length];
      const br = Math.floor(t * 1.2 + v.id) % 2; // respiration
      F(c, X, Y, -7, -1, 14, 1, "rgba(0,0,0,0.25)");
      F(c, X, Y, 3, -3, 4, 2, C.pants); F(c, X, Y, 6, -3, 1, 2, C.shoe);
      F(c, X, Y, -3, -4 - br, 6, 3 + br, shirtCol);
      F(c, X, Y, -7, -5, 4, 4, skin); F(c, X, Y, -8, -5, 2, 4, hair); F(c, X, Y, -5, -3, 1, 1, "#7a4a30");
      if (v.uid) { F(c, X, Y, -9, -5, 1, 4, C.gold); }
      return;
    }
    const moving = v.state === "toWork" || v.state === "toHome" || v.state === "wander" || v.state === "stroll";
    const step = moving ? Math.floor(t * 8 + v.id) % 2 : 0;
    const hop = st.partyT > 0 ? (Math.floor(t * 6 + v.id) % 2) : 0;
    const skin = C.skin[v.look % C.skin.length], hair = v.uid ? "#ffd447" : C.hair[(v.look + v.id) % C.hair.length];
    const o = -hop * 2; // saut pendant la fête
    F(c, X, Y, -3, -1, 6, 1, "rgba(0,0,0,0.25)");                         // ombre
    F(c, X, Y, -2, -2 + o, 2, 2 - step, C.pants); F(c, X, Y, 0, -2 + o, 2, 1 + step, C.pants); // jambes
    F(c, X, Y, -2, -1 + o - (1 - step), 2, 1, C.shoe); F(c, X, Y, 0, -1 + o - step, 2, 1, C.shoe);
    F(c, X, Y, -3, -6 + o, 6, 4, shirtCol);                                // corps
    F(c, X, Y, -3, -3 + o, 6, 1, "rgba(0,0,0,0.2)");
    F(c, X, Y, -4, -6 + o + step, 1, 3, skin); F(c, X, Y, 3, -6 + o + (1 - step), 1, 3, skin); // bras
    F(c, X, Y, -2, -10 + o, 4, 4, skin);                                  // tête
    F(c, X, Y, -2, -11 + o, 4, 2, hair); F(c, X, Y, -3, -10 + o, 1, 2, hair); // cheveux
    F(c, X, Y, -1, -8 + o, 1, 1, "#2a1a10"); F(c, X, Y, 1, -8 + o, 1, 1, "#2a1a10"); // yeux
    if (v.uid) { F(c, X, Y, -2, -13 + o, 4, 1, C.gold); F(c, X, Y, -2, -14 + o, 1, 1, C.gold); F(c, X, Y, 0, -14 + o, 1, 1, C.gold); F(c, X, Y, 1, -14 + o, 1, 1, C.gold); } // couronne
    if (v.carry) {
      const col = v.carry.type === "wood" ? C.trunk : v.carry.type === "food" ? "#e85a4a" : v.carry.type === "gold" ? C.gold : C.rockLight;
      F(c, X, Y, 3, -7 + o, 3, 3, col); F(c, X, Y, 3, -7 + o, 3, 1, "rgba(255,255,255,0.35)");
    }
    if (v.state === "working" && v.job !== "farm" && v.job !== "gather") {
      const sw = Math.floor(t * 5 + v.id) % 2;
      F(c, X, Y, 4, sw ? -9 : -5, 1, 4, "#7a5230"); F(c, X, Y, 4, sw ? -10 : -6, 3, 1, "#c8c8cc"); // outil
    }
  }

  // ---------------- animaux ----------------
  function drawCritter(c, cr, t) {
    const X = Math.round(cr.x * 2) / 2, Y = Math.round(cr.y * 2) / 2, f = cr.vx < 0 ? -1 : 1, leg = Math.floor(t * 10) % 2;
    const P = (x, y, w, h, col) => F(c, X, Y, f > 0 ? x : -x - w, y, w, h, col);
    P(-5, -1, 10, 1, "rgba(0,0,0,0.25)");
    if (cr.kind === "boar") {
      P(-5, -6, 9, 5, "#5a3a22"); P(-5, -6, 9, 1, "#3d2614"); P(3, -6, 4, 4, "#4a2e1a"); P(6, -4, 1, 1, "#f2e6c9"); P(5, -6, 1, 1, "#000");
      P(-4 + leg, -2, 1, 2, "#2a1a0e"); P(-1 - leg, -2, 1, 2, "#2a1a0e"); P(1 + leg, -2, 1, 2, "#2a1a0e"); P(3 - leg, -2, 1, 2, "#2a1a0e");
    } else if (cr.kind === "wolf") {
      P(-5, -6, 9, 3, "#7a7f88"); P(3, -8, 4, 4, "#8d939c"); P(6, -6, 2, 1, "#8d939c"); P(4, -9, 1, 1, "#5d6168"); P(5, -7, 1, 1, "#ffd447");
      P(-7, -7, 2, 1, "#7a7f88"); P(-4 + leg, -3, 1, 3, "#4d5158"); P(-1 - leg, -3, 1, 3, "#4d5158"); P(1 + leg, -3, 1, 3, "#4d5158"); P(3 - leg, -3, 1, 3, "#4d5158");
    } else {
      P(-4, -7, 8, 3, "#b07a45"); P(3, -11, 2, 5, "#b07a45"); P(3, -12, 3, 2, "#c28a52"); P(5, -11, 1, 1, "#000"); P(2, -14, 1, 2, "#7a5230"); P(4, -14, 1, 2, "#7a5230");
      P(-3, -6, 1, 1, "#f2e6c9"); P(-3 + leg, -4, 1, 4, "#6e4a2a"); P(-1 - leg, -4, 1, 4, "#6e4a2a"); P(1 + leg, -4, 1, 4, "#6e4a2a"); P(3 - leg, -4, 1, 4, "#6e4a2a");
    }
  }

  root.CivSprites = { drawTerrain, drawBuilding, drawVillager, drawCritter, F };
})(this);
