// Comprueba que el contenido es correcto antes de compilar: npm run validate (2º) o npm run validate -- 4
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cursoArg, prepararCurso } from './curso.mjs';
const curso = cursoArg();
const base = await prepararCurso(curso);
const at = p => join(base, p);
const read = p => JSON.parse(readFileSync(at(p)));
const errors = [], warns = [];
const m = read('content/manifest.json');
const treasure = read(m.treasure), avatar = read(m.avatar), mascots = read(m.mascots);
const TYPES = ['mc', 'tf', 'fill', 'order', 'match', 'num', 'clock', 'coins'];
const GENS = ['add', 'sub', 'mul', 'mulsum', 'emojimul', 'missing', 'compare', 'place', 'words', 'seq', 'neighbor', 'evenodd', 'double', 'sortnums', 'round10', 'clock', 'digital', 'coins', 'change', 'shape', 'problem', 'place4', 'roundto', 'mulx', 'div', 'by10', 'frac', 'roman', 'ordinal', 'units', 'perim', 'chart', 'check'];
const ids = new Set();
let nLevels = 0, nItems = 0, nReadings = 0;
for (const ref of m.islands) {
  const isl = read(ref.file);
  if (isl.id !== ref.id) errors.push(`${ref.file}: id ${isl.id} ≠ ${ref.id}`);
  const zones = new Set(isl.zones.map(z => z.id));
  for (const l of isl.levels) {
    nLevels++;
    const where = `${isl.id}/${l.id}`;
    if (ids.has(l.id)) errors.push(`${where}: id de nivel repetido`);
    ids.add(l.id);
    if (!zones.has(l.zone)) errors.push(`${where}: zona ${l.zone} no existe`);
    if (l.reading) { nReadings++; if (!l.reading.text || !l.reading.title) errors.push(`${where}: lectura sin título o texto`); }
    const pool = (l.items || []).length + (l.gen || []).reduce((s, g) => s + (g.n ?? 4), 0);
    if (pool < (l.count ?? 8)) errors.push(`${where}: solo hay ${pool} preguntas y se piden ${l.count ?? 8}`);
    for (const g of l.gen || []) if (!GENS.includes(g.g)) errors.push(`${where}: generador desconocido ${g.g}`);
    (l.items || []).forEach((it, k) => {
      nItems++;
      const w = `${where}#${k + 1}`;
      const t = it.t || 'mc';
      if (!TYPES.includes(t)) errors.push(`${w}: tipo ${t} desconocido`);
      if (!it.q) errors.push(`${w}: falta el enunciado (q)`);
      if (['mc', 'fill', 'clock', 'coins'].includes(t)) {
        if (it.a == null) errors.push(`${w}: falta la respuesta`);
        const opts = it.fixed || it.o || [];
        if (!opts.length) errors.push(`${w}: faltan opciones`);
        if (opts.includes(it.a) && !it.fixed) errors.push(`${w}: la respuesta está repetida entre las opciones`);
        if (it.fixed && !it.fixed.includes(it.a)) errors.push(`${w}: la respuesta no está en las opciones fijas`);
        if (new Set(opts).size !== opts.length) errors.push(`${w}: opciones repetidas`);
      }
      if (t === 'tf' && typeof it.a !== 'boolean') errors.push(`${w}: verdadero/falso necesita a: true o false`);
      if (t === 'num' && typeof it.a !== 'number') errors.push(`${w}: la respuesta numérica debe ser un número`);
      if (t === 'order' && (!Array.isArray(it.a) || it.a.length < 2)) errors.push(`${w}: ordenar necesita al menos 2 piezas`);
      if (t === 'match') {
        if (!Array.isArray(it.p) || it.p.length < 2) errors.push(`${w}: relacionar necesita parejas`);
        else if (new Set(it.p.map(x => x[0])).size !== it.p.length) errors.push(`${w}: parejas repetidas a la izquierda`);
      }
      if (t === 'fill' && !(it.show || '').includes('___')) warns.push(`${w}: completar sin hueco ___`);
    });
  }
}
for (const p of treasure.pieces) if (!p.id || !p.emoji) errors.push(`tesoro: pieza incompleta ${JSON.stringify(p)}`);
if (!mascots.mascots.length) errors.push('mascotas: lista vacía');
// Piratas: lista, valores por defecto e imágenes existentes (el código de tesoro admite 16 piratas, 8 marcos y 4 compañeros)
const limits = { pirates: 16, frames: 8, pets: 4 };
for (const [k, max] of Object.entries(limits)) {
  const list = avatar[k] || [];
  if (!list.length) errors.push(`avatar: lista ${k} vacía`);
  if (list.length > max) errors.push(`avatar: ${k} tiene más de ${max} elementos (no caben en el código de tesoro)`);
  for (const it of list) for (const f of ['img', 'face']) if (it[f] && !existsSync(at(it[f]))) errors.push(`avatar ${it.id}: no existe www/${it[f]}`);
}
for (const [k, list] of [['pirate', 'pirates'], ['frame', 'frames'], ['pet', 'pets']]) if (!(avatar[list] || []).some(x => x.id === avatar.default[k])) errors.push(`avatar: el ${k} por defecto no existe`);
// Mapa: cada isla (y la del tesoro) tiene posición en cada imagen, y la imagen existe
for (const [name, L] of Object.entries(m.map?.layouts || {})) {
  if (!existsSync(at(L.image))) errors.push(`mapa ${name}: no existe www/${L.image}`);
  for (const id of ['tesoro', ...m.islands.map(i => i.id)]) {
    const p = L.islands?.[id];
    if (!p || ![p.x, p.y, p.s].every(Number.isFinite)) errors.push(`mapa ${name}: falta la posición (x, y, s) de ${id}`);
    else if (p.x < 0 || p.y < 0 || p.x > L.w || p.y > L.h) errors.push(`mapa ${name}: ${id} queda fuera de la imagen`);
  }
}
if (!m.map?.layouts) errors.push('manifest: falta map.layouts');
for (const f of [m.map?.ship, m.treasureBg, m.treasureBgH, ...m.islands.flatMap(i => [i.bg, i.bgH]), ...Object.values(m.map?.layouts || {}).map(l => l.image), ...mascots.mascots.map(x => x.img)].filter(Boolean))
  if (!existsSync(at(f))) errors.push(`falta la imagen www/${f}`);
warns.forEach(x => console.warn('⚠️ ', x));
if (errors.length) { errors.forEach(x => console.error('❌', x)); console.error(`\n${errors.length} errores.`); process.exit(1); }
console.log(`✅ Contenido de ${curso}º ${m.contentVersion}: ${m.islands.length} islas, ${nLevels} niveles, ${nItems} preguntas escritas, ${nReadings} lecturas y fichas (más los ejercicios generados de Matemáticas).`);
