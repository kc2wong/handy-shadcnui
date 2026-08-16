import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ToastContextConfig, ToastIntent } from '@/contexts/toast-context';
import { useToast } from '@/hooks/use-toast';

import { ToastProvider } from './toast-provider';

const TestComponent = ({
  intent = 'info',
  message = 'Test message',
  dismissLabel,
  intentLabel,
}: {
  intent?: ToastIntent;
  message?: string;
  dismissLabel?: string;
  intentLabel?: string;
}) => {
  const toast = useToast();
  return (
    <button onClick={() => toast[intent](message, dismissLabel, intentLabel)}>Show Toast</button>
  );
};

const renderWithConfig = (children: React.ReactNode, config?: ToastContextConfig) =>
  render(<ToastProvider config={config}>{children}</ToastProvider>);

describe('ToastProvider', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders children', () => {
    renderWithConfig(<div data-testid="child">Child Content</div>);
    expect(screen.getByTestId('child')).toBeInTheDocument();
  });

  it('shows a toast with capitalized intent as title and message as description', () => {
    renderWithConfig(<TestComponent intent="success" message="Saved successfully" />);
    act(() => screen.getByText('Show Toast').click());

    expect(screen.getByText('Success')).toBeInTheDocument();
    expect(screen.getByText('Saved successfully')).toBeInTheDocument();
  });

  it('uses intentLabel as the title when provided', () => {
    renderWithConfig(
      <TestComponent intent="success" intentLabel="Saved!" message="Saved successfully" />
    );
    act(() => screen.getByText('Show Toast').click());

    expect(screen.getByText('Saved!')).toBeInTheDocument();
    expect(screen.queryByText('Success')).not.toBeInTheDocument();
  });

  it('bypasses built-in rendering and calls toastCreator when configured', () => {
    const toastCreator = vi.fn();
    renderWithConfig(<TestComponent intent="warning" message="Careful" />, { toastCreator });
    act(() => screen.getByText('Show Toast').click());

    expect(toastCreator).toHaveBeenCalledWith('Careful', 'warning');
    expect(screen.queryByText('Warning')).not.toBeInTheDocument();
  });

  it('renders a dismiss action button with the given label instead of a close icon', () => {
    renderWithConfig(<TestComponent dismissLabel="Got it" intent="info" />);
    act(() => screen.getByText('Show Toast').click());

    expect(screen.getByRole('button', { name: 'Got it' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Close toast' })).not.toBeInTheDocument();
  });

  it('renders a close icon button when no dismissLabel is provided', () => {
    renderWithConfig(<TestComponent intent="info" />);
    act(() => screen.getByText('Show Toast').click());

    // ToastClose is aria-hidden until expanded/focused (Base UI's stacked-toast affordance),
    // so query it by its data-slot rather than an accessible role.
    expect(document.querySelector('[data-slot="toast-close"]')).toBeInTheDocument();
  });

  it('shows a close icon immediately for an error toast with no dismissTimeout configured', () => {
    renderWithConfig(<TestComponent intent="error" message="Something broke" />);
    act(() => screen.getByText('Show Toast').click());

    expect(screen.getByText('Something broke')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="toast-close"]')).toBeInTheDocument();
  });

  it('hides both the action and close icon on an error toast until dismissTimeout elapses', () => {
    renderWithConfig(<TestComponent dismissLabel="Dismiss" intent="error" message="Failed" />, {
      dismissTimeout: 3000,
    });
    act(() => screen.getByText('Show Toast').click());

    expect(screen.getByText('Failed')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Dismiss' })).not.toBeInTheDocument();
    expect(document.querySelector('[data-slot="toast-close"]')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
  });

  it('reveals a close icon after dismissTimeout when no dismissLabel was given', () => {
    renderWithConfig(<TestComponent intent="error" message="Failed" />, { dismissTimeout: 3000 });
    act(() => screen.getByText('Show Toast').click());

    expect(document.querySelector('[data-slot="toast-close"]')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(document.querySelector('[data-slot="toast-close"]')).toBeInTheDocument();
  });

  it('applies the configured position to the toast viewport', () => {
    renderWithConfig(<TestComponent intent="info" />, { position: 'bottom' });
    act(() => screen.getByText('Show Toast').click());

    const viewport = document.querySelector('[data-slot="toast-viewport"]');
    expect(viewport).toHaveClass('!bottom-4');
  });
});
