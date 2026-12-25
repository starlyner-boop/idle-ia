// PROTOTYPE - NOT FOR PRODUCTION
// La une du journal : choisit un grand titre et trois brèves d'après ce qui s'est passé. Calcul pur : la mise en page est dans js/mairie.js.
(function (root) {
  'use strict';
  const pickBy = (L, n) => L[((n % L.length) + L.length) % L.length], key = s => { let h = 7; for (const c of s) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h; };
  /** Grand titre tiré d'un fait noté pendant le jeu : [titre, chapeau]. */
  const FACT = {
    big: x => [`${x} est terminé${/^(La|L'aiguille)/.test(x) ? 'e' : ''} !`, 'Des milliers d\'habitants sont venus voir la dernière poutre se poser. Certains campaient depuis la veille.'],
    end: x => [x === 'Le Départ' ? 'Iris est partie voir les étoiles' : 'La ville a maintenant deux têtes', x === 'Le Départ' ? 'L\'intelligence artificielle a quitté la ville à l\'aube. Elle a laissé un mot, et des notes très bien rangées.' : 'Iris reste, et partage le bureau de la mairie. Elle a choisi la plante verte.'],
    ufo: () => ['On a attrapé une soucoupe volante', 'Les vaches de la région ont été prévenues. Elles n\'ont pas souhaité commenter.'],
    cat: x => ({ 'Une créature sort de l\'eau !': ['La créature du port repart vexée', 'La ville s\'est défendue sans une égratignure. Le glacier, lui, a doublé son chiffre.'], 'Une météorite arrive !': ['La météorite finit en étoiles filantes', 'Tout le monde a fait un vœu. La mairie en a reçu une copie.'] }[x] || ['Le courant est revenu, l\'IA rebelle s\'excuse', 'Elle a été vue à l\'entrée du musée, à demander si elle pouvait aider.']),
    fest: x => [`${x} : la ville a tout trouvé`, 'Les douze objets cachés sont réunis. Un monument s\'élève déjà devant la mairie.'],
    law: x => [`« ${x} » : la loi change les rues`, 'Votée dans la matinée, visible dès l\'après-midi. Les avis sont partagés, les photos nombreuses.'],
    trade: () => ['Une nouvelle route relie deux mondes', 'Les premières caisses sont arrivées. L\'une d\'elles contenait un mot : « Bonjour de là-haut ».'],
    friend: x => [`${x} raconte : « La mairie a répondu, tout simplement »`, 'Un petit geste de la mairie fait le tour du quartier.'],
  };
  const ORDER = ['end', 'big', 'ufo', 'cat', 'fest', 'law', 'friend', 'trade'];
  /**
   * @param {{R:object, k:string, today:string, no:number, away:object|null, log:{t:number,ty:string,x:string}[], since:number, fest:object|null, weather:string, isle:string, friend:object|null, val:(n:number,k:string)=>string}} c
   * @returns {{paper:string, date:string, no:number, title:string, sub:string, caption:string, items:string[][]}}
   */
  function front(c) {
    const n = key(c.today + c.k + c.no), city = (c.away && c.away.city) || { big: [], crates: 0 }, L = c.log.filter(x => x.t >= c.since), top = city.big.length ? { ty: 'big', x: city.big[0].n } : ORDER.map(ty => L.filter(x => x.ty === ty && FACT[ty]).pop()).find(Boolean);
    const plain = c.R.headlines.filter(h => !h[2] || h[2] === c.k), head = top ? FACT[top.ty](top.x) : c.fest ? [`${c.fest.n} : c'est ouvert`, c.fest.d] : pickBy(plain, n), items = [];
    if (city.big.length > 1) items.push(['Chantiers', `Terminé aussi pendant la nuit : ${city.big.slice(1).map(b => b.n).join(', ')}.`]);
    if (city.crates > 0) items.push(['Commerce', `${city.crates} caisse${city.crates > 1 ? 's attendent' : ' attend'} sur les quais spatiaux. Passez à l'onglet Ville.`]);
    if (c.fest && top) items.push(['Fête', `${c.fest.n} : ${c.fest.tok[1]} à trouver dans les rues.`]);
    if (c.friend) items.push(['Carnet', `${c.friend.name} vous passe le bonjour, et garde du café au chaud.`]);
    if (c.weather) items.push(['Météo', { Pluie: 'Pluie sur les îles. Les parapluies sont de sortie, les canards aussi.', Orage: 'Orage annoncé. Restez au sec, regardez par la fenêtre.', Neige: 'Il neige. Trois bonshommes de neige ont déjà été recensés.', 'Tempête de sable': 'Tempête de sable. Fermez les sas, gardez vos chapeaux.', Aurore: 'Aurore visible toute la nuit. Entrée libre.' }[c.weather] || c.weather]);
    for (let i = 0; items.length < 3; i++) items.push(pickBy(c.R.briefs, n + i * 4 + 1));
    return { paper: c.R.paper[c.k], date: new Date(c.today + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), no: c.no, title: head[0], sub: head[1], caption: `${c.isle}, vue ce matin par notre photographe.`, items: items.slice(0, 3) };
  }
  const API = { front }; if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Journal = API;
})(typeof window !== 'undefined' ? window : globalThis);
