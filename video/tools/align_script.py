"""Sostituisce le parole riconosciute con quelle esatte del copione, tenendo i tempi di Whisper.
Uso: align_script.py <id> <copione.txt>  (frasi separate da ' / ')"""
import difflib, json, re, sys
vid, path = sys.argv[1:3]
P = f'src/clone/{vid}.json'; d = json.load(open(P))
rec = []
for s in d['segs']:
    for w in s['words']:
        if rec and w[2][0] in "'’": rec[-1] = [rec[-1][0], w[1], rec[-1][2] + w[2]]
        else: rec.append(list(w))
script = [w for w in open(path).read().split() if w != '/']
n = lambda w: re.sub(r'[^a-zàèéìòù0-9]', '', w.lower())
out = []
for op, a0, a1, b0, b1 in difflib.SequenceMatcher(None, [n(r[2]) for r in rec], [n(w) for w in script], autojunk=False).get_opcodes():
    ws = script[b0:b1]
    if op == 'equal': out += [[rec[a0 + i][0], rec[a0 + i][1], w] for i, w in enumerate(ws)]; continue
    if not ws: continue
    t0 = rec[a0][0] if a1 > a0 else out[-1][1]; t1 = rec[a1 - 1][1] if a1 > a0 else (rec[a0][0] if a0 < len(rec) else d['dur'])
    tot = sum(len(w) for w in ws); t = t0
    print(vid, op, [r[2] for r in rec[a0:a1]], '->', ws, round(t0, 2), round(t1, 2))
    for w in ws:
        e = t + (t1 - t0) * len(w) / tot; out.append([round(t, 2), round(e, 2), w]); t = e
segs, cur = [], []
for w in out:
    cur.append(w)
    if re.search(r'[.?!]$', w[2]): segs.append(cur); cur = []
if cur: segs.append(cur)
d['segs'] = [{'t0': s[0][0], 't1': s[-1][1], 'text': ' '.join(w[2] for w in s), 'words': s} for s in segs]
json.dump(d, open(P, 'w'), ensure_ascii=False)
