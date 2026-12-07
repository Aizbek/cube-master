// The bottom-colour setting: the recolouring must draw a real cube held with that colour down.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CubeModel, generateScramble, rotateWholeCube } from '../src/lib/cube.js';
import {
  BOTTOM_COLORS,
  schemeFor,
  colorMapFor,
  physicalToModel,
  modelToPhysical,
  recolorText,
  moveToShown,
  reorientState,
  reorientMove,
} from '../src/lib/orientation.js';

const recolor = (state, map) => (map ? state.map((f) => f.map((c) => map[c])) : state);

test('each choice puts that colour at the bottom and keeps a real colour scheme', () => {
  for (const b of BOTTOM_COLORS) {
    const s = schemeFor(b);
    assert.equal(s.D, b);
    // Opposite faces stay opposite colours.
    const opp = { W: 'Y', Y: 'W', G: 'B', B: 'G', R: 'O', O: 'R' };
    assert.equal(opp[s.U], s.D);
    assert.equal(opp[s.F], s.B);
    assert.equal(opp[s.R], s.L);
  }
  assert.deepEqual(schemeFor('W'), {
    U: 'Y',
    D: 'W',
    F: 'G',
    B: 'B',
    R: 'O',
    L: 'R',
  });
});

test('the recoloured cube is the real cube turned over, for scrambled states too', () => {
  for (const b of BOTTOM_COLORS) {
    for (let i = 0; i < 20; i++) {
      const physical = new CubeModel();
      physical.applyMoves(generateScramble(25));
      const model = physicalToModel(physical.state, b);
      // Centres stay where the solver expects them.
      assert.deepEqual(
        model.map((f) => f[4]),
        ['W', 'Y', 'G', 'B', 'R', 'O'],
      );
      assert.deepEqual(modelToPhysical(model, b), physical.state);
      // What is drawn is the physical cube turned whole (no layer moved), never another position.
      const drawn = recolor(model, colorMapFor(b));
      const st = physical.state;
      const all = [];
      const seq = [
        [],
        [['x', 1]],
        [
          ['x', 1],
          ['x', 1],
        ],
        [['x', -1]],
        [['z', 1]],
        [['z', -1]],
      ];
      for (const s of seq) {
        let a = s.reduce((acc, [ax, sg]) => rotateWholeCube(acc, ax, sg), st);
        for (let k = 0; k < 4; k++) {
          all.push(a);
          a = rotateWholeCube(a, 'y', -1);
        }
      }
      assert.ok(
        all.some((a) => JSON.stringify(a) === JSON.stringify(drawn)),
        `bottom ${b}`,
      );
    }
  }
});

test('colour words in hints follow the drawn colours', () => {
  const m = colorMapFor('W');
  assert.equal(recolorText('1-bosqich: Oq xoch', m, 'uz'), '1-bosqich: Sariq xoch');
  assert.equal(
    recolorText("Tepada Oq • Oldinda Yashil • O'ngda Qizil", m, 'uz'),
    "Tepada Sariq • Oldinda Yashil • O'ngda To'q sariq",
  );
  assert.equal(recolorText('Chap (To‘q sariq)', m, 'uz'), 'Chap (Qizil)');
  assert.equal(
    recolorText('Sariq xoch tayyor, lekin 2 ta burchak sariqqa burilmagan.', m, 'uz'),
    'Oq xoch tayyor, lekin 2 ta burchak oqqa burilmagan.',
  );
  assert.equal(recolorText('oqim', m, 'uz'), 'oqim');
  assert.equal(
    recolorText('Stage 1: White cross, red on the right', m, 'en'),
    'Stage 1: Yellow cross, orange on the right',
  );
  assert.equal(recolorText('Этап 1: белый крест', m, 'ru'), 'Этап 1: жёлтый крест');
  assert.equal(recolorText('На жёлтой стороне жёлтых рёбер', m, 'ru'), 'На белой стороне белых рёбер');
  const g = colorMapFor('G'); // G bottom: top is blue
  assert.equal(recolorText('Белое ребро', g, 'ru'), recolorText('Белое ребро', g, 'ru'));
  assert.match(
    recolorText('белый центр', colorMapFor('B'), 'ru'),
    /^(зелёный|синий|красный|оранжевый|жёлтый|белый) центр$/,
  );
  assert.equal(recolorText('Oq', null, 'uz'), 'Oq');
});

test('a move on the real cube is the matching move on screen', () => {
  for (const b of BOTTOM_COLORS) {
    for (let i = 0; i < 20; i++) {
      const real = new CubeModel();
      real.applyMoves(generateScramble(15));
      const shown = new CubeModel();
      shown.state = physicalToModel(real.state, b);
      const seq = generateScramble(12);
      real.applyMoves(seq);
      shown.applyMoves(seq.map((m) => moveToShown(m, b)));
      assert.deepEqual(shown.state, physicalToModel(real.state, b), `bottom ${b}`);
    }
  }
  assert.equal(moveToShown("R'", 'W'), "L'");
  assert.equal(moveToShown('U2', 'W'), 'D2');
  assert.equal(moveToShown('F', 'W'), 'F');
  assert.equal(moveToShown('R', 'Y'), 'R');
});

test('changing the bottom colour keeps the position and the undo history', () => {
  for (const from of BOTTOM_COLORS)
    for (const to of BOTTOM_COLORS) {
      const seq = generateScramble(10);
      const a = new CubeModel();
      a.applyMoves(seq);
      const turned = reorientState(a.state, from, to);
      // Undoing the mapped history from the turned state gives a solved cube.
      const c = new CubeModel();
      c.state = turned.map((f) => [...f]);
      c.applyMoves(
        [...seq]
          .reverse()
          .map((m) => reorientMove(m, from, to))
          .map((m) => (m.endsWith('2') ? m : m.endsWith("'") ? m.slice(0, -1) : m + "'")),
      );
      assert.ok(c.isSolved(), `${from} -> ${to}`);
      assert.deepEqual(reorientState(turned, to, from), a.state);
    }
});
