"""Genera cursos/4/content/islands4/ciencias.json (Planeta de la Naturaleza, 4º de Primaria).
Basado en los saberes básicos CMN.2.A y CMN.2.C.4 de la Orden de 30 de mayo de 2023 (Andalucía).
Uso: python tools/authoring/build_ciencias4.py
"""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'cursos/4/content/islands4/ciencias.json'

def mc(q, a, o, e=None, **k):
    d = {"q": q, "a": a, "o": o}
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
def order(q, a, sep=" → ", e=None): return {"t": "order", "q": q, "a": a, "sep": sep, "e": e or sep.join(a)}
def ficha(title, text): return {"kind": "ficha", "title": title, "emoji": "📘", "text": text}
W = dict(wide=True)

zones = [
 {"id": "cue", "name": "Cúpula del Cuerpo Humano", "emoji": "🫀", "description": "Aparatos del cuerpo, los sentidos y la salud."},
 {"id": "ser", "name": "Selva de los Seres Vivos", "emoji": "🦎", "description": "Reinos, animales vertebrados e invertebrados y plantas."},
 {"id": "eco", "name": "Valle de los Ecosistemas", "emoji": "🌳", "description": "Ecosistemas andaluces, cadenas alimentarias, agua, relieve y rocas."},
 {"id": "mat", "name": "Laboratorio de la Materia", "emoji": "🧪", "description": "Estados, calor, mezclas, fuerzas y máquinas."},
 {"id": "sos", "name": "Base Sostenible", "emoji": "♻️", "description": "Cambio climático, reciclaje y cuidado del planeta."},
 {"id": "cie", "name": "Torre de la Ciencia", "emoji": "🔬", "description": "El método científico, instrumentos y grandes científicas y científicos."},
]
L = []
def lv(i, zone, title, emoji, rt, text, items, count=None):
    d = {"id": f"c4-{zone}-{i}", "zone": zone, "title": title, "emoji": emoji, "reading": ficha(rt, text), "items": items}
    if count: d["count"] = count
    L.append(d)

# ===== Cuerpo humano
lv(1, "cue", "La función de nutrición", "🍎", "Nutrición",
 "La nutrición nos da la energía y los materiales para vivir y crecer. En ella trabajan cuatro aparatos:\nDigestivo: transforma los alimentos en nutrientes (boca, esófago, estómago, intestinos).\nRespiratorio: toma el oxígeno del aire (nariz, tráquea, pulmones).\nCirculatorio: lleva los nutrientes y el oxígeno a todo el cuerpo (corazón, venas, arterias, sangre).\nExcretor: expulsa los desechos (riñones, vejiga; también el sudor).",
 [mc("¿Qué aparato transforma los alimentos en nutrientes?", "digestivo", ["respiratorio", "excretor"]),
  mc("¿En qué órgano entra el aire cuando respiramos?", "pulmones", ["estómago", "riñones"]),
  mc("¿Qué órgano bombea la sangre?", "corazón", ["hígado", "pulmón"]),
  mc("¿Qué órganos limpian la sangre y forman la orina?", "riñones", ["pulmones", "intestinos"]),
  order("Ordena el camino de los alimentos", ["boca", "esófago", "estómago", "intestino"]),
  mc("¿Qué gas tomamos del aire al respirar?", "oxígeno", ["dióxido de carbono", "nitrógeno"]),
  mc("¿Qué gas expulsamos al respirar?", "dióxido de carbono", ["oxígeno", "helio"]),
  match("Une cada órgano con su aparato", [["estómago", "digestivo"], ["pulmones", "respiratorio"], ["corazón", "circulatorio"], ["riñones", "excretor"]]),
  tf("El sudor también sirve para expulsar desechos.", True),
  mc("¿Qué llevan las arterias y las venas?", "sangre", ["aire", "comida"])])
lv(2, "cue", "La función de relación", "🧠", "Relación",
 "La relación nos permite saber lo que pasa a nuestro alrededor y responder.\nLos órganos de los sentidos reciben la información: vista (ojos), oído (oídos), olfato (nariz), gusto (lengua) y tacto (piel).\nEl sistema nervioso (cerebro, médula y nervios) la interpreta y da órdenes.\nEl aparato locomotor (huesos, músculos y articulaciones) nos permite movernos.",
 [mc("¿Qué órgano controla todo el cuerpo?", "el cerebro", ["el corazón", "el estómago"]),
  mc("¿Con qué sentido percibimos el calor y el frío?", "tacto", ["oído", "vista"]),
  mc("¿Qué sentido está en la lengua?", "gusto", ["olfato", "vista"]),
  match("Une cada sentido con su órgano", [["vista", "ojos"], ["oído", "oídos"], ["olfato", "nariz"], ["tacto", "piel"]]),
  mc("Las uniones entre huesos que nos permiten doblar el cuerpo se llaman…", "articulaciones", ["músculos", "nervios"]),
  mc("¿Qué tira de los huesos para moverlos?", "los músculos", ["los nervios", "las venas"]),
  mc("El conjunto de huesos se llama…", "esqueleto", ["musculatura", "sistema nervioso"]),
  mc("¿Qué protege el cráneo?", "el cerebro", ["los pulmones", "el corazón"]),
  tf("Los nervios llevan los mensajes entre el cerebro y el resto del cuerpo.", True),
  mc("La rodilla y el codo son…", "articulaciones", ["músculos", "órganos"])])
