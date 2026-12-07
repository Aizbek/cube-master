import React from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  Download,
  Pause,
  Play,
  RotateCcw,
  Search,
  Shuffle,
} from 'lucide-react';
import { CubeModel, generateScramble, invertSequence } from '@/lib/cube';
import { useCubeStore } from '@/store/cubeStore';
import { PATTERNS, PATTERN_CATEGORIES } from '@/data/patterns';
import CubeRenderer from '@/components/CubeRenderer';
import { useRecolorText } from '@/components/BottomColorPicker';
import { lang, t } from '@/i18n';
import { useCyrillicFonts } from '@/lib/pdfFonts';
async function exportPatternPdf(r) {
  const { jsPDF: M } = await import('jspdf'),
    doc = new M({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    }),
    f = invertSequence(r.moves || []).join(' ');
  if (lang === 'ru') await useCyrillicFonts(doc);
  (doc.setFillColor(15, 23, 42),
    doc.rect(0, 0, 210, 40, 'F'),
    doc.setTextColor(255, 255, 255),
    doc.setFontSize(22),
    doc.setFont('helvetica', 'bold'),
    doc.text(t('CUBE MASTER'), 20, 20),
    doc.setFontSize(11),
    doc.setFont('helvetica', 'normal'),
    doc.setTextColor(148, 163, 184),
    doc.text(t("3x3 Rubik Kubigi Professional Naqshlar Qo'llanmasi"), 20, 30),
    doc.setTextColor(15, 23, 42),
    doc.setFontSize(18),
    doc.setFont('helvetica', 'bold'),
    doc.text(`${r.nameUz} (${r.nameEn})`, 20, 55),
    doc.setFontSize(10),
    doc.setFont('helvetica', 'normal'),
    doc.setTextColor(71, 85, 105),
    doc.text(t('Kategoriya: {0}', r.categoryUz || r.category), 20, 65),
    doc.text(t('Qiyinlik darajasi: {0} ({1}/5)', r.difficultyLabel, r.difficulty), 110, 65),
    doc.text(t('Harakatlar soni: {0} ta', r.moveCount), 20, 72),
    doc.setDrawColor(226, 232, 240),
    doc.setLineWidth(0.5),
    doc.line(20, 78, 190, 78),
    doc.setFontSize(12),
    doc.setFont('helvetica', 'bold'),
    doc.setTextColor(15, 23, 42),
    doc.text(t('Tavsif va kelib chiqishi:'), 20, 88),
    doc.setFontSize(10),
    doc.setFont('helvetica', 'normal'),
    doc.setTextColor(51, 65, 85));
  const C = doc.splitTextToSize(r.description || '', 170);
  doc.text(C, 20, 96);
  let l = 96 + C.length * 6;
  (r.whyNamed &&
    (doc.setFont('helvetica', 'italic'),
    doc.text(t('Nima uchun shunday ataladi: "{0}"', r.whyNamed), 20, l),
    (l += 10)),
    doc.setFillColor(239, 246, 255),
    doc.roundedRect(20, l, 170, 32, 3, 3, 'F'),
    doc.setDrawColor(191, 219, 254),
    doc.roundedRect(20, l, 170, 32, 3, 3, 'D'),
    doc.setFont('helvetica', 'bold'),
    doc.setFontSize(11),
    doc.setTextColor(30, 64, 175),
    doc.text(t('Hosil qiluvchi algoritm (Yechilgan kubikdan boshlang):'), 25, l + 10),
    doc.setFont('courier', 'bold'),
    doc.setFontSize(13),
    doc.setTextColor(15, 23, 42),
    doc.text(r.algorithm || r.moves.join(' '), 25, l + 22),
    (l += 42),
    doc.setFillColor(240, 253, 244),
    doc.roundedRect(20, l, 170, 32, 3, 3, 'F'),
    doc.setDrawColor(187, 247, 208),
    doc.roundedRect(20, l, 170, 32, 3, 3, 'D'),
    doc.setFont('helvetica', 'bold'),
    doc.setFontSize(11),
    doc.setTextColor(22, 101, 52),
    doc.text(t("Boshlang'ich holatga qaytarish algoritmi (Teskari):"), 25, l + 10),
    doc.setFont('courier', 'bold'),
    doc.setFontSize(13),
    doc.setTextColor(15, 23, 42),
    doc.text(f, 25, l + 22),
    (l += 45),
    doc.setFont('helvetica', 'bold'),
    doc.setFontSize(12),
    doc.setTextColor(15, 23, 42),
    doc.text(t("Harakatlarning ma'nosi:"), 20, l),
    (l += 8));
  const z = [
    t("R / R' / R2 — O'ng qatlam (soat yo'nalishida / teskari / 180°)"),
    t("L / L' / L2 — Chap qatlam (soat yo'nalishida / teskari / 180°)"),
    t("U / U' / U2 — Yuqori qatlam (soat yo'nalishida / teskari / 180°)"),
    t("D / D' / D2 — Pastki qatlam (soat yo'nalishida / teskari / 180°)"),
    t("F / F' / F2 — Old qatlam (soat yo'nalishida / teskari / 180°)"),
    t("B / B' / B2 — Orqa qatlam (soat yo'nalishida / teskari / 180°)"),
  ];
  (doc.setFont('helvetica', 'normal'),
    doc.setFontSize(9),
    doc.setTextColor(71, 85, 105),
    z.forEach((v) => {
      (doc.text(v, 25, l), (l += 6));
    }),
    doc.setFillColor(248, 250, 252),
    doc.rect(0, 280, 210, 17, 'F'),
    doc.setFontSize(8),
    doc.setTextColor(148, 163, 184),
    doc.text(
      t('CUBE MASTER — Professional 3D Rubik Kubik Platformasi | Barcha huquqlar himoyalangan'),
      105,
      290,
      {
        align: 'center',
      },
    ));
  const a = t('CubeMaster_{0}_Naqsh.pdf', r.nameEn.replace(/\s+/g, '_'));
  doc.save(a);
}
function PatternsPage() {
  const rc = useRecolorText();
  const { darkMode: r, profile: M, learnPattern: _tLocal2 } = useCubeStore(),
    [f, C] = React.useState('all'),
    [l, z] = React.useState(''),
    [a, v] = React.useState(PATTERNS[0]),
    [i, U] = React.useState('to-pattern'),
    [m, W] = React.useState(() => generateScramble(6)),
    [E, h] = React.useState(() => new CubeModel()),
    [n, g] = React.useState(0),
    [j, b] = React.useState(false),
    [q, J] = React.useState(600),
    [k, D] = React.useState(null),
    L = (s, o) => {
      (navigator.clipboard.writeText(o), D(s), setTimeout(() => D(null), 1800));
    },
    y = (s, o, p) => {
      const $ = new CubeModel();
      let R = s.moves;
      return (
        o === 'from-scattered'
          ? ($.applyMoves(p), (R = [...invertSequence(p), ...s.moves]))
          : o === 'to-solved' && ($.applyMoves(s.moves), (R = invertSequence(s.moves))),
        {
          start: $,
          moves: R,
        }
      );
    },
    x = React.useMemo(
      () =>
        i === 'from-scattered'
          ? [...invertSequence(m), ...a.moves]
          : i === 'to-solved'
            ? invertSequence(a.moves)
            : a.moves,
      [a, i, m],
    ),
    _ = PATTERNS.filter((s) => {
      const o = f === 'all' || s.category === f,
        p =
          s.nameUz.toLowerCase().includes(l.toLowerCase()) ||
          s.nameEn.toLowerCase().includes(l.toLowerCase());
      return o && p;
    }),
    F = (s) => {
      v(s);
      const { start: o } = y(s, i, m);
      (h(o), g(0), b(false), _tLocal2(s.id));
    },
    T = (s) => {
      U(s);
      const { start: o } = y(a, s, m);
      (h(o), g(0), b(false));
    },
    X = () => {
      const s = generateScramble(6);
      (W(s), U('from-scattered'));
      const { start: o } = y(a, 'from-scattered', s);
      (h(o), g(0), b(false));
    },
    A = () => {
      if (!a || n >= x.length) return;
      const s = x[n],
        o = E.clone();
      (o.applyMove(s), h(o), g((p) => p + 1));
    },
    Z = () => {
      if (n <= 0) return;
      const { start: s } = y(a, i, m);
      for (let o = 0; o < n - 1; o++) s.applyMove(x[o]);
      (h(s), g((o) => o - 1));
    },
    ee = () => {
      const { start: s } = y(a, i, m);
      (h(s), g(0), b(false));
    },
    te = () => {
      const { start: s, moves: o } = y(a, i, m);
      (s.applyMoves(o), h(s), g(o.length), b(false));
    };
  React.useEffect(() => {
    let s;
    return (
      j &&
        (n < x.length
          ? (s = setTimeout(() => {
              A();
            }, q))
          : b(false)),
      () => clearTimeout(s)
    );
  }, [j, n, x, q]);
  const S = invertSequence(a.moves).join(' '),
    P = PATTERNS.findIndex((s) => s.id === a.id),
    N = a.nextPatternId
      ? PATTERNS.find((s) => s.id === a.nextPatternId) || PATTERNS[(P + 1) % PATTERNS.length]
      : PATTERNS[(P + 1) % PATTERNS.length],
    se = `${S} ${N.algorithm}`,
    w =
      PATTERNS.find((s) => s.nextPatternId === a.id) || PATTERNS[(P - 1 + PATTERNS.length) % PATTERNS.length],
    ae = `${S} ${w.algorithm}`;
  return (
    <div
      className={`min-h-[calc(100vh-4rem)] p-4 sm:p-6 transition-colors ${r ? 'bg-gray-950 text-white' : 'bg-slate-50 text-gray-900'}`}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent">
              {t('Naqshlar Ensiklopediyasi')}
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              {t('Haqiqiy 3x3 Rubik kubigida hosil qilinadigan ajoyib geometrik va dekorativ naqshlar')}
            </p>
          </div>
          <div className="relative min-w-[260px]">
            <Search className="absolute left-3.5 top-3 text-gray-400" size={18} />
            <input
              type="text"
              placeholder={t('Naqsh nomini qidiring...')}
              value={l}
              onChange={(s) => z(s.target.value)}
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition-colors ${r ? 'bg-gray-900 border-gray-700 text-white placeholder-gray-500' : 'bg-white border-gray-200 text-gray-900'}`}
            />
          </div>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {PATTERN_CATEGORIES.map((s) => (
            <button
              key={s.id}
              onClick={() => C(s.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${f === s.id ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' : r ? 'bg-gray-900 hover:bg-gray-800 text-gray-400 border border-gray-800' : 'bg-white hover:bg-gray-100 text-gray-600 border border-gray-200'}`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            <div
              className={`p-6 rounded-3xl border shadow-xl ${r ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold">{a.nameUz}</h2>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-semibold border border-blue-500/20">
                      {a.nameEn}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    {t('Kategoriya:') + ' '}
                    {a.categoryUz}
                    {' ' + t('• Qiyinlik:') + ' '}
                    {a.difficultyLabel}
                    {' ('}
                    {a.difficulty}/5)
                  </p>
                </div>
                <button
                  onClick={() => exportPatternPdf(a)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-600/20 transition-all hover:scale-102"
                >
                  <Download size={14} />
                  <span>{t("PDF Qo'llanma")}</span>
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <button
                  onClick={() => T('to-pattern')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${i === 'to-pattern' ? 'bg-blue-600 text-white shadow' : r ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  {t('Yechilgan → Naqshga')}
                </button>
                <button
                  onClick={() => T('from-scattered')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${i === 'from-scattered' ? 'bg-indigo-600 text-white shadow' : r ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  {t('Tarqoq holat → Naqshga')}
                </button>
                <button
                  onClick={() => T('to-solved')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${i === 'to-solved' ? 'bg-emerald-600 text-white shadow' : r ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  {t("Naqsh → To'liq yechilgan")}
                </button>
                {i === 'from-scattered' && (
                  <button
                    onClick={X}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white transition-colors ml-auto"
                    title={t('Boshqa tasodifiy tarqoq holat yaratish')}
                    aria-label={t('Boshqa tasodifiy tarqoq holat yaratish')}
                  >
                    <Shuffle size={12} />
                    <span>{t('Yangi tarqoq holat')}</span>
                  </button>
                )}
              </div>
              <div className="h-[380px] w-full rounded-2xl bg-gradient-to-b from-gray-950/80 to-gray-900 border border-gray-800/80 overflow-hidden relative mb-4">
                <CubeRenderer cubeState={E} interactive={true} />
                <div className="absolute top-3 left-3 px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-md border border-gray-700/60 text-xs font-mono font-bold">
                  {t('Bosqich:') + ' '}
                  {n}
                  {' / '}
                  {x.length}
                </div>
                <div className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-md border border-gray-700/60 text-[11px] font-semibold text-gray-300">
                  {i === 'to-pattern' && t('Yechilgan → Naqsh')}
                  {i === 'from-scattered' && t('Tarqoq holat → Naqsh')}
                  {i === 'to-solved' && t("Naqsh → To'liq yechilgan")}
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={ee}
                      className={`p-2.5 rounded-xl border transition-colors ${r ? 'bg-gray-800 border-gray-700 hover:bg-gray-700' : 'bg-gray-100 border-gray-200 hover:bg-gray-200'}`}
                      title={t("Boshlang'ich holatga qaytarish")}
                      aria-label={t("Boshlang'ich holatga qaytarish")}
                    >
                      <RotateCcw size={16} />
                    </button>
                    <button
                      onClick={Z}
                      disabled={n === 0}
                      className={`p-2.5 rounded-xl border transition-colors ${n === 0 ? 'opacity-40 cursor-not-allowed' : r ? 'bg-gray-800 border-gray-700 hover:bg-gray-700' : 'bg-gray-100 hover:bg-gray-200'}`}
                      title={t('Oldingi harakat')}
                      aria-label={t('Oldingi harakat')}
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      onClick={() => b(!j)}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-600/30 transition-all"
                    >
                      {j ? <Pause size={16} /> : <Play size={16} />}
                      <span>{j ? t("To'xtatish") : t('Ijro etish')}</span>
                    </button>
                    <button
                      onClick={A}
                      disabled={n >= x.length}
                      className={`p-2.5 rounded-xl border transition-colors ${n >= x.length ? 'opacity-40 cursor-not-allowed' : r ? 'bg-gray-800 border-gray-700 hover:bg-gray-700' : 'bg-gray-100 hover:bg-gray-200'}`}
                      title={t('Keyingi harakat')}
                      aria-label={t('Keyingi harakat')}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                  <button onClick={te} className="text-xs text-blue-400 hover:underline font-semibold">
                    {i === 'to-solved' ? t("To'liq yechilganini ko'rish →") : t("To'liq naqshni ko'rish →")}
                  </button>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-400 font-semibold">{t('Tezlik:')}</span>
                    {[
                      {
                        label: t('Sekin'),
                        ms: 1e3,
                      },
                      {
                        label: t("O'rta"),
                        ms: 600,
                      },
                      {
                        label: t('Tez'),
                        ms: 300,
                      },
                    ].map((s) => (
                      <button
                        key={s.ms}
                        onClick={() => J(s.ms)}
                        className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${q === s.ms ? 'bg-blue-600 text-white' : r ? 'bg-gray-800 text-gray-400 hover:text-white' : 'bg-gray-200 text-gray-700'}`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1 text-gray-400">
                    <Compass size={13} className="text-blue-400" />
                    <span>
                      {t('Ushlash:') + ' '}
                      <strong className="text-gray-300">
                        {rc(t("Tepada Oq • Oldinda Yashil • O'ngda Qizil"))}
                      </strong>
                    </span>
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-black/20 border border-gray-800/40">
                  <div className="flex flex-wrap gap-1.5">
                    {x.map((s, o) => (
                      <span
                        key={o}
                        className={`px-2.5 py-1 rounded-lg font-mono text-xs font-bold transition-all ${o === n - 1 ? 'bg-blue-600 text-white shadow-md scale-105' : o < n ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : r ? 'bg-gray-800 text-gray-400' : 'bg-gray-200 text-gray-700'}`}
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="space-y-3 pt-2 text-sm">
                  <div
                    className={`p-4 rounded-xl border ${r ? 'bg-gray-800/60 border-gray-700' : 'bg-slate-100 border-gray-200'}`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="text-xs text-gray-400 font-semibold">
                        {t('1. Yechilgan holatdan «')}
                        {a.nameUz}
                        {t('» holatiga olib kelish:')}
                      </p>
                      <button
                        onClick={() => L('setup', a.algorithm)}
                        className="flex items-center gap-1 text-[11px] text-blue-400 hover:underline font-semibold shrink-0"
                      >
                        {k === 'setup' ? <Check size={12} /> : <Copy size={12} />}
                        <span>{k === 'setup' ? t('Nusxalandi!') : t('Nusxalash')}</span>
                      </button>
                    </div>
                    <p className="font-mono font-bold text-blue-400 select-all">{a.algorithm}</p>
                  </div>
                  <div
                    className={`p-4 rounded-xl border ${r ? 'bg-gray-800/60 border-gray-700' : 'bg-slate-100 border-gray-200'}`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="text-xs text-gray-400 font-semibold">
                        2. «{a.nameUz}
                        {t('» holatidan yechilgan holatga qaytarish:')}
                      </p>
                      <button
                        onClick={() => L('inverse', S)}
                        className="flex items-center gap-1 text-[11px] text-emerald-400 hover:underline font-semibold shrink-0"
                      >
                        {k === 'inverse' ? <Check size={12} /> : <Copy size={12} />}
                        <span>{k === 'inverse' ? t('Nusxalandi!') : t('Nusxalash')}</span>
                      </button>
                    </div>
                    <p className="font-mono font-bold text-emerald-400 select-all">{S}</p>
                  </div>
                  {N && (
                    <div
                      className={`p-4 rounded-xl border ${r ? 'bg-purple-950/20 border-purple-500/30' : 'bg-purple-50 border-purple-200'}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <p className="text-xs text-purple-300 font-semibold">
                          3. «{a.nameUz}
                          {t('» holatidan «')}
                          {N.nameUz}
                          {t("» holatiga o'tish:")}
                        </p>
                        <button
                          onClick={() => F(N)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold transition-colors"
                        >
                          <span>{N.nameUz}</span>
                          <ArrowRight size={12} />
                        </button>
                      </div>
                      <p className="font-mono font-bold text-purple-400 text-xs select-all break-words">
                        {se}
                      </p>
                    </div>
                  )}
                  {w && (
                    <div
                      className={`p-4 rounded-xl border ${r ? 'bg-amber-950/20 border-amber-500/30' : 'bg-amber-50 border-amber-200'}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <p className="text-xs text-amber-300 font-semibold">
                          4. «{a.nameUz}
                          {t('» holatidan «')}
                          {w.nameUz}
                          {t('» holatiga qaytarish:')}
                        </p>
                        <button
                          onClick={() => F(w)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold transition-colors"
                        >
                          <ChevronLeft size={12} />
                          <span>{w.nameUz}</span>
                        </button>
                      </div>
                      <p className="font-mono font-bold text-amber-400 text-xs select-all break-words">
                        {ae}
                      </p>
                    </div>
                  )}
                  <div className="p-3 text-xs text-gray-400 leading-relaxed">
                    {''}
                    <strong className="text-gray-300">{t('Izoh:')}</strong> {a.description}{' '}
                    {a.whyNamed && t('Nomlanishi: "{0}"', a.whyNamed)}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 space-y-3 max-h-[820px] overflow-y-auto pr-1">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-2">
              {t('Barcha Naqshlar (')}
              {_.length}
              {t(' ta)')}
            </h3>
            <div className="space-y-3">
              {_.map((s) => {
                const o = a.id === s.id;
                return (
                  <div
                    key={s.id}
                    onClick={() => F(s)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all duration-200 ${o ? 'border-blue-500 bg-blue-500/10 shadow-lg shadow-blue-500/10' : r ? 'bg-gray-900 border-gray-800 hover:border-gray-700' : 'bg-white border-gray-200 hover:border-gray-300 shadow-sm'}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="font-bold text-sm">{s.nameUz}</h4>
                        <p className="text-xs text-gray-400">{s.nameEn}</p>
                      </div>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-500/10 font-medium">
                        {s.moveCount}
                        {' ' + t('harakat')}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-2 line-clamp-1">{s.description}</p>
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-800/40 text-xs">
                      <span className="text-blue-400 font-mono text-[11px] truncate max-w-[200px]">
                        {s.algorithm}
                      </span>
                      <span className="text-gray-400 font-semibold">{s.difficultyLabel}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export { PatternsPage as default };
