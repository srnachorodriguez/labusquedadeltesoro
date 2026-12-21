// Textos que cambian según la temática de cada curso: 2º piratas (islas, barco, doblones)
// y 4º espacio (planetas, nave, cristales). Lo demás de la app es común.
// Lo que va en «say» se oye en voz alta: tools/elevenlabs.mjs lo locuta para cada curso.
export const TEMAS = {
  '2': {
    curso: '2º de Primaria',
    titles: ['Capitán', 'Capitana', 'Grumete'],
    titleDefault: 'Capitán',
    kidDefault: 'grumete',
    firstMascot: 'loro',
    avatar: 'pirata', Avatar: 'Pirata', avatarDe: 'apodo pirata',
    friend: 'Amigo pirata', aFriend: 'un amigo pirata', goodPlayers: 'buenos piratas',
    place: 'isla', Place: 'Isla', thePlace: 'la isla', ofThePlace: 'de la isla', toThePlace: 'a la isla', aPlace: 'una isla', places: 'islas', ofThePlaces: 'de las islas',
    treasurePlace: 'Isla del Tesoro', inTreasurePlace: 'en la Isla del Tesoro',
    map: 'Mapa de las islas',
    coin: 'doblones', coinEmoji: '🪙', coinIco: 'coin', coinsArt: '🪙💎🪙',
    flagEmoji: '🏴‍☠️', profileEmoji: '🏴‍☠️',
    startIco: 'anchor', go: '¡Zarpar! ⛵', play: '¡A jugar! ⚓', closeCredits: '¡A navegar!',
    shareHead: '🏴‍☠️ ¡Soy {name} y juego a La Búsqueda del Tesoro!', shareTitle: 'Mi tesoro pirata', notOurQr: 'Ese QR no es un tesoro pirata.',
    curriculum: 'Contenidos basados en el currículo de 2.º de Primaria de Andalucía (LOMLOE): Lengua Castellana, Matemáticas, Conocimiento del Medio e Inglés.',
    say: {
      welcome: '¡Ahoy! Soy Plumas. Vamos a navegar por islas llenas de retos para conquistar el mapa y llenar tu cofre de tesoros.',
      askName: '¿Cómo te llamas? Escribe tu nombre o tu apodo pirata.',
      chooseAvatar: 'Ahora elige tu pirata. Toca el que más te guste.',
      tutoMap: 'Este es el mapa. Toca una isla y tu barco navegará hasta allí.',
      tutoPath: 'En cada isla hay un camino de retos. Empieza por el que dice «¡Aquí!».'
    }
  },
  '4': {
    curso: '4º de Primaria',
    titles: ['Comandante', 'Capitán', 'Capitana', 'Cadete'],
    titleDefault: 'Comandante',
    kidDefault: 'cadete',
    firstMascot: 'chispa',
    avatar: 'explorador', Avatar: 'Explorador', avatarDe: 'apodo de explorador',
    friend: 'Amigo explorador', aFriend: 'un amigo explorador', goodPlayers: 'buenos exploradores',
    place: 'planeta', Place: 'Planeta', thePlace: 'el planeta', ofThePlace: 'del planeta', toThePlace: 'al planeta', aPlace: 'un planeta', places: 'planetas', ofThePlaces: 'de los planetas',
    treasurePlace: 'Planeta del Tesoro', inTreasurePlace: 'en el Planeta del Tesoro',
    map: 'Mapa de la galaxia',
    coin: 'cristales', coinEmoji: '💎', coinIco: 'crystal', coinsArt: '💎⭐💎',
    flagEmoji: '🚩', profileEmoji: '🚀',
    startIco: 'rocket', go: '¡Despegar! 🚀', play: '¡A jugar! 🚀', closeCredits: '¡A volar!',
    shareHead: '🚀 ¡Soy {name} y juego a La Búsqueda del Tesoro de las estrellas!', shareTitle: 'Mi tesoro de las estrellas', notOurQr: 'Ese QR no es un tesoro de las estrellas.',
    curriculum: 'Contenidos basados en el currículo de 4.º de Primaria de Andalucía (LOMLOE): Lengua Castellana, Matemáticas, Ciencias Naturales, Ciencias Sociales y Andalucía, e Inglés.',
    say: {
      welcome: '¡Hola! Soy Chispa, tu robot de a bordo. Vamos a viajar por planetas llenos de retos para reunir el mapa de las estrellas y llenar tu cofre de tesoros.',
      askName: '¿Cómo te llamas? Escribe tu nombre o tu apodo de explorador.',
      chooseAvatar: 'Ahora elige tu explorador. Toca el que más te guste.',
      tutoMap: 'Este es el mapa de la galaxia. Toca un planeta y tu nave volará hasta allí.',
      tutoPath: 'En cada planeta hay un camino de retos. Empieza por el que dice «¡Aquí!».'
    }
  }
};
const curso = typeof document !== 'undefined' ? (document.documentElement.dataset.curso || '2') : '2';
export const T = TEMAS[curso] || TEMAS['2'];
export const ESPACIO = curso !== '2';
/** Artículo de la especie de una mascota: «la ballena», «el loro», «el robot» */
export const artOf = m => m.art || (['ballena', 'tortuga', 'zorrita', 'estrella'].includes(m.species) ? 'la' : 'el');
