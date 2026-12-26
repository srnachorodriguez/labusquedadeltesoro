"""Genera cursos/4/content/islands4/sociedad.json (Planeta de los Mapas, 4º de Primaria).
Basado en los saberes básicos CMN.2.B y CMN.2.C de la Orden de 30 de mayo de 2023 (Andalucía).
Uso: python tools/authoring/build_sociedad4.py
"""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'cursos/4/content/islands4/sociedad.json'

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
 {"id": "uni", "name": "Mirador del Universo", "emoji": "🪐", "description": "El sistema solar, la Tierra y sus movimientos, mapas y orientación."},
 {"id": "pai", "name": "Valle de los Paisajes", "emoji": "🏔️", "description": "El tiempo y el clima, el relieve y los ríos de España y Andalucía."},
 {"id": "his", "name": "Túnel del Tiempo", "emoji": "⏳", "description": "La Prehistoria, la Edad Antigua y la Hispania romana."},
 {"id": "and", "name": "Plaza de Andalucía", "emoji": "🏛️", "description": "Provincias, instituciones, patrimonio y cultura de Andalucía."},
 {"id": "ciu", "name": "Ciudad de la Convivencia", "emoji": "🚦", "description": "Trabajos, dinero, seguridad vial e internet seguro."},
]
L = []
def lv(i, zone, title, emoji, rt, text, items):
    L.append({"id": f"s4-{zone}-{i}", "zone": zone, "title": title, "emoji": emoji, "reading": ficha(rt, text), "items": items})

# ===== Universo
lv(1, "uni", "El sistema solar", "☀️", "Nuestro sistema solar",
 "El Sol es una estrella. A su alrededor giran ocho planetas: Mercurio, Venus, Tierra, Marte, Júpiter, Saturno, Urano y Neptuno.\nTruco: «Mi Viejo Tío Mario Jamás Supo Usar Nada».\nJúpiter es el más grande; Mercurio, el más pequeño y cercano al Sol. Saturno tiene unos anillos muy visibles.\nLa Luna es el satélite de la Tierra.",
 [order("Ordena los planetas desde el Sol", ["Mercurio", "Venus", "Tierra", "Marte"]),
  order("Ordena los planetas desde el Sol", ["Júpiter", "Saturno", "Urano", "Neptuno"]),
  mc("¿Cuál es el planeta más grande?", "Júpiter", ["Saturno", "Tierra"]),
  mc("¿Qué planeta está más cerca del Sol?", "Mercurio", ["Venus", "Marte"]),
  mc("¿Qué es el Sol?", "una estrella", ["un planeta", "un satélite"]),
  mc("¿Cuál es el satélite de la Tierra?", "la Luna", ["Marte", "el Sol"]),
  mc("¿Qué planeta es famoso por sus anillos?", "Saturno", ["Mercurio", "Marte"]),
  mc("¿Qué planeta se llama «el planeta rojo»?", "Marte", ["Venus", "Neptuno"]),
  mc("¿Cuántos planetas tiene el sistema solar?", "8", ["9", "12"]),
  tf("La Tierra es el tercer planeta desde el Sol.", True)])
lv(2, "uni", "Los movimientos de la Tierra", "🌍", "Rotación y traslación",
 "Rotación: la Tierra gira sobre sí misma. Tarda 24 horas (un día) y produce el día y la noche.\nTraslación: la Tierra gira alrededor del Sol. Tarda 365 días y 6 horas (un año) y, junto con la inclinación de su eje, produce las estaciones.\nLas fases de la Luna: luna nueva, cuarto creciente, luna llena y cuarto menguante.",
 [mc("¿Qué movimiento produce el día y la noche?", "rotación", ["traslación", "las mareas"]),
  mc("¿Cuánto tarda la Tierra en dar una vuelta sobre sí misma?", "24 horas", ["365 días", "una semana"]),
  mc("¿Cuánto tarda la Tierra en dar una vuelta alrededor del Sol?", "un año", ["un día", "un mes"]),
  mc("¿Qué movimiento, junto con la inclinación del eje, produce las estaciones?", "traslación", ["rotación", "el viento"], **W),
  order("Ordena las fases de la Luna, empezando por la luna nueva", ["luna nueva", "cuarto creciente", "luna llena", "cuarto menguante"]),
  mc("¿Por qué cada cuatro años hay un año bisiesto?", "para sumar las 6 horas que sobran cada año", ["porque sí", "porque la Luna lo decide"], **W),
  order("Ordena las estaciones empezando por la primavera", ["primavera", "verano", "otoño", "invierno"]),
  tf("Cuando en España es de día, en otras partes del mundo es de noche.", True),
  mc("¿Por dónde sale el Sol?", "por el este", ["por el oeste", "por el norte"]),
  tf("La Luna tiene luz propia.", False, "Refleja la luz del Sol.")])
