import { useState } from 'react';
import { requestMotion } from '../lib/level';
import { GROUPS, TESTS, testById, type Side } from '../lib/tests';
import { useNav } from '../nav';
import { Header } from '../ui';

export default function TestPicker({ visitId, testId, side }: { visitId: string; testId?: string; side?: Side }) {
  const nav = useNav();
  const [sel, setSel] = useState<string | undefined>(testId);
  const [s, setS] = useState<Side>(side ?? 'L');
  const [more, setMore] = useState(false);
  const t = sel ? testById(sel) : undefined;

  async function start() {
    if (!t) return;
    await requestMotion();
    nav.replace({ name: 'camera', visitId, testId: t.id, side: s });
  }

  if (!t)
    return (
      <>
        <Header title="Scegli il test" />
        <main className="page">
          {GROUPS.map((g) => {
            const list = TESTS.filter((x) => x.group === g);
            if (g === 'Altri test' && !more)
              return (
                <button key={g} className="btn block subtle" onClick={() => setMore(true)}>
                  Mostra altri test ({list.length})
                </button>
              );
            return (
              <section key={g}>
                <h2 className="group">{g}</h2>
                <ul className="list">
                  {list.map((x) => (
                    <li key={x.id}>
                      <button className="row" onClick={() => setSel(x.id)}>
                        <span className="row-main">
                          <span className="row-title">{g === 'Altri test' ? `${x.joint} · ${x.name}` : x.name}</span>
                          <span className="row-sub">{x.position ? `${x.position} · ` : ''}norma {x.normal}°</span>
                        </span>
                        <span className="chev">›</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </main>
      </>
    );

  return (
    <>
      <Header title={`${t.joint} · ${t.name}`} />
      <main className="page">
        <div className="seg big">
          {(['L', 'R'] as Side[]).map((x) => (
            <button key={x} className={s === x ? 'on' : ''} onClick={() => setS(x)}>
              {x === 'L' ? 'Sinistro' : 'Destro'}
            </button>
          ))}
        </div>
        <section className="card">
          <h3>Come eseguire il test{t.position && <span className="muted"> · {t.position}</span>}</h3>
          <ol className="steps">
            {t.setup.map((x, i) => <li key={i}>{x}</li>)}
          </ol>
          <p className="muted small">
            Telefono {t.view}. Per la massima precisione: telefono fermo (appoggiato o su treppiede),
            {t.camera === 'top' ? ' orizzontale,' : ' in bolla,'} articolazione al centro dell'inquadratura, buona luce, abiti aderenti.
            Se il paziente non viene riconosciuto puoi comunque scattare e posizionare i punti a mano sulla foto.
          </p>
        </section>
        <button className="btn primary block" onClick={start}>Avvia fotocamera</button>
        {!testId && <button className="btn block subtle" onClick={() => setSel(undefined)}>Cambia test</button>}
      </main>
    </>
  );
}
