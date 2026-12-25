import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  ClipboardCheck,
  Download,
  Share2,
  MessageCircle,
  Facebook,
  Compass,
  Flame,
  Layers,
  ListOrdered,
  RefreshCw,
  Volume2,
  X,
} from 'lucide-react';
import { VOCAB_SCENES } from '../data/scenes';
import {
  getAllSceneObjects,
  getDailyWordIndex,
  isWordSaved,
} from '../lib/dictionaryEngine';
import { canSpeak, speakEnglish, speakHindi } from '../lib/speech';
import type { AppView, GradeLevel, LanguageMode, UserProgress } from '../types';

interface TopBarProps {
  view: AppView;
  language: LanguageMode;
  mistakeCount: number;
  activeGrade?: GradeLevel;
  progress: UserProgress;
  gradeSolvedCount: number;
  gradeTotalCount: number;
  onNavigate: (view: AppView) => void;
  onLanguageChange: (mode: LanguageMode) => void;
  onToggleSavedWord: (wordId: string) => void;
  onOpenScenes: () => void;
}

const NAV_ITEMS: Array<{
  id: AppView;
  en: string;
  hi: string;
  icon: typeof Compass;
}> = [
  { id: 'home', en: 'Chapters', hi: 'अध्याय', icon: Compass },
  { id: 'learn', en: 'Learn', hi: 'सीखें', icon: Layers },
  { id: 'practice', en: 'Practice', hi: 'अभ्यास', icon: BookOpen },
  { id: 'review', en: 'Review', hi: 'दोहराएँ', icon: ClipboardCheck },
  { id: 'syllabus', en: 'Syllabus', hi: 'पाठ्यक्रम', icon: ListOrdered },
];

const LANG_OPTIONS: Array<{ id: LanguageMode; label: string; aria: string }> = [
  { id: 'en', label: 'EN', aria: 'English mode' },
  { id: 'both', label: 'EN+हिं', aria: 'Bilingual English and Hindi mode' },
  { id: 'hi', label: 'हिं', aria: 'Hindi mode' },
];

