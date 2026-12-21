// Prepara la versión web instalable (iPhone, iPad y cualquier navegador) en docs/jugar/ (2º) o docs/jugar4/ (4º).
// Copia la app de www/, añade el manifiesto, los iconos y un service worker que guarda
// todos los archivos en el dispositivo para poder jugar sin internet.
//
//   npm run web          → genera docs/jugar/ (2º)
//   npm run web4         → genera docs/jugar4/ (4º)
//   npm run serve:web    → sirve docs/ en http://localhost:8080 (web de descarga + /jugar/)
import { cp, rm, readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { root, cursoArg, datosCurso, prepararCurso } from './curso.mjs';

const curso = cursoArg();
const D = await datosCurso(curso);
const www = await prepararCurso(curso);
const out = join(root, 'docs', D.web);

const manifest = JSON.parse(await readFile(join(www, 'content', 'manifest.json'), 'utf8'));

await rm(out, { recursive: true, force: true });
await cp(www, out, { recursive: true });
// Iconos de la web instalable: web/icons (2º) o web/icons4 (4º) si ya existen
const iconos = join(root, 'web', curso === '2' ? 'icons' : 'icons' + curso);
await cp(existsSync(iconos) ? iconos : join(root, 'web', 'icons'), join(out, 'icons'), { recursive: true });

// Manifiesto de la web instalable
await writeFile(join(out, 'manifest.webmanifest'), JSON.stringify({
  name: D.nombre,
  short_name: D.corto,
  description: D.descripcion,
  lang: 'es',
  start_url: './',
  scope: './',
  display: 'standalone',
  orientation: 'any',
  background_color: D.color,
  theme_color: D.color,
  icons: [
    { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }
  ]
}, null, 2));

// En iPhone, si se abre en Safari (no desde el icono), un aviso explica cómo añadirla a la pantalla de inicio
const a2hs = `addEventListener('load', () => {
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (!ios || navigator.standalone || sessionStorage.getItem('a2hs')) return;
  const d = document.createElement('div');
  d.setAttribute('role', 'note');
  d.style.cssText = 'position:fixed;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top,0px));z-index:9999;display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:18px;background:#FFF8E7;border:3px solid #7C4520;box-shadow:0 8px 24px rgba(0,0,0,.3);font:600 16px/1.35 Nunito,system-ui,sans-serif;color:#3A1F0C';
  d.innerHTML = '<span style="font-size:28px">📲</span><span style="flex:1">Para tenerla como app y jugar sin internet: toca <b>Compartir</b> <span style="display:inline-block;border:2px solid currentColor;border-radius:4px;padding:0 4px;font-size:13px">⬆︎</span> y luego <b>«Añadir a pantalla de inicio»</b>.</span><button aria-label="Cerrar" style="border:0;background:none;font-size:22px;color:inherit">✕</button>';
  d.querySelector('button').onclick = () => { sessionStorage.setItem('a2hs', '1'); d.remove(); };
  document.body.append(d);
});`;

// index.html: manifiesto, iconos de iPhone y registro del service worker
const head = [
  '<link rel="manifest" href="manifest.webmanifest">',
  '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">',
  '<link rel="icon" href="icons/icon-192.png">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="mobile-web-app-capable" content="yes">',
  `<meta name="apple-mobile-web-app-title" content="${D.corto}">`,
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
  // Si había una versión guardada y llega otra nueva, se recarga sola cuando la app pasa a segundo plano
  // (nunca en mitad de un nivel), para usar ya la nueva (voces, contenidos...)
  '<script>if (\'serviceWorker\' in navigator) { const habia = !!navigator.serviceWorker.controller; let nueva = false; const recarga = () => { if (nueva && document.hidden) location.reload(); }; navigator.serviceWorker.addEventListener(\'controllerchange\', () => { if (habia) { nueva = true; recarga(); } }); document.addEventListener(\'visibilitychange\', recarga); addEventListener(\'load\', () => navigator.serviceWorker.register(\'sw.js\').catch(() => {})); }</script>',
  `<script>${a2hs}</script>`
].join('\n');
const indexPath = join(out, 'index.html');
await writeFile(indexPath, (await readFile(indexPath, 'utf8')).replace('</head>', head + '\n</head>'));

// Lista de archivos que se guardan en el dispositivo, con una huella para detectar cambios
const files = [];
const walk = async dir => {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) await walk(p);
    else if (!/^\.|\.map$/.test(e.name)) files.push(p);
  }
};
await walk(out);
files.sort();
const hash = createHash('sha1');
let bytes = 0;
for (const f of files) { const b = await readFile(f); bytes += b.length; hash.update(relative(out, f)).update(b); }
const list = files.map(f => relative(out, f).split(sep).join('/'));
const version = `${manifest.appVersion || '1'}-${hash.digest('hex').slice(0, 10)}`;

await writeFile(join(out, 'sw.js'), `// Generado por tools/build-web.mjs: no lo edites a mano.
// Guarda toda la app en el dispositivo la primera vez y después funciona sin internet.
const CACHE = '${D.cache}${version}';
const FILES = ${JSON.stringify(['./', ...list])};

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
    for (const k of await caches.keys()) if (k.startsWith('${D.cache}') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

// Safari pide el audio por trozos (Range): se responde con el trozo pedido del archivo guardado
async function partial(req, res) {
  const m = /bytes=(\\d*)-(\\d*)/.exec(req.headers.get('range') || '');
  const buf = await res.arrayBuffer(), size = buf.byteLength;
  let a = m && m[1] ? +m[1] : 0, b = m && m[2] ? +m[2] : size - 1;
  if (m && !m[1] && m[2]) { a = size - +m[2]; b = size - 1; }
  b = Math.min(b, size - 1);
  return new Response(buf.slice(a, b + 1), { status: 206, headers: {
    'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg',
    'Content-Range': \`bytes \${a}-\${b}/\${size}\`, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } });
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
`);

console.log(`✅ Web instalable de ${curso}º lista en docs/${D.web}/: ${list.length} archivos, ${(bytes / 1048576).toFixed(1)} MB (versión ${version}).`);
