// Guardado local del progreso. Usa Preferences (nativo) con copia en localStorage.
// El esquema está versionado: nunca se borra progreso al añadir contenido nuevo.
import { native } from './platform.js';
import { today } from './util.js';

// Cada curso guarda su partida aparte (en la web, /jugar y /jugar4 comparten el almacenamiento del navegador)
export const CURSO = document.documentElement.dataset.curso || '2';
const KEY = CURSO === '2' ? 'tesoro-pirata-save' : `tesoro-pirata-save-${CURSO}`;
export const SAVE_SCHEMA = 1;

const DEFAULT = () => ({
  schema: SAVE_SCHEMA,
  created: new Date().toISOString(),
  contentVersion: null,
  profile: null, // { name, title, avatar:{...}, mascot:{ id, name } }
  progress: {},  // levelId -> { stars, best, plays, piece, won }
  medals: {},    // islandId -> fecha
  settings: { voice: true, rate: 1, sfx: true, music: true, theme: 'light', limit: 0, pin: null },
  stats: { misses: {}, playtime: {}, answered: 0, correct: 0 },
  friends: [],   // { nick, code, data, added, id? }  id = el del QR del amigo
  myId: null,    // identificador de este móvil para el QR del tesoro
  ship: 'tesoro',
  seenUnlocks: [],
  tutorialSeen: false
});

export let save = DEFAULT();
let timer = null;

function migrate(data) {
  const base = DEFAULT();
  const out = { ...base, ...data };
  out.settings = { ...base.settings, ...(data.settings || {}) };
  out.stats = { ...base.stats, ...(data.stats || {}) };
  out.progress = data.progress || {};
  out.medals = data.medals || {};
  out.friends = data.friends || [];
  // Futuras migraciones: if (out.schema < 2) { ... }
  out.schema = SAVE_SCHEMA;
  return out;
}

export async function load() {
  let raw = null;
  try {
    if (native.prefs) raw = (await native.prefs.get({ key: KEY })).value;
  } catch (e) { console.warn('Preferences', e); }
  if (!raw) try { raw = localStorage.getItem(KEY); } catch { raw = null; }
  if (raw) {
    try { save = migrate(JSON.parse(raw)); } catch (e) { console.warn('Guardado dañado, se empieza de cero', e); save = DEFAULT(); }
  }
  return save;
}

export function persist(now = false) {
  clearTimeout(timer);
  const run = () => {
    const raw = JSON.stringify(save);
    try { localStorage.setItem(KEY, raw); } catch {}
    if (native.prefs) native.prefs.set({ key: KEY, value: raw }).catch(() => {});
  };
  if (now) run(); else timer = setTimeout(run, 250);
}

export function resetAll(keepProfile = true) {
  const profile = save.profile, settings = save.settings;
  save = DEFAULT();
  if (keepProfile) { save.profile = profile; save.settings = settings; }
  persist(true);
}

// ---------- Consultas de progreso ----------
export const lvl = id => save.progress[id];
export const isWon = id => (save.progress[id]?.stars || 0) >= 1;

export function recordResult(levelId, stars, pct, piece) {
  const p = save.progress[levelId] || { stars: 0, best: 0, plays: 0 };
  const first = !p.won && stars >= 1;
  p.plays++;
  p.best = Math.max(p.best, pct);
  const improved = stars > p.stars;
  p.stars = Math.max(p.stars, stars);
  if (first) { p.won = new Date().toISOString(); p.piece = piece; }
  save.progress[levelId] = p;
  persist();
  return { first, improved, entry: p };
}

export function addMiss(levelId) {
  save.stats.misses[levelId] = (save.stats.misses[levelId] || 0) + 1;
}

export function tickPlaytime(seconds) {
  const d = today();
  save.stats.playtime[d] = (save.stats.playtime[d] || 0) + seconds;
  // conserva solo los últimos 30 días
  const keys = Object.keys(save.stats.playtime).sort();
  while (keys.length > 30) delete save.stats.playtime[keys.shift()];
  persist();
}
export const playedTodayMin = () => Math.floor((save.stats.playtime[today()] || 0) / 60);

// ---------- Copia de seguridad (exportar / importar el avance) ----------
// La copia es un archivo .json con todo el guardado y una marca de la app. Se puede guardar en
// Drive o en Archivos, mandar por WhatsApp o correo, y abrir en otro móvil o tablet.
const BACKUP_APP = 'la-busqueda-del-tesoro';

export function backupFile() {
  return JSON.stringify({ app: BACKUP_APP, curso: CURSO, ...save, exported: new Date().toISOString() });
}

// Devuelve el guardado que hay dentro del archivo, o null si no es una copia válida
export function readBackup(text) {
  let data = null;
  try { data = JSON.parse(String(text || '').replace(/^\uFEFF/, '')); } catch { return null; }
  if (!data || typeof data !== 'object' || data.app !== BACKUP_APP || typeof data.progress !== 'object' || !data.profile?.name) return null;
  if ((data.schema || 1) > SAVE_SCHEMA) return null; // copia de una versión más nueva de la app
  if (String(data.curso || '2') !== CURSO) return { otroCurso: String(data.curso || '2') }; // copia de la app de otro curso
  return data;
}

export function restoreBackup(data) {
  const { exported, app, curso, ...rest } = data;
  save = migrate(rest);
  persist(true);
}
