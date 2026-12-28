// Códigos de tesoro sin servidor: se codifica el resumen del tesoro y el aspecto del pirata
// en 15 caracteres. Ningún dato sale del dispositivo salvo que el niño enseñe su código.
import { C } from './content.js';
import { save, persist, CURSO } from './store.js';
import { avatarCfg } from './avatar.js';
import { T } from './tema.js';

const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
// Cada curso tiene sus propios códigos: otra versión, otra marca en el QR y otra suma de control,
// así un código de 2º no vale en 4º ni al revés (los tesoros de cursos distintos no se comparan).
// Todo eso está en la ficha del curso (tema-curso.js › codigo) y no puede cambiar en un curso ya publicado.
const { marca: QR, version, antiguas = [], sal: SALT, medallas: MEDAL_ORDER } = T.codigo;
const VERSION = BigInt(version), VERSIONES = [version, ...antiguas].map(BigInt);   // 2º: 1 y 2 · 4º: 3
export const QR_TAG = QR;
// Versión 2: el pirata ocupa 9 de los 26 bits reservados al aspecto (pirata 4, marco 3, compañero 2).
// Los códigos de la versión 1 (creador por piezas) se siguen leyendo, con el pirata por defecto.
const AV = [['pirate', 'pirates', 4], ['frame', 'frames', 3], ['pet', 'pets', 2]];
const AV_BITS = 26;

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
    avatar: avatarCfg()
  };
}

const checksum = n => (Number((n * 2654435761n) >> 13n & 127n) ^ Number(n % 127n)) ^ SALT;

export function encode(s = mySummary()) {
  let n = VERSION;
  const push = (val, bits) => { n = (n << BigInt(bits)) | BigInt(Math.max(0, Math.min(val, 2 ** bits - 1))); };
  push(s.trophies, 8); push(s.stars, 10); push(s.value, 16);
  push(MEDAL_ORDER.reduce((m, id, i) => m | (s.medals.includes(id) ? 1 << i : 0), 0), MEDAL_ORDER.length);
  let av = 0;
  for (const [key, list, bits] of AV) av = (av << bits) | Math.max(0, C.avatar[list].findIndex(x => x.id === s.avatar[key]));
  push(av, 9); push(s.tag ?? myTag(), AV_BITS - 9);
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
  const tag = pop(AV_BITS - 9); let av = pop(9);
  const mbits = pop(MEDAL_ORDER.length);
  const value = pop(16), stars = pop(10), trophies = pop(8);
  if (!VERSIONES.includes(n)) return null;
  const avatar = { ...C.avatar.default };
  if (n >= 2n) for (const [key, list, bits] of [...AV].reverse()) { avatar[key] = (C.avatar[list][av & (2 ** bits - 1)] || C.avatar[list][0]).id; av >>= bits; }
  return { trophies, stars, value, medals: MEDAL_ORDER.filter((_, i) => mbits & (1 << i)), avatar, tag };
}

// ---------- QR del tesoro ----------
// El QR lleva un identificador fijo de este móvil, el código de tesoro y el nombre, así que al
// escanear otra vez el QR de un amigo se actualiza su tesoro sin escribir nada.
export function myId() {
  if (!save.myId) { save.myId = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => ABC[b & 31]).join(''); persist(); }
  return save.myId;
}
// Huella de 17 bits del identificador, guardada en los bits libres del código escrito: así un
// código tecleado a mano también reconoce al amigo y no lo duplica. 0 = código antiguo sin huella.
export function tagOf(id) {
  if (!id) return 0;
  let h = 2166136261;
  for (const ch of String(id).toUpperCase()) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return (h % 131071) + 1;
}
export const myTag = () => tagOf(myId());
export const qrText = (name = save.profile?.name || '') => `${QR_TAG}:${myId()}:${encode()}:${encodeURIComponent(name.slice(0, 14))}`;

/** Busca un tesoro dentro de cualquier texto (mensaje de WhatsApp pegado, enlace, QR…). */
export function findFriend(text) {
  let t = String(text || '');
  try { t = decodeURIComponent(t); } catch {}
  const full = t.match(new RegExp(`${QR_TAG}:[0-9A-Z]{6}:[0-9A-Z-]{15,17}:[^\\s#&]*`, 'i'));
  if (full) { const r = parseQr(full[0]); if (r) return r; }
  const code = t.match(/\b[0-9A-Z]{5}-?[0-9A-Z]{5}-?[0-9A-Z]{5}\b/i);
  return code ? parseQr(code[0]) : null;
}

/** Enlace para compartir: abre la app y añade al amigo. */
export function friendLink(base = '') {
  // Un nombre con punto o paréntesis al final, o con asteriscos, cortaría el enlace en WhatsApp
  const payload = encodeURIComponent(qrText()).replace(/[!'()*._~]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
  return base ? `${base}#${payload}` : `labusqueda${CURSO === '2' ? '' : CURSO}://amigo/${payload}`;
}

/** ¿Es un tesoro de otro curso? Devuelve el curso ('2', '4'…) o null. Sirve para avisar en vez de dar un error genérico. */
export function otherCourse(text) {
  const m = String(text || '').match(/TP(\d):[0-9A-Z]{6}:/i);
  if (!m) return null;
  const c = m[1] === '1' ? '2' : m[1] === '0' ? '1' : m[1];   // TP1 es 2º (fue la primera app), así que 1º usa TP0
  return c !== CURSO ? c : null;
}

/** Lee el texto de un QR (o un código escrito). Devuelve { id, code, nick, data } o null. */
export function parseQr(text) {
  const t = String(text || '').trim();
  const m = t.match(new RegExp(`^${QR_TAG}:([0-9A-Z]{6}):([0-9A-Z-]{15,17}):(.*)$`, 'i'));
  const code = m ? m[2] : t;
  const data = decode(code);
  if (!data) return null;
  let nick = '';
  if (m) { try { nick = decodeURIComponent(m[3]).trim().slice(0, 14); } catch { nick = ''; } }
  return { id: m ? m[1].toUpperCase() : null, code: code.toUpperCase(), nick, data };
}
