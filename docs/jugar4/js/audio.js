// Voz (clips ElevenLabs > TTS nativo > Web Speech) y efectos de sonido sintetizados.
import { native } from './platform.js';
import { save } from './store.js';
import { hash } from './util.js';
import { T } from './tema.js';

const LANGS = { es: 'es-ES', en: 'en-GB' };
let clips = {};
let current = null; // Audio en reproducción
let token = 0;

export async function loadClips() {
  try {
    const r = await fetch('audio/clips.json');
    if (r.ok) clips = await r.json();
  } catch { clips = {}; }
}

/** Clave estable de un texto: la misma que usa tools/elevenlabs.mjs */
export const clipKey = (text, lang = 'es') => hash(`${lang}|${text.trim()}`);

const clean = t => String(t).replace(/_{2,}/g, ', hueco, ').replace(/[★☆]/g, '').replace(/\s+/g, ' ').trim();

function playClip(file, myToken) {
  return new Promise(res => {
    const a = new Audio(`audio/${file}`);
    a.playbackRate = save.settings.rate || 1; // la velocidad de los ajustes, sin cambiar el tono
    current = a;
    a.onended = a.onerror = () => res();
    a.play().catch(() => res());
    const check = setInterval(() => { if (myToken !== token) { a.pause(); clearInterval(check); res(); } }, 100);
    a.addEventListener('ended', () => clearInterval(check));
  });
}

function webSpeak(text, lang, myToken) {
  return new Promise(res => {
    if (!('speechSynthesis' in window)) return res();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = LANGS[lang];
    u.rate = 0.9 * save.settings.rate;
    const v = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-').startsWith(LANGS[lang]))
      || speechSynthesis.getVoices().find(v => v.lang.startsWith(lang));
    if (v) u.voice = v;
    u.onend = u.onerror = () => res();
    if (myToken !== token) return res();
    speechSynthesis.speak(u);
  });
}

