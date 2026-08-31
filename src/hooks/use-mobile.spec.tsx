import { renderHook } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { HandyShadcnUiContext, type HandyShadcnUiContextType } from '@/contexts/handy-shadcn-ui-context';

import { useIsMobile } from './use-mobile';

const wrapperFor = (mockContext: Partial<HandyShadcnUiContextType>) => {
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <HandyShadcnUiContext.Provider value={mockContext as HandyShadcnUiContextType}>
      {children}
    </HandyShadcnUiContext.Provider>
  );
  return Wrapper;
};

describe('useIsMobile', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reads mobileBreakpoint from context when a Provider ancestor is present', () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(max-width: 600px)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    const { result } = renderHook(() => useIsMobile(), {
      wrapper: wrapperFor({ mobileBreakpoint: 600, logMessage: vi.fn() }),
    });
    expect(result.current).toBe(true);
  });

  it('logs a warning and returns false when used outside HandyShadcnUiProvider', () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: true,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    const { result } = renderHook(() => useIsMobile());

    expect(result.current).toBe(false);
    expect(consoleSpy).toHaveBeenCalledWith(
      '[WARN] useIsMobile must be used within HandyShadcnUiProvider — defaulting to false (desktop)'
    );
  });
});
