import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_GRADES_QUESTIONS,
  ALL_GRADES_STUDY_CARDS,
  ALL_QUESTIONS,
  CHAPTERS,
  CLASS1_CHAPTERS,
  CLASS1_QUESTIONS,
  CLASS1_STUDY_CARDS,
  CLASS2_CHAPTERS,
  CLASS2_QUESTIONS,
  CLASS2_STUDY_CARDS,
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

describe('Wonder World Class 1, 2, 3, 4 & 5 dataset integrity', () => {
  it('contains complete Class 1 syllabus (600 unique Qs, 50 per chapter, 24 cards)', () => {
    assert.equal(CLASS1_CHAPTERS.length, 12);
    assert.equal(CLASS1_CHAPTERS.filter((c) => c.available).length, 12);
    assert.equal(CLASS1_QUESTIONS.length, 600);
    assert.equal(CLASS1_STUDY_CARDS.length, 24);
    assert.equal(new Set(CLASS1_STUDY_CARDS.map((c) => c.chapterId)).size, 12);

    const keyCounts: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
    for (let ch = 1; ch <= 12; ch++) {
      const chQs = getQuestionsForChapter(ch, 1);
      assert.equal(chQs.length, 50, `Class 1 Ch ${ch}`);
      const signatures = new Set<string>();
      for (const q of chQs) {
        const correctOpt = q.options.find((o) => o.key === q.correctKey)?.text ?? '';
        const sig = `${q.promptEn.trim().toLowerCase()}|${correctOpt.trim().toLowerCase()}`;
        assert.equal(
          signatures.has(sig),
          false,
          `Duplicate question in Class 1 Ch ${ch}: ${sig}`,
        );
        signatures.add(sig);
        keyCounts[q.correctKey] = (keyCounts[q.correctKey] ?? 0) + 1;
      }
    }
    for (const k of ['A', 'B', 'C', 'D']) {
      assert.ok(keyCounts[k] >= 100, `Unbalanced Class 1 answer key ${k}: ${keyCounts[k]}`);
    }
  });

  it('contains complete Class 2 syllabus (600 unique Qs, 50 per chapter, 24 cards)', () => {
    assert.equal(CLASS2_CHAPTERS.length, 12);
    assert.equal(CLASS2_CHAPTERS.filter((c) => c.available).length, 12);
    assert.equal(CLASS2_QUESTIONS.length, 600);
    assert.equal(CLASS2_STUDY_CARDS.length, 24);
    assert.equal(new Set(CLASS2_STUDY_CARDS.map((c) => c.chapterId)).size, 12);

    const keyCounts: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
    for (let ch = 1; ch <= 12; ch++) {
      const chQs = getQuestionsForChapter(ch, 2);
      assert.equal(chQs.length, 50, `Class 2 Ch ${ch}`);
      const signatures = new Set<string>();
      for (const q of chQs) {
        const correctOpt = q.options.find((o) => o.key === q.correctKey)?.text ?? '';
        const sig = `${q.promptEn.trim().toLowerCase()}|${correctOpt.trim().toLowerCase()}`;
        assert.equal(
          signatures.has(sig),
          false,
          `Duplicate question in Class 2 Ch ${ch}: ${sig}`,
        );
        signatures.add(sig);
        keyCounts[q.correctKey] = (keyCounts[q.correctKey] ?? 0) + 1;
      }
    }
    // Every key A/B/C/D should be well-represented (at least 100 each out of 600)
    for (const k of ['A', 'B', 'C', 'D']) {
      assert.ok(keyCounts[k] >= 100, `Unbalanced answer key ${k}: ${keyCounts[k]}`);
    }
  });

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

    assert.equal(ALL_GRADES_QUESTIONS.length, 2440);
    assert.equal(ALL_GRADES_STUDY_CARDS.length, 165);
  });

  it('has 12 Table of Contents chapters with all 12 available for Class 3', () => {
    assert.equal(CHAPTERS.length, 12);
    assert.equal(CHAPTERS.filter((c) => c.available).length, 12);
    assert.equal(CHAPTERS.filter((c) => !c.available).length, 0);
  });

  it('validates unique IDs, valid keys, passages, and bilingual text on all 2,440 questions', () => {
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
    assert.equal(new Set(CLASS1_STUDY_CARDS.map((c) => c.chapterId)).size, 12);
    assert.equal(new Set(CLASS2_STUDY_CARDS.map((c) => c.chapterId)).size, 12);
    assert.equal(new Set(STUDY_CARDS.map((c) => c.chapterId)).size, 12);
    assert.equal(new Set(CLASS4_STUDY_CARDS.map((c) => c.chapterId)).size, 12);
    assert.equal(new Set(CLASS5_STUDY_CARDS.map((c) => c.chapterId)).size, 12);
  });
});