// Quita un nombre propio de una frase como lo hace tools/elevenlabs.mjs con {name}:
// «¡Qué alegría verte, Nacho!» → «¡Qué alegría verte!»; «¡Hola! Soy Pepe, el loro.» → «¡Hola! Soy el loro.»
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function sinNombre(text, name) {
  if (!name) return text;
  const n = escRe(name), b = '(?![\\p{L}\\p{N}])';
  return text.replace(new RegExp(`,\\s*${n}${b}`, 'gu'), '').replace(new RegExp(`${n}${b},\\s*`, 'gu'), '').replace(new RegExp(`\\s*${n}${b}`, 'gu'), '')
    .replace(/\s+([!?.,])/g, '$1').replace(/\s+/g, ' ').trim()
    .replace(/^([¡¿«"]*)(\p{Ll})/u, (m, a, c) => a + c.toUpperCase());
}

function findClip(text, lang) {
  const t = clean(text);
  return clips[clipKey(text, lang)] || clips[clipKey(t, lang)];
}

// Solo suenan las voces grabadas (ElevenLabs). Nunca se usa la voz del sistema:
// si una frase lleva el nombre del niño o de su compañero y no está grabada con él, se dice sin el nombre;
// si aun así no hay grabación, esa frase no se lee en voz alta.
async function speakOne(text, lang, myToken) {
  const t = clean(text);
  if (!t || myToken !== token) return;
  let file = findClip(text, lang);
  if (!file) {
    let alt = t;
    for (const n of [save.profile?.name, save.profile?.mascot?.name]) {
      if (file) break;
      alt = sinNombre(alt, n);
      file = findClip(alt, lang);
    }
  }
  if (file) return playClip(file, myToken);
  if (file == null) globalThis.sinVoz?.(t, lang); // las pruebas apuntan aquí lo que falta por grabar
}

/** Lee una o varias partes: speak('Hola') o speak([['¿Qué es?', 'es'], ['dog', 'en']]) */
export async function speak(parts, lang = 'es', force = false) {
  if (T.sinVoz) return;
  if (!save.settings.voice && !force) return;
  stop();
  const my = ++token;
  const list = Array.isArray(parts) ? parts : [[parts, lang]];
  for (const [t, l] of list) {
    if (my !== token) return;
    await speakOne(t, l || 'es', my);
  }
}

export function stop() {
  token++;
  if (current) { current.pause(); current = null; }
  if (native.tts) native.tts.stop().catch(() => {});
  else if ('speechSynthesis' in window) speechSynthesis.cancel();
}

export async function langStatus() {
  const out = {};
  for (const [k, code] of Object.entries(LANGS)) {
    if (native.tts) {
      try { out[k] = (await native.tts.isLanguageSupported({ lang: code })).supported; } catch { out[k] = null; }
    } else out[k] = 'speechSynthesis' in window && speechSynthesis.getVoices().some(v => v.lang.replace('_', '-').startsWith(code.slice(0, 2)));
  }
  return out;
}
export const openTtsInstall = () => native.tts?.openInstall?.().catch(() => {});

// ---------- Efectos de sonido (Web Audio, sin archivos) ----------
let ctx = null, master = null;
function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, start, dur, type = 'sine', vol = 0.3, dest) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  const t = c.currentTime + start;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(dest || master);
  o.start(t); o.stop(t + dur + 0.05);
}
const SFX = {
  tap: () => tone(660, 0, 0.08, 'triangle', 0.15),
  ok: () => { tone(784, 0, 0.18, 'triangle'); tone(1047, 0.1, 0.3, 'triangle'); },
  ko: () => { tone(330, 0, 0.18, 'sine', 0.22); tone(262, 0.14, 0.28, 'sine', 0.2); },
  star: () => [1047, 1319, 1568].forEach((f, i) => tone(f, i * 0.12, 0.25, 'triangle', 0.22)),
  trophy: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, i === 5 ? 0.6 : 0.2, 'square', 0.1)),
  medal: () => [392, 523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * 0.11, 0.5, 'triangle', 0.2)),
  sail: () => { const c = ac(); if (!c) return; const n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * 1.2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length) * 0.25; n.buffer = b; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; n.connect(f); f.connect(master); n.start(); },
  unlock: () => [880, 1175, 1568].forEach((f, i) => tone(f, i * 0.08, 0.3, 'sine', 0.2))
};
export function sfx(name) { if (save.settings.sfx) try { SFX[name]?.(); } catch {} }

