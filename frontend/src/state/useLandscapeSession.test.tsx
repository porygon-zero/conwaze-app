import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useLandscapeSession } from './useLandscapeSession';

afterEach(() => {
  vi.useRealTimers();
});

describe('landscape session notifications', () => {
  it('dismisses successful event messages after five seconds', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useLandscapeSession());

    act(() => result.current.showTransientMessage('Imported landscape.json.'));
    expect(result.current.message).toEqual({
      text: 'Imported landscape.json.',
      severity: 'success',
    });

    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.message).toBeNull();
  });

  it('keeps error messages until they are dismissed', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useLandscapeSession());

    act(() => result.current.showPersistentMessage('Import failed.'));
    act(() => vi.advanceTimersByTime(10000));
    expect(result.current.message).toEqual({
      text: 'Import failed.',
      severity: 'error',
    });

    act(() => result.current.setMessage(null));
    expect(result.current.message).toBeNull();
  });
});
