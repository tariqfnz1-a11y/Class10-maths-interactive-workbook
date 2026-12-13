import React, {useEffect, useState} from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  RotateCcw,
  Shuffle,
  Sliders,
} from 'lucide-react';
import {StudentProgressState, UnitId} from '../../types/mathApp';
import {CHAPTER_WORKBOOKS} from '../../data/chapters';
import {MathTex} from '../MathTex';
import {TopicDiagrams} from './TopicDiagrams';
import {Unit4GraphLab} from '../labs/Unit4GraphLab';
import {Unit5FractionLab} from '../labs/Unit5FractionLab';
import {Unit6VectorLab} from '../labs/Unit6VectorLab';

interface WorkbookSectionProps {
  activeUnit: UnitId;
  onChangeUnit: (unit: UnitId) => void;
  initialSubTab?: 'lessons' | 'lab';
  onConsumeSubTab?: () => void;
  progress: StudentProgressState;
  onToggleTopicComplete: (topicId: string) => void;
  onMarkExerciseSolved: (exerciseId: string, solved: boolean) => void;
  onOpenPracticeForUnit: (unit: UnitId) => void;
}

export const WorkbookSection: React.FC<WorkbookSectionProps> = ({
  activeUnit,
  onChangeUnit,
  initialSubTab = 'lessons',
  onConsumeSubTab,
  progress,
  onToggleTopicComplete,
  onMarkExerciseSolved,
  onOpenPracticeForUnit,
}) => {
  const [subTab, setSubTab] = useState<'lessons' | 'lab'>(initialSubTab);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const chapter = CHAPTER_WORKBOOKS[activeUnit];
  const [selectedTopicId, setSelectedTopicId] = useState<string>(chapter.topics[0].id);

  useEffect(() => {
    setSelectedTopicId(CHAPTER_WORKBOOKS[activeUnit].topics[0].id);
  }, [activeUnit]);

  const activeTopic =
    chapter.topics.find((t) => t.id === selectedTopicId) ?? chapter.topics[0];

  // Interactive states for Solved Examples (F)
  const [exampleHintsOpen, setExampleHintsOpen] = useState<Record<string, boolean>>({});
  const [exampleSolutionsOpen, setExampleSolutionsOpen] = useState<Record<string, boolean>>({});
  const [exampleStepCount, setExampleStepCount] = useState<Record<string, number>>({});

  // Interactive states for Concept Check (H)
  const [ccDraftChoice, setCcDraftChoice] = useState<Record<string, string>>({});
  const [ccChecked, setCcChecked] = useState<Record<string, boolean>>({});
  const [ccHintsOpen, setCcHintsOpen] = useState<Record<string, boolean>>({});

  // Interactive states for Interactive Practice Exercises (I)
  const [activeExerciseIdx, setActiveExerciseIdx] = useState<number>(0);
  const [exDraftChoice, setExDraftChoice] = useState<Record<string, string>>({});
  const [exChecked, setExChecked] = useState<Record<string, boolean>>({});
  const [exHintsOpen, setExHintsOpen] = useState<Record<string, boolean>>({});
  const [exSolutionOpen, setExSolutionOpen] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveExerciseIdx(0);
  }, [activeUnit]);

  const handleSubTabChange = (tab: 'lessons' | 'lab') => {
    setSubTab(tab);
    if (onConsumeSubTab) onConsumeSubTab();
  };

  // Topic & Chapter completion metrics
  const completedTopicsInChapter = chapter.topics.filter((t) =>
    progress.completedTopicIds.includes(t.id),
  ).length;
  const solvedExInChapter = chapter.interactiveExercises.filter((ex) =>
    progress.solvedExerciseIds.includes(ex.id),
  ).length;

  const totalChapterItems = chapter.topics.length + chapter.interactiveExercises.length;
  const completedChapterItems = completedTopicsInChapter + solvedExInChapter;
  const chapterPct = Math.round((completedChapterItems / totalChapterItems) * 100);
  const chapterStatusLabel =
    completedChapterItems === 0
      ? 'Not Started'
      : completedChapterItems === totalChapterItems
        ? 'Chapter Completed'
        : 'In Progress';

  const isTopicCompleted = progress.completedTopicIds.includes(activeTopic.id);

  // Random Exercise Picker
  const handlePickRandomExercise = () => {
    const count = chapter.interactiveExercises.length;
    if (count <= 1) return;
    let nextIdx = Math.floor(Math.random() * count);
    if (nextIdx === activeExerciseIdx) {
      nextIdx = (nextIdx + 1) % count;
    }
    setActiveExerciseIdx(nextIdx);
  };

  const currentExercise =
    chapter.interactiveExercises[activeExerciseIdx] ?? chapter.interactiveExercises[0];
  const exId = currentExercise.id;
  const exDraft = exDraftChoice[exId];
  const exIsChecked = Boolean(exChecked[exId]);
  const exIsCorrect = exDraft === currentExercise.correctOptionId;

  const ccId = activeTopic.conceptCheck.id;
  const ccDraft = ccDraftChoice[ccId];
  const ccIsChecked = Boolean(ccChecked[ccId]);
  const ccIsCorrect = ccDraft === activeTopic.conceptCheck.correctOptionId;

  return (
    <div className="space-y-8">
      {/* Chapter Header & Completion Status */}
      <section className="flex flex-col gap-6 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Chapter {chapter.unit}</span>
            <span aria-hidden="true">·</span>
            <span>{chapter.retainedScopeSummary}</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Chapter {chapter.unit}: {chapter.chapterTitle}
          </h1>
          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs tabular-nums">
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                chapterStatusLabel === 'Chapter Completed'
                  ? 'text-emerald-700'
                  : chapterStatusLabel === 'In Progress'
                    ? 'text-sky-700'
                    : 'text-slate-600'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Status: {chapterStatusLabel}</span>
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-slate-600">
              Topics: <strong className="text-slate-900">{completedTopicsInChapter}</strong>/
              {chapter.topics.length}
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-slate-600">
              Exercises: <strong className="text-slate-900">{solvedExInChapter}</strong>/
              {chapter.interactiveExercises.length} ({chapterPct}%)
            </span>
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 lg:items-end shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Select chapter"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              {([4, 5, 6] as UnitId[]).map((u) => (
                <button
                  key={u}
                  role="tab"
                  aria-selected={activeUnit === u}
                  onClick={() => onChangeUnit(u)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeUnit === u
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Chapter {u}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                onClick={() => handleSubTabChange('lessons')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  subTab === 'lessons'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Workbook</span>
              </button>
              <button
                onClick={() => handleSubTabChange('lab')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  subTab === 'lab'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sliders className="h-3.5 w-3.5 text-sky-600" />
                <span>Visual Lab</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {subTab === 'lab' ? (
        <div className="space-y-6">
          {activeUnit === 4 && <Unit4GraphLab />}
          {activeUnit === 5 && <Unit5FractionLab />}
          {activeUnit === 6 && <Unit6VectorLab />}
        </div>
      ) : (
        <div className="space-y-10">
          {/* A. Chapter Introduction & B. Learning Objectives */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <div className="text-xs font-semibold text-sky-700">A. Chapter Introduction</div>
              <p className="text-sm leading-relaxed text-slate-700">{chapter.introduction}</p>
              <div className="pt-2 border-t border-slate-100 text-xs text-slate-500">
                <span className="font-semibold text-red-700">ALP Guardrail: </span>
                {chapter.excludedGuardrailNote}
              </div>
            </div>

            <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <div className="text-xs font-semibold text-sky-700">B. Learning Objectives</div>
              <ul className="space-y-2 text-sm text-slate-700">
                {chapter.learningObjectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-semibold text-slate-400 pt-0.5 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span className="leading-relaxed">{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Topic Selector Tabs with Topic Completion Indicators */}
          <section className="space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Topics in Chapter {chapter.unit}
              </h2>
              <button
                onClick={() => handleSubTabChange('lab')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 self-start sm:self-auto cursor-pointer"
              >
                <span>Open Interactive Chapter {chapter.unit} Graph / Math Lab</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {chapter.topics.map((topic, idx) => {
                const active = topic.id === activeTopic.id;
                const done = progress.completedTopicIds.includes(topic.id);
                return (
                  <button
                    key={topic.id}
                    onClick={() => setSelectedTopicId(topic.id)}
                    className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'border-sky-600 bg-sky-50 text-sky-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="font-mono text-xs tabular-nums text-slate-500">
                      0{idx + 1}.
                    </span>
                    <span>{topic.title}</span>
                    {done && (
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-600 shrink-0"
                        aria-label="Topic completed"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Active Topic Content: Sections C, D, E, F, G, H */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-8 space-y-8">
              {/* C. Topic-wise Explanation + D. Important Definitions + E. Rules & Formulas */}
              <article className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-slate-100 pb-5">
                  <div className="space-y-1">
                    <div className="text-xs text-slate-500">
                      {activeTopic.sectionRef} · {activeTopic.exerciseAlignment}
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900">{activeTopic.title}</h3>
                  </div>

                  <button
                    onClick={() => onToggleTopicComplete(activeTopic.id)}
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isTopicCompleted
                        ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{isTopicCompleted ? 'Topic Completed' : 'Mark Topic Complete'}</span>
                  </button>
                </div>

                {/* C. Explanation */}
                <div className="space-y-4">
                  <div className="text-xs font-semibold text-sky-700">C. Concept Explanation</div>
                  <p className="text-[15px] leading-relaxed text-slate-700">
                    {activeTopic.explanation}
                  </p>

                  <div className="rounded-lg bg-sky-50/70 border border-sky-200/80 p-4 space-y-1">
                    <div className="text-xs font-semibold text-sky-900">
                      Why This Method Is Used
                    </div>
                    <p className="text-sm text-sky-950/90 leading-relaxed">
                      {activeTopic.whyMethodMatters}
                    </p>
                  </div>

                  {activeTopic.diagramType && <TopicDiagrams type={activeTopic.diagramType} />}
                </div>

                {/* D. Important Definitions */}
                <div className="space-y-3 border-t border-slate-100 pt-5">
                  <div className="text-xs font-semibold text-sky-700">D. Important Definitions</div>
                  <div className="divide-y divide-slate-100">
                    {activeTopic.definitions.map((def) => (
                      <div key={def.term} className="py-3.5 space-y-2">
                        <h4 className="text-sm font-semibold text-slate-900">{def.term}</h4>
                        <p className="text-sm text-slate-600 leading-relaxed">{def.explanation}</p>
                        {def.formulaLatex && (
                          <div className="rounded-lg bg-slate-50 px-4 py-2.5">
                            <MathTex latex={def.formulaLatex} block />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* E. Rules and Formulas */}
                <div className="space-y-3 border-t border-slate-100 pt-5">
                  <div className="text-xs font-semibold text-sky-700">E. Rules and Formulas</div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {activeTopic.rulesAndFormulas.map((rule) => (
                      <div
                        key={rule.title}
                        className="rounded-lg border border-slate-200/80 bg-slate-50 p-4 space-y-2"
                      >
                        <div className="text-xs font-semibold text-slate-900">{rule.title}</div>
                        <MathTex latex={rule.latex} block />
                        <p className="text-xs text-slate-600 leading-relaxed">{rule.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </article>

              {/* F. Step-by-Step Solved Examples */}
              <section className="space-y-4">
                <div className="text-xs font-semibold text-sky-700">
                  F. Step-by-Step Solved Examples (Hints &amp; Show/Hide Solutions)
                </div>

                {activeTopic.solvedExamples.map((ex) => {
                  const hintOpen = Boolean(exampleHintsOpen[ex.id]);
                  const solOpen = Boolean(exampleSolutionsOpen[ex.id]);
                  const shownSteps = exampleStepCount[ex.id] ?? 1;

                  return (
                    <div
                      key={ex.id}
                      className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b border-slate-100 pb-4">
                        <div className="space-y-1.5">
                          <h4 className="text-base font-bold text-slate-900">{ex.title}</h4>
                          <p className="text-sm text-slate-700">{ex.problemText}</p>
                          {ex.problemLatex && <MathTex latex={ex.problemLatex} block />}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            onClick={() =>
                              setExampleHintsOpen((prev) => ({...prev, [ex.id]: !prev[ex.id]}))
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            <HelpCircle className="h-3.5 w-3.5 text-sky-600" />
                            <span>{hintOpen ? 'Hide Hint' : 'Reveal Hint'}</span>
                          </button>
                          <button
                            onClick={() =>
                              setExampleSolutionsOpen((prev) => ({...prev, [ex.id]: !prev[ex.id]}))
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                          >
                            {solOpen ? (
                              <>
                                <EyeOff className="h-3.5 w-3.5" />
                                <span>Hide Solution</span>
                              </>
                            ) : (
                              <>
                                <Eye className="h-3.5 w-3.5" />
                                <span>Show Solution</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {hintOpen && (
                        <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-3.5 text-xs text-sky-950">
                          <span className="font-semibold">Hint: </span>
                          {ex.hint}
                        </div>
                      )}

                      {solOpen && (
                        <div className="space-y-4">
                          <div className="text-xs text-slate-600">
                            <span className="font-semibold text-slate-800">Why this method: </span>
                            {ex.whyMethod}
                          </div>

                          <div className="space-y-3">
                            {ex.steps.slice(0, shownSteps).map((step) => (
                              <div key={step.label} className="rounded-lg bg-slate-50 p-4 space-y-1.5">
                                <div className="text-xs font-semibold text-slate-800">
                                  {step.label}
                                </div>
                                <p className="text-sm text-slate-600">{step.explanation}</p>
                                <MathTex latex={step.mathLatex} block />
                              </div>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              {shownSteps < ex.steps.length ? (
                                <>
                                  <button
                                    onClick={() =>
                                      setExampleStepCount((prev) => ({
                                        ...prev,
                                        [ex.id]: Math.min(shownSteps + 1, ex.steps.length),
                                      }))
                                    }
                                    className="rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
                                  >
                                    Next Step ({shownSteps}/{ex.steps.length})
                                  </button>
                                  <button
                                    onClick={() =>
                                      setExampleStepCount((prev) => ({
                                        ...prev,
                                        [ex.id]: ex.steps.length,
                                      }))
                                    }
                                    className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                                  >
                                    Reveal All Steps
                                  </button>
                                </>
                              ) : (
                                <button
                                  onClick={() =>
                                    setExampleStepCount((prev) => ({...prev, [ex.id]: 1}))
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <RotateCcw className="h-3.5 w-3.5" />
                                  <span>Reset Steps</span>
                                </button>
                              )}
                            </div>

                            {shownSteps >= ex.steps.length && (
                              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 flex items-center gap-3">
                                <span className="text-xs font-semibold text-emerald-900">
                                  Final Answer:
                                </span>
                                <MathTex latex={ex.finalAnswerLatex} />
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>

              {/* G. Common Mistakes */}
              <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-800">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <span>G. Common Student Mistakes to Avoid</span>
                </div>

                <div className="space-y-4">
                  {activeTopic.commonMistakes.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-slate-200/80 bg-slate-50 p-4 space-y-3"
                    >
                      <div className="text-sm font-semibold text-slate-900">{item.mistake}</div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                        {item.wrongLatex && (
                          <div className="rounded-md border border-red-200 bg-red-50/70 p-3 space-y-1">
                            <div className="font-semibold text-red-800">Avoid This</div>
                            <MathTex latex={item.wrongLatex} block />
                          </div>
                        )}
                        <div className="rounded-md border border-emerald-200 bg-emerald-50/70 p-3 space-y-1">
                          <div className="font-semibold text-emerald-900">Correct Approach</div>
                          <p className="text-emerald-950 leading-relaxed">{item.correction}</p>
                          {item.rightLatex && <MathTex latex={item.rightLatex} block />}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Right Sticky Column: H. Concept-Check Question */}
            <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-6">
              <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
                <div className="space-y-1 border-b border-slate-100 pb-4">
                  <div className="text-xs font-semibold text-sky-700">
                    H. Concept-Check Question
                  </div>
                  <h4 className="text-base font-bold text-slate-900">Verify Your Understanding</h4>
                </div>

                <div className="space-y-3">
                  <p className="text-sm text-slate-800 leading-relaxed">
                    {activeTopic.conceptCheck.prompt}
                  </p>
                  {activeTopic.conceptCheck.promptLatex && (
                    <div className="rounded-lg bg-slate-50 p-3">
                      <MathTex latex={activeTopic.conceptCheck.promptLatex} block />
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  {activeTopic.conceptCheck.options.map((opt) => {
                    const picked = ccDraft === opt.id;
                    const isCorrectOpt = opt.id === activeTopic.conceptCheck.correctOptionId;
                    let style =
                      'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50';
                    if (ccIsChecked) {
                      if (isCorrectOpt) {
                        style = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                      } else if (picked && !isCorrectOpt) {
                        style = 'border-red-400 bg-red-50 text-red-950';
                      }
                    } else if (picked) {
                      style = 'border-sky-600 bg-sky-50 text-sky-950';
                    }

                    return (
                      <button
                        key={opt.id}
                        disabled={ccIsChecked}
                        onClick={() => setCcDraftChoice((prev) => ({...prev, [ccId]: opt.id}))}
                        className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${style}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono text-xs font-semibold uppercase text-slate-500">
                            {opt.id}
                          </span>
                          <div className="min-w-0">
                            {opt.latex ? <MathTex latex={opt.latex} /> : <span>{opt.label}</span>}
                          </div>
                        </div>
                        {ccIsChecked && isCorrectOpt && (
                          <span className="text-xs font-semibold text-emerald-700 shrink-0">
                            Correct
                          </span>
                        )}
                        {ccIsChecked && picked && !isCorrectOpt && (
                          <span className="text-xs font-semibold text-red-700 shrink-0">
                            Incorrect
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setCcHintsOpen((prev) => ({...prev, [ccId]: !prev[ccId]}))}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <HelpCircle className="h-3.5 w-3.5 text-sky-600" />
                    <span>{ccHintsOpen[ccId] ? 'Hide Hint' : 'Reveal Hint'}</span>
                  </button>

                  {!ccIsChecked ? (
                    <button
                      disabled={!ccDraft}
                      onClick={() => setCcChecked((prev) => ({...prev, [ccId]: true}))}
                      className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white disabled:opacity-40 hover:bg-slate-800 cursor-pointer"
                    >
                      Check Answer
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setCcChecked((prev) => ({...prev, [ccId]: false}));
                        setCcDraftChoice((prev) => {
                          const next = {...prev};
                          delete next[ccId];
                          return next;
                        });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Try Again</span>
                    </button>
                  )}
                </div>

                {ccHintsOpen[ccId] && (
                  <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-3 text-xs text-sky-950">
                    <span className="font-semibold">Hint: </span>
                    {activeTopic.conceptCheck.hint}
                  </div>
                )}

                {ccIsChecked && (
                  <div
                    className={`rounded-lg border p-3.5 text-xs leading-relaxed ${
                      ccIsCorrect
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-amber-200 bg-amber-50 text-amber-950'
                    }`}
                  >
                    <div className="font-semibold mb-1">
                      {ccIsCorrect ? 'Well Done!' : 'Let’s Review'}
                    </div>
                    <p>{activeTopic.conceptCheck.explanation}</p>
                  </div>
                )}
              </div>
            </aside>
          </div>

          {/* I. Interactive Practice Exercises */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="text-xs font-semibold text-sky-700">
                  I. Interactive Practice Exercises · Chapter {chapter.unit}
                </div>
                <h2 className="text-xl font-bold text-slate-900">
                  Practice, Check Answers &amp; Draw Random Questions
                </h2>
              </div>

              <button
                onClick={handlePickRandomExercise}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 transition-colors self-start sm:self-auto shrink-0 cursor-pointer"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>Random Practice Question</span>
              </button>
            </div>

            {/* Exercise Selector Pills -> Clean Segmented Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              {chapter.interactiveExercises.map((ex, idx) => {
                const active = idx === activeExerciseIdx;
                const solved = progress.solvedExerciseIds.includes(ex.id);
                return (
                  <button
                    key={ex.id}
                    onClick={() => setActiveExerciseIdx(idx)}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-sky-600 bg-sky-50 text-sky-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="font-mono tabular-nums">Ex {idx + 1}</span>
                    {solved && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                  </button>
                );
              })}
            </div>

            {/* Active Interactive Exercise Card */}
            <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  Exercise {activeExerciseIdx + 1} of {chapter.interactiveExercises.length} ·{' '}
                  {currentExercise.sectionRef} · {currentExercise.exerciseAlignment} ·{' '}
                  {currentExercise.difficulty}
                </span>
                {progress.solvedExerciseIds.includes(exId) && (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Solved</span>
                  </span>
                )}
              </div>

              <div className="space-y-3">
                <p className="text-base font-medium text-slate-900">{currentExercise.prompt}</p>
                {currentExercise.promptLatex && (
                  <div className="rounded-lg bg-white border border-slate-200/80 p-4">
                    <MathTex latex={currentExercise.promptLatex} block />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {currentExercise.options.map((opt) => {
                  const picked = exDraft === opt.id;
                  const isCorrectOpt = opt.id === currentExercise.correctOptionId;
                  let style =
                    'border-slate-200 bg-white text-slate-800 hover:border-slate-300';
                  if (exIsChecked) {
                    if (isCorrectOpt) {
                      style = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                    } else if (picked && !isCorrectOpt) {
                      style = 'border-red-400 bg-red-50 text-red-950';
                    }
                  } else if (picked) {
                    style = 'border-sky-600 bg-sky-50 text-sky-950';
                  }

                  return (
                    <button
                      key={opt.id}
                      disabled={exIsChecked}
                      onClick={() => setExDraftChoice((prev) => ({...prev, [exId]: opt.id}))}
                      className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${style}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-xs font-semibold uppercase text-slate-500">
                          {opt.id}
                        </span>
                        <div className="min-w-0">
                          {opt.latex ? <MathTex latex={opt.latex} /> : <span>{opt.label}</span>}
                        </div>
                      </div>
                      {exIsChecked && isCorrectOpt && (
                        <span className="text-xs font-semibold text-emerald-700 shrink-0">
                          Correct
                        </span>
                      )}
                      {exIsChecked && picked && !isCorrectOpt && (
                        <span className="text-xs font-semibold text-red-700 shrink-0">
                          Incorrect
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={() => setExHintsOpen((prev) => ({...prev, [exId]: !prev[exId]}))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-sky-600" />
                  <span>{exHintsOpen[exId] ? 'Hide Hint' : 'Reveal Hint'}</span>
                </button>

                {!exIsChecked ? (
                  <button
                    disabled={!exDraft}
                    onClick={() => {
                      setExChecked((prev) => ({...prev, [exId]: true}));
                      if (exDraft === currentExercise.correctOptionId) {
                        onMarkExerciseSolved(exId, true);
                      }
                    }}
                    className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white disabled:opacity-40 hover:bg-slate-800 cursor-pointer"
                  >
                    Check Answer
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setExChecked((prev) => ({...prev, [exId]: false}));
                      setExDraftChoice((prev) => {
                        const next = {...prev};
                        delete next[exId];
                        return next;
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Try Again</span>
                  </button>
                )}

                <button
                  onClick={() => setExSolutionOpen((prev) => ({...prev, [exId]: !prev[exId]}))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {exSolutionOpen[exId] ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Hide Solution</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>Show Solution</span>
                    </>
                  )}
                </button>
              </div>

              {exHintsOpen[exId] && (
                <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-3.5 text-xs text-sky-950">
                  <span className="font-semibold">Hint: </span>
                  {currentExercise.hint}
                </div>
              )}

              {exIsChecked && (
                <div
                  className={`rounded-lg border p-3.5 text-xs ${
                    exIsCorrect
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-amber-200 bg-amber-50 text-amber-950'
                  }`}
                >
                  {exIsCorrect
                    ? 'Correct! This exercise is now recorded as solved in your Chapter progress.'
                    : 'Not quite. Review the hint or click Try Again, or inspect the step-by-step solution.'}
                </div>
              )}

              {exSolutionOpen[exId] && (
                <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
                  <div className="text-xs font-semibold text-slate-900">
                    Step-by-Step Worked Solution
                  </div>
                  {currentExercise.solutionSteps.map((st) => (
                    <div key={st.label} className="rounded-lg bg-slate-50 p-3.5 space-y-1">
                      <div className="text-xs font-semibold text-slate-800">{st.label}</div>
                      <p className="text-xs text-slate-600">{st.explanation}</p>
                      <MathTex latex={st.mathLatex} block />
                    </div>
                  ))}
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-xs font-semibold text-emerald-900">Final Answer</span>
                    <MathTex latex={currentExercise.finalAnswerLatex} />
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* J. Chapter Revision Summary */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="text-xs font-semibold text-sky-700">J. Chapter Revision Summary</div>
                <h2 className="text-xl font-bold text-slate-900">
                  Chapter {chapter.unit} Key Takeaways &amp; Completion
                </h2>
              </div>
              <button
                onClick={() => onOpenPracticeForUnit(activeUnit)}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors self-start sm:self-auto cursor-pointer"
              >
                <span>Take Chapter {chapter.unit} Board Practice</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-slate-900">Core Takeaways</h3>
                <ul className="space-y-2 text-sm text-slate-700">
                  {chapter.revisionSummary.keyTakeaways.map((tk, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{tk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-slate-900">BISE 2027 Revision Checklist</h3>
                <ul className="space-y-2 text-sm text-slate-700">
                  {chapter.revisionSummary.examChecklist.map((chk, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-mono text-xs font-semibold text-sky-700 pt-0.5">
                        0{idx + 1}.
                      </span>
                      <span>{chk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">
                  Chapter {chapter.unit} Overall Progress ({chapterStatusLabel})
                </span>
                <span className="font-mono font-semibold text-sky-700 tabular-nums">
                  {chapterPct}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div className="h-full bg-sky-600 transition-all" style={{width: `${chapterPct}%`}} />
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
