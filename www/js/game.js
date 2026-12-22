// Motor de niveles: lectura previa, 8 tipos de ejercicio, estrellas, trofeo y medalla.
import { h, shuffle, sleep, starsEl, SPEAKER_SVG, uniq } from './util.js';
import { C, buildRound, pieceFor, islandStats } from './content.js';
import { T } from './tema.js';
import { save, persist, recordResult, addMiss } from './store.js';
import { speak, stop, sfx } from './audio.js';
import { vibrate } from './platform.js';
import { confetti, sparkleAt } from './fx.js';
import { mascotSvg, phrase, newUnlocks } from './avatar.js';
import { euros } from './numwords.js';
import { ICON } from './icons.js';

export const STAR_RULES = [[0.85, 3], [0.7, 2], [0.6, 1]];
const starsFor = pct => (STAR_RULES.find(([p]) => pct >= p) || [0, 0])[1];

let S = null; // estado de la partida

export function playLevel(screen, level, nav) {
  stop();
  const isl = C.byId[level.island];
  S = { level, isl, nav, qs: buildRound(level), i: 0, ok: 0, results: [], streak: 0 };
  screen.querySelectorAll(':scope > :not(.scr-bg)').forEach(e => e.remove());
  const voiceBtn = h('button', { class: 'ghost round', 'aria-label': 'Activar o desactivar la voz', svg: save.settings.voice ? ICON.sound : ICON.mute, on: { click: () => { save.settings.voice = !save.settings.voice; persist(); voiceBtn.innerHTML = save.settings.voice ? ICON.sound : ICON.mute; if (!save.settings.voice) stop(); } } });
  S.dots = h('div', { class: 'dots', 'aria-hidden': 'true' });
  const readBtn = level.reading ? h('button', { class: 'ghost round', 'aria-label': 'Volver a leer el texto', svg: ICON.scroll, on: { click: () => showReading(true) } }) : null;
  const bar = h('div', { class: 'bar' },
    h('button', { class: 'ghost round backbtn', 'aria-label': `Volver ${T.toThePlace}`, svg: ICON.back, on: { click: () => { stop(); nav.island(isl.id); } } }),
    h('span', { class: 'ttl' }, `${level.emoji || ''} ${level.title}`), readBtn, voiceBtn, S.dots);
  S.card = h('div', { class: 'card qcard', 'aria-live': 'polite' });
  S.bubble = h('div', { class: 'bubble' }, phrase('start'));
  S.mascot = h('div', { class: 'mascot', svg: mascotSvg() });
  const buddy = h('aside', { class: 'buddy' }, S.mascot, S.bubble);
  screen.append(h('div', { class: 'wrap play' }, bar, h('div', { class: 'stage' }, S.card, buddy)));
  drawDots();
  if (level.reading) showReading(false); else question();
}

function say(kind, text) {
  S.bubble.textContent = text || phrase(kind);
  S.mascot.classList.remove('hop', 'talk'); void S.mascot.offsetWidth;
  S.mascot.classList.add(kind === 'ok' || kind === 'win' ? 'hop' : 'talk');
}

function drawDots() {
  S.dots.replaceChildren(...S.qs.map((_, k) => h('span', { class: k < S.i ? (S.results[k] ? 'ok' : 'ko') : k === S.i ? 'cur' : '' })));
}

function spkBtn(parts, en = false) {
  return h('button', { class: 'spk' + (en ? ' en' : ''), 'aria-label': en ? 'Escuchar en inglés' : 'Escuchar', svg: SPEAKER_SVG, on: { click: () => speak(parts, 'es', true) } });
}

