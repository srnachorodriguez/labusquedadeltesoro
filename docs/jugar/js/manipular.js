// Ejercicios que se hacen con las manos: poner el reloj en hora, pagar, colorear fracciones y clasificar.
// game.js los une a los demás tipos. «juego» le da a cada uno: done() si ya se ha respondido, finish(acierto, pregunta, respuesta, aviso)
// para responder, hint(fn) para su pista (fn devuelve el texto, o null si ya no hace falta ayuda) y di(pregunta, texto) para oír una tarjeta.
import { h, shuffle } from './util.js';
import { sfx } from './audio.js';
import { euros } from './numwords.js';

const INK = '#1b2a38';
const box = (...kids) => h('div', { class: 'handbox' }, ...kids);
const checkBtn = (onclick, disabled = true) => h('button', { class: 'gold big-btn', disabled, on: { click: onclick } }, 'Comprobar ✓');

// ---------- Reloj ----------
const hand = (deg, len) => { const a = deg * Math.PI / 180; return `x2="${(100 + Math.sin(a) * len).toFixed(1)}" y2="${(100 - Math.cos(a) * len).toFixed(1)}"`; };
/** Reloj de agujas. sel: aguja elegida ('h' o 'm'), que se dibuja con un halo. */
export function clockSvg(hh, m, sel = '') {
  let nums = '';
  for (let i = 1; i <= 12; i++) { const a = (i * 30 - 90) * Math.PI / 180; nums += `<text x="${100 + Math.cos(a) * 76}" y="${100 + Math.sin(a) * 76 + 7}" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="20" fill="${INK}">${i}</text>`; }
  const H = hand((hh % 12 + m / 60) * 30, 38), M = hand(m * 6, 60);
  const halo = sel ? `<line x1="100" y1="100" ${sel === 'h' ? H : M} stroke="#ffcf3a" stroke-width="20" stroke-linecap="round"/>` : '';
  return `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="94" fill="#fff" stroke="#ff5b47" stroke-width="10"/>${nums}${halo}
      <line x1="100" y1="100" ${H} stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
      <line x1="100" y1="100" ${M} stroke="#1f6fd1" stroke-width="6" stroke-linecap="round"/>
      <circle cx="100" cy="100" r="7" fill="#ff5b47"/></svg>`;
}

// ---------- Monedas y billetes ----------
export function coinSvg(v) {
  if (v >= 500) return `<svg viewBox="0 0 120 64" width="110"><rect x="2" y="2" width="116" height="60" rx="8" fill="${v === 500 ? '#9aa8b0' : v === 1000 ? '#e08a7a' : '#7fb0e0'}" stroke="#555" stroke-width="3"/><text x="60" y="42" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="26" fill="${INK}">${v / 100} €</text></svg>`;
  const big = v >= 100, gold = v >= 10 && v < 100, r = 18 + Math.log2(v + 1) * 2.4;
  // 1 €: dorada por fuera y plateada por dentro; 2 €: al revés
  const fill = v === 100 ? '#c9d1d8' : big ? '#e8c25a' : gold ? '#f2c14e' : '#d9894a';
  const ring = v === 200 ? '#b8c3cc' : v === 100 ? '#e8c25a' : fill;
  const label = big ? `${v / 100}€` : `${v}c`;
  return `<svg viewBox="0 0 ${r * 2 + 8} ${r * 2 + 8}" width="${r * 2 + 8}"><circle cx="${r + 4}" cy="${r + 4}" r="${r}" fill="${ring}" stroke="#7a5a1a" stroke-width="2"/><circle cx="${r + 4}" cy="${r + 4}" r="${big ? r * .68 : r - 3}" fill="${fill}"/><text x="${r + 4}" y="${r + 10}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="${r * .62}" fill="#3a2a00">${label}</text></svg>`;
}
const MAX_COINS = 12;

