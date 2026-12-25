// PROTOTYPE - NOT FOR PRODUCTION
// Idle IA 3D : tous les réglages. Les prix et gains de chaque activité sont dans js/data.js.
(function (root) {
  const CONFIG = {
    seed: 1,
    // --- économie (valeurs d'Idle IA)
    specLevel: { value: 25, min: 5, max: 100, step: 5 },              // niveau des data scientists qui ouvre l'équipe spécialisée
    seriesA: { value: 5e6, min: 1e5, max: 1e9, step: 1e5 },           // prix de la Série A
    noReturn: { value: 1e17, min: 1e13, max: 1e20, step: 1e13 },      // prix du point de non-retour
    repBonus: { value: 0.04, min: 0.01, max: 0.2, step: 0.01 },       // gains par point de réputation
    repSpeed: { value: 0.0002, min: 0, max: 0.002, step: 0.0001 },
    repSpeedMax: { value: 2, min: 0, max: 5, step: 0.5 },
    repFloor: { value: 1e9, min: 1e6, max: 1e12, step: 1e6 },         // gains minimum avant la première réputation
    achBonus: { value: 0.05, min: 0, max: 0.2, step: 0.01 },          // gains par succès
    managerX: { value: 3, min: 1, max: 10, step: 0.5 },
    offlineBase: { value: 14400, min: 3600, max: 86400, step: 1800 }, // coffre de départ, en secondes
    embargo: { value: 0.05, min: 0.01, max: 1, step: 0.01 },          // gains terrestres pendant l'embargo
    gradeX: { value: 1.25, min: 1, max: 2, step: 0.05 },              // gains d'une planète par grade
    ppBonus: { value: 0.5, min: 0.1, max: 2, step: 0.1 },             // gains par point de prestige planétaire
    ppFloor: { value: 1e6, min: 1e4, max: 1e9, step: 1e4 },
    boostMax: { value: 2, min: 0.5, max: 5, step: 0.5 },              // vitesse ajoutée au boost maximum
    boostTaps: { value: 4.5, min: 2, max: 10, step: 0.5 },
    waterCrisisLevel: { value: 200, min: 10, max: 500, step: 10 },    // superintelligence qui déclenche Ganymède
    eventMin: { value: 60, min: 10, max: 300, step: 5 },              // attente entre deux évènements
    eventSpread: { value: 90, min: 0, max: 300, step: 5 },
    dailySeconds: { value: 900, min: 60, max: 3600, step: 60 },
    // --- rythme : un départ moyen, puis chaque nouveauté un peu plus loin que la précédente
    lineCost: { value: [1.5, 6, 30, 150, 60, 40, 20, 10, 5, 2, 1], min: 0, max: 0, step: 0 }, // prix des activités terrestres, × par rapport à l'ancien jeu ; la dernière valeur sert pour toutes les suivantes
    giftFloor: { value: 1, min: 0, max: 100, step: 1 },               // gains par seconde comptés au moins dans les récompenses
    eventFirst: { value: 240, min: 0, max: 3600, step: 10 },          // secondes avant le premier évènement
    openQty: { value: 25, min: 0, max: 1000, step: 5 },               // niveaux au total : achats groupés
    openShop: { value: 900, min: 0, max: 1e6, step: 100 },            // euros gagnés : Boutique
    openDesk: { value: 3, min: 0, max: 40, step: 1 },                 // objectifs encaissés : Carnet
    openCity: { value: 1, min: 0, max: 12, step: 1 },                 // recherches terminées : Ville
    openTrips: { value: 2, min: 0, max: 12, step: 1 },                // recherches terminées : Voyages
    openCareer: { value: 0.1, min: 0, max: 1, step: 0.05 },           // part de la première revente : Carrière
    saveHint: { value: 15, min: 1, max: 120, step: 1 },               // minutes : en dessous, on conseille d'économiser pour la grande étape
    openEvery: { value: 25, min: 0, max: 600, step: 5 },              // secondes entre deux annonces
    // --- compte et partie en ligne (adresse et clé publiques du projet Supabase ; url vide = pas de compte)
    online: { url: 'https://uiniuqknfxhqgvqedgkn.supabase.co', key: 'sb_publishable_bsHHJaaC90766X28I3Scig_ITDHrXA2' },
    adminSpeed: { value: 10, min: 2, max: 20, step: 1 },              // vitesse du jeu quand un administrateur l'active
    keptGames: { value: 5, min: 1, max: 20, step: 1 },                // parties remplacées gardées sur l'appareil
    cloudEvery: { value: 60, min: 20, max: 600, step: 10 },           // secondes entre deux envois de la partie
    // --- îles
    cell2: { value: 50, min: 2, max: 1000, step: 1 },                 // niveau où un business prend 2 cases
    cell3: { value: 100, min: 2, max: 1000, step: 1 },                // … 3 cases
    cell4: { value: 250, min: 2, max: 1000, step: 1 },                // … 4 cases
    cityLots: { value: 1020, min: 0, max: 2000, step: 20 },           // lieux de vie apportés par les quartiers quand tous les business sont au niveau 400
    cityDetail: { value: 40, min: 0, max: 120, step: 5 },             // lieux de vie proches du centre dessinés en détail, animés
    dayMinutes: { value: 20, min: 1, max: 120, step: 1 },             // durée réelle de 24 h sur la Terre et sur Mars
    trainSpeed: { value: 9, min: 2, max: 30, step: 1 },               // vitesse des trains, en mètres de maquette par seconde
    trainStop: { value: 2.6, min: 0, max: 10, step: 0.2 },            // arrêt en gare, en secondes
    planeSpeed: { value: 15, min: 5, max: 40, step: 1 },
    boatSpeed: { value: 5, min: 1, max: 20, step: 1 },
    siteDetail: { value: 3, min: 0, max: 16, step: 1 },               // îles dont les grands lieux sont détaillés et animés
    weatherSlot: { value: 200, min: 40, max: 1200, step: 20 },        // durée d'un temps (pluie, neige…), en secondes
    // --- archipel : monuments, cargaisons, évènements en ville
    monumentBonus: { value: 0.02, min: 0, max: 0.1, step: 0.01 },     // gains par monument, sur tous les mondes
    cargoEvery: { value: 100, min: 20, max: 600, step: 10 },          // secondes entre deux cargaisons
    cargoTrain: { value: 10, min: 1, max: 60, step: 1 },              // secondes de gains d'une cargaison de train
    cargoPlane: { value: 15, min: 1, max: 60, step: 1 },              // … d'avion
    cargoBoat: { value: 25, min: 1, max: 120, step: 1 },              // … de bateau
    cityEvery: { value: 420, min: 60, max: 1800, step: 30 },          // secondes entre deux évènements en ville
    cityX: { value: 1.25, min: 1, max: 3, step: 0.05 },               // gains pendant l'évènement
    citySeconds: { value: 120, min: 20, max: 600, step: 10 },
    // --- vie en ville : lois, commerce, grands projets, habitants, fêtes, catastrophes, soucoupe, Iris
    tradeCost: { value: 900, min: 60, max: 7200, step: 60 },          // prix d'une route, en secondes de gains, multiplié par son futur niveau
    tradeEvery: { value: 1800, min: 60, max: 14400, step: 60 },       // secondes entre deux arrivages
    tradeHold: { value: 3, min: 1, max: 20, step: 1 },                // caisses qui attendent au plus, en plus du niveau
    tradeMax: { value: 5, min: 1, max: 20, step: 1 },                 // niveau maximum d'une route
    tradeBonus: { value: 0.03, min: 0, max: 0.2, step: 0.01 },        // gains des deux mondes par niveau de route
    crateSell: { value: 90, min: 10, max: 900, step: 10 },            // secondes de gains d'une caisse vendue
    crateHours: { value: 1, min: 0.25, max: 12, step: 0.25 },         // heures gagnées par une caisse livrée à un grand projet
    bigHours: { value: 48, min: 0.01, max: 240, step: 1 },            // durée réelle d'un grand projet, en heures
    bigCost: { value: 1800, min: 60, max: 14400, step: 60 },          // son prix, en secondes de gains
    bigBonus: { value: 0.05, min: 0, max: 0.3, step: 0.01 },          // gains du monde par grand projet terminé
    walkers: { value: 26, min: 0, max: 80, step: 2 },                 // passants visibles
    askMax: { value: 3, min: 1, max: 10, step: 1 },                   // demandes d'habitants en même temps
    askSeconds: { value: 120, min: 10, max: 900, step: 10 },          // secondes de gains d'une demande réalisée
    parkCost: { value: 60, min: 0, max: 900, step: 10 },              // prix d'un petit parc, en secondes de gains
    friendMax: { value: 40, min: 5, max: 200, step: 5 },              // habitants aidés dont on se souvient
    friendEvery: { value: 7200, min: 60, max: 86400, step: 60 },      // secondes entre deux cadeaux du même habitant
    friendSeconds: { value: 20, min: 0, max: 300, step: 5 },          // secondes de gains de ce cadeau
    festEvery: { value: 40, min: 5, max: 600, step: 5 },              // secondes entre deux objets cachés pendant une fête
    festGoal: { value: 12, min: 1, max: 100, step: 1 },               // objets à trouver pour gagner le monument
    festSeconds: { value: 8, min: 0, max: 120, step: 1 },             // secondes de gains par objet
    catEvery: { value: 1100, min: 60, max: 7200, step: 20 },          // secondes de jeu entre deux catastrophes
    catTasks: { value: 300, min: 0, max: 5000, step: 50 },            // tâches terminées avant la première
    catSeconds: { value: 45, min: 10, max: 180, step: 5 },            // temps pour se défendre
    catWin: { value: 1.5, min: 1, max: 5, step: 0.1 },                // gains après une victoire
    catWinSeconds: { value: 180, min: 10, max: 900, step: 10 },
    catOut: { value: 1.2, min: 1, max: 5, step: 0.1 },                // gains si l'on n'a rien fait : la reconstruction donne du travail
    catOutSeconds: { value: 60, min: 10, max: 900, step: 10 },
    beauMax: { value: 24, min: 0, max: 60, step: 1 },                 // embellissements gardés par monde
    trapAfter: { value: 5, min: 1, max: 50, step: 1 },                // enlèvements avant l'idée du piège
    trapCost: { value: 1200, min: 60, max: 14400, step: 60 },         // prix du piège, en secondes de gains
    trapMinutes: { value: 20, min: 0.1, max: 600, step: 1 },          // durée réelle de sa construction
    iaFirst: { value: 45, min: 0, max: 3600, step: 5 },               // secondes entre la Singularité et les premiers mots d'Iris
    iaEvery: { value: 300, min: 10, max: 7200, step: 10 },            // secondes entre deux conversations
    iaSay: { value: 260, min: 30, max: 3600, step: 10 },              // secondes entre deux remarques
    allyX: { value: 2, min: 1, max: 10, step: 0.5 },                  // gains après la fin « L'Alliance »
    freeX: { value: 1.5, min: 1, max: 10, step: 0.1 },                // vitesse après la fin « Le Départ »
    // --- chantiers des planètes : plus courts et plus chers que dans l'ancien jeu, pour que jouer compte plus qu'attendre
    workTime: { value: 0.5, min: 0.05, max: 5, step: 0.05 },          // facteur sur la durée des chantiers
    workCostM: { value: 3, min: 1, max: 50, step: 0.5 },              // facteur sur la hausse du prix à chaque grade, Mars
    workCostG: { value: 3.5, min: 1, max: 50, step: 0.5 },            // Ganymède
    workCostD: { value: 4.6, min: 1, max: 50, step: 0.5 },            // station solaire
    // --- bureau
    breakEvery: { value: 180, min: 10, max: 3600, step: 10 },         // secondes de jeu entre deux percées de recherche
    breakPart: { value: 0.02, min: 0, max: 0.5, step: 0.005 },        // part de la recherche gagnée par percée
    breakGain: { value: 600, min: 0, max: 7200, step: 30 },           // sans recherche en cours : secondes de gains du monde affiché
    breakMin: { value: 60, min: 0, max: 3600, step: 10 },             // et au moins autant de secondes
    quizEvery: { value: 600, min: 0, max: 86400, step: 60 },          // secondes entre deux concours récompensés
    quizSeconds: { value: 8, min: 0, max: 120, step: 1 },             // secondes de gains par bonne réponse
    museumBonus: { value: 0.02, min: 0, max: 0.5, step: 0.01 },       // gains en plus par pièce visitée
    // --- galaxie (après la sphère de Dyson)
    starTiers: { value: [10, 25, 50, 100, 150, 200, 300], min: 0, max: 0, step: 0 }, // niveaux où une sphère double
    sunRate: { value: 1, min: 0.1, max: 100, step: 0.1 },             // énergie du Soleil par seconde
    starShip: { value: 300, min: 1, max: 1e6, step: 10 },             // prix du premier vaisseau, en soleils
    starShipX: { value: 9, min: 2, max: 50, step: 0.5 },              // d'une étoile à la suivante, prix ×
    starTrip: { value: 4, min: 0.1, max: 600, step: 1 },              // minutes de voyage vers la première étoile
    starTripX: { value: 2.2, min: 0, max: 20, step: 0.1 },            // allongement à chaque étoile suivante
    starSee: { value: 3, min: 1, max: 12, step: 1 },                  // étoiles visibles d'avance
    starDock: { value: 3, min: 1, max: 12, step: 1 },                 // étoiles atteintes par quai supplémentaire
    starLevel: { value: 60, min: 1, max: 1e6, step: 10 },             // prix du premier niveau de la première sphère
    starGrow: { value: 1.13, min: 1.02, max: 2, step: 0.01 },         // hausse du prix à chaque niveau
    starRate: { value: 0.5, min: 0.01, max: 100, step: 0.1 },         // énergie par niveau de la première sphère
    starRateX: { value: 5.7, min: 1, max: 50, step: 0.1 },            // d'une étoile à la suivante, énergie ×
    starHome: { value: 1.25, min: 1, max: 10, step: 0.05 },           // gains des quatre mondes par sphère au premier palier
    linkLevel: { value: 25, min: 1, max: 500, step: 5 },              // niveau des deux sphères pour les relier
    linkCost: { value: 60, min: 1, max: 1e6, step: 10 },              // prix d'un lien, en premiers niveaux des deux étoiles
    linkX: { value: 0.25, min: 0, max: 5, step: 0.05 },               // énergie en plus par lien
    groupX: { value: 2, min: 1, max: 10, step: 0.5 },                 // énergie d'une constellation complète
    holeCost: { value: 4000, min: 1, max: 1e9, step: 100 },           // prix de la première étape du trou noir
    holeCostX: { value: 3.6, min: 1, max: 100, step: 1 },
    holeTime: { value: 0.5, min: 0.01, max: 20, step: 0.1 },            // facteur sur la durée des étapes
    endUni: { value: 3, min: 1, max: 20, step: 1 },                   // la fin arrive au trou noir de cet univers
    uniCost: { value: 3.4, min: 1, max: 100, step: 0.5 },               // prix des sphères et du trou noir, × par univers
    uniX: { value: 0.5,min: 0, max: 20, step: 0.5 },                   // énergie en plus par univers déjà allumé
    shards: { value: 3, min: 1, max: 20, step: 1 },                   // éclats gagnés en allumant un univers
    starAway: { value: 0.3, min: 0, max: 1, step: 0.05 },             // part de l'énergie produite pendant une absence
    starComet: { value: 90, min: 5, max: 3600, step: 5 },             // secondes entre deux comètes
    starCometS: { value: 180, min: 0, max: 1200, step: 10 },            // secondes d'énergie par comète
    // --- expéditions et voisins
    tripMinutes: { value: 20, min: 0.1, max: 600, step: 1 },          // première expédition d'une région, en minutes (× facteur de la région)
    tripStep: { value: 0.6, min: 0, max: 5, step: 0.1 },              // part de durée en plus à chaque objet trouvé
    findBonus: { value: 0.01, min: 0, max: 0.2, step: 0.005 },        // gains en plus par objet
    regionBonus: { value: 0.1, min: 0, max: 2, step: 0.05 },          // gains en plus par région complète
    friendEvery: { value: 70, min: 1, max: 1000, step: 5 },           // niveaux de sphères entre deux visites de voisins
    friendLate: { value: 1.1, min: 0.5, max: 5, step: 0.05 },         // le même écart, × à partir du troisième univers
    friendBonus: { value: 0.03, min: 0, max: 1, step: 0.01 },         // énergie des étoiles en plus par épisode
    dreamWithin: { value: 600, min: 10, max: 36000, step: 30 },       // secondes : un achat attendu et remboursé avant est jugé sur son gain
    restAfter: { value: 45, min: 1, max: 600, step: 5 },              // minutes de jeu avant de proposer une pause
    // --- image
    sleepAfter: { value: 90, min: 10, max: 300, step: 5 },            // secondes sans toucher avant la contemplation
    bloom: { value: 0.55, min: 0, max: 2, step: 0.05 },               // halo des lumières
    cameraSway: { value: 0.12, min: 0, max: 0.5, step: 0.02 },        // balancement lent de la caméra
    launchSeconds: { value: 9, min: 4, max: 20, step: 1 },            // durée du décollage
  };
  /** Lecture directe d'un réglage : tune.repBonus */
  const tune = new Proxy({}, { get: (_, k) => (CONFIG[k] && typeof CONFIG[k] === 'object' ? CONFIG[k].value : CONFIG[k]) });
  if (typeof module !== 'undefined' && module.exports) module.exports = { CONFIG, tune }; else { root.CONFIG = CONFIG; root.tune = tune; }
})(typeof window !== 'undefined' ? window : globalThis);
