import { useContext } from 'react';

import { HandyShadcnUiContext } from '@/contexts/handy-shadcn-ui-context';

/** Returns debug/error/info/warn logging functions that delegate to logMessage in HandyShadcnUiContext. */
const useLogger = () => {
  const ctx = useContext(HandyShadcnUiContext);
  if (!ctx) {
    throw new Error('useLogger must be used within HandyShadcnUiProvider');
  }

  const { logMessage } = ctx;
  return {
    debug: (msg: string) => logMessage(msg, 'debug'),
    error: (msg: string) => logMessage(msg, 'error'),
    info: (msg: string) => logMessage(msg, 'info'),
    warn: (msg: string) => logMessage(msg, 'warn'),
  };
};

export { useLogger };