lv(3, "cue", "Salud y etapas de la vida", "💪", "Vida sana",
 "Las etapas de la vida son: infancia, adolescencia, edad adulta y vejez. Cada cuerpo cambia a su ritmo y todos merecen respeto.\nHábitos saludables: comer variado (dieta mediterránea), beber agua, hacer ejercicio, dormir unas 10 horas, lavarse las manos y los dientes y descansar de las pantallas.\nTambién es salud saber reconocer nuestras emociones y las de los demás.",
 [mc("¿Qué etapa va después de la infancia?", "adolescencia", ["vejez", "edad adulta"]),
  order("Ordena las etapas de la vida", ["infancia", "adolescencia", "edad adulta", "vejez"]),
  mc("¿Cuántas horas debería dormir un niño de 9 años, más o menos?", "10", ["5", "15"]),
  mc("¿Qué alimento conviene comer todos los días?", "fruta", ["bollería", "chucherías"]),
  mc("La dieta típica de Andalucía, con aceite de oliva, verduras y pescado, es la…", "dieta mediterránea", ["dieta rápida", "dieta del desierto"], **W),
  tf("Lavarse las manos antes de comer ayuda a evitar enfermedades.", True),
  tf("Pasar muchas horas seguidas con pantallas es un hábito saludable.", False),
  mc("¿Qué bebida es la más sana para la sed?", "agua", ["refresco", "zumo con azúcar"]),
  mc("Si un compañero está triste, lo mejor es…", "preguntarle cómo está", ["reírse de él", "ignorarlo"], **W),
  tf("Todos los cuerpos son diferentes y merecen respeto.", True)])
# ===== Seres vivos
lv(1, "ser", "Los reinos de la naturaleza", "🌍", "Los cinco reinos",
 "Los seres vivos nacen, se nutren, se relacionan, se reproducen y mueren.\nSe agrupan en cinco reinos: animales, plantas, hongos (setas, mohos, levaduras), protoctistas (algas y protozoos) y bacterias (moneras).\nMuchos son tan pequeños que solo se ven con el microscopio.",
 [mc("¿En qué reino están las setas?", "hongos", ["plantas", "animales"]),
  mc("¿Cuántos reinos de seres vivos hay?", "5", ["3", "10"]),
  mc("¿Qué instrumento necesitas para ver las bacterias?", "microscopio", ["telescopio", "lupa"]),
  mc("¿Cuál NO es una función vital?", "jugar", ["nutrirse", "reproducirse"]),
  mc("La levadura que hace crecer el pan es un…", "hongo", ["animal", "mineral"]),
  match("Une cada ser vivo con su reino", [["encina", "plantas"], ["lince", "animales"], ["champiñón", "hongos"], ["alga", "protoctistas"]]),
  tf("Una piedra es un ser vivo.", False, "Las piedras no nacen, ni se nutren, ni se reproducen."),
  mc("Las plantas fabrican su propio alimento. Por eso decimos que son…", "autótrofas", ["carnívoras", "omnívoras"]),
  tf("Algunas bacterias son buenas para nuestro cuerpo.", True, "Por ejemplo, las del yogur y las del intestino."),
  mc("¿Qué tienen en común todos los seres vivos?", "nacen, se nutren, se relacionan, se reproducen y mueren", ["todos vuelan", "todos son verdes"], **W)])
