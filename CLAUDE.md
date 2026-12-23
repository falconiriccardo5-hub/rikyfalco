# Coach Riky / RF Coaching — memoria del progetto

Contenuti social (Reel 9:16, caroselli 4:5) per il personal trainer **Riccardo Falconi** — Instagram `@riccardofalconi_coach`.
Codice video in `video/` (Remotion). Questo file è la "memoria": rispettalo in ogni nuovo contenuto.

## Personaggi e ambiente (OBBLIGATORI — usare sempre questi)
Riferimenti in `video/refs/` (fronte · tre quarti · profilo · retro, versioni 3D e 2D):
1. `01-riccardo-personal-trainer.webp` — **Riccardo (il coach)**: capelli neri spettinati a ciuffi, occhi neri grandi, sorriso, maglietta nera, pantaloncini **viola** con risvolto, sneakers bianche con suola scura, pelle chiara. È sempre lui a spiegare.
2. `02-ragazza-allenata.webp` — **la ragazza allenata** (esegue gli esercizi): coda alta nera con elastico viola e ciocche laterali, canotta **corallo**, shorts **petrolio/teal** con bande scure laterali, polsino/smartwatch viola, sneakers bianche con dettagli viola/corallo, fisico tonico.
3. `03-impiegato.webp` — **l'impiegato** (reel su lavoro/poco tempo, palestra e vita quotidiana): capelli castani, occhiali scuri, camicia azzurra con maniche arrotolate, pantaloni ruggine, cintura scura, orologio, borsa blu notte con zip viola, scarpe marroni.
4. `04-mamma-con-figli.webp` — **la mamma con i figli** (vita quotidiana / poco tempo): mamma con coda castana, cardigan senape, maglia verde petrolio, jeans, borsa viola a tracolla; bambina con salopette corallo e mollettina viola; bambino con t-shirt verde salvia e pantaloncini blu.
5. `05-studio-rf-coaching.webp` — **lo studio personal**: parete crema/beige, zoccolo petrolio con battiscopa in legno, finestra grande con cielo e alberi, quadro "RF COACHING" con manubrio viola, orologio da parete in legno, rastrelliera manubri esagonali con tappi colorati, kettlebell giallo e petrolio, tappetini arrotolati (verde/viola) in cassetta di legno, listelli verticali in legno, specchio, panca regolabile blu, pianta, pavimento in piastrelle gommate scure, tappetino corallo.

## Stile dei video (REGOLA, aggiornata)
- **Dal 22/12/2026 lo stile standard dei nuovi reel è "concetti in movimento" (`video/src/v15/`, vedi Produzione)**: approvato da Riccardo ("È stupendo!") con il suo sound design.
- **Ogni reel deve variare qualcosa** (richiesta di Riccardo: "cerca sempre di variare qualcosa in ogni reel, per non averli tutti uguali"): ambiente, colori, movimento di camera, tipo di transizione e famiglia di suoni.
  Prima di iniziare scegliere un'identità diversa dagli ultimi reel. Già usate: Borsa = foglio bianco, camera che viaggia; Marta = di casa, notte che diventa giorno (orologio, legno, pentola);
  Squat = laboratorio, carta millimetrata, laser sulle ginocchia, camera solo in verticale; Cugino = fumetto, viola pieno, nuvolette, timbri, cambio di vignetta con taglio storto.
  Restano fissi: colori del brand, font, clone scontornato, regola "la transizione nasce dalla parola".
- Stile precedente (solo se richiesto): **stile dei video delle 4 settimane** (Video 12–19, `video/src/v13/`):
  studio 2D bianco a puntini con zoccolo viola (`Room`/`World` in `src/v13/kit.tsx`), la ragazza `GirlSide` (`src/v13/Girl.tsx`),
  Riccardo `Riky` (`src/Riky.tsx`), componenti `Headline`, `StepCard`, `Tag`, `KeywordCTA`, `Handle`, `Captions`.
