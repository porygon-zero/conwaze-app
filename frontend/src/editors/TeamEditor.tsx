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
  const [filter, setFilter] = useState('');
  const normalizedFilter = filter.trim().toLocaleLowerCase();
  const visibleTeams = [...document.landscape.teams]
    .sort((left, right) => left.name.localeCompare(right.name))
    .filter((team) =>
      team.name.toLocaleLowerCase().startsWith(normalizedFilter),
    );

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
          <div className="title-with-help">
            <h2 id="teams-heading">Teams</h2>
            <HelpTip label="About team ownership">
              Every application belongs to exactly one owning team. Ownership
              determines its color in the graph.
            </HelpTip>
          </div>
          <p>Create the teams that own applications.</p>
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
      <div className="list-filter">
        <label>
          Filter teams by name
          <input
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Start typing a team name"
          />
        </label>
        {normalizedFilter && (
          <span>
            {visibleTeams.length} of {document.landscape.teams.length}
          </span>
        )}
      </div>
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
            {visibleTeams.length === 0 && (
              <tr className="empty-row">
                <td colSpan={3}>
                  {document.landscape.teams.length === 0
                    ? 'No teams yet. Add your first team above.'
                    : 'No teams match this filter.'}
                </td>
              </tr>
            )}
            {visibleTeams.map((team) => (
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
