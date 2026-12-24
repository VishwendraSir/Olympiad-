import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  Eye,
  EyeOff,
  Image as ImageIcon,
  RotateCw,
  Volume2,
} from 'lucide-react';
import { computeSceneDiscoveryStats, isWordSaved } from '../lib/dictionaryEngine';
import { canSpeak, speakEnglish, speakHindi } from '../lib/speech';
import type { LanguageMode, UserProgress, VocabScene } from '../types';

interface SceneExplorerProps {
  scenes: VocabScene[];
  progress: UserProgress;
  language: LanguageMode;
  onToggleSavedWord: (wordId: string) => void;
  onOpenDictionary: () => void;
}

export function SceneExplorer({
  scenes,
  progress,
  language,
  onToggleSavedWord,
  onOpenDictionary,
}: SceneExplorerProps) {
  const [activeSceneId, setActiveSceneId] = useState<string>(scenes[0]?.id ?? '');
  const activeScene = scenes.find((s) => s.id === activeSceneId) ?? scenes[0];
  const [selectedObjectId, setSelectedObjectId] = useState<string>(
    activeScene?.objects[0]?.id ?? '',
  );
  const [flipped, setFlipped] = useState(false);
  const [showLabels, setShowLabels] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Keep selected object aligned whenever user changes scene
  useEffect(() => {
    if (!activeScene) return;
    const stillInScene = activeScene.objects.some((o) => o.id === selectedObjectId);
    if (!stillInScene) {
      setSelectedObjectId(activeScene.objects[0]?.id ?? '');
      setFlipped(false);
    }
  }, [activeScene, selectedObjectId]);

  useEffect(() => {
    setFlipped(false);
  }, [selectedObjectId]);

  if (!activeScene) return null;

  const selectedIndex = Math.max(
    0,
    activeScene.objects.findIndex((o) => o.id === selectedObjectId),
  );
  const selectedObject = activeScene.objects[selectedIndex] ?? activeScene.objects[0];
  const isSelectedSaved = selectedObject
    ? isWordSaved(progress, selectedObject.id)
    : false;
  const sceneStats = computeSceneDiscoveryStats(activeScene, progress.savedWords);
  const imageFailed = Boolean(failedImages[activeScene.id]);

  const handleSelectScene = (scene: VocabScene) => {
    setActiveSceneId(scene.id);
    setSelectedObjectId(scene.objects[0]?.id ?? '');
    setFlipped(false);
  };

  const handleNextObject = () => {
    const nextIdx = (selectedIndex + 1) % activeScene.objects.length;
    setSelectedObjectId(activeScene.objects[nextIdx].id);
  };

  return (
    <section className="mt-5 space-y-5">
      {/* Scene Switcher Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={language === 'hi' ? 'दृश्य चुनें' : 'Choose a scene'}
          className="flex flex-wrap items-center gap-1.5"
        >
          {scenes.map((scene) => {
            const active = scene.id === activeScene.id;
            const stats = computeSceneDiscoveryStats(scene, progress.savedWords);
            return (
              <button
                key={scene.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectScene(scene)}
                className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-teal text-white shadow-xs'
                    : 'border border-line bg-surface text-ink-secondary hover:bg-surface-muted hover:text-ink'
                }`}
              >
                <span>{language === 'hi' ? scene.titleHi : scene.titleEn}</span>
                <span
                  className={`font-mono text-[10.5px] font-medium tabular-nums ${
                    active ? 'text-white/85' : 'text-ink-muted'
                  }`}
                >
                  {stats.saved}/{stats.total}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowLabels((v) => !v)}
          aria-pressed={showLabels}
          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
            showLabels
              ? 'border-teal/40 bg-teal-soft text-teal'
              : 'border-line bg-surface text-ink-secondary hover:bg-surface-muted hover:text-ink'
          }`}
        >
          {showLabels ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          <span>
            {showLabels
              ? language === 'hi'
                ? 'नाम छिपाएँ'
                : 'Hide Labels'
              : language === 'hi'
                ? 'नाम दिखाएँ'
                : 'Show Labels'}
          </span>
        </button>
      </div>

      {/* Two-zone interactive explorer */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(310px,1fr)] lg:items-stretch">
        {/* Left Zone: Illustrated Scene with Interactive Object Pins */}
        <div className="flex flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
            <div>
              <h2 className="font-display text-base font-bold text-ink sm:text-lg">
                {language === 'hi' ? activeScene.titleHi : activeScene.titleEn}
                {language === 'both' && (
                  <span className="ml-2 font-hindi text-sm font-semibold text-amber">
                    {activeScene.titleHi}
                  </span>
                )}
              </h2>
              <p className="text-xs text-ink-muted">
                {language === 'hi' ? activeScene.subtitleHi : activeScene.subtitleEn}
              </p>
            </div>
            <p className="font-mono text-xs font-semibold text-teal tabular-nums">
              {sceneStats.saved}/{sceneStats.total}{' '}
              {language === 'hi' ? 'सहेजे गए' : 'saved'}
            </p>
          </div>

          <div className="relative aspect-[16/9] w-full bg-surface-muted">
            {!imageFailed ? (
              <img
                src={activeScene.imageUrl}
                alt={`${activeScene.titleEn} — ${activeScene.subtitleEn}`}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [activeScene.id]: true }))
                }
                className="h-full w-full select-none object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-teal-soft via-canvas to-amber-soft p-6 text-center text-ink-secondary">
                <ImageIcon className="h-10 w-10 text-teal/60" />
                <p className="font-display text-base font-bold text-ink">
                  {activeScene.titleEn}
                </p>
                <p className="text-xs text-ink-muted">
                  Use the object buttons below to explore and save vocabulary words.
                </p>
              </div>
            )}

            {/* Interactive object hotspots */}
            {activeScene.objects.map((obj, idx) => {
              const saved = isWordSaved(progress, obj.id);
              const selected = obj.id === selectedObject?.id;
              const alignRight = obj.xPct > 74;
              const placement =
                obj.labelPlacement ?? (obj.yPct < 24 ? 'bottom' : 'top');

              let labelPosClass = '';
              if (placement === 'left') {
                labelPosClass = 'right-full mr-1.5 top-1/2 -translate-y-1/2';
              } else if (placement === 'right') {
                labelPosClass = 'left-full ml-1.5 top-1/2 -translate-y-1/2';
              } else {
                const vertical =
                  placement === 'bottom' ? 'top-full mt-1.5' : 'bottom-full mb-1.5';
                const horizontal = alignRight
                  ? 'right-0'
                  : obj.xPct < 18
                    ? 'left-0'
                    : 'left-1/2 -translate-x-1/2';
                labelPosClass = `${vertical} ${horizontal}`;
              }

              const showBilingual = language === 'both' && selected;

              return (
                <button
                  key={obj.id}
                  type="button"
                  onClick={() => setSelectedObjectId(obj.id)}
                  aria-label={`${obj.wordEn} (${obj.wordHi})${saved ? ' — saved' : ''}`}
                  aria-pressed={selected}
                  style={{ left: `${obj.xPct}%`, top: `${obj.yPct}%` }}
                  className={`group absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal ${
                    selected ? 'z-30 scale-110' : 'z-10 hover:z-20 hover:scale-110'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 font-mono text-xs font-bold shadow-md transition-colors sm:h-9 sm:w-9 ${
                      saved
                        ? selected
                          ? 'border-white bg-emerald text-white ring-3 ring-emerald/45'
                          : 'border-white bg-emerald text-white'
                        : selected
                          ? 'border-white bg-teal text-white ring-3 ring-teal/45'
                          : 'border-white bg-surface/95 text-ink hover:bg-teal hover:text-white'
                    }`}
                  >
                    {saved ? <Check className="h-4 w-4" strokeWidth={2.75} /> : idx + 1}
                  </span>

                  {(showLabels || selected) && (
                    <span
                      className={`pointer-events-none absolute whitespace-nowrap rounded-lg px-2 py-0.5 text-[11px] font-semibold shadow-sm backdrop-blur-xs ${labelPosClass} ${
                        selected
                          ? 'bg-ink/95 text-white ring-1 ring-white/25'
                          : 'bg-ink/85 text-white/95'
                      }`}
                    >
                      {language === 'hi' ? obj.wordHi : obj.wordEn}
                      {showBilingual && (
                        <span className="ml-1 font-hindi font-medium text-amber-soft">
                          {obj.wordHi}
                        </span>
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick-tap object list beneath image for mobile & keyboard learners */}
          <div className="flex flex-wrap items-center gap-1.5 border-t border-line bg-canvas/70 px-4 py-3">
            {activeScene.objects.map((obj, idx) => {
              const saved = isWordSaved(progress, obj.id);
              const selected = obj.id === selectedObject?.id;
              return (
                <button
                  key={obj.id}
                  type="button"
                  onClick={() => setSelectedObjectId(obj.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    selected
                      ? 'bg-teal text-white'
                      : saved
                        ? 'border border-emerald/35 bg-emerald-soft text-emerald hover:bg-emerald/15'
                        : 'border border-line bg-surface text-ink-secondary hover:bg-surface-muted hover:text-ink'
                  }`}
                >
                  <span className="font-mono text-[10.5px] opacity-80 tabular-nums">
                    {saved ? '✓' : idx + 1}
                  </span>
                  <span>{language === 'hi' ? obj.wordHi : obj.wordEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Zone: Interactive Bilingual Object Flashcard */}
        {selectedObject && (
          <div className="flex flex-col justify-between rounded-3xl border border-line bg-surface p-5 shadow-xs sm:p-6">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                <span>
                  {language === 'hi'
                    ? selectedObject.partOfSpeech.hi
                    : selectedObject.partOfSpeech.en}
                  {' · '}
                  <span className="font-mono">{selectedObject.phonetic}</span>
                </span>
                <span className="font-mono font-semibold tabular-nums">
                  {selectedIndex + 1}/{activeScene.objects.length}
                </span>
              </div>

              {/* Flip card surface */}
              <button
                type="button"
                onClick={() => setFlipped((v) => !v)}
                aria-label={flipped ? 'Show word translations' : 'Flip for example sentence'}
                className={`mt-4 flex min-h-[218px] w-full flex-col justify-between rounded-2xl border p-5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal ${
                  flipped
                    ? 'border-teal/40 bg-teal-soft/55'
                    : 'border-line bg-canvas/60 hover:border-teal/45 hover:bg-canvas'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-semibold text-teal">
                  <span>
                    {flipped
                      ? language === 'hi'
                        ? 'उदाहरण और सुझाव'
                        : 'Example & Memory Tip'
                      : language === 'hi'
                        ? 'द्विभाषी शब्द कार्ड'
                        : 'Bilingual Word Card'}
                  </span>
                  <RotateCw className="h-3.5 w-3.5 text-ink-muted" />
                </div>

                {!flipped ? (
                  <div className="my-4 space-y-2 text-center">
                    <h3 className="font-display text-3xl font-bold tracking-tight text-ink">
                      {selectedObject.wordEn}
                    </h3>
                    <p className="font-hindi text-2xl font-bold text-amber">
                      {selectedObject.wordHi}
                    </p>
                    <p className="text-xs font-medium text-ink-muted">
                      {selectedObject.transliteration}
                    </p>
                  </div>
                ) : (
                  <div className="my-3 space-y-3">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold leading-relaxed text-ink">
                        “{selectedObject.exampleEn}”
                      </p>
                      <p className="font-hindi text-sm leading-relaxed text-amber">
                        “{selectedObject.exampleHi}”
                      </p>
                    </div>
                    <p className="border-t border-line/80 pt-2.5 text-xs leading-relaxed text-ink-secondary">
                      <strong className="text-ink">
                        {language === 'hi' ? 'सुझाव:' : 'Tip:'}
                      </strong>{' '}
                      {language === 'hi' ? selectedObject.tipHi : selectedObject.tipEn}
                    </p>
                  </div>
                )}

                <p className="text-center text-[11px] font-medium text-ink-muted">
                  {flipped
                    ? language === 'hi'
                      ? 'शब्द देखने के लिए फिर टैप करें'
                      : 'Tap card to see translations'
                    : language === 'hi'
                      ? 'उदाहरण वाक्य देखने के लिए कार्ड टैप करें'
                      : 'Tap card to flip for bilingual example'}
                </p>
              </button>

              {/* Pronunciation Audio Row */}
              {canSpeak() && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakEnglish(selectedObject.wordEn)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-teal" />
                    <span>{language === 'hi' ? 'अंग्रेजी सुनें' : 'Listen EN'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakHindi(selectedObject.wordHi)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-amber" />
                    <span>{language === 'hi' ? 'हिंदी सुनें' : 'Listen HI'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Save & Next Actions */}
            <div className="mt-5 space-y-2.5 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => onToggleSavedWord(selectedObject.id)}
                className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  isSelectedSaved
                    ? 'border border-emerald/40 bg-emerald-soft text-emerald hover:bg-emerald/15'
                    : 'bg-teal text-white hover:bg-teal-dark'
                }`}
              >
                {isSelectedSaved ? (
                  <>
                    <BookmarkCheck className="h-4 w-4" />
                    <span>
                      {language === 'hi'
                        ? 'शब्दकोश में सहेजा गया'
                        : 'Saved in My Dictionary'}
                    </span>
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="h-4 w-4" />
                    <span>
                      {language === 'hi'
                        ? 'मेरे शब्दकोश में सहेजें'
                        : 'Save to My Dictionary'}
                    </span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={handleNextObject}
                  className="inline-flex items-center gap-1 font-semibold text-ink-secondary hover:text-teal"
                >
                  <span>{language === 'hi' ? 'अगली वस्तु' : 'Next object'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>

                {progress.savedWords.length > 0 && (
                  <button
                    type="button"
                    onClick={onOpenDictionary}
                    className="font-semibold text-teal hover:underline tabular-nums"
                  >
                    {language === 'hi'
                      ? `शब्दकोश खोलें (${progress.savedWords.length})`
                      : `Open Dictionary (${progress.savedWords.length})`}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
