// Motor de niveles: lectura previa, tipos de ejercicio, pistas, estrellas, repaso de los fallos, trofeo y medalla.
import { h, shuffle, sleep, starsEl, SPEAKER_SVG, uniq } from './util.js';
import { C, buildRound, pieceFor, islandStats } from './content.js';
import { T } from './tema.js';
import { save, persist, recordResult, addMiss } from './store.js';
import { speak, stop, sfx } from './audio.js';
import { vibrate } from './platform.js';
import { confetti, sparkleAt } from './fx.js';
import { mascotSvg, phrase, newUnlocks } from './avatar.js';
import { manipular, clockSvg, coinSvg } from './manipular.js';
import { pistaNumero } from './pistas.js';
import { cifra } from './numwords.js';
import { ICON } from './icons.js';
import { diPregunta, diOpcion, diExplicacion, diPista, diLectura, FRASES } from './habla.js';

export const STAR_RULES = [[0.85, 3], [0.7, 2], [0.6, 1]];
const starsFor = pct => (STAR_RULES.find(([p]) => pct >= p) || [0, 0])[1];

/** Pistas por nivel. Un acierto con pista cuenta la mitad para las estrellas. */
const HINTS = 3, HINT_VALUE = 0.5;

let S = null; // estado de la partida

/** Dice algo solo en los cursos en los que las preguntas se oyen (T.habla) y con la voz activada. force: aunque esté desactivada. */
const di = (partes, force = false) => { if (T.habla && partes.length && (force || save.settings.voice)) return speak(partes, 'es', force); };
const nombres = () => S.isl.names || {};
/** Texto de una opción: puede ser un dibujo hecho por la app (figuras, mitades…) */
const pinta = (el, t) => { if (String(t).startsWith('<svg')) { el.innerHTML = t; el.classList.add('dib'); } else { el.textContent = t; if (/[^\s-]{14}/.test(t)) el.classList.add('larga'); if (/^[\p{Extended_Pictographic}\uFE0F\u200D\p{Emoji_Modifier}]+$/u.test(t)) el.classList.add('emoji'); } return el; };

export function playLevel(screen, level, nav) {
  stop();
  const isl = C.byId[level.island];
  S = { level, isl, nav, qs: buildRound(level).map(q => ({ ...q })), i: 0, ok: 0, hits: 0, hintHits: 0, hintsLeft: HINTS, missed: [], review: false, results: [], streak: 0 };
  screen.querySelectorAll(':scope > :not(.scr-bg)').forEach(e => e.remove());
  const voiceBtn = h('button', { class: 'ghost round', 'aria-label': 'Activar o desactivar la voz', svg: save.settings.voice ? ICON.sound : ICON.mute, on: { click: () => { save.settings.voice = !save.settings.voice; persist(); voiceBtn.innerHTML = save.settings.voice ? ICON.sound : ICON.mute; if (!save.settings.voice) stop(); } } });
  S.dots = h('div', { class: 'dots', 'aria-hidden': 'true' });
  const readBtn = level.reading ? h('button', { class: 'ghost round', 'aria-label': 'Volver a leer el texto', svg: ICON.scroll, on: { click: () => showReading(true) } }) : null;
  const bar = h('div', { class: 'bar' },
    h('button', { class: 'ghost round backbtn', 'aria-label': `Volver ${T.toThePlace}`, svg: ICON.back, on: { click: () => { stop(); nav.island(isl.id); } } }),
    h('span', { class: 'ttl' }, `${level.emoji || ''} ${level.title}`), readBtn, T.sinVoz ? null : voiceBtn, S.dots);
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
  S.dots.replaceChildren(...S.qs.map((_, k) => h('span', { class: k < S.i ? S.results[k] : k === S.i ? 'cur' : '' })));
}

function spkBtn(parts, en = false) {
  return h('button', { class: 'spk' + (en ? ' en' : ''), 'aria-label': en ? 'Escuchar en inglés' : 'Escuchar', svg: SPEAKER_SVG, on: { click: () => speak(parts, 'es', true) } });
}