lv(3, "uni", "Mapas y orientación", "🧭", "Orientarse",
 "Los puntos cardinales son norte, sur, este y oeste. El Sol sale por el este y se pone por el oeste.\nLa brújula señala siempre el norte. De noche, la estrella Polar indica el norte.\nUn mapa representa un lugar visto desde arriba y en pequeño; la escala dice cuántas veces se ha reducido. La leyenda explica los símbolos.\nEl globo terráqueo es la forma más fiel de representar la Tierra.",
 [mc("¿Qué instrumento señala el norte?", "la brújula", ["el reloj", "el termómetro"]),
  mc("¿Por dónde se pone el Sol?", "por el oeste", ["por el este", "por el sur"]),
  mc("¿Qué estrella indica el norte por la noche?", "la estrella Polar", ["el Sol", "Sirio"]),
  mc("La parte del mapa que explica los símbolos es la…", "leyenda", ["escala", "brújula"]),
  mc("La parte del mapa que indica cuánto se ha reducido es la…", "escala", ["leyenda", "rosa de los vientos"]),
  mc("La representación esférica de la Tierra es el…", "globo terráqueo", ["plano", "atlas"]),
  mc("Si miras al norte, el este está a tu…", "derecha", ["izquierda", "espalda"]),
  mc("Un dibujo de tu clase visto desde arriba es un…", "plano", ["globo", "paisaje"]),
  mc("¿En qué parte de España está Andalucía?", "en el sur", ["en el norte", "en el este"]),
  tf("Los satélites y el GPS nos ayudan hoy a orientarnos.", True)])
# ===== Paisajes
lv(1, "pai", "El tiempo y el clima", "🌦️", "Tiempo y clima",
 "El tiempo atmosférico es lo que pasa en el cielo un día concreto (hoy llueve). El clima es el tiempo habitual de un lugar durante muchos años.\nInstrumentos: termómetro (temperatura), pluviómetro (lluvia), anemómetro (velocidad del viento), veleta (dirección del viento), barómetro (presión).\nEn casi toda Andalucía el clima es mediterráneo: veranos calurosos y secos, inviernos suaves. En Sierra Nevada es de montaña, y Almería es muy seca.",
 [mc("¿Qué instrumento mide la lluvia?", "pluviómetro", ["termómetro", "veleta"]),
  mc("¿Qué instrumento indica la dirección del viento?", "veleta", ["pluviómetro", "barómetro"]),
  mc("¿Qué instrumento mide la velocidad del viento?", "anemómetro", ["termómetro", "barómetro"]),
  mc("«Hoy en Sevilla llueve» habla del…", "tiempo atmosférico", ["clima", "relieve"]),
  mc("¿Qué clima tiene casi toda Andalucía?", "mediterráneo", ["polar", "tropical"]),
  mc("¿Cómo son los veranos con clima mediterráneo?", "calurosos y secos", ["fríos y lluviosos", "con nieve"]),
  mc("¿Qué provincia andaluza es la más seca?", "Almería", ["Cádiz", "Málaga"]),
  match("Une cada instrumento con lo que mide", [["termómetro", "temperatura"], ["pluviómetro", "lluvia"], ["anemómetro", "viento"], ["barómetro", "presión"]]),
  tf("El clima es el tiempo de un solo día.", False, "El clima es el tiempo habitual durante muchos años."),
  mc("En Grazalema (Cádiz) llueve…", "mucho, es de los sitios más lluviosos de España", ["nunca", "solo arena"], **W)])
