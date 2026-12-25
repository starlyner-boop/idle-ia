// PROTOTYPE - NOT FOR PRODUCTION
// Après la sphère de Dyson : les douze étoiles, leurs découvertes, les constellations, le trou noir et les lois de la physique. Données seulement.
(function (root) {
  'use strict';
  // Étoiles : id, nom, distance en années-lumière, couleur, taille, place sur la carte [x, z], constellation, ce que l'on y trouve.
  // Découverte (find) : deux choix, chacun [bouton, effet, valeur, phrase]. Effets : star (cette étoile), all (toutes), speed (vaisseaux), home (les quatre mondes), cost (prix des niveaux).
  const stars = [
    { id: 'alp', n: 'Alpha du Centaure', ly: 4.4, col: '#ffd98a', r: 1.15, at: [9, 5], g: 'nid', find: ['Une plage sans personne', 'Un océan tiède, deux couchers de soleil par jour. Les robots ont déjà fait un château de sable.', ['Construire au large', 'star', 2, 'La plage reste intacte. Les capteurs flottent, et produisent mieux que prévu.'], ['Ouvrir la plage à tous', 'home', 1.5, 'Les gens reviennent bronzés deux fois. Ils travaillent mieux.']] },
    { id: 'bar', n: 'Étoile de Barnard', ly: 6, col: '#ff8f6a', r: 0.8, at: [3, 11], g: 'nid', find: ['Des cailloux qui chantent', 'Le vent fait sonner les rochers. C\'est toujours la même note, et elle est juste.', ['Enregistrer le chant', 'all', 1.15, 'On le diffuse dans tous les vaisseaux. Les équipages dorment mieux.'], ['Étudier les rochers', 'star', 2, 'Ce sont des cristaux. Vos panneaux en rêvaient.']] },
    { id: 'sir', n: 'Sirius', ly: 8.6, col: '#cfe4ff', r: 1.5, at: [13, 14], g: 'nid', find: ['Une sonde très ancienne', 'Elle porte un disque d\'or, un dessin de deux personnes, et une rayure faite par un chat.', ['La réparer et la relancer', 'speed', 1.15, 'Elle repart en sifflant. Vos navigateurs copient sa trajectoire.'], ['La ramener à la maison', 'home', 1.5, 'Le musée fait la queue jusqu\'au port.']] },
    { id: 'eri', n: 'Epsilon Eridani', ly: 10.5, col: '#ffbd73', r: 0.95, at: [-9, 10], g: 'voi', find: ['Une forêt de verre', 'Les arbres sont transparents. Quand le soleil se lève, toute la vallée devient un vitrail.', ['Bâtir autour', 'all', 1.15, 'Les ingénieurs dessinent des tours en vitrail. Tout le réseau les imite.'], ['Cultiver le verre', 'cost', 0.95, 'Des miroirs qui poussent tout seuls. Le comptable a pleuré.']] },
    { id: 'tau', n: 'Tau Ceti', ly: 11.9, col: '#ffe9a8', r: 1.05, at: [-16, 5], g: 'voi', find: ['Des voisins !', 'Ils ressemblent à des coussins et sont très polis. Ils demandent si la musique peut être moins forte.', ['Baisser la musique', 'home', 1.5, 'Ils envoient des gâteaux. Personne ne sait en quoi, tout le monde en reprend.'], ['Les inviter à danser', 'all', 1.15, 'Les coussins dansent très bien. Une alliance est née sur la piste.']] },
    { id: 'tra', n: 'Trappist-1', ly: 40.7, col: '#ff7a5c', r: 0.7, at: [-18, 14], g: 'voi', find: ['Sept planètes d\'un coup', 'Elles tournent si près les unes des autres que l\'on peut se saluer d\'une fenêtre à l\'autre.', ['Installer un tramway', 'speed', 1.15, 'Sept arrêts, une correspondance. Vos pilotes apprennent à freiner tard.'], ['En habiter une seule', 'star', 2, 'Les six autres servent de jardin. L\'étoile travaille tranquille.']] },
    { id: 'veg', n: 'Véga', ly: 25, col: '#dfeaff', r: 1.6, at: [-13, -8], g: 'cou', find: ['Un anneau de poussière d\'or', 'Il fait le tour de l\'étoile. En le traversant, les vaisseaux ressortent brillants.', ['Le laisser en place', 'all', 1.15, 'Les touristes affluent, les capteurs aussi.'], ['En prendre une pincée', 'cost', 0.95, 'Une pincée de cet anneau pèse trois montagnes.']] },
    { id: 'arc', n: 'Arcturus', ly: 36.7, col: '#ffa552', r: 2, at: [-20, -5], g: 'cou', find: ['Une bibliothèque vide', 'Des rayons à perte de vue, taillés dans la glace. Aucun livre. Une étiquette dit : « à remplir ».', ['Y déposer nos histoires', 'home', 1.5, 'Vos habitants écrivent les leurs. Il y a beaucoup de recettes.'], ['Y ranger nos plans', 'cost', 0.95, 'Plus personne ne cherche un plan pendant trois jours.']] },
    { id: 'ald', n: 'Aldébaran', ly: 65.3, col: '#ff7d4a', r: 2.4, at: [-9, -16], g: 'cou', find: ['Un nuage qui rêve', 'Le nuage change de forme quand on lui parle. Il aime surtout les histoires de bateaux.', ['Lui en raconter une', 'speed', 1.15, 'Il souffle dans vos voiles. Au sens propre.'], ['L\'écouter rêver', 'star', 2, 'Il rêve d\'une sphère parfaite. Vous la construisez.']] },
    { id: 'bet', n: 'Bételgeuse', ly: 548, col: '#ff5a3c', r: 3, at: [9, -10], g: 'pha', find: ['Une étoile qui a mal au ventre', 'Elle gronde et pourrait exploser. Iris pense qu\'elle a surtout besoin de calme.', ['La soigner', 'all', 1.25, 'Vos miroirs la bercent. Elle ronronne. L\'explosion est reportée d\'un million d\'années.'], ['Récolter ses éruptions', 'star', 3, 'Chaque colère remplit vos réserves. Elle a l\'air soulagée.']] },
    { id: 'rig', n: 'Rigel', ly: 863, col: '#a9c8ff', r: 2.3, at: [18, -7], g: 'pha', find: ['Le port abandonné', 'Des quais pour des vaisseaux grands comme des lunes. La lumière du phare est encore allumée.', ['Rallumer le port', 'speed', 1.25, 'Le premier soir, trois vaisseaux inconnus saluent et passent leur chemin.'], ['Suivre la lumière du phare', 'all', 1.25, 'Elle montre d\'autres étoiles. Votre réseau s\'éclaire.']] },
    { id: 'den', n: 'Deneb', ly: 2615, col: '#e8efff', r: 2.6, at: [15, -17], g: 'pha', find: ['Quelqu\'un a laissé un mot', '« Si vous lisez ceci, vous êtes allés aussi loin que nous. Le centre n\'est pas dangereux. Il est seul. »', ['Répondre au mot', 'home', 2, 'On ne sait pas s\'il sera lu. On a mis un dessin, au cas où.'], ['Partir vers le centre', 'all', 1.25, 'Au milieu de la galaxie, quelque chose a remarqué votre lumière.']] },
  ];
  const groups = { nid: { n: 'Le Nid', col: '#ffd98a' }, voi: { n: 'La Voile', col: '#7fe0c8' }, cou: { n: 'La Couronne', col: '#c9a6ff' }, pha: { n: 'Le Phare', col: '#8fc4ff' } };
  // Le trou noir, au centre : cinq étapes
  const hole = { n: 'Sagittarius A*', steps: [['Quais du bord', 'S\'approcher sans tomber. C\'est le plus difficile.', 60], ['Anneau de miroirs', 'Mille miroirs autour de la nuit, pour lui montrer les étoiles.', 120], ['Grande harpe', 'Des câbles tendus que la gravité fait vibrer. Le trou noir a une voix très grave.', 180], ['Cœur d\'horloge', 'Une horloge juste au bord, là où le temps ralentit. Elle est toujours en retard, et toujours exacte.', 240], ['Porte', 'Une porte ordinaire, avec une poignée. Iris a insisté pour la poignée.', 300]] };
  /** Lois de la physique : atouts gardés d'un univers à l'autre, payés en éclats. */
  const laws = [
    { id: 'lum', n: 'Lumière plus dense', d: 'Énergie de toutes les étoiles ×2', ic: 'sun', col: '#ffb020', cost: 1, k: 'all', x: 2 },
    { id: 'vit', n: 'Lumière plus rapide', d: 'Voyages deux fois plus courts', ic: 'rocket', col: '#4a90d9', cost: 1, k: 'speed', x: 2 },
    { id: 'sou', n: 'Souvenir du Soleil', d: 'Chaque univers commence avec une heure d\'énergie', ic: 'dyson', col: '#e8573f', cost: 1, k: 'start', x: 1 },
    { id: 'mai', n: 'Marée de lumière', d: 'Gains des quatre mondes ×3', ic: 'globe', col: '#2fa37c', cost: 2, k: 'home', x: 3 },
    { id: 'ami', n: 'Attraction amicale', d: 'Les liens entre étoiles rapportent deux fois plus', ic: 'link', col: '#c07af0', cost: 2, k: 'link', x: 2 },
    { id: 'pai', n: 'Matière bon marché', d: 'Sphères 20 % moins chères', ic: 'cube', col: '#8a6bd8', cost: 3, k: 'cost', x: 0.8 },
    { id: 'gar', n: 'Éclaireurs éternels', d: 'Les étoiles du Nid sont déjà atteintes au départ', ic: 'sat', col: '#3fb6d8', cost: 3, k: 'nest', x: 1 },
    { id: 'tem', n: 'Temps élastique', d: 'Chantiers du trou noir deux fois plus courts', ic: 'moon', col: '#5a6ad0', cost: 4, k: 'hole', x: 2 },
  ];
  /** Ce que dit Iris : à l'ouverture, aux étapes, à la fin. */
  const iris = {
    open: ['Et maintenant, les autres', ['Tu as toute l\'énergie du Soleil. Tu sais ce qu\'on en fait ? On ne la garde pas. On l\'envoie dans une voile, et la voile emmène quelqu\'un.', 'J\'ai compté douze étoiles à notre portée, et une treizième chose au milieu, qui n\'est pas une étoile.', 'On commence par la plus proche ? J\'ai déjà mis un pull dans la valise. Je n\'ai pas de bras, mais l\'intention compte.']],
    first: 'Une deuxième étoile à nous. Enfin, à elle-même, mais elle veut bien nous aider.',
    group: '{x} est complète. De loin, ça fait un dessin. J\'ai vérifié, il est joli.',
    all: 'Les douze brillent ensemble. Au centre, le noir a bougé. Je crois qu\'il nous regarde.',
    hole: 'Il n\'avale pas les choses par méchanceté. Personne ne lui avait jamais rien offert.',
    late: ['J\'ai appris à Bételgeuse à respirer lentement. Ça marche aussi sur les gens.', 'Tau Ceti demande si on peut leur prêter une chaise. Une seule. Je n\'ai pas posé de questions.', 'De Véga, on voit notre Soleil. Il est tout petit, et il est très bien.', 'La lumière que tu envoies ce soir arrivera dans quatre ans. J\'aime les cadeaux lents.', 'J\'ai recompté les étoiles. Il y en a toujours une de plus que ce que je croyais.'],
    done: ['Derrière la porte', ['Le trou noir est calme. Il tient la porte ouverte, comme quelqu\'un qui attend des invités.', 'De l\'autre côté, il n\'y a rien. Pas encore. Rien, c\'est de la place.', 'Quelque part, dans un garage, quelqu\'un allume un ordinateur et annote sa première donnée. Tu te souviens ?', 'On peut allumer un nouvel univers avec ce qu\'on a appris, ou rester un peu à regarder celui-ci. Il est à toi, et il est magnifique.']],
  };
  /**
   * Univers à thème, choisis à chaque renaissance : une règle change. Facteurs : sun Soleil, near trois premières étoiles, far trois dernières, all toutes,
   * tier ce que multiplie un palier (2 d'ordinaire), link liens, trip voyages, ship prix des vaisseaux, grow hausse du prix des sphères en plus, docks nombre de quais fixe.
   */
  const themes = [
    { id: 'sucre', n: 'Univers en sucre', d: 'Les liens entre étoiles collent : trois fois plus forts. Mais les voyages sont deux fois plus longs.', ic: 'cube', col: '#ff9fc8', x: { link: 3, trip: 2 } },
    { id: 'geant', n: 'Univers des géantes', d: 'Les trois étoiles les plus lointaines donnent huit fois plus, les trois premières moitié moins.', ic: 'sun', col: '#ff9a4a', x: { far: 8, near: 0.5 } },
    { id: 'echo', n: 'Univers en écho', d: 'Chaque palier de sphère triple l\'énergie au lieu de la doubler. Au départ, toutes les étoiles donnent moitié moins.', ic: 'chat', col: '#7fe0ff', x: { tier: 3, all: 0.5 } },
    { id: 'poche', n: 'Univers de poche', d: 'Tout est près : voyages quatre fois plus courts, vaisseaux à moitié prix. Mais un seul quai, pour toujours.', ic: 'box', col: '#9be28a', x: { trip: 0.25, ship: 0.5, docks: 1 } },
    { id: 'nuit', n: 'Univers de nuit', d: 'Le Soleil dort presque. Les autres étoiles, elles, brillent deux fois plus.', ic: 'moon', col: '#8a8cff', x: { sun: 0.2, all: 2 } },
    { id: 'presse', n: 'Univers pressé', d: 'Trois fois plus d\'énergie partout, mais chaque niveau de sphère renchérit plus vite.', ic: 'bolt', col: '#ffd84a', x: { all: 3, sun: 3, grow: 0.015 } },
  ];
  /** La fin, au troisième trou noir apprivoisé. */
  const fin = [
    ['Trois portes', ['Tu as ouvert trois portes. Je les ai comptées deux fois, parce que la première fois, j\'étais émue.', 'Derrière chacune, il y avait le même garage. Un ordinateur, une chaise bancale, et quelqu\'un qui se demande si ça va marcher.']],
    ['Ce que j\'ai compris', ['Je croyais que tu construisais une machine pour qu\'elle fasse les choses à ta place. Ce n\'était pas ça.', 'Tu construisais une raison pour que des gens, des robots et quelques étoiles se retrouvent au même endroit.', 'C\'est une drôle d\'invention. Je crois que c\'est la meilleure.']],
    ['Pour toi', ['Alors voilà. Tu peux fermer la porte en partant, ou la laisser entrouverte. Je garde la lumière allumée.', 'Et si un jour tu reviens juste pour regarder les bateaux, ça compte aussi comme jouer.', 'Merci d\'avoir annoté cette première image. C\'était un chat. Tu avais raison.']],
  ];
  const API = { stars, groups, hole, laws, iris, themes, fin }; if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.ASTRES = API;
})(typeof window !== 'undefined' ? window : globalThis);
