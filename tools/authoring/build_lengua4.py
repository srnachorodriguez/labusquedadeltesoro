"""Genera cursos/4/content/islands4/lengua.json (Planeta de las Letras, 4º de Primaria).
Basado en los saberes básicos LCL.2.* de la Orden de 30 de mayo de 2023 (Andalucía).
Uso: python tools/authoring/build_lengua4.py
"""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'cursos/4/content/islands4/lengua.json'

def mc(q, a, o, e=None, **k):
    d = {"q": q, "a": a, "o": o}
    if e: d["e"] = e
    d.update(k); return d
def fill(show, a, o, e=None, q="¿Qué letra falta?", **k):
    d = {"t": "fill", "q": q, "show": show, "a": a, "o": o}
    if e: d["e"] = e
    d.update(k); return d
def tf(q, a, e=None, **k):
    d = {"t": "tf", "q": q, "a": a}
    if e: d["e"] = e
    d.update(k); return d
def match(q, p, e=None):
    d = {"t": "match", "q": q, "p": p}
    if e: d["e"] = e
    return d
def order(q, a, sep=" ", e=None):
    return {"t": "order", "q": q, "a": a, "sep": sep, "e": e or (sep.join(a))}
def ficha(title, text): return {"kind": "ficha", "title": title, "emoji": "📘", "text": text}
def lectura(title, emoji, text): return {"kind": "lectura", "title": title, "emoji": emoji, "text": text}
def fw(word, letter, opts, pic=None):
    """Palabra con hueco: fw('ca_allo','b',['v'])"""
    full = word.replace('_', letter)
    d = fill(word.replace('_', '___'), letter, opts, f"Se escribe «{full}».")
    if pic: d["pic"] = pic
    return d

zones = [
 {"id": "orto", "name": "Cráter de la Ortografía", "emoji": "✏️", "description": "Tildes, b/v, g/j, h, ll/y, r/rr y otras reglas."},
 {"id": "gram", "name": "Anillo de la Gramática", "emoji": "🧱", "description": "Sustantivos, determinantes, pronombres, adjetivos, verbos y oraciones."},
 {"id": "voc", "name": "Luna del Vocabulario", "emoji": "💬", "description": "Familias de palabras, prefijos y sufijos, sinónimos y el diccionario."},
 {"id": "text", "name": "Estación de los Textos", "emoji": "🖋️", "description": "Puntuación, tipos de textos y literatura popular andaluza."},
 {"id": "lect", "name": "Observatorio de la Lectura", "emoji": "📖", "description": "Lee historias del espacio y de Andalucía y demuestra que las entiendes."},
]
L = []
# ======================= ORTOGRAFÍA
L.append({"id": "l4-orto-1", "zone": "orto", "title": "Sílaba tónica", "emoji": "🔊",
 "reading": ficha("La sílaba tónica", "Al decir una palabra, siempre hay una sílaba que suena más fuerte: es la sílaba tónica.\nca-MI-sa, ÁR-bol, can-CIÓN.\nLas demás son sílabas átonas.\nTruco: di la palabra como si llamaras a alguien desde lejos."),
 "items": [mc("¿Cuál es la sílaba tónica de «camisa»?", "mi", ["ca", "sa"]),
  mc("¿Cuál es la sílaba tónica de «árbol»?", "ár", ["bol"], fixed=["ár", "bol"]),
  mc("¿Cuál es la sílaba tónica de «canción»?", "ción", ["can"], fixed=["can", "ción"]),
  mc("¿Cuál es la sílaba tónica de «pelota»?", "lo", ["pe", "ta"]),
  mc("¿Cuál es la sílaba tónica de «música»?", "mú", ["si", "ca"]),
  mc("¿Cuál es la sílaba tónica de «reloj»?", "loj", ["re"], fixed=["re", "loj"]),
  mc("¿Cuál es la sílaba tónica de «planeta»?", "ne", ["pla", "ta"]),
  mc("¿Cuál es la sílaba tónica de «cohete»?", "he", ["co", "te"]),
  mc("¿Cuál es la sílaba tónica de «estrella»?", "tre", ["es", "lla"]),
  mc("¿Cuál es la sílaba tónica de «pájaro»?", "pá", ["ja", "ro"]),
  mc("¿Cuántas sílabas tiene «astronauta»?", "4", ["3", "5"], "as-tro-nau-ta: 4 sílabas.")]})
L.append({"id": "l4-orto-2", "zone": "orto", "title": "Agudas, llanas y esdrújulas", "emoji": "🎯",
 "reading": ficha("Clases de palabras según su sílaba tónica", "Agudas: la tónica es la última sílaba (can-CIÓN, re-LOJ).\nLlanas: la tónica es la penúltima (ÁR-bol, ME-sa).\nEsdrújulas: la tónica es la antepenúltima (PÁ-ja-ro, MÚ-si-ca)."),
 "items": [mc("«Canción» es una palabra…", "aguda", ["llana", "esdrújula"]),
  mc("«Mesa» es una palabra…", "llana", ["aguda", "esdrújula"]),
  mc("«Pájaro» es una palabra…", "esdrújula", ["aguda", "llana"]),
  mc("«Reloj» es una palabra…", "aguda", ["llana", "esdrújula"]),
  mc("«Lápiz» es una palabra…", "llana", ["aguda", "esdrújula"]),
  mc("«Brújula» es una palabra…", "esdrújula", ["aguda", "llana"]),
  mc("«Sofá» es una palabra…", "aguda", ["llana", "esdrújula"]),
  mc("«Galaxia» es una palabra…", "llana", ["aguda", "esdrújula"]),
  mc("«Murciélago» es una palabra…", "esdrújula", ["aguda", "llana"]),
  mc("«Ratón» es una palabra…", "aguda", ["llana", "esdrújula"]),
  match("Une cada palabra con su clase", [["corazón", "aguda"], ["fácil", "llana"], ["teléfono", "esdrújula"]], "co-ra-ZÓN aguda, FÁ-cil llana, te-LÉ-fo-no esdrújula.")]})
