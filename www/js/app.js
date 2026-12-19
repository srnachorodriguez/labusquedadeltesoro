// El tesoro pirata · pantallas y navegación
import { h, $, starsEl, rand, today, SPEAKER_SVG } from './util.js';
import { C, loadContent, islandStats, globalStats, isUnlocked, zoneOf } from './content.js';
import { save, load, persist, resetAll, tickPlaytime, playedTodayMin } from './store.js';
import { speak, stop, sfx, music, loadClips, langStatus, openTtsInstall } from './audio.js';
import { native } from './platform.js';
import { renderMap } from './map.js';
import { playLevel } from './game.js';
import { avatarSvg, lockReason, mascotSvg, mascot, mascotName, phrase, trophiesCount } from './avatar.js';
import { encode, decode, mySummary, treasureValue } from './friends.js';
import { confetti } from './fx.js';

const app = $('#app');
let current = null, currentName = '';
let restUnlockedUntil = 0;

function screen(name) {
  stop();
  const s = h('section', { class: 'screen', 'data-screen': name });
  if (current) { const old = current; old.classList.add('out'); setTimeout(() => old.remove(), 250); }
  app.append(s); current = s; currentName = name;
  return s;
}

const nav = {
  home: () => home(),
  island: id => island(id),
  screen: () => screen('play'),
  play: lvl => playLevel(screen('play'), lvl, nav)
};

function applyTheme() {
  const t = save.settings.theme;
  const dark = t === 'system' ? matchMedia('(prefers-color-scheme: dark)').matches : t === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : t === 'soft' ? 'soft' : 'light';
}


// Diálogo de confirmación propio (más claro para niños y padres que el del sistema)
function ask(text, okLabel = 'Sí', cancelLabel = 'Cancelar') {
  return new Promise(res => {
    const close = v => { modal.remove(); res(v); };
    const card = h('div', { class: 'card' }, h('p', { style: 'font-size:20px;margin:0' }, text),
      h('div', { class: 'erow' }, h('button', { on: { click: () => close(false) } }, cancelLabel), h('button', { class: 'pri', on: { click: () => close(true) } }, okLabel)));
    const modal = h('div', { class: 'modal' }, card);
    document.body.append(modal);
  });
}

const titleOf = () => save.profile?.title || 'Capitán';

// ---------- Cabecera común ----------
function header(extra = []) {
  const g = globalStats(save.progress);
  const av = h('div', { class: 'av', svg: avatarSvg() });
  return h('header', { class: 'top' },
    h('button', { class: 'hello', 'aria-label': 'Cambiar mi pirata', on: { click: () => avatarEditor(() => home()) } }, av,
      h('div', {}, h('b', {}, `¡Hola, ${titleOf()} ${save.profile.name}!`), h('small', {}, `Con ${mascotName()} a bordo`))),
    h('span', { class: 'pill', title: 'Estrellas' }, `★ ${g.stars}`),
    h('button', { class: 'pill w', 'aria-label': 'Ver el tesoro', on: { click: treasure } }, `🏆 ${g.won}`),
    ...extra,
    h('button', { class: 'round ghost', 'aria-label': 'Zona de padres y ajustes', on: { click: () => parentsGate() } }, '⚙️'));
}

