"""Convierte el texto de una ficha en lo que se oye: números, fracciones, decimales, signos, unidades y siglos en letra."""
import re

U = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split()
D = '_ _ _ treinta cuarenta cincuenta sesenta setenta ochenta noventa'.split()
C = '_ ciento doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos'.split()
PARTE = {2: 'medio', 3: 'tercio', 4: 'cuarto', 5: 'quinto', 6: 'sexto', 7: 'séptimo', 8: 'octavo', 9: 'noveno', 10: 'décimo', 100: 'centésimo', 1000: 'milésimo'}
UNIDAD = {'m³': 'metros cúbicos', 'cm³': 'centímetros cúbicos', 'dm³': 'decímetros cúbicos', 'hm²': 'hectómetros cuadrados', 'ha': 'hectáreas', 'km²': 'kilómetros cuadrados', 'm²': 'metros cuadrados', 'cm²': 'centímetros cuadrados', 'dm²': 'decímetros cuadrados', 'km': 'kilómetros', 'hm': 'hectómetros', 'dam': 'decámetros', 'dm': 'decímetros', 'cm': 'centímetros', 'mm': 'milímetros', 'm': 'metros', 'kg': 'kilos', 'hg': 'hectogramos', 'mg': 'miligramos', 'g': 'gramos', 't': 'toneladas', 'kl': 'kilolitros', 'dl': 'decilitros', 'cl': 'centilitros', 'ml': 'mililitros', 'l': 'litros', '€': 'euros', '°C': 'grados', '°': 'grados', 'h': 'horas', 'min': 'minutos', 's': 'segundos'}
ORDINAL = {1: 'primero', 2: 'segundo', 3: 'tercero', 4: 'cuarto', 5: 'quinto', 6: 'sexto', 7: 'séptimo', 8: 'octavo', 9: 'noveno', 10: 'décimo', 20: 'vigésimo', 30: 'trigésimo', 40: 'cuadragésimo', 50: 'quincuagésimo'}
ROMANO = dict(I=1, V=5, X=10, L=50, C=100, D=500, M=1000)
corto = lambda s: re.sub('uno$', 'un', s).replace('veintiun', 'veintiún') if s.endswith('uno') else s