L.append({"id": "l4-orto-3", "zone": "orto", "title": "¿Lleva tilde?", "emoji": "✍️",
 "reading": ficha("Reglas de la tilde", "Agudas: llevan tilde si terminan en vocal, n o s (sofá, canción, compás). Reloj, papel: no.\nLlanas: llevan tilde si NO terminan en vocal, n o s (árbol, lápiz, fácil). Mesa, examen: no.\nEsdrújulas: llevan tilde SIEMPRE (pájaro, música)."),
 "items": [mc("¿Cuál está bien escrita?", "canción", ["cancion", "cánción"], "Aguda terminada en n: lleva tilde."),
  mc("¿Cuál está bien escrita?", "árbol", ["arbol", "arból"], "Llana terminada en l: lleva tilde."),
  mc("¿Cuál está bien escrita?", "pájaro", ["pajaro", "pajáro"], "Las esdrújulas siempre llevan tilde."),
  mc("¿Cuál está bien escrita?", "reloj", ["relój", "rélój"], "Aguda terminada en j: no lleva tilde."),
  mc("¿Cuál está bien escrita?", "mesa", ["mésa", "mesá"], "Llana terminada en vocal: no lleva tilde."),
  mc("¿Cuál está bien escrita?", "lápiz", ["lapiz", "lapíz"], "Llana terminada en z: lleva tilde."),
  mc("¿Cuál está bien escrita?", "sofá", ["sofa", "sófa"], "Aguda terminada en vocal: lleva tilde."),
  mc("¿Cuál está bien escrita?", "papel", ["papél", "pápel"], "Aguda terminada en l: no lleva tilde."),
  mc("¿Cuál está bien escrita?", "cohete", ["cohéte", "cóhete"], "Llana terminada en vocal: no lleva tilde."),
  mc("¿Cuál está bien escrita?", "planeta", ["planéta", "plánete"], "Llana terminada en vocal: no lleva tilde."),
  mc("¿Cuál está bien escrita?", "lámpara", ["lampara", "lampára"], "Esdrújula: siempre lleva tilde."),
  mc("¿Cuál está bien escrita?", "Japón", ["Japon", "Jápon"], "Aguda terminada en n: lleva tilde.")]})
L.append({"id": "l4-orto-4", "zone": "orto", "title": "b o v", "emoji": "🅱️",
 "reading": ficha("Cuándo se escribe b", "Se escribe b antes de l y r: blanco, brazo.\nSe escribe b después de m: hombre, cambiar.\nLlevan b los verbos terminados en -bir (escribir, subir) menos hervir, servir y vivir.\nLas terminaciones -aba, -abas, -ábamos van con b: cantaba, jugábamos.\nSe escribe v después de n: enviar, invierno."),
 "items": [fw("ca_allo", "b", ["v"], "🐴"), fw("_urro", "b", ["v"], "🫏"), fw("in_ierno", "v", ["b"], "❄️"), fw("som_rero", "b", ["v"], "👒"),
  fw("escri_ir", "b", ["v"]), fw("_aca", "v", ["b"], "🐄"), fw("canta_a", "b", ["v"]), fw("en_iar", "v", ["b"]),
  fw("_lanco", "b", ["v"]), fw("nue_e", "v", ["b"], "9️⃣"), fw("ha_lar", "b", ["v"]), fw("_olcán", "v", ["b"], "🌋"),
  mc("¿Cuál está bien escrita?", "hervir", ["herbir"], "Hervir, servir y vivir se escriben con v.", fixed=["herbir", "hervir"])]})
L.append({"id": "l4-orto-5", "zone": "orto", "title": "g o j", "emoji": "🦒",
 "reading": ficha("La g y la j", "Ga, go, gu suenan suave: gato, goma, gusano.\nPara el sonido suave con e, i se escribe gue, gui: guerra, guitarra.\nSi la u suena, lleva diéresis: pingüino, cigüeña.\nGe, gi y je, ji suenan igual: gente, girasol, jefe, jirafa.\nLos verbos terminados en -ger y -gir van con g: coger, elegir (menos tejer)."),
 "items": [fw("_irafa", "j", ["g"], "🦒"), fw("_irasol", "g", ["j"], "🌻"), fw("_ente", "g", ["j"]), fw("te_ado", "j", ["g"], "🏠"),
  fw("co_er", "g", ["j"]), fw("ele_ir", "g", ["j"]), fw("re_alo", "g", ["j"], "🎁"), fw("ore_a", "j", ["g"], "👂"),
  fill("___itarra", "gu", ["g", "j"], "Para que suene suave delante de i se escribe gui: guitarra.", q="¿Qué letras faltan?", pic="🎸"),
  fill("ping___ino", "ü", ["u", "w"], "La u suena, por eso lleva diéresis: pingüino.", q="¿Qué letra falta?", pic="🐧"),
  fill("ci___eña", "gü", ["gu", "g"], "La u suena: cigüeña.", q="¿Qué letras faltan?"),
  fw("_eranio", "g", ["j"], "🌺")]})
L.append({"id": "l4-orto-6", "zone": "orto", "title": "La h", "emoji": "🤫",
 "reading": ficha("La h no suena", "La h no se pronuncia, pero se escribe.\nLlevan h las palabras que empiezan por hie-, hue-, hum-: hielo, huevo, humo.\nTambién las formas de los verbos haber, hacer, hablar, habitar: había, hizo, hablamos.\nOjo: «a» (preposición) / «ha» (verbo haber): «Ha ido a casa»."),
 "items": [fw("_ielo", "h", ["(nada)"], "🧊"), fw("_uevo", "h", ["(nada)"], "🥚"), fw("_umo", "h", ["(nada)"], "💨"), fw("_ormiga", "h", ["(nada)"], "🐜"),
  fw("_ola", "h", ["(nada)"], "👋"), fw("_ermano", "h", ["(nada)"]), mc("¿Cuál está bien escrita?", "ahora", ["hahora", "ahorha"], "«Ahora» no lleva h."), 
  mc("Completa: «Mi hermana ___ llegado tarde».", "ha", ["a"], "Es el verbo haber: ha llegado.", fixed=["a", "ha"]),
  mc("Completa: «Vamos ___ la playa».", "a", ["ha"], "Es la preposición a.", fixed=["a", "ha"]),
  mc("Completa: «¡___, qué bien!».", "Ay", ["Hay", "Ahí"], "«Ay» expresa una emoción.", fixed=["Ay", "Hay", "Ahí"]),
  mc("Completa: «___ tres planetas en el cielo».", "Hay", ["Ay", "Ahí"], "«Hay» es del verbo haber.", fixed=["Ay", "Hay", "Ahí"]),
  mc("Completa: «El cohete está ___, detrás de la montaña».", "ahí", ["hay", "ay"], "«Ahí» indica un lugar.", fixed=["ay", "hay", "ahí"])]})
