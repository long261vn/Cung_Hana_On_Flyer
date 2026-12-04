import React, { useState } from 'react';
import {
  Blocks,
  Compass,
  Grid2x2,
  LayoutGrid,
  Play,
  Rocket,
  Sparkles,
  SpellCheck2,
  Trophy,
  Zap,
} from 'lucide-react';
import type { GameId, HanaProgress } from '../types/flyers';
import { MemoryFlipGame, SpellingBeeGame } from './games/MemoryAndSpellingGames';
import { BalloonPopGame, SentenceBuilderGame } from './games/SentenceAndBalloonGames';
import { DefinitionRushGame, LuckyGridGame } from './games/LuckyGridAndRushGames';
import { VocabRocketRaceGame, WordSearchTreasureGame } from './games/VocabAdventureGames';

interface GameArcadeProps {
  progress: HanaProgress;
  onRecordGameScore: (gameId: GameId, score: number, stars: number) => void;
}

interface GameCatalogItem {
  id: GameId;
  title: string;
  subtitle: string;
  skillMeta: string;
  desc: string;
  emoji: string;
  headerBg: string;
  accentText: string;
  btnClass: string;
  icon: React.ComponentType<{ className?: string }>;
}

const GAME_CATALOG: GameCatalogItem[] = [
  {
    id: 'vocab-rocket',
    title: '1. Tên Lửa Từ Vựng Vũ Trụ',
    subtitle: 'Vocab Rocket Space Race',
    skillMeta: 'MỚI · Nghe & Tranh · Starters – Flyers',
    desc: 'Nghe phát âm tiếng Anh và xem hình gợi ý để nạp nhiên liệu đưa tên lửa Hana bay tới Hành tinh Khiên Vàng!',
    emoji: '🚀',
    headerBg: 'bg-gradient-to-r from-indigo-100 via-sky-100 to-cyan-50',
    accentText: 'text-indigo-700',
    btnClass: 'bg-indigo-600 hover:bg-indigo-700 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-0.5',
    icon: Rocket,
  },
  {
    id: 'word-search',
    title: '2. Thợ Lặn Tìm Từ Ẩn',
    subtitle: 'Ocean Word Search 9×9',
    skillMeta: 'MỚI · Bảng chữ 9×9 · Starters – Flyers',
    desc: 'Khám phá bảng chữ cái đại dương để tìm 6 từ vựng tiếng Anh ẩn theo hàng ngang và cột dọc kèm loa phát âm.',
    emoji: '🐙',
    headerBg: 'bg-gradient-to-r from-cyan-100 via-teal-100 to-emerald-50',
    accentText: 'text-teal-700',
    btnClass: 'bg-teal-600 hover:bg-teal-700 border-b-4 border-teal-800 active:border-b-0 active:translate-y-0.5',
    icon: Compass,
  },
  {
    id: 'memory-flip',
    title: '3. Lật Thẻ Trí Nhớ',
    subtitle: 'Memory Flip Cards',
    skillMeta: 'Từ vựng · 18 chặng · 4×3 & 4×4',
    desc: 'Lật tìm các cặp thẻ tiếng Anh khớp với nghĩa tiếng Việt và nghe phát âm chuẩn mỗi khi mở thẻ.',
    emoji: '🃏',
    headerBg: 'bg-gradient-to-r from-sky-100 via-blue-50 to-indigo-50',
    accentText: 'text-sky-700',
    btnClass: 'bg-sky-600 hover:bg-sky-700 border-b-4 border-sky-800 active:border-b-0 active:translate-y-0.5',
    icon: LayoutGrid,
  },
  {
    id: 'spelling-bee',
    title: '4. Ong Thợ Đánh Vần',
    subtitle: 'Flyers Spelling Bee',
    skillMeta: 'Chính tả · Listening P2 & R&W P1',
    desc: 'Nghe giọng đọc cùng định nghĩa tiếng Anh rồi chạm từng ô chữ cái để ghép chính tả chuẩn 100%.',
    emoji: '🐝',
    headerBg: 'bg-gradient-to-r from-amber-100 via-yellow-100 to-orange-50',
    accentText: 'text-amber-700',
    btnClass: 'bg-amber-600 hover:bg-amber-700 border-b-4 border-amber-800 active:border-b-0 active:translate-y-0.5',
    icon: SpellCheck2,
  },
  {
    id: 'balloon-pop',
    title: '5. Bắn Bóng Bay Ngữ Pháp',
    subtitle: 'Balloon Pop Sky',
    skillMeta: 'Phản xạ · 3 trái tim · Phím 1–4',
    desc: 'Chạm vào quả bóng bay mang từ ngữ pháp đúng đang trôi lên bầu trời để ghi điểm combo liên tiếp.',
    emoji: '🎈',
    headerBg: 'bg-gradient-to-r from-rose-100 via-pink-100 to-orange-50',
    accentText: 'text-rose-700',
    btnClass: 'bg-rose-600 hover:bg-rose-700 border-b-4 border-rose-800 active:border-b-0 active:translate-y-0.5',
    icon: Sparkles,
  },
  {
    id: 'lucky-grid',
    title: '6. Ô Số Bí Ẩn (16 Ô)',
    subtitle: 'Lucky Grid Quiz',
    skillMeta: '1 người hoặc 2 đội · Ô quà bất ngờ',
    desc: 'Mở 16 ô số chứa câu hỏi Flyers xen lẫn ô +20 điểm, ×2 điểm, hoán đổi điểm cực vui cùng ba mẹ.',
    emoji: '🎁',
    headerBg: 'bg-gradient-to-r from-violet-100 via-purple-100 to-fuchsia-50',
    accentText: 'text-violet-700',
    btnClass: 'bg-violet-600 hover:bg-violet-700 border-b-4 border-violet-800 active:border-b-0 active:translate-y-0.5',
    icon: Grid2x2,
  },
  {
    id: 'sentence-builder',
    title: '7. Xếp Câu Siêu Tốc',
    subtitle: 'Sentence Builder',
    skillMeta: 'Ngữ pháp · Trật tự câu Flyers',
    desc: 'Sắp xếp các khối từ xáo trộn thành câu chuẩn Hiện tại hoàn thành, Điều kiện, Bị động, Câu hỏi đuôi.',
    emoji: '🧩',
    headerBg: 'bg-gradient-to-r from-emerald-100 via-green-100 to-lime-50',
    accentText: 'text-emerald-700',
    btnClass: 'bg-emerald-600 hover:bg-emerald-700 border-b-4 border-emerald-800 active:border-b-0 active:translate-y-0.5',
    icon: Blocks,
  },
  {
    id: 'definition-rush',
    title: '8. Săn Định Nghĩa Tốc Độ',
    subtitle: 'Definition Rush',
    skillMeta: 'R&W Part 1 · Đếm ngược 12 giây',
    desc: 'Đọc định nghĩa Anh–Anh chuẩn Cambridge và chọn đúng từ vựng Flyers trước khi thanh thời gian hết.',
    emoji: '⚡',
    headerBg: 'bg-gradient-to-r from-orange-100 via-amber-50 to-yellow-50',
    accentText: 'text-orange-700',
    btnClass: 'bg-orange-600 hover:bg-orange-700 border-b-4 border-orange-800 active:border-b-0 active:translate-y-0.5',
    icon: Zap,
  },
];