- NON usare i personaggi ritagliati/vettorializzati dalle tavole (`src/toon/`, `src/v3d/`): restano solo come archivio.
- Video infografici (es. Video 23) vanno bene, ma con quei personaggi e quello sfondo.
- Ambiente con colori naturali (parete crema, finestra con cielo e verde, zoccolo e davanzale in legno, pavimento grigio, piante):
  viola/bianco/nero solo per personaggi ed elementi chiave (cartelli, etichette, CTA). Cartelli di allarme (es. "SOS") in rosso.
- Reel con il clone HeyGen: clone in riquadro nell'angolo in basso a sinistra sopra il video animato, sottotitoli a destra,
  motion design ed effetti sonori sulle transizioni (vedi `src/v13/Video13Clone.tsx`).

## Brand
- Colori: viola `#6D3BD2` (principale), nero `#111`, bianco. Rosso `#E5484D` solo per errori.
- Font: Inter Black/ExtraBold/Bold (`video/public/fonts`).
- CTA unica: parola chiave **ANALISI** in DM ("scrivimi ANALISI in privato" a voce, "in DM" a schermo).

## Struttura Reel (45–60 s) — cinque parti, storytelling secondo il tipo di video
Indicazione di Riccardo del 23/12/2026: ogni copione si scrive in **hook → corpo centrale → secondo hook → sviluppo → CTA**.
Lo storytelling a livelli si usa **quando serve, non sempre**: completo nelle storie, ridotto negli esercizi
(scena = un errore sentito nel corpo, una domanda aperta, poi la correzione; personaggio non obbligatorio).
La stessa regola è nella sezione **Skill** di Regia (`studio/app.js`, `PARTI` e `TIPI`): se cambia qui, cambiarla anche lì.
Metodo richiesto da Riccardo il 22/12/2026. Ogni idea parte da UNA frase e la arricchisce in 6 livelli
(la struttura è ispirata a un post di riferimento, che dà solo i nomi: le definizioni sono nostre):
0 frase (il fatto nudo) · 1 urgenza (perché adesso) · 2 personaggi (nome, età, chi la guarda) · 3 posta in gioco (cosa si perde) ·
4 intenzione (cosa vuole davvero) · 5 scena (ora, luogo, oggetto, gesto, battuta) · 6 open loop (domanda che resta aperta).

Ordine nel video:
- 0–3 s **scena + open loop** (livelli 5 e 6): hook parlato max 12 parole, comprensibile senza audio, niente "ciao ragazzi".
- 3–10 s **personaggio + urgenza** (2 e 1).
- 10–20 s **posta in gioco + intenzione** (3 e 4).
- 20–25 s **re-hook**: un secondo loop.
- 25–48 s **valore** (cambia con lo stile): una sola idea, mostrata, senza promesse garantite.
- 48–55 s **chiusura del loop** + metodo/processo di Riccardo. Il loop va SEMPRE chiuso nel video.
- ultimi 5 s **CTA unica**.

## Stili da alternare (mai due uguali di fila)
1. **Storia** (tutti i 6 livelli). 2. **Esecuzione esercizi** (un errore preciso sentito nel corpo).
3. **Stile di vita** (un gesto piccolo dentro una giornata vera). 4. **Falso mito dell'amica/cugino so-tutto-io**
(battuta sbagliata → risposta affettuosa, mai umiliare). 5. **Quotidianità**: chat/vocale, diario a orari, test davanti allo schermo,
a tavola/in famiglia, domanda vera ricevuta, "tipico cliente di palestra" (il formato con più persone raggiunte a dicembre).
I personaggi inventati si dichiarano ("storia di fantasia") **dentro il video**, a voce o a schermo.
**In caption NON scrivere** "storia di fantasia" né "video realizzato con AI/clone" (richiesta di Riccardo, 23/12/2026): per l'AI basta l'etichetta "contenuto AI" di Instagram, sempre attiva.

