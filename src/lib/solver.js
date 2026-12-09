// The beginner-method solver (white cross on top, then layers), used by the 3D cube page and the AI helper.
// It works on a real cube held white on top; realCube and shownSolution convert to and from the screen
// orientation chosen with the bottom-colour setting (see lib/orientation.js).
import { CubeModel, FACE } from '@/lib/cube';
import { validateCubeState } from '@/lib/solveCheck';
import { modelToPhysical, moveToShown } from '@/lib/orientation';
import { t } from '@/i18n';
function _(s) {
  const _tLocal = [],
    x = (r) => (r.endsWith('2') ? 2 : r.endsWith("'") ? 3 : 1),
    n = (r, d) => {
      const l = ((d % 4) + 4) % 4;
      return l === 0 ? null : l === 1 ? r : l === 2 ? `${r}2` : `${r}'`;
    };
  for (const r of s) {
    if (!r) continue;
    const d = r[0];
    if (_tLocal.length > 0 && _tLocal[_tLocal.length - 1][0] === d) {
      const l = _tLocal.pop(),
        c = n(d, x(l) + x(r));
      c && _tLocal.push(c);
    } else _tLocal.push(r);
  }
  return _tLocal;
}
const Y = [
    {
      id: 'UF',
      layer: 'U',
      side: 'F',
      a: [FACE.U, 7],
      b: [FACE.F, 1],
    },
    {
      id: 'UR',
      layer: 'U',
      side: 'R',
      a: [FACE.U, 5],
      b: [FACE.R, 1],
    },
    {
      id: 'UB',
      layer: 'U',
      side: 'B',
      a: [FACE.U, 1],
      b: [FACE.B, 1],
    },
    {
      id: 'UL',
      layer: 'U',
      side: 'L',
      a: [FACE.U, 3],
      b: [FACE.L, 1],
    },
    {
      id: 'DF',
      layer: 'D',
      side: 'F',
      a: [FACE.D, 1],
      b: [FACE.F, 7],
    },
    {
      id: 'DR',
      layer: 'D',
      side: 'R',
      a: [FACE.D, 5],
      b: [FACE.R, 7],
    },
    {
      id: 'DB',
      layer: 'D',
      side: 'B',
      a: [FACE.D, 7],
      b: [FACE.B, 7],
    },
    {
      id: 'DL',
      layer: 'D',
      side: 'L',
      a: [FACE.D, 3],
      b: [FACE.L, 7],
    },
    {
      id: 'FR',
      layer: 'M',
      f1: 'F',
      f2: 'R',
      a: [FACE.F, 5],
      b: [FACE.R, 3],
    },
    {
      id: 'FL',
      layer: 'M',
      f1: 'F',
      f2: 'L',
      a: [FACE.F, 3],
      b: [FACE.L, 5],
    },
    {
      id: 'BR',
      layer: 'M',
      f1: 'B',
      f2: 'R',
      a: [FACE.B, 3],
      b: [FACE.R, 5],
    },
    {
      id: 'BL',
      layer: 'M',
      f1: 'B',
      f2: 'L',
      a: [FACE.B, 5],
      b: [FACE.L, 3],
    },
  ],
  W = [
    {
      id: 'UFR',
      layer: 'U',
      locs: [
        [FACE.U, 8],
        [FACE.R, 0],
        [FACE.F, 2],
      ],
      sexy: ["R'", "D'", 'R', 'D'],
    },
    {
      id: 'UFL',
      layer: 'U',
      locs: [
        [FACE.U, 6],
        [FACE.F, 0],
        [FACE.L, 2],
      ],
      sexy: ["F'", "D'", 'F', 'D'],
    },
    {
      id: 'UBL',
      layer: 'U',
      locs: [
        [FACE.U, 0],
        [FACE.L, 0],
        [FACE.B, 2],
      ],
      sexy: ["L'", "D'", 'L', 'D'],
    },
    {
      id: 'UBR',
      layer: 'U',
      locs: [
        [FACE.U, 2],
        [FACE.B, 0],
        [FACE.R, 2],
      ],
      sexy: ["B'", "D'", 'B', 'D'],
    },
    {
      id: 'DFR',
      layer: 'D',
      locs: [
        [FACE.D, 2],
        [FACE.F, 8],
        [FACE.R, 6],
      ],
      under: 'UFR',
    },
    {
      id: 'DFL',
      layer: 'D',
      locs: [
        [FACE.D, 0],
        [FACE.L, 8],
        [FACE.F, 6],
      ],
      under: 'UFL',
    },
    {
      id: 'DBL',
      layer: 'D',
      locs: [
        [FACE.D, 6],
        [FACE.B, 8],
        [FACE.L, 6],
      ],
      under: 'UBL',
    },
    {
      id: 'DBR',
      layer: 'D',
      locs: [
        [FACE.D, 8],
        [FACE.R, 8],
        [FACE.B, 6],
      ],
      under: 'UBR',
    },
  ],
  ae = ['F', 'R', 'B', 'L'];
