import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  FastForward,
  Lightbulb,
  Printer,
  RotateCcw,
  Shuffle,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import { PASSAGES } from '../data';
import {
  computeSectionBreakdown,
  computeStarRating,
  formatTimer,
  gradeExamSheet,
} from '../lib/quizEngine';
import { canSpeak, speakEnglish } from '../lib/speech';
import { OmrSheet } from './OmrSheet';
import type {
  AnswerRecord,
  ChapterMeta,
  LanguageMode,
  OptionKey,
  PracticeMode,
  Question,
} from '../types';

interface PracticeViewProps {
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  chapterMeta?: ChapterMeta;
  chapterSections?: Array<{ key: string; en: string; hi: string; count: number }>;
  chapterTotalCount?: number;
  activeSectionFilter?: string;
  onSectionFilterChange?: (key: string) => void;
  questions: Question[];
  currentIndex: number;
  language: LanguageMode;
  practiceMode: PracticeMode;
  isMixedQuiz: boolean;
  guidedAnswers: Record<string, AnswerRecord>;
  examAnswers: Record<string, OptionKey>;
  examSubmitted: boolean;
  bookmarks: string[];
  elapsedSeconds: number;
  useTimer: boolean;
  onSelectIndex: (index: number) => void;
  onAnswerQuestion: (question: Question, key: OptionKey) => void;
  onToggleBookmark: (questionId: string) => void;
  onPracticeModeChange: (mode: PracticeMode) => void;
  onSubmitExam: () => void;
  onResetCurrent: () => void;
  onBackHome: () => void;
  onRetryMistakes?: () => void;
  allChapters?: ChapterMeta[];
  onSwitchChapter?: (chapterId: number) => void;
  onOpenChapterFlashcards?: (chapterId: number) => void;
  isShuffled?: boolean;
  onToggleShuffle?: () => void;
}

