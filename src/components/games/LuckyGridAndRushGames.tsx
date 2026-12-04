import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Flame,
  Gift,
  Heart,
  RotateCcw,
  Sparkles,
  Trophy,
  Users,
  XCircle,
} from 'lucide-react';
import type { HanaProgress, VocabWord } from '../../types/flyers';
import { ALL_LEVEL_VOCAB_WORDS } from '../../data/startersMoversVocab';
import { ALL_LEVEL_GRAMMAR_UNITS } from '../../data/startersMoversGrammar';
import { playSfx, speakText } from '../../utils/audio';
import { shuffleArray } from '../../utils/scoring';

interface MiniGameProps {
  progress: HanaProgress;
  onFinish: (score: number, stars: number) => void;
  onBack: () => void;
}

/* ============================================================================
 * GAME 5: LUCKY NUMBER GRID 16 (Ô SỐ BÍ ẨN — 1P OR 2 TEAMS)
 * ========================================================================== */

interface LuckyTile {
  tileNumber: number;
  opened: boolean;
  kind: 'question' | 'bonus-20' | 'double' | 'swap' | 'bonus-15';
  prompt?: string;
  options?: string[];
  correctIndex?: number;
  explainVi?: string;
  points?: number;
}

function generateLuckyBoard(): LuckyTile[] {
  const grammarPool = shuffleArray(ALL_LEVEL_GRAMMAR_UNITS.flatMap((u) => u.questions)).slice(0, 6);
  const vocabPool = shuffleArray(ALL_LEVEL_VOCAB_WORDS).slice(0, 6);

  const questionTiles: Omit<LuckyTile, 'tileNumber' | 'opened'>[] = [];

  grammarPool.forEach((gq) => {
    questionTiles.push({
      kind: 'question',
      prompt: gq.prompt,
      options: gq.options,
      correctIndex: gq.correctIndex,
      explainVi: gq.explanationVi,
      points: 20,
    });
  });

  vocabPool.forEach((vw) => {
    const distractors = shuffleArray(ALL_LEVEL_VOCAB_WORDS.filter((w) => w.id !== vw.id))
      .slice(0, 3)
      .map((w) => w.word);
    const opts = shuffleArray([vw.word, ...distractors]);
    questionTiles.push({
      kind: 'question',
      prompt: `Từ nào khớp định nghĩa: “${vw.definitionEn}”?`,
      options: opts,
      correctIndex: opts.indexOf(vw.word),
      explainVi: `${vw.word} (${vw.ipa}) = ${vw.meaningVi}.`,
      points: 15,
    });
  });

  const powerUps: Omit<LuckyTile, 'tileNumber' | 'opened'>[] = [
    { kind: 'bonus-20' },
    { kind: 'bonus-15' },
    { kind: 'double' },
    { kind: 'swap' },
  ];

  const mixed = shuffleArray([...questionTiles, ...powerUps]);
  return mixed.map((item, idx) => ({
    ...item,
    tileNumber: idx + 1,
    opened: false,
  }));
}

