#!/usr/bin/env python3
"""Genera www/content/islands/ingles.json a partir de listas de vocabulario.

Herramienta de autoría: la app solo lee el JSON resultante. Para añadir vocabulario,
edita LEVELS y ejecuta:  python3 tools/authoring/build_ingles.py
Los id de nivel no deben cambiar nunca (el progreso guardado depende de ellos).
"""
import json, random, pathlib

random.seed(7)
OUT = pathlib.Path(__file__).resolve().parents[2] / 'www/content/islands/ingles.json'

# (id, zona, título, emoji, ficha, [(inglés, español, emoji)], items_extra)
LEVELS = [
 ('ing-col-1', 'voc1', 'Colours', '🎨', 'Los colores en inglés: red (rojo), blue (azul), yellow (amarillo), green (verde), orange (naranja), pink (rosa), purple (morado), black (negro), white (blanco), brown (marrón).', [
   ('red', 'rojo', '🔴'), ('blue', 'azul', '🔵'), ('yellow', 'amarillo', '🟡'), ('green', 'verde', '🟢'), ('orange', 'naranja', '🟠'),
   ('pink', 'rosa', '🩷'), ('purple', 'morado', '🟣'), ('black', 'negro', '⚫'), ('white', 'blanco', '⚪'), ('brown', 'marrón', '🟤')], [
   {'q': '¿De qué color es el sol?', 'en': 'The sun is…', 'a': 'yellow', 'o': ['blue', 'black'], 'pic': '☀️', 'e': 'The sun is yellow: el sol es amarillo.', 'sayAfter': 'The sun is yellow.', 'sayLang': 'en'},
   {'q': '¿De qué color es la hierba?', 'en': 'The grass is…', 'a': 'green', 'o': ['red', 'pink'], 'pic': '🌿', 'e': 'The grass is green.', 'sayAfter': 'The grass is green.', 'sayLang': 'en'},
   {'q': '¿De qué color es el mar?', 'en': 'The sea is…', 'a': 'blue', 'o': ['brown', 'orange'], 'pic': '🌊', 'e': 'The sea is blue.', 'sayAfter': 'The sea is blue.', 'sayLang': 'en'},
   {'q': '¿De qué color es una fresa?', 'en': 'A strawberry is…', 'a': 'red', 'o': ['purple', 'white'], 'pic': '🍓', 'e': 'A strawberry is red.', 'sayAfter': 'A strawberry is red.', 'sayLang': 'en'},
 ]),
 ('ing-num-1', 'voc1', 'Numbers 1-10', '🔢', 'Los números: one (1), two (2), three (3), four (4), five (5), six (6), seven (7), eight (8), nine (9), ten (10).', [
   ('one', 'uno', '1️⃣'), ('two', 'dos', '2️⃣'), ('three', 'tres', '3️⃣'), ('four', 'cuatro', '4️⃣'), ('five', 'cinco', '5️⃣'),
   ('six', 'seis', '6️⃣'), ('seven', 'siete', '7️⃣'), ('eight', 'ocho', '8️⃣'), ('nine', 'nueve', '9️⃣'), ('ten', 'diez', '🔟')], [
   {'q': '¿Cuánto es «two plus three»?', 'en': 'Two plus three', 'a': 'five', 'o': ['four', 'six'], 'e': 'Two plus three is five: 2 + 3 = 5.', 'sayAfter': 'Two plus three is five.', 'sayLang': 'en'},
   {'q': '¿Cuánto es «five plus five»?', 'en': 'Five plus five', 'a': 'ten', 'o': ['nine', 'eight'], 'e': '5 + 5 = 10: ten.', 'sayAfter': 'Five plus five is ten.', 'sayLang': 'en'},
   {'q': '¿Cuántas patas tiene un perro?', 'en': 'How many legs?', 'a': 'four', 'o': ['two', 'six'], 'pic': '🐕', 'e': 'A dog has four legs.', 'sayAfter': 'A dog has four legs.', 'sayLang': 'en'},
   {'t': 'order', 'q': 'Ordena los números en inglés', 'a': ['one', 'two', 'three', 'four'], 'sep': ', ', 'e': 'One, two, three, four.', 'sayAfter': 'One, two, three, four.', 'sayLang': 'en'},
 ]),
 ('ing-num-2', 'voc1', 'Numbers 11-20', '🎯', 'Del 11 al 20: eleven, twelve, thirteen, fourteen, fifteen, sixteen, seventeen, eighteen, nineteen, twenty.\nFíjate: muchos terminan en -teen.', [
   ('eleven', 'once', '11'), ('twelve', 'doce', '12'), ('thirteen', 'trece', '13'), ('fourteen', 'catorce', '14'), ('fifteen', 'quince', '15'),
   ('sixteen', 'dieciséis', '16'), ('seventeen', 'diecisiete', '17'), ('eighteen', 'dieciocho', '18'), ('nineteen', 'diecinueve', '19'), ('twenty', 'veinte', '20')], [
   {'q': '¿Cuánto es «ten plus ten»?', 'en': 'Ten plus ten', 'a': 'twenty', 'o': ['twelve', 'eleven'], 'e': '10 + 10 = 20: twenty.', 'sayAfter': 'Ten plus ten is twenty.', 'sayLang': 'en'},
   {'q': 'How old are you? Tengo 7 años:', 'en': 'How old are you?', 'a': "I'm seven.", 'o': ["I'm seventeen.", "I'm eleven."], 'wide': True, 'e': "I'm seven = tengo siete años.", 'sayAfter': "I'm seven.", 'sayLang': 'en'},
 ]),
 ('ing-ani-1', 'voc2', 'Pets and farm animals', '🐶', 'Mascotas y animales de granja: dog (perro), cat (gato), fish (pez), bird (pájaro), rabbit (conejo), cow (vaca), horse (caballo), pig (cerdo), sheep (oveja), duck (pato), hen (gallina).', [
   ('dog', 'perro', '🐶'), ('cat', 'gato', '🐱'), ('fish', 'pez', '🐟'), ('bird', 'pájaro', '🐦'), ('rabbit', 'conejo', '🐰'),
   ('cow', 'vaca', '🐄'), ('horse', 'caballo', '🐴'), ('pig', 'cerdo', '🐷'), ('sheep', 'oveja', '🐑'), ('duck', 'pato', '🦆'), ('hen', 'gallina', '🐔')], [
   {'q': '¿Qué animal dice «moo»?', 'en': 'Moo!', 'a': 'cow', 'o': ['dog', 'duck'], 'e': 'The cow says moo.', 'sayAfter': 'The cow says moo.', 'sayLang': 'en'},
   {'q': '¿Qué animal dice «woof»?', 'en': 'Woof woof!', 'a': 'dog', 'o': ['cat', 'pig'], 'e': 'The dog says woof.', 'sayAfter': 'The dog says woof.', 'sayLang': 'en'},
   {'q': '¿Qué animal dice «quack»?', 'en': 'Quack quack!', 'a': 'duck', 'o': ['horse', 'sheep'], 'e': 'The duck says quack.', 'sayAfter': 'The duck says quack.', 'sayLang': 'en'},
   {'q': '¿Qué animal dice «miaow»?', 'en': 'Miaow!', 'a': 'cat', 'o': ['cow', 'hen'], 'e': 'The cat says miaow.', 'sayAfter': 'The cat says miaow.', 'sayLang': 'en'},
 ]),
 ('ing-ani-2', 'voc2', 'Wild animals', '🦁', 'Animales salvajes: lion (león), elephant (elefante), monkey (mono), giraffe (jirafa), tiger (tigre), snake (serpiente), bear (oso), crocodile (cocodrilo), dolphin (delfín), shark (tiburón), parrot (loro).', [
   ('lion', 'león', '🦁'), ('elephant', 'elefante', '🐘'), ('monkey', 'mono', '🐒'), ('giraffe', 'jirafa', '🦒'), ('tiger', 'tigre', '🐯'),
   ('snake', 'serpiente', '🐍'), ('bear', 'oso', '🐻'), ('crocodile', 'cocodrilo', '🐊'), ('dolphin', 'delfín', '🐬'), ('shark', 'tiburón', '🦈'), ('parrot', 'loro', '🦜')], [
   {'q': '¿Qué animal es muy grande y tiene trompa?', 'en': 'It is big and grey.', 'a': 'elephant', 'o': ['monkey', 'snake'], 'e': 'The elephant is big and grey.', 'sayAfter': 'The elephant is big and grey.', 'sayLang': 'en'},
   {'q': '¿Qué animal tiene el cuello muy largo?', 'en': 'It has got a long neck.', 'a': 'giraffe', 'o': ['bear', 'shark'], 'e': 'The giraffe has got a long neck.', 'sayAfter': 'The giraffe has got a long neck.', 'sayLang': 'en'},
   {'t': 'tf', 'q': '¿Verdadero o falso? «A fish can fly.»', 'en': 'A fish can fly.', 'a': False, 'e': "False! A fish can swim: un pez sabe nadar.", 'sayAfter': 'A fish can swim.', 'sayLang': 'en'},
   {'t': 'tf', 'q': '¿Verdadero o falso? «A bird can fly.»', 'en': 'A bird can fly.', 'a': True, 'e': 'True! Un pájaro sabe volar.', 'sayAfter': 'A bird can fly.', 'sayLang': 'en'},
   {'t': 'tf', 'q': '¿Verdadero o falso? «A monkey can climb.»', 'en': 'A monkey can climb.', 'a': True, 'e': 'True! Un mono sabe trepar.', 'sayAfter': 'A monkey can climb.', 'sayLang': 'en'},
 ]),
 ('ing-fam-1', 'voc3', 'My family', '👨‍👩‍👧‍👦', 'La familia: mum (mamá), dad (papá), brother (hermano), sister (hermana), grandma (abuela), grandpa (abuelo), baby (bebé), family (familia).\nThis is my mum = Esta es mi mamá.', [
   ('mum', 'mamá', '👩'), ('dad', 'papá', '👨'), ('brother', 'hermano', '👦'), ('sister', 'hermana', '👧'), ('grandma', 'abuela', '👵'),
   ('grandpa', 'abuelo', '👴'), ('baby', 'bebé', '👶'), ('family', 'familia', '👪')], [
   {'q': '¿Qué significa «This is my sister»?', 'en': 'This is my sister.', 'a': 'Esta es mi hermana.', 'o': ['Este es mi hermano.', 'Esta es mi abuela.'], 'wide': True, 'e': 'Sister = hermana.'},
   {'q': '¿Qué significa «I love my grandpa»?', 'en': 'I love my grandpa.', 'a': 'Quiero a mi abuelo.', 'o': ['Quiero a mi perro.', 'Veo a mi papá.'], 'wide': True, 'e': 'Grandpa = abuelo.'},
   {'t': 'order', 'q': 'Ordena la frase: «Este es mi papá»', 'a': ['This', 'is', 'my', 'dad.'], 'sep': ' ', 'e': 'This is my dad.', 'sayAfter': 'This is my dad.', 'sayLang': 'en'},
 ]),
 ('ing-bod-1', 'voc3', 'My body', '🖐️', 'El cuerpo: head (cabeza), eyes (ojos), ears (orejas), nose (nariz), mouth (boca), hair (pelo), hands (manos), arms (brazos), legs (piernas), feet (pies).\nTouch your nose! = ¡Tócate la nariz!', [
   ('head', 'cabeza', '🗣️'), ('eyes', 'ojos', '👀'), ('ears', 'orejas', '👂'), ('nose', 'nariz', '👃'), ('mouth', 'boca', '👄'),
   ('hair', 'pelo', '💇'), ('hands', 'manos', '🙌'), ('legs', 'piernas', '🦵'), ('feet', 'pies', '🦶'), ('teeth', 'dientes', '🦷')], [
   {'q': '¿Con qué ves? I see with my…', 'en': 'I see with my…', 'a': 'eyes', 'o': ['ears', 'feet'], 'e': 'I see with my eyes.', 'sayAfter': 'I see with my eyes.', 'sayLang': 'en'},
   {'q': '¿Con qué oyes? I hear with my…', 'en': 'I hear with my…', 'a': 'ears', 'o': ['nose', 'hands'], 'e': 'I hear with my ears.', 'sayAfter': 'I hear with my ears.', 'sayLang': 'en'},
   {'q': '¿Qué significa «Touch your head»?', 'en': 'Touch your head!', 'a': 'Tócate la cabeza', 'o': ['Mueve los pies', 'Abre la boca'], 'wide': True, 'e': 'Touch = toca, head = cabeza.'},
 ]),
 ('ing-sch-1', 'voc4', 'At school', '🎒', 'El colegio: pencil (lápiz), pen (bolígrafo), rubber (goma), book (libro), bag (mochila), ruler (regla), chair (silla), desk (pupitre), teacher (maestro/a), crayon (cera).', [
   ('pencil', 'lápiz', '✏️'), ('pen', 'bolígrafo', '🖊️'), ('rubber', 'goma', '🧽'), ('book', 'libro', '📕'), ('bag', 'mochila', '🎒'),
   ('ruler', 'regla', '📏'), ('chair', 'silla', '🪑'), ('scissors', 'tijeras', '✂️'), ('teacher', 'maestro', '🧑‍🏫'), ('crayon', 'cera', '🖍️')], [
   {'q': '¿Qué significa «Open your book»?', 'en': 'Open your book.', 'a': 'Abre tu libro', 'o': ['Cierra la puerta', 'Coge tu lápiz'], 'wide': True, 'e': 'Open = abre, book = libro.'},
   {'q': '¿Qué significa «Sit down, please»?', 'en': 'Sit down, please.', 'a': 'Siéntate, por favor', 'o': ['Levántate', 'Escucha'], 'wide': True, 'e': 'Sit down = siéntate.'},
   {'q': '¿Qué significa «Stand up»?', 'en': 'Stand up!', 'a': 'Levántate', 'o': ['Siéntate', 'Corre'], 'e': 'Stand up = levántate.'},
   {'q': '¿Qué significa «Be quiet»?', 'en': 'Be quiet, please.', 'a': 'Silencio, por favor', 'o': ['Canta', 'Pinta'], 'wide': True, 'e': 'Be quiet = guarda silencio.'},
 ]),
 ('ing-foo-1', 'voc4', 'Food and drinks', '🍕', 'Comida y bebida: apple (manzana), banana (plátano), orange (naranja), bread (pan), milk (leche), water (agua), cheese (queso), egg (huevo), chicken (pollo), ice cream (helado), pizza.\nI like apples = Me gustan las manzanas.', [
   ('apple', 'manzana', '🍎'), ('banana', 'plátano', '🍌'), ('bread', 'pan', '🍞'), ('milk', 'leche', '🥛'), ('water', 'agua', '💧'),
   ('cheese', 'queso', '🧀'), ('egg', 'huevo', '🥚'), ('chicken', 'pollo', '🍗'), ('ice cream', 'helado', '🍦'), ('carrot', 'zanahoria', '🥕'), ('strawberry', 'fresa', '🍓')], [
   {'q': '¿Qué significa «I like pizza»?', 'en': 'I like pizza.', 'a': 'Me gusta la pizza', 'o': ['No me gusta la pizza', 'Quiero agua'], 'wide': True, 'e': 'I like = me gusta.'},
   {'q': '¿Qué significa «I don\'t like milk»?', 'en': "I don't like milk.", 'a': 'No me gusta la leche', 'o': ['Me gusta la leche', 'Bebo agua'], 'wide': True, 'e': "I don't like = no me gusta."},
   {'q': '¿Qué es más sano? «Healthy food»', 'en': 'Healthy food', 'a': 'apple', 'o': ['sweets', 'crisps'], 'e': 'An apple is healthy: sana.', 'sayAfter': 'An apple is healthy.', 'sayLang': 'en'},
   {'t': 'order', 'q': 'Ordena: «Me gustan los plátanos»', 'a': ['I', 'like', 'bananas.'], 'sep': ' ', 'e': 'I like bananas.', 'sayAfter': 'I like bananas.', 'sayLang': 'en'},
 ]),
 ('ing-clo-1', 'voc5', 'Clothes', '👕', 'La ropa: T-shirt (camiseta), trousers (pantalones), skirt (falda), dress (vestido), shoes (zapatos), socks (calcetines), hat (sombrero), coat (abrigo), jumper (jersey), cap (gorra).', [
   ('T-shirt', 'camiseta', '👕'), ('trousers', 'pantalones', '👖'), ('skirt', 'falda', '🩳'), ('dress', 'vestido', '👗'), ('shoes', 'zapatos', '👟'),
   ('socks', 'calcetines', '🧦'), ('hat', 'sombrero', '🎩'), ('coat', 'abrigo', '🧥'), ('cap', 'gorra', '🧢'), ('gloves', 'guantes', '🧤'), ('scarf', 'bufanda', '🧣')], [
   {'q': '¿Qué te pones cuando hace frío? It\'s cold!', 'en': "It's cold! Put on your…", 'a': 'coat', 'o': ['cap', 'T-shirt'], 'e': "It's cold: put on your coat.", 'sayAfter': 'Put on your coat.', 'sayLang': 'en'},
   {'q': '¿Qué significa «a red dress»?', 'en': 'a red dress', 'a': 'un vestido rojo', 'o': ['un sombrero rojo', 'un vestido azul'], 'wide': True, 'e': 'En inglés el color va delante: red dress = vestido rojo.'},
   {'q': '¿Cómo se dice «zapatos azules»?', 'a': 'blue shoes', 'o': ['shoes blue', 'blue socks'], 'e': 'El color va delante: blue shoes.', 'sayAfter': 'blue shoes', 'sayLang': 'en'},
 ]),
 ('ing-wea-1', 'voc5', 'The weather', '🌦️', 'El tiempo: sunny (soleado), rainy (lluvioso), cloudy (nublado), windy (ventoso), snowy (nevado), hot (calor), cold (frío).\nWhat\'s the weather like? = ¿Qué tiempo hace?\nIt\'s sunny = Hace sol.', [
   ('sunny', 'soleado', '☀️'), ('rainy', 'lluvioso', '🌧️'), ('cloudy', 'nublado', '☁️'), ('windy', 'ventoso', '🌬️'), ('snowy', 'nevado', '❄️'),
   ('hot', 'calor', '🥵'), ('cold', 'frío', '🥶'), ('rainbow', 'arcoíris', '🌈'), ('storm', 'tormenta', '⛈️')], [
   {'q': '¿Qué significa «It\'s raining»?', 'en': "It's raining.", 'a': 'Está lloviendo', 'o': ['Hace sol', 'Está nevando'], 'wide': True, 'e': "Rain = lluvia. It's raining = está lloviendo."},
   {'q': "What's the weather like?", 'en': "What's the weather like?", 'pic': '☀️', 'a': "It's sunny.", 'o': ["It's snowy.", "It's rainy."], 'wide': True, 'e': "It's sunny: hace sol.", 'sayAfter': "It's sunny.", 'sayLang': 'en'},
   {'q': "What's the weather like?", 'en': "What's the weather like?", 'pic': '❄️', 'a': "It's snowy.", 'o': ["It's hot.", "It's sunny."], 'wide': True, 'e': "It's snowy: está nevando.", 'sayAfter': "It's snowy.", 'sayLang': 'en'},
 ]),
 ('ing-day-1', 'voc5', 'Days of the week', '📅', 'Los días: Monday (lunes), Tuesday (martes), Wednesday (miércoles), Thursday (jueves), Friday (viernes), Saturday (sábado), Sunday (domingo).\n¡En inglés los días se escriben con mayúscula!', [
   ('Monday', 'lunes', ''), ('Tuesday', 'martes', ''), ('Wednesday', 'miércoles', ''), ('Thursday', 'jueves', ''),
   ('Friday', 'viernes', ''), ('Saturday', 'sábado', ''), ('Sunday', 'domingo', '')], [
   {'t': 'order', 'q': 'Ordena los días en inglés', 'a': ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], 'sep': ', ', 'e': 'Monday, Tuesday, Wednesday, Thursday.', 'sayAfter': 'Monday, Tuesday, Wednesday, Thursday.', 'sayLang': 'en'},
   {'q': '¿Qué día va después de Friday?', 'en': 'After Friday comes…', 'a': 'Saturday', 'o': ['Monday', 'Thursday'], 'e': 'Friday, Saturday, Sunday.', 'sayAfter': 'Saturday', 'sayLang': 'en'},
   {'q': '¿Cuáles son los días del fin de semana?', 'en': 'The weekend', 'a': 'Saturday and Sunday', 'o': ['Monday and Tuesday', 'Friday and Monday'], 'wide': True, 'e': 'The weekend: Saturday and Sunday.', 'sayAfter': 'Saturday and Sunday', 'sayLang': 'en'},
   {'t': 'tf', 'q': 'En inglés, los días de la semana se escriben con mayúscula.', 'a': True, 'e': 'Sí: Monday, Tuesday…'},
 ]),
 ('ing-toy-1', 'voc4', 'Toys and my house', '🧸', 'Juguetes: ball (pelota), doll (muñeca), kite (cometa), teddy bear (osito), car (coche), train (tren), robot.\nLa casa: house (casa), bedroom (dormitorio), kitchen (cocina), bathroom (baño), garden (jardín).', [
   ('ball', 'pelota', '⚽'), ('doll', 'muñeca', '🪆'), ('kite', 'cometa', '🪁'), ('teddy bear', 'osito de peluche', '🧸'), ('car', 'coche', '🚗'),
   ('train', 'tren', '🚂'), ('house', 'casa', '🏠'), ('kitchen', 'cocina', '🍳'), ('bathroom', 'baño', '🛁'), ('bed', 'cama', '🛏️'), ('garden', 'jardín', '🌷')], [
   {'q': '¿Dónde cocinamos? We cook in the…', 'en': 'We cook in the…', 'a': 'kitchen', 'o': ['bedroom', 'garden'], 'e': 'We cook in the kitchen.', 'sayAfter': 'We cook in the kitchen.', 'sayLang': 'en'},
   {'q': '¿Dónde dormimos? We sleep in the…', 'en': 'We sleep in the…', 'a': 'bedroom', 'o': ['kitchen', 'bathroom'], 'e': 'We sleep in the bedroom.', 'sayAfter': 'We sleep in the bedroom.', 'sayLang': 'en'},
   {'q': '¿Qué significa «Where is the ball?»', 'en': 'Where is the ball?', 'a': '¿Dónde está la pelota?', 'o': ['¿De qué color es la pelota?', '¿Tienes una pelota?'], 'wide': True, 'e': 'Where = dónde.'},
 ]),
]

