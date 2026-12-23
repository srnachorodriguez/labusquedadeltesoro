// Preguntas de las familias que salen a la vez en la portada y en la página de cada curso.
// Se escriben solo aquí: tools/portada.mjs las copia a todas las páginas.
// Las demás preguntas (edad, contenidos, instalar, amigos…) se escriben a mano en la página de cada curso.
//
// Cada una tiene el título de la portada («portada», para todas las apps), el de la página de un curso («curso»)
// y la respuesta, que puede cambiar según la página: D son los datos del curso, o null en la portada.
// D.megas es lo que ocupa su APK.
export const PREGUNTAS = {
  gratis: {
    portada: '¿Son gratis? ¿Tienen anuncios o compras?',
    curso: '¿Tiene anuncios o compras?',
    respuesta: () => 'No hay anuncios, ni compras, ni suscripciones. Es todo gratis y lo seguirá siendo. Si queréis apoyar el proyecto, hay un botón de donación opcional, que dentro de la app está siempre detrás del control de padres.',
  },
  segura: {
    portada: '¿Son seguras? ¿Por qué sale un aviso al instalarlas?',
    curso: '¿Es segura? ¿Por qué sale un aviso?',
    respuesta: () => 'Android avisa siempre que una app no viene de Google Play, aunque sea segura. Nuestras apps no tienen anuncios, no piden cuenta, no recogen datos y funcionan sin internet. Solo piden la cámara para leer el QR de los amigos, y únicamente cuando se toca ese botón.',
  },
  play: {
    portada: '¿Por qué no están en Google Play?',
    curso: '¿Por qué no está en Google Play?',
    respuesta: () => 'Estas apps las hace un padre en su tiempo libre, sin ánimo de lucro. Publicar una app infantil en Google Play tiene requisitos y costes extra. Quizá lleguen en el futuro; mientras tanto, esta web es la forma más sencilla de compartirlas.',
  },
  moviles: {
    portada: '¿En qué móviles y tablets funcionan? ¿Y en iPhone?',
    curso: '¿En qué móviles y tablets funciona?',
    respuesta: D => 'En cualquier móvil o tablet con Android 8 o superior, y en iPhone y iPad con iOS 16.4 o superior. '
      + (D ? `En Android ocupa unos ${D.megas} MB. En tablets y en horizontal, la app se adapta a la pantalla.`
        : 'En iPhone y iPad no se instalan desde la App Store: se añaden a la pantalla de inicio desde Safari. En la página de cada curso está explicado paso a paso.'),
  },
  internet: {
    portada: '¿Necesitan internet?',
    curso: '¿Necesita internet?',
    respuesta: () => 'Solo para la descarga (en iPhone, para abrir la app la primera vez desde su icono). Después se puede jugar en el coche, en el parque o en modo avión.',
  },
  hermanos: {
    portada: '¿Pueden jugar varios hermanos en el mismo móvil?',
    curso: '¿Pueden jugar varios hermanos en el mismo móvil?',
    respuesta: () => 'Si son de cursos distintos, sí: cada uno juega en la app de su curso y las partidas no se mezclan. Si son del mismo curso, de momento cada app guarda un solo jugador por dispositivo. Para que juegue otro niño desde el principio, en la Zona de padres está la opción «Empezar desde cero», que borra la partida anterior.',
  },
  datos: {
    portada: '¿Qué datos guardan?',
    curso: '¿Qué datos guarda?',
    respuesta: (D, lista) => 'Todo se queda en el propio dispositivo: el nombre que elijáis, las estrellas y los trofeos. No se envía nada a ningún servidor. '
      + (D ? `<a href="${D.pagina.privacidad}">Política de privacidad</a>.`
        : `Política de privacidad de ${lista.map(x => `<a href="${x.pagina.privacidad}">${x.curso}º</a>`).join(', ').replace(/, (?=[^,]*$)/, ' y ')}.`),
  },
};
