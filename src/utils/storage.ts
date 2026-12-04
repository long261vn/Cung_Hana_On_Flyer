import type { GameId, HanaProgress, MockTestRecord } from '../types/flyers';
import { calculateStreak } from './scoring';

const STORAGE_KEY = 'hana_flyers_progress_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DEFAULT_PROGRESS: HanaProgress = {
  masteredWordIds: [],
  mistakeWordIds: [],
  vocabStageScores: {},
  grammarUnitScores: {},
  practicePartScores: {},
  gameHighScores: {},
  mockHistory: [],
  stars: 0,
  streakDays: 1,
  lastStudyDate: null,
  muted: false,
  speechRate: 'normal',
};

export function loadProgress(): HanaProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<HanaProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      masteredWordIds: Array.isArray(parsed.masteredWordIds) ? parsed.masteredWordIds : [],
      mistakeWordIds: Array.isArray(parsed.mistakeWordIds) ? parsed.mistakeWordIds : [],
      vocabStageScores: parsed.vocabStageScores ?? {},
      grammarUnitScores: parsed.grammarUnitScores ?? {},
      practicePartScores: parsed.practicePartScores ?? {},
      gameHighScores: parsed.gameHighScores ?? {},
      mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: HanaProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function touchStudyActivity(progress: HanaProgress, bonusStars = 0): HanaProgress {
  const today = getTodayKey();
  const nextStreak = calculateStreak(progress.lastStudyDate, today, progress.streakDays);
  return {
    ...progress,
    streakDays: nextStreak,
    lastStudyDate: today,
    stars: progress.stars + bonusStars,
  };
}

export function recordGameHighScore(
  progress: HanaProgress,
  gameId: GameId,
  score: number,
  earnedStars: number,
): HanaProgress {
  const prevBest = progress.gameHighScores[gameId] ?? 0;
  return touchStudyActivity(
    {
      ...progress,
      gameHighScores: {
        ...progress.gameHighScores,
        [gameId]: Math.max(prevBest, score),
      },
    },
    earnedStars,
  );
}

export function recordMockTestResult(
  progress: HanaProgress,
  record: MockTestRecord,
): HanaProgress {
  return touchStudyActivity(
    {
      ...progress,
      mockHistory: [record, ...progress.mockHistory].slice(0, 12),
    },
    record.totalShields * 3,
  );
}

export function exportProgressJson(progress: HanaProgress): string {
  return JSON.stringify(progress, null, 2);
}

export function parseImportedProgress(jsonString: string): HanaProgress | null {
  try {
    const parsed = JSON.parse(jsonString) as Partial<HanaProgress>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.stars !== 'number') return null;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      masteredWordIds: Array.isArray(parsed.masteredWordIds) ? parsed.masteredWordIds : [],
      mistakeWordIds: Array.isArray(parsed.mistakeWordIds) ? parsed.mistakeWordIds : [],
      vocabStageScores: parsed.vocabStageScores ?? {},
      grammarUnitScores: parsed.grammarUnitScores ?? {},
      practicePartScores: parsed.practicePartScores ?? {},
      gameHighScores: parsed.gameHighScores ?? {},
      mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory : [],
    };
  } catch {
    return null;
  }
}
