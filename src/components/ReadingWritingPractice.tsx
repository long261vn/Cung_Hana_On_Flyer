import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, RotateCcw, XCircle } from 'lucide-react';
import type { HanaProgress } from '../types/flyers';
import {
  RW_PART1_SETS,
  RW_PART2,
  RW_PART3,
  RW_PART4_SETS,
  RW_PART5,
  RW_PART6_SETS,
  RW_PART7_TOPICS,
} from '../data/examPractice';
import { playSfx } from '../utils/audio';
import { analyzePart7Story, isAnswerCorrect } from '../utils/scoring';

interface ReadingWritingPracticeProps {
  progress: HanaProgress;
  onRecordPartScore: (partKey: string, scorePercent: number) => void;
}

type RwPartId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export default function ReadingWritingPractice({
  progress,
  onRecordPartScore,
}: ReadingWritingPracticeProps) {
  const [part, setPart] = useState<RwPartId>(1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 sm:flex sm:flex-wrap items-center gap-1 sm:gap-1.5 p-1 bg-slate-100 rounded-xl w-full sm:w-fit">
        {([1, 2, 3, 4, 5, 6, 7] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPart(p)}
            className={`min-h-[42px] px-2 sm:px-3.5 py-2 text-sm font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap text-center ${
              part === p ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Part {p}
          </button>
        ))}
      </div>

      {part === 1 && <RwPart1View muted={progress.muted} onScore={(s) => onRecordPartScore('rw-p1', s)} />}
      {part === 2 && <RwPart2View muted={progress.muted} onScore={(s) => onRecordPartScore('rw-p2', s)} />}
      {part === 3 && <RwPart3View muted={progress.muted} onScore={(s) => onRecordPartScore('rw-p3', s)} />}
      {part === 4 && <RwPart4View muted={progress.muted} onScore={(s) => onRecordPartScore('rw-p4', s)} />}
      {part === 5 && <RwPart5View muted={progress.muted} onScore={(s) => onRecordPartScore('rw-p5', s)} />}
      {part === 6 && <RwPart6View muted={progress.muted} onScore={(s) => onRecordPartScore('rw-p6', s)} />}
      {part === 7 && <RwPart7StoryStudio muted={progress.muted} onScore={(s) => onRecordPartScore('rw-p7', s)} />}
    </div>
  );
}

function RwPart1View({ muted, onScore }: { muted: boolean; onScore: (pct: number) => void }) {
  const [setIdx, setSetIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const activeSet = RW_PART1_SETS[setIdx] ?? RW_PART1_SETS[0];
  const correct = activeSet.questions.filter((q) => answers[q.id] === q.answer).length;

  const submit = () => {
    setSubmitted(true);
    const pct = Math.round((correct / activeSet.questions.length) * 100);
    playSfx(pct >= 70 ? 'victory' : 'correct', muted);
    onScore(pct);
  };

  return (
    <div className="storybook-card p-4 sm:p-6 space-y-5">
      <div className="space-y-3">
        <div className="grid grid-cols-2 sm:flex items-center gap-1.5 p-1 bg-amber-100/80 rounded-xl w-full sm:w-fit">
          {RW_PART1_SETS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSetIdx(idx);
                setAnswers({});
                setSubmitted(false);
              }}
              className={`min-h-[42px] px-3 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer text-center ${
                idx === setIdx ? 'bg-white text-sky-800 shadow-xs' : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {s.shortLabelVi}
            </button>
          ))}
        </div>

        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">{activeSet.title}</h2>
          <p className="text-sm text-slate-600 mt-1">{activeSet.instructionVi}</p>
        </div>
      </div>

      <div className="p-3.5 sm:p-4 bg-sky-50/70 border border-sky-200/80 rounded-xl flex flex-wrap gap-2">
        {activeSet.wordBank.map((w) => (
          <span key={w} className="px-3 py-1.5 bg-white border border-sky-200 rounded-lg text-sm font-semibold text-sky-950">
            {w}
          </span>
        ))}
      </div>

      <div className="space-y-3">
        {activeSet.questions.map((q, idx) => {
          const val = answers[q.id] ?? '';
          const ok = val === q.answer;
          return (
            <div key={q.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <label htmlFor={q.id} className="text-[15px] text-slate-800 leading-relaxed flex-1">
                  <strong className="text-slate-900">{idx + 1}.</strong> {q.definition}
                </label>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    id={q.id}
                    value={val}
                    disabled={submitted}
                    onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                    className={`min-h-[44px] px-3 py-2 rounded-lg border text-base sm:text-sm font-semibold w-full sm:w-48 ${
                      submitted
                        ? ok
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                          : 'border-rose-400 bg-rose-50 text-rose-900'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    <option value="">-- Chọn từ --</option>
                    {activeSet.wordBank.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                  {submitted && !ok && (
                    <span className="text-sm font-bold text-emerald-700">Đáp án: {q.answer}</span>
                  )}
                </div>
              </div>
              {submitted && q.explanationVi && (
                <p className="text-sm text-slate-700 bg-white px-3 py-2 rounded-lg border border-slate-200">
                  💡 <strong>Giải thích:</strong> {q.explanationVi}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {submitted ? (
          <>
            <p className="font-mono text-base font-bold text-sky-700 tabular-nums">
              Kết quả Part 1: {correct}/10 câu đúng
            </p>
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
              }}
              className="min-h-[44px] px-4 py-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Làm lại
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={submit}
            className="ml-auto min-h-[44px] px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-bold cursor-pointer"
          >
            Chấm điểm Part 1
          </button>
        )}
      </div>
    </div>
  );
}

function RwPart2View({ muted, onScore }: { muted: boolean; onScore: (pct: number) => void }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const correct = RW_PART2.turns.filter((t) => answers[t.id] === t.answer).length;

  const submit = () => {
    setSubmitted(true);
    const pct = Math.round((correct / RW_PART2.turns.length) * 100);
    playSfx(pct >= 60 ? 'victory' : 'correct', muted);
    onScore(pct);
  };

  return (
    <div className="storybook-card p-4 sm:p-6 space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">{RW_PART2.title}</h2>
        <p className="text-sm text-slate-600 mt-1">{RW_PART2.instructionVi}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-3">
          {RW_PART2.turns.map((turn, idx) => {
            const val = answers[turn.id] ?? '';
            const ok = val === turn.answer;
            return (
              <div key={turn.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                <p className="text-[15px] font-semibold text-slate-900 leading-relaxed">
                  {idx + 1}. Hana: “{turn.hana}”
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor={turn.id} className="text-sm font-semibold text-sky-800 whitespace-nowrap">
                    David trả lời:
                  </label>
                  <select
                    id={turn.id}
                    value={val}
                    disabled={submitted}
                    onChange={(e) => setAnswers((p) => ({ ...p, [turn.id]: e.target.value }))}
                    className={`min-h-[44px] px-3 py-2 rounded-lg border text-base sm:text-sm font-semibold ${
                      submitted
                        ? ok
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                          : 'border-rose-400 bg-rose-50 text-rose-900'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    <option value="">Chọn A–H</option>
                    {RW_PART2.options.map((o) => (
                      <option key={o.letter} value={o.letter}>
                        {o.letter}
                      </option>
                    ))}
                  </select>
                  {submitted && !ok && (
                    <span className="text-sm font-bold text-emerald-700">Đáp án: {turn.answer}</span>
                  )}
                </div>
                {submitted && turn.explanationVi && (
                  <p className="text-sm text-slate-700 bg-white px-3 py-2 rounded-lg border border-slate-200">
                    💡 {turn.explanationVi}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-5 p-4 bg-sky-50/60 border border-sky-200/80 rounded-xl space-y-2">
          <h3 className="font-display text-base font-bold text-slate-900">Các câu trả lời (A–H)</h3>
          {RW_PART2.options.map((o) => (
            <p key={o.letter} className="text-sm text-slate-800 leading-relaxed bg-white p-3 rounded-lg border border-slate-200">
              <strong className="font-mono text-sky-700">{o.letter}.</strong> {o.text}
            </p>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {submitted ? (
          <>
            <p className="font-mono text-base font-bold text-sky-700 tabular-nums">
              Kết quả Part 2: {correct}/5 câu đúng
            </p>
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
              }}
              className="min-h-[44px] px-4 py-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Làm lại
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={submit}
            className="ml-auto min-h-[44px] px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-bold cursor-pointer"
          >
            Chấm điểm Part 2
          </button>
        )}
      </div>
    </div>
  );
}

function RwPart3View({ muted, onScore }: { muted: boolean; onScore: (pct: number) => void }) {
  const [gaps, setGaps] = useState<string[]>(['', '', '', '', '']);
  const [titleChoice, setTitleChoice] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const gapCorrect = RW_PART3.answers.filter((ans, idx) => gaps[idx] === ans).length;
  const titleCorrect = titleChoice === RW_PART3.titleQuestion.correctIndex ? 1 : 0;
  const totalCorrect = gapCorrect + titleCorrect;

  const submit = () => {
    setSubmitted(true);
    const pct = Math.round((totalCorrect / 6) * 100);
    playSfx(pct >= 66 ? 'victory' : 'correct', muted);
    onScore(pct);
  };

  return (
    <div className="storybook-card p-4 sm:p-6 space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">{RW_PART3.title}</h2>
        <p className="text-sm text-slate-600 mt-1">{RW_PART3.instructionVi}</p>
      </div>

      <div className="p-3.5 sm:p-4 bg-sky-50/70 border border-sky-200/80 rounded-xl flex flex-wrap gap-2">
        {RW_PART3.wordBank.map((w) => (
          <span key={w} className="px-3 py-1.5 bg-white border border-sky-200 rounded-lg text-sm font-semibold text-sky-950">
            {w}
          </span>
        ))}
      </div>

      <div className="p-4 sm:p-5 bg-slate-50 rounded-xl border border-slate-200 leading-loose text-base text-slate-800">
        {RW_PART3.segments.map((seg, idx) => (
          <React.Fragment key={idx}>
            <span>{seg}</span>
            {idx < RW_PART3.answers.length && (
              <span className="inline-flex items-center gap-1 mx-1 my-1 align-middle">
                <select
                  aria-label={`Chỗ trống ${idx + 1}`}
                  value={gaps[idx]}
                  disabled={submitted}
                  onChange={(e) => {
                    const next = [...gaps];
                    next[idx] = e.target.value;
                    setGaps(next);
                  }}
                  className={`min-h-[40px] px-2.5 py-1.5 rounded-lg border text-base sm:text-sm font-semibold ${
                    submitted
                      ? gaps[idx] === RW_PART3.answers[idx]
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                        : 'border-rose-400 bg-rose-50 text-rose-900'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  <option value="">({idx + 1})</option>
                  {RW_PART3.wordBank.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
                {submitted && gaps[idx] !== RW_PART3.answers[idx] && (
                  <span className="text-sm font-bold text-emerald-700">[{RW_PART3.answers[idx]}]</span>
                )}
              </span>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="space-y-2.5">
        <p className="text-[15px] font-bold text-slate-900">{RW_PART3.titleQuestion.prompt}</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {RW_PART3.titleQuestion.options.map((opt, idx) => {
            const isSel = titleChoice === idx;
            const isRight = idx === RW_PART3.titleQuestion.correctIndex;
            let cls = 'bg-white border-slate-200 hover:border-sky-300';
            if (submitted) {
              if (isRight) cls = 'bg-emerald-50 border-emerald-500 font-semibold';
              else if (isSel) cls = 'bg-rose-50 border-rose-400';
            } else if (isSel) {
              cls = 'bg-sky-50 border-sky-600 font-semibold';
            }
            return (
              <button
                key={idx}
                type="button"
                disabled={submitted}
                onClick={() => setTitleChoice(idx)}
                className={`min-h-[48px] p-3.5 rounded-xl border text-left text-[15px] cursor-pointer disabled:cursor-default ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      {submitted && (
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
          <p className="text-sm font-bold text-slate-900">💡 Giải thích nhanh từng câu:</p>
          <ul className="space-y-1.5 text-sm text-slate-700">
            {RW_PART3.explanationsVi.map((exp, idx) => (
              <li key={idx}>
                <strong>Chỗ trống {idx + 1} ({RW_PART3.answers[idx]}):</strong> {exp}
              </li>
            ))}
            <li>
              <strong>Câu 6 (Tiêu đề):</strong> {RW_PART3.titleQuestion.explanationVi}
            </li>
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        {submitted ? (
          <>
            <p className="font-mono text-base font-bold text-sky-700 tabular-nums">
              Kết quả Part 3: {totalCorrect}/6 câu đúng
            </p>
            <button
              type="button"
              onClick={() => {
                setGaps(['', '', '', '', '']);
                setTitleChoice(null);
                setSubmitted(false);
              }}
              className="min-h-[44px] px-4 py-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Làm lại
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={submit}
            className="ml-auto min-h-[44px] px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-bold cursor-pointer"
          >
            Chấm điểm Part 3
          </button>
        )}
      </div>
    </div>
  );
}

function RwPart4View({ muted, onScore }: { muted: boolean; onScore: (pct: number) => void }) {
  const [setIdx, setSetIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const activeSet = RW_PART4_SETS[setIdx] ?? RW_PART4_SETS[0];
  const correct = activeSet.questions.filter((q) => answers[q.id] === q.correctIndex).length;

  const submit = () => {
    setSubmitted(true);
    const pct = Math.round((correct / activeSet.questions.length) * 100);
    playSfx(pct >= 70 ? 'victory' : 'correct', muted);
    onScore(pct);
  };

  return (
    <div className="storybook-card p-4 sm:p-6 space-y-5">
      <div className="space-y-3">
        <div className="grid grid-cols-2 sm:flex items-center gap-1.5 p-1 bg-amber-100/80 rounded-xl w-full sm:w-fit">
          {RW_PART4_SETS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSetIdx(idx);
                setAnswers({});
                setSubmitted(false);
              }}
              className={`min-h-[42px] px-3 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer text-center ${
                idx === setIdx ? 'bg-white text-sky-800 shadow-xs' : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {s.shortLabelVi}
            </button>
          ))}
        </div>

        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">{activeSet.title}</h2>
          <p className="text-sm text-slate-600 mt-1">{activeSet.instructionVi}</p>
        </div>
      </div>

      <div className="p-4 sm:p-5 bg-slate-50 rounded-xl border border-slate-200 leading-loose text-base text-slate-800">
        {activeSet.segments.map((seg, idx) => {
          const q = activeSet.questions[idx];
          return (
            <React.Fragment key={idx}>
              <span>{seg}</span>
              {q && (
                <span className="inline-flex items-center gap-1 mx-1 my-1 align-middle">
                  <select
                    aria-label={`Chỗ trống ${idx + 1}`}
                    value={answers[q.id] ?? ''}
                    disabled={submitted}
                    onChange={(e) =>
                      setAnswers((p) => ({ ...p, [q.id]: Number(e.target.value) }))
                    }
                    className={`min-h-[40px] px-2.5 py-1.5 rounded-lg border text-base sm:text-sm font-semibold ${
                      submitted
                        ? answers[q.id] === q.correctIndex
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                          : 'border-rose-400 bg-rose-50 text-rose-900'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    <option value="">({idx + 1})</option>
                    {q.options.map((opt, oIdx) => (
                      <option key={oIdx} value={oIdx}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {submitted && answers[q.id] !== q.correctIndex && (
                    <span className="text-sm font-bold text-emerald-700">
                      [{q.options[q.correctIndex]}]
                    </span>
                  )}
                </span>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {submitted && (
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
          <p className="text-sm font-bold text-slate-900">💡 Giải thích ngữ pháp 10 chỗ trống:</p>
          <ul className="space-y-1.5 text-sm text-slate-700">
            {activeSet.questions.map((q, idx) => (
              <li key={q.id}>
                <strong>Câu {idx + 1} ({q.options[q.correctIndex]}):</strong> {q.explanationVi}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        {submitted ? (
          <>
            <p className="font-mono text-base font-bold text-sky-700 tabular-nums">
              Kết quả Part 4: {correct}/10 câu đúng
            </p>
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
              }}
              className="min-h-[44px] px-4 py-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Làm lại
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={submit}
            className="ml-auto min-h-[44px] px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-bold cursor-pointer"
          >
            Chấm điểm Part 4
          </button>
        )}
      </div>
    </div>
  );
}

function RwPart5View({ muted, onScore }: { muted: boolean; onScore: (pct: number) => void }) {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const correct = RW_PART5.questions.filter((q) =>
    isAnswerCorrect(inputs[q.id] ?? '', q.acceptedAnswers),
  ).length;

  const submit = () => {
    setSubmitted(true);
    const pct = Math.round((correct / RW_PART5.questions.length) * 100);
    playSfx(pct >= 70 ? 'victory' : 'correct', muted);
    onScore(pct);
  };

  return (
    <div className="storybook-card p-4 sm:p-6 space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">{RW_PART5.title}</h2>
        <p className="text-sm text-slate-600 mt-1">{RW_PART5.instructionVi}</p>
      </div>

      <article className="p-4 sm:p-5 bg-amber-50/50 border border-amber-200/80 rounded-xl space-y-3">
        <h3 className="font-display text-lg font-bold text-slate-900">{RW_PART5.storyTitle}</h3>
        {RW_PART5.paragraphs.map((p, i) => (
          <p key={i} className="text-[15px] text-slate-800 leading-relaxed">
            {p}
          </p>
        ))}
      </article>

      <div className="space-y-3">
        {RW_PART5.questions.map((q, idx) => {
          const val = inputs[q.id] ?? '';
          const ok = isAnswerCorrect(val, q.acceptedAnswers);
          return (
            <div key={q.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="text-[15px] text-slate-800 flex flex-wrap items-center gap-1.5 leading-relaxed">
                <strong>{idx + 1}.</strong>
                <span>{q.before}</span>
                <input
                  type="text"
                  aria-label={`Hoàn thành câu ${idx + 1}`}
                  value={val}
                  disabled={submitted}
                  onChange={(e) => setInputs((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder="1–4 từ..."
                  className={`min-h-[44px] px-3 py-2 w-48 sm:w-52 rounded-lg border text-base font-semibold ${
                    submitted
                      ? ok
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                        : 'border-rose-400 bg-rose-50 text-rose-900'
                      : 'border-slate-300 bg-white'
                  }`}
                />
                <span>{q.after}</span>
              </div>
              {submitted && !ok && (
                <p className="text-sm font-bold text-emerald-700">
                  Đáp án gợi ý: {q.acceptedAnswers[0]}
                </p>
              )}
              {submitted && q.explanationVi && (
                <p className="text-sm text-slate-700 bg-white px-3 py-2 rounded-lg border border-slate-200">
                  💡 {q.explanationVi}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {submitted ? (
          <>
            <p className="font-mono text-base font-bold text-sky-700 tabular-nums">
              Kết quả Part 5: {correct}/7 câu đúng
            </p>
            <button
              type="button"
              onClick={() => {
                setInputs({});
                setSubmitted(false);
              }}
              className="min-h-[44px] px-4 py-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Làm lại
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={submit}
            className="ml-auto min-h-[44px] px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-bold cursor-pointer"
          >
            Chấm điểm Part 5
          </button>
        )}
      </div>
    </div>
  );
}

function RwPart6View({ muted, onScore }: { muted: boolean; onScore: (pct: number) => void }) {
  const [setIdx, setSetIdx] = useState(0);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const activeSet = RW_PART6_SETS[setIdx] ?? RW_PART6_SETS[0];
  const correct = activeSet.questions.filter((q) =>
    isAnswerCorrect(inputs[q.id] ?? '', q.acceptedAnswers),
  ).length;

  const submit = () => {
    setSubmitted(true);
    const pct = Math.round((correct / activeSet.questions.length) * 100);
    playSfx(pct >= 60 ? 'victory' : 'correct', muted);
    onScore(pct);
  };

  return (
    <div className="storybook-card p-4 sm:p-6 space-y-5">
      <div className="space-y-3">
        <div className="grid grid-cols-2 sm:flex items-center gap-1.5 p-1 bg-amber-100/80 rounded-xl w-full sm:w-fit">
          {RW_PART6_SETS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSetIdx(idx);
                setInputs({});
                setSubmitted(false);
              }}
              className={`min-h-[42px] px-3 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer text-center ${
                idx === setIdx ? 'bg-white text-sky-800 shadow-xs' : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {s.shortLabelVi}
            </button>
          ))}
        </div>

        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">{activeSet.title}</h2>
          <p className="text-sm text-slate-600 mt-1">{activeSet.instructionVi}</p>
        </div>
      </div>

      <div className="p-4 sm:p-5 bg-slate-50 rounded-xl border border-slate-200 leading-loose text-base text-slate-800 whitespace-pre-line">
        {activeSet.segments.map((seg, idx) => {
          const q = activeSet.questions[idx];
          const val = q ? inputs[q.id] ?? '' : '';
          const ok = q ? isAnswerCorrect(val, q.acceptedAnswers) : false;
          return (
            <React.Fragment key={idx}>
              <span>{seg}</span>
              {q && (
                <span className="inline-flex items-center gap-1 mx-1 my-1 align-middle">
                  <input
                    type="text"
                    aria-label={`Điền 1 từ cho chỗ trống ${idx + 1}`}
                    value={val}
                    disabled={submitted}
                    onChange={(e) => setInputs((p) => ({ ...p, [q.id]: e.target.value }))}
                    placeholder={`(${idx + 1})`}
                    className={`min-h-[40px] px-2.5 py-1.5 w-28 rounded-lg border text-base sm:text-sm font-semibold ${
                      submitted
                        ? ok
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                          : 'border-rose-400 bg-rose-50 text-rose-900'
                        : 'border-slate-300 bg-white'
                    }`}
                  />
                  {submitted && !ok && (
                    <span className="text-sm font-bold text-emerald-700">
                      [{q.acceptedAnswers[0]}]
                    </span>
                  )}
                </span>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {submitted && (
        <ul className="space-y-1.5 text-sm text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200">
          {activeSet.questions.map((q, i) => (
            <li key={q.id}>
              <strong>Chỗ trống {i + 1} ({q.acceptedAnswers[0]}):</strong> {q.hintVi}
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        {submitted ? (
          <>
            <p className="font-mono text-base font-bold text-sky-700 tabular-nums">
              Kết quả Part 6: {correct}/5 câu đúng
            </p>
            <button
              type="button"
              onClick={() => {
                setInputs({});
                setSubmitted(false);
              }}
              className="min-h-[44px] px-4 py-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Làm lại
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={submit}
            className="ml-auto min-h-[44px] px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-bold cursor-pointer"
          >
            Chấm điểm Part 6
          </button>
        )}
      </div>
    </div>
  );
}

function Part7StorySceneSvg({ sceneId, alt }: { sceneId: string; alt: string }) {
  if (sceneId === 'cake-1') {
    return (
      <svg viewBox="0 0 320 240" className="w-full aspect-[4/3] block bg-amber-50" role="img" aria-label={alt}>
        <rect x="0" y="0" width="320" height="160" fill="#FEF3C7" />
        <rect x="0" y="160" width="320" height="80" fill="#FDE68A" />
        {/* Kitchen Window */}
        <rect x="198" y="20" width="96" height="72" rx="8" fill="#BAE6FD" stroke="#B45309" strokeWidth="4" />
        <line x1="246" y1="20" x2="246" y2="92" stroke="#B45309" strokeWidth="3" />
        <line x1="198" y1="56" x2="294" y2="56" stroke="#B45309" strokeWidth="3" />
        {/* Mum & 2 kids behind kitchen table */}
        <circle cx="88" cy="76" r="18" fill="#FED7AA" />
        <path d="M70,74 Q88,52 106,74 Z" fill="#78350F" />
        <rect x="68" y="94" width="40" height="44" rx="10" fill="#EC4899" />
        <circle cx="148" cy="90" r="15" fill="#FED7AA" />
        <path d="M134,88 Q148,72 162,88 Z" fill="#1E293B" />
        <rect x="132" y="105" width="32" height="34" rx="8" fill="#0284C7" />
        <circle cx="204" cy="94" r="14" fill="#FED7AA" />
        <path d="M190,92 Q204,76 218,92 Z" fill="#92400E" />
        <rect x="190" y="108" width="28" height="32" rx="8" fill="#10B981" />
        {/* Kitchen Table */}
        <rect x="26" y="136" width="268" height="18" rx="6" fill="#B45309" />
        <rect x="42" y="154" width="12" height="62" fill="#92400E" />
        <rect x="266" y="154" width="12" height="62" fill="#92400E" />
        {/* Chocolate Cake, Mixing Bowl & Flour */}
        <rect x="122" y="108" width="66" height="28" rx="6" fill="#78350F" stroke="#451A03" strokeWidth="2" />
        <path d="M122,116 Q138,125 155,116 T188,116 L188,108 L122,108 Z" fill="#FFFBEB" />
        <circle cx="138" cy="105" r="5" fill="#EF4444" />
        <circle cx="155" cy="103" r="5" fill="#EF4444" />
        <circle cx="172" cy="105" r="5" fill="#EF4444" />
        <path d="M62,118 L96,118 L90,136 L68,136 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
        <rect x="218" y="104" width="34" height="32" rx="5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
        <text x="235" y="124" textAnchor="middle" fill="#475569" fontSize="9" fontWeight="800">FLOUR</text>
      </svg>
    );
  }
  if (sceneId === 'cake-2') {
    return (
      <svg viewBox="0 0 320 240" className="w-full aspect-[4/3] block bg-rose-50" role="img" aria-label={alt}>
        <rect x="0" y="0" width="320" height="160" fill="#FFF1F2" />
        <rect x="0" y="160" width="320" height="80" fill="#FDE68A" />
        {/* Open Door on Left with DING DONG */}
        <rect x="18" y="34" width="62" height="126" rx="4" fill="#92400E" stroke="#78350F" strokeWidth="3" />
        <circle cx="68" cy="102" r="4" fill="#FACC15" />
        <rect x="86" y="24" width="84" height="26" rx="12" fill="#FFFFFF" stroke="#FB7185" strokeWidth="2" />
        <text x="128" y="41" textAnchor="middle" fill="#E11D48" fontSize="11" fontWeight="900">DING-DONG!</text>
        {/* Kitchen Table */}
        <rect x="108" y="142" width="194" height="16" rx="5" fill="#B45309" />
        <rect x="122" y="158" width="10" height="58" fill="#92400E" />
        <rect x="278" y="158" width="10" height="58" fill="#92400E" />
        {/* Half-eaten Chocolate Cake with Cream Splatters */}
        <rect x="148" y="114" width="70" height="28" rx="6" fill="#78350F" stroke="#451A03" strokeWidth="2" />
        <path d="M148,120 Q168,132 185,118 T218,122 L218,114 L148,114 Z" fill="#FFFBEB" />
        {/* Cheeky Orange Cat on Table! */}
        <ellipse cx="242" cy="126" rx="22" ry="15" fill="#F97316" />
        <circle cx="222" cy="112" r="14" fill="#FB923C" />
        <polygon points="210,104 214,92 222,101" fill="#F97316" />
        <polygon points="224,101 232,92 235,104" fill="#F97316" />
        <circle cx="218" cy="111" r="2" fill="#0F172A" />
        <circle cx="226" cy="111" r="2" fill="#0F172A" />
        {/* Cream on cat nose */}
        <circle cx="216" cy="117" r="4" fill="#FFFFFF" />
        <path d="M262,122 Q284,104 274,88" fill="none" stroke="#F97316" strokeWidth="6" strokeLinecap="round" />
        {/* Alert bubble */}
        <circle cx="284" cy="52" r="16" fill="#EF4444" />
        <text x="284" y="59" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="900">!</text>
      </svg>
    );
  }
  if (sceneId === 'cake-3') {
    return (
      <svg viewBox="0 0 320 240" className="w-full aspect-[4/3] block bg-emerald-50" role="img" aria-label={alt}>
        <rect x="0" y="0" width="320" height="160" fill="#ECFDF5" />
        <rect x="0" y="160" width="320" height="80" fill="#FEF9C3" />
        {/* Party Balloons & Banner */}
        <ellipse cx="48" cy="54" rx="18" ry="22" fill="#EF4444" />
        <line x1="48" y1="76" x2="48" y2="120" stroke="#94A3B8" strokeWidth="1.5" />
        <ellipse cx="82" cy="44" rx="16" ry="20" fill="#3B82F6" />
        <line x1="82" y1="64" x2="82" y2="112" stroke="#94A3B8" strokeWidth="1.5" />
        <ellipse cx="272" cy="50" rx="18" ry="22" fill="#F59E0B" />
        <line x1="272" y1="72" x2="272" y2="118" stroke="#94A3B8" strokeWidth="1.5" />
        <rect x="112" y="18" width="124" height="28" rx="8" fill="#10B981" />
        <text x="174" y="37" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="900">HAPPY BIRTHDAY!</text>
        {/* Smiling Family */}
        <circle cx="116" cy="96" r="16" fill="#FED7AA" />
        <path d="M108,101 Q116,108 124,101" fill="none" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="100" y="112" width="32" height="36" rx="8" fill="#EC4899" />
        <circle cx="174" cy="98" r="15" fill="#FED7AA" />
        <path d="M167,103 Q174,109 181,103" fill="none" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="159" y="113" width="30" height="35" rx="8" fill="#0284C7" />
        <circle cx="226" cy="96" r="15" fill="#FED7AA" />
        <path d="M219,101 Q226,108 233,101" fill="none" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="211" y="111" width="30" height="37" rx="8" fill="#8B5CF6" />
        {/* Table with Strawberry Cupcakes & Candles */}
        <rect x="52" y="144" width="216" height="16" rx="5" fill="#B45309" />
        {[114, 160, 206].map((cx) => (
          <g key={cx}>
            <polygon points={`${cx - 12},144 ${cx + 12},144 ${cx + 9},130 ${cx - 9},130`} fill="#F43F5E" />
            <ellipse cx={cx} cy="128" rx="13" ry="8" fill="#FBCFE8" />
            <rect x={cx - 1.5} y="112" width="3" height="12" fill="#38BDF8" />
            <ellipse cx={cx} cy="109" rx="3" ry="5" fill="#FACC15" />
          </g>
        ))}
      </svg>
    );
  }
  if (sceneId === 'snow-1') {
    return (
      <svg viewBox="0 0 320 240" className="w-full aspect-[4/3] block bg-sky-50" role="img" aria-label={alt}>
        <rect x="0" y="0" width="320" height="240" fill="#E0F2FE" />
        {/* Snowy Mountains & Slope */}
        <polygon points="0,150 90,52 195,150" fill="#CBD5E1" />
        <polygon points="64,81 90,52 120,84 102,78 90,88 76,78" fill="#FFFFFF" />
        <path d="M0,126 Q140,145 320,210 L320,240 L0,240 Z" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="3" />
        {/* Pine Trees */}
        <polygon points="248,140 272,82 296,140" fill="#15803D" />
        <rect x="267" y="140" width="10" height="16" fill="#78350F" />
        {/* Wooden Sledge Sliding Down with 2 Kids */}
        <g transform="translate(88, 132) rotate(14)">
          <rect x="0" y="28" width="94" height="9" rx="4" fill="#B45309" />
          <line x1="8" y1="37" x2="8" y2="46" stroke="#78350F" strokeWidth="4" />
          <line x1="78" y1="37" x2="78" y2="46" stroke="#78350F" strokeWidth="4" />
          <path d="M-4,46 L94,46 Q104,46 102,34" fill="none" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          {/* Child 1 & 2 with Red Scarves */}
          <circle cx="28" cy="4" r="12" fill="#FED7AA" />
          <path d="M16,2 Q28,-10 40,2 Z" fill="#EF4444" />
          <rect x="16" y="16" width="24" height="14" rx="5" fill="#0284C7" />
          <rect x="18" y="13" width="22" height="6" rx="3" fill="#EF4444" />
          <circle cx="64" cy="4" r="12" fill="#FED7AA" />
          <path d="M52,2 Q64,-10 76,2 Z" fill="#8B5CF6" />
          <rect x="52" y="16" width="24" height="14" rx="5" fill="#10B981" />
          <rect x="54" y="13" width="22" height="6" rx="3" fill="#EF4444" />
        </g>
      </svg>
    );
  }
  if (sceneId === 'snow-2') {
    return (
      <svg viewBox="0 0 320 240" className="w-full aspect-[4/3] block bg-sky-50" role="img" aria-label={alt}>
        <rect x="0" y="0" width="320" height="240" fill="#DBEAFE" />
        <path d="M0,152 Q160,132 320,164 L320,240 L0,240 Z" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="3" />
        {/* Tall Snow-covered Pine Tree */}
        <polygon points="184,158 232,56 280,158" fill="#166534" />
        <polygon points="208,106 232,56 256,106" fill="#FFFFFF" opacity="0.85" />
        <rect x="225" y="158" width="14" height="24" fill="#78350F" />
        {/* Little Puppy Stuck in Deep Snow */}
        <ellipse cx="204" cy="186" rx="32" ry="14" fill="#E0F2FE" stroke="#93C5FD" strokeWidth="2" />
        <circle cx="202" cy="168" r="14" fill="#B45309" />
        <ellipse cx="188" cy="170" rx="5" ry="9" fill="#78350F" />
        <ellipse cx="216" cy="170" rx="5" ry="9" fill="#78350F" />
        <circle cx="197" cy="166" r="2" fill="#0F172A" />
        <circle cx="207" cy="166" r="2" fill="#0F172A" />
        <text x="150" y="148" fill="#0369A1" fontSize="12" fontWeight="900">Woof! ❄</text>
        {/* Two Worried Kids Discovering Puppy */}
        <circle cx="72" cy="110" r="15" fill="#FED7AA" />
        <rect x="56" y="125" width="32" height="44" rx="8" fill="#0284C7" />
        <rect x="58" y="122" width="28" height="7" rx="3" fill="#EF4444" />
        <circle cx="118" cy="114" r="14" fill="#FED7AA" />
        <rect x="104" y="128" width="28" height="41" rx="8" fill="#10B981" />
        <rect x="106" y="125" width="24" height="7" rx="3" fill="#EF4444" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 320 240" className="w-full aspect-[4/3] block bg-amber-50" role="img" aria-label={alt}>
      <rect x="0" y="0" width="320" height="240" fill="#FEF3C7" />
      {/* Warm Wooden Cabin Interior */}
      <rect x="18" y="22" width="110" height="78" rx="8" fill="#BAE6FD" stroke="#92400E" strokeWidth="5" />
      <text x="42" y="64" fill="#FFFFFF" fontSize="18">❄ ❄</text>
      {/* Cosy Rug */}
      <ellipse cx="176" cy="202" rx="116" ry="26" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2" />
      {/* Happy Puppy Wrapped in Red Scarf */}
      <ellipse cx="164" cy="176" rx="28" ry="18" fill="#EF4444" />
      <circle cx="164" cy="150" r="16" fill="#B45309" />
      <ellipse cx="149" cy="152" rx="5" ry="10" fill="#78350F" />
      <ellipse cx="179" cy="152" rx="5" ry="10" fill="#78350F" />
      <path d="M158,155 Q164,162 170,155" fill="none" stroke="#FFFBEB" strokeWidth="2.2" strokeLinecap="round" />
      {/* Hot Chocolate Mug */}
      <rect x="228" y="148" width="34" height="36" rx="6" fill="#0284C7" />
      <path d="M262,156 Q274,166 262,176" fill="none" stroke="#0284C7" strokeWidth="5" />
      <path d="M238,142 Q242,130 238,122" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M250,142 Q254,130 250,122" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
      {/* Smiling Child Beside Puppy */}
      <circle cx="88" cy="126" r="16" fill="#FED7AA" />
      <path d="M81,132 Q88,139 95,132" fill="none" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="70" y="142" width="36" height="48" rx="9" fill="#10B981" />
      <text x="196" y="114" fill="#EF4444" fontSize="20">❤</text>
    </svg>
  );
}

function RwPart7StoryStudio({
  muted,
  onScore,
}: {
  muted: boolean;
  onScore: (pct: number) => void;
}) {
  const [topicIdx, setTopicIdx] = useState(0);
  const [storiesByTopic, setStoriesByTopic] = useState<Record<string, string>>({});
  const [showModels, setShowModels] = useState(false);
  const [checked, setChecked] = useState(false);

  const topic = RW_PART7_TOPICS[topicIdx] ?? RW_PART7_TOPICS[0];
  const story = storiesByTopic[topic.id] ?? '';

  const analysis = useMemo(() => analyzePart7Story(story, topic.sceneKeywords), [story, topic]);

  const handleCheck = () => {
    setChecked(true);
    const pct = Math.round((analysis.estimatedMarks / 5) * 100);
    playSfx(analysis.estimatedMarks >= 4 ? 'victory' : 'correct', muted);
    onScore(pct);
  };

  return (
    <div className="storybook-card p-4 sm:p-6 space-y-5 sm:space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-amber-100/80 rounded-xl w-full sm:w-fit">
          {RW_PART7_TOPICS.map((t, i) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTopicIdx(i);
                setChecked(false);
                setShowModels(false);
              }}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-[13px] font-bold transition-colors cursor-pointer ${
                i === topicIdx
                  ? 'bg-white text-sky-800 shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {t.shortLabelVi}
            </button>
          ))}
        </div>

        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">{topic.title}</h2>
          <p className="text-sm text-slate-600 mt-1">{topic.instructionVi}</p>
        </div>
      </div>

      {/* 3 Storybook Pictures (Generated JPG or Illustrated SVG) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {topic.pictures.map((pic) => (
          <figure key={pic.number} className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
            {pic.src ? (
              <img
                src={pic.src}
                alt={pic.alt}
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover"
              />
            ) : (
              <Part7StorySceneSvg sceneId={pic.svgSceneId ?? ''} alt={pic.alt} />
            )}
            <figcaption className="p-3.5 space-y-1">
              <div className="flex items-center justify-between text-sm font-bold text-slate-800">
                <span>Bức tranh {pic.number}</span>
                {analysis.coveredScenes[pic.number - 1] && (
                  <span className="text-emerald-700 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Đã có ý
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-600">
                Gợi ý từ vựng: {pic.vocabHints.join(' · ')}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Writing Box */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-1 text-sm font-semibold">
          <label htmlFor="part7-story" className="text-slate-800">
            Câu chuyện tiếng Anh của bạn:
          </label>
          <span
            className={`font-mono tabular-nums ${
              analysis.meetsMinWords ? 'text-emerald-700' : 'text-amber-700'
            }`}
          >
            {analysis.wordCount} từ (Tối thiểu 20 từ · Đề xuất 35–55 từ)
          </span>
        </div>
        <textarea
          id="part7-story"
          rows={5}
          value={story}
          onChange={(e) =>
            setStoriesByTopic((prev) => ({ ...prev, [topic.id]: e.target.value }))
          }
          placeholder="Viết câu chuyện ngắn bằng tiếng Anh kể đủ 3 bức tranh ở trên..."
          className="w-full p-4 rounded-xl border border-slate-300 bg-white text-base text-slate-900 leading-relaxed focus:border-sky-600 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setShowModels((s) => !s)}
          className="min-h-[44px] px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Eye className="w-4 h-4" aria-hidden="true" />
          <span>{showModels ? 'Ẩn bài viết mẫu' : 'Xem 2 bài mẫu tham khảo (Band 3 & Band 5)'}</span>
        </button>

        <button
          type="button"
          onClick={handleCheck}
          className="min-h-[44px] px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-bold cursor-pointer"
        >
          Kiểm tra bài viết
        </button>
      </div>

      {checked && (
        <div className="p-5 bg-sky-50/70 border border-sky-200 rounded-xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-slate-900">
              Nhận xét tự động theo tiêu chí Cambridge Part 7
            </h3>
            <span className="font-mono text-base font-bold text-sky-800 tabular-nums">
              Ước lượng: {analysis.estimatedMarks} / 5 điểm
            </span>
          </div>
          <ul className="space-y-1.5 text-sm text-slate-700">
            {analysis.feedbackVi.map((fb, i) => (
              <li key={i} className="flex items-start gap-2">
                {fb.includes('chưa') || fb.includes('yêu cầu viết ít nhất') ? (
                  <XCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{fb}</span>
              </li>
            ))}
          </ul>
          {analysis.matchedKeywords.length > 0 && (
            <p className="text-sm text-slate-600">
              Từ khóa đã dùng đúng ngữ cảnh: {analysis.matchedKeywords.join(', ')}
            </p>
          )}
        </div>
      )}

      {showModels && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
            <p className="text-sm font-bold text-slate-700">Bài mẫu mức Đạt (3–4/5 điểm)</p>
            <p className="text-[15px] text-slate-800 leading-relaxed">{topic.modelBand3}</p>
          </div>
          <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-1.5">
            <p className="text-sm font-bold text-emerald-800">Bài mẫu mức Xuất sắc (5/5 điểm)</p>
            <p className="text-[15px] text-slate-800 leading-relaxed">{topic.modelBand5}</p>
          </div>
        </div>
      )}
    </div>
  );
}
