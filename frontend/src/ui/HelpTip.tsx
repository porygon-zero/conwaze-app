import { useId } from 'react';

interface Props {
  label: string;
  children: string;
}

export function HelpTip({ label, children }: Props) {
  const id = useId();
  return (
    <span className="help-tip">
      <button type="button" aria-label={label} aria-describedby={id}>
        ?
      </button>
      <span id={id} role="tooltip">
        {children}
      </span>
    </span>
  );
}
