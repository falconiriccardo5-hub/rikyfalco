"""Crea studio/data.js (dati di partenza di Regia) da archivio, caption e ultima lettura di Metricool.
Uso: python3 studio/gen_data.py <transcript.jsonl> <durate.txt>   (data.js non va su GitHub)"""
import json, re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
exp = root / 'video/export'

def strings(o):
    if isinstance(o, str): yield o
    elif isinstance(o, list):
        for x in o: yield from strings(x)
    elif isinstance(o, dict):
        for x in o.values(): yield from strings(x)

ig = None
for line in open(sys.argv[1], encoding='utf-8'):
    if 'IGRE02' not in line: continue
    for s in strings(json.loads(line)):
        if s.startswith('{"headers":[{"columns":["IGRE02"'): ig = json.loads(s)
cols = ig['headers'][0]['columns']
posts = []
for r in ig['rows']:
    d = dict(zip(cols, r))
    t = d['IGRE02']
    num = lambda k: int(float(d.get(k) or 0))
    posts.append(dict(date=f'{t[:4]}-{t[4:6]}-{t[6:8]}T{t[8:10]}:{t[10:12]}', text=d['IGRE03'], url=d['IGRE06'],
        views=num('IGRE23'), reach=num('IGRE11'), comments=num('IGRE07'), likes=num('IGRE10'), saves=num('IGRE12'), shares=num('IGRE21')))
by_date = {p['date'][:16]: p for p in posts}

def caption_blocks(name):
    s = (exp / name).read_text(encoding='utf-8'); out = {}
    parts = re.split(r'^=== .*?(\S+\.mp4).*===\s*$', s, flags=re.M)
    for i in range(1, len(parts), 2): out[parts[i][:-4]] = parts[i+1].strip()
    return out
caps = {}
caps.update(caption_blocks('reel-storytelling-gennaio-caption.txt'))
caps.update(caption_blocks('reel-nuovo-stile-caption.txt'))

# id file -> (titolo, serie, stato di partenza, data/ora Instagram, nota)
R = [
 ('reel_borsa_suono_nuovo','La borsa alla porta','Concetti in movimento','pubblicato',None,'Uscito il 23/12 alle 12:00'),
 ('reel_cugino_nuovo_stile','Il cugino so-tutto-io','Concetti in movimento','approvato',None,'Caption approvata, data da decidere'),
 ('reel_squat_nuovo_stile','Le ginocchia si cercano','Concetti in movimento','approvato',None,'Caption approvata, data da decidere'),
 ('reel_marta_nuovo_stile','Le sette di sera','Concetti in movimento','approvato',None,'Dice "primo lunedì di gennaio": uscita consigliata il 4/1. Confermare iscrizioni fino al 9/1'),
 ('reel-squat-50-chili-specchio','Squat con 50 chili','Clone','pubblicato','2026-12-05T14:56',''),
 ('reel-gennaio-g1-alluce-valgo','Alluce valgo','Clone','pubblicato','2026-12-01T14:52',''),
 ('reel-gennaio-test-alluce','Test dell\'alluce','Clone','bozza',None,''),
 ('reel-clone-6-tra-cinque-anni','Tra cinque anni','Clone','pubblicato','2026-12-11T17:51',''),
 ('reel-clone-4-pancia-non-solo-crunch','Pancia, non solo crunch','Clone','pubblicato','2026-12-04T17:50',''),
 ('reel-clone-3-impiegato-quattro-settimane','L\'impiegato, 4 settimane','Clone','pubblicato','2026-11-30T17:51',''),
 ('reel-clone-2-hip-thrust','Hip thrust nella schiena','Clone','pubblicato','2026-11-27T17:51',''),
 ('reel-clone-1-schiena-nove-ore','Nove ore seduto','Clone','pubblicato','2026-11-23T17:51',''),
 ('video-info-4-quanti-passi','10.000 passi','Infografici','programmato',None,'Programmato il 27/12 alle 18:50'),
 ('video-info-3-sonno-e-dimagrimento','Sonno e dimagrimento','Infografici','pubblicato','2026-12-09T17:59',''),
 ('video-info-2-mal-di-schiena','Mal di schiena','Infografici','pubblicato','2026-12-02T17:51',''),
 ('video-info-1-muscolo-dopo-30-anni','Muscolo dopo i 30','Infografici','pubblicato','2026-11-25T17:52',''),
 ('video-23-pesi-non-solo-muscoli-premium','Pesi, non solo muscoli','Infografici','pubblicato','2026-11-08T17:16',''),
 ('video-18-40-minuti','40 minuti, due volte','Settimane','pubblicato','2026-11-13T17:52',''),
 ('video-17-dietro-le-quinte','Correzione in tempo reale','Settimane','pubblicato','2026-11-09T09:32',''),
 ('video-16-5-segnali','5 segnali di stallo','Settimane','pubblicato','2026-11-06T17:52',''),
 ('video-15-analizzo-scheda','Analizzo una scheda','Settimane','pubblicato','2026-11-02T09:32',''),
 ('video-14-squat-3-errori','Squat, 3 errori','Settimane','pubblicato','2026-11-05T15:47',''),
 ('video-13-stacchi-rumeni-clone','Stacchi rumeni','Settimane','pubblicato','2026-11-12T18:27',''),
 ('video-11-ti-alleni-da-mesi-voce','Ti alleni da mesi','Settimane','pubblicato','2026-10-16T07:03',''),
 ('video-12-spinte-manubri-3-errori','Spinte con manubri','Settimane','pubblicato','2026-10-19T08:31',''),
]
dur = dict(l.split() for l in open(sys.argv[2]) if len(l.split()) == 2)
names = sorted(p.stem for p in exp.glob('*.mp4'))
known = {r[0] for r in R}
added = dict(l.split()[::-1] for l in open(pathlib.Path(sys.argv[2]).parent / 'dates.txt'))
for n in names:
    if n not in known:
        t = n.replace('reel_', '').replace('video-', 'Video ').replace('-', ' ').replace('_', ' ').capitalize()
        R.append((n, t, 'Versioni e prove', 'archivio', None, ''))
