// Mapa: imagen ilustrada de fondo (content/manifest.json → map.layouts) y, encima, una capa SVG animada
// con carteles, banderas de conquista, nubes, gaviotas, destellos y el barco pirata que navega
// (en otros cursos cambia el ambiente: ver ESCENAS; en 4º, estrellas que titilan, estrellas fugaces y la nave espacial).
import { C, islandStats } from './content.js';
import { save, persist } from './store.js';
import { sfx } from './audio.js';
import { esc } from './util.js';
import { T } from './tema.js';
import { shipImg } from './avatar.js';

const NS = 'http://www.w3.org/2000/svg';
export const TREASURE = 'tesoro';

// Geometría local de cada isla (antes de aplicar su escala s)
const LOCAL = {
  label: { y: 150, w: 300, h: 100 },
  hit: { x: -230, y: -260, w: 460, h: 460 },
  dock: { dx: 300, dy: 120 },
  medal: { y: -230 },
  flags: [[-150, -30], [150, -20], [-95, 60], [105, 70], [0, 95], [-170, 30]]
};

function shipMarkup() {
  const w = layout.shipWidth || 200, hgt = w * (C.manifest.map.shipRatio || 1);
  if (!C.manifest.map.ship) return '';
  const shadow = ESC.sombra(w, hgt);
  return `<g class="bob">${shadow}
    <image href="${esc(shipImg())}" x="${-w / 2}" y="${-hgt + w * .06}" width="${w}" height="${hgt}"/></g>`;
}

let despeja = {};
let labels = [], movido = {}; // movido: lo que fitLabels ha corrido cada cartel
let svgEl, shipEl, shipPos = null, sailing = false, wakeG, layout, onOpenCb, roObs, lastKind;

function pickLayout(box) {
  const L = C.manifest.map.layouts;
  const r = box.clientWidth / Math.max(1, box.clientHeight);
  return r >= 1.05 && L.horizontal ? L.horizontal : L.vertical || Object.values(L)[0];
}
const place = id => layout.islands[id];
const center = () => place(TREASURE) || { x: layout.w / 2, y: layout.h / 2, s: 1 };

// Donde se posa el transporte en cada lugar. «despeja» es lo que hay que correrlo para que no quede debajo de las barras
function anchor(id) {
  const a = muelle(id), d = despeja[id];
  return d ? { x: a.x + d[0], y: a.y + d[1] } : a;
}
function muelle(id) {
  const p = place(id) || center();
  // dock: 'cartel' → se posa justo encima de su cartel, también cuando fitLabels lo ha corrido para que quepa
  if (p.dock === 'cartel') { const l = labelPos(p), m = movido[id] || [0, 0]; return { x: l.x + m[0], y: l.y + m[1] - LOCAL.label.h / 2 * (layout.labelScale || 1) - 4 }; }
  if (p.dock) return { x: p.x + p.dock[0], y: p.y + p.dock[1] };
  const c = center();
  const side = id === TREASURE ? 1 : (c.x >= p.x ? 1 : -1);
  return { x: p.x + side * LOCAL.dock.dx * p.s, y: p.y + LOCAL.dock.dy * p.s };
}
function labelPos(p) {
  return p.label ? { x: p.x + p.label[0], y: p.y + p.label[1] } : { x: p.x, y: p.y + LOCAL.label.y * p.s };
}

function cloud(i, y, s) {
  const dur = 70 + i * 23, delay = -i * 31;
  return `<g class="cloud" style="animation-duration:${dur}s;animation-delay:${delay}s" transform="translate(0 ${y})">
    <g transform="translate(40 ${110 * s}) scale(${s})" fill="#062a55" opacity=".12"><ellipse cx="60" cy="30" rx="60" ry="20"/><ellipse cx="120" cy="30" rx="50" ry="16"/></g>
    <g transform="scale(${s})"><ellipse cx="60" cy="34" rx="56" ry="24" fill="#fff"/><ellipse cx="104" cy="22" rx="44" ry="32" fill="#fff"/><ellipse cx="146" cy="38" rx="40" ry="20" fill="#fff"/><ellipse cx="100" cy="44" rx="80" ry="14" fill="#e3f2ff"/></g></g>`;
}

