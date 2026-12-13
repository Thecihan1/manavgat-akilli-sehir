/* global urls, version */
const prefix = 'manavgat-shell-'
const cacheName = prefix + version

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(urls)))
})

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(names => Promise.all(
    names.filter(name => name.startsWith(prefix) && name !== cacheName)
      .map(name => caches.delete(name))
  )))
})

self.addEventListener('fetch', event => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('/index.html', { cacheName })))
  } else if (urls.includes(url.pathname)) {
    event.respondWith(caches.match(request, { cacheName }).then(hit => hit ?? fetch(request)))
  }
})
