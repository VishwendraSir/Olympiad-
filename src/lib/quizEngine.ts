import type {
  AnswerRecord,
  ChapterStats,
  GradeLevel,
  LanguageMode,
  OptionKey,
  PracticeMode,
  Question,
  SectionBreakdown,
  StudyCard,
  UserProgress,
} from '../types';

export const DEFAULT_PROGRESS: UserProgress = {
  answers: {},
  bookmarks: [],
  learnedCards: [],
  savedWords: [],
  currentStreak: 0,
  bestStreak: 0,
  totalCorrectAllTime: 0,
  language: 'both',
  practiceMode: 'guided',
  lastChapterId: null,
  activeGrade: 3,
};

export function createInitialProgress(): UserProgress {
  return {
    answers: {},
    bookmarks: [],
    learnedCards: [],
    savedWords: [],
    currentStreak: 0,
    bestStreak: 0,
    totalCorrectAllTime: 0,
    language: 'both',
    practiceMode: 'guided',
    lastChapterId: null,
    activeGrade: 3,
  };
}

export function sanitizeProgress(raw: unknown): UserProgress {
  if (!raw || typeof raw !== 'object') {
    return createInitialProgress();
  }
  const obj = raw as Record<string, unknown>;
  const answers: Record<string, AnswerRecord> = {};
  if (obj.answers && typeof obj.answers === 'object') {
    for (const [id, rec] of Object.entries(obj.answers as Record<string, unknown>)) {
      if (!rec || typeof rec !== 'object') continue;
      const r = rec as Record<string, unknown>;
      if (
        typeof r.selectedKey === 'string' &&
        ['A', 'B', 'C', 'D', 'E'].includes(r.selectedKey) &&
        typeof r.isCorrect === 'boolean' &&
        typeof r.answeredAt === 'number'
      ) {
        answers[id] = {
          selectedKey: r.selectedKey as OptionKey,
          isCorrect: r.isCorrect,
          answeredAt: r.answeredAt,
        };
      }
    }
  }

  const bookmarks = Array.isArray(obj.bookmarks)
    ? Array.from(new Set(obj.bookmarks.filter((b): b is string => typeof b === 'string')))
    : [];

  const learnedCards = Array.isArray(obj.learnedCards)
    ? Array.from(new Set(obj.learnedCards.filter((c): c is string => typeof c === 'string')))
    : [];

  const savedWords = Array.isArray(obj.savedWords)
    ? Array.from(new Set(obj.savedWords.filter((w): w is string => typeof w === 'string')))
    : [];

  const language: LanguageMode =
    obj.language === 'en' || obj.language === 'hi' || obj.language === 'both'
      ? obj.language
      : 'both';

  const practiceMode: PracticeMode =
    obj.practiceMode === 'guided' || obj.practiceMode === 'exam'
      ? obj.practiceMode
      : 'guided';

  return {
    answers,
    bookmarks,
    learnedCards,
    savedWords,
    currentStreak:
      typeof obj.currentStreak === 'number' && obj.currentStreak >= 0
        ? Math.floor(obj.currentStreak)
        : 0,
    bestStreak:
      typeof obj.bestStreak === 'number' && obj.bestStreak >= 0
        ? Math.floor(obj.bestStreak)
        : 0,
    totalCorrectAllTime:
      typeof obj.totalCorrectAllTime === 'number' && obj.totalCorrectAllTime >= 0
        ? Math.floor(obj.totalCorrectAllTime)
        : 0,
    language,
    practiceMode,
    lastChapterId: typeof obj.lastChapterId === 'number' ? obj.lastChapterId : null,
    activeGrade:
      obj.activeGrade === 1 ||
      obj.activeGrade === 2 ||
      obj.activeGrade === 3 ||
      obj.activeGrade === 4 ||
      obj.activeGrade === 5
        ? (obj.activeGrade as GradeLevel)
        : 3,
  };
}

export function isCorrectAnswer(question: Question, selectedKey: OptionKey): boolean {
  return question.correctKey === selectedKey;
}

