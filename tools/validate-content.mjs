// Comprueba que el contenido es correcto antes de compilar: npm run validate (2º) o npm run validate -- 4
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { root, cursoArg, prepararCurso, carpetaPropia, datosCurso, cursos } from './curso.mjs';
import { reunirTextos } from './textos.mjs';
import { emojisNuevos } from './emojis-nuevos.mjs';
const curso = cursoArg();
const base = await prepararCurso(curso);
const at = p => join(base, p);
const read = p => JSON.parse(readFileSync(at(p)));
const errors = [], warns = [];
const m = read('content/manifest.json');
const treasure = read(m.treasure), avatar = read(m.avatar), mascots = read(m.mascots);
const TYPES = ['mc', 'tf', 'fill', 'order', 'match', 'num', 'clock', 'coins', 'setclock', 'pay', 'paint', 'sort', 'tap'];
// Los generadores se leen del propio código, para no repetir la lista aquí
const { GEN } = await import(pathToFileURL(at('js/generators.js')));
await import(pathToFileURL(at('js/generators5.js')));
await import(pathToFileURL(at('js/generators6.js')));
const GENS = Object.keys(GEN);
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
      if (!String(it.e || '').trim()) errors.push(`${w}: falta la explicación (e), la que se lee al responder`);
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
      if (it.alt && it.alt.some(o => [...o].sort().join('|') !== [...it.a].sort().join('|'))) errors.push(`${w}: un orden de «alt» no tiene las mismas piezas que «a»`);
      if (t === 'match') {
        if (!Array.isArray(it.p) || it.p.length < 2) errors.push(`${w}: relacionar necesita parejas`);
        else if (new Set(it.p.map(x => x[0])).size !== it.p.length) errors.push(`${w}: parejas repetidas a la izquierda`);
      }
      if (t === 'setclock' && !(it.h >= 1 && it.h <= 12 && it.m >= 0 && it.m < 60 && it.m % 5 === 0)) errors.push(`${w}: poner en hora necesita h (1-12) y m (de 5 en 5)`);
      if (t === 'pay' && !(it.a > 0 && it.tray?.length)) errors.push(`${w}: pagar necesita a (céntimos) y tray (monedas)`);
      if (t === 'paint' && !(it.k > 0 && it.k <= it.d && it.d <= 12)) errors.push(`${w}: colorear necesita k y d (hasta 12 partes)`);
      if (t === 'sort') {
        const g = it.g || [], all = g.flatMap(x => x[1] || []), per = it.per ?? (g.length > 2 ? 2 : 3);
        if (g.length < 2 || g.length > 3) errors.push(`${w}: clasificar necesita 2 o 3 grupos`);
        if (g.some(x => (x[1] || []).length < per)) errors.push(`${w}: cada grupo necesita al menos ${per} elementos`);
        if (new Set(all).size !== all.length) errors.push(`${w}: hay un elemento repetido o en dos grupos`);
        if (all.some(x => x.length > 24)) warns.push(`${w}: hay elementos muy largos para una tarjeta`);
      }
      if (t === 'tap') {
        const zonas = it.w || [...(it.svg || '').matchAll(/data-z="([^"]*)"/g)].map(x => x[1]);
        if (zonas.length < 2) errors.push(`${w}: tocar necesita al menos 2 zonas (data-z) o trozos (w)`);
        if (zonas.filter(z => z === String(it.a)).length < 1) errors.push(`${w}: la respuesta no está entre las zonas`);
        if (it.w && new Set(zonas).size !== zonas.length) errors.push(`${w}: trozos repetidos`);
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
// El transporte puede cambiar con el personaje: tiene que haber un dibujo por cada uno
const transportes = m.map?.ship?.includes('{personaje}') ? read(m.avatar).pirates.map(p => m.map.ship.replace('{personaje}', p.id)) : [m.map?.ship];
for (const f of [...transportes, ...Object.values(m.map?.shipLeft || {}), m.treasureBg, m.treasureBgH, ...m.islands.flatMap(i => [i.bg, i.bgH]), ...Object.values(m.map?.layouts || {}).map(l => l.image), ...mascots.mascots.map(x => x.img)].filter(Boolean))
  if (!existsSync(at(f))) errors.push(`falta la imagen www/${f}`);

// Ficha del curso (js/tema-curso.js) y sus datos (cursos/N/curso.json)
const D = await datosCurso(curso);
const importar = f => import(pathToFileURL(at(f)));
const { default: tema } = await importar('js/tema-curso.js');
if (parseInt(tema.curso) !== D.curso || String(D.curso) !== curso) errors.push(`ficha: js/tema-curso.js es de «${tema.curso}» y curso.json de ${D.curso}º (¿falta cursos/${curso}/js/tema-curso.js?)`);
const enIndex = readFileSync(at('index.html'), 'utf8').match(/<html[^>]*data-curso="(\d)"/)?.[1] || '2';   // el de 2º no lo lleva
if (enIndex !== curso) errors.push(`index.html: es de ${enIndex}º (falta data-curso="${curso}" en cursos/${curso}/index.html)`);
if (D.version.nombre !== m.appVersion) errors.push(`versión: curso.json dice ${D.version.nombre} y content/manifest.json ${m.appVersion}`);
// El nombre que sale bajo el icono en Android: si falta el archivo, la app se instala con el nombre de la de 2º
const cadenas = join(root, 'android', 'app', 'src', curso === '2' ? 'main' : D.flavor, 'res', 'values', 'strings.xml');
if (!existsSync(cadenas) || !readFileSync(cadenas, 'utf8').includes(`"app_name">${D.nombre}<`)) errors.push(`Android: «app_name» no es «${D.nombre}» en android/app/src/${curso === '2' ? 'main' : D.flavor}/res/values/strings.xml`);
// Las opciones de escena y música son las de map.js y audio.js (se leen del código porque esos módulos necesitan el navegador)
const opciones = (f, nombre) => {
  const bloque = readFileSync(at(f), 'utf8').split(`export const ${nombre} = {`)[1]?.split('\n};')[0] || '';
  return [...bloque.matchAll(/^  (\w+)\s*[:(]/gm)].map(x => x[1]);
};
for (const [campo, f, nombre] of [['escena', 'js/map.js', 'ESCENAS'], ['musica', 'js/audio.js', 'MUSICAS']])
  if (!opciones(f, nombre).includes(tema[campo])) errors.push(`ficha: ${campo} «${tema[campo]}» no existe en ${f} (hay: ${opciones(f, nombre).join(', ')})`);
// Códigos de amigo: la versión ocupa los bits que dejan libres las medallas (75 en total) y no se puede repetir entre cursos
const cod = tema.codigo;
if (cod.version >= 2 ** (8 - cod.medallas.length)) errors.push(`ficha: la versión ${cod.version} del código de amigo no cabe con ${cod.medallas.length} medallas (máximo ${2 ** (8 - cod.medallas.length) - 1})`);
for (const i of m.islands) if (!cod.medallas.includes(i.id)) errors.push(`ficha: la medalla ${i.id} no está en codigo.medallas`);
for (const otro of await cursos()) {
  if (otro === curso) continue;
  const f = join(carpetaPropia(otro), 'js', 'tema-curso.js');
  if (!existsSync(f)) continue;
  const c = (await import(pathToFileURL(f))).default.codigo;
  if (c.marca === cod.marca) errors.push(`ficha: la marca ${cod.marca} del código de amigo ya es de ${otro}º`);
  if ([c.version, ...c.antiguas || []].some(x => [cod.version, ...cod.antiguas || []].includes(x))) errors.push(`ficha: la versión del código de amigo se repite con ${otro}º`);
}

// Emojis demasiado nuevos, que en móviles antiguos salen como un cuadrado vacío
const archivos = dir => readdirSync(at(dir), { withFileTypes: true }).flatMap(x => x.isDirectory() ? archivos(`${dir}/${x.name}`) : /\.(json|js)$/.test(x.name) ? [`${dir}/${x.name}`] : []);
for (const f of [...archivos('content'), ...archivos('js')]) {
  const nuevos = emojisNuevos(f.endsWith('.json') ? JSON.stringify(read(f)) : readFileSync(at(f), 'utf8'));
  if (nuevos.length) warns.push(`${f}: emojis que no se ven en móviles antiguos: ${nuevos.join(' ')}`);
}

// Voces: lo que la app dice y aún no está grabado (sin audio, esa frase no suena)
const clips = existsSync(at('audio/clips.json')) ? read('audio/clips.json') : {};
const sinVoz = [...await reunirTextos(base)].filter(([k]) => !clips[k] || !existsSync(at(`audio/${clips[k]}`))).map(([, v]) => v.text);
if (sinVoz.length) warns.push(`voces: faltan ${sinVoz.length} textos por grabar (lista completa: node tools/elevenlabs.mjs --curso ${curso} --dry). Por ejemplo: «${sinVoz[0].slice(0, 70)}»`);

warns.forEach(x => console.warn('⚠️ ', x));
if (errors.length) { errors.forEach(x => console.error('❌', x)); console.error(`\n${errors.length} errores.`); process.exit(1); }
console.log(`✅ Contenido de ${curso}º ${m.contentVersion}: ${m.islands.length} islas, ${nLevels} niveles, ${nItems} preguntas escritas, ${nReadings} lecturas y fichas (más los ejercicios generados de Matemáticas).`);
