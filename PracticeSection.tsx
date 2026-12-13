import React, {useEffect, useMemo, useState} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flag,
  HelpCircle,
  Play,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import {
  ActiveExamSession,
  DifficultyLevel,
  PracticeQuestion,
  QuestionFormat,
  StudentProgressState,
  UnitId,
} from '../../types/mathApp';
import {QUESTION_BANK} from '../../data/questionBankData';
import {
  buildCustomAssessment,
  buildOptionOrderMap,
  evaluateAssessmentSession,
  getOrderedOptions,
} from '../../utils/assessmentEngine';
import {isNumericalAnswerCorrect} from '../../utils/numberParser';
import {MathTex} from '../MathTex';

interface PracticeSectionProps {
  initialUnitFilter: 'all' | UnitId;
  retrySessionRequest?: {
    id: string;
    questions: PracticeQuestion[];
    chapterScope: 'all' | UnitId;
  } | null;
  onConsumeRetryRequest?: () => void;
  progress: StudentProgressState;
  onSelectMcq: (questionId: string, optionId: string) => void;
  onSubmitNumerical: (questionId: string, value: string, solved: boolean) => void;
  onToggleSolved: (questionId: string) => void;
  onToggleReviewFlag: (questionId: string) => void;
  onFinishToResults: (session: ActiveExamSession) => void;
  onLaunchExamSession: (session: ActiveExamSession) => void;
}

const ALL_FORMATS: QuestionFormat[] = ['MCQ', 'Numerical', 'ShortQuestion', 'LongQuestion'];

const FORMAT_LABELS: Record<QuestionFormat, string> = {
  MCQ: 'MCQ (1m)',
  Numerical: 'Numerical (2m)',
  ShortQuestion: 'Short-Answer (2m)',
  LongQuestion: 'Problem-Solving (4m)',
};

