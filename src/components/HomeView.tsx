import {
  ArrowRight,
  Award,
  BookOpen,
  Compass,
  Flame,
  Layers,
  Lock,
  RotateCcw,
  Shuffle,
  Target,
} from 'lucide-react';
import { GRADE_LEVELS, getQuestionsForChapter, getQuestionsForGrade } from '../data';
import { computeChapterStats, computeOverallStats } from '../lib/quizEngine';
import type {
  ChapterMeta,
  GradeLevel,
  LanguageMode,
  Question,
  StudyCard,
  UserProgress,
} from '../types';

interface HomeViewProps {
  activeGrade: GradeLevel;
  chapters: ChapterMeta[];
  studyCards: StudyCard[];
  allQuestions: Question[];
  progress: UserProgress;
  language: LanguageMode;
  mistakeCount: number;
  onGradeChange: (grade: GradeLevel) => void;
  onStartChapter: (chapterId: number) => void;
  onStartMixedQuiz: (count: number) => void;
  onOpenScenes?: () => void;
  onOpenLearn: () => void;
  onOpenReview: () => void;
}

export function HomeView({
  activeGrade,
  chapters,
  studyCards,
  allQuestions,
  progress,
  language,
  mistakeCount,
  onGradeChange,
  onStartChapter,
  onStartMixedQuiz,
  onOpenScenes,
  onOpenLearn,
  onOpenReview,
}: HomeViewProps) {
  const overall = computeOverallStats(allQuestions, progress.answers);
  const availableChapters = chapters.filter((c) => c.available);
  const upcomingChapters = chapters.filter((c) => !c.available);
  const resumeChapterId = progress.lastChapterId ?? 1;
  const resumeMeta =
    availableChapters.find((c) => c.id === resumeChapterId) ?? availableChapters[0];

  const showEn = language === 'en' || language === 'both';
  const showHi = language === 'hi' || language === 'both';

  return (
    <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-7">
      {/* Vibrant Purple & Orange Editorial Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#4C1D95] via-[#7C3AED] to-[#EA580C] p-5 text-white shadow-[0_18px_45px_-20px_rgba(91,33,182,0.5)] sm:p-7">
        {/* Soft decorative ambient glow circles */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#FB923C]/35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-12 h-56 w-56 rounded-full bg-[#C084FC]/30 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1">
            {/* Class 1 / 2 / 3 / 4 / 5 panel switcher */}
            <div className="mb-3.5 flex flex-wrap items-center gap-2">
              <div
                role="tablist"
                aria-label={language === 'hi' ? 'कक्षा चुनें' : 'Select class'}
                className="grid w-full grid-cols-2 gap-1 rounded-xl border border-white/25 bg-white/12 p-1 backdrop-blur-sm sm:inline-flex sm:w-auto sm:flex-wrap sm:items-center"
              >
                {GRADE_LEVELS.map((grade) => {
                  const active = activeGrade === grade;
                  const gCount = getQuestionsForGrade(grade).length;
                  return (
                    <button
                      key={grade}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => onGradeChange(grade)}
                      className={`inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all last:col-span-2 sm:px-3 sm:last:col-span-1 ${
                        active
                          ? 'bg-white text-[#5B21B6] shadow-sm'
                          : 'text-white/90 hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      <span>{language === 'hi' ? `कक्षा ${grade}` : `Class ${grade}`}</span>
                      <span
                        className={`font-mono text-[10.5px] font-medium tabular-nums ${
                          active ? 'text-[#EA580C]' : 'text-white/75'
                        }`}
                      >
                        {gCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FED7AA]">
              {language === 'hi' ? (
                `कक्षा ${activeGrade} · IELO अंग्रेजी ओलंपियाड`
              ) : (
                <>
                  Class {activeGrade} · IELO English Olympiad ·{' '}
                  <span className="whitespace-nowrap">CBSE / ICSE</span>
                </>
              )}
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-4xl">
              {language === 'hi'
                ? 'वंडर वर्ल्ड — द्विभाषी अभ्यास'
                : 'Wonder World Bilingual Studio'}
            </h1>
            {language === 'both' && (
              <p className="mt-1 font-hindi text-lg font-medium text-[#FFEDD5]">
                वंडर वर्ल्ड — हिंदी और अंग्रेजी में कक्षा {activeGrade} ओलंपियाड अभ्यास
              </p>
            )}
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
              {language === 'hi'
                ? `कक्षा ${activeGrade} के पाठ्यक्रम अनुसार ${overall.total} द्विभाषी प्रश्नों, ${studyCards.length} फ्लैशकार्ड्स, हिंदी अर्थों, तुरंत व्याख्या और OMR बबल शीट के साथ तैयारी करें।`
                : activeGrade === 3
                  ? `Practice ${overall.total} bilingual questions (workbook + bonus sets) with Hindi meanings, ${studyCards.length} flashcards, instant explanations, spoken pronunciation, and an interactive OMR bubble sheet.`
                  : `Practice ${overall.total} syllabus-aligned Class ${activeGrade} bilingual questions with Hindi meanings, ${studyCards.length} flashcards, instant explanations, spoken pronunciation, and an interactive OMR bubble sheet.`}
            </p>

            {/* Primary action bar */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onStartChapter(resumeMeta.id)}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#FB923C] to-[#EA580C] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(234,88,12,0.75)] ring-1 ring-white/25 transition-all hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <BookOpen className="h-4 w-4" />
                <span>
                  {overall.answered > 0
                    ? language === 'hi'
                      ? `जारी रखें: अध्याय ${resumeMeta.id}`
                      : `Continue Ch ${resumeMeta.id}`
                    : language === 'hi'
                      ? 'अभ्यास शुरू करें'
                      : 'Start Practice'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>

              {onOpenScenes && (
                <button
                  type="button"
                  onClick={onOpenScenes}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-white/30 bg-white/15 px-3.5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <Compass className="h-4 w-4 text-[#FED7AA]" />
                  <span>
                    {progress.savedWords.length > 0
                      ? language === 'hi'
                        ? `दृश्य शब्द (${progress.savedWords.length})`
                        : `Explore Scenes (${progress.savedWords.length})`
                      : language === 'hi'
                        ? 'दृश्य शब्द खोजें'
                        : 'Explore Scenes'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={onOpenLearn}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-white/30 bg-white/15 px-3.5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Layers className="h-4 w-4 text-[#E9D5FF]" />
                <span>
                  {language === 'hi'
                    ? `फ्लैशकार्ड (${studyCards.length})`
                    : `Flashcards (${studyCards.length})`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onStartMixedQuiz(10)}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-white px-3.5 py-2.5 text-sm font-semibold text-[#5B21B6] shadow-xs transition-colors hover:bg-[#FAF5FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Shuffle className="h-4 w-4 text-[#EA580C]" />
                <span>
                  {language === 'hi' ? '10 प्रश्न क्विज़' : '10-Q Mixed Quiz'}
                </span>
              </button>

              {mistakeCount > 0 && (
                <button
                  type="button"
                  onClick={onOpenReview}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-[#FCA5A5]/60 bg-[#7F1D1D]/55 px-3.5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-[#7F1D1D]/75"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>
                    {language === 'hi'
                      ? `गलतियाँ दोहराएँ (${mistakeCount})`
                      : `Review Mistakes (${mistakeCount})`}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Right crisp elevated white mastery readout */}
          <div className="grid shrink-0 grid-cols-3 gap-3 rounded-2xl bg-white/95 p-4 text-ink shadow-[0_14px_34px_-14px_rgba(30,22,48,0.45)] backdrop-blur-md sm:min-w-[300px]">
            <div>
              <div className="flex items-center gap-1 text-xs font-medium text-ink-muted">
                <Target className="h-3.5 w-3.5 text-[#7C3AED]" />
                <span>{language === 'hi' ? 'हल किए' : 'Solved'}</span>
              </div>
              <p className="mt-1 font-mono text-2xl font-bold text-[#4C1D95] tabular-nums">
                {overall.answered}
                <span className="text-sm font-medium text-ink-muted">
                  /{overall.total}
                </span>
              </p>
            </div>
            <div>
              <div className="flex items-center gap-1 text-xs font-medium text-ink-muted">
                <Award className="h-3.5 w-3.5 text-emerald" />
                <span>{language === 'hi' ? 'सटीकता' : 'Accuracy'}</span>
              </div>
              <p className="mt-1 font-mono text-2xl font-bold text-ink tabular-nums">
                {overall.accuracy}%
              </p>
            </div>
            <div>
              <div className="flex items-center gap-1 text-xs font-medium text-ink-muted">
                <Flame className="h-3.5 w-3.5 text-[#EA580C]" />
                <span>{language === 'hi' ? 'लगातार' : 'Streak'}</span>
              </div>
              <p className="mt-1 font-mono text-2xl font-bold text-[#EA580C] tabular-nums">
                {progress.currentStreak}
              </p>
            </div>
            <div className="col-span-3 pt-1">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFE9F9]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#F97316] transition-all duration-300"
                  style={{ width: `${overall.completion}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] font-medium text-ink-muted tabular-nums">
                {language === 'hi'
                  ? `कुल प्रगति: ${overall.completion}% · सर्वश्रेष्ठ लय: ${progress.bestStreak}`
                  : `Overall mastery: ${overall.completion}% · Best streak: ${progress.bestStreak}`}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Active Chapters Grid */}
      <section className="mt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
            {language === 'hi' ? 'अभ्यास अध्याय' : 'Practice Chapters'}
          </h2>
          <p className="text-xs font-medium text-ink-muted tabular-nums">
            {language === 'hi'
              ? `${availableChapters.length} अध्याय उपलब्ध · ${overall.total} प्रश्न`
              : `${availableChapters.length} chapters ready · ${overall.total} practice questions`}
          </p>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {availableChapters.map((chapter) => {
            const chapterQuestions = getQuestionsForChapter(chapter.id, activeGrade);
            const stats = computeChapterStats(
              chapter.id,
              chapterQuestions,
              progress.answers,
            );
            const isComplete = stats.answered === stats.total && stats.total > 0;

            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => onStartChapter(chapter.id)}
                className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface p-5 pt-6 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#A855F7]/60 hover:shadow-[0_14px_30px_-14px_rgba(109,40,217,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
              >
                {/* Colorful chapter top accent bar */}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[4px]"
                  style={{
                    background: `linear-gradient(90deg, ${chapter.accentHex}, #F97316)`,
                  }}
                />
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl font-mono text-sm font-bold text-white shadow-sm"
                      style={{ backgroundColor: chapter.accentHex }}
                    >
                      {String(chapter.id).padStart(2, '0')}
                    </span>
                    <span className="text-xs font-medium text-ink-muted tabular-nums">
                      {stats.total} {language === 'hi' ? 'प्रश्न' : 'Qs'} · p.{chapter.bookPage}
                    </span>
                  </div>

                  {showEn && (
                    <h3 className="mt-3.5 font-display text-lg font-bold text-ink transition-colors group-hover:text-teal">
                      {chapter.titleEn}
                    </h3>
                  )}
                  {showHi && (
                    <p
                      className={
                        showEn
                          ? 'mt-0.5 font-hindi text-sm font-semibold text-amber'
                          : 'mt-3.5 font-hindi text-lg font-bold text-ink transition-colors group-hover:text-teal'
                      }
                    >
                      {chapter.titleHi}
                    </p>
                  )}

                  <p className="mt-2 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                    {language === 'hi' ? chapter.summaryHi : chapter.summaryEn}
                  </p>
                </div>

                <div className="mt-5 border-t border-line pt-3">
                  <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
                    <span className={isComplete ? 'text-emerald' : 'text-ink-secondary'}>
                      {stats.answered} / {stats.total}{' '}
                      {language === 'hi' ? 'हल' : 'done'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-teal">
                      {stats.answered > 0
                        ? `${stats.accuracy}%`
                        : language === 'hi'
                          ? 'शुरू करें'
                          : 'Start'}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${stats.completion}%`,
                        backgroundColor: isComplete ? '#15803D' : chapter.accentHex,
                      }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Full-Syllabus Mixed Test Banner or Upcoming Strip */}
      {upcomingChapters.length > 0 ? (
        <section className="mt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-ink-secondary">
              {language === 'hi'
                ? 'पुस्तक के आगामी अध्याय'
                : 'Upcoming Workbook Chapters'}
            </h2>
            <button
              type="button"
              onClick={() => onStartMixedQuiz(20)}
              className="text-xs font-semibold text-teal hover:underline"
            >
              {language === 'hi'
                ? '20 प्रश्नों का मिश्रित टेस्ट दें →'
                : 'Take a 20-question mixed test →'}
            </button>
          </div>

          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingChapters.map((ch) => (
              <div
                key={ch.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-line/80 bg-surface-muted/60 px-4 py-3 text-ink-muted"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink-secondary">
                    {ch.id}. {language === 'hi' ? ch.titleHi : ch.titleEn}
                  </p>
                  {language === 'both' && (
                    <p className="truncate font-hindi text-xs text-ink-muted">
                      {ch.titleHi}
                    </p>
                  )}
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium tabular-nums">
                  <Lock className="h-3 w-3" />
                  p.{ch.bookPage}
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <section className="mt-10 flex flex-col gap-3 rounded-2xl border border-[#D8B4FE] bg-gradient-to-r from-[#F1EAFF] via-[#FDF2F8] to-[#FFF0E5] px-5 py-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-ink">
              {language === 'hi'
                ? 'सभी 12 अध्याय तैयार हैं — मॉक टेस्ट आज़माएँ!'
                : 'All 12 Chapters Unlocked — Try a Full-Syllabus Mock!'}
            </h2>
            <p className="mt-0.5 text-xs text-ink-secondary">
              {language === 'hi'
                ? `सभी ${overall.total} प्रश्नों में से 20 या 35 प्रश्नों का मिश्रित OMR टेस्ट दें।`
                : `Mix questions from all ${overall.total} items across every workbook topic in timed OMR mode.`}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onStartMixedQuiz(20)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#9333EA] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:brightness-105"
            >
              {language === 'hi' ? '20 प्रश्न टेस्ट →' : '20-Q Mock Test →'}
            </button>
            <button
              type="button"
              onClick={() => onStartMixedQuiz(35)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#FB923C]/60 bg-white px-4 py-2 text-xs font-semibold text-[#EA580C] transition-colors hover:bg-[#FFF0E5]"
            >
              {language === 'hi' ? '35 प्रश्न टेस्ट' : '35-Q Full Test'}
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
