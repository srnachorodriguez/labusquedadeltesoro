#!/usr/bin/env python3
"""Genera cursos/4/content/islands4/ingles.json (Planeta Inglés, 4º de Primaria).
Basado en los saberes básicos LEX.2.* de la Orden de 30 de mayo de 2023 (Andalucía).
Los id de nivel no deben cambiar nunca (el progreso guardado depende de ellos).
Uso: python tools/authoring/build_ingles4.py
"""
import json, random, pathlib
random.seed(44)
OUT = pathlib.Path(__file__).resolve().parents[2] / 'cursos/4/content/islands4/ingles.json'

def S(en): return {'sayAfter': en, 'sayLang': 'en'}
def mc(q, a, o, e=None, en=None, say=None, **k):
    d = {'q': q, 'a': a, 'o': o}
    if en: d['en'] = en
    if e: d['e'] = e
    if say: d.update(S(say))
    d.update(k); return d
def tf(q, a, e=None, en=None, say=None):
    d = {'t': 'tf', 'q': q, 'a': a}
    if en: d['en'] = en
    if e: d['e'] = e
    if say: d.update(S(say))
    return d
def order(q, words, es=None):
    s = ' '.join(words)
    d = {'t': 'order', 'q': q, 'a': words, 'sep': ' ', 'e': s + (f' = {es}' if es else '')}
    d.update(S(s)); return d

