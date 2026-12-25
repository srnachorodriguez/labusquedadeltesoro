"""Prepara las ilustraciones de 5º: recorta los fondos blancos y las guarda en cursos/5/img a su tamaño final.
Uso: python tools/authoring/procesar_img5.py [carpeta con los originales]   (por defecto, img5/)
Hace lo que pueda con lo que haya: lo que falte lo dice al final. Necesita numpy, scipy y Pillow.
"""
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageOps
from scipy import ndimage as ndi
ROOT = Path(__file__).resolve().parents[2]
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'img5'
OUT = ROOT / 'cursos/5/img'
for d in ('personajes', 'mascots', 'premios', 'map', 'lugares'): (OUT / d).mkdir(parents=True, exist_ok=True)
faltan = []
# Nombre del original cuando no coincide con el de la app
ORIGINAL = dict(valeria='p01', gael='p02', nour='p03', karim='p04', candela='p05', nicolas='p06', aisha='p07', marcos='p08', emma='p09', haru='p10', triana='p11', elias='p12',
                nefer='c1', duna='c2', ibi='c3', coco='c4', hapi='c5', zerda='c6', ra='c7', brinco='c9', tuta='c10',
                medallalengua='m1', medallamates='m2', medallaciencias='m3', medallasociedad='m4', medallaingles='m5', escarabajo='i1', esfinge='i2', coche='jeep', mapa='map', mapa_h='map_h')

def abre(n):
    """La imagen «n», venga en .jpeg, .jpg, .png o .webp"""
    n = ORIGINAL.get(n, n)
    f = next((SRC / f'{n}{e}' for e in ('.jpeg', '.jpg', '.png', '.webp') if (SRC / f'{n}{e}').exists()), None)
    if not f: faltan.append(n); return None
    return Image.open(f).convert('RGB')

# Dibujos blancos con el contorno abierto por algún sitio: el fondo no puede colarse por rendijas
ABIERTOS = set()
# Dibujos con huecos blancos encerrados (entre el brazo y el cuerpo, entre las hojas del marco…)
HUECOS = {'valeria', 'karim', 'candela', 'aisha', 'marcos', 'triana', 'elias', 'nour', 'gael', 'haru', 'ibi', 'escarabajo', 'esfinge', 'coco'}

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
        puro, k = ndi.label((mn > 249) & ~bg); idx = range(1, k + 1)
        for i in 1 + np.where(ndi.sum(puro > 0, puro, idx) > 50)[0]:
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
HOMBRO = dict(valeria=(.82, .44), gael=(.82, .42), nour=(.82, .42), karim=(.84, .43), candela=(.8, .42), nicolas=(.14, .43), aisha=(.82, .42),
              marcos=(.84, .44), emma=(.86, .43), haru=(.82, .43), triana=(.78, .42), elias=(.84, .42))
av = ROOT / 'cursos/5/content/avatar.json'; avatar = json.loads(av.read_text(encoding='utf-8'))
for p in avatar['pirates']:
    if im := abre(p['id']):
        body = ajusta(recorta(im, n=p['id']), 440); guarda(body, f"personajes/{p['id']}.webp"); guarda(cara(body), f"personajes/{p['id']}-cara.webp")
        fx, fy = HOMBRO[p['id']]; p.update(size=list(body.size), shoulder=[round(440 * fx), round(body.height * fy)])
for n in 'nefer duna ibi coco hapi zerda ra brinco tuta'.split():
    if im := abre(n): guarda(ajusta(recorta(im, n=n), 520), f'mascots/{n}.webp')
for n in ('escarabajo', 'esfinge'):
    if im := abre(n):
        b = ajusta(recorta(im, n=n), 300); guarda(b, f'premios/{n}.webp')
        next(q for q in avatar['pets'] if q['id'] == n)['posa'] = dict(w=.27, ratio=round(b.height / b.width, 3), footX=.5, footY=.95)
