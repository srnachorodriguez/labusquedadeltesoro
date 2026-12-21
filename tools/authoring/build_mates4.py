"""Genera cursos/4/content/islands4/mates.json (Planeta de los Números, 4º de Primaria).
Basado en los saberes básicos MAT.2.* de la Orden de 30 de mayo de 2023 (Andalucía).
Uso: python tools/authoring/build_mates4.py
"""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'cursos/4/content/islands4/mates.json'

def mc(q, a, o, e=None, **k):
    d = {"q": q, "a": a, "o": o}
    if e: d["e"] = e
    d.update(k); return d
def tf(q, a, e=None, **k):
    d = {"t": "tf", "q": q, "a": a}
    if e: d["e"] = e
    d.update(k); return d
def num(q, a, e=None, **k):
    d = {"t": "num", "q": q, "a": a}
    if e: d["e"] = e
    d.update(k); return d
def ficha(title, text): return {"kind": "ficha", "title": title, "emoji": "📘", "text": text}
def P(q, pic, v, r, e): return {"q": q, "pic": pic, "v": v, "r": r, "e": e}

zones = [
 {"id": "num", "name": "Cráter de los Números", "emoji": "🔢", "description": "Números hasta el 9999, redondeo, ordinales y números romanos."},
 {"id": "cal", "name": "Anillo del Cálculo", "emoji": "➕", "description": "Sumas y restas grandes, cálculo mental y la prueba de las cuentas."},
 {"id": "mul", "name": "Órbita de la Multiplicación", "emoji": "✖️", "description": "Las tablas, multiplicar por una y dos cifras y dividir."},
 {"id": "fra", "name": "Luna de las Fracciones", "emoji": "🍕", "description": "Fracciones propias: leerlas, compararlas y calcularlas."},
 {"id": "med", "name": "Estación de las Medidas", "emoji": "📏", "description": "Longitud, masa, capacidad, tiempo y dinero."},
 {"id": "geo", "name": "Nebulosa de las Formas", "emoji": "🔺", "description": "Figuras, perímetros, ángulos, rectas y simetrías."},
 {"id": "dat", "name": "Observatorio de los Datos", "emoji": "📊", "description": "Gráficos, la moda y la probabilidad."},
 {"id": "pro", "name": "Base de los Problemas", "emoji": "🧩", "description": "Lee, piensa, calcula y comprueba como una comandante."},
]

L = []
# ---------------- Números
L.append({"id": "m4-num-1", "zone": "num", "title": "Números hasta el 9999", "emoji": "🔢",
 "reading": ficha("Unidades de millar", "10 unidades forman 1 decena. 10 decenas forman 1 centena.\n10 centenas forman 1 unidad de millar (UM): 1000.\nEl número 4.586 tiene 4 UM, 5 centenas, 8 decenas y 6 unidades.\n4.586 = 4000 + 500 + 80 + 6."),
 "gen": [{"g": "place4", "n": 8}, {"g": "neighbor", "n": 3, "min": 999, "max": 9998}]})
L.append({"id": "m4-num-2", "zone": "num", "title": "Leer y escribir números grandes", "emoji": "✍️",
 "reading": ficha("Cómo se leen", "Se lee primero el millar y luego el resto: 3.250 se lee «tres mil doscientos cincuenta».\nEl 1000 se lee «mil», no «un mil».\nEl 2.007 se lee «dos mil siete»: el cero no se lee."),
 "gen": [{"g": "words", "n": 8, "min": 1000, "max": 9999}, {"g": "place4", "n": 3}]})
L.append({"id": "m4-num-3", "zone": "num", "title": "Comparar y ordenar", "emoji": "⚖️",
 "reading": ficha("Mayor y menor", "Para comparar dos números, mira primero las unidades de millar; si son iguales, las centenas, y así sigues.\n5.120 > 4.980 porque 5 UM es más que 4 UM.\nEl signo < o > apunta siempre al número más pequeño."),
 "gen": [{"g": "compare", "n": 6, "min": 1000, "max": 9999}, {"g": "sortnums", "n": 4, "min": 1000, "max": 9999}, {"g": "seq", "n": 3, "steps": [100, 1000, 50, 25], "min": 1000, "max": 5000, "round": True}]})