export default function GameArcade({ progress, onRecordGameScore }: GameArcadeProps) {
  const [activeGame, setActiveGame] = useState<GameId | null>(null);

  if (activeGame === 'memory-flip') {
    return (
      <MemoryFlipGame
        progress={progress}
        onFinish={(score, stars) => onRecordGameScore('memory-flip', score, stars)}
        onBack={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === 'spelling-bee') {
    return (
      <SpellingBeeGame
        progress={progress}
        onFinish={(score, stars) => onRecordGameScore('spelling-bee', score, stars)}
        onBack={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === 'sentence-builder') {
    return (
      <SentenceBuilderGame
        progress={progress}
        onFinish={(score, stars) => onRecordGameScore('sentence-builder', score, stars)}
        onBack={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === 'balloon-pop') {
    return (
      <BalloonPopGame
        progress={progress}
        onFinish={(score, stars) => onRecordGameScore('balloon-pop', score, stars)}
        onBack={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === 'lucky-grid') {
    return (
      <LuckyGridGame
        progress={progress}
        onFinish={(score, stars) => onRecordGameScore('lucky-grid', score, stars)}
        onBack={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === 'definition-rush') {
    return (
      <DefinitionRushGame
        progress={progress}
        onFinish={(score, stars) => onRecordGameScore('definition-rush', score, stars)}
        onBack={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === 'word-search') {
    return (
      <WordSearchTreasureGame
        progress={progress}
        onFinish={(score, stars) => onRecordGameScore('word-search', score, stars)}
        onBack={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === 'vocab-rocket') {
    return (
      <VocabRocketRaceGame
        progress={progress}
        onFinish={(score, stars) => onRecordGameScore('vocab-rocket', score, stars)}
        onBack={() => setActiveGame(null)}
      />
    );
  }

  const totalBest = Object.values(progress.gameHighScores).reduce((sum, v) => sum + (v ?? 0), 0);

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-0.5 sm:space-y-1">
          <p className="text-[11px] sm:text-xs font-semibold text-violet-700">
            Vừa chơi vừa ôn bài · Starters, Movers & Flyers
          </p>
          <h1 className="font-display text-xl sm:text-3xl font-bold text-slate-900">
            Khu Vui Chơi 8 Trò Chơi cùng Hana
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Mỗi ván 2–4 phút giúp bạn ghi nhớ sâu từ vựng, chính tả, định nghĩa và ngữ pháp thật hào hứng!
          </p>
        </div>

        <div className="storybook-card px-3.5 py-2 sm:px-4 sm:py-3 flex items-center gap-2.5 shrink-0 bg-gradient-to-r from-amber-50 to-white border-amber-200 self-start sm:self-auto">
          <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-amber-500" aria-hidden="true" />
          <div>
            <p className="text-[10px] sm:text-[11px] font-medium text-slate-500">Tổng điểm kỷ lục</p>
            <p className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
              <span className="font-mono tabular-nums">{totalBest}</span>{' '}
              <span className="text-xs sm:text-sm font-semibold text-slate-600">điểm</span>
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {GAME_CATALOG.map((game) => {
          const Icon = game.icon;
          const best = progress.gameHighScores[game.id] ?? 0;

          return (
            <article
              key={game.id}
              className="storybook-card overflow-hidden flex flex-col justify-between hover:border-sky-300 hover:-translate-y-0.5 transition-all"
            >
              <div>
                <div className={`px-3 sm:px-5 py-2.5 sm:py-4 ${game.headerBg} flex items-center justify-between`}>
                  <span className="text-2xl sm:text-3xl leading-none" aria-hidden="true">
                    {game.emoji}
                  </span>
                  <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${game.accentText}`} aria-hidden="true" />
                </div>

                <div className="p-3 sm:p-5 space-y-1 sm:space-y-2">
                  <h2 className="font-display text-xs sm:text-base font-bold text-slate-900 leading-snug">
                    {game.title}
                  </h2>
                  <p className={`text-[10px] sm:text-xs font-semibold leading-snug ${game.accentText}`}>{game.skillMeta}</p>
                  <p className="hidden sm:block text-xs text-slate-600 leading-relaxed">{game.desc}</p>
                </div>
              </div>

              <div className="px-3 pb-3 sm:px-5 sm:pb-5 space-y-2 sm:space-y-3">
                <div className="flex items-center justify-between text-[11px] sm:text-xs pt-1.5 sm:pt-2 border-t border-slate-100">
                  <span className="text-slate-500">Kỷ lục</span>
                  <span className="font-semibold text-slate-900">
                    {best > 0 ? (
                      <>
                        <span className="font-mono font-bold tabular-nums">{best}</span> đ
                      </>
                    ) : (
                      <span className="text-slate-500">—</span>
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveGame(game.id)}
                  className={`w-full py-2 sm:py-2.5 px-3 sm:px-4 text-white rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${game.btnClass}`}
                >
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>Chơi ngay</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
