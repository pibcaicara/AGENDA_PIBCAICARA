// Service worker da PIB no Caiçara — Agenda: recebe avisos push, abre os
// Lembretes e permite instalar o app no Android (ícone na tela inicial).
//
// Velocidade: os arquivos de /assets/ têm código de versão no nome e nunca
// mudam no mesmo endereço, então vêm direto do cache. As páginas buscam a
// rede primeiro (publicação nova aparece na hora) e só usam o cache sem
// internet. Logo e ícones abrem do cache e atualizam em segundo plano.
const CACHE = 'pib-caiara-agenda-v24'
const BASE = new URL(self.registration.scope).pathname
const SHELL = [BASE, BASE + 'index.html', BASE + 'manifest.webmanifest', BASE + 'icon-192.png', BASE + 'icon-512.png', BASE + 'logo.png']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      // Um arquivo que falhe não impede os outros de entrarem no cache.
      .then((cache) => Promise.allSettled(SHELL.map((url) => cache.add(url))))
      .catch(() => {})
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

function putInCache(request, response) {
  if (response.ok) {
    const copy = response.clone()
    caches.open(CACHE).then((cache) => cache.put(request, copy))
  }
  return response
}

// Cache primeiro: serve o guardado; se não tiver, busca e guarda.
function cacheFirst(request) {
  return caches
    .match(request)
    .then((cached) => cached || fetch(request).then((response) => putInCache(request, response)))
}

// Rede primeiro: serve o novo; sem internet, serve o guardado.
function networkFirst(request) {
  return fetch(request)
    .then((response) => putInCache(request, response))
    .catch(() => caches.match(request))
}

// Cache na hora, atualização em segundo plano para a próxima abertura.
function staleWhileRevalidate(request) {
  return caches.match(request).then((cached) => {
    const network = fetch(request)
      .then((response) => putInCache(request, response))
      .catch(() => cached)
    return cached || network
  })
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (request.mode === 'navigate') {
    // Rede primeiro, mas sem esperar para sempre: se a rede travar,
    // abre o app guardado. Sem internet, idem.
    event.respondWith(
      (async () => {
        try {
          const controller = new AbortController()
          const timer = setTimeout(() => controller.abort(), 4500)
          try {
            return await fetch(request, { signal: controller.signal })
          } finally {
            clearTimeout(timer)
          }
        } catch {
          const guardado =
            (await caches.match(BASE + 'index.html')) || (await caches.match(BASE))
          if (guardado) return guardado
          return fetch(request)
        }
      })(),
    )
    return
  }
  if (url.pathname.startsWith(BASE + 'assets/')) {
    event.respondWith(cacheFirst(request))
    return
  }
  if (
    url.pathname === BASE + 'config.js' ||
    url.pathname === BASE + 'sw.js' ||
    url.pathname === BASE + 'manifest.webmanifest' ||
    url.pathname === BASE + 'index.html'
  ) {
    event.respondWith(networkFirst(request))
    return
  }
  event.respondWith(staleWhileRevalidate(request))
})

self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = { body: event.data ? event.data.text() : '' }
  }
  const title = data.title || '🔔 PIB no Caiçara — Agenda'
  const options = {
    body: data.body || 'Toque para ver os lembretes.',
    icon: BASE + 'icon-192.png',
    badge: BASE + 'icon-192.png',
    tag: data.tag || 'agenda-lembrete',
    data: { url: data.url || BASE + 'lembretes' },
  }
  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = (event.notification.data && event.notification.data.url) || BASE + 'lembretes'
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.navigate(url)
          return client.focus()
        }
      }
      return self.clients.openWindow(url)
    }),
  )
})
