// Ficha de 4º (espacio): textos, ambiente del mapa, música y códigos de amigo.
// Sustituye a www/js/tema-curso.js (la de 2º) al montar la app de 4º.
// Lo que va en «say» se oye en voz alta: tools/elevenlabs.mjs lo locuta para cada curso.
export default {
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
  invita: 'Únete a mi tripulación', aTuGrupo: 'a tu tripulación',
  shareHead: '🚀 ¡Soy {name} y juego a La Búsqueda del Tesoro Galáctico!', shareTitle: 'Mi tesoro galáctico', notOurQr: 'Ese QR no es un tesoro galáctico.',
  curriculum: 'Contenidos basados en el currículo de 4.º de Primaria de Andalucía (LOMLOE): Lengua Castellana, Matemáticas, Ciencias Naturales, Ciencias Sociales y Andalucía, e Inglés.',
  say: {
    welcome: '¡Hola! Soy Chispa, tu robot de a bordo. Vamos a viajar por planetas llenos de retos para reunir el mapa de las estrellas y llenar tu cofre de tesoros.',
    askName: '¿Cómo te llamas? Escribe tu nombre o tu apodo de explorador.',
    chooseAvatar: 'Ahora elige tu explorador. Toca el que más te guste.',
    tutoMap: 'Este es el mapa de la galaxia. Toca un planeta y tu nave volará hasta allí.',
    tutoPath: 'En cada planeta hay un camino de retos. Empieza por el que dice «¡Aquí!».'
  },
  // Ambiente del mapa y música (las opciones están en www/js/map.js › ESCENAS y www/js/audio.js › MUSICAS)
  escena: 'espacio',
  musica: 'espacio',
  // Códigos de amigo. NO cambies nada de esto en un curso publicado: los códigos ya compartidos dejarían de valer.
  codigo: { marca: 'TP4', version: 3, sal: 0x2A, medallas: ['lengua', 'mates', 'ciencias', 'sociedad', 'ingles'] }
};
