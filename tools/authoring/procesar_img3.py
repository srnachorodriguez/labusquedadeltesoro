"""Prepara las ilustraciones de 3º: recorta los fondos blancos y las guarda en cursos/3/img a su tamaño final.
Uso: python tools/authoring/procesar_img3.py [carpeta con los originales]   (por defecto, img3/)
Hace lo que pueda con lo que haya: lo que falte lo dice al final. Necesita numpy, scipy y Pillow.
"""
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw
from scipy import ndimage as ndi
ROOT = Path(__file__).resolve().parents[2]
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'img3'
OUT = ROOT / 'cursos/3/img'
for d in ('personajes', 'mascots', 'premios', 'map', 'lugares'): (OUT / d).mkdir(parents=True, exist_ok=True)
faltan = []
# Nombre del original cuando no coincide con el de la app
ORIGINAL = dict(jimena='p01', alvaro='p02', amaya='p03', rayan='p04', julia='p05', thiago='p06', lin='p07', unai='p08', salma='p09', adrian='p10', rocio='p11', samuel='p12',
                canela='c1', pincho='c2', bellota='c3', gotita='c4', lunares='c5', musgo='c6', tilo='c7', romero='c8', zarza='c9',
                medallalengua='m1', medallamates='m2', medallaciencias='m3', medallasociedad='m4', medallaingles='m5', luciernaga='i1', buho='i2', mapa='map', mapa_h='map_h')

def abre(n):
    """La imagen «n», venga en .jpeg, .jpg, .png o .webp"""
    n = ORIGINAL.get(n, n)
    f = next((SRC / f'{n}{e}' for e in ('.jpeg', '.jpg', '.png', '.webp') if (SRC / f'{n}{e}').exists()), None)
    if not f: faltan.append(n); return None
    return Image.open(f).convert('RGB')

# Dibujos blancos con el contorno abierto por algún sitio: el fondo no puede colarse por rendijas
ABIERTOS = set()
# Dibujos con huecos blancos encerrados (entre el brazo y el cuerpo, entre las hojas del marco…)
HUECOS = {'jimena', 'amaya', 'rayan', 'lin', 'rocio', 'bellota', 'romero', 'medallalengua'}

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
HOMBRO = dict(jimena=(.19, .42), alvaro=(.1, .42), amaya=(.14, .41), rayan=(.15, .43), julia=(.15, .42), thiago=(.1, .425),
              lin=(.1, .42), unai=(.14, .46), salma=(.12, .44), adrian=(.08, .42), rocio=(.14, .41), samuel=(.1, .43))
av = ROOT / 'cursos/3/content/avatar.json'; avatar = json.loads(av.read_text(encoding='utf-8'))
for p in avatar['pirates']:
    if im := abre(p['id']):
        body = ajusta(recorta(im, n=p['id']), 440); guarda(body, f"personajes/{p['id']}.webp"); guarda(cara(body), f"personajes/{p['id']}-cara.webp")
        fx, fy = HOMBRO[p['id']]; p.update(size=list(body.size), shoulder=[round(440 * fx), round(body.height * fy)])
for n in 'canela pincho bellota gotita lunares musgo tilo romero zarza'.split():
    if im := abre(n): guarda(ajusta(recorta(im, n=n), 520), f'mascots/{n}.webp')
for n in ('luciernaga', 'buho'):
    if im := abre(n):
        b = ajusta(recorta(im, n=n), 300); guarda(b, f'premios/{n}.webp')
        next(q for q in avatar['pets'] if q['id'] == n)['posa'] = dict(w=.27, ratio=round(b.height / b.width, 3), footX=.5, footY=.95)
