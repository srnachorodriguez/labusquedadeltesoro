// Genera locuciones con ElevenLabs para las frases de las mascotas, las lecturas y las fichas.
// Lo que no tenga audio lo leerá la voz del dispositivo (TTS), así que es opcional.
//
// Uso:
//   ELEVENLABS_API_KEY=xxxx node tools/elevenlabs.mjs --voice <voiceId> [--voice-en <voiceId>] [--all] [--dry]
//
//   --voice     Voz para español (cópiala de tu Voice Library en ElevenLabs).
//   --voice-en  Voz para inglés británico (si no se indica, usa la misma).
//   --all       Incluye también todas las preguntas escritas (muchos más caracteres).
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
const DRY = has('--dry'), ALL = has('--all');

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
for (const list of Object.values(masc.phrases)) list.forEach(t => add(t));
add('¡Ahoy! Soy Plumas. Vamos a navegar por islas llenas de retos para conquistar el mapa y llenar tu cofre de tesoros.');
add('Lee la ficha del tesoro y luego a jugar.');
add('Primero conquista el nivel anterior.');
for (const ref of m.islands) {
  const isl = read(ref.file);
  for (const l of isl.levels) {
    if (l.reading) { const lang = l.reading.lang || 'es'; add(l.reading.title, lang); add(l.reading.text, lang); }
    if (ALL) for (const it of l.items || []) {
      if (it.q) add(it.q, 'es');
      if (it.en) add(it.en, 'en');
      if (it.sayAfter) add(it.sayAfter, it.sayLang || 'es');
      if (it.e) add(it.e, 'es');
    }
  }
}

const clipsPath = new URL('audio/clips.json', root);
const clips = existsSync(clipsPath) ? JSON.parse(readFileSync(clipsPath)) : {};
const todo = [...texts].filter(([k]) => !clips[k] || !existsSync(new URL(`audio/${clips[k]}`, root)));
const chars = todo.reduce((s, [, v]) => s + v.text.length, 0);
console.log(`Textos: ${texts.size} · pendientes: ${todo.length} · caracteres a generar: ${chars}`);
if (DRY) process.exit(0);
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
  if (!r.ok) { console.error(`Error ${r.status} con «${text.slice(0, 40)}…»: ${await r.text()}`); if (r.status === 401 || r.status === 429) break; continue; }
  const file = `${lang}-${k}.mp3`;
  writeFileSync(new URL(`audio/${file}`, root), Buffer.from(await r.arrayBuffer()));
  clips[k] = file; done++;
  if (done % 10 === 0) { writeFileSync(clipsPath, JSON.stringify(clips, null, 1)); console.log(`… ${done}/${todo.length}`); }
}
writeFileSync(clipsPath, JSON.stringify(clips, null, 1));
console.log(`Listo: ${done} audios nuevos. Total en clips.json: ${Object.keys(clips).length}.`);