L.append({"id": "m4-num-4", "zone": "num", "title": "Redondear y estimar", "emoji": "🎯",
 "reading": ficha("Redondear", "Redondear es cambiar un número por otro «redondo» que esté cerca.\n4.380 redondeado a la centena es 4.400, porque está más cerca de 4.400 que de 4.300.\nSi la cifra que miras es 5 o más, se redondea hacia arriba."),
 "gen": [{"g": "roundto", "n": 8, "to": [10, 100, 1000], "min": 100, "max": 9999}],
 "items": [mc("Una nave recorre 2.890 km. ¿Cuántos km son, aproximadamente?", "Unos 3.000", ["Unos 2.000", "Unos 4.000"], "2.890 está más cerca de 3.000."),
           mc("Para estimar 498 + 302, redondeo a la centena y sumo…", "500 + 300", ["400 + 300", "500 + 400"], "498 ≈ 500 y 302 ≈ 300, así que da unos 800.")]})
L.append({"id": "m4-num-5", "zone": "num", "title": "Ordinales y números romanos", "emoji": "🏛️",
 "reading": ficha("Ordinales y romanos", "Los ordinales dicen el orden: 1.º primero, 10.º décimo, 20.º vigésimo, 33.º trigésimo tercero.\nLos romanos usaban letras: I=1, V=5, X=10, L=50, C=100, D=500, M=1000.\nUna letra pequeña delante de una grande resta: IV=4, IX=9, XL=40.\nLos verás en relojes, en los siglos y en monumentos romanos de Andalucía, como Itálica."),
 "gen": [{"g": "ordinal", "n": 5, "min": 1, "max": 99}, {"g": "roman", "n": 6, "min": 1, "max": 100}]})
# ---------------- Cálculo
L.append({"id": "m4-cal-1", "zone": "cal", "title": "Sumas de cuatro cifras", "emoji": "➕",
 "reading": ficha("Sumar llevando", "Coloca los números en columnas: unidades debajo de unidades, decenas debajo de decenas…\nEmpieza a sumar por las unidades.\nSi una columna pasa de 9, escribe las unidades y lleva 1 a la siguiente columna."),
 "gen": [{"g": "add", "n": 10, "min": 1000, "max": 6000, "min2": 100, "max2": 3999, "limit": 9999}]})
L.append({"id": "m4-cal-2", "zone": "cal", "title": "Restas de cuatro cifras", "emoji": "➖",
 "reading": ficha("Restar llevando", "Empieza por las unidades.\nSi la cifra de arriba es más pequeña, añádele 10 y lleva 1 a la cifra de abajo de la columna siguiente.\nPrueba de la resta: resultado + lo que restas = el número de arriba."),
 "gen": [{"g": "sub", "n": 10, "min": 1000, "max": 9999, "min2": 100, "max2": 4999}]})
L.append({"id": "m4-cal-3", "zone": "cal", "title": "Cálculo mental", "emoji": "🧠",
 "reading": ficha("Trucos", "Para sumar 99, suma 100 y quita 1.\nPara sumar 1.000, solo cambia la cifra de los millares: 3.450 + 1.000 = 4.450.\nPara multiplicar por 10, 100 o 1000 añade uno, dos o tres ceros."),
 "gen": [{"g": "by10", "n": 6, "max": 9999}, {"g": "add", "n": 3, "min": 100, "max": 900, "min2": 100, "max2": 900, "limit": 9999}],
 "items": [num("¿Cuánto es 3.450 + 1.000?", 4450, "Solo cambia la cifra de los millares: 4.450.", show="3450 + 1000"),
           num("¿Cuánto es 2.600 + 400?", 3000, "600 + 400 = 1.000, así que 2.600 + 400 = 3.000.", show="2600 + 400"),
           num("¿Cuánto es 5.000 − 1?", 4999, show="5000 − 1"),
           num("¿Cuánto es 250 + 99?", 349, "Suma 100 (350) y quita 1: 349.", show="250 + 99")]})
