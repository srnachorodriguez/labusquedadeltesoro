// Genera con ElevenLabs todo lo que la app dice: frases de las mascotas, presentación, tutorial,
// lecturas, fichas y las palabras en inglés de los ejercicios de escuchar. Las preguntas no se leen.
// Lo que no tenga audio no se lee en voz alta: la app nunca usa la voz del dispositivo.
//
// Uso:
//   ELEVENLABS_API_KEY=xxxx node tools/elevenlabs.mjs --voice <voiceId> [--voice-en <voiceId>] [--nombre Aitana] [--curso 4] [--dry]
//
//   --curso     Curso (2 por defecto). 4º lee su contenido de cursos/4 y guarda las voces en cursos/4/audio;
//               lo que ya esté locutado en 2º con el mismo texto se copia de www/audio sin gastar créditos
//               (con --sin-reutilizar, o con "vozPropia": true en curso.json, se genera todo de nuevo porque la voz es otra).
//   --voice     Voz para español (cópiala de tu Voice Library en ElevenLabs).
//   --voice-en  Voz para inglés británico (si no se indica, usa la misma).
//   --nombre    Nombre del niño o niña para las frases con {name} (p. ej. --nombre Aitana).
//   --model     Modelo de ElevenLabs (por defecto eleven_multilingual_v2).
//   --muestra   Graba solo unas pocas frases variadas en build/muestra-voz-N/ para oír cómo queda una voz antes de grabarlo todo
//               (no toca las voces del curso).
//   --comparar  Graba los textos que más le cuestan a la voz de tres maneras distintas, para elegir la que mejor pronuncia.
//               Abre build/comparar-voces-N/index.html para oírlas (no toca las voces del curso).
//   --modelos   Graba las mismas frases con v4 Turbo, v4 y v2 para elegir modelo, y dice cuántos créditos descuenta cada uno.
//               Abre build/comparar-modelos-N/index.html para oírlas (no toca las voces del curso). Busca los modelos en tu cuenta;
//               también se le pueden dar: --modelos eleven_v3,eleven_multilingual_v2
//   --repetir   Archivo JSON con las claves de los audios que hay que grabar otra vez (se va vaciando según se graban, así que
//               si se corta se vuelve a lanzar el mismo comando). El audio anterior se conserva hasta tener el nuevo.
//   --tomas N   Con --repetir: graba N veces cada audio de la lista en build/tomas-voz-N/ para elegir la mejor (no toca las voces del curso).
//   --dry       Solo cuenta textos y caracteres: no llama a la API ni copia nada.
//
// Los MP3 se guardan en www/audio/ (o cursos/N/audio/) y el índice en clips.json de esa carpeta.
// Si vuelves a ejecutarlo, solo genera lo que falte (no gasta créditos de nuevo).
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { root as repo, prepararCurso, carpetaPropia, datosCurso } from './curso.mjs';
import { reunirTextos } from './textos.mjs';

const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const has = k => args.includes(k);
const KEY = process.env.ELEVENLABS_API_KEY;
const VOICE = opt('--voice'), VOICE_EN = opt('--voice-en') || VOICE;
const MODEL = opt('--model') || 'eleven_multilingual_v2';
const DRY = has('--dry'), NAME = opt('--nombre');
const CURSO = String(opt('--curso') || '2');

// De dónde se leen los textos (la app completa del curso) y dónde se guardan las voces
const carpeta = await prepararCurso(CURSO);
const audioDir = pathToFileURL(join(carpetaPropia(CURSO), 'audio') + '/');

const texts = await reunirTextos(carpeta, NAME); // clave -> { text, lang }