export function TopBar({
  view,
  language,
  mistakeCount,
  activeGrade = 3,
  progress,
  gradeSolvedCount,
  gradeTotalCount,
  onNavigate,
  onLanguageChange,
  onToggleSavedWord,
  onOpenScenes,
}: TopBarProps) {
  const allWords = useMemo(() => getAllSceneObjects(VOCAB_SCENES), []);
  const [wordOffset, setWordOffset] = useState(0);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [installHint, setInstallHint] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const baseDailyIdx = useMemo(() => getDailyWordIndex(allWords.length), [allWords.length]);
  const activeWord = allWords[(baseDailyIdx + wordOffset) % Math.max(1, allWords.length)];
  const activeWordSaved = activeWord ? isWordSaved(progress, activeWord.id) : false;

  const masteryPct =
    gradeTotalCount > 0 ? Math.min(100, Math.round((gradeSolvedCount / gradeTotalCount) * 100)) : 0;

  const labelFor = (en: string, hi: string) => (language === 'hi' ? hi : en);

  useEffect(() => {
    const handleInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    window.addEventListener('appinstalled', () => {
      setInstallPrompt(null);
      setInstallHint(false);
    });
    return () => window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
  }, []);

  const appUrl = 'https://vishwendrasir.github.io/Olympiad-/';
  const appTitle = 'Wonder World Bilingual Olympiad';
  const shareText = 'Try Wonder World Bilingual English Olympiad practice for Classes 3, 4 and 5.';

  const handleInstallApp = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice?.outcome === 'accepted') setInstallPrompt(null);
      return;
    }
    setInstallHint(true);
  };

  const handleShareApp = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: appTitle, text: shareText, url: appUrl });
        return;
      } catch (error) {
        if ((error as Error).name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(appUrl);
      window.alert(language === 'hi' ? 'ऐप लिंक कॉपी हो गया।' : 'App link copied.');
    } catch {
      window.prompt(language === 'hi' ? 'ऐप लिंक कॉपी करें:' : 'Copy app link:', appUrl);
    }
  };

  const openSocialShare = (platform: 'whatsapp' | 'facebook') => {
    const url = platform === 'whatsapp'
      ? `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + appUrl)}`
      : `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(appUrl)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Subtle scroll elevation so the sticky header feels grounded and executive
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Dismiss Daily Word popover on outside click or Escape key
  useEffect(() => {
    if (!popoverOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPopoverOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [popoverOpen]);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 ${
        isScrolled
          ? 'bg-surface/95 shadow-[0_10px_28px_-18px_rgba(91,33,182,0.3)] backdrop-blur-md'
          : 'bg-surface/85 backdrop-blur-sm'
      }`}
    >
      {/* Signature top editorial hairline */}
      <div
        aria-hidden="true"
        className="h-[3.5px] w-full bg-gradient-to-r from-[#5B21B6] via-[#9333EA] to-[#F97316]"
      />

      <div className="mx-auto flex h-[66px] max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Zone 1: Custom Wonder World Brand Crest */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="group flex shrink-0 items-center gap-2.5 text-left transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
        >
          <span
            aria-hidden="true"
            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6D28D9] via-[#9333EA] to-[#F97316] text-white shadow-[0_6px_16px_-5px_rgba(109,40,217,0.55)] ring-1 ring-white/25 transition-transform duration-200 group-hover:-translate-y-0.5"
          >
            <svg
              viewBox="0 0 28 28"
              className="h-6 w-6"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Open book pages */}
              <path
                d="M4.5 9.5C7.6 8.6 11 9.2 14 11.4C17 9.2 20.4 8.6 23.5 9.5V20.5C20.4 19.6 17 20.1 14 22.3C11 20.1 7.6 19.6 4.5 20.5V9.5Z"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <path
                d="M14 11.4V22.3"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              {/* Rising dawn spark (amber accent) */}
              <path
                d="M14 3.5L15 6L17.5 7L15 8L14 10.5L13 8L10.5 7L13 6L14 3.5Z"
                fill="#FCD34D"
              />
            </svg>
          </span>

          <span className="flex flex-col leading-none">
            <span className="whitespace-nowrap font-display text-[17px] font-bold tracking-tight text-ink sm:text-[19px]">
              {language === 'hi' ? 'वंडर वर्ल्ड' : 'Wonder World'}
            </span>
            <span className="mt-1 hidden items-center gap-1.5 whitespace-nowrap text-[11px] font-medium text-ink-muted sm:flex">
              <span className={language === 'both' ? 'font-hindi text-amber' : ''}>
                {language === 'en'
                  ? 'Bilingual Olympiad'
                  : language === 'hi'
                    ? 'द्विभाषी ओलंपियाड'
                    : 'वंडर वर्ल्ड'}
              </span>
              <span aria-hidden="true" className="text-line-strong">
                ·
              </span>
              <span>{language === 'hi' ? `कक्षा ${activeGrade}` : `Class ${activeGrade}`}</span>
            </span>
          </span>
        </button>

        {/* Zone 2: Clean Editorial Underline Navigation (Desktop) */}
        <nav
          aria-label="Main navigation"
          className="hidden h-full items-center gap-1 lg:gap-2 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex h-full shrink-0 items-center gap-1 whitespace-nowrap px-3 text-[13.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-teal ${
                  active ? 'text-teal' : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <span>{labelFor(item.en, item.hi)}</span>
                {item.id === 'review' && mistakeCount > 0 && (
                  <span className="ml-0.5 font-mono text-[11px] font-bold text-terracotta tabular-nums">
                    {mistakeCount}
                  </span>
                )}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2.5 bottom-0 h-[2.5px] rounded-t-full bg-teal"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Special Hook (Interactive Word of the Day) + Streak + Language Switch */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {progress.currentStreak > 0 && (
            <div
              title={
                language === 'hi'
                  ? `लगातार सही उत्तर: ${progress.currentStreak}`
                  : `Current streak: ${progress.currentStreak}`
              }
              className="hidden items-center gap-1 font-mono text-xs font-bold text-amber tabular-nums xl:flex"
            >
              <Flame className="h-3.5 w-3.5 fill-amber/20 text-amber" />
              <span>{progress.currentStreak}</span>
            </div>
          )}

          {/* Special Interactive Hook: Daily Bilingual Word */}
          {activeWord && (
            <div ref={popoverRef} className="relative">
              <button
                type="button"
                onClick={() => setPopoverOpen((prev) => !prev)}
                aria-expanded={popoverOpen}
                aria-haspopup="dialog"
                aria-label={
                  language === 'hi'
                    ? `आज का शब्द: ${activeWord.wordHi}`
                    : `Word of the Day: ${activeWord.wordEn}`
                }
                className={`group flex h-9 items-center gap-2 whitespace-nowrap rounded-xl border px-2.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber sm:px-3 ${
                  popoverOpen
                    ? 'border-amber/60 bg-amber-soft text-ink shadow-xs'
                    : 'border-amber/35 bg-amber-soft/65 text-ink hover:border-amber/60 hover:bg-amber-soft'
                }`}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-amber text-[11px] font-bold text-white">
                  {language === 'hi' ? 'अ' : 'Aa'}
                </span>
                <span className="hidden max-w-[132px] truncate text-xs font-semibold sm:inline">
                  {language === 'hi' ? activeWord.wordHi : activeWord.wordEn}
                </span>
              </button>

              {/* Floating Daily Word Card Popover */}
              {popoverOpen && (
                <div
                  role="dialog"
                  aria-label={language === 'hi' ? 'आज का शब्द' : 'Word of the Day'}
                  className="animate-card-enter fixed inset-x-4 top-[76px] z-50 rounded-2xl border border-line bg-surface p-4 shadow-[0_20px_50px_-16px_rgba(91,33,182,0.28)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2.5 sm:w-[320px] sm:p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-[11px] font-semibold text-amber">
                      {language === 'hi' ? 'आज का शब्द' : 'Word of the Day'}
                      <span className="mx-1.5 text-line-strong">·</span>
                      <span className="font-normal text-ink-muted">
                        {language === 'hi'
                          ? activeWord.partOfSpeech.hi
                          : activeWord.partOfSpeech.en}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPopoverOpen(false)}
                      aria-label={language === 'hi' ? 'बंद करें' : 'Close'}
                      className="-mr-1 -mt-1 rounded-lg p-1 text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 space-y-0.5">
                    <p className="font-display text-2xl font-bold tracking-tight text-ink">
                      {activeWord.wordEn}
                    </p>
                    <p className="font-hindi text-xl font-bold text-amber">
                      {activeWord.wordHi}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {activeWord.transliteration} ·{' '}
                      <span className="font-mono">{activeWord.phonetic}</span>
                    </p>
                  </div>

                  <div className="mt-3 space-y-1 border-t border-line pt-3 text-xs leading-relaxed">
                    <p className="font-medium text-ink">“{activeWord.exampleEn}”</p>
                    <p className="font-hindi text-ink-secondary">“{activeWord.exampleHi}”</p>
                  </div>

                  {canSpeak() && (
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => speakEnglish(activeWord.wordEn)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
                      >
                        <Volume2 className="h-3.5 w-3.5 text-teal" />
                        <span>{language === 'hi' ? 'EN सुनें' : 'Listen EN'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => speakHindi(activeWord.wordHi)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
                      >
                        <Volume2 className="h-3.5 w-3.5 text-amber" />
                        <span>{language === 'hi' ? 'हिं सुनें' : 'Listen HI'}</span>
                      </button>
                    </div>
                  )}

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleSavedWord(activeWord.id)}
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                        activeWordSaved
                          ? 'border border-emerald/40 bg-emerald-soft text-emerald hover:bg-emerald/15'
                          : 'bg-teal text-white hover:bg-teal-dark'
                      }`}
                    >
                      {activeWordSaved ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5" />
                          <span>{language === 'hi' ? 'सहेजा गया' : 'Saved'}</span>
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="h-3.5 w-3.5" />
                          <span>{language === 'hi' ? 'शब्दकोश में जोड़ें' : 'Save Word'}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setWordOffset((o) => o + 1)}
                      aria-label={language === 'hi' ? 'अगला शब्द' : 'Next word'}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>{language === 'hi' ? 'अगला' : 'Next'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setPopoverOpen(false);
                      onOpenScenes();
                    }}
                    className="mt-3 flex w-full items-center justify-between border-t border-line pt-2.5 text-xs font-semibold text-teal transition-opacity hover:opacity-80"
                  >
                    <span>
                      {language === 'hi'
                        ? `दृश्य खोजें (${progress.savedWords.length}/${allWords.length} सहेजे)`
                        : `Explore Scenes (${progress.savedWords.length}/${allWords.length} saved)`}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Hairline divider on larger screens */}
          <span aria-hidden="true" className="hidden h-5 w-px bg-line sm:block" />

          {/* Compact Bilingual Toggle */}
          <div
            role="group"
            aria-label="Language mode"
            className="flex shrink-0 items-center rounded-lg border border-line bg-surface-muted p-0.5"
          >
            {LANG_OPTIONS.map((opt) => {
              const active = language === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-label={opt.aria}
                  aria-pressed={active}
                  onClick={() => onLanguageChange(opt.id)}
                  className={`whitespace-nowrap rounded-md px-2 py-1 text-[11.5px] font-semibold transition-all sm:px-2.5 sm:text-xs ${
                    active
                      ? 'bg-surface text-teal shadow-xs'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Highlighted app actions: install, share and social sharing */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-center gap-2 px-4 pb-3 pt-2 sm:px-6">
        <button
          type="button"
          onClick={handleInstallApp}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber to-[#D97706] px-4 py-2 text-xs font-extrabold text-white shadow-[0_6px_18px_-7px_rgba(180,95,6,.75)] ring-1 ring-amber/30 transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
        >
          <Download className="h-4 w-4" />
          {language === 'hi' ? 'ऐप इंस्टॉल करें' : 'Install App'}
          <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[9px] uppercase tracking-wide">PWA</span>
        </button>
        <button
          type="button"
          onClick={handleShareApp}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-teal px-4 py-2 text-xs font-bold text-white shadow-[0_5px_15px_-7px_rgba(15,107,94,.7)] transition hover:-translate-y-0.5 hover:bg-teal-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
        >
          <Share2 className="h-4 w-4" />
          {language === 'hi' ? 'ऐप शेयर करें' : 'Share App'}
        </button>
        <button
          type="button"
          onClick={() => openSocialShare('whatsapp')}
          aria-label="Share on WhatsApp"
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#25D366]/35 bg-[#25D366]/10 px-3 py-2 text-xs font-bold text-[#128C4A] transition hover:bg-[#25D366]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </button>
        <button
          type="button"
          onClick={() => openSocialShare('facebook')}
          aria-label="Share on Facebook"
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#1877F2]/25 bg-[#1877F2]/10 px-3 py-2 text-xs font-bold text-[#1877F2] transition hover:bg-[#1877F2]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1877F2]"
        >
          <Facebook className="h-4 w-4" />
          Facebook
        </button>
        {installHint && (
          <p role="status" className="w-full text-center text-[11px] font-medium text-ink-muted">
            {language === 'hi'
              ? 'Chrome मेन्यू ⋮ खोलें और “Add to Home screen” या “Install app” चुनें।'
              : 'Open Chrome menu ⋮ and choose “Add to Home screen” or “Install app”.'}
          </p>
        )}
      </div>

      {/* Compact mobile navigation row with crisp bottom underline indicator */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-around border-t border-line/80 bg-surface/95 px-2 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex min-w-0 flex-1 flex-col items-center gap-0.5 py-2 text-[10.5px] font-semibold transition-colors ${
                active ? 'text-teal' : 'text-ink-secondary'
              }`}
            >
              <span className="relative">
                <Icon className="h-4 w-4" />
                {item.id === 'review' && mistakeCount > 0 && (
                  <span className="absolute -right-2.5 -top-1 font-mono text-[9.5px] font-bold leading-none text-terracotta tabular-nums">
                    {mistakeCount}
                  </span>
                )}
              </span>
              <span className="truncate">{labelFor(item.en, item.hi)}</span>
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-3 bottom-0 h-[2px] rounded-t-full bg-teal"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Live Grade Mastery Progress Hairline Rail */}
      <div
        role="progressbar"
        aria-valuenow={masteryPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={
          language === 'hi'
            ? `कक्षा ${activeGrade} प्रगति: ${masteryPct}%`
            : `Class ${activeGrade} progress: ${masteryPct}%`
        }
        className="relative h-[2px] w-full bg-line"
      >
        <div
          className="h-full bg-gradient-to-r from-[#6D28D9] via-[#A855F7] to-[#F97316] transition-all duration-500 ease-out"
          style={{ width: `${masteryPct}%` }}
        />
      </div>
    </header>
  );
}
