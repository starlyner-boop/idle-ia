// PROTOTYPE - NOT FOR PRODUCTION
// Idle IA 3D : tous les réglages. Les prix et gains de chaque activité sont dans js/data.js.
(function (root) {
  const CONFIG = {
    seed: 1,
    // --- économie (valeurs d'Idle IA)
    specLevel: { value: 25, min: 5, max: 100, step: 5 },              // niveau des data scientists qui ouvre l'équipe spécialisée
    seriesA: { value: 1e7, min: 1e5, max: 1e9, step: 1e5 },           // prix de la Série A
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
    // --- compte et partie en ligne (adresse et clé publiques du projet Supabase ; url vide = pas de compte)
    online: { url: 'https://uiniuqknfxhqgvqedgkn.supabase.co', key: 'sb_publishable_bsHHJaaC90766X28I3Scig_ITDHrXA2' },
    keptGames: { value: 5, min: 1, max: 20, step: 1 },                // parties remplacées gardées sur l'appareil
    cloudEvery: { value: 60, min: 20, max: 600, step: 10 },           // secondes entre deux envois de la partie
    // --- îles
    cell2: { value: 50, min: 2, max: 1000, step: 1 },                 // niveau où un business prend 2 cases
    cell3: { value: 100, min: 2, max: 1000, step: 1 },                // … 3 cases
    cell4: { value: 250, min: 2, max: 1000, step: 1 },                // … 4 cases
    cityLots: { value: 1180, min: 0, max: 2000, step: 20 },           // lieux de vie apportés par les quartiers quand tous les business sont au niveau 400
    cityDetail: { value: 40, min: 0, max: 120, step: 5 },             // lieux de vie proches du centre dessinés en détail, animés
    dayMinutes: { value: 20, min: 1, max: 120, step: 1 },             // durée réelle de 24 h sur la Terre et sur Mars
    // --- image
    sleepAfter: { value: 30, min: 10, max: 300, step: 5 },            // secondes sans toucher avant la contemplation
    bloom: { value: 0.55, min: 0, max: 2, step: 0.05 },               // halo des lumières
    cameraSway: { value: 0.12, min: 0, max: 0.5, step: 0.02 },        // balancement lent de la caméra
    launchSeconds: { value: 9, min: 4, max: 20, step: 1 },            // durée du décollage
  };
  /** Lecture directe d'un réglage : tune.repBonus */
  const tune = new Proxy({}, { get: (_, k) => (CONFIG[k] && typeof CONFIG[k] === 'object' ? CONFIG[k].value : CONFIG[k]) });
  if (typeof module !== 'undefined' && module.exports) module.exports = { CONFIG, tune }; else { root.CONFIG = CONFIG; root.tune = tune; }
})(typeof window !== 'undefined' ? window : globalThis);