// ---------- Lectura / ficha ----------
function showReading(again) {
  const r = S.level.reading;
  const lang = r.lang || 'es';
  const wrap = h('div', { class: 'card qcard' });
  const parts = T.habla ? diLectura(r) : [[r.vozTitulo || r.title, lang], [r.voz || r.text, lang]]; // voz: lo mismo dicho sin cifras ni abreviaturas repetidas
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
  if (S.i === 0) say('start', S.review ? 'Vamos a verlas otra vez, con calma.' : null);
  const card = h('div', { class: 'card qcard', 'aria-live': 'polite' });
  S.card.replaceWith(card); S.card = card;
  S.answered = false; S.hinted = false; S.hint = null; S.blank = null;
  // Las preguntas se leen en pantalla; solo las de escuchar en inglés tienen audio.
  if (S.review) card.append(h('p', { class: 'reviewtag' }, '🔁 Repaso: aquí no pierdes estrellas'));
  card.classList.toggle('tal', !!q.tal || S.isl.lang === 'en');
  card.append(h('div', { class: 'ask' }, h('h2', {}, q.q), T.habla ? spkBtn(diPregunta(q)) : q.listen ? spkBtn([[q.en, 'en']], true) : null));
  if (q.pic) {
    const DIB = /\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*/gu, dibujos = q.pic.match(DIB) || [];
    card.append(dibujos.length > 4 && !q.pic.replace(DIB, '').trim() ? h('div', { class: 'pic muchos', 'aria-hidden': 'true' }, ...dibujos.map(d => h('span', {}, d))) : h('div', { class: 'pic', 'aria-hidden': 'true' }, q.pic));
  }
  if (q.picSvg) card.append(h('div', { class: 'pic' + (q.ancho ? ' ancho' : ''), svg: q.picSvg }));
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
  S.next = h('button', { class: 'pri big-btn', hidden: true, on: { click: nextQ } });
  const body = (RENDER[q.t] || RENDER.mc)(q);
  card.append(body, S.hint ? hintBtn() : '', S.tip, S.next);
  if (T.habla) { if (q.listen) speak(diPregunta(q), 'es', true); else di(diPregunta(q)); }
  else if (q.listen) speak(q.en, 'en', true);
}

/** Botón de pista. En el repaso es gratis; en el nivel hay unas pocas. */
function hintBtn() {
  const free = S.review;
  const left = h('span', { class: 'n' }, String(S.hintsLeft));
  S.hintBox = h('div', { class: 'hintbox' }, h('button', { class: 'hintbtn', disabled: !free && !S.hintsLeft, 'aria-label': free ? 'Pista' : `Pista. Te quedan ${S.hintsLeft}. El acierto contará la mitad.`, on: { click: () => {
    if (S.answered) return;
    sfx('tap');
    const text = S.hint();
    if (!text) return say('start', '¡Ya casi lo tienes! Esta parte puedes hacerla sin pista.');
    if (!free) { S.hinted = true; S.hintsLeft--; }
    S.hintBox.replaceChildren(h('p', { class: 'tip hint', role: 'status' }, `💡 ${text}`));
    di(diPista(S.qs[S.i], text, nombres()));
  } } }, '💡 Pista', free ? '' : left), free ? '' : h('small', {}, S.hintsLeft ? 'Con pista, el acierto vale la mitad' : 'Ya has usado las pistas de este nivel'));
  return S.hintBox;
}

