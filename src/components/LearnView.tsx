import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Compass,
  Eye,
  LayoutGrid,
  Layers,
  RotateCcw,
  Shuffle,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { CHAPTERS, STUDY_CARDS } from '../data';
import { VOCAB_SCENES } from '../data/scenes';
import { MyDictionary } from './MyDictionary';
import { SceneExplorer } from './SceneExplorer';
import {
  buildMatchRound,
  isMatchPair,
  shuffleDeterministic,
  type MatchTile,
} from '../lib/quizEngine';
import { canSpeak, speakEnglish } from '../lib/speech';
import type {
  ChapterMeta,
  GradeLevel,
  LanguageMode,
  StudyCard,
  UserProgress,
} from '../types';

export type LearnStudyMode = 'scenes' | 'flashcards' | 'match' | 'dictionary';

interface LearnViewProps {
  progress: UserProgress;
  language: LanguageMode;
  onToggleLearned: (cardId: string) => void;
  onPracticeChapter: (chapterId: number) => void;
  onToggleSavedWord: (wordId: string) => void;
  onRemoveSavedWord: (wordId: string) => void;
  onClearSavedWords: () => void;
  chapters?: ChapterMeta[];
  studyCards?: StudyCard[];
  activeGrade?: GradeLevel;
  initialChapter?: number | 'all';
  initialMode?: LearnStudyMode;
  onChapterChange?: (chapter: number | 'all') => void;
}

