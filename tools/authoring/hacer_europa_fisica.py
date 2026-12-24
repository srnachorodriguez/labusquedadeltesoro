"""Ríos y sierras de Europa para tocar en el mapa. Misma proyección que hacer_mapas.py.
  python tools/authoring/hacer_europa_fisica.py /carpeta/con/ne_10m_rivers_lake_centerlines.geojson"""
import json, math, sys
from pathlib import Path
from shapely.geometry import shape, box
from shapely.ops import unary_union, linemerge
D = Path(sys.argv[1]); AQUI = Path(__file__).parent
c = lambda x, y: (math.radians(x), math.log(math.tan(math.pi / 4 + math.radians(y) / 2)))
X0, Y1, K = c(-25, 0)[0], c(0, 71.5)[1], 240
def E(x, y): a, b = c(x, y); return f'{(a - X0) * K:.1f} {(Y1 - b) * K:.1f}'
RIOS = {'Danube': 'Danubio', 'Donau': 'Danubio', 'Duna': 'Danubio', 'Dunaj': 'Danubio', 'Dunav': 'Danubio', 'Dunărea': 'Danubio', 'Rhine': 'Rin', 'Rhein': 'Rin', 'Rijn': 'Rin', 'Volga': 'Volga', 'Thames': 'Támesis', 'Seine': 'Sena', 'Loire': 'Loira', 'Rhône': 'Ródano', 'Rhne': 'Ródano', 'Po': 'Po', 'Vistula': 'Vístula', 'Wisla': 'Vístula', 'Wisła': 'Vístula', 'Elbe': 'Elba', 'Dnieper': 'Dniéper', 'Dnipro': 'Dniéper', 'Dnepr': 'Dniéper'}
r = {}
for fn in ('ne_10m_rivers_lake_centerlines', 'ne_10m_rivers_europe'):
    for f in json.loads((D / f'{fn}.geojson').read_text(encoding='utf-8'))['features']:
        p = f['properties']; n = RIOS.get(p.get('name')) or RIOS.get(p.get('name_en'))
        if n and f['geometry']:
            g = shape(f['geometry']).intersection(box(-25, 34.3, 45, 71.5))
            if not g.is_empty: r.setdefault(n, []).append(g)
def linea(gs):
    g = unary_union(gs); g = linemerge(g) if g.geom_type == 'MultiLineString' else g
    return ''.join('M' + 'L'.join(E(*q[:2]) for q in l.simplify(.06).coords) for l in (g.geoms if hasattr(g, 'geoms') else [g]) if l.length > .15)
SIERRAS = {'Alpes': [(6.6, 44.2), (6.9, 45.8), (9, 46.5), (12, 47), (15, 47.2)], 'Pirineos': [(-1.4, 43), (.9, 42.6), (2.6, 42.4)], 'Apeninos': [(8.8, 44.4), (11.5, 44), (13.5, 42.3), (15.8, 40.4), (16.3, 39)], 'Cárpatos': [(18.5, 49.3), (21, 49.2), (24, 48.2), (25.6, 46.8), (25.4, 45.6), (22.8, 45.4)], 'Alpes Escandinavos': [(7.5, 60.5), (10, 62.6), (14, 65.5), (18.5, 68.6)], 'Balcanes': [(22.8, 43.3), (25, 42.8), (27.4, 42.8)], 'Cáucaso': [(39.5, 44), (42.3, 43.3), (44.8, 42.6)]}
(AQUI / 'europa-fisica.json').write_text(json.dumps({'info': 'Ríos de Natural Earth (dominio público), con hacer_europa_fisica.py.', 'rios': {n: linea(g) for n, g in r.items()}, 'sierras': {n: 'M' + 'L'.join(E(*q) for q in s) for n, s in SIERRAS.items()}}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print({n: len(linea(g)) for n, g in r.items()})
