// Generadores de ejercicios de Matemáticas. Se configuran desde los JSON de contenido:
//   { "g": "add", "n": 4, "min": 10, "max": 99, "carry": true }
// Así hay variedad infinita sin escribir cada cuenta a mano.
import { rand, pick, shuffle, uniq } from './util.js';
import { words, euros, timeWords } from './numwords.js';
import { pistaDe } from './pistas.js';

const near = (a, spread, count = 3, min = 0) => {
  const s = new Set();
  let guard = 0;
  while (s.size < count && guard++ < 200) {
    const d = rand(1, spread) * (Math.random() < .5 ? -1 : 1);
    if (a + d >= min && a + d !== a) s.add(a + d);
  }
  return [...s];
};
const mcNum = (q, a, spread, extra = {}) => ({ t: 'mc', q, a: String(a), o: near(a, spread).map(String), ...extra });

function digitsOk(a, b, op, wantCarry) {
  if (wantCarry == null) return true;
  const da = String(a).split('').reverse().map(Number), db = String(b).split('').reverse().map(Number);
  let carry = false;
  for (let i = 0; i < Math.max(da.length, db.length); i++) {
    const x = da[i] || 0, y = db[i] || 0;
    if (op === '+' && x + y >= 10) carry = true;
    if (op === '-' && x < y) carry = true;
  }
  return carry === wantCarry;
}

