import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Layers,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { CambridgeLevel, HanaProgress, VocabStage, VocabWord } from '../types/flyers';
import {
  ALL_LEVEL_VOCAB_STAGES,
  ALL_LEVEL_VOCAB_WORDS,
} from '../data/startersMoversVocab';
import { playSfx, speakText } from '../utils/audio';
import { isAnswerCorrect, shuffleArray } from '../utils/scoring';

interface VocabularySectionProps {
  progress: HanaProgress;
  onToggleMastered: (wordId: string) => void;
  onMarkMistake: (wordId: string, isMistake: boolean) => void;
  onCompleteStagePractice: (stageId: string, scorePercent: number) => void;
}

type StageMode = 'flashcards' | 'tier1-vi' | 'tier2-def' | 'tier3-context';
type LevelFilter = 'all' | CambridgeLevel;
type CustomQuizMode = 'mixed' | 'vi' | 'def' | 'listen' | 'context';

interface CustomQuizConfig {
  stageIds: string[];
  questionCount: number; // 0 = all
  mode: CustomQuizMode;
  title: string;
}

const LEVEL_META: Record<
  CambridgeLevel,
  {
    shortLabel: string;
    fullLabel: string;
    emoji: string;
    headerBg: string;
    accentText: string;
    barBg: string;
    borderHover: string;
  }
> = {
  starters: {
    shortLabel: 'Starters',
    fullLabel: 'Pre A1 Starters (Nền tảng)',
    emoji: '⭐',
    headerBg: 'bg-gradient-to-r from-amber-50 to-orange-50',
    accentText: 'text-amber-800',
    barBg: 'bg-amber-500',
    borderHover: 'hover:border-amber-400',
  },
  movers: {
    shortLabel: 'Movers',
    fullLabel: 'A1 Movers (Tăng tốc)',
    emoji: '🚀',
    headerBg: 'bg-gradient-to-r from-emerald-50 to-teal-50',
    accentText: 'text-emerald-800',
    barBg: 'bg-emerald-500',
    borderHover: 'hover:border-emerald-400',
  },
  flyers: {
    shortLabel: 'Flyers',
    fullLabel: 'A2 Flyers (Chinh phục 15 Khiên)',
    emoji: '🛡️',
    headerBg: 'bg-gradient-to-r from-sky-50 to-indigo-50',
    accentText: 'text-sky-800',
    barBg: 'bg-sky-600',
    borderHover: 'hover:border-sky-400',
  },
};