# (id, zona, título, emoji, ficha, [(inglés, español, emoji)], extra)
LEVELS = [
 ('i4-num-1', 'voc1', 'Numbers 20-100', '🔢', 'Las decenas: twenty (20), thirty (30), forty (40), fifty (50), sixty (60), seventy (70), eighty (80), ninety (90), one hundred (100).\n21 = twenty-one, 35 = thirty-five. ¡Ojo! forty se escribe sin u.', [
   ('twenty', 'veinte', '20'), ('thirty', 'treinta', '30'), ('forty', 'cuarenta', '40'), ('fifty', 'cincuenta', '50'), ('sixty', 'sesenta', '60'),
   ('seventy', 'setenta', '70'), ('eighty', 'ochenta', '80'), ('ninety', 'noventa', '90'), ('one hundred', 'cien', '100')], [
   mc('¿Qué número es «thirty-five»?', '35', ['53', '25'], 'Thirty-five = 35.', en='thirty-five', say='thirty-five'),
   mc('¿Cómo se dice 48 en inglés?', 'forty-eight', ['fourteen-eight', 'eighty-four'], '48 = forty-eight.', say='forty-eight'),
   mc('¿Cuánto es «fifty plus fifty»?', 'one hundred', ['fifteen', 'ninety'], '50 + 50 = 100.', en='Fifty plus fifty', say='Fifty plus fifty is one hundred.'),
 ]),
 ('i4-cal-1', 'voc1', 'Months and seasons', '📅', 'Los meses: January, February, March, April, May, June, July, August, September, October, November, December. ¡En inglés llevan mayúscula!\nLas estaciones: spring (primavera), summer (verano), autumn (otoño), winter (invierno).', [
   ('January', 'enero', '❄️'), ('March', 'marzo', '🌱'), ('May', 'mayo', '🌷'), ('July', 'julio', '🏖️'), ('September', 'septiembre', '🎒'), ('December', 'diciembre', '🎄'),
   ('spring', 'primavera', '🌸'), ('summer', 'verano', '☀️'), ('autumn', 'otoño', '🍂'), ('winter', 'invierno', '⛄')], [
   mc('¿Qué mes va después de «April»?', 'May', ['March', 'June'], 'April, May, June…', say='April, May, June.'),
   mc('¿En qué estación es Christmas en España?', 'winter', ['summer', 'spring'], 'Christmas is in winter.', say='Christmas is in winter.'),
   order('Ordena los meses', ['January', 'February', 'March', 'April']),
   mc('¿Qué mes es el Día de Andalucía (28 de febrero)?', 'February', ['January', 'March'], 'Andalusia Day is in February.', say='Andalusia Day is in February.'),
 ]),
 ('i4-cal-2', 'voc1', 'Ordinal numbers and dates', '🎂', 'Los ordinales: first (1st), second (2nd), third (3rd), fourth (4th), fifth (5th), tenth (10th), twentieth (20th).\nLas fechas: My birthday is on the 3rd of May = Mi cumpleaños es el 3 de mayo.', [
   ('first', 'primero', '🥇'), ('second', 'segundo', '🥈'), ('third', 'tercero', '🥉'), ('fourth', 'cuarto', '4th'), ('fifth', 'quinto', '5th'), ('tenth', 'décimo', '10th')], [
   mc('¿Qué significa «My birthday is on the 3rd of May»?', 'Mi cumpleaños es el 3 de mayo.', ['Tengo 3 años en mayo.', 'Mi cumpleaños es en marzo.'], 'Third = tercero; May = mayo.', en='My birthday is on the 3rd of May.', wide=True),
   mc('When is your birthday? (12 de octubre)', "It's on the 12th of October.", ["It's on the 12th of August.", "It's on the 2nd of October."], 'October = octubre.', wide=True, say="It's on the 12th of October."),
   mc('¿Cómo se escribe «1st»?', 'first', ['one', 'firsth'], say='first'),
 ]),
 ('i4-dia-1', 'voc2', 'My daily routine', '⏰', 'La rutina diaria: get up (levantarse), have breakfast (desayunar), brush my teeth (lavarme los dientes), go to school (ir al colegio), have lunch (comer), do my homework (hacer los deberes), have a shower (ducharme), go to bed (acostarme).\nI get up at 8 o\'clock = Me levanto a las 8.', [
   ('get up', 'levantarse', '🛏️'), ('have breakfast', 'desayunar', '🥣'), ('brush my teeth', 'lavarme los dientes', '🪥'), ('go to school', 'ir al colegio', '🏫'),
   ('have lunch', 'comer', '🍽️'), ('do my homework', 'hacer los deberes', '📓'), ('have a shower', 'ducharme', '🚿'), ('go to bed', 'acostarme', '🌙')], [
   order('Ordena la frase: «Me levanto a las siete»', ['I', 'get', 'up', 'at', 'seven.'], 'Me levanto a las siete.'),
   mc('¿Qué haces primero por la mañana?', 'I get up.', ['I go to bed.', 'I have dinner.'], say='I get up.'),
   tf('«I go to bed in the morning.» ¿Es lógico?', False, 'Normalmente: I go to bed at night.', say='I go to bed at night.'),
 ]),
 ('i4-dia-2', 'voc2', 'What time is it?', '🕒', 'Las horas: It\'s three o\'clock (las 3 en punto). It\'s half past three (las 3 y media). It\'s quarter past three (las 3 y cuarto). It\'s quarter to four (las 4 menos cuarto).', [], [
   mc("¿Qué hora es «It's half past two»?", 'las dos y media', ['las dos y cuarto', 'las tres menos cuarto'], en="It's half past two.", say="It's half past two."),
   mc("¿Qué hora es «It's quarter past five»?", 'las cinco y cuarto', ['las cinco y media', 'las seis menos cuarto'], en="It's quarter past five.", say="It's quarter past five."),
   mc("¿Qué hora es «It's quarter to nine»?", 'las nueve menos cuarto', ['las nueve y cuarto', 'las ocho y media'], en="It's quarter to nine.", say="It's quarter to nine."),
   mc("¿Qué hora es «It's seven o'clock»?", 'las siete en punto', ['las siete y media', 'las once'], en="It's seven o'clock.", say="It's seven o'clock."),
   mc('¿Cómo se dice «las diez y media»?', "It's half past ten.", ["It's half to ten.", "It's ten half."], say="It's half past ten.", wide=True),
   mc('¿Cómo se dice «las cuatro y cuarto»?', "It's quarter past four.", ["It's quarter to four.", "It's four quarter."], say="It's quarter past four.", wide=True),
   mc('¿Cómo se dice «las doce en punto»?', "It's twelve o'clock.", ["It's twelve half.", "It's twenty o'clock."], say="It's twelve o'clock.", wide=True),
   mc('¿Qué significa «What time is it?»', '¿Qué hora es?', ['¿Qué tiempo hace?', '¿Cuántos años tienes?'], en='What time is it?', say='What time is it?'),
   mc('¿Qué significa «I have lunch at two o\'clock»?', 'Como a las dos.', ['Desayuno a las dos.', 'Ceno a las dos.'], en="I have lunch at two o'clock.", wide=True),
   mc("¿Qué hora es «It's quarter to twelve»?", 'las doce menos cuarto', ['las doce y cuarto', 'las once y media'], en="It's quarter to twelve.", say="It's quarter to twelve."),
 ]),
 ('i4-cas-1', 'voc3', 'Rooms in the house', '🏠', 'Las partes de la casa: living room (salón), kitchen (cocina), bedroom (dormitorio), bathroom (baño), dining room (comedor), garden (jardín), garage (garaje), stairs (escaleras).', [
   ('living room', 'salón', '🛋️'), ('kitchen', 'cocina', '🍳'), ('bedroom', 'dormitorio', '🛏️'), ('bathroom', 'baño', '🛁'), ('dining room', 'comedor', '🍽️'), ('garden', 'jardín', '🌳'), ('garage', 'garaje', '🚗'), ('stairs', 'escaleras', '🪜')], [
   mc('¿Dónde cocinas?', 'in the kitchen', ['in the garage', 'in the bedroom'], say='I cook in the kitchen.'),
   mc('¿Dónde duermes?', 'in the bedroom', ['in the bathroom', 'in the garden'], say='I sleep in the bedroom.'),
   mc('¿Qué significa «There is a sofa in the living room»?', 'Hay un sofá en el salón.', ['Hay una cama en el salón.', 'El sofá está en la cocina.'], en='There is a sofa in the living room.', wide=True),
 ]),
 ('i4-cas-2', 'voc3', 'Places in town', '🏙️', 'Lugares de la ciudad: library (biblioteca), hospital (hospital), supermarket (supermercado), park (parque), museum (museo), cinema (cine), train station (estación de tren), post office (oficina de correos), bakery (panadería), swimming pool (piscina).', [
   ('library', 'biblioteca', '📚'), ('hospital', 'hospital', '🏥'), ('supermarket', 'supermercado', '🛒'), ('park', 'parque', '🌳'), ('museum', 'museo', '🏛️'),
   ('cinema', 'cine', '🎬'), ('train station', 'estación de tren', '🚉'), ('post office', 'oficina de correos', '📮'), ('bakery', 'panadería', '🥖'), ('swimming pool', 'piscina', '🏊')], [
   mc('¿Dónde compras pan?', 'at the bakery', ['at the library', 'at the hospital'], say='I buy bread at the bakery.'),
   mc('¿Dónde ves una película?', 'at the cinema', ['at the post office', 'at the museum'], say='I watch films at the cinema.'),
   mc('¿Qué significa «Where is the library?»', '¿Dónde está la biblioteca?', ['¿Qué es la biblioteca?', '¿Cuándo abre la biblioteca?'], en='Where is the library?', wide=True, say='Where is the library?'),
   mc('Turn left = …', 'gira a la izquierda', ['gira a la derecha', 'sigue recto'], en='Turn left.', say='Turn left.'),
   mc('Go straight on = …', 'sigue todo recto', ['gira a la izquierda', 'para aquí'], en='Go straight on.', say='Go straight on.'),
 ]),
 ('i4-cas-3', 'voc3', 'Where is it?', '📦', 'Preposiciones de lugar: in (dentro de), on (encima de), under (debajo de), next to (al lado de), between (entre), behind (detrás de), in front of (delante de).\nThe cat is under the table = El gato está debajo de la mesa.', [
   ('in', 'dentro de', '📥'), ('on', 'encima de', '🔝'), ('under', 'debajo de', '⬇️'), ('next to', 'al lado de', '↔️'), ('between', 'entre', '🔀'), ('behind', 'detrás de', '🔙'), ('in front of', 'delante de', '🔜')], [
   mc('«The ball is under the bed.» ¿Dónde está la pelota?', 'debajo de la cama', ['encima de la cama', 'al lado de la cama'], en='The ball is under the bed.', say='The ball is under the bed.'),
   mc('«The book is on the desk.» ¿Dónde está el libro?', 'encima del escritorio', ['debajo del escritorio', 'detrás del escritorio'], en='The book is on the desk.', say='The book is on the desk.'),
   mc('¿Cómo se dice «El perro está detrás del árbol»?', 'The dog is behind the tree.', ['The dog is in the tree.', 'The dog is on the tree.'], wide=True, say='The dog is behind the tree.'),
 ]),
 ('i4-gen-1', 'voc4', 'Jobs', '👩‍🚀', 'Profesiones: doctor (médico/a), teacher (maestro/a), firefighter (bombero/a), police officer (policía), farmer (granjero/a), cook (cocinero/a), vet (veterinario/a), pilot (piloto), astronaut (astronauta), scientist (científico/a).\nShe is a doctor. She works in a hospital.', [
   ('doctor', 'médico', '👩‍⚕️'), ('teacher', 'maestra', '👩‍🏫'), ('firefighter', 'bombero', '👨‍🚒'), ('police officer', 'policía', '👮'), ('farmer', 'granjero', '👩‍🌾'),
   ('cook', 'cocinero', '👨‍🍳'), ('vet', 'veterinaria', '🐶'), ('pilot', 'piloto', '👨‍✈️'), ('astronaut', 'astronauta', '🧑‍🚀'), ('scientist', 'científica', '👩‍🔬')], [
   mc('¿Quién trabaja en un hospital?', 'a doctor', ['a farmer', 'a pilot'], say='A doctor works in a hospital.'),
   mc('¿Quién cuida a los animales enfermos?', 'a vet', ['a cook', 'a teacher'], say='A vet helps sick animals.'),
   mc('¿Quién viaja al espacio?', 'an astronaut', ['a firefighter', 'a farmer'], say='An astronaut travels to space.'),
   mc('¿Qué significa «What do you want to be?»', '¿Qué quieres ser de mayor?', ['¿Qué quieres comer?', '¿Dónde quieres ir?'], en='What do you want to be?', wide=True),
 ]),
 ('i4-gen-2', 'voc4', 'Feelings', '😊', 'Las emociones: happy (feliz), sad (triste), angry (enfadado), scared (asustado), tired (cansado), hungry (hambriento), thirsty (sediento), bored (aburrido), excited (emocionado), surprised (sorprendido).\nHow are you? — I\'m tired.', [
   ('happy', 'feliz', '😊'), ('sad', 'triste', '😢'), ('angry', 'enfadado', '😠'), ('scared', 'asustado', '😱'), ('tired', 'cansado', '😴'),
   ('hungry', 'hambriento', '🤤'), ('thirsty', 'sediento', '🥤'), ('bored', 'aburrido', '🥱'), ('excited', 'emocionado', '🤩'), ('surprised', 'sorprendido', '😮')], [
   mc('Quieres agua. You are…', 'thirsty', ['hungry', 'angry'], say="I'm thirsty."),
   mc('Quieres dormir. You are…', 'tired', ['excited', 'happy'], say="I'm tired."),
   mc('¿Qué significa «How are you?»', '¿Cómo estás?', ['¿Quién eres?', '¿Cuántos años tienes?'], en='How are you?', say='How are you?'),
 ]),
 ('i4-gen-3', 'voc4', 'Describing people', '🧑‍🦱', 'Describir personas: tall (alto), short (bajo), young (joven), old (mayor), long hair (pelo largo), short hair (pelo corto), curly hair (pelo rizado), straight hair (pelo liso), blue eyes (ojos azules), glasses (gafas).\nShe has got long curly hair. He is tall.', [
   ('tall', 'alto', '🦒'), ('short', 'bajo', '🐭'), ('young', 'joven', '👶'), ('old', 'mayor', '👴'), ('curly hair', 'pelo rizado', '👩‍🦱'), ('straight hair', 'pelo liso', '👱‍♀️'), ('glasses', 'gafas', '👓'), ('blue eyes', 'ojos azules', '🔵')], [
   mc('¿Qué significa «She has got long curly hair»?', 'Ella tiene el pelo largo y rizado.', ['Ella tiene el pelo corto y liso.', 'Él tiene el pelo largo.'], en='She has got long curly hair.', wide=True),
   mc('¿Cómo se dice «Él lleva gafas»?', 'He wears glasses.', ['He has glasses eyes.', 'She wears glasses.'], wide=True, say='He wears glasses.'),
   order('Ordena: «Mi abuela es mayor y simpática»', ['My', 'grandma', 'is', 'old', 'and', 'kind.']),
 ]),
 ('i4-sal-1', 'voc5', 'Healthy food', '🥗', 'Comida: vegetables (verduras), fruit (fruta), fish (pescado), meat (carne), bread (pan), rice (arroz), eggs (huevos), milk (leche), water (agua), sweets (chucherías), chips (patatas fritas).\nHealthy (sano) / unhealthy (poco sano).', [
   ('vegetables', 'verduras', '🥦'), ('fruit', 'fruta', '🍎'), ('fish', 'pescado', '🐟'), ('meat', 'carne', '🥩'), ('bread', 'pan', '🍞'),
   ('rice', 'arroz', '🍚'), ('eggs', 'huevos', '🥚'), ('milk', 'leche', '🥛'), ('sweets', 'chucherías', '🍬'), ('chips', 'patatas fritas', '🍟')], [
   mc('¿Qué es más sano?', 'fruit', ['sweets', 'chips'], 'Fruit is healthy.', say='Fruit is healthy.'),
   tf('«Drinking water is healthy.» ¿Verdadero o falso?', True, 'Beber agua es sano.', en='Drinking water is healthy.'),
   mc('¿Qué significa «I like fish but I don\'t like meat»?', 'Me gusta el pescado pero no la carne.', ['Me gusta la carne pero no el pescado.', 'No me gusta nada.'], en="I like fish but I don't like meat.", wide=True),
   mc('Gazpacho is a cold…', 'soup', ['cake', 'drink of milk'], 'Gazpacho is a cold soup from Andalusia.', say='Gazpacho is a cold soup from Andalusia.'),
 ]),
 ('i4-sal-2', 'voc5', 'Sports and hobbies', '⚽', 'Deportes y aficiones: play football (jugar al fútbol), play basketball (baloncesto), play tennis (tenis), swim (nadar), ride a bike (montar en bici), skate (patinar), dance (bailar), sing (cantar), read (leer), paint (pintar).\nI can swim. I can\'t skate. I like dancing.', [
   ('play football', 'jugar al fútbol', '⚽'), ('play basketball', 'jugar al baloncesto', '🏀'), ('play tennis', 'jugar al tenis', '🎾'), ('swim', 'nadar', '🏊'), ('ride a bike', 'montar en bici', '🚲'),
   ('skate', 'patinar', '🛼'), ('dance', 'bailar', '💃'), ('sing', 'cantar', '🎤'), ('read', 'leer', '📖'), ('paint', 'pintar', '🎨')], [
   mc("¿Qué significa «I can't swim»?", 'No sé nadar.', ['Sé nadar.', 'Me gusta nadar.'], en="I can't swim.", say="I can't swim."),
   mc('¿Cómo se dice «Me gusta bailar»?', 'I like dancing.', ['I can dance.', "I don't like dancing."], say='I like dancing.'),
   mc('Can you ride a bike? (Sí)', 'Yes, I can.', ['Yes, I do.', 'No, I can\'t.'], say='Yes, I can.'),
 ]),
 ('i4-tie-1', 'voc6', 'Weather and clothes', '🌦️', 'El tiempo: It\'s sunny (soleado), rainy (lluvioso), windy (ventoso), cloudy (nublado), snowy (nevado), hot (calor), cold (frío).\nRopa: coat (abrigo), scarf (bufanda), gloves (guantes), boots (botas), shorts (pantalón corto), sunglasses (gafas de sol), umbrella (paraguas).', [
   ('sunny', 'soleado', '☀️'), ('rainy', 'lluvioso', '🌧️'), ('windy', 'ventoso', '💨'), ('cloudy', 'nublado', '☁️'), ('snowy', 'nevado', '🌨️'),
   ('coat', 'abrigo', '🧥'), ('scarf', 'bufanda', '🧣'), ('gloves', 'guantes', '🧤'), ('boots', 'botas', '🥾'), ('umbrella', 'paraguas', '☂️')], [
   mc("It's rainy. What do you need?", 'an umbrella', ['sunglasses', 'shorts'], say="It's rainy. I need an umbrella."),
   mc("It's cold and snowy. What do you wear?", 'a coat and gloves', ['shorts and a T-shirt', 'a swimsuit'], wide=True, say='I wear a coat and gloves.'),
   mc("¿Qué significa «What's the weather like?»", '¿Qué tiempo hace?', ['¿Qué hora es?', '¿Qué ropa llevas?'], en="What's the weather like?", wide=True, say="What's the weather like?"),
 ]),
 ('i4-tie-2', 'voc6', 'Save the planet', '♻️', 'Cuidar el planeta: recycle (reciclar), save water (ahorrar agua), turn off the lights (apagar las luces), plant trees (plantar árboles), walk (ir andando), reuse (reutilizar), pick up litter (recoger basura).\nWe must recycle = Debemos reciclar.', [
   ('recycle', 'reciclar', '♻️'), ('save water', 'ahorrar agua', '💧'), ('turn off the lights', 'apagar las luces', '💡'), ('plant trees', 'plantar árboles', '🌳'), ('walk', 'ir andando', '🚶'), ('pick up litter', 'recoger basura', '🗑️')], [
   mc('¿Qué significa «Turn off the tap!»?', '¡Cierra el grifo!', ['¡Abre la ventana!', '¡Enciende la luz!'], en='Turn off the tap!', say='Turn off the tap!'),
   tf('«We must throw rubbish in the sea.» ¿Es una buena idea?', False, 'Never! Debemos reciclar.', en='We must throw rubbish in the sea.'),
   order('Ordena: «Debemos ahorrar agua»', ['We', 'must', 'save', 'water.']),
 ]),
 ('i4-esp-1', 'voc6', 'Space words', '🚀', 'El espacio: planet (planeta), star (estrella), moon (luna), Sun (Sol), Earth (Tierra), rocket (cohete), astronaut (astronauta), spaceship (nave espacial), alien (extraterrestre), telescope (telescopio), comet (cometa).', [
   ('planet', 'planeta', '🪐'), ('star', 'estrella', '⭐'), ('moon', 'luna', '🌙'), ('Sun', 'Sol', '☀️'), ('Earth', 'Tierra', '🌍'),
   ('rocket', 'cohete', '🚀'), ('astronaut', 'astronauta', '🧑‍🚀'), ('alien', 'extraterrestre', '👽'), ('telescope', 'telescopio', '🔭'), ('comet', 'cometa', '☄️')], [
   mc('¿Qué significa «The Earth goes round the Sun»?', 'La Tierra gira alrededor del Sol.', ['El Sol gira alrededor de la Tierra.', 'La Luna es una estrella.'], en='The Earth goes round the Sun.', wide=True, say='The Earth goes round the Sun.'),
   mc('Mars is the red…', 'planet', ['star', 'moon'], say='Mars is the red planet.'),
   mc('We look at the stars with a…', 'telescope', ['rocket', 'umbrella'], say='We look at the stars with a telescope.'),
 ]),
]