// ---------- Música de fondo: olas del mar tranquilas (generadas, sin archivos) ----------
// Ruido marrón filtrado que sube y baja como el oleaje, en dos capas (izquierda/derecha) que se alternan,
// con espuma suave en la cresta y, de vez en cuando, una nota larga y suave de fondo.
let musicTimer = null, musicGain = null, sea = null;
const PAD = [196, 220, 262, 294, 330, 392];   // pentatónica grave y tranquila
function noiseBuffer(c, secs = 6) {
  const b = c.createBuffer(2, c.sampleRate * secs, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch); let last = 0;
    for (let i = 0; i < d.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
    const fade = c.sampleRate * 0.05;   // que el bucle no chasquee
    for (let i = 0; i < fade; i++) { const k = i / fade; d[i] *= k; d[d.length - 1 - i] *= k; }
  }
  return b;
}
function seaLayers(c) {
  const buf = noiseBuffer(c), white = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), wd = white.getChannelData(0);
  for (let i = 0; i < wd.length; i++) wd[i] = Math.random() * 2 - 1;
  return [-0.45, 0.45].map(panV => {
    const src = c.createBufferSource(); src.buffer = buf; src.loop = true; src.loopStart = Math.random();
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300; lp.Q.value = 0.4;
    const g = c.createGain(); g.gain.value = 0.0001;
    const foam = c.createBufferSource(); foam.buffer = white; foam.loop = true;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 0.6;
    const fg = c.createGain(); fg.gain.value = 0.0001;
    const pan = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
    if (pan.pan) pan.pan.value = panV;
    src.connect(lp); lp.connect(g); g.connect(pan);
    foam.connect(bp); bp.connect(fg); fg.connect(pan);
    pan.connect(musicGain);
    src.start(); foam.start();
    return { lp, g, fg };
  });
}
function wave(c, L) {
  const t = c.currentTime + 0.05, rise = 2.6 + Math.random() * 1.6, fall = 4 + Math.random() * 2.5, peak = 0.55 + Math.random() * 0.35;
  L.g.gain.cancelScheduledValues(t); L.lp.frequency.cancelScheduledValues(t); L.fg.gain.cancelScheduledValues(t);
  L.g.gain.setTargetAtTime(peak, t, rise / 3);
  L.g.gain.setTargetAtTime(0.14, t + rise, fall / 3);
  L.lp.frequency.setTargetAtTime(1300 + Math.random() * 700, t, rise / 3);
  L.lp.frequency.setTargetAtTime(520, t + rise, fall / 3);
  L.fg.gain.setTargetAtTime(0.1 * peak, t + rise * 0.8, 0.5);
  L.fg.gain.setTargetAtTime(0.0001, t + rise + 0.6, fall / 4);
  return rise + fall * 0.55;   // la siguiente ola empieza antes de que se retire esta
}
function padNote(c) {
  const f = PAD[Math.floor(Math.random() * PAD.length)], t = c.currentTime + 0.1, len = 7;
  for (const [mul, vol] of [[1, 0.05], [2, 0.012]]) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.value = f * mul;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 2.5); g.gain.linearRampToValueAtTime(0, t + len);
    o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + len + 0.1);
  }
}
// ---------- Música «espacio»: tranquila (generada, sin archivos) ----------
// Acordes largos y suaves que se encadenan, con eco, un viento cósmico muy bajo y,
// de vez en cuando, notas de campanita agudas de la escala pentatónica.
const CHORDS = [[130.8, 196, 246.9, 329.6], [110, 164.8, 220, 261.6], [87.3, 130.8, 174.6, 220], [98, 146.8, 196, 293.7]];
const BELLS = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7];
let space = null, chordI = 0;
function spaceBus(c) {
  const input = c.createGain();
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;
  const delay = c.createDelay(2); delay.delayTime.value = 0.48;
  const fb = c.createGain(); fb.gain.value = 0.38;
  const wet = c.createGain(); wet.gain.value = 0.5;
  input.connect(lp); lp.connect(musicGain);
  lp.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(musicGain);
  // viento cósmico: ruido marrón filtrado que sube y baja muy despacio
  const n = c.createBufferSource(); n.buffer = noiseBuffer(c, 8); n.loop = true;
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 380; bp.Q.value = 0.7;
  const ng = c.createGain(); ng.gain.value = 0.05;
  const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.05; lg.gain.value = 160;
  lfo.connect(lg); lg.connect(bp.frequency);
  n.connect(bp); bp.connect(ng); ng.connect(musicGain); n.start(); lfo.start();
  return { input };
}
function spaceChord(c) {
  const t = c.currentTime + 0.1, len = 11, chord = CHORDS[chordI++ % CHORDS.length];
  chord.forEach((f, k) => {
    for (const det of [-4, 4]) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = k ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = det;
      const v = k ? 0.016 : 0.022;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 3.5); g.gain.setValueAtTime(v, t + len - 4); g.gain.linearRampToValueAtTime(0, t + len);
      o.connect(g); g.connect(space.input); o.start(t); o.stop(t + len + 0.1);
    }
  });
  const bells = 1 + Math.floor(Math.random() * 3);
  for (let b = 0; b < bells; b++) {
    const bt = t + 1.5 + Math.random() * 6, f = BELLS[Math.floor(Math.random() * BELLS.length)];
    for (const [mul, vol] of [[1, 0.035], [2.76, 0.006]]) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = f * mul;
      g.gain.setValueAtTime(0, bt); g.gain.linearRampToValueAtTime(vol, bt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, bt + 3);
      o.connect(g); g.connect(space.input); o.start(bt); o.stop(bt + 3.1);
    }
  }
  return len - 3;   // el siguiente acorde entra mientras este se apaga
}