// Espacio: estrellas que titilan y estrellas fugaces en lugar de destellos del agua, nubes y gaviotas
function twinkles(W, H) {
  let out = '';
  for (let i = 0; i < 22; i++) {
    const x = (i * 397 % 1000) / 1000 * W, y = (i * 613 % 1000) / 1000 * H, r = 7 + (i % 3) * 4;
    out += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><path class="twk" style="animation-delay:${-(i * .61) % 4}s" d="M0 ${-r * 2}Q${r * .3} ${-r * .3} ${r * 2} 0Q${r * .3} ${r * .3} 0 ${r * 2}Q${-r * .3} ${r * .3} ${-r * 2} 0Q${-r * .3} ${-r * .3} 0 ${-r * 2}Z"/></g>`;
  }
  return out;
}
function shootingStar(x, y, s, d) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="shoot" style="animation-delay:${d}s"><path d="M0 0L170 -70" stroke="url(#tailG)" stroke-width="7" stroke-linecap="round"/><circle r="8" fill="#fff8d6"/></g></g>`;
}

function gull(x, y, s, d) {
  return `<g class="gull" style="animation-delay:${d}s" transform="translate(${x} ${y}) scale(${s})"><path class="wing" d="M-22 0Q-11 -12 0 0Q11 -12 22 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
}

function glints(W, H) {
  let out = '';
  for (let i = 0; i < 14; i++) {
    const x = (i * 397 % 1000) / 1000 * W, y = (i * 613 % 1000) / 1000 * H;
    out += `<path class="glint" style="animation-delay:${-(i * .73) % 5}s" d="M${x} ${y}q14 -9 28 0t28 0" />`;
  }
  return out;
}

// Bosque: pétalos que caen y luciérnagas que se encienden (se mueven en cursos/3/css/curso.css)
function petals(W, H, sc) {
  let out = '';
  for (let i = 0; i < 9; i++) {
    const x = (i * 397 % 1000) / 1000 * W;
    out += `<g transform="translate(${x.toFixed(0)} 0)"><g class="petalo" style="--cae:${H}px;animation-delay:${-(i * 3.7) % 16}s"><path transform="scale(${(sc * (1 + i % 3 * .25)).toFixed(2)})" d="M0 -12Q12 -4 0 12Q-12 -4 0 -12Z"/></g></g>`;
  }
  return out;
}
function fireflies(W, H) {
  let out = '';
  for (let i = 0; i < 16; i++) {
    const x = (i * 397 % 1000) / 1000 * W, y = (i * 613 % 1000) / 1000 * H;
    out += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><g class="luci" style="animation-delay:${-(i * .83) % 5}s"><circle r="26" fill="url(#mglow)"/><circle r="6" fill="#fffbe0"/></g></g>`;
  }
  return out;
}

