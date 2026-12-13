import React from 'react';
import {Download, Flag, RotateCcw, CheckCircle2, ArrowRight} from 'lucide-react';
import {StudentProgressState, UnitId} from '../../types/mathApp';
import {UNIT_OVERVIEWS} from '../../data/syllabusData';
import {CHAPTER_WORKBOOKS} from '../../data/chapters';
import {QUESTION_BANK} from '../../data/questionBankData';

interface ProgressTrackerProps {
  progress: StudentProgressState;
  onOpenWorkbook: (unit: UnitId) => void;
  onOpenPractice: (unit: UnitId) => void;
  onResetProgress: () => void;
}

export const ProgressTracker: React.FC<ProgressTrackerProps> = ({
  progress,
  onOpenWorkbook,
  onOpenPractice,
  onResetProgress,
}) => {
  const totalTopics =
    CHAPTER_WORKBOOKS[4].topics.length +
    CHAPTER_WORKBOOKS[5].topics.length +
    CHAPTER_WORKBOOKS[6].topics.length;
  const totalWorkbookEx =
    CHAPTER_WORKBOOKS[4].interactiveExercises.length +
    CHAPTER_WORKBOOKS[5].interactiveExercises.length +
    CHAPTER_WORKBOOKS[6].interactiveExercises.length;
  const totalQuestions = QUESTION_BANK.length;
  const totalMcqs = QUESTION_BANK.filter((q) => q.format === 'MCQ').length;
  const correctMcqs = QUESTION_BANK.filter(
    (q) => q.format === 'MCQ' && progress.mcqAnswers[q.id] === q.correctOptionId,
  ).length;

  const flaggedQuestions = QUESTION_BANK.filter((q) =>
    progress.reviewFlagQuestionIds.includes(q.id),
  );

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tmb-math10-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs text-slate-500">
            Browser localStorage Persistence · Zero Accounts Required
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Student Progress Tracker
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Monitor chapter-by-chapter workbook topic completion, solved exercises, MCQ accuracy,
            and flagged revision items stored on this device.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Progress JSON</span>
          </button>
          <button
            onClick={onResetProgress}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset All Data</span>
          </button>
        </div>
      </section>

      {/* Overall Summary Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1">
          <div className="text-xs text-slate-500">Workbook Topics</div>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {progress.completedTopicIds.length} / {totalTopics}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1">
          <div className="text-xs text-slate-500">Workbook Exercises</div>
          <div className="font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            {progress.solvedExerciseIds.length} / {totalWorkbookEx}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1">
          <div className="text-xs text-slate-500">Board Practice Solved</div>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {progress.solvedQuestionIds.length} / {totalQuestions}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1">
          <div className="text-xs text-slate-500">MCQ Accuracy</div>
          <div className="font-mono text-2xl font-bold text-sky-700 tabular-nums">
            {correctMcqs} / {totalMcqs}
          </div>
        </div>
      </section>

      {/* Chapter-wise Breakdown */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {UNIT_OVERVIEWS.map((u) => {
          const ch = CHAPTER_WORKBOOKS[u.unit];
          const topicsDone = ch.topics.filter((t) =>
            progress.completedTopicIds.includes(t.id),
          ).length;
          const exDone = ch.interactiveExercises.filter((e) =>
            progress.solvedExerciseIds.includes(e.id),
          ).length;

          const qs = QUESTION_BANK.filter((q) => q.unit === u.unit);
          const qsDone = qs.filter((q) => progress.solvedQuestionIds.includes(q.id)).length;
          const pct = Math.round(
            ((topicsDone + exDone + qsDone) /
              (ch.topics.length + ch.interactiveExercises.length + qs.length)) *
              100,
          );

          return (
            <div key={u.unit} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">
                  Chapter {u.unit}: {u.title}
                </h2>
                <span className="font-mono text-xs font-semibold text-sky-700 tabular-nums">
                  {pct}%
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full bg-sky-600" style={{width: `${pct}%`}} />
              </div>

              <div className="space-y-2 text-xs text-slate-600 tabular-nums">
                <div className="flex justify-between">
                  <span>Workbook Topics Completed</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {topicsDone} / {ch.topics.length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Workbook Exercises Solved</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {exDone} / {ch.interactiveExercises.length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Board Practice Questions</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {qsDone} / {qs.length}
                  </span>
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() => onOpenWorkbook(u.unit)}
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Open Workbook
                </button>
                <button
                  onClick={() => onOpenPractice(u.unit)}
                  className="flex-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                >
                  Practice
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Flagged Items Queue */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="inline-flex items-center gap-2 text-base font-bold text-slate-900">
            <Flag className="h-4 w-4 text-amber-600" />
            <span>Flagged Questions for Revision ({flaggedQuestions.length})</span>
          </h2>
        </div>

        {flaggedQuestions.length === 0 ? (
          <div className="flex items-center gap-2 text-xs text-slate-500 py-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>
              No questions flagged right now. Flag difficult questions during practice to collect
              them here.
            </span>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {flaggedQuestions.map((q) => (
              <div
                key={q.id}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-0.5">
                  <div className="text-xs text-slate-500">
                    Unit {q.unit} · {q.sectionRef} · {q.format} ({q.marks}m)
                  </div>
                  <div className="text-sm font-medium text-slate-900">{q.prompt}</div>
                </div>
                <button
                  onClick={() => onOpenPractice(q.unit)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 shrink-0 cursor-pointer"
                >
                  <span>Open Unit {q.unit} Practice</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