export function LearnView({
  progress,
  language,
  onToggleLearned,
  onPracticeChapter,
  onToggleSavedWord,
  onRemoveSavedWord,
  onClearSavedWords,
  chapters = CHAPTERS,
  studyCards = STUDY_CARDS,
  activeGrade = 3,
  initialChapter = 'all',
  initialMode = 'scenes',
  onChapterChange,
}: LearnViewProps) {
  const [selectedChapter, setSelectedChapter] = useState<number | 'all'>(initialChapter);
  const [studyMode, setStudyMode] = useState<LearnStudyMode>(initialMode);
  const [hideLearned, setHideLearned] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState<number | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Quick Match state
  const [matchSeed, setMatchSeed] = useState<number>(101);
  const [selectedLeft, setSelectedLeft] = useState<MatchTile | null>(null);
  const [selectedRight, setSelectedRight] = useState<MatchTile | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState<{ leftId: string; rightId: string } | null>(null);
  const [attempts, setAttempts] = useState(0);
  const mismatchTimerRef = useRef<number | null>(null);

  const availableChapters = useMemo(() => chapters.filter((c) => c.available), [chapters]);
  const learnedSet = useMemo(() => new Set(progress.learnedCards), [progress.learnedCards]);

  // Sync when Learn is opened from inside a specific chapter or shortcut button
  useEffect(() => {
    setSelectedChapter(initialChapter);
    setCurrentIndex(0);
    setSelectedLeft(null);
    setSelectedRight(null);
    setMatchedIds([]);
    setWrongFlash(null);
    setAttempts(0);
  }, [initialChapter]);

  useEffect(() => {
    setStudyMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    return () => {
      if (mismatchTimerRef.current !== null) {
        window.clearTimeout(mismatchTimerRef.current);
      }
    };
  }, []);

  const resetMatchState = (nextSeed?: number) => {
    if (mismatchTimerRef.current !== null) {
      window.clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
    setSelectedLeft(null);
    setSelectedRight(null);
    setMatchedIds([]);
    setWrongFlash(null);
    setAttempts(0);
    if (nextSeed !== undefined) {
      setMatchSeed(nextSeed);
    }
  };

  const handleSelectChapter = (ch: number | 'all') => {
    setSelectedChapter(ch);
    onChapterChange?.(ch);
    setCurrentIndex(0);
    resetMatchState(Date.now());
  };

  const chapterCards = useMemo<StudyCard[]>(() => {
    return selectedChapter === 'all'
      ? studyCards
      : studyCards.filter((c) => c.chapterId === selectedChapter);
  }, [selectedChapter, studyCards]);

  const deck = useMemo<StudyCard[]>(() => {
    let cards = hideLearned
      ? chapterCards.filter((c) => !learnedSet.has(c.id))
      : chapterCards;

    if (shuffleSeed !== null) {
      return shuffleDeterministic(cards, shuffleSeed);
    }

    return cards;
  }, [chapterCards, hideLearned, learnedSet, shuffleSeed]);

  const usingAllFallback = chapterCards.length < 2;
  const matchPool = usingAllFallback ? studyCards : chapterCards;
  const matchRound = useMemo(
    () => buildMatchRound(matchPool, 5, matchSeed),
    [matchPool, matchSeed],
  );
  const matchComplete =
    matchRound.pairCount > 0 && matchedIds.length === matchRound.pairCount;
  const matchAccuracy =
    attempts > 0 ? Math.round((matchRound.pairCount / attempts) * 100) : 100;

  const safeIndex = Math.min(Math.max(0, currentIndex), Math.max(0, deck.length - 1));
  const card = deck[safeIndex];

  // Reset flip state whenever active card changes
  useEffect(() => {
    setFlipped(false);
  }, [card?.id]);

  const evaluateMatch = (left: MatchTile, right: MatchTile) => {
    setAttempts((n) => n + 1);
    if (isMatchPair(left, right)) {
      setMatchedIds((prev) => (prev.includes(left.pairId) ? prev : [...prev, left.pairId]));
      setSelectedLeft(null);
      setSelectedRight(null);
      setWrongFlash(null);
    } else {
      setWrongFlash({ leftId: left.tileId, rightId: right.tileId });
      if (mismatchTimerRef.current !== null) {
        window.clearTimeout(mismatchTimerRef.current);
      }
      mismatchTimerRef.current = window.setTimeout(() => {
        setWrongFlash(null);
        setSelectedLeft(null);
        setSelectedRight(null);
        mismatchTimerRef.current = null;
      }, 500);
    }
  };

  const handleTileClick = (tile: MatchTile) => {
    if (wrongFlash || matchedIds.includes(tile.pairId)) return;
    if (tile.side === 'prompt') {
      const nextLeft = selectedLeft?.tileId === tile.tileId ? null : tile;
      setSelectedLeft(nextLeft);
      if (nextLeft && selectedRight) {
        evaluateMatch(nextLeft, selectedRight);
      }
    } else {
      const nextRight = selectedRight?.tileId === tile.tileId ? null : tile;
      setSelectedRight(nextRight);
      if (selectedLeft && nextRight) {
        evaluateMatch(selectedLeft, nextRight);
      }
    }
  };

  // Keyboard shortcuts: Space/Enter flip, ArrowLeft/ArrowRight move, L mark learned
  useEffect(() => {
    if (!card || studyMode !== 'flashcards') return;
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        setFlipped((v) => !v);
      } else if (e.key === 'ArrowRight') {
        if (safeIndex < deck.length - 1) {
          e.preventDefault();
          setCurrentIndex(safeIndex + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        if (safeIndex > 0) {
          e.preventDefault();
          setCurrentIndex(safeIndex - 1);
        }
      } else if (e.key.toLowerCase() === 'l') {
        e.preventDefault();
        onToggleLearned(card.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [card, studyMode, safeIndex, deck.length, onToggleLearned]);

  const totalLearned = studyCards.filter((c) => learnedSet.has(c.id)).length;
  const masteryPct =
    studyCards.length > 0 ? Math.round((totalLearned / studyCards.length) * 100) : 0;
  const totalSceneObjects = useMemo(
    () => VOCAB_SCENES.reduce((sum, s) => sum + s.objects.length, 0),
    [],
  );
  const savedDictPct =
    totalSceneObjects > 0
      ? Math.round((progress.savedWords.length / totalSceneObjects) * 100)
      : 0;
  const isCardLearned = card ? learnedSet.has(card.id) : false;
  const isSceneOrDict = studyMode === 'scenes' || studyMode === 'dictionary';

  const chapterMeta = card
    ? availableChapters.find((c) => c.id === card.chapterId)
    : undefined;

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal">
            {isSceneOrDict
              ? language === 'hi'
                ? 'दृश्य शब्द खोज · व्यक्तिगत शब्दकोश'
                : 'Interactive Scene Explorer · Personal Dictionary'
              : language === 'hi'
                ? `कक्षा ${activeGrade} फ्लैशकार्ड अभ्यास · सीखें`
                : `Class ${activeGrade} Bilingual Flashcards · Study Mode`}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
            {studyMode === 'scenes'
              ? language === 'hi'
                ? 'दृश्यों से नए शब्द सीखें'
                : 'Explore Bilingual Scenes'
              : studyMode === 'dictionary'
                ? language === 'hi'
                  ? 'मेरा व्यक्तिगत शब्दकोश'
                  : 'My Bilingual Dictionary'
                : language === 'hi'
                  ? 'शब्द और नियम कार्ड'
                  : 'Learn Key Concepts'}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {studyMode === 'scenes'
              ? language === 'hi'
                ? 'चित्र में किसी भी वस्तु पर टैप करें, हिंदी व अंग्रेजी उच्चारण सुनें और अपने शब्दकोश में सहेजें।'
                : 'Tap any object inside the illustrated scenes to flip its bilingual card, hear pronunciation, and save it to your dictionary.'
              : studyMode === 'dictionary'
                ? language === 'hi'
                  ? 'आपके द्वारा सहेजे गए सभी हिंदी-अंग्रेजी शब्दों को खोजें, सुनें और फ्लैशकार्ड के रूप में दोहराएँ।'
                  : 'Review every word you collected from the scenes as a searchable bilingual list or interactive flashcard deck.'
                : language === 'hi'
                  ? `कक्षा ${activeGrade} के सभी 12 अध्यायों के प्रमुख नियम, शब्दार्थ, व्याकरण और अपठित कौशल दोहराएँ।`
                  : `Flip through Class ${activeGrade} key vocabulary, grammar rules, usage tips, and reading concepts across all 12 chapters.`}
          </p>
        </div>

        <div className="shrink-0 rounded-2xl border border-line bg-surface px-4 py-3 shadow-xs">
          {isSceneOrDict ? (
            <>
              <p className="font-mono text-lg font-bold text-teal tabular-nums">
                {progress.savedWords.length} / {totalSceneObjects}{' '}
                <span className="font-sans text-xs font-semibold text-ink-muted">
                  {language === 'hi' ? 'सहेजे शब्द' : 'saved'}
                </span>
              </p>
              <div className="mt-1.5 h-1.5 w-36 overflow-hidden rounded-full bg-surface-muted">
                <div
                  className="h-full rounded-full bg-emerald transition-all duration-300"
                  style={{ width: `${savedDictPct}%` }}
                />
              </div>
            </>
          ) : (
            <>
              <p className="font-mono text-lg font-bold text-teal tabular-nums">
                {totalLearned} / {studyCards.length}{' '}
                <span className="font-sans text-xs font-semibold text-ink-muted">
                  {language === 'hi' ? 'सीखे गए' : 'learned'}
                </span>
              </p>
              <div className="mt-1.5 h-1.5 w-36 overflow-hidden rounded-full bg-surface-muted">
                <div
                  className="h-full rounded-full bg-emerald transition-all duration-300"
                  style={{ width: `${masteryPct}%` }}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mode Switcher: Explore Scenes / Flashcards / Quick Match / My Dictionary */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={language === 'hi' ? 'अध्ययन मोड' : 'Study mode'}
          className="flex flex-wrap items-center gap-1 rounded-xl border border-line bg-surface p-1 shadow-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={studyMode === 'scenes'}
            onClick={() => setStudyMode('scenes')}
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              studyMode === 'scenes'
                ? 'bg-teal text-white'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            <span>{language === 'hi' ? 'दृश्य खोज' : 'Explore Scenes'}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={studyMode === 'flashcards'}
            onClick={() => setStudyMode('flashcards')}
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              studyMode === 'flashcards'
                ? 'bg-teal text-white'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>{language === 'hi' ? 'फ्लैशकार्ड' : 'Flashcards'}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={studyMode === 'match'}
            onClick={() => {
              setStudyMode('match');
              resetMatchState(Date.now());
            }}
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              studyMode === 'match'
                ? 'bg-teal text-white'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>{language === 'hi' ? 'जोड़ी मिलाएँ' : 'Quick Match'}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={studyMode === 'dictionary'}
            onClick={() => setStudyMode('dictionary')}
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              studyMode === 'dictionary'
                ? 'bg-teal text-white'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            <BookMarked className="h-3.5 w-3.5" />
            <span>{language === 'hi' ? 'शब्दकोश' : 'My Dictionary'}</span>
            {progress.savedWords.length > 0 && (
              <span
                className={`font-mono text-[10.5px] font-bold tabular-nums ${
                  studyMode === 'dictionary' ? 'text-white/85' : 'text-emerald'
                }`}
              >
                {progress.savedWords.length}
              </span>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {studyMode === 'match' && (
            <button
              type="button"
              onClick={() => resetMatchState(Date.now())}
              className="inline-flex items-center gap-1 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5 text-teal" />
              <span>{language === 'hi' ? 'नया राउंड' : 'New Round'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              onPracticeChapter(selectedChapter === 'all' ? 1 : selectedChapter)
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-teal/30 bg-teal-soft px-3.5 py-2 text-xs font-semibold text-teal transition-colors hover:bg-teal hover:text-white"
          >
            <span>
              {selectedChapter === 'all'
                ? language === 'hi'
                  ? 'अभ्यास शुरू करें'
                  : 'Start Practice'
                : language === 'hi'
                  ? `अध्याय ${selectedChapter} क्विज़`
                  : `Practice Ch ${selectedChapter}`}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive Scenes Mode */}
      {studyMode === 'scenes' && (
        <SceneExplorer
          scenes={VOCAB_SCENES}
          progress={progress}
          language={language}
          onToggleSavedWord={onToggleSavedWord}
          onOpenDictionary={() => setStudyMode('dictionary')}
        />
      )}

      {/* Personal Bilingual Dictionary Mode */}
      {studyMode === 'dictionary' && (
        <MyDictionary
          scenes={VOCAB_SCENES}
          progress={progress}
          language={language}
          onRemoveSavedWord={onRemoveSavedWord}
          onClearSavedWords={onClearSavedWords}
          onToggleLearned={onToggleLearned}
          onExploreScenes={() => setStudyMode('scenes')}
        />
      )}

      {/* Chapter Filter & Controls (for Flashcards / Quick Match only) */}
      {!isSceneOrDict && (
      <>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleSelectChapter('all')}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              selectedChapter === 'all'
                ? 'bg-teal text-white'
                : 'border border-line bg-surface text-ink-secondary hover:bg-surface-muted hover:text-ink'
            }`}
          >
            {language === 'hi'
              ? `सभी (${studyCards.length})`
              : `All (${studyCards.length})`}
          </button>
          {availableChapters.map((ch) => {
            const active = selectedChapter === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => handleSelectChapter(ch.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-teal text-white'
                    : 'border border-line bg-surface text-ink-secondary hover:bg-surface-muted hover:text-ink'
                }`}
              >
                Ch {ch.id}
              </button>
            );
          })}
        </div>

        {studyMode === 'flashcards' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setHideLearned((v) => !v);
                setCurrentIndex(0);
              }}
              aria-pressed={hideLearned}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                hideLearned
                  ? 'border-emerald/40 bg-emerald-soft text-emerald'
                  : 'border-line bg-surface text-ink-secondary hover:bg-surface-muted'
              }`}
            >
              {language === 'hi' ? 'केवल बाकी कार्ड' : 'Unlearned only'}
            </button>

            <button
              type="button"
              onClick={() => {
                setShuffleSeed((s) => (s === null ? Date.now() : s + 17));
                setCurrentIndex(0);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
            >
              <Shuffle className="h-3.5 w-3.5 text-teal" />
              <span>{language === 'hi' ? 'मिलाएँ' : 'Shuffle'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Quick Match Mini-Game Stage */}
      {studyMode === 'match' ? (
        <section className="mt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
            <p className="text-ink-secondary">
              {language === 'hi'
                ? 'बाईं ओर के शब्द को दाईं ओर के सही अर्थ या उत्तर से मिलाएँ।'
                : 'Tap a prompt on the left, then tap its matching answer on the right.'}
              {usingAllFallback && (
                <span className="ml-1.5 font-medium text-amber">
                  {language === 'hi'
                    ? '(इस अध्याय में 1 कार्ड है, इसलिए सभी अध्यायों से 5 जोड़ियाँ ली गई हैं)'
                    : '(Showing 5 pairs from all chapters for this round)'}
                </span>
              )}
            </p>
            <div className="flex items-center gap-3 font-mono tabular-nums text-ink-muted">
              <span className="text-emerald">
                {matchedIds.length}/{matchRound.pairCount}{' '}
                {language === 'hi' ? 'सही' : 'matched'}
              </span>
              <span>
                {attempts} {language === 'hi' ? 'प्रयास' : 'tries'}
              </span>
            </div>
          </div>

          {matchComplete ? (
            <div className="animate-card-enter rounded-3xl border border-emerald/35 bg-emerald-soft p-8 text-center shadow-xs sm:p-10">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald text-white">
                <Sparkles className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold text-ink">
                {language === 'hi' ? 'शाबाश! सभी जोड़ियाँ सही मिलीं' : 'Round Complete!'}
              </h2>
              <p className="mt-1 text-sm font-medium text-emerald tabular-nums">
                {language === 'hi'
                  ? `${attempts} प्रयास में ${matchRound.pairCount} जोड़ियाँ · सटीकता ${matchAccuracy}%`
                  : `${matchRound.pairCount} pairs in ${attempts} tries · ${matchAccuracy}% accuracy`}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => resetMatchState(Date.now() + 31)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald/40 bg-surface px-4 py-2.5 text-sm font-semibold text-emerald hover:bg-surface-muted"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{language === 'hi' ? 'फिर खेलें' : 'Play Again'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onPracticeChapter(selectedChapter === 'all' ? 1 : selectedChapter)
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-dark"
                >
                  <span>
                    {selectedChapter === 'all'
                      ? language === 'hi'
                        ? 'अभ्यास शुरू करें'
                        : 'Start Practice'
                      : language === 'hi'
                        ? `अध्याय ${selectedChapter} क्विज़`
                        : `Practice Ch ${selectedChapter}`}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">
                  {language === 'hi' ? 'शब्द / प्रश्न' : 'Prompts'}
                </p>
                {matchRound.left.map((tile) => {
                  const isMatched = matchedIds.includes(tile.pairId);
                  const isSelected = selectedLeft?.tileId === tile.tileId;
                  const isWrong = wrongFlash?.leftId === tile.tileId;
                  return (
                    <button
                      key={tile.tileId}
                      type="button"
                      disabled={isMatched}
                      onClick={() => handleTileClick(tile)}
                      className={`flex min-h-[64px] w-full items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal disabled:cursor-default ${
                        isMatched
                          ? 'border-emerald/45 bg-emerald-soft text-emerald opacity-85'
                          : isWrong
                            ? 'border-terracotta bg-terracotta-soft text-terracotta animate-pop-subtle'
                            : isSelected
                              ? 'border-teal bg-teal-soft ring-1 ring-teal/30'
                              : 'border-line bg-surface hover:border-teal/50 hover:bg-teal-soft/35'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="block text-sm font-bold text-ink">
                          {tile.primaryText}
                        </span>
                        {tile.secondaryText && language !== 'en' && (
                          <span className="block font-hindi text-xs font-medium text-amber">
                            {tile.secondaryText}
                          </span>
                        )}
                      </div>
                      {isMatched && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald" />}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">
                  {language === 'hi' ? 'सही उत्तर' : 'Answers'}
                </p>
                {matchRound.right.map((tile) => {
                  const isMatched = matchedIds.includes(tile.pairId);
                  const isSelected = selectedRight?.tileId === tile.tileId;
                  const isWrong = wrongFlash?.rightId === tile.tileId;
                  return (
                    <button
                      key={tile.tileId}
                      type="button"
                      disabled={isMatched}
                      onClick={() => handleTileClick(tile)}
                      className={`flex min-h-[64px] w-full items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal disabled:cursor-default ${
                        isMatched
                          ? 'border-emerald/45 bg-emerald-soft text-emerald opacity-85'
                          : isWrong
                            ? 'border-terracotta bg-terracotta-soft text-terracotta animate-pop-subtle'
                            : isSelected
                              ? 'border-teal bg-teal-soft ring-1 ring-teal/30'
                              : 'border-line bg-surface hover:border-teal/50 hover:bg-teal-soft/35'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="block text-sm font-bold text-teal-dark">
                          {tile.primaryText}
                        </span>
                        {tile.secondaryText && language !== 'en' && (
                          <span className="block font-hindi text-xs font-medium text-ink-secondary">
                            {tile.secondaryText}
                          </span>
                        )}
                      </div>
                      {isMatched && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      ) : !card ? (
        <div className="mt-8 rounded-3xl border border-line bg-surface p-10 text-center shadow-xs">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-soft text-emerald">
            <Sparkles className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-display text-xl font-bold text-ink">
            {language === 'hi'
              ? 'बहुत बढ़िया! सभी कार्ड सीख लिए हैं'
              : 'All cards in this set are learned!'}
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            {language === 'hi'
              ? 'अब प्रश्न हल करके अपनी तैयारी पक्की करें या सभी कार्ड फिर से देखें।'
              : 'Try practicing the chapter questions now or show all cards again.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setHideLearned(false)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface-muted"
            >
              <RotateCcw className="h-4 w-4" />
              {language === 'hi' ? 'सभी कार्ड दिखाएँ' : 'Show All Cards'}
            </button>
            <button
              type="button"
              onClick={() =>
                onPracticeChapter(selectedChapter === 'all' ? 1 : selectedChapter)
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal px-4 py-2 text-sm font-semibold text-white hover:bg-teal-dark"
            >
              <span>{language === 'hi' ? 'अभ्यास शुरू करें' : 'Start Practice'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between text-xs font-medium text-ink-muted tabular-nums">
            <span>
              {chapterMeta
                ? `Ch ${chapterMeta.id}: ${language === 'hi' ? chapterMeta.titleHi : chapterMeta.titleEn}`
                : ''}{' '}
              · {language === 'hi' ? card.category.hi : card.category.en}
            </span>
            <span>
              Card {safeIndex + 1} / {deck.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setFlipped((v) => !v)}
            aria-label={flipped ? 'Show question side' : 'Reveal answer side'}
            className={`animate-card-enter flex min-h-[290px] w-full flex-col justify-between rounded-3xl border p-6 text-left shadow-sm transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal sm:min-h-[320px] sm:p-9 ${
              flipped
                ? 'border-teal/45 bg-teal-soft/50'
                : 'border-line bg-surface hover:border-teal/45 hover:shadow-md'
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-teal">
                {flipped
                  ? language === 'hi'
                    ? 'उत्तर और उदाहरण'
                    : 'Answer & Example'
                  : language === 'hi'
                    ? 'सोचें और उत्तर देखें'
                    : 'Prompt'}
              </span>

              {isCardLearned && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald">
                  <CheckCircle2 className="h-4 w-4" />
                  {language === 'hi' ? 'सीख लिया' : 'Learned'}
                </span>
              )}
            </div>

            {!flipped ? (
              <div className="my-6 text-center">
                <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  {card.frontEn}
                </h2>
                {card.frontHintHi && language !== 'en' && (
                  <p className="mt-3 font-hindi text-base font-medium text-amber">
                    {card.frontHintHi}
                  </p>
                )}
                <p className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                  <Eye className="h-3.5 w-3.5" />
                  {language === 'hi'
                    ? 'उत्तर देखने के लिए क्लिक करें या Space दबाएँ'
                    : 'Click card or press Space to reveal answer'}
                </p>
              </div>
            ) : (
              <div className="my-4 space-y-3 text-center">
                <p className="font-display text-2xl font-bold text-teal sm:text-3xl">
                  {card.backEn}
                </p>
                {language !== 'en' && (
                  <p className="font-hindi text-lg font-semibold text-amber">
                    {card.backHi}
                  </p>
                )}
                <div className="mx-auto mt-4 max-w-xl rounded-2xl border border-line bg-surface px-4 py-3 text-left text-sm leading-relaxed">
                  {language !== 'hi' && <p className="text-ink">{card.exampleEn}</p>}
                  {language !== 'en' && (
                    <p className="mt-1 font-hindi text-ink-secondary">{card.exampleHi}</p>
                  )}
                </div>
              </div>
            )}

            <div className="flex w-full items-center justify-between text-xs text-ink-muted">
              <span>{language === 'hi' ? 'पलटने के लिए टैप करें' : 'Tap to flip'}</span>
              <span>
                {language === 'hi'
                  ? 'कुंजी: Space पलटें · L सीख लिया'
                  : 'Keys: Space flip · L mark learned'}
              </span>
            </div>
          </button>

          {/* Action toolbar */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => setCurrentIndex(safeIndex - 1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{language === 'hi' ? 'पिछला' : 'Previous'}</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {card.speechText && canSpeak() && (
                <button
                  type="button"
                  onClick={() => speakEnglish(card.speechText!)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
                >
                  <Volume2 className="h-4 w-4 text-teal" />
                  <span>{language === 'hi' ? 'सुनें' : 'Listen'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onToggleLearned(card.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  isCardLearned
                    ? 'border border-emerald/40 bg-emerald-soft text-emerald'
                    : 'bg-emerald text-white hover:opacity-90'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {isCardLearned
                    ? language === 'hi'
                      ? 'सीखा हुआ है'
                      : 'Learned'
                    : language === 'hi'
                      ? 'सीख लिया'
                      : 'Mark Learned'}
                </span>
              </button>
            </div>

            <button
              type="button"
              disabled={safeIndex >= deck.length - 1}
              onClick={() => setCurrentIndex(safeIndex + 1)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-dark disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>{language === 'hi' ? 'अगला' : 'Next'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
      </>
      )}
    </main>
  );
}