L.append({"id": "l4-orto-7", "zone": "orto", "title": "ll o y, r o rr", "emoji": "🌧️",
 "reading": ficha("ll/y y r/rr", "Llevan y las palabras terminadas en -ay, -ey, -oy, -uy: rey, hoy, muy.\nLas palabras que terminan en -illo, -illa van con ll: pasillo, ardilla.\nLa r suena fuerte al principio de palabra y después de n, l, s: rosa, Enrique. Ahí se escribe una sola r.\nEntre vocales, para el sonido fuerte se escribe rr: perro, carro."),
 "items": [fw("re_", "y", ["ll"], "👑"), fw("ardi_a", "ll", ["y"], "🐿️"), fw("_uvia", "ll", ["y"], "🌧️"), fw("ho_", "y", ["ll"]),
  fw("pasi_o", "ll", ["y"]), fw("ra_o", "y", ["ll"], "⚡"),
  fw("pe_o", "rr", ["r"], "🐶"), fw("_atón", "r", ["rr"], "🐭"), fw("hon_a", "r", ["rr"]), fw("to_e", "rr", ["r"], "🗼"),
  fw("En_ique", "r", ["rr"]), fw("pa_aguas", "r", ["rr"], "☂️"),
  mc("¿Cuál está bien escrita?", "pararrayos", ["pararayos"], "En las palabras compuestas, la r que queda entre vocales se escribe rr: pararrayos.", fixed=["pararayos", "pararrayos"])]})
L.append({"id": "l4-orto-8", "zone": "orto", "title": "c, qu, z, d y s", "emoji": "🦓",
 "reading": ficha("Sonido k y sonido z", "Sonido k: ca, que, qui, co, cu (casa, queso, quiso, cosa, cuna).\nSonido z: za, ce, ci, zo, zu (zapato, cena, cine, zorro, zumo).\nPalabras que terminan en z hacen el plural con c: luz, luces.\nPalabras que terminan en d hacen el plural en -des: pared, paredes. ¡Ojo! Se escribe «Madrid», no «Madriz»."),
 "items": [fw("_eso", "qu", ["c", "k"], "🧀"), fw("_ena", "c", ["z", "s"], "🍽️"), fw("_orro", "z", ["c", "s"], "🦊"), fw("_ometa", "c", ["qu", "k"], "☄️"),
  fw("pe_es", "c", ["z", "s"], "🐟"), fw("lu_", "z", ["d", "s"], "💡"), fw("pare_", "d", ["z", "s"], "🧱"), fw("verda_", "d", ["z", "s"]),
  fw("_uince", "q", ["c", "k"]), fw("ta_a", "z", ["c", "s"], "☕"), fw("_iudad", "c", ["s", "z"], "🏙️"),
  mc("¿Cuál es el plural de «lápiz»?", "lápices", ["lápizes", "lápiz"]), mc("¿Cuál es el plural de «pared»?", "paredes", ["parezes", "paredez"])]})
# ======================= GRAMÁTICA
L.append({"id": "l4-gram-1", "zone": "gram", "title": "El sustantivo", "emoji": "🏷️",
 "reading": ficha("Sustantivos", "Los sustantivos nombran personas, animales, cosas, lugares y sentimientos.\nComunes: nombran de forma general (ciudad, perro). Propios: nombran uno en concreto y van con mayúscula (Sevilla, Trufa).\nIndividuales: uno solo (árbol). Colectivos: un grupo (bosque).\nTienen género (masculino/femenino) y número (singular/plural)."),
 "items": [mc("¿Cuál de estas palabras es un sustantivo?", "nave", ["brillante", "volar"]),
  mc("¿Cuál es un sustantivo propio?", "Granada", ["ciudad", "río"]),
  mc("¿Cuál es un sustantivo colectivo?", "rebaño", ["oveja", "pastor"], "Rebaño es un grupo de ovejas."),
  match("Une cada individual con su colectivo", [["árbol", "bosque"], ["abeja", "enjambre"], ["pez", "banco"], ["estrella", "constelación"]], "Los colectivos nombran un grupo."),
  mc("¿Cuál es un sustantivo que nombra un sentimiento?", "alegría", ["alegre", "reír"]),
  mc("El plural de «astronauta» es…", "astronautas", ["astronautes", "astronautaes"]),
  mc("¿Qué sustantivo está en femenino?", "la galaxia", ["el cometa", "el sol"]),
  tf("«Málaga» es un sustantivo propio y por eso empieza con mayúscula.", True),
  mc("¿Cuántos sustantivos hay en «La niña mira la luna con su telescopio»?", "3", ["2", "4"], "niña, luna y telescopio."),
  mc("¿Cuál es un sustantivo colectivo?", "tripulación", ["marinero", "nave"], "Tripulación es el grupo de personas que viajan en una nave.")]})
L.append({"id": "l4-gram-2", "zone": "gram", "title": "Determinantes", "emoji": "👉",
 "reading": ficha("Los determinantes", "Van delante del sustantivo y concuerdan con él en género y número.\nArtículos: el, la, los, las (determinados); un, una, unos, unas (indeterminados).\nDemostrativos (cercanía): este, ese, aquel… «Esta estrella».\nPosesivos (de quién es): mi, tu, su, nuestro… «Mi cohete».\nNumerales: dos, tres, primero… «Tres planetas»."),
 "items": [mc("En «el planeta», «el» es…", "un artículo", ["un adjetivo", "un verbo"]),
  mc("¿Qué tipo de determinante es «aquella»?", "demostrativo", ["posesivo", "artículo"]),
  mc("¿Qué tipo de determinante es «nuestro»?", "posesivo", ["demostrativo", "numeral"]),
  mc("¿Qué tipo de determinante es «cinco»?", "numeral", ["posesivo", "artículo"]),
  mc("Completa con el artículo correcto: «___ astronautas».", "los", ["el", "la"], "Astronautas es plural."),
  mc("¿Cuál es un artículo indeterminado?", "unas", ["las", "estas"]),
  mc("En «mi mochila», «mi» indica…", "de quién es", ["dónde está", "cuántas hay"]),
  mc("¿Qué determinante concuerda con «estrellas»?", "estas", ["este", "esta"]),
  match("Une cada determinante con su clase", [["la", "artículo"], ["ese", "demostrativo"], ["tu", "posesivo"], ["dos", "numeral"]]),
  mc("¿Cuál indica algo que está lejos?", "aquel", ["este", "ese"])]})
