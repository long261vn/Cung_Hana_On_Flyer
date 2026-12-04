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
    mobileLabel: string;
    label: string;
    meta: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'listening',
      mobileLabel: 'Nghe',
      label: 'Listening (P1–5)',
      meta: `${listeningDone}/5`,
      icon: Headphones,
    },
    {
      id: 'reading-writing',
      mobileLabel: 'Đọc & Viết',
      label: 'Reading & Writing (P1–7)',
      meta: `${rwDone}/7`,
      icon: FileCheck2,
    },
    {
      id: 'speaking',
      mobileLabel: 'Nói',
      label: 'Speaking (P1–4)',
      meta: `${speakingDone}/4`,
      icon: Mic,
    },
  ];

  return (
    <div className="space-y-3.5 sm:space-y-5">
      {/* Compact Header & Horizontal 3-Column Skill Switcher */}
      <div className="space-y-2.5 sm:space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="font-display text-lg sm:text-2xl font-extrabold text-slate-900">
            Luyện thi 4 kỹ năng
          </h1>
          <span className="text-[11px] sm:text-xs font-bold text-sky-700">
            16 Part · A2 Flyers
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Chọn kỹ năng luyện thi"
          className="grid grid-cols-3 gap-1 sm:gap-2 p-1 bg-slate-100 rounded-xl sm:rounded-2xl w-full"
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
                className={`px-2 sm:px-4 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-center sm:text-left transition-colors cursor-pointer flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1 sm:gap-2.5 ${
                  isSelected
                    ? 'bg-white text-sky-800 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900 font-semibold'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <div className="min-w-0 leading-tight">
                  <p className="text-[11px] sm:text-sm whitespace-nowrap">
                    <span className="sm:hidden">{tab.mobileLabel}</span>
                    <span className="hidden sm:inline">{tab.label}</span>
                  </p>
                  <p className="text-[10px] sm:text-[11px] text-slate-500 font-mono tabular-nums">
                    {tab.meta} phần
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
