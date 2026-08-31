import { useContext } from 'react';
import { useMediaQuery } from 'usehooks-ts';

import { HandyShadcnUiContext } from '@/contexts/handy-shadcn-ui-context';

import { useLogger } from './use-logger';

/**
 * Returns true when the viewport width is at or below mobileBreakpoint. Without a
 * HandyShadcnUiProvider ancestor there's no mobileBreakpoint to check against, so this logs a
 * warning and returns false (desktop) instead of throwing — useMediaQuery is still called on
 * every render regardless (with a breakpoint of 0 in that case, whose result is simply discarded)
 * so this never conditionally skips a hook call.
 *
 * `initializeWithValue: false` is load-bearing, not cosmetic: useMediaQuery's default
 * (`initializeWithValue: true`) computes the real window.matchMedia result synchronously during
 * the client's very first render — the one React's hydration pass compares against the server's
 * markup, which has no window and falls back to `defaultValue` (false) instead. Any consumer
 * whose rendered output actually branches on isMobile (e.g. HuiInputDropdown's desktop Select vs.
 * mobile drawer) hits a genuine hydration mismatch the moment it's server-rendered at a mobile
 * viewport — confirmed live via the jrventure-web-app consumer once a JrVcInputDropdown first
 * appeared on an SSR'd, sub-breakpoint-width page. `initializeWithValue: false` keeps that first
 * render (server and client alike) at `defaultValue` on both sides; the real value then applies
 * via useMediaQuery's own layout effect immediately after mount, before paint, so the visible
 * behavior (an accurate isMobile a moment later) is unchanged.
 */
const useIsMobile = (): boolean => {
  const ctx = useContext(HandyShadcnUiContext);
  const logger = useLogger();
  const isBelowBreakpoint = useMediaQuery(`(max-width: ${ctx?.mobileBreakpoint ?? 0}px)`, {
    initializeWithValue: false,
  });

  if (!ctx) {
    logger.warn('useIsMobile must be used within HandyShadcnUiProvider — defaulting to false (desktop)');
    return false;
  }
  return isBelowBreakpoint;
};

export { useIsMobile };
