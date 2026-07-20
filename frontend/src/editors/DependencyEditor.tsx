import { useState, type FormEvent } from 'react';
import { deleteDependency, saveDependency } from '../domain/commands';
import {
  FREQUENCY_UNITS,
  PROTOCOLS,
  createId,
  type Dependency,
  type FrequencyUnit,
  type LandscapeDocument,
  type Protocol,
} from '../domain/model';

interface Props {
  document: LandscapeDocument;
  execute: (
    command: (document: LandscapeDocument) => LandscapeDocument,
  ) => boolean;
}

export function DependencyEditor({ document, execute }: Props) {
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [source, setSource] = useState('');
  const [target, setTarget] = useState('');
  const [protocol, setProtocol] = useState<Protocol>('HTTP/REST');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState('');
  const [unit, setUnit] = useState<FrequencyUnit>('minute');

  const reset = () => {
    setEditing(null);
    setName('');
    setSource('');
    setTarget('');
    setProtocol('HTTP/REST');
    setDescription('');
    setFrequency('');
    setUnit('minute');
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const dependency: Dependency = {
      id: editing ?? createId(),
      name,
      source,
      target,
      protocol,
      description,
      ...(frequency ? { frequency: { value: Number(frequency), unit } } : {}),
    };
    if (execute((current) => saveDependency(current, editing, dependency)))
      reset();
  };
  const edit = (dependency: Dependency) => {
    setEditing(dependency.id);
    setName(dependency.name);
    setSource(dependency.source);
    setTarget(dependency.target);
    setProtocol(dependency.protocol);
    setDescription(dependency.description ?? '');
    setFrequency(dependency.frequency?.value.toString() ?? '');
    setUnit(dependency.frequency?.unit ?? 'minute');
  };
  const ready = document.landscape.applications.length >= 2;

  return (
    <section className="panel full" aria-labelledby="dependencies-heading">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Directed communication</p>
          <h2 id="dependencies-heading">Dependencies</h2>
        </div>
        <span className="count">{document.landscape.dependencies.length}</span>
      </div>
      {!ready ? (
        <p className="empty-hint">
          Create at least two applications before adding dependencies.
        </p>
      ) : (
        <form className="dependency-form" onSubmit={submit}>
          <label>
            Dependency name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={120}
            />
          </label>
          <label>
            Source
            <select
              value={source}
              onChange={(event) => setSource(event.target.value)}
            >
              <option value="">Choose source</option>
              {document.landscape.applications.map((item) => (
                <option key={item.name}>{item.name}</option>
              ))}
            </select>
          </label>
          <label>
            Target
            <select
              value={target}
              onChange={(event) => setTarget(event.target.value)}
            >
              <option value="">Choose target</option>
              {document.landscape.applications.map((item) => (
                <option key={item.name}>{item.name}</option>
              ))}
            </select>
          </label>
          <label>
            Protocol
            <select
              value={protocol}
              onChange={(event) => setProtocol(event.target.value as Protocol)}
            >
              {PROTOCOLS.map((item) => (
                <option key={item}>{item}</option>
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
          <label>
            Frequency <span>(optional)</span>
            <input
              type="number"
              min="0"
              step="any"
              value={frequency}
              onChange={(event) => setFrequency(event.target.value)}
            />
          </label>
          <label>
            Per
            <select
              value={unit}
              onChange={(event) => setUnit(event.target.value as FrequencyUnit)}
            >
              {FREQUENCY_UNITS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <div className="form-actions">
            <button type="submit">
              {editing ? 'Save dependency' : 'Add dependency'}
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
              <th>Direction</th>
              <th>Protocol</th>
              <th>Frequency</th>
              <th>Description</th>
              <th className="actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {document.landscape.dependencies.map((dependency) => (
              <tr key={dependency.id}>
                <td>{dependency.name}</td>
                <td>
                  <span className="direction">
                    {dependency.source} <b>→</b> {dependency.target}
                  </span>
                </td>
                <td>
                  <span className="tag">{dependency.protocol}</span>
                </td>
                <td>
                  {dependency.frequency
                    ? `${dependency.frequency.value} / ${dependency.frequency.unit}`
                    : '—'}
                </td>
                <td className="description-cell">
                  {dependency.description || '—'}
                </td>
                <td className="actions">
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => edit(dependency)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="text-button danger"
                    onClick={() =>
                      execute((current) =>
                        deleteDependency(current, dependency.id),
                      )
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
