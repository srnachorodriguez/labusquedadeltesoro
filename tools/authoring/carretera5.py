"""5º: carretera por la que va el coche en cada mapa. Guarda en cursos/5/content/manifest.json la rejilla «water» (las casillas por donde puede pasar)
y el sitio donde aparca en cada lugar. El trazado va por el centro de la carretera dibujada: si cambia un mapa, hay que volver a marcarlo.
Uso: python tools/authoring/carretera5.py [--ver carpeta]   (con --ver guarda el mapa con el trazado encima)
"""
import base64
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
ROOT = Path(__file__).resolve().parents[2]
CELL, ANCHO = 12, 30 # tamaño de la casilla y anchura del carril, en píxeles del mapa
# Tramos en píxeles del mapa reducido (1125 × 2000 y 2000 × 1125). En el vertical, la carretera de detrás de la ciudad no se usa: no se ve.
E = 1.36
TRAMOS = {
    'vertical': dict(
        lengua=[(398, 642), (380, 668)],
        norte=[(745, 535), (712, 550), (660, 540), (610, 543), (560, 560), (510, 585), (450, 610), (400, 640), (380, 668)],
        oeste=[(380, 668), (330, 695), (270, 725), (243, 760), (240, 800), (265, 840), (320, 868), (375, 890), (410, 920), (420, 950)],
        tesoro=[(420, 950), (470, 942), (540, 935), (600, 922), (645, 912)],
        sur=[(420, 950), (400, 985), (375, 1015), (378, 1050), (410, 1090), (450, 1130), (470, 1175), (468, 1230), (440, 1282)],
        ciencias=[(440, 1282), (390, 1302), (330, 1325), (270, 1345), (225, 1350)],
        puente=[(440, 1282), (500, 1290), (580, 1310), (660, 1345), (725, 1392), (790, 1412), (840, 1430)],
        ciudad=[(840, 1430), (900, 1430), (945, 1405), (958, 1370), (945, 1330), (900, 1285), (862, 1250), (858, 1222), (880, 1203)]),
    'horizontal': dict(
        lengua=[(648, 465), (640, 482)],
        norte=[(1322, 420), (1260, 422), (1200, 412), (1150, 398), (1090, 388), (1030, 385), (970, 395), (880, 412), (800, 422), (720, 440), (640, 482)],
        oeste=[(640, 482), (590, 520), (550, 565), (530, 620), (535, 680), (560, 740), (600, 790), (640, 815)],
        ciencias=[(640, 815), (605, 845), (580, 880), (540, 900), (498, 910)],
        sur=[(640, 815), (700, 822), (750, 835)],
        tesoro=[(750, 835), (775, 795), (830, 768), (900, 755), (980, 750), (1050, 735)],
        puente=[(750, 835), (820, 860), (900, 870), (980, 890), (1050, 920), (1100, 935), (1165, 930)],
        ingles=[(1165, 930), (1180, 975), (1215, 1015), (1280, 1040), (1365, 1048)],
        este=[(1165, 930), (1250, 895), (1330, 850), (1400, 795), (1445, 735), (1465, 670), (1450, 600), (1420, 540), (1380, 485), (1340, 445), (1322, 420)],
        ciudad=[(1450, 725), (1530, 722), (1620, 728), (1712, 710)])}
APARCA = {'vertical': dict(lengua=(398, 642), mates=(745, 535), tesoro=(500, 940), ciencias=(225, 1350), sociedad=(880, 1203), ingles=(840, 1430)),
          'horizontal': dict(lengua=(628, 492), mates=(1350, 455), tesoro=(900, 755), ciencias=(498, 910), sociedad=(1712, 710), ingles=(1365, 1048))}
mf = ROOT / 'cursos/5/content/manifest.json'; m = json.loads(mf.read_text(encoding='utf-8'))
for n, L in m['map']['layouts'].items():
    im = Image.new('L', (L['w'], L['h'])); d = ImageDraw.Draw(im); r = ANCHO / 2
    for t in TRAMOS[n].values():
        p = [(x * E, y * E) for x, y in t]; d.line(p, fill=255, width=ANCHO)
        for x, y in p: d.ellipse((x - r, y - r, x + r, y + r), fill=255)
    a = np.asarray(im) > 0; filas, cols = -(-L['h'] // CELL), -(-L['w'] // CELL)
    libre = np.array([[a[min(L['h'] - 1, f * CELL + CELL // 2), min(L['w'] - 1, c * CELL + CELL // 2)] for c in range(cols)] for f in range(filas)])
    L['water'] = {'cell': CELL, 'cols': cols, 'rows': filas, 'bits': base64.b64encode(np.packbits(libre.flatten()).tobytes()).decode()}
    for i, (x, y) in APARCA[n].items(): q = L['islands'][i]; q['dock'] = [round(x * E) - q['x'], round(y * E) - q['y']]
    if '--ver' in sys.argv:
        f = Image.open(ROOT / 'cursos/5' / L['image']).convert('RGB'); f.paste((230, 0, 90), mask=Image.fromarray((np.kron(libre, np.ones((CELL, CELL), bool))[:L['h'], :L['w']] * 150).astype(np.uint8)))
        f.save(Path(sys.argv[sys.argv.index('--ver') + 1]) / f'carretera-{n}.png')
mf.write_text(json.dumps(m, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('Carretera guardada')
