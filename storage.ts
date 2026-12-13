import {StudentProgressState} from '../types/mathApp';

const STORAGE_KEY = 'tmb_math10_bise2027_v1';

export const DEFAULT_PROGRESS: StudentProgressState = {
  masteredModuleIds: [],
  completedTopicIds: [],
  solvedExerciseIds: [],
  solvedQuestionIds: [],
  reviewFlagQuestionIds: [],
  mcqAnswers: {},
  numericalAnswers: {},
  examHistory: [],
};

export function loadProgress(): StudentProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudentProgressState>;
    return {
      masteredModuleIds: Array.isArray(parsed.masteredModuleIds) ? parsed.masteredModuleIds : [],
      completedTopicIds: Array.isArray(parsed.completedTopicIds) ? parsed.completedTopicIds : [],
      solvedExerciseIds: Array.isArray(parsed.solvedExerciseIds) ? parsed.solvedExerciseIds : [],
      solvedQuestionIds: Array.isArray(parsed.solvedQuestionIds) ? parsed.solvedQuestionIds : [],
      reviewFlagQuestionIds: Array.isArray(parsed.reviewFlagQuestionIds)
        ? parsed.reviewFlagQuestionIds
        : [],
      mcqAnswers: parsed.mcqAnswers && typeof parsed.mcqAnswers === 'object' ? parsed.mcqAnswers : {},
      numericalAnswers:
        parsed.numericalAnswers && typeof parsed.numericalAnswers === 'object'
          ? parsed.numericalAnswers
          : {},
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(state: StudentProgressState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearProgress(): StudentProgressState {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_PROGRESS;
}
