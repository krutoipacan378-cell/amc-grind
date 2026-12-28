/* Работа без интернета. Версию и список файлов подставляет сборка (vite.config.ts). */
const CACHE = 'amc-grind-__VERSION__';
const FILES = __FILES__;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('amc-grind-') && k !== CACHE).map((k) => caches.delete(k)))));
});

// Страница берётся из сети, чтобы обновления приходили сразу; без сети или на очень медленной из запаса
async function page(req) {
  const c = await caches.open(CACHE);
  const slow = new Promise((_, no) => setTimeout(no, 3000));
  try {
    const r = await Promise.race([fetch(req), slow]);
    if (r.ok) return r;
  } catch {
    /* нет сети */
  }
  return (await c.match('./', { ignoreVary: true })) ?? fetch(req);
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') return e.respondWith(page(e.request));
  // Имена файлов содержат хеш: сохранённый файл не устаревает
  e.respondWith(caches.match(e.request, { ignoreVary: true }).then((r) => r ?? fetch(e.request)));
});