// ---------- Fracciones ----------
/** Trozos iguales de una figura: porciones de un círculo hasta 8; con más, cuadrícula para que se toquen bien. */
function pieces(d) {
  if (d <= 8) return Array.from({ length: d }, (_, i) => {
    const p = k => { const a = k / d * 2 * Math.PI - Math.PI / 2; return `${(100 + 90 * Math.cos(a)).toFixed(1)} ${(100 + 90 * Math.sin(a)).toFixed(1)}`; };
    return `M100 100 L${p(i)} A90 90 0 0 1 ${p(i + 1)}Z`;
  });
  const rows = d % 3 === 0 ? 3 : d % 2 === 0 ? 2 : 1, cols = d / rows, w = 180 / cols, hh = Math.min(60, 180 / rows), y0 = 100 - hh * rows / 2;
  return Array.from({ length: d }, (_, i) => `M${10 + (i % cols) * w} ${y0 + Math.floor(i / cols) * hh}h${w}v${hh}h${-w}z`);
}

export const manipular = juego => ({
  /** Mover las agujas. q: h (1-12), m (de 5 en 5) */
  setclock(q) {
    let hh = q.h === 9 ? 3 : 9, m = 0, // las agujas empiezan separadas, para poder agarrar cualquiera
      sel = 'h', drag = false;
    const face = h('div', { class: 'pic clockset', role: 'img' });
    const tabs = { h: h('button', { on: { click: () => choose('h') } }, 'Corta: horas'), m: h('button', { on: { click: () => choose('m') } }, 'Larga: minutos') };
    const draw = () => {
      face.innerHTML = clockSvg(hh, m, juego.done() ? '' : sel);
      face.setAttribute('aria-label', `La aguja corta está en las ${hh} y la larga en el minuto ${m}`);
      for (const k in tabs) { tabs[k].classList.toggle('on', k === sel); tabs[k].setAttribute('aria-pressed', k === sel); }
    };
    const choose = k => { if (juego.done()) return; sfx('tap'); sel = k; draw(); };
    const step = n => { if (juego.done()) return; sfx('tap'); if (sel === 'h') hh = (hh - 1 + n + 12) % 12 + 1; else m = (m + n * 5 + 60) % 60; draw(); };
    const at = e => { const r = face.firstElementChild.getBoundingClientRect(); return (Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY) * 180 / Math.PI + 360) % 360; };
    const far = (a, b) => Math.abs((a - b + 540) % 360 - 180);
    const move = e => {
      const a = at(e), was = `${hh}:${m}`;
      if (sel === 'h') hh = (Math.round(a / 30 - m / 60) + 12) % 12 || 12; else m = Math.round(a / 6 / 5) * 5 % 60;
      if (`${hh}:${m}` !== was) draw();
    };
    face.addEventListener('pointerdown', e => {
      if (juego.done()) return;
      e.preventDefault();
      // Si toca justo sobre una aguja, esa es la que se mueve
      const a = at(e), dh = far(a, (hh % 12 + m / 60) * 30), dm = far(a, m * 6);
      if (Math.min(dh, dm) < 14 && Math.abs(dh - dm) > 10) sel = dh < dm ? 'h' : 'm';
      drag = true; face.setPointerCapture(e.pointerId); sfx('tap'); move(e); draw();
    });
    face.addEventListener('pointermove', e => { if (drag && !juego.done()) move(e); });
    for (const ev of ['pointerup', 'pointercancel']) face.addEventListener(ev, () => { drag = false; });
    const back = h('button', { 'aria-label': 'Mover la aguja hacia atrás', on: { click: () => step(-1) } }, '↺'), fwd = h('button', { 'aria-label': 'Mover la aguja hacia delante', on: { click: () => step(1) } }, '↻');
    const check = checkBtn(() => {
      const ok = hh % 12 === q.h % 12 && m === q.m;
      [tabs.h, tabs.m, back, fwd].forEach(b => { b.disabled = true; });
      check.hidden = true;
      face.classList.add(ok ? 'ok' : 'ko');
      juego.finish(ok, q, null, ok ? '' : 'Así se pone en hora. ');
      hh = q.h; m = q.m; draw();
    }, false);
    juego.hint(() => {
      if (q.m === 0) return '«En punto» es cuando la aguja larga está arriba del todo.';
      if (q.m === 30) return '«Y media» es media vuelta de la aguja larga. La corta se queda a mitad de camino entre dos números.';
      if (q.m === 15) return 'Parte el reloj en cuatro trozos, como una pizza. «Y cuarto» es cuando la aguja larga ha recorrido el primero.';
      if (q.m > 30) return `«Menos» quiere decir que aún no ha llegado la hora: la aguja corta está un poco antes. ${q.m === 45 ? 'A la larga le falta un cuarto de vuelta.' : 'Con la larga, cuenta de 5 en 5 hacia atrás desde el 12.'}`;
      return 'Con la aguja larga, cuenta de 5 en 5 desde el 12: cada número son 5 minutos.';
    });
    draw();
    return box(h('div', { class: 'clockrow' }, back, face, fwd), h('div', { class: 'tabs2' }, tabs.h, tabs.m), check);
  },

  /** Pagar la cantidad justa. q: a (céntimos), tray (monedas y billetes disponibles) */
  pay(q) {
    const paid = [];
    let showSum = false;
    const table = h('div', { class: 'paytable', 'aria-live': 'polite' }), sum = h('p', { class: 'paysum', hidden: true });
    const total = () => paid.reduce((x, y) => x + y, 0);
    const draw = () => {
      table.replaceChildren(...(paid.length ? paid.map((v, i) => h('button', { class: 'coinbtn', 'aria-label': `Quitar ${euros(v)}`, svg: coinSvg(v), disabled: juego.done(), on: { click: () => { sfx('tap'); paid.splice(i, 1); draw(); } } })) : [h('span', { class: 'empty' }, 'Aquí va tu dinero')]));
      sum.hidden = !showSum; sum.textContent = `Llevas ${euros(total())}`;
      check.disabled = !paid.length;
    };
    const tray = h('div', { class: 'paytray' }, ...q.tray.map(v => h('button', { class: 'coinbtn', 'aria-label': `Poner ${euros(v)}`, svg: coinSvg(v), on: { click: () => {
      if (juego.done() || paid.length >= MAX_COINS) return;
      sfx('tap'); paid.push(v); draw();
    } } })));
    const check = checkBtn(() => {
      const ok = total() === q.a, got = euros(total());
      check.hidden = true; table.classList.add(ok ? 'ok' : 'ko');
      tray.querySelectorAll('button').forEach(b => { b.disabled = true; });
      juego.finish(ok, q, null, ok ? '' : `Has puesto ${got}. `);
      draw();
    });
    juego.hint(() => { showSum = true; draw(); return 'Ahora verás cuánto llevas puesto. Empieza por la moneda o el billete más grande que no se pase.'; });
    draw();
    return box(table, sum, tray, h('p', { class: 'help' }, 'Toca una moneda para ponerla. Tócala otra vez arriba para quitarla.'), check);
  },

  /** Colorear una fracción. q: k (partes que se colorean), d (partes que hay) */
  paint(q) {
    const on = new Set();
    const pic = h('div', { class: 'pic paint', svg: `<svg viewBox="0 0 200 200">${pieces(q.d).map(p => `<path d="${p}"/>`).join('')}</svg>` });
    const paths = [...pic.querySelectorAll('path')];
    const draw = () => { paths.forEach((p, i) => { p.classList.toggle('on', on.has(i)); p.setAttribute('aria-pressed', on.has(i)); }); check.disabled = !on.size; };
    const check = checkBtn(() => {
      const ok = on.size === q.k, n = on.size;
      check.hidden = true; pic.classList.add(ok ? 'ok' : 'ko');
      juego.finish(ok, q, null, ok ? '' : `Has coloreado ${n} de ${q.d}. `);
    });
    paths.forEach((p, i) => {
      const flip = () => { if (juego.done()) return; sfx('tap'); on.has(i) ? on.delete(i) : on.add(i); draw(); };
      p.setAttribute('role', 'button'); p.setAttribute('tabindex', '0'); p.setAttribute('aria-label', `Parte ${i + 1}`);
      p.addEventListener('click', flip);
      p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    });
    juego.hint(() => 'El número de abajo dice en cuántas partes está dividida la figura. El de arriba, cuántas hay que colorear.');
    draw();
    return box(pic, h('p', { class: 'help' }, 'Toca una parte para colorearla. Tócala otra vez para borrarla.'), check);
  },

  /** Tocar la respuesta. q: a y, o bien svg (dibujo con zonas data-z="…"; los nombres para la corrección, en names) o bien w (trozos de una frase). */
  tap(q) {
    const pic = q.w ? h('div', { class: 'frase' }, ...q.w.map(t => h('button', { class: 'trozo', 'data-z': t }, t))) : h('div', { class: 'pic tap' + (q.ancho ? ' ancho' : ''), svg: q.svg });
    const zonas = [...pic.querySelectorAll('[data-z]')], es = z => z.dataset.z === String(q.a);
    zonas.forEach((z, i) => {
      if (!q.w) { z.setAttribute('role', 'button'); z.setAttribute('tabindex', '0'); z.setAttribute('aria-label', `Zona ${i + 1}`); }
      const tocar = () => {
        if (juego.done() || z.classList.contains('out')) return;
        zonas.forEach(x => { if (es(x)) x.classList.add('ok'); if (q.w) x.disabled = true; });
        if (!es(z)) z.classList.add('ko');
        pic.classList.add('hecho');
        const n = k => q.names?.[k] ?? k;
        juego.finish(es(z), q, null, es(z) ? '' : q.w ? `La respuesta es: ${q.a}. ` : q.mudo ? '' : `Has tocado: ${n(z.dataset.z)}. `);
      };
      z.addEventListener('click', tocar);
      if (!q.w) z.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(); } });
    });
    juego.hint(() => {
      if (q.hint) return q.hint;
      const otras = zonas.filter(z => !es(z) && !z.classList.contains('out'));
      if (otras.length < 2) return null;
      shuffle(otras).slice(0, Math.ceil(otras.length / 2)).forEach(z => { z.classList.add('out'); if (q.w) z.disabled = true; });
      return 'He quitado unas cuantas que no son. Mira las que quedan.';
    });
    return box(pic, h('p', { class: 'help' }, q.w ? 'Toca la parte de la frase.' : 'Toca el dibujo.'));
  },

  /** Repartir en grupos. q: g: [[nombre del grupo, [elementos]], …]. En cada partida salen unos pocos de cada grupo. */
  sort(q) {
    const per = q.per ?? (q.g.length > 2 ? 2 : 3);
    q.tiles ??= shuffle(q.g.flatMap(([, list], g) => shuffle(list).slice(0, per).map(t => ({ t, g }))));
    const items = q.tiles.map(x => ({ ...x, in: null }));
    let sel = items[0];
    const pool = h('div', { class: 'sortpool' }), groups = h('div', { class: 'sortgroups' + (q.g.length > 2 ? ' three' : ''), style: `--g:${q.g.length}` });
    const left = () => items.filter(x => x.in == null);
    const put = (x, g) => { x.in = g; sel = left()[0] || null; };
    const draw = () => {
      const chip = x => h('button', { class: 'tile' + (x === sel && !juego.done() ? ' sel' : '') + (juego.done() ? (x.in === x.g ? ' ok' : ' ko') : '') + (/^\p{Extended_Pictographic}/u.test(x.t) ? ' emoji' : ''), disabled: juego.done(), on: { click: e => {
        e.stopPropagation(); if (juego.done()) return;
        sfx('tap'); juego.di(q, x.t); x.in = null; sel = x; draw();
      } } }, x.t);
      pool.replaceChildren(...left().map(chip));
      pool.hidden = !left().length;
      groups.replaceChildren(...q.g.map(([name], g) => h('div', { class: 'grp', on: { click: () => { if (!sel || juego.done()) return; sfx('tap'); put(sel, g); if (sel) juego.di(q, sel.t); draw(); } } },
        h('button', { class: 'ghd', disabled: juego.done() }, name), ...items.filter(x => x.in === g).map(chip))));
      check.disabled = !!left().length;
    };
    const check = checkBtn(() => {
      const bad = items.filter(x => x.in !== x.g);
      check.hidden = true;
      juego.finish(!bad.length, q, null, bad.map(x => `«${x.t}» va en «${q.g[x.g][0]}». `).join(''));
      draw();
    });
    juego.hint(() => {
      const rest = left();
      if (rest.length > 1) { const x = rest[Math.floor(Math.random() * rest.length)]; put(x, x.g); draw(); return `«${x.t}» va en «${q.g[x.g][0]}». Piensa por qué y sigue tú.`; }
      if (rest.length) return null;
      const bad = items.filter(x => x.in !== x.g).length;
      return bad ? `Hay ${bad === 1 ? 'uno que no está' : `${bad} que no están`} en su sitio. ¿Cuál será?` : 'Todos están en su sitio. ¡Compruébalo!';
    });
    draw();
    return box(pool, groups, h('p', { class: 'help' }, 'Toca una tarjeta y luego el grupo donde va.'), check);
  }
});
