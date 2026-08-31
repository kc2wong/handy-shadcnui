import { useCallback, useEffect, useState, type ReactNode } from 'react';

import {
  HandyShadcnUiContext,
  type LoggingLevel,
  type ThemeType,
  type HandyShadcnUiConfig,
} from '@/contexts/handy-shadcn-ui-context';

import { BreadcrumbProvider } from './breadcrumb-provider';
import { DialogProvider } from './dialog-provider';
import { SpinnerProvider } from './spinner-provider';
import { ToastProvider } from './toast-provider';

// ─── Helpers ─────────────────────────────────────────────────────────────────

const COLOR_SCHEME_QUERY = '(prefers-color-scheme: dark)';
const THEME_VALUES: ThemeType[] = ['light', 'dark', 'custom'];

function isThemeType(value: string | null): value is ThemeType {
  if (value === null) {
    return false;
  }

  return THEME_VALUES.includes(value as ThemeType);
}

function getSystemTheme(): ThemeType {
  if (window.matchMedia(COLOR_SCHEME_QUERY).matches) {
    return 'dark';
  }

  return 'light';
}

function disableTransitionsTemporarily() {
  const style = document.createElement('style');
  style.appendChild(
    document.createTextNode(
      '*,*::before,*::after{-webkit-transition:none!important;transition:none!important}'
    )
  );
  document.head.appendChild(style);

  return () => {
    window.getComputedStyle(document.body);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        style.remove();
      });
    });
  };
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  if (target.isContentEditable) {
    return true;
  }

  const editableParent = target.closest("input, textarea, select, [contenteditable='true']");
  if (editableParent) {
    return true;
  }

  return false;
}

// ─── Provider ────────────────────────────────────────────────────────────────

// mobileBreakpoint matches Tailwind v4's own default `md` breakpoint (--breakpoint-md: 48rem =
// 768px) — see HandyShadcnUiConfig's own doc comment (handy-shadcn-ui-context.ts) for why this
// has to stay in sync with the consuming app's Tailwind config rather than being an arbitrary
// number.
const defaultHandyShadCnUiConfig = {
  mobileBreakpoint: 768,
  supportedLanguage: { iso: 'en', name: 'English' },
  themeStorageKey: 'theme',
};

type HandyFluentUiProviderProps = HandyShadcnUiConfig & {
  children: ReactNode;
};

const HandyShadcnUiProvider = ({
  mobileBreakpoint,
  component,
  theme: themeConfig,
  loggerConfig: logMessageConfig,
  children,
}: HandyFluentUiProviderProps) => {
  const resolvedBreakpoint = mobileBreakpoint ?? defaultHandyShadCnUiConfig.mobileBreakpoint;

  const {
    defaultTheme,
    storageKey = defaultHandyShadCnUiConfig.themeStorageKey,
    disableTransitionOnChange = true,
    disableThemeToggleShortcut = false,
  } = themeConfig ?? {};

  const [selectedTheme, setSelectedTheme] = useState<ThemeType>(() => {
    // No window/localStorage under SSR (or any other non-browser render target) — fall back to
    // the configured default and let the client-side re-render after hydration pick up the
    // stored/system preference instead of crashing the server render.
    if (typeof window === 'undefined') {
      return defaultTheme ?? 'light';
    }

    const storedTheme = localStorage.getItem(storageKey);
    if (isThemeType(storedTheme)) {
      return storedTheme;
    }

    return defaultTheme ?? getSystemTheme();
  });

  const switchTheme = useCallback(
    (nextTheme: ThemeType) => {
      localStorage.setItem(storageKey, nextTheme);
      setSelectedTheme(nextTheme);
    },
    [storageKey]
  );

  useEffect(() => {
    const root = document.documentElement;
    const restoreTransitions = disableTransitionOnChange ? disableTransitionsTemporarily() : null;

    root.classList.remove('light', 'dark', 'custom');
    root.classList.add(selectedTheme);

    if (restoreTransitions) {
      restoreTransitions();
    }
  }, [selectedTheme, disableTransitionOnChange]);

  useEffect(() => {
    if (disableThemeToggleShortcut) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) {
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      if (isEditableTarget(event.target)) {
        return;
      }

      if (event.key.toLowerCase() !== 'd') {
        return;
      }

      setSelectedTheme((currentTheme) => {
        const nextTheme =
          currentTheme === 'dark'
            ? 'light'
            : currentTheme === 'light'
              ? 'dark'
              : getSystemTheme() === 'dark'
                ? 'light'
                : 'dark';

        localStorage.setItem(storageKey, nextTheme);
        return nextTheme;
      });
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [storageKey, disableThemeToggleShortcut]);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.storageArea !== localStorage) {
        return;
      }

      if (event.key !== storageKey) {
        return;
      }

      if (isThemeType(event.newValue)) {
        setSelectedTheme(event.newValue);
        return;
      }

      setSelectedTheme(defaultTheme ?? getSystemTheme());
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [defaultTheme, storageKey]);

  const [timeZone, setTimeZone] = useState<string>(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone
  );

  const logMessage = useCallback(
    (message: string, level: LoggingLevel = 'info') => {
      if (logMessageConfig?.logMessage) {
        logMessageConfig.logMessage(message, level);
      } else {
        // eslint-disable-next-line no-console -- intentional default logger
        console.log(`[${level.toUpperCase()}] ${message}`);
      }
    },
    [logMessageConfig]
  );

  return (
    <HandyShadcnUiContext.Provider
      value={{
        logMessage,
        mobileBreakpoint: resolvedBreakpoint,
        selectedTheme,
        setTimeZone,
        switchTheme,
        timeZone,
      }}
    >
      <SpinnerProvider config={component?.spinner}>
        <DialogProvider>
          <ToastProvider config={component?.toast}>
            <BreadcrumbProvider>{children}</BreadcrumbProvider>
          </ToastProvider>
        </DialogProvider>
      </SpinnerProvider>
    </HandyShadcnUiContext.Provider>
  );
};

export { HandyShadcnUiProvider };
export type { HandyFluentUiProviderProps };