av.write_text(json.dumps(avatar, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
for n in 'lengua mates ciencias sociedad ingles'.split():
    if im := abre(f'medalla{n}'): guarda(ajusta(recorta(im, True, f'medalla{n}'), 520, 2), f'premios/marco-{n}.webp')
# El globo lleva dentro al personaje que elige el niño: una imagen por personaje. Va delante del interior de la cesta y detrás de su borde.
# DELANTE es el borde de arriba de la parte de delante de la cesta, en píxeles del original de 2048 × 2048.
DELANTE = [(580, 1585), (635, 1572), (700, 1600), (815, 1603), (832, 1590), (1025, 1593), (1210, 1587), (1226, 1605), (1350, 1592), (1410, 1572), (1470, 1585), (1470, 2048), (580, 2048)]
# Para que quepa de cintura para arriba, la vela se achata un poco (hasta BOCA) y las cuerdas se alargan (de BOCA a CESTA)
BOCA, CESTA, ACHATA, ALARGA = 1172, 1500, .86, 330
# ALTO_P: alto del personaje entero; ASOMA: qué parte de él asoma por encima de la cesta; CENTRO: su eje, a lo ancho del dibujo
ALTO_P, ASOMA = 1290, .56
CENTRO = dict(jimena=.52, julia=.5)
if im := abre('globo'):
    d = recorta(im, True, 'globo', dentro=(1024, 1330)); k = d.width / 2048
    m = Image.new('L', (d.width * 2, d.height * 2)); ImageDraw.Draw(m).polygon([(x * k * 2, y * k * 2) for x, y in DELANTE], fill=255)
    cerca = d.copy(); cerca.putalpha(ImageChops.multiply(d.getchannel('A'), m.resize(d.size, Image.LANCZOS)))
    def estira(c):
        y1, y2 = round(BOCA * k), round(CESTA * k); a = c.crop((0, 0, c.width, y1)); b = c.crop((0, y1, c.width, y2)); r = c.crop((0, y2, c.width, c.height))
        a = a.resize((a.width, round(a.height * ACHATA)), Image.LANCZOS); b = b.resize((b.width, b.height + round(ALARGA * k)), Image.LANCZOS)
        o = Image.new('RGBA', (c.width, a.height + b.height + r.height)); o.paste(a, (0, 0)); o.paste(b, (0, a.height)); o.paste(r, (0, a.height + b.height)); return o, a.height + b.height - y2
    d, baja = estira(d); cerca, _ = estira(cerca); lienzos = {}
    for p in avatar['pirates']:
        f = OUT / f"personajes/{p['id']}.webp"
        if not f.exists(): continue
        q = Image.open(f).convert('RGBA'); alto = q.height; q = q.crop((0, 0, q.width, round(alto * (ASOMA + .025))))
        # Todos a la misma altura: el dibujo se escala por alto, no por ancho (hay capas y coletas que ensanchan)
        esc = ALTO_P * k / alto; q = q.resize((round(q.width * esc), round(q.height * esc)), Image.LANCZOS)
        c = d.copy(); c.alpha_composite(q, (round(1024 * k - q.width * CENTRO.get(p['id'], .5)), round(1590 * k) + baja - round(ALTO_P * k * ASOMA))); c.alpha_composite(cerca); lienzos[p['id']] = c
    # Todas con el mismo encuadre, para que el globo no cambie de sitio al cambiar de personaje
    caja = d.getchannel('A').point(lambda v: 255 * (v > 12)).getbbox(); caja = (caja[0] - 4, caja[1] - 4, caja[2] + 5, caja[3] + 5); alto = round(520 * (caja[3] - caja[1]) / (caja[2] - caja[0]))
    for n, c in lienzos.items(): guarda(c.crop(caja).resize((520, alto), Image.LANCZOS), f'map/globo-{n}.webp')
    mf = ROOT / 'cursos/3/content/manifest.json'; m = json.loads(mf.read_text(encoding='utf-8')); m['map'] |= {'ship': 'img/map/globo-{personaje}.webp', 'shipRatio': round(alto / 520, 3)}
    mf.write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
for n, dst, tam in (('mapa', 'mapa-vertical', (1530, 2720)), ('mapa_h', 'mapa-horizontal', (2720, 1530))):
    if im := abre(n): guarda(im.resize(tam, Image.LANCZOS), f'map/{dst}.webp', 80)
for n in 'lengua mates ciencias sociedad ingles tesoro'.split():
    if im := abre(n): guarda(im.resize((1080, 1920), Image.LANCZOS), f'lugares/{n}.webp', 80)
    if im := abre(f'{n}_h'): guarda(im.resize((1920, 1080), Image.LANCZOS), f'lugares/{n}-h.webp', 80)
print('Listo.' if not faltan else f"Faltan {len(faltan)}: {', '.join(faltan)}")
