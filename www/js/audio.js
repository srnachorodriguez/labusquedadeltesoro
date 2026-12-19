// Voz (clips ElevenLabs > TTS nativo > Web Speech) y efectos de sonido sintetizados.
import { native } from './platform.js';
import { save } from './store.js';
import { hash } from './util.js';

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

async function speakOne(text, lang, myToken) {
  const t = clean(text);
  if (!t || myToken !== token) return;
  const file = clips[clipKey(text, lang)] || clips[clipKey(t, lang)];
  if (file) return playClip(file, myToken);
  if (native.tts) {
    try {
      await native.tts.speak({ text: t, lang: LANGS[lang], rate: save.settings.rate, pitch: 1.05, volume: 1, category: 'playback' });
    } catch (e) { console.warn('TTS', e); }
    return;
  }
  return webSpeak(t, lang, myToken);
}

/** Lee una o varias partes: speak('Hola') o speak([['¿Qué es?', 'es'], ['dog', 'en']]) */
export async function speak(parts, lang = 'es', force = false) {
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

// ---------- Música de fondo opcional (canción marinera sencilla) ----------
let musicTimer = null, musicGain = null;
const SONG = [[392, 1], [523, 1], [523, .5], [587, .5], [659, 1], [659, 1], [587, 1], [523, 1], [440, 1], [392, 1], [440, 1], [523, 1], [587, 2], [0, 1], [392, 1], [523, 1], [523, .5], [587, .5], [659, 1], [784, 1], [659, 1], [587, 1], [523, 1], [587, 1], [494, 1], [523, 2], [0, 2]];
export function music(on = save.settings.music) {
  clearTimeout(musicTimer);
  if (!on) { if (musicGain) musicGain.gain.value = 0; return; }
  const c = ac(); if (!c) return;
  if (!musicGain) { musicGain = c.createGain(); musicGain.connect(master); }
  musicGain.gain.value = 0.18;
  const beat = 0.32;
  const loop = () => {
    let t = 0;
    for (const [f, d] of SONG) { if (f) { tone(f, t, d * beat * 0.95, 'triangle', 0.25, musicGain); tone(f / 2, t, d * beat * 0.6, 'sine', 0.12, musicGain); } t += d * beat; }
    musicTimer = setTimeout(loop, t * 1000 + 600);
  };
  loop();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { stop(); clearTimeout(musicTimer); ctx?.suspend(); }
  else { ctx?.resume(); if (save.settings.music) music(true); }
});
