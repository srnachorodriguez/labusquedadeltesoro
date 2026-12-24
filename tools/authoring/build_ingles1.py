"""Genera cursos/1/content/islands1/ingles.json (La casita inglesa, 1º de Primaria).
Basado en los saberes básicos LEX.1.* de la Orden de 30 de mayo de 2023 (Andalucía). Inglés británico; todo se oye antes de leerse.
Las explicaciones llevan «esay»: partes [texto, idioma] para que cada idioma suene con su voz.
Uso: python tools/authoring/build_ingles1.py
"""
from comun1 import *

L = []
def ex(en, es): return {"e": f"{en}{'' if en[-1] in '.!?' else ':'} {es}", "esay": [[en, "en"], [es, "es"]]}
def nivel(id, zone, title, emoji, reading, items, **k):
    L.append({"id": f"e1-{id}", "zone": zone, "title": title, "emoji": emoji, "reading": reading, "items": items, **k})
def carta(title, emoji, pares):
    """Ficha: cada palabra en inglés con su significado."""
    r = ficha(title, "\n".join(f"{en}: {es}" for en, es in pares), emoji)
    r["say"] = [[title, "en"]] + [x for en, es in pares for x in ([en, "en"], [es, "es"])]
    return r

def vocab(V, n_escucha=None, frase=None):
    """V: [(inglés, dibujo, español)]. Escuchar y tocar, elegir la palabra oída y unir."""
    out = []
    for i, (en, pic, es) in enumerate(V[:n_escucha]):
        o = [V[(i + k) % len(V)] for k in (1, 3 if len(V) > 3 else 2)]
        out.append({"q": "Escucha y toca el dibujo.", "listen": True, "en": frase(en) if frase else en, "a": pic, "o": [x[1] for x in o], "mudo": True, **ex(en, es)})
    for i, (en, pic, es) in enumerate(V):
        o = [V[(i + k) % len(V)] for k in (2, len(V) - 1)]
        out.append({"q": "¿Cómo se dice en inglés?", "pic": pic, "a": en, "o": [x[0] for x in o], "ol": "en", **ex(en, es)})
    for j in range(0, len(V) - 2, 2):
        t = V[j:j + 3]
        out.append({"t": "match", "q": "Une cada palabra con su dibujo.", "enSide": "L", "p": [[x[0], x[1]] for x in t], "e": ". ".join(f"{x[0]}: {x[2]}" for x in t) + ".", "esay": [y for x in t for y in ([x[0], "en"], [x[2], "es"])]})
    return out
def frase(en, a, o, es, **k):
    """Se oye una frase en inglés y se toca el dibujo."""
    return {"q": "Escucha y toca el dibujo.", "listen": True, "en": en, "a": a, "o": o, "mudo": True, **ex(en, es), **k}
def resp(q, a, o, en, es, **k):
    """Pregunta en español con respuestas en inglés."""
    return {"q": q, "a": a, "o": o, "ol": "en", **ex(en, es), **k}
def sino(en, pic, a, es):
    return {"q": "Escucha. ¿Es verdad?", "listen": True, "en": en, "pic": pic, "a": "Yes" if a else "No", "fixed": ["Yes", "No"], "ol": "en", **ex(en, es)}

