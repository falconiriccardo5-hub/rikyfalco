"""Porta la skill RF Voce dentro Regia. Fonte UNICA delle regole di lingua: .claude/skills/rf-voce/SKILL.md
Uso: python3 studio/gen_voce.py          rigenera studio/voce.js
     python3 studio/gen_voce.py --check  esce con errore se voce.js non corrisponde alla skill
voce.js non si modifica a mano. La versione è l'impronta del file: cambia da sola quando cambia la skill."""
import hashlib, json, pathlib, sys
qui = pathlib.Path(__file__).resolve().parent
fonte = qui.parent / '.claude/skills/rf-voce/SKILL.md'
grezzo = fonte.read_bytes()
corpo = grezzo.decode('utf-8').split('---', 2)[2].strip()
sezioni, titolo = {}, None
for riga in corpo.splitlines():
    if riga.startswith('#'):
        titolo = riga.lstrip('#').strip(); sezioni[titolo] = ''
    elif titolo: sezioni[titolo] += riga + '\n'
sezioni = {k: v.strip() for k, v in sezioni.items()}
attese = ['La voce di Riccardo', 'Come lavorare', 'Cosa deve sentirsi nella voce', 'Esempi di revisione', 'Esempio completo di tono', 'Consegna']
mancano = [t for t in attese if not sezioni.get(t)]
if mancano: sys.exit('Nella skill mancano le sezioni usate da Regia: ' + ', '.join(mancano))
js = ('/* Generato da studio/gen_voce.py a partire da .claude/skills/rf-voce/SKILL.md. Non modificare a mano. */\n'
      'window.RFVOCE = ' + json.dumps({'versione': hashlib.sha256(grezzo).hexdigest()[:8], 'sezioni': sezioni}, ensure_ascii=False, indent=1).replace('<', '\\u003c') + ';\n')
uscita = qui / 'voce.js'
if '--check' in sys.argv:
    if not uscita.exists() or uscita.read_text(encoding='utf-8') != js: sys.exit('voce.js NON corrisponde alla skill: esegui python3 studio/gen_voce.py')
    print('voce.js corrisponde alla skill')
else:
    uscita.write_text(js, encoding='utf-8'); print('voce.js aggiornato')