PHRASES = [
 ('ing-hel-1', 'fra', 'Hello! Greetings', '👋', 'Saludos: Hello! / Hi! (¡Hola!), Goodbye! / Bye! (¡Adiós!), Good morning (Buenos días), Good night (Buenas noches), Please (Por favor), Thank you (Gracias).\nWhat\'s your name? – My name is Aitana.\nHow are you? – I\'m fine, thank you.', [
   {'q': '¿Cómo se saluda en inglés?', 'a': 'Hello!', 'o': ['Goodbye!', 'Thank you!'], 'e': 'Hello = hola.', 'sayAfter': 'Hello!', 'sayLang': 'en'},
   {'q': '¿Cómo se dice «adiós»?', 'a': 'Goodbye!', 'o': ['Hello!', 'Please!'], 'e': 'Goodbye = adiós.', 'sayAfter': 'Goodbye!', 'sayLang': 'en'},
   {'q': '¿Cómo se dice «gracias»?', 'a': 'Thank you', 'o': ['Please', 'Sorry'], 'e': 'Thank you = gracias.', 'sayAfter': 'Thank you', 'sayLang': 'en'},
   {'q': '¿Cómo se dice «por favor»?', 'a': 'Please', 'o': ['Thank you', 'Hello'], 'e': 'Please = por favor.', 'sayAfter': 'Please', 'sayLang': 'en'},
   {'q': '¿Cómo se dice «buenos días»?', 'a': 'Good morning', 'o': ['Good night', 'Goodbye'], 'e': 'Good morning = buenos días.', 'sayAfter': 'Good morning', 'sayLang': 'en'},
   {'q': '¿Cómo se dice «buenas noches»?', 'a': 'Good night', 'o': ['Good morning', 'Good afternoon'], 'e': 'Good night = buenas noches.', 'sayAfter': 'Good night', 'sayLang': 'en'},
   {'q': 'Te preguntan «What\'s your name?». ¿Qué respondes?', 'en': "What's your name?", 'a': 'My name is Aitana.', 'o': ["I'm seven.", "I'm fine."], 'wide': True, 'e': "What's your name? = ¿Cómo te llamas?", 'sayAfter': 'My name is Aitana.', 'sayLang': 'en'},
   {'q': 'Te preguntan «How are you?». ¿Qué respondes?', 'en': 'How are you?', 'a': "I'm fine, thank you.", 'o': ['My name is Tom.', "I'm eight."], 'wide': True, 'e': 'How are you? = ¿Cómo estás?', 'sayAfter': "I'm fine, thank you.", 'sayLang': 'en'},
   {'q': 'Te preguntan «How old are you?». ¿Qué respondes?', 'en': 'How old are you?', 'a': "I'm eight.", 'o': ['My name is Lola.', "I'm fine."], 'wide': True, 'e': 'How old are you? = ¿Cuántos años tienes?', 'sayAfter': "I'm eight.", 'sayLang': 'en'},
   {'q': 'Te preguntan «Where are you from?». ¿Qué respondes?', 'en': 'Where are you from?', 'a': "I'm from Spain.", 'o': ["I'm seven.", 'I like pizza.'], 'wide': True, 'e': 'Where are you from? = ¿De dónde eres?', 'sayAfter': "I'm from Spain.", 'sayLang': 'en'},
   {'t': 'order', 'q': 'Ordena la frase: «Me llamo Tom»', 'a': ['My', 'name', 'is', 'Tom.'], 'sep': ' ', 'e': 'My name is Tom.', 'sayAfter': 'My name is Tom.', 'sayLang': 'en'},
   {'t': 'order', 'q': 'Ordena la pregunta: «¿Cómo estás?»', 'a': ['How', 'are', 'you?'], 'sep': ' ', 'e': 'How are you?', 'sayAfter': 'How are you?', 'sayLang': 'en'},
   {'t': 'order', 'q': 'Ordena la frase: «Tengo siete años»', 'a': ["I'm", 'seven', 'years', 'old.'], 'sep': ' ', 'e': "I'm seven years old.", 'sayAfter': "I'm seven years old.", 'sayLang': 'en'},
   {'t': 'match', 'q': 'Une cada saludo con su significado', 'enSide': 'L', 'p': [['Hello', 'Hola'], ['Goodbye', 'Adiós'], ['Thank you', 'Gracias'], ['Please', 'Por favor']], 'e': 'Las palabras mágicas en inglés.'},
 ]),
 ('ing-hel-2', 'fra', 'Feelings', '😊', 'Sentimientos: happy (contento), sad (triste), angry (enfadado), tired (cansado), hungry (con hambre), scared (asustado).\nI\'m happy = Estoy contento.\nAre you OK? = ¿Estás bien?', [
   {'q': '¿Cómo se siente?', 'pic': '😀', 'en': 'How do you feel?', 'a': 'happy', 'o': ['sad', 'angry'], 'e': 'Happy = contento.', 'sayAfter': "I'm happy.", 'sayLang': 'en'},
   {'q': '¿Cómo se siente?', 'pic': '😢', 'en': 'How do you feel?', 'a': 'sad', 'o': ['happy', 'hungry'], 'e': 'Sad = triste.', 'sayAfter': "I'm sad.", 'sayLang': 'en'},
   {'q': '¿Cómo se siente?', 'pic': '😠', 'en': 'How do you feel?', 'a': 'angry', 'o': ['tired', 'happy'], 'e': 'Angry = enfadado.', 'sayAfter': "I'm angry.", 'sayLang': 'en'},
   {'q': '¿Cómo se siente?', 'pic': '😴', 'en': 'How do you feel?', 'a': 'tired', 'o': ['scared', 'happy'], 'e': 'Tired = cansado.', 'sayAfter': "I'm tired.", 'sayLang': 'en'},
   {'q': '¿Cómo se siente?', 'pic': '😱', 'en': 'How do you feel?', 'a': 'scared', 'o': ['sad', 'hungry'], 'e': 'Scared = asustado.', 'sayAfter': "I'm scared.", 'sayLang': 'en'},
   {'q': '¿Cómo se siente?', 'pic': '🤤', 'en': 'How do you feel?', 'a': 'hungry', 'o': ['angry', 'tired'], 'e': 'Hungry = con hambre.', 'sayAfter': "I'm hungry.", 'sayLang': 'en'},
   {'q': '¿Qué significa «I\'m happy»?', 'en': "I'm happy.", 'a': 'Estoy contento', 'o': ['Estoy cansado', 'Tengo hambre'], 'wide': True, 'e': "I'm happy = estoy contento."},
   {'q': '¿Qué significa «Are you OK?»', 'en': 'Are you OK?', 'a': '¿Estás bien?', 'o': ['¿Cómo te llamas?', '¿Dónde vives?'], 'wide': True, 'e': 'Are you OK? = ¿Estás bien?'},
   {'t': 'match', 'q': 'Une cada sentimiento', 'enSide': 'L', 'p': [['happy', '😀'], ['sad', '😢'], ['tired', '😴'], ['angry', '😠']], 'e': 'Happy, sad, tired, angry.'},
   {'t': 'tf', 'q': '«Tired» significa «cansado».', 'en': 'tired', 'a': True, 'e': 'Sí: tired = cansado.'},
 ]),
 ('ing-can-1', 'fra', 'I can… / I have got…', '💪', 'I can = sé / puedo: I can swim (sé nadar), I can jump (sé saltar), I can run (sé correr), I can sing (sé cantar).\nI have got = tengo: I have got a dog (tengo un perro).', [
   {'q': '¿Qué significa «I can swim»?', 'en': 'I can swim.', 'a': 'Sé nadar', 'o': ['Sé saltar', 'Sé cantar'], 'pic': '🏊', 'e': 'Swim = nadar.'},
   {'q': '¿Qué significa «I can jump»?', 'en': 'I can jump.', 'a': 'Sé saltar', 'o': ['Sé correr', 'Sé bailar'], 'e': 'Jump = saltar.'},
   {'q': '¿Qué significa «I can dance»?', 'en': 'I can dance.', 'a': 'Sé bailar', 'o': ['Sé leer', 'Sé volar'], 'pic': '💃', 'e': 'Dance = bailar.'},
   {'q': '¿Qué significa «I can\'t fly»?', 'en': "I can't fly.", 'a': 'No sé volar', 'o': ['Sé volar', 'Sé nadar'], 'e': "Can't = no puedo, no sé."},
   {'q': '¿Qué significa «I have got a cat»?', 'en': 'I have got a cat.', 'a': 'Tengo un gato', 'o': ['Quiero un gato', 'Veo un gato'], 'wide': True, 'e': 'I have got = tengo.'},
   {'q': '¿Cómo se dice «sé correr»?', 'a': 'I can run.', 'o': ['I can read.', 'I have got a run.'], 'e': 'Run = correr.', 'sayAfter': 'I can run.', 'sayLang': 'en'},
   {'q': '¿Cómo se dice «tengo una pelota»?', 'a': 'I have got a ball.', 'o': ['I can ball.', 'I like a ball.'], 'wide': True, 'e': 'I have got a ball.', 'sayAfter': 'I have got a ball.', 'sayLang': 'en'},
   {'t': 'order', 'q': 'Ordena: «Sé cantar»', 'a': ['I', 'can', 'sing.'], 'sep': ' ', 'e': 'I can sing.', 'sayAfter': 'I can sing.', 'sayLang': 'en'},
   {'t': 'order', 'q': 'Ordena: «Tengo un perro»', 'a': ['I', 'have', 'got', 'a', 'dog.'], 'sep': ' ', 'e': 'I have got a dog.', 'sayAfter': 'I have got a dog.', 'sayLang': 'en'},
   {'t': 'match', 'q': 'Une cada acción', 'enSide': 'L', 'p': [['swim', 'nadar'], ['run', 'correr'], ['sing', 'cantar'], ['read', 'leer']], 'e': 'Verbos de acción en inglés.'},
 ]),
]