nivel("hello-1", "hello", "Hello and goodbye", "👋", carta("Hello!", "👋", [("Hello!", "¡Hola!"), ("Goodbye!", "¡Adiós!"), ("What's your name?", "¿Cómo te llamas?"), ("My name is Carla.", "Me llamo Carla."), ("Thank you!", "¡Gracias!")]),
 [resp("Llegas a clase. ¿Qué dices?", "Hello!", ["Goodbye!", "Thank you!"], "Hello!", "¡Hola!"), resp("Te vas a casa. ¿Qué dices?", "Goodbye!", ["Hello!", "Thank you!"], "Goodbye!", "¡Adiós!"), resp("Te dan un regalo. ¿Qué dices?", "Thank you!", ["Goodbye!", "Hello!"], "Thank you!", "¡Gracias!", pic="🎁"), resp("Te vas a dormir. ¿Qué dices?", "Good night!", ["Good morning!", "Hello!"], "Good night!", "¡Buenas noches!", pic="🌙"), resp("Es por la mañana. ¿Qué dices?", "Good morning!", ["Good night!", "Goodbye!"], "Good morning!", "¡Buenos días!", pic="☀️"),
  resp("Quieres saber su nombre. ¿Qué preguntas?", "What's your name?", ["How are you?", "Goodbye!"], "What's your name?", "¿Cómo te llamas?"), resp("What's your name?", "My name is Adam.", ["Goodbye!", "Good night!"], "My name is Adam.", "Me llamo Adam.", say=[["What's your name?", "en"]]), resp("How are you?", "I'm fine!", ["Goodbye!", "My name is Noa."], "I'm fine!", "¡Estoy bien!", say=[["How are you?", "en"]]), resp("Pides algo con educación. ¿Qué dices?", "Please", ["Goodbye", "Hello"], "Please", "Por favor"),
  frase("Good night!", "🌙", ["☀️", "🎁"], "¡Buenas noches!"), frase("Good morning!", "☀️", ["🌙", "🎁"], "¡Buenos días!"), {"t": "match", "q": "Une lo que significa lo mismo.", "enSide": "L", "p": [["Hello!", "¡Hola!"], ["Goodbye!", "¡Adiós!"], ["Thank you!", "¡Gracias!"]], "e": "Hello, hola. Goodbye, adiós. Thank you, gracias.", "esay": [["Hello!", "en"], ["¡Hola!", "es"], ["Goodbye!", "en"], ["¡Adiós!", "es"], ["Thank you!", "en"], ["¡Gracias!", "es"]]}])
COL = [("red", "🍓", "rojo"), ("blue", "👖", "azul"), ("yellow", "🍌", "amarillo"), ("green", "🐸", "verde"), ("orange", "🥕", "naranja"), ("pink", "🐷", "rosa"), ("white", "☁️", "blanco"), ("purple", "🍇", "morado")]
nivel("hello-2", "hello", "Colours", "🎨", carta("Colours", "🎨", [(a, c) for a, b, c in COL]),
 vocab(COL, frase=lambda x: f"It's {x}.") + [sino("The frog is green.", "🐸", True, "La rana es verde."), sino("The banana is blue.", "🍌", False, "El plátano es azul. ¡No!")])
NUM1 = [("one", "1", "uno"), ("two", "2", "dos"), ("three", "3", "tres"), ("four", "4", "cuatro"), ("five", "5", "cinco")]
NUM2 = [("six", "6", "seis"), ("seven", "7", "siete"), ("eight", "8", "ocho"), ("nine", "9", "nueve"), ("ten", "10", "diez")]
def cuantos(N, cosas):
    out = []
    for i, ((en, n, es), (pic, pl, sing)) in enumerate(zip(N, cosas)):
        o = [N[(i + k) % 5][0] for k in (1, 3)]
        out.append({"q": "How many?", "say": [["How many?", "en"]], "pic": pic * int(n), "a": en, "o": o, "ol": "en", **ex(f"{en} {pl if n != '1' else sing}", es)})
    return out
nivel("hello-3", "hello", "Numbers 1 to 5", "✋", carta("Numbers", "✋", [(a, c) for a, b, c in NUM1]),
 vocab(NUM1) + cuantos(NUM1, [("⭐", "stars", "star"), ("🍎", "apples", "apple"), ("🐱", "cats", "cat"), ("🎈", "balloons", "balloon"), ("🐟", "fish", "fish")]) + [{"t": "order", "q": "Ordena los números.", "a": ["one", "two", "three"], "sep": " ", "ol": "en", **ex("one, two, three", "uno, dos, tres")}, {"t": "order", "q": "Ordena los números.", "a": ["three", "four", "five"], "sep": " ", "ol": "en", **ex("three, four, five", "tres, cuatro, cinco")}])
