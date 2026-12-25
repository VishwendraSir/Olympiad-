import type { BilingualText, OptionKey, Question, QuestionOption } from '../../types';

const KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];
const NONE_OPT: QuestionOption = {
  key: 'E',
  text: 'None of these',
  hiMeaning: 'इनमें से कोई नहीं',
};

export type QTuple = [
  promptEn: string,
  promptHi: string,
  correct: string,
  distractors: [string, string, string],
  explanationEn: string,
  explanationHi: string,
  hiMap?: Record<string, string>,
  highlightWord?: string,
];

export function buildClass1Questions(
  chapterId: number,
  section: BilingualText,
  items: QTuple[],
): Question[] {
  return items.map((item, idx) => {
    const number = idx + 1;
    const [promptEn, promptHi, correct, distractors, explanationEn, explanationHi, hiMap, highlightWord] = item;
    // Rotate correct answer evenly across A/B/C/D deterministically per chapter + index
    const correctSlot = (chapterId * 5 + idx * 3 + (idx % 4)) % 4;
    const texts: string[] = ['', '', '', ''];
    texts[correctSlot] = correct;
    let dIdx = 0;
    for (let slot = 0; slot < 4; slot++) {
      if (slot === correctSlot) continue;
      texts[slot] = distractors[dIdx++];
    }

    const options: QuestionOption[] = texts.map((text, s) => {
      const opt: QuestionOption = { key: KEYS[s], text };
      if (hiMap && hiMap[text]) opt.hiMeaning = hiMap[text];
      return opt;
    });
    options.push(NONE_OPT);

    const q: Question = {
      id: `c1-${chapterId}-${number}`,
      grade: 1,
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
    return q;
  });
}

export function buildClass1PassageQuestions(
  chapterId: number,
  startNumber: number,
  section: BilingualText,
  passageId: string,
  items: QTuple[],
): Question[] {
  return items.map((item, idx) => {
    const number = startNumber + idx;
    const [promptEn, promptHi, correct, distractors, explanationEn, explanationHi, hiMap, highlightWord] = item;
    const correctSlot = (chapterId * 3 + number * 7 + idx) % 4;
    const texts: string[] = ['', '', '', ''];
    texts[correctSlot] = correct;
    let dIdx = 0;
    for (let slot = 0; slot < 4; slot++) {
      if (slot === correctSlot) continue;
      texts[slot] = distractors[dIdx++];
    }

    const options: QuestionOption[] = texts.map((text, s) => {
      const opt: QuestionOption = { key: KEYS[s], text };
      if (hiMap && hiMap[text]) opt.hiMeaning = hiMap[text];
      return opt;
    });
    options.push(NONE_OPT);

    const q: Question = {
      id: `c1-${chapterId}-${number}`,
      grade: 1,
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
