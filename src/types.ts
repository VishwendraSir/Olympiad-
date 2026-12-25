export type GradeLevel = 1 | 2 | 3 | 4 | 5;

export type LanguageMode = 'en' | 'hi' | 'both';

export type PracticeMode = 'guided' | 'exam';

export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export interface BilingualText {
  en: string;
  hi: string;
}

export interface QuestionOption {
  key: OptionKey;
  text: string;
  hiMeaning?: string;
}

export interface PassageBlock {
  id: string;
  title: BilingualText;
  en: string;
  hi: string;
}

export interface Question {
  id: string;
  grade?: GradeLevel;
  chapterId: number;
  number: number;
  section: BilingualText;
  promptEn: string;
  promptHi: string;
  highlightWord?: string;
  speechText?: string;
  passageId?: string;
  options: QuestionOption[];
  correctKey: OptionKey;
  explanationEn: string;
  explanationHi: string;
}

export interface ChapterMeta {
  id: number;
  grade?: GradeLevel;
  titleEn: string;
  titleHi: string;
  summaryEn: string;
  summaryHi: string;
  bookPage: number;
  available: boolean;
  totalInBook?: number;
  accentHex: string;
}

export interface AnswerRecord {
  selectedKey: OptionKey;
  isCorrect: boolean;
  answeredAt: number;
}

export interface UserProgress {
  answers: Record<string, AnswerRecord>;
  bookmarks: string[];
  learnedCards: string[];
  savedWords: string[];
  currentStreak: number;
  bestStreak: number;
  totalCorrectAllTime: number;
  language: LanguageMode;
  practiceMode: PracticeMode;
  lastChapterId: number | null;
  activeGrade: GradeLevel;
}

export type AppView = 'home' | 'learn' | 'practice' | 'review' | 'syllabus';

export interface ChapterStats {
  chapterId: number;
  total: number;
  answered: number;
  correct: number;
  incorrect: number;
  accuracy: number;
  completion: number;
}

export interface SectionBreakdown {
  key: string;
  labelEn: string;
  labelHi: string;
  total: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  accuracy: number;
}

export interface StudyCard {
  id: string;
  grade?: GradeLevel;
  chapterId: number;
  category: BilingualText;
  frontEn: string;
  frontHintHi?: string;
  backEn: string;
  backHi: string;
  exampleEn: string;
  exampleHi: string;
  speechText?: string;
}

export interface ExamSessionState {
  answers: Record<string, OptionKey>;
  submitted: boolean;
  startedAt: number;
  submittedAt: number | null;
  useTimer: boolean;
}

export interface SceneObject {
  id: string;
  sceneId: string;
  xPct: number;
  yPct: number;
  wordEn: string;
  wordHi: string;
  transliteration: string;
  phonetic: string;
  partOfSpeech: BilingualText;
  exampleEn: string;
  exampleHi: string;
  tipEn: string;
  tipHi: string;
  labelPlacement?: 'top' | 'bottom' | 'left' | 'right';
}

export interface VocabScene {
  id: string;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  imageUrl: string;
  accentHex: string;
  objects: SceneObject[];
}

