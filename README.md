# La Búsqueda del Tesoro (2º Primaria) ⛵🏴‍☠️

App educativa para Android dirigida a niños y niñas de **2.º de Primaria (7-8 años)**, basada en el currículo de Andalucía (LOMLOE). El niño navega en un barco pirata por un mapa de islas, conquista niveles, gana piezas del tesoro y medallas, y compara su tesoro con sus amigos mediante códigos.

Desarrollada por **Nacho Rodríguez, alias «el papá de Aitana»**.

Es **gratis y sin anuncios**, funciona sin internet una vez instalada y no pide cuentas ni datos personales. Se descarga desde su web: **https://labusquedadeltesoro.com**

## Qué incluye

| Isla | Niveles | Contenido |
|---|---|---|
| 📚 Lengua (Isla de las Letras) | 25 | Sílabas trabadas, c/qu, c/z, g/j/gu/gü, m antes de p y b, r/rr, mayúsculas y signos, singular/plural, masculino/femenino, nombre, adjetivo, verbo y tiempos, oraciones, sinónimos, antónimos, orden alfabético, familias de palabras y 7 lecturas |
| 🔢 Matemáticas (Isla de los Números) | 25 | Números hasta el 999, comparar y ordenar, series, sumas y restas con y sin llevadas, cálculo mental, tablas del 2 al 10, problemas de 1 y 2 pasos, reloj, euros, medidas, calendario, figuras y cuerpos |
| 🌿 Ciencias (Isla de la Naturaleza) | 22 | Seres vivos, vertebrados e invertebrados, alimentación animal, plantas, cuerpo humano, sentidos, salud, agua, tiempo atmosférico, Sol y Luna, provincias, paisajes, naturaleza y patrimonio de Andalucía, profesiones, seguridad vial, reciclaje y materiales |
| 🇬🇧 Inglés (Isla del Inglés) | 20 | Colours, numbers 1-20, animals, family, body, school, toys and house, food, clothes, weather, days, greetings, feelings, *I can / I have got* y 4 lecturas en inglés |

En total: **92 niveles, más de 1.200 preguntas escritas, 85 fichas y lecturas**, y ejercicios de Matemáticas generados sin fin (cada partida es distinta). Cada partida toma 8-10 preguntas al azar del banco del nivel.

**Mecánicas:** lectura o ficha antes de jugar (con botón de escuchar), 12 tipos de ejercicio (opción múltiple, completar, verdadero/falso, ordenar sílabas/palabras, relacionar, teclado numérico, reloj analógico, monedas, poner el reloj en hora, pagar, colorear fracciones y clasificar en grupos), 3 pistas por nivel (el acierto con pista cuenta la mitad para las estrellas), repaso de los fallos al acabar, 1-3 estrellas, pieza del tesoro por nivel (bronce, plata u oro según las estrellas), bandera en el nivel conquistado, banderas en las islas, medalla al completar una isla, galería de 10 piratas ilustrados con premios desbloqueables (marcos por medalla y compañeros por trofeos), 7 mascotas con nombre editable, zona de padres con progreso, ajustes y límite de tiempo diario, modos claro/suave/oscuro y códigos de tesoro con QR para comparar con amigos sin servidor. Un amigo se puede añadir escaneando su QR, escribiendo su código a mano o tocando el enlace que comparte por WhatsApp; si ya estaba en la lista, se actualiza su tesoro en lugar de duplicarse (también con el código escrito a mano) y no se puede añadir el código propio. La cámara solo se usa para leer el QR y nada sale del móvil. En los créditos hay un botón para escribir un correo y otro para hacer un donativo con PayPal; fuera de la zona de padres los dos piden antes el control de adultos.

## Estructura

