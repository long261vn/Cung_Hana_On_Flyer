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

export function createEmptyDailyStats(date: string = getTodayKey()) {
  return {
    date,
    wordsMastered: 0,
    grammarDone: 0,
    gamesPlayed: 0,
  };
}

export const DEFAULT_PROGRESS: HanaProgress = {
  masteredWordIds: [],
  mistakeWordIds: [],
  mistakeGrammarQuestionIds: [],
  vocabStageScores: {},
  grammarUnitScores: {},
  practicePartScores: {},
  gameHighScores: {},
  mockHistory: [],
  stars: 0,
  streakDays: 1,
  lastStudyDate: null,
  dailyStats: createEmptyDailyStats(),
  muted: false,
  speechRate: 'normal',
  speechAccent: 'en-GB',
  largeText: false,
};

export function getEffectiveDailyStats(progress: HanaProgress) {
  const today = getTodayKey();
  if (progress.dailyStats && progress.dailyStats.date === today) {
    return progress.dailyStats;
  }
  return createEmptyDailyStats(today);
}

export function bumpDailyStat(
  progress: HanaProgress,
  field: 'wordsMastered' | 'grammarDone' | 'gamesPlayed',
  delta = 1,
): HanaProgress {
  const current = getEffectiveDailyStats(progress);
  return {
    ...progress,
    dailyStats: {
      ...current,
      [field]: Math.max(0, current[field] + delta),
    },
  };
}

export function loadProgress(): HanaProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<HanaProgress>;
    const today = getTodayKey();
    const dailyStats =
      parsed.dailyStats && parsed.dailyStats.date === today
        ? {
            date: today,
            wordsMastered: Number(parsed.dailyStats.wordsMastered) || 0,
            grammarDone: Number(parsed.dailyStats.grammarDone) || 0,
            gamesPlayed: Number(parsed.dailyStats.gamesPlayed) || 0,
          }
        : createEmptyDailyStats(today);

    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      masteredWordIds: Array.isArray(parsed.masteredWordIds) ? parsed.masteredWordIds : [],
      mistakeWordIds: Array.isArray(parsed.mistakeWordIds) ? parsed.mistakeWordIds : [],
      mistakeGrammarQuestionIds: Array.isArray(parsed.mistakeGrammarQuestionIds)
        ? parsed.mistakeGrammarQuestionIds
        : [],
      vocabStageScores: parsed.vocabStageScores ?? {},
      grammarUnitScores: parsed.grammarUnitScores ?? {},
      practicePartScores: parsed.practicePartScores ?? {},
      gameHighScores: parsed.gameHighScores ?? {},
      mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory : [],
      dailyStats,
      speechAccent: parsed.speechAccent === 'en-US' ? 'en-US' : 'en-GB',
      largeText: Boolean(parsed.largeText),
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
    dailyStats: getEffectiveDailyStats(progress),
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
  const updated = touchStudyActivity(
    {
      ...progress,
      gameHighScores: {
        ...progress.gameHighScores,
        [gameId]: Math.max(prevBest, score),
      },
    },
    earnedStars,
  );
  return bumpDailyStat(updated, 'gamesPlayed', 1);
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
    const today = getTodayKey();
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      masteredWordIds: Array.isArray(parsed.masteredWordIds) ? parsed.masteredWordIds : [],
      mistakeWordIds: Array.isArray(parsed.mistakeWordIds) ? parsed.mistakeWordIds : [],
      mistakeGrammarQuestionIds: Array.isArray(parsed.mistakeGrammarQuestionIds)
        ? parsed.mistakeGrammarQuestionIds
        : [],
      vocabStageScores: parsed.vocabStageScores ?? {},
      grammarUnitScores: parsed.grammarUnitScores ?? {},
      practicePartScores: parsed.practicePartScores ?? {},
      gameHighScores: parsed.gameHighScores ?? {},
      mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory : [],
      dailyStats:
        parsed.dailyStats && parsed.dailyStats.date === today
          ? parsed.dailyStats
          : createEmptyDailyStats(today),
      speechAccent: parsed.speechAccent === 'en-US' ? 'en-US' : 'en-GB',
      largeText: Boolean(parsed.largeText),
    };
  } catch {
    return null;
  }
}
