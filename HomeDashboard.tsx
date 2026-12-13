import React from 'react';
import {ArrowRight, Award, BookMarked, CheckCircle2, ClipboardCheck, ShieldCheck} from 'lucide-react';
import {AppView, StudentProgressState, UnitId} from '../../types/mathApp';
import {CHAPTER_WORKBOOKS} from '../../data/chapters';
import {QUESTION_BANK} from '../../data/questionBankData';
import {ChapterCards} from './ChapterCards';

interface HomeDashboardProps {
  progress: StudentProgressState;
  onNavigate: (view: AppView) => void;
  onOpenWorkbook: (unit: UnitId, openLab?: boolean) => void;
  onOpenPractice: (unit: UnitId) => void;
  onStartMockExam: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  progress,
  onNavigate,
  onOpenWorkbook,
  onOpenPractice,
  onStartMockExam,
}) => {
  const latestExam = progress.examHistory[0];
  const totalTopics =
    CHAPTER_WORKBOOKS[4].topics.length +
    CHAPTER_WORKBOOKS[5].topics.length +
    CHAPTER_WORKBOOKS[6].topics.length;
  const totalQuestions = QUESTION_BANK.length;

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-sky-700">
              <span>TM Bhinder | Interactive Learning &amp; AI Education Solutions</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-slate-500">Punjab Board Class 10 · Session 2026–27</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl text-balance">
              Class 10 Mathematics Interactive Workbook &amp; Board Exam Practice 2027
            </h1>
            <p className="text-[15px] leading-relaxed text-slate-600 max-w-2xl">
              Study retained concepts for Chapters 4, 5, and 6 through step-by-step worked examples,
              interactive math simulations, original BISE marking rubrics, and timed mock
              examinations—100% offline-ready in your browser.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col shrink-0">
            <button
              onClick={onStartMockExam}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap cursor-pointer"
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>Start Timed Mock Exam</span>
            </button>
            <button
              onClick={() => onNavigate('syllabus')}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>View ALP Exclusion Register</span>
            </button>
          </div>
        </div>

        {/* 4-Column Readiness KPI Strip */}
        <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-6 lg:grid-cols-4">
          <div className="rounded-lg bg-slate-50 p-4 space-y-1">
            <div className="text-xs text-slate-500">Workbook Topics</div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {progress.completedTopicIds.length} / {totalTopics}
            </div>
            <div className="text-[11px] text-slate-500">Completed across Ch 4–6</div>
          </div>

          <div className="rounded-lg bg-slate-50 p-4 space-y-1">
            <div className="text-xs text-slate-500">Practice Solved</div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {progress.solvedQuestionIds.length} / {totalQuestions}
            </div>
            <div className="text-[11px] text-slate-500">Original BISE items</div>
          </div>

          <div className="rounded-lg bg-slate-50 p-4 space-y-1">
            <div className="text-xs text-slate-500">Flagged for Review</div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {progress.reviewFlagQuestionIds.length}
            </div>
            <div className="text-[11px] text-slate-500">Saved in local tracker</div>
          </div>

          <div className="rounded-lg bg-slate-50 p-4 space-y-1">
            <div className="text-xs text-slate-500">Latest Mock Exam</div>
            <div className="font-mono text-2xl font-bold text-sky-700 tabular-nums">
              {latestExam ? `${latestExam.earnedMarks}/${latestExam.totalMarks}` : '—'}
            </div>
            <div className="text-[11px] text-slate-500">
              {latestExam ? latestExam.modeLabel : 'No exam completed yet'}
            </div>
          </div>
        </div>
      </section>

      <ChapterCards
        progress={progress}
        onOpenWorkbook={onOpenWorkbook}
        onOpenPractice={onOpenPractice}
      />

      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <button
          onClick={() => onNavigate('formulas')}
          className="text-left rounded-xl border border-slate-200 bg-white p-5 space-y-2 hover:border-slate-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900">
              <BookMarked className="h-4 w-4 text-sky-600" />
              <span>Formula Reference</span>
            </span>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Searchable sheet of retained domain rules, factoring identities, Type (i) steps, and
            vector formulas.
          </p>
        </button>

        <button
          onClick={() => onNavigate('results')}
          className="text-left rounded-xl border border-slate-200 bg-white p-5 space-y-2 hover:border-slate-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900">
              <Award className="h-4 w-4 text-emerald-600" />
              <span>Results Dashboard</span>
            </span>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Inspect chapter-wise mock test accuracy, step-marking scores, and exam attempt history.
          </p>
        </button>

        <button
          onClick={() => onNavigate('progress')}
          className="text-left rounded-xl border border-slate-200 bg-white p-5 space-y-2 hover:border-slate-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900">
              <CheckCircle2 className="h-4 w-4 text-sky-600" />
              <span>Progress Tracker</span>
            </span>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Review solved question counts, flagged problems, and export or reset local browser data.
          </p>
        </button>
      </section>
    </div>
  );
};
