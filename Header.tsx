import React, {useState} from 'react';
import {Menu, X} from 'lucide-react';
import {AppView} from '../../types/mathApp';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

const DESKTOP_NAV_ITEMS: {id: AppView; label: string}[] = [
  {id: 'home', label: 'Home'},
  {id: 'workbook', label: 'Workbook'},
  {id: 'practice', label: 'Practice'},
  {id: 'formulas', label: 'Formulas'},
  {id: 'progress', label: 'Progress'},
];

const MOBILE_NAV_ITEMS: {id: AppView; label: string}[] = [
  {id: 'home', label: 'Home'},
  {id: 'workbook', label: 'Workbook'},
  {id: 'practice', label: 'Practice'},
  {id: 'formulas', label: 'Formula Reference'},
  {id: 'progress', label: 'Progress Tracker'},
  {id: 'results', label: 'Results Dashboard'},
  {id: 'syllabus', label: 'ALP Syllabus'},
];

export const Header: React.FC<HeaderProps> = ({activeView, onNavigate}) => {
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm print:hidden">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          onClick={() => handleNav('home')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          TM Bhinder
        </button>

        {/* Zone 2: 5 Single-line Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {DESKTOP_NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-sky-600 text-slate-900 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => handleNav('exam')}
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Mock Exam
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1"
        >
          {MOBILE_NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer ${
                  active ? 'bg-sky-50 text-sky-900 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