av.write_text(json.dumps(avatar, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
for n in 'lengua mates ciencias sociedad ingles'.split():
    if im := abre(f'medalla{n}'): guarda(ajusta(recorta(im, True, f'medalla{n}'), 520, 2), f'premios/marco-{n}.webp')
# El coche lleva dentro al personaje que elige el niño: una imagen por personaje. Va delante del asiento y detrás del costado y del volante.
# DELANTE: el costado del coche por debajo del hueco de la puerta. VOLANTE: el volante, que queda por delante de las manos. En píxeles del original de 2048 × 2048.
DELANTE = [(560, 1142), (780, 1142), (822, 1156), (850, 1190), (873, 1238), (905, 1310), (930, 1352), (960, 1366), (1190, 1366), (1228, 1350), (1245, 1320), (1258, 1235), (1290, 1215), (1290, 1560), (560, 1560)]
VOLANTE = [(1118, 1175), (1118, 1120), (1165, 1050), (1205, 1010), (1238, 1008), (1240, 1050), (1262, 1105), (1262, 1150), (1230, 1150), (1185, 1120), (1165, 1175)]
# ALTO_P: alto del personaje entero; ASOMA: qué parte de él se ve por encima del borde de la puerta; CENTRO: su eje, a lo ancho del dibujo
ALTO_P, ASOMA, BASE, EJE = 1500, .56, 1375, 1010
CENTRO = dict()
# El coche va hacia la derecha y los personajes están dibujados mirando a la izquierda: dentro del coche van girados. Estos ya miran de frente.
DE_FRENTE = {'nicolas'}
if im := abre('coche'):
    d = recorta(im, n='coche'); k = d.width / 2048
    def mascara(poli):
        m = Image.new('L', (d.width * 2, d.height * 2)); ImageDraw.Draw(m).polygon([(x * k * 2, y * k * 2) for x, y in poli], fill=255); return m.resize(d.size, Image.LANCZOS)
    cerca = d.copy(); cerca.putalpha(ImageChops.multiply(d.getchannel('A'), ImageChops.lighter(mascara(DELANTE), mascara(VOLANTE)))); lienzos = {}
    for p in avatar['pirates']:
        f = OUT / f"personajes/{p['id']}.webp"
        if not f.exists(): continue
        q = Image.open(f).convert('RGBA'); q = q if p['id'] in DE_FRENTE else ImageOps.mirror(q); alto = q.height; q = q.crop((0, 0, q.width, round(alto * ASOMA)))
        # Todos a la misma altura: el dibujo se escala por alto, no por ancho (hay sombreros y coletas que ensanchan)
        esc = ALTO_P * k / alto; q = q.resize((round(q.width * esc), round(q.height * esc)), Image.LANCZOS)
        a = np.asarray(q)[..., 3]; cols = np.where(a[int(a.shape[0] * .9)] > 12)[0]; eje = CENTRO.get(p['id']); eje = eje * q.width if eje else (cols[0] + cols[-1]) / 2
        c = Image.new('RGBA', d.size); c.alpha_composite(d); c.alpha_composite(q, (round(EJE * k - eje), max(0, round((BASE - ALTO_P * ASOMA) * k)))); c.alpha_composite(cerca); lienzos[p['id']] = c
    # Todas con el mismo encuadre, para que el coche no cambie de sitio al cambiar de personaje
    todo = Image.new('L', d.size)
    for c in lienzos.values(): todo = ImageChops.lighter(todo, c.getchannel('A'))
    caja = todo.point(lambda v: 255 * (v > 12)).getbbox(); caja = (caja[0] - 4, caja[1] - 4, caja[2] + 5, caja[3] + 5); alto = round(520 * (caja[3] - caja[1]) / (caja[2] - caja[0]))
    for n, c in lienzos.items(): guarda(c.crop(caja).resize((520, alto), Image.LANCZOS), f'map/coche-{n}.webp')
    mf = ROOT / 'cursos/5/content/manifest.json'; m = json.loads(mf.read_text(encoding='utf-8')); m['map'] |= {'ship': 'img/map/coche-{personaje}.webp', 'shipRatio': round(alto / 520, 3)}
    mf.write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
for n, dst, tam in (('mapa', 'mapa-vertical', (1530, 2720)), ('mapa_h', 'mapa-horizontal', (2720, 1530))):
    if im := abre(n): guarda(im.resize(tam, Image.LANCZOS), f'map/{dst}.webp', 80)
for n in 'lengua mates ciencias sociedad ingles tesoro'.split():
    if im := abre(n): guarda(im.resize((1080, 1920), Image.LANCZOS), f'lugares/{n}.webp', 80)
    if im := abre(f'{n}_h'): guarda(im.resize((1920, 1080), Image.LANCZOS), f'lugares/{n}-h.webp', 80)
print('Listo.' if not faltan else f"Faltan {len(faltan)}: {', '.join(faltan)}")
