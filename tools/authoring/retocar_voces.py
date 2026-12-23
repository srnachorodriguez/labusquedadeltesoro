"""Repasa las voces recién grabadas de un curso: recorta silencios de más y dice cuáles han salido cortadas.
Uso: python tools/authoring/retocar_voces.py <curso>            solo informa
     python tools/authoring/retocar_voces.py <curso> --aplicar  recorta los silencios y aparta las cortadas en build/voces-repetir-N/
Las apartadas se graban de nuevo con el mismo comando de siempre (elevenlabs.mjs solo pide lo que falta). Necesita ffmpeg y numpy.
"""
import json
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
ROOT = Path(__file__).resolve().parents[2]
curso, aplicar = sys.argv[1], '--aplicar' in sys.argv
A = ROOT / ('www/audio' if curso == '2' else f'cursos/{curso}/audio')
clips = json.loads((A / 'clips.json').read_text(encoding='utf-8'))
F, PASO = 16000, 160  # ventanas de 10 ms

def mira(f):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(A / f), '-ac', '1', '-ar', str(F), '-f', 's16le', '-'], capture_output=True).stdout
    x = np.frombuffer(b, np.int16) / 32768; n = len(x) // PASO
    if n < 10: return f, 'vacia', []
    e = 20 * np.log10(np.sqrt((x[-n * PASO:].reshape(n, PASO) ** 2).mean(1)) + 1e-6); rel = e - e.max()
    if rel[-3:].max() > -41: return f, 'cortada', []
    on = np.where(rel > -32)[0]; quita = []
    if on[0] > 35: quita.append((0, (on[0] - 5) / 100))
    for a, b in zip(on[:-1], on[1:]):
        if b - a > 95: quita.append(((a + 30) / 100, (b - 15) / 100))
    return f, 'silencios' if quita else '', quita

def recorta(f, quita):
    fuera = '+'.join(f'between(t,{a},{b})' for a, b in quita); tmp = A / ('_' + f)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(A / f), '-af', f"aselect='not({fuera})',asetpts=N/SR/TB", '-b:a', '64k', str(tmp)], check=True); tmp.replace(A / f)

with ThreadPoolExecutor(4) as p: R = [r for r in p.map(mira, clips.values()) if r[1]]
sil = [r for r in R if r[1] == 'silencios']; mal = [r[0] for r in R if r[1] != 'silencios'] + [a for a in sys.argv[2:] if a.endswith('.mp3')]
print(f'{len(clips)} voces · {len(sil)} con silencios de más · {len(mal)} para repetir'); print('Repetir:', ' '.join(mal)); print('Silencios:', ' '.join(r[0] for r in sil))
if aplicar:
    for f, _, q in sil: recorta(f, q)
    D = ROOT / 'build' / f'voces-repetir-{curso}'; D.mkdir(parents=True, exist_ok=True)
    for f in mal: shutil.move(A / f, D / f)
