import React, {useEffect, useMemo, useState} from 'react';
import {AlertTriangle, CheckCircle2, Play, Printer, RotateCcw} from 'lucide-react';
import {
  ActiveExamSession,
  ExamAttemptSummary,
  PracticeQuestion,
  StudentProgressState,
  UnitId,
} from '../../types/mathApp';
import {evaluateAssessmentSession, getOrderedOptions} from '../../utils/assessmentEngine';
import {isNumericalAnswerCorrect} from '../../utils/numberParser';
import {MathTex} from '../MathTex';
import {PrintableResultSheet} from './PrintableResultSheet';

interface ResultsDashboardProps {
  activeSession: ActiveExamSession | null;
  onUpdateStepCredit: (stepKey: string, earned: boolean) => void;
  onSaveOrUpdateAttempt: (attempt: ExamAttemptSummary) => void;
  onClearActiveSession: () => void;
  onStartNewExam: () => void;
  onRetryIncorrectQuestions: (questions: PracticeQuestion[], chapterScope: 'all' | UnitId) => void;
  onOpenWorkbookUnit: (unit: UnitId) => void;
  progress: StudentProgressState;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  activeSession,
  onUpdateStepCredit,
  onSaveOrUpdateAttempt,
  onClearActiveSession,
  onStartNewExam,
  onRetryIncorrectQuestions,
  onOpenWorkbookUnit,
  progress,
}) => {
  const [reviewFilter, setReviewFilter] = useState<'all' | 'incorrect'>('all');
  const [printMode, setPrintMode] = useState<boolean>(false);

  const report = useMemo(() => {
    if (!activeSession) return null;
    return evaluateAssessmentSession(activeSession);
  }, [activeSession]);

  // Automatically persist and keep localStorage history synced when written rubric marks change
  useEffect(() => {
    if (!activeSession || !report) return;
    const chapterLabel =
      activeSession.chapterScope === 'all'
        ? 'Combined (Ch 4–6)'
        : `Chapter ${activeSession.chapterScope}`;
    onSaveOrUpdateAttempt({
      id: activeSession.sessionId,
      completedAt:
        activeSession.studentDetails?.examDate ||
        new Date().toLocaleDateString('en-PK', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }),
      modeLabel: activeSession.modeLabel,
      chapterLabel,
      assessmentMode: activeSession.assessmentMode,
      studentDetails: activeSession.studentDetails,
      totalMarks: report.totalMarks,
      earnedMarks: report.earnedMarks,
      autoEarnedMarks: report.autoEarnedMarks,
      autoTotalMarks: report.autoTotalMarks,
      writtenEarnedMarks: report.writtenEarnedMarks,
      writtenTotalMarks: report.writtenTotalMarks,
      correctCount: report.correctCount,
      incorrectCount: report.incorrectCount,
      autoGradedCount: report.autoGradedCount,
      weakTopics: report.weakTopics,
      unitBreakdown: report.unitBreakdown,
      durationSeconds: activeSession.durationSeconds,
      questionCount: activeSession.questions.length,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSession, report]);

  const displayedOutcomes = useMemo(() => {
    if (!report) return [];
    if (reviewFilter === 'incorrect') {
      return report.outcomes.filter((o) => o.kind === 'auto' && !o.isCorrectAuto);
    }
    return report.outcomes;
  }, [report, reviewFilter]);

  if (printMode && activeSession && report) {
    return (
      <PrintableResultSheet
        session={activeSession}
        report={report}
        durationFormatted={formatDuration(activeSession.durationSeconds)}
        onClose={() => setPrintMode(false)}
      />
    );
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs text-slate-500">
            BISE 2027 Assessment Analytics · Saved Locally in Browser
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Results Dashboard
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Automatically gradable marks (MCQs &amp; Numerical) are reported separately from
            written-answer rubric self-assessment.
          </p>
        </div>

        <button
          onClick={onStartNewExam}
          className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-sky-700 transition-colors self-start lg:self-auto shrink-0 cursor-pointer"
        >
          <Play className="h-3.5 w-3.5" />
          <span>Take New Mock Exam</span>
        </button>
      </section>

      {/* Active Submitted Assessment Report */}
      {activeSession && report && (
        <section className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
            {/* Student Details Header & Actions */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-slate-100 pb-5">
              <div className="space-y-1.5">
                <div className="text-xs text-slate-500">
                  {activeSession.modeLabel} · Time Taken:{' '}
                  <strong className="font-mono text-slate-800">
                    {formatDuration(activeSession.durationSeconds)}
                  </strong>
                </div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Combined Score:{' '}
                  <span className="font-mono text-sky-700 tabular-nums">
                    {report.earnedMarks} / {report.totalMarks} ({report.percentage}%)
                  </span>
                </h2>
                {activeSession.studentDetails && (
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 pt-1">
                    <span>
                      <strong>Student:</strong> {activeSession.studentDetails.studentName}
                    </span>
                    <span>
                      <strong>Class &amp; Section:</strong>{' '}
                      {activeSession.studentDetails.classSection}
                    </span>
                    {activeSession.studentDetails.rollNumber && (
                      <span>
                        <strong>Roll No:</strong> {activeSession.studentDetails.rollNumber}
                      </span>
                    )}
                    <span>
                      <strong>Date:</strong> {activeSession.studentDetails.examDate}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  onClick={() => setPrintMode(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print Result Sheet</span>
                </button>
                {report.incorrectAutoQuestions.length > 0 && (
                  <button
                    onClick={() =>
                      onRetryIncorrectQuestions(
                        report.incorrectAutoQuestions,
                        activeSession.chapterScope,
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>
                      Retry Missed ({report.incorrectAutoQuestions.length})
                    </span>
                  </button>
                )}
                <button
                  onClick={onClearActiveSession}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <span>Close Review</span>
                </button>
              </div>
            </div>

            {/* Separate Auto-Gradable vs Written Self-Assessment Score Cards */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-1.5">
                <div className="text-xs font-semibold text-emerald-900">
                  1. Automatically Gradable Marks
                </div>
                <div className="font-mono text-2xl font-bold text-emerald-800 tabular-nums">
                  {report.autoEarnedMarks} / {report.autoTotalMarks} ({report.autoPercentage}%)
                </div>
                <div className="text-[11px] text-emerald-900/90 tabular-nums">
                  MCQs: {report.mcqCorrectCount} correct · {report.mcqIncorrectCount} incorrect |
                  Numerical: {report.numericalCorrectCount}/{report.numericalTotalCount}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                <div className="text-xs font-semibold text-slate-800">
                  2. Written-Answer Self-Assessment
                </div>
                <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {report.writtenTotalMarks > 0
                    ? `${report.writtenEarnedMarks} / ${report.writtenTotalMarks} (${report.writtenPercentage}%)`
                    : 'No written items'}
                </div>
                <div className="text-[11px] text-slate-600">
                  {report.selfAssessedAttemptedCount}/{report.selfAssessedCount} attempted · Tick
                  rubric steps below to update
                </div>
              </div>

              <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4 space-y-1.5">
                <div className="text-xs font-semibold text-sky-900">
                  3. Combined Paper Total
                </div>
                <div className="font-mono text-2xl font-bold text-sky-800 tabular-nums">
                  {report.earnedMarks} / {report.totalMarks} ({report.percentage}%)
                </div>
                <div className="text-[11px] text-sky-900/90 tabular-nums">
                  {report.totalQuestions} total questions · {formatDuration(activeSession.durationSeconds)} taken
                </div>
              </div>
            </div>

            {/* Chapter-wise Performance */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Chapter-Wise Performance</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {([4, 5, 6] as UnitId[]).map((u) => {
                  const st = report.unitBreakdown[u];
                  const uPct = st.total > 0 ? Math.round((st.earned / st.total) * 100) : 0;
                  return (
                    <div key={u} className="rounded-lg bg-slate-50 p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-700 font-semibold">Chapter {u}</span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {st.total > 0 ? `${st.earned}/${st.total} (${uPct}%)` : 'Not included'}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div className="h-full bg-sky-600" style={{width: `${uPct}%`}} />
                      </div>
                      {uPct < 65 && st.total > 0 && (
                        <button
                          onClick={() => onOpenWorkbookUnit(u)}
                          className="text-[11px] font-semibold text-sky-700 hover:underline cursor-pointer"
                        >
                          Review Chapter {u} Workbook →
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Suggested Revision Areas */}
            <div className="space-y-3 border-t border-slate-100 pt-5">
              <h3 className="inline-flex items-center gap-2 text-sm font-bold text-slate-900">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <span>Suggested Revision Areas (&lt; 65% Accuracy)</span>
              </h3>
              {report.weakTopics.length === 0 ? (
                <div className="flex items-center gap-2 text-xs text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>All tested sections scored 65% or higher.</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {report.weakTopics.map((wt) => (
                    <div
                      key={`${wt.unit}_${wt.sectionRef}`}
                      className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-900">
                          Chapter {wt.unit} · {wt.sectionRef}
                        </div>
                        <div className="text-amber-900 font-mono tabular-nums">
                          {wt.correctOrEarned}/{wt.total} marks ({wt.percentage}%)
                        </div>
                      </div>
                      <button
                        onClick={() => onOpenWorkbookUnit(wt.unit)}
                        className="font-semibold text-sky-700 hover:underline shrink-0 cursor-pointer"
                      >
                        Study →
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Question-by-Question Review & Self-Marking */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-base font-bold text-slate-900">
              Question Review &amp; Written Self-Assessment
            </h3>
            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start sm:self-auto">
              <button
                onClick={() => setReviewFilter('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  reviewFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Questions ({report.outcomes.length})
              </button>
              <button
                onClick={() => setReviewFilter('incorrect')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  reviewFilter === 'incorrect'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Incorrect Auto-Graded ({report.incorrectCount})
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {displayedOutcomes.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-emerald-700">
                Zero incorrect auto-graded answers!
              </div>
            ) : (
              displayedOutcomes.map((outcome, idx) => {
                const q = outcome.question;
                const isMcq = q.format === 'MCQ';
                const isNum = q.format === 'Numerical';
                const isWritten = q.format === 'ShortQuestion' || q.format === 'LongQuestion';

                const pickedId = activeSession.mcqChoices[q.id];
                const orderedOpts = getOrderedOptions(q, activeSession.optionOrderMap);
                const pickedOptObj = orderedOpts.find((o) => o.id === pickedId);
                const correctOptObj = orderedOpts.find((o) => o.id === q.correctOptionId);

                const numRaw = activeSession.numericalInputs[q.id] ?? '';
                const numCheck = isNum
                  ? isNumericalAnswerCorrect(
                      numRaw,
                      q.numericAnswer ?? 0,
                      q.numericTolerance ?? 0.005,
                    )
                  : null;

                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div className="text-xs text-slate-600 tabular-nums">
                        <span className="font-semibold text-sky-700 mr-1.5">
                          Section {outcome.section}
                        </span>
                        · <span className="font-mono font-semibold text-slate-900">Q{idx + 1}</span>{' '}
                        · Chapter {q.unit} · {q.sectionRef} · {q.marks}{' '}
                        {q.marks === 1 ? 'Mark' : 'Marks'}
                      </div>
                      {isMcq && (
                        <span
                          className={`text-xs font-semibold ${
                            outcome.isCorrectAuto ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {outcome.isCorrectAuto
                            ? `Correct (${q.marks} / ${q.marks})`
                            : `Incorrect (0 / ${q.marks})`}
                        </span>
                      )}
                      {isNum && numCheck && (
                        <span
                          className={`text-xs font-semibold ${
                            outcome.isCorrectAuto ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {outcome.isCorrectAuto
                            ? `Correct (${q.marks} / ${q.marks})`
                            : `Incorrect (0 / ${q.marks})`}
                        </span>
                      )}
                      {isWritten && (
                        <span className="text-xs font-semibold text-slate-700">
                          Written Self-Assessment: {outcome.earnedMarks} / {q.marks} marks
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-medium text-slate-900">{q.prompt}</p>
                    {q.promptLatex && <MathTex latex={q.promptLatex} block />}

                    {isMcq && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1">
                          <div className="font-semibold text-slate-600">Your Answer</div>
                          <div>
                            {pickedOptObj ? (
                              pickedOptObj.latex ? (
                                <MathTex latex={pickedOptObj.latex} />
                              ) : (
                                pickedOptObj.text
                              )
                            ) : (
                              <span className="text-slate-400">Not answered</span>
                            )}
                          </div>
                        </div>
                        <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 space-y-1">
                          <div className="font-semibold text-emerald-900">Correct Answer</div>
                          <div>
                            {correctOptObj?.latex ? (
                              <MathTex latex={correctOptObj.latex} />
                            ) : (
                              correctOptObj?.text
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {isNum && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1">
                          <div className="font-semibold text-slate-600">Your Entry</div>
                          <div className="font-mono text-slate-900">
                            {numRaw.trim() ? numRaw : <span className="text-slate-400">Blank</span>}
                          </div>
                        </div>
                        <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 space-y-1">
                          <div className="font-semibold text-emerald-900">Expected Value</div>
                          <div className="font-mono text-emerald-950">
                            {q.numericDisplay ?? q.numericAnswer}
                          </div>
                        </div>
                      </div>
                    )}

                    {isWritten && (
                      <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
                        <span className="font-semibold">Your Written Solution: </span>
                        {(activeSession.writtenNotes[q.id] ?? '').trim() ||
                          'Solved offline / blank — compare against the model rubric below and tick earned points.'}
                      </div>
                    )}

                    <div className="space-y-2">
                      {q.markingScheme.map((st, sIdx) => {
                        const key = `${q.id}_${sIdx}`;
                        const checked = Boolean(activeSession.stepCredits[key]);
                        return (
                          <div
                            key={key}
                            className="rounded-lg border border-slate-200/80 bg-slate-50 p-3.5 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <span className="text-xs font-semibold text-slate-800">
                                {st.stepLabel} ({st.marks} {st.marks === 1 ? 'mark' : 'marks'})
                              </span>
                              {isWritten && (
                                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(e) => onUpdateStepCredit(key, e.target.checked)}
                                    className="h-4 w-4 accent-emerald-600 rounded"
                                  />
                                  <span>Earned</span>
                                </label>
                              )}
                            </div>
                            <p className="text-xs text-slate-600">{st.explanation}</p>
                            <MathTex latex={st.mathLatex} block />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}

      {/* Saved Assessment History */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">
            Saved Practice &amp; Mock Exam History ({progress.examHistory.length})
          </h2>
        </div>

        {progress.examHistory.length === 0 ? (
          <div className="py-6 text-center space-y-2">
            <p className="text-sm text-slate-600">No saved assessment attempts yet.</p>
            <p className="text-xs text-slate-500">
              Complete any Mock Exam or Practice Test to save your scores and chapter analytics
              locally.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Candidate</th>
                  <th className="py-2.5 pr-4">Assessment</th>
                  <th className="py-2.5 pr-4">Auto</th>
                  <th className="py-2.5 pr-4">Written</th>
                  <th className="py-2.5 pr-4">Overall</th>
                  <th className="py-2.5">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {progress.examHistory.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pr-4 text-xs text-slate-600 whitespace-nowrap">
                      {item.completedAt}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-700 whitespace-nowrap">
                      {item.studentDetails?.studentName || 'Candidate'}
                    </td>
                    <td className="py-3 pr-4 font-medium text-slate-900 whitespace-nowrap">
                      {item.modeLabel}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-emerald-700 whitespace-nowrap">
                      {item.autoTotalMarks !== undefined
                        ? `${item.autoEarnedMarks}/${item.autoTotalMarks}`
                        : '—'}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-700 whitespace-nowrap">
                      {item.writtenTotalMarks !== undefined
                        ? `${item.writtenEarnedMarks}/${item.writtenTotalMarks}`
                        : '—'}
                    </td>
                    <td className="py-3 pr-4 font-mono font-semibold text-sky-700 whitespace-nowrap">
                      {item.earnedMarks}/{item.totalMarks} (
                      {item.totalMarks > 0
                        ? Math.round((item.earnedMarks / item.totalMarks) * 100)
                        : 0}
                      %)
                    </td>
                    <td className="py-3 font-mono text-xs text-slate-600 whitespace-nowrap">
                      {formatDuration(item.durationSeconds)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
