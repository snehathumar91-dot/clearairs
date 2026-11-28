import { useState, type ReactElement } from 'react';
import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CITY_PRESETS } from '../constants/presets.ts';
import { useAccessibleDialog } from '../hooks/useAccessibleDialog.ts';
import { useAqiImpact } from '../hooks/useAqiImpact.ts';
import { useClearAirWorkspace } from '../hooks/useClearAirWorkspace.ts';
import { useDebouncedValue } from '../hooks/useDebouncedValue.ts';

function DialogHarness({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}): ReactElement | null {
  const ref = useAccessibleDialog(isOpen, onClose);
  if (!isOpen) return null;
  return (
    <div ref={ref} role="dialog" tabIndex={-1}>
      <button type="button">First</button>
      <button type="button">Last</button>
    </div>
  );
}

describe('Custom Hooks Edge Cases & Accessibility Behavior', () => {
  it('debounces values and supports zero-delay immediate updates', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ value, delay }) => useDebouncedValue(value, delay), {
      initialProps: { value: 'initial', delay: 150 },
    });

    expect(result.current).toBe('initial');
    rerender({ value: 'smog', delay: 150 });
    expect(result.current).toBe('initial');

    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(result.current).toBe('smog');

    rerender({ value: 'instant', delay: 0 });
    expect(result.current).toBe('instant');
    vi.useRealTimers();
  });

  it('traps Tab focus, handles Escape, and restores trigger focus in useAccessibleDialog', () => {
    const onClose = vi.fn();
    function Wrapper(): ReactElement {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <button type="button" onClick={() => setOpen(true)}>
            Open Trigger
          </button>
          <DialogHarness
            isOpen={open}
            onClose={() => {
              onClose();
              setOpen(false);
            }}
          />
        </div>
      );
    }

    render(<Wrapper />);
    const trigger = screen.getByRole('button', { name: 'Open Trigger' });
    trigger.focus();
    fireEvent.click(trigger);

    const first = screen.getByRole('button', { name: 'First' });
    const last = screen.getByRole('button', { name: 'Last' });
    expect(document.activeElement).toBe(first);

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(last);

    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(first);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(trigger);
  });

  it('recovers gracefully from malformed localStorage and prevents duplicate submissions', async () => {
    window.localStorage.setItem('clearair_winter_state_v1', '{broken-json');

    let resolveFetch: (res: Response) => void = () => {};
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        })
    );

    const { result } = renderHook(() => useClearAirWorkspace());
    expect(result.current.profile.city).toBe('Delhi NCR');

    let firstPromise: Promise<boolean> = Promise.resolve(false);
    let secondPromise: Promise<boolean> = Promise.resolve(false);
    act(() => {
      firstPromise = result.current.generatePlan(CITY_PRESETS['Milan'].profile);
      secondPromise = result.current.generatePlan(CITY_PRESETS['Milan'].profile);
    });

    expect(await secondPromise).toBe(false);
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    resolveFetch(
      new Response(JSON.stringify({ plan: CITY_PRESETS['Milan'].plan }), { status: 200 })
    );
    await waitFor(async () => {
      expect(await firstPromise).toBe(true);
    });

    act(() => {
      result.current.applyLiveAqi(210);
    });
    expect(result.current.profile.aqi).toBe(210);
    expect(result.current.profile.pm25).toBeGreaterThan(150);
  });

  it('computes safe fallback impact summary when useAqiImpact receives NaN PM2.5', () => {
    const { result } = renderHook(() =>
      useAqiImpact(
        { ...CITY_PRESETS['Delhi NCR'].profile, aqi: Number.NaN, pm25: Number.NaN },
        CITY_PRESETS['Delhi NCR'].plan,
        []
      )
    );

    expect(result.current.aqiClassification.label).toBe('Good');
    expect(result.current.impactSummary.baselineIndoorPm25).toBe(32.5);
    expect(result.current.impactSummary.adoptedCount).toBe(0);
  });
});
