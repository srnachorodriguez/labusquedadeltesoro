// Generadores de Matemáticas de 5º: números grandes, divisiones largas, fracciones, decimales, medidas, figuras y datos.
// Se suman a los de generators.js y se piden igual desde los JSON de contenido: { "g": "grande", "n": 4, "min": 10000, "max": 99999 }
import { rand, pick, shuffle, uniq } from './util.js';
import { words, cifra } from './numwords.js';
import { GEN, fracWords } from './generators.js';

export const INK = '#1b2a38', COL = ['#e8587a', '#3f8fd6', '#57a83d', '#e9a51f', '#8e6bc4'];
export const red = n => Math.round(n * 1e6) / 1e6; // quita el error de los decimales del ordenador
export const txt = (x, y, t, s = 18, c = INK, a = 'middle') => `<text x="${x}" y="${y}" font-size="${s}" font-weight="700" text-anchor="${a}" fill="${c}">${t}</text>`;
export const svg = (w, h, b) => `<svg viewBox="0 0 ${w} ${h}">${b}</svg>`;
export const mcd = (a, b) => (b ? mcd(b, a % b) : a);
/** Dos respuestas falsas distintas de la buena, sacadas de una lista de errores típicos. */
export const otras = (a, lista, n = 2) => uniq(shuffle(lista).filter(x => x !== a && x !== '' && !/NaN|undefined|-/.test(x))).slice(0, n);
export const signo = (a, b) => (a > b ? '>' : a < b ? '<' : '=');
const SIGNOS = ['<', '>', '='];
export const conSigno = (a, b, s, e) => ({ t: 'mc', q: '¿Qué signo va en el hueco?', show: `${a}  ___  ${b}`, a: s, o: SIGNOS.filter(x => x !== s), fixed: SIGNOS, e });
export const ordenar = (lista, asc, e) => { const a = [...lista].sort((x, y) => (asc ? x.v - y.v : y.v - x.v)).map(x => x.t); return { t: 'order', q: asc ? 'Ordena de menor a mayor' : 'Ordena de mayor a menor', a, sep: '  ', e: `${a.join(asc ? ' < ' : ' > ')}.${e ? ' ' + e : ''}` }; };
/** Número con d decimales que no acaba en cero. */
export const dec = (lo, hi, d) => { const f = 10 ** d; let n; do { n = rand(Math.ceil(lo * f), Math.floor(hi * f)); } while (n % 10 === 0); return n / f; };
/** Número de n cifras sin ningún cero, para multiplicar por él. */
export const sinCeros = n => Number(Array.from({ length: n }, () => rand(1, 9)).join(''));

const LUGAR = ['unidades', 'decenas', 'centenas', 'unidades de millar', 'decenas de millar', 'centenas de millar', 'unidades de millón', 'decenas de millón'];
const suma = n => [...String(n)].map((c, i, all) => Number(c) * 10 ** (all.length - 1 - i)).filter(Boolean).map(x => cifra(x)).join(' + ');

/** Fracción escrita una encima de otra, para dibujos. */
const dibujaFrac = (k, d, enteros = 0) => {
  const total = Math.max(1, enteros || Math.ceil(k / d)), w = 104, c = pick(COL);
  let o = '';
  for (let e = 0; e < total; e++) for (let i = 0; i < d; i++) {
    const cx = 52 + e * w, p = t => { const a = t / d * 2 * Math.PI - Math.PI / 2; return `${(cx + 44 * Math.cos(a)).toFixed(1)} ${(52 + 44 * Math.sin(a)).toFixed(1)}`; };
    o += `<path d="M${cx} 52L${p(i)}A44 44 0 ${d === 1 ? 1 : 0} 1 ${p(i + 1)}Z" fill="${e * d + i < k ? c : '#fff'}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  }
  return svg(total * w, 104, o);
};

/** Ángulo con su transportador. */
function angulo(g, conMedida = true) {
  const R = 120, X = 150, Y = 150, p = (a, r) => { const t = a * Math.PI / 180; return [(X + r * Math.cos(t)).toFixed(1), (Y - r * Math.sin(t)).toFixed(1)]; };
  let o = '';
  if (conMedida) {
    o += `<path d="M${X - R} ${Y}A${R} ${R} 0 0 1 ${X + R} ${Y}Z" fill="#d8f0ff" fill-opacity=".85" stroke="${INK}" stroke-width="3"/>`;
    for (let a = 0; a <= 180; a += 10) { const [x1, y1] = p(a, R), [x2, y2] = p(a, R - (a % 30 ? 8 : 13)); o += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${INK}" stroke-width="${a % 30 ? 1.6 : 2.6}"/>`; if (a % 30 === 0 || a === 90) { const [x, y] = p(a, R - 26); o += txt(x, Number(y) + (a === 0 || a === 180 ? -3 : 5), a, 13); } }
  }
  const [ax, ay] = p(g, 142), [mx, my] = p(g, 34);
  o += `<path d="M${X} ${Y}L${X + 34} ${Y}A34 34 0 0 0 ${mx} ${my}Z" fill="#e8587a" fill-opacity=".45"/><path d="M${X + 142} ${Y}H${X}L${ax} ${ay}" fill="none" stroke="#c22c50" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${X}" cy="${Y}" r="5" fill="${INK}"/>`;
  return svg(300, 172, o);
}
const claseAngulo = g => (g < 90 ? 'agudo' : g === 90 ? 'recto' : g < 180 ? 'obtuso' : 'llano');

/** Plano con ejes. cosas: [{ x, y, t, z }]; toca: dibuja un punto que se puede tocar en cada cruce. */
function plano(cosas, n = 6, toca = false) {
  const L = 38, X = x => 34 + x * L, Y = y => 14 + (n - y) * L;
  let o = `<rect x="${X(0)}" y="${Y(n)}" width="${n * L}" height="${n * L}" fill="#fff7dc"/>`;
  for (let i = 0; i <= n; i++) o += `<path d="M${X(i)} ${Y(0)}V${Y(n)}M${X(0)} ${Y(i)}H${X(n)}" stroke="${i ? '#d3c39a' : INK}" stroke-width="${i ? 1.5 : 4}"/>${txt(X(i), Y(0) + 21, i, 15)}${i ? txt(X(0) - 14, Y(i) + 5, i, 15) : ''}`;
  for (const c of cosas) o += c.t ? `<text x="${X(c.x)}" y="${Y(c.y) + 9}" font-size="25" text-anchor="middle">${c.t}</text>` : `<circle cx="${X(c.x)}" cy="${Y(c.y)}" r="8" fill="#e8587a" stroke="${INK}" stroke-width="3"/>`;
  if (toca) for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) o += `<circle data-z="(${x}, ${y})" cx="${X(x)}" cy="${Y(y)}" r="13" fill="#3f8fd6" fill-opacity=".28"/>`;
  return svg(n * L + 50, n * L + 42, o);
}

/** Barras, línea o sectores con los mismos datos. */
function ejes(max, paso) {
  let o = ''; const H = 130, y = v => 150 - v / max * H;
  for (let v = 0; v <= max; v += paso) o += `<path d="M34 ${y(v)}H292" stroke="${v ? '#d9ceb0' : INK}" stroke-width="${v ? 1.5 : 3}"/>${txt(28, y(v) + 5, v, 13, INK, 'end')}`;
  return [o, y];
}
const NOTA_CAJA = 'Baja las cifras de una en una y no te saltes ninguna.';