READINGS = [
 ('ing-red-1', 'Meet Tom', '👦', "Hello! My name is Tom. I'm seven years old. I'm from London. I have got a sister. Her name is Lucy. I have got a dog. His name is Max. Max is brown and white. I like pizza and apples. I can swim and I can ride a bike.",
  '¡Hola! Me llamo Tom. Tengo siete años. Soy de Londres. Tengo una hermana. Se llama Lucy. Tengo un perro. Se llama Max. Max es marrón y blanco. Me gustan la pizza y las manzanas. Sé nadar y sé montar en bici.', [
   {'q': '¿Cuántos años tiene Tom?', 'a': 'siete', 'o': ['ocho', 'diez'], 'e': "I'm seven years old."},
   {'q': '¿De dónde es Tom?', 'a': 'de Londres', 'o': ['de Sevilla', 'de Nueva York'], 'e': "I'm from London."},
   {'q': '¿Cómo se llama su hermana?', 'a': 'Lucy', 'o': ['Max', 'Lola'], 'e': 'Her name is Lucy.'},
   {'q': '¿Qué animal tiene Tom?', 'a': '🐶', 'o': ['🐱', '🐟'], 'e': 'I have got a dog.'},
   {'q': '¿De qué color es Max?', 'a': 'marrón y blanco', 'o': ['negro', 'gris y negro'], 'wide': True, 'e': 'Max is brown and white.'},
   {'q': '¿Qué le gusta comer a Tom?', 'a': 'pizza y manzanas', 'o': ['pescado y arroz', 'helado y queso'], 'wide': True, 'e': 'I like pizza and apples.'},
   {'t': 'tf', 'q': 'Tom sabe nadar.', 'a': True, 'e': 'I can swim.'},
 ]),
 ('ing-red-2', 'My school bag', '🎒', "This is my school bag. It is blue. In my bag I have got a red pencil case. In my pencil case there are three pencils, a rubber and a ruler. I have got two books: an English book and a maths book. I have got an apple for break time. Yummy!",
  'Esta es mi mochila. Es azul. En mi mochila tengo un estuche rojo. En mi estuche hay tres lápices, una goma y una regla. Tengo dos libros: un libro de inglés y uno de mates. Tengo una manzana para el recreo. ¡Qué rica!', [
   {'q': '¿De qué color es la mochila?', 'a': 'azul', 'o': ['roja', 'verde'], 'e': 'It is blue.'},
   {'q': '¿De qué color es el estuche?', 'a': 'rojo', 'o': ['azul', 'amarillo'], 'e': 'A red pencil case.'},
   {'t': 'num', 'q': '¿Cuántos lápices hay en el estuche?', 'a': 3, 'e': 'There are three pencils.'},
   {'q': '¿Qué libros lleva?', 'a': 'inglés y mates', 'o': ['lengua y música', 'ciencias y plástica'], 'wide': True, 'e': 'An English book and a maths book.'},
   {'q': '¿Qué lleva para el recreo?', 'a': '🍎', 'o': ['🍌', '🍪'], 'e': 'An apple for break time.'},
   {'t': 'tf', 'q': 'En el estuche hay una regla.', 'a': True, 'e': 'A rubber and a ruler.'},
 ]),
 ('ing-red-3', 'The pirate parrot', '🦜', "Captain Rosie has got a parrot. The parrot is green, red and yellow. Its name is Coco. Coco can talk! Every morning Coco says: Good morning, Captain! Coco likes bananas and nuts. Coco can't swim, but it can fly very high. Captain Rosie and Coco are best friends.",
  'La capitana Rosie tiene un loro. El loro es verde, rojo y amarillo. Se llama Coco. ¡Coco sabe hablar! Cada mañana Coco dice: ¡Buenos días, capitana! A Coco le gustan los plátanos y las nueces. Coco no sabe nadar, pero sabe volar muy alto. La capitana Rosie y Coco son mejores amigos.', [
   {'q': '¿Qué animal tiene la capitana Rosie?', 'a': '🦜', 'o': ['🐒', '🐙'], 'e': 'Captain Rosie has got a parrot.'},
   {'q': '¿Cómo se llama el loro?', 'a': 'Coco', 'o': ['Rosie', 'Max'], 'e': 'Its name is Coco.'},
   {'q': '¿Qué dice Coco cada mañana?', 'a': 'Good morning, Captain!', 'o': ['Good night!', 'Goodbye, Captain!'], 'wide': True, 'e': 'Every morning Coco says: Good morning, Captain!', 'sayAfter': 'Good morning, Captain!', 'sayLang': 'en'},
   {'q': '¿Qué le gusta comer a Coco?', 'a': 'plátanos y nueces', 'o': ['pescado', 'pizza'], 'wide': True, 'e': 'Coco likes bananas and nuts.'},
   {'q': '¿Qué NO sabe hacer Coco?', 'a': 'nadar', 'o': ['volar', 'hablar'], 'e': "Coco can't swim."},
   {'t': 'tf', 'q': 'Rosie y Coco son mejores amigos.', 'a': True, 'e': 'They are best friends.'},
 ]),
 ('ing-red-4', 'A sunny day at the beach', '🏖️', "Today is Saturday. It's sunny and hot. Anna and her family go to the beach. Anna wears a yellow hat and blue sunglasses. Her brother Sam plays with a red ball. Mum reads a book and Dad swims in the sea. They eat sandwiches and drink lots of water. What a happy day!",
  'Hoy es sábado. Hace sol y calor. Anna y su familia van a la playa. Anna lleva un sombrero amarillo y gafas de sol azules. Su hermano Sam juega con una pelota roja. Mamá lee un libro y papá nada en el mar. Comen bocadillos y beben mucha agua. ¡Qué día tan feliz!', [
   {'q': '¿Qué día es?', 'a': 'sábado', 'o': ['lunes', 'domingo'], 'e': 'Today is Saturday.'},
   {'q': '¿Qué tiempo hace?', 'a': 'sol y calor', 'o': ['lluvia y frío', 'nieve'], 'wide': True, 'e': "It's sunny and hot."},
   {'q': '¿De qué color es el sombrero de Anna?', 'a': 'amarillo', 'o': ['azul', 'rojo'], 'e': 'A yellow hat.'},
   {'q': '¿Con qué juega Sam?', 'a': 'con una pelota roja', 'o': ['con una cometa', 'con un barco'], 'wide': True, 'e': 'Sam plays with a red ball.'},
   {'q': '¿Qué hace papá?', 'a': 'nada en el mar', 'o': ['lee un libro', 'duerme'], 'wide': True, 'e': 'Dad swims in the sea.'},
   {'q': '¿Qué beben?', 'a': '💧', 'o': ['🥤', '🥛'], 'e': 'They drink lots of water.'},
 ]),
]

