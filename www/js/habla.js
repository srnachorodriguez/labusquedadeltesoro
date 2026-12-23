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
    .map(x => (/€$/.test(x) ? enEuros(parseInt(x)) : /^\d/.test(x) ? words(Number(x)) : SIGNOS[x] || x.trim()))
    .filter(tieneLetras).map(x => [x, 'es']);
}
/** Los signos, con palabras: la voz los lee mejor así. */
const legible = t => t.replace(/ \+ /g, ' más ').replace(/ − /g, ' menos ').replace(/ = \?/g, ' son… ').replace(/ \?/g, ' cuánto').replace(/ = /g, ' son ').replace(/ > /g, ' es mayor que ').replace(/ < /g, ' es menor que ');
const partes = x => (Array.isArray(x) ? x : [[x, 'es']]);

/** Lo que se oye al salir la pregunta. */
export function diPregunta(q) {
  if (q.gen) return q.say ? partes(q.say).flatMap(([t]) => trozos(t, NOMBRES)) : trozos(q.q, NOMBRES);
  if (q.say) return partes(q.say);
  const p = [[q.q, 'es']];
  if (q.listen) p.push([q.en, 'en']);
  else if (q.show && !q.mudo && !q.show.includes('___') && /\p{L}{2}/u.test(q.show)) p.push([q.show, 'es']);
  return p;
}

/** Lo que se oye al tocar el altavoz de una opción (o una tarjeta). Nada si leerla es el ejercicio. */
export function diOpcion(q, t, nombres = {}) {
  if (q.mudo || String(t).startsWith('<svg')) return [];
  if (q.ol) return tieneLetras(t) ? [[t, q.ol]] : [];
  const nombre = nombres[t] || (q.gen && NOMBRES[t]);
  if (nombre) return [[nombre, 'es']];
  if (OPCIONES[t]) return [[OPCIONES[t], 'es']];
  if (/^\d+( €)?$/.test(t)) return trozos(t);
  return tieneLetras(t) ? [[t, 'es']] : [];
}

export const diExplicacion = q => (!q.e ? [] : q.esay ? q.esay : q.gen ? trozos(q.e, NOMBRES) : [[legible(q.e), 'es']]);
export const diPista = (q, texto, nombres = {}) => (texto === q.hint && !q.gen ? [[texto, 'es']] : trozos(texto, { ...NOMBRES, ...nombres }));
export const diLectura = r => r.say || [[r.title, r.lang || 'es'], [r.lang ? r.text : legible(r.text), r.lang || 'es']];

/** Frases de los ejercicios que no salen del contenido. */
export const PISTAS_FIJAS = [
  'He quitado una que no es. Compara despacio las que quedan.', 'Te he puesto la primera. Sigue tú con las demás.', 'va con', 'Busca tú las demás.',
  'va en', 'Piensa por qué y sigue tú.', 'Hay uno que no está', 'Hay 2 que no están', 'en su sitio. ¿Cuál será?', 'Todos están en su sitio. ¡Compruébalo!',
  '«En punto» es cuando la aguja larga está arriba del todo.', '«Y media» es media vuelta de la aguja larga. La corta se queda a mitad de camino entre dos números.',
  'Ahora verás cuánto llevas puesto. Empieza por la moneda o el billete más grande que no se pase.', '¡Ya casi lo tienes! Esta parte puedes hacerla sin pista.',
  '¿Cuál será?', 'en su sitio.', 'está en su sitio'
];
export const FRASES = { repaso: 'Vamos a repasar lo que has fallado. Aquí no pierdes estrellas.' };