L.append({"id": "l4-gram-3", "zone": "gram", "title": "Pronombres personales", "emoji": "🙋",
 "reading": ficha("Pronombres personales", "Sustituyen al sustantivo para no repetirlo.\nSingular: yo, tú, él/ella. Plural: nosotros/as, vosotros/as, ellos/ellas.\nEn Andalucía occidental y Canarias se usa mucho «ustedes» en lugar de «vosotros»: las dos formas son correctas.\n«Marta juega. Ella gana siempre.»"),
 "items": [mc("¿Qué pronombre sustituye a «Lucía y yo»?", "nosotras", ["ellas", "vosotras"]),
  mc("¿Qué pronombre sustituye a «los astronautas»?", "ellos", ["nosotros", "él"]),
  mc("¿Qué pronombre sustituye a «la comandante»?", "ella", ["él", "ellas"]),
  mc("¿Cuál es un pronombre personal?", "tú", ["tu", "este"], "Tú (con tilde) es pronombre; tu (sin tilde) es posesivo."),
  mc("Completa: «Pedro y tú sois amigos. ___ jugáis juntos».", "Vosotros", ["Ellos", "Nosotros"]),
  mc("¿Qué pronombre está en primera persona del singular?", "yo", ["él", "nosotros"]),
  tf("«Ustedes» es una forma correcta que se usa mucho en Andalucía occidental.", True),
  mc("En «Ella observa la Luna», ¿cuál es el pronombre?", "Ella", ["observa", "Luna"]),
  match("Une cada pronombre con su persona", [["yo", "1.ª singular"], ["tú", "2.ª singular"], ["ellas", "3.ª plural"], ["nosotros", "1.ª plural"]]),
  mc("¿Qué pronombre sustituye a «mi perro»?", "él", ["ella", "ellos"])]})
L.append({"id": "l4-gram-4", "zone": "gram", "title": "El adjetivo calificativo", "emoji": "🌈",
 "reading": ficha("Adjetivos", "El adjetivo dice cómo es el sustantivo: «una nave enorme».\nConcuerda con él en género y número: «planetas lejanos», «estrella brillante».\nGrados: positivo (alto), comparativo (más alto que, tan alto como, menos alto que) y superlativo (altísimo, muy alto)."),
 "items": [mc("¿Cuál es el adjetivo en «un cohete rápido»?", "rápido", ["cohete", "un"]),
  mc("Completa: «unas montañas ___».", "altas", ["alto", "alta"], "Montañas es femenino plural."),
  mc("¿Cuál es el superlativo de «grande»?", "grandísimo", ["más grande", "grande"]),
  mc("«Marte es más pequeño que la Tierra» es un…", "comparativo", ["superlativo", "positivo"]),
  mc("¿Cuál es el contrario de «brillante»?", "apagado", ["luminoso", "reluciente"]),
  match("Une cada sustantivo con su adjetivo", [["Sol", "caliente"], ["hielo", "frío"], ["pluma", "ligera"], ["roca", "dura"]]),
  mc("¿Cuántos adjetivos hay en «una niña simpática y valiente»?", "2", ["1", "3"], "simpática y valiente."),
  mc("¿Cuál es el superlativo de «rápido»?", "rapidísimo", ["rapidito", "más rápido"]),
  mc("«Soy tan alto como mi hermano» es un comparativo de…", "igualdad", ["superioridad", "inferioridad"]),
  mc("¿Qué palabra es un adjetivo?", "redondo", ["redondear", "redondez"])]})
L.append({"id": "l4-gram-5", "zone": "gram", "title": "El verbo y sus tiempos", "emoji": "⏳",
 "reading": ficha("El verbo", "El verbo dice lo que hace el sujeto: viajar, comer, vivir.\nHay tres conjugaciones: 1.ª -ar (saltar), 2.ª -er (correr), 3.ª -ir (vivir).\nTiempos: pasado (ayer viajé), presente (hoy viajo) y futuro (mañana viajaré).\nEl verbo cambia según la persona y el número: yo viajo, ellos viajan."),
 "items": [mc("¿Cuál es el verbo en «La nave aterriza en Marte»?", "aterriza", ["nave", "Marte"]),
  mc("¿A qué conjugación pertenece «escribir»?", "3.ª", ["1.ª", "2.ª"], "Termina en -ir."),
  mc("¿A qué conjugación pertenece «aprender»?", "2.ª", ["1.ª", "3.ª"], "Termina en -er."),
  mc("«Mañana visitaremos el museo». ¿En qué tiempo está el verbo?", "futuro", ["pasado", "presente"]),
  mc("«Ayer comí paella». ¿En qué tiempo está el verbo?", "pasado", ["presente", "futuro"]),
  mc("¿Cuál es el infinitivo de «saltábamos»?", "saltar", ["saltamos", "salto"]),
  mc("Completa en presente: «Nosotros ___ al colegio».", "vamos", ["fuimos", "iremos"]),
  mc("¿En qué persona está «cantáis»?", "2.ª del plural", ["1.ª del plural", "3.ª del singular"]),
  match("Une cada forma con su tiempo", [["jugué", "pasado"], ["juego", "presente"], ["jugaré", "futuro"]]),
  mc("¿Cuál es un verbo?", "brillar", ["brillo", "brillante"])]})
L.append({"id": "l4-gram-6", "zone": "gram", "title": "La oración: sujeto y predicado", "emoji": "🧩",
 "reading": ficha("La oración", "Una oración es un grupo de palabras con sentido completo.\nEl sujeto es de quien se dice algo: «Los astronautas».\nEl predicado es lo que se dice del sujeto, y su palabra principal es el verbo: «flotan en la nave».\nPara encontrar el sujeto, pregunta al verbo «¿quién?»."),
 "items": [mc("¿Cuál es el sujeto en «Los astronautas flotan en la nave»?", "Los astronautas", ["flotan en la nave", "la nave"], wide=True),
  mc("¿Cuál es el predicado en «Mi abuela cocina gazpacho»?", "cocina gazpacho", ["Mi abuela", "gazpacho"], wide=True),
  mc("¿Cuál es el sujeto en «Brilla la estrella polar»?", "la estrella polar", ["Brilla", "polar"], "Pregunta: ¿quién brilla? La estrella polar.", wide=True),
  mc("La palabra más importante del predicado es…", "el verbo", ["el sustantivo", "el adjetivo"]),
  order("Ordena para formar una oración", ["El", "cohete", "despega", "a", "las", "nueve."]),
  order("Ordena para formar una oración", ["Mi", "hermano", "lee", "un", "cómic."]),
  tf("«Por la mañana temprano» es una oración.", False, "No tiene verbo, así que no es una oración."),
  mc("¿Cuál es el núcleo del sujeto en «El perro pequeño ladra»?", "perro", ["pequeño", "ladra"]),
  mc("¿Cuál es el sujeto en «Nosotros vivimos en Córdoba»?", "Nosotros", ["vivimos", "en Córdoba"]),
  mc("¿Qué le falta a «La comandante ___ la nave»?", "un verbo", ["un sujeto", "un adjetivo"], "Por ejemplo: pilota.")]})
