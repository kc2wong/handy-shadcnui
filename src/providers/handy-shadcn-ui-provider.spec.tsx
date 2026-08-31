import { act, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useLogger } from '@/hooks/use-logger';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTheme } from '@/hooks/use-theme';

import { HandyShadcnUiProvider } from './handy-shadcn-ui-provider';

const MobileConsumer = () => {
  const isMobile = useIsMobile();
  return <div data-testid="is-mobile">{String(isMobile)}</div>;
};

const ThemeConsumer = () => {
  const { currentTheme, switchTheme } = useTheme();
  return (
    <div>
      <div data-testid="current-theme">{currentTheme}</div>
      <button onClick={() => switchTheme('dark')}>To Dark</button>
      <button onClick={() => switchTheme('light')}>To Light</button>
      <button onClick={() => switchTheme('custom')}>To Custom</button>
    </div>
  );
};

const LoggerConsumer = () => {
  const logger = useLogger();
  return <button onClick={() => logger.warn('careful')}>Log</button>;
};

const setMatchMediaDarkPreference = (isDark: boolean) => {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query === '(prefers-color-scheme: dark)' && isDark,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
};

describe('HandyShadcnUiProvider', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('light', 'dark', 'custom');
    setMatchMediaDarkPreference(false);
  });

  afterEach(() => {
    document.documentElement.classList.remove('light', 'dark', 'custom');
  });

  it('renders children', () => {
    render(
      <HandyShadcnUiProvider>
        <div data-testid="child">Child</div>
      </HandyShadcnUiProvider>
    );
    expect(screen.getByTestId('child')).toBeInTheDocument();
  });

  it('queries the default mobileBreakpoint (768px, matching Tailwind v4\'s default md breakpoint) via matchMedia', () => {
    const matchMediaSpy = vi.spyOn(window, 'matchMedia');
    render(
      <HandyShadcnUiProvider>
        <MobileConsumer />
      </HandyShadcnUiProvider>
    );
    expect(matchMediaSpy).toHaveBeenCalledWith('(max-width: 768px)');
  });

  it('queries a custom mobileBreakpoint via matchMedia', () => {
    const matchMediaSpy = vi.spyOn(window, 'matchMedia');
    render(
      <HandyShadcnUiProvider mobileBreakpoint={480}>
        <MobileConsumer />
      </HandyShadcnUiProvider>
    );
    expect(matchMediaSpy).toHaveBeenCalledWith('(max-width: 480px)');
  });

  it('resolves the initial theme from the defaultTheme prop and applies it to <html>', () => {
    render(
      <HandyShadcnUiProvider theme={{ defaultTheme: 'dark' }}>
        <ThemeConsumer />
      </HandyShadcnUiProvider>
    );
    expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('falls back to the OS color-scheme preference when no defaultTheme or stored theme exists', () => {
    setMatchMediaDarkPreference(true);
    render(
      <HandyShadcnUiProvider>
        <ThemeConsumer />
      </HandyShadcnUiProvider>
    );
    expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
  });

  it('prefers a theme already stored in localStorage over defaultTheme', () => {
    localStorage.setItem('theme', 'custom');
    render(
      <HandyShadcnUiProvider theme={{ defaultTheme: 'light' }}>
        <ThemeConsumer />
      </HandyShadcnUiProvider>
    );
    expect(screen.getByTestId('current-theme')).toHaveTextContent('custom');
  });

  it('reads/writes localStorage under a custom storageKey', () => {
    render(
      <HandyShadcnUiProvider theme={{ storageKey: 'my-theme', defaultTheme: 'light' }}>
        <ThemeConsumer />
      </HandyShadcnUiProvider>
    );
    act(() => screen.getByText('To Dark').click());
    expect(localStorage.getItem('my-theme')).toBe('dark');
    expect(localStorage.getItem('theme')).toBeNull();
  });

  it('switchTheme toggles the light/dark/custom class on <html>', () => {
    render(
      <HandyShadcnUiProvider theme={{ defaultTheme: 'light' }}>
        <ThemeConsumer />
      </HandyShadcnUiProvider>
    );

    act(() => screen.getByText('To Dark').click());
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.classList.contains('light')).toBe(false);

    act(() => screen.getByText('To Custom').click());
    expect(document.documentElement.classList.contains('custom')).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('toggles between light and dark on the global "d" keydown shortcut', () => {
    render(
      <HandyShadcnUiProvider theme={{ defaultTheme: 'light' }}>
        <ThemeConsumer />
      </HandyShadcnUiProvider>
    );

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'd' }));
    });
    expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'd' }));
    });
    expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
  });

  it('does not toggle the theme when disableThemeToggleShortcut is set', () => {
    render(
      <HandyShadcnUiProvider theme={{ defaultTheme: 'light', disableThemeToggleShortcut: true }}>
        <ThemeConsumer />
      </HandyShadcnUiProvider>
    );

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'd' }));
    });
    expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
  });

  it('ignores the "d" shortcut while focus is in an editable element', () => {
    render(
      <HandyShadcnUiProvider theme={{ defaultTheme: 'light' }}>
        <ThemeConsumer />
        <input data-testid="text-input" />
      </HandyShadcnUiProvider>
    );

    const input = screen.getByTestId('text-input');
    act(() => {
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'd', bubbles: true, cancelable: true })
      );
    });
    expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
  });

  it('syncs the theme across tabs via the storage event', () => {
    render(
      <HandyShadcnUiProvider theme={{ defaultTheme: 'light' }}>
        <ThemeConsumer />
      </HandyShadcnUiProvider>
    );

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', { key: 'theme', newValue: 'dark', storageArea: localStorage })
      );
    });
    expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
  });

  it('ignores storage events for a different key', () => {
    render(
      <HandyShadcnUiProvider theme={{ defaultTheme: 'light' }}>
        <ThemeConsumer />
      </HandyShadcnUiProvider>
    );

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'unrelated-key',
          newValue: 'dark',
          storageArea: localStorage,
        })
      );
    });
    expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
  });

  it('renders under SSR (no window) without crashing, falling back to defaultTheme', () => {
    const originalWindow = globalThis.window;
    // @ts-expect-error -- simulate a server render environment where window doesn't exist
    delete globalThis.window;

    let html = '';
    try {
      expect(() => {
        html = renderToString(
          <HandyShadcnUiProvider theme={{ defaultTheme: 'dark' }}>
            <div data-testid="child">Child</div>
          </HandyShadcnUiProvider>
        );
      }).not.toThrow();
    } finally {
      globalThis.window = originalWindow;
    }

    expect(html).toContain('Child');
  });

  it('falls back to "light" under SSR when no defaultTheme is configured', () => {
    const originalWindow = globalThis.window;
    // @ts-expect-error -- simulate a server render environment where window doesn't exist
    delete globalThis.window;

    let html: string;
    try {
      html = renderToString(
        <HandyShadcnUiProvider>
          <ThemeConsumer />
        </HandyShadcnUiProvider>
      );
    } finally {
      globalThis.window = originalWindow;
    }

    expect(html).toContain('light');
  });

  it('uses console.log as the default logger when no loggerConfig is provided', () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    render(
      <HandyShadcnUiProvider>
        <LoggerConsumer />
      </HandyShadcnUiProvider>
    );

    act(() => screen.getByText('Log').click());
    expect(consoleSpy).toHaveBeenCalledWith('[WARN] careful');
    consoleSpy.mockRestore();
  });

  it('delegates to a custom loggerConfig.logMessage when provided', () => {
    const logMessage = vi.fn();
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    render(
      <HandyShadcnUiProvider loggerConfig={{ logMessage }}>
        <LoggerConsumer />
      </HandyShadcnUiProvider>
    );

    act(() => screen.getByText('Log').click());
    expect(logMessage).toHaveBeenCalledWith('careful', 'warn');
    expect(consoleSpy).not.toHaveBeenCalled();
    consoleSpy.mockRestore();
  });
});
