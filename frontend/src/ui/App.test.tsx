import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

beforeEach(() => {
  vi.stubGlobal(
    'confirm',
    vi.fn(() => true),
  );
});

describe('Conwaze app', () => {
  it('opens an empty session on Home with product and stateless guidance', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', {
        name: /see how your software landscape communicates/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Conwaze')).toBeInTheDocument();
    expect(
      screen.getAllByText('Navigate software and team boundaries'),
    ).toHaveLength(1);
    expect(screen.getByText('Visualize')).toBeInTheDocument();
    expect(screen.getByText('Explore')).toBeInTheDocument();
    expect(screen.getByText('Coming soon')).toBeInTheDocument();
    expect(
      screen.queryByText(
        'Compare the current organization with optimized team boundaries.',
      ),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/does not persist your landscape/i),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Home' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(
      screen.queryByText(/safe to close|not exported/i),
    ).not.toBeInTheDocument();
  });

  it('starts manual creation from Home and blocks applications before teams', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(
      screen.getByRole('button', { name: 'Create a landscape' }),
    );
    expect(
      screen.getByRole('heading', { name: /build your landscape/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /export landscape/i }),
    ).toBeDisabled();
    expect(screen.getByRole('tab', { name: 'Teams' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(
      screen.queryByRole('region', { name: 'Applications' }),
    ).not.toBeInTheDocument();
  });

  it('keeps the empty graph available with actionable guidance', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Graph' }));
    expect(
      screen.getByRole('heading', { name: /graph needs applications/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/teams that own applications/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/directed dependencies/i)).toBeInTheDocument();
    expect(screen.getByText('v0.4.0')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Created by porygon-zero' }),
    ).toBeInTheDocument();
    const emptyGraph = screen.getByRole('region', {
      name: 'Your graph needs applications.',
    });
    const createButton = within(emptyGraph).getByRole('button', {
      name: 'Create a landscape',
    });
    const importButton = within(emptyGraph).getByRole('button', {
      name: 'Import landscape',
    });
    expect(createButton).not.toHaveClass('secondary');
    expect(importButton).not.toHaveClass('secondary');
    await user.click(createButton);
    expect(
      screen.getByRole('heading', { name: /build your landscape/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Teams' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('moves freely through focused Data steps while preserving overview actions', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Data' }));
    await user.click(screen.getByRole('tab', { name: 'Applications' }));
    expect(
      screen.getByRole('region', { name: 'Applications' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/create a team before adding applications/i),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Teams' }));
    await user.type(screen.getByLabelText('Team name'), 'Orders');
    await user.click(screen.getByRole('button', { name: 'Add team' }));
    expect(screen.getByRole('tab', { name: 'Teams' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
  });

  it('provides keyboard-focusable contextual help without decorative jargon', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Data' }));
    expect(
      screen.getByRole('button', { name: 'About team ownership' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Landscape modelling')).not.toBeInTheDocument();
  });

  it('keeps Home, Data, and Graph available', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: 'Home' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('button', { name: 'Data' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Graph' })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Landscape' }),
    ).not.toBeInTheDocument();
  });

  it('shows the product version and truthful data handling', () => {
    render(<App />);
    expect(screen.getByText('v0.4.0')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Created by porygon-zero' }),
    ).toHaveAttribute('href', 'https://github.com/porygon-zero');
    expect(
      screen.getByText(/sent to the local docker backend for validation/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/do not leave your computer/i)).toBeInTheDocument();
    expect(screen.queryByText(/local · offline/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/stays only/i)).not.toBeInTheDocument();
    expect(
      screen.getAllByRole('button', { name: 'Import landscape' }),
    ).toHaveLength(2);
    expect(
      screen.getByRole('button', { name: 'Export landscape' }),
    ).toBeDisabled();
  });

  it('unloads the current landscape after confirmation', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Data' }));
    await user.type(screen.getByLabelText('Team name'), 'Orders');
    await user.click(screen.getByRole('button', { name: 'Add team' }));
    expect(
      screen.getByRole('button', { name: 'Unload landscape' }),
    ).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Unload landscape' }));
    expect(window.confirm).toHaveBeenCalledWith(
      'Unload the current landscape? Any work you have not exported will be lost.',
    );
    expect(
      screen.getByRole('heading', {
        name: /see how your software landscape communicates/i,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Orders')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Unload landscape' }),
    ).not.toBeInTheDocument();
  });

  it('confirms before choosing a replacement landscape', async () => {
    const user = userEvent.setup();
    vi.mocked(window.confirm).mockReturnValue(false);
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Data' }));
    await user.type(screen.getByLabelText('Team name'), 'Orders');
    await user.click(screen.getByRole('button', { name: 'Add team' }));

    const fileInput =
      document.querySelector<HTMLInputElement>('input[type="file"]')!;
    const click = vi.spyOn(fileInput, 'click');
    await user.click(screen.getByRole('button', { name: 'Import landscape' }));

    expect(window.confirm).toHaveBeenCalledWith(
      'Replace the current landscape? Any work you have not exported will be lost.',
    );
    expect(click).not.toHaveBeenCalled();
    expect(screen.getByText('Orders')).toBeInTheDocument();
  });

  it('sorts and prefix-filters each Data list without changing totals', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Data' }));

    for (const team of ['Zulu', 'Finance', 'Fulfilment', 'Alpha']) {
      await user.type(screen.getByLabelText('Team name'), team);
      await user.click(screen.getByRole('button', { name: 'Add team' }));
    }
    const teamRows = screen.getAllByRole('row').slice(1);
    expect(
      teamRows.map((row) => within(row).getAllByRole('cell')[0].textContent),
    ).toEqual(['Alpha', 'Finance', 'Fulfilment', 'Zulu']);
    await user.type(screen.getByLabelText('Filter teams by name'), ' f ');
    expect(screen.getByRole('cell', { name: 'Finance' })).toBeInTheDocument();
    expect(
      screen.getByRole('cell', { name: 'Fulfilment' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('cell', { name: 'Alpha' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Teams' })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Applications' }));
    for (const application of ['Zulu API', 'Finance API', 'Alpha API']) {
      await user.type(screen.getByLabelText('Application name'), application);
      await choose(user, 'Owning team', 'Alpha');
      await user.click(screen.getByRole('button', { name: 'Add application' }));
    }
    await user.type(
      screen.getByLabelText('Filter applications by name'),
      'fin',
    );
    expect(
      screen.getByRole('cell', { name: 'Finance API' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('cell', { name: 'Alpha API' }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Dependencies' }));
    for (const dependency of ['Zulu call', 'Finance call', 'Alpha call']) {
      await user.type(screen.getByLabelText('Dependency name'), dependency);
      await choose(user, 'Source', 'Alpha API');
      await choose(user, 'Target', 'Finance API');
      await user.click(screen.getByRole('button', { name: 'Add dependency' }));
    }
    await user.type(screen.getByLabelText('Filter dependencies by name'), 'a');
    expect(
      screen.getByRole('cell', { name: 'Alpha call' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('cell', { name: 'Finance call' }),
    ).not.toBeInTheDocument();
  }, 15_000);

  it('creates a team and application without claiming export state', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Data' }));
    await user.type(screen.getByLabelText('Team name'), 'Orders');
    await user.click(screen.getByRole('button', { name: 'Add team' }));
    await user.click(screen.getByRole('tab', { name: 'Applications' }));
    await user.type(screen.getByLabelText('Application name'), 'Order API');
    await choose(user, 'Owning team', 'Orders');
    await user.click(screen.getByRole('button', { name: 'Add application' }));
    expect(screen.getAllByText('Order API').length).toBeGreaterThan(0);
    expect(
      screen.queryByText(/safe to close|not exported/i),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /export landscape/i }),
    ).toBeEnabled();
  });

  it('shows a blocked-delete domain message', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Data' }));
    await user.type(screen.getByLabelText('Team name'), 'Orders');
    await user.click(screen.getByRole('button', { name: 'Add team' }));
    await user.click(screen.getByRole('tab', { name: 'Applications' }));
    await user.type(screen.getByLabelText('Application name'), 'Order API');
    await choose(user, 'Owning team', 'Orders');
    await user.click(screen.getByRole('button', { name: 'Add application' }));
    await user.click(screen.getByRole('tab', { name: 'Teams' }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      /still owns applications/i,
    );
    expect(screen.getByRole('alert')).toHaveClass('error');
  });

  it('shows an unnamed dependency error in red', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Data' }));
    await user.type(screen.getByLabelText('Team name'), 'Orders');
    await user.click(screen.getByRole('button', { name: 'Add team' }));
    await user.click(screen.getByRole('tab', { name: 'Applications' }));
    for (const application of ['Order API', 'Ledger']) {
      await user.type(screen.getByLabelText('Application name'), application);
      await choose(user, 'Owning team', 'Orders');
      await user.click(screen.getByRole('button', { name: 'Add application' }));
    }
    await user.click(screen.getByRole('tab', { name: 'Dependencies' }));
    await choose(user, 'Source', 'Order API');
    await choose(user, 'Target', 'Ledger');
    await user.click(screen.getByRole('button', { name: 'Add dependency' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Dependency name is required.',
    );
    expect(screen.getByRole('alert')).toHaveClass('error');
  });
});

async function choose(
  user: ReturnType<typeof userEvent.setup>,
  label: string,
  value: string,
) {
  const chooser = screen.getByRole('combobox', { name: label });
  await user.clear(chooser);
  await user.type(chooser, value);
  await user.click(screen.getByRole('option', { name: value }));
}
