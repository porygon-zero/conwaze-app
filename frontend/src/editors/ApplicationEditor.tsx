import { useState, type FormEvent } from 'react';
import { deleteApplication, saveApplication } from '../domain/commands';
import { teamFor, type LandscapeDocument } from '../domain/model';
import { HelpTip } from '../ui/HelpTip';
import { SearchableChooser } from '../ui/SearchableChooser';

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
  const [filter, setFilter] = useState('');
  const sortedTeams = [...document.landscape.teams].sort((left, right) =>
    left.name.localeCompare(right.name),
  );
  const normalizedFilter = filter.trim().toLocaleLowerCase();
  const visibleApplications = [...document.landscape.applications]
    .sort((left, right) => left.name.localeCompare(right.name))
    .filter((application) =>
      application.name.toLocaleLowerCase().startsWith(normalizedFilter),
    );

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
      </div>
      {editing && <p className="edit-mode">Editing application: {editing}</p>}
      {document.landscape.teams.length === 0 ? (
        <p className="empty-hint">Create a team before adding applications.</p>
      ) : (
        <form className="editor-form application-form" onSubmit={submit}>
          <div className="field-control">
            <div className="field-label">
              <label htmlFor="application-name">Application name</label>
            </div>
            <input
              id="application-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={120}
            />
          </div>
          <SearchableChooser
            id="application-team"
            label="Owning team"
            value={team}
            options={sortedTeams.map((item) => item.name)}
            placeholder="Choose a team"
            onChange={setTeam}
            help={
              <HelpTip label="About application ownership">
                Ownership determines the application color used in AS-IS graph
                views.
              </HelpTip>
            }
          />
          <div className="field-control">
            <div className="field-label">
              <label htmlFor="application-description">
                Description <span>(optional)</span>
              </label>
            </div>
            <textarea
              id="application-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={4000}
              rows={2}
            />
          </div>
          <div className="form-actions full-row">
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
      <div className="list-filter">
        <label>
          Filter applications by name
          <input
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Start typing an application name"
          />
        </label>
        {normalizedFilter && (
          <span>
            {visibleApplications.length} of{' '}
            {document.landscape.applications.length}
          </span>
        )}
      </div>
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
            {visibleApplications.length === 0 && (
              <tr className="empty-row">
                <td colSpan={4}>
                  {document.landscape.applications.length === 0
                    ? 'No applications yet.'
                    : 'No applications match this filter.'}
                </td>
              </tr>
            )}
            {visibleApplications.map((application) => (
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