const clipsPath = new URL('clips.json', audioDir);
const clips = existsSync(clipsPath) ? JSON.parse(readFileSync(clipsPath)) : {};
if (!DRY && !has('--muestra') && !has('--modelos')) mkdirSync(audioDir, { recursive: true });
// En otros cursos, reutilizar lo que ya tiene 2º con el mismo texto
if (CURSO !== '2' && !DRY && !has('--muestra') && !has('--modelos') && !has('--sin-reutilizar') && !(await datosCurso(CURSO)).vozPropia) {
  const dir2 = pathToFileURL(join(repo, 'www', 'audio') + '/');
  const p2 = new URL('clips.json', dir2);
  const clips2 = existsSync(p2) ? JSON.parse(readFileSync(p2)) : {};
  let reused = 0;
  for (const [k] of texts) {
    if (clips[k] && existsSync(new URL(clips[k], audioDir))) continue;
    if (clips2[k] && existsSync(new URL(clips2[k], dir2))) { copyFileSync(new URL(clips2[k], dir2), new URL(clips2[k], audioDir)); clips[k] = clips2[k]; reused++; }
  }
  if (reused) { writeFileSync(clipsPath, JSON.stringify(clips, null, 1)); console.log(`Reutilizados de 2º: ${reused} audios.`); }
}
const REPETIR = opt('--repetir'), repetir = new Set(REPETIR ? JSON.parse(readFileSync(REPETIR)) : []);
const todo = [...texts].filter(([k]) => repetir.has(k) || !clips[k] || !existsSync(new URL(clips[k], audioDir)));
const chars = todo.reduce((s, [, v]) => s + v.text.length, 0);
console.log(`Curso ${CURSO} · textos: ${texts.size} · pendientes: ${todo.length} · caracteres a generar: ${chars}`);
if (DRY) for (const [, v] of todo) console.log(`  · [${v.lang}] ${v.text}`);
if (DRY) process.exit(0);
if (KEY && !KEY.startsWith('sk_')) { console.error('Esa no es la clave: las claves de ElevenLabs empiezan por sk_ y solo se ven al crearlas (Developers → API Keys → Create). Lo que has copiado parece el Id de la clave.'); process.exit(1); }
if (!KEY || !VOICE) { console.error('Falta ELEVENLABS_API_KEY o --voice. Ejemplo: ELEVENLABS_API_KEY=xxx node tools/elevenlabs.mjs --voice ID'); process.exit(1); }

// El guion de los trozos de palabra («-ito», «sub-», «-ing») hay voces que lo leen («guion ito»): se manda sin él. El de «ping-pong» se queda.
const sinGuiones = t => t.replace(/(?<![\p{L}\p{N}])-(?=\p{L})|(?<=\p{L})-(?![\p{L}\p{N}])/gu, '');
const pedir = (text, lang, extra = {}, ruta = '') => fetch(`https://api.elevenlabs.io/v1/text-to-speech/${lang === 'en' ? VOICE_EN : VOICE}${ruta}?output_format=mp3_44100_64`, {
  method: 'POST',
  headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json', Accept: ruta ? 'application/json' : 'audio/mpeg' },
  body: JSON.stringify({ text: sinGuiones(text), model_id: MODEL, language_code: lang === 'en' ? 'en' : 'es', voice_settings: { stability: 0.55, similarity_boost: 0.75, style: 0.25, use_speaker_boost: true }, ...extra })
});

// Una palabra suelta («once», «quince», «sal») no le dice al modelo en qué idioma está, y a veces la lee en inglés.
// Por eso los textos cortos se graban como frase y contándole lo que se acaba de decir (no se oye en el audio).
const ANTES = { es: 'Escucha con atención esta palabra en español.', en: 'Listen carefully to this word in English.' };
// Los trozos que siguen en otro audio («es el…», «¿cuánto es…») se graban sin punto: con él sonarían a frase acabada («es él»).
const SIGUE = /[:,;]$|^¿[^?]*$|^¡[^!]*$|(^|\s)(el|la|los|las|un|una|y|a|de|del|en|con|por|que|es|son)$/i;
const grabar = (text, lang) => text.split(/\s+/).length <= 4 && !(lang !== 'en' && /\s/.test(text) && SIGUE.test(text))
  ? pedir(frase(text), lang, { previous_text: ANTES[lang] || ANTES.es })
  : pedir(text, lang, { previous_text: lang === 'en' ? 'Listen carefully.' : 'Escucha con atención.' });
