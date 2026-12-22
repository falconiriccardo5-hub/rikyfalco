#!/usr/bin/env python3
"""Sound design a effetti registrati, agganciati al fotogramma (niente musica).
Uso: sound_design.py <id_uscita> <id_voce>
Copione dei suoni: src/clone/<id_uscita>_suoni.json = {"suoni": [...], "silenzi": [[da, a], ...]}
 ogni suono: {"t": secondi in cui si deve SENTIRE il colpo, "s": "nome" o ["preferito","riserva"], "db": volume rispetto alla voce (0 = come la voce),
   "pan": -1..1 o [da, a], "st": semitoni, "da"/"dur": ritaglio del file in secondi, "inizio": true = t è l'inizio e non il colpo,
   "rev": al contrario, "hp"/"lp": tagli in Hz, "in"/"out": dissolvenze, "voce": false = non abbassarlo sotto la voce}
File in audio/sfx/<nome>.mp3 (non in git). 'syn:<funzione>' usa i suoni sintetici di make_audio.py."""
import json, os, subprocess, sys, wave
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import make_audio as M
R = os.path.join(H, '..'); K, VO = sys.argv[1:3]; SR = M.SR
DUR = json.load(open(f'{R}/src/clone/{VO}.json'))['dur']; N = int((DUR + 1.5) * SR)
SYN = {'step': lambda: M.thud(.12, 150), 'beep': lambda: M.beep(880, .09), 'stretch': lambda: M.fade(np.sin(2 * np.pi * np.cumsum(np.linspace(200, 520, int(.6 * SR))) / SR) * .4, .02, .12),
       'scribble': lambda: M.scribble(.8), 'stamp': M.stamp, 'tick': lambda: M.tick(1900)}
def band(x, lo=None, hi=None):  # filtro morbido in frequenza, senza spostare i tempi
    n = x.shape[0]; F = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(n, 1 / SR); g = np.ones_like(f)
    if lo: g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** 6)
    if hi: g *= 1 / np.sqrt(1 + (f / hi) ** 6)
    return np.fft.irfft(F * g[:, None], n, axis=0)
CACHE = {}
def load(names):
    for s in ([names] if isinstance(names, str) else names):
        if s in CACHE: return s, CACHE[s]
        if s.startswith('syn:'):
            m = SYN[s[4:]](); CACHE[s] = np.stack([m, m], 1); return s, CACHE[s]
        p = f'{H}/sfx/{s}.mp3'
        if os.path.exists(p):
            r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', p, '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
            CACHE[s] = np.frombuffer(r, '<f4').reshape(-1, 2).astype(float); return s, CACHE[s]
    raise SystemExit(f'manca il suono {names}')
def env(x, ms=12):
    h = int(ms * SR / 1000); p = (x ** 2).mean(1); return np.sqrt(np.convolve(p, np.ones(h) / h, 'same') + 1e-12)
with wave.open(f'{R}/public/clone/{VO}_voce.wav') as w:
    a = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768; a = a.reshape(-1, w.getnchannels()).mean(1); sr = w.getframerate()
