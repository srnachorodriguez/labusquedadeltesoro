// Página que abre el enlace de «Compartir mi código» (amigo.html, amigo1.html, amigo3.html y amigo4.html).
// La invitación va detrás de la almohadilla (#TP1:identificador:código:nombre) y no sale del navegador.
// Cada página dice en su <script> los datos de su curso: marca, esquema, paquete, partida, juego y grupo.
(() => {
  const { marca, esquema, paquete, partida, juego, grupo } = document.currentScript.dataset;
  const $ = id => document.getElementById(id);
  const abrir = $('open'), web = $('web'), manual = $('manual');

  let payload = '';
  try { payload = decodeURIComponent(location.hash.slice(1)); } catch {}
  const m = payload.match(new RegExp(`^${marca}:([0-9A-Z]{6}):([0-9A-Z-]{15,17}):(.*)$`, 'i'));
  if (!m) {
    abrir.hidden = true; $('intro').hidden = true; manual.hidden = false;
    manual.textContent = 'Este enlace no tiene ningún código de amigo.';
    return;
  }
  let nick = ''; try { nick = decodeURIComponent(m[3]); } catch {}
  if (nick) $('t').textContent = `¡${nick} te invita a su ${grupo}!`;
  $('code').textContent = m[2];
  const enc = encodeURIComponent(payload);

  // El mismo QR que enseña la app en «Compara tu tesoro con amigos»: se lee con «Escanear su QR» desde
  // cualquier versión de la app. No es la dirección de esta página, porque las apps instaladas no la reconocen.
  import('./qrcode.js').then(({ default: qrcode }) => {
    const qr = qrcode(0, 'M'); qr.addData(m[0]); qr.make();
    const n = qr.getModuleCount(), b = 2;
    let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c + b} ${r + b}h1v1h-1z`;
    $('qrimg').innerHTML = `<svg viewBox="0 0 ${n + 2 * b} ${n + 2 * b}" shape-rendering="crispEdges" aria-hidden="true"><path d="${d}" fill="#2a1606"/></svg>`;
    $('qr').hidden = false;
  }).catch(() => {});

  // La partida del navegador y la de la app instalada son distintas: solo se ofrece añadir al amigo
  // aquí si en este navegador ya hay una partida, y se dice de quién es.
  let jugador = '';
  try { jugador = JSON.parse(localStorage.getItem(partida))?.profile?.name || ''; } catch {}
  if (jugador) {
    web.textContent = `Añadir a la partida de ${jugador} en este navegador`;
    web.href = `${juego}/#${enc}`;
    web.hidden = false;
  }

  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) {
    // En iPhone la app vive en la pantalla de inicio y no se puede abrir desde un enlace: se copia el código
    $('ios').hidden = false; $('intro').hidden = true; manual.hidden = false;
    abrir.textContent = 'Copiar código';
    abrir.addEventListener('click', async e => {
      e.preventDefault();
      try { await navigator.clipboard.writeText(m[2]); abrir.textContent = '¡Copiado! Ahora abre la app'; } catch {}
    });
  } else if (/android/i.test(ua)) {
    // Si la app no está instalada, Android vuelve a esta misma página con ?sinapp
    const vuelta = encodeURIComponent(`${location.origin}${location.pathname}?sinapp#${enc}`);
    abrir.href = `intent://amigo/${enc}#Intent;scheme=${esquema};package=${paquete};S.browser_fallback_url=${vuelta};end`;
    if (/[?&]sinapp\b/.test(location.search)) { $('sinapp').hidden = false; $('intro').hidden = true; }
    setTimeout(() => { manual.hidden = false; }, 1500);
  } else {
    // En el ordenador no hay app: se juega en el navegador
    abrir.hidden = true; $('intro').hidden = true; manual.hidden = false;
    if (jugador) web.classList.add('pri', 'big');
    else $('pc').hidden = false;
  }
})();
