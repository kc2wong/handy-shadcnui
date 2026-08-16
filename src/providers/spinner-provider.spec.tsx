import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useSpinner } from '@/hooks/use-spinner';

import { SpinnerProvider } from './spinner-provider';

const TestComponent = ({ label }: { label?: string }) => {
  const spinner = useSpinner();
  return (
    <div>
      <button onClick={() => spinner.show(label)}>Show</button>
      <button onClick={() => spinner.hide()}>Hide</button>
    </div>
  );
};

describe('SpinnerProvider', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders children', () => {
    render(
      <SpinnerProvider>
        <div data-testid="child">Child Content</div>
      </SpinnerProvider>
    );
    expect(screen.getByTestId('child')).toBeInTheDocument();
  });

  it('shows the spinner after a 300ms delay when show is called', () => {
    render(
      <SpinnerProvider>
        <TestComponent label="Loading..." />
      </SpinnerProvider>
    );

    act(() => screen.getByText('Show').click());
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('uses the configured loading label when none is passed to show', () => {
    const config = { label: { loading: () => 'Default loading...' } };
    render(
      <SpinnerProvider config={config}>
        <TestComponent />
      </SpinnerProvider>
    );

    act(() => {
      screen.getByText('Show').click();
      vi.advanceTimersByTime(300);
    });

    expect(screen.getByText('Default loading...')).toBeInTheDocument();
  });

  it('hides the spinner when hide is called', () => {
    render(
      <SpinnerProvider>
        <TestComponent />
      </SpinnerProvider>
    );

    act(() => {
      screen.getByText('Show').click();
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByRole('status')).toBeInTheDocument();

    act(() => screen.getByText('Hide').click());
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('does not show the spinner if hide is called before the 300ms delay elapses', () => {
    render(
      <SpinnerProvider>
        <TestComponent />
      </SpinnerProvider>
    );

    act(() => screen.getByText('Show').click());
    act(() => screen.getByText('Hide').click());
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('keeps the spinner visible with concurrent show calls until every hide is matched (reference counting)', () => {
    render(
      <SpinnerProvider>
        <TestComponent />
      </SpinnerProvider>
    );

    act(() => {
      screen.getByText('Show').click();
      screen.getByText('Show').click();
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByRole('status')).toBeInTheDocument();

    act(() => screen.getByText('Hide').click());
    expect(screen.getByRole('status')).toBeInTheDocument();

    act(() => screen.getByText('Hide').click());
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