reels = []
for i, title, serie, stato, when, nota in R:
    p = by_date.get(when) if when else None
    if when and not p: print('senza corrispondenza Instagram:', i, when)
    reels.append(dict(id=i, title=title, serie=serie, stato=stato, nota=nota, dur=int(dur.get(i, 0)), creato=added.get(i + '.mp4', ''),
        caption=(p['text'] if p else caps.get(i, '')), ig=({k: p[k] for k in p if k != 'text'} if p else None)))
# dove esiste il copione allineato (parole esatte, con i tempi) si usa quello al posto della trascrizione automatica
COPIONI = {'reel-clone-1-': 'c1_schiena', 'reel-clone-2-': 'c2_hip_thrust', 'reel-clone-3-': 'c3_impiegato', 'reel-clone-4-': 'c4_pancia',
           'reel-clone-6-': 'c6_cinque_anni', 'reel-gennaio-g1-': 'g1_alluce', 'reel-gennaio-test-': 'g2_alluce_test', 'reel-squat-50-': 's50_squat',
           'reel_marta': 'n1_marta', 'reel_squat_': 'n2_squat', 'reel_cugino': 'n3_cugino', 'reel_borsa': 'n4_borsa'}
def copione(rid):
    nome = next((v for k, v in COPIONI.items() if rid.startswith(k)), None)
    if not nome:
        return []
    parole = [w for seg in json.loads((root / f'video/src/clone/{nome}.json').read_text(encoding='utf-8'))['segs'] for w in seg['words']]
    frasi, cur = [], []
    for i, (a, b, x) in enumerate(parole):
        cur.append((a, x))
        if x.rstrip('»"').endswith(('.', '!', '?', '…')) or len(cur) >= 28 or i == len(parole) - 1:
            frasi.append([round(cur[0][0], 1), ' '.join(z[1] for z in cur)]); cur = []
    return frasi
for r in reels:
    t = root / 'studio/t' / f"{r['id']}.json"
    r['frasi'] = copione(r['id']) or ( json.loads(t.read_text(encoding='utf-8'))['frasi'] if t.exists() else [])
    r['frasi'] = [[s, x.replace(" '", "'")] for s, x in r['frasi']]
data = dict(letto='2026-12-23', reels=reels, posts=[dict(p, text=None, title=(p['text'].strip().split('\n')[0] or 'Senza testo')[:90]) for p in posts],
    programmati=[dict(date='2026-12-23T12:00', title='Alle sette di mattina hai già perso l\'allenamento', reel='reel_borsa_suono_nuovo', uscito=True, url='https://www.instagram.com/reel/DhSeuu4B7Ir/'),
                 dict(date='2026-12-27T18:50', title='10.000 passi al giorno?', reel='video-info-4-quanti-passi'),
                 dict(date='2026-12-29T10:30', title='Carosello: come funziona l\'analisi', reel=None)])
(root / 'studio/data.js').write_text('window.REGIA=' + json.dumps(data, ensure_ascii=False).replace('<', '\\u003c') + ';\n', encoding='utf-8')
print(len(reels), 'reel,', len(posts), 'post Instagram')
