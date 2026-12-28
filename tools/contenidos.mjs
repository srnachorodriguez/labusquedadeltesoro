// Página con todos los contenidos de un curso (docs/segundo-contenidos.html, docs/cuarto-contenidos.html...).
// La escribe entera tools/portada.mjs con las zonas y los niveles de la app: no se edita a mano.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { carpetaPropia } from './curso.mjs';

const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Asignaturas del curso, con sus zonas y los títulos de sus niveles. */
export function asignaturas(curso) {
  const leer = f => JSON.parse(readFileSync(join(carpetaPropia(curso), f), 'utf8'));
  return leer('content/manifest.json').islands.map(i => leer(i.file)).map(I => ({
    id: I.id, nombre: I.short, emoji: I.id === 'ingles' ? '🇬🇧' : I.emoji, lang: I.lang, descripcion: I.description, niveles: I.levels.length,
    zonas: I.zones.map(z => ({ nombre: z.name, emoji: z.emoji, descripcion: z.description, niveles: I.levels.filter(l => l.zone === z.id).map(l => l.title) })),
  }));
}

export const archivoContenidos = D => D.pagina.archivo.replace(/\.html$/, '-contenidos.html');

/** La página usa el mismo diseño que la del curso, que se lee de su HTML. */
export function paginaContenidos(D, htmlCurso, selector, visitas = '') {
  const A = asignaturas(D.curso), total = A.reduce((s, a) => s + a.niveles, 0);
  const de = re => htmlCurso.match(re)?.[0] || '';
  const url = `https://labusquedadeltesoro.com/${archivoContenidos(D)}`;
  const nombres = A.map(a => a.nombre).join(', ').replace(/, (?=[^,]*$)/, A.at(-1).nombre.startsWith('I') ? ' e ' : ' y ');
  const titulo = `Contenidos de ${D.curso}º de Primaria · ${D.pagina.titulo}`;
  const descripcion = `Lista completa de contenidos de la app gratuita de ${D.curso}º de Primaria: ${total} niveles de ${nombres}, basados en el currículo de Andalucía.`;
  return `<!DOCTYPE html>
<!-- Generada por tools/contenidos.mjs (npm run portada): no la edites a mano. -->
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titulo)} · La Búsqueda del Tesoro</title>
<meta name="description" content="${esc(descripcion)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
${de(/<meta property="og:image" [^>]*>/)}
<meta property="og:url" content="${url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_ES">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${url}">
${de(/<meta name="theme-color"[^>]*>/)}
${de(/<link rel="icon"[^>]*>/)}
${de(/<link rel="apple-touch-icon"[^>]*>/)}
<link rel="stylesheet" href="estilo.css">
</head>
${de(/<body[^>]*>/)}
<header class="top">
  <div class="wrap bar">
    <a class="marca" href="./" title="Ir al inicio"><img src="${D.pagina.icono}" alt=""><b>La Búsqueda del Tesoro<small>${D.curso}º de Primaria</small></b></a>
    <nav>${A.map(a => `<a href="#${a.id}">${esc(a.nombre)}</a>`).join('')}</nav>
  </div>
</header>
<main>
${selector}
  ${de(/<div class="curso [^>]*>/)}
  <section class="wrap contenidos">
    <h1>Contenidos de ${D.curso}º de Primaria</h1>
    <p>Todo lo que se trabaja en <b>${esc(D.pagina.titulo)}</b>: ${total} niveles de ${esc(nombres)}, basados en el currículo de Primaria de Andalucía (LOMLOE).</p>
    <p class="botones"><a class="btn pri" href="${D.pagina.archivo}">Ver la app de ${D.curso}º</a><a class="btn" href="${D.web}/" data-goatcounter-click="probar-${D.curso}" data-goatcounter-title="Probar ${D.curso}º sin instalar">Probar sin instalar</a></p>
  </section>
${A.map(a => `  <section class="wrap" id="${a.id}">
    <div class="card">
      <h2>${a.emoji} ${esc(a.nombre)} <small>${a.niveles} niveles</small></h2>
      <p${a.lang ? ` lang="${a.lang}"` : ''}>${esc(a.descripcion)}</p>
      <div class="zonas">
${a.zonas.map(z => `        <div class="zona"><h3>${z.emoji} ${esc(z.nombre)}</h3><p${a.lang ? ` lang="${a.lang}"` : ''}>${esc(z.descripcion)}</p><ul${a.lang ? ` lang="${a.lang}"` : ''}>${z.niveles.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>`).join('\n')}
      </div>
    </div>
  </section>`).join('\n')}
  </div>
</main>
${visitas}</body>
</html>
`;
}