// ---------- Lectura / ficha ----------
function showReading(again) {
  const r = S.level.reading;
  const lang = r.lang || 'es';
  const wrap = h('div', { class: 'card qcard' });
  const parts = [[r.title, lang], [r.text, lang]];
  wrap.append(
    h('div', { class: 'ask' }, h('h2', {}, `${r.emoji || '📜'} ${r.title}`), spkBtn(parts, lang === 'en')),
    h('p', { class: 'reading' + (lang === 'en' ? ' en' : '') }, r.text),
    r.es ? h('details', { class: 'small' }, h('summary', {}, '¿Qué significa? (en español)'), h('p', {}, r.es)) : '',
    h('button', { class: 'pri big-btn', on: { click: () => { stop(); if (again) { modal?.remove(); } else question(); } } }, again ? 'Volver a la pregunta' : (r.kind === 'ficha' ? '¡Entendido! A jugar ›' : '¡Ya lo he leído! ›'))
  );
  let modal = null;
  if (again) {
    modal = h('div', { class: 'modal', on: { click: e => { if (e.target === modal) modal.remove(); } } }, wrap);
    wrap.classList.remove('qcard');
    document.body.append(modal);
  } else {
    S.card.replaceWith(wrap); S.card = wrap;
    say('read', r.kind === 'ficha' ? 'Lee la ficha del tesoro y luego a jugar.' : phrase('read'));
  }
  if (save.settings.voice && !again) speak(parts);
}

// ---------- Preguntas ----------
function question() {
  const q = S.qs[S.i];
  drawDots();
  if (S.i === 0) say('start');
  const card = h('div', { class: 'card qcard', 'aria-live': 'polite' });
  S.card.replaceWith(card); S.card = card;
  S.answered = false;
  // Las preguntas se leen en pantalla; solo las de escuchar en inglés tienen audio.
  card.append(h('div', { class: 'ask' }, h('h2', {}, q.q), q.listen ? spkBtn([[q.en, 'en']], true) : null));
  if (q.pic) card.append(h('div', { class: 'pic', 'aria-hidden': 'true' }, q.pic));
  if (q.picSvg) card.append(h('div', { class: 'pic', svg: q.picSvg }));
  if (q.show && !q.listen && !q.col && !q.div) {
    const show = h('div', { class: 'show' + (q.en ? ' en' : ''), style: q.small || q.show.length > 22 ? 'font-size:clamp(22px,4.6vw,34px)' : '' });
    if (q.t === 'fill' || q.show.includes('___')) {
      const [a, b] = q.show.split('___');
      S.blank = h('span', { class: 'blank' }, '\u00a0');
      show.append(a, S.blank, b ?? '');
    } else show.textContent = q.show;
    card.append(show);
  }
  if (q.en && !q.listen && !q.show) card.append(h('div', { class: 'show en' }, q.en));
  if (q.listen) card.append(h('button', { class: 'gold big-btn', on: { click: () => speak(q.en, 'en', true) } }, h('span', { class: 'ic', svg: ICON.sound }), 'Escuchar otra vez'));
  S.tip = h('p', { class: 'tip', hidden: true });
  S.next = h('button', { class: 'pri big-btn', hidden: true, on: { click: nextQ } }, S.i + 1 < S.qs.length ? 'Siguiente ›' : 'Ver resultado ›');
  const body = (RENDER[q.t] || RENDER.mc)(q);
  card.append(body, S.tip, S.next);
  if (q.listen) speak(q.en, 'en', true);
}

function finish(correct, q, shown) {
  if (S.answered) return;
  S.answered = true;
  S.results[S.i] = correct;
  save.stats.answered++;
  if (correct) {
    S.ok++; S.streak++; save.stats.correct++;
    sfx('ok'); vibrate('light');
    say('ok', S.streak >= 3 && S.streak % 3 === 0 ? phrase('streak') : phrase('ok'));
    if (save.settings.voice) speak(S.bubble.textContent);
    S.tip.className = 'tip good';
    S.tip.textContent = q.e || '¡Respuesta correcta!';
    S.card.classList.add('pop');
    sparkleAt(S.card.querySelector('.ok') || S.card);
  } else {
    S.streak = 0; addMiss(S.level.id);
    sfx('ko'); vibrate('error');
    S.card.classList.add('shake');
    // Si la pregunta no tiene explicación, no decimos «Mira la explicación»
    let ko = phrase('ko');
    for (let i = 0; i < 12 && !q.e && /explicaci/i.test(ko); i++) ko = phrase('ko');
    say('ko', ko);
    S.tip.className = 'tip bad';
    S.tip.textContent = (shown ? `La respuesta es: ${shown}. ` : '') + (q.e || '');
    if (save.settings.voice) speak(S.bubble.textContent);
  }
  S.tip.hidden = false; S.next.hidden = false;
  drawDots();
  setTimeout(() => S.next.focus({ preventScroll: true }), 50);
  setTimeout(() => S.next.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 120);
}

