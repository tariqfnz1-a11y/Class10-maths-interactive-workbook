import React, {useEffect, useMemo, useState} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Info,
  Play,
  Printer,
  Settings2,
  Shuffle,
} from 'lucide-react';
import {
  ActiveExamSession,
  ExamBlueprintConfig,
  MockExamMode,
  PracticeQuestion,
  StudentExamDetails,
  StudentProgressState,
  UnitId,
} from '../../types/mathApp';
import {QUESTION_BANK} from '../../data/questionBankData';
import {
  buildBlueprintPaper,
  getOrderedOptions,
  getQuestionSection,
} from '../../utils/assessmentEngine';
import {parseStudentNumber} from '../../utils/numberParser';
import {MathTex} from '../MathTex';
import {PrintableExamPaper} from './PrintableExamPaper';

interface MockExamSectionProps {
  progress: StudentProgressState;
  pendingExamSession?: ActiveExamSession | null;
  onConsumePendingExam?: () => void;
  onCompleteExam: (session: ActiveExamSession) => void;
  onViewHistory: () => void;
}

const MODE_PRESETS: Record<
  MockExamMode,
  {
    title: string;
    subtitle: string;
    chapter: UnitId | 'all';
    sectionACount: number;
    sectionBCount: number;
    sectionCCount: number;
    durationMinutes: number;
  }
