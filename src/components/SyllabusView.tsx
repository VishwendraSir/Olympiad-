import { useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Leaf,
  Lock,
  Trash2,
} from 'lucide-react';
import {
  BOOK_EXTRAS,
  GRADE_LEVELS,
  SWACHHATA_NOTE,
  getQuestionsForChapter,
  getQuestionsForGrade,
} from '../data';
import { computeChapterStats } from '../lib/quizEngine';
import type { ChapterMeta, GradeLevel, LanguageMode, UserProgress } from '../types';

interface SyllabusViewProps {
  activeGrade: GradeLevel;
  chapters: ChapterMeta[];
  progress: UserProgress;
  language: LanguageMode;
  onGradeChange: (grade: GradeLevel) => void;
  onStartChapter: (chapterId: number) => void;
  onResetAllProgress: () => void;
}

export function SyllabusView({
  activeGrade,
  chapters,
  progress,
  language,
  onGradeChange,
  onStartChapter,
  onResetAllProgress,
}: SyllabusViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <main className="mx-auto max-w-5xl px-4 py-7 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal">
            {activeGrade === 3
              ? 'IELO Practice Book · Class 3 · TheEduSphere'
              : `CBSE / ICSE / State Boards · Class ${activeGrade} Olympiad Syllabus`}
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold text-ink sm:text-3xl">
            {activeGrade === 3
              ? language === 'hi'
                ? 'पुस्तक विषय-सूची एवं पाठ्यक्रम'
                : 'Workbook Table of Contents'
              : language === 'hi'
                ? `कक्षा ${activeGrade} पाठ्यक्रम विषय-सूची`
                : `Class ${activeGrade} Syllabus Contents`}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {language === 'hi'
              ? `कक्षा ${activeGrade} के सभी 12 अध्यायों और पृष्ठ संख्याओं की पूरी सूची।`
              : `Complete 12-chapter Class ${activeGrade} syllabus synchronized with CBSE, ICSE & State Boards.`}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={language === 'hi' ? 'कक्षा चुनें' : 'Select class'}
          className="grid w-full grid-cols-2 gap-1 self-start rounded-xl border border-line bg-surface p-1 shadow-xs sm:inline-flex sm:w-auto sm:shrink-0 sm:flex-nowrap sm:self-auto"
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
                    ? 'bg-teal text-white shadow-xs'
                    : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
                }`}
              >
                <span>{language === 'hi' ? `कक्षा ${grade}` : `Class ${grade}`}</span>
                <span
                  className={`font-mono text-[10.5px] font-medium tabular-nums ${
                    active ? 'text-white/85' : 'text-ink-muted'
                  }`}
                >
                  {gCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Table of Contents */}
      <section className="mt-6 overflow-hidden rounded-3xl border border-line bg-surface shadow-xs">
        <div className="divide-y divide-line">
          {chapters.map((ch) => {
            const chQuestions = ch.available ? getQuestionsForChapter(ch.id, activeGrade) : [];
            const qCount = chQuestions.length;
            const stats = ch.available
              ? computeChapterStats(ch.id, chQuestions, progress.answers)
              : null;

            return (
              <div
                key={ch.id}
                className={`flex items-center justify-between gap-4 px-5 py-4 transition-colors ${
                  ch.available ? 'hover:bg-canvas' : 'bg-surface-muted/40 opacity-75'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-bold ${
                      ch.available
                        ? 'text-white'
                        : 'border border-line-strong bg-surface text-ink-muted'
                    }`}
                    style={ch.available ? { backgroundColor: ch.accentHex } : undefined}
                  >
                    {String(ch.id).padStart(2, '0')}
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <h2 className="font-display text-base font-bold text-ink">
                        {language === 'hi' ? ch.titleHi : ch.titleEn}
                      </h2>
                      {language === 'both' && (
                        <span className="font-hindi text-xs font-semibold text-amber">
                          {ch.titleHi}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                      {language === 'hi' ? `पृष्ठ ${ch.bookPage}` : `Page ${ch.bookPage}`}
                      {ch.available && stats && (
                        <>
                          {' · '}
                          {qCount} {language === 'hi' ? 'प्रश्न' : 'questions'}
                          {stats.answered > 0 && (
                            <>
                              {' · '}
                              <span className="font-semibold text-emerald">
                                {stats.answered}/{qCount} ({stats.accuracy}%)
                              </span>
                            </>
                          )}
                        </>
                      )}
                    </p>
                  </div>
                </div>

                {ch.available ? (
                  <button
                    type="button"
                    onClick={() => onStartChapter(ch.id)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-teal-soft px-3.5 py-2 text-xs font-semibold text-teal transition-colors hover:bg-teal hover:text-white"
                  >
                    {stats && stats.answered === stats.total && stats.total > 0 ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : null}
                    <span>{language === 'hi' ? 'अभ्यास' : 'Practice'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-ink-muted">
                    <Lock className="h-3.5 w-3.5" />
                    <span>{language === 'hi' ? 'शीघ्र' : 'Upcoming'}</span>
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Back-of-book sections (Class 3 workbook only) */}
        {activeGrade === 3 && (
          <div className="border-t border-line bg-canvas px-5 py-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ink-secondary">
              <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                <BookMarked className="h-4 w-4 text-teal" />
                {language === 'hi' ? 'पुस्तक के अन्य भाग:' : 'Workbook Extras:'}
              </span>
              {BOOK_EXTRAS.map((extra) => (
                <span key={extra.en} className="tabular-nums">
                  {language === 'hi' ? extra.hi : extra.en} · p.{extra.page}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Bilingual Quick Grammar Cheat-Sheet (Grade-Specific) */}
      <section className="mt-8">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-teal" />
          <h2 className="font-display text-xl font-bold text-ink">
            {language === 'hi'
              ? `त्वरित व्याकरण मार्गदर्शिका (कक्षा ${activeGrade})`
              : `Quick Grammar Cheat-Sheet (Class ${activeGrade})`}
          </h2>
        </div>

        {activeGrade === 1 && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <h3 className="font-display text-base font-bold text-teal">
                {language === 'hi' ? '5 स्वर (Vowels) और A / An' : '5 Vowels & A / An'}
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs text-ink-secondary">
                <li>
                  <strong className="text-ink">Vowels:</strong>{' '}
                  <span className="font-mono text-ink">A, E, I, O, U</span> (26 letters total)
                </li>
                <li>
                  <strong className="text-ink">An</strong> — {language === 'hi' ? 'स्वर से शुरू:' : 'vowel sound:'}{' '}
                  <span className="font-mono text-ink">an apple, an egg, an owl</span>
                </li>
                <li>
                  <strong className="text-ink">A</strong> — {language === 'hi' ? 'व्यंजन से शुरू:' : 'consonant sound:'}{' '}
                  <span className="font-mono text-ink">a ball, a cat, a kite</span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <h3 className="font-display text-base font-bold text-amber">
                {language === 'hi' ? 'एक और अनेक (One & Many)' : 'One & Many Pairs'}
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono text-xs text-ink">
                <span>cat → cats</span>
                <span>bus → buses</span>
                <span>box → boxes</span>
                <span>mango → mangoes</span>
                <span>child → children</span>
                <span>tooth → teeth</span>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <h3 className="font-display text-base font-bold text-emerald">
                {language === 'hi' ? 'He / She / It व This / That' : 'He / She / It & Pointing Words'}
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs text-ink-secondary">
                <li><strong className="text-ink">He</strong> (boy) · <strong className="text-ink">She</strong> (girl) · <strong className="text-ink">It</strong> (thing/animal)</li>
                <li><strong className="text-ink">Near:</strong> <span className="font-mono text-ink">This (1) · These (many)</span></li>
                <li><strong className="text-ink">Far:</strong> <span className="font-mono text-ink">That (1) · Those (many)</span></li>
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <h3 className="font-display text-base font-bold text-teal">
                {language === 'hi' ? 'Is / Am / Are और स्थान शब्द' : 'Is / Am / Are & Position Words'}
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs text-ink-secondary">
                <li><strong className="text-ink">I</strong> am / have · <strong className="text-ink">He/She/It</strong> is / has · <strong className="text-ink">We/They</strong> are / have</li>
                <li><strong className="text-ink">Place:</strong> <span className="font-mono text-ink">in, on, under, near, behind, over</span></li>
                <li><strong className="text-ink">Sentence:</strong> Capital letter + <span className="font-mono text-ink">(.)</span> or <span className="font-mono text-ink">(?)</span></li>
              </ul>
            </div>
          </div>
        )}

        {activeGrade === 2 && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <h3 className="font-display text-base font-bold text-teal">
                {language === 'hi' ? 'स्वर (Vowels) और A / An / The' : 'Vowels & A / An / The'}
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs text-ink-secondary">
                <li>
                  <strong className="text-ink">5 Vowels:</strong>{' '}
                  <span className="font-mono text-ink">A, E, I, O, U</span> (21 Consonants)
                </li>
                <li>
                  <strong className="text-ink">An</strong> — {language === 'hi' ? 'स्वर ध्वनि:' : 'vowel sound:'}{' '}
                  <span className="font-mono text-ink">an apple, an owl, an hour</span>
                </li>
                <li>
                  <strong className="text-ink">A</strong> — {language === 'hi' ? 'व्यंजन ध्वनि:' : 'consonant sound:'}{' '}
                  <span className="font-mono text-ink">a book, a kite, a uniform</span>
                </li>
                <li>
                  <strong className="text-ink">The</strong> — {language === 'hi' ? 'अनोखी/खास वस्तुएँ:' : 'unique things:'}{' '}
                  <span className="font-mono text-ink">the Sun, the Moon, the sky</span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <h3 className="font-display text-base font-bold text-amber">
                {language === 'hi' ? 'एकवचन → बहुवचन नियम' : 'One → Many Rules'}
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono text-xs text-ink">
                <span>book → books</span>
                <span>bus → buses</span>
                <span>baby → babies</span>
                <span>leaf → leaves</span>
                <span>child → children</span>
                <span>tooth → teeth</span>
                <span>mouse → mice</span>
                <span>sheep → sheep</span>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <h3 className="font-display text-base font-bold text-emerald">
                {language === 'hi' ? 'Is / Am / Are और Has / Have' : 'Helping Verbs'}
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs text-ink-secondary">
                <li>
                  <strong className="text-ink">I</strong> → <span className="font-mono text-ink">am / was / have</span>
                </li>
                <li>
                  <strong className="text-ink">He / She / It</strong> → <span className="font-mono text-ink">is / was / has</span>
                </li>
                <li>
                  <strong className="text-ink">We / You / They</strong> → <span className="font-mono text-ink">are / were / have</span>
                </li>
                <li>
                  <strong className="text-ink">Near / Far:</strong> <span className="font-mono text-ink">this–these · that–those</span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <h3 className="font-display text-base font-bold text-teal">
                {language === 'hi' ? 'वाक्य, विराम चिह्न व स्थान शब्द' : 'Sentences & Position Words'}
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs text-ink-secondary">
                <li>
                  <strong className="text-ink">Statement</strong> → full stop (<span className="font-mono text-ink">.</span>) ·{' '}
                  <strong className="text-ink">Question</strong> → (<span className="font-mono text-ink">?</span>)
                </li>
                <li>
                  <strong className="text-ink">and</strong> ({language === 'hi' ? 'और' : 'add'}) ·{' '}
                  <strong className="text-ink">but</strong> ({language === 'hi' ? 'लेकिन' : 'opposite'}) ·{' '}
                  <strong className="text-ink">or</strong> ({language === 'hi' ? 'या' : 'choice'})
                </li>
                <li>
                  <strong className="text-ink">Place:</strong> <span className="font-mono text-ink">in, on, under, over, behind, near, between</span>
                </li>
                <li>
                  <strong className="text-ink">Time:</strong> <span className="font-mono text-ink">at 7 o&apos;clock · on Sunday · in May</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {activeGrade === 3 && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
            <h3 className="font-display text-base font-bold text-teal">
              {language === 'hi' ? 'A, An और The के नियम' : 'A, An & The Sound Rule'}
            </h3>
            <p className="mt-1 text-xs text-ink-muted">
              {language === 'hi'
                ? 'अक्षर नहीं, पहली ध्वनि सुनकर चुनें:'
                : 'Choose by first sound, not spelling:'}
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-ink-secondary">
              <li>
                <strong className="text-ink">A</strong> — {language === 'hi' ? 'व्यंजन ध्वनि:' : 'consonant sound:'}{' '}
                <span className="font-mono text-xs text-ink">a house, a European, a unicorn</span>
              </li>
              <li>
                <strong className="text-ink">An</strong> — {language === 'hi' ? 'स्वर ध्वनि:' : 'vowel sound:'}{' '}
                <span className="font-mono text-xs text-ink">an umbrella, an hour, an unhappy man</span>
              </li>
              <li>
                <strong className="text-ink">The</strong> — {language === 'hi' ? 'निश्चित / बहुवचन:' : 'specific / plural:'}{' '}
                <span className="font-mono text-xs text-ink">the visitors, the visitor</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
            <h3 className="font-display text-base font-bold text-amber">
              {language === 'hi' ? 'प्रमुख अनियमित बहुवचन' : 'Irregular Plurals'}
            </h3>
            <p className="mt-1 text-xs text-ink-muted">
              {language === 'hi'
                ? 'जिनमें सामान्य "-s" नहीं लगता:'
                : 'Words that do not just add "-s":'}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono text-xs text-ink">
              <span>child → children</span>
              <span>tooth → teeth</span>
              <span>foot → feet</span>
              <span>mouse → mice</span>
              <span>woman → women</span>
              <span>knife → knives</span>
              <span>fox → foxes</span>
              <span>fish → fish</span>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
            <h3 className="font-display text-base font-bold text-teal">
              {language === 'hi' ? 'पुल्लिंग ↔ स्त्रीलिंग जोड़े' : 'Gender Pairs'}
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono text-xs text-ink">
              <span>nephew ↔ niece</span>
              <span>wizard ↔ witch</span>
              <span>horse ↔ mare</span>
              <span>fox ↔ vixen</span>
              <span>bull ↔ cow</span>
              <span>cock ↔ hen</span>
              <span>widower ↔ widow</span>
              <span>hero ↔ heroine</span>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
            <h3 className="font-display text-base font-bold text-emerald">
              {language === 'hi' ? 'समूहवाचक संज्ञाएँ' : 'Collective Nouns'}
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-ink-secondary">
              <span><strong className="text-ink">class</strong> of students</span>
              <span><strong className="text-ink">army</strong> of soldiers</span>
              <span><strong className="text-ink">choir</strong> of singers</span>
              <span><strong className="text-ink">crew</strong> of sailors</span>
              <span><strong className="text-ink">band</strong> of musicians</span>
              <span><strong className="text-ink">troupe</strong> of dancers</span>
              <span><strong className="text-ink">crowd</strong> of spectators</span>
              <span><strong className="text-ink">team</strong> of players</span>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
            <h3 className="font-display text-base font-bold text-teal">
              {language === 'hi' ? 'प्रीपोज़िशन सूत्र (Ch 7)' : 'Preposition Clues (Ch 7)'}
            </h3>
            <ul className="mt-3 space-y-1.5 text-xs text-ink-secondary">
              <li>
                <strong className="text-ink">between</strong> (2) ·{' '}
                <strong className="text-ink">among</strong> (3+)
              </li>
              <li>
                <strong className="text-ink">at</strong> 3 p.m. ·{' '}
                <strong className="text-ink">in</strong> July ·{' '}
                <strong className="text-ink">on</strong> vacation
              </li>
              <li>
                <strong className="text-ink">in</strong> the country ·{' '}
                <strong className="text-ink">on</strong> an island
              </li>
              <li>
                afraid <strong className="text-ink">of</strong> · tired{' '}
                <strong className="text-ink">of</strong> · fond{' '}
                <strong className="text-ink">of</strong>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
            <h3 className="font-display text-base font-bold text-amber">
              {language === 'hi' ? 'काल व विशेषण नियम (Ch 9–11)' : 'Tenses & Degrees (Ch 9–11)'}
            </h3>
            <ul className="mt-3 space-y-1.5 text-xs text-ink-secondary">
              <li>
                <strong className="text-ink">do / does / did / shall</strong> → base verb (V1)
              </li>
              <li>
                <strong className="text-ink">yesterday / ago</strong> → V2 (won, caught, drew)
              </li>
              <li>
                Compare 2 + <strong className="text-ink">than</strong> →{' '}
                <span className="font-mono text-ink">-er / more</span>
              </li>
              <li>
                Compare all →{' '}
                <span className="font-mono text-ink">the -est / the most</span>
              </li>
            </ul>
          </div>
        </div>
        )}

        {activeGrade === 4 && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <h3 className="font-display text-base font-bold text-teal">
                {language === 'hi' ? 'निर्धारक (Much / Many / A Few / A Little)' : 'Determiners & Quantifiers'}
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs text-ink-secondary">
                <li><strong className="text-ink">many / a few</strong> — {language === 'hi' ? 'गणनीय बहुवचन:' : 'countable plural:'} <span className="font-mono text-ink">many books, a few apples</span></li>
                <li><strong className="text-ink">much / a little</strong> — {language === 'hi' ? 'अगणनीय संज्ञा:' : 'uncountable nouns:'} <span className="font-mono text-ink">much water, a little sugar</span></li>
                <li><strong className="text-ink">some</strong> (positive) · <strong className="text-ink">any</strong> (questions / negative)</li>
                <li><strong className="text-ink">No article</strong>: {language === 'hi' ? 'भाववाचक संज्ञाएँ' : 'general abstract nouns'} (<span className="font-mono text-ink">honesty</span>)</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <h3 className="font-display text-base font-bold text-amber">
                {language === 'hi' ? 'Since और For (समय के नियम)' : 'Prepositions: Since vs For'}
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs text-ink-secondary">
                <li><strong className="text-ink">since</strong> — {language === 'hi' ? 'निश्चित प्रारंभ बिंदु:' : 'starting point:'} <span className="font-mono text-ink">since Monday, since 2020</span></li>
                <li><strong className="text-ink">for</strong> — {language === 'hi' ? 'कुल अवधि:' : 'duration:'} <span className="font-mono text-ink">for two hours, for five days</span></li>
                <li><strong className="text-ink">into</strong> — {language === 'hi' ? 'अंदर गति' : 'motion inside'} · <strong className="text-ink">across</strong> — {language === 'hi' ? 'इस पार से उस पार' : 'side to side'}</li>
                <li><strong className="text-ink">between</strong> (2) · <strong className="text-ink">among</strong> (3+)</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <h3 className="font-display text-base font-bold text-emerald">
                {language === 'hi' ? 'विशेषण की डिग्रियाँ व क्रम' : 'Degrees & Adjective Order'}
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono text-xs text-ink">
                <span>good → better → best</span>
                <span>bad → worse → worst</span>
                <span>tall → taller → tallest</span>
                <span>helpful → more / most</span>
              </div>
              <p className="mt-3 text-xs text-ink-secondary">
                {language === 'hi' ? 'क्रम:' : 'Order:'}{' '}
                <strong className="text-ink">Size → Age → Colour → Noun</strong>{' '}
                (<span className="font-mono text-ink">big old red car</span>)
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <h3 className="font-display text-base font-bold text-teal">
                {language === 'hi' ? 'संयोजक एवं मॉडल्स' : 'Conjunctions & Modals'}
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs text-ink-secondary">
                <li><strong className="text-ink">because</strong> ({language === 'hi' ? 'कारण' : 'reason'}) · <strong className="text-ink">so</strong> ({language === 'hi' ? 'परिणाम' : 'result'}) · <strong className="text-ink">but</strong> ({language === 'hi' ? 'विरोध' : 'contrast'})</li>
                <li><strong className="text-ink">can / could</strong> — {language === 'hi' ? 'योग्यता / विनम्र अनुरोध' : 'ability / polite request'}</li>
                <li><strong className="text-ink">may</strong> — {language === 'hi' ? 'अनुमति / संभावना' : 'permission / possibility'}</li>
                <li><strong className="text-ink">must / should</strong> — {language === 'hi' ? 'अनिवार्यता / सलाह' : 'strong rule / advice'}</li>
              </ul>
            </div>
          </div>
        )}

        {activeGrade === 5 && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <h3 className="font-display text-base font-bold text-teal">
                {language === 'hi' ? 'समध्वनि शब्द एवं उपसर्ग' : 'Homophones & Prefixes'}
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs text-ink-secondary">
                <li><span className="font-mono text-ink">stationery</span> ({language === 'hi' ? 'कागज़-कलम' : 'pens/paper'}) vs <span className="font-mono text-ink">stationary</span> ({language === 'hi' ? 'स्थिर' : 'still'})</li>
                <li><span className="font-mono text-ink">counsel</span> ({language === 'hi' ? 'सलाह' : 'advice'}) vs <span className="font-mono text-ink">council</span> ({language === 'hi' ? 'परिषद' : 'group'})</li>
                <li><strong className="text-ink">im-</strong> (p/m): <span className="font-mono text-ink">impossible</span> · <strong className="text-ink">il-</strong> (l): <span className="font-mono text-ink">illegal</span></li>
                <li><strong className="text-ink">ir-</strong> (r): <span className="font-mono text-ink">irregular</span> · <strong className="text-ink">dis-</strong>: <span className="font-mono text-ink">dishonest</span></li>
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <h3 className="font-display text-base font-bold text-amber">
                {language === 'hi' ? 'Few / A Few व युग्म संयोजक' : 'Quantifiers & Correlatives'}
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs text-ink-secondary">
                <li><strong className="text-ink">a little / a few</strong> = {language === 'hi' ? 'थोड़ा पर पर्याप्त' : 'some (positive)'}</li>
                <li><strong className="text-ink">little / few</strong> = {language === 'hi' ? 'न के बराबर' : 'almost none (negative)'}</li>
                <li><strong className="text-ink">not only ... but also</strong> · <strong className="text-ink">neither ... nor</strong></li>
                <li><strong className="text-ink">although</strong> ({language === 'hi' ? 'यद्यपि' : 'contrast'}) · <strong className="text-ink">unless</strong> ({language === 'hi' ? 'यदि नहीं' : 'if not'})</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <h3 className="font-display text-base font-bold text-emerald">
                {language === 'hi' ? 'कर्ता-क्रिया मेल व Apostrophe' : 'Subject-Verb & Apostrophe'}
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs text-ink-secondary">
                <li><strong className="text-ink">Each / One of / A pair of</strong> → {language === 'hi' ? 'एकवचन क्रिया' : 'singular verb'} (<span className="font-mono text-ink">is / was / has</span>)</li>
                <li><strong className="text-ink">neither...nor</strong> → {language === 'hi' ? 'पास वाले कर्ता के अनुसार' : 'agrees with nearer subject'}</li>
                <li>{language === 'hi' ? 'अंत में "s" वाला बहुवचन:' : 'Plural ending in "s":'} <span className="font-mono text-ink">boys' hostel</span></li>
                <li>{language === 'hi' ? 'बिना "s" वाला बहुवचन:' : 'Irregular plural:'} <span className="font-mono text-ink">children's park</span></li>
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
              <h3 className="font-display text-base font-bold text-teal">
                {language === 'hi' ? 'Active–Passive व Indirect Speech' : 'Voice & Reported Speech'}
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs text-ink-secondary">
                <li><span className="font-mono text-ink">writes → is/are written</span> · <span className="font-mono text-ink">cooked → was/were cooked</span></li>
                <li><span className="font-mono text-ink">"I am" → he/she was</span> · <span className="font-mono text-ink">"will" → would</span></li>
                <li><span className="font-mono text-ink">tomorrow → the next day</span></li>
                <li>{language === 'hi' ? 'शाश्वत सत्य का काल नहीं बदलता:' : 'Universal truth stays present:'} <span className="font-mono text-ink">sun rises</span></li>
              </ul>
            </div>
          </div>
        )}
      </section>

      {/* Bilingual Reading Note inspired by opening workbook page */}
      <section className="mt-6 rounded-3xl border border-emerald/25 bg-emerald-soft/70 p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald text-white">
            <Leaf className="h-5 w-5" />
          </span>
          <div className="space-y-1.5">
            <h2 className="font-display text-lg font-bold text-ink">
              {language === 'hi' ? SWACHHATA_NOTE.titleHi : SWACHHATA_NOTE.titleEn}
              {language === 'both' && (
                <span className="ml-2 font-hindi text-base font-semibold text-emerald">
                  — {SWACHHATA_NOTE.titleHi}
                </span>
              )}
            </h2>
            {language !== 'hi' && (
              <p className="text-sm leading-relaxed text-ink-secondary">
                {SWACHHATA_NOTE.en}
              </p>
            )}
            {language !== 'en' && (
              <p className="font-hindi text-sm leading-relaxed text-ink-secondary">
                {SWACHHATA_NOTE.hi}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Safe local progress reset */}
      <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5">
        <div>
          <h3 className="font-display text-sm font-bold text-ink">
            {language === 'hi' ? 'सहेजी गई प्रगति' : 'Saved Practice Progress'}
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted">
            {language === 'hi'
              ? 'आपका सारा अभ्यास इसी डिवाइस के ब्राउज़र में सुरक्षित रहता है।'
              : 'All answers, streaks, and bookmarks are saved locally in this browser.'}
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink-secondary transition-colors hover:border-terracotta/50 hover:text-terracotta"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{language === 'hi' ? 'सभी प्रगति मिटाएँ' : 'Reset All Progress'}</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onResetAllProgress();
                setConfirmReset(false);
              }}
              className="rounded-xl bg-terracotta px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
            >
              {language === 'hi' ? 'हाँ, रीसेट करें' : 'Confirm Reset'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-xl border border-line px-3.5 py-2 text-xs font-semibold text-ink-secondary hover:bg-surface-muted"
            >
              {language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