ZONES = [
 {'id': 'voc1', 'name': 'Puerto de los Colores y Números', 'emoji': '🎨', 'description': 'Colours and numbers.'},
 {'id': 'voc2', 'name': 'Selva de los Animales', 'emoji': '🐒', 'description': 'Pets, farm and wild animals.'},
 {'id': 'voc3', 'name': 'Casa de la Familia', 'emoji': '🏡', 'description': 'My family and my body.'},
 {'id': 'voc4', 'name': 'Mercado del Cole y la Comida', 'emoji': '🍎', 'description': 'School, toys, house and food.'},
 {'id': 'voc5', 'name': 'Mirador del Tiempo y la Ropa', 'emoji': '🌦️', 'description': 'Clothes, weather and days.'},
 {'id': 'fra', 'name': 'Plaza de las Frases', 'emoji': '💬', 'description': 'Hello, feelings and I can.'},
 {'id': 'red', 'name': 'Biblioteca Inglesa', 'emoji': '📚', 'description': 'Read short stories in English.'},
]


def vocab_items(words):
    items = []
    en_all = [w[0] for w in words]
    es_all = [w[1] for w in words]
    emo_all = [w[2] for w in words]
    for en, es, emo in words:
        others = [w for w in words if w[0] != en]
        d = random.sample(others, min(2, len(others)))
        visual = not emo.isdigit() and not emo.isascii()
        # 1. Escucha y elige el dibujo
        if visual:
            items.append({'q': 'Escucha y elige', 'en': en, 'listen': True, 'a': emo, 'o': [x[2] for x in d], 'e': f'{en} = {es} {emo}'})
        # 2. ¿Qué significa?
        items.append({'q': '¿Qué significa?', 'en': en, 'show': en, 'a': es, 'o': [x[1] for x in d], 'e': f'{en} significa «{es.rstrip(".")}».'})
        # 3. ¿Cómo se dice en inglés?
        items.append({'q': f'¿Cómo se dice «{es}» en inglés?', 'pic': emo if visual else None, 'a': en, 'o': [x[0] for x in d], 'e': f'«{es}» en inglés es «{en.rstrip(".")}».', 'sayAfter': en, 'sayLang': 'en'})
    # Relacionar (3 juegos de 4 parejas)
    for k in range(3):
        sample = random.sample(words, min(4, len(words)))
        right = (lambda w: w[2]) if k == 0 and all(not w[2].isascii() for w in sample) else (lambda w: w[1])
        items.append({'t': 'match', 'q': 'Une cada palabra con su pareja', 'enSide': 'L', 'p': [[w[0], right(w)] for w in sample], 'e': ', '.join(f'{w[0]} = {w[1]}' for w in sample)})
    for it in items:
        if it.get('pic') is None:
            it.pop('pic', None)
    return items