// Ambientes del mapa: la ficha de cada curso (tema-curso.js › escena) elige uno. Para un curso con otro ambiente, añádelo aquí.
//   fondo: color mientras carga el dibujo · sombra: bajo el transporte · detras / delante: animaciones bajo las islas y por encima de todo
//   ruta: camino entre dos paradas cuando el mapa no tiene rejilla de agua
export const ESCENAS = {
  mar: {
    fondo: '#1f9ad8',
    sombra: w => `<ellipse cx="0" cy="-4" rx="${w * .42}" ry="${w * .07}" fill="#063d6b" opacity=".3"/>`,
    detras: (W, H) => `<g class="glints">${glints(W, H)}</g>`,
    delante: (W, H, sc) => `<g class="gulls">${gull(W * .3, H * .18, 1.2 * sc, 0)}${gull(W * .36, H * .2, .9 * sc, -.4)}${gull(W * .72, H * .56, 1 * sc, -.8)}</g>
    <g class="clouds">${cloud(0, H * .08, 1.2 * sc)}${cloud(1, H * .42, .9 * sc)}${cloud(2, H * .78, 1.1 * sc)}</g>`,
    ruta: (a, b) => [a, b]
  },
  espacio: {
    fondo: '#141a46',
    sombra: (w, hgt) => `<ellipse cx="0" cy="-${hgt * .45}" rx="${w * .55}" ry="${hgt * .5}" fill="url(#shipglow)"/>`,
    detras: (W, H) => `<g class="twinkles">${twinkles(W, H)}</g>`,
    delante: (W, H, sc) => `<g class="shoots">${shootingStar(W * .82, H * .2, 1.3 * sc, 0)}${shootingStar(W * .3, H * .55, sc, -4)}${shootingStar(W * .7, H * .8, 1.1 * sc, -8)}</g>`,
    // En el espacio no hay costas: la nave vuela en un arco suave
    ruta: (a, b) => {
      const dx = b.x - a.x, dy = b.y - a.y, k = .18;
      return [a, { x: (a.x + b.x) / 2 - dy * k, y: (a.y + b.y) / 2 + dx * k }, b];
    }
  },
  // Reino con castillo: el dragón vuela por encima, así que su sombra queda en el suelo, algo separada
  castillo: {
    fondo: '#9ed4ee',
    sombra: w => `<ellipse cx="0" cy="${w * .16}" rx="${w * .3}" ry="${w * .05}" fill="#234018" opacity=".22"/>`,
    detras: (W, H) => `<g class="twinkles">${twinkles(W, H)}</g>`,
    delante: (W, H, sc) => `<g class="gulls">${gull(W * .3, H * .1, 1 * sc, 0)}${gull(W * .36, H * .12, .8 * sc, -.4)}${gull(W * .66, H * .08, .9 * sc, -.8)}</g>
    <g class="clouds">${cloud(0, H * .03, 1.1 * sc)}${cloud(1, H * .1, .8 * sc)}</g>`,
    ruta: (a, b) => {
      const alto = Math.min(260, Math.hypot(b.x - a.x, b.y - a.y) * .22); // siempre hacia arriba, como al despegar
      return [a, { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) + Math.abs(a.y - b.y) / 2 - alto }, b];
    }
  },
  // Bosque mágico: el globo flota por encima y su sombra queda en el suelo; sube antes de ir a otro sitio
  bosque: {
    fondo: '#cfe9b8',
    sombra: w => `<ellipse cx="0" cy="${w * .1}" rx="${w * .36}" ry="${w * .07}" fill="#234018" opacity=".24"/>`,
    detras: (W, H) => `<g class="lucis">${fireflies(W, H)}</g>`,
    delante: (W, H, sc) => `<g class="petalos">${petals(W, H, sc)}</g>
    <g class="clouds">${cloud(0, H * .03, 1 * sc)}${cloud(1, H * .1, .8 * sc)}</g>`,
    ruta: (a, b) => {
      const alto = Math.min(240, Math.hypot(b.x - a.x, b.y - a.y) * .2);
      return [a, { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) + Math.abs(a.y - b.y) / 2 - alto }, b];
    }
  },
  // Antiguo Egipto: el coche va por la carretera (rejilla «water» del mapa) y solo da la vuelta cuando el camino cambia de lado de verdad
  desierto: {
    fondo: '#f0cf8c', giro: .45,
    sombra: w => `<ellipse cx="0" cy="-3" rx="${w * .44}" ry="${w * .06}" fill="#6b3d12" opacity=".28"/>`,
    detras: (W, H) => `<g class="twinkles">${twinkles(W, H)}</g>`,
    delante: (W, H, sc) => `<g class="gulls">${gull(W * .3, H * .1, 1 * sc, 0)}${gull(W * .36, H * .115, .8 * sc, -.4)}${gull(W * .68, H * .07, .9 * sc, -.8)}</g>
    <g class="clouds">${cloud(0, H * .02, .9 * sc)}${cloud(1, H * .07, .7 * sc)}</g>`,
    ruta: (a, b) => [a, b]
  },
  // Viaje en el tiempo: islas en el cielo. La nave flota sobre un halo suave y vuela en arco entre las estrellas
  tiempo: {
    fondo: '#9fd8e6',
    sombra: (w, hgt) => `<ellipse cx="0" cy="-${hgt * .32}" rx="${w * .6}" ry="${hgt * .5}" fill="url(#mglow)" opacity=".55"/>`,
    detras: (W, H) => `<g class="twinkles">${twinkles(W, H)}</g>`,
    delante: (W, H, sc) => `<g class="shoots">${shootingStar(W * .8, H * .1, .9 * sc, -2)}${shootingStar(W * .34, H * .42, .8 * sc, -7)}</g>
    <g class="clouds">${cloud(0, H * .03, 1 * sc)}${cloud(1, H * .5, .7 * sc)}${cloud(2, H * .9, 1 * sc)}</g>`,
    ruta: (a, b) => {
      const alto = Math.min(240, Math.hypot(b.x - a.x, b.y - a.y) * .2);
      return [a, { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) + Math.abs(a.y - b.y) / 2 - alto }, b];
    }
  }
};
const ESC = ESCENAS[T.escena] || ESCENAS.mar;

