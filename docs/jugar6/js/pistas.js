// Pistas de los ejercicios de Matemáticas: explican cómo empezar, sin decir el resultado.
// Cada una recibe la pregunta ya generada. Los tipos que se tocan (reloj, monedas…) tienen la suya en manipular.js.
const nums = q => (String(q.show || '').match(/\d+/g) || []).map(Number);
const LADOS = 'Sigue el borde con el dedo y cuenta los lados sin repetir ninguno.';
const CIFRAS = 'Empieza por la derecha: unidades, decenas (de 10 en 10), centenas (de 100 en 100) y unidades de millar (de 1000 en 1000).';

const PISTAS = {
  add: q => { const [a, b] = nums(q); return a >= 10 || b >= 10 ? 'Suma primero las decenas y después las unidades. Al final, júntalo todo.' : 'Empieza por el número mayor y cuenta hacia delante.'; },
  sub: q => { const [a, b] = nums(q); return `Piénsalo al revés: ¿cuánto le falta al ${b} para llegar al ${a}?`; },
  mul: q => { const [t, k] = nums(q); return k > 2 ? `Si sabes que ${t} × ${k - 1} = ${t * (k - 1)}, solo te falta sumar otra vez ${t}.` : `Piensa en el ${t} repetido ${k === 1 ? 'una vez' : 'dos veces'}.`; },
  mulsum: () => 'Cuenta cuántas veces se repite el número en la suma.',
  emojimul: () => 'Suma un grupo detrás de otro: todos tienen los mismos.',
  missing: q => (q.show.includes('+') ? 'Empieza en el número que ya tienes y mira cuánto falta hasta el resultado. También puedes restar.' : 'Piensa cuánto hay que quitarle al primer número para que quede el resultado.'),
  compare: () => 'Mira cuántas cifras tienen y compáralas empezando por la izquierda. La parte abierta del signo mira al número mayor.',
  place: () => 'Las cifras van en este orden desde la derecha: unidades, decenas y centenas.',
  place4: () => CIFRAS,
  seq: () => 'Mira dos números que van seguidos: ¿cuánto cambia de uno al otro? Siempre cambia lo mismo.',
  neighbor: q => (/antes/.test(q.q) ? '«Justo antes» es el número por el que pasas antes de llegar. Cuenta despacio hacia atrás.' : '«Justo después» es el siguiente al contar. Dilo en voz alta.'),
  evenodd: () => 'Mira solo la última cifra: ¿se puede repartir entre dos sin que sobre nada?',
  double: q => (/mitad/.test(q.q) ? 'Reparte el número en dos partes iguales. Empieza por las decenas.' : 'El doble es el número dos veces. Suma primero las decenas.'),
  round10: () => 'Mira las unidades: si son menos de 5, la decena más cercana es la de abajo. Si son 5 o más, la de arriba.',
  roundto: () => 'Mira la cifra que va justo a la derecha de la que redondeas: con 5 o más se sube, con menos de 5 se queda.',
  clock: () => 'La aguja corta dice la hora. Con la larga, cuenta de 5 en 5 desde el 12.',
  digital: () => 'Lo que va detrás de los dos puntos son los minutos. Si pasan de 30, se dice cuánto falta para la hora siguiente.',
  coins: () => 'Empieza por las que más valen y ve sumando las demás de una en una.',
  change: () => 'Cuenta desde lo que cuesta hasta lo que pagas: eso es lo que te devuelven.',
  shape: q => (q.t === 'num' ? LADOS : null),
  div: q => { const [a, b] = nums(q); return `Repasa la tabla del ${b}: ¿qué número por ${b} da ${a}?`; },
  by10: () => 'Cuenta los ceros: al multiplicar se añaden y al dividir se quitan.',
  frac: q => {
    if (q.picSvg) return 'Abajo va el número de partes que hay en total. Arriba, solo las coloreadas.';
    if (q.t === 'num') return 'Primero divide la cantidad entre el número de abajo. Después multiplica por el de arriba.';
    return q.fixed ? 'Las partes son igual de grandes en las dos. ¿Dónde hay más partes?' : null;
  },
  roman: () => 'I = 1, V = 5, X = 10, L = 50, C = 100. Si una letra pequeña va delante de una grande, se resta.',
  units: q => (q.t === 'num' ? 'Piensa primero cuántas unidades pequeñas caben en una grande. Después multiplica.' : null),
  perim: () => 'Suma todos los lados, también los que no llevan número: los que están enfrente miden lo mismo.',
  chart: q => (/moda/.test(q.q) ? 'Busca la barra más alta.' : /total/.test(q.q) ? 'Suma los votos de todas las barras, de una en una.' : /más tiene/.test(q.q) ? 'Lee las dos barras y resta la pequeña de la grande.' : 'Busca su dibujo abajo y sube hasta el final de la barra.'),
  check: q => (/ [+-] /.test(q.show) ? 'Haz la cuenta contraria: si suma, resta; y si resta, suma. ¿Vuelves al primer número?' : 'Haz la cuenta contraria: si multiplica, divide; y si divide, multiplica. ¿Vuelves al primer número?'),
  // 1º
  contar: () => 'Señala cada dibujo con el dedo y cuenta en voz alta.',
  recuento: () => 'Señala solo los que son iguales al de la pregunta.',
  oyenum: () => 'Pulsa el altavoz y escucha otra vez. ¿Qué cifra suena primero?',
  amigos: () => 'Levanta los diez dedos y baja los que ya tienes. ¿Cuántos quedan?',
  bloques: () => 'Cada barra azul vale 10. Cuenta las barras y después los cuadrados amarillos.',
  du: () => 'La primera cifra son las decenas. La segunda, las unidades.',
  fila: () => 'El primero es el que está junto a la bandera. Cuenta desde ahí.',
  sumadib: () => 'Cuenta todos los dibujos seguidos.',
  restadib: () => 'Los tachados ya no están. Cuenta solo los demás.',
  tres: () => 'Suma primero dos números. Después, suma el otro.',
  decenas: () => 'Quita los ceros, haz la cuenta y vuelve a ponerlos.',
  huecosuma: () => 'Empieza en el número que tienes y cuenta con los dedos hasta llegar al resultado.',
  monedas: () => 'Empieza por lo que más vale y ve sumando.',
  figura: q => (q.t === 'num' ? LADOS : 'Fíjate en los lados. ¿Cuántos hay? ¿Son iguales?'),
  patron: () => 'Di los dibujos en voz alta, uno a uno. ¿Qué trozo se repite?',
  simetria: () => 'Imagina que doblas el papel por la línea. ¿Coinciden los dos lados?',
  grafico: () => 'Cada dibujo vale uno. Mira bien la fila y cuenta.'
};