L.append({"id": "m4-cal-4", "zone": "cal", "title": "Números que faltan y la prueba", "emoji": "🔍",
 "reading": ficha("Sumar y restar son operaciones contrarias", "Si 2.500 + ? = 4.000, el número que falta es 4.000 − 2.500 = 1.500.\nPara comprobar una suma, resta uno de los sumandos al resultado.\nPara comprobar una resta, suma el resultado y lo que restaste."),
 "gen": [{"g": "missing", "n": 5, "min": 100, "max": 2000}, {"g": "check", "n": 5}]})
# ---------------- Multiplicar y dividir
L.append({"id": "m4-mul-1", "zone": "mul", "title": "Repaso de las tablas", "emoji": "✖️",
 "reading": ficha("Las tablas", "Multiplicar es sumar el mismo número varias veces: 6 × 4 = 6 + 6 + 6 + 6 = 24.\nEl orden no cambia el resultado: 6 × 4 = 4 × 6.\nCualquier número por 0 da 0; por 1 da el mismo número."),
 "gen": [{"g": "mul", "n": 10, "tables": [6, 7, 8, 9], "from": 2, "to": 10}]})
L.append({"id": "m4-mul-2", "zone": "mul", "title": "Multiplicar por una cifra", "emoji": "🚀",
 "reading": ficha("Multiplicar por una cifra", "Multiplica la cifra de abajo por cada cifra de arriba, empezando por las unidades.\nSi te pasas de 9, escribe las unidades y lleva las decenas a la siguiente columna.\nEjemplo: 243 × 3 = 729."),
 "gen": [{"g": "mulx", "n": 10, "min": 12, "max": 999, "min2": 2, "max2": 9}]})
L.append({"id": "m4-mul-3", "zone": "mul", "title": "Multiplicar por dos cifras", "emoji": "🛰️",
 "reading": ficha("Multiplicar por dos cifras", "Para 34 × 12: primero 34 × 2 = 68.\nLuego 34 × 1 decena = 340 (deja un hueco o un cero a la derecha).\nSuma: 68 + 340 = 408."),
 "gen": [{"g": "mulx", "n": 10, "min": 11, "max": 99, "min2": 11, "max2": 49}]})
L.append({"id": "m4-mul-4", "zone": "mul", "title": "Dividir entre una cifra", "emoji": "➗",
 "reading": ficha("La división", "Dividir es repartir en partes iguales.\nEn 84 : 4 = 21, 84 es el dividendo, 4 el divisor y 21 el cociente.\nPrueba: divisor × cociente = dividendo (4 × 21 = 84)."),
 "gen": [{"g": "div", "n": 10, "min": 2, "max": 50, "min2": 2, "max2": 9}]})
L.append({"id": "m4-mul-5", "zone": "mul", "title": "Divisiones con resto", "emoji": "🍬",
 "reading": ficha("El resto", "A veces sobra algo al repartir: 23 caramelos entre 5 niños son 4 para cada uno y sobran 3.\n23 : 5 = 4 y el resto es 3.\nEl resto siempre es más pequeño que el divisor.\nPrueba: divisor × cociente + resto = dividendo (5 × 4 + 3 = 23)."),
 "gen": [{"g": "div", "n": 10, "min": 3, "max": 99, "min2": 2, "max2": 9, "rest": True}]})
# ---------------- Fracciones
L.append({"id": "m4-fra-1", "zone": "fra", "title": "¿Qué es una fracción?", "emoji": "🍕",
 "reading": ficha("Las fracciones", "Una fracción indica las partes que tomamos de algo partido en partes iguales.\nEn 3/8, el 8 (denominador) dice en cuántas partes iguales se parte.\nEl 3 (numerador) dice cuántas partes cogemos.\n3/8 se lee «tres octavos»."),
 "gen": [{"g": "frac", "n": 10, "kinds": ["pic", "pic", "words"], "maxd": 12}]})
