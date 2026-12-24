"""3º, Matemáticas: niveles que faltaban para cubrir todo el curso. Lo usa nuevos3.py."""
from nuevo import *

TINTA = 'stroke="#1b2a38" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"'
def poli(p, c="#ffd9a0"): return f'<svg viewBox="0 0 200 140"><polygon points="{p}" fill="{c}" {TINTA}/></svg>'
def angulo(x, y): return f'<svg viewBox="0 0 200 140"><path d="M{x} {y}L100 115H185" fill="none" {TINTA}/></svg>'
AGU, REC, OBT, LLA = angulo(165, 40), angulo(100, 20), angulo(40, 40), '<svg viewBox="0 0 200 140"><path d="M15 80H185" fill="none" %s/><circle cx="100" cy="80" r="7" fill="#d92626"/></svg>' % TINTA
EQ, IS, ES = poli("100,15 40,119 160,119"), poli("100,10 68,125 132,125"), poli("30,120 185,120 65,40")
CU, RE, RO, TR = poli("55,25 145,25 145,115 55,115", "#cfe6c4"), poli("20,38 180,38 180,105 20,105", "#cfe6c4"), poli("100,8 145,70 100,132 55,70", "#cfe6c4"), poli("65,35 135,35 185,112 15,112", "#cfe6c4")
def circ(extra): return f'<svg viewBox="0 0 200 180"><circle cx="100" cy="90" r="72" fill="#fff3d0" stroke="#1b2a38" stroke-width="4"/><circle cx="100" cy="90" r="4" fill="#1b2a38"/>{extra}</svg>'
RAD, DIA, CEN = circ('<path d="M100 90H172" stroke="#d92626" stroke-width="6"/>'), circ('<path d="M28 90H172" stroke="#d92626" stroke-width="6"/>'), circ('<circle cx="100" cy="90" r="10" fill="#d92626"/>')
def tarta(n, d, c="#e8587a"):
    """Rectángulo partido en d partes con n pintadas."""
    w = 180 / d
    return f'<svg viewBox="0 0 200 70">' + ''.join(f'<rect x="{10 + i * w:.1f}" y="10" width="{w:.1f}" height="50" fill="{c if i < n else "#fff"}" stroke="#1b2a38" stroke-width="3"/>' for i in range(d)) + '</svg>'
def regla(a, b, color="#e8587a"):
    """Una tira de a a b centímetros sobre una regla de 10."""
    X = lambda v: 15 + v * 28
    m = ''.join(f'<path d="M{X(i)} 50V{66 if i % 5 else 72}" stroke="#1b2a38" stroke-width="3"/><text x="{X(i)}" y="90" font-size="16" text-anchor="middle" fill="#1b2a38">{i}</text>' for i in range(11))
    return f'<svg viewBox="0 0 310 104"><rect x="4" y="50" width="302" height="50" rx="6" fill="#ffe9b0" stroke="#1b2a38" stroke-width="3"/>{m}<rect x="{X(a)}" y="20" width="{X(b) - X(a)}" height="20" rx="6" fill="{color}" stroke="#1b2a38" stroke-width="3"/></svg>'