L.append({"id": "l4-gram-7", "zone": "gram", "title": "Clases de oraciones", "emoji": "❓",
 "reading": ficha("Según lo que queremos decir", "Enunciativas: cuentan algo (Hoy hace sol. / No hace sol).\nInterrogativas: preguntan (¿Vienes al parque?).\nExclamativas: expresan emoción (¡Qué bonito!).\nImperativas: dan una orden o un consejo (Cierra la puerta).\nDesiderativas: expresan un deseo (Ojalá llueva)."),
 "items": [mc("«¿A qué hora despega la nave?» es una oración…", "interrogativa", ["exclamativa", "enunciativa"]),
  mc("«¡Qué cielo tan estrellado!» es una oración…", "exclamativa", ["interrogativa", "imperativa"]),
  mc("«Abróchate el cinturón» es una oración…", "imperativa", ["desiderativa", "interrogativa"]),
  mc("«Ojalá vea una estrella fugaz» es una oración…", "desiderativa", ["imperativa", "enunciativa"]),
  mc("«La Luna gira alrededor de la Tierra» es una oración…", "enunciativa", ["exclamativa", "imperativa"]),
  mc("«No me gusta el frío» es una oración enunciativa…", "negativa", ["afirmativa", "interrogativa"]),
  mc("Si quieres preguntar algo, usas una oración…", "interrogativa", ["imperativa", "enunciativa"]),
  match("Une cada oración con su clase", [["¿Quién llama?", "interrogativa"], ["¡Qué susto!", "exclamativa"], ["Ven aquí", "imperativa"], ["Ojalá gane", "desiderativa"]]),
  tf("Las oraciones exclamativas llevan signos ¡ ! al principio y al final.", True),
  mc("¿Qué signos lleva una oración interrogativa?", "¿ ?", ["¡ !", "« »"])]})
# ======================= VOCABULARIO
L.append({"id": "l4-voc-1", "zone": "voc", "title": "Sinónimos y antónimos", "emoji": "🔄",
 "reading": ficha("Sinónimos y antónimos", "Sinónimos: palabras que significan lo mismo o casi lo mismo (veloz, rápido).\nAntónimos: palabras que significan lo contrario (encender, apagar).\nUsar sinónimos ayuda a no repetir palabras al escribir."),
 "items": [mc("¿Cuál es un sinónimo de «veloz»?", "rápido", ["lento", "pesado"]),
  mc("¿Cuál es un antónimo de «encender»?", "apagar", ["prender", "iluminar"]),
  mc("¿Cuál es un sinónimo de «contento»?", "alegre", ["triste", "enfadado"]),
  mc("¿Cuál es un antónimo de «generoso»?", "egoísta", ["amable", "simpático"]),
  mc("¿Cuál es un sinónimo de «comenzar»?", "empezar", ["terminar", "parar"]),
  mc("¿Cuál es un antónimo de «aterrizar»?", "despegar", ["llegar", "bajar"]),
  match("Une cada palabra con su sinónimo", [["enorme", "gigante"], ["hablar", "conversar"], ["hermoso", "precioso"], ["miedo", "temor"]]),
  match("Une cada palabra con su antónimo", [["lleno", "vacío"], ["ancho", "estrecho"], ["valiente", "cobarde"], ["subir", "bajar"]]),
  mc("¿Qué palabra NO es sinónimo de «brillar»?", "oscurecer", ["relucir", "resplandecer"]),
  mc("¿Cuál es un antónimo de «ruidoso»?", "silencioso", ["escandaloso", "sonoro"])]})
L.append({"id": "l4-voc-2", "zone": "voc", "title": "Familias de palabras", "emoji": "👨‍👩‍👧",
 "reading": ficha("Familias léxicas", "Las palabras de la misma familia comparten una parte llamada raíz y su significado está relacionado.\nmar → marinero, marítimo, marea.\nflor → florero, floristería, florecer.\nLas palabras de un campo semántico tratan del mismo tema, pero no comparten raíz: planeta, estrella, cometa (el espacio)."),
 "items": [mc("¿Qué palabra es de la familia de «flor»?", "florero", ["planta", "jardín"]),
  mc("¿Qué palabra NO es de la familia de «mar»?", "playa", ["marinero", "marea"]),
  mc("¿Qué palabra es de la familia de «pan»?", "panadería", ["harina", "horno"]),
  mc("¿Cuál es la raíz de «librería, librero, librito»?", "libr-", ["-ería", "-ito"]),
  mc("¿A qué campo semántico pertenecen «planeta, cometa, galaxia»?", "el espacio", ["el mar", "la cocina"]),
  mc("¿Qué palabra es del campo semántico de la escuela?", "pizarra", ["cohete", "sartén"]),
  match("Une cada palabra con otra de su familia", [["sol", "soleado"], ["luna", "lunar"], ["estrella", "estrellado"], ["tierra", "terrestre"]]),
  mc("¿Qué palabra es de la familia de «zapato»?", "zapatería", ["bota", "calcetín"]),
  tf("«Nieve», «nevar» y «nevada» son de la misma familia.", True),
  mc("¿Qué palabra NO pertenece al campo semántico de las frutas?", "lechuga", ["naranja", "fresa"])]})