L.append({"id": "m4-fra-2", "zone": "fra", "title": "Comparar fracciones", "emoji": "⚖️",
 "reading": ficha("Comparar", "Si dos fracciones tienen el mismo denominador, es mayor la que tiene el numerador mayor: 5/8 > 3/8.\nSi el numerador es igual al denominador, tenemos la unidad entera: 4/4 = 1.\nUna fracción propia tiene el numerador menor que el denominador."),
 "gen": [{"g": "frac", "n": 7, "kinds": ["compare"], "maxd": 12}],
 "items": [mc("¿Cuál de estas fracciones es propia?", "3/5", ["5/3", "7/7"], "En una fracción propia el numerador es menor que el denominador."),
           tf("4/4 es igual a una unidad entera.", True, "Coges las 4 partes de 4: el entero."),
           mc("¿Qué es más grande: 1/2 o 1/4 de la misma pizza?", "1/2", ["1/4", "Son iguales"], "Si partes en menos trozos, cada trozo es más grande.")]})
L.append({"id": "m4-fra-3", "zone": "fra", "title": "Fracción de una cantidad", "emoji": "🪐",
 "reading": ficha("Calcular la fracción de un número", "Para calcular 3/4 de 20:\n1. Divide entre el denominador: 20 : 4 = 5.\n2. Multiplica por el numerador: 5 × 3 = 15.\nAsí, 3/4 de 20 son 15."),
 "gen": [{"g": "frac", "n": 8, "kinds": ["of"]}],
 "items": [num("La mitad de una hora son… (minutos)", 30, "1 hora = 60 minutos; 60 : 2 = 30."),
           num("Un cuarto de hora son… (minutos)", 15, "60 : 4 = 15 minutos.")]})
# ---------------- Medidas
L.append({"id": "m4-med-1", "zone": "med", "title": "Longitud: km, m, cm y mm", "emoji": "📏",
 "reading": ficha("Medir longitudes", "1 kilómetro (km) = 1000 metros.\n1 metro (m) = 100 centímetros.\n1 centímetro (cm) = 10 milímetros (mm).\nUsamos km para distancias entre ciudades, m para una habitación, cm para un lápiz y mm para una hormiga."),
 "gen": [{"g": "units", "n": 6, "only": ["km-m", "m-cm", "cm-mm"]}],
 "items": [mc("¿Qué unidad usarías para medir la distancia de Sevilla a Málaga?", "kilómetros", ["centímetros", "milímetros"]),
           mc("¿Cuánto mide, más o menos, un lápiz?", "15 cm", ["15 m", "15 km"]),
           tf("Una hormiga mide unos 5 milímetros.", True),
           mc("¿Qué es más largo?", "2 m", ["150 cm", "1.500 mm"], "2 m = 200 cm, que es más que 150 cm (1.500 mm).")]})
L.append({"id": "m4-med-2", "zone": "med", "title": "Masa y capacidad", "emoji": "⚖️",
 "reading": ficha("Kilos, gramos, litros y mililitros", "1 kilogramo (kg) = 1000 gramos (g). Medio kilo son 500 g.\n1 litro (l) = 1000 mililitros (ml). Medio litro son 500 ml.\nUn cartón de leche tiene 1 litro; una cuchara de jarabe, unos 5 ml."),
 "gen": [{"g": "units", "n": 6, "only": ["kg-g", "l-ml"]}],
 "items": [mc("¿Cuánto pesa, más o menos, una manzana?", "200 g", ["200 kg", "2 kg"]),
           mc("¿Qué capacidad tiene un vaso de agua?", "250 ml", ["250 l", "25 l"]),
           num("¿Cuántos gramos son medio kilo?", 500),
           num("¿Cuántos mililitros son un cuarto de litro?", 250, "1 l = 1000 ml; 1000 : 4 = 250 ml."),
           tf("1 kg de plumas pesa lo mismo que 1 kg de hierro.", True, "Las dos cosas pesan 1 kg: ¡es una pregunta trampa!")]})
