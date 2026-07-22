import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

interface Props {
  id: string;
  label: string;
  value: string;
  options: string[];
  placeholder: string;
  onChange: (value: string) => void;
  help?: ReactNode;
  listPlacement?: 'down' | 'up';
}

export function SearchableChooser({
  id,
  label,
  value,
  options,
  placeholder,
  onChange,
  help,
  listPlacement = 'down',
}: Props) {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [listStyle, setListStyle] = useState<CSSProperties>({});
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
  useLayoutEffect(() => {
    if (!open) return;

    const positionList = () => {
      const rect = inputRef.current?.getBoundingClientRect();
      if (!rect) return;
      const gap = 4;
      const availableHeight =
        listPlacement === 'up'
          ? rect.top - gap
          : window.innerHeight - rect.bottom - gap;
      setListStyle({
        position: 'fixed',
        left: rect.left,
        width: rect.width,
        maxHeight: Math.min(210, Math.max(80, availableHeight)),
        ...(listPlacement === 'up'
          ? { bottom: window.innerHeight - rect.top + gap }
          : { top: rect.bottom + gap }),
      });
    };

    positionList();
    window.addEventListener('resize', positionList);
    window.addEventListener('scroll', positionList, true);
    return () => {
      window.removeEventListener('resize', positionList);
      window.removeEventListener('scroll', positionList, true);
    };
  }, [listPlacement, open]);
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
          ref={inputRef}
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
        {open &&
          createPortal(
            <div
              id={listId}
              role="listbox"
              className={`chooser-options chooser-options-${listPlacement}`}
              style={listStyle}
            >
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
            </div>,
            document.body,
          )}
      </div>
    </div>
  );
}
