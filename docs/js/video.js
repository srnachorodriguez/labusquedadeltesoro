// Vídeo de la app en la página de cada curso: se reproduce solo, sin sonido, mientras se ve.
// Con «menos movimiento» o ahorro de datos espera a que se toque el botón. Sin JavaScript quedan los controles del navegador.
const v = document.querySelector('.phone video'), b = document.querySelector('.phone .vbtn');
if (v && b) {
  let parado = matchMedia('(prefers-reduced-motion:reduce)').matches || !!navigator.connection?.saveData, visible = false;
  v.controls = false; b.hidden = false;
  const poner = () => { if (!parado && visible) v.play().catch(() => { parado = true; pintar(); }); else v.pause(); };
  const pintar = () => { b.classList.toggle('parado', parado); b.setAttribute('aria-label', parado ? 'Ver el vídeo' : 'Parar el vídeo'); };
  b.addEventListener('click', () => { parado = !parado; pintar(); poner(); });
  new IntersectionObserver(e => { visible = e.at(-1).isIntersecting; poner(); }, { threshold: .3 }).observe(v);
  pintar();
}
