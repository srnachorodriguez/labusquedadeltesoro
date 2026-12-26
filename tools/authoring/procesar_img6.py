"""Prepara las ilustraciones de 6º: recorta los fondos blancos y las guarda en cursos/6/img a su tamaño final.
Uso: python tools/authoring/procesar_img6.py [carpeta con los originales]   (por defecto, img6/)
Hace lo que pueda con lo que haya: lo que falte lo dice al final. Necesita numpy, scipy y Pillow.
"""
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps
from scipy import ndimage as ndi
ROOT = Path(__file__).resolve().parents[2]
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'img6'
OUT = ROOT / 'cursos/6/img'
for d in ('personajes', 'mascots', 'premios', 'map', 'lugares'): (OUT / d).mkdir(parents=True, exist_ok=True)
faltan = []
def abre(n):
    """La imagen «n», venga en .jpeg, .jpg, .png o .webp"""
    f = next((SRC / f'{n}{e}' for e in ('.jpeg', '.jpg', '.png', '.webp') if (SRC / f'{n}{e}').exists()), None)
    if not f: faltan.append(n); return None
    return Image.open(f).convert('RGB')

# Dibujos blancos con el contorno abierto por algún sitio: el fondo no puede colarse por rendijas
ABIERTOS = set()
# Dibujos con huecos blancos encerrados (entre el brazo y el cuerpo, entre las hojas del marco…)
HUECOS = {'carmen', 'izan', 'yasmin', 'diego', 'rocio', 'bruno', 'amina', 'hugo', 'kenji', 'noa', 'samuel', 'alba', 'nave'}

