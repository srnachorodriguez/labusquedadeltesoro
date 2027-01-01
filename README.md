# La Búsqueda del Tesoro 🗺️

**[labusquedadeltesoro.com](https://labusquedadeltesoro.com)** · Juegos para repasar **1.º, 2.º, 3.º y 4.º de Primaria**, basados en el currículo de Andalucía (LOMLOE).

Cada curso es una app con su propia aventura. El niño o la niña viaja por un mapa, supera niveles, gana piezas del tesoro y medallas, y compara su tesoro con el de sus amigos. Son **gratis y sin anuncios**, funcionan sin internet una vez instaladas y no piden cuentas ni datos personales.

Desarrolladas por **Nacho Rodríguez, alias «el papá de Aitana»**.

| | Curso | Aventura | Android | iPhone, iPad y navegador |
|:---:|---|---|---|---|
| <img src="docs/img/icono1.webp" width="72" alt=""> | **1.º** | [El tesoro encantado](https://labusquedadeltesoro.com/primero.html): castillos y dragones | [Descargar APK](https://github.com/srnachorodriguez/labusquedadeltesoro/releases/download/primero-1.1.2/la-busqueda-del-tesoro-1.apk) (78 MB) | [Jugar](https://labusquedadeltesoro.com/jugar1/) |
| <img src="docs/img/icono.webp" width="72" alt=""> | **2.º** | [El tesoro pirata](https://labusquedadeltesoro.com/segundo.html): islas y piratas | [Descargar APK](https://github.com/srnachorodriguez/labusquedadeltesoro/releases/download/segundo-1.1.2/la-busqueda-del-tesoro.apk) (46 MB) | [Jugar](https://labusquedadeltesoro.com/jugar/) |
| <img src="docs/img/icono3.webp" width="72" alt=""> | **3.º** | [El tesoro silvestre](https://labusquedadeltesoro.com/tercero.html): un bosque mágico en globo | [Descargar APK](https://github.com/srnachorodriguez/labusquedadeltesoro/releases/download/tercero-1.1.2/la-busqueda-del-tesoro-3.apk) (65 MB) | [Jugar](https://labusquedadeltesoro.com/jugar3/) |
| <img src="docs/img/icono4.webp" width="72" alt=""> | **4.º** | [El tesoro galáctico](https://labusquedadeltesoro.com/cuarto.html): planetas y naves | [Descargar APK](https://github.com/srnachorodriguez/labusquedadeltesoro/releases/download/cuarto-1.1.2/la-busqueda-del-tesoro-4.apk) (55 MB) | [Jugar](https://labusquedadeltesoro.com/jugar4/) |

Versión actual de las cuatro: **1.1.2**. La guía de instalación de cada una está en su página.

## Qué incluye

| Niveles | 1.º | 2.º | 3.º | 4.º |
|---|---:|---:|---:|---:|
| 📚 Lengua | 41 | 41 | 54 | 44 |
| 🔢 Matemáticas | 36 | 37 | 55 | 46 |
| 🌿 Ciencias | 31 (Conocimiento del Medio) | 34 | 35 | 24 |
| 🏛️ Sociedad | (en Medio) | (en Ciencias) | 30 | 23 |
| 🇬🇧 Inglés | 21 | 28 | 39 | 33 |
| **Total de niveles** | **129** | **140** | **213** | **170** |
| Preguntas escritas | 1.460 | 1.910 | 2.824 | 1.913 |
| Fichas y lecturas | 129 | 133 | 213 | 170 |

En total son **652 niveles y más de 8.100 preguntas escritas**, además de los ejercicios de Matemáticas que se generan en cada partida. La lista completa de niveles está en la web: [1.º](https://labusquedadeltesoro.com/primero-contenidos.html), [2.º](https://labusquedadeltesoro.com/segundo-contenidos.html), [3.º](https://labusquedadeltesoro.com/tercero-contenidos.html) y [4.º](https://labusquedadeltesoro.com/cuarto-contenidos.html).

**Cómo se juega**

- Casi todos los niveles empiezan con una ficha o una lectura, que se puede escuchar. Después vienen las preguntas, elegidas al azar entre las del nivel.
- Hay 13 tipos de ejercicio: elegir, completar, verdadero o falso, ordenar, relacionar, clasificar, tocar en el dibujo o en la frase, escribir el número, leer el reloj, ponerlo en hora, contar monedas, pagar y colorear fracciones.
- Hay 3 pistas por nivel. Un acierto con pista cuenta la mitad para las estrellas. Al acabar se repasan los fallos.
- Cada nivel da de 1 a 3 estrellas y una pieza del tesoro de bronce, plata u oro. Al completar una zona se gana su medalla.
- Se elige entre 12 personajes y una mascota, a la que se puede cambiar el nombre. Con las medallas se ganan marcos, y con 10 y 20 trofeos, compañeros.

**Amigos.** Cada tesoro tiene un código. Un amigo se añade escaneando su QR, escribiendo su código o tocando el enlace que comparte por WhatsApp. Si ya estaba en la lista, se actualiza. La cámara solo se usa para leer el QR y la imagen no sale del móvil.

**Zona de padres.** Muestra el progreso y permite poner un límite de tiempo diario, elegir los colores (claro, suave, oscuro o como el móvil) y exportar o importar una copia de seguridad del avance.

## Cómo está hecho

Es HTML, CSS y JavaScript sin empaquetador, convertido en app de Android con [Capacitor](https://capacitorjs.com). **El mismo código genera todas las apps**: un arreglo en `www/js` o `www/css` vale para todos los cursos.

```
www/                     ← el código común y el contenido de 2º
  index.html
  css/app.css
  js/                    ← lógica: no contiene ninguna pregunta
    app.js               pantallas y navegación
    map.js               mapa, zonas y vehículo animado
    game.js              motor de niveles
    manipular.js         ejercicios de reloj, monedas, fracciones y clasificar
    generators*.js       generadores de ejercicios de Matemáticas
    pistas.js            pistas de Matemáticas
    content.js           carga del contenido
    store.js             guardado local versionado
    audio.js, habla.js   voces grabadas, música y efectos
    tema-curso.js        textos y ambiente de 2º (cada curso tiene el suyo)
    avatar.js, friends.js, scan.js, fx.js, platform.js, util.js…
  content/               ← TODO el contenido de 2º, en JSON
    manifest.json        índice, mapa y contentVersion
    islands/*.json       una zona por archivo
    avatar.json          personajes, marcos y compañeros
    mascots.json         mascotas y frases de ánimo
    treasure.json        piezas del tesoro y medallas
  img/                   ilustraciones de 2º
  audio/                 voces de 2º + clips.json
  fonts/                 Fredoka y Nunito (funcionan sin conexión)
cursos/N/                ← lo propio de cada curso: curso.json, contenido, imágenes, voces y colores
android/                 proyecto Android, con una variante por curso
tools/                   validador, servidor local, generadores de la web y de las voces, e instalador para Windows
docs/                    la web (GitHub Pages) y las versiones para iPhone y navegador
web/                     iconos de la web instalable y opiniones de familias
```

## Los cursos

| | 1º | 2º | 3º | 4º |
|---|---|---|---|---|
| Contenido | `cursos/1/` | `www/` (es la base) | `cursos/3/` | `cursos/4/` |
| Datos de la app | `cursos/1/curso.json` | `cursos/2/curso.json` | `cursos/3/curso.json` | `cursos/4/curso.json` |
| Probar en el ordenador | `npm run serve1` | `npm run serve` | `npm run serve3` | `npm run serve4` |
| Versión web | `docs/jugar1/` | `docs/jugar/` | `docs/jugar3/` | `docs/jugar4/` |
| Identificador Android | `es.eltesoropirata.primero` | `es.eltesoropirata.app` | `es.eltesoropirata.tercero` | `es.eltesoropirata.cuarto` |

- `tools/curso.mjs` monta cada app en `build/wwwN`, con `www/` y lo de `cursos/N/` encima. Esa carpeta no se sube a git.
- Cada curso guarda su partida aparte, también en la web, y todos los APK se firman con la misma clave.
- Las ilustraciones originales de cada curso van en `imgN\`, que tampoco se sube a git.

### Todos los cursos a la vez

| | |
|---|---|
| `npm run validate:todo` | Comprueba el contenido de todos los cursos |
| `npm run web:todo` | Comprueba, genera las versiones web de todos y pone al día la web de descarga |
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

Códigos de amigo: la marca y la versión no se pueden repetir entre cursos ni cambiar en uno publicado. `TP1` es de 2º, así que 1º debe usar `TP0`. Versiones usadas: 1 y 2 (2º), 3 (4º), 4 (1º) y 5 (3º); libres: 6 y 7.

### 1º · El tesoro encantado (castillos y dragones)

Funciona igual que 4º, con lo suyo en `cursos/1/` (datos en `cursos/1/curso.json`, web en `docs/jugar1/`). Se prueba con `npm run serve1` y se compila con `tools\instalar-android.ps1 -Curso 1`. Es el único curso en el que se oyen también las preguntas, las respuestas, las pistas y las explicaciones: lo decide `www/js/habla.js`, y `tools/elevenlabs.mjs 1` graba esas mismas frases.

### 3º · El tesoro silvestre (bosque mágico)

Lo suyo está en `cursos/3/` y su web en `docs/jugar3/`. Se prueba con `npm run serve3` y se compila con `tools\compilar-todo.ps1 -Cursos 3`. El personaje elegido viaja dentro del globo (`cursos/3/img/map/globo-{personaje}.webp`). El contenido se genera con `tools/authoring/build_*3.py`; ahí se escribe también lo que debe decir la voz cuando el texto de la ficha no se puede leer tal cual (`VOZ` en `comun3.py`).

## Probar en el ordenador

```bash
npm install
npm run serve      # 2º, en http://localhost:5173
npm run serve4     # otro curso (serve1, serve3 o serve4), en http://localhost:8080
```

## Generar el APK

Requisitos: Node.js 24, JDK 21 y el Android SDK (Android Studio trae los dos últimos).

### En Windows con el Android SDK: compilar e instalar en el móvil

Con el móvil conectado por USB y la **Depuración USB** activada (Ajustes → Información del teléfono → pulsa 7 veces en "Número de compilación" → Opciones de desarrollador → Depuración USB):

```powershell
powershell -ExecutionPolicy Bypass -File tools\instalar-android.ps1            # 2º
powershell -ExecutionPolicy Bypass -File tools\instalar-android.ps1 -Curso 4   # otro curso
```

El script busca solo Node 24, el Android SDK (`ANDROID_HOME` o `%LOCALAPPDATA%\Android\Sdk`) y un JDK 21 (el de Android Studio vale), valida el contenido, hace `cap sync`, compila con Gradle una versión firmada con tu clave propia, deja una copia del APK en `dist\` y otra en `docs\` (que git no sube), la instala con `adb` y abre la app. Cada instalación **desinstala la versión anterior y borra sus datos**, para probar siempre desde la bienvenida. La primera vez crea la clave en la carpeta `La Busqueda del Tesoro - clave`, al lado de la del proyecto, con su contraseña al lado: **guarda una copia de esa carpeta**, porque sin ella las nuevas versiones no se instalan encima de las anteriores. Opciones: `-Curso N`, `-ConservarDatos` (mantiene la partida), `-SoloCompilar`, `-SoloInstalar` (el último APK compilado), `-Limpio`, `-Dispositivo <serial>`, `-SinAbrir`.

### Con Android Studio (solo 2º)

```bash
npm install
npx cap sync android
npx cap open android     # en Android Studio: Build → Build APK(s), con la variante «segundo»
```

## Actualizaciones

Todas las versiones se firman con la **misma clave propia** (carpeta `La Busqueda del Tesoro - clave`, fuera del repositorio; `android/keystore.properties` está en `.gitignore` y nunca se sube). Así, cada APK nuevo se instala **encima** del anterior y se conservan el progreso, los trofeos, los amigos y el personaje. Si se pierde la clave, las versiones nuevas ya no se pueden instalar encima: hay que desinstalar y se pierde la partida, salvo que antes se exporte una copia de seguridad.

## La web

La carpeta `docs/` es la web pública, publicada con GitHub Pages desde la rama `main` en **https://labusquedadeltesoro.com**. Tiene la portada con todos los cursos, una página por curso con la descarga, la guía de instalación y las preguntas frecuentes, la lista de contenidos, las políticas de privacidad y las páginas que abren los enlaces de amigo. Los APK se publican en GitHub Releases, con su enlace en `apkUrl` de `cursos/N/curso.json`. Más detalles en [`docs/LEEME.md`](docs/LEEME.md).

## Versión para iPhone y iPad (web instalable)

En iPhone las apps no se instalan desde la App Store: cada una es una **web instalable** que se abre en Safari (por ejemplo, `https://labusquedadeltesoro.com/jugar/`), se añade a la pantalla de inicio y funciona a pantalla completa y sin internet. Es la misma app que en Android, con las mismas voces. La partida se guarda en el navegador.

```bash
npm run web:todo    # comprueba el contenido y genera docs/jugar/, docs/jugar1/, docs/jugar3/ y docs/jugar4/
npm run serve:web   # sirve docs/ en http://localhost:8080: la web y las apps
```

- `tools/build-web.mjs` copia la app del curso, añade `manifest.webmanifest`, los iconos de `web/icons*/` y un `sw.js` que guarda toda la app en el dispositivo la primera vez. Cada vez que se genera, el service worker lleva una huella nueva y los iPhone se actualizan solos al abrir la app con internet.
- Hay que volver a generarla siempre que cambie el código, el contenido, los audios o las imágenes, y subir el resultado. Para un solo curso: `npm run web` (2º) o `npm run web4` (4º).
- En iPhone, el enlace de amigo copia la invitación para pegarla en la app, porque una app de la pantalla de inicio no se puede abrir desde un enlace.
- Para probar desde un iPhone en la misma wifi vale la dirección «En la wifi» que muestra `npm run serve:web`, pero sin HTTPS el modo sin internet y la cámara no funcionan. Para probarlo todo, abre un túnel con HTTPS, por ejemplo `cloudflared tunnel --url http://localhost:8080`.

## El mapa y las ilustraciones

Las ilustraciones de 2º están en `www/img/` y las de los demás cursos en `cursos/N/img/` (hechas con Gemini a partir de los prompts del proyecto). Lo que sigue describe 2º; los demás funcionan igual, con su propio vehículo y sus nombres de carpeta:

- `img/map/mapa-vertical.webp` (móvil) y `mapa-horizontal.webp` (tablet en horizontal): fondo del mapa. Encima, la app dibuja una capa animada con los carteles de cada isla y su progreso, banderas de conquista, medallas, nubes, gaviotas, destellos del agua y el barco (`img/map/barco.webp`), que navega de isla en isla dejando estela.
- `img/mascots/*.webp`: las mascotas (en `content/mascots.json`, campo `img`; si falta, se usa el dibujo SVG).
- `img/piratas/*.webp`: los 12 piratas elegibles (cuerpo entero) y su retrato redondo (`*-cara.webp`). `img/premios/`: marcos que se ganan con cada medalla y los compañeros de hombro (lorito con 10 trofeos, monito con 20). Todo se declara en `content/avatar.json`.
- `img/islands/*.webp`: fondos de cada isla (pantalla de niveles y preguntas) y del cofre (`manifest.json` → `bg` de cada isla y `treasureBg`).

Las posiciones sobre cada mapa están en `content/manifest.json` → `map.layouts`, en píxeles de la imagen: `x`, `y` (centro de la isla), `s` (tamaño de la zona táctil), `label` (desplazamiento del cartel) y `dock` (punto donde atraca el barco). Para ajustarlas, abre la app en el navegador con `?mapa` al final de la dirección: se ven las zonas táctiles y un barco fantasma en cada puerto. `npm run validate` comprueba que todas las islas tienen posición y que las imágenes existen.

El barco navega siempre por el mar: `python tools/map-water.py` detecta el agua de cada mapa, guarda en el manifiesto una rejilla de casillas navegables (`water`) y calcula el punto de la playa donde atraca en cada isla (`dock`). La app busca la ruta más corta por esa rejilla y la suaviza. Con `--preview` deja en `dist/rutas-*.png` todas las rutas dibujadas. Necesita Python con `pillow numpy scipy`; solo hay que ejecutarlo si cambias un mapa o mueves una isla.

Para cambiar una ilustración, sustituye el archivo por otro con el mismo nombre (mejor en WebP) y, si es un mapa, ajusta las posiciones y vuelve a ejecutar `tools/map-water.py`.

## La voz

Las voces están **grabadas con ElevenLabs** y van dentro de cada app, así que suenan sin internet. La app **nunca usa la voz del dispositivo**: lo que no tiene grabación no se lee en voz alta.

Se graban las frases de las mascotas, la presentación, el tutorial, las fichas, las lecturas y las palabras en inglés de los ejercicios de escuchar. En 1º se oyen también las preguntas, las respuestas, las pistas y las explicaciones.

En PowerShell, desde la carpeta del proyecto:

```powershell
$env:ELEVENLABS_API_KEY = "tu_clave"            # ElevenLabs → Developers → API Keys
node tools/elevenlabs.mjs --curso 4 --dry         # solo cuenta caracteres, no gasta nada
node tools/elevenlabs.mjs --curso 4 --voice ID_VOZ_ES --voice-en ID_VOZ_EN --muestra   # unas pocas frases de prueba
node tools/elevenlabs.mjs --curso 4 --voice ID_VOZ_ES --voice-en ID_VOZ_EN             # todo lo que falte
```

- Sin `--curso`, graba 2º. `ID_VOZ_ES` e `ID_VOZ_EN` son los *Voice ID* de ElevenLabs; para inglés conviene una voz británica.
- `--nombre Aitana` graba también las frases que dicen el nombre del niño o niña. Sin esa grabación, la frase se dice sin el nombre.
- Los MP3 quedan en `www/audio/` (2º) o `cursos/N/audio/`. Volver a ejecutarlo solo graba lo que falta; si cambias un texto, solo se graba ese.
- El resto de opciones (`--comparar`, `--modelos`, `--repetir`, `--tomas`) se explican al principio de `tools/elevenlabs.mjs`.

## Añadir o cambiar contenido

El de 2º está en `www/content/` y el de los demás en `cursos/N/content/` (zonas en `islandsN/`). La interfaz no tiene preguntas escritas dentro. Parte del contenido se genera con los scripts de `tools/authoring/`: si la zona tiene el suyo (`build_*.py`), haz ahí el cambio para no perderlo al volver a generarla.

1. Edita o añade niveles en `content/islands/<isla>.json`.
2. **No cambies nunca el `id` de un nivel existente**: el progreso, las estrellas y el tesoro se guardan por `id`. Añadir niveles nuevos al final de una isla es siempre seguro.
3. Sube `contentVersion` en `content/manifest.json`.
4. Ejecuta `npm run validate:todo` para comprobar que no hay errores.
5. Genera un APK nuevo. Al instalarlo encima, se conservan el progreso, los trofeos, los amigos y el personaje.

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
| `order` | `q`, `a` (piezas en orden), `sep` (`""` sílabas, `" "` palabras), `x` (piezas trampa), `alt` (otros órdenes también correctos) | `{"t":"order","q":"Ordena","a":["plá","ta","no"]}` |
| `match` | `q`, `p` (parejas), `enSide: "L"` para pronunciar en inglés la columna izquierda | `{"t":"match","q":"Une","p":[["dog","perro"],["cat","gato"]]}` |
| `num` | `q`, `a` (número) | `{"t":"num","q":"¿Cuántas patas tiene una araña?","a":8}` |
| `clock` / `coins` | los crean los generadores `clock` y `coins` | |
| `sort` | `q`, `g` (2 o 3 grupos con sus elementos; en cada partida salen 3 de cada uno, o 2 si hay tres grupos), `per` (para cambiar esa cantidad) | `{"t":"sort","q":"¿Está vivo?","g":[["Sí",["perro","árbol","pez"]],["No",["roca","llave","agua"]]]}` |
| `tap` | `q`, `a` (la zona o el trozo correcto), y `w` (trozos de una frase) o `svg` (dibujo con zonas `data-z`) | `{"t":"tap","q":"Toca el verbo","w":["El perro","corre","mucho"],"a":"corre"}` |
| `setclock` / `pay` / `paint` | los crean los generadores `setclock`, `pay` y `frac` (con `kinds: ["paint"]`) | |

Campos comunes: `e` (explicación que da la mascota), `hint` (pista propia; sin ella se quita una opción, se coloca una pieza o se acota el resultado), `en` (texto que se pronuncia en inglés), `listen: true` (solo se oye, no se ve), `sayAfter` y `sayLang` (lo que se pronuncia al responder).

### Generadores de Matemáticas (`gen`)

Cada uno se pide con `{ "g": "nombre", "n": cantidad, … }` y sus propios límites. Los más usados son `add`, `sub`, `mul`, `div`, `compare`, `place`, `seq`, `clock`, `coins`, `pay`, `frac`, `shape`, `chart` y `problem` (plantillas con variables). La lista completa, con sus opciones, está en `www/js/generators.js` y `www/js/generators5.js`.

El vocabulario de Inglés de 2º se genera con `python3 tools/authoring/build_ingles.py` a partir de listas de palabras: edita las listas y vuelve a ejecutarlo.

## Guardado y privacidad

Todo se guarda solo en el dispositivo (Capacitor Preferences, con copia en `localStorage`). El guardado lleva número de esquema (`schema`) para migrarlo en futuras versiones sin perder nada. La app no envía datos a ningún servidor; el código de amigo que se escribe a mano lleva solo números (trofeos, estrellas, doblones, medallas), el aspecto del personaje y una marca anónima para no duplicar amigos, sin nombres. El QR y el enlace de WhatsApp añaden además el nombre que el niño eligió en la app (hasta 14 letras), y solo se comparten cuando el usuario decide enseñarlos o enviarlos.

## Créditos

Apps desarrolladas por Nacho Rodríguez, alias «el papá de Aitana». Tipografías Fredoka y Nunito (SIL Open Font License). Hechas con Capacitor.
