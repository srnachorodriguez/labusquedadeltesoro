# Web de descarga

Esta carpeta es la web de La Búsqueda del Tesoro, lista para GitHub Pages:

- `index.html`: portada con las tarjetas de los cursos.
- `segundo.html` y `cuarto.html`: la página de cada curso, con descarga, guía de instalación, preguntas y donación.
- `jugar/` (2º) y `jugar4/` (4º): las apps para iPhone y navegador. `jugar2/` solo redirige a `jugar/`, que no se mueve para que nadie pierda su partida ni su icono.
- `amigo.html`: página a la que apuntan los enlaces de "Compartir por WhatsApp".
- `privacidad.html`: política de privacidad.
- `la-busqueda-del-tesoro.apk`: la copia el script `tools/instalar-android.ps1` cada vez que compila.

Las tarjetas, la versión y el enlace de descarga salen de `cursos/N/curso.json`: cámbialos allí y ejecuta `npm run portada`. Lo que hay entre las marcas `auto:` no se edita a mano. El enlace de PayPal está al final de cada página.
