"""Dibujos de las preguntas de 6º. Se suman a los de 5º. Las piezas con data-z se pueden tocar."""
import math
from dibujos5 import *
from dibujos5 import _EUR, _ESP, _base, _mundo, _J
from dibujos5 import F as _F, T as _T

_P = lambda cx, cy, r, g: f'{cx + r * math.cos(math.radians(g)):.1f} {cy + r * math.sin(math.radians(g)):.1f}'
def circular(n):
    """Sector, corona, segmento o semicírculo coloreado dentro del círculo."""
    c = 'fill="#f5a623" stroke="#1b2a38" stroke-width="4" stroke-linejoin="round"'
    d = {'sector': f'<path d="M110 95L{_P(110, 95, 76, -70)}A76 76 0 0 1 {_P(110, 95, 76, 10)}Z" {c}/>',
         'semicírculo': f'<path d="M34 95A76 76 0 0 1 186 95Z" {c}/>',
         'segmento': f'<path d="M{_P(110, 95, 76, -150)}A76 76 0 0 1 {_P(110, 95, 76, -30)}Z" {c}/>',
         'corona': f'<path fill-rule="evenodd" d="M110 19a76 76 0 1 0 .1 0ZM110 55a40 40 0 1 1 -.1 0Z" {c}/>'}[n]
    return svg(220, 190, CIRC + d)
def recta_circ(n):
    y = {'exterior': 168, 'tangente': 146, 'secante': 118}[n]
    return svg(220, 180, f'<circle cx="110" cy="80" r="66" fill="#fff3d0" stroke="#1b2a38" stroke-width="5"/>' + linea(f"M12 {y}H208", "#d92626"))
def dos_circ(n):
    x = {'concéntricas': 0, 'secantes': 62, 'tangentes': 88, 'exteriores': 108}[n]; r1, r2 = (52, 24) if not x else (44, 44); a = 120 - x / 2
    return svg(240, 120, f'<circle cx="{a}" cy="60" r="{r1}" fill="none" stroke="#1f6fd1" stroke-width="5"/><circle cx="{a + x}" cy="60" r="{r2}" fill="none" stroke="#d92626" stroke-width="5"/>')
_V5 = [_P(100, 100, 84, -90 + 72 * i) for i in range(5)]
ESTRELLA = svg(200, 190, f'<path d="M{"L".join(_V5)}Z" fill="#ffe9a8" {_T}/><path d="M{_V5[0]}L{_V5[2]}L{_V5[4]}L{_V5[1]}L{_V5[3]}Z" fill="none" stroke="#d92626" stroke-width="3"/>')
def cubitos(a, b, c):
    """Prisma de a × b × c cubitos."""
    s, k = 34, 14; o = ''
    for z_ in range(b - 1, -1, -1):
        for y in range(c):
            for x in range(a):
                X, Y = 8 + x * s + z_ * k, 8 + (b - 1) * k + k + (c - 1 - y) * s - z_ * k
                o += f'<path d="M{X} {Y}h{s}v{s}h-{s}z" fill="#ffd98a" {_F}/><path d="M{X} {Y}l{k} -{k}h{s}l-{k} {k}z" fill="#ffefc4" {_F}/><path d="M{X + s} {Y}l{k} -{k}v{s}l-{k} {k}z" fill="#f0b957" {_F}/>'
    return svg(a * s + b * k + 16, c * s + b * k + 16, o)
def _lineas(series, meses='EFMAM', top=60):
    y = lambda v: 150 - v / top * 130; X = lambda i: 58 + i * 54
    o = ''.join(f'<path d="M34 {y(v):.0f}H292" stroke="{"#d9ceb0" if v else "#1b2a38"}" stroke-width="{1.5 if v else 3}"/><text x="28" y="{y(v) + 5:.0f}" font-size="13" font-weight="700" text-anchor="end" fill="#1b2a38">{v}</text>' for v in range(0, top + 1, 10))
    for c, v in series: o += f'<path d="M{"L".join(f"{X(i)} {y(a):.1f}" for i, a in enumerate(v))}" fill="none" stroke="{c}" stroke-width="5" stroke-linejoin="round"/>' + ''.join(f'<circle cx="{X(i)}" cy="{y(a):.1f}" r="5.5" fill="{c}"/>' for i, a in enumerate(v))
    return svg(300, 178, o + ''.join(f'<text x="{X(i)}" y="172" font-size="16" font-weight="700" text-anchor="middle" fill="#1b2a38">{m}</text>' for i, m in enumerate(meses)))
DOSLINEAS = _lineas([('#1f6fd1', [10, 20, 30, 40, 50]), ('#d92626', [50, 40, 30, 25, 20])])

# Mapas de Europa
_FIS = _J('europa-fisica.json')
def _eur(color, tap=(), extra=''):
    o = f'<rect width="{_EUR["ancho"]}" height="{_EUR["alto"]}" rx="8" fill="#a9d8f0"/>'
    for i, (n, c) in enumerate(_EUR['paises'].items()): o += f'<path{f" data-z={chr(34)}{n}{chr(34)}" if n in tap else ""} d="{c["d"]}" fill="{color(i, n, c)}" stroke="#5b4a33" stroke-width=".7" stroke-linejoin="round"/>'
    return svg(_EUR['ancho'], _EUR['alto'], o + extra)
