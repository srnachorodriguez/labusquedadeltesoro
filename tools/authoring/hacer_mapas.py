"""Contornos para las preguntas de tocar el mapa: comunidades autónomas, ríos y sierras de España, y países de Europa.
Lee los GeoJSON de Natural Earth (dominio público) de la carpeta que se le pasa y escribe mapas.json.
  python tools/authoring/hacer_mapas.py /carpeta/con/ne_10m_admin_1_states_provinces.geojson…"""
import json, math, sys
from pathlib import Path
from shapely.geometry import shape, box, LineString
from shapely.ops import unary_union, linemerge
D = Path(sys.argv[1]); AQUI = Path(__file__).parent
lee = lambda n: json.loads((D / f'{n}.geojson').read_text(encoding='utf-8'))['features']

def proy(lon0, lat1, k, lat_m): c = math.cos(math.radians(lat_m)); return lambda x, y: (round((x - lon0) * c * k, 1), round((lat1 - y) * k, 1))
def camino(g, P, tol, minimo=0):
    out = ''
    for p in (g.geoms if hasattr(g, 'geoms') else [g]):
        if p.area < minimo: continue
        p = p.simplify(tol); r = [P(*q[:2]) for q in p.exterior.coords]; out += 'M' + 'L'.join(f'{x} {y}' for x, y in r) + 'Z'
    return out
def centro(g, P): p = max(g.geoms, key=lambda q: q.area) if hasattr(g, 'geoms') else g; return P(*p.representative_point().coords[0])

# España: península y Baleares, con Canarias en un recuadro
NOM = {'Foral de Navarra': 'Navarra', 'Valenciana': 'Comunidad Valenciana', 'Murcia': 'Región de Murcia', 'Madrid': 'Comunidad de Madrid', 'Islas Baleares': 'Islas Baleares', 'Canary Is.': 'Canarias'}
reg = {}; vecinos = []
for f in lee('ne_10m_admin_1_states_provinces'):
    p = f['properties']
    if p['adm0_a3'] == 'ESP': reg.setdefault(NOM.get(p['region'], p['region']), []).append(shape(f['geometry']).buffer(.004))
P, PC = proy(-9.4, 43.95, 23.2, 40), proy(-18.3, 29.5, 15, 28)
esp = {'ancho': 260, 'alto': 192, 'comunidades': {}}
for n, gs in reg.items():
    if n in ('Ceuta', 'Melilla'): continue
    g = unary_union(gs); can = n == 'Canarias'
    Q = (lambda x, y: (round(PC(x, y)[0] + 168, 1), round(PC(x, y)[1] + 155, 1))) if can else P
    esp['comunidades'][n] = {'d': camino(g, Q, .02 if not can else .03, .01), 'c': centro(g, Q)}
P0 = lambda c: [P(*q) for q in c]
rios = {}
for fn in ('ne_10m_rivers_europe', 'ne_10m_rivers_lake_centerlines'):
    for f in lee(fn):
        n = {'Tejo': 'Tajo', 'Mio': 'Miño', 'Minho': 'Miño', 'Miño': 'Miño'}.get(f['properties']['name'], f['properties']['name'])
        if n in ('Miño', 'Duero', 'Tajo', 'Guadiana', 'Guadalquivir', 'Ebro', 'Júcar', 'Segura', 'Turia') and f['geometry']:
            g = shape(f['geometry']).intersection(box(-9.4, 35.9, 3.4, 43.9))
            if not g.is_empty: rios.setdefault(n, []).append(g)
esp['rios'] = {}
for n, gs in rios.items():
    g = unary_union(gs); g = linemerge(g) if g.geom_type == 'MultiLineString' else g
    esp['rios'][n] = ''.join('M' + 'L'.join(f'{x} {y}' for x, y in P0(q.simplify(.02).coords)) for q in (g.geoms if hasattr(g, 'geoms') else [g]))
SIERRAS = {'Pirineos': [(-1.4, 43.0), (-.3, 42.75), (.9, 42.6), (2.4, 42.35)], 'Cordillera Cantábrica': [(-6.6, 43.0), (-5.3, 43.05), (-4.2, 43.05), (-3.4, 43.0)], 'Macizo Galaico': [(-7.9, 43.2), (-7.4, 42.6), (-7.3, 42.1)], 'Sistema Ibérico': [(-3.0, 42.2), (-2.2, 41.8), (-1.6, 40.9), (-.7, 40.3)], 'Sistema Central': [(-6.5, 40.3), (-5.2, 40.3), (-4.1, 40.8), (-3.2, 41.15)], 'Montes de Toledo': [(-5.3, 39.5), (-4.5, 39.5), (-3.9, 39.45)], 'Sierra Morena': [(-6.7, 38.0), (-5.6, 38.15), (-4.3, 38.35), (-3.2, 38.45)], 'Sistemas Béticos': [(-5.5, 36.7), (-4.2, 37.0), (-3.1, 37.15), (-2.3, 37.7), (-1.3, 38.3), (-.4, 38.7)], 'Cordillera Costero-Catalana': [(.7, 41.0), (1.6, 41.5), (2.5, 41.85)]}
esp['sierras'] = {n: P0(c) for n, c in SIERRAS.items()}
esp['picos'] = {n: P(*c) for n, c in {'Mulhacén': (-3.31, 37.05), 'Aneto': (.66, 42.63)}.items()}
esp['ciudades'] = {n: P(*c) for n, c in {'Madrid': (-3.7, 40.42), 'Sevilla': (-5.98, 37.39), 'Córdoba': (-4.78, 37.88), 'Granada': (-3.6, 37.18), 'Toledo': (-4.02, 39.86)}.items()}

# Europa por países
c = lambda x, y: (math.radians(x), math.log(math.tan(math.pi / 4 + math.radians(y) / 2)))
X0, Y1 = c(-25, 0)[0], c(0, 71.5)[1]; K = 240
def E(x, y): a, b = c(x, y); return round((a - X0) * K, 1), round((Y1 - b) * K, 1)
marco = box(-25, 34.3, 45, 71.5); eur = {}
UE = 'AUT BEL BGR CYP CZE DEU DNK ESP EST FIN FRA GRC HRV HUN IRL ITA LTU LUX LVA MLT NLD POL PRT ROU SVK SVN SWE'.split()
for f in lee('ne_50m_admin_0_countries'):
    p = f['properties']; g = shape(f['geometry']).buffer(0).intersection(marco)
    if g.is_empty: continue
    d = camino(g, E, .12, .12 if p['ADM0_A3'] not in ('MLT', 'LUX') else 0)
    if d: eur[p['NAME_ES']] = {'d': d, 'c': centro(g, E), 'ue': p['ADM0_A3'] in UE, 'europa': p['CONTINENT'] == 'Europe' or p['ADM0_A3'] == 'CYP'}
an, al = E(45, 34.3)
(AQUI / 'mapas.json').write_text(json.dumps({'info': 'Datos de Natural Earth (dominio público), simplificados con hacer_mapas.py.', 'espana': esp, 'europa': {'ancho': round(an), 'alto': round(al), 'paises': eur}}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(len(esp['comunidades']), esp['rios'].keys(), len(eur), an, al)
