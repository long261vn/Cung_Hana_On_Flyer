/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import type { AppSection, GameId, HanaProgress, MockTestRecord, PracticeSkill } from './types/flyers';
import {
  bumpDailyStat,
  loadProgress,
  recordGameHighScore,
  recordMockTestResult,
  saveProgress,
  touchStudyActivity,
} from './utils/storage';
import { setDefaultSpeechAccent, stopSpeaking } from './utils/audio';
import LayoutShell from './components/LayoutShell';
import HomeDashboard from './components/HomeDashboard';
import VocabularySection from './components/VocabularySection';
import GrammarSection from './components/GrammarSection';
import PracticeHub from './components/PracticeHub';
import GameArcade from './components/GameArcade';
import MockTestSection from './components/MockTestSection';
import InfoAndLibrarySection from './components/InfoAndLibrarySection';

const VALID_SECTIONS: AppSection[] = [
  'home',
  'vocabulary',
  'grammar',
  'practice',
  'games',
  'mock-test',
  'info',
];

function readInitialSection(): AppSection {
  if (typeof window === 'undefined') return 'home';
  const params = new URLSearchParams(window.location.search);
  const section = params.get('section') as AppSection | null;
  if (section && VALID_SECTIONS.includes(section)) {
    return section;
  }
  if (params.get('autostart') === '1') {
    return 'vocabulary';
  }
  return 'home';
}

