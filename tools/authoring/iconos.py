"""Iconos y pantallas de arranque de un curso a partir de su ilustración cuadrada.
Uso: python tools/authoring/iconos.py <original> <flavor> <carpeta de iconos web> <color de fondo #rrggbb>
Escribe android/app/src/<flavor>/res (icono, icono redondo, capas y splash) y <carpeta de iconos web>.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
ROOT = Path(__file__).resolve().parents[2]
orig, flavor, web, color = sys.argv[1:5]
ico = Image.open(orig).convert('RGB').resize((1024, 1024), Image.LANCZOS)
RES = ROOT / 'android/app/src' / flavor / 'res'; WEB = ROOT / web; WEB.mkdir(parents=True, exist_ok=True)

def mascara(radio, n=1024):
    m = Image.new('L', (n * 2, n * 2)); ImageDraw.Draw(m).rounded_rectangle((0, 0, n * 2 - 1, n * 2 - 1), radio * n * 2, fill=255)
    return m.resize((n, n), Image.LANCZOS)
def con(m): im = ico.convert('RGBA'); im.putalpha(m); return im
redondeado, redondo = con(mascara(.22)), con(mascara(.5))
def guarda(im, f, tam): f.parent.mkdir(parents=True, exist_ok=True); im.resize(tam, Image.LANCZOS).save(f, optimize=True)

for d, n in dict(ldpi=36, mdpi=48, hdpi=72, xhdpi=96, xxhdpi=144, xxxhdpi=192).items():
    b = RES / f'mipmap-{d}'
    guarda(redondeado, b / 'ic_launcher.png', (n, n)); guarda(redondo, b / 'ic_launcher_round.png', (n, n))
    guarda(ico, b / 'ic_launcher_background.png', (n, n)); guarda(Image.new('RGBA', (8, 8)), b / 'ic_launcher_foreground.png', (n, n))
TAM = dict(ldpi=(240, 320), mdpi=(320, 480), hdpi=(480, 800), xhdpi=(720, 1280), xxhdpi=(960, 1600), xxxhdpi=(1280, 1920))
def splash(f, tam):
    im = Image.new('RGB', tam, color); n = round(min(tam) * .42); i = redondeado.resize((n, n), Image.LANCZOS)
    im.paste(i, ((tam[0] - n) // 2, (tam[1] - n) // 2), i); f.parent.mkdir(parents=True, exist_ok=True); im.save(f, optimize=True)
for noche in ('', '-night'):
    for d, (a, l) in TAM.items():
        splash(RES / f'drawable-port{noche}-{d}/splash.png', (a, l)); splash(RES / f'drawable-land{noche}-{d}/splash.png', {'ldpi': (320, 240)}.get(d, (l, a)))
splash(RES / 'drawable/splash.png', (320, 480)); splash(RES / 'drawable-night/splash.png', (320, 240))
for f, n, im in (('icon-512.png', 512, ico), ('icon-192.png', 192, ico), ('apple-touch-icon.png', 180, ico), ('favicon.png', 64, redondeado)): guarda(im, WEB / f, (n, n))
