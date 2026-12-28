// Pone al día la web de descarga (docs/) con los datos de cada curso (cursos/N/curso.json):
// las tarjetas de cursos, la cabecera, el archivo de descarga, la versión y las preguntas comunes (tools/preguntas.mjs).
// También escribe la página de contenidos de cada curso (tools/contenidos.mjs), el mapa del sitio y los datos para Google.
// Solo cambia lo que hay entre las marcas «auto:» de cada página: el resto se edita a mano.
//
//   npm run portada
//
// Un curso sale en la web si tiene «pagina» en su curso.json y existe docs/<pagina.archivo>.
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { root, cursos, datosCurso } from './curso.mjs';
import { PREGUNTAS } from './preguntas.mjs';
import { archivoContenidos, paginaContenidos } from './contenidos.mjs';

const docs = f => join(root, 'docs', f);
const lista = [];
for (const n of await cursos()) {
  const D = await datosCurso(n);
  if (D.pagina && existsSync(docs(D.pagina.archivo))) lista.push(D);
}
const nombres = lista.map(D => D.curso + 'º');
const texto = (nombres.length > 1 ? nombres.slice(0, -1).join(', ') + ' y ' : '') + nombres.at(-1) + ' de Primaria';

// Con «nueva: true», la tarjeta avisa: «¡Nueva!» en la primera versión de una app y «¡Nueva versión 1.0.3!» en las siguientes
const aviso = D => D.pagina.nueva ? `<span class="nuevo">¡Nueva${D.version.codigo === 1 ? '' : ` versión ${D.version.nombre}`}!</span>` : '';

// En las demás páginas solo va una fila de botones, para que la app elegida quede arriba del todo
const selector = actual => `<nav class="wrap cursel" aria-label="Elegir curso">
${actual ? `  <a class="inicio" href="./" aria-label="Inicio: todos los cursos"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3l10 9h-3v8h-5v-6h-4v6H5v-8H2z"/></svg><span>Inicio</span></a>\n` : ''}  <span>Curso:</span>
${lista.map(D => `  <a href="${D.pagina.archivo}" style="--c:${D.color}"${D === actual ? ' aria-current="page"' : ''} aria-label="${D.curso}º de Primaria"><img src="${D.pagina.icono}" alt="">${D.curso}º</a>\n`).join('')}</nav>
`;

// En la portada, que tiene su propio diseño (docs/portada.css), cada tarjeta lleva el color de su app
const parada = D => `      <a class="card ccard" style="--c:${D.color}" href="${D.pagina.archivo}">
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
// Lo que ocupa la versión web, que se guarda entera la primera vez que se abre
const pesoWeb = D => Math.round(readdirSync(docs(D.web), { recursive: true, withFileTypes: true }).reduce((s, e) => s + (e.isFile() ? statSync(join(e.parentPath || e.path, e.name)).size : 0), 0) / 1048576);
const probar = D => `      <a class="btn big" href="${D.web}/" data-goatcounter-click="probar-${D.curso}" data-goatcounter-title="Probar ${D.curso}º sin instalar"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4l13 8-13 8z"/></svg> Probar sin instalar</a>
      <p class="aviso">Se prueba en el navegador y su partida se guarda aparte de la app. La primera vez descarga unos ${pesoWeb(D)} MB: mejor con wifi.</p>
`;
const WEB = 'https://labusquedadeltesoro.com/';
const compartir = D => {
  const url = WEB + (D ? D.pagina.archivo : '');
  const texto = D ? `He encontrado esta app gratis para repasar ${D.curso}º de Primaria jugando: ${D.pagina.titulo}. Sin anuncios y para Android y iPhone.` : `He encontrado estas apps gratis para repasar Primaria jugando (${nombres.join(', ').replace(/, (?=[^,]*$)/, ' y ')}). Sin anuncios y para Android y iPhone.`;
  return `  <section class="wrap" id="compartir">
    <div class="card contact">
      <div class="e" aria-hidden="true">📣</div>
      <div>
        <h2>Pásalo al grupo de clase</h2>
        <p>¿Conoces a otra familia o a un profe a quien le pueda venir bien? Mándaselo con un toque.</p>
        <a class="btn wa" data-goatcounter-click="compartir-${D ? D.curso : 'portada'}" data-goatcounter-title="Compartir por WhatsApp" href="https://wa.me/?text=${encodeURIComponent(`${texto} ${url}`)}" target="_blank" rel="noopener">Compartir por WhatsApp</a>
      </div>
    </div>
  </section>
`;
};