function readInitialInfoTab(): 'guide' | 'pdf' {
  if (typeof window === 'undefined') return 'guide';
  const params = new URLSearchParams(window.location.search);
  return params.get('tab') === 'pdf' ? 'pdf' : 'guide';
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>(readInitialSection);
  const [practiceSkill, setPracticeSkill] = useState<PracticeSkill>('listening');
  const [infoTab, setInfoTab] = useState<'guide' | 'pdf'>(readInitialInfoTab);
  const [progress, setProgress] = useState<HanaProgress>(() => loadProgress());
  const [isMockTestRunning, setIsMockTestRunning] = useState(false);
  const [pendingNavSection, setPendingNavSection] = useState<AppSection | null>(null);

  useEffect(() => {
    saveProgress(progress);
    setDefaultSpeechAccent(progress.speechAccent);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('large-text', progress.largeText);
    }
  }, [progress]);

  const executeNavigate = (section: AppSection) => {
    stopSpeaking();
    setIsMockTestRunning(false);
    setPendingNavSection(null);
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (section: AppSection) => {
    if (section === activeSection) return;
    if (activeSection === 'mock-test' && isMockTestRunning) {
      setPendingNavSection(section);
      return;
    }
    executeNavigate(section);
  };

  const handleOpenPracticeSkill = (skill: PracticeSkill) => {
    stopSpeaking();
    setPracticeSkill(skill);
    setActiveSection('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenInfoTab = (tab: 'guide' | 'pdf') => {
    stopSpeaking();
    setInfoTab(tab);
    setActiveSection('info');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleMastered = (wordId: string) => {
    setProgress((prev) => {
      const exists = prev.masteredWordIds.includes(wordId);
      const masteredWordIds = exists
        ? prev.masteredWordIds.filter((id) => id !== wordId)
        : [...prev.masteredWordIds, wordId];
      const mistakeWordIds = exists
        ? prev.mistakeWordIds
        : prev.mistakeWordIds.filter((id) => id !== wordId);
      const next = touchStudyActivity(
        {
          ...prev,
          masteredWordIds,
          mistakeWordIds,
        },
        exists ? 0 : 2,
      );
      return exists ? next : bumpDailyStat(next, 'wordsMastered', 1);
    });
  };

  const handleMarkMistake = (wordId: string, isMistake: boolean) => {
    setProgress((prev) => {
      const has = prev.mistakeWordIds.includes(wordId);
      if (isMistake && !has) {
        return { ...prev, mistakeWordIds: [...prev.mistakeWordIds, wordId] };
      }
      if (!isMistake && has) {
        return { ...prev, mistakeWordIds: prev.mistakeWordIds.filter((id) => id !== wordId) };
      }
      return prev;
    });
  };

  const handleMarkGrammarMistake = (questionId: string, isMistake: boolean) => {
    setProgress((prev) => {
      const has = prev.mistakeGrammarQuestionIds.includes(questionId);
      if (isMistake && !has) {
        return {
          ...prev,
          mistakeGrammarQuestionIds: [...prev.mistakeGrammarQuestionIds, questionId],
        };
      }
      if (!isMistake && has) {
        return {
          ...prev,
          mistakeGrammarQuestionIds: prev.mistakeGrammarQuestionIds.filter(
            (id) => id !== questionId,
          ),
        };
      }
      return prev;
    });
  };

  const handleCompleteStagePractice = (stageId: string, scorePercent: number) => {
    setProgress((prev) => {
      const best = Math.max(prev.vocabStageScores[stageId] ?? 0, scorePercent);
      const starsEarned = scorePercent >= 80 ? 12 : scorePercent >= 60 ? 8 : 4;
      return touchStudyActivity(
        {
          ...prev,
          vocabStageScores: {
            ...prev.vocabStageScores,
            [stageId]: best,
          },
        },
        starsEarned,
      );
    });
  };

  const handleCompleteGrammarUnit = (unitId: string, scorePercent: number) => {
    setProgress((prev) => {
      const best = Math.max(prev.grammarUnitScores[unitId] ?? 0, scorePercent);
      const starsEarned = scorePercent >= 75 ? 10 : 5;
      const next = touchStudyActivity(
        {
          ...prev,
          grammarUnitScores: {
            ...prev.grammarUnitScores,
            [unitId]: best,
          },
        },
        starsEarned,
      );
      return scorePercent >= 50 ? bumpDailyStat(next, 'grammarDone', 1) : next;
    });
  };

  const handleRecordPartScore = (partKey: string, scorePercent: number) => {
    setProgress((prev) => {
      const best = Math.max(prev.practicePartScores[partKey] ?? 0, scorePercent);
      const starsEarned = scorePercent >= 80 ? 15 : 8;
      return touchStudyActivity(
        {
          ...prev,
          practicePartScores: {
            ...prev.practicePartScores,
            [partKey]: best,
          },
        },
        starsEarned,
      );
    });
  };

  const handleRecordGameScore = (gameId: GameId, score: number, stars: number) => {
    setProgress((prev) => recordGameHighScore(prev, gameId, score, stars));
  };

  const handleSaveMockResult = (record: MockTestRecord) => {
    setProgress((prev) => recordMockTestResult(prev, record));
  };

  const handleUpdateSettings = (
    patch: Partial<Pick<HanaProgress, 'muted' | 'speechRate' | 'speechAccent' | 'largeText'>>,
  ) => {
    setProgress((prev) => ({
      ...prev,
      ...patch,
    }));
  };

  const handleImportProgress = (imported: HanaProgress) => {
    setProgress(imported);
  };

  return (
    <LayoutShell activeSection={activeSection} onNavigate={handleNavigate}>
      {activeSection === 'home' && (
        <HomeDashboard
          progress={progress}
          onNavigate={handleNavigate}
          onOpenPracticeSkill={handleOpenPracticeSkill}
          onOpenInfoTab={handleOpenInfoTab}
          onUpdateSettings={handleUpdateSettings}
          onImportProgress={handleImportProgress}
        />
      )}

      {activeSection === 'vocabulary' && (
        <VocabularySection
          progress={progress}
          onToggleMastered={handleToggleMastered}
          onMarkMistake={handleMarkMistake}
          onCompleteStagePractice={handleCompleteStagePractice}
        />
      )}

      {activeSection === 'grammar' && (
        <GrammarSection
          progress={progress}
          onCompleteUnit={handleCompleteGrammarUnit}
          onMarkGrammarMistake={handleMarkGrammarMistake}
        />
      )}

      {activeSection === 'practice' && (
        <PracticeHub
          initialSkill={practiceSkill}
          progress={progress}
          onRecordPartScore={handleRecordPartScore}
        />
      )}

      {activeSection === 'games' && (
        <GameArcade progress={progress} onRecordGameScore={handleRecordGameScore} />
      )}

      {activeSection === 'mock-test' && (
        <MockTestSection
          progress={progress}
          onSaveMockResult={handleSaveMockResult}
          onRunningChange={setIsMockTestRunning}
        />
      )}

      {activeSection === 'info' && <InfoAndLibrarySection key={infoTab} initialTab={infoTab} />}

      {pendingNavSection && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mock-exit-title"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="storybook-card bg-white max-w-sm w-full p-5 sm:p-6 space-y-4 shadow-xl">
            <h2 id="mock-exit-title" className="font-display text-xl font-extrabold text-slate-900">
              Bạn đang làm bài thi thử!
            </h2>
            <p className="text-[15px] text-slate-600 leading-relaxed">
              Nếu rời khỏi phòng thi ngay lúc này, các câu trả lời bạn vừa chọn sẽ bị mất. Bạn có muốn ở lại làm tiếp không?
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setPendingNavSection(null)}
                className="min-h-[46px] px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-[15px] font-bold cursor-pointer"
              >
                Ở lại làm tiếp
              </button>
              <button
                type="button"
                onClick={() => executeNavigate(pendingNavSection)}
                className="min-h-[46px] px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-[15px] font-bold cursor-pointer"
              >
                Thoát bài thi
              </button>
            </div>
          </div>
        </div>
      )}
    </LayoutShell>
  );
}
