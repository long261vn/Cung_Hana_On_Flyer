import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Compass,
  Flame,
  Heart,
  Lightbulb,
  Rocket,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import type { CambridgeLevel, HanaProgress, VocabWord } from '../../types/flyers';
import { ALL_LEVEL_VOCAB_STAGES, ALL_LEVEL_VOCAB_WORDS } from '../../data/startersMoversVocab';
import { playSfx, speakText } from '../../utils/audio';
import { shuffleArray } from '../../utils/scoring';

interface MiniGameProps {
  progress: HanaProgress;
  onFinish: (score: number, stars: number) => void;
  onBack: () => void;
}

type LevelFilter = 'all' | CambridgeLevel;

function getWordsByLevel(level: LevelFilter): VocabWord[] {
  if (level === 'all') return ALL_LEVEL_VOCAB_WORDS;
  return ALL_LEVEL_VOCAB_STAGES.filter((s) => (s.level ?? 'flyers') === level).flatMap(
    (s) => s.words,
  );
}

/* ============================================================================
 * GAME 7: WORD SEARCH TREASURE HUNT (THỢ LẶN TÌM TỪ ẨN — 9x9 GRID)
 * ========================================================================== */

const GRID_SIZE = 9;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

interface PlacedWord {
  wordObj: VocabWord;
  cleanWord: string;
  cells: { r: number; c: number }[];
}

interface WordSearchBoard {
  grid: string[][];
  placed: PlacedWord[];
}

function buildWordSearchBoard(level: LevelFilter): WordSearchBoard {
  const pool = shuffleArray(
    getWordsByLevel(level).filter((w) => /^[a-z]+$/i.test(w.word) && w.word.length >= 4 && w.word.length <= 8),
  );

  const grid: string[][] = Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => ''),
  );
  const placed: PlacedWord[] = [];

  for (const wordObj of pool) {
    if (placed.length >= 6) break;
    const cleanWord = wordObj.word.toUpperCase();
    let didPlace = false;

    for (let attempt = 0; attempt < 40 && !didPlace; attempt += 1) {
      const horizontal = Math.random() < 0.55;
      const maxR = horizontal ? GRID_SIZE : GRID_SIZE - cleanWord.length + 1;
      const maxC = horizontal ? GRID_SIZE - cleanWord.length + 1 : GRID_SIZE;
      const startR = Math.floor(Math.random() * maxR);
      const startC = Math.floor(Math.random() * maxC);

      let canFit = true;
      const cells: { r: number; c: number }[] = [];
      for (let i = 0; i < cleanWord.length; i += 1) {
        const r = horizontal ? startR : startR + i;
        const c = horizontal ? startC + i : startC;
        const existing = grid[r][c];
        if (existing !== '' && existing !== cleanWord[i]) {
          canFit = false;
          break;
        }
        cells.push({ r, c });
      }

      if (canFit) {
        cells.forEach(({ r, c }, idx) => {
          grid[r][c] = cleanWord[idx];
        });
        placed.push({ wordObj, cleanWord, cells });
        didPlace = true;
      }
    }
  }

  for (let r = 0; r < GRID_SIZE; r += 1) {
    for (let c = 0; c < GRID_SIZE; c += 1) {
      if (!grid[r][c]) {
        grid[r][c] = LETTERS[Math.floor(Math.random() * LETTERS.length)];
      }
    }
  }

  return { grid, placed };
}

