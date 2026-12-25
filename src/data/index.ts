import type { ChapterMeta, GradeLevel, PassageBlock, Question, StudyCard } from '../types';
import { CHAPTERS, PASSAGES as CLASS3_PASSAGES, SWACHHATA_NOTE, BOOK_EXTRAS } from './chapters';
import { CH1_QUESTIONS } from './ch1_vocabulary';
import { CH2_QUESTIONS } from './ch2_synonyms';
import { CH3_QUESTIONS } from './ch3_gender';
import { CH4_QUESTIONS } from './ch4_oneword';
import { CH5_QUESTIONS } from './ch5_functional';
import { CH6_QUESTIONS } from './ch6_articles';
import { CH7_QUESTIONS } from './ch7_prepositions';
import { CH8_QUESTIONS } from './ch8_nouns';
import { CH9_QUESTIONS } from './ch9_verbs';
import { CH10_QUESTIONS } from './ch10_adjectives';
import { CH11_QUESTIONS } from './ch11_tenses';
import { CH12_QUESTIONS } from './ch12_comprehension';
import { BONUS_CH1_6_QUESTIONS } from './bonus_ch1_6';
import { BONUS_CH7_12_QUESTIONS } from './bonus_ch7_12';
import { BONUS2_CH1_6_QUESTIONS } from './bonus2_ch1_6';
import { BONUS2_CH7_12_QUESTIONS } from './bonus2_ch7_12';
import { BONUS3_CH1_6_QUESTIONS } from './bonus3_ch1_6';
import { BONUS3_CH7_12_QUESTIONS } from './bonus3_ch7_12';
import { STUDY_CARDS } from './studyCards';
import { CLASS1_CHAPTERS, CLASS1_PASSAGES } from './class1/meta';
import { CLASS1_STUDY_CARDS } from './class1/studyCards';
import { CLASS1_Q_CH1_2 } from './class1/q_ch1_2';
import { CLASS1_Q_CH3_4 } from './class1/q_ch3_4';
import { CLASS1_Q_CH5_6 } from './class1/q_ch5_6';
import { CLASS1_Q_CH7_8 } from './class1/q_ch7_8';
import { CLASS1_Q_CH9_10 } from './class1/q_ch9_10';
import { CLASS1_Q_CH11_12 } from './class1/q_ch11_12';
import { CLASS2_CHAPTERS, CLASS2_PASSAGES } from './class2/meta';
import { CLASS2_STUDY_CARDS } from './class2/studyCards';
import { CLASS2_Q_CH1_2 } from './class2/q_ch1_2';
import { CLASS2_Q_CH3_4 } from './class2/q_ch3_4';
import { CLASS2_Q_CH5_6 } from './class2/q_ch5_6';
import { CLASS2_Q_CH7_8 } from './class2/q_ch7_8';
import { CLASS2_Q_CH9_10 } from './class2/q_ch9_10';
import { CLASS2_Q_CH11_12 } from './class2/q_ch11_12';
import { CLASS4_CHAPTERS, CLASS4_PASSAGES } from './class4/meta';
import { CLASS4_STUDY_CARDS } from './class4/studyCards';
import { CLASS4_Q_CH1_6 } from './class4/q_ch1_6';
import { CLASS4_Q_CH7_12 } from './class4/q_ch7_12';
import { CLASS4_Q_BONUS_CH1_6 } from './class4/q_bonus_ch1_6';
import { CLASS4_Q_BONUS_CH7_12 } from './class4/q_bonus_ch7_12';
import { CLASS5_CHAPTERS, CLASS5_PASSAGES } from './class5/meta';
import { CLASS5_STUDY_CARDS } from './class5/studyCards';
import { CLASS5_Q_CH1_6 } from './class5/q_ch1_6';
import { CLASS5_Q_CH7_12 } from './class5/q_ch7_12';
import { CLASS5_Q_BONUS_CH1_6 } from './class5/q_bonus_ch1_6';
import { CLASS5_Q_BONUS_CH7_12 } from './class5/q_bonus_ch7_12';

export const PASSAGES: Record<string, PassageBlock> = {
  ...CLASS1_PASSAGES,
  ...CLASS2_PASSAGES,
  ...CLASS3_PASSAGES,
  ...CLASS4_PASSAGES,
  ...CLASS5_PASSAGES,
};

export const CLASS1_QUESTIONS: Question[] = [
  ...CLASS1_Q_CH1_2,
  ...CLASS1_Q_CH3_4,
  ...CLASS1_Q_CH5_6,
  ...CLASS1_Q_CH7_8,
  ...CLASS1_Q_CH9_10,
  ...CLASS1_Q_CH11_12,
];

