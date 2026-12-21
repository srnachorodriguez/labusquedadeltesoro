# Iconos y pantallas de inicio de la app de 4º a partir del icono cuadrado (1024 px, sin esquinas).
# Uso: python3 tools/authoring/iconos4.py build/icono4-1024.png
import sys, os
from PIL import Image, ImageDraw
src = Image.open(sys.argv[1] if len(sys.argv) > 1 else 'build/icono4-1024.png').convert('RGB')
BG = (27, 29, 79)  # fondo de la pantalla de inicio (índigo del icono)

def sq(n): return src.resize((n, n), Image.LANCZOS)
def rounded(n, r=.22):
    im = sq(n).convert('RGBA'); m = Image.new('L', (n * 4, n * 4), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, n * 4 - 1, n * 4 - 1], radius=int(n * 4 * r), fill=255)
    im.putalpha(m.resize((n, n), Image.LANCZOS)); return im
def circle(n):
    im = sq(n).convert('RGBA'); m = Image.new('L', (n * 4, n * 4), 0)
    ImageDraw.Draw(m).ellipse([0, 0, n * 4 - 1, n * 4 - 1], fill=255)
    im.putalpha(m.resize((n, n), Image.LANCZOS)); return im
def mk(p): os.makedirs(os.path.dirname(p), exist_ok=True); return p

# Web (PWA de /jugar4) y página de 4º
sq(192).save(mk('web/icons4/icon-192.png')); sq(512).save('web/icons4/icon-512.png'); sq(180).save('web/icons4/apple-touch-icon.png')
sq(512).save(mk('docs/img/icono4.webp'), 'WEBP', quality=88)
rounded(64).save('docs/img/favicon4.png'); sq(180).save('docs/img/apple-touch-icon4.png')

# Android (flavor cuarto): icono adaptable = dibujo entero de fondo y primer plano vacío
R = 'android/app/src/cuarto/res/'
for d, n in [('ldpi', 36), ('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)]:
    rounded(n, .18).save(mk(f'{R}mipmap-{d}/ic_launcher.png'))
    circle(n).save(f'{R}mipmap-{d}/ic_launcher_round.png')
    sq(n).save(f'{R}mipmap-{d}/ic_launcher_background.png')
    Image.new('RGBA', (n, n), (0, 0, 0, 0)).save(f'{R}mipmap-{d}/ic_launcher_foreground.png')
open(mk(f'{R}values/ic_launcher_background.xml'), 'w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#1B1D4F</color>\n</resources>\n')

# Pantallas de inicio: fondo índigo con el icono redondeado en el centro
main = 'android/app/src/main/res/'
for d in sorted(os.listdir(main)):
    f = f'{main}{d}/splash.png'
    if not d.startswith('drawable') or not os.path.exists(f): continue
    w, h = Image.open(f).size
    im = Image.new('RGB', (w, h), BG); n = int(min(w, h) * .42)
    ic = rounded(n); im.paste(ic, ((w - n) // 2, (h - n) // 2), ic)
    im.save(mk(f'{R}{d}/splash.png'))
print('Iconos de 4º listos')
