import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyGuidedAnswer,
  buildMatchRound,
  buildMixedQuiz,
  clearChapterAnswers,
  computeChapterStats,
  computeOverallStats,
  computeSectionBreakdown,
  computeStarRating,
  createInitialProgress,
  findFirstUnansweredIndex,
  formatTimer,
  getReviewQuestions,
  getUniqueSections,
  gradeExamSheet,
  isMatchPair,
  mergeExamIntoProgress,
  sanitizeProgress,
  shuffleDeterministic,
  toggleBookmark,
  toggleLearnedCard,
} from './quizEngine';
import type { StudyCard } from '../types';
import type { Question } from '../types';

const SAMPLE_QUESTIONS: Question[] = [
  {
    id: 't-q1',
    chapterId: 1,
    number: 1,
    section: { en: 'Test', hi: 'परीक्षा' },
    promptEn: 'Question 1',
    promptHi: 'प्रश्न 1',
    options: [
      { key: 'A', text: 'One' },
      { key: 'B', text: 'Two' },
      { key: 'C', text: 'Three' },
      { key: 'D', text: 'Four' },
    ],
    correctKey: 'B',
    explanationEn: 'B is correct.',
    explanationHi: 'B सही है।',
  },
  {
    id: 't-q2',
    chapterId: 1,
    number: 2,
    section: { en: 'Test', hi: 'परीक्षा' },
    promptEn: 'Question 2',
    promptHi: 'प्रश्न 2',
    options: [
      { key: 'A', text: 'Alpha' },
      { key: 'B', text: 'Beta' },
      { key: 'C', text: 'Gamma' },
      { key: 'D', text: 'Delta' },
    ],
    correctKey: 'C',
    explanationEn: 'C is correct.',
    explanationHi: 'C सही है।',
  },
  {
    id: 't-q3',
    chapterId: 2,
    number: 1,
    section: { en: 'Test', hi: 'परीक्षा' },
    promptEn: 'Question 3',
    promptHi: 'प्रश्न 3',
    options: [
      { key: 'A', text: 'Sun' },
      { key: 'B', text: 'Moon' },
      { key: 'C', text: 'Star' },
      { key: 'D', text: 'Sky' },
    ],
    correctKey: 'A',
    explanationEn: 'A is correct.',
    explanationHi: 'A सही है।',
  },
];

