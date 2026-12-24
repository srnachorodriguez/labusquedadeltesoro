"""Genera cursos/1/content/islands1/mates.json (La fortaleza de los números, 1º de Primaria).
Basado en los saberes básicos MAT.1.* de la Orden de 30 de mayo de 2023 (Andalucía). Se llega hasta el 99, y las sumas llevando van al final.
Las cuentas se generan solas (www/js/generators.js); los problemas van escritos para poder locutarlos enteros.
Uso: python tools/authoring/build_mates1.py
"""
from comun1 import *

L = []
def nivel(id, zone, title, emoji, reading, items=(), gen=(), **k):
    L.append({"id": f"m1-{id}", "zone": zone, "title": title, "emoji": emoji, "reading": reading, "items": list(items), "gen": list(gen), **k})
def G(g, n=8, **k): return {"g": g, "n": n, **k}

# ======================= HASTA EL 10
nivel("diez-1", "diez", "Cuenta conmigo", "🖐️", ficha("Cuenta uno a uno", "Señala cada dibujo una sola vez.\nUno, dos, tres.\nEl último número dice cuántos hay.", "🖐️"),
 [mc("¿Dónde hay más?", "🍎🍎🍎🍎", ["🍎🍎", "🍎🍎🍎"], "Hay cuatro. Es el grupo que más tiene."), mc("¿Dónde hay menos?", "⭐⭐", ["⭐⭐⭐⭐", "⭐⭐⭐⭐⭐"], "Hay dos. Es el grupo que menos tiene."), mc("¿Dónde hay tres?", "🐟🐟🐟", ["🐟🐟", "🐟🐟🐟🐟"], "Uno, dos, tres."), mc("¿Dónde hay cinco?", "🎈🎈🎈🎈🎈", ["🎈🎈🎈🎈", "🎈🎈🎈"], "Uno, dos, tres, cuatro, cinco.")],
 [G("contar", 5, min=1, max=5), G("contar", 6, min=6, max=10)])
nivel("diez-2", "diez", "Los números del 0 al 10", "🔢", ficha("El cero y sus amigos", "0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10.\nEl cero quiere decir que no hay nada.", "🔢"),
 [mc("No queda ninguna galleta. ¿Qué número es?", "0", ["1", "10"], "Cuando no hay nada, es cero."), mc("¿Cuántos dedos tienes en una mano?", "5", ["4", "10"], "Una mano tiene cinco dedos.", pic="✋"), mc("¿Cuántas patas tiene un perro?", "4", ["2", "6"], "El perro tiene cuatro patas.", pic="🐶"), mc("¿Cuántas ruedas tiene una bici?", "2", ["3", "4"], "La bici tiene dos ruedas.", pic="🚲"), mc("¿Cuántas patas tiene una araña?", "8", ["6", "4"], "Las arañas tienen ocho patas.", pic="🕷️")],
 [G("oyenum", 9, min=0, max=10)])
nivel("diez-3", "diez", "Antes y después", "↔️", ficha("Los vecinos de un número", "Al contar decimos: 4, 5, 6.\nAntes del 5 va el 4.\nDespués del 5 va el 6.", "↔️"),
 [mc("¿Qué número falta?", a, o, e, show=s, say=v) for s, a, o, e, v in [("1  2  ?  4", "3", ["5", "0"], "Uno, dos, tres, cuatro.", "Uno, dos… cuatro. ¿Qué número falta?"), ("5  ?  7  8", "6", ["9", "4"], "Cinco, seis, siete, ocho.", "Cinco… siete, ocho. ¿Qué número falta?"), ("7  8  9  ?", "10", ["6", "0"], "Siete, ocho, nueve, diez.", "Siete, ocho, nueve… ¿Qué número falta?"), ("?  1  2  3", "0", ["4", "10"], "Cero, uno, dos, tres.", "… uno, dos, tres. ¿Qué número va antes del uno?")]]
 + [order("Ordena los números, del más pequeño al más grande.", o.split(), "Se cuentan en este orden.", sep="  ") for o in ("2 5 8", "1 4 6 9", "0 3 7 10", "5 6 7 8")], [G("neighbor", 8, min=1, max=9)])
nivel("diez-4", "diez", "Amigos del 10", "🤝", ficha("Dos números que juntos hacen 10", "9 y 1. 8 y 2. 7 y 3.\n6 y 4. 5 y 5.\nUsa los dedos: tienes diez.", "🤝"),
 [match("Une los números que juntos hacen 10.", p, "Juntos hacen diez.") for p in ([["9", "1"], ["7", "3"], ["6", "4"]], [["8", "2"], ["5", "5"], ["9", "1"]], [["4", "6"], ["2", "8"], ["3", "7"]], [["1", "9"], ["6", "4"], ["8", "2"]])], [G("amigos", 9)])

