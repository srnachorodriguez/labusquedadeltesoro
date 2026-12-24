"""Piezas comunes para generar el contenido de 5º (el antiguo Egipto). Cada build_*5.py escribe una materia completa, ya en el orden en que se da en el cole.

  L = Isla(datos)
  L.zona(id, nombre, emoji, descripción)      los niveles que siguen van en esta zona
  L.n(título, emoji, (título de la ficha, texto), preguntas, gen=…, count=…, lectura=emoji, voz=texto)
    es: traducción de una lectura en inglés.
    voz: solo si no vale la lectura automática de cifras y signos de habla5.py
  L.guarda()
"""
import json
from nuevo import *
from orden import ROOT
from habla5 import habla
CURSO = 5  # comun6.py lo cambia a 6

def P(q, pic, v, r, e): return {"q": q, "pic": pic, "v": v, "r": r, "e": e}
def tres(ops, casos): return [mc(q, a, [x for x in ops if x != a], e, fixed=list(ops)) for q, a, e in casos]
def hueco(casos, q="¿Qué falta?"): return [fill(s, a, o, e, q) for s, a, o, e in casos]
def oye(en_, a, o, e): return {"q": "Escucha y elige", "en": en_, "listen": True, "a": a, "o": o, "e": e}
def resp(p, a, o, e, **k): return {"q": "Elige la respuesta", "show": p, "en": p, "a": a, "o": o, "wide": True, "e": e, "sayAfter": a, "sayLang": "en", **k}
def falta(show, a, o, e, frase, **k): return fill(show, a, o, e, sayAfter=frase, sayLang="en", **k)

class Isla:
    def __init__(self, datos): self.d, self.z = {**datos, "zones": [], "levels": []}, None
    def zona(self, id, nombre, emoji, desc): self.z = zona(id, nombre, emoji, desc); self.k = 0; self.d["zones"].append(self.z)
    def n(self, titulo, emoji, ficha, items, gen=None, count=None, lectura=None, voz=None, es=None):
        self.k += 1
        l = {"id": f"{self.d['id'][0]}{CURSO}-{self.z['id']}-{self.k}", "zone": self.z["id"], "title": titulo, "emoji": emoji}
        if count: l["count"] = count
        ing = self.d.get("lang") == "en"; dice, tit = voz or (ficha[1] if ing else habla(ficha[1])), ficha[0] if ing else habla(ficha[0])
        l["reading"] = {"kind": "lectura" if lectura else "ficha", "title": ficha[0], "emoji": lectura or "📘", "text": ficha[1], **({"vozTitulo": tit} if tit != ficha[0] else {}), **({"voz": dice} if dice != ficha[1] else {}), **({"lang": "en", "es": es} if es else {})}
        if gen: l["gen"] = gen
        l["items"] = items; vistos = set()
        for it in items:
            assert it["e"].strip(), (l["id"], it["q"])
            c = json.dumps({k: v for k, v in it.items() if k != "e"}, ensure_ascii=False, sort_keys=True); assert c not in vistos, (l["id"], "repetida", it["q"]); vistos.add(c)
        assert len(items) + sum(g["n"] for g in gen or []) >= 10, (l["id"], "pocas preguntas")
        self.d["levels"].append(l)
    def guarda(self):
        OUT = ROOT / f'cursos/{CURSO}/content/islands{CURSO}'; OUT.mkdir(parents=True, exist_ok=True)
        (OUT / f"{self.d['id']}.json").write_text(json.dumps(self.d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
        print(self.d["id"], len(self.d["levels"]), "niveles,", sum(len(l["items"]) for l in self.d["levels"]), "preguntas escritas")
