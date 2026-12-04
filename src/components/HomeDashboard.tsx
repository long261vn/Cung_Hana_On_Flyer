import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Download,
  Flame,
  FolderOpen,
  Gamepad2,
  Info,
  Settings2,
  Shield,
  Star,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AppSection, HanaProgress, PracticeSkill } from '../types/flyers';
import { ALL_LEVEL_VOCAB_STAGES, ALL_LEVEL_VOCAB_WORDS } from '../data/startersMoversVocab';
import { ALL_LEVEL_GRAMMAR_UNITS } from '../data/startersMoversGrammar';
import {
  exportProgressJson,
  getEffectiveDailyStats,
  parseImportedProgress,
} from '../utils/storage';
import { getHanaRank } from '../utils/driveCategorizer';

import hanaMascotImg from '../assets/images/hana_mascot_hero_1796270376377.jpg';
import vocabIslandImg from '../assets/images/land_vocab_island_1796301279187.jpg';
import grammarCastleImg from '../assets/images/land_grammar_castle_1796301287908.jpg';
import listeningParkImg from '../assets/images/land_listening_park_1796301280277.jpg';
import readingWritingImg from '../assets/images/land_reading_writing_1796301336792.jpg';
import speakingStageImg from '../assets/images/land_speaking_stage_1796301291875.jpg';
import gameCarnivalImg from '../assets/images/land_game_carnival_1796301281387.jpg';

interface HomeDashboardProps {
  progress: HanaProgress;
  onNavigate: (section: AppSection) => void;
  onOpenPracticeSkill: (skill: PracticeSkill) => void;
  onOpenInfoTab: (tab: 'guide' | 'pdf') => void;
  onUpdateSettings: (
    patch: Partial<Pick<HanaProgress, 'muted' | 'speechRate' | 'speechAccent' | 'largeText'>>,
  ) => void;
  onImportProgress: (imported: HanaProgress) => void;
}

