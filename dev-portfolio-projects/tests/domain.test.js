import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRelease, createRelease, simulateDelivery } from '../src/domain.js';
test('release validation trims and rejects bad values', () => {
  assert.equal(validateRelease({ title: '  Billing  ', stage: 'Ready', priority: 'High' }).title, 'Billing');
  assert.throws(() => validateRelease({ title: 'x', stage: 'Ready', priority: 'High' }));
  assert.throws(() => validateRelease({ title: 'Billing', stage: 'Unknown', priority: 'High' }));
  assert.throws(() => validateRelease({ title: 'Billing', stage: 'Ready', priority: 'Urgent' }));
});
test('release IDs are unique', () => {
  const data = { title: 'Export', stage: 'Backlog', priority: 'Low' };
  assert.notEqual(createRelease(data).id, createRelease(data).id);
});
test('retry simulation uses exponential delays', () => {
  const result = simulateDelivery({ event: 'order.created', failures: 3 });
  assert.deepEqual(result.attempts.map(a => a.status), [503, 503, 503, 200]);
  assert.deepEqual(result.attempts.map(a => a.delayMs), [0, 1000, 2000, 4000]);
});
test('invalid event and failure counts are rejected', () => {
  assert.throws(() => simulateDelivery({ event: '<script>', failures: 1 }));
  assert.throws(() => simulateDelivery({ event: 'order.created', failures: 5 }));
});
