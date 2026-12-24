import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_GRADES_QUESTIONS,
  ALL_GRADES_STUDY_CARDS,
  ALL_QUESTIONS,
  CHAPTERS,
  CLASS4_CHAPTERS,
  CLASS4_QUESTIONS,
  CLASS4_STUDY_CARDS,
  CLASS5_CHAPTERS,
  CLASS5_QUESTIONS,
  CLASS5_STUDY_CARDS,
  PASSAGES,
  STUDY_CARDS,
  getQuestionsForChapter,
} from './index';

describe('Wonder World Class 3, 4 & 5 dataset integrity', () => {
  it('contains exact Class 3 workbook + bonus counts across all 12 chapters (760 total)', () => {
    assert.equal(ALL_QUESTIONS.length, 760);
    assert.equal(getQuestionsForChapter(1, 3).length, 65);
    assert.equal(getQuestionsForChapter(2, 3).length, 65);
    assert.equal(getQuestionsForChapter(3, 3).length, 65);
    assert.equal(getQuestionsForChapter(4, 3).length, 65);
    assert.equal(getQuestionsForChapter(5, 3).length, 65);
    assert.equal(getQuestionsForChapter(6, 3).length, 60);
    assert.equal(getQuestionsForChapter(7, 3).length, 65);
    assert.equal(getQuestionsForChapter(8, 3).length, 65);
    assert.equal(getQuestionsForChapter(9, 3).length, 65);
    assert.equal(getQuestionsForChapter(10, 3).length, 65);
    assert.equal(getQuestionsForChapter(11, 3).length, 65);
    assert.equal(getQuestionsForChapter(12, 3).length, 50);
  });

  it('contains complete Class 4 (240 Qs, 24 cards) and Class 5 (240 Qs, 24 cards) syllabi', () => {
    assert.equal(CLASS4_CHAPTERS.length, 12);
    assert.equal(CLASS4_CHAPTERS.filter((c) => c.available).length, 12);
    assert.equal(CLASS4_QUESTIONS.length, 240);
    assert.equal(CLASS4_STUDY_CARDS.length, 24);
    for (let ch = 1; ch <= 12; ch++) {
      assert.equal(getQuestionsForChapter(ch, 4).length, 20, `Class 4 Ch ${ch}`);
    }

    assert.equal(CLASS5_CHAPTERS.length, 12);
    assert.equal(CLASS5_CHAPTERS.filter((c) => c.available).length, 12);
    assert.equal(CLASS5_QUESTIONS.length, 240);
    assert.equal(CLASS5_STUDY_CARDS.length, 24);
    for (let ch = 1; ch <= 12; ch++) {
      assert.equal(getQuestionsForChapter(ch, 5).length, 20, `Class 5 Ch ${ch}`);
    }

    assert.equal(ALL_GRADES_QUESTIONS.length, 1240);
    assert.equal(ALL_GRADES_STUDY_CARDS.length, 117);
  });

  it('has 12 Table of Contents chapters with all 12 available for Class 3', () => {
    assert.equal(CHAPTERS.length, 12);
    assert.equal(CHAPTERS.filter((c) => c.available).length, 12);
    assert.equal(CHAPTERS.filter((c) => !c.available).length, 0);
  });

  it('validates unique IDs, valid keys, passages, and bilingual text on all 1,240 questions', () => {
    const ids = new Set<string>();
    const chapterNumbers = new Set<string>();
    for (const q of ALL_GRADES_QUESTIONS) {
      assert.equal(ids.has(q.id), false, `Duplicate ID: ${q.id}`);
      ids.add(q.id);
      const numKey = `${q.grade ?? 3}:${q.chapterId}:${q.number}`;
      assert.equal(chapterNumbers.has(numKey), false, `Duplicate number ${numKey} (${q.id})`);
      chapterNumbers.add(numKey);
      assert.ok(q.promptEn.trim().length > 0, `Empty promptEn for ${q.id}`);
      assert.ok(q.promptHi.trim().length > 0, `Empty promptHi for ${q.id}`);
      assert.ok(q.explanationEn.trim().length > 0, `Empty explanationEn for ${q.id}`);
      assert.ok(q.explanationHi.trim().length > 0, `Empty explanationHi for ${q.id}`);
      assert.ok(q.options.length >= 4 && q.options.length <= 5, `Bad option count for ${q.id}`);
      assert.ok(
        q.options.some((opt) => opt.key === q.correctKey),
        `correctKey ${q.correctKey} missing from options in ${q.id}`,
      );
      if (q.passageId) {
        assert.ok(PASSAGES[q.passageId], `Missing passage ${q.passageId} for ${q.id}`);
      }
    }
  });

  it('validates unique bilingual study flashcards covering all 12 chapters in every grade', () => {
    assert.equal(STUDY_CARDS.length, 69);
    const cardIds = new Set<string>();
    for (const card of ALL_GRADES_STUDY_CARDS) {
      assert.equal(cardIds.has(card.id), false, `Duplicate card ID: ${card.id}`);
      cardIds.add(card.id);
      assert.ok(card.frontEn.trim().length > 0);
      assert.ok(card.backEn.trim().length > 0);
      assert.ok(card.backHi.trim().length > 0);
    }
    assert.equal(new Set(STUDY_CARDS.map((c) => c.chapterId)).size, 12);
    assert.equal(new Set(CLASS4_STUDY_CARDS.map((c) => c.chapterId)).size, 12);
    assert.equal(new Set(CLASS5_STUDY_CARDS.map((c) => c.chapterId)).size, 12);
  });
});

