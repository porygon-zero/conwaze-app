import { useEffect, useState } from 'react';

// PROTOTYPE ONLY: three in-Graph proposal-panel variants, switchable with
// ?proposal-prototype=A|B|C. This is deliberately disconnected from real data.
type Variant = 'A' | 'B' | 'C';
type DemoState =
  | 'setup'
  | 'running'
  | 'result'
  | 'cancelled'
  | 'interrupted'
  | 'invalidated'
  | 'failed';

const variants: Array<{ key: Variant; name: string }> = [
  { key: 'A', name: 'Guided stages' },
  { key: 'B', name: 'Results first' },
  { key: 'C', name: 'Compact inspector' },
];

export function ProposalFlowPrototype() {
  const params = new URLSearchParams(window.location.search);
  const rawVariant = params.get('proposal-prototype');
  const [variant, setVariant] = useState<Variant>(
    rawVariant === 'B' || rawVariant === 'C' ? rawVariant : 'A',
  );
  const [state, setState] = useState<DemoState>('setup');

  const selectVariant = (next: Variant) => {
    const nextParams = new URLSearchParams(window.location.search);
    nextParams.set('proposal-prototype', next);
    window.history.replaceState(null, '', `${window.location.pathname}?${nextParams}`);
    setVariant(next);
  };
  const cycle = (direction: -1 | 1) => {
    const index = variants.findIndex((item) => item.key === variant);
    selectVariant(variants[(index + direction + variants.length) % variants.length].key);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.matches('input, textarea, [contenteditable]')) return;
      if (event.key === 'ArrowLeft') cycle(-1);
      if (event.key === 'ArrowRight') cycle(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <>
      <aside className={`proposal-prototype variant-${variant.toLowerCase()}`} aria-label="Proposal prototype">
        <header>
          <div><span className="prototype-kicker">TO-BE proposal</span><h2>{variant === 'A' ? 'Propose team boundaries' : variant === 'B' ? 'Proposal workspace' : 'Proposal'}</h2></div>
          <button className="text-button" type="button">Close</button>
        </header>
        <StatePicker state={state} onChange={setState} />
        {variant === 'A' && <Guided state={state} onChange={setState} />}
        {variant === 'B' && <ResultsFirst state={state} onChange={setState} />}
        {variant === 'C' && <Compact state={state} onChange={setState} />}
      </aside>
      <nav className="prototype-switcher" aria-label="Prototype variants">
        <button type="button" onClick={() => cycle(-1)} aria-label="Previous variant">←</button>
        <strong>{variant} — {variants.find((item) => item.key === variant)?.name}</strong>
        <button type="button" onClick={() => cycle(1)} aria-label="Next variant">→</button>
      </nav>
    </>
  );
}

function StatePicker({ state, onChange }: { state: DemoState; onChange: (state: DemoState) => void }) {
  return <label className="prototype-state">Preview state<select value={state} onChange={(event) => onChange(event.target.value as DemoState)}>{['setup','running','result','cancelled','interrupted','invalidated','failed'].map((value) => <option key={value}>{value}</option>)}</select></label>;
}

function Constraints({ onRun }: { onRun: () => void }) {
  return <section className="prototype-section"><h3>Constraints</h3><div className="prototype-fields"><label>Proposed teams<input defaultValue="4" /></label><label>Minimum size<input defaultValue="3" /></label><label>Maximum size<input defaultValue="6" /></label></div><p className="prototype-feasible">✓ Feasible for 18 applications. Team sizes can total 18.</p><button type="button" onClick={onRun}>Generate proposal</button></section>;
}

function Metrics() {
  return <section className="prototype-metrics" aria-label="Comparison"><div><span>AS-IS</span><strong>24</strong></div><div><span>TO-BE</span><strong>15</strong></div><div className="good"><span>Change</span><strong>−9</strong><small>37.5% reduction</small></div></section>;
}

function Membership() {
  return <section className="prototype-section"><div className="prototype-section-heading"><h3>Proposed teams</h3><button className="text-button">Expand all</button></div>{['Proposed team 1 · 5 applications','Proposed team 2 · 5 applications','Proposed team 3 · 4 applications','Proposed team 4 · 4 applications'].map((team, index) => <details key={team} open={index === 0}><summary>{team}</summary><ul><li>Application {index * 2 + 1}</li><li>Application {index * 2 + 2}</li></ul></details>)}</section>;
}

function Status({ state }: { state: DemoState }) {
  if (state === 'running') return <section className="prototype-status running"><strong>Exact optimization running</strong><p>Best-known cost: 15 · Elapsed: 01:42</p><button className="secondary">Cancel exact optimization</button></section>;
  if (state === 'cancelled') return <section className="prototype-status warning"><strong>Cancelled — not proven optimal</strong><p>The best-known proposal is retained.</p></section>;
  if (state === 'interrupted') return <section className="prototype-status warning"><strong>Connection interrupted</strong><p>The last received proposal remains available. Check job status or start again.</p><button className="secondary">Check status</button></section>;
  if (state === 'invalidated') return <section className="prototype-status warning"><strong>Proposal removed</strong><p>The landscape changed, so this TO-BE is no longer valid.</p><button className="secondary">Set up a new proposal</button></section>;
  if (state === 'failed') return <section className="prototype-status error"><strong>Optimization failed</strong><p>The preliminary proposal could not be generated. Your AS-IS landscape is unchanged.</p><button className="secondary">Try again</button></section>;
  if (state === 'result') return <section className="prototype-status success"><strong>Proven optimal</strong><p>No better assignment exists for these constraints.</p></section>;
  return null;
}

function Guided({ state, onChange }: { state: DemoState; onChange: (state: DemoState) => void }) {
  if (state === 'setup') return <Constraints onRun={() => onChange('running')} />;
  return <><ol className="prototype-steps"><li className="done">Constraints</li><li className="active">Review proposal</li></ol><Status state={state} />{state !== 'failed' && state !== 'invalidated' && <><Metrics /><Membership /><button className="secondary prototype-full">Edit constraints and rerun</button></>}</>;
}

function ResultsFirst({ state, onChange }: { state: DemoState; onChange: (state: DemoState) => void }) {
  return <>{state === 'setup' ? <Constraints onRun={() => onChange('running')} /> : <><Metrics /><Status state={state} /><div className="prototype-tabs"><button className="active">Membership</button><button>Constraints</button><button>Activity</button></div>{state !== 'failed' && <Membership />}</>}</>;
}

function Compact({ state, onChange }: { state: DemoState; onChange: (state: DemoState) => void }) {
  return <>{state === 'setup' ? <Constraints onRun={() => onChange('running')} /> : <><Status state={state} /><Metrics /><Membership /><details className="prototype-section"><summary>Constraints and rerun</summary><div className="prototype-inline-constraints"><span>4 teams</span><span>3–6 applications</span><button className="secondary" onClick={() => onChange('setup')}>Change</button></div></details></>}</>;
}