lv(2, "pai", "El relieve de España", "⛰️", "España",
 "En el centro de España está la Meseta Central, rodeada de montañas.\nCordilleras: Pirineos, Cordillera Cantábrica, Sistema Ibérico, Sistema Central, Montes de Toledo, Sierra Morena y Cordilleras Béticas.\nEl pico más alto de la Península es el Mulhacén (3479 m), en Sierra Nevada. El más alto de España es el Teide (Tenerife).\nEspaña limita con Francia, Andorra y Portugal, y la rodean el mar Cantábrico, el océano Atlántico y el mar Mediterráneo. Tiene dos archipiélagos: Baleares y Canarias.",
 [mc("¿Qué hay en el centro de España?", "la Meseta Central", ["el mar", "un desierto"]),
  mc("¿Cuál es el pico más alto de la Península?", "Mulhacén", ["Teide", "Aneto"]),
  mc("¿Dónde está el Teide?", "en Tenerife (Canarias)", ["en Sierra Nevada", "en Mallorca"]),
  mc("¿Qué cordillera separa España de Francia?", "los Pirineos", ["Sierra Morena", "el Sistema Central"]),
  mc("¿Qué mar baña el norte de España?", "Cantábrico", ["Mediterráneo", "Negro"]),
  mc("¿Con qué país limita España al oeste?", "Portugal", ["Francia", "Italia"]),
  mc("¿Cómo se llaman los dos archipiélagos de España?", "Baleares y Canarias", ["Azores y Madeira", "Malvinas y Cíes"], **W),
  mc("¿Qué es un archipiélago?", "un grupo de islas", ["una montaña", "un río largo"]),
  tf("El Mulhacén está en Andalucía.", True, "Está en Sierra Nevada, en Granada."),
  mc("¿Qué mar baña el este de España?", "Mediterráneo", ["Cantábrico", "Báltico"])])
lv(3, "pai", "Relieve y ríos de Andalucía", "🏞️", "Andalucía",
 "Andalucía tiene tres grandes zonas: al norte, Sierra Morena; en el centro, la Depresión (valle) del Guadalquivir; al sur y este, las Cordilleras Béticas, con Sierra Nevada.\nRíos: el Guadalquivir es el más largo, pasa por Jaén, Córdoba y Sevilla y desemboca en el Atlántico, en Sanlúcar de Barrameda. Otros: Genil, Guadalete, Tinto, Odiel, Guadiana, Guadalhorce, Almanzora.\nCostas: atlántica (Huelva y Cádiz) y mediterránea (Cádiz, Málaga, Granada y Almería). El estrecho de Gibraltar separa Europa de África.",
 [mc("¿Qué sierra está al norte de Andalucía?", "Sierra Morena", ["Sierra Nevada", "los Pirineos"]),
  mc("¿Qué río pasa por Córdoba y Sevilla?", "Guadalquivir", ["Ebro", "Tajo"]),
  mc("¿Dónde desemboca el Guadalquivir?", "en el océano Atlántico", ["en el Mediterráneo", "en el Cantábrico"]),
  mc("¿Qué estrecho separa Europa de África?", "Gibraltar", ["Magallanes", "Bósforo"]),
  mc("¿Qué provincias tienen costa atlántica?", "Huelva y Cádiz", ["Jaén y Córdoba", "Granada y Almería"]),
  mc("¿Cuál es el principal afluente del Guadalquivir?", "Genil", ["Tinto", "Odiel"]),
  mc("El río Tinto, de aguas rojizas, está en…", "Huelva", ["Almería", "Jaén"]),
  mc("Entre Sierra Morena y las Béticas está…", "la Depresión del Guadalquivir", ["la Meseta Central", "el desierto de Tabernas"], **W),
  tf("Jaén tiene costa.", False, "Jaén, Córdoba y Sevilla son provincias de interior."),
  mc("¿En qué pueblo de Cádiz desemboca el Guadalquivir?", "Sanlúcar de Barrameda", ["Tarifa", "Ronda"], **W)])
