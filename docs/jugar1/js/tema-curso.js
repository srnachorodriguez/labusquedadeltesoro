// Ficha de 1º (castillos y dragones): textos, ambiente del mapa, música y códigos de amigo.
// Sustituye a www/js/tema-curso.js (la de 2º) al montar la app de 1º.
// Lo que va en «say» se oye en voz alta: tools/elevenlabs.mjs lo locuta para cada curso.
export default {
  curso: '1º de Primaria',
  habla: true, // las preguntas, las opciones, las pistas y las explicaciones se oyen (ver www/js/habla.js)
  titles: ['Caballero', 'Dama', 'Príncipe', 'Princesa'],
  titleDefault: 'Caballero',
  kidDefault: 'peque',
  firstMascot: 'plumi',
  avatar: 'personaje', Avatar: 'Personaje', avatarDe: 'apodo del reino',
  friend: 'Amigo del reino', aFriend: 'un amigo del reino', goodPlayers: 'buenos amigos',
  place: 'lugar', Place: 'Lugar', thePlace: 'el lugar', ofThePlace: 'del lugar', toThePlace: 'al lugar', aPlace: 'un lugar', places: 'lugares', ofThePlaces: 'de los lugares',
  treasurePlace: 'Castillo del Tesoro', inTreasurePlace: 'en el Castillo del Tesoro',
  map: 'Mapa del reino',
  coin: 'monedas de oro', coinEmoji: '💰', coinIco: 'coin', coinsArt: '💰👑💰',
  flagEmoji: '🚩', profileEmoji: '🏰',
  startIco: 'crown', go: '¡A volar! 🐉', play: '¡A jugar! 🏰', closeCredits: '¡A volar!',
  invita: 'Ven a mi reino', aTuGrupo: 'a tu reino',
  shareHead: '🏰 ¡Soy {name} y juego a La Búsqueda del Tesoro Encantado!', shareTitle: 'Mi tesoro encantado', notOurQr: 'Ese QR no es un tesoro encantado.',
  curriculum: 'Contenidos basados en el currículo de 1.º de Primaria de Andalucía (LOMLOE): Lengua Castellana, Matemáticas, Conocimiento del Medio e Inglés.',
  say: {
    welcome: '¡Hola! Soy Plumi, el búho del castillo. Vamos a volar en dragón por todo el reino para encontrar el tesoro encantado.',
    askName: '¿Cómo te llamas? Pide ayuda a un mayor para escribir tu nombre.',
    chooseAvatar: 'Ahora elige tu personaje. Toca el que más te guste.',
    tutoMap: 'Este es el mapa del reino. Toca un lugar y tu dragón volará hasta allí.',
    tutoPath: 'En cada lugar hay un camino de juegos. Empieza por el que dice «¡Aquí!».',
    tutoPregunta: 'Escucha la pregunta y toca la respuesta. Con el altavoz la oyes otra vez.'
  },
  // Ambiente del mapa y música (las opciones están en www/js/map.js › ESCENAS y www/js/audio.js › MUSICAS)
  escena: 'castillo',
  musica: 'castillo',
  // Códigos de amigo. NO cambies nada de esto en un curso publicado: los códigos ya compartidos dejarían de valer.
  codigo: { marca: 'TP0', version: 4, sal: 0x15, medallas: ['lengua', 'mates', 'medio', 'ingles'] }
};
