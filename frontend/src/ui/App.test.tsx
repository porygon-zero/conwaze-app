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
    expect(screen.getByText(/conwaze is stateless/i)).toBeInTheDocument();
    expect(
      screen.getByText(/imports are sent to the local docker backend/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/do not leave this computer/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/stays only in this browser/i),
    ).not.toBeInTheDocument();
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
    expect(screen.getByRole('button', { name: /export json/i })).toBeDisabled();
    expect(screen.getByRole('tab', { name: /teams.*0/i })).toHaveAttribute(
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
    const emptyGraph = screen.getByRole('region', {
      name: 'Your graph needs applications.',
    });
    const createButton = within(emptyGraph).getByRole('button', {
      name: 'Create a landscape',
    });
    const importButton = within(emptyGraph).getByRole('button', {
      name: 'Import JSON',
    });
    expect(createButton).not.toHaveClass('secondary');
    expect(importButton).not.toHaveClass('secondary');
    await user.click(createButton);
    expect(
      screen.getByRole('heading', { name: /build your landscape/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /teams.*0/i })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('moves freely through focused Data steps while preserving overview actions', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Data' }));
    await user.click(screen.getByRole('tab', { name: /applications.*0/i }));
    expect(
      screen.getByRole('region', { name: 'Applications' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/create a team before adding applications/i),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /teams.*0/i }));
    await user.type(screen.getByLabelText('Team name'), 'Orders');
    await user.click(screen.getByRole('button', { name: 'Add team' }));
    expect(screen.getByRole('tab', { name: /teams.*1/i })).toBeInTheDocument();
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

  it('creates a team and application without claiming export state', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Data' }));
    await user.type(screen.getByLabelText('Team name'), 'Orders');
    await user.click(screen.getByRole('button', { name: 'Add team' }));
    await user.click(screen.getByRole('tab', { name: /applications.*0/i }));
    await user.type(screen.getByLabelText('Application name'), 'Order API');
    await user.selectOptions(screen.getByLabelText('Owning team'), 'Orders');
    await user.click(screen.getByRole('button', { name: 'Add application' }));
    expect(screen.getAllByText('Order API').length).toBeGreaterThan(0);
    expect(
      screen.queryByText(/safe to close|not exported/i),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /export json/i })).toBeEnabled();
  });

  it('shows a blocked-delete domain message', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Data' }));
    await user.type(screen.getByLabelText('Team name'), 'Orders');
    await user.click(screen.getByRole('button', { name: 'Add team' }));
    await user.click(screen.getByRole('tab', { name: /applications.*0/i }));
    await user.type(screen.getByLabelText('Application name'), 'Order API');
    await user.selectOptions(screen.getByLabelText('Owning team'), 'Orders');
    await user.click(screen.getByRole('button', { name: 'Add application' }));
    await user.click(screen.getByRole('tab', { name: /teams.*1/i }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByRole('status')).toHaveTextContent(
      /still owns applications/i,
    );
  });
});
