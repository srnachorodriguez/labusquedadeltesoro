// Genera con ElevenLabs todo lo que la app dice: frases de las mascotas, presentación, tutorial,
// lecturas, fichas y las palabras en inglés de los ejercicios de escuchar. Las preguntas no se leen.
// Lo que no tenga audio lo leerá la voz del dispositivo (TTS), así que es opcional.
//
// Uso:
//   ELEVENLABS_API_KEY=xxxx node tools/elevenlabs.mjs --voice <voiceId> [--voice-en <voiceId>] [--nombre Aitana] [--dry]
//
//   --voice     Voz para español (cópiala de tu Voice Library en ElevenLabs).
//   --voice-en  Voz para inglés británico (si no se indica, usa la misma).
//   --nombre    Nombre del niño o niña para las frases con {name} (p. ej. --nombre Aitana).
//   --model     Modelo de ElevenLabs (por defecto eleven_multilingual_v2).
//   --dry       Solo cuenta textos y caracteres, no llama a la API.
//
// Los MP3 se guardan en www/audio/ y el índice en www/audio/clips.json.
// Si vuelves a ejecutarlo, solo genera lo que falte (no gasta créditos de nuevo).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';

const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const has = k => args.includes(k);
const KEY = process.env.ELEVENLABS_API_KEY;
const VOICE = opt('--voice'), VOICE_EN = opt('--voice-en') || VOICE;
const MODEL = opt('--model') || 'eleven_multilingual_v2';
const DRY = has('--dry'), NAME = opt('--nombre');

const root = new URL('../www/', import.meta.url);
const read = p => JSON.parse(readFileSync(new URL(p, root)));

// Debe coincidir con hash() de www/js/util.js
function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0');
}
const key = (text, lang) => hash(`${lang}|${text.trim()}`);

// ---------- Reunir textos ----------
const texts = new Map(); // clave -> { text, lang }
const add = (text, lang = 'es') => { if (text && !/\{\w+\}/.test(text)) texts.set(key(text, lang), { text: text.trim(), lang }); };

const m = read('content/manifest.json');
const masc = read(m.mascots);
for (const list of Object.values(masc.phrases)) list.forEach(t => { add(t); if (NAME) add(t.replace(/\{name\}/g, NAME)); });
// Saludo de cada mascota con su nombre original (el que se oye al elegirla).
for (const x of masc.mascots) add(`¡Hola! Soy ${x.name}, ${x.species === 'ballena' || x.species === 'tortuga' ? 'la' : 'el'} ${x.species}.`);
add('Lee la ficha del tesoro y luego a jugar.');
// Frases fijas de la app: speak('...') y los textos del tutorial (text/say entre comillas simples).
const appJs = readFileSync(new URL('js/app.js', root), 'utf8');
for (const [, t] of appJs.matchAll(/speak\('([^'\\]+)'/g)) add(t);
const tuto = appJs.slice(appJs.indexOf('function tutorial()'), appJs.indexOf('let i = 0;', appJs.indexOf('function tutorial()')));
for (const [, t] of tuto.matchAll(/(?:text|say): '([^'\\]+)'/g)) add(t);
for (const ref of m.islands) {
  const isl = read(ref.file);
  for (const l of isl.levels) {
    if (l.reading) { const lang = l.reading.lang || 'es'; add(l.reading.title, lang); add(l.reading.text, lang); }
    // Audio en inglés de los ejercicios (escuchar, decir la palabra al acertar, relacionar)
    for (const it of l.items || []) {
      if (it.listen && it.en) add(it.en, 'en');
      if (it.sayAfter) add(it.sayAfter, it.sayLang || 'es');
      if (it.enSide && it.p) for (const pr of it.p) add(pr[it.enSide === 'L' ? 0 : 1], 'en');
    }
  }
  // Aviso de premio bloqueado (debe coincidir con app.js y lockReason de avatar.js)
  for (const it of read(m.avatar).frames) if (it.unlock?.medal === ref.id || it.unlock?.medal === isl.id) add(`Este premio se consigue así: Conquista ${isl.name}.`);
}
for (const it of [...read(m.avatar).frames, ...read(m.avatar).pets]) if (it.unlock?.trophies) add(`Este premio se consigue así: Consigue ${it.unlock.trophies} trofeos.`);

const clipsPath = new URL('audio/clips.json', root);
const clips = existsSync(clipsPath) ? JSON.parse(readFileSync(clipsPath)) : {};
const todo = [...texts].filter(([k]) => !clips[k] || !existsSync(new URL(`audio/${clips[k]}`, root)));
const chars = todo.reduce((s, [, v]) => s + v.text.length, 0);
console.log(`Textos: ${texts.size} · pendientes: ${todo.length} · caracteres a generar: ${chars}`);
if (DRY) process.exit(0);
if (KEY && !KEY.startsWith('sk_')) { console.error('Esa no es la clave: las claves de ElevenLabs empiezan por sk_ y solo se ven al crearlas (Developers → API Keys → Create). Lo que has copiado parece el Id de la clave.'); process.exit(1); }
if (!KEY || !VOICE) { console.error('Falta ELEVENLABS_API_KEY o --voice. Ejemplo: ELEVENLABS_API_KEY=xxx node tools/elevenlabs.mjs --voice ID'); process.exit(1); }

mkdirSync(new URL('audio/', root), { recursive: true });
let done = 0;
for (const [k, { text, lang }] of todo) {
  const voice = lang === 'en' ? VOICE_EN : VOICE;
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_64`, {
    method: 'POST',
    headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({ text, model_id: MODEL, language_code: lang === 'en' ? 'en' : 'es', voice_settings: { stability: 0.55, similarity_boost: 0.75, style: 0.25, use_speaker_boost: true } })
  });
  if (!r.ok) { const body = await r.text(); console.error(`Error ${r.status} con «${text.slice(0, 40)}…»: ${body}`); if (r.status === 401 || r.status === 429 || /authentication_error|invalid_api_key|quota_exceeded/.test(body)) { console.error('Se para aquí: revisa la clave o los créditos y vuelve a ejecutarlo.'); break; } continue; }
  const file = `${lang}-${k}.mp3`;
  writeFileSync(new URL(`audio/${file}`, root), Buffer.from(await r.arrayBuffer()));
  clips[k] = file; done++;
  if (done % 10 === 0) { writeFileSync(clipsPath, JSON.stringify(clips, null, 1)); console.log(`… ${done}/${todo.length}`); }
}
writeFileSync(clipsPath, JSON.stringify(clips, null, 1));
console.log(`Listo: ${done} audios nuevos. Total en clips.json: ${Object.keys(clips).length}.`);
