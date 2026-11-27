import { useState } from 'react';
import { requestMotion } from '../lib/level';
import { JOINTS, TESTS, testById, type Side } from '../lib/tests';
import { useNav } from '../nav';
import { Header } from '../ui';

export default function TestPicker({ visitId, testId, side }: { visitId: string; testId?: string; side?: Side }) {
  const nav = useNav();
  const [sel, setSel] = useState<string | undefined>(testId);
  const [s, setS] = useState<Side>(side ?? 'L');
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
          {JOINTS.map((j) => (
            <section key={j}>
              <h2 className="group">{j}</h2>
              <ul className="list">
                {TESTS.filter((x) => x.joint === j).map((x) => (
                  <li key={x.id}>
                    <button className="row" onClick={() => setSel(x.id)}>
                      <span className="row-main">
                        <span className="row-title">{x.name}</span>
                        <span className="row-sub">telefono {x.view} · norma {x.normal}°</span>
                      </span>
                      <span className="chev">›</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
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
          <h3>Come eseguire il test</h3>
          <ol className="steps">
            {t.setup.map((x, i) => <li key={i}>{x}</li>)}
          </ol>
          <p className="muted small">
            Telefono {t.view} rispetto al paziente. Per la massima precisione: telefono fermo (meglio su treppiede) e in bolla,
            articolazione al centro dell'inquadratura, persona intera nel riquadro, buona luce, abiti aderenti.
          </p>
        </section>
        <button className="btn primary block" onClick={start}>Avvia fotocamera</button>
        {!testId && <button className="btn block subtle" onClick={() => setSel(undefined)}>Cambia test</button>}
      </main>
    </>
  );
}