> = {
  chapter_wise: {
    title: '1. Chapter-wise Mock Test',
    subtitle: 'Focused timed examination on a single selected chapter (Ch 4, 5, or 6).',
    chapter: 4,
    sectionACount: 5,
    sectionBCount: 4,
    sectionCCount: 1,
    durationMinutes: 25,
  },
  combined: {
    title: '2. Combined Mock Test',
    subtitle: 'Balanced paper across Chapters 4, 5, and 6 with all three sections (A, B, C).',
    chapter: 'all',
    sectionACount: 6,
    sectionBCount: 6,
    sectionCCount: 2,
    durationMinutes: 35,
  },
  full_session: {
    title: '3. Full Practice Session (Ch 4–6)',
    subtitle: 'Comprehensive practice examination covering the retained Ch 4–6 blueprint.',
    chapter: 'all',
    sectionACount: 12,
    sectionBCount: 12,
    sectionCCount: 3,
    durationMinutes: 60,
  },
};

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export const MockExamSection: React.FC<MockExamSectionProps> = ({
  progress,
  pendingExamSession,
  onConsumePendingExam,
  onCompleteExam,
  onViewHistory,
}) => {
  // Student Metadata State
  const [studentDetails, setStudentDetails] = useState<StudentExamDetails>({
    studentName: '',
    classSection: '10th – A',
    rollNumber: '',
    examDate: todayIsoDate(),
  });

  // Configurable Practice-Paper Blueprint State
  const [blueprint, setBlueprint] = useState<ExamBlueprintConfig>({
    mode: 'combined',
    chapter: 'all',
    sectionACount: 6,
    sectionAMarksEach: 1,
    sectionBCount: 6,
    sectionBMarksEach: 2,
    sectionCCount: 2,
    sectionCMarksEach: 4,
    durationMinutes: 35,
    randomize: true,
  });

  // Printable Preview Paper
  const [printablePreview, setPrintablePreview] = useState<{
    title: string;
    modeLabel: string;
    durationMinutes: number;
    questions: PracticeQuestion[];
    optionOrderMap: Record<string, string[]>;
  } | null>(null);

  // Active Exam Runner State
  const [running, setRunning] = useState<boolean>(false);
  const [activeMode, setActiveMode] = useState<MockExamMode | 'custom'>('combined');
  const [modeLabel, setModeLabel] = useState<string>('Combined Mock Test (Ch 4–6)');
  const [chapterScope, setChapterScope] = useState<'all' | UnitId>('all');
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [optionOrderMap, setOptionOrderMap] = useState<Record<string, string[]>>({});
  const [examIndex, setExamIndex] = useState<number>(0);
  const [mcqChoices, setMcqChoices] = useState<Record<string, string>>({});
  const [numericalInputs, setNumericalInputs] = useState<Record<string, string>>({});
  const [writtenNotes, setWrittenNotes] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [allocatedSeconds, setAllocatedSeconds] = useState<number>(35 * 60);
  const [secondsLeft, setSecondsLeft] = useState<number>(35 * 60);
  const [showInstructions, setShowInstructions] = useState<boolean>(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState<boolean>(false);

  // Available caps based on selected chapter
  const poolCaps = useMemo(() => {
    const unitPool =
      blueprint.chapter === 'all'
        ? QUESTION_BANK
        : QUESTION_BANK.filter((q) => q.unit === blueprint.chapter);
    return {
      maxA: unitPool.filter((q) => q.format === 'MCQ').length,
      maxB: unitPool.filter((q) => q.format === 'ShortQuestion' || q.format === 'Numerical')
        .length,
      maxC: unitPool.filter((q) => q.format === 'LongQuestion').length,
    };
  }, [blueprint.chapter]);

  const effectiveCounts = {
    a: Math.min(blueprint.sectionACount, poolCaps.maxA),
    b: Math.min(blueprint.sectionBCount, poolCaps.maxB),
    c: Math.min(blueprint.sectionCCount, poolCaps.maxC),
  };

  const totalConfiguredQuestions = effectiveCounts.a + effectiveCounts.b + effectiveCounts.c;
  const totalConfiguredMarks =
    effectiveCounts.a * blueprint.sectionAMarksEach +
    effectiveCounts.b * blueprint.sectionBMarksEach +
    effectiveCounts.c * blueprint.sectionCMarksEach;

  useEffect(() => {
    if (pendingExamSession && pendingExamSession.questions.length > 0) {
      const secs = Math.max(300, pendingExamSession.questions.length * 120);
      setActiveMode('custom');
      setModeLabel(pendingExamSession.modeLabel);
      setChapterScope(pendingExamSession.chapterScope);
      setQuestions(pendingExamSession.questions);
      setOptionOrderMap(pendingExamSession.optionOrderMap);
      setExamIndex(0);
      setMcqChoices({});
      setNumericalInputs({});
      setWrittenNotes({});
      setFlagged({});
      setConfirmSubmitOpen(false);
      setAllocatedSeconds(secs);
      setSecondsLeft(secs);
      setRunning(true);
      setPrintablePreview(null);
      if (onConsumePendingExam) onConsumePendingExam();
    }
  }, [pendingExamSession, onConsumePendingExam]);

  const selectModePreset = (mode: MockExamMode) => {
    const p = MODE_PRESETS[mode];
    setBlueprint((prev) => ({
      ...prev,
      mode,
      chapter: mode === 'chapter_wise' ? (prev.chapter === 'all' ? 4 : prev.chapter) : 'all',
      sectionACount: p.sectionACount,
      sectionBCount: p.sectionBCount,
      sectionCCount: p.sectionCCount,
      durationMinutes: p.durationMinutes,
    }));
  };

  const buildCurrentPaper = () => {
    const normalizedConfig: ExamBlueprintConfig = {
      ...blueprint,
      sectionACount: effectiveCounts.a,
      sectionBCount: effectiveCounts.b,
      sectionCCount: effectiveCounts.c,
    };
    return buildBlueprintPaper(QUESTION_BANK, normalizedConfig);
  };

  const getModeDisplayLabel = (): string => {
    if (blueprint.mode === 'chapter_wise') {
      return `Chapter ${blueprint.chapter} Mock Test`;
    }
    if (blueprint.mode === 'combined') {
      return 'Combined Mock Test (Ch 4–6)';
    }
    return 'Full Practice Session (Ch 4–6)';
  };

  const handleStartExam = () => {
    const built = buildCurrentPaper();
    if (built.questions.length === 0) return;

    const secs = Math.max(60, blueprint.durationMinutes * 60);
    setActiveMode(blueprint.mode);
    setModeLabel(getModeDisplayLabel());
    setChapterScope(blueprint.chapter);
    setQuestions(built.questions);
    setOptionOrderMap(built.optionOrderMap);
    setExamIndex(0);
    setMcqChoices({});
    setNumericalInputs({});
    setWrittenNotes({});
    setFlagged({});
    setConfirmSubmitOpen(false);
    setAllocatedSeconds(secs);
    setSecondsLeft(secs);
    setPrintablePreview(null);
    setRunning(true);
  };

  const handleOpenPrintPaper = () => {
    const built = buildCurrentPaper();
    if (built.questions.length === 0) return;
    setPrintablePreview({
      title: 'BISE Matric Mathematics – Mock Examination 2027',
      modeLabel: getModeDisplayLabel(),
      durationMinutes: blueprint.durationMinutes,
      questions: built.questions,
      optionOrderMap: built.optionOrderMap,
    });
  };

  const finalizeSubmitPaper = () => {
    const durationSeconds = Math.max(1, allocatedSeconds - secondsLeft);
    const writtenAttempted: Record<string, boolean> = {};
    questions.forEach((q) => {
      if (
        (q.format === 'ShortQuestion' || q.format === 'LongQuestion') &&
        (writtenNotes[q.id] ?? '').trim().length > 0
      ) {
        writtenAttempted[q.id] = true;
      }
    });

    setRunning(false);
    setConfirmSubmitOpen(false);
    onCompleteExam({
      sessionId: `exam_${Date.now()}`,
      preset: activeMode,
      modeLabel,
      chapterScope,
      assessmentMode: 'exam',
      studentDetails: {
        studentName: studentDetails.studentName.trim() || 'Candidate',
        classSection: studentDetails.classSection.trim() || '10th',
        rollNumber: studentDetails.rollNumber.trim(),
        examDate: studentDetails.examDate || todayIsoDate(),
      },
      blueprintConfig: blueprint,
      questions,
      optionOrderMap,
      mcqChoices,
      numericalInputs,
      writtenNotes,
      writtenAttempted,
      stepCredits: {},
      durationSeconds,
    });
  };

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (running && secondsLeft === 0 && questions.length > 0) {
      finalizeSubmitPaper();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, running]);

  const isQuestionAnswered = (q: PracticeQuestion): boolean => {
    if (q.format === 'MCQ') return Boolean(mcqChoices[q.id]);
    if (q.format === 'Numerical') return Boolean((numericalInputs[q.id] ?? '').trim());
    return Boolean((writtenNotes[q.id] ?? '').trim());
  };

  const unansweredCount = useMemo(
    () => questions.filter((q) => !isQuestionAnswered(q)).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [questions, mcqChoices, numericalInputs, writtenNotes],
  );

  const currentQuestion = questions[examIndex];

  if (printablePreview) {
    return (
      <PrintableExamPaper
        title={printablePreview.title}
        modeLabel={printablePreview.modeLabel}
        durationMinutes={printablePreview.durationMinutes}
        studentDetails={studentDetails}
        questions={printablePreview.questions}
        optionOrderMap={printablePreview.optionOrderMap}
        onClose={() => setPrintablePreview(null)}
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs text-slate-500">
            TM Bhinder | Retained ALP Syllabus: Chapters 4, 5 &amp; 6 Only
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-balance">
            BISE Matric Mathematics – Mock Examination 2027
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Selected-chapter practice examination covering Chapters 4, 5, and 6 only—this is not a
            claim to be the complete official BISE Mathematics paper or an official PECTAA pairing
            scheme. Uses a clearly labelled, teacher-configurable practice-paper blueprint.
          </p>
        </div>

        {!running && progress.examHistory.length > 0 && (
          <button
            onClick={onViewHistory}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors self-start lg:self-auto shrink-0 cursor-pointer"
          >
            View Past Results ({progress.examHistory.length})
          </button>
        )}
      </section>

      {!running ? (
        <div className="space-y-8">
          {/* 3 Examination Modes */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-slate-900">Select Examination Mode</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {(['chapter_wise', 'combined', 'full_session'] as MockExamMode[]).map((modeKey) => {
                const info = MODE_PRESETS[modeKey];
                const active = blueprint.mode === modeKey;
                return (
                  <button
                    key={modeKey}
                    onClick={() => selectModePreset(modeKey)}
                    className={`rounded-xl border p-5 text-left transition-colors space-y-2 cursor-pointer ${
                      active
                        ? 'border-sky-600 bg-sky-50/70'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">{info.title}</span>
                      {active && <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0" />}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{info.subtitle}</p>
                  </button>
                );
              })}
            </div>

            {blueprint.mode === 'chapter_wise' && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold text-slate-700">Target Chapter:</span>
                {([4, 5, 6] as UnitId[]).map((u) => (
                  <button
                    key={u}
                    onClick={() => setBlueprint((prev) => ({...prev, chapter: u}))}
                    className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                      blueprint.chapter === u
                        ? 'border-sky-600 bg-sky-50 text-sky-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Chapter {u} –{' '}
                    {u === 4
                      ? 'Functions & Graphs'
                      : u === 5
                        ? 'Algebraic Fractions'
                        : 'Vectors in Plane'}
                  </button>
                ))}
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            {/* Left: Student Details & Instructions */}
            <div className="lg:col-span-5 space-y-6">
              <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
                  Candidate Information
                </h2>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="exam-student-name"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Student Name
                    </label>
                    <input
                      id="exam-student-name"
                      type="text"
                      value={studentDetails.studentName}
                      onChange={(e) =>
                        setStudentDetails((prev) => ({...prev, studentName: e.target.value}))
                      }
                      placeholder="Enter candidate full name"
                      className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label
                        htmlFor="exam-class-section"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Class &amp; Section
                      </label>
                      <input
                        id="exam-class-section"
                        type="text"
                        value={studentDetails.classSection}
                        onChange={(e) =>
                          setStudentDetails((prev) => ({...prev, classSection: e.target.value}))
                        }
                        placeholder="e.g. 10th – A"
                        className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="exam-roll-no"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Roll Number (Optional)
                      </label>
                      <input
                        id="exam-roll-no"
                        type="text"
                        value={studentDetails.rollNumber}
                        onChange={(e) =>
                          setStudentDetails((prev) => ({...prev, rollNumber: e.target.value}))
                        }
                        placeholder="e.g. 1042"
                        className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="exam-date"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Examination Date
                    </label>
                    <input
                      id="exam-date"
                      type="date"
                      value={studentDetails.examDate}
                      onChange={(e) =>
                        setStudentDetails((prev) => ({...prev, examDate: e.target.value}))
                      }
                      className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                </div>
              </section>

              <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
                <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
                  Examination Instructions
                </h2>
                <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
                  <li>
                    1. <strong>Section A (MCQs)</strong> and supported{' '}
                    <strong>Numerical items</strong> in Section B are automatically graded.
                  </li>
                  <li>
                    2. <strong>Section B (Short-Answer)</strong> and{' '}
                    <strong>Section C (Detailed Questions)</strong> display model answers &amp;
                    marking rubrics after submission for honest self-assessment—their marks are
                    reported separately from auto-gradable marks.
                  </li>
                  <li>
                    3. Only retained ALP content from Chapters 4, 5, and 6 is included. Runs 100%
                    offline with zero external API keys.
                  </li>
                </ul>
              </section>
            </div>

            {/* Right: Teacher Configurable Practice-Paper Blueprint */}
            <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
                <div className="space-y-0.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700">
                    <Settings2 className="h-3.5 w-3.5" />
                    <span>Teacher Configuration · Configurable Practice-Paper Blueprint</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Customize Questions, Marks &amp; Time
                  </h2>
                </div>
                <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                  {totalConfiguredQuestions} Qs · {totalConfiguredMarks} Marks
                </span>
              </div>

              <div className="space-y-4">
                {/* Section A Config */}
                <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
                  <div className="sm:col-span-6">
                    <div className="text-xs font-bold text-slate-900">
                      Section A: Multiple-Choice Questions (MCQs)
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Auto-graded · Available: {poolCaps.maxA}
                    </div>
                  </div>
                  <div className="sm:col-span-3 space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Questions
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={poolCaps.maxA}
                      value={effectiveCounts.a}
                      onChange={(e) =>
                        setBlueprint((prev) => ({
                          ...prev,
                          sectionACount: Math.max(0, Math.min(poolCaps.maxA, Number(e.target.value))),
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                  <div className="sm:col-span-3 space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Marks Each
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={blueprint.sectionAMarksEach}
                      onChange={(e) =>
                        setBlueprint((prev) => ({
                          ...prev,
                          sectionAMarksEach: Math.max(1, Math.min(5, Number(e.target.value))),
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                </div>

                {/* Section B Config */}
                <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
                  <div className="sm:col-span-6">
                    <div className="text-xs font-bold text-slate-900">
                      Section B: Short-Answer &amp; Numerical Questions
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Mixes auto-graded numerical &amp; written rubric · Available: {poolCaps.maxB}
                    </div>
                  </div>
                  <div className="sm:col-span-3 space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Questions
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={poolCaps.maxB}
                      value={effectiveCounts.b}
                      onChange={(e) =>
                        setBlueprint((prev) => ({
                          ...prev,
                          sectionBCount: Math.max(0, Math.min(poolCaps.maxB, Number(e.target.value))),
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                  <div className="sm:col-span-3 space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Marks Each
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={blueprint.sectionBMarksEach}
                      onChange={(e) =>
                        setBlueprint((prev) => ({
                          ...prev,
                          sectionBMarksEach: Math.max(1, Math.min(6, Number(e.target.value))),
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                </div>

                {/* Section C Config */}
                <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
                  <div className="sm:col-span-6">
                    <div className="text-xs font-bold text-slate-900">
                      Section C: Detailed Mathematical Questions
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Step-by-step model rubric · Available: {poolCaps.maxC}
                    </div>
                  </div>
                  <div className="sm:col-span-3 space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Questions
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={poolCaps.maxC}
                      value={effectiveCounts.c}
                      onChange={(e) =>
                        setBlueprint((prev) => ({
                          ...prev,
                          sectionCCount: Math.max(0, Math.min(poolCaps.maxC, Number(e.target.value))),
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                  <div className="sm:col-span-3 space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Marks Each
                    </label>
                    <input
                      type="number"
                      min={2}
                      max={10}
                      value={blueprint.sectionCMarksEach}
                      onChange={(e) =>
                        setBlueprint((prev) => ({
                          ...prev,
                          sectionCMarksEach: Math.max(2, Math.min(10, Number(e.target.value))),
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                </div>

                {/* Time & Randomization */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-1">
                  <div className="space-y-1">
                    <label
                      htmlFor="blueprint-duration"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Time Allowed (Minutes)
                    </label>
                    <input
                      id="blueprint-duration"
                      type="number"
                      min={5}
                      max={180}
                      value={blueprint.durationMinutes}
                      onChange={(e) =>
                        setBlueprint((prev) => ({
                          ...prev,
                          durationMinutes: Math.max(5, Math.min(180, Number(e.target.value))),
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm"
                    />
                  </div>

                  <div className="flex items-end pb-2">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={blueprint.randomize}
                        onChange={(e) =>
                          setBlueprint((prev) => ({...prev, randomize: e.target.checked}))
                        }
                        className="h-4 w-4 accent-sky-600 rounded"
                      />
                      <Shuffle className="h-3.5 w-3.5 text-slate-500" />
                      <span>Randomise questions &amp; MCQ options</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
                <button
                  disabled={totalConfiguredQuestions === 0}
                  onClick={handleStartExam}
                  className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Start Timed Examination ({totalConfiguredMarks} Marks)</span>
                </button>

                <button
                  disabled={totalConfiguredQuestions === 0}
                  onClick={handleOpenPrintPaper}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Preview &amp; Print Examination Paper</span>
                </button>
              </div>
            </section>
          </div>
        </div>
      ) : (
        currentQuestion && (
          <div className="space-y-5">
            {/* Candidate Banner During Exam */}
            <div className="rounded-xl border border-slate-200 bg-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600">
                <span>
                  <strong className="text-slate-900">Candidate:</strong>{' '}
                  {studentDetails.studentName.trim() || 'Candidate'}
                </span>
                <span>
                  <strong className="text-slate-900">Class:</strong>{' '}
                  {studentDetails.classSection.trim() || '10th'}
                </span>
                {studentDetails.rollNumber.trim() && (
                  <span>
                    <strong className="text-slate-900">Roll No:</strong>{' '}
                    {studentDetails.rollNumber.trim()}
                  </span>
                )}
                <span>
                  <strong className="text-slate-900">Date:</strong> {studentDetails.examDate}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    unansweredCount > 0 ? 'text-amber-700' : 'text-emerald-700'
                  }`}
                >
                  Unanswered: {unansweredCount}/{questions.length}
                </span>
                <button
                  onClick={() => setShowInstructions((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Info className="h-3.5 w-3.5 text-sky-600" />
                  <span>Instructions</span>
                </button>
              </div>
            </div>

            {showInstructions && (
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-xs text-sky-950 space-y-1">
                <div className="font-bold">Examination Instructions:</div>
                <p>
                  Select an option for Section A (MCQs), type numerical values or steps in Section
                  B, and write detailed mathematical steps in Section C. Flag any question to
                  revisit it from the Question Navigator before clicking Submit Examination.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
              {/* Question Area */}
              <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="text-xs text-slate-600 tabular-nums">
                    <span className="font-semibold text-sky-700">
                      Section {getQuestionSection(currentQuestion)}
                    </span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span className="font-mono font-semibold text-slate-900">
                      Question {examIndex + 1} of {questions.length}
                    </span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>Chapter {currentQuestion.unit}</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-900">
                      {currentQuestion.marks} {currentQuestion.marks === 1 ? 'Mark' : 'Marks'}
                    </span>
                  </div>

                  <button
                    onClick={() =>
                      setFlagged((prev) => ({
                        ...prev,
                        [currentQuestion.id]: !prev[currentQuestion.id],
                      }))
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      flagged[currentQuestion.id]
                        ? 'border-amber-300 bg-amber-50 text-amber-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Flag className="h-3.5 w-3.5" />
                    <span>{flagged[currentQuestion.id] ? 'Marked for Review' : 'Mark for Review'}</span>
                  </button>
                </div>

                <div className="space-y-3">
                  <p className="text-base font-medium leading-relaxed text-slate-900">
                    {currentQuestion.prompt}
                  </p>
                  {currentQuestion.promptLatex && (
                    <div className="rounded-lg bg-slate-50 p-4">
                      <MathTex latex={currentQuestion.promptLatex} block />
                    </div>
                  )}
                </div>

                {currentQuestion.format === 'MCQ' ? (
                  <div className="space-y-2.5">
                    {getOrderedOptions(currentQuestion, optionOrderMap).map((opt, optIdx) => {
                      const selected = mcqChoices[currentQuestion.id] === opt.id;
                      const displayLetter = String.fromCharCode(65 + optIdx);
                      return (
                        <button
                          key={opt.id}
                          onClick={() =>
                            setMcqChoices((prev) => ({...prev, [currentQuestion.id]: opt.id}))
                          }
                          className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                            selected
                              ? 'border-sky-600 bg-sky-50 text-sky-950'
                              : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          <span className="font-mono text-xs font-semibold text-slate-500">
                            {displayLetter}
                          </span>
                          <div className="min-w-0">
                            {opt.latex ? <MathTex latex={opt.latex} /> : <span>{opt.text}</span>}
                          </div>
                        </button>
                      );
                    })}
                    {mcqChoices[currentQuestion.id] && (
                      <button
                        onClick={() =>
                          setMcqChoices((prev) => {
                            const next = {...prev};
                            delete next[currentQuestion.id];
                            return next;
                          })
                        }
                        className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        Clear selected option
                      </button>
                    )}
                  </div>
                ) : currentQuestion.format === 'Numerical' ? (
                  <div className="space-y-2">
                    <label
                      htmlFor="exam-numerical-box"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Numerical Answer (auto-graded; supports integers, negatives, decimals, or
                      fractions like -3/4)
                    </label>
                    <input
                      id="exam-numerical-box"
                      type="text"
                      value={numericalInputs[currentQuestion.id] ?? ''}
                      onChange={(e) =>
                        setNumericalInputs((prev) => ({
                          ...prev,
                          [currentQuestion.id]: e.target.value,
                        }))
                      }
                      placeholder="e.g. -2.5 or -5/2 or 13"
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 font-mono text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                    />
                    {(numericalInputs[currentQuestion.id] ?? '').trim() &&
                      parseStudentNumber(numericalInputs[currentQuestion.id] ?? '') === null && (
                        <p className="inline-flex items-center gap-1.5 text-xs text-amber-700">
                          <AlertCircle className="h-3.5 w-3.5" />
                          <span>
                            Enter a valid whole number, negative number, decimal, or fraction.
                          </span>
                        </p>
                      )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label
                      htmlFor="exam-written-box"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Written Working Space (self-assessed against BISE model rubric after
                      submission)
                    </label>
                    <textarea
                      id="exam-written-box"
                      rows={currentQuestion.format === 'LongQuestion' ? 6 : 4}
                      value={writtenNotes[currentQuestion.id] ?? ''}
                      onChange={(e) =>
                        setWrittenNotes((prev) => ({
                          ...prev,
                          [currentQuestion.id]: e.target.value,
                        }))
                      }
                      placeholder="Write out your key algebraic steps and final answer..."
                      className="w-full rounded-lg border border-slate-200 bg-slate-50/40 px-4 py-3 text-sm text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                  <button
                    disabled={examIndex === 0}
                    onClick={() => setExamIndex((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Previous</span>
                  </button>

                  {examIndex < questions.length - 1 ? (
                    <button
                      onClick={() => setExamIndex((i) => Math.min(questions.length - 1, i + 1))}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                    >
                      <span>Next Question</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() =>
                        unansweredCount > 0 ? setConfirmSubmitOpen(true) : finalizeSubmitPaper()
                      }
                      className="rounded-lg bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      Submit Examination
                    </button>
                  )}
                </div>
              </div>

              {/* Right Sidebar: Timer, Sectioned Question Navigator, Submit */}
              <aside className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-6 space-y-5 lg:sticky lg:top-20">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <Clock className="h-4 w-4 text-sky-600" />
                    <span>Time Remaining</span>
                  </span>
                  <span
                    className={`font-mono text-xl font-bold tabular-nums ${
                      secondsLeft <= 120 ? 'text-red-600' : 'text-slate-900'
                    }`}
                  >
                    {formatClock(secondsLeft)}
                  </span>
                </div>

                {/* Section-Grouped Question Navigator */}
                <div className="space-y-4">
                  {(['A', 'B', 'C'] as const).map((sec) => {
                    const secIndices = questions
                      .map((q, idx) => ({q, idx}))
                      .filter(({q}) => getQuestionSection(q) === sec);
                    if (secIndices.length === 0) return null;

                    return (
                      <div key={sec} className="space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                          Section {sec} (
                          {sec === 'A'
                            ? 'MCQs'
                            : sec === 'B'
                              ? 'Short & Numerical'
                              : 'Detailed'}
                          )
                        </div>
                        <div className="grid grid-cols-5 gap-2">
                          {secIndices.map(({q, idx}) => {
                            const answered = isQuestionAnswered(q);
                            const isFlagged = Boolean(flagged[q.id]);
                            const active = idx === examIndex;

                            return (
                              <button
                                key={q.id}
                                onClick={() => setExamIndex(idx)}
                                className={`rounded-lg border py-2 font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                                  active
                                    ? 'border-sky-600 bg-sky-600 text-white'
                                    : isFlagged
                                      ? 'border-amber-300 bg-amber-50 text-amber-900'
                                      : answered
                                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                                        : 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100'
                                }`}
                              >
                                {idx + 1}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  <div className="flex flex-wrap gap-3 text-[11px] text-slate-500 pt-1">
                    <span>Blue = Current</span>
                    <span>Green = Answered</span>
                    <span>Amber = Review</span>
                    <span>Grey = Unanswered</span>
                  </div>
                </div>

                {confirmSubmitOpen ? (
                  <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 space-y-3 text-xs">
                    <div className="font-bold text-amber-950">
                      {unansweredCount} Unanswered Question{unansweredCount > 1 ? 's' : ''} Remaining
                    </div>
                    <p className="text-amber-900">
                      Submit anyway or go back to complete grey unanswered items in the navigator?
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={finalizeSubmitPaper}
                        className="flex-1 rounded-lg bg-slate-900 px-3 py-2 font-semibold text-white hover:bg-slate-800 cursor-pointer"
                      >
                        Confirm Submit
                      </button>
                      <button
                        onClick={() => setConfirmSubmitOpen(false)}
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Continue Exam
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() =>
                      unansweredCount > 0 ? setConfirmSubmitOpen(true) : finalizeSubmitPaper()
                    }
                    className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                  >
                    Submit Examination
                  </button>
                )}
              </aside>
            </div>
          </div>
        )
      )}
    </div>
  );
};