lv(2, "ser", "Animales vertebrados", "🦅", "Vertebrados",
 "Los vertebrados tienen columna vertebral y esqueleto interno. Son cinco grupos:\nMamíferos: pelo, maman de su madre, casi todos vivíparos (lince, delfín).\nAves: plumas, pico, ovíparas (águila imperial).\nReptiles: escamas, ovíparos (camaleón).\nAnfibios: piel húmeda, viven en agua y tierra (rana).\nPeces: escamas, aletas, respiran por branquias (atún).",
 [mc("¿A qué grupo pertenece el lince ibérico?", "mamíferos", ["reptiles", "aves"]),
  mc("¿Qué animal es un anfibio?", "la rana", ["la lagartija", "la trucha"]),
  mc("¿Cómo respiran los peces?", "por branquias", ["por pulmones", "por la piel solo"]),
  mc("El delfín es un…", "mamífero", ["pez", "anfibio"], "Respira por pulmones y amamanta a sus crías."),
  mc("¿Qué tienen las aves en el cuerpo?", "plumas", ["escamas", "pelo"]),
  match("Une cada animal con su grupo", [["camaleón", "reptil"], ["águila", "ave"], ["atún", "pez"], ["murciélago", "mamífero"]]),
  mc("Los animales que nacen de un huevo se llaman…", "ovíparos", ["vivíparos", "herbívoros"]),
  mc("Los animales que se desarrollan dentro de su madre se llaman…", "vivíparos", ["ovíparos", "invertebrados"]),
  tf("Todos los vertebrados tienen columna vertebral.", True),
  mc("El camaleón común vive en las costas de…", "Andalucía", ["Groenlandia", "la Antártida"])])
lv(3, "ser", "Animales invertebrados", "🐝", "Invertebrados",
 "Los invertebrados no tienen columna vertebral. Son la mayoría de los animales.\nArtrópodos: patas articuladas (insectos con 6 patas, arácnidos con 8, crustáceos, miriápodos).\nMoluscos: cuerpo blando, muchos con concha (caracol, pulpo).\nGusanos (lombriz), equinodermos (estrella de mar), medusas y esponjas.",
 [mc("¿Cuántas patas tiene un insecto?", "6", ["8", "4"]),
  mc("¿Cuántas patas tiene una araña?", "8", ["6", "10"]),
  mc("El caracol es un…", "molusco", ["insecto", "gusano"]),
  mc("La estrella de mar es un…", "equinodermo", ["pez", "molusco"]),
  mc("El cangrejo es un…", "crustáceo", ["insecto", "molusco"]),
  mc("¿Qué animal es invertebrado?", "la abeja", ["la lagartija", "el gorrión"]),
  match("Une cada animal con su grupo", [["mariposa", "insecto"], ["escorpión", "arácnido"], ["pulpo", "molusco"], ["lombriz", "gusano"]]),
  tf("El pulpo es un molusco aunque no tiene concha.", True),
  mc("¿Qué tienen los artrópodos?", "patas articuladas", ["columna vertebral", "plumas"]),
  tf("Los invertebrados son muy pocos en el planeta.", False, "Son la gran mayoría de los animales.")])
lv(4, "ser", "Cómo se alimentan los animales", "🦊", "Alimentación y reproducción",
 "Según lo que comen, los animales son herbívoros (plantas), carnívoros (otros animales) u omnívoros (de todo).\nPara nutrirse usan los aparatos digestivo, respiratorio, circulatorio y excretor, igual que nosotros.\nSe reproducen de forma sexual (con un macho y una hembra) o asexual (un solo progenitor, como algunas estrellas de mar).",
 [mc("Un animal que solo come plantas es…", "herbívora", ["carnívora", "omnívora"]),
  mc("El águila, que caza conejos, es…", "carnívora", ["herbívora", "omnívora"]),
  mc("El jabalí, que come bellotas, raíces e insectos, es…", "omnívoro", ["herbívoro", "carnívoro"]),
  match("Une cada animal con lo que come", [["vaca", "herbívoro"], ["lobo", "carnívoro"], ["oso", "omnívoro"]]),
  mc("La reproducción con un solo progenitor se llama…", "asexual", ["sexual", "vivípara"]),
  tf("Las personas somos omnívoras.", True),
  mc("¿Qué animal es herbívoro?", "el ciervo", ["el lince", "el tiburón"]),
  mc("La reproducción con un macho y una hembra se llama…", "sexual", ["asexual", "ovípara"]),
  tf("Los animales también tienen aparato digestivo y respiratorio.", True),
  mc("Un pájaro que come semillas es…", "granívoro (herbívoro)", ["carnívoro", "insectívoro"], **W)])
