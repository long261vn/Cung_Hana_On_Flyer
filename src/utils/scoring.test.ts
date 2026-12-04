import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzePart7Story,
  calculateShields,
  calculateStreak,
  calculateTotalMockShields,
  isAnswerCorrect,
  normalizeAnswer,
} from './scoring';
import { ALL_VOCAB_WORDS, VOCAB_STAGES } from '../data/vocabulary';
import { BALLOON_POP_QUESTIONS, GRAMMAR_UNITS, SENTENCE_BUILDER_ITEMS } from '../data/grammar';
import {
  ALL_LEVEL_VOCAB_STAGES,
  ALL_LEVEL_VOCAB_WORDS,
  MOVERS_VOCAB_STAGES,
  STARTERS_VOCAB_STAGES,
} from '../data/startersMoversVocab';
import {
  ALL_LEVEL_GRAMMAR_UNITS,
  MOVERS_GRAMMAR_UNITS,
  STARTERS_GRAMMAR_UNITS,
} from '../data/startersMoversGrammar';
import { RW_PART7 } from '../data/examPractice';
import {
  categorizeDriveFile,
  DEFAULT_DRIVE_FOLDER_ID,
  DEFAULT_DRIVE_FOLDER_URL,
  extractDriveFolderId,
  formatFileSize,
  getHanaRank,
} from './driveCategorizer';

test('normalizeAnswer strips punctuation, normalizes casing and contractions', () => {
  assert.equal(normalizeAnswer("  Isn't  "), 'is not');
  assert.equal(normalizeAnswer('ROCKET!'), 'rocket');
  assert.equal(normalizeAnswer('  won’t  '), 'will not');
});

test('isAnswerCorrect matches accepted multi-answers flexibly', () => {
  assert.equal(isAnswerCorrect('  Thursday. ', ['thursday']), true);
  assert.equal(isAnswerCorrect("It isn't", ['it is not']), true);
  assert.equal(isAnswerCorrect('', ['thursday']), false);
  assert.equal(isAnswerCorrect('Monday', ['thursday']), false);
});

test('calculateShields converts accuracy to 1-5 Cambridge Shields', () => {
  assert.equal(calculateShields(10, 10), 5);
  assert.equal(calculateShields(8, 10), 4);
  assert.equal(calculateShields(6, 10), 3);
  assert.equal(calculateShields(4, 10), 2);
  assert.equal(calculateShields(1, 10), 1);
});

test('calculateTotalMockShields aggregates 15-shield total accurately', () => {
  const result = calculateTotalMockShields({
    listeningCorrect: 9,
    listeningTotal: 10,
    rwCorrect: 14,
    rwTotal: 15,
    speakingChecklistCount: 4,
    speakingChecklistTotal: 4,
  });
  assert.equal(result.listeningShields, 5);
  assert.equal(result.rwShields, 5);
  assert.equal(result.speakingShields, 5);
  assert.equal(result.totalShields, 15);
});

test('analyzePart7Story counts words, checks 3 scenes, and estimates 0-5 marks', () => {
  const empty = analyzePart7Story('', RW_PART7.sceneKeywords);
  assert.equal(empty.wordCount, 0);
  assert.equal(empty.estimatedMarks, 0);
  assert.equal(empty.meetsMinWords, false);

  const good = analyzePart7Story(RW_PART7.modelBand5, RW_PART7.sceneKeywords);
  assert.equal(good.meetsMinWords, true);
  assert.deepEqual(good.coveredScenes, [true, true, true]);
  assert.equal(good.estimatedMarks, 5);
});

test('calculateStreak increments consecutive days and resets on gaps', () => {
  assert.equal(calculateStreak(null, '2026-12-02', 0), 1);
  assert.equal(calculateStreak('2026-12-02', '2026-12-02', 4), 4);
  assert.equal(calculateStreak('2026-12-01', '2026-12-02', 4), 5);
  assert.equal(calculateStreak('2026-11-28', '2026-12-02', 4), 1);
});

