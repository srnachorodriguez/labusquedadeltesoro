// Cursos en los que las preguntas se oyen (los que ponen «habla: true» en su ficha tema-curso.js; hoy, 1º).
// Aquí se decide qué se dice en cada momento. Lo usan el juego y tools/textos.mjs, que saca de aquí lo que hay que grabar:
// así no puede sonar nada que no esté en la lista. Todo son partes [texto, idioma].
//
// Lo escrito a mano se graba entero. Lo que se genera solo (cuentas, pistas) se dice por trozos: «¿Cuánto es?», «siete», «más», «dos».
import { words } from './numwords.js';
import { NOMBRES } from './generators.js';

const SIGNOS = { '+': 'más', '−': 'menos', '=': 'son', '>': 'es mayor que', '<': 'es menor que' };
const OPCIONES = { '+': 'más', '−': 'menos', '>': 'mayor que', '<': 'menor que', '=': 'igual a', '¿ ?': 'los de preguntar', '¡ !': 'los de sorpresa' };
const tieneLetras = t => /[\p{L}\p{N}]/u.test(t);
const DIBUJO = /(?:[0-9#*]\uFE0F?\u20E3|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?)*)/gu;
const enEuros = n => (n === 1 ? 'un euro' : `${words(n)} euros`);

/** Corta un texto en trozos que se repiten mucho, para no grabar cada combinación. */
export function trozos(texto, nombres = {}) {
  const t = String(texto).replace(/\d\d:\d\d( →)?/g, ' ').replace(/___|→/g, ' ').replace(DIBUJO, x => (nombres[x] ? `«${nombres[x]}»` : ' '));
  return (t.match(/\d+ €|\d+|[+−=<>]|[^\d+−=<>.,:;…()«»\n]+/g) || [])
    .map(x => (/€$/.test(x) ? enEuros(parseInt(x)) : /^\d/.test(x) ? words(Number(x)) : Object.prototype.hasOwnProperty.call(SIGNOS, x) ? SIGNOS[x] : x.trim()))   // «constructor» (5º) también existe en todo objeto
    .filter(tieneLetras).map(x => [x, 'es']);
}
/** Los signos, con palabras: la voz los lee mejor así. */
const legible = t => t.replace(/ \+ /g, ' más ').replace(/ − /g, ' menos ').replace(/ = \?/g, ' son… ').replace(/ \?/g, ' cuánto').replace(/ = /g, ' son ').replace(/ > /g, ' es mayor que ').replace(/ < /g, ' es menor que ');
const partes = x => (Array.isArray(x) ? x : [[x, 'es']]);

// Las letras sueltas se dicen por su nombre («be», «eme»): escritas solas, la voz grabada no las lee siempre igual.
const LETRAS = { b: 'be', c: 'ce', d: 'de', f: 'efe', g: 'ge', h: 'hache', j: 'jota', k: 'ka', l: 'ele', m: 'eme', n: 'ene', ñ: 'eñe', p: 'pe', q: 'cu', r: 'erre', s: 'ese', t: 'te',
  v: 'uve', w: 'uve doble', x: 'equis', z: 'zeta', ch: 'che', ll: 'elle', rr: 'erre doble', qu: 'cu, u', gu: 'ge, u', bl: 'be, ele', br: 'be, erre' };
const nombreLetra = x => LETRAS[x.toLowerCase()] || (/^y$/i.test(x) ? 'i griega' : x.toLowerCase());
const PAREJA = /(?<![\p{L}'’-])(\p{Lu}\p{Ll}?) (\p{Ll}{1,2})(?![\p{L}'’-])/gu; // «M m», «Ch ch»
const SUELTA = /(?<![\p{L}'’-])(ch|ll|rr|qu|gu|bl|br|[bcdfghjklmnñpqrstvwxz])(?![\p{L}'’-])/giu; // la «y» no: casi siempre es una palabra
// Los relojes digitales se dicen cifra a cifra («tres, cero cero»): con «tres en punto» se oiría ya la respuesta.
const RELOJ = /\b(\d\d):(\d\d)\b/g;
const relojDigital = (_, h, m) => `${words(Number(h))}, ${m === '00' ? 'cero cero' : words(Number(m))}`;
function conLetras(t) {
  t = t.replace(RELOJ, relojDigital).replace(/\b00\b/g, 'cero cero');
  if (/^\p{L}$/u.test(t)) return nombreLetra(t) + (t !== t.toLowerCase() ? ' mayúscula' : '');
  return t.replace(PAREJA, (m, a, b) => (a.toLowerCase() === b ? nombreLetra(b) : m)).replace(SUELTA, nombreLetra).replace(/([\p{L} ]+): \1(?!\p{L})/gu, '$1');
}
const dicho = ps => ps.map(([t, l]) => [l === 'es' ? conLetras(t) : t, l]);

/** Tarjetas y opciones que están en inglés: también se dicen en inglés dentro de una pista. */
const enIngles = q => new Set((q.ol === 'en' ? [q.a, ...(q.o || []), ...(q.fixed || []), ...(q.p || []), ...(q.g || [])].flat(3) : q.enSide ? (q.p || []).map(x => x[q.enSide === 'L' ? 0 : 1]) : []).filter(x => typeof x === 'string'));

/** Lo que se oye al salir la pregunta. */
export const diPregunta = q => dicho(pregunta(q));
function pregunta(q) {
  if (q.gen) return q.say ? partes(q.say).flatMap(([t]) => trozos(t, NOMBRES)) : trozos(q.q, NOMBRES);
  if (q.say) return partes(q.say);
  const p = [[q.q, 'es']];
  if (q.listen) p.push([q.en, 'en']);
  else if (q.show && !q.mudo && !q.show.includes('___') && /\p{L}{2}/u.test(q.show)) p.push([q.show, 'es']);
  return p;
}

/** Lo que se oye al tocar el altavoz de una opción (o una tarjeta). Nada si leerla es el ejercicio. */
export const diOpcion = (q, t, nombres = {}) => dicho(opcion(q, t, nombres));
function opcion(q, t, nombres) {
  if (q.mudo || String(t).startsWith('<svg')) return [];
  if (q.ol) return tieneLetras(t) ? [[t, q.ol]] : [];
  if (enIngles(q).has(t)) return [[t, 'en']];
  const propio = o => (Object.prototype.hasOwnProperty.call(o, t) ? o[t] : null);   // «constructor» es una palabra de 5º y también algo que todo objeto trae de serie
  const nombre = propio(nombres) || (q.gen && propio(NOMBRES));
  if (nombre) return [[nombre, 'es']];
  if (propio(OPCIONES)) return [[OPCIONES[t], 'es']];
  if (/^\d+( €)?$/.test(t)) return trozos(t);
  return tieneLetras(t) ? [[t, 'es']] : [];
}

export const diExplicacion = q => dicho(!q.e ? [] : q.esay ? q.esay : q.gen ? trozos(q.e, NOMBRES) : [[legible(q.e), 'es']]);
export function diPista(q, texto, nombres = {}) {
  if (texto === q.hint && !q.gen) return dicho([[texto, 'es']]);
  const en = enIngles(q);
  return dicho(trozos(texto, { ...NOMBRES, ...nombres }).map(([t]) => [t, en.has(t) ? 'en' : 'es']));
}
export const diLectura = r => dicho(r.say || [[r.title, r.lang || 'es'], [r.lang ? r.text : legible(r.text), r.lang || 'es']]);

/** Frases de los ejercicios que no salen del contenido. */
export const PISTAS_FIJAS = [
  'He quitado una que no es. Compara despacio las que quedan.', 'Te he puesto la primera. Sigue tú con las demás.', 'va con', 'Busca tú las demás.',
  'va en', 'Piensa por qué y sigue tú.', 'Hay uno que no está', 'Hay 2 que no están', 'en su sitio. ¿Cuál será?', 'Todos están en su sitio. ¡Compruébalo!',
  '«En punto» es cuando la aguja larga está arriba del todo.', '«Y media» es media vuelta de la aguja larga. La corta se queda a mitad de camino entre dos números.',
  'Ahora verás cuánto llevas puesto. Empieza por la moneda o el billete más grande que no se pase.', '¡Ya casi lo tienes! Esta parte puedes hacerla sin pista.',
  '¿Cuál será?', 'en su sitio.', 'está en su sitio'
];
export const FRASES = { repaso: 'Vamos a repasar lo que has fallado. Aquí no pierdes estrellas.' };
