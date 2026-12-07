// The 3x3 cube model: six faces of nine stickers, moves as sticker permutations.
// Face order and sticker indices match the rest of the app (renderer, face display, solve checks).

export const FACE = { U: 0, D: 1, F: 2, B: 3, R: 4, L: 5 };
const SOLVED_COLORS = ['W', 'Y', 'G', 'B', 'R', 'O'];

// Which face and sticker index a cubie position (x, y, z) shows in the direction of the normal (nx, ny, nz).
function stickerAt(x, y, z, nx, ny, nz) {
  if (ny === 1) return { face: FACE.U, idx: (z + 1) * 3 + (x + 1) };
  if (ny === -1) return { face: FACE.D, idx: (-z + 1) * 3 + (x + 1) };
  if (nz === 1) return { face: FACE.F, idx: (-y + 1) * 3 + (x + 1) };
  if (nz === -1) return { face: FACE.B, idx: (-y + 1) * 3 + (-x + 1) };
  if (nx === 1) return { face: FACE.R, idx: (-y + 1) * 3 + (-z + 1) };
  if (nx === -1) return { face: FACE.L, idx: (-y + 1) * 3 + (z + 1) };
  return null;
}

// Every visible sticker with its position and normal.
const STICKERS = [];
const NORMALS = [
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
  [1, 0, 0],
  [-1, 0, 0],
];
for (let x = -1; x <= 1; x++)
  for (let y = -1; y <= 1; y++)
    for (let z = -1; z <= 1; z++)
      for (const [nx, ny, nz] of NORMALS) {
        if (
          (nx === 1 && x !== 1) ||
          (nx === -1 && x !== -1) ||
          (ny === 1 && y !== 1) ||
          (ny === -1 && y !== -1) ||
          (nz === 1 && z !== 1) ||
          (nz === -1 && z !== -1)
        )
          continue;
        STICKERS.push({ x, y, z, nx, ny, nz, ...stickerAt(x, y, z, nx, ny, nz) });
      }

// Rotate a vector a quarter turn about an axis; sign picks the direction.
function rotate(x, y, z, axis, sign) {
  if (axis === 'x') return [x, -sign * z, sign * y];
  if (axis === 'y') return [sign * z, y, -sign * x];
  return [-sign * y, sign * x, z];
}

export const MOVE_AXES = {
  R: { axis: 'x', val: 1, sign: -1 },
  L: { axis: 'x', val: -1, sign: 1 },
  U: { axis: 'y', val: 1, sign: -1 },
  D: { axis: 'y', val: -1, sign: 1 },
  F: { axis: 'z', val: 1, sign: -1 },
  B: { axis: 'z', val: -1, sign: 1 },
};

function buildPermutation(axis, val, sign) {
  const perm = [];
  for (const s of STICKERS) {
    if (s[axis] !== val) continue;
    const [x, y, z] = rotate(s.x, s.y, s.z, axis, sign);
    const [nx, ny, nz] = rotate(s.nx, s.ny, s.nz, axis, sign);
    const to = stickerAt(x, y, z, nx, ny, nz);
    perm.push({ fromFace: s.face, fromIdx: s.idx, toFace: to.face, toIdx: to.idx });
  }
  return perm;
}

// Turn the whole cube a quarter turn about an axis (sign as in MOVE_AXES: x follows R, y follows U, z follows F).
// Returns a new state; the stickers move, their colours do not change.
export function rotateWholeCube(state, axis, sign) {
  const next = state.map((face) => [...face]);
  for (const s of STICKERS) {
    const [x, y, z] = rotate(s.x, s.y, s.z, axis, sign);
    const [nx, ny, nz] = rotate(s.nx, s.ny, s.nz, axis, sign);
    const to = stickerAt(x, y, z, nx, ny, nz);
    next[to.face][to.idx] = state[s.face][s.idx];
  }
  return next;
}

const PERMUTATIONS = {};
for (const [move, m] of Object.entries(MOVE_AXES)) {
  PERMUTATIONS[move] = buildPermutation(m.axis, m.val, m.sign);
  PERMUTATIONS[move + "'"] = buildPermutation(m.axis, m.val, -m.sign);
}

export class CubeModel {
  constructor() {
    this.state = this._solved();
    this.history = [];
    this.redoStack = [];
  }

  _solved() {
    const faces = [];
    for (let f = 0; f < 6; f++) faces.push(Array(9).fill(SOLVED_COLORS[f]));
    return faces;
  }

  clone() {
    const c = new CubeModel();
    c.state = this.state.map((face) => [...face]);
    c.history = [...this.history];
    c.redoStack = [...this.redoStack];
    return c;
  }

  reset() {
    this.state = this._solved();
    this.history = [];
    this.redoStack = [];
  }

  isSolved() {
    for (let f = 0; f < 6; f++) {
      const center = this.state[f][4];
      for (let i = 0; i < 9; i++) if (this.state[f][i] !== center) return false;
    }
    return true;
  }

  _applySingleRaw(move) {
    if (move.endsWith('2')) {
      const base = move[0];
      this._applySingleRaw(base);
      this._applySingleRaw(base);
      return;
    }
    const perm = PERMUTATIONS[move];
    if (!perm) return;
    const before = this.state.map((face) => [...face]);
    for (const p of perm) this.state[p.toFace][p.toIdx] = before[p.fromFace][p.fromIdx];
  }

  applyMove(move) {
    if (!move) return;
    if (!MOVE_AXES[move[0]]) return;
    this._applySingleRaw(move);
    this.history.push(move);
    this.redoStack = [];
  }

  applyMoves(moves) {
    for (const m of moves) this.applyMove(m);
  }

  undo() {
    if (this.history.length === 0) return null;
    const move = this.history.pop();
    this._applySingleRaw(inverseMove(move));
    this.redoStack.push(move);
    return move;
  }

  redo() {
    if (this.redoStack.length === 0) return null;
    const move = this.redoStack.pop();
    this._applySingleRaw(move);
    this.history.push(move);
    return move;
  }

  getStateString() {
    return this.state.map((face) => face.join('')).join('|');
  }
}

export function inverseMove(move) {
  if (move.endsWith('2')) return move;
  return move.endsWith("'") ? move.slice(0, -1) : move + "'";
}

export function invertSequence(moves) {
  return [...moves].reverse().map(inverseMove);
}

// A random move list with no face turned twice in a row.
export function generateScramble(length = 20) {
  const faces = ['U', 'D', 'R', 'L', 'F', 'B'];
  const suffixes = ['', "'", '2'];
  const moves = [];
  let last = '';
  for (let i = 0; i < length; i++) {
    let face;
    do face = faces[Math.floor(Math.random() * faces.length)];
    while (face === last);
    last = face;
    moves.push(face + suffixes[Math.floor(Math.random() * suffixes.length)]);
  }
  return moves;
}