def letras(n):
    if n >= 10**6: return ('un millón' if n < 2 * 10**6 else corto(letras(n // 10**6)) + ' millones') + (' ' + letras(n % 10**6) if n % 10**6 else '')
    if n >= 1000: return ('mil' if n < 2000 else corto(letras(n // 1000)) + ' mil') + (' ' + letras(n % 1000) if n % 1000 else '')
    if n >= 100: return 'cien' if n == 100 else C[n // 100] + (' ' + letras(n % 100) if n % 100 else '')
    return U[n] if n < 30 else D[n // 10] + (' y ' + U[n % 10] if n % 10 else '')
def romano(s):
    v = [ROMANO[c] for c in s]; return sum(-a if a < b else a for a, b in zip(v, v[1:] + [0]))
def fraccion(m):
    a, b = int(m[1]), int(m[2]); p = PARTE.get(b) or letras(b) + 'avo'
    return f"{corto(letras(a))} {p}{'s' if a > 1 else ''}"

SIGLAS = [(r'\bm\. ?c\. ?m\.(?= [A-ZÁÉÍÓÚ]|$|\n)', 'mínimo común múltiplo.'), (r'\bm\. ?c\. ?d\.(?= [A-ZÁÉÍÓÚ]|$|\n)', 'máximo común divisor.'), (r'\bm\. ?c\. ?m\.', 'mínimo común múltiplo'), (r'\bm\. ?c\. ?d\.', 'máximo común divisor'), (r'\b2 = 2/1', 'dos es dos partido por uno'), (r'IX = 9, XL = 40, CM = 900', 'I, equis: nueve. Equis, ele: cuarenta. Ce, eme: novecientos'), (r'\bABBA\b', 'a, be, be, a'), (r'\bkm, kg, €', 'el de kilómetro, el de kilo y el de euro'), (r'\bkm, kg, h\b', 'el de kilómetro, el de kilo y el de hora'),
          (r'\bC/ es una excepción', 'La de calle es una excepción'), (r'(?<=[a-z]) : (?=[a-z])', ' entre '), (r'\bpor cm³', 'por centímetro cúbico'), (r'(\d+),(\d)\2\2…', r'\1 coma \2 \2 \2, y así sin acabar.'), (r'/t/:', 'Suena te:'), (r'/d/:', 'Suena de:'), (r'/id/, con', 'Suena id, con')]
NOMBRE_ROMANO = dict(I='i', V='uve', X='equis', L='ele', C='ce', D='de', M='eme')
def rey(m): n = romano(m[2]); return f"{m[1]} {(ORDINAL.get(n) or letras(n)) if m[1] != 'Isabel' else {1: 'primera', 2: 'segunda'}[n]}"

def habla(t):
    t = t.replace('116 111', 'uno, uno, seis, uno, uno, uno')
    for x, y in SIGLAS: t = re.sub(x, y, t)
    t = re.sub(r'\b(Fernando|Felipe|Carlos|Isabel|Alfonso|Enrique|Abderram[aá]n) ([IVX]+)\b', rey, t)
    t = re.sub(r'\b(\d{4})[-–](\d{4})\b', r'de \1 a \2', t)  # «Lorca (1898-1936)»
    t = re.sub(r'(?<![\wÁÉÍÓÚ])(IX|XL|CM|MMXXVII)\b', lambda m: ', '.join(NOMBRE_ROMANO[c] for c in m[1]), t)  # en la ficha de los romanos se dicen las letras
    t = re.sub(r'^(\d)\. ', lambda m: ['', 'Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto', 'Sexto'][int(m[1])] + ': ', t, flags=re.M)
    t = re.sub(r' \((?:km|m|dm|cm)[²³]\)', '', t); t = t.replace('? +', '¿cuánto? +')
    t = re.sub(r'\b1 (hora|tonelada|posibilidad|década|semana)\b', r'una \1', t); t = re.sub(r'\b1 (minuto|segundo|día|entero|siglo|año|litro)\b', r'un \1', t)
    t = re.sub(r'\bsiglo ([IVXLC]+)\b', lambda m: 'siglo ' + letras(romano(m[1])), t)
    t = re.sub(r'\bsiglos ([IVXLC]+) y ([IVXLC]+)\b', lambda m: f'siglos {letras(romano(m[1]))} y {letras(romano(m[2]))}', t)
    t = re.sub(r'\b(\d+)\.º', lambda m: ORDINAL.get(int(m[1]), letras(int(m[1]))), t)
    t = re.sub(r'(?<=\d)[ \u00a0](?=\d{3}(?!\d))', '', t)
    t = re.sub(r'\b1 : (?=\d{3})', '1 a ', t)  # escalas
    t = re.sub(r'(\d+)/(\d+)', fraccion, t)
    t = re.sub(r'(\d+) : (\d+)', r'\1 entre \2', t); t = re.sub(r'(\d+):00', r'\1 en punto', t); t = re.sub(r'(\d+):(\d\d)', r'\1 y \2', t)
    t = re.sub(r'√(\d+)', r'raíz de \1', t); t = t.replace('√', 'raíz de '); t = re.sub(r'(?<=[°\d]) ?(\d+)′', lambda m: f' {m[1]} minutos', t); t = t.replace('π', 'pi')
    t = re.sub(r'(?<=[\d)])²', ' al cuadrado', t); t = re.sub(r'(?<=[\d)])³', ' al cubo', t)
    t = re.sub(r'(?<=\d)([⁴⁵⁶⁷⁸⁹])', lambda m: ' elevado a ' + letras('⁰¹²³⁴⁵⁶⁷⁸⁹'.index(m[1])), t)
    t = re.sub(r'(\d) ?(' + '|'.join(sorted(map(re.escape, UNIDAD), key=len, reverse=True)) + r')(?![a-zA-Záéíóúñ²³])', lambda m: f'{m[1]} {UNIDAD[m[2]]}', t)
    t = re.sub(r'\b1 (kilómetro|hectómetro|decámetro|decímetro|metro|centímetro|milímetro|kilo|gramo|litro|euro|grado|minuto|segundo|hectogramo)s( cuadrado)?s?', r'un \1\2', t); t = re.sub(r'\b1 (tonelada|hora)s', r'una \1', t)
    t = re.sub(r'(\d+),(\d+)', lambda m: f"{letras(int(m[1]))} coma {'cero ' * (len(m[2]) - len(m[2].lstrip('0')))}{letras(int(m[2]))}", t)
    t = re.sub(r'\d+', lambda m: letras(int(m[0])), t)
    for a, b in (('×', 'por'), (' = ', ' es igual a '), ('−', 'menos'), ('+', 'más'), ('%', 'por ciento'), (' < ', ' es menor que '), (' > ', ' es mayor que ')): t = t.replace(a, b)
    t = re.sub(r' +', ' ', t)
    return re.sub(r'(^|[.?!:] |\n)([a-záéíóú])', lambda m: m[1] + (m[2].upper() if ':' not in m[1] else m[2]), t)
