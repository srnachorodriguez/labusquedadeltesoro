// La Búsqueda del Tesoro (2º Primaria) · pantallas y navegación
import { h, $, starsEl, rand, today, hash, SPEAKER_SVG } from './util.js';
import { C, loadContent, ponAlDia, islandStats, globalStats, isUnlocked, zoneOf } from './content.js';
import { save, load, persist, resetAll, tickPlaytime, playedTodayMin, backupFile, readBackup, restoreBackup } from './store.js';
import { speak, stop, sfx, music, audioRunning, loadClips } from './audio.js';
import { native } from './platform.js';
import { renderMap } from './map.js';
import { playLevel } from './game.js';
import { T, artOf } from './tema.js';
import { avatarSvg, pirateFull, avatarCfg, shipImg, lockReason, mascotSvg, mascot, mascotName, phrase, trophiesCount } from './avatar.js';
import { encode, decode, mySummary, treasureValue, qrText, parseQr, findFriend, friendLink, tagOf, myTag, otherCourse, QR_TAG } from './friends.js';
import { scanQr, qrSvg } from './scan.js';
import qrcode from './vendor/qrcode.js';
import { confetti } from './fx.js';
import { ICON, ico } from './icons.js';

const app = $('#app');
let current = null, currentName = '';
let restUnlockedUntil = 0;

function screen(name, bg = null, dim = false, bgH = null) {
  stop();
  const s = h('section', { class: 'screen' + (bg ? ' withbg' : ''), 'data-screen': name });
  if (bg) s.append(h('div', { class: 'scr-bg' + (dim ? ' dim' : '') + (bgH ? ' has-h' : ''), style: `background-image:url(${bg})` + (bgH ? `;--bg-h:url("${new URL(bgH, location.href).href}")` : '') }));
  if (current) { const old = current; old.classList.add('out'); setTimeout(() => old.remove(), 250); }
  app.append(s); current = s; currentName = name;
  return s;
}

const nav = {
  home: () => home(),
  island: id => island(id),
  screen: lvl => screen('play', lvl && C.byId[lvl.island]?.bg, true, lvl && C.byId[lvl.island]?.bgH),
  play: lvl => playLevel(screen('play', C.byId[lvl.island]?.bg, true, C.byId[lvl.island]?.bgH), lvl, nav)
};

function applyTheme() {
  const t = save.settings.theme;
  const dark = t === 'system' ? matchMedia('(prefers-color-scheme: dark)').matches : t === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : t === 'soft' ? 'soft' : 'light';
  document.documentElement.classList.toggle('habla', !!T.habla);
  document.documentElement.classList.toggle('sinvoz', !!T.sinVoz);
  document.documentElement.classList.toggle('mayus', !!(T.habla && save.settings.mayus));
}


// Diálogo de confirmación propio (más claro para niños y padres que el del sistema)
function ask(text, okLabel = 'Sí', cancelLabel = 'Cancelar') {
  return new Promise(res => {
    const close = v => { modal.remove(); res(v); };
    const card = h('div', { class: 'card' }, h('p', { style: 'font-size:20px;margin:0' }, text),
      h('div', { class: 'erow' }, cancelLabel ? h('button', { on: { click: () => close(false) } }, cancelLabel) : '', h('button', { class: 'pri', on: { click: () => close(true) } }, okLabel)));
    const modal = h('div', { class: 'modal' }, card);
    document.body.append(modal);
  });
}

const titleOf = () => save.profile?.title || T.titleDefault;

// ---------- Botones comunes ----------
const backBtn = (label, onClick) => h('button', { class: 'ghost round backbtn', 'aria-label': label, svg: ICON.back, on: { click: onClick } });
const pillIcon = (icon, value, label, onClick) => h(onClick ? 'button' : 'span', { class: 'pill', 'aria-label': label, title: label, on: onClick ? { click: onClick } : null }, ico(icon), String(value));

// ---------- Mapa ----------
function home() {
  const s = screen('home');
  s.classList.add('home');
  const g = globalStats(save.progress);
  const box = h('div', { class: 'mapbox' });
  const hello = h('div', { class: 'hello' },
    h('button', { class: 'av', 'aria-label': `Cambiar mi ${T.avatar}`, svg: avatarSvg(), on: { click: () => avatarEditor(() => home()) } }),
    h('div', { class: 'hinfo' },
      h('b', {}, `¡Hola, ${titleOf()} ${save.profile.name}!`),
      h('div', { class: 'chips' },
        h('span', { class: 'chip', 'aria-label': `${g.stars} estrellas` }, ico('star'), String(g.stars)),
        h('span', { class: 'chip', 'aria-label': `${g.won} trofeos` }, ico('trophy'), String(g.won)))));
  const top = h('div', { class: 'hud-top' }, hello,
    h('button', { class: 'ghost round gearbtn', 'aria-label': 'Zona de padres', svg: ICON.gear, on: { click: () => parentsGate() } }));
  const bot = h('div', { class: 'hud-bot' },
    h('button', { class: 'ghost round', 'aria-label': 'Cómo se juega', svg: ICON.help, on: { click: () => tutorial() } }),
    h('div', { class: 'conq', role: 'progressbar', 'aria-label': 'Mapa conquistado', 'aria-valuenow': g.pct, 'aria-valuemin': 0, 'aria-valuemax': 100 },
      ico('map'), h('span', { class: 'lbl2' }, 'Mapa conquistado'), h('div', { class: 'meter' }, h('i', { style: `width:${g.pct}%` })), h('span', { class: 'pct' }, `${g.pct}%`)),
    h('button', { class: 'ghost round', 'aria-label': 'Créditos', svg: ICON.heart, on: { click: credits } }));
  s.append(box, top, bot);
  renderMap(box, id => id === 'tesoro' ? treasure() : island(id));
}

/** Recorte circular de la isla sacado de la imagen del mapa */
function islandShot(id) {
  const L = C.manifest.map.layouts.vertical || Object.values(C.manifest.map.layouts)[0];
  const p = L.islands[id];
  const el = h('div', { class: 'shot', 'aria-hidden': 'true' });
  if (!p) return el;
  const box = 560 * p.s, size = 170, k = size / box;
  el.style.backgroundImage = `url(${L.image})`;
  el.style.backgroundSize = `${L.w * k / size * 100}% auto`;
  const cx = p.x, cy = p.y - 50 * p.s;
  const fx = (cx - box / 2) / (L.w - box), fy = (cy - box / 2) / (L.h - box);
  el.style.backgroundPosition = `${fx * 100}% ${fy * 100}%`;
  return el;
}