L.append({"id": "m4-med-3", "zone": "med", "title": "El tiempo", "emoji": "⏰",
 "reading": ficha("Medir el tiempo", "1 año = 12 meses = 365 días (366 si es bisiesto).\n1 semana = 7 días. 1 día = 24 horas. 1 hora = 60 minutos.\nPara saber cuánto dura algo, cuenta desde la hora de inicio hasta la de final."),
 "gen": [{"g": "clock", "n": 4, "modes": ["quarter", "quarterto", "five"]}, {"g": "digital", "n": 2, "mins": [5, 10, 20, 25, 35, 40, 50, 55]}],
 "items": [num("¿Cuántos días tiene una semana?", 7), num("¿Cuántas horas tiene un día?", 24), num("¿Cuántos minutos tiene una hora?", 60),
           num("¿Cuántos meses tiene un año?", 12), num("¿Cuántos días son 3 semanas?", 21, "3 × 7 = 21 días."),
           num("Una película empieza a las 17:00 y termina a las 18:30. ¿Cuántos minutos dura?", 90, "De 17:00 a 18:00 hay 60 min y luego 30 más: 90 minutos.", long=True),
           num("Una nave despega a las 9:15 y llega a las 9:50. ¿Cuántos minutos ha tardado?", 35, "50 − 15 = 35 minutos.", long=True)]})
L.append({"id": "m4-med-4", "zone": "med", "title": "Euros y céntimos", "emoji": "💶",
 "reading": ficha("El dinero", "1 euro = 100 céntimos.\n2,50 € son 2 euros y 50 céntimos.\nPara saber el cambio, resta lo que cuesta a lo que pagas.\nAhorrar es guardar una parte del dinero para más adelante."),
 "gen": [{"g": "coins", "n": 4, "values": [500, 200, 100, 50, 20, 10], "maxCoins": 5},
         {"g": "problem", "n": 6, "templates": [
           P("Un libro cuesta {a} € y un cuaderno {b} €. ¿Cuántos euros cuestan los dos?", "📚", {"a": [8, 25], "b": [2, 9]}, "a+b", "{a} + {b} = {r} €."),
           P("Tienes {a} € y te compras un juego de {b} €. ¿Cuántos euros te quedan?", "🎮", {"a": [30, 60], "b": [12, 29]}, "a-b", "{a} − {b} = {r} €."),
           P("Ahorras {a} € cada semana. ¿Cuántos euros tendrás en {b} semanas?", "🐷", {"a": [2, 9], "b": [4, 10]}, "a*b", "{a} × {b} = {r} €."),
           P("Pagas con un billete de 50 € una compra de {a} €. ¿Cuántos euros te devuelven?", "💶", {"a": [11, 49]}, "50-a", "50 − {a} = {r} €.")]}],
 "items": [num("¿Cuántos céntimos son 3 euros?", 300), mc("¿Cuánto dinero es 2 € y 75 céntimos?", "2,75 €", ["27,5 €", "275 €"])]})
# ---------------- Geometría
L.append({"id": "m4-geo-1", "zone": "geo", "title": "Polígonos y perímetro", "emoji": "🔷",
 "reading": ficha("El perímetro", "Un polígono es una figura plana cerrada con lados rectos.\nEl perímetro es lo que mide su borde: la suma de todos sus lados.\nUn cuadrado de 5 cm de lado tiene 5 + 5 + 5 + 5 = 20 cm de perímetro."),
 "gen": [{"g": "perim", "n": 6}, {"g": "shape", "n": 4}]})