PHRASES = [
 ('i4-gra-1', 'gra', 'He plays, she watches', '🎮', 'Presente simple: I play, you play, we play, they play… pero con he, she, it se añade -s: he plays, she watches, it goes.\nNegativa: I don\'t play / He doesn\'t play.\nPregunta: Do you play? / Does she play?', [
   mc('Completa: «She ___ tennis on Mondays.»', 'plays', ['play', 'playing'], 'Con she se añade -s: plays.', say='She plays tennis on Mondays.'),
   mc('Completa: «My dad ___ to work by bus.»', 'goes', ['go', 'gos'], 'Go → goes.', say='My dad goes to work by bus.'),
   mc('Completa: «They ___ football every day.»', 'play', ['plays', 'playes'], 'Con they no se añade -s.', say='They play football every day.'),
   mc("Completa: «He ___ like spiders.»", "doesn't", ["don't", 'not'], "Con he: doesn't.", say="He doesn't like spiders."),
   mc('Completa: «___ you like pizza?»', 'Do', ['Does', 'Are'], say='Do you like pizza?'),
   mc('Completa: «___ your sister read comics?»', 'Does', ['Do', 'Is'], say='Does your sister read comics?'),
   mc('Completa: «My cat ___ milk.»', 'drinks', ['drink', 'drinking'], say='My cat drinks milk.'),
   order('Ordena la frase', ['She', 'watches', 'TV', 'after', 'school.']),
   order('Ordena la frase', ['I', "don't", 'eat', 'meat.']),
   mc("Completa: «We ___ to the beach in summer.»", 'go', ['goes', 'going'], say='We go to the beach in summer.'),
 ]),
 ('i4-gra-2', 'gra', 'There is / there are', '🏞️', 'There is + una cosa: There is a park (hay un parque).\nThere are + varias: There are two schools (hay dos colegios).\nPregunta: Is there a cinema? Are there any shops?\nNegativa: There isn\'t a zoo. There aren\'t any trees.', [
   mc('Completa: «There ___ a cat in the garden.»', 'is', ['are', 'am'], 'Un gato: there is.', say='There is a cat in the garden.'),
   mc('Completa: «There ___ three planets in the picture.»', 'are', ['is', 'be'], 'Varios: there are.', say='There are three planets in the picture.'),
   mc('Completa: «___ there a library in your town?»', 'Is', ['Are', 'Do'], say='Is there a library in your town?'),
   mc('Completa: «There ___ any trees in the desert.»', "aren't", ["isn't", "don't"], say="There aren't any trees in the desert."),
   mc('¿Qué significa «There are eight planets»?', 'Hay ocho planetas.', ['Son las ocho.', 'Ocho planetas son grandes.'], en='There are eight planets.', say='There are eight planets.'),
   mc('Completa: «There ___ a big castle in my town.»', 'is', ['are', 'have'], say='There is a big castle in my town.'),
   mc('How many legs are there on a spider?', 'There are eight.', ['There is eight.', 'There are six.'], say='There are eight.'),
   order('Ordena la frase', ['There', 'is', 'a', 'rocket', 'on', 'the', 'Moon.']),
   order('Ordena la frase', ['Are', 'there', 'any', 'stars?']),
   mc("Completa: «There ___ a zoo in my village.»", "isn't", ["aren't", "don't"], say="There isn't a zoo in my village."),
 ]),
 ('i4-gra-3', 'gra', 'Have got and can', '🦸', 'Have got = tener: I have got a brother. She has got a dog.\nNegativa: I haven\'t got a cat. He hasn\'t got a bike.\nCan = saber/poder: I can swim. Birds can fly. Fish can\'t walk.\nPregunta: Have you got…? Can you…?', [
   mc('Completa: «She ___ got two sisters.»', 'has', ['have', 'is'], 'Con she: has got.', say='She has got two sisters.'),
   mc('Completa: «I ___ got a pet.»', 'have', ['has', 'am'], say='I have got a pet.'),
   mc("Completa: «He ___ got a bike.» (negativa)", "hasn't", ["haven't", "isn't"], say="He hasn't got a bike."),
   mc('Completa: «Birds ___ fly.»', 'can', ["can't", 'has'], say='Birds can fly.'),
   mc('Completa: «Fish ___ walk.»', "can't", ['can', 'have'], say="Fish can't walk."),
   mc('Have you got a brother? (Sí)', 'Yes, I have.', ['Yes, I can.', 'Yes, I am.'], say='Yes, I have.'),
   mc('Can a penguin fly?', "No, it can't.", ['Yes, it can.', "No, it hasn't."], 'Los pingüinos no vuelan, pero nadan muy bien.', say="No, it can't."),
   order('Ordena la frase', ['My', 'robot', 'can', 'talk.']),
   order('Ordena la frase', ['Have', 'you', 'got', 'a', 'telescope?']),
   mc('¿Qué significa «An astronaut can float in space»?', 'Un astronauta puede flotar en el espacio.', ['Un astronauta tiene un espacio.', 'Un astronauta no puede flotar.'], en='An astronaut can float in space.', wide=True),
 ]),
 ('i4-gra-4', 'gra', 'Questions', '❓', 'Para preguntar: What? (¿qué?), Where? (¿dónde?), When? (¿cuándo?), Who? (¿quién?), How many? (¿cuántos?), How old? (¿cuántos años?), What time? (¿a qué hora?).\nWhere do you live? — I live in Málaga.', [
   mc('¿Qué palabra pregunta por un lugar?', 'Where', ['When', 'Who']),
   mc('¿Qué palabra pregunta por una persona?', 'Who', ['What', 'Where']),
   mc('Where do you live?', 'I live in Granada.', ["I'm nine.", 'At five o\'clock.'], say='I live in Granada.'),
   mc('How old are you?', "I'm nine years old.", ['I live in Jaén.', 'I like pizza.'], say="I'm nine years old."),
   mc('What time do you get up?', 'At eight o\'clock.', ['In Córdoba.', 'My mum.'], say="I get up at eight o'clock."),
   mc('How many brothers have you got?', "I've got two.", ["I'm two.", "It's two o'clock."], say="I've got two brothers."),
   mc('Who is your best friend?', 'My best friend is Lucía.', ['It is Monday.', 'I am happy.'], wide=True, say='My best friend is Lucía.'),
   mc('When is your birthday?', "It's in June.", ["It's in Seville.", "It's my dog."], say="My birthday is in June."),
   mc('What is your favourite subject?', 'Science!', ['Six!', 'Yesterday!'], say='My favourite subject is science.'),
   order('Ordena la pregunta', ['Where', 'is', 'the', 'museum?']),
 ]),
]

