// Mapa ilustrado: islas, rutas, olas, nubes, banderas y el barco pirata que navega.
import { C, islandStats } from './content.js';
import { save, persist } from './store.js';
import { sfx } from './audio.js';
import { esc } from './util.js';

const NS = 'http://www.w3.org/2000/svg';
const TREASURE = 'tesoro';

const base = (sand = '#ffd96e') => `
  <ellipse cx="0" cy="34" rx="178" ry="74" fill="#9fe3f7" opacity=".5"/>
  <ellipse cx="0" cy="26" rx="150" ry="54" fill="#e3ac3c"/>
  <ellipse cx="0" cy="18" rx="146" ry="48" fill="${sand}"/>`;
const palm = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M0 0Q-10 -58 14 -108" stroke="#8a5a2b" stroke-width="13" fill="none" stroke-linecap="round"/>
  <path d="M14 -108Q-22 -128 -54 -98Q-20 -114 14 -108Z" fill="#2fa84f"/><path d="M14 -108Q54 -130 80 -100Q46 -116 14 -108Z" fill="#2fa84f"/>
  <path d="M14 -108Q0 -144 -30 -148Q2 -132 14 -108Z" fill="#3fc163"/><path d="M14 -108Q36 -144 66 -144Q34 -130 14 -108Z" fill="#3fc163"/>
  <circle cx="10" cy="-100" r="7" fill="#7a4a20"/><circle cx="22" cy="-98" r="7" fill="#7a4a20"/></g>`;

const ART = {
  book: () => base() + palm(-95, 20, .8) + `
    <path d="M-40 10L-40 -70Q0 -60 6 -50Q12 -60 60 -70L60 10Q12 0 6 10Q0 0 -40 10Z" fill="#fff" stroke="#c9b48a" stroke-width="4"/>
    <path d="M6 -50V10" stroke="#c9b48a" stroke-width="4"/>
    <path d="M-30 -48H-6M-30 -34H-4M-30 -20H-8M16 -48H48M16 -34H44M16 -20H46" stroke="#9db4c8" stroke-width="4" stroke-linecap="round"/>
    <text x="-18" y="-52" font-family="Fredoka" font-weight="700" font-size="22" fill="#ff5b47">A</text>
    <text x="26" y="-52" font-family="Fredoka" font-weight="700" font-size="22" fill="#1f6fd1">b</text>
    <g transform="translate(88 0) rotate(20)"><rect x="-8" y="-80" width="16" height="70" rx="3" fill="#ffd23f"/><path d="M-8 -10L0 8L8 -10Z" fill="#f3c99a"/><path d="M-3 -1L0 8L3 -1Z" fill="#1b2a38"/><rect x="-8" y="-88" width="16" height="12" rx="3" fill="#ff8a9a"/></g>`,
  numbers: () => base() + `
    <path d="M-120 20Q-110 -40 -60 -60Q-20 -90 30 -70Q90 -60 120 20Z" fill="#a7a7b8"/>
    <path d="M-60 -60Q-20 -90 30 -70Q10 -60 -20 -40Z" fill="#c7c7d6"/>
    <rect x="-70" y="-30" width="44" height="44" rx="8" fill="#ff5b47"/><text x="-48" y="2" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="30" fill="#fff">1</text>
    <rect x="-22" y="-56" width="44" height="44" rx="8" fill="#1f6fd1"/><text x="0" y="-24" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="30" fill="#fff">2</text>
    <rect x="26" y="-30" width="44" height="44" rx="8" fill="#1f9e55"/><text x="48" y="2" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="30" fill="#fff">3</text>
    <text x="-6" y="-72" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="34" fill="#ffd23f" class="spark">+</text>
    <text x="90" y="-30" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="30" fill="#fff" class="spark">×</text>` + palm(110, 22, .6),
  jungle: () => base() + `
    <path d="M-110 20L-50 -90Q-26 -102 -2 -90L58 20Z" fill="#8a5a3c"/>
    <path d="M-30 -96Q-14 -98 -2 -90L58 20L-20 20Z" fill="#6c432c"/>
    <path d="M-50 -90Q-26 -102 -2 -90L-12 -70Q-20 -80 -26 -62Q-34 -80 -42 -72Z" fill="#ff5b47"/>
    <circle cx="-26" cy="-122" r="14" fill="#fff" opacity=".7" class="shine"/><circle cx="-10" cy="-148" r="18" fill="#fff" opacity=".5" class="shine"/>
    <circle cx="70" cy="-20" r="34" fill="#237f3f"/><circle cx="62" cy="-30" r="15" fill="#33a857"/>
    <circle cx="110" cy="0" r="26" fill="#2a9a4c"/><circle cx="-110" cy="-6" r="24" fill="#2a9a4c"/>
    <circle cx="-122" cy="8" r="6" fill="#ff8ac0"/><circle cx="96" cy="14" r="6" fill="#ffd23f"/>
    <path d="M30 6Q36 -4 44 6Q52 -4 58 6" stroke="#1b2a38" stroke-width="3" fill="none"/>`,
  tower: () => base() + `
    <rect x="-30" y="-120" width="60" height="140" fill="#d9a85b"/><rect x="-30" y="-120" width="60" height="140" fill="none" stroke="#a8783a" stroke-width="4"/>
    <path d="M-36 -120L0 -170L36 -120Z" fill="#5d6d7e"/><path d="M0 -170V-186" stroke="#5d6d7e" stroke-width="4"/>
    <circle cx="0" cy="-88" r="22" fill="#fff" stroke="#a8783a" stroke-width="4"/><path d="M0 -88V-102M0 -88L10 -82" stroke="#1b2a38" stroke-width="3" stroke-linecap="round"/>
    <rect x="-16" y="-50" width="12" height="20" rx="6" fill="#7a5524"/><rect x="4" y="-50" width="12" height="20" rx="6" fill="#7a5524"/>
    <g transform="translate(58 -10)"><rect x="0" y="-20" width="60" height="34" rx="6" fill="#e63b2e"/><rect x="6" y="-14" width="12" height="10" fill="#bfe9ff"/><rect x="24" y="-14" width="12" height="10" fill="#bfe9ff"/><rect x="42" y="-14" width="12" height="10" fill="#bfe9ff"/><circle cx="12" cy="16" r="6" fill="#1b2a38"/><circle cx="48" cy="16" r="6" fill="#1b2a38"/></g>
    <g transform="translate(-118 -40)"><path d="M0 0V60" stroke="#8a5a2b" stroke-width="5"/><g class="flagw"><rect x="2" y="0" width="46" height="30" fill="#1f3a93"/><path d="M2 0L48 30M48 0L2 30" stroke="#fff" stroke-width="6"/><path d="M2 0L48 30M48 0L2 30" stroke="#e63b2e" stroke-width="2"/><path d="M25 0V30M2 15H48" stroke="#fff" stroke-width="9"/><path d="M25 0V30M2 15H48" stroke="#e63b2e" stroke-width="5"/></g></g>`,
  treasure: () => base('#ffe08a') + palm(-80, 16, .75) + `
    <path d="M20 -8L60 22M60 -8L20 22" stroke="#e63b2e" stroke-width="8" stroke-linecap="round"/>
    <g transform="translate(-20 -40)">
      <ellipse cx="0" cy="-4" rx="56" ry="26" fill="#ffe27a" class="shine" opacity=".6"/>
      <rect x="-40" y="-10" width="80" height="44" rx="8" fill="#a0622d"/><rect x="-40" y="-10" width="80" height="10" fill="#7a4a20"/>
      <path d="M-40 -10Q0 -54 40 -10Z" fill="#c07a3a"/><rect x="-6" y="0" width="12" height="16" rx="3" fill="#f2c14e"/>
      <circle cx="-22" cy="-16" r="8" fill="#f2c14e"/><circle cx="0" cy="-22" r="8" fill="#ffd23f"/><circle cx="20" cy="-16" r="8" fill="#f2c14e"/>
      <path d="M-10 -34l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#fff" class="spark"/>
    </g>`,
  generic: isl => base() + palm(-40, 16, .8) + `<text x="40" y="-20" text-anchor="middle" font-size="70">${esc(isl.emoji || '🏝️')}</text>`
};

const SHIP = `<g class="bob">
  <path d="M-46 0H46L34 26H-34Z" fill="#8a4b22" stroke="#5c3015" stroke-width="3" stroke-linejoin="round"/>
  <path d="M-40 8H40" stroke="#c47a3c" stroke-width="4"/>
  <circle cx="-18" cy="14" r="4" fill="#3b2410"/><circle cx="0" cy="14" r="4" fill="#3b2410"/><circle cx="18" cy="14" r="4" fill="#3b2410"/>
  <path d="M0 0V-76" stroke="#5c3015" stroke-width="5"/>
  <path d="M4 -70Q40 -48 4 -12Z" fill="#fff8e6" stroke="#d8c8a0" stroke-width="2"/>
  <path d="M-4 -60Q-30 -42 -4 -16Z" fill="#fff" stroke="#d8c8a0" stroke-width="2"/>
  <g transform="translate(0 -76)"><path d="M0 0H26L20 7L26 14H0Z" fill="#1b2a38" class="flagw"/><circle cx="10" cy="7" r="3" fill="#fff"/></g>
