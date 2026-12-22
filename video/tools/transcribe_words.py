"""Parole con i tempi (faster-whisper) per i reel col clone: src/clone/<id>.json. Uso: transcribe_words.py <id> "<testo del copione>" """
import json, subprocess, sys, wave
import numpy as np
from faster_whisper import WhisperModel
vid, script = sys.argv[1], sys.argv[2]
w = wave.open(f'public/clone/{vid}_voce.wav'); dur = w.getnframes() / w.getframerate()
m = WhisperModel('small', compute_type='int8', cpu_threads=2)
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'public/clone/{vid}_voce.wav', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
segs, _ = m.transcribe(np.frombuffer(raw, np.float32), language='it', word_timestamps=True, initial_prompt=script)
out = []
for s in segs:
    ws = []
    for x in s.words:
        t = x.word.strip()
        if t: ws.append([round(x.start, 2), round(x.end, 2), t])
    if ws: out.append({'t0': ws[0][0], 't1': ws[-1][1], 'text': ' '.join(z[2] for z in ws), 'words': ws})
json.dump({'dur': dur, 'segs': out}, open(f'src/clone/{vid}.json', 'w'), ensure_ascii=False)
print(vid, round(dur, 2)); [print(' ', s['t0'], s['text']) for s in out]
