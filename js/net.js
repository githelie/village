// =====================================================================
//  ÉVÉNEMENTS DU LIVE — reçus du serveur civ-serveur (le même que le village)
//  messages : {type:"follow"|"gift"|"like"|"chat"|"join", uid, name, ...}
//  Ce jeu n'envoie JAMAIS de sauvegarde au serveur : la sauvegarde du village reste intacte.
// =====================================================================
(function (root) {
  const queue = [];
  const net = { connected: false };
  function push(ev) { if (ev && ev.type) queue.push(ev); }

  function connect(url) {
    let ws;
    try { ws = new WebSocket(url); } catch (e) { setTimeout(() => connect(url), 10000); return; }
    ws.onopen = () => { net.connected = true; };
    ws.onmessage = m => {
      let msg; try { msg = JSON.parse(m.data); } catch (e) { return; }
      if (msg.type === "load" || msg.type === "giftImages") return; // réservés au village
      push(msg);
    };
    ws.onclose = () => { net.connected = false; setTimeout(() => connect(url), 10000); };
    ws.onerror = () => { try { ws.close(); } catch (e) {} };
  }

  // ---------- mode démo : faux spectateurs (?demo=1) ----------
  const PSEUDOS = ["luna_31", "maxou", "pixelfan", "titi.game", "zoe_atypik", "kevdu33", "mimi_rose", "jojo92", "sam.live", "nina_b"];
  function startDemo(k) {
    setInterval(() => {
      const r = Math.random(), i = Math.floor(Math.random() * PSEUDOS.length);
      const base = { uid: "demo" + i, name: PSEUDOS[i] };
      if (r < 0.4) push({ type: "like", ...base, count: 10 + Math.floor(Math.random() * 30) });
      else if (r < 0.75) push({ type: "gift", ...base, gift: "Rose", coins: 1, count: 1 + Math.floor(Math.random() * 8) });
      else if (r < 0.82) push({ type: "gift", ...base, gift: "Heart Me", coins: 1, count: 1 });
      else if (r < 0.9) push({ type: "gift", ...base, gift: "Finger Heart", coins: 5, count: 1 });
      else if (r < 0.97) push({ type: "gift", ...base, gift: "Doughnut", coins: 30, count: 1 });
      else push({ type: "gift", ...base, gift: "Gros cadeau", coins: 500, count: 1 });
    }, 2600 / (k || 1));
  }

  // ---------- touches pour tester sans live ----------
  let n = 0;
  function keys() {
    root.addEventListener("keydown", e => {
      n++;
      const base = { uid: "test" + (n % 5), name: "Testeur" + (n % 5) };
      const k = e.key.toLowerCase();
      if (k === "r") push({ type: "gift", ...base, gift: "Rose", coins: 1, count: 1 });
      if (k === "c") push({ type: "gift", ...base, gift: "Rose", coins: 1, count: 10 });
      if (k === "h") push({ type: "gift", ...base, gift: "Heart Me", coins: 1, count: 1 });
      if (k === "f") push({ type: "follow", ...base });
      if (k === "t") push({ type: "gift", ...base, gift: "Finger Heart", coins: 5, count: 1 });
      if (k === "d") push({ type: "gift", ...base, gift: "Doughnut", coins: 30, count: 1 });
      if (k === "q") push({ type: "gift", ...base, gift: "Gros cadeau", coins: 500, count: 1 });
      if (k === "l") push({ type: "like", ...base, count: 30 });
    });
  }

  root.GuepeNet = { connect, startDemo, keys, net, drain: () => queue.splice(0, queue.length) };
})(this);
