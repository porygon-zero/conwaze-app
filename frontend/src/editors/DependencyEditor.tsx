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
import { protocolLabel } from '../ui/protocolLabels';
import { SearchableChooser } from '../ui/SearchableChooser';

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
  const [filter, setFilter] = useState('');
  const sortedApplications = [...document.landscape.applications].sort(
    (left, right) => left.name.localeCompare(right.name),
  );
  const normalizedFilter = filter.trim().toLocaleLowerCase();
  const visibleDependencies = [...document.landscape.dependencies]
    .sort(
      (left, right) =>
        left.name.localeCompare(right.name) || left.id.localeCompare(right.id),
    )
    .filter((dependency) =>
      dependency.name.toLocaleLowerCase().startsWith(normalizedFilter),
    );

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
      </div>
      {editing && <p className="edit-mode">Editing dependency: {name}</p>}
      {!ready ? (
        <p className="empty-hint">
          Create at least two applications before adding dependencies.
        </p>
      ) : (
        <form className="dependency-form" onSubmit={submit}>
          <div className="field-control">
            <div className="field-label">
              <label htmlFor="dependency-name">Dependency name</label>
            </div>
            <input
              id="dependency-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={120}
            />
          </div>
          <SearchableChooser
            id="dependency-source"
            label="Source"
            value={source}
            options={sortedApplications.map((item) => item.name)}
            placeholder="Choose source"
            onChange={setSource}
            help={
              <HelpTip label="About dependency direction">
                The source application depends on or knows about the target. The
                graph arrow points from source to target.
              </HelpTip>
            }
          />
          <SearchableChooser
            id="dependency-target"
            label="Target"
            value={target}
            options={sortedApplications.map((item) => item.name)}
            placeholder="Choose target"
            onChange={setTarget}
            help={
              <HelpTip label="About dependency target">
                The target is the application known about or called by the
                source. The graph arrow points to it.
              </HelpTip>
            }
          />
          <div className="field-control">
            <div className="field-label">
              <label htmlFor="dependency-protocol">Protocol</label>
              <HelpTip label="About dependency protocol">
                Choose the communication mechanism used by this dependency.
              </HelpTip>
            </div>
            <select
              id="dependency-protocol"
              aria-label="Protocol"
              value={protocol}
              onChange={(event) => setProtocol(event.target.value as Protocol)}
            >
              {PROTOCOLS.map((item) => (
                <option key={item} value={item}>
                  {protocolLabel(item)}
                </option>
              ))}
            </select>
          </div>
          <div className="field-control wide">
            <div className="field-label">
              <label htmlFor="dependency-description">
                Description <span>(optional)</span>
              </label>
            </div>
            <textarea
              id="dependency-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={4000}
              rows={2}
            />
          </div>
          <fieldset className="frequency-field wide">
            <legend>
              Frequency <span>(optional)</span>
              <HelpTip label="About dependency frequency">
                Records numeric requests or messages per selected time unit.
              </HelpTip>
            </legend>
            <div className="frequency-inputs">
              <label>
                Value
                <input
                  type="number"
                  min="0.0000001"
                  step="any"
                  value={frequency}
                  onChange={(event) => setFrequency(event.target.value)}
                />
              </label>
              <label>
                Per time unit
                <select
                  value={unit}
                  onChange={(event) =>
                    setUnit(event.target.value as FrequencyUnit)
                  }
                >
                  {FREQUENCY_UNITS.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
            </div>
          </fieldset>
          <div className="form-actions full-row">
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
      <div className="list-filter">
        <label>
          Filter dependencies by name
          <input
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Start typing a dependency name"
          />
        </label>
        {normalizedFilter && (
          <span>
            {visibleDependencies.length} of{' '}
            {document.landscape.dependencies.length}
          </span>
        )}
      </div>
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
            {visibleDependencies.length === 0 && (
              <tr className="empty-row">
                <td colSpan={6}>
                  {document.landscape.dependencies.length === 0
                    ? 'No dependencies yet.'
                    : 'No dependencies match this filter.'}
                </td>
              </tr>
            )}
            {visibleDependencies.map((dependency) => (
              <tr key={dependency.id}>
                <td>{dependency.name}</td>
                <td>
                  <span className="direction">
                    {dependency.source} <b>→</b> {dependency.target}
                  </span>
                </td>
                <td>
                  <span className="tag">
                    {protocolLabel(dependency.protocol)}
                  </span>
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
