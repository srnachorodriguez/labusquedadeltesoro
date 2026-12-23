// Servidor estático mínimo para probar en el navegador.
//   npm run serve       → la app (carpeta www) en http://localhost:5173
//   npm run serve:web   → la web de descarga y la versión para iPhone (carpeta docs) en http://localhost:8080
// También se puede abrir desde otro móvil de la misma wifi con la dirección «En la wifi» que se muestra.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { networkInterfaces } from 'node:os';

const dir = process.argv[2] || 'www';
const root = fileURLToPath(new URL(`../${dir}/`, import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.apk': 'application/vnd.android.package-archive'
};
const port = Number(process.env.PORT || (dir === 'www' ? 5173 : 8080));

createServer(async (req, res) => {
  let p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  if (p.endsWith('/') || p.endsWith('\\')) p += 'index.html';
  try {
    const data = await readFile(join(root, p));
    const head = { 'Content-Type': types[extname(p)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };
    // Safari (iPhone) pide el audio por trozos: hay que responder al encabezado Range
    const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    if (m) {
      let a = m[1] ? +m[1] : 0, b = m[2] ? Math.min(+m[2], data.length - 1) : data.length - 1;
      if (!m[1] && m[2]) { a = data.length - +m[2]; b = data.length - 1; }
      res.writeHead(206, { ...head, 'Content-Range': `bytes ${a}-${b}/${data.length}`, 'Content-Length': b - a + 1 });
      return res.end(data.subarray(a, b + 1));
    }
    res.writeHead(200, { ...head, 'Content-Length': data.length });
    res.end(data);
  } catch {
    // Una carpeta sin barra final (/jugar) se redirige a /jugar/
    try { await readFile(join(root, p, 'index.html')); res.writeHead(301, { Location: req.url.replace(/\/?(\?|$)/, '/$1') }); return res.end(); } catch {}
    // Como GitHub Pages: si hay una página 404.html, sale en cualquier dirección que no existe
    const pagina = await readFile(join(root, '404.html')).catch(() => null);
    res.writeHead(404, { 'Content-Type': pagina ? types['.html'] : 'text/plain; charset=utf-8' }); res.end(pagina || 'No encontrado');
  }
}).listen(port, () => {
  console.log(`La Búsqueda del Tesoro (${dir}) en http://localhost:${port}`);
  for (const list of Object.values(networkInterfaces())) for (const n of list || [])
    if (n.family === 'IPv4' && !n.internal) console.log(`  En la wifi: http://${n.address}:${port}`);
});
