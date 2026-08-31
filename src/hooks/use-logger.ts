import { useContext } from 'react';

import { HandyShadcnUiContext } from '@/contexts/handy-shadcn-ui-context';
import type { LoggingLevel } from '@/contexts/handy-shadcn-ui-context';

// Matches HandyShadcnUiProvider's own default logMessage exactly — so behavior is identical
// whether or not a Provider ancestor happens to be present.
const defaultLogMessage = (message: string, level: LoggingLevel = 'info') => {
  // eslint-disable-next-line no-console -- intentional default logger
  console.log(`[${level.toUpperCase()}] ${message}`);
};

/** Returns debug/error/info/warn logging functions that delegate to logMessage in
 * HandyShadcnUiContext when a Provider ancestor is present, or a plain console.log fallback
 * (identical to the Provider's own default) otherwise — so this never throws and doesn't force
 * every caller to be wrapped in HandyShadcnUiProvider just to log something. */
const useLogger = () => {
  const ctx = useContext(HandyShadcnUiContext);
  const logMessage = ctx?.logMessage ?? defaultLogMessage;

  return {
    debug: (msg: string) => logMessage(msg, 'debug'),
    error: (msg: string) => logMessage(msg, 'error'),
    info: (msg: string) => logMessage(msg, 'info'),
    warn: (msg: string) => logMessage(msg, 'warn'),
  };
};

export { useLogger };
