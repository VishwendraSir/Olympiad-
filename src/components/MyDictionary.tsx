import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Compass,
  Eye,
  Layers,
  List,
  Search,
  Shuffle,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  buildDictionaryFlashcards,
  filterDictionaryWords,
  getSavedSceneObjects,
} from '../lib/dictionaryEngine';
import { shuffleDeterministic } from '../lib/quizEngine';
import { canSpeak, speakEnglish, speakHindi } from '../lib/speech';
import type { LanguageMode, SceneObject, UserProgress, VocabScene } from '../types';

interface MyDictionaryProps {
  scenes: VocabScene[];
  progress: UserProgress;
  language: LanguageMode;
  onRemoveSavedWord: (wordId: string) => void;
  onClearSavedWords: () => void;
  onToggleLearned: (cardId: string) => void;
  onExploreScenes: () => void;
}

type DictMode = 'list' | 'cards';

export function MyDictionary({
  scenes,
  progress,
  language,
  onRemoveSavedWord,
  onClearSavedWords,
  onToggleLearned,
  onExploreScenes,
}: MyDictionaryProps) {
  const [dictMode, setDictMode] = useState<DictMode>('list');
  const [query, setQuery] = useState('');
  const [sceneFilter, setSceneFilter] = useState<string>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  // Flashcard drill state
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState<number | null>(null);

  const savedWords = useMemo<SceneObject[]>(
    () => getSavedSceneObjects(scenes, progress.savedWords),
    [scenes, progress.savedWords],
  );

  const sceneById = useMemo(
    () => Object.fromEntries(scenes.map((s) => [s.id, s])),
    [scenes],
  );

  const filteredWords = useMemo(
    () => filterDictionaryWords(savedWords, query, sceneFilter),
    [savedWords, query, sceneFilter],
  );

  const flashcards = useMemo(() => {
    const base = buildDictionaryFlashcards(filteredWords);
    return shuffleSeed !== null ? shuffleDeterministic(base, shuffleSeed) : base;
  }, [filteredWords, shuffleSeed]);

  const learnedSet = useMemo(() => new Set(progress.learnedCards), [progress.learnedCards]);
  const safeIndex = Math.min(Math.max(0, cardIndex), Math.max(0, flashcards.length - 1));
  const activeCard = flashcards[safeIndex];
  const activeWord = activeCard
    ? filteredWords.find((w) => `dict:${w.id}` === activeCard.id)
    : undefined;

  useEffect(() => {
    setFlipped(false);
  }, [activeCard?.id, dictMode]);

  useEffect(() => {
    setCardIndex(0);
  }, [query, sceneFilter]);

  if (savedWords.length === 0) {
    return (
      <section className="mt-6 rounded-3xl border border-line bg-surface p-10 text-center shadow-xs">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-soft text-teal">
          <BookMarked className="h-6 w-6" />
        </span>
        <h2 className="mt-4 font-display text-xl font-bold text-ink">
          {language === 'hi'
            ? 'आपका शब्दकोश अभी खाली है'
            : 'Your personal dictionary is empty'}
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-secondary">
          {language === 'hi'
            ? 'अलग-अलग दृश्यों को देखें और किसी भी वस्तु पर टैप करके उसे हिंदी व अंग्रेजी अर्थों के साथ यहाँ सहेजें।'
            : 'Explore the illustrated scenes and tap any object to save bilingual English and Hindi flashcards right here.'}
        </p>
        <button
          type="button"
          onClick={onExploreScenes}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-dark"
        >
          <Compass className="h-4 w-4" />
          <span>{language === 'hi' ? 'दृश्य देखें' : 'Explore Scenes'}</span>
        </button>
      </section>
    );
  }

  return (
    <section className="mt-5 space-y-5">
      {/* Toolbar: Search, Mode Switch, Clear */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              language === 'hi' ? 'अंग्रेजी या हिंदी शब्द खोजें...' : 'Search English or Hindi...'
            }
            aria-label={language === 'hi' ? 'शब्द खोजें' : 'Search saved words'}
            className="w-full rounded-xl border border-line bg-canvas py-2 pl-9 pr-3 text-xs font-medium text-ink placeholder:text-ink-muted focus:border-teal focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label={language === 'hi' ? 'शब्दकोश दृश्य' : 'Dictionary view'}
            className="inline-flex rounded-xl border border-line bg-canvas p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={dictMode === 'list'}
              onClick={() => setDictMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                dictMode === 'list'
                  ? 'bg-teal text-white'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>{language === 'hi' ? 'सूची' : 'Word List'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={dictMode === 'cards'}
              onClick={() => setDictMode('cards')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                dictMode === 'cards'
                  ? 'bg-teal text-white'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{language === 'hi' ? 'फ्लैशकार्ड' : 'Flashcards'}</span>
            </button>
          </div>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1 rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-terracotta/50 hover:text-terracotta"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{language === 'hi' ? 'खाली करें' : 'Clear All'}</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onClearSavedWords();
                  setConfirmClear(false);
                }}
                className="rounded-lg bg-terracotta px-2.5 py-1.5 text-xs font-semibold text-white"
              >
                {language === 'hi' ? 'हटाएँ' : 'Confirm'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-ink-secondary"
              >
                {language === 'hi' ? 'रद्द' : 'Cancel'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Scene filter bar */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setSceneFilter('all')}
          className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            sceneFilter === 'all'
              ? 'bg-teal text-white'
              : 'border border-line bg-surface text-ink-secondary hover:bg-surface-muted'
          }`}
        >
          {language === 'hi'
            ? `सभी (${savedWords.length})`
            : `All (${savedWords.length})`}
        </button>
        {scenes.map((scene) => {
          const count = savedWords.filter((w) => w.sceneId === scene.id).length;
          if (count === 0) return null;
          const active = sceneFilter === scene.id;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => setSceneFilter(scene.id)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-teal text-white'
                  : 'border border-line bg-surface text-ink-secondary hover:bg-surface-muted'
              }`}
            >
              {language === 'hi' ? scene.titleHi : scene.titleEn} ({count})
            </button>
          );
        })}
      </div>

      {filteredWords.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-8 text-center text-sm text-ink-secondary">
          {language === 'hi'
            ? 'खोज के अनुसार कोई सहेजा गया शब्द नहीं मिला।'
            : 'No saved words match your current search or scene filter.'}
        </div>
      ) : dictMode === 'list' ? (
        <div className="grid gap-3.5 sm:grid-cols-2">
          {filteredWords.map((word) => {
            const scene = sceneById[word.sceneId];
            return (
              <article
                key={word.id}
                className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs text-ink-muted">
                      {language === 'hi' ? scene?.titleHi : scene?.titleEn}
                      {' · '}
                      {language === 'hi' ? word.partOfSpeech.hi : word.partOfSpeech.en}
                      {' · '}
                      <span className="font-mono">{word.phonetic}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => onRemoveSavedWord(word.id)}
                      aria-label={`Remove ${word.wordEn} from dictionary`}
                      className="rounded-lg p-1 text-ink-muted transition-colors hover:bg-terracotta-soft hover:text-terracotta"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <h3 className="font-display text-xl font-bold text-ink">
                      {word.wordEn}
                    </h3>
                    <span className="font-hindi text-lg font-bold text-amber">
                      {word.wordHi}
                    </span>
                    <span className="text-xs font-medium text-ink-muted">
                      ({word.transliteration})
                    </span>
                  </div>

                  <div className="mt-3 space-y-1 border-t border-line pt-3 text-xs leading-relaxed">
                    <p className="text-ink-secondary">{word.exampleEn}</p>
                    <p className="font-hindi text-ink-muted">{word.exampleHi}</p>
                  </div>
                </div>

                {canSpeak() && (
                  <div className="mt-3.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakEnglish(word.wordEn)}
                      className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-[11px] font-semibold text-ink-secondary hover:text-teal"
                    >
                      <Volume2 className="h-3 w-3 text-teal" />
                      <span>EN</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => speakHindi(word.wordHi)}
                      className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-[11px] font-semibold text-ink-secondary hover:text-amber"
                    >
                      <Volume2 className="h-3 w-3 text-amber" />
                      <span>हिं</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        activeCard && (
          <div className="mx-auto max-w-2xl">
            <div className="mb-3 flex items-center justify-between text-xs font-medium text-ink-muted tabular-nums">
              <span>
                {activeWord && sceneById[activeWord.sceneId]
                  ? language === 'hi'
                    ? sceneById[activeWord.sceneId].titleHi
                    : sceneById[activeWord.sceneId].titleEn
                  : ''}
                {' · '}
                {language === 'hi' ? activeCard.category.hi : activeCard.category.en}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShuffleSeed((s) => (s === null ? Date.now() : s + 19));
                    setCardIndex(0);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-teal hover:underline"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  <span>{language === 'hi' ? 'मिलाएँ' : 'Shuffle'}</span>
                </button>
                <span>
                  {safeIndex + 1} / {flashcards.length}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setFlipped((v) => !v)}
              className={`animate-card-enter flex min-h-[260px] w-full flex-col justify-between rounded-3xl border p-6 text-left shadow-sm transition-all sm:p-8 ${
                flipped
                  ? 'border-teal/45 bg-teal-soft/50'
                  : 'border-line bg-surface hover:border-teal/45'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-semibold text-teal">
                <span>
                  {flipped
                    ? language === 'hi'
                      ? 'हिंदी अर्थ और उदाहरण'
                      : 'Hindi Translation & Example'
                    : language === 'hi'
                      ? 'अंग्रेजी शब्द'
                      : 'Saved Vocabulary Word'}
                </span>
                {learnedSet.has(activeCard.id) && (
                  <span className="inline-flex items-center gap-1 text-emerald">
                    <CheckCircle2 className="h-4 w-4" />
                    {language === 'hi' ? 'सीख लिया' : 'Learned'}
                  </span>
                )}
              </div>

              {!flipped ? (
                <div className="my-6 text-center">
                  <h3 className="font-display text-4xl font-bold tracking-tight text-ink">
                    {activeCard.frontEn}
                  </h3>
                  {activeWord && (
                    <p className="mt-2 font-mono text-xs text-ink-muted">
                      {activeWord.phonetic}
                    </p>
                  )}
                  <p className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                    <Eye className="h-3.5 w-3.5" />
                    {language === 'hi'
                      ? 'हिंदी अर्थ देखने के लिए क्लिक करें'
                      : 'Tap to reveal Hindi translation & example'}
                  </p>
                </div>
              ) : (
                <div className="my-4 space-y-3 text-center">
                  <p className="font-hindi text-3xl font-bold text-amber">
                    {activeCard.backHi}
                  </p>
                  {activeWord && (
                    <p className="text-sm font-medium text-ink-secondary">
                      {activeWord.wordEn} · {activeWord.transliteration}
                    </p>
                  )}
                  <div className="mx-auto mt-3 max-w-lg rounded-2xl border border-line bg-surface px-4 py-3 text-left text-sm leading-relaxed">
                    <p className="text-ink">{activeCard.exampleEn}</p>
                    <p className="mt-1 font-hindi text-ink-secondary">
                      {activeCard.exampleHi}
                    </p>
                  </div>
                </div>
              )}

              <p className="text-center text-xs text-ink-muted">
                {language === 'hi' ? 'पलटने के लिए टैप करें' : 'Tap card to flip'}
              </p>
            </button>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                disabled={safeIndex === 0}
                onClick={() => setCardIndex(safeIndex - 1)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink-secondary hover:bg-surface-muted disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{language === 'hi' ? 'पिछला' : 'Previous'}</span>
              </button>

              <div className="flex items-center gap-2">
                {canSpeak() && activeWord && (
                  <button
                    type="button"
                    onClick={() => speakEnglish(activeWord.wordEn)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-sm font-semibold text-ink-secondary hover:bg-surface-muted"
                  >
                    <Volume2 className="h-4 w-4 text-teal" />
                    <span>{language === 'hi' ? 'सुनें' : 'Listen'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onToggleLearned(activeCard.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                    learnedSet.has(activeCard.id)
                      ? 'border border-emerald/40 bg-emerald-soft text-emerald'
                      : 'bg-emerald text-white hover:opacity-90'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {learnedSet.has(activeCard.id)
                      ? language === 'hi'
                        ? 'सीखा हुआ'
                        : 'Learned'
                      : language === 'hi'
                        ? 'सीख लिया'
                        : 'Mark Learned'}
                  </span>
                </button>
              </div>

              <button
                type="button"
                disabled={safeIndex >= flashcards.length - 1}
                onClick={() => setCardIndex(safeIndex + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal px-4 py-2 text-sm font-semibold text-white hover:bg-teal-dark disabled:opacity-40"
              >
                <span>{language === 'hi' ? 'अगला' : 'Next'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )
      )}
    </section>
  );
}