function nextQ() {
  stop();
  S.i++;
  if (S.i < S.qs.length) question(); else end();
}

const optClass = opts => {
  const allEmoji = opts.every(o => /^\p{Extended_Pictographic}/u.test(o) && o.length <= 8);
  if (allEmoji) return 'opts emo';
  return opts.some(o => o.length > 14) ? 'opts wide' : 'opts';
};

// ---------- Cuentas como en papel: un hueco para cada cifra ----------
const PLACES = ['unidades', 'decenas', 'centenas', 'unidades de millar', 'decenas de millar'];
/** Huecos de un número, de izquierda a derecha. */
const boxes = (num, name = '') => [...String(num)].map((sol, i, all) => ({ sol, val: '', name: name + PLACES[all.length - 1 - i], el: h('button', { class: 'cell' }) }));

/** Teclado que rellena los huecos en el orden de «cells». Acierta si todas las cifras están bien. */
function fillBoxes(q, node, cells, tipText, shown) {
  let cur = 0, go = null;
  const draw = () => {
    cells.forEach((c, i) => {
      c.el.textContent = c.val;
      c.el.classList.toggle('cur', i === cur);
      c.el.setAttribute('aria-label', `${c.name}: ${c.val || 'vacío'}`);
    });
    go.disabled = cells.some(c => !c.val);
  };
  cells.forEach((c, i) => c.el.addEventListener('click', () => { if (S.answered) return; sfx('tap'); cur = i; draw(); }));
  const pad = h('div', { class: 'pad' });
  for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓']) {
    const b = h('button', { class: k === '✓' ? 'go' : '', 'aria-label': k === '⌫' ? 'Borrar' : k === '✓' ? 'Comprobar' : k, on: { click: () => {
      if (S.answered) return;
      sfx('tap');
      if (k === '✓') {
        const ok = cells.every(c => c.val === c.sol);
        for (const c of cells) { c.el.classList.remove('cur'); c.el.classList.add(c.val === c.sol ? 'ok' : 'ko'); c.el.disabled = true; }
        pad.querySelectorAll('button').forEach(x => x.disabled = true);
        return finish(ok, q, ok ? null : shown);
      }
      if (k === '⌫') {
        if (!cells[cur].val && cur > 0) cur--; // hueco vacío: borra la cifra anterior
        cells[cur].val = '';
      } else {
        cells[cur].val = k;
        const next = cells.findIndex((c, i) => i > cur && !c.val); // si no quedan huecos por delante, se queda donde está
        if (next > 0) cur = next;
      }
      draw();
    } } }, k);
    if (k === '✓') go = b;
    pad.append(b);
  }
  draw();
  return h('div', { class: 'colbox' }, node, pad, h('p', { class: 'tip paper' }, tipText));
}