nivel("hello-4", "hello", "Numbers 6 to 10", "🔟", carta("Numbers", "🔟", [(a, c) for a, b, c in NUM2]),
 vocab(NUM2) + cuantos(NUM2, [("🌸", "flowers", "flower"), ("🐥", "chicks", "chick"), ("🍒", "cherries", "cherry"), ("🎈", "balloons", "balloon"), ("⭐", "stars", "star")]) + [{"t": "order", "q": "Ordena los números.", "a": ["six", "seven", "eight"], "sep": " ", "ol": "en", **ex("six, seven, eight", "seis, siete, ocho")}, {"t": "order", "q": "Ordena los números.", "a": ["eight", "nine", "ten"], "sep": " ", "ol": "en", **ex("eight, nine, ten", "ocho, nueve, diez")}])

FAM = [("mum", "👩", "mamá"), ("dad", "👨", "papá"), ("sister", "👧", "hermana"), ("brother", "👦", "hermano"), ("baby", "👶", "bebé"), ("grandma", "👵", "abuela"), ("grandad", "👴", "abuelo")]
nivel("me-1", "me", "My family", "👨‍👩‍👧", carta("My family", "👨‍👩‍👧", [(a, c) for a, b, c in FAM]), vocab(FAM, frase=lambda x: f"This is my {x}.") + [sino("This is my grandma.", "👵", True, "Esta es mi abuela.")])
FACE = [("eyes", "👀", "ojos"), ("nose", "👃", "nariz"), ("mouth", "👄", "boca"), ("ears", "👂", "orejas"), ("teeth", "🦷", "dientes")]
nivel("me-2", "me", "My face", "👀", carta("My face", "👀", [(a, c) for a, b, c in FACE] + [("hair", "pelo")]), vocab(FACE, frase=lambda x: f"Touch your {x}.") + [resp("¿Con qué hueles?", "nose", ["ears", "eyes"], "nose", "nariz"), resp("¿Con qué ves?", "eyes", ["mouth", "nose"], "eyes", "ojos"), resp("¿Con qué oyes?", "ears", ["teeth", "eyes"], "ears", "orejas"), resp("¿Qué te peinas?", "hair", ["nose", "ears"], "hair", "pelo", pic="💇‍♀️")])
BODY = [("arm", "💪", "brazo"), ("hand", "✋", "mano"), ("leg", "🦵", "pierna"), ("foot", "🦶", "pie")]
nivel("me-3", "me", "My body", "💪", carta("My body", "💪", [("head", "cabeza"), ("arms", "brazos"), ("legs", "piernas"), ("hands", "manos"), ("feet", "pies")]),
 vocab(BODY) + [resp("¿Dónde te pones la gorra?", "head", ["foot", "hand"], "head", "cabeza", pic="🧢"), resp("¿Dónde te pones los zapatos?", "feet", ["hands", "head"], "feet", "pies", pic="👟"), resp("¿Dónde te pones los guantes?", "hands", ["feet", "legs"], "hands", "manos", pic="🧤"), frase("Clap your hands!", "👏", ["🦶", "👀"], "¡Da palmas!"), sino("I have got two hands.", "👐", True, "Tengo dos manos."), sino("I have got five legs.", "🦵", False, "Tengo cinco piernas. ¡No!")])
FEEL = [("happy", "😀", "feliz"), ("sad", "😢", "triste"), ("angry", "😠", "enfadado"), ("tired", "😴", "cansado"), ("scared", "😱", "asustado")]
nivel("me-4", "me", "Happy or sad?", "😀", carta("How are you?", "😀", [("I'm happy.", "Estoy feliz."), ("I'm sad.", "Estoy triste."), ("I'm angry.", "Estoy enfadado."), ("I'm tired.", "Estoy cansado."), ("I'm hungry.", "Tengo hambre.")]), vocab(FEEL, frase=lambda x: f"I'm {x}.") + [resp("Es tu cumpleaños. ¿Cómo estás?", "happy", ["sad", "tired"], "I'm happy.", "Estoy feliz.", pic="🎂"), resp("Quieres comer. ¿Cómo estás?", "hungry", ["tired", "sad"], "I'm hungry.", "Tengo hambre.", pic="🍽️"), resp("Tienes mucho sueño. ¿Cómo estás?", "tired", ["happy", "hungry"], "I'm tired.", "Estoy cansado.", pic="🛏️")])