// ---------- Mapa ----------
function home() {
  const s = screen('home');
  const g = globalStats(save.progress);
  const box = h('div', { class: 'mapbox' });
  s.append(h('div', { class: 'wrap' }, header(), box,
    h('div', { class: 'conq' }, h('span', {}, '🗺️ Mapa conquistado'), h('div', { class: 'meter', role: 'progressbar', 'aria-valuenow': g.pct, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('i', { style: `width:${g.pct}%` })), h('span', {}, `${g.pct}%`)),
    h('p', { class: 'small', style: 'color:#fff;text-align:center;opacity:.85;margin:10px 0 0' }, 'Toca una isla para navegar hasta ella. ',
      h('button', { class: 'ghost', style: 'min-height:40px;font-size:15px;padding:4px 12px', on: { click: credits } }, 'Créditos'))));
  renderMap(box, id => id === 'tesoro' ? treasure() : island(id));
}

// ---------- Isla ----------
function island(id) {
  const isl = C.byId[id];
  if (!isl) return home();
  const s = screen('island');
  const st = islandStats(isl, save.progress);
  const medal = C.treasure.medals[id] || { emoji: '🏅', name: 'Medalla' };
  const firstOpen = isl.levels.find(l => isUnlocked(l, save.progress) && !save.progress[l.id]?.stars);
  const wrap = h('div', { class: 'wrap' },
    h('div', { class: 'ihead' },
      h('button', { class: 'ghost', on: { click: home } }, '‹ Mapa'),
      h('h1', {}, `${isl.emoji} ${isl.name}`),
      h('span', { class: 'pill' }, `★ ${st.stars}/${st.maxStars}`)),
    h('div', { class: 'card' },
      h('p', { style: 'margin:0 0 6px' }, isl.description || ''),
      h('div', { class: 'medalbar' },
        h('span', { class: 'med' + (save.medals[id] ? ' on' : ''), 'aria-hidden': 'true' }, medal.emoji),
        h('div', { class: 'grow' },
          h('b', {}, save.medals[id] ? `¡${medal.name} conseguida!` : `Conquista todos los niveles para ganar la ${medal.name}`),
          h('div', { class: 'meter', style: 'background:var(--soft);margin-top:6px' }, h('i', { style: `width:${st.pct}%` }))),
        h('b', {}, `🏆 ${st.won}/${st.total}`))));
  for (const z of isl.zones) {
    const lv = isl.levels.filter(l => l.zone === z.id);
    if (!lv.length) continue;
    const won = lv.filter(l => save.progress[l.id]?.stars).length;
    const trail = h('div', { class: 'trail' });
    for (const l of lv) {
      const p = save.progress[l.id];
      const open = isUnlocked(l, save.progress);
      const cls = ['lv', !open && 'lock', p?.stars && 'won', l === firstOpen && 'next'].filter(Boolean).join(' ');
      const b = h('button', { class: cls, 'aria-label': `${l.title}${open ? '' : ', bloqueado'}`, on: { click: () => {
        if (!open) { sfx('ko'); speak('Primero conquista el nivel anterior.'); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 450); return; }
        nav.play(l);
      } } },
        p?.stars ? h('span', { class: 'flag', svg: `<svg viewBox="0 0 42 52"><path d="M4 50V4" stroke="#5c3015" stroke-width="4"/><path class="flagw" d="M6 4H38L30 13L38 22H6Z" fill="${isl.color}"/></svg>` }) : null,
        p?.stars ? h('span', { class: 'trophy', title: 'Trofeo conseguido' }, '🏆') : null,
        h('span', { class: 'ico', 'aria-hidden': 'true' }, l.emoji || '⭐'),
        h('b', {}, l.title),
        l.reading ? h('small', { class: 'small muted' }, l.reading.kind === 'ficha' ? '📘 Ficha + juego' : '📜 Lectura') : null,
        starsEl(p?.stars || 0));
      trail.append(b);
    }
    wrap.append(h('section', { class: 'zone card' },
      h('h2', {}, h('span', { 'aria-hidden': 'true' }, z.emoji), z.name, h('span', { class: 'zp' }, `${won}/${lv.length}`)),
      z.description ? h('p', { class: 'small muted', style: 'margin:0 0 10px' }, z.description) : null, trail));
  }
  s.append(wrap);
  setTimeout(() => s.querySelector('.lv.next')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 400);
}

