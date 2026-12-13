import React, {useMemo, useState} from 'react';
import {Printer, Search} from 'lucide-react';
import {UnitId} from '../../types/mathApp';
import {FORMULA_ENTRIES} from '../../data/formulaData';
import {MathTex} from '../MathTex';

export const FormulaReference: React.FC = () => {
  const [unitFilter, setUnitFilter] = useState<'all' | UnitId>('all');
  const [query, setQuery] = useState<string>('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FORMULA_ENTRIES.filter((entry) => {
      const matchUnit = unitFilter === 'all' || entry.unit === unitFilter;
      const matchQuery =
        !q ||
        entry.title.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q) ||
        entry.sectionRef.toLowerCase().includes(q);
      return matchUnit && matchQuery;
    });
  }, [unitFilter, query]);

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs text-slate-500">
            Units 4, 5 &amp; 6 · Retained PECTAA ALP Formula Sheet
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Board Examination Formula Reference
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Quick-revision definitions, identities, and algebraic rules compiled strictly from
            examinable topics for BISE Annual Examination 2027.
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors self-start lg:self-auto shrink-0 cursor-pointer print:hidden"
        >
          <Printer className="h-4 w-4 text-slate-600" />
          <span>Print Formula Sheet</span>
        </button>
      </section>

      {/* Search & Unit Filters */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start">
          {(['all', 4, 5, 6] as const).map((u) => (
            <button
              key={String(u)}
              onClick={() => setUnitFilter(u)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                unitFilter === u
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {u === 'all' ? 'All Units' : `Unit ${u}`}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search formulas or rules..."
            aria-label="Search formulas"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
          />
        </div>
      </section>

      {/* Formula Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          No formulas matched &ldquo;{query}&rdquo;. Clear the search box to view all entries.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
            >
              <div className="text-xs text-slate-500">
                Unit {item.unit} · {item.sectionRef}
              </div>
              <h2 className="text-base font-bold text-slate-900">{item.title}</h2>
              <div className="rounded-lg bg-slate-50 px-4 py-3">
                <MathTex latex={item.latex} block />
              </div>
              <p className="text-xs leading-relaxed text-slate-600">{item.description}</p>
              <div className="border-t border-slate-100 pt-2.5 text-xs text-sky-900">
                <span className="font-semibold">BISE Tip: </span>
                {item.examNote}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