READINGS = [
 ('i4-red-1', 'Nova the robot', '🤖',
  "Nova is a small robot. She lives on a spaceship with Captain Leo. Every day Nova gets up at seven o'clock. She cleans the spaceship and checks the engines. Nova can talk, but she can't swim. In the afternoon, she plays chess with Leo. Nova loves the stars. At night, she looks at the planets with her telescope.",
  'Nova es un pequeño robot. Vive en una nave espacial con el capitán Leo. Cada día Nova se levanta a las siete. Limpia la nave y revisa los motores. Nova sabe hablar, pero no sabe nadar. Por la tarde juega al ajedrez con Leo. A Nova le encantan las estrellas. Por la noche mira los planetas con su telescopio.',
  [mc('¿Dónde vive Nova?', 'en una nave espacial', ['en un colegio', 'en una casa de campo'], 'She lives on a spaceship.'),
   mc('¿A qué hora se levanta?', 'a las siete', ['a las ocho', 'a las nueve'], "At seven o'clock."),
   mc('¿Qué no sabe hacer Nova?', 'nadar', ['hablar', 'jugar al ajedrez'], "She can't swim."),
   mc('¿Con quién juega al ajedrez?', 'con el capitán Leo', ['con un extraterrestre', 'con su madre'], wide=True),
   mc('¿Qué usa para mirar los planetas?', '🔭', ['🚲', '☂️'], 'Her telescope.'),
   tf('A Nova le encantan las estrellas.', True, 'Nova loves the stars.')]),
 ('i4-red-2', 'A day in Seville', '🏰',
  "Hi! My name is Carmen and I live in Seville. Seville is a big city in the south of Spain. There is a beautiful river, the Guadalquivir. On Saturdays I go to the park with my family. We have lunch at my grandma's house. She cooks gazpacho in summer. In April there is a big fair with music and dancing. I love my city!",
  'Hola, me llamo Carmen y vivo en Sevilla. Sevilla es una gran ciudad del sur de España. Hay un río precioso, el Guadalquivir. Los sábados voy al parque con mi familia. Comemos en casa de mi abuela. Ella cocina gazpacho en verano. En abril hay una gran feria con música y baile. ¡Me encanta mi ciudad!',
  [mc('¿Dónde vive Carmen?', 'en Sevilla', ['en Londres', 'en Málaga']),
   mc('¿Cómo se llama el río?', 'Guadalquivir', ['Thames', 'Genil']),
   mc('¿Qué hace los sábados?', 'va al parque con su familia', ['va al colegio', 'juega al tenis'], wide=True),
   mc('¿Qué cocina su abuela en verano?', 'gazpacho', ['paella', 'pizza']),
   mc('¿Cuándo es la feria?', 'en abril', ['en diciembre', 'en agosto']),
   tf('Sevilla está en el norte de España.', False, 'In the south of Spain.')]),
 ('i4-red-3', 'Tom goes to London', '🇬🇧',
  "Tom is ten years old. He lives in Málaga, but his cousin Emma lives in London. In December Tom visits Emma. It's cold and rainy, so he wears a coat, a scarf and gloves. They go on a red double-decker bus and they see Big Ben. In the afternoon they drink hot chocolate in a café. Tom thinks London is fantastic, but he misses the sun!",
  'Tom tiene diez años. Vive en Málaga, pero su prima Emma vive en Londres. En diciembre Tom visita a Emma. Hace frío y llueve, así que lleva abrigo, bufanda y guantes. Suben a un autobús rojo de dos pisos y ven el Big Ben. Por la tarde toman chocolate caliente en una cafetería. A Tom Londres le parece fantástico, ¡pero echa de menos el sol!',
  [mc('¿Cuántos años tiene Tom?', '10', ['9', '12']),
   mc('¿Dónde vive Emma?', 'en Londres', ['en Málaga', 'en Madrid']),
   mc('¿Qué tiempo hace en Londres?', 'frío y lluvia', ['sol y calor', 'nieve y viento'], wide=True),
   mc('¿Qué ropa lleva Tom?', '🧥🧣🧤', ['🩳👕🕶️', '👙🩴👒']),
   mc('¿Qué beben por la tarde?', 'chocolate caliente', ['té frío', 'zumo de naranja']),
   mc('¿Qué echa de menos Tom?', 'el sol', ['la nieve', 'el autobús'])]),
 ('i4-red-4', 'Save our planet', '🌍',
  "Our planet is in danger, but we can help! At school, we recycle paper, plastic and glass. At home, I turn off the lights when I leave a room, and I have a short shower to save water. On Sundays my family and I walk or ride our bikes. We don't use the car. Last month our class planted ten trees in the park. Small actions make a big difference!",
  'Nuestro planeta está en peligro, ¡pero podemos ayudar! En el colegio reciclamos papel, plástico y vidrio. En casa apago las luces cuando salgo de una habitación y me doy una ducha corta para ahorrar agua. Los domingos mi familia y yo vamos andando o en bici. No usamos el coche. El mes pasado nuestra clase plantó diez árboles en el parque. ¡Las pequeñas acciones marcan una gran diferencia!',
  [mc('¿Qué reciclan en el colegio?', 'papel, plástico y vidrio', ['ropa y zapatos', 'comida'], wide=True),
   mc('¿Qué hace al salir de una habitación?', 'apaga las luces', ['abre la ventana', 'enciende la tele'], wide=True),
   mc('¿Por qué se da una ducha corta?', 'para ahorrar agua', ['porque tiene prisa', 'porque el agua está fría'], wide=True),
   mc('¿Cómo van los domingos?', 'andando o en bici', ['en coche', 'en avión']),
   mc('¿Cuántos árboles plantó la clase?', 'diez', ['dos', 'cien']),
   tf('La familia usa el coche los domingos.', False, "We don't use the car.")]),
]