L.append({"id": "m4-geo-2", "zone": "geo", "title": "Rectas y ángulos", "emoji": "📐",
 "reading": ficha("Rectas y ángulos", "Rectas paralelas: nunca se cortan, como las vías del tren.\nRectas perpendiculares: se cortan formando 4 ángulos rectos, como una cruz +.\nUn ángulo recto mide como la esquina de un folio. Si es más pequeño es agudo; si es más grande, obtuso."),
 "items": [mc("¿Cómo son las vías del tren?", "paralelas", ["perpendiculares", "secantes"], "Las vías nunca se cortan: son paralelas."),
           mc("La esquina de un folio forma un ángulo…", "recto", ["agudo", "obtuso"]),
           mc("Un ángulo más pequeño que un ángulo recto es…", "agudo", ["obtuso", "llano"]),
           mc("Un ángulo más grande que un ángulo recto (y menor que un llano) es…", "obtuso", ["agudo", "recto"]),
           mc("¿Cómo son las rectas que forman una cruz +?", "perpendiculares", ["paralelas", "curvas"]),
           mc("¿Cuántos ángulos rectos tiene un rectángulo?", "4", ["2", "3"]),
           tf("Dos rectas paralelas se cortan en un punto.", False, "Las paralelas nunca se cortan."),
           mc("Las agujas del reloj a las 3 en punto forman un ángulo…", "recto", ["agudo", "obtuso"]),
           mc("¿Qué figura tiene todos sus lados iguales y 4 ángulos rectos?", "cuadrado", ["rombo", "trapecio"]),
           mc("Un triángulo con un ángulo recto se llama…", "rectángulo", ["equilátero", "isósceles"])]})
L.append({"id": "m4-geo-3", "zone": "geo", "title": "Cuerpos, simetría y posiciones", "emoji": "🧊",
 "reading": ficha("Cuerpos y simetría", "Los cuerpos geométricos ocupan espacio: cubo, prisma, pirámide, cilindro, cono y esfera.\nLos prismas y las pirámides tienen caras planas; el cilindro, el cono y la esfera tienen superficies curvas.\nUna figura es simétrica si al doblarla por una línea (eje de simetría) las dos mitades coinciden."),
 "items": [mc("¿Cuántas caras tiene un cubo?", "6", ["4", "8"]),
           mc("¿Qué cuerpo geométrico parece una lata de refresco?", "cilindro", ["cono", "prisma"]),
           mc("¿Qué cuerpo tiene forma de balón?", "esfera", ["cilindro", "cubo"]),
           mc("Las pirámides de Egipto tienen forma de…", "pirámide", ["prisma", "cono"]),
           mc("¿Cuántos ejes de simetría tiene un cuadrado?", "4", ["1", "2"]),
           tf("La letra A es simétrica.", True, "Si la doblas por la mitad de arriba abajo, las dos partes coinciden."),
           tf("Un cono tiene todas sus caras planas.", False, "El cono tiene una base plana y una superficie curva."),
           mc("Si giras a la derecha y luego otra vez a la derecha, miras…", "hacia atrás", ["hacia delante", "a la izquierda"]),
           mc("¿Cuántos vértices tiene un cubo?", "8", ["6", "12"]),
           mc("¿Cuántas aristas tiene un cubo?", "12", ["8", "6"])]})
# ---------------- Datos y azar
L.append({"id": "m4-dat-1", "zone": "dat", "title": "Gráficos de barras", "emoji": "📊",
 "reading": ficha("Leer un gráfico", "En un gráfico de barras, cada barra muestra cuántas veces aparece un dato.\nLa barra más alta es la del dato más frecuente: la moda.\nPara comparar dos barras, resta sus valores."),
 "gen": [{"g": "chart", "n": 10}]})
