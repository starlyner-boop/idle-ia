// PROTOTYPE - NOT FOR PRODUCTION
// Le compte et la partie en ligne (Supabase). Aucune requête tant que la personne n'a pas demandé à se connecter.
(function (root) {
  'use strict';
  /** Phrases des erreurs que l'on sait expliquer. */
  const SAY = {
    invalid_credentials: 'E-mail ou mot de passe incorrect.', email_not_confirmed: 'Adresse pas encore confirmée : ouvrez le lien reçu par e-mail.', user_already_exists: 'Un compte existe déjà avec cette adresse. Connectez-vous.', email_exists: 'Un compte existe déjà avec cette adresse. Connectez-vous.',
    weak_password: 'Mot de passe trop simple : choisissez-en un plus long.', email_address_invalid: 'Cette adresse e-mail n\'est pas valable.', validation_failed: 'Vérifiez l\'adresse e-mail et le mot de passe.', email_address_not_authorized: 'Les inscriptions ne sont pas encore ouvertes.', signup_disabled: 'Les inscriptions ne sont pas encore ouvertes.', email_provider_disabled: 'Les inscriptions ne sont pas encore ouvertes.',
    over_email_send_rate_limit: 'Trop d\'inscriptions en ce moment. Réessayez dans une heure.', over_request_rate_limit: 'Trop d\'essais. Patientez quelques minutes.', offline: 'Pas de connexion internet. Votre partie reste gardée sur cet appareil.', session: 'Votre session a expiré. Reconnectez-vous.',
  };
  class CloudError extends Error { constructor(code, status) { super(SAY[code] || 'Le service ne répond pas comme prévu. Réessayez plus tard.'); this.code = code; this.status = status || 0; } }

  /**
   * Crée le client du compte.
   * @param {{url:string,key:string,store:{get:Function,set:Function,del:Function},fetch:Function,now?:Function,id?:Function,lock?:Function}} o
   */
  function createCloud(o) {
    const KEY = 'idle-ia-3d-compte', DEV = 'idle-ia-3d-appareil', now = o.now || Date.now, lock = o.lock || (f => f());
    const read = () => { try { return JSON.parse(o.store.get(KEY)) || null; } catch (e) { return null; } }, write = s => (s ? o.store.set(KEY, JSON.stringify(s)) : o.store.del(KEY));
    let device = o.store.get(DEV); if (!device) { device = o.id ? o.id() : crypto.randomUUID(); o.store.set(DEV, device); }

    async function call(path, { method = 'POST', body, token, keepalive } = {}) {
      let r; try { r = await o.fetch(o.url + path, { method, keepalive: !!keepalive, cache: 'no-store', headers: { apikey: o.key, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) }); } catch (e) { throw new CloudError('offline'); }
      const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null; } catch (e) { /* réponse sans JSON */ }
      if (!r.ok) throw new CloudError((d && (d.error_code || d.code)) || 'http', r.status); return d;
    }
    const keep = (d, old) => { const s = { access: d.access_token, refresh: d.refresh_token, exp: now() + (d.expires_in || 3600) * 1000, id: d.user.id, email: d.user.email, rev: old && old.id === d.user.id ? old.rev : 0, at: old && old.id === d.user.id ? old.at : 0 }; write(s); return s; };
    /** Jeton valable ; renouvelé cinq minutes avant la fin, par un seul onglet à la fois. */
    async function token() {
      const s = read(); if (!s) throw new CloudError('session'); if (s.exp - now() > 300000) return s.access;
      return lock(async () => {
        const c = read(); if (!c) throw new CloudError('session'); if (c.exp - now() > 300000) return c.access;
        try { return keep(await call('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: c.refresh } }), c).access; } catch (e) { if (e.status >= 400 && e.status < 500 && e.status !== 429) { write(null); throw new CloudError('session', e.status); } throw e; }
      });
    }
    const mark = (id, rev) => { const s = read(); if (s && s.id === id) write({ ...s, rev, at: now() }); };
    const api = {
      device, error: CloudError,
      /** Compte connecté sur cet appareil : {email, rev, at}, ou null. */
      get user() { const s = read(); return s && { id: s.id, email: s.email, rev: s.rev, at: s.at }; },
      /** Crée un compte. Renvoie faux si l'adresse doit d'abord être confirmée par e-mail. */
      async signUp(email, password) { const d = await call('/auth/v1/signup', { body: { email, password } }); if (!d || !d.access_token) return false; keep(d, null); return true; },
      async signIn(email, password) { keep(await call('/auth/v1/token?grant_type=password', { body: { email, password } }), null); return true; },
      /** Déconnecte cet appareil seulement. */
      async signOut() { const s = read(); write(null); if (s) try { await call('/auth/v1/logout?scope=local', { token: s.access }); } catch (e) { /* déjà déconnecté ici */ } },
      /** Lit la partie du compte : {data, rev, device, seen, updated_at}, ou null s'il n'y en a pas. */
      async pull() { const L = await call('/rest/v1/saves?select=data,rev,device,seen,updated_at', { method: 'GET', token: await token() }); return (L && L[0]) || null; },
      /** Envoie la partie. Renvoie faux si un autre appareil a enregistré entre-temps. force : remplace quoi qu'il arrive. */
      async push(data, { force = false, keepalive = false } = {}) {
        const s = read(); if (!s) throw new CloudError('session'); const rev = await call('/rest/v1/rpc/push_save', { token: keepalive ? s.access : await token(), keepalive, body: { p_data: data, p_rev: force ? null : s.rev, p_device: device, p_last: data.last } });
        if (rev === null) return false; mark(s.id, rev); return true;
      },
      /** Note que la partie de cet appareil est bien la version `rev` du compte. */
      adopt(rev) { const s = read(); if (s) mark(s.id, rev); },
      /** Vrai si le serveur range ce compte parmi les administrateurs. */
      async isAdmin() { const L = await call('/rest/v1/admins?select=user_id', { method: 'GET', token: await token() }); return !!(L && L.length); },
      /** Supprime le compte et sa partie en ligne. */
      async remove() { await call('/rest/v1/rpc/delete_account', { token: await token(), body: {} }); write(null); },
    };
    return api;
  }

  /**
   * Que faire quand on lit la partie du compte ?
   * 'push' : envoyer celle-ci ; 'load' : prendre celle du compte ; 'ask' : les deux ont avancé, demander.
   * @param {object|null} row partie du compte @param {{device:string,rev:number}} me @param {{last:number,life:number}} mine partie de cet appareil
   */
  function decide(row, me, mine) {
    if (!row) return 'push'; if (row.rev === me.rev || row.device === me.device) return 'push'; if (mine.life < 1) return 'load';
    const seen = Number((row.seen || {})[me.device]); return seen && mine.last - seen <= 15000 ? 'load' : 'ask'; // appareil jamais vu : toujours demander
  }
  /** Parties mises de côté, lues depuis leur texte. L'ancien format ne contenait qu'une partie. */
  function readKept(text) { let d = null; try { d = JSON.parse(text); } catch (e) { /* illisible */ } return Array.isArray(d) ? d.filter(x => x && x.data) : d && d.lv ? [{ at: +d.last || 0, data: d }] : []; }
  /** Ajoute une partie remplacée, la plus récente en premier. Une partie vide n'est pas gardée ; au-delà de max, la moins avancée des anciennes part. */
  function keepOld(list, data, at, max) {
    const life = x => +x.data.life || 0, out = list.filter(x => life(x) >= 1); if (!data || !((+data.life || 0) >= 1)) return out;
    out.unshift({ at, data }); while (out.length > max) { let low = 1; for (let i = 2; i < out.length; i++) if (life(out[i]) <= life(out[low])) low = i; out.splice(low, 1); } return out;
  }
  const pub = { createCloud, decide, readKept, keepOld }; if (typeof module !== 'undefined' && module.exports) module.exports = pub; else root.IdleCloud = pub;
})(typeof window !== 'undefined' ? window : globalThis);