PET = [("dog", "🐶", "perro"), ("cat", "🐱", "gato"), ("fish", "🐟", "pez"), ("bird", "🐦", "pájaro"), ("rabbit", "🐰", "conejo"), ("mouse", "🐭", "ratón")]
nivel("ani-1", "animals", "Pets", "🐶", carta("Pets", "🐶", [(a, c) for a, b, c in PET]), vocab(PET, frase=lambda x: f"It's a {x}.") + [sino("It's a dog.", "🐱", False, "Es un perro. ¡No, es un gato!"), sino("It's a fish.", "🐟", True, "Es un pez.")])
FARM = [("cow", "🐄", "vaca"), ("pig", "🐷", "cerdo"), ("horse", "🐴", "caballo"), ("sheep", "🐑", "oveja"), ("duck", "🦆", "pato"), ("hen", "🐔", "gallina")]
nivel("ani-2", "animals", "On the farm", "🐄", carta("On the farm", "🐄", [(a, c) for a, b, c in FARM]), vocab(FARM, frase=lambda x: f"I can see a {x}.") + [resp("¿Quién nos da leche?", "cow", ["duck", "pig"], "cow", "vaca"), resp("¿Quién nada y vuela?", "duck", ["horse", "sheep"], "duck", "pato"), sino("The cow says moo.", "🐄", True, "La vaca hace mu.")])

BAG = [("pencil", "✏️", "lápiz"), ("book", "📖", "libro"), ("bag", "🎒", "mochila"), ("scissors", "✂️", "tijeras"), ("ruler", "📏", "regla"), ("pen", "🖊️", "bolígrafo")]
nivel("pla-1", "play", "My school bag", "🎒", carta("My school bag", "🎒", [(a, c) for a, b, c in BAG] + [("rubber", "goma")]), vocab(BAG, frase=lambda x: f"Where is my {x}?" if x == "bag" else f"Look! {x.capitalize()}.") + [resp("¿Con qué borras?", "rubber", ["ruler", "book"], "rubber", "goma"), resp("¿Con qué recortas?", "scissors", ["pencil", "bag"], "scissors", "tijeras"), resp("¿Qué lees?", "book", ["ruler", "pen"], "book", "libro")])
nivel("pla-2", "play", "Stand up, sit down", "🙋‍♀️", carta("Listen and do", "🙋‍♀️", [("Stand up!", "¡Levántate!"), ("Sit down!", "¡Siéntate!"), ("Listen!", "¡Escucha!"), ("Look!", "¡Mira!"), ("Be quiet!", "¡Silencio!")]),
 [frase(*x) for x in [("Stand up!", "🚶‍♀️", ["👂", "👀"], "¡Levántate!"), ("Listen!", "👂", ["👀", "✋"], "¡Escucha!"), ("Look!", "👀", ["👂", "👏"], "¡Mira!"), ("Be quiet!", "🤫", ["👏", "✋"], "¡Silencio!"), ("Hands up!", "🙌", ["👂", "👀"], "¡Manos arriba!"), ("Clap your hands!", "👏", ["🤫", "👂"], "¡Da palmas!"), ("Open your book!", "📖", ["✏️", "🎒"], "¡Abre el libro!"), ("Write your name!", "✏️", ["📖", "✂️"], "¡Escribe tu nombre!"), ("Run!", "🏃‍♀️", ["😴", "🤫"], "¡Corre!")]]
 + [resp("La maestra quiere que te sientes. ¿Qué dice?", "Sit down!", ["Stand up!", "Run!"], "Sit down!", "¡Siéntate!"), resp("La maestra quiere que te levantes. ¿Qué dice?", "Stand up!", ["Sit down!", "Listen!"], "Stand up!", "¡Levántate!"), resp("La maestra quiere silencio. ¿Qué dice?", "Be quiet!", ["Run!", "Look!"], "Be quiet!", "¡Silencio!"),
    {"t": "match", "q": "Une cada orden con su dibujo.", "enSide": "L", "p": [["Listen!", "👂"], ["Look!", "👀"], ["Run!", "🏃‍♀️"]], "e": "Listen: escucha. Look: mira. Run: corre.", "esay": [["Listen!", "en"], ["¡Escucha!", "es"], ["Look!", "en"], ["¡Mira!", "es"], ["Run!", "en"], ["¡Corre!", "es"]]}])
