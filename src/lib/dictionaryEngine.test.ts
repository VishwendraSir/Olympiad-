import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDictionaryFlashcards,
  clearSavedWords,
  computeSceneDiscoveryStats,
  filterDictionaryWords,
  getAllSceneObjects,
  getDailyWordIndex,
  getSavedSceneObjects,
  isWordSaved,
  removeSavedWord,
  toggleSavedWord,
} from './dictionaryEngine';
import { createInitialProgress, sanitizeProgress } from './quizEngine';
import type { VocabScene } from '../types';

const SAMPLE_SCENES: VocabScene[] = [
  {
    id: 'kitchen',
    titleEn: 'Kitchen',
    titleHi: 'रसोई',
    subtitleEn: 'Morning items',
    subtitleHi: 'सुबह की वस्तुएँ',
    imageUrl: '/kitchen.jpg',
    accentHex: '#0F6B5E',
    objects: [
      {
        id: 'kit-kettle',
        sceneId: 'kitchen',
        xPct: 20,
        yPct: 45,
        wordEn: 'Kettle',
        wordHi: 'केतली',
        transliteration: 'Ketli',
        phonetic: '/ˈkɛt.əl/',
        partOfSpeech: { en: 'Noun', hi: 'संज्ञा' },
        exampleEn: 'The kettle is whistling on the stove.',
        exampleHi: 'चूल्हे पर केतली सीटी बजा रही है।',
        tipEn: 'Used to boil water for tea.',
        tipHi: 'चाय के लिए पानी उबालने के काम आती है।',
      },
      {
        id: 'kit-clock',
        sceneId: 'kitchen',
        xPct: 50,
        yPct: 18,
        wordEn: 'Clock',
        wordHi: 'दीवार घड़ी',
        transliteration: 'Deewar Ghadi',
        phonetic: '/klɒk/',
        partOfSpeech: { en: 'Noun', hi: 'संज्ञा' },
        exampleEn: 'The clock shows eight in the morning.',
        exampleHi: 'घड़ी सुबह के आठ बजा रही है।',
        tipEn: 'A wall clock tells the time.',
        tipHi: 'दीवार घड़ी हमें समय बताती है।',
      },
    ],
  },
  {
    id: 'garden',
    titleEn: 'Garden',
    titleHi: 'बगीचा',
    subtitleEn: 'Outdoor items',
    subtitleHi: 'बाहरी वस्तुएँ',
    imageUrl: '/garden.jpg',
    accentHex: '#15803D',
    objects: [
      {
        id: 'gar-kite',
        sceneId: 'garden',
        xPct: 45,
        yPct: 15,
        wordEn: 'Kite',
        wordHi: 'पतंग',
        transliteration: 'Patang',
        phonetic: '/kaɪt/',
        partOfSpeech: { en: 'Noun', hi: 'संज्ञा' },
        exampleEn: 'A bright kite floated in the blue sky.',
        exampleHi: 'नीले आसमान में एक रंगीन पतंग उड़ रही थी।',
        tipEn: 'Rhymes with bright and light.',
        tipHi: 'हवा की दिशा में डोरी से उड़ाई जाती है।',
      },
    ],
  },
];

describe('dictionaryEngine pure logic', () => {
  it('toggles, removes, and clears saved words cleanly without mutating state', () => {
    const p0 = createInitialProgress();
    assert.equal(isWordSaved(p0, 'kit-kettle'), false);

    const p1 = toggleSavedWord(p0, 'kit-kettle');
    assert.deepEqual(p1.savedWords, ['kit-kettle']);
    assert.deepEqual(p0.savedWords, []);
    assert.equal(isWordSaved(p1, 'kit-kettle'), true);

    const p2 = toggleSavedWord(p1, 'gar-kite');
    assert.deepEqual(p2.savedWords, ['kit-kettle', 'gar-kite']);

    const p3 = toggleSavedWord(p2, 'kit-kettle');
    assert.deepEqual(p3.savedWords, ['gar-kite']);

    const p4 = removeSavedWord(p3, 'gar-kite');
    assert.deepEqual(p4.savedWords, []);

    const p5 = clearSavedWords(p2);
    assert.deepEqual(p5.savedWords, []);
  });

  it('sanitizes legacy persisted progress without savedWords safely', () => {
    const legacy = sanitizeProgress({ language: 'en', bookmarks: ['ch1-1'] });
    assert.deepEqual(legacy.savedWords, []);

    const withDupes = sanitizeProgress({ savedWords: ['kit-kettle', 123, 'kit-kettle', 'gar-kite'] });
    assert.deepEqual(withDupes.savedWords, ['kit-kettle', 'gar-kite']);
  });

  it('computes scene discovery progress accurately', () => {
    assert.deepEqual(computeSceneDiscoveryStats(SAMPLE_SCENES[0], []), {
      total: 2,
      saved: 0,
      percent: 0,
    });
    assert.deepEqual(computeSceneDiscoveryStats(SAMPLE_SCENES[0], ['kit-kettle', 'gar-kite']), {
      total: 2,
      saved: 1,
      percent: 50,
    });
    assert.deepEqual(
      computeSceneDiscoveryStats(SAMPLE_SCENES[0], ['kit-kettle', 'kit-clock']),
      { total: 2, saved: 2, percent: 100 },
    );
  });

  it('retrieves, filters, and converts saved words into bilingual flashcards', () => {
    const saved = getSavedSceneObjects(SAMPLE_SCENES, ['gar-kite', 'missing-id', 'kit-kettle']);
    assert.equal(saved.length, 2);
    assert.equal(saved[0].wordEn, 'Kite');
    assert.equal(saved[1].wordEn, 'Kettle');

    const allObjs = getAllSceneObjects(SAMPLE_SCENES);
    assert.equal(allObjs.length, 3);

    assert.equal(filterDictionaryWords(allObjs, 'patang', 'all').length, 1);
    assert.equal(filterDictionaryWords(allObjs, 'केतली', 'all').length, 1);
    assert.equal(filterDictionaryWords(allObjs, '', 'kitchen').length, 2);
    assert.equal(filterDictionaryWords(allObjs, 'kite', 'kitchen').length, 0);

    const cards = buildDictionaryFlashcards(saved);
    assert.equal(cards.length, 2);
    assert.equal(cards[0].id, 'dict:gar-kite');
    assert.equal(cards[0].frontEn, 'Kite');
    assert.equal(cards[0].backHi, 'पतंग');
  });

  it('picks a deterministic daily word index within bounds', () => {
    assert.equal(getDailyWordIndex(0), 0);
    const d1 = new Date('2026-12-24T08:00:00Z');
    const d2 = new Date('2026-12-24T20:00:00Z');
    const idx1 = getDailyWordIndex(32, d1);
    const idx2 = getDailyWordIndex(32, d2);
    assert.equal(idx1, idx2);
    assert.ok(idx1 >= 0 && idx1 < 32);
  });
});
