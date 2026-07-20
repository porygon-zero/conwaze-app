import { useState, type FormEvent } from 'react';
import {
  addTeam,
  deleteTeam,
  ownedApplicationCount,
  renameTeam,
} from '../domain/commands';
import type { LandscapeDocument } from '../domain/model';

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
          <p className="eyebrow">Landscape modelling</p>
          <h2 id="teams-heading">Teams</h2>
        </div>
        <span className="count">{document.landscape.teams.length}</span>
      </div>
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