/** Respuesta a la pregunta actual. note: aviso propio del ejercicio, delante de la explicación. */
function finish(correct, q, shown, note = '') {
  if (S.answered) return;
  S.answered = true;
  S.results[S.i] = !correct ? 'ko' : S.hinted ? 'half' : 'ok';
  if (S.hintBox?.querySelector('button')) S.hintBox.hidden = true;
  if (!S.review) save.stats.answered++;
  if (correct) {
    S.ok += S.hinted ? HINT_VALUE : 1; S.hits++; S.streak++;
    if (S.hinted) S.hintHits++;
    if (!S.review) save.stats.correct++;
    sfx('ok'); vibrate('light');
    say('ok', S.streak >= 3 && S.streak % 3 === 0 ? phrase('streak') : phrase('ok'));
    if (T.habla) di([[S.bubble.textContent, 'es'], ...diExplicacion(q)]);
    else if (save.settings.voice) speak(S.bubble.textContent);
    S.tip.className = 'tip good';
    S.tip.textContent = q.e || '¡Respuesta correcta!';
    S.card.classList.add('pop');
    sparkleAt(S.card.querySelector('.ok') || S.card);
  } else {
    S.streak = 0;
    if (!S.review) { addMiss(S.level.id); S.missed.push(q); }
    sfx('ko'); vibrate('error');
    S.card.classList.add('shake');
    // Si la pregunta no tiene explicación, no decimos «Mira la explicación»
    let ko = phrase('ko');
    for (let i = 0; i < 12 && !q.e && /explicaci/i.test(ko); i++) ko = phrase('ko');
    say('ko', ko);
    S.tip.className = 'tip bad';
    S.tip.textContent = note + (shown ? `La respuesta es: ${shown}. ` : '') + (q.e || '');
    if (T.habla) di([[S.bubble.textContent, 'es'], ...diExplicacion(q)]);
    else if (save.settings.voice) speak(S.bubble.textContent);
  }
  S.next.textContent = S.i + 1 < S.qs.length ? 'Siguiente ›' : !S.review && S.missed.length ? 'Seguir ›' : 'Ver resultado ›';
  S.tip.hidden = false; S.next.hidden = false;
  drawDots();
  setTimeout(() => S.next.focus({ preventScroll: true }), 50);
  setTimeout(() => S.next.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 120);
}

function nextQ() {
  stop();
  S.i++;
  if (S.i < S.qs.length) return question();
  if (S.review) return end();
  settle();
  if (S.missed.length) reviewIntro(); else end();
}

/** Antes del resultado se ofrece repasar lo fallado. El resultado ya está guardado: el repaso no lo cambia. */
function reviewIntro() {
  const n = S.missed.length;
  const card = h('div', { class: 'card qcard' },
    h('div', { class: 'pic', 'aria-hidden': 'true' }, '🔁'),
    h('h2', {}, n === 1 ? 'Vamos a repasar la que has fallado' : `Vamos a repasar las ${n} que has fallado`),
    h('p', { class: 'help' }, 'Aquí no pierdes estrellas y las pistas son gratis.'),
    h('button', { class: 'pri big-btn', on: { click: () => { sfx('tap'); Object.assign(S, { review: true, qs: S.missed, i: 0, hits: 0, streak: 0, results: [] }); question(); } } }, '¡A repasar! ›'),
    h('button', { class: 'big-btn', on: { click: () => end() } }, 'Ver mi resultado'));
  S.card.replaceWith(card); S.card = card;
  drawDots();
  say('start', 'De los fallos también se aprende.');
  di([[FRASES.repaso, 'es']]);
}

const optClass = opts => {
  const allEmoji = opts.every(o => /^\p{Extended_Pictographic}/u.test(o) && o.length <= 8);
  if (allEmoji) return 'opts emo';
  if (opts.every(o => o.startsWith('<svg'))) return 'opts dibs';
  if (opts.every(o => o.startsWith('<svg') || /^\p{Extended_Pictographic}/u.test(o) && o.length <= 8)) return 'opts emo mezcla'; // un dibujo de la app entre emojis
  if (opts.every(o => /^[\p{Extended_Pictographic}\uFE0F]+$/u.test(o))) return 'opts grupos'; // varios dibujos por opción, para contar
  return opts.some(o => o.length > 14) ? 'opts wide' : 'opts';
};

// ---------- Cuentas como en papel: un hueco para cada cifra ----------
const PLACES = ['unidades', 'decenas', 'centenas', 'unidades de millar', 'decenas de millar', 'centenas de millar', 'unidades de millón', 'decenas de millón'];
const DECIMALES = ['décimas', 'centésimas', 'milésimas'];
/** Cifras de un número («3,45» o 345); «coma» marca la que lleva la coma detrás. */
const cifras = num => { const [e, d = ''] = String(num).split(','); return [...e + d].map((c, i) => ({ c, coma: !!d && i === e.length - 1, lugar: i < e.length ? PLACES[e.length - 1 - i] : DECIMALES[i - e.length] })); };
const largo = num => cifras(num).length;
/** Huecos de un número, de izquierda a derecha. */
const boxes = (num, name = '') => cifras(num).map(({ c, coma, lugar }) => ({ sol: c, val: '', name: name + lugar, el: h('button', { class: 'cell' + (coma ? ' coma' : '') }) }));

