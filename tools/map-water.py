"""Calcula por dónde puede navegar el barco en cada mapa y dónde atraca en cada isla.

Lee las imágenes de www/content/manifest.json (map.layouts), detecta el agua por color y guarda:
  - layout.water: rejilla de casillas navegables (el casco del barco cabe entero en el agua),
    codificada en base64, que app usa para buscar la ruta más corta sin cruzar islas;
  - layout.islands[id].dock: punto de la playa donde atraca el barco (desplazamiento desde x, y).

Para el atraque parte del dock actual de cada isla y avanza hacia la isla hasta tocar la arena.
Ejecútalo después de cambiar un mapa o mover una isla:
    python tools/map-water.py            (necesita: pip install pillow numpy scipy)
    python tools/map-water.py --preview  (además guarda dist/rutas-<mapa>.png con todas las rutas)
"""
import base64, json, math, sys, heapq
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parent.parent
MAN = ROOT / 'www/content/manifest.json'
Q = 4            # se trabaja a 1/4 de resolución
CELL = 24        # tamaño de casilla de la rejilla en píxeles del mapa

def water_mask(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.int16)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mn = np.minimum(np.minimum(r, g), b); mx = np.maximum(np.maximum(r, g), b)
    blue = (b > r + 12) & (g > r)
    white = (mn > 190) & (mx - mn < 45)
    h, wd = blue.shape
    down = lambda m: m[:h - h % Q, :wd - wd % Q].reshape(h // Q, Q, wd // Q, Q).mean((1, 3)) > .5
    blue, white = down(blue), down(white)
    # La espuma blanca cuenta como agua solo pegada al agua (no la nieve de la montaña ni el humo)
    w = blue | (white & nd.binary_dilation(blue, iterations=4))
    w = nd.binary_opening(w, iterations=1)
    lab, n = nd.label(w)
    sizes = nd.sum(w, lab, range(1, n + 1))
    return lab == (1 + int(np.argmax(sizes)))   # solo el mar abierto (sin charcas ni cascadas)

def ellipse(rx, ry):
    y, x = np.ogrid[-ry:ry + 1, -rx:rx + 1]
    return (x / rx) ** 2 + (y / ry) ** 2 <= 1

def hull(ship_w):
    # Casco del barco (el barco se dibuja apoyado en el punto, centrado en horizontal)
    rx, ry, up = ship_w * .20, ship_w * .07, ship_w * .05
    return max(2, round(rx / Q)), max(2, round(ry / Q)), round(up / Q)

def free_map(sea, ship_w):
    rx, ry, up = hull(ship_w)
    er = nd.binary_erosion(sea, structure=ellipse(rx + 1, ry + 1), border_value=0)
    out = np.zeros_like(er); out[up:] = er[:-up or None]   # del centro del casco al punto de apoyo
    return out & sea

def footprint_frac(sea, x, y, ship_w):
    rx, ry, up = hull(ship_w)
    cx, cy = int(x / Q), int(y / Q) - up
    e = ellipse(rx, ry)
    y0, x0 = cy - ry, cx - rx
    h, w = sea.shape
    if y0 < 0 or x0 < 0 or y0 + e.shape[0] > h or x0 + e.shape[1] > w: return 0
    return sea[y0:y0 + e.shape[0], x0:x0 + e.shape[1]][e].mean()

def find_dock(sea, isl, ship_w, dist):
    # Desde el centro de la isla hacia su dock actual: el primer punto donde el casco ya flota es la playa
    cx, cy = isl['x'], isl['y']
    dx, dy = isl.get('dock', [300, 120])
    n = int(math.hypot(dx, dy) * 1.6 / 4)
    ux, uy = dx / math.hypot(dx, dy), dy / math.hypot(dx, dy)
    for i in range(n):
        x, y = cx + ux * i * 4, cy + uy * i * 4
        # tiene que flotar aquí y seguir flotando mar adentro (no en una charca o un río de la isla)
        qy, qx = min(int(y / Q), dist.shape[0] - 1), min(int(x / Q), dist.shape[1] - 1)
        if dist[qy, qx] * Q <= 70 and all(footprint_frac(sea, x + ux * k, y + uy * k, ship_w) >= .6 for k in (0, 20, 40, 60)):
            return [round(x - cx), round(y - cy)]
    return [round(dx), round(dy)]

def grid(free, W, H):
    cols, rows = math.ceil(W / CELL), math.ceil(H / CELL)
    g = np.zeros((rows, cols), bool)
    for r in range(rows):
        for c in range(cols):
            y, x = int((r + .5) * CELL / Q), int((c + .5) * CELL / Q)
            if y < free.shape[0] and x < free.shape[1]: g[r, c] = free[y, x]
    return g

def astar(g, a, b):
    rows, cols = g.shape
    def near(p):
        if g[p]: return p
        best = min(zip(*np.nonzero(g)), key=lambda q: (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2)
        return tuple(best)
    a, b = near(a), near(b)
    openq, came, cost = [(0, a)], {a: None}, {a: 0}
    while openq:
        _, cur = heapq.heappop(openq)
        if cur == b: break
        for dr in (-1, 0, 1):
            for dc in (-1, 0, 1):
                if not dr and not dc: continue
                nx = (cur[0] + dr, cur[1] + dc)
                if not (0 <= nx[0] < rows and 0 <= nx[1] < cols) or not g[nx]: continue
                c = cost[cur] + (1.414 if dr and dc else 1)
                if c < cost.get(nx, 1e9):
                    cost[nx] = c; came[nx] = cur
                    heapq.heappush(openq, (c + math.hypot(nx[0] - b[0], nx[1] - b[1]), nx))
    out, p = [], b
    while p is not None: out.append(p); p = came.get(p)
    return out[::-1]

def link_grid(g, sea_g):
    """El barco se mueve sin cortar esquinas: une las zonas que solo se tocan en diagonal."""
    g = g.copy()
    while True:
        lab, n = nd.label(g)   # vecindad de 4
        if n < 2: return g
        sizes = nd.sum(g, lab, range(1, n + 1))
        big = [k + 1 for k in range(n) if sizes[k] >= 20]
        if len(big) < 2: return g
        added = False
        rows, cols = g.shape
        for r in range(rows - 1):
            for c in range(cols):
                for dc in (-1, 1):
                    c2 = c + dc
                    if not (0 <= c2 < cols) or not (g[r, c] and g[r + 1, c2]): continue
                    a, b = lab[r, c], lab[r + 1, c2]
                    if a == b or a not in big or b not in big: continue
                    # casilla de paso: la que más agua tenga
                    opts = [(r, c2), (r + 1, c)]
                    rr, cc = max(opts, key=lambda o: sea_g[o])
                    g[rr, cc] = True; added = True
        if not added: return g

def grid_frac(sea, W, H):
    # fracción de agua en cada casilla (para elegir por dónde unir)
    cols, rows = math.ceil(W / CELL), math.ceil(H / CELL)
    k = CELL // Q if CELL % Q == 0 else max(1, round(CELL / Q))
    out = np.zeros((rows, cols))
    for r in range(rows):
        for c in range(cols):
            blk = sea[r * k:(r + 1) * k, c * k:(c + 1) * k]
            out[r, c] = blk.mean() if blk.size else 0
    return out

def main():
    preview = '--preview' in sys.argv
    man = json.loads(MAN.read_text(encoding='utf-8'))
    for name, L in man['map']['layouts'].items():
        sea = water_mask(ROOT / 'www' / L['image'])
        sw = L.get('shipWidth', 200)
        free = free_map(sea, sw)
        lab, n = nd.label(free, structure=np.ones((3, 3)))
        if n > 1: free = lab == (1 + int(np.argmax(nd.sum(free, lab, range(1, n + 1)))))   # solo el mar conectado
        dist = nd.distance_transform_edt(~free)   # distancia a la zona navegable
        for id_, isl in L['islands'].items():
            isl['dock'] = find_dock(sea, isl, sw, dist)
        g = link_grid(grid(free, L['w'], L['h']), grid_frac(sea, L['w'], L['h']))
        bits = np.packbits(g.flatten())
        L['water'] = {'cell': CELL, 'cols': g.shape[1], 'rows': g.shape[0], 'bits': base64.b64encode(bits.tobytes()).decode()}
        print(f'{name}: rejilla {g.shape[1]}×{g.shape[0]}, {g.mean():.0%} navegable, atraques: ' +
              ', '.join(f"{k} {v['dock']}" for k, v in L['islands'].items()))
        if preview:
            im = Image.open(ROOT / 'www' / L['image']).convert('RGB')
            d = ImageDraw.Draw(im)
            ids = list(L['islands'])
            for i, a in enumerate(ids):
                for b in ids[i + 1:]:
                    pa = L['islands'][a]; pb = L['islands'][b]
                    A = (pa['x'] + pa['dock'][0], pa['y'] + pa['dock'][1]); B = (pb['x'] + pb['dock'][0], pb['y'] + pb['dock'][1])
                    cells = astar(g, (int(A[1] // CELL), int(A[0] // CELL)), (int(B[1] // CELL), int(B[0] // CELL)))
                    pts = [A] + [((c + .5) * CELL, (r + .5) * CELL) for r, c in cells] + [B]
                    d.line(pts, fill=(255, 60, 60), width=6)
            for k, v in L['islands'].items():
                x, y = v['x'] + v['dock'][0], v['y'] + v['dock'][1]
                d.ellipse((x - 18, y - 18, x + 18, y + 18), fill=(255, 220, 0))
            (ROOT / 'dist').mkdir(exist_ok=True)
            im.resize((im.width // 3, im.height // 3)).save(ROOT / f'dist/rutas-{name}.png')
    MAN.write_text(json.dumps(man, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

if __name__ == '__main__':
    main()
