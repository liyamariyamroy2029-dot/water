const test = require('node:test');
const assert = require('node:assert/strict');
const {
  formatDateKey,
  isValidDateKey,
  buildDateWindow,
} = require('../src/utils/dateUtils');

test('formatDateKey formats YYYY-MM-DD', () => {
  const d = new Date(2026, 11, 26); // Dec 26, 2026
  assert.equal(formatDateKey(d), '2026-12-26');
});

test('isValidDateKey validates calendar dates', () => {
  assert.equal(isValidDateKey('2026-12-26'), true);
  assert.equal(isValidDateKey('2026-02-30'), false);
  assert.equal(isValidDateKey('26-12-2026'), false);
});

test('buildDateWindow creates contiguous day keys ending on target date', () => {
  const window = buildDateWindow('2026-12-26', 4);
  assert.deepEqual(window, [
    '2026-12-23',
    '2026-12-24',
    '2026-12-25',
    '2026-12-26',
  ]);
});