# ======================= HASTA EL 99
nivel("cien-1", "noventa", "La decena", "🔟", ficha("Diez juntos son una decena", "10 unidades hacen 1 decena.\nUna decena y 3 unidades son 13.", "🔟"),
 [mc("¿Cuántas unidades hay en una decena?", "10", ["1", "20"], "Una decena son diez unidades."), mc("Una decena y 5 unidades son…", "15", ["51", "6"], "Diez y cinco son quince."), mc("Una decena y 2 unidades son…", "12", ["21", "3"], "Diez y dos son doce."), mc("¿Qué número es una decena y 9 unidades?", "19", ["91", "10"], "Diez y nueve son diecinueve."), mc("Tienes una decena de huevos. ¿Cuántos son?", "10", ["12", "1"], "Una decena son diez.", pic="🥚")],
 [G("bloques", 7, min=11, max=19), G("oyenum", 4, min=11, max=19)])
nivel("cien-2", "noventa", "Del 20 al 99", "🧱", ficha("Decenas y unidades", "En el 34 hay 3 decenas y 4 unidades.\nPrimero se escriben las decenas y después las unidades.", "🧱"),
 [], [G("bloques", 5, min=20, max=59), G("oyenum", 5, min=20, max=99), G("du", 5, min=20, max=99)])
nivel("cien-3", "noventa", "¿Mayor, menor o igual?", "🐊", ficha("El cocodrilo tiene hambre", "El cocodrilo abre la boca hacia el número más grande.\n8 > 3\n2 < 6", "🐊"),
 [mc(f"¿Cuál es el {'mayor' if m else 'menor'}?", str(max(o) if m else min(o)), [str(x) for x in o if x != (max(o) if m else min(o))], f"El {max(o) if m else min(o)} es el {'mayor' if m else 'menor'}.") for m, o in [(1, (12, 21, 15)), (0, (34, 43, 30)), (1, (67, 76, 70)), (0, (19, 91, 50)), (1, (8, 80, 18))]], [G("compare", 9, min=1, max=99)])
nivel("cien-4", "noventa", "Saltos de 2, de 5 y de 10", "🐸", ficha("Contar a saltos", "De 2 en 2: 2, 4, 6, 8.\nDe 5 en 5: 5, 10, 15, 20.\nDe 10 en 10: 10, 20, 30, 40.", "🐸"),
 [], [G("seq", 5, steps=[2], min=0, max=30, round=True, down=True), G("seq", 5, steps=[5], min=0, max=50, round=True, down=True), G("seq", 5, steps=[10], min=0, max=50, round=True, down=True)])
ORD = "primero segundo tercero cuarto quinto sexto séptimo octavo noveno décimo".split()
nivel("cien-5", "noventa", "Primero, segundo, tercero", "🏁", ficha("El orden en la fila", "Primero, segundo, tercero, cuarto, quinto.\nEl que está junto a la bandera es el primero.", "🏁"),
 [mc(f"Después del {ORD[i]} va el…", ORD[i + 1], [ORD[j], ORD[k]], f"{cap(ORD[i])}, {ORD[i + 1]}.") for i, j, k in [(0, 2, 4), (1, 3, 5), (3, 1, 7), (5, 3, 8), (7, 9, 2), (8, 6, 1)]] + [order("Ordena.", ORD[a:b], "Así van en orden.") for a, b in [(0, 3), (2, 5), (0, 4)]], [G("fila", 9)])

# ======================= SUMAR Y RESTAR
nivel("cta-1", "cuentas", "Juntar y sumar", "➕", ficha("Sumar es juntar", "3 manzanas y 2 manzanas.\nSi las juntas, hay 5.\n3 + 2 = 5", "➕"), [], [G("sumadib", 14)])
nivel("cta-2", "cuentas", "Sumas hasta 20", "🧮", ficha("Empieza por el mayor", "8 + 3\nPon el 8 en la cabeza y cuenta tres más: 9, 10, 11.", "🧮"), [], [G("add", 14, min=2, max=12, min2=2, max2=9, limit=20, mental=True)])
nivel("cta-3", "cuentas", "Sumas en vertical", "📝", ficha("Una cifra debajo de otra", "Las unidades debajo de las unidades.\nLas decenas debajo de las decenas.\nEmpieza por las unidades.", "📝"), [], [G("add", 12, min=11, max=88, limit=99, carry=False)])
nivel("cta-4", "cuentas", "Quitar y restar", "➖", ficha("Restar es quitar", "Hay 5 globos y se van 2.\nQuedan 3.\n5 − 2 = 3", "➖"), [], [G("restadib", 14)])
nivel("cta-5", "cuentas", "Restas hasta 20", "🎯", ficha("Cuenta hacia atrás", "13 − 3\nPon el 13 en la cabeza y cuenta tres hacia atrás: 12, 11, 10.", "🎯"), [], [G("sub", 14, min=11, max=20, min2=1, max2=9, mental=True)])
nivel("cta-6", "cuentas", "Restas en vertical", "📐", ficha("El número grande, arriba", "Las unidades debajo de las unidades.\nPrimero restamos las unidades y después las decenas.", "📐"), [], [G("sub", 12, min=22, max=99, min2=11, carry=False)])
nivel("cta-7", "cuentas", "Decenas enteras", "🔟", ficha("De diez en diez", "2 decenas y 3 decenas son 5 decenas.\n20 + 30 = 50", "🔟"), [], [G("decenas", 14)])
nivel("cta-8", "cuentas", "El número que falta", "❔", ficha("¿Cuánto falta?", "4 + ? = 9\nCuenta desde el 4 hasta el 9: 5, 6, 7, 8, 9.\nFaltan 5.", "❔"), [], [G("huecosuma", 14)])

