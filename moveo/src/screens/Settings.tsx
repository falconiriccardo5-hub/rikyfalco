import { useEffect, useState } from 'react';
import { exportBackup, importBackup } from '../lib/backup';
import { shareFile } from '../lib/share';
import { Header } from '../ui';

export default function Settings() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [usage, setUsage] = useState<string>('');
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone;

  useEffect(() => {
    navigator.storage?.estimate?.().then((e) => e.usage != null && setUsage(`${(e.usage / 1024 / 1024).toFixed(1)} MB`));
    navigator.storage?.persisted?.().then(setPersisted);
  }, []);

  async function prepare() {
    setBusy(true);
    try {
      setFile(await exportBackup());
    } finally {
      setBusy(false);
    }
  }

  async function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setBusy(true);
    try {
      const r = await importBackup(f);
      alert(`Ripristinati ${r.clients} clienti, ${r.visits} visite e ${r.measurements} misure.`);
    } catch (err) {
      alert(`Ripristino non riuscito: ${(err as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Header title="Impostazioni" />
      <main className="page">
        {!standalone && (
          <section className="card highlight">
            <h3>Installa l’app sull’iPhone</h3>
            <ol className="steps">
              <li>Apri questa pagina con <b>Safari</b>.</li>
              <li>Tocca il pulsante <b>Condividi</b> (il quadrato con la freccia in su).</li>
              <li>Scegli <b>Aggiungi alla schermata Home</b> e conferma.</li>
            </ol>
            <p className="muted small">Gli aggiornamenti arrivano da soli: quando ce n’è uno compare la barra “Aggiorna”.</p>
          </section>
        )}

        <section className="card">
          <h3>Dati e backup</h3>
          <p className="muted small">
            Clienti, visite e foto sono salvati <b>solo su questo telefono</b>{usage && ` (${usage} usati)`}.
            {persisted === false && ' Installa l’app nella schermata Home perché iOS non li cancelli.'} Fai un backup
            ogni tanto (ad esempio su File/iCloud Drive): se perdi o cambi telefono lo ripristini da qui.
          </p>
          <button className="btn primary block" disabled={busy} onClick={prepare}>{busy ? 'Preparo…' : 'Crea backup'}</button>
          {file && <button className="btn block" onClick={() => shareFile(file)}>Salva / condividi {file.name}</button>}
          <label className="btn block file-btn">
            Ripristina da backup
            <input type="file" accept="application/json,.json" onChange={onImport} hidden />
          </label>
        </section>

        <section className="card">
          <h3>Consigli per la massima precisione</h3>
          <ul className="steps">
            <li>Telefono fermo, su treppiede, in verticale e in bolla (usa la livella nella fotocamera).</li>
            <li>Fotocamera perpendicolare al piano del movimento: di lato per flessioni, di fronte per abduzioni.</li>
            <li>Articolazione al centro dell’inquadratura, a 2–3 metri, persona intera visibile.</li>
            <li>Luce buona, sfondo uniforme, abiti aderenti o pelle scoperta sulle articolazioni.</li>
            <li>Dopo lo scatto controlla i punti e, se serve, trascinali sui reperi anatomici.</li>
          </ul>
          <p className="muted small">
            Le misure sono stime da video (errore tipico di qualche grado in condizioni buone). Moveo è uno strumento di
            valutazione e documentazione, non un dispositivo medico.
          </p>
        </section>
        <p className="muted small center">Moveo · versione {__APP_VERSION__}</p>
      </main>
    </>
  );
}
