"""Dibujos de las preguntas de 5º. Las piezas con data-z se pueden tocar."""
import json
from pathlib import Path
T = 'stroke="#1b2a38" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"'
F = 'stroke="#1b2a38" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"'
def svg(w, h, b): return f'<svg viewBox="0 0 {w} {h}">{b}</svg>'
def poli(p, c="#cfe6c4"): return svg(200, 140, f'<polygon points="{p}" fill="{c}" {T}/>')
EQ, IS, ES, TREC = poli("100,15 40,119 160,119", "#ffd9a0"), poli("100,10 68,125 132,125", "#ffd9a0"), poli("30,120 185,120 65,40", "#ffd9a0"), poli("45,20 45,120 165,120", "#ffd9a0")
CUA, REC, ROM, ROI, TRA, TRZ = poli("55,25 145,25 145,115 55,115"), poli("20,38 180,38 180,105 20,105"), poli("100,8 145,70 100,132 55,70"), poli("60,35 188,35 142,108 14,108"), poli("65,35 135,35 185,112 15,112"), poli("50,30 150,48 180,118 22,100")

def linea(p, c="#1b2a38", w=5): return f'<path d="{p}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
PARALELAS, SECANTES, PERPEND = svg(200, 120, linea("M15 85L165 25") + linea("M35 105L185 45", "#d92626")), svg(200, 120, linea("M15 25L185 95") + linea("M20 90L180 30", "#d92626")), svg(200, 120, linea("M15 60H185") + linea("M100 8V112", "#d92626") + linea("M100 46H114V60", w=3))
SEGMENTO, SEMIRRECTA = svg(200, 60, linea("M35 30H165") + '<circle cx="35" cy="30" r="8" fill="#d92626"/><circle cx="165" cy="30" r="8" fill="#d92626"/>'), svg(200, 60, linea("M35 30H196") + '<circle cx="35" cy="30" r="8" fill="#d92626"/>')

CIRC = '<circle cx="110" cy="95" r="76" fill="#fff3d0" stroke="#1b2a38" stroke-width="4"/>'
def circulo(extra): return svg(220, 190, CIRC + '<circle cx="110" cy="95" r="4" fill="#1b2a38"/>' + extra)
def partes_circulo():
    """Radio, diámetro, cuerda, arco y centro, cada uno de un color y con zona táctil ancha."""
    def t(n, d, c): return f'<g data-z="{n}"><path d="{d}" fill="none" stroke="#fff" stroke-opacity=".01" stroke-width="24"/><path d="{d}" fill="none" stroke="{c}" stroke-width="7" stroke-linecap="round"/></g>'
    return svg(220, 190, CIRC + t("diámetro", "M34 95H186", "#1f6fd1") + t("cuerda", "M58 39H162", "#2f9e44") + t("radio", "M110 95L148 161", "#d92626") + t("arco", "M56 149A76 76 0 0 1 35 105", "#8e44ad") + '<circle data-z="centro" cx="110" cy="95" r="12" fill="#f5a623" stroke="#1b2a38" stroke-width="3"/>')

_L = '<path d="M30 90V20H75V35H46V48H68V62H46V90Z"/>'
def mueve(t, eje=""): return svg(200, 110, f'{eje}<g fill="#9cc4ee">{_L}</g><g fill="#1f6fd1" transform="{t}">{_L}</g>')
SIM, TRAS, GIRO = mueve("translate(200 0) scale(-1 1)", '<path d="M100 5V105" stroke="#d92626" stroke-width="3" stroke-dasharray="7 6"/>'), mueve("translate(100 0)"), mueve("rotate(180 100 55)")

def cuadros(filas, c="#f5b544"):
    """Figura hecha de cuadraditos: lista de cadenas con # donde hay cuadrado."""
    w, h = max(map(len, filas)), len(filas)
    return svg(w * 34 + 8, h * 34 + 8, ''.join(f'<rect x="{4 + x * 34}" y="{4 + y * 34}" width="34" height="34" fill="{c if x < len(f) and f[x] == "#" else "#fff"}" stroke="#1b2a38" stroke-width="{3 if x < len(f) and f[x] == "#" else 1}"/>' for y, f in enumerate(filas) for x in range(w)))