lv(5, "ser", "Las plantas", "🌻", "Las plantas",
 "Las plantas tienen raíz (absorbe agua y sales), tallo (sostiene y transporta la savia) y hojas (fabrican el alimento).\nLa fotosíntesis: con la luz del sol, el agua y el dióxido de carbono, las hojas fabrican su alimento y expulsan oxígeno.\nPlantas con flor: se reproducen por semillas (la flor se transforma en fruto). Plantas sin flor: helechos y musgos (esporas).\nÁrboles (tronco leñoso), arbustos (varios tallos leñosos) y hierbas (tallo blando).",
 [mc("¿Qué parte de la planta absorbe el agua?", "la raíz", ["la hoja", "la flor"]),
  mc("¿Dónde se hace la fotosíntesis?", "en las hojas", ["en la raíz", "en el fruto"]),
  mc("¿Qué gas expulsan las plantas en la fotosíntesis?", "oxígeno", ["dióxido de carbono", "humo"]),
  mc("¿Qué necesita una planta para hacer la fotosíntesis?", "luz, agua y dióxido de carbono", ["solo tierra", "oscuridad"], **W),
  mc("El olivo y la encina son…", "árboles", ["arbustos", "hierbas"]),
  mc("El romero y la jara, con varios tallos leñosos, son…", "arbustos", ["árboles", "hierbas"]),
  mc("¿Cómo se reproducen los helechos?", "por esporas", ["por semillas", "por huevos"]),
  mc("¿En qué se convierte la flor después de la polinización?", "en fruto", ["en raíz", "en hoja"]),
  tf("Las abejas ayudan a las plantas a reproducirse.", True, "Llevan el polen de unas flores a otras."),
  mc("¿Qué parte sostiene la planta y lleva la savia?", "el tallo", ["la flor", "la semilla"])])
# ===== Ecosistemas
lv(1, "eco", "Ecosistemas de Andalucía", "🏞️", "Ecosistemas",
 "Un ecosistema está formado por seres vivos (factores bióticos) y el medio donde viven: agua, luz, suelo, temperatura (factores abióticos).\nEcosistemas andaluces: las marismas de Doñana, la dehesa de Sierra Morena, el bosque de pinsapos de Grazalema, el desierto de Tabernas, la alta montaña de Sierra Nevada y las costas.\nAndalucía tiene una gran biodiversidad: muchas especies distintas.",
 [mc("¿Cuál es un factor abiótico?", "la temperatura", ["el lince", "la encina"]),
  mc("¿Qué ecosistema andaluz es famoso por sus aves y sus marismas?", "Doñana", ["Tabernas", "Sierra Nevada"]),
  mc("¿Dónde está el desierto de Tabernas?", "Almería", ["Huelva", "Sevilla"]),
  mc("El pinsapo es un abeto que vive en…", "la sierra de Grazalema", ["el desierto de Tabernas", "las marismas"], **W),
  mc("La dehesa tiene sobre todo…", "encinas y alcornoques", ["palmeras y cactus", "pinos del norte"], **W),
  mc("La biodiversidad es…", "la variedad de seres vivos", ["la cantidad de agua", "el tipo de rocas"], **W),
  tf("Los seres vivos de un ecosistema dependen unos de otros.", True),
  match("Une cada lugar con su ecosistema", [["Doñana", "marisma"], ["Tabernas", "desierto"], ["Sierra Nevada", "alta montaña"], ["Sierra Morena", "dehesa"]]),
  mc("¿Cuál es un factor biótico?", "un conejo", ["el agua", "la luz"]),
  tf("En Sierra Nevada hay plantas que no existen en ningún otro lugar del mundo.", True)])
lv(2, "eco", "Cadenas alimentarias", "🐍", "¿Quién se come a quién?",
 "En una cadena alimentaria la energía pasa de unos seres vivos a otros.\nProductores: las plantas, que fabrican su alimento.\nConsumidores primarios: herbívoros (conejo). Consumidores secundarios: carnívoros que comen herbívoros (lince).\nDescomponedores: hongos y bacterias que transforman los restos en abono.",
 [order("Ordena la cadena alimentaria", ["hierba", "conejo", "lince"]),
  order("Ordena la cadena alimentaria", ["bellota", "ratón", "serpiente", "águila"]),
  mc("En una cadena alimentaria, las plantas son…", "productores", ["consumidores", "descomponedores"]),
  mc("El conejo, que come hierba, es un…", "consumidor primario", ["productor", "descomponedor"], **W),
  mc("Los hongos y bacterias que transforman los restos son…", "descomponedores", ["productores", "consumidores"]),
  mc("Si desaparecen los conejos, ¿qué le pasa al lince?", "pasa hambre", ["no le afecta", "come hierba"]),
  tf("Todas las cadenas alimentarias empiezan por una planta o un alga.", True),
  mc("¿Qué es un consumidor secundario?", "un carnívoro que come herbívoros", ["una planta", "una seta"], **W),
  tf("Los descomponedores ayudan a que el suelo sea fértil.", True),
  mc("¿Quién da la energía a los productores?", "el Sol", ["la Luna", "el agua"])])
