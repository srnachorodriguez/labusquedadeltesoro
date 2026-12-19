// Dibuja el pirata del niño a partir de avatar.json y comprueba piezas bloqueadas.
import { C } from './content.js';
import { save } from './store.js';

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ch = s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f)));
  return '#' + [16, 8, 0].map(s => ch(s).toString(16).padStart(2, '0')).join('');
}
const color = (kind, id) => (C.avatar.colors[kind].find(c => c.id === id) || C.avatar.colors[kind][0]).c;
const part = (layer, id) => C.avatar.layers[layer].find(p => p.id === id) || C.avatar.layers[layer][0];

export function avatarSvg(cfg = save.profile?.avatar, { bg = false } = {}) {
  cfg = { ...C.avatar.default, ...(cfg || {}) };
  const skin = color('skin', cfg.skin), hair = color('hair', cfg.hairColor), cloth = color('cloth', cfg.cloth);
  const map = { skin, skinD: shade(skin, .85), hair, hairD: shade(hair, .8), cloth, clothD: shade(cloth, .75) };
  const fill = s => (s || '').replace(/\{(\w+)\}/g, (_, k) => map[k] || '#000');
  const hr = part('hair', cfg.hair);
  const svg = [
    bg ? `<circle cx="100" cy="100" r="100" fill="#9fdcff"/>` : '',
    fill(hr.back),
    fill(part('outfit', cfg.outfit).svg),
    `<rect x="88" y="128" width="24" height="26" rx="8" fill="${map.skinD}"/>`,
    `<circle cx="52" cy="96" r="10" fill="${skin}"/><circle cx="148" cy="96" r="10" fill="${skin}"/>`,
    `<circle cx="100" cy="92" r="48" fill="${skin}"/>`,
    fill(part('face', cfg.face).svg),
    fill(hr.front),
    fill(part('hat', cfg.hat).svg),
    fill(part('acc', cfg.acc).svg)
  ].join('');
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${svg}</svg>`;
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

/** Piezas que se acaban de desbloquear y aún no se han anunciado */
export function newUnlocks() {
  const out = [];
  for (const [layer, items] of Object.entries(C.avatar.layers)) {
    for (const it of items) {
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
  return `<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${mascot(id).svg}</svg>`;
}
export const mascotName = () => save.profile?.mascot?.name || mascot().name;

export function phrase(kind) {
  const list = C.mascotPhrases[kind] || [''];
  const p = list[Math.floor(Math.random() * list.length)];
  return p.replace(/\{name\}/g, save.profile?.name || 'grumete');
}
