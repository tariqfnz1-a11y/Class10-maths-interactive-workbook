import {
  ActiveExamSession,
  DifficultyLevel,
  ExamBlueprintConfig,
  PracticeQuestion,
  QuestionFormat,
  UnitId,
  WeakTopicSummary,
} from '../types/mathApp';
import {isNumericalAnswerCorrect} from './numberParser';

export interface AssessmentConfig {
  chapter: 'all' | UnitId;
  difficulty: 'all' | DifficultyLevel;
  formats: QuestionFormat[];
  questionCount: number | 'all';
  randomize: boolean;
  mode: 'practice' | 'exam';
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function getQuestionSection(q: PracticeQuestion): 'A' | 'B' | 'C' {
  if (q.format === 'MCQ') return 'A';
  if (q.format === 'LongQuestion') return 'C';
  return 'B';
}

function scaleQuestionMarks(q: PracticeQuestion, targetMarks: number): PracticeQuestion {
  if (targetMarks === q.marks || q.markingScheme.length === 0) {
    return targetMarks === q.marks ? q : {...q, marks: targetMarks as 1 | 2 | 4};
  }
  const baseTotal = q.markingScheme.reduce((sum, st) => sum + st.marks, 0) || q.marks;
  const scaledScheme = q.markingScheme.map((st, idx) => {
    if (idx < q.markingScheme.length - 1) {
      const proportional = Number(((st.marks / baseTotal) * targetMarks).toFixed(2));
      return {...st, marks: proportional};
    }
    const priorSum = q.markingScheme
      .slice(0, -1)
      .reduce((acc, s) => acc + Number(((s.marks / baseTotal) * targetMarks).toFixed(2)), 0);
    return {...st, marks: Number(Math.max(0, targetMarks - priorSum).toFixed(2))};
  });
  return {
    ...q,
    marks: targetMarks as 1 | 2 | 4,
    markingScheme: scaledScheme,
  };
}

function drawBalancedPool(
  pool: PracticeQuestion[],
  count: number,
  chapter: UnitId | 'all',
  randomize: boolean,
): PracticeQuestion[] {
  if (count <= 0 || pool.length === 0) return [];
  if (chapter !== 'all') {
    const ordered = randomize ? shuffleArray(pool) : pool;
    return ordered.slice(0, count);
  }
  const byUnit: Record<UnitId, PracticeQuestion[]> = {
    4: randomize ? shuffleArray(pool.filter((q) => q.unit === 4)) : pool.filter((q) => q.unit === 4),
    5: randomize ? shuffleArray(pool.filter((q) => q.unit === 5)) : pool.filter((q) => q.unit === 5),
    6: randomize ? shuffleArray(pool.filter((q) => q.unit === 6)) : pool.filter((q) => q.unit === 6),
  };
  const picked: PracticeQuestion[] = [];
  const usedIds = new Set<string>();
  const units: UnitId[] = [4, 5, 6];
  let round = 0;
  while (picked.length < count) {
    let addedInRound = false;
    for (const u of units) {
      if (picked.length >= count) break;
      const candidate = byUnit[u][round];
      if (candidate && !usedIds.has(candidate.id)) {
        picked.push(candidate);
        usedIds.add(candidate.id);
        addedInRound = true;
      }
    }
    if (!addedInRound) break;
    round += 1;
  }
  return picked;
}

export function buildBlueprintPaper(
  questionBank: PracticeQuestion[],
  config: ExamBlueprintConfig,
): {questions: PracticeQuestion[]; optionOrderMap: Record<string, string[]>} {
  const unitPool =
    config.chapter === 'all'
      ? questionBank
      : questionBank.filter((q) => q.unit === config.chapter);

  const secAPool = unitPool.filter((q) => q.format === 'MCQ');
  const secBPoolNum = unitPool.filter((q) => q.format === 'Numerical');
  const secBPoolShort = unitPool.filter((q) => q.format === 'ShortQuestion');
  const secCPool = unitPool.filter((q) => q.format === 'LongQuestion');

  const secA = drawBalancedPool(secAPool, config.sectionACount, config.chapter, config.randomize).map(
    (q) => scaleQuestionMarks(q, config.sectionAMarksEach),
  );

  // Section B mixes Numerical (auto-gradable) and ShortQuestion (written rubric) cleanly
  const targetNum = Math.min(secBPoolNum.length, Math.floor(config.sectionBCount / 2));
  const pickedNum = drawBalancedPool(secBPoolNum, targetNum, config.chapter, config.randomize);
  const remainingB = config.sectionBCount - pickedNum.length;
  const pickedShort = drawBalancedPool(secBPoolShort, remainingB, config.chapter, config.randomize);
  let secBRaw = [...pickedNum, ...pickedShort];
  if (secBRaw.length < config.sectionBCount) {
    const usedIds = new Set(secBRaw.map((q) => q.id));
    const extras = drawBalancedPool(
      secBPoolNum.filter((q) => !usedIds.has(q.id)),
      config.sectionBCount - secBRaw.length,
      config.chapter,
      config.randomize,
    );
    secBRaw = [...secBRaw, ...extras];
  }
  const secB = (config.randomize ? shuffleArray(secBRaw) : secBRaw).map((q) =>
    scaleQuestionMarks(q, config.sectionBMarksEach),
  );

  const secC = drawBalancedPool(secCPool, config.sectionCCount, config.chapter, config.randomize).map(
    (q) => scaleQuestionMarks(q, config.sectionCMarksEach),
  );

  const questions = [...secA, ...secB, ...secC];
  const optionOrderMap = buildOptionOrderMap(questions, config.randomize);
  return {questions, optionOrderMap};
}

export function buildCustomAssessment(
  questionBank: PracticeQuestion[],
  config: AssessmentConfig,
): {questions: PracticeQuestion[]; optionOrderMap: Record<string, string[]>} {
  const pool = questionBank.filter((q) => {
    const matchUnit = config.chapter === 'all' || q.unit === config.chapter;
    const matchDiff = config.difficulty === 'all' || q.difficulty === config.difficulty;
    const matchFmt = config.formats.length === 0 || config.formats.includes(q.format);
    return matchUnit && matchDiff && matchFmt;
  });

  const orderedPool = config.randomize ? shuffleArray(pool) : pool;
  const selected =
    config.questionCount === 'all' ? orderedPool : orderedPool.slice(0, config.questionCount);

  const optionOrderMap = buildOptionOrderMap(selected, config.randomize);
  return {questions: selected, optionOrderMap};
}

export function buildOptionOrderMap(
  questions: PracticeQuestion[],
  randomize: boolean,
): Record<string, string[]> {
  const map: Record<string, string[]> = {};
  questions.forEach((q) => {
    if (q.format === 'MCQ' && q.options) {
      const ids = q.options.map((o) => o.id);
      map[q.id] = randomize ? shuffleArray(ids) : ids;
    }
  });
  return map;
}

export function getOrderedOptions(
  question: PracticeQuestion,
  optionOrderMap?: Record<string, string[]>,
) {
  if (!question.options) return [];
  const order = optionOrderMap?.[question.id];
  if (!order || order.length !== question.options.length) return question.options;
  const byId = new Map(question.options.map((o) => [o.id, o]));
  return order.map((id) => byId.get(id)).filter((o): o is NonNullable<typeof o> => Boolean(o));
}

export interface QuestionOutcome {
  question: PracticeQuestion;
  section: 'A' | 'B' | 'C';
  kind: 'auto' | 'self';
  attempted: boolean;
  isCorrectAuto?: boolean;
  earnedMarks: number;
  maxMarks: number;
}

export interface FullAssessmentReport {
  totalQuestions: number;
  autoGradedCount: number;
  correctCount: number;
  incorrectCount: number;
  unansweredAutoCount: number;
  mcqTotalCount: number;
  mcqCorrectCount: number;
  mcqIncorrectCount: number;
  numericalTotalCount: number;
  numericalCorrectCount: number;
  numericalIncorrectCount: number;
  autoEarnedMarks: number;
  autoTotalMarks: number;
  autoPercentage: number;
  selfAssessedCount: number;
  selfAssessedAttemptedCount: number;
  writtenEarnedMarks: number;
  writtenTotalMarks: number;
  writtenPercentage: number;
  totalMarks: number;
  earnedMarks: number;
  percentage: number;
  unitBreakdown: Record<UnitId, {earned: number; total: number}>;
  weakTopics: WeakTopicSummary[];
  incorrectAutoQuestions: PracticeQuestion[];
  outcomes: QuestionOutcome[];
}

export function evaluateAssessmentSession(session: ActiveExamSession): FullAssessmentReport {
  const unitBreakdown: Record<UnitId, {earned: number; total: number}> = {
    4: {earned: 0, total: 0},
    5: {earned: 0, total: 0},
    6: {earned: 0, total: 0},
  };

  const topicMap = new Map<
    string,
    {unit: UnitId; sectionRef: string; earned: number; total: number}
  >();

  let totalMarks = 0;
  let earnedMarks = 0;
  let autoGradedCount = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredAutoCount = 0;
  let mcqTotalCount = 0;
  let mcqCorrectCount = 0;
  let mcqIncorrectCount = 0;
  let numericalTotalCount = 0;
  let numericalCorrectCount = 0;
  let numericalIncorrectCount = 0;
  let autoEarnedMarks = 0;
  let autoTotalMarks = 0;
  let selfAssessedCount = 0;
  let selfAssessedAttemptedCount = 0;
  let writtenEarnedMarks = 0;
  let writtenTotalMarks = 0;
  const incorrectAutoQuestions: PracticeQuestion[] = [];
  const outcomes: QuestionOutcome[] = [];

  session.questions.forEach((q) => {
    const section = getQuestionSection(q);
    totalMarks += q.marks;
    unitBreakdown[q.unit].total += q.marks;

    const topicKey = `${q.unit}::${q.sectionRef}`;
    const existingTopic = topicMap.get(topicKey) ?? {
      unit: q.unit,
      sectionRef: q.sectionRef,
      earned: 0,
      total: 0,
    };
    existingTopic.total += q.marks;

    if (q.format === 'MCQ') {
      autoGradedCount += 1;
      mcqTotalCount += 1;
      autoTotalMarks += q.marks;

      const picked = session.mcqChoices[q.id];
      const attempted = Boolean(picked);
      const isCorrect = picked === q.correctOptionId;
      if (!attempted) {
        unansweredAutoCount += 1;
        incorrectCount += 1;
        mcqIncorrectCount += 1;
        incorrectAutoQuestions.push(q);
      } else if (isCorrect) {
        correctCount += 1;
        mcqCorrectCount += 1;
        earnedMarks += q.marks;
        autoEarnedMarks += q.marks;
        unitBreakdown[q.unit].earned += q.marks;
        existingTopic.earned += q.marks;
      } else {
        incorrectCount += 1;
        mcqIncorrectCount += 1;
        incorrectAutoQuestions.push(q);
      }
      outcomes.push({
        question: q,
        section,
        kind: 'auto',
        attempted,
        isCorrectAuto: isCorrect,
        earnedMarks: isCorrect ? q.marks : 0,
        maxMarks: q.marks,
      });
    } else if (q.format === 'Numerical') {
      autoGradedCount += 1;
      numericalTotalCount += 1;
      autoTotalMarks += q.marks;

      const raw = session.numericalInputs[q.id] ?? '';
      const attempted = raw.trim().length > 0;
      const check = isNumericalAnswerCorrect(
        raw,
        q.numericAnswer ?? 0,
        q.numericTolerance ?? 0.005,
      );
      const isCorrect = attempted && check.isCorrect;
      if (!attempted) {
        unansweredAutoCount += 1;
        incorrectCount += 1;
        numericalIncorrectCount += 1;
        incorrectAutoQuestions.push(q);
      } else if (isCorrect) {
        correctCount += 1;
        numericalCorrectCount += 1;
        earnedMarks += q.marks;
        autoEarnedMarks += q.marks;
        unitBreakdown[q.unit].earned += q.marks;
        existingTopic.earned += q.marks;
      } else {
        incorrectCount += 1;
        numericalIncorrectCount += 1;
        incorrectAutoQuestions.push(q);
      }
      outcomes.push({
        question: q,
        section,
        kind: 'auto',
        attempted,
        isCorrectAuto: isCorrect,
        earnedMarks: isCorrect ? q.marks : 0,
        maxMarks: q.marks,
      });
    } else {
      selfAssessedCount += 1;
      writtenTotalMarks += q.marks;

      const note = (session.writtenNotes[q.id] ?? '').trim();
      const attempted = Boolean(session.writtenAttempted[q.id] || note.length > 0);
      if (attempted) selfAssessedAttemptedCount += 1;

      let qEarned = 0;
      q.markingScheme.forEach((step, idx) => {
        if (session.stepCredits[`${q.id}_${idx}`]) {
          qEarned += step.marks;
        }
      });
      qEarned = Number(Math.min(q.marks, qEarned).toFixed(2));
      earnedMarks += qEarned;
      writtenEarnedMarks += qEarned;
      unitBreakdown[q.unit].earned += qEarned;
      existingTopic.earned += qEarned;

      outcomes.push({
        question: q,
        section,
        kind: 'self',
        attempted,
        earnedMarks: qEarned,
        maxMarks: q.marks,
      });
    }

    topicMap.set(topicKey, existingTopic);
  });

  const weakTopics: WeakTopicSummary[] = [];
  topicMap.forEach((t) => {
    const pct = t.total > 0 ? Math.round((t.earned / t.total) * 100) : 0;
    if (pct < 65) {
      weakTopics.push({
        unit: t.unit,
        sectionRef: t.sectionRef,
        correctOrEarned: Number(t.earned.toFixed(2)),
        total: t.total,
        percentage: pct,
      });
    }
  });
  weakTopics.sort((a, b) => a.percentage - b.percentage);

  const roundedEarned = Number(earnedMarks.toFixed(2));
  const roundedAutoEarned = Number(autoEarnedMarks.toFixed(2));
  const roundedWrittenEarned = Number(writtenEarnedMarks.toFixed(2));
  const percentage = totalMarks > 0 ? Math.round((roundedEarned / totalMarks) * 100) : 0;
  const autoPercentage = autoTotalMarks > 0 ? Math.round((roundedAutoEarned / autoTotalMarks) * 100) : 0;
  const writtenPercentage =
    writtenTotalMarks > 0 ? Math.round((roundedWrittenEarned / writtenTotalMarks) * 100) : 0;

  return {
    totalQuestions: session.questions.length,
    autoGradedCount,
    correctCount,
    incorrectCount,
    unansweredAutoCount,
    mcqTotalCount,
    mcqCorrectCount,
    mcqIncorrectCount,
    numericalTotalCount,
    numericalCorrectCount,
    numericalIncorrectCount,
    autoEarnedMarks: roundedAutoEarned,
    autoTotalMarks,
    autoPercentage,
    selfAssessedCount,
    selfAssessedAttemptedCount,
    writtenEarnedMarks: roundedWrittenEarned,
    writtenTotalMarks,
    writtenPercentage,
    totalMarks,
    earnedMarks: roundedEarned,
    percentage,
    unitBreakdown,
    weakTopics,
    incorrectAutoQuestions,
    outcomes,
  };
}
