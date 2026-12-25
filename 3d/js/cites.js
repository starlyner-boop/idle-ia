// PROTOTYPE - NOT FOR PRODUCTION
// Le catalogue de l'archipel : nom, thème et grands lieux de chaque île, dans l'ordre où elles sortent de l'eau. Données seules, sans image.
// Un lieu : [genre, colonne, rangée, largeur, profondeur] en quartiers, depuis le centre de l'île (-2 à 2). Son dessin est dans js/sites.js.
(function (root) {
  'use strict';
  /** Lieux présents partout : la gare dès la 2e île, l'aéroport dès la 3e. L'île du centre garde sa rangée de devant pour le pas de tir et les monuments. */
  const COMMON = i => [['gare', ...(i ? [1, 2] : [2, 2]), 1, 1, 2], ['aero', -2, -2, 1, 3, 3]];
  const T = {
    E: [
      ['Île Centrale', 'core', []],
      ['Île du Parc', 'mid', [['parc', -1, -1, 3, 2], ['roue', -1, 1, 1, 1], ['aqua', 0, 1, 2, 1]]],
      ['Île des Affaires', 'affaires', [['gratte', 0, 0, 1, 1]]],
      ['Île du Port', 'port', [['port', -2, 2, 3, 1], ['phare', 2, 2, 1, 1]]],
      ['Île des Sports', 'mid', [['stade', -1, -1, 2, 2], ['scene', 1, 0, 1, 1]]],
      ['Vieille Ville', 'vieille', [['chateau', 0, 0, 1, 1]]],
      ['Île aux Manèges', 'loisirs', [['coaster', -1, -1, 3, 1], ['manege', 0, 1, 1, 1]]],
      ['Île Savante', 'savante', [['observatoire', 1, -1, 1, 1], ['musee', -1, 0, 1, 1]]],
      ['Île Verte', 'edge', [['lac', -1, -1, 2, 2]]],
      ['Île du Soleil', 'plage', [['aqua', -1, 0, 2, 1]]],
      ['Île des Serres', 'mid', [['biosphere', 0, 0, 1, 1]]],
      ['Île des Moulins', 'edge', [['moulin', 0, 0, 1, 1]]],
      ['Île Neuve', 'affaires', [['gratte', 0, -1, 1, 1]]],
      ['Île des Jardins', 'mid', [['parc', -1, 0, 3, 2]]],
      ['Île des Vagues', 'plage', [['aqua', 0, -1, 2, 1], ['roue', -1, 1, 1, 1]]],
      ['Île du Bout du Monde', 'edge', [['phare', 0, 0, 1, 1]]],
    ],
    M: [
      ['Base Alpha', 'core', []], ['Plateau des Jardins', 'mid', [['biosphere', 0, 0, 1, 1], ['roue', -1, 1, 1, 1]]], ['Plateau du Forage', 'edge', [['mine', 0, -1, 1, 1]]], ['Plateau du Relais', 'mid', [['port', -2, 2, 3, 1], ['parabole', 0, 0, 1, 1]]],
      ['Plateau d\'Olympus', 'core', [['stade', -1, -1, 2, 2]]], ['Plateau du Terraformeur', 'edge', [['terra', 0, 0, 1, 1]]], ['Plateau Rouge', 'core', [['musee', 0, 0, 1, 1]]], ['Plateau des Dunes', 'edge', [['mine', -1, 0, 1, 1]]],
      ['Plateau des Dômes', 'mid', [['biosphere', 0, -1, 1, 1]]], ['Plateau de Valles', 'core', [['gratte', 0, 0, 1, 1]]], ['Plateau des Vents', 'edge', [['terra', 1, 0, 1, 1]]], ['Plateau des Pionniers', 'core', [['observatoire', 0, 0, 1, 1]]],
      ['Plateau du Nord', 'mid', [['parabole', 0, 0, 1, 1]]], ['Plateau des Serres', 'mid', [['biosphere', -1, 0, 1, 1]]], ['Plateau Blanc', 'core', [['scene', 0, 0, 1, 1]]], ['Plateau Lointain', 'edge', [['mine', 0, 0, 1, 1]]],
    ],
    G: [
      ['Base Océane', 'core', []], ['Banquise des Patineurs', 'mid', [['patin', -1, -1, 2, 2], ['roue', -1, 1, 1, 1]]], ['Banquise des Geysers', 'edge', [['geyser', 0, 0, 1, 1]]], ['Banquise du Port', 'core', [['port', -2, 2, 3, 1], ['phare', 2, 2, 1, 1]]],
      ['Banquise aux Baleines', 'mid', [['oceanarium', 0, 0, 1, 1]]], ['Banquise des Aurores', 'core', [['observatoire', 0, 0, 1, 1]]], ['Banquise de Cristal', 'edge', [['biosphere', 0, 0, 1, 1]]], ['Banquise des Chalets', 'core', [['chateau', 0, 0, 1, 1]]],
      ['Banquise du Forage', 'edge', [['mine', 0, 0, 1, 1]]], ['Banquise Bleue', 'mid', [['oceanarium', 0, -1, 1, 1]]], ['Banquise des Jeux', 'core', [['stade', -1, -1, 2, 2]]], ['Banquise des Sources', 'edge', [['geyser', -1, 0, 1, 1]]],
      ['Banquise du Relais', 'core', [['parabole', 0, 0, 1, 1]]], ['Banquise Tranquille', 'mid', [['patin', -1, -1, 2, 2]]], ['Banquise du Large', 'edge', [['phare', 0, 0, 1, 1]]], ['Dernière Banquise', 'edge', [['geyser', 0, 0, 1, 1]]],
    ],
    D: [
      ['Module Central', 'core', []], ['Module des Jardins', 'mid', [['tore', -1, -1, 2, 2], ['roue', -1, 1, 1, 1]]], ['Module des Docks', 'core', [['dock', 0, 0, 1, 1]]], ['Module du Fret', 'mid', [['port', -2, 2, 3, 1], ['parabole', 1, 0, 1, 1]]],
      ['Module du Télescope', 'core', [['observatoire', 0, 0, 1, 1]]], ['Module Solaire', 'edge', [['dock', 0, -1, 1, 1]]], ['Module des Serres', 'mid', [['biosphere', 0, 0, 1, 1]]], ['Module d\'Habitation', 'core', [['gratte', 0, 0, 1, 1]]],
      ['Module des Sports', 'mid', [['stade', -1, -1, 2, 2]]], ['Module Atelier', 'edge', [['dock', -1, 0, 1, 1]]], ['Module des Étoiles', 'core', [['scene', 0, 0, 1, 1]]], ['Module Relais', 'edge', [['parabole', 0, 0, 1, 1]]],
      ['Module Océan', 'mid', [['oceanarium', 0, 0, 1, 1]]], ['Module Anneau', 'mid', [['tore', -1, -1, 2, 2]]], ['Module Neuf', 'core', [['musee', 0, 0, 1, 1]]], ['Module du Bord', 'edge', [['parabole', 0, 0, 1, 1]]],
    ],
  };
  /** Nom des genres de lieux, par monde quand il change. */
  const NAMES = {
    gare: 'Gare', aero: { E: 'Aéroport', M: 'Astroport', G: 'Base aérienne', D: 'Pont d\'envol' }, parc: 'Grand Parc', roue: 'Grande Roue', aqua: 'Parc aquatique', gratte: { E: 'Tours jumelles', M: 'Tour des Colons', D: 'Tour d\'habitation' }, port: { E: 'Port', M: 'Relais des convois', G: 'Port des glaces', D: 'Quai de fret' }, phare: 'Phare',
    stade: { E: 'Stade', M: 'Arène martienne', G: 'Stade de glace', D: 'Arène zéro G' }, scene: 'Grande scène', chateau: { E: 'Château', G: 'Palais de glace' }, coaster: 'Montagnes russes', manege: 'Carrousel', observatoire: { E: 'Observatoire', M: 'Observatoire', G: 'Observatoire des aurores', D: 'Grand télescope' }, musee: 'Pyramide des arts', lac: 'Lac', biosphere: { E: 'Biosphère', M: 'Jardin sous dôme', G: 'Serre de cristal', D: 'Biosphère' },
    moulin: 'Vieux moulins', mine: { M: 'Mine à ciel ouvert', G: 'Grand forage' }, parabole: 'Grande antenne', terra: 'Terraformeur', patin: 'Patinoire géante', geyser: 'Geyser', oceanarium: 'Océanarium', tore: 'Jardins en anneau', dock: 'Cale d\'assemblage',
  };
  const theme = (w, i) => T[w][i % T[w].length], name = (w, i) => theme(w, i)[0], zone = (w, i) => theme(w, i)[1], siteName = (w, kind) => (typeof NAMES[kind] === 'string' ? NAMES[kind] : NAMES[kind][w] || NAMES[kind].E);
  /** Lieux de l'île i du monde w quand l'archipel compte n îles : [{kind, i, j, w, h}]. */
  const sites = (w, i, n) => [...COMMON(i), ...theme(w, i)[2].map(m => [...m, 1])].filter(m => n >= m[5]).map(([kind, a, b, c, d]) => ({ kind, i: a, j: b, w: c, h: d }));
  /** Tous les lieux à découvrir dans un monde, pour l'album : [{id, n, isle}]. */
  const album = w => { const seen = new Set(), out = []; T[w].forEach((_, i) => { for (const m of sites(w, i, 99)) if (!seen.has(m.kind)) { seen.add(m.kind); out.push({ id: w + ':' + m.kind, n: siteName(w, m.kind), isle: m.kind === 'gare' ? 1 : m.kind === 'aero' ? 2 : i }); } }); return out; };
  const pub = { name, zone, sites, siteName, album, count: w => T[w].length }; if (typeof module !== 'undefined' && module.exports) module.exports = pub; else root.Cites = pub;
})(typeof window !== 'undefined' ? window : globalThis);
