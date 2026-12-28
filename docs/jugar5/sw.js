// Generado por tools/build-web.mjs: no lo edites a mano.
// Guarda toda la app en el dispositivo la primera vez y después funciona sin internet.
const CACHE = 'tesoro5-1.1.0-8b0f9d805a';
const FILES = ["./","content/avatar.json","content/islands5/ciencias.json","content/islands5/ingles.json","content/islands5/lengua.json","content/islands5/mates.json","content/islands5/sociedad.json","content/manifest.json","content/mascots.json","content/treasure.json","css/app.css","css/curso.css","fonts/fredoka-latin-500-normal.woff2","fonts/fredoka-latin-600-normal.woff2","fonts/fredoka-latin-700-normal.woff2","fonts/nunito-latin-600-normal.woff2","fonts/nunito-latin-800-normal.woff2","icons/apple-touch-icon.png","icons/favicon.png","icons/icon-192.png","icons/icon-512.png","img/lugares/ciencias-h.webp","img/lugares/ciencias.webp","img/lugares/ingles-h.webp","img/lugares/ingles.webp","img/lugares/lengua-h.webp","img/lugares/lengua.webp","img/lugares/mates-h.webp","img/lugares/mates.webp","img/lugares/sociedad-h.webp","img/lugares/sociedad.webp","img/lugares/tesoro-h.webp","img/lugares/tesoro.webp","img/map/coche-aisha.webp","img/map/coche-candela.webp","img/map/coche-elias.webp","img/map/coche-emma.webp","img/map/coche-gael.webp","img/map/coche-haru.webp","img/map/coche-karim.webp","img/map/coche-marcos.webp","img/map/coche-nicolas.webp","img/map/coche-nour.webp","img/map/coche-triana.webp","img/map/coche-valeria.webp","img/map/mapa-horizontal.webp","img/map/mapa-vertical.webp","img/mascots/brinco.webp","img/mascots/coco.webp","img/mascots/duna.webp","img/mascots/hapi.webp","img/mascots/ibi.webp","img/mascots/nefer.webp","img/mascots/ra.webp","img/mascots/tuta.webp","img/mascots/zerda.webp","img/personajes/aisha-cara.webp","img/personajes/aisha.webp","img/personajes/candela-cara.webp","img/personajes/candela.webp","img/personajes/elias-cara.webp","img/personajes/elias.webp","img/personajes/emma-cara.webp","img/personajes/emma.webp","img/personajes/gael-cara.webp","img/personajes/gael.webp","img/personajes/haru-cara.webp","img/personajes/haru.webp","img/personajes/karim-cara.webp","img/personajes/karim.webp","img/personajes/marcos-cara.webp","img/personajes/marcos.webp","img/personajes/nicolas-cara.webp","img/personajes/nicolas.webp","img/personajes/nour-cara.webp","img/personajes/nour.webp","img/personajes/triana-cara.webp","img/personajes/triana.webp","img/personajes/valeria-cara.webp","img/personajes/valeria.webp","img/premios/escarabajo.webp","img/premios/esfinge.webp","img/premios/marco-ciencias.webp","img/premios/marco-ingles.webp","img/premios/marco-lengua.webp","img/premios/marco-mates.webp","img/premios/marco-sociedad.webp","index.html","js/app.js","js/audio.js","js/avatar.js","js/content.js","js/friends.js","js/fx.js","js/game.js","js/generators.js","js/generators5.js","js/generators6.js","js/habla.js","js/icons.js","js/manipular.js","js/map.js","js/numwords.js","js/pistas.js","js/platform.js","js/scan.js","js/store.js","js/tema-curso.js","js/tema.js","js/util.js","js/vendor/jsQR-LICENSE.txt","js/vendor/jsQR.js","js/vendor/qrcode.js","manifest.webmanifest","vendor/capacitor-core.js"];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    for (let i = 0; i < FILES.length; i += 20) {
      await Promise.all(FILES.slice(i, i + 20).map(async f => {
        for (let n = 0; n < 3; n++) {
          try { const r = await fetch(f, { cache: 'reload' }); if (r.ok) return c.put(f, r); } catch {}
        }
        throw new Error('No se pudo descargar ' + f);
      }));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('tesoro5-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

// Safari pide el audio por trozos (Range): se responde con el trozo pedido del archivo guardado
async function partial(req, res) {
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  const buf = await res.arrayBuffer(), size = buf.byteLength;
  let a = m && m[1] ? +m[1] : 0, b = m && m[2] ? +m[2] : size - 1;
  if (m && !m[1] && m[2]) { a = size - +m[2]; b = size - 1; }
  b = Math.min(b, size - 1);
  return new Response(buf.slice(a, b + 1), { status: 206, headers: {
    'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg',
    'Content-Range': `bytes ${a}-${b}/${size}`, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    let hit = await c.match(req, { ignoreSearch: true });
    if (!hit && req.mode === 'navigate') hit = await c.match('./') || await c.match('index.html');
    if (hit) return req.headers.has('range') ? partial(req, hit) : hit;
    return fetch(req);
  })());
});
