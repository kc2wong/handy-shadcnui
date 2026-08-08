import { useContext } from 'react';
import { useMediaQuery } from 'usehooks-ts';

import { HandyShadcnUiContext } from '@/contexts/handy-shadcn-ui-context';

/** Returns true when the viewport width is at or below mobileBreakpoint. */
const useIsMobile = (): boolean => {
  const ctx = useContext(HandyShadcnUiContext);
  if (!ctx) {
    throw new Error('useIsMobile must be used within HandyShadcnUiProvider');
  }
  return useMediaQuery(`(max-width: ${ctx.mobileBreakpoint}px)`);
};

export { useIsMobile };
