"""Ayudas para añadir niveles a un curso cuyo JSON ya no sale de sus build_*.py (2º y 4º). Lo usan nuevos2.py y nuevos4.py.

  L = Niveles(curso)               L.nivel(isla, id, título, emoji, ficha, preguntas, gen=…, count=…)
  L.guarda({isla: [(zona, "id id…")]})   añade o sustituye los niveles nuevos y pone el orden (orden.py). Se puede ejecutar las veces que haga falta.
"""
import json
from orden import aplica, ROOT

def mc(q, a, o, e, **k): return {"q": q, "a": a, "o": o, "e": e, **k}
def tf(q, a, e, **k): return {"t": "tf", "q": q, "a": a, "e": e, **k}
def fill(show, a, o, e, q="Completa la frase", **k): return {"t": "fill", "q": q, "show": show, "a": a, "o": o, "e": e, **k}
def order(q, a, e, **k): return {"t": "order", "q": q, "a": a if isinstance(a, list) else a.split(), **({} if isinstance(a, list) else {"sep": " "}), "e": e, **k}
def match(q, p, e, **k): return {"t": "match", "q": q, "p": [list(x) for x in p], "e": e, **k}
def sort(q, g, e, **k): return {"t": "sort", "q": q, "g": [[n, list(x)] for n, x in g], "e": e, **k}
def num(q, a, e, **k): return {"t": "num", "q": q, "a": a, "e": e, **k}
def toca(q, frase, a, e, **k): return {"t": "tap", "q": q, "w": frase.split('|'), "a": a, "e": e, **k}
def G(g, n=4, **k): return {"g": g, "n": n, **k}
def zona(id, nombre, emoji, descripcion): return {"id": id, "name": nombre, "emoji": emoji, "description": descripcion}

def vocab(V):
    """V: (inglés, dibujo o None, español). Escuchar, significado y cómo se dice, como el resto de niveles de inglés."""
    out, dib = [], [v for v in V if v[1]]
    for i, (en, pic, es) in enumerate(V):
        o = [V[(i + k) % len(V)] for k in (1, 2)]
        if pic and len(dib) > 2:
            j = dib.index((en, pic, es)); d = [dib[(j + k) % len(dib)][1] for k in (1, 2)]
            out.append({"q": "Escucha y elige", "en": en, "listen": True, "a": pic, "o": d, "e": f"{en} = {es} {pic}"})
        out.append({"q": "¿Qué significa?", "en": en, "show": en, "a": es, "o": [x[2] for x in o], "e": f"{en} significa «{es.rstrip('.')}»."})
        out.append({"q": f"¿Cómo se dice «{es}» en inglés?", **({"pic": pic} if pic else {}), "a": en, "o": [x[0] for x in o], "e": f"«{es}» en inglés es «{en.rstrip('.')}».", "sayAfter": en, "sayLang": "en"})
    return out
def en(frase, es, o, e=None, **k):
    """¿Qué significa «frase»?"""
    return {"q": f"¿Qué significa «{frase.rstrip('.')}»?", "en": frase, "a": es, "o": o, "wide": True, "e": e or f"«{frase.rstrip('.')}» significa «{es.rstrip('.')}».", **k}
def di(es, frase, o, **k):
    return {"q": f"¿Cómo se dice «{es}»?", "a": frase, "o": o, "wide": True, "e": frase, "sayAfter": frase, "sayLang": "en", **k}
def forma(es, frase, *alt): return {"t": "order", "q": f"Ordena: «{es}»", "a": frase.split(), **({"alt": [x.split() for x in alt]} if alt else {}), "sep": " ", "e": frase, "sayAfter": frase, "sayLang": "en"}
def une(p, e="Repasa las palabras en inglés."): return {"t": "match", "q": "Une cada palabra con su significado", "enSide": "L", "p": [list(x) for x in p], "e": e}

class Niveles:
    def __init__(self, curso):
        self.curso, self.base = str(curso), ROOT / ('www/content' if str(curso) == '2' else f'cursos/{curso}/content')
        self.islas = {r['id']: r['file'].split('content/')[1] for r in json.loads((self.base / 'manifest.json').read_text(encoding='utf-8'))['islands']}
        self.nuevos = {i: [] for i in self.islas}
    def nivel(self, isla, id, titulo, emoji, ficha, items, gen=None, count=None, lectura=None):
        l = {"id": id, "zone": "", "title": titulo, "emoji": emoji}
        if count: l["count"] = count
        if ficha: l["reading"] = {"kind": "cuento" if lectura else "ficha", "title": ficha[0], "emoji": lectura or "📘", "text": ficha[1]}
        if gen: l["gen"] = gen
        l["items"] = items
        self.nuevos[isla].append(l)
    def guarda(self, orden, voz=None):
        """voz: {nivel: texto} lo que se oye cuando la ficha lleva signos o cifras que no se pueden leer tal cual."""
        for l in (l for n in self.nuevos.values() for l in n if l['id'] in (voz or {})): l['reading']['voz'] = voz[l['id']]
        for isla, f in self.islas.items():
            p = self.base / f; txt = p.read_text(encoding='utf-8'); d = json.loads(txt)
            ids = {l['id'] for l in self.nuevos[isla]}
            d['levels'] = [l for l in d['levels'] if l['id'] not in ids] + self.nuevos[isla]
            aplica(self.curso, d, orden[isla])
            ind = len(txt.split('\n')[1]) - len(txt.split('\n')[1].lstrip())
            p.write_text(json.dumps(d, ensure_ascii=False, indent=ind) + ('\n' if txt.endswith('\n') else ''), encoding='utf-8')
            print(isla, len(d['levels']), 'niveles,', len(ids), 'nuevos')
