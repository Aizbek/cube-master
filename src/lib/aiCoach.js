// The AI helper's answers, from the prototype's "AI Yordamchi": it reads a question for a few intents
// (stage, next move, mistakes, notation, algorithm, parity) and answers about the practice cube.
// Unlike the prototype, the next move comes from the real solver, so it works on any position,
// not only by undoing the moves made so far.
import { analyzeSolveStage } from '@/lib/solveCheck';
import { solveCube, realCube, shownSolution } from '@/lib/solver';
import { inverseMove } from '@/lib/cube';
import { t } from '@/i18n';

const INTENTS = [
  ['next', /keyingi|maslahat|yordam|nima qil|next|hint|help|what now|след|подсказ|помо|что делать/i],
  ['mistake', /xato|buzil|noto|mistake|wrong|error|ошиб|неправ|не так/i],
  ['stage', /bosqich|qaysi|qayerda|stage|where|step|этап|стади|где я/i],
  ['notation', /belgi|notats|notation|symbol|letter|обозначен|нотац|букв/i],
  ['algorithm', /algoritm|formula|algorithm|алгоритм|формул/i],
  ['parity', /paritet|parity|паритет/i],
];

export function intentOf(question) {
  const q = String(question || '');
  for (const [name, re] of INTENTS) if (re.test(q)) return name;
  return 'default';
}

const FACE_WORDS = {
  R: 'Oʻng tomonni',
  L: 'Chap tomonni',
  U: 'Yuqori qatlamni',
  D: 'Pastki qatlamni',
  F: 'Old tomonni',
  B: 'Orqa tomonni',
};

// "R'" -> "Turn the right face 90° anticlockwise."
export function explainMove(move) {
  const face = t(FACE_WORDS[move[0]] || move[0]);
  if (move.endsWith('2')) return t('{0} 180° burang.', face);
  if (move.endsWith("'")) return t('{0} soat strelkasiga teskari 90° burang.', face);
  return t('{0} soat strelkasi boʻyicha 90° burang.', face);
}

// What the solver and the checks see in the cube on screen.
export function readCube(cube, bottom) {
  const real = realCube(cube, bottom);
  const diag = analyzeSolveStage(real);
  const solution = diag.isSolved ? null : shownSolution(solveCube(real), bottom);
  return { diag, solution };
}

// The helper keeps one solution while the moves it suggests are followed: re-solving after every move
// could pick another route whose first move undoes the last one. `plan` is { key, moves, stages }: the
// rest of a solution, valid while the cube's state string equals `key`.
function planFor(cube, bottom, plan, solution) {
  if (plan && plan.key === cube.getStateString() && plan.moves.length) return plan;
  return solution && solution.solved ? { moves: solution.moves, stages: solution.stages } : null;
}
function advance(cube, plan) {
  const next = cube.clone();
  next.applyMove(plan.moves[0]);
  let dropped = false;
  const stages = plan.stages
    .map((s) => {
      if (dropped || !s.moves.length) return s;
      dropped = true;
      return { ...s, moves: s.moves.slice(1) };
    })
    .filter((s) => s.moves.length);
  return { key: next.getStateString(), moves: plan.moves.slice(1), stages };
}

// One answer: { text, move?, plan? }: move is a turn the helper offers to make, plan what to pass back next.
export function reply(question, { cube, bottom, history = [], plan: prevPlan = null }) {
  const intent = intentOf(question);
  const { diag, solution } = readCube(cube, bottom);
  const solved = diag.isSolved;
  const invalid = solution && !solution.solved && solution.error;

  if (intent === 'stage') {
    if (solved) return { text: t('Kubik toʻliq yigʻilgan. Yangi mashq uchun «Aralashtirish» tugmasini bosing.') };
    return { text: t('Siz hozir shu bosqichdasiz: {0}.\nTavsiya: {1}', diag.stageName, diag.tip) };
  }
  if (intent === 'next') {
    if (solved) return { text: t('Kubik toʻliq yigʻilgan. Yangi mashq uchun «Aralashtirish» tugmasini bosing.') };
    const plan = planFor(cube, bottom, prevPlan, solution);
    if (invalid || !plan) return { text: t('Kubik holati notoʻgʻri: {0}', invalid || diag.stageName) };
    const move = plan.moves[0];
    const stage = plan.stages.find((s) => s.moves.length > 0);
    return {
      move,
      plan: advance(cube, plan),
      text: t(
        'Keyingi harakat: {0}\nIzoh: {1}\nBosqich: {2}\nKeyingi qadamlar: {3}\nYechimgacha jami {4} ta harakat qoldi.',
        move,
        explainMove(move),
        stage ? stage.title : diag.stageName,
        plan.moves.slice(0, 5).join('  '),
        plan.moves.length,
      ),
    };
  }
  if (intent === 'mistake') {
    const last = history[history.length - 1];
    const lastLine = last
      ? t('Oxirgi harakatingiz: {0}. Uni bekor qilish uchun {1} ni bajaring yoki «Bekor qilish» tugmasini bosing.', last, inverseMove(last))
      : t('Hali harakat qilinmagan.');
    if (solved) return { text: t('Hozir xato yoʻq: kubik yigʻilgan.') };
    if (diag.errors?.length) return { text: t('Eʼtibor bering:\n{0}', diag.errors.map((e) => '- ' + e).join('\n')) + '\n' + lastLine };
    return { text: t('Hozir xato topilmadi. Joriy bosqich: {0}.', diag.stageName) + '\n' + lastLine };
  }
  if (intent === 'notation') {
    return {
      text: t(
        "R, L, U, D, F, B: oʻng, chap, yuqori, pastki, old va orqa tomonlar. Yolgʻiz harf: soat strelkasi boʻyicha 90°. Apostrof ('): teskari 90°. 2: 180°.",
      ),
    };
  }
  if (intent === 'algorithm') {
    if (solved) return { text: t('Kubik toʻliq yigʻilgan. Yangi mashq uchun «Aralashtirish» tugmasini bosing.') };
    return { text: t('Hozirgi bosqich uchun: {0}', diag.tip) };
  }
  if (intent === 'parity') {
    return {
      text: t(
        '3x3 kubikda paritet boʻlmaydi: har qanday toʻgʻri holat yechiladi. Paritet 4x4 kabi juft kubiklarda uchraydi; u yerda PLL pariteti uchun Rw2 U2 Rw2 Uw2 Rw2 Uw2 qoʻllanadi.',
      ),
    };
  }
  return {
    text: t(
      'Men 3D Kubik sahifasidagi kubikni koʻrib turaman. «Qaysi bosqichdaman?», «Keyingi harakat qaysi?», «Xatom nimada?» deb soʻrashingiz mumkin.',
    ),
  };
}