const RENDER = {
  mc(q) {
    const opts = q.fixed ? q.fixed : shuffle(uniq([q.a, ...(q.o || [])]));
    const box = h('div', { class: q.wide ? 'opts wide' : optClass(opts) });
    for (const o of opts) {
      box.append(h('button', { class: 'op', on: { click: e => {
        const ok = o === q.a;
        box.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.textContent === q.a) b.classList.add('ok'); });
        if (!ok) e.currentTarget.classList.add('ko');
        if (S.blank) { S.blank.textContent = q.a; }
        if (q.sayAfter) speak(q.sayAfter, q.sayLang || 'es');
        finish(ok, q, ok ? null : q.a);
      } } }, o));
    }
    return box;
  },
  fill(q) { return RENDER.mc(q); },
  tf(q) {
    const ans = q.a === true || q.a === 'true' || q.a === 'Verdadero' ? 'Verdadero' : 'Falso';
    return RENDER.mc({ ...q, a: ans, fixed: ['Verdadero', 'Falso'] });
  },
  order(q) {
    const sep = q.sep ?? '';
    const tiles = shuffle([...q.a.map((t, i) => ({ t, i })), ...(q.x || []).map((t, i) => ({ t, i: 100 + i }))]);
    let tries = 0;
    while (tiles.length > 1 && tiles.every((x, k) => x.i === k) && tries++ < 10) tiles.sort(() => Math.random() - .5);
    const slots = h('div', { class: 'slots' });
    const pool = h('div', { class: 'opts' });
    const placed = [];
    const check = h('button', { class: 'gold big-btn', disabled: true, on: { click: () => {
      const got = placed.map(p => p.t);
      const ok = got.join('|') === q.a.join('|');
      [...slots.children].forEach(s => s.classList.add(ok ? 'ok' : 'ko'));
      pool.querySelectorAll('button').forEach(b => b.disabled = true);
      check.hidden = true;
      if (q.sayAfter) speak(q.sayAfter, q.sayLang || 'es');
      finish(ok, q, ok ? null : q.a.join(sep || ''));
    } } }, 'Comprobar ✓');
    const draw = () => {
      slots.replaceChildren(...q.a.map((_, k) => {
        const p = placed[k];
        return h('button', { class: 'sl' + (p ? ' f' : ''), 'aria-label': p ? `Quitar ${p.t}` : 'Hueco vacío', on: { click: () => { if (!p || S.answered) return; placed.splice(k, 1); p.btn.disabled = false; sfx('tap'); draw(); } } }, p ? p.t : '');
      }));
      check.disabled = placed.length !== q.a.length;
    };
    for (const tile of tiles) {
      const b = h('button', { class: 'op', on: { click: () => {
        if (placed.length >= q.a.length) return;
        sfx('tap'); placed.push({ ...tile, btn: b }); b.disabled = true; draw();
      } } }, tile.t);
      pool.append(b);
    }
    draw();
    return h('div', { style: 'display:grid;gap:14px;justify-items:center;width:100%' }, slots, pool, check);
  },
  match(q) {
    const pairs = q.p;
    const L = shuffle(pairs.map((p, i) => ({ t: p[0], i })));
    let R = shuffle(pairs.map((p, i) => ({ t: p[1], i }))), guard = 0;
    while (R.every((r, k) => pairs[L[k].i][1].trim() === r.t.trim()) && guard++ < 20) R = shuffle(R);
    let sel = null, mistakes = 0, done = 0;
    const colL = h('div', { class: 'col' }), colR = h('div', { class: 'col' });
    const mk = (item, side) => {
      const b = h('button', { on: { click: () => {
        if (b.classList.contains('ok') || S.answered) return;
        if (q.enSide === side) speak(item.t, 'en');
        if (!sel || sel.side === side) {
          colL.querySelectorAll('.sel').forEach(x => x.classList.remove('sel'));
          colR.querySelectorAll('.sel').forEach(x => x.classList.remove('sel'));
          sel = { item, side, b }; b.classList.add('sel'); sfx('tap'); return;
        }
        const l = sel.side === 'L' ? sel.item : item, r = sel.side === 'L' ? item : sel.item;
        if (pairs[l.i][1].trim() === r.t.trim()) {
          b.classList.add('ok'); sel.b.classList.add('ok'); sel.b.classList.remove('sel'); sfx('ok'); done++;
          sel = null;
          if (done === pairs.length) finish(mistakes === 0, q, null);
        } else {
          mistakes++; sfx('ko'); vibrate('error');
          b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 450);
          sel.b.classList.remove('sel'); sel = null;
        }
      } } }, item.t);
      return b;
    };
    L.forEach(x => colL.append(mk(x, 'L'))); R.forEach(x => colR.append(mk(x, 'R')));
    return h('div', { class: 'match' }, colL, colR);
  },
  num(q) {
    if (q.col) return RENDER.column(q);
    if (q.div) return RENDER.division(q);
    let val = '';
    const out = h('div', { class: 'numout', 'aria-live': 'polite' }, '?');
    const set = v => { val = v.slice(0, 4); out.textContent = val || '?'; };
    const pad = h('div', { class: 'pad' });
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'];
    for (const k of keys) {
      pad.append(h('button', { class: k === '✓' ? 'go' : '', 'aria-label': k === '⌫' ? 'Borrar' : k === '✓' ? 'Comprobar' : k, on: { click: () => {
        if (S.answered) return;
        sfx('tap');
        if (k === '⌫') return set(val.slice(0, -1));
        if (k === '✓') {
          if (!val) return;
          const ok = Number(val) === Number(q.a);
          out.classList.add(ok ? 'ok' : 'ko');
          pad.querySelectorAll('button').forEach(b => b.disabled = true);
          return finish(ok, q, ok ? null : String(q.a));
        }
        set(val + k);
      } } }, k));
    }
    // Cuentas largas: no hay tiempo límite, así que se anima a hacerlas en papel con calma
    const tip = q.paper ? h('p', { class: 'tip paper' }, '✏️ Truco: coge papel y lápiz, haz la cuenta con calma y luego escribe el resultado. ¡No hay prisa!') : null;
    return h('div', { style: 'display:grid;gap:14px;justify-items:center' }, out, pad, tip);
  },
  /** Suma, resta o multiplicación en vertical, con un hueco para cada cifra. q.parts: resultados parciales al multiplicar por dos cifras. */
  column(q) {
    const op = q.op || '+', parts = q.parts || [];
    const cols = Math.max(String(q.a).length, ...q.col.map(x => String(x).length), ...parts.map((x, i) => String(x).length + i));
    const node = h('div', { class: 'colsum' + (parts.length ? ' tall' : ''), role: 'group', 'aria-label': q.show, style: `--n:${cols}` });
    const rule = () => h('span', { class: 'rule', 'aria-hidden': 'true' });
    const gap = n => Array.from({ length: n }, () => h('span'));
    const cells = [];
    /** Fila de huecos para «num», con «right» columnas libres a la derecha; se rellena desde las unidades. */
    const row = (num, name, right = 0, sign = '') => {
      const line = boxes(num, name);
      node.append(h('span', { class: 'sign', 'aria-hidden': 'true' }, sign), ...gap(cols - line.length - right), ...line.map(c => c.el), ...gap(right));
      cells.push(...line.reverse());
    };
    q.col.forEach((x, i) => {
      node.append(h('span', { class: 'sign', 'aria-hidden': 'true' }, i === q.col.length - 1 ? op : ''));
      for (const c of String(x).padStart(cols)) node.append(h('span', { class: 'dg', 'aria-hidden': 'true' }, c.trim()));
    });
    node.append(rule());
    parts.forEach((x, i) => row(x, i ? 'por las decenas, ' : 'por las unidades, ', i, i ? '+' : ''));
    if (parts.length) node.append(rule());
    row(q.a, parts.length ? 'total, ' : '');
    const tip = parts.length ? '✏️ Multiplica primero por las unidades y luego por las decenas. Al final, suma las dos filas. ¡No hay prisa!'
      : q.paper ? `✏️ Empieza por las unidades, a la derecha, y no olvides ${op === '+' ? 'sumar ' : ''}lo que te llevas. ¡No hay prisa!`
        : '✏️ Empieza por las unidades, a la derecha.';
    return fillBoxes(q, node, cells, tip, String(q.a));
  },
  /** División en caja: huecos para el cociente y, si la pregunta lo pide, para el resto. */
  division(q) {
    const { a, b, c, r } = q.div;
    const quo = boxes(c, 'cociente, '), rest = r == null ? [] : boxes(r, 'resto, ');
    const node = h('div', { class: 'divbox', role: 'group', 'aria-label': q.show },
      h('span', { class: 'dvd', 'aria-hidden': 'true' }, String(a)), h('span', { class: 'dvs', 'aria-hidden': 'true' }, String(b)),
      h('div', { class: 'rst' }, ...(rest.length ? [h('small', {}, 'resto'), h('div', { class: 'cells' }, ...rest.map(x => x.el))] : [])),
      h('div', { class: 'quo' }, h('div', { class: 'cells' }, ...quo.map(x => x.el)), h('small', {}, 'cociente')));
    const tip = `✏️ Haz los pasos en un papel, empezando por la izquierda, y escribe aquí el cociente${rest.length ? ' y el resto' : ''}. ¡No hay prisa!`;
    return fillBoxes(q, node, [...quo, ...rest], tip, rest.length ? `cociente ${c} y resto ${r}` : String(c));
  },
  clock(q) {
    const hA = ((q.h % 12) + q.m / 60) * 30, mA = q.m * 6;
    let ticks = '';
    for (let i = 1; i <= 12; i++) { const a = (i * 30 - 90) * Math.PI / 180; ticks += `<text x="${100 + Math.cos(a) * 70}" y="${100 + Math.sin(a) * 70 + 8}" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="22" fill="#1b2a38">${i}</text>`; }
    const svg = `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="94" fill="#fff" stroke="#ff5b47" stroke-width="10"/>${ticks}
      <line x1="100" y1="100" x2="${100 + Math.sin(hA * Math.PI / 180) * 42}" y2="${100 - Math.cos(hA * Math.PI / 180) * 42}" stroke="#1b2a38" stroke-width="9" stroke-linecap="round"/>
      <line x1="100" y1="100" x2="${100 + Math.sin(mA * Math.PI / 180) * 64}" y2="${100 - Math.cos(mA * Math.PI / 180) * 64}" stroke="#1f6fd1" stroke-width="6" stroke-linecap="round"/>
      <circle cx="100" cy="100" r="7" fill="#ff5b47"/></svg>`;
    return h('div', { style: 'display:grid;gap:14px;justify-items:center;width:100%' }, h('div', { class: 'pic', svg }), RENDER.mc(q));
  },
  coins(q) {
    const coin = v => {
      if (v >= 500) return `<svg viewBox="0 0 120 64" width="110"><rect x="2" y="2" width="116" height="60" rx="8" fill="${v === 500 ? '#9aa8b0' : v === 1000 ? '#e08a7a' : '#7fb0e0'}" stroke="#555" stroke-width="3"/><text x="60" y="42" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="26" fill="#1b2a38">${v / 100} €</text></svg>`;
      const big = v >= 100, gold = v >= 10 && v < 100, r = 18 + Math.log2(v + 1) * 2.4;
      const fill = big ? '#e8c25a' : gold ? '#f2c14e' : '#d9894a';
      const ring = v === 200 ? '#b8c3cc' : v === 100 ? '#c9d1d8' : fill;
      const label = big ? `${v / 100}€` : `${v}c`;
      return `<svg viewBox="0 0 ${r * 2 + 8} ${r * 2 + 8}" width="${r * 2 + 8}"><circle cx="${r + 4}" cy="${r + 4}" r="${r}" fill="${ring}" stroke="#7a5a1a" stroke-width="2"/><circle cx="${r + 4}" cy="${r + 4}" r="${big ? r * .68 : r - 3}" fill="${fill}"/><text x="${r + 4}" y="${r + 10}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="${r * .62}" fill="#3a2a00">${label}</text></svg>`;
    };
    const row = h('div', { class: 'row', style: 'justify-content:center;gap:8px', svg: q.coins.map(coin).join('') });
    return h('div', { style: 'display:grid;gap:14px;justify-items:center;width:100%' }, row, RENDER.mc(q));
  }
};

