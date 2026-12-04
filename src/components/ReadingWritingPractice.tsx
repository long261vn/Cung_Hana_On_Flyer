import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, RotateCcw, XCircle } from 'lucide-react';
import type { HanaProgress } from '../types/flyers';
import {
  RW_PART1,
  RW_PART2,
  RW_PART3,
  RW_PART4,
  RW_PART5,
  RW_PART6,
  RW_PART7,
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
            className={`px-2 sm:px-3 py-2.5 sm:py-2 text-[13px] sm:text-xs font-bold sm:font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap text-center ${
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
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const correct = RW_PART1.questions.filter((q) => answers[q.id] === q.answer).length;

  const submit = () => {
    setSubmitted(true);
    const pct = Math.round((correct / RW_PART1.questions.length) * 100);
    playSfx(pct >= 70 ? 'victory' : 'correct', muted);
    onScore(pct);
  };

  return (
    <div className="storybook-card p-6 space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">{RW_PART1.title}</h2>
        <p className="text-sm text-slate-600 mt-1">{RW_PART1.instructionVi}</p>
      </div>

      <div className="p-4 bg-sky-50/70 border border-sky-200/80 rounded-xl flex flex-wrap gap-2">
        {RW_PART1.wordBank.map((w) => (
          <span key={w} className="px-2.5 py-1 bg-white border border-sky-200 rounded-lg text-xs font-semibold text-sky-950">
            {w}
          </span>
        ))}
      </div>

      <div className="space-y-3">
        {RW_PART1.questions.map((q, idx) => {
          const val = answers[q.id] ?? '';
          const ok = val === q.answer;
          return (
            <div key={q.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <label htmlFor={q.id} className="text-sm text-slate-800 leading-relaxed flex-1">
                <strong className="text-slate-900">{idx + 1}.</strong> {q.definition}
              </label>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  id={q.id}
                  value={val}
                  disabled={submitted}
                  onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                  className={`px-3 py-2 rounded-lg border text-sm font-semibold w-44 ${
                    submitted
                      ? ok
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                        : 'border-rose-400 bg-rose-50 text-rose-900'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  <option value="">-- Chọn từ --</option>
                  {RW_PART1.wordBank.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
                {submitted && !ok && (
                  <span className="text-xs font-semibold text-emerald-700">{q.answer}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between">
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
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Làm lại
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={submit}
            className="ml-auto px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold cursor-pointer"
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
    <div className="storybook-card p-6 space-y-5">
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
                <p className="text-sm font-semibold text-slate-900">
                  {idx + 1}. Hana: “{turn.hana}”
                </p>
                <div className="flex items-center gap-2">
                  <label htmlFor={turn.id} className="text-xs font-semibold text-sky-800 whitespace-nowrap">
                    David trả lời:
                  </label>
                  <select
                    id={turn.id}
                    value={val}
                    disabled={submitted}
                    onChange={(e) => setAnswers((p) => ({ ...p, [turn.id]: e.target.value }))}
                    className={`px-3 py-1.5 rounded-lg border text-sm font-semibold ${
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
                    <span className="text-xs font-semibold text-emerald-700">Đáp án: {turn.answer}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-5 p-4 bg-sky-50/60 border border-sky-200/80 rounded-xl space-y-2">
          <h3 className="font-display text-sm font-bold text-slate-900">Các câu trả lời (A–H)</h3>
          {RW_PART2.options.map((o) => (
            <p key={o.letter} className="text-xs text-slate-800 leading-relaxed bg-white p-2.5 rounded-lg border border-slate-200">
              <strong className="font-mono text-sky-700">{o.letter}.</strong> {o.text}
            </p>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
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
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Làm lại
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={submit}
            className="ml-auto px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold cursor-pointer"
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
    <div className="storybook-card p-6 space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">{RW_PART3.title}</h2>
        <p className="text-sm text-slate-600 mt-1">{RW_PART3.instructionVi}</p>
      </div>

      <div className="p-4 bg-sky-50/70 border border-sky-200/80 rounded-xl flex flex-wrap gap-2">
        {RW_PART3.wordBank.map((w) => (
          <span key={w} className="px-2.5 py-1 bg-white border border-sky-200 rounded-lg text-xs font-semibold text-sky-950">
            {w}
          </span>
        ))}
      </div>

      <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 leading-loose text-sm text-slate-800">
        {RW_PART3.segments.map((seg, idx) => (
          <React.Fragment key={idx}>
            <span>{seg}</span>
            {idx < RW_PART3.answers.length && (
              <span className="inline-flex items-center gap-1 mx-1 align-middle">
                <select
                  aria-label={`Chỗ trống ${idx + 1}`}
                  value={gaps[idx]}
                  disabled={submitted}
                  onChange={(e) => {
                    const next = [...gaps];
                    next[idx] = e.target.value;
                    setGaps(next);
                  }}
                  className={`px-2 py-1 rounded-lg border text-xs font-semibold ${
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
                  <span className="text-xs font-bold text-emerald-700">[{RW_PART3.answers[idx]}]</span>
                )}
              </span>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="space-y-2.5">
        <p className="text-sm font-bold text-slate-900">{RW_PART3.titleQuestion.prompt}</p>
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
                className={`p-3.5 rounded-xl border text-left text-sm cursor-pointer disabled:cursor-default ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between">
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
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Làm lại
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={submit}
            className="ml-auto px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold cursor-pointer"
          >
            Chấm điểm Part 3
          </button>
        )}
      </div>
    </div>
  );
}

function RwPart4View({ muted, onScore }: { muted: boolean; onScore: (pct: number) => void }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const correct = RW_PART4.questions.filter((q) => answers[q.id] === q.correctIndex).length;

  const submit = () => {
    setSubmitted(true);
    const pct = Math.round((correct / RW_PART4.questions.length) * 100);
    playSfx(pct >= 70 ? 'victory' : 'correct', muted);
    onScore(pct);
  };

  return (
    <div className="storybook-card p-6 space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">{RW_PART4.title}</h2>
        <p className="text-sm text-slate-600 mt-1">{RW_PART4.instructionVi}</p>
      </div>

      <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 leading-loose text-sm text-slate-800">
        {RW_PART4.segments.map((seg, idx) => {
          const q = RW_PART4.questions[idx];
          return (
            <React.Fragment key={idx}>
              <span>{seg}</span>
              {q && (
                <span className="inline-flex items-center gap-1 mx-1 align-middle">
                  <select
                    aria-label={`Chỗ trống ${idx + 1}`}
                    value={answers[q.id] ?? ''}
                    disabled={submitted}
                    onChange={(e) =>
                      setAnswers((p) => ({ ...p, [q.id]: Number(e.target.value) }))
                    }
                    className={`px-2 py-1 rounded-lg border text-xs font-semibold ${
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
                    <span className="text-xs font-bold text-emerald-700">
                      [{q.options[q.correctIndex]}]
                    </span>
                  )}
                </span>
              )}
            </React.Fragment>
          );
        })}
      </div>

      <div className="flex items-center justify-between">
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
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Làm lại
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={submit}
            className="ml-auto px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold cursor-pointer"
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
    <div className="storybook-card p-6 space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">{RW_PART5.title}</h2>
        <p className="text-sm text-slate-600 mt-1">{RW_PART5.instructionVi}</p>
      </div>

      <article className="p-5 bg-amber-50/50 border border-amber-200/80 rounded-xl space-y-3">
        <h3 className="font-display text-lg font-bold text-slate-900">{RW_PART5.storyTitle}</h3>
        {RW_PART5.paragraphs.map((p, i) => (
          <p key={i} className="text-sm text-slate-800 leading-relaxed">
            {p}
          </p>
        ))}
      </article>

      <div className="space-y-3">
        {RW_PART5.questions.map((q, idx) => {
          const val = inputs[q.id] ?? '';
          const ok = isAnswerCorrect(val, q.acceptedAnswers);
          return (
            <div key={q.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5">
              <div className="text-sm text-slate-800 flex flex-wrap items-center gap-1.5">
                <strong>{idx + 1}.</strong>
                <span>{q.before}</span>
                <input
                  type="text"
                  aria-label={`Hoàn thành câu ${idx + 1}`}
                  value={val}
                  disabled={submitted}
                  onChange={(e) => setInputs((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder="1–4 từ..."
                  className={`px-3 py-1.5 w-48 rounded-lg border text-sm font-semibold ${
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
                <p className="text-xs font-semibold text-emerald-700">
                  Đáp án gợi ý: {q.acceptedAnswers[0]}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between">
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
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Làm lại
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={submit}
            className="ml-auto px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold cursor-pointer"
          >
            Chấm điểm Part 5
          </button>
        )}
      </div>
    </div>
  );
}

function RwPart6View({ muted, onScore }: { muted: boolean; onScore: (pct: number) => void }) {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const correct = RW_PART6.questions.filter((q) =>
    isAnswerCorrect(inputs[q.id] ?? '', q.acceptedAnswers),
  ).length;

  const submit = () => {
    setSubmitted(true);
    const pct = Math.round((correct / RW_PART6.questions.length) * 100);
    playSfx(pct >= 60 ? 'victory' : 'correct', muted);
    onScore(pct);
  };

  return (
    <div className="storybook-card p-6 space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">{RW_PART6.title}</h2>
        <p className="text-sm text-slate-600 mt-1">{RW_PART6.instructionVi}</p>
      </div>

      <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 leading-loose text-sm text-slate-800 whitespace-pre-line">
        {RW_PART6.segments.map((seg, idx) => {
          const q = RW_PART6.questions[idx];
          const val = q ? inputs[q.id] ?? '' : '';
          const ok = q ? isAnswerCorrect(val, q.acceptedAnswers) : false;
          return (
            <React.Fragment key={idx}>
              <span>{seg}</span>
              {q && (
                <span className="inline-flex items-center gap-1 mx-1 align-middle">
                  <input
                    type="text"
                    aria-label={`Điền 1 từ cho chỗ trống ${idx + 1}`}
                    value={val}
                    disabled={submitted}
                    onChange={(e) => setInputs((p) => ({ ...p, [q.id]: e.target.value }))}
                    placeholder={`(${idx + 1})`}
                    className={`px-2.5 py-1 w-24 rounded-lg border text-xs font-semibold ${
                      submitted
                        ? ok
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                          : 'border-rose-400 bg-rose-50 text-rose-900'
                        : 'border-slate-300 bg-white'
                    }`}
                  />
                  {submitted && !ok && (
                    <span className="text-xs font-bold text-emerald-700">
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
        <ul className="space-y-1 text-xs text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-200">
          {RW_PART6.questions.map((q, i) => (
            <li key={q.id}>
              <strong>Chỗ trống {i + 1} ({q.acceptedAnswers[0]}):</strong> {q.hintVi}
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center justify-between">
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
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Làm lại
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={submit}
            className="ml-auto px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold cursor-pointer"
          >
            Chấm điểm Part 6
          </button>
        )}
      </div>
    </div>
  );
}

function RwPart7StoryStudio({
  muted,
  onScore,
}: {
  muted: boolean;
  onScore: (pct: number) => void;
}) {
  const [story, setStory] = useState('');
  const [showModels, setShowModels] = useState(false);
  const [checked, setChecked] = useState(false);

  const analysis = useMemo(() => analyzePart7Story(story, RW_PART7.sceneKeywords), [story]);

  const handleCheck = () => {
    setChecked(true);
    const pct = Math.round((analysis.estimatedMarks / 5) * 100);
    playSfx(analysis.estimatedMarks >= 4 ? 'victory' : 'correct', muted);
    onScore(pct);
  };

  return (
    <div className="storybook-card p-6 space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">{RW_PART7.title}</h2>
        <p className="text-sm text-slate-600 mt-1">{RW_PART7.instructionVi}</p>
      </div>

      {/* 3 Generated Storybook Pictures */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {RW_PART7.pictures.map((pic) => (
          <figure key={pic.number} className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
            <img
              src={pic.src}
              alt={pic.alt}
              referrerPolicy="no-referrer"
              className="w-full aspect-[4/3] object-cover"
            />
            <figcaption className="p-3 space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                <span>Bức tranh {pic.number}</span>
                {analysis.coveredScenes[pic.number - 1] && (
                  <span className="text-emerald-700 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Đã có ý
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600">
                Gợi ý từ vựng: {pic.vocabHints.join(' · ')}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Writing Box */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold">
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
          onChange={(e) => setStory(e.target.value)}
          placeholder="One sunny morning, two children and their brown puppy went for a picnic near a river..."
          className="w-full p-4 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 leading-relaxed focus:border-sky-600 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setShowModels((s) => !s)}
          className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Eye className="w-4 h-4" aria-hidden="true" />
          <span>{showModels ? 'Ẩn bài viết mẫu' : 'Xem 2 bài mẫu tham khảo (Band 3 & Band 5)'}</span>
        </button>

        <button
          type="button"
          onClick={handleCheck}
          className="px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold cursor-pointer"
        >
          Kiểm tra bài viết (0 token)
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
            <p className="text-xs text-slate-500">
              Từ khóa đã dùng đúng ngữ cảnh: {analysis.matchedKeywords.join(', ')}
            </p>
          )}
        </div>
      )}

      {showModels && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
            <p className="text-xs font-bold text-slate-700">Bài mẫu mức Đạt (3–4/5 điểm)</p>
            <p className="text-sm text-slate-800 leading-relaxed">{RW_PART7.modelBand3}</p>
          </div>
          <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-1.5">
            <p className="text-xs font-bold text-emerald-800">Bài mẫu mức Xuất sắc (5/5 điểm)</p>
            <p className="text-sm text-slate-800 leading-relaxed">{RW_PART7.modelBand5}</p>
          </div>
        </div>
      )}
    </div>
  );
}
