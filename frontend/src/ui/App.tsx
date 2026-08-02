import { useRef, useState, type ChangeEvent } from 'react';
import { ApplicationEditor } from '../editors/ApplicationEditor';
import { DependencyEditor } from '../editors/DependencyEditor';
import { TeamEditor } from '../editors/TeamEditor';
import {
  downloadLandscape,
  ImportError,
  importFile,
  type ImportIssue,
} from '../exchange/jsonExchange';
import { useLandscapeSession } from '../state/useLandscapeSession';
import { ApplicationGraph } from '../visualization/GraphView';
import { ProposalPanel } from './ProposalPanel';

type View = 'home' | 'data' | 'graph';
type DataStep = 'teams' | 'applications' | 'dependencies';
type GraphLevel = 'applications' | 'teams';

const DENSE_IMPORT_DEPENDENCY_THRESHOLD = 200;

export function App() {
  const session = useLandscapeSession();
  const [importIssues, setImportIssues] = useState<ImportIssue[]>([]);
  const [importing, setImporting] = useState(false);
  const [view, setView] = useState<View>('home');
  const [dataStep, setDataStep] = useState<DataStep>('teams');
  const [graphEntryLevel, setGraphEntryLevel] =
    useState<GraphLevel>('applications');
  const [graphEntryRevision, setGraphEntryRevision] = useState(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const exportable =
    session.document.landscape.teams.length > 0 &&
    session.document.landscape.applications.length > 0;
  const hasLandscape =
    session.document.landscape.teams.length > 0 ||
    session.document.landscape.applications.length > 0 ||
    session.document.landscape.dependencies.length > 0 ||
    session.document.toBe !== null ||
    session.document.optimization !== null;

  const chooseImport = () => {
    if (
      hasLandscape &&
      !window.confirm(
        'Replace the current landscape? Any work you have not exported will be lost.',
      )
    )
      return;
    fileInput.current?.click();
  };

  const importSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setImporting(true);
    setImportIssues([]);
    try {
      const document = await importFile(file);
      session.replaceFromImport(document);
      setGraphEntryLevel(
        document.landscape.dependencies.length >=
          DENSE_IMPORT_DEPENDENCY_THRESHOLD
          ? 'teams'
          : 'applications',
      );
      setGraphEntryRevision((current) => current + 1);
      session.showTransientMessage(`Imported ${file.name}.`);
      setView('graph');
    } catch (error) {
      if (error instanceof ImportError) setImportIssues(error.issues);
      else
        session.showPersistentMessage(
          error instanceof Error
            ? error.message
            : 'The file could not be imported.',
        );
    } finally {
      setImporting(false);
    }
  };

  const exportCurrent = () => {
    downloadLandscape(session.document);
    session.showTransientMessage(
      'Download started. Conwaze cannot verify where your browser saved it.',
    );
  };

  const unloadCurrent = () => {
    if (
      !window.confirm(
        'Unload the current landscape? Any work you have not exported will be lost.',
      )
    )
      return;
    session.unloadLandscape();
    setImportIssues([]);
    setDataStep('teams');
    setView('home');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand" aria-label="Conwaze">
          <div className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div>
            <strong>Conwaze</strong>
            <small>Navigate software and team boundaries</small>
          </div>
        </div>
        <nav className="primary-navigation" aria-label="Primary navigation">
          <button
            type="button"
            className={view === 'home' ? 'active' : ''}
            aria-current={view === 'home' ? 'page' : undefined}
            onClick={() => setView('home')}
          >
            Home
          </button>
          <button
            type="button"
            className={view === 'data' ? 'active' : ''}
            aria-current={view === 'data' ? 'page' : undefined}
            onClick={() => setView('data')}
          >
            Data
          </button>
          <button
            type="button"
            className={view === 'graph' ? 'active' : ''}
            aria-current={view === 'graph' ? 'page' : undefined}
            onClick={() => setView('graph')}
          >
            Graph
          </button>
        </nav>
        <div className="header-actions">
          <input
            ref={fileInput}
            hidden
            type="file"
            accept="application/json,.json"
            onChange={importSelected}
          />
          {hasLandscape && (
            <button
              type="button"
              className="text-button danger"
              onClick={unloadCurrent}
            >
              Unload landscape
            </button>
          )}
          <button
            type="button"
            className="secondary"
            onClick={chooseImport}
            disabled={importing}
          >
            {importing ? 'Validating…' : 'Import landscape'}
          </button>
          <button type="button" onClick={exportCurrent} disabled={!exportable}>
            Export landscape
          </button>
        </div>
      </header>

      <main
        className={
          view === 'graph'
            ? session.document.landscape.teams.length > 0
              ? 'graph-main'
              : 'empty-graph-main'
            : undefined
        }
      >
        {session.message && (
          <div
            className={`notice ${session.message.severity}`}
            role={session.message.severity === 'error' ? 'alert' : 'status'}
          >
            <span>{session.message.text}</span>
            <button
              className="text-button"
              onClick={() => session.setMessage(null)}
            >
              Dismiss
            </button>
          </div>
        )}
        {importIssues.length > 0 && (
          <section className="error-panel" role="alert">
            <div>
              <strong>Import was rejected</strong>
              <p>
                Your current landscape was not changed. Fix the following issues
                and try again.
              </p>
            </div>
            <ol>
              {importIssues.map((issue, index) => (
                <li key={`${issue.path}-${index}`}>
                  <code>{issue.path}</code> {issue.message}
                </li>
              ))}
            </ol>
          </section>
        )}
        {view === 'home' ? (
          <Home
            hasData={hasLandscape}
            onCreate={() => {
              setDataStep('teams');
              setView('data');
            }}
            onImport={chooseImport}
            onOpenGraph={() => {
              setGraphEntryLevel('applications');
              setGraphEntryRevision((current) => current + 1);
              setView('graph');
            }}
          />
        ) : view === 'data' ? (
          <>
            <section className="hero">
              <div>
                <h1>Build your landscape</h1>
                <p>
                  Add teams, assign applications, then describe how they
                  communicate.
                </p>
              </div>
              <div className="summary" aria-label="Landscape summary">
                <div>
                  <strong>{session.document.landscape.teams.length}</strong>
                  <span>teams</span>
                </div>
                <div>
                  <strong>
                    {session.document.landscape.applications.length}
                  </strong>
                  <span>applications</span>
                </div>
                <div>
                  <strong>
                    {session.document.landscape.dependencies.length}
                  </strong>
                  <span>dependencies</span>
                </div>
              </div>
            </section>

            <nav className="data-steps" aria-label="Landscape creation steps">
              <div role="tablist">
                <DataStepButton
                  label="Teams"
                  selected={dataStep === 'teams'}
                  onClick={() => setDataStep('teams')}
                />
                <DataStepButton
                  label="Applications"
                  selected={dataStep === 'applications'}
                  onClick={() => setDataStep('applications')}
                />
                <DataStepButton
                  label="Dependencies"
                  selected={dataStep === 'dependencies'}
                  onClick={() => setDataStep('dependencies')}
                />
              </div>
            </nav>

            <div className="guided-workspace">
              {dataStep === 'teams' && (
                <TeamEditor
                  document={session.document}
                  execute={session.execute}
                />
              )}
              {dataStep === 'applications' && (
                <ApplicationEditor
                  document={session.document}
                  execute={session.execute}
                />
              )}
              {dataStep === 'dependencies' && (
                <DependencyEditor
                  document={session.document}
                  execute={session.execute}
                />
              )}
              <div className="step-navigation">
                {dataStep !== 'teams' && (
                  <button
                    type="button"
                    className="secondary"
                    onClick={() =>
                      setDataStep(
                        dataStep === 'dependencies' ? 'applications' : 'teams',
                      )
                    }
                  >
                    ← Previous step
                  </button>
                )}
                {dataStep !== 'dependencies' && (
                  <button
                    type="button"
                    onClick={() =>
                      setDataStep(
                        dataStep === 'teams' ? 'applications' : 'dependencies',
                      )
                    }
                  >
                    Continue →
                  </button>
                )}
                {dataStep === 'dependencies' && exportable && (
                  <button type="button" onClick={() => setView('graph')}>
                    View graph →
                  </button>
                )}
              </div>
            </div>
          </>
        ) : (
          <>
            <ApplicationGraph
              key={`${graphEntryRevision}-${session.document.optimization?.proposalRevision ?? 'as-is'}`}
              document={session.document}
              initialLevel={graphEntryLevel}
              onLevelChange={setGraphEntryLevel}
              onOpenLandscape={() => {
                setDataStep('teams');
                setView('data');
              }}
              onImport={chooseImport}
            />
            <ProposalPanel
              document={session.document}
              onAccepted={session.applyPreliminaryProposal}
              onError={session.showPersistentMessage}
            />
          </>
        )}
      </main>
      <footer>
        <span>v{__APP_VERSION__}</span>
        <a
          href="https://github.com/porygon-zero"
          target="_blank"
          rel="noreferrer"
        >
          Created by porygon-zero
        </a>
      </footer>
    </div>
  );
}

