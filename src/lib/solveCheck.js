// Checks for the beginner method: cross, first-layer corners, second layer, last layer, and state validation.
import { FACE, inverseMove } from '@/lib/cube';
import { t } from '@/i18n';
const COLOR_NAMES = {
  W: 'Oq',
  Y: t('Sariq'),
  G: t('Yashil'),
  B: t("Ko'k"),
  R: t('Qizil'),
  O: t("To'q sariq"),
};
function checkWhiteCross(e) {
  const i = e.state,
    s = [
      {
        name: t('Old (Yashil)'),
        uIdx: 7,
        sideFace: FACE.F,
        sideIdx: 1,
        expectedSide: i[FACE.F][4],
      },
      {
        name: t("O'ng (Qizil)"),
        uIdx: 5,
        sideFace: FACE.R,
        sideIdx: 1,
        expectedSide: i[FACE.R][4],
      },
      {
        name: t("Orqa (Ko'k)"),
        uIdx: 1,
        sideFace: FACE.B,
        sideIdx: 1,
        expectedSide: i[FACE.B][4],
      },
      {
        name: t("Chap (To'q sariq)"),
        uIdx: 3,
        sideFace: FACE.L,
        sideIdx: 1,
        expectedSide: i[FACE.L][4],
      },
    ],
    r = [];
  let n = 0;
  for (const o of s) {
    const c = i[FACE.U][o.uIdx],
      _tLocal = i[o.sideFace][o.sideIdx],
      d = i[FACE.U][4];
    c === d && _tLocal === o.expectedSide
      ? n++
      : c === d && _tLocal !== o.expectedSide
        ? r.push(
            t(
              '{0} tarafdagi oq qirra joyida emas — tepasi oq, lekin yon rangi {1} ({2} markazga mos emas).',
              o.name,
              COLOR_NAMES[_tLocal],
              COLOR_NAMES[o.expectedSide],
            ),
          )
        : _tLocal === d && c === o.expectedSide
          ? r.push(
              t(
                "{0} tarafdagi oq qirra ag'darilgan holda turibdi (oq rangi yonda, {1} rangi tepada).",
                o.name,
                COLOR_NAMES[o.expectedSide],
              ),
            )
          : r.push(t("{0} tarafdagi oq qirra hali o'z o'rniga qo'yilmagan.", o.name));
  }
  return {
    passed: n === 4,
    correctCount: n,
    errors: r,
    tip:
      r.length > 0
        ? t(
            "Avval tepada oq rangli qirralarni ularning yon markaziga moslab qo'ying. Ag'darilgan qirrani to'g'rilash uchun uni pastga tushirib (masalan, F R' F' R) qayta ko'taring.",
          )
        : t("Oq xoch mukammal yig'ilgan!"),
  };
}
function checkFirstLayerCorners(e) {
  const i = e.state,
    s = [
      {
        name: t("Old-O'ng (Yashil-Qizil)"),
        uIdx: 8,
        f1: FACE.F,
        i1: 2,
        f2: FACE.R,
        i2: 0,
      },
      {
        name: t("Old-Chap (Yashil-To'q sariq)"),
        uIdx: 6,
        f1: FACE.F,
        i1: 0,
        f2: FACE.L,
        i2: 2,
      },
      {
        name: t("Orqa-O'ng (Ko'k-Qizil)"),
        uIdx: 2,
        f1: FACE.B,
        i1: 0,
        f2: FACE.R,
        i2: 2,
      },
      {
        name: t("Orqa-Chap (Ko'k-To'q sariq)"),
        uIdx: 0,
        f1: FACE.B,
        i1: 2,
        f2: FACE.L,
        i2: 0,
      },
    ],
    r = [];
  let n = 0;
  for (const o of s) {
    const c = i[FACE.U][o.uIdx] === i[FACE.U][4],
      _tLocal2 = i[o.f1][o.i1] === i[o.f1][4],
      d = i[o.f2][o.i2] === i[o.f2][4];
    if (c && _tLocal2 && d) n++;
    else {
      const m = [i[FACE.U][o.uIdx], i[o.f1][o.i1], i[o.f2][o.i2]];
      m.includes(i[FACE.U][4]) && m.includes(i[o.f1][4]) && m.includes(i[o.f2][4])
        ? r.push(
            t(
              "{0} burchak o'z joyida, lekin buralib qolgan. Uni o'ng-oldga olib, R U R' U' ni takrorlang.",
              o.name,
            ),
          )
        : r.push(t("{0} burchakda noto'g'ri bo'lak turibdi.", o.name));
    }
  }
  return {
    passed: n === 4,
    correctCount: n,
    errors: r,
    tip:
      r.length > 0
        ? t(
            "Kerakli oq burchakni o'z joyining ostiga olib keling va Pif-Paf (R U R' U') ni burchak to'g'ri tushguncha takrorlang.",
          )
        : t("Birinchi qatlam to'liq tayyor!"),
  };
}
function checkSecondLayer(e) {
  const i = e.state,
    s = [
      {
        name: t("Old-O'ng (Yashil-Qizil)"),
        f1: FACE.F,
        i1: 5,
        f2: FACE.R,
        i2: 3,
      },
      {
        name: t("Old-Chap (Yashil-To'q sariq)"),
        f1: FACE.F,
        i1: 3,
        f2: FACE.L,
        i2: 5,
      },
      {
        name: t("Orqa-O'ng (Ko'k-Qizil)"),
        f1: FACE.B,
        i1: 3,
        f2: FACE.R,
        i2: 5,
      },
      {
        name: t("Orqa-Chap (Ko'k-To'q sariq)"),
        f1: FACE.B,
        i1: 5,
        f2: FACE.L,
        i2: 3,
      },
    ],
    r = [];
  let n = 0;
  for (const o of s) {
    const c = i[o.f1][o.i1] === i[o.f1][4],
      _tLocal3 = i[o.f2][o.i2] === i[o.f2][4];
    c && _tLocal3 ? n++ : r.push(t("{0} o'rta qatlam qirrasi joyida emas yoki ag'darilgan.", o.name));
  }
  return {
    passed: n === 4,
    correctCount: n,
    errors: r,
    tip:
      r.length > 0
        ? t(
            "Oq tomonni pastga qaratib, sariq rangi yo'q qirrani toping va o'ngga (U R U' R' U' F' U F) yoki chapga (U' L' U L U F U' F') tushiring.",
          )
        : t("Ikkinchi qatlam to'liq yig'ilgan!"),
  };
}
function checkLastLayer(e) {
  const i = e.state,
    s = i[FACE.D][4],
    r = [1, 3, 5, 7].filter((d) => i[FACE.D][d] === s),
    n = [0, 2, 6, 8].filter((d) => i[FACE.D][d] === s),
    o = r.length === 4,
    c = o && n.length === 4;
  let _tLocal4 = '';
  return (
    o
      ? c || (_tLocal4 = t('Sariq xoch tayyor, lekin {0} ta burchak sariqqa burilmagan.', 4 - n.length))
      : r.length === 0
        ? (_tLocal4 = t('Sariq yuzda «Nuqta» holati (0 ta sariq qirra).'))
        : r.length === 2
          ? (_tLocal4 =
              (i[FACE.D][3] === s && i[FACE.D][5] === s) || (i[FACE.D][1] === s && i[FACE.D][7] === s)
                ? t('Sariq yuzda «Chiziq» holati.')
                : t('Sariq yuzda «L» (burchak) holati.'))
          : (_tLocal4 = t('Sariq yuzda {0} ta qirra sariq.', r.length)),
    {
      crossDone: o,
      faceDone: c,
      shapeMsg: _tLocal4,
    }
  );
}
function analyzeSolveStage(e) {
  if (e.isSolved())
    return {
      isSolved: true,
      stageIndex: 5,
      stageName: t("Kubik to'liq yechilgan!"),
      errors: [],
      tip: t("Tabriklaymiz! Barcha 6 tomon mukammal yig'ilgan."),
      nextMoveHint: null,
    };
  const i = checkWhiteCross(e),
    s = checkFirstLayerCorners(e),
    r = checkSecondLayer(e),
    n = checkLastLayer(e);
  let o = null;
  if (e.history && e.history.length > 0) {
    const c = e.history[e.history.length - 1];
    o = inverseMove(c);
  } else o = bestNextMove(e);
  return i.passed
    ? s.passed
      ? r.passed
        ? n.crossDone
          ? n.faceDone
            ? {
                isSolved: false,
                stageIndex: 5,
                stageName: t('6-bosqich: Oxirgi qatlam burchak va qirralarini tekislash'),
                errors: [
                  t("Sariq yuz to'liq sariq, endi oxirgi qatlam yon ranglarini o'z joyiga qo'yish kerak."),
                ],
                tip: t(
                  "Faralar (bir xil yon burchaklar) bo'lsa orqaga qaratib R' F R' B2 R F' R' B2 R2, so'ng qirralar uchun R U' R U R U R U' R' U' R2 bajaring.",
                ),
                nextMoveHint: o,
              }
            : {
                isSolved: false,
                stageIndex: 4,
                stageName: t("5-bosqich: Sariq yuzni to'ldirish"),
                errors: [n.shapeMsg],
                tip: t(
                  "Sariq tomonni tepaga olib, Baliqcha boshini chap-old burchakka qarating va R U R' U R U2 R' bajaring.",
                ),
                nextMoveHint: o,
              }
          : {
              isSolved: false,
              stageIndex: 4,
              stageName: t('4-bosqich: Sariq xoch hosil qilish'),
              errors: [n.shapeMsg],
              tip: t(
                "Sariq tomonni tepaga olib, «L» burchagini soat 9:00 ga yoki chiziqni gorizontal qaratib F R U R' U' F' bajaring.",
              ),
              nextMoveHint: o,
            }
        : {
            isSolved: false,
            stageIndex: 3,
            stageName: t('3-bosqich: 2-qatlam qirralari ({0}/4 tayyor)', r.correctCount),
            errors: r.errors,
            tip: r.tip,
            nextMoveHint: o,
          }
      : {
          isSolved: false,
          stageIndex: 2,
          stageName: t('2-bosqich: 1-qatlam burchaklari ({0}/4 tayyor)', s.correctCount),
          errors: s.errors,
          tip: s.tip,
          nextMoveHint: o,
        }
    : {
        isSolved: false,
        stageIndex: 1,
        stageName: t('1-bosqich: Oq xoch ({0}/4 tayyor)', i.correctCount),
        errors: i.errors,
        tip: i.tip,
        nextMoveHint: o,
      };
}
const F = [
    {
      p: [FACE.U, 7],
      s: [FACE.F, 1],
      colors: 'WG',
    },
    {
      p: [FACE.U, 5],
      s: [FACE.R, 1],
      colors: 'WR',
    },
    {
      p: [FACE.U, 1],
      s: [FACE.B, 1],
      colors: 'WB',
    },
    {
      p: [FACE.U, 3],
      s: [FACE.L, 1],
      colors: 'WO',
    },
    {
      p: [FACE.D, 1],
      s: [FACE.F, 7],
      colors: 'YG',
    },
    {
      p: [FACE.D, 5],
      s: [FACE.R, 7],
      colors: 'YR',
    },
    {
      p: [FACE.D, 7],
      s: [FACE.B, 7],
      colors: 'YB',
    },
    {
      p: [FACE.D, 3],
      s: [FACE.L, 7],
      colors: 'YO',
    },
    {
      p: [FACE.F, 5],
      s: [FACE.R, 3],
      colors: 'GR',
    },
    {
      p: [FACE.F, 3],
      s: [FACE.L, 5],
      colors: 'GO',
    },
    {
      p: [FACE.B, 3],
      s: [FACE.R, 5],
      colors: 'BR',
    },
    {
      p: [FACE.B, 5],
      s: [FACE.L, 3],
      colors: 'BO',
    },
  ],
  C = [
    {
      locs: [
        [FACE.U, 8],
        [FACE.R, 0],
        [FACE.F, 2],
      ],
      colors: 'WRG',
    },
    {
      locs: [
        [FACE.U, 6],
        [FACE.F, 0],
        [FACE.L, 2],
      ],
      colors: 'WGO',
    },
    {
      locs: [
        [FACE.U, 0],
        [FACE.L, 0],
        [FACE.B, 2],
      ],
      colors: 'WOB',
    },
    {
      locs: [
        [FACE.U, 2],
        [FACE.B, 0],
        [FACE.R, 2],
      ],
      colors: 'WBR',
    },
    {
      locs: [
        [FACE.D, 2],
        [FACE.F, 8],
        [FACE.R, 6],
      ],
      colors: 'YGR',
    },
    {
      locs: [
        [FACE.D, 0],
        [FACE.L, 8],
        [FACE.F, 6],
      ],
      colors: 'YOG',
    },
    {
      locs: [
        [FACE.D, 6],
        [FACE.B, 8],
        [FACE.L, 6],
      ],
      colors: 'YBO',
    },
    {
      locs: [
        [FACE.D, 8],
        [FACE.R, 8],
        [FACE.B, 6],
      ],
      colors: 'YRB',
    },
  ];