// Contador de visitas (web/visitas.json): sin código no se carga nada. Solo va en la web, nunca en las apps
const { codigo } = JSON.parse(readFileSync(join(root, 'web', 'visitas.json'), 'utf8'));
if (codigo && !/^[a-z0-9-]+$/.test(codigo)) { console.error('❌ web/visitas.json: «codigo» es solo el nombre de la cuenta, sin https ni goatcounter.com'); process.exit(1); }
const visitas = codigo ? `<script data-goatcounter="https://${codigo}.goatcounter.com/count" async src="js/visitas.js"></script>\n` : '';
const visitasPrivacidad = codigo ? `    <h3>Visitas de la web</h3>
    <p>La web labusquedadeltesoro.com cuenta sus visitas y las veces que se pulsan los botones de descargar, probar y compartir, para saber si resulta útil. Usa GoatCounter, un servicio que no pone cookies ni crea perfiles: anota la página, la web de la que se viene, el tipo de navegador, el tamaño de la pantalla y el país. <a href="https://www.goatcounter.com/privacy" target="_blank" rel="noopener">Más información</a> (en inglés). Las apps no lo usan, ni instaladas ni en el navegador.</p>
` : '';

// Opiniones reales y con permiso (web/opiniones.json). Sin opiniones, la sección no sale
const escapar = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const opiniones = JSON.parse(readFileSync(join(root, 'web', 'opiniones.json'), 'utf8')).opiniones;
for (const o of opiniones) if (!o.texto || !o.quien || o.permiso !== true) { console.error(`❌ web/opiniones.json: a una opinión le falta el texto, quién la escribe o el permiso: «${String(o.texto).slice(0, 40)}»`); process.exit(1); }
for (const o of opiniones) if (o.destacado && !o.texto.includes(o.destacado)) { console.error(`❌ web/opiniones.json: el trozo destacado no está en el texto de la opinión: «${o.destacado}»`); process.exit(1); }
const textoOpinion = o => o.destacado ? escapar(o.texto).replace(escapar(o.destacado), t => `<mark>${t}</mark>`) : escapar(o.texto);
const seccionOpiniones = D => {
  const l = opiniones.filter(o => !D || !o.curso || o.curso === D.curso).slice(0, 6);
  return l.length ? `  <section class="wrap" id="opiniones">
    <div class="tablon">
      ${(D ? [D] : lista).map(x => `<span class="tb tb${x.curso}"></span>`).join('')}
      <h2>Lo que cuentan las familias${l.some(o => /profe|maestr/i.test(o.quien)) ? ' y los profes' : ''}</h2>
      <div class="opiniones">
${l.map(o => `        <figure><blockquote>${textoOpinion(o)}</blockquote><figcaption>${escapar(o.quien)}</figcaption></figure>\n`).join('')}      </div>
    </div>
  </section>
` : '';
};
const opinar = D => {
  const cuerpo = `Curso: ${D ? D.curso + 'º' : ''}\nSoy (madre, padre, profe...): \n\nMi opinión:\n\n\n¿Podemos publicarla en la web? (sí / no): \n¿Cómo quieres firmar? (por ejemplo, «Madre de una niña de ${D ? D.curso : 2}º»): `;
  return `        <p class="opinar">¿Os está gustando? <a href="mailto:labusquedadeltesoro.primaria@gmail.com?subject=${encodeURIComponent('Mi opinión de La Búsqueda del Tesoro')}&amp;body=${encodeURIComponent(cuerpo.replace(/\n/g, '\r\n'))}">Cuéntanos vuestra experiencia</a>.</p>\n`;
};

// Datos para los buscadores (schema.org): qué es cada app, para quién y que es gratis
const app = D => ({
  '@type': 'MobileApplication', '@id': `${WEB}${D.pagina.archivo}#app`, name: `La Búsqueda del Tesoro: ${D.pagina.titulo} (${D.curso}º de Primaria)`, url: WEB + D.pagina.archivo,
  description: D.descripcion, image: WEB + D.pagina.icono, applicationCategory: 'EducationalApplication', operatingSystem: 'Android 8, iOS 16.4', softwareVersion: D.version.nombre,
  inLanguage: 'es', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
  educationalLevel: `${D.curso}º de Primaria`, typicalAgeRange: `${D.curso + 5}-${D.curso + 6}`, audience: { '@type': 'EducationalAudience', educationalRole: 'student' },
  author: { '@type': 'Person', name: 'Nacho Rodríguez' },
});
const google = D => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': D ? [app(D)] : [{ '@type': 'WebSite', name: 'La Búsqueda del Tesoro', url: WEB, inLanguage: 'es' }, ...lista.map(app)] }).replace(/</g, '\\u003c')}</script>\n`;