TOY = [("ball", "⚽", "pelota"), ("car", "🚗", "coche"), ("teddy", "🧸", "osito"), ("train", "🚂", "tren"), ("bike", "🚲", "bici"), ("robot", "🤖", "robot")]
nivel("pla-3", "play", "Toys", "🧸", carta("Toys", "🧸", [(a, c) for a, b, c in TOY] + [("doll", "muñeca"), ("kite", "cometa")]), vocab(TOY, frase=lambda x: f"This is my {x}.") + [resp("¿Qué juguete vuela con el viento?", "kite", ["ball", "teddy"], "kite", "cometa"), sino("It's a car.", "🚗", True, "Es un coche."), sino("It's a bike.", "🧸", False, "Es una bici. ¡No, es un osito!")])

FOOD = [("apple", "🍎", "manzana"), ("banana", "🍌", "plátano"), ("milk", "🥛", "leche"), ("bread", "🍞", "pan"), ("cheese", "🧀", "queso"), ("egg", "🥚", "huevo")]
nivel("day-1", "day", "Yummy!", "🍎", carta("Food", "🍎", [(a, c) for a, b, c in FOOD] + [("I like apples.", "Me gustan las manzanas."), ("I don't like milk.", "No me gusta la leche.")]),
 vocab(FOOD, frase=lambda x: {"apple": "I like apples.", "banana": "I like bananas.", "egg": "I like eggs."}.get(x, f"I like {x}.")) + [{"t": "sort", "q": "¿Comida o animal?", "say": "¿Comida o animal?", "ol": "en", "g": [["Food", ["apple", "bread", "cheese", "egg"]], ["Animals", ["dog", "cat", "cow", "duck"]]], "e": "Food: comida. Animals: animales.", "esay": [["Food", "en"], ["comida", "es"], ["Animals", "en"], ["animales", "es"]]},
   {"t": "sort", "q": "¿Fruta o no?", "say": "¿Fruta o no?", "ol": "en", "g": [["Fruit", ["🍎", "🍌", "🍓", "🍐"]], ["Not fruit", ["🍞", "🧀", "🥚", "🥛"]]], "e": "Fruit: fruta.", "esay": [["Fruit", "en"], ["fruta", "es"]]}])
ROPA = [("T-shirt", "👕", "camiseta"), ("shoes", "👞", "zapatos"), ("hat", "👒", "sombrero"), ("coat", "🧥", "abrigo"), ("socks", "🧦", "calcetines"), ("dress", "👗", "vestido")]
nivel("day-2", "day", "Clothes", "👕", carta("Clothes", "👕", [(a, c) for a, b, c in ROPA]), vocab(ROPA, frase=lambda x: f"Put on your {x}.") + [resp("Hace mucho frío. ¿Qué te pones?", "coat", ["dress", "T-shirt"], "coat", "abrigo", pic="❄️"), resp("¿Qué va en los pies?", "socks", ["hat", "coat"], "socks", "calcetines")])
TIEMPO = [("sunny", "☀️", "hace sol"), ("rainy", "🌧️", "llueve"), ("cloudy", "☁️", "está nublado"), ("windy", "🌬️", "hace viento"), ("snowy", "🌨️", "nieva")]
nivel("day-3", "day", "Sunny or rainy?", "🌦️", carta("The weather", "🌦️", [(f"It's {a}.", c[0].upper() + c[1:] + ".") for a, b, c in TIEMPO]), vocab(TIEMPO, frase=lambda x: f"It's {x}.") + [resp("Coges el paraguas. ¿Qué tiempo hace?", "rainy", ["sunny", "windy"], "It's rainy.", "Llueve.", pic="☂️"), resp("Haces un muñeco de nieve. ¿Qué tiempo hace?", "snowy", ["sunny", "cloudy"], "It's snowy.", "Nieva.", pic="⛄"), sino("It's sunny.", "🌧️", False, "Hace sol. ¡No, llueve!")])