# ======================= PROBLEMAS
SUMA = [("Carla tiene 3 globos y le dan 2 más. ¿Cuántos tiene?", 5, "3 + 2", "🎈"), ("Hay 4 patos en el lago y llegan 3. ¿Cuántos hay?", 7, "4 + 3", "🦆"), ("Martín come 2 fresas y luego 6. ¿Cuántas ha comido?", 8, "2 + 6", "🍓"), ("En una caja hay 5 lápices y en otra 5. ¿Cuántos hay?", 10, "5 + 5", "✏️"), ("Noa tiene 6 cromos y gana 4. ¿Cuántos tiene?", 10, "6 + 4", "🃏"), ("Suben 7 niños al autobús y después 2. ¿Cuántos hay?", 9, "7 + 2", "🚌"), ("El dragón guarda 8 monedas y encuentra 4. ¿Cuántas tiene?", 12, "8 + 4", "🐉"), ("La gallina puso 3 huevos ayer y hoy ha puesto 4. ¿Cuántos son?", 7, "3 + 4", "🐔"), ("En el cole hay 10 mochilas y llegan 5. ¿Cuántas hay?", 15, "10 + 5", "🎒"), ("Adam lee 6 páginas por la mañana y 5 por la tarde. ¿Cuántas lee?", 11, "6 + 5", "📖"), ("Hay 9 flores rojas y 3 amarillas. ¿Cuántas flores hay?", 12, "9 + 3", "🌸"), ("Una torre tiene 4 ventanas y otra tiene 4. ¿Cuántas ventanas hay?", 8, "4 + 4", "🏰")]
RESTA = [("Hay 5 globos y explotan 2. ¿Cuántos quedan?", 3, "5 − 2", "🎈"), ("Carla tiene 8 galletas y se come 3. ¿Cuántas quedan?", 5, "8 − 3", "🍪"), ("En la rama hay 6 pájaros y se van 4. ¿Cuántos quedan?", 2, "6 − 4", "🐦"), ("Olivia tiene 10 euros y gasta 4. ¿Cuántos euros le quedan?", 6, "10 − 4", "💶"), ("En el autobús van 9 niños y bajan 5. ¿Cuántos quedan?", 4, "9 − 5", "🚌"), ("Hay 7 velas encendidas y soplas 7. ¿Cuántas quedan encendidas?", 0, "7 − 7", "🕯️"), ("El caballero tiene 12 flechas y pierde 2. ¿Cuántas le quedan?", 10, "12 − 2", "🏹"), ("En el corral hay 10 ovejas y salen 3. ¿Cuántas quedan?", 7, "10 − 3", "🐑"), ("Yusuf tiene 15 canicas y regala 5. ¿Cuántas le quedan?", 10, "15 − 5", "🔵"), ("Hay 9 peras y se cae 1. ¿Cuántas quedan?", 8, "9 − 1", "🍐"), ("Mei tiene 6 lazos y Zoe tiene 4. ¿Cuántos lazos más tiene Mei?", 2, "6 − 4", "🎀"), ("Hay 11 peces y se esconden 3. ¿Cuántos se ven?", 8, "11 − 3", "🐟")]
def prob(q, a, c, p): return num(q, a, f"{c} = {a}.", pic=p, long=True, hint="Piensa si al final hay más o hay menos. Puedes dibujarlo o usar los dedos.")
nivel("prob-1", "problemas", "Problemas de sumar", "🧺", ficha("Lee, dibuja y suma", "Primero escucha los datos.\nLuego mira qué te preguntan.\nSi juntas o llegan más, suma.", "🧺"), [prob(*x) for x in SUMA])
nivel("prob-2", "problemas", "Problemas de restar", "🎈", ficha("Lee, dibuja y resta", "Primero escucha los datos.\nLuego mira qué te preguntan.\nSi se van, se gastan o se pierden, resta.", "🎈"), [prob(*x) for x in RESTA])
def signo(q, s, e, p): return mc(q, s, None, e, fixed=["+", "−"], pic=p, long=True, hint="¿Al final hay más que al principio, o hay menos?")
nivel("prob-3", "problemas", "¿Sumo o resto?", "⚖️", ficha("Elige la operación", "¿Al final hay más? Suma.\n¿Al final hay menos? Resta.", "⚖️"),
 [signo(f"{q} ¿Sumas o restas?", s, e, p) for q, s, e, p in [("Tengo 5 cromos y me dan 3.", "+", "Me dan más: sumo.", "🃏"), ("Tengo 7 caramelos y me como 2.", "−", "Ahora hay menos: resto.", "🍬"), ("Había 6 pájaros y se van 3.", "−", "Se van: resto.", "🐦"), ("En el parque hay 4 niños y llegan 5.", "+", "Llegan más: sumo.", "👦"), ("Pierdo 2 de mis 9 canicas.", "−", "Tengo menos: resto.", "🔵"), ("Junto mis 3 coches con los 4 de mi hermana.", "+", "Los junto: sumo.", "🚗"), ("Gasto 5 euros de los 8 que tengo.", "−", "Me queda menos: resto.", "💶"), ("Planto 6 flores y luego otras 2.", "+", "Hay más flores: sumo.", "🌸"), ("Regalo 4 de mis 10 pegatinas.", "−", "Me quedan menos: resto.", "⭐"), ("Suben 3 personas al tren, donde ya iban 9.", "+", "Hay más personas: sumo.", "🚂"), ("Se rompen 2 de los 6 huevos.", "−", "Quedan menos enteros: resto.", "🥚"), ("Leo 5 cuentos en mayo y 4 en junio. Quiero saber cuántos he leído.", "+", "Los junto: sumo.", "📚")]])

