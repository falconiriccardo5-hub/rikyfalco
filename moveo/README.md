# Moveo — analisi della mobilità articolare

App per iPhone (PWA) che misura in tempo reale gli angoli delle articolazioni con la fotocamera,
scatta la foto con linee e gradi, e tiene l'archivio di clienti, visite e confronti con report PDF.

## Cosa fa

- **Clienti**: aggiungi, modifica, cerca, elimina (con conferma scrivendo il cognome).
- **Visite**: per ogni visita esegui i test; per ogni test misuri lato **Sx** e **Dx**.
- **Test dal vivo**: linee, arco e gradi seguono la persona; vedi il valore attuale e il **massimo** raggiunto,
  livella del telefono, autoscatto 3/5 s, cambio fotocamera, pulsante "⇄ lato" se le linee finiscono sull'arto sbagliato.
- **Dopo lo scatto**: puoi trascinare i punti sui reperi anatomici (movimento rallentato + lente d'ingrandimento) e l'angolo si ricalcola.
- **Confronti**: asimmetria Sx/Dx, variazione rispetto alla visita precedente, grafico nel tempo, confronto tra due visite a scelta.
- **Report PDF**: tabella con valori, asimmetrie, valori normali, variazioni e tutte le foto annotate; si condivide da iPhone (WhatsApp, Mail, File…).
- **Backup**: file unico (anche foto) da salvare su File/iCloud e ripristinare.

## Test disponibili

| Articolazione | Test | Telefono | Norma |
|---|---|---|---|
| Spalla | Rotazione esterna / interna (supino, abd. 90°) | di lato, lungo l'omero | 90° / 70° |
| Spalla | Flessione, Estensione | di lato | 180° / 60° |
| Spalla | Abduzione | di fronte | 180° |
| Gomito | Flessione | di lato | 150° |
| Anca | Flessione, Estensione | di lato | 120° / 30° |
| Anca | Abduzione, Adduzione | di fronte | 45° / 30° |
| Anca | Rotazione interna / esterna (seduto) | di fronte | 45° / 45° |
| Ginocchio | Flessione | di lato | 135° |
| Caviglia | Dorsiflessione, Plantiflessione | di lato | 20° / 50° |
| Caviglia | Affondo in carico (knee to wall) | di lato | ≥ 35° |

I valori normali sono quelli di riferimento AAOS. I test si aggiungono o modificano in `src/lib/tests.ts`.

## Precisione

Il riconoscimento della posa è MediaPipe Pose (Google), eseguito **sul telefono**: nessuna immagine esce dal dispositivo.
I punti sono stabilizzati con un filtro One Euro (niente tremolio, nessun ritardo nei movimenti veloci).
Con telefono fermo, in bolla e perpendicolare al piano del movimento l'errore tipico è di pochi gradi; le
rotazioni si misurano con il protocollo goniometrico (segmento rispetto alla verticale), perché una sola
fotocamera non vede la rotazione "dentro" l'immagine. Non è un dispositivo medico.

## Dati

Tutto è salvato sul telefono (IndexedDB). Installando l'app nella schermata Home iOS non cancella i dati;
conviene comunque fare un backup periodico da **Impostazioni**.

## Installazione su iPhone

1. Apri l'indirizzo dell'app con **Safari**.
2. **Condividi** → **Aggiungi alla schermata Home**.
3. Al primo test consenti l'accesso a fotocamera e sensori di movimento (per la livella).

Gli aggiornamenti arrivano da soli: quando ne esce uno compare la barra **"Aggiorna"**.

## Sviluppo e pubblicazione

```bash
cd moveo
npm install
npm run dev      # anteprima locale
npm test         # test sul calcolo degli angoli
npm run build    # scarica il modello e crea dist/
```

Ogni modifica a `moveo/` su `main` viene pubblicata da GitHub Actions (`.github/workflows/deploy-moveo.yml`)
come Worker Cloudflare di soli file statici, all'indirizzo `https://moveo.<tuo-sottodominio>.workers.dev`,
con gli stessi secret del gestionale (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`).