if sr != SR: a = np.interp(np.arange(int(len(a) * SR / sr)) / SR, np.arange(len(a)) / sr, a)
v = np.zeros(N); v[:min(len(a), N)] = a[:N]; v = M.hp(v, 75)
hop = int(.05 * SR); act = np.array([np.sqrt((v[i:i+hop] ** 2).mean()) for i in range(0, N - hop, hop)]); v *= .126 / np.sqrt((act[act > act.max() * .15] ** 2).mean())  # voce a -18 dB
VREF = .126; GAIN = float(os.environ.get('GAIN', 3))
spec = json.load(open(f'{R}/src/clone/{K}_suoni.json')); duck, free = np.zeros((N, 2)), np.zeros((N, 2)); log = []
for e in spec['suoni']:
    name, x = load(e['s']); x = x.copy()
    if e.get('rev'): x = x[::-1].copy()
    i0 = int(e.get('da', 0) * SR); x = x[i0:]
    if e.get('st'):
        k = 2 ** (e['st'] / 12); n = int(len(x) / k); q = np.arange(n) * k; x = np.stack([np.interp(q, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    if e.get('hp') or e.get('lp'): x = band(x, e.get('hp'), e.get('lp'))
    if e.get('inizio'):  # salta il silenzio in testa al file
        q = env(x); x = x[max(0, int(np.argmax(q > q.max() * .1)) - 150):]
    if 'dur' in e: x = x[:int(e['dur'] * SR)]
    en = env(x); pk = en.max()
    if not e.get('inizio'):  # l'attacco: dove si sente il colpo
        aria = e.get('aria') or name in ('whoosh', 'whoosh2', 'whdown', 'slice', 'swish', 'flick', 'riser', 'rewind', 'page', 'whip', 'whthud', 'es_lama', 'es_invio', 'es_porta')
        hit = int(np.argmax(en > pk * (.7 if aria else .3)))  # i colpi contano dall'attacco, i soffi dal culmine
    else: hit = 0
    fi, fo = int(e.get('in', .002) * SR), int(e.get('out', .03) * SR); fi, fo = min(fi, len(x) // 2), min(fo, len(x) // 2)
    x[:fi] *= np.linspace(0, 1, fi)[:, None]; x[len(x) - fo:] *= (np.linspace(1, 0, fo) ** 1.5)[:, None]
    x *= VREF * 10 ** ((e['db'] + GAIN) / 20) / pk
    top = VREF * 10 ** ((e['db'] + GAIN) / 20) * 3.2; x = np.tanh(x / top) * top  # doma i picchi secchi senza togliere corpo
    p = e.get('pan', 0); p = np.linspace(*p, len(x)) if isinstance(p, list) else np.full(len(x), float(p))
    x = x * np.stack([np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)], 1) * 1.414
    s = int(e['t'] * SR) - hit; o = max(0, -s); s = max(0, s); m = min(len(x) - o, N - s)
    (free if e.get('voce') is False else duck)[s:s+m] += x[o:o+m]; log.append((e['t'], name))
# sotto la voce scendono solo le frequenze delle parole: bassi e aria degli effetti restano
ve = M.voice_env(v); mid = band(duck, 260, 4800); fx = duck - mid * (.62 * ve)[:, None] + free
for a0, a1 in spec.get('silenzi', []):  # un attimo di vuoto prima del colpo
    g = np.ones(N); i, j = int(a0 * SR), int(a1 * SR); r = int(.03 * SR); g[i:j] = .04; g[i-r:i] = np.linspace(1, .04, r); g[j:j+int(.004*SR)] = np.linspace(.04, 1, int(.004*SR)); fx *= g[:, None]
ir = M.reverb_ir(); wet = np.stack([M.fftconv(fx[:, 0], ir)[:N], M.fftconv(fx[:, 1], np.roll(ir, 211))[:N]], 1); fx = fx + band(wet, 300, 7000) * .07
y = np.tanh((fx + v[:, None]) * 1.6) / 1.6
rr = []
for i in range(0, N - hop, hop):
    a1 = np.sqrt((v[i:i+hop] ** 2).mean())
    if a1 > .04: rr.append(20 * np.log10(a1 / (np.sqrt((fx[i:i+hop] ** 2).mean()) + 1e-9)))
print(f'{len(log)} suoni | voce sopra gli effetti: mediana {np.median(rr):+.1f} dB, momenti più carichi (10%) {np.percentile(rr, 10):+.1f} dB')
def save(p, z):
    with wave.open(p, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(z, -1, 1) * 32767).astype('<i2').tobytes())
out = f'{R}/public/clone/{K}_mix.wav'; save(out + '.raw.wav', y / np.abs(y).max() * .89)
if os.environ.get('STEM'): save(os.environ['STEM'], fx)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', out + '.raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), '-t', str(DUR), out], check=True)
os.remove(out + '.raw.wav'); print('scritto', out)