ZONES = [
 {'id': 'voc1', 'name': 'Cráter de los Números y las Fechas', 'emoji': '📅', 'description': 'Numbers, months, seasons and dates.'},
 {'id': 'voc2', 'name': 'Reloj de la Rutina', 'emoji': '⏰', 'description': 'Daily routines and telling the time.'},
 {'id': 'voc3', 'name': 'Ciudad Galáctica', 'emoji': '🏙️', 'description': 'My house, my town and prepositions.'},
 {'id': 'voc4', 'name': 'Estación de las Personas', 'emoji': '🧑‍🚀', 'description': 'Jobs, feelings and describing people.'},
 {'id': 'voc5', 'name': 'Jardín Saludable', 'emoji': '🥗', 'description': 'Healthy food, sports and hobbies.'},
 {'id': 'voc6', 'name': 'Mirador del Cielo', 'emoji': '🌦️', 'description': 'Weather, clothes, the planet and space.'},
 {'id': 'gra', 'name': 'Taller de Frases', 'emoji': '🛠️', 'description': 'Present simple, there is/are, have got, can and questions.'},
 {'id': 'red', 'name': 'Biblioteca Estelar', 'emoji': '📚', 'description': 'Short stories in English.'},
]

def vocab_items(words):
    items = []
    for en, es, emo in words:
        others = [w for w in words if w[0] != en]
        d = random.sample(others, min(2, len(others)))
        visual = not emo.isascii() and not any(c.isdigit() for c in emo)
        if visual:
            items.append({'q': 'Escucha y elige', 'en': en, 'listen': True, 'a': emo, 'o': [x[2] for x in d], 'e': f'{en} = {es} {emo}'})
        items.append({'q': '¿Qué significa?', 'en': en, 'show': en, 'a': es, 'o': [x[1] for x in d], 'e': f'{en} significa «{es.rstrip(".")}».'})
        it = {'q': f'¿Cómo se dice «{es}» en inglés?', 'a': en, 'o': [x[0] for x in d], 'e': f'«{es}» en inglés es «{en.rstrip(".")}».', 'sayAfter': en, 'sayLang': 'en'}
        if visual: it['pic'] = emo
        items.append(it)
    for k in range(2):
        sample = random.sample(words, min(4, len(words)))
        items.append({'t': 'match', 'q': 'Une cada palabra con su pareja', 'enSide': 'L', 'p': [[w[0], w[1]] for w in sample], 'e': ', '.join(f'{w[0]} = {w[1]}' for w in sample)})
    return items

