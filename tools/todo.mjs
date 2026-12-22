// Lo mismo para todos los cursos de la carpeta cursos/, uno detrás de otro:
//
//   npm run validate:todo   → comprueba el contenido de todos
//   npm run web:todo        → comprueba y genera docs/jugar/, docs/jugar4/... y pone al día la web de descarga
//   npm run apk:todo        → compila los APK de todos (tools/compilar-todo.ps1)
//
// Primero se comprueban todos: si alguno tiene errores, no se genera ninguno.
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { root, cursos } from './curso.mjs';

const que = process.argv[2];
if (!['validar', 'web'].includes(que)) { console.error('Uso: node tools/todo.mjs validar | web'); process.exit(1); }
const lanzar = (script, ...args) => spawnSync(process.execPath, [join(root, 'tools', script), ...args], { stdio: 'inherit', cwd: root }).status === 0;

const lista = await cursos();
const mal = lista.filter(n => !lanzar('validate-content.mjs', n));
if (mal.length) { console.error(`\nCon errores: ${mal.map(n => n + 'º').join(', ')}. No se ha generado nada.`); process.exit(1); }
if (que === 'web') {
  for (const n of lista) if (!lanzar('build-web.mjs', n)) { console.error(`\nNo se ha podido generar la web de ${n}º.`); process.exit(1); }
  if (!lanzar('portada.mjs')) process.exit(1);
}
console.log(`\n✅ Todo listo: ${lista.map(n => n + 'º').join(', ')}.`);