function ribbon(id, label, sub, done, aria) {
  const { w, h } = LOCAL.label;
  const hw = w / 2, k = layout.labelScale || 1;
  const pos = labelPos(place(id));
  return `<g class="plq${done ? ' done' : ''}${id === TREASURE ? ' tr' : ''}" data-id="${esc(id)}" role="button" tabindex="-1" aria-hidden="true" transform="translate(${pos.x} ${pos.y}) scale(${k}) translate(0 ${-h / 2})">
    <path d="M${-hw - 26} 8L${-hw + 6} 8L${-hw + 6} ${h - 6}L${-hw - 26} ${h - 6}L${-hw - 12} ${(h + 2) / 2}Z" class="rb-end"/>
    <path d="M${hw + 26} 8L${hw - 6} 8L${hw - 6} ${h - 6}L${hw + 26} ${h - 6}L${hw + 12} ${(h + 2) / 2}Z" class="rb-end"/>
    <rect x="${-hw}" y="0" width="${w}" height="${h}" rx="20" class="rb"/>
    <rect x="${-hw + 7}" y="7" width="${w - 14}" height="${h - 14}" rx="14" class="rb-in"/>
    <text x="0" y="45" text-anchor="middle" class="plt"${label.length > 15 ? ` textLength="${w - 34}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(label)}</text>
    <text x="0" y="80" text-anchor="middle" class="pls">${esc(sub)}</text></g>`;
}

function islandGroup(id) {
  const isTreasure = id === TREASURE;
  const isl = isTreasure ? null : C.byId[id];
  const p = place(id);
  if (!p || (!isTreasure && !isl)) return '';
  const st = isTreasure ? null : islandStats(isl, save.progress);
  const done = !!st && st.won === st.total && st.total > 0;
  let flags = '';
  if (!isTreasure) {
    isl.zones.forEach((z, i) => {
      const lv = isl.levels.filter(l => l.zone === z.id);
      if (!lv.some(l => save.progress[l.id]?.stars)) return;
      const zdone = lv.every(l => save.progress[l.id]?.stars);
      const [fx, fy] = LOCAL.flags[i % LOCAL.flags.length];
      flags += `<g class="cflag" transform="translate(${fx} ${fy})"><path d="M0 4V-70" stroke="#4a2a12" stroke-width="6" stroke-linecap="round"/><circle cy="-72" r="5" fill="#ffcf3a"/><path class="flagw" d="M3 -68H48L38 -55L48 -42H3Z" fill="${zdone ? '#ffcf3a' : esc(isl.color)}" stroke="#4a2a12" stroke-width="2.5"/></g>`;
    });
    if (done) flags += `<g transform="translate(0 ${LOCAL.medal.y})"><circle r="70" fill="url(#mglow)" class="shine"/><circle r="40" fill="#fff6c8" stroke="#e0a400" stroke-width="5"/><text y="17" text-anchor="middle" font-size="48">${esc(C.treasure.medals[id]?.emoji || '🏅')}</text></g>`;
  }
  const pieces = Object.values(save.progress).filter(x => x.won).length;
  const label = isTreasure ? T.treasurePlace : (isl.short || isl.name);
  const sub = isTreasure ? `${T.coinEmoji} ${pieces} ${pieces === 1 ? 'pieza' : 'piezas'}` : `🏆 ${st.won}/${st.total}`;
  const aria = isTreasure ? `${T.treasurePlace}: tus trofeos, medallas y amigos` : `${isl.name}: ${st.won} de ${st.total} niveles conquistados`;
  // Zona táctil: la general o la de su ficha (hit, en píxeles del mapa desde el centro de la isla)
  const hit = p.hit ? { x: p.hit[0] / p.s, y: p.hit[1] / p.s, w: p.hit[2] / p.s, h: p.hit[3] / p.s } : LOCAL.hit;
  labels.push(ribbon(id, label, sub, done));
  return `<g class="isle${done ? ' done' : ''}${isTreasure ? ' tr' : ''}" data-id="${esc(id)}" tabindex="0" role="button" aria-label="${esc(aria)}" transform="translate(${p.x} ${p.y}) scale(${p.s})">
    <rect class="hit" x="${hit.x}" y="${hit.y}" width="${hit.w}" height="${hit.h}" rx="60"/>
    <ellipse class="here-ring" cx="0" cy="40" rx="250" ry="170"/>
    ${flags}</g>`;
}

export function renderMap(container, onOpen) {
  onOpenCb = onOpen;
  layout = pickLayout(container);
  lastKind = layout.image;
  const { w: W, h: H } = layout;
  const ids = [TREASURE, ...C.islands.map(i => i.id)].filter(place);
  const sc = W / 1200;
  labels = []; movido = {}; despeja = {};
  const isles = ids.map(islandGroup).join('');
  const debug = /[?&]mapa\b/.test(location.search);
  const dbg = debug ? ids.map(id => { const a = anchor(id); return `<g opacity=".55" transform="translate(${a.x} ${a.y})">${shipMarkup()}</g><circle cx="${a.x}" cy="${a.y}" r="10" fill="red"/>`; }).join('') : '';
  container.innerHTML = `<svg id="mapsvg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="group" aria-label="${T.map}">
    <defs>
      <linearGradient id="hullG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8743c"/><stop offset="1" stop-color="#6e3d17"/></linearGradient>
      <linearGradient id="sailG" x1="0" x2="1"><stop offset="0" stop-color="#fffdf3"/><stop offset=".7" stop-color="#f6ead0"/><stop offset="1" stop-color="#e2d0a6"/></linearGradient>
      <radialGradient id="shipglow"><stop offset="0" stop-color="#9ff3ff" stop-opacity=".45"/><stop offset="1" stop-color="#9ff3ff" stop-opacity="0"/></radialGradient>
      <linearGradient id="tailG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff8d6"/><stop offset="1" stop-color="#fff8d6" stop-opacity="0"/></linearGradient>
      <radialGradient id="mglow"><stop offset="0" stop-color="#fff3a0" stop-opacity=".95"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="${ESC.fondo}"/>
    <image href="${esc(layout.image)}" width="${W}" height="${H}" preserveAspectRatio="none"/>
    ${ESC.detras(W, H)}
    ${isles}
    <g id="wake"></g>
    ${dbg}
    <g class="labels">${labels.join('')}</g>
    <g id="ship" pointer-events="none">${shipMarkup()}</g>
    ${layout.tapa ? `<clipPath id="tapaC"><path d="M${layout.tapa.map(p => p.join(' ')).join('L')}Z"/></clipPath><image href="${esc(layout.image)}" width="${W}" height="${H}" preserveAspectRatio="none" clip-path="url(#tapaC)" pointer-events="none"/>` : ''}
    ${ESC.delante(W, H, sc)}
  </svg>`;
  svgEl = container.querySelector('svg');
  svgEl.style.setProperty('--W', `${W}px`);
  shipEl = svgEl.querySelector('#ship');
  new Image().src = shipImg(-1); // que esté lista al girar
  wakeG = svgEl.querySelector('#wake');
  if (!place(save.ship)) save.ship = TREASURE;
  shipPos = anchor(save.ship);
  placeShip(shipPos.x, shipPos.y, shipDir(save.ship));
  if (debug) svgEl.classList.add('debug');
  svgEl.querySelectorAll('.isle, .plq').forEach(g => {
    if (g.dataset.id === save.ship) g.classList.add('here');
    const go = () => travel(g.dataset.id);
    g.addEventListener('click', go);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  requestAnimationFrame(() => requestAnimationFrame(fitLabels));
  roObs?.disconnect();
  roObs = new ResizeObserver(() => { if (!sailing && container.isConnected && pickLayout(container).image !== lastKind) renderMap(container, onOpenCb); else fitLabels(); });
  roObs.observe(container);
}

// Los carteles que quedan bajo las barras de arriba y abajo, o cortados por los lados (pantallas muy alargadas o muy anchas),
// se desplazan lo justo para verse enteros
function fitLabels() {
  if (!svgEl || !svgEl.isConnected) return;
  const m = svgEl.getScreenCTM(); if (!m || !m.a) return;
  const sv = svgEl.getBoundingClientRect(), gap = 8;
  const top = document.querySelector('.hud-top'), bot = document.querySelector('.hud-bot');
  const minY = Math.max(sv.top, top ? top.getBoundingClientRect().bottom : sv.top) + gap;
  const maxY = Math.min(sv.bottom, bot ? bot.getBoundingClientRect().top : sv.bottom) - gap;
  const minX = Math.max(sv.left, 0) + gap, maxX = Math.min(sv.right, innerWidth) - gap;
  svgEl.querySelectorAll('.plq').forEach(g => {
    if (!g.dataset.tf) g.dataset.tf = g.getAttribute('transform');
    g.setAttribute('transform', g.dataset.tf);
    const r = g.getBoundingClientRect();
    let dx = 0, dy = 0;
    if (r.top < minY) dy = minY - r.top; else if (r.bottom > maxY) dy = Math.max(maxY - r.bottom, minY - r.top);
    if (r.left < minX) dx = minX - r.left; else if (r.right > maxX) dx = maxX - r.right;
    movido[g.dataset.id] = [dx / m.a, dy / m.d];
    if (dx || dy) g.setAttribute('transform', `translate(${dx / m.a} ${dy / m.d}) ${g.dataset.tf}`);
  });
  if (sailing) return;
  // El transporte tampoco se queda debajo de las barras
  const w = layout.shipWidth || 200, hgt = w * (C.manifest.map.shipRatio || 1);
  despeja = {};
  for (const id of Object.keys(layout.islands)) {
    const a = muelle(id), X = x => x * m.a + m.e, Y = y => y * m.d + m.f;
    const r = { left: X(a.x - w / 2), right: X(a.x + w / 2), top: Y(a.y - hgt + w * .06), bottom: Y(a.y + w * .06) };
    const tapa = [...document.querySelectorAll('.hello,.gearbtn,.hud-bot > *')].map(e => e.getBoundingClientRect())
      .filter(b => Math.min(b.right, r.right) - Math.max(b.left, r.left) > 4 && Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top) > 4);
    let dy = 0;
    for (const b of tapa) dy = b.top < innerHeight / 2 ? Math.max(dy, b.bottom + 4 - r.top) : Math.min(dy, b.top - 4 - r.bottom);
    if (dy) despeja[id] = [0, dy / m.d];
  }
  shipPos = anchor(save.ship); placeShip(shipPos.x, shipPos.y, shipDir(save.ship));
}

const shipScale = () => (layout.shipWidth || 200) / 130;
function shipDir(id) { const p = place(id) || center(); if (p.dock === 'cartel') return 1; return anchor(id).x >= p.x ? -1 : 1; }
function placeShip(x, y, dir) {
  shipEl.setAttribute('transform', `translate(${x} ${y}) scale(${dir} 1)`);
  const im = shipEl.querySelector('image'), src = shipImg(dir);
  if (im && im.getAttribute('href') !== src) im.setAttribute('href', src);
}

function wake(x, y) {
  const s = shipScale();
  const c = document.createElementNS(NS, 'ellipse');
  c.setAttribute('cx', x); c.setAttribute('cy', y - 4 * s);
  c.setAttribute('rx', 10 * s); c.setAttribute('ry', 5 * s);
  c.setAttribute('class', 'wake-p');
  wakeG.append(c);
  setTimeout(() => c.remove(), 1500);
}

// ---------- Rutas por el mar ----------
// manifest → map.layouts.*.water: rejilla de casillas donde cabe el casco (la genera tools/map-water.py) o, si el transporte va por tierra, la carretera (tools/authoring/carretera5.py).
const waterCache = new WeakMap();
function water() {
  const w = layout.water;
  if (!w) return null;
  if (waterCache.has(w)) return waterCache.get(w);
  const bytes = Uint8Array.from(atob(w.bits), c => c.charCodeAt(0));
  const free = new Uint8Array(w.cols * w.rows);
  for (let i = 0; i < free.length; i++) free[i] = (bytes[i >> 3] >> (7 - (i & 7))) & 1;
  const g = { cell: w.cell, cols: w.cols, rows: w.rows, free };
  waterCache.set(w, g);
  return g;
}

function seaRoute(a, b) {
  const g = water();
  if (!g) return ESC.ruta(a, b);
  const { cell, cols, rows, free } = g;
  const idx = p => Math.min(rows - 1, Math.max(0, Math.floor(p.y / cell))) * cols + Math.min(cols - 1, Math.max(0, Math.floor(p.x / cell)));
  const ctr = i => ({ x: (i % cols + .5) * cell, y: (Math.floor(i / cols) + .5) * cell });
  const nearest = p => {   // casilla navegable más cercana (el atraque está en la playa, fuera de la rejilla)
    const s = idx(p);
    if (free[s]) return s;
    let best = -1, bd = Infinity;
    for (let i = 0; i < free.length; i++) if (free[i]) { const c = ctr(i), d = (c.x - p.x) ** 2 + (c.y - p.y) ** 2; if (d < bd) { bd = d; best = i; } }
    return best;
  };
  const s = nearest(a), t = nearest(b);
  if (s < 0 || t < 0) return [a, b];
  // A* con 8 vecinos
  const cost = new Float32Array(free.length).fill(Infinity), came = new Int32Array(free.length).fill(-1);
  const heap = [[0, s]];
  const push = it => { heap.push(it); let i = heap.length - 1; while (i) { const j = (i - 1) >> 1; if (heap[j][0] <= heap[i][0]) break; [heap[i], heap[j]] = [heap[j], heap[i]]; i = j; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[i], heap[m]] = [heap[m], heap[i]]; i = m; } } return top; };
  const tc = t % cols, tr = Math.floor(t / cols);
  cost[s] = 0;
  while (heap.length) {
    const [, cur] = pop();
    if (cur === t) break;
    const c = cur % cols, r = Math.floor(cur / cols);
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
      const n = nr * cols + nc;
      if (!free[n] || (dr && dc && (!free[r * cols + nc] || !free[nr * cols + c]))) continue;
      const nc2 = cost[cur] + (dr && dc ? 1.4142 : 1);
      if (nc2 < cost[n]) { cost[n] = nc2; came[n] = cur; push([nc2 + Math.hypot(nr - tr, nc - tc), n]); }
    }
  }
  if (s !== t && came[t] < 0) return [a, b];
  const cells = [];
  for (let i = t; i >= 0; i = i === s ? -1 : came[i]) cells.push(i);
  cells.reverse();
  // Tensar la cuerda: quedarse con los puntos que se ven en línea recta por el agua
  const pts = cells.map(ctr);
  const clear = (p, q) => {
    const n = Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / (cell / 3));
    for (let k = 1; k < n; k++) if (!free[idx({ x: p.x + (q.x - p.x) * k / n, y: p.y + (q.y - p.y) * k / n })]) return false;
    return true;
  };
  const out = [pts[0]];
  for (let i = 0; i < pts.length - 1;) {
    let j = pts.length - 1;
    while (j > i + 1 && !clear(pts[i], pts[j])) j--;
    out.push(pts[j]); i = j;
  }
  return [a, ...out, b];
}

// Curva suave que pasa por todos los puntos (Catmull-Rom)
function smoothPath(pts) {
  if (pts.length < 3) return `M${pts[0].x} ${pts[0].y}L${pts[pts.length - 1].x} ${pts[pts.length - 1].y}`;
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += `C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function travel(id) {
  if (sailing) return;
  sfx('tap');
  if (id === save.ship) return onOpenCb(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const a = shipPos, b = anchor(id);
  const finish = () => {
    sailing = false; shipPos = b; save.ship = id; persist();
    placeShip(b.x, b.y, shipDir(id));
    svgEl.querySelectorAll('.isle').forEach(g => g.classList.toggle('here', g.dataset.id === id));
    onOpenCb(id);
  };
  if (reduce) return finish();
  sailing = true; sfx('sail');
  const path = document.createElementNS(NS, 'path');
  path.setAttribute('d', smoothPath(seaRoute(a, b)));
  const total = path.getTotalLength();
  const dur = Math.min(4200, 900 + total * 1.1 * 1200 / layout.w);
  const t0 = performance.now();
  let lastW = 0, dir = path.getPointAtLength(Math.min(total, 60)).x >= a.x ? 1 : -1;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const step = now => {
    const t = Math.min(1, (now - t0) / dur);
    const d = total * ease(t);
    const p = path.getPointAtLength(d), q = path.getPointAtLength(Math.min(total, d + 2));
    if (Math.abs(q.x - p.x) >= (ESC.giro || 0) * 2) dir = q.x >= p.x ? 1 : -1; // (en una carretera casi vertical no se gira a cada curva)
    placeShip(p.x, p.y, dir);
    if (now - lastW > 60) { wake(p.x - dir * (layout.shipWidth || 200) * .42, p.y); lastW = now; }
    if (t < 1) requestAnimationFrame(step); else setTimeout(finish, 180);
  };
  requestAnimationFrame(step);
}
