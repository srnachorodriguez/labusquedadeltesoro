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
})
# 3º aún no se ha publicado: la pieza de cada nivel sale de su posición y nadie tiene niveles que conservar
for f in L.islas.values():
    p = L.base / f; d = json.loads(p.read_text(encoding='utf-8'))
    for l in d['levels']: l.pop('piece', None); l.pop('tras', None)
    p.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
