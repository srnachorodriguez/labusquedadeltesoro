// Copia el runtime de Capacitor como módulo ES para usarlo sin empaquetador.
import { copyFileSync, mkdirSync } from 'node:fs';
mkdirSync('www/vendor', { recursive: true });
copyFileSync('node_modules/@capacitor/core/dist/index.js', 'www/vendor/capacitor-core.js');
console.log('Capacitor core copiado a www/vendor/');
