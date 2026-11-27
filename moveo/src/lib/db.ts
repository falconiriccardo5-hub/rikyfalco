import type { Pt } from './geometry';
import type { Side } from './tests';

export interface Client {
  id: string;
  firstName: string;
  lastName: string;
  birthDate?: string;
  phone?: string;
  email?: string;
  notes?: string;
  createdAt: number;
}

export interface Visit {
  id: string;
  clientId: string;
  date: string; // YYYY-MM-DD
  notes?: string;
  createdAt: number;
}

export interface Measurement {
  id: string;
  visitId: string;
  clientId: string;
  testId: string;
  side: Side;
  /** valore finale in gradi (dopo eventuali correzioni manuali dei punti) */
  value: number;
  /** massimo raggiunto durante il test dal vivo */
  peak?: number;
  /** punti in pixel della foto, nell'ordine dei ruoli del test */
  points: Pt[];
  photo: Blob;
  width: number;
  height: number;
  note?: string;
  createdAt: number;
}

const DB_NAME = 'moveo';
const VERSION = 1;
let dbp: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  if (dbp) return dbp;
  dbp = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      db.createObjectStore('clients', { keyPath: 'id' });
      const v = db.createObjectStore('visits', { keyPath: 'id' });
      v.createIndex('clientId', 'clientId');
      const m = db.createObjectStore('measurements', { keyPath: 'id' });
      m.createIndex('visitId', 'visitId');
      m.createIndex('clientId', 'clientId');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbp;
}

type Store = 'clients' | 'visits' | 'measurements';

function wrap<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((res, rej) => {
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}

async function store(name: Store, mode: IDBTransactionMode = 'readonly') {
  return (await open()).transaction(name, mode).objectStore(name);
}

export async function getAll<T>(name: Store): Promise<T[]> {
  return wrap((await store(name)).getAll() as IDBRequest<T[]>);
}
export async function get<T>(name: Store, id: string): Promise<T | undefined> {
  return wrap((await store(name)).get(id) as IDBRequest<T | undefined>);
}
export async function put<T>(name: Store, value: T): Promise<void> {
  await wrap((await store(name, 'readwrite')).put(value));
}
export async function byIndex<T>(name: Store, index: string, key: string): Promise<T[]> {
  return wrap((await store(name)).index(index).getAll(key) as IDBRequest<T[]>);
}
export async function del(name: Store, id: string): Promise<void> {
  await wrap((await store(name, 'readwrite')).delete(id));
}

export const uid = () =>
  (crypto.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`);

export async function deleteVisit(id: string) {
  for (const m of await byIndex<Measurement>('measurements', 'visitId', id)) await del('measurements', m.id);
  await del('visits', id);
}

export async function deleteClient(id: string) {
  for (const v of await byIndex<Visit>('visits', 'clientId', id)) await deleteVisit(v.id);
  await del('clients', id);
}

export const clientName = (c: Client) => `${c.firstName} ${c.lastName}`.trim();

export function ageOf(birth?: string): number | null {
  if (!birth) return null;
  const b = new Date(birth);
  if (isNaN(+b)) return null;
  const n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--;
  return a;
}

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const fmtDate = (iso: string) => {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};

/** Chiede al browser di non cancellare i dati (iOS: app aggiunta alla Home). */
export function requestPersistence() {
  navigator.storage?.persist?.().catch(() => {});
}