function countInversions(e) {
  let i = 0;
  for (let s = 0; s < e.length; s++) for (let r = s + 1; r < e.length; r++) e[s] > e[r] && i++;
  return i;
}
function validateCubeState(e) {
  const i = e.state,
    s = [];
  let r = 0;
  const n = new Set();
  for (const f of F) {
    const k = i[f.p[0]][f.p[1]],
      p = i[f.s[0]][f.s[1]],
      u = F.findIndex(
        (x) => (x.colors[0] === k && x.colors[1] === p) || (x.colors[0] === p && x.colors[1] === k),
      );
    if (u === -1 || n.has(u))
      return {
        valid: false,
        error: t(
          "Jismonan mumkin bo'lmagan qirra ranglari! Bir xil qirra ikki marta kiritilgan yoki qarama-qarshi ranglar (masalan, Oq-Sariq) bitta qirraga tushib qolgan.",
        ),
      };
    (n.add(u), s.push(u));
    const q = F[u].colors,
      h = k === q[0] ? 0 : 1;
    r += h;
  }
  if (r % 2 !== 0)
    return {
      valid: false,
      error: t(
        "Jismonan mumkin bo'lmagan holat: bitta (yoki toq sonda) qirra ag'darilib qolgan! Kubik ranglarini noto'g'ri kiritdingiz (yoki qo'lingizdagi kubik qirrasi mexanik ag'darilgan).",
      ),
    };
  const o = [];
  let c = 0;
  const _tLocal5 = new Set();
  for (const f of C) {
    const k = i[f.locs[0][0]][f.locs[0][1]],
      p = i[f.locs[1][0]][f.locs[1][1]],
      u = i[f.locs[2][0]][f.locs[2][1]],
      q = [k, p, u],
      h = q.findIndex((y) => y === 'W' || y === 'Y');
    if (h === -1)
      return {
        valid: false,
        error: t(
          "Jismonan mumkin bo'lmagan burchak ranglari! Har bir burchakda Oq yoki Sariq rang bo'lishi shart.",
        ),
      };
    const x = `${q[h]}${q[(h + 1) % 3]}${q[(h + 2) % 3]}`,
      b = C.findIndex((y) => y.colors === x);
    if (b === -1 || _tLocal5.has(b))
      return {
        valid: false,
        error: t(
          "Jismonan mumkin bo'lmagan burchak! Bir xil burchak ikki marta kiritilgan yoki burchak ranglari soat yo'nalishiga teskari joylashgan.",
        ),
      };
    (_tLocal5.add(b), o.push(b), (c += h));
  }
  if (c % 3 !== 0)
    return {
      valid: false,
      error: t(
        "Jismonan mumkin bo'lmagan holat: bitta burchak joyida buralib qolgan (burchaklar burilishi yig'indisi 3 ga bo'linmaydi)! Ranglarni qayta tekshiring.",
      ),
    };
  const d = countInversions(s),
    m = countInversions(o);
  return d % 2 !== m % 2
    ? {
        valid: false,
        error: t(
          "Jismonan mumkin bo'lmagan holat: faqat 2 ta qirra yoki 2 ta burchak o'rin almashib qolgan (paritet xatosi). Kiritilgan ranglarni qayta tekshiring!",
        ),
      }
    : {
        valid: true,
      };
}
function progressScore(e) {
  if (e.isSolved()) return 1e3;
  const i = checkWhiteCross(e).correctCount,
    s = checkFirstLayerCorners(e).correctCount,
    r = checkSecondLayer(e).correctCount,
    n = checkLastLayer(e);
  return (
    i * 10 +
    (i === 4 ? s * 10 : 0) +
    (i === 4 && s === 4 ? r * 10 : 0) +
    (n.crossDone ? 5 : 0) +
    (n.faceDone ? 5 : 0)
  );
}
function bestNextMove(e) {
  const i = [
      'U',
      "U'",
      'U2',
      'R',
      "R'",
      'R2',
      'F',
      "F'",
      'F2',
      'L',
      "L'",
      'L2',
      'D',
      "D'",
      'D2',
      'B',
      "B'",
      'B2',
    ],
    s = progressScore(e);
  let r = null,
    n = s;
  for (const o of i) {
    const c = e.clone();
    c.applyMove(o);
    const _tLocal6 = progressScore(c);
    _tLocal6 > n && ((n = _tLocal6), (r = o));
  }
  if (!r)
    for (const o of i) {
      const c = e.clone();
      c.applyMove(o);
      for (const _tLocal7 of ['R', "R'", 'U', "U'", 'F', "F'", 'F2', 'R2', 'U2']) {
        const d = c.clone();
        if ((d.applyMove(_tLocal7), progressScore(d) > n)) return o;
      }
    }
  return r || 'U';
}
export { analyzeSolveStage, checkFirstLayerCorners, checkWhiteCross, checkSecondLayer, validateCubeState };
