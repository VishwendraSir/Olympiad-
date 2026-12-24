import type { SceneObject, StudyCard, UserProgress, VocabScene } from '../types';

export function isWordSaved(progress: UserProgress, wordId: string): boolean {
  return progress.savedWords.includes(wordId);
}

export function toggleSavedWord(progress: UserProgress, wordId: string): UserProgress {
  const exists = progress.savedWords.includes(wordId);
  return {
    ...progress,
    savedWords: exists
      ? progress.savedWords.filter((id) => id !== wordId)
      : [...progress.savedWords, wordId],
  };
}

export function removeSavedWord(progress: UserProgress, wordId: string): UserProgress {
  if (!progress.savedWords.includes(wordId)) return progress;
  return {
    ...progress,
    savedWords: progress.savedWords.filter((id) => id !== wordId),
  };
}

export function clearSavedWords(progress: UserProgress): UserProgress {
  if (progress.savedWords.length === 0) return progress;
  return {
    ...progress,
    savedWords: [],
  };
}

export function getAllSceneObjects(scenes: VocabScene[]): SceneObject[] {
  return scenes.flatMap((scene) => scene.objects);
}

export function getSavedSceneObjects(
  scenes: VocabScene[],
  savedWordIds: string[],
): SceneObject[] {
  const byId = new Map<string, SceneObject>();
  for (const scene of scenes) {
    for (const obj of scene.objects) {
      byId.set(obj.id, obj);
    }
  }
  const result: SceneObject[] = [];
  for (const id of savedWordIds) {
    const found = byId.get(id);
    if (found) result.push(found);
  }
  return result;
}

export function computeSceneDiscoveryStats(
  scene: VocabScene,
  savedWordIds: string[],
): { total: number; saved: number; percent: number } {
  const savedSet = new Set(savedWordIds);
  const total = scene.objects.length;
  let saved = 0;
  for (const obj of scene.objects) {
    if (savedSet.has(obj.id)) saved += 1;
  }
  const percent = total > 0 ? Math.round((saved / total) * 100) : 0;
  return { total, saved, percent };
}

export function filterDictionaryWords(
  words: SceneObject[],
  query: string,
  sceneFilter: string,
): SceneObject[] {
  const normalizedQuery = query.trim().toLowerCase();
  return words.filter((word) => {
    if (sceneFilter !== 'all' && word.sceneId !== sceneFilter) {
      return false;
    }
    if (!normalizedQuery) return true;
    return (
      word.wordEn.toLowerCase().includes(normalizedQuery) ||
      word.wordHi.toLowerCase().includes(normalizedQuery) ||
      word.transliteration.toLowerCase().includes(normalizedQuery) ||
      word.partOfSpeech.en.toLowerCase().includes(normalizedQuery) ||
      word.exampleEn.toLowerCase().includes(normalizedQuery) ||
      word.exampleHi.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function buildDictionaryFlashcards(words: SceneObject[]): StudyCard[] {
  return words.map((w) => ({
    id: `dict:${w.id}`,
    chapterId: 0,
    category: w.partOfSpeech,
    frontEn: w.wordEn,
    frontHintHi: `${w.phonetic} · Tap to see Hindi meaning`,
    backEn: `${w.wordEn} (${w.transliteration})`,
    backHi: w.wordHi,
    exampleEn: w.exampleEn,
    exampleHi: w.exampleHi,
    speechText: w.wordEn,
  }));
}

export function getDailyWordIndex(totalWords: number, date: Date = new Date()): number {
  if (totalWords <= 0) return 0;
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diffMs = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diffMs / 86_400_000);
  return Math.abs(dayOfYear) % totalWords;
}