Caption: hook provocatorio → corpo che descrive il problema → CTA che converte. Hashtag senza spazi.
Non inventare testimonianze, risultati di clienti, prezzi o collaborazioni.

## Audio
- Voce di Riccardo: clonata (Chatterbox, `voice/riferimento.wav`, script `voice/genera_voce13.py`).
- Voce della ragazza: femminile, giovane, dolce e melodica (Kokoro `if_sara`, vedi `voice/kokoro_tts.py`).
- **Niente musica di sottofondo** (richiesta del cliente, dal 19/11/2026): solo voce + effetti sonori discreti sulle transizioni.
  `make_audio_clone.py` ha la musica spenta di default (`MUSIC=1` solo se richiesta esplicitamente). Flag "contenuto AI" sui reel con voci sintetiche.

## Produzione
- Render: `npx remotion render src/index.ts <Comp> out/x.mp4 --codec=h264 --crf=17`, poi ffmpeg crf 24 → `video/export/`.
- Pubblicazione/programmazione: Metricool (brand 7152254, Europe/Rome), media via URL raw GitHub del commit.
- Reel "storytelling" (dal 22/12/2026, `video/src/v14/`, esempi `N1Marta`…`N4Borsa`): personaggi di fronte `Person.tsx` (ragazza, mamma, figlia, cugino),
  oggetti 3D da Blender (`tools/blender/props.py` → `public/props`), effetti in C++ (`tools/cpp/fx.cpp` → `public/fx`), movimenti con GSAP (`gs.ts`: `gp`, `useTimeline`).
  Sottotitoli: `tools/transcribe_words.py` poi `tools/align_script.py` (parole esatte del copione). Suoni degli oggetti: `src/clone/<id>_sfx.json`.
  Controllo veloce dei fotogrammi: `node stills_multi.mjs Comp:sec,sec …`.
- Stile "concetti in movimento" (`video/src/v15/`, esempio `E1Borsa`; altri: `E2Marta`, `E3Squat`, `E4Cugino`):
  foglio bianco su cui viaggia la camera (`Stage`/`Scene`/`L`), clone scontornato (`Clone`), donna e oggetti realistici AI scontornati con ombra lunga (`Cut`),
  parole giganti in Anton che sfumano (`Big`), frasi sui tempi della voce (`Say`), cifre che rotolano (`Roll`), foto con etichetta di vetro (`Glass`).
  Regola: ogni transizione nasce dalla parola detta (dopo = la parola si allunga, porta = lo schermo si apre), mai transizioni generiche a ciclo.
  Immagini: HeyGen `create_image` (gpt-image-2.6, fondo bianco, stessa donna come riferimento). Ritagli: `tools/scontorna_immagine.py`, `tools/scontorna_clone.py`.
  Esercizi: clip vere da HeyGen Video 1 (`image_to_video`, 8 crediti per 5 s) partendo da due pose allineate, poi scontornate in fotogrammi webp; le linee laser seguono le ginocchia misurate (tabelle `KOK`/`KNO` in `E3Squat`).
  `scontorna_clone.py` accetta `CROP`, `RID`, `FPS`; `scontorna_immagine.py` ha l'opzione `intero` per le pose allineate. In `Big` il colore va scritto a 6 cifre (`#FFFFFF`, non `#fff`).
  Suono (dal 22/12/2026, chiesto da Riccardo sul modello di due reel di riferimento): `audio/sound_design.py <id> <id_voce>` con `src/clone/<id>_suoni.json`
  (esempio di copione: `audio/copione_ed_borsa.py`). Effetti REGISTRATI, non sintetici: rumori veri degli oggetti (timbro, passi, porta, forbici) da Higgsfield `search_sound_effects`,
  whoosh/pop/colpi da HeyGen `search_audio_sounds`. Ogni parola o elemento che appare ha il suo suono, sul fotogramma esatto; bassi sui colpi importanti, un attimo di vuoto prima dell'impatto,
  note che salgono sugli elenchi, "ding" finale sull'invito. I file scaricati stanno in `audio/sfx/` e NON vanno su GitHub (licenza); vanno riscaricati per ogni video. Niente musica.

