import test from 'node:test';
import assert from 'node:assert/strict';
import { DATA_WADI_RESMI, SOAL_KUIS, SALT_LEVELS } from './wadiData';
import {
  calculateSaltGrams,
  formatSaltCalculation,
  evaluateMicroSwitches,
  getResearchDayData,
  getQuizScore,
  appendResearchLog,
  canAccessKitchenStep,
  hasEarnedPeracik,
  hasEarnedPenjelajahMikro,
  hasEarnedPeneliti,
  isSpoiledSample,
  isEarliestSpoiledSample,
  getQuizPreviewSpec,
} from './wadiRules';

test('salt calculations for 500 g fish are exact', () => {
  assert.equal(calculateSaltGrams('5'), 25);
  assert.equal(calculateSaltGrams('7.5'), 37.5);
  assert.equal(calculateSaltGrams('10'), 50);

  assert.equal(formatSaltCalculation('5'), '5% × 500 g = 25 g');
  assert.equal(formatSaltCalculation('7.5'), '7,5% × 500 g = 37,5 g');
  assert.equal(formatSaltCalculation('10'), '10% × 500 g = 50 g');
});

test('day 7 bacterial capsules match official data exactly: 112, 54, 13', () => {
  const d5 = getResearchDayData('5', 7);
  const d75 = getResearchDayData('7.5', 7);
  const d10 = getResearchDayData('10', 7);

  assert.equal(d5.kind, 'day-7-full');
  assert.equal(d75.kind, 'day-7-full');
  assert.equal(d10.kind, 'day-7-full');

  assert.equal(d5.capsules, 112);
  assert.equal(d75.capsules, 54);
  assert.equal(d10.capsules, 13);
});

test('all 12 combinations of salt and day 7..10 match official ujiAromaRasa', () => {
  for (const salt of SALT_LEVELS) {
    for (const day of [7, 8, 9, 10]) {
      const res = getResearchDayData(salt, day);
      const expected = DATA_WADI_RESMI.ujiAromaRasa[salt][String(day)];
      assert.notEqual(res.kind, 'no-measurement');
      assert.deepEqual(res.aromaRasa, expected, `mismatch for ${salt}% day ${day}`);
    }
  }
});

test('days 1..6 return no measurement data, no numbers, no capsules', () => {
  for (const salt of SALT_LEVELS) {
    for (let day = 1; day <= 6; day++) {
      const res = getResearchDayData(salt, day);
      assert.equal(res.kind, 'no-measurement');
      assert.equal(res.aromaRasa, null);
      assert.equal(res.lab, null);
      assert.equal(res.capsules, null);
      assert.equal(res.notice, 'Belum ada data pengukuran pada hari ini');
    }
  }
});

test('days 8..10 omit lab numbers and capsules with exact notice', () => {
  for (const salt of SALT_LEVELS) {
    for (const day of [8, 9, 10]) {
      const res = getResearchDayData(salt, day);
      assert.equal(res.kind, 'aroma-only');
      assert.equal(res.lab, null);
      assert.equal(res.capsules, null);
      assert.equal(res.notice, 'Bakteri dan pH hanya diukur pada hari ke-7');
    }
  }
});

test('all 8 switch combinations in Babak 2 obey exact top-to-bottom priority rule', () => {
  const cases = [
    {
      s: { garam: true, samu: true, tutup: true },
      msg: 'Asam laktat bertambah, pH turun, dan mikroba pembusuk terhambat.',
      off: [],
    },
    {
      s: { garam: true, samu: true, tutup: false },
      msg: 'Toples terbuka. Udara masuk dan ikan mudah tercemar.',
      off: ['Tutup rapat'],
    },
    {
      s: { garam: true, samu: false, tutup: true },
      msg: 'Bakteri asam laktat kekurangan karbohidrat. Asam yang terbentuk sedikit.',
      off: ['Samu'],
    },
    {
      s: { garam: true, samu: false, tutup: false },
      msg: 'Bakteri asam laktat kekurangan karbohidrat. Asam yang terbentuk sedikit.',
      off: ['Samu', 'Tutup rapat'],
    },
    {
      s: { garam: false, samu: true, tutup: true },
      msg: 'Tanpa garam, mikroba pembusuk mudah tumbuh. Ikan cepat busuk.',
      off: ['Garam'],
    },
    {
      s: { garam: false, samu: true, tutup: false },
      msg: 'Tanpa garam, mikroba pembusuk mudah tumbuh. Ikan cepat busuk.',
      off: ['Garam', 'Tutup rapat'],
    },
    {
      s: { garam: false, samu: false, tutup: true },
      msg: 'Tanpa garam, mikroba pembusuk mudah tumbuh. Ikan cepat busuk.',
      off: ['Garam', 'Samu'],
    },
    {
      s: { garam: false, samu: false, tutup: false },
      msg: 'Tanpa garam, mikroba pembusuk mudah tumbuh. Ikan cepat busuk.',
      off: ['Garam', 'Samu', 'Tutup rapat'],
    },
  ];

  for (const c of cases) {
    const out = evaluateMicroSwitches(c.s);
    assert.equal(out.message, c.msg, `wrong message for ${JSON.stringify(c.s)}`);
    assert.deepEqual(out.offSwitches, c.off, `wrong offSwitches for ${JSON.stringify(c.s)}`);
  }
});

