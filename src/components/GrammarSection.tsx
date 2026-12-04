import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, ChevronRight, Lightbulb, RotateCcw, Volume2, XCircle } from 'lucide-react';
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
    <div className="space-y-3.5 sm:space-y-5">
      <div className="flex items-baseline justify-between gap-2">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
          Ngữ pháp 3 cấp
        </h1>
        <span className="text-sm font-bold text-emerald-700 shrink-0">
          28 bài học
        </span>
      </div>

      {/* Crisp Single-Row Level Switcher + Scrollable Category Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div className="grid grid-cols-4 sm:flex items-center gap-1 p-1 bg-amber-100/80 rounded-xl">
          {(
            [
              { id: 'all', mobileLabel: 'Tất cả', desktopLabel: 'Tất cả (28)' },
              { id: 'starters', mobileLabel: 'Starters', desktopLabel: '⭐ Starters' },
              { id: 'movers', mobileLabel: 'Movers', desktopLabel: '🚀 Movers' },
              { id: 'flyers', mobileLabel: 'Flyers', desktopLabel: '🛡️ Flyers' },
            ] as const
          ).map((lv) => (
            <button
              key={lv.id}
              type="button"
              onClick={() => setSelectedLevel(lv.id)}
              className={`min-h-[42px] px-2 sm:px-3.5 py-2 text-sm font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap text-center ${
                selectedLevel === lv.id
                  ? 'bg-white text-sky-800 shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              <span className="sm:hidden">{lv.mobileLabel}</span>
              <span className="hidden sm:inline">{lv.desktopLabel}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl overflow-x-auto max-w-full">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[38px] px-3 py-1.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-white text-sky-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Full-Width Readable Rows on Mobile, Multi-Column Cards on Tablet/Desktop */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {filteredUnits.map((unit) => {
          const score = progress.grammarUnitScores[unit.id] ?? 0;
          const levelKey = unit.level ?? 'flyers';
          const meta = LEVEL_META[levelKey];
          return (
            <button
              key={unit.id}
              type="button"
              onClick={() => setActiveUnitId(unit.id)}
              className="storybook-card p-3.5 sm:p-4 text-left hover:border-sky-400 hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-2.5 cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between text-[13px] sm:text-sm text-slate-600 gap-2">
                    <span className={`font-bold truncate ${meta.textClass}`}>
                      {meta.emoji} {meta.label.split(' ').pop()} · Bài {unit.number}
                    </span>
                    <span
                      className={`font-mono font-bold tabular-nums shrink-0 ${
                        score >= 75 ? 'text-emerald-700' : 'text-sky-700'
                      }`}
                    >
                      {score}đ
                    </span>
                  </div>
                  <h2 className="font-display text-base font-extrabold text-slate-900 group-hover:text-sky-700 leading-snug">
                    {unit.titleVi}
                  </h2>
                  <p className="text-sm font-medium text-sky-700 truncate">
                    {unit.titleEn}
                  </p>
                  <p className="hidden sm:line-clamp-2 text-sm text-slate-500 pt-0.5">{unit.summaryVi}</p>
                </div>

                <ChevronRight
                  className="sm:hidden w-5 h-5 text-slate-400 group-hover:text-sky-600 shrink-0 mt-5"
                  aria-hidden="true"
                />
              </div>

              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${score >= 75 ? 'bg-emerald-500' : meta.barClass}`}
                  style={{ width: `${score}%` }}
                />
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
    <div className="space-y-5 sm:space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-[15px] font-bold text-slate-700 hover:text-sky-700 cursor-pointer py-1"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Quay lại 28 bài ngữ pháp</span>
      </button>

      <div>
        <p className={`text-sm font-bold ${levelMeta.textClass}`}>
          {levelMeta.emoji} {levelMeta.label} · Bài {unit.number} · {unit.category}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1 leading-snug">
          {unit.titleVi}
        </h1>
        <p className="text-base font-medium text-sky-700 mt-0.5">{unit.titleEn}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Left Zone: Concise Theory Card */}
        <aside className="lg:col-span-5 storybook-card p-4 sm:p-6 space-y-5">
          <div className="space-y-1.5">
            <h2 className="font-display text-lg font-bold text-slate-900">1. Khi nào dùng?</h2>
            <p className="text-base text-slate-700 leading-relaxed">{unit.summaryVi}</p>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-lg font-bold text-slate-900">2. Công thức nhanh</h2>
            <div className="space-y-2">
              {unit.formulas.map((f, i) => (
                <div
                  key={i}
                  className="px-3.5 py-2.5 bg-sky-50/70 border border-sky-100 rounded-xl font-mono text-sm font-medium text-sky-950"
                >
                  {f}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-lg font-bold text-slate-900">3. Ví dụ chuẩn Flyers</h2>
            <div className="space-y-2.5">
              {unit.examples.map((ex, i) => (
                <div key={i} className="p-3.5 bg-slate-50 rounded-xl space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-base font-semibold text-slate-900 leading-snug">{ex.en}</p>
                    <button
                      type="button"
                      aria-label={`Nghe ví dụ ${i + 1}`}
                      onClick={() =>
                        speakText(ex.en, { rate: progress.speechRate, muted: progress.muted })
                      }
                      className="min-h-[40px] min-w-[40px] p-2 rounded-lg text-sky-700 hover:bg-sky-100 shrink-0 flex items-center justify-center cursor-pointer"
                    >
                      <Volume2 className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-sm text-slate-600">{ex.vi}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 bg-amber-50/80 border border-amber-200/80 rounded-xl flex items-start gap-2.5">
            <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm text-amber-950 leading-relaxed">
              <strong className="font-bold">Mẹo đi thi: </strong>
              {unit.tipVi}
            </p>
          </div>
        </aside>

        {/* Right Zone: Interactive Practice */}
        <section className="lg:col-span-7 space-y-4">
          <div className="storybook-card p-4 sm:p-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Bài tập thực hành ({unit.questions.length} câu)
              </h2>
              <p className="text-sm text-slate-600">Chọn đáp án đúng nhất cho từng câu</p>
            </div>
            {submitted && (
              <span className="font-mono text-base font-bold text-sky-700 tabular-nums shrink-0">
                {correctCount}/{unit.questions.length} ({Math.round((correctCount / unit.questions.length) * 100)}%)
              </span>
            )}
          </div>

          {unit.questions.map((q, idx) => {
            const picked = answers[q.id];
            const isCorrect = picked === q.correctIndex;
            return (
              <div key={q.id} className="storybook-card p-4 sm:p-5 space-y-3">
                <p className="text-base font-semibold text-slate-900 leading-snug">
                  Câu {idx + 1}. {q.prompt}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = picked === optIdx;
                    const isRightOpt = optIdx === q.correctIndex;
                    let cls = 'bg-white border-slate-200 text-slate-800 hover:border-sky-300';
                    if (submitted) {
                      if (isRightOpt) {
                        cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold';
                      } else if (isSelected && !isRightOpt) {
                        cls = 'bg-rose-50 border-rose-400 text-rose-900';
                      }
                    } else if (isSelected) {
                      cls = 'bg-sky-50 border-sky-600 text-sky-900 font-bold';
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
                        className={`min-h-[48px] px-4 py-3 rounded-xl border text-[15px] font-medium text-left flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span>
                          {String.fromCharCode(65 + optIdx)}. {opt}
                        </span>
                        {submitted && isRightOpt && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                        )}
                        {submitted && isSelected && !isRightOpt && (
                          <XCircle className="w-5 h-5 text-rose-600 shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <p
                    className={`text-sm leading-relaxed pt-1 ${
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
                className="min-h-[46px] px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-[15px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Làm lại bài này
              </button>
            ) : (
              <button
                type="button"
                disabled={Object.keys(answers).length < unit.questions.length}
                onClick={handleSubmit}
                className="min-h-[48px] px-6 py-3 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white rounded-xl text-base font-bold transition-colors cursor-pointer disabled:cursor-not-allowed"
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