/** Camino serpenteante de niveles */
function levelPath(levels, isl, firstOpen) {
  const STEP = 150, n = levels.length;
  const xs = levels.map((_, i) => 50 + 30 * Math.sin(i * Math.PI / 2 + Math.PI / 2 * (n > 1 ? 0 : 1)));
  const pts = levels.map((_, i) => [xs[i], 80 + i * STEP]);
  const H = 80 * 2 + (n - 1) * STEP - 10;
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < n; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; d += `C${x0} ${y0 + STEP / 2} ${x1} ${y1 - STEP / 2} ${x1} ${y1}`; }
  const wrap = h('div', { class: 'path', style: `height:${H}px` });
  wrap.innerHTML = `<svg class="trailsvg" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
  levels.forEach((l, i) => {
    const p = save.progress[l.id];
    const open = isUnlocked(l, save.progress);
    const cls = ['lv', !open && 'lock', p?.stars && 'won', l === firstOpen && 'next'].filter(Boolean).join(' ');
    const b = h('button', { class: cls, 'aria-label': `${l.title}${open ? '' : ', bloqueado'}${p?.stars ? `, ${p.stars} estrellas` : ''}`, on: { click: () => {
      if (!open) { sfx('ko'); speak('Primero conquista el nivel anterior.'); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 450); return; }
      nav.play(l);
    } } },
      h('span', { class: 'ico', 'aria-hidden': 'true' }, l.emoji || '⭐'),
      !open ? h('span', { class: 'lockic', svg: ICON.lock }) : null,
      p?.stars ? h('span', { class: 'flag', svg: `<svg viewBox="0 0 42 52"><path d="M5 50V4" stroke="#4a2a12" stroke-width="4.5" stroke-linecap="round"/><path class="flagw" d="M7 4H38L30 13L38 22H7Z" fill="${isl.color}" stroke="#4a2a12" stroke-width="2"/></svg>` }) : null);
    wrap.append(h('div', { class: 'node', style: `left:${pts[i][0]}%;top:${pts[i][1]}px` },
      l === firstOpen ? h('span', { class: 'here-tag' }, '¡Aquí!') : null,
      b, starsEl(p?.stars || 0), h('span', { class: 'name' }, l.title),
      l.reading ? h('span', { class: 'kind' }, l.reading.kind === 'ficha' ? '📘 Ficha + juego' : '📜 Lectura') : null));
  });
  return wrap;
}

// ---------- Isla ----------
function island(id) {
  const isl = C.byId[id];
  if (!isl) return home();
  const s = screen('island', isl.bg, false, isl.bgH);
  const st = islandStats(isl, save.progress);
  const medal = C.treasure.medals[id] || { emoji: '🏅', name: 'Medalla' };
  const firstOpen = isl.levels.find(l => isUnlocked(l, save.progress) && !save.progress[l.id]?.stars);
  const wrap = h('div', { class: 'wrap', style: 'max-width:760px' },
    h('div', { class: 'ihead' }, backBtn('Volver al mapa', home), h('h1', {}, isl.name), pillIcon('star', `${st.stars}/${st.maxStars}`, `Estrellas ${T.ofThePlace}`)),
    h('div', { class: 'card hero' }, islandShot(id),
      h('p', {}, isl.description || ''),
      h('div', { class: 'medalbar' },
        h('span', { class: 'med' + (save.medals[id] ? ' on' : ''), 'aria-hidden': 'true' }, medal.emoji),
        h('div', { class: 'grow' },
          h('b', {}, save.medals[id] ? `¡${medal.name} conseguida!` : `Conquista todos los niveles para ganar la ${medal.name}`),
          h('div', { class: 'row', style: 'gap:8px;margin-top:6px;flex-wrap:nowrap' }, h('div', { class: 'meter' }, h('i', { style: `width:${st.pct}%` })), h('b', { style: 'white-space:nowrap' }, ico('trophy'), ` ${st.won}/${st.total}`))))));
  for (const z of isl.zones) {
    const lv = isl.levels.filter(l => l.zone === z.id);
    if (!lv.length) continue;
    const won = lv.filter(l => save.progress[l.id]?.stars).length;
    wrap.append(h('section', { class: 'zone' },
      h('div', { class: 'card zone-head' },
        h('h2', {}, h('span', { 'aria-hidden': 'true' }, z.emoji), z.name, h('span', { class: 'zp' }, `${won}/${lv.length}`)),
        z.description ? h('p', { class: 'small muted', style: 'margin:0' }, z.description) : null),
      levelPath(lv, isl, firstOpen)));
  }
  s.append(wrap);
}

// ---------- Tesoro ----------
function treasure() {
  const s = screen('treasure', C.manifest.treasureBg, false, C.manifest.treasureBgH);
  const value = treasureValue();
  const wrap = h('div', { class: 'wrap' },
    h('div', { class: 'ihead' }, backBtn('Volver al mapa', home), h('h1', {}, T.treasurePlace)),
    h('div', { class: 'card tchest', style: 'margin-bottom:14px' }, h('span', { class: 'big float', svg: ICON.chest }),
      h('div', {}, h('div', { class: 'val' }, ico(T.coinIco), `${value} ${T.coin}`), h('p', { style: 'margin:0' }, `Tu cofre guarda ${Object.values(save.progress).filter(p => p.won).length} piezas del tesoro. ¡Conquista niveles con 3 estrellas para que valgan más!`))));
  // Medallas
  const medals = h('div', { class: 'medals' });
  for (const isl of C.islands) {
    const m = C.treasure.medals[isl.id]; if (!m) continue;
    medals.append(h('div', { class: 'medal' + (save.medals[isl.id] ? ' on' : '') }, h('span', { class: 'm' }, m.emoji), h('b', { class: 'small' }, m.name), h('small', { class: 'muted small' }, save.medals[isl.id] ? '¡Conseguida!' : isl.short)));
  }
  wrap.append(h('div', { class: 'card', style: 'margin-bottom:14px' }, h('h2', { style: 'margin-bottom:10px' }, `🎖️ Medallas ${T.ofThePlaces}`), medals));
  // Piezas por isla
  for (const isl of C.islands) {
    const chest = h('div', { class: 'chest' });
    for (const l of isl.levels) {
      const p = save.progress[l.id];
      const piece = p?.piece && C.treasure.pieces.find(x => x.id === p.piece);
      if (piece) chest.append(h('div', { class: `piece t${p.stars}`, title: `${piece.name} (${C.treasure.tiers[p.stars]})` }, h('span', { class: 'e' }, piece.emoji), h('small', {}, piece.name), h('small', { class: 'muted' }, `${'★'.repeat(p.stars)} · ${piece.value * p.stars} ${T.coinEmoji}`)));
      else chest.append(h('div', { class: 'piece empty', 'aria-label': 'Pieza por descubrir' }, h('span', { class: 'e' }, '❔'), h('small', {}, l.title)));
    }
    const st = islandStats(isl, save.progress);
    wrap.append(h('div', { class: 'card', style: 'margin-bottom:14px' }, h('h2', { style: 'margin-bottom:10px' }, `${isl.emoji} Tesoro de ${isl.short} · ${st.won}/${st.total}`), chest));
  }
  // Amigos
  wrap.append(friendsCard());
  s.append(wrap);
}

// Guarda el amigo leído (QR, enlace o código escrito). Con QR o enlace se reconoce al amigo por su identificador.
function saveFriend(r, nickTyped = '', target = null) {
  const mine = encode();
  if (r.code.replace(/-/g, '') === mine.replace(/-/g, '') || (r.id && r.id === save.myId)) return [false, '¡Ese es tu propio tesoro!'];
  if (target && r.id && target.id && target.id !== r.id) return [false, `Ese QR no es de ${target.nick}.`];
  const tag = r.id ? tagOf(r.id) : r.data?.tag;
  if (!r.id && tag && tag === myTag()) return [false, '¡Ese es tu propio tesoro!'];
  const tagMatch = x => tag && (x.id ? tagOf(x.id) : x.data?.tag) === tag;
  let f = target || (r.id && save.friends.find(x => x.id === r.id)) || save.friends.find(tagMatch);
  const name = nickTyped || r.nick || f?.nick || T.friend;
  if (!f && !r.id) f = save.friends.find(x => !x.id && x.nick.toLowerCase() === name.toLowerCase());
  if (f) Object.assign(f, { code: r.code, data: r.data, updated: today(), ...(r.id ? { id: r.id } : {}) });
  else save.friends.push({ nick: name, code: r.code, data: r.data, added: today(), ...(r.id ? { id: r.id } : {}) });
  persist();
  return [true, f ? `¡Tesoro de ${f.nick} actualizado!` : `¡${name} se ha unido a tu tripulación!`];
}

// Compartir mi código del tesoro (WhatsApp u otra app): el amigo toca el enlace, o mete el código en «Isla del Tesoro › Añadir con código»
async function shareMyCode() {
  const name = save.profile.name;
  const text = `${T.shareHead.replace('{name}', name)} Únete a mi tripulación y compara tu tesoro con el mío.\n\n` +
    `👉 Toca el enlace para añadirme: ${friendLink(C.manifest.friends?.linkBase || '')}\n\n` +
    `🔑 Mi código del tesoro: *${encode()}*\n\n` +
    `Si el enlace no funciona, abre la app, entra ${T.inTreasurePlace} y escribe el código en «Añadir con código».`;
  try {
    if (native.share) return await native.share.share({ title: T.shareTitle, text, dialogTitle: 'Compartir mi tesoro' });
    if (navigator.share) return await navigator.share({ title: T.shareTitle, text });
  } catch (e) { if (/cancel|abort/i.test(String(e?.message || e?.name))) return; }
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
}

// ---------- Copia de seguridad del avance ----------
// Nombre del archivo de copia: tesoro-aitana-2026-12-21.json
const backupName = () => `tesoro-${save.profile.name.normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toLowerCase() || 'copia'}-${today()}.json`;

function exportBackup() {
  const name = save.profile.name, fname = backupName();
  const msg = h('p', { class: 'tip', style: 'margin:0', hidden: true });
  const tell = (ok, t) => { msg.hidden = false; msg.className = 'tip ' + (ok ? 'good' : 'bad'); msg.textContent = t; sfx(ok ? 'ok' : 'ko'); };
  const cancelled = e => /cancel|abort/i.test(String(e?.message || e?.name || e));
  const download = file => {
    const a = h('a', { href: URL.createObjectURL(file), download: fname });
    document.body.append(a); a.click(); a.remove();
    tell(true, `Archivo «${fname}» guardado en Descargas.`);
  };
  const share = async () => {
    const data = backupFile();
    try {
      if (native.fs && native.share) {
        // App de Android: se escribe el archivo en la caché y se abre el menú de compartir con él
        const { uri } = await native.fs.writeFile({ path: fname, data, directory: 'CACHE', encoding: 'utf8' });
        await native.share.share({ title: 'Copia de La Búsqueda del Tesoro', files: [uri], dialogTitle: 'Guardar la copia' });
        return tell(true, `¡Hecho! Archivo «${fname}» enviado.`);
      }
      const file = new File([data], fname, { type: 'application/json' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Copia de La Búsqueda del Tesoro' });
        return tell(true, `¡Hecho! Guarda bien el archivo «${fname}».`);
      }
      download(file);
    } catch (e) { if (!cancelled(e)) tell(false, 'No se ha podido crear el archivo. Inténtalo otra vez.'); }
  };
  // App de Android: se guarda en la carpeta Documentos del móvil (en Android 10 o anterior pide permiso)
  const DIR = 'La Busqueda del Tesoro';
  const saveHere = async () => {
    const data = backupFile();
    try {
      try { if ((await native.fs.checkPermissions()).publicStorage !== 'granted') await native.fs.requestPermissions(); } catch {}
      let path = `${DIR}/${fname}`;
      try { await native.fs.writeFile({ path, data, directory: 'DOCUMENTS', encoding: 'utf8', recursive: true }); }
      catch { // si ya existe uno de otra instalación con ese nombre, se guarda con la hora
        path = `${DIR}/${fname.replace('.json', '-' + new Date().toTimeString().slice(0, 8).replace(/:/g, '') + '.json')}`;
        await native.fs.writeFile({ path, data, directory: 'DOCUMENTS', encoding: 'utf8', recursive: true });
      }
      tell(true, `¡Guardado! Lo tienes en Documentos › ${path.replace('/', ' › ')}.`);
    } catch (e) { tell(false, 'No se ha podido guardar en el móvil. Prueba con «Enviar el archivo» y elige Drive.'); }
  };
  const card = h('div', { class: 'card', style: 'text-align:left;justify-items:stretch' },
    h('h2', { style: 'text-align:center' }, '💾 Exportar el avance'),
    h('p', { style: 'margin:0' }, `Se crea un archivo con todo el avance de ${name}: estrellas, trofeos, medallas, ${T.avatar}, mascota, amigos y ajustes.`),
    h('p', { style: 'margin:0' }, native.fs
      ? 'Guárdalo en el móvil, o envíalo a Drive, WhatsApp o correo para tenerlo fuera. Para pasarlo a otro móvil o tablet, allí usa «Importar copia» y elige el archivo.'
      : 'Guárdalo en Drive o en Archivos, o mándatelo por WhatsApp o correo. Para pasarlo a otro móvil o tablet, allí usa «Importar copia» y elige el archivo.'),
    native.fs ? h('button', { class: 'gold big-btn', on: { click: saveHere } }, '💾 Guardar en el móvil') : null,
    h('button', { class: native.fs ? 'big-btn' : 'gold big-btn', on: { click: share } }, h('span', { class: 'ic', svg: ICON.share }), native.fs ? 'Enviar el archivo' : navigator.canShare ? 'Guardar o enviar el archivo' : 'Descargar el archivo'),
    msg,
    h('button', { class: 'pri', on: { click: () => modal.remove() } }, 'Cerrar'));
  const modal = h('div', { class: 'modal', on: { click: e => { if (e.target === modal) modal.remove(); } } }, card);
  document.body.append(modal);
}

function importBackup() {
  // En la app de Android no se filtra por tipo: algunos gestores no reconocen bien los .json
  const picker = h('input', { type: 'file', accept: native.isNative ? null : '.json,application/json', hidden: true });
  const msg = h('p', { class: 'tip bad', style: 'margin:0', hidden: true });
  const bad = t => { msg.hidden = false; msg.textContent = t; sfx('ko'); };
  const card = h('div', { class: 'card', style: 'text-align:left;justify-items:stretch' },
    h('h2', { style: 'text-align:center' }, '📥 Importar copia'),
    h('p', { style: 'margin:0' }, 'Elige el archivo de la copia de seguridad (se llama algo como «tesoro-nombre-fecha.json»).'),
    h('button', { class: 'gold big-btn', on: { click: () => { msg.hidden = true; picker.click(); } } }, '📂 Elegir archivo'),
    picker, msg,
    h('button', { on: { click: () => modal.remove() } }, 'Cancelar'));
  const modal = h('div', { class: 'modal' }, card);
  picker.addEventListener('change', async () => {
    const f = picker.files?.[0]; picker.value = '';
    if (!f) return;
    const d = f.size < 2e6 ? readBackup(await f.text()) : null;
    if (!d) return bad('Ese archivo no es una copia de La Búsqueda del Tesoro. Elige el archivo que guardaste al exportar.');
    if (d.otroCurso) return bad(`Esa copia es de la app de ${d.otroCurso}º de Primaria. Aquí solo se pueden importar copias de esta app.`);
    const g = globalStats(d.progress);
    const when = d.exported ? ` del ${d.exported.slice(0, 10).split('-').reverse().join('/')}` : '';
    if (!await ask(`Se cargará la copia${when} de ${d.profile.name}: ${g.won} niveles superados y ★ ${g.stars}. Lo que hay ahora en este dispositivo se sustituirá. ¿Continuar?`, 'Sí, importar')) return;
    modal.remove();
    restoreBackup(d); ponAlDia(); applyTheme(); music(save.settings.music); sfx('ok');
    home();
    setTimeout(() => ask(`¡Avance recuperado! Hola de nuevo, ${titleOf()} ${save.profile.name}.`, '¡A jugar!', null), 400);
  });
  document.body.append(modal);
}

// Llega un enlace de amigo (labusqueda://amigo/… o la página web con #TP1:…)
let invitacion = null;   // enlace que llega antes de crear el jugador: se abre al acabar el tutorial
function openFriendLink(url) {
  if (!/amigo/i.test(url || '')) return;
  if (!save.profile) { invitacion = url; return; }
  const r = findFriend(url);
  if (!r) return;
  const known = r.id && save.friends.find(x => x.id === r.id);
  const who = r.nick || known?.nick || T.aFriend;
  ask(known ? `¿Actualizar el tesoro de ${who}?` : `¿Añadir a ${who} a tu tripulación?`, known ? 'Actualizar' : 'Añadir', 'Ahora no').then(yes => {
    if (!yes) return;
    const [ok, text] = saveFriend(r);
    sfx(ok ? 'unlock' : 'ko');
    ask(text, '¡Genial!', null).then(() => { if (ok && currentName === 'treasure') treasure(); });
  });
}

function friendsCard() {
  const code = encode();
  const list = h('div', { style: 'display:grid;gap:10px;width:100%' });
  const msg = h('p', { class: 'tip', hidden: true });
  const say = (ok, text) => { msg.hidden = false; msg.className = 'tip ' + (ok ? 'good' : 'bad'); msg.textContent = text; };
  const store = (r, nickTyped, target) => {
    const [ok, text] = saveFriend(r, nickTyped, target);
    say(ok, text); sfx(ok ? 'unlock' : 'ko');
    if (ok) drawList();
  };
  const scan = async target => {
    const txt = await scanQr(target ? `Escanea el QR de ${target.nick}` : 'Escanea el QR de tu amigo');
    if (txt == null) return;
    const r = parseQr(txt);
    if (!r) { const c = otherCourse(txt); say(false, c ? `Ese QR es de la app de ${c}º. Solo puedes añadir amigos de tu mismo curso.` : T.notOurQr); sfx('ko'); return; }
    store(r, '', target);
  };
  const drawList = () => {
    list.replaceChildren(...save.friends.map((f, i) => h('div', { class: 'friend' },
      h('span', { svg: avatarSvg(f.data.avatar) }),
      h('div', { class: 'grow' }, h('b', {}, f.nick), h('div', { class: 'small fstats' }, h('span', {}, `🏆 ${f.data.trophies}`), h('span', {}, `${T.coinEmoji} ${f.data.value}`), h('span', {}, `★ ${f.data.stars}`))),
      h('div', { class: 'factions' },
        h('button', { class: 'gold', on: { click: () => compare(f) } }, 'Comparar'),
        h('button', { class: 'round', 'aria-label': `Actualizar el tesoro de ${f.nick} con su QR`, svg: ICON.camera, on: { click: () => scan(f) } }),
        h('button', { class: 'round', 'aria-label': `Quitar a ${f.nick}`, on: { click: async () => { if (await ask(`¿Quitar a ${f.nick} de tus amigos?`, 'Quitar')) { save.friends.splice(i, 1); persist(); drawList(); } } } }, '✕')))));
    if (!save.friends.length) list.append(h('p', { class: 'muted', style: 'margin:0' }, 'Aún no has añadido amigos.'));
  };
  drawList();
  const nick = h('input', { placeholder: 'Nombre de tu amigo/a', maxlength: 14, 'aria-label': 'Nombre de tu amigo o amiga' });
  const inp = h('input', { placeholder: 'XXXXX-XXXXX-XXXXX', maxlength: 17, 'aria-label': 'Código del tesoro de tu amigo', style: 'text-transform:uppercase;letter-spacing:1px;text-align:center;padding-left:8px;padding-right:8px', autocapitalize: 'characters', autocomplete: 'off' });
  inp.addEventListener('paste', e => {
    const txt = e.clipboardData?.getData('text') || '', r = findFriend(txt), c = !r && otherCourse(txt);
    if (r) { e.preventDefault(); inp.value = r.code; if (r.nick && !nick.value) nick.value = r.nick; }
    else if (c) { e.preventDefault(); say(false, `Ese tesoro es de la app de ${c}º. Solo puedes añadir amigos de tu mismo curso.`); sfx('ko'); }
  });
  const add = () => {
    const r = findFriend(inp.value);
    if (!r) { say(false, 'Ese código no es correcto. Revisa las letras y números.'); sfx('ko'); return; }
    store(r, nick.value.trim()); inp.value = ''; nick.value = '';
  };
  const qr = qrcode(0, 'M'); qr.addData(qrText()); qr.make();
  return h('div', { class: 'card', style: 'display:grid;gap:12px' },
    h('h2', {}, '🤝 Compara tu tesoro con amigos'),
    h('p', { style: 'margin:0' }, 'Manda tu código por WhatsApp o enseña tu QR para que tu amigo o amiga te añada. Para ver cómo va su tesoro, escanea otra vez su QR o pídele su código nuevo.'),
    h('div', { class: 'qrbox', svg: qrSvg(qr), role: 'img', 'aria-label': 'Tu QR del tesoro' }),
    h('div', { class: 'row', style: 'justify-content:center' }, h('span', { class: 'code', 'aria-label': `Tu código: ${code.split('').join(' ')}` }, code)),
    h('button', { class: 'gold big-btn', on: { click: shareMyCode } }, h('span', { class: 'ic', svg: ICON.share }), 'Compartir mi código por WhatsApp'),
    h('h3', { style: 'margin:6px 0 0' }, 'Añadir un amigo'),
    h('button', { class: 'pri big-btn', on: { click: () => scan() } }, h('span', { class: 'ic', svg: ICON.camera }), 'Escanear su QR'),
    h('div', { class: 'addcode' },
      h('b', {}, '🔑 Añadir con código'),
      h('div', { style: 'display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))' }, inp, nick),
      h('button', { class: 'gold big-btn', on: { click: add } }, 'Añadir amigo ＋')),
    msg, list);
}

function compare(f) {
  const me = mySummary(), fr = f.data;
  const row = (label, a, b) => h('div', { class: 'statrow' }, h('span', { class: a > b ? 'win' : '' }, String(a)), h('span', {}, label), h('span', { class: b > a ? 'win' : '' }, String(b)));
  const card = h('div', { class: 'card' },
    h('h2', {}, '⚔️ Duelo de tesoros'),
    h('div', { class: 'vs' },
      h('div', { class: 'who' }, h('span', { svg: avatarSvg(me.avatar) }), h('b', {}, save.profile.name)),
      h('b', { style: 'font-size:28px' }, 'VS'),
      h('div', { class: 'who' }, h('span', { svg: avatarSvg(fr.avatar) }), h('b', {}, f.nick))),
    h('div', { style: 'width:100%' }, row(`${T.coinEmoji} ${T.coin[0].toUpperCase() + T.coin.slice(1)}`, me.value, fr.value), row('🏆 Trofeos', me.trophies, fr.trophies), row('★ Estrellas', me.stars, fr.stars), row('🎖️ Medallas', me.medals.length, fr.medals.length)),
    h('p', {}, me.value > fr.value ? '¡Tu tesoro es más grande! Sigue así.' : me.value < fr.value ? `¡El tesoro de ${f.nick} es más grande! ¿Le alcanzas?` : `¡Empate! Sois igual de ${T.goodPlayers}.`),
    h('button', { class: 'pri', on: { click: () => modal.remove() } }, 'Cerrar'));
  const modal = h('div', { class: 'modal', on: { click: e => { if (e.target === modal) modal.remove(); } } }, card);
  document.body.append(modal);
}

// ---------- Onboarding ----------
function onboarding(step = 0) {
  const s = screen('onb');
  const steps = h('div', { class: 'steps' }, ...[0, 1, 2, 3].map(i => h('span', { class: i <= step ? 'on' : '' })));
  const draft = onboarding.draft ||= { name: '', title: T.titleDefault, avatar: avatarCfg({}), mascot: { id: T.firstMascot, name: '' } };
  const wrap = h('div', { class: 'onb' }, steps);
  if (step === 0) {
    const m = h('div', { class: 'hero-m float' }, h('div', { class: 'mascot hop', svg: mascotSvg(T.firstMascot) }));
    wrap.append(h('div', { class: 'logo' }, h('small', {}, 'Te damos la bienvenida a'), h('b', {}, 'La Búsqueda del Tesoro'), h('span', { class: 'logo-sub' }, T.curso)),
      h('div', { class: 'card' }, m,
        h('p', { class: 'bubble', style: 'font-size:22px' }, T.say.welcome),
        // El navegador no deja sonar nada hasta el primer toque: el altavoz permite escucharlo
        h('button', { class: 'spk', style: 'justify-self:center', 'aria-label': 'Escuchar', svg: SPEAKER_SVG, on: { click: () => speak(T.say.welcome, 'es', true) } }),
        h('button', { class: 'pri big-btn', on: { click: () => { sfx('tap'); onboarding(1); } } }, ico(T.startIco), '¡Empezar la aventura!')));
    s.append(wrap);
    setTimeout(() => speak(T.say.welcome), 400);
    return;
  }
  if (step === 1) {
    const inp = h('input', { value: draft.name, maxlength: 14, placeholder: 'Tu nombre o apodo', 'aria-label': 'Tu nombre o apodo', autocomplete: 'off' });
    const go = h('button', { class: 'pri big-btn', disabled: !draft.name, on: { click: () => { draft.name = inp.value.trim(); sfx('tap'); onboarding(2); } } }, 'Siguiente ›');
    inp.addEventListener('input', () => { go.disabled = !inp.value.trim(); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && inp.value.trim()) go.click(); });
    const titles = h('div', { class: 'choice' });
    const drawT = () => titles.replaceChildren(...T.titles.map(t => h('button', { class: draft.title === t ? 'on' : '', on: { click: () => { draft.title = t; sfx('tap'); drawT(); } } }, t)));
    drawT();
    wrap.append(h('h1', {}, '¿Cómo te llamas?'), h('div', { class: 'card' }, h('p', { style: 'margin:0' }, `Escribe tu nombre o tu ${T.avatarDe}:`), inp, h('p', { style: 'margin:0' }, '¿Cómo quieres que te llamemos?'), titles,
      h('div', { class: 'row' }, h('button', { on: { click: () => onboarding(0) } }, '‹ Atrás'), go)));
    s.append(wrap);
    setTimeout(() => { inp.focus(); speak(T.say.askName); }, 300);
    return;
  }
  if (step === 2) {
    wrap.append(h('h1', {}, `¡Elige tu ${T.avatar}!`));
    const card = h('div', { class: 'card' });
    card.append(avatarEditorBody(draft.avatar), h('div', { class: 'row' }, h('button', { on: { click: () => onboarding(1) } }, '‹ Atrás'), h('button', { class: 'pri big-btn', on: { click: () => { sfx('tap'); onboarding(3); } } }, '¡Me encanta! ›')));
    wrap.append(card); s.append(wrap);
    speak(T.say.chooseAvatar);
    return;
  }
  if (step === 3) {
    const card = h('div', { class: 'card' });
    card.append(mascotChooser(draft.mascot), h('div', { class: 'row' }, h('button', { on: { click: () => onboarding(2) } }, '‹ Atrás'),
      h('button', { class: 'pri big-btn', on: { click: () => {
        save.profile = { name: draft.name, title: draft.title, avatar: draft.avatar, mascot: { id: draft.mascot.id, name: draft.mascot.name.trim() || mascot(draft.mascot.id).name } };
        persist(true); onboarding.draft = null; sfx('medal'); confetti(200);
        home();
        setTimeout(() => tutorial(), 700);
      } } }, T.go)));
    wrap.append(h('h1', {}, 'Elige tu compañero de viaje'), card); s.append(wrap);
    speak('Elige tu compañero de viaje. Puedes ponerle el nombre que quieras.');
  }
}

// ---------- Elegir pirata ----------
const TABS = [['pirate', T.Avatar, 'pirates'], ['frame', 'Marco', 'frames'], ['pet', 'Compañero', 'pets']];

function avatarEditorBody(cfg) {
  Object.assign(cfg, avatarCfg(cfg));
  let tab = 'pirate';
  const preview = h('div', { class: 'preview' });
  const tabs = h('div', { class: 'tabs', role: 'tablist' });
  const panel = h('div', {});
  const draw = () => {
    preview.innerHTML = pirateFull(cfg);
    preview.append(h('span', { class: 'mini', svg: avatarSvg(cfg, { pet: false }) }));
    tabs.replaceChildren(...TABS.map(([k, name]) => h('button', { class: tab === k ? 'on' : '', role: 'tab', 'aria-selected': tab === k, on: { click: () => { tab = k; sfx('tap'); draw(); } } }, name)));
    const [key, , list] = TABS.find(t => t[0] === tab);
    panel.replaceChildren(h('div', { class: 'opts-grid ' + key }, ...C.avatar[list].map((it, i) => {
      const lock = lockReason(it);
      const look = key === 'pirate' ? avatarSvg({ ...cfg, pirate: it.id, frame: 'ninguno' }, { pet: false })
        : key === 'frame' ? avatarSvg({ ...cfg, frame: it.id }, { pet: false })
        : it.img ? `<img src="${it.img}" alt="" draggable="false">` : '<span class="none">🚫</span>';
      const label = key === 'pirate' ? `${T.Avatar} ${i + 1}` : it.name;
      return h('button', { class: (cfg[key] === it.id ? 'on ' : '') + (lock ? 'locked' : ''), 'aria-label': label + (lock ? `, bloqueado: ${lock}` : ''), on: { click: () => {
        if (lock) { sfx('ko'); speak(`Este premio se consigue así: ${lock}.`, 'es', true); return; }
        cfg[key] = it.id; sfx('tap'); draw();
      } } }, h('span', { class: 'look', svg: look }), key === 'pirate' ? null : h('span', {}, it.name), lock ? h('span', { class: 'lk' }, `🔒 ${lock}`) : null);
    })));
  };
  draw();
  const rnd = h('button', { class: 'gold', on: { click: () => {
    for (const [k, , list] of TABS) { const ok = C.avatar[list].filter(x => !lockReason(x)); cfg[k] = ok[rand(0, ok.length - 1)].id; }
    sfx('unlock'); draw();
  } } }, '🎲 Sorpréndeme');
  return h('div', { class: 'avedit' }, h('div', { style: 'display:grid;gap:10px' }, preview, rnd), h('div', {}, tabs, panel));
}

function avatarEditor(back) {
  const s = screen('avatar');
  const cfg = avatarCfg(save.profile.avatar);
  s.append(h('div', { class: 'onb' }, h('h1', {}, `Tu ${T.avatar}`),
    h('div', { class: 'card' }, avatarEditorBody(cfg),
      h('div', { class: 'row' }, h('button', { on: { click: back } }, 'Cancelar'),
        h('button', { class: 'pri big-btn', on: { click: () => { save.profile.avatar = cfg; persist(); sfx('ok'); back(); } } }, 'Guardar ✓')))));
}

function mascotChooser(sel) {
  const grid = h('div', { class: 'mascots' });
  const name = h('input', { value: sel.name || '', maxlength: 14, placeholder: mascot(sel.id).name, 'aria-label': 'Nombre de tu mascota' });
  name.addEventListener('input', () => { sel.name = name.value; });
  const draw = () => {
    grid.replaceChildren(...C.mascots.map(m => h('button', { class: sel.id === m.id ? 'on' : '', 'aria-label': `${m.species}, ${m.name}`, on: { click: () => {
      sel.id = m.id; if (!sel.custom) { sel.name = ''; name.value = ''; } name.placeholder = m.name; sfx('tap'); draw();
      speak(`¡Hola! Soy ${m.name}, ${artOf(m)} ${m.species}.`);
    } } }, h('span', { svg: mascotSvg(m.id) }), h('b', {}, m.name), h('small', { class: 'muted' }, m.species))));
  };
  name.addEventListener('input', () => { sel.custom = !!name.value; });
  draw();
  return h('div', { style: 'display:grid;gap:12px;width:100%;justify-items:center' }, grid, h('p', { style: 'margin:0' }, 'Ponle un nombre (o deja el suyo):'), name);
}

// ---------- Zona de padres ----------
const pinHash = pin => hash(`tesoro-pin|${pin}`);

/** Teclado de PIN de 4 cifras */
function pinPad({ title, text, onPin, footer = [], onCancel }) {
  let val = '';
  const dots = h('div', { class: 'pindots', 'aria-live': 'polite' });
  const msg = h('p', { class: 'tip bad', hidden: true });
  const drawDots = () => dots.replaceChildren(...[0, 1, 2, 3].map(i => h('span', { class: i < val.length ? 'on' : '' })));
  const api = {
    error(t) { msg.textContent = t; msg.hidden = false; val = ''; drawDots(); sfx('ko'); dots.classList.remove('shake'); void dots.offsetWidth; dots.classList.add('shake'); },
    close() { modal.remove(); }
  };
  const press = d => { if (val.length >= 4) return; val += d; sfx('tap'); msg.hidden = true; drawDots(); if (val.length === 4) { const v = val; setTimeout(() => onPin(v, api), 150); } };
  const pad = h('div', { class: 'pad pinpad' },
    ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => h('button', { on: { click: () => press(String(n)) } }, String(n))),
    h('button', { 'aria-label': 'Borrar', on: { click: () => { val = val.slice(0, -1); drawDots(); } } }, '⌫'),
    h('button', { on: { click: () => press('0') } }, '0'),
    h('button', { 'aria-label': 'Cancelar', on: { click: () => { modal.remove(); onCancel?.(); } } }, '✕'));
  const card = h('div', { class: 'card' }, h('h2', {}, title), text ? h('p', { style: 'margin:0' }, text) : null, dots, msg, pad, ...footer);
  const modal = h('div', { class: 'modal' }, card);
  drawDots();
  document.body.append(modal);
  return api;
}

/** Reto de multiplicar (entrada sin PIN o PIN olvidado) */
function mathGate(onOk, hard = false, title = '👨‍👩‍👧 Zona de padres') {
  const a = hard ? rand(12, 19) : rand(3, 9), b = hard ? rand(6, 9) : rand(4, 9);
  const inp = h('input', { inputmode: 'numeric', 'aria-label': 'Respuesta', style: 'text-align:center;max-width:200px' });
  const msg = h('p', { class: 'tip bad', hidden: true }, 'Respuesta incorrecta.');
  const ok = () => { if (Number(inp.value) === a * b) { modal.remove(); onOk(); } else { msg.hidden = false; inp.value = ''; sfx('ko'); } };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
  const card = h('div', { class: 'card' }, h('h2', {}, title), h('p', { style: 'margin:0' }, hard ? 'Para quitar el PIN, resuelve esta operación:' : 'Para entrar, resuelve esta operación:'), h('div', { class: 'show' }, `${a} × ${b} = ?`), inp, msg,
    h('div', { class: 'erow' }, h('button', { on: { click: () => modal.remove() } }, 'Cancelar'), h('button', { class: 'pri', on: { click: ok } }, 'Entrar')));
  const modal = h('div', { class: 'modal' }, card);
  document.body.append(modal);
  setTimeout(() => inp.focus(), 100);
}

function parentsGate(onOk = parents) {
  const pin = save.settings.pin;
  if (!pin) return mathGate(onOk);
  let tries = 0;
  const forgot = h('button', { class: 'linkbtn', on: { click: () => { api.close(); mathGate(() => { save.settings.pin = null; persist(); onOk(); setTimeout(() => ask('Se ha quitado el PIN. Puedes crear uno nuevo en Ajustes → PIN de padres.', 'Entendido', 'Cerrar'), 300); }, true, '¿Has olvidado el PIN?'); } } }, 'He olvidado el PIN');
  const api = pinPad({
    title: '👨‍👩‍👧 Zona de padres', text: 'Escribe el PIN de padres', footer: [forgot],
    onPin: (v, p) => { if (pinHash(v) === pin) { p.close(); onOk(); } else { tries++; p.error(tries >= 3 ? 'PIN incorrecto. Si no lo recuerdas, pulsa «He olvidado el PIN».' : 'PIN incorrecto. Prueba otra vez.'); } }
  });
}

function setPin(done) {
  pinPad({
    title: '🔒 Nuevo PIN de padres', text: 'Elige 4 cifras que tu hijo o hija no conozca.',
    onPin: (first, p1) => {
      p1.close();
      pinPad({
        title: '🔒 Repite el PIN', text: 'Escríbelo otra vez para confirmarlo.',
        onPin: (second, p2) => {
          if (second !== first) { p2.close(); ask('Los dos PIN no coinciden. Vuelve a intentarlo.', 'Vale', 'Cerrar').then(() => setPin(done)); return; }
          save.settings.pin = pinHash(first); persist(); p2.close(); sfx('unlock'); done?.();
        }
      });
    }
  });
}

function seg(options, value, onPick, fill = false) {
  const box = h('div', { class: 'seg' + (fill ? ' fill' : '') });
  const draw = v => box.replaceChildren(...options.map(([val, label]) => h('button', { class: v === val ? 'on' : '', on: { click: () => { onPick(val); sfx('tap'); draw(val); } } }, label)));
  draw(value);
  return box;
}

// Límite diario: deslizador de 0 (sin límite) a 60 minutos, de 5 en 5
function limitSlider(value, onPick) {
  const txt = v => v ? `${v} minutos al día` : 'Sin límite';
  const out = h('b', { class: 'range-val' }, txt(value));
  const input = h('input', { type: 'range', min: 0, max: 60, step: 5, value, 'aria-label': 'Límite de juego diario' });
  const paint = () => { input.style.setProperty('--p', `${input.value / 60 * 100}%`); out.textContent = txt(+input.value); };
  input.addEventListener('input', paint);
  input.addEventListener('change', () => { onPick(+input.value); sfx('tap'); });
  paint();
  return h('div', { class: 'range' }, out, input, h('div', { class: 'range-ends' }, h('span', {}, 'Sin límite'), h('span', {}, '60 min')));
}

function parents() {
  const s = screen('parents');
  const set = save.settings;
  const wrap = h('div', { class: 'wrap', style: 'display:grid;gap:14px' },
    h('div', { class: 'ihead' }, backBtn('Volver al mapa', home), h('h1', {}, 'Zona de padres')));

  // Progreso
  const prog = h('div', { class: 'card' }, h('h2', { style: 'margin-bottom:8px' }, '📊 Progreso'));
  const g = globalStats(save.progress);
  const acc = save.stats.answered ? Math.round(save.stats.correct / save.stats.answered * 100) : 0;
  const days = Object.entries(save.stats.playtime).sort().slice(-7);
  prog.append(h('p', {}, `Mapa conquistado: ${g.pct}% (${g.won} de ${g.total} niveles) · ★ ${g.stars} · Aciertos totales: ${acc}% de ${save.stats.answered} respuestas · Hoy: ${playedTodayMin()} min`));
  for (const isl of C.islands) {
    const st = islandStats(isl, save.progress);
    prog.append(h('div', { class: 'stat-isle' }, h('div', { class: 'row' }, h('b', { class: 'grow' }, `${isl.emoji} ${isl.name}`), h('span', {}, `${st.won}/${st.total} · ★ ${st.stars}/${st.maxStars}`)), h('div', { class: 'meter' }, h('i', { style: `width:${st.pct}%` }))));
  }
  const misses = Object.entries(save.stats.misses).sort((a, b) => b[1] - a[1]).slice(0, 5).filter(([id]) => C.levels[id]);
  if (misses.length) prog.append(h('h3', { style: 'margin-top:12px' }, 'Donde más se equivoca'), h('ul', {}, ...misses.map(([id, n]) => h('li', {}, `${C.byId[C.levels[id].island].short} · ${C.levels[id].title}: ${n} fallos`))));
  if (days.length) prog.append(h('h3', { style: 'margin-top:12px' }, 'Tiempo de juego (últimos días)'), h('p', {}, days.map(([d, sec]) => `${d.slice(8)}/${d.slice(5, 7)}: ${Math.round(sec / 60)} min`).join(' · ')));
  wrap.append(prog);

  // Ajustes
  const S = (label, ctrl, stack = false) => h('div', { class: 'line' + (stack ? ' stack' : '') + (stack === 'center' ? ' center' : '') }, h('span', {}, label), ctrl);
  const field = (input, onSave) => h('div', { class: 'field' }, input, h('button', { class: 'gold', on: { click: () => { onSave(); sfx('ok'); input.blur(); } } }, ico('check'), 'Guardar'));
  const setting = (k, v) => { set[k] = v; persist(); };
  wrap.append(h('div', { class: 'card set' }, h('h2', {}, '🔧 Ajustes'),
    T.sinVoz ? '' : S('Voz que lee en alto', seg([[true, 'Sí'], [false, 'No']], set.voice, v => { setting('voice', v); if (!v) stop(); })),
    T.sinVoz ? '' : S('Velocidad de la voz', seg([[0.8, 'Lenta'], [1, 'Normal'], [1.15, 'Rápida']], set.rate, v => { setting('rate', v); speak('Así sonará la voz.', 'es', true); }, true), true),
    T.habla ? S('Letra de los textos', seg([[false, 'Minúsculas'], [true, 'TODO MAYÚSCULAS']], !!set.mayus, v => { setting('mayus', v); applyTheme(); }, true), true) : '',
    S('Efectos de sonido', seg([[true, 'Sí'], [false, 'No']], set.sfx, v => setting('sfx', v))),
    S('Música de fondo', seg([[true, 'Sí'], [false, 'No']], set.music, v => { setting('music', v); music(v); })),
    S('Colores', seg([['light', 'Claro'], ['soft', 'Suave'], ['dark', 'Oscuro'], ['system', 'Como el móvil']], set.theme, v => { setting('theme', v); applyTheme(); }, true), true),
    S('Límite de juego diario', limitSlider(set.limit, v => setting('limit', v)), true),
    S('PIN de padres', save.settings.pin
      ? h('div', { class: 'seg' }, h('button', { on: { click: () => setPin(parents) } }, 'Cambiar PIN'), h('button', { on: { click: async () => { if (await ask('¿Quitar el PIN? Para entrar se pedirá una multiplicación.', 'Quitar PIN')) { save.settings.pin = null; persist(); parents(); } } } }, 'Quitar'))
      : h('button', { class: 'gold', on: { click: () => setPin(parents) } }, '🔒 Crear PIN'), 'center')));

  // Perfil
  const name = h('input', { value: save.profile.name, maxlength: 14, 'aria-label': 'Nombre' });
  const mname = h('input', { value: save.profile.mascot.name, maxlength: 14, 'aria-label': 'Nombre de la mascota' });
  wrap.append(h('div', { class: 'card set' }, h('h2', {}, `${T.profileEmoji} Perfil`),
    S('Nombre', field(name, () => { if (name.value.trim()) { save.profile.name = name.value.trim(); persist(); } }), true),
    S('Tratamiento', seg(T.titles.map(t => [t, t]), save.profile.title, v => { save.profile.title = v; persist(); }, true), true),
    S(T.Avatar, h('button', { class: 'gold', on: { click: () => avatarEditor(parents) } }, `Editar ${T.avatar}`), 'center'),
    S('Mascota', h('button', { class: 'gold', on: { click: mascotScreen } }, 'Cambiar mascota'), 'center'),
    S('Nombre de la mascota', field(mname, () => { save.profile.mascot.name = mname.value.trim() || mascot().name; mname.value = save.profile.mascot.name; persist(); }), true)));

  // Datos
  wrap.append(h('div', { class: 'card set' }, h('h2', {}, '💾 Datos'),
    h('p', { style: 'margin:0' }, `Todo se guarda solo en este dispositivo; haz una copia de seguridad de vez en cuando. Versión del contenido: ${C.manifest.contentVersion} · ${g.total} niveles.`),
    S('Copia de seguridad (para guardarla o pasarla a otro móvil)', h('div', { class: 'seg' },
      h('button', { class: 'gold', on: { click: exportBackup } }, '💾 Exportar'),
      h('button', { on: { click: importBackup } }, '📥 Importar copia')), 'center'),
    S(`Borrar el progreso (mantiene nombre y ${T.avatar})`, h('button', { class: 'pri', on: { click: async () => {
      if (await ask('¿Seguro? Se borrarán estrellas, trofeos, medallas y amigos.', 'Sí, borrar') && await ask('Última confirmación: esto no se puede deshacer.', 'Borrar progreso')) { resetAll(true); ponAlDia(); sfx('ko'); home(); }
    } } }, 'Borrar progreso'), 'center'),
    S('Empezar desde cero (nuevo jugador)', h('button', { on: { click: async () => {
      if (await ask(`¿Seguro? Se borrará todo, también el nombre y el ${T.avatar}.`, 'Sí, borrar') && await ask('Última confirmación: esto no se puede deshacer.', 'Borrar todo')) { resetAll(false); ponAlDia(); onboarding(0); }
    } } }, 'Borrar todo'), 'center')));
  wrap.append(h('div', { class: 'card' }, creditsBody(true)));
  if (!save.settings.pin) wrap.children[0].after(h('p', { class: 'tip', style: 'margin:0' }, '💡 Consejo: crea un PIN de padres en Ajustes para que solo vosotros podáis entrar aquí.'));
  s.append(wrap);
}

function mascotScreen() {
  const s = screen('mascot');
  const sel = { id: save.profile.mascot.id, name: save.profile.mascot.name, custom: true };
  s.append(h('div', { class: 'onb' }, h('h1', {}, 'Tu compañero de viaje'), h('div', { class: 'card' }, mascotChooser(sel),
    h('div', { class: 'row' }, h('button', { on: { click: parents } }, 'Cancelar'), h('button', { class: 'pri big-btn', on: { click: () => {
      save.profile.mascot = { id: sel.id, name: sel.name?.trim() || mascot(sel.id).name }; persist(); sfx('ok'); parents();
    } } }, 'Guardar ✓')))));
}

// ---------- Cómo se juega (tutorial para niños) ----------
function tutorial() {
  const L = C.manifest.map.layouts.vertical || Object.values(C.manifest.map.layouts)[0];
  const isl = C.islands[0];
  const node = (cls, emoji, extra) => h('div', { class: 'tnode' }, extra, h('span', { class: 'lv ' + cls }, h('span', { class: 'ico' }, emoji),
    cls.includes('won') ? h('span', { class: 'flag', svg: `<svg viewBox="0 0 42 52"><path d="M5 50V4" stroke="#4a2a12" stroke-width="4.5" stroke-linecap="round"/><path class="flagw" d="M7 4H38L30 13L38 22H7Z" fill="${isl?.color || '#e8452f'}" stroke="#4a2a12" stroke-width="2"/></svg>` }) : null));
  const steps = [
    { text: `¡Hola, ${titleOf()} ${save.profile.name}! Soy ${mascotName()}. Te enseño a jugar. ¡Es muy fácil!`, say: '¡Hola! Te voy a enseñar a jugar. ¡Es muy fácil!',
      art: () => h('div', { class: 'tart tmascot' }, h('div', { class: 'mascot hop', svg: mascotSvg() })) },
    { text: T.say.tutoMap,
      art: () => h('div', { class: 'tart tmap', style: `background-image:url(${L.image})` }, h('img', { class: 'tship', src: shipImg(), alt: '' }), h('span', { class: 'tfinger' }, '👆')) },
    { text: T.say.tutoPath,
      art: () => h('div', { class: 'tart tpath', style: isl?.bg ? `background-image:url(${isl.bg})` : '' }, node('won', '🍌'), node('won', '🐉'), node('next', '🧀', h('span', { class: 'here-tag' }, '¡Aquí!'))) },
    { text: T.say.tutoPregunta || 'Lee la pregunta y toca la respuesta correcta. ¡Tómate tu tiempo!',
      art: () => h('div', { class: 'tart tq' }, h('div', { class: 'row', style: 'justify-content:center' }, h('b', { class: 'tqq' }, '¿Cuánto es 2 + 3?')),
        h('div', { class: 'opts' }, h('span', { class: 'op' }, '4'), h('span', { class: 'op ok pulse-me' }, '5'), h('span', { class: 'op' }, '6'))) },
    { text: 'Si aciertas, ganas estrellas y plantas tu bandera. Si fallas, ¡no pasa nada! Prueba otra vez.',
      art: () => h('div', { class: 'tart tstars' }, h('div', { class: 'bigstars' }, h('span', {}, '★'), h('span', {}, '★'), h('span', {}, '★')), node('won', T.flagEmoji)) },
    { text: 'Cada reto ganado te da una pieza del tesoro. ¡Llena tu cofre y compáralo con tus amigos!',
      art: () => h('div', { class: 'tart ttreasure' }, h('span', { class: 'big float', svg: ICON.chest }), h('span', { class: 'tcoins' }, T.coinsArt)) }
  ];
  let i = 0;
  const card = h('div', { class: 'card tuto', role: 'dialog', 'aria-label': 'Cómo se juega' });
  const modal = h('div', { class: 'modal' }, card);
  const close = () => { stop(); modal.remove(); if (!save.tutorialSeen) { save.tutorialSeen = true; persist(); } if (invitacion) { openFriendLink(invitacion); invitacion = null; } };
  const draw = () => {
    const st = steps[i], last = i === steps.length - 1;
    card.replaceChildren(
      h('button', { class: 'tskip', on: { click: () => { sfx('tap'); close(); } } }, 'Saltar'),
      st.art(),
      h('div', { class: 'tsay' },
        h('div', { class: 'mascot tmini', svg: mascotSvg() }),
        h('p', { class: 'bubble' }, st.text),
        h('button', { class: 'spk', 'aria-label': 'Escuchar', svg: SPEAKER_SVG, on: { click: () => speak(st.say || st.text, 'es', true) } })),
      h('div', { class: 'steps' }, ...steps.map((_, k) => h('span', { class: k <= i ? 'on' : '' }))),
      h('div', { class: 'erow' },
        i > 0 ? h('button', { 'aria-label': 'Anterior', on: { click: () => { sfx('tap'); i--; draw(); } } }, '‹ Atrás') : null,
        h('button', { class: 'pri big-btn', on: { click: () => { sfx(last ? 'unlock' : 'tap'); if (last) { close(); confetti(120); speak(phrase('hello')); } else { i++; draw(); } } } }, last ? T.play : 'Siguiente ›')));
    speak(st.say || st.text);
  };
  document.body.append(modal);
  draw();
}

// ---------- Créditos ----------
// Correo de opinión ya preparado, igual que el de la web (tools/portada.mjs › opinar). El curso sale de la ficha.
const CORREO = 'labusquedadeltesoro.primaria@gmail.com';
function correoOpinion() {
  const n = T.curso.split(' ')[0];
  const cuerpo = `Curso: ${n}\nSoy (madre, padre, profe...): \n\nMi opinión:\n\n\n¿Podemos publicarla en la web? (sí / no): \n¿Cómo quieres firmar? (por ejemplo, «Madre de una niña de ${n}»): `;
  return `mailto:${CORREO}?subject=${encodeURIComponent('Mi opinión de La Búsqueda del Tesoro')}&body=${encodeURIComponent(cuerpo.replace(/\n/g, '\r\n'))}`;
}
function creditsBody(inParents = false) {
  const url = C.manifest.donate?.paypal;
  return h('div', { class: 'credits' },
    h('span', { class: 'heart', svg: ICON.heart }),
    h('h2', {}, 'Créditos'),
    h('p', { style: 'margin:0;font-size:20px' }, 'App desarrollada por ', h('b', {}, 'Nacho Rodríguez'), ', alias ', h('b', {}, '«el papá de Aitana»'), '.'),
    h('p', { class: 'small muted', style: 'margin:0' }, T.curriculum),
    h('p', { class: 'small muted', style: 'margin:0' }, 'Tipografías Fredoka y Nunito (SIL Open Font License). Hecha con Capacitor.'),
    // Los correos los escribe un adulto: fuera de la zona de padres piden antes el control de adultos
    h('div', { class: 'correos' }, ...[
      ['💬 Contar mi opinión', correoOpinion()],
      ['✉️ Escribir un correo', `mailto:${CORREO}?subject=${encodeURIComponent('La Búsqueda del Tesoro')}`]
    ].map(([texto, url]) => h('button', { class: 'gold', on: { click: () => {
      const go = () => { location.href = url; };
      if (inParents) go(); else parentsGate(go);
    } } }, texto))),
    // Donativo: fuera de la zona de padres pide antes el control de adultos (norma de Google Play para apps infantiles)
    h('div', { class: 'donate' },
      h('p', { style: 'margin:0' }, '¿Os gusta la app? Podéis apoyar su desarrollo con un donativo.'),
      h('button', { class: 'paypal', 'aria-label': 'Donar con PayPal', on: { click: () => {
        const go = () => url ? window.open(url, '_blank') : ask('Todavía no se ha configurado el enlace de PayPal (manifest.json → donate.paypal).', 'Vale');
        if (inParents) go(); else parentsGate(go);
      } } }, h('b', {}, 'Pay'), h('b', { class: 'pal' }, 'Pal'), ' · Donar')),
    h('p', { class: 'small muted', style: 'margin:0' }, `Versión ${C.manifest.appVersion} · Contenido ${C.manifest.contentVersion}`));
}
function credits() {
  const card = h('div', { class: 'card' }, creditsBody(), h('button', { class: 'pri', on: { click: () => modal.remove() } }, T.closeCredits));
  const modal = h('div', { class: 'modal', on: { click: e => { if (e.target === modal) modal.remove(); } } }, card);
  document.body.append(modal);
}

// ---------- Límite de tiempo ----------
function restScreen() {
  const s = screen('rest');
  s.append(h('div', { class: 'rest' }, h('div', { class: 'card center', style: 'display:grid;gap:14px;max-width:520px' },
    h('div', { class: 'mascot', style: 'width:150px;height:170px', svg: mascotSvg() }),
    h('h2', {}, '¡Hora de descansar!'),
    h('p', {}, `${mascotName()} dice: ${phrase('rest')} Has jugado ${playedTodayMin()} minutos hoy.`),
    h('button', { on: { click: () => parentsGate(() => { restUnlockedUntil = Date.now() + 15 * 60000; home(); }) } }, '👨‍👩‍👧 Padres: 15 minutos más'))));
  speak(phrase('rest'));
}
function limitReached() {
  return save.settings.limit > 0 && playedTodayMin() >= save.settings.limit && Date.now() > restUnlockedUntil;
}

// ---------- Arranque ----------
async function boot() {
  await load();
  try { await loadContent(); }
  catch (e) { app.replaceChildren(h('div', { class: 'rest' }, h('div', { class: 'card' }, h('h2', {}, 'No se pudo cargar el contenido'), h('p', {}, String(e))))); return; }
  await loadClips();
  ponAlDia();
  if (save.contentVersion !== C.manifest.contentVersion) { save.contentVersion = C.manifest.contentVersion; persist(); }
  applyTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  if (!save.profile) onboarding(0);
  else if (limitReached()) restScreen();
  else { home(); setTimeout(() => save.tutorialSeen ? speak(phrase('hello')) : tutorial(), 700); }
  // Música: los navegadores exigen un toque antes de sonar
  // En pantallas táctiles el primer toque válido es al levantar el dedo: se reintenta hasta que suene
  const startMusic = () => {
    if (audioRunning() || !save.settings.music) return ['pointerup', 'touchend', 'click', 'keydown'].forEach(ev => removeEventListener(ev, startMusic, true));
    music();
  };
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(ev => addEventListener(ev, startMusic, true));
  setInterval(() => {
    if (document.hidden || !save.profile || currentName === 'rest' || currentName === 'parents') return;
    tickPlaytime(30);
    if (limitReached() && currentName !== 'play') restScreen();
  }, 30000);
  native.app?.addListener('appUrlOpen', e => openFriendLink(e.url));
  native.app?.getLaunchUrl?.().then(e => e?.url && setTimeout(() => openFriendLink(e.url), 1200)).catch(() => {});
  if (location.hash.includes(QR_TAG)) { const h = location.hash; history.replaceState(null, '', location.pathname); setTimeout(() => openFriendLink('amigo' + h), 1200); }
  native.app?.addListener('backButton', () => {
    const modal = document.querySelector('.modal');
    if (modal) return modal.remove();
    if (currentName === 'home' || currentName === 'onb' || currentName === 'rest') return native.app.minimizeApp?.();
    if (currentName === 'play') { const l = document.querySelector('.screen:not(.out) .bar .backbtn'); return l?.click(); }
    home();
  });
}
boot();
