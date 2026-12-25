// PROTOTYPE - NOT FOR PRODUCTION
// Textes et listes du Bureau : objectifs, clients, concours d'annotation. Données seulement.
(function (root) {
  'use strict';
  // Objectifs, dans l'ordre du jeu : [id, texte, mesure, valeur à atteindre, minutes de gains offertes]. La mesure est calculée dans js/bureau.js.
  const goals = [
    ['g1', 'Monter les annotateurs au niveau 10', 'lv:ann', 10, 1], ['g2', 'Construire l\'atelier des développeurs', 'lv:dev', 1, 1], ['g3', 'Acheter 3 améliorations', 'up', 3, 1], ['g4', 'Atteindre 200 niveaux au total', 'levels', 120, 2], ['g5', 'Ouvrir une équipe spécialisée', 'spec', 1, 2],
    ['g6', 'Lever la Série A', 'dir', 1, 3], ['g7', 'Lancer une première recherche', 'rs', 1, 2], ['g8', 'Voter une loi pour votre île', 'law', 1, 2], ['g9', 'Aider un habitant', 'friends', 1, 2], ['g10', 'Revendre la startup une première fois', 'pres', 1, 4],
    ['g11', 'Avoir deux îles', 'isles', 2, 3], ['g12', 'Monter une activité au niveau 100', 'best', 100, 3], ['g13', 'Commencer un grand projet', 'big', 1, 4], ['g14', 'Engager un manager', 'mg', 1, 3], ['g15', 'Terminer 4 recherches', 'rd', 4, 4], ['g16', 'Construire le modèle de frontière', 'lv:frt', 1, 4],
    ['g17', 'Franchir le point de non-retour', 'agi', 1, 6], ['g18', 'Assembler toute la fusée pour Mars', 'ship:M', 5, 6], ['g19', 'Poser le pied sur Mars', 'open:M', 1, 8], ['g20', 'Atteindre le grade 3 sur Mars', 'gr:M', 3, 5], ['g21', 'Ouvrir une route commerciale', 'trade', 1, 5], ['g22', 'Fusionner en conglomérat', 'fus', 1, 8],
    ['g23', 'Atteindre le grade 6 sur Mars', 'gr:M', 6, 6], ['g24', 'Avoir quatre îles sur un même monde', 'isles', 4, 6], ['g25', 'Maîtriser Mars', 'gr:M', 10, 10], ['g26', 'Repousser 3 catastrophes', 'cats', 3, 5], ['g27', 'Atteindre Ganymède', 'open:G', 1, 10], ['g28', 'Monter une activité au niveau 400', 'best', 400, 8],
    ['g29', 'Atteindre le grade 5 sur Ganymède', 'gr:G', 5, 8], ['g30', 'Élever 10 monuments', 'mon', 10, 8], ['g31', 'Dégeler Ganymède', 'gr:G', 10, 12], ['g32', 'Rejoindre la station', 'open:D', 1, 12], ['g33', 'Terminer un grand projet', 'bigDone', 1, 10], ['g34', 'Couvrir la moitié du Soleil', 'gr:D', 5, 10],
    ['g35', 'Refermer la sphère de Dyson', 'gr:D', 10, 15], ['g36', 'Atteindre une deuxième étoile', 'stars', 1, 10], ['g37', 'Monter une sphère au niveau 25', 'sphere', 25, 10], ['g38', 'Compléter une constellation', 'groups', 1, 12], ['g39', 'Atteindre six étoiles', 'stars', 6, 12], ['g40', 'Parler quatre fois avec Iris', 'talks', 4, 12],
    ['g41', 'Compléter les quatre constellations', 'groups', 4, 20], ['g42', 'Apprivoiser le trou noir', 'hole', 5, 30], ['g43', 'Allumer un nouvel univers', 'uni', 1, 30],
  ].map(([id, n, m, v, r]) => ({ id, n, m, v, r }));
  goals[3].n = 'Atteindre 120 niveaux au total';
  // Clients : id, nom, visage, phrase ; un contrat tire un client et une demande.
  const clients = [
    ['bou', 'La boulangerie Croquette', '🥐', 'Notre four parle, mais il ne dit que des bêtises.'], ['mus', 'Le musée des Nuages', '☁️', 'On voudrait que les tableaux répondent aux enfants.'], ['pom', 'Les pompiers du port', '🚒', 'Une IA qui range les tuyaux, ce serait déjà beaucoup.'], ['cir', 'Le cirque Tournesol', '🎪', 'Notre lion a peur du noir. On cherche une veilleuse intelligente.'],
    ['bib', 'La bibliothèque flottante', '📚', 'Les livres veulent savoir qui les a lus.'], ['jar', 'Les jardins suspendus', '🌿', 'Nos plantes s\'ennuient le lundi.'], ['hor', 'L\'horlogerie Tic', '⏰', 'On est toujours à l\'heure. On aimerait être en avance.'], ['cho', 'La chorale des robots', '🎵', 'Il nous manque une voix. Et de l\'huile.'],
  ].map(([id, n, ic, t]) => ({ id, n, ic, t }));
  // Demandes : action comptée, quantités (petite, moyenne, grande), texte.
  const jobs = [
    { k: 'level', g: [25, 80, 250], t: 'Acheter {n} niveaux' }, { k: 'up', g: [2, 4, 8], t: 'Acheter {n} améliorations' }, { k: 'run', g: [10, 25, 60], t: 'Lancer {n} tâches à la main' }, { k: 'event', g: [1, 3, 6], t: 'Saisir {n} évènement{s}' }, { k: 'cargo', g: [2, 5, 10], t: 'Toucher {n} cargaisons', isles: 2 }, { k: 'task', g: [200, 800, 3000], t: 'Terminer {n} tâches' },
  ];
  const sizes = [{ n: 'Petit contrat', r: 3 }, { n: 'Contrat', r: 8 }, { n: 'Grand contrat', r: 20 }]; // minutes de gains
  // Concours d'annotation : une question, et des images étiquetées. Lettres : a animal, v vole, m se mange, r roule, c chat, e vit dans l'eau, p plante.
  const ask = [['a', 'Est-ce un animal ?'], ['v', 'Est-ce que ça vole ?'], ['m', 'Est-ce que ça se mange ?'], ['r', 'Est-ce que ça roule ?'], ['e', 'Est-ce que ça vit dans l\'eau ?'], ['c', 'Est-ce un chat ?'], ['p', 'Est-ce que ça pousse ?']];
  const pics = '🐱ac 😺ac 🐈ac 🐶a 🦊a 🐭a 🐸a 🐢a 🦁a 🐼a 🐦av 🦅av 🦉av 🦆av 🐝av 🦋av ✈️v 🚁v 🎈v 🛸v 🚗r 🚌r 🚲r 🛴r 🚜r 🛹r 🍎mp 🍌mp 🍓mp 🥕mp 🍄mp 🍕m 🍰m 🍪m 🧀m 🥐m 🐟ae 🐙ae 🐳ae 🦈ae 🦀ae 🐡ae 🌵p 🌳p 🌻p 🌹p 🌱p 🎩 📷 ⏰ 🔑 ☂️ 🧦 📚 🎸 🪑'.split(' ').map(x => { const m = x.match(/^(.*?)([a-z]*)$/u); return [m[1], m[2]]; });
  // Robots compagnons : id, nom, métier, phrase, condition (même mesure que les objectifs), effet { mul gains, spd vitesse, cargo cargaisons, quiz concours, research percées }, forme [corps, chapeau], couleur.
  const bots = [
    ['pip', 'Pip', 'stagiaire', 'J\'ai rangé le café par ordre alphabétique.', 'lv:ann', 25, { spd: 0.05 }, [0, 0], '#6fc2ff', 'Annotateurs au niveau 25'],
    ['bou', 'Boulon', 'mécano', 'Si ça grince, c\'est que ça vit.', 'best', 100, { mul: 0.08 }, [1, 0], '#f0a040', 'Une activité au niveau 100'],
    ['cha', 'Miaou 3000', 'chat de bureau', 'Bip. Ronron. Bip.', 'quiz', 15, { quiz: 0.5 }, [0, 4], '#ff9fb5', '15 bonnes réponses au concours'],
    ['tof', 'Toffee', 'chef cuisinier', 'La recette est secrète. Même pour moi.', 'friends', 3, { mul: 0.1 }, [2, 2], '#e9b67a', '3 habitants aidés'],
    ['pro', 'Professeur Zut', 'chercheur', 'Eurêka ! Ah non. Ah si !', 'rd', 5, { research: 1 }, [1, 5], '#9a7cf0', '5 recherches terminées'],
    ['cap', 'Capitaine Écrou', 'pilote', 'Attachez vos boulons.', 'isles', 3, { cargo: 0.5 }, [1, 1], '#3f8fd0', '3 îles sur un même monde'],
    ['cla', 'Clafoutis', 'clown', 'Mon nez clignote quand je mens. Mon nez clignote.', 'contracts', 5, { mul: 0.12 }, [0, 3], '#ff6f61', '5 contrats livrés'],
    ['rou', 'Rouille', 'robot martien', 'J\'ai du sable partout. PARTOUT.', 'gr:M', 5, { mul: 0.15 }, [2, 0], '#d0603a', 'Grade 5 sur Mars'],
    ['gla', 'Glaçon', 'plongeur', 'L\'eau est bonne. Moins cent soixante, mais bonne.', 'gr:G', 5, { mul: 0.15 }, [0, 1], '#8fe0f0', 'Grade 5 sur Ganymède'],
    ['her', 'Héros', 'pompier', 'Le monstre avait surtout besoin d\'un câlin.', 'cats', 5, { spd: 0.1 }, [1, 3], '#e23b3b', '5 catastrophes repoussées'],
    ['sol', 'Tournesol', 'veilleur du Soleil', 'Je le regarde pour vous. Ne regardez pas.', 'gr:D', 10, { mul: 0.25 }, [2, 5], '#ffd23f', 'Sphère de Dyson refermée'],
    ['nui', 'Petite Nuit', 'gardienne du trou noir', 'Il fait sombre, mais on est ensemble.', 'hole', 5, { mul: 0.4 }, [0, 5], '#4a3f8f', 'Trou noir apprivoisé'],
  ].map(([id, n, job, q, m, v, x, f, col, how]) => ({ id, n, job, q, m, v, x, f, col, how }));
  // Styles de la ville : gagnés en avançant dans le carnet de route. [id, nom, objectifs encaissés]
  const styles = [['', 'D\'origine', 0], ['pastel', 'Pastel', 6], ['bois', 'Jouets en bois', 12], ['neon', 'Néon', 20], ['glace', 'Cristal', 28], ['or', 'Tout en or', 36]].map(([id, n, v]) => ({ id, n, v }));
  // Défis de départ : une contrainte pour toute une startup, un but, un bonus gardé pour toujours.
  const runs = [
    { id: 'sobre', n: 'Garage sobre', d: 'Sans acheter une seule amélioration', goal: 1e6, x: 0.15, ic: 'leaf' }, { id: 'lent', n: 'Dimanche éternel', d: 'Tâches deux fois plus lentes', goal: 1e9, x: 0.15, ic: 'moon' }, { id: 'cher', n: 'Tout au prix fort', d: 'Niveaux trois fois plus chers', goal: 1e11, x: 0.2, ic: 'tag' },
    { id: 'main', n: 'À la main', d: 'Rien ne se lance tout seul', goal: 1e8, x: 0.2, ic: 'man' }, { id: 'petit', n: 'Petite équipe', d: 'Cinq activités au plus', goal: 1e10, x: 0.25, ic: 'robot' }, { id: 'dix', n: 'Vaches maigres', d: 'Gains divisés par dix', goal: 1e12, x: 0.3, ic: 'chart' },
  ];
  // Album : les moments photographiés [id, titre, légende, mesure, valeur]
  const moments = [
    ['garage', 'Les premières équipes', 'Quelques bureaux, beaucoup de câbles et une idée.', 'levels', 30], ['iles', 'Une deuxième île', 'La première commençait à déborder.', 'isles', 2], ['vente', 'La première revente', 'On garde la réputation, on rend les clés.', 'pres', 1], ['agi', 'Le point de non-retour', 'Personne n\'est revenu en arrière. Personne n\'a essayé.', 'agi', 1],
    ['mars', 'Premiers pas sur Mars', 'Il y a du sable partout, et c\'est magnifique.', 'open:M', 1], ['marsfin', 'Mars, chez nous', 'Dix grands chantiers plus tard, il y a des fleurs.', 'gr:M', 10], ['gan', 'Arrivée sur Ganymède', 'La glace, le silence, et une base allumée.', 'open:G', 1], ['ganfin', 'L\'océan de Ganymède', 'La glace a fondu, juste assez.', 'gr:G', 10],
    ['ssa', 'La station solaire', 'À une distance raisonnable du Soleil. Presque.', 'open:D', 1], ['dyson', 'La sphère de Dyson', 'Toute la lumière du Soleil, et pas une ampoule oubliée.', 'gr:D', 10], ['etoile', 'Une deuxième étoile', 'On a frappé avant d\'entrer.', 'stars', 1], ['trou', 'Le trou noir apprivoisé', 'Il avait surtout besoin de compagnie.', 'hole', 5], ['univers', 'Un nouvel univers', 'Quelque part, dans un garage, un ordinateur s\'allume.', 'uni', 1],
  ].map(([id, n, t, m, v]) => ({ id, n, t, m, v }));
  // Portraits de patron : [titre, texte, mesure, valeur « typique » qui sert à comparer]
  const profiles = [['Bâtisseur tranquille', 'Une brique, puis une autre. Et à la fin, un continent.', 'mon', 8], ['Maire au grand cœur', 'Vos habitants ont votre numéro. Ils s\'en servent.', 'friends', 6], ['Dompteur de monstres', 'Les catastrophes vérifient votre agenda avant de venir.', 'cats', 6], ['Serial fondateur', 'Vous revendez les startups plus vite que d\'autres les nomment.', 'pres', 12], ['Œil de lynx', 'Aucun chat ne vous échappe, même déguisé en cookie.', 'quiz', 22], ['Savant pressé', 'Vous avez une théorie. Elle est déjà en production.', 'rd', 9], ['Explorateur d\'étoiles', 'La Terre est très bien. Vous étiez juste curieux.', 'stars', 5], ['Commercial en or', 'Vous avez vendu du sable à Mars.', 'contracts', 15]].map(([n, t, m, v]) => ({ n, t, m, v }));
  // Musée de l'IA : des faits réels, dans l'ordre du temps [année, titre, texte, dessin]
  const museum = [
    [1843, 'Le programme d\'Ada Lovelace', 'Dans ses notes sur la machine analytique de Babbage, Ada Lovelace décrit pas à pas un calcul destiné à une machine. Elle imagine aussi qu\'une telle machine pourrait un jour composer de la musique.', '📜'],
    [1950, 'La question de Turing', 'Alan Turing demande si une machine peut penser. Comme la question est trop floue, il la remplace par un jeu : peut-on deviner, en discutant par écrit, qui est la machine ?', '❓'],
    [1956, 'L\'été de Dartmouth', 'Une poignée de chercheurs se réunit au Dartmouth College, aux États-Unis. C\'est pour cette rencontre que John McCarthy et ses collègues emploient l\'expression « intelligence artificielle ».', '🏫'],
    [1958, 'Le perceptron', 'Frank Rosenblatt présente un réseau qui apprend à reconnaître des motifs simples à partir d\'exemples. C\'est un lointain ancêtre des réseaux de neurones d\'aujourd\'hui.', '🧠'],
    [1966, 'ELIZA', 'Le programme de Joseph Weizenbaum imite une thérapeute en renvoyant les phrases sous forme de questions. Des utilisateurs lui confient de vrais soucis, ce qui inquiète son auteur.', '🛋️'],
    [1966, 'Shakey se met en route', 'À Stanford commence le projet Shakey, un robot à roulettes qui observe la pièce, fait un plan, puis pousse des blocs. Il tremble en avançant, d\'où son nom.', '🤖'],
    [1986, 'Apprendre de ses erreurs', 'David Rumelhart, Geoffrey Hinton et Ronald Williams montrent comment la rétropropagation aide un réseau à corriger ses couches cachées. L\'idée sert encore tous les jours.', '🔁'],
    [1989, 'Lire des codes postaux', 'Aux Bell Labs, l\'équipe de Yann LeCun entraîne un réseau à reconnaître des chiffres écrits à la main sur du courrier.', '✉️'],
    [1997, 'Deep Blue bat Kasparov', 'L\'ordinateur d\'IBM gagne un match en six parties contre le champion du monde d\'échecs en titre.', '♟️'],
    [2011, 'Watson joue à Jeopardy!', 'Un système d\'IBM bat deux des meilleurs champions du jeu télévisé américain, avec des questions pleines de jeux de mots.', '📺'],
    [2012, 'AlexNet', 'Un réseau profond, entraîné sur deux cartes graphiques, gagne largement un concours de reconnaissance d\'images. Beaucoup de chercheurs changent de sujet dans l\'année.', '🖼️'],
    [2014, 'Le faussaire et l\'expert', 'Ian Goodfellow et ses collègues opposent deux réseaux : l\'un fabrique de fausses images, l\'autre essaie de les repérer. Ils progressent ensemble.', '🎭'],
    [2016, 'AlphaGo et Lee Sedol', 'Le programme de DeepMind gagne quatre parties à une contre l\'un des plus grands joueurs de go. Le coup 37 de la deuxième partie étonne les commentateurs.', '⚫'],
    [2017, 'Le Transformer', 'Huit auteurs publient « Attention Is All You Need ». L\'architecture qu\'ils décrivent est à la base de la plupart des grands modèles de langage.', '⚡'],
    [2020, 'Apprendre en rêvant', 'DreamerV2, de Danijar Hafner et ses collègues, apprend d\'abord comment le monde réagit, puis s\'entraîne dans ce monde imaginé. Il joue ainsi à 55 jeux Atari au niveau des humains. Pip s\'en inspire à chaque sieste.', '💤'],
    [2020, 'AlphaFold et les protéines', 'AlphaFold 2 prédit la forme de nombreuses protéines avec une précision proche de celle des expériences. En 2024, ce travail vaut à deux de ses auteurs une part du prix Nobel de chimie.', '🧬'],
    [2022, 'Tout le monde discute', 'ChatGPT ouvre au public le 30 novembre. En quelques semaines, parler à un modèle de langage devient banal.', '💬'],
  ].map(([y, n, t, ic]) => ({ y, n, t, ic }));
  // Équipe de nuit : ce qu'elle fait pendant l'absence
  const nights = [['coffre', 'Garde du coffre', 'Le coffre tient une fois et demie plus longtemps', 'box'], ['labo', 'Nuit au labo', 'Recherches, chantiers et voyages 25 % plus rapides pendant votre absence', 'flask'], ['quai', 'Quart sur les quais', 'Une cargaison de plus par heure d\'absence, six au plus', 'ship']].map(([id, n, d, ic]) => ({ id, n, d, ic }));
  const API = { museum, nights, moments, profiles, bots, styles, runs, goals, clients, jobs, sizes, ask, pics }; if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.CARNET = API;
})(typeof window !== 'undefined' ? window : globalThis);
