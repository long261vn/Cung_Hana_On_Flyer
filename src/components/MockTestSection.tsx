import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Clock, RotateCcw, Shield, Volume2 } from 'lucide-react';
import type { HanaProgress, MockTestRecord } from '../types/flyers';
import { LISTENING_PART2, LISTENING_PART4, RW_PART1, RW_PART4 } from '../data/examPractice';
import { playSfx, speakDialogue, stopSpeaking } from '../utils/audio';
import { calculateTotalMockShields, isAnswerCorrect } from '../utils/scoring';

interface MockTestSectionProps {
  progress: HanaProgress;
  onSaveMockResult: (record: MockTestRecord) => void;
}

type MockPhase = 'intro' | 'running' | 'certificate';

const SPEAKING_CHECKLIST = [
  'Part 1: Con đã tìm và mô tả rõ ít nhất 4–6 điểm khác biệt giữa hai bức tranh.',
  'Part 2: Con đã trả lời được thông tin và tự đặt câu hỏi đầy đủ cho giám khảo.',
  'Part 3: Con đã kể được câu chuyện mạch lạc nối tiếp qua các bức tranh.',
  'Part 4: Con đã trả lời câu hỏi cá nhân thành câu hoàn chỉnh, rõ ràng và tự tin.',
];

export default function MockTestSection({
  progress,
  onSaveMockResult,
}: MockTestSectionProps) {
  const [phase, setPhase] = useState<MockPhase>('intro');
  const [secondsLeft, setSecondsLeft] = useState(20 * 60);
  const [activePaper, setActivePaper] = useState<'listening' | 'rw' | 'speaking'>('listening');

  // Listening (10 questions: 5 from Part 2 + 5 from Part 4)
  const [lPart2Inputs, setLPart2Inputs] = useState<Record<string, string>>({});
  const [lPart4Picks, setLPart4Picks] = useState<Record<string, 'A' | 'B' | 'C'>>({});

  // Reading & Writing (15 questions: 5 from Part 1 + 10 from Part 4)
  const rwPart1Slice = RW_PART1.questions.slice(0, 5);
  const [rwPart1Picks, setRwPart1Picks] = useState<Record<string, string>>({});
  const [rwPart4Picks, setRwPart4Picks] = useState<Record<string, number>>({});

  // Speaking self-assessment (4 milestones)
  const [speakingChecks, setSpeakingChecks] = useState<number[]>([]);

  const [lastResult, setLastResult] = useState<{
    listeningCorrect: number;
    rwCorrect: number;
    listeningShields: number;
    rwShields: number;
    speakingShields: number;
    totalShields: number;
    readinessLabelVi: string;
  } | null>(null);

  useEffect(() => {
    if (phase !== 'running') return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleStart = () => {
    setLPart2Inputs({});
    setLPart4Picks({});
    setRwPart1Picks({});
    setRwPart4Picks({});
    setSpeakingChecks([]);
    setSecondsLeft(20 * 60);
    setActivePaper('listening');
    setPhase('running');
  };

  const handleSubmitExam = () => {
    stopSpeaking();
    const l2Correct = LISTENING_PART2.items.filter((i) =>
      isAnswerCorrect(lPart2Inputs[i.id] ?? '', i.acceptedAnswers),
    ).length;
    const l4Correct = LISTENING_PART4.filter((q) => lPart4Picks[q.id] === q.correctLetter).length;
    const listeningCorrect = l2Correct + l4Correct;

    const rw1Correct = rwPart1Slice.filter((q) => rwPart1Picks[q.id] === q.answer).length;
    const rw4Correct = RW_PART4.questions.filter(
      (q) => rwPart4Picks[q.id] === q.correctIndex,
    ).length;
    const rwCorrect = rw1Correct + rw4Correct;

    const computed = calculateTotalMockShields({
      listeningCorrect,
      listeningTotal: 10,
      rwCorrect,
      rwTotal: 15,
      speakingChecklistCount: speakingChecks.length,
      speakingChecklistTotal: SPEAKING_CHECKLIST.length,
    });

    const record: MockTestRecord = {
      id: `mock-${Date.now()}`,
      dateIso: new Date().toISOString(),
      listeningShields: computed.listeningShields,
      rwShields: computed.rwShields,
      speakingShields: computed.speakingShields,
      totalShields: computed.totalShields,
      listeningScore: `${listeningCorrect}/10`,
      rwScore: `${rwCorrect}/15`,
    };

    onSaveMockResult(record);
    setLastResult({
      listeningCorrect,
      rwCorrect,
      ...computed,
    });
    playSfx('victory', progress.muted);
    setPhase('certificate');
  };

  if (phase === 'intro') {
    return (
      <div className="space-y-6">
        <div className="storybook-card p-6 sm:p-8 space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-amber-700">
              Mô phỏng phòng thi chuẩn Cambridge A2 Flyers · Quy đổi 15 Khiên
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Phòng Thi Thử 15 Khiên cùng Hana
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
              Bài thi thử tổng hợp 20 phút gồm đầy đủ 3 phần: <strong>Listening (10 câu)</strong>,{' '}
              <strong>Reading & Writing (15 câu)</strong> và <strong>Speaking (4 tiêu chí)</strong>. Sau khi nộp bài, bạn sẽ nhận ngay Chứng nhận Khiên (tối đa 15 khiên)!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-100">
              <p className="font-display font-bold text-slate-900">1. Listening</p>
              <p className="text-xs text-slate-600 mt-1">10 câu hỏi · Tối đa 5 Khiên</p>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-100">
              <p className="font-display font-bold text-slate-900">2. Reading & Writing</p>
              <p className="text-xs text-slate-600 mt-1">15 câu hỏi · Tối đa 5 Khiên</p>
            </div>
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-100">
              <p className="font-display font-bold text-slate-900">3. Speaking</p>
              <p className="text-xs text-slate-600 mt-1">Tự đánh giá 4 phần · Tối đa 5 Khiên</p>
            </div>
          </div>

          <button
            type="button"
            data-start="true"
            onClick={handleStart}
            className="px-6 py-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold cursor-pointer inline-flex items-center gap-2"
          >
            <Shield className="w-4 h-4" aria-hidden="true" />
            <span>Bắt đầu làm đề thi thử</span>
          </button>
        </div>

        {progress.mockHistory.length > 0 && (
          <div className="storybook-card p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Lịch sử thi thử gần đây ({progress.mockHistory.length} lần)
            </h2>
            <div className="divide-y divide-slate-100">
              {progress.mockHistory.map((rec) => (
                <div key={rec.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="text-slate-600 font-mono text-xs tabular-nums">
                    {new Date(rec.dateIso).toLocaleDateString('vi-VN')}
                  </span>
                  <span className="text-slate-700 text-xs">
                    Listening: {rec.listeningScore} ({rec.listeningShields}🛡️) · R&W: {rec.rwScore} ({rec.rwShields}🛡️) · Speaking: {rec.speakingShields}🛡️
                  </span>
                  <span className="font-mono font-bold text-amber-700 tabular-nums">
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
    const renderShields = (count: number) =>
      Array.from({ length: 5 }).map((_, i) => (
        <Shield
          key={i}
          className={`w-5 h-5 ${i < count ? 'text-amber-500 fill-amber-400' : 'text-slate-200'}`}
          aria-hidden="true"
        />
      ));

    return (
      <div className="storybook-card p-6 sm:p-10 text-center space-y-6 max-w-3xl mx-auto">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 mx-auto">
          <Award className="w-9 h-9" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-amber-700">CHỨNG NHẬN THI THỬ CAMBRIDGE A2 FLYERS</p>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            Bạn đạt {lastResult.totalShields} / 15 Khiên!
          </h1>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">{lastResult.readinessLabelVi}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
            <p className="text-xs font-semibold text-slate-500">Listening ({lastResult.listeningCorrect}/10)</p>
            <div className="flex items-center gap-1">{renderShields(lastResult.listeningShields)}</div>
            <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
              {lastResult.listeningShields} / 5 Khiên
            </p>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
            <p className="text-xs font-semibold text-slate-500">Reading & Writing ({lastResult.rwCorrect}/15)</p>
            <div className="flex items-center gap-1">{renderShields(lastResult.rwShields)}</div>
            <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
              {lastResult.rwShields} / 5 Khiên
            </p>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
            <p className="text-xs font-semibold text-slate-500">Speaking (Tự đánh giá)</p>
            <div className="flex items-center gap-1">{renderShields(lastResult.speakingShields)}</div>
            <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
              {lastResult.speakingShields} / 5 Khiên
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleStart}
            className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Thi lại đề mới
          </button>
          <button
            type="button"
            onClick={() => setPhase('intro')}
            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-sm font-semibold cursor-pointer"
          >
            Xem lịch sử thi thử
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Exam Header Strip */}
      <div className="storybook-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
          {(
            [
              { id: 'listening', label: '1. Listening (10 câu)' },
              { id: 'rw', label: '2. Reading & Writing (15 câu)' },
              { id: 'speaking', label: '3. Speaking (4 mục)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActivePaper(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer whitespace-nowrap ${
                activePaper === tab.id ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-sm font-bold text-slate-900 tabular-nums inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-sky-600" aria-hidden="true" />
            {formatTimer(secondsLeft)}
          </span>
          <button
            type="button"
            onClick={handleSubmitExam}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            Nộp bài & Tính Khiên
          </button>
        </div>
      </div>

      {activePaper === 'listening' && (
        <div className="storybook-card p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Phần A — Listening Note-Taking (5 câu)
              </h2>
              <p className="text-xs text-slate-600">Nghe thầy giáo thông báo và điền từ/số còn thiếu.</p>
            </div>
            <button
              type="button"
              onClick={() =>
                speakDialogue(LISTENING_PART2.dialogue, {
                  rate: progress.speechRate,
                  muted: progress.muted,
                })
              }
              className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              Phát băng Phần A
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {LISTENING_PART2.items.map((item, idx) => (
              <div key={item.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5">
                <label htmlFor={`mock-${item.id}`} className="text-xs font-semibold text-slate-800 block">
                  {idx + 1}. {item.label}
                </label>
                <input
                  id={`mock-${item.id}`}
                  type="text"
                  value={lPart2Inputs[item.id] ?? ''}
                  onChange={(e) =>
                    setLPart2Inputs((p) => ({ ...p, [item.id]: e.target.value }))
                  }
                  placeholder="Điền đáp án..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold"
                />
              </div>
            ))}
          </div>

          <hr className="border-slate-200" />

          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Phần B — Listening Multiple Choice (5 câu)
            </h2>
            {LISTENING_PART4.map((q) => (
              <div key={q.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">{q.question}</p>
                  <button
                    type="button"
                    onClick={() =>
                      speakDialogue(q.dialogue, {
                        rate: progress.speechRate,
                        muted: progress.muted,
                      })
                    }
                    className="px-3 py-1.5 bg-sky-100 text-sky-800 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Nghe
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {q.options.map((opt) => (
                    <button
                      key={opt.letter}
                      type="button"
                      onClick={() =>
                        setLPart4Picks((p) => ({ ...p, [q.id]: opt.letter }))
                      }
                      className={`p-2.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                        lPart4Picks[q.id] === opt.letter
                          ? 'bg-sky-50 border-sky-600 text-sky-900'
                          : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      {opt.letter}. {opt.emoji} {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activePaper === 'rw' && (
        <div className="storybook-card p-6 space-y-6">
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Phần A — Definitions Matching (5 câu)
            </h2>
            {rwPart1Slice.map((q, idx) => (
              <div key={q.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-sm text-slate-800">
                  <strong>{idx + 1}.</strong> {q.definition}
                </span>
                <select
                  aria-label={`Chọn từ cho câu ${idx + 1}`}
                  value={rwPart1Picks[q.id] ?? ''}
                  onChange={(e) =>
                    setRwPart1Picks((p) => ({ ...p, [q.id]: e.target.value }))
                  }
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold sm:w-44"
                >
                  <option value="">-- Chọn từ --</option>
                  {RW_PART1.wordBank.map((w) => (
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
            <h2 className="font-display text-lg font-bold text-slate-900">
              Phần B — Grammar Cloze: Amazing Swans (10 câu)
            </h2>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 leading-loose text-sm text-slate-800">
              {RW_PART4.segments.map((seg, idx) => {
                const q = RW_PART4.questions[idx];
                return (
                  <React.Fragment key={idx}>
                    <span>{seg}</span>
                    {q && (
                      <select
                        aria-label={`Thi thử R&W câu ${idx + 6}`}
                        value={rwPart4Picks[q.id] ?? ''}
                        onChange={(e) =>
                          setRwPart4Picks((p) => ({ ...p, [q.id]: Number(e.target.value) }))
                        }
                        className="mx-1 px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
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
        <div className="storybook-card p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Phần C — Bảng tự đánh giá Speaking (4 phần chuẩn Cambridge)
          </h2>
          <p className="text-sm text-slate-600">
            Bé hoặc ba mẹ đánh dấu những kỹ năng Speaking bé đã luyện nói thành thạo hôm nay để hoàn tất thang 15 Khiên:
          </p>
          <div className="space-y-2.5">
            {SPEAKING_CHECKLIST.map((label, idx) => {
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
                  className={`w-full p-4 rounded-xl border text-left text-sm flex items-center gap-3 transition-colors cursor-pointer ${
                    checked
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold'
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
    </div>
  );
}