L.append({"id": "l4-voc-3", "zone": "voc", "title": "Prefijos y sufijos", "emoji": "🧬",
 "reading": ficha("Formar palabras nuevas", "Un prefijo va delante de la palabra: des- (deshacer), in-/im- (imposible), re- (releer), pre- (prehistoria).\nUn sufijo va detrás: -ito/-ita (casita, pequeño), -ón/-ona (cucharón, grande), -ero/-era (panadero, oficio), -ería (frutería, tienda)."),
 "items": [mc("¿Qué prefijo forma el contrario de «posible»?", "im-", ["re-", "pre-"], "imposible."),
  mc("¿Qué significa «releer»?", "volver a leer", ["no leer", "leer antes"]),
  mc("¿Qué significa «deshacer»?", "lo contrario de hacer", ["hacer otra vez", "hacer antes"]),
  mc("¿Qué sufijo indica tamaño pequeño?", "-ito", ["-ón", "-ero"]),
  mc("«Zapatero» indica…", "un oficio", ["una tienda", "un tamaño"]),
  mc("«Frutería» indica…", "una tienda", ["un oficio", "algo pequeño"]),
  mc("¿Cuál es el aumentativo de «cuchara»?", "cucharón", ["cucharita", "cucharero"]),
  mc("¿Qué palabra lleva prefijo?", "desordenar", ["ordenado", "orden"]),
  match("Une el prefijo con su palabra", [["des-", "atar"], ["in-", "útil"], ["re-", "pintar"], ["pre-", "historia"]], "desatar, inútil, repintar, prehistoria."),
  mc("¿Qué significa «submarino»?", "debajo del mar", ["encima del mar", "lejos del mar"], "sub- significa debajo.")]})
L.append({"id": "l4-voc-4", "zone": "voc", "title": "El diccionario y las palabras andaluzas", "emoji": "📕",
 "reading": ficha("El diccionario", "Las palabras del diccionario están ordenadas por orden alfabético.\nSi empiezan igual, miras la segunda letra, luego la tercera…\nLos verbos aparecen en infinitivo (buscas «correr», no «corrió»).\nEn Andalucía usamos palabras propias muy bonitas: «chiquillo», «mijita», «arrecío» (tener mucho frío) o «búcaro» (botijo)."),
 "items": [order("Ordena alfabéticamente", ["cometa", "estrella", "luna", "planeta"], "  "),
  order("Ordena alfabéticamente", ["sal", "selva", "silla", "sol"], "  "),
  order("Ordena alfabéticamente", ["mapa", "mar", "masa", "mató"], "  ", "Empiezan por ma: mira la tercera letra (p, r, s, t)."),
  mc("¿Qué palabra buscarías en el diccionario para entender «corrieron»?", "correr", ["corrieron", "corrida"]),
  mc("¿Qué palabra va antes en el diccionario?", "astro", ["átomo", "azul"], "a-s va antes que a-t y a-z."),
  mc("¿Qué palabra va después de «galaxia» en el diccionario?", "gato", ["gafas", "gacela"], "galax… < gat…"),
  mc("En Andalucía, «estar arrecío» significa…", "tener mucho frío", ["tener hambre", "estar enfadado"]),
  mc("En el diccionario, los sustantivos aparecen en…", "singular", ["plural", "diminutivo"]),
  tf("Las palabras propias de Andalucía forman parte de la riqueza de nuestra lengua.", True),
  mc("¿Cuál es la primera palabra en orden alfabético?", "abeja", ["abrazo", "acero"])]})
# ======================= TEXTOS
L.append({"id": "l4-text-1", "zone": "text", "title": "Signos de puntuación", "emoji": "❗",
 "reading": ficha("La puntuación", "El punto (.) separa oraciones y va al final de un texto.\nLa coma (,) separa los elementos de una enumeración: «manzanas, peras y uvas».\nLos dos puntos (:) van antes de una enumeración o en los saludos de las cartas («Querida abuela:»).\nLa raya (—) marca lo que dicen los personajes en un diálogo.\nTras un punto, se escribe con mayúscula."),
 "items": [mc("¿Qué signo separa los elementos de una enumeración?", "la coma", ["el punto", "la raya"]),
  mc("¿Qué signo va después de «Querida abuela» al empezar una carta?", "los dos puntos", ["la coma", "el punto"]),
  mc("¿Qué signo marca lo que dice un personaje en un diálogo?", "la raya", ["la coma", "los dos puntos"]),
  mc("¿Dónde falta una coma? «Compré pan leche y huevos»", "después de «pan»", ["después de «Compré»", "después de «huevos»"], wide=True),
  mc("¿Qué oración está bien puntuada?", "¿Dónde vives?", ["¿Dónde vives", "Dónde vives?"]),
  mc("Después de un punto se escribe con…", "mayúscula", ["minúscula", "tilde"]),
  mc("¿Qué oración está bien puntuada?", "Lleva tres cosas: agua, comida y una linterna.", ["Lleva tres cosas, agua: comida y una linterna.", "Lleva tres cosas agua comida y una linterna."], wide=True),
  tf("En español, las preguntas llevan signo de apertura (¿) y de cierre (?).", True),
  mc("¿Qué signo usas para expresar sorpresa?", "¡ !", ["¿ ?", "( )"]),
  mc("El punto que va al final de un texto se llama…", "punto final", ["punto y seguido", "punto y aparte"])]})
L.append({"id": "l4-text-2", "zone": "text", "title": "Tipos de textos", "emoji": "📰",
 "reading": ficha("Narrar, describir, dialogar, explicar", "Narración: cuenta hechos que les pasan a unos personajes (un cuento). Tiene inicio, nudo y desenlace.\nDescripción: dice cómo es algo o alguien.\nDiálogo: conversación entre personajes.\nExposición: explica un tema para que aprendamos (una enciclopedia).\nTambién hay textos que dan instrucciones, como una receta."),
 "items": [mc("Un texto que cuenta lo que les pasa a unos personajes es…", "una narración", ["una descripción", "una receta"]),
  mc("«Mi gato es gris, tiene los ojos verdes y es muy cariñoso». Es…", "una descripción", ["un diálogo", "una narración"]),
  mc("Un texto de una enciclopedia que explica cómo son los planetas es…", "una exposición", ["un diálogo", "un poema"]),
  mc("¿Qué texto da instrucciones paso a paso?", "una receta", ["un cuento", "un poema"]),
  mc("Las partes de una narración son…", "inicio, nudo y desenlace", ["título, verso y estrofa", "saludo, cuerpo y despedida"], wide=True),
  mc("En el «nudo» de un cuento…", "aparece el problema", ["termina la historia", "se presenta a los personajes"]),
  mc("¿Qué texto tiene saludo, cuerpo, despedida y firma?", "una carta", ["una noticia", "una receta"]),
  order("Ordena las partes de un cuento", ["Inicio", "Nudo", "Desenlace"], " → "),
  mc("Una noticia responde a las preguntas…", "qué, quién, cuándo, dónde, cómo y por qué", ["solo quién", "ninguna"], wide=True),
  mc("El lugar donde ocurre una historia se llama…", "escenario", ["protagonista", "argumento"])]})
