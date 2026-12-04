import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eye, Mic, Play, Square, Volume2 } from 'lucide-react';
import type { HanaProgress } from '../types/flyers';
import {
  SPEAKING_PART1_DIFFERENCES,
  SPEAKING_PART2,
  SPEAKING_PART3,
  SPEAKING_PART4_QUESTIONS,
} from '../data/examPractice';
import { playSfx, speakText } from '../utils/audio';

interface SpeakingPracticeProps {
  progress: HanaProgress;
  onRecordPartScore: (partKey: string, scorePercent: number) => void;
}

type SpeakingPartId = 1 | 2 | 3 | 4;

export default function SpeakingPractice({
  progress,
  onRecordPartScore,
}: SpeakingPracticeProps) {
  const [part, setPart] = useState<SpeakingPartId>(1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid grid-cols-4 sm:flex sm:flex-wrap items-center gap-1 sm:gap-1.5 p-1 bg-slate-100 rounded-xl w-full sm:w-fit">
          {([1, 2, 3, 4] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPart(p)}
              className={`px-2 sm:px-3.5 py-2.5 sm:py-2 text-[13px] sm:text-xs font-bold sm:font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap text-center ${
                part === p ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="hidden sm:inline">Speaking </span>Part {p}
            </button>
          ))}
        </div>

        <VoiceRecorderBar />
      </div>

      {part === 1 && (
        <SpeakingPart1View
          progress={progress}
          onComplete={() => onRecordPartScore('speaking-p1', 100)}
        />
      )}
      {part === 2 && (
        <SpeakingPart2View
          progress={progress}
          onComplete={() => onRecordPartScore('speaking-p2', 100)}
        />
      )}
      {part === 3 && (
        <SpeakingPart3View
          progress={progress}
          onComplete={() => onRecordPartScore('speaking-p3', 100)}
        />
      )}
      {part === 4 && (
        <SpeakingPart4View
          progress={progress}
          onComplete={() => onRecordPartScore('speaking-p4', 100)}
        />
      )}
    </div>
  );
}

function VoiceRecorderBar() {
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  useEffect(() => {
    return () => {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const startRecording = async () => {
    setErrorMsg(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setErrorMsg('Trình duyệt hiện chưa hỗ trợ thu âm micro.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
    } catch (err) {
      const isEmbedded = typeof window !== 'undefined' && window.self !== window.top;
      const errName = err instanceof DOMException ? err.name : '';
      if (isEmbedded && (errName === 'NotAllowedError' || errName === 'SecurityError')) {
        setErrorMsg(
          'Khung xem trước không bật sẵn micro. Hãy mở ứng dụng ở tab trình duyệt riêng để bấm thu âm nhé.',
        );
      } else {
        setErrorMsg('Hãy cho phép quyền micro khi trình duyệt hỏi để tự thu âm giọng nói nhé.');
      }
    }
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
    setRecording(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={recording ? stopRecording : startRecording}
        className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
          recording
            ? 'bg-rose-600 text-white hover:bg-rose-700'
            : 'bg-white border border-slate-200 text-slate-800 hover:bg-slate-50'
        }`}
      >
        {recording ? (
          <>
            <Square className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Dừng thu âm</span>
          </>
        ) : (
          <>
            <Mic className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
            <span>Tự thu âm giọng nói</span>
          </>
        )}
      </button>

      {audioUrl && (
        <audio controls src={audioUrl} className="h-8 max-w-[200px]" aria-label="Bản thu âm của bạn" />
      )}
      {errorMsg && <span className="text-xs text-amber-700">{errorMsg}</span>}
    </div>
  );
}

function CampSceneSvg({ variant }: { variant: 'examiner' | 'hana' }) {
  const isExaminer = variant === 'examiner';
  return (
    <svg viewBox="0 0 420 250" className="w-full h-auto block rounded-xl border border-slate-200">
      {/* Sky */}
      <rect x="0" y="0" width="420" height="125" fill="#E0F2FE" />
      {/* Diff 2: Sun vs Rainbow */}
      {isExaminer ? (
        <circle cx="355" cy="45" r="24" fill="#FACC15" stroke="#EAB308" strokeWidth="3" />
      ) : (
        <g>
          <path d="M 285 110 A 60 60 0 0 1 405 110" fill="none" stroke="#EF4444" strokeWidth="6" />
          <path d="M 291 110 A 54 54 0 0 1 399 110" fill="none" stroke="#F59E0B" strokeWidth="6" />
          <path d="M 297 110 A 48 48 0 0 1 393 110" fill="none" stroke="#10B981" strokeWidth="6" />
          <path d="M 303 110 A 42 42 0 0 1 387 110" fill="none" stroke="#3B82F6" strokeWidth="6" />
        </g>
      )}
      {/* Grass & River */}
      <rect x="0" y="120" width="420" height="130" fill="#BBF7D0" />
      <rect x="0" y="185" width="420" height="55" fill="#7DD3FC" />

      {/* Diff 1: Green Tent vs Yellow Tent */}
      <polygon
        points="40,175 95,100 150,175"
        fill={isExaminer ? '#16A34A' : '#EAB308'}
        stroke="#1E293B"
        strokeWidth="2.5"
      />
      <polygon points="82,175 95,136 108,175" fill="#1E293B" opacity="0.25" />

      {/* Fence + Diff 5: Bird vs Cat */}
      <rect x="170" y="140" width="90" height="10" fill="#92400E" />
      <rect x="180" y="132" width="8" height="40" fill="#92400E" />
      <rect x="242" y="132" width="8" height="40" fill="#92400E" />
      <text x="215" y="136" textAnchor="middle" fontSize="24">
        {isExaminer ? '🐦' : '🐱'}
      </text>

      {/* Bench + Diff 4: Red Rucksack vs Blue Rucksack */}
      <rect x="285" y="152" width="75" height="12" rx="3" fill="#78350F" />
      <rect
        x="368"
        y="138"
        width="30"
        height="34"
        rx="6"
        fill={isExaminer ? '#EF4444' : '#0284C7'}
        stroke="#1E293B"
        strokeWidth="2"
      />

      {/* Boy + Diff 6: Hat vs No Hat */}
      <circle cx="315" cy="128" r="11" fill="#FDE68A" stroke="#1E293B" strokeWidth="1.5" />
      <rect x="307" y="139" width="16" height="18" rx="4" fill="#2563EB" />
      {isExaminer && (
        <g>
          <path d="M 303 123 Q 315 110 327 123 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="1.5" />
          <line x1="300" y1="123" x2="332" y2="123" stroke="#1E293B" strokeWidth="2" />
        </g>
      )}

      {/* Diff 3: 2 Ducks vs 3 Ducks */}
      <text x="105" y="218" fontSize="22">🦆</text>
      <text x="175" y="222" fontSize="22">🦆</text>
      {!isExaminer && <text x="245" y="216" fontSize="22">🦆</text>}
    </svg>
  );
}

function SpeakingPart1View({
  progress,
  onComplete,
}: {
  progress: HanaProgress;
  onComplete: () => void;
}) {
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const toggleFound = (id: string) => {
    const next = foundIds.includes(id) ? foundIds.filter((x) => x !== id) : [...foundIds, id];
    setFoundIds(next);
    if (next.length === 6) {
      playSfx('victory', progress.muted);
      onComplete();
    } else {
      playSfx('correct', progress.muted);
    }
  };

  return (
    <div className="storybook-card p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Speaking Part 1 — Find 6 Differences (Tìm 6 điểm khác biệt)
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Nghe câu mô tả của giám khảo về Tranh A, sau đó bé nói to điểm khác biệt trong Tranh B của mình!
          </p>
        </div>
        <span className="font-mono text-sm font-bold text-sky-700 tabular-nums">
          Đã tập: {foundIds.length}/6 điểm
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-bold text-slate-700">Tranh A — Giám khảo (Examiner’s Picture)</p>
          <CampSceneSvg variant="examiner" />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-bold text-sky-800">Tranh B — Của thí sinh (Candidate’s Picture)</p>
          <CampSceneSvg variant="hana" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {SPEAKING_PART1_DIFFERENCES.map((d, idx) => {
          const isFound = foundIds.includes(d.id);
          const isShown = revealedIds.includes(d.id);
          return (
            <div key={d.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">
                  {idx + 1}. Giám khảo: “{d.examinerSays}”
                </p>
                <button
                  type="button"
                  aria-label={`Nghe giám khảo câu ${idx + 1}`}
                  onClick={() =>
                    speakText(d.examinerSays, { rate: progress.speechRate, muted: progress.muted })
                  }
                  className="p-1.5 rounded-lg bg-sky-100 text-sky-700 hover:bg-sky-200 shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {isShown && (
                <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5">
                  <strong>Câu mẫu:</strong> {d.hanaSample} <span className="text-slate-500">({d.labelVi})</span>
                </p>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setRevealedIds((p) => (p.includes(d.id) ? p : [...p, d.id]))
                  }
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  Xem câu mẫu
                </button>
                <button
                  type="button"
                  onClick={() => toggleFound(d.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    isFound
                      ? 'bg-emerald-600 text-white'
                      : 'bg-sky-600 text-white hover:bg-sky-700'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {isFound ? 'Đã nói tốt' : 'Đánh dấu đã nói'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SpeakingPart2View({
  progress,
  onComplete,
}: {
  progress: HanaProgress;
  onComplete: () => void;
}) {
  const [revealed, setRevealed] = useState<number[]>([]);

  return (
    <div className="storybook-card p-6 space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">{SPEAKING_PART2.title}</h2>
        <p className="text-sm text-slate-600 mt-1">
          Luyện 2 chiều chuẩn Cambridge: trước tiên bé trả lời câu hỏi về thẻ của mình, sau đó nhìn gợi ý để đặt 5 câu hỏi cho giám khảo.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-5 rounded-xl border border-sky-200 bg-sky-50/50 space-y-3">
          <h3 className="font-display text-base font-bold text-sky-950">{SPEAKING_PART2.hanaCardTitle}</h3>
          <div className="divide-y divide-sky-100 bg-white rounded-xl border border-sky-100">
            {SPEAKING_PART2.hanaFacts.map((f) => (
              <div key={f.label} className="px-4 py-3 flex items-center justify-between text-sm">
                <span className="text-slate-600">{f.label}</span>
                <span className="font-bold text-slate-900">{f.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-xl border border-amber-200 bg-amber-50/50 space-y-3">
          <h3 className="font-display text-base font-bold text-amber-950">{SPEAKING_PART2.examinerCardTitle}</h3>
          <div className="space-y-2.5">
            {SPEAKING_PART2.askPrompts.map((p, idx) => {
              const isOpen = revealed.includes(idx);
              return (
                <div key={idx} className="p-3.5 bg-white rounded-xl border border-amber-200/80 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {idx + 1}. Gợi ý: {p.cue}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (!isOpen) setRevealed((prev) => [...prev, idx]);
                        speakText(p.examinerAnswer, {
                          rate: progress.speechRate,
                          muted: progress.muted,
                        });
                        if (revealed.length + 1 >= SPEAKING_PART2.askPrompts.length) onComplete();
                      }}
                      className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3 h-3" aria-hidden="true" />
                      Hỏi & Nghe đáp
                    </button>
                  </div>
                  {isOpen && (
                    <div className="text-xs space-y-1 pt-1 border-t border-slate-100">
                      <p className="text-sky-800">
                        <strong>Câu hỏi mẫu:</strong> {p.sampleQuestion}
                      </p>
                      <p className="text-emerald-800">
                        <strong>Giám khảo trả lời:</strong> “{p.examinerAnswer}”
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function SpeakingPart3View({
  progress,
  onComplete,
}: {
  progress: HanaProgress;
  onComplete: () => void;
}) {
  const [showModels, setShowModels] = useState(false);

  return (
    <div className="storybook-card p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">{SPEAKING_PART3.title}</h2>
          <p className="text-sm text-slate-600 mt-1">
            Nghe giám khảo kể mở đầu Tranh 1, sau đó bé kể tiếp diễn biến từ Tranh 2 đến Tranh 5 bằng thì Hiện tại tiếp diễn hoặc Quá khứ đơn.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            speakText(SPEAKING_PART3.examinerStarter, {
              rate: progress.speechRate,
              muted: progress.muted,
            })
          }
          className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Volume2 className="w-4 h-4" aria-hidden="true" />
          Nghe giám khảo kể Tranh 1
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {SPEAKING_PART3.panels.map((panel) => (
          <div key={panel.number} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3">
            <div className="space-y-2 text-center">
              <div className="font-mono text-xs font-bold text-sky-700">Tranh {panel.number}</div>
              <div className="text-4xl py-2" aria-hidden="true">
                {panel.emoji}
              </div>
              <h3 className="font-display text-base font-bold text-slate-900">{panel.title}</h3>
              <p className="text-xs text-slate-600">{panel.keywords.join(' · ')}</p>
            </div>
            {showModels && (
              <p className="text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200 leading-relaxed">
                {panel.modelSentence}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setShowModels((s) => !s)}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Eye className="w-4 h-4" aria-hidden="true" />
          {showModels ? 'Ẩn câu kể mẫu' : 'Xem câu kể mẫu 5 tranh'}
        </button>
        <button
          type="button"
          onClick={() => {
            playSfx('victory', progress.muted);
            onComplete();
          }}
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          Bạn đã kể xong câu chuyện!
        </button>
      </div>
    </div>
  );
}

function SpeakingPart4View({
  progress,
  onComplete,
}: {
  progress: HanaProgress;
  onComplete: () => void;
}) {
  const [practisedIds, setPractisedIds] = useState<string[]>([]);
  const [shownIds, setShownIds] = useState<string[]>([]);

  const markDone = (id: string) => {
    const next = practisedIds.includes(id) ? practisedIds : [...practisedIds, id];
    setPractisedIds(next);
    playSfx('correct', progress.muted);
    if (next.length >= 4) onComplete();
  };

  return (
    <div className="storybook-card p-6 space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">
          Speaking Part 4 — Personal Questions (Câu hỏi cá nhân)
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Bấm nghe câu hỏi của giám khảo, trả lời thành câu hoàn chỉnh (2–3 câu là tuyệt nhất!) và tự thu âm nghe lại.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SPEAKING_PART4_QUESTIONS.map((q, idx) => {
          const isDone = practisedIds.includes(q.id);
          const isShown = shownIds.includes(q.id);
          return (
            <div key={q.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-bold text-slate-900">
                  {idx + 1}. {q.question}
                </p>
                <button
                  type="button"
                  aria-label={`Nghe câu hỏi ${idx + 1}`}
                  onClick={() =>
                    speakText(q.question, { rate: progress.speechRate, muted: progress.muted })
                  }
                  className="p-2 rounded-lg bg-sky-100 text-sky-700 hover:bg-sky-200 shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {isShown && (
                <p className="text-xs text-slate-700 bg-white p-3 rounded-lg border border-slate-200 leading-relaxed">
                  <strong>Gợi ý trả lời:</strong> “{q.sampleAnswer}”
                </p>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShownIds((p) => (p.includes(q.id) ? p : [...p, q.id]))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Xem gợi ý
                </button>
                <button
                  type="button"
                  onClick={() => markDone(q.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    isDone ? 'bg-emerald-600 text-white' : 'bg-sky-600 text-white hover:bg-sky-700'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {isDone ? 'Đã trả lời' : 'Hoàn thành câu này'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
