// Generadores de ejercicios de Matemáticas. Se configuran desde los JSON de contenido:
//   { "g": "add", "n": 4, "min": 10, "max": 99, "carry": true }
// Así hay variedad infinita sin escribir cada cuenta a mano.
import { rand, pick, shuffle, uniq } from './util.js';
import { words, euros, timeWords } from './numwords.js';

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
    return { t: 'num', q: '¿Cuánto es?', show: `${a} + ${b}`, a: a + b, paper: !!p.carry || a + b >= 100, e: `${a} + ${b} = ${a + b}.${p.carry ? ' Recuerda sumar lo que te llevas.' : ''}` };
  },
  sub(p) {
    let a, b, g = 0;
    do { a = rand(p.min ?? 20, p.max ?? 99); b = rand(p.min2 ?? 1, Math.min(a, p.max2 ?? a)); }
    while ((b >= a || !digitsOk(a, b, '-', p.carry)) && g++ < 300);
    return { t: 'num', q: '¿Cuánto es?', show: `${a} − ${b}`, a: a - b, paper: !!p.carry || a >= 100, e: `${a} − ${b} = ${a - b}. Puedes comprobarlo sumando: ${a - b} + ${b} = ${a}.` };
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
    const E = p.emojis || ['🍎', '⭐', '🐟', '🪙', '🌸'];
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
    const fake = uniq([n + 10, n - 10 > 0 ? n - 10 : n + 20, n + 100 <= 999 ? n + 100 : n - 100, Number(String(n).split('').reverse().join(''))].filter(x => x !== n && x > 0 && x < 1000)).slice(0, 2);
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

export function generate(spec) {
  const fn = GEN[spec.g];
  if (!fn) { console.warn('Generador desconocido', spec.g); return []; }
  return Array.from({ length: spec.n ?? 4 }, () => fn(spec));
}
