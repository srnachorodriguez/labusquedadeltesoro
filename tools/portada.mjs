// Pone al día la web de descarga (docs/) con los datos de cada curso (cursos/N/curso.json):
// las tarjetas de cursos, la cabecera, el archivo de descarga y la versión.
// Solo cambia lo que hay entre las marcas «auto:» de cada página: el resto se edita a mano.
//
//   npm run portada
//
// Un curso sale en la web si tiene «pagina» en su curso.json y existe docs/<pagina.archivo>.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { root, cursos, datosCurso } from './curso.mjs';

const docs = f => join(root, 'docs', f);
const lista = [];
for (const n of await cursos()) {
  const D = await datosCurso(n);
  if (D.pagina && existsSync(docs(D.pagina.archivo))) lista.push(D);
}
const nombres = lista.map(D => D.curso + 'º');
const texto = (nombres.length > 1 ? nombres.slice(0, -1).join(', ') + ' y ' : '') + nombres.at(-1) + ' de Primaria';

const tarjeta = (D, actual) => `      <a class="card ccard c${D.curso}${D === actual ? ' sel' : ''}" href="${D.pagina.archivo}#app"${D === actual ? ' aria-current="page"' : ''}>
        <span class="viendo">Estás viendo</span>
        <img src="${D.pagina.icono}" alt="">
        <div><span class="tag">${D.curso}º de Primaria</span>${D.pagina.nueva ? '<span class="nuevo">¡Nueva!</span>' : ''}<h2>${D.pagina.titulo}</h2><p>${D.pagina.resumen}</p><span class="btn pri">Ver la app de ${D.curso}º</span></div>
      </a>
`;

// En la portada, que tiene su propio diseño (docs/portada.css), cada curso es una parada con su color
const parada = D => `      <a class="parada" style="--c:${D.color}" href="${D.pagina.archivo}#app">
        <span class="franja"><span class="num">${D.curso}º</span><img src="${D.pagina.icono}" alt="" width="88" height="88"></span>
        <div class="txt"><h3>${D.pagina.titulo}${D.pagina.nueva ? '<span class="nuevo">¡Nueva!</span>' : ''}</h3><p>${D.pagina.resumen}</p><span class="ir">Ver la app de ${D.curso}º</span></div>
      </a>
`;

/** Cambia lo que hay entre la marca de inicio y la de fin; si la página no la tiene, avisa. */
function poner(html, pagina, ini, fin, nuevo) {
  const a = html.indexOf(ini), b = html.indexOf(fin, a);
  if (a < 0 || b < 0) { console.error(`❌ docs/${pagina}: falta la marca ${ini.trim()}`); process.exit(1); }
  return html.slice(0, a + ini.length) + nuevo + html.slice(b);
}

for (const [pagina, D] of [['index.html', null], ...lista.map(D => [D.pagina.archivo, D])]) {
  const antes = readFileSync(docs(pagina), 'utf8').replace(/\r\n/g, '\n');
  let html = poner(antes, pagina, '<!-- auto:cursos -->', '<!-- /auto -->', texto);
  html = poner(html, pagina, '<!-- auto:tarjetas -->\n', '      <!-- /auto -->', lista.map(x => D ? tarjeta(x, D) : parada(x)).join(''));
  if (D) html = poner(html, pagina, '  // auto:descarga\n', '  // /auto', `  const APK_URL = '${D.apkUrl || D.apk}';\n  const VERSION = '${D.version.nombre}';\n`);
  else html = html
    .replace(/<title>.*?<\/title>/, `<title>La Búsqueda del Tesoro · Apps educativas gratis para ${texto} (Android y iPhone)</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1Apps educativas para niños y niñas de ${texto} con el currículo de Andalucía. ${lista.map(x => `${x.curso}º: ${x.pagina.resumen}`).join(' ')} Gratis, sin anuncios y sin internet. Para Android y iPhone.`);
  if (html !== antes) writeFileSync(docs(pagina), html);
  console.log(`${html !== antes ? '✏️  Actualizada' : '✅ Al día'}: docs/${pagina}`);
}