```
www/                     ← la app (HTML + CSS + JS sin empaquetador)
  index.html
  css/app.css
  js/                    ← lógica: no contiene ninguna pregunta
    app.js               pantallas y navegación
    map.js               mapa, islas y barco animado
    game.js              motor de niveles
    generators.js        generadores de ejercicios de Matemáticas
    content.js           carga del contenido
    store.js             guardado local versionado
    audio.js             voz (ElevenLabs → TTS nativo → Web Speech) y efectos
    avatar.js, friends.js, fx.js, numwords.js, platform.js, util.js
  content/               ← TODO el contenido, en JSON
    manifest.json        índice + contentVersion
    islands/*.json       una isla por archivo
    avatar.json          galería de piratas, marcos y compañeros
    mascots.json         mascotas y frases de ánimo
    treasure.json        piezas del tesoro y medallas
  audio/                 locuciones de ElevenLabs (opcional) + clips.json
  fonts/                 Fredoka y Nunito (funcionan sin conexión)
android/                 proyecto Android generado por Capacitor
tools/                   validador, servidor local, script de ElevenLabs e instalador para Windows
docs/                    web de descarga (GitHub Pages): portada, guía, privacidad y enlace de amigos
.github/workflows/       compilación automática del APK
```

## Dos cursos: 2º (piratas) y 4º (espacio)

El mismo proyecto genera dos apps:

| | 2º · La isla del tesoro | 4º · El tesoro galáctico |
|---|---|---|
| Contenido | `www/` (es la base) | `www/` + lo de `cursos/4/` encima |
| Datos de la app | `cursos/2/curso.json` | `cursos/4/curso.json` |
| Web | `docs/jugar/` (`npm run web`) | `docs/jugar4/` (`npm run web4`) |
| APK | `tools\instalar-android.ps1` | `tools\instalar-android.ps1 -Curso 4` |
| Identificador Android | `es.eltesoropirata.app` | `es.eltesoropirata.cuarto` |
| Probar en el ordenador | `npm run serve` | `npm run serve4` |

