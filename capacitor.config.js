// Configuración de Capacitor para cada curso. El curso se elige con la variable CURSO
// (la pone tools/instalar-android.ps1 -Curso 4). Sin CURSO, es la app de 2º.
import { readFileSync } from 'node:fs';

const curso = process.env.CURSO || '2';
const D = JSON.parse(readFileSync(new URL(`./cursos/${curso}/curso.json`, import.meta.url), 'utf8'));

export default {
  appId: D.appId,
  appName: D.nombre,
  webDir: curso === '2' ? 'www' : `build/www${curso}`,
  backgroundColor: D.color,
  android: {
    allowMixedContent: false,
    backgroundColor: D.color
  }
};