export function applyGuidedAnswer(
  progress: UserProgress,
  question: Question,
  selectedKey: OptionKey,
  now: number = Date.now(),
): { progress: UserProgress; isCorrect: boolean } {
  const isCorrect = isCorrectAnswer(question, selectedKey);
  const nextStreak = isCorrect ? progress.currentStreak + 1 : 0;
  const nextBest = Math.max(progress.bestStreak, nextStreak);
  const hadPrevious = Boolean(progress.answers[question.id]);
  const nextTotalCorrect =
    isCorrect && !hadPrevious
      ? progress.totalCorrectAllTime + 1
      : progress.totalCorrectAllTime;

  return {
    isCorrect,
    progress: {
      ...progress,
      answers: {
        ...progress.answers,
        [question.id]: {
          selectedKey,
          isCorrect,
          answeredAt: now,
        },
      },
      currentStreak: nextStreak,
      bestStreak: nextBest,
      totalCorrectAllTime: nextTotalCorrect,
      lastChapterId: question.chapterId,
    },
  };
}

export function toggleBookmark(progress: UserProgress, questionId: string): UserProgress {
  const exists = progress.bookmarks.includes(questionId);
  return {
    ...progress,
    bookmarks: exists
      ? progress.bookmarks.filter((id) => id !== questionId)
      : [...progress.bookmarks, questionId],
  };
}

export function computeChapterStats(
  chapterId: number,
  questions: Question[],
  answers: Record<string, AnswerRecord>,
): ChapterStats {
  const total = questions.length;
  let answered = 0;
  let correct = 0;
  for (const q of questions) {
    const rec = answers[q.id];
    if (rec) {
      answered += 1;
      if (rec.isCorrect) correct += 1;
    }
  }
  const incorrect = answered - correct;
  const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
  const completion = total > 0 ? Math.round((answered / total) * 100) : 0;
  return { chapterId, total, answered, correct, incorrect, accuracy, completion };
}

export function computeOverallStats(
  questions: Question[],
  answers: Record<string, AnswerRecord>,
): { total: number; answered: number; correct: number; incorrect: number; accuracy: number; completion: number } {
  const total = questions.length;
  let answered = 0;
  let correct = 0;
  for (const q of questions) {
    const rec = answers[q.id];
    if (rec) {
      answered += 1;
      if (rec.isCorrect) correct += 1;
    }
  }
  const incorrect = answered - correct;
  return {
    total,
    answered,
    correct,
    incorrect,
    accuracy: answered > 0 ? Math.round((correct / answered) * 100) : 0,
    completion: total > 0 ? Math.round((answered / total) * 100) : 0,
  };
}

export function gradeExamSheet(
  questions: Question[],
  selections: Record<string, OptionKey>,
): {
  total: number;
  answered: number;
  unanswered: number;
  correct: number;
  incorrect: number;
  scorePercent: number;
  details: Array<{
    questionId: string;
    selectedKey: OptionKey | null;
    correctKey: OptionKey;
    isCorrect: boolean;
  }>;
} {
  let answered = 0;
  let correct = 0;
  const details = questions.map((q) => {
    const selectedKey = selections[q.id] ?? null;
    if (selectedKey !== null) answered += 1;
    const isCorrect = selectedKey !== null && selectedKey === q.correctKey;
    if (isCorrect) correct += 1;
    return {
      questionId: q.id,
      selectedKey,
      correctKey: q.correctKey,
      isCorrect,
    };
  });
  const total = questions.length;
  const unanswered = total - answered;
  const incorrect = answered - correct;
  const scorePercent = total > 0 ? Math.round((correct / total) * 100) : 0;
  return { total, answered, unanswered, correct, incorrect, scorePercent, details };
}

export function mergeExamIntoProgress(
  progress: UserProgress,
  questions: Question[],
  selections: Record<string, OptionKey>,
  now: number = Date.now(),
): UserProgress {
  const nextAnswers = { ...progress.answers };
  let totalCorrect = progress.totalCorrectAllTime;
  for (const q of questions) {
    const chosen = selections[q.id];
    if (!chosen) continue;
    const isCorrect = chosen === q.correctKey;
    if (isCorrect && !nextAnswers[q.id]) {
      totalCorrect += 1;
    }
    nextAnswers[q.id] = {
      selectedKey: chosen,
      isCorrect,
      answeredAt: now,
    };
  }
  return {
    ...progress,
    answers: nextAnswers,
    totalCorrectAllTime: totalCorrect,
  };
}

export function buildMixedQuiz(
  allQuestions: Question[],
  count: number,
  seed: number = Date.now(),
): Question[] {
  const target = Math.max(0, Math.min(count, allQuestions.length));
  const pool = [...allQuestions];
  // Deterministic Mulberry32 PRNG for reproducible tests
  let s = seed >>> 0;
  const rand = () => {
    s += 0x6d2b79f5;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, target);
}

