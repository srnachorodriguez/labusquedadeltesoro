"""Prepara las ilustraciones de 1º: recorta los fondos blancos y las guarda en cursos/1/img a su tamaño final.
Uso: python tools/authoring/procesar_img1.py [carpeta con los originales]   (por defecto, img1/)
Hace lo que pueda con lo que haya: lo que falte lo dice al final. Necesita numpy, scipy y Pillow.
"""
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw
from scipy import ndimage as ndi
ROOT = Path(__file__).resolve().parents[2]
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'img1'
OUT = ROOT / 'cursos/1/img'
for d in ('personajes', 'mascots', 'premios', 'map', 'lugares'): (OUT / d).mkdir(parents=True, exist_ok=True)
faltan = []
# Nombre del original cuando no coincide con el de la app
ORIGINAL = dict(plumi='buho', copito='conejo', valiente='perro', nube='unicornio', croac='rana', quesito='raton', duquesa='gato', trote='caballo', perla='pato',
                medallalengua='marcolengua', medallamates='marcomates', medallamedio='marcomedio', medallaingles='marcoingles')
ORIGINAL |= {'premio-dragon': 'dragoncito', 'premio-fenix': 'pajarito'}

def abre(n):
    """La imagen «n», venga en .jpeg, .jpg, .png o .webp"""
    n = ORIGINAL.get(n, n)
    f = next((SRC / f'{n}{e}' for e in ('.jpeg', '.jpg', '.png', '.webp') if (SRC / f'{n}{e}').exists()), None)
    if not f: faltan.append(n); return None
    return Image.open(f).convert('RGB')

# Dibujos blancos con el contorno abierto por algún sitio: el fondo no puede colarse por rendijas
ABIERTOS = {'copito'}
# Dibujos con huecos blancos encerrados (entre la coleta y la capa, entre los banderines…)
HUECOS = {'alba', 'noa', 'medallamedio', 'medallaingles', 'premio-dragon'}

