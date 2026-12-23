"""Trascrive i video dell'archivio per la sezione Skill. Uso: trascrivi.py [parte totale]. Scrive studio/t/<video>.json = [[secondo, frase], ...] e la durata."""
import glob, json, os, re, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
parte, totale = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (0, 1)
os.makedirs('studio/t', exist_ok=True)
m = WhisperModel('small', compute_type='int8', cpu_threads=2)
for f in sorted(glob.glob('video/export/*.mp4'))[parte::totale]:
    out = f"studio/t/{os.path.basename(f)[:-4]}.json"
    if os.path.exists(out):
        continue
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
    audio = np.frombuffer(raw, np.float32)
    parole = []
    if len(audio):
        segs, _ = m.transcribe(audio, language='it', word_timestamps=True, vad_filter=True,
                               initial_prompt='Sono Riccardo, personal trainer. Scrivimi ANALISI o RIPARTO in privato.')
        parole = [(w.start, w.end, w.word.strip()) for s in segs for w in s.words if w.word.strip()]
    frasi, cur = [], []
    for i, (a, b, t) in enumerate(parole):
        cur.append((a, t))
        pausa = i + 1 < len(parole) and parole[i + 1][0] - b > 0.6
        if re.search(r'[.!?…]$', t) or pausa or len(cur) >= 22 or i == len(parole) - 1:
            frasi.append([round(cur[0][0], 1), ' '.join(x[1] for x in cur)]); cur = []
    json.dump({'dur': round(len(audio) / 16000, 1), 'frasi': frasi}, open(out, 'w'), ensure_ascii=False)
    print(os.path.basename(out), len(frasi), flush=True)
print('FINITO', flush=True)
