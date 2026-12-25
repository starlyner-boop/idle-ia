// PROTOTYPE - NOT FOR PRODUCTION
// Jeu hors connexion : le réseau d'abord, la dernière copie gardée si le réseau ne répond pas. Une seule copie par fichier, sans le numéro de version de l'adresse.
const CACHE = 'idle-ia-3d-fichiers', bare = u => { const x = new URL(u, self.registration.scope); x.search = x.hash = ''; if (x.pathname.endsWith('/')) x.pathname += 'index.html'; return x.href; };
const mine = u => u.startsWith(self.registration.scope) && !u.includes('version.json');
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
/** La page envoie la liste de ses fichiers, déjà téléchargés avant que ce script soit actif. */
self.addEventListener('message', e => { if (Array.isArray(e.data)) e.waitUntil(caches.open(CACHE).then(c => Promise.all(e.data.map(u => new URL(u, self.registration.scope).href).filter(mine).map(async u => { try { const r = await fetch(u); if (r.ok) await c.put(bare(u), r); } catch (x) { /* fichier gardé plus tard */ } })))); });
self.addEventListener('fetch', e => {
  const u = e.request.url; if (e.request.method !== 'GET' || !mine(u)) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(bare(u), copy))); } return r; }).catch(async x => { const r = await (await caches.open(CACHE)).match(bare(u)); if (r) return r; throw x; }));
});