# ======================= MEDIR
def barra(*ls):
    ys = [40, 100, 160]
    return '<svg viewBox="0 0 200 200">' + ''.join(f'<rect x="10" y="{y - 14}" width="{l}" height="28" rx="8" fill="{c}" stroke="#1b2a38" stroke-width="4"/>' for y, l, c in zip(ys, ls, ("#e2493b", "#2f6fd0", "#f2b705"))) + '</svg>'
nivel("med-1", "medir", "Largo, corto, alto, bajo", "📏", ficha("Comparar tamaños", "Para comparar, pon las cosas juntas.\nTambién puedes medir con palmos o con pasos.", "📏"),
 [mc("¿Qué barra es la más larga?", "la roja", ["la azul", "la amarilla"], "La roja llega más lejos.", picSvg=barra(175, 110, 60)), mc("¿Qué barra es la más corta?", "la azul", ["la roja", "la amarilla"], "La azul es la que menos ocupa.", picSvg=barra(120, 50, 170)), mc("¿Qué barra es la más larga?", "la amarilla", ["la roja", "la azul"], "La amarilla llega más lejos.", picSvg=barra(70, 130, 180)), mc("¿Qué barra es la más corta?", "la roja", ["la azul", "la amarilla"], "La roja es la que menos ocupa.", picSvg=barra(45, 160, 100)),
  toca("¿Cuál es el más alto?", "jirafa", ["perro", "gallina"], "La jirafa es el animal más alto."), toca("¿Cuál es el más bajo?", "hormiga", ["caballo", "oveja"], "La hormiga es muy bajita."),
  order("Ordena los animales, del más pequeño al más grande.", ["🐜", "🐱", "🐘"], "Hormiga, gato, elefante."), order("Ordena los animales, del más pequeño al más grande.", ["🐝", "🐔", "🐄"], "Abeja, gallina, vaca."), order("Ordena los animales, del más grande al más pequeño.", ["🐋", "🐴", "🐭"], "Ballena, caballo, ratón."),
  mc("¿Con qué mides mejor una mesa?", "con palmos", ["con pasos", "con un reloj"], "La mesa se puede medir con la mano: en palmos."), mc("¿Con qué mides mejor el patio?", "con pasos", ["con dedos", "con una balanza"], "El patio es grande: se mide con pasos."), mc("Un lápiz es más corto que…", "un coche", ["un dedal", "una hormiga"], "El coche es mucho más largo.")])