lv(3, "eco", "El ciclo del agua", "💧", "El ciclo del agua",
 "El agua del planeta siempre está en movimiento:\n1. Evaporación: el sol calienta el agua de mares y ríos y se convierte en vapor.\n2. Condensación: el vapor se enfría y forma las nubes.\n3. Precipitación: el agua cae como lluvia, nieve o granizo.\n4. El agua vuelve a ríos, mares y acuíferos (infiltración y escorrentía).\nEl agua es un recurso escaso en Andalucía: hay que ahorrarla.",
 [order("Ordena el ciclo del agua, empezando por la evaporación", ["evaporación", "condensación", "precipitación"]),
  mc("¿Cómo se llama el paso del agua líquida a vapor?", "evaporación", ["condensación", "solidificación"]),
  mc("¿Qué se forma cuando el vapor se enfría en el cielo?", "nubes", ["ríos", "piedras"]),
  mc("La lluvia, la nieve y el granizo son formas de…", "precipitación", ["evaporación", "condensación"]),
  mc("¿Qué da la energía para que el agua se evapore?", "el Sol", ["el viento", "la Luna"]),
  tf("El agua del planeta se gasta y desaparece para siempre.", False, "Se recicla en el ciclo, pero el agua dulce limpia es escasa."),
  mc("¿Qué gesto ahorra agua?", "ducharse en vez de bañarse", ["dejar el grifo abierto", "regar a mediodía"], **W),
  mc("El agua que se filtra bajo tierra forma…", "acuíferos", ["volcanes", "nubes"]),
  tf("La mayor parte del agua del planeta es salada.", True),
  mc("¿Qué río andaluz recoge agua de muchas provincias?", "Guadalquivir", ["Ebro", "Duero"])])
lv(4, "eco", "Relieve y rocas", "🪨", "Relieve y rocas",
 "Formas de relieve de interior: montaña, sierra, cordillera, llanura, valle, meseta.\nFormas de costa: playa, acantilado, cabo, golfo, bahía, península, isla.\nLas rocas están formadas por minerales. Algunas: granito (muy duro, para encimeras), mármol (Macael, Almería), caliza (forma cuevas, como la de Nerja), pizarra.",
 [mc("Una elevación grande del terreno es una…", "montaña", ["llanura", "bahía"]),
  mc("Un terreno llano y extenso es una…", "llanura", ["cordillera", "acantilado"]),
  mc("Una porción de tierra rodeada de agua por todas partes es una…", "isla", ["península", "cabo"]),
  mc("Una costa alta y cortada en vertical es un…", "acantilado", ["golfo", "valle"]),
  mc("¿En qué pueblo de Almería se saca mucho mármol?", "Macael", ["Nerja", "Ronda"]),
  mc("La cueva de Nerja se formó en roca…", "caliza", ["granito", "pizarra"]),
  mc("Las rocas están formadas por…", "minerales", ["plantas", "agua"]),
  match("Une cada forma de relieve con su tipo", [["playa", "costa"], ["valle", "interior"], ["cabo", "costa"], ["meseta", "interior"]]),
  mc("Una entrada grande del mar en la tierra es un…", "golfo", ["cabo", "monte"]),
  tf("El granito es una roca muy dura.", True)])
# ===== Materia, fuerzas y energía
lv(1, "mat", "Estados de la materia y el calor", "🧊", "Estados y cambios",
 "La materia puede estar en estado sólido, líquido o gaseoso.\nCon calor: fusión (sólido → líquido) y evaporación (líquido → gas).\nAl enfriar: condensación (gas → líquido) y solidificación (líquido → sólido).\nLa temperatura se mide con el termómetro.\nConductores: dejan pasar bien el calor (metales). Aislantes: lo dejan pasar mal (madera, lana, plástico).",
 [mc("El hielo es agua en estado…", "sólido", ["líquido", "gaseoso"]),
  mc("¿Cómo se llama el paso de sólido a líquido?", "fusión", ["evaporación", "condensación"]),
  mc("¿Cómo se llama el paso de líquido a sólido?", "solidificación", ["fusión", "evaporación"]),
  mc("¿Con qué instrumento se mide la temperatura?", "termómetro", ["balanza", "regla"]),
  mc("¿Qué material es buen conductor del calor?", "metal", ["madera", "lana"]),
  mc("¿Por qué las sartenes tienen el mango de plástico o madera?", "porque son aislantes", ["porque pesan menos", "porque son bonitos"], **W),
  mc("El vapor que sale de la olla es agua en estado…", "gaseoso", ["sólido", "líquido"]),
  match("Une cada cambio con su nombre", [["hielo → agua", "fusión"], ["agua → vapor", "evaporación"], ["vapor → agua", "condensación"], ["agua → hielo", "solidificación"]]),
  tf("Un abrigo de lana es un buen aislante.", True),
  mc("Las gotas que aparecen en un vaso frío son por…", "condensación", ["fusión", "evaporación"])])