L.append({"id": "m4-dat-2", "zone": "dat", "title": "Seguro, posible o imposible", "emoji": "🎲",
 "reading": ficha("La probabilidad", "Un suceso es seguro si pasa siempre; posible si puede pasar o no; imposible si no puede pasar nunca.\nAl lanzar un dado normal, sacar un 7 es imposible y sacar un número menor que 7 es seguro.\nSi en una bolsa hay más bolas rojas que azules, es más probable sacar una roja."),
 "items": [mc("Al lanzar un dado normal, sacar un 7 es…", "imposible", ["seguro", "posible"], "El dado solo tiene del 1 al 6."),
           mc("Al lanzar un dado, sacar un número menor que 7 es…", "seguro", ["imposible", "posible"]),
           mc("Al lanzar una moneda, que salga cara es…", "posible", ["seguro", "imposible"]),
           mc("Que mañana amanezca es…", "seguro", ["posible", "imposible"]),
           mc("Que un gato hable por teléfono es…", "imposible", ["posible", "seguro"]),
           mc("En una bolsa hay 8 bolas rojas y 2 azules. ¿Qué es más probable sacar?", "roja", ["azul", "es igual"], "Hay muchas más rojas."),
           mc("En una bolsa hay 5 bolas verdes y 5 amarillas. ¿Qué es más probable sacar?", "es igual", ["verde", "amarilla"]),
           mc("En una bolsa solo hay bolas azules. Sacar una azul es…", "seguro", ["posible", "imposible"]),
           mc("Que llueva el fin de semana es…", "posible", ["seguro", "imposible"]),
           tf("Al lanzar un dado es igual de probable sacar un 2 que un 5.", True, "Cada número tiene una sola cara.")]})
# ---------------- Problemas
L.append({"id": "m4-pro-1", "zone": "pro", "title": "Problemas de sumar y restar", "emoji": "🧩",
 "reading": ficha("Cómo resolver un problema", "1. Lee el problema despacio y piensa qué te preguntan.\n2. Busca los datos y piensa qué operación necesitas.\n3. Haz la cuenta.\n4. Comprueba si el resultado tiene sentido."),
 "gen": [{"g": "problem", "n": 12, "templates": [
   P("La nave Estrella recorre {a} km el lunes y {b} km el martes. ¿Cuántos km ha recorrido?", "🚀", {"a": [1200, 4500], "b": [800, 3900]}, "a+b", "{a} + {b} = {r} km."),
   P("En la biblioteca del colegio hay {a} libros y llegan {b} nuevos. ¿Cuántos libros hay ahora?", "📚", {"a": [1500, 5000], "b": [120, 900]}, "a+b", "{a} + {b} = {r} libros."),
   P("Un estadio tiene {a} asientos y ya hay {b} personas sentadas. ¿Cuántos asientos quedan libres?", "🏟️", {"a": [5000, 9999], "b": [1200, 4900]}, "a-b", "{a} − {b} = {r} asientos."),
   P("Sierra Nevada mide unos 3479 metros y una montaña mide {a} metros. ¿Cuántos metros más mide Sierra Nevada?", "🏔️", {"a": [1000, 3000]}, "3479-a", "3479 − {a} = {r} metros."),
   P("Un astronauta tenía {a} fotos de la Tierra y borra {b}. ¿Cuántas fotos le quedan?", "📸", {"a": [2000, 6000], "b": [150, 1900]}, "a-b", "{a} − {b} = {r} fotos.")]}]})
L.append({"id": "m4-pro-2", "zone": "pro", "title": "Problemas de multiplicar y dividir", "emoji": "🛸",
 "reading": ficha("¿Multiplicar o dividir?", "Multiplica cuando tienes varios grupos iguales y quieres saber el total.\nDivide cuando quieres repartir en partes iguales o saber cuántos grupos salen.\nComprueba: si multiplicas, el resultado es mayor; si divides, más pequeño."),
 "gen": [{"g": "problem", "n": 12, "templates": [
   P("Cada cohete lleva {a} tornillos. ¿Cuántos tornillos hacen falta para {b} cohetes?", "🔩", {"a": [125, 480], "b": [2, 9]}, "a*b", "{a} × {b} = {r} tornillos."),
   P("Un autobús lleva {a} pasajeros. ¿Cuántos pasajeros llevan {b} autobuses?", "🚌", {"a": [35, 55], "b": [12, 25]}, "a*b", "{a} × {b} = {r} pasajeros."),
   P("Se reparten {r2} cromos entre {b} amigos a partes iguales. ¿Cuántos cromos recibe cada uno?", "🃏", {"b": [2, 9], "c": [11, 60]}, "c", "Cada uno recibe {r} cromos."),
   P("Hay {a} huevos y se meten en cajas de 6. ¿Cuántas cajas se llenan?", "🥚", {"k": [10, 99]}, "k", "Se llenan {r} cajas."),
   P("Un tren recorre {a} km cada hora. ¿Cuántos km recorre en {b} horas?", "🚆", {"a": [120, 300], "b": [2, 6]}, "a*b", "{a} × {b} = {r} km.")]}]})