// Palabras que con punto detrás parecen una abreviatura («Art.» lo lee «Article»): se graban con exclamación.
const SIN_PUNTO = new Set(['Art']);
const frase = t => { if (SIN_PUNTO.has(t)) return t + '!'; const x = t.charAt(0).toUpperCase() + t.slice(1); return /[.!?…]$/.test(x) ? x : x + '.'; };
// Las tres maneras que se probaron con --comparar (se eligió la A, que es la que usa grabar)
const MANERAS = {
  A: { nombre: 'Con contexto', // se le cuenta lo que se acaba de decir, sin que lo diga
    async graba(text, lang) {
      return audioDe(await pedir(frase(text), lang, { previous_text: ANTES[lang] }));
    } },
  B: { nombre: 'Modelo con idioma fijo', // este modelo obedece a language_code
    async graba(text, lang) { return audioDe(await pedir(frase(text), lang, { model_id: 'eleven_flash_v2_5' })); } },
  C: { nombre: 'Dentro de una frase', // se graba una frase entera y se recorta el final
    async graba(text, lang) {
      const antes = lang === 'en' ? 'Now listen carefully, and repeat after me... ' : 'Ahora escucha con atención, y repite conmigo... ';
      const r = await pedir(antes + frase(text), lang, {}, '/with-timestamps');
      if (!r.ok) throw new Error(`Error ${r.status}: ${await r.text()}`);
      const { audio_base64, alignment: al } = await r.json();
      if (!al || al.characters.length <= antes.length) throw new Error('ElevenLabs no ha devuelto los tiempos de la frase.');
      const fin = al.character_end_times_seconds[antes.trimEnd().replace(/\.+$/, '').length - 1], ini = al.character_start_times_seconds[antes.length];
      return recortaMp3(Buffer.from(audio_base64, 'base64'), Math.max(ini - 0.1, (fin + ini) / 2));
    } }
};
/** Abre la página de audios en el navegador. Si no se puede, queda la ruta escrita en la pantalla. */
function abrir(pagina) {
  const [orden, ...resto] = process.platform === 'win32' ? ['cmd', '/c', 'start', '', pagina] : [process.platform === 'darwin' ? 'open' : 'xdg-open', pagina];
  spawnSync(orden, resto, { stdio: 'ignore', timeout: 10000 });
}
async function audioDe(r) {
  if (!r.ok) throw new Error(`Error ${r.status}: ${await r.text()}`);
  return Buffer.from(await r.arrayBuffer());
}

/** Quita lo que suena antes de `desde` segundos. Corta entre tramas del MP3, así que no hace falta ffmpeg. */
function recortaMp3(mp3, desde) {
  const KBPS = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], HZ = [44100, 48000, 32000];
  let p = mp3.toString('latin1', 0, 3) === 'ID3' ? 10 + ((mp3[6] << 21) | (mp3[7] << 14) | (mp3[8] << 7) | mp3[9]) : 0, t = 0;
  while (p + 4 < mp3.length) {
    if (mp3[p] !== 0xff || (mp3[p + 1] & 0xfe) !== 0xfa) { p++; continue; } // MPEG-1 capa 3
    const hz = HZ[(mp3[p + 2] >> 2) & 3], largo = Math.floor(144000 * KBPS[mp3[p + 2] >> 4] / hz) + ((mp3[p + 2] >> 1) & 1);
    if (t >= desde) return mp3.subarray(p);
    p += largo; t += 1152 / hz;
  }
  throw new Error('No se ha podido recortar el audio.');
}

