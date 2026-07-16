/**
 * Service Worker de NEXUS_WRITE.
 *
 * Estrategias de caché:
 * - Cache-first para assets estáticos (CSS, JS, imágenes, fuentes)
 * - Network-first para la API de análisis (`/api/`)
 * - Navigation fallback a página offline embebida
 *
 * Cachés:
 * - nexus-estatico-v1: assets de la aplicación
 * - nexus-api-v2: respuestas de la API de análisis
 * - nexus-offline-v1: página HTML offline embebida
 */

const CACHE_ESTATICO = 'nexus-estatico-v1';
const CACHE_API = 'nexus-api-v2';
const CACHE_OFFLINE = 'nexus-offline-v1';

const ASSETS_ESTATICOS = [
  '/',
  '/icon-192.svg',
  '/icon-512.svg',
  '/manifest.json',
];

const OFFLINE_PAGE = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>NEXUS_WRITE — Sin conexión</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #09090b;
      color: #a1a1aa;
      font-family: system-ui, sans-serif;
      text-align: center;
      padding: 2rem;
    }
    .contenedor { max-width: 400px; }
    h1 { color: #16a34a; font-size: 1.5rem; margin-bottom: 0.5rem; }
    p { line-height: 1.6; }
    button {
      margin-top: 1.5rem;
      padding: 0.75rem 1.5rem;
      background: #16a34a;
      color: #fff;
      border: none;
      border-radius: 0.5rem;
      font-size: 1rem;
      cursor: pointer;
    }
    button:hover { background: #15803d; }
  </style>
</head>
<body>
  <div class="contenedor">
    <h1>NEXUS_WRITE</h1>
    <p>Sin conexión a internet. Los activos están cachados pero la API de análisis no está disponible sin red.</p>
    <button onclick="location.reload()">Reintentar</button>
  </div>
</body>
</html>
`;

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    Promise.all([
      caches.open(CACHE_ESTATICO).then((cache) => cache.addAll(ASSETS_ESTATICOS)),
      caches.open(CACHE_OFFLINE).then((cache) =>
        cache.put('/offline', new Response(OFFLINE_PAGE, {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        }))
      ),
    ]).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys().then((nombres) =>
      Promise.all(
        nombres
          .filter((nombre) => nombre !== CACHE_ESTATICO && nombre !== CACHE_API && nombre !== CACHE_OFFLINE)
          .map((nombre) => caches.delete(nombre))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;

  if (url.pathname.startsWith('/api/')) {
    evento.respondWith(redPrimero(request));
    return;
  }

  if (request.mode === 'navigate') {
    evento.respondWith(navegacion(request));
    return;
  }

  evento.respondWith(cachePrimero(request));
});

async function cachePrimero(request) {
  const cache = await caches.open(CACHE_ESTATICO);
  const respuestaCache = await cache.match(request);
  if (respuestaCache) return respuestaCache;

  try {
    const respuestaRed = await fetch(request);
    if (respuestaRed.ok) {
      cache.put(request, respuestaRed.clone());
    }
    return respuestaRed;
  } catch {
    return new Response(null, { status: 408, statusText: 'Sin conexión' });
  }
}

async function redPrimero(request) {
  const cache = await caches.open(CACHE_API);

  try {
    const respuestaRed = await fetch(request);
    if (respuestaRed.ok) {
      cache.put(request, respuestaRed.clone());
    }
    return respuestaRed;
  } catch {
    const respuestaCache = await cache.match(request);
    if (respuestaCache) return respuestaCache;

    return new Response(
      JSON.stringify({ error: 'Sin conexión — análisis no disponible' }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}

async function navegacion(request) {
  try {
    const respuestaRed = await fetch(request);
    return respuestaRed;
  } catch {
    const cache = await caches.open(CACHE_OFFLINE);
    const respuestaOffline = await cache.match('/offline');
    return respuestaOffline || new Response('Sin conexión', { status: 503 });
  }
}
