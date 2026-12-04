import React, { useEffect, useState } from 'react';
import { FileCheck2, Headphones, Mic } from 'lucide-react';
import type { HanaProgress, PracticeSkill } from '../types/flyers';
import ListeningPractice from './ListeningPractice';
import ReadingWritingPractice from './ReadingWritingPractice';
import SpeakingPractice from './SpeakingPractice';

interface PracticeHubProps {
  initialSkill: PracticeSkill;
  progress: HanaProgress;
  onRecordPartScore: (partKey: string, scorePercent: number) => void;
}

const LISTENING_KEYS = ['listening-p1', 'listening-p2', 'listening-p3', 'listening-p4', 'listening-p5'];
const RW_KEYS = ['rw-p1', 'rw-p2', 'rw-p3', 'rw-p4', 'rw-p5', 'rw-p6', 'rw-p7'];
const SPEAKING_KEYS = ['speaking-p1', 'speaking-p2', 'speaking-p3', 'speaking-p4'];

export default function PracticeHub({
  initialSkill,
  progress,
  onRecordPartScore,
}: PracticeHubProps) {
  const [activeSkill, setActiveSkill] = useState<PracticeSkill>(initialSkill);

  useEffect(() => {
    setActiveSkill(initialSkill);
  }, [initialSkill]);

  const countDone = (keys: string[]) =>
    keys.filter((k) => (progress.practicePartScores[k] ?? 0) >= 60).length;

  const listeningDone = countDone(LISTENING_KEYS);
  const rwDone = countDone(RW_KEYS);
  const speakingDone = countDone(SPEAKING_KEYS);

  const tabs: {
    id: PracticeSkill;
    label: string;
    meta: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'listening',
      label: 'Listening (P1–5)',
      meta: `${listeningDone}/5 phần`,
      icon: Headphones,
    },
    {
      id: 'reading-writing',
      label: 'Reading & Writing (P1–7)',
      meta: `${rwDone}/7 phần`,
      icon: FileCheck2,
    },
    {
      id: 'speaking',
      label: 'Speaking (P1–4)',
      meta: `${speakingDone}/4 phần`,
      icon: Mic,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Skill Switcher */}
      <div className="space-y-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-sky-700">
            Luyện đề theo đúng 16 Part chính thức của Cambridge A2 Flyers
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Luyện kỹ năng từng Part
          </h1>
          <p className="text-sm text-slate-600">
            Chọn kỹ năng bé muốn rèn luyện hôm nay: Nghe 2 giọng đọc, Đọc & Viết truyện 3 tranh hoặc Tập nói có ghi âm.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Chọn kỹ năng luyện thi"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 bg-slate-100 rounded-2xl w-full"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeSkill === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveSkill(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-left transition-colors cursor-pointer flex items-center gap-3 ${
                  isSelected
                    ? 'bg-white text-sky-800 shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm leading-tight whitespace-nowrap">{tab.label}</p>
                  <p className="text-[11px] text-slate-500 font-sans">
                    <span className="font-mono tabular-nums">{tab.meta.split(' ')[0]}</span> phần
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Skill View */}
      {activeSkill === 'listening' && (
        <ListeningPractice progress={progress} onRecordPartScore={onRecordPartScore} />
      )}
      {activeSkill === 'reading-writing' && (
        <ReadingWritingPractice progress={progress} onRecordPartScore={onRecordPartScore} />
      )}
      {activeSkill === 'speaking' && (
        <SpeakingPractice progress={progress} onRecordPartScore={onRecordPartScore} />
      )}
    </div>
  );
}
