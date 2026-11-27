import { getAll, put, type Client, type Measurement, type Visit } from './db';

interface BackupFile {
  app: 'moveo';
  version: 1;
  exportedAt: string;
  clients: Client[];
  visits: Visit[];
  measurements: (Omit<Measurement, 'photo'> & { photo: string })[];
}

const blobToDataUrl = (b: Blob) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(b);
  });

export async function exportBackup(): Promise<File> {
  const [clients, visits, ms] = await Promise.all([
    getAll<Client>('clients'),
    getAll<Visit>('visits'),
    getAll<Measurement>('measurements'),
  ]);
  const measurements = [];
  for (const m of ms) measurements.push({ ...m, photo: await blobToDataUrl(m.photo) });
  const data: BackupFile = { app: 'moveo', version: 1, exportedAt: new Date().toISOString(), clients, visits, measurements };
  const d = new Date();
  const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return new File([JSON.stringify(data)], `moveo-backup-${stamp}.json`, { type: 'application/json' });
}

/** Importa un backup: aggiunge o aggiorna, non cancella nulla di ciò che c'è già. */
export async function importBackup(file: File): Promise<{ clients: number; visits: number; measurements: number }> {
  const data = JSON.parse(await file.text()) as BackupFile;
  if (data.app !== 'moveo' || !Array.isArray(data.clients)) throw new Error('Il file non è un backup di Moveo');
  for (const c of data.clients) await put('clients', c);
  for (const v of data.visits) await put('visits', v);
  for (const m of data.measurements) {
    const photo = await (await fetch(m.photo)).blob();
    await put('measurements', { ...m, photo });
  }
  return { clients: data.clients.length, visits: data.visits.length, measurements: data.measurements.length };
}
