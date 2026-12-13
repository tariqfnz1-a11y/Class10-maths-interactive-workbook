import React from 'react';
import {ArrowLeft, Printer} from 'lucide-react';
import {ActiveExamSession, UnitId} from '../../types/mathApp';
import {FullAssessmentReport} from '../../utils/assessmentEngine';

interface PrintableResultSheetProps {
  session: ActiveExamSession;
  report: FullAssessmentReport;
  durationFormatted: string;
  onClose: () => void;
}

export const PrintableResultSheet: React.FC<PrintableResultSheetProps> = ({
  session,
  report,
  durationFormatted,
  onClose,
}) => {
  const details = session.studentDetails;

  return (
    <div className="space-y-6">
      <div className="print:hidden flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <button
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Results Dashboard</span>
        </button>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>Print Result Sheet / Save PDF</span>
        </button>
      </div>

      <article className="rounded-xl border border-slate-300 bg-white p-8 space-y-6 text-slate-900 print:border-0 print:p-0">
        <header className="border-b-2 border-slate-900 pb-4 text-center space-y-1">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            TM Bhinder | Interactive Learning &amp; AI Education Solutions
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            BISE Matric Mathematics – Mock Examination 2027
          </h1>
          <div className="text-sm font-semibold text-slate-800">
            Student Performance &amp; Diagnostic Result Sheet
          </div>
          <div className="text-[11px] text-slate-600">
            Selected-Chapter Practice Examination (Retained ALP Chapters 4, 5 &amp; 6 Only)
          </div>
        </header>

        {/* Student Information */}
        <section className="grid grid-cols-2 gap-x-6 gap-y-2 border-b border-slate-300 pb-4 text-xs sm:grid-cols-3">
          <div>
            <span className="font-semibold">Student Name: </span>
            <span>{details?.studentName.trim() || 'Not specified'}</span>
          </div>
          <div>
            <span className="font-semibold">Class &amp; Section: </span>
            <span>{details?.classSection.trim() || 'Not specified'}</span>
          </div>
          <div>
            <span className="font-semibold">Roll Number: </span>
            <span>{details?.rollNumber.trim() || '—'}</span>
          </div>
          <div>
            <span className="font-semibold">Examination Date: </span>
            <span>{details?.examDate || new Date().toISOString().slice(0, 10)}</span>
          </div>
          <div>
            <span className="font-semibold">Examination Mode: </span>
            <span>{session.modeLabel}</span>
          </div>
          <div>
            <span className="font-semibold">Time Taken: </span>
            <span className="font-mono">{durationFormatted}</span>
          </div>
        </section>

        {/* Separate Auto vs Written Marks Table */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wide">
            Marks Breakdown (Auto-Gradable vs. Self-Assessed Written)
          </h2>
          <table className="w-full border-collapse border border-slate-300 text-xs">
            <thead>
              <tr className="bg-slate-100 text-left">
                <th className="border border-slate-300 px-3 py-2">Assessment Component</th>
                <th className="border border-slate-300 px-3 py-2">Marking Method</th>
                <th className="border border-slate-300 px-3 py-2">Marks Obtained</th>
                <th className="border border-slate-300 px-3 py-2">Maximum Marks</th>
                <th className="border border-slate-300 px-3 py-2">Percentage</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              <tr>
                <td className="border border-slate-300 px-3 py-2 font-semibold">
                  Automatically Gradable (MCQs + Numerical)
                </td>
                <td className="border border-slate-300 px-3 py-2">Automatic Answer Key</td>
                <td className="border border-slate-300 px-3 py-2 font-mono font-bold">
                  {report.autoEarnedMarks}
                </td>
                <td className="border border-slate-300 px-3 py-2 font-mono">
                  {report.autoTotalMarks}
                </td>
                <td className="border border-slate-300 px-3 py-2 font-mono">
                  {report.autoPercentage}%
                </td>
              </tr>
              <tr>
                <td className="border border-slate-300 px-3 py-2 font-semibold">
                  Written Solutions (Short + Detailed)
                </td>
                <td className="border border-slate-300 px-3 py-2">
                  Student / Teacher Rubric Self-Check
                </td>
                <td className="border border-slate-300 px-3 py-2 font-mono font-bold">
                  {report.writtenEarnedMarks}
                </td>
                <td className="border border-slate-300 px-3 py-2 font-mono">
                  {report.writtenTotalMarks}
                </td>
                <td className="border border-slate-300 px-3 py-2 font-mono">
                  {report.writtenPercentage}%
                </td>
              </tr>
              <tr className="bg-slate-50 font-bold">
                <td className="border border-slate-300 px-3 py-2">Combined Overall Score</td>
                <td className="border border-slate-300 px-3 py-2">Auto + Rubric Total</td>
                <td className="border border-slate-300 px-3 py-2 font-mono">
                  {report.earnedMarks}
                </td>
                <td className="border border-slate-300 px-3 py-2 font-mono">{report.totalMarks}</td>
                <td className="border border-slate-300 px-3 py-2 font-mono">
                  {report.percentage}%
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* MCQ & Numerical Counts */}
        <section className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
          <div className="rounded-lg border border-slate-300 p-3">
            <div className="text-slate-600">Correct MCQs</div>
            <div className="font-mono text-lg font-bold">
              {report.mcqCorrectCount} / {report.mcqTotalCount}
            </div>
          </div>
          <div className="rounded-lg border border-slate-300 p-3">
            <div className="text-slate-600">Incorrect MCQs</div>
            <div className="font-mono text-lg font-bold">{report.mcqIncorrectCount}</div>
          </div>
          <div className="rounded-lg border border-slate-300 p-3">
            <div className="text-slate-600">Correct Numerical</div>
            <div className="font-mono text-lg font-bold">
              {report.numericalCorrectCount} / {report.numericalTotalCount}
            </div>
          </div>
          <div className="rounded-lg border border-slate-300 p-3">
            <div className="text-slate-600">Written Attempted</div>
            <div className="font-mono text-lg font-bold">
              {report.selfAssessedAttemptedCount} / {report.selfAssessedCount}
            </div>
          </div>
        </section>

        {/* Chapter-wise Performance */}
        <section className="space-y-2">
          <h2 className="text-sm font-bold uppercase tracking-wide">Chapter-Wise Performance</h2>
          <table className="w-full border-collapse border border-slate-300 text-xs tabular-nums">
            <thead>
              <tr className="bg-slate-100 text-left">
                <th className="border border-slate-300 px-3 py-2">Chapter</th>
                <th className="border border-slate-300 px-3 py-2">Marks Obtained</th>
                <th className="border border-slate-300 px-3 py-2">Maximum Marks</th>
                <th className="border border-slate-300 px-3 py-2">Accuracy</th>
              </tr>
            </thead>
            <tbody>
              {([4, 5, 6] as UnitId[]).map((u) => {
                const st = report.unitBreakdown[u];
                const pct = st.total > 0 ? Math.round((st.earned / st.total) * 100) : 0;
                return (
                  <tr key={u}>
                    <td className="border border-slate-300 px-3 py-2 font-semibold">
                      Chapter {u} –{' '}
                      {u === 4
                        ? 'Functions and Graphs'
                        : u === 5
                          ? 'Algebraic Fractions'
                          : 'Vectors in Plane'}
                    </td>
                    <td className="border border-slate-300 px-3 py-2 font-mono">
                      {st.total > 0 ? st.earned : '—'}
                    </td>
                    <td className="border border-slate-300 px-3 py-2 font-mono">
                      {st.total > 0 ? st.total : 'Not included'}
                    </td>
                    <td className="border border-slate-300 px-3 py-2 font-mono">
                      {st.total > 0 ? `${pct}%` : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        {/* Suggested Revision Areas */}
        <section className="space-y-2 border-t border-slate-300 pt-4 text-xs">
          <h2 className="text-sm font-bold uppercase tracking-wide">Suggested Revision Areas</h2>
          {report.weakTopics.length === 0 ? (
            <p className="text-slate-700">
              All tested topics met or exceeded 65% accuracy. Continue practicing full timed papers.
            </p>
          ) : (
            <ul className="list-disc pl-5 space-y-1">
              {report.weakTopics.map((wt) => (
                <li key={`${wt.unit}_${wt.sectionRef}`}>
                  <strong>
                    Chapter {wt.unit} ({wt.sectionRef}):
                  </strong>{' '}
                  {wt.correctOrEarned}/{wt.total} marks ({wt.percentage}%) — review solved examples
                  and workbook exercises for this section.
                </li>
              ))}
            </ul>
          )}
        </section>
      </article>
    </div>
  );
};
