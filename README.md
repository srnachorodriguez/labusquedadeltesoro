# El tesoro pirata ⛵🏴‍☠️

App educativa para Android dirigida a niños y niñas de **2.º de Primaria (7-8 años)**, basada en el currículo de Andalucía (LOMLOE). El niño navega en un barco pirata por un mapa de islas, conquista niveles, gana piezas del tesoro y medallas, y compara su tesoro con sus amigos mediante códigos.

Desarrollada por **Nacho Rodríguez, alias «el papá de Aitana»**.

## Qué incluye

| Isla | Niveles | Contenido |
|---|---|---|
| 📚 Lengua (Isla de las Letras) | 25 | Sílabas trabadas, c/qu, c/z, g/j/gu/gü, m antes de p y b, r/rr, mayúsculas y signos, singular/plural, masculino/femenino, nombre, adjetivo, verbo y tiempos, oraciones, sinónimos, antónimos, orden alfabético, familias de palabras y 7 lecturas |
| 🔢 Matemáticas (Isla de los Números) | 25 | Números hasta el 999, comparar y ordenar, series, sumas y restas con y sin llevadas, cálculo mental, tablas del 2 al 10, problemas de 1 y 2 pasos, reloj, euros, medidas, calendario, figuras y cuerpos |
| 🌿 Ciencias (Isla de la Naturaleza) | 22 | Seres vivos, vertebrados e invertebrados, alimentación animal, plantas, cuerpo humano, sentidos, salud, agua, tiempo atmosférico, Sol y Luna, provincias, paisajes, naturaleza y patrimonio de Andalucía, profesiones, seguridad vial, reciclaje y materiales |
| 🇬🇧 Inglés (Isla del Inglés) | 20 | Colours, numbers 1-20, animals, family, body, school, toys and house, food, clothes, weather, days, greetings, feelings, *I can / I have got* y 4 lecturas en inglés |

En total: **92 niveles, más de 1.200 preguntas escritas, 85 fichas y lecturas**, y ejercicios de Matemáticas generados sin fin (cada partida es distinta). Cada partida toma 8-10 preguntas al azar del banco del nivel.

**Mecánicas:** lectura o ficha antes de jugar (con botón de escuchar), 8 tipos de ejercicio (opción múltiple, completar, verdadero/falso, ordenar sílabas/palabras, relacionar, teclado numérico, reloj analógico y monedas), 1-3 estrellas, pieza del tesoro por nivel (bronce, plata u oro según las estrellas), bandera en el nivel conquistado, banderas en las islas, medalla al completar una isla, piezas de pirata desbloqueables, 7 mascotas con nombre editable, creador de pirata con 8 capas, zona de padres con progreso, ajustes y límite de tiempo diario, modos claro/suave/oscuro y códigos de tesoro para comparar con amigos sin servidor.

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
    avatar.json          piezas del pirata (SVG)
    mascots.json         mascotas y frases de ánimo
    treasure.json        piezas del tesoro y medallas
  audio/                 locuciones de ElevenLabs (opcional) + clips.json
  fonts/                 Fredoka y Nunito (funcionan sin conexión)
android/                 proyecto Android generado por Capacitor
tools/                   validador, servidor local, script de ElevenLabs
.github/workflows/       compilación automática del APK
```

## Probar en el ordenador

```bash
npm install
npm run serve      # abre http://localhost:5173
```

## Generar el APK

### Opción A: GitHub Actions (recomendada, no hace falta instalar nada)

1. Sube esta carpeta a un repositorio (privado) de GitHub en la rama `main`.
2. Cada vez que subas un cambio se ejecuta **Actions → Generar APK**. También puedes lanzarlo a mano con *Run workflow*.
3. Cuando termine, descarga el artefacto **el-tesoro-pirata-apk**: dentro está `el-tesoro-pirata-debug.apk`.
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

El script busca solo Node 24, el Android SDK (`ANDROID_HOME` o `%LOCALAPPDATA%\Android\Sdk`) y un JDK 21 (el de Android Studio vale), valida el contenido, hace `cap sync`, compila con Gradle, deja una copia en `dist\el-tesoro-pirata-debug.apk`, la instala con `adb` y abre la app. Opciones: `-SoloCompilar`, `-Limpio`, `-Dispositivo <serial>`, `-SinAbrir`.

## La voz

- La app usa el **motor de voz del propio Android** (funciona sin internet si el dispositivo tiene descargadas las voces de **español** e **inglés (Reino Unido)**). En *Zona de padres → Voces del dispositivo* se ve si están instaladas y hay un botón para instalarlas.
- **Opcional, ElevenLabs:** genera locuciones con una voz más expresiva para las frases de las mascotas, las fichas y las lecturas (unos 26.000 caracteres; con `--all` también todas las preguntas, unos 92.000).

```bash
ELEVENLABS_API_KEY=tu_clave node tools/elevenlabs.mjs --voice ID_VOZ_ES --voice-en ID_VOZ_EN --dry   # cuenta caracteres
ELEVENLABS_API_KEY=tu_clave node tools/elevenlabs.mjs --voice ID_VOZ_ES --voice-en ID_VOZ_EN         # genera
```

Los MP3 quedan en `www/audio/` y se incluyen en el siguiente APK. Lo que no tenga audio lo lee la voz del dispositivo. Volver a ejecutarlo solo genera lo que falta.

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

Campos comunes: `e` (explicación que da la mascota), `en` (texto que se pronuncia en inglés), `listen: true` (solo se oye, no se ve), `sayAfter` y `sayLang` (lo que se pronuncia al responder).

### Generadores de Matemáticas (`gen`)

`add`, `sub` (`min`, `max`, `min2`, `max2`, `carry`), `mul` (`tables`), `mulsum`, `emojimul`, `missing`, `compare`, `place`, `words`, `seq` (`steps`, `down`), `neighbor`, `evenodd`, `double`, `sortnums`, `round10`, `clock` (`modes`: `oclock`, `half`, `quarter`, `quarterto`, `five`), `digital`, `coins`, `change`, `shape` y `problem` (plantillas con variables, ver `mates.json`).

El vocabulario de Inglés se genera con `python3 tools/authoring/build_ingles.py` a partir de listas de palabras: edita las listas y vuelve a ejecutarlo.

## Guardado y privacidad

Todo se guarda solo en el dispositivo (Capacitor Preferences, con copia en `localStorage`). El guardado lleva número de esquema (`schema`) para migrarlo en futuras versiones sin perder nada. La app no envía datos a ningún servidor; los códigos de amigos codifican solo números (trofeos, estrellas, doblones, medallas) y el aspecto del pirata, sin nombres.

## Créditos

App desarrollada por Nacho Rodríguez, alias «el papá de Aitana». Tipografías Fredoka y Nunito (SIL Open Font License). Hecha con Capacitor.
