import { Check, CheckCircle2, RotateCcw, Timer, X } from 'lucide-react';
import { formatTimer } from '../lib/quizEngine';
import type {
  AnswerRecord,
  LanguageMode,
  OptionKey,
  PracticeMode,
  Question,
} from '../types';

interface OmrSheetProps {
  questions: Question[];
  currentIndex: number;
  language: LanguageMode;
  practiceMode: PracticeMode;
  guidedAnswers: Record<string, AnswerRecord>;
  examAnswers: Record<string, OptionKey>;
  examSubmitted: boolean;
  isMixedQuiz: boolean;
  elapsedSeconds: number;
  useTimer: boolean;
  onSelectIndex: (index: number) => void;
  onPickBubble: (questionId: string, key: OptionKey) => void;
  onPracticeModeChange: (mode: PracticeMode) => void;
  onSubmitExam: () => void;
  onResetCurrent: () => void;
}

const KEYS: OptionKey[] = ['A', 'B', 'C', 'D', 'E'];

export function OmrSheet({
  questions,
  currentIndex,
  language,
  practiceMode,
  guidedAnswers,
  examAnswers,
  examSubmitted,
  isMixedQuiz,
  elapsedSeconds,
  useTimer,
  onSelectIndex,
  onPickBubble,
  onPracticeModeChange,
  onSubmitExam,
  onResetCurrent,
}: OmrSheetProps) {
  const isExam = practiceMode === 'exam' || isMixedQuiz;
  const answeredCount = isExam
    ? questions.filter((q) => Boolean(examAnswers[q.id])).length
    : questions.filter((q) => Boolean(guidedAnswers[q.id])).length;

  const correctCount = isExam
    ? examSubmitted
      ? questions.filter((q) => examAnswers[q.id] === q.correctKey).length
      : 0
    : questions.filter((q) => guidedAnswers[q.id]?.isCorrect).length;

  return (
    <aside className="rounded-2xl border border-line bg-surface p-4 shadow-xs sm:p-5">
      <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
        <div>
          <h3 className="font-display text-base font-bold text-ink">
            {language === 'hi' ? 'OMR उत्तर पत्रक' : 'OMR Bubble Sheet'}
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
            {answeredCount} / {questions.length}{' '}
            {language === 'hi' ? 'भरे गए' : 'marked'}
            {(!isExam || examSubmitted) && answeredCount > 0 && (
              <>
                {' · '}
                <span className="font-semibold text-emerald">
                  {correctCount} {language === 'hi' ? 'सही' : 'correct'}
                </span>
              </>
            )}
          </p>
        </div>

        {isExam && useTimer && (
          <div className="flex items-center gap-1 rounded-lg border border-line bg-surface-muted px-2 py-1 font-mono text-xs font-semibold text-ink tabular-nums">
            <Timer className="h-3.5 w-3.5 text-teal" />
            <span>{formatTimer(elapsedSeconds)}</span>
          </div>
        )}
      </div>

      {/* Mode Switch (for chapter practice) */}
      {!isMixedQuiz && (
        <div
          role="group"
          aria-label="Practice mode"
          className="mt-3 grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface-muted p-1"
        >
          <button
            type="button"
            onClick={() => onPracticeModeChange('guided')}
            className={`rounded-lg py-1.5 text-xs font-semibold transition-all ${
              practiceMode === 'guided'
                ? 'bg-surface text-teal shadow-xs'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            {language === 'hi' ? 'तुरंत जाँच' : 'Guided'}
          </button>
          <button
            type="button"
            onClick={() => onPracticeModeChange('exam')}
            className={`rounded-lg py-1.5 text-xs font-semibold transition-all ${
              practiceMode === 'exam'
                ? 'bg-surface text-teal shadow-xs'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            {language === 'hi' ? 'OMR परीक्षा' : 'Exam Sheet'}
          </button>
        </div>
      )}

      {/* Compact legend */}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-ink-muted">
        {isExam && !examSubmitted ? (
          <>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-ink" />
              {language === 'hi' ? 'भरा हुआ' : 'Marked'}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full border border-line-strong bg-surface" />
              {language === 'hi' ? 'खाली' : 'Blank'}
            </span>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1 text-emerald">
              <Check className="h-3 w-3" />
              {language === 'hi' ? 'सही' : 'Correct'}
            </span>
            <span className="inline-flex items-center gap-1 text-terracotta">
              <X className="h-3 w-3" />
              {language === 'hi' ? 'गलत' : 'Incorrect'}
            </span>
          </>
        )}
      </div>

      {/* Scrollable authentic OMR bubble grid */}
      <div className="relative mt-3">
        <div className="max-h-[404px] space-y-1 overflow-y-auto pb-4 pr-1">
        {questions.map((q, idx) => {
          const isCurrent = idx === currentIndex;
          const guidedRec = guidedAnswers[q.id];
          const examPick = examAnswers[q.id];
          const selected = isExam ? examPick : guidedRec?.selectedKey;
          const reveal = isExam ? examSubmitted : Boolean(guidedRec);

          return (
            <div
              key={q.id}
              className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1 transition-colors ${
                isCurrent ? 'bg-teal-soft ring-1 ring-teal/35' : 'hover:bg-surface-muted'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectIndex(idx)}
                className="flex w-8 shrink-0 items-center justify-start gap-1 text-left font-mono text-xs font-semibold text-ink tabular-nums"
                aria-label={`Jump to question ${idx + 1}`}
              >
                <span>{String(idx + 1).padStart(2, '0')}</span>
              </button>

              <div className="flex items-center gap-1.5">
                {KEYS.map((key) => {
                  const hasOption = q.options.some((o) => o.key === key);
                  if (!hasOption) return null;

                  const isSelected = selected === key;
                  const isCorrectOpt = key === q.correctKey;

                  let styleClass =
                    'border-line-strong bg-surface text-ink-secondary hover:border-ink hover:text-ink';
                  if (reveal) {
                    if (isSelected && isCorrectOpt) {
                      styleClass = 'border-emerald bg-emerald text-white';
                    } else if (isSelected && !isCorrectOpt) {
                      styleClass = 'border-terracotta bg-terracotta text-white';
                    } else if (isCorrectOpt) {
                      styleClass = 'border-emerald bg-emerald-soft text-emerald';
                    }
                  } else if (isSelected) {
                    styleClass = 'border-ink bg-ink text-white';
                  }

                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={isExam && examSubmitted}
                      aria-label={`Question ${idx + 1} option ${key}`}
                      aria-pressed={isSelected}
                      onClick={() => {
                        onSelectIndex(idx);
                        onPickBubble(q.id, key);
                      }}
                      className={`flex h-6 w-6 items-center justify-center rounded-full border font-mono text-[11px] font-semibold transition-all disabled:cursor-default ${styleClass}`}
                    >
                      {key}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-surface to-transparent"
        />
      </div>

      {/* Footer actions */}
      <div className="mt-4 flex flex-col gap-2 border-t border-line pt-3">
        {isExam && !examSubmitted && (
          <button
            type="button"
            onClick={onSubmitExam}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-dark"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>
              {language === 'hi'
                ? `शीट जमा करें (${answeredCount}/${questions.length})`
                : `Submit OMR Sheet (${answeredCount}/${questions.length})`}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onResetCurrent}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>
            {isExam
              ? language === 'hi'
                ? 'नए सिरे से शुरू करें'
                : 'Restart Sheet'
              : language === 'hi'
                ? 'इस अध्याय को रीसेट करें'
                : 'Reset Chapter'}
          </span>
        </button>
      </div>
    </aside>
  );
}