nivel("med-2", "medir", "¿Pesa más? ¿Cabe más?", "⚖️", ficha("Peso y capacidad", "Los kilos dicen cuánto pesa algo.\nLos litros dicen cuánto cabe en una botella.", "⚖️"),
 [toca("¿Qué pesa más?", "elefante", ["gato", "pato"], "El elefante pesa muchísimo."), toca("¿Qué pesa menos?", "hoja", ["sandía", "coche"], "La hoja es muy ligera."), toca("¿Qué pesa más?", "coche", ["bici", "pelota"], "El coche pesa más."), toca("¿Qué pesa menos?", "globo", ["libro", "martillo"], "El globo casi no pesa."), toca("¿Qué pesa más?", "sandía", ["fresa", "cereza"], "La sandía pesa más."),
  mc("¿Dónde cabe más agua?", "🛁", ["☕", "🥛"], "En la bañera cabe mucha agua."), mc("¿Dónde cabe menos agua?", "🥄", ["🛁", "🍲"], "En la cuchara cabe muy poca."), mc("¿Dónde cabe más?", "en una piscina", ["en un vaso", "en un cubo"], "En la piscina cabe mucha más agua."), mc("¿Cómo se mide el peso de las patatas?", "en kilos", ["en litros", "en horas"], "El peso se mide en kilos."), mc("¿Cómo se mide la leche?", "en litros", ["en metros", "en días"], "La leche se mide en litros.", pic="🥛"), mc("¿Con qué pesamos la fruta?", "con una balanza", ["con una regla", "con un reloj"], "La balanza sirve para pesar."), order("Ordena del que menos pesa al que más.", ["🍒", "🍉", "🚗"], "Cereza, sandía, coche.")])
nivel("med-3", "medir", "El reloj en punto", "🕒", ficha("En punto", "La aguja larga está arriba, en el 12.\nLa aguja corta dice la hora.\nSi señala el 3, son las tres en punto.", "🕒"), [], [G("setclock", 6, modes=["oclock"]), G("clock", 7, facil=True, modes=["oclock"])])
nivel("med-4", "medir", "El reloj y media", "🕞", ficha("Y media", "La aguja larga está abajo, en el 6.\nLa aguja corta está entre dos números.\nHan pasado 30 minutos.", "🕞"), [], [G("setclock", 5, modes=["half", "half", "oclock"]), G("clock", 6, facil=True, modes=["half", "half", "oclock"]), G("digital", 4, mins=[0, 30])])
DIAS = "lunes martes miércoles jueves viernes sábado domingo".split()
MESES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split()
nivel("med-5", "medir", "Días y meses", "📅", ficha("La semana y el año", "La semana tiene 7 días: lunes, martes, miércoles, jueves, viernes, sábado y domingo.\nEl año tiene 12 meses. Empieza en enero y acaba en diciembre.", "📅"),
 [order("Ordena los días.", DIAS[a:b], "Así van en la semana.") for a, b in [(0, 3), (2, 5), (4, 7)]] + [order("Ordena los meses.", MESES[a:b], "Así van en el año.") for a, b in [(0, 3), (3, 6), (8, 11)]]
 + [mc(q, a, o, e) for q, a, o, e in [("Hoy es lunes. ¿Qué día es mañana?", "martes", ["domingo", "jueves"], "Después del lunes va el martes."), ("Hoy es viernes. ¿Qué día fue ayer?", "jueves", ["sábado", "lunes"], "Antes del viernes va el jueves."), ("¿Cuántos días tiene la semana?", "7", ["5", "12"], "La semana tiene siete días."), ("¿Cuántos meses tiene el año?", "12", ["7", "10"], "El año tiene doce meses."), ("¿Cuál es el primer mes del año?", "enero", ["diciembre", "mayo"], "El año empieza en enero."), ("¿En qué mes es Navidad?", "diciembre", ["agosto", "abril"], "La Navidad es en diciembre."), ("Hoy es sábado. ¿Qué día es mañana?", "domingo", ["viernes", "martes"], "Después del sábado va el domingo."), ("Lo que pasó ayer…", "ya ha pasado", ["pasará luego", "pasa ahora"], "Ayer es antes de hoy.")]])
nivel("med-6", "medir", "Monedas y billetes", "💶", ficha("Pagar con euros", "Hay monedas de 1 y de 2 euros.\nHay billetes de 5 y de 10 euros.\nJunta hasta llegar al precio.", "💶"), 
 [mc("¿Qué vale más?", "10 €", ["5 €", "2 €"], "Diez euros es más dinero."), mc("Dos monedas de 1 € son…", "2 €", ["1 €", "5 €"], "Uno más uno son dos euros."), mc("Un billete de 5 € y otro de 5 € son…", "10 €", ["5 €", "20 €"], "Cinco más cinco son diez euros."), mc("¿Cuál es una moneda?", "2 €", ["5 €", "10 €"], "De 5 y de 10 euros hay billetes.")],
 [G("monedas", 5, values=[100, 200], maxCoins=4), G("monedas", 3, values=[100, 200, 500], maxCoins=3), G("pay", 6, values=[1000, 500, 200, 100], maxCoins=2)])

