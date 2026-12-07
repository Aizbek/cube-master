// Which colour sits at the bottom of the cube on screen.
//
// The cube model always keeps white on top (U) and green in front (F). Putting another colour at the bottom
// is done by recolouring what is drawn:
// each internal colour is shown as the colour that the same face has when the real cube is held with the
// chosen colour down. Moves keep their meaning on screen (U is always the top layer), so a scramble or an
// algorithm read from the page is done the same way on a real cube held the same way.
// The solver and the solve checks work on the real colours: they are given modelToPhysical(state) and their
// moves come back through moveToShown, so a hint about the white cross means the white one on screen.
import { rotateWholeCube } from './cube.js';

const FACES = ['U', 'D', 'F', 'B', 'R', 'L'];
const SOLVED = { U: 'W', D: 'Y', F: 'G', B: 'B', R: 'R', L: 'O' };

// For each bottom colour: the whole-cube turns that bring it down (x follows R, z follows F), and the
// colours each face then shows.
const ROTATIONS = {
  Y: [],
  W: [
    ['z', -1],
    ['z', -1],
  ],
  G: [['x', 1]],
  B: [['x', -1]],
  R: [['z', -1]],
  O: [['z', 1]],
};

export const BOTTOM_COLORS = ['W', 'Y', 'G', 'B', 'R', 'O'];
export const DEFAULT_BOTTOM = 'W';

function solvedState() {
  return FACES.map((f) => Array(9).fill(SOLVED[f]));
}

function turn(state, steps, inverse = false) {
  const list = inverse ? [...steps].reverse().map(([a, s]) => [a, -s]) : steps;
  return list.reduce(
    (st, [axis, sign]) => rotateWholeCube(st, axis, sign),
    state.map((f) => [...f]),
  );
}

// The colours of the six faces (in model order U, D, F, B, R, L) when the cube is held with `bottom` down.
export function schemeFor(bottom) {
  const st = turn(solvedState(), ROTATIONS[bottom] || ROTATIONS[DEFAULT_BOTTOM]);
  return Object.fromEntries(FACES.map((f, i) => [f, st[i][4]]));
}

// Internal colour -> colour drawn on screen. Null when nothing changes (yellow at the bottom).
export function colorMapFor(bottom) {
  if (bottom === 'Y') return null;
  const scheme = schemeFor(bottom);
  return Object.fromEntries(FACES.map((f) => [SOLVED[f], scheme[f]]));
}

function invert(map) {
  return Object.fromEntries(Object.entries(map).map(([k, v]) => [v, k]));
}

const recolor = (state, map) => (map ? state.map((face) => face.map((c) => map[c] || c)) : state.map((f) => [...f]));

// A real cube read with white on top and green in front -> the model state that draws it as it looks
// when held with `bottom` down.
export function physicalToModel(state, bottom) {
  const map = colorMapFor(bottom);
  const turned = turn(state, ROTATIONS[bottom] || []);
  return map ? recolor(turned, invert(map)) : turned;
}

// The inverse: the model state -> the real cube as read with white on top and green in front.
export function modelToPhysical(state, bottom) {
  const map = colorMapFor(bottom);
  return turn(recolor(state, map), ROTATIONS[bottom] || [], true);
}

// A move read on the real cube held white on top -> the same turn on screen, where the cube is held with
// `bottom` down. The layer turned is the one now facing where the original face went; the direction holds.
const NORMALS = {
  U: [0, 1, 0],
  D: [0, -1, 0],
  F: [0, 0, 1],
  B: [0, 0, -1],
  R: [1, 0, 0],
  L: [-1, 0, 0],
};
function spin([x, y, z], axis, sign) {
  if (axis === 'x') return [x, -sign * z, sign * y];
  if (axis === 'y') return [sign * z, y, -sign * x];
  return [-sign * y, sign * x, z];
}
function turnMove(move, steps) {
  if (!steps.length || typeof move !== 'string' || !NORMALS[move[0]]) return move;
  const v = steps.reduce((acc, [axis, sign]) => spin(acc, axis, sign), NORMALS[move[0]]);
  const face = Object.keys(NORMALS).find((k) => NORMALS[k].every((n, i) => n === v[i]));
  return face + move.slice(1);
}
export function moveToShown(move, bottom) {
  return turnMove(move, ROTATIONS[bottom] || []);
}
export function moveFromShown(move, bottom) {
  return turnMove(
    move,
    [...(ROTATIONS[bottom] || [])].reverse().map(([a, s]) => [a, -s]),
  );
}