# ===== Historia
lv(1, "his", "Las edades de la historia", "📜", "La línea del tiempo",
 "La historia se divide en edades: Prehistoria, Edad Antigua, Edad Media, Edad Moderna y Edad Contemporánea (la nuestra).\nLa Prehistoria termina con la invención de la escritura.\nUn siglo son 100 años y se escribe con números romanos: estamos en el siglo XXI.\nLas fuentes históricas nos cuentan el pasado: orales (relatos de los abuelos), escritas (documentos) y materiales (edificios, objetos).",
 [order("Ordena las edades de la historia", ["Prehistoria", "Edad Antigua", "Edad Media", "Edad Moderna", "Edad Contemporánea"]),
  mc("¿Qué invento marca el final de la Prehistoria?", "la escritura", ["la rueda", "el fuego"]),
  mc("¿Cuántos años tiene un siglo?", "100", ["10", "1000"]),
  mc("¿En qué siglo vivimos?", "XXI", ["XX", "XIX"]),
  mc("¿Cuántos años tiene una década?", "10", ["100", "50"]),
  mc("Lo que te cuenta tu abuela de cuando era pequeña es una fuente…", "oral", ["escrita", "material"]),
  mc("Una moneda romana encontrada en un campo es una fuente…", "material", ["oral", "escrita"]),
  mc("Un libro antiguo es una fuente…", "escrita", ["oral", "material"]),
  mc("¿En qué edad vivimos ahora?", "Edad Contemporánea", ["Edad Media", "Prehistoria"]),
  tf("Los historiadores estudian el pasado a través de las fuentes.", True)])
lv(2, "his", "La Prehistoria", "🦣", "Paleolítico, Neolítico y Metales",
 "Paleolítico: eran nómadas, cazaban, pescaban y recolectaban; tallaban la piedra y descubrieron el fuego. Pintaban en cuevas, como en la Cueva de Nerja (Málaga).\nNeolítico: se hicieron sedentarios, inventaron la agricultura y la ganadería, pulían la piedra y fabricaban cerámica.\nEdad de los Metales: trabajaron el cobre, el bronce y el hierro. En Andalucía destacan los dólmenes de Antequera (Patrimonio de la Humanidad) y el poblado de Los Millares (Almería).",
 [mc("En el Paleolítico, las personas eran…", "nómadas", ["sedentarias", "astronautas"]),
  mc("¿En qué etapa se inventó la agricultura?", "Neolítico", ["Paleolítico", "Edad Media"]),
  mc("¿Qué gran descubrimiento hicieron en el Paleolítico?", "el fuego", ["el hierro", "la escritura"]),
  mc("Los dólmenes de Antequera son de…", "la Prehistoria", ["la Edad Media", "la época romana"]),
  mc("¿En qué provincia está el poblado prehistórico de Los Millares?", "Almería", ["Huelva", "Córdoba"]),
  order("Ordena las etapas de la Prehistoria", ["Paleolítico", "Neolítico", "Edad de los Metales"]),
  mc("Vivir siempre en el mismo lugar es ser…", "sedentario", ["nómada", "cazador"]),
  mc("¿Qué metal se usó primero?", "cobre", ["hierro", "aluminio"]),
  tf("En el Neolítico domesticaron animales como ovejas y cabras.", True),
  mc("Las pinturas en las paredes de las cuevas se llaman pinturas…", "rupestres", ["romanas", "digitales"])])
