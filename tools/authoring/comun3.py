"""Piezas comunes para generar el contenido de 3º (el bosque mágico).
Todas las preguntas llevan explicación (e): es obligatoria en cada pieza.
"""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'cursos/3/content/islands3'

def limpia(d): return {k: v for k, v in d.items() if v is not None}
def mc(q, a, o, e, **k): return limpia({"q": q, "a": a, "o": o, "e": e, **k})
def tf(q, a, e, **k): return limpia({"t": "tf", "q": q, "a": a, "e": e, **k})
def num(q, a, e, **k): return limpia({"t": "num", "q": q, "a": a, "e": e, **k})
def fill(show, a, o, e, q="¿Qué falta?", **k):
    if show.endswith("___."): show = show[:-1]  # el punto final se quedaría solo en otra línea
    return limpia({"t": "fill", "q": q, "show": show, "a": a, "o": o, "e": e, **k})
def match(q, p, e, **k): return limpia({"t": "match", "q": q, "p": [list(x) for x in p], "e": e, **k})
def order(q, a, e, sep=" ", **k): return limpia({"t": "order", "q": q, "a": a, "sep": sep, "e": e, **k})
def sort(q, g, e, **k): return limpia({"t": "sort", "q": q, "g": [[n, x.split('|') if isinstance(x, str) else x] for n, x in g], "e": e, **k})
def letra(hueco, l, o, regla=None, pic=None, q="¿Qué falta?"):
    """Palabra con hueco: letra('_aballo', 'c', ['k'])"""
    w = hueco.replace('_', l)
    return fill(hueco.replace('_', '___'), l, o, f"Se escribe «{w}».{' ' + regla if regla else ''}", q, pic=pic)
def silabas(s, pic=None):
    n, w = s.count('-') + 1, s.replace('-', '')
    return order("Ordena las sílabas", s.split('-'), f"{s}: «{w}» tiene {n} sílabas.", sep="", pic=pic)
def gen(g, n, **k): return {"g": g, "n": n, **k}

def ficha(title, *lineas): return {"kind": "ficha", "title": title, "emoji": "📘", "text": '\n'.join(lineas)}
def lectura(title, emoji, *parrafos, **k): return {"kind": "lectura", "title": title, "emoji": emoji, "text": '\n'.join(parrafos), **k}

def nivel(id, zone, title, emoji, reading, items=(), gen=None, count=None):
    return limpia({"id": id, "zone": zone, "title": title, "emoji": emoji, "count": count, "reading": reading, "items": list(items) or None, "gen": gen})

def guarda(island, L):
    zonas = [z['id'] for z in island['zones']]; orden = []
    for l in L:
        assert l['zone'] in zonas, l['id']
        if l['zone'] not in orden: orden.append(l['zone'])
        vistos = set()
        for it in l.get('items', []):
            assert it['e'].strip(), (l['id'], it['q'])
            k = json.dumps([it['q'], it.get('show'), it.get('en'), it.get('pic'), it.get('picSvg'), it.get('a') or it.get('p') or it.get('g')], ensure_ascii=False)
            assert k not in vistos, (l['id'], 'repetida', it['q'], it.get('show')); vistos.add(k)
    assert orden == zonas, orden
    island['levels'] = L
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"{island['id']}.json").write_text(json.dumps(island, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    n = [len(l.get('items', [])) + sum(g['n'] for g in l.get('gen') or []) for l in L]
    print(f"{island['id']}: {len(L)} niveles, {sum(len(l.get('items', [])) for l in L)} preguntas escritas; por nivel, de {min(n)} a {max(n)}")
