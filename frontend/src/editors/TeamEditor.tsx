import { useState, type FormEvent } from 'react';
import {
  addTeam,
  deleteTeam,
  ownedApplicationCount,
  renameTeam,
} from '../domain/commands';
import type { LandscapeDocument } from '../domain/model';
import { HelpTip } from '../ui/HelpTip';

interface Props {
  document: LandscapeDocument;
  execute: (
    command: (document: LandscapeDocument) => LandscapeDocument,
  ) => boolean;
}

export function TeamEditor({ document, execute }: Props) {
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const succeeded = execute((current) =>
      editing === null
        ? addTeam(current, name)
        : renameTeam(current, editing, name),
    );
    if (succeeded) {
      setEditing(null);
      setName('');
    }
  };

  return (
    <section className="panel" aria-labelledby="teams-heading">
      <div className="section-heading">
        <div>
          <h2 id="teams-heading">Teams</h2>
          <p>Create the teams that own applications.</p>
        </div>
        <div className="heading-actions">
          <HelpTip label="About team ownership">
            Every application belongs to exactly one owning team. Ownership
            determines its color in the graph.
          </HelpTip>
          <span className="count">{document.landscape.teams.length}</span>
        </div>
      </div>
      {editing && <p className="edit-mode">Editing team: {editing}</p>}
      <form className="inline-form" onSubmit={submit}>
        <label>
          Team name
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={120}
          />
        </label>
        <button type="submit">{editing ? 'Save team' : 'Add team'}</button>
        {editing && (
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setEditing(null);
              setName('');
            }}
          >
            Cancel
          </button>
        )}
      </form>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Applications</th>
              <th className="actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {document.landscape.teams.length === 0 && (
              <tr className="empty-row">
                <td colSpan={3}>No teams yet. Add your first team above.</td>
              </tr>
            )}
            {document.landscape.teams.map((team) => (
              <tr key={team.name}>
                <td>{team.name}</td>
                <td>{ownedApplicationCount(document, team)}</td>
                <td className="actions">
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => {
                      setEditing(team.name);
                      setName(team.name);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="text-button danger"
                    onClick={() =>
                      execute((current) => deleteTeam(current, team.name))
                    }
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