export default function VocabularySection({
  progress,
  onToggleMastered,
  onMarkMistake,
  onCompleteStagePractice,
}: VocabularySectionProps) {
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');
  const [selectedStageId, setSelectedStageId] = useState<string | null>(null);
  const [showMistakesOnly, setShowMistakesOnly] = useState(false);

  // Multi-Stage Practice Builder state
  const [builderOpen, setBuilderOpen] = useState(false);
  const [pickedStageIds, setPickedStageIds] = useState<string[]>(() =>
    ALL_LEVEL_VOCAB_STAGES.filter((s) => (s.level ?? 'flyers') === 'flyers')
      .slice(0, 2)
      .map((s) => s.id),
  );
  const [quizCount, setQuizCount] = useState<number>(15);
  const [quizMode, setQuizMode] = useState<CustomQuizMode>('mixed');
  const [activeCustomQuiz, setActiveCustomQuiz] = useState<CustomQuizConfig | null>(null);

  const selectedStage: VocabStage | null = useMemo(
    () => ALL_LEVEL_VOCAB_STAGES.find((s) => s.id === selectedStageId) ?? null,
    [selectedStageId],
  );

  const visibleStages = useMemo(() => {
    if (levelFilter === 'all') return ALL_LEVEL_VOCAB_STAGES;
    return ALL_LEVEL_VOCAB_STAGES.filter((s) => (s.level ?? 'flyers') === levelFilter);
  }, [levelFilter]);

  const mistakeWords = useMemo(
    () => ALL_LEVEL_VOCAB_WORDS.filter((w) => progress.mistakeWordIds.includes(w.id)),
    [progress.mistakeWordIds],
  );

  const selectedPoolWords = useMemo(() => {
    const idSet = new Set(pickedStageIds);
    return ALL_LEVEL_VOCAB_STAGES.filter((s) => idSet.has(s.id)).flatMap((s) => s.words);
  }, [pickedStageIds]);

  const togglePickedStage = (id: string) => {
    setPickedStageIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const applyPreset = (preset: 'starters' | 'movers' | 'flyers' | 'all' | 'clear') => {
    if (preset === 'clear') {
      setPickedStageIds([]);
      return;
    }
    if (preset === 'all') {
      setPickedStageIds(ALL_LEVEL_VOCAB_STAGES.map((s) => s.id));
      return;
    }
    setPickedStageIds(
      ALL_LEVEL_VOCAB_STAGES.filter((s) => (s.level ?? 'flyers') === preset).map((s) => s.id),
    );
  };

  const launchCustomQuiz = (overrideIds?: string[], overrideTitle?: string) => {
    const ids = overrideIds ?? pickedStageIds;
    if (ids.length === 0) return;
    const title =
      overrideTitle ??
      (ids.length === ALL_LEVEL_VOCAB_STAGES.length
        ? `Ôn tập toàn bộ ${ALL_LEVEL_VOCAB_STAGES.length} chặng (Starters – Movers – Flyers)`
        : ids.length === 1
          ? `Ôn tập: ${ALL_LEVEL_VOCAB_STAGES.find((s) => s.id === ids[0])?.titleVi ?? '1 chặng'}`
          : `Ôn tập tổng hợp ${ids.length} chặng đã chọn`);
    setActiveCustomQuiz({
      stageIds: ids,
      questionCount: quizCount,
      mode: quizMode,
      title,
    });
  };

  if (activeCustomQuiz) {
    const pool = ALL_LEVEL_VOCAB_STAGES.filter((s) =>
      activeCustomQuiz.stageIds.includes(s.id),
    ).flatMap((s) => s.words);
    return (
      <MultiStageQuizWorkspace
        title={activeCustomQuiz.title}
        words={pool}
        questionCount={activeCustomQuiz.questionCount}
        mode={activeCustomQuiz.mode}
        progress={progress}
        onBack={() => setActiveCustomQuiz(null)}
        onMarkMistake={onMarkMistake}
        onFinish={(score) => {
          const key =
            activeCustomQuiz.stageIds.length === 1
              ? activeCustomQuiz.stageIds[0]
              : 'multi-stage-review';
          onCompleteStagePractice(key, score);
        }}
      />
    );
  }

  if (showMistakesOnly) {
    const customStage: VocabStage = {
      id: 'mistakes-review',
      number: 0,
      level: 'flyers',
      titleEn: 'Mistake Bank Review',
      titleVi: 'Ôn lại các từ hay làm sai',
      subtitle: 'Tập trung ôn kỹ những từ bạn vừa trả lời nhầm để biến chúng thành điểm mạnh!',
      accentColor: '#E11D48',
      words: mistakeWords,
    };
    return (
      <StageWorkspace
        stage={customStage}
        progress={progress}
        onBack={() => setShowMistakesOnly(false)}
        onToggleMastered={onToggleMastered}
        onMarkMistake={onMarkMistake}
        onCompletePractice={(score) => onCompleteStagePractice('mistakes-review', score)}
      />
    );
  }

  if (selectedStage) {
    return (
      <StageWorkspace
        stage={selectedStage}
        progress={progress}
        onBack={() => setSelectedStageId(null)}
        onToggleMastered={onToggleMastered}
        onMarkMistake={onMarkMistake}
        onCompletePractice={(score) => onCompleteStagePractice(selectedStage.id, score)}
      />
    );
  }

  const startersCount = ALL_LEVEL_VOCAB_STAGES.filter((s) => s.level === 'starters').length;
  const moversCount = ALL_LEVEL_VOCAB_STAGES.filter((s) => s.level === 'movers').length;
  const flyersCount = ALL_LEVEL_VOCAB_STAGES.filter((s) => (s.level ?? 'flyers') === 'flyers').length;

  return (
    <div className="space-y-3.5 sm:space-y-5">
      {/* Crisp Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
            Từ vựng 3 cấp
          </h1>
          <p className="text-sm font-semibold text-slate-600 mt-0.5">
            {ALL_LEVEL_VOCAB_STAGES.length} chặng · {ALL_LEVEL_VOCAB_WORDS.length} từ
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setBuilderOpen((o) => !o)}
            className="btn-3d min-h-[44px] px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{builderOpen ? 'Đóng' : 'Ôn nhiều bài'}</span>
          </button>

          {mistakeWords.length > 0 && (
            <button
              type="button"
              onClick={() => setShowMistakesOnly(true)}
              className="min-h-[44px] px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              {mistakeWords.length} từ sai
            </button>
          )}
        </div>
      </div>

      {/* Multi-Stage Practice Builder */}
      {builderOpen && (
        <section
          aria-label="Tạo đề ôn tập từ vựng linh hoạt"
          className="storybook-card p-5 sm:p-6 border-2 border-sky-200 bg-white space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500 shrink-0" aria-hidden="true" />
                <span>Tạo bài ôn tập từ vựng theo ý bạn</span>
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Tích chọn 1 chặng, ghép nhiều chặng bất kỳ hoặc chọn cả 3 cấp độ để hệ thống trộn câu hỏi thông minh.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applyPreset('starters')}
                className="min-h-[40px] px-3 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-sm font-bold cursor-pointer"
              >
                ⭐ Tất cả Starters
              </button>
              <button
                type="button"
                onClick={() => applyPreset('movers')}
                className="min-h-[40px] px-3 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-sm font-bold cursor-pointer"
              >
                🚀 Tất cả Movers
              </button>
              <button
                type="button"
                onClick={() => applyPreset('flyers')}
                className="min-h-[40px] px-3 py-2 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 text-sm font-bold cursor-pointer"
              >
                🛡️ Tất cả Flyers
              </button>
              <button
                type="button"
                onClick={() => applyPreset('all')}
                className="min-h-[40px] px-3 py-2 rounded-lg bg-violet-50 hover:bg-violet-100 border border-violet-200 text-violet-900 text-sm font-bold cursor-pointer"
              >
                🌟 Toàn bộ {ALL_LEVEL_VOCAB_WORDS.length} từ
              </button>
              <button
                type="button"
                onClick={() => applyPreset('clear')}
                className="min-h-[40px] px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold cursor-pointer"
              >
                Bỏ chọn
              </button>
            </div>
          </div>

          {/* Stage Checkboxes Grouped by Level */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(['starters', 'movers', 'flyers'] as CambridgeLevel[]).map((lvl) => {
              const meta = LEVEL_META[lvl];
              const stages = ALL_LEVEL_VOCAB_STAGES.filter((s) => (s.level ?? 'flyers') === lvl);
              return (
                <div key={lvl} className="rounded-xl border border-slate-200 p-3.5 space-y-2 bg-slate-50/60">
                  <p className={`text-sm font-bold ${meta.accentText}`}>
                    {meta.emoji} {meta.fullLabel}
                  </p>
                  <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                    {stages.map((st) => {
                      const checked = pickedStageIds.includes(st.id);
                      return (
                        <label
                          key={st.id}
                          className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-sm cursor-pointer transition-colors ${
                            checked
                              ? 'bg-white border-sky-400 text-slate-900 font-semibold shadow-xs'
                              : 'bg-white/70 border-slate-200 text-slate-700 hover:bg-white'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => togglePickedStage(st.id)}
                            className="mt-1 w-4 h-4 accent-sky-600 cursor-pointer shrink-0"
                          />
                          <span className="leading-snug">
                            Chặng {st.number}: {st.titleVi}{' '}
                            <span className="font-mono text-xs text-slate-500">({st.words.length})</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quiz Options & Start Button */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-3 border-t border-slate-200">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor="quiz-mode-select" className="text-sm font-bold text-slate-700">
                  Dạng bài:
                </label>
                <select
                  id="quiz-mode-select"
                  value={quizMode}
                  onChange={(e) => setQuizMode(e.target.value as CustomQuizMode)}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-base sm:text-sm font-semibold text-slate-800 cursor-pointer"
                >
                  <option value="mixed">Hỗn hợp 4 dạng (Khuyên dùng)</option>
                  <option value="vi">Dịch nghĩa Anh – Việt</option>
                  <option value="def">Định nghĩa Anh – Anh (Part 1)</option>
                  <option value="listen">Nghe phát âm & Chọn từ</option>
                  <option value="context">Điền từ vào câu ngữ cảnh</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="quiz-count-select" className="text-sm font-bold text-slate-700">
                  Số câu hỏi:
                </label>
                <select
                  id="quiz-count-select"
                  value={quizCount}
                  onChange={(e) => setQuizCount(Number(e.target.value))}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-base sm:text-sm font-semibold text-slate-800 cursor-pointer"
                >
                  <option value={10}>10 câu nhanh</option>
                  <option value={15}>15 câu tiêu chuẩn</option>
                  <option value={25}>25 câu thử thách</option>
                  <option value={0}>Tất cả ({selectedPoolWords.length} từ)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-slate-600">
                Đã chọn <strong className="font-mono text-sky-700">{pickedStageIds.length}</strong> chặng (
                <strong className="font-mono text-sky-700">{selectedPoolWords.length}</strong> từ)
              </span>
              <button
                type="button"
                disabled={selectedPoolWords.length === 0}
                onClick={() => launchCustomQuiz()}
                className="btn-3d min-h-[44px] px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Bắt đầu ôn tập ngay</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Crisp Single-Row Level Tabs + Quick Review */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div
          className="grid grid-cols-4 sm:flex items-center gap-1 p-1 bg-amber-100/80 rounded-xl"
          role="tablist"
          aria-label="Lọc từ vựng theo cấp độ"
        >
          {(
            [
              { id: 'all', mobileLabel: 'Tất cả', desktopLabel: `Tất cả (${ALL_LEVEL_VOCAB_STAGES.length})` },
              { id: 'starters', mobileLabel: 'Starters', desktopLabel: `⭐ Starters (${startersCount})` },
              { id: 'movers', mobileLabel: 'Movers', desktopLabel: `🚀 Movers (${moversCount})` },
              { id: 'flyers', mobileLabel: 'Flyers', desktopLabel: `🛡️ Flyers (${flyersCount})` },
            ] as const
          ).map((tab) => {
            const active = levelFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setLevelFilter(tab.id)}
                className={`min-h-[42px] px-2 sm:px-3.5 py-2 rounded-lg text-sm font-bold transition-all cursor-pointer whitespace-nowrap text-center ${
                  active
                    ? 'bg-white text-sky-800 shadow-xs'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <span className="sm:hidden">{tab.mobileLabel}</span>
                <span className="hidden sm:inline">{tab.desktopLabel}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            const ids = visibleStages.map((s) => s.id);
            const label =
              levelFilter === 'all'
                ? 'Ôn nhanh toàn bộ 3 cấp độ'
                : `Ôn tổng hợp cấp độ ${LEVEL_META[levelFilter].shortLabel}`;
            launchCustomQuiz(ids, label);
          }}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-950 text-[15px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Flame className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
          <span>
            Thi nhanh {levelFilter === 'all' ? '3 cấp' : LEVEL_META[levelFilter].shortLabel}
          </span>
        </button>
      </div>

      {/* Full-Width Readable Tap Rows on Mobile, 2-3 Column Cards on Tablet/Desktop */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {visibleStages.map((stage) => {
          const level = stage.level ?? 'flyers';
          const meta = LEVEL_META[level];
          const masteredInStage = stage.words.filter((w) =>
            progress.masteredWordIds.includes(w.id),
          ).length;
          const bestScore = progress.vocabStageScores[stage.id] ?? 0;
          const pct = Math.round((masteredInStage / stage.words.length) * 100);
          const leadEmoji = stage.words[0]?.emoji ?? meta.emoji;
          const previewEmojis = stage.words.slice(0, 3).map((w) => w.emoji).join(' ');

          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setSelectedStageId(stage.id)}
              className={`storybook-card overflow-hidden text-left border-2 border-slate-200/90 ${meta.borderHover} transition-all flex flex-col justify-between cursor-pointer group`}
            >
              {/* Mobile Compact Horizontal Row */}
              <div className="sm:hidden p-3.5 flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-2xl ${meta.headerBg} border border-slate-200/70 flex items-center justify-center text-2xl shrink-0`}
                  aria-hidden="true"
                >
                  {leadEmoji}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[13px] font-bold ${meta.accentText}`}>
                      {meta.emoji} {meta.shortLabel} · Chặng {stage.number}
                    </span>
                    <span className="text-[13px] font-mono font-bold tabular-nums text-sky-700 shrink-0">
                      {masteredInStage}/{stage.words.length} từ
                    </span>
                  </div>
                  <h2 className="font-display text-base font-extrabold text-slate-900 group-hover:text-sky-700 leading-snug">
                    {stage.titleVi}
                  </h2>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[13px] font-medium text-slate-500 truncate">
                      {stage.titleEn}
                    </p>
                    {bestScore > 0 && (
                      <span className="text-[13px] font-mono font-bold text-emerald-700 shrink-0">
                        {bestScore}đ
                      </span>
                    )}
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden pt-0">
                    <div
                      className={`h-full ${meta.barBg} rounded-full transition-all`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-sky-600 shrink-0" aria-hidden="true" />
              </div>

              {/* Tablet/Desktop Card */}
              <div className="hidden sm:flex sm:flex-col sm:flex-1 sm:justify-between">
                <div className={`px-4 py-2.5 ${meta.headerBg} border-b border-slate-100 flex items-center justify-between gap-2`}>
                  <span className={`text-sm font-bold truncate ${meta.accentText}`}>
                    {meta.emoji} {meta.shortLabel} · Chặng {stage.number}
                  </span>
                  <span className="text-base tracking-tight shrink-0" aria-hidden="true">
                    {previewEmojis}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="font-display text-base font-extrabold text-slate-900 group-hover:text-sky-700 leading-snug">
                      {stage.titleVi}
                    </h2>
                    <p className="text-sm font-medium text-slate-500 truncate">
                      {stage.titleEn}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm text-slate-600">
                      <span className="font-mono tabular-nums">
                        {masteredInStage}/{stage.words.length} từ
                      </span>
                      <span className="font-mono tabular-nums font-bold text-sky-700">
                        {bestScore > 0 ? `${bestScore}đ` : `${pct}%`}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${meta.barBg} rounded-full transition-all`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * MULTI-STAGE FLEXIBLE VOCABULARY QUIZ WORKSPACE
 * ========================================================================== */

interface MultiStageQuizProps {
  title: string;
  words: VocabWord[];
  questionCount: number;
  mode: CustomQuizMode;
  progress: HanaProgress;
  onBack: () => void;
  onMarkMistake: (wordId: string, isMistake: boolean) => void;
  onFinish: (scorePercent: number) => void;
}

interface BuiltQuizItem {
  id: string;
  word: VocabWord;
  kind: 'vi' | 'def' | 'listen' | 'context';
  options: VocabWord[];
}

function MultiStageQuizWorkspace({
  title,
  words,
  questionCount,
  mode,
  progress,
  onBack,
  onMarkMistake,
  onFinish,
}: MultiStageQuizProps) {
  const [seed, setSeed] = useState(0);

  const items = useMemo<BuiltQuizItem[]>(() => {
    const shuffled = shuffleArray(words);
    const chosen = questionCount > 0 ? shuffled.slice(0, Math.min(questionCount, shuffled.length)) : shuffled;
    const kinds: ('vi' | 'def' | 'listen' | 'context')[] = ['vi', 'def', 'listen', 'context'];
    return chosen.map((word, idx) => {
      const kind = mode === 'mixed' ? kinds[idx % kinds.length] : mode;
      const distractors = shuffleArray(ALL_LEVEL_VOCAB_WORDS.filter((w) => w.id !== word.id)).slice(0, 3);
      return {
        id: `${word.id}-${idx}-${seed}`,
        word,
        kind,
        options: shuffleArray([word, ...distractors]),
      };
    });
  }, [words, questionCount, mode, seed]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [typedInput, setTypedInput] = useState('');
  const [checkedContext, setCheckedContext] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = items[currentIdx];

  const handleRestart = () => {
    setSeed((s) => s + 1);
    setCurrentIdx(0);
    setPickedId(null);
    setTypedInput('');
    setCheckedContext(null);
    setCorrectCount(0);
    setStreak(0);
    setFinished(false);
  };

  const handlePickOption = (opt: VocabWord) => {
    if (!current || pickedId !== null) return;
    const ok = opt.id === current.word.id;
    setPickedId(opt.id);
    onMarkMistake(current.word.id, !ok);
    if (ok) {
      setCorrectCount((c) => c + 1);
      setStreak((s) => s + 1);
      playSfx('correct', progress.muted);
      speakText(current.word.word, { rate: progress.speechRate, muted: progress.muted });
    } else {
      setStreak(0);
      playSfx('wrong', progress.muted);
    }
  };

  const handleCheckContext = () => {
    if (!current || checkedContext !== null) return;
    const ok = isAnswerCorrect(typedInput, [current.word.word]);
    setCheckedContext(ok);
    onMarkMistake(current.word.id, !ok);
    if (ok) {
      setCorrectCount((c) => c + 1);
      setStreak((s) => s + 1);
      playSfx('correct', progress.muted);
      speakText(current.word.word, { rate: progress.speechRate, muted: progress.muted });
    } else {
      setStreak(0);
      playSfx('wrong', progress.muted);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 >= items.length) {
      const pct = Math.round((correctCount / Math.max(1, items.length)) * 100);
      setFinished(true);
      playSfx(pct >= 70 ? 'victory' : 'correct', progress.muted);
      onFinish(pct);
    } else {
      setCurrentIdx((i) => i + 1);
      setPickedId(null);
      setTypedInput('');
      setCheckedContext(null);
    }
  };

  const isAnswered = current?.kind === 'context' ? checkedContext !== null : pickedId !== null;
  const isCurrentCorrect =
    current?.kind === 'context' ? checkedContext === true : pickedId === current?.word.id;
  const finalPct = Math.round((correctCount / Math.max(1, items.length)) * 100);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Top Quiz HUD */}
      <div className="storybook-card p-3 sm:p-4 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kho từ</span>
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-base sm:text-lg font-bold text-slate-900 truncate">{title}</h1>
            <p className="text-sm text-slate-600">
              Câu <span className="font-mono font-bold text-slate-800">{Math.min(currentIdx + 1, items.length)}/{items.length}</span>
              {streak > 0 && (
                <>
                  {' · '}Chuỗi <span className="font-mono font-bold text-amber-600">{streak}</span>
                </>
              )}
            </p>
          </div>
        </div>

        <span className="font-mono text-sm sm:text-base font-bold text-emerald-700 tabular-nums shrink-0">
          {correctCount}/{items.length}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="h-2.5 w-full bg-slate-200/80 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 rounded-full transition-all duration-300"
          style={{ width: `${Math.round(((finished ? items.length : currentIdx) / Math.max(1, items.length)) * 100)}%` }}
        />
      </div>

      {finished ? (
        <div className="storybook-card p-6 sm:p-8 max-w-xl mx-auto text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
            <Trophy className="w-8 h-8" aria-hidden="true" />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {finalPct >= 80 ? 'Tuyệt vời quá bạn ơi!' : 'Hoàn thành xuất sắc lượt ôn tập!'}
          </h2>
          <p className="text-base text-slate-600">
            Bạn trả lời đúng{' '}
            <strong className="font-mono text-sky-700">
              {correctCount}/{items.length} câu ({finalPct}%)
            </strong>
            . Các từ nhầm đã được tự động lưu vào mục <strong>Từ sai</strong> để ôn lại!
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleRestart}
              className="btn-3d min-h-[44px] px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-[15px] font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Trộn câu hỏi mới
            </button>
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-[15px] font-bold cursor-pointer"
            >
              Về danh sách chặng
            </button>
          </div>
        </div>
      ) : current ? (
        <div className="storybook-card p-4 sm:p-7 max-w-2xl mx-auto space-y-4 sm:space-y-5">
          {/* Question Prompt */}
          <div className="text-center space-y-2.5 sm:space-y-3">
            <p className="text-sm font-bold text-sky-700">
              {current.kind === 'vi'
                ? 'Chọn từ tiếng Anh đúng nghĩa'
                : current.kind === 'def'
                  ? 'Định nghĩa Anh – Anh (R&W Part 1)'
                  : current.kind === 'listen'
                    ? 'Nghe phát âm và chọn từ đúng'
                    : 'Điền từ đúng chính tả vào câu'}
            </p>

            {current.kind === 'vi' && (
              <div className="flex items-center justify-center gap-3 sm:flex-col sm:gap-2 py-1">
                <span className="text-4xl sm:text-5xl leading-none shrink-0" aria-hidden="true">
                  {current.word.emoji}
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
                  “{current.word.meaningVi}”
                </h2>
              </div>
            )}

            {current.kind === 'def' && (
              <div className="p-4 bg-sky-50/80 rounded-2xl border border-sky-200">
                <p className="font-display text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                  “{current.word.definitionEn}”
                </p>
              </div>
            )}

            {current.kind === 'listen' && (
              <div className="py-2 sm:py-3 space-y-2.5">
                <button
                  type="button"
                  onClick={() =>
                    speakText(current.word.word, { rate: progress.speechRate, muted: progress.muted })
                  }
                  className="btn-3d min-h-[48px] px-6 py-3 bg-sky-600 hover:bg-sky-700 text-white rounded-2xl text-base font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-5 h-5" aria-hidden="true" />
                  <span>Bấm nghe phát âm</span>
                </button>
                <p className="text-sm text-slate-600">
                  Phiên âm: <span className="font-mono font-semibold text-slate-800">{current.word.ipa}</span>
                </p>
              </div>
            )}

            {current.kind === 'context' && (
              <div className="space-y-3 text-left p-4 sm:p-5 bg-amber-50/70 rounded-2xl border border-amber-200">
                <p className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed">
                  {current.word.exampleBlank}
                </p>
                <p className="text-sm text-amber-950 font-medium">
                  Gợi ý: {current.word.emoji} {current.word.meaningVi} ({current.word.word.length} chữ, bắt đầu bằng{' '}
                  <strong className="font-mono uppercase">“{current.word.word[0]}”</strong>)
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={typedInput}
                    disabled={checkedContext !== null}
                    onChange={(e) => setTypedInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && typedInput.trim().length > 0) {
                        handleCheckContext();
                      }
                    }}
                    placeholder="Gõ từ tiếng Anh..."
                    aria-label="Gõ từ tiếng Anh vào ô trống"
                    className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border-2 border-slate-300 bg-white text-base font-semibold text-slate-900 focus:border-sky-500 focus:outline-none"
                  />
                  {checkedContext === null && (
                    <button
                      type="button"
                      disabled={typedInput.trim().length === 0}
                      onClick={handleCheckContext}
                      className="btn-3d min-h-[44px] px-4 sm:px-5 py-2.5 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white rounded-xl text-sm font-bold cursor-pointer shrink-0"
                    >
                      Kiểm tra
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Readable 1-col (mobile) / 2-col (sm+) 4-Choice Options */}
          {current.kind !== 'context' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              {current.options.map((opt) => {
                const isSelected = pickedId === opt.id;
                const isRight = opt.id === current.word.id;
                let cls = 'bg-white border-slate-200 hover:border-sky-400 hover:bg-sky-50/40 text-slate-900';
                if (isAnswered) {
                  if (isRight) {
                    cls = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                  } else if (isSelected) {
                    cls = 'bg-rose-50 border-rose-500 text-rose-950';
                  } else {
                    cls = 'bg-slate-50 border-slate-200 text-slate-400';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handlePickOption(opt)}
                    className={`min-h-[54px] px-4 py-3 rounded-2xl border-2 text-left flex items-center justify-between gap-2 transition-all cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <div className="min-w-0">
                      <p className="font-display text-base sm:text-lg font-bold leading-snug break-words">
                        {opt.word}
                      </p>
                      <p className="font-mono text-sm text-slate-500 truncate">{opt.ipa}</p>
                    </div>
                    {isAnswered && isRight && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                    )}
                    {isAnswered && isSelected && !isRight && (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Answer Feedback & Next */}
          {isAnswered && (
            <div
              className={`p-3.5 sm:p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                isCurrentCorrect
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}
            >
              <div className="min-w-0 space-y-0.5">
                <p className="text-[15px] font-bold leading-snug">
                  {isCurrentCorrect ? 'Chính xác!' : `Đáp án đúng: ${current.word.word}`}
                </p>
                <p className="text-sm opacity-90">
                  {current.word.emoji} <strong>{current.word.word}</strong> = {current.word.meaningVi}
                </p>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="btn-3d min-h-[44px] px-4 sm:px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-bold cursor-pointer shrink-0 whitespace-nowrap"
              >
                {currentIdx + 1 >= items.length ? 'Tổng kết' : 'Tiếp →'}
              </button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

/* ============================================================================
 * SINGLE-STAGE WORKSPACE (FLASHCARDS + 3 PRACTICE TIERS)
 * ========================================================================== */

interface StageWorkspaceProps {
  stage: VocabStage;
  progress: HanaProgress;
  onBack: () => void;
  onToggleMastered: (wordId: string) => void;
  onMarkMistake: (wordId: string, isMistake: boolean) => void;
  onCompletePractice: (scorePercent: number) => void;
}

function StageWorkspace({
  stage,
  progress,
  onBack,
  onToggleMastered,
  onMarkMistake,
  onCompletePractice,
}: StageWorkspaceProps) {
  const [mode, setMode] = useState<StageMode>('flashcards');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const currentWord: VocabWord | undefined = stage.words[cardIndex];
  const isMastered = currentWord ? progress.masteredWordIds.includes(currentWord.id) : false;
  const levelMeta = LEVEL_META[stage.level ?? 'flyers'];

  const speakWord = (text: string, rateOverride?: 'normal' | 'slow') => {
    speakText(text, { rate: rateOverride ?? progress.speechRate, muted: progress.muted });
  };

  if (stage.words.length === 0) {
    return (
      <div className="storybook-card p-8 text-center space-y-4">
        <p className="font-display text-xl font-bold text-slate-900">
          Tuyệt vời! Bạn chưa có từ nào bị làm sai.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2.5 bg-sky-600 text-white rounded-xl text-sm font-semibold cursor-pointer"
        >
          Quay lại kho từ vựng
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[15px] font-bold text-slate-700 hover:text-sky-700 cursor-pointer self-start py-1"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Quay lại danh sách chặng</span>
        </button>

        {/* Guided Step-by-Step Mode Tabs (1 -> 4) */}
        <div className="grid grid-cols-4 sm:flex sm:flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
          {(
            [
              { id: 'flashcards', mobile: '1. Thẻ', desktop: '1. Học thẻ từ' },
              { id: 'tier1-vi', mobile: '2. Nghĩa', desktop: '2. Trắc nghiệm' },
              { id: 'tier2-def', mobile: '3. Anh–Anh', desktop: '3. Định nghĩa' },
              { id: 'tier3-context', mobile: '4. Điền câu', desktop: '4. Điền câu' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`min-h-[42px] px-1.5 sm:px-3.5 py-2 text-[13px] sm:text-sm font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap text-center ${
                mode === tab.id
                  ? 'bg-white text-sky-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="sm:hidden">{tab.mobile}</span>
              <span className="hidden sm:inline">{tab.desktop}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={`storybook-card p-4 sm:p-5 ${levelMeta.headerBg}`}>
        <p className={`text-sm font-bold ${levelMeta.accentText}`}>
          {levelMeta.emoji} {levelMeta.fullLabel}
        </p>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-1 leading-snug">
          {stage.number > 0 ? `Chặng ${stage.number}: ` : ''}
          {stage.titleVi}
        </h1>
        <p className="text-sm font-medium text-slate-600 mt-0.5">
          {stage.titleEn} · Mẹo: Học Bước 1 (Thẻ từ) trước rồi làm Bước 2 → 4!
        </p>
      </div>

      {/* Special 12 Official Flyers Names Strip for Flyers Stage 1 */}
      {stage.flyersNames && mode === 'flashcards' && (
        <section className="storybook-card p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
              12 tên riêng hay gặp trong đề Nghe Flyers
            </h2>
            <span className="text-sm text-slate-600">Chạm vào tên để nghe</span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {stage.flyersNames.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => speakWord(name)}
                className="min-h-[42px] px-3 py-2 bg-sky-50 hover:bg-sky-100 text-sky-900 rounded-xl text-[15px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
                <span>{name}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {mode === 'flashcards' && currentWord && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Interactive Flashcard */}
          <div className="lg:col-span-7 space-y-4">
            <div className="storybook-card p-5 sm:p-8 min-h-[320px] flex flex-col justify-between gap-5">
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span className="font-mono font-semibold tabular-nums">
                  Thẻ {cardIndex + 1}/{stage.words.length} · ({currentWord.partOfSpeech})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('flip', progress.muted);
                    setFlipped((f) => !f);
                  }}
                  className="text-sky-700 font-bold hover:underline cursor-pointer"
                >
                  {flipped ? 'Mặt tiếng Anh' : 'Lật xem nghĩa'}
                </button>
              </div>

              {!flipped ? (
                <div className="text-center space-y-4 py-3">
                  <div className="text-6xl" aria-hidden="true">
                    {currentWord.emoji}
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
                    {currentWord.word}
                  </h2>
                  <p className="font-mono text-base text-slate-600">{currentWord.ipa}</p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => speakWord(currentWord.word, 'normal')}
                      className="btn-3d min-h-[46px] px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-[15px] font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Volume2 className="w-5 h-5" aria-hidden="true" />
                      <span>Nghe đọc</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => speakWord(currentWord.word, 'slow')}
                      className="min-h-[46px] px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-xl text-[15px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span aria-hidden="true">🐢</span>
                      <span>Nghe chậm</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSfx('flip', progress.muted);
                        setFlipped(true);
                      }}
                      className="min-h-[46px] px-4 py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 rounded-xl text-[15px] font-bold cursor-pointer"
                    >
                      Lật thẻ
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-2xl font-bold text-slate-900">
                      {currentWord.word} — <span className="text-sky-700">{currentWord.meaningVi}</span>
                    </h2>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`Nghe phát âm ${currentWord.word}`}
                        onClick={() => speakWord(currentWord.word, 'normal')}
                        className="min-h-[42px] min-w-[42px] p-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 flex items-center justify-center cursor-pointer"
                      >
                        <Volume2 className="w-5 h-5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Nghe chậm ${currentWord.word}`}
                        onClick={() => speakWord(currentWord.word, 'slow')}
                        className="min-h-[42px] px-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-sm font-bold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span aria-hidden="true">🐢</span>
                        <span className="hidden sm:inline">Chậm</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-xl space-y-1">
                    <p className="text-sm font-semibold text-slate-500">
                      Định nghĩa Anh–Anh (chuẩn R&W Part 1)
                    </p>
                    <p className="text-base text-slate-900 leading-relaxed">
                      {currentWord.definitionEn}
                    </p>
                  </div>

                  <div className="p-4 bg-amber-50/70 rounded-xl space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-amber-900">Câu ví dụ</p>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => speakWord(currentWord.exampleEn, 'normal')}
                          className="text-sm font-bold text-amber-900 hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Volume2 className="w-4 h-4" aria-hidden="true" />
                          Nghe câu
                        </button>
                        <button
                          type="button"
                          onClick={() => speakWord(currentWord.exampleEn, 'slow')}
                          className="text-sm font-bold text-emerald-800 hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span aria-hidden="true">🐢</span>
                          Chậm
                        </button>
                      </div>
                    </div>
                    <p className="text-base text-slate-900 leading-relaxed">{currentWord.exampleEn}</p>
                  </div>

                  {currentWord.pronunciationTipVi && (
                    <div className="p-3.5 bg-indigo-50/80 border border-indigo-200 rounded-xl space-y-1">
                      <p className="text-sm font-bold text-indigo-900">
                        🗣️ Mẹo phát âm chuẩn Cambridge
                      </p>
                      <p className="text-sm text-indigo-950 leading-relaxed">
                        {currentWord.pronunciationTipVi}
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setFlipped(false);
                    setCardIndex((i) => (i > 0 ? i - 1 : stage.words.length - 1));
                  }}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Trước</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playSfx(isMastered ? 'click' : 'correct', progress.muted);
                    onToggleMastered(currentWord.id);
                  }}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    isMastered
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'bg-slate-100 text-slate-800 hover:bg-emerald-50 hover:text-emerald-700'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>{isMastered ? 'Đã thuộc' : 'Đánh dấu thuộc'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFlipped(false);
                    setCardIndex((i) => (i + 1) % stage.words.length);
                  }}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Tiếp</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Word List */}
          <div className="lg:col-span-5 storybook-card p-4 sm:p-5 space-y-3">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Danh sách từ ({stage.words.length} từ)
            </h3>
            <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto pr-1">
              {stage.words.map((w, idx) => {
                const done = progress.masteredWordIds.includes(w.id);
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      setCardIndex(idx);
                      setFlipped(false);
                      speakWord(w.word);
                    }}
                    className={`w-full min-h-[52px] py-2.5 px-3 rounded-xl text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      idx === cardIndex ? 'bg-sky-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-[15px] font-bold text-slate-900 truncate">
                        {w.emoji} {w.word} <span className="font-medium text-slate-600">· {w.meaningVi}</span>
                      </p>
                      <p className="font-mono text-[13px] text-slate-500">{w.ipa}</p>
                    </div>
                    {done && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-label="Đã thuộc" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {mode === 'tier1-vi' && (
        <VocabChoicePractice
          key={`${stage.id}-t1`}
          mode="vi"
          words={stage.words}
          muted={progress.muted}
          onMarkMistake={onMarkMistake}
          onFinish={onCompletePractice}
        />
      )}

      {mode === 'tier2-def' && (
        <VocabChoicePractice
          key={`${stage.id}-t2`}
          mode="def"
          words={stage.words}
          muted={progress.muted}
          onMarkMistake={onMarkMistake}
          onFinish={onCompletePractice}
        />
      )}

      {mode === 'tier3-context' && (
        <VocabContextPractice
          key={`${stage.id}-t3`}
          words={stage.words}
          muted={progress.muted}
          onMarkMistake={onMarkMistake}
          onFinish={onCompletePractice}
        />
      )}
    </div>
  );
}

interface VocabChoicePracticeProps {
  mode: 'vi' | 'def';
  words: VocabWord[];
  muted: boolean;
  onMarkMistake: (wordId: string, isMistake: boolean) => void;
  onFinish: (scorePercent: number) => void;
}

function VocabChoicePractice({
  mode,
  words,
  muted,
  onMarkMistake,
  onFinish,
}: VocabChoicePracticeProps) {
  const [roundSeed, setRoundSeed] = useState(0);
  const questions = useMemo(() => {
    const selected = shuffleArray(words).slice(0, Math.min(8, words.length));
    return selected.map((target) => {
      const distractors = shuffleArray(ALL_LEVEL_VOCAB_WORDS.filter((w) => w.id !== target.id)).slice(0, 3);
      const options = shuffleArray([target, ...distractors]);
      return { target, options };
    });
  }, [words, roundSeed]);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const correctCount = questions.filter((q) => answers[q.target.id] === q.target.id).length;

  const handleSubmit = () => {
    setSubmitted(true);
    questions.forEach((q) => {
      const isRight = answers[q.target.id] === q.target.id;
      onMarkMistake(q.target.id, !isRight);
    });
    const pct = Math.round((correctCount / questions.length) * 100);
    playSfx(pct >= 70 ? 'victory' : 'correct', muted);
    onFinish(pct);
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
    setRoundSeed((s) => s + 1);
  };

  return (
    <div className="space-y-5">
      <div className="storybook-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            {mode === 'vi'
              ? 'Cấp 1: Chọn từ tiếng Anh đúng với nghĩa tiếng Việt'
              : 'Cấp 2: Chọn từ đúng với định nghĩa Anh–Anh (Luyện thẳng R&W Part 1)'}
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Hoàn thành {Object.keys(answers).length}/{questions.length} câu
          </p>
        </div>
        {submitted && (
          <div className="flex items-center gap-3">
            <span className="font-mono text-base font-bold text-sky-700 tabular-nums">
              Kết quả: {correctCount}/{questions.length} ({Math.round((correctCount / questions.length) * 100)}%)
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[42px] px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-bold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Làm lượt mới
            </button>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {questions.map((q, idx) => {
          const picked = answers[q.target.id];
          return (
            <div key={q.target.id} className="storybook-card p-4 sm:p-5 space-y-3">
              <p className="text-base font-bold text-slate-900 leading-snug">
                Câu {idx + 1}:{' '}
                {mode === 'vi' ? (
                  <span className="text-sky-800">“{q.target.meaningVi}”</span>
                ) : (
                  <span>{q.target.definitionEn}</span>
                )}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {q.options.map((opt) => {
                  const isSelected = picked === opt.id;
                  const isCorrectOpt = opt.id === q.target.id;
                  let style = 'bg-white border-slate-200 text-slate-800 hover:border-sky-300';
                  if (submitted) {
                    if (isCorrectOpt) {
                      style = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold';
                    } else if (isSelected && !isCorrectOpt) {
                      style = 'bg-rose-50 border-rose-400 text-rose-900';
                    }
                  } else if (isSelected) {
                    style = 'bg-sky-50 border-sky-600 text-sky-900 font-bold';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={submitted}
                      onClick={() => {
                        playSfx('click', muted);
                        setAnswers((prev) => ({ ...prev, [q.target.id]: opt.id }));
                      }}
                      className={`min-h-[46px] px-3.5 py-2.5 rounded-xl border text-[15px] font-semibold transition-colors text-left flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span>{opt.word}</span>
                      {submitted && isCorrectOpt && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                      )}
                      {submitted && isSelected && !isCorrectOpt && (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {!submitted && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={Object.keys(answers).length < questions.length}
            onClick={handleSubmit}
            className="btn-3d px-6 py-3 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white rounded-xl text-sm font-bold transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            Chấm điểm bài luyện
          </button>
        </div>
      )}
    </div>
  );
}

interface VocabContextPracticeProps {
  words: VocabWord[];
  muted: boolean;
  onMarkMistake: (wordId: string, isMistake: boolean) => void;
  onFinish: (scorePercent: number) => void;
}

function VocabContextPractice({
  words,
  muted,
  onMarkMistake,
  onFinish,
}: VocabContextPracticeProps) {
  const [seed, setSeed] = useState(0);
  const selected = useMemo(() => shuffleArray(words).slice(0, Math.min(6, words.length)), [words, seed]);
  const wordBank = useMemo(() => shuffleArray(selected.map((w) => w.word)), [selected]);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const correctCount = selected.filter((w) => isAnswerCorrect(inputs[w.id] ?? '', [w.word])).length;

  const handleSubmit = () => {
    setSubmitted(true);
    selected.forEach((w) => {
      const ok = isAnswerCorrect(inputs[w.id] ?? '', [w.word]);
      onMarkMistake(w.id, !ok);
    });
    const pct = Math.round((correctCount / selected.length) * 100);
    playSfx(pct >= 70 ? 'victory' : 'correct', muted);
    onFinish(pct);
  };

  return (
    <div className="space-y-5">
      <div className="storybook-card p-5 space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Cấp 3: Điền từ đúng chính tả vào câu ngữ cảnh (Luyện R&W Part 3)
        </h2>
        <p className="text-sm text-slate-600">
          Chọn hoặc tự gõ chính xác từng từ trong hộp gợi ý bên dưới vào ô trống của mỗi câu:
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {wordBank.map((word) => (
            <span
              key={word}
              className="px-3 py-1 bg-sky-50 border border-sky-200 rounded-lg text-sm font-semibold text-sky-900"
            >
              {word}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {selected.map((w, idx) => {
          const val = inputs[w.id] ?? '';
          const ok = isAnswerCorrect(val, [w.word]);
          const [before, after] = w.exampleBlank.split('___');
          return (
            <div key={w.id} className="storybook-card p-4 sm:p-5 space-y-2">
              <div className="text-base text-slate-900 leading-relaxed flex flex-wrap items-center gap-1.5">
                <span className="font-bold text-slate-500">{idx + 1}.</span>
                <span>{before}</span>
                <input
                  type="text"
                  value={val}
                  disabled={submitted}
                  onChange={(e) => setInputs((prev) => ({ ...prev, [w.id]: e.target.value }))}
                  placeholder="Gõ từ..."
                  aria-label={`Điền từ cho câu ${idx + 1}`}
                  className={`px-3 py-2 w-40 rounded-lg border text-base font-semibold focus:outline-none ${
                    submitted
                      ? ok
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                        : 'border-rose-400 bg-rose-50 text-rose-900'
                      : 'border-slate-300 bg-white focus:border-sky-600'
                  }`}
                />
                <span>{after}</span>
              </div>
              <p className="text-sm text-slate-600">Gợi ý nghĩa: {w.meaningVi}</p>
              {submitted && !ok && (
                <p className="text-sm font-semibold text-emerald-700">
                  Đáp án đúng: {w.word}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3">
        {submitted ? (
          <>
            <p className="font-mono text-base font-bold text-sky-700 tabular-nums">
              Đúng {correctCount}/{selected.length} câu ({Math.round((correctCount / selected.length) * 100)}%)
            </p>
            <button
              type="button"
              onClick={() => {
                setInputs({});
                setSubmitted(false);
                setSeed((s) => s + 1);
              }}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-semibold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Làm lượt mới
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            className="btn-3d ml-auto px-6 py-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-bold cursor-pointer"
          >
            Kiểm tra chính tả
          </button>
        )}
      </div>
    </div>
  );
}
