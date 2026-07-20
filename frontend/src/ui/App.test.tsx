import { render, screen } from '@testing-library/react';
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
  it('guides an empty user and blocks application creation before teams', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /describe the system/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/create a team before adding applications/i),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /export json/i })).toBeDisabled();
  });

  it('creates a team and application and marks the document dirty', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText('Team name'), 'Orders');
    await user.click(screen.getByRole('button', { name: 'Add team' }));
    await user.type(screen.getByLabelText('Application name'), 'Order API');
    await user.selectOptions(screen.getByLabelText('Owning team'), 'Orders');
    await user.click(screen.getByRole('button', { name: 'Add application' }));
    expect(screen.getAllByText('Order API').length).toBeGreaterThan(0);
    expect(screen.getByLabelText('Document is unsaved')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /export json/i })).toBeEnabled();
  });

  it('shows a blocked-delete domain message', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText('Team name'), 'Orders');
    await user.click(screen.getByRole('button', { name: 'Add team' }));
    await user.type(screen.getByLabelText('Application name'), 'Order API');
    await user.selectOptions(screen.getByLabelText('Owning team'), 'Orders');
    await user.click(screen.getByRole('button', { name: 'Add application' }));
    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0]);
    expect(screen.getByRole('status')).toHaveTextContent(
      /still owns applications/i,
    );
  });
});