// ---------- Música «castillo»: laúd tranquilo (generada, sin archivos) ----------
// Arpegios lentos sobre acordes que siempre casan entre sí (fa, do, re menor y si bemol), con algún trino de pájaro lejano.
const LAUD = [[174.6, 261.6, 349.2, 440, 523.3], [130.8, 196, 261.6, 329.6, 392], [146.8, 220, 293.7, 349.2, 440], [116.5, 174.6, 233.1, 293.7, 349.2]];
let lute = null, laudI = 0;
function pluck(c, f, t, vol) {
  for (const [mul, v, len] of [[1, vol, 2.4], [2, vol * .35, 1.5], [3, vol * .12, .8]]) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = mul === 1 ? 'triangle' : 'sine'; o.frequency.value = f * mul;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(lute); o.start(t); o.stop(t + len + 0.05);
  }
}
function trino(c, t, salida = lute) {
  const n = 2 + Math.floor(Math.random() * 3), base = 2100 + Math.random() * 500;
  for (let i = 0; i < n; i++) {
    const o = c.createOscillator(), g = c.createGain(), s = t + i * .16;
    o.frequency.setValueAtTime(base, s); o.frequency.exponentialRampToValueAtTime(base * 1.25, s + .08);
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.006, s + .02); g.gain.exponentialRampToValueAtTime(.0001, s + .12);
    o.connect(g); g.connect(salida); o.start(s); o.stop(s + .15);
  }
}
function laud(c) {
  const t = c.currentTime + 0.1, ch = LAUD[laudI++ % LAUD.length], paso = .52;
  [0, 2, 3, 4, 3, 2, 1, 2].forEach((k, i) => { if (i && Math.random() < .15) return; pluck(c, ch[k], t + i * paso, i ? .034 : .05); });
  if (Math.random() < .3) trino(c, t + 1 + Math.random() * 2);
  return 8 * paso;
}

// ---------- Música «bosque»: kalimba con brisa y pájaros (generada, sin archivos) ----------
// Notas sueltas de la escala pentatónica de sol sobre un bajo muy suave; la brisa sube y baja despacio.
const KALIMBA = [392, 440, 493.9, 587.3, 659.3, 784], BAJO = [98, 82.4, 130.8, 146.8];
let forest = null, bosqueI = 0;
function forestBus(c) {
  const input = c.createGain(), delay = c.createDelay(1), fb = c.createGain(), wet = c.createGain();
  delay.delayTime.value = .36; fb.gain.value = .3; wet.gain.value = .35;
  input.connect(musicGain); input.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(musicGain);
  const n = c.createBufferSource(); n.buffer = noiseBuffer(c, 8); n.loop = true;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
  const g = c.createGain(); g.gain.value = .03;
  const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .07; lg.gain.value = .015;
  lfo.connect(lg); lg.connect(g.gain); n.connect(lp); lp.connect(g); g.connect(musicGain); n.start(); lfo.start();
  return input;
}
function kalimba(c) {
  const t = c.currentTime + .1, paso = .6, toca = (f, s, vol, len, tipo = 'sine') => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = tipo; o.frequency.value = f;
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + .01); g.gain.exponentialRampToValueAtTime(.0001, s + len);
    o.connect(g); g.connect(forest); o.start(s); o.stop(s + len + .05);
  };
  toca(BAJO[bosqueI++ % BAJO.length] * 2, t, .035, 4, 'triangle');
  let k = Math.floor(Math.random() * KALIMBA.length);
  for (let i = 0; i < 8; i++) {
    if (Math.random() < .35) continue;
    k = Math.max(0, Math.min(KALIMBA.length - 1, k + Math.floor(Math.random() * 5) - 2)); // melodía a pasos cortos
    toca(KALIMBA[k], t + i * paso, .04, 1.8); toca(KALIMBA[k] * 3, t + i * paso, .006, .35);
  }
  if (Math.random() < .35) trino(c, t + 1 + Math.random() * 3, forest);
  return 8 * paso;
}

