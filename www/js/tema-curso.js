// Ficha de 2º (piratas): textos, ambiente del mapa, música y códigos de amigo.
// Cada curso tiene la suya: la de los demás está en cursos/N/js/tema-curso.js y sustituye a esta al montar la app.
// Lo que va en «say» se oye en voz alta: tools/elevenlabs.mjs lo locuta para cada curso.
export default {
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
  coin: 'doblones', coinEmoji: '💰', coinIco: 'coin', coinsArt: '💰💎💰',
  flagEmoji: '🏴‍☠️', profileEmoji: '🏴‍☠️',
  startIco: 'anchor', go: '¡Zarpar! ⛵', play: '¡A jugar! ⚓', closeCredits: '¡A navegar!',
  invita: 'Únete a mi tripulación', aTuGrupo: 'a tu tripulación',
  shareHead: '🏴‍☠️ ¡Soy {name} y juego a La Búsqueda del Tesoro Pirata!', shareTitle: 'Mi tesoro pirata', notOurQr: 'Ese QR no es un tesoro pirata.',
  curriculum: 'Contenidos basados en el currículo de 2.º de Primaria de Andalucía (LOMLOE): Lengua Castellana, Matemáticas, Conocimiento del Medio e Inglés.',
  say: {
    welcome: '¡Ahoy! Soy Plumas. Vamos a navegar por islas llenas de retos para conquistar el mapa y llenar tu cofre de tesoros.',
    askName: '¿Cómo te llamas? Escribe tu nombre o tu apodo pirata.',
    chooseAvatar: 'Ahora elige tu pirata. Toca el que más te guste.',
    tutoMap: 'Este es el mapa. Toca una isla y tu barco navegará hasta allí.',
    tutoPath: 'En cada isla hay un camino de retos. Empieza por el que dice «¡Aquí!».'
  },
  // Ambiente del mapa y música (las opciones están en www/js/map.js › ESCENAS y www/js/audio.js › MUSICAS)
  escena: 'mar',
  musica: 'mar',
  // Códigos de amigo. NO cambies nada de esto en un curso publicado: los códigos ya compartidos dejarían de valer.
  codigo: { marca: 'TP1', version: 2, antiguas: [1], sal: 0, medallas: ['lengua', 'mates', 'ciencias', 'ingles'] }
};