const unir = l => l.join(', ').replace(/, (?=[^,]*$)/, ' y ');

/** Cambia lo que hay entre la marca de inicio y la de fin; si la página no la tiene, avisa. */
function poner(html, pagina, ini, fin, nuevo) {
  const a = html.indexOf(ini), b = html.indexOf(fin, a);
  if (a < 0 || b < 0) { console.error(`❌ docs/${pagina}: falta la marca ${ini.trim()}`); process.exit(1); }
  return html.slice(0, a + ini.length) + nuevo + html.slice(b);
}
// Windows no dibuja los emojis de banderas (enseña las letras «GB»), así que en la web la bandera es un dibujo (.bandera en estilo.css)
const BANDERA = '<i class="bandera"></i>';
function guardar(pagina, html) {
  html = html.replaceAll('🇬🇧', BANDERA);
  const antes = existsSync(docs(pagina)) ? readFileSync(docs(pagina), 'utf8').replace(/\r\n/g, '\n') : '';
  if (html !== antes) writeFileSync(docs(pagina), html);
  console.log(`${html !== antes ? '✏️  Actualizada' : '✅ Al día'}: docs/${pagina}`);
}

for (const [pagina, D] of [['index.html', null], ...lista.map(D => [D.pagina.archivo, D])]) {
  const antes = readFileSync(docs(pagina), 'utf8').replace(/\r\n/g, '\n');
  let html = poner(antes, pagina, '<!-- auto:cursos -->', '<!-- /auto -->', texto);
  html = poner(html, pagina, '<!-- auto:google -->\n', '<!-- /auto -->', google(D));
  html = poner(html, pagina, '<!-- auto:compartir -->\n', '<!-- /auto -->', compartir(D));
  html = poner(html, pagina, '<!-- auto:opiniones -->\n', '<!-- /auto -->', seccionOpiniones(D));
  html = poner(html, pagina, '<!-- auto:opinar -->\n', '        <!-- /auto -->', opinar(D));
  html = poner(html, pagina, '<!-- auto:visitas -->\n', '<!-- /auto -->', visitas);
  if (D) {
    html = poner(html, pagina, '<!-- auto:selector -->\n', '<!-- /auto -->', selector(D));
    html = poner(html, pagina, '<!-- auto:probar -->\n', '      <!-- /auto -->', probar(D));
    html = poner(html, pagina, '<!-- auto:contenidos -->\n', '      <!-- /auto -->', `      <p class="vertodo"><a class="btn" href="${archivoContenidos(D)}">Ver todos los contenidos de ${D.curso}º</a></p>\n`);
    html = html.replace(/(<!-- auto:megas -->)[^<]*/g, `$1${D.megas}`);
  } else html = poner(html, pagina, '<!-- auto:tarjetas -->\n', '      <!-- /auto -->', lista.map(parada).join(''));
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
    html = poner(html, pagina, '<!-- auto:temarios -->', '<!-- /auto -->', unir(lista.map(x => `<a href="${archivoContenidos(x)}">contenidos de ${x.curso}º</a>`)));
  }
  guardar(pagina, html);
  if (D) guardar(archivoContenidos(D), paginaContenidos(D, html, selector(D), visitas));
  if (D) guardar(D.pagina.privacidad, poner(readFileSync(docs(D.pagina.privacidad), 'utf8').replace(/\r\n/g, '\n'), D.pagina.privacidad, '<!-- auto:visitas -->\n', '<!-- /auto -->', visitasPrivacidad));
}
guardar('404.html', poner(readFileSync(docs('404.html'), 'utf8').replace(/\r\n/g, '\n'), '404.html', '<!-- auto:selector -->\n', '<!-- /auto -->', selector(null)));
const paginas = ['', ...lista.flatMap(D => [D.pagina.archivo, archivoContenidos(D), D.pagina.privacidad])];
guardar('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paginas.map(p => `  <url><loc>${WEB}${p}</loc></url>\n`).join('')}</urlset>\n`);