// ---------- Final del nivel ----------
function end() {
  stop();
  const { level, isl } = S;
  const pct = S.ok / S.qs.length;
  const stars = starsFor(pct);
  const piece = pieceFor(level);
  const before = islandStats(isl, save.progress);
  const res = stars ? recordResult(level.id, stars, Math.round(pct * 100), piece.id) : recordResult(level.id, 0, Math.round(pct * 100), null);
  const after = islandStats(isl, save.progress);
  let medal = false;
  if (after.won === after.total && !save.medals[isl.id]) { save.medals[isl.id] = new Date().toISOString(); medal = true; }
  const unlocks = newUnlocks();
  persist(true);

  const card = h('div', { class: 'card endcard', role: 'dialog', 'aria-labelledby': 'etitle' });
  const modal = h('div', { class: 'modal' }, card);
  const big = h('div', { class: 'bigstars', 'aria-label': `${stars} estrellas` });
  for (let k = 0; k < 3; k++) big.append(h('span', { class: k < stars ? '' : 'off' }, '★'));
  card.append(h('h2', { id: 'etitle', class: 'banner' }, stars === 3 ? '¡Perfecto!' : stars ? '¡Nivel conquistado!' : '¡Casi lo tienes!'), big,
    h('p', {}, `Has acertado ${S.ok} de ${S.qs.length}.`));
  if (stars && res.first) {
    card.append(h('div', { class: 'trophy-big' }, piece.emoji), h('p', {}, h('b', {}, `¡Nueva pieza del tesoro: ${piece.name}!`)));
  } else if (stars && res.improved) {
    card.append(h('p', {}, `Tu ${piece.name} ${stars === 3 ? 'ahora es de oro' : 'ahora es de plata'} ✨`));
  } else if (!stars) {
    card.append(h('p', {}, 'Necesitas acertar 6 de cada 10 para plantar tu bandera. ¡Inténtalo otra vez!'));
  }
  if (medal) {
    const m = C.treasure.medals[isl.id] || { emoji: '🏅', name: `Medalla ${T.ofThePlace}` };
    card.append(h('div', { class: 'trophy-big' }, m.emoji), h('p', {}, h('b', {}, `¡Has conquistado ${isl.name}! ${m.name}`)));
  }
  for (const u of unlocks) card.append(h('p', { class: 'tip good' }, `🎁 ¡Nuevo premio para tu ${T.avatar}: ${u.name}! Póntelo tocando tu retrato en el mapa.`));
  const next = isl.levels[level.index + 1];
  const row = h('div', { class: 'erow' },
    h('button', { on: { click: () => { modal.remove(); playLevel(S.nav.screen(level), level, S.nav); } } }, h('span', { class: 'ic', svg: ICON.retry }), 'Repetir'),
    stars && next ? h('button', { class: 'pri', on: { click: () => { modal.remove(); playLevel(S.nav.screen(next), next, S.nav); } } }, 'Siguiente nivel ›') : null,
    h('button', { class: stars && next ? '' : 'pri', on: { click: () => { modal.remove(); S.nav.island(isl.id); } } }, `Volver ${T.toThePlace}`));
  card.append(row);
  document.body.append(modal);

  if (stars) {
    sfx(medal ? 'medal' : res.first ? 'trophy' : 'star');
    confetti(medal ? 260 : stars === 3 ? 180 : 110);
    if (medal) setTimeout(() => confetti(200), 900);
    vibrate('success');
  }
  const words = medal ? phrase('medal') : stars === 3 ? phrase('perfect') : stars ? (res.first ? phrase('trophy') : phrase('win')) : phrase('almost');
  say(stars ? 'win' : 'ko', words);
  speak(words);
}
