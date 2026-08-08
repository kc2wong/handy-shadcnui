import { useContext } from 'react';

import { HandyShadcnUiContext } from '@/contexts/handy-shadcn-ui-context';

/** Returns the current theme and a setter for switching between the supported theme types. */
const useTheme = () => {
  const ctx = useContext(HandyShadcnUiContext);
  if (!ctx) {
    throw new Error('useTheme must be used within HandyShadcnUiProvider');
  }

  const { selectedTheme, switchTheme } = ctx;
  return {
    currentTheme: selectedTheme,
    switchTheme,
  };
};

export { useTheme };