/** Teclado que rellena los huecos en el orden de «cells». Acierta si todas las cifras están bien. */
function fillBoxes(q, node, cells, tipText, shown, notes = []) {
  const all = [...cells, ...notes]; // «notes»: huecos opcionales para lo que te llevas; ni se corrigen ni hacen falta
  let cur = 0, back = 0, go = null;
  S.hint = () => pistaNumero(q);
  const draw = () => {
    all.forEach((c, i) => {
      c.el.textContent = c.val;
      c.el.classList.toggle('cur', i === cur);
      c.el.setAttribute('aria-label', `${c.name}: ${c.val || 'vacío'}`);
    });
    go.disabled = cells.some(c => !c.val);
  };
  all.forEach((c, i) => c.el.addEventListener('click', () => { if (S.answered) return; sfx('tap'); if (cur < cells.length) back = cur; cur = i; draw(); }));
  const pad = h('div', { class: 'pad' });
  for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓']) {
    const b = h('button', { class: k === '✓' ? 'go' : '', 'aria-label': k === '⌫' ? 'Borrar' : k === '✓' ? 'Comprobar' : k, on: { click: () => {
      if (S.answered) return;
      sfx('tap');
      if (k === '✓') {
        const ok = cells.every(c => c.val === c.sol);
        for (const c of cells) { c.el.classList.remove('cur'); c.el.classList.add(c.val === c.sol ? 'ok' : 'ko'); c.el.disabled = true; }
        for (const c of notes) { c.el.classList.remove('cur'); c.el.disabled = true; }
        pad.querySelectorAll('button').forEach(x => x.disabled = true);
        return finish(ok, q, ok ? null : shown);
      }
      if (cur >= cells.length) { // apunta lo que se lleva y vuelve a la cuenta
        all[cur].val = k === '⌫' ? '' : k;
        if (k !== '⌫') cur = back;
      } else if (k === '⌫') {
        if (!cells[cur].val && cur > 0) cur--; // hueco vacío: borra la cifra anterior
        cells[cur].val = '';
      } else {
        cells[cur].val = k;
        const next = cells.findIndex((c, i) => i > cur && !c.val); // si no quedan huecos por delante, se queda donde está
        if (next > 0) { if (cells[next].row !== cells[cur].row) notes.forEach(c => { c.val = ''; }); cur = next; } // en otra fila, llevadas nuevas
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
    if (q.hint) S.hint = () => q.hint;
    else if (opts.length > 2) S.hint = () => {
      const b = shuffle(btns.filter(x => x.valor !== q.a))[0];
      b.disabled = true; b.classList.add('out');
      return 'He quitado una que no es. Compara despacio las que quedan.';
    };
    const btns = opts.map(o => {
      const b = pinta(h('button', { class: 'op', on: { click: () => {
        const ok = o === q.a;
        btns.forEach(x => { x.disabled = true; if (x.valor === q.a) x.classList.add('ok'); });
        if (!ok) b.classList.add('ko');
        if (S.blank) { S.blank.textContent = q.a; }
        if (q.sayAfter) speak(q.sayAfter, q.sayLang || 'es');
        finish(ok, q, ok || String(q.a).startsWith('<svg') ? null : q.a);
      } } }), o);
      b.valor = o;
      return b;
    });
    // Donde las preguntas se oyen, cada opción lleva su altavoz, salvo que leerla sea el ejercicio
    box.append(...btns.map(b => {
      const voz = T.habla ? diOpcion(q, b.valor, nombres()) : [];
      return voz.length ? h('div', { class: 'opv' }, b, h('button', { class: 'oir', 'aria-label': 'Escuchar esta opción', svg: SPEAKER_SVG, on: { click: () => speak(voz, 'es', true) } })) : b;
    }));
    return box;
  },
  fill(q) { return RENDER.mc(q); },
  tf(q) {
    const [si, no] = T.habla ? ['Sí', 'No'] : ['Verdadero', 'Falso'];
    const ans = q.a === true || q.a === 'true' || q.a === 'Verdadero' ? si : no;
    return RENDER.mc({ ...q, a: ans, fixed: [si, no] });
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
      const ok = [q.a, ...(q.alt || [])].some(a => a.join('|') === got.join('|')); // q.alt: otros órdenes también correctos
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
        sfx('tap'); di(diOpcion(q, tile.t, nombres())); placed.push({ ...tile, btn: b }); b.disabled = true; draw();
      } } }, tile.t);
      pool.append(b);
    }
    draw();
    if (tiles.length > 2) S.hint = () => {
      placed.forEach(p => { p.btn.disabled = false; }); placed.length = 0;
      [...pool.children].find(b => b.textContent === q.a[0]).click();
      return 'Te he puesto la primera. Sigue tú con las demás.';
    };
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
      const b = pinta(h('button', { on: { click: () => {
        if (b.classList.contains('ok') || S.answered) return;
        if (q.enSide === side) speak(item.t, 'en');
        else if (!q.enSide) di(diOpcion(q, item.t, nombres()));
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
      } } }), item.t);
      return b;
    };
    L.forEach(x => colL.append(mk(x, 'L'))); R.forEach(x => colR.append(mk(x, 'R')));
    if (pairs.length > 2) S.hint = () => {
      if (pairs.length - done < 3) return null;
      const k = L.findIndex((x, j) => !colL.children[j].classList.contains('ok'));
      const j = R.findIndex((x, n) => !colR.children[n].classList.contains('ok') && x.t.trim() === pairs[L[k].i][1].trim());
      sel?.b.classList.remove('sel'); sel = null;
      colL.children[k].classList.add('ok'); colR.children[j].classList.add('ok'); done++;
      return `«${L[k].t}» va con «${R[j].t}». Busca tú las demás.`;
    };
    return h('div', { class: 'match' }, colL, colR);
  },
  num(q) {
    if (q.col) return RENDER.column(q);
    if (q.div) return RENDER.division(q);
    S.hint = () => pistaNumero(q);
    let val = '';
    const out = h('div', { class: 'numout', 'aria-live': 'polite' }, '?');
    // 4 cifras bastan casi siempre; con números grandes o con coma, más. q.u: unidad que se escribe detrás (cm², %…)
    const max = q.dec ? 8 : Math.max(4, String(Math.abs(q.a)).length);
    const set = v => {
      if (q.dec) v = v.replace(/^,/, '0,').replace(/^(\d*,\d*),$/, '$1');
      const menos = q.neg && v.startsWith('−') ? '−' : '';
      val = menos + v.slice(menos.length, menos.length + max);
      const [e, ...d] = val.slice(menos.length).split(',');
      out.textContent = (val ? menos + [e.length > 4 ? cifra(Number(e)) : e, ...d].join(',') : '?') + (q.u ? ' ' + q.u : '');
    };
    const pad = h('div', { class: 'pad' + (q.dec || q.neg ? ' dec' : '') });
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', q.dec ? ',' : q.neg ? '−' : '', '✓'].filter(Boolean);
    for (const k of keys) {
      pad.append(h('button', { class: k === '✓' ? 'go' : '', 'aria-label': k === '⌫' ? 'Borrar' : k === '✓' ? 'Comprobar' : k === ',' ? 'Coma' : k === '−' ? 'Menos' : k, on: { click: () => {
        if (S.answered) return;
        sfx('tap');
        if (k === '⌫') return set(val.slice(0, -1));
        if (k === '−') return set(val.startsWith('−') ? val.slice(1) : '−' + val);
        if (k === '✓') {
          if (!/\d/.test(val)) return;
          const ok = Math.abs(Number(val.replace(',', '.').replace('−', '-')) - Number(q.a)) < 1e-6;
          out.classList.add(ok ? 'ok' : 'ko');
          pad.querySelectorAll('button').forEach(b => b.disabled = true);
          return finish(ok, q, ok ? null : cifra(Number(q.a)).replace('-', '−') + (q.u ? ' ' + q.u : ''));
        }
        set(val + k);
      } } }, k));
    }
    // Cuentas largas: no hay tiempo límite, así que se anima a hacerlas en papel con calma
    if (q.u) set('');
    const tip = q.paper ? h('p', { class: 'tip paper' }, '✏️ Truco: coge papel y lápiz, haz la cuenta con calma y luego escribe el resultado. ¡No hay prisa!') : null;
    return h('div', { style: 'display:grid;gap:14px;justify-items:center' }, out, pad, tip);
  },
  /** Suma, resta o multiplicación en vertical, con un hueco para cada cifra. q.parts: resultados parciales al multiplicar por dos cifras. */
  column(q) {
    const op = q.op || '+', parts = q.parts || [];
    const cols = Math.max(largo(q.res ?? q.a), ...q.col.map(largo), ...parts.map((x, i) => largo(x) + i));
    const node = h('div', { class: 'colsum' + (parts.length || cols > 5 ? ' tall' : ''), role: 'group', 'aria-label': q.show, style: `--n:${cols}` });
    const rule = () => h('span', { class: 'rule', 'aria-hidden': 'true' });
    const gap = n => Array.from({ length: n }, () => h('span'));
    const cells = [], notes = [];
    let rows = 0;
    /** Fila de huecos para «num», con «right» columnas libres a la derecha; se rellena desde las unidades. */
    const row = (num, name, right = 0, sign = '') => {
      const line = boxes(num, name).map(c => ({ ...c, row: rows }));
      rows++;
      node.append(h('span', { class: 'sign', 'aria-hidden': 'true' }, sign), ...gap(cols - line.length - right), ...line.map(c => c.el), ...gap(right));
      cells.push(...line.reverse());
    };
    if (q.paper || op === '×') {
      const top = parts.length ? cols : Math.max(...q.col.map(largo));
      for (let p = top - 1; p > 0; p--) notes.push({ val: '', name: `me llevo, ${PLACES[p]}`, el: h('button', { class: 'cell carry' }) });
      node.append(...gap(1 + cols - top), ...notes.map(c => c.el), h('span'));
    }
    q.col.forEach((x, i) => {
      node.append(h('span', { class: 'sign', 'aria-hidden': 'true' }, i === q.col.length - 1 ? op : ''));
      node.append(...gap(cols - largo(x)), ...cifras(x).map(d => h('span', { class: 'dg' + (d.coma ? ' coma' : ''), 'aria-hidden': 'true' }, d.c)));
    });
    node.append(rule());
    parts.forEach((x, i) => row(x, ['por las unidades, ', 'por las decenas, ', 'por las centenas, '][i], i, i && i === parts.length - 1 ? '+' : ''));
    if (parts.length) node.append(rule());
    row(q.res ?? q.a, parts.length ? 'total, ' : '');
    const coma = q.col.some(x => String(x).includes(','));
    const tip = parts.length > 2 ? '✏️ Multiplica por las unidades, por las decenas y por las centenas. Al final, suma las tres filas. ¡No hay prisa!'
      : coma ? `✏️ Empieza por la última cifra de la derecha${op === '×' ? ', como si no hubiera coma' : '. La coma va debajo de la coma'}. ¡No hay prisa!`
      : parts.length ? '✏️ Multiplica primero por las unidades y luego por las decenas. Al final, suma las dos filas. ¡No hay prisa!'
      : q.paper ? `✏️ Empieza por las unidades, a la derecha, y no olvides ${op === '+' ? 'sumar ' : ''}lo que te llevas. ¡No hay prisa!`
        : '✏️ Empieza por las unidades, a la derecha.';
    return fillBoxes(q, node, cells, tip + (notes.length ? ' Arriba, en los huecos pequeños, puedes apuntar lo que te llevas.' : ''), cifra(q.a), notes);
  },
  /** División en caja: huecos para el cociente y, si la pregunta lo pide, para el resto. */
  division(q) {
    const { a, b, c, r } = q.div;
    const quo = boxes(c, 'cociente, '), rest = r == null ? [] : boxes(r, 'resto, ');
    const node = h('div', { class: 'divbox' + (String(typeof a === 'number' ? cifra(a) : a).length > 5 ? ' largo' : ''), role: 'group', 'aria-label': q.show },
      h('span', { class: 'dvd', 'aria-hidden': 'true' }, typeof a === 'number' ? cifra(a) : a), h('span', { class: 'dvs', 'aria-hidden': 'true' }, String(b)),
      h('div', { class: 'rst' }, ...(rest.length ? [h('small', {}, 'resto'), h('div', { class: 'cells' }, ...rest.map(x => x.el))] : [])),
      h('div', { class: 'quo' }, h('div', { class: 'cells' }, ...quo.map(x => x.el)), h('small', {}, 'cociente')));
    const tip = `✏️ Haz los pasos en un papel, empezando por la izquierda, y escribe aquí el cociente${rest.length ? ' y el resto' : ''}. ¡No hay prisa!`;
    return fillBoxes(q, node, [...quo, ...rest], tip, rest.length ? `cociente ${c} y resto ${r}` : String(c));
  },
  clock(q) {
    return h('div', { style: 'display:grid;gap:14px;justify-items:center;width:100%' }, h('div', { class: 'pic', svg: clockSvg(q.h, q.m) }), RENDER.mc(q));
  },
  coins(q) {
    const row = h('div', { class: 'row', style: 'justify-content:center;gap:8px', svg: q.coins.map(coinSvg).join('') });
    return h('div', { style: 'display:grid;gap:14px;justify-items:center;width:100%' }, row, RENDER.mc(q));
  },
  ...manipular({ done: () => S.answered, finish, hint: fn => { S.hint = fn; }, di: (q, t) => di(diOpcion(q, t, nombres())) })
};

