import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Gauge, Paintbrush, Play, RotateCcw, Square, Volume2, XCircle } from 'lucide-react';
import type { DialogueLine, HanaProgress } from '../types/flyers';
import {
  LISTENING_PART1,
  LISTENING_PART2_SETS,
  LISTENING_PART3,
  LISTENING_PART4_SETS,
  LISTENING_PART5,
} from '../data/examPractice';
import { playSfx, speakDialogue, stopSpeaking } from '../utils/audio';
import { isAnswerCorrect } from '../utils/scoring';

interface ListeningPracticeProps {
  progress: HanaProgress;
  onRecordPartScore: (partKey: string, scorePercent: number) => void;
}

type ListeningPartId = 1 | 2 | 3 | 4 | 5;

export default function ListeningPractice({
  progress,
  onRecordPartScore,
}: ListeningPracticeProps) {
  const [part, setPart] = useState<ListeningPartId>(1);

  useEffect(() => {
    return () => stopSpeaking();
  }, [part]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-5 sm:flex sm:flex-wrap items-center gap-1 sm:gap-1.5 p-1 bg-slate-100 rounded-xl w-full sm:w-fit">
        {([1, 2, 3, 4, 5] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPart(p)}
            className={`min-h-[42px] px-1.5 sm:px-3.5 py-2 text-sm font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap text-center ${
              part === p ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="hidden sm:inline">Listening </span>Part {p}
          </button>
        ))}
      </div>

      {part === 1 && (
        <Part1View
          progress={progress}
          onScore={(pct) => onRecordPartScore('listening-p1', pct)}
        />
      )}
      {part === 2 && (
        <Part2View
          progress={progress}
          onScore={(pct) => onRecordPartScore('listening-p2', pct)}
        />
      )}
      {part === 3 && (
        <Part3View
          progress={progress}
          onScore={(pct) => onRecordPartScore('listening-p3', pct)}
        />
      )}
      {part === 4 && (
        <Part4View
          progress={progress}
          onScore={(pct) => onRecordPartScore('listening-p4', pct)}
        />
      )}
      {part === 5 && (
        <Part5ColoringView
          progress={progress}
          onScore={(pct) => onRecordPartScore('listening-p5', pct)}
        />
      )}
    </div>
  );
}

function DialoguePlayer({
  lines,
  progress,
  allowTranscript,
}: {
  lines: DialogueLine[];
  progress: HanaProgress;
  allowTranscript: boolean;
}) {
  const [playing, setPlaying] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const [listenCount, setListenCount] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [slowMode, setSlowMode] = useState(progress.speechRate === 'slow');
  const cancelRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cancelRef.current?.();
    };
  }, []);

  const handleTogglePlay = () => {
    if (playing) {
      cancelRef.current?.();
      setPlaying(false);
      setActiveLineIdx(null);
      return;
    }
    setPlaying(true);
    setListenCount((c) => c + 1);
    cancelRef.current = speakDialogue(lines, {
      rate: slowMode ? 'slow' : 'normal',
      muted: progress.muted,
      onLineStart: (idx) => setActiveLineIdx(idx),
      onComplete: () => {
        setPlaying(false);
        setActiveLineIdx(null);
      },
    });
  };

  return (
    <div className="p-4 bg-sky-50/70 border border-sky-200/80 rounded-xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="px-4 py-2.5 min-h-[44px] bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            {playing ? (
              <>
                <Square className="w-4 h-4" aria-hidden="true" />
                <span>Dừng nghe</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>{listenCount === 0 ? 'Phát băng nghe (Lần 1)' : 'Nghe lại (Chuẩn 2 lần)'}</span>
              </>
            )}
          </button>
          <span className="text-[13px] sm:text-xs text-slate-600 font-mono font-semibold tabular-nums whitespace-nowrap">
            Đã nghe: {listenCount}/2 lượt {playing && activeLineIdx !== null ? `· Câu ${activeLineIdx + 1}/${lines.length}` : ''}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSlowMode((s) => !s)}
            className={`px-3 py-2 min-h-[40px] rounded-lg text-[13px] sm:text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap border transition-colors ${
              slowMode
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Gauge className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
            <span>{slowMode ? 'Đang nghe chậm (0.75x)' : 'Nghe chậm (0.75x)'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowTranscript((s) => !s)}
            className="px-3 py-2 min-h-[40px] text-[13px] sm:text-xs font-bold text-sky-800 hover:bg-sky-100 rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Eye className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
            <span>{showTranscript ? 'Ẩn lời thoại' : allowTranscript ? 'Xem lời thoại' : 'Xem lời thoại gợi ý'}</span>
          </button>
        </div>
      </div>

      {showTranscript && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5 max-h-60 overflow-y-auto text-sm">
          {lines.map((line, i) => (
            <p
              key={i}
              className={`leading-relaxed px-2 py-1 rounded ${
                activeLineIdx === i ? 'bg-sky-100 text-sky-950 font-semibold' : 'text-slate-700'
              }`}
            >
              <strong className="text-slate-900">{line.speakerName}:</strong> {line.text}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

function Part1View({
  progress,
  onScore,
}: {
  progress: HanaProgress;
  onScore: (pct: number) => void;
}) {
  const [selectedNames, setSelectedNames] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showViHints, setShowViHints] = useState(false);
  const [sceneCollapsed, setSceneCollapsed] = useState(false);

  const correctCount = LISTENING_PART1.items.filter(
    (item) => selectedNames[item.targetSlotId] === item.name,
  ).length;

  const handleSubmit = () => {
    setSubmitted(true);
    const pct = Math.round((correctCount / LISTENING_PART1.items.length) * 100);
    playSfx(pct >= 60 ? 'victory' : 'correct', progress.muted);
    onScore(pct);
  };

  return (
    <div className="storybook-card p-4 sm:p-6 space-y-4 sm:space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">{LISTENING_PART1.title}</h2>
        <p className="text-sm text-slate-600 mt-1">{LISTENING_PART1.instructionVi}</p>
      </div>

      <DialoguePlayer
        lines={LISTENING_PART1.dialogue}
        progress={progress}
        allowTranscript={submitted}
      />

      {/* Sticky Collapsible Park Scene on Mobile so kids see numbers 1-5 while scrolling answers */}
      <div className="sticky top-[62px] sm:static z-20 rounded-2xl overflow-hidden border-2 border-sky-200 bg-sky-50 shadow-sm sm:shadow-none">
        <div className="sm:hidden px-3 py-1.5 bg-sky-100/90 border-b border-sky-200 flex items-center justify-between gap-2">
          <span className="text-[13px] font-bold text-sky-900">
            Tranh công viên (Vị trí 1–5)
          </span>
          <button
            type="button"
            onClick={() => setSceneCollapsed((c) => !c)}
            className="text-[13px] font-bold text-sky-700 underline cursor-pointer"
          >
            {sceneCollapsed ? 'Mở tranh' : 'Thu gọn'}
          </button>
        </div>
        <div className={sceneCollapsed ? 'hidden sm:block' : 'block'}>
        <svg
          viewBox="0 0 900 420"
          className="w-full h-auto block"
          role="img"
          aria-label="Tranh công viên Riverside Park minh họa 5 bạn nhỏ đang đọc sách trên ghế gỗ, chụp ảnh thiên nga trên cầu, đeo ba lô vàng dưới gốc cây, thả diều đỏ trên đồi cỏ và đánh trống cạnh thảm dã ngoại"
        >
          <defs>
            <linearGradient id="parkSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
            <linearGradient id="parkGrass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#BBF7D0" />
              <stop offset="100%" stopColor="#86EFAC" />
            </linearGradient>
          </defs>

          {/* Sky, Sun & Fluffy Clouds */}
          <rect x="0" y="0" width="900" height="190" fill="url(#parkSky)" />
          <circle cx="825" cy="52" r="28" fill="#FDE047" />
          <circle cx="825" cy="52" r="36" fill="#FEF08A" opacity="0.45" />
          <g fill="#FFFFFF" opacity="0.92">
            <ellipse cx="145" cy="48" rx="46" ry="18" />
            <ellipse cx="180" cy="44" rx="30" ry="15" />
            <ellipse cx="520" cy="42" rx="52" ry="18" />
            <ellipse cx="558" cy="39" rx="34" ry="14" />
          </g>

          {/* Rolling Hills & Main Grass */}
          <path d="M 0 185 Q 210 140 430 178 T 900 165 L 900 420 L 0 420 Z" fill="url(#parkGrass)" />
          {/* Grassy Hill on the right for Kite */}
          <path d="M 620 198 Q 740 120 900 175 L 900 225 L 620 225 Z" fill="#4ADE80" opacity="0.7" />

          {/* Winding River */}
          <path
            d="M 270 212 Q 445 186 585 224 T 900 214 L 900 272 Q 595 282 435 245 T 235 262 Z"
            fill="#38BDF8"
            opacity="0.82"
          />
          <path d="M 335 232 Q 375 226 410 232" stroke="#E0F2FE" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M 555 246 Q 600 240 645 248" stroke="#E0F2FE" strokeWidth="3" fill="none" strokeLinecap="round" />

          {/* Wooden Bridge across River */}
          <g>
            <path d="M 378 214 Q 445 182 512 214 L 512 232 Q 445 202 378 232 Z" fill="#B45309" stroke="#78350F" strokeWidth="2" />
            <line x1="392" y1="186" x2="392" y2="216" stroke="#78350F" strokeWidth="4" />
            <line x1="445" y1="176" x2="445" y2="202" stroke="#78350F" strokeWidth="4" />
            <line x1="498" y1="186" x2="498" y2="216" stroke="#78350F" strokeWidth="4" />
            <path d="M 384 188 Q 445 166 506 188" stroke="#92400E" strokeWidth="4" fill="none" />
          </g>

          {/* White Swan swimming near bridge */}
          <g transform="translate(528, 240)">
            <ellipse cx="0" cy="8" rx="16" ry="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            <path d="M -8 5 Q -12 -10 -4 -12 Q 2 -13 2 -7" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="1" cy="-9" r="3.5" fill="#FFFFFF" />
            <polygon points="4,-9 10,-7 4,-6" fill="#F97316" />
          </g>

          {/* Big Shady Oak Tree (Left) */}
          <g>
            <rect x="92" y="138" width="28" height="92" rx="6" fill="#78350F" />
            <circle cx="106" cy="112" r="46" fill="#16A34A" />
            <circle cx="72" cy="128" r="34" fill="#22C55E" />
            <circle cx="140" cy="126" r="34" fill="#22C55E" />
            <circle cx="106" cy="86" r="30" fill="#4ADE80" opacity="0.6" />
          </g>

          {/* ========================================================== */}
          {/* CHARACTER 3 (George): Boy with BIG YELLOW RUCKSACK by Tree */}
          {/* ========================================================== */}
          <g transform="translate(192, 184)">
            {/* Big Yellow Rucksack behind shoulders */}
            <rect x="-24" y="-8" width="22" height="30" rx="7" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.2" />
            <rect x="-21" y="2" width="16" height="10" rx="3" fill="#FEF08A" />
            {/* Legs & Shoes */}
            <rect x="-8" y="24" width="7" height="22" rx="3" fill="#1D4ED8" />
            <rect x="3" y="24" width="7" height="22" rx="3" fill="#1D4ED8" />
            <ellipse cx="-4" cy="47" rx="6" ry="3.5" fill="#334155" />
            <ellipse cx="7" cy="47" rx="6" ry="3.5" fill="#334155" />
            {/* Green Shirt Torso */}
            <rect x="-12" y="-6" width="26" height="32" rx="8" fill="#10B981" stroke="#047857" strokeWidth="1.5" />
            {/* Yellow Rucksack Straps */}
            <line x1="-7" y1="-5" x2="-7" y2="16" stroke="#EAB308" strokeWidth="3.2" />
            <line x1="8" y1="-5" x2="8" y2="16" stroke="#EAB308" strokeWidth="3.2" />
            {/* Waving Right Arm */}
            <path d="M 14 2 Q 26 -8 24 -20" stroke="#FDBA74" strokeWidth="6" strokeLinecap="round" fill="none" />
            {/* Head & Hair */}
            <circle cx="1" cy="-21" r="14" fill="#FED7AA" stroke="#EA580C" strokeWidth="1.2" />
            <path d="M -13 -24 Q 1 -38 15 -24 Q 10 -28 -13 -24 Z" fill="#78350F" />
            <circle cx="-3" cy="-21" r="1.7" fill="#1E293B" />
            <circle cx="6" cy="-21" r="1.7" fill="#1E293B" />
            <path d="M -3 -15 Q 1 -11 6 -15" stroke="#9A3412" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </g>

          {/* ========================================================== */}
          {/* CHARACTER 1 (Robert): Boy Sitting on Wooden Bench Reading  */}
          {/* ========================================================== */}
          <g transform="translate(185, 316)">
            {/* Wooden Park Bench */}
            <rect x="-66" y="-8" width="132" height="12" rx="4" fill="#92400E" />
            <rect x="-66" y="8" width="132" height="14" rx="4" fill="#B45309" />
            <rect x="-56" y="22" width="10" height="24" fill="#78350F" />
            <rect x="46" y="22" width="10" height="24" fill="#78350F" />

            {/* Boy sitting on bench */}
            <g transform="translate(0, -10)">
              {/* Legs */}
              <rect x="-12" y="18" width="8" height="24" rx="3" fill="#334155" />
              <rect x="4" y="18" width="8" height="24" rx="3" fill="#334155" />
              <ellipse cx="-8" cy="43" rx="6" ry="3.5" fill="#0F172A" />
              <ellipse cx="8" cy="43" rx="6" ry="3.5" fill="#0F172A" />
              {/* Blue Sweater */}
              <rect x="-15" y="-12" width="30" height="32" rx="9" fill="#0284C7" stroke="#0369A1" strokeWidth="1.5" />
              {/* Head & Glasses */}
              <circle cx="0" cy="-26" r="14" fill="#FED7AA" stroke="#EA580C" strokeWidth="1.2" />
              <path d="M -14 -28 Q 0 -43 14 -28 L 12 -33 Q 0 -41 -12 -33 Z" fill="#451A03" />
              <circle cx="-4" cy="-25" r="3.5" fill="none" stroke="#1E293B" strokeWidth="1.4" />
              <circle cx="5" cy="-25" r="3.5" fill="none" stroke="#1E293B" strokeWidth="1.4" />
              <line x1="-0.5" y1="-25" x2="1.5" y2="-25" stroke="#1E293B" strokeWidth="1.4" />
              <path d="M -3 -19 Q 0 -16 4 -19" stroke="#9A3412" strokeWidth="1.6" fill="none" />
              {/* Thick Open Dictionary */}
              <polygon points="-22,2 0,8 22,2 18,22 0,26 -18,22" fill="#FEF9C3" stroke="#047857" strokeWidth="2.5" />
              <line x1="0" y1="8" x2="0" y2="26" stroke="#047857" strokeWidth="2" />
              <line x1="-14" y1="10" x2="-4" y2="12" stroke="#64748B" strokeWidth="1.4" />
              <line x1="4" y1="12" x2="14" y2="10" stroke="#64748B" strokeWidth="1.4" />
            </g>
          </g>

          {/* ========================================================== */}
          {/* CHARACTER 2 (Katy): Girl in Striped Shirt Taking Photo     */}
          {/* ========================================================== */}
          <g transform="translate(445, 162)">
            {/* Legs & Skirt */}
            <rect x="-7" y="18" width="5.5" height="22" rx="2.5" fill="#FDBA74" />
            <rect x="2" y="18" width="5.5" height="22" rx="2.5" fill="#FDBA74" />
            <ellipse cx="-4" cy="41" rx="5.5" ry="3" fill="#E11D48" />
            <ellipse cx="5" cy="41" rx="5.5" ry="3" fill="#E11D48" />
            <polygon points="-13,10 13,10 18,24 -18,24" fill="#1E3A8A" />
            {/* Striped Shirt */}
            <rect x="-12" y="-12" width="24" height="24" rx="7" fill="#FFFFFF" stroke="#E11D48" strokeWidth="1.5" />
            <line x1="-11" y1="-5" x2="11" y2="-5" stroke="#E11D48" strokeWidth="3" />
            <line x1="-11" y1="1" x2="11" y2="1" stroke="#E11D48" strokeWidth="3" />
            <line x1="-11" y1="7" x2="11" y2="7" stroke="#E11D48" strokeWidth="3" />
            {/* Head & Ponytail */}
            <circle cx="-13" cy="-24" r="6" fill="#B45309" />
            <circle cx="0" cy="-25" r="13" fill="#FED7AA" stroke="#EA580C" strokeWidth="1.2" />
            <path d="M -13 -27 Q 0 -41 13 -27 Q 4 -32 -13 -27 Z" fill="#92400E" />
            <circle cx="-3" cy="-24" r="1.6" fill="#1E293B" />
            <circle cx="5" cy="-24" r="1.6" fill="#1E293B" />
            {/* Camera held toward the swan */}
            <path d="M 10 -4 L 22 -8" stroke="#FDBA74" strokeWidth="5" strokeLinecap="round" />
            <rect x="16" y="-16" width="20" height="14" rx="3" fill="#1E293B" />
            <circle cx="27" cy="-9" r="4.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.5" />
          </g>

          {/* ========================================================== */}
          {/* CHARACTER 4 (Helen): Girl Flying Bright Red Kite on Hill   */}
          {/* ========================================================== */}
          <g transform="translate(715, 162)">
            {/* Kite string & Bright Red Diamond Kite */}
            <line x1="16" y1="-16" x2="72" y2="-95" stroke="#475569" strokeWidth="1.8" strokeDasharray="4 2" />
            <g transform="translate(76, -100)">
              <polygon points="0,-24 19,0 0,24 -19,0" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
              <polygon points="0,-24 19,0 0,0" fill="#FACC15" opacity="0.85" />
              <path d="M 0 24 Q 10 38 -4 50" stroke="#EF4444" strokeWidth="2" fill="none" />
              <circle cx="3" cy="36" r="3" fill="#FACC15" />
              <circle cx="-2" cy="46" r="3" fill="#38BDF8" />
            </g>
            {/* Girl on grassy hill */}
            <rect x="-7" y="16" width="5.5" height="22" rx="2.5" fill="#FDBA74" />
            <rect x="3" y="16" width="5.5" height="22" rx="2.5" fill="#FDBA74" />
            <ellipse cx="-4" cy="39" rx="5.5" ry="3" fill="#7C3AED" />
            <ellipse cx="6" cy="39" rx="5.5" ry="3" fill="#7C3AED" />
            <polygon points="-12,-10 12,-10 17,22 -17,22" fill="#A855F7" stroke="#7E22CE" strokeWidth="1.5" />
            {/* Raised arm holding kite */}
            <path d="M 10 -4 L 18 -18" stroke="#FDBA74" strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="0" cy="-24" r="13" fill="#FED7AA" stroke="#EA580C" strokeWidth="1.2" />
            <path d="M -14 -24 Q 0 -40 14 -24 L 16 -14 Q 10 -22 -14 -24 Z" fill="#D97706" />
            <circle cx="-3" cy="-23" r="1.6" fill="#1E293B" />
            <circle cx="5" cy="-23" r="1.6" fill="#1E293B" />
            <path d="M -2 -17 Q 1 -14 5 -17" stroke="#9A3412" strokeWidth="1.6" fill="none" />
          </g>

          {/* ========================================================== */}
          {/* CHARACTER 5 (Harry): Boy Playing Drum by Picnic Blanket    */}
          {/* ========================================================== */}
          <g transform="translate(650, 326)">
            {/* Red Checked Picnic Blanket */}
            <rect x="-95" y="6" width="155" height="58" rx="10" fill="#FECACA" stroke="#EF4444" strokeWidth="2.5" />
            <line x1="-95" y1="26" x2="60" y2="26" stroke="#F87171" strokeWidth="1.5" strokeDasharray="12 12" />
            <line x1="-95" y1="45" x2="60" y2="45" stroke="#F87171" strokeWidth="1.5" strokeDasharray="12 12" />
            {/* Picnic Basket on left of blanket */}
            <rect x="-78" y="16" width="36" height="24" rx="5" fill="#D97706" stroke="#92400E" strokeWidth="2" />
            <path d="M -72 16 Q -60 0 -48 16" fill="none" stroke="#92400E" strokeWidth="3" />

            {/* Boy kneeling/sitting on right side of blanket playing drum */}
            <g transform="translate(18, -4)">
              {/* Sitting Legs */}
              <ellipse cx="-10" cy="24" rx="10" ry="6" fill="#1E40AF" />
              <ellipse cx="10" cy="24" rx="10" ry="6" fill="#1E40AF" />
              {/* Orange T-Shirt */}
              <rect x="-13" y="-12" width="26" height="32" rx="8" fill="#F97316" stroke="#C2410C" strokeWidth="1.5" />
              {/* Head */}
              <circle cx="0" cy="-25" r="13.5" fill="#FED7AA" stroke="#EA580C" strokeWidth="1.2" />
              <path d="M -13 -27 Q 0 -42 13 -27 Q 5 -33 -13 -27 Z" fill="#1E293B" />
              <circle cx="-4" cy="-24" r="1.7" fill="#1E293B" />
              <circle cx="4" cy="-24" r="1.7" fill="#1E293B" />
              <path d="M -3 -18 Q 0 -14 4 -18" stroke="#9A3412" strokeWidth="1.8" fill="none" />
              {/* Drum in front of him + Drumsticks */}
              <rect x="-18" y="10" width="36" height="22" rx="5" fill="#0284C7" stroke="#0369A1" strokeWidth="2" />
              <ellipse cx="0" cy="10" rx="18" ry="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
              <line x1="-15" y1="-2" x2="-4" y2="10" stroke="#78350F" strokeWidth="2.8" strokeLinecap="round" />
              <line x1="15" y1="-2" x2="4" y2="10" stroke="#78350F" strokeWidth="2.8" strokeLinecap="round" />
              {/* Musical Notes */}
              <text x="26" y="-14" fontSize="16" fill="#0284C7" fontWeight="700">♪</text>
              <text x="36" y="-26" fontSize="13" fill="#D97706" fontWeight="700">♫</text>
            </g>
          </g>

          {/* ========================================================== */}
          {/* CLEAN NON-OVERLAPPING NUMBERED CALLOUT BADGES (1..5)       */}
          {/* ========================================================== */}
          {(() => {
            const callouts: Record<
              string,
              { bx: number; by: number; tx: number; ty: number }
            > = {
              'slot-bench': { bx: 78, by: 306, tx: 145, ty: 306 },
              'slot-bridge': { bx: 344, by: 108, tx: 422, ty: 140 },
              'slot-tree': { bx: 274, by: 130, tx: 215, ty: 168 },
              'slot-hill': { bx: 626, by: 112, tx: 695, ty: 145 },
              'slot-blanket': { bx: 794, by: 326, tx: 706, ty: 326 },
            };

            return LISTENING_PART1.slots.map((slot) => {
              const pos = callouts[slot.id] ?? { bx: 100, by: 100, tx: 100, ty: 100 };
              const picked = selectedNames[slot.id];
              return (
                <g key={slot.id}>
                  <line
                    x1={pos.bx}
                    y1={pos.by}
                    x2={pos.tx}
                    y2={pos.ty}
                    stroke="#0284C7"
                    strokeWidth="2.2"
                    strokeDasharray="5 4"
                  />
                  <circle cx={pos.tx} cy={pos.ty} r="4" fill="#0284C7" />
                  <circle
                    cx={pos.bx}
                    cy={pos.by}
                    r="20"
                    fill="#0284C7"
                    stroke="#FFFFFF"
                    strokeWidth="3.5"
                  />
                  <text
                    x={pos.bx}
                    y={pos.by + 6}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="16"
                    fontWeight="800"
                  >
                    {slot.number}
                  </text>
                  {picked && (
                    <g>
                      <rect
                        x={pos.bx - 42}
                        y={pos.by + 24}
                        width="84"
                        height="24"
                        rx="8"
                        fill="#FFFFFF"
                        stroke="#0284C7"
                        strokeWidth="2"
                      />
                      <text
                        x={pos.bx}
                        y={pos.by + 40}
                        textAnchor="middle"
                        fill="#0F172A"
                        fontSize="12.5"
                        fontWeight="700"
                      >
                        {picked}
                      </text>
                    </g>
                  )}
                </g>
              );
            });
          })()}
        </svg>
        </div>
      </div>

      {/* Exam Mode vs Vietnamese Hint Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <p className="text-sm font-bold text-slate-800">
          {showViHints ? 'Chế độ Gợi ý (hiện mô tả tiếng Việt)' : 'Chế độ Thi thật (nhìn tranh & nghe tiếng Anh)'}
        </p>
        <button
          type="button"
          onClick={() => setShowViHints((h) => !h)}
          className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
            showViHints
              ? 'bg-amber-50 border-amber-300 text-amber-900'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          {showViHints ? (
            <>
              <EyeOff className="w-4 h-4" aria-hidden="true" />
              <span>Ẩn gợi ý (Thi thật)</span>
            </>
          ) : (
            <>
              <Eye className="w-4 h-4" aria-hidden="true" />
              <span>Bật gợi ý tiếng Việt</span>
            </>
          )}
        </button>
      </div>

      {/* Answer Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {LISTENING_PART1.slots.map((slot) => {
          const expected = LISTENING_PART1.items.find((i) => i.targetSlotId === slot.id)!;
          const val = selectedNames[slot.id] ?? '';
          const ok = val === expected.name;
          return (
            <div key={slot.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`p1-${slot.id}`} className="text-[15px] font-bold text-slate-800">
                  Vị trí số {slot.number}
                  {showViHints ? `: ${slot.labelVi}` : ' trên tranh'}
                </label>
                {submitted &&
                  (ok ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" aria-hidden="true" />
                  ))}
              </div>
              <select
                id={`p1-${slot.id}`}
                value={val}
                disabled={submitted}
                onChange={(e) =>
                  setSelectedNames((prev) => ({ ...prev, [slot.id]: e.target.value }))
                }
                className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-base font-medium text-slate-900"
              >
                <option value="">-- Chọn tên nhân vật --</option>
                {LISTENING_PART1.namesBank.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              {submitted && !ok && (
                <p className="text-sm text-emerald-800 font-medium">
                  Đáp án: <strong>{expected.name}</strong> — {expected.clueVi}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between pt-2">
        {submitted ? (
          <>
            <p className="font-mono text-base font-bold text-sky-700 tabular-nums">
              Kết quả Part 1: {correctCount}/5 câu đúng
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedNames({});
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
            onClick={handleSubmit}
            className="ml-auto px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold cursor-pointer"
          >
            Chấm điểm Part 1
          </button>
        )}
      </div>
    </div>
  );
}

function Part2View({
  progress,
  onScore,
}: {
  progress: HanaProgress;
  onScore: (pct: number) => void;
}) {
  const [setIdx, setSetIdx] = useState(0);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const activeSet = LISTENING_PART2_SETS[setIdx] ?? LISTENING_PART2_SETS[0];
  const correctCount = activeSet.items.filter((item) =>
    isAnswerCorrect(inputs[item.id] ?? '', item.acceptedAnswers),
  ).length;

  const handleSubmit = () => {
    setSubmitted(true);
    const pct = Math.round((correctCount / activeSet.items.length) * 100);
    playSfx(pct >= 60 ? 'victory' : 'correct', progress.muted);
    onScore(pct);
  };

  return (
    <div className="storybook-card p-4 sm:p-6 space-y-5">
      <div className="space-y-3">
        <div className="grid grid-cols-2 sm:flex items-center gap-1.5 p-1 bg-amber-100/80 rounded-xl w-full sm:w-fit">
          {LISTENING_PART2_SETS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                stopSpeaking();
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

      <DialoguePlayer
        key={activeSet.id}
        lines={activeSet.dialogue}
        progress={progress}
        allowTranscript={submitted}
      />

      <div className="px-4 py-3 rounded-xl bg-amber-50/80 border border-amber-200 flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-bold text-amber-900">Ví dụ mẫu chuẩn Cambridge:</span>
        <span className="font-mono font-extrabold text-slate-900 bg-white px-3 py-1 rounded-lg border border-amber-200">
          {setIdx === 0 ? 'Science Club Trip' : 'Autumn Zoo Trip'}
        </span>
      </div>

      <div className="p-4 sm:p-5 bg-amber-50/60 border border-amber-200/80 rounded-2xl space-y-4">
        <h3 className="font-display text-base font-bold text-slate-900">
          Phiếu ghi chép chuyến đi ({setIdx === 0 ? 'Science Club Trip' : 'Wild Zoo Trip'})
        </h3>
        <div className="space-y-3">
          {activeSet.items.map((item, idx) => {
            const val = inputs[item.id] ?? '';
            const ok = isAnswerCorrect(val, item.acceptedAnswers);
            return (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center gap-2 bg-white p-3.5 rounded-xl border border-slate-200"
              >
                <label htmlFor={item.id} className="sm:w-56 text-[15px] font-semibold text-slate-800">
                  {idx + 1}. {item.label}:
                </label>
                <div className="flex items-center gap-2 flex-1">
                  {item.prefix && <span className="font-semibold text-slate-700">{item.prefix}</span>}
                  <input
                    id={item.id}
                    type="text"
                    value={val}
                    disabled={submitted}
                    onChange={(e) => setInputs((prev) => ({ ...prev, [item.id]: e.target.value }))}
                    placeholder="Điền từ hoặc số..."
                    className={`flex-1 max-w-xs min-h-[44px] px-3 py-2 rounded-lg border text-base font-semibold ${
                      submitted
                        ? ok
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                          : 'border-rose-400 bg-rose-50 text-rose-900'
                        : 'border-slate-300 bg-white'
                    }`}
                  />
                  {item.suffix && <span className="text-sm font-medium text-slate-700">{item.suffix}</span>}
                </div>
                {submitted && !ok && (
                  <p className="text-sm font-semibold text-emerald-700">
                    Đáp án: <strong>{item.acceptedAnswers[0]}</strong> ({item.hintVi})
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {submitted ? (
          <>
            <p className="font-mono text-base font-bold text-sky-700 tabular-nums">
              Kết quả Part 2: {correctCount}/5 câu đúng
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
            onClick={handleSubmit}
            className="ml-auto min-h-[44px] px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-bold cursor-pointer"
          >
            Chấm điểm Part 2
          </button>
        )}
      </div>
    </div>
  );
}

function Part3View({
  progress,
  onScore,
}: {
  progress: HanaProgress;
  onScore: (pct: number) => void;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const correctCount = LISTENING_PART3.items.filter(
    (item) => answers[item.id] === item.correctLetter,
  ).length;

  const handleSubmit = () => {
    setSubmitted(true);
    const pct = Math.round((correctCount / LISTENING_PART3.items.length) * 100);
    playSfx(pct >= 60 ? 'victory' : 'correct', progress.muted);
    onScore(pct);
  };

  return (
    <div className="storybook-card p-4 sm:p-6 space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">{LISTENING_PART3.title}</h2>
        <p className="text-sm text-slate-600 mt-1">{LISTENING_PART3.instructionVi}</p>
      </div>

      <DialoguePlayer
        lines={LISTENING_PART3.dialogue}
        progress={progress}
        allowTranscript={submitted}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 space-y-3">
          <h3 className="font-display text-base font-bold text-slate-900">5 người nhận quà</h3>
          {LISTENING_PART3.items.map((item) => {
            const picked = answers[item.id] ?? '';
            const ok = picked === item.correctLetter;
            return (
              <div key={item.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor={item.id} className="text-[15px] font-semibold text-slate-900">
                    {item.person} <span className="font-normal text-slate-500">({item.role})</span>
                  </label>
                  <select
                    id={item.id}
                    value={picked}
                    disabled={submitted}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [item.id]: e.target.value }))}
                    className="min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-base sm:text-sm font-semibold"
                  >
                    <option value="">Chọn A–H</option>
                    {LISTENING_PART3.options.map((opt) => (
                      <option key={opt.letter} value={opt.letter}>
                        {opt.letter} — {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                {submitted && (
                  <p className={`text-sm font-medium ${ok ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {ok ? 'Chính xác!' : `Đáp án đúng: ${item.correctLetter}`} — {item.clueVi}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-7 space-y-3">
          <h3 className="font-display text-base font-bold text-slate-900">8 món quà (A–H)</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {LISTENING_PART3.options.map((opt) => (
              <div
                key={opt.letter}
                className="p-4 rounded-xl border border-slate-200 bg-white text-center space-y-1.5"
              >
                <div className="font-mono text-sm font-bold text-sky-700">{opt.letter}</div>
                <div className="text-3xl" aria-hidden="true">
                  {opt.emoji}
                </div>
                <div className="text-sm font-semibold text-slate-800">{opt.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {submitted ? (
          <>
            <p className="font-mono text-base font-bold text-sky-700 tabular-nums">
              Kết quả Part 3: {correctCount}/5 câu đúng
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
            onClick={handleSubmit}
            className="ml-auto min-h-[44px] px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-bold cursor-pointer"
          >
            Chấm điểm Part 3
          </button>
        )}
      </div>
    </div>
  );
}

function Part4View({
  progress,
  onScore,
}: {
  progress: HanaProgress;
  onScore: (pct: number) => void;
}) {
  const [setIdx, setSetIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C'>>({});
  const [submitted, setSubmitted] = useState(false);

  const activeSet = LISTENING_PART4_SETS[setIdx] ?? LISTENING_PART4_SETS[0];
  const correctCount = activeSet.questions.filter(
    (q) => answers[q.id] === q.correctLetter,
  ).length;

  const handleSubmit = () => {
    setSubmitted(true);
    const pct = Math.round((correctCount / activeSet.questions.length) * 100);
    playSfx(pct >= 60 ? 'victory' : 'correct', progress.muted);
    onScore(pct);
  };

  return (
    <div className="space-y-4">
      <div className="storybook-card p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-2 sm:flex items-center gap-1.5 p-1 bg-amber-100/80 rounded-xl w-full sm:w-fit">
          {LISTENING_PART4_SETS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                stopSpeaking();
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
          <p className="text-sm text-slate-600 mt-1">
            Bấm nút Nghe ở từng câu hỏi rồi chọn đúng 1 trong 3 đáp án (A, B hoặc C).
          </p>
        </div>
      </div>

      {activeSet.questions.map((q) => {
        const picked = answers[q.id];
        return (
          <div key={q.id} className="storybook-card p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">{q.question}</h3>
              <button
                type="button"
                onClick={() =>
                  speakDialogue(q.dialogue, {
                    rate: progress.speechRate,
                    muted: progress.muted,
                  })
                }
                className="min-h-[42px] px-4 py-2 bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                <span>Nghe hội thoại</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {q.options.map((opt) => {
                const isSelected = picked === opt.letter;
                const isRight = opt.letter === q.correctLetter;
                let cls = 'bg-white border-slate-200 hover:border-sky-300';
                if (submitted) {
                  if (isRight) cls = 'bg-emerald-50 border-emerald-500';
                  else if (isSelected && !isRight) cls = 'bg-rose-50 border-rose-400';
                } else if (isSelected) {
                  cls = 'bg-sky-50 border-sky-600';
                }
                return (
                  <button
                    key={opt.letter}
                    type="button"
                    disabled={submitted}
                    onClick={() => {
                      playSfx('click', progress.muted);
                      setAnswers((prev) => ({ ...prev, [q.id]: opt.letter }));
                    }}
                    className={`min-h-[76px] p-4 rounded-xl border text-center space-y-1.5 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <div className="font-mono text-sm font-bold text-sky-700">{opt.letter}</div>
                    <div className="text-3xl" aria-hidden="true">
                      {opt.emoji}
                    </div>
                    <div className="text-[15px] font-semibold text-slate-900">{opt.label}</div>
                  </button>
                );
              })}
            </div>

            {submitted && (
              <p className="text-sm text-slate-700 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                💡 <strong>Giải thích:</strong> {q.explanationVi}
              </p>
            )}
          </div>
        );
      })}

      <div className="flex flex-wrap items-center justify-between gap-3">
        {submitted ? (
          <>
            <p className="font-mono text-base font-bold text-sky-700 tabular-nums">
              Kết quả Part 4: {correctCount}/5 câu đúng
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
            onClick={handleSubmit}
            className="ml-auto min-h-[44px] px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-bold cursor-pointer"
          >
            Chấm điểm Part 4
          </button>
        )}
      </div>
    </div>
  );
}

function Part5ColoringView({
  progress,
  onScore,
}: {
  progress: HanaProgress;
  onScore: (pct: number) => void;
}) {
  const [activeColor, setActiveColor] = useState('red');
  const [regionColors, setRegionColors] = useState<Record<string, string>>({});
  const [signWord, setSignWord] = useState('');
  const [bannerWord, setBannerWord] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const colorHex = (colorId?: string) => {
    const found = LISTENING_PART5.palette.find((p) => p.id === colorId);
    return found ? found.hex : '#FFFFFF';
  };

  const handlePaintRegion = (regionId: string) => {
    if (submitted) return;
    playSfx('pop', progress.muted);
    setRegionColors((prev) => ({ ...prev, [regionId]: activeColor }));
  };

  const evaluateTask = (task: (typeof LISTENING_PART5.tasks)[number]) => {
    if (task.kind === 'color') {
      return regionColors[task.targetId] === task.expectedColor;
    }
    const text = task.targetId === 'sign' ? signWord : bannerWord;
    return isAnswerCorrect(text, task.acceptedWords ?? []);
  };

  const correctCount = LISTENING_PART5.tasks.filter(evaluateTask).length;

  const handleSubmit = () => {
    setSubmitted(true);
    const pct = Math.round((correctCount / LISTENING_PART5.tasks.length) * 100);
    playSfx(pct >= 60 ? 'victory' : 'correct', progress.muted);
    onScore(pct);
  };

  return (
    <div className="storybook-card p-6 space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">{LISTENING_PART5.title}</h2>
        <p className="text-sm text-slate-600 mt-1">{LISTENING_PART5.instructionVi}</p>
      </div>

      <DialoguePlayer
        lines={LISTENING_PART5.dialogue}
        progress={progress}
        allowTranscript={submitted}
      />

      {/* Crayon Palette */}
      <div className="flex flex-wrap items-center gap-2.5 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
        <span className="text-sm font-bold text-slate-700 inline-flex items-center gap-1.5 mr-1 w-full sm:w-auto">
          <Paintbrush className="w-4 h-4 text-sky-600" aria-hidden="true" />
          Chọn bút màu rồi chạm lên tranh:
        </span>
        {LISTENING_PART5.palette.map((c) => {
          const isPicked = activeColor === c.id;
          return (
            <button
              key={c.id}
              type="button"
              disabled={submitted}
              aria-pressed={isPicked}
              onClick={() => setActiveColor(c.id)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-2 border-2 transition-all cursor-pointer ${
                isPicked
                  ? 'border-slate-900 bg-white shadow-sm ring-2 ring-sky-300'
                  : 'border-slate-200 bg-white hover:border-slate-400'
              }`}
            >
              <span
                className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                style={{ backgroundColor: c.hex }}
              />
              <span>{c.labelVi}</span>
              {isPicked && <span className="text-sky-700 font-black" aria-hidden="true">✓</span>}
            </button>
          );
        })}
      </div>

      {/* Interactive SVG Black-and-White Line Art Coloring Scene */}
      <div className="rounded-xl overflow-hidden border border-slate-300 bg-white">
        <svg viewBox="0 0 800 360" className="w-full h-auto block" role="img" aria-label="Tranh đen trắng tô màu tương tác Listening Part 5">
          {/* Sky & Ground */}
          <rect x="0" y="0" width="800" height="200" fill="#F8FAFC" />
          <rect x="0" y="200" width="800" height="160" fill="#F1F5F9" stroke="#CBD5E1" />

          {/* Castle Tower + Clickable Flag */}
          <rect x="75" y="105" width="95" height="115" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="95" y="165" width="35" height="55" rx="16" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2" />
          <line x1="122" y1="50" x2="122" y2="105" stroke="#1E293B" strokeWidth="3" />
          <g
            role="button"
            tabIndex={0}
            aria-label="Tô màu lá cờ trên tháp lâu đài"
            onClick={() => handlePaintRegion('flag')}
            onKeyDown={(e) => e.key === 'Enter' && handlePaintRegion('flag')}
            className="cursor-pointer"
          >
            <polygon
              points="122,52 178,66 122,82"
              fill={colorHex(regionColors.flag)}
              stroke="#1E293B"
              strokeWidth="2.5"
            />
          </g>

          {/* Park Gate + Writable Sign */}
          <rect x="275" y="135" width="16" height="85" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="445" y="135" width="16" height="85" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="265" y="95" width="206" height="44" rx="6" fill="#FEF3C7" stroke="#1E293B" strokeWidth="2.5" />
          <text x="368" y="114" textAnchor="middle" fontSize="11" fill="#64748B" fontWeight="600">
            PARK GATE SIGN
          </text>
          <text x="368" y="131" textAnchor="middle" fontSize="16" fill="#0F172A" fontWeight="700">
            {signWord.trim() ? signWord.toUpperCase() : '________'}
          </text>

          {/* Clickable Camping Tent */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Tô màu chiếc lều trên cỏ"
            onClick={() => handlePaintRegion('tent')}
            onKeyDown={(e) => e.key === 'Enter' && handlePaintRegion('tent')}
            className="cursor-pointer"
          >
            <polygon
              points="310,305 390,210 470,305"
              fill={colorHex(regionColors.tent)}
              stroke="#1E293B"
              strokeWidth="2.5"
            />
            <polygon points="370,305 390,252 410,305" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2" />
          </g>

          {/* Music Stage + Writable Banner */}
          <rect x="555" y="110" width="190" height="110" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="575" y="122" width="150" height="38" rx="4" fill="#E0F2FE" stroke="#1E293B" strokeWidth="2" />
          <text x="650" y="147" textAnchor="middle" fontSize="16" fill="#0F172A" fontWeight="700">
            {bannerWord.trim() ? bannerWord.toUpperCase() : '________'}
          </text>
          <text x="650" y="195" textAnchor="middle" fontSize="26">🎸 🥁</text>

          {/* Bench + Clickable Suitcase */}
          <rect x="540" y="275" width="95" height="20" rx="4" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2" />
          <g
            role="button"
            tabIndex={0}
            aria-label="Tô màu chiếc va-li bên ghế băng"
            onClick={() => handlePaintRegion('suitcase')}
            onKeyDown={(e) => e.key === 'Enter' && handlePaintRegion('suitcase')}
            className="cursor-pointer"
          >
            <rect
              x="655"
              y="255"
              width="70"
              height="52"
              rx="8"
              fill={colorHex(regionColors.suitcase)}
              stroke="#1E293B"
              strokeWidth="2.5"
            />
            <rect x="678" y="244" width="24" height="11" rx="3" fill="none" stroke="#1E293B" strokeWidth="2.5" />
          </g>
        </svg>
      </div>

      {/* Writable Inputs for the 2 Signs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5">
          <label htmlFor="p5-sign" className="text-sm font-semibold text-slate-800 block">
            Viết từ lên Biển cổng công viên (Park Gate Sign):
          </label>
          <input
            id="p5-sign"
            type="text"
            disabled={submitted}
            value={signWord}
            onChange={(e) => setSignWord(e.target.value)}
            placeholder="Nhập 1 từ tiếng Anh..."
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-base font-semibold uppercase"
          />
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5">
          <label htmlFor="p5-banner" className="text-sm font-semibold text-slate-800 block">
            Viết từ lên Băng rôn sân khấu (Stage Banner):
          </label>
          <input
            id="p5-banner"
            type="text"
            disabled={submitted}
            value={bannerWord}
            onChange={(e) => setBannerWord(e.target.value)}
            placeholder="Nhập 1 từ tiếng Anh..."
            className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-base font-semibold uppercase"
          />
        </div>
      </div>

      {submitted && (
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
          <p className="font-mono text-base font-bold text-sky-700 tabular-nums">
            Kết quả Part 5: {correctCount}/5 yêu cầu chính xác
          </p>
          <ul className="space-y-1.5 text-sm">
            {LISTENING_PART5.tasks.map((t) => {
              const ok = evaluateTask(t);
              return (
                <li key={t.id} className="flex items-center gap-2">
                  {ok ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                  )}
                  <span className="text-slate-700">
                    <strong>{t.targetLabelVi}:</strong> {t.instructionEn}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="flex justify-end gap-3">
        {submitted ? (
          <button
            type="button"
            onClick={() => {
              setRegionColors({});
              setSignWord('');
              setBannerWord('');
              setSubmitted(false);
            }}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Tô màu lại từ đầu
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            className="px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-sm font-semibold cursor-pointer"
          >
            Chấm điểm Part 5
          </button>
        )}
      </div>
    </div>
  );
}
