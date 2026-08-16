import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useDialog } from '@/hooks/use-dialog';

import { DialogProvider } from './dialog-provider';

const TestComponent = () => {
  const dialog = useDialog();
  return (
    <button
      onClick={() =>
        dialog.openDialog({
          title: 'Confirm Delete',
          content: 'Are you sure?',
          primaryButton: { label: 'Delete', action: () => {} },
          secondaryButton: { label: 'Cancel' },
        })
      }
    >
      Open Dialog
    </button>
  );
};

describe('DialogProvider', () => {
  it('renders children', () => {
    render(
      <DialogProvider>
        <div data-testid="child">Child Content</div>
      </DialogProvider>
    );
    expect(screen.getByTestId('child')).toBeInTheDocument();
  });

  it('renders the dialog with its title and content when openDialog is called', async () => {
    render(
      <DialogProvider>
        <TestComponent />
      </DialogProvider>
    );
    act(() => screen.getByText('Open Dialog').click());

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Confirm Delete')).toBeInTheDocument();
    expect(screen.getByText('Are you sure?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
  });

  it('closes the dialog and triggers the action when the primary button is clicked', async () => {
    const primaryAction = vi.fn();
    const TestActionComponent = () => {
      const dialog = useDialog();
      return (
        <button
          onClick={() =>
            dialog.openDialog({
              title: 'Title',
              content: 'Content',
              primaryButton: { label: 'Confirm', action: primaryAction },
            })
          }
        >
          Open
        </button>
      );
    };

    render(
      <DialogProvider>
        <TestActionComponent />
      </DialogProvider>
    );
    act(() => screen.getByText('Open').click());
    await screen.findByRole('dialog');
    act(() => screen.getByText('Confirm').click());

    expect(primaryAction).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes the dialog when the secondary button is clicked, even without an action', async () => {
    render(
      <DialogProvider>
        <TestComponent />
      </DialogProvider>
    );
    act(() => screen.getByText('Open Dialog').click());
    await screen.findByRole('dialog');

    act(() => screen.getByText('Cancel').click());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders the primary (CTA) button rightmost, after secondary', async () => {
    render(
      <DialogProvider>
        <TestComponent />
      </DialogProvider>
    );
    act(() => screen.getByText('Open Dialog').click());
    await screen.findByRole('dialog');

    const buttons = screen.getAllByRole('button');
    expect(buttons[buttons.length - 2]).toHaveTextContent('Cancel');
    expect(buttons[buttons.length - 1]).toHaveTextContent('Delete');
  });

  it('applies the primary variant to the CTA button when multiple buttons exist', async () => {
    render(
      <DialogProvider>
        <TestComponent />
      </DialogProvider>
    );
    act(() => screen.getByText('Open Dialog').click());
    await screen.findByRole('dialog');

    expect(screen.getByRole('button', { name: 'Delete' })).toHaveClass('bg-primary');
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveClass('bg-secondary');
  });

  it('applies the secondary variant when only one button exists', async () => {
    const TestSingleButtonComponent = () => {
      const dialog = useDialog();
      return (
        <button
          onClick={() =>
            dialog.openDialog({
              title: 'Title',
              content: 'Content',
              primaryButton: { label: 'OK', action: () => {} },
            })
          }
        >
          Open
        </button>
      );
    };

    render(
      <DialogProvider>
        <TestSingleButtonComponent />
      </DialogProvider>
    );
    act(() => screen.getByText('Open').click());
    await screen.findByRole('dialog');

    expect(screen.getByRole('button', { name: 'OK' })).toHaveClass('bg-secondary');
  });
});
