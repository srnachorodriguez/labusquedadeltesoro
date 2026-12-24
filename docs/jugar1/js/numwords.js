// Números en letra (0-9999) y formato de euros y horas.
const U = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const D = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const C = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

export function words(n) {
  if (n < 30) return U[n];
  if (n < 100) return D[Math.floor(n / 10)] + (n % 10 ? ' y ' + U[n % 10] : '');
  if (n >= 1000) {
    const m = Math.floor(n / 1000), r = n % 1000;
    return (m === 1 ? 'mil' : words(m) + ' mil') + (r ? ' ' + words(r) : '');
  }
  if (n === 100) return 'cien';
  const c = Math.floor(n / 100), r = n % 100;
  return C[c] + (r ? ' ' + words(r) : '');
}

export function euros(cents) {
  const e = Math.floor(cents / 100), c = cents % 100;
  if (!c) return `${e} €`;
  if (!e) return `${c} céntimos`;
  return `${e},${String(c).padStart(2, '0')} €`;
}

const HW = ['doce', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'];
export function timeWords(h, m) {
  const art = hh => (hh % 12 === 1 ? 'la una' : 'las ' + HW[hh % 12]);
  const verb = hh => (hh % 12 === 1 ? 'Es' : 'Son');
  if (m === 0) return `${verb(h)} ${art(h)} en punto`;
  if (m === 30) return `${verb(h)} ${art(h)} y media`;
  if (m === 15) return `${verb(h)} ${art(h)} y cuarto`;
  if (m === 45) return `${verb(h + 1)} ${art(h + 1)} menos cuarto`;
  if (m < 30) return `${verb(h)} ${art(h)} y ${words(m)}`;
  return `${verb(h + 1)} ${art(h + 1)} menos ${words(60 - m)}`;
}