describe('quizEngine pure logic', () => {
  it('applies guided answers and updates streaks accurately', () => {
    let progress = createInitialProgress();
    const r1 = applyGuidedAnswer(progress, SAMPLE_QUESTIONS[0], 'B', 100);
    assert.equal(r1.isCorrect, true);
    assert.equal(r1.progress.currentStreak, 1);
    assert.equal(r1.progress.bestStreak, 1);
    assert.equal(r1.progress.totalCorrectAllTime, 1);

    const r2 = applyGuidedAnswer(r1.progress, SAMPLE_QUESTIONS[1], 'C', 200);
    assert.equal(r2.isCorrect, true);
    assert.equal(r2.progress.currentStreak, 2);
    assert.equal(r2.progress.bestStreak, 2);
    assert.equal(r2.progress.totalCorrectAllTime, 2);

    const r3 = applyGuidedAnswer(r2.progress, SAMPLE_QUESTIONS[2], 'D', 300);
    assert.equal(r3.isCorrect, false);
    assert.equal(r3.progress.currentStreak, 0);
    assert.equal(r3.progress.bestStreak, 2);
    assert.equal(r3.progress.totalCorrectAllTime, 2);
  });

  it('computes chapter and overall stats properly', () => {
    let progress = createInitialProgress();
    progress = applyGuidedAnswer(progress, SAMPLE_QUESTIONS[0], 'B', 1).progress;
    progress = applyGuidedAnswer(progress, SAMPLE_QUESTIONS[1], 'A', 2).progress;

    const ch1 = computeChapterStats(1, SAMPLE_QUESTIONS.slice(0, 2), progress.answers);
    assert.equal(ch1.total, 2);
    assert.equal(ch1.answered, 2);
    assert.equal(ch1.correct, 1);
    assert.equal(ch1.incorrect, 1);
    assert.equal(ch1.accuracy, 50);
    assert.equal(ch1.completion, 100);

    const overall = computeOverallStats(SAMPLE_QUESTIONS, progress.answers);
    assert.equal(overall.total, 3);
    assert.equal(overall.answered, 2);
    assert.equal(overall.completion, 67);
  });

  it('grades exam sheet with unanswered questions and merges into progress', () => {
    const result = gradeExamSheet(SAMPLE_QUESTIONS, {
      't-q1': 'B',
      't-q2': 'A',
    });
    assert.equal(result.total, 3);
    assert.equal(result.answered, 2);
    assert.equal(result.unanswered, 1);
    assert.equal(result.correct, 1);
    assert.equal(result.incorrect, 1);
    assert.equal(result.scorePercent, 33);

    const merged = mergeExamIntoProgress(
      createInitialProgress(),
      SAMPLE_QUESTIONS,
      { 't-q1': 'B', 't-q2': 'A' },
      500,
    );
    assert.equal(Object.keys(merged.answers).length, 2);
    assert.equal(merged.answers['t-q1'].isCorrect, true);
    assert.equal(merged.answers['t-q2'].isCorrect, false);
  });

  it('toggles bookmarks and filters review lists', () => {
    let progress = createInitialProgress();
    progress = applyGuidedAnswer(progress, SAMPLE_QUESTIONS[0], 'A', 1).progress;
    progress = applyGuidedAnswer(progress, SAMPLE_QUESTIONS[1], 'C', 2).progress;
    progress = toggleBookmark(progress, 't-q3');

    assert.deepEqual(
      getReviewQuestions(SAMPLE_QUESTIONS, progress, 'mistakes').map((q) => q.id),
      ['t-q1'],
    );
    assert.deepEqual(
      getReviewQuestions(SAMPLE_QUESTIONS, progress, 'bookmarked').map((q) => q.id),
      ['t-q3'],
    );
    assert.equal(getReviewQuestions(SAMPLE_QUESTIONS, progress, 'answered').length, 2);

    progress = toggleBookmark(progress, 't-q3');
    assert.equal(progress.bookmarks.length, 0);
  });

  it('builds reproducible mixed quiz without duplicates', () => {
    const quizA = buildMixedQuiz(SAMPLE_QUESTIONS, 3, 42);
    const quizB = buildMixedQuiz(SAMPLE_QUESTIONS, 3, 42);
    assert.deepEqual(
      quizA.map((q) => q.id),
      quizB.map((q) => q.id),
    );
    assert.equal(new Set(quizA.map((q) => q.id)).size, 3);
    assert.equal(buildMixedQuiz(SAMPLE_QUESTIONS, 99, 7).length, 3);
  });

  it('sanitizes malformed persisted state safely', () => {
    assert.deepEqual(sanitizeProgress(null), createInitialProgress());
    const recovered = sanitizeProgress({
      language: 'invalid',
      practiceMode: 'exam',
      currentStreak: -5,
      bookmarks: ['t-q1', 123, 't-q1'],
      answers: {
        't-q1': { selectedKey: 'B', isCorrect: true, answeredAt: 10 },
        bad: { selectedKey: 'Z', isCorrect: 'yes' },
      },
    });
    assert.equal(recovered.language, 'both');
    assert.equal(recovered.practiceMode, 'exam');
    assert.equal(recovered.currentStreak, 0);
    assert.deepEqual(recovered.bookmarks, ['t-q1']);
    assert.equal(Object.keys(recovered.answers).length, 1);
  });

  it('formats timer, locates first unanswered, and clears chapter answers', () => {
    assert.equal(formatTimer(0), '00:00');
    assert.equal(formatTimer(65), '01:05');
    assert.equal(formatTimer(600), '10:00');

    let progress = createInitialProgress();
    progress = applyGuidedAnswer(progress, SAMPLE_QUESTIONS[0], 'B', 1).progress;
    assert.equal(findFirstUnansweredIndex(SAMPLE_QUESTIONS, progress.answers), 1);

    const cleared = clearChapterAnswers(progress, SAMPLE_QUESTIONS.slice(0, 2));
    assert.equal(Object.keys(cleared.answers).length, 0);
  });

  it('tracks learned flashcards, computes section breakdowns, and awards stars', () => {
    let progress = createInitialProgress();
    progress = toggleLearnedCard(progress, 'sc-1-1');
    assert.deepEqual(progress.learnedCards, ['sc-1-1']);
    progress = toggleLearnedCard(progress, 'sc-1-1');
    assert.deepEqual(progress.learnedCards, []);

    const sections = getUniqueSections(SAMPLE_QUESTIONS);
    assert.equal(sections.length, 1);
    assert.equal(sections[0].count, 3);

    const breakdown = computeSectionBreakdown(SAMPLE_QUESTIONS, {
      't-q1': 'B',
      't-q2': 'A',
    });
    assert.equal(breakdown[0].correct, 1);
    assert.equal(breakdown[0].incorrect, 1);
    assert.equal(breakdown[0].unanswered, 1);
    assert.equal(breakdown[0].accuracy, 33);

    assert.equal(computeStarRating(90), 3);
    assert.equal(computeStarRating(60), 2);
    assert.equal(computeStarRating(20), 1);
  });

  it('builds deterministic match rounds and checks pairs accurately', () => {
    const cards: StudyCard[] = [
      {
        id: 'm1',
        chapterId: 7,
        category: { en: 'Pair', hi: 'जोड़ा' },
        frontEn: 'Between',
        backEn: 'Two items',
        backHi: 'दो के बीच',
        exampleEn: 'Between two.',
        exampleHi: 'दो के बीच।',
      },
      {
        id: 'm2',
        chapterId: 7,
        category: { en: 'Pair', hi: 'जोड़ा' },
        frontEn: 'Among',
        backEn: 'Many items',
        backHi: 'कई के बीच',
        exampleEn: 'Among many.',
        exampleHi: 'कई के बीच।',
      },
    ];
    const r1 = buildMatchRound(cards, 5, 42);
    const r2 = buildMatchRound(cards, 5, 42);
    assert.deepEqual(r1, r2);
    assert.equal(r1.pairCount, 2);

    const leftFirst = r1.left[0];
    const rightMatch = r1.right.find((t) => t.pairId === leftFirst.pairId)!;
    const rightWrong = r1.right.find((t) => t.pairId !== leftFirst.pairId)!;
    assert.equal(isMatchPair(leftFirst, rightMatch), true);
    assert.equal(isMatchPair(leftFirst, rightWrong), false);
    assert.equal(isMatchPair(leftFirst, leftFirst), false);

    assert.deepEqual(
      shuffleDeterministic([1, 2, 3, 4], 99),
      shuffleDeterministic([1, 2, 3, 4], 99),
    );
  });
});