def cuento(title, emoji, en, es): return lectura(title, emoji, en, lang="en", es=es)
nivel("sto-1", "stories", "The little dragon", "🐲", cuento("The little dragon", "🐲", "This is Dino. Dino is a little dragon.\nDino is green.\nHe has got a yellow bird and a white cat.\nOne day, the cat is sad. She is hungry.\nDino gives the cat a fish.\nNow the cat is happy!", "Este es Dino. Dino es un dragón pequeño.\nDino es verde.\nTiene un pájaro amarillo y una gata blanca.\nUn día la gata está triste. Tiene hambre.\nDino le da un pez a la gata.\n¡Ahora la gata está feliz!"),
 [resp("¿De qué color es Dino?", "green", ["red", "blue"], "Dino is green.", "Dino es verde."), resp("¿De qué color es el pájaro?", "yellow", ["pink", "white"], "A yellow bird.", "Un pájaro amarillo."), resp("¿De qué color es la gata?", "white", ["green", "orange"], "A white cat.", "Una gata blanca."), frase("Who is Dino?", "🐲", ["🐶", "🐴"], "¿Quién es Dino? El dragón."), frase("Who is hungry?", "🐱", ["🐦", "🐲"], "¿Quién tiene hambre? La gata."), {"q": "¿Qué le da Dino a la gata?", "a": "🐟", "o": ["🍎", "🥛"], "mudo": True, **ex("a fish", "un pez")}, resp("¿Cómo está la gata al principio?", "sad", ["happy", "angry"], "The cat is sad.", "La gata está triste."), resp("¿Cómo está la gata al final?", "happy", ["sad", "tired"], "The cat is happy!", "¡La gata está feliz!"), sino("Dino is big.", "🐲", False, "Dino es grande. ¡No, es pequeño!"), sino("The bird is yellow.", "🐦", True, "El pájaro es amarillo."), {"t": "order", "q": "Ordena el cuento.", "a": ["😢", "🐟", "😀"], "sep": " ", "e": "Primero triste, luego el pez y al final feliz."}])
def corona(k):
    p = {"in": (100, 112), "on": (100, 66), "under": (100, 196)}[k]
    if k == "in": caja = '<path d="M55 80H145V150H55Z" fill="#a8692f" stroke="#5b3a1a" stroke-width="6"/><path d="M55 80l-18-20M145 80l18-20" stroke="#5b3a1a" stroke-width="8"/>'
    else: caja = '<path d="M35 72H165V90H35Z" fill="#a8692f" stroke="#5b3a1a" stroke-width="5"/><path d="M48 90V198M152 90V198" stroke="#5b3a1a" stroke-width="10"/>'
    return f'<svg viewBox="0 0 200 206">{caja}<text x="{p[0]}" y="{p[1] + (22 if k == "in" else 0)}" font-size="48" text-anchor="middle">👑</text></svg>'