lv(2, "mat", "Cambios y mezclas", "🥣", "Cambios y mezclas",
 "Cambios reversibles: se puede volver atrás (derretir hielo, disolver azúcar).\nCambios irreversibles: no se puede volver atrás (quemar papel, cocinar un huevo, oxidar un clavo).\nUna mezcla une varias sustancias. Heterogénea: se distinguen sus partes (arena y piedras). Homogénea: no se distinguen (agua con sal).\nPara separar: tamizar, filtrar, decantar, evaporar, usar un imán.",
 [mc("Quemar un papel es un cambio…", "irreversible", ["reversible", "de estado"]),
  mc("Congelar agua es un cambio…", "reversible", ["irreversible", "químico"]),
  mc("Freír un huevo es un cambio…", "irreversible", ["reversible", "de mezcla"]),
  mc("El agua con sal es una mezcla…", "homogénea", ["heterogénea", "sólida"]),
  mc("Una ensalada es una mezcla…", "heterogénea", ["homogénea", "gaseosa"]),
  mc("¿Cómo separas la sal del agua?", "evaporando el agua", ["con un imán", "con un colador"], **W),
  mc("¿Cómo separas clavos de hierro mezclados con arena?", "con un imán", ["evaporando", "con una lupa"]),
  mc("¿Cómo separas piedras de la arena?", "con un tamiz", ["con un imán", "evaporando"]),
  tf("La oxidación de un clavo es un cambio irreversible.", True),
  mc("En las salinas de Cádiz se obtiene sal por…", "evaporación del agua del mar", ["filtración", "con imanes"], **W)])
lv(3, "mat", "Fuerzas y máquinas", "⚙️", "Fuerzas y máquinas",
 "Una fuerza puede mover un objeto, pararlo, cambiar su dirección o deformarlo.\nFuerzas de contacto: empujar, tirar, rozar. Fuerzas a distancia: la gravedad (atrae hacia la Tierra) y el magnetismo (imanes).\nLas máquinas nos ayudan a hacer menos esfuerzo. Simples: palanca, rampa (plano inclinado), polea, rueda. Compuestas: unen varias simples (bicicleta).",
 [mc("¿Qué fuerza hace que las cosas caigan al suelo?", "la gravedad", ["el magnetismo", "el rozamiento"]),
  mc("Un imán atrae objetos de…", "hierro", ["madera", "plástico"]),
  mc("Un balancín es un ejemplo de…", "palanca", ["polea", "rampa"]),
  mc("Para subir un peso a un camión es más fácil usar una…", "rampa", ["rueda sola", "palanca rota"]),
  mc("La bicicleta es una máquina…", "compuesta", ["simple", "eléctrica"]),
  mc("¿Qué máquina simple usa un pozo para subir el cubo?", "polea", ["palanca", "cuña"]),
  tf("La gravedad es una fuerza a distancia.", True),
  mc("Si aprietas una pelota de plastilina, la fuerza la…", "deforma", ["congela", "evapora"]),
  mc("Empujar un carrito es una fuerza de…", "contacto", ["distancia", "magnetismo"]),
  tf("En el espacio, lejos de los planetas, los astronautas flotan porque casi no notan la gravedad.", True)])
lv(4, "mat", "La energía", "⚡", "La energía",
 "La energía permite que las cosas funcionen, se muevan o den luz y calor.\nRenovables (no se agotan): solar, eólica (viento), hidráulica (agua), biomasa.\nNo renovables (se agotan y contaminan más): petróleo, carbón, gas.\nAndalucía tiene muchas centrales solares, como las de Sanlúcar la Mayor (Sevilla), y parques eólicos en Tarifa (Cádiz).",
 [mc("¿Cuál es una energía renovable?", "solar", ["petróleo", "carbón"]),
  mc("La energía del viento se llama…", "eólica", ["solar", "hidráulica"]),
  mc("¿Qué energía se obtiene del agua de los embalses?", "hidráulica", ["eólica", "nuclear"]),
  mc("¿Por qué es bueno usar energías renovables?", "no se agotan y contaminan menos", ["son más ruidosas", "solo funcionan de noche"], **W),
  mc("Tarifa es famosa por sus…", "molinos de viento (parques eólicos)", ["minas de carbón", "pozos de petróleo"], **W),
  tf("El petróleo es una energía renovable.", False, "Se agota y contamina."),
  mc("¿Qué gesto ahorra energía?", "apagar la luz al salir", ["dejar la tele encendida", "abrir la nevera mucho rato"], **W),
  match("Une cada energía con su fuente", [["solar", "Sol"], ["eólica", "viento"], ["hidráulica", "agua"]]),
  tf("Andalucía es una de las zonas de Europa con más horas de sol.", True),
  mc("Un panel solar transforma la luz del sol en…", "electricidad", ["agua", "viento"])])
