import React, {useState} from 'react';
import {CheckCircle2, ShieldAlert} from 'lucide-react';
import {UnitId} from '../../types/mathApp';
import {ALP_SYLLABUS_ITEMS, UNIT_OVERVIEWS} from '../../data/syllabusData';

export const AlpSyllabusInfo: React.FC = () => {
  const [unitFilter, setUnitFilter] = useState<'all' | UnitId>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'retained' | 'excluded'>('all');

  const filteredItems = ALP_SYLLABUS_ITEMS.filter((item) => {
    const unitMatch = unitFilter === 'all' || item.unit === unitFilter;
    const statusMatch = statusFilter === 'all' || item.status === statusFilter;
    return unitMatch && statusMatch;
  });

  const retainedCount = ALP_SYLLABUS_ITEMS.filter((i) => i.status === 'retained').length;
  const excludedCount = ALP_SYLLABUS_ITEMS.filter((i) => i.status === 'excluded').length;

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs text-slate-500">
            PECTAA Revised ALP · Academic Session 2026–27 · BISE Annual Examination 2027
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-balance">
            ALP Syllabus &amp; Exclusion Register
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Every workbook module, visual lab, formula card, and practice question in this
            application follows the retained ALP boundaries for Units 4, 5, and 6. Excluded topics
            and exercises are strictly blocked.
          </p>
        </div>

        <div className="text-xs text-slate-600 tabular-nums shrink-0">
          <span className="font-semibold text-emerald-700">{retainedCount} Retained Entries</span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span className="font-semibold text-red-700">{excludedCount} Excluded Entries</span>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {UNIT_OVERVIEWS.map((u) => (
          <div key={u.unit} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="text-xs text-slate-500">Unit {u.unit}</div>
            <h2 className="text-lg font-bold text-slate-900">{u.title}</h2>
            <div className="space-y-2 pt-1 text-xs leading-relaxed">
              <div>
                <span className="font-semibold text-emerald-800">Retained Sections: </span>
                <span className="text-slate-600">{u.retainedSectionsSummary}</span>
              </div>
              <div>
                <span className="font-semibold text-emerald-800">Retained Exercises: </span>
                <span className="text-slate-600">{u.retainedExercisesSummary}</span>
              </div>
              <div>
                <span className="font-semibold text-emerald-800">Retained Review: </span>
                <span className="text-slate-600">{u.retainedReviewSummary}</span>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <span className="font-semibold text-red-700">Excluded: </span>
                <span className="text-slate-600">{u.excludedSummary}</span>
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start">
          {(['all', 4, 5, 6] as const).map((u) => (
            <button
              key={String(u)}
              onClick={() => setUnitFilter(u)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                unitFilter === u
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {u === 'all' ? 'All Units' : `Unit ${u}`}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start">
          {(['all', 'retained', 'excluded'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === st
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st === 'all' ? 'All Items' : st === 'retained' ? 'Retained Only' : 'Excluded Only'}
            </button>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-4 whitespace-nowrap">Unit</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Type</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Reference</th>
                <th className="py-3.5 px-4">Topic / Scope</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Pages</th>
                <th className="py-3.5 px-4 whitespace-nowrap">ALP Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 transition-colors align-top">
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                    Unit {item.unit}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                    {item.category}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                    {item.reference}
                  </td>
                  <td className="py-3.5 px-4 space-y-1">
                    <div className="text-slate-900">{item.title}</div>
                    <div className="text-xs text-slate-500">{item.note}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                    {item.pages ?? '—'}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    {item.status === 'retained' ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Retained</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
                        <ShieldAlert className="h-4 w-4" />
                        <span>Excluded</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
