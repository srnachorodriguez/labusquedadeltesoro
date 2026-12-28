// Ficha de 6º (viaje en el tiempo): textos, ambiente del mapa, música y códigos de amigo.
// Sustituye a www/js/tema-curso.js (la de 2º) al montar la app de 6º.
// Lo que va en «say» se oye en voz alta: tools/elevenlabs.mjs lo locuta para cada curso.
export default {
  sinVoz: true, // hasta que se graben las voces: ni botones de escuchar ni preguntas de oír
  curso: '6º de Primaria',
  titles: ['Viajera', 'Viajero', 'Inventora', 'Inventor', 'Cronista'],
  titleDefault: 'Cronista',
  kidDefault: 'amigo',
  firstMascot: 'tic',
  avatar: 'personaje', Avatar: 'Personaje', avatarDe: 'apodo de viajero del tiempo',
  friend: 'Amigo viajero', aFriend: 'un amigo viajero', goodPlayers: 'buenos amigos',
  place: 'época', Place: 'Época', thePlace: 'la época', ofThePlace: 'de la época', toThePlace: 'a la época', aPlace: 'una época', places: 'épocas', ofThePlaces: 'de las épocas',
  treasurePlace: 'Gran Reloj', inTreasurePlace: 'en el Gran Reloj',
  map: 'Mapa del tiempo',
  coin: 'cristales del tiempo', coinEmoji: '💎', coinIco: 'crystal', coinsArt: '💎⏳💎',
  flagEmoji: '🚩', profileEmoji: '⏳',
  startIco: 'nave', go: '¡A volar! ⏳', play: '¡A jugar! ⏳', closeCredits: '¡A volar!',
  invita: 'Ven a mi época', aTuGrupo: 'a tu época',
  shareHead: '⏳ ¡Soy {name} y juego a La Búsqueda del Tesoro Milenario!', shareTitle: 'Mi tesoro milenario', notOurQr: 'Ese QR no es un tesoro milenario.',
  curriculum: 'Contenidos basados en el currículo de 6.º de Primaria de Andalucía (LOMLOE): Lengua Castellana, Matemáticas, Conocimiento del Medio (Ciencias de la Naturaleza y Ciencias Sociales) e Inglés.',
  say: {
    welcome: '¡Hola! Soy Tic, el búho mecánico. Vamos a viajar por el tiempo en una nave para encontrar el tesoro que guarda el Gran Reloj.',
    askName: '¿Cómo te llamas?',
    chooseAvatar: 'Ahora elige quién pilotará la nave. Toca el que más te guste.',
    tutoMap: 'Este es el mapa del tiempo. Toca una época y tu nave volará hasta allí.',
    tutoPath: 'En cada época hay un camino de retos. Empieza por el que dice «¡Aquí!».'
  },
  // Ambiente del mapa y música (las opciones están en www/js/map.js › ESCENAS y www/js/audio.js › MUSICAS)
  escena: 'tiempo',
  musica: 'reloj',
  // Códigos de amigo. NO cambies nada de esto en un curso publicado: los códigos ya compartidos dejarían de valer.
  codigo: { marca: 'TP6', version: 7, sal: 0x66, medallas: ['lengua', 'mates', 'ciencias', 'sociedad', 'ingles'] }
};