// Changing the bottom colour turns the cube over: the same real cube, the same position, held another way.
export function reorientState(state, from, to) {
  return physicalToModel(modelToPhysical(state, from), to);
}
export function reorientMove(move, from, to) {
  return moveToShown(moveFromShown(move, from), to);
}

// Colour words in a translated sentence, swapped to what is on screen: for text written for the model's
// own orientation (white on top), such as the holding line on the patterns page.
const WORDS = {
  uz: {
    W: ['oq', 'Oq'],
    Y: ['sariq', 'Sariq'],
    G: ['yashil', 'Yashil'],
    B: ["ko'k", "Ko'k"],
    R: ['qizil', 'Qizil'],
    O: ["to'q sariq", "To'q sariq"],
  },
  en: {
    W: ['white', 'White'],
    Y: ['yellow', 'Yellow'],
    G: ['green', 'Green'],
    B: ['blue', 'Blue'],
    R: ['red', 'Red'],
    O: ['orange', 'Orange'],
  },
};

// Russian colour adjectives decline; синий has soft endings, the others hard ones.
const RU_STEMS = {
  W: 'бел',
  Y: 'жёлт',
  G: 'зелён',
  B: 'син',
  R: 'красн',
  O: 'оранжев',
};
const HARD_TO_SOFT = {
  ый: 'ий',
  ая: 'яя',
  ое: 'ее',
  ого: 'его',
  ому: 'ему',
  ую: 'юю',
  ой: 'ей',
  ых: 'их',
  ым: 'им',
  ыми: 'ими',
  ые: 'ие',
  ом: 'ем',
  о: 'е',
};
const SOFT_TO_HARD = invert(HARD_TO_SOFT);

function ruSwap(map, text) {
  const re =
    /(^|[^а-яёА-ЯЁ])(бел|ж[её]лт|зел[её]н|син|красн|оранжев)(ыми|ими|ого|его|ому|ему|ый|ий|ая|яя|ое|ее|ую|юю|ой|ей|ых|их|ым|им|ые|ие|ом|ем|о|е)(?![а-яё])/gi;
  return text.replace(re, (all, pre, stem, end) => {
    const low = stem.toLowerCase().replace('желт', 'жёлт').replace('зелен', 'зелён');
    const code = Object.keys(RU_STEMS).find((k) => RU_STEMS[k] === low);
    const to = code && map[code];
    if (!to || to === code) return all;
    const fromSoft = code === 'B',
      toSoft = to === 'B';
    let e = end.toLowerCase();
    if (fromSoft && !toSoft) e = SOFT_TO_HARD[e] ?? e;
    if (!fromSoft && toSoft) e = HARD_TO_SOFT[e] ?? e;
    let word = RU_STEMS[to] + e;
    if (stem[0] !== stem[0].toLowerCase()) word = word[0].toUpperCase() + word.slice(1);
    return pre + word;
  });
}

export function recolorText(text, map, lang) {
  if (!map || typeof text !== 'string') return text;
  if (lang === 'ru') return ruSwap(map, text);
  const words = WORDS[lang] || WORDS.uz;
  // Longest first, so "to'q sariq" is not read as "sariq". Apostrophes come in several forms.
  const entries = [];
  for (const [code, forms] of Object.entries(words)) for (const f of forms) entries.push([f, code, f === forms[1]]);
  entries.sort((a, b) => b[0].length - a[0].length);
  const apos = "['‘’ʻʼ`]";
  const pattern = entries.map(([f]) => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, apos)).join('|');
  // Uzbek takes suffixes (oqni, sariqqa); English words stand alone.
  const tail = lang === 'en' ? '(?![A-Za-z])' : "(?=ni|ga|qa|ka|ning|da|dan|lar|$|[^A-Za-z‘’ʻʼ'`])";
  const re = new RegExp(`(^|[^A-Za-z‘’ʻʼ'\`])(${pattern})${tail}`, 'g');
  return text.replace(re, (all, pre, word) => {
    const norm = word.replace(new RegExp(apos, 'g'), "'");
    const hit = entries.find(([f]) => f === norm);
    if (!hit) return all;
    const [, code, capital] = hit;
    const to = map[code];
    if (!to || to === code) return all;
    return pre + words[to][capital ? 1 : 0];
  });
}