L.append({"id": "m4-pro-3", "zone": "pro", "title": "Problemas de dos pasos", "emoji": "🏆",
 "reading": ficha("Problemas de dos operaciones", "Algunos problemas necesitan dos cuentas.\nPiensa primero qué tienes que averiguar antes de la pregunta final.\nEjemplo: compras 3 cuadernos de 2 € y pagas con 10 €. Primero 3 × 2 = 6 €; luego 10 − 6 = 4 € de cambio."),
 "gen": [{"g": "problem", "n": 10, "templates": [
   P("Compras {a} cuadernos de {b} € cada uno y pagas con un billete de 50 €. ¿Cuántos euros te devuelven?", "📒", {"a": [2, 5], "b": [2, 8]}, "50-a*b", "{a} × {b} = {a}·{b} €; 50 − eso = {r} €."),
   P("En una nave hay {a} cajas con {b} botellas de agua cada una, y se beben {c} botellas. ¿Cuántas quedan?", "💧", {"a": [3, 9], "b": [6, 12], "c": [5, 15]}, "a*b-c", "{a} × {b} − {c} = {r} botellas."),
   P("Marta tiene {a} € y su hermano el doble. ¿Cuántos euros tienen entre los dos?", "👧", {"a": [12, 45]}, "a+a*2", "{a} + {a} × 2 = {r} €."),
   P("Un parque tiene {a} árboles. Plantan {b} filas de {c} árboles más. ¿Cuántos árboles hay ahora?", "🌳", {"a": [120, 500], "b": [2, 6], "c": [10, 25]}, "a+b*c", "{a} + {b} × {c} = {r} árboles.")]}],
 "items": [num("Ana compra 4 entradas de cine de 6 € y unas palomitas de 5 €. ¿Cuánto gasta en total?", 29, "4 × 6 = 24 €; 24 + 5 = 29 €.", long=True, paper=True)]})

# arreglos de plantillas que necesitan números compatibles
for l in L:
    for g in l.get("gen", []):
        if g["g"] == "problem":
            for t in g["templates"]:
                if "{r2}" in t["q"]:
                    t["q"] = t["q"].replace("{r2}", "{t}"); t["v"] = {"b": [2, 9], "c": [11, 60]}; t["r"] = "c"
                    t["q"] = "Se reparten cromos a partes iguales entre {b} amigos y a cada uno le tocan {c}. ¿Cuántos cromos había?"
                    t["r"] = "b*c"; t["e"] = "{b} × {c} = {r} cromos."
                if t["q"].startswith("Hay {a} huevos"):
                    t["q"] = "Hay {k} cajas de 6 huevos. ¿Cuántos huevos hay?"; t["r"] = "k*6"; t["e"] = "{k} × 6 = {r} huevos."
                if "{a}·{b}" in t["e"]:
                    t["e"] = "Primero {a} × {b}; luego 50 menos lo que cuestan: {r} €."

island = {"id": "mates", "name": "Planeta de los Números", "short": "Matemáticas", "emoji": "🔢", "color": "#1f6fd1",
  "description": "Números hasta el 9999, las cuatro operaciones, fracciones, medidas, geometría, gráficos y problemas.",
  "zones": zones, "levels": L}
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(island, ensure_ascii=False, indent=1), encoding='utf-8')
print(f"{OUT.name}: {len(L)} niveles")