if (has('--comparar')) {
  const dificiles = ['once', 'doce', 'trece', 'quince', 'tres', 'pan', 'rana', 'cama', 'pies', 'boca', 'sal', 'ele', 'ai'].map(t => [t, 'es']).concat([['dog', 'en'], ['two', 'en']]);
  const largas = [...texts.values()].filter(v => /Te voy a enseñar a jugar|^¡Hola! Soy Plumi, el búho del/.test(v.text)).map(v => [v.text, v.lang]);
  const dir = join(repo, 'build', `comparar-voces-${CURSO}`); mkdirSync(dir, { recursive: true });
  const filas = []; let n = 0;
  for (const [text, lang] of [...dificiles, ...largas]) {
    n++; const celdas = [];
    for (const [letra, m] of Object.entries(MANERAS)) {
      const f = `${String(n).padStart(2, '0')}-${letra}.mp3`;
      try { writeFileSync(join(dir, f), await m.graba(text, lang)); celdas.push(`<td><audio controls preload="none" src="${f}"></audio></td>`); }
      catch (e) {
        console.error(`${letra} · «${text.slice(0, 30)}»: ${e.message}`); celdas.push('<td>No ha salido</td>');
        if (/Error (401|429)|authentication_error|invalid_api_key|quota_exceeded/.test(e.message)) { console.error('Se para aquí: revisa la clave o los créditos y vuelve a ejecutarlo.'); process.exit(1); }
      }
    }
    filas.push(`<tr><th>${text}</th>${celdas.join('')}</tr>`); console.log(`  ${n}. ${text}`);
  }
  writeFileSync(join(dir, 'index.html'), `<!doctype html><html lang="es"><meta charset="utf-8"><title>Comparar voces</title>
<style>body{font:18px system-ui;margin:24px;max-width:1100px}td,th{padding:8px;text-align:left;border-bottom:1px solid #ddd}audio{width:230px}</style>
<h1>¿Cuál pronuncia mejor?</h1><table><tr><th>Texto</th>${Object.entries(MANERAS).map(([l, m]) => `<th>${l} · ${m.nombre}</th>`).join('')}</tr>${filas.join('\n')}</table></html>`);
  writeFileSync(join(dir, 'textos.json'), JSON.stringify([...dificiles, ...largas]));
  console.log(`Listo. Abre ${join(dir, 'index.html')}`);
  abrir(join(dir, 'index.html'));
  process.exit(0);
}

