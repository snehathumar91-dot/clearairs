import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from '../App.tsx';
import { ErrorBoundary } from '../components/ErrorBoundary.tsx';
import { CITY_PRESETS } from '../constants/presets.ts';

function ThrowingWidget(): never {
  throw new Error('Test render failure');
}

function assertStrictHeadingHierarchy(container: HTMLElement): void {
  const headings = Array.from(container.querySelectorAll('h1, h2, h3, h4, h5, h6'));
  const h1Count = headings.filter((el) => el.tagName === 'H1').length;
  expect(h1Count).toBe(1);

  let previousLevel = 1;
  for (const heading of headings) {
    const level = Number(heading.tagName.slice(1));
    expect(level).toBeLessThanOrEqual(previousLevel + 1);
    previousLevel = level;
  }
}

describe('ClearAir App Integration & Accessibility', () => {
  it('renders semantic landmarks, skip link, and default Delhi NCR briefing', () => {
    const { container } = render(<App />);

    const skipLink = screen.getByRole('link', { name: 'Skip to main content' });
    expect(skipLink).toHaveAttribute('href', '#main-content');
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    assertStrictHeadingHierarchy(container);
  });

  it('updates live impact metrics when toggling a routine and filters routines', () => {
    render(<App />);

    const kpiRegion = screen.getByLabelText('Live household impact metrics');
    expect(kpiRegion).toHaveTextContent('3 / 13');

    const adoptBtn = screen.getByRole('button', {
      name: /Adopt "15-minute cross-ventilation & outdoor errand window"/i,
    });
    fireEvent.click(adoptBtn);
    expect(kpiRegion).toHaveTextContent('4 / 13');

    fireEvent.click(screen.getByRole('button', { name: 'Evening' }));
    expect(screen.getByText(/Lid-on induction cooking/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Milan' }));
    expect(screen.getByText(/Po Valley winds/i)).toBeInTheDocument();
  });

  it('preserves strict heading hierarchy across Indoor Air, Impact Ledger, and Community tabs', () => {
    const { container } = render(<App />);

    fireEvent.click(screen.getAllByRole('button', { name: 'Indoor Air' })[0]);
    expect(screen.getByText(/Build a High-Flow MERV-13 Room Scrubber/i)).toBeInTheDocument();
    assertStrictHeadingHierarchy(container);
    fireEvent.click(screen.getByRole('button', { name: 'DIY' }));
    expect(screen.getByText(/DIY Corsi-Rosenthal MERV-13 Filter Cube/i)).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: 'Impact Ledger' })[0]);
    expect(screen.getByText('Complete Choice Impact Ledger')).toBeInTheDocument();
    assertStrictHeadingHierarchy(container);
    fireEvent.click(screen.getByRole('button', { name: 'Adopt All High-Impact Choices' }));
    fireEvent.click(screen.getByRole('button', { name: 'Clear Selections' }));

    fireEvent.click(screen.getAllByRole('button', { name: 'Community' })[0]);
    expect(screen.getByText(/School Gate Engine-Off Zone/i)).toBeInTheDocument();
    assertStrictHeadingHierarchy(container);
    const commitBtn = screen.getByRole('button', {
      name: /Commit to "School Gate Engine-Off Zone"/i,
    });
    fireEvent.click(commitBtn);
    expect(
      screen.getByRole('button', { name: /Leave "School Gate Engine-Off Zone"/i })
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('checks live local air and syncs live AQI to household plan', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          result: {
            city: 'Delhi NCR',
            summary: 'Severe winter inversion with AQI 365 today.',
            estimatedAqi: 365,
            estimatedPm25: 315.2,
            inversionNote: 'Keep sealed until 14:00.',
            sources: [{ title: 'CPCB', uri: 'https://cpcb.nic.in/' }],
          },
        }),
        { status: 200 }
      )
    );

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Check Live Local Air' }));

    await waitFor(() => {
      expect(screen.getByText(/Live Air Briefing · Delhi NCR/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Sync AQI 365 to Plan' }));
    expect(screen.getByText(/AQI 365 \(Hazardous\)/i)).toBeInTheDocument();
  });

  it('links validation errors with aria-invalid and aria-describedby in TailorPlanModal', async () => {
    const customPlan = { ...CITY_PRESETS['Milan'].plan, city: 'Jaipur', source: 'ai' as const };
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ plan: customPlan }), { status: 200 })
    );

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Tailor My Plan' }));

    const cityInput = screen.getByLabelText('City or Neighborhood');
    const aqiInput = screen.getByLabelText('Current Local AQI (10–999)');

    fireEvent.change(cityInput, { target: { value: ' ' } });
    fireEvent.change(aqiInput, { target: { value: '1500' } });
    fireEvent.click(screen.getByRole('button', { name: 'Generate Tailored Plan' }));

    expect(cityInput).toHaveAttribute('aria-invalid', 'true');
    expect(cityInput).toHaveAttribute('aria-describedby', 'profile-city-error');
    expect(aqiInput).toHaveAttribute('aria-invalid', 'true');
    expect(aqiInput).toHaveAttribute('aria-describedby', 'profile-aqi-error');

    fireEvent.change(cityInput, { target: { value: 'Jaipur' } });
    fireEvent.change(aqiInput, { target: { value: '280' } });
    fireEvent.click(screen.getByRole('button', { name: 'Generate Tailored Plan' }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('links AssistantDrawer input errors and renders server errors cleanly', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'GEMINI_API_KEY is not configured.' }), {
        status: 503,
      })
    );

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Ask ClearAir Assistant' }));

    const input = screen.getByLabelText('Ask a winter smog question');
    fireEvent.change(input, { target: { value: 'hi' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send question' }));
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'assistant-question-error');

    fireEvent.change(input, { target: { value: 'Should we run the box fan purifier overnight?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send question' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('GEMINI_API_KEY is not configured.');
    });
  });

  it('renders ErrorBoundary fallback UI when a child throws', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <ThrowingWidget />
      </ErrorBoundary>
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('button', { name: 'Reload Application' })).toBeInTheDocument();
  });
});