lv(3, "his", "Los pueblos antiguos", "🏺", "Íberos, celtas y colonizadores",
 "En la Edad Antigua vivían en la península los íberos (en el sur y el este) y los celtas (en el centro y el norte).\nEn el sur estuvo el reino de Tartessos, famoso por su riqueza en metales.\nLlegaron pueblos colonizadores del Mediterráneo: fenicios (fundaron Gadir, la actual Cádiz, una de las ciudades más antiguas de Europa), griegos y cartagineses.\nLa Dama de Baza es una escultura íbera encontrada en Granada.",
 [mc("¿Qué pueblo fundó Gadir, la actual Cádiz?", "los fenicios", ["los romanos", "los celtas"]),
  mc("¿Qué reino antiguo del sur era famoso por sus metales?", "Tartessos", ["Atlántida", "Castilla"]),
  mc("¿Dónde vivían los íberos?", "en el sur y el este de la península", ["en América", "en el norte de Europa"], **W),
  mc("La Dama de Baza es una escultura…", "íbera", ["romana", "moderna"]),
  mc("¿Cuál de estos fue un pueblo colonizador?", "los griegos", ["los íberos", "los celtas"]),
  tf("Cádiz es una de las ciudades más antiguas de Europa.", True),
  mc("Los pueblos colonizadores llegaron por el mar…", "Mediterráneo", ["Cantábrico", "Báltico"]),
  mc("¿Para qué venían los colonizadores?", "a comerciar", ["a esquiar", "de vacaciones"]),
  match("Une cada pueblo con su dato", [["fenicios", "Gadir"], ["íberos", "Dama de Baza"], ["Tartessos", "metales"]]),
  mc("Los celtas vivían sobre todo en…", "el centro y el norte", ["el sur y las islas", "África"])])
lv(4, "his", "La Hispania romana", "🏛️", "Roma en Andalucía",
 "Los romanos conquistaron la península y la llamaron Hispania. El sur se llamó Bética.\nNos dejaron el latín (de donde viene el español), el derecho, calzadas, puentes, acueductos, teatros y anfiteatros.\nEn Andalucía hay restos romanos muy importantes: Itálica (Santiponce, Sevilla), donde nacieron los emperadores Trajano y Adriano; el puente romano de Córdoba; Baelo Claudia (Tarifa) y el teatro romano de Málaga.\nEl Imperio romano cayó con las invasiones de los pueblos bárbaros, como los visigodos.",
 [mc("¿Cómo llamaron los romanos a la península?", "Hispania", ["Bética", "Al-Ándalus"]),
  mc("¿Cómo se llamaba la provincia romana del sur?", "Bética", ["Galia", "Lusitania"]),
  mc("¿De qué lengua viene el español?", "del latín", ["del griego", "del inglés"]),
  mc("¿En qué ciudad romana nacieron Trajano y Adriano?", "Itálica", ["Roma", "Gadir"]),
  mc("¿Dónde está Baelo Claudia?", "en Tarifa (Cádiz)", ["en Jaén", "en Almería"]),
  mc("¿Para qué servían los acueductos?", "para llevar agua", ["para jugar", "para luchar"]),
  mc("Los caminos que construyeron los romanos se llaman…", "calzadas", ["autovías", "senderos"]),
  mc("¿Qué pueblo llegó tras la caída del Imperio romano?", "los visigodos", ["los fenicios", "los íberos"]),
  tf("En Córdoba hay un puente romano sobre el Guadalquivir.", True),
  mc("En un anfiteatro romano se celebraban…", "espectáculos y luchas de gladiadores", ["misas", "clases"], **W)])
