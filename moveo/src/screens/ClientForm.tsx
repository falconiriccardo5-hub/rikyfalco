import { useEffect, useState } from 'react';
import { get, put, uid, type Client } from '../lib/db';
import { useNav } from '../nav';
import { Header } from '../ui';

export default function ClientForm({ clientId }: { clientId?: string }) {
  const nav = useNav();
  const [c, setC] = useState<Client>({ id: uid(), firstName: '', lastName: '', createdAt: Date.now() });

  useEffect(() => {
    if (clientId) get<Client>('clients', clientId).then((x) => x && setC(x));
  }, [clientId]);

  const set = (k: keyof Client) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setC({ ...c, [k]: e.target.value });

  const valid = c.firstName.trim() || c.lastName.trim();

  async function save() {
    if (!valid) return;
    await put('clients', { ...c, firstName: c.firstName.trim(), lastName: c.lastName.trim() });
    if (clientId) nav.back();
    else nav.replace({ name: 'client', clientId: c.id });
  }

  return (
    <>
      <Header title={clientId ? 'Modifica cliente' : 'Nuovo cliente'} />
      <main className="page form">
        <label>Nome<input value={c.firstName} onChange={set('firstName')} autoCapitalize="words" autoComplete="off" /></label>
        <label>Cognome<input value={c.lastName} onChange={set('lastName')} autoCapitalize="words" autoComplete="off" /></label>
        <label>Data di nascita<input type="date" value={c.birthDate ?? ''} onChange={set('birthDate')} /></label>
        <label>Telefono<input type="tel" value={c.phone ?? ''} onChange={set('phone')} /></label>
        <label>Email<input type="email" value={c.email ?? ''} onChange={set('email')} autoCapitalize="off" /></label>
        <label>Note (anamnesi, sport, problematiche)<textarea rows={4} value={c.notes ?? ''} onChange={set('notes')} /></label>
        <button className="btn primary block" disabled={!valid} onClick={save}>Salva</button>
      </main>
    </>
  );
}
