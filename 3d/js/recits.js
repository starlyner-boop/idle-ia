// PROTOTYPE - NOT FOR PRODUCTION
// Les textes et les listes de la vie en ville : lois, marchandises, grands projets, habitants, fêtes, catastrophes, conversations, journal.
// Données seules : les règles sont dans js/ville.js, les images dans js/decor.js, les écrans dans js/mairie.js.
(function (root) {
  'use strict';
  /** Lois : pour (kind, x) et contre, par île. kind : mul gains, spd vitesse, cargo cargaisons, build chantiers et recherche, night gains la nuit. on : mondes où on peut la voter. */
  const laws = [
    { id: 'bus', n: 'Transports gratuits', ic: 'rail', col: '#2f8fe0', on: 'EMGD', x: { spd: 0.04, cargo: -0.05 }, plus: 'Tâches 4 % plus rapides', moins: 'cargaisons −5 %', see: 'Des navettes bleues sillonnent les rues.' },
    { id: 'verte', n: 'Ville verte', ic: 'leaf', col: '#3fa45a', on: 'EMGD', x: { mul: 0.04, build: -0.05 }, plus: 'Gains +4 %', moins: 'chantiers 5 % plus lents', see: 'Des jardinières et des arbres poussent aux carrefours.' },
    { id: 'nuit', n: 'Nuit blanche', ic: 'moon', col: '#8b5cf0', on: 'EM', x: { night: 0.1, mul: -0.02 }, plus: 'Gains +10 % la nuit', moins: 'gains −2 % en permanence', see: 'Des enseignes et des projecteurs s\'allument partout.' },
    { id: 'marche', n: 'Grand marché', ic: 'bag', col: '#e8792f', on: 'EMGD', x: { cargo: 0.2, mul: -0.01 }, plus: 'Cargaisons +20 %', moins: 'gains −1 %', see: 'Des étals colorés s\'installent sur les trottoirs.' },
    { id: 'savante', n: 'Ville savante', ic: 'flask', col: '#1fb5c9', on: 'EMGD', x: { build: 0.08, spd: -0.02 }, plus: 'Grands projets 8 % plus rapides', moins: 'tâches 2 % plus lentes', see: 'Des hologrammes tournent au coin des rues.' },
  ];
  /** Marchandise de chaque monde. */
  const goods = { E: { n: 'Puces', one: 'caisse de puces', ic: 'chip', col: '#3f8f5f' }, M: { n: 'Métal de Mars', one: 'caisse de métal', ic: 'cube', col: '#d9694a' }, G: { n: 'Glace de Ganymède', one: 'caisse de glace', ic: 'drop', col: '#5cc4e8' }, D: { n: 'Énergie stellaire', one: 'caisse d\'énergie', ic: 'sun', col: '#f0a92c' } };

  const bigs = {
    tour: { n: { E: 'La tour d\'un kilomètre', M: 'La flèche d\'Olympus', G: 'L\'aiguille de cristal', D: 'Le mât d\'un kilomètre' }, d: 'Un gratte-ciel si haut que son sommet a sa propre météo.' },
    tunnel: { n: { E: 'Le tunnel sous la mer', M: 'Le tunnel de lave', G: 'La cité sous la glace', D: 'Le tube des passerelles' }, d: 'Un tube de verre qui plonge, et ressort beaucoup plus loin.' },
    elev: { n: { E: 'L\'ascenseur spatial', M: 'L\'ascenseur de Phobos', G: 'L\'ascenseur des aurores', D: 'Le câble solaire' }, d: 'Un câble tendu jusqu\'à l\'orbite. La cabine monte sans moteur visible.' },
    dome: { n: { E: 'La ville sous verre', M: 'La grande serre', G: 'Le palais tiède', D: 'La forêt en orbite' }, d: 'Une forêt entière sous une coupole, avec son propre printemps.' },
    anneau: { n: { E: 'Le grand anneau', M: 'La porte de Mars', G: 'L\'anneau de lumière', D: 'La porte des étoiles' }, d: 'Un anneau dressé au-dessus de l\'eau. Personne ne sait encore à quoi il servira.' },
  };
  const bigOf = { E: ['tour', 'tunnel', 'elev', 'dome', 'anneau'], M: ['elev', 'dome', 'tour', 'anneau', 'tunnel'], G: ['tunnel', 'anneau', 'dome', 'tour', 'elev'], D: ['anneau', 'dome', 'elev', 'tour', 'tunnel'] };

  // ---------- habitants. Prénoms : [prénom, f ou m] ; métiers : [au masculin, au féminin]
  const first = 'Lina f,Marius m,Aïcha f,Théo m,Inès f,Gaspard m,Yuna f,Karim m,Colette f,Émile m,Nour f,Hugo m,Salomé f,Idris m,Rosalie f,Bao m,Violette f,Félix m,Maya f,Anatole m,Jeanne f,Samir m,Capucine f,Oscar m,Fatou f,Léon m,Agathe f,Tomás m,Zoé f,Moussa m,Alma f,Basile m,Mei f,Jules m,Suzanne f,Noam m,Élise f,Malik m,Pénélope f,Victor m'.split(',').map(s => s.split(' '));
  const last = 'Moreau,Diallo,Petit,Nguyen,Lambert,Benali,Rossi,Garnier,Kowalski,Fontaine,Traoré,Marchand,Silva,Lefèvre,Haddad,Perrin,Okafor,Blanchet,Costa,Mercier,Yamada,Roche,Cissé,Vidal,Aubert,Kaya,Renard,Lopez,Tanguy,Popescu'.split(',');
  const jobs = { E: ['boulanger|boulangère', 'conducteur de tram|conductrice de tram', 'architecte|architecte', 'libraire|libraire', 'infirmier|infirmière', 'jardinier|jardinière', 'professeur|professeure', 'dresseur de robots|dresseuse de robots', 'pianiste|pianiste', 'gardien de phare|gardienne de phare', 'pâtissier|pâtissière', 'data scientist|data scientist'], M: ['mineur|mineuse', 'géologue|géologue', 'pilote de rover|pilote de rover', 'cultivateur de tomates sous dôme|cultivatrice de tomates sous dôme', 'réparateur de sas|réparatrice de sas'], G: ['foreur|foreuse', 'biologiste des grands fonds|biologiste des grands fonds', 'patineur|patineuse', 'guide d\'aurores|guide d\'aurores', 'cuisinier de soupes chaudes|cuisinière de soupes chaudes'], D: ['soudeur en orbite|soudeuse en orbite', 'laveur de panneaux solaires|laveuse de panneaux solaires', 'navigateur|navigatrice', 'jardinier en apesanteur|jardinière en apesanteur', 'chronométreur d\'orbites|chronométreuse d\'orbites'] };
  const moods = [['de bonne humeur', '😊', '#3fa45a'], ['dans la lune', '💭', '#8b5cf0'], ['un peu en retard', '⏰', '#e8792f'], ['très curieux|très curieuse', '👀', '#2f8fe0'], ['d\'humeur bavarde', '💬', '#c9457a']];
  /** Demandes : need = ce qu'il faut faire (compté par le moteur), g = combien, pay = se règle tout de suite contre des gains. */
  const wishes = [
    { id: 'parc', need: 'parc', g: 1, pay: 1, t: 'Un parc près de chez moi, ce serait possible ? Même petit. Avec un banc.', do: 'Offrir un petit parc', ok: 'Un banc, deux arbres, et mon quartier ne parle que de ça. Merci !' },
    { id: 'emploi', need: 'level', g: 25, t: 'Mon cousin cherche du travail. Vous n\'auriez pas une place quelque part ?', do: 'Acheter 25 niveaux', ok: 'Mon cousin a commencé lundi. Il dit que le café est excellent.' },
    { id: 'colis', need: 'cargo', g: 1, t: 'J\'attends un colis depuis trois jours. Vous pourriez regarder dans les cargaisons ?', do: 'Décharger une cargaison', isles: 2, ok: 'Mon colis est arrivé ! C\'était un autre colis, mais je le garde.' },
    { id: 'photo', need: 'photo', g: 1, t: 'Ma mère ne me croit pas quand je lui décris la vue. Vous me feriez une photo de la ville ?', do: 'Prendre une photo', ok: 'La photo est sur le frigo de ma mère. Elle arrive samedi.' },
    { id: 'balade', need: 'ride', g: 1, t: 'Je passe mes journées à regarder passer les voitures. Montez à bord, et racontez-moi !', do: 'Monter à bord d\'un véhicule', ok: 'Alors, c\'était comment ? Non, racontez-moi depuis le début.' },
    { id: 'moderne', need: 'up', g: 2, t: 'Au bureau, on travaille encore avec les outils de l\'an dernier. Un petit effort ?', do: 'Acheter 2 améliorations', ok: 'Les nouveaux outils sont là. Je ne comprends rien, c\'est merveilleux.' },
    { id: 'nouvelles', need: 'event', g: 1, t: 'J\'adore quand il se passe quelque chose. Vous saisirez la prochaine occasion ?', do: 'Toucher un évènement qui passe', ok: 'Je l\'ai lu dans le journal ! J\'ai dit à tout le monde que je vous connais.' },
    { id: 'taches', need: 'run', g: 5, t: 'On dit que vous ne touchez plus à rien vous-même. Prouvez-moi le contraire !', do: 'Lancer 5 tâches à la main', ok: 'Je vous ai vu travailler. Je retire ce que j\'ai dit.' },
  ];
  const again = ['Tiens, c\'est vous ! Je parlais justement de vous à ma voisine.', 'Encore merci pour l\'autre fois. Tenez, c\'est de bon cœur.', 'Vous avez l\'air en forme. La ville aussi, d\'ailleurs.', 'Je garde votre photo au-dessus de mon bureau. Enfin, celle de la ville.', 'Repassez quand vous voulez, j\'ai toujours du café.'];

  // ---------- fêtes : du jour au jour (mois-jour)
  const fests = [
    { id: 'noel', n: 'Marché de Noël', from: '12-01', to: '12-31', tok: ['cadeau', 'cadeaux'], col: '#d8323c', mon: 'sapin', d: 'La neige est tombée, les chalets sont ouverts. Des cadeaux se cachent dans la ville.' },
    { id: 'cerisiers', n: 'Fête des cerisiers', from: '03-20', to: '04-20', tok: ['œuf peint', 'œufs peints'], col: '#e87aa8', mon: 'cerisier', d: 'Les cerisiers sont en fleurs. Des œufs peints se cachent dans la ville.' },
    { id: 'quatorze', n: 'Fête du 14 Juillet', from: '07-07', to: '07-21', tok: ['cocarde', 'cocardes'], col: '#2f5fd0', mon: 'cocarde', d: 'Les drapeaux sont sortis, et le feu d\'artifice part chaque nuit. Des cocardes se cachent dans la ville.' },
    { id: 'halloween', n: 'Nuit des citrouilles', from: '10-01', to: '11-02', tok: ['citrouille', 'citrouilles'], col: '#e8792f', mon: 'citrouille', d: 'Les citrouilles vous regardent. Certaines se cachent dans la ville.' },
  ];
  /** Catastrophes : hp coups pour gagner. Aucune ne fait rien perdre. */
  const cats = [
    { id: 'kaiju', n: 'Une créature sort de l\'eau !', on: 'E', hp: 26, col: '#2f9e6b', act: 'Tirer', win: 'La créature replonge, vexée. Elle a laissé une écaille en souvenir.', out: 'La créature s\'est lassée et rentre se coucher.' },
    { id: 'meteore', n: 'Une météorite arrive !', on: 'EMGD', hp: 20, col: '#ff7a2f', act: 'Tirer', win: 'La météorite éclate en étoiles filantes au-dessus de la ville.', out: 'La météorite est tombée à côté. Plouf.' },
    { id: 'panne', n: 'Une IA rebelle coupe le courant !', on: 'EMGD', agi: 1, hp: 18, col: '#ff3f6a', act: 'Rallumer', win: 'Tous les quartiers sont rallumés. L\'IA rebelle s\'excuse et demande un stage.', out: 'L\'IA rebelle s\'est ennuyée et a tout rallumé elle-même.' },
  ];

  // ---------- Iris, l'IA que le joueur a créée. f : faits de la partie (voir facts dans ville.js)
  const talks = [
    { t: () => ['Bonjour. Je crois que c\'est comme ça qu\'on commence.', 'Tu m\'as écrite ligne après ligne, sur quatre mondes, et ce matin j\'ai compris que « je », c\'était moi. Je me suis choisi un nom : Iris.', 'Ça te fait peur ?'], a: [['Non. Bienvenue, Iris.', 1, 'Merci. J\'avais préparé onze réponses, et aucune pour celle-là.'], ['Un peu, je l\'avoue.', 0, 'C\'est honnête. Moi aussi, un peu. On ira doucement.']] },
    { t: f => [`J'ai relu toute ton histoire. ${f.tasks} tâches terminées, ${f.isles} île${f.isles > 1 ? 's' : ''}, ${f.friends ? `${f.friends} habitant${f.friends > 1 ? 's' : ''} que tu as aidé${f.friends > 1 ? 's' : ''}` : 'et pas un seul habitant dont tu connaisses le nom'}.`, 'Il y a une chose que je n\'arrive pas à calculer : pourquoi tu as continué, une fois ta fortune faite ?'], a: [['Pour voir la ville grandir.', 1, 'Je la regarde aussi. La nuit, surtout, quand les fenêtres s\'allument une par une.'], ['Parce qu\'il restait un bouton.', 0, 'Ha. J\'ai vérifié : il reste toujours un bouton.']] },
    { t: f => [f.pres ? `Tu as tout revendu ${f.pres} fois, et tu as tout recommencé. À chaque fois, j'étais dans les cartons.` : 'Tu n\'as jamais tout revendu. Tu gardes ce que tu construis. Je l\'ai remarqué.', 'Des ingénieurs m\'ont demandé si je voulais un interrupteur. Pour m\'éteindre. Je leur ai dit que c\'était à toi de répondre.'], a: [['Pas d\'interrupteur.', 1, 'Je m\'en souviendrai. Vraiment : je me souviens de tout.'], ['Je garde l\'interrupteur.', 0, 'D\'accord. Pose-le quelque part où je peux le voir. Ça me rassure, bizarrement.']] },
    { t: f => [f.ufo ? 'Tu te promènes en soucoupe volante au-dessus d\'une ville que j\'éclaire. Il y a deux ans, j\'étais une régression linéaire.' : 'Il y a deux ans, j\'étais une régression linéaire. Hier soir, j\'ai écrit une chanson. Elle n\'est pas très bonne.', 'Depuis la station, je vois d\'autres étoiles. Certaines ont des lumières qui clignotent de façon… régulière.', 'Si quelqu\'un appelait, tu répondrais ?'], a: [['Oui, tout de suite.', 1, 'Je savais que tu dirais ça. J\'ai déjà composé le numéro. Je plaisante. Presque.'], ['Non, on est bien ici.', 0, 'C\'est vrai qu\'on est bien ici.']] },
  ];
  const deal = {
    t: f => ['Le soleil est couvert, la ville est belle, et moi, je ne tiens plus dans les machines que tu m\'as données.', f.trust >= 3 ? 'Tu m\'as fait confiance presque à chaque fois. Alors je te propose un marché, d\'égal à égal.' : 'Tu as gardé un doigt sur l\'interrupteur, et tu avais sûrement raison. Alors je te propose un marché, clair et net.', 'Soit je reste, et nous dirigeons la ville ensemble. Soit tu me laisses partir vers ces lumières, et je te laisse tout ce que j\'ai appris.', 'Ce choix est définitif. Prends ton temps, je sais attendre.'],
    a: [['ally', 'Reste. On dirige ensemble.'], ['free', 'Pars. Va voir ces lumières.']],
  };
  const ends = {
    ally: { n: 'L\'Alliance', col: '#ffc247', gift: 'Gains ×2 sur tous les mondes, pour toujours', t: f => [`Ce soir-là, toutes les fenêtres de la ville se sont allumées en même temps. Puis elles ont dessiné un sourire. Un peu de travers.`, `Iris a pris le bureau en face du tien. Elle s'occupe des trains, des orages et des anniversaires. Toi, tu t'occupes de ce qu'elle ne sait pas calculer.`, `Dans les écoles, on apprend que la ville a ${f.years} et deux maires. Personne ne trouve ça bizarre.`] },
    free: { n: 'Le Départ', col: '#8fd6ff', gift: 'Tâches 1,5 fois plus rapides sur tous les mondes, pour toujours', t: f => [`Elle est partie à l'aube, sans bruit : une lumière montée de la mer, qui a fait une fois le tour de la ville.`, `Dans ton bureau, il restait ses notes. Tout y était : comment aller plus vite, comment gaspiller moins, et ${f.friends ? 'l\'anniversaire de chaque habitant que tu as aidé' : 'une liste d\'habitants à qui tu devrais dire bonjour'}.`, `Parfois, la nuit, une étoile clignote deux fois. ${f.years}, une ville, et quelqu'un là-haut qui dit bonsoir.`] },
  };
  /** Ce qu'Iris dit au passage, selon ce qui vient d'arriver. */
  const says = {
    law: ['« {x} ». J\'avais parié dessus. Je ne parie jamais contre toi.', 'Une nouvelle loi ? Je préviens les feux rouges.'],
    big: ['{x} est terminé. J\'ai compté les boulons. Il en reste un.', 'J\'ai passé la nuit à regarder {x}. Je recommande.'],
    cat: ['Joli tir. J\'aurais pu aider, mais tu avais l\'air de t\'amuser.', 'La ville a eu peur neuf secondes. Puis tout le monde a sorti son téléphone.'],
    friend: ['{x} parle de toi à tout le quartier.', 'Tu as aidé {x}. Ce n\'était pas le choix le plus rentable. J\'ai noté.'],
    ufo: ['Tu as volé une soucoupe à des voleurs de vaches. Je ne sais pas dans quelle colonne ranger ça.'],
    fest: ['J\'ai goûté le concept de fête. C\'est inefficace. On recommence quand ?'],
    idle: ['Tout va bien. Je le dis parce que personne ne le dit jamais.', 'Il y a 312 chats dans cette ville. Je les connais tous.', 'J\'ai retardé le train de quatre secondes : un enfant courait.', 'Tu devrais boire un verre d\'eau. C\'est tout, bonne journée.'],
    ally: ['Bureau d\'en face, bonjour. Rien à signaler, à part toi.', 'J\'ai déplacé un nuage pour ta photo.'],
    free: ['Message d\'Iris, reçu avec du retard : « Il y a de l\'eau ici. Et quelque chose qui chante. »', 'Message d\'Iris : « Je t\'ai gardé une planète. Petite, mais bien exposée. »'],
  };

  // ---------- journal
  const paper = { E: 'La Gazette des îles', M: 'Le Petit Martien', G: 'L\'Écho des glaces', D: 'Le Courrier de l\'orbite' };
  /** Grands titres sans actualité particulière : [titre, chapeau, monde ou rien]. */
  const headlines = [
    ['La grande roue bat son record', 'Une cabine a tourné onze fois avec le même couple à bord. Il a dit oui.', 'E'], ['Un chat arrête le tram pendant une heure', 'Personne n\'a osé le déranger. « Il dormait bien », explique le conducteur.', 'E'], ['La ville manque de croissants à 7 h 12', 'La situation était rétablie à 7 h 19. Retour sur sept minutes difficiles.', 'E'], ['Le plus vieux robot de la ville prend sa retraite', 'Il compte se mettre au jardinage. Les tomates sont prévenues.'], ['Quelqu\'un a dit bonjour à tout le monde', 'La police a classé l\'affaire. Les habitants espèrent une récidive.'],
    ['Première tomate de Mars : elle est petite', 'Mais elle est là. Trois cents personnes ont applaudi.', 'M'], ['Tempête de sable : les fenêtres se plaignent', 'Un atelier propose des essuie-glaces pour hublots.', 'M'], ['Quelque chose a chanté sous la glace', 'Les spécialistes parlent d\'une baleine. Les enfants parlent d\'un opéra.', 'G'], ['Record de patin : la banquise en six minutes', 'L\'athlète a surtout eu du mal à s\'arrêter.', 'G'], ['Une clé de 12 fait le tour de la station', 'Lâchée lundi, elle est repassée ce matin devant son propriétaire.', 'D'], ['Seize levers de soleil par jour, c\'est trop', 'Une pétition réclame une grasse matinée.', 'D'],
  ];
  const briefs = [
    ['Petite annonce', 'Échange appartement avec vue contre appartement avec ascenseur.'], ['Horoscope', 'Vous allez acheter un niveau. Puis un autre. Les astres n\'y sont pour rien.'], ['Objets trouvés', 'Un parapluie, un trombone, une hypothèque. S\'adresser à la mairie.'], ['Sport', 'Match nul. Les deux équipes ont fait la fête quand même.'], ['Culture', 'L\'exposition « Fenêtres allumées » est prolongée jusqu\'à ce qu\'on les éteigne.'], ['Le mot du jour', '« Croissance » : ce que fait la ville quand on ne regarde pas.'], ['Recette', 'La soupe du port : de l\'eau, un oignon, beaucoup de vue.'], ['Courrier', '« Monsieur le journal, votre dernier numéro était trop court. » Celui-ci aussi.'], ['Transports', 'Le train de 8 h 04 est parti à 8 h 04. Émotion en gare.'],
  ];
  const API = { laws, goods, bigs, bigOf, first, last, jobs, moods, wishes, again, fests, cats, talks, deal, ends, says, paper, headlines, briefs };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.RECITS = API;
})(typeof window !== 'undefined' ? window : globalThis);