// ---------- Tesoro ----------
function treasure() {
  const s = screen('treasure');
  const value = treasureValue();
  const wrap = h('div', { class: 'wrap' },
    h('div', { class: 'ihead' }, h('button', { class: 'ghost', on: { click: home } }, '‹ Mapa'), h('h1', {}, '💰 Isla del Tesoro'), h('span', { class: 'pill' }, `🪙 ${value} doblones`)));
  // Medallas
  const medals = h('div', { class: 'medals' });
  for (const isl of C.islands) {
    const m = C.treasure.medals[isl.id]; if (!m) continue;
    medals.append(h('div', { class: 'medal' + (save.medals[isl.id] ? ' on' : '') }, h('span', { class: 'm' }, m.emoji), h('b', { class: 'small' }, m.name), h('small', { class: 'muted small' }, save.medals[isl.id] ? '¡Conseguida!' : isl.short)));
  }
  wrap.append(h('div', { class: 'card', style: 'margin-bottom:14px' }, h('h2', { style: 'margin-bottom:10px' }, '🎖️ Medallas de las islas'), medals));
  // Piezas por isla
  for (const isl of C.islands) {
    const chest = h('div', { class: 'chest' });
    for (const l of isl.levels) {
      const p = save.progress[l.id];
      const piece = p?.piece && C.treasure.pieces.find(x => x.id === p.piece);
      if (piece) chest.append(h('div', { class: `piece t${p.stars}`, title: `${piece.name} (${C.treasure.tiers[p.stars]})` }, h('span', { class: 'e' }, piece.emoji), h('small', {}, piece.name), h('small', { class: 'muted' }, `${'★'.repeat(p.stars)} · ${piece.value * p.stars} 🪙`)));
      else chest.append(h('div', { class: 'piece empty', 'aria-label': 'Pieza por descubrir' }, h('span', { class: 'e' }, '❔'), h('small', {}, l.title)));
    }
    const st = islandStats(isl, save.progress);
    wrap.append(h('div', { class: 'card', style: 'margin-bottom:14px' }, h('h2', { style: 'margin-bottom:10px' }, `${isl.emoji} Tesoro de ${isl.short} · ${st.won}/${st.total}`), chest));
  }
  // Amigos
  wrap.append(friendsCard());
  s.append(wrap);
}

function friendsCard() {
  const code = encode();
  const list = h('div', { style: 'display:grid;gap:10px;width:100%' });
  const drawList = () => {
    list.replaceChildren(...save.friends.map((f, i) => h('div', { class: 'friend' },
      h('span', { svg: avatarSvg(f.data.avatar, { bg: true }) }),
      h('div', { class: 'grow' }, h('b', {}, f.nick), h('div', { class: 'small' }, `🏆 ${f.data.trophies} · 🪙 ${f.data.value} · ★ ${f.data.stars}`)),
      h('button', { class: 'gold', on: { click: () => compare(f) } }, 'Comparar'),
      h('button', { 'aria-label': `Quitar a ${f.nick}`, on: { click: async () => { if (await ask(`¿Quitar a ${f.nick} de tus amigos?`, 'Quitar')) { save.friends.splice(i, 1); persist(); drawList(); } } } }, '✕'))));
    if (!save.friends.length) list.append(h('p', { class: 'muted', style: 'margin:0' }, 'Aún no has añadido amigos.'));
  };
  drawList();
  const nick = h('input', { placeholder: 'Nombre de tu amigo/a', maxlength: 14, 'aria-label': 'Nombre de tu amigo o amiga' });
  const inp = h('input', { placeholder: 'XXXXX-XXXXX-XXXXX', maxlength: 17, 'aria-label': 'Código del tesoro de tu amigo', style: 'text-transform:uppercase;letter-spacing:2px', autocapitalize: 'characters', autocomplete: 'off' });
  const msg = h('p', { class: 'tip', hidden: true });
  const add = () => {
    const d = decode(inp.value);
    if (!d) { msg.hidden = false; msg.className = 'tip bad'; msg.textContent = 'Ese código no es correcto. Revisa las letras y números.'; sfx('ko'); return; }
    if (inp.value.replace(/[^0-9A-Z]/gi, '').toUpperCase() === code.replace(/-/g, '')) { msg.hidden = false; msg.className = 'tip bad'; msg.textContent = '¡Ese es tu propio código!'; return; }
    const name = nick.value.trim() || 'Amigo pirata';
    const existing = save.friends.find(f => f.nick.toLowerCase() === name.toLowerCase());
    if (existing) { existing.code = inp.value.toUpperCase(); existing.data = d; existing.added = today(); }
    else save.friends.push({ nick: name, code: inp.value.toUpperCase(), data: d, added: today() });
    persist(); sfx('unlock'); inp.value = ''; nick.value = '';
    msg.hidden = false; msg.className = 'tip good'; msg.textContent = existing ? `¡Tesoro de ${name} actualizado!` : `¡${name} añadido a tu tripulación!`;
    drawList();
  };
  return h('div', { class: 'card', style: 'display:grid;gap:12px' },
    h('h2', {}, '🤝 Compara tu tesoro con amigos'),
    h('p', { style: 'margin:0' }, 'Enseña tu código a un amigo o amiga. Si escribe tu código en su app, verá tu pirata y tu tesoro. Cuando ganes más trofeos, tu código cambia: ¡compártelo de nuevo!'),
    h('div', { class: 'row', style: 'justify-content:center' }, h('span', { class: 'code', 'aria-label': `Tu código: ${code.split('').join(' ')}` }, code),
      h('button', { class: 'round', 'aria-label': 'Leer mi código en voz alta', svg: SPEAKER_SVG, on: { click: () => speak(code.replace(/-/g, ' ').split('').join(' '), 'es', true) } })),
    h('h3', {}, 'Añadir el código de un amigo'),
    h('div', { style: 'display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))' }, nick, inp),
    h('button', { class: 'pri', on: { click: add } }, 'Añadir amigo ＋'), msg, list);
}