# ======================= FORMAS Y DATOS
nivel("for-1", "formas", "Círculo, cuadrado y compañía", "🔷", ficha("Cuatro figuras", "El círculo es redondo.\nEl triángulo tiene 3 lados.\nEl cuadrado tiene 4 lados iguales.\nEl rectángulo tiene 2 largos y 2 cortos.", "🔷"),
 [sort("¿Qué forma tienen?", [["Círculo", ["🍪", "⏰", "💿", "🌕"]], ["Triángulo", ["🔺", "⛺", "📐", "⚠️"]]], "El círculo es redondo y el triángulo tiene tres lados.", per=3), toca("¿Cuál es redondo?", "galleta", ["libro", "sobre"], "La galleta es como un círculo."), mc("¿Cuál tiene forma de rectángulo?", "✉️", ["🍪", "🔺"], "El sobre es un rectángulo."), mc("¿Cuál tiene forma de triángulo?", "🔺", ["🍪", "✉️"], "Tiene tres lados."), mc("¿Qué figura rueda mejor?", "el círculo", ["el cuadrado", "el triángulo"], "El círculo no tiene esquinas.")],
 [G("figura", 10)])
def sitio(x, y, extra=''):
    return f'<svg viewBox="0 0 200 200"><rect x="60" y="70" width="80" height="70" rx="6" fill="#d9a066" stroke="#5b3a1a" stroke-width="6"/>{extra}<text x="{x}" y="{y}" font-size="44" text-anchor="middle">🐱</text></svg>'
SI = {"dentro": sitio(100, 122), "fuera": sitio(170, 190), "encima": sitio(100, 64), "debajo": sitio(100, 190), "izq": sitio(30, 122), "der": sitio(170, 122)}
nivel("for-2", "formas", "Dentro, fuera, izquierda, derecha", "🧭", ficha("¿Dónde está?", "Dentro y fuera. Encima y debajo.\nTu mano izquierda y tu mano derecha.\nMira bien dónde está el gato.", "🧭"),
 [mc("¿Dónde está el gato?", a, o, e, picSvg=SI[k]) for k, a, o, e in [("dentro", "dentro de la caja", ["fuera de la caja", "debajo de la caja"], "El gato está dentro."), ("fuera", "fuera de la caja", ["dentro de la caja", "encima de la caja"], "El gato está fuera."), ("encima", "encima de la caja", ["debajo de la caja", "dentro de la caja"], "El gato está encima."), ("debajo", "debajo de la caja", ["encima de la caja", "dentro de la caja"], "El gato está debajo."), ("izq", "a la izquierda", ["a la derecha", "encima"], "El gato está a la izquierda de la caja."), ("der", "a la derecha", ["a la izquierda", "debajo"], "El gato está a la derecha de la caja.")]]
 + [mc(q, a, o, e, show=s) for q, a, o, e, s in [("¿Quién está a la izquierda del todo?", "🐶", ["🐱", "🐭"], "El perro está el primero por la izquierda.", "🐶 🐱 🐭"), ("¿Quién está a la derecha del todo?", "🦊", ["🐸", "🐰"], "El zorro está el último por la derecha.", "🐸 🐰 🦊"), ("¿Quién está en el centro?", "🐷", ["🐔", "🐴"], "El cerdo está entre los otros dos.", "🐔 🐷 🐴"), ("¿Quién está entre el león y el mono?", "🐘", ["🦁", "🐵"], "El elefante está entre los dos.", "🦁 🐘 🐵")]]
 + [mc("¿Hacia dónde va la flecha?", a, o, f"Va hacia {'arriba' if a == 'arriba' else 'abajo' if a == 'abajo' else a.replace('a la', 'la')}.", show=s) for s, a, o in [("➡️", "a la derecha", ["a la izquierda", "arriba"]), ("⬅️", "a la izquierda", ["a la derecha", "abajo"]), ("⬆️", "arriba", ["abajo", "a la derecha"]), ("⬇️", "abajo", ["arriba", "a la izquierda"])]])
nivel("for-3", "formas", "Sigue la serie", "🔴", ficha("Lo que se repite", "Rojo, azul, rojo, azul…\n¿Qué viene después? Rojo.\nBusca el trozo que se repite.", "🔴"), [], [G("patron", 14)])
nivel("for-4", "formas", "Las dos mitades iguales", "🦋", ficha("Como en un espejo", "Dobla una mariposa por la mitad.\nLos dos lados son iguales.\nEso es la simetría.", "🦋"),
 [tf("Las dos alas de una mariposa son iguales.", True, "Un ala es como la otra en un espejo.", pic="🦋"), tf("Si doblas un corazón de papel por el centro, las mitades coinciden.", True, "El corazón es simétrico.", pic="❤️"), mc("¿Qué usamos para ver algo al revés, como en la simetría?", "un espejo", ["un martillo", "una cuchara"], "En el espejo se ve la otra mitad.")], [G("simetria", 12)])