- El código (`www/js`, `www/css`) es el mismo para los dos: un arreglo vale para las dos apps.
- `tools/curso.mjs` monta la app de 4º en `build/www4` (no se sube a git).
- Cada curso guarda su partida aparte, también en la web, y los APK se firman con la misma clave.
- Las ilustraciones nuevas de 4º se dejan en `img4\`.

### Todos los cursos a la vez

| | |
|---|---|
| `npm run validate:todo` | Comprueba el contenido de todos los cursos |
| `npm run web:todo` | Comprueba, genera `docs/jugar/`, `docs/jugar4/`... y pone al día la web de descarga |
| `npm run apk:todo` | Compila los APK de todos (`tools\compilar-todo.ps1`; con `-Instalar` también los instala sin borrar la partida) |
| `npm run portada` | Solo pone al día las tarjetas, la versión y el enlace de descarga de la web |

El comprobador da error si a una pregunta le falta la explicación, y avisa si hay emojis que no se ven en móviles antiguos o voces por grabar.

### Añadir un curso

1. `cursos/N/curso.json`: identificador, nombre, colores, versión (`codigo` sube en cada actualización de Android) y su página de la web. Android y la web leen de aquí. Con `apkUrl` se puede poner una dirección de descarga distinta; vacío, se usa el archivo de `docs/`.
2. `cursos/N/js/tema-curso.js`: textos de la temática, `escena` del mapa, `musica` y códigos de amigo. Para otro ambiente u otra música, se añade a `ESCENAS` (`www/js/map.js`) o a `MUSICAS` (`www/js/audio.js`).
3. `cursos/N/css/curso.css`: colores. `cursos/N/index.html`: copia del de 4º con su `data-curso`, título y color.
4. `cursos/N/content/`, `img/` y `audio/`: contenido, ilustraciones y voces.
5. `android/app/src/<flavor>/res/`: iconos y pantalla de inicio. El nombre de la app va en `values/strings.xml` (`npm run validate` avisa si falta). Si el fondo es oscuro, `values/curso.xml` como el de `cuarto`.
6. `docs/<página>.html`, `docs/amigoN.html` y `docs/privacidadN.html`, y los colores de su tarjeta en `docs/estilo.css`.

Códigos de amigo: la marca y la versión no se pueden repetir entre cursos ni cambiar en uno publicado. `TP1` es de 2º, así que 1º debe usar `TP0`. Versiones usadas: 1 y 2 (2º), 3 (4º), 4 (1º), 5 (3º), 6 (5º) y 7 (6º).

### 1º · El tesoro encantado (castillos y dragones)

Funciona igual que 4º, con lo suyo en `cursos/1/` (datos en `cursos/1/curso.json`, web en `docs/jugar1/`). Se prueba con `npm run serve1` y se compila con `tools\instalar-android.ps1 -Curso 1`. Es el único curso en el que se oyen también las preguntas, las respuestas, las pistas y las explicaciones: lo decide `www/js/habla.js`, y `tools/elevenlabs.mjs 1` graba esas mismas frases.

### 3º · El tesoro silvestre (bosque mágico)

Lo suyo está en `cursos/3/` y su web en `docs/jugar3/`. Se prueba con `npm run serve3` y se compila con `tools\compilar-todo.ps1 -Cursos 3`. El personaje elegido viaja dentro del globo (`cursos/3/img/map/globo-{personaje}.webp`). El contenido se genera con `tools/authoring/build_*3.py`; ahí se escribe también lo que debe decir la voz cuando el texto de la ficha no se puede leer tal cual (`VOZ` en `comun3.py`).

### 5º · El tesoro faraónico (antiguo Egipto)

Lo suyo está en `cursos/5/` y su web en `docs/jugar5/`. Se prueba con `npm run serve5` y se compila con `tools\compilar-todo.ps1 -Cursos 5`. El coche va siempre por la carretera: su trazado está en `layout` (`cursos/5/content/manifest.json`) y se calcula con `tools/authoring/carretera5.py`. Si cambian los mapas, hay que volver a lanzarlo. Las imágenes se preparan con `tools/authoring/procesar_img5.py`.

### 6º · El tesoro milenario (viaje en el tiempo)

Lo suyo está en `cursos/6/` y su web en `docs/jugar6/`. Se prueba con `npm run serve6` y se compila con `tools\compilar-todo.ps1 -Cursos 6`. La nave vuela libre: no hay carretera ni trazado que calcular. Las preguntas salen de `tools/authoring/build_*6.py`, los dibujos de `dibujos6.py` y los ejercicios que cambian en cada partida de `www/js/generators6.js`. Las imágenes se preparan con `tools/authoring/procesar_img6.py`. **Las imágenes que hay ahora son provisionales**: no se publica hasta poner las definitivas.

## Probar en el ordenador

```bash
npm install
npm run serve      # abre http://localhost:5173
```

## Generar el APK

### Opción A: GitHub Actions (recomendada, no hace falta instalar nada)

1. Sube esta carpeta a un repositorio (privado) de GitHub en la rama `main`.
2. Cada vez que subas un cambio se ejecuta **Actions → Generar APK**. También puedes lanzarlo a mano con *Run workflow*.
3. Cuando termine, descarga el artefacto **la-busqueda-del-tesoro-apk**: dentro está `la-busqueda-del-tesoro-debug.apk`.
4. Pásalo al móvil o tablet e instálalo (Android pedirá permitir «instalar apps de origen desconocido»).

Para un APK firmado (para Google Play o para actualizar sin desinstalar en varios dispositivos), crea un keystore y añade estos *secrets* al repositorio: `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`.

```bash
keytool -genkey -v -keystore tesoro.keystore -alias tesoro -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 tesoro.keystore   # el resultado va en KEYSTORE_BASE64
```

### Opción B: Android Studio

Requisitos: Node.js 24, JDK 21 y Android Studio.

```bash
npm install
npx cap sync android
npx cap open android     # en Android Studio: Build → Build APK(s)
```

### En Windows con el Android SDK: compilar e instalar en el móvil

Con el móvil conectado por USB y la **Depuración USB** activada (Ajustes → Información del teléfono → pulsa 7 veces en "Número de compilación" → Opciones de desarrollador → Depuración USB):

```powershell
powershell -ExecutionPolicy Bypass -File tools\instalar-android.ps1
```

El script busca solo Node 24, el Android SDK (`ANDROID_HOME` o `%LOCALAPPDATA%\Android\Sdk`) y un JDK 21 (el de Android Studio vale), valida el contenido, hace `cap sync`, compila con Gradle una versión firmada con tu clave propia, deja una copia en `dist\la-busqueda-del-tesoro.apk` y otra en `docs\` (que git no sube), la instala con `adb` y abre la app. Cada instalación **desinstala la versión anterior y borra sus datos**, para probar siempre desde la bienvenida. La primera vez crea la clave en la carpeta `La Busqueda del Tesoro - clave`, al lado de la del proyecto, con su contraseña al lado: **guarda una copia de esa carpeta**, porque sin ella las nuevas versiones no se instalan encima de las anteriores. Opciones: `-ConservarDatos` (mantiene la partida), `-SoloCompilar`, `-Limpio`, `-Dispositivo <serial>`, `-SinAbrir`.

## Actualizaciones

Todas las versiones se firman con la **misma clave propia** (carpeta `La Busqueda del Tesoro - clave`, fuera del repositorio; `android/keystore.properties` está en `.gitignore` y nunca se sube). Así, cada APK nuevo se instala **encima** del anterior y se conservan el progreso, los trofeos, los amigos y el pirata. Si se pierde la clave, las versiones nuevas ya no se pueden instalar encima: hay que desinstalar y se pierde la partida.

## La web

La carpeta `docs/` es la web pública, publicada con GitHub Pages desde la rama `main` en **https://labusquedadeltesoro.com** (con HTTPS). Tiene la portada con capturas y descarga del APK, la guía de instalación, preguntas frecuentes, el donativo, la política de privacidad (`privacidad.html`) y `amigo.html`, la página que abren los enlaces de «Compartir mi tesoro» por WhatsApp. Al compartir la web se muestra una vista previa con el mapa de islas (`img/compartir-islas.jpg`). Los APK se publican en GitHub Releases, con su enlace en `apkUrl` de `cursos/N/curso.json`. Más detalles en `docs/LEEME.md`.

## Versión para iPhone y iPad (web instalable)

En iPhone la app no se instala desde la App Store: es una **web instalable** que se abre en Safari desde `https://labusquedadeltesoro.com/jugar/`, se añade a la pantalla de inicio y funciona como una app, a pantalla completa y sin internet. Es la misma app de `www/`, sin cambios: en el navegador, la voz usa la del sistema y el guardado usa el almacenamiento del navegador.

