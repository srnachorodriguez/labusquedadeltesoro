# Web de descarga

Esta carpeta es la web de La Búsqueda del Tesoro, lista para GitHub Pages:

- `index.html`: portada con todos los cursos. Su diseño (`portada.css`, sobre las piezas de `estilo.css`) va cambiando solo entre los de las apps publicadas. Cada curso necesita sus dibujos `img/portadaN-ancha.webp` (1920 × 1080) e `img/portadaN-alta.webp` (móvil, 1000 × 2229) y su bloque `.temaN` en `portada.css`; `tools/portada.mjs` lo comprueba y los añade. El icono es `img/icono-general.webp`. `img/portada-ancha.webp` y `img/portada-alta.webp` son el valle de la primera portada, que ya no se muestra.
- `segundo.html` y `cuarto.html`: la página de cada curso, con descarga, guía de instalación, preguntas y donación. Su diseño está en `estilo.css`.
- `jugar/` (2º) y `jugar4/` (4º): las apps para iPhone y navegador. `jugar2/` solo redirige a `jugar/`, que no se mueve para que nadie pierda su partida ni su icono.
- `amigo.html`: página a la que apuntan los enlaces de "Compartir por WhatsApp".
- `privacidad.html`: política de privacidad.
- `la-busqueda-del-tesoro.apk`: la copia el script `tools/instalar-android.ps1` cada vez que compila.

Las siete preguntas que salen a la vez en la portada y en cada curso (gratis, seguridad, Google Play, móviles, internet, hermanos y datos) se escriben una sola vez en `tools/preguntas.mjs`; `npm run portada` las copia a todas las páginas. La página de un curso nuevo necesita sus marcas `auto:pregunta-…`, y su `curso.json`, el archivo de privacidad en `pagina.privacidad`. Las demás preguntas se escriben a mano en cada página.

Las tarjetas, la versión y el enlace de descarga salen de `cursos/N/curso.json`: cámbialos allí y ejecuta `npm run portada`. Lo que hay entre las marcas `auto:` no se edita a mano. El enlace de PayPal está al final de cada página.
