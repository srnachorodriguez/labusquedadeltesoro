"""3º: niveles que faltaban para cubrir todo el curso y orden en que se dan en el cole.
Los build_*3.py hacen los 130 primeros niveles; este añade los demás y ordena. Se puede repetir: python3 tools/authoring/nuevos3.py"""
import json
from nuevo import *
import nuevos3_lengua, nuevos3_mates, nuevos3_medio, nuevos3_ingles

L = Niveles(3)
for m in (nuevos3_lengua, nuevos3_mates, nuevos3_medio, nuevos3_ingles): m.pon(L)
L.guarda({
 'lengua': [
  (zona("sil", "El claro de las adivinanzas", "🔤", "Rimas, el diccionario, letras y sílabas, palabras derivadas y el punto."), "l3-leer-4 l3-voc-5 l3-sil-7 l3-sil-1 l3-voc-6 l3-sil-2 l3-sil-3 l3-sil-4 l3-sil-5 l3-leer-1 l3-leer-5"),
  (zona("cla", "La casa de las noticias", "📰", "Noticias y fábulas, el nombre, varios significados, diminutivos y signos."), "l3-leer-8 l3-voc-2 l3-voc-1 l3-voc-11 l3-voc-3 l3-cla-1 l3-cla-2 l3-ort-7 l3-ort-6 l3-leer-2 l3-leer-9"),
  (zona("voc", "El teatro de los animales", "🎭", "El adjetivo, el teatro, cartas y recetas, la h y la b."), "l3-cla-6 l3-leer-10 l3-ort-2 l3-ort-1 l3-leer-3 l3-leer-6"),
  (zona("ort", "El sendero de los refranes", "💬", "Refranes, determinantes, sujeto y predicado, el cómic, la x, la r y la m."), "l3-voc-7 l3-cla-3 l3-cla-4 l3-cla-5 l3-cla-10 l3-sil-6 l3-ort-8 l3-ort-9 l3-leer-11 l3-leer-12"),
  (zona("leer", "El árbol de las leyendas", "🏰", "Familias de palabras, gentilicios, pronombres, verbos y leyendas."), "l3-voc-4 l3-voc-8 l3-cla-7 l3-cla-8 l3-cla-9 l3-ort-3 l3-leer-13"),
  (zona("poe", "La cueva de los poemas", "🖋️", "Campo semántico, palabras nuevas, clases de oraciones, poemas y juegos."), "l3-voc-9 l3-voc-10 l3-cla-11 l3-ort-5 l3-ort-10 l3-ort-4 l3-leer-14 l3-leer-15 l3-leer-7")],
 'mates': [
  (zona("num", "El claro de los números", "🔢", "Números de hasta cinco cifras, ordinales, las primeras tablas, rectas y ángulos."), "m3-num-1 m3-num-2 m3-num-3 m3-num-4 m3-num-5 m3-num-6 m3-num-8 m3-num-9 m3-num-7 m3-sum-1 m3-sum-2 m3-mul-1 m3-pro-1 m3-for-2 m3-for-8"),
  (zona("sum", "El mercado de las setas", "🐷", "Sumas, restas y dinero, más tablas, la moda, polígonos y perímetro."), "m3-sum-6 m3-sum-3 m3-sum-4 m3-sum-5 m3-sum-7 m3-med-5 m3-pro-4 m3-mul-2 m3-dat-1 m3-for-1 m3-for-3"),
  (zona("mul", "La colina de las tablas", "✖️", "Multiplicar, problemas con dos preguntas, gráficos, triángulos y cuadriláteros."), "m3-mul-7 m3-mul-3 m3-mul-4 m3-mul-5 m3-mul-6 m3-pro-5 m3-for-6 m3-for-9"),
  (zona("rep", "La mesa de repartir", "🍰", "Dividir, planos, pictogramas, el círculo y el peso."), "m3-rep-1 m3-rep-2 m3-rep-3 m3-rep-4 m3-rep-6 m3-pro-2 m3-pro-3 m3-for-5 m3-dat-2 m3-for-10 m3-for-4 m3-med-2"),
  (zona("med", "El taller de las fracciones", "🍫", "Fracciones, el azar y medir longitudes."), "m3-rep-5 m3-rep-7 m3-for-7 m3-med-1 m3-med-6"),
  (zona("tie", "El reloj del bosque", "⏰", "Gráficos de líneas, el calendario y el reloj."), "m3-dat-3 m3-med-4 m3-med-3 m3-med-7")],
 'ciencias': [
  (zona("cue", "La orilla del cuerpo", "❤️", "Sentidos, huesos y músculos, hábitos saludables y emociones."), "c3-cue-3 c3-cue-6 c3-cue-1 c3-cue-2 c3-cue-4 c3-cue-5 c3-cue-7 c3-mat-12"),
  (zona("exp", "El laboratorio de la rana", "🔬", "Investigar, los materiales, los cambios y las mezclas."), "c3-mat-6 c3-mat-1 c3-mat-2 c3-mat-7 c3-mat-8"),
  (zona("ser", "La laguna de los seres vivos", "🐸", "Plantas, animales y ecosistemas de Andalucía."), "c3-ser-1 c3-ser-7 c3-ser-10 c3-ser-8 c3-ser-2 c3-ser-11 c3-ser-3 c3-ser-4 c3-ser-5 c3-ser-12 c3-ser-6 c3-ser-9 c3-ser-13"),
  (zona("agu", "La fuente del agua", "💧", "El ciclo del agua, cuidarla y reciclar."), "c3-mat-10 c3-mat-9 c3-mat-5"),
  (zona("mat", "El taller de las máquinas", "⚙️", "Luz y sonido, robots, fuerzas, máquinas y proyectos."), "c3-mat-3 c3-mat-11 c3-mat-14 c3-mat-4 c3-mat-13 c3-mat-15")],
 'sociedad': [
  (zona("uni", "El mirador de las estrellas", "🪐", "El sistema solar, la Luna, la Tierra, orientarse y los mapas."), "s3-lug-1 s3-lug-7 s3-lug-8 s3-lug-9 s3-lug-2 s3-lug-3 s3-lug-10"),
  (zona("lug", "El valle de los paisajes", "🏞️", "El tiempo y el clima, el relieve, el agua y el mapa de Andalucía."), "s3-lug-6 s3-lug-11 s3-lug-4 s3-lug-5 s3-lug-12 s3-lug-13 s3-and-1"),
  (zona("and", "La puerta del pasado", "⏳", "Medir el tiempo, las edades de la historia, monumentos y fiestas."), "s3-and-4 s3-and-3 s3-and-5 s3-and-7 s3-and-6 s3-and-2"),
  (zona("pre", "La cueva pintada", "🖐️", "La Prehistoria y sus huellas en Andalucía."), "s3-and-8 s3-and-9 s3-and-10"),
  (zona("viv", "La plaza de la aldea", "🤝", "Las familias, el municipio, las normas, los trabajos y la seguridad."), "s3-viv-7 s3-viv-1 s3-viv-2 s3-viv-3 s3-viv-4 s3-viv-5 s3-viv-6")],
 'ingles': [
  (zona("wor", "The Welcome Gate", "👋", "Numbers, feelings, family, dates and seasons."), "i3-wor-1 i3-wor-12 i3-wor-13 i3-sen-3 i3-sen-4 i3-wor-3 i3-wor-2 i3-wor-10"),
  (zona("bed", "The Bedroom", "🛏️", "My home, my bedroom and where things are."), "i3-wor-5 i3-wor-14 i3-sen-1 i3-sen-9 i3-sen-2 i3-sen-10"),
  (zona("dre", "The Dressing Room", "🕶️", "My body, clothes and what they are wearing."), "i3-wor-4 i3-wor-8 i3-wor-15 i3-sen-11"),
  (zona("ani", "The Animal Garden", "🦜", "Forest and wild animals, and a trip to Andalusia."), "i3-wor-9 i3-wor-16 i3-sen-12 i3-sto-3"),
  (zona("sen", "The Fun Corner", "🎾", "Free time, school, my day and my town."), "i3-wor-17 i3-sen-13 i3-wor-6 i3-sen-7 i3-wor-11 i3-sen-8"),
  (zona("foo", "The Kitchen", "🍪", "Food, tastes, the time and tea at the cottage."), "i3-wor-7 i3-wor-18 i3-sen-14 i3-sen-6 i3-sto-2"),
  (zona("sto", "The Circus Tent", "🎪", "Entertainers, what they can do, sounds and stories."), "i3-wor-19 i3-sen-5 i3-sen-15 i3-wor-20 i3-sto-1 i3-sto-4")],
}, voz={
 # Lo que se oye cuando la ficha lleva cifras o signos que no se pueden leer tal cual
 "l3-voc-6": "Primitiva: no viene de ninguna otra. Pan.\nDerivada: nace de una primitiva al añadirle un trozo. Panadero, panadería, empanada.\nEl trozo puede ir detrás, como en florista, o delante, como en deshacer.",
 "m3-num-8": "Diez millares forman una decena de millar: diez mil.\nPara leer un número de cinco cifras, primero se dicen los miles y después el resto. Por ejemplo: treinta y cuatro mil quinientos ochenta y dos.\nEn ese número, el tres vale treinta mil y el cuatro vale cuatro mil.",
 "m3-num-9": "Es mayor el que tiene más cifras.\nSi tienen las mismas, compara la primera cifra de la izquierda. Si es igual, la siguiente.\nPara redondear a los millares, mira las centenas: menos de cinco, se queda; cinco o más, sube. Doce mil setecientos es casi trece mil.",
 "m3-sum-6": "En una suma, los números que se suman son los sumandos y el resultado es la suma o total.\nEn una resta, minuendo menos sustraendo es igual a diferencia.\nPropiedad conmutativa: el orden no cambia el total. Tres más cinco es igual que cinco más tres.\nPropiedad asociativa: da igual cuáles juntes primero. Dos más ocho, y luego seis, es igual que ocho más seis, y luego dos.",
 "m3-sum-7": "Estimar es calcular a ojo, sin hacer la cuenta exacta.\nRedondea los números y suma o resta. Doscientos noventa y ocho más cuatrocientos cinco es más o menos trescientos más cuatrocientos: setecientos.\nTantear es probar: ¿y si es cinco? Me paso. ¿Y si es cuatro? ¡Sí!\nAsí sabes si tu resultado tiene sentido.",
 "m3-pro-4": "Ingreso: dinero que entra. La paga, vender algo.\nGasto: dinero que sale. Comprar un cuento.\nAhorro: lo que guardas. Es igual a los ingresos menos los gastos.",
 "m3-mul-7": "Los números que se multiplican son los factores, y el resultado es el producto. En seis por cuatro, veinticuatro, los factores son seis y cuatro, y el producto, veinticuatro.\nConmutativa: seis por cuatro es igual que cuatro por seis.\nAsociativa: dos por cinco, y luego por siete, es igual que cinco por siete, y luego por dos.\nPor uno, el número se queda igual. Por cero, siempre da cero.",
 "m3-pro-5": "A veces falta un dato y hay que calcularlo antes: es la pregunta intermedia.\nCompro tres libretas de dos euros y pago con diez euros. ¿Cuánto me devuelven?\nPrimero: ¿cuánto cuestan las libretas? Tres por dos, seis euros.\nDespués: diez menos seis, cuatro euros.",
 "m3-rep-6": "Vamos a dividir cuatrocientos ocho entre cuatro. El cuatro en cuatro cabe una vez. El cuatro en cero cabe cero veces: ponemos un cero. El cuatro en ocho cabe dos veces. Resultado: ciento dos.\nSi al bajar una cifra no cabe, se escribe un cero en el cociente y se baja la siguiente.\nPrueba: divisor por cociente, más el resto, es igual al dividendo.",
 "m3-dat-2": "En un pictograma los datos se cuentan con dibujos.\nLa leyenda dice cuánto vale cada dibujo. Si una seta vale diez setas, tres dibujos son treinta setas.\nMedio dibujo vale la mitad.",
 "m3-rep-7": "Si el número de abajo es igual, gana la que tiene más partes: tres quintos es mayor que dos quintos.\nSi el de arriba es uno, gana la que tiene el de abajo más pequeño: un medio es mayor que un cuarto, porque los trozos son más grandes.\nCuando arriba y abajo son iguales, es la unidad entera: cuatro cuartos son uno.",
 "m3-med-7": "Una hora son sesenta minutos. Un minuto son sesenta segundos.\nMedia hora son treinta minutos. Un cuarto de hora, quince minutos.\nPara saber cuánto dura algo, cuenta desde que empieza hasta que acaba.",
 "s3-lug-8": "La Luna es el satélite de la Tierra. No tiene luz propia: la ilumina el Sol.\nTarda unos veintiocho días en dar la vuelta a la Tierra. Según dónde está, vemos más o menos parte iluminada.\nLuna nueva: no se ve. Creciente: parece una letra de. Llena: se ve entera. Menguante: parece una letra ce.",
 "i3-wor-12": "Veinte, twenty. Treinta, thirty. Cuarenta, forty. Cincuenta, fifty. Sesenta, sixty.\nSetenta, seventy. Ochenta, eighty. Noventa, ninety. Cien, one hundred.\nSesenta y cuatro se escribe con guion: sixty-four.\nOjo: sixteen es dieciséis y sixty es sesenta.",
})
# 3º aún no se ha publicado: la pieza de cada nivel sale de su posición y nadie tiene niveles que conservar
for f in L.islas.values():
    p = L.base / f; d = json.loads(p.read_text(encoding='utf-8'))
    for l in d['levels']: l.pop('piece', None); l.pop('tras', None)
    p.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