levels = []
for lid, zone, title, emoji, ficha, words, extra in LEVELS:
    levels.append({'id': lid, 'zone': zone, 'title': title, 'emoji': emoji, 'count': 10,
                   'reading': {'kind': 'ficha', 'title': title, 'emoji': '📘', 'text': ficha},
                   'items': vocab_items(words) + extra})
for lid, zone, title, emoji, ficha, items in PHRASES:
    levels.append({'id': lid, 'zone': zone, 'title': title, 'emoji': emoji, 'count': 10,
                   'reading': {'kind': 'ficha', 'title': title, 'emoji': '📘', 'text': ficha}, 'items': items})
for lid, title, emoji, text, es, items in READINGS:
    levels.append({'id': lid, 'zone': 'red', 'title': title, 'emoji': emoji, 'count': len(items),
                   'reading': {'kind': 'lectura', 'lang': 'en', 'title': title, 'emoji': emoji, 'text': text, 'es': es}, 'items': items})

data = {'id': 'ingles', 'name': 'Isla del Inglés', 'short': 'Inglés', 'emoji': '🇬🇧', 'color': '#8e44ad',
        'description': 'Vocabulary, phrases and stories with British English pronunciation. ¡Escucha y repite!',
        'lang': 'en', 'zones': ZONES, 'levels': levels}
OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print(f'{len(levels)} niveles, {sum(len(l["items"]) for l in levels)} preguntas -> {OUT}')
