import { useCallback, useEffect, useMemo, useState } from 'react';
import { NavCtx, type Nav, type Route } from './nav';
import Clients from './screens/Clients';
import ClientForm from './screens/ClientForm';
import ClientDetail from './screens/ClientDetail';
import VisitDetail from './screens/VisitDetail';
import TestPicker from './screens/TestPicker';
import Camera from './screens/Camera';
import Review from './screens/Review';
import Settings from './screens/Settings';
import { requestPersistence } from './lib/db';

let updating = false;

export default function App() {
  const [stack, setStack] = useState<Route[]>([{ name: 'clients' }]);
  const [update, setUpdate] = useState<ServiceWorker | null>(null);

  const nav = useMemo<Nav>(
    () => ({
      push: (r) => setStack((s) => [...s, r]),
      replace: (r) => setStack((s) => [...s.slice(0, -1), r]),
      back: () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)),
    }),
    [],
  );

  useEffect(() => {
    requestPersistence();
    if (!('serviceWorker' in navigator) || import.meta.env.DEV) return;
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).then((reg) => {
      const watch = (w: ServiceWorker | null) => {
        if (!w) return;
        w.addEventListener('statechange', () => {
          if (w.state === 'installed' && navigator.serviceWorker.controller) setUpdate(w);
        });
      };
      if (reg.waiting && navigator.serviceWorker.controller) setUpdate(reg.waiting);
      reg.addEventListener('updatefound', () => watch(reg.installing));
      // controlla gli aggiornamenti ogni volta che l'app torna in primo piano
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => {});
      });
    });
    // ricarica solo quando l'utente ha scelto "Aggiorna" (non alla prima installazione)
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!updating) return;
      updating = false;
      location.reload();
    });
  }, []);

  const applyUpdate = useCallback(() => {
    updating = true;
    update?.postMessage('skipWaiting');
  }, [update]);
  const r = stack[stack.length - 1];

  return (
    <NavCtx.Provider value={nav}>
      <div className="app" key={stack.length + r.name}>
        {r.name === 'clients' && <Clients />}
        {r.name === 'clientForm' && <ClientForm clientId={r.clientId} />}
        {r.name === 'client' && <ClientDetail clientId={r.clientId} />}
        {r.name === 'visit' && <VisitDetail visitId={r.visitId} />}
        {r.name === 'pick' && <TestPicker visitId={r.visitId} testId={r.testId} side={r.side} />}
        {r.name === 'camera' && <Camera visitId={r.visitId} testId={r.testId} side={r.side} />}
        {r.name === 'review' && <Review measurementId={r.measurementId} />}
        {r.name === 'settings' && <Settings />}
      </div>
      {update && (
        <div className="update-bar">
          <span>È disponibile una nuova versione</span>
          <button className="btn small" onClick={applyUpdate}>Aggiorna</button>
        </div>
      )}
    </NavCtx.Provider>
  );
}
