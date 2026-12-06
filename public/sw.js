/* PorteCV : service worker écrit à la main (pas de Workbox).
 *
 * Règles :
 * - seules les requêtes GET de la même origine passent par le cache ;
 * - jamais de cache pour Supabase (autre origine), /api/*, les retours
 *   d'authentification (access_token, code, token_hash...) et ce fichier ;
 * - navigations : réseau d'abord, puis /index.html en cache, puis /offline.html ;
 * - /assets/* (fichiers Vite avec empreinte) : cache d'abord ;
 * - autres fichiers statiques (icônes, images de /public) : stale-while-revalidate.
 *
 * Changer VERSION invalide tous les caches au prochain déploiement.
 */
const VERSION = "v2";
const PREFIX = "portecv-";
const SHELL_CACHE = `${PREFIX}shell-${VERSION}`;
const ASSETS_CACHE = `${PREFIX}assets-${VERSION}`;
const STATIC_CACHE = `${PREFIX}static-${VERSION}`;
const KEEP = [SHELL_CACHE, ASSETS_CACHE, STATIC_CACHE];

const SHELL_URLS = [
  "/",
  "/index.html",
  "/offline.html",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/icons/apple-touch-icon.png",
];

const MAX_ASSETS = 200;
const MAX_STATIC = 80;
const STATIC_EXT = /\.(?:png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|webmanifest)$/i;
const AUTH_PARAMS = ["access_token", "refresh_token", "code", "token_hash", "error_description"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_URLS.map((url) => new Request(url, { cache: "reload" })))),
  );
  // Pas de skipWaiting ici : la page propose « Mettre à jour » (message SKIP_WAITING).
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.filter((n) => n.startsWith(PREFIX) && !KEEP.includes(n)).map((n) => caches.delete(n)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

function isAuthUrl(url) {
  if (url.pathname.startsWith("/auth")) return true;
  return AUTH_PARAMS.some((p) => url.searchParams.has(p));
}

function shouldBypass(request, url) {
  if (request.method !== "GET") return true;
  if (url.origin !== self.location.origin) return true;
  if (request.headers.has("range")) return true;
  if (url.pathname === "/sw.js") return true;
  if (url.pathname.startsWith("/api/")) return true;
  if (isAuthUrl(url)) return true;
  return false;
}

async function trimCache(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  if (keys.length <= max) return;
  await Promise.all(keys.slice(0, keys.length - max).map((k) => cache.delete(k)));
}

async function handleNavigation(event) {
  const { request } = event;
  const url = new URL(request.url);
  try {
    const response = await fetch(request);
    // Toutes les routes de l'app renvoient le même index.html (réécriture SPA de Vercel) :
    // on garde la dernière version pour le mode hors connexion.
    const type = response.headers.get("content-type") || "";
    if (response.ok && response.type === "basic" && type.includes("text/html") && !url.pathname.includes(".")) {
      const copy = response.clone();
      event.waitUntil(caches.open(SHELL_CACHE).then((c) => c.put("/index.html", copy)));
    }
    return response;
  } catch {
    const cache = await caches.open(SHELL_CACHE);
    return (
      (await cache.match("/index.html")) ||
      (await cache.match("/offline.html")) ||
      new Response("Hors connexion", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } })
    );
  }
}

async function cacheFirst(event) {
  const cache = await caches.open(ASSETS_CACHE);
  const cached = await cache.match(event.request);
  if (cached) return cached;
  const response = await fetch(event.request);
  if (response.ok && response.type === "basic") {
    const copy = response.clone();
    event.waitUntil(cache.put(event.request, copy).then(() => trimCache(ASSETS_CACHE, MAX_ASSETS)));
  }
  return response;
}

async function staleWhileRevalidate(event) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = (await cache.match(event.request)) || (await caches.match(event.request));
  const network = fetch(event.request)
    .then((response) => {
      if (response.ok && response.type === "basic") {
        const copy = response.clone();
        return cache
          .put(event.request, copy)
          .then(() => trimCache(STATIC_CACHE, MAX_STATIC))
          .then(() => response);
      }
      return response;
    })
    .catch(() => undefined);
  if (cached) {
    event.waitUntil(network);
    return cached;
  }
  const response = await network;
  return response || Response.error();
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (shouldBypass(request, url)) return; // le navigateur gère seul

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(event));
    return;
  }
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(cacheFirst(event));
    return;
  }
  if (STATIC_EXT.test(url.pathname)) {
    event.respondWith(staleWhileRevalidate(event));
  }
  // Le reste (robots.txt, sitemap.xml...) passe directement par le réseau.
});
