"""Piezas comunes para generar el contenido de 1º (El tesoro encantado).

En 1º muchos niños aún no leen, así que cada pregunta se puede oír:
  q     lo que se ve            say    lo que se oye, si no es lo mismo que q
  mudo  no se ofrece oír las opciones ni la palabra (el ejercicio es leerlas)
  tal   no se pasa a mayúsculas aunque lo pidan los ajustes (el ejercicio va de mayúsculas)
Los dibujos llevan su nombre en «names» para poder oírlo.
"""
import json
import random
from pathlib import Path
from orden import aplica
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'cursos/1/content/islands1'

DIB = dict(x.split('=') for x in """
abeja=🐝 avión=✈️ árbol=🌳 araña=🕷️ anillo=💍 arcoíris=🌈 autobús=🚌 ardilla=🐿️ águila=🦅 abrigo=🧥 ajedrez=♟️
elefante=🐘 estrella=⭐ erizo=🦔 escoba=🧹 enchufe=🔌 espaguetis=🍝
iglesia=⛪ isla=🏝️ imán=🧲
oso=🐻 ojo=👁️ oveja=🐑 oreja=👂 ola=🌊 olla=🍲
uva=🍇 unicornio=🦄 uno=1️⃣
mano=✋ mono=🐵 moto=🏍️ manzana=🍎 mariposa=🦋 melón=🍈 montaña=⛰️ mapa=🗺️ medalla=🏅 murciélago=🦇 miel=🍯 maíz=🌽 mochila=🎒 martillo=🔨 micrófono=🎤
pato=🦆 pan=🍞 pelota=⚽ piña=🍍 pera=🍐 pie=🦶 perro=🐶 pez=🐟 pulpo=🐙 pizza=🍕 plátano=🍌 puerta=🚪 pincel=🖌️ pollito=🐥 pingüino=🐧 piano=🎹 paloma=🕊️ paraguas=☂️ payaso=🤡 pintalabios=💄
luna=🌙 león=🦁 libro=📖 lápiz=✏️ limón=🍋 lobo=🐺 llave=🔑 lupa=🔍 lechuga=🥬 lengua=👅 lazo=🎀 loro=🦜 leche=🥛 lluvia=🌧️
sol=☀️ seta=🍄 sandía=🍉 serpiente=🐍 sombrero=👒 semáforo=🚦 sirena=🧜‍♀️ sofá=🛋️ siete=7️⃣ seis=6️⃣ saxofón=🎷
tomate=🍅 tortuga=🐢 tigre=🐯 taza=☕ tren=🚂 tambor=🥁 tarta=🎂 tijeras=✂️ tiburón=🦈 teléfono=☎️ taxi=🚕 tractor=🚜 tele=📺 toro=🐂 trompeta=🎺 tornillo=🔩
dado=🎲 dedo=☝️ delfín=🐬 diente=🦷 dinosaurio=🦕 dragón=🐉 dinero=💰 dos=2️⃣
nube=☁️ nariz=👃 naranja=🍊 nieve=❄️ nueve=9️⃣ niño=👦 niña=👧 noria=🎡
barco=⛵ bota=👢 bici=🚲 ballena=🐋 bebé=👶 bombero=👨‍🚒 búho=🦉 bolso=👜 boca=👄 bombilla=💡 brazo=💪 bandera=🚩 buzón=📮 blusa=👚 brújula=🧭 bailarina=💃
vaca=🐄 vela=🕯️ volcán=🌋 violín=🎻 vestido=👗
flor=🌸 fresa=🍓 fuego=🔥 fantasma=👻 fuente=⛲
hada=🧚‍♀️ huevo=🥚 hoja=🍃 helado=🍦 hormiga=🐜 hueso=🦴 hamburguesa=🍔 hospital=🏥 helicóptero=🚁
rana=🐸 ratón=🐭 rosa=🌹 rey=🤴 reloj=⏰ regalo=🎁 robot=🤖 rinoceronte=🦏
queso=🧀 casa=🏠 coche=🚗 cama=🛏️ cuchara=🥄 conejo=🐰 corona=👑 caballo=🐴 camello=🐫 campana=🔔 cerdo=🐷 cereza=🍒 ciervo=🦌 cebra=🦓 cabra=🐐 coco=🥥 cohete=🚀 corazón=❤️ cuaderno=📓 cangrejo=🦀 caracol=🐌 cocodrilo=🐊 castillo=🏰 cactus=🌵 calabaza=🎃 calcetines=🧦 cinco=5️⃣ circo=🎪 camión=🚚 camiseta=👕 cámara=📷 chocolate=🍫
zapato=👞 zanahoria=🥕 zorro=🦊
gato=🐱 gallina=🐔 gallo=🐓 guitarra=🎸 gorila=🦍 guantes=🧤 gusano=🐛 gota=💧 gafas=👓 globo=🎈 galleta=🍪 gorra=🧢 girasol=🌻 genio=🧞‍♂️
jirafa=🦒 jabalí=🐗 kiwi=🥝 koala=🐨 kárate=🥋 wifi=📶 boxeo=🥊 pijama=👚 osito=🧸 bocadillo=🥪 pastilla=💊 sobre=✉️ silbato=📣
""".split())
del DIB['pijama'], DIB['silbato']   # sin un dibujo claro
NOM = {}
for _w, _e in DIB.items():
    assert _e not in NOM, (_w, _e)
    NOM[_e] = _w