if (has('--modelos')) {
  const dados = opt('--modelos') && !opt('--modelos').startsWith('--') ? opt('--modelos').split(',') : null;
  let ids = dados;
  if (!ids) {
    // El nombre exacto de cada modelo se pregunta a la cuenta, para no depender de una lista escrita aquí
    const r = await fetch('https://api.elevenlabs.io/v1/models', { headers: { 'xi-api-key': KEY } });
    if (!r.ok) { console.error(`No se ha podido leer la lista de modelos (error ${r.status}): ${(await r.text()).slice(0, 300)}\nSi la clave tiene permisos limitados, activa el de leer modelos (Models).`); process.exit(1); }
    const lista = (await r.json()).filter(m => m.can_do_text_to_speech !== false), es4 = m => /v4/i.test(`${m.model_id} ${m.name}`);
    const turbo = lista.find(m => es4(m) && /turbo/i.test(`${m.model_id} ${m.name}`)), v4 = lista.find(m => es4(m) && !/turbo|convers|flash/i.test(`${m.model_id} ${m.name}`));
    console.log(`Modelos de tu cuenta: ${lista.map(m => m.model_id).join(', ')}`);
    if (!turbo) { console.error('No encuentro v4 Turbo en esa lista. No se ha gastado nada: copia esta línea y avisa.'); process.exit(1); }
    ids = [turbo.model_id, v4?.model_id, 'eleven_multilingual_v2'].filter(Boolean);
  }
  const todos = [...texts.values()], busca = re => todos.find(v => re.test(v.text));
  const lista = [
    ...['once', 'quince', 'tres', 'pan', 'sal'].map(text => ({ text, lang: 'es' })),
    ...[/^¡Hola! Soy Canela.*(globo|tesoro)/, /^¡Tres seguidas/, /^¡Casi! /, /^Con calma/, /^Ga, go, gu/, /^Las preguntas llevan|^La coma separa/].map(busca),
    todos.find(v => v.lang === 'es' && /\d/.test(v.text) && /[×€]/.test(v.text) && v.text.length < 220),
    ...['twelve', 'bread', 'rabbit', "I'm in the garden.", 'Have you got a pet?'].map(text => ({ text, lang: 'en' })),
    todos.find(v => v.lang === 'en' && v.text.length > 80 && v.text.length < 400)
  ].filter(Boolean);
  // Los modelos nuevos no admiten todos los ajustes: se prueba con todos y se van quitando hasta que lo acepta
  const AJUSTES = [
    ['con contexto', lang => ({ previous_text: ANTES[lang] })],
    ['sin contexto', () => ({})],
    ['sin contexto ni ajustes de voz', () => ({ voice_settings: undefined })],
    ['solo el texto', () => ({ voice_settings: undefined, language_code: undefined })]
  ];
  const dir = join(repo, 'build', `comparar-modelos-${CURSO}`); mkdirSync(dir, { recursive: true });
  const datos = ids.map(id => ({ id, modo: 0, creditos: 0, letras: 0, sabe: true })), filas = [];
  console.log(`Se graban ${lista.length} textos con ${ids.length} modelos: ${ids.join(', ')}`);
  for (const [n, { text, lang }] of lista.entries()) {
    const celdas = [];
    for (const [k, d] of datos.entries()) {
      let r, error = '';
      const corto = text.split(/\s+/).length <= 4 ? frase(text) : text;
      for (; d.modo < AJUSTES.length; d.modo++) {
        r = await pedir(corto, lang, { model_id: d.id, ...AJUSTES[d.modo][1](lang) });
        if (r.ok) break;
        error = `Error ${r.status}: ${await r.text()}`;
        if (/quota_exceeded|invalid_api_key|authentication_error|missing_permissions/.test(error) || [401, 402, 429].includes(r.status)) { console.error(`${error}\nSe para aquí: revisa la clave o los créditos.`); process.exit(1); }
      }
      if (!r?.ok) { if (error) console.error(`${d.id}: ${error.slice(0, 300)}`); celdas.push('<td>No ha salido</td>'); continue; }
      const f = `${String(n + 1).padStart(2, '0')}-${k + 1}.mp3`, coste = Number(r.headers.get('character-cost'));
      if (r.headers.get('character-cost') == null) d.sabe = false;
      d.creditos += coste || 0; d.letras += corto.length;
      writeFileSync(join(dir, f), Buffer.from(await r.arrayBuffer()));
      celdas.push(`<td><audio controls preload="none" src="${f}"></audio></td>`);
    }
    const ver = String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>');
    filas.push(`<tr><th>${ver}</th>${celdas.join('')}</tr>`); console.log(`  ${n + 1}. [${lang}] ${text.split('\n')[0].slice(0, 60)}`);
  }
  const total = todos.reduce((a, v) => a + v.text.length, 0);
  const resumen = datos.map(d => `${d.id}: ${!d.letras ? 'no ha funcionado' : `${AJUSTES[d.modo][0]}, ${d.sabe ? `${d.creditos} créditos por ${d.letras} caracteres (el curso entero, unos ${Math.round(total * d.creditos / d.letras)})` : `${d.letras} caracteres (la API no dice cuánto descuenta: míralo en tu cuenta)`}`}`);
  writeFileSync(join(dir, 'index.html'), `<!doctype html><html lang="es"><meta charset="utf-8"><title>Comparar modelos</title>
<style>body{font:18px system-ui;margin:24px;max-width:1300px}td,th{padding:8px;text-align:left;border-bottom:1px solid #ddd}th{max-width:420px;font-weight:500}audio{width:230px}</style>
<h1>¿Qué modelo suena mejor?</h1><table><tr><th>Texto</th>${ids.map(i => `<th>${i}</th>`).join('')}</tr>${filas.join('\n')}</table><h2>Coste</h2><ul>${resumen.map(x => `<li>${x}</li>`).join('')}</ul></html>`);
  console.log(`\n${resumen.join('\n')}\n\nListo. Abre ${join(dir, 'index.html')}`);
  abrir(join(dir, 'index.html'));
  process.exit(0);
}