nivel("for-5", "formas", "Cuenta y mira el gráfico", "📊", ficha("Un dibujo por cada uno", "En el gráfico, cada dibujo vale uno.\nLa fila más larga es la que más tiene.", "📊"), [], [G("grafico", 10), G("recuento", 5)])

# ======================= LÍNEAS, PARES, TRES NÚMEROS, RELOJ DIGITAL Y LLEVADAS
def linea(d, puntas=True):
    p = [float(x) for x in d.replace('M', ' ').replace('L', ' ').replace('C', ' ').replace('Z', ' ').split()]
    c = f'<circle cx="{p[0]:g}" cy="{p[1]:g}" r="7" fill="#d92626"/><circle cx="{p[-2]:g}" cy="{p[-1]:g}" r="7" fill="#d92626"/>' if puntas else ''
    return f'<svg viewBox="0 0 200 130"><path d="{d}" fill="none" stroke="#1f6fd1" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>{c}</svg>'
RECTA, RECTA2 = linea("M20 65L180 65"), linea("M30 110L170 20")
CURVA, CURVA2 = linea("M20 90C60 -20 110 180 180 40"), linea("M20 40C70 130 130 130 180 40")
ZIGZAG, ZIGZAG2 = linea("M20 100L65 25L110 100L180 25"), linea("M20 30L80 30L80 100L180 100")
CERRADA, CERRADA2 = linea("M100 15C190 15 190 115 100 115C10 115 10 15 100 15Z", False), linea("M40 110L60 25L160 40L150 110Z", False)
nivel("for-6", "formas", "Líneas rectas y curvas", "〰️", ficha("Líneas", "La recta va derecha.\nLa curva se dobla.\nSi se cierra, es una línea cerrada.\nSi tiene dos puntas, está abierta.", "〰️"),
 [mc("Toca la línea recta.", RECTA, [CURVA, ZIGZAG], "La recta no se dobla."), mc("Toca la línea recta.", RECTA2, [CURVA2, ZIGZAG2], "Está inclinada, pero no se dobla."), mc("Toca la línea curva.", CURVA, [RECTA2, ZIGZAG2], "La curva se dobla poco a poco."), mc("Toca la línea curva.", CURVA2, [RECTA, ZIGZAG], "La curva se dobla poco a poco."),
  mc("Toca la línea cerrada.", CERRADA, [CURVA, RECTA], "No tiene puntas: está cerrada."), mc("Toca la línea cerrada.", CERRADA2, [ZIGZAG, CURVA2], "No tiene puntas: está cerrada."), mc("Toca la línea abierta.", ZIGZAG, [CERRADA, CERRADA2], "Tiene dos puntas: está abierta."), mc("Toca la línea hecha con trozos rectos.", ZIGZAG2, [CURVA, CERRADA], "Tiene varios trozos rectos."),
  mc("¿Cómo es esta línea?", "recta", ["curva", "cerrada"], "Va derecha, sin doblarse.", picSvg=RECTA2), mc("¿Cómo es esta línea?", "curva", ["recta", "cerrada"], "Se dobla.", picSvg=CURVA2), mc("¿Está abierta o cerrada?", "cerrada", ["abierta"], "No tiene puntas.", picSvg=CERRADA2), mc("¿Está abierta o cerrada?", "abierta", ["cerrada"], "Tiene dos puntas.", picSvg=CURVA), tf("El borde de un círculo es una línea curva.", True, "Se dobla todo el rato."), tf("El borde de una regla es una línea curva.", False, "Es una línea recta.", pic="📏")])
nivel("cien-6", "noventa", "Pares e impares", "🧦", ficha("¿Quedan todos con pareja?", "2, 4, 6 y 8 son pares: todos tienen pareja.\n1, 3, 5, 7 y 9 son impares: sobra uno.", "🧦"),
 [mc("Haz parejas. ¿Sobra uno?", "no sobra ninguno", ["sobra uno"], "4 es par: salen dos parejas.", pic="🍎🍎🍎🍎"), mc("Haz parejas. ¿Sobra uno?", "sobra uno", ["no sobra ninguno"], "5 es impar: salen dos parejas y sobra uno.", pic="🐥🐥🐥🐥🐥"), mc("Haz parejas. ¿Sobra uno?", "no sobra ninguno", ["sobra uno"], "6 es par: salen tres parejas.", pic="👟👟👟👟👟👟"), mc("Haz parejas. ¿Sobra uno?", "sobra uno", ["no sobra ninguno"], "3 es impar: sale una pareja y sobra uno.", pic="🎈🎈🎈"),
  mc("¿Cuál es par?", "8", ["7", "5"], "8 es par: son cuatro parejas."), mc("¿Cuál es impar?", "9", ["6", "2"], "9 es impar: siempre sobra uno."), order("Ordena los pares.", ["2", "4", "6", "8"], "Dos, cuatro, seis y ocho: de dos en dos."), order("Ordena los impares.", ["1", "3", "5", "7"], "Uno, tres, cinco y siete: de dos en dos.")],
 [G("evenodd", 6, min=1, max=20), G("parity", 2, min=1, max=20)])
