import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Lightbulb, RotateCcw, Volume2, XCircle } from 'lucide-react';
import type { CambridgeLevel, GrammarUnit, HanaProgress } from '../types/flyers';
import { ALL_LEVEL_GRAMMAR_UNITS } from '../data/startersMoversGrammar';
import { playSfx, speakText } from '../utils/audio';

interface GrammarSectionProps {
  progress: HanaProgress;
  onCompleteUnit: (unitId: string, scorePercent: number) => void;
}

const CATEGORIES = [
  'Tất cả',
  'Thì động từ',
  'Động từ khuyết thiếu',
  'Mệnh đề & Liên từ',
  'Cấu trúc đặc trưng',
] as const;

const LEVEL_META: Record<CambridgeLevel, { label: string; emoji: string; textClass: string; barClass: string }> = {
  starters: { label: 'Pre A1 Starters', emoji: '⭐', textClass: 'text-amber-700', barClass: 'bg-amber-500' },
  movers: { label: 'A1 Movers', emoji: '🚀', textClass: 'text-emerald-700', barClass: 'bg-emerald-500' },
  flyers: { label: 'A2 Flyers', emoji: '🛡️', textClass: 'text-sky-700', barClass: 'bg-sky-600' },
};

export default function GrammarSection({ progress, onCompleteUnit }: GrammarSectionProps) {
  const [selectedLevel, setSelectedLevel] = useState<'all' | CambridgeLevel>('all');
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('Tất cả');
  const [activeUnitId, setActiveUnitId] = useState<string | null>(null);

  const activeUnit = useMemo(
    () => ALL_LEVEL_GRAMMAR_UNITS.find((u) => u.id === activeUnitId) ?? null,
    [activeUnitId],
  );

  const filteredUnits = useMemo(
    () =>
      ALL_LEVEL_GRAMMAR_UNITS.filter((u) => {
        const matchLevel = selectedLevel === 'all' || (u.level ?? 'flyers') === selectedLevel;
        const matchCat = selectedCategory === 'Tất cả' || u.category === selectedCategory;
        return matchLevel && matchCat;
      }),
    [selectedLevel, selectedCategory],
  );

  if (activeUnit) {
    return (
      <GrammarUnitView
        unit={activeUnit}
        progress={progress}
        onBack={() => setActiveUnitId(null)}
        onComplete={(pct) => onCompleteUnit(activeUnit.id, pct)}
      />
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="space-y-1 sm:space-y-2">
        <p className="text-[11px] sm:text-xs font-semibold text-emerald-700">
          Lộ trình 3 cấp độ: Starters (5) · Movers (5) · Flyers (18)
        </p>
        <h1 className="font-display text-xl sm:text-3xl font-bold text-slate-900">
          28 chủ điểm Ngữ pháp Starters → Flyers
        </h1>
        <p className="hidden sm:block text-sm text-slate-600">
          Ôn chắc nền tảng Starters & Movers rồi chinh phục toàn bộ 18 chủ điểm A2 Flyers với công thức tiếng Việt dễ nhớ và bài tập chấm ngay.
        </p>
      </div>

      {/* Compact Level Switcher + Category Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 sm:gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-amber-100/70 rounded-xl w-fit">
          {(
            [
              { id: 'all', label: 'Tất cả (28)' },
              { id: 'starters', label: '⭐ Starters' },
              { id: 'movers', label: '🚀 Movers' },
              { id: 'flyers', label: '🛡️ Flyers' },
            ] as const
          ).map((lv) => (
            <button
              key={lv.id}
              type="button"
              onClick={() => setSelectedLevel(lv.id)}
              className={`px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                selectedLevel === lv.id
                  ? 'bg-white text-sky-800 shadow-sm'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {lv.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto max-w-full">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-white text-sky-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {filteredUnits.map((unit) => {
          const score = progress.grammarUnitScores[unit.id] ?? 0;
          const levelKey = unit.level ?? 'flyers';
          const meta = LEVEL_META[levelKey];
          return (
            <button
              key={unit.id}
              type="button"
              onClick={() => setActiveUnitId(unit.id)}
              className="storybook-card p-3.5 sm:p-5 text-left hover:border-sky-400 hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3 sm:gap-4 cursor-pointer"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-500 gap-2">
                  <span className={`font-semibold ${meta.textClass}`}>
                    {meta.emoji} {meta.label} · Bài {unit.number}
                  </span>
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      score >= 75 ? 'text-emerald-700' : 'text-sky-700'
                    }`}
                  >
                    {score}/100
                  </span>
                </div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  {unit.titleEn}
                </h2>
                <p className="text-sm font-medium text-sky-800">{unit.titleVi}</p>
                <p className="text-xs text-slate-600 line-clamp-2 pt-1">{unit.summaryVi}</p>
              </div>

              <div className="space-y-1">
                <p className="text-[11px] text-slate-500">{unit.category}</p>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${score >= 75 ? 'bg-emerald-500' : meta.barClass}`}
                    style={{ width: `${score}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface GrammarUnitViewProps {
  unit: GrammarUnit;
  progress: HanaProgress;
  onBack: () => void;
  onComplete: (scorePercent: number) => void;
}

function GrammarUnitView({ unit, progress, onBack, onComplete }: GrammarUnitViewProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const correctCount = unit.questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const levelMeta = LEVEL_META[unit.level ?? 'flyers'];

  const handleSubmit = () => {
    setSubmitted(true);
    const pct = Math.round((correctCount / unit.questions.length) * 100);
    playSfx(pct >= 75 ? 'victory' : 'correct', progress.muted);
    onComplete(pct);
  };

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-sky-700 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Quay lại 28 chủ điểm ngữ pháp</span>
      </button>

      <div>
        <p className={`text-xs font-semibold ${levelMeta.textClass}`}>
          {levelMeta.emoji} {levelMeta.label} · Bài {unit.number} · {unit.category}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
          {unit.titleEn} — {unit.titleVi}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Concise Theory Card */}
        <aside className="lg:col-span-5 storybook-card p-6 space-y-5">
          <div className="space-y-2">
            <h2 className="font-display text-base font-bold text-slate-900">1. Khi nào dùng?</h2>
            <p className="text-sm text-slate-700 leading-relaxed">{unit.summaryVi}</p>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-base font-bold text-slate-900">2. Công thức nhanh</h2>
            <div className="space-y-2">
              {unit.formulas.map((f, i) => (
                <div
                  key={i}
                  className="px-3.5 py-2.5 bg-sky-50/70 border border-sky-100 rounded-xl font-mono text-xs text-sky-950"
                >
                  {f}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-base font-bold text-slate-900">3. Ví dụ chuẩn Flyers</h2>
            <div className="space-y-2.5">
              {unit.examples.map((ex, i) => (
                <div key={i} className="p-3.5 bg-slate-50 rounded-xl space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">{ex.en}</p>
                    <button
                      type="button"
                      aria-label={`Nghe ví dụ ${i + 1}`}
                      onClick={() =>
                        speakText(ex.en, { rate: progress.speechRate, muted: progress.muted })
                      }
                      className="p-1.5 rounded-lg text-sky-700 hover:bg-sky-100 shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-600">{ex.vi}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 bg-amber-50/80 border border-amber-200/80 rounded-xl flex items-start gap-2.5">
            <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs text-amber-950 leading-relaxed">
              <strong className="font-semibold">Mẹo đi thi: </strong>
              {unit.tipVi}
            </p>
          </div>
        </aside>

        {/* Right Zone: Interactive Practice */}
        <section className="lg:col-span-7 space-y-4">
          <div className="storybook-card p-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Bài tập thực hành ({unit.questions.length} câu)
              </h2>
              <p className="text-xs text-slate-500">Chọn đáp án đúng nhất cho từng câu bên dưới</p>
            </div>
            {submitted && (
              <span className="font-mono text-base font-bold text-sky-700 tabular-nums">
                {correctCount}/{unit.questions.length} ({Math.round((correctCount / unit.questions.length) * 100)}%)
              </span>
            )}
          </div>

          {unit.questions.map((q, idx) => {
            const picked = answers[q.id];
            const isCorrect = picked === q.correctIndex;
            return (
              <div key={q.id} className="storybook-card p-5 space-y-3">
                <p className="text-sm font-semibold text-slate-900">
                  Câu {idx + 1}. {q.prompt}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = picked === optIdx;
                    const isRightOpt = optIdx === q.correctIndex;
                    let cls = 'bg-white border-slate-200 text-slate-800 hover:border-sky-300';
                    if (submitted) {
                      if (isRightOpt) {
                        cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                      } else if (isSelected && !isRightOpt) {
                        cls = 'bg-rose-50 border-rose-400 text-rose-900';
                      }
                    } else if (isSelected) {
                      cls = 'bg-sky-50 border-sky-600 text-sky-900 font-semibold';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() => {
                          playSfx('click', progress.muted);
                          setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                        }}
                        className={`px-3.5 py-2.5 rounded-xl border text-sm text-left flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span>
                          {String.fromCharCode(65 + optIdx)}. {opt}
                        </span>
                        {submitted && isRightOpt && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                        )}
                        {submitted && isSelected && !isRightOpt && (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <p
                    className={`text-xs leading-relaxed pt-1 ${
                      isCorrect ? 'text-emerald-800' : 'text-rose-800'
                    }`}
                  >
                    <strong>{isCorrect ? 'Chính xác! ' : 'Giải thích: '}</strong>
                    {q.explanationVi}
                  </p>
                )}
              </div>
            );
          })}

          <div className="flex items-center justify-end gap-3">
            {submitted ? (
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setSubmitted(false);
                }}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Làm lại bài này
              </button>
            ) : (
              <button
                type="button"
                disabled={Object.keys(answers).length < unit.questions.length}
                onClick={handleSubmit}
                className="px-6 py-3 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white rounded-xl text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                Chấm điểm & Xem giải thích
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
