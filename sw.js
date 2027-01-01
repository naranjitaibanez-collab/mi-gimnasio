// Guarda la app en el móvil para abrirla sin conexión y la actualiza por detrás cuando la hay.
const CACHE = 'mi-gimnasio-4';
const ARCHIVOS = ['./', 'figuras.js', 'manifest.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png',
  'fuentes/barlow-400.woff2', 'fuentes/barlow-500.woff2', 'fuentes/barlow-600.woff2', 'fuentes/barlow-condensed-700.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('mi-gimnasio-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const clave = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CACHE).then(async c => {
    const guardado = await c.match(clave);
    const red = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(clave, r.clone()); return r; });
    if (!guardado) return red;
    e.waitUntil(red.catch(() => {}));
    return guardado;
  }));
});