function Q(s, _tLocal2) {
  const x = ae.indexOf(s),
    r = (((ae.indexOf(_tLocal2) - x) % 4) + 4) % 4;
  return r === 1 ? ['D'] : r === 2 ? ['D2'] : r === 3 ? ["D'"] : [];
}
function P(s, _tLocal3, x) {
  const n = s.state;
  for (const r of Y) {
    const d = n[r.a[0]][r.a[1]],
      l = n[r.b[0]][r.b[1]];
    if ((d === _tLocal3 && l === x) || (d === x && l === _tLocal3))
      return {
        ...r,
        va: d,
        vb: l,
      };
  }
  return null;
}
function te(s, _tLocal4) {
  const x = s.state;
  for (const n of W) {
    const r = n.locs.map(([d, l]) => x[d][l]);
    if (_tLocal4.every((d) => r.includes(d)))
      return {
        ...n,
        cols: r,
      };
  }
  return null;
}
function y(s, _tLocal5, x) {
  for (const n of x) (s.applyMove(n), _tLocal5.push(n));
}
function Xe(s) {
  const _tLocal6 = [],
    x = [
      {
        side: 'F',
        color: 'G',
        uIdx: 7,
        rightFace: 'R',
      },
      {
        side: 'R',
        color: 'R',
        uIdx: 5,
        rightFace: 'B',
      },
      {
        side: 'B',
        color: 'B',
        uIdx: 1,
        rightFace: 'L',
      },
      {
        side: 'L',
        color: 'O',
        uIdx: 3,
        rightFace: 'F',
      },
    ],
    n = {
      FR: ["R'", 'D', 'R'],
      FL: ['L', "D'", "L'"],
      BR: ['R', "D'", "R'"],
      BL: ["L'", 'D', 'L'],
    };
  for (const r of x) {
    const d = s.state;
    if (d[FACE.U][r.uIdx] === 'W' && d[FACE[r.side]][1] === r.color) continue;
    let l = P(s, 'W', r.color);
    (l.layer === 'U' ? y(s, _tLocal6, [`${l.side}2`]) : l.layer === 'M' && y(s, _tLocal6, n[l.id]),
      (l = P(s, 'W', r.color)),
      y(s, _tLocal6, Q(l.side, r.side)));
    const c = Y.find((i) => i.layer === 'D' && i.side === r.side);
    s.state[c.a[0]][c.a[1]] === 'W'
      ? y(s, _tLocal6, [`${r.side}2`])
      : y(s, _tLocal6, ['D', r.rightFace, `${r.side}'`, `${r.rightFace}'`]);
  }
  return _(_tLocal6);
}
function Je(s) {
  const _tLocal7 = [],
    x = [
      {
        id: 'UFR',
        colors: ['W', 'R', 'G'],
        expected: ['W', 'R', 'G'],
      },
      {
        id: 'UFL',
        colors: ['W', 'G', 'O'],
        expected: ['W', 'G', 'O'],
      },
      {
        id: 'UBL',
        colors: ['W', 'O', 'B'],
        expected: ['W', 'O', 'B'],
      },
      {
        id: 'UBR',
        colors: ['W', 'B', 'R'],
        expected: ['W', 'B', 'R'],
      },
    ],
    n = {
      DFR: 'F',
      DFL: 'L',
      DBL: 'B',
      DBR: 'R',
    },
    r = {
      UFR: 'F',
      UFL: 'L',
      UBL: 'B',
      UBR: 'R',
    },
    d = (l) => W.find((i) => i.id === l.id).locs.every(([i, o], v) => s.state[i][o] === l.expected[v]);
  for (const l of x) {
    if (d(l)) continue;
    let c = te(s, l.colors);
    c.layer === 'U' && (y(s, _tLocal7, c.sexy), (c = te(s, l.colors)));
    const i = n[c.id],
      o = r[l.id];
    y(s, _tLocal7, Q(i, o));
    const v = W.find((f) => f.id === l.id);
    for (let f = 0; f < 6 && !d(l); f++) y(s, _tLocal7, v.sexy);
  }
  return _(_tLocal7);
}
function Ze(s) {
  const _tLocal8 = [],
    x = [
      {
        id: 'FR',
        f1: 'F',
        f2: 'R',
        c1: 'G',
        c2: 'R',
        insertFromF: ["D'", "R'", 'D', 'R', 'D', 'F', "D'", "F'"],
      },
      {
        id: 'FL',
        f1: 'F',
        f2: 'L',
        c1: 'G',
        c2: 'O',
        insertFromF: ['D', 'L', "D'", "L'", "D'", "F'", 'D', 'F'],
      },
      {
        id: 'BR',
        f1: 'B',
        f2: 'R',
        c1: 'B',
        c2: 'R',
        insertFromB: ['D', 'R', "D'", "R'", "D'", "B'", 'D', 'B'],
      },
      {
        id: 'BL',
        f1: 'B',
        f2: 'L',
        c1: 'B',
        c2: 'O',
        insertFromB: ["D'", "L'", 'D', 'L', 'D', 'B', "D'", "B'"],
      },
    ],
    n = {
      F: ["D'", "R'", 'D', 'R', 'D', 'F', "D'", "F'"],
      R: ["D'", "B'", 'D', 'B', 'D', 'R', "D'", "R'"],
      B: ["D'", "L'", 'D', 'L', 'D', 'B', "D'", "B'"],
      L: ["D'", "F'", 'D', 'F', 'D', 'L', "D'", "L'"],
    },
    r = {
      F: ['D', 'L', "D'", "L'", "D'", "F'", 'D', 'F'],
      R: ['D', 'F', "D'", "F'", "D'", "R'", 'D', 'R'],
      B: ['D', 'R', "D'", "R'", "D'", "B'", 'D', 'B'],
      L: ['D', 'B', "D'", "B'", "D'", "L'", 'D', 'L'],
    },
    d = {
      FR: n.F,
      BR: n.R,
      BL: n.B,
      FL: n.L,
    },
    l = {
      F: 'G',
      R: 'R',
      B: 'B',
      L: 'O',
    },
    c = {
      G: 'F',
      R: 'R',
      B: 'B',
      O: 'L',
    },
    i = {
      F: 'R',
      R: 'B',
      B: 'L',
      L: 'F',
    };
  for (const o of x) {
    const v = Y.find((F) => F.id === o.id);
    if (s.state[v.a[0]][v.a[1]] === o.c1 && s.state[v.b[0]][v.b[1]] === o.c2) continue;
    let f = P(s, o.c1, o.c2);
    f.layer === 'M' && (y(s, _tLocal8, d[f.id]), (f = P(s, o.c1, o.c2)));
    const k = s.state[f.b[0]][f.b[1]],
      u = c[k];
    (y(s, _tLocal8, Q(f.side, u)),
      s.state[FACE.D][Y.find((F) => F.layer === 'D' && F.side === u).a[1]] === l[i[u]]
        ? y(s, _tLocal8, n[u])
        : y(s, _tLocal8, r[u]));
  }
  return _(_tLocal8);
}
function es(s) {
  const _tLocal9 = [],
    x = ['F', 'L', 'D', "L'", "D'", "F'"];
  for (let n = 0; n < 4; n++) {
    const r = s.state[FACE.D],
      d = r[1] === 'Y',
      l = r[5] === 'Y',
      c = r[7] === 'Y',
      i = r[3] === 'Y';
    if (d && l && c && i) break;
    i && l && !d && !c
      ? y(s, _tLocal9, x)
      : d && c && !i && !l
        ? y(s, _tLocal9, ['D', ...x])
        : c && l && !d && !i
          ? y(s, _tLocal9, x)
          : l && d && !c && !i
            ? y(s, _tLocal9, ['D', ...x])
            : d && i && !c && !l
              ? y(s, _tLocal9, ['D2', ...x])
              : i && c && !d && !l
                ? y(s, _tLocal9, ["D'", ...x])
                : y(s, _tLocal9, x);
  }
  return _(_tLocal9);
}
function ss(s) {
  const _tLocal0 = [],
    x = ['L', 'D', "L'", 'D', 'L', 'D2', "L'"],
    n = ['L', 'D2', "L'", "D'", 'L', "D'", "L'"],
    r = (d) => [0, 2, 6, 8].filter((l) => d.state[FACE.D][l] === 'Y').length;
  for (let d = 0; d < 4 && r(s) < 4; d++) {
    const l = [[], ['D'], ["D'"], ['D2']],
      c = [x, n];
    let i = null,
      o = -1;
    for (const v of l)
      for (const f of c) {
        const k = s.clone();
        k.applyMoves([...v, ...f]);
        const u = r(k),
          R = u === 4 ? 100 : u === 1 ? 50 : u;
        R > o && ((o = R), (i = [...v, ...f]));
      }
    i && y(s, _tLocal0, i);
  }
  return _(_tLocal0);
}
function as(s) {
  const _tLocal1 = [],
    x = ["L'", 'F', "L'", 'B2', 'L', "F'", "L'", 'B2', 'L2'],
    n = ['L', "D'", 'L', 'D', 'L', 'D', 'L', "D'", "L'", "D'", 'L2'],
    r = () => {
      const l = s.state;
      return (
        l[FACE.F][6] === l[FACE.F][8] &&
        l[FACE.R][6] === l[FACE.R][8] &&
        l[FACE.B][6] === l[FACE.B][8] &&
        l[FACE.L][6] === l[FACE.L][8]
      );
    };
  for (let l = 0; l < 3 && !r(); l++) {
    const c = s.state;
    (c[FACE.B][6] === c[FACE.B][8] ||
      (c[FACE.R][6] === c[FACE.R][8]
        ? y(s, _tLocal1, ['D'])
        : c[FACE.F][6] === c[FACE.F][8]
          ? y(s, _tLocal1, ['D2'])
          : c[FACE.L][6] === c[FACE.L][8] && y(s, _tLocal1, ["D'"])),
      y(s, _tLocal1, x));
  }
  let d = 0;
  for (; s.state[FACE.F][6] !== 'G' && d < 4;) (y(s, _tLocal1, ['D']), d++);
  for (let l = 0; l < 4 && !s.isSolved(); l++) {
    const c = s.state,
      i = (v) => c[v][6] === c[v][7] && c[v][7] === c[v][8];
    i(FACE.B)
      ? y(s, _tLocal1, n)
      : i(FACE.R)
        ? y(s, _tLocal1, ['D', ...n, "D'"])
        : i(FACE.F)
          ? y(s, _tLocal1, ['D2', ...n, 'D2'])
          : i(FACE.L)
            ? y(s, _tLocal1, ["D'", ...n, 'D'])
            : y(s, _tLocal1, n);
    let o = 0;
    for (; s.state[FACE.F][6] !== 'G' && o < 4;) (y(s, _tLocal1, ['D']), o++);
  }
  return _(_tLocal1);
}
// The cube as a real one held white on top (the solver and the checks read real colours).
function realCube(s, bottom) {
  const c = new CubeModel();
  c.state = modelToPhysical(s.state, bottom);
  return c;
}
// A solution found on the real cube, with its moves turned to how the cube is held on screen.
function shownSolution(sol, bottom) {
  const map = (m) => moveToShown(m, bottom);
  return { ...sol, moves: sol.moves.map(map), stages: sol.stages.map((st) => ({ ...st, moves: st.moves.map(map) })) };
}
function Le(s) {
  if (s.isSolved())
    return {
      solved: true,
      alreadySolved: true,
      totalMoves: 0,
      moves: [],
      stages: [],
    };
  const _tLocal10 = validateCubeState(s);
  if (!_tLocal10.valid)
    return {
      solved: false,
      error: _tLocal10.error,
      moves: [],
      stages: [],
    };
  const x = s.clone(),
    r = [
      {
        id: 1,
        title: t('1-bosqich: Oq xoch'),
        description: t('4 ta oq qirrani tepaga (oq markaz atrofiga) yon markazlariga moslab chiqarish.'),
        moves: Xe(x),
      },
      {
        id: 2,
        title: t('2-bosqich: 1-qatlam burchaklari'),
        description: t('4 ta oq burchakni joyiga tushirib, 1-qatlamni to‘liq yig‘ish.'),
        moves: Je(x),
      },
      {
        id: 3,
        title: t('3-bosqich: 2-qatlam qirralari'),
        description: t('O‘rta qatlamdagi 4 ta qirrani o‘z rangli uyalariga tushirish.'),
        moves: Ze(x),
      },
      {
        id: 4,
        title: t('4-bosqich: Sariq xoch'),
        description: t('Oxirgi qatlamda sariq xoch hosil qilish.'),
        moves: es(x),
      },
      {
        id: 5,
        title: t('5-bosqich: Sariq yuzni to‘ldirish'),
        description: t('Sariq tomon burchaklarini burib, butun yuzni sariq rangga keltirish.'),
        moves: ss(x),
      },
      {
        id: 6,
        title: t('6-bosqich: Oxirgi qatlamni tekislash'),
        description: t('Oxirgi qatlam burchak va qirralarini joyiga qo‘yib kubikni to‘liq yechish.'),
        moves: as(x),
      },
    ].filter((l) => l.moves.length > 0),
    d = r.flatMap((l) => l.moves);
  return {
    solved: x.isSolved(),
    alreadySolved: false,
    totalMoves: d.length,
    moves: d,
    stages: r,
  };
}

export { Le as solveCube, realCube, shownSolution };