DONDE = {"in": ("in the box", "dentro de la caja"), "on": ("on the table", "encima de la mesa"), "under": ("under the table", "debajo de la mesa")}
nivel("sto-2", "stories", "Where is the crown?", "👑", cuento("Where is the crown?", "👑", "The queen is sad. Where is the crown?\nIs it on the table? No!\nIs it under the bed? No!\nIs it in the box? Yes!\nThe crown is in the box.\nThank you, little dragon!", "La reina está triste. ¿Dónde está la corona?\n¿Está encima de la mesa? ¡No!\n¿Está debajo de la cama? ¡No!\n¿Está dentro de la caja? ¡Sí!\nLa corona está en la caja.\n¡Gracias, pequeño dragón!"),
 [{"q": "Where is the crown?", "say": [["Where is the crown?", "en"]], "picSvg": corona(k), "a": DONDE[k][0], "o": [DONDE[x][0] for x in DONDE if x != k], "ol": "en", "wide": True, **ex(*DONDE[k])} for k in DONDE]
 + [{"q": f"The crown is {DONDE[k][0]}.", "say": [["Escucha. ¿Es verdad?", "es"], [f"The crown is {DONDE[k][0]}.", "en"]], "picSvg": corona(v), "a": "Yes" if k == v else "No", "fixed": ["Yes", "No"], "ol": "en", **ex(*DONDE[v])} for k, v in [("in", "in"), ("on", "under"), ("under", "under"), ("in", "on")]]
 + [resp("En el cuento, ¿dónde está la corona?", "in the box", ["on the table", "under the bed"], "The crown is in the box.", "La corona está en la caja.", wide=True), resp("¿Cómo está la reina al principio?", "sad", ["happy", "tired"], "The queen is sad.", "La reina está triste."), {"q": "¿Qué busca la reina?", "a": "👑", "o": ["🔑", "🐱"], "mudo": True, **ex("the crown", "la corona")}, frase("Who helps the queen?", "🐲", ["🐶", "🐴"], "¿Quién ayuda a la reina? El dragón."), resp("¿Qué dice la reina al final?", "Thank you!", ["Goodbye!", "Good night!"], "Thank you!", "¡Gracias!")])


JOB = [("doctor", "👩‍⚕️", "médica"), ("teacher", "👩‍🏫", "maestra"), ("firefighter", "👨‍🚒", "bombero"), ("farmer", "👨‍🌾", "agricultor"), ("cook", "👩‍🍳", "cocinera"), ("police officer", "👮", "policía")]
nivel("job-1", "me", "Jobs", "👩‍🚒", carta("Jobs", "👩‍🚒", [(a, c) for a, b, c in JOB]), vocab(JOB, frase=lambda x: f"My mum is a {x}." if x in ("doctor", "teacher", "cook") else f"This is a {x}.") + [resp("¿Quién te cura?", "doctor", ["farmer", "cook"], "doctor", "médica"), resp("¿Quién apaga el fuego?", "firefighter", ["teacher", "doctor"], "firefighter", "bombero", pic="🔥"), resp("¿Quién hace la comida?", "cook", ["police officer", "farmer"], "cook", "cocinera"), sino("She is a teacher.", "👩‍🏫", True, "Ella es maestra."), sino("He is a doctor.", "👨‍🌾", False, "Él es médico. ¡No, es agricultor!")])
ROOM = [("kitchen", "🍳", "cocina"), ("bathroom", "🛁", "cuarto de baño"), ("bedroom", "🛏️", "dormitorio"), ("living room", "🛋️", "salón"), ("garden", "🌷", "jardín")]
nivel("hou-1", "play", "My house", "🏠", carta("My house", "🏠", [(a, c) for a, b, c in ROOM]), vocab(ROOM, frase=lambda x: f"This is the {x}.") + [resp("¿Dónde duermes?", "bedroom", ["kitchen", "garden"], "bedroom", "dormitorio", pic="😴"), resp("¿Dónde te lavas los dientes?", "bathroom", ["living room", "garden"], "bathroom", "cuarto de baño", pic="🧼"), resp("¿Dónde se hace la comida?", "kitchen", ["bedroom", "bathroom"], "kitchen", "cocina"), frase("Dad is in the kitchen.", "🍳", ["🛁", "🛏️"], "Papá está en la cocina."), frase("The cat is in the garden.", "🌷", ["🛋️", "🛏️"], "La gata está en el jardín."), frase("Mum is in the living room.", "🛋️", ["🍳", "🛁"], "Mamá está en el salón."), sino("This is the bathroom.", "🛏️", False, "Este es el cuarto de baño. ¡No, es el dormitorio!")])
ACT = [("swim", "🏊‍♀️", "nadar"), ("dance", "💃", "bailar"), ("sing", "🎤", "cantar"), ("climb", "🧗‍♀️", "trepar"), ("ride a bike", "🚴‍♀️", "montar en bici"), ("draw", "🖍️", "dibujar")]
nivel("act-1", "play", "I can swim!", "🏊‍♀️", carta("I can…", "🏊‍♀️", [(f"I can {a}.", f"Sé {c}.") for a, b, c in ACT]), vocab(ACT, frase=lambda x: f"I can {x}.") + [resp("¿Qué haces en la piscina?", "swim", ["draw", "sing"], "swim", "nadar"), resp("¿Qué haces con música?", "dance", ["climb", "swim"], "dance", "bailar", pic="🎵"), resp("¿Qué haces con lápices de colores?", "draw", ["ride a bike", "dance"], "draw", "dibujar"), frase("Up!", "⬆️", ["⬇️", "➡️"], "¡Arriba!"), frase("Down!", "⬇️", ["⬆️", "⬅️"], "¡Abajo!"), frase("Left!", "⬅️", ["➡️", "⬆️"], "¡Izquierda!"), frase("Right!", "➡️", ["⬅️", "⬇️"], "¡Derecha!"), sino("I can climb.", "🧗‍♀️", True, "Sé trepar.")])

