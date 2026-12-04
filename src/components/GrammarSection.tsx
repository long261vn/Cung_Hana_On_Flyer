import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, ChevronRight, Lightbulb, RotateCcw, Volume2, XCircle } from 'lucide-react';
import type { CambridgeLevel, GrammarUnit, HanaProgress } from '../types/flyers';
import { ALL_LEVEL_GRAMMAR_UNITS } from '../data/startersMoversGrammar';
import { playSfx, speakText } from '../utils/audio';

interface GrammarSectionProps {
  progress: HanaProgress;
  onCompleteUnit: (unitId: string, scorePercent: number) => void;
  onMarkGrammarMistake: (questionId: string, isMistake: boolean) => void;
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

export default function GrammarSection({
  progress,
  onCompleteUnit,
  onMarkGrammarMistake,
}: GrammarSectionProps) {
  const [selectedLevel, setSelectedLevel] = useState<'all' | CambridgeLevel>('all');
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('Tất cả');
  const [activeUnitId, setActiveUnitId] = useState<string | null>(null);
  const [showMistakesMode, setShowMistakesMode] = useState(false);

  const activeUnit = useMemo(
    () => ALL_LEVEL_GRAMMAR_UNITS.find((u) => u.id === activeUnitId) ?? null,
    [activeUnitId],
  );

  const mistakeEntries = useMemo(() => {
    const idSet = new Set(progress.mistakeGrammarQuestionIds);
    const items: { unit: GrammarUnit; question: GrammarUnit['questions'][number] }[] = [];
    for (const unit of ALL_LEVEL_GRAMMAR_UNITS) {
      for (const question of unit.questions) {
        if (idSet.has(question.id)) {
          items.push({ unit, question });
        }
      }
    }
    return items;
  }, [progress.mistakeGrammarQuestionIds]);

  const filteredUnits = useMemo(
    () =>
      ALL_LEVEL_GRAMMAR_UNITS.filter((u) => {
        const matchLevel = selectedLevel === 'all' || (u.level ?? 'flyers') === selectedLevel;
        const matchCat = selectedCategory === 'Tất cả' || u.category === selectedCategory;
        return matchLevel && matchCat;
      }),
    [selectedLevel, selectedCategory],
  );

  if (showMistakesMode) {
    return (
      <GrammarMistakeReviewView
        entries={mistakeEntries}
        muted={progress.muted}
        onClearMistake={(qId) => onMarkGrammarMistake(qId, false)}
        onBack={() => setShowMistakesMode(false)}
      />
    );
  }

  if (activeUnit) {
    return (
      <GrammarUnitView
        unit={activeUnit}
        progress={progress}
        onBack={() => setActiveUnitId(null)}
        onComplete={(pct) => onCompleteUnit(activeUnit.id, pct)}
        onMarkGrammarMistake={onMarkGrammarMistake}
      />
    );
  }

  return (
    <div className="space-y-3.5 sm:space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            Ngữ pháp 3 cấp
          </h1>
          <p className="text-sm font-semibold text-emerald-700">
            {ALL_LEVEL_GRAMMAR_UNITS.length} bài học
          </p>
        </div>

        {mistakeEntries.length > 0 && (
          <button
            type="button"
            onClick={() => setShowMistakesMode(true)}
            className="min-h-[44px] px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Ôn {mistakeEntries.length} câu sai
          </button>
        )}
      </div>

      {/* Crisp Single-Row Level Switcher + Scrollable Category Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div className="grid grid-cols-4 sm:flex items-center gap-1 p-1 bg-amber-100/80 rounded-xl">
          {(
            [
              {
                id: 'all',
                mobileLabel: 'Tất cả',
                desktopLabel: `Tất cả (${ALL_LEVEL_GRAMMAR_UNITS.length})`,
              },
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
  onMarkGrammarMistake: (questionId: string, isMistake: boolean) => void;
}

function GrammarUnitView({
  unit,
  progress,
  onBack,
  onComplete,
  onMarkGrammarMistake,
}: GrammarUnitViewProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const correctCount = unit.questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const levelMeta = LEVEL_META[unit.level ?? 'flyers'];

  const handleSubmit = () => {
    setSubmitted(true);
    unit.questions.forEach((q) => {
      const ok = answers[q.id] === q.correctIndex;
      onMarkGrammarMistake(q.id, !ok);
    });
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
        <span>Quay lại {ALL_LEVEL_GRAMMAR_UNITS.length} bài ngữ pháp</span>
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

          {unit.irregularTable && unit.irregularTable.length > 0 && (
            <div className="space-y-2">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Bảng tra 12 động từ hay ra thi (chạm để nghe)
              </h2>
              <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
                <div className="grid grid-cols-4 gap-1 px-3 py-2 bg-sky-50 border-b border-slate-200 text-xs font-extrabold text-sky-900">
                  <span>V1</span>
                  <span>V2</span>
                  <span>V3</span>
                  <span>Nghĩa</span>
                </div>
                <div className="divide-y divide-slate-100">
                  {unit.irregularTable.map((row) => (
                    <button
                      key={row.v1}
                      type="button"
                      onClick={() =>
                        speakText(`${row.v1}, ${row.v2}, ${row.v3}`, {
                          rate: progress.speechRate,
                          muted: progress.muted,
                        })
                      }
                      className="w-full grid grid-cols-4 gap-1 px-3 py-2 text-left text-[13px] hover:bg-sky-50/60 transition-colors cursor-pointer items-center"
                    >
                      <span className="font-mono font-bold text-slate-900">{row.v1}</span>
                      <span className="font-mono font-bold text-sky-700">{row.v2}</span>
                      <span className="font-mono font-bold text-emerald-700">{row.v3}</span>
                      <span className="text-slate-600 truncate">{row.vi}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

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

function GrammarMistakeReviewView({
  entries,
  muted,
  onClearMistake,
  onBack,
}: {
  entries: { unit: GrammarUnit; question: GrammarUnit['questions'][number] }[];
  muted: boolean;
  onClearMistake: (questionId: string) => void;
  onBack: () => void;
}) {
  const [sessionEntries] = useState(entries);
  const [pickedMap, setPickedMap] = useState<Record<string, number>>({});

  const fixedCount = sessionEntries.filter(
    ({ question }) => pickedMap[question.id] === question.correctIndex,
  ).length;

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-[15px] font-bold text-slate-700 hover:text-sky-700 cursor-pointer py-1"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Quay lại {ALL_LEVEL_GRAMMAR_UNITS.length} bài ngữ pháp</span>
      </button>

      <div className="storybook-card p-5 bg-rose-50/70 border-2 border-rose-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
            Ôn nhanh câu ngữ pháp từng làm sai
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Trả lời đúng câu nào, câu đó sẽ tự động được gỡ khỏi sổ lỗi sai ngay!
          </p>
        </div>
        <span className="font-mono text-base font-extrabold text-emerald-700 tabular-nums">
          Đã sửa: {fixedCount}/{sessionEntries.length}
        </span>
      </div>

      {sessionEntries.length === 0 ? (
        <div className="storybook-card p-8 text-center space-y-3">
          <p className="font-display text-xl font-bold text-emerald-800">
            Tuyệt vời! Bạn không còn câu ngữ pháp nào làm sai cả!
          </p>
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-5 py-2.5 bg-sky-600 text-white rounded-xl text-[15px] font-bold cursor-pointer"
          >
            Quay lại học bài mới
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {sessionEntries.map(({ unit, question }, idx) => {
            const picked = pickedMap[question.id];
            const answered = picked !== undefined;
            const isCorrect = picked === question.correctIndex;
            return (
              <div key={question.id} className="storybook-card p-4 sm:p-5 space-y-3">
                <p className="text-[13px] font-bold text-sky-700">
                  Bài {unit.number}: {unit.titleVi}
                </p>
                <p className="text-base font-bold text-slate-900 leading-snug">
                  Câu {idx + 1}. {question.prompt}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {question.options.map((opt, optIdx) => {
                    const isSelected = picked === optIdx;
                    const isRightOpt = optIdx === question.correctIndex;
                    let cls = 'bg-white border-slate-200 text-slate-800 hover:border-sky-300';
                    if (answered) {
                      if (isRightOpt) {
                        cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold';
                      } else if (isSelected && !isRightOpt) {
                        cls = 'bg-rose-50 border-rose-400 text-rose-900';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={answered}
                        onClick={() => {
                          setPickedMap((prev) => ({ ...prev, [question.id]: optIdx }));
                          if (optIdx === question.correctIndex) {
                            playSfx('correct', muted);
                            onClearMistake(question.id);
                          } else {
                            playSfx('wrong', muted);
                          }
                        }}
                        className={`min-h-[48px] px-4 py-3 rounded-xl border text-[15px] font-medium text-left flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span>
                          {String.fromCharCode(65 + optIdx)}. {opt}
                        </span>
                        {answered && isRightOpt && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                        )}
                        {answered && isSelected && !isRightOpt && (
                          <XCircle className="w-5 h-5 text-rose-600 shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <p
                    className={`text-sm leading-relaxed pt-1 ${
                      isCorrect ? 'text-emerald-800' : 'text-rose-800'
                    }`}
                  >
                    <strong>
                      {isCorrect ? 'Chuẩn rồi! Đã gỡ khỏi sổ lỗi sai. ' : 'Chưa đúng rồi: '}
                    </strong>
                    {question.explanationVi}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
