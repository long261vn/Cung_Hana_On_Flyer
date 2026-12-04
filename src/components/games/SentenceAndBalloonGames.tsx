import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
} from 'lucide-react';
import type { HanaProgress } from '../../types/flyers';
import { BALLOON_POP_QUESTIONS, SENTENCE_BUILDER_ITEMS } from '../../data/grammar';
import { playSfx, speakText } from '../../utils/audio';
import { shuffleArray } from '../../utils/scoring';

interface MiniGameProps {
  progress: HanaProgress;
  onFinish: (score: number, stars: number) => void;
  onBack: () => void;
}

/* ============================================================================
 * GAME 3: SENTENCE BUILDER (XẾP CÂU SIÊU TỐC)
 * ========================================================================== */

interface WordBlock {
  id: string;
  word: string;
}

export function SentenceBuilderGame({ progress, onFinish, onBack }: MiniGameProps) {
  const [items, setItems] = useState(() => shuffleArray(SENTENCE_BUILDER_ITEMS).slice(0, 7));
  const [idx, setIdx] = useState(0);
  const [blocks, setBlocks] = useState<WordBlock[]>([]);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [finished, setFinished] = useState(false);

  const current = items[idx];

  useEffect(() => {
    if (!current || finished) return;
    const nextBlocks = current.correctWords.map((word, i) => ({
      id: `${current.id}-${i}-${word}`,
      word,
    }));
    setBlocks(shuffleArray(nextBlocks));
    setPickedIds([]);
    setStatus('idle');
  }, [current, finished]);

  const handleRestart = () => {
    setItems(shuffleArray(SENTENCE_BUILDER_ITEMS).slice(0, 7));
    setIdx(0);
    setScore(0);
    setCorrectCount(0);
    setStatus('idle');
    setFinished(false);
  };

  const toggleBlock = (id: string) => {
    if (status !== 'idle') return;
    playSfx('click', progress.muted);
    if (pickedIds.includes(id)) {
      setPickedIds((prev) => prev.filter((x) => x !== id));
    } else {
      setPickedIds((prev) => [...prev, id]);
    }
  };

  const handleCheck = () => {
    if (!current || status !== 'idle') return;
    const map = new Map(blocks.map((b) => [b.id, b.word]));
    const built = pickedIds.map((id) => map.get(id) ?? '').join(' ');
    const expected = current.correctWords.join(' ');
    if (built === expected) {
      setStatus('correct');
      setScore((s) => s + 30);
      setCorrectCount((c) => c + 1);
      playSfx('correct', progress.muted);
      speakText(expected, { rate: progress.speechRate, muted: progress.muted });
    } else {
      setStatus('wrong');
      playSfx('wrong', progress.muted);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= items.length) {
      const stars = Math.max(5, Math.round(score / 18));
      setFinished(true);
      playSfx('victory', progress.muted);
      onFinish(score, stars);
    } else {
      setIdx((prev) => prev + 1);
    }
  };

  const blockMap = new Map(blocks.map((b) => [b.id, b.word]));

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
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-tight">Xếp Câu Siêu Tốc</h2>
            <p className="hidden sm:block text-sm text-slate-500">Ghép các khối từ thành câu tiếng Anh chuẩn ngữ pháp Flyers</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-4">
          <span className="font-mono text-sm font-semibold text-slate-700 tabular-nums">
            {Math.min(idx + 1, items.length)}/{items.length}
          </span>
          <span className="text-sm font-bold text-emerald-700">
            <span className="font-mono tabular-nums">{score}</span> đ
          </span>
        </div>
      </div>

      {finished ? (
        <div className="storybook-card p-6 sm:p-8 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" aria-hidden="true" />
          </div>
          <h3 className="font-display text-2xl font-bold text-slate-900">Kỹ sư xếp câu cừ khôi!</h3>
          <p className="text-sm text-slate-600">
            Bạn ghép đúng <strong>{correctCount}/{items.length} câu ngữ pháp</strong> và ghi được{' '}
            <strong className="font-mono text-emerald-700">{score} điểm</strong>!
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
        <div className="storybook-card p-4 sm:p-8 max-w-3xl mx-auto space-y-4 sm:space-y-6">
          <div className="space-y-1">
            <p className="text-sm font-bold text-sky-700">Chủ điểm: {current.grammarTopicVi}</p>
            <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 leading-snug">
              “{current.meaningVi}”
            </h3>
          </div>

          {/* Sentence Construction Tray */}
          <div
            className={`min-h-[76px] p-3 sm:p-4 rounded-2xl border-2 flex flex-wrap items-center justify-center sm:justify-start gap-2 ${
              status === 'correct'
                ? 'bg-emerald-50 border-emerald-500'
                : status === 'wrong'
                  ? 'bg-rose-50 border-rose-500'
                  : 'bg-slate-50 border-dashed border-slate-300'
            }`}
          >
            {pickedIds.length === 0 ? (
              <span className="text-sm text-slate-500 text-center">
                Chạm vào từng khối từ bên dưới để xếp thành câu hoàn chỉnh...
              </span>
            ) : (
              pickedIds.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => toggleBlock(id)}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white border-2 border-sky-400 text-slate-900 font-bold text-sm sm:text-base shadow-xs hover:bg-sky-50 cursor-pointer"
                >
                  {blockMap.get(id)}
                </button>
              ))
            )}
          </div>

          {/* Balanced Word Bank */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-2.5">
            {blocks.map((b) => {
              const isPicked = pickedIds.includes(b.id);
              return (
                <button
                  key={b.id}
                  type="button"
                  disabled={isPicked || status !== 'idle'}
                  onClick={() => toggleBlock(b.id)}
                  className={`min-h-[42px] px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl border-2 text-sm sm:text-base font-bold transition-all cursor-pointer ${
                    isPicked
                      ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-default'
                      : 'bg-white border-slate-300 text-slate-800 hover:border-sky-500 hover:text-sky-700'
                  }`}
                >
                  {b.word}
                </button>
              );
            })}
          </div>

          {status !== 'idle' ? (
            <div
              className={`p-4 rounded-xl flex flex-wrap items-center justify-between gap-3 text-sm ${
                status === 'correct'
                  ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                  : 'bg-rose-50 text-rose-900 border border-rose-200'
              }`}
            >
              <div className="space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {status === 'correct' ? 'Tuyệt vời! Câu đúng ngữ pháp 100%.' : 'Chưa đúng trật tự rồi!'}
                </p>
                <p className="text-sm">
                  Câu chuẩn: <strong>{current.correctWords.join(' ')}</strong>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    speakText(current.correctWords.join(' '), {
                      rate: progress.speechRate,
                      muted: progress.muted,
                    })
                  }
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  Nghe câu
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold cursor-pointer"
                >
                  {idx + 1 >= items.length ? 'Xem kết quả' : 'Câu tiếp theo'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPickedIds([])}
                disabled={pickedIds.length === 0}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Xếp lại từ đầu
              </button>
              <button
                type="button"
                onClick={handleCheck}
                disabled={pickedIds.length < blocks.length}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white text-sm font-bold cursor-pointer"
              >
                Kiểm tra câu
              </button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

/* ============================================================================
 * GAME 4: BALLOON POP GRAMMAR (BẮN BÓNG BAY NGỮ PHÁP)
 * ========================================================================== */

const BALLOON_COLORS = [
  { fill: '#0284C7', stroke: '#0369A1', bgClass: 'bg-sky-600 hover:bg-sky-700 border-sky-700' },
  { fill: '#D97706', stroke: '#B45309', bgClass: 'bg-amber-600 hover:bg-amber-700 border-amber-700' },
  { fill: '#059669', stroke: '#047857', bgClass: 'bg-emerald-600 hover:bg-emerald-700 border-emerald-700' },
  { fill: '#E11D48', stroke: '#BE123C', bgClass: 'bg-rose-600 hover:bg-rose-700 border-rose-700' },
];

export function BalloonPopGame({ progress, onFinish, onBack }: MiniGameProps) {
  const [questions, setQuestions] = useState(() => shuffleArray(BALLOON_POP_QUESTIONS).slice(0, 10));
  const [qIdx, setQIdx] = useState(0);
  const [options, setOptions] = useState<string[]>([]);
  const [hearts, setHearts] = useState(3);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const [roundFeedback, setRoundFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Ref-based smooth balloon float animation (zero 60Hz React setState!)
  const balloonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const yPositionsRef = useRef<number[]>([220, 235, 215, 245]);
  const phaseOffsetsRef = useRef<number[]>([0, 1.4, 2.7, 4.1]);

  const currentQ = questions[qIdx];

  useEffect(() => {
    if (!currentQ || finished) return;
    setOptions(shuffleArray([currentQ.correctOption, ...currentQ.distractors]));
    yPositionsRef.current = [215, 235, 205, 230];
    setRoundFeedback(null);
  }, [currentQ, finished]);

  useEffect(() => {
    if (paused || finished || roundFeedback) return;
    let rafId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      // Clamp dt to max 0.05s for stability on tab switch
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      const t = now / 1000;
      const isCompact = window.innerWidth < 640;
      const maxSway = isCompact ? 2 : 8;
      const baseSpeed = isCompact ? 13 : 20;
      const resetY = isCompact ? 200 : 230;
      for (let i = 0; i < 4; i += 1) {
        const el = balloonRefs.current[i];
        if (!el) continue;
        // Gentle rising loop — slower on phones so kids tap accurately
        let nextY = yPositionsRef.current[i] - (baseSpeed + (i % 2) * 4) * dt;
        if (nextY < 14) {
          nextY = resetY;
        }
        yPositionsRef.current[i] = nextY;
        const swayX = Math.sin(t * 1.7 + phaseOffsetsRef.current[i]) * maxSway;
        el.style.transform = `translate3d(${swayX.toFixed(1)}px, ${nextY.toFixed(1)}px, 0)`;
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [paused, finished, roundFeedback, qIdx]);

  const finishGame = (finalScore: number) => {
    setFinished(true);
    playSfx('victory', progress.muted);
    const stars = Math.max(4, Math.round(finalScore / 20));
    onFinish(finalScore, stars);
  };

  const handlePop = (choice: string) => {
    if (!currentQ || paused || finished || roundFeedback) return;
    const isCorrect = choice === currentQ.correctOption;

    if (isCorrect) {
      const nextCombo = combo + 1;
      const gained = 20 + Math.min(20, (nextCombo - 1) * 5);
      const nextScore = score + gained;
      setCombo(nextCombo);
      setScore(nextScore);
      playSfx('pop', progress.muted);
      setRoundFeedback({ ok: true, text: `Bùm! Chính xác "${choice}" (+${gained} điểm)` });

      window.setTimeout(() => {
        if (qIdx + 1 >= questions.length) {
          finishGame(nextScore);
        } else {
          setQIdx((prev) => prev + 1);
        }
      }, 650);
    } else {
      const nextHearts = hearts - 1;
      setHearts(nextHearts);
      setCombo(0);
      playSfx('wrong', progress.muted);
      setRoundFeedback({
        ok: false,
        text: `Ôi hụt rồi! Đáp án đúng là "${currentQ.correctOption}".`,
      });

      window.setTimeout(() => {
        if (nextHearts <= 0 || qIdx + 1 >= questions.length) {
          finishGame(score);
        } else {
          setQIdx((prev) => prev + 1);
        }
      }, 900);
    }
  };

  const handleRestart = () => {
    setQuestions(shuffleArray(BALLOON_POP_QUESTIONS).slice(0, 10));
    setQIdx(0);
    setHearts(3);
    setScore(0);
    setCombo(0);
    setPaused(false);
    setFinished(false);
    setRoundFeedback(null);
  };

  // Keyboard 1-4 shortcuts for snappy play on laptops & tablets
  useEffect(() => {
    if (paused || finished || roundFeedback) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const num = Number(e.key);
      if (num >= 1 && num <= 4 && options[num - 1]) {
        handlePop(options[num - 1]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paused, finished, roundFeedback, options, qIdx, score, hearts, combo]);

  return (
    <div className="space-y-3 sm:space-y-5" data-game-state={finished ? 'game-over' : paused ? 'paused' : 'playing'}>
      {/* Compact HUD */}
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
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-tight">Bắn Bóng Bay</h2>
            <p className="hidden sm:block text-sm text-slate-500">Chạm quả bóng bay mang đáp án đúng trước khi bay lên cao</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-0.5 sm:gap-1" aria-label={`Còn ${hearts} trái tim`}>
            {Array.from({ length: 3 }).map((_, i) => (
              <Heart
                key={i}
                className={`w-4 h-4 ${i < hearts ? 'text-rose-500 fill-rose-500' : 'text-slate-200'}`}
                aria-hidden="true"
              />
            ))}
          </div>
          <span className="text-sm font-semibold text-slate-700">
            <span className="font-mono tabular-nums">{Math.min(qIdx + 1, questions.length)}/{questions.length}</span>
          </span>
          <span className="text-sm font-bold text-sky-700">
            <span className="font-mono tabular-nums">{score}</span> đ {combo >= 2 ? `×${combo}` : ''}
          </span>
          {!finished && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Tiếp tục' : 'Tạm dừng'}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-sm font-semibold text-slate-800 inline-flex items-center gap-1 cursor-pointer"
            >
              {paused ? (
                <>
                  <Play className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Tiếp tục</span>
                </>
              ) : (
                <>
                  <Pause className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Tạm dừng</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={handleRestart}
            aria-label="Chơi lại"
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-sm font-semibold text-slate-800 inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Chơi lại</span>
          </button>
        </div>
      </div>

      {finished ? (
        <div className="storybook-card p-6 sm:p-8 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" aria-hidden="true" />
          </div>
          <h3 className="font-display text-2xl font-bold text-slate-900">
            {hearts > 0 ? 'Bầu trời ngữ pháp đã được chinh phục!' : 'Hết tim rồi — Chơi lại nhé!'}
          </h3>
          <p className="text-sm text-slate-600">
            Tổng điểm của bạn: <strong className="font-mono text-sky-700 tabular-nums">{score}</strong> điểm!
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
      ) : currentQ ? (
        <div className="storybook-card overflow-hidden">
          {/* Prompt Banner */}
          <div className="p-3.5 sm:p-5 bg-white border-b border-slate-200 text-center space-y-1">
            <p className="text-sm font-bold text-sky-700">Chủ điểm: {currentQ.topicVi}</p>
            <h3 className="font-display text-lg sm:text-2xl font-bold text-slate-900 leading-snug">
              {currentQ.prompt}
            </h3>
            {roundFeedback && (
              <p
                className={`text-sm font-semibold pt-1 ${
                  roundFeedback.ok ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {roundFeedback.text}
              </p>
            )}
          </div>

          {/* Interactive Sky Arena */}
          <div
            data-testid="balloon-arena"
            className="relative h-[310px] sm:h-[360px] bg-gradient-to-b from-sky-100 via-sky-50 to-emerald-50 overflow-hidden select-none"
          >
            {/* Decorative Soft Clouds (SVG) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 800 360"
              className="absolute inset-0 w-full h-full pointer-events-none opacity-75"
              preserveAspectRatio="none"
            >
              <g fill="#FFFFFF">
                <ellipse cx="120" cy="70" rx="52" ry="22" />
                <ellipse cx="155" cy="64" rx="34" ry="18" />
                <ellipse cx="640" cy="86" rx="64" ry="24" />
                <ellipse cx="685" cy="80" rx="38" ry="18" />
                <ellipse cx="400" cy="52" rx="44" ry="16" />
              </g>
              <path d="M0,335 Q200,305 400,330 T800,325 L800,360 L0,360 Z" fill="#BBF7D0" />
            </svg>

            {/* 4 Cleanly Spaced Floating Balloon Lanes */}
            <div className="relative z-10 grid grid-cols-4 gap-1 sm:gap-4 h-full px-1 sm:px-8">
              {options.map((opt, i) => {
                const palette = BALLOON_COLORS[i % BALLOON_COLORS.length];
                return (
                  <div key={`${currentQ.id}-${opt}`} className="relative flex justify-center">
                    <button
                      ref={(el) => {
                        balloonRefs.current[i] = el;
                      }}
                      type="button"
                      disabled={paused || Boolean(roundFeedback)}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        handlePop(opt);
                      }}
                      onClick={() => handlePop(opt)}
                      aria-label={`Bắn bóng bay số ${i + 1}: ${opt}`}
                      style={{ transform: 'translate3d(0px, 165px, 0)' }}
                      className={`w-[84px] max-w-full sm:w-28 h-[96px] sm:h-28 rounded-[50%_50%_46%_46%] border-2 text-white font-display font-bold text-sm sm:text-base shadow-md flex flex-col items-center justify-center relative cursor-pointer transition-opacity will-change-transform ${palette.bgClass}`}
                    >
                      <span className="hidden sm:inline text-xs font-mono opacity-80 leading-none mb-0.5">{i + 1}</span>
                      <span className="px-1.5 sm:px-2 leading-tight text-center break-words">{opt}</span>
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-5 left-1/2 -translate-x-1/2 w-0.5 h-5 bg-slate-500/60"
                      />
                    </button>
                  </div>
                );
              })}
            </div>

            {paused && (
              <div className="absolute inset-0 z-20 bg-slate-900/35 backdrop-blur-[2px] flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => setPaused(false)}
                  className="px-6 py-3 bg-white text-slate-900 font-display font-bold rounded-2xl shadow-lg inline-flex items-center gap-2 cursor-pointer"
                >
                  <Play className="w-5 h-5 text-sky-600" aria-hidden="true" />
                  Tiếp tục bắn bóng
                </button>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