```bash
npm run web         # valida el contenido y genera docs/jugar/ (copia de www/ + manifiesto + iconos + service worker)
npm run serve:web   # sirve docs/ en http://localhost:8080: la web de descarga y /jugar/
```

- `tools/build-web.mjs` copia `www/` a `docs/jugar/`, añade `manifest.webmanifest`, los iconos de `web/icons/` y un `sw.js` que guarda los ~23 MB de la app en el dispositivo la primera vez. Cada vez que se genera, el service worker lleva una huella nueva y los iPhone se actualizan solos al abrir la app con internet.
- Hay que volver a ejecutar `npm run web` siempre que cambie algo de `www/` (contenido, audios, imágenes) y subir `docs/jugar/` con el resto de la web.
- La web de descarga (`docs/index.html`) detecta el sistema: en Android muestra el APK, en iPhone el botón «Jugar en iPhone o iPad» y la guía de tres pasos, y en el ordenador las dos opciones con el QR.
- En iPhone, el enlace de amigo (`amigo.html`) copia la invitación para pegarla en la app, porque una app de la pantalla de inicio no se puede abrir desde un enlace.
- Para probar desde un iPhone en la misma wifi vale la dirección «En la wifi» que muestra `npm run serve:web`, pero sin HTTPS el modo sin internet y la cámara no funcionan. Para probarlo todo, abre un túnel con HTTPS, por ejemplo `cloudflared tunnel --url http://localhost:8080`, y usa en el iPhone la dirección `https://…trycloudflare.com` que muestra.

## El mapa y las ilustraciones

Las ilustraciones están en `www/img/` (hechas con Gemini a partir de los prompts del proyecto):

- `img/map/mapa-vertical.webp` (móvil) y `mapa-horizontal.webp` (tablet en horizontal): fondo del mapa. Encima, la app dibuja una capa animada con los carteles de cada isla y su progreso, banderas de conquista, medallas, nubes, gaviotas, destellos del agua y el barco (`img/map/barco.webp`), que navega de isla en isla dejando estela.
- `img/mascots/*.webp`: las 7 mascotas (en `content/mascots.json`, campo `img`; si falta, se usa el dibujo SVG).
- `img/piratas/*.webp`: los 10 piratas elegibles (cuerpo entero) y su retrato redondo (`*-cara.webp`). `img/premios/`: marcos que se ganan con cada medalla y los compañeros de hombro (lorito con 10 trofeos, monito con 20). Todo se declara en `content/avatar.json`.
- `img/islands/*.webp`: fondos de cada isla (pantalla de niveles y preguntas) y del cofre (`manifest.json` → `bg` de cada isla y `treasureBg`).

