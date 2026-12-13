import React from 'react';
import {ArrowRight, BookOpen, Sliders} from 'lucide-react';
import {StudentProgressState, UnitId} from '../../types/mathApp';
import {UNIT_OVERVIEWS} from '../../data/syllabusData';
import {CHAPTER_WORKBOOKS} from '../../data/chapters';
import {QUESTION_BANK} from '../../data/questionBankData';

interface ChapterCardsProps {
  progress: StudentProgressState;
  onOpenWorkbook: (unit: UnitId, openLab?: boolean) => void;
  onOpenPractice: (unit: UnitId) => void;
}

export const ChapterCards: React.FC<ChapterCardsProps> = ({
  progress,
  onOpenWorkbook,
  onOpenPractice,
}) => {
  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Examinable Chapters (BISE 2027)</h2>
          <p className="text-sm text-slate-600">
            Select a chapter to study retained topics, launch its visual lab, or solve board-pattern
            questions.
          </p>
        </div>
        <span className="text-xs text-slate-500">3 Retained Units · Strictly ALP Verified</span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {UNIT_OVERVIEWS.map((unitObj) => {
          const chWorkbook = CHAPTER_WORKBOOKS[unitObj.unit];
          const topicsDone = chWorkbook.topics.filter((t) =>
            progress.completedTopicIds.includes(t.id),
          ).length;
          const exDone = chWorkbook.interactiveExercises.filter((e) =>
            progress.solvedExerciseIds.includes(e.id),
          ).length;

          const unitQuestions = QUESTION_BANK.filter((q) => q.unit === unitObj.unit);
          const solvedCount = unitQuestions.filter((q) =>
            progress.solvedQuestionIds.includes(q.id),
          ).length;

          const totalItems =
            chWorkbook.topics.length + chWorkbook.interactiveExercises.length + unitQuestions.length;
          const completedItems = topicsDone + exDone + solvedCount;
          const pct = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

          return (
            <article
              key={unitObj.unit}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                  <span>Chapter {unitObj.unit}</span>
                  <span className="font-mono font-semibold text-slate-800">{pct}% Ready</span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold text-slate-900">{unitObj.title}</h3>
                  <p className="text-xs leading-relaxed text-slate-600">{unitObj.biseFocusNote}</p>
                </div>

                <div className="space-y-1.5">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full bg-sky-600 transition-all duration-200"
                      style={{width: `${pct}%`}}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 tabular-nums">
                    <span>
                      Topics: {topicsDone}/{chWorkbook.topics.length}
                    </span>
                    <span>
                      Workbook Ex: {exDone}/{chWorkbook.interactiveExercises.length}
                    </span>
                    <span>
                      Board Qs: {solvedCount}/{unitQuestions.length}
                    </span>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3 space-y-1 text-xs text-slate-600">
                  <div>
                    <span className="font-semibold text-slate-800">Sections: </span>
                    {unitObj.retainedSectionsSummary}
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">Exercises: </span>
                    {unitObj.retainedExercisesSummary}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() => onOpenWorkbook(unitObj.unit, false)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Open Workbook</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onOpenWorkbook(unitObj.unit, true)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Sliders className="h-3.5 w-3.5 text-sky-600" />
                    <span>Visual Lab</span>
                  </button>
                  <button
                    onClick={() => onOpenPractice(unitObj.unit)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Practice</span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
