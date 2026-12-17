// =====================================================================
//  ÉVÉNEMENTS — tout ce qui arrive du live (ou du mode démo / clavier)
//  passe par window.GameEvents. Le futur serveur TikTok enverra les mêmes
//  messages JSON par websocket : {type:"follow"|"gift"|"like"|"chat", uid, name, ...}
// =====================================================================
(function (root) {
  const queue = [];
  const GameEvents = {
    push(ev) { if (ev && ev.type) queue.push(ev); },
    follow(uid, name) { this.push({ type: "follow", uid, name }); },
    gift(uid, name, gift, count, coins) { this.push({ type: "gift", uid, name, gift, count, coins }); },
    like(uid, name, count) { this.push({ type: "like", uid, name, count }); },
    chat(uid, name, text) { this.push({ type: "chat", uid, name, text }); },
    drain() { return queue.splice(0, queue.length); }
  };
  root.GameEvents = GameEvents;

  // ---------- connexion au futur serveur (?ws=ws://localhost:8787) ----------
  const net = { ws: null, connected: false, onLoad: null };
  function connect(url) {
    let ws;
    try { ws = new WebSocket(url); } catch (e) { setTimeout(() => connect(url), 10000); return; }
    net.ws = ws;
    ws.onopen = () => { net.connected = true; };
    ws.onmessage = m => {
      let msg; try { msg = JSON.parse(m.data); } catch (e) { return; }
      if (msg.type === "load") { if (net.onLoad) net.onLoad(msg.data); return; }
      if (msg.type === "giftImages") { if (root.CivRender) root.CivRender.setGiftImages(msg.images); return; }
      GameEvents.push(msg);
    };
    ws.onclose = () => { net.connected = false; setTimeout(() => connect(url), 10000); }; // reconnexion après 10 s
    ws.onerror = () => { try { ws.close(); } catch (e) {} };
  }
  function send(obj) { if (net.ws && net.connected) { try { net.ws.send(JSON.stringify(obj)); } catch (e) {} } }

  // ---------- mode démo : faux spectateurs ----------
  const PSEUDOS = ["luna_31", "maxou", "pixelfan", "titi.game", "zoe_atypik", "kevdu33", "mimi_rose", "jojo92", "sam.live", "nina_b", "lefouduvillage", "cocobean"];
  function startDemo(intensity) {
    const k = intensity || 1;
    setInterval(() => {
      const r = Math.random();
      const i = Math.floor(Math.random() * PSEUDOS.length);
      const uid = "demo" + i, name = PSEUDOS[i];
      if (r < 0.45) GameEvents.like(uid, name, 5 + Math.floor(Math.random() * 30));
      else if (r < 0.62) GameEvents.chat(uid, name, ["coucou !", "trop mignon", "!maison", "!pluie", "!fete", "allez le village", "on veut un château"][Math.floor(Math.random() * 7)]);
      else if (r < 0.72) GameEvents.follow(uid, name);
      else if (r < 0.82) GameEvents.gift(uid, name, "Rose", 1 + Math.floor(Math.random() * 5), 1);
      else if (r < 0.86) GameEvents.gift(uid, name, "Finger Heart", 1, 5);
      else if (r < 0.9) GameEvents.gift(uid, name, "Friendship Necklace", 1, 10);
      else if (r < 0.97) GameEvents.gift(uid, name, "Doughnut", 1, 30);
      else if (r < 0.985) GameEvents.gift(uid, name, "Hand Hearts", 1, 100);
      else GameEvents.gift(uid, name, "GG", 1, 1);
    }, 2500 / k);
  }

  // ---------- raccourcis clavier pour tester ----------
  let n = 0;
  function keys() {
    root.addEventListener("keydown", e => {
      n++;
      const uid = "test" + (n % 7), name = "Testeur" + (n % 7);
      switch (e.key.toLowerCase()) {
        case "f": GameEvents.follow("new" + n, "Abonné" + n); break;
        case "l": GameEvents.like(uid, name, 100); break;
        case "g": GameEvents.gift(uid, name, "Rose", 1, 1); break;
        case "t": GameEvents.gift(uid, name, "Finger Heart", 1, 5); break;
        case "y": GameEvents.gift(uid, name, "Fireworks", 1, 5); break;
        case "n": GameEvents.gift(uid, name, "Friendship Necklace", 1, 10); break;
        case "o": GameEvents.gift(uid, name, "Bravo", 1, 15); break;
        case "m": GameEvents.gift(uid, name, "Doughnut", 1, 30); break;
        case "b": GameEvents.gift(uid, name, "Hand Hearts", 1, 100); break;
        case "c": GameEvents.chat(uid, name, "Bonjour le village !"); break;
        case "h": GameEvents.chat(uid, name, "!maison"); break;
      }
    });
  }

  root.CivEventSources = { connect, startDemo, keys, send, net };
})(this);