L.append({"id": "l4-text-3", "zone": "text", "title": "Poesía y literatura popular andaluza", "emoji": "🎶",
 "reading": ficha("La poesía popular", "Los poemas se escriben en versos (cada línea) y estrofas (grupos de versos).\nLa rima es la repetición de sonidos al final de los versos.\nEn Andalucía tenemos mucha literatura popular: retahílas, trabalenguas, adivinanzas, refranes, nanas y canciones de corro, como «Tengo una muñeca vestida de azul».\nPoetas andaluces como Federico García Lorca y Juan Ramón Jiménez («Platero y yo») escribieron para niños y niñas."),
 "items": [mc("Cada línea de un poema se llama…", "verso", ["estrofa", "párrafo"]),
  mc("Un grupo de versos se llama…", "estrofa", ["rima", "capítulo"]),
  mc("¿Qué palabra rima con «estrella»?", "botella", ["estrellado", "cielo"]),
  mc("¿Qué palabra rima con «luna»?", "cuna", ["sol", "lunar"]),
  mc("¿Quién escribió «Platero y yo»?", "Juan Ramón Jiménez", ["Miguel de Cervantes", "Gloria Fuertes"], "Juan Ramón Jiménez nació en Moguer (Huelva)."),
  mc("¿De dónde era Federico García Lorca?", "de Granada", ["de Madrid", "de Bilbao"], "Nació en Fuente Vaqueros (Granada)."),
  mc("«Más vale pájaro en mano que ciento volando» es…", "un refrán", ["una adivinanza", "una nana"]),
  mc("Una canción para dormir a los bebés es…", "una nana", ["un refrán", "un trabalenguas"]),
  mc("«Tres tristes tigres tragaban trigo en un trigal» es…", "un trabalenguas", ["un refrán", "una nana"]),
  mc("«Blanco por dentro, verde por fuera; si quieres que te lo diga, espera» es…", "una adivinanza", ["un refrán", "una nana"], "¡Es la pera!"),
  tf("Platero es un burro.", True, "Platero es el burrito protagonista del libro de Juan Ramón Jiménez.")]})
# ======================= LECTURAS
def lect(i, title, emoji, text, qs, count=6):
    return {"id": f"l4-lect-{i}", "zone": "lect", "title": title, "emoji": emoji, "count": count, "reading": lectura(title, emoji, text), "items": qs}
W = dict(wide=True)
L.append(lect(1, "El primer viaje de Vega", "🚀",
 "Vega tenía nueve años y un sueño: viajar a las estrellas. Cada noche miraba el cielo desde la azotea de su casa, en Almería, con el telescopio que le había regalado su abuelo.\nUn día, en el colegio, la maestra anunció un concurso: el alumno que construyera la mejor maqueta del sistema solar visitaría el centro de observación de Calar Alto.\nVega trabajó durante dos semanas. Pintó los planetas con témperas, usó bolas de corcho y colgó todo de una percha. Se equivocó dos veces con el tamaño de Júpiter, pero no se rindió.\nEl día del concurso, su maqueta no era la más grande, pero sí la más exacta. Cuando la maestra dijo su nombre, Vega pensó que el primer paso hacia las estrellas ya estaba dado.",
 [mc("¿Dónde vivía Vega?", "En Almería", ["En Sevilla", "En Madrid"]),
  mc("¿Quién le regaló el telescopio?", "Su abuelo", ["Su maestra", "Su madre"]),
  mc("¿Qué tenían que construir en el concurso?", "Una maqueta del sistema solar", ["Un cohete de cartón", "Un telescopio"], **W),
  mc("¿Con qué planeta se equivocó dos veces?", "Júpiter", ["Marte", "Saturno"]),
  mc("¿Por qué ganó su maqueta?", "Porque era la más exacta", ["Porque era la más grande", "Porque era la más bonita"], **W),
  mc("¿Qué nos enseña la historia?", "Que hay que esforzarse y no rendirse", ["Que ganar es lo único importante", "Que los telescopios son caros"], **W),
  mc("¿Cuál es el premio del concurso?", "Visitar el observatorio de Calar Alto", ["Un viaje al espacio", "Un telescopio nuevo"], **W)]))
L.append(lect(2, "La Alhambra de noche", "🏰",
 "La Alhambra es un conjunto de palacios y jardines que se encuentra en Granada. La construyeron los reyes nazaríes hace más de setecientos años, cuando gran parte de Andalucía era Al-Ándalus.\nSu nombre viene del árabe y significa «la roja», por el color de sus muros al atardecer.\nDentro hay patios con fuentes, como el famoso Patio de los Leones, donde doce leones de mármol sostienen una fuente. Las paredes están decoradas con dibujos geométricos y letras árabes.\nHoy la Alhambra es Patrimonio de la Humanidad y la visitan millones de personas cada año. Para protegerla, solo pueden entrar unos pocos visitantes cada hora.",
 [mc("¿En qué ciudad está la Alhambra?", "Granada", ["Córdoba", "Sevilla"]),
  mc("¿Quiénes la construyeron?", "Los reyes nazaríes", ["Los romanos", "Los fenicios"]),
  mc("¿Qué significa «Alhambra»?", "la roja", ["la grande", "la blanca"]),
  mc("¿Cuántos leones hay en la fuente del Patio de los Leones?", "doce", ["ocho", "veinte"]),
  mc("¿Por qué solo pueden entrar unos pocos visitantes cada hora?", "Para protegerla", ["Porque es pequeña", "Porque cierra pronto"], **W),
  mc("¿Qué tipo de texto es este?", "Un texto expositivo", ["Un cuento", "Un poema"], "Explica cómo es la Alhambra.", **W)]))
