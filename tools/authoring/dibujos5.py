"""Dibujos de las preguntas de 5º. Las piezas con data-z se pueden tocar."""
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