# ===== Andalucía
lv(1, "and", "Provincias de Andalucía y España", "🗺️", "Organización del territorio",
 "España se organiza en 17 comunidades autónomas y 2 ciudades autónomas (Ceuta y Melilla). Hay 50 provincias.\nAndalucía es una comunidad autónoma con 8 provincias: Almería, Cádiz, Córdoba, Granada, Huelva, Jaén, Málaga y Sevilla. Su capital es Sevilla.\nCada provincia tiene municipios (pueblos y ciudades), gobernados por un ayuntamiento con un alcalde o alcaldesa.",
 [mc("¿Cuántas provincias tiene Andalucía?", "8", ["6", "10"]),
  mc("¿Cuál es la capital de Andalucía?", "Sevilla", ["Granada", "Málaga"]),
  mc("¿Cuántas comunidades autónomas tiene España?", "17", ["8", "50"]),
  mc("¿Cuáles son las ciudades autónomas de España?", "Ceuta y Melilla", ["Madrid y Barcelona", "Cádiz y Huelva"], **W),
  mc("¿Quién gobierna un municipio?", "el ayuntamiento", ["el rey", "el colegio"]),
  mc("¿Cuál de estas NO es una provincia andaluza?", "Badajoz", ["Jaén", "Huelva"]),
  mc("¿Cuántas provincias tiene España?", "50", ["17", "8"]),
  mc("La persona que preside el ayuntamiento es…", "el alcalde o la alcaldesa", ["el presidente del Gobierno", "el director"], **W),
  match("Une cada monumento con su provincia", [["Alhambra", "Granada"], ["Mezquita", "Córdoba"], ["Giralda", "Sevilla"], ["Alcazaba", "Almería"]]),
  tf("Andalucía es la comunidad autónoma con más habitantes de España.", True)])
lv(2, "and", "Instituciones y Estatuto", "⚖️", "Cómo nos organizamos",
 "La Constitución de 1978 es la ley más importante de España. El jefe del Estado es el rey.\nAndalucía se rige por su Estatuto de Autonomía. Sus instituciones forman la Junta de Andalucía: el Parlamento (hace las leyes andaluzas), el presidente o presidenta y el Consejo de Gobierno.\nEl Día de Andalucía es el 28 de febrero. La bandera es verde y blanca, y el himno empieza «La bandera blanca y verde…». Blas Infante es considerado el padre de la patria andaluza.",
 [mc("¿Cuál es la ley más importante de España?", "la Constitución", ["el Estatuto", "una ordenanza"]),
  mc("¿Qué ley propia tiene Andalucía?", "el Estatuto de Autonomía", ["la Constitución", "el reglamento del cole"], **W),
  mc("¿Qué día se celebra el Día de Andalucía?", "28 de febrero", ["6 de diciembre", "12 de octubre"]),
  mc("¿De qué colores es la bandera de Andalucía?", "verde y blanca", ["roja y amarilla", "azul y blanca"]),
  mc("¿Quién hace las leyes de Andalucía?", "el Parlamento de Andalucía", ["el ayuntamiento", "el rey"], **W),
  mc("¿Cómo se llama el conjunto de instituciones que gobiernan Andalucía?", "Junta de Andalucía", ["Diputación de España", "Consejo escolar"], **W),
  mc("¿A quién se considera el padre de la patria andaluza?", "Blas Infante", ["Federico García Lorca", "Trajano"]),
  mc("¿En qué año se aprobó la Constitución española?", "1978", ["1492", "2020"]),
  tf("En España, las personas mayores de edad votan para elegir a sus representantes.", True),
  mc("¿Quién es el jefe del Estado en España?", "el rey", ["el alcalde", "el presidente de la Junta"])])
lv(3, "and", "Patrimonio y cultura andaluza", "💃", "Nuestro patrimonio",
 "El patrimonio son los bienes naturales y culturales que heredamos y debemos cuidar.\nEl flamenco es Patrimonio Cultural Inmaterial de la Humanidad: cante, toque (guitarra) y baile.\nEl pueblo gitano, presente en Andalucía desde hace más de 500 años, ha aportado mucho a nuestra cultura, como al flamenco. El 22 de noviembre es el Día de los Gitanos Andaluces.\nTradiciones: la Semana Santa, las ferias, el Rocío, los carnavales de Cádiz, las cruces de mayo, los patios de Córdoba.",
 [mc("¿Qué arte andaluz es Patrimonio de la Humanidad?", "el flamenco", ["la ópera", "el ballet"]),
  mc("¿Qué partes tiene el flamenco?", "cante, toque y baile", ["solo canto", "pintura y escultura"], **W),
  mc("¿Qué carnaval andaluz es muy famoso por sus chirigotas?", "el de Cádiz", ["el de Jaén", "el de Huelva"]),
  mc("La fiesta de los patios llenos de flores es típica de…", "Córdoba", ["Almería", "Huelva"]),
  mc("¿Qué es el patrimonio?", "los bienes que heredamos y debemos cuidar", ["el dinero del banco", "un tipo de comida"], **W),
  mc("¿Qué día se celebra el Día de los Gitanos Andaluces?", "22 de noviembre", ["28 de febrero", "1 de enero"]),
  tf("El pueblo gitano ha aportado mucho a la cultura andaluza.", True),
  match("Une cada tradición con su ciudad", [["Feria de Abril", "Sevilla"], ["Carnaval", "Cádiz"], ["Patios", "Córdoba"]]),
  mc("La romería del Rocío se celebra en…", "Almonte (Huelva)", ["Ronda (Málaga)", "Úbeda (Jaén)"]),
  tf("Respetar las costumbres de otras culturas nos enriquece a todos.", True)])