CUBO = svg(180, 170, f'<path d="M25 55H115V145H25Z" fill="#cfe8ff" {T}/><path d="M25 55L65 20H155L115 55Z" fill="#e6f3ff" {T}/><path d="M115 55L155 20V110L115 145Z" fill="#a9d3f7" {T}/>')
PRISMA3 = svg(200, 160, f'<path d="M20 135L55 45L95 135Z" fill="#ffe0b3" {T}/><path d="M55 45L150 20L190 110L95 135Z" fill="#ffc97a" {T}/>')
PIRAMIDE4 = svg(200, 170, f'<path d="M100 15L30 125L115 155Z" fill="#ffe0a0" {T}/><path d="M100 15L115 155L180 115Z" fill="#f0b957" {T}/>')
CILINDRO = svg(160, 180, f'<path d="M30 38V142A50 20 0 0 0 130 142V38" fill="#d8f0c8" {T}/><ellipse cx="80" cy="38" rx="50" ry="20" fill="#eefae4" {T}/>')
CONO = svg(170, 180, f'<path d="M85 14L28 142A57 22 0 0 0 142 142Z" fill="#ffd0dc" {T}/>')
ESFERA = svg(170, 170, f'<circle cx="85" cy="85" r="68" fill="#e2d4f7" {T}/><path d="M17 85A68 22 0 0 0 153 85" fill="none" stroke="#1b2a38" stroke-width="3"/>')

def robot(filas, orden=None):
    """Cuadrícula del robot: R robot (mira a la derecha), X muro, M meta y letras que se pueden tocar."""
    o = ''
    for y, f in enumerate(filas):
        for x, c in enumerate(f):
            X, Y = 4 + x * 50, 4 + y * 50; tap = c.isalpha() and c not in 'RXM'
            o += f'<g{f" data-z={chr(34)}{c}{chr(34)}" if tap else ""}><rect x="{X}" y="{Y}" width="50" height="50" fill="{"#8a94a0" if c == "X" else "#dff0ff" if tap else "#fff7dc"}" stroke="#1b2a38" stroke-width="2"/>'
            if c == 'R': o += f'<text x="{X + 22}" y="{Y + 35}" font-size="27" text-anchor="middle">🤖</text><path d="M{X + 39} {Y + 18}l8 7l-8 7z" fill="#d92626"/>'
            elif c == 'M': o += f'<text x="{X + 25}" y="{Y + 35}" font-size="27" text-anchor="middle">⭐</text>'
            elif tap: o += f'<text x="{X + 25}" y="{Y + 34}" font-size="24" font-weight="700" text-anchor="middle" fill="#1b2a38">{c}</text>'
            o += '</g>'
    return svg(len(filas[0]) * 50 + 8, len(filas) * 50 + 8, o)

# ---------- Mapas (mapas.json, de hacer_mapas.py) ----------
_J = lambda n: json.loads((Path(__file__).parent / n).read_text(encoding='utf-8'))
_ESP, _EUR, _MUN = _J('mapas.json')['espana'], _J('mapas.json')['europa'], _J('mundo.json')['continentes']
TIERRA = ['#f7d794', '#cfe3a8', '#f6c1b0', '#bfe0d2', '#e3cdec', '#ffe0a8']
def _base(relleno, tap):
    o = f'<rect width="{_ESP["ancho"]}" height="{_ESP["alto"]}" rx="8" fill="#a9d8f0"/>'
    for i, (n, c) in enumerate(_ESP['comunidades'].items()): o += f'<path{f" data-z={chr(34)}{n}{chr(34)}" if tap else ""} d="{c["d"]}" fill="{relleno or TIERRA[i % 6]}" stroke="#5b4a33" stroke-width="{.8 if tap else .4}" stroke-linejoin="round"/>'
    return o + '<path d="M164 150H258V190H164Z" fill="none" stroke="#5b4a33" stroke-width=".8" stroke-dasharray="3 2"/>'