def recorta(img, centro=False, n='', dentro=None):
    """Quita el blanco que toca el borde (y el del centro, en los marcos) y suaviza el contorno."""
    # (sin deformarla, si no es cuadrada)
    im = np.asarray(img.resize((round(img.width * 1200 / img.height), 1200), Image.LANCZOS)).astype(np.float32); mn, mx = im.min(2), im.max(2)
    blanco = (mn > 228) & (mx - mn < 28)
    lab, _ = ndi.label(ndi.binary_erosion(blanco, iterations=9, border_value=1) if n in ABIERTOS else blanco); H, W = lab.shape
    fuera = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
    if centro: fuera |= set(np.unique(lab[H // 2 - 5:H // 2 + 5, W // 2 - 5:W // 2 + 5]))
    if dentro: fuera.add(lab[round(dentro[1] * H / img.height), round(dentro[0] * W / img.width)]) # un punto de un hueco grande encerrado
    fuera.discard(0)
    bg = np.isin(lab, list(fuera))
    if n in ABIERTOS: bg = ndi.binary_dilation(bg, iterations=9) & blanco
    if n in HUECOS:
        alto = np.arange(H)[:, None] < .36 * H; puro = (mn > np.where(alto, 244, 249)) & ~bg # junto al pelo quedan rendijas finas
        if n != 'nave': puro[round(.17 * H):round(.335 * H), round(.42 * W):round(.58 * W)] = False # los dientes y los ojos no son huecos
        puro, k = ndi.label(puro); idx = range(1, k + 1); area = ndi.sum(puro > 0, puro, idx); y = ndi.mean(np.broadcast_to(alto, puro.shape), puro, idx)
        for i in 1 + np.where(area > np.where(y > .5, 12, 50))[0]:
            bg |= ndi.binary_dilation(puro == i, iterations=2) & (mn > 228)
    cerca = ndi.binary_dilation(bg, iterations=3) & ~bg
    alpha = np.where(bg, 0., 1.)
    alpha = np.where(cerca, np.minimum(alpha, np.clip((255 - mn) / 70, 0, 1)), alpha)
    alpha = ndi.gaussian_filter(alpha, .6); alpha[bg & ~ndi.binary_dilation(~bg)] = 0
    # una mancha suelta y pequeña (un brillo, una mota) se quita
    l2, n = ndi.label(alpha > .1); tam = ndi.sum(alpha > .1, l2, range(1, n + 1))
    if n > 1: alpha[np.isin(l2, 1 + np.where(tam < tam.max() * .002)[0])] = 0
    a = np.clip(alpha, 1e-3, 1)[..., None]
    return Image.fromarray(np.dstack([np.clip((im - (1 - a) * 255) / a, 0, 255), alpha * 255]).astype(np.uint8), 'RGBA')

def ajusta(img, ancho, pad=4):
    ys, xs = np.where(np.asarray(img)[..., 3] > 12)
    img = img.crop((max(0, xs.min() - pad), max(0, ys.min() - pad), min(img.width, xs.max() + pad + 1), min(img.height, ys.max() + pad + 1)))
    return img.resize((ancho, round(img.height * ancho / img.width)), Image.LANCZOS)

def guarda(img, f, q=86): img.save(OUT / f, 'WEBP', quality=q, method=6)

def cara(body):
    """Retrato cuadrado: busca la cabeza bajo lo más alto del dibujo y la centra."""
    a = np.asarray(body)[..., 3]; Hh = body.height; top = np.where(a > 12)[0].min()
    c0 = int(np.median(np.where(a[top:top + int(Hh * .05)] > 12)[1])); spans = []
    for fr in np.linspace(.12, .22, 11):
        r = np.where(a[top + int(Hh * fr)] > 12)[0]
        seg = min(np.split(r, np.where(np.diff(r) > 3)[0] + 1), key=lambda g: 0 if g[0] <= c0 <= g[-1] else min(abs(g[0] - c0), abs(g[-1] - c0)))
        spans.append((seg[-1] - seg[0], (seg[0] + seg[-1]) // 2))
    hw, cx = sorted(spans)[len(spans) // 4]; side = int(hw * 1.75); y0, x0 = int(top - side * .05), cx - side // 2
    lienzo = Image.new('RGBA', (body.width + 2 * side, body.height + 2 * side)); lienzo.paste(body, (side, side))
    return lienzo.crop((x0 + side, y0 + side, x0 + 2 * side, y0 + 2 * side)).resize((256, 256), Image.LANCZOS)

# Hombro libre de cada personaje (el del brazo que no saluda), en fracción de su dibujo recortado
# Se retocan al ver los dibujos; de momento vale el mismo sitio para todos.
HOMBRO = dict()
av = ROOT / 'cursos/6/content/avatar.json'; avatar = json.loads(av.read_text(encoding='utf-8'))
for p in avatar['pirates']:
    if im := abre(p['id']):
        body = ajusta(recorta(im, n=p['id']), 440); guarda(body, f"personajes/{p['id']}.webp"); guarda(cara(body), f"personajes/{p['id']}-cara.webp")
        fx, fy = HOMBRO.get(p['id'], (.89, .36)); p.update(size=list(body.size), shoulder=[round(440 * fx), round(body.height * fy)])
for n in 'tic trici mamu luba oca vinci cuco dodo bit'.split():
    if im := abre(n): guarda(ajusta(recorta(im, n=n), 520), f'mascots/{n}.webp')
for n in ('pteranodon', 'reloj'):
    if im := abre(f'premio-{n}'):
        b = ajusta(recorta(im, n=n), 300); guarda(b, f'premios/{n}.webp')  # su sitio, en el suelo, está en avatar.json («sitio»)
av.write_text(json.dumps(avatar, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
for n in 'lengua mates ciencias sociedad ingles'.split():
    if im := abre(f'medalla{n}'): guarda(ajusta(recorta(im, True, f'medalla{n}'), 520, 2), f'premios/marco-{n}.webp')
# La nave lleva dentro al personaje que elige el niño: una imagen por personaje. Va delante del asiento y detrás del costado.
# BORDE: la línea del costado por delante del asiento, de izquierda a derecha, en fracción del original; de ahí para abajo, la nave tapa al personaje.
# ALTO_P: alto del personaje entero; ASOMA: qué parte de él se ve por encima del borde; BASE: hasta dónde llega lo que se ve; EJE: el centro del asiento.
BORDE = [(0.300, 0.545), (0.347, 0.545), (0.347, 0.562), (0.358, 0.592), (0.375, 0.612), (0.400, 0.624), (0.439, 0.629), (0.488, 0.634), (0.537, 0.635), (0.563, 0.634), (0.580, 0.625), (0.591, 0.609), (0.605, 0.583), (0.622, 0.558),
         (0.635, 0.543), (0.650, 0.527), (0.665, 0.516), (0.680, 0.509), (0.700, 0.504), (0.715, 0.505), (0.740, 0.520), (0.800, 0.550)] # y por la derecha sube con el morro: el codo del brazo que saluda queda detrás
ALTO_P, ASOMA, BASE, EJE = .74, .56, .66, .47
CENTRO = dict()
def gira(q, n, izq=False):
    """La nave va hacia la derecha y los personajes están dibujados mirando a la izquierda: dentro de la nave van girados."""
    g = ImageOps.mirror(q)
    if n == 'kenji' and not izq: # el kimono se cruza siempre el lado izquierdo sobre el derecho: el pecho se deja como en el original
        m = Image.new('L', q.size); ImageDraw.Draw(m).polygon([(182, 350), (207, 322), (228, 310), (290, 310), (309, 322), (326, 350), (330, 400), (328, 600), (170, 600), (168, 400)], fill=255)
        pecho = q.copy(); pecho.putalpha(ImageChops.multiply(q.getchannel('A'), m.filter(ImageFilter.GaussianBlur(2)))); capa = Image.new('RGBA', q.size); capa.paste(pecho, (-70, 0)); g.alpha_composite(capa)
    return g
if im := abre('nave'):
    d = recorta(im, n='nave'); W, H = d.size
    m = Image.new('L', (W * 2, H * 2)); ImageDraw.Draw(m).polygon([(x * W * 2, y * H * 2) for x, y in [*BORDE, (BORDE[-1][0], 1), (BORDE[0][0], 1)]], fill=255)
    cerca = d.copy(); cerca.putalpha(ImageChops.multiply(d.getchannel('A'), m.resize(d.size, Image.LANCZOS))); lienzos = {}
    # Cuando la nave va hacia la izquierda, el mapa gira la imagen entera. «kenji-izq» lleva el pecho girado, para que así el kimono quede bien (shipLeft en manifest.json)
    for n in [*(p['id'] for p in avatar['pirates']), 'kenji-izq']:
        p = {'id': n.removesuffix('-izq')}; f = OUT / f"personajes/{p['id']}.webp"
        if not f.exists(): continue
        q = gira(Image.open(f).convert('RGBA'), p['id'], n.endswith('-izq')); esc = ALTO_P * H / q.height; q = q.crop((0, 0, q.width, round(q.height * ASOMA)))
        q = q.resize((round(q.width * esc), round(q.height * esc)), Image.LANCZOS)
        a = np.asarray(q)[..., 3]; cols = np.where(a[int(a.shape[0] * .9)] > 12)[0]; eje = CENTRO.get(p['id']); eje = eje * q.width if eje else (cols[0] + cols[-1]) / 2
        c = Image.new('RGBA', d.size); c.alpha_composite(d); c.alpha_composite(q, (max(0, round(EJE * W - eje)), max(0, round((BASE - ALTO_P * ASOMA) * H)))); c.alpha_composite(cerca); lienzos[n] = c
    # Todas con el mismo encuadre, para que la nave no cambie de sitio al cambiar de personaje
    todo = Image.new('L', d.size)
    for c in lienzos.values(): todo = ImageChops.lighter(todo, c.getchannel('A'))
    caja = todo.point(lambda v: 255 * (v > 12)).getbbox(); caja = (caja[0] - 4, caja[1] - 4, caja[2] + 5, caja[3] + 5); alto = round(520 * (caja[3] - caja[1]) / (caja[2] - caja[0]))
    for n, c in lienzos.items(): guarda(c.crop(caja).resize((520, alto), Image.LANCZOS), f'map/nave-{n}.webp')
    mf = ROOT / 'cursos/6/content/manifest.json'; m = json.loads(mf.read_text(encoding='utf-8')); m['map']['shipRatio'] = round(alto / 520, 3)
    mf.write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
for n, dst, tam in (('mapa', 'mapa-vertical', (1530, 2720)), ('mapa_h', 'mapa-horizontal', (2720, 1530))):
    if im := abre(n): guarda(im.resize(tam, Image.LANCZOS), f'map/{dst}.webp', 80)
for n in 'lengua mates ciencias sociedad ingles tesoro'.split():
    if im := abre(n): guarda(im.resize((1080, 1920), Image.LANCZOS), f'lugares/{n}.webp', 80)
    if im := abre(f'{n}_h'): guarda(im.resize((1920, 1080), Image.LANCZOS), f'lugares/{n}-h.webp', 80)
abre('icono')  # los iconos los hace iconos.py con esta imagen
print('Listo.' if not faltan else f"Faltan {len(faltan)}: {', '.join(faltan)}")