export default function HomeDashboard({
  progress,
  onNavigate,
  onOpenPracticeSkill,
  onOpenInfoTab,
  onUpdateSettings,
  onImportProgress,
}: HomeDashboardProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [failedLandIds, setFailedLandIds] = useState<Record<string, boolean>>({});
  const [showSettings, setShowSettings] = useState(false);
  const [showBadgesParent, setShowBadgesParent] = useState(false);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const latestMock = progress.mockHistory[0];
  const completedStages = ALL_LEVEL_VOCAB_STAGES.filter(
    (s) => (progress.vocabStageScores[s.id] ?? 0) >= 70,
  ).length;
  const completedGrammar = ALL_LEVEL_GRAMMAR_UNITS.filter(
    (g) => (progress.grammarUnitScores[g.id] ?? 0) >= 75,
  ).length;
  const masteredCount = progress.masteredWordIds.length;
  const gamesPlayedCount = Object.values(progress.gameHighScores).filter((s) => s > 0).length;
  const practicePartsDone = Object.values(progress.practicePartScores).filter((s) => s > 0).length;

  const rankInfo = getHanaRank(progress.stars);

  const badges = [
    { id: 'b-start', emoji: '🌱', title: 'Khởi hành', req: 'Mở ứng dụng học tập', unlocked: progress.streakDays >= 1 },
    { id: 'b-vocab', emoji: '📘', title: '10 từ đầu tiên', req: 'Thuộc 10 từ vựng', unlocked: masteredCount >= 10 },
    { id: 'b-grammar', emoji: '🧩', title: 'Chắc ngữ pháp', req: 'Đạt ≥75% ở 3 bài', unlocked: completedGrammar >= 3 },
    { id: 'b-game', emoji: '🎮', title: 'Tay chơi Game', req: 'Chơi 2 trò chơi', unlocked: gamesPlayedCount >= 2 },
    { id: 'b-practice', emoji: '🎧', title: 'Luyện đa kỹ năng', req: 'Hoàn thành 3 phần thi', unlocked: practicePartsDone >= 3 },
    { id: 'b-mock', emoji: '🛡️', title: 'Thi thử đầu tay', req: 'Làm 1 đề thi thử', unlocked: progress.mockHistory.length >= 1 },
    { id: 'b-streak', emoji: '🔥', title: 'Bền bỉ 3 ngày', req: 'Chuỗi học 3 ngày liền', unlocked: progress.streakDays >= 3 },
    {
      id: 'b-crown',
      emoji: '👑',
      title: 'Siêu sao Flyers',
      req: 'Đạt ≥12 Khiên hoặc 100 Sao',
      unlocked: (latestMock?.totalShields ?? 0) >= 12 || progress.stars >= 100,
    },
  ];
  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;

  const totalMistakes = progress.mistakeWordIds.length + progress.mistakeGrammarQuestionIds.length;
  const parentNextTip =
    totalMistakes > 0
      ? `Nên dành 2 phút ôn ngay ${totalMistakes} câu trong Sổ lỗi sai trước khi học bài mới.`
      : masteredCount < 15
        ? 'Bắt đầu với Chặng 1 Từ vựng (bước 1: Thẻ từ → bước 2–4) để tạo đà phản xạ.'
        : completedGrammar < 3
          ? 'Ôn thêm các bài Thì Hiện tại đơn & Quá khứ đơn ở mục Ngữ pháp 3 cấp.'
          : progress.mockHistory.length === 0
            ? 'Bé đã có nền tảng tốt — hãy thử làm Đề Thi Thử số 1 (20 phút) để đo số Khiên đầu tiên!'
            : 'Tiếp tục luyện viết truyện 3 tranh (R&W Part 7) và kể truyện 5 tranh (Speaking Part 3) để bứt phá lên 14–15 Khiên.';

  const todayStats = getEffectiveDailyStats(progress);

  const dailyQuests = [
    {
      id: 'q-vocab',
      title: '5 từ mới hôm nay',
      done: todayStats.wordsMastered >= 5,
      progressText: `${Math.min(todayStats.wordsMastered, 5)}/5`,
      action: () => onNavigate('vocabulary'),
    },
    {
      id: 'q-grammar',
      title: '1 bài ngữ pháp hôm nay',
      done: todayStats.grammarDone >= 1,
      progressText: `${Math.min(todayStats.grammarDone, 1)}/1`,
      action: () => onNavigate('grammar'),
    },
    {
      id: 'q-game',
      title: '1 trò chơi hôm nay',
      done: todayStats.gamesPlayed >= 1,
      progressText: `${Math.min(todayStats.gamesPlayed, 1)}/1`,
      action: () => onNavigate('games'),
    },
  ];

  const completedQuestsCount = dailyQuests.filter((q) => q.done).length;

  const lands = [
    {
      id: 'vocab',
      title: 'Từ vựng',
      subtitle: `${masteredCount}/${ALL_LEVEL_VOCAB_WORDS.length} từ · ${completedStages}/${ALL_LEVEL_VOCAB_STAGES.length} chặng`,
      mobileSubtitle: `${masteredCount}/${ALL_LEVEL_VOCAB_WORDS.length} từ`,
      image: vocabIslandImg,
      imageAlt: 'Đảo từ vựng với sách tranh và chú cú dễ thương',
      fallbackEmoji: '📚',
      fallbackBg: 'from-sky-100 to-cyan-100',
      borderClass: 'border-sky-200 hover:border-sky-400',
      titleColor: 'text-sky-900',
      arrowBg: 'bg-sky-100 text-sky-700 group-hover:bg-sky-600 group-hover:text-white',
      onClick: () => onNavigate('vocabulary'),
    },
    {
      id: 'grammar',
      title: 'Ngữ pháp',
      subtitle: `${completedGrammar}/${ALL_LEVEL_GRAMMAR_UNITS.length} bài · Starters → Flyers`,
      mobileSubtitle: `${completedGrammar}/${ALL_LEVEL_GRAMMAR_UNITS.length} bài học`,
      image: grammarCastleImg,
      imageAlt: 'Lâu đài gỗ ghép hình ngữ pháp trên cây cổ thụ',
      fallbackEmoji: '🧩',
      fallbackBg: 'from-emerald-100 to-teal-100',
      borderClass: 'border-emerald-200 hover:border-emerald-400',
      titleColor: 'text-emerald-900',
      arrowBg: 'bg-emerald-100 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white',
      onClick: () => onNavigate('grammar'),
    },
    {
      id: 'listening',
      title: 'Luyện Nghe',
      subtitle: 'Part 1 – 5 · Tô màu tranh',
      mobileSubtitle: 'Part 1 – 5',
      image: listeningParkImg,
      imageAlt: 'Bạn nhỏ đeo tai nghe ở công viên ven sông đầy nắng',
      fallbackEmoji: '🎧',
      fallbackBg: 'from-indigo-100 to-sky-100',
      borderClass: 'border-indigo-200 hover:border-indigo-400',
      titleColor: 'text-indigo-900',
      arrowBg: 'bg-indigo-100 text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white',
      onClick: () => onOpenPracticeSkill('listening'),
    },
    {
      id: 'rw',
      title: 'Đọc & Viết',
      subtitle: 'Part 1 – 7 · Viết truyện 3 tranh',
      mobileSubtitle: 'Part 1 – 7',
      image: readingWritingImg,
      imageAlt: 'Góc đọc sách truyện bên cửa sổ đầy nắng và chú mèo cam',
      fallbackEmoji: '✍️',
      fallbackBg: 'from-amber-100 to-orange-100',
      borderClass: 'border-amber-200 hover:border-amber-400',
      titleColor: 'text-amber-900',
      arrowBg: 'bg-amber-100 text-amber-700 group-hover:bg-amber-500 group-hover:text-white',
      onClick: () => onOpenPracticeSkill('reading-writing'),
    },
    {
      id: 'speaking',
      title: 'Luyện Nói',
      subtitle: 'Part 1 – 4 · Tìm điểm khác',
      mobileSubtitle: 'Part 1 – 4',
      image: speakingStageImg,
      imageAlt: 'Sân khấu kể chuyện ngoài trời với hai bạn nhỏ và các loài thú',
      fallbackEmoji: '🎤',
      fallbackBg: 'from-rose-100 to-pink-100',
      borderClass: 'border-rose-200 hover:border-rose-400',
      titleColor: 'text-rose-900',
      arrowBg: 'bg-rose-100 text-rose-700 group-hover:bg-rose-600 group-hover:text-white',
      onClick: () => onOpenPracticeSkill('speaking'),
    },
    {
      id: 'games',
      title: '8 Trò chơi',
      subtitle: 'Đua tên lửa · Bắn bóng · Lật thẻ',
      mobileSubtitle: '8 mini-game vui',
      image: gameCarnivalImg,
      imageAlt: 'Lễ hội trò chơi với tên lửa vũ trụ, bóng bay và rương kho báu',
      fallbackEmoji: '🎮',
      fallbackBg: 'from-violet-100 to-purple-100',
      borderClass: 'border-violet-200 hover:border-violet-400',
      titleColor: 'text-violet-900',
      arrowBg: 'bg-violet-100 text-violet-700 group-hover:bg-violet-600 group-hover:text-white',
      onClick: () => onNavigate('games'),
    },
  ];

  const handleExport = () => {
    const json = exportProgressJson(progress);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cung-hana-on-flyer-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    setBackupMessage('Đã tải tệp sao lưu!');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseImportedProgress(String(reader.result || ''));
      if (parsed) {
        onImportProgress(parsed);
        setBackupMessage('Đã khôi phục tiến độ thành công!');
      } else {
        setBackupMessage('Tệp sao lưu chưa đúng định dạng JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Cheerful Storybook Welcome Strip */}
      <section className="storybook-card p-3.5 sm:p-5 border-2 border-amber-200/80 bg-gradient-to-r from-sky-50/90 via-[#FFFDF7] to-amber-50/90 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {!heroImgFailed ? (
              <img
                src={hanaMascotImg}
                alt="Bạn đồng hành Hana đeo ba lô vàng"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-13 h-13 sm:w-16 sm:h-16 rounded-2xl object-cover border-2 border-amber-300 shadow-xs shrink-0"
              />
            ) : (
              <div className="w-13 h-13 sm:w-16 sm:h-16 rounded-2xl bg-sky-100 border-2 border-amber-300 flex items-center justify-center text-2xl shrink-0">
                <span aria-hidden="true">🌟</span>
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-1.5">
              <h1 className="font-display text-lg sm:text-2xl font-extrabold text-slate-900 leading-snug">
                Chào bạn! Cùng chinh phục 15 Khiên!
              </h1>

              {/* Explorer Rank Bar */}
              <div className="flex items-center gap-2 max-w-md">
                <span className="text-sm font-bold text-slate-800 whitespace-nowrap">
                  <span aria-hidden="true">{rankInfo.badgeEmoji}</span> {rankInfo.titleVi}
                </span>
                <div className="h-2 flex-1 bg-amber-100 rounded-full overflow-hidden min-w-[40px]">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 via-orange-400 to-sky-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(8, rankInfo.progressPercent)}%` }}
                  />
                </div>
                <span className="text-sm font-bold text-amber-800 font-mono tabular-nums whitespace-nowrap">
                  {rankInfo.nextStars !== null ? `${progress.stars}/${rankInfo.nextStars}` : progress.stars} ⭐
                </span>
              </div>
            </div>
          </div>

          {/* Primary Playful Actions */}
          <div className="grid grid-cols-2 sm:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('vocabulary')}
              className="btn-3d min-h-[44px] px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-[15px] font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>Học ngay</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('games')}
              className="btn-3d min-h-[44px] px-4 py-2.5 bg-amber-400 hover:bg-amber-500 text-slate-900 text-[15px] font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Gamepad2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Chơi game</span>
            </button>
          </div>
        </div>

        {/* Readable 2x2 (Mobile) / 4-Col (Desktop) Stat Strip */}
        <div
          aria-label="Thành tích hiện tại"
          className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2.5 border-t border-amber-200/60"
        >
          <div className="px-3 py-2 rounded-xl bg-white/95 border border-amber-200/80 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-600">
              <Shield className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
              <span>Khiên</span>
            </span>
            <span className="font-mono text-sm font-extrabold text-slate-900 tabular-nums">
              {latestMock ? `${latestMock.totalShields}/15` : '0/15'}
            </span>
          </div>

          <div className="px-3 py-2 rounded-xl bg-white/95 border border-sky-200/80 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-600">
              <BookOpen className="w-4 h-4 text-sky-500 shrink-0" aria-hidden="true" />
              <span>Đã thuộc</span>
            </span>
            <span className="font-mono text-sm font-extrabold text-slate-900 tabular-nums">
              {masteredCount}/{ALL_LEVEL_VOCAB_WORDS.length}
            </span>
          </div>

          <div className="px-3 py-2 rounded-xl bg-white/95 border border-orange-200/80 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-600">
              <Flame className="w-4 h-4 text-orange-500 shrink-0" aria-hidden="true" />
              <span>Chuỗi</span>
            </span>
            <span className="font-mono text-sm font-extrabold text-slate-900 tabular-nums whitespace-nowrap">
              {progress.streakDays} ngày
            </span>
          </div>

          <div className="px-3 py-2 rounded-xl bg-white/95 border border-violet-200/80 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-600">
              <Star className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0" aria-hidden="true" />
              <span>Sao</span>
            </span>
            <span className="font-mono text-sm font-extrabold text-slate-900 tabular-nums">
              {progress.stars}
            </span>
          </div>
        </div>
      </section>

      {/* Main Attraction: 6 Visual Storybook Learning Lands (Compact thumbnails + Large legible titles) */}
      <section aria-label="6 vùng đất ôn luyện" className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-lg sm:text-2xl font-extrabold text-slate-900 whitespace-nowrap">
            6 Vùng Đất Ôn Luyện
          </h2>
          <span className="text-[13px] sm:text-sm font-bold text-sky-700 shrink-0 whitespace-nowrap">
            <span className="sm:hidden">3 cấp độ</span>
            <span className="hidden sm:inline">Starters · Movers · Flyers</span>
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
          {lands.map((land) => {
            const imgFailed = Boolean(failedLandIds[land.id]);
            return (
              <button
                key={land.id}
                type="button"
                onClick={land.onClick}
                className={`group text-left storybook-card overflow-hidden border-2 ${land.borderClass} bg-white transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer flex flex-col`}
              >
                <div className={`h-20 sm:h-auto sm:aspect-[4/3] w-full overflow-hidden bg-gradient-to-br ${land.fallbackBg} relative`}>
                  {!imgFailed ? (
                    <img
                      src={land.image}
                      alt={land.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedLandIds((prev) => ({ ...prev, [land.id]: true }))
                      }
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-3xl sm:text-5xl">
                      <span aria-hidden="true">{land.fallbackEmoji}</span>
                    </div>
                  )}
                </div>

                <div className="px-3 py-2.5 sm:p-4 flex items-center justify-between gap-1.5 sm:gap-2">
                  <div className="min-w-0">
                    <h3 className={`font-display text-base sm:text-lg font-extrabold leading-tight truncate ${land.titleColor}`}>
                      {land.title}
                    </h3>
                    <p className="text-[13px] sm:text-sm font-semibold text-slate-600 mt-0.5 truncate">
                      <span className="sm:hidden">{land.mobileSubtitle}</span>
                      <span className="hidden sm:inline">{land.subtitle}</span>
                    </p>
                  </div>
                  <span
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${land.arrowBg}`}
                    aria-hidden="true"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Readable Daily Quests Strip */}
      <section
        aria-label="Nhiệm vụ hôm nay"
        className="storybook-card p-3.5 sm:p-4 bg-gradient-to-r from-amber-50/70 via-white to-emerald-50/60 border-2 border-amber-200/70 space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-extrabold text-slate-900 flex items-center gap-1.5">
            <span aria-hidden="true">🎯</span>
            <span>Nhiệm vụ hôm nay</span>
          </h2>
          <span className="text-sm font-bold text-emerald-700 font-mono tabular-nums">
            {completedQuestsCount}/3
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
          {dailyQuests.map((q) => (
            <button
              key={q.id}
              type="button"
              onClick={q.action}
              className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border-2 text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                q.done
                  ? 'bg-emerald-50/90 border-emerald-300'
                  : 'bg-white border-slate-200 hover:border-sky-300 hover:bg-sky-50/40'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {q.done ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                ) : (
                  <Circle className="w-5 h-5 text-amber-400 shrink-0" aria-hidden="true" />
                )}
                <span className="text-[15px] font-bold text-slate-900 leading-snug">
                  {q.title}
                </span>
              </div>
              <span className="text-sm font-mono font-bold text-slate-600 shrink-0">
                {q.progressText}
              </span>
            </button>
          ))}
        </div>

        {(progress.mistakeWordIds.length > 0 || progress.mistakeGrammarQuestionIds.length > 0) && (
          <div className="pt-2 border-t border-amber-200/70 flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-rose-800">
              Sổ lỗi sai cần ôn nhanh:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {progress.mistakeWordIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => onNavigate('vocabulary')}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-sm font-bold cursor-pointer"
                >
                  {progress.mistakeWordIds.length} từ vựng sai
                </button>
              )}
              {progress.mistakeGrammarQuestionIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => onNavigate('grammar')}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-sm font-bold cursor-pointer"
                >
                  {progress.mistakeGrammarQuestionIds.length} câu ngữ pháp sai
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Collapsible Explorer Badges & Parent Progress Corner */}
      <section className="storybook-card p-3.5 sm:p-4 border-2 border-sky-200/80 bg-gradient-to-br from-white via-[#FFFDF7] to-sky-50/60 space-y-3">
        <button
          type="button"
          onClick={() => setShowBadgesParent((prev) => !prev)}
          aria-expanded={showBadgesParent}
          className="w-full min-h-[44px] flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Award className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <span className="font-display text-base font-extrabold text-slate-900">
                Huy hiệu ({unlockedBadgesCount}/{badges.length}) & Góc Phụ huynh
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-base tracking-tight" aria-hidden="true">
              {badges
                .filter((b) => b.unlocked)
                .slice(0, 4)
                .map((b) => b.emoji)
                .join('')}
            </span>
            {showBadgesParent ? (
              <ChevronUp className="w-4 h-4 text-slate-500" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500" aria-hidden="true" />
            )}
          </div>
        </button>

        {showBadgesParent && (
          <div className="pt-2.5 border-t border-sky-100 space-y-4">
            {/* 8 Milestone Badges Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {badges.map((b) => (
                <div
                  key={b.id}
                  className={`p-2.5 rounded-xl border text-center space-y-0.5 transition-colors ${
                    b.unlocked
                      ? 'bg-amber-50/90 border-amber-300 text-slate-900'
                      : 'bg-slate-50/70 border-slate-200 text-slate-400 opacity-75'
                  }`}
                >
                  <div className={`text-2xl leading-none ${b.unlocked ? '' : 'grayscale'}`} aria-hidden="true">
                    {b.emoji}
                  </div>
                  <p className="text-[13px] font-bold leading-snug pt-0.5">{b.title}</p>
                  <p className="text-xs leading-tight">{b.req}</p>
                </div>
              ))}
            </div>

            {/* Parent Progress Snapshot */}
            <div className="p-3.5 rounded-xl bg-white border border-sky-200 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-sm font-extrabold text-sky-950">
                  Tóm tắt tiến độ cho Phụ huynh
                </p>
                <span className="text-xs font-bold text-slate-500 whitespace-nowrap shrink-0">
                  {progress.mockHistory.length} lượt thi thử
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[13px]">
                <div className="p-2 rounded-lg bg-sky-50/80 border border-sky-100">
                  <span className="text-slate-600 block">Từ vựng</span>
                  <strong className="font-mono text-sky-800">
                    {masteredCount}/{ALL_LEVEL_VOCAB_WORDS.length} từ
                  </strong>
                </div>
                <div className="p-2 rounded-lg bg-emerald-50/80 border border-emerald-100">
                  <span className="text-slate-600 block">Ngữ pháp</span>
                  <strong className="font-mono text-emerald-800">
                    {completedGrammar}/{ALL_LEVEL_GRAMMAR_UNITS.length} bài
                  </strong>
                </div>
                <div className="p-2 rounded-lg bg-violet-50/80 border border-violet-100">
                  <span className="text-slate-600 block">Luyện thi</span>
                  <strong className="font-mono text-violet-800">{practicePartsDone}/16 phần</strong>
                </div>
                <div className="p-2 rounded-lg bg-amber-50/80 border border-amber-100">
                  <span className="text-slate-600 block">Thi thử gần nhất</span>
                  <strong className="font-mono text-amber-800">
                    {latestMock ? `${latestMock.totalShields}/15 Khiên` : 'Chưa thi'}
                  </strong>
                </div>
              </div>
              <p className="text-[13px] text-slate-700 leading-relaxed bg-amber-50/70 border border-amber-200/80 rounded-lg p-2.5">
                <strong className="text-amber-900">Gợi ý bước tiếp theo: </strong>
                {parentNextTip}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Footer Quick Links & Collapsible Settings */}
      <section className="storybook-card p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenInfoTab('guide')}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Info className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
              <span>Cách thi Flyers</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenInfoTab('pdf')}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FolderOpen className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
              <span>Thư mục PDF</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowSettings((prev) => !prev)}
            aria-expanded={showSettings}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Settings2 className="w-4 h-4" aria-hidden="true" />
            <span>Âm thanh & Sao lưu</span>
            {showSettings ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {showSettings && (
          <div className="pt-3 border-t border-slate-100 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onUpdateSettings({ muted: !progress.muted })}
                className="min-h-[44px] px-3.5 py-2 text-sm font-bold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {progress.muted ? (
                  <>
                    <VolumeX className="w-4 h-4 text-rose-600" aria-hidden="true" />
                    <span>Đang tắt tiếng</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-sky-600" aria-hidden="true" />
                    <span>Âm thanh: Bật</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    speechRate: progress.speechRate === 'normal' ? 'slow' : 'normal',
                  })
                }
                className="min-h-[44px] px-3.5 py-2 text-sm font-bold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
              >
                Tốc độ đọc: {progress.speechRate === 'slow' ? 'Chậm (0.8×)' : 'Bình thường'}
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    speechAccent: progress.speechAccent === 'en-GB' ? 'en-US' : 'en-GB',
                  })
                }
                className="min-h-[44px] px-3.5 py-2 text-sm font-bold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
              >
                Giọng đọc: {progress.speechAccent === 'en-GB' ? '🇬🇧 Anh–Anh (UK)' : '🇺🇸 Anh–Mỹ (US)'}
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ largeText: !progress.largeText })}
                aria-pressed={progress.largeText}
                className={`min-h-[44px] px-3.5 py-2 text-sm font-bold rounded-xl border cursor-pointer transition-colors ${
                  progress.largeText
                    ? 'border-sky-500 bg-sky-50 text-sky-800'
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                Cỡ chữ: {progress.largeText ? 'Lớn (Dễ đọc)' : 'Vừa'}
              </button>

              <button
                type="button"
                onClick={handleExport}
                className="min-h-[44px] px-3.5 py-2 text-sm font-bold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Xuất sao lưu</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-3.5 py-2 text-sm font-bold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>Nhập sao lưu</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
                aria-label="Chọn tệp sao lưu JSON"
              />
            </div>

            {backupMessage && (
              <p className="text-sm font-semibold text-emerald-700">{backupMessage}</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
