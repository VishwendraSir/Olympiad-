import type { BilingualText, OptionKey, Question, QuestionOption } from '../../types';

const KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];
const NONE_OPT: QuestionOption = {
  key: 'E',
  text: 'None of these',
  hiMeaning: 'इनमें से कोई नहीं',
};

/**
 * Compact authored question tuple:
 * [promptEn, promptHi, correctText, [d1, d2, d3], explanationEn, explanationHi, hiMeanings?, highlightWord?, passageId?]
 * `correctText` is placed in a deterministically balanced A/B/C/D slot while `E: None of these` remains at E.
 */
export type QTuple = [
  promptEn: string,
  promptHi: string,
  correct: string,
  distractors: [string, string, string],
  explanationEn: string,
  explanationHi: string,
  hiMap?: Record<string, string>,
  highlightWord?: string,
  passageId?: string,
];

export function buildChapterQuestions(
  chapterId: number,
  section: BilingualText,
  items: QTuple[],
): Question[] {
  return items.map((item, idx) => {
    const number = idx + 1;
    const [promptEn, promptHi, correct, distractors, explanationEn, explanationHi, hiMap, highlightWord, passageId] = item;
    // Rotate correct answer evenly across A/B/C/D deterministically per chapter + index
    const correctSlot = (chapterId * 3 + idx * 7 + (idx % 3)) % 4;
    const texts: string[] = ['', '', '', ''];
    texts[correctSlot] = correct;
    let dIdx = 0;
    for (let slot = 0; slot < 4; slot++) {
      if (slot === correctSlot) continue;
      texts[slot] = distractors[dIdx++];
    }

    const options: QuestionOption[] = texts.map((text, s) => {
      const opt: QuestionOption = { key: KEYS[s], text };
      if (hiMap && hiMap[text]) {
        opt.hiMeaning = hiMap[text];
      }
      return opt;
    });
    options.push(NONE_OPT);

    const q: Question = {
      id: `c2-${chapterId}-${number}`,
      grade: 2,
      chapterId,
      number,
      section,
      promptEn,
      promptHi,
      options,
      correctKey: KEYS[correctSlot],
      explanationEn,
      explanationHi,
    };
    if (highlightWord) q.highlightWord = highlightWord;
    if (passageId) q.passageId = passageId;
    return q;
  });
}

export function buildPassageQuestions(
  chapterId: number,
  startNumber: number,
  section: BilingualText,
  passageId: string,
  items: QTuple[],
): Question[] {
  return items.map((item, idx) => {
    const number = startNumber + idx;
    const [promptEn, promptHi, correct, distractors, explanationEn, explanationHi, hiMap, highlightWord] = item;
    const correctSlot = (chapterId + number * 5 + idx) % 4;
    const texts: string[] = ['', '', '', ''];
    texts[correctSlot] = correct;
    let dIdx = 0;
    for (let slot = 0; slot < 4; slot++) {
      if (slot === correctSlot) continue;
      texts[slot] = distractors[dIdx++];
    }

    const options: QuestionOption[] = texts.map((text, s) => {
      const opt: QuestionOption = { key: KEYS[s], text };
      if (hiMap && hiMap[text]) {
        opt.hiMeaning = hiMap[text];
      }
      return opt;
    });
    options.push(NONE_OPT);

    const q: Question = {
      id: `c2-${chapterId}-${number}`,
      grade: 2,
      chapterId,
      number,
      section,
      promptEn,
      promptHi,
      passageId,
      options,
      correctKey: KEYS[correctSlot],
      explanationEn,
      explanationHi,
    };
    if (highlightWord) q.highlightWord = highlightWord;
    return q;
  });
}