function compare(f) {
  const me = mySummary(), fr = f.data;
  const row = (label, a, b) => h('div', { class: 'statrow' }, h('span', { class: a > b ? 'win' : '' }, String(a)), h('span', {}, label), h('span', { class: b > a ? 'win' : '' }, String(b)));
  const card = h('div', { class: 'card' },
    h('h2', {}, '⚔️ Duelo de tesoros'),
    h('div', { class: 'vs' },
      h('div', { class: 'who' }, h('span', { svg: avatarSvg(me.avatar, { bg: true }) }), h('b', {}, save.profile.name)),
      h('b', { style: 'font-size:28px' }, 'VS'),
      h('div', { class: 'who' }, h('span', { svg: avatarSvg(fr.avatar, { bg: true }) }), h('b', {}, f.nick))),
    h('div', { style: 'width:100%' }, row('🪙 Doblones', me.value, fr.value), row('🏆 Trofeos', me.trophies, fr.trophies), row('★ Estrellas', me.stars, fr.stars), row('🎖️ Medallas', me.medals.length, fr.medals.length)),
    h('p', {}, me.value > fr.value ? '¡Tu tesoro es más grande! Sigue así.' : me.value < fr.value ? `¡El tesoro de ${f.nick} es más grande! ¿Le alcanzas?` : '¡Empate! Sois igual de buenos piratas.'),
    h('button', { class: 'pri', on: { click: () => modal.remove() } }, 'Cerrar'));
  const modal = h('div', { class: 'modal', on: { click: e => { if (e.target === modal) modal.remove(); } } }, card);
  document.body.append(modal);
}