# ===== Sostenibilidad
lv(1, "sos", "El cambio climático", "🌡️", "El cambio climático",
 "El planeta se está calentando porque quemamos mucho petróleo, carbón y gas, que liberan gases que atrapan el calor.\nConsecuencias en Andalucía: más olas de calor, menos lluvia y sequías, incendios y subida del nivel del mar en la costa.\nPodemos ayudar: ahorrar energía y agua, ir andando o en bici, comer productos de cerca y de temporada, plantar árboles.",
 [mc("¿Qué causa principalmente el cambio climático?", "quemar petróleo, carbón y gas", ["la luz de la Luna", "los volcanes del mar"], **W),
  mc("¿Qué consecuencia tiene el cambio climático en Andalucía?", "más sequías y olas de calor", ["más nieve en la playa", "nada"], **W),
  mc("¿Qué medio de transporte contamina menos?", "la bicicleta", ["el coche", "el avión"]),
  tf("Comer fruta de temporada y de cerca ayuda al planeta.", True),
  tf("Plantar árboles ayuda contra el cambio climático.", True, "Los árboles absorben dióxido de carbono."),
  mc("El hielo de los polos, con el cambio climático…", "se derrite", ["crece mucho", "no cambia"]),
  mc("¿Qué puedes hacer para luchar contra el cambio climático?", "ahorrar energía", ["dejar luces encendidas", "tirar comida"]),
  tf("El cambio climático solo afecta a los osos polares.", False),
  mc("Los incendios forestales en verano son más probables cuando hay…", "calor y sequía", ["lluvia", "nieve"]),
  mc("Los gases que atrapan el calor se llaman gases de…", "efecto invernadero", ["la risa", "los globos"])])
lv(2, "sos", "Reducir, reutilizar, reciclar", "♻️", "Las tres erres",
 "Reducir: consumir menos (usar una botella reutilizable).\nReutilizar: dar otro uso a las cosas (un bote como lapicero).\nReciclar: separar residuos para fabricar cosas nuevas.\nContenedores: amarillo (envases de plástico, latas y briks), azul (papel y cartón), verde (vidrio), marrón (orgánico) y gris (resto).",
 [mc("¿En qué contenedor va una lata de refresco?", "amarillo", ["azul", "verde"]),
  mc("¿En qué contenedor va una caja de cartón?", "azul", ["amarillo", "marrón"]),
  mc("¿En qué contenedor va una botella de vidrio?", "verde", ["amarillo", "gris"]),
  mc("¿En qué contenedor van las cáscaras de fruta?", "marrón (orgánico)", ["azul", "verde"]),
  mc("Usar un bote de cristal como lapicero es…", "reutilizar", ["reciclar", "reducir"]),
  mc("Llevar una bolsa de tela para la compra es…", "reducir", ["reciclar", "tirar"]),
  match("Une cada residuo con su contenedor", [["periódico", "azul"], ["brik de leche", "amarillo"], ["tarro de mermelada", "verde"], ["piel de plátano", "marrón"]]),
  tf("Las pilas se tiran al contenedor del vidrio.", False, "Las pilas van a un punto limpio o a contenedores especiales."),
  mc("¿Qué erre es la más importante?", "reducir", ["reciclar", "ninguna"], "Lo mejor es no generar residuos."),
  tf("Un brik de zumo va al contenedor amarillo.", True)])
lv(3, "sos", "Cuidar la naturaleza", "🦜", "Proteger el planeta",
 "Las personas usamos los recursos naturales (agua, madera, suelo), pero debemos hacerlo sin destruirlos.\nAmenazas: contaminación, incendios, caza ilegal, basura en el mar, construcción descontrolada.\nAndalucía tiene muchos espacios protegidos: parques nacionales de Doñana y Sierra Nevada, y parques naturales como Cazorla, Grazalema o Cabo de Gata.\nTambién hay que tratar bien a los animales: el maltrato animal es un delito.",
 [mc("¿Qué parque nacional andaluz está en Huelva y Sevilla?", "Doñana", ["Sierra Nevada", "Picos de Europa"]),
  mc("¿Qué parque natural está en Jaén?", "Cazorla", ["Cabo de Gata", "Doñana"]),
  mc("El parque natural de Cabo de Gata está en…", "Almería", ["Córdoba", "Huelva"]),
  mc("Si vas al campo, debes…", "llevarte tu basura", ["hacer fuego", "arrancar flores"]),
  tf("Los plásticos en el mar dañan a tortugas y peces.", True),
  tf("Abandonar a una mascota está bien si ya no la quieres.", False, "Abandonar o maltratar animales está prohibido."),
  mc("¿Qué es un espacio protegido?", "un lugar donde se cuida especialmente la naturaleza", ["un parque de atracciones", "un aparcamiento"], **W),
  mc("Una amenaza para los bosques en verano es…", "los incendios", ["la nieve", "las mariposas"]),
  mc("¿Qué animal en peligro se protege en Andalucía?", "el lince ibérico", ["la gallina", "el gato doméstico"]),
  tf("Podemos usar los recursos naturales, pero sin agotarlos.", True)])