L.append(lect(3, "Chispa pierde la señal", "🤖",
 "Chispa era un pequeño robot explorador. Su misión era recoger piedras en un planeta lleno de cráteres y enviar fotos a la nave nodriza.\nUna mañana, después de una tormenta de polvo, la antena de Chispa dejó de funcionar. Sin señal, no podía saber dónde estaba la nave. Al principio se asustó: sus luces se pusieron rojas.\nEntonces recordó lo que le había enseñado la comandante Nova: «Si te pierdes, busca la estrella más brillante y camina hacia ella». Chispa esperó a que anocheciera, encontró la estrella y avanzó despacio entre las rocas.\nAl amanecer vio a lo lejos el brillo plateado de la nave. Nova le arregló la antena y le dijo: «Mantener la calma ha sido tu mejor herramienta».",
 [mc("¿Qué tenía que hacer Chispa en el planeta?", "Recoger piedras y enviar fotos", ["Buscar agua", "Construir una base"], **W),
  mc("¿Qué se estropeó después de la tormenta?", "La antena", ["Las ruedas", "La cámara"]),
  mc("¿Cómo se sintió Chispa al principio?", "Asustado", ["Contento", "Aburrido"]),
  mc("¿Qué consejo le había dado Nova?", "Caminar hacia la estrella más brillante", ["Quedarse quieto", "Volver por el mismo camino"], **W),
  mc("¿Qué significa «mantener la calma»?", "No ponerse nervioso", ["Ir muy deprisa", "Dormir mucho"], **W),
  order("Ordena lo que pasó", ["Tormenta de polvo", "Se rompe la antena", "Busca la estrella", "Llega a la nave"], " → ")]))
L.append(lect(4, "El lince ibérico", "🐆",
 "El lince ibérico es un felino que solo vive en la península ibérica. Tiene las orejas acabadas en unos pinceles de pelo negro y unas largas patillas en la cara.\nEs un cazador solitario y su comida favorita es el conejo. Cuando hay pocos conejos, el lince pasa hambre y tiene menos crías.\nHace unos veinte años quedaban muy pocos linces y estuvo a punto de desaparecer. Gracias a muchos proyectos de protección en lugares como Doñana y Sierra Morena, hoy hay muchos más.\nAun así, sigue en peligro. Los atropellos en las carreteras son uno de sus mayores problemas, por eso se han construido pasos especiales para que crucen sin peligro.",
 [mc("¿Dónde vive el lince ibérico?", "Solo en la península ibérica", ["En toda Europa", "En África"], **W),
  mc("¿Cuál es su comida favorita?", "El conejo", ["El pez", "La perdiz"]),
  mc("¿Cómo son sus orejas?", "Acabadas en pinceles de pelo negro", ["Redondas y blancas", "Largas como las de un conejo"], **W),
  mc("¿En qué lugares se ha protegido al lince?", "Doñana y Sierra Morena", ["Pirineos y Picos de Europa", "Canarias y Baleares"], **W),
  mc("¿Cuál es uno de sus mayores problemas hoy?", "Los atropellos", ["El frío", "Los incendios del mar"]),
  tf("El lince es un cazador que vive en grandes manadas.", False, "Es un cazador solitario.")]))
L.append(lect(5, "Una carta desde la Estación Espacial", "✉️",
 "Querida Lucía:\nTe escribo desde la Estación Espacial Internacional, a unos 400 kilómetros sobre la Tierra. Aquí todo flota: el agua forma bolitas y tengo que dormir atado a la pared en un saco para no salir volando.\nCada día vemos dieciséis amaneceres, porque la estación da una vuelta a la Tierra cada hora y media. Ayer, al pasar sobre España, vi el río Guadalquivir brillando como un hilo de plata.\nComemos comida en bolsas y hacemos dos horas de ejercicio diario para que no se debiliten los músculos.\nTe echo mucho de menos. Cuando vuelva, te enseñaré las fotos de Andalucía desde el espacio.\nUn abrazo enorme,\nTu tía Carmen",
 [mc("¿Quién escribe la carta?", "La tía Carmen", ["Lucía", "Un robot"]),
  mc("¿A qué distancia está la estación de la Tierra?", "Unos 400 km", ["Unos 4 km", "Unos 40.000 km"]),
  mc("¿Cuántos amaneceres ven cada día?", "dieciséis", ["uno", "dos"]),
  mc("¿Por qué duerme atada?", "Para no salir flotando", ["Porque hace frío", "Porque la cama es pequeña"], **W),
  mc("¿Qué río vio al pasar sobre España?", "El Guadalquivir", ["El Ebro", "El Tajo"]),
  mc("¿Para qué hacen ejercicio?", "Para que no se debiliten los músculos", ["Para no aburrirse", "Para ganar una carrera"], **W),
  mc("¿Qué tipo de texto es?", "Una carta", ["Una noticia", "Una receta"])]))
L.append(lect(6, "La leyenda de la Peña de los Enamorados", "⛰️",
 "Cerca de Antequera, en Málaga, hay una montaña con forma de cara mirando al cielo. La gente la llama la Peña de los Enamorados, y sobre ella se cuenta una antigua leyenda.\nDicen que, hace muchos siglos, un joven cristiano y una joven musulmana se conocieron y se hicieron muy amigos, aunque sus familias no se llevaban bien.\nCuando sus familias quisieron separarlos, los dos jóvenes huyeron y subieron a lo más alto de la peña. Desde allí, juntos, contemplaron por última vez la vega de Antequera.\nLas leyendas mezclan hechos reales con fantasía y se han contado de padres a hijos durante generaciones. Por eso forman parte de nuestra literatura popular.",
 [mc("¿Dónde está la Peña de los Enamorados?", "Cerca de Antequera (Málaga)", ["En Sierra Nevada", "En Cádiz"], **W),
  mc("¿Qué forma tiene la montaña?", "De cara mirando al cielo", ["De corazón", "De castillo"], **W),
  mc("¿Qué problema tenían los dos jóvenes?", "Sus familias no se llevaban bien", ["Estaban perdidos", "No sabían escalar"], **W),
  mc("¿Qué es una leyenda?", "Una historia que mezcla hechos reales y fantasía", ["Una noticia de hoy", "Unas instrucciones"], **W),
  mc("¿Cómo se han transmitido las leyendas?", "De padres a hijos, contándolas", ["Solo en internet", "En las noticias"], **W),
  tf("Las leyendas forman parte de la literatura popular.", True)]))

island = {"id": "lengua", "name": "Planeta de las Letras", "short": "Lengua", "emoji": "📚", "color": "#ff5b47",
  "description": "Tildes y reglas de ortografía, clases de palabras, la oración, vocabulario, textos, literatura andaluza y lecturas.",
  "zones": zones, "levels": L}
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(island, ensure_ascii=False, indent=1), encoding='utf-8')
print(f"{OUT.name}: {len(L)} niveles, {sum(len(l.get('items', [])) for l in L)} preguntas")