export const PracticeSection: React.FC<PracticeSectionProps> = ({
  initialUnitFilter,
  retrySessionRequest,
  onConsumeRetryRequest,
  progress,
  onSelectMcq,
  onSubmitNumerical,
  onToggleSolved,
  onToggleReviewFlag,
  onFinishToResults,
  onLaunchExamSession,
}) => {
  const [viewMode, setViewMode] = useState<'engine' | 'bank'>('engine');

  // Test Configurator State
  const [chapter, setChapter] = useState<'all' | UnitId>(initialUnitFilter);
  const [difficulty, setDifficulty] = useState<'all' | DifficultyLevel>('all');
  const [selectedFormats, setSelectedFormats] = useState<QuestionFormat[]>(ALL_FORMATS);
  const [questionCount, setQuestionCount] = useState<number | 'all'>(10);
  const [testMode, setTestMode] = useState<'practice' | 'exam'>('practice');
  const [randomize, setRandomize] = useState<boolean>(true);

  // Active Practice Session State
  const [activeSession, setActiveSession] = useState<ActiveExamSession | null>(null);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [startedAtMs, setStartedAtMs] = useState<number>(Date.now());
  const [numDrafts, setNumDrafts] = useState<Record<string, string>>({});
  const [numSubmitted, setNumSubmitted] = useState<Record<string, boolean>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [revealedModelAnswers, setRevealedModelAnswers] = useState<Record<string, boolean>>({});

  // Question Bank Browser State
  const [bankUnitFilter, setBankUnitFilter] = useState<'all' | UnitId>(initialUnitFilter);
  const [bankFormatFilter, setBankFormatFilter] = useState<'all' | QuestionFormat>('all');
  const [bankStatusFilter, setBankStatusFilter] = useState<'all' | 'solved' | 'flagged'>('all');
  const [bankNumDrafts, setBankNumDrafts] = useState<Record<string, string>>(
    progress.numericalAnswers ?? {},
  );
  const [bankNumChecked, setBankNumChecked] = useState<Record<string, boolean>>({});
  const [bankHints, setBankHints] = useState<Record<string, boolean>>({});
  const [bankSchemes, setBankSchemes] = useState<Record<string, boolean>>({});
  const [bankScratchpads, setBankScratchpads] = useState<Record<string, string>>({});

  useEffect(() => {
    setChapter(initialUnitFilter);
    setBankUnitFilter(initialUnitFilter);
  }, [initialUnitFilter]);

  useEffect(() => {
    if (retrySessionRequest && retrySessionRequest.questions.length > 0) {
      const optionOrderMap = buildOptionOrderMap(retrySessionRequest.questions, true);
      setActiveSession({
        sessionId: `sess_${Date.now()}`,
        preset: 'custom',
        modeLabel: 'Retry Incorrect Questions',
        chapterScope: retrySessionRequest.chapterScope,
        assessmentMode: 'practice',
        questions: retrySessionRequest.questions,
        optionOrderMap,
        mcqChoices: {},
        numericalInputs: {},
        writtenNotes: {},
        writtenAttempted: {},
        stepCredits: {},
        durationSeconds: 0,
      });
      setCurrentIdx(0);
      setStartedAtMs(Date.now());
      setNumDrafts({});
      setNumSubmitted({});
      setRevealedHints({});
      setRevealedModelAnswers({});
      setViewMode('engine');
      if (onConsumeRetryRequest) onConsumeRetryRequest();
    }
  }, [retrySessionRequest, onConsumeRetryRequest]);

  const matchingPool = useMemo(() => {
    return QUESTION_BANK.filter((q) => {
      const matchUnit = chapter === 'all' || q.unit === chapter;
      const matchDiff = difficulty === 'all' || q.difficulty === difficulty;
      const matchFmt = selectedFormats.length === 0 || selectedFormats.includes(q.format);
      return matchUnit && matchDiff && matchFmt;
    });
  }, [chapter, difficulty, selectedFormats]);

  const toggleFormat = (fmt: QuestionFormat) => {
    setSelectedFormats((prev) => {
      if (prev.includes(fmt)) {
        return prev.length === 1 ? prev : prev.filter((f) => f !== fmt);
      }
      return [...prev, fmt];
    });
  };

  const handleStartTest = () => {
    const built = buildCustomAssessment(QUESTION_BANK, {
      chapter,
      difficulty,
      formats: selectedFormats,
      questionCount,
      randomize,
      mode: testMode,
    });
    if (built.questions.length === 0) return;

    const chapterLabel =
      chapter === 'all' ? 'Combined (Chapters 4–6)' : `Chapter ${chapter}`;
    const newSession: ActiveExamSession = {
      sessionId: `sess_${Date.now()}`,
      preset: 'custom',
      modeLabel: `${chapterLabel} · ${testMode === 'exam' ? 'Timed Exam' : 'Practice Test'}`,
      chapterScope: chapter,
      assessmentMode: testMode,
      questions: built.questions,
      optionOrderMap: built.optionOrderMap,
      mcqChoices: {},
      numericalInputs: {},
      writtenNotes: {},
      writtenAttempted: {},
      stepCredits: {},
      durationSeconds: 0,
    };

    if (testMode === 'exam') {
      onLaunchExamSession(newSession);
      return;
    }

    setActiveSession(newSession);
    setCurrentIdx(0);
    setStartedAtMs(Date.now());
    setNumDrafts({});
    setNumSubmitted({});
    setRevealedHints({});
    setRevealedModelAnswers({});
  };

  const currentQuestion = activeSession?.questions[currentIdx];

  const liveReport = useMemo(() => {
    if (!activeSession) return null;
    return evaluateAssessmentSession(activeSession);
  }, [activeSession]);

  const handleRetryIncorrectInPractice = () => {
    if (!activeSession || !liveReport || liveReport.incorrectAutoQuestions.length === 0) return;
    const wrongQuestions = liveReport.incorrectAutoQuestions;
    const optionOrderMap = buildOptionOrderMap(wrongQuestions, true);
    setActiveSession({
      sessionId: `retry_${Date.now()}`,
      preset: 'custom',
      modeLabel: `Retry Missed Questions (${wrongQuestions.length})`,
      chapterScope: activeSession.chapterScope,
      assessmentMode: 'practice',
      questions: wrongQuestions,
      optionOrderMap,
      mcqChoices: {},
      numericalInputs: {},
      writtenNotes: {},
      writtenAttempted: {},
      stepCredits: {},
      durationSeconds: 0,
    });
    setCurrentIdx(0);
    setStartedAtMs(Date.now());
    setNumDrafts({});
    setNumSubmitted({});
    setRevealedHints({});
    setRevealedModelAnswers({});
  };

  const handleFinishPractice = () => {
    if (!activeSession) return;
    const durationSeconds = Math.max(1, Math.round((Date.now() - startedAtMs) / 1000));
    onFinishToResults({...activeSession, durationSeconds});
  };

  // Filtered Bank items for browse mode
  const filteredBank = useMemo(() => {
    return QUESTION_BANK.filter((q) => {
      const matchUnit = bankUnitFilter === 'all' || q.unit === bankUnitFilter;
      const matchFormat = bankFormatFilter === 'all' || q.format === bankFormatFilter;
      const isSolved = progress.solvedQuestionIds.includes(q.id);
      const isFlagged = progress.reviewFlagQuestionIds.includes(q.id);
      const matchStatus =
        bankStatusFilter === 'all' ||
        (bankStatusFilter === 'solved' && isSolved) ||
        (bankStatusFilter === 'flagged' && isFlagged);
      return matchUnit && matchFormat && matchStatus;
    });
  }, [bankUnitFilter, bankFormatFilter, bankStatusFilter, progress]);

  return (
    <div className="space-y-8">
      {/* Header & Mode Switch */}
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs text-slate-500">
            BISE Annual Examination 2027 · Offline Interactive Assessment Engine (54 Questions)
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Practice Tests &amp; Assessment Engine
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Build separate chapter tests or a combined assessment across MCQs, Numerical entries,
            Short-Answer, and Mathematical Problem-Solving questions—100% locally in your browser.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start lg:self-auto shrink-0">
          <button
            onClick={() => setViewMode('engine')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              viewMode === 'engine'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Assessment Builder &amp; Runner
          </button>
          <button
            onClick={() => setViewMode('bank')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              viewMode === 'bank'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Browse All Questions ({QUESTION_BANK.length})
          </button>
        </div>
      </section>

      {viewMode === 'engine' ? (
        <div className="space-y-8">
          {/* Test Settings Card (always visible if no session, or compact header when active) */}
          {!activeSession ? (
            <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Configure Your Test</h2>
                  <p className="text-xs text-slate-600">
                    Choose a single chapter or combined test, difficulty, question formats, and mode.
                  </p>
                </div>
                <div className="text-xs font-mono text-slate-600 tabular-nums">
                  Available matching pool: <strong className="text-slate-900">{matchingPool.length}</strong>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                {/* Chapter Selection */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700">1. Select Chapter</div>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        [4, 'Chapter 4'],
                        [5, 'Chapter 5'],
                        [6, 'Chapter 6'],
                        ['all', 'Combined (4–6)'],
                      ] as const
                    ).map(([val, label]) => (
                      <button
                        key={String(val)}
                        onClick={() => setChapter(val)}
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          chapter === val
                            ? 'border-sky-600 bg-sky-50 text-sky-950'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Difficulty */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700">2. Difficulty Level</div>
                  <div className="grid grid-cols-2 gap-2">
                    {(['all', 'Easy', 'Medium', 'Board Standard'] as const).map((d) => (
                      <button
                        key={d}
                        onClick={() => setDifficulty(d)}
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          difficulty === d
                            ? 'border-sky-600 bg-sky-50 text-sky-950'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {d === 'all' ? 'All Levels' : d}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Question Count */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700">3. Number of Questions</div>
                  <div className="grid grid-cols-2 gap-2">
                    {([5, 10, 15, 'all'] as const).map((cnt) => (
                      <button
                        key={String(cnt)}
                        onClick={() => setQuestionCount(cnt)}
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          questionCount === cnt
                            ? 'border-sky-600 bg-sky-50 text-sky-950'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {cnt === 'all' ? 'All Matching' : `${cnt} Questions`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Assessment Mode */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700">4. Assessment Mode</div>
                  <div className="space-y-2">
                    <button
                      onClick={() => setTestMode('practice')}
                      className={`w-full rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                        testMode === 'practice'
                          ? 'border-sky-600 bg-sky-50 text-sky-950'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Practice Mode (Instant Feedback)
                    </button>
                    <button
                      onClick={() => setTestMode('exam')}
                      className={`w-full rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                        testMode === 'exam'
                          ? 'border-sky-600 bg-sky-50 text-sky-950'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Examination Mode (Timed)
                    </button>
                  </div>
                </div>
              </div>

              {/* Question Types + Shuffle */}
              <div className="flex flex-col gap-4 border-t border-slate-100 pt-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700">
                    5. Question Types Included
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {ALL_FORMATS.map((fmt) => {
                      const active = selectedFormats.includes(fmt);
                      return (
                        <button
                          key={fmt}
                          onClick={() => toggleFormat(fmt)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {FORMAT_LABELS[fmt]}
                        </button>
                      );
                    })}
                    <button
                      onClick={() => setSelectedFormats(ALL_FORMATS)}
                      className="text-xs font-semibold text-sky-700 hover:underline px-2 cursor-pointer"
                    >
                      Select All 4
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 shrink-0">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={randomize}
                      onChange={(e) => setRandomize(e.target.checked)}
                      className="h-4 w-4 accent-sky-600 rounded"
                    />
                    <Shuffle className="h-3.5 w-3.5 text-slate-500" />
                    <span>Randomise questions &amp; MCQ options</span>
                  </label>

                  <button
                    disabled={matchingPool.length === 0}
                    onClick={handleStartTest}
                    className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>
                      {testMode === 'exam' ? 'Launch Timed Exam' : 'Start Practice Test'}
                    </span>
                  </button>
                </div>
              </div>
            </section>
          ) : (
            currentQuestion &&
            liveReport && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
                {/* Main Question Runner */}
                <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div className="text-xs text-slate-600 tabular-nums">
                      <span className="font-mono font-semibold text-slate-900">
                        Q{currentIdx + 1} of {activeSession.questions.length}
                      </span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span>Chapter {currentQuestion.unit}</span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span>{currentQuestion.sectionRef}</span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-800">
                        {FORMAT_LABELS[currentQuestion.format]}
                      </span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span>{currentQuestion.difficulty}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onToggleReviewFlag(currentQuestion.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          progress.reviewFlagQuestionIds.includes(currentQuestion.id)
                            ? 'border-amber-300 bg-amber-50 text-amber-900'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Flag className="h-3.5 w-3.5" />
                        <span>
                          {progress.reviewFlagQuestionIds.includes(currentQuestion.id)
                            ? 'Flagged'
                            : 'Flag'}
                        </span>
                      </button>
                      <button
                        onClick={() => setActiveSession(null)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        Exit Test
                      </button>
                    </div>
                  </div>

                  {/* Question Prompt */}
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

                  {/* 1. MCQ Interactive Block */}
                  {currentQuestion.format === 'MCQ' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {getOrderedOptions(currentQuestion, activeSession.optionOrderMap).map(
                          (opt, optIdx) => {
                            const picked = activeSession.mcqChoices[currentQuestion.id];
                            const isSelected = picked === opt.id;
                            const isCorrect = opt.id === currentQuestion.correctOptionId;
                            const displayLetter = String.fromCharCode(65 + optIdx);

                            let style =
                              'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50';
                            if (picked) {
                              if (isCorrect) {
                                style = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                              } else if (isSelected) {
                                style = 'border-red-400 bg-red-50 text-red-950';
                              }
                            }

                            return (
                              <button
                                key={opt.id}
                                disabled={Boolean(picked)}
                                onClick={() => {
                                  setActiveSession((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          mcqChoices: {
                                            ...prev.mcqChoices,
                                            [currentQuestion.id]: opt.id,
                                          },
                                        }
                                      : prev,
                                  );
                                  onSelectMcq(currentQuestion.id, opt.id);
                                  if (
                                    opt.id === currentQuestion.correctOptionId &&
                                    !progress.solvedQuestionIds.includes(currentQuestion.id)
                                  ) {
                                    onToggleSolved(currentQuestion.id);
                                  }
                                }}
                                className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${style}`}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span className="font-mono text-xs font-semibold text-slate-500">
                                    {displayLetter}
                                  </span>
                                  <div className="min-w-0">
                                    {opt.latex ? (
                                      <MathTex latex={opt.latex} />
                                    ) : (
                                      <span>{opt.text}</span>
                                    )}
                                  </div>
                                </div>
                                {picked && isCorrect && (
                                  <span className="text-xs font-semibold text-emerald-700 shrink-0">
                                    Correct
                                  </span>
                                )}
                                {picked && isSelected && !isCorrect && (
                                  <span className="text-xs font-semibold text-red-700 shrink-0">
                                    Incorrect
                                  </span>
                                )}
                              </button>
                            );
                          },
                        )}
                      </div>

                      {activeSession.mcqChoices[currentQuestion.id] && (
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2.5">
                          <div className="text-xs font-semibold text-slate-900">
                            {activeSession.mcqChoices[currentQuestion.id] ===
                            currentQuestion.correctOptionId
                              ? 'Correct! (+1 Mark)'
                              : 'Incorrect — Review Explanation Below'}
                          </div>
                          {currentQuestion.markingScheme.map((st, sIdx) => (
                            <div key={sIdx} className="space-y-1 text-xs text-slate-700">
                              <p>{st.explanation}</p>
                              <MathTex latex={st.mathLatex} block />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* 2. Numerical Interactive Block */}
                  {currentQuestion.format === 'Numerical' && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label
                          htmlFor={`num-${currentQuestion.id}`}
                          className="block text-xs font-semibold text-slate-700"
                        >
                          Enter Numerical Answer (supports negatives, decimals, or fractions like
                          -3/4)
                        </label>
                        <div className="flex flex-col gap-2 sm:flex-row">
                          <input
                            id={`num-${currentQuestion.id}`}
                            type="text"
                            disabled={Boolean(numSubmitted[currentQuestion.id])}
                            value={numDrafts[currentQuestion.id] ?? ''}
                            onChange={(e) =>
                              setNumDrafts((prev) => ({
                                ...prev,
                                [currentQuestion.id]: e.target.value,
                              }))
                            }
                            placeholder="e.g. -2.5 or -5/2 or 13"
                            className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-mono text-sm text-slate-900 focus:border-sky-600 focus:outline-none disabled:bg-slate-50"
                          />
                          {!numSubmitted[currentQuestion.id] ? (
                            <button
                              disabled={!(numDrafts[currentQuestion.id] ?? '').trim()}
                              onClick={() => {
                                const rawVal = numDrafts[currentQuestion.id] ?? '';
                                const res = isNumericalAnswerCorrect(
                                  rawVal,
                                  currentQuestion.numericAnswer ?? 0,
                                  currentQuestion.numericTolerance ?? 0.005,
                                );
                                if (!res.validInput) return;
                                setNumSubmitted((prev) => ({
                                  ...prev,
                                  [currentQuestion.id]: true,
                                }));
                                setActiveSession((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        numericalInputs: {
                                          ...prev.numericalInputs,
                                          [currentQuestion.id]: rawVal,
                                        },
                                      }
                                    : prev,
                                );
                                onSubmitNumerical(currentQuestion.id, rawVal, res.isCorrect);
                              }}
                              className="rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                            >
                              Check Answer
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                setNumSubmitted((prev) => ({
                                  ...prev,
                                  [currentQuestion.id]: false,
                                }));
                                setNumDrafts((prev) => ({...prev, [currentQuestion.id]: ''}));
                                setActiveSession((prev) => {
                                  if (!prev) return prev;
                                  const next = {...prev.numericalInputs};
                                  delete next[currentQuestion.id];
                                  return {...prev, numericalInputs: next};
                                });
                              }}
                              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>Try Again</span>
                            </button>
                          )}
                        </div>
                        {(numDrafts[currentQuestion.id] ?? '').trim() &&
                          !isNumericalAnswerCorrect(
                            numDrafts[currentQuestion.id] ?? '',
                            currentQuestion.numericAnswer ?? 0,
                          ).validInput && (
                            <p className="inline-flex items-center gap-1.5 text-xs text-amber-700">
                              <AlertCircle className="h-3.5 w-3.5" />
                              <span>
                                Please enter a valid number, decimal, or fraction (e.g. -3.5 or
                                -7/2).
                              </span>
                            </p>
                          )}
                      </div>

                      {numSubmitted[currentQuestion.id] && (
                        <div className="space-y-3">
                          {(() => {
                            const check = isNumericalAnswerCorrect(
                              activeSession.numericalInputs[currentQuestion.id] ?? '',
                              currentQuestion.numericAnswer ?? 0,
                              currentQuestion.numericTolerance ?? 0.005,
                            );
                            return (
                              <div
                                className={`rounded-lg border p-3.5 text-xs ${
                                  check.isCorrect
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                                    : 'border-red-200 bg-red-50 text-red-900'
                                }`}
                              >
                                <span className="font-semibold">
                                  {check.isCorrect
                                    ? `Correct! (+${currentQuestion.marks} Marks) `
                                    : 'Incorrect. '}
                                </span>
                                Expected value:{' '}
                                <strong className="font-mono">
                                  {currentQuestion.numericDisplay ?? currentQuestion.numericAnswer}
                                </strong>{' '}
                                (checked within ±{currentQuestion.numericTolerance ?? 0.005} tolerance).
                              </div>
                            );
                          })()}

                          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2.5">
                            <div className="text-xs font-semibold text-slate-900">
                              Worked Solution
                            </div>
                            {currentQuestion.markingScheme.map((st, sIdx) => (
                              <div
                                key={sIdx}
                                className="rounded-lg bg-white border border-slate-200/70 p-3 space-y-1"
                              >
                                <div className="text-xs font-semibold text-slate-800">
                                  {st.stepLabel}
                                </div>
                                <p className="text-xs text-slate-600">{st.explanation}</p>
                                <MathTex latex={st.mathLatex} block />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 3 & 4. Short-Answer & Problem-Solving Workspace (Self-Assessed Model Answer) */}
                  {(currentQuestion.format === 'ShortQuestion' ||
                    currentQuestion.format === 'LongQuestion') && (
                    <div className="space-y-4">
                      <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-600">
                        <strong className="text-slate-800">Self-Assessment Format: </strong>
                        Written responses are never auto-marked. Write your attempt below (or solve on
                        paper), then reveal the BISE model answer and tick the marking points you
                        earned.
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor={`written-${currentQuestion.id}`}
                          className="block text-xs font-semibold text-slate-700"
                        >
                          Your Working Space ({currentQuestion.marks} Marks)
                        </label>
                        <textarea
                          id={`written-${currentQuestion.id}`}
                          rows={currentQuestion.format === 'LongQuestion' ? 6 : 4}
                          value={activeSession.writtenNotes[currentQuestion.id] ?? ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setActiveSession((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    writtenNotes: {...prev.writtenNotes, [currentQuestion.id]: val},
                                  }
                                : prev,
                            );
                          }}
                          placeholder="Write your algebraic steps, substitutions, or vector components here..."
                          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          onClick={() => {
                            setActiveSession((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    writtenAttempted: {
                                      ...prev.writtenAttempted,
                                      [currentQuestion.id]: true,
                                    },
                                  }
                                : prev,
                            );
                            setRevealedModelAnswers((prev) => ({
                              ...prev,
                              [currentQuestion.id]: !prev[currentQuestion.id],
                            }));
                          }}
                          className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                        >
                          {revealedModelAnswers[currentQuestion.id]
                            ? 'Hide Model Answer & Marking Points'
                            : 'I Attempted This · Reveal Model Answer'}
                        </button>
                      </div>

                      {revealedModelAnswers[currentQuestion.id] && (
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-900">
                              BISE Model Answer &amp; Marking Points (Tick steps you completed)
                            </span>
                          </div>
                          {currentQuestion.markingScheme.map((st, sIdx) => {
                            const key = `${currentQuestion.id}_${sIdx}`;
                            const checked = Boolean(activeSession.stepCredits[key]);
                            return (
                              <div
                                key={key}
                                className="rounded-lg bg-white border border-slate-200/80 p-3.5 space-y-1.5"
                              >
                                <div className="flex items-center justify-between gap-3">
                                  <span className="text-xs font-semibold text-slate-800">
                                    {st.stepLabel} ({st.marks}{' '}
                                    {st.marks === 1 ? 'mark' : 'marks'})
                                  </span>
                                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={(e) =>
                                        setActiveSession((prev) =>
                                          prev
                                            ? {
                                                ...prev,
                                                stepCredits: {
                                                  ...prev.stepCredits,
                                                  [key]: e.target.checked,
                                                },
                                              }
                                            : prev,
                                        )
                                      }
                                      className="h-4 w-4 accent-emerald-600 rounded"
                                    />
                                    <span>Earned</span>
                                  </label>
                                </div>
                                <p className="text-xs text-slate-600">{st.explanation}</p>
                                <MathTex latex={st.mathLatex} block />
                              </div>
                            );
                          })}
                          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                            <span className="text-xs font-semibold text-emerald-900">
                              Model Final Answer
                            </span>
                            <MathTex latex={currentQuestion.finalAnswerLatex} />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Hint & Prev/Next Bar */}
                  <div className="space-y-3 border-t border-slate-100 pt-4">
                    <button
                      onClick={() =>
                        setRevealedHints((prev) => ({
                          ...prev,
                          [currentQuestion.id]: !prev[currentQuestion.id],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <HelpCircle className="h-3.5 w-3.5 text-sky-600" />
                      <span>{revealedHints[currentQuestion.id] ? 'Hide Hint' : 'Reveal Hint'}</span>
                    </button>

                    {revealedHints[currentQuestion.id] && (
                      <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-3 text-xs text-sky-950">
                        <span className="font-semibold">Hint: </span>
                        {currentQuestion.hint}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2">
                      <button
                        disabled={currentIdx === 0}
                        onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        <span>Previous</span>
                      </button>

                      {currentIdx < activeSession.questions.length - 1 ? (
                        <button
                          onClick={() =>
                            setCurrentIdx((i) =>
                              Math.min(activeSession.questions.length - 1, i + 1),
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                        >
                          <span>Next Question</span>
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      ) : (
                        <button
                          onClick={handleFinishPractice}
                          className="rounded-lg bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                        >
                          Finish &amp; View Results
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Sidebar: Live Score, Navigator & Retry Wrong */}
                <aside className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-6 space-y-5 lg:sticky lg:top-20">
                  <div className="border-b border-slate-100 pb-4 space-y-1">
                    <div className="text-xs text-slate-500">{activeSession.modeLabel}</div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-sm font-bold text-slate-900">Live Score</span>
                      <span className="font-mono text-xl font-bold text-sky-700 tabular-nums">
                        {liveReport.earnedMarks}/{liveReport.totalMarks} ({liveReport.percentage}%)
                      </span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-600 tabular-nums pt-1">
                      <span>Auto Correct: {liveReport.correctCount}</span>
                      <span>
                        Incorrect:{' '}
                        {liveReport.incorrectCount - liveReport.unansweredAutoCount}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-slate-700">Question Navigator</div>
                    <div className="grid grid-cols-5 gap-2">
                      {activeSession.questions.map((q, idx) => {
                        const active = idx === currentIdx;
                        const outcome = liveReport.outcomes[idx];
                        let style = 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
                        if (active) {
                          style = 'border-sky-600 bg-sky-600 text-white';
                        } else if (outcome?.kind === 'auto' && outcome.attempted) {
                          style = outcome.isCorrectAuto
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                            : 'border-red-300 bg-red-50 text-red-900';
                        } else if (outcome?.kind === 'self' && outcome.attempted) {
                          style = 'border-sky-300 bg-sky-50 text-sky-900';
                        }

                        return (
                          <button
                            key={q.id}
                            onClick={() => setCurrentIdx(idx)}
                            className={`rounded-lg border py-2 font-mono text-xs font-semibold tabular-nums cursor-pointer ${style}`}
                          >
                            {idx + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {liveReport.incorrectAutoQuestions.length > 0 &&
                    liveReport.incorrectAutoQuestions.length > liveReport.unansweredAutoCount && (
                      <button
                        onClick={handleRetryIncorrectInPractice}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-950 hover:bg-amber-100 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>
                          Retry Incorrect Auto Questions (
                          {liveReport.incorrectAutoQuestions.length -
                            liveReport.unansweredAutoCount}
                          )
                        </span>
                      </button>
                    )}

                  <button
                    onClick={handleFinishPractice}
                    className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                  >
                    Finish &amp; Save Results
                  </button>
                </aside>
              </div>
            )
          )}
        </div>
      ) : (
        /* Browse Full Question Bank Tab */
        <div className="space-y-6">
          <section className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(['all', 4, 5, 6] as const).map((u) => (
                <button
                  key={String(u)}
                  onClick={() => setBankUnitFilter(u)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    bankUnitFilter === u
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {u === 'all' ? 'All Chapters' : `Chapter ${u}`}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  ['all', 'All Types'],
                  ['MCQ', 'MCQs'],
                  ['Numerical', 'Numerical'],
                  ['ShortQuestion', 'Short-Answer'],
                  ['LongQuestion', 'Problem-Solving'],
                ] as const
              ).map(([fmt, label]) => (
                <button
                  key={fmt}
                  onClick={() => setBankFormatFilter(fmt)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    bankFormatFilter === fmt
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  ['all', 'All Status'],
                  ['solved', 'Solved'],
                  ['flagged', 'Flagged'],
                ] as const
              ).map(([st, label]) => (
                <button
                  key={st}
                  onClick={() => setBankStatusFilter(st)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    bankStatusFilter === st
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>

          <div className="space-y-5">
            {filteredBank.map((q, idx) => {
              const isSolved = progress.solvedQuestionIds.includes(q.id);
              const isFlagged = progress.reviewFlagQuestionIds.includes(q.id);
              const pickedOpt = progress.mcqAnswers[q.id];
              const hintOpen = Boolean(bankHints[q.id]);
              const numChecked = Boolean(bankNumChecked[q.id]);
              const schemeOpen =
                Boolean(bankSchemes[q.id]) ||
                (q.format === 'MCQ' && Boolean(pickedOpt)) ||
                (q.format === 'Numerical' && numChecked);

              return (
                <article
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-white p-6 space-y-5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                      <span className="font-mono font-semibold text-slate-900">
                        Q{String(idx + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Chapter {q.unit}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.sectionRef}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-700">
                        {FORMAT_LABELS[q.format]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{q.difficulty}</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => onToggleReviewFlag(q.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          isFlagged
                            ? 'border-amber-300 bg-amber-50 text-amber-900'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Flag className="h-3.5 w-3.5" />
                        <span>{isFlagged ? 'Flagged' : 'Flag'}</span>
                      </button>
                      <button
                        onClick={() => onToggleSolved(q.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          isSolved
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{isSolved ? 'Solved' : 'Mark Solved'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-[15px] font-medium leading-relaxed text-slate-900">
                      {q.prompt}
                    </p>
                    {q.promptLatex && (
                      <div className="rounded-lg bg-slate-50 px-4 py-3">
                        <MathTex latex={q.promptLatex} block />
                      </div>
                    )}
                  </div>

                  {q.format === 'MCQ' && q.options ? (
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {q.options.map((opt) => {
                        const isSelected = pickedOpt === opt.id;
                        const isCorrect = opt.id === q.correctOptionId;
                        let style =
                          'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50';
                        if (pickedOpt) {
                          if (isCorrect) {
                            style = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                          } else if (isSelected) {
                            style = 'border-red-400 bg-red-50 text-red-950';
                          }
                        }
                        return (
                          <button
                            key={opt.id}
                            onClick={() => onSelectMcq(q.id, opt.id)}
                            className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${style}`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="font-mono text-xs font-semibold uppercase text-slate-500">
                                {opt.id}
                              </span>
                              <div className="min-w-0">
                                {opt.latex ? <MathTex latex={opt.latex} /> : <span>{opt.text}</span>}
                              </div>
                            </div>
                            {pickedOpt && isCorrect && (
                              <span className="text-xs font-semibold text-emerald-700 shrink-0">
                                Correct
                              </span>
                            )}
                            {pickedOpt && isSelected && !isCorrect && (
                              <span className="text-xs font-semibold text-red-700 shrink-0">
                                Incorrect
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ) : q.format === 'Numerical' ? (
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={bankNumDrafts[q.id] ?? ''}
                        onChange={(e) =>
                          setBankNumDrafts((prev) => ({...prev, [q.id]: e.target.value}))
                        }
                        placeholder="Enter integer, negative, decimal, or fraction (e.g. -3/4)"
                        className="flex-1 rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none"
                      />
                      <button
                        onClick={() => {
                          const raw = bankNumDrafts[q.id] ?? '';
                          const res = isNumericalAnswerCorrect(
                            raw,
                            q.numericAnswer ?? 0,
                            q.numericTolerance ?? 0.005,
                          );
                          if (!res.validInput) return;
                          setBankNumChecked((prev) => ({...prev, [q.id]: true}));
                          onSubmitNumerical(q.id, raw, res.isCorrect);
                        }}
                        className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                      >
                        Check Answer
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <textarea
                        rows={2}
                        value={bankScratchpads[q.id] ?? ''}
                        onChange={(e) =>
                          setBankScratchpads((prev) => ({...prev, [q.id]: e.target.value}))
                        }
                        placeholder="Write your attempt before revealing the BISE model answer & marking points..."
                        className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => setBankHints((prev) => ({...prev, [q.id]: !prev[q.id]}))}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <HelpCircle className="h-3.5 w-3.5 text-sky-600" />
                      <span>{hintOpen ? 'Hide Hint' : 'Show Hint'}</span>
                    </button>

                    {(q.format === 'ShortQuestion' || q.format === 'LongQuestion') && (
                      <button
                        onClick={() =>
                          setBankSchemes((prev) => ({...prev, [q.id]: !prev[q.id]}))
                        }
                        className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                      >
                        {schemeOpen ? 'Hide Model Answer' : 'Reveal Model Answer & Marking Points'}
                      </button>
                    )}
                  </div>

                  {hintOpen && (
                    <div className="rounded-lg bg-sky-50/70 border border-sky-200/80 px-4 py-3 text-xs text-sky-950">
                      <span className="font-semibold">Hint: </span>
                      {q.hint}
                    </div>
                  )}

                  {schemeOpen && (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
                      <div className="text-xs font-semibold text-slate-900">
                        Step-by-Step Model Answer &amp; Marking Points
                      </div>
                      <div className="space-y-2.5">
                        {q.markingScheme.map((st, sIdx) => (
                          <div
                            key={sIdx}
                            className="rounded-lg bg-white border border-slate-200/70 p-3.5 space-y-1.5"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-slate-800">{st.stepLabel}</span>
                              <span className="font-mono font-semibold text-sky-700 tabular-nums">
                                {st.marks} {st.marks === 1 ? 'mark' : 'marks'}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600">{st.explanation}</p>
                            <MathTex latex={st.mathLatex} block />
                          </div>
                        ))}
                      </div>
                      <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <span className="text-xs font-semibold text-emerald-900">Final Answer</span>
                        <MathTex latex={q.finalAnswerLatex} />
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
