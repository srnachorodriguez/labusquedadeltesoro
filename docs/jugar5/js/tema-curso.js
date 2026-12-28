// Ficha de 5º (antiguo Egipto): textos, ambiente del mapa, música y códigos de amigo.
// Sustituye a www/js/tema-curso.js (la de 2º) al montar la app de 5º.
// Lo que va en «say» se oye en voz alta: tools/elevenlabs.mjs lo locuta para cada curso.
export default {
  sinVoz: true, // hasta que se graben las voces: ni botones de escuchar ni preguntas de oír
  curso: '5º de Primaria',
  titles: ['Exploradora', 'Explorador', 'Arqueóloga', 'Arqueólogo', 'Escriba'],
  titleDefault: 'Escriba',
  kidDefault: 'amigo',
  firstMascot: 'nefer',
  avatar: 'personaje', Avatar: 'Personaje', avatarDe: 'apodo de explorador',
  friend: 'Amigo explorador', aFriend: 'un amigo explorador', goodPlayers: 'buenos amigos',
  place: 'lugar', Place: 'Lugar', thePlace: 'el lugar', ofThePlace: 'del lugar', toThePlace: 'al lugar', aPlace: 'un lugar', places: 'lugares', ofThePlaces: 'de los lugares',
  treasurePlace: 'Gran Pirámide', inTreasurePlace: 'en la Gran Pirámide',
  map: 'Mapa de Egipto',
  coin: 'gemas del Nilo', coinEmoji: '💎', coinIco: 'gema', coinsArt: '💎🏺💎',
  flagEmoji: '🚩', profileEmoji: '🏺',
  startIco: 'coche', go: '¡En marcha! 🚙', play: '¡A jugar! 🏺', closeCredits: '¡En marcha!',
  invita: 'Ven a mi pirámide', aTuGrupo: 'a tu pirámide',
  shareHead: '🏺 ¡Soy {name} y juego a La Búsqueda del Tesoro Faraónico!', shareTitle: 'Mi tesoro faraónico', notOurQr: 'Ese QR no es un tesoro faraónico.',
  curriculum: 'Contenidos basados en el currículo de 5.º de Primaria de Andalucía (LOMLOE): Lengua Castellana, Matemáticas, Conocimiento del Medio (Ciencias de la Naturaleza y Ciencias Sociales) e Inglés.',
  say: {
    welcome: '¡Hola! Soy Nefer, la gata del faraón. Vamos a recorrer Egipto en coche para encontrar el tesoro que guarda la Gran Pirámide.',
    askName: '¿Cómo te llamas?',
    chooseAvatar: 'Ahora elige quién conducirá el coche. Toca el que más te guste.',
    tutoMap: 'Este es el mapa de Egipto. Toca un lugar y tu coche irá por la carretera hasta allí.',
    tutoPath: 'En cada lugar hay un camino de retos. Empieza por el que dice «¡Aquí!».'
  },
  // Ambiente del mapa y música (las opciones están en www/js/map.js › ESCENAS y www/js/audio.js › MUSICAS)
  escena: 'desierto',
  musica: 'egipto',
  // Códigos de amigo. NO cambies nada de esto en un curso publicado: los códigos ya compartidos dejarían de valer.
  codigo: { marca: 'TP5', version: 6, sal: 0x55, medallas: ['lengua', 'mates', 'ciencias', 'sociedad', 'ingles'] }
};
