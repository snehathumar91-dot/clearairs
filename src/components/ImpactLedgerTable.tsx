import type { ReactElement } from 'react';
import { FOCUS_RING_TEAL_TIGHT } from '../constants/uiStyles.ts';
import type { ImpactLedgerItem } from '../types/air.ts';

interface ImpactLedgerTableProps {
  items: ImpactLedgerItem[];
  adoptedSet: Set<string>;
  onToggleAdopt: (id: string) => void;
}

/**
 * Tabular impact breakdown enabling households to toggle any routine, IAQ hack,
 * or lifestyle swap and inspect its direct exposure and CO2e effect.
 */
export function ImpactLedgerTable({
  items,
  adoptedSet,
  onToggleAdopt,
}: ImpactLedgerTableProps): ReactElement {
  return (
    <div className="mt-10">
      <h2 className="font-display text-lg font-bold text-slate-900">
        Complete Choice Impact Ledger
      </h2>
      <p className="mt-1 text-xs text-slate-500">
        Toggle any row to include or exclude it from your household's live projection.
      </p>

      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[720px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <th scope="col" className="px-4 py-3 font-semibold">
                Status
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Choice & Category
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Why It Matters
              </th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">
                CO2e / Day
              </th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">
                Soot / Day
              </th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">
                Indoor Drop
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => {
              const isAdopted = adoptedSet.has(item.id);
              const toggleClass = isAdopted
                ? 'bg-teal-700 text-white'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100';
              return (
                <tr
                  key={item.id}
                  className={`transition-colors duration-100 hover:bg-slate-50 ${
                    isAdopted ? 'bg-teal-50/30' : ''
                  }`}
                >
                  <td className="px-4 py-3 align-top">
                    <button
                      type="button"
                      aria-pressed={isAdopted}
                      aria-label={`Toggle "${item.title}"`}
                      onClick={() => onToggleAdopt(item.id)}
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${FOCUS_RING_TEAL_TIGHT} ${toggleClass}`}
                    >
                      {isAdopted ? 'Active' : 'Enable'}
                    </button>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <p className="font-medium text-slate-900">{item.title}</p>
                    <p className="mt-0.5 text-slate-500">{item.kind}</p>
                  </td>
                  <td className="max-w-md px-4 py-3 align-top leading-relaxed text-slate-600">
                    {item.directImpactExplanation}
                  </td>
                  <td className="px-4 py-3 text-right align-top font-mono-tabular font-medium text-slate-900">
                    {item.co2SavedKgPerDay.toFixed(1)} kg
                  </td>
                  <td className="px-4 py-3 text-right align-top font-mono-tabular font-medium text-slate-900">
                    {item.pm25AvoidedGramsPerDay.toFixed(1)} g
                  </td>
                  <td className="px-4 py-3 text-right align-top font-mono-tabular font-medium text-teal-800">
                    {item.indoorPm25ReductionPct > 0 ? `-${item.indoorPm25ReductionPct}%` : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
