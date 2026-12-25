// PROTOTYPE - NOT FOR PRODUCTION
// Ce qui s'ouvre, et quand : le jeu commence avec un seul écran, le reste arrive une chose à la fois. Calcul pur ; ce qui a déjà été annoncé est dans S.y.vu.
(function (root) {
  'use strict';
  const levels = S => Object.values(S.lv).reduce((a, b) => a + b, 0), later = S => S.pres > 0 || S.fus > 0 || !!S.M;
  /** Dans l'ordre d'annonce : id, onglet à montrer, phrase de Pip, condition(S, e, T réglages). Une condition remplie le reste. */
  const LIST = [
    ['qty', '#qty', 'Trop de clics ? Achetez par 10, jusqu\'au prochain palier, ou tout d\'un coup.', (S, e, T) => later(S) || levels(S) >= T.openQty],
    ['shop', '#tShop', 'La Boutique est ouverte. Son premier outil fait travailler l\'équipe toute seule.', (S, e, T) => later(S) || S.up.length > 0 || S.life >= T.openShop],
    ['desk', '#tDesk', 'Nouveau : le Carnet. Vos objectifs, et des clients qui paient bien.', (S, e, T) => later(S) || S.y.goals.length >= T.openDesk],
    ['research', '#tShop', 'Nouveau : la Recherche, dans la Boutique. Elle avance même quand vous dormez.', S => later(S) || S.dir],
    ['city', '#tCity', 'Nouveau : la Ville. De grands projets à bâtir, et des habitants à rencontrer.', (S, e, T) => later(S) || S.rd.length >= T.openCity],
    ['voyages', '#tDesk', 'Nouveau : les Voyages, dans le Carnet. Une équipe part, et rapporte toujours quelque chose.', (S, e, T) => later(S) || S.rd.length >= T.openTrips],
    ['career', '#tCareer', 'Nouveau : la Carrière. Bientôt, vous pourrez revendre et repartir bien plus fort.', (S, e, T) => later(S) || S.total >= T.repFloor * T.openCareer],
    ['club', '#tShop', 'Nouveau : le Club, dans la Boutique. Il se paie en réputation, et tout y est gardé.', S => later(S) || S.pu.length > 0],
    ['trade', '#tCity', 'Nouveau : le Commerce, dans la Ville. Vos mondes peuvent s\'entraider.', (S, e) => e.city.pairs().length > 0],
  ].map(([id, at, t, ok]) => ({ id, at, t, ok })), BY = Object.fromEntries(LIST.map(o => [o.id, o]));

  /** @param {{S:()=>object, e:()=>object, TUNE:object, emit:Function}} io */
  function createOuvertures(io) {
    let wait = 0;
    const is = id => BY[id].ok(io.S(), io.e(), io.TUNE), seen = id => (io.S().y.vu || []).includes(id);
    /** Une fois par seconde : annonce au plus une nouveauté, puis laisse au joueur le temps de la regarder. */
    function check() {
      const y = io.S().y; if (!y.vu) { y.vu = LIST.filter(o => is(o.id)).map(o => o.id); return; } // ancienne partie : rien à annoncer
      if (wait > 0) { wait--; return; } const o = LIST.find(x => !y.vu.includes(x.id) && is(x.id)); if (!o) return; y.vu.push(o.id); wait = io.TUNE.openEvery; io.emit('open', { o });
    }
    /** Vrai si la rubrique est ouverte et déjà annoncée. */
    const shown = id => seen(id) && is(id);
    return { LIST, is, shown, check };
  }
  const API = { createOuvertures, IDS: LIST.map(o => o.id) }; if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Ouvertures = API;
})(typeof window !== 'undefined' ? window : globalThis);