/** Primer paso de una cuenta en vertical: solo las unidades. */
function cuenta(q) {
  const [a, b] = q.col.map(x => Number(String(x).slice(-1))), coma = q.col.some(x => String(x).includes(','));
  const ini = coma ? 'Empieza por la última cifra de la derecha' : 'Empieza por las unidades';
  if (q.op === '−') return a >= b ? `${ini}: ${a} − ${b}.` : `${ini}: a ${a} no le puedes quitar ${b}, así que haz ${a + 10} − ${b} y te llevas 1.`;
  const r = q.op === '×' ? a * b : a + b, llevo = Math.floor(r / 10);
  return `${ini}: ${a} ${q.op || '+'} ${b} = ${r}.${llevo ? ` Escribe el ${r % 10} y te llevas ${llevo}.` : ''}`;
}

function caja({ a, b, c }) {
  if (String(a).includes(',')) return 'Divide como si no hubiera coma. Cuando bajes la primera cifra decimal, pon la coma en el cociente.';
  if (c < 10 && b > 9) return `Prueba a multiplicar ${b} por 2, por 3, por 4… hasta acercarte a ${a} sin pasarte.`;
  if (c < 10) return `Busca en la tabla del ${b} el número que más se acerca a ${a} sin pasarse.`;
  const s = String(a), n = [1, 2, 3, 4].find(k => Number(s.slice(0, k)) >= b);
  return `Empieza por la izquierda: ¿cuántas veces cabe el ${b} en ${s.slice(0, n)}? Esa es la primera cifra del cociente.`;
}

/** Sin pista propia, se acota el resultado. El margen se desplaza para que la respuesta no quede siempre en el centro. */
function entre(a) {
  const ancho = Math.max(6, Math.round(a * .3)), lo = Math.max(0, a - 1 - Math.floor(Math.random() * (ancho - 2)));
  return `Es un número entre ${lo} y ${lo + ancho}. Lee otra vez los datos con calma.`;
}

/** Texto de la pista de una pregunta generada, o null si no tiene. */
export function pistaDe(g, q) {
  if (q.col) return cuenta(q);
  if (q.div) return caja(q.div);
  return PISTAS[g]?.(q) || null;
}
export const pistaNumero = q => q.hint || (q.col ? cuenta(q) : q.div ? caja(q.div) : entre(Number(q.a)));