Las posiciones sobre cada mapa están en `content/manifest.json` → `map.layouts`, en píxeles de la imagen: `x`, `y` (centro de la isla), `s` (tamaño de la zona táctil), `label` (desplazamiento del cartel) y `dock` (punto donde atraca el barco). Para ajustarlas, abre la app en el navegador con `?mapa` al final de la dirección: se ven las zonas táctiles y un barco fantasma en cada puerto. `npm run validate` comprueba que todas las islas tienen posición y que las imágenes existen.

El barco navega siempre por el mar: `python tools/map-water.py` detecta el agua de cada mapa, guarda en el manifiesto una rejilla de casillas navegables (`water`) y calcula el punto de la playa donde atraca en cada isla (`dock`). La app busca la ruta más corta por esa rejilla y la suaviza. Con `--preview` deja en `dist/rutas-*.png` todas las rutas dibujadas. Necesita Python con `pillow numpy scipy`; solo hay que ejecutarlo si cambias un mapa o mueves una isla.

Para cambiar una ilustración, sustituye el archivo por otro con el mismo nombre (mejor en WebP) y, si es un mapa, ajusta las posiciones y vuelve a ejecutar `tools/map-water.py`.

## La voz

- La app usa el **motor de voz del propio Android** (funciona sin internet si el dispositivo tiene descargadas las voces de **español** e **inglés (Reino Unido)**). En *Zona de padres → Voces del dispositivo* se ve si están instaladas y hay un botón para instalarlas.
- **ElevenLabs (voces fijas):** las preguntas no se leen en voz alta, se leen en pantalla. Todo lo demás que dice la app se genera una vez con ElevenLabs: frases de las mascotas, saludos, presentación, tutorial, fichas, lecturas y las palabras en inglés de los ejercicios de escuchar y relacionar (unos 28.500 caracteres).

En PowerShell, desde la carpeta del proyecto:

```powershell
$env:ELEVENLABS_API_KEY = "tu_clave"            # ElevenLabs → Developers → API Keys
node tools/elevenlabs.mjs --dry                   # solo cuenta caracteres, no gasta nada
node tools/elevenlabs.mjs --voice ID_VOZ_ES --voice-en ID_VOZ_EN --nombre Aitana
.\tools\instalar-android.ps1                     # compila e instala con los audios
```

- `ID_VOZ_ES` / `ID_VOZ_EN`: en *Voices*, abre la voz y copia su *Voice ID*. Para inglés conviene una voz británica.
- `--nombre Aitana` genera también las 3 frases que dicen el nombre del niño o niña.
- Los MP3 quedan en `www/audio/` y van dentro del APK, así que suenan sin internet. Lo que no tenga audio lo lee la voz del dispositivo. Volver a ejecutarlo solo genera lo que falta; si cambias un texto, solo se genera ese.

## Añadir o cambiar contenido

Todo está en `www/content/`. La interfaz no tiene preguntas escritas dentro.

1. Edita o añade niveles en `content/islands/<isla>.json`.
2. **No cambies nunca el `id` de un nivel existente**: el progreso, las estrellas y el tesoro se guardan por `id`. Añadir niveles nuevos al final de una isla es siempre seguro.
3. Sube `contentVersion` en `content/manifest.json`.
4. Ejecuta `npm run validate` para comprobar que no hay errores.
5. Genera un APK nuevo. Al instalarlo encima, se conservan el progreso, los trofeos, los amigos y el pirata.

Para añadir una **isla nueva**: crea `content/islands/nueva.json` (mismo formato), añádela a `manifest.json` con su posición en el mapa (`map: {x, y}` en un lienzo de 1000×1000) y un `art` (`book`, `numbers`, `jungle`, `tower` o `generic`), y añade sus piezas a `treasure.json` y su medalla en `treasure.json → medals`.

### Formato de un nivel