function Home({
  hasData,
  onCreate,
  onImport,
  onOpenGraph,
}: {
  hasData: boolean;
  onCreate: () => void;
  onImport: () => void;
  onOpenGraph: () => void;
}) {
  return (
    <section className="home" aria-labelledby="home-title">
      <div className="home-intro">
        <h1 id="home-title">See how your software landscape communicates</h1>
        <p>
          Conwaze maps applications, dependencies, and team ownership so you can
          understand organizational coupling and explore better team boundaries.
        </p>
      </div>
      <div className="home-capabilities" aria-label="How Conwaze works">
        <article>
          <b>1</b>
          <h2>Describe</h2>
          <p>
            Create teams, applications, and directed dependencies—or import
            JSON.
          </p>
        </article>
        <article>
          <b>2</b>
          <h2>Visualize</h2>
          <p>Navigate application communication and team ownership visually.</p>
        </article>
        <article>
          <b>3</b>
          <span className="capability-status">Coming soon</span>
          <h2>Explore</h2>
          <p>
            Later, compare possible team boundaries using cohesion and coupling.
          </p>
        </article>
      </div>
      <div className="home-actions">
        {hasData ? (
          <button type="button" onClick={onOpenGraph}>
            Open current Graph
          </button>
        ) : (
          <button type="button" onClick={onCreate}>
            Create a landscape
          </button>
        )}
        <button type="button" onClick={onImport}>
          Import landscape
        </button>
      </div>
      <p className="stateless-note">
        <strong>Conwaze does not persist your landscape.</strong> Complete
        import files are sent to the local Docker backend for validation; in
        this supplied setup, they do not leave your computer. Export JSON if you
        want to revisit the landscape later; Conwaze cannot verify that your
        browser saved a download.
      </p>
    </section>
  );
}

function DataStepButton({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      className={selected ? 'active' : ''}
      onClick={onClick}
    >
      <span>{label}</span>
    </button>
  );
}
