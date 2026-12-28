# Web de descarga

Esta carpeta es la web de La Búsqueda del Tesoro, lista para GitHub Pages:

- `index.html`: portada con todos los cursos. Su diseño (`portada.css`, sobre las piezas de `estilo.css`) va cambiando solo entre los de las apps publicadas. Cada curso necesita sus dibujos `img/portadaN-ancha.webp` (1920 × 1080) e `img/portadaN-alta.webp` (móvil, 1000 × 2229) y su bloque `.temaN` en `portada.css`; `tools/portada.mjs` lo comprueba y los añade. El icono es `img/icono-general.webp`. `img/portada-ancha.webp` y `img/portada-alta.webp` son el valle de la primera portada, que ya no se muestra.
- `primero.html`, `segundo.html`, `tercero.html`, `cuarto.html`, `quinto.html` y `sexto.html`: la página de cada curso, con descarga, guía de instalación, preguntas y donación. Su diseño está en `estilo.css`.
- `jugar1/` (1º), `jugar/` (2º), `jugar3/` (3º), `jugar4/` (4º), `jugar5/` (5º) y `jugar6/` (6º): las apps para iPhone y navegador. `jugar2/` solo redirige a `jugar/`, que no se mueve para que nadie pierda su partida ni su icono.
- `amigo.html` (y `amigo1.html`, `amigo3.html`, `amigo4.html`, `amigo5.html`, `amigo6.html`): página a la que apuntan los enlaces de "Compartir por WhatsApp". Todas usan `js/amigo.js`; en Android abren la app, en iPhone copian el código y, si hay una partida en ese navegador, ofrecen añadir ahí al amigo.
- `privacidad.html` (y `privacidad1.html`, `privacidad3.html`, `privacidad4.html`, `privacidad5.html`, `privacidad6.html`): política de privacidad.
- Los APK no se suben con esta carpeta: van a GitHub Releases y su enlace está en `apkUrl` de `cursos/N/curso.json` (con el tamaño en `pagina.megas`). En cada versión nueva: primero se sube el APK a una publicación nueva (`primero-1.0.1`, `segundo-1.0.5`…), después se cambia el enlace y al final se publica la web. `tools/instalar-android.ps1` deja aquí una copia al compilar, que git no sube.

Las siete preguntas que salen a la vez en la portada y en cada curso (gratis, seguridad, Google Play, móviles, internet, hermanos y datos) se escriben una sola vez en `tools/preguntas.mjs`; `npm run portada` las copia a todas las páginas. La página de un curso nuevo necesita sus marcas `auto:pregunta-…`, y su `curso.json`, el archivo de privacidad en `pagina.privacidad`. Las demás preguntas se escriben a mano en cada página.

`npm run portada` (que también se lanza con `npm run web:todo`) genera además, sin tocar nada a mano:

- `primero-contenidos.html`, `segundo-contenidos.html`, `tercero-contenidos.html`, `cuarto-contenidos.html`, `quinto-contenidos.html` y `sexto-contenidos.html`: la lista de zonas y niveles de cada curso, sacada del contenido de la app (`tools/contenidos.mjs`).
- La fila de botones para elegir curso, «Probar sin instalar» (abre `jugar/` o `jugar4/`), el tamaño del APK y el botón de WhatsApp de cada página.
- `sitemap.xml` y los datos para buscadores (marca `auto:google`).

- El contador de visitas, si `web/visitas.json` tiene el código de la cuenta de GoatCounter (y su párrafo en las políticas de privacidad). Cuenta páginas y los botones con `data-goatcounter-click`. `js/visitas.js` es su script, copiado de GoatCounter.
- La sección de opiniones, si hay alguna en `web/opiniones.json`. Solo opiniones reales y con permiso.

`video/juegoN.mp4` es el vídeo de la app que sale arriba en cada curso (520 × 1124, sin sonido, unos 25 segundos), con su primera imagen en `video/juegoN.webp`. `js/video.js` lo reproduce mientras se ve.

`google3166e33e8c4c3e01.html` verifica la web en Google Search Console: no se borra ni se cambia.

`404.html` es la página que muestra GitHub Pages cuando la dirección no existe, y `robots.txt` indica a los buscadores dónde está el mapa del sitio. Las guías de instalación son plegables (`.guia`): en el móvil se abre sola la de su sistema.

Las tarjetas, la versión y el enlace de descarga salen de `cursos/N/curso.json`: cámbialos allí y ejecuta `npm run portada`. Lo que hay entre las marcas `auto:` no se edita a mano. El enlace de PayPal está al final de cada página.
