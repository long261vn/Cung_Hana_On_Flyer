import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Delete,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import type { HanaProgress, VocabWord } from '../../types/flyers';
import {
  ALL_LEVEL_VOCAB_STAGES,
  ALL_LEVEL_VOCAB_WORDS,
} from '../../data/startersMoversVocab';
import { playSfx, speakText } from '../../utils/audio';
import { shuffleArray } from '../../utils/scoring';

interface MiniGameProps {
  progress: HanaProgress;
  onFinish: (score: number, stars: number) => void;
  onBack: () => void;
}

interface MemoryCardItem {
  uid: string;
  pairId: string;
  kind: 'en' | 'vi';
  label: string;
  sublabel?: string;
  emoji?: string;
}

export function MemoryFlipGame({ progress, onFinish, onBack }: MiniGameProps) {
  const [stageId, setStageId] = useState<string>(ALL_LEVEL_VOCAB_STAGES[8]?.id ?? ALL_LEVEL_VOCAB_STAGES[0].id);
  const [pairCount, setPairCount] = useState<6 | 8>(6);
  const [cards, setCards] = useState<MemoryCardItem[]>([]);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [finished, setFinished] = useState(false);

  const buildDeck = (targetStageId: string, count: 6 | 8) => {
    const stage =
      ALL_LEVEL_VOCAB_STAGES.find((s) => s.id === targetStageId) ?? ALL_LEVEL_VOCAB_STAGES[0];
    const picked = shuffleArray(stage.words).slice(0, count);
    const raw: MemoryCardItem[] = [];
    picked.forEach((w) => {
      raw.push({
        uid: `${w.id}-en`,
        pairId: w.id,
        kind: 'en',
        label: w.word,
        sublabel: w.ipa,
      });
      raw.push({
        uid: `${w.id}-vi`,
        pairId: w.id,
        kind: 'vi',
        label: w.meaningVi,
        emoji: w.emoji,
      });
    });
    setCards(shuffleArray(raw));
    setFlippedIds([]);
    setMatchedPairIds([]);
    setMoves(0);
    setIsLocked(false);
    setFinished(false);
  };

  useEffect(() => {
    buildDeck(stageId, pairCount);
  }, [stageId, pairCount]);

  const handleFlip = (card: MemoryCardItem) => {
    if (isLocked || finished) return;
    if (flippedIds.includes(card.uid) || matchedPairIds.includes(card.pairId)) return;

    playSfx('flip', progress.muted);
    if (card.kind === 'en') {
      speakText(card.label, { rate: progress.speechRate, muted: progress.muted });
    }

    const nextFlipped = [...flippedIds, card.uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      setIsLocked(true);
      const first = cards.find((c) => c.uid === nextFlipped[0]);
      const second = cards.find((c) => c.uid === nextFlipped[1]);

      if (first && second && first.pairId === second.pairId) {
        window.setTimeout(() => {
          const nextMatched = [...matchedPairIds, first.pairId];
          setMatchedPairIds(nextMatched);
          setFlippedIds([]);
          setIsLocked(false);
          playSfx('correct', progress.muted);

          if (nextMatched.length === pairCount) {
            const finalMoves = moves + 1;
            const score = Math.max(60, pairCount * 35 - Math.max(0, finalMoves - pairCount) * 8);
            const stars = Math.max(6, Math.round(score / 18));
            setFinished(true);
            playSfx('victory', progress.muted);
            onFinish(score, stars);
          }
        }, 320);
      } else {
        window.setTimeout(() => {
          setFlippedIds([]);
          setIsLocked(false);
          playSfx('wrong', progress.muted);
        }, 760);
      }
    }
  };

  const finalScore = Math.max(60, pairCount * 35 - Math.max(0, moves - pairCount) * 8);

  return (
    <div className="space-y-5" data-game-state={finished ? 'game-over' : 'playing'}>
      {/* Game HUD Header */}
      <div className="storybook-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Kho trò chơi
          </button>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">Lật Thẻ Trí Nhớ</h2>
            <p className="hidden sm:block text-xs text-slate-500">Ghép cặp từ tiếng Anh với nghĩa tiếng Việt tương ứng</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <span className="text-xs font-semibold text-slate-700">
            <span className="font-mono tabular-nums">{matchedPairIds.length}/{pairCount}</span> cặp
          </span>
          <span className="text-xs font-semibold text-slate-700">
            <span className="font-mono tabular-nums">{moves}</span> lượt
          </span>
          <button
            type="button"
            onClick={() => buildDeck(stageId, pairCount)}
            aria-label="Chơi lại"
            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Chơi lại</span>
          </button>
        </div>
      </div>

      {/* Compact Topic & Grid Size Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <select
          id="memory-stage-select"
          aria-label="Chọn chủ đề lật thẻ"
          value={stageId}
          onChange={(e) => setStageId(e.target.value)}
          className="flex-1 min-w-[160px] max-w-full sm:max-w-xs px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 truncate"
        >
          {ALL_LEVEL_VOCAB_STAGES.map((st) => {
            const prefix =
              st.level === 'starters'
                ? '⭐ Starters'
                : st.level === 'movers'
                  ? '🚀 Movers'
                  : '🛡️ Flyers';
            return (
              <option key={st.id} value={st.id}>
                {prefix} · Chặng {st.number}: {st.titleVi}
              </option>
            );
          })}
        </select>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0">
          {([6, 8] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setPairCount(sz)}
              className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                pairCount === sz ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              {sz === 6 ? '6 cặp' : '8 cặp'}
            </button>
          ))}
        </div>
      </div>

      {finished ? (
        <div className="storybook-card p-6 sm:p-8 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" aria-hidden="true" />
          </div>
          <h3 className="font-display text-2xl font-bold text-slate-900">
            Hoàn thành xuất sắc!
          </h3>
          <p className="text-sm text-slate-600">
            Bạn đã ghép đủ {pairCount} cặp từ trong <strong>{moves} lượt lật</strong> và ghi được{' '}
            <strong className="font-mono text-sky-700">{finalScore} điểm</strong>!
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => buildDeck(stageId, pairCount)}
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
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-4">
          {cards.map((card, idx) => {
            const isFlipped = flippedIds.includes(card.uid) || matchedPairIds.includes(card.pairId);
            const isMatched = matchedPairIds.includes(card.pairId);

            return (
              <button
                key={card.uid}
                type="button"
                aria-label={isFlipped ? `Thẻ ${card.label}` : `Lật thẻ số ${idx + 1}`}
                onClick={() => handleFlip(card)}
                className={`min-h-[82px] sm:min-h-[116px] p-2 sm:p-3 rounded-xl sm:rounded-2xl border-2 text-center flex flex-col items-center justify-center gap-0.5 sm:gap-1 transition-all cursor-pointer ${
                  isMatched
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : isFlipped
                      ? 'bg-white border-sky-500 text-slate-900 shadow-sm'
                      : 'bg-sky-50/80 border-sky-200 hover:border-sky-400 text-sky-800'
                }`}
              >
                {isFlipped ? (
                  <>
                    {card.emoji && (
                      <span className="text-2xl leading-none" aria-hidden="true">
                        {card.emoji}
                      </span>
                    )}
                    <span className="font-display text-sm sm:text-base font-bold leading-snug break-words">
                      {card.label}
                    </span>
                    {card.sublabel && (
                      <span className="text-[11px] font-mono text-slate-500">{card.sublabel}</span>
                    )}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 text-sky-500" aria-hidden="true" />
                    <span className="font-mono text-xs font-semibold text-sky-700">#{idx + 1}</span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * GAME 2: SPELLING BEE (ONG THỢ ĐÁNH VẦN)
 * ========================================================================== */

interface LetterTile {
  id: string;
  char: string;
}

type SpellingLevelFilter = 'all' | 'starters' | 'movers' | 'flyers';

function getSpellingWordsForLevel(level: SpellingLevelFilter, count: number): VocabWord[] {
  const source =
    level === 'all'
      ? ALL_LEVEL_VOCAB_WORDS
      : ALL_LEVEL_VOCAB_STAGES.filter((s) => (s.level ?? 'flyers') === level).flatMap((s) => s.words);
  return shuffleArray(
    source.filter((w) => /^[a-z]+$/i.test(w.word) && w.word.length >= 3 && w.word.length <= 10),
  ).slice(0, count);
}

export function SpellingBeeGame({ progress, onFinish, onBack }: MiniGameProps) {
  const ROUND_TOTAL = 8;
  const [levelFilter, setLevelFilter] = useState<SpellingLevelFilter>('all');
  const [words, setWords] = useState<VocabWord[]>(() => getSpellingWordsForLevel('all', ROUND_TOTAL));
  const [roundIdx, setRoundIdx] = useState(0);
  const [tiles, setTiles] = useState<LetterTile[]>([]);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [finished, setFinished] = useState(false);

  const currentWord = words[roundIdx];

  const setupRound = (wordObj: VocabWord) => {
    const letters = wordObj.word
      .toLowerCase()
      .split('')
      .map((char, idx) => ({ id: `${wordObj.id}-${idx}-${char}`, char }));
    setTiles(shuffleArray(letters));
    setPickedIds([]);
    setFeedback('idle');
  };

  useEffect(() => {
    if (currentWord && !finished) {
      setupRound(currentWord);
    }
  }, [currentWord, finished]);

  const builtWord = useMemo(() => {
    const map = new Map(tiles.map((t) => [t.id, t.char]));
    return pickedIds.map((id) => map.get(id) ?? '').join('');
  }, [tiles, pickedIds]);

  const startWithLevel = (nextLevel: SpellingLevelFilter) => {
    setLevelFilter(nextLevel);
    setWords(getSpellingWordsForLevel(nextLevel, ROUND_TOTAL));
    setRoundIdx(0);
    setScore(0);
    setCorrectCount(0);
    setFeedback('idle');
    setFinished(false);
  };

  const handleRestart = () => {
    startWithLevel(levelFilter);
  };

  const handleTilePick = (tileId: string) => {
    if (feedback !== 'idle' || pickedIds.includes(tileId)) return;
    playSfx('click', progress.muted);
    setPickedIds((prev) => [...prev, tileId]);
  };

  const handleBackspace = () => {
    if (feedback !== 'idle' || pickedIds.length === 0) return;
    setPickedIds((prev) => prev.slice(0, -1));
  };

  const handleHint = () => {
    if (!currentWord || feedback !== 'idle') return;
    const target = currentWord.word.toLowerCase();
    // Find first position where picked letter mismatches or is missing
    const nextPos = pickedIds.length;
    if (nextPos >= target.length) return;
    const neededChar = target[nextPos];
    const availableTile = tiles.find((t) => t.char === neededChar && !pickedIds.includes(t.id));
    if (availableTile) {
      playSfx('flip', progress.muted);
      setPickedIds((prev) => [...prev, availableTile.id]);
    }
  };

  const handleCheck = () => {
    if (!currentWord || feedback !== 'idle') return;
    const isOk = builtWord.toLowerCase() === currentWord.word.toLowerCase();
    if (isOk) {
      setFeedback('correct');
      setScore((s) => s + 25);
      setCorrectCount((c) => c + 1);
      playSfx('correct', progress.muted);
      speakText(currentWord.word, { rate: progress.speechRate, muted: progress.muted });
    } else {
      setFeedback('wrong');
      playSfx('wrong', progress.muted);
    }
  };

  const handleNext = () => {
    if (roundIdx + 1 >= words.length) {
      const stars = Math.max(5, Math.round(score / 15));
      setFinished(true);
      playSfx('victory', progress.muted);
      onFinish(score, stars);
    } else {
      setRoundIdx((i) => i + 1);
    }
  };

  const wordLen = currentWord?.word.length ?? 5;
  const slotSizeClass =
    wordLen >= 9
      ? 'w-7 h-9 sm:w-10 sm:h-12 text-sm sm:text-xl rounded-lg sm:rounded-xl'
      : wordLen >= 7
        ? 'w-8 h-10 sm:w-11 sm:h-12 text-base sm:text-xl rounded-lg sm:rounded-xl'
        : 'w-10 h-11 sm:w-12 sm:h-12 text-lg sm:text-xl rounded-xl';
  const tileCols = tiles.length <= 5 ? Math.max(1, tiles.length) : Math.ceil(tiles.length / 2);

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
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-tight">Ong Thợ Đánh Vần</h2>
            <p className="hidden sm:block text-xs text-slate-500">Nghe phát âm và chạm các ô chữ để đánh vần chính xác từ Starters – Flyers</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Chọn cấp độ từ vựng"
            value={levelFilter}
            onChange={(e) => startWithLevel(e.target.value as SpellingLevelFilter)}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <option value="all">3 cấp độ</option>
            <option value="starters">⭐ Starters</option>
            <option value="movers">🚀 Movers</option>
            <option value="flyers">🛡️ Flyers</option>
          </select>
          <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
            {Math.min(roundIdx + 1, ROUND_TOTAL)}/{ROUND_TOTAL}
          </span>
          <span className="text-xs sm:text-sm font-bold text-amber-700">
            <span className="font-mono tabular-nums">{score}</span> đ
          </span>
        </div>
      </div>

      {finished ? (
        <div className="storybook-card p-6 sm:p-8 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" aria-hidden="true" />
          </div>
          <h3 className="font-display text-2xl font-bold text-slate-900">Chú ong đánh vần siêu đẳng!</h3>
          <p className="text-sm text-slate-600">
            Bạn đánh vần đúng <strong>{correctCount}/{ROUND_TOTAL} từ</strong> và ghi được{' '}
            <strong className="font-mono text-amber-700">{score} điểm</strong>!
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
      ) : currentWord ? (
        <div className="storybook-card p-4 sm:p-8 max-w-2xl mx-auto space-y-4 sm:space-y-6">
          <div className="text-center space-y-2 sm:space-y-3">
            <span className="text-4xl sm:text-5xl block leading-none" aria-hidden="true">
              {currentWord.emoji}
            </span>
            <p className="font-display text-lg sm:text-xl font-bold text-slate-900">{currentWord.meaningVi}</p>
            <p className="text-xs sm:text-sm text-slate-600 italic leading-snug">“{currentWord.definitionEn}”</p>
            <button
              type="button"
              onClick={() =>
                speakText(currentWord.word, { rate: progress.speechRate, muted: progress.muted })
              }
              className="px-3.5 sm:px-4 py-1.5 sm:py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              Nghe phát âm ({currentWord.ipa})
            </button>
          </div>

          {/* Single-Line Adaptive Answer Slots (never breaks mid-word on mobile!) */}
          <div
            data-testid="spelling-answer-slots"
            className="flex flex-nowrap items-center justify-center gap-1 sm:gap-2 overflow-x-auto py-1"
          >
            {currentWord.word.split('').map((_, idx) => {
              const char = builtWord[idx] ?? '';
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!char || feedback !== 'idle'}
                  onClick={() => {
                    if (feedback === 'idle' && idx < pickedIds.length) {
                      playSfx('click', progress.muted);
                      setPickedIds((prev) => prev.slice(0, idx));
                    }
                  }}
                  aria-label={char ? `Bỏ chữ ${char} tại ô ${idx + 1}` : `Ô trống ${idx + 1}`}
                  className={`${slotSizeClass} shrink-0 border-2 flex items-center justify-center font-mono font-bold uppercase transition-colors ${
                    feedback === 'correct'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                      : feedback === 'wrong'
                        ? 'bg-rose-50 border-rose-500 text-rose-800'
                        : char
                          ? 'bg-sky-50 border-sky-500 text-slate-900 cursor-pointer hover:bg-sky-100'
                          : 'bg-slate-50 border-dashed border-slate-300 text-slate-400 cursor-default'
                  }`}
                >
                  {char || '_'}
                </button>
              );
            })}
          </div>

          {/* Balanced Symmetric Grid of Scrambled Letter Tiles */}
          <div className="flex justify-center">
            <div
              data-testid="spelling-letter-tiles"
              className="grid gap-2 sm:gap-2.5 justify-items-center"
              style={{
                gridTemplateColumns: `repeat(${tileCols}, minmax(40px, 48px))`,
              }}
            >
              {tiles.map((t) => {
                const used = pickedIds.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    disabled={used || feedback !== 'idle'}
                    onClick={() => handleTilePick(t.id)}
                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl border-2 font-mono text-base sm:text-lg font-bold uppercase transition-all cursor-pointer ${
                      used
                        ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-default'
                        : 'bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100 hover:border-amber-500'
                    }`}
                  >
                    {t.char}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Feedback & Actions */}
          {feedback !== 'idle' && (
            <div
              className={`p-3.5 sm:p-4 rounded-xl text-xs sm:text-sm flex flex-wrap items-center justify-between gap-3 ${
                feedback === 'correct'
                  ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                  : 'bg-rose-50 text-rose-900 border border-rose-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>
                  {feedback === 'correct'
                    ? `Chính xác! "${currentWord.word}" (+25 điểm)`
                    : `Đáp án đúng là: "${currentWord.word}" — Cố lên ở từ tiếp theo nhé!`}
                </span>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer shrink-0"
              >
                {roundIdx + 1 >= words.length ? 'Xem kết quả' : 'Từ tiếp theo'}
              </button>
            </div>
          )}

          {feedback === 'idle' && (
            <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleBackspace}
                disabled={pickedIds.length === 0}
                className="px-2.5 sm:px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-slate-700 inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Delete className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                <span>Xóa</span>
              </button>
              <button
                type="button"
                onClick={handleHint}
                className="px-2.5 sm:px-3.5 py-2.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-800 inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                <span>Gợi ý</span>
              </button>
              <button
                type="button"
                onClick={handleCheck}
                disabled={pickedIds.length < currentWord.word.length}
                className="px-3 sm:px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
              >
                Kiểm tra
              </button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
