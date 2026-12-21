// Cursos: la app de 2º usa www/ tal cual; la de 4º (y las que vengan) se monta en build/wwwN
// copiando el código de www/ y poniendo encima lo de cursos/N/ (contenido, imágenes, voces...).
//
//   node tools/curso.mjs 4    → prepara build/www4 y escribe su ruta
import { cp, rm, readFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('..', import.meta.url));
const www = join(root, 'www');

// Lo que es solo de 2º y no se copia a los otros cursos. Mientras 4º no tenga todo su contenido
// y sus ilustraciones, se copian content/ e img/ de 2º y lo de cursos/4 se pone encima.
// Cuando esté completo, se añaden aquí 'content' e 'img' para que el APK de 4º no los lleve.
const SOLO_2 = ['audio'];

/** Curso pedido: argumento (2, 4, --curso 4, curso=4) o variable CURSO. Por defecto 2. */
export function cursoArg(argv = process.argv.slice(2)) {
  const a = argv.join(' ').match(/(?:^|\s|=)([0-9])(?:\s|$)/);
  return String(a ? a[1] : process.env.CURSO || '2');
}

export async function datosCurso(n) {
  const f = join(root, 'cursos', String(n), 'curso.json');
  if (!existsSync(f)) throw new Error(`No existe ${relative(root, f)}: cursos disponibles en la carpeta cursos/`);
  return JSON.parse(await readFile(f, 'utf8'));
}

/** Carpeta con la app web completa del curso (www para 2º, build/wwwN para los demás). */
export async function prepararCurso(n) {
  n = String(n);
  if (n === '2') return www;
  const out = join(root, 'build', 'www' + n);
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  await cp(www, out, {
    recursive: true,
    filter: src => { const r = relative(www, src).split(sep); return !SOLO_2.includes(r[0]); }
  });
  await cp(join(root, 'cursos', n), out, { recursive: true, filter: src => !src.endsWith('curso.json') });
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const n = cursoArg();
  console.log(await prepararCurso(n));
}
