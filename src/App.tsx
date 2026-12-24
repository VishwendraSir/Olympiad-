import { useEffect, useMemo, useState } from 'react';
import { HomeView } from './components/HomeView';
import { LearnView, type LearnStudyMode } from './components/LearnView';
import { PracticeView } from './components/PracticeView';
import { ReviewView } from './components/ReviewView';
import { SyllabusView } from './components/SyllabusView';
import { TopBar } from './components/TopBar';
import {
  getChapterMeta,
  getChaptersForGrade,
  getQuestionsForChapter,
  getQuestionsForGrade,
  getStudyCardsForGrade,
} from './data';
import {
  clearSavedWords,
  removeSavedWord,
  toggleSavedWord,
} from './lib/dictionaryEngine';
import {
  applyGuidedAnswer,
  buildMixedQuiz,
  clearChapterAnswers,
  computeOverallStats,
  findFirstUnansweredIndex,
  getReviewQuestions,
  getUniqueSections,
  mergeExamIntoProgress,
  shuffleDeterministic,
  toggleBookmark,
  toggleLearnedCard,
} from './lib/quizEngine';
import {
  clearAllSavedProgress,
  loadProgress,
  saveProgress,
} from './lib/storage';
import type {
  AppView,
  GradeLevel,
  LanguageMode,
  OptionKey,
  PracticeMode,
  Question,
  UserProgress,
} from './types';

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [view, setView] = useState<AppView>('home');
  const [activeChapterId, setActiveChapterId] = useState<number>(
    () => loadProgress().lastChapterId ?? 1,
  );
  const [customSessionQuestions, setCustomSessionQuestions] = useState<Question[] | null>(
    null,
  );
  const [customSessionTitle, setCustomSessionTitle] = useState<{
    en: string;
    hi: string;
    subEn: string;
    subHi: string;
  } | null>(null);
  const [activeSectionFilter, setActiveSectionFilter] = useState<string>('all');
  const [shuffleSeed, setShuffleSeed] = useState<number | null>(null);
  const [learnChapterId, setLearnChapterId] = useState<number | 'all'>('all');
  const [learnInitialMode, setLearnInitialMode] = useState<LearnStudyMode>('scenes');
  const [currentIndex, setCurrentIndex] = useState(0);

  // Exam / Mixed quiz local sheet state
  const [examAnswers, setExamAnswers] = useState<Record<string, OptionKey>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examStartedAt, setExamStartedAt] = useState<number>(() => Date.now());
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Persist user progress on every update
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const activeGrade: GradeLevel = progress.activeGrade ?? 3;
  const gradeChapters = useMemo(() => getChaptersForGrade(activeGrade), [activeGrade]);
  const gradeQuestions = useMemo(() => getQuestionsForGrade(activeGrade), [activeGrade]);
  const gradeStudyCards = useMemo(() => getStudyCardsForGrade(activeGrade), [activeGrade]);

  const isMixedQuiz = customSessionQuestions !== null;
  const isExamMode = progress.practiceMode === 'exam' || isMixedQuiz;

  // All questions for current chapter or custom session
  const chapterAllQuestions = useMemo(() => {
    if (customSessionQuestions) return customSessionQuestions;
    return getQuestionsForChapter(activeChapterId, activeGrade);
  }, [customSessionQuestions, activeChapterId, activeGrade]);

  const chapterSections = useMemo(
    () => (isMixedQuiz ? [] : getUniqueSections(chapterAllQuestions)),
    [isMixedQuiz, chapterAllQuestions],
  );

  // Active question list for PracticeView (respecting section filter & shuffle)
  const activeQuestions = useMemo(() => {
    const filtered =
      isMixedQuiz || activeSectionFilter === 'all'
        ? chapterAllQuestions
        : chapterAllQuestions.filter((q) => q.section.en === activeSectionFilter);
    const base = filtered.length > 0 ? filtered : chapterAllQuestions;
    return shuffleSeed !== null ? shuffleDeterministic(base, shuffleSeed) : base;
  }, [isMixedQuiz, activeSectionFilter, chapterAllQuestions, shuffleSeed]);

  const activeChapterMeta = isMixedQuiz
    ? undefined
    : getChapterMeta(activeChapterId, activeGrade);

  const mistakeCount = useMemo(
    () => getReviewQuestions(gradeQuestions, progress, 'mistakes').length,
    [gradeQuestions, progress],
  );

  const gradeStats = useMemo(
    () => computeOverallStats(gradeQuestions, progress.answers),
    [gradeQuestions, progress.answers],
  );

  // Timer tick while in exam/quiz mode and not yet submitted
  useEffect(() => {
    if (view !== 'practice' || !isExamMode || examSubmitted) return;
    const id = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - examStartedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [view, isExamMode, examSubmitted, examStartedAt]);

  const resetExamState = () => {
    setExamAnswers({});
    setExamSubmitted(false);
    setExamStartedAt(Date.now());
    setElapsedSeconds(0);
  };

  const handleLanguageChange = (language: LanguageMode) => {
    setProgress((prev) => ({ ...prev, language }));
  };

  const handleGradeChange = (grade: GradeLevel) => {
    if (grade === activeGrade) return;
    setProgress((prev) => ({ ...prev, activeGrade: grade, lastChapterId: 1 }));
    setCustomSessionQuestions(null);
    setCustomSessionTitle(null);
    setActiveChapterId(1);
    setActiveSectionFilter('all');
    setShuffleSeed(null);
    setLearnChapterId('all');
    setCurrentIndex(0);
    resetExamState();
  };

  const handleStartChapter = (chapterId: number, targetQuestionId?: string) => {
    const chQuestions = getQuestionsForChapter(chapterId, activeGrade);
    setCustomSessionQuestions(null);
    setCustomSessionTitle(null);
    setActiveChapterId(chapterId);
    setActiveSectionFilter('all');
    setShuffleSeed(null);
    setProgress((prev) => ({ ...prev, lastChapterId: chapterId }));

    if (targetQuestionId) {
      const idx = chQuestions.findIndex((q) => q.id === targetQuestionId);
      setCurrentIndex(idx >= 0 ? idx : 0);
    } else {
      setCurrentIndex(findFirstUnansweredIndex(chQuestions, progress.answers));
    }

    resetExamState();
    setView('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartMixedQuiz = (count: number) => {
    const selected = buildMixedQuiz(gradeQuestions, count);
    setCustomSessionQuestions(selected);
    setCustomSessionTitle({
      en: `${count}-Question Class ${activeGrade} Mock Quiz`,
      hi: `कक्षा ${activeGrade} · ${count} प्रश्नों का मिश्रित क्विज़`,
      subEn: `Randomized across all 12 Class ${activeGrade} chapters · OMR exam mode`,
      subHi: `कक्षा ${activeGrade} के सभी 12 अध्यायों से चुने गए प्रश्न · OMR परीक्षा मोड`,
    });
    setActiveSectionFilter('all');
    setShuffleSeed(null);
    setCurrentIndex(0);
    resetExamState();
    setView('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetryMistakesAsQuiz = (mistakes: Question[]) => {
    setCustomSessionQuestions(mistakes);
    setCustomSessionTitle({
      en: 'Mistakes Retry Drill',
      hi: 'गलतियों का पुनः अभ्यास',
      subEn: 'Practice every question you previously missed',
      subHi: 'पिछली गलतियों को फिर से हल करें',
    });
    setActiveSectionFilter('all');
    setShuffleSeed(null);
    setCurrentIndex(0);
    resetExamState();
    setView('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSectionFilterChange = (sectionKey: string) => {
    setActiveSectionFilter(sectionKey);
    setShuffleSeed(null);
    setCurrentIndex(0);
    if (isExamMode) {
      resetExamState();
    }
  };

  const handleToggleShuffle = () => {
    setShuffleSeed((prev) => (prev === null ? Date.now() : null));
    setCurrentIndex(0);
    if (isExamMode && !examSubmitted) {
      resetExamState();
    }
  };

  const handleOpenChapterFlashcards = (chapterId: number) => {
    setLearnChapterId(chapterId);
    setLearnInitialMode('flashcards');
    setView('learn');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenScenes = () => {
    setLearnInitialMode('scenes');
    setView('learn');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenFlashcards = () => {
    setLearnChapterId('all');
    setLearnInitialMode('flashcards');
    setView('learn');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePracticeModeChange = (mode: PracticeMode) => {
    setProgress((prev) => ({ ...prev, practiceMode: mode }));
    if (mode === 'exam') {
      resetExamState();
    }
  };

  const handleAnswerQuestion = (question: Question, key: OptionKey) => {
    if (isExamMode) {
      if (examSubmitted) return;
      setExamAnswers((prev) => ({ ...prev, [question.id]: key }));
      return;
    }

    setProgress((prev) => applyGuidedAnswer(prev, question, key).progress);
  };

  const handleSubmitExam = () => {
    if (examSubmitted) return;
    setExamSubmitted(true);
    setProgress((prev) =>
      mergeExamIntoProgress(prev, activeQuestions, examAnswers),
    );
  };

  const handleResetCurrent = () => {
    if (isExamMode) {
      resetExamState();
      setCurrentIndex(0);
      return;
    }
    setProgress((prev) => clearChapterAnswers(prev, activeQuestions));
    setCurrentIndex(0);
  };

  const handleToggleBookmark = (questionId: string) => {
    setProgress((prev) => toggleBookmark(prev, questionId));
  };

  const handleJumpToQuestion = (question: Question) => {
    // Open in guided mode so explanation/retry is immediate
    setProgress((prev) => ({ ...prev, practiceMode: 'guided' }));
    handleStartChapter(question.chapterId, question.id);
  };

  const handleNavigate = (target: AppView) => {
    if (target === 'practice' && activeQuestions.length === 0) {
      handleStartChapter(1);
      return;
    }
    setView(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetAllProgress = () => {
    const fresh = clearAllSavedProgress();
    setProgress(fresh);
    setCustomSessionQuestions(null);
    setCustomSessionTitle(null);
    setActiveChapterId(1);
    setActiveSectionFilter('all');
    setShuffleSeed(null);
    setLearnChapterId('all');
    setCurrentIndex(0);
    resetExamState();
  };

  const practiceTitleEn =
    customSessionTitle?.en ?? activeChapterMeta?.titleEn ?? 'Practice';
  const practiceTitleHi =
    customSessionTitle?.hi ?? activeChapterMeta?.titleHi ?? 'अभ्यास';
  const practiceSubEn =
    customSessionTitle?.subEn ?? activeChapterMeta?.summaryEn ?? '';
  const practiceSubHi =
    customSessionTitle?.subHi ?? activeChapterMeta?.summaryHi ?? '';

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar
        view={view}
        language={progress.language}
        mistakeCount={mistakeCount}
        activeGrade={activeGrade}
        progress={progress}
        gradeSolvedCount={gradeStats.answered}
        gradeTotalCount={gradeStats.total}
        onNavigate={handleNavigate}
        onLanguageChange={handleLanguageChange}
        onToggleSavedWord={(wordId) =>
          setProgress((prev) => toggleSavedWord(prev, wordId))
        }
        onOpenScenes={handleOpenScenes}
      />

      <div className="flex-1">
        {view === 'home' && (
          <HomeView
            activeGrade={activeGrade}
            chapters={gradeChapters}
            studyCards={gradeStudyCards}
            allQuestions={gradeQuestions}
            progress={progress}
            language={progress.language}
            mistakeCount={mistakeCount}
            onGradeChange={handleGradeChange}
            onStartChapter={(id) => handleStartChapter(id)}
            onStartMixedQuiz={handleStartMixedQuiz}
            onOpenScenes={handleOpenScenes}
            onOpenReview={() => handleNavigate('review')}
            onOpenLearn={handleOpenFlashcards}
          />
        )}

        {view === 'learn' && (
          <LearnView
            progress={progress}
            language={progress.language}
            chapters={gradeChapters}
            studyCards={gradeStudyCards}
            activeGrade={activeGrade}
            initialChapter={learnChapterId}
            initialMode={learnInitialMode}
            onChapterChange={setLearnChapterId}
            onToggleLearned={(cardId) =>
              setProgress((prev) => toggleLearnedCard(prev, cardId))
            }
            onToggleSavedWord={(wordId) =>
              setProgress((prev) => toggleSavedWord(prev, wordId))
            }
            onRemoveSavedWord={(wordId) =>
              setProgress((prev) => removeSavedWord(prev, wordId))
            }
            onClearSavedWords={() =>
              setProgress((prev) => clearSavedWords(prev))
            }
            onPracticeChapter={(id) => handleStartChapter(id)}
          />
        )}

        {view === 'practice' && (
          <PracticeView
            titleEn={practiceTitleEn}
            titleHi={practiceTitleHi}
            subtitleEn={practiceSubEn}
            subtitleHi={practiceSubHi}
            chapterMeta={activeChapterMeta}
            chapterSections={chapterSections}
            chapterTotalCount={chapterAllQuestions.length}
            activeSectionFilter={activeSectionFilter}
            onSectionFilterChange={handleSectionFilterChange}
            questions={activeQuestions}
            currentIndex={currentIndex}
            language={progress.language}
            practiceMode={progress.practiceMode}
            isMixedQuiz={isMixedQuiz}
            guidedAnswers={progress.answers}
            examAnswers={examAnswers}
            examSubmitted={examSubmitted}
            bookmarks={progress.bookmarks}
            elapsedSeconds={elapsedSeconds}
            useTimer={isExamMode}
            onSelectIndex={setCurrentIndex}
            onAnswerQuestion={handleAnswerQuestion}
            onToggleBookmark={handleToggleBookmark}
            onPracticeModeChange={handlePracticeModeChange}
            onSubmitExam={handleSubmitExam}
            onResetCurrent={handleResetCurrent}
            onBackHome={() => handleNavigate('home')}
            onRetryMistakes={() => handleNavigate('review')}
            allChapters={gradeChapters}
            onSwitchChapter={(id) => handleStartChapter(id)}
            onOpenChapterFlashcards={handleOpenChapterFlashcards}
            isShuffled={shuffleSeed !== null}
            onToggleShuffle={handleToggleShuffle}
          />
        )}

        {view === 'review' && (
          <ReviewView
            allQuestions={gradeQuestions}
            progress={progress}
            language={progress.language}
            activeGrade={activeGrade}
            onJumpToQuestion={handleJumpToQuestion}
            onPracticeMistakes={handleRetryMistakesAsQuiz}
            onStartHome={() => handleNavigate('home')}
          />
        )}

        {view === 'syllabus' && (
          <SyllabusView
            activeGrade={activeGrade}
            chapters={gradeChapters}
            progress={progress}
            language={progress.language}
            onGradeChange={handleGradeChange}
            onStartChapter={(id) => handleStartChapter(id)}
            onResetAllProgress={handleResetAllProgress}
          />
        )}
      </div>

      <footer className="mt-10 border-t border-line bg-surface/80 py-5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-ink-muted sm:px-6">
          <span>
            {progress.language === 'hi'
              ? `वंडर वर्ल्ड · कक्षा ${activeGrade} अंग्रेजी ओलंपियाड द्विभाषी अभ्यास`
              : `Wonder World · Class ${activeGrade} Bilingual English Olympiad Practice`}
          </span>
          <span className="tabular-nums">
            {gradeQuestions.length}{' '}
            {progress.language === 'hi'
              ? `प्रश्न · 12 अध्याय · कक्षा ${activeGrade}`
              : `questions · 12 chapters · Class ${activeGrade}`}
          </span>
        </div>
      </footer>
    </div>
  );
}
