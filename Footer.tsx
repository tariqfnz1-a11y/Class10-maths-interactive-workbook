import React from 'react';
import {AppView} from '../../types/mathApp';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export const Footer: React.FC<FooterProps> = ({onNavigate}) => {
  return (
    <footer className="border-t border-slate-200 bg-white print:hidden">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <span className="font-semibold text-slate-700">
            TM Bhinder | Interactive Learning &amp; AI Education Solutions
          </span>{' '}
          · Class 10 Mathematics (Units 4–6 · BISE 2027)
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={() => onNavigate('formulas')}
            className="hover:text-slate-900 underline-offset-4 hover:underline cursor-pointer"
          >
            Formula Reference
          </button>
          <button
            onClick={() => onNavigate('results')}
            className="hover:text-slate-900 underline-offset-4 hover:underline cursor-pointer"
          >
            Results Dashboard
          </button>
          <button
            onClick={() => onNavigate('syllabus')}
            className="hover:text-slate-900 underline-offset-4 hover:underline cursor-pointer"
          >
            ALP Syllabus
          </button>
        </div>
      </div>
    </footer>
  );
};
