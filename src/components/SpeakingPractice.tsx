import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eye, Mic, Play, Square, Volume2 } from 'lucide-react';
import type { HanaProgress } from '../types/flyers';
import {
  SPEAKING_PART1_DIFFERENCES,
  SPEAKING_PART2,
  SPEAKING_PART3_STORIES,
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
              className={`min-h-[42px] px-2 sm:px-3.5 py-2 text-sm font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap text-center ${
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

  const [selfChecks, setSelfChecks] = useState<number[]>([]);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={recording ? stopRecording : startRecording}
          className={`min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
            recording
              ? 'bg-rose-600 text-white hover:bg-rose-700'
              : 'bg-white border border-slate-200 text-slate-800 hover:bg-slate-50'
          }`}
        >
          {recording ? (
            <>
              <Square className="w-4 h-4" aria-hidden="true" />
              <span>Dừng thu âm</span>
            </>
          ) : (
            <>
              <Mic className="w-4 h-4 text-rose-600" aria-hidden="true" />
              <span>Tự thu âm giọng nói</span>
            </>
          )}
        </button>

        {audioUrl && (
          <audio controls src={audioUrl} className="h-9 max-w-[210px]" aria-label="Bản thu âm của bạn" />
        )}
        {errorMsg && <span className="text-sm text-amber-700">{errorMsg}</span>}
      </div>

      {audioUrl && (
        <div className="p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200 flex flex-wrap items-center gap-2 text-[13px]">
          <span className="font-bold text-emerald-900">Tự kiểm tra khi nghe lại:</span>
          {['Rõ âm cuối (-s/-ed)', 'Nói trọn câu', 'Tự tin, không ngập ngừng'].map((tip, i) => {
            const on = selfChecks.includes(i);
            return (
              <button
                key={tip}
                type="button"
                onClick={() =>
                  setSelfChecks((prev) =>
                    prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i],
                  )
                }
                className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition-colors ${
                  on
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-white border-emerald-200 text-emerald-900'
                }`}
              >
                {on ? '✓ ' : ''}
                {tip}
              </button>
            );
          })}
        </div>
      )}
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

      {/* Fence + Diff 5: Vector Bird vs Vector Cat */}
      <rect x="170" y="140" width="90" height="10" fill="#92400E" />
      <rect x="180" y="132" width="8" height="40" fill="#92400E" />
      <rect x="242" y="132" width="8" height="40" fill="#92400E" />
      {isExaminer ? (
        <g transform="translate(215, 128)" aria-label="Small blue bird on fence">
          <ellipse cx="0" cy="4" rx="12" ry="8" fill="#0284C7" stroke="#0C4A6E" strokeWidth="1.5" />
          <circle cx="9" cy="-2" r="6" fill="#0284C7" stroke="#0C4A6E" strokeWidth="1.5" />
          <polygon points="14,-2 21,0 14,3" fill="#F59E0B" />
          <circle cx="11" cy="-3" r="1.4" fill="#FFFFFF" />
          <path d="M -11 2 L -19 -2 L -16 6 Z" fill="#0369A1" />
          <path d="M -3 3 Q 2 8 6 2" fill="none" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" />
        </g>
      ) : (
        <g transform="translate(215, 124)" aria-label="Friendly orange cat on fence">
          <path d="M 10 12 Q 24 4 19 -6" fill="none" stroke="#F97316" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="0" cy="8" rx="11" ry="9" fill="#F97316" stroke="#9A3412" strokeWidth="1.5" />
          <circle cx="0" cy="-4" r="9" fill="#FB923C" stroke="#9A3412" strokeWidth="1.5" />
          <polygon points="-8,-9 -6,-18 0,-11" fill="#F97316" stroke="#9A3412" strokeWidth="1.2" />
          <polygon points="8,-9 6,-18 0,-11" fill="#F97316" stroke="#9A3412" strokeWidth="1.2" />
          <circle cx="-3" cy="-5" r="1.4" fill="#0F172A" />
          <circle cx="3" cy="-5" r="1.4" fill="#0F172A" />
          <polygon points="-1.8,-2 1.8,-2 0,0" fill="#EC4899" />
        </g>
      )}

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

      {/* Diff 3: 2 Vector Ducks vs 3 Vector Ducks */}
      {(isExaminer ? [115, 190] : [115, 190, 265]).map((dx) => (
        <g key={dx} transform={`translate(${dx}, 214)`}>
          <ellipse cx="0" cy="5" rx="14" ry="7" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
          <circle cx="9" cy="-3" r="6" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
          <polygon points="14,-3 21,-1 14,2" fill="#F97316" />
          <circle cx="11" cy="-4" r="1.3" fill="#0F172A" />
          <path d="M -5 5 Q 1 8 6 4" fill="none" stroke="#CA8A04" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      ))}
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
            Nghe câu mô tả của giám khảo về Tranh A, sau đó bạn nói to điểm khác biệt trong Tranh B của mình!
          </p>
        </div>
        <span className="font-mono text-sm font-bold text-sky-700 tabular-nums">
          Đã tập: {foundIds.length}/6 điểm
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <p className="text-sm font-bold text-slate-700">Tranh A — Giám khảo (Examiner’s Picture)</p>
          <CampSceneSvg variant="examiner" />
        </div>
        <div className="space-y-1.5">
          <p className="text-sm font-bold text-sky-800">Tranh B — Của thí sinh (Candidate’s Picture)</p>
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
                <p className="text-[15px] font-semibold text-slate-900">
                  {idx + 1}. Giám khảo: “{d.examinerSays}”
                </p>
                <button
                  type="button"
                  aria-label={`Nghe giám khảo câu ${idx + 1}`}
                  onClick={() =>
                    speakText(d.examinerSays, { rate: progress.speechRate, muted: progress.muted })
                  }
                  className="min-h-[40px] min-w-[40px] p-2 rounded-xl bg-sky-100 text-sky-700 hover:bg-sky-200 shrink-0 cursor-pointer flex items-center justify-center"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {isShown && (
                <p className="text-sm text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                  <strong>Câu mẫu:</strong> {d.hanaSample} <span className="text-slate-600">({d.labelVi})</span>
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setRevealedIds((p) => (p.includes(d.id) ? p : [...p, d.id]))
                  }
                  className="min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-4 h-4" aria-hidden="true" />
                  Xem câu mẫu
                </button>
                <button
                  type="button"
                  onClick={() => toggleFound(d.id)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                    isFound
                      ? 'bg-emerald-600 text-white'
                      : 'bg-sky-600 text-white hover:bg-sky-700'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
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
  const [shownCardA, setShownCardA] = useState<number[]>([]);

  return (
    <div className="storybook-card p-4 sm:p-6 space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">{SPEAKING_PART2.title}</h2>
        <p className="text-sm text-slate-600 mt-1">
          Luyện 2 chiều chuẩn Cambridge: trước tiên bấm nghe giám khảo hỏi về thẻ của bạn để tự trả lời, sau đó đặt 5 câu hỏi cho giám khảo.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-4 sm:p-5 rounded-xl border border-sky-200 bg-sky-50/50 space-y-3">
          <h3 className="font-display text-base font-bold text-sky-950">{SPEAKING_PART2.hanaCardTitle}</h3>
          <div className="space-y-2.5">
            {SPEAKING_PART2.hanaFacts.map((f, idx) => {
              const isShown = shownCardA.includes(idx);
              return (
                <div key={f.label} className="p-3.5 bg-white rounded-xl border border-sky-100 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm">
                      <span className="text-slate-600">{f.label}: </span>
                      <strong className="text-slate-900 text-[15px]">{f.value}</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!isShown) setShownCardA((prev) => [...prev, idx]);
                        speakText(f.examinerQuestion, {
                          rate: progress.speechRate,
                          muted: progress.muted,
                        });
                      }}
                      className="min-h-[40px] px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                      <span>Nghe câu hỏi</span>
                    </button>
                  </div>
                  {isShown && (
                    <div className="text-sm space-y-1 pt-2 border-t border-slate-100">
                      <p className="text-sky-900">
                        <strong>Giám khảo hỏi:</strong> “{f.examinerQuestion}”
                      </p>
                      <p className="text-emerald-800">
                        <strong>Câu trả lời mẫu:</strong> “{f.sampleAnswer}”
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-xl border border-amber-200 bg-amber-50/50 space-y-3">
          <h3 className="font-display text-base font-bold text-amber-950">{SPEAKING_PART2.examinerCardTitle}</h3>
          <div className="space-y-2.5">
            {SPEAKING_PART2.askPrompts.map((p, idx) => {
              const isOpen = revealed.includes(idx);
              return (
                <div key={idx} className="p-3.5 bg-white rounded-xl border border-amber-200/80 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[15px] font-bold text-slate-900">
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
                      className="min-h-[40px] px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      Hỏi & Nghe đáp
                    </button>
                  </div>
                  {isOpen && (
                    <div className="text-sm space-y-1 pt-2 border-t border-slate-100">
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
  const [storyIdx, setStoryIdx] = useState(0);
  const [showModels, setShowModels] = useState(false);

  const story = SPEAKING_PART3_STORIES[storyIdx] ?? SPEAKING_PART3_STORIES[0];

  return (
    <div className="storybook-card p-4 sm:p-6 space-y-5">
      <div className="grid grid-cols-2 sm:flex items-center gap-1.5 p-1 bg-amber-100/80 rounded-xl w-full sm:w-fit">
        {SPEAKING_PART3_STORIES.map((st, idx) => (
          <button
            key={st.id}
            type="button"
            onClick={() => {
              setStoryIdx(idx);
              setShowModels(false);
            }}
            className={`min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg text-[13px] font-bold transition-colors cursor-pointer text-center ${
              idx === storyIdx
                ? 'bg-white text-sky-800 shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            {st.shortLabelVi}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">{story.title}</h2>
          <p className="text-sm text-slate-600 mt-1">
            Nghe giám khảo kể mở đầu Tranh 1, sau đó bạn kể tiếp diễn biến từ Tranh 2 đến Tranh 5 bằng thì Hiện tại tiếp diễn hoặc Quá khứ đơn.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            speakText(story.examinerStarter, {
              rate: progress.speechRate,
              muted: progress.muted,
            })
          }
          className="min-h-[42px] px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Volume2 className="w-4 h-4" aria-hidden="true" />
          Nghe giám khảo kể Tranh 1
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {story.panels.map((panel) => (
          <div
            key={`${story.id}-${panel.number}`}
            className="p-3.5 rounded-2xl border-2 border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-extrabold text-sky-700 shrink-0">
                  Tranh {panel.number}
                </span>
                <span className="text-sm font-bold text-slate-700 truncate">{panel.title}</span>
              </div>
              {story.id === 'sp3-beach-dog' ? (
                <BeachDogSceneSvg scene={panel.number} />
              ) : (
                <LostRucksackSceneSvg scene={panel.number} />
              )}
              <p className="text-[13px] font-semibold text-slate-600 leading-snug">
                Gợi ý: {panel.keywords.join(' · ')}
              </p>
            </div>
            {showModels && (
              <p className="text-sm text-slate-800 bg-white p-3 rounded-xl border border-slate-200 leading-relaxed">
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
          className="min-h-[42px] px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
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
          className="min-h-[44px] px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          Bạn đã kể xong câu chuyện!
        </button>
      </div>
    </div>
  );
}

function BeachDogSceneSvg({ scene }: { scene: number }) {
  if (scene === 1) {
    return (
      <svg viewBox="0 0 320 185" className="w-full h-auto block rounded-xl border border-sky-200 bg-sky-50" role="img" aria-label="Tranh 1: Bố ngồi dưới dù kẻ sọc đội mũ xanh, Holly và chú cún nâu xây lâu đài cát">
        <rect x="0" y="0" width="320" height="92" fill="#BAE6FD" />
        <rect x="0" y="92" width="320" height="32" fill="#38BDF8" />
        <rect x="0" y="120" width="320" height="65" fill="#FDE68A" />
        <circle cx="282" cy="30" r="18" fill="#FACC15" />
        {/* Striped Beach Umbrella */}
        <line x1="90" y1="68" x2="90" y2="152" stroke="#78350F" strokeWidth="4" />
        <path d="M36,72 Q90,26 144,72 Z" fill="#EF4444" />
        <path d="M68,72 Q90,34 112,72 Z" fill="#FFFFFF" />
        {/* Dad with Blue Hat */}
        <circle cx="94" cy="112" r="13" fill="#FED7AA" />
        <ellipse cx="94" cy="101" rx="18" ry="5" fill="#0284C7" />
        <rect x="83" y="93" width="22" height="9" rx="3" fill="#0369A1" />
        <rect x="78" y="125" width="32" height="28" rx="7" fill="#10B981" />
        {/* Sandcastle & Holly & Little Brown Dog */}
        <rect x="174" y="136" width="44" height="28" rx="3" fill="#F59E0B" />
        <rect x="180" y="124" width="12" height="12" fill="#F59E0B" />
        <rect x="200" y="124" width="12" height="12" fill="#F59E0B" />
        <circle cx="256" cy="142" r="11" fill="#B45309" />
        <ellipse cx="272" cy="152" rx="16" ry="10" fill="#B45309" />
      </svg>
    );
  }
  if (scene === 2) {
    return (
      <svg viewBox="0 0 320 185" className="w-full h-auto block rounded-xl border border-sky-200 bg-sky-50" role="img" aria-label="Tranh 2: Bố ngủ quên và cơn gió mạnh thổi bay chiếc mũ xanh">
        <rect x="0" y="0" width="320" height="92" fill="#BAE6FD" />
        <rect x="0" y="92" width="320" height="32" fill="#38BDF8" />
        <rect x="0" y="120" width="320" height="65" fill="#FDE68A" />
        {/* Sleeping Dad */}
        <circle cx="84" cy="122" r="14" fill="#FED7AA" />
        <line x1="78" y1="121" x2="82" y2="121" stroke="#1E293B" strokeWidth="2" />
        <line x1="87" y1="121" x2="91" y2="121" stroke="#1E293B" strokeWidth="2" />
        <text x="60" y="102" fill="#0369A1" fontSize="13" fontWeight="900">Zzz</text>
        <rect x="68" y="136" width="34" height="26" rx="7" fill="#10B981" />
        {/* Wind Swirls & Flying Blue Hat */}
        <path d="M108,76 Q142,60 176,74" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        <path d="M118,92 Q152,80 188,90" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <g transform="translate(216, 62) rotate(22)">
          <ellipse cx="0" cy="8" rx="22" ry="6" fill="#0284C7" />
          <rect x="-13" y="-4" width="26" height="12" rx="4" fill="#0369A1" />
        </g>
        <text x="242" y="48" fill="#0369A1" fontSize="12" fontWeight="900">WHOOSH!</text>
      </svg>
    );
  }
  if (scene === 3) {
    return (
      <svg viewBox="0 0 320 185" className="w-full h-auto block rounded-xl border border-sky-200 bg-sky-50" role="img" aria-label="Tranh 3: Chiếc mũ bay sát sóng biển và chỉ có chú cún nhìn thấy">
        <rect x="0" y="0" width="320" height="86" fill="#BAE6FD" />
        <rect x="0" y="86" width="320" height="52" fill="#0284C7" />
        <path d="M0,122 Q40,110 80,122 T160,122 T240,122 T320,122 L320,185 L0,185 Z" fill="#FDE68A" />
        {/* Hat nearly touching sea waves */}
        <g transform="translate(226, 108) rotate(-14)">
          <ellipse cx="0" cy="8" rx="20" ry="6" fill="#0369A1" stroke="#FFFFFF" strokeWidth="1.5" />
          <rect x="-12" y="-3" width="24" height="11" rx="4" fill="#38BDF8" />
        </g>
        <circle cx="258" cy="86" r="11" fill="#EF4444" />
        <text x="258" y="91" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900">!</text>
        {/* Alert Little Dog Noticing */}
        <ellipse cx="96" cy="148" rx="20" ry="12" fill="#B45309" />
        <circle cx="114" cy="134" r="12" fill="#B45309" />
        <polygon points="108,124 114,114 120,124" fill="#78350F" />
        <circle cx="118" cy="133" r="2" fill="#0F172A" />
      </svg>
    );
  }
  if (scene === 4) {
    return (
      <svg viewBox="0 0 320 185" className="w-full h-auto block rounded-xl border border-emerald-200 bg-emerald-50" role="img" aria-label="Tranh 4: Chú cún thông minh chạy thật nhanh và ngoạm kịp chiếc mũ xanh trước khi sóng ập tới">
        <rect x="0" y="0" width="320" height="86" fill="#BAE6FD" />
        <rect x="0" y="86" width="320" height="46" fill="#38BDF8" />
        <rect x="0" y="124" width="320" height="61" fill="#FDE68A" />
        {/* Speed lines */}
        <line x1="42" y1="138" x2="88" y2="138" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <line x1="56" y1="148" x2="96" y2="148" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        {/* Running Clever Dog Catching Blue Hat */}
        <ellipse cx="164" cy="136" rx="26" ry="14" fill="#B45309" />
        <circle cx="192" cy="122" r="13" fill="#B45309" />
        <line x1="146" y1="146" x2="132" y2="162" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
        <line x1="184" y1="146" x2="202" y2="160" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
        {/* Blue Hat safely in dog's mouth */}
        <g transform="translate(216, 122) rotate(12)">
          <ellipse cx="0" cy="6" rx="18" ry="5" fill="#0284C7" />
          <rect x="-10" y="-4" width="20" height="10" rx="3" fill="#0369A1" />
        </g>
        <text x="184" y="82" fill="#059669" fontSize="14" fontWeight="900">GOT IT! ★</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 320 185" className="w-full h-auto block rounded-xl border border-amber-200 bg-amber-50" role="img" aria-label="Tranh 5: Bố tỉnh dậy cười rạng rỡ, đội lại mũ xanh và thưởng bánh quy cho chú cún">
      <rect x="0" y="0" width="320" height="110" fill="#FEF9C3" />
      <rect x="0" y="110" width="320" height="75" fill="#FDE68A" />
      <circle cx="282" cy="30" r="16" fill="#FACC15" />
      {/* Happy Dad Wearing Blue Hat Again */}
      <circle cx="116" cy="84" r="16" fill="#FED7AA" />
      <ellipse cx="116" cy="70" rx="22" ry="6" fill="#0284C7" />
      <rect x="103" y="60" width="26" height="11" rx="4" fill="#0369A1" />
      <path d="M110,88 Q116,95 122,88" fill="none" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="98" y="100" width="36" height="44" rx="8" fill="#10B981" />
      {/* Tasty Biscuit */}
      <circle cx="164" cy="116" r="10" fill="#D97706" stroke="#92400E" strokeWidth="2" />
      <circle cx="161" cy="114" r="1.5" fill="#78350F" />
      <circle cx="167" cy="118" r="1.5" fill="#78350F" />
      {/* Proud Happy Dog */}
      <ellipse cx="218" cy="134" rx="22" ry="14" fill="#B45309" />
      <circle cx="204" cy="114" r="13" fill="#B45309" />
      <path d="M198,118 Q204,124 210,118" fill="none" stroke="#FFFBEB" strokeWidth="2" strokeLinecap="round" />
      <text x="164" y="66" fill="#EF4444" fontSize="18">❤ ★</text>
    </svg>
  );
}

function LostRucksackSceneSvg({ scene }: { scene: number }) {
  if (scene === 1) {
    return (
      <svg viewBox="0 0 320 185" className="w-full h-auto block rounded-xl border border-sky-200 bg-sky-50" role="img" aria-label="Tranh 1: George và Emma đợi tàu ở sân ga số 4 cùng ba lô màu vàng trên ghế gỗ">
        <rect x="0" y="0" width="320" height="115" fill="#E0F2FE" />
        <rect x="0" y="115" width="320" height="70" fill="#E2E8F0" />
        <line x1="0" y1="125" x2="320" y2="125" stroke="#FACC15" strokeWidth="4" strokeDasharray="10 6" />
        {/* Station Canopy & Platform 4 Sign */}
        <polygon points="0,0 320,0 295,28 25,28" fill="#0369A1" />
        <rect x="200" y="34" width="96" height="26" rx="6" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
        <text x="248" y="51" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800">PLATFORM 4</text>
        {/* Wooden Bench */}
        <rect x="44" y="118" width="175" height="14" rx="4" fill="#B45309" />
        <rect x="52" y="102" width="159" height="12" rx="3" fill="#D97706" />
        <rect x="56" y="132" width="8" height="22" fill="#78350F" />
        <rect x="200" y="132" width="8" height="22" fill="#78350F" />
        {/* George reading comic */}
        <circle cx="96" cy="86" r="13" fill="#FED7AA" />
        <path d="M84,84 Q96,70 108,84 Z" fill="#1E293B" />
        <rect x="85" y="99" width="22" height="26" rx="6" fill="#2563EB" />
        <rect x="74" y="104" width="18" height="14" rx="2" fill="#FFFFFF" stroke="#EF4444" strokeWidth="2" />
        {/* Emma beside him */}
        <circle cx="144" cy="88" r="12" fill="#FED7AA" />
        <path d="M132,86 Q144,72 156,86 Z" fill="#92400E" />
        <polygon points="133,100 155,100 160,126 128,126" fill="#EC4899" />
        {/* Yellow Rucksack on bench */}
        <rect x="176" y="96" width="28" height="30" rx="7" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
        <rect x="182" y="108" width="16" height="11" rx="3" fill="#FEF08A" stroke="#B45309" strokeWidth="1.5" />
        <path d="M184,96 Q190,88 196,96" fill="none" stroke="#B45309" strokeWidth="2.5" />
      </svg>
    );
  }

  if (scene === 2) {
    return (
      <svg viewBox="0 0 320 185" className="w-full h-auto block rounded-xl border border-sky-200 bg-sky-50" role="img" aria-label="Tranh 2: Tàu đến, George và Emma vội lên tàu và quên ba lô vàng trên ghế">
        <rect x="0" y="0" width="320" height="115" fill="#E0F2FE" />
        <rect x="0" y="115" width="320" height="70" fill="#E2E8F0" />
        {/* Arriving Train */}
        <rect x="115" y="34" width="195" height="84" rx="14" fill="#0284C7" stroke="#0369A1" strokeWidth="2.5" />
        <rect x="115" y="96" width="195" height="10" fill="#FACC15" />
        <rect x="132" y="48" width="44" height="34" rx="5" fill="#BAE6FD" />
        <rect x="246" y="48" width="44" height="34" rx="5" fill="#BAE6FD" />
        {/* Open Train Door */}
        <rect x="188" y="46" width="46" height="70" rx="4" fill="#0F172A" />
        {/* George & Emma hurrying inside */}
        <circle cx="204" cy="74" r="10" fill="#FED7AA" />
        <rect x="196" y="84" width="16" height="22" rx="4" fill="#2563EB" />
        <circle cx="222" cy="76" r="9" fill="#FED7AA" />
        <rect x="215" y="85" width="15" height="20" rx="4" fill="#EC4899" />
        {/* Forgotten Bench + Yellow Rucksack left behind */}
        <rect x="16" y="128" width="84" height="12" rx="3" fill="#B45309" />
        <rect x="22" y="140" width="7" height="18" fill="#78350F" />
        <rect x="86" y="140" width="7" height="18" fill="#78350F" />
        <rect x="44" y="102" width="30" height="32" rx="7" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
        <rect x="51" y="115" width="16" height="11" rx="3" fill="#FEF08A" stroke="#B45309" strokeWidth="1.5" />
        {/* Alert badge */}
        <circle cx="80" cy="96" r="12" fill="#EF4444" />
        <text x="80" y="101" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900">!</text>
      </svg>
    );
  }

  if (scene === 3) {
    return (
      <svg viewBox="0 0 320 185" className="w-full h-auto block rounded-xl border border-amber-200 bg-amber-50" role="img" aria-label="Tranh 3: Trên tàu George lo lắng nhận ra đã mất ba lô vàng">
        {/* Train Interior */}
        <rect x="0" y="0" width="320" height="185" fill="#FEF3C7" />
        {/* Train Window with green hills */}
        <rect x="20" y="18" width="280" height="72" rx="10" fill="#BAE6FD" stroke="#64748B" strokeWidth="4" />
        <path d="M20,90 Q100,52 180,78 T300,72 L300,90 Z" fill="#4ADE80" />
        {/* Seats */}
        <rect x="34" y="128" width="252" height="44" rx="10" fill="#0284C7" />
        {/* Worried George */}
        <circle cx="110" cy="108" r="17" fill="#FED7AA" />
        <path d="M94,104 Q110,88 126,104 Z" fill="#1E293B" />
        <circle cx="104" cy="107" r="2" fill="#1E293B" />
        <circle cx="116" cy="107" r="2" fill="#1E293B" />
        <path d="M104,117 Q110,111 116,117" fill="none" stroke="#B91C1C" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="94" y="125" width="32" height="32" rx="8" fill="#2563EB" />
        {/* Emma comforting */}
        <circle cx="215" cy="110" r="15" fill="#FED7AA" />
        <path d="M200,108 Q215,92 230,108 Z" fill="#92400E" />
        <rect x="201" y="125" width="28" height="32" rx="8" fill="#EC4899" />
        {/* Thought Bubble with Missing Yellow Rucksack */}
        <circle cx="144" cy="86" r="4" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
        <ellipse cx="170" cy="54" rx="38" ry="26" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
        <rect x="150" y="42" width="20" height="22" rx="5" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
        <text x="184" y="60" fill="#EF4444" fontSize="20" fontWeight="900">?</text>
      </svg>
    );
  }

  if (scene === 4) {
    return (
      <svg viewBox="0 0 320 185" className="w-full h-auto block rounded-xl border border-emerald-200 bg-emerald-50" role="img" aria-label="Tranh 4: Nhân viên nhà ga thân thiện gọi điện thoại và tìm thấy chiếc ba lô vàng">
        <rect x="0" y="0" width="320" height="185" fill="#ECFDF5" />
        <rect x="18" y="18" width="90" height="28" rx="6" fill="#059669" />
        <text x="63" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800">STATION INFO</text>
        {/* Office Counter */}
        <rect x="24" y="126" width="272" height="44" rx="8" fill="#D97706" />
        <rect x="20" y="120" width="280" height="12" rx="4" fill="#B45309" />
        {/* Friendly Officer */}
        <circle cx="155" cy="76" r="18" fill="#FED7AA" />
        <rect x="137" y="54" width="36" height="12" rx="4" fill="#1E3A8A" />
        <rect x="148" y="57" width="14" height="5" rx="2" fill="#FACC15" />
        <circle cx="149" cy="75" r="2" fill="#1E293B" />
        <circle cx="161" cy="75" r="2" fill="#1E293B" />
        <path d="M149,83 Q155,89 161,83" fill="none" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
        <rect x="134" y="94" width="42" height="30" rx="8" fill="#1D4ED8" />
        {/* Telephone at ear */}
        <path d="M175,68 Q186,78 176,88" fill="none" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
        <text x="195" y="70" fontSize="14" fill="#059669" fontWeight="800">Ring!</text>
        {/* Found Yellow Rucksack safely on counter */}
        <rect x="226" y="84" width="34" height="36" rx="8" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
        <rect x="234" y="98" width="18" height="12" rx="3" fill="#FEF08A" stroke="#B45309" strokeWidth="1.5" />
        <circle cx="264" cy="84" r="11" fill="#10B981" />
        <text x="264" y="89" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900">✓</text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 185" className="w-full h-auto block rounded-xl border border-amber-200 bg-amber-50" role="img" aria-label="Tranh 5: George nhận lại chiếc ba lô màu vàng và cười rạng rỡ bên Emma">
      <rect x="0" y="0" width="320" height="122" fill="#FEF9C3" />
      <rect x="0" y="122" width="320" height="63" fill="#E2E8F0" />
      {/* Sun & Happy Sparkles */}
      <circle cx="282" cy="34" r="18" fill="#FACC15" />
      <text x="48" y="42" fontSize="18" fill="#F59E0B">★</text>
      <text x="155" y="34" fontSize="16" fill="#0284C7">✦</text>
      <text x="226" y="48" fontSize="16" fill="#10B981">★</text>
      {/* Officer handing bag */}
      <circle cx="88" cy="76" r="15" fill="#FED7AA" />
      <rect x="74" y="58" width="28" height="9" rx="3" fill="#1E3A8A" />
      <rect x="74" y="91" width="28" height="40" rx="7" fill="#1D4ED8" />
      {/* Returned Yellow Rucksack in center */}
      <rect x="132" y="92" width="34" height="36" rx="8" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
      <rect x="140" y="106" width="18" height="12" rx="3" fill="#FEF08A" stroke="#B45309" strokeWidth="1.5" />
      {/* Smiling George */}
      <circle cx="204" cy="80" r="15" fill="#FED7AA" />
      <path d="M190,77 Q204,62 218,77 Z" fill="#1E293B" />
      <path d="M198,84 Q204,91 210,84" fill="none" stroke="#9A3412" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="190" y="95" width="28" height="36" rx="7" fill="#2563EB" />
      {/* Happy Emma */}
      <circle cx="256" cy="82" r="14" fill="#FED7AA" />
      <path d="M242,80 Q256,65 270,80 Z" fill="#92400E" />
      <path d="M250,86 Q256,92 262,86" fill="none" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
      <polygon points="244,96 268,96 273,131 239,131" fill="#EC4899" />
    </svg>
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
                <p className="text-[15px] font-bold text-slate-900">
                  {idx + 1}. {q.question}
                </p>
                <button
                  type="button"
                  aria-label={`Nghe câu hỏi ${idx + 1}`}
                  onClick={() =>
                    speakText(q.question, { rate: progress.speechRate, muted: progress.muted })
                  }
                  className="min-h-[40px] min-w-[40px] p-2 rounded-xl bg-sky-100 text-sky-700 hover:bg-sky-200 shrink-0 cursor-pointer flex items-center justify-center"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {isShown && (
                <p className="text-sm text-slate-700 bg-white p-3 rounded-lg border border-slate-200 leading-relaxed">
                  <strong>Gợi ý trả lời:</strong> “{q.sampleAnswer}”
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShownIds((p) => (p.includes(q.id) ? p : [...p, q.id]))}
                  className="min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  Xem gợi ý
                </button>
                <button
                  type="button"
                  onClick={() => markDone(q.id)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                    isDone ? 'bg-emerald-600 text-white' : 'bg-sky-600 text-white hover:bg-sky-700'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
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
