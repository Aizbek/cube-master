import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Eye,
  GraduationCap,
  Grid3x3,
  Info,
  Keyboard,
  Lightbulb,
  Palette,
  Pause,
  Play,
  Redo2,
  Repeat,
  RotateCcw,
  RotateCcwClock,
  Shuffle,
  Sparkles,
  TriangleAlert,
  Undo2,
  Volume2,
  VolumeX,
  WandSparkles,
  X,
} from 'lucide-react';
import { CubeModel, FACE, inverseMove } from '@/lib/cube';
import { useCubeStore } from '@/store/cubeStore';
import { analyzeSolveStage, validateCubeState } from '@/lib/solveCheck';
import CubeFaceDisplay from '@/components/CubeFaceDisplay';
import BottomColorPicker from '@/components/BottomColorPicker';
import { physicalToModel, modelToPhysical, moveToShown } from '@/lib/orientation';
import CubeRenderer from '@/components/CubeRenderer';
import { MOVE_INFO } from '@/data/algorithms';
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
const re = [
  {
    label: t('Oddiy burilishlar'),
    moves: ['R', 'L', 'U', 'D', 'F', 'B'],
    color: 'blue',
  },
  {
    label: t('Teskari burilishlar'),
    moves: ["R'", "L'", "U'", "D'", "F'", "B'"],
    color: 'purple',
  },
  {
    label: t('Ikki marta burilishlar'),
    moves: ['R2', 'L2', 'U2', 'D2', 'F2', 'B2'],
    color: 'emerald',
  },
];
function CTs({ onClose: s }) {
  const { cubeState: _tLocal11, applyMove: x, darkMode: n } = useCubeStore(),
    [r, d] = React.useState('R'),
    [l, c] = React.useState(0),
    [i, o] = React.useState(null),
    [v, f] = React.useState(false),
    k = MOVE_INFO[r] || {},
    u = re.flatMap((p) => p.moves),
    R = u.indexOf(r),
    F = () => {
      const p = (R + 1) % u.length;
      (d(u[p]), f(false));
    },
    $ = () => {
      const p = (R - 1 + u.length) % u.length;
      (d(u[p]), f(false));
    },
    U = () => {
      const p = _tLocal11.clone();
      (p.applyMove(r), o(p), f(true));
    },
    m = () => {
      (o(_tLocal11.clone()),
        f(true),
        setTimeout(() => {
          const p = _tLocal11.clone();
          (p.applyMove(r), o(p));
        }, 50));
    },
    j = () => {
      (x(r), f(false));
    },
    B = {
      blue: 'from-blue-600 to-blue-700',
      purple: 'from-purple-600 to-purple-700',
      emerald: 'from-emerald-600 to-emerald-700',
    };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div
        className={`${n ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'} rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto`}
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <BookOpen className="text-blue-400" size={24} />
            <h2 className="text-xl font-bold">{t("Harakatlar Qo'llanmasi")}</h2>
          </div>
          <button onClick={s} className="p-2 rounded-lg hover:bg-gray-700 transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            {re.map((p, M) => (
              <div key={p.label} className={`rounded-xl p-4 ${n ? 'bg-gray-800' : 'bg-gray-100'}`}>
                <h3 className="text-sm font-semibold mb-3 text-gray-400 uppercase tracking-wider">
                  {p.label}
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {p.moves.map((w) => (
                    <button
                      key={w}
                      onClick={() => {
                        (d(w), f(false));
                      }}
                      className={`py-3 rounded-xl font-mono font-bold text-lg transition-all duration-200
                        ${r === w ? `bg-gradient-to-br ${B[p.color]} text-white shadow-lg scale-105` : `${n ? 'bg-gray-700 hover:bg-gray-600' : 'bg-white hover:bg-gray-200'} text-current`}`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <div className="flex gap-3">
              <button
                onClick={$}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl ${n ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'} transition-colors`}
              >
                <ChevronLeft size={18} />
                {' ' + t('Oldingi')}
              </button>
              <button
                onClick={F}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl ${n ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'} transition-colors`}
              >
                {t('Keyingi') + ' '}
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
          <div className="space-y-4">
            <div className="rounded-xl p-5 bg-gradient-to-br from-blue-600/20 to-purple-600/20 border border-blue-500/30">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-xl bg-blue-600 flex items-center justify-center font-mono font-bold text-2xl text-white shadow-lg">
                  {r}
                </div>
                <div>
                  <p className="font-bold text-lg">{k.nameUz}</p>
                  <p className="text-sm text-gray-400">{k.nameEn}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className={`p-3 rounded-lg ${n ? 'bg-gray-800/80' : 'bg-white/80'}`}>
                  <p className="text-gray-400 mb-1">{t('Tomon')}</p>
                  <p className="font-semibold">{k.face}</p>
                </div>
                <div className={`p-3 rounded-lg ${n ? 'bg-gray-800/80' : 'bg-white/80'}`}>
                  <p className="text-gray-400 mb-1">{t('Burchak')}</p>
                  <p className="font-semibold">{k.angle}°</p>
                </div>
                <div className={`col-span-2 p-3 rounded-lg ${n ? 'bg-gray-800/80' : 'bg-white/80'}`}>
                  <p className="text-gray-400 mb-1">{t("Yo'nalish")}</p>
                  <p className="font-semibold">{k.direction}</p>
                </div>
              </div>
            </div>
            <div className={`p-4 rounded-xl ${n ? 'bg-gray-800' : 'bg-gray-100'}`}>
              <div className="flex items-center gap-2 mb-2 text-blue-400">
                <Info size={16} />
                <span className="font-semibold text-sm">{t('Izoh')}</span>
              </div>
              <p className="text-sm leading-relaxed">{k.description}</p>
            </div>
            <div className={`p-4 rounded-xl ${n ? 'bg-gray-800' : 'bg-gray-100'}`}>
              <p className="font-semibold text-sm mb-3 text-gray-400">{t("Demo Ko'rinish")}</p>
              <div className="h-48 rounded-lg overflow-hidden bg-gray-900/50">
                <CubeRenderer cubeState={v ? i : _tLocal11} interactive={true} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={U}
                className="flex items-center justify-center gap-1.5 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold transition-colors"
              >
                <Play size={15} />
                {' ' + t('Namoyish')}
              </button>
              <button
                onClick={m}
                className="flex items-center justify-center gap-1.5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition-colors"
              >
                <RotateCcw size={15} />
                {' ' + t("Qayta ko'rish")}
              </button>
              <button
                onClick={j}
                className="flex items-center justify-center gap-1.5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-semibold transition-colors"
              >
                <Repeat size={15} />
                {' ' + t("Qo'llash")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
const A = [
    {
      code: 'W',
      label: 'Oq',
      hex: '#F8F8F4',
      textDark: true,
    },
    {
      code: 'Y',
      label: t('Sariq'),
      hex: '#FFD60A',
      textDark: true,
    },
    {
      code: 'G',
      label: t('Yashil'),
      hex: '#00B347',
      textDark: false,
    },
    {
      code: 'B',
      label: t("Ko'k"),
      hex: '#0A63F5',
      textDark: false,
    },
    {
      code: 'R',
      label: t('Qizil'),
      hex: '#E8162B',
      textDark: false,
    },
    {
      code: 'O',
      label: t("To'q sariq"),
      hex: '#FF6A00',
      textDark: false,
    },
  ],
  rs = Object.fromEntries(A.map((s) => [s.code, s.hex])),
  ls = [
    {
      idx: FACE.U,
      label: t('Yuqori (U - Oq markaz)'),
    },
    {
      idx: FACE.F,
      label: t('Old (F - Yashil markaz)'),
    },
    {
      idx: FACE.R,
      label: t("O'ng (R - Qizil markaz)"),
    },
    {
      idx: FACE.L,
      label: t("Chap (L - To'q sariq markaz)"),
    },
    {
      idx: FACE.B,
      label: t("Orqa (B - Ko'k markaz)"),
    },
    {
      idx: FACE.D,
      label: t('Pastki (D - Sariq markaz)'),
    },
  ];
// The scanner reads a real cube held white on top, green in front. The 3D cube shows it with the chosen
// bottom colour, so states are converted on the way in and out (lib/orientation.js).
function CIs({ initialCubeState: s, onApplyToCube: _tLocal12, onClose: x, darkMode: n }) {
  var U;
  const bottomColor = useCubeStore((st) => st.bottomColor);
  const [r, d] = React.useState(() => (s ? modelToPhysical(s.state, bottomColor) : new CubeModel().state)),
    [l, c] = React.useState('W'),
    [i, o] = React.useState(null),
    v = (m, j) => {
      j !== 4 &&
        (d((B) => {
          const p = B.map((M) => [...M]);
          return ((p[m][j] = l), p);
        }),
        o(null));
    },
    f = () => {
      (d(new CubeModel().state), o(null));
    },
    k = () => {
      s && (d(modelToPhysical(s.state, bottomColor)), o(null));
    },
    u = A.reduce((m, j) => ((m[j.code] = 0), m), {});
  r.forEach((m) =>
    m.forEach((j) => {
      u[j] !== undefined && u[j]++;
    }),
  );
  const R = A.every((m) => u[m.code] === 9),
    F = () => {
      if (!R) {
        const M = A.filter((w) => u[w.code] !== 9)
          .map((w) => `${w.label}: ${u[w.code]}/9`)
          .join(', ');
        o({
          valid: false,
          errorMsg: t("Har bir rangdan roppa-rosa 9 tadan bo'lishi kerak! Hozirgi holat: {0}", M),
        });
        return;
      }
      const m = new CubeModel();
      m.state = r.map((M) => [...M]);
      const j = validateCubeState(m);
      if (!j.valid) {
        o({
          valid: false,
          errorMsg: j.error,
        });
        return;
      }
      const B = analyzeSolveStage(m),
        model = new CubeModel();
      model.state = physicalToModel(m.state, bottomColor);
      const p = shownSolution(Le(m), bottomColor);
      o({
        valid: true,
        diag: B,
        solution: p,
        cube: model,
      });
    },
    $ = () => {
      i != null && i.valid && i.cube && (_tLocal12(i.cube, i.solution), x());
    };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4">
      <div
        className={`${n ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'} rounded-3xl shadow-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto border ${n ? 'border-gray-700' : 'border-gray-200'}`}
      >
        <div className="flex items-center justify-between p-5 border-b border-gray-800/50">
          <div>
            <h2 className="text-lg sm:text-xl font-bold flex items-center gap-2">
              <Sparkles className="text-blue-400" size={20} />
              <span>{t('Kubik Ranglarini Kiritish («Men qayerdaman?»)')}</span>
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {t(
                'Qo‘lingizdagi kubik ranglarini kataklarga bo‘yab kiriting — sayt qaysi bosqichda ekaningizni va xatolarni topib beradi.',
              )}
            </p>
          </div>
          <button onClick={x} className="p-2 rounded-xl hover:bg-gray-800 text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>
        <div className="p-5 space-y-5">
          <div
            className={`p-4 rounded-2xl border text-xs space-y-1.5 ${n ? 'bg-blue-950/25 border-blue-500/30 text-gray-200' : 'bg-blue-50 border-blue-200 text-gray-700'}`}
          >
            <div className="flex items-center gap-1.5 font-bold text-blue-400">
              <Info size={15} />
              <span>{t('Kubikni qanday ushlab kiritish kerak?')}</span>
            </div>
            <ul className="list-disc list-inside space-y-1 leading-relaxed">
              <li>
                <strong>{t('Asosiy holat:')}</strong>
                {' ' + t('Kubikni doimo') + ' '}
                <strong>{t('Oq markaz tepada')}</strong>
                {', '}
                <strong>{t('Yashil markaz oldinda')}</strong>
                {' ' + t('(Qizil o‘ngda, To‘q sariq chapda) qilib ushlang.') + ' '}
                <em>
                  {t(
                    '(Agar 8–12-darslarda sariqni tepaga olgan bo‘lsangiz ham, skaner uchun vaqtincha Oqni tepaga qaratib kiriting.)',
                  )}
                </em>
              </li>
              <li>
                <strong>{t('Yon tomonlar (R, L, B):')}</strong>
                {' ' + t('Oq tepada turgan holda kubikni chap yoki o‘ngga gorizontal burib kiritib chiqing.')}
              </li>
              <li>
                <strong>{t('Yuqori (U - Oq) va Pastki (D - Sariq):')}</strong> <strong>U</strong>
                {' ' + t('ni kiritishda kubikni o‘zingizga qiyshaytiring (Yashil pastda qolsin).') + ' '}
                <strong>D</strong>
                {' ' + t('ni kiritishda kubikni tepaga ko‘tarib qarang (Yashil tepada qolsin).')}
              </li>
            </ul>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-gray-400 mr-1">{t('Rang tanlang:')}</span>
              {A.map((m) => (
                <button
                  key={m.code}
                  onClick={() => c(m.code)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition-all ${l === m.code ? 'border-blue-500 scale-105 shadow-md' : 'border-transparent opacity-80 hover:opacity-100'}`}
                  style={{
                    backgroundColor: m.hex,
                    color: m.textDark ? '#111827' : '#FFFFFF',
                  }}
                >
                  <span>{m.label}</span>
                  <span className="text-[10px] opacity-80">({u[m.code]}/9)</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={k}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${n ? 'bg-gray-800 border-gray-700 hover:bg-gray-700' : 'bg-gray-100 border-gray-200 hover:bg-gray-200'}`}
              >
                {t('3D kubikdan olish')}
              </button>
              <button
                onClick={f}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border ${n ? 'bg-gray-800 border-gray-700 hover:bg-gray-700' : 'bg-gray-100 border-gray-200 hover:bg-gray-200'}`}
              >
                <RotateCcw size={12} />
                {' ' + t('Tozalash')}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {ls.map(({ idx: m, label: j }) => (
              <div
                key={m}
                className={`p-3 rounded-2xl border flex flex-col items-center ${n ? 'bg-gray-800/50 border-gray-700' : 'bg-slate-50 border-gray-200'}`}
              >
                <span className="text-[11px] font-bold text-gray-400 mb-2 text-center">{j}</span>
                <div className="grid grid-cols-3 gap-1 p-1.5 bg-black rounded-xl">
                  {r[m].map((B, p) => (
                    <button
                      key={p}
                      onClick={() => v(m, p)}
                      disabled={p === 4}
                      title={p === 4 ? t("Markaziy katak o'zgarmaydi") : t("Rangni o'zgartirish")}
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-md transition-transform ${p === 4 ? 'cursor-not-allowed ring-2 ring-white/40' : 'hover:scale-105 cursor-pointer'}`}
                      style={{
                        backgroundColor: rs[B] || '#888',
                      }}
                      aria-label={p === 4 ? t("Markaziy katak o'zgarmaydi") : t("Rangni o'zgartirish")}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              onClick={F}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold shadow-lg shadow-blue-600/20 transition-all"
            >
              {t('Tekshirish («Men qayerdaman?»)')}
            </button>
          </div>
          {i && (
            <div
              className={`p-4 rounded-2xl border space-y-3 ${i.valid ? (i.diag.isSolved ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200' : 'bg-amber-950/25 border-amber-500/40 text-amber-100') : 'bg-rose-950/30 border-rose-500/40 text-rose-200'}`}
            >
              {i.valid ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {i.diag.isSolved ? (
                        <CircleCheck size={20} className="text-emerald-400" />
                      ) : (
                        <TriangleAlert size={20} className="text-amber-400" />
                      )}
                      <h3 className="font-bold text-sm sm:text-base">{i.diag.stageName}</h3>
                    </div>
                    <button
                      onClick={$}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow"
                    >
                      <span>
                        {i.diag.isSolved
                          ? t('3D kubikka chiqarish')
                          : t(
                              'Qadamma-qadam yechish ({0} qadam)',
                              ((U = i.solution) == null ? undefined : U.totalMoves) || 0,
                            )}
                      </span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                  {i.solution && !i.diag.isSolved && i.solution.solved && (
                    <div className="p-3 rounded-xl bg-black/25 border border-emerald-500/20 text-xs space-y-1">
                      <span className="font-bold text-emerald-400 block">
                        {t('✓ To‘liq yechish yo‘li tayyor (')}
                        {i.solution.stages.length}
                        {' ' + t('bosqich, jami') + ' '}
                        {i.solution.totalMoves}
                        {t(' ta harakat):')}
                      </span>
                      <div className="flex flex-wrap gap-1.5 text-[11px] text-gray-300">
                        {i.solution.stages.map((m) => (
                          <span key={m.id} className="px-2 py-0.5 rounded bg-gray-800/80">
                            {m.title}
                            {' ('}
                            {m.moves.length})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {i.diag.errors.length > 0 && (
                    <ul className="list-disc list-inside text-xs space-y-1">
                      {i.diag.errors.map((m, j) => (
                        <li key={j}>{m}</li>
                      ))}
                    </ul>
                  )}
                  <p className="text-xs opacity-90">
                    {''}
                    <strong>{t('Tavsiya:')}</strong> {i.diag.tip}
                  </p>
                </>
              ) : (
                <div className="flex items-start gap-2 text-xs sm:text-sm font-semibold">
                  <TriangleAlert size={18} className="text-rose-400 shrink-0 mt-0.5" />
                  <span>{i.errorMsg}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
const os = [
  {
    label: t("Oddiy (90° soat yo'nalishida)"),
    moves: ['R', 'L', 'U', 'D', 'F', 'B'],
    color: 'bg-blue-600 hover:bg-blue-500',
  },
  {
    label: t('Teskari (90° qarshi)'),
    moves: ["R'", "L'", "U'", "D'", "F'", "B'"],
    color: 'bg-purple-600 hover:bg-purple-500',
  },
  {
    label: t('Ikki marta (180°)'),
    moves: ['R2', 'L2', 'U2', 'D2', 'F2', 'B2'],
    color: 'bg-emerald-600 hover:bg-emerald-500',
  },
];
function PracticePage() {
  var Z, ee;
  const {
      cubeState: s,
      applyMove: _tLocal13,
      resetCube: x,
      scrambleCube: n,
      setCustomCubeState: r,
      undo: d,
      redo: l,
      moveHistory: c,
      redoStack: i,
      darkMode: o,
      soundEnabled: v,
      toggleSound: f,
    } = useCubeStore(),
    [k, u] = React.useState(false),
    [R, F] = React.useState(false),
    [$, U] = React.useState(false),
    [m, j] = React.useState(true),
    [B, p] = React.useState(false),
    [M, w] = React.useState(null),
    [h, S] = React.useState(null),
    [T, C] = React.useState(false),
    V = s.isSolved(),
    bottomColor = useCubeStore((st) => st.bottomColor),
    O = React.useMemo(() => analyzeSolveStage(realCube(s, bottomColor)), [s, bottomColor]);
  React.useEffect(() => {
    const b = (g) => {
      if (k || R || g.target.tagName === 'INPUT' || g.target.tagName === 'TEXTAREA') return;
      const D = g.key.toUpperCase();
      ['R', 'L', 'U', 'D', 'F', 'B'].includes(D) &&
        !g.ctrlKey &&
        !g.metaKey &&
        !g.altKey &&
        (g.preventDefault(), _tLocal13(g.shiftKey ? `${D}'` : D));
    };
    return (window.addEventListener('keydown', b), () => window.removeEventListener('keydown', b));
  }, [k, R, _tLocal13]);
  const _xLocal = (b, g = null) => {
      const D = g || shownSolution(Le(realCube(b, bottomColor)), bottomColor);
      if (!D || !D.solved || D.alreadySolved) {
        (S(null), C(false));
        return;
      }
      (S({
        startCube: b.clone(),
        stages: D.stages,
        moves: D.moves,
        step: 0,
      }),
        C(false),
        p(false));
    },
    J = () => {
      if (!h || h.step >= h.moves.length) {
        C(false);
        return;
      }
      const b = h.moves[h.step];
      (_tLocal13(b),
        S((g) =>
          g
            ? {
                ...g,
                step: g.step + 1,
              }
            : null,
        ));
    },
    Fe = () => {
      if (!h || h.step <= 0) return;
      C(false);
      const b = h.moves[h.step - 1];
      (_tLocal13(inverseMove(b)),
        S((g) =>
          g
            ? {
                ...g,
                step: g.step - 1,
              }
            : null,
        ));
    },
    Be = () => {
      h &&
        (C(false),
        r(h.startCube),
        S((b) =>
          b
            ? {
                ...b,
                step: 0,
              }
            : null,
        ));
    };
  React.useEffect(() => {
    if (!T || !h) return;
    if (h.step >= h.moves.length) {
      C(false);
      return;
    }
    const b = setTimeout(() => {
      J();
    }, 380);
    return () => clearTimeout(b);
  }, [T, h]);
  const z = (() => {
      var g;
      if (!h) return null;
      let b = 0;
      for (const D of h.stages) {
        if (h.step < b + D.moves.length)
          return {
            stage: D,
            localStep: h.step - b + 1,
            stageStart: b,
          };
        b += D.moves.length;
      }
      return {
        stage: h.stages[h.stages.length - 1],
        localStep: ((g = h.stages[h.stages.length - 1]) == null ? undefined : g.moves.length) || 0,
        done: true,
      };
    })(),
    E = h && h.step < h.moves.length ? h.moves[h.step] : null,
    q = 'p-2.5 rounded-xl border transition-all active:scale-95';
  return (
    <div
      className={`min-h-[calc(100vh-4rem)] p-4 sm:p-6 transition-colors ${o ? 'bg-gray-950 text-white' : 'bg-slate-50 text-gray-900'}`}
    >
      <div className="max-w-7xl mx-auto space-y-4">
        {m ? (
          <div
            className={`p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${o ? 'bg-blue-950/25 border-blue-500/30' : 'bg-blue-50 border-blue-200'}`}
          >
            <div className="flex items-center gap-2.5 text-xs sm:text-sm">
              <span className="text-lg">{''}</span>
              <div>
                <span className="font-bold">{t('CUBE MASTER:')}</span>{' '}
                <span className="text-gray-400">
                  {t(
                    '1) Kubikni fondan aylantiring • 2) Kataklardan buring • 3) O‘rganish uchun Akademiyaga kiring.',
                  )}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/academy"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
              >
                <GraduationCap size={14} />
                <span>{t('Noldan o‘rganish')}</span>
              </Link>
              <Link
                to="/patterns"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
              >
                <Grid3x3 size={14} />
                <span>{t('Naqshlar')}</span>
              </Link>
              <button
                onClick={() => j(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white transition-colors"
                title={t('Yashirish')}
                aria-label={t('Yashirish')}
              >
                <X size={16} />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex justify-end">
            <button
              onClick={() => j(true)}
              className={`text-xs px-3 py-1 rounded-full border transition-colors ${o ? 'bg-gray-900 border-gray-700 text-blue-400 hover:bg-gray-800' : 'bg-white border-gray-200 text-blue-600 hover:bg-gray-100'}`}
            >
              {t('Yo‘riqnomani ko‘rish')}
            </button>
          </div>
        )}
        <div
          className={`p-4 rounded-2xl border backdrop-blur-md shadow-sm transition-colors duration-300 space-y-3 ${V ? (o ? 'bg-emerald-950/45 border-emerald-500/50 shadow-emerald-500/10' : 'bg-emerald-50 border-emerald-400') : o ? 'bg-gray-900/80 border-gray-800' : 'bg-white/95 border-gray-200'}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              className={`flex flex-wrap items-center gap-2.5 text-xs font-semibold ${o ? 'text-gray-200' : 'text-gray-700'}`}
            >
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-3 rounded-sm bg-[#F8F8F4] border border-gray-400 inline-block" />
                {t('Tepada (U)')}
              </span>
              <span className="text-gray-500">•</span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-3 rounded-sm bg-[#00B347] inline-block" />
                {t('Oldinda (F)')}
              </span>
              <span className="text-gray-500">•</span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-3 rounded-sm bg-[#E8162B] inline-block" />
                {t("O'ngda (R)")}
              </span>
              <span className="text-gray-500">•</span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-3 rounded-sm bg-[#FF6A00] inline-block" />
                {t('Chapda (L)')}
              </span>
            </div>
            {!V && (
              <span className="text-xs font-mono font-bold text-amber-400">
                {c.length}
                {' ' + t('harakat')}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                (S(null), C(false), n());
              }}
              className={`${q} bg-indigo-600 hover:bg-indigo-500 border-indigo-500 text-white`}
              title={t('Aralashtirish')}
              aria-label={t('Aralashtirish')}
            >
              <Shuffle size={18} />
            </button>
            <button
              onClick={() => d()}
              disabled={c.length === 0}
              className={`${q} ${c.length === 0 ? 'opacity-40 cursor-not-allowed border-gray-700' : o ? 'bg-gray-800 border-gray-700 hover:bg-gray-700' : 'bg-white border-gray-200 hover:bg-gray-100'}`}
              title={t('Bekor qilish (Undo)')}
              aria-label={t('Bekor qilish')}
            >
              <Undo2 size={18} />
            </button>
            <button
              onClick={() => l()}
              disabled={i.length === 0}
              className={`${q} ${i.length === 0 ? 'opacity-40 cursor-not-allowed border-gray-700' : o ? 'bg-gray-800 border-gray-700 hover:bg-gray-700' : 'bg-white border-gray-200 hover:bg-gray-100'}`}
              title={t('Qayta bajarish (Redo)')}
              aria-label={t('Qayta bajarish')}
            >
              <Redo2 size={18} />
            </button>
            <button
              onClick={() => {
                (S(null), C(false), x());
              }}
              className={`${q} ${o ? 'bg-gray-800 border-gray-700 hover:bg-gray-700 text-red-400' : 'bg-white border-gray-200 hover:bg-gray-100 text-red-600'}`}
              title={t('Boshiga qaytarish (Reset)')}
              aria-label={t('Boshiga qaytarish')}
            >
              <RotateCcw size={18} />
            </button>
            <div className="h-6 w-px bg-gray-700/50 mx-1" />
            <button
              onClick={() => u(true)}
              className={`${q} bg-blue-600 hover:bg-blue-500 border-blue-500 text-white`}
              title={t("Harakatlar Qo'llanmasi")}
              aria-label={t("Harakatlar Qo'llanmasi")}
            >
              <BookOpen size={18} />
            </button>
            <button
              onClick={() => F(true)}
              className={`${q} bg-emerald-600 hover:bg-emerald-500 border-emerald-500 text-white`}
              title={t('Rang kiritish va Qadamma-qadam yechish')}
              aria-label={t('Rang kiritish')}
            >
              <Palette size={18} />
            </button>
            <button
              onClick={() => p(!B)}
              className={`${q} ${B ? 'bg-amber-600 text-white border-amber-500' : o ? 'bg-amber-500/15 border-amber-500/30 text-amber-400 hover:bg-amber-500/25' : 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'}`}
              title={t('Xatolarni tekshirish / Qadamma-qadam yechish')}
              aria-label={t('Xatolarni tekshirish')}
            >
              <Lightbulb size={18} />
            </button>
            <button
              onClick={() => U(!$)}
              className={`${q} ${$ ? 'bg-blue-600 text-white border-blue-600' : o ? 'bg-gray-800 border-gray-700 hover:bg-gray-700' : 'bg-white border-gray-200 hover:bg-gray-100'}`}
              title={t("2D yuzalar ko'rinishi")}
              aria-label={t("2D yuzalar ko'rinishi")}
            >
              <Eye size={18} />
            </button>
            <button
              onClick={f}
              className={`${q} ${v ? (o ? 'bg-gray-800 border-gray-700 text-emerald-400 hover:bg-gray-700' : 'bg-white border-gray-200 text-emerald-600') : o ? 'bg-gray-800 border-gray-700 text-gray-500 hover:bg-gray-700' : 'bg-white border-gray-200 text-gray-400'}`}
              title={v ? t("Ovozni o'chirish") : t('Ovozni yoqish')}
              aria-label={t('Ovoz')}
            >
              {v ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
          </div>
        </div>
        {h && (
          <div
            className={`p-5 rounded-2xl border shadow-xl space-y-4 ${o ? 'bg-emerald-950/20 border-emerald-500/40' : 'bg-emerald-50 border-emerald-300'}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block">
                  {t('Qadamma-qadam Yechish Yo‘riqnomasi (')}
                  {h.step}
                  {' / '}
                  {h.moves.length}
                  {t(' harakat)')}
                </span>
                <h3 className="font-bold text-sm sm:text-base">
                  {h.step >= h.moves.length
                    ? t('Tabriklaymiz! Kubik to‘liq yechildi!')
                    : (Z = z == null ? undefined : z.stage) == null
                      ? undefined
                      : Z.title}
                </h3>
                {((ee = z == null ? undefined : z.stage) == null ? undefined : ee.description) &&
                  h.step < h.moves.length && (
                    <p className="text-xs text-gray-400 mt-0.5">{z.stage.description}</p>
                  )}
              </div>
              <button
                onClick={() => {
                  (C(false), S(null));
                }}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white"
                title={t('Yopish')}
                aria-label={t('Yopish')}
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {h.stages.map((b) => {
                var D;
                const g =
                  ((D = z == null ? undefined : z.stage) == null ? undefined : D.id) === b.id &&
                  h.step < h.moves.length;
                return (
                  <span
                    key={b.id}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${g ? 'bg-blue-600 text-white border-blue-500' : o ? 'bg-gray-900/70 border-gray-700 text-gray-400' : 'bg-white border-gray-200 text-gray-600'}`}
                  >
                    {b.title}
                    {' ('}
                    {b.moves.length})
                  </span>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={Be}
                  className={`flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border ${o ? 'bg-gray-800 border-gray-700 hover:bg-gray-700' : 'bg-white border-gray-200 hover:bg-gray-100'}`}
                >
                  <RotateCcw size={14} />
                  {' ' + t('Boshidan')}
                </button>
                <button
                  onClick={Fe}
                  disabled={h.step <= 0}
                  className={`flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border ${h.step <= 0 ? 'opacity-40 cursor-not-allowed' : o ? 'bg-gray-800 border-gray-700 hover:bg-gray-700' : 'bg-white hover:bg-gray-100'}`}
                >
                  <ChevronLeft size={14} />
                  {' ' + t('Oldingi')}
                </button>
                <button
                  onClick={() => C(!T)}
                  disabled={h.step >= h.moves.length}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow disabled:opacity-40"
                >
                  {T ? <Pause size={14} /> : <Play size={14} />}
                  <span>{T ? t("To'xtatish") : t('Ijro etish')}</span>
                </button>
                <button
                  onClick={J}
                  disabled={h.step >= h.moves.length}
                  onMouseEnter={() => E && w(E)}
                  onMouseLeave={() => w(null)}
                  className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow disabled:opacity-40"
                >
                  <span>
                    {t('Keyingi qadam') + ' '}
                    {E ? `(${E})` : ''}
                  </span>
                  <ChevronRight size={14} />
                </button>
              </div>
              {E && (
                <div className="px-3 py-1.5 rounded-xl bg-black/30 border border-emerald-500/30 text-xs">
                  {t('Keyingi harakat:') + ' '}
                  <strong className="font-mono text-emerald-400 text-sm">{E}</strong>
                </div>
              )}
            </div>
          </div>
        )}
        {B && (
          <div
            className={`p-5 rounded-2xl border shadow-lg space-y-3 ${O.isSolved ? (o ? 'bg-emerald-950/25 border-emerald-500/30' : 'bg-emerald-50 border-emerald-200') : o ? 'bg-amber-950/20 border-amber-500/30' : 'bg-amber-50 border-amber-200'}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {O.isSolved ? (
                  <CircleCheck size={20} className="text-emerald-400" />
                ) : (
                  <TriangleAlert size={20} className="text-amber-400" />
                )}
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-400 block">
                    {t('Kubik tahlili')}
                  </span>
                  <h3 className="font-bold text-sm sm:text-base">{O.stageName}</h3>
                </div>
              </div>
              {!O.isSolved && (
                <button
                  onClick={() => _xLocal(s)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow transition-colors"
                >
                  <WandSparkles size={14} />
                  <span>{t('To‘liq qadamma-qadam yechish')}</span>
                </button>
              )}
            </div>
            {O.errors.length > 0 && (
              <ul className="space-y-1 text-xs sm:text-sm list-disc list-inside text-amber-200/90">
                {O.errors.map((b, g) => (
                  <li key={g} className={o ? 'text-gray-200' : 'text-gray-800'}>
                    {b}
                  </li>
                ))}
              </ul>
            )}
            <div
              className={`p-3 rounded-xl text-xs leading-relaxed ${o ? 'bg-black/30 text-gray-300' : 'bg-white/80 text-gray-700'}`}
            >
              {''}
              <strong>{t('Tavsiya:')}</strong> {O.tip}
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div
            className={`lg:col-span-8 rounded-3xl p-6 relative flex flex-col items-center justify-center min-h-[520px] border shadow-xl ${o ? 'bg-gradient-to-b from-gray-900 to-gray-950 border-gray-800' : 'bg-gradient-to-b from-white to-slate-100 border-gray-200'}`}
          >
            <div className="w-full h-[450px]">
              <CubeRenderer
                cubeState={s}
                onMove={_tLocal13}
                interactive={true}
                enableLayerDrag={true}
                highlightFace={M}
              />
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
              <p className="text-xs text-gray-400 text-center flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-full bg-blue-500/5 border border-blue-500/10">
                <span>
                  {''}
                  <strong>{t("Qo'l bilan boshqarish:")}</strong>
                  {' ' + t('Fondan ushlab aylantiring, kataklardan ushlab buring!')}
                </span>
              </p>
              <span className="text-xs text-gray-400 flex items-center gap-1 px-3 py-1.5 rounded-full bg-gray-800/40 border border-gray-700/40">
                <Keyboard size={13} className="text-blue-400" />
                <span>
                  {t('Klaviatura:') + ' '}
                  <strong>R, L, U, D, F, B</strong>
                  {' ' + t('(Shift = teskari)')}
                </span>
              </span>
              <BottomColorPicker />
            </div>
            {$ && (
              <div className="absolute top-4 right-4 p-4 rounded-2xl bg-gray-900/90 border border-gray-700 backdrop-blur-md shadow-2xl z-20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-gray-300">{t('2D Yuzalar Yoyilmasi')}</span>
                  <button onClick={() => U(false)} className="text-gray-400 hover:text-white text-xs">
                    ✕
                  </button>
                </div>
                <CubeFaceDisplay cubeState={s} compact={true} />
              </div>
            )}
          </div>
          <div className="lg:col-span-4 space-y-4">
            <div
              className={`p-5 rounded-2xl border shadow-sm ${o ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">
                  {t('Harakatlar Paneli (18 ta burilish)')}
                </h3>
                <button
                  onClick={() => u(true)}
                  className="text-xs text-blue-400 hover:underline font-semibold"
                >
                  {t("Ma'nosini ko'rish")}
                </button>
              </div>
              <div className="space-y-4">
                {os.map((b) => (
                  <div key={b.label}>
                    <span className="text-xs font-semibold text-gray-400 block mb-2">{b.label}</span>
                    <div className="grid grid-cols-6 gap-1.5">
                      {b.moves.map((g) => (
                        <button
                          key={g}
                          onClick={() => _tLocal13(g)}
                          onMouseEnter={() => w(g)}
                          onMouseLeave={() => w(null)}
                          className={`py-2.5 rounded-xl font-mono font-bold text-sm text-white transition-all transform active:scale-95 shadow-sm ${b.color}`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div
              className={`p-5 rounded-2xl border shadow-sm ${o ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <RotateCcwClock size={16} className="text-blue-400" />
                  <span className="text-sm font-bold">{t('Harakatlar Tarixi')}</span>
                </div>
                <span className="text-xs text-gray-400">
                  {c.length}
                  {' ' + t('ta harakat')}
                </span>
              </div>
              {c.length === 0 ? (
                <p className="text-xs text-gray-500 italic py-4 text-center">
                  {t('Hali hech qanday harakat bajarilmadi')}
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 rounded-xl bg-black/20">
                  {c.map((b, g) => (
                    <span
                      key={g}
                      className="px-2 py-1 rounded-md bg-blue-600/20 border border-blue-500/30 text-blue-400 font-mono text-xs font-bold"
                    >
                      {b}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {k && <CTs onClose={() => u(false)} />}
      {R && (
        <CIs
          initialCubeState={s}
          darkMode={o}
          onClose={() => F(false)}
          onApplyToCube={(b, g) => {
            (r(b), g && g.solved && !g.alreadySolved ? _xLocal(b, g) : (S(null), p(true)));
          }}
        />
      )}
    </div>
  );
}
export { PracticePage as default };