test('quiz answer keys match 1B, 2A, 3C, 4D, 5A, 6B, 7C, 8D', () => {
  const keys = SOAL_KUIS.map((q) => `${q.id}${q.correctKey}`);
  assert.deepEqual(keys, ['1B', '2A', '3C', '4D', '5A', '6B', '7C', '8D']);

  const allCorrect = getQuizScore({
    1: 'B',
    2: 'A',
    3: 'C',
    4: 'D',
    5: 'A',
    6: 'B',
    7: 'C',
    8: 'D',
  });
  assert.equal(allCorrect.correct, 8);
  assert.equal(allCorrect.total, 8);
  assert.deepEqual(allCorrect.wrongIds, []);
});

test('research log appends days 7..10 once and skips days 1..6', () => {
  let logs = appendResearchLog([], '5', 4);
  assert.equal(logs.length, 0);
  logs = appendResearchLog(logs, '5', 7);
  logs = appendResearchLog(logs, '5', 7);
  assert.equal(logs.length, 1);
  assert.equal(logs[0].status, 'Khas');
  logs = appendResearchLog(logs, '5', 9);
  assert.equal(logs.length, 2);
  assert.equal(logs[1].status, 'Busuk');
});

test('step access and badge gating enforce full learning flow', () => {
  assert.equal(canAccessKitchenStep(1, [], false), true);
  assert.equal(canAccessKitchenStep(2, [], false), false);
  assert.equal(canAccessKitchenStep(6, [], false), false);
  assert.equal(canAccessKitchenStep(6, [], true), true);
  assert.equal(canAccessKitchenStep(2, [1], false), true);

  assert.equal(hasEarnedPeracik([6]), false);
  assert.equal(hasEarnedPeracik([1, 2, 3, 4, 5, 6]), true);

  assert.equal(hasEarnedPenjelajahMikro(true, false), false);
  assert.equal(hasEarnedPenjelajahMikro(false, true), false);
  assert.equal(hasEarnedPenjelajahMikro(true, true), true);

  assert.equal(isSpoiledSample('5', 5), false);
  assert.equal(isSpoiledSample('5', 8), false);
  assert.equal(isSpoiledSample('5', 9), true);
  assert.equal(isEarliestSpoiledSample('5', 9), true);
  assert.equal(isEarliestSpoiledSample('7.5', 10), false);

  assert.equal(
    hasEarnedPeneliti({
      researchSawDay7: true,
      researchPrediction: '5',
      researchTrackedSpoil: null,
      researchDecision: null,
    }),
    false,
  );
  assert.equal(
    hasEarnedPeneliti({
      researchSawDay7: true,
      researchPrediction: '5',
      researchTrackedSpoil: { salt: '5', day: 9 },
      researchDecision: { salt: '7.5', day: 7, reasons: ['proteinnya tinggi'] },
    }),
    true,
  );

  assert.equal(getQuizPreviewSpec(2).kitchenStep, 3);
  assert.equal(getQuizPreviewSpec(6).kitchenStep, 2);
  assert.equal(getQuizPreviewSpec(7).researchDay, 9);
  assert.equal(getQuizPreviewSpec(7).selectedJar, '5');
  assert.equal(getQuizPreviewSpec(4).showChart3D, true);
});
