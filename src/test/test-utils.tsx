import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement } from 'react';

import { HandyShadcnUiProvider } from '@/providers/handy-shadcn-ui-provider';

/**
 * Renders with HandyShadcnUiProvider, which every Hui* component needs (directly or via
 * useIsMobile/useTheme/useDialog/useToast/useSpinner/useBreadcrumb) — without it those hooks
 * throw "must be used within HandyShadcnUiProvider".
 */
const renderWithProvider = (ui: ReactElement, options?: Omit<RenderOptions, 'wrapper'>) =>
  render(ui, {
    wrapper: ({ children }) => (
      <HandyShadcnUiProvider theme={{ defaultTheme: 'light' }}>{children}</HandyShadcnUiProvider>
    ),
    ...options,
  });

// This file only exports test helpers, never rendered app components, so Fast Refresh
// compatibility (what this rule checks for) doesn't apply here.
// eslint-disable-next-line react-refresh/only-export-components
export * from '@testing-library/react';
export { renderWithProvider as render };
