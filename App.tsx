import {useCallback, useEffect, useState} from 'react';
import {
  ActiveExamSession,
  AppView,
  ExamAttemptSummary,
  PracticeQuestion,
  StudentProgressState,
  UnitId,
} from './types/mathApp';
import {clearProgress, loadProgress, saveProgress} from './utils/storage';
import {Header} from './components/layout/Header';
import {Footer} from './components/layout/Footer';
import {HomeDashboard} from './components/home/HomeDashboard';
import {WorkbookSection} from './components/workbook/WorkbookSection';
import {PracticeSection} from './components/practice/PracticeSection';
import {MockExamSection} from './components/exam/MockExamSection';
import {ResultsDashboard} from './components/exam/ResultsDashboard';
import {ProgressTracker} from './components/reference/ProgressTracker';
import {FormulaReference} from './components/reference/FormulaReference';
import {AlpSyllabusInfo} from './components/reference/AlpSyllabusInfo';

const VALID_VIEWS: AppView[] = [
  'home',
  'workbook',
  'practice',
  'exam',
  'results',
  'progress',
  'formulas',
  'syllabus',
];

function readHashView(): AppView {
  const raw = window.location.hash.replace(/^#\/?/, '') as AppView;
  return VALID_VIEWS.includes(raw) ? raw : 'home';
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>(readHashView);
  const [activeUnit, setActiveUnit] = useState<UnitId>(4);
  const [workbookSubTab, setWorkbookSubTab] = useState<'lessons' | 'lab'>('lessons');
  const [practiceUnitFilter, setPracticeUnitFilter] = useState<'all' | UnitId>('all');
  const [progress, setProgress] = useState<StudentProgressState>(loadProgress);
  const [activeExamSession, setActiveExamSession] = useState<ActiveExamSession | null>(null);
  const [pendingExamSession, setPendingExamSession] = useState<ActiveExamSession | null>(null);
  const [retrySessionRequest, setRetrySessionRequest] = useState<{
    id: string;
    questions: PracticeQuestion[];
    chapterScope: 'all' | UnitId;
  } | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    const onHashChange = () => setActiveView(readHashView());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (view: AppView) => {
    setActiveView(view);
    window.location.hash = `#/${view}`;
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleOpenWorkbook = (unit: UnitId, openLab = false) => {
    setActiveUnit(unit);
    setWorkbookSubTab(openLab ? 'lab' : 'lessons');
    navigateTo('workbook');
  };

  const handleOpenPractice = (unit: UnitId | 'all') => {
    setPracticeUnitFilter(unit);
    navigateTo('practice');
  };

  const toggleTopicComplete = (topicId: string) => {
    setProgress((prev) => {
      const exists = prev.completedTopicIds.includes(topicId);
      return {
        ...prev,
        completedTopicIds: exists
          ? prev.completedTopicIds.filter((id) => id !== topicId)
          : [...prev.completedTopicIds, topicId],
      };
    });
  };

  const handleMarkExerciseSolved = (exerciseId: string, solved: boolean) => {
    setProgress((prev) => {
      const exists = prev.solvedExerciseIds.includes(exerciseId);
      if (solved && !exists) {
        return {...prev, solvedExerciseIds: [...prev.solvedExerciseIds, exerciseId]};
      }
      if (!solved && exists) {
        return {
          ...prev,
          solvedExerciseIds: prev.solvedExerciseIds.filter((id) => id !== exerciseId),
        };
      }
      return prev;
    });
  };

  const handleSelectMcq = (questionId: string, optionId: string) => {
    setProgress((prev) => ({
      ...prev,
      mcqAnswers: {...prev.mcqAnswers, [questionId]: optionId},
    }));
  };

  const handleSubmitNumerical = (questionId: string, value: string, solved: boolean) => {
    setProgress((prev) => {
      const alreadySolved = prev.solvedQuestionIds.includes(questionId);
      const nextSolved =
        solved && !alreadySolved
          ? [...prev.solvedQuestionIds, questionId]
          : prev.solvedQuestionIds;
      return {
        ...prev,
        numericalAnswers: {...(prev.numericalAnswers ?? {}), [questionId]: value},
        solvedQuestionIds: nextSolved,
      };
    });
  };

  const handleToggleSolved = (questionId: string) => {
    setProgress((prev) => {
      const exists = prev.solvedQuestionIds.includes(questionId);
      return {
        ...prev,
        solvedQuestionIds: exists
          ? prev.solvedQuestionIds.filter((id) => id !== questionId)
          : [...prev.solvedQuestionIds, questionId],
      };
    });
  };

  const handleToggleReviewFlag = (questionId: string) => {
    setProgress((prev) => {
      const exists = prev.reviewFlagQuestionIds.includes(questionId);
      return {
        ...prev,
        reviewFlagQuestionIds: exists
          ? prev.reviewFlagQuestionIds.filter((id) => id !== questionId)
          : [...prev.reviewFlagQuestionIds, questionId],
      };
    });
  };

  const handleCompleteExam = (session: ActiveExamSession) => {
    setActiveExamSession(session);
    navigateTo('results');
  };

  const handleLaunchExamSession = (session: ActiveExamSession) => {
    setPendingExamSession(session);
    navigateTo('exam');
  };

  const handleUpdateStepCredit = (stepKey: string, earned: boolean) => {
    setActiveExamSession((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        stepCredits: {...prev.stepCredits, [stepKey]: earned},
      };
    });
  };

  const handleSaveOrUpdateAttempt = useCallback((attempt: ExamAttemptSummary) => {
    setProgress((prev) => {
      const idx = prev.examHistory.findIndex((item) => item.id === attempt.id);
      if (idx >= 0) {
        const nextHistory = [...prev.examHistory];
        nextHistory[idx] = attempt;
        return {...prev, examHistory: nextHistory};
      }
      return {
        ...prev,
        examHistory: [attempt, ...prev.examHistory].slice(0, 30),
      };
    });
  }, []);

  const handleRetryIncorrectQuestions = (
    questions: PracticeQuestion[],
    chapterScope: 'all' | UnitId,
  ) => {
    setRetrySessionRequest({
      id: `retry_${Date.now()}`,
      questions,
      chapterScope,
    });
    navigateTo('practice');
  };

  const handleResetProgress = () => {
    setProgress(clearProgress());
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header activeView={activeView} onNavigate={navigateTo} />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6">
        {activeView === 'home' && (
          <HomeDashboard
            progress={progress}
            onNavigate={navigateTo}
            onOpenWorkbook={handleOpenWorkbook}
            onOpenPractice={(u) => handleOpenPractice(u)}
            onStartMockExam={() => navigateTo('exam')}
          />
        )}

        {activeView === 'workbook' && (
          <WorkbookSection
            activeUnit={activeUnit}
            onChangeUnit={setActiveUnit}
            initialSubTab={workbookSubTab}
            onConsumeSubTab={() => setWorkbookSubTab('lessons')}
            progress={progress}
            onToggleTopicComplete={toggleTopicComplete}
            onMarkExerciseSolved={handleMarkExerciseSolved}
            onOpenPracticeForUnit={(u) => handleOpenPractice(u)}
          />
        )}

        {activeView === 'practice' && (
          <PracticeSection
            initialUnitFilter={practiceUnitFilter}
            retrySessionRequest={retrySessionRequest}
            onConsumeRetryRequest={() => setRetrySessionRequest(null)}
            progress={progress}
            onSelectMcq={handleSelectMcq}
            onSubmitNumerical={handleSubmitNumerical}
            onToggleSolved={handleToggleSolved}
            onToggleReviewFlag={handleToggleReviewFlag}
            onFinishToResults={handleCompleteExam}
            onLaunchExamSession={handleLaunchExamSession}
          />
        )}

        {activeView === 'exam' && (
          <MockExamSection
            progress={progress}
            pendingExamSession={pendingExamSession}
            onConsumePendingExam={() => setPendingExamSession(null)}
            onCompleteExam={handleCompleteExam}
            onViewHistory={() => navigateTo('results')}
          />
        )}

        {activeView === 'results' && (
          <ResultsDashboard
            activeSession={activeExamSession}
            onUpdateStepCredit={handleUpdateStepCredit}
            onSaveOrUpdateAttempt={handleSaveOrUpdateAttempt}
            onClearActiveSession={() => setActiveExamSession(null)}
            onStartNewExam={() => navigateTo('exam')}
            onRetryIncorrectQuestions={handleRetryIncorrectQuestions}
            onOpenWorkbookUnit={(u) => handleOpenWorkbook(u, false)}
            progress={progress}
          />
        )}

        {activeView === 'progress' && (
          <ProgressTracker
            progress={progress}
            onOpenWorkbook={(u) => handleOpenWorkbook(u, false)}
            onOpenPractice={(u) => handleOpenPractice(u)}
            onResetProgress={handleResetProgress}
          />
        )}

        {activeView === 'formulas' && <FormulaReference />}

        {activeView === 'syllabus' && <AlpSyllabusInfo />}
      </main>

      <Footer onNavigate={navigateTo} />
    </div>
  );
}