// ---------- Onboarding ----------
function onboarding(step = 0) {
  const s = screen('onb');
  const steps = h('div', { class: 'steps' }, ...[0, 1, 2, 3].map(i => h('span', { class: i <= step ? 'on' : '' })));
  const draft = onboarding.draft ||= { name: '', title: 'Capitán', avatar: { ...C.avatar.default }, mascot: { id: 'loro', name: '' } };
  const wrap = h('div', { class: 'onb' }, steps);
  if (step === 0) {
    const m = h('div', { class: 'mascot hop', style: 'width:170px;height:190px', svg: mascotSvg('loro') });
    wrap.append(h('h1', {}, '¡Te damos la bienvenida a El tesoro pirata!'),
      h('div', { class: 'card' }, m,
        h('p', { class: 'bubble', style: 'font-size:22px' }, '¡Ahoy! Soy Plumas. Vamos a navegar por islas llenas de retos para conquistar el mapa y llenar tu cofre de tesoros.'),
        h('button', { class: 'pri big-btn', on: { click: () => { sfx('tap'); onboarding(1); } } }, '¡Empezar la aventura! ⚓')));
    s.append(wrap);
    setTimeout(() => speak('¡Ahoy! Soy Plumas. Vamos a navegar por islas llenas de retos para conquistar el mapa y llenar tu cofre de tesoros.'), 400);
    return;
  }
  if (step === 1) {
    const inp = h('input', { value: draft.name, maxlength: 14, placeholder: 'Tu nombre o apodo', 'aria-label': 'Tu nombre o apodo', autocomplete: 'off' });
    const go = h('button', { class: 'pri big-btn', disabled: !draft.name, on: { click: () => { draft.name = inp.value.trim(); sfx('tap'); onboarding(2); } } }, 'Siguiente ›');
    inp.addEventListener('input', () => { go.disabled = !inp.value.trim(); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && inp.value.trim()) go.click(); });
    const titles = h('div', { class: 'choice' });
    const drawT = () => titles.replaceChildren(...['Capitán', 'Capitana', 'Grumete'].map(t => h('button', { class: draft.title === t ? 'on' : '', on: { click: () => { draft.title = t; sfx('tap'); drawT(); } } }, t)));
    drawT();
    wrap.append(h('h1', {}, '¿Cómo te llamas?'), h('div', { class: 'card' }, h('p', { style: 'margin:0' }, 'Escribe tu nombre o tu apodo pirata:'), inp, h('p', { style: 'margin:0' }, '¿Cómo quieres que te llamemos?'), titles,
      h('div', { class: 'row' }, h('button', { on: { click: () => onboarding(0) } }, '‹ Atrás'), go)));
    s.append(wrap);
    setTimeout(() => { inp.focus(); speak('¿Cómo te llamas? Escribe tu nombre o tu apodo pirata.'); }, 300);
    return;
  }
  if (step === 2) {
    wrap.append(h('h1', {}, '¡Crea tu pirata!'));
    const card = h('div', { class: 'card' });
    card.append(avatarEditorBody(draft.avatar), h('div', { class: 'row' }, h('button', { on: { click: () => onboarding(1) } }, '‹ Atrás'), h('button', { class: 'pri big-btn', on: { click: () => { sfx('tap'); onboarding(3); } } }, '¡Me encanta! ›')));
    wrap.append(card); s.append(wrap);
    speak(`¡Hola, ${draft.title} ${draft.name}! Ahora crea tu pirata: elige la piel, el pelo, la cara, el sombrero, la ropa y los accesorios.`);
    return;
  }
  if (step === 3) {
    const card = h('div', { class: 'card' });
    card.append(mascotChooser(draft.mascot), h('div', { class: 'row' }, h('button', { on: { click: () => onboarding(2) } }, '‹ Atrás'),
      h('button', { class: 'pri big-btn', on: { click: () => {
        save.profile = { name: draft.name, title: draft.title, avatar: draft.avatar, mascot: { id: draft.mascot.id, name: draft.mascot.name.trim() || mascot(draft.mascot.id).name } };
        persist(true); onboarding.draft = null; sfx('medal'); confetti(200);
        speak(phrase('hello'));
        home();
      } } }, '¡Zarpar! ⛵')));
    wrap.append(h('h1', {}, 'Elige tu compañero de viaje'), card); s.append(wrap);
    speak('Elige tu compañero de viaje. Puedes ponerle el nombre que quieras.');
  }
}

// ---------- Creador de pirata ----------
const TABS = [
  ['skin', 'Piel', 'color'], ['hair', 'Peinado', 'layer'], ['hairColor', 'Color de pelo', 'color'], ['face', 'Cara', 'layer'],
  ['hat', 'Sombrero', 'layer'], ['outfit', 'Ropa', 'layer'], ['cloth', 'Color de ropa', 'color'], ['acc', 'Accesorio', 'layer']
];
const COLOR_KIND = { skin: 'skin', hairColor: 'hair', cloth: 'cloth' };

