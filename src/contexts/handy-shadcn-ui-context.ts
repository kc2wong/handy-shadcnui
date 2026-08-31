import { createContext } from 'react';

import type { SpinnerContextConfig } from './spinner-context';
import type { ToastContextConfig } from './toast-context';

// ─── Language ────────────────────────────────────────────────────────────────

// ─── Component config ────────────────────────────────────────────────────────

/** Provider-level configuration for spinner and toast. */
type Component = {
  spinner?: SpinnerContextConfig;
  toast?: ToastContextConfig;
};

// ─── Theme ───────────────────────────────────────────────────────────────────

/** Active theme key. */
type ThemeType = 'light' | 'dark' | 'custom';

/** Provider-level configuration for theme. */
type ThemeConfig = {
  /** Initial theme when nothing is stored yet. Defaults to the OS color-scheme preference. */
  defaultTheme?: ThemeType;
  storageKey?: string;
  disableTransitionOnChange?: boolean;
  /** Disables the global 'd' keydown shortcut that toggles light/dark. Defaults to false. */
  disableThemeToggleShortcut?: boolean;
};

// ─── Logging ─────────────────────────────────────────────────────────────────

/** Severity levels for logMessage and useLogger. */
type LoggingLevel = 'info' | 'warn' | 'error' | 'debug';

// ─── Config & Context ────────────────────────────────────────────────────────

/** Configuration prop of HandyShadcnUiProvider. All fields are optional; sensible defaults are provided. */
type HandyShadcnUiConfig = {
  /**
   * Viewport width (px) at which the mobile layout activates. Defaults to 768, matching Tailwind
   * v4's own default `md` breakpoint (`--breakpoint-md: 48rem`) — every `Hui*` component's own
   * responsive markup is styled with `md:`-prefixed Tailwind classes, so this value and your
   * app's Tailwind breakpoint config need to agree, or `useIsMobile()` (and anything driven by
   * it) will disagree with what the CSS itself actually shows at a given width. If your app
   * overrides `--breakpoint-md` (or Tailwind's `md` screen) to something other than 768px, pass
   * that same value here.
   */
  mobileBreakpoint?: number;
  component?: Component;
  theme?: ThemeConfig;
  loggerConfig?: {
    /** Custom logger. Defaults to console.log with a [LEVEL] prefix when omitted. */
    logMessage?: (message: string, level: LoggingLevel) => void;
  };
};

/** Context shape consumed by useTheme, useLogger, useIsMobile, and useTimeZone. */
type HandyShadcnUiContextType = {
  selectedTheme: ThemeType;
  switchTheme: (themeType: ThemeType) => void;
  mobileBreakpoint: number;
  // IANA timezone or UTC offset
  timeZone: string;
  setTimeZone: (timeZone: string) => void;
  logMessage: (message: string, level?: LoggingLevel) => void;
};

const HandyShadcnUiContext = createContext<HandyShadcnUiContextType | undefined>(undefined);

export { HandyShadcnUiContext };
export type {
  Component,
  ThemeType,
  ThemeConfig,
  LoggingLevel,
  HandyShadcnUiConfig,
  HandyShadcnUiContextType,
};
