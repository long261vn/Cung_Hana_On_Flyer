import type { Part7AnalysisResult } from '../types/flyers';

const CONTRACTION_MAP: Record<string, string> = {
  "isn't": 'is not',
  "aren't": 'are not',
  "wasn't": 'was not',
  "weren't": 'were not',
  "don't": 'do not',
  "doesn't": 'does not',
  "didn't": 'did not',
  "won't": 'will not',
  "can't": 'cannot',
  "couldn't": 'could not',
  "shouldn't": 'should not',
  "haven't": 'have not',
  "hasn't": 'has not',
  "hadn't": 'had not',
  "i'm": 'i am',
  "he's": 'he is',
  "she's": 'she is',
  "it's": 'it is',
  "they're": 'they are',
  "we're": 'we are',
  "you're": 'you are',
};

export function normalizeAnswer(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[.,!?;:"()]/g, '')
    .replace(/\s+/g, ' ');

  return cleaned
    .split(' ')
    .map((token) => CONTRACTION_MAP[token] ?? token)
    .join(' ')
    .trim();
}

export function isAnswerCorrect(input: string, acceptedAnswers: string[]): boolean {
  const normalizedInput = normalizeAnswer(input);
  if (!normalizedInput) return false;
  return acceptedAnswers.some((ans) => normalizeAnswer(ans) === normalizedInput);
}

export function calculateShields(correct: number, total: number): number {
  if (total <= 0) return 1;
  const clamped = Math.max(0, Math.min(correct, total));
  const ratio = clamped / total;
  if (ratio >= 0.85) return 5;
  if (ratio >= 0.7) return 4;
  if (ratio >= 0.52) return 3;
  if (ratio >= 0.32) return 2;
  return 1;
}

export function calculateTotalMockShields(params: {
  listeningCorrect: number;
  listeningTotal: number;
  rwCorrect: number;
  rwTotal: number;
  speakingChecklistCount: number;
  speakingChecklistTotal: number;
}): {
  listeningShields: number;
  rwShields: number;
  speakingShields: number;
  totalShields: number;
  readinessLabelVi: string;
} {
  const listeningShields = calculateShields(params.listeningCorrect, params.listeningTotal);
  const rwShields = calculateShields(params.rwCorrect, params.rwTotal);
  const speakingShields = calculateShields(
    params.speakingChecklistCount,
    params.speakingChecklistTotal,
  );
  const totalShields = listeningShields + rwShields + speakingShields;

  let readinessLabelVi = 'Cần ôn thêm từ vựng và làm quen dạng đề từng Part để tăng tốc nhé.';
  if (totalShields >= 13) {
    readinessLabelVi = 'Xuất sắc! Bạn đã rất sẵn sàng chinh phục A2 Flyers và hướng tới A2 Key (KET).';
  } else if (totalShields >= 10) {
    readinessLabelVi = 'Tốt lắm! Bạn đã đạt ngưỡng tự tin (10+ khiên) của Cambridge A2 Flyers.';
  } else if (totalShields >= 7) {
    readinessLabelVi = 'Khá tốt! Hãy xem lại các câu sai bên dưới để sớm vượt mốc 10 khiên nhé.';
  }

  return {
    listeningShields,
    rwShields,
    speakingShields,
    totalShields,
    readinessLabelVi,
  };
}

const PAST_TENSE_HINTS = [
  'was',
  'were',
  'went',
  'had',
  'put',
  'started',
  'began',
  'chased',
  'jumped',
  'ran',
  'sat',
  'ate',
  'smiled',
  'laughed',
  'shared',
  'saw',
  'played',
  'rained',
  'appeared',
  'spread',
  'found',
  'enjoyed',
  'looked',
  'packed',
  'built',
  'watched',
  'climbed',
  'fell',
  'dropped',
  'helped',
  'took',
  'gave',
  'made',
  'came',
  'got',
  'opened',
  'closed',
  'walked',
  'arrived',
  'caught',
  'carried',
  'decided',
  'saved',
  'thanked',
  'held',
  'noticed',
  'baked',
  'mixed',
  'decorated',
  'shouted',
  'pushed',
  'pulled',
  'swam',
  'sailed',
  'flew',
  'rode',
  'wrote',
  'read',
  'drew',
  'painted',
  'sang',
  'danced',
  'felt',
  'heard',
  'tried',
  'liked',
  'loved',
  'wanted',
  'needed',
  'brought',
  'bought',
  'spent',
  'wore',
  'drank',
  'slept',
  'woke',
  'left',
  'met',
  'told',
  'said',
  'asked',
  'answered',
  'showed',
  'cooked',
  'cleaned',
  'washed',
  'visited',
  'explored',
  'discovered',
  'rescued',
  'hugged',
  'waved',
  'cheered',
  'clapped',
  'pointed',
];

const CONNECTOR_HINTS = [
  'first',
  'then',
  'suddenly',
  'next',
  'after',
  'finally',
  'while',
  'when',
  'because',
  'and',
  'but',
  'so',
  'now',
  'later',
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesKeywordWholeWord(text: string, keyword: string): boolean {
  const normalizedKw = keyword.toLowerCase().trim();
  if (!normalizedKw) return false;
  const escaped = escapeRegex(normalizedKw);
  // Prevent substring false positives (e.g. "ate" in "water", "rain" in "train")
  const suffix = normalizedKw.length >= 4 ? '(?:s|es|ed|ing)?' : '(?:s)?';
  const pattern = new RegExp(`(?:^|[^a-z])${escaped}${suffix}(?:$|[^a-z])`, 'i');
  return pattern.test(text);
}

export function analyzePart7Story(
  storyText: string,
  sceneKeywordGroups: [string[], string[], string[]],
): Part7AnalysisResult {
  const trimmed = storyText.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const sentences = trimmed
    ? trimmed
        .split(/[.!?]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
    : [];
  const sentenceCount = sentences.length;
  const meetsMinWords = wordCount >= 20;

  const lowerText = ` ${trimmed.toLowerCase().replace(/[^a-z'\s]/g, ' ')} `;
  const uniqueWords = new Set(words.map((w) => w.toLowerCase().replace(/[^a-z']/g, '')).filter(Boolean));
  const uniqueRatio = wordCount > 0 ? uniqueWords.size / wordCount : 0;
  const matchedSet = new Set<string>();

  const coveredScenes = sceneKeywordGroups.map((group) => {
    let hit = false;
    for (const kw of group) {
      const normalizedKw = kw.toLowerCase().trim();
      if (normalizedKw && matchesKeywordWholeWord(lowerText, normalizedKw)) {
        matchedSet.add(normalizedKw);
        hit = true;
      }
    }
    return hit;
  }) as [boolean, boolean, boolean];

  const scenesHitCount = coveredScenes.filter(Boolean).length;
  const hasPastSimpleVerb =
    PAST_TENSE_HINTS.some((v) => lowerText.includes(` ${v} `)) ||
    /\b[a-z]{3,}ed\b/i.test(lowerText);
  const hasPresentContinuousVerb =
    /\b(is|are|am|'s|'re|'m|was|were)\s+(?:not\s+)?[a-z]{3,}ing\b/i.test(lowerText);
  const hasValidStoryTense = hasPastSimpleVerb || hasPresentContinuousVerb;
  const hasConnector = CONNECTOR_HINTS.some((c) => lowerText.includes(` ${c} `));
  const hasSentenceStructure = sentenceCount >= 2 && uniqueRatio >= 0.45;

  let estimatedMarks = 0;
  if (wordCount === 0) {
    estimatedMarks = 0;
  } else if (wordCount < 10) {
    estimatedMarks = 1;
  } else if (wordCount < 20) {
    estimatedMarks = scenesHitCount >= 2 && hasValidStoryTense ? 2 : 1;
  } else {
    estimatedMarks = hasSentenceStructure ? 2 : 1;
    if (scenesHitCount >= 2) estimatedMarks += 1;
    if (scenesHitCount === 3 && hasValidStoryTense) estimatedMarks += 1;
    if (wordCount >= 30 && sentenceCount >= 3 && hasValidStoryTense && hasConnector && uniqueRatio >= 0.5) {
      estimatedMarks += 1;
    }
  }
  estimatedMarks = Math.min(5, estimatedMarks);

  const feedbackVi: string[] = [];
  if (!meetsMinWords) {
    feedbackVi.push(
      `Bài viết hiện có ${wordCount} từ. Cambridge yêu cầu viết ít nhất 20 từ (khuyến khích 30–50 từ).`,
    );
  } else {
    feedbackVi.push(`Độ dài rất tốt (${wordCount} từ, đạt yêu cầu tối thiểu 20 từ của Cambridge).`);
  }

  coveredScenes.forEach((covered, idx) => {
    if (!covered) {
      feedbackVi.push(`Bức tranh ${idx + 1} chưa thấy chi tiết rõ ràng — hãy bổ sung thêm 1–2 câu kể về tranh ${idx + 1}.`);
    }
  });

  if (scenesHitCount === 3) {
    feedbackVi.push('Tuyệt vời! Câu chuyện đã kể đủ diễn biến của cả 3 bức tranh.');
  }
  if (wordCount >= 12 && !hasValidStoryTense) {
    feedbackVi.push(
      'Mẹo Cambridge: Hãy kể chuyện bằng thì Quá khứ (went, started, ran, ate...) hoặc Hiện tại tiếp diễn (is/are + V-ing) — Cambridge chấp nhận cả hai thì này!',
    );
  }
  if (sentenceCount < 3 && wordCount >= 15) {
    feedbackVi.push('Hãy tách câu rõ ràng bằng dấu chấm (.) và dùng từ nối như First, Suddenly, Then, Finally.');
  }
  if (wordCount >= 15 && uniqueRatio < 0.45) {
    feedbackVi.push('Bài viết hơi lặp từ — hãy viết thành các câu hoàn chỉnh mô tả hành động thay vì liệt kê từ rời rạc nhé.');
  }

  return {
    wordCount,
    sentenceCount,
    meetsMinWords,
    coveredScenes,
    matchedKeywords: Array.from(matchedSet),
    estimatedMarks,
    feedbackVi,
  };
}

export function calculateStreak(
  lastStudyDate: string | null,
  todayDate: string,
  currentStreak: number,
): number {
  if (!lastStudyDate) return 1;
  if (lastStudyDate === todayDate) return Math.max(1, currentStreak);

  const last = new Date(`${lastStudyDate}T00:00:00Z`).getTime();
  const today = new Date(`${todayDate}T00:00:00Z`).getTime();
  const diffDays = Math.round((today - last) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) return Math.max(1, currentStreak) + 1;
  return 1;
}

export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