export const CLASS2_QUESTIONS: Question[] = [
  ...CLASS2_Q_CH1_2,
  ...CLASS2_Q_CH3_4,
  ...CLASS2_Q_CH5_6,
  ...CLASS2_Q_CH7_8,
  ...CLASS2_Q_CH9_10,
  ...CLASS2_Q_CH11_12,
];

export const ALL_QUESTIONS: Question[] = [
  ...CH1_QUESTIONS,
  ...CH2_QUESTIONS,
  ...CH3_QUESTIONS,
  ...CH4_QUESTIONS,
  ...CH5_QUESTIONS,
  ...CH6_QUESTIONS,
  ...CH7_QUESTIONS,
  ...CH8_QUESTIONS,
  ...CH9_QUESTIONS,
  ...CH10_QUESTIONS,
  ...CH11_QUESTIONS,
  ...CH12_QUESTIONS,
  ...BONUS_CH1_6_QUESTIONS,
  ...BONUS_CH7_12_QUESTIONS,
  ...BONUS2_CH1_6_QUESTIONS,
  ...BONUS2_CH7_12_QUESTIONS,
  ...BONUS3_CH1_6_QUESTIONS,
  ...BONUS3_CH7_12_QUESTIONS,
];

export const CLASS4_QUESTIONS: Question[] = [
  ...CLASS4_Q_CH1_6,
  ...CLASS4_Q_CH7_12,
  ...CLASS4_Q_BONUS_CH1_6,
  ...CLASS4_Q_BONUS_CH7_12,
];

export const CLASS5_QUESTIONS: Question[] = [
  ...CLASS5_Q_CH1_6,
  ...CLASS5_Q_CH7_12,
  ...CLASS5_Q_BONUS_CH1_6,
  ...CLASS5_Q_BONUS_CH7_12,
];

export const ALL_GRADES_QUESTIONS: Question[] = [
  ...CLASS1_QUESTIONS,
  ...CLASS2_QUESTIONS,
  ...ALL_QUESTIONS,
  ...CLASS4_QUESTIONS,
  ...CLASS5_QUESTIONS,
];

export const ALL_GRADES_STUDY_CARDS: StudyCard[] = [
  ...CLASS1_STUDY_CARDS,
  ...CLASS2_STUDY_CARDS,
  ...STUDY_CARDS,
  ...CLASS4_STUDY_CARDS,
  ...CLASS5_STUDY_CARDS,
];

export const QUESTIONS_BY_ID: Record<string, Question> = Object.fromEntries(
  ALL_GRADES_QUESTIONS.map((q) => [q.id, q]),
);

export const GRADE_LEVELS: GradeLevel[] = [1, 2, 3, 4, 5];

export function getChaptersForGrade(grade: GradeLevel = 3): ChapterMeta[] {
  if (grade === 1) return CLASS1_CHAPTERS;
  if (grade === 2) return CLASS2_CHAPTERS;
  if (grade === 4) return CLASS4_CHAPTERS;
  if (grade === 5) return CLASS5_CHAPTERS;
  return CHAPTERS;
}

export function getQuestionsForGrade(grade: GradeLevel = 3): Question[] {
  if (grade === 1) return CLASS1_QUESTIONS;
  if (grade === 2) return CLASS2_QUESTIONS;
  if (grade === 4) return CLASS4_QUESTIONS;
  if (grade === 5) return CLASS5_QUESTIONS;
  return ALL_QUESTIONS;
}

export function getStudyCardsForGrade(grade: GradeLevel = 3): StudyCard[] {
  if (grade === 1) return CLASS1_STUDY_CARDS;
  if (grade === 2) return CLASS2_STUDY_CARDS;
  if (grade === 4) return CLASS4_STUDY_CARDS;
  if (grade === 5) return CLASS5_STUDY_CARDS;
  return STUDY_CARDS;
}

export function getQuestionsForChapter(
  chapterId: number,
  grade: GradeLevel = 3,
): Question[] {
  return getQuestionsForGrade(grade)
    .filter((q) => q.chapterId === chapterId)
    .sort((a, b) => a.number - b.number);
}

export function getChapterMeta(
  chapterId: number,
  grade: GradeLevel = 3,
): ChapterMeta | undefined {
  return getChaptersForGrade(grade).find((c) => c.id === chapterId);
}

export function getAvailableChapters(grade: GradeLevel = 3): ChapterMeta[] {
  return getChaptersForGrade(grade).filter((c) => c.available);
}

export {
  CLASS1_CHAPTERS,
  CLASS2_CHAPTERS,
  CHAPTERS,
  CLASS4_CHAPTERS,
  CLASS5_CHAPTERS,
  SWACHHATA_NOTE,
  BOOK_EXTRAS,
  CLASS1_STUDY_CARDS,
  CLASS2_STUDY_CARDS,
  STUDY_CARDS,
  CLASS4_STUDY_CARDS,
  CLASS5_STUDY_CARDS,
};

