import { useEffect, useState } from 'react';
import { ageOf, clientName, getAll, type Client, type Visit } from '../lib/db';
import { useNav } from '../nav';
import { Empty, Header } from '../ui';
import { fmtDate } from '../lib/db';

export default function Clients() {
  const nav = useNav();
  const [clients, setClients] = useState<Client[] | null>(null);
  const [last, setLast] = useState<Record<string, string>>({});
  const [q, setQ] = useState('');

  useEffect(() => {
    (async () => {
      const [cs, vs] = await Promise.all([getAll<Client>('clients'), getAll<Visit>('visits')]);
      const l: Record<string, string> = {};
      for (const v of vs) if (!l[v.clientId] || l[v.clientId] < v.date) l[v.clientId] = v.date;
      cs.sort((a, b) => a.lastName.localeCompare(b.lastName, 'it') || a.firstName.localeCompare(b.firstName, 'it'));
      setClients(cs);
      setLast(l);
    })();
  }, []);

  const s = q.trim().toLowerCase();
  const list = (clients ?? []).filter((c) => !s || clientName(c).toLowerCase().includes(s) || `${c.lastName} ${c.firstName}`.toLowerCase().includes(s));

  return (
    <>
      <Header
        title="Moveo"
        back={false}
        right={
          <button className="icon-btn" onClick={() => nav.push({ name: 'settings' })} aria-label="Impostazioni">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
          </button>
        }
      />
      <main className="page">
        <input className="search" type="search" placeholder="Cerca cliente" value={q} onChange={(e) => setQ(e.target.value)} />
        {clients && clients.length === 0 && (
          <Empty>
            <strong>Nessun cliente</strong>
            <p>Aggiungi il primo cliente per iniziare una visita.</p>
          </Empty>
        )}
        <ul className="list">
          {list.map((c) => {
            const age = ageOf(c.birthDate);
            return (
              <li key={c.id}>
                <button className="row" onClick={() => nav.push({ name: 'client', clientId: c.id })}>
                  <span className="avatar">{(c.firstName[0] ?? '') + (c.lastName[0] ?? '')}</span>
                  <span className="row-main">
                    <span className="row-title">{c.lastName} {c.firstName}</span>
                    <span className="row-sub">
                      {age != null ? `${age} anni · ` : ''}
                      {last[c.id] ? `ultima visita ${fmtDate(last[c.id])}` : 'nessuna visita'}
                    </span>
                  </span>
                  <span className="chev">›</span>
                </button>
              </li>
            );
          })}
        </ul>
      </main>
      <button className="fab" onClick={() => nav.push({ name: 'clientForm' })}>+ Nuovo cliente</button>
    </>
  );
}
