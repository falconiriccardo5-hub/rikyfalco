#!/usr/bin/env python3
"""Suono del nuovo stile di montaggio: voce + effetti legati ai singoli movimenti (niente musica).
Uso: make_audio_ed.py <id_uscita> <id_voce>   (tempi in src/clone/<id_uscita>_sfx.json = [[secondi, tipo], ...])"""
import json, os, subprocess, sys, wave
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import make_audio as M
R = os.path.join(H, '..'); K, VO = sys.argv[1:3]
DUR = json.load(open(f'{R}/src/clone/{VO}.json'))['dur']
M.TOTAL = int((DUR + 1.5) * M.SR); N, SR = M.TOTAL, M.SR
if M.automation.__defaults__: M.automation.__defaults__ = (N,)
S = M.Bus()
pan = lambda x, a, b: np.linspace(a, b, len(x))
def add(x, t, g=1.0, p=0.0): S.add(x, max(0, t), g, p)
def fx(t, k):
    if k == 'pop': add(M.pop(560), t, .5)
    elif k == 'slide': add(M.swoosh_short(.26, 700, 4200), t - .1, .55)
    elif k == 'stamp': add(M.stamp(), t - .01, .9); add(M.thud(.35, 70), t, .8)
    elif k == 'roll':
        for i in range(16): add(M.tick(1500 + 40 * i), t + .74 * (i / 16) ** .8, .42, -.4 + .05 * i)
        add(M.thud(.2, 110), t + .8, .5)
    elif k == 'night': add(M.whoosh(.9, 2600, 260, .4), t, .5)
    elif k in ('whipR', 'whipL'):
        w = M.whoosh(.5, 500, 6500, .6); s = 1 if k == 'whipR' else -1; add(w, t - .3, .95, pan(w, .8 * s, -.8 * s))
    elif k == 'whipU': add(M.whoosh(.5, 350, 7000, .6), t - .28, .8)
    elif k == 'steps':
        for i in range(4): add(M.thud(.12, 130), t + i * .33, .4, (-1) ** i * .2)
    elif k == 'dash': w = M.whoosh(.4, 900, 7500, .55); add(w, t - .15, .8, pan(w, -.2, .9))
    elif k == 'stretch':
        d = .6; x = M.tt(d); add(M.fade(np.sin(2 * np.pi * np.cumsum(np.linspace(240, 620, len(x)) * (1 + .03 * np.sin(2 * np.pi * 9 * x))) / SR) * .4, .02, .12), t, .32)
    elif k == 'fall': add(M.whoosh(.7, 5200, 380, .6), t - .32, .9); add(M.whoosh(.3, 4000, 500, .5), t + .9, .6)
    elif k == 'impact': add(M.impact(.8, 52, .9), t, .95); add(M.thud(.3, 80), t, .7)
    elif k == 'warp': add(M.bloop(620, 180, .35), t - .16, .6); add(M.whoosh(.5, 400, 2600, .4), t - .25, .6)
    elif k == 'slash': add(M.swoosh_short(.2, 2400, 9000), t - .08, .75)
    elif k == 'thud': add(M.thud(.3, 85), t, .75)
    elif k == 'drain': add(M.deflate(1.2), t, .5)
    elif k == 'low': add(M.bloop(300, 110, .5), t, .6)
    elif k == 'beep': add(M.beep(880, .09), t, .22)
    elif k == 'rewind':
        w = M.whoosh(.75, 500, 5200, .6)[::-1]; add(w, t - .38, .85, pan(w, -.8, .8))
        for i in range(12): add(M.tick(2600 - 110 * i), t - .3 + i * .05, .4, .7 - .12 * i)
    elif k == 'flood': add(M.whoosh(.6, 260, 5200, .6), t - .25, .85); add(M.pop(240, .3, 1.6), t - .1, .8)
    elif k == 'door': add(M.clank(.8, .35), t, .35); w = M.whoosh(.6, 300, 1500, .5); add(w, t + .05, .8)
    elif k == 'page': add(M.flip(.36), t - .12, .9); add(M.flip(.25), t + .1, .5)
    elif k == 'snip': add(M.tick(3200), t - .06, .8); add(M.tick(2300), t + .02, .9); add(M.swoosh_short(.2, 1200, 6000), t, .5)
    elif k in ('ok', 'ok2', 'ok3'): add(M.marimba({'ok': 523.25, 'ok2': 659.26, 'ok3': 783.99}[k], .6), t, .42)
    elif k == 'zip': add(M.swoosh_short(.28, 600, 7000), t - .14, .7)
    elif k == 'tap3':
        for i in range(3): add(M.pop(520 + 110 * i), t + i * .09, .42)
    elif k == 'crumble':
        r = np.random.default_rng(3)
        for i in range(11): add(M.thud(.13, 150 + 18 * (i % 4)), t + i * .035, .4, r.uniform(-.7, .7))
        add(M.whoosh(.5, 3200, 300, .4), t, .5)
    elif k == 'chime': add(M.sparkle(1046.5, 5), t, .4)
    elif k == 'plane': w = M.whoosh(.8, 1200, 5200, .4); add(w, t - .4, .6, pan(w, -.9, .9))
    elif k == 'type':
        for i in range(13): add(M.tick(1750 + 90 * (i % 3)), t + i * .055, .4)
    elif k == 'send': add(M.pop(700), t, .6); add(M.bloop(420, 980, .22), t + .04, .55)
    else: raise SystemExit('effetto sconosciuto: ' + k)
for t, k in json.load(open(f'{R}/src/clone/{K}_sfx.json')): fx(t, k)
ir = M.reverb_ir(); S.L += M.fftconv(S.L, ir)[:N] * .12; S.R += M.fftconv(S.R, np.roll(ir, 211))[:N] * .12
with wave.open(f'{R}/public/clone/{VO}_voce.wav') as w:
    a = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768; ch, sr = w.getnchannels(), w.getframerate()
a = a.reshape(-1, ch).mean(1)
if sr != SR: a = np.interp(np.arange(int(len(a) * SR / sr)) / SR, np.arange(len(a)) / sr, a)
v = np.zeros(N); v[:min(len(a), N)] = a[:N]; v = M.hp(v, 70); v *= .8 / np.abs(v).max()
e = M.voice_env(v); d = 1 - .45 * e; g = .55
L, Q = np.tanh((S.L * g * d + v) * .95), np.tanh((S.R * g * d + v) * .95)
hop = int(.05 * SR); rr = [20 * np.log10(np.sqrt((v[i:i+hop]**2).mean()) / (np.sqrt(((S.L * g * d)[i:i+hop]**2).mean()) + 1e-9)) for i in range(0, N - hop, hop) if np.sqrt((v[i:i+hop]**2).mean()) > .03]
print(f'voce vs effetti: mediana {np.median(rr):+.1f} dB, 10° percentile {np.percentile(rr, 10):+.1f} dB')
out = f'{R}/public/clone/{K}_mix.wav'; pk = max(np.abs(L).max(), np.abs(Q).max())
with wave.open(out + '.raw.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.stack([L / pk, Q / pk], 1) * .89 * 32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', out + '.raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9', '-ar', str(SR), '-t', str(DUR), out], check=True)
os.remove(out + '.raw.wav'); print('scritto', out)
