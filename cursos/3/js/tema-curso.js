// Ficha de 3º (bosque mágico): textos, ambiente del mapa, música y códigos de amigo.
// Sustituye a www/js/tema-curso.js (la de 2º) al montar la app de 3º.
// Lo que va en «say» se oye en voz alta: tools/elevenlabs.mjs lo locuta para cada curso.
export default {
  curso: '3º de Primaria',
  sinVoz: true, // todavía no hay voces grabadas: se esconden los altavoces y no salen las preguntas de escuchar. Quitar esta línea al grabarlas.
  titles: ['Exploradora', 'Explorador', 'Guardabosques', 'Hada', 'Duende'],
  titleDefault: 'Guardabosques',
  kidDefault: 'amigo',
  firstMascot: 'canela',
  avatar: 'personaje', Avatar: 'Personaje', avatarDe: 'apodo del bosque',
  friend: 'Amigo del bosque', aFriend: 'un amigo del bosque', goodPlayers: 'buenos amigos',
  place: 'lugar', Place: 'Lugar', thePlace: 'el lugar', ofThePlace: 'del lugar', toThePlace: 'al lugar', aPlace: 'un lugar', places: 'lugares', ofThePlaces: 'de los lugares',
  treasurePlace: 'Árbol del Tesoro', inTreasurePlace: 'en el Árbol del Tesoro',
  map: 'Mapa del bosque',
  coin: 'bellotas de oro', coinEmoji: '🌰', coinIco: 'acorn', coinsArt: '🌰💎🌰',
  flagEmoji: '🚩', profileEmoji: '🌳',
  startIco: 'balloon', go: '¡A volar! 🎈', play: '¡A jugar! 🍄', closeCredits: '¡A volar!',
  shareHead: '🌳 ¡Soy {name} y juego a La Búsqueda del Tesoro del Bosque!', shareTitle: 'Mi tesoro del bosque', notOurQr: 'Ese QR no es un tesoro del bosque.',
  curriculum: 'Contenidos basados en el currículo de 3.º de Primaria de Andalucía (LOMLOE): Lengua Castellana, Matemáticas, Conocimiento del Medio (Ciencias de la Naturaleza y Ciencias Sociales) e Inglés.',
  say: {
    welcome: '¡Hola! Soy Canela, la zorrita del bosque. Vamos a volar en globo para encontrar el tesoro que esconde el árbol más viejo.',
    askName: '¿Cómo te llamas?',
    chooseAvatar: 'Ahora elige quién viajará en el globo. Toca el que más te guste.',
    tutoMap: 'Este es el mapa del bosque. Toca un lugar y tu globo volará hasta allí.',
    tutoPath: 'En cada lugar hay un camino de retos. Empieza por el que dice «¡Aquí!».'
  },
  // Ambiente del mapa y música (las opciones están en www/js/map.js › ESCENAS y www/js/audio.js › MUSICAS)
  escena: 'bosque',
  musica: 'bosque',
  // Códigos de amigo. NO cambies nada de esto en un curso publicado: los códigos ya compartidos dejarían de valer.
  codigo: { marca: 'TP3', version: 5, sal: 0x33, medallas: ['lengua', 'mates', 'ciencias', 'sociedad', 'ingles'] }
};
