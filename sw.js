// Guarda os arquivos do app para abrir sem internet. A rede tem prioridade:
// com conexão, cada arquivo vem atualizado do servidor e a cópia guardada é renovada.
// A API e o login nunca são guardados.
const CACHE = 'pulso-app-v1';
const FILES = ['/', '/styles.css', '/exercicios.js', '/musculos.js', '/modelo.js', '/movimento.js', '/data.js', '/planos.js',
  '/alimentos.js', '/catalogo.js', '/app.js', '/cloud.js', '/manifest.webmanifest', '/assets/treino.webp',
  '/assets/icon-192.png', '/assets/icon-512.png', '/assets/apple-touch-icon.png'];
const WAIT = 4000;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key.startsWith('pulso-app-') && key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.includes('signin') || url.pathname.includes('signout')) return;
  const key = request.mode === 'navigate' ? '/' : url.pathname;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const network = fetch(request).then(response => {
      if (response.ok && response.type === 'basic') cache.put(key, response.clone());
      return response;
    });
    const timeout = new Promise(resolve => setTimeout(resolve, WAIT));
    try {
      const response = await Promise.race([network, timeout]);
      if (response) return response;
    } catch {}
    const saved = await cache.match(key);
    return saved || network;
  })());
});
