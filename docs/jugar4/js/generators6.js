// Generadores de Matemáticas de 6º: divisibilidad, enteros, fracciones con distinto denominador, decimales, proporciones, círculo, volúmenes, ángulos y azar.
// Se suman a los de generators.js y generators5.js y se piden igual desde los JSON de contenido: { "g": "entero", "n": 4, "kinds": ["suma"] }
import { rand, pick, shuffle, uniq } from './util.js';
import { cifra } from './numwords.js';
import { GEN } from './generators.js';
import { INK, red, txt, svg, mcd, otras, signo, conSigno, ordenar, dec } from './generators5.js';

const mcm = (a, b) => a * b / mcd(a, b);
/** Entero con el signo menos de verdad. */
const z = n => (n < 0 ? '−' : '') + cifra(Math.abs(n));
/** Sumando negativo entre paréntesis. */
const par = n => (n < 0 ? `(${z(n)})` : z(n));
const frac = (n, d) => `${n}/${d}`;
/** Fracción irreducible; si el denominador es 1, solo el número. */
const simple = (n, d) => { const g = mcd(n, d); return d / g === 1 ? String(n / g) : frac(n / g, d / g); };
const divisores = n => Array.from({ length: n }, (_, i) => i + 1).filter(x => n % x === 0);
const factores = n => { const f = []; for (let p = 2; n > 1; p++) while (n % p === 0) { f.push(p); n /= p; } return f; };
const EXP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
const T = `stroke="${INK}" stroke-width="4" stroke-linejoin="round"`;
const raya = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#c22c50" stroke-width="4" stroke-dasharray="8 6"/>`;

/** Recta de −10 a 10 (o el tramo que se pida). marca: flecha; toca: puntos que se pueden tocar. */
function recta(lo, hi, marca, toca) {
  const P = 300 / (hi - lo), X = v => 20 + (v - lo) * P;
  let o = `<path d="M6 56H334" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  for (let v = lo; v <= hi; v++) o += `<path d="M${X(v)} ${v ? 48 : 40}V${v ? 64 : 72}" stroke="${v ? INK : '#c22c50'}" stroke-width="3"/>` + (v === 0 || (toca || marca != null ? v === lo || v === hi : v % 2 === 0) ? txt(X(v), 92, z(v), 17) : '');
  if (marca != null) o += `<path d="M${X(marca)} 36l-9 -20h18z" fill="#e8587a" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (toca) for (let v = lo; v <= hi; v++) if (v) o += `<circle data-z="${z(v)}" cx="${X(v)}" cy="56" r="${Math.min(13, P / 2 - 1)}" fill="#3f8fd6" fill-opacity=".35" stroke="#1f6fd1" stroke-width="2"/>`;
  return svg(340, 100, o);
}

/** Plano con los cuatro cuadrantes, de −n a n. */
function cuadrantes(cosas, n = 4, toca = false) {
  const L = 30, X = x => 20 + (x + n) * L, Y = y => 20 + (n - y) * L, fin = 2 * n * L;
  let o = `<rect x="20" y="20" width="${fin}" height="${fin}" fill="#fff7dc"/>`;
  for (let i = -n; i <= n; i++) o += `<path d="M${X(i)} 20V${20 + fin}M20 ${Y(i)}H${20 + fin}" stroke="${i ? '#d3c39a' : INK}" stroke-width="${i ? 1.5 : 4}"/>` + (i ? txt(X(i), Y(0) + 16, z(i), 12) + txt(X(0) - 11, Y(i) + 4, z(i), 12) : '');
  for (const c of cosas) o += `<text x="${X(c.x)}" y="${Y(c.y) + 9}" font-size="25" text-anchor="middle">${c.t}</text>`;
  if (toca) for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) o += `<circle data-z="(${z(x)}, ${z(y)})" cx="${X(x)}" cy="${Y(y)}" r="12" fill="#3f8fd6" fill-opacity=".25"/>`;
  return svg(fin + 40, fin + 40, o);
}

const caja = (a, b, c, u) => { const w = 34 + a * 9, h = 30 + c * 8, k = 16 + b * 5; return svg(w + k + 74, h + k + 46, `<path d="M10 ${k + 10}h${w}v${h}h-${w}z" fill="#cfe8ff" ${T}/><path d="M10 ${k + 10}l${k} -${k}h${w}l-${k} ${k}z" fill="#e6f3ff" ${T}/><path d="M${10 + w} ${k + 10}l${k} -${k}v${h}l-${k} ${k}z" fill="#a9d3f7" ${T}/>${txt(10 + w / 2, h + k + 34, `${a} ${u}`, 19)}${txt(w + k / 2 + 18, h + k + 14, `${b} ${u}`, 19, INK, 'start')}${txt(w + k + 18, 10 + h / 2 + 6, `${c} ${u}`, 19, INK, 'start')}`); };
const NOMBRE = { 3: 'triángulo', 4: 'cuadrado', 5: 'pentágono', 6: 'hexágono', 7: 'heptágono', 8: 'octógono', 9: 'eneágono', 10: 'decágono' };
const regular = (n, extra = '') => svg(200, 200, `<path d="M${Array.from({ length: n }, (_, i) => { const t = (i + .5) / n * 2 * Math.PI + Math.PI / 2; return `${(100 + 86 * Math.cos(t)).toFixed(1)} ${(100 + 86 * Math.sin(t)).toFixed(1)}`; }).join('L')}Z" fill="${pick(['#ffd6df', '#cfe8ff', '#d8f0c8', '#ffe9a8'])}" ${T}/>${extra}`);