export function WordSearchTreasureGame({ progress, onFinish, onBack }: MiniGameProps) {
  const [level, setLevel] = useState<LevelFilter>('all');
  const [board, setBoard] = useState<WordSearchBoard>(() => buildWordSearchBoard('all'));
  const [selectedCells, setSelectedCells] = useState<{ r: number; c: number }[]>([]);
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [hintCellKey, setHintCellKey] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>('Vuốt ngón tay liền mạch (hoặc chạm từng chữ) theo hàng ngang/cột dọc để săn từ!');
  const [finished, setFinished] = useState(false);

  const isDraggingRef = useRef(false);
  const dragStartRef = useRef<{ r: number; c: number } | null>(null);
  const dragMovedRef = useRef(false);
  const selectedCellsRef = useRef<{ r: number; c: number }[]>([]);

  const updateSelection = (cells: { r: number; c: number }[]) => {
    selectedCellsRef.current = cells;
    setSelectedCells(cells);
  };

  const resetGame = (nextLevel: LevelFilter = level) => {
    isDraggingRef.current = false;
    dragStartRef.current = null;
    dragMovedRef.current = false;
    setLevel(nextLevel);
    setBoard(buildWordSearchBoard(nextLevel));
    updateSelection([]);
    setFoundIds([]);
    setHintCellKey(null);
    setStatusMsg('Vuốt ngón tay liền mạch (hoặc chạm từng chữ) theo hàng ngang/cột dọc để săn từ!');
    setFinished(false);
  };

  const foundCellSet = useMemo(() => {
    const set = new Set<string>();
    board.placed.forEach((p) => {
      if (foundIds.includes(p.wordObj.id)) {
        p.cells.forEach((cell) => set.add(`${cell.r}-${cell.c}`));
      }
    });
    return set;
  }, [board.placed, foundIds]);

  const tryMatchCells = (cells: { r: number; c: number }[]): boolean => {
    const formed = cells.map((cell) => board.grid[cell.r][cell.c]).join('');
    const matched = board.placed.find(
      (p) => !foundIds.includes(p.wordObj.id) && p.cleanWord === formed,
    );
    if (!matched) return false;

    const nextFound = [...foundIds, matched.wordObj.id];
    setFoundIds(nextFound);
    updateSelection([]);
    setHintCellKey(null);
    playSfx('correct', progress.muted);
    speakText(matched.wordObj.word, { rate: progress.speechRate, muted: progress.muted });
    setStatusMsg(
      `Tìm thấy kho báu "${matched.wordObj.word}" (${matched.wordObj.meaningVi})! +30 điểm`,
    );

    if (nextFound.length === board.placed.length) {
      const finalScore = board.placed.length * 30;
      setFinished(true);
      playSfx('victory', progress.muted);
      onFinish(finalScore, 14);
    }
    return true;
  };

  const handleCellTap = (r: number, c: number) => {
    if (finished) return;
    const current = selectedCellsRef.current;
    const alreadyIdx = current.findIndex((cell) => cell.r === r && cell.c === c);

    let nextSelected: { r: number; c: number }[];
    if (alreadyIdx !== -1) {
      nextSelected = current.slice(0, alreadyIdx);
    } else if (current.length === 0) {
      nextSelected = [{ r, c }];
    } else {
      const first = current[0];
      const last = current[current.length - 1];
      const isNextRight = r === first.r && c === last.c + 1 && (current.length === 1 || last.r === first.r);
      const isNextDown = c === first.c && r === last.r + 1 && (current.length === 1 || last.c === first.c);
      if (isNextRight || isNextDown) {
        nextSelected = [...current, { r, c }];
      } else {
        nextSelected = [{ r, c }];
      }
    }

    playSfx('click', progress.muted);
    updateSelection(nextSelected);
    tryMatchCells(nextSelected);
  };

  const handleCellPointerDown = (r: number, c: number, e: React.PointerEvent) => {
    if (finished) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDraggingRef.current = true;
    dragStartRef.current = { r, c };
    dragMovedRef.current = false;
  };

  const handleGridPointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current || !dragStartRef.current || finished) return;
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-cell-r]') as HTMLElement | null;
    if (!target) return;
    const r = Number(target.dataset.cellR);
    const c = Number(target.dataset.cellC);
    if (Number.isNaN(r) || Number.isNaN(c)) return;

    const start = dragStartRef.current;
    if (r === start.r && c === start.c) {
      if (dragMovedRef.current) {
        updateSelection([start]);
      }
      return;
    }

    const dr = r - start.r;
    const dc = c - start.c;
    const path: { r: number; c: number }[] = [];

    if (Math.abs(dc) >= Math.abs(dr)) {
      const step = dc >= 0 ? 1 : -1;
      for (let col = start.c; step > 0 ? col <= c : col >= c; col += step) {
        path.push({ r: start.r, c: col });
      }
    } else {
      const step = dr >= 0 ? 1 : -1;
      for (let row = start.r; step > 0 ? row <= r : row >= r; row += step) {
        path.push({ r: row, c: start.c });
      }
    }

    if (path.length > 1) {
      dragMovedRef.current = true;
      const prev = selectedCellsRef.current;
      const changed =
        prev.length !== path.length ||
        prev[prev.length - 1]?.r !== path[path.length - 1]?.r ||
        prev[prev.length - 1]?.c !== path[path.length - 1]?.c;
      if (changed) {
        updateSelection(path);
        tryMatchCells(path);
      }
    }
  };

  const handleGridPointerEnd = () => {
    if (!isDraggingRef.current) return;
    const start = dragStartRef.current;
    const wasDrag = dragMovedRef.current;
    isDraggingRef.current = false;
    dragStartRef.current = null;
    dragMovedRef.current = false;

    if (wasDrag) {
      const matched = tryMatchCells(selectedCellsRef.current);
      if (!matched) {
        updateSelection([]);
      }
    } else if (start) {
      handleCellTap(start.r, start.c);
    }
  };

  const handleHint = () => {
    const remaining = board.placed.find((p) => !foundIds.includes(p.wordObj.id));
    if (!remaining) return;
    const firstCell = remaining.cells[0];
    setHintCellKey(`${firstCell.r}-${firstCell.c}`);
    updateSelection([firstCell]);
    playSfx('flip', progress.muted);
    setStatusMsg(`Gợi ý: Từ "${remaining.wordObj.meaningVi}" bắt đầu tại ô sáng vàng!`);
  };

  const score = foundIds.length * 30;

  return (
    <div className="space-y-3 sm:space-y-5" data-game-state={finished ? 'game-over' : 'playing'}>
      <div className="storybook-card p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Trò chơi</span>
          </button>
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-tight">Thợ Lặn Tìm Từ Ẩn</h2>
            <p className="hidden sm:block text-sm text-slate-500">Săn 6 từ vựng tiếng Anh ẩn trong bảng chữ cái đại dương</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <span className="text-sm font-semibold text-slate-700">
            <span className="font-mono font-bold text-sky-700 tabular-nums">{foundIds.length}/{board.placed.length}</span> từ
          </span>
          <span className="text-sm font-bold text-amber-700">
            <span className="font-mono tabular-nums">{score}</span> đ
          </span>
          <button
            type="button"
            onClick={() => resetGame(level)}
            aria-label="Tạo bảng mới"
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-sm font-semibold text-slate-800 inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Bảng mới</span>
          </button>
        </div>
      </div>

      {/* Compact Level Filter & Hint Row */}
      <div className="flex items-center justify-between gap-2">
        <select
          aria-label="Chọn cấp độ tìm từ"
          value={level}
          onChange={(e) => resetGame(e.target.value as LevelFilter)}
          className="sm:hidden min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-white text-base font-bold text-slate-700 cursor-pointer"
        >
          <option value="all">Tất cả 3 cấp</option>
          <option value="starters">⭐ Starters</option>
          <option value="movers">🚀 Movers</option>
          <option value="flyers">🛡️ Flyers</option>
        </select>

        <div className="hidden sm:flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
          {(
            [
              { id: 'all', label: 'Tất cả 3 cấp' },
              { id: 'starters', label: '⭐ Starters' },
              { id: 'movers', label: '🚀 Movers' },
              { id: 'flyers', label: '🛡️ Flyers' },
            ] as const
          ).map((lv) => (
            <button
              key={lv.id}
              type="button"
              onClick={() => resetGame(lv.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-sm font-semibold cursor-pointer ${
                level === lv.id ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              {lv.label}
            </button>
          ))}
        </div>

        {!finished && (
          <button
            type="button"
            onClick={handleHint}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-sm font-bold text-amber-900 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Lightbulb className="w-4 h-4" aria-hidden="true" />
            <span>Gợi ý chữ đầu</span>
          </button>
        )}
      </div>

      {finished ? (
        <div className="storybook-card p-8 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" aria-hidden="true" />
          </div>
          <h3 className="font-display text-2xl font-bold text-slate-900">
            Bạn đã tìm trọn kho báu đại dương!
          </h3>
          <p className="text-sm text-slate-600">
            Cả {board.placed.length} từ vựng ẩn đều đã lộ diện — ghi trọn{' '}
            <strong className="font-mono text-amber-700 tabular-nums">{score}</strong> điểm!
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => resetGame(level)}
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
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
          {/* 9x9 Interactive Ocean Letter Grid */}
          <div className="lg:col-span-7 storybook-card p-3 sm:p-5 bg-gradient-to-b from-sky-50/70 to-white space-y-2.5 sm:space-y-3">
            <p className="text-sm font-semibold text-sky-800 flex items-center gap-1.5 leading-snug">
              <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{statusMsg}</span>
            </p>
            <div
              onPointerMove={handleGridPointerMove}
              onPointerUp={handleGridPointerEnd}
              onPointerCancel={handleGridPointerEnd}
              className="grid grid-cols-9 gap-1 sm:gap-1.5 max-w-[440px] mx-auto touch-none select-none"
            >
              {board.grid.map((row, r) =>
                row.map((letter, c) => {
                  const key = `${r}-${c}`;
                  const isSelected = selectedCells.some((cell) => cell.r === r && cell.c === c);
                  const isFound = foundCellSet.has(key);
                  const isHint = hintCellKey === key;

                  return (
                    <button
                      key={key}
                      type="button"
                      data-cell-r={r}
                      data-cell-c={c}
                      onPointerDown={(e) => handleCellPointerDown(r, c, e)}
                      aria-label={`Ô hàng ${r + 1} cột ${c + 1} chữ ${letter}`}
                      className={`aspect-square rounded-md sm:rounded-lg border sm:border-2 font-mono text-sm sm:text-base font-bold transition-all cursor-pointer flex items-center justify-center touch-none select-none ${
                        isSelected
                          ? 'bg-sky-600 border-sky-700 text-white scale-105'
                          : isFound
                            ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                            : isHint
                              ? 'bg-amber-200 border-amber-500 text-amber-950'
                              : 'bg-white border-sky-200 text-slate-800 hover:border-sky-400 hover:bg-sky-50'
                      }`}
                    >
                      {letter}
                    </button>
                  );
                }),
              )}
            </div>
          </div>

          {/* Clue List */}
          <div className="lg:col-span-5 storybook-card p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-slate-900">
              Danh sách 6 từ cần tìm
            </h3>
            <div className="space-y-2">
              {board.placed.map((item) => {
                const isFound = foundIds.includes(item.wordObj.id);
                return (
                  <div
                    key={item.wordObj.id}
                    className={`p-3 rounded-xl border-2 flex items-center justify-between gap-2 ${
                      isFound
                        ? 'bg-emerald-50 border-emerald-300'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-2xl shrink-0" aria-hidden="true">
                        {item.wordObj.emoji}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`font-display text-base font-bold ${
                            isFound ? 'text-emerald-900 line-through' : 'text-slate-900'
                          }`}
                        >
                          {item.wordObj.word}
                        </p>
                        <p className="text-sm text-slate-600 truncate">{item.wordObj.meaningVi}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`Nghe phát âm từ ${item.wordObj.word}`}
                        onClick={() =>
                          speakText(item.wordObj.word, {
                            rate: progress.speechRate,
                            muted: progress.muted,
                          })
                        }
                        className="min-h-[40px] min-w-[40px] p-2 rounded-xl bg-white border border-slate-200 text-sky-700 hover:bg-sky-50 flex items-center justify-center cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                      {isFound && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * GAME 8: VOCAB ROCKET SPACE RACE (TÊN LỬA TỪ VỰNG VŨ TRỤ)
 * ========================================================================== */

interface RocketRound {
  target: VocabWord;
  choices: VocabWord[];
}

function buildRocketRounds(level: LevelFilter, total = 10): RocketRound[] {
  const pool = getWordsByLevel(level);
  const picked = shuffleArray(pool).slice(0, total);
  return picked.map((target) => {
    const others = shuffleArray(pool.filter((w) => w.id !== target.id)).slice(0, 3);
    return {
      target,
      choices: shuffleArray([target, ...others]),
    };
  });
}

export function VocabRocketRaceGame({ progress, onFinish, onBack }: MiniGameProps) {
  const TOTAL_PLANETS = 10;
  const [level, setLevel] = useState<LevelFilter>('all');
  const [rounds, setRounds] = useState<RocketRound[]>(() => buildRocketRounds('all', TOTAL_PLANETS));
  const [idx, setIdx] = useState(0);
  const [altitude, setAltitude] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [feedback, setFeedback] = useState<{ pickedId: string; ok: boolean } | null>(null);
  const [finished, setFinished] = useState(false);

  const current = rounds[idx];

  const resetRace = (nextLevel: LevelFilter = level) => {
    setLevel(nextLevel);
    setRounds(buildRocketRounds(nextLevel, TOTAL_PLANETS));
    setIdx(0);
    setAltitude(0);
    setHearts(3);
    setScore(0);
    setCombo(0);
    setFeedback(null);
    setFinished(false);
  };

  useEffect(() => {
    if (current && !finished) {
      speakText(current.target.word, { rate: progress.speechRate, muted: progress.muted });
    }
  }, [idx, finished, level]);

  const finishRace = (finalScore: number) => {
    setFinished(true);
    playSfx('victory', progress.muted);
    onFinish(finalScore, Math.max(5, Math.round(finalScore / 20)));
  };

  const handleChoose = (word: VocabWord) => {
    if (!current || feedback || finished) return;
    const isOk = word.id === current.target.id;

    if (isOk) {
      const nextCombo = combo + 1;
      const gained = 25 + Math.min(20, (nextCombo - 1) * 5);
      const nextScore = score + gained;
      setCombo(nextCombo);
      setScore(nextScore);
      setAltitude((a) => Math.min(TOTAL_PLANETS, a + 1));
      setFeedback({ pickedId: word.id, ok: true });
      playSfx('pop', progress.muted);

      window.setTimeout(() => {
        if (idx + 1 >= rounds.length) {
          finishRace(nextScore);
        } else {
          setIdx((i) => i + 1);
          setFeedback(null);
        }
      }, 650);
    } else {
      const nextHearts = hearts - 1;
      setHearts(nextHearts);
      setCombo(0);
      setFeedback({ pickedId: word.id, ok: false });
      playSfx('wrong', progress.muted);

      window.setTimeout(() => {
        if (nextHearts <= 0 || idx + 1 >= rounds.length) {
          finishRace(score);
        } else {
          setIdx((i) => i + 1);
          setFeedback(null);
        }
      }, 900);
    }
  };

  const rocketPct = Math.round((altitude / TOTAL_PLANETS) * 100);

  return (
    <div className="space-y-3 sm:space-y-5" data-game-state={finished ? 'game-over' : 'playing'}>
      <div className="storybook-card p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Trò chơi</span>
          </button>
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-tight">Tên Lửa Từ Vựng</h2>
            <p className="hidden sm:block text-sm text-slate-500">Nghe phát âm & xem tranh gợi ý để nạp nhiên liệu đưa tên lửa của bạn bay tới Hành tinh Khiên Vàng</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-0.5 sm:gap-1" aria-label={`Còn ${hearts} trái tim`}>
            {Array.from({ length: 3 }).map((_, i) => (
              <Heart
                key={i}
                className={`w-4 h-4 ${i < hearts ? 'text-rose-500 fill-rose-500' : 'text-slate-200'}`}
                aria-hidden="true"
              />
            ))}
          </div>
          {combo >= 2 && (
            <span className="text-sm font-bold text-orange-600 inline-flex items-center gap-0.5">
              <Flame className="w-4 h-4" aria-hidden="true" />
              <span className="font-mono tabular-nums">×{combo}</span>
            </span>
          )}
          <span className="text-sm font-bold text-indigo-700">
            <span className="font-mono tabular-nums">{score}</span> đ
          </span>
        </div>
      </div>

      {/* Compact Level Switcher */}
      <div className="flex items-center justify-between gap-2">
        <select
          aria-label="Chọn cấp độ tên lửa"
          value={level}
          onChange={(e) => resetRace(e.target.value as LevelFilter)}
          className="sm:hidden min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-white text-base font-bold text-slate-700 cursor-pointer"
        >
          <option value="all">Tất cả 3 cấp</option>
          <option value="starters">⭐ Starters</option>
          <option value="movers">🚀 Movers</option>
          <option value="flyers">🛡️ Flyers</option>
        </select>

        <div className="hidden sm:flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
          {(
            [
              { id: 'all', label: 'Tất cả 3 cấp' },
              { id: 'starters', label: '⭐ Starters' },
              { id: 'movers', label: '🚀 Movers' },
              { id: 'flyers', label: '🛡️ Flyers' },
            ] as const
          ).map((lv) => (
            <button
              key={lv.id}
              type="button"
              onClick={() => resetRace(lv.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-sm font-semibold cursor-pointer ${
                level === lv.id ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              {lv.label}
            </button>
          ))}
        </div>

        <span className="sm:hidden text-sm font-bold text-indigo-700">
          Trạm <span className="font-mono tabular-nums">{idx + 1}/{TOTAL_PLANETS}</span>
        </span>
      </div>

      {finished ? (
        <div className="storybook-card p-6 sm:p-8 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
            <Rocket className="w-7 h-7" aria-hidden="true" />
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            {altitude >= 8
              ? 'Tên lửa của bạn đã hạ cánh trên Hành tinh Khiên Vàng!'
              : 'Chuyến bay rất tuyệt — Lần sau bay cao hơn nhé!'}
          </h3>
          <p className="text-sm text-slate-600">
            Độ cao đạt được: <strong>{altitude}/{TOTAL_PLANETS} trạm</strong> · Tổng điểm:{' '}
            <strong className="font-mono text-indigo-700 tabular-nums">{score}</strong> điểm!
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => resetRace(level)}
              className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold cursor-pointer"
            >
              Phóng tên lửa lại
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-5 items-stretch">
          {/* Mobile Compact Horizontal Flight Track (<= 72px tall so entire game fits in 1 screen!) */}
          <div className="lg:hidden rounded-2xl border-2 border-indigo-200 bg-gradient-to-r from-indigo-950 via-indigo-900 to-sky-800 px-3.5 py-2.5 text-white space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-sky-200">
              <span>Đường bay tới Hành tinh Khiên Vàng 🪐</span>
              <span className="font-mono tabular-nums text-amber-300">
                {altitude}/{TOTAL_PLANETS} ({rocketPct}%)
              </span>
            </div>
            <div className="relative h-5 flex items-center">
              <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-sky-300 rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(8, rocketPct)}%` }}
                />
              </div>
              <span
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 text-xl transition-all duration-500"
                style={{ left: `${Math.min(94, Math.max(8, rocketPct))}%` }}
                aria-hidden="true"
              >
                🚀
              </span>
            </div>
          </div>

          {/* Desktop Vertical Rocket Progress Tower */}
          <div className="hidden lg:flex lg:col-span-4 rounded-2xl border-2 border-indigo-200 bg-gradient-to-b from-indigo-950 via-indigo-900 to-sky-800 p-5 text-white flex-col justify-between min-h-[300px] relative overflow-hidden">
            <div className="flex items-center justify-between text-xs font-semibold text-sky-200 relative z-10">
              <span>Hành tinh Khiên Vàng</span>
              <span className="font-mono tabular-nums">{rocketPct}%</span>
            </div>

            <div className="relative flex-1 my-4 flex items-center justify-center">
              <div className="w-2 h-full bg-white/15 rounded-full relative">
                <div
                  className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-amber-400 to-sky-300 rounded-full transition-all duration-500"
                  style={{ height: `${Math.max(8, rocketPct)}%` }}
                />
              </div>
              <div
                className="absolute left-1/2 -translate-x-1/2 transition-all duration-500 flex flex-col items-center"
                style={{ bottom: `calc(${Math.min(82, Math.max(4, rocketPct - 8))}%)` }}
              >
                <span className="text-4xl drop-shadow-md" aria-hidden="true">🚀</span>
                <span className="text-xs font-bold bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full mt-1">
                  Trạm {altitude}/{TOTAL_PLANETS}
                </span>
              </div>
            </div>

            <p className="text-sm text-sky-100 text-center relative z-10 flex items-center justify-center gap-1">
              <Sparkles className="w-4 h-4 text-amber-300" aria-hidden="true" />
              <span>Trả lời đúng để bật động cơ tăng tốc!</span>
            </p>
          </div>

          {/* Question Console */}
          <div className="lg:col-span-8 storybook-card p-4 sm:p-6 space-y-4 sm:space-y-5 flex flex-col justify-between">
            <div className="text-center space-y-2 sm:space-y-3">
              <p className="hidden sm:block text-sm font-semibold text-indigo-700">
                Trạm {idx + 1}/{TOTAL_PLANETS} · Nghe phát âm và chọn từ đúng
              </p>
              <div className="inline-flex items-center justify-center w-14 h-14 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl bg-amber-50 border-2 border-amber-200 text-3xl sm:text-5xl mx-auto">
                <span aria-hidden="true">{current.target.emoji}</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                {current.target.meaningVi}
              </h3>
              <button
                type="button"
                onClick={() =>
                  speakText(current.target.word, {
                    rate: progress.speechRate,
                    muted: progress.muted,
                  })
                }
                className="min-h-[42px] px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                <span>Nghe phát âm</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {current.choices.map((ch) => {
                const isCorrect = ch.id === current.target.id;
                const isPicked = feedback?.pickedId === ch.id;
                let cls = 'bg-white border-slate-200 text-slate-900 hover:border-indigo-400 hover:bg-indigo-50/40';
                if (feedback) {
                  if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                  else if (isPicked) cls = 'bg-rose-50 border-rose-500 text-rose-900';
                }
                return (
                  <button
                    key={ch.id}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => handleChoose(ch)}
                    className={`min-h-[58px] p-3.5 sm:p-4 rounded-xl border-2 text-left transition-colors cursor-pointer ${cls}`}
                  >
                    <p className="font-display text-base sm:text-lg font-bold leading-snug break-words">{ch.word}</p>
                    <p className="text-sm font-mono text-slate-500 truncate">{ch.ipa}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