levels = []
for lid, zone, title, emoji, ficha, words, extra in LEVELS:
    items = (vocab_items(words) if words else []) + extra
    levels.append({'id': lid, 'zone': zone, 'title': title, 'emoji': emoji, 'count': 10,
                   'reading': {'kind': 'ficha', 'title': title, 'emoji': '📘', 'text': ficha}, 'items': items})
for lid, zone, title, emoji, ficha, items in PHRASES:
    levels.append({'id': lid, 'zone': zone, 'title': title, 'emoji': emoji, 'count': 10,
                   'reading': {'kind': 'ficha', 'title': title, 'emoji': '📘', 'text': ficha}, 'items': items})
for lid, title, emoji, text, es, items in READINGS:
    levels.append({'id': lid, 'zone': 'red', 'title': title, 'emoji': emoji, 'count': len(items),
                   'reading': {'kind': 'lectura', 'lang': 'en', 'title': title, 'emoji': emoji, 'text': text, 'es': es}, 'items': items})

data = {'id': 'ingles', 'name': 'Planeta Inglés', 'short': 'Inglés', 'emoji': '🇬🇧', 'color': '#8e44ad',
        'description': 'Vocabulary, phrases, grammar and stories in English for 4º. ¡Escucha y repite!',
        'lang': 'en', 'zones': ZONES, 'levels': levels}
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print(f'{OUT.name}: {len(levels)} niveles, {sum(len(l["items"]) for l in levels)} preguntas')
