import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';

interface Props {
  id: string;
  label: string;
  value: string;
  options: string[];
  placeholder: string;
  onChange: (value: string) => void;
  help?: ReactNode;
}

export function SearchableChooser({
  id,
  label,
  value,
  options,
  placeholder,
  onChange,
  help,
}: Props) {
  const listId = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const query = draft ?? value;
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const matches = options.filter((option) =>
    option.toLocaleLowerCase().startsWith(normalizedQuery),
  );
  const select = (option: string) => {
    onChange(option);
    setDraft(null);
    setOpen(false);
    setActiveIndex(-1);
  };
  const keyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((current) =>
        matches.length === 0 ? -1 : Math.min(current + 1, matches.length - 1),
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((current) =>
        matches.length === 0
          ? -1
          : current <= 0
            ? matches.length - 1
            : current - 1,
      );
    } else if (event.key === 'Enter' && open && activeIndex >= 0) {
      event.preventDefault();
      select(matches[activeIndex]);
    } else if (event.key === 'Escape') {
      setDraft(null);
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div className="chooser-field">
      <div className="field-label">
        <label htmlFor={id}>{label}</label>
        {help}
      </div>
      <div className="searchable-chooser">
        <input
          id={id}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={
            activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
          }
          autoComplete="off"
          value={query}
          placeholder={placeholder}
          onFocus={() => {
            setDraft(null);
            setOpen(true);
          }}
          onChange={(event) => {
            setDraft(event.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onKeyDown={keyDown}
          onBlur={() => {
            setDraft(null);
            setOpen(false);
            setActiveIndex(-1);
          }}
        />
        {open && (
          <div id={listId} role="listbox" className="chooser-options">
            {matches.length === 0 ? (
              <span className="chooser-empty">No matches</span>
            ) : (
              matches.map((option, index) => (
                <button
                  id={`${listId}-${index}`}
                  key={option}
                  type="button"
                  role="option"
                  aria-selected={option === value}
                  className={index === activeIndex ? 'active' : ''}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => select(option)}
                >
                  {option}
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