NOMBRES = {x[1]: x[2] for V in (COL, FAM, FACE, BODY, FEEL, PET, FARM, BAG, TOY, FOOD, ROPA, TIEMPO, JOB, ROOM, ACT) for x in V}
# Los niveles van en el orden en que se dan en el cole, unidad a unidad.
ZONAS = [
 ({"id": "hello", "name": "Hello!", "emoji": "👋", "description": "Saludos, colores, números y cómo estoy."},
  "e1-hello-1 e1-hello-2 e1-hello-3 e1-hello-4 e1-me-4"),
 ({"id": "day", "name": "Toys and food", "emoji": "🧸", "description": "Los juguetes y la comida."},
  "e1-pla-3 e1-day-1"),
 ({"id": "animals", "name": "Animals", "emoji": "🐾", "description": "Mascotas, animales de la granja y un cuento."},
  "e1-ani-1 e1-ani-2 e1-sto-1"),
 ({"id": "me", "name": "Me and my family", "emoji": "👨‍👩‍👧", "description": "La familia, los oficios, la cara y el cuerpo."},
  "e1-me-1 e1-job-1 e1-me-2 e1-me-3"),
 ({"id": "play", "name": "My bag and the weather", "emoji": "🎒", "description": "La mochila, el tiempo, la ropa y dónde están las cosas."},
  "e1-pla-1 e1-day-3 e1-day-2 e1-sto-2"),
 ({"id": "stories", "name": "Be active", "emoji": "🏃‍♀️", "description": "Órdenes, la casa y todo lo que sé hacer."},
  "e1-pla-2 e1-hou-1 e1-act-1"),
]
guarda({"id": "ingles", "name": "La casita inglesa", "short": "Inglés", "emoji": "🇬🇧", "color": "#d1343c", "description": "Escucha, juega y di tus primeras palabras en inglés.", "lang": "en"}, L, ZONAS,
 {**NOMBRES, "🚶‍♀️": "de pie", "🤫": "silencio", "🙌": "manos arriba", "👏": "palmas", "🏃‍♀️": "correr", "🐲": "dragón", "👀": "ojos", "⬆️": "arriba", "⬇️": "abajo", "⬅️": "izquierda", "➡️": "derecha"})
