// The cube model must behave exactly like the original build's model.
// Fixture: 40 random sequences recorded from the original minified CubeModel (state after the moves,
// after some undos, after some redos, and the inverse sequence).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CubeModel, invertSequence, generateScramble } from '../src/lib/cube.js';

const cases = JSON.parse(fs.readFileSync(new URL('./fixtures/cube-original.json', import.meta.url), 'utf8'));

test('moves, undo and redo match the original model', () => {
  for (const c of cases) {
    const cube = new CubeModel();
    cube.applyMoves(c.seq);
    assert.equal(cube.getStateString(), c.after);
    assert.equal(cube.isSolved(), c.solved);
    for (let i = 0; i < c.undos; i++) cube.undo();
    assert.equal(cube.getStateString(), c.afterUndo);
    for (let i = 0; i < c.redos; i++) cube.redo();
    assert.equal(cube.getStateString(), c.afterRedo);
    assert.deepEqual(invertSequence(c.seq), c.inverse);
  }
});

test('a sequence followed by its inverse is solved', () => {
  for (let i = 0; i < 50; i++) {
    const seq = generateScramble(25);
    const cube = new CubeModel();
    cube.applyMoves([...seq, ...invertSequence(seq)]);
    assert.ok(cube.isSolved());
  }
});

test('scrambles never turn the same face twice in a row', () => {
  for (let i = 0; i < 200; i++) {
    const s = generateScramble(20);
    for (let j = 1; j < s.length; j++) assert.notEqual(s[j][0], s[j - 1][0]);
  }
});
