import { act, renderHook } from '@testing-library/react';
import React from 'react';
import { describe, expect, it, vi } from 'vitest';

import {
  HandyShadcnUiContext,
  type HandyShadcnUiContextType,
} from '@/contexts/handy-shadcn-ui-context';

import { useTimeZone } from './use-time-zone';

const wrapperFor = (mockContext: Partial<HandyShadcnUiContextType>) => {
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <HandyShadcnUiContext.Provider value={mockContext as HandyShadcnUiContextType}>
      {children}
    </HandyShadcnUiContext.Provider>
  );
  return Wrapper;
};

describe('useTimeZone', () => {
  it('throws when used outside of HandyShadcnUiProvider', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useTimeZone())).toThrow(
      'useTimeZone must be used within HandyShadcnUiProvider'
    );
    consoleSpy.mockRestore();
  });

  it('returns the current timeZone from context', () => {
    const mockContext = { timeZone: 'America/New_York', logMessage: vi.fn() };
    const { result } = renderHook(() => useTimeZone(), { wrapper: wrapperFor(mockContext) });
    expect(result.current.timeZone).toBe('America/New_York');
  });

  it('updates the time zone in context when valid', () => {
    const setTimeZone = vi.fn();
    const mockContext = { timeZone: 'UTC', logMessage: vi.fn(), setTimeZone };
    const { result } = renderHook(() => useTimeZone(), { wrapper: wrapperFor(mockContext) });

    act(() => {
      result.current.setTimeZone('Europe/London');
    });

    expect(setTimeZone).toHaveBeenCalledWith('Europe/London');
    expect(mockContext.logMessage).not.toHaveBeenCalled();
  });

  it('logs a warning and does not update context when the time zone is invalid', () => {
    const setTimeZone = vi.fn();
    const mockContext = { timeZone: 'UTC', logMessage: vi.fn(), setTimeZone };
    const { result } = renderHook(() => useTimeZone(), { wrapper: wrapperFor(mockContext) });

    act(() => {
      result.current.setTimeZone('Invalid/TimeZone');
    });

    expect(setTimeZone).not.toHaveBeenCalled();
    expect(mockContext.logMessage).toHaveBeenCalledWith(
      'Invalid timeZone = Invalid/TimeZone',
      'warn'
    );
  });

  it('returns correct date parts for a date in the context time zone', () => {
    const mockContext = { timeZone: 'Asia/Tokyo', logMessage: vi.fn() };
    const { result } = renderHook(() => useTimeZone(), { wrapper: wrapperFor(mockContext) });

    // 2023-01-01 12:00:00 UTC -> Asia/Tokyo is UTC+9, so 2023-01-01 21:00:00
    const date = new Date(Date.UTC(2023, 0, 1, 12, 0, 0));
    const parts = result.current.zonedDate2LocalDate(date);

    expect(parts).toEqual({ year: 2023, month: 1, day: 1, hour: 21, minute: 0, second: 0 });
  });

  it('uses an explicit tz argument, overriding the context time zone', () => {
    const mockContext = { timeZone: 'UTC', logMessage: vi.fn() };
    const { result } = renderHook(() => useTimeZone(), { wrapper: wrapperFor(mockContext) });

    const date = new Date(Date.UTC(2023, 0, 1, 12, 0, 0));
    const parts = result.current.zonedDate2LocalDate(date, 'Asia/Tokyo');

    expect(parts.hour).toBe(21);
  });

  it('falls back to local time and logs a warning when the explicit tz argument is invalid', () => {
    const mockContext = { timeZone: 'UTC', logMessage: vi.fn() };
    const { result } = renderHook(() => useTimeZone(), { wrapper: wrapperFor(mockContext) });

    const date = new Date(2023, 0, 1, 15, 30, 45);
    const parts = result.current.zonedDate2LocalDate(date, 'Invalid/TimeZone');

    expect(parts.hour).toBe(date.getHours());
    expect(parts.minute).toBe(date.getMinutes());
    expect(mockContext.logMessage).toHaveBeenCalledWith(
      'Invalid timeZone = Invalid/TimeZone',
      'warn'
    );
  });
});