_GRANDES = ['España', 'Portugal', 'Francia', 'Italia', 'Alemania', 'Reino Unido', 'Irlanda', 'Noruega', 'Suecia', 'Finlandia', 'Polonia', 'Ucrania', 'Rumania', 'Grecia', 'Islandia', 'Austria', 'Suiza', 'Bulgaria', 'Dinamarca', 'Países Bajos', 'Bélgica', 'Hungría', 'República Checa', 'Rusia']
def europa(): return _eur(lambda i, n, c: TIERRA[i % 6] if c['europa'] else '#e7e2d6', _GRANDES)
def union_europea(): return _eur(lambda i, n, c: '#5b8fe0' if c['ue'] else '#efe8d8', _GRANDES)
def europa_rios(): return _eur(lambda i, n, c: '#f4ecd4', (), ''.join(f'<g data-z="{n}"><path d="{d}" fill="none" stroke="#fff" stroke-opacity=".01" stroke-width="12"/><path d="{d}" fill="none" stroke="#1f6fd1" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></g>' for n, d in _FIS['rios'].items()))
def europa_relieve(): return _eur(lambda i, n, c: '#dcecb8', (), ''.join(f'<g data-z="{n}"><path d="{d}" fill="none" stroke="#fff" stroke-opacity=".01" stroke-width="14"/><path d="{d}" fill="none" stroke="#8a5a34" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="{d}" fill="none" stroke="#d9b08a" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 5"/></g>' for n, d in _FIS['sierras'].items()))

# Ciencias
VOLCAN = svg(260, 200, '<rect width="260" height="200" rx="8" fill="#d8ecf7"/><path d="M0 150H260V200H0Z" fill="#c79a6b"/>'
    + z('cámara de magma', f'<ellipse cx="130" cy="176" rx="62" ry="20" fill="#e8481f" {_F}/>') + f'<path d="M20 152L104 52H156L240 152Z" fill="#8d6e5a" {_F}/>'
    + z('chimenea', f'<path d="M120 164V58H140V164Z" fill="#ff8a1f" {_F}/>') + z('lava', f'<path d="M146 54L168 60L206 132L190 140L158 84Z" fill="#f2411d" {_F}/>')
    + z('cráter', f'<ellipse cx="130" cy="53" rx="30" ry="9" fill="#5a3a2a" {_F}/>') + z('nube de ceniza', f'<path transform="translate(0 7)" d="M92 34a16 16 0 0 1 14-24a22 22 0 0 1 42-2a16 16 0 0 1 20 24a14 14 0 0 1-22 8h-36a13 13 0 0 1-18-6Z" fill="#9aa3ad" {_F}/>'))
def _bomb(x, y, on=True): return f'<circle cx="{x}" cy="{y}" r="17" fill="{"#ffd84d" if on else "#e9edf2"}" {_F}/><path d="M{x - 8} {y + 5}l4-10 4 8 4-8 4 10" fill="none" stroke="#1b2a38" stroke-width="2.5"/>'
_PILA = lambda x, y: f'<rect x="{x}" y="{y}" width="48" height="28" rx="5" fill="#57a83d" {_F}/><text x="{x + 24}" y="{y + 20}" font-size="17" font-weight="700" text-anchor="middle" fill="#fff">− +</text>'
SERIE = svg(260, 150, linea('M40 40H220V120H40Z', '#c0392b', 5) + _bomb(95, 40) + _bomb(165, 40) + _PILA(106, 106))
PARALELO = svg(260, 190, linea('M40 30H220V160H40ZM40 92H220', '#c0392b', 5) + _bomb(130, 30) + _bomb(130, 92) + _PILA(106, 146))
def _rueda(x, y, r, n, c):
    p = []
    for i in range(n):
        for a, k in ((-.3, r - 6), (-.18, r + 5), (.18, r + 5), (.3, r - 6)): t = 2 * math.pi * (i + a) / n; p.append(f'{x + k * math.cos(t):.1f} {y + k * math.sin(t):.1f}')
    return f'<path d="M{"L".join(p)}Z" fill="{c}" {_F}/><circle cx="{x}" cy="{y}" r="7" fill="#fff" {_F}/>'
ENGRANAJES = svg(260, 150, _rueda(88, 78, 54, 16, '#f5b544') + _rueda(173, 78, 27, 8, '#5b9be8') + '<text x="88" y="112" font-size="15" font-weight="700" text-anchor="middle" fill="#1b2a38">16 dientes</text><text x="206" y="126" font-size="15" font-weight="700" text-anchor="middle" fill="#1b2a38">8 dientes</text>')
DENSIDAD = svg(180, 210, f'<path d="M40 14V190H140V14" fill="none" {_T}/>' + z('aceite', '<rect x="43" y="40" width="94" height="48" fill="#f7d14a"/>') + z('agua', '<rect x="43" y="88" width="94" height="52" fill="#7cc4f0"/>') + z('miel', '<rect x="43" y="140" width="94" height="47" fill="#c9771c"/>'))