function avatarEditorBody(cfg) {
  let tab = 'skin';
  const preview = h('div', { class: 'preview', svg: avatarSvg(cfg) });
  const tabs = h('div', { class: 'tabs', role: 'tablist' });
  const panel = h('div', {});
  const draw = () => {
    preview.innerHTML = avatarSvg(cfg);
    tabs.replaceChildren(...TABS.map(([k, name]) => h('button', { class: tab === k ? 'on' : '', role: 'tab', 'aria-selected': tab === k, on: { click: () => { tab = k; sfx('tap'); draw(); } } }, name)));
    const [key, , kind] = TABS.find(t => t[0] === tab);
    if (kind === 'color') {
      panel.replaceChildren(h('div', { class: 'swatches' }, ...C.avatar.colors[COLOR_KIND[key]].map(c => h('button', { class: cfg[key] === c.id ? 'on' : '', style: `background:${c.c}`, 'aria-label': `Color ${c.id}`, on: { click: () => { cfg[key] = c.id; sfx('tap'); draw(); } } }))));
    } else {
      const layer = key === 'hair' ? 'hair' : key;
      panel.replaceChildren(h('div', { class: 'opts-grid' }, ...C.avatar.layers[layer].map(it => {
        const lock = lockReason(it);
        return h('button', { class: (cfg[key] === it.id ? 'on ' : '') + (lock ? 'locked' : ''), 'aria-label': it.name + (lock ? `, bloqueado: ${lock}` : ''), on: { click: () => {
          if (lock) { sfx('ko'); speak(`Esta pieza es un premio. ${lock} para conseguirla.`, 'es', true); return; }
          cfg[key] = it.id; sfx('tap'); draw();
        } } }, h('span', { svg: avatarSvg({ ...cfg, [key]: it.id }) }), h('span', {}, it.name), lock ? h('span', { class: 'lk' }, `🔒 ${lock}`) : null);
      })));
    }
  };
  draw();
  const rnd = h('button', { class: 'gold', on: { click: () => {
    for (const [k, , kind] of TABS) {
      const list = kind === 'color' ? C.avatar.colors[COLOR_KIND[k]] : C.avatar.layers[k].filter(x => !lockReason(x));
      cfg[k] = list[rand(0, list.length - 1)].id;
    }
    sfx('unlock'); draw();
  } } }, '🎲 Sorpréndeme');
  return h('div', { class: 'avedit' }, h('div', { style: 'display:grid;gap:10px' }, preview, rnd), h('div', {}, tabs, panel));
}

function avatarEditor(back) {
  const s = screen('avatar');
  const cfg = { ...C.avatar.default, ...save.profile.avatar };
  s.append(h('div', { class: 'onb' }, h('h1', {}, 'Tu pirata'),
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
      speak(`¡Hola! Soy ${m.name}, ${m.species === 'ballena' || m.species === 'tortuga' ? 'la' : 'el'} ${m.species}.`);
    } } }, h('span', { svg: mascotSvg(m.id) }), h('b', {}, m.name), h('small', { class: 'muted' }, m.species))));
  };
  name.addEventListener('input', () => { sel.custom = !!name.value; });
  draw();
  return h('div', { style: 'display:grid;gap:12px;width:100%;justify-items:center' }, grid, h('p', { style: 'margin:0' }, 'Ponle un nombre (o deja el suyo):'), name);
}