# ===== Convivencia
lv(1, "ciu", "Trabajos y sectores", "👩‍🌾", "Los sectores económicos",
 "Sector primario: obtiene recursos de la naturaleza (agricultura, ganadería, pesca, minería). En Andalucía, el olivar de Jaén y los invernaderos de Almería.\nSector secundario: transforma las materias primas en productos (fábricas, construcción).\nSector terciario: ofrece servicios (turismo, comercio, sanidad, educación, transporte). Es el que más trabajo da en Andalucía.",
 [mc("La agricultura pertenece al sector…", "primario", ["secundario", "terciario"]),
  mc("Una fábrica de aceite pertenece al sector…", "secundario", ["primario", "terciario"]),
  mc("Un médico trabaja en el sector…", "terciario", ["primario", "secundario"]),
  mc("¿Qué provincia es famosa por sus olivares?", "Jaén", ["Cádiz", "Huelva"]),
  mc("Los invernaderos de verduras son típicos de…", "Almería", ["Córdoba", "Jaén"]),
  mc("El turismo pertenece al sector…", "terciario", ["primario", "secundario"]),
  match("Une cada trabajo con su sector", [["pescador", "primario"], ["obrero de una fábrica", "secundario"], ["maestra", "terciario"]]),
  mc("La pesca pertenece al sector…", "primario", ["secundario", "terciario"]),
  tf("El sector que más empleo da en Andalucía es el de servicios.", True),
  mc("Transformar el trigo en pan es una actividad del sector…", "secundario", ["primario", "terciario"])])
lv(2, "ciu", "El dinero y el consumo responsable", "🪙", "Usar bien el dinero",
 "El dinero sirve para intercambiar bienes y servicios. Se puede pagar en efectivo (billetes y monedas), con tarjeta o con el móvil.\nIngresos: el dinero que entra. Gastos: el que sale. Ahorro: lo que guardamos.\nAntes de comprar, piensa: ¿lo necesito o solo lo deseo? Comparar precios y no malgastar es consumir de forma responsable.\nLa publicidad intenta convencernos de comprar: hay que pensar con calma.",
 [mc("El dinero que guardamos para el futuro es…", "ahorro", ["gasto", "deuda"]),
  mc("El dinero que se recibe por trabajar es un…", "ingreso", ["gasto", "regalo"]),
  mc("Comprar una entrada de cine es un…", "gasto", ["ingreso", "ahorro"]),
  mc("Antes de comprar algo conviene preguntarse…", "¿lo necesito de verdad?", ["¿es el más caro?", "¿lo anuncian en la tele?"], **W),
  tf("La publicidad siempre dice toda la verdad sobre un producto.", False, "Intenta convencernos; hay que pensar con calma."),
  mc("¿Qué es consumir de forma responsable?", "comprar lo necesario y sin malgastar", ["comprar todo lo que ves", "tirar lo que no usas"], **W),
  mc("¿Cuál NO es una forma de pagar?", "con una sonrisa", ["en efectivo", "con tarjeta"]),
  mc("Si ahorras 2 € cada semana durante 10 semanas, tendrás…", "20 €", ["12 €", "2 €"]),
  tf("Comparar precios antes de comprar ayuda a ahorrar.", True),
  mc("Una necesidad básica es…", "la comida", ["un videojuego", "unas zapatillas de marca"])])
