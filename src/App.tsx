/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import type { AppSection, GameId, HanaProgress, MockTestRecord, PracticeSkill } from './types/flyers';
import {
  loadProgress,
  recordGameHighScore,
  recordMockTestResult,
  saveProgress,
  touchStudyActivity,
} from './utils/storage';
import { stopSpeaking } from './utils/audio';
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

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const handleNavigate = (section: AppSection) => {
    stopSpeaking();
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      return touchStudyActivity(
        {
          ...prev,
          masteredWordIds,
          mistakeWordIds,
        },
        exists ? 0 : 2,
      );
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
      return touchStudyActivity(
        {
          ...prev,
          grammarUnitScores: {
            ...prev.grammarUnitScores,
            [unitId]: best,
          },
        },
        starsEarned,
      );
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

  const handleUpdateSettings = (patch: Partial<Pick<HanaProgress, 'muted' | 'speechRate'>>) => {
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
        <GrammarSection progress={progress} onCompleteUnit={handleCompleteGrammarUnit} />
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
        <MockTestSection progress={progress} onSaveMockResult={handleSaveMockResult} />
      )}

      {activeSection === 'info' && <InfoAndLibrarySection key={infoTab} initialTab={infoTab} />}
    </LayoutShell>
  );
}
