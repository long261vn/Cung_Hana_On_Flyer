export type AppSection =
  | 'home'
  | 'vocabulary'
  | 'grammar'
  | 'practice'
  | 'games'
  | 'info'
  | 'mock-test';

export type CambridgeLevel = 'starters' | 'movers' | 'flyers';

export type PracticeSkill = 'listening' | 'reading-writing' | 'speaking';

export interface VocabWord {
  id: string;
  word: string;
  ipa: string;
  partOfSpeech: string;
  meaningVi: string;
  definitionEn: string;
  exampleEn: string;
  exampleBlank: string;
  stageId: string;
  emoji: string;
  pronunciationTipVi?: string;
}

export interface VocabStage {
  id: string;
  level?: CambridgeLevel;
  number: number;
  titleEn: string;
  titleVi: string;
  subtitle: string;
  accentColor: string;
  flyersNames?: string[];
  words: VocabWord[];
}

export interface GrammarQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanationVi: string;
}

export interface GrammarUnit {
  id: string;
  level?: CambridgeLevel;
  number: number;
  titleEn: string;
  titleVi: string;
  category: 'Thì động từ' | 'Động từ khuyết thiếu' | 'Mệnh đề & Liên từ' | 'Cấu trúc đặc trưng';
  summaryVi: string;
  formulas: string[];
  signalWords?: string[];
  examples: { en: string; vi: string }[];
  tipVi: string;
  irregularTable?: { v1: string; v2: string; v3: string; vi: string }[];
  questions: GrammarQuestion[];
}

export interface DialogueLine {
  speaker: 'A' | 'B';
  speakerName: string;
  text: string;
}

export interface ListeningPart1Item {
  id: string;
  name: string;
  targetSlotId: string;
  clueVi: string;
}

export interface ListeningPart2Item {
  id: string;
  label: string;
  prefix?: string;
  suffix?: string;
  acceptedAnswers: string[];
  hintVi: string;
}

export interface ListeningPart3Item {
  id: string;
  person: string;
  role: string;
  correctLetter: string;
  clueVi: string;
}

export interface ListeningPart4Item {
  id: string;
  question: string;
  dialogue: DialogueLine[];
  options: { letter: 'A' | 'B' | 'C'; label: string; emoji: string }[];
  correctLetter: 'A' | 'B' | 'C';
  explanationVi: string;
}

export interface ListeningPart5Task {
  id: string;
  kind: 'color' | 'write';
  targetId: string;
  targetLabelVi: string;
  expectedColor?: string;
  acceptedWords?: string[];
  instructionEn: string;
}

export interface Part7AnalysisResult {
  wordCount: number;
  sentenceCount: number;
  meetsMinWords: boolean;
  coveredScenes: [boolean, boolean, boolean];
  matchedKeywords: string[];
  estimatedMarks: number;
  feedbackVi: string[];
}

export interface MockTestRecord {
  id: string;
  dateIso: string;
  testTitle?: string;
  listeningShields: number;
  rwShields: number;
  speakingShields: number;
  totalShields: number;
  listeningScore: string;
  rwScore: string;
}

export type GameId =
  | 'memory-flip'
  | 'spelling-bee'
  | 'sentence-builder'
  | 'balloon-pop'
  | 'lucky-grid'
  | 'definition-rush'
  | 'word-search'
  | 'vocab-rocket';

export type PdfCategoryId =
  | 'starters'
  | 'movers'
  | 'flyers-tests'
  | 'vocabulary'
  | 'grammar-workbook'
  | 'listening-speaking'
  | 'other';

export interface DrivePdfFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  webViewLink?: string;
  modifiedTime?: string;
  folderName: string;
  category: PdfCategoryId;
}

export type SpeechAccent = 'en-GB' | 'en-US';

export interface DailyStudyStats {
  date: string;
  wordsMastered: number;
  grammarDone: number;
  gamesPlayed: number;
}

export interface HanaProgress {
  masteredWordIds: string[];
  mistakeWordIds: string[];
  mistakeGrammarQuestionIds: string[];
  vocabStageScores: Record<string, number>;
  grammarUnitScores: Record<string, number>;
  practicePartScores: Record<string, number>;
  gameHighScores: Partial<Record<GameId, number>>;
  mockHistory: MockTestRecord[];
  stars: number;
  streakDays: number;
  lastStudyDate: string | null;
  dailyStats: DailyStudyStats;
  muted: boolean;
  speechRate: 'normal' | 'slow';
  speechAccent: SpeechAccent;
  largeText: boolean;
}