export function getReviewQuestions(
  allQuestions: Question[],
  progress: UserProgress,
  filter: 'mistakes' | 'bookmarked' | 'answered',
): Question[] {
  if (filter === 'mistakes') {
    return allQuestions.filter((q) => {
      const rec = progress.answers[q.id];
      return rec && !rec.isCorrect;
    });
  }
  if (filter === 'bookmarked') {
    const set = new Set(progress.bookmarks);
    return allQuestions.filter((q) => set.has(q.id));
  }
  return allQuestions.filter((q) => Boolean(progress.answers[q.id]));
}

export function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function findFirstUnansweredIndex(
  questions: Question[],
  answers: Record<string, AnswerRecord>,
): number {
  const idx = questions.findIndex((q) => !answers[q.id]);
  return idx === -1 ? 0 : idx;
}

export function clearChapterAnswers(
  progress: UserProgress,
  chapterQuestions: Question[],
): UserProgress {
  const nextAnswers = { ...progress.answers };
  for (const q of chapterQuestions) {
    delete nextAnswers[q.id];
  }
  return {
    ...progress,
    answers: nextAnswers,
  };
}

export function toggleLearnedCard(progress: UserProgress, cardId: string): UserProgress {
  const exists = progress.learnedCards.includes(cardId);
  return {
    ...progress,
    learnedCards: exists
      ? progress.learnedCards.filter((id) => id !== cardId)
      : [...progress.learnedCards, cardId],
  };
}

export function getUniqueSections(
  questions: Question[],
): Array<{ key: string; en: string; hi: string; count: number }> {
  const map = new Map<string, { key: string; en: string; hi: string; count: number }>();
  for (const q of questions) {
    const key = q.section.en;
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(key, { key, en: q.section.en, hi: q.section.hi, count: 1 });
    }
  }
  return Array.from(map.values());
}

export function computeSectionBreakdown(
  questions: Question[],
  selections: Record<string, OptionKey>,
): SectionBreakdown[] {
  const map = new Map<string, SectionBreakdown>();
  for (const q of questions) {
    const key = q.section.en;
    let entry = map.get(key);
    if (!entry) {
      entry = {
        key,
        labelEn: q.section.en,
        labelHi: q.section.hi,
        total: 0,
        correct: 0,
        incorrect: 0,
        unanswered: 0,
        accuracy: 0,
      };
      map.set(key, entry);
    }
    entry.total += 1;
    const pick = selections[q.id];
    if (!pick) {
      entry.unanswered += 1;
    } else if (pick === q.correctKey) {
      entry.correct += 1;
    } else {
      entry.incorrect += 1;
    }
  }
  for (const entry of map.values()) {
    entry.accuracy = entry.total > 0 ? Math.round((entry.correct / entry.total) * 100) : 0;
  }
  return Array.from(map.values());
}

export function computeStarRating(scorePercent: number): 1 | 2 | 3 {
  if (scorePercent >= 80) return 3;
  if (scorePercent >= 50) return 2;
  return 1;
}

export function shuffleDeterministic<T>(items: T[], seed: number): T[] {
  const pool = [...items];
  let s = seed >>> 0;
  const rand = () => {
    s += 0x6d2b79f5;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

export interface MatchTile {
  tileId: string;
  pairId: string;
  side: 'prompt' | 'answer';
  primaryText: string;
  secondaryText?: string;
}

export function buildMatchRound(
  cards: StudyCard[],
  maxPairs: number = 5,
  seed: number = Date.now(),
): { left: MatchTile[]; right: MatchTile[]; pairCount: number } {
  const selected = shuffleDeterministic(cards, seed).slice(
    0,
    Math.max(0, Math.min(maxPairs, cards.length)),
  );
  const left: MatchTile[] = selected.map((c) => ({
    tileId: `L-${c.id}`,
    pairId: c.id,
    side: 'prompt',
    primaryText: c.frontEn,
    secondaryText: c.frontHintHi,
  }));
  const right: MatchTile[] = shuffleDeterministic(
    selected.map((c) => ({
      tileId: `R-${c.id}`,
      pairId: c.id,
      side: 'answer' as const,
      primaryText: c.backEn,
      secondaryText: c.backHi,
    })),
    seed + 97,
  );
  return { left, right, pairCount: selected.length };
}

export function isMatchPair(a: MatchTile | null, b: MatchTile | null): boolean {
  if (!a || !b) return false;
  return a.pairId === b.pairId && a.side !== b.side;
}

