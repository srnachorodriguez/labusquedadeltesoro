"""Genera cursos/3/content/islands3/mates.json (El claro de los números, 3º de Primaria).
Basado en los saberes básicos MAT.2.* de la Orden de 30 de mayo de 2023 (Andalucía).
Muchas cuentas las hace la app al momento (www/js/generators.js); aquí van las que llevan dibujo propio o hay que elegir a mano.
Los id de nivel no deben cambiar nunca (el progreso guardado depende de ellos).
Uso: python tools/authoring/build_mates3.py
"""
import random
from math import cos, sin, pi
from comun3 import *
R = random.Random(3)

ISLA = {"id": "mates", "name": "El claro de los números", "short": "Matemáticas", "emoji": "🧮", "color": "#d98a1f",
 "description": "Números hasta el 9999, las cuatro operaciones, medidas, formas, gráficos y problemas.",
 "zones": [
  {"id": "num", "name": "Los números", "emoji": "🔢", "description": "Hasta el 9999: leer, descomponer, comparar y redondear."},
  {"id": "sum", "name": "Sumas y restas", "emoji": "➕", "description": "Cuentas en vertical, la prueba de la resta y cálculo mental."},
  {"id": "mul", "name": "Multiplicar", "emoji": "✖️", "description": "Las tablas, por 10 y por 100, y multiplicar por una cifra."},
  {"id": "med", "name": "Medir", "emoji": "📏", "description": "Longitud, peso, capacidad, tiempo y dinero."},
  {"id": "rep", "name": "Repartir", "emoji": "🍰", "description": "Dividir, el resto y las primeras fracciones."},
  {"id": "for", "name": "Formas y datos", "emoji": "🔺", "description": "Polígonos, cuerpos, planos, gráficos y el azar."},
  {"id": "pro", "name": "Problemas", "emoji": "🧩", "description": "Leer, pensar, calcular y comprobar."}]}
L = []
def N(*a, **k): L.append(nivel(*a, **k))

U = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split()
D = 'x x x treinta cuarenta cincuenta sesenta setenta ochenta noventa'.split()
C = 'x ciento doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos'.split()
def letras(n):
    if n < 30: return U[n]
    if n < 100: return D[n // 10] + (f" y {U[n % 10]}" if n % 10 else '')
    if n == 100: return 'cien'
    if n < 1000: return C[n // 100] + (' ' + letras(n % 100) if n % 100 else '')
    return ('mil' if n < 2000 else letras(n // 1000) + ' mil') + (' ' + letras(n % 1000) if n % 1000 else '')

# ---------- Dibujos ----------
T = '#1b2a38'; COL = ['#e8587a', '#3f8fd6', '#57a83d', '#e9a51f', '#8e6bc4']
def svg(w, h, body): return f'<svg viewBox="0 0 {w} {h}">{body}</svg>'
def txt(x, y, t, s=20, **k): return f'<text x="{x:g}" y="{y:g}" font-size="{s}" font-weight="700" text-anchor="middle" fill="{k.get("fill", T)}">{t}</text>'
def lin(x1, y1, x2, y2, c=T, w=4, extra=''): return f'<path d="M{x1:g} {y1:g}L{x2:g} {y2:g}" stroke="{c}" stroke-width="{w}" stroke-linecap="round" fill="none"{extra}/>'

def bloques(m, c, d=0, u=0):
    """Cubos de mil y placas de cien, como en el cole."""
    o, x = '', 6
    for _ in range(m):
        o += f'<path d="M{x} 26l16 -16h54v54l-16 16h-54z" fill="#e8587a" stroke="{T}" stroke-width="3" stroke-linejoin="round"/><path d="M{x} 26h54v54M{x + 54} 26l16 -16" stroke="{T}" stroke-width="3" fill="none"/>' + txt(x + 27, 59, '1000', 17, fill='#fff'); x += 80
    fila = 0
    for i in range(c):
        o += f'<rect x="{x + (i % 5) * 36}" y="{10 + i // 5 * 38}" width="31" height="31" rx="3" fill="#f3c04b" stroke="{T}" stroke-width="2.5"/>' + txt(x + (i % 5) * 36 + 15.5, 30 + i // 5 * 38, '100', 12)
    x += min(c, 5) * 36 + (6 if c else 0)
    for i in range(d): o += f'<rect x="{x + i * 14}" y="10" width="9" height="70" rx="2" fill="#7cc36a" stroke="{T}" stroke-width="2"/>'
    x += d * 14 + (4 if d else 0)
    for i in range(u): o += f'<rect x="{x + i % 3 * 16}" y="{12 + i // 3 * 18}" width="11" height="11" rx="2" fill="#6fb6e8" stroke="{T}" stroke-width="2"/>'
    x += min(u, 3) * 16
    return svg(x + 4, 90, o)

def recta(n, a, b):
    """Recta entre dos decenas o centenas con la marca del número."""
    X = lambda v: 24 + (v - a) / (b - a) * 252
    o = lin(12, 60, 288, 60)
    for i in range(11): x = X(a + (b - a) * i / 10); o += lin(x, 60 - (12 if i % 10 == 0 else 6), x, 60 + (12 if i % 10 == 0 else 6), w=3 if i % 10 else 5)
    return svg(300, 104, o + txt(X(a), 98, a, 20) + txt(X(b), 98, b, 20) + f'<circle cx="{X(n):g}" cy="60" r="8" fill="#e8587a" stroke="{T}" stroke-width="3"/>' + txt(X(n), 38, n, 22, fill='#c22c50'))

def reparto(n, que, k, quien):
    por = 10; filas = -(-n // por); o = ''
    for i in range(n): o += f'<text x="{18 + i % por * 26}" y="{28 + i // por * 30}" font-size="22" text-anchor="middle">{que}</text>'
    y = 28 + filas * 30 + 26; w = 270 / k
    for i in range(k): o += f'<text x="{w * i + w / 2 + 2:.0f}" y="{y}" font-size="{34 if k < 7 else 26}" text-anchor="middle">{quien}</text>'
    return svg(274, y + 12, o)

def poligono(n, giro=0, r=80, c='#7cc36a'):
    p = [(100 + r * cos(giro + 2 * pi * i / n - pi / 2), 100 + r * sin(giro + 2 * pi * i / n - pi / 2)) for i in range(n)]
    return svg(200, 200, f'<path d="M{"L".join(f"{x:.0f} {y:.0f}" for x, y in p)}Z" fill="{c}" stroke="{T}" stroke-width="6" stroke-linejoin="round"/>')

def cuadricula(w, h, dentro, lado=30):
    o = f'<rect width="{w * lado + 12}" height="{h * lado + 12}" fill="#fffdf5"/>'
    for i in range(w + 1): o += lin(6 + i * lado, 6, 6 + i * lado, 6 + h * lado, '#c9bfa8', 1.5)
    for i in range(h + 1): o += lin(6, 6 + i * lado, 6 + w * lado, 6 + i * lado, '#c9bfa8', 1.5)
    return svg(w * lado + 12, h * lado + 12, o + dentro)
def enCuadricula(puntos, w=8, h=6, c='#ffd6df'):
    return cuadricula(w, h, f'<path d="M{"L".join(f"{6 + x * 30} {6 + y * 30}" for x, y in puntos)}Z" fill="{c}" stroke="#c22c50" stroke-width="5" stroke-linejoin="round"/>')
def perimetro(p): return sum(abs(a[0] - b[0]) + abs(a[1] - b[1]) for a, b in zip(p, p[1:] + p[:1]))

# ======================= LOS NÚMEROS
N("m3-num-1", "num", "Repaso hasta el 999", "💯",
  ficha("Centenas, decenas y unidades", "10 unidades forman 1 decena. 10 decenas forman 1 centena.", "347 = 3 centenas, 4 decenas y 7 unidades.", "347 = 300 + 40 + 7. Se lee trescientos cuarenta y siete."),
  gen=[gen("place", 7), gen("words", 3), gen("neighbor", 2), gen("seq", 2, steps=[10, 100], min=100, max=500)])
it = [num("¿Cuántas centenas son 1000?", 10, "10 centenas de 100 forman 1000."), num("¿Cuánto es?", 1000, "999 y uno más son 1000: llega el millar.", show="999 + 1"), num("¿Cuánto es?", 1000, "9 centenas y 1 centena son 10 centenas: 1000.", show="900 + 100"), num("¿Cuántas centenas son 2000?", 20, "Cada 1000 tiene 10 centenas: 2000 tiene 20."),
      mc("¿Cómo se llama un grupo de 10 centenas?", "un millar", ["una decena", "una unidad"], "10 centenas = 1 unidad de millar = 1000."), tf("1000 es lo mismo que 100 decenas.", True, "100 decenas de 10 son 1000.")]
for m, c in [(1, 2), (1, 5), (2, 3), (1, 8), (2, 0), (2, 6), (1, 1), (3, 0)]:
    n = m * 1000 + c * 100; it.append(num("¿Qué número es?", n, f"{m} de 1000{f' y {c} de 100' if c else ''}: {n}.", picSvg=bloques(m, c), ancho=True, hint="Cuenta primero los cubos de 1000 y después las placas de 100."))
N("m3-num-2", "num", "Llega el millar", "🧱", ficha("Mil", "10 centenas forman una unidad de millar.", "1000 se lee mil. Se escribe con un 1 y tres ceros.", "2000 dos mil, 3000 tres mil, 9000 nueve mil."), it, [gen("seq", 3, steps=[100, 1000], min=1000, max=3000, round=True)])
def nombres(ns): return match("Une cada número con su nombre", [(str(n), letras(n)) for n in ns], '; '.join(f"{n}, {letras(n)}" for n in ns) + '.')
N("m3-num-3", "num", "Números hasta el 9999", "🔟", ficha("Leer números de cuatro cifras", "Primero los miles y después el resto.", "4382: cuatro mil trescientos ochenta y dos.", "5006: cinco mil seis. Los ceros no se dicen, pero ocupan su sitio."),
  [nombres([2100, 1200, 2001]), nombres([3040, 3400, 4300]), nombres([5006, 5060, 5600]), nombres([7015, 7105, 7150]),
   mc("¿Cómo se escribe «ocho mil veinte»?", "8020", ["8200", "8002"], "Ocho mil y veinte: 8020."), mc("¿Cómo se escribe «seis mil cuatro»?", "6004", ["6400", "604"], "Seis mil y cuatro: 6004. Los ceros guardan el sitio."), num("Escribe con cifras: mil quinientos", 1500, "Mil quinientos: 1500."), num("Escribe con cifras: nueve mil trescientos dos", 9302, "Nueve mil trescientos dos: 9302.")],
  [gen("words", 6, min=1000, max=9999), gen("neighbor", 3, min=1000, max=9998)])
it = []
for n in (3452, 1786, 9241, 5638, 2917, 7364):
    p = [n // 1000 * 1000, n // 100 % 10 * 100, n // 10 % 10 * 10, n % 10]; k = R.randrange(3); q = [str(x) for x in p]; q[k] = '?'
    it.append(num(f"¿Qué número falta para formar el {n}?", p[k], f"{n} = {' + '.join(map(str, p))}.", show=' + '.join(q), small=True, hint=f"Mira la cifra de las {['unidades de millar', 'centenas', 'decenas'][k]} del {n}."))
N("m3-num-4", "num", "Descomponer", "🧩", ficha("Cada cifra vale según su sitio", "En 3452: 3 unidades de millar, 4 centenas, 5 decenas y 2 unidades.", "3452 = 3000 + 400 + 50 + 2.", "UM, C, D y U son las iniciales de cada sitio."), it, [gen("place4", 8)])
N("m3-num-5", "num", "Mayor, menor y ordenar", "⚖️", ficha("Comparar números", "Tiene más el que tiene más cifras: 1200 es mayor que 999.", "Si tienen las mismas, compara desde la izquierda: 4520 es mayor que 4390, porque 5 es mayor que 3.", "El signo se abre hacia el mayor: 8 > 5 y 5 < 8."),
  [mc("¿Cuál es el mayor?", "3210", ["3120", "3102"], "Los tres empiezan por 3. En las centenas, 2 es mayor que 1."), mc("¿Cuál es el menor?", "1000", ["1010", "1001"], "1000 es el más pequeño de los de cuatro cifras."), mc("¿Qué número está entre 4500 y 4600?", "4550", ["4650", "4450"], "4550 es mayor que 4500 y menor que 4600.")],
  [gen("compare", 6, min=1000, max=9999), gen("sortnums", 5, min=1000, max=9999)])
it = []
for n in (32, 47, 58, 83, 76, 21): a = n // 10 * 10; r = a if n % 10 < 5 else a + 10; it.append(mc(f"¿De qué decena está más cerca el {n}?", str(r), [str(2 * a + 10 - r)], f"El {n} está más cerca del {r}.", picSvg=recta(n, a, a + 10), ancho=True, fixed=[str(a), str(a + 10)], hint="Mira la recta: ¿qué lado queda más cerca del punto?"))
for n in (130, 280, 460, 720, 390, 540): a = n // 100 * 100; r = a if n % 100 < 50 else a + 100; it.append(mc(f"¿De qué centena está más cerca el {n}?", str(r), [str(2 * a + 100 - r)], f"El {n} está más cerca del {r}.", picSvg=recta(n, a, a + 100), ancho=True, fixed=[str(a), str(a + 100)], hint="Mira la recta: ¿qué lado queda más cerca del punto?"))
N("m3-num-6", "num", "Redondear", "🎯", ficha("Redondear es buscar el más cercano", "A la decena: 32 se redondea a 30 y 38, a 40.", "A la centena: 130 se redondea a 100 y 180, a 200.", "Si está justo en medio, se sube: 35 se redondea a 40."), it, [gen("roundto", 4, to=[10, 100], min=101, max=999)])
O = {1: 'primero', 2: 'segundo', 3: 'tercero', 4: 'cuarto', 5: 'quinto', 6: 'sexto', 7: 'séptimo', 8: 'octavo', 9: 'noveno', 10: 'décimo', 11: 'undécimo', 12: 'duodécimo', 13: 'decimotercero', 15: 'decimoquinto', 20: 'vigésimo'}
def ords(*n): return match("Une cada ordinal con su nombre", [(f"{x}.º", O[x]) for x in n], ', '.join(f"{x}.º {O[x]}" for x in n) + '.')
N("m3-num-7", "num", "Del primero al vigésimo", "🏁", ficha("Los ordinales", "Dicen en qué orden va algo: 1.º primero, 2.º segundo, 3.º tercero, 4.º cuarto, 5.º quinto.", "6.º sexto, 7.º séptimo, 8.º octavo, 9.º noveno, 10.º décimo.", "11.º undécimo, 12.º duodécimo, 13.º decimotercero, 20.º vigésimo."),
  [ords(1, 5, 7, 9), ords(2, 6, 8, 10), ords(3, 11, 12, 20), ords(4, 13, 15, 10), mc("En una carrera, el erizo llega justo después del séptimo. ¿En qué puesto llega?", "octavo", ["sexto", "noveno"], "Después del séptimo va el octavo.", pic="🦔"), mc("¿Qué va justo antes del décimo?", "noveno", ["undécimo", "octavo"], "Noveno, décimo, undécimo."), mc("¿Cómo se lee 12.º?", "duodécimo", ["dos décimo", "vigésimo"], "12.º se lee duodécimo."),
   order("Ordena del primero al último", ["quinto", "sexto", "séptimo", "octavo"], "Quinto, sexto, séptimo, octavo."), mc("¿Qué día es el tercer día de la semana?", "miércoles", ["martes", "jueves"], "Lunes primero, martes segundo, miércoles tercero."), mc("¿Cuál es el duodécimo mes del año?", "diciembre", ["octubre", "noviembre"], "El año tiene 12 meses: el último, el duodécimo, es diciembre.")], [gen("ordinal", 3, max=10)])

# ======================= SUMAS Y RESTAS
N("m3-sum-1", "sum", "Sumar llevando", "➕", ficha("La suma en vertical", "Se empieza por las unidades, a la derecha.", "Si pasas de 9, escribes las unidades y te llevas 1 a la columna de al lado.", "358 + 267: 8 + 7 = 15, escribo 5 y me llevo 1."), gen=[gen("add", 12, min=100, max=799, limit=999, carry=True)])
N("m3-sum-2", "sum", "Restar llevando", "➖", ficha("La resta en vertical", "Se empieza por las unidades.", "Si arriba hay menos que abajo, le sumas 10 al de arriba y te llevas 1.", "532 − 218: a 2 no le puedo quitar 8. 12 − 8 = 4 y me llevo 1."), gen=[gen("sub", 12, min=300, max=999, min2=101, max2=899, carry=True)])
it = []
for a, b in [(85, 32), (164, 41), (350, 120), (278, 135), (500, 250), (746, 304), (432, 217)]:
    it.append(num("Completa la prueba de la resta", a, f"{a - b} + {b} = {a}. Sale el número de arriba: la resta está bien.", show=f"{a} − {b} = {a - b}   →   {a - b} + {b} = ?", small=True, hint="Si la resta está bien, tiene que salir el número del que has restado."))
for a, b, r in [(90, 34, 56), (120, 45, 85), (305, 102, 203), (480, 160, 340), (610, 200, 410), (275, 150, 115)]:
    it.append(tf("¿Está bien esta resta? Haz la prueba", a - b == r, f"{r} + {b} = {r + b}. {'Sale ' + str(a) + ': está bien.' if a - b == r else 'No sale ' + str(a) + ': está mal. Lo correcto es ' + str(a - b) + '.'}", show=f"{a} − {b} = {r}", hint=f"Suma {r} + {b}. ¿Te sale {a}?"))
it.append(mc("Para comprobar 640 − 230 = 410, ¿qué cuenta haces?", "410 + 230", ["640 + 230", "410 − 230"], "Se suma el resultado con lo que has quitado: 410 + 230 = 640."))
it.append(mc("Para comprobar 98 − 45 = 53, ¿qué cuenta haces?", "53 + 45", ["98 + 45", "53 − 45"], "53 + 45 = 98: está bien."))
N("m3-sum-3", "sum", "La prueba de la resta", "🔍", ficha("Comprobar una resta", "Suma el resultado con lo que has quitado.", "Si sale el número de arriba, está bien.", "85 − 32 = 53. Prueba: 53 + 32 = 85."), it)
N("m3-sum-4", "sum", "Sumas y restas con miles", "🏔️", ficha("Con cuatro cifras", "Se hace igual, con una columna más.", "Coloca bien los números: unidades debajo de unidades.", "No hay prisa: coge papel y lápiz."), gen=[gen("add", 5, min=1000, max=6999, limit=9999), gen("sub", 5, min=3000, max=9999, min2=1000, max2=8999), gen("add", 2, min=1000, max=7999, min2=100, max2=999, limit=9999)])
it = []
def mental(s, r, e, h): it.append(num("Calcula de cabeza", r, e, show=s, hint=h))
for a, b in [(40, 50), (70, 60), (80, 90)]: mental(f"{a} + {b}", a + b, f"{a // 10} + {b // 10} = {(a + b) // 10} decenas: {a + b}.", "Quita los ceros, suma y vuelve a ponerlos.")
for a, b in [(300, 400), (500, 200), (800, 700)]: mental(f"{a} + {b}", a + b, f"{a // 100} + {b // 100} = {(a + b) // 100} centenas: {a + b}.", "Quita los ceros, suma y vuelve a ponerlos.")
for a, b in [(900, 300), (150, 50), (1000, 400), (120, 40)]: mental(f"{a} − {b}", a - b, f"{a} − {b} = {a - b}, porque {a - b} + {b} = {a}.", f"Piensa cuánto le falta al {b} para llegar al {a}.")
for a, b in [(230, 50), (460, 200), (75, 20), (328, 100)]: mental(f"{a} + {b}", a + b, f"{a} + {b} = {a + b}.", "Suma solo la parte que cambia: las decenas o las centenas.")
for a in (47, 136): mental(f"{a} + 9", a + 9, f"Sumar 9 es sumar 10 y quitar 1: {a + 10} − 1 = {a + 9}.", "Suma 10 y luego quita 1.")
N("m3-sum-5", "sum", "Cálculo mental", "🧠", ficha("Trucos para calcular de cabeza", "300 + 400: piensa 3 + 4 y añade los ceros.", "Para sumar 9, suma 10 y quita 1.", "Para restar, piensa cuánto falta."), it)

# ======================= MULTIPLICAR
N("m3-mul-1", "mul", "Tablas del 2 al 5", "🌼", ficha("Multiplicar es sumar lo mismo varias veces", "4 × 3 = 4 + 4 + 4 = 12.", "La del 2 es el doble. La del 5 acaba siempre en 0 o en 5."), gen=[gen("mul", 9, tables=[2, 3, 4, 5]), gen("emojimul", 2, emojis=["🍄", "🌰", "🍓", "🌸", "🐞"]), gen("mulsum", 2)])
N("m3-mul-2", "mul", "Tablas del 6 al 9", "🌟", ficha("Las tablas más altas", "Si no te acuerdas de una, apóyate en otra: 6 × 7 es 6 × 6 y 6 más.", "En la del 9, las cifras del resultado suman 9: 9 × 4 = 36, y 3 + 6 = 9."), gen=[gen("mul", 14, tables=[6, 7, 8, 9])])
it = [match("Une las que dan lo mismo", [(f"{a} × {b}", f"{b} × {a}") for a, b in g], "Al cambiar el orden, el resultado es el mismo.") for g in ([(4, 3), (6, 2), (5, 8)], [(7, 3), (9, 4), (2, 5)], [(8, 6), (3, 9), (7, 5)])]
for n in (4, 7, 10, 12, 20, 30): it.append(num(f"¿Cuál es el triple de {n}?", 3 * n, f"El triple es tres veces: {n} + {n} + {n} = {3 * n}.", show=f"3 × {n}", hint="Suma el número tres veces."))
for a, b in [(8, 5), (9, 7), (6, 4)]: it.append(num("¿Qué número falta?", a, f"Se puede cambiar el orden: {a} × {b} = {b} × {a}.", show=f"{a} × {b} = {b} × ?", hint="Son los mismos números, en otro orden."))
N("m3-mul-3", "mul", "Doble, triple y cambiar el orden", "🔄", ficha("Doble, triple y orden", "Doble: 2 veces. El doble de 6 es 12.", "Triple: 3 veces. El triple de 6 es 18.", "4 × 3 y 3 × 4 dan lo mismo: 12. Elige el orden que te resulte más fácil."), it, [gen("double", 4, max=50)])
it = []
for n in (4, 9, 13, 27, 45, 80): it.append(num("¿Cuánto es?", n * 10, f"Se añade un cero al final: {n * 10}.", show=f"{n} × 10", hint="Al multiplicar por 10 se añade un cero."))
for n in (3, 8, 12, 25, 60): it.append(num("¿Cuánto es?", n * 100, f"Se añaden dos ceros al final: {n * 100}.", show=f"{n} × 100", hint="Al multiplicar por 100 se añaden dos ceros."))
for n, f in [(7, 10), (15, 10), (6, 100)]: it.append(num("¿Qué número falta?", n, f"{n} × {f} = {n * f}.", show=f"? × {f} = {n * f}", hint="Quita los ceros que se han añadido."))
it.append(mc("¿Cuánto es 34 × 10?", "340", ["3410", "304"], "Se añade un cero detrás del 34: 340."))
N("m3-mul-4", "mul", "Por 10 y por 100", "🔟", ficha("Añadir ceros", "Por 10, un cero: 7 × 10 = 70.", "Por 100, dos ceros: 7 × 100 = 700."), it)
it = []
for a, b in [(23, 3), (41, 2), (32, 3), (12, 4), (43, 2), (21, 4), (33, 3), (212, 4), (121, 3), (332, 3), (413, 2), (231, 3)]:
    it.append(num("¿Cuánto es?", a * b, f"{a} × {b} = {a * b}. Se multiplica cada cifra por {b}, empezando por las unidades.", show=f"{a} × {b}", col=[a, b], op="×"))
N("m3-mul-5", "mul", "Multiplicar sin llevar", "✖️", ficha("Multiplicar en vertical", "Se multiplica cada cifra, empezando por las unidades.", "32 × 3: 3 × 2 = 6 y 3 × 3 = 9. Resultado: 96."), it)
N("m3-mul-6", "mul", "Multiplicar llevando", "🎒", ficha("Cuando te llevas", "Si el resultado pasa de 9, escribe las unidades y llévate las decenas.", "27 × 4: 4 × 7 = 28, escribo 8 y me llevo 2. 4 × 2 = 8, y 2 son 10. Resultado: 108."), gen=[gen("mulx", 6, min=13, max=99, min2=3, max2=9), gen("mulx", 5, min=112, max=499, min2=2, max2=6)])

# ======================= MEDIR
N("m3-med-1", "med", "Medir longitudes", "📏", ficha("Del milímetro al kilómetro", "1 cm = 10 mm. 1 m = 100 cm. 1 km = 1000 m.", "Milímetros para lo muy pequeño, centímetros para un lápiz, metros para una casa y kilómetros para un viaje."),
  [mc("¿Con qué medimos la distancia de Sevilla a Cádiz?", "kilómetros", ["metros", "centímetros"], "Las distancias largas se miden en kilómetros."), mc("¿Con qué medimos el largo de una hormiga?", "milímetros", ["metros", "kilómetros"], "Es muy pequeña: milímetros.", pic="🐜"), mc("¿Cuánto mide de alto una puerta?", "2 metros", ["2 centímetros", "2 kilómetros"], "Una puerta mide unos 2 metros.", pic="🚪"), mc("¿Cuánto mide más o menos un lápiz?", "15 centímetros", ["15 metros", "15 milímetros"], "Unos 15 centímetros, menos que tu regla.", pic="✏️"),
   num("¿Cuántos centímetros son medio metro?", 50, "1 metro son 100 cm; la mitad, 50 cm."), order("Ordena de menor a mayor", ["1 mm", "1 cm", "1 m", "1 km"], "Milímetro, centímetro, metro y kilómetro."), sort("¿En qué lo medirías?", [("Centímetros", "un lápiz|una mano|un libro"), ("Metros", "un árbol|una piscina|un autobús"), ("Kilómetros", "una carretera|un río|un viaje en tren")], "Lo pequeño en centímetros, lo grande en metros y las distancias largas en kilómetros.")], [gen("units", 6, only=["km-m", "m-cm", "cm-mm"])])
N("m3-med-2", "med", "Kilo y gramo, litro y mililitro", "⚖️", ficha("Peso y capacidad", "Peso: 1 kilo (kg) = 1000 gramos (g). Medio kilo = 500 g.", "Capacidad, lo que cabe: 1 litro (l) = 1000 mililitros (ml). Medio litro = 500 ml."),
  [mc("¿Cuánto pesa una sandía?", "4 kilos", ["4 gramos", "4 litros"], "Una sandía pesa varios kilos.", pic="🍉"), mc("¿Cuánto pesa una hoja de papel?", "5 gramos", ["5 kilos", "5 litros"], "Pesa muy poco: unos 5 gramos.", pic="📄"), mc("¿Cuánta agua cabe en un vaso?", "200 mililitros", ["200 litros", "200 kilos"], "Un vaso tiene unos 200 mililitros.", pic="🥛"), mc("¿Cuánta agua cabe en una bañera?", "150 litros", ["150 mililitros", "150 gramos"], "En una bañera caben muchos litros.", pic="🛁"),
   num("¿Cuántos gramos son medio kilo?", 500, "1 kilo son 1000 g; la mitad, 500 g."), num("¿Cuántos vasos de medio litro llenas con 2 litros?", 4, "Con 1 litro llenas 2 vasos; con 2 litros, 4."), num("Dos bolsas de medio kilo, ¿cuántos kilos pesan juntas?", 1, "Medio kilo y medio kilo son 1 kilo."), mc("¿Qué usas para saber cuánto pesas?", "una báscula", ["una regla", "un reloj"], "La báscula mide el peso."),
   sort("¿Pesa más o menos de un kilo?", [("Más de un kilo", "un perro|una silla|un ladrillo|una bici"), ("Menos de un kilo", "un huevo|una pluma|una carta|un lápiz")], "Un huevo pesa unos 60 gramos. Un ladrillo, unos 2 kilos."), sort("¿Cabe más o menos de un litro?", [("Más de un litro", "un cubo|una bañera|una piscina"), ("Menos de un litro", "una cuchara|un vaso|una taza")], "En un cubo caben muchos litros. En una taza, menos de medio.")], [gen("units", 4, only=["kg-g", "l-ml"])])
N("m3-med-3", "med", "El reloj", "⏰", ficha("Leer la hora", "La aguja corta marca la hora y la larga, los minutos. De un número al siguiente van 5 minutos.", "Larga en el 3: y cuarto. En el 6: y media. En el 9: menos cuarto.", "En el digital: 4:15 las cuatro y cuarto, 4:30 las cuatro y media, 4:45 las cinco menos cuarto."),
  [match("Une las horas iguales", [("3:15", "tres y cuarto"), ("3:30", "tres y media"), ("3:45", "cuatro menos cuarto"), ("4:00", "cuatro en punto")], "15 minutos es cuarto, 30 es media y a las 45 falta un cuarto para la siguiente."), match("Une las horas iguales", [("7:10", "siete y diez"), ("7:50", "ocho menos diez"), ("7:20", "siete y veinte"), ("7:40", "ocho menos veinte")], "Pasada la media, se dice cuánto falta para la hora siguiente."), num("¿Cuántos minutos tiene una hora?", 60, "Una hora son 60 minutos."), num("¿Cuántos minutos son un cuarto de hora?", 15, "60 minutos entre 4 son 15.")], [gen("clock", 5, modes=["quarter", "quarterto", "five", "half"]), gen("setclock", 4, modes=["quarter", "quarterto", "five", "half"]), gen("digital", 3, mins=[5, 10, 15, 20, 30, 40, 45, 50])])
N("m3-med-4", "med", "Calendario y duración", "📅", ficha("Días, semanas, meses y años", "Una semana tiene 7 días. Un año tiene 12 meses, y casi siempre 365 días.", "Un día tiene 24 horas. Una hora, 60 minutos. Un minuto, 60 segundos."),
  [num("¿Cuántos días son 3 semanas?", 21, "3 × 7 = 21 días."), num("¿Cuántos días son 5 semanas?", 35, "5 × 7 = 35 días."), num("¿Cuántos meses son 2 años?", 24, "2 × 12 = 24 meses."), num("¿Cuántos meses tiene medio año?", 6, "La mitad de 12 es 6."), num("¿Cuántas horas tiene un día?", 24, "Un día tiene 24 horas."), num("La película empieza a las 5 y termina a las 7. ¿Cuántas horas dura?", 2, "De las 5 a las 7 van 2 horas.", pic="🎬"), mc("El recreo empieza a las 11:00 y dura 30 minutos. ¿A qué hora termina?", "11:30", ["11:03", "12:30"], "11:00 y 30 minutos son las 11:30."),
   mc("Hoy es lunes. ¿Qué día será dentro de 3 días?", "jueves", ["miércoles", "viernes"], "Martes, miércoles, jueves."), mc("Hoy es viernes. ¿Qué día fue antes de ayer?", "miércoles", ["jueves", "domingo"], "Ayer fue jueves y antes de ayer, miércoles."), mc("Entrenas de 6:00 a 6:45. ¿Cuánto dura?", "tres cuartos de hora", ["media hora", "una hora"], "45 minutos son tres cuartos de hora."), mc("¿Qué dura más o menos un minuto?", "lavarse las manos", ["dormir por la noche", "un curso"], "Lavarse bien las manos dura cerca de un minuto."),
   order("Ordena los meses", ["marzo", "abril", "mayo", "junio"], "Marzo, abril, mayo, junio."), order("Ordena de menos a más tiempo", ["1 minuto", "1 hora", "1 día", "1 semana"], "Minuto, hora, día y semana."), sort("¿Cuántos días tiene?", [("30 días", "abril|junio|septiembre|noviembre"), ("31 días", "enero|marzo|julio|agosto")], "Abril, junio, septiembre y noviembre tienen 30. Truco: cuenta los meses con los nudillos.")])
N("m3-med-5", "med", "Euros y céntimos", "💶", ficha("El dinero", "1 euro = 100 céntimos.", "Billetes: 5, 10, 20, 50 euros… Monedas: 1 y 2 euros; 50, 20, 10, 5, 2 y 1 céntimos.", "La vuelta: lo que pagas menos lo que cuesta."),
  [num("¿Cuántos céntimos son 3 euros?", 300, "Cada euro son 100 céntimos: 3 × 100 = 300."), num("Un juego cuesta 14 €. Pagas con un billete de 20 €. ¿Cuántos euros te devuelven?", 6, "20 − 14 = 6 €.", pic="🎲"), num("Un libro cuesta 7 €. Pagas con un billete de 10 €. ¿Cuántos euros te devuelven?", 3, "10 − 7 = 3 €.", pic="📚"), num("¿Cuántas monedas de 50 céntimos hacen 2 euros?", 4, "Con 2 monedas de 50 tienes 1 €. Para 2 € necesitas 4."), mc("¿Qué vale más?", "2 euros", ["150 céntimos", "1 euro"], "2 euros son 200 céntimos.")], [gen("pay", 5, values=[500, 200, 100, 50, 20, 10]), gen("change", 3, items=[["una manzana", "🍎"], ["un cuaderno", "📒"], ["una seta de chocolate", "🍄"], ["un lápiz", "✏️"]]), gen("coins", 3, values=[500, 200, 100, 50, 20, 10])])

# ======================= REPARTIR
it = []
for n, q, k, a, nq, na in [(12, '🌰', 3, '🐿️', 'castañas', 'ardillas'), (10, '🥕', 2, '🐰', 'zanahorias', 'conejos'), (15, '🍓', 5, '🦔', 'fresas', 'erizos'), (8, '🐟', 4, '🐱', 'peces', 'gatos'), (18, '🌸', 6, '🐝', 'flores', 'abejas'), (20, '🍄', 4, '🐌', 'setas', 'caracoles'), (14, '🦴', 2, '🐶', 'huesos', 'perros'), (16, '🍌', 4, '🐵', 'plátanos', 'monos')]:
    it.append(num(f"Reparte {n} {nq} entre {k} {na}. ¿Cuántas le tocan a cada {'una' if na in ('ardillas', 'abejas') else 'uno'}?" if nq in ('castañas', 'zanahorias', 'fresas', 'flores', 'setas') else f"Reparte {n} {nq} entre {k} {na}. ¿Cuántos le tocan a cada uno?", n // k, f"{n} : {k} = {n // k}, porque {k} × {n // k} = {n}.", picSvg=reparto(n, q, k, a), ancho=True, hint="Ve dando una a cada uno hasta que no quede nada."))
it += [mc("¿Qué cuenta reparte 24 cromos entre 6 niños?", "24 : 6", ["24 × 6", "24 − 6"], "Repartir en partes iguales es dividir."), mc("¿Qué quiere decir 20 : 5?", "repartir 20 entre 5", ["quitar 5 a 20", "juntar 20 y 5"], "El signo : es el de dividir.", wide=True), tf("Al repartir en partes iguales, todos reciben lo mismo.", True, "Eso es dividir: a todos les toca igual.")]
N("m3-rep-1", "rep", "Repartir en partes iguales", "🍪", ficha("Qué es dividir", "Dividir es repartir en partes iguales.", "12 castañas entre 3 ardillas: 4 para cada una.", "Se escribe 12 : 3 = 4."), it)
it = []
for a, b in [(6, 4), (7, 5), (8, 3), (9, 6), (4, 9), (7, 8)]: it.append(num(f"Si {a} × {b} = {a * b}, ¿cuánto es?", b, f"{a * b} : {a} = {b}, porque {a} × {b} = {a * b}.", show=f"{a * b} : {a}", hint="La respuesta está en la multiplicación."))
for a, b in [(3, 7), (5, 9), (6, 8)]: it.append(num("¿Qué número falta?", b, f"{a} × {b} = {a * b}.", show=f"{a} × ? = {a * b}", hint=f"Repasa la tabla del {a}."))
N("m3-rep-2", "rep", "Las tablas al revés", "🔙", ficha("Dividir con las tablas", "Si 6 × 4 = 24, entonces 24 : 6 = 4 y 24 : 4 = 6.", "Para hacer 35 : 5 piensa: ¿5 por cuánto da 35?"), it, [gen("div", 7, min=2, max=10, min2=2, max2=9)])
N("m3-rep-3", "rep", "La división en caja", "📦", ficha("Dividir en caja", "Se empieza por la izquierda.", "84 : 4. El 4 en 8 cabe 2 veces. El 4 en 4 cabe 1 vez. Resultado: 21.", "Prueba: 4 × 21 = 84.", "Dividendo es lo que repartes, divisor entre cuántos y cociente lo que toca."), gen=[gen("div", 5, min=11, max=33, min2=2, max2=3), gen("div", 7, min=11, max=24, min2=3, max2=6)])
it = [mc("Reparto 13 cromos entre 4 amigos. ¿Cuántos sobran?", "1", ["3", "0"], "4 × 3 = 12. De 13 a 12 sobra 1.", fixed=["0", "1", "3"]), mc("Reparto 20 fresas entre 5 cestas. ¿Cuántas sobran?", "0", ["4", "5"], "5 × 4 = 20: no sobra nada.", pic="🍓", fixed=["0", "4", "5"]), tf("El resto siempre es menor que el divisor.", True, "Si sobrara tanto como el divisor, podrías repartir una vuelta más."), tf("Si no sobra nada, la división es exacta.", True, "Una división exacta tiene resto 0."),
      sort("¿Sobra algo?", [("No sobra nada", "12 : 3|20 : 4|18 : 9|30 : 5"), ("Sobra algo", "13 : 3|21 : 4|19 : 9|32 : 5")], "12, 20, 18 y 30 están en la tabla de su divisor. Los otros, no.")]
N("m3-rep-4", "rep", "¿Sobra algo?", "🥜", ficha("El resto", "A veces, al repartir sobra algo. Eso es el resto.", "17 : 5 = 3 y sobran 2, porque 5 × 3 = 15 y de 15 a 17 van 2.", "El resto siempre es más pequeño que el divisor."), it, [gen("div", 7, rest=True, min=2, max=9, min2=2, max2=9)])
def tarta(k, d, c='#f3a6b8'):
    if d == 1: return svg(200, 200, f'<circle cx="100" cy="100" r="80" fill="{c}" stroke="{T}" stroke-width="4"/>')
    P = lambda i: f'{100 + 80 * cos(2 * pi * i / d - pi / 2):.1f} {100 + 80 * sin(2 * pi * i / d - pi / 2):.1f}'
    return svg(200, 200, ''.join(f'<path d="M100 100L{P(i)}A80 80 0 0 1 {P(i + 1)}Z" fill="{c if i < k else "#fff"}" stroke="{T}" stroke-width="4"/>' for i in range(d)))
def mal(d=3): # partes desiguales
    return svg(200, 200, f'<path d="M100 100L100 20A80 80 0 0 1 172 135Z" fill="#f3a6b8" stroke="{T}" stroke-width="4"/><path d="M100 100L172 135A80 80 0 1 1 100 20Z" fill="#fff" stroke="{T}" stroke-width="4"/>')
it = [mc("Toca el dibujo que tiene coloreada la mitad", tarta(1, 2), [tarta(1, 3), tarta(1, 4)], "La mitad es 1 de 2 partes iguales."), mc("Toca el dibujo que tiene coloreado un tercio", tarta(1, 3), [tarta(1, 2), tarta(1, 4)], "Un tercio es 1 de 3 partes iguales."), mc("Toca el dibujo que tiene coloreado un cuarto", tarta(1, 4), [tarta(1, 2), tarta(3, 4)], "Un cuarto es 1 de 4 partes iguales."), mc("Toca el dibujo que tiene coloreados tres cuartos", tarta(3, 4), [tarta(1, 4), tarta(2, 3)], "Tres cuartos son 3 de 4 partes iguales."),
      tf("¿Está coloreada la mitad?", False, "Las dos partes no son iguales, así que no es la mitad.", picSvg=mal()), mc("En 2/3, ¿qué es el 3?", "el denominador", ["el numerador", "el resultado"], "Abajo va el denominador: en cuántas partes iguales se divide."), mc("En 3/4, ¿qué es el 3?", "el numerador", ["el denominador", "el resto"], "Arriba va el numerador: cuántas partes cogemos."),
      num("¿Cuál es la mitad de 12?", 6, "12 : 2 = 6."), num("¿Cuánto es un tercio de 9?", 3, "Un tercio es repartir entre 3: 9 : 3 = 3."), num("¿Cuánto es un cuarto de 20?", 5, "Un cuarto es repartir entre 4: 20 : 4 = 5.")]
N("m3-rep-5", "rep", "Mitad, tercio y cuarto", "🍕", ficha("Las fracciones", "Al partir algo en partes iguales salen fracciones.", "1/2 un medio, 1/3 un tercio, 1/4 un cuarto, 3/4 tres cuartos.", "Abajo, el denominador: en cuántas partes se divide. Arriba, el numerador: cuántas cogemos."), it, [gen("frac", 7, kinds=["pic", "paint", "paint", "words"], maxd=5)])

# ======================= FORMAS Y DATOS
N("m3-for-1", "for", "Polígonos", "🔷", ficha("Lados y vértices", "Un polígono es una figura cerrada con lados rectos.", "Lado: cada línea. Vértice: cada punta.", "3 lados triángulo, 4 cuadrilátero, 5 pentágono, 6 hexágono, 8 octógono."),
  [mc("¿Qué polígono es?", "pentágono", ["hexágono", "triángulo"], "Tiene 5 lados: pentágono.", picSvg=poligono(5)), mc("¿Qué polígono es?", "hexágono", ["pentágono", "octógono"], "Tiene 6 lados: hexágono.", picSvg=poligono(6, c='#f3c04b')), mc("¿Qué polígono es?", "octógono", ["hexágono", "pentágono"], "Tiene 8 lados: octógono.", picSvg=poligono(8, pi / 8, c='#e8587a')), num("¿Cuántos vértices tiene?", 6, "Un hexágono tiene 6 lados y 6 vértices.", picSvg=poligono(6, .2, c='#6fb6e8'), hint="Cuenta las puntas."), num("¿Cuántos vértices tiene?", 3, "Un triángulo tiene 3 lados y 3 vértices.", picSvg=poligono(3, .3), hint="Cuenta las puntas."),
   mc("Las celdas de un panal son…", "hexágonos", ["cuadrados", "círculos"], "Las abejas hacen celdas de 6 lados.", pic="🐝"), mc("¿Qué figura NO es un polígono?", "círculo", ["rombo", "triángulo"], "El círculo no tiene lados rectos."), tf("Un cuadrado es un cuadrilátero.", True, "Tiene 4 lados, como todos los cuadriláteros."), sort("¿Cuántos lados tiene?", [("Cuatro lados", "cuadrado|rectángulo|rombo|trapecio"), ("Más de cuatro", "pentágono|hexágono|octógono|heptágono")], "Cuadrado, rectángulo, rombo y trapecio tienen 4. Los demás, más.")], [gen("shape", 4, only=["triángulo", "cuadrado", "rectángulo", "pentágono", "hexágono", "rombo"])])
def rectas(*l): return svg(200, 160, ''.join(lin(*x, COL[i], 7) for i, x in enumerate(l)))
PAR, PAR2 = rectas((20, 50, 180, 50), (20, 110, 180, 110)), rectas((30, 130, 120, 20), (90, 140, 180, 30)); PAR3 = rectas((70, 15, 70, 145), (130, 15, 130, 145))
COR, COR2 = rectas((30, 30, 170, 130), (30, 120, 170, 50)), rectas((20, 80, 180, 60), (80, 15, 140, 145)); PER = rectas((20, 80, 180, 80), (100, 12, 100, 148))
def angulo(g):
    a = g * pi / 180; x, y = 60 + 110 * cos(a), 140 - 110 * sin(a)
    m = f'<path d="M60 118h22v22" fill="none" stroke="{COL[0]}" stroke-width="4"/>' if g == 90 else f'<path d="M92 140A32 32 0 0 0 {60 + 32 * cos(a):.0f} {140 - 32 * sin(a):.0f}" fill="none" stroke="{COL[0]}" stroke-width="4"/>'
    return svg(200, 160, lin(60, 140, 180, 140, w=6) + lin(60, 140, x, y, w=6) + m)
N("m3-for-2", "for", "Rectas y ángulos rectos", "📐", ficha("Rectas y ángulos", "Paralelas: nunca se juntan, como las vías del tren.", "Rectas que se cortan: se cruzan en un punto.", "Ángulo recto: el de la esquina de un folio."),
  [mc("Toca las rectas paralelas", PAR, [COR, PER], "Nunca se juntan, por mucho que sigan."), mc("Toca las rectas paralelas", PAR2, [COR2, COR], "Están inclinadas, pero siempre a la misma distancia."), mc("Toca las rectas que se cortan", COR2, [PAR, PAR3], "Se cruzan en un punto."), mc("¿Cómo son estas rectas?", "paralelas", ["se cortan"], "Nunca se juntan: son paralelas.", picSvg=PAR3, fixed=["paralelas", "se cortan"]), mc("¿Cómo son estas rectas?", "se cortan", ["paralelas"], "Se cruzan en un punto.", picSvg=COR, fixed=["paralelas", "se cortan"]),
   mc("Toca el ángulo recto", angulo(90), [angulo(45), angulo(130)], "El ángulo recto es como la esquina de un folio."), tf("¿Es un ángulo recto?", False, "Está más cerrado que la esquina de un folio.", picSvg=angulo(50)), tf("¿Es un ángulo recto?", True, "Es como la esquina de un folio.", picSvg=angulo(90)), tf("¿Es un ángulo recto?", False, "Está más abierto que la esquina de un folio.", picSvg=angulo(120)), num("¿Cuántos ángulos rectos tiene un cuadrado?", 4, "Uno en cada esquina: 4."),
   mc("Las vías del tren son…", "paralelas", ["rectas que se cortan", "ángulos rectos"], "Van siempre a la misma distancia.", pic="🚂"), mc("Las agujas del reloj a las 3 en punto forman…", "un ángulo recto", ["una paralela", "un círculo"], "A las 3 en punto forman una esquina: ángulo recto.", pic="🕒")])
it = []
for w, h in [(3, 2), (5, 2), (4, 4), (6, 3), (2, 2), (7, 1)]: p = [(1, 1), (1 + w, 1), (1 + w, 1 + h), (1, 1 + h)]; it.append(num("Cada cuadrito mide 1 cm de lado. ¿Cuál es el perímetro, en cm?", perimetro(p), f"{w} + {h} + {w} + {h} = {perimetro(p)} cm.", picSvg=enCuadricula(p), ancho=True, hint="Da la vuelta entera a la figura contando los bordes."))
for p in ([(1, 1), (5, 1), (5, 3), (3, 3), (3, 5), (1, 5)], [(1, 1), (3, 1), (3, 2), (6, 2), (6, 4), (1, 4)], [(2, 1), (4, 1), (4, 3), (6, 3), (6, 5), (2, 5)]): it.append(num("Cada cuadrito mide 1 cm de lado. ¿Cuál es el perímetro, en cm?", perimetro(p), f"Al dar la vuelta entera cuentas {perimetro(p)} cm.", picSvg=enCuadricula(p, c='#d7eccb'), ancho=True, hint="Empieza en una punta y cuenta los bordes hasta volver a ella."))
it.append(num("Un jardín cuadrado mide 5 m de lado. ¿Cuántos metros de valla necesita?", 20, "Los 4 lados miden igual: 4 × 5 = 20 m.", pic="🌷"))
N("m3-for-3", "for", "El perímetro", "🚧", ficha("La vuelta entera", "El perímetro es lo que mide el borde de una figura.", "Se suman todos los lados. Un rectángulo de 3 y 2: 3 + 2 + 3 + 2 = 10."), it, [gen("perim", 3)])
CUBO = svg(200, 200, f'<path d="M35 75l40 -40h95v95l-40 40h-95z" fill="#f3a6b8" stroke="{T}" stroke-width="6" stroke-linejoin="round"/><path d="M35 75h95v95M130 75l40 -40" stroke="{T}" stroke-width="6" fill="none" stroke-linejoin="round"/>')
ESFERA = svg(200, 200, f'<circle cx="100" cy="100" r="78" fill="#6fb6e8" stroke="{T}" stroke-width="6"/><path d="M22 100A78 24 0 0 0 178 100" fill="none" stroke="{T}" stroke-width="4"/><path d="M22 100A78 24 0 0 1 178 100" fill="none" stroke="{T}" stroke-width="3" stroke-dasharray="8 7"/>')
CILINDRO = svg(200, 200, f'<path d="M45 45V155A55 20 0 0 0 155 155V45" fill="#7cc36a" stroke="{T}" stroke-width="6"/><ellipse cx="100" cy="45" rx="55" ry="20" fill="#a9dc9b" stroke="{T}" stroke-width="6"/>')
CONO = svg(200, 200, f'<path d="M100 20L165 155A65 22 0 0 1 35 155Z" fill="#f3c04b" stroke="{T}" stroke-width="6" stroke-linejoin="round"/>')
PIRAMIDE = svg(200, 200, f'<path d="M100 22L175 140L120 178L25 150Z" fill="#b79be0" stroke="{T}" stroke-width="6" stroke-linejoin="round"/><path d="M100 22L120 178" stroke="{T}" stroke-width="6"/>')
cp = [("cubo", CUBO, "Tiene 6 caras cuadradas, como un dado."), ("esfera", ESFERA, "Es redonda por todas partes, como una pelota."), ("cilindro", CILINDRO, "Tiene dos bases redondas, como una lata."), ("cono", CONO, "Acaba en punta y su base es redonda."), ("pirámide", PIRAMIDE, "Sus caras son triángulos que se juntan en una punta.")]
it = [mc("¿Qué cuerpo es?", n, [cp[(i + 1) % 5][0], cp[(i + 3) % 5][0]], e, picSvg=s) for i, (n, s, e) in enumerate(cp)]
it += [mc("Toca el que puede rodar en cualquier dirección", ESFERA, [CUBO, PIRAMIDE], "La esfera rueda hacia todos los lados."), num("¿Cuántas caras tiene un cubo?", 6, "Como un dado: 6 caras.", pic="🎲"), sort("¿A qué cuerpo se parece?", [("Esfera", "una pelota|una naranja|una canica"), ("Cilindro", "una lata|una vela|un vaso"), ("Cubo", "un dado|un cubito de hielo|una caja cuadrada")], "La pelota es una esfera, la lata un cilindro y el dado un cubo."), sort("¿Tiene partes curvas?", [("Con partes curvas", "esfera|cilindro|cono"), ("Solo caras planas", "cubo|pirámide|prisma")], "Los que tienen partes curvas ruedan.")]
N("m3-for-4", "for", "Cuerpos y simetría", "🧊", ficha("Cuerpos y simetría", "Cubo, esfera, cilindro, cono y pirámide son cuerpos: ocupan sitio.", "Una figura es simétrica si al doblarla por una línea las dos mitades coinciden. Esa línea es el eje."), it, [gen("simetria", 4)])
# Planos: 6 × 5 casillas con sitios; el globo sale de una casilla y sigue unos pasos
SIT = ['🌳', '🏠', '🍄', '⛲', '🏰', '🌻', '🐸', '⛺']
def plano(start, sitios, pasos=None):
    o = f'<text x="{start[0] * 44 + 28}" y="{start[1] * 44 + 38}" font-size="30" text-anchor="middle">🎈</text>'
    for (x, y), e in sitios.items(): o += f'<text x="{x * 44 + 28}" y="{y * 44 + 38}" font-size="29" text-anchor="middle">{e}</text>'
    g = ''.join(f'<rect x="{6 + x * 44}" y="{6 + y * 44}" width="44" height="44" fill="{"#e6f4da" if (x + y) % 2 else "#f4fbee"}" stroke="#a9c795" stroke-width="1.5"/>' for x in range(6) for y in range(5))
    return svg(276, 232, g + o)
DIR = dict(derecha=(1, 0), izquierda=(-1, 0), arriba=(0, -1), abajo=(0, 1))
def frase(p): return ' y '.join(f"{n} {'casilla' if n == 1 else 'casillas'} {'a la ' if d in ('derecha', 'izquierda') else 'hacia '}{d}" for d, n in p)
def fin(s, p):
    x, y = s
    for d, n in p: x += DIR[d][0] * n; y += DIR[d][1] * n
    assert 0 <= x < 6 and 0 <= y < 5, (s, p); return x, y
it = []
for s, p in [((0, 4), [("derecha", 3), ("arriba", 2)]), ((5, 0), [("izquierda", 2), ("abajo", 3)]), ((2, 2), [("derecha", 2), ("arriba", 1)]), ((0, 0), [("derecha", 4), ("abajo", 1)]), ((3, 4), [("izquierda", 3), ("arriba", 3)]), ((5, 4), [("arriba", 4), ("izquierda", 1)]), ((1, 1), [("abajo", 2), ("derecha", 3)])]:
    f = fin(s, p); e = R.sample(SIT, 4); espejo = [(f[0], 4 - f[1]), (5 - f[0], f[1]), (5 - f[0], 4 - f[1]), ((f[0] + 1) % 6, f[1])]; pos = [f] + [x for x in dict.fromkeys(espejo) if x not in (f, s)][:3]
    it.append(mc(f"El globo avanza {frase(p)}. ¿A dónde llega?", e[0], e[1:len(pos)], f"Al avanzar {frase(p)} llega a {e[0]}.", picSvg=plano(s, dict(zip(pos, e))), ancho=True, hint="Pon el dedo en el globo y ve contando las casillas."))
for s, p, otras in [((1, 3), [("derecha", 3)], ["3 a la izquierda", "3 hacia arriba"]), ((4, 1), [("abajo", 2)], ["2 hacia arriba", "2 a la derecha"]), ((5, 2), [("izquierda", 4)], ["4 a la derecha", "4 hacia abajo"])]:
    f = fin(s, p); d, n = p[0]; a = f"{n} {'a la ' if d in ('derecha', 'izquierda') else 'hacia '}{d}"
    it.append(mc("¿Cuántas casillas y hacia dónde va el globo para llegar al árbol?", a, otras, f"Tiene que ir {a}.", picSvg=plano(s, {f: '🌳', ((f[0] + 3) % 6, (f[1] + 2) % 5): '🏠'}), ancho=True, wide=True))
it += [mc("Miras hacia el norte y giras a la derecha. ¿Hacia dónde miras ahora?", "este", ["oeste", "sur"], "A la derecha del norte está el este.", pic="🧭"), tf("Si giro media vuelta, miro hacia el lado contrario.", True, "Media vuelta te deja mirando hacia atrás.")]
N("m3-for-5", "for", "Planos y recorridos", "🗺️", ficha("Moverse por un plano", "Un plano es un dibujo visto desde arriba.", "Para explicar un camino decimos cuántas casillas y hacia dónde: derecha, izquierda, arriba o abajo."), it)
def tabla(cab, filas):
    w = 270; o = f'<rect x="4" y="4" width="{w}" height="{34 * (len(filas) + 1)}" rx="8" fill="#fffdf5" stroke="{T}" stroke-width="3"/><path d="M4 38h{w}" stroke="{T}" stroke-width="3"/><path d="M160 4v{34 * (len(filas) + 1)}" stroke="{T}" stroke-width="2"/>' + txt(82, 28, cab[0], 16) + txt(217, 28, cab[1], 16)
    for i, (a, b) in enumerate(filas): y = 62 + i * 34; o += txt(82, y, a, 17) + txt(217, y, b, 19) + (f'<path d="M4 {y + 10}h{w}" stroke="{T}" stroke-width="1"/>' if i < len(filas) - 1 else '')
    return svg(278, 34 * (len(filas) + 1) + 8, o)
TB = tabla(("Animal", "Vistos hoy"), [("Ardillas", 8), ("Búhos", 3), ("Zorros", 5), ("Conejos", 12)]); TL = tabla(("Mes", "Días de lluvia"), [("Enero", 9), ("Abril", 11), ("Julio", 0), ("Octubre", 7)])
it = [num("¿Cuántos zorros se han visto?", 5, "En la fila de los zorros pone 5.", picSvg=TB, ancho=True), mc("¿Qué animal se ha visto más?", "Conejos", ["Ardillas", "Búhos"], "12 es el número más alto: conejos.", picSvg=TB, ancho=True), num("¿Cuántas ardillas y búhos se han visto en total?", 11, "8 + 3 = 11.", picSvg=TB, ancho=True), mc("¿En qué mes no llovió?", "Julio", ["Enero", "Octubre"], "En julio hubo 0 días de lluvia.", picSvg=TL, ancho=True), num("¿Cuántos días más llovió en abril que en octubre?", 4, "11 − 7 = 4 días.", picSvg=TL, ancho=True)]
N("m3-for-6", "for", "Tablas y gráficos", "📊", ficha("Leer datos", "Una tabla ordena los datos en filas y columnas.", "En un pictograma, cada dibujo cuenta uno.", "En un gráfico de barras, la barra más alta es el dato más grande. El dato que más se repite se llama moda."), it, [gen("grafico", 5), gen("chart", 5, sets=[["Fruta favorita", ["🍎", "🍌", "🍓", "🍊"]], ["Animal favorito", ["🦊", "🦉", "🐸", "🐰"]], ["Juego favorito", ["⚽", "🎲", "🚲", "🏊"]]])])
S3 = ["seguro", "posible", "imposible"]
def az(q, a, e, pic=None): return mc(q, a, [x for x in S3 if x != a], e, fixed=S3, pic=pic)
N("m3-for-7", "for", "Seguro, posible o imposible", "🎲", ficha("El azar", "Seguro: va a pasar siempre.", "Posible: puede pasar o no.", "Imposible: no puede pasar nunca.", "En una bolsa con más bolas rojas que azules, es más fácil sacar una roja."),
  [az("Después del martes viene el miércoles", "seguro", "Siempre es así."), az("Mañana lloverá", "posible", "Puede llover o no.", "🌧️"), az("Un zorro conduce un autobús de verdad", "imposible", "Los zorros no conducen.", "🦊"), az("Al tirar una moneda sale cara", "posible", "Puede salir cara o cruz."), az("Al tirar un dado normal sale un 9", "imposible", "El dado solo llega hasta el 6.", "🎲"), az("Al tirar un dado normal sale menos de 7", "seguro", "Todos sus números son menores que 7.", "🎲"), az("En una bolsa solo hay caramelos de limón. Saco uno de limón", "seguro", "No hay de otro sabor.", "🍋"), az("En una bolsa solo hay bolas verdes. Saco una roja", "imposible", "No hay ninguna roja."),
   mc("En una bolsa hay 7 castañas y 2 nueces. ¿Qué es más fácil sacar sin mirar?", "una castaña", ["una nuez", "es igual"], "Hay más castañas."), mc("En una bolsa hay 4 bolas azules y 4 rojas. ¿Qué es más fácil sacar?", "es igual", ["una azul", "una roja"], "Hay las mismas de cada color."), mc("En una ruleta hay 5 partes verdes y 1 rosa. ¿Qué es más difícil que salga?", "rosa", ["verde", "es igual"], "Solo hay una parte rosa."),
   sort("¿Seguro o imposible?", [("Seguro", "después de abril, mayo|un cubo tiene 6 caras|2 + 2 son 4"), ("Imposible", "un día de 30 horas|una semana de 9 días|nevar hacia arriba")], "Lo seguro pasa siempre. Lo imposible, nunca.")])

# ======================= PROBLEMAS
def pr(q, pic, r, e, **v): return {"q": q, "pic": pic, "v": {k: list(x) for k, x in v.items()}, "r": r, "e": e}
N("m3-pro-1", "pro", "Problemas de sumar y restar", "🧺", ficha("Cuatro pasos", "1. Lee despacio y piensa qué te preguntan.", "2. Busca los datos.", "3. ¿Juntas o quitas? Haz la cuenta.", "4. Mira si la respuesta tiene sentido."),
  gen=[gen("problem", 12, templates=[pr("La ardilla guardó {a} bellotas en octubre y {b} en noviembre. ¿Cuántas tiene?", "🐿️", "a+b", "Se juntan: {a} + {b} = {r} bellotas.", a=(120, 450), b=(110, 380)), pr("En el bosque hay {a} pinos y {b} encinas. ¿Cuántos árboles hay?", "🌲", "a+b", "Se juntan: {a} + {b} = {r} árboles.", a=(230, 600), b=(120, 390)), pr("Una colmena tenía {a} abejas y se van {b}. ¿Cuántas quedan?", "🐝", "a-b", "Se quitan: {a} − {b} = {r} abejas.", a=(500, 990), b=(110, 450)),
    pr("Un libro tiene {a} páginas y Alba ha leído {b}. ¿Cuántas le faltan?", "📖", "a-b", "{a} − {b} = {r} páginas.", a=(150, 320), b=(40, 140)), pr("El globo sube {a} metros y después {b} más. ¿A qué altura está?", "🎈", "a+b", "{a} + {b} = {r} metros.", a=(200, 600), b=(110, 350)), pr("Leo tiene {a} cromos y Rocío tiene {b}. ¿Cuántos más tiene Leo?", "🃏", "a-b", "La diferencia es una resta: {a} − {b} = {r} cromos.", a=(150, 300), b=(50, 140)), pr("Un pueblo tiene {a} habitantes y el de al lado, {b}. ¿Cuántos tienen entre los dos?", "🏘️", "a+b", "{a} + {b} = {r} habitantes.", a=(1200, 4500), b=(1100, 3800)), pr("De {a} entradas para el teatro se han vendido {b}. ¿Cuántas quedan?", "🎭", "a-b", "{a} − {b} = {r} entradas.", a=(400, 900), b=(120, 390))])])
N("m3-pro-2", "pro", "Problemas de multiplicar y repartir", "🍎", ficha("¿Multiplico o divido?", "Multiplica cuando hay varios grupos iguales: 4 cestas con 6 manzanas, 4 × 6.", "Divide cuando repartes en partes iguales: 24 manzanas en 4 cestas, 24 : 4."),
  gen=[gen("problem", 12, templates=[pr("Hay {a} cestas con {b} manzanas cada una. ¿Cuántas manzanas hay?", "🍎", "a*b", "Son grupos iguales: {a} × {b} = {r} manzanas.", a=(3, 9), b=(4, 10)), pr("Un paquete trae {b} lápices. ¿Cuántos hay en {a} paquetes?", "✏️", "a*b", "{a} × {b} = {r} lápices.", a=(3, 8), b=(6, 12)), pr("Una mariquita tiene 6 patas. ¿Cuántas patas tienen {a} mariquitas?", "🐞", "a*6", "{a} × 6 = {r} patas.", a=(3, 12)), pr("Cada billete de tren cuesta {b} €. ¿Cuánto cuestan {a} billetes?", "🚂", "a*b", "{a} × {b} = {r} €.", a=(3, 6), b=(12, 25)),
    pr("Repartimos {a} fresas entre {b} amigos, en partes iguales. ¿Cuántas le tocan a cada uno?", "🍓", "a%b===0?a/b:-1", "Repartir es dividir: {a} : {b} = {r} fresas.", a=(12, 48), b=(2, 8)), pr("Con {a} flores hacemos ramos de {b}. ¿Cuántos ramos salen?", "🌷", "a%b===0?a/b:-1", "{a} : {b} = {r} ramos.", a=(15, 54), b=(3, 9)), pr("Un viaje de {a} km se hace en {b} días, andando lo mismo cada día. ¿Cuántos km al día?", "🥾", "a%b===0?a/b:-1", "{a} : {b} = {r} km al día.", a=(20, 60), b=(2, 6)), pr("En una mesa caben {b} niños. ¿Cuántas mesas hacen falta para {a} niños?", "🏫", "a%b===0?a/b:-1", "{a} : {b} = {r} mesas.", a=(16, 48), b=(4, 8))])])
def op(q, a, e, pic=None): return mc(q, a, [x for x in ("sumar", "restar", "multiplicar", "dividir") if x != a], e, fixed=["sumar", "restar", "multiplicar", "dividir"], pic=pic)
N("m3-pro-3", "pro", "¿Qué operación toca?", "🤔", ficha("Elegir la operación", "Juntar: sumar. Quitar o comparar: restar.", "Varios grupos iguales: multiplicar. Repartir igual: dividir.", "Ojo: a veces sobran datos que no hacen falta."),
  [op("Tengo 35 setas y encuentro 18 más. ¿Cuántas tengo?", "sumar", "Se juntan: 35 + 18.", "🍄"), op("Había 60 pájaros y se van 24. ¿Cuántos quedan?", "restar", "Se quitan: 60 − 24."), op("Compro 5 cajas de 8 pinturas. ¿Cuántas pinturas son?", "multiplicar", "Son 5 grupos iguales: 5 × 8.", "🎨"), op("Reparto 30 galletas en 6 platos iguales. ¿Cuántas van en cada plato?", "dividir", "Se reparte: 30 : 6.", "🍪"), op("Ana mide 128 cm y su hermano, 97 cm. ¿Cuánto más alta es Ana?", "restar", "Se comparan: 128 − 97."), op("Un tren lleva 4 vagones con 50 viajeros cada uno. ¿Cuántos viajeros lleva?", "multiplicar", "4 grupos iguales: 4 × 50.", "🚂"), op("Hago 7 pulseras iguales con 42 cuentas. ¿Cuántas lleva cada una?", "dividir", "Se reparte: 42 : 7."), op("El lunes leo 12 páginas y el martes, 15. ¿Cuántas leo en total?", "sumar", "Se juntan: 12 + 15.", "📖"),
   mc("Un cuento de 48 páginas cuesta 9 €. Leo 20 páginas. ¿Cuántas me faltan? ¿Qué dato sobra?", "9 €", ["48 páginas", "20 páginas"], "Para saber las páginas no hace falta el precio."), mc("María, de 8 años, tiene 15 canicas y gana 6. ¿Cuántas tiene? ¿Qué dato sobra?", "8 años", ["15 canicas", "6 canicas"], "La edad no hace falta para contar canicas."),
   num("Un cuento de 48 páginas cuesta 9 €. Leo 20 páginas. ¿Cuántas páginas me faltan?", 28, "48 − 20 = 28. El precio no hace falta.", long=True), num("María, de 8 años, tiene 15 canicas y gana 6. ¿Cuántas tiene?", 21, "15 + 6 = 21. La edad no hace falta.", long=True), mc("¿Qué pregunta se responde con 5 × 4?", "¿Cuántas ruedas tienen 5 coches?", ["¿Cuántos quedan si quito 4 de 5?", "¿Cuánto es 5 y 4 más?"], "Cada coche tiene 4 ruedas: 5 × 4 = 20.", wide=True, pic="🚗"),
   sort("¿Qué haces en cada caso?", [("Multiplicar", "3 bolsas de 6|8 cajas de 10|4 mesas de 5"), ("Dividir", "20 entre 4 amigos|12 en 3 grupos|50 en 5 cajas")], "Grupos iguales que se juntan: multiplicar. Repartir en grupos iguales: dividir.")])

guarda(ISLA, L)