nivel("cta-9", "cuentas", "Sumar tres números", "3️⃣", ficha("Primero dos y después otro", "2 + 3 + 4\nPrimero, 2 y 3 son 5.\nDespués, 5 y 4 son 9.", "3️⃣"), [], [G("tres", 14)])
nivel("med-7", "medir", "El reloj digital", "⏱️", ficha("Un reloj con números", "Los primeros números son la hora.\nCon 00, es la hora en punto.\nCon 30, es la hora y media.", "⏱️"),
 [mc("¿Qué hora es?", "las ocho en punto", ["las ocho y media", "las tres en punto"], "Con dos ceros, es en punto.", show="08:00", mudo=False), mc("¿Qué reloj marca las tres y media?", "03:30", ["03:00", "08:30"], "Con 30, es la hora y media."), mc("¿Qué reloj marca las cinco en punto?", "05:00", ["05:30", "10:00"], "Con dos ceros, es en punto."), mc("¿Qué reloj marca las diez y media?", "10:30", ["10:00", "01:30"], "Con 30, es la hora y media."),
  mc("El colegio empieza a las nueve en punto. ¿Qué marca el reloj?", "09:00", ["09:30", "06:00"], "Las nueve en punto es 09:00.", pic=P("mochila"))], [G("digital", 9, mins=[0, 30])])
nivel("cta-10", "cuentas", "Sumas llevando", "🎒", ficha("Me llevo una", "17 + 5\n7 y 5 son 12: escribo el 2 y me llevo 1.\nEse 1 se suma con las decenas.", "🎒"), [], [G("add", 14, min=12, max=68, min2=5, max2=29, limit=99, carry=True)])

# Los niveles van en el orden en que se dan en el cole, unidad a unidad.
ZONAS = [
 ({"id": "diez", "name": "La puerta del 10", "emoji": "🔟", "description": "Cuenta hasta el 10, suma, y busca dónde están las cosas."},
  "m1-diez-1 m1-diez-2 m1-diez-3 m1-cta-1 m1-for-2 m1-for-3"),
 ({"id": "formas", "name": "El taller de las formas", "emoji": "🔷", "description": "Restas, la decena, las figuras, el peso y los gráficos."},
  "m1-cta-4 m1-diez-4 m1-cta-8 m1-cien-1 m1-for-1 m1-med-2 m1-for-5"),
 ({"id": "problemas", "name": "La sala de los problemas", "emoji": "🤔", "description": "Sumas hasta 20, problemas de sumar y las líneas."},
  "m1-cta-2 m1-prob-1 m1-for-6 m1-for-4"),
 ({"id": "noventa", "name": "La muralla del 99", "emoji": "🧱", "description": "Números hasta el 99, restas hasta 20, pares e impares y medir."},
  "m1-cien-2 m1-cta-9 m1-cta-5 m1-cien-4 m1-cien-6 m1-prob-2 m1-med-1"),
 ({"id": "medir", "name": "La torre del reloj", "emoji": "⏰", "description": "Comparar, ordenar, cuentas en vertical, días y horas."},
  "m1-cien-3 m1-cien-5 m1-cta-7 m1-cta-3 m1-cta-6 m1-med-5 m1-med-3 m1-med-4 m1-med-7"),
 ({"id": "cuentas", "name": "El patio de las cuentas", "emoji": "➕", "description": "Sumas llevando, problemas y dinero."},
  "m1-cta-10 m1-prob-3 m1-med-6"),
]
guarda({"id": "mates", "name": "La fortaleza de los números", "short": "Matemáticas", "emoji": "🔢", "color": "#2f6fd0", "description": "Números hasta el 99, sumas y restas, problemas, medidas, formas y gráficos."}, L, ZONAS,
 {"🍎🍎🍎🍎": "cuatro", "🍎🍎": "dos", "🍎🍎🍎": "tres", "⭐⭐": "dos", "⭐⭐⭐⭐": "cuatro", "⭐⭐⭐⭐⭐": "cinco", "🐟🐟🐟": "tres", "🐟🐟": "dos", "🐟🐟🐟🐟": "cuatro", "🎈🎈🎈🎈🎈": "cinco", "🎈🎈🎈🎈": "cuatro", "🎈🎈🎈": "tres", "🛁": "bañera", "🥛": "vaso", "💿": "disco", "🌕": "luna llena", "🔺": "triángulo", "📐": "escuadra", "⚠️": "señal de peligro", "⛺": "tienda de campaña", "−": "menos"})
