import { useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { getChapterMeta } from '../data';
import { getReviewQuestions } from '../lib/quizEngine';
import type { GradeLevel, LanguageMode, Question, UserProgress } from '../types';

interface ReviewViewProps {
  allQuestions: Question[];
  progress: UserProgress;
  language: LanguageMode;
  activeGrade?: GradeLevel;
  onJumpToQuestion: (question: Question) => void;
  onPracticeMistakes: (questions: Question[]) => void;
  onStartHome: () => void;
}

type ReviewFilter = 'mistakes' | 'bookmarked' | 'answered';

export function ReviewView({
  allQuestions,
  progress,
  language,
  activeGrade = 3,
  onJumpToQuestion,
  onPracticeMistakes,
  onStartHome,
}: ReviewViewProps) {
  const [filter, setFilter] = useState<ReviewFilter>('mistakes');

  const mistakes = getReviewQuestions(allQuestions, progress, 'mistakes');
  const bookmarked = getReviewQuestions(allQuestions, progress, 'bookmarked');
  const answered = getReviewQuestions(allQuestions, progress, 'answered');

  const activeList =
    filter === 'mistakes'
      ? mistakes
      : filter === 'bookmarked'
        ? bookmarked
        : answered;

  const tabs: Array<{ id: ReviewFilter; en: string; hi: string; count: number }> = [
    { id: 'mistakes', en: 'Mistakes', hi: 'गलतियाँ', count: mistakes.length },
    { id: 'bookmarked', en: 'Bookmarked', hi: 'सहेजे गए', count: bookmarked.length },
    { id: 'answered', en: 'All Answered', hi: 'सभी हल किए', count: answered.length },
  ];

  return (
    <main className="mx-auto max-w-5xl px-4 py-7 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
            {language === 'hi' ? 'पुनरावृत्ति केंद्र' : 'Review & Mistakes'}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {language === 'hi'
              ? 'अपने गलत और सहेजे गए प्रश्नों को फिर से दोहराएँ और मजबूत बनाएँ।'
              : 'Revisit missed answers and bookmarked questions to lock in every concept.'}
          </p>
        </div>

        {filter === 'mistakes' && mistakes.length > 0 && (
          <button
            type="button"
            onClick={() => onPracticeMistakes(mistakes)}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-teal px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-dark"
          >
            <RotateCcw className="h-4 w-4" />
            <span>
              {language === 'hi'
                ? `गलतियों का अभ्यास (${mistakes.length})`
                : `Retry Mistakes (${mistakes.length})`}
            </span>
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div
        role="tablist"
        aria-label="Review filters"
        className="mt-6 flex flex-wrap gap-2 border-b border-line pb-3"
      >
        {tabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                active
                  ? 'bg-teal text-white'
                  : 'border border-line bg-surface text-ink-secondary hover:bg-surface-muted hover:text-ink'
              }`}
            >
              <span>{language === 'hi' ? tab.hi : tab.en}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[11px] font-bold leading-none tabular-nums ${
                  active ? 'bg-white/20 text-white' : 'bg-surface-muted text-ink-muted'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Empty state */}
      {activeList.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-line bg-surface p-10 text-center shadow-xs">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-soft text-teal">
            {filter === 'bookmarked' ? (
              <Bookmark className="h-6 w-6" />
            ) : (
              <ClipboardCheck className="h-6 w-6" />
            )}
          </span>
          <h2 className="mt-4 font-display text-lg font-bold text-ink">
            {filter === 'mistakes'
              ? language === 'hi'
                ? 'कोई गलत उत्तर नहीं!'
                : 'No mistakes to review yet'
              : filter === 'bookmarked'
                ? language === 'hi'
                  ? 'अभी कोई सहेजा गया प्रश्न नहीं'
                  : 'No bookmarked questions yet'
                : language === 'hi'
                  ? 'अभी कोई प्रश्न हल नहीं हुआ'
                  : 'No answered questions yet'}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-ink-secondary">
            {language === 'hi'
              ? 'अध्याय चुनकर अभ्यास शुरू करें — गलत उत्तर अपने आप यहाँ दिखाई देंगे।'
              : 'Jump into any chapter to start practicing. Any missed or bookmarked questions will appear right here.'}
          </p>
          <button
            type="button"
            onClick={onStartHome}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-dark"
          >
            <span>{language === 'hi' ? 'अध्याय देखें' : 'Browse Chapters'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {activeList.map((q) => {
            const meta = getChapterMeta(q.chapterId, activeGrade);
            const rec = progress.answers[q.id];
            const correctOpt = q.options.find((o) => o.key === q.correctKey);
            const chosenOpt = rec
              ? q.options.find((o) => o.key === rec.selectedKey)
              : undefined;

            return (
              <article
                key={q.id}
                className="rounded-2xl border border-line bg-surface p-4 shadow-xs sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-ink-muted tabular-nums">
                    Ch {q.chapterId}: {language === 'hi' ? meta?.titleHi : meta?.titleEn} · Q{q.number}
                  </span>
                  <div className="flex items-center gap-2">
                    {rec ? (
                      rec.isCorrect ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {language === 'hi' ? 'सही' : 'Correct'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-terracotta">
                          <XCircle className="h-3.5 w-3.5" />
                          {language === 'hi' ? 'गलत' : 'Missed'}
                        </span>
                      )
                    ) : null}
                    <button
                      type="button"
                      onClick={() => onJumpToQuestion(q)}
                      className="inline-flex items-center gap-1 font-semibold text-teal hover:underline"
                    >
                      <span>{language === 'hi' ? 'खोलें' : 'Open'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-2.5 space-y-1">
                  {language !== 'hi' && (
                    <h3 className="font-display text-base font-bold text-ink">
                      {q.promptEn}
                    </h3>
                  )}
                  {language !== 'en' && (
                    <p className="font-hindi text-sm font-medium text-amber">
                      {q.promptHi}
                    </p>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-line pt-3 text-xs">
                  {rec && !rec.isCorrect && (
                    <span className="text-terracotta">
                      <strong>{language === 'hi' ? 'आपका उत्तर:' : 'Your pick:'}</strong>{' '}
                      ({rec.selectedKey}) {chosenOpt?.text}
                    </span>
                  )}
                  <span className="text-emerald">
                    <strong>{language === 'hi' ? 'सही उत्तर:' : 'Correct:'}</strong>{' '}
                    ({q.correctKey}) {correctOpt?.text}
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                  {language === 'hi' ? q.explanationHi : q.explanationEn}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
