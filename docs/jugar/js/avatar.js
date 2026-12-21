// Pirata del niño (galería de ilustraciones de avatar.json), premios y mascotas.
import { C } from './content.js';
import { save } from './store.js';

const pick = (list, id) => C.avatar[list].find(x => x.id === id) || C.avatar[list][0];
export const avatarCfg = (cfg = save.profile?.avatar) => {
  const c = { ...C.avatar.default, ...(cfg || {}) };
  return { pirate: pick('pirates', c.pirate).id, frame: pick('frames', c.frame).id, pet: pick('pets', c.pet).id };
};
const esc = s => String(s).replace(/"/g, '&quot;');

/** Retrato redondo (cara + marco de premio + compañero). Ocupa todo su contenedor. */
export function avatarSvg(cfg, { pet = true } = {}) {
  const c = avatarCfg(cfg);
  const p = pick('pirates', c.pirate), f = pick('frames', c.frame), q = pick('pets', c.pet);
  return `<span class="pav${f.img ? ' framed' : ''}"><img class="pav-face" src="${esc(p.face)}" alt="" draggable="false">` +
    (f.img ? `<img class="pav-frame" src="${esc(f.img)}" alt="" draggable="false">` : '') +
    (pet && q.img ? `<img class="pav-pet pet-${q.id}" src="${esc(q.img)}" alt="" draggable="false">` : '') + '</span>';
}

/** Pirata de cuerpo entero con su compañero al lado. */
export function pirateFull(cfg) {
  const c = avatarCfg(cfg);
  const p = pick('pirates', c.pirate), q = pick('pets', c.pet);
  return `<span class="pfull"><img class="pf-body" src="${esc(p.img)}" alt="" draggable="false">` +
    (q.img ? `<img class="pf-pet pet-${q.id}" src="${esc(q.img)}" alt="" draggable="false">` : '') + '</span>';
}

export function trophiesCount() { return Object.values(save.progress).filter(p => p.won).length; }

/** Devuelve null si la pieza está libre, o un texto que explica cómo conseguirla. */
export function lockReason(item) {
  const u = item.unlock;
  if (!u) return null;
  if (u.medal && !save.medals[u.medal]) {
    const isl = C.byId[u.medal];
    return `Conquista ${isl ? isl.name : 'una isla'}`;
  }
  if (u.trophies && trophiesCount() < u.trophies) return `Consigue ${u.trophies} trofeos`;
  return null;
}

/** Premios que se acaban de desbloquear y aún no se han anunciado */
export function newUnlocks() {
  const out = [];
  for (const layer of ['frames', 'pets']) {
    for (const it of C.avatar[layer]) {
      if (!it.unlock) continue;
      const key = `${layer}:${it.id}`;
      if (!lockReason(it) && !save.seenUnlocks.includes(key)) { save.seenUnlocks.push(key); out.push(it); }
    }
  }
  return out;
}

export function mascot(id = save.profile?.mascot?.id) {
  return C.mascots.find(m => m.id === id) || C.mascots[0];
}
export function mascotSvg(id) {
  const m = mascot(id);
  if (m.img) return `<img src="${m.img}" alt="" draggable="false">`;
  return `<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${m.svg}</svg>`;
}
export const mascotName = () => save.profile?.mascot?.name || mascot().name;

export function phrase(kind) {
  const list = C.mascotPhrases[kind] || [''];
  const p = list[Math.floor(Math.random() * list.length)];
  return p.replace(/\{name\}/g, save.profile?.name || 'grumete');
}