def espana(): return svg(_ESP['ancho'], _ESP['alto'], _base(None, True))
def rios():
    AZ = '#1f6fd1'; o = _base('#f4ecd4', False)
    for n, d in _ESP['rios'].items(): o += f'<g data-z="{n}"><path d="{d}" fill="none" stroke="#fff" stroke-opacity=".01" stroke-width="10"/><path d="{d}" fill="none" stroke="{AZ}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></g>'
    return svg(_ESP['ancho'], _ESP['alto'], o)
def relieve():
    o = _base('#dcecb8', False) + '<path data-z="Meseta" d="M62 52L98 44L118 62L112 100L96 122L66 116L52 86Z" fill="#e8c98a" stroke="#a7804a" stroke-width="1" stroke-dasharray="3 2"/>'
    for n, p in _ESP['sierras'].items(): d = 'M' + 'L'.join(f'{x} {y}' for x, y in p); o += f'<g data-z="{n}"><path d="{d}" fill="none" stroke="#fff" stroke-opacity=".01" stroke-width="12"/><path d="{d}" fill="none" stroke="#8a5a34" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="{d}" fill="none" stroke="#d9b08a" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 5"/></g>'
    return svg(_ESP['ancho'], _ESP['alto'], o)
def _mundo(fill, tap, extra=''): return svg(300, 150, '<rect width="300" height="150" rx="8" fill="#a9d8f0"/>' + ''.join(f'<path{f" data-z={chr(34)}{n}{chr(34)}" if tap else ""} d="{d}" fill="{"#fff" if n == "Antártida" else fill}" stroke="#5a7a3a" stroke-width=".7" stroke-linejoin="round"/>' for n, d in _MUN.items()) + extra)
def mundo(): return _mundo('#cfe3a8', True)
def lineas_tierra():
    """Planisferio con sus líneas imaginarias para tocar."""
    g = lambda n, d, c: f'<g data-z="{n}"><path d="{d}" fill="none" stroke="#fff" stroke-opacity=".01" stroke-width="12"/><path d="{d}" fill="none" stroke="{c}" stroke-width="2.4"/></g>'
    return _mundo('#cfe3a8', False, g('ecuador', 'M0 75H300', '#d92626') + g('trópico de Cáncer', 'M0 55.4H300', '#e08a00') + g('trópico de Capricornio', 'M0 94.6H300', '#8e44ad') + g('círculo polar ártico', 'M0 19.6H300', '#1f6fd1') + g('meridiano cero', 'M150 0V150', '#1b2a38'))
def zonas_clima():
    b = lambda n, y, h, c: f'<rect data-z="{n}" x="0" y="{y}" width="300" height="{h}" fill="{c}" fill-opacity=".5"/>'
    return _mundo('#fff7dc', False, b('fría del norte', 0, 19.6, '#4f9fe8') + b('templada del norte', 19.6, 35.8, '#5fb84a') + b('cálida', 55.4, 39.2, '#e8483a') + b('templada del sur', 94.6, 35.8, '#5fb84a') + b('fría del sur', 130.4, 19.6, '#4f9fe8'))
def capas_tierra(): return svg(200, 200, ''.join(f'<circle data-z="{n}" cx="100" cy="100" r="{r}" fill="{c}" stroke="#1b2a38" stroke-width="2.5"/>' for n, r, c in (('atmósfera', 97, '#cfeaff'), ('corteza', 82, '#7fae4e'), ('manto', 68, '#f08a3c'), ('núcleo', 34, '#ffd84d'))))
def climograma(t, p):
    """12 temperaturas y 12 lluvias. Barras azules, lluvia (mm); línea roja, temperatura (°C)."""
    y = lambda v: 150 - v * 1.3; X = lambda i: 45 + i * 19.5
    o = ''.join(f'<path d="M34 {y(v):.0f}H268" stroke="#d9ceb0" stroke-width="1"/><text x="30" y="{y(v) + 4:.0f}" font-size="11" text-anchor="end" fill="#c22c50">{v // 2 if v else 0}</text><text x="272" y="{y(v) + 4:.0f}" font-size="11" fill="#1f6fd1">{v}</text>' for v in (0, 20, 40, 60, 80, 100))
    o += ''.join(f'<rect x="{X(i) - 7:.1f}" y="{y(min(v, 100)):.1f}" width="14" height="{150 - y(min(v, 100)):.1f}" fill="#5aa9ea" stroke="#1b2a38" stroke-width="1.2"/>' for i, v in enumerate(p))
    o += '<path d="M' + 'L'.join(f'{X(i):.1f} {y(v * 2):.1f}' for i, v in enumerate(t)) + '" fill="none" stroke="#d92626" stroke-width="3.5" stroke-linejoin="round"/>'
    return svg(300, 172, o + ''.join(f'<text x="{X(i):.1f}" y="166" font-size="12" font-weight="700" text-anchor="middle" fill="#1b2a38">{m}</text>' for i, m in enumerate('EFMAMJJASOND')) + '<text x="4" y="12" font-size="11" fill="#c22c50">°C</text><text x="280" y="12" font-size="11" fill="#1f6fd1">mm</text>')