export function PracticeView({
  titleEn,
  titleHi,
  subtitleEn,
  subtitleHi,
  chapterMeta,
  chapterSections,
  chapterTotalCount,
  activeSectionFilter = 'all',
  onSectionFilterChange,
  questions,
  currentIndex,
  language,
  practiceMode,
  isMixedQuiz,
  guidedAnswers,
  examAnswers,
  examSubmitted,
  bookmarks,
  elapsedSeconds,
  useTimer,
  onSelectIndex,
  onAnswerQuestion,
  onToggleBookmark,
  onPracticeModeChange,
  onSubmitExam,
  onResetCurrent,
  onBackHome,
  onRetryMistakes,
  allChapters,
  onSwitchChapter,
  onOpenChapterFlashcards,
  isShuffled = false,
  onToggleShuffle,
}: PracticeViewProps) {
  const [revealHindiHint, setRevealHindiHint] = useState(false);
  const [passageOpen, setPassageOpen] = useState(true);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const autoNextTimerRef = useRef<number | null>(null);

  const safeIndex = Math.min(Math.max(0, currentIndex), Math.max(0, questions.length - 1));
  const question = questions[safeIndex];
  const isExam = practiceMode === 'exam' || isMixedQuiz;

  const clearAutoNextTimer = useCallback(() => {
    if (autoNextTimerRef.current !== null) {
      window.clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = null;
    }
  }, []);

  // Reset per-question hint state and cancel pending auto-advance when switching questions
  useEffect(() => {
    setRevealHindiHint(false);
    clearAutoNextTimer();
  }, [question?.id, clearAutoNextTimer]);

  // Cancel timer on unmount or when Auto-Next / mode changes
  useEffect(() => {
    if (!autoAdvance || isExam) {
      clearAutoNextTimer();
    }
    return () => clearAutoNextTimer();
  }, [autoAdvance, isExam, clearAutoNextTimer]);

  const handleSelectOption = useCallback(
    (targetQuestion: Question, key: OptionKey) => {
      clearAutoNextTimer();
      onAnswerQuestion(targetQuestion, key);
      if (
        !isExam &&
        autoAdvance &&
        key === targetQuestion.correctKey &&
        safeIndex < questions.length - 1 &&
        targetQuestion.id === question?.id
      ) {
        autoNextTimerRef.current = window.setTimeout(() => {
          onSelectIndex(safeIndex + 1);
          autoNextTimerRef.current = null;
        }, 1100);
      }
    },
    [
      clearAutoNextTimer,
      onAnswerQuestion,
      isExam,
      autoAdvance,
      safeIndex,
      questions.length,
      question?.id,
      onSelectIndex,
    ],
  );

  // Keyboard shortcuts: A-E to select, Left/Right arrows to move
  useEffect(() => {
    if (!question) return;
    const handleKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      const upper = e.key.toUpperCase();
      if (['A', 'B', 'C', 'D', 'E'].includes(upper)) {
        if (isExam && examSubmitted) return;
        const exists = question.options.some((o) => o.key === upper);
        if (exists) {
          e.preventDefault();
          handleSelectOption(question, upper as OptionKey);
        }
      } else if (e.key === 'ArrowRight' || (e.key === 'Enter' && !isExam && Boolean(guidedAnswers[question.id]))) {
        if (safeIndex < questions.length - 1) {
          e.preventDefault();
          clearAutoNextTimer();
          onSelectIndex(safeIndex + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        if (safeIndex > 0) {
          e.preventDefault();
          clearAutoNextTimer();
          onSelectIndex(safeIndex - 1);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [question, isExam, examSubmitted, safeIndex, questions.length, guidedAnswers, handleSelectOption, clearAutoNextTimer, onSelectIndex]);

  if (!question) {
    return null;
  }

  const guidedRec = guidedAnswers[question.id];
  const examPick = examAnswers[question.id];
  const selectedKey = isExam ? examPick : guidedRec?.selectedKey;
  const showResult = isExam ? examSubmitted : Boolean(guidedRec);
  const isCorrectSelection =
    selectedKey !== undefined && selectedKey === question.correctKey;
  const isBookmarked = bookmarks.includes(question.id);
  const passage = question.passageId ? PASSAGES[question.passageId] : undefined;
  const nonNoneOptions = question.options.filter((o) => o.key !== 'E');
  const allChoicesHaveHindi =
    nonNoneOptions.length > 0 && nonNoneOptions.every((o) => Boolean(o.hiMeaning));

  const showEn = language === 'en' || language === 'both';
  const showHi = language === 'hi' || language === 'both' || revealHindiHint;

  const examSummary =
    isExam && examSubmitted ? gradeExamSheet(questions, examAnswers) : null;
  const starRating = examSummary ? computeStarRating(examSummary.scorePercent) : 0;
  const sectionBreakdown = examSummary
    ? computeSectionBreakdown(questions, examAnswers)
    : [];
  const praiseText =
    starRating === 3
      ? language === 'hi'
        ? 'शाबाश! शानदार प्रदर्शन'
        : 'Outstanding! Great mastery'
      : starRating === 2
        ? language === 'hi'
          ? 'अच्छा प्रयास! थोड़ा और अभ्यास करें'
          : 'Good effort! Keep building accuracy'
        : language === 'hi'
          ? 'अभ्यास जारी रखें! आप और बेहतर कर सकते हैं'
          : 'Keep practicing! You can do even better';

  const renderPromptWithHighlight = (text: string, word?: string) => {
    if (!word) return text;
    const idx = text.toLowerCase().indexOf(word.toLowerCase());
    if (idx === -1) return text;
    const before = text.slice(0, idx);
    const match = text.slice(idx, idx + word.length);
    const after = text.slice(idx + word.length);
    return (
      <>
        {before}
        <span className="rounded-md bg-amber-soft px-1.5 py-0.5 text-amber underline decoration-amber/60 underline-offset-4">
          {match}
        </span>
        {after}
      </>
    );
  };

  const renderPassageWithActiveBlank = (text: string, activeNumber: number) => {
    const pattern = new RegExp(
      `(\\(${activeNumber}\\)(?:\\s*___)?|\\(${activeNumber}\\.[^)]+\\))`,
      'g',
    );
    const lines = text.includes(' / ') ? text.split(' / ') : [text];
    return lines.map((line, lineIdx) => {
      const parts = line.split(pattern);
      return (
        <span key={lineIdx} className={lines.length > 1 ? 'block' : undefined}>
          {parts.map((part, idx) =>
            idx % 2 === 1 ? (
              <mark
                key={idx}
                className="rounded bg-amber-soft px-1 py-0.5 font-bold text-amber underline decoration-amber/60 underline-offset-2"
              >
                {part}
              </mark>
            ) : (
              <span key={idx}>{part}</span>
            ),
          )}
        </span>
      );
    });
  };

  const answeredInSet = questions.reduce((count, q) => {
    const hasAnswer = isExam ? Boolean(examAnswers[q.id]) : Boolean(guidedAnswers[q.id]);
    return count + (hasAnswer ? 1 : 0);
  }, 0);
  const setProgressPct =
    questions.length > 0 ? Math.round((answeredInSet / questions.length) * 100) : 0;

  return (
    <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
      {/* Breadcrumb / chapter header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>{language === 'hi' ? 'अध्याय' : 'Chapters'}</span>
          </button>
          <div className="min-w-0">
            <h1 className="truncate font-display text-lg font-bold text-ink sm:text-2xl">
              {chapterMeta ? `Ch ${chapterMeta.id}: ` : ''}
              {language === 'hi' ? titleHi : titleEn}
            </h1>
            <p className="truncate text-xs text-ink-muted">
              {language === 'both'
                ? `${titleHi} · ${subtitleEn}`
                : language === 'hi'
                  ? subtitleHi
                  : subtitleEn}
            </p>
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          {!isMixedQuiz && allChapters && allChapters.length > 0 && onSwitchChapter && chapterMeta && (
            <label className="sr-only" htmlFor="quick-chapter-select">
              {language === 'hi' ? 'अध्याय बदलें' : 'Switch chapter'}
            </label>
          )}
          {!isMixedQuiz && allChapters && allChapters.length > 0 && onSwitchChapter && chapterMeta && (
            <select
              id="quick-chapter-select"
              value={chapterMeta.id}
              onChange={(e) => onSwitchChapter(Number(e.target.value))}
              aria-label={language === 'hi' ? 'अध्याय बदलें' : 'Switch chapter'}
              className="max-w-[215px] rounded-xl border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-teal/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
            >
              {allChapters
                .filter((ch) => ch.available)
                .map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    Ch {ch.id}: {language === 'hi' ? ch.titleHi : ch.titleEn}
                  </option>
                ))}
            </select>
          )}

          {!isMixedQuiz && chapterMeta && onOpenChapterFlashcards && (
            <button
              type="button"
              onClick={() => onOpenChapterFlashcards(chapterMeta.id)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-teal/40 hover:bg-surface-muted hover:text-ink"
            >
              <BookOpen className="h-3.5 w-3.5 text-teal" />
              <span>{language === 'hi' ? 'फ्लैशकार्ड' : 'Flashcards'}</span>
            </button>
          )}

          {onToggleShuffle && (
            <button
              type="button"
              onClick={onToggleShuffle}
              aria-pressed={isShuffled}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                isShuffled
                  ? 'border-teal bg-teal-soft text-teal'
                  : 'border-line bg-surface text-ink-secondary hover:border-teal/40 hover:bg-surface-muted hover:text-ink'
              }`}
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>{language === 'hi' ? (isShuffled ? 'क्रम मिला' : 'मिलाएँ') : isShuffled ? 'Shuffled' : 'Shuffle'}</span>
            </button>
          )}

          <span className="pl-1 font-mono text-xs font-semibold text-ink-muted tabular-nums">
            Q {safeIndex + 1} / {questions.length}
          </span>
        </div>
      </div>

      {/* Compact Chapter Progress Strip */}
      <div className="no-print mb-5 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted">
          <div
            className="h-full rounded-full bg-teal transition-all duration-300"
            style={{ width: `${setProgressPct}%` }}
          />
        </div>
        <span className="shrink-0 font-mono text-[11px] font-semibold text-ink-muted tabular-nums">
          {answeredInSet}/{questions.length} {language === 'hi' ? 'हल' : 'done'} ({setProgressPct}%)
        </span>
      </div>

      {/* Section Filter Pills */}
      {!isMixedQuiz &&
        chapterSections &&
        chapterSections.length > 1 &&
        onSectionFilterChange && (
          <div
            className="no-print mb-5 flex flex-wrap items-center gap-2"
            role="group"
            aria-label={language === 'hi' ? 'अनुभाग फ़िल्टर' : 'Section filter'}
          >
            <button
              type="button"
              onClick={() => onSectionFilterChange('all')}
              aria-pressed={activeSectionFilter === 'all'}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeSectionFilter === 'all'
                  ? 'border-teal bg-teal text-white'
                  : 'border-line bg-surface text-ink-secondary hover:border-teal/40 hover:text-ink'
              }`}
            >
              <span>{language === 'hi' ? 'सभी' : 'All'}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  activeSectionFilter === 'all' ? 'text-white/85' : 'text-ink-muted'
                }`}
              >
                {chapterTotalCount ?? questions.length}
              </span>
            </button>
            {chapterSections.map((sec) => {
              const active = activeSectionFilter === sec.key;
              return (
                <button
                  key={sec.key}
                  type="button"
                  onClick={() => onSectionFilterChange(sec.key)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-teal bg-teal text-white'
                      : 'border-line bg-surface text-ink-secondary hover:border-teal/40 hover:text-ink'
                  }`}
                >
                  <span>{language === 'hi' ? sec.hi : sec.en}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-white/85' : 'text-ink-muted'
                    }`}
                  >
                    {sec.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

      {/* Exam Scorecard Banner (shown after Submit) */}
      {examSummary && (
        <section className="animate-card-enter print-only-clean mb-6 rounded-2xl border border-teal/30 bg-teal-soft p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal text-white">
                <Award className="h-6 w-6" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl font-bold text-ink">
                    {language === 'hi' ? 'OMR परिणाम तैयार!' : 'OMR Sheet Graded!'}
                  </h2>
                  <div
                    className="inline-flex items-center gap-0.5"
                    aria-label={`${starRating} out of 3 stars`}
                  >
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`h-4 w-4 ${
                          n <= starRating
                            ? 'fill-amber text-amber'
                            : 'text-line-strong'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-0.5 text-sm font-medium text-teal-dark">
                  {praiseText}
                  {language === 'both' && (
                    <span className="ml-2 font-hindi text-xs font-medium text-amber">
                      ·{' '}
                      {starRating === 3
                        ? 'शाबाश! शानदार प्रदर्शन'
                        : starRating === 2
                          ? 'अच्छा प्रयास!'
                          : 'अभ्यास जारी रखें!'}
                    </span>
                  )}
                </p>
                <p className="mt-1 text-xs text-ink-secondary tabular-nums sm:text-sm">
                  {language === 'hi'
                    ? `सही: ${examSummary.correct} · गलत: ${examSummary.incorrect} · बिना उत्तर: ${examSummary.unanswered}`
                    : `Correct: ${examSummary.correct} · Incorrect: ${examSummary.incorrect} · Unanswered: ${examSummary.unanswered}`}
                  {useTimer && ` · ${formatTimer(elapsedSeconds)}`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="mr-1 font-mono text-3xl font-bold text-teal tabular-nums">
                {examSummary.scorePercent}%
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="no-print inline-flex items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink-secondary hover:bg-surface-muted hover:text-ink"
              >
                <Printer className="h-3.5 w-3.5" />
                {language === 'hi' ? 'प्रिंट करें' : 'Print Scorecard'}
              </button>
              {examSummary.incorrect > 0 && onRetryMistakes && (
                <button
                  type="button"
                  onClick={onRetryMistakes}
                  className="no-print inline-flex items-center gap-1.5 rounded-xl border border-terracotta/30 bg-surface px-3.5 py-2 text-xs font-semibold text-terracotta hover:bg-terracotta-soft"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {language === 'hi' ? 'गलतियाँ देखें' : 'Review Mistakes'}
                </button>
              )}
              <button
                type="button"
                onClick={onResetCurrent}
                className="no-print inline-flex items-center gap-1.5 rounded-xl bg-teal px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-dark"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {language === 'hi' ? 'फिर से दें' : 'Try Again'}
              </button>
            </div>
          </div>

          {/* Section Breakdown Progress Bars */}
          {sectionBreakdown.length > 0 && (
            <div className="mt-4 border-t border-teal/20 pt-4">
              <h3 className="mb-2.5 text-xs font-bold tracking-wide text-ink-secondary uppercase">
                {language === 'hi'
                  ? 'अनुभाग-वार प्रदर्शन'
                  : 'Section Breakdown'}
                {language === 'both' && (
                  <span className="ml-1.5 font-hindi font-medium normal-case text-amber">
                    / अनुभाग-वार प्रदर्शन
                  </span>
                )}
              </h3>
              <div
                className={`grid gap-2.5 ${
                  sectionBreakdown.length > 1 ? 'sm:grid-cols-2' : 'grid-cols-1'
                }`}
              >
                {sectionBreakdown.map((sec) => {
                  const barColor =
                    sec.accuracy >= 80
                      ? 'bg-emerald'
                      : sec.accuracy >= 50
                        ? 'bg-amber'
                        : 'bg-terracotta';
                  return (
                    <div
                      key={sec.key}
                      className="rounded-xl border border-line/80 bg-surface px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-semibold text-ink">
                          {language === 'hi' ? sec.labelHi : sec.labelEn}
                        </span>
                        <span className="shrink-0 font-mono font-semibold text-ink-secondary tabular-nums">
                          {sec.correct}/{sec.total} ({sec.accuracy}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                          style={{ width: `${sec.accuracy}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Two-zone layout: Question Stage + OMR Companion Deck */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="space-y-4">
          {/* Story / Reading Passage Card */}
          {passage && (
            <section className="rounded-2xl border border-line bg-surface p-4 shadow-xs sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-teal">
                  {language === 'hi' ? passage.title.hi : passage.title.en}
                  {language === 'both' && (
                    <span className="ml-2 font-hindi font-medium text-amber">
                      / {passage.title.hi}
                    </span>
                  )}
                </h2>
                <div className="no-print flex items-center gap-2">
                  {canSpeak() && (
                    <button
                      type="button"
                      onClick={() => speakEnglish(passage.en.replaceAll(' / ', '. '))}
                      aria-label={language === 'hi' ? 'गद्यांश सुनें' : 'Listen to passage'}
                      className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-teal" />
                      <span className="hidden sm:inline">
                        {language === 'hi' ? 'सुनें' : 'Listen'}
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPassageOpen((prev) => !prev)}
                    className="text-xs font-semibold text-ink-secondary hover:text-ink"
                  >
                    {passageOpen
                      ? language === 'hi'
                        ? 'छुपाएँ'
                        : 'Hide'
                      : language === 'hi'
                        ? 'पढ़ें'
                        : 'Show'}
                  </button>
                </div>
              </div>
              {passageOpen && (
                <div className="mt-3 space-y-2 border-t border-line pt-3 text-sm leading-relaxed">
                  {showEn && (
                    <p className="text-ink">
                      {renderPassageWithActiveBlank(passage.en, question.number)}
                    </p>
                  )}
                  {showHi && (
                    <p className="font-hindi text-amber">
                      {renderPassageWithActiveBlank(passage.hi, question.number)}
                    </p>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Active Question Card */}
          <article
            key={question.id}
            className="animate-card-enter rounded-3xl border border-line bg-surface p-5 shadow-xs sm:p-7"
          >
            {/* Card meta row */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="font-mono text-teal tabular-nums">
                  Q{String(question.number).padStart(2, '0')}
                </span>
                <span className="text-line-strong">·</span>
                <span className="text-ink-secondary">
                  {language === 'hi' ? question.section.hi : question.section.en}
                </span>
                {language === 'both' && (
                  <>
                    <span className="text-line-strong">/</span>
                    <span className="font-hindi text-amber">
                      {question.section.hi}
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {language === 'en' && (
                  <button
                    type="button"
                    onClick={() => setRevealHindiHint((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1 text-xs font-semibold text-amber transition-colors hover:bg-amber-soft"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span>{revealHindiHint ? 'Hide हिंदी' : 'हिंदी Hint'}</span>
                  </button>
                )}

                {question.speechText && canSpeak() && (
                  <button
                    type="button"
                    onClick={() => speakEnglish(question.speechText!)}
                    aria-label={`Listen to ${question.speechText}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-teal" />
                    <span className="hidden sm:inline">
                      {language === 'hi' ? 'सुनें' : 'Listen'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onToggleBookmark(question.id)}
                  aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
                  aria-pressed={isBookmarked}
                  className={`inline-flex items-center justify-center rounded-lg border px-2 py-1 text-xs font-semibold transition-colors ${
                    isBookmarked
                      ? 'border-amber/40 bg-amber-soft text-amber'
                      : 'border-line bg-canvas text-ink-secondary hover:bg-surface-muted hover:text-ink'
                  }`}
                >
                  {isBookmarked ? (
                    <BookmarkCheck className="h-4 w-4" />
                  ) : (
                    <Bookmark className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Bilingual Question Prompt */}
            <div className="mt-5 space-y-2">
              {showEn && (
                <h2 className="font-display text-xl font-bold leading-snug text-ink sm:text-2xl">
                  {renderPromptWithHighlight(
                    question.promptEn,
                    question.highlightWord,
                  )}
                </h2>
              )}
              {showHi && (
                <p
                  className={
                    showEn
                      ? 'font-hindi text-base font-medium leading-relaxed text-amber sm:text-lg'
                      : 'font-hindi text-xl font-bold leading-snug text-ink sm:text-2xl'
                  }
                >
                  {question.promptHi}
                </p>
              )}
            </div>

            {/* Options List */}
            <div className="mt-6 space-y-2.5">
              {question.options.map((opt) => {
                const isSelected = selectedKey === opt.key;
                const isRight = opt.key === question.correctKey;

                let containerStyle =
                  'border-line bg-canvas hover:border-teal/50 hover:bg-teal-soft/40';
                let bubbleStyle =
                  'border-line-strong bg-surface text-ink-secondary group-hover:border-teal group-hover:text-teal';
                let statusNode = null;

                if (showResult) {
                  if (isSelected && isRight) {
                    containerStyle =
                      'border-emerald bg-emerald-soft text-emerald animate-pop-subtle';
                    bubbleStyle = 'border-emerald bg-emerald text-white';
                    statusNode = (
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-emerald">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>{language === 'hi' ? 'सही' : 'Correct'}</span>
                      </span>
                    );
                  } else if (isSelected && !isRight) {
                    containerStyle =
                      'border-terracotta bg-terracotta-soft text-terracotta animate-pop-subtle';
                    bubbleStyle = 'border-terracotta bg-terracotta text-white';
                    statusNode = (
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-terracotta">
                        <XCircle className="h-4 w-4" />
                        <span>{language === 'hi' ? 'गलत' : 'Wrong'}</span>
                      </span>
                    );
                  } else if (isRight) {
                    containerStyle =
                      'border-emerald/60 bg-emerald-soft/60 text-emerald';
                    bubbleStyle = 'border-emerald bg-surface text-emerald';
                    statusNode = (
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-emerald">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>{language === 'hi' ? 'सही उत्तर' : 'Answer'}</span>
                      </span>
                    );
                  } else {
                    containerStyle = 'border-line bg-surface opacity-70';
                  }
                } else if (isSelected) {
                  containerStyle = 'border-ink bg-surface-muted ring-1 ring-ink/20';
                  bubbleStyle = 'border-ink bg-ink text-white';
                }

                const showOptionHindi =
                  Boolean(opt.hiMeaning) &&
                  (showResult ||
                    opt.key === 'E' ||
                    (allChoicesHaveHindi &&
                      (language === 'both' ||
                        language === 'hi' ||
                        revealHindiHint)));

                return (
                  <button
                    key={opt.key}
                    type="button"
                    disabled={isExam && examSubmitted}
                    onClick={() => handleSelectOption(question, opt.key)}
                    className={`group flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal disabled:cursor-default sm:py-3.5 ${containerStyle}`}
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 font-mono text-sm font-bold transition-colors ${bubbleStyle}`}
                      >
                        {opt.key}
                      </span>
                      <div className="min-w-0">
                        <span className="block text-sm font-semibold text-ink sm:text-base">
                          {opt.text}
                        </span>
                        {showOptionHindi && (
                          <span className="block font-hindi text-xs font-medium text-ink-secondary">
                            {opt.hiMeaning}
                          </span>
                        )}
                      </div>
                    </div>
                    {statusNode}
                  </button>
                );
              })}
            </div>

            {/* Bilingual Explanation Callout */}
            {showResult && (
              <div
                className={`animate-card-enter mt-6 rounded-2xl border p-4 sm:p-5 ${
                  isCorrectSelection
                    ? 'border-emerald/35 bg-emerald-soft'
                    : 'border-amber/35 bg-amber-soft'
                }`}
              >
                <div className="flex items-start gap-3">
                  <Lightbulb
                    className={`mt-0.5 h-5 w-5 shrink-0 ${
                      isCorrectSelection ? 'text-emerald' : 'text-amber'
                    }`}
                  />
                  <div className="space-y-1.5 text-sm leading-relaxed">
                    <p
                      className={`font-display font-bold ${
                        isCorrectSelection ? 'text-emerald' : 'text-amber'
                      }`}
                    >
                      {isCorrectSelection
                        ? language === 'hi'
                          ? 'शाबाश! बिल्कुल सही उत्तर'
                          : 'Well done! That is correct'
                        : language === 'hi'
                          ? `सही उत्तर है (${question.correctKey})`
                          : `Correct answer is option (${question.correctKey})`}
                    </p>
                    {showEn && (
                      <p className="text-ink">{question.explanationEn}</p>
                    )}
                    {(language === 'hi' ||
                      language === 'both' ||
                      revealHindiHint) && (
                      <p className="font-hindi font-medium text-ink-secondary">
                        {question.explanationHi}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Footer */}
            <div className="no-print mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
              <button
                type="button"
                disabled={safeIndex === 0}
                onClick={() => onSelectIndex(safeIndex - 1)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{language === 'hi' ? 'पिछला' : 'Previous'}</span>
              </button>

              {!isExam ? (
                <button
                  type="button"
                  onClick={() => setAutoAdvance((v) => !v)}
                  aria-pressed={autoAdvance}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    autoAdvance
                      ? 'border-teal bg-teal-soft text-teal'
                      : 'border-line bg-canvas text-ink-muted hover:text-ink'
                  }`}
                >
                  <FastForward className="h-3.5 w-3.5" />
                  <span>{language === 'hi' ? 'ऑटो-अगला' : 'Auto-Next'}</span>
                </button>
              ) : (
                <span className="hidden text-[11px] font-medium text-ink-muted sm:inline">
                  {language === 'hi'
                    ? 'कीबोर्ड: A–E चुनें · तीर से बदलें'
                    : 'Keys: A–E select · ← / → move'}
                </span>
              )}

              {safeIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => onSelectIndex(safeIndex + 1)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-dark"
                >
                  <span>{language === 'hi' ? 'अगला' : 'Next'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : isExam && !examSubmitted ? (
                <button
                  type="button"
                  onClick={onSubmitExam}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-dark"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{language === 'hi' ? 'जमा करें' : 'Submit Sheet'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onBackHome}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-dark"
                >
                  <span>{language === 'hi' ? 'सभी अध्याय' : 'All Chapters'}</span>
                </button>
              )}
            </div>
          </article>
        </div>

        {/* Right Companion Deck: Authentic OMR Sheet */}
        <div className="no-print lg:sticky lg:top-20">
          <OmrSheet
            questions={questions}
            currentIndex={safeIndex}
            language={language}
            practiceMode={practiceMode}
            guidedAnswers={guidedAnswers}
            examAnswers={examAnswers}
            examSubmitted={examSubmitted}
            isMixedQuiz={isMixedQuiz}
            elapsedSeconds={elapsedSeconds}
            useTimer={useTimer}
            onSelectIndex={onSelectIndex}
            onPickBubble={(qId, key) => {
              const target = questions.find((q) => q.id === qId);
              if (target) handleSelectOption(target, key);
            }}
            onPracticeModeChange={onPracticeModeChange}
            onSubmitExam={onSubmitExam}
            onResetCurrent={onResetCurrent}
          />
        </div>
      </div>
    </main>
  );
}