lv(3, "ciu", "Seguridad vial", "🚦", "Moverse con seguridad",
 "Como peatones: cruzar por el paso de cebra, mirar a ambos lados, respetar los semáforos y caminar por la acera.\nEn bici o patinete: casco, luces y timbre; ir por el carril bici.\nEn coche: cinturón siempre y, si mides menos de 1,35 m, sistema de retención infantil (silla o alzador).\nSeñales: las redondas rojas prohíben, las triangulares avisan de un peligro, las azules informan u obligan.",
 [mc("¿Por dónde debes cruzar la calle?", "por el paso de cebra", ["por donde quieras", "entre los coches"]),
  mc("Si el semáforo de peatones está en rojo…", "esperas", ["cruzas corriendo", "cierras los ojos"]),
  mc("¿Qué debes llevar siempre al ir en bici?", "casco", ["chanclas", "auriculares"]),
  mc("En el coche, siempre debes llevar…", "el cinturón abrochado", ["la ventanilla abierta", "los pies en el asiento"], **W),
  mc("Las señales triangulares…", "avisan de un peligro", ["prohíben", "informan de un hotel"]),
  mc("Las señales redondas con borde rojo…", "prohíben algo", ["avisan de un peligro", "indican una gasolinera"]),
  mc("¿Por dónde deben caminar los peatones?", "por la acera", ["por la carretera", "por el carril bici"]),
  tf("Antes de cruzar hay que mirar a la izquierda y a la derecha.", True),
  mc("Una ciudad con carriles bici y buen transporte público tiene una movilidad…", "sostenible", ["peligrosa", "ruidosa"]),
  tf("Se puede jugar a la pelota en la carretera si no viene ningún coche.", False)])
lv(4, "ciu", "Internet seguro", "💻", "Navegar con seguridad",
 "En internet, nunca compartas datos personales (dirección, teléfono, contraseñas, fotos) con desconocidos.\nUsa contraseñas difíciles y no las cuentes, salvo a tu familia.\nSi algo te hace sentir mal o alguien te molesta (ciberacoso), cuéntaselo enseguida a un adulto de confianza.\nNo todo lo que hay en internet es verdad: compara con otras fuentes.\nTrata a los demás con respeto también en internet, y descansa de las pantallas.",
 [mc("Si un desconocido te pide tu dirección por internet…", "no se la das y avisas a un adulto", ["se la das", "le mandas una foto"], **W),
  mc("Una buena contraseña es…", "larga y difícil de adivinar", ["tu nombre", "1234"]),
  mc("Si alguien te insulta por internet, debes…", "contárselo a un adulto de confianza", ["insultarle también", "callártelo"], **W),
  tf("Todo lo que aparece en internet es verdad.", False),
  tf("Hay que tratar a los demás con respeto también en internet.", True),
  mc("Molestar o humillar a alguien por internet se llama…", "ciberacoso", ["ciberjuego", "navegación"]),
  mc("¿Qué datos NO debes compartir en internet?", "tu dirección y tu teléfono", ["tu color favorito", "tu libro preferido"], **W),
  mc("Para comprobar si una noticia es cierta, conviene…", "compararla con otras fuentes", ["creérsela sin más", "compartirla rápido"], **W),
  tf("Es bueno descansar de las pantallas cada cierto tiempo.", True),
  mc("Si una página te pide descargar algo raro, lo mejor es…", "preguntar a un adulto", ["descargarlo", "darle a todo que sí"])])

island = {"id": "sociedad", "name": "Planeta de los Mapas", "short": "Sociedad", "emoji": "🏛️", "color": "#c9822b",
  "description": "El universo y los mapas, el clima y el relieve, la Prehistoria y Roma, Andalucía y la convivencia.",
  "zones": zones, "levels": L}
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(island, ensure_ascii=False, indent=1), encoding='utf-8')
print(f"{OUT.name}: {len(L)} niveles, {sum(len(l['items']) for l in L)} preguntas")