def recorta(img, centro=False, n=''):
    """Quita el blanco que toca el borde (y el del centro, en los marcos) y suaviza el contorno."""
    # (sin deformarla: el dragón no es cuadrado)
    im = np.asarray(img.resize((round(img.width * 1200 / img.height), 1200), Image.LANCZOS)).astype(np.float32); mn, mx = im.min(2), im.max(2)
    blanco = (mn > 228) & (mx - mn < 28)
    lab, _ = ndi.label(ndi.binary_erosion(blanco, iterations=9, border_value=1) if n in ABIERTOS else blanco); H, W = lab.shape
    fuera = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
    if centro: fuera |= set(np.unique(lab[H // 2 - 5:H // 2 + 5, W // 2 - 5:W // 2 + 5]))
    fuera.discard(0)
    bg = np.isin(lab, list(fuera))
    if n in ABIERTOS: bg = ndi.binary_dilation(bg, iterations=9) & blanco
    if n in HUECOS:
        puro, k = ndi.label((mn > 249) & ~bg); idx = range(1, k + 1)
        for i in 1 + np.where(ndi.sum(puro > 0, puro, idx) > 60)[0]:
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
HOMBRO = dict(carla=(.86, .44), martin=(.11, .44), noa=(.27, .47), adam=(.81, .44), olivia=(.12, .445), yusuf=(.8, .46),
              mei=(.86, .455), iker=(.77, .49), zoe=(.84, .465), pablo=(.12, .42), alba=(.84, .48), mohamed=(.8, .495))
av = ROOT / 'cursos/1/content/avatar.json'; avatar = json.loads(av.read_text(encoding='utf-8'))
for p in avatar['pirates']:
    if im := abre(p['id']):
        body = ajusta(recorta(im, n=p['id']), 440); guarda(body, f"personajes/{p['id']}.webp"); guarda(cara(body), f"personajes/{p['id']}-cara.webp")
        fx, fy = HOMBRO[p['id']]; p.update(size=list(body.size), shoulder=[round(440 * fx), round(body.height * fy)])
for n in 'plumi copito valiente nube croac quesito duquesa trote perla'.split():
    if im := abre(n): guarda(ajusta(recorta(im, n=n), 520), f'mascots/{n}.webp')
for n in ('dragon', 'fenix'):
    if im := abre(f'premio-{n}'):
        b = ajusta(recorta(im, n=f'premio-{n}'), 300); guarda(b, f'premios/{n}.webp')
        if n == 'fenix': next(q for q in avatar['pets'] if q['id'] == n)['posa'] = dict(w=.32, ratio=round(b.height / b.width, 3), footX=dict(dragon=.4, fenix=.36)[n], footY=.93)
av.write_text(json.dumps(avatar, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
for n in 'lengua mates medio ingles'.split():
    if im := abre(f'medalla{n}'): guarda(ajusta(recorta(im, True, f'medalla{n}'), 520, 2), f'premios/marco-{n}.webp')
# El dragón lleva montado al personaje que elige el niño: una imagen por personaje. El jinete va delante del ala de atrás y detrás de todo lo demás.
# CERCA es el contorno de lo que lo tapa (ala de delante, lomo, oreja y cuernos), en píxeles del original de 2336 × 1752.
CERCA = [(500, 440), (556, 365), (640, 350), (740, 352), (900, 390), (1000, 433), (1080, 470), (1181, 545), (1181, 540), (1181, 505), (1193, 506), (1213, 527), (1226, 563), (1224, 597),
         (1220, 640), (1218, 673), (1223, 723), (1240, 777), (1267, 827), (1293, 861), (1340, 890), (1380, 886), (1420, 877), (1453, 857), (1480, 827), (1488, 817), (1467, 807), (1493, 760), (1480, 707),
         (1462, 690), (1473, 685), (1543, 695), (1573, 667), (1523, 637), (1493, 573), (1493, 540), (1507, 520), (1530, 540), (1580, 570), (1640, 500), (1700, 500), (2336, 600), (2336, 1752), (0, 1752), (0, 900)]
# Centro de la cara de cada personaje, de 0 a 1 a lo ancho de su imagen
CARA_X = dict(adam=.52, alba=.47, carla=.56, iker=.5, martin=.41, mei=.55, mohamed=.55, noa=.47, olivia=.52, pablo=.43, yusuf=.55, zoe=.49)
# Los que en su dibujo miran a la izquierda se montan invertidos, para que miren hacia donde vuela el dragón
INVERTIDOS = {'adam', 'alba', 'mei', 'mohamed', 'yusuf', 'zoe'}
if im := abre('dragon'):
    d = recorta(im); k = d.width / 2336
    m = Image.new('L', (d.width * 2, d.height * 2)); ImageDraw.Draw(m).polygon([(x * k * 2, y * k * 2) for x, y in CERCA], fill=255)
    cerca = d.copy(); cerca.putalpha(ImageChops.multiply(d.getchannel('A'), m.resize(d.size, Image.LANCZOS)))
    lienzos = {}
    for n, cara in CARA_X.items():
        f = OUT / f'personajes/{n}.webp'
        if not f.exists(): continue
        q = Image.open(f).convert('RGBA'); q = q.crop((0, 0, q.width, round(q.height * .6)))
        if n in INVERTIDOS: q, cara = q.transpose(Image.FLIP_LEFT_RIGHT), 1 - cara
        ancho = round(594 * k); q = q.resize((ancho, round(q.height * ancho / q.width)), Image.LANCZOS)
        c = d.copy(); c.alpha_composite(q, (round(1335 * k - ancho * cara), round(900 * k) - q.height)); c.alpha_composite(cerca); lienzos[n] = c
    # Todas con el mismo encuadre, para que el dragón no cambie de sitio al cambiar de personaje
    cajas = [c.getchannel('A').point(lambda v: 255 * (v > 12)).getbbox() for c in lienzos.values()]
    caja = (min(c[0] for c in cajas) - 4, max(0, min(c[1] for c in cajas) - 4), max(c[2] for c in cajas) + 5, max(c[3] for c in cajas) + 5)
    alto = round(720 * (caja[3] - caja[1]) / (caja[2] - caja[0]))
    for n, c in lienzos.items(): guarda(c.crop(caja).resize((720, alto), Image.LANCZOS), f'map/dragon-{n}.webp')
    mf = ROOT / 'cursos/1/content/manifest.json'; m = json.loads(mf.read_text(encoding='utf-8')); m['map'] |= {'ship': 'img/map/dragon-{personaje}.webp', 'shipRatio': round(alto / 720, 3)}
    mf.write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
for n, dst, tam in (('mapa', 'mapa-vertical', (1530, 2720)), ('mapa_h', 'mapa-horizontal', (2720, 1530))):
    if im := abre(n): guarda(im.resize(tam, Image.LANCZOS), f'map/{dst}.webp', 80)
for n in 'lengua mates medio ingles tesoro'.split():
    if im := abre(n): guarda(im.resize((1080, 1920), Image.LANCZOS), f'lugares/{n}.webp', 80)
    if im := abre(f'{n}_h'): guarda(im.resize((1920, 1080), Image.LANCZOS), f'lugares/{n}-h.webp', 80)
print('Listo.' if not faltan else f"Faltan {len(faltan)}: {', '.join(faltan)}")