def div(a, b, e): return num("¿Cuánto es?", a // b, e, show=f"{a} : {b}", div={"a": a, "b": b, "c": a // b, "r": None})
def P(q, pic, v, r, e): return {"q": q, "pic": pic, "v": v, "r": r, "e": e}

def pon(L):
    N = lambda *a, **k: L.nivel('mates', *a, **k)
    N("m3-num-8", "Números de cinco cifras", "🏔️", ("Decenas de millar", "Diez millares forman una decena de millar: 10 000, diez mil.\n34 582 se lee «treinta y cuatro mil quinientos ochenta y dos». Primero los miles y después el resto.\nEn 34 582 el 3 vale 30 000 y el 4 vale 4000."), [
        mc("¿Cómo se lee 20 005?", "veinte mil cinco", ["veinte mil cincuenta", "dos mil cinco"], "20 mil y 5.", wide=True),
        mc("¿Cuántas cifras tiene el diez mil?", "5", ["4", "6"], "Un 1 y cuatro ceros."),
        mc("¿Qué número va después del 9999?", "10 000", ["9900", "99 991"], "Todos los nueves pasan a cero y aparece un 1 delante."),
        tf("Un número de cinco cifras siempre es mayor que uno de cuatro.", True, "Tiene decenas de millar.")], [G("grande", 7, min=10000, max=99999), G("valor", 5, min=10000, max=99999)])
    N("m3-num-9", "Comparar y redondear números grandes", "⚖️", ("De izquierda a derecha", "Es mayor el que tiene más cifras.\nSi tienen las mismas, compara la primera cifra de la izquierda. Si es igual, la siguiente.\nPara redondear a los millares, mira las centenas: menos de 5, se queda; 5 o más, sube. 12 700 es casi 13 000."), [
        mc("¿Cuál es mayor?", "21 000", ["9990", "12 900"], "Tiene cinco cifras y empieza por 2."),
        mc("En un pueblo viven 14 100 personas. ¿Cuántas son, más o menos?", "14 000", ["15 000", "10 000"], "Está muy cerca de 14 000.", pic="🏘️"),
        tf("45 000 está entre 40 000 y 50 000.", True, "Justo en medio.")], [G("comparar", 5, min=10000, max=99999), G("ordena", 3, min=10000, max=99999), G("redondear", 4, to=[1000], min=10000, max=99999)])
    N("m3-sum-6", "Términos y propiedades de la suma", "➕", ("Los nombres de las partes", "En una suma: sumando + sumando = suma o total.\nEn una resta: minuendo − sustraendo = diferencia.\nPropiedad conmutativa: el orden no cambia el total. 3 + 5 = 5 + 3.\nPropiedad asociativa: da igual cuáles juntes primero. (2 + 8) + 6 = 2 + (8 + 6)."), [
        mc("En 25 + 14 = 39, ¿qué es el 14?", "un sumando", ["el total", "el minuendo"], "Los números que se suman son los sumandos."),
        mc("En 25 + 14 = 39, ¿qué es el 39?", "la suma o total", ["un sumando", "la diferencia"], "Es el resultado.", wide=True),
        mc("En 80 − 30 = 50, ¿qué es el 80?", "el minuendo", ["el sustraendo", "la diferencia"], "Es la cantidad de la que se quita."),
        mc("En 80 − 30 = 50, ¿qué es el 30?", "el sustraendo", ["el minuendo", "el total"], "Es lo que se quita."),
        mc("¿Qué propiedad es? 12 + 7 = 7 + 12", "conmutativa", ["asociativa", "ninguna"], "Solo cambia el orden."),
        mc("¿Qué propiedad es? (4 + 6) + 9 = 4 + (6 + 9)", "asociativa", ["conmutativa", "ninguna"], "Cambia cuáles se juntan primero."),
        num("¿Qué número falta?", 36, "El orden no importa.", show="48 + 36 = ? + 48"),
        num("Junta primero lo fácil", 57, "27 + 23 = 50, y 7 más, 57.", show="27 + 7 + 23"),
        num("Junta primero lo fácil", 115, "85 + 15 = 100, y 15 más, 115.", show="85 + 15 + 15"),
        num("¿Cuál es el total de los sumandos 40, 30 y 5?", 75, "40 + 30 + 5 = 75."),
        num("El minuendo es 90 y el sustraendo, 25. ¿Cuál es la diferencia?", 65, "90 − 25 = 65."),
        match("Une cada nombre con su número en 70 − 20 = 50", [["minuendo", "70"], ["sustraendo", "20"], ["diferencia", "50"]], "Minuendo menos sustraendo igual a diferencia."),
        tf("La resta es conmutativa: 9 − 4 da lo mismo que 4 − 9.", False, "En la resta no se puede cambiar el orden.")])
    N("m3-sum-7", "Estimar antes de calcular", "🔭", ("Más o menos, ¿cuánto dará?", "Estimar es calcular a ojo, sin hacer la cuenta exacta.\nRedondea los números y suma o resta: 298 + 405 es más o menos 300 + 400 = 700.\nTantear es probar: ¿y si es 5? Me paso. ¿Y si es 4? ¡Sí!\nAsí sabes si tu resultado tiene sentido."), [
        mc("298 + 405 es más o menos…", "700", ["500", "900"], "300 + 400 = 700."),
        mc("612 − 198 es más o menos…", "400", ["800", "200"], "600 − 200 = 400."),
        mc("49 × 2 es más o menos…", "100", ["50", "200"], "50 × 2 = 100."),
        mc("Un cuento cuesta 9 € y 90 céntimos. Dos cuentos cuestan más o menos…", "20 €", ["10 €", "30 €"], "10 + 10 = 20.", pic="📚"),
        mc("Ana dice que 203 + 98 son 501. ¿Tiene sentido?", "No, debe dar unos 300", ["Sí, está bien", "No, debe dar unos 100"], "200 + 100 = 300.", wide=True),
        mc("¿Cuánto mide más o menos la puerta de una clase?", "2 metros", ["20 metros", "2 centímetros"], "Un poco más que un adulto.", pic="🚪"),
        mc("¿Cuánto pesa más o menos una manzana?", "200 gramos", ["20 kilos", "2 gramos"], "Cinco manzanas pesan alrededor de un kilo.", pic="🍎"),
        mc("Tengo 20 €. ¿Me llega para 3 juegos de 8 €?", "No, son más de 20 €", ["Sí, y me sobra", "Sí, justo"], "3 × 8 = 24.", pic="🎲", wide=True),
        num("Tantea: ¿qué número por 6 da 42?", 7, "6 × 6 = 36 se queda corto. 6 × 7 = 42.", show="6 × ? = 42"),
        num("Tantea: dos números iguales suman 30. ¿Cuál es?", 15, "15 + 15 = 30."),
        num("Tantea: pienso un número, le sumo 8 y sale 20. ¿Cuál es?", 12, "12 + 8 = 20."),
        sort("¿Da más o menos de 500?", [["Menos de 500", ["198 + 201", "350 + 90", "700 − 300"]], ["Más de 500", ["310 + 290", "450 + 160", "900 − 250"]]], "Redondea y compara."),
        tf("Estimar sirve para saber si un resultado tiene sentido.", True, "Si sale muy distinto, repasa la cuenta.")])
    N("m3-dat-1", "Recoger datos: tablas y moda", "📋", ("De las preguntas a la tabla", "Primero preguntamos y apuntamos con rayitas. Después contamos y hacemos una tabla.\nFrecuencia: las veces que sale un dato.\nModa: el dato que sale más veces."), [
        mc("Animales favoritos: 🦊 🐸 🦊 🦉 🦊 🐸. ¿Cuál es la moda?", "🦊", ["🐸", "🦉"], "El zorro sale tres veces."),
        mc("Edades: 8, 9, 8, 8, 9. ¿Cuál es la moda?", "8", ["9", "5"], "El 8 sale tres veces."),
        num("Animales favoritos: 🦊 🐸 🦊 🦉 🦊 🐸. ¿Cuál es la frecuencia de la rana?", 2, "La rana sale dos veces."),
        num("Clima de la semana: ☀️ ☀️ 🌧️ ☀️ 🌧️ ☀️ ☀️. ¿Cuántos días de sol hubo?", 5, "Cuenta los soles: cinco."),
        mc("Clima de la semana: ☀️ ☀️ 🌧️ ☀️ 🌧️ ☀️ ☀️. ¿Cuál es la moda?", "sol", ["lluvia", "nieve"], "El sol se repite más."),
        num("En una tabla: pera 6, uva 9, kiwi 4. ¿Cuántos votos hay en total?", 19, "6 + 9 + 4 = 19."),
        mc("En una tabla: pera 6, uva 9, kiwi 4. ¿Cuál es la moda?", "uva", ["pera", "kiwi"], "Tiene más votos.", pic="🍇"),
        num("En una tabla: pera 6, uva 9, kiwi 4. ¿Cuántos votos más tiene la uva que el kiwi?", 5, "9 − 4 = 5."),
        order("Ordena los pasos", ["Hacer la pregunta.", "Apuntar las respuestas.", "Contar.", "Hacer la tabla."], "Primero se pregunta y al final se hace la tabla."),
        match("Números de zapato: 33, 34, 33, 35, 33, 34. Une cada dato con su frecuencia", [["33", "3 veces"], ["34", "2 veces"], ["35", "1 vez"]], "Cuenta cuántas veces sale."),
        mc("¿Qué pregunta sirve para hacer una tabla de la clase?", "¿Qué deporte prefieres?", ["¿Cuánto es 2 + 2?", "¿Qué hora es?"], "Cada uno puede contestar algo distinto.", wide=True),
        tf("La moda es el dato que menos se repite.", False, "Es el que más se repite."),
        tf("La frecuencia dice cuántas veces sale un dato.", True, "Se cuenta y se apunta.")])
    N("m3-pro-4", "Ingresos, gastos y ahorro", "🐷", ("El dinero que entra y sale", "Ingreso: dinero que entra. La paga, vender algo.\nGasto: dinero que sale. Comprar un cuento.\nAhorro: lo que guardas. Ahorro = ingresos − gastos."), [
        mc("Te dan 5 € de paga. ¿Qué es?", "un ingreso", ["un gasto", "una deuda"], "Es dinero que entra.", pic="💶"),
        mc("Compras un helado. ¿Qué es?", "un gasto", ["un ingreso", "un ahorro"], "Es dinero que sale.", pic="🍦"),
        mc("Metes 2 € en la hucha. ¿Qué es?", "un ahorro", ["un gasto", "una compra"], "Lo guardas para después.", pic="🐷"),
        sort("¿Ingreso o gasto?", [["Ingreso", ["la paga", "el regalo de la abuela", "vender limonada"]], ["Gasto", ["comprar cromos", "pagar el cine", "una merienda"]]], "Ingreso, entra. Gasto, sale."),
        mc("Quieres un juego de 30 € y ahorras 5 € cada semana. ¿Cuántas semanas tardas?", "6", ["5", "25"], "5 × 6 = 30.", pic="🎲"),
        tf("Si gastas más de lo que tienes, puedes ahorrar.", False, "Para ahorrar hay que gastar menos de lo que entra.")],
      [G("problem", 8, templates=[
        P("Leo tenía {a} € y le dan {b} € de paga. ¿Cuánto tiene ahora?", "💶", {"a": [10, 60], "b": [5, 20]}, "a+b", "Es un ingreso: {a} + {b} = {r} €."),
        P("Ana tiene {a} € y gasta {b} € en un cuento. ¿Cuánto le queda?", "📖", {"a": [20, 60], "b": [6, 18]}, "a-b", "Es un gasto: {a} − {b} = {r} €."),
        P("Nora ahorra {b} € cada semana. ¿Cuánto tiene después de {a} semanas?", "🐷", {"a": [3, 9], "b": [2, 9]}, "a*b", "{a} × {b} = {r} €."),
        P("En el mercadillo ganan {a} € y gastan {b} €. ¿Cuánto ahorran?", "🛍️", {"a": [80, 200], "b": [15, 75]}, "a-b", "Ingresos menos gastos: {a} − {b} = {r} €.")])])
    N("m3-mul-7", "Términos y propiedades de la multiplicación", "🧩", ("Factores y producto", "Factor × factor = producto. En 6 × 4 = 24, los factores son 6 y 4, y el producto, 24.\nConmutativa: 6 × 4 = 4 × 6.\nAsociativa: (2 × 5) × 7 = 2 × (5 × 7).\nPor 1, el número se queda igual. Por 0, siempre da 0."), [
        mc("En 7 × 3 = 21, ¿qué es el 21?", "el producto", ["un factor", "un sumando"], "Es el resultado de multiplicar."),
        mc("En 7 × 3 = 21, ¿qué es el 3?", "un factor", ["el producto", "el cociente"], "Los números que se multiplican son los factores."),
        num("¿Cuánto es?", 0, "Cualquier número por cero da cero.", show="85 × 0"),
        num("¿Cuánto es?", 146, "Cualquier número por uno se queda igual.", show="146 × 1"),
        num("¿Qué número falta?", 8, "El orden no cambia el producto.", show="9 × 8 = ? × 9"),
        num("Junta primero lo fácil", 70, "2 × 5 = 10, y 10 × 7 = 70.", show="2 × 7 × 5"),
        num("Junta primero lo fácil", 90, "5 × 2 = 10, y 10 × 9 = 90.", show="5 × 9 × 2"),
        mc("¿Qué propiedad es? 8 × 5 = 5 × 8", "conmutativa", ["asociativa", "ninguna"], "Solo cambia el orden."),
        mc("¿Qué propiedad es? (3 × 2) × 4 = 3 × (2 × 4)", "asociativa", ["conmutativa", "ninguna"], "Cambia cuáles se juntan primero."),
        num("Los factores son 6 y 7. ¿Cuál es el producto?", 42, "6 × 7 = 42."),
        num("Un factor es 5 y el producto, 45. ¿Cuál es el otro factor?", 9, "5 × 9 = 45.", show="5 × ? = 45"),
        sort("¿Dan lo mismo que 12?", [["Sí", ["3 × 4", "2 × 6", "12 × 1"]], ["No", ["12 × 0", "2 × 5", "3 × 3"]]], "Calcula cada producto."),
        tf("Un número por cero da el mismo número.", False, "Da cero.")])
    N("m3-pro-5", "Problemas con dos preguntas", "👣", ("Primero una cosa, después otra", "A veces falta un dato y hay que calcularlo antes: es la pregunta intermedia.\nCompro 3 libretas de 2 € y pago con 10 €. ¿Cuánto me devuelven?\nPrimero: ¿cuánto cuestan las libretas? 3 × 2 = 6 €.\nDespués: 10 − 6 = 4 €."), [
        mc("Compro 4 zumos de 2 € y pago con 20 €. ¿Qué calculo primero?", "lo que cuestan los zumos", ["lo que me devuelven", "los litros"], "Es la pregunta intermedia: 4 × 2.", pic="🧃", wide=True),
        mc("Había 30 niños, se van 12 y se hacen 3 grupos iguales. ¿Qué calculo primero?", "los niños que quedan", ["los niños de cada grupo", "los grupos"], "Primero 30 − 12.", wide=True),
        order("Ordena los pasos del problema", ["Leer despacio.", "Buscar qué falta.", "Hacer las dos cuentas.", "Comprobar."], "Primero se lee y al final se comprueba.")],
      [G("problem", 9, templates=[
        P("Compras {a} cuentos de {b} € y pagas con 50 €. ¿Cuánto te devuelven?", "📚", {"a": [2, 5], "b": [3, 9]}, "50-a*b", "Primero, {a} cuentos de {b} €. Después, lo restas de 50: {r} €."),
        P("Hay {a} cestas con {b} setas y 5 setas sueltas. ¿Cuántas setas hay?", "🍄", {"a": [3, 8], "b": [4, 9]}, "a*b+5", "Primero {a} × {b}. Después sumas 5: {r} setas."),
        P("Había {a} bellotas. La ardilla se comió 6 y repartió el resto entre {b} amigos. ¿Cuántas le tocan a cada uno?", "🌰", {"a": [18, 46], "b": [2, 5]}, "(a-6)%b===0?(a-6)/b:-1", "Primero {a} − 6. Después divides entre {b}: {r} bellotas."),
        P("Leo tiene {a} cromos y Eva, el doble. ¿Cuántos tienen entre los dos?", "🃏", {"a": [12, 45]}, "a*3", "Primero, el doble de {a}. Después sumas los {a} de Leo: {r} cromos.")])])
    N("m3-for-8", "Tipos de ángulos", "📐", ("¿Cuánto se abre?", "Un ángulo es la abertura entre dos rectas que se juntan en un punto: el vértice.\nRecto: como la esquina de un folio.\nAgudo: más cerrado que el recto.\nObtuso: más abierto que el recto.\nLlano: abierto del todo, en línea recta."), [
        mc("¿Qué ángulo es?", "recto", ["agudo", "obtuso"], "Como la esquina de un folio.", picSvg=REC), mc("¿Qué ángulo es?", "agudo", ["recto", "obtuso"], "Es más cerrado que el recto.", picSvg=AGU),
        mc("¿Qué ángulo es?", "obtuso", ["agudo", "recto"], "Es más abierto que el recto.", picSvg=OBT), mc("¿Qué ángulo es?", "llano", ["recto", "agudo"], "Está en línea recta.", picSvg=LLA),
        mc("Toca el ángulo agudo", AGU, [REC, OBT], "Es el más cerrado."), mc("Toca el ángulo obtuso", OBT, [REC, AGU], "Es el más abierto."),
        mc("¿Cómo se llama el punto donde se juntan las rectas?", "vértice", ["lado", "centro"], "Las rectas son los lados."),
        mc("El reloj marca las tres en punto. ¿Qué ángulo forman las agujas?", "recto", ["agudo", "llano"], "Como la esquina de un folio.", pic="🕒"),
        mc("El reloj marca la una en punto. ¿Qué ángulo forman las agujas?", "agudo", ["recto", "obtuso"], "Están muy juntas.", pic="🕐"),
        mc("El reloj marca las seis en punto. ¿Qué ángulo forman las agujas?", "llano", ["agudo", "recto"], "Están en línea recta.", pic="🕕"),
        order("Ordena de más cerrado a más abierto", ["agudo", "recto", "obtuso", "llano"], "El llano está abierto del todo."),
        num("¿Cuántos ángulos rectos tiene un cuadrado?", 4, "Uno en cada esquina."),
        tf("El pico de un trozo de pizza suele ser un ángulo agudo.", True, "Es más cerrado que la esquina de un folio.", pic="🍕")])
    N("m3-for-9", "Triángulos y cuadriláteros", "🔺", ("Tres lados, cuatro lados", "Triángulos. Equilátero: los tres lados iguales. Isósceles: dos lados iguales. Escaleno: los tres distintos.\nCuadriláteros. Cuadrado: cuatro lados iguales y ángulos rectos. Rectángulo: ángulos rectos y lados iguales dos a dos. Rombo: cuatro lados iguales, sin ángulos rectos. Trapecio: solo dos lados paralelos."), [
        mc("¿Qué triángulo es?", "equilátero", ["isósceles", "escaleno"], "Los tres lados son iguales.", picSvg=EQ), mc("¿Qué triángulo es?", "isósceles", ["equilátero", "escaleno"], "Dos lados iguales y uno distinto.", picSvg=IS), mc("¿Qué triángulo es?", "escaleno", ["equilátero", "isósceles"], "Los tres lados son distintos.", picSvg=ES),
        mc("¿Qué cuadrilátero es?", "rombo", ["rectángulo", "trapecio"], "Cuatro lados iguales y ningún ángulo recto.", picSvg=RO), mc("¿Qué cuadrilátero es?", "trapecio", ["rombo", "cuadrado"], "Solo dos lados paralelos.", picSvg=TR), mc("¿Qué cuadrilátero es?", "rectángulo", ["cuadrado", "rombo"], "Ángulos rectos y lados iguales dos a dos.", picSvg=RE), mc("Toca el cuadrado", CU, [RE, RO], "Cuatro lados iguales y cuatro ángulos rectos."),
        mc("Un triángulo mide 4 cm, 4 cm y 4 cm. ¿Cuál es?", "equilátero", ["isósceles", "escaleno"], "Los tres lados miden lo mismo."), mc("Un triángulo mide 3 cm, 4 cm y 6 cm. ¿Cuál es?", "escaleno", ["equilátero", "isósceles"], "Ningún lado se repite."),
        sort("¿Triángulo o cuadrilátero?", [["Triángulo", ["equilátero", "isósceles", "escaleno"]], ["Cuadrilátero", ["rombo", "trapecio", "rectángulo"]]], "Tres lados o cuatro lados."),
        num("Un triángulo equilátero tiene 5 cm de lado. ¿Cuánto mide su perímetro?", 15, "5 + 5 + 5 = 15.", u="cm", long=True),
        tf("Un cuadrado tiene los cuatro lados iguales.", True, "Y los cuatro ángulos rectos."), tf("Un triángulo puede tener cuatro vértices.", False, "Tiene tres lados y tres vértices.")])
    N("m3-rep-6", "Ceros en el cociente y la prueba", "0️⃣", ("El cero también cuenta", "408 : 4. El 4 en 4 cabe 1 vez. El 4 en 0 cabe 0 veces: ponemos un 0. El 4 en 8 cabe 2 veces. Resultado: 102.\nSi al bajar una cifra no cabe, se escribe un 0 en el cociente y se baja la siguiente.\nPrueba: divisor × cociente + resto = dividendo."), [
        div(408, 4, "4 en 4, 1. 4 en 0, 0. 4 en 8, 2. Resultado: 102."), div(609, 3, "3 en 6, 2. 3 en 0, 0. 3 en 9, 3. Resultado: 203."), div(850, 5, "5 en 8, 1. 5 en 35, 7. 5 en 0, 0. Resultado: 170."), div(816, 4, "4 en 8, 2. El 1 no llega: 0. 4 en 16, 4. Resultado: 204."), div(630, 6, "6 en 6, 1. El 3 no llega: 0. 6 en 30, 5. Resultado: 105."), div(921, 3, "3 en 9, 3. El 2 no llega: 0. 3 en 21, 7. Resultado: 307."), div(280, 2, "2 en 2, 1. 2 en 8, 4. 2 en 0, 0. Resultado: 140."), div(756, 7, "7 en 7, 1. El 5 no llega: 0. 7 en 56, 8. Resultado: 108."),
        mc("El divisor es 4, el cociente 6 y el resto 3. ¿Cuál es el dividendo?", "27", ["24", "13"], "4 × 6 = 24, y 24 + 3 = 27."),
        mc("¿Cómo se comprueba 53 : 5 = 10 y resto 3?", "5 × 10 + 3 = 53", ["5 + 10 + 3 = 18", "53 × 5 = 265"], "Divisor por cociente más resto.", wide=True),
        num("Haz la prueba: ¿cuál es el dividendo?", 62, "3 × 20 = 60, y 60 + 2 = 62.", show="? : 3 = 20, resto 2"),
        tf("824 : 4 = 26.", False, "Falta un cero: es 206, porque 4 × 206 = 824."), tf("Al dividir entre 5 puede sobrar 7.", False, "El resto siempre es menor que el divisor.")])
    N("m3-dat-2", "Pictogramas", "🍄", ("Un dibujo puede valer mucho", "En un pictograma los datos se cuentan con dibujos.\nLa leyenda dice cuánto vale cada dibujo. Si 🍄 = 10 setas, 🍄🍄🍄 son 30 setas.\nMedio dibujo vale la mitad."), [
        num("Cada 🍄 vale 10 setas. ¿Cuántas setas son?", 40, "4 × 10 = 40.", show="🍄🍄🍄🍄"), num("Cada 🍎 vale 5 kilos. ¿Cuántos kilos son?", 30, "6 × 5 = 30.", show="🍎🍎🍎🍎🍎🍎"), num("Cada 📖 vale 2 libros. ¿Cuántos libros son?", 14, "7 × 2 = 14.", show="📖📖📖📖📖📖📖"), num("Cada 🐸 vale 100 ranas. ¿Cuántas ranas son?", 300, "3 × 100 = 300.", show="🐸🐸🐸"),
        mc("Cada ⭐ vale 10 votos. ¿Cuántas ⭐ dibujas para 50 votos?", "5", ["50", "10"], "50 : 10 = 5."), mc("Cada 🌳 vale 4 árboles. ¿Cuántas 🌳 dibujas para 24 árboles?", "6", ["4", "20"], "24 : 4 = 6."), mc("Cada 🍕 vale 10 pizzas. ¿Cuánto vale media 🍕?", "5", ["10", "2"], "La mitad de 10."),
        mc("Cada 🚲 vale 5 bicis. Lunes: 🚲🚲🚲. Martes: 🚲. ¿Cuántas bicis más hubo el lunes?", "10", ["2", "15"], "Dos dibujos más: 2 × 5 = 10."), mc("¿Dónde pone cuánto vale cada dibujo?", "en la leyenda", ["en el título", "en ningún sitio"], "Hay que mirarla siempre primero."),
        mc("¿Por qué un dibujo puede valer 100?", "para no dibujar tantos", ["porque es grande", "por adorno"], "Con pocos dibujos se cuentan muchos datos.", wide=True),
        tf("Si 🦊 = 2 zorros, 🦊🦊🦊 son 3 zorros.", False, "3 × 2 = 6 zorros."), tf("La fila con más dibujos es la moda.", True, "Es el dato que más se repite.")], [G("grafico", 2)])
    N("m3-for-10", "Circunferencia y círculo", "⭕", ("El aro y la moneda", "La circunferencia es solo la línea, como un aro.\nEl círculo es la línea y lo de dentro, como una moneda.\nCentro: el punto del medio. Radio: del centro al borde.\nDiámetro: de borde a borde pasando por el centro. Mide dos radios."), [
        mc("¿Qué está pintado de rojo?", "radio", ["diámetro", "centro"], "Va del centro al borde.", picSvg=RAD), mc("¿Qué está pintado de rojo?", "diámetro", ["radio", "centro"], "Va de borde a borde por el centro.", picSvg=DIA), mc("¿Qué está pintado de rojo?", "centro", ["radio", "diámetro"], "Es el punto del medio.", picSvg=CEN),
        mc("Un aro es como…", "una circunferencia", ["un círculo", "un cuadrado"], "Solo tiene la línea.", wide=True), mc("Una galleta redonda es como…", "un círculo", ["una circunferencia", "un radio"], "Está llena por dentro.", pic="🍪", wide=True), mc("¿Con qué se dibuja una circunferencia?", "con el compás", ["con la regla", "con la balanza"], "La punta marca el centro."),
        num("El radio mide 4 cm. ¿Cuánto mide el diámetro?", 8, "Dos radios: 4 + 4.", u="cm", long=True), num("El diámetro mide 12 cm. ¿Cuánto mide el radio?", 6, "La mitad de 12.", u="cm", long=True), num("El radio de una rueda mide 25 cm. ¿Cuánto mide el diámetro?", 50, "25 × 2 = 50.", u="cm", long=True),
        sort("¿Circunferencia o círculo?", [["Circunferencia", ["anillo", "pulsera", "aro"]], ["Círculo", ["moneda", "plato", "tapa"]]], "La circunferencia es solo la línea."),
        match("Une cada palabra con su significado", [["centro", "punto del medio"], ["radio", "del centro al borde"], ["diámetro", "de borde a borde"]], "El diámetro mide dos radios."),
        tf("Todos los radios de un círculo miden lo mismo.", True, "El borde está siempre a la misma distancia del centro."), tf("La circunferencia es un polígono.", False, "No tiene lados rectos.")])
    N("m3-rep-7", "Comparar fracciones", "🍫", ("¿Qué trozo es más grande?", "Si el número de abajo es igual, gana la que tiene más partes: 3/5 es mayor que 2/5.\nSi el de arriba es 1, gana la que tiene el de abajo más pequeño: 1/2 es mayor que 1/4, porque los trozos son más grandes.\nCuando arriba y abajo son iguales, es la unidad entera: 4/4 = 1."), [
        mc("¿Cuál es mayor?", "1/2", ["1/4", "1/3"], "Partir en 2 da trozos más grandes."), mc("¿Cuál es mayor?", "4/5", ["2/5", "3/5"], "Los trozos son iguales: gana la que tiene más."), mc("¿Cuál es menor?", "1/8", ["1/2", "1/5"], "Partir en 8 da trozos muy pequeños."), mc("¿Cuál es igual a una unidad entera?", "3/3", ["1/3", "3/4"], "Son todas las partes."),
        mc("¿Cuál tiene más parte pintada?", tarta(3, 4), [tarta(1, 4), tarta(2, 4)], "3/4 es la mayor."), mc("¿Cuál es la mitad?", tarta(1, 2), [tarta(1, 3), tarta(1, 4)], "1/2: una de dos partes iguales."), mc("¿Qué fracción está pintada?", "2/3", ["1/3", "3/2"], "Dos de tres partes.", picSvg=tarta(2, 3)), mc("¿Qué fracción está pintada?", "5/8", ["3/8", "5/3"], "Cinco de ocho partes.", picSvg=tarta(5, 8)),
        mc("¿Qué signo va?", ">", ["<", "="], "Tiene más partes del mismo tamaño.", show="5/6 ○ 2/6", fixed=[">", "<", "="]), mc("¿Qué signo va?", "<", [">", "="], "Los trozos de 1/6 son más pequeños.", show="1/6 ○ 1/3", fixed=[">", "<", "="]), mc("¿Qué signo va?", "=", [">", "<"], "Las dos son la unidad entera.", show="4/4 ○ 2/2", fixed=[">", "<", "="]),
        order("Ordena de menor a mayor", ["1/7", "3/7", "5/7", "7/7"], "Mismo número abajo: ordena por el de arriba."), mc("Leo come 1/4 de tarta y Ana, 1/2. ¿Quién come más?", "Ana", ["Leo", "los dos igual"], "1/2 es mayor que 1/4.", pic="🍰"),
        tf("1/10 es mayor que 1/2 porque 10 es mayor que 2.", False, "Al partir en 10, cada trozo es más pequeño.")])
    N("m3-med-6", "Medir con la regla", "📏", ("Empieza siempre en el cero", "Pon el 0 de la regla justo donde empieza el objeto.\nMira en qué número termina: esos son los centímetros.\nSi no empieza en el 0, resta: de 2 a 7 hay 5 centímetros.\nEntre dos números hay 10 rayitas: son los milímetros."), [
        num("¿Cuánto mide la tira?", 6, "Va del 0 al 6.", picSvg=regla(0, 6), ancho=True, u="cm"), num("¿Cuánto mide la tira?", 9, "Va del 0 al 9.", picSvg=regla(0, 9, "#3f8fd6"), ancho=True, u="cm"), num("¿Cuánto mide la tira?", 5, "Va del 2 al 7: 7 − 2 = 5.", picSvg=regla(2, 7, "#53a653"), ancho=True, u="cm"), num("¿Cuánto mide la tira?", 4, "Va del 5 al 9: 9 − 5 = 4.", picSvg=regla(5, 9), ancho=True, u="cm"), num("¿Cuánto mide la tira?", 3, "Va del 0 al 3.", picSvg=regla(0, 3, "#8e6bc4"), ancho=True, u="cm"), num("¿Cuánto mide la tira?", 7, "Va del 1 al 8: 8 − 1 = 7.", picSvg=regla(1, 8, "#3f8fd6"), ancho=True, u="cm"),
        mc("¿Dónde se pone el principio del objeto?", "en el 0", ["en el 1", "en el borde de la mesa"], "Si empiezas en el 1, mides de más.", wide=True), num("¿Cuántos milímetros hay en 1 centímetro?", 10, "Son las diez rayitas."), num("Un lápiz mide 12 cm. ¿Cuántos milímetros son?", 120, "12 × 10 = 120.", u="mm", pic="✏️"),
        mc("¿Con qué mides el largo de la clase?", "con un metro", ["con una regla de 10 cm", "con un reloj"], "La regla es muy corta.", wide=True), mc("¿Qué mide más o menos 1 cm?", "el ancho de un dedo", ["un lápiz", "una puerta"], "El dedo pequeño mide más o menos un centímetro.", wide=True),
        sort("¿Regla o cinta métrica?", [["Regla", ["un lápiz", "un cromo", "una hoja"]], ["Cinta métrica", ["el pasillo", "una pared", "el patio"]]], "Lo largo se mide con la cinta."), tf("Para dibujar una línea recta también sirve la regla.", True, "Se apoya el lápiz en el borde.")])
    N("m3-dat-3", "Gráficos de líneas", "📈", ("Ver cómo cambia algo", "En un gráfico de líneas, cada punto es un dato y una línea los une.\nSirve para ver cómo cambia algo con el tiempo: la temperatura, lo que crece una planta.\nSi la línea sube, aumenta. Si baja, disminuye. Si va recta, se queda igual."), [
        mc("La línea sube. ¿Qué pasa con el dato?", "aumenta", ["disminuye", "se queda igual"], "Arriba, más.", pic="📈"), mc("La línea baja. ¿Qué pasa con el dato?", "disminuye", ["aumenta", "se queda igual"], "Abajo, menos.", pic="📉"),
        mc("¿Para qué es mejor un gráfico de líneas?", "para ver cómo crece una planta", ["para la fruta favorita", "para los nombres de la clase"], "Cambia con el tiempo.", pic="🌱", wide=True), tf("En un gráfico de líneas, cada punto es un dato.", True, "Y la línea los une en orden.")], [G("datos", 9, tipo="lineas")])
    N("m3-med-7", "Horas, minutos y segundos", "⏱️", ("Pasar de unos a otros", "1 hora = 60 minutos. 1 minuto = 60 segundos.\nMedia hora = 30 minutos. Un cuarto de hora = 15 minutos.\nPara saber cuánto dura algo, cuenta desde que empieza hasta que acaba."), [
        num("¿Cuántos minutos tiene media hora?", 30, "La mitad de 60."), num("¿Cuántos minutos tiene un cuarto de hora?", 15, "60 : 4 = 15."), num("¿Cuántos segundos tiene un minuto?", 60, "Sesenta."), num("¿Cuántos minutos son 2 horas?", 120, "60 + 60 = 120."), num("¿Cuántos minutos son una hora y media?", 90, "60 + 30 = 90."), num("¿Cuántos segundos son 3 minutos?", 180, "3 × 60 = 180."),
        mc("El recreo empieza a las 11:30 y acaba a las 12:00. ¿Cuánto dura?", "30 minutos", ["1 hora", "15 minutos"], "De y media a en punto va media hora.", pic="🏃"), mc("Son las 4:45. ¿Qué hora será dentro de un cuarto de hora?", "5:00", ["4:60", "5:15"], "45 + 15 = 60: una hora más.", pic="🕔"), mc("¿Qué tarda más o menos 5 segundos?", "atarse un zapato", ["ver una película", "dormir"], "Es algo muy rápido.", pic="👟"), mc("Son las 17:00. ¿Cómo se dice también?", "las cinco de la tarde", ["las siete de la tarde", "las cinco de la mañana"], "17 − 12 = 5.", wide=True),
        order("Ordena de menos a más tiempo", ["10 segundos", "1 minuto", "media hora", "1 hora"], "Pásalo todo a minutos."), match("Une los tiempos iguales", [["1 hora", "60 minutos"], ["2 minutos", "120 segundos"], ["1 día", "24 horas"]], "Son los mismos con otra unidad."), tf("Tres cuartos de hora son 45 minutos.", True, "15 + 15 + 15 = 45.")])
