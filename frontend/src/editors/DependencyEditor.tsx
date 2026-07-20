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
import { HelpTip } from '../ui/HelpTip';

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
          <h2 id="dependencies-heading">Dependencies</h2>
          <p>Record which application knows about or calls another.</p>
        </div>
        <div className="heading-actions">
          <HelpTip label="About dependency direction">
            The source application depends on or knows about the target. The
            graph arrow points from source to target.
          </HelpTip>
          <HelpTip label="About dependency protocol">
            Choose the communication mechanism used by this dependency.
          </HelpTip>
          <HelpTip label="About dependency frequency">
            Frequency is optional and records numeric requests or messages per
            selected time unit.
          </HelpTip>
          <span className="count">
            {document.landscape.dependencies.length}
          </span>
        </div>
      </div>
      {editing && <p className="edit-mode">Editing dependency: {name}</p>}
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
              aria-label="Protocol"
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
            {document.landscape.dependencies.length === 0 && (
              <tr className="empty-row">
                <td colSpan={6}>No dependencies yet.</td>
              </tr>
            )}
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
