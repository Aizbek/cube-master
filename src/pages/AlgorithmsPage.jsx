import React from 'react';
import { BookOpen, Check, Copy, Dumbbell, Eye, RotateCcw, Star } from 'lucide-react';
import { useCubeStore } from '@/store/cubeStore';
import { CubeModel, invertSequence } from '@/lib/cube';
import { ALGORITHMS } from '@/data/algorithms';
import CubeRenderer from '@/components/CubeRenderer';
import { t } from '@/i18n';
const Z = ['R', "R'", 'R2', 'U', "U'", 'U2', 'F', "F'", 'L', "L'"];
function AlgorithmsPage() {
  const { darkMode: o, profile: x, toggleFavoriteAlgorithm: z, applyMoves: A } = useCubeStore(),
    [m, M] = React.useState('all'),
    [b, j] = React.useState(null),
    [_tLocal, R] = React.useState(ALGORITHMS[0]),
    [g, T] = React.useState(false),
    [r, L] = React.useState(false),
    [v, N] = React.useState(() => {
      const s = new CubeModel();
      return (s.applyMoves(invertSequence(ALGORITHMS[0].moves)), s);
    }),
    [c, w] = React.useState(0),
    [k, h] = React.useState(null),
    [p, $] = React.useState(false),
    u = (s) => {
      var n;
      const a = s || _tLocal,
        l = new CubeModel();
      ((n = a == null ? undefined : a.moves) != null && n.length && l.applyMoves(invertSequence(a.moves)),
        N(l),
        w(0),
        h(null));
    },
    O = (s) => {
      (R(s), u(s));
    },
    S = (s) => {
      if (!_tLocal || c >= _tLocal.moves.length) return;
      const a = _tLocal.moves[c];
      if (s === a) {
        const l = v.clone();
        (l.applyMove(s), N(l), w((n) => n + 1), h(null));
      } else h(t('Xato! Siz "{0}" bosdingiz, kerakli harakat: "{1}"', s, a));
    },
    F = [
      {
        term: t('Pif-Paf'),
        desc: t("R U R' U' — kubik yechishdagi eng asosiy 4 talik kombinatsiya."),
      },
      {
        term: t('F2L (Birinchi 2 qatlam)'),
        desc: t("Pastki va o'rta qatlamni yig'ish bosqichi."),
      },
      {
        term: t('OLL (Sariq yuz)'),
        desc: t("Oxirgi qatlamning ustki yuzini to'liq sariq rangga keltirish."),
      },
      {
        term: t('PLL (Oxirgi qatlam)'),
        desc: t("Oxirgi qatlam burchak va qirralarini o'z joyiga qo'yish."),
      },
      {
        term: t('Faralar'),
        desc: t("Yon tomonning yuqori chap va o'ng burchaklari bir xil rangda bo'lishi."),
      },
      {
        term: t('Aralashtirish (Scramble)'),
        desc: t('Kubikni yechishdan oldin tasodifiy aralashtirish formulasi.'),
      },
    ],
    I = React.useMemo(() => {
      const s = new CubeModel();
      return (_tLocal && s.applyMoves(_tLocal.moves), s);
    }, [_tLocal]),
    E = (s) => {
      (navigator.clipboard.writeText(s.algorithm), j(s.id), setTimeout(() => j(null), 2e3));
    },
    P = (s) => {
      A(s.moves);
    },
    U = [
      {
        id: 'all',
        label: t('Barchasi'),
      },
      {
        id: 'beginner',
        label: t("Boshlang'ich"),
      },
      {
        id: 'intermediate',
        label: t("O'rta (2-qatlam)"),
      },
      {
        id: 'advanced',
        label: t("Ilg'or (Oxirgi qatlam)"),
      },
    ],
    B = ALGORITHMS.filter((s) => m === 'all' || s.category === m);
  return (
    <div
      className={`min-h-[calc(100vh-4rem)] p-4 sm:p-6 transition-colors ${o ? 'bg-gray-950 text-white' : 'bg-slate-50 text-gray-900'}`}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent">
              {t('Algoritmlar Kutubxonasi')}
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              {t(
                'Har bir bosqich uchun tayyor algoritmlar: Boshlang‘ich (1-qatlam), O‘rta (2-qatlam) va Ilg‘or (oxirgi qatlam)',
              )}
            </p>
          </div>
          <button
            onClick={() => T(!g)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${g ? 'bg-blue-600 text-white border-blue-600' : o ? 'bg-gray-900 border-gray-700 text-blue-400 hover:bg-gray-800' : 'bg-white border-gray-200 text-blue-600 hover:bg-gray-100'}`}
          >
            <BookOpen size={14} />
            <span>{t("Atamalar lug'ati")}</span>
          </button>
        </div>
        {g && (
          <div
            className={`p-5 rounded-2xl border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 ${o ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
          >
            {F.map((s) => (
              <div key={s.term} className={`p-3 rounded-xl ${o ? 'bg-gray-800/60' : 'bg-slate-50'}`}>
                <span className="font-bold text-xs text-blue-400 block mb-1">{s.term}</span>
                <span className="text-xs text-gray-400 leading-relaxed">{s.desc}</span>
              </div>
            ))}
          </div>
        )}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {U.map((s) => (
            <button
              key={s.id}
              onClick={() => M(s.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${m === s.id ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' : o ? 'bg-gray-900 hover:bg-gray-800 text-gray-400 border border-gray-800' : 'bg-white hover:bg-gray-100 text-gray-600 border border-gray-200'}`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            {B.map((s) => {
              var n;
              const a =
                  (n = x == null ? undefined : x.favoriteAlgorithms) == null ? undefined : n.includes(s.id),
                l = (_tLocal == null ? undefined : _tLocal.id) === s.id;
              return (
                <div
                  key={s.id}
                  onClick={() => O(s)}
                  className={`p-5 rounded-2xl border cursor-pointer transition-all duration-200 ${l ? 'border-blue-500 bg-blue-500/10 shadow-lg shadow-blue-500/10' : o ? 'bg-gray-900 border-gray-800 hover:border-gray-700' : 'bg-white border-gray-200 hover:border-gray-300 shadow-sm'}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-base">{s.nameUz}</h3>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{s.description}</p>
                    </div>
                    <button
                      onClick={(d) => {
                        (d.stopPropagation(), z(s.id));
                      }}
                      className={`p-2 rounded-lg transition-colors ${a ? 'text-amber-400 bg-amber-400/10' : 'text-gray-400 hover:text-white'}`}
                      title={a ? t("Sevimlilardan o'chirish") : t("Sevimlilarga qo'shish")}
                      aria-label={a ? t("Sevimlilardan o'chirish") : t("Sevimlilarga qo'shish")}
                    >
                      <Star size={16} fill={a ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div className="mt-4 p-3 rounded-xl bg-black/25 flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-base sm:text-lg text-blue-400 tracking-wider">
                      {s.algorithm}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(d) => {
                          (d.stopPropagation(), E(s));
                        }}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${b === s.id ? 'bg-emerald-600 text-white border-emerald-600' : o ? 'bg-gray-800 border-gray-700 hover:bg-gray-700 text-gray-300' : 'bg-gray-100 border-gray-200 hover:bg-gray-200 text-gray-700'}`}
                      >
                        {b === s.id ? <Check size={14} /> : <Copy size={14} />}
                        <span>{b === s.id ? t('Nusxalandi!') : t('Nusxalash')}</span>
                      </button>
                      <button
                        onClick={(d) => {
                          (d.stopPropagation(), P(s));
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                        title={t('Asosiy 3D kubikka tatbiq etish')}
                        aria-label={t('Asosiy 3D kubikka tatbiq etish')}
                      >
                        {t("Qo'llash")}
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-gray-400 flex items-center gap-1">
                    <span className="font-semibold text-gray-300">{t('Maqsadi:')}</span> {s.purpose}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="lg:col-span-4">
            <div
              className={`sticky top-24 p-5 rounded-3xl border shadow-xl ${o ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">
                  {r ? t('Algoritm Trenajyori') : t("3D Jonli Ko'rinish")}
                </h3>
                <button
                  onClick={() => {
                    (L(!r), u(_tLocal));
                  }}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${r ? 'bg-emerald-600 text-white' : 'bg-indigo-600 hover:bg-indigo-500 text-white'}`}
                >
                  <Dumbbell size={13} />
                  <span>{r ? t("Ko'rinishga o'tish") : t('Mashq (Trenajyor)')}</span>
                </button>
              </div>
              <div className="h-64 w-full rounded-2xl bg-gradient-to-b from-gray-950 to-gray-900 border border-gray-800 overflow-hidden mb-4">
                <CubeRenderer
                  cubeState={r ? v : I}
                  onMove={r ? S : undefined}
                  interactive={true}
                  enableLayerDrag={r}
                />
              </div>
              {_tLocal && !r && (
                <div className="space-y-2 text-sm">
                  <h4 className="font-bold text-base">{_tLocal.nameUz}</h4>
                  <p className="text-xs text-gray-400">{_tLocal.description}</p>
                  <div className="p-3 rounded-xl bg-black/20 font-mono text-xs font-bold text-blue-400 break-all">
                    {_tLocal.algorithm}
                  </div>
                </div>
              )}
              {_tLocal && r && (
                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{_tLocal.nameUz}</span>
                    <span className="font-mono font-bold text-blue-400">
                      {c}
                      {' / '}
                      {_tLocal.moves.length}
                    </span>
                  </div>
                  {c >= _tLocal.moves.length ? (
                    <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold text-center">
                      {t('Ajoyib! Algoritmni xatosiz bajardingiz!')}
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-5 gap-1.5">
                        {Z.map((s) => (
                          <button
                            key={s}
                            onClick={() => S(s)}
                            className="py-2 rounded-lg font-mono font-bold bg-gray-800 hover:bg-indigo-600 text-white transition-colors"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                      {k && <p className="text-rose-400 font-semibold">{k}</p>}
                    </>
                  )}
                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => $(!p)}
                      className="flex items-center gap-1 text-blue-400 hover:underline font-semibold"
                    >
                      <Eye size={12} /> {p ? t('Yashirish') : t("Formulani ko'rish")}
                    </button>
                    <button
                      onClick={() => u(_tLocal)}
                      className="flex items-center gap-1 text-gray-400 hover:text-white"
                    >
                      <RotateCcw size={12} />
                      {' ' + t('Qayta boshlash')}
                    </button>
                  </div>
                  {p && (
                    <div className="p-2.5 rounded-xl bg-black/30 font-mono font-bold text-blue-400 text-center">
                      {_tLocal.algorithm}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export { AlgorithmsPage as default };
