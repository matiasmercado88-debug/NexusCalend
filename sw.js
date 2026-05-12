var CACHE = 'pepper-v1';
var SHELL = ['./index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', function(e) {
  e.waitUntil(caches.open(CACHE).then(function(cache) {
    return cache.addAll(SHELL);
  }).then(function() { return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(keys) {
    return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function() { return self.clients.claim(); }));
});

self.addEventListener('fetch', function(e) {
  var url = e.request.url;
  if(url.includes('anthropic.com')||url.includes('nominatim')||url.includes('unpkg.com')||url.includes('googleapis.com/fonts')) return;
  e.respondWith(
    caches.open(CACHE).then(function(cache) {
      return cache.match(e.request).then(function(cached) {
        var fresh = fetch(e.request).then(function(r) {
          if(r.ok && e.request.method==='GET') cache.put(e.request, r.clone());
          return r;
        }).catch(function() {
          if(e.request.mode==='navigate') return cache.match('./index.html');
        });
        return cached || fresh;
      });
    })
  );
});