</g>`;

let svgEl, shipEl, shipPos = null, sailing = false, bubbleG;

function anchor(id) {
  if (id === TREASURE) { const t = C.manifest.treasureIsland; return { x: t.x + 150, y: t.y + 70 }; }
  const isl = C.byId[id]; if (!isl) return anchor(TREASURE);
  const t = C.manifest.treasureIsland, x = isl.map.x, y = isl.map.y;
  // punto de atraque: hacia el centro del mapa, en el agua
  return { x: x + (t.x > x ? 200 : -200), y: y + 95 };
}

function cloud(cls, y, s) {
  return `<g class="cloud ${cls}" transform="translate(0 ${y})"><g transform="scale(${s})" fill="#fff" opacity=".85"><ellipse cx="60" cy="30" rx="50" ry="22"/><ellipse cx="100" cy="22" rx="38" ry="26"/><ellipse cx="135" cy="34" rx="34" ry="18"/></g></g>`;
}

function islandGroup(isl, isTreasure) {
  const st = isTreasure ? null : islandStats(isl, save.progress);
  const done = st && st.won === st.total && st.total > 0;
  const zones = isTreasure ? [] : isl.zones;
  const flagSpots = [[-120, -10], [120, -6], [-70, 30], [80, 34], [0, 40], [-140, 20]];
  let flags = '';
  if (!isTreasure) {
    zones.forEach((z, i) => {
      const lv = isl.levels.filter(l => l.zone === z.id);
      const zdone = lv.length && lv.every(l => save.progress[l.id]?.stars);
      const any = lv.some(l => save.progress[l.id]?.stars);
      if (!any) return;
      const [fx, fy] = flagSpots[i % flagSpots.length];
      flags += `<g transform="translate(${fx} ${fy})"><path d="M0 0V-44" stroke="#5c3015" stroke-width="4"/><path class="flagw" d="M2 -44H30L24 -36L30 -28H2Z" fill="${zdone ? '#f2c14e' : isl.color}"/></g>`;
    });
    if (done) flags += `<g transform="translate(0 -150)"><circle r="34" fill="#fff3b0" class="shine"/><text y="16" text-anchor="middle" font-size="46">${esc(C.treasure.medals[isl.id]?.emoji || '🏅')}</text></g>
      <g class="spark"><path d="M-150 -100l4 8 8 2-8 3-4 8-3-8-8-3 8-2z" fill="#fff"/></g><g class="spark" style="animation-delay:-1.2s"><path d="M150 -80l4 8 8 2-8 3-4 8-3-8-8-3 8-2z" fill="#fff"/></g>`;
  }
  const label = isTreasure ? 'Isla del Tesoro' : isl.short || isl.name;
  const sub = isTreasure ? `${Object.values(save.progress).filter(p => p.won).length} piezas` : `🏆 ${st.won}/${st.total}`;
  const art = (ART[isTreasure ? 'treasure' : isl.art] || ART.generic)(isl);
  const aria = isTreasure ? 'Isla del Tesoro: tus trofeos y medallas' : `${isl.name}: ${st.won} de ${st.total} niveles conquistados`;
  const { x, y } = isTreasure ? C.manifest.treasureIsland : isl.map;
  const scale = isTreasure ? .9 : 1.2;
  return `<g class="isle${done ? ' done' : ''}" data-id="${isTreasure ? TREASURE : esc(isl.id)}" tabindex="0" role="button" aria-label="${esc(aria)}" transform="translate(${x} ${y}) scale(${scale})">
    <rect class="hit" x="-180" y="-190" width="360" height="330"/>
    <g class="art">${art}${flags}</g>
    <rect x="-125" y="70" width="250" height="78" rx="22" class="plq"/>
    <text x="0" y="104" text-anchor="middle" class="plt">${esc(label)}</text>
    <text x="0" y="136" text-anchor="middle" class="pls">${esc(sub)}</text>
  </g>`;
}

export function renderMap(container, onOpen) {
  const t = C.manifest.treasureIsland;
  const routes = C.islands.map(i => { const a = anchor(i.id), b = anchor(TREASURE); return `M${a.x} ${a.y}Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + 60} ${b.x} ${b.y}`; }).join('');
  let waves = '';
  const W = [[80, 90], [420, 60], [700, 140], [880, 70], [60, 480], [930, 470], [380, 920], [640, 950], [150, 940], [860, 930], [500, 360], [300, 640], [700, 640], [480, 720]];
  for (const [x, y] of W) waves += `<path class="wave" d="M${x} ${y}q16-12 32 0t32 0"/>`;
  container.innerHTML = `<svg id="mapsvg" viewBox="0 0 1000 1000" role="group" aria-label="Mapa de las islas">
    <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sea3)"/><stop offset="1" stop-color="var(--sea2)"/></linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <rect width="1000" height="1000" fill="url(#sg)"/>
    <circle cx="${t.x}" cy="${t.y}" r="260" fill="url(#glow)"/>
    <g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".4">${waves}</g>
    <path d="${routes}" fill="none" stroke="#ffd56b" stroke-width="6" stroke-dasharray="4 16" stroke-linecap="round" opacity=".9"/>
    <g opacity=".9"><path d="M905 560q10-30 30-20q-8 20-30 20z" fill="#2c5f8a"/><path d="M80 600l10 4l4 10l4-10l10-4l-10-4l-4-10l-4 10z" fill="#ff9b7a"/></g>
    ${islandGroup(null, true)}
    ${C.islands.map(i => islandGroup(i, false)).join('')}
    <g id="bubbles"></g>
    <g id="ship">${SHIP}</g>
    ${cloud('c1', 40, 1)}${cloud('c2', 300, .7)}${cloud('c3', 820, .9)}
    <g class="spark" transform="translate(560 120)"><path d="M0 -10l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff"/></g>
  </svg>`;
  svgEl = container.querySelector('svg');
  shipEl = svgEl.querySelector('#ship');
  bubbleG = svgEl.querySelector('#bubbles');
  if (!C.byId[save.ship] && save.ship !== TREASURE) save.ship = TREASURE;
  shipPos = anchor(save.ship);
  placeShip(shipPos.x, shipPos.y, 1);
  svgEl.querySelectorAll('.isle').forEach(g => {
    if (g.dataset.id === save.ship) g.classList.add('here');
    const go = () => travel(g.dataset.id, onOpen);
    g.addEventListener('click', go);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
}

function placeShip(x, y, dir) {
  shipEl.setAttribute('transform', `translate(${x} ${y}) scale(${dir} 1)`);
}

function bubble(x, y) {
  const c = document.createElementNS(NS, 'circle');
  c.setAttribute('cx', x); c.setAttribute('cy', y + 20); c.setAttribute('r', 4 + Math.random() * 4);
  c.setAttribute('fill', '#fff'); c.setAttribute('opacity', '.8');
  c.setAttribute('class', 'bubble-p'); c.style.transformOrigin = `${x}px ${y + 20}px`;
  bubbleG.append(c);
  setTimeout(() => c.remove(), 1400);
}

function travel(id, onOpen) {
  if (sailing) return;
  sfx('tap');
  if (id === save.ship) return onOpen(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const a = shipPos, b = anchor(id);
  const finish = () => {
    sailing = false; shipPos = b; save.ship = id; persist();
    svgEl.querySelectorAll('.isle').forEach(g => g.classList.toggle('here', g.dataset.id === id));
    onOpen(id);
  };
  if (reduce) { placeShip(b.x, b.y, b.x >= a.x ? 1 : -1); return finish(); }
  sailing = true; sfx('sail');
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
  const cx = mx - dy / len * 90, cy = my + dx / len * 90; // curva suave
  const path = document.createElementNS(NS, 'path');
  path.setAttribute('d', `M${a.x} ${a.y}Q${cx} ${cy} ${b.x} ${b.y}`);
  const total = path.getTotalLength();
  const dur = Math.min(2200, 900 + total * 1.6);
  const t0 = performance.now();
  let lastB = 0;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const step = now => {
    const t = Math.min(1, (now - t0) / dur);
    const p = path.getPointAtLength(total * ease(t));
    const q = path.getPointAtLength(Math.min(total, total * ease(t) + 2));
    placeShip(p.x, p.y, q.x >= p.x ? 1 : -1);
    if (now - lastB > 70) { bubble(p.x - (q.x >= p.x ? 40 : -40), p.y); lastB = now; }
    if (t < 1) requestAnimationFrame(step); else setTimeout(finish, 200);
  };
  requestAnimationFrame(step);
}