export const GEN = {
  add(p) {
    let a, b, g = 0;
    do { a = rand(p.min ?? 10, p.max ?? 99); b = rand(p.min2 ?? p.min ?? 10, p.max2 ?? p.max ?? 99); }
    while ((a + b > (p.limit ?? 999) || !digitsOk(a, b, '+', p.carry)) && g++ < 300);
    // En vertical, como en papel, salvo en los ejercicios de cálculo mental («mental»: true)
    const col = !p.mental && a >= 10 && b >= 10 ? [a, b] : null;
    return { t: 'num', q: '¿Cuánto es?', show: `${a} + ${b}`, col, a: a + b, paper: !!p.carry || a + b >= 100, e: `${a} + ${b} = ${a + b}.${p.carry ? ' Recuerda sumar lo que te llevas.' : ''}` };
  },
  sub(p) {
    let a, b, g = 0;
    do { a = rand(p.min ?? 20, p.max ?? 99); b = rand(p.min2 ?? 1, Math.min(a, p.max2 ?? a)); }
    while ((b >= a || !digitsOk(a, b, '-', p.carry)) && g++ < 300);
    const col = !p.mental && a >= 10 ? [a, b] : null;
    return { t: 'num', q: '¿Cuánto es?', show: `${a} − ${b}`, col, op: '−', a: a - b, paper: !!p.carry || a >= 100, e: `${a} − ${b} = ${a - b}. Puedes comprobarlo sumando: ${a - b} + ${b} = ${a}.` };
  },
  mul(p) {
    const t = pick(p.tables || [2]), k = rand(p.from ?? 1, p.to ?? 10);
    const reps = `${Array(Math.min(k, 6)).fill(t).join(' + ')}${k > 6 ? ' + …' : ''}`;
    const e = `${t} × ${k} = ${t * k}. Es como sumar ${t} ${k} veces (${reps}).`;
    if (Math.random() < 0.5) return { t: 'num', q: '¿Cuánto es?', show: `${t} × ${k}`, a: t * k, e };
    return mcNum('¿Cuánto es?', t * k, t, { show: `${t} × ${k}`, e });
  },
  mulsum(p) {
    const t = pick(p.tables || [2, 3, 5]), k = rand(2, 5);
    const a = `${t} × ${k}`;
    const o = uniq([`${k} × ${k}`, `${t} + ${k}`, `${t} × ${k + 1}`, `${t + 1} × ${k}`]).filter(x => x !== a).slice(0, 2);
    return { t: 'mc', q: '¿Qué multiplicación es igual a esta suma?', show: Array(k).fill(t).join(' + '), a, o, e: `Sumar ${k} veces el ${t} es ${t} × ${k} = ${t * k}.` };
  },
  emojimul(p) {
    const E = p.emojis || ['🍎', '⭐', '🐟', '🎈', '🌸'];
    const e = pick(E), groups = rand(2, 5), per = pick(p.tables || [2, 3, 4, 5]);
    const show = Array(groups).fill(e.repeat(per)).join('   ');
    return { t: 'mc', q: `Hay ${groups} grupos de ${per}. ¿Cuántos hay en total?`, show, a: String(groups * per), o: near(groups * per, 3).map(String), e: `${groups} × ${per} = ${groups * per}.`, small: true };
  },
  missing(p) {
    const op = pick(p.ops || ['+', '-']);
    const a = rand(p.min ?? 10, p.max ?? 60), b = rand(p.min ?? 10, p.max ?? 40);
    if (op === '+') return { t: 'num', q: '¿Qué número falta?', show: `${a} + ? = ${a + b}`, a: b, paper: true, e: `${a + b} − ${a} = ${b}, así que falta el ${b}.` };
    const c = a + b;
    return { t: 'num', q: '¿Qué número falta?', show: `${c} − ? = ${a}`, a: b, paper: true, e: `${c} − ${a} = ${b}, así que falta el ${b}.` };
  },
  compare(p) {
    const max = p.max ?? 999, a = rand(p.min ?? 10, max);
    let b = Math.random() < .15 ? a : Math.random() < .6 ? Number(String(a).split('').reverse().join('')) || rand(1, max) : a + rand(-30, 30);
    b = Math.max(0, Math.min(max, b));
    const s = a > b ? '>' : a < b ? '<' : '=';
    const name = { '>': 'mayor que', '<': 'menor que', '=': 'igual a' };
    return { t: 'mc', q: '¿Qué signo va en el hueco?', show: `${a}  ___  ${b}`, a: s, o: ['<', '>', '='].filter(x => x !== s), fixed: ['<', '>', '='], e: `${a} es ${name[s]} ${b}. El pico del signo apunta al número más pequeño.` };
  },
  place(p) {
    const n = rand(p.min ?? 100, p.max ?? 999);
    const c = Math.floor(n / 100), d = Math.floor(n / 10) % 10, u = n % 10;
    const kind = pick(['c', 'd', 'u', 'compose', 'value']);
    if (kind === 'compose') return { t: 'num', q: '¿Qué número es?', show: `${c} C + ${d} D + ${u} U`, a: n, e: `${c} centenas, ${d} decenas y ${u} unidades forman el ${n}.` };
    if (kind === 'value') {
      const digits = [[c, 100], [d, 10], [u, 1]].filter(([x]) => x > 0);
      const [dig, pos] = pick(digits);
      return { t: 'mc', q: `En el número ${n}, ¿cuánto vale la cifra ${dig}?`, show: String(n), a: String(dig * pos), o: uniq([dig, dig * 10, dig * 100].filter(x => x !== dig * pos)).map(String).slice(0, 2), e: `El ${dig} está en las ${pos === 100 ? 'centenas' : pos === 10 ? 'decenas' : 'unidades'}, así que vale ${dig * pos}.` };
    }
    const nm = { c: 'centenas', d: 'decenas', u: 'unidades' }[kind], val = { c, d, u }[kind];
    return { t: 'mc', q: `¿Cuántas ${nm} tiene el ${n}?`, show: String(n), a: String(val), o: uniq([c, d, u, (val + 1) % 10, (val + 2) % 10].filter(x => x !== val)).map(String).slice(0, 3), e: `${n} = ${c} centenas, ${d} decenas y ${u} unidades.` };
  },
  words(p) {
    const n = rand(p.min ?? 100, p.max ?? 999);
    const top = p.max ?? 999, big = top >= 1000 ? 1000 : 100;
    const fake = uniq(shuffle([n + 10, n - 10 > 0 ? n - 10 : n + 20, n + big <= top ? n + big : n - big, n + 100 <= top ? n + 100 : n - 100, Number(String(n).split('').reverse().join(''))]).filter(x => x !== n && x > 0 && x <= top)).slice(0, 2);
    if (Math.random() < .5) return { t: 'mc', q: '¿Cómo se escribe este número?', show: String(n), a: words(n), o: fake.map(words), wide: true, e: `${n} se escribe «${words(n)}».` };
    return { t: 'mc', q: '¿Qué número es?', show: words(n), small: true, a: String(n), o: fake.map(String), e: `«${words(n)}» es el ${n}.` };
  },
  seq(p) {
    const step = pick(p.steps || [2, 5, 10]), down = p.down && Math.random() < .4;
    let start = rand(p.min ?? 0, p.max ?? 100);
    if (p.round) start -= start % step;
    if (down) start += step * 4;
    const s = Array.from({ length: 5 }, (_, i) => start + (down ? -1 : 1) * step * i);
    return { t: 'num', q: '¿Qué número sigue en la serie?', show: s.slice(0, 4).join(', ') + ', ?', a: s[4], e: `La serie va ${down ? 'restando' : 'sumando'} ${step} cada vez: ${s.join(', ')}.` };
  },
  neighbor(p) {
    const n = rand(p.min ?? 10, p.max ?? 998);
    const k = pick(['antes', 'después', 'antes', 'después']);
    const a = k === 'antes' ? n - 1 : n + 1;
    return { t: 'num', q: `¿Qué número va justo ${k} del ${n}?`, show: k === 'antes' ? `? , ${n}` : `${n} , ?`, a, e: `Justo ${k} del ${n} va el ${a}.` };
  },
  evenodd(p) {
    const n = rand(p.min ?? 1, p.max ?? 99), even = n % 2 === 0;
    return { t: 'mc', q: '¿Es un número par o impar?', show: String(n), a: even ? 'par' : 'impar', o: [even ? 'impar' : 'par'], fixed: ['par', 'impar'], e: `El ${n} termina en ${n % 10}, por eso es ${even ? 'par' : 'impar'}. Los pares terminan en 0, 2, 4, 6 u 8.` };
  },
  double(p) {
    const half = Math.random() < .5;
    if (half) { const n = rand(1, (p.max ?? 50) / 2) * 2; return { t: 'num', q: `¿Cuál es la mitad de ${n}?`, show: `½ de ${n}`, a: n / 2, e: `La mitad de ${n} es ${n / 2}, porque ${n / 2} + ${n / 2} = ${n}.` }; }
    const n = rand(1, p.max ?? 50); return { t: 'num', q: `¿Cuál es el doble de ${n}?`, show: `${n} + ${n}`, a: n * 2, e: `El doble de ${n} es ${n} + ${n} = ${n * 2}.` };
  },
  sortnums(p) {
    const nums = uniq(Array.from({ length: 6 }, () => rand(p.min ?? 10, p.max ?? 999))).slice(0, 4);
    const asc = Math.random() < .6;
    const sorted = [...nums].sort((a, b) => asc ? a - b : b - a).map(String);
    return { t: 'order', q: asc ? 'Ordena de menor a mayor' : 'Ordena de mayor a menor', a: sorted, sep: '  ', e: sorted.join(asc ? ' < ' : ' > ') };
  },
  round10(p) {
    const n = rand(p.min ?? 11, p.max ?? 99);
    if (n % 10 === 0) return GEN.round10(p);
    const r = Math.round(n / 10) * 10;
    return mcNum(`¿A qué decena está más cerca el ${n}?`, r, 0, { o: [String(Math.floor(n / 10) * 10 === r ? r + 10 : r - 10), String(r + 20)], show: String(n), e: `El ${n} está más cerca del ${r}.` });
  },
  clock(p) {
    const mode = pick(p.modes || ['oclock', 'half']);
    const h = rand(1, 12);
    const m = { oclock: 0, half: 30, quarter: 15, quarterto: 45, five: rand(1, 11) * 5 }[mode];
    const a = timeWords(h, m);
    const alt = uniq([timeWords(h % 12 + 1, m), timeWords(h, (m + 30) % 60), timeWords((h + 5) % 12 + 1, m), timeWords(h, m === 15 ? 45 : 15)]).filter(x => x !== a);
    return { t: 'clock', q: '¿Qué hora marca el reloj?', h, m, a, o: shuffle(alt).slice(0, 2), wide: true, e: `La aguja corta (horas) señala el ${m > 30 ? (h % 12) + 1 : h} y la larga (minutos) ${m === 0 ? 'el 12' : m === 30 ? 'el 6' : m === 15 ? 'el 3' : m === 45 ? 'el 9' : 'el ' + m / 5}. ${a}.` };
  },
  /** Poner el reloj en hora moviendo las agujas. { modes } como en «clock» */
  setclock(p) {
    const { h, m, a, e } = GEN.clock(p);
    return { t: 'setclock', q: 'Pon el reloj en hora', show: a, small: true, h, m, e };
  },
  digital(p) {
    const h = rand(1, 12), m = pick(p.mins || [0, 15, 30, 45]);
    const a = timeWords(h, m);
    const alt = uniq([timeWords(h % 12 + 1, m), timeWords(h, (m + 15) % 60), timeWords(h, (m + 30) % 60)]).filter(x => x !== a);
    return { t: 'mc', q: '¿Qué hora es en este reloj digital?', show: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, a, o: alt.slice(0, 2), wide: true, e: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} → ${a}.` };
  },
  coins(p) {
    const V = p.values || [200, 100, 50, 20, 10, 5, 2, 1];
    const c = Array.from({ length: rand(2, p.maxCoins ?? 4) }, () => pick(V)).sort((a, b) => b - a);
    const sum = c.reduce((x, y) => x + y, 0);
    const alt = uniq([sum + pick(V), Math.max(1, sum - c[c.length - 1]), sum + 100, sum + 10].filter(x => x !== sum && x > 0)).slice(0, 2);
    return { t: 'coins', q: '¿Cuánto dinero hay?', coins: c, a: euros(sum), o: alt.map(euros), e: `${c.map(euros).join(' + ')} = ${euros(sum)}.` };
  },
  /** Pagar un precio con las monedas justas. { values, maxCoins } */
  pay(p) {
    const V = p.values || [200, 100, 50, 20, 10, 5];
    const c = Array.from({ length: rand(2, p.maxCoins ?? 4) }, () => pick(V)).sort((a, b) => b - a), a = c.reduce((x, y) => x + y, 0);
    const [name, pic] = pick(a <= 100 ? [['Un lápiz', '✏️'], ['Un plátano', '🍌'], ['Un caramelo', '🍬']] : a <= 400 ? [['Un helado', '🍦'], ['Un cuaderno', '📒'], ['Un bocadillo', '🥪']] : [['Un libro', '📚'], ['Una pelota', '⚽'], ['Un juego', '🎲']]);
    return { t: 'pay', q: `${pic} ${name} cuesta ${euros(a)}. Paga con el dinero justo`, a, tray: V, e: `Una forma de pagarlo: ${c.map(euros).join(' + ')} = ${euros(a)}.` };
  },
  /** Clasificar números pares e impares. */
  parity(p) {
    const n = uniq(Array.from({ length: 30 }, () => rand(p.min ?? 1, p.max ?? 99)));
    return { t: 'sort', q: 'Reparte los números', g: [['Pares', n.filter(x => x % 2 === 0).map(String)], ['Impares', n.filter(x => x % 2).map(String)]], e: 'Los pares terminan en 0, 2, 4, 6 u 8. Los impares, en 1, 3, 5, 7 o 9.' };
  },
  change(p) {
    const price = rand(1, 9) * 10 + (Math.random() < .5 ? 0 : 5);
    const pay = price < 50 ? 50 : 100;
    const items = p.items || [['un lápiz', '✏️'], ['una goma', '🧽'], ['un cuaderno', '📒'], ['un helado', '🍦'], ['una manzana', '🍎'], ['un mapa del tesoro', '🗺️']];
    const [name, emo] = pick(items);
    return { t: 'mc', q: `${name[0].toUpperCase() + name.slice(1)} cuesta ${price} céntimos. Pagas con ${euros(pay)}. ¿Cuánto te devuelven?`, pic: emo, a: euros(pay - price), o: uniq([euros(pay - price + 10), euros(Math.abs(pay - price - 5) || 15), euros(price)]).filter(x => x !== euros(pay - price)).slice(0, 2), e: `${pay} − ${price} = ${pay - price} céntimos.` };
  },
  shape(p) {
    const S = [
      ['triángulo', 3, 'M100 25 L175 165 L25 165Z'], ['cuadrado', 4, 'M35 35H165V165H35Z'], ['rectángulo', 4, 'M15 55H185V145H15Z'],
      ['pentágono', 5, 'M100 20 L180 80 L150 170 L50 170 L20 80Z'], ['hexágono', 6, 'M55 25H145L190 100L145 175H55L10 100Z'], ['círculo', 0, null], ['rombo', 4, 'M100 15L180 100L100 185L20 100Z']
    ];
    const [name, sides, d] = pick(p.only ? S.filter(s => p.only.includes(s[0])) : S);
    const color = pick(['#ff5b47', '#1f6fd1', '#1f9e55', '#f2a900', '#9b59b6']);
    const svg = `<svg viewBox="0 0 200 200">${d ? `<path d="${d}" fill="${color}" stroke="#1b2a38" stroke-width="6" stroke-linejoin="round"/>` : `<circle cx="100" cy="100" r="80" fill="${color}" stroke="#1b2a38" stroke-width="6"/>`}</svg>`;
    if (Math.random() < .5 || !sides) return { t: 'mc', q: '¿Cómo se llama esta figura?', picSvg: svg, a: name, o: shuffle(S.map(s => s[0]).filter(x => x !== name)).slice(0, 2), e: `Es un ${name}${sides ? `: tiene ${sides} lados y ${sides} vértices` : ': es redondo y no tiene lados rectos'}.` };
    return { t: 'num', q: `¿Cuántos lados tiene el ${name}?`, picSvg: svg, a: sides, e: `El ${name} tiene ${sides} lados.` };
  },
  problem(p) {
    const T = pick(p.templates);
    const v = {};
    let g = 0;
    do {
      for (const k of Object.keys(T.v)) v[k] = rand(T.v[k][0], T.v[k][1]);
      v.r = Function('v', `with(v){return ${T.r}}`)(v); // fórmula del propio JSON (p. ej. "a+b")
    } while ((v.r < 0 || !Number.isInteger(v.r)) && g++ < 100);
    const fill = s => s.replace(/\{(\w+)\}/g, (_, k) => v[k]);
    return { t: 'num', q: fill(T.q), pic: T.pic, a: v.r, e: fill(T.e || 'La respuesta es {r}.'), long: true, paper: Object.values(v).some(x => x >= 20) };
  }
};

// ---------- 4º de Primaria ----------
const ROMAN = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
export const roman = n => ROMAN.reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, '');
const ORD_U = ['', 'primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo', 'noveno'];
const ORD_D = ['', 'décimo', 'vigésimo', 'trigésimo', 'cuadragésimo', 'quincuagésimo', 'sexagésimo', 'septuagésimo', 'octogésimo', 'nonagésimo'];
export const ordinal = n => [ORD_D[Math.floor(n / 10)], ORD_U[n % 10]].filter(Boolean).join(' ').replace('décimo primero', 'undécimo').replace('décimo segundo', 'duodécimo');
const fmt = n => n >= 10000 ? n.toLocaleString('es-ES') : String(n);
const FR_NAMES = { 2: 'medios', 3: 'tercios', 4: 'cuartos', 5: 'quintos', 6: 'sextos', 7: 'séptimos', 8: 'octavos', 9: 'novenos', 10: 'décimos', 11: 'onceavos', 12: 'doceavos' };
const FR_ONE = { 2: 'medio', 3: 'tercio', 4: 'cuarto', 5: 'quinto', 6: 'sexto', 7: 'séptimo', 8: 'octavo', 9: 'noveno', 10: 'décimo', 11: 'onceavo', 12: 'doceavo' };
export const fracWords = (k, d) => `${words(k) === 'uno' ? 'un' : words(k)} ${k === 1 ? FR_ONE[d] : FR_NAMES[d]}`;
const COLORS = ['#ff5b47', '#1f6fd1', '#1f9e55', '#f2a900', '#9b59b6'];

/** Figura partida en d partes iguales con k coloreadas (círculo o barra). */
function fracSvg(k, d, color = pick(COLORS)) {
  if (d <= 8 && Math.random() < .5) {
    let out = '';
    for (let i = 0; i < d; i++) {
      const a0 = (i / d) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / d) * 2 * Math.PI - Math.PI / 2;
      const p = (a) => `${(100 + 80 * Math.cos(a)).toFixed(1)} ${(100 + 80 * Math.sin(a)).toFixed(1)}`;
      out += `<path d="M100 100 L${p(a0)} A80 80 0 0 1 ${p(a1)}Z" fill="${i < k ? color : '#fff'}" stroke="#1b2a38" stroke-width="4"/>`;
    }
    return `<svg viewBox="0 0 200 200">${out}</svg>`;
  }
  const w = 180 / d;
  let out = '';
  for (let i = 0; i < d; i++) out += `<rect x="${(10 + i * w).toFixed(1)}" y="70" width="${w.toFixed(1)}" height="60" fill="${i < k ? color : '#fff'}" stroke="#1b2a38" stroke-width="4"/>`;
  return `<svg viewBox="0 0 200 200">${out}</svg>`;
}

Object.assign(GEN, {
  /** Millares, centenas, decenas y unidades (hasta 9999). */
  place4(p) {
    const n = rand(p.min ?? 1000, p.max ?? 9999);
    const um = Math.floor(n / 1000), c = Math.floor(n / 100) % 10, d = Math.floor(n / 10) % 10, u = n % 10;
    const kind = pick(['um', 'c', 'd', 'compose', 'value', 'value', 'expand']);
    if (kind === 'compose') return { t: 'num', q: '¿Qué número es?', show: `${um} UM + ${c} C + ${d} D + ${u} U`, small: true, a: n, e: `${um} unidades de millar, ${c} centenas, ${d} decenas y ${u} unidades forman el ${n}.` };
    if (kind === 'expand') {
      const a = [um * 1000, c * 100, d * 10, u].filter(Boolean).join(' + ');
      const bad1 = [um * 100, c * 10, d, u].filter(Boolean).join(' + ') || '0';
      const bad2 = [um * 1000, c * 10, d * 100, u].filter(Boolean).join(' + ');
      return { t: 'mc', q: `¿Cuál es la descomposición del ${n}?`, show: String(n), a, o: uniq([bad1, bad2].filter(x => x !== a)), wide: true, e: `${n} = ${a}.` };
    }
    if (kind === 'value') {
      const digits = [[um, 1000], [c, 100], [d, 10], [u, 1]].filter(([x]) => x > 0);
      const [dig, pos] = pick(digits);
      const names = { 1000: 'unidades de millar', 100: 'centenas', 10: 'decenas', 1: 'unidades' };
      return { t: 'mc', q: `En el número ${n}, ¿cuánto vale la cifra ${dig}?`, show: String(n), a: String(dig * pos), o: shuffle(uniq([dig, dig * 10, dig * 100, dig * 1000].filter(x => x !== dig * pos))).slice(0, 2).map(String), e: `El ${dig} está en las ${names[pos]}, así que vale ${dig * pos}.` };
    }
    const nm = { um: 'unidades de millar', c: 'centenas', d: 'decenas' }[kind], val = { um, c, d }[kind];
    return { t: 'mc', q: `¿Cuántas ${nm} tiene el ${n}?`, show: String(n), a: String(val), o: uniq([um, c, d, u, (val + 1) % 10, (val + 2) % 10].filter(x => x !== val)).slice(0, 2).map(String), e: `${n} tiene ${um} UM, ${c} C, ${d} D y ${u} U.` };
  },
  /** Redondear a la decena, centena o millar más cercano. { to: [10, 100, 1000] } */
  roundto(p) {
    const to = pick(p.to || [10, 100]);
    let n; do { n = rand(p.min ?? 100, p.max ?? 9999); } while (n % to === 0);
    const r = Math.round(n / to) * to, other = Math.floor(n / to) * to === r ? r + to : r - to;
    const nm = { 10: 'decena', 100: 'centena', 1000: 'unidad de millar' }[to];
    return { t: 'mc', q: `Redondea el ${n} a la ${nm} más cercana`, show: String(n), a: String(r), o: uniq([other, r + to * (r > n ? 1 : -1) * 2].filter(x => x !== r && x >= 0)).map(String).slice(0, 2), e: `El ${n} está más cerca del ${r} que del ${other}.` };
  },
  /** Multiplicar por una o dos cifras. { min, max, min2, max2 } */
  mulx(p) {
    const a = rand(p.min ?? 12, p.max ?? 999);
    let b; do { b = rand(p.min2 ?? 2, p.max2 ?? 9); } while (b > 9 && b % 10 === 0); // × 20, × 30… sería una fila de ceros
    const parts = b > 9 ? [a * (b % 10), a * Math.floor(b / 10)] : null;
    return { t: 'num', q: '¿Cuánto es?', show: `${a} × ${b}`, col: a > 9 ? [a, b] : null, op: '×', parts, a: a * b, paper: a * b > 100, e: `${a} × ${b} = ${a * b}.${b > 9 ? ` Multiplica primero por ${b % 10}, luego por ${Math.floor(b / 10)} decenas, y suma.` : ' Empieza por las unidades y no olvides lo que te llevas.'}` };
  },
  /** Dividir entre una cifra. { rest: true } para pedir también el resto. */
  div(p) {
    const b = rand(p.min2 ?? 2, p.max2 ?? 9), q = rand(p.min ?? 2, p.max ?? 99);
    const r = p.rest ? rand(0, b - 1) : 0, a = b * q + r;
    // En caja, como en papel; las de las tablas (56 : 8) siguen en una línea
    const div = p.rest || q > 10 ? { a, b, c: q, r: p.rest ? r : null } : null;
    return { t: 'num', q: p.rest ? 'Divide. ¿Cuál es el cociente y cuánto sobra?' : '¿Cuánto es?', show: `${a} : ${b}`, div, a: q, e: r ? `${a} : ${b} = ${q} y el resto es ${r}. Prueba: ${b} × ${q} + ${r} = ${a}.` : `${a} : ${b} = ${q}, porque ${b} × ${q} = ${a}.` };
  },
  /** Multiplicar o dividir por 10, 100 y 1000. */
  by10(p) {
    const f = pick(p.factors || [10, 100, 1000]);
    if (Math.random() < .5) { const n = rand(2, Math.floor((p.max ?? 9999) / f)); return { t: 'num', q: '¿Cuánto es?', show: `${n} × ${f}`, a: n * f, e: `Para multiplicar por ${f} se añade${f > 10 ? 'n' : ''} ${['un cero', 'dos ceros', 'tres ceros'][String(f).length - 2]} al final: ${n * f}.` }; }
    const n = rand(2, Math.floor((p.max ?? 9999) / f)) * f;
    return { t: 'num', q: '¿Cuánto es?', show: `${n} : ${f}`, a: n / f, e: `Para dividir entre ${f} se quita${f > 10 ? 'n' : ''} ${['un cero', 'dos ceros', 'tres ceros'][String(f).length - 2]} del final: ${n / f}.` };
  },
  /** Fracciones propias (denominador hasta 12): leer, de una cantidad, comparar. */
  frac(p) {
    const kind = pick(p.kinds || ['pic', 'pic', 'words', 'of', 'compare']);
    const d = rand(2, p.maxd ?? 12), k = rand(1, d - 1);
    if (kind === 'pic') {
      const o = uniq([`${d - k}/${d}`, `${k}/${d + 1}`, `${d}/${k}`, `${k + 1}/${d}`].filter(x => x !== `${k}/${d}`)).slice(0, 2);
      return { t: 'mc', q: '¿Qué fracción está coloreada?', picSvg: fracSvg(k, d), a: `${k}/${d}`, o, e: `Hay ${d} partes iguales (denominador) y ${k} coloreadas (numerador): ${k}/${d}.` };
    }
    if (kind === 'paint') { const dd = pick([2, 3, 4, 5, 6, 8, 9, 10, 12].filter(x => x <= (p.maxd ?? 12))), kk = rand(1, dd - 1); return { t: 'paint', q: `Colorea ${fracWords(kk, dd)}`, show: `${kk}/${dd}`, k: kk, d: dd, e: `Hay ${dd} partes iguales y se colorean ${kk}: ${kk}/${dd}.` }; }
    if (kind === 'words') return { t: 'mc', q: '¿Cómo se lee esta fracción?', show: `${k}/${d}`, a: fracWords(k, d), o: uniq([d > 2 ? fracWords(k, d - 1) : fracWords(k, 3), fracWords(Math.min(k + 1, d - 1) === k ? 1 : k + 1, d)]).filter(x => x !== fracWords(k, d)).slice(0, 2), wide: true, e: `${k}/${d} se lee «${fracWords(k, d)}».` };
    if (kind === 'of') {
      const dd = pick([2, 3, 4, 5, 10]), kk = rand(1, dd - 1), n = dd * rand(2, 10);
      return { t: 'num', q: `¿Cuánto es ${kk}/${dd} de ${n}?`, show: `${kk}/${dd} de ${n}`, a: n / dd * kk, paper: true, e: `Divide ${n} entre ${dd} (= ${n / dd}) y multiplica por ${kk}: ${n / dd * kk}.` };
    }
    let k2; do { k2 = rand(1, d - 1); } while (d > 2 && k2 === k);
    const s = k > k2 ? '>' : k < k2 ? '<' : '=';
    return { t: 'mc', q: '¿Qué signo va en el hueco?', show: `${k}/${d}  ___  ${k2}/${d}`, a: s, o: ['<', '>', '='].filter(x => x !== s), fixed: ['<', '>', '='], e: `Tienen el mismo denominador: es mayor la que tiene el numerador mayor.` };
  },
  /** Números romanos. { max } */
  roman(p) {
    const pool = p.list || null;
    const n = pool ? pick(pool) : rand(p.min ?? 1, p.max ?? 100);
    const fake = uniq(shuffle([n + 1, n - 1, n + 10, n + 5, n + 50, n - 10].filter(x => x > 0 && x !== n))).slice(0, 2);
    if (Math.random() < .5) return { t: 'mc', q: '¿Qué número es en números romanos?', show: roman(n), a: String(n), o: fake.map(String), e: `${roman(n)} = ${n}. Recuerda: I=1, V=5, X=10, L=50, C=100, D=500, M=1000.` };
    return { t: 'mc', q: `¿Cómo se escribe ${n} en números romanos?`, show: String(n), a: roman(n), o: fake.map(roman), e: `${n} = ${roman(n)}.` };
  },
  /** Números ordinales hasta el 99º. */
  ordinal(p) {
    const n = rand(p.min ?? 1, p.max ?? 99);
    const fake = uniq(shuffle([n + 1, n - 1, n + 10, n - 10].filter(x => x > 0 && x < 100 && x !== n))).slice(0, 2);
    if (Math.random() < .5) return { t: 'mc', q: '¿Cómo se lee este ordinal?', show: `${n}.º`, a: ordinal(n), o: fake.map(ordinal), wide: true, e: `${n}.º se lee «${ordinal(n)}».` };
    return { t: 'mc', q: '¿Qué ordinal es?', show: ordinal(n), small: true, a: `${n}.º`, o: fake.map(x => `${x}.º`), e: `«${ordinal(n)}» es el ${n}.º.` };
  },
  /** Cambio de unidades a otra más pequeña: km, m, cm, mm; kg, g; l, ml. */
  units(p) {
    const U = [['km', 'm', 1000, 'kilómetros', 'metros'], ['m', 'cm', 100, 'metros', 'centímetros'], ['cm', 'mm', 10, 'centímetros', 'milímetros'], ['m', 'mm', 1000, 'metros', 'milímetros'], ['kg', 'g', 1000, 'kilos', 'gramos'], ['l', 'ml', 1000, 'litros', 'mililitros']];
    const [a, b, f, na, nb] = pick(p.only ? U.filter(u => p.only.includes(u[0] + '-' + u[1])) : U);
    const n = rand(1, f >= 1000 ? 9 : 30);
    if (Math.random() < .6) return { t: 'num', q: `¿Cuántos ${nb} son ${n} ${n === 1 ? na.replace(/s$/, '') : na}?`, show: `${n} ${a} = ? ${b}`, a: n * f, e: `1 ${a} = ${f} ${b}, así que ${n} ${a} = ${n * f} ${b}.` };
    return { t: 'mc', q: `¿Cuántos ${nb} hay en 1 ${na.replace(/s$/, '')}?`, show: `1 ${a} = ? ${b}`, a: String(f), o: uniq([10, 100, 1000].filter(x => x !== f)).map(String), e: `1 ${a} = ${f} ${b}.` };
  },
  /** Perímetro de cuadrados, rectángulos y triángulos con las medidas dibujadas. */
  perim(p) {
    const kind = pick(['sq', 'rect', 'rect', 'tri']);
    const u = p.unit || 'cm';
    const T = (x, y, t) => `<text x="${x}" y="${y}" font-size="22" font-weight="700" text-anchor="middle" fill="#1b2a38">${t}</text>`;
    let sides, svg, name;
    if (kind === 'sq') { const a = rand(2, 15); sides = [a, a, a, a]; name = 'cuadrado'; svg = `<rect x="50" y="40" width="100" height="100" fill="#ffd94a" stroke="#1b2a38" stroke-width="5"/>${T(100, 170, a + ' ' + u)}`; }
    else if (kind === 'rect') { const a = rand(4, 20), b = rand(2, a - 1); sides = [a, b, a, b]; name = 'rectángulo'; svg = `<rect x="12" y="55" width="128" height="80" fill="#7fd1ff" stroke="#1b2a38" stroke-width="5"/>${T(76, 165, a + ' ' + u)}${T(170, 102, b + ' ' + u)}`; }
    else { const a = rand(3, 12), b = rand(3, 12), c = rand(Math.abs(a - b) + 1, a + b - 1); sides = [a, b, c]; name = 'triángulo'; svg = `<path d="M100 25 L180 165 L20 165Z" fill="#9be38f" stroke="#1b2a38" stroke-width="5"/>${T(40, 90, a)}${T(162, 90, b)}${T(100, 192, c + ' ' + u)}`; }
    const per = sides.reduce((x, y) => x + y, 0);
    return { t: 'num', q: `¿Cuál es el perímetro de este ${name}? (en ${u})`, picSvg: `<svg viewBox="0 0 200 200">${svg}</svg>`, a: per, e: `El perímetro es la suma de todos los lados: ${sides.join(' + ')} = ${per} ${u}.` };
  },
  /** Gráfico de barras: leer un dato, la moda o la diferencia. */
  chart(p) {
    const SETS = p.sets || [
      ['Fruta favorita', ['🍎', '🍌', '🍓', '🍊']], ['Mascota favorita', ['🐶', '🐱', '🐟', '🐰']], ['Deporte favorito', ['⚽', '🏀', '🎾', '🏊']], ['Planeta favorito', ['🪐', '🌍', '🔴', '🌕']]];
    const [title, labels] = pick(SETS);
    let vals; do { vals = labels.map(() => rand(1, 10)); } while (new Set(vals).size < labels.length);
    const max = Math.max(...vals), bw = 36, gap = 10;
    let bars = '';
    vals.forEach((v, i) => {
      const x = 16 + i * (bw + gap), hgt = v * 12;
      bars += `<rect x="${x}" y="${145 - hgt}" width="${bw}" height="${hgt}" rx="4" fill="${COLORS[i % 5]}"/><text x="${x + bw / 2}" y="${140 - hgt}" font-size="15" font-weight="700" text-anchor="middle">${v}</text><text x="${x + bw / 2}" y="174" font-size="24" text-anchor="middle">${labels[i]}</text>`;
    });
    const svg = `<svg viewBox="0 0 200 185"><line x1="16" y1="146" x2="196" y2="146" stroke="#1b2a38" stroke-width="3"/>${bars}</svg>`;
    const kind = pick(['moda', 'read', 'diff', 'total']);
    if (kind === 'moda') return { t: 'mc', q: `${title}: ¿cuál es la moda (lo que más se repite)?`, picSvg: svg, a: labels[vals.indexOf(max)], o: labels.filter((_, i) => vals[i] !== max).slice(0, 3), e: `La moda es el dato más frecuente: ${labels[vals.indexOf(max)]}, con ${max} votos.` };
    const i = rand(0, labels.length - 1), j = (i + rand(1, labels.length - 1)) % labels.length;
    if (kind === 'read') return { t: 'num', q: `${title}: ¿cuántos votos tiene ${labels[i]}?`, picSvg: svg, a: vals[i], e: `La barra de ${labels[i]} llega hasta el ${vals[i]}.` };
    if (kind === 'diff') { const [x, y] = vals[i] >= vals[j] ? [i, j] : [j, i]; return { t: 'num', q: `${title}: ¿cuántos votos más tiene ${labels[x]} que ${labels[y]}?`, picSvg: svg, a: vals[x] - vals[y], e: `${vals[x]} − ${vals[y]} = ${vals[x] - vals[y]}.` }; }
    const tot = vals.reduce((a, b) => a + b, 0);
    return { t: 'num', q: `${title}: ¿cuántos votos hay en total?`, picSvg: svg, a: tot, e: `${vals.join(' + ')} = ${tot}.` };
  },
  /** Comprobar un resultado con la prueba de la operación (igualdad y desigualdad). */
  check(p) {
    const op = pick(['+', '-', '×', ':']);
    let a, b, r;
    if (op === '+') { a = rand(100, 4999); b = rand(100, 4999); r = a + b; }
    if (op === '-') { a = rand(1000, 9999); b = rand(100, a - 1); r = a - b; }
    if (op === '×') { a = rand(12, 999); b = rand(2, 9); r = a * b; }
    if (op === ':') { b = rand(2, 9); r = rand(12, 300); a = b * r; }
    const wrong = Math.random() < .5, shown = wrong ? r + pick([-10, 10, -1, 1, 100]) : r;
    const proof = { '+': `${shown} − ${b} = ${shown - b}`, '-': `${shown} + ${b} = ${shown + b}`, '×': `${shown} : ${b} debería dar ${a}`, ':': `${shown} × ${b} = ${shown * b}` }[op];
    return { t: 'tf', q: '¿Está bien hecha esta cuenta? Haz la prueba.', show: `${a} ${op} ${b} = ${shown}`, a: !wrong, paper: true, e: wrong ? `No: ${a} ${op} ${b} = ${r}. La prueba (${proof}) no da lo que debería.` : `Sí. La prueba lo confirma: ${proof}.` };
  }
});

export function generate(spec) {
  const fn = GEN[spec.g];
  if (!fn) { console.warn('Generador desconocido', spec.g); return []; }
  return Array.from({ length: spec.n ?? 4 }, () => { const q = fn(spec); return { ...q, hint: pistaDe(spec.g, q) }; });
}