Object.assign(GEN, {
  // ---------- Números naturales ----------
  /** kinds: exp, diez, poli, raiz, entre (la raíz está entre…) */
  potencias(p) {
    const k = pick(p.kinds || ['exp', 'diez', 'poli', 'raiz']);
    if (k === 'exp') {
      const [b, x] = pick([[2, 3], [2, 4], [2, 5], [2, 6], [3, 3], [3, 4], [4, 3], [5, 3], [5, 2], [6, 2], [7, 2], [8, 2], [9, 2], [11, 2], [12, 2], [1, 7], [10, 3]]), v = b ** x, mul = Array(x).fill(b).join(' × '), e = `${b}${EXP[x]} = ${mul} = ${cifra(v)}.`, hint = 'El exponente dice cuántas veces se multiplica la base por sí misma.';
      if (Math.random() < .3) return { t: 'mc', q: '¿Cómo se escribe como potencia?', show: mul, a: `${b}${EXP[x]}`, o: otras(`${b}${EXP[x]}`, [b > 1 ? `${b}${EXP[x + 1]}` : '', `${b + 1}${EXP[x]}`, x < 10 && b < 10 && b !== x && x ** b !== v ? `${x}${EXP[b]}` : `${b}${EXP[x - 1]}`]), e, hint };
      return { t: 'num', q: '¿Cuánto es?', show: `${b}${EXP[x]}`, a: v, e, hint };
    }
    if (k === 'diez') {
      const x = rand(2, 6), v = 10 ** x, hint = 'En una potencia de 10, el exponente dice cuántos ceros van detrás del 1.', m = pick(['valor', 'expo', 'junto']);
      if (m === 'valor') return { t: 'mc', q: '¿Cuánto es?', show: `10${EXP[x]}`, a: cifra(v), o: [cifra(v * 10), cifra(v / 10)], wide: true, e: `Un 1 y ${x} ceros: ${cifra(v)}.`, hint };
      if (m === 'expo') return { t: 'mc', q: '¿Qué potencia de 10 es?', show: cifra(v), a: `10${EXP[x]}`, o: [`10${EXP[x + 1]}`, `10${EXP[x - 1]}`], e: `Tiene ${x} ceros: 10${EXP[x]}.`, hint };
      const n = rand(2, 9), y = Math.min(x, 5); return { t: 'num', q: '¿Cuánto es?', show: `${n} × 10${EXP[y]}`, a: n * 10 ** y, e: `Un ${n} y ${y} ceros: ${cifra(n * 10 ** y)}.`, hint };
    }
    if (k === 'poli') {
      const L = rand(4, 6), c = Array.from({ length: L }, (_, i) => (i ? pick([0, rand(1, 9), rand(1, 9)]) : rand(1, 9))), n = Number(c.join('')); if (c.filter(Boolean).length < 3) return GEN.potencias({ kinds: ['poli'] });
      const s = c.map((x, i) => [x, L - 1 - i]).filter(x => x[0]).map(([x, e]) => (e ? `${x} × 10${e > 1 ? EXP[e] : ''}` : x)).join(' + ');
      return { t: 'num', q: '¿Qué número es?', show: s, small: true, a: n, e: `${s} = ${cifra(n)}.`, hint: `El primer exponente es ${L - 1}: el número tiene ${L} cifras. Donde falta una potencia, va un cero.` };
    }
    const r = rand(2, 12), n = r * r, hint = 'Busca el número que, multiplicado por sí mismo, da el de dentro de la raíz.';
    if (k === 'entre') { const m = n + rand(1, 2 * r - 1), a = `entre ${r} y ${r + 1}`; return { t: 'mc', q: '¿Entre qué números está?', show: `√${m}`, a, o: [`entre ${r - 1} y ${r}`, `entre ${r + 1} y ${r + 2}`], wide: true, e: `${r}² = ${n} y ${r + 1}² = ${(r + 1) ** 2}. ${m} está en medio.`, hint: 'Busca el cuadrado que se queda justo por debajo y el que se pasa.' }; }
    return { t: 'num', q: '¿Cuánto es?', show: `√${n}`, a: r, e: `${r} × ${r} = ${n}, así que √${n} = ${r}.`, hint };
  },
  /** Operaciones combinadas con más pasos, paréntesis y potencias. */
  combinadas6() {
    const a = rand(2, 9), b = rand(2, 9), c = rand(2, 6), d = rand(2, 9), k = rand(1, 6); let s, r, e;
    if (k === 1) { s = `${a * b + c * d} − (${a} × ${b} − ${c})`; r = c * d + c; e = `Dentro del paréntesis: ${a * b} − ${c} = ${a * b - c}. Después, ${a * b + c * d} − ${a * b - c} = ${r}.`; }
    if (k === 2) { s = `(${a} + ${b}) × (${c + d} − ${d})`; r = (a + b) * c; e = `Los dos paréntesis: ${a + b} y ${c}. Después, ${a + b} × ${c} = ${r}.`; }
    if (k === 3) { s = `${c}² + ${a} × ${b}`; r = c * c + a * b; e = `Primero la potencia: ${c * c}. Luego ${a} × ${b} = ${a * b}. Se suman: ${r}.`; }
    if (k === 4) { s = `${a * b} : ${b} + ${c} × ${d}`; r = a + c * d; e = `${a * b} : ${b} = ${a} y ${c} × ${d} = ${c * d}. Se suman: ${r}.`; }
    if (k === 5) { s = `(${a} + ${b})² − ${c}`; r = (a + b) ** 2 - c; e = `Paréntesis: ${a + b}. Potencia: ${(a + b) ** 2}. Se resta ${c}: ${r}.`; }
    if (k === 6) { s = `${a} × (${b} + ${c}) − ${a} × ${c}`; r = a * b; e = `${a} × ${b + c} = ${a * (b + c)}, y ${a} × ${c} = ${a * c}. Se restan: ${r}.`; }
    return { t: 'num', q: '¿Cuánto es?', show: s, small: true, a: r, e, hint: 'Paréntesis; potencias y raíces; multiplicaciones y divisiones; sumas y restas. En ese orden.' };
  },
  /** El valor de la letra. */
  letra() {
    const x = rand(2, 15), a = rand(2, 9), b = rand(2, 30), L = pick(['x', 'a', 'n']), k = pick(['mas', 'menos', 'por', 'entre', 'dos', 'dos']); let s, e;
    if (k === 'mas') { s = `${L} + ${b} = ${x + b}`; e = `${x + b} − ${b} = ${x}.`; }
    if (k === 'menos') { s = `${L} − ${b} = ${x}`; return { t: 'num', q: `¿Cuánto vale ${L}?`, show: s, a: x + b, e: `${x} + ${b} = ${x + b}.`, hint: 'Haz la operación contraria.' }; }
    if (k === 'por') { s = `${a} × ${L} = ${a * x}`; e = `${a * x} : ${a} = ${x}.`; }
    if (k === 'entre') { s = `${a * x} : ${L} = ${a}`; e = `${a * x} : ${a} = ${x}.`; }
    if (k === 'dos') { s = `${a} × ${L} + ${b} = ${a * x + b}`; e = `Se quita ${b}: ${a * x}. Se divide entre ${a}: ${x}.`; }
    return { t: 'num', q: `¿Cuánto vale ${L}?`, show: s, a: x, e, hint: k === 'dos' ? 'Deshaz los pasos al revés: primero resta y después divide.' : 'Haz la operación contraria.' };
  },
  /** kinds: regla (4, 6, 9, 11), factor, divisores, mcm, mcd */
  divisible(p) {
    const k = pick(p.kinds || ['regla']);
    if (k === 'regla') {
      const t = pick([4, 6, 9, 11]), si = Math.random() < .5; let n; do { n = rand(100, 990); } while ((n % t === 0) !== si);
      const c = [...String(n)].map(Number), s = c[0] + c[1] + c[2], R = { 4: `${String(n).slice(1)} ${si ? 'es' : 'no es'} múltiplo de 4`, 9: `${c.join(' + ')} = ${s}, que ${si ? 'es' : 'no es'} múltiplo de 9`, 6: `${n % 2 ? 'no es par' : n % 3 ? `es par, pero ${c.join(' + ')} = ${s} no es múltiplo de 3` : `es par y sus cifras suman ${s}, múltiplo de 3`}`, 11: `${c[0]} + ${c[2]} = ${c[0] + c[2]} y en medio hay un ${c[1]}: la diferencia ${si ? 'es 0 u 11' : 'no es 0 ni 11'}` }[t];
      return { t: 'tf', q: `¿El ${n} es múltiplo de ${t}?`, a: si, e: `${si ? 'Sí' : 'No'}: ${R}.`, hint: { 4: 'Mira solo las dos últimas cifras: ¿forman un múltiplo de 4?', 6: 'Tiene que ser par y, además, múltiplo de 3.', 9: 'Suma sus cifras: ¿sale un múltiplo de 9?', 11: 'Suma la primera y la última cifra y réstales la de en medio: tiene que dar 0 u 11.' }[t] };
    }
    if (k === 'factor') {
      const n = pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 50, 60, 72, 75, 90, 100]), f = factores(n), esc = g => uniq(g).map(x => { const m = g.filter(y => y === x).length; return x + (m > 1 ? EXP[m] : ''); }).join(' × '), a = esc(f), o = [];
      for (let g = 0; g < 200 && o.length < 2; g++) { const h = [...f]; h[rand(0, h.length - 1)] = pick([2, 3, 5, 7]); h.sort((x, y) => x - y); const s = esc(h); if (s !== a && !o.includes(s)) o.push(s); }
      return { t: 'mc', q: `¿Cuál es la descomposición de ${n} en factores primos?`, a, o, wide: true, e: `${n} = ${f.join(' × ')} = ${a}.`, hint: 'Divide entre 2 mientras puedas. Después, entre 3, entre 5 y entre 7.' };
    }
    if (k === 'divisores') { const n = pick([6, 8, 10, 12, 14, 15, 16, 18, 20, 24, 28, 30]), D = divisores(n); return { t: 'num', q: `¿Cuántos divisores tiene el ${n}?`, a: D.length, e: `Son ${D.join(', ')}: ${D.length} en total.`, hint: 'Búscalos por parejas: 1 y el propio número, 2 y su mitad…' }; }
    const esM = k === 'mcm'; let a, b, r, g = 0; do { a = rand(2, 15); b = rand(2, 15); if (!esM) { const q = rand(2, 8); a = q * rand(1, 5); b = q * rand(2, 6); } r = esM ? mcm(a, b) : mcd(a, b); } while ((a === b || (esM ? r > 60 : r === 1)) && g++ < 300);
    if (a > b) [a, b] = [b, a];
    if (esM) { const m = n => Array.from({ length: Math.min(7, r / n) }, (_, i) => n * (i + 1)); return { t: 'num', q: `¿Cuál es el m.c.m. de ${a} y ${b}?`, a: r, e: `Múltiplos de ${b}: ${m(b).join(', ')}${r / b > 7 ? `… ${r}` : ''}. El primero que también es de ${a} es ${r}.`, hint: `Di los múltiplos de ${b}, uno a uno, hasta que encuentres uno que también sea de ${a}.` }; }
    return { t: 'num', q: `¿Cuál es el m.c.d. de ${a} y ${b}?`, a: r, e: `Divisores de ${a}: ${divisores(a).join(', ')}. El mayor que también divide a ${b} es ${r}.`, hint: `Escribe los divisores de ${a}. Empieza por el mayor: ¿divide también a ${b}?` };
  },

  // ---------- Números enteros ----------
  /** kinds: recta, comparar, orden, opuesto, suma, resta, distancia */
  entero(p) {
    const k = pick(p.kinds || ['recta', 'comparar']);
    if (k === 'recta') {
      let n; do { n = rand(-6, 6); } while (!n); const e = n < 0 ? `Desde el 0, ${-n} hacia la izquierda: ${z(n)}.` : `Desde el 0, ${n} hacia la derecha: ${n}.`, hint = 'Empieza en el 0. Hacia la izquierda van los negativos y hacia la derecha, los positivos.';
      return Math.random() < .5 ? { t: 'tap', q: `Toca el ${z(n)} en la recta`, svg: recta(-6, 6, null, true), ancho: true, a: z(n), e, hint } : { t: 'num', q: '¿Qué número señala la flecha?', picSvg: recta(-6, 6, n), ancho: true, a: n, neg: true, e, hint };
    }
    if (k === 'comparar') { let a, b; do { a = rand(-12, 8); b = rand(-12, 8); } while (a === b || (a > 0 && b > 0)); const s = signo(a, b); return { ...conSigno(z(a), z(b), s, `En la recta, ${z(Math.max(a, b))} está más a la derecha: es el mayor.`), hint: 'Colócalos en la recta. El que está más a la derecha es el mayor.' }; }
    if (k === 'orden') { const s = shuffle(Array.from({ length: 22 }, (_, i) => i - 13)).slice(0, 4); if (s.filter(x => x < 0).length < 2) return GEN.entero({ kinds: ['orden'] }); return { ...ordenar(s.map(v => ({ v, t: z(v) })), Math.random() < .6), hint: 'Entre los negativos, el que tiene la cifra más grande es el más pequeño.' }; }
    if (k === 'opuesto') { let n; do { n = rand(-20, 20); } while (!n); return Math.random() < .5 ? { t: 'num', q: `¿Cuál es el opuesto de ${z(n)}?`, a: -n, neg: true, e: `Está a la misma distancia del 0, al otro lado: ${z(-n)}.`, hint: 'Es el mismo número con el signo contrario.' } : { t: 'num', q: `¿Cuál es el valor absoluto de ${z(n)}?`, a: Math.abs(n), neg: true, e: `Es su distancia al 0: ${Math.abs(n)}.`, hint: 'Es la distancia hasta el 0. Nunca es negativa.' }; }
    if (k === 'distancia') { const a = -rand(2, 12), b = rand(1, 25); return { t: 'num', q: `Por la mañana hay ${z(a)} °C y por la tarde, ${b} °C. ¿Cuántos grados ha subido?`, pic: '🌡️', a: b - a, u: '°C', long: true, e: `De ${z(a)} a 0 hay ${-a}, y de 0 a ${b}, ${b}: ${b - a} grados.`, hint: 'Cuenta primero hasta el 0 y después lo que queda.' }; }
    let a, b; do { a = rand(-12, 12); b = rand(-12, 12); } while (!a || !b || (a > 0 && b > 0 && (k === 'suma' || a >= b)));
    if (k === 'resta') { const r = a - b; return { t: 'num', q: '¿Cuánto es?', show: `${z(a)} − ${par(b)}`, a: r, neg: true, e: `Restar ${z(b)} es sumar su opuesto: ${z(a)} + ${par(-b)} = ${z(r)}.`, hint: b < 0 ? 'Quitar una deuda es ganar: menos y menos se convierte en más.' : 'Ponte en el primer número y muévete hacia la izquierda.' }; }
    const r = a + b, igual = (a < 0) === (b < 0); return { t: 'num', q: '¿Cuánto es?', show: `${z(a)} + ${par(b)}`, a: r, neg: true, e: igual ? `Los dos son negativos: se suman, ${-a} + ${-b} = ${-r}, y se deja el menos: ${z(r)}.` : `Tienen signos distintos: se restan, ${Math.max(Math.abs(a), Math.abs(b))} − ${Math.min(Math.abs(a), Math.abs(b))} = ${Math.abs(r)}${r ? `, y manda el signo del mayor: ${z(r)}` : ''}.`, hint: 'Piensa en dinero: los positivos son lo que tienes y los negativos, lo que debes.' };
  },
  /** Coordenadas con los cuatro cuadrantes. */
  punto4() {
    let x, y; do { x = rand(-4, 4); y = rand(-4, 4); } while (!x || !y || x === y);
    const a = `(${z(x)}, ${z(y)})`, e = `${Math.abs(x)} hacia la ${x < 0 ? 'izquierda' : 'derecha'} y ${Math.abs(y)} hacia ${y < 0 ? 'abajo' : 'arriba'}: ${a}.`, hint = 'Primero, de lado: negativo es izquierda. Después, en vertical: negativo es abajo.';
    if (Math.random() < .5) return { t: 'tap', q: `Toca el punto ${a}`, svg: cuadrantes([], 4, true), a, e, hint };
    const C = pick(['⭐', '🏺', '💎', '🗝️']); return { t: 'mc', q: `¿Dónde está ${C}?`, picSvg: cuadrantes([{ x, y, t: C }]), a, o: otras(a, [`(${z(y)}, ${z(x)})`, `(${z(-x)}, ${z(y)})`, `(${z(x)}, ${z(-y)})`]), e, hint };
  },

  // ---------- Fracciones ----------
  /** kinds: simple, comun, comparar, orden, suma, resta, por, entre, porn */
  fraccion6(p) {
    const k = pick(p.kinds || ['suma']);
    const irr = (hi = 9) => { let n, d; do { d = rand(2, hi); n = rand(1, d - 1); } while (mcd(n, d) > 1); return [n, d]; };
    if (k === 'simple') { const [n, d] = irr(9), f = rand(2, 8), a = frac(n, d); return { t: 'mc', q: 'Simplifica todo lo que puedas', show: frac(n * f, d * f), a, o: otras(a, [f % 2 ? frac(n * f - f + 1, d) : frac(n * f / 2, d * f / 2), frac(d, n), frac(n + 1, d), frac(n, d + 1)]), e: `Se divide arriba y abajo entre ${f}: ${a}.`, hint: 'Busca el número más grande que divida a los dos.' }; }
    let [a, b] = irr(8), [c, d] = irr(8), g = 0; while ((b === d || mcm(b, d) > 40) && g++ < 200) [c, d] = irr(8);
    const m = mcm(b, d), A = a * m / b, C = c * m / d, igual = `El común denominador es ${m}: ${frac(a, b)} = ${frac(A, m)} y ${frac(c, d)} = ${frac(C, m)}.`;
    if (k === 'comun') { if (Math.random() < .5) return { t: 'num', q: `¿Cuál es el mínimo común denominador de ${frac(a, b)} y ${frac(c, d)}?`, a: m, e: `Es el m.c.m. de ${b} y ${d}: ${m}.`, hint: `Di los múltiplos de ${Math.max(b, d)} hasta que uno lo sea también de ${Math.min(b, d)}.` }; return { t: 'num', q: '¿Qué número falta?', show: `${frac(a, b)} = ?/${m}`, a: A, e: `${b} × ${m / b} = ${m}, así que ${a} × ${m / b} = ${A}.`, hint: `¿Por cuánto se multiplica ${b} para llegar a ${m}? Haz lo mismo arriba.` }; }
    if (k === 'comparar') return { ...conSigno(frac(a, b), frac(c, d), signo(A, C), `${igual} ${A === C ? 'Son iguales.' : ''}`.trim()), hint: 'Pásalas al mismo denominador y compara los de arriba.' };
    if (k === 'orden') { const M = pick([12, 24, 20, 30]), D = divisores(M).filter(x => x > 1), s = new Map(); let i = 0; while (s.size < 3 && i++ < 200) { const y = pick(D), x = rand(1, y - 1 || 1); if (mcd(x, y) === 1 && x < y) s.set(x / y, frac(x, y)); } return { ...ordenar([...s].map(([v, t]) => ({ v, t })), Math.random() < .5, `Con denominador ${M} se ve claro.`), hint: 'Pásalas todas al mismo denominador.' }; }
    if (k === 'suma' || k === 'resta') {
      const mas = k === 'suma'; if (!mas && A === C) return GEN.fraccion6(p); if (!mas && A < C) [a, b, c, d] = [c, d, a, b]; const X = Math.max(A, C), Y = Math.min(A, C), r = mas ? A + C : X - Y, s = `${frac(a, b)} ${mas ? '+' : '−'} ${frac(c, d)}`, S = mas ? `${A}/${m} + ${C}/${m}` : `${X}/${m} − ${Y}/${m}`, fin = simple(r, m), e = `${S} = ${frac(r, m)}${fin !== frac(r, m) ? `, que simplificada es ${fin}` : ''}.`, hint = `Primero, el mismo denominador: ${m}. Después, ${mas ? 'suma' : 'resta'} los de arriba.`;
      if (Math.random() < .5) return { t: 'num', q: '¿Qué número falta?', show: `${s} = ?/${m}`, a: r, e: `${S} = ${frac(r, m)}.`, hint };
      return { t: 'mc', q: '¿Cuánto es?', show: s, a: fin, o: otras(fin, [mas ? frac(a + c, b + d) : `${Math.abs(a - c) || 1}/${Math.abs(b - d)}`, simple(r + 1, m), simple(mas ? Math.abs(A - C) || r + 2 : A + C, m)]), e, hint };
    }
    if (k === 'porn') { const n = rand(2, 9), r = simple(a * n, b); return { t: 'mc', q: '¿Cuánto es?', show: `${n} × ${frac(a, b)}`, a: r, o: otras(r, [frac(a, b * n), simple(a + n, b), frac(a * n, b * n), simple(a * n + 1, b)]), e: `${n} × ${a} = ${n * a}, y abajo se queda ${b}: ${frac(a * n, b)}${r !== frac(a * n, b) ? ` = ${r}` : ''}.`, hint: 'Multiplica el número por el de arriba. El de abajo no cambia.' }; }
    const div = k === 'entre', N = div ? a * d : a * c, D = div ? b * c : b * d, fin = simple(N, D), s = `${frac(a, b)} ${div ? ':' : '×'} ${frac(c, d)}`, hint = div ? 'En cruz: el primero de arriba por el segundo de abajo, y el primero de abajo por el segundo de arriba.' : 'En línea: arriba por arriba y abajo por abajo.';
    if (Math.random() < .5) { const arriba = Math.random() < .5; return { t: 'num', q: '¿Qué número falta?', show: `${s} = ${arriba ? `?/${D}` : `${N}/?`}`, a: arriba ? N : D, e: div ? `${a} × ${d} = ${N} y ${b} × ${c} = ${D}.` : `${a} × ${c} = ${N} y ${b} × ${d} = ${D}.`, hint }; }
    return { t: 'mc', q: '¿Cuánto es?', show: s, a: fin, o: otras(fin, [div ? simple(a * c, b * d) : simple(a * d, b * c), simple(a + c, b + d), simple(N + 1, D)]), e: `${frac(N, D)}${fin !== frac(N, D) ? `, que simplificada es ${fin}` : ''}.`, hint };
  },

  // ---------- Decimales, porcentajes y proporciones ----------
  /** Dividir entre un decimal: se quita la coma del divisor. kinds: quita, calc */
  entrecoma(p) {
    const k = pick(p.kinds || ['quita', 'calc', 'calc']), d = pick([1, 1, 2]), b = d === 1 ? pick([2, 3, 4, 5, 6, 8, 12, 15, 25]) : pick([25, 15, 12, 75, 5]), c = rand(2, 40), B = b / 10 ** d, A = red(B * c), f = 10 ** d;
    const e = `Se multiplican los dos por ${f}: ${cifra(red(A * f))} : ${b} = ${c}.`, hint = `Mueve la coma ${d === 1 ? 'un lugar' : 'dos lugares'} a la derecha en los dos números y divide.`;
    if (k === 'quita') { const a = `${cifra(red(A * f))} : ${b}`; return { t: 'mc', q: `¿Qué división da lo mismo que ${cifra(A)} : ${cifra(B)}?`, a, o: otras(a, [`${cifra(red(A * f * 10))} : ${b}`, `${cifra(A)} : ${b}`, `${cifra(red(A * f))} : ${b * 10}`]), wide: true, e: `Se multiplican los dos números por ${f}.`, hint: 'Lo que hagas con uno, hazlo también con el otro.' }; }
    return { t: 'num', q: '¿Cuánto es?', show: `${cifra(A)} : ${cifra(B)}`, a: c, paper: true, e, hint };
  },
  /** Multiplicar dos decimales. */
  comaporcoma() {
    const da = rand(1, 2), a = rand(2, da === 1 ? 49 : 199), b = rand(2, 9), A = a / 10 ** da, B = b / 10, r = red(A * B); if (a % 10 === 0) return GEN.comaporcoma();
    return { t: 'num', q: '¿Cuánto es?', show: `${cifra(A)} × ${cifra(B)}`, a: r, dec: true, paper: true, e: `${a} × ${b} = ${a * b}. Con ${da + 1} cifras detrás de la coma: ${cifra(r)}.`, hint: 'Multiplica sin comas. Al final, cuenta cuántas cifras hay detrás de la coma entre los dos.' };
  },
  /** Cualquier tanto por ciento. kinds: calc, sube, baja, parte, decimal */
  tanto(p) {
    const k = pick(p.kinds || ['calc']), t = pick([5, 10, 15, 20, 25, 30, 40, 60, 70, 75, 80, 90]), n = pick([20, 40, 60, 80, 100, 120, 200, 300, 400, 500]), r = n * t / 100, e = `${n} × ${t} : 100 = ${cifra(r)}.`, hint = 'Multiplica por el tanto por ciento y divide entre 100. También puedes calcular el 10 % y repetirlo.';
    if (k === 'decimal') { const a = cifra(t / 100); return Math.random() < .5 ? { t: 'num', q: `Escribe el ${t} % con coma`, a: t / 100, dec: true, e: `${t} de cada 100 es ${t}/100 = ${a}.`, hint: 'Por ciento quiere decir dividido entre 100.' } : { t: 'mc', q: `¿Qué fracción es el ${t} %?`, a: simple(t, 100), o: otras(simple(t, 100), [`1/${t}`, simple(100 - t, 100), simple(t, 1000), `${t}/10`]), e: `${t}/100, simplificada, es ${simple(t, 100)}.`, hint: 'Ponla sobre 100 y simplifica.' }; }
    if (k === 'sube' || k === 'baja') { if (k === 'sube' && Math.random() < .4) { const m = rand(1, 5) * 100, i = m * .21; return { t: 'num', q: `Un móvil cuesta ${m} € sin IVA. El IVA es el 21 %. ¿Cuánto se paga?`, pic: '📱', a: Math.round(m + i), u: '€', long: true, e: `El 21 % de ${m} son ${Math.round(i)} €. ${m} + ${Math.round(i)} = ${Math.round(m + i)} €.`, hint: 'Calcula primero el 21 %. Después, súmalo.' }; }
      const s = k === 'sube', [q, pic] = pick(s ? [[`Una entrada de ${n} € sube un ${t} %. ¿Cuánto cuesta ahora?`, '🎟️'], [`El abono de ${n} € sube un ${t} %. ¿Cuánto cuesta ahora?`, '🎫']] : [[`Unas zapatillas de ${n} € se rebajan un ${t} %. ¿Cuánto cuestan ahora?`, '👟'], [`Un viaje de ${n} € tiene un ${t} % de descuento. ¿Cuánto se paga?`, '🚆']]); return { t: 'num', q, pic, a: s ? n + r : n - r, u: '€', long: true, e: `El ${t} % de ${n} son ${cifra(r)} €. ${n} ${s ? '+' : '−'} ${cifra(r)} = ${cifra(s ? n + r : n - r)} €.`, hint: `Calcula primero el ${t} %. Después, ${s ? 'súmalo' : 'réstalo'}.` }; }
    if (k === 'parte') return { t: 'num', q: `De ${n} alumnos, ${r} ${r === 1 ? 'va' : 'van'} en bici. ¿Qué tanto por ciento es?`, pic: '🚲', a: t, u: '%', long: true, e: `${r} : ${n} × 100 = ${t} %.`, hint: 'Divide la parte entre el total y multiplica por 100.' };
    return { t: 'num', q: '¿Cuánto es?', show: `${t} % de ${n}`, a: r, e, hint };
  },
  /** Regla de tres directa. */
  regla3() {
    const [q, u, pic] = pick([[(a, b, c) => `${a} litros de pintura cubren ${b} m². ¿Cuántos metros cuadrados cubren ${c} litros?`, 'm²', '🎨'], [(a, b, c) => `Una máquina hace ${b} piezas en ${a} horas. ¿Cuántas hace en ${c} horas?`, '', '⚙️'], [(a, b, c) => `${a} kilos de fruta cuestan ${b} €. ¿Cuánto cuestan ${c} kilos?`, '€', '🍎'], [(a, b, c) => `Un tren recorre ${b} km en ${a} horas. ¿Cuántos recorre en ${c} horas?`, 'km', '🚆']]);
    const f = u === 'km' ? rand(6, 20) * 10 : rand(2, 12), a = rand(2, 6); let c; do { c = rand(2, 12); } while (c === a); const b = a * f, r = c * f;
    return { t: 'num', q: q(a, b, c), pic, a: r, ...(u ? { u } : {}), long: true, e: `${c} × ${b} : ${a} = ${r}${u ? ' ' + u : ''}.`, hint: `Multiplica ${c} por ${b} y divide entre ${a}. O calcula primero cuánto es para uno.` };
  },
  /** Tablas de proporcionalidad: el número que falta. */
  tabla() {
    const f = rand(2, 9), x = shuffle([1, 2, 3, 4, 5, 6, 8, 10]).slice(0, 3).sort((a, b) => a - b), i = rand(0, 2), arriba = Math.random() < .3, W = 74, C = (r, c, t) => `<rect x="${4 + c * W}" y="${4 + r * 46}" width="${W}" height="46" fill="${t === '?' ? '#ffe08a' : r ? '#e6f3ff' : '#fff7dc'}" stroke="${INK}" stroke-width="2.5"/>${txt(4 + c * W + W / 2, 34 + r * 46, t, 21)}`;
    return { t: 'num', q: 'Son magnitudes proporcionales. ¿Qué número falta?', picSvg: svg(3 * W + 8, 100, x.map((v, c) => C(0, c, arriba && c === i ? '?' : v) + C(1, c, !arriba && c === i ? '?' : v * f)).join('')), ancho: true, a: arriba ? x[i] : x[i] * f, long: true, e: `Abajo siempre es ${f} veces lo de arriba: ${x[i]} × ${f} = ${x[i] * f}.`, hint: 'Mira una columna completa: ¿por cuánto se multiplica el de arriba para llegar al de abajo?' };
  },

  // ---------- Medida y figuras ----------
  /** kinds: compleja, incompleja, hectarea, volumen, capacidad */
  medir6(p) {
    const k = pick(p.kinds || ['compleja', 'incompleja']);
    if (k === 'compleja' || k === 'incompleja') {
      const [G, C, f] = pick([['km', 'm', 1000], ['m', 'cm', 100], ['kg', 'g', 1000], ['l', 'cl', 100], ['t', 'kg', 1000], ['h', 'min', 60]]), a = rand(2, 9), b = f === 60 ? rand(1, 11) * 5 : rand(1, 9) * f / 10 + (Math.random() < .5 ? f / 20 : 0), t = a * f + b;
      if (k === 'compleja') return { t: 'num', q: `Pásalo todo a ${C}`, show: `${a} ${G} y ${b} ${C}`, a: t, u: C, e: `${a} ${G} son ${cifra(a * f)} ${C}. Más ${b}: ${cifra(t)} ${C}.`, hint: `1 ${G} son ${cifra(f)} ${C}.` };
      const A = `${a} ${G} y ${b} ${C}`; return { t: 'mc', q: '¿Cuánto es?', show: `${cifra(t)} ${C}`, a: A, o: otras(A, [`${a * 10} ${G} y ${b} ${C}`, `${a} ${G} y ${b < f / 2 ? b + f / 10 : b - f / 10} ${C}`, `${a + 1} ${G} y ${b} ${C}`]), wide: true, e: `${cifra(a * f)} ${C} son ${a} ${G}, y sobran ${b} ${C}.`, hint: `¿Cuántas veces cabe ${cifra(f)} en ${cifra(t)}? Lo que sobra se queda en ${C}.` };
    }
    const F = { hectarea: [['ha', 'm²', 10000], ['km²', 'ha', 100], ['km²', 'hm²', 100], ['hm²', 'dam²', 100]], volumen: [['m³', 'dm³', 1000], ['dm³', 'cm³', 1000]], capacidad: [['dm³', 'l', 1], ['m³', 'l', 1000], ['l', 'cm³', 1000], ['cm³', 'ml', 1]] }[k], [G, C, f] = pick(F), n = rand(2, 30), sube = Math.random() < .4, hint = { hectarea: 'Una hectárea es un cuadrado de 100 metros de lado: 10 000 m². Es lo mismo que un hectómetro cuadrado.', volumen: 'Entre una unidad de volumen y la siguiente hay 1000.', capacidad: 'En un decímetro cúbico cabe justo un litro.' }[k];
    return { t: 'num', q: `Pasa a ${sube ? G : C}`, show: `${cifra(sube ? n * f : n)} ${sube ? C : G}`, a: sube ? n : n * f, u: sube ? G : C, e: f === 1 ? `1 ${G} es lo mismo que 1 ${C}.` : `1 ${G} = ${cifra(f)} ${C}. ${sube ? `${cifra(n * f)} : ${cifra(f)} = ${n}` : `${n} × ${cifra(f)} = ${cifra(n * f)}`}.`, hint };
  },
  /** kinds: longitud, area, diametro. π = 3,14 */
  circulo(p) {
    const k = pick(p.kinds || ['longitud', 'area']), u = pick(['cm', 'm']), r = pick([1, 2, 3, 4, 5, 10]), dia = Math.random() < .4, dibujo = svg(200, 190, `<circle cx="100" cy="92" r="82" fill="${pick(['#ffd6df', '#cfe8ff', '#d8f0c8', '#ffe9a8'])}" ${T}/><circle cx="100" cy="92" r="5" fill="${INK}"/>${dia ? raya(18, 92, 182, 92) : raya(100, 92, 182, 92)}${txt(dia ? 100 : 141, 82, `${dia ? 2 * r : r} ${u}`, 21, '#c22c50')}`);
    if (k === 'diametro') return Math.random() < .5 ? { t: 'num', q: `Una rueda tiene ${r} ${u} de radio. ¿Cuánto mide su diámetro?`, a: 2 * r, u, long: true, e: `El diámetro son dos radios: ${2 * r} ${u}.`, hint: 'El diámetro cruza todo el círculo.' } : { t: 'num', q: `El diámetro mide ${2 * r} ${u}. ¿Cuánto mide el radio?`, a: r, u, long: true, e: `El radio es la mitad: ${r} ${u}.`, hint: 'El radio va del centro al borde.' };
    if (k === 'longitud') { const a = red(6.28 * r); return { t: 'num', q: '¿Cuánto mide la circunferencia? Usa π = 3,14', picSvg: dibujo, a, dec: true, u, e: `Diámetro por π: ${2 * r} × 3,14 = ${cifra(a)} ${u}.`, hint: 'Longitud = diámetro × 3,14. El diámetro son dos radios.' }; }
    const a = red(3.14 * r * r); return { t: 'num', q: '¿Cuál es el área del círculo? Usa π = 3,14', picSvg: dibujo, a, dec: true, u: u + '²', e: `${dia ? `El radio es ${r}. ` : ''}π por radio al cuadrado: 3,14 × ${r * r} = ${cifra(a)} ${u}².`, hint: 'Área = 3,14 × radio × radio. Si te dan el diámetro, el radio es la mitad.' };
  },
  /** kinds: nombre, suma (de ángulos), area, diagonal */
  poligono(p) {
    const k = pick(p.kinds || ['nombre']), n = rand(5, 10), u = pick(['cm', 'm']);
    if (k === 'nombre') return Math.random() < .5 ? { t: 'mc', q: '¿Qué polígono es?', picSvg: regular(n), a: NOMBRE[n], o: otras(NOMBRE[n], [NOMBRE[n - 1], NOMBRE[n + 1] || NOMBRE[8], NOMBRE[n - 2]]), e: `Tiene ${n} lados: es un ${NOMBRE[n]}.`, hint: 'Cuenta los lados sin repetir ninguno.' } : { t: 'num', q: `¿Cuántos lados tiene un ${NOMBRE[n]}?`, a: n, e: `Un ${NOMBRE[n]} tiene ${n} lados.` };
    if (k === 'suma') { const m = rand(4, 8); return { t: 'num', q: `¿Cuánto suman los ángulos de un ${m === 4 ? 'cuadrilátero' : NOMBRE[m]}?`, picSvg: regular(m), a: (m - 2) * 180, u: '°', e: `Se parte en ${m - 2} triángulos: ${m - 2} × 180° = ${(m - 2) * 180}°.`, hint: 'Pártelo en triángulos desde un vértice. Cada triángulo suma 180°.' }; }
    const m = rand(5, 8), l = rand(2, 10) * 2, ap = Math.round(l / (2 * Math.tan(Math.PI / m))), extra = raya(100, 100, 100, 100 + 86 * Math.cos(Math.PI / m)) + `<circle cx="100" cy="100" r="5" fill="${INK}"/>${txt(106, 146, `${ap} ${u}`, 18, '#c22c50', 'start')}`;
    return { t: 'num', q: `Este ${NOMBRE[m]} regular tiene ${l} ${u} de lado. ¿Cuál es su área?`, picSvg: regular(m, extra), a: m * l * ap / 2, u: u + '²', long: true, paper: true, e: `Perímetro: ${m} × ${l} = ${m * l}. Por la apotema y entre 2: ${m * l} × ${ap} : 2 = ${m * l * ap / 2} ${u}².`, hint: 'Área = perímetro × apotema : 2. La apotema es la línea roja.' };
  },
  /** Figuras formadas por un rectángulo y otra pieza. */
  compuesta() {
    const u = pick(['cm', 'm']), a = rand(3, 6) * 2, b = rand(3, 8), h = rand(1, 4) * 2, k = pick(['casa', 'ele', 'hueco']);
    if (k === 'casa') return { t: 'num', q: '¿Cuál es el área de la figura?', picSvg: svg(230, 220, `<path d="M30 200V96L105 22L180 96V200Z" fill="#ffe9a8" ${T}/>${raya(30, 96, 180, 96)}${raya(105, 24, 105, 94)}${txt(105, 190, `${a} ${u}`, 19)}${txt(188, 154, `${b} ${u}`, 19, INK, 'start')}${txt(112, 74, `${h} ${u}`, 18, '#c22c50', 'start')}`), a: a * b + a * h / 2, u: u + '²', paper: true, e: `Rectángulo: ${a} × ${b} = ${a * b}. Triángulo: ${a} × ${h} : 2 = ${a * h / 2}. En total, ${a * b + a * h / 2} ${u}².`, hint: 'Pártela en un rectángulo y un triángulo, y suma las dos áreas.' };
    const c = rand(1, a / 2 - 1), d = rand(1, b - 1);
    if (k === 'ele') return { t: 'num', q: '¿Cuál es el área de la figura?', picSvg: svg(250, 210, `<path d="M20 20H100V100H190V180H20Z" fill="#d8f0c8" ${T}/>${raya(20, 100, 100, 100)}${txt(60, 66, `${c} × ${d}`, 18)}${txt(105, 148, `${a} × ${b}`, 19)}`), a: a * b + c * d, u: u + '²', small: true, e: `${a} × ${b} = ${a * b} y ${c} × ${d} = ${c * d}. En total, ${a * b + c * d} ${u}².`, hint: `Son dos rectángulos. Las medidas van en ${u}. Suma las dos áreas.` };
    return { t: 'num', q: `Un jardín de ${a} por ${b} ${u} tiene dentro un estanque de ${c} por ${d}. ¿Qué área queda para plantar?`, picSvg: svg(240, 170, `<rect x="16" y="14" width="200" height="140" fill="#bfe3a8" ${T}/><rect x="80" y="52" width="80" height="56" rx="6" fill="#8fd0f2" ${T}/>`), a: a * b - c * d, u: u + '²', long: true, e: `${a} × ${b} = ${a * b}. Se resta el estanque, ${c * d}: ${a * b - c * d} ${u}².`, hint: 'Calcula el área de todo y réstale la del estanque.' };
  },
  /** kinds: cubos, prisma, cubo, piramide, area */
  volumen(p) {
    const k = pick(p.kinds || ['prisma']), u = pick(['cm', 'm', 'dm']);
    if (k === 'cubo') { const a = rand(2, 10); return { t: 'num', q: `Un cubo tiene ${a} ${u} de arista. ¿Cuál es su volumen?`, picSvg: caja(4, 4, 4, '').replace(/<text[\s\S]*<\/text>/, ''), a: a ** 3, u: u + '³', long: true, e: `${a} × ${a} × ${a} = ${cifra(a ** 3)} ${u}³.`, hint: 'Arista por arista por arista.' }; }
    if (k === 'piramide') { const a = rand(2, 6), h = rand(1, 4) * 3; return { t: 'num', q: `La base de una pirámide es un cuadrado de ${a} ${u} de lado y su altura mide ${h} ${u}. ¿Cuál es su volumen?`, pic: '🔺', a: a * a * h / 3, u: u + '³', long: true, e: `Base: ${a * a}. Por la altura, ${a * a * h}. Entre 3, ${a * a * h / 3} ${u}³.`, hint: 'Una pirámide ocupa la tercera parte de un prisma con la misma base y la misma altura.' }; }
    const a = rand(2, 9), b = rand(2, 6), c = rand(2, 8);
    if (k === 'area') { const s = rand(2, 9); return { t: 'num', q: `Un cubo tiene ${s} ${u} de arista. ¿Cuánto papel hace falta para forrar sus 6 caras?`, pic: '🎁', a: 6 * s * s, u: u + '²', long: true, e: `Cada cara: ${s} × ${s} = ${s * s}. Por 6: ${6 * s * s} ${u}².`, hint: 'Calcula una cara y multiplica por las que hay.' }; }
    return { t: 'num', q: '¿Cuál es el volumen de este prisma?', picSvg: caja(a, b, c, u), ancho: true, a: a * b * c, u: u + '³', e: `Largo por ancho por alto: ${a} × ${b} × ${c} = ${a * b * c} ${u}³.`, hint: 'Primero el área de la base. Después, por la altura.' };
  },
  /** kinds: comple, suple, suma, resta, minutos, triangulo */
  grados(p) {
    const k = pick(p.kinds || ['comple', 'suple']);
    if (k === 'comple' || k === 'suple') { const M = k === 'comple' ? 90 : 180, a = rand(2, M / 5 - 2) * 5 + rand(0, 4); return { t: 'num', q: `¿Cuánto mide el ángulo ${k === 'comple' ? 'complementario' : 'suplementario'} de ${a}°?`, a: M - a, u: '°', long: true, e: `Entre los dos suman ${M}°: ${M} − ${a} = ${M - a}°.`, hint: 'Los complementarios suman 90° y los suplementarios, 180°.' }; }
    if (k === 'triangulo') { const a = rand(4, 16) * 5, b = rand(3, (170 - a) / 5) * 5; return { t: 'num', q: `Dos ángulos de un triángulo miden ${a}° y ${b}°. ¿Cuánto mide el tercero?`, a: 180 - a - b, u: '°', long: true, e: `180 − ${a} − ${b} = ${180 - a - b}°.`, hint: 'Los tres ángulos de un triángulo suman 180°.' }; }
    if (k === 'minutos') { const [G, C, q] = pick([['°', '′', 'minutos'], ['h', 'min', 'minutos'], ['min', 's', 'segundos']]), a = rand(2, 9), b = rand(1, 11) * 5; return { t: 'num', q: `¿Cuántos ${q} son?`, show: G === '°' ? `${a}° ${b}′` : `${a} ${G} ${b} ${C}`, a: a * 60 + b, e: `${a} × 60 = ${a * 60}, y ${a * 60} + ${b} = ${a * 60 + b}.`, hint: 'Cada unidad grande son 60 de las pequeñas.' }; }
    const mas = k === 'suma', g = rand(20, 80), m = rand(2, 11) * 5, g2 = rand(5, 19), m2 = rand(2, 11) * 5, t = (g * 60 + m) + (mas ? 1 : -1) * (g2 * 60 + m2), W = x => `${Math.floor(x / 60)}° ${x % 60}′`, a = W(t), lleva = mas ? m + m2 >= 60 : m < m2;
    return { t: 'mc', q: '¿Cuánto es?', show: `${g}° ${m}′ ${mas ? '+' : '−'} ${g2}° ${m2}′`, small: true, a, o: otras(a, [W(t + 60), W(t - 60), W(t + (mas ? 40 : -40)), W(t + 10)]), wide: true, e: mas ? `${m}′ + ${m2}′ = ${m + m2}′${lleva ? `, que son 1° y ${m + m2 - 60}′` : ''}. Total: ${a}.` : `${lleva ? `No se puede quitar ${m2} de ${m}: se cambia 1° por 60′. ` : ''}Queda ${a}.`, hint: mas ? 'Suma los minutos. Si llegas a 60, son un grado más.' : 'Si faltan minutos, cambia un grado por 60 minutos.' };
  },

  // ---------- Datos y azar ----------
  /** Probabilidad como fracción (regla de Laplace). */
  laplace() {
    const dado = Math.random() < .5; let q, f, n, por;
    if (dado) { const [t, v, w] = pick([['un número par', 3, '2, 4 y 6'], ['un número mayor que 4', 2, '5 y 6'], ['un 3', 1, 'solo el 3'], ['un número menor que 5', 4, '1, 2, 3 y 4'], ['un múltiplo de 3', 2, '3 y 6'], ['un número primo', 3, '2, 3 y 5'], ['un número distinto de 6', 5, 'del 1 al 5']]); q = `Tiras un dado. ¿Qué probabilidad hay de sacar ${t}?`; f = v; n = 6; por = `Casos a favor: ${w}.`; }
    else { const r = rand(1, 6), a = rand(1, 6), v = rand(1, 4), [C, k] = pick([['rojas', r], ['azules', a]]); q = `Una bolsa tiene ${r} ${r > 1 ? 'bolas rojas' : 'bola roja'}, ${a} ${a > 1 ? 'azules' : 'azul'} y ${v} ${v > 1 ? 'verdes' : 'verde'}. ¿Qué probabilidad hay de sacar una ${C === 'rojas' ? 'roja' : 'azul'}?`; f = k; n = r + a + v; por = `Hay ${n} bolas y ${f} ${f > 1 ? 'son' : 'es'} de ese color.`; }
    const a = simple(f, n); return { t: 'mc', q, pic: dado ? '🎲' : '🎒', a, o: otras(a, [simple(n - f, n), frac(1, f + 1 === n ? n + 1 : f + 1), frac(f, n + 1), simple(f, Math.max(f + 1, n - f)), frac(n, f)]), e: `${por} ${frac(f, n)}${a !== frac(f, n) ? ` = ${a}` : ''}.`, hint: 'Casos a favor, arriba. Casos posibles, abajo. Y simplifica.' };
  },
  /** Contar combinaciones. */
  combina() {
    const a = rand(2, 6), b = rand(2, 5), c = rand(2, 3), tres = Math.random() < .3, [q, pic] = pick([[`Tienes ${a} camisetas y ${b} pantalones${tres ? ` y ${c} gorras` : ''}. ¿De cuántas formas te puedes vestir?`, '👕'], [`Un menú tiene ${a} primeros y ${b} segundos${tres ? ` y ${c} postres` : ''}. ¿Cuántos menús distintos hay?`, '🍽️'], [`Un helado lleva un sabor de ${a} y un cucurucho de ${b} clases${tres ? ` y una cobertura de ${c}` : ''}. ¿Cuántos helados distintos hay?`, '🍦']]), r = a * b * (tres ? c : 1);
    return { t: 'num', q: tres ? q.replace(' y ', ', ') : q, pic, a: r, long: true, e: `${a} × ${b}${tres ? ` × ${c}` : ''} = ${r}.`, hint: `Por cada una de las ${a} primeras cosas puedes elegir ${b} de las segundas.` };
  },
  /** Frecuencias, media, mediana. kinds: absoluta, relativa, mediana */
  frecuencia(p) {
    const k = pick(p.kinds || ['absoluta', 'relativa']);
    if (k === 'mediana') { const n = pick([5, 5, 7]), s = shuffle(Array.from({ length: 18 }, (_, i) => i + 2)).slice(0, n), o = [...s].sort((a, b) => a - b), m = o[(n - 1) / 2]; return { t: 'num', q: '¿Cuál es la mediana?', show: s.join('   '), a: m, e: `Ordenados: ${o.join(', ')}. El de en medio es ${m}.`, hint: 'Ordénalos de menor a mayor y busca el que queda justo en el centro.' }; }
    const n = pick([10, 20]), C = shuffle(['⚽', '🏀', '🎾', '🏊']).slice(0, 3), a = rand(1, n / 2 - 1), b = rand(1, n / 2 - 1), v = [a, b, n - a - b], i = rand(0, 2), W = 80, cel = (r, c, t, f) => `<rect x="${4 + c * W}" y="${4 + r * 44}" width="${W}" height="44" fill="${f}" stroke="${INK}" stroke-width="2.5"/><text x="${4 + c * W + W / 2}" y="${34 + r * 44}" font-size="22" font-weight="700" text-anchor="middle" fill="${INK}">${t}</text>`, pic = svg(3 * W + 8, 96, C.map((x, c) => cel(0, c, x, '#fff7dc') + cel(1, c, v[c], '#e6f3ff')).join(''));
    if (k === 'absoluta') return Math.random() < .5 ? { t: 'num', q: '¿Cuántas personas han votado en total?', picSvg: pic, ancho: true, a: n, e: `${v.join(' + ')} = ${n}.`, hint: 'Suma todas las frecuencias absolutas.' } : { t: 'num', q: `¿Cuál es la frecuencia absoluta de ${C[i]}?`, picSvg: pic, ancho: true, a: v[i], e: `Se repite ${v[i]} ${v[i] === 1 ? 'vez' : 'veces'}.`, hint: 'Es el número de veces que sale.' };
    return { t: 'num', q: `¿Cuál es la frecuencia relativa de ${C[i]}? Escríbela con coma`, picSvg: pic, ancho: true, a: v[i] / n, dec: true, e: `${v[i]} de ${n}: ${v[i]} : ${n} = ${cifra(v[i] / n)}.`, hint: 'Divide las veces que sale entre el total de votos.' };
  }
});
