// Keeps invitations and entry passes working without internet. Only looks after /ever-after/.
const shelf = "ever-after-v1";

addEventListener("install", () => self.skipWaiting());
addEventListener("activate", (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith("ever-after-") && k !== shelf).map((k) => caches.delete(k)))).then(() => clients.claim())));

/** Saves a page together with the scripts, styles and fonts it needs. */
async function keep(path) {
  const cache = await caches.open(shelf);
  const response = await fetch(path);
  if (!response.ok) return;
  const html = await response.clone().text();
  await cache.put(path, response);
  const files = [...new Set(html.match(/\/_next\/static\/[^"'\\\s)&]+/g) ?? [])];
  await Promise.all(files.map(async (f) => { if (!(await cache.match(f))) { const r = await fetch(f); if (r.ok) await cache.put(f, r); } }));
}
addEventListener("message", (e) => { if (Array.isArray(e.data?.keep)) e.waitUntil(Promise.all(e.data.keep.map((p) => keep(p).catch(() => {})))); });

addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // File names under /_next/static change whenever their contents do, so a saved copy is always right.
  if (url.pathname.startsWith("/_next/static/"))
    return e.respondWith(caches.match(url.pathname).then((hit) => hit ?? fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(shelf).then((c) => c.put(url.pathname, copy)); } return r; })));
  // Pages always come from the network when there is one, so nobody sees old details.
  if (e.request.mode === "navigate")
    e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(shelf).then((c) => c.put(url.pathname, copy)); } return r; }).catch(async () => (await caches.match(url.pathname)) ?? new Response(
      '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>You are offline</title><body style="font:18px/1.6 system-ui;max-width:32rem;margin:15vh auto;padding:0 1.5rem;color:#1f3d36;background:#fffdf8"><h1 style="font-weight:500">You are offline</h1><p>We have not saved this page on your device yet. Your invitation and entry pass work offline once you have opened them.</p><p>If you need something now, call or text Naledi: +44 20 7946 0142.</p><p><button onclick="location.reload()" style="font:inherit;padding:.7rem 1.4rem;background:#1f3d36;color:#fff;border:0">Try again</button></p>',
      { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } })));
});
