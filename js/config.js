// =====================================================================
//  RÉGLAGES DU JEU — tout ce qui se change sans toucher au reste du code
// =====================================================================
(function (root) {
  const CONFIG = {
    // Nom affiché en haut de l'écran
    villageName: "Ma Civilisation",
    version: "2.32", // affiché en petit en bas à droite : permet de vérifier que la bonne version est en ligne

    // Position de l'interface (en pixels sur 1920 de haut)
    // hudOffsetY : décale le bandeau du haut vers le bas pour éviter la zone cachée par TikTok
    hudOffsetY: 372,
    // Beaucoup de téléphones coupent environ 60 pixels à gauche et à droite : panneaux réduits pour rester entiers
    hudScale: 0.89,
    // feedBottomY : bas du fil d'événements (au-dessus des commentaires TikTok)
    feedBottomY: 1260,

    // Place libre (à gauche, sous la jauge de likes) pour le widget « Objectif de LIVE » de LIVE Studio.
    // Hauteur en pixels (0 = pas de place réservée). Ajoute ?cadre=1 à l'adresse pour voir où il va.
    goalSlotHeight: 0, // l'objectif TikTok s'affiche dans la barre du haut de TikTok, pas dans le jeu

    // Graine de la carte : même graine = même monde à chaque redémarrage
    seed: 20261215,

    // Durée d'un cycle jour/nuit complet, en secondes réelles
    dayLengthSec: 1200,

    // ---------------- RÉVEIL DU VILLAGE ----------------
    // Le village dort (il ne récolte et ne construit rien) tant que personne ne participe.
    // Toutes les durées sont en secondes. « Il dort trop » = augmenter ; « il ne dort jamais » = diminuer.
    wake: {
      like: 30,          // un like réveille le village au moins ce temps-là…
      likeEach: 1,       // …et chaque like ajoute ce temps-là…
      likeMax: 300,      // …sans dépasser ce total
      comment: 60,       // un commentaire active UN habitant
      build: 90,         // « maison » dans le chat : tout le village se met au travail
      followSelf: 300,   // le perso du nouvel abonné travaille tout ce temps…
      followVillage: 60, // …et le village l'accueille
      gift: 300,         // petit cadeau (n'importe lequel) ; plus pour un gros
      max: 1800          // jamais plus d'énergie que ça en réserve
    },
    // Récolte d'un cadeau : 10 ressources par pièce jusqu'à 100 pièces (1 pièce = 10, 30 = 300, 100 = 1000).
    // Au-delà ça monte plus doucement (500 pièces = environ 1900), pour qu'un seul cadeau ne finisse pas toute la partie.
    giftUnits: 10,
    giftFullCoins: 100,
    giftBigPower: 0.4,
    // true = le Donut et le Cœur mains font aussi apparaître une statue / un monument. false = tous les cadeaux remplissent seulement le stock.
    giftStatues: false,
    // Répartition des récoltes, sur 20 paquets : 9 bois (45 %), 6 pierres (30 %), 4 nourriture (20 %), 1 or (5 %).
    // Ce n'est PAS un tirage au sort : les paquets tombent dans un ordre fixe, pour ne pas ressembler à un jeu de hasard payant.
    harvest: { wood: 9, stone: 6, food: 4, gold: 1 },
    // Ce que rapporte UN cadeau selon SA VALEUR (pas son nom). Un combo x5 = 5 fois la récompense.
    // ws = quantité de bois OU de pierre (jamais les deux) : bois 3 fois sur 4, pierre 1 fois sur 4,
    //      dans un ordre fixe (bois, bois, bois, pierre…), jamais de tirage au sort.
    // À partir de 499 pièces : bois ET pierre ET or (wood / stone / gold).
    giftByCoins: [
      { min: 1,     max: 4,     food: 5 },
      { min: 5,     max: 9,     ws: 10 },
      { min: 10,    max: 29,    ws: 20 },
      { min: 30,    max: 87,    ws: 40 },
      { min: 88,    max: 148,   ws: 80 },
      { min: 149,   max: 198,   ws: 120 },
      { min: 199,   max: 248,   ws: 150 },
      { min: 249,   max: 348,   ws: 200 },
      { min: 349,   max: 498,   ws: 260 },
      { min: 499,   max: 699,   wood: 180, stone: 60, gold: 2 },
      { min: 700,   max: 999,   wood: 240, stone: 80, gold: 3 },
      { min: 1000,  max: 1199,  wood: 300, stone: 100, gold: 4 },
      { min: 1200,  max: 1799,  wood: 360, stone: 120, gold: 5 },
      { min: 1800,  max: 2498,  wood: 450, stone: 150, gold: 7 },
      { min: 2499,  max: 3199,  wood: 540, stone: 180, gold: 9 },
      { min: 3200,  max: 4887,  wood: 660, stone: 220, gold: 12 },
      { min: 4888,  max: 6598,  wood: 780, stone: 260, gold: 15 },
      { min: 6599,  max: 10998, wood: 960, stone: 320, gold: 18 },
      { min: 10999, max: 16999, wood: 1200, stone: 400, gold: 22 },
      { min: 17000, max: 25899, wood: 1500, stone: 500, gold: 28 },
      { min: 25900, max: 33999, wood: 1800, stone: 600, gold: 35 },
      { min: 34000, max: 1e9,   wood: 2100, stone: 700, gold: 45 }
    ],
    wsPattern: ["wood", "wood", "wood", "stone"], // ordre du bois OU pierre
    // Un cadeau d'au moins cette valeur (en pièces) = une statue à son nom, tout de suite.
    bigGiftStatue: 500,
    // Podium de la session (comme le classement des contributeurs TikTok). Une session se termine
    // après gapMin minutes sans aucune activité (fin du live). Alors :
    //   n°1 = une statue à son nom (s'il a donné au moins statueMin pièces pendant la session)
    //   n°1, 2 et 3 = médaille or / argent / bronze jusqu'à la session suivante (minimum : medalMin, dans cet ordre)
    // exclude : comptes qui ne comptent jamais (les tiens).
    // Super fans : à partir de ce niveau de Fan Club TikTok, l'arrivée dans le live est fêtée dans le village
    // (son habitant apparaît ou fait la fête). Une fois toutes les 30 min maximum par personne.
    superFanLevel: 10,
    podium: { gapMin: 30, statueMin: 100, medalMin: [100, 50, 30], crownMin: 30, exclude: ["chaos atypique", "laguepefurieuse", "la guepe furieuse"] },
    // Cadeaux de moins de 499 pièces : 1 cadeau sur 20 donne aussi +1 or (5 %). Ordre fixe (un compteur), pas de tirage au sort.
    smallGoldEvery: 20,
    // « maison » dans le chat : pauses pour que personne n'enchaîne les chantiers
    buildCooldownUserSec: 120,
    buildCooldownGlobalSec: 20,

    // Quand les jauges de l'objectif sont pleines, le premier qui écrit le mot a le chantier à son nom.
    // Si personne ne l'écrit, le village lance le chantier tout seul après ce temps (secondes éveillé)
    autoBuild: true,
    autoBuildDelaySec: 300,

    // Mesuré sur une vraie capture de téléphone : les boutons du haut finissent à 190, ceux du bas commencent à 1796.
    // Flèche vers le bouton « Suivre » de TikTok (pixels, écran 1080 x 1920). show: false pour l'enlever.
    followArrow: { show: true, x: 432, tipY: 200, len: 108, size: 60, text: "CRÉE TON PERSO" },
    // Flèche du bas, vers la zone des cadeaux (entre la rose et le bouton cadeau). show: false pour l'enlever si TikTok râle.
    giftArrow: { show: true, x: 775, tipY: 1782, len: 108, size: 60, text: "RÉCOLTE" },

    // Plafond des naissances (performance du PC). Les abonnés arrivent quand même.
    maxVillagers: 450,

    // Habitants au tout début de la partie
    startVillagers: 4,

    // Ères. Pour passer à l'ère SUIVANTE :
    //  1) assez d'habitants + les bâtiments demandés (maisons…) → ça LANCE le Grand projet de l'ère
    //  2) le Grand projet est rempli (bois, pierre, nourriture, or) ET la durée minimum est passée → nouvelle ère
    // minHours = durée minimum (heures de jeu) dans l'ère, même si les spectateurs remplissent tout : ça empêche d'aller trop vite
    // birthIntervalH = heures réelles entre deux naissances (sans spectateurs)
    eras: [
      { name: "Âge de pierre",    minHours: 2,   birthIntervalH: 4,   next: { pop: 10,  buildings: { house: 10 },            project: { wood: 600,   stone: 600,   food: 300 } } },
      { name: "Âge du bronze",    minHours: 4,   birthIntervalH: 4.8, next: { pop: 25,  buildings: { forge: 1, farm: 4 },  project: { wood: 1500,  stone: 1500,  food: 800,  gold: 20 } } },
      { name: "Âge du fer",       minHours: 8,   birthIntervalH: 6.7, next: { pop: 50,  buildings: { wall: 8 },            project: { wood: 3000,  stone: 3000,  food: 1500, gold: 50 } } },
      { name: "Moyen Âge",        minHours: 16,  birthIntervalH: 6.7, next: { pop: 100, buildings: { castle: 1 },          project: { wood: 6000,  stone: 6000,  food: 3000, gold: 100 } } },
      { name: "Renaissance",      minHours: 28,  birthIntervalH: 7.2, next: { pop: 200, buildings: { cathedral: 1 },       project: { wood: 12000, stone: 12000, food: 6000, gold: 200 } } },
      { name: "Ère industrielle", minHours: 56,  birthIntervalH: 7.2, next: { pop: 400, buildings: { factory: 1 },         project: { wood: 24000, stone: 24000, food: 12000, gold: 350 } } },
      { name: "Ère moderne",      minHours: 0,   birthIntervalH: 8,   next: null }
    ],

    // Places par maison selon l'ère (index = ère)
    houseCapacity: [3, 4, 5, 6, 8, 10, 12],

    // Bâtiments : coût et travail nécessaire (secondes de bâtisseur)
    buildings: {
      house:     { cost: { wood: 120, stone: 40, food: 20 },                         work: 40,  size: 1 },
      farm:      { cost: { wood: 10 },                          work: 25,  size: 1 },
      forge:     { max: 2, cost: { wood: 20, stone: 25, gold: 3 },     work: 120, size: 1, minEra: 1 },
      wall:      { cost: { stone: 15 },                        work: 40,  size: 1, minEra: 2 },
      castle:    { max: 1, cost: { wood: 80, stone: 200, gold: 30 },   work: 600, size: 2, minEra: 3 },
      cathedral: { max: 1, cost: { wood: 150, stone: 400, gold: 80 },  work: 900, size: 2, minEra: 4 },
      factory:   { max: 1, cost: { wood: 300, stone: 600, gold: 150 }, work: 1200, size: 2, minEra: 5 },
      statue:    { cost: {},                                   work: 0,   size: 2 },
      monument:  { cost: {},                                   work: 0,   size: 3 },
      wonder:    { cost: {},                                   work: 0,   size: 3 }
    },

    // Stock maximum de chaque ressource = storageBase x (ère+1) + storagePerVillager x habitants
    storageBase: 300,
    storagePerVillager: 20,

    // Ce qu'un habitant rapporte à chaque aller-retour (environ 15-25 s). Volontairement lent :
    // les cadeaux des spectateurs doivent compter (1 rose = 10 nourriture = ~10 allers-retours de cueilleur)
    yields: { wood: 0.3, stone: 0.3, gold: 0.3, gather: 1, farm: 2 },
    // Durée de travail (secondes) avant de rapporter, selon le métier (court : ils ne travaillent que réveillés)
    workTimes: { wood: 20, stone: 22, gold: 24, gather: 30, farm: 24 },
    // Réserve gardée pour les maisons ; tout le surplus part dans le Grand projet
    projectReserve: 40,

    // Consommation : nourriture mangée par habitant et par minute
    foodPerVillagerPerMin: 0.5, // chaque habitant mange 1 🍖 toutes les 2 minutes (même quand le village dort)
    // Nourriture consommée à chaque naissance
    birthFoodCost: 5,

    // ---------------- INTERACTIONS DU LIVE ----------------

    // Jauge de likes : nombre de likes pour lancer un festival
    likeGoal: 100,
    // Tous les X likes : les habitants sont « motivés » (tout va 2x plus vite) pendant Y secondes
    likeBoostEvery: 10,
    likeBoostSec: 20,
    // Événements surprises (sanglier, loup, trésor, orage, biche) toutes les minSec à maxSec secondes
    events: { minSec: 300, maxSec: 480, boarFood: 3, treasure: 3 },
    festivalSec: 60,          // durée du festival
    festivalBirthBonus: 0.25, // +25 % d'une naissance à chaque festival

    // Zoom de la caméra sur une nouvelle statue / un nouvel abonné (secondes, 0 = désactivé)
    zoomStatueSec: 9,
    zoomFollowSec: 5,
    zoomFactor: 3.2,
    // Caméra normale : zoom sur le village (1 = toute la carte). Elle recule quand le village grandit, sans descendre sous cameraZoomMin.
    cameraZoom: 1.8,
    cameraZoomMin: 1.25,
    // Réalisateur automatique : la caméra change de plan toute seule (habitant, chantier, animal, vue large…).
    // shotSec = durée d'un plan quand le village travaille, sleepSec = quand il dort. on: false = caméra fixe.
    director: { on: true, shotSec: 6, sleepSec: 12, zoomPerson: 2.9, zoomSite: 2.7, glide: 2.6 },
    // Hauteur à l'écran (sur 1920) où se place le centre du village
    villageScreenY: 1150,   // hauteur du centre du village à l'écran (1920 = bas) : au-dessus du chat TikTok

    // Un abonné absent depuis X secondes déclenche "est de retour !"
    returnAfterSec: 600,

    // ---------------- CADEAUX DU JEU ----------------
    // Aucun cadeau n'est cité ni demandé à l'écran. TOUS font la même chose : ils réveillent le village et apportent ce qui manque.
    // "medium" et "big" ne donnent une statue / un monument que si giftStatues vaut true.
    // Les autres lignes ne servent plus qu'à reconnaître les noms.
    giftRules: {
      food:   { short: "+10 🍖", name: "Rose", label: "Rose / Cœur du jour", names: ["rose", "heart me", "cœur du jour", "coeur du jour", "envoie-moi un cœur", "envoie-moi un coeur"], text: "+10 nourriture",
                food: 10 },
      wood:   { short: "+10 🪵", name: "Cœur doigts", label: "Cœur avec doigts",  names: ["finger heart", "cœur avec les doigts", "coeur avec les doigts"], text: "+10 bois",
                wood: 10 },
      stone:  { short: "+10 🪨", name: "Feux d'artifice", label: "Feux d'artifice",   names: ["wave firework", "feux d'artifice", "feu d'artifice"],      text: "+10 pierre",
                stone: 10 },
      gold:   { short: "+10 🪙", name: "Bravo !", label: "Bravo !",           names: ["bravo", "bravo !", "bravo!"],                    text: "+10 or",
                gold: 10 },
      site:   { short: "lance un bâtiment 🏗", name: "Collier", label: "Collier d'amitié",  names: ["friendship necklace", "collier d'amitié", "collier d'amitie"], text: "lance le prochain bâtiment",
                building: "house", maxPerCombo: 3 },
      medium: { short: "ta statue 🗿", name: "Donut", label: "Donut",             names: ["doughnut", "donut", "beignet"],                  text: "ta statue" },
      big:    { short: "monument 🗽", name: "Cœur mains", label: "Cœurs + mains (100)", names: ["hand hearts", "hand heart", "heart in hand", "heart in hands", "hearts in hand", "cœur dans les mains", "coeur dans les mains", "cœur avec les mains", "coeur avec les mains"], text: "ton monument",
                newVillagers: 3 }
    },
    // Chaque fois que les spectateurs ont offert autant de nourriture, un bébé naît
    babyEveryFood: 50,

    // Commandes du chat
    commands: {
      "!pluie":  { action: "rain",  cooldownPerUserSec: 300, cooldownGlobalSec: 120, durationSec: 60 },
      // FÊTE (avec ou sans accent/« ! ») : un festin payé avec la nourriture du village
      "fete":    { action: "feast", cost: 50, cooldownPerUserSec: 300, cooldownGlobalSec: 120, durationSec: 60 },
      "!fete":   { action: "feast", cost: 50, cooldownPerUserSec: 300, cooldownGlobalSec: 120, durationSec: 60 }
    },

    // Sauvegarde automatique (secondes)
    saveEverySec: 60,
    backupEverySec: 3600
  };

  if (typeof module === "object" && module.exports) module.exports = CONFIG;
  else root.CIV_CONFIG = CONFIG;
})(this);