# ===== Ciencia
lv(1, "cie", "El método científico", "🔬", "Investigar como un científico",
 "1. Observar y hacerse una pregunta.\n2. Pensar una posible respuesta (hipótesis).\n3. Hacer un experimento para comprobarla, cambiando solo una cosa cada vez.\n4. Anotar los resultados y sacar conclusiones.\n5. Comunicarlas a los demás.\nInstrumentos: lupa, microscopio, telescopio, termómetro, balanza, cronómetro, probeta.",
 [order("Ordena los pasos del método científico", ["Observar", "Hipótesis", "Experimento", "Conclusiones"]),
  mc("Una posible respuesta a una pregunta científica es una…", "hipótesis", ["conclusión", "probeta"]),
  mc("¿Qué instrumento sirve para ver los planetas?", "telescopio", ["microscopio", "termómetro"]),
  mc("¿Qué instrumento mide la masa?", "balanza", ["cronómetro", "lupa"]),
  mc("¿Qué instrumento mide el tiempo con precisión?", "cronómetro", ["balanza", "probeta"]),
  mc("¿Qué instrumento mide el volumen de un líquido?", "probeta", ["lupa", "regla"]),
  match("Une cada instrumento con lo que hace", [["lupa", "aumentar un poco"], ["microscopio", "ver lo diminuto"], ["termómetro", "medir temperatura"], ["telescopio", "ver lo lejano"]]),
  tf("En un buen experimento se cambia una sola cosa cada vez.", True),
  tf("Equivocarse en un experimento también sirve para aprender.", True),
  mc("Después de hacer el experimento hay que…", "anotar resultados y sacar conclusiones", ["olvidarlo", "cambiar la pregunta"], **W)])
lv(2, "cie", "Grandes inventos y científicas", "💡", "Ciencia que cambió el mundo",
 "Gracias a la ciencia tenemos vacunas, electricidad, internet o satélites.\nMarie Curie investigó la radiactividad y ganó dos premios Nobel.\nAda Lovelace escribió el primer programa de ordenador.\nMargarita Salas, científica española, descubrió cómo copiar el ADN de forma sencilla.\nEn Andalucía, el observatorio de Calar Alto (Almería) estudia las estrellas.",
 [mc("¿Quién escribió el primer programa de ordenador?", "Ada Lovelace", ["Marie Curie", "Margarita Salas"]),
  mc("¿Quién ganó dos premios Nobel investigando la radiactividad?", "Marie Curie", ["Ada Lovelace", "Isaac Newton"]),
  mc("Margarita Salas era una científica…", "española", ["francesa", "japonesa"]),
  mc("¿Qué estudian en el observatorio de Calar Alto?", "las estrellas", ["los peces", "los volcanes"]),
  mc("¿Qué invento protege de muchas enfermedades?", "las vacunas", ["la televisión", "el patinete"]),
  tf("Los satélites nos ayudan a predecir el tiempo.", True),
  mc("Un invento que permite comunicarse con todo el mundo al instante es…", "internet", ["la rueda", "la brújula"]),
  tf("Las mujeres han hecho grandes descubrimientos científicos.", True),
  mc("¿En qué provincia está el observatorio de Calar Alto?", "Almería", ["Sevilla", "Cádiz"]),
  mc("La bombilla eléctrica sirve para…", "dar luz", ["medir el calor", "volar"])])

island = {"id": "ciencias", "name": "Planeta de la Naturaleza", "short": "Ciencias", "emoji": "🌿", "color": "#1f9e55",
  "description": "El cuerpo humano, los seres vivos, los ecosistemas andaluces, la materia y la energía, y cómo cuidar el planeta.",
  "zones": zones, "levels": L}
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(island, ensure_ascii=False, indent=1), encoding='utf-8')
print(f"{OUT.name}: {len(L)} niveles, {sum(len(l['items']) for l in L)} preguntas")
