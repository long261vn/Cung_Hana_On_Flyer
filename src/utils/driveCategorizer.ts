import type { PdfCategoryId } from '../types/flyers';

export const DEFAULT_DRIVE_FOLDER_ID = '10S633j4g7f4gX6DV35-JWzM-S9IiqCtF';
export const DEFAULT_DRIVE_FOLDER_URL = `https://drive.google.com/drive/folders/${DEFAULT_DRIVE_FOLDER_ID}`;

export interface PdfCategoryMeta {
  id: PdfCategoryId;
  labelVi: string;
  descVi: string;
  emoji: string;
}

export const PDF_CATEGORIES: PdfCategoryMeta[] = [
  {
    id: 'flyers-tests',
    labelVi: 'Đề thi A2 Flyers',
    descVi: 'Đề thi mẫu, Practice Tests, đề chính thức Cambridge Flyers',
    emoji: '🛡️',
  },
  {
    id: 'vocabulary',
    labelVi: 'Từ vựng & Sách tranh',
    descVi: 'Wordlist, Picture Book, Flashcards minh họa',
    emoji: '📘',
  },
  {
    id: 'grammar-workbook',
    labelVi: 'Ngữ pháp & Sách bài tập',
    descVi: 'Fun for Flyers, Storyfun, Grammar & Workbook',
    emoji: '✏️',
  },
  {
    id: 'listening-speaking',
    labelVi: 'Nghe & Nói (Scripts)',
    descVi: 'Tapescript, Audio script, thẻ luyện Speaking',
    emoji: '🎧',
  },
  {
    id: 'starters',
    labelVi: 'Pre A1 Starters',
    descVi: 'Tài liệu ôn lại nền tảng Starters',
    emoji: '⭐',
  },
  {
    id: 'movers',
    labelVi: 'A1 Movers',
    descVi: 'Tài liệu ôn tập củng cố cấp độ Movers',
    emoji: '🚀',
  },
  {
    id: 'other',
    labelVi: 'Tài liệu tham khảo khác',
    descVi: 'Cẩm nang, hướng dẫn phụ huynh & tài liệu bổ trợ',
    emoji: '📂',
  },
];

export function extractDriveFolderId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return DEFAULT_DRIVE_FOLDER_ID;
  const match = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (match?.[1]) return match[1];
  const idParam = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idParam?.[1]) return idParam[1];
  if (/^[a-zA-Z0-9_-]{12,}$/.test(trimmed)) return trimmed;
  return DEFAULT_DRIVE_FOLDER_ID;
}

export function categorizeDriveFile(fileName: string, folderName = ''): PdfCategoryId {
  const haystack = `${folderName} ${fileName}`.toLowerCase().replace(/[_.\-]+/g, ' ');

  if (/\bstarter(s)?\b|\bpre\s*a1\b/.test(haystack)) {
    return 'starters';
  }
  if (/\bmover(s)?\b|\ba1\b/.test(haystack) && !/\ba2\b|flyer/.test(haystack)) {
    return 'movers';
  }
  if (/word\s*list|vocab|picture\s*book|flash\s*card|tu\s*vung|từ\s*vựng/.test(haystack)) {
    return 'vocabulary';
  }
  if (/listen|speak|audio|script|tape|nghe|noi|nói/.test(haystack)) {
    return 'listening-speaking';
  }
  if (/grammar|fun\s*for|storyfun|workbook|student.?s?\s*book|ngữ\s*pháp|ngu\s*phap|bai\s*tap/.test(haystack)) {
    return 'grammar-workbook';
  }
  if (/flyer|test|exam|sample|paper|de\s*thi|đề\s*thi|practice|mock|answer|key/.test(haystack)) {
    return 'flyers-tests';
  }
  return 'other';
}

export function formatFileSize(bytesStr?: string): string {
  if (!bytesStr) return '';
  const bytes = Number(bytesStr);
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export interface HanaRankInfo {
  titleVi: string;
  badgeEmoji: string;
  minStars: number;
  nextStars: number | null;
  progressPercent: number;
}

const HANA_RANKS = [
  { titleVi: 'Nhà Thám Hiểm Nhí', badgeEmoji: '🌱', minStars: 0 },
  { titleVi: 'Người Bạn Starters', badgeEmoji: '⭐', minStars: 30 },
  { titleVi: 'Phi Hành Gia Movers', badgeEmoji: '🚀', minStars: 90 },
  { titleVi: 'Hiệp Sĩ Từ Vựng Flyers', badgeEmoji: '🧭', minStars: 180 },
  { titleVi: 'Quán Quân 15 Khiên Vàng', badgeEmoji: '👑', minStars: 320 },
];

export function getHanaRank(stars: number): HanaRankInfo {
  const safeStars = Math.max(0, stars);
  let idx = 0;
  for (let i = HANA_RANKS.length - 1; i >= 0; i -= 1) {
    if (safeStars >= HANA_RANKS[i].minStars) {
      idx = i;
      break;
    }
  }
  const current = HANA_RANKS[idx];
  const next = HANA_RANKS[idx + 1] ?? null;
  if (!next) {
    return {
      ...current,
      nextStars: null,
      progressPercent: 100,
    };
  }
  const span = Math.max(1, next.minStars - current.minStars);
  const progressPercent = Math.min(100, Math.round(((safeStars - current.minStars) / span) * 100));
  return {
    ...current,
    nextStars: next.minStars,
    progressPercent,
  };
}