```json
{
  "id": "len-orto-9",
  "zone": "orto",
  "title": "Palabras con h",
  "emoji": "🥚",
  "count": 8,
  "reading": { "kind": "ficha", "title": "La h no suena", "text": "…" },
  "items": [ … ],
  "gen": [ { "g": "add", "n": 6, "min": 10, "max": 99, "carry": true } ]
}
```

- `reading.kind`: `ficha` (explicación) o `lectura` (texto con preguntas). `reading.lang: "en"` para textos en inglés y `reading.es` para la traducción opcional.
- `count`: preguntas por partida (8 por defecto). Se eligen al azar entre `items` y las generadas con `gen`.

### Tipos de pregunta (`t`)

| Tipo | Campos | Ejemplo |
|---|---|---|
| `mc` (por defecto) | `q`, `a`, `o` (distractores), `pic` (emoji), `show` (texto grande), `wide`, `fixed` (orden fijo de opciones) | `{"q":"¿Qué palabra es un verbo?","a":"saltar","o":["sapo","verde"]}` |
| `fill` | como `mc`, con `show` que contiene `___` | `{"t":"fill","q":"¿m o n?","show":"ca___pana","a":"m","o":["n"]}` |
| `tf` | `q`, `a`: `true`/`false` | `{"t":"tf","q":"La ballena es un pez.","a":false}` |
| `order` | `q`, `a` (piezas en orden), `sep` (`""` sílabas, `" "` palabras), `x` (piezas trampa) | `{"t":"order","q":"Ordena","a":["plá","ta","no"]}` |
| `match` | `q`, `p` (parejas), `enSide: "L"` para pronunciar en inglés la columna izquierda | `{"t":"match","q":"Une","p":[["dog","perro"],["cat","gato"]]}` |
| `num` | `q`, `a` (número) | `{"t":"num","q":"¿Cuántas patas tiene una araña?","a":8}` |
| `clock` / `coins` | los crean los generadores `clock` y `coins` | |
| `sort` | `q`, `g` (2 o 3 grupos con sus elementos; en cada partida salen 3 de cada uno, o 2 si hay tres grupos), `per` (para cambiar esa cantidad) | `{"t":"sort","q":"¿Está vivo?","g":[["Sí",["perro","árbol","pez"]],["No",["roca","llave","agua"]]]}` |
| `setclock` / `pay` / `paint` | los crean los generadores `setclock`, `pay` y `frac` (con `kinds: ["paint"]`) | |

Campos comunes: `e` (explicación que da la mascota), `hint` (pista propia; sin ella se quita una opción, se coloca una pieza o se acota el resultado), `en` (texto que se pronuncia en inglés), `listen: true` (solo se oye, no se ve), `sayAfter` y `sayLang` (lo que se pronuncia al responder).

### Generadores de Matemáticas (`gen`)

`add`, `sub` (`min`, `max`, `min2`, `max2`, `carry`), `mul` (`tables`), `mulsum`, `emojimul`, `missing`, `compare`, `place`, `words`, `seq` (`steps`, `down`), `neighbor`, `evenodd`, `double`, `sortnums`, `round10`, `clock` (`modes`: `oclock`, `half`, `quarter`, `quarterto`, `five`), `digital`, `coins`, `setclock` (como `clock`), `pay` (`values`, `maxCoins`), `parity`, `change`, `shape` y `problem` (plantillas con variables, ver `mates.json`).

El vocabulario de Inglés se genera con `python3 tools/authoring/build_ingles.py` a partir de listas de palabras: edita las listas y vuelve a ejecutarlo.

## Guardado y privacidad

Todo se guarda solo en el dispositivo (Capacitor Preferences, con copia en `localStorage`). El guardado lleva número de esquema (`schema`) para migrarlo en futuras versiones sin perder nada. La app no envía datos a ningún servidor; el código de amigo que se escribe a mano lleva solo números (trofeos, estrellas, doblones, medallas), el aspecto del pirata y una marca anónima para no duplicar amigos, sin nombres. El QR y el enlace de WhatsApp añaden además el nombre que el niño eligió en la app (hasta 14 letras), y solo se comparten cuando el usuario decide enseñarlos o enviarlos.

## Créditos

App desarrollada por Nacho Rodríguez, alias «el papá de Aitana». Tipografías Fredoka y Nunito (SIL Open Font License). Hecha con Capacitor.