## Regia (pagina privata dei contenuti, dal 23/12/2026)
Artifact https://claude.ai/artifact/31xvd77atLgaUgNtqLuVMb (nome "Regia": non usare "RF Coaching", è un altro progetto). Codice in `studio/`.
Dopo un reel nuovo: copertina in `studio/c/`, anteprima leggera in `studio/v/`, riga in `studio/gen_data.py`, poi rigenerare `data.js` e aggiornare la pagina.
`c/`, `v/`, `t/` e `data.js` NON vanno su GitHub (repository pubblico). Il ventaglio di copertine in Oggi deve restare aperto (richiesta di Riccardo).
Pagina Skill: tre passi (Testo, Voti, Nuova versione). Il testo del reel si vede SEMPRE tutto, mai un riquadro da scorrere; ordinata e animata (richiesta di Riccardo).
**Voce dei copioni (dal 23/12/2026): skill `/rf-voce`** (`.claude/skills/rf-voce/SKILL.md`), fonte UNICA delle regole di lingua, qui e dentro Regia. Usarla per ogni copione, revisione, hook e CTA.
Dopo ogni modifica alla skill: `python3 studio/gen_voce.py` (rigenera `studio/voce.js`, da non toccare a mano); `--check` dice se le due versioni coincidono. Non ricopiare le sue regole altrove.
Precedenze: la voce vince sulle parole, la struttura in cinque parti dà solo l'ordine; durata 45–60 s (indicazione di progetto, al posto dei 35–45 s della skill), hook massimo 12 parole, una sola chiusura.
`studio/lingua.js`: rotazione di aperture, percorsi e chiusure più controlli gratuiti fatti dalla pagina; una seconda chiamata a Claude parte solo se un controllo fallisce.
Voti della Skill: obiettivo di Riccardo **8,5–9**. «Porta a 8,5» migliora da solo le parti sotto il 9 (massimo 3 giri), «Migliora» su una parte propone tre frasi tra cui scegliere.
Le ricette per arrivare a 9 sono in `RICETTE` (`studio/app.js`): usarle anche quando i copioni si scrivono qui (hook massimo 12 parole IN TOTALE, CTA massimo 16 con un motivo personale).
Se cambiano i `CRITERI`, alzare `METRO`: i voti vecchi vengono rifatti prima del confronto.
Scene animate in `studio/scene.js` (idee prese da un sito di riferimento scelto da Riccardo, rifatte con oggetti nostri): **sfera viola** nella Skill mentre Claude lavora
(si accende con il voto; a obiettivo raggiunto si apre come un fiore con dentro la copertina) e **apertura di Oggi** (lettere REGIA e kettlebell 3D, circa 3 secondi, una volta al giorno,
si può saltare, si rivede con «Rivedi l'apertura» o toccando il marchio; va segnata come vista solo se si è vista davvero). Il kettlebell è fatto da noi: `video/tools/blender/kettlebell.py` → `studio/kettlebell.webp`.
Assistente (`studio/chat.js`, dal 23/12/2026): chat con voce. Claude risponde e propone azioni in UN solo passaggio (riga `AZIONI:` in JSON), la pagina le controlla ed esegue. Dentro Regia: subito, con «Annulla».
Eliminare e scrivere su Metricool: solo toccando la scheda di conferma, mai da soli e mai con un «sì» a voce; dopo ogni scrittura si rilegge Metricool. Video presi da GitHub al commit scritto in `VIDEO`: aggiornarlo dopo ogni export nuovo.
Il riassunto degli ultimi giorni legge il diario privato `data/users/<id>/lists/diario` (`quando`, `testo`, `chi`): dopo ogni lavoro importante fatto qui, aggiungere una riga con `chi: "claude"`.
