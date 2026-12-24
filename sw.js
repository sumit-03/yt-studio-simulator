const CACHE = 'studio-simulator-v6';
const SHELL = ['./', './index.html', './styles.css', './src/main.js', './src/data.js', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './assets/fonts/roboto-latin-variable.woff2', './mock-ss/thumnail-mock.jpeg', './mock-ss/channel-avatar.jpeg'];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL))));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const requestURL = new URL(event.request.url);
  if (requestURL.origin !== location.origin) return;
  const appCode = event.request.mode === 'navigate' || /\.(?:html|css|js|webmanifest)$/.test(requestURL.pathname);
  event.respondWith((appCode ? fetch(event.request).then(response => {
    if (response.ok) caches.open(CACHE).then(cache => cache.put(event.request, response.clone()));
    return response;
  }).catch(() => caches.match(event.request).then(cached => cached || caches.match('./index.html'))) : caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response.ok) caches.open(CACHE).then(cache => cache.put(event.request, response.clone()));
    return response;
  }))).catch(() => caches.match('./index.html')));
});