// ---------- Música «egipto»: laúd árabe, flauta de caña y pandero muy suave (generada, sin archivos) ----------
// Escala oriental de re (re, mi bemol, fa sostenido, sol, la, si bemol, do) sobre un bajo fijo de re y la, que casa con todas las notas largas.
const HIYAZ = [293.7, 311.1, 370, 392, 440, 466.2, 523.3, 587.3];
// Frases del laúd: grados de la escala, uno por medio pulso (-1, silencio). Todas acaban en re o en la.
const FRASES = [[0, -1, 1, 2, 3, -1, 2, 1, 0, -1, -1, -1], [4, -1, 5, 4, 3, 2, 3, -1, 4, -1, -1, -1], [7, -1, 6, 5, 4, -1, 3, 2, 3, 1, 0, -1], [0, 2, 3, -1, 4, -1, 3, 2, 1, -1, 0, -1], [4, 3, 2, -1, 3, 2, 1, -1, 0, -1, -1, -1]];
let oud = null, fraseI = 0;
function egipto(c) {
  const t = c.currentTime + .1, paso = .36, fr = FRASES[fraseI++ % FRASES.length];
  const toca = (f, s, vol, len, tipo = 'triangle') => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = tipo; o.frequency.value = f;
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + .012); g.gain.exponentialRampToValueAtTime(.0001, s + len);
    o.connect(g); g.connect(oud); o.start(s); o.stop(s + len + .05);
  };
  toca(146.8, t, .045, 3.6); toca(220, t + 6 * paso, .03, 3);
  fr.forEach((k, i) => { if (k < 0) return; toca(HIYAZ[k], t + i * paso, .034, 1.6); toca(HIYAZ[k] * 2, t + i * paso, .009, .8, 'sine'); });
  // pandero: un golpe grave y dos flojos
  [[0, .05], [6, .035], [9, .022]].forEach(([i, v]) => {
    const o = c.createOscillator(), g = c.createGain(), s = t + i * paso;
    o.frequency.setValueAtTime(120, s); o.frequency.exponentialRampToValueAtTime(62, s + .12);
    g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + .3); o.connect(g); g.connect(musicGain); o.start(s); o.stop(s + .32);
  });
  // flauta: una nota larga de vez en cuando, con un vibrato muy leve
  if (fraseI % 3 === 0) {
    const o = c.createOscillator(), g = c.createGain(), v = c.createOscillator(), vg = c.createGain(), s = t + 7 * paso;
    o.type = 'sine'; o.frequency.value = fraseI % 2 ? 587.3 : 440; v.frequency.value = 4.6; vg.gain.value = 3; v.connect(vg); vg.connect(o.frequency);
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.018, s + .7); g.gain.linearRampToValueAtTime(0, s + 2.6);
    o.connect(g); g.connect(oud); o.start(s); v.start(s); o.stop(s + 2.7); v.stop(s + 2.7);
  }
  return (12 + (fraseI % 2 ? 2 : 0)) * paso;
}