if (has('--muestra')) {
  // Un poco de todo: de lo más corto (letras, sílabas, números), que es lo más difícil para la voz, a lo más largo
  const todos = [...texts.values()].sort((a, b) => a.text.length - b.text.length);
  const reparte = (l, n) => Array.from({ length: Math.min(n, l.length) }, (_, i) => l[Math.floor(i * l.length / n)]);
  const es = todos.filter(t => t.lang !== 'en');
  // Las que peor han salido otras veces y, si el curso los tiene, los primeros textos que oye el niño
  const fijas = ['e', 'u', 'ce', 'pez', 'once', 'quince', 'yegua', 'Es el', '¿Cuánto es', '¡Hola! Te voy a enseñar a jugar. ¡Es muy fácil!'];
  const primeras = [...fijas.map(x => es.find(t => t.text === x)), es.find(t => /^¡Hola! Soy .{40}/.test(t.text))].filter(Boolean);
  const lista = [...new Set([...primeras, ...reparte(es.filter(t => t.text.length <= 4), 5), ...reparte(es.filter(t => t.text.length > 4 && t.text.length < 120), 7), ...reparte(todos.filter(t => t.lang === 'en' && t.text.length < 60), 6)])];
  const dir = join(repo, 'build', `muestra-voz-${CURSO}`); mkdirSync(dir, { recursive: true });
  let n = 0; const filas = [];
  for (const { text, lang } of lista) {
    const r = await grabar(text, lang);
    if (!r.ok) { console.error(`Error ${r.status}: ${await r.text()}`); process.exit(1); }
    const f = `${String(++n).padStart(2, '0')}-${lang}.mp3`;
    writeFileSync(join(dir, f), Buffer.from(await r.arrayBuffer()));
    filas.push(`<tr><th>${text}</th><td>${lang}</td><td><audio controls preload="none" src="${f}"></audio></td></tr>`);
    console.log(`  ${String(n).padStart(2, '0')} [${lang}] ${text}`);
  }
  writeFileSync(join(dir, 'index.html'), `<!doctype html><html lang="es"><meta charset="utf-8"><title>Muestra de voz</title>
<style>body{font:18px system-ui;margin:24px;max-width:900px}td,th{padding:8px;text-align:left;border-bottom:1px solid #ddd}</style>
<h1>Muestra de voz</h1><table>${filas.join('\n')}</table></html>`);
  console.log(`Muestra lista: abre ${join(dir, 'index.html')} (${lista.reduce((s, t) => s + t.text.length, 0)} caracteres).`);
  abrir(join(dir, 'index.html'));
  process.exit(0);
}

if (opt('--tomas')) {
  const dir = join(repo, 'build', `tomas-voz-${CURSO}`); mkdirSync(dir, { recursive: true });
  for (const [k, { text, lang }] of todo) {
    for (let i = 1; i <= +opt('--tomas'); i++) {
      const f = join(dir, `${lang}-${k}-${i}.mp3`);
      if (existsSync(f)) continue;
      const r = await grabar(text, lang);
      if (!r.ok) { console.error(`Error ${r.status}: ${await r.text()}`); process.exit(1); }
      writeFileSync(f, Buffer.from(await r.arrayBuffer()));
    }
    console.log(`  ${text}`);
  }
  console.log(`Listo: tomas guardadas en ${dir}.`);
  process.exit(0);
}

let done = 0;
for (const [k, { text, lang }] of todo) {
  let r;
  try { r = await grabar(text, lang); }
  catch (e) { console.error(`Se ha cortado la conexión (${e.message}). Vuelve a ejecutarlo: sigue por donde iba.`); break; }
  if (!r.ok) { const body = await r.text(); console.error(`Error ${r.status} con «${text.slice(0, 40)}…»: ${body}`); if (r.status === 401 || r.status === 429 || /authentication_error|invalid_api_key|quota_exceeded/.test(body)) { console.error('Se para aquí: revisa la clave o los créditos y vuelve a ejecutarlo.'); break; } continue; }
  const file = `${lang}-${k}.mp3`;
  writeFileSync(new URL(file, audioDir), Buffer.from(await r.arrayBuffer()));
  clips[k] = file; done++;
  if (repetir.delete(k)) writeFileSync(REPETIR, JSON.stringify([...repetir]));
  if (done % 10 === 0) { writeFileSync(clipsPath, JSON.stringify(clips, null, 1)); console.log(`… ${done}/${todo.length}`); }
}
writeFileSync(clipsPath, JSON.stringify(clips, null, 1));
console.log(`Listo: ${done} audios nuevos. Total en clips.json: ${Object.keys(clips).length}.`);

// Un curso nuevo se monta sin voces (`sinVoz` en su tema-curso.js). Cuando ya no falta ninguna, se quita solo.
const tema = join(repo, 'cursos', CURSO, 'js', 'tema-curso.js');
const quedan = todo.filter(([k]) => !clips[k]).length;
if (quedan) console.log(`Faltan ${quedan}: vuelve a lanzar el mismo comando.`);
else if (existsSync(tema)) {
  const antes = readFileSync(tema, 'utf8'), despues = antes.replace(/^[ \t]*sinVoz: true,.*\r?\n/m, '');
  if (despues !== antes) { writeFileSync(tema, despues); console.log(`Voces activadas en ${CURSO}º: ya no falta ninguna.`); }
}
