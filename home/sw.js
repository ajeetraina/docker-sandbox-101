// Retires the service worker the Simspace app used to register at the site
// root. The app now lives under /app/ (with its own worker there), but browsers
// that visited before keep a root-scoped worker that serves every page from a
// cache-first copy — so they would never see this landing page. Browsers check
// for a new /sw.js on navigation; this one clears the old caches, unregisters
// itself, and reloads open pages from the network.

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k === "labspace-app" || k === "labspace-lab")
          .map((k) => caches.delete(k)),
      );
      await self.registration.unregister();
      // The browser's HTTP cache may still hold the old "/" (Pages allows
      // 10 minutes). Refetch it so the reload below gets the landing page.
      await fetch(self.registration.scope, { cache: "reload" }).catch(() => {});
      const pages = await self.clients.matchAll({ type: "window" });
      for (const page of pages) page.navigate(page.url);
    })(),
  );
});
