// Pirata del niño (galería de ilustraciones de avatar.json), premios y mascotas.
import { C } from './content.js';
import { save } from './store.js';
import { T } from './tema.js';

const pick = (list, id) => C.avatar[list].find(x => x.id === id) || C.avatar[list][0];
export const avatarCfg = (cfg = save.profile?.avatar) => {
  const c = { ...C.avatar.default, ...(cfg || {}) };
  return { pirate: pick('pirates', c.pirate).id, frame: pick('frames', c.frame).id, pet: pick('pets', c.pet).id };
};
/** Dibujo del transporte del mapa. Si su nombre lleva {personaje}, va montado el que ha elegido el niño. */
/** Imagen del transporte. dir: -1 si va hacia la izquierda; algún personaje lleva entonces otro dibujo (manifest: map.shipLeft). */
export const shipImg = (dir = 1) => (dir < 0 && C.manifest.map.shipLeft?.[avatarCfg().pirate]) || (C.manifest.map.ship || '').replace('{personaje}', avatarCfg().pirate);
const esc = s => String(s).replace(/"/g, '&quot;');

/** Retrato redondo (cara + marco de premio + compañero). Ocupa todo su contenedor. */
export function avatarSvg(cfg, { pet = true } = {}) {
  const c = avatarCfg(cfg);
  const p = pick('pirates', c.pirate), f = pick('frames', c.frame), q = pick('pets', c.pet);
  return `<span class="pav${f.img ? ' framed' : ''}"><img class="pav-face" src="${esc(p.face)}" alt="" draggable="false">` +
    (f.img ? `<img class="pav-frame" src="${esc(f.img)}" alt="" draggable="false">` : '') +
    (pet && q.img ? `<img class="pav-pet pet-${q.id}" src="${esc(q.img)}" alt="" draggable="false">` : '') + '</span>';
}

/** Pirata de cuerpo entero con su compañero. El loro se posa en el hombro: cada pirata trae en avatar.json
 *  el tamaño de su imagen y el punto del hombro, y la caja .pfull tiene justo la forma de la imagen.
 *  En los demás cursos, los compañeros que se posan llevan sus medidas en avatar.json («posa») y miran hacia la izquierda:
 *  en el hombro izquierdo del dibujo se les da la vuelta para que miren a la cara. Al hombro solo van los pájaros y los bichitos.
 *  Los demás llevan «sitio» (en % de la imagen): {w, right, bottom} si se sientan en el suelo, a su lado; {w, right, top} si flotan. */
const LORO = { w: .27, ratio: 324 / 300, footX: .4, footY: .88 }; // dónde tiene las patas el loro dentro de su imagen
export function pirateFull(cfg) {
  const c = avatarCfg(cfg);
  const p = pick('pirates', c.pirate), q = pick('pets', c.pet);
  const [iw, ih] = p.size || [440, 740], [sx, sy] = p.shoulder || [110, 300];
  let petStyle = q.sitio ? ` style="${Object.entries(q.sitio).map(([k, v]) => `${k === 'w' ? 'width' : k}:${v}%`).join(';')}"` : '';
  const L = !q.sitio && (q.posa || (q.id === 'loro' && LORO));
  if (L) {
    const pw = L.w * iw, ph = pw * L.ratio, gira = q.posa && sx < iw / 2, footX = gira ? 1 - L.footX : L.footX;
    petStyle = ` style="width:${L.w * 100}%;left:${((sx - footX * pw) / iw * 100).toFixed(2)}%;top:${((sy - L.footY * ph) / ih * 100).toFixed(2)}%${gira ? ';transform:scaleX(-1)' : ''}"`;
  }
  return `<span class="pfull" style="aspect-ratio:${iw}/${ih}"><img class="pf-body" src="${esc(p.img)}" alt="" draggable="false">` +
    (q.img ? `<img class="pf-pet pet-${q.id}"${petStyle} src="${esc(q.img)}" alt="" draggable="false">` : '') + '</span>';
}

export function trophiesCount() { return Object.values(save.progress).filter(p => p.won).length; }

/** Devuelve null si la pieza está libre, o un texto que explica cómo conseguirla. */
export function lockReason(item) {
  const u = item.unlock;
  if (!u) return null;
  if (u.medal && !save.medals[u.medal]) {
    const isl = C.byId[u.medal];
    return `Conquista ${isl ? isl.name : T.aPlace}`;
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
  return p.replace(/\{name\}/g, save.profile?.name || T.kidDefault);
}