# ---------- Cuerpo y ciencia ----------
def z(n, b): return f'<g data-z="{n}">{b}</g>'
OJO = svg(240, 180, '<path d="M20 90Q120 -10 220 90Q120 190 20 90Z" fill="#fff" stroke="#1b2a38" stroke-width="5"/>' + z("iris", '<circle cx="120" cy="90" r="46" fill="#4f9fe8" stroke="#1b2a38" stroke-width="4"/>') + z("pupila", '<circle cx="120" cy="90" r="20" fill="#1b2a38"/>') + z("pestañas", ''.join(f'<path d="M{x} {y}L{x2} {y2}" stroke="#1b2a38" stroke-width="7" stroke-linecap="round"/>' for x, y, x2, y2 in ((62, 50, 48, 28), (90, 40, 82, 14), (120, 36, 120, 8), (150, 40, 158, 14), (178, 50, 192, 28)))))
HUESOS = svg(200, 330, z("cráneo", f'<path d="M68 42a32 32 0 0 1 64 0c0 14-6 18-8 26h-48c-2-8-8-12-8-26Z" fill="#fff" {F}/><circle cx="88" cy="44" r="7" fill="#1b2a38"/><circle cx="112" cy="44" r="7" fill="#1b2a38"/>') + z("columna", ''.join(f'<rect x="93" y="{y}" width="14" height="11" rx="4" fill="#ffe9b0" {F}/>' for y in range(72, 178, 13))) + z("costillas", ''.join(f'<path d="M92 {y}Q{58} {y + 2} {60} {y + 17}M108 {y}Q142 {y + 2} 140 {y + 17}" fill="none" stroke="#1b2a38" stroke-width="9" stroke-linecap="round"/><path d="M92 {y}Q58 {y + 2} 60 {y + 17}M108 {y}Q142 {y + 2} 140 {y + 17}" fill="none" stroke="#cfe8ff" stroke-width="5" stroke-linecap="round"/>' for y in (92, 109, 126))) + z("húmero", f'<rect x="32" y="92" width="14" height="62" rx="7" fill="#ffd0dc" {F}/><rect x="154" y="92" width="14" height="62" rx="7" fill="#ffd0dc" {F}/>') + f'<rect x="27" y="158" width="9" height="52" rx="4" fill="#fff" {F}/><rect x="39" y="158" width="9" height="52" rx="4" fill="#fff" {F}/><rect x="152" y="158" width="9" height="52" rx="4" fill="#fff" {F}/><rect x="164" y="158" width="9" height="52" rx="4" fill="#fff" {F}/>' + z("pelvis", f'<path d="M64 182Q100 172 136 182L124 212H110L100 202L90 212H76Z" fill="#e2d4f7" {F}/>') + z("fémur", f'<rect x="72" y="214" width="16" height="58" rx="8" fill="#d8f0c8" {F}/><rect x="112" y="214" width="16" height="58" rx="8" fill="#d8f0c8" {F}/>') + f'<rect x="73" y="276" width="13" height="50" rx="6" fill="#fff" {F}/><rect x="114" y="276" width="13" height="50" rx="6" fill="#fff" {F}/>')
_CUERPO = f'<path d="M100 8a34 34 0 0 1 34 36c0 18-8 26-12 34v14c34 4 62 18 66 50v118H12V142c4-32 32-46 66-50V78c-4-8-12-16-12-34a34 34 0 0 1 34-36Z" fill="#fbe3cf" {F}/>'
RESPIRA = svg(200, 262, _CUERPO + z("nariz", f'<path d="M100 36l11 20h-22z" fill="#f6b28f" {F}/>') + z("tráquea", f'<rect x="91" y="80" width="18" height="58" rx="6" fill="#cfe8ff" {F}/>') + z("bronquios", f'<path d="M100 134L74 158M100 134L126 158" stroke="#1b2a38" stroke-width="15" stroke-linecap="round"/><path d="M100 134L74 158M100 134L126 158" stroke="#7fc4f0" stroke-width="9" stroke-linecap="round"/>') + z("pulmones", f'<path d="M84 122Q40 124 36 214Q62 226 88 206V164L74 160Z" fill="#f58ba0" {F}/><path d="M116 122Q160 124 164 214Q138 226 112 206V164L126 160Z" fill="#f58ba0" {F}/>') + z("diafragma", f'<path d="M26 238Q100 204 174 238" fill="none" stroke="#1b2a38" stroke-width="13" stroke-linecap="round"/><path d="M26 238Q100 204 174 238" fill="none" stroke="#c0562f" stroke-width="8" stroke-linecap="round"/>'))
DIGIERE = svg(200, 262, _CUERPO + z("boca", f'<ellipse cx="100" cy="58" rx="17" ry="8" fill="#d9435b" {F}/>') + z("esófago", f'<rect x="92" y="78" width="15" height="58" rx="6" fill="#f7b7a3" {F}/>') + z("hígado", f'<path d="M34 146Q74 128 96 142Q92 168 40 172Z" fill="#a4553a" {F}/>') + z("estómago", f'<path d="M100 134Q152 126 156 160Q152 190 106 178Q118 162 100 150Z" fill="#f08aa0" {F}/>') + z("intestino grueso", f'<path d="M46 246V192H154V246" fill="none" stroke="#1b2a38" stroke-width="21" stroke-linejoin="round" stroke-linecap="round"/><path d="M46 246V192H154V246" fill="none" stroke="#e9a15a" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/>') + z("intestino delgado", f'<path d="M66 214H134Q142 222 134 230H70Q62 238 70 246H132" fill="none" stroke="#1b2a38" stroke-width="15" stroke-linecap="round"/><path d="M66 214H134Q142 222 134 230H70Q62 238 70 246H132" fill="none" stroke="#ffc9d3" stroke-width="10" stroke-linecap="round"/>'))
def circuito(cerrado=True, tap=True):
    q = z if tap else (lambda n, b: b); on = '#ffd84d' if cerrado else '#e9edf2'
    return svg(260, 170, q("cable", '<path d="M60 130H30V40H100M160 40H230V130H200M110 130H150" fill="none" stroke="#c0392b" stroke-width="7" stroke-linejoin="round"/>') + q("pila", f'<rect x="58" y="112" width="54" height="36" rx="6" fill="#57a83d" {F}/><rect x="112" y="122" width="7" height="16" fill="#8a94a0" {F}/><text x="72" y="137" font-size="20" font-weight="700" text-anchor="middle" fill="#fff">−</text><text x="99" y="137" font-size="20" font-weight="700" text-anchor="middle" fill="#fff">+</text>') + q("bombilla", (('<path d="M130 2V-8M96 14L88 6M164 14L172 6" stroke="#f5a623" stroke-width="5" stroke-linecap="round"/>') if cerrado else '') + f'<circle cx="130" cy="34" r="29" fill="{on}" {F}/><path d="M118 40l6-14 6 12 6-12 6 14" fill="none" stroke="#1b2a38" stroke-width="3"/><rect x="117" y="60" width="26" height="14" rx="3" fill="#8a94a0" {F}/>') + q("interruptor", f'<rect x="146" y="118" width="58" height="26" rx="6" fill="#fff" {F}/><circle cx="158" cy="131" r="5" fill="#1b2a38"/><circle cx="192" cy="131" r="5" fill="#1b2a38"/><path d="M158 131L{"192 131" if cerrado else "186 104"}" stroke="#1b2a38" stroke-width="6" stroke-linecap="round"/>')).replace('viewBox="0 0 260 170"', 'viewBox="0 -14 260 172"')
