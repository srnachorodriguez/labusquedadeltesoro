// Carga del contenido desde JSON (content/). La interfaz no conoce ninguna pregunta concreta.
import { shuffle, hash } from './util.js';
import { generate } from './generators.js';
import { T } from './tema.js';
import './generators5.js';
import './generators6.js';
import { save, persist } from './store.js';

export const C = { manifest: null, islands: [], byId: {}, levels: {}, mascots: [], avatar: null, treasure: null };

async function json(path) {
  const r = await fetch(path);
  if (!r.ok) throw new Error(`No se pudo cargar ${path}`);
  return r.json();
}

export async function loadContent() {
  const m = await json('content/manifest.json');
  C.manifest = m;
  const [mascots, avatar, treasure, ...islands] = await Promise.all([
    json(m.mascots), json(m.avatar), json(m.treasure),
    ...m.islands.map(i => json(i.file).then(d => ({ ...d, bg: i.bg, bgH: i.bgH })).catch(e => { console.error(e); return null; }))
  ]);
  C.mascots = mascots.mascots;
  C.mascotPhrases = mascots.phrases;
  C.avatar = avatar;
  C.treasure = treasure;
  C.islands = islands.filter(Boolean);
  for (const isl of C.islands) {
    C.byId[isl.id] = isl;
    isl.levels.forEach((l, i) => { l.island = isl.id; l.index = i; C.levels[l.id] = l; });
  }
  return C;
}

export const zoneOf = (isl, zid) => isl.zones.find(z => z.id === zid);

/** Pieza del tesoro que da un nivel. Si el nivel no la fija, se elige de forma estable por su id. */
export function pieceFor(level) {
  const list = C.treasure.pieces;
  if (level.piece) return list.find(p => p.id === level.piece) || list[0];
  const isl = C.byId[level.island];
  const pool = list.filter(p => !p.island || p.island === level.island);
  // reparte en orden dentro de la isla para que no se repitan mientras haya piezas
  const own = pool.filter(p => p.island === level.island);
  if (own.length && level.index < own.length) return own[level.index];
  return pool[parseInt(hash(level.id), 16) % pool.length] || list[0];
}

/** Construye las preguntas de una partida: mezcla las del banco y las generadas. */
export function buildRound(level) {
  const count = level.count ?? 8;
  let pool = (level.items || []).filter(it => !(T.sinVoz && it.listen)); // sin voces grabadas no se puede preguntar por lo que se oye
  for (const g of level.gen || []) pool.push(...generate(g));
  if (level.keepOrder) return pool.slice(0, count);
  pool = shuffle(pool);
  // Evita repetir el mismo enunciado+respuesta en una partida
  const seen = new Set(), out = [];
  for (const it of pool) {
    const k = (it.q || '') + '|' + (it.show || '') + '|' + JSON.stringify(it.a ?? it.p);
    if (seen.has(k)) continue;
    seen.add(k); out.push(it);
    if (out.length >= count) break;
  }
  // Si el nivel tiene ejercicios de tocar y mover, siempre sale al menos uno
  if (!out.some(enMano)) { const it = pool.find(enMano); if (it) out[Math.floor(Math.random() * out.length)] = it; }
  return out;
}
const enMano = it => ['sort', 'setclock', 'pay', 'paint', 'tap'].includes(it.t);

export function islandStats(isl, progress) {
  const total = isl.levels.length;
  let won = 0, stars = 0;
  for (const l of isl.levels) { const p = progress[l.id]; if (p?.stars) { won++; stars += p.stars; } }
  return { total, won, stars, maxStars: total * 3, pct: total ? Math.round((won / total) * 100) : 0 };
}

export function globalStats(progress) {
  let total = 0, won = 0, stars = 0;
  for (const isl of C.islands) { const s = islandStats(isl, progress); total += s.total; won += s.won; stars += s.stars; }
  return { total, won, stars, pct: total ? Math.round((won / total) * 100) : 0 };
}

/**
 * Cuando una versión nueva cambia el orden de los niveles (manifest.orden), nadie pierde lo que tenía abierto:
 * se apuntan los niveles que en el orden de antes iban justo detrás de uno superado («tras»; vacío, el primero de la isla).
 */
export function ponAlDia() {
  const { orden } = C.manifest;
  if (!orden || save.orden === orden) return;
  const antes = Object.keys(save.progress).length ? Object.values(C.levels).filter(l => l.tras === '' || (l.tras && save.progress[l.tras]?.stars)).map(l => l.id) : [];
  save.abiertos = [...new Set([...(save.abiertos || []), ...antes])];
  save.orden = orden;
  persist(true);
}

/** Un nivel está abierto si es el primero de su isla o el anterior está superado. */
export function isUnlocked(level, progress) {
  if (level.index === 0) return true;
  if (progress[level.id]?.stars || save.abiertos?.includes(level.id)) return true;
  const prev = C.byId[level.island].levels[level.index - 1];
  return (progress[prev.id]?.stars || 0) >= 1;
}
