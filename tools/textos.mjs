// Todo lo que la app dice en voz alta en un curso. Lo usan tools/elevenlabs.mjs (para generar las voces)
// y tools/validate-content.mjs (para avisar de las que faltan).
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Debe coincidir con hash() de www/js/util.js
function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0');
}
const key = (text, lang) => hash(`${lang}|${text.trim()}`);

// Las frases con {name} se graban también sin el nombre: la app las dice así cuando el nombre del niño no está grabado
// (nunca usa la voz del sistema). Debe coincidir con sinNombre() de www/js/audio.js
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function sinNombre(text, name) {
  if (!name) return text;
  const n = escRe(name), b = '(?![\\p{L}\\p{N}])';
  return text.replace(new RegExp(`,\\s*${n}${b}`, 'gu'), '').replace(new RegExp(`${n}${b},\\s*`, 'gu'), '').replace(new RegExp(`\\s*${n}${b}`, 'gu'), '')
    .replace(/\s+([!?.,])/g, '$1').replace(/\s+/g, ' ').trim()
    .replace(/^([¡¿«"]*)(\p{Ll})/u, (m, a, c) => a + c.toUpperCase());
}

/** Textos con voz de la app montada en `carpeta` (la que devuelve prepararCurso): clave -> { text, lang } */
export async function reunirTextos(carpeta, nombre = null) {
  const root = pathToFileURL(carpeta + '/');
  const read = p => JSON.parse(readFileSync(new URL(p, root)));
  const { default: tema } = await import(new URL('js/tema-curso.js', root));
  const texts = new Map();
  const add = (text, lang = 'es') => { if (text && !/\{\w+\}/.test(text)) texts.set(key(text, lang), { text: text.trim(), lang }); };

  const m = read('content/manifest.json');
  const masc = read(m.mascots);
  for (const list of Object.values(masc.phrases)) list.forEach(t => { add(t); add(sinNombre(t, '{name}')); if (nombre) add(t.replace(/\{name\}/g, nombre)); });
  // Saludo de cada mascota con su nombre original (el que se oye al elegirla).
  // (el artículo debe coincidir con artOf de www/js/tema.js)
  for (const x of masc.mascots) { const art = x.art || (['ballena', 'tortuga', 'zorrita', 'estrella'].includes(x.species) ? 'la' : 'el'); add(`¡Hola! Soy ${x.name}, ${art} ${x.species}.`); add(`¡Hola! Soy ${art} ${x.species}.`); }
  // Frases de la temática del curso (bienvenida, tutorial…): su ficha js/tema-curso.js
  for (const t of Object.values(tema.say)) add(t);
  add('Lee la ficha del tesoro y luego a jugar.');
  // Frases fijas de la app: speak('...') y los textos del tutorial (text/say entre comillas simples).
  const appJs = readFileSync(new URL('js/app.js', root), 'utf8');
  for (const [, t] of appJs.matchAll(/speak\('([^'\\]+)'/g)) add(t);
  const tuto = appJs.slice(appJs.indexOf('function tutorial()'), appJs.indexOf('let i = 0;', appJs.indexOf('function tutorial()')));
  for (const [, t] of tuto.matchAll(/(?:text|say): '([^'\\]+)'/g)) add(t);
  // Cursos en los que las preguntas se oyen: se pregunta a habla.js, el mismo que usa el juego
  const { diPregunta, diOpcion, diExplicacion, diPista, diLectura, trozos, PISTAS_FIJAS, FRASES } = await import(new URL('js/habla.js', root));
  const { generate } = await import(new URL('js/generators.js', root));
  await import(new URL('js/generators5.js', root));
  await import(new URL('js/generators6.js', root));
  const { words } = await import(new URL('js/numwords.js', root));
  function hablado(isl) {
    const di = partes => partes.forEach(([t, l]) => add(t, l));
    const una = q => {
      di(diPregunta(q)); di(diExplicacion(q));
      if (q.hint) di(diPista(q, q.hint, isl.names));
      const textos = [...(q.t === 'tf' ? ['Sí', 'No'] : []), q.a, ...(q.o || []), ...(q.fixed || []), ...(q.t === 'order' ? [...q.a, ...(q.x || [])] : []), ...(q.p || []).flat(), ...(q.g || []).flatMap(([n, l]) => [n, ...l])].filter(x => typeof x === 'string');
      for (const t of textos) di(diOpcion(q, t, isl.names));
      // Las pistas de unir y clasificar nombran las tarjetas aunque leerlas sea el ejercicio
      if (['match', 'sort'].includes(q.t)) for (const t of textos) di(diPista(q, isl.names?.[t] || t, isl.names));
    };
    for (let n = 0; n <= 100; n++) add(words(n));
    for (const l of isl.levels) {
      if (l.reading) di(diLectura(l.reading));
      (l.items || []).forEach(una);
      for (const g of l.gen || []) generate({ ...g, n: 3000 }).forEach(una); // tantas que salen todas las frases posibles
    }
  }
  for (const ref of m.islands) {
    const isl = read(ref.file);
    for (const l of isl.levels) {
      if (l.reading && !tema.habla) { const lang = l.reading.lang || 'es'; add(l.reading.vozTitulo || l.reading.title, lang); add(l.reading.voz || l.reading.text, lang); }
      // Audio en inglés de los ejercicios (escuchar, decir la palabra al acertar, relacionar)
      for (const it of l.items || []) {
        if (it.listen && it.en) add(it.en, 'en');
        if (it.sayAfter) add(it.sayAfter, it.sayLang || 'es');
        if (it.enSide && it.p) for (const pr of it.p) add(pr[it.enSide === 'L' ? 0 : 1], 'en');
      }
    }
    if (tema.habla) hablado(isl);
    // Aviso de premio bloqueado (debe coincidir con app.js y lockReason de avatar.js)
    for (const it of read(m.avatar).frames) if (it.unlock?.medal === ref.id || it.unlock?.medal === isl.id) add(`Este premio se consigue así: Conquista ${isl.name}.`);
  }
  if (tema.habla) for (const t of [...PISTAS_FIJAS.flatMap(x => trozos(x)).map(([x]) => x), ...Object.values(FRASES)]) add(t);
  for (const it of [...read(m.avatar).frames, ...read(m.avatar).pets]) if (it.unlock?.trophies) add(`Este premio se consigue así: Consigue ${it.unlock.trophies} trofeos.`);
  return texts;
}
