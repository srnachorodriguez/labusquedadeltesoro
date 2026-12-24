// Escáner de QR con la cámara (getUserMedia + jsQR). Todo ocurre en el móvil: no se envía nada.
import { h } from './util.js';
import { ICON } from './icons.js';

let jsQRp = null;
const loadJsQR = () => jsQRp ||= new Promise((ok, ko) => {
  if (window.jsQR) return ok(window.jsQR);
  const s = document.createElement('script');
  s.src = 'js/vendor/jsQR.js';
  s.onload = () => ok(window.jsQR); s.onerror = ko;
  document.head.append(s);
});

/** Abre la cámara y resuelve con el texto del primer QR que vea, o null si se cancela. */
export function scanQr(title = 'Escanea el QR de tu amigo') {
  return new Promise(resolve => {
    let stream = null, raf = 0, done = false;
    const video = h('video', { playsinline: true, muted: true, autoplay: true });
    const msg = h('p', { class: 'small', style: 'margin:0' }, 'Pon el QR dentro del cuadro.');
    const close = val => {
      if (done) return; done = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach(t => t.stop());
      modal.remove(); resolve(val);
    };
    const card = h('div', { class: 'card scan' },
      h('h2', {}, title),
      h('div', { class: 'scanbox' }, video, h('span', { class: 'scanframe' })),
      msg,
      h('button', { on: { click: () => close(null) } }, 'Cancelar'));
    const modal = h('div', { class: 'modal' }, card);
    document.body.append(modal);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    (async () => {
      try {
        const [jsQR, st] = await Promise.all([loadJsQR(), navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false })]);
        stream = st;
        if (done) return close(null);
        video.srcObject = stream;
        await video.play().catch(() => {});
        let last = 0;
        const tick = now => {
          if (done) return;
          raf = requestAnimationFrame(tick);
          if (now - last < 120 || video.readyState < 2) return;
          last = now;
          const w = video.videoWidth, hh = video.videoHeight;
          const s = Math.min(1, 640 / Math.max(w, hh));
          canvas.width = Math.round(w * s); canvas.height = Math.round(hh * s);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const r = jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });
          if (r?.data) close(r.data);
        };
        raf = requestAnimationFrame(tick);
      } catch (e) {
        console.warn('Cámara no disponible', e);
        msg.className = 'tip bad';
        msg.textContent = 'No se puede usar la cámara. Revisa el permiso de cámara de la app o escribe el código a mano.';
      }
    })();
  });
}

/** SVG de un QR a partir del objeto de qrcode-generator (casillas nítidas a cualquier tamaño). */
export function qrSvg(qr) {
  const n = qr.getModuleCount(), m = 2;
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c + m} ${r + m}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 2 * m} ${n + 2 * m}" shape-rendering="crispEdges" aria-hidden="true"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#2a1606"/></svg>`;
}