// ---------- Zona de padres ----------
function parentsGate(onOk = parents) {
  const a = rand(3, 9), b = rand(4, 9);
  const inp = h('input', { inputmode: 'numeric', 'aria-label': 'Respuesta', style: 'text-align:center;max-width:180px' });
  const msg = h('p', { class: 'tip bad', hidden: true }, 'Respuesta incorrecta.');
  const ok = () => { if (Number(inp.value) === a * b) { modal.remove(); onOk(); } else { msg.hidden = false; inp.value = ''; sfx('ko'); } };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
  const card = h('div', { class: 'card' }, h('h2', {}, '👨‍👩‍👧 Zona de padres'), h('p', {}, 'Para entrar, resuelve esta operación:'), h('div', { class: 'show' }, `${a} × ${b} = ?`), inp, msg,
    h('div', { class: 'erow' }, h('button', { on: { click: () => modal.remove() } }, 'Cancelar'), h('button', { class: 'pri', on: { click: ok } }, 'Entrar')));
  const modal = h('div', { class: 'modal' }, card);
  document.body.append(modal);
  setTimeout(() => inp.focus(), 100);
}

function seg(options, value, onPick) {
  const box = h('div', { class: 'seg' });
  const draw = v => box.replaceChildren(...options.map(([val, label]) => h('button', { class: v === val ? 'on' : '', on: { click: () => { onPick(val); sfx('tap'); draw(val); } } }, label)));
  draw(value);
  return box;
}

