// Lo que cambia según la temática de cada curso está en su ficha (tema-curso.js): 2º piratas
// (islas, barco, doblones), 4º espacio (planetas, nave, cristales)... Lo demás de la app es común.
import TEMA from './tema-curso.js';

export const T = TEMA;
/** Artículo de la especie de una mascota: «la ballena», «el loro», «el robot» */
export const artOf = m => m.art || (['ballena', 'tortuga', 'zorrita', 'estrella'].includes(m.species) ? 'la' : 'el');
