import React, {useState} from 'react';
import {ArrowLeft, Printer} from 'lucide-react';
import {PracticeQuestion, StudentExamDetails} from '../../types/mathApp';
import {getOrderedOptions, getQuestionSection} from '../../utils/assessmentEngine';
import {MathTex} from '../MathTex';

interface PrintableExamPaperProps {
  title: string;
  modeLabel: string;
  durationMinutes: number;
  studentDetails: StudentExamDetails;
  questions: PracticeQuestion[];
  optionOrderMap: Record<string, string[]>;
  onClose: () => void;
}

export const PrintableExamPaper: React.FC<PrintableExamPaperProps> = ({
  title,
  modeLabel,
  durationMinutes,
  studentDetails,
  questions,
  optionOrderMap,
  onClose,
}) => {
  const [includeAnswerKey, setIncludeAnswerKey] = useState<boolean>(false);

  const secA = questions.filter((q) => getQuestionSection(q) === 'A');
  const secB = questions.filter((q) => getQuestionSection(q) === 'B');
  const secC = questions.filter((q) => getQuestionSection(q) === 'C');

  const secAMarks = secA.reduce((s, q) => s + q.marks, 0);
  const secBMarks = secB.reduce((s, q) => s + q.marks, 0);
  const secCMarks = secC.reduce((s, q) => s + q.marks, 0);
  const totalMarks = secAMarks + secBMarks + secCMarks;

  return (
    <div className="space-y-6">
      {/* Screen-only toolbar */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <button
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Mock Exam Setup</span>
        </button>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={includeAnswerKey}
              onChange={(e) => setIncludeAnswerKey(e.target.checked)}
              className="h-4 w-4 accent-sky-600 rounded"
            />
            <span>Include Teacher Answer Key</span>
          </label>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / Save as PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Question Paper */}
      <article className="rounded-xl border border-slate-300 bg-white p-8 space-y-6 text-slate-900 print:border-0 print:p-0">
        <header className="border-b-2 border-slate-900 pb-4 text-center space-y-1.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            TM Bhinder | Interactive Learning &amp; AI Education Solutions
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
          <div className="text-xs font-medium text-slate-700">
            {modeLabel} · Retained ALP Syllabus: Chapters 4, 5 &amp; 6 Only
          </div>
          <div className="text-[11px] text-slate-600">
            Selected-Chapter Practice Examination (Configurable Practice-Paper Blueprint — Not an
            Official BISE Paper)
          </div>
        </header>

        {/* Student & Paper Metadata */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 border-b border-slate-300 pb-4 text-xs sm:grid-cols-3">
          <div>
            <span className="font-semibold">Student Name: </span>
            <span>{studentDetails.studentName.trim() || '______________________'}</span>
          </div>
          <div>
            <span className="font-semibold">Class &amp; Section: </span>
            <span>{studentDetails.classSection.trim() || '______________'}</span>
          </div>
          <div>
            <span className="font-semibold">Roll No.: </span>
            <span>{studentDetails.rollNumber.trim() || '______________'}</span>
          </div>
          <div>
            <span className="font-semibold">Exam Date: </span>
            <span>{studentDetails.examDate || '______________'}</span>
          </div>
          <div>
            <span className="font-semibold">Time Allowed: </span>
            <span className="font-mono">{durationMinutes} Minutes</span>
          </div>
          <div>
            <span className="font-semibold">Maximum Marks: </span>
            <span className="font-mono font-bold">{totalMarks}</span>
          </div>
        </div>

        {/* Instructions */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700 space-y-1 print:bg-white">
          <div className="font-bold text-slate-900">General Instructions:</div>
          <p>
            1. Attempt all sections carefully. Show complete intermediate algebraic and vector
            steps in Sections B and C.
          </p>
          <p>
            2. All questions are strictly aligned with retained PECTAA ALP topics from Chapters 4,
            5, and 6 only.
          </p>
        </div>

        {/* Section A */}
        {secA.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-400 pb-1.5">
              <h2 className="text-sm font-bold uppercase tracking-wide">
                Section A — Multiple-Choice Questions (MCQs)
              </h2>
              <span className="font-mono text-xs font-bold">Marks: {secAMarks}</span>
            </div>
            <div className="space-y-4">
              {secA.map((q, idx) => {
                const opts = getOrderedOptions(q, optionOrderMap);
                return (
                  <div key={q.id} className="print-avoid-break space-y-2 text-sm">
                    <div className="flex justify-between gap-4">
                      <div>
                        <span className="font-mono font-bold mr-2">A{idx + 1}.</span>
                        <span>{q.prompt}</span>
                      </div>
                      <span className="font-mono text-xs text-slate-600 shrink-0">
                        [{q.marks}m · Ch {q.unit}]
                      </span>
                    </div>
                    {q.promptLatex && (
                      <div className="pl-6">
                        <MathTex latex={q.promptLatex} />
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 pl-6 text-xs sm:grid-cols-4">
                      {opts.map((opt, optIdx) => (
                        <div key={opt.id} className="flex items-center gap-1.5">
                          <span className="font-mono font-semibold">
                            ({String.fromCharCode(65 + optIdx)})
                          </span>
                          {opt.latex ? <MathTex latex={opt.latex} /> : <span>{opt.text}</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Section B */}
        {secB.length > 0 && (
          <section className="space-y-4 pt-2">
            <div className="flex items-center justify-between border-b border-slate-400 pb-1.5">
              <h2 className="text-sm font-bold uppercase tracking-wide">
                Section B — Short-Answer &amp; Numerical Questions
              </h2>
              <span className="font-mono text-xs font-bold">Marks: {secBMarks}</span>
            </div>
            <div className="space-y-5">
              {secB.map((q, idx) => (
                <div key={q.id} className="print-avoid-break space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <div>
                      <span className="font-mono font-bold mr-2">B{idx + 1}.</span>
                      <span>{q.prompt}</span>
                    </div>
                    <span className="font-mono text-xs text-slate-600 shrink-0">
                      [{q.marks}m · Ch {q.unit}]
                    </span>
                  </div>
                  {q.promptLatex && (
                    <div className="pl-6">
                      <MathTex latex={q.promptLatex} />
                    </div>
                  )}
                  <div className="ml-6 h-10 border-b border-dashed border-slate-300" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section C */}
        {secC.length > 0 && (
          <section className="space-y-4 pt-2">
            <div className="flex items-center justify-between border-b border-slate-400 pb-1.5">
              <h2 className="text-sm font-bold uppercase tracking-wide">
                Section C — Detailed Mathematical Questions
              </h2>
              <span className="font-mono text-xs font-bold">Marks: {secCMarks}</span>
            </div>
            <div className="space-y-6">
              {secC.map((q, idx) => (
                <div key={q.id} className="print-avoid-break space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <div>
                      <span className="font-mono font-bold mr-2">C{idx + 1}.</span>
                      <span>{q.prompt}</span>
                    </div>
                    <span className="font-mono text-xs text-slate-600 shrink-0">
                      [{q.marks}m · Ch {q.unit}]
                    </span>
                  </div>
                  {q.promptLatex && (
                    <div className="pl-6">
                      <MathTex latex={q.promptLatex} />
                    </div>
                  )}
                  <div className="ml-6 h-20 border-b border-dashed border-slate-300" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Optional Teacher Answer Key */}
        {includeAnswerKey && (
          <section className="border-t-2 border-slate-900 pt-6 space-y-4 break-before-page">
            <h2 className="text-sm font-bold uppercase tracking-wide">
              Teacher Answer Key &amp; Marking Reference
            </h2>
            <div className="space-y-3 text-xs">
              {questions.map((q, idx) => {
                const sec = getQuestionSection(q);
                const opts = getOrderedOptions(q, optionOrderMap);
                const correctPos = opts.findIndex((o) => o.id === q.correctOptionId);
                return (
                  <div key={q.id} className="print-avoid-break border-b border-slate-200 pb-2">
                    <span className="font-mono font-bold mr-2">
                      Q{idx + 1} (Sec {sec}, Ch {q.unit}):
                    </span>
                    {q.format === 'MCQ' && correctPos >= 0 && (
                      <span className="font-semibold mr-2">
                        Option ({String.fromCharCode(65 + correctPos)}) —
                      </span>
                    )}
                    <MathTex latex={q.finalAnswerLatex} />
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </article>
    </div>
  );
};