export function LuckyGridGame({ progress, onFinish, onBack }: MiniGameProps) {
  const [mode, setMode] = useState<'1p' | '2p'>('2p');
  const [board, setBoard] = useState<LuckyTile[]>(() => generateLuckyBoard());
  const [teamScores, setTeamScores] = useState<[number, number]>([0, 0]);
  const [activeTeam, setActiveTeam] = useState<0 | 1>(0);
  const [activeTileIdx, setActiveTileIdx] = useState<number | null>(null);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [powerBanner, setPowerBanner] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const openedCount = board.filter((t) => t.opened).length;
  const activeTile = activeTileIdx !== null ? board[activeTileIdx] : null;

  const teamName = (team: 0 | 1) => (mode === '1p' ? 'Bạn' : team === 0 ? 'Đội 1' : 'Đội 2');

  const handleRestart = (nextMode: '1p' | '2p' = mode) => {
    setMode(nextMode);
    setBoard(generateLuckyBoard());
    setTeamScores([0, 0]);
    setActiveTeam(0);
    setActiveTileIdx(null);
    setPickedOption(null);
    setPowerBanner(null);
    setFinished(false);
  };

  const checkBoardDone = (nextBoard: LuckyTile[], nextScores: [number, number]) => {
    if (nextBoard.every((t) => t.opened)) {
      setFinished(true);
      const bestScore = mode === '1p' ? nextScores[0] : Math.max(nextScores[0], nextScores[1]);
      playSfx('victory', progress.muted);
      onFinish(bestScore, Math.max(6, Math.round(bestScore / 15)));
    }
  };

  const handleOpenTile = (idx: number) => {
    const tile = board[idx];
    if (!tile || tile.opened || activeTileIdx !== null || finished) return;

    if (tile.kind !== 'question') {
      const nextBoard = board.map((t, i) => (i === idx ? { ...t, opened: true } : t));
      const nextScores: [number, number] = [...teamScores];
      let msg = '';

      if (tile.kind === 'bonus-20') {
        nextScores[activeTeam] += 20;
        msg = `Ô số ${tile.tileNumber}: Quà bí ẩn! ${teamName(activeTeam)} nhận ngay +20 điểm!`;
      } else if (tile.kind === 'bonus-15') {
        nextScores[activeTeam] += 15;
        msg = `Ô số ${tile.tileNumber}: Ngôi sao may mắn! ${teamName(activeTeam)} nhận +15 điểm!`;
      } else if (tile.kind === 'double') {
        nextScores[activeTeam] = Math.max(20, nextScores[activeTeam] * 2);
        msg = `Ô số ${tile.tileNumber}: Nhân đôi điểm! Điểm của ${teamName(activeTeam)} tăng lên ${nextScores[activeTeam]}!`;
      } else if (tile.kind === 'swap') {
        if (mode === '2p') {
          const tmp = nextScores[0];
          nextScores[0] = nextScores[1];
          nextScores[1] = tmp;
          msg = `Ô số ${tile.tileNumber}: Hoán đổi điểm bất ngờ giữa Đội 1 và Đội 2!`;
        } else {
          nextScores[0] += 25;
          msg = `Ô số ${tile.tileNumber}: Hộp quà đặc biệt! Bạn được thưởng thêm +25 điểm!`;
        }
      }

      playSfx('pop', progress.muted);
      setBoard(nextBoard);
      setTeamScores(nextScores);
      setPowerBanner(msg);
      if (mode === '2p') {
        setActiveTeam((t) => (t === 0 ? 1 : 0));
      }
      checkBoardDone(nextBoard, nextScores);
      return;
    }

    playSfx('flip', progress.muted);
    setPowerBanner(null);
    setActiveTileIdx(idx);
    setPickedOption(null);
  };

  const handleAnswer = (optIdx: number) => {
    if (activeTileIdx === null || !activeTile || pickedOption !== null) return;
    setPickedOption(optIdx);
    const isCorrect = optIdx === activeTile.correctIndex;
    const nextScores: [number, number] = [...teamScores];

    if (isCorrect) {
      nextScores[activeTeam] += activeTile.points ?? 20;
      setTeamScores(nextScores);
      playSfx('correct', progress.muted);
    } else {
      playSfx('wrong', progress.muted);
    }
  };

  const handleCloseQuestion = () => {
    if (activeTileIdx === null) return;
    const nextBoard = board.map((t, i) => (i === activeTileIdx ? { ...t, opened: true } : t));
    setBoard(nextBoard);
    setActiveTileIdx(null);
    setPickedOption(null);
    if (mode === '2p') {
      setActiveTeam((t) => (t === 0 ? 1 : 0));
    }
    checkBoardDone(nextBoard, teamScores);
  };

  return (
    <div className="space-y-3 sm:space-y-5" data-game-state={finished ? 'game-over' : 'playing'}>
      <div className="storybook-card p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
            <span>Trò chơi</span>
          </button>
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-tight">Ô Số Bí Ẩn (16 ô)</h2>
            <p className="hidden sm:block text-xs text-slate-500">Mở từng ô số để trả lời câu hỏi Flyers hoặc săn ô quà bất ngờ</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="flex items-center gap-1 p-0.5 sm:p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => handleRestart('1p')}
              className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                mode === '1p' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              1 người
            </button>
            <button
              type="button"
              onClick={() => handleRestart('2p')}
              className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1 ${
                mode === '2p' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              2 đội
            </button>
          </div>
          <button
            type="button"
            onClick={() => handleRestart(mode)}
            aria-label="Bảng mới"
            className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Bảng mới</span>
          </button>
        </div>
      </div>

      {/* Compact Scoreboard */}
      <div className={`grid gap-2.5 sm:gap-3 ${mode === '2p' ? 'grid-cols-2' : 'grid-cols-1 max-w-sm'}`}>
        <div
          className={`storybook-card p-3 sm:p-4 flex items-center justify-between ${
            activeTeam === 0 && !finished ? 'border-sky-500 bg-sky-50/40' : ''
          }`}
        >
          <div>
            <p className="text-[11px] sm:text-xs font-semibold text-slate-500">
              {mode === '1p' ? 'Điểm của bạn' : 'Đội 1'}
              {activeTeam === 0 && !finished && mode === '2p' ? ' · Lượt' : ''}
            </p>
            <p className="font-mono text-xl sm:text-2xl font-bold text-sky-700 tabular-nums">{teamScores[0]}</p>
          </div>
          <span className="text-[11px] sm:text-xs font-mono text-slate-500 tabular-nums">{openedCount}/16</span>
        </div>

        {mode === '2p' && (
          <div
            className={`storybook-card p-3 sm:p-4 flex items-center justify-between ${
              activeTeam === 1 && !finished ? 'border-amber-500 bg-amber-50/40' : ''
            }`}
          >
            <div>
              <p className="text-[11px] sm:text-xs font-semibold text-slate-500">
                Đội 2 {activeTeam === 1 && !finished ? '· Lượt' : ''}
              </p>
              <p className="font-mono text-xl sm:text-2xl font-bold text-amber-700 tabular-nums">
                {teamScores[1]}
              </p>
            </div>
            <Gift className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" aria-hidden="true" />
          </div>
        )}
      </div>

      {powerBanner && (
        <div className="p-3 sm:p-4 rounded-xl bg-amber-50 border border-amber-300 text-xs sm:text-sm font-semibold text-amber-950 flex items-center gap-2">
          <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 shrink-0" aria-hidden="true" />
          <span>{powerBanner}</span>
        </div>
      )}

      {finished ? (
        <div className="storybook-card p-6 sm:p-8 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" aria-hidden="true" />
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            {mode === '1p'
              ? `Bạn hoàn thành bảng 16 ô với ${teamScores[0]} điểm!`
              : teamScores[0] === teamScores[1]
                ? `Hòa kịch tính ${teamScores[0]} – ${teamScores[1]}!`
                : teamScores[0] > teamScores[1]
                  ? `Đội 1 chiến thắng (${teamScores[0]} – ${teamScores[1]})!`
                  : `Đội 2 chiến thắng (${teamScores[1]} – ${teamScores[0]})!`}
          </h3>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleRestart(mode)}
              className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold cursor-pointer"
            >
              Chơi bảng mới
            </button>
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-sm font-semibold cursor-pointer"
            >
              Chọn game khác
            </button>
          </div>
        </div>
      ) : activeTile ? (
        <div className="storybook-card p-4 sm:p-7 max-w-2xl mx-auto space-y-3.5 sm:space-y-5">
          <div className="flex items-center justify-between text-xs font-semibold text-sky-700">
            <span>
              Ô số {activeTile.tileNumber} · Lượt {teamName(activeTeam)}
            </span>
            <span className="font-mono">+{activeTile.points} đ</span>
          </div>
          <h3 className="font-display text-base sm:text-xl font-bold text-slate-900 leading-snug">{activeTile.prompt}</h3>

          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {activeTile.options?.map((opt, oIdx) => {
              const isPicked = pickedOption === oIdx;
              const isCorrect = oIdx === activeTile.correctIndex;
              let cls = 'bg-white border-slate-200 text-slate-800 hover:border-sky-400';
              if (pickedOption !== null) {
                if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold';
                else if (isPicked) cls = 'bg-rose-50 border-rose-500 text-rose-900';
              }
              return (
                <button
                  key={oIdx}
                  type="button"
                  disabled={pickedOption !== null}
                  onClick={() => handleAnswer(oIdx)}
                  className={`p-2.5 sm:p-3.5 rounded-xl border-2 text-left text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {pickedOption !== null && (
            <div className="p-3 sm:p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
              <p className="text-xs text-slate-700">{activeTile.explainVi}</p>
              <button
                type="button"
                onClick={handleCloseQuestion}
                className="px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Quay lại bảng
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-2xl mx-auto">
          {board.map((tile, i) => (
            <button
              key={tile.tileNumber}
              type="button"
              disabled={tile.opened}
              onClick={() => handleOpenTile(i)}
              aria-label={tile.opened ? `Ô số ${tile.tileNumber} đã mở` : `Mở ô số ${tile.tileNumber}`}
              className={`min-h-[64px] sm:min-h-[96px] rounded-xl sm:rounded-2xl border-2 font-display text-lg sm:text-2xl font-bold transition-all cursor-pointer flex flex-col items-center justify-center ${
                tile.opened
                  ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-default'
                  : 'bg-white border-sky-200 hover:border-sky-500 hover:bg-sky-50 text-sky-800 shadow-xs'
              }`}
            >
              <span>{tile.tileNumber}</span>
              {!tile.opened && <span className="text-[10px] font-sans font-medium text-slate-400">Mở</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * GAME 6: DEFINITION RUSH (SĂN ĐỊNH NGHĨA TỐC ĐỘ — R&W PART 1 TRAINER)
 * ========================================================================== */

interface RushRound {
  target: VocabWord;
  choices: VocabWord[];
}

function buildRushRounds(count = 10): RushRound[] {
  const picked = shuffleArray(ALL_LEVEL_VOCAB_WORDS).slice(0, count);
  return picked.map((target) => {
    const others = shuffleArray(ALL_LEVEL_VOCAB_WORDS.filter((w) => w.id !== target.id)).slice(0, 3);
    return {
      target,
      choices: shuffleArray([target, ...others]),
    };
  });
}

const QUESTION_SECONDS = 12;

export function DefinitionRushGame({ progress, onFinish, onBack }: MiniGameProps) {
  const [rounds, setRounds] = useState<RushRound[]>(() => buildRushRounds(10));
  const [idx, setIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeftMs, setTimeLeftMs] = useState(QUESTION_SECONDS * 1000);
  const [answerState, setAnswerState] = useState<{ pickedId: string | null; ok: boolean } | null>(null);
  const [finished, setFinished] = useState(false);

  const current = rounds[idx];

  const completeRush = (finalScore: number) => {
    setFinished(true);
    playSfx('victory', progress.muted);
    onFinish(finalScore, Math.max(4, Math.round(finalScore / 22)));
  };

  useEffect(() => {
    if (finished || answerState || !current) return;
    const interval = window.setInterval(() => {
      setTimeLeftMs((prev) => {
        if (prev <= 200) {
          window.clearInterval(interval);
          // Timeout counts as wrong
          const nextHearts = hearts - 1;
          setHearts(nextHearts);
          setCombo(0);
          setAnswerState({ pickedId: null, ok: false });
          playSfx('wrong', progress.muted);
          window.setTimeout(() => {
            if (nextHearts <= 0 || idx + 1 >= rounds.length) {
              completeRush(score);
            } else {
              setIdx((i) => i + 1);
              setTimeLeftMs(QUESTION_SECONDS * 1000);
              setAnswerState(null);
            }
          }, 850);
          return 0;
        }
        return prev - 200;
      });
    }, 200);
    return () => window.clearInterval(interval);
  }, [finished, answerState, idx, hearts, score, rounds.length, current, progress.muted]);

  const handlePick = (word: VocabWord) => {
    if (!current || answerState || finished) return;
    const isOk = word.id === current.target.id;

    if (isOk) {
      const nextCombo = combo + 1;
      const speedBonus = Math.round((timeLeftMs / (QUESTION_SECONDS * 1000)) * 15);
      const gained = 20 + speedBonus + Math.min(15, (nextCombo - 1) * 5);
      const nextScore = score + gained;
      setCombo(nextCombo);
      setScore(nextScore);
      setAnswerState({ pickedId: word.id, ok: true });
      playSfx('correct', progress.muted);
      speakText(word.word, { rate: progress.speechRate, muted: progress.muted });

      window.setTimeout(() => {
        if (idx + 1 >= rounds.length) {
          completeRush(nextScore);
        } else {
          setIdx((i) => i + 1);
          setTimeLeftMs(QUESTION_SECONDS * 1000);
          setAnswerState(null);
        }
      }, 650);
    } else {
      const nextHearts = hearts - 1;
      setHearts(nextHearts);
      setCombo(0);
      setAnswerState({ pickedId: word.id, ok: false });
      playSfx('wrong', progress.muted);

      window.setTimeout(() => {
        if (nextHearts <= 0 || idx + 1 >= rounds.length) {
          completeRush(score);
        } else {
          setIdx((i) => i + 1);
          setTimeLeftMs(QUESTION_SECONDS * 1000);
          setAnswerState(null);
        }
      }, 900);
    }
  };

  const handleRestart = () => {
    setRounds(buildRushRounds(10));
    setIdx(0);
    setHearts(3);
    setScore(0);
    setCombo(0);
    setTimeLeftMs(QUESTION_SECONDS * 1000);
    setAnswerState(null);
    setFinished(false);
  };

  const timePct = Math.max(0, Math.min(100, (timeLeftMs / (QUESTION_SECONDS * 1000)) * 100));

  return (
    <div className="space-y-3 sm:space-y-5" data-game-state={finished ? 'game-over' : 'playing'}>
      <div className="storybook-card p-2.5 sm:p-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
            <span>Trò chơi</span>
          </button>
          <div className="min-w-0">
            <h2 className="font-display text-sm sm:text-lg font-bold text-slate-900 truncate">Săn Định Nghĩa Tốc Độ</h2>
            <p className="hidden sm:block text-xs text-slate-500">Đọc định nghĩa Anh–Anh (chuẩn R&W Part 1) và chọn từ thật nhanh</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <div className="flex items-center gap-0.5 sm:gap-1" aria-label={`Còn ${hearts} trái tim`}>
            {Array.from({ length: 3 }).map((_, i) => (
              <Heart
                key={i}
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${i < hearts ? 'text-rose-500 fill-rose-500' : 'text-slate-200'}`}
                aria-hidden="true"
              />
            ))}
          </div>
          {combo >= 2 && (
            <span className="font-mono text-xs font-bold text-orange-600 inline-flex items-center gap-0.5 tabular-nums">
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              ×{combo}
            </span>
          )}
          <span className="font-mono text-xs sm:text-sm font-bold text-violet-700 tabular-nums">{score} đ</span>
        </div>
      </div>

      {finished ? (
        <div className="storybook-card p-6 sm:p-8 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-violet-100 text-violet-600 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" aria-hidden="true" />
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Thợ săn định nghĩa Part 1 cực đỉnh!
          </h3>
          <p className="text-xs sm:text-sm text-slate-600">
            Bạn đạt <strong className="font-mono text-violet-700">{score} điểm</strong>! Phản xạ đọc hiểu định nghĩa Anh–Anh đã nhanh hơn rõ rệt.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold cursor-pointer"
            >
              Chơi ván mới
            </button>
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-sm font-semibold cursor-pointer"
            >
              Chọn game khác
            </button>
          </div>
        </div>
      ) : current ? (
        <div className="storybook-card p-3.5 sm:p-7 max-w-2xl mx-auto space-y-3.5 sm:space-y-5">
          {/* Compact Timer bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] sm:text-xs font-mono text-slate-500 tabular-nums">
              <span>Câu {idx + 1}/{rounds.length}</span>
              <span>{(timeLeftMs / 1000).toFixed(1)}s</span>
            </div>
            <div className="h-2 sm:h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${
                  timePct > 40 ? 'bg-sky-500' : timePct > 20 ? 'bg-amber-500' : 'bg-rose-500'
                }`}
                style={{ width: `${timePct}%` }}
              />
            </div>
          </div>

          <div className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1">
            <p className="text-[11px] sm:text-xs font-semibold text-violet-700">Cambridge Flyers Definition</p>
            <h3 className="font-display text-sm sm:text-xl font-bold text-slate-900 leading-snug">
              “{current.target.definitionEn}”
            </h3>
          </div>

          {/* Compact 2x2 Choices so all 4 fit cleanly on 1 mobile viewport */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {current.choices.map((choice) => {
              const isCorrect = choice.id === current.target.id;
              const isPicked = answerState?.pickedId === choice.id;
              let cls = 'bg-white border-slate-200 text-slate-900 hover:border-sky-400 hover:bg-sky-50/40';
              if (answerState) {
                if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                else if (isPicked) cls = 'bg-rose-50 border-rose-500 text-rose-900';
              }
              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={Boolean(answerState)}
                  onClick={() => handlePick(choice)}
                  className={`p-2.5 sm:p-4 rounded-xl border-2 text-left transition-colors cursor-pointer flex items-center justify-between gap-1.5 sm:gap-3 ${cls}`}
                >
                  <div className="min-w-0">
                    <p className="font-display text-sm sm:text-base font-bold leading-snug break-words">
                      {choice.word}
                    </p>
                    <p className="text-[10px] sm:text-xs font-mono text-slate-500 truncate">{choice.ipa}</p>
                  </div>
                  <span className="text-lg sm:text-2xl shrink-0" aria-hidden="true">
                    {choice.emoji}
                  </span>
                </button>
              );
            })}
          </div>

          {answerState && (
            <div
              className={`p-2.5 sm:p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                answerState.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
              }`}
            >
              {answerState.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {answerState.ok
                  ? `Chính xác! ${current.target.word} = ${current.target.meaningVi}`
                  : `Đáp án đúng là ${current.target.word} (${current.target.meaningVi}).`}
              </span>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
