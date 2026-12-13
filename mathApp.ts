export type UnitId = 4 | 5 | 6;

export type AppView =
  | 'home'
  | 'workbook'
  | 'practice'
  | 'exam'
  | 'results'
  | 'progress'
  | 'formulas'
  | 'syllabus';

export type QuestionFormat = 'MCQ' | 'Numerical' | 'ShortQuestion' | 'LongQuestion';

export type DifficultyLevel = 'Easy' | 'Medium' | 'Board Standard';

export interface AlpSyllabusItem {
  id: string;
  unit: UnitId;
  category: 'Section' | 'Exercise' | 'Review Exercise' | 'Examples';
  reference: string;
  title: string;
  pages?: string;
  status: 'retained' | 'excluded';
  note: string;
}

export interface UnitOverview {
  unit: UnitId;
  title: string;
  shortTitle: string;
  retainedSectionsSummary: string;
  retainedExercisesSummary: string;
  retainedReviewSummary: string;
  excludedSummary: string;
  biseFocusNote: string;
}

export interface FormulaEntry {
  id: string;
  unit: UnitId;
  sectionRef: string;
  title: string;
  latex: string;
  description: string;
  examNote: string;
}

export interface WorkedStep {
  label: string;
  explanation: string;
  mathLatex: string;
}

export interface WorkedExample {
  id: string;
  title: string;
  problemText: string;
  problemLatex?: string;
  hint: string;
  whyMethod: string;
  steps: WorkedStep[];
  finalAnswerLatex: string;
}

export interface ConceptCheckQuestion {
  id: string;
  prompt: string;
  promptLatex?: string;
  hint: string;
  options: {
    id: string;
    label: string;
    latex?: string;
  }[];
  correctOptionId: string;
  explanation: string;
}

export interface InteractivePracticeItem {
  id: string;
  sectionRef: string;
  exerciseAlignment: string;
  difficulty: DifficultyLevel;
  prompt: string;
  promptLatex?: string;
  hint: string;
  options: {
    id: string;
    label: string;
    latex?: string;
  }[];
  correctOptionId: string;
  solutionSteps: WorkedStep[];
  finalAnswerLatex: string;
}

export interface ChapterTopic {
  id: string;
  sectionRef: string;
  exerciseAlignment: string;
  title: string;
  diagramType?:
    | 'mapping_vlt'
    | 'inverse_reflection'
    | 'fraction_lcd'
    | 'biquadratic_flow'
    | 'position_displacement'
    | 'vector_add_unit';
  explanation: string;
  whyMethodMatters: string;
  definitions: {
    term: string;
    explanation: string;
    formulaLatex?: string;
  }[];
  rulesAndFormulas: {
    title: string;
    latex: string;
    note: string;
  }[];
  solvedExamples: WorkedExample[];
  commonMistakes: {
    mistake: string;
    wrongLatex?: string;
    correction: string;
    rightLatex?: string;
  }[];
  conceptCheck: ConceptCheckQuestion;
}

export interface ChapterWorkbook {
  unit: UnitId;
  chapterTitle: string;
  retainedScopeSummary: string;
  excludedGuardrailNote: string;
  introduction: string;
  learningObjectives: string[];
  topics: ChapterTopic[];
  interactiveExercises: InteractivePracticeItem[];
  revisionSummary: {
    keyTakeaways: string[];
    examChecklist: string[];
  };
}

export interface MarkingStep {
  stepLabel: string;
  marks: number;
  explanation: string;
  mathLatex: string;
}

export interface PracticeQuestion {
  id: string;
  unit: UnitId;
  sectionRef: string;
  exerciseAlignment: string;
  format: QuestionFormat;
  marks: 1 | 2 | 4;
  difficulty: DifficultyLevel;
  prompt: string;
  promptLatex?: string;
  options?: {
    id: string;
    text: string;
    latex?: string;
  }[];
  correctOptionId?: string;
  numericAnswer?: number;
  numericTolerance?: number;
  numericDisplay?: string;
  hint: string;
  markingScheme: MarkingStep[];
  finalAnswerLatex: string;
}

export interface WeakTopicSummary {
  unit: UnitId;
  sectionRef: string;
  correctOrEarned: number;
  total: number;
  percentage: number;
}

export type MockExamMode = 'chapter_wise' | 'combined' | 'full_session';

export interface StudentExamDetails {
  studentName: string;
  classSection: string;
  rollNumber: string;
  examDate: string;
}

export interface ExamBlueprintConfig {
  mode: MockExamMode;
  chapter: UnitId | 'all';
  sectionACount: number;
  sectionAMarksEach: number;
  sectionBCount: number;
  sectionBMarksEach: number;
  sectionCCount: number;
  sectionCMarksEach: number;
  durationMinutes: number;
  randomize: boolean;
}

export interface ExamAttemptSummary {
  id: string;
  completedAt: string;
  modeLabel: string;
  chapterLabel?: string;
  assessmentMode?: 'practice' | 'exam';
  studentDetails?: StudentExamDetails;
  totalMarks: number;
  earnedMarks: number;
  autoEarnedMarks?: number;
  autoTotalMarks?: number;
  writtenEarnedMarks?: number;
  writtenTotalMarks?: number;
  correctCount?: number;
  incorrectCount?: number;
  autoGradedCount?: number;
  weakTopics?: WeakTopicSummary[];
  unitBreakdown: Record<UnitId, {earned: number; total: number}>;
  durationSeconds: number;
  questionCount: number;
}

export interface StudentProgressState {
  masteredModuleIds: string[];
  completedTopicIds: string[];
  solvedExerciseIds: string[];
  solvedQuestionIds: string[];
  reviewFlagQuestionIds: string[];
  mcqAnswers: Record<string, string>;
  numericalAnswers?: Record<string, string>;
  examHistory: ExamAttemptSummary[];
}

export interface ActiveExamSession {
  sessionId: string;
  preset: 'drill20' | 'full35' | 'custom' | MockExamMode;
  modeLabel: string;
  chapterScope: 'all' | UnitId;
  assessmentMode: 'practice' | 'exam';
  studentDetails?: StudentExamDetails;
  blueprintConfig?: ExamBlueprintConfig;
  questions: PracticeQuestion[];
  optionOrderMap: Record<string, string[]>;
  mcqChoices: Record<string, string>;
  numericalInputs: Record<string, string>;
  writtenNotes: Record<string, string>;
  writtenAttempted: Record<string, boolean>;
  stepCredits: Record<string, boolean>;
  durationSeconds: number;
}