Object.assign(GEN, {
  // ---------- Números grandes ----------
  /** Leer, escribir y seguir números grandes. { min, max, redondos: cifras finales a cero } */
  grande(p) {
    const lo = p.min ?? 10000, hi = p.max ?? 99999, z = 10 ** (p.ceros ?? pick([0, 0, 1, 2, 3])), n = Math.max(lo, Math.floor(rand(lo, hi) / z) * z), s = String(n);
    const k = pick(['leer', 'escribir', 'teclear', 'vecino']);
    const cambia = () => { const i = rand(0, s.length - 1), j = rand(0, s.length - 1), a = [...s]; [a[i], a[j]] = [a[j], a[i]]; return Number(a.join('')); };
    let f = []; for (let g = 0; g < 60 && f.length < 2; g++) { const x = pick([cambia(), n + 10 ** rand(1, s.length - 1), n - 10 ** rand(1, s.length - 2)]); if (x !== n && String(x).length === s.length && !f.includes(x)) f.push(x); }
    const e = `${cifra(n)} se lee «${words(n)}».`;
    if (k === 'leer') return { t: 'mc', q: '¿Cómo se lee este número?', show: cifra(n), a: words(n), o: f.map(words), wide: true, e };
    if (k === 'escribir') return { t: 'mc', q: '¿Qué número es?', show: words(n), small: true, a: cifra(n), o: f.map(x => cifra(x)), wide: true, e };
    if (k === 'teclear') return { t: 'num', q: 'Escríbelo con cifras', show: words(n), small: true, a: n, e, hint: 'Escribe primero lo que va delante de «mil» o de «millones». Después, siempre tres cifras más, con ceros si hace falta.' };
    const m = Math.random() < .5, x = m ? Math.ceil((n + 1) / 1000) * 1000 - 1 : Math.ceil((n + 1) / 1000) * 1000; // justo en el cambio de millar
    return m ? { t: 'num', q: `¿Qué número va justo después del ${cifra(x)}?`, a: x + 1, e: `${cifra(x)} y uno más son ${cifra(x + 1)}.`, hint: 'Los nueves del final se convierten en ceros y sube la cifra de delante.' }
      : { t: 'num', q: `¿Qué número va justo antes del ${cifra(x)}?`, a: x - 1, e: `${cifra(x)} menos uno son ${cifra(x - 1)}.`, hint: 'Los ceros del final se convierten en nueves y baja la cifra de delante.' };
  },
  /** Valor de una cifra, componer y descomponer. { min, max } */
  valor(p) {
    let n; do { n = rand(p.min ?? 10000, p.max ?? 999999); } while (new Set(String(n).replace(/0/g, '')).size < String(n).replace(/0/g, '').length || String(n).replace(/0/g, '').length < 3);
    const s = String(n), L = s.length, k = pick(['valor', 'valor', 'lugar', 'componer', 'falta']);
    const i = pick([...s].map((c, j) => (c === '0' ? -1 : j)).filter(j => j >= 0)), c = Number(s[i]), pos = L - 1 - i, v = c * 10 ** pos;
    const hint = 'Cuenta los sitios desde la derecha: unidades, decenas, centenas y otra vez lo mismo, pero con los millares.';
    if (k === 'valor') return { t: 'mc', q: `¿Cuánto vale la cifra ${c}?`, show: cifra(n), a: cifra(v), o: otras(cifra(v), [cifra(c), cifra(v * 10), cifra(v / 10 >= 1 ? v / 10 : v * 100), cifra(v * 100)]), e: `El ${c} está en las ${LUGAR[pos]}: vale ${cifra(v)}.`, hint };
    if (k === 'lugar') return { t: 'mc', q: `¿En qué lugar está el ${c}?`, show: cifra(n), a: LUGAR[pos], o: otras(LUGAR[pos], [LUGAR[pos + 1], LUGAR[pos - 1] || LUGAR[2], LUGAR[pos + 3] || LUGAR[pos - 2] || LUGAR[0]]), wide: true, e: `El ${c} está en las ${LUGAR[pos]}.`, hint };
    if (k === 'componer') return { t: 'num', q: '¿Qué número es?', show: suma(n), small: true, a: n, e: `${suma(n)} = ${cifra(n)}.`, hint: 'Mira cuántas cifras tiene el primer sumando: esas tendrá el número. Donde no haya nada, va un cero.' };
    return { t: 'num', q: `¿Qué falta para formar el ${cifra(n)}?`, show: suma(n).split(' + ').map(x => (x === cifra(v) ? '?' : x)).join(' + '), small: true, a: v, e: `${cifra(n)} = ${suma(n)}.`, hint };
  },
  /** Redondear. { to: [1000, 10000], min, max } */
  redondear(p) {
    const to = pick(p.to || [1000, 10000]), nm = { 100: 'a la centena', 1000: 'a la unidad de millar', 10000: 'a la decena de millar', 100000: 'a la centena de millar' }[to];
    let n; do { n = rand(p.min ?? 10000, p.max ?? 99999); } while (n % to === 0 || n < to);
    const b = Math.floor(n / to) * to, r = Math.round(n / to) * to, c = Number(String(n).padStart(9, '0')[9 - String(to).length + 1]);
    return { t: 'mc', q: `Redondea ${nm}`, show: cifra(n), a: cifra(r), o: [cifra(r === b ? b + to : b), cifra(r === b ? b - to || b + 2 * to : b + 2 * to)], e: `La cifra de la derecha es ${c}: ${c >= 5 ? '5 o más, se sube' : 'menos de 5, se queda'}. ${cifra(n)} se redondea a ${cifra(r)}.`, hint: 'Mira la cifra que va justo a la derecha de la que redondeas: con 5 o más se sube, con menos de 5 se queda.' };
  },
  comparar(p) {
    const a = rand(p.min ?? 10000, p.max ?? 999999), i = 10 ** rand(1, String(a).length - 1), b = Math.random() < .12 ? a : Math.max(1, a + pick([-1, 1]) * rand(1, 9) * i), s = signo(a, b);
    return { ...conSigno(cifra(a), cifra(b), s, s === '=' ? 'Son el mismo número.' : `${cifra(Math.max(a, b))} es el mayor: tiene más cifras o gana en la primera cifra distinta. El signo se abre hacia él.`), hint: 'Cuenta las cifras. Si tienen las mismas, compáralas desde la izquierda hasta que haya una distinta.' };
  },
  ordena(p) {
    const base = rand(p.min ?? 10000, p.max ?? 99999), s = new Set([base]); let g = 0;
    while (s.size < 4 && g++ < 200) { const x = base + pick([-1, 1]) * rand(1, 9) * 10 ** rand(1, String(base).length - 1); if (x >= 1000) s.add(x); }
    return { ...ordenar([...s].map(v => ({ v, t: cifra(v) })), Math.random() < .6), hint: 'Mira primero cuál tiene más cifras. Si tienen las mismas, compáralas desde la izquierda.' };
  },

  // ---------- Cuentas ----------
  /** Sumas y restas grandes, en vertical. { op: '+' | '−', min, max, limit } */
  masmenos(p) {
    const op = p.op ?? pick(['+', '−']); let a, b, g = 0;
    do { a = rand(p.min ?? 10000, p.max ?? 499999); b = rand(p.min2 ?? 1000, p.max2 ?? a); } while ((op === '+' ? a + b > (p.limit ?? 999999) : b >= a) && g++ < 300);
    const r = op === '+' ? a + b : a - b;
    return { t: 'num', q: '¿Cuánto es?', show: `${cifra(a)} ${op} ${cifra(b)}`, col: [a, b], op, a: r, paper: true, e: `${cifra(a)} ${op} ${cifra(b)} = ${cifra(r)}.${op === '−' ? ` Prueba: ${cifra(r)} + ${cifra(b)} = ${cifra(a)}.` : ''}` };
  },
  /** Multiplicar en vertical por n cifras, con sus resultados parciales. { cifras: 2 o 3, min, max } */
  por(p) {
    const n = p.cifras ?? 2, a = rand(p.min ?? 102, p.max ?? 999), b = sinCeros(n), d = [...String(b)].reverse().map(Number), parts = d.map(x => a * x);
    return { t: 'num', q: '¿Cuánto es?', show: `${cifra(a)} × ${b}`, col: [a, b], op: '×', parts, a: a * b, paper: true, e: `${cifra(a)} × ${b} = ${cifra(a * b)}. Las filas: ${parts.map(x => cifra(x)).join(', ')}.` };
  },
  /** Dividir en caja. { min2, max2: divisor; min, max: cociente; rest: pide el resto; decenas: divisor acabado en cero } */
  entre(p) {
    let b = rand(p.min2 ?? 11, p.max2 ?? 49); if (p.decenas) b = Math.max(1, Math.round(b / p.decenas)) * p.decenas;
    const c = rand(p.min ?? 11, p.max ?? 99), r = p.rest ? rand(0, b - 1) : 0, a = b * c + r;
    return { t: 'num', q: p.rest ? 'Divide. ¿Cuál es el cociente y cuánto sobra?' : '¿Cuánto es?', show: `${cifra(a)} : ${b}`, div: { a, b, c, r: p.rest ? r : null }, a: c, e: `${cifra(a)} : ${b} = ${c}${p.rest ? ` y el resto es ${r}` : ''}. Prueba: ${b} × ${c}${r ? ` + ${r}` : ''} = ${cifra(a)}. ${NOTA_CAJA}` };
  },
  /** La prueba de la división: divisor × cociente + resto = dividendo. */
  prueba() {
    const b = rand(3, 25), c = rand(11, 60), r = rand(0, b - 1), a = b * c + r, k = pick(['dividendo', 'bien', 'bien', 'resto']);
    if (k === 'dividendo') return { t: 'num', q: `El divisor es ${b}, el cociente ${c} y el resto ${r}. ¿Cuál es el dividendo?`, show: `${b} × ${c} + ${r} = ?`, a, long: true, paper: true, e: `${b} × ${c} = ${b * c}, y ${b * c} + ${r} = ${a}.`, hint: 'Multiplica el divisor por el cociente y después suma el resto.' };
    if (k === 'resto') { const x = rand(1, b - 1), mal = b + rand(0, 4), ok = Math.random() < .5; return { t: 'tf', q: `Al dividir entre ${b}, ¿puede sobrar ${ok ? x : mal}?`, a: ok, e: ok ? `Sí: ${x} es menor que ${b}.` : `No: el resto siempre es menor que el divisor. Si sobran ${mal}, cabe otra vez el ${b}.`, hint: 'El resto tiene que ser siempre más pequeño que el divisor.' }; }
    const mal = Math.random() < .5, cc = mal ? c + pick([-1, 1]) : c;
    return { t: 'tf', q: '¿Está bien esta división? Haz la prueba.', show: `${a} : ${b} = ${cc}, resto ${r}`, small: true, a: !mal, paper: true, e: `${b} × ${cc} + ${r} = ${b * cc + r}. ${mal ? `No sale ${a}: está mal. El cociente es ${c}.` : `Sale ${a}: está bien.`}`, hint: `Multiplica ${b} × ${cc} y suma ${r}. ¿Te sale ${a}?` };
  },
  /** Multiplicar y dividir por 10, 100 y 1000. { dec: con decimales } */
  ceros(p) {
    const f = pick([10, 100, 1000]), z = String(f).length - 1, por = Math.random() < .5, Z = ['un cero', 'dos ceros', 'tres ceros'][z - 1], L = z === 1 ? 'un lugar' : `${z} lugares`;
    if (p.dec) {
      const n = por ? dec(1, 60, rand(1, 3)) : f < 1000 && rand(0, 1) ? dec(12, 90, 1) : rand(12, 980), r = red(por ? n * f : n / f);
      return { t: 'num', q: '¿Cuánto es?', show: `${cifra(n)} ${por ? '×' : ':'} ${cifra(f)}`, a: r, dec: true, e: `La coma se mueve ${L} a la ${por ? 'derecha' : 'izquierda'}: ${cifra(r)}.`, hint: `Mueve la coma tantos lugares como ceros hay. Al ${por ? 'multiplicar, hacia la derecha: el número crece' : 'dividir, hacia la izquierda: el número se hace pequeño'}.` };
    }
    const n = rand(2, 99) * pick([1, 1, 10]), m = n * f;
    return por ? { t: 'num', q: '¿Cuánto es?', show: `${n} × ${cifra(f)}`, a: m, e: `Se ${z > 1 ? 'añaden' : 'añade'} ${Z}: ${cifra(m)}.`, hint: 'Cuenta los ceros del 10, 100 o 1000 y añádelos al final.' }
      : { t: 'num', q: '¿Cuánto es?', show: `${cifra(m)} : ${cifra(f)}`, a: n, e: `Se ${z > 1 ? 'quitan' : 'quita'} ${Z} del final: ${n}.`, hint: 'Cuenta los ceros del 10, 100 o 1000 y quítalos del final.' };
  },
  /** Operaciones combinadas. */
  combinadas() {
    let a, b, c, s, r, e; const k = rand(1, 7);
    a = rand(2, 12); b = rand(2, 9); c = rand(2, 9);
    if (k === 1) { s = `${a} + ${b} × ${c}`; r = a + b * c; e = `Primero ${b} × ${c} = ${b * c}. Después, ${a} + ${b * c} = ${r}.`; }
    if (k === 2) { s = `(${a} + ${b}) × ${c}`; r = (a + b) * c; e = `Primero el paréntesis: ${a} + ${b} = ${a + b}. Después, ${a + b} × ${c} = ${r}.`; }
    if (k === 3) { const x = b * c + rand(1, 20); s = `${x} − ${b} × ${c}`; r = x - b * c; e = `Primero ${b} × ${c} = ${b * c}. Después, ${x} − ${b * c} = ${r}.`; }
    if (k === 4) { a = b + rand(1, 9); s = `(${a} − ${b}) × ${c}`; r = (a - b) * c; e = `Primero el paréntesis: ${a} − ${b} = ${a - b}. Después, ${a - b} × ${c} = ${r}.`; }
    if (k === 5) { s = `${a} + ${b * c} : ${b}`; r = a + c; e = `Primero ${b * c} : ${b} = ${c}. Después, ${a} + ${c} = ${r}.`; }
    if (k === 6) { const x = rand(2, 9), y = rand(2, 9); s = `${b} × ${c} + ${x} × ${y}`; r = b * c + x * y; e = `Primero las dos multiplicaciones: ${b * c} y ${x * y}. Después se suman: ${r}.`; }
    if (k === 7) { const x = rand(1, b * c - 1); s = `(${x} + ${b * c - x}) : ${b}`; r = c; e = `Primero el paréntesis: ${b * c}. Después, ${b * c} : ${b} = ${c}.`; }
    return { t: 'num', q: '¿Cuánto es?', show: s, a: r, e, hint: 'Primero, lo de dentro del paréntesis. Luego, multiplicaciones y divisiones. Al final, sumas y restas.' };
  },
  /** Cuadrados y cubos. */
  potencia() {
    const cubo = Math.random() < .4, x = cubo ? rand(2, 5) : rand(2, 12), ex = cubo ? 3 : 2, S = cubo ? '³' : '²', v = x ** ex, mul = Array(ex).fill(x).join(' × '), k = pick(['calc', 'calc', 'mul', 'leer', 'base']);
    const e = `${x}${S} = ${mul} = ${v}.`, hint = 'El número pequeño dice cuántas veces se multiplica el grande por sí mismo.';
    if (k === 'calc') return { t: 'num', q: '¿Cuánto es?', show: `${x}${S}`, a: v, e, hint };
    if (k === 'mul') return { t: 'mc', q: '¿Qué multiplicación es?', show: `${x}${S}`, a: mul, o: otras(mul, [`${x} × ${ex}`, Array(ex === 2 ? 3 : 2).fill(x).join(' × '), x === 2 ? `2 + ${ex + 1}` : `${x} + ${ex}`]), e, hint };
    if (k === 'leer') return { t: 'mc', q: '¿Cómo se lee?', show: `${x}${S}`, a: `${words(x)} al ${cubo ? 'cubo' : 'cuadrado'}`, o: [`${words(x)} al ${cubo ? 'cuadrado' : 'cubo'}`, `${words(x)} por ${words(ex)}`], wide: true, e: `Con un ${ex} arriba se dice «al ${cubo ? 'cubo' : 'cuadrado'}».` };
    return { t: 'mc', q: '¿Cómo se escribe como potencia?', show: mul, a: `${x}${S}`, o: otras(`${x}${S}`, [`${x}${cubo ? '²' : '³'}`, `${ex}${x === 2 ? '²' : x === 3 ? '³' : ''}`.replace(/^\d$/, `${x + 1}${S}`), `${x + 1}${S}`]), e: `El ${x} se repite ${ex} veces: ${x}${S}.`, hint };
  },
  /** Múltiplos, divisores y reglas del 2, 3, 5 y 10. */
  multiplo() {
    const k = pick(['multiplo', 'divisor', 'regla', 'regla']);
    if (k === 'multiplo') { const t = rand(3, 12), a = t * rand(3, 12), o = []; while (o.length < 2) { const x = a + rand(-8, 8); if (x > 0 && x % t && !o.includes(x)) o.push(x); } return { t: 'mc', q: `¿Cuál es múltiplo de ${t}?`, a: String(a), o: o.map(String), e: `${t} × ${a / t} = ${a}: está en la tabla del ${t}.`, hint: `Los múltiplos de ${t} son los números de su tabla.` }; }
    if (k === 'divisor') { const n = pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48]), D = Array.from({ length: n }, (_, i) => i + 1).filter(x => n % x === 0 && x > 1 && x < n), N = Array.from({ length: 14 }, (_, i) => i + 2).filter(x => n % x); const a = pick(D); return { t: 'mc', q: `¿Cuál es divisor de ${n}?`, a: String(a), o: shuffle(N).slice(0, 2).map(String), e: `${n} : ${a} = ${n / a} y no sobra nada.`, hint: `Un divisor de ${n} lo divide sin que sobre nada.` }; }
    const t = pick([2, 3, 5, 10]), si = Math.random() < .5; let n; do { n = rand(21, 480); } while ((n % t === 0) !== si);
    const cifrasN = [...String(n)], R = { 2: `acaba en ${n % 10}, que ${si ? 'es' : 'no es'} par`, 5: `acaba en ${n % 10}${si ? '' : ', no en 0 ni en 5'}`, 10: `acaba en ${n % 10}${si ? '' : ', no en 0'}`, 3: `${cifrasN.join(' + ')} = ${cifrasN.reduce((x, y) => x + Number(y), 0)}, que ${si ? 'está' : 'no está'} en la tabla del 3` }[t];
    return { t: 'tf', q: `¿El ${n} es múltiplo de ${t}?`, a: si, e: `${si ? 'Sí' : 'No'}: ${R}.`, hint: { 2: 'Los múltiplos de 2 acaban en cifra par.', 5: 'Los múltiplos de 5 acaban en 0 o en 5.', 10: 'Los múltiplos de 10 acaban en 0.', 3: 'Suma sus cifras: si el resultado está en la tabla del 3, el número también.' }[t] };
  },
  /** Primo o compuesto. */
  primo() {
    const P = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47], C = Array.from({ length: 48 }, (_, i) => i + 2).filter(x => !P.includes(x)), div = n => P.find(x => n % x === 0);
    const hint = 'Prueba a dividirlo entre 2, 3, 5 y 7. Si alguna sale exacta, no es primo.';
    if (Math.random() < .5) { const si = Math.random() < .5, n = pick(si ? P : C); return { t: 'mc', q: '¿Es primo o compuesto?', show: String(n), a: si ? 'primo' : 'compuesto', o: [si ? 'compuesto' : 'primo'], fixed: ['primo', 'compuesto'], e: si ? `El ${n} solo se divide entre 1 y ${n}: es primo.` : `${n} = ${div(n)} × ${n / div(n)}: tiene más divisores, es compuesto.`, hint }; }
    const p = pick(P.slice(2)), o = shuffle(C.filter(x => Math.abs(x - p) < 14 && x % 2 | 0 || Math.abs(x - p) < 5)).slice(0, 2);
    return { t: 'mc', q: '¿Cuál es primo?', a: String(p), o: o.map(String), e: `El ${p} solo se divide entre 1 y ${p}. ${o.map(x => `${x} = ${div(x)} × ${x / div(x)}`).join('; ')}.`, hint };
  },

  // ---------- Fracciones ----------
  /** kinds: pic (también mayores que la unidad), leer, equiv, mixto, comparar, orden, suma, resta, de */
  quebrado(p) {
    const k = pick(p.kinds || ['pic']);
    if (k === 'pic') {
      const d = rand(2, 8), n = Math.random() < .5 ? rand(1, d - 1) : rand(d + 1, Math.min(3 * d - 1, 2 * d + 2)), a = `${n}/${d}`, tot = Math.ceil(n / d);
      return { t: 'mc', q: '¿Qué fracción está coloreada?', picSvg: dibujaFrac(n, d), ancho: tot > 1, a, o: otras(a, [`${d}/${n}`, `${n}/${d * tot}`, `${n + 1}/${d}`, `${n}/${d + 1}`]), e: `Cada figura tiene ${d} partes y hay ${n} coloreadas: ${a}.${n > d ? ' Es más que una entera.' : ''}`, hint: 'Abajo, en cuántas partes se divide cada figura. Arriba, cuántas hay coloreadas en total.' };
    }
    if (k === 'leer') { const d = rand(2, 12), n = rand(1, 2 * d - 1), a = fracWords(n, d); return { t: 'mc', q: '¿Cómo se lee?', show: `${n}/${d}`, a, o: otras(a, [fracWords(n, d === 12 ? 11 : d + 1), fracWords(n + 1, d), fracWords(n, d === 2 ? 4 : d - 1)]), wide: true, e: `${n}/${d} se lee «${a}».` }; }
    if (k === 'tipo') { const d = rand(2, 9), t = pick(['menor', 'igual', 'mayor']), n = t === 'igual' ? d : t === 'menor' ? rand(1, d - 1) : rand(d + 1, 2 * d + 2), F = ['menor que 1', 'igual a 1', 'mayor que 1'], a = F[['menor', 'igual', 'mayor'].indexOf(t)]; return { t: 'mc', q: '¿Cómo es esta fracción?', show: `${n}/${d}`, a, o: F.filter(x => x !== a), fixed: F, wide: true, e: t === 'igual' ? `Con ${d} partes de ${d} se completa la unidad.` : `Para formar la unidad hacen falta ${d} partes, y hay ${n}.`, hint: 'Compara el número de arriba con el de abajo.' }; }
    if (k === 'equiv') {
      const d = rand(2, 6); let n; do { n = rand(1, d - 1); } while (mcd(n, d) > 1); const f = rand(2, 5), hint = 'Multiplica o divide arriba y abajo por el mismo número.', e = `${n} × ${f} = ${n * f} y ${d} × ${f} = ${d * f}: ${n}/${d} = ${n * f}/${d * f}.`;
      if (Math.random() < .5) { const arriba = Math.random() < .5; return { t: 'num', q: '¿Qué número falta?', show: arriba ? `${n}/${d} = ?/${d * f}` : `${n}/${d} = ${n * f}/?`, a: arriba ? n * f : d * f, e, hint }; }
      const a = `${n * f}/${d * f}`; return { t: 'mc', q: `¿Cuál es equivalente a ${n}/${d}?`, a, o: otras(a, [`${n + f}/${d + f}`, `${n * f}/${d}`, `${n}/${d * f}`, `${n * f + 1}/${d * f}`]), e, hint };
    }
    if (k === 'mixto') {
      const d = rand(2, 8), w = rand(1, 3), r = rand(1, d - 1), n = w * d + r, a = `${w} y ${r}/${d}`, e = `${w === 1 ? 'Una entera son' : `${w} enteras son`} ${w * d}/${d}, y ${r} más: ${n}/${d} = ${a}.`, hint = `Cada entera tiene ${d} partes. ¿Cuántas enteras salen y cuántas partes sobran?`;
      if (Math.random() < .35) return { t: 'mc', q: '¿Qué número mixto es?', picSvg: dibujaFrac(n, d), ancho: true, a, o: otras(a, [`${w + 1} y ${r}/${d}`, `${w} y ${d - r}/${d}`, `${r} y ${w}/${d}`, `${w} y ${r}/${d + 1}`]), e, hint };
      if (Math.random() < .5) return { t: 'mc', q: 'Pásala a número mixto', show: `${n}/${d}`, a, o: otras(a, [`${w + 1} y ${r}/${d}`, `${r} y ${w}/${d}`, `${w} y ${r}/${n}`]), e, hint };
      return { t: 'num', q: '¿Qué número falta?', show: `${a} = ?/${d}`, a: n, e, hint: `Multiplica las enteras por ${d} y suma las que sobran.` };
    }
    if (k === 'comparar') {
      const mismoD = Math.random() < .5; let a, b, c, d;
      if (mismoD) { b = d = rand(3, 12); do { a = rand(1, b + 2); c = rand(1, b + 2); } while (a === c); } else { a = c = rand(1, 7); do { b = rand(2, 12); d = rand(2, 12); } while (b === d); }
      return { ...conSigno(`${a}/${b}`, `${c}/${d}`, signo(a / b, c / d), mismoD ? 'Las partes son iguales: es mayor la que tiene más partes.' : 'Hay las mismas partes: es mayor la que tiene el denominador más pequeño, porque sus partes son más grandes.'), hint: mismoD ? 'El de abajo es el mismo: mira el de arriba.' : 'El de arriba es el mismo. ¿Dónde son más grandes las partes: al partir en pocas o en muchas?' };
    }
    if (k === 'orden') { const mismoD = Math.random() < .5, x = rand(4, 11), s = shuffle(Array.from({ length: 9 }, (_, i) => i + (mismoD ? 1 : 2))).slice(0, 4); return { hint: mismoD ? 'El de abajo es el mismo: ordena por el de arriba.' : 'El de arriba es siempre 1: cuantas más partes, más pequeña es cada una.', ...ordenar(s.map(y => (mismoD ? { v: y / x, t: `${y}/${x}` } : { v: 1 / y, t: `1/${y}` })), Math.random() < .5, mismoD ? 'Mismo denominador: manda el de arriba.' : 'Mismo numerador: cuantas más partes, más pequeñas.') }; }
    if (k === 'suma' || k === 'resta') {
      const mas = k === 'suma', d = rand(3, 12), x = rand(mas ? 1 : 2, d), y = rand(1, mas ? d : x - 1), r = mas ? x + y : x - y, a = `${r}/${d}`, s = `${x}/${d} ${mas ? '+' : '−'} ${y}/${d}`, e = `Se ${mas ? 'suman' : 'restan'} los de arriba y el de abajo no cambia: ${a}.${r === d ? ' Es la unidad entera.' : ''}`, hint = `Las partes son del mismo tamaño, así que solo se ${mas ? 'suman' : 'restan'} las de arriba.`;
      if (Math.random() < .5) return { t: 'num', q: '¿Qué número falta?', show: `${s} = ?/${d}`, a: r, e, hint };
      return { t: 'mc', q: '¿Cuánto es?', show: s, a, o: otras(a, [mas ? `${r}/${2 * d}` : `${r}/${d - 1}`, `${r + 1}/${d}`, `${mas ? Math.abs(x - y) || r + 2 : x + y}/${d}`, `${r}/${d + 1}`]), e, hint };
    }
    const d = pick([2, 3, 4, 5, 6, 8, 10]), n = rand(1, d - 1), q = rand(2, 12), t = d * q;
    return { t: 'num', q: '¿Cuánto es?', show: `${n}/${d} de ${t}`, a: n * q, e: `${t} : ${d} = ${q}, y ${q} × ${n} = ${n * q}.`, hint: 'Divide entre el número de abajo y multiplica por el de arriba.' };
  },

  // ---------- Decimales ----------
  /** kinds: recta, leer, valor, comparar, orden, redondear, fraccion */
  coma(p) {
    const k = pick(p.kinds || ['leer']), D = ['décimas', 'centésimas', 'milésimas'], d = Math.min(pick(p.dec || [1, 2]), k === 'recta' ? 2 : 3);
    if (k === 'recta') {
      const a = d === 1 ? rand(0, 8) : rand(0, 60) / 10, paso = d === 1 ? .1 : .01, i = rand(1, 9), v = red(a + paso * i), X = j => 22 + j * 28;
      let o = `<path d="M10 62H314" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`; for (let j = 0; j <= 10; j++) o += `<path d="M${X(j)} ${j % 5 ? 54 : 48}V${j % 5 ? 70 : 76}" stroke="${INK}" stroke-width="3"/>`;
      o += txt(X(0), 98, cifra(a), 17) + txt(X(10), 98, cifra(red(a + paso * 10)), 17);
      const e = `De ${cifra(a)} a ${cifra(red(a + paso * 10))} hay 10 partes: cada una es una ${D[d - 1].slice(0, -1)}. La marca ${i} es ${cifra(v)}.`, hint = 'Cuenta las marcas desde la izquierda. Cada una vale 1 de la última cifra.';
      if (Math.random() < .55) { let z = ''; for (let j = 1; j < 10; j++) z += `<circle data-z="${cifra(red(a + paso * j))}" cx="${X(j)}" cy="62" r="12.5" fill="#3f8fd6" fill-opacity=".35" stroke="#1f6fd1" stroke-width="2"/>`; return { t: 'tap', q: `Toca el ${cifra(v)} en la recta`, svg: svg(324, 108, o + z), ancho: true, a: cifra(v), e, hint }; }
      return { t: 'num', q: '¿Qué número señala la flecha?', picSvg: svg(324, 108, o + `<path d="M${X(i)} 40l-9 -20h18z" fill="#e8587a" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`), ancho: true, a: v, dec: true, e, hint };
    }
    if (k === 'leer') {
      const e0 = rand(0, 30), f = 10 ** d; let n; do { n = rand(1, f - 1); } while (n % 10 === 0); const v = red(e0 + n / f), fem = s => s.replace(/uno$/, 'una').replace(/cientos/g, 'cientas').replace(/veintiuno/, 'veintiuna');
      const dice = (x, m) => `${e0 === 0 ? '' : `${e0 === 1 ? 'una' : fem(words(e0))} ${e0 === 1 ? 'unidad' : 'unidades'} y `}${fem(words(x))} ${x === 1 ? D[m - 1].slice(0, -1) : D[m - 1]}`, a = dice(n, d), e = `${cifra(v, d)} se lee «${a}».`;
      if (Math.random() < .5) return { t: 'mc', q: '¿Cómo se lee?', show: cifra(v, d), a, o: otras(a, [dice(n, d === 3 ? 2 : d + 1), dice(n, d === 1 ? 3 : d - 1), dice(n + 1 < f ? n + 1 : n - 1, d)]), wide: true, e, hint: 'Cuenta las cifras que hay detrás de la coma: una, décimas; dos, centésimas; tres, milésimas.' };
      return { t: 'num', q: 'Escríbelo con cifras', show: a, small: true, a: v, dec: true, e, hint: 'Décimas, una cifra detrás de la coma. Centésimas, dos. Milésimas, tres. Si faltan cifras, se ponen ceros justo detrás de la coma.' };
    }
    if (k === 'valor') { const s = uniq(shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])).slice(0, 2 + d), n = `${s[0]}${s[1]},${s.slice(2).join('')}`, L = ['decenas', 'unidades', ...D], i = rand(1, s.length - 1); return { t: 'mc', q: `¿En qué lugar está el ${s[i]}?`, show: n, a: L[i], o: otras(L[i], [L[0], L[1], L[2], L[3]]), e: `Detrás de la coma van las décimas, las centésimas y las milésimas. El ${s[i]} está en las ${L[i]}.`, hint: 'Busca la coma: a su izquierda están las unidades y a su derecha, las décimas.' }; }
    if (k === 'comparar') {
      const x = dec(0, 9, d), y = pick([red(x + pick([-1, 1]) * 10 ** -d), red(Math.floor(x * 10) / 10 + .1), red(Math.floor(x * 10) / 10), x, red(Math.floor(x) + rand(1, 9) / 10)]); if (y < 0) return GEN.coma(p);
      const mas = Math.random() < .4 && x === y, X = cifra(x), Y = mas ? cifra(y, Math.min(3, d + 1)) : cifra(y), s = signo(x, y);
      return { ...conSigno(X, Y, s, s === '=' ? 'Valen lo mismo: los ceros del final, detrás de la coma, no cambian nada.' : `${cifra(Math.max(x, y))} es mayor. No gana el que tiene más cifras: se comparan las unidades, luego las décimas y luego las centésimas.`), hint: 'Pon ceros al final hasta que tengan las mismas cifras detrás de la coma y compara.' };
    }
    if (k === 'orden') { const e0 = rand(0, 9), s = new Set(); let g = 0; while (s.size < 4 && g++ < 99) { const m = pick([1, 2, Math.max(2, d)]); s.add(red(e0 + dec(.05, .95, m))); } return { hint: 'Mira la primera cifra detrás de la coma. Si es la misma, mira la siguiente. Donde no hay cifra, imagina un cero.', ...ordenar([...s].map(v => ({ v, t: cifra(v) })), Math.random() < .6, 'Se miran primero las décimas, después las centésimas.') }; }
    if (k === 'redondear') { const x = dec(1, 20, d + 1), f = 10 ** (d - 1 || 0), a = d === 1 ? Math.round(x) : Math.round(red(x * 10)) / 10, u = d === 1 ? 1 : .1, b = red(x > a ? a + u : a - u), c = Number(cifra(x, d + 1).split(',')[1][d - 1]); return { t: 'mc', q: d === 1 ? 'Redondea a las unidades' : 'Redondea a las décimas', show: cifra(x), a: cifra(a), o: [cifra(b), cifra(red(a + (x > a ? -u : u)))], e: `La cifra siguiente es ${c}: ${c >= 5 ? 'se sube' : 'se queda'}. Sale ${cifra(a)}.`, hint: `Mira la cifra de las ${d === 1 ? 'décimas' : 'centésimas'}: con 5 o más se sube.` }; }
    // fracción decimal
    const m = rand(1, 3), f = 10 ** m; let n; do { n = rand(1, m === 1 ? 39 : 299); } while (n % 10 === 0); const v = n / f;
    if (Math.random() < .5) return { t: 'num', q: 'Escríbelo con coma', show: `${n}/${cifra(f)}`, a: v, dec: true, e: `Entre ${cifra(f)}: ${m} ${m === 1 ? 'cifra' : 'cifras'} detrás de la coma. ${n}/${cifra(f)} = ${cifra(v)}.`, hint: 'Cuenta los ceros de abajo: tantas cifras van detrás de la coma.' };
    const a = `${n}/${cifra(f)}`; return { t: 'mc', q: '¿Qué fracción es igual?', show: cifra(v), a, o: [1, 2, 3].filter(x => x !== m).map(x => `${n}/${cifra(10 ** x)}`), e: `Detrás de la coma hay ${m} ${m === 1 ? 'cifra' : 'cifras'}, así que abajo va ${cifra(f)}.`, hint: 'Cuenta las cifras que hay detrás de la coma: tantos ceros lleva el número de abajo.' };
  },
  /** Suma y resta con coma, en vertical. */
  comamas(p) {
    const op = p.op ?? pick(['+', '−']), da = rand(1, 2), db = rand(1, 2), d = Math.max(da, db); let a = dec(2, 90, da), b = dec(1, 60, db); if (op === '−' && b > a) [a, b] = [b, a];
    const r = red(op === '+' ? a + b : a - b); if (!r) return GEN.comamas(p);
    return { t: 'num', q: '¿Cuánto es?', show: `${cifra(a)} ${op} ${cifra(b)}`, col: [cifra(a, d).replace('\u00a0', ''), cifra(b, d).replace('\u00a0', '')], op, a: r, res: r.toFixed(d).replace('.', ','), paper: true, e: `${cifra(a)} ${op} ${cifra(b)} = ${cifra(r)}. La coma va debajo de la coma${da !== db ? ', y el hueco se completa con un cero' : ''}.` };
  },
  /** Multiplicar un decimal por un número entero de una cifra, o colocar la coma. */
  comapor() {
    if (Math.random() < .4) {
      const a = rand(12, 98), b = rand(2, 9), da = rand(1, 2), db = rand(0, 1), r = a * b, v = red(r / 10 ** (da + db)), X = cifra(a / 10 ** da), Y = cifra(b / 10 ** db), A = cifra(v);
      return { t: 'mc', q: `Si ${a} × ${b} = ${r}, ¿cuánto es ${X} × ${Y}?`, a: A, o: otras(A, [cifra(red(v * 10)), cifra(red(v / 10)), cifra(red(v * 100))]), e: `Hay ${da + db} ${da + db === 1 ? 'cifra' : 'cifras'} detrás de la coma entre los dos números. El resultado lleva las mismas: ${A}${(A.split(',')[1] || '').length < da + db ? ', porque los ceros del final se quitan' : ''}.`, hint: 'Cuenta cuántas cifras hay detrás de la coma en los dos números juntos.' };
    }
    const d = rand(1, 2), n = Number(String(sinCeros(d + 1))), a = n / 10 ** d, b = rand(2, 9), r = red(a * b);
    return { t: 'num', q: '¿Cuánto es?', show: `${cifra(a)} × ${b}`, col: [cifra(a, d), b], op: '×', a: r, res: r.toFixed(d).replace('.', ','), paper: true, e: `${n} × ${b} = ${n * b}. Con ${d} ${d === 1 ? 'cifra' : 'cifras'} detrás de la coma: ${cifra(r)}.` };
  },
  /** Dividir un decimal entre un número entero, en caja. { min2, max2 } */
  comaentre(p) {
    const b = rand(p.min2 ?? 2, p.max2 ?? 9), d = b > 9 ? 1 : rand(1, 2); let c; do { c = rand(d === 1 ? 11 : 101, d === 1 ? 99 : 499); } while (c % 10 === 0);
    const C = (c / 10 ** d).toFixed(d).replace('.', ','), A = (c * b / 10 ** d).toFixed(d).replace('.', ',');
    return { t: 'num', q: '¿Cuánto es?', show: `${A} : ${b}`, div: { a: A, b, c: C, r: null }, a: c / 10 ** d, e: `${A} : ${b} = ${C}. Al bajar la primera cifra decimal, se pone la coma en el cociente.` };
  },
  /** Porcentajes fáciles. */
  porciento() {
    const [t, f, dice] = pick([[50, 2, 'la mitad'], [25, 4, 'la cuarta parte'], [10, 10, 'la décima parte'], [100, 1, 'todo'], [20, 5, 'la quinta parte'], [75, 4, 'tres cuartos']]), q = rand(2, 20), n = f * q * (t === 10 ? 1 : pick([1, 2])), r = n * t / 100, e = t === 100 ? 'El 100 % es todo.' : t === 75 ? `La cuarta parte es ${n / 4}, y tres cuartos, ${r}.` : `El ${t} % es ${dice}: ${n} : ${f} = ${r}.`, hint = 'El 50 % es la mitad; el 25 %, la cuarta parte; el 10 %, se divide entre 10.';
    const k = pick(['calc', 'calc', 'rebaja']);
    if (k === 'rebaja' && t < 75) return { t: 'num', q: `Un juego cuesta ${n} € y lo rebajan un ${t} %. ¿Cuántos euros pagas?`, pic: '🏷️', a: n - r, e: `Te quitan ${r} €. Pagas ${n} − ${r} = ${n - r} €.`, hint: `Calcula primero cuánto te quitan. ${hint}`, long: true };
    return { t: 'num', q: '¿Cuánto es?', show: `${t} % de ${n}`, a: r, e, hint };
  },

  // ---------- Medir ----------
  /** Cambiar de unidad. { familia: 'long' | 'masa' | 'cap' | 'sup' } */
  unidad(p) {
    const F = { long: [['km', 'm', 1000], ['m', 'cm', 100], ['cm', 'mm', 10], ['m', 'mm', 1000], ['m', 'dm', 10], ['dm', 'cm', 10], ['km', 'hm', 10], ['hm', 'm', 100]], masa: [['kg', 'g', 1000], ['t', 'kg', 1000], ['g', 'mg', 1000], ['kg', 'hg', 10]], cap: [['l', 'ml', 1000], ['l', 'cl', 100], ['l', 'dl', 10], ['kl', 'l', 1000]], sup: [['m²', 'dm²', 100], ['dm²', 'cm²', 100], ['cm²', 'mm²', 100]] };
    const [g, c, f] = pick([].concat(p.familia).flatMap(x => F[x])), k = pick(['baja', 'baja', 'sube', 'coma', 'compara']), hint = p.familia === 'sup' ? 'Entre una unidad de superficie y la siguiente hay 100.' : `Recuerda: 1 ${g} son ${cifra(f)} ${c}.`;
    if (k === 'baja') { const n = rand(2, 40); return { t: 'num', q: `Pasa a ${c}`, show: `${n} ${g}`, a: n * f, u: c, e: `1 ${g} = ${cifra(f)} ${c}. ${n} × ${cifra(f)} = ${cifra(n * f)} ${c}.`, hint }; }
    if (k === 'sube') { const n = rand(2, 40); return { t: 'num', q: `Pasa a ${g}`, show: `${cifra(n * f)} ${c}`, a: n, u: g, e: `${cifra(n * f)} : ${cifra(f)} = ${n} ${g}.`, hint: `${hint} Ahora vas de pequeña a grande: divide.` }; }
    if (k === 'coma') { const n = dec(1, 9, 1); return { t: 'num', q: `Pasa a ${c}`, show: `${cifra(n)} ${g}`, a: red(n * f), dec: true, u: c, e: `${cifra(n)} × ${cifra(f)} = ${cifra(red(n * f))} ${c}.`, hint }; }
    const n = rand(2, 9), m = Math.random() < .2 ? n * f : Math.round(n * f * pick([.5, .9, 1.1, 1.5, .1])), s = signo(n * f, m);
    return { ...conSigno(`${n} ${g}`, `${cifra(m)} ${c}`, s, `${n} ${g} son ${cifra(n * f)} ${c}.`), hint: `Pásalo todo a ${c} y compara.` };
  },
  /** Horas, minutos y segundos. */
  tiempo() {
    const k = pick(['min', 's', 'hm', 'dura', 'dura', 'llega', 'h']), r2 = x => String(x).padStart(2, '0'), hint = '1 hora son 60 minutos y 1 minuto son 60 segundos.';
    if (k === 'min' || k === 's') { const n = rand(2, 9), [G, C] = k === 'min' ? ['horas', 'minutos'] : ['minutos', 'segundos']; return { t: 'num', q: `¿Cuántos ${C} son ${n} ${G}?`, a: n * 60, e: `${n} × 60 = ${n * 60} ${C}.`, hint }; }
    if (k === 'h') { const n = rand(2, 9); return { t: 'num', q: `¿Cuántas horas son ${n * 60} minutos?`, a: n, e: `${n * 60} : 60 = ${n} horas.`, hint }; }
    if (k === 'hm') { const a = rand(1, 4), b = rand(1, 11) * 5, seg = Math.random() < .5; return { t: 'num', q: `¿Cuántos ${seg ? 'segundos' : 'minutos'} son en total?`, show: seg ? `${a} min y ${b} s` : `${a} h y ${b} min`, a: a * 60 + b, e: `${a} × 60 = ${a * 60}, y ${a * 60} + ${b} = ${a * 60 + b}.`, hint: `${hint} Después suma lo que sobra.` }; }
    const h = rand(8, 19), m = rand(0, 11) * 5, d = rand(3, 22) * 5, f = h * 60 + m + d, H = Math.floor(f / 60), M = f % 60, ini = `${h}:${r2(m)}`, fin = `${H}:${r2(M)}`;
    const Q = pick([['La película', '🎬'], ['El partido', '⚽'], ['El taller', '🎨'], ['La excursión', '🥾']]);
    const pasos = m + d >= 60 ? `De ${ini} a ${h + 1}:00 van ${60 - m} minutos, y de ${h + 1}:00 a ${fin}, ${m + d - 60} más: ${d} minutos.` : `De ${ini} a ${fin} van ${d} minutos.`;
    if (k === 'dura') return { t: 'num', q: `${Q[0]} empieza a las ${ini} y termina a las ${fin}. ¿Cuántos minutos dura?`, pic: Q[1], a: d, long: true, e: pasos, hint: 'Cuenta primero hasta la hora en punto y después lo que queda.' };
    return { t: 'mc', q: `${Q[0]} empieza a las ${ini} y dura ${d} minutos. ¿A qué hora termina?`, pic: Q[1], a: fin, o: otras(fin, [`${H + 1}:${r2(M)}`, `${H}:${r2((M + 10) % 60)}`, `${h}:${r2((M + 30) % 60)}`]), e: pasos, hint: 'Suma los minutos. Cada vez que llegues a 60, es una hora más.' };
  },

  // ---------- Figuras ----------
  /** Medir y nombrar ángulos. */
  angulo() {
    const k = pick(['mide', 'mide', 'clase', 'falta']);
    if (k === 'mide') { const g = rand(2, 16) * 10; return { t: 'num', q: '¿Cuántos grados mide?', picSvg: angulo(g), ancho: true, a: g, u: '°', e: `La línea inclinada llega a ${g} grados.`, hint: 'Una línea está en el 0. Mira a qué número llega la otra: cada rayita son 10 grados.' }; }
    if (k === 'clase') { const g = pick([90, 180, rand(3, 8) * 10, rand(10, 16) * 10]), a = claseAngulo(g), F = ['agudo', 'recto', 'obtuso', 'llano']; return { t: 'mc', q: '¿Cómo es este ángulo?', picSvg: angulo(g, false), ancho: true, a, o: F.filter(x => x !== a), fixed: F, e: { agudo: 'Es más cerrado que una esquina: menos de 90 grados.', recto: 'Es como una esquina: 90 grados.', obtuso: 'Es más abierto que una esquina: entre 90 y 180 grados.', llano: 'Es una línea recta: 180 grados.' }[a], hint: 'Compáralo con la esquina de un folio, que es un ángulo recto.' }; }
    const g = rand(1, 8) * 10, T = pick([90, 180]), x = T === 90 ? g : g + rand(0, 8) * 10; return { t: 'num', q: `¿Cuántos grados le faltan a uno de ${x}° para llegar a un ángulo ${T === 90 ? 'recto' : 'llano'}?`, a: T - x, u: '°', long: true, e: `El ángulo ${T === 90 ? 'recto' : 'llano'} mide ${T}°. ${T} − ${x} = ${T - x}°.`, hint: 'El recto mide 90 grados y el llano, 180.' };
  },
  /** Áreas y perímetros. { kinds: cuad, rect, per, tri, romb, romboide } */
  area(p) {
    const k = pick(p.kinds || ['cuad', 'rect', 'per']), u = pick(['cm', 'm']), S = `fill="${pick(['#ffd6df', '#cfe8ff', '#d8f0c8', '#ffe9a8'])}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"`, disc = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#c22c50" stroke-width="4" stroke-dasharray="8 6"/>`;
    const Q = n => `¿Cuál es el área de este ${n}?`;
    if (k === 'cuad' || (k === 'per' && Math.random() < .4)) { const a = rand(2, 12), s = svg(200, 190, `<rect x="40" y="16" width="120" height="120" ${S}/>${txt(100, 166, `${a} ${u}`, 23)}`); return k === 'per' ? { t: 'num', q: '¿Cuál es el perímetro de este cuadrado?', picSvg: s, a: 4 * a, u, e: `Los 4 lados iguales: 4 × ${a} = ${4 * a} ${u}.`, hint: 'El perímetro es lo que mide el borde: suma los cuatro lados.' } : { t: 'num', q: Q('cuadrado'), picSvg: s, a: a * a, u: u + '²', e: `Lado por lado: ${a} × ${a} = ${a * a} ${u}².`, hint: 'El área es lo que ocupa por dentro: lado por lado.' }; }
    if (k === 'rect' || k === 'per') { const a = rand(5, 15), b = rand(2, a - 2), s = svg(250, 170, `<rect x="12" y="20" width="170" height="106" ${S}/>${txt(97, 156, `${a} ${u}`, 23)}${txt(217, 80, `${b} ${u}`, 23)}`); return k === 'per' ? { t: 'num', q: '¿Cuál es el perímetro de este rectángulo?', picSvg: s, a: 2 * (a + b), u, e: `${a} + ${b} + ${a} + ${b} = ${2 * (a + b)} ${u}.`, hint: 'Suma los cuatro lados, también los que no llevan número.' } : { t: 'num', q: Q('rectángulo'), picSvg: s, a: a * b, u: u + '²', e: `Base por altura: ${a} × ${b} = ${a * b} ${u}².`, hint: 'El área del rectángulo es base por altura.' }; }
    const a = rand(2, 7) * 2, b = rand(3, 10);
    if (k === 'tri') return { t: 'num', q: Q('triángulo'), picSvg: svg(230, 190, `<path d="M20 140L90 18L200 140Z" ${S}/>${disc(90, 20, 90, 138)}${txt(110, 172, `${a} ${u}`, 23)}${txt(122, 104, `${b} ${u}`, 21, '#c22c50')}`), a: a * b / 2, u: u + '²', e: `Base por altura, entre 2: ${a} × ${b} = ${a * b}, y ${a * b} : 2 = ${a * b / 2} ${u}².`, hint: 'Un triángulo es la mitad de un rectángulo: base por altura y entre 2.' };
    if (k === 'romb') return { t: 'num', q: `Las diagonales miden ${a} ${u} y ${b} ${u}. ¿Cuál es el área del rombo?`, picSvg: svg(230, 170, `<path d="M115 10L215 85L115 160L15 85Z" ${S}/>${disc(18, 85, 212, 85)}${disc(115, 14, 115, 156)}`), a: a * b / 2, u: u + '²', e: `Diagonal por diagonal, entre 2: ${a} × ${b} = ${a * b}, y ${a * b} : 2 = ${a * b / 2} ${u}².`, hint: 'Multiplica las dos diagonales y divide entre 2.' };
    return { t: 'num', q: Q('romboide'), picSvg: svg(260, 180, `<path d="M62 22H232L186 132H16Z" ${S}/>${disc(62, 24, 62, 130)}${txt(100, 164, `${a} ${u}`, 23)}${txt(94, 88, `${b} ${u}`, 21, '#c22c50')}`), a: a * b, u: u + '²', e: `Base por altura, como el rectángulo: ${a} × ${b} = ${a * b} ${u}².`, hint: 'Si cortas el pico de un lado y lo pones en el otro, sale un rectángulo: base por altura.' };
  },
  /** Coordenadas. */
  punto() {
    const x = rand(1, 6), y = rand(1, 6), e = `Primero, ${x} a la derecha. Después, ${y} hacia arriba: (${x}, ${y}).`, hint = 'El primer número va hacia la derecha y el segundo, hacia arriba.';
    if (Math.random() < .5) return { t: 'tap', q: `Toca el punto (${x}, ${y})`, svg: plano([], 6, true), a: `(${x}, ${y})`, e, hint };
    const C = shuffle(['🐪', '🌴', '⛺', '🏺', '🐍', '🔺']).slice(0, 4), sitios = [[x, y]]; let g = 0; while (sitios.length < 4 && g++ < 200) { const s = [rand(0, 6), rand(0, 6)]; if (!sitios.some(t => Math.abs(t[0] - s[0]) + Math.abs(t[1] - s[1]) < 2)) sitios.push(s); }
    const pic = plano(sitios.map(([a, b], i) => ({ x: a, y: b, t: C[i] })));
    if (Math.random() < .5 && sitios.length === 4) return { t: 'mc', q: `¿Qué hay en (${x}, ${y})?`, picSvg: pic, a: C[0], o: C.slice(1), e: `${e}`, hint };
    const a = `(${x}, ${y})`; return { t: 'mc', q: `¿Dónde está ${C[0]}?`, picSvg: pic, a, o: otras(a, [`(${y}, ${x})`, `(${x + 1}, ${y})`, `(${x}, ${y - 1})`]), e, hint };
  },
  /** Escalas: 1 cm del plano son n metros. */
  escala() {
    const [f, u] = pick([[100, 'm'], [50, 'm'], [10, 'm'], [2, 'km'], [5, 'km'], [20, 'km']]), n = rand(2, 9), base = `En un plano, 1 cm son ${f} ${u} de verdad.`;
    if (Math.random() < .6) return { t: 'num', q: `${base} ¿Cuántos ${u} son ${n} cm?`, picSvg: svg(300, 70, `<path d="M20 30H${20 + n * 28}" stroke="#c22c50" stroke-width="6" stroke-linecap="round"/>${Array.from({ length: n + 1 }, (_, i) => `<path d="M${20 + i * 28} 18V42" stroke="${INK}" stroke-width="3"/>`).join('')}${txt(20 + n * 14, 64, `${n} cm`, 17)}`), ancho: true, a: n * f, u, long: true, e: `${n} × ${f} = ${n * f} ${u}.`, hint: 'Cada centímetro del plano vale lo mismo: multiplica.' };
    return { t: 'num', q: `${base} Un camino mide ${n * f} ${u}. ¿Cuántos centímetros ocupa en el plano?`, a: n, u: 'cm', long: true, e: `${n * f} : ${f} = ${n} cm.`, hint: `Piensa cuántas veces caben ${f} ${u} en ${n * f} ${u}.` };
  },

  // ---------- Datos ----------
  /** Gráfico de barras con dos datos, o de líneas, o histograma. { tipo: 'barras' | 'lineas' | 'histo' } */
  datos(p) {
    const t = p.tipo ?? 'barras';
    if (t === 'lineas') {
      const D = ['L', 'M', 'X', 'J', 'V'], N = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes'], v = shuffle([6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28]).slice(0, 5);
      const [o, y] = ejes(30, 5), X = i => 62 + i * 52, pic = svg(300, 180, o + `<path d="M${v.map((a, i) => `${X(i)} ${y(a).toFixed(1)}`).join('L')}" fill="none" stroke="#3f8fd6" stroke-width="5" stroke-linejoin="round"/>` + v.map((a, i) => `<circle cx="${X(i)}" cy="${y(a).toFixed(1)}" r="7" fill="#e8587a" stroke="${INK}" stroke-width="2.5"/>${txt(X(i), y(a) - 13, a, 14)}${txt(X(i), 172, D[i], 16)}`).join(''));
      const k = pick(['lee', 'max', 'min', 'cambio', 'sube']), i = rand(0, 3), g = { picSvg: pic, ancho: true }, may = v.indexOf(Math.max(...v)), men = v.indexOf(Math.min(...v));
      if (k === 'lee') return { t: 'num', q: `¿Cuántos grados hizo el ${N[i]}?`, ...g, a: v[i], u: '°C', e: `El punto del ${N[i]} está en ${v[i]}.` };
      if (k === 'cambio') { const s = v[i + 1] > v[i]; return { t: 'num', q: `¿Cuántos grados ${s ? 'subió' : 'bajó'} del ${N[i]} al ${N[i + 1]}?`, ...g, a: Math.abs(v[i + 1] - v[i]), u: '°C', e: `${Math.max(v[i], v[i + 1])} − ${Math.min(v[i], v[i + 1])} = ${Math.abs(v[i + 1] - v[i])}.`, hint: 'Lee los dos puntos y resta.' }; }
      if (k === 'sube') { const s = v[i + 1] > v[i]; return { t: 'mc', q: `Del ${N[i]} al ${N[i + 1]}, ¿qué hizo la temperatura?`, ...g, a: s ? 'subió' : 'bajó', o: [s ? 'bajó' : 'subió'], fixed: ['subió', 'bajó'], e: `La línea va hacia ${s ? 'arriba' : 'abajo'}.` }; }
      const j = k === 'max' ? may : men; return { t: 'mc', q: `¿Qué día hizo más ${k === 'max' ? 'calor' : 'frío'}?`, ...g, a: N[j], o: shuffle(N.filter((_, z) => z !== j)).slice(0, 2), e: `Es el punto más ${k === 'max' ? 'alto' : 'bajo'}: ${v[j]} grados.` };
    }
    if (t === 'histo') {
      const G = ['0-9', '10-19', '20-29', '30-39', '40-49'], v = shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5), [o, y] = ejes(10, 2), pic = svg(300, 180, o + v.map((a, i) => `<rect x="${38 + i * 50}" y="${y(a)}" width="50" height="${150 - y(a)}" fill="#8e6bc4" fill-opacity="${.55 + i * .1}" stroke="${INK}" stroke-width="2.5"/>${txt(63 + i * 50, 168, G[i], 13)}`).join('')), g = { picSvg: pic, ancho: true }, i = rand(0, 4), k = pick(['lee', 'max', 'junta']);
      const E = i => `de ${G[i].split('-')[0]} a ${G[i].split('-')[1]} años`;
      if (k === 'lee') return { t: 'num', q: `Edades de un museo. ¿Cuántas personas tienen ${E(i)}?`, ...g, a: v[i], e: `Esa barra llega al ${v[i]}.`, hint: 'Busca el grupo de edad abajo y mira hasta dónde llega su barra.' };
      if (k === 'junta') { const j = rand(1, 3); return { t: 'num', q: `Edades de un museo. ¿Cuántas personas tienen menos de ${j}0 años?`.replace('menos de 10 ', 'menos de 10 '), ...g, a: v.slice(0, j).reduce((a, b) => a + b, 0), e: `Se suman las barras de antes: ${v.slice(0, j).join(' + ')} = ${v.slice(0, j).reduce((a, b) => a + b, 0)}.`, hint: 'Suma todas las barras que están a la izquierda de esa edad.' }; }
      const m = v.indexOf(Math.max(...v)); return { t: 'mc', q: 'Edades de un museo. ¿Qué grupo es el más numeroso?', ...g, a: E(m), o: shuffle([0, 1, 2, 3, 4].filter(x => x !== m)).slice(0, 2).map(E), wide: true, e: `La barra más alta es la ${E(m).replace('de', 'de los que tienen de')}.` };
    }
    const [tit, L, uni] = pick([['Visitas al museo', ['lun', 'mar', 'mié', 'jue'], 'visitas'], ['Libros prestados', ['4º A', '4º B', '5º A', '5º B'], 'libros'], ['Botellas recicladas', ['ene', 'feb', 'mar', 'abr'], 'botellas']]), v = shuffle([20, 30, 40, 50, 60, 70, 80, 90]).slice(0, 4), [o, y] = ejes(100, 20);
    const pic = svg(300, 200, txt(163, 14, tit, 15) + `<g transform="translate(0 18)">${o}${v.map((a, i) => `<rect x="${46 + i * 63}" y="${y(a)}" width="42" height="${150 - y(a)}" rx="3" fill="${COL[i]}" stroke="${INK}" stroke-width="2.5"/>${txt(67 + i * 63, 170, L[i], 15)}`).join('')}</g>`), g = { picSvg: pic, ancho: true }, k = pick(['lee', 'dif', 'total', 'max']), i = rand(0, 3), j = (i + rand(1, 3)) % 4, LN = { lun: 'el lunes', mar: tit[0] === 'V' ? 'el martes' : 'en marzo', mié: 'el miércoles', jue: 'el jueves', ene: 'en enero', feb: 'en febrero', abr: 'en abril' }, dn = x => LN[L[x]] || `en ${L[x]}`;
    if (k === 'lee') return { t: 'num', q: `¿Cuántas ${uni} hay ${dn(i)}?`.replace('Cuántas libros', 'Cuántos libros'), ...g, a: v[i], e: `La barra llega al ${v[i]}.`, hint: 'Las líneas van de 20 en 20. A mitad de camino son 10 más.' };
    if (k === 'total') return { t: 'num', q: `¿Cuántas ${uni} hay en total?`.replace('Cuántas libros', 'Cuántos libros'), ...g, a: v.reduce((a, b) => a + b, 0), e: `${v.join(' + ')} = ${v.reduce((a, b) => a + b, 0)}.`, hint: 'Lee las cuatro barras y súmalas.' };
    if (k === 'max') { const m = v.indexOf(Math.max(...v)); return { t: 'mc', q: `¿Cuándo o dónde hay más ${uni}?`, ...g, a: dn(m), o: shuffle([0, 1, 2, 3].filter(x => x !== m)).slice(0, 2).map(dn), e: `Es la barra más alta: ${v[m]}.` }; }
    const [M, m] = v[i] > v[j] ? [i, j] : [j, i]; return { t: 'num', q: `¿Cuántas ${uni} más hay ${dn(M)} que ${dn(m)}?`.replace('Cuántas libros', 'Cuántos libros'), ...g, a: v[M] - v[m], e: `${v[M]} − ${v[m]} = ${v[M] - v[m]}.`, hint: 'Lee las dos barras y resta.' };
  },
  /** Gráfico de sectores. */
  sectores() {
    const [vals, dice] = pick([[[50, 25, 25], ''], [[50, 40, 10], ''], [[25, 25, 25, 25], ''], [[50, 30, 20], ''], [[75, 25], ''], [[60, 30, 10], '']]), L = shuffle(['⚽', '🏀', '🎾', '🏊']).slice(0, vals.length), tot = pick([20, 40, 60, 100, 200]); let a0 = -Math.PI / 2, o = '';
    vals.forEach((v, i) => { const a1 = a0 + v / 100 * 2 * Math.PI, P = a => `${(100 + 88 * Math.cos(a)).toFixed(1)} ${(100 + 88 * Math.sin(a)).toFixed(1)}`, m = (a0 + a1) / 2; o += `<path d="M100 100L${P(a0)}A88 88 0 ${v > 50 ? 1 : 0} 1 ${P(a1)}Z" fill="${COL[i]}" fill-opacity=".75" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><text x="${(100 + 56 * Math.cos(m)).toFixed(1)}" y="${(108 + 56 * Math.sin(m)).toFixed(1)}" font-size="${v < 15 ? 20 : 27}" text-anchor="middle">${L[i]}</text>`; a0 = a1; });
    const g = { picSvg: svg(200, 200, o) }, i = rand(0, vals.length - 1), may = vals.indexOf(Math.max(...vals)), k = pick(['mayor', 'mitad', 'num', 'num']);
    if (k === 'mayor' && new Set(vals).size > 1) return { t: 'mc', q: '¿Qué deporte tiene más votos?', ...g, a: L[may], o: L.filter((_, j) => j !== may), e: 'Es el trozo más grande del círculo.' };
    if ([50, 25, 75, 10].includes(vals[i]) && k !== 'mitad') { const F = { 50: 'la mitad', 25: 'la cuarta parte', 75: 'tres cuartas partes', 10: 'la décima parte' }[vals[i]]; return { t: 'num', q: `Votan ${tot} niños. ${L[i]} es ${F}. ¿Cuántos votos son?`, ...g, a: tot * vals[i] / 100, long: true, e: `${F[0].toUpperCase() + F.slice(1)} de ${tot} es ${tot * vals[i] / 100}.`, hint: 'La mitad: entre 2. La cuarta parte: entre 4. La décima parte: entre 10.' }; }
    const x = vals[i], ok = x === 50 ? 'la mitad' : x > 50 ? 'más de la mitad' : 'menos de la mitad', F = ['menos de la mitad', 'la mitad', 'más de la mitad']; return { t: 'mc', q: `¿Qué parte de los votos tiene ${L[i]}?`, ...g, a: ok, o: F.filter(y => y !== ok), fixed: F, wide: true, e: `Su trozo ocupa ${ok} del círculo.` };
  },
  /** Media, moda, rango. */
  media() {
    const k = pick(['media', 'media', 'moda', 'rango']);
    if (k === 'media') { const n = rand(3, 4), m = rand(4, 12); let v, g = 0; do { v = Array.from({ length: n - 1 }, () => m + rand(-3, 3)); v.push(m * n - v.reduce((a, b) => a + b, 0)); } while ((v.at(-1) < 1 || new Set(v).size < 2) && g++ < 50); const s = m * n; return { t: 'num', q: '¿Cuál es la media?', show: v.join('   '), a: m, e: `Se suman: ${v.join(' + ')} = ${s}. Se divide entre los ${n} datos: ${s} : ${n} = ${m}.`, hint: 'Suma todos los datos y divide entre cuántos hay.' }; }
    const base = shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
    if (k === 'moda') { const v = shuffle([...base, base[0], base[0]]); return { t: 'num', q: '¿Cuál es la moda?', show: v.join('   '), a: base[0], e: `El ${base[0]} es el que más se repite.`, hint: 'La moda es el dato que más se repite.' }; }
    const v = base.map(x => x * pick([1, 2, 3])), M = Math.max(...v), m = Math.min(...v); return { t: 'num', q: '¿Cuál es el rango?', show: v.join('   '), a: M - m, e: `El mayor menos el menor: ${M} − ${m} = ${M - m}.`, hint: 'Busca el dato mayor y el menor, y resta.' };
  },
  /** Bolsas de fichas: qué es más probable. */
  azar() {
    const C = shuffle([['🔴', 'roja'], ['🔵', 'azul'], ['🟢', 'verde'], ['🟡', 'amarilla']]).slice(0, 3), [a, b, c] = shuffle([rand(5, 7), rand(2, 4), 1]), v = [a, b, c], all = shuffle(v.flatMap((n, i) => Array(n).fill(C[i][0]))), W = 5;
    const pic = svg(W * 36 + 20, Math.ceil(all.length / W) * 36 + 20, `<rect x="3" y="3" width="${W * 36 + 14}" height="${Math.ceil(all.length / W) * 36 + 14}" rx="22" fill="#fff3d0" stroke="${INK}" stroke-width="4"/>` + all.map((x, i) => `<text x="${28 + i % W * 36}" y="${37 + Math.floor(i / W) * 36}" font-size="25" text-anchor="middle">${x}</text>`).join('')), k = pick(['mas', 'menos', 'imposible', 'frac', 'frac']);
    const M = v.indexOf(Math.max(...v)), m = v.indexOf(Math.min(...v)), g = { picSvg: pic }, hint = 'Cuenta cuántas fichas hay de cada color.';
    if (k === 'mas' || k === 'menos') { const j = k === 'mas' ? M : m; return { t: 'mc', q: `Sacas una ficha sin mirar. ¿Qué color es ${k === 'mas' ? 'más' : 'menos'} probable?`, ...g, a: C[j][0], o: C.filter((_, i) => i !== j).map(x => x[0]), e: `Hay ${v[j]} ${C[j][1]}${v[j] > 1 ? 's' : ''}: es el color con ${k === 'mas' ? 'más' : 'menos'} fichas.`.replace('azuls', 'azules'), hint }; }
    if (k === 'imposible') { const F = ['seguro', 'posible', 'imposible'], X = pick([['negra', 'imposible', 'En la bolsa no hay ninguna negra.'], ['de algún color', 'seguro', 'Todas las fichas tienen color.'], [C[m][1], 'posible', `Hay ${v[m]}, pero también hay de otros colores.`]]); return { t: 'mc', q: `Sacas una ficha sin mirar. ¿Que sea ${X[0]} es…?`, ...g, a: X[1], o: F.filter(x => x !== X[1]), fixed: F, e: X[2], hint }; }
    const i = rand(0, 2), n = all.length, A = `${v[i]} de ${n}`; return { t: 'mc', q: `¿Qué probabilidad hay de sacar una ${C[i][1]}?`, ...g, a: A, o: otras(A, [`1 de ${n}`, `${v[i]} de ${n - v[i]}`, `${v[(i + 1) % 3]} de ${n}`, `${n - v[i]} de ${n}`]), e: `Hay ${v[i]} entre ${n} fichas: ${A}.`, hint: 'Cuenta primero las de ese color y después todas.' };
  },
  /** Series con regla. */
  serie() {
    const k = pick(['suma', 'resta', 'por', 'crece', 'dos']); let v, e;
    if (k === 'suma') { const a = rand(5, 90), d = pick([15, 25, 50, 125, 11, 12]); v = [0, 1, 2, 3, 4].map(i => a + d * i); e = `Se suman ${d} cada vez.`; }
    if (k === 'resta') { const d = pick([15, 25, 50, 11, 12]), a = d * 5 + rand(3, 60); v = [0, 1, 2, 3, 4].map(i => a - d * i); e = `Se restan ${d} cada vez.`; }
    if (k === 'por') { const f = pick([2, 3]), a = rand(1, 5); v = [0, 1, 2, 3, 4].map(i => a * f ** i); e = `Se multiplica por ${f} cada vez.`; }
    if (k === 'crece') { const a = rand(1, 12); v = [0, 1, 3, 6, 10].map(x => a + x); e = 'Se suma 1, luego 2, luego 3 y luego 4.'; }
    if (k === 'dos') { const a = rand(2, 12), x = rand(4, 9), y = rand(1, 3); v = [a, a + x, a + x - y, a + 2 * x - y, a + 2 * x - 2 * y]; e = `Se suman ${x} y se restan ${y}, por turnos.`; }
    const i = Math.random() < .6 ? 4 : rand(1, 3); return { t: 'num', q: '¿Qué número falta?', show: v.map((x, j) => (j === i ? '?' : x)).join(', '), a: v[i], e: `${e} ${v.join(', ')}.`, hint: 'Mira cuánto cambia de un número al siguiente. ¿Se suma, se resta o se multiplica?' };
  },
  /** Proporciones: primero cuánto cuesta uno. */
  proporcion() {
    const [cosa, uno, pic] = pick([['cuadernos', 'un cuaderno', '📒'], ['entradas', 'una entrada', '🎟️'], ['bocadillos', 'un bocadillo', '🥪'], ['botellas', 'una botella', '🧴'], ['postales', 'una postal', '🖼️']]), p = rand(2, 9), a = rand(2, 6); let b; do { b = rand(2, 12); } while (b === a);
    return { t: 'num', q: `${a} ${cosa} cuestan ${a * p} €. ¿Cuánto cuestan ${b}?`, pic, a: b * p, u: '€', long: true, e: `${uno[0].toUpperCase() + uno.slice(1)} cuesta ${a * p} : ${a} = ${p} €. ${b} cuestan ${b} × ${p} = ${b * p} €.`, hint: 'Averigua primero cuánto cuesta uno solo.' };
  }
});