R = random.Random(1)
def P(w): return DIB[w]
def cap(s): return s[0].upper() + s[1:]
def limpia(d): return {k: v for k, v in d.items() if v is not None}

def mc(q, a, o, e, **k): return limpia({"q": q, "a": a, "o": o, "e": e, **k})
def tf(q, a, e, **k): return limpia({"t": "tf", "q": q, "a": a, "e": e, **k})
def num(q, a, e, **k): return limpia({"t": "num", "q": q, "a": a, "e": e, **k})
def match(q, p, e, **k): return limpia({"t": "match", "q": q, "p": p, "e": e, **k})
def order(q, a, e, sep=" ", **k): return limpia({"t": "order", "q": q, "a": a, "sep": sep, "e": e, **k})
def sort(q, g, e, **k): return limpia({"t": "sort", "q": q, "g": g, "e": e, **k})
def fill(show, a, o, e, q="¿Qué falta?", **k): return limpia({"t": "fill", "q": q, "show": show, "a": a, "o": o, "e": e, **k})

def toca(q, w, otras, e, **k):
    """Tocar el dibujo correcto. w y otras son palabras de DIB."""
    return mc(q, P(w), [P(x) for x in otras], e, **k)
def oye(w, otras, e=None, **k):
    """Se oye una palabra y se busca escrita."""
    return mc("Escucha y toca la palabra.", w, otras, e or f"Aquí pone «{w}».", say=f"Toca la palabra «{w}».", mudo=True, **k)
def cual(w, otras, e=None, **k):
    """Se ve un dibujo y se busca su palabra."""
    return mc("¿Qué palabra es la del dibujo?", w, otras, e or f"Es «{w}».", pic=P(w), mudo=True, **k)
def lee(w, otras, **k):
    """Se lee una palabra y se busca su dibujo."""
    return mc("Lee la palabra y toca su dibujo.", P(w), [P(x) for x in otras], f"Pone «{w}».", show=w, mudo=True, **k)
def falta(hueco, l, o, e=None, **k):
    """falta('_ato', 'g', ['p'])"""
    w = hueco.replace('_', l)
    if w in DIB: k.setdefault('pic', P(w))
    return fill(hueco.replace('_', '___'), l, o, e or f"Se escribe «{w}».", say=f"¿Qué falta en la palabra «{w}»?", mudo=True, **k)
def une(*ws, q="Une cada palabra con su dibujo."):
    return match(q, [[w, P(w)] for w in ws], f"{cap(', '.join(ws[:-1]))} y {ws[-1]}.", mudo=True)
def silabas(s, **k):
    w = s.replace('-', '')
    if w in DIB: k.setdefault('pic', P(w))
    return order("Ordena las sílabas.", s.split('-'), f"{s}: «{w}».", sep="", say=f"Ordena las sílabas de la palabra «{w}».", mudo=True, **k)

def ficha(title, text, emoji="📘"): return {"kind": "ficha", "title": title, "emoji": emoji, "text": text}
def lectura(title, emoji, text, **k): return {"kind": "lectura", "title": title, "emoji": emoji, "text": text, **k}

def nombres(L, extra):
    """Nombre de cada dibujo usado como opción, para poder oírlo. Avisa si falta alguno."""
    usados, faltan = {}, set()
    def mira(x):
        if not isinstance(x, str) or any(c.isalnum() and not ('0' <= c <= '9' and '\u20e3' in x) for c in x): return
        if not any(ord(c) > 0x2100 for c in x): return
        n = extra.get(x) or NOM.get(x)
        if n: usados[x] = n
        else: faltan.add(x)
    for l in L:
        for it in l.get('items', []):
            for x in [it.get('a')] + it.get('o', []) + it.get('fixed', []) if it.get('t', 'mc') not in ('order',) else it['a']: mira(x)
            for p in it.get('p', []): mira(p[0]); mira(p[1])
            for g in it.get('g', []):
                mira(g[0])
                for x in g[1]: mira(x)
    if faltan: raise SystemExit(f"Dibujos sin nombre: {' '.join(sorted(faltan))}")
    return usados

def guarda(island, L, zonas, extra=None):
    """zonas: [(zona, "id id…")], en el orden en que se dan en el cole (orden.py)."""
    for l in L:
        assert l.get('reading'), l['id']
        l.setdefault('count', 6)
    island = {k: v for k, v in island.items() if k != 'zones'}
    island.update(zones=[], names=nombres(L, extra or {}), levels=L)
    aplica(1, island, zonas)
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"{island['id']}.json").write_text(json.dumps(island, ensure_ascii=False, indent=1), encoding='utf-8')
    n = [len(l.get('items', [])) for l in L]
    print(f"{island['id']}: {len(L)} niveles, {sum(n)} preguntas escritas (de {min(n)} a {max(n)} por nivel)")
