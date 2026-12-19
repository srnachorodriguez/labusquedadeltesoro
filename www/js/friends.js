// Códigos de tesoro sin servidor: se codifica el resumen del tesoro y el aspecto del pirata
// en 15 caracteres. Ningún dato sale del dispositivo salvo que el niño enseñe su código.
import { C } from './content.js';
import { save } from './store.js';

const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const MEDAL_ORDER = ['lengua', 'mates', 'ciencias', 'ingles'];
const AV = [['skin', 'colors.skin', 3], ['hair', 'layers.hair', 3], ['hairColor', 'colors.hair', 3], ['face', 'layers.face', 3], ['hat', 'layers.hat', 4], ['outfit', 'layers.outfit', 3], ['cloth', 'colors.cloth', 3], ['acc', 'layers.acc', 4]];
const listOf = path => path.split('.').reduce((o, k) => o[k], C.avatar);

export function treasureValue(progress = save.progress, medals = save.medals) {
  let v = 0;
  for (const p of Object.values(progress)) {
    if (!p.won || !p.piece) continue;
    const piece = C.treasure.pieces.find(x => x.id === p.piece);
    v += (piece?.value || 10) * (p.stars || 1);
  }
  for (const id of Object.keys(medals)) v += C.treasure.medals[id]?.bonus || 0;
  return v;
}

export function mySummary() {
  const won = Object.values(save.progress).filter(p => p.won);
  return {
    trophies: won.length,
    stars: won.reduce((s, p) => s + (p.stars || 0), 0),
    value: treasureValue(),
    medals: MEDAL_ORDER.filter(m => save.medals[m]),
    avatar: { ...C.avatar.default, ...(save.profile?.avatar || {}) }
  };
}

const checksum = n => Number((n * 2654435761n) >> 13n & 127n) ^ Number(n % 127n);

export function encode(s = mySummary()) {
  let n = 1n; // versión
  const push = (val, bits) => { n = (n << BigInt(bits)) | BigInt(Math.max(0, Math.min(val, 2 ** bits - 1))); };
  push(s.trophies, 8); push(s.stars, 10); push(s.value, 16);
  push(MEDAL_ORDER.reduce((m, id, i) => m | (s.medals.includes(id) ? 1 << i : 0), 0), 4);
  for (const [key, path, bits] of AV) push(Math.max(0, listOf(path).findIndex(x => x.id === s.avatar[key])), bits);
  const body = n;
  n = (n << 7n) | BigInt(checksum(body));
  let out = '';
  for (let i = 0; i < 15; i++) { out = ABC[Number(n & 31n)] + out; n >>= 5n; }
  return `${out.slice(0, 5)}-${out.slice(5, 10)}-${out.slice(10)}`;
}

export function decode(code) {
  const clean = String(code).toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1').replace(/U/g, 'V');
  if (clean.length !== 15) return null;
  let n = 0n;
  for (const ch of clean) { const v = ABC.indexOf(ch); if (v < 0) return null; n = (n << 5n) | BigInt(v); }
  const sum = Number(n & 127n); n >>= 7n;
  if (checksum(n) !== sum) return null;
  const pop = bits => { const v = Number(n & ((1n << BigInt(bits)) - 1n)); n >>= BigInt(bits); return v; };
  const avatar = {};
  for (const [key, path, bits] of [...AV].reverse()) { const list = listOf(path); avatar[key] = (list[pop(bits)] || list[0]).id; }
  const mbits = pop(4);
  const value = pop(16), stars = pop(10), trophies = pop(8);
  if (n !== 1n) return null;
  return { trophies, stars, value, medals: MEDAL_ORDER.filter((_, i) => mbits & (1 << i)), avatar };
}