// ---------- Música «reloj»: caja de música con un tictac muy suave (generada, sin archivos) ----------
// Acordes de do mayor en compás de tres; cada frase toca las notas del acorde y termina en una nota larga.
const CAJA = [[523.3, 659.3, 784, 1046.5], [440, 523.3, 659.3, 880], [349.2, 440, 698.5, 880], [392, 493.9, 587.3, 784]];
const VUELTAS = [[0, 2, 1, 3, 2, 1], [3, 2, 1, 2, 0, -1], [1, 2, 3, 2, 1, 0], [2, -1, 3, 1, 2, -1]];
let caja = null, cajaI = 0;
function cajita(c) {
  const t = c.currentTime + .1, paso = .42, ch = CAJA[cajaI % CAJA.length], v = VUELTAS[Math.floor(Math.random() * VUELTAS.length)];
  const toca = (f, s, vol, len) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + .006); g.gain.exponentialRampToValueAtTime(.0001, s + len);
    o.connect(g); g.connect(caja); o.start(s); o.stop(s + len + .05);
  };
  toca(ch[0] / 4, t, .045, 4.4); toca(ch[1] / 2, t + 6 * paso, .022, 2.6);
  [...v, ...v.slice(0, 3), 0].forEach((k, i) => { if (k < 0) return; toca(ch[k], t + i * paso, .03, 1.9); toca(ch[k] * 3.01, t + i * paso, .005, .35); });
  // tictac: dos golpecitos de madera, uno por tiempo
  for (let i = 0; i < 12; i += 2) toca(i % 4 ? 1480 : 1860, t + i * paso, .005, .05);
  cajaI++;
  return 12 * paso;
}

// Músicas disponibles: la ficha de cada curso (tema-curso.js › musica) elige una. Para añadir otra, ponla aquí.
export const MUSICAS = {
  mar(c) {
    if (!sea) sea = seaLayers(c);
    let i = 0;
    const loop = () => {
      const next = wave(c, sea[i++ % 2]);
      if (Math.random() < 0.35) padNote(c);
      musicTimer = setTimeout(loop, next * 1000);
    };
    loop();
  },
  espacio(c) {
    if (!space) space = spaceBus(c);
    const loop = () => { musicTimer = setTimeout(loop, spaceChord(c) * 1000); };
    loop();
  },
  castillo(c) {
    if (!lute) {
      lute = c.createGain();
      const lp = c.createBiquadFilter(), d = c.createDelay(1), fb = c.createGain(), wet = c.createGain();
      lp.type = 'lowpass'; lp.frequency.value = 2600; d.delayTime.value = .26; fb.gain.value = .28; wet.gain.value = .35;
      lute.connect(lp); lp.connect(musicGain); lp.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(musicGain);
    }
    const loop = () => { musicTimer = setTimeout(loop, laud(c) * 1000); };
    loop();
  },
  bosque(c) {
    if (!forest) forest = forestBus(c);
    const loop = () => { musicTimer = setTimeout(loop, kalimba(c) * 1000); };
    loop();
  },
  egipto(c) {
    if (!oud) oud = forestBus(c); // el mismo eco suave y la misma brisa que el bosque
    const loop = () => { musicTimer = setTimeout(loop, egipto(c) * 1000); };
    loop();
  },
  reloj(c) {
    if (!caja) caja = forestBus(c);
    const loop = () => { musicTimer = setTimeout(loop, cajita(c) * 1000); };
    loop();
  }
};

export const audioRunning = () => ctx?.state === 'running';
export function music(on = save.settings.music) {
  clearTimeout(musicTimer);
  const c = on ? ac() : ctx;
  if (!c) return;
  if (!musicGain) { musicGain = c.createGain(); musicGain.gain.value = 0; musicGain.connect(master); }
  musicGain.gain.cancelScheduledValues(c.currentTime);
  musicGain.gain.setTargetAtTime(on ? 1.7 : 0, c.currentTime, on ? 1.2 : 0.3);
  if (!on) return;
  MUSICAS[T.musica]?.(c);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { stop(); clearTimeout(musicTimer); ctx?.suspend(); }
  else { ctx?.resume(); if (save.settings.music) music(true); }
});