function parents() {
  const s = screen('parents');
  const set = save.settings;
  const wrap = h('div', { class: 'wrap', style: 'display:grid;gap:14px' },
    h('div', { class: 'ihead' }, h('button', { class: 'ghost', on: { click: home } }, '‹ Mapa'), h('h1', {}, '⚙️ Zona de padres')));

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
  const voices = h('span', { class: 'small' }, 'Comprobando voces…');
  langStatus().then(st => { voices.textContent = `Español: ${st.es ? '✅' : '⚠️ no instalada'} · Inglés (Reino Unido): ${st.en ? '✅' : '⚠️ no instalada'}`; });
  const S = (label, ctrl) => h('div', { class: 'line' }, h('span', {}, label), ctrl);
  const setting = (k, v) => { set[k] = v; persist(); };
  wrap.append(h('div', { class: 'card set' }, h('h2', {}, '🔧 Ajustes'),
    S('Voz que lee en alto', seg([[true, 'Sí'], [false, 'No']], set.voice, v => { setting('voice', v); if (!v) stop(); })),
    S('Leer las preguntas automáticamente', seg([[true, 'Sí'], [false, 'Solo al pulsar 🔊']], set.readQuestions, v => setting('readQuestions', v))),
    S('Velocidad de la voz', seg([[0.8, 'Lenta'], [1, 'Normal'], [1.15, 'Rápida']], set.rate, v => { setting('rate', v); speak('Así sonará la voz.', 'es', true); })),
    S('Efectos de sonido', seg([[true, 'Sí'], [false, 'No']], set.sfx, v => setting('sfx', v))),
    S('Música de fondo', seg([[true, 'Sí'], [false, 'No']], set.music, v => { setting('music', v); music(v); })),
    S('Colores', seg([['light', 'Claro'], ['soft', 'Suave'], ['dark', 'Oscuro'], ['system', 'Como el móvil']], set.theme, v => { setting('theme', v); applyTheme(); })),
    S('Límite de juego diario', seg([[0, 'Sin límite'], [15, '15 min'], [30, '30 min'], [45, '45 min'], [60, '1 hora']], set.limit, v => setting('limit', v))),
    S('Voces del dispositivo', h('div', { style: 'display:grid;gap:6px' }, voices, native.tts ? h('button', { on: { click: openTtsInstall } }, 'Instalar voces') : null))));

  // Perfil
  const name = h('input', { value: save.profile.name, maxlength: 14, 'aria-label': 'Nombre' });
  const mname = h('input', { value: save.profile.mascot.name, maxlength: 14, 'aria-label': 'Nombre de la mascota' });
  wrap.append(h('div', { class: 'card set' }, h('h2', {}, '🏴‍☠️ Perfil'),
    S('Nombre', h('div', { class: 'row grow' }, name, h('button', { on: { click: () => { if (name.value.trim()) { save.profile.name = name.value.trim(); persist(); sfx('ok'); } } } }, 'Guardar'))),
    S('Tratamiento', seg([['Capitán', 'Capitán'], ['Capitana', 'Capitana'], ['Grumete', 'Grumete']], save.profile.title, v => { save.profile.title = v; persist(); })),
    S('Pirata', h('button', { class: 'gold', on: { click: () => avatarEditor(parents) } }, 'Editar pirata')),
    S('Mascota', h('button', { class: 'gold', on: { click: mascotScreen } }, 'Cambiar mascota')),
    S('Nombre de la mascota', h('div', { class: 'row grow' }, mname, h('button', { on: { click: () => { save.profile.mascot.name = mname.value.trim() || mascot().name; persist(); sfx('ok'); } } }, 'Guardar')))));

  // Datos
  wrap.append(h('div', { class: 'card set' }, h('h2', {}, '💾 Datos'),
    h('p', { style: 'margin:0' }, `Todo se guarda solo en este dispositivo. Versión del contenido: ${C.manifest.contentVersion} · ${g.total} niveles.`),
    S('Borrar el progreso (mantiene nombre y pirata)', h('button', { class: 'pri', on: { click: async () => {
      if (await ask('¿Seguro? Se borrarán estrellas, trofeos, medallas y amigos.', 'Sí, borrar') && await ask('Última confirmación: esto no se puede deshacer.', 'Borrar progreso')) { resetAll(true); sfx('ko'); home(); }
    } } }, 'Borrar progreso')),
    S('Empezar desde cero (nuevo jugador)', h('button', { on: { click: async () => {
      if (await ask('¿Seguro? Se borrará todo, también el nombre y el pirata.', 'Sí, borrar') && await ask('Última confirmación: esto no se puede deshacer.', 'Borrar todo')) { resetAll(false); onboarding(0); }
    } } }, 'Borrar todo'))));
  wrap.append(h('div', { class: 'card' }, creditsBody()));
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

// ---------- Créditos ----------
function creditsBody() {
  return h('div', { class: 'credits' },
    h('span', { class: 'heart', 'aria-hidden': 'true' }, '❤️'),
    h('h2', {}, 'Créditos'),
    h('p', { style: 'margin:0;font-size:20px' }, 'App desarrollada por ', h('b', {}, 'Nacho Rodríguez'), ', alias ', h('b', {}, '«el papá de Aitana»'), '.'),
    h('p', { class: 'small muted', style: 'margin:0' }, 'Contenidos basados en el currículo de 2.º de Primaria de Andalucía (LOMLOE): Lengua Castellana, Matemáticas, Conocimiento del Medio e Inglés.'),
    h('p', { class: 'small muted', style: 'margin:0' }, 'Tipografías Fredoka y Nunito (SIL Open Font License). Hecha con Capacitor.'),
    h('p', { class: 'small muted', style: 'margin:0' }, `Versión ${C.manifest.appVersion} · Contenido ${C.manifest.contentVersion}`));
}
function credits() {
  const card = h('div', { class: 'card' }, creditsBody(), h('button', { class: 'pri', on: { click: () => modal.remove() } }, '¡A navegar!'));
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
  if (save.contentVersion !== C.manifest.contentVersion) { save.contentVersion = C.manifest.contentVersion; persist(); }
  applyTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  if (!save.profile) onboarding(0);
  else if (limitReached()) restScreen();
  else { home(); setTimeout(() => speak(phrase('hello')), 600); }
  // Música: los navegadores exigen un toque antes de sonar
  addEventListener('pointerdown', () => music(), { once: true });
  setInterval(() => {
    if (document.hidden || !save.profile || currentName === 'rest' || currentName === 'parents') return;
    tickPlaytime(30);
    if (limitReached() && currentName !== 'play') restScreen();
  }, 30000);
  native.app?.addListener('backButton', () => {
    const modal = document.querySelector('.modal');
    if (modal) return modal.remove();
    if (currentName === 'home' || currentName === 'onb' || currentName === 'rest') return native.app.minimizeApp?.();
    if (currentName === 'play') { const l = document.querySelector('.bar .ghost'); return l?.click(); }
    home();
  });
}
boot();