test('curriculum integrity: 18 vocab stages (Starters + Movers + Flyers), 246 unique words', () => {
  assert.equal(STARTERS_VOCAB_STAGES.length, 4);
  assert.equal(MOVERS_VOCAB_STAGES.length, 4);
  assert.equal(VOCAB_STAGES.length, 10);
  assert.equal(ALL_VOCAB_WORDS.length, 150);
  assert.equal(ALL_LEVEL_VOCAB_STAGES.length, 18);
  assert.equal(ALL_LEVEL_VOCAB_WORDS.length, 246);
  assert.equal(VOCAB_STAGES[0].flyersNames?.length, 12);

  const ids = new Set<string>();
  for (const w of ALL_LEVEL_VOCAB_WORDS) {
    assert.ok(w.word.trim().length > 0, `Missing word for ${w.id}`);
    assert.ok(w.ipa.startsWith('/'), `Missing IPA for ${w.word}`);
    assert.ok(w.meaningVi.trim().length > 0, `Missing meaningVi for ${w.word}`);
    assert.ok(w.definitionEn.trim().length > 10, `Missing definitionEn for ${w.word}`);
    assert.ok(w.exampleBlank.includes('___'), `Missing blank in exampleBlank for ${w.word}`);
    assert.notEqual(w.word.toLowerCase(), 'expressive', 'Should use expensive instead of typo expressive');
    assert.equal(ids.has(w.id), false, `Duplicate word id ${w.id}`);
    ids.add(w.id);
  }
});

test('curriculum integrity: 28 grammar units (Starters + Movers + Flyers) with valid questions', () => {
  assert.equal(STARTERS_GRAMMAR_UNITS.length, 5);
  assert.equal(MOVERS_GRAMMAR_UNITS.length, 5);
  assert.equal(GRAMMAR_UNITS.length, 18);
  assert.equal(ALL_LEVEL_GRAMMAR_UNITS.length, 28);
  assert.ok(SENTENCE_BUILDER_ITEMS.length >= 10);
  assert.ok(BALLOON_POP_QUESTIONS.length >= 12);

  for (const unit of ALL_LEVEL_GRAMMAR_UNITS) {
    assert.ok(unit.questions.length >= 4, `Unit ${unit.id} should have at least 4 questions`);
    for (const q of unit.questions) {
      assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length, `Invalid correctIndex in ${q.id}`);
      assert.ok(q.explanationVi.trim().length > 10, `Missing explanation in ${q.id}`);
    }
  }
});

test('driveCategorizer extracts folder IDs, categorizes PDFs, formats sizes, and computes Hana rank', () => {
  assert.equal(extractDriveFolderId(DEFAULT_DRIVE_FOLDER_URL), DEFAULT_DRIVE_FOLDER_ID);
  assert.equal(extractDriveFolderId(DEFAULT_DRIVE_FOLDER_ID), DEFAULT_DRIVE_FOLDER_ID);
  assert.equal(extractDriveFolderId('https://example.com/not-drive'), DEFAULT_DRIVE_FOLDER_ID);

  assert.equal(categorizeDriveFile('Cambridge_Flyers_Sample_Test_1.pdf'), 'flyers-tests');
  assert.equal(categorizeDriveFile('A2_Flyers_Listening_Transcript.pdf'), 'listening-speaking');
  assert.equal(categorizeDriveFile('Flyers_Speaking_Cards_2024.pdf'), 'listening-speaking');
  assert.equal(categorizeDriveFile('Pre_A1_Starters_Wordlist.pdf'), 'starters');
  assert.equal(categorizeDriveFile('A1_Movers_Practice_Book.pdf'), 'movers');
  assert.equal(categorizeDriveFile('Flyers_Wordlist_Picture_Book.pdf'), 'vocabulary');
  assert.equal(categorizeDriveFile('Fun_for_Flyers_Grammar_Workbook.pdf'), 'grammar-workbook');
  assert.equal(categorizeDriveFile('Handbook_Parents_Guide.pdf'), 'other');

  assert.equal(formatFileSize('2048'), '2 KB');
  assert.equal(formatFileSize(String(3 * 1024 * 1024)), '3.0 MB');

  assert.equal(getHanaRank(0).titleVi, 'Nhà Thám Hiểm Nhí');
  assert.equal(getHanaRank(50).titleVi, 'Người Bạn Starters');
  assert.equal(getHanaRank(110).titleVi, 'Phi Hành Gia Movers');
  assert.equal(getHanaRank(200).titleVi, 'Hiệp Sĩ Từ Vựng Flyers');
  assert.equal(getHanaRank(400).titleVi, 'Quán Quân 15 Khiên Vàng');
});
