import { renderHook } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { HandyShadcnUiContext, type HandyShadcnUiContextType } from '@/contexts/handy-shadcn-ui-context';

import { useLogger } from './use-logger';

const wrapperFor = (mockContext: Partial<HandyShadcnUiContextType>) => {
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <HandyShadcnUiContext.Provider value={mockContext as HandyShadcnUiContextType}>
      {children}
    </HandyShadcnUiContext.Provider>
  );
  return Wrapper;
};

describe('useLogger', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('delegates to context logMessage when a Provider ancestor is present', () => {
    const logMessage = vi.fn();
    const { result } = renderHook(() => useLogger(), {
      wrapper: wrapperFor({ logMessage }),
    });

    result.current.warn('careful');
    expect(logMessage).toHaveBeenCalledWith('careful', 'warn');
  });

  it('falls back to console.log with a [LEVEL] prefix when used outside HandyShadcnUiProvider', () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const { result } = renderHook(() => useLogger());

    result.current.error('boom');
    expect(consoleSpy).toHaveBeenCalledWith('[ERROR] boom');
  });

  it('exposes debug/error/info/warn, each passing its own level through', () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const { result } = renderHook(() => useLogger());

    result.current.debug('a');
    result.current.info('b');
    expect(consoleSpy).toHaveBeenNthCalledWith(1, '[DEBUG] a');
    expect(consoleSpy).toHaveBeenNthCalledWith(2, '[INFO] b');
  });
});
