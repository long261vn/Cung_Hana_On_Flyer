import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Eye,
  Gauge,
  Play,
  RotateCcw,
  Shield,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { DialogueLine, HanaProgress, MockTestRecord } from '../types/flyers';
import { MOCK_TEST_PAPERS } from '../data/mockTests';
import { playSfx, speakDialogue, stopSpeaking } from '../utils/audio';
import { calculateTotalMockShields, isAnswerCorrect } from '../utils/scoring';

interface MockTestSectionProps {
  progress: HanaProgress;
  onSaveMockResult: (record: MockTestRecord) => void;
  onRunningChange?: (running: boolean) => void;
}

type MockPhase = 'intro' | 'running' | 'certificate';

interface ReviewItem {
  id: string;
  section: string;
  question: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanationVi: string;
}

export default function MockTestSection({
  progress,
  onSaveMockResult,
  onRunningChange,
}: MockTestSectionProps) {
  const [paperIndex, setPaperIndex] = useState(0);
  const [phase, setPhase] = useState<MockPhase>('intro');
  const [secondsLeft, setSecondsLeft] = useState(20 * 60);
  const [activePaper, setActivePaper] = useState<'listening' | 'rw' | 'speaking'>('listening');
  const [slowMode, setSlowMode] = useState<boolean>(progress.speechRate === 'slow');

  // Audio playback state (single active track + per-track listen counter)
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [listenCounts, setListenCounts] = useState<Record<string, number>>({});
  const cancelAudioRef = useRef<(() => void) | null>(null);

  // Answers
  const [lPart2Inputs, setLPart2Inputs] = useState<Record<string, string>>({});
  const [lPart4Picks, setLPart4Picks] = useState<Record<string, 'A' | 'B' | 'C'>>({});
  const [rwPart1Picks, setRwPart1Picks] = useState<Record<string, string>>({});
  const [rwPart4Picks, setRwPart4Picks] = useState<Record<string, number>>({});
  const [speakingChecks, setSpeakingChecks] = useState<number[]>([]);

  // Certificate & review state
  const [showReview, setShowReview] = useState(true);
  const [onlyMistakes, setOnlyMistakes] = useState(false);
  const [lastResult, setLastResult] = useState<{
    paperTitle: string;
    listeningCorrect: number;
    rwCorrect: number;
    listeningShields: number;
    rwShields: number;
    speakingShields: number;
    totalShields: number;
    readinessLabelVi: string;
    reviewItems: ReviewItem[];
  } | null>(null);

  const paper = MOCK_TEST_PAPERS[paperIndex] ?? MOCK_TEST_PAPERS[0];

  const stopActiveAudio = () => {
    cancelAudioRef.current?.();
    cancelAudioRef.current = null;
    stopSpeaking();
    setActiveAudioId(null);
  };

  useEffect(() => {
    onRunningChange?.(phase === 'running');
  }, [phase, onRunningChange]);

  useEffect(() => {
    return () => {
      onRunningChange?.(false);
      cancelAudioRef.current?.();
      stopSpeaking();
    };
  }, [onRunningChange]);

  useEffect(() => {
    if (phase !== 'running') return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const handleToggleAudio = (audioId: string, lines: DialogueLine[]) => {
    if (activeAudioId === audioId) {
      stopActiveAudio();
      return;
    }
    stopActiveAudio();
    setActiveAudioId(audioId);
    setListenCounts((prev) => ({ ...prev, [audioId]: (prev[audioId] ?? 0) + 1 }));
    cancelAudioRef.current = speakDialogue(lines, {
      rate: slowMode ? 'slow' : 'normal',
      muted: progress.muted,
      onComplete: () => {
        setActiveAudioId((cur) => (cur === audioId ? null : cur));
      },
    });
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleStart = (targetIndex: number = paperIndex) => {
    stopActiveAudio();
    setPaperIndex(targetIndex);
    setLPart2Inputs({});
    setLPart4Picks({});
    setRwPart1Picks({});
    setRwPart4Picks({});
    setSpeakingChecks([]);
    setListenCounts({});
    setSecondsLeft(20 * 60);
    setActivePaper('listening');
    setPhase('running');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitExam = () => {
    stopActiveAudio();

    const reviewItems: ReviewItem[] = [];

    // 1. Listening Note-taking (5)
    let lNoteCorrect = 0;
    paper.listeningNote.items.forEach((item, idx) => {
      const userRaw = (lPart2Inputs[item.id] ?? '').trim();
      const ok = isAnswerCorrect(userRaw, item.acceptedAnswers);
      if (ok) lNoteCorrect += 1;
      reviewItems.push({
        id: item.id,
        section: 'Listening Phần A',
        question: `Câu ${idx + 1}: ${item.label}`,
        userAnswer: userRaw || '(Chưa điền)',
        correctAnswer: item.acceptedAnswers[0],
        isCorrect: ok,
        explanationVi: item.hintVi,
      });
    });

    // 2. Listening MCQ (5)
    let lMcqCorrect = 0;
    paper.listeningMcq.forEach((q) => {
      const picked = lPart4Picks[q.id];
      const ok = picked === q.correctLetter;
      if (ok) lMcqCorrect += 1;
      const pickedOpt = q.options.find((o) => o.letter === picked);
      const correctOpt = q.options.find((o) => o.letter === q.correctLetter)!;
      reviewItems.push({
        id: q.id,
        section: 'Listening Phần B',
        question: q.question,
        userAnswer: pickedOpt ? `${pickedOpt.letter}. ${pickedOpt.label}` : '(Chưa chọn)',
        correctAnswer: `${correctOpt.letter}. ${correctOpt.label}`,
        isCorrect: ok,
        explanationVi: q.explanationVi,
      });
    });

    const listeningCorrect = lNoteCorrect + lMcqCorrect;

    // 3. R&W Definitions (5)
    let rwDefCorrect = 0;
    paper.rwDefinitions.questions.forEach((q, idx) => {
      const picked = rwPart1Picks[q.id] ?? '';
      const ok = picked === q.answer;
      if (ok) rwDefCorrect += 1;
      reviewItems.push({
        id: q.id,
        section: 'Đọc & Viết Phần A',
        question: `Câu ${idx + 1}: ${q.definition}`,
        userAnswer: picked || '(Chưa chọn)',
        correctAnswer: q.answer,
        isCorrect: ok,
        explanationVi: q.explanationVi,
      });
    });

    // 4. R&W Grammar Cloze (10)
    let rwClozeCorrect = 0;
    paper.rwCloze.questions.forEach((q, idx) => {
      const pickedIdx = rwPart4Picks[q.id];
      const ok = pickedIdx === q.correctIndex;
      if (ok) rwClozeCorrect += 1;
      const beforeSnippet = (paper.rwCloze.segments[idx] ?? '').split(/[.!?]/).pop()?.trim() ?? '';
      const afterSnippet = (paper.rwCloze.segments[idx + 1] ?? '').split(/[.!?]/)[0]?.trim() ?? '';
      reviewItems.push({
        id: q.id,
        section: 'Đọc & Viết Phần B',
        question: `Chỗ trống (${idx + 6}): “…${beforeSnippet} ___ ${afterSnippet}…”`,
        userAnswer: pickedIdx !== undefined ? q.options[pickedIdx] : '(Chưa chọn)',
        correctAnswer: q.options[q.correctIndex],
        isCorrect: ok,
        explanationVi: q.explanationVi,
      });
    });

    const rwCorrect = rwDefCorrect + rwClozeCorrect;

    const computed = calculateTotalMockShields({
      listeningCorrect,
      listeningTotal: 10,
      rwCorrect,
      rwTotal: 15,
      speakingChecklistCount: speakingChecks.length,
      speakingChecklistTotal: paper.speakingChecklist.length,
    });

    const record: MockTestRecord = {
      id: `mock-${Date.now()}`,
      dateIso: new Date().toISOString(),
      testTitle: paper.code,
      listeningShields: computed.listeningShields,
      rwShields: computed.rwShields,
      speakingShields: computed.speakingShields,
      totalShields: computed.totalShields,
      listeningScore: `${listeningCorrect}/10`,
      rwScore: `${rwCorrect}/15`,
    };

    onSaveMockResult(record);
    setLastResult({
      paperTitle: paper.titleVi,
      listeningCorrect,
      rwCorrect,
      ...computed,
      reviewItems,
    });
    setShowReview(true);
    setOnlyMistakes(false);
    playSfx('victory', progress.muted);
    setPhase('certificate');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (phase === 'intro') {
    return (
      <div className="space-y-5">
        <div className="storybook-card p-5 sm:p-7 space-y-5">
          <div className="space-y-2">
            <p className="text-sm font-bold text-amber-700">
              Phòng thi độc lập chuẩn Cambridge A2 Flyers · Quy đổi 15 Khiên
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              Phòng Thi Thử 15 Khiên
            </h1>
            <p className="text-[15px] text-slate-600 leading-relaxed max-w-2xl">
              Bộ đề riêng hoàn toàn <strong>không trùng với phần Luyện thi</strong> (20 phút): Listening (10 câu), Reading & Writing (15 câu) và Speaking (4 tiêu chí). Nộp bài xong sẽ chấm Khiên và <strong>hiện chi tiết từng câu đúng/sai</strong>.
            </p>
          </div>

          {/* Paper Selector */}
          <div className="space-y-2.5">
            <p className="text-sm font-bold text-slate-800">
              Chọn 1 trong {MOCK_TEST_PAPERS.length} đề thi thử:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {MOCK_TEST_PAPERS.map((p, idx) => {
                const selected = idx === paperIndex;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPaperIndex(idx)}
                    className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer space-y-1 ${
                      selected
                        ? 'bg-sky-50/90 border-sky-500 shadow-xs'
                        : 'bg-white border-slate-200 hover:border-sky-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-sky-700">{p.code}</span>
                      {selected && (
                        <CheckCircle2 className="w-5 h-5 text-sky-600 shrink-0" aria-hidden="true" />
                      )}
                    </div>
                    <p className="font-display text-base font-bold text-slate-900">{p.titleVi}</p>
                    <p className="text-sm text-slate-600">{p.subtitleVi}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            <div className="p-3 sm:p-4 rounded-xl bg-sky-50/70 border border-sky-200/80">
              <p className="font-display text-sm sm:text-base font-bold text-slate-900">1. Nghe</p>
              <p className="text-sm text-slate-600 mt-0.5">10 câu · 5 Khiên</p>
            </div>
            <div className="p-3 sm:p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
              <p className="font-display text-sm sm:text-base font-bold text-slate-900">2. Đọc Viết</p>
              <p className="text-sm text-slate-600 mt-0.5">15 câu · 5 Khiên</p>
            </div>
            <div className="p-3 sm:p-4 rounded-xl bg-amber-50/70 border border-amber-200/80">
              <p className="font-display text-sm sm:text-base font-bold text-slate-900">3. Nói</p>
              <p className="text-sm text-slate-600 mt-0.5">4 phần · 5 Khiên</p>
            </div>
          </div>

          <button
            type="button"
            data-start="true"
            onClick={() => handleStart(paperIndex)}
            className="btn-3d w-full sm:w-auto min-h-[48px] px-6 py-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-base font-bold cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <Shield className="w-5 h-5" aria-hidden="true" />
            <span>Bắt đầu làm {paper.code}</span>
          </button>
        </div>

        {progress.mockHistory.length > 0 && (
          <div className="storybook-card p-5 space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Lịch sử thi thử ({progress.mockHistory.length} lần)
            </h2>
            <div className="divide-y divide-slate-100">
              {progress.mockHistory.map((rec) => (
                <div
                  key={rec.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
                >
                  <span className="text-slate-600 font-mono text-sm tabular-nums">
                    {new Date(rec.dateIso).toLocaleDateString('vi-VN')}
                    {rec.testTitle ? ` · ${rec.testTitle}` : ''}
                  </span>
                  <span className="text-slate-700 text-sm">
                    Nghe: {rec.listeningScore} ({rec.listeningShields}🛡️) · Đọc Viết: {rec.rwScore} ({rec.rwShields}🛡️) · Nói: {rec.speakingShields}🛡️
                  </span>
                  <span className="font-mono font-extrabold text-amber-700 tabular-nums">
                    {rec.totalShields} / 15 Khiên
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (phase === 'certificate' && lastResult) {
    const nextPaperIndex = (paperIndex + 1) % MOCK_TEST_PAPERS.length;
    const nextPaper = MOCK_TEST_PAPERS[nextPaperIndex];
    const mistakeCount = lastResult.reviewItems.filter((item) => !item.isCorrect).length;
    const visibleReview = onlyMistakes
      ? lastResult.reviewItems.filter((item) => !item.isCorrect)
      : lastResult.reviewItems;

    const renderShields = (count: number) =>
      Array.from({ length: 5 }).map((_, i) => (
        <Shield
          key={i}
          className={`w-5 h-5 ${i < count ? 'text-amber-500 fill-amber-400' : 'text-slate-200'}`}
          aria-hidden="true"
        />
      ));

    return (
      <div className="space-y-5 max-w-3xl mx-auto">
        <div className="storybook-card p-5 sm:p-8 text-center space-y-5">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 mx-auto">
            <Award className="w-9 h-9" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <p className="text-sm font-bold text-amber-700">
              CHỨNG NHẬN THI THỬ · {lastResult.paperTitle}
            </p>
            <h1 className="font-display text-3xl font-extrabold text-slate-900">
              Bạn đạt {lastResult.totalShields} / 15 Khiên!
            </h1>
            <p className="text-[15px] text-slate-600 max-w-xl mx-auto">
              {lastResult.readinessLabelVi}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <p className="text-sm font-semibold text-slate-600">
                Listening ({lastResult.listeningCorrect}/10)
              </p>
              <div className="flex items-center gap-1">{renderShields(lastResult.listeningShields)}</div>
              <p className="font-mono text-base font-bold text-slate-900 tabular-nums">
                {lastResult.listeningShields} / 5 Khiên
              </p>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <p className="text-sm font-semibold text-slate-600">
                Đọc & Viết ({lastResult.rwCorrect}/15)
              </p>
              <div className="flex items-center gap-1">{renderShields(lastResult.rwShields)}</div>
              <p className="font-mono text-base font-bold text-slate-900 tabular-nums">
                {lastResult.rwShields} / 5 Khiên
              </p>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <p className="text-sm font-semibold text-slate-600">Speaking (Tự đánh giá)</p>
              <div className="flex items-center gap-1">{renderShields(lastResult.speakingShields)}</div>
              <p className="font-mono text-base font-bold text-slate-900 tabular-nums">
                {lastResult.speakingShields} / 5 Khiên
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => handleStart(nextPaperIndex)}
              className="btn-3d min-h-[46px] px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-[15px] font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Thi tiếp {nextPaper.code} (Đề mới)</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase('intro')}
              className="min-h-[46px] px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-[15px] font-bold cursor-pointer"
            >
              Chọn đề & Lịch sử
            </button>
          </div>
        </div>

        {/* Detailed Answer Review Section */}
        <section className="storybook-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div>
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                Xem lại bài làm & đáp án chi tiết
              </h2>
              <p className="text-sm text-slate-600">
                Đúng {25 - mistakeCount}/25 câu · Cần xem lại {mistakeCount} câu
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowReview((v) => !v)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-sm font-bold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
              <span>{showReview ? 'Thu gọn' : 'Mở đáp án'}</span>
            </button>
          </div>

          {showReview && (
            <>
              <div className="grid grid-cols-2 sm:flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl sm:w-fit">
                <button
                  type="button"
                  onClick={() => setOnlyMistakes(false)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-sm font-bold cursor-pointer ${
                    !onlyMistakes ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Tất cả (25)
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyMistakes(true)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-sm font-bold cursor-pointer ${
                    onlyMistakes ? 'bg-white text-rose-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Chỉ câu sai ({mistakeCount})
                </button>
              </div>

              {visibleReview.length === 0 ? (
                <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-center text-base font-bold text-emerald-800">
                  Xuất sắc! Bạn trả lời đúng trọn vẹn 25/25 câu không sai câu nào!
                </div>
              ) : (
                <div className="space-y-3">
                  {visibleReview.map((item) => (
                    <div
                      key={item.id}
                      className={`p-4 rounded-xl border-2 space-y-1.5 ${
                        item.isCorrect
                          ? 'bg-emerald-50/40 border-emerald-200/80'
                          : 'bg-rose-50/50 border-rose-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <p className="text-sm font-bold text-slate-500">{item.section}</p>
                          <p className="text-[15px] font-bold text-slate-900 leading-snug">
                            {item.question}
                          </p>
                        </div>
                        {item.isCorrect ? (
                          <CheckCircle2
                            className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5"
                            aria-label="Đúng"
                          />
                        ) : (
                          <XCircle
                            className="w-5 h-5 text-rose-600 shrink-0 mt-0.5"
                            aria-label="Sai"
                          />
                        )}
                      </div>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                        <span className={item.isCorrect ? 'text-emerald-800 font-semibold' : 'text-rose-700 font-semibold'}>
                          Bạn chọn: <strong>{item.userAnswer}</strong>
                        </span>
                        {!item.isCorrect && (
                          <span className="text-emerald-800 font-semibold">
                            Đáp án đúng: <strong>{item.correctAnswer}</strong>
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-slate-700 leading-relaxed pt-0.5">
                        {item.explanationVi}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    );
  }

  const noteAudioId = `${paper.id}-note`;
  const noteListenCount = listenCounts[noteAudioId] ?? 0;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Exam Header Strip */}
      <div className="storybook-card p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-display text-base font-extrabold text-slate-900">
            {paper.code} · {paper.titleVi.replace(/^Đề Thi Thử \d+\s*—\s*/, '')}
          </span>
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-base font-extrabold text-slate-900 tabular-nums inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-sky-600" aria-hidden="true" />
              {formatTimer(secondsLeft)}
            </span>
            <button
              type="button"
              onClick={handleSubmitExam}
              className="min-h-[42px] px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap"
            >
              Nộp bài
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
          {(
            [
              { id: 'listening', mobile: '1. Nghe (10)', desktop: '1. Listening (10 câu)' },
              { id: 'rw', mobile: '2. Đọc Viết (15)', desktop: '2. Reading & Writing (15 câu)' },
              { id: 'speaking', mobile: '3. Nói (4)', desktop: '3. Speaking (4 mục)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                stopActiveAudio();
                setActivePaper(tab.id);
              }}
              className={`min-h-[42px] px-2 sm:px-3 py-2 text-sm font-bold rounded-lg cursor-pointer whitespace-nowrap text-center ${
                activePaper === tab.id ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              <span className="sm:hidden">{tab.mobile}</span>
              <span className="hidden sm:inline">{tab.desktop}</span>
            </button>
          ))}
        </div>
      </div>

      {activePaper === 'listening' && (
        <div className="storybook-card p-4 sm:p-6 space-y-6">
          {/* Speed Toggle Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <span className="text-sm font-bold text-slate-700 inline-flex items-center gap-1.5">
              <Gauge className="w-4 h-4 text-sky-600" aria-hidden="true" />
              Tốc độ giọng đọc:
            </span>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setSlowMode(false)}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-sm font-bold cursor-pointer ${
                  !slowMode ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                Chuẩn (1x)
              </button>
              <button
                type="button"
                onClick={() => setSlowMode(true)}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-sm font-bold cursor-pointer ${
                  slowMode ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                Nghe chậm (0.75x)
              </button>
            </div>
          </div>

          {/* Part A: Listening Note-taking */}
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-extrabold text-slate-900">
                {paper.listeningNote.title}
              </h2>
              <p className="text-sm text-slate-600">{paper.listeningNote.instructionVi}</p>
            </div>

            <div className="p-3.5 bg-sky-50/80 border border-sky-200 rounded-xl flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => handleToggleAudio(noteAudioId, paper.listeningNote.dialogue)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  activeAudioId === noteAudioId
                    ? 'bg-rose-600 hover:bg-rose-700 text-white'
                    : 'bg-sky-600 hover:bg-sky-700 text-white'
                }`}
              >
                {activeAudioId === noteAudioId ? (
                  <>
                    <Square className="w-4 h-4" aria-hidden="true" />
                    <span>Dừng băng Phần A</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>{noteListenCount === 0 ? 'Phát băng Phần A' : 'Nghe lại Phần A'}</span>
                  </>
                )}
              </button>
              <span className="text-sm font-mono font-bold text-slate-600 tabular-nums whitespace-nowrap">
                Đã nghe: {noteListenCount}/2 lượt
              </span>
            </div>

            {/* Cambridge Example Box */}
            <div className="px-4 py-3 rounded-xl bg-amber-50/80 border border-amber-200 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-bold text-amber-900">{paper.listeningNote.exampleLabel}:</span>
              <span className="font-mono font-extrabold text-slate-900 bg-white px-3 py-1 rounded-lg border border-amber-200">
                {paper.listeningNote.exampleValue}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {paper.listeningNote.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
                >
                  <label
                    htmlFor={`mock-${item.id}`}
                    className="text-sm font-bold text-slate-800 block"
                  >
                    {idx + 1}. {item.label}
                  </label>
                  <div className="flex items-center gap-2">
                    {item.prefix && (
                      <span className="text-sm font-bold text-slate-600 shrink-0">{item.prefix}</span>
                    )}
                    <input
                      id={`mock-${item.id}`}
                      type="text"
                      value={lPart2Inputs[item.id] ?? ''}
                      onChange={(e) =>
                        setLPart2Inputs((p) => ({ ...p, [item.id]: e.target.value }))
                      }
                      placeholder="Điền đáp án..."
                      className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-base font-semibold text-slate-900"
                    />
                    {item.suffix && (
                      <span className="text-sm font-bold text-slate-600 shrink-0">{item.suffix}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <hr className="border-slate-200" />

          {/* Part B: Listening MCQ */}
          <div className="space-y-4">
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Phần B — Listening Multiple Choice (5 câu)
            </h2>
            {paper.listeningMcq.map((q) => {
              const isPlaying = activeAudioId === q.id;
              const plays = listenCounts[q.id] ?? 0;
              return (
                <div
                  key={q.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="text-[15px] font-bold text-slate-900 leading-snug flex-1 min-w-[200px]">
                      {q.question}
                    </p>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm font-mono text-slate-500 tabular-nums">
                        {plays}/2
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleAudio(q.id, q.dialogue)}
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                          isPlaying
                            ? 'bg-rose-600 text-white'
                            : 'bg-sky-100 hover:bg-sky-200 text-sky-800'
                        }`}
                      >
                        {isPlaying ? (
                          <>
                            <Square className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Dừng</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-4 h-4" aria-hidden="true" />
                            <span>Nghe</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {q.options.map((opt) => (
                      <button
                        key={opt.letter}
                        type="button"
                        onClick={() => setLPart4Picks((p) => ({ ...p, [q.id]: opt.letter }))}
                        className={`min-h-[46px] p-3 rounded-xl border-2 text-[15px] font-bold cursor-pointer text-left sm:text-center flex sm:flex-col items-center gap-2 sm:gap-1 ${
                          lPart4Picks[q.id] === opt.letter
                            ? 'bg-sky-50 border-sky-600 text-sky-900'
                            : 'bg-white border-slate-200 text-slate-800'
                        }`}
                      >
                        <span className="text-xl" aria-hidden="true">
                          {opt.emoji}
                        </span>
                        <span>
                          {opt.letter}. {opt.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activePaper === 'rw' && (
        <div className="storybook-card p-4 sm:p-6 space-y-6">
          <div className="space-y-3">
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Phần A — Definitions Matching (5 câu)
            </h2>
            <div className="p-3.5 bg-sky-50/70 border border-sky-200/80 rounded-xl flex flex-wrap gap-2">
              {paper.rwDefinitions.wordBank.map((w) => (
                <span
                  key={w}
                  className="px-2.5 py-1 bg-white border border-sky-200 rounded-lg text-sm font-semibold text-sky-950"
                >
                  {w}
                </span>
              ))}
            </div>
            {paper.rwDefinitions.questions.map((q, idx) => (
              <div
                key={q.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <span className="text-[15px] text-slate-800 leading-relaxed">
                  <strong>{idx + 1}.</strong> {q.definition}
                </span>
                <select
                  aria-label={`Chọn từ cho câu ${idx + 1}`}
                  value={rwPart1Picks[q.id] ?? ''}
                  onChange={(e) => setRwPart1Picks((p) => ({ ...p, [q.id]: e.target.value }))}
                  className="min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-base font-semibold sm:w-48 shrink-0"
                >
                  <option value="">-- Chọn từ --</option>
                  {paper.rwDefinitions.wordBank.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <hr className="border-slate-200" />

          <div className="space-y-3">
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Phần B — Grammar Cloze: {paper.rwCloze.title}
            </h2>
            <div className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200 leading-[2.3] text-[15px] text-slate-800">
              {paper.rwCloze.segments.map((seg, idx) => {
                const q = paper.rwCloze.questions[idx];
                return (
                  <React.Fragment key={idx}>
                    <span>{seg}</span>
                    {q && (
                      <select
                        aria-label={`Thi thử R&W câu ${idx + 6}`}
                        value={rwPart4Picks[q.id] ?? ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setRwPart4Picks((p) => {
                            if (val === '') {
                              const next = { ...p };
                              delete next[q.id];
                              return next;
                            }
                            return { ...p, [q.id]: Number(val) };
                          });
                        }}
                        className="mx-1 min-h-[40px] px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-base font-bold text-sky-900"
                      >
                        <option value="">({idx + 6})</option>
                        {q.options.map((opt, oIdx) => (
                          <option key={oIdx} value={oIdx}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activePaper === 'speaking' && (
        <div className="storybook-card p-4 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-extrabold text-slate-900">
            Phần C — Tự đánh giá Speaking (4 phần chuẩn Cambridge)
          </h2>
          <p className="text-[15px] text-slate-600">
            Bạn hoặc ba mẹ đánh dấu những kỹ năng Speaking đã luyện nói trôi chảy hôm nay để hoàn tất thang 15 Khiên:
          </p>
          <div className="space-y-2.5">
            {paper.speakingChecklist.map((label, idx) => {
              const checked = speakingChecks.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setSpeakingChecks((prev) =>
                      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx],
                    )
                  }
                  className={`w-full min-h-[56px] p-4 rounded-xl border-2 text-left text-[15px] flex items-center gap-3 transition-colors cursor-pointer ${
                    checked
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300'
                  }`}
                >
                  <CheckCircle2
                    className={`w-5 h-5 shrink-0 ${checked ? 'text-emerald-600' : 'text-slate-300'}`}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Submit Reminder Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {activePaper === 'listening' && (
          <button
            type="button"
            onClick={() => {
              stopActiveAudio();
              setActivePaper('rw');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-[46px] px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-[15px] font-bold cursor-pointer ml-auto"
          >
            Sang phần 2: Đọc & Viết →
          </button>
        )}
        {activePaper === 'rw' && (
          <button
            type="button"
            onClick={() => {
              setActivePaper('speaking');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-[46px] px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-[15px] font-bold cursor-pointer ml-auto"
          >
            Sang phần 3: Nói →
          </button>
        )}
        {activePaper === 'speaking' && (
          <button
            type="button"
            onClick={handleSubmitExam}
            className="btn-3d min-h-[48px] px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-base font-bold cursor-pointer ml-auto"
          >
            Nộp bài & Xem đáp án 15 Khiên
          </button>
        )}
      </div>
    </div>
  );
}
