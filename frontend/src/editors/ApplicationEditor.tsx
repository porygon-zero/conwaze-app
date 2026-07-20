import { useState, type FormEvent } from 'react';
import { deleteApplication, saveApplication } from '../domain/commands';
import { teamFor, type LandscapeDocument } from '../domain/model';
import { HelpTip } from '../ui/HelpTip';

interface Props {
  document: LandscapeDocument;
  execute: (
    command: (document: LandscapeDocument) => LandscapeDocument,
  ) => boolean;
}

export function ApplicationEditor({ document, execute }: Props) {
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [team, setTeam] = useState('');

  const reset = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setTeam('');
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const succeeded = execute((current) =>
      saveApplication(current, editing, { name, description }, team),
    );
    if (succeeded) reset();
  };
  const edit = (applicationName: string) => {
    const application = document.landscape.applications.find(
      (item) => item.name === applicationName,
    )!;
    setEditing(applicationName);
    setName(application.name);
    setDescription(application.description ?? '');
    setTeam(teamFor(document, application.name));
  };
  const remove = (applicationName: string) => {
    const incident = document.landscape.dependencies.filter(
      (item) =>
        item.source === applicationName || item.target === applicationName,
    ).length;
    if (
      !window.confirm(
        `Delete '${applicationName}' and ${incident} incoming/outgoing dependencies?`,
      )
    )
      return;
    execute((current) => deleteApplication(current, applicationName));
  };

  return (
    <section className="panel" aria-labelledby="applications-heading">
      <div className="section-heading">
        <div>
          <h2 id="applications-heading">Applications</h2>
          <p>Add applications and assign each to its owning team.</p>
        </div>
        <div className="heading-actions">
          <HelpTip label="About application ownership">
            Ownership determines the application color used in AS-IS graph
            views.
          </HelpTip>
          <span className="count">
            {document.landscape.applications.length}
          </span>
        </div>
      </div>
      {editing && <p className="edit-mode">Editing application: {editing}</p>}
      {document.landscape.teams.length === 0 ? (
        <p className="empty-hint">Create a team before adding applications.</p>
      ) : (
        <form className="editor-form" onSubmit={submit}>
          <label>
            Application name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={120}
            />
          </label>
          <label>
            Owning team
            <select
              value={team}
              onChange={(event) => setTeam(event.target.value)}
            >
              <option value="">Choose a team</option>
              {document.landscape.teams.map((item) => (
                <option key={item.name}>{item.name}</option>
              ))}
            </select>
          </label>
          <label className="wide">
            Description <span>(optional)</span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={4000}
              rows={2}
            />
          </label>
          <div className="form-actions">
            <button type="submit">
              {editing ? 'Save application' : 'Add application'}
            </button>
            {editing && (
              <button type="button" className="secondary" onClick={reset}>
                Cancel
              </button>
            )}
          </div>
        </form>
      )}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Team</th>
              <th>Description</th>
              <th className="actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {document.landscape.applications.length === 0 && (
              <tr className="empty-row">
                <td colSpan={4}>No applications yet.</td>
              </tr>
            )}
            {document.landscape.applications.map((application) => (
              <tr key={application.name}>
                <td>{application.name}</td>
                <td>{teamFor(document, application.name)}</td>
                <td className="description-cell">
                  {application.description || '—'}
                </td>
                <td className="actions">
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => edit(application.name)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="text-button danger"
                    onClick={() => remove(application.name)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
