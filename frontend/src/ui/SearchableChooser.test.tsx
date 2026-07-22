import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { SearchableChooser } from './SearchableChooser';

function Harness() {
  const [value, setValue] = useState('');
  return (
    <SearchableChooser
      id="team"
      label="Owning team"
      value={value}
      options={['Alpha', 'Finance', 'Fulfilment', 'Zulu']}
      placeholder="Choose a team"
      onChange={setValue}
    />
  );
}

function UpwardHarness() {
  return (
    <SearchableChooser
      id="application"
      label="Find application"
      value=""
      options={['Catalog', 'Checkout']}
      placeholder="Choose an application"
      onChange={() => undefined}
      listPlacement="up"
    />
  );
}

describe('SearchableChooser', () => {
  it('narrows options by prefix and selects with the keyboard', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const chooser = screen.getByRole('combobox', { name: 'Owning team' });

    await user.click(chooser);
    await user.type(chooser, 'f');
    expect(screen.getByRole('option', { name: 'Finance' })).toBeInTheDocument();
    expect(
      screen.getByRole('option', { name: 'Fulfilment' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('option', { name: 'Alpha' }),
    ).not.toBeInTheDocument();

    await user.keyboard('{ArrowDown}{Enter}');
    expect(chooser).toHaveValue('Finance');
    expect(chooser).toHaveAttribute('aria-expanded', 'false');
  });

  it('reports no prefix matches and clears invalid free text on blur', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const chooser = screen.getByRole('combobox', { name: 'Owning team' });

    await user.type(chooser, 'missing');
    expect(screen.getByText('No matches')).toBeInTheDocument();
    await user.tab();
    expect(chooser).toHaveValue('');
  });

  it('can place its option list above the field', async () => {
    const user = userEvent.setup();
    render(<UpwardHarness />);
    await user.click(
      screen.getByRole('combobox', { name: 'Find application' }),
    );
    expect(screen.getByRole('listbox')).toHaveClass('chooser-options-up');
    expect(screen.getByRole('listbox').parentElement).toBe(document.body);
  });
});
