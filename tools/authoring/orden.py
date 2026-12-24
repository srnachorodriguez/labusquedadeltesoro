"""Pone los niveles de una materia en el orden en que se dan en el cole, sin cambiar sus id (el progreso guardado depende de ellos).

  aplica(curso, isla, zonas)   zonas: [(zona, "id id id…")], con todos los niveles de la isla

A los niveles que ya estaban publicados les añade:
  tras   el nivel que iba justo antes en el orden viejo («» si era el primero): quien lo tuviera superado conserva este abierto (content.js › ponAlDia)
  piece  la pieza del tesoro que ya daban, que antes salía de su posición
"""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
ANTES = json.loads((ROOT / 'tools/authoring/orden_antes.json').read_text(encoding='utf-8'))

def fnv(s):
    h = 0x811c9dc5
    for c in s: h = ((h ^ ord(c)) * 0x01000193) & 0xffffffff
    return h

def aplica(curso, isla, zonas):
    base = ROOT / ('www/content' if str(curso) == '2' else f'cursos/{curso}/content')
    todas = json.loads((base / 'treasure.json').read_text(encoding='utf-8'))['pieces']
    propias = [p['id'] for p in todas if p.get('island') == isla['id']]
    pool = [p['id'] for p in todas if p.get('island') in (None, isla['id'])]
    antes = ANTES.get(str(curso), {}).get(isla['id'], [])
    por = {l['id']: l for l in isla['levels']}
    orden = [(z['id'], x) for z, ids in zonas for x in ids.split()]
    nuevos = [x for _, x in orden]
    assert len(set(nuevos)) == len(nuevos), ('repetidos', [x for x in nuevos if nuevos.count(x) > 1])
    assert set(nuevos) == set(por), ('sobran', set(nuevos) - set(por), 'faltan', set(por) - set(nuevos))
    assert set(antes) <= set(por), ('se ha perdido un nivel publicado', set(antes) - set(por))
    fijas = {}
    for zona, i in orden:
        l = por[i]; l['zone'] = zona
        k = antes.index(i) if i in antes else None
        l.pop('tras', None)
        if 'piece' not in l or l.get('piece') in pool:
            l['piece'] = propias[k] if k is not None and k < len(propias) else pool[fnv(i) % len(pool)]
        if k is not None: l['tras'] = antes[k - 1] if k else ''
    isla['zones'] = [z for z, _ in zonas]
    isla['levels'] = [por[i] for i in nuevos]
    return isla
