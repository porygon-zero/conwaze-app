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

export function App() {
  const session = useLandscapeSession();
  const [importIssues, setImportIssues] = useState<ImportIssue[]>([]);
  const [importing, setImporting] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const exportable =
    session.document.landscape.teams.length > 0 &&
    session.document.landscape.applications.length > 0;

  const chooseImport = () => {
    if (
      session.dirty &&
      !window.confirm(
        'Importing another landscape will discard unexported changes. Continue?',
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
      session.setMessage(`Imported ${file.name}.`);
    } catch (error) {
      if (error instanceof ImportError) setImportIssues(error.issues);
      else
        session.setMessage(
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
    session.markExported();
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div>
            <strong>Conwaze</strong>
            <small>Architecture follows communication</small>
          </div>
        </div>
        <div className="header-actions">
          <span
            className={`state-pill ${session.dirty ? 'dirty' : ''}`}
            aria-label={`Document is ${session.dirty ? 'unsaved' : 'clean'}`}
          >
            <i /> {session.dirty ? 'Not exported' : 'Safe to close'}
          </span>
          <input
            ref={fileInput}
            hidden
            type="file"
            accept="application/json,.json"
            onChange={importSelected}
          />
          <button
            type="button"
            className="secondary"
            onClick={chooseImport}
            disabled={importing}
          >
            {importing ? 'Validating…' : 'Import JSON'}
          </button>
          <button type="button" onClick={exportCurrent} disabled={!exportable}>
            Export JSON
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div>
            <p className="eyebrow">AS-IS landscape</p>
            <h1>Describe the system you have today.</h1>
            <p>
              Capture ownership and directed communication. Graphs and team
              proposals arrive in the next increments.
            </p>
          </div>
          <div className="summary" aria-label="Landscape summary">
            <div>
              <strong>{session.document.landscape.teams.length}</strong>
              <span>teams</span>
            </div>
            <div>
              <strong>{session.document.landscape.applications.length}</strong>
              <span>applications</span>
            </div>
            <div>
              <strong>{session.document.landscape.dependencies.length}</strong>
              <span>dependencies</span>
            </div>
          </div>
        </section>

        {session.message && (
          <div className="notice" role="status">
            <span>{session.message}</span>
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

        <div className="workspace-grid">
          <TeamEditor document={session.document} execute={session.execute} />
          <ApplicationEditor
            document={session.document}
            execute={session.execute}
          />
          <DependencyEditor
            document={session.document}
            execute={session.execute}
          />
        </div>
      </main>
      <footer>
        <span>Conwaze increment 1</span>
        <span>Local · Offline · Stateless</span>
      </footer>
    </div>
  );
}
