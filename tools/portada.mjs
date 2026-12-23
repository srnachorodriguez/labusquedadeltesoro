// Pone al día la web de descarga (docs/) con los datos de cada curso (cursos/N/curso.json):
// las tarjetas de cursos, la cabecera, el archivo de descarga, la versión y las preguntas comunes (tools/preguntas.mjs).
// Solo cambia lo que hay entre las marcas «auto:» de cada página: el resto se edita a mano.
//
//   npm run portada
//
// Un curso sale en la web si tiene «pagina» en su curso.json y existe docs/<pagina.archivo>.
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { root, cursos, datosCurso } from './curso.mjs';
import { PREGUNTAS } from './preguntas.mjs';

const docs = f => join(root, 'docs', f);
const lista = [];
for (const n of await cursos()) {
  const D = await datosCurso(n);
  if (D.pagina && existsSync(docs(D.pagina.archivo))) lista.push(D);
}
const nombres = lista.map(D => D.curso + 'º');
const texto = (nombres.length > 1 ? nombres.slice(0, -1).join(', ') + ' y ' : '') + nombres.at(-1) + ' de Primaria';

// Con «nueva: true», la tarjeta avisa: «¡Nueva!» en la primera versión de una app y «¡Nueva versión 1.0.3!» en las siguientes
const aviso = D => D.pagina.nueva ? `<span class="nuevo">¡Nueva${D.version.nombre === '1.0.0' ? '' : ` versión ${D.version.nombre}`}!</span>` : '';

const tarjeta = (D, actual) => `      <a class="card ccard c${D.curso}${D === actual ? ' sel' : ''}" href="${D.pagina.archivo}#app"${D === actual ? ' aria-current="page"' : ''}>
        <span class="viendo">Estás viendo</span>
        <img src="${D.pagina.icono}" alt="">
        <div><span class="tag">${D.curso}º de Primaria</span>${aviso(D)}<h2>${D.pagina.titulo}</h2><p>${D.pagina.resumen}</p><span class="btn pri">Ver la app de ${D.curso}º</span></div>
      </a>
`;

// En la portada, que tiene su propio diseño (docs/portada.css), cada tarjeta lleva el color de su app
const parada = D => `      <a class="card ccard" style="--c:${D.color}" href="${D.pagina.archivo}#app">
        <img src="${D.pagina.icono}" alt="" width="148" height="148">
        <div><span class="tag">${D.curso}º de Primaria</span>${aviso(D)}<h2>${D.pagina.titulo}</h2><p>${D.pagina.resumen}</p><span class="btn">Ver la app de ${D.curso}º</span></div>
      </a>
`;

// La portada cambia entre los diseños de las apps: cada una necesita sus dibujos y su bloque .temaN en docs/portada.css
const estilos = readFileSync(docs('portada.css'), 'utf8');
for (const D of lista) {
  const falta = [`img/portada${D.curso}-ancha.webp`, `img/portada${D.curso}-alta.webp`].filter(f => !existsSync(docs(f)));
  if (!estilos.includes(`.tema${D.curso}{`)) falta.push(`el bloque .tema${D.curso} de portada.css`);
  if (falta.length) { console.error(`❌ Portada: al curso ${D.curso} le falta ${falta.join(', ')} (en docs/)`); process.exit(1); }
}
const escena = (D, i) => {
  const dato = i ? 'data-' : ''; // solo se descarga de entrada el primer diseño
  return `<picture class="fondo${i ? '' : ' ver'}" data-curso="${D.curso}" data-color="${D.color}">
  <source media="(max-width:860px)" ${dato}srcset="img/portada${D.curso}-alta.webp">
  <img ${dato}src="img/portada${D.curso}-ancha.webp" alt=""${i ? '' : ' fetchpriority="high"'} decoding="async">
</picture>
`;
};
const mandos = `<div class="mandos" role="group" aria-label="Diseño de la portada" hidden>
${lista.map((D, i) => `  <button type="button" data-tema="${D.curso}" aria-pressed="${!i}" aria-label="Ver el diseño de ${D.curso}º">${D.curso}º</button>\n`).join('')}  <button type="button" class="pausa"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="alto" fill="currentColor" d="M6 4h4v16H6zM14 4h4v16h-4z"/><path class="ir" fill="currentColor" d="M7 4l13 8-13 8z"/></svg></button>
</div>
`;

// Las preguntas comunes: en la portada van todas y en la página de cada curso, cada una en su sitio
for (const D of lista) {
  D.megas = existsSync(docs(D.apk)) ? Math.round(statSync(docs(D.apk)).size / 1e6) : D.pagina.megas; // si el APK está fuera de docs/ (apkUrl), se escribe en pagina.megas
  if (!D.megas) { console.error(`❌ Al curso ${D.curso} le falta el APK en docs/ o su tamaño en pagina.megas`); process.exit(1); }
  if (!D.pagina.privacidad || !existsSync(docs(D.pagina.privacidad))) { console.error(`❌ Al curso ${D.curso} le falta su política de privacidad (pagina.privacidad en curso.json y el archivo en docs/)`); process.exit(1); }
}
const pregunta = (id, D) => `      <details><summary>${PREGUNTAS[id][D ? 'curso' : 'portada']}</summary><p>${PREGUNTAS[id].respuesta(D, lista)}</p></details>\n`;
const unir = l => l.join(', ').replace(/, (?=[^,]*$)/, ' y ');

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
  else html = [['escenas', lista.map(escena).join('')], ['mandos', mandos]]
    .reduce((h, [marca, nuevo]) => poner(h, pagina, `<!-- auto:${marca} -->\n`, '<!-- /auto -->', nuevo), html)
    .replace(/<body class="general[^"]*">/, `<body class="general tema${lista[0].curso}">`)
    .replace(/(<meta name="theme-color" content=")[^"]*/, `$1${lista[0].color}`)
    .replace(/<title>.*?<\/title>/, `<title>La Búsqueda del Tesoro · Apps educativas gratis para ${texto} (Android y iPhone)</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1Apps educativas para niños y niñas de ${texto} con el currículo de Andalucía. ${lista.map(x => `${x.curso}º: ${x.pagina.resumen}`).join(' ')} Gratis, sin anuncios y sin internet. Para Android y iPhone.`);
  if (D) for (const id in PREGUNTAS) html = poner(html, pagina, `<!-- auto:pregunta-${id} -->\n`, '      <!-- /auto -->', pregunta(id, D));
  else {
    html = poner(html, pagina, '<!-- auto:preguntas -->\n', '      <!-- /auto -->', Object.keys(PREGUNTAS).map(id => pregunta(id, null)).join(''));
    html = poner(html, pagina, '<!-- auto:enlaces -->', '<!-- /auto -->', unir(lista.map(x => `<a href="${x.pagina.archivo}#preguntas">preguntas de ${x.curso}º</a>`)));
  }
  if (html !== antes) writeFileSync(docs(pagina), html);
  console.log(`${html !== antes ? '✏️  Actualizada' : '✅ Al día'}: docs/${pagina}`);
}
