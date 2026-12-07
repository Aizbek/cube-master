import { test } from 'node:test';
import assert from 'node:assert/strict';

const { averageOf, meanOf, bestSingle, formatTime, formatSolve, inspectionPenalty, solvesToCsv } = await import(
  '../src/lib/solveStats.js'
);

const s = (ms, penalty = null) => ({ id: ms, ms, penalty, scramble: ['R', 'U'], date: 0 });

test('Ao5 drops the best and the worst', () => {
  // 10, 12, 14, 16, 30 -> mean of 12, 14, 16
  assert.equal(averageOf([s(10000), s(12000), s(14000), s(16000), s(30000)], 5), 14000);
});

test('one DNF counts as the worst, two make a DNF average', () => {
  assert.equal(averageOf([s(10000), s(12000), s(14000), s(16000), s(1, 'DNF')], 5), 14000);
  assert.equal(averageOf([s(10000), s(12000), s(14000), s(1, 'DNF'), s(1, 'DNF')], 5), Infinity);
});

test('+2 adds two seconds', () => {
  assert.equal(averageOf([s(10000, '+2'), s(12000), s(14000), s(16000), s(30000)], 5), 14000);
  assert.equal(formatSolve(s(10000, '+2')), '00:12.00+');
});

test('averages need enough solves', () => {
  assert.equal(averageOf([s(1000)], 5), null);
  assert.equal(averageOf(Array.from({ length: 12 }, (_, i) => s((i + 1) * 1000)), 12), 6500);
});

test('mean and best ignore DNFs', () => {
  assert.equal(meanOf([s(10000), s(20000), s(5, 'DNF')]), 15000);
  assert.equal(bestSingle([s(10000), s(9000, 'DNF'), s(11000)]), 10000);
});

test('inspection penalties', () => {
  assert.equal(inspectionPenalty(14999), null);
  assert.equal(inspectionPenalty(16000), '+2');
  assert.equal(inspectionPenalty(17001), 'DNF');
});

test('formatting and CSV', () => {
  assert.equal(formatTime(83456), '01:23.45');
  assert.equal(formatTime(Infinity), 'DNF');
  const csv = solvesToCsv([s(12340, '+2'), s(10000)], ['#', 'time', 'penalty', 'result', 'scramble', 'date']);
  const lines = csv.split('\r\n');
  assert.equal(lines.length, 3);
  assert.equal(lines[1], '"1","10.00","","10.00","R U","1970-01-01T00:00:00.000Z"');
  assert.equal(lines[2], '"2","12.34","+2","14.34","R U","1970-01-01T00:00:00.000Z"');
});