// ---------- Final del nivel ----------
/** Guarda el resultado de la partida (una sola vez, al responder la última pregunta). */
function settle() {
  const { level, isl } = S;
  const pct = S.ok / S.qs.length;
  // Las pistas pueden costar la segunda o la tercera estrella, pero no el nivel
  const stars = Math.max(starsFor(pct), Math.min(1, starsFor(S.hits / S.qs.length)));
  const piece = pieceFor(level);
  const res = stars ? recordResult(level.id, stars, Math.round(pct * 100), piece.id) : recordResult(level.id, 0, Math.round(pct * 100), null);
  const after = islandStats(isl, save.progress);
  let medal = false;
  if (after.won === after.total && !save.medals[isl.id]) { save.medals[isl.id] = new Date().toISOString(); medal = true; }
  const unlocks = newUnlocks();
  persist(true);
  S.fin = { stars, piece, res, medal, unlocks, hits: S.hits, total: S.qs.length };
}

function end() {
  stop();
  const { level, isl } = S;
  const { stars, piece, res, medal, unlocks, hits, total } = S.fin;
  const card = h('div', { class: 'card endcard', role: 'dialog', 'aria-labelledby': 'etitle' });
  const modal = h('div', { class: 'modal' }, card);
  const big = h('div', { class: 'bigstars', 'aria-label': `${stars} estrellas` });
  for (let k = 0; k < 3; k++) big.append(h('span', { class: k < stars ? '' : 'off' }, '★'));
  card.append(h('h2', { id: 'etitle', class: 'banner' }, stars === 3 ? '¡Perfecto!' : stars ? '¡Nivel conquistado!' : '¡Casi lo tienes!'), big,
    h('p', {}, `Has acertado ${hits} de ${total}.${S.hintHits ? ` ${S.hintHits === 1 ? 'Una' : S.hintHits} con pista, que vale${S.hintHits === 1 ? '' : 'n'} la mitad.` : ''}`));
  if (S.review) card.append(h('p', {}, S.hits === S.qs.length ? '🔁 En el repaso las has acertado todas. ¡Así se hace!' : `🔁 En el repaso has acertado ${S.hits} de ${S.qs.length}.`));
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
