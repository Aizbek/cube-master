import React from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheckBig,
  CircleHelp,
  Compass,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useCubeStore } from '@/store/cubeStore';
import { CubeModel, invertSequence } from '@/lib/cube';
import { LESSONS } from '@/data/lessons';
import CubeFaceDisplay from '@/components/CubeFaceDisplay';
import {
  analyzeSolveStage,
  checkFirstLayerCorners,
  checkSecondLayer,
  checkWhiteCross,
} from '@/lib/solveCheck';
import CubeRenderer from '@/components/CubeRenderer';
import { t, lang } from '@/i18n';
const E = {
    U: '#F8F8F4',
    F: '#00B347',
    R: '#E8162B',
  },
  P = '#334155';
function d(l, o, m) {
  const p = 90 + (l - m) * 18 * 0.866,
    x = 92 + (l + m) * 18 * 0.5 - o * 18;
  return `${p.toFixed(1)},${x.toFixed(1)}`;
}
function K(l, o, m) {
  const r = Math.abs(l) + Math.abs(o) + Math.abs(m);
  return r === 1 ? 'center' : r === 2 ? 'edge' : r === 3 ? 'corner' : 'core';
}
function Fe({ highlightType: l }) {
  const o = [];
  for (let r = -1; r <= 1; r++)
    for (let i = -1; i <= 1; i++) {
      const p = K(r, 1, i) === l,
        x = [
          d(r - 0.45, 1.5, i - 0.45),
          d(r + 0.45, 1.5, i - 0.45),
          d(r + 0.45, 1.5, i + 0.45),
          d(r - 0.45, 1.5, i + 0.45),
        ].join(' ');
      o.push({
        key: `U-${r}-${i}`,
        pts: x,
        fill: p ? E.U : P,
        active: p,
      });
    }
  for (let r = -1; r <= 1; r++)
    for (let i = -1; i <= 1; i++) {
      const p = K(r, i, 1) === l,
        x = [
          d(r - 0.45, i + 0.45, 1.5),
          d(r + 0.45, i + 0.45, 1.5),
          d(r + 0.45, i - 0.45, 1.5),
          d(r - 0.45, i - 0.45, 1.5),
        ].join(' ');
      o.push({
        key: `F-${r}-${i}`,
        pts: x,
        fill: p ? E.F : P,
        active: p,
      });
    }
  for (let r = -1; r <= 1; r++)
    for (let i = -1; i <= 1; i++) {
      const p = K(1, r, i) === l,
        x = [
          d(1.5, r + 0.45, i + 0.45),
          d(1.5, r + 0.45, i - 0.45),
          d(1.5, r - 0.45, i - 0.45),
          d(1.5, r - 0.45, i + 0.45),
        ].join(' ');
      o.push({
        key: `R-${r}-${i}`,
        pts: x,
        fill: p ? E.R : P,
        active: p,
      });
    }
  const m = [
    d(-1.5, 1.5, -1.5),
    d(1.5, 1.5, -1.5),
    d(1.5, -1.5, -1.5),
    d(1.5, -1.5, 1.5),
    d(-1.5, -1.5, 1.5),
    d(-1.5, 1.5, 1.5),
  ].join(' ');
  return (
    <svg viewBox="0 0 180 185" className="w-36 h-36 mx-auto drop-shadow-lg">
      <polygon points={m} fill="#0f172a" stroke="#1e293b" strokeWidth="2" />
      {o.map((r) => (
        <polygon
          key={r.key}
          points={r.pts}
          fill={r.fill}
          stroke={r.active ? '#0f172a' : '#1e293b'}
          strokeWidth={r.active ? '1.5' : '1'}
          opacity={r.active ? 1 : 0.45}
        />
      ))}
    </svg>
  );
}
const Oe = [
  {
    type: 'center',
    title: t('1. Markazlar — 6 ta'),
    badge: t('1 ta rang'),
    badgeClass: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    desc: t(
      "Har bir yuzning qoq o'rtasida joylashgan va hech qachon o'z o'rnini o'zgartirmaydi! Markaz qaysi rangda bo'lsa, o'sha tomon shu rangga yig'iladi.",
    ),
  },
  {
    type: 'edge',
    title: t('2. Qirralar — 12 ta'),
    badge: t('2 ta rang'),
    badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    desc: t(
      "Har birining 2 tadan rangi bor va ular ikki markaz orasida (tomonlarning chetki o'rtasida) joylashadi.",
    ),
  },
  {
    type: 'corner',
    title: t('3. Burchaklar — 8 ta'),
    badge: t('3 ta rang'),
    badgeClass: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    desc: t('Har birining 3 tadan rangi bor va ular kubikning 8 ta uchlarida joylashadi.'),
  },
];
function Be({ darkMode: l }) {
  return (
    <div className="mb-6">
      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-3">
        {t('Kubikning 26 ta bo‘lagi — Vizual ko‘rsatma')}
      </span>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Oe.map((o) => (
          <div
            key={o.type}
            className={`p-4 rounded-2xl border flex flex-col items-center text-center transition-all ${l ? 'bg-gray-800/50 border-gray-700/70' : 'bg-slate-50 border-gray-200'}`}
          >
            <Fe highlightType={o.type} />
            <div className="mt-2 flex items-center gap-2">
              <h4 className="font-bold text-sm">{o.title}</h4>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${o.badgeClass}`}>
                {o.badge}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-2 leading-relaxed">{o.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
const Ie = ['R', "R'", 'L', "L'", 'U', "U'", 'D', "D'", 'F', "F'", 'B', "B'", 'R2', 'F2', 'U2', 'B2'];
function AcademyPage() {
  var G, J;
  const { darkMode: l, profile: o, completeLesson: m, skillLevel: r, setSkillLevel: i } = useCubeStore(),
    [g, p] = React.useState(() => (r === 'intermediate' ? 8 : r === 'advanced' ? 9 : 1)),
    [x, $] = React.useState(null),
    [L, M] = React.useState(false),
    _tLocal = LESSONS.find((s) => s.id === g) || LESSONS[0],
    // Lessons with a video show it in place of the 3D cube; the cube stays one click away.
    [lessonView, setLessonView] = React.useState('video'),
    ne = (G = o == null ? undefined : o.lessonsCompleted) == null ? undefined : G.includes(_tLocal.id),
    v = (s) => {
      var n;
      const a = new CubeModel();
      return (
        ((n = s == null ? undefined : s.moves) == null ? undefined : n.length) > 0 &&
          a.applyMoves(invertSequence(s.moves)),
        a
      );
    },
    [Q, C] = React.useState(() => v(LESSONS[0])),
    [b, z] = React.useState(0),
    [k, S] = React.useState(false),
    [D, oe] = React.useState(550),
    [_, de] = React.useState(false),
    [T, H] = React.useState([null, null, null]),
    [ce, W] = React.useState(false),
    A = (s) => {
      var n, h;
      const a = new CubeModel();
      return (
        (h = (n = s == null ? undefined : s.challenge) == null ? undefined : n.setupMoves) != null &&
          h.length &&
          a.applyMoves(s.challenge.setupMoves),
        a
      );
    },
    [f, R] = React.useState(() => A(LESSONS[0])),
    [N, F] = React.useState([]),
    [O, c] = React.useState(null),
    j = (s) => {
      const a = LESSONS.find((n) => n.id === s) || LESSONS[0];
      (p(s), $(null), M(false), C(v(a)), z(0), S(false), R(A(a)), F([]), c(null));
    },
    q = (s) => {
      (i(s), s === 'beginner' ? j(1) : s === 'intermediate' ? j(8) : s === 'advanced' && j(9));
    },
    Y = () => {
      if (!_tLocal.moves || b >= _tLocal.moves.length) return;
      const s = Q.clone();
      (s.applyMove(_tLocal.moves[b]), C(s), z((a) => a + 1));
    },
    xe = () => {
      if (!_tLocal.moves || b <= 0) return;
      const s = v(_tLocal);
      for (let a = 0; a < b - 1; a++) s.applyMove(_tLocal.moves[a]);
      (C(s), z((a) => a - 1));
    },
    me = () => {
      (C(v(_tLocal)), z(0), S(false));
    },
    ge = React.useMemo(() => v(_tLocal), [_tLocal]),
    be = React.useMemo(() => {
      var a;
      const s = v(_tLocal);
      return ((a = _tLocal.moves) != null && a.length && s.applyMoves(_tLocal.moves), s);
    }, [_tLocal]),
    he = () => {
      const [s, a, n] = T;
      (s ? (a ? (n ? (i('advanced'), j(11)) : q('advanced')) : q('intermediate')) : q('beginner'), W(true));
    };
  React.useEffect(() => setLessonView('video'), [g]);
  // The lesson's video in the interface language (none in Russian yet: the 3D cube shows).
  const video = (_tLocal.video && _tLocal.video[lang]) || null;
  const showVideo = !!video && lessonView === 'video';
  React.useEffect(() => {
    let s;
    return (
      k &&
        (_tLocal.moves && b < _tLocal.moves.length
          ? (s = setTimeout(() => {
              Y();
            }, D))
          : S(false)),
      () => clearTimeout(s)
    );
  }, [k, b, _tLocal, D]);
  const V = (s) => {
      const a = f.clone();
      (a.applyMove(s), R(a), F((n) => [...n, s]), c(null));
    },
    ue = () => {
      (R(A(_tLocal)), F([]), c(null));
    },
    pe = () => {
      const s = _tLocal.challenge;
      if (s) {
        if (s.checkType === 'any-move') {
          N.length >= 1
            ? (c({
                ok: true,
                msg: t('Ajoyib! Siz 3D kubikda amaliy harakatni bajardingiz.'),
              }),
              m(_tLocal.id))
            : c({
                ok: false,
                msg: t(
                  'Kubikda kamida 1 ta burilish bajaring (sichqoncha bilan suring yoki tugmani bosing).',
                ),
              });
          return;
        }
        if (s.checkType === 'min-moves-2') {
          N.length >= 2
            ? (c({
                ok: true,
                msg: t("To'g'ri! Markazlar o'z o'rnida qolishiga guvoh bo'ldingiz."),
              }),
              m(_tLocal.id))
            : c({
                ok: false,
                msg: t('Kamida 2 ta harakat bajaring (masalan, U va R).'),
              });
          return;
        }
        if (s.checkType === 'exact-moves') {
          const a = s.expectedMoves || [],
            n = N.slice(-a.length);
          n.length === a.length && n.every((h, w) => h === a[w])
            ? (c({
                ok: true,
                msg: t("Mukammal! {0} ketma-ketligi to'g'ri bajarildi.", a.join(' ')),
              }),
              m(_tLocal.id))
            : c({
                ok: false,
                msg: t(
                  "Kutilgan harakat: {0}. Siz bajargan harakatlar: {1}. Qayta urinib ko'ring!",
                  a.join(' '),
                  N.join(' ') || t("hali yo'q"),
                ),
              });
          return;
        }
        if (s.checkType === 'white-cross') {
          const a = checkWhiteCross(f);
          a.passed
            ? (c({
                ok: true,
                msg: t("Barakalla! Oq xoch to'g'ri va markazlarga mos holda yig'ildi."),
              }),
              m(_tLocal.id))
            : c({
                ok: false,
                msg: `${a.errors[0]} (${a.tip})`,
              });
          return;
        }
        if (s.checkType === 'first-layer') {
          const a = checkWhiteCross(f),
            n = checkFirstLayerCorners(f);
          if (a.passed && n.passed)
            (c({
              ok: true,
              msg: t("Ajoyib! 1-qatlam burchaklari ham to'liq joyiga tushdi."),
            }),
              m(_tLocal.id));
          else {
            const h = a.passed ? n.errors[0] : a.errors[0];
            c({
              ok: false,
              msg: h,
            });
          }
          return;
        }
        if (s.checkType === 'second-layer') {
          const a = checkSecondLayer(f);
          a.passed && checkFirstLayerCorners(f).passed
            ? (c({
                ok: true,
                msg: t("Zo'r! Ikkinchi qatlam to'liq to'g'rilandi."),
              }),
              m(_tLocal.id))
            : c({
                ok: false,
                msg: a.errors[0] || a.tip,
              });
          return;
        }
        if (s.checkType === 'solved')
          if (f.isSolved())
            (c({
              ok: true,
              msg: t("Tabriklaymiz! Kubik to'liq va xatosiz yechildi!"),
            }),
              m(_tLocal.id));
          else {
            const a = analyzeSolveStage(f);
            c({
              ok: false,
              msg: `${a.stageName}: ${a.errors[0] || ''} ${a.tip}`,
            });
          }
      }
    },
    ye = () => {
      x !== null && (M(true), x === _tLocal.quiz.correctIndex && m(_tLocal.id));
    },
    fe = () => {
      g < LESSONS.length && j(g + 1);
    },
    je = () => {
      g > 1 && j(g - 1);
    },
    X = Math.round(
      ((((J = o == null ? undefined : o.lessonsCompleted) == null ? undefined : J.length) || 0) /
        LESSONS.length) *
        100,
    );
  return (
    <div
      className={`min-h-[calc(100vh-4rem)] p-4 sm:p-6 transition-colors ${l ? 'bg-gray-950 text-white' : 'bg-slate-50 text-gray-900'}`}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <div
          className={`p-6 rounded-3xl border shadow-sm ${l ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent">
                {t('Yechish Akademiyasi')}
              </h1>
              <p className="text-sm text-gray-400 mt-1">
                {t("Rubik kubigini noldan to'liq yechishgacha bo'lgan 12 ta interaktiv bosqich")}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-xs text-gray-400 block font-semibold">{t("O'zlashtirish")}</span>
                <span className="text-lg font-bold text-emerald-400">{X}%</span>
              </div>
              <div className="w-32 bg-gray-700/40 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${X}%`,
                  }}
                />
              </div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-800/40 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-gray-400">{t('Darajangizni tanlang:')}</span>
            <div className="flex flex-wrap items-center gap-2">
              {[
                {
                  id: 'beginner',
                  label: t('Boshlovchi (1-darsdan)'),
                },
                {
                  id: 'intermediate',
                  label: t("O'rta (2-qatlamdan)"),
                },
                {
                  id: 'advanced',
                  label: t("Ilg'or (Oxirgi qatlamdan)"),
                },
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => q(s.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${r === s.id ? 'bg-blue-600 text-white shadow' : l ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  {s.label}
                </button>
              ))}
              <button
                onClick={() => {
                  (de(!_), W(false));
                }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white transition-colors"
              >
                <Sparkles size={12} />
                {' ' + t('Daraja testi (3 savol)')}
              </button>
            </div>
          </div>
          {_ && (
            <div
              className={`mt-4 p-4 rounded-2xl border space-y-3 ${l ? 'bg-gray-800/60 border-amber-500/30' : 'bg-amber-50 border-amber-200'}`}
            >
              <p className="text-xs font-bold text-amber-400">
                {t('Qaysi darsdan boshlash kerakligini 3 savol bilan aniqlang:')}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                {[
                  t("1. Oq xoch va 1-qatlamni mustaqil yig'a olasizmi?"),
                  t("2. Ikkinchi (o'rta) qatlam qirralarini joylashtira olasizmi?"),
                  t("3. Sariq xoch va «Baliqcha» orqali sariq yuzni to'ldira olasizmi?"),
                ].map((s, a) => (
                  <div
                    key={a}
                    className={`p-3 rounded-xl border ${l ? 'bg-gray-900/70 border-gray-700' : 'bg-white border-gray-200'}`}
                  >
                    <p className="font-semibold mb-2">{s}</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => H((n) => n.map((h, w) => (w === a ? true : h)))}
                        className={`flex-1 py-1 rounded-lg font-bold ${T[a] === true ? 'bg-emerald-600 text-white' : 'bg-gray-700/40'}`}
                      >
                        Ha
                      </button>
                      <button
                        onClick={() => H((n) => n.map((h, w) => (w === a ? false : h)))}
                        className={`flex-1 py-1 rounded-lg font-bold ${T[a] === false ? 'bg-rose-600 text-white' : 'bg-gray-700/40'}`}
                      >
                        {t("Yo'q")}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between">
                {ce ? (
                  <span className="text-xs font-bold text-emerald-400">
                    {t('✓ Sizga mos') + ' '}
                    {t('{0}-dars ochildi!', g)}
                  </span>
                ) : (
                  <span />
                )}
                <button
                  onClick={he}
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
                >
                  {t('Natijani aniqlash va boshlash →')}
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-2 max-h-[800px] overflow-y-auto pr-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 px-1">
              {t('Darslar dasturi (12 ta qadam)')}
            </h3>
            {LESSONS.map((s) => {
              var h;
              const a =
                  (h = o == null ? undefined : o.lessonsCompleted) == null ? undefined : h.includes(s.id),
                n = s.id === g;
              return (
                <button
                  key={s.id}
                  onClick={() => j(s.id)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${n ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/30' : l ? 'bg-gray-900 border-gray-800 hover:bg-gray-850 text-gray-300' : 'bg-white border-gray-200 hover:bg-gray-100 text-gray-700'}`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold ${n ? 'bg-white text-blue-600' : l ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-600'}`}
                    >
                      {s.id}
                    </span>
                    <span className="text-xs font-semibold">{s.shortTitle}</span>
                  </div>
                  {a && <CircleCheckBig size={16} className={n ? 'text-white' : 'text-emerald-400'} />}
                </button>
              );
            })}
          </div>
          <div className="lg:col-span-8 space-y-6">
            <div
              className={`p-6 sm:p-8 rounded-3xl border shadow-xl ${l ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
            >
              <div className="flex items-center justify-between gap-4 mb-4 pb-4 border-b border-gray-800/40">
                <div>
                  <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                    {_tLocal.shortTitle}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold mt-1">{_tLocal.title}</h2>
                  <p className="text-xs text-gray-400 mt-1">{_tLocal.description}</p>
                </div>
                {ne && (
                  <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                    <Check size={14} />
                    {' ' + t('Bajarilgan')}
                  </span>
                )}
              </div>
              <div className="mb-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-gray-400 uppercase">
                    {showVideo
                      ? t('Video dars')
                      : _tLocal.moves && _tLocal.moves.length > 0
                        ? t('3D Jonli Namoyish (Muammo holati → Algoritm → Natija)')
                        : t("3D Kubik Ko'rinishi (Aylantirib ko'ring)")}
                  </span>
                  {video && (
                    <div className="flex items-center gap-1 p-1 rounded-xl bg-gray-900/60 border border-gray-800" role="group" aria-label={t('Koʻrinish')}>
                      {[
                        ['video', t('Video')],
                        ['cube', t('3D kubik')],
                      ].map(([v, label]) => (
                        <button
                          key={v}
                          onClick={() => setLessonView(v)}
                          aria-pressed={lessonView === v}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${lessonView === v ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                  {!showVideo && _tLocal.moves && _tLocal.moves.length > 0 && (
                    <span className="text-xs font-mono font-bold text-blue-400">
                      {t('Bosqich:') + ' '}
                      {b}
                      {' / '}
                      {_tLocal.moves.length}
                    </span>
                  )}
                </div>
                {showVideo ? (
                  <div className="w-full aspect-video bg-black border border-gray-800 overflow-hidden">
                    <iframe
                      key={`${_tLocal.id}-${video.id}`}
                      className="w-full h-full"
                      src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0&modestbranding=1${video.start ? `&start=${video.start}` : ''}${video.end != null ? `&end=${video.end}` : ''}`}
                      title={t('Video dars: {0}', _tLocal.title)}
                      allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                  </div>
                ) : (
                <div className="h-64 w-full rounded-2xl bg-gradient-to-b from-gray-950 to-gray-900 border border-gray-800 overflow-hidden relative">
                  <CubeRenderer
                    cubeState={Q}
                    interactive={true}
                    enableLayerDrag={false}
                    swapWhiteYellow={_tLocal.id >= 8}
                  />
                  <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-sm border border-gray-700/60 text-[11px] font-semibold text-gray-200 flex items-center gap-1">
                    <Compass size={12} className="text-blue-400" />
                    <span>
                      {_tLocal.id <= 7
                        ? t("Ushlash: Tepada Oq • Oldinda Yashil • O'ngda Qizil")
                        : t("Ushlash: Tepada Sariq • Oldinda Yashil • O'ngda To'q sariq (Oq pastda)")}
                    </span>
                  </div>
                </div>
                )}
                {!showVideo && _tLocal.moves && _tLocal.moves.length > 0 && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          onClick={me}
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border ${l ? 'bg-gray-800 border-gray-700 hover:bg-gray-700' : 'bg-gray-100 hover:bg-gray-200'}`}
                        >
                          <RotateCcw size={13} />
                          {' ' + t("Qayta ko'rish")}
                        </button>
                        <button
                          onClick={xe}
                          disabled={b <= 0}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border ${b <= 0 ? 'opacity-40 cursor-not-allowed' : l ? 'bg-gray-800 border-gray-700 hover:bg-gray-700' : 'bg-gray-100 hover:bg-gray-200'}`}
                        >
                          {t('← Oldingi')}
                        </button>
                        <button
                          onClick={() => S(!k)}
                          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow"
                        >
                          {k ? <Pause size={13} /> : <Play size={13} />}
                          <span>{k ? t("To'xtatish") : t('Ijro etish')}</span>
                        </button>
                        <button
                          onClick={Y}
                          disabled={b >= _tLocal.moves.length}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border ${b >= _tLocal.moves.length ? 'opacity-40 cursor-not-allowed' : l ? 'bg-gray-800 border-gray-700 hover:bg-gray-700' : 'bg-gray-100 hover:bg-gray-200'}`}
                        >
                          {t('Keyingi →')}
                        </button>
                      </div>
                      <div className="flex items-center gap-1 text-[11px]">
                        <span className="text-gray-400">{t('Tezlik:')}</span>
                        {[
                          {
                            label: t('Sekin'),
                            ms: 1e3,
                          },
                          {
                            label: t("O'rta"),
                            ms: 550,
                          },
                          {
                            label: t('Tez'),
                            ms: 280,
                          },
                        ].map((s) => (
                          <button
                            key={s.ms}
                            onClick={() => oe(s.ms)}
                            className={`px-2 py-1 rounded-lg font-semibold ${D === s.ms ? 'bg-blue-600 text-white' : l ? 'bg-gray-800 text-gray-400' : 'bg-gray-200 text-gray-700'}`}
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div
                      className={`p-3 rounded-2xl border ${l ? 'bg-black/25 border-gray-800' : 'bg-slate-50 border-gray-200'}`}
                    >
                      <span className="text-[11px] font-bold text-gray-400 uppercase block mb-2 text-center">
                        {t("Qaysi holatda qo'llanadi? (Oldin → Keyin)")}
                      </span>
                      <div className="flex flex-wrap items-center justify-center gap-4">
                        <div className="text-center">
                          <span className="text-[10px] text-amber-400 font-bold block mb-1">
                            {t("Boshlang'ich holat")}
                          </span>
                          <div className="scale-75 origin-top">
                            <CubeFaceDisplay
                              cubeState={ge}
                              compact={true}
                              swapWhiteYellow={_tLocal.id >= 8}
                            />
                          </div>
                        </div>
                        <ArrowRight size={20} className="text-blue-400 shrink-0" />
                        <div className="text-center">
                          <span className="text-[10px] text-emerald-400 font-bold block mb-1">
                            {t('Algoritmdan keyin')}
                          </span>
                          <div className="scale-75 origin-top">
                            <CubeFaceDisplay
                              cubeState={be}
                              compact={true}
                              swapWhiteYellow={_tLocal.id >= 8}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 flex flex-wrap items-center justify-center gap-1.5">
                      <span className="text-xs text-gray-400 mr-1 font-medium">{t('Algoritm:')}</span>
                      {_tLocal.moves.map((s, a) => (
                        <span
                          key={a}
                          className={`px-2 py-0.5 rounded font-mono text-xs font-bold ${a === b - 1 ? 'bg-blue-600 text-white' : a < b ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-800 text-gray-400'}`}
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>
              {_tLocal.id === 2 && <Be darkMode={l} />}
              <div className="mb-6 space-y-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                  {t("Nazariya va Ko'rsatma")}
                </span>
                <div
                  className={`p-5 rounded-2xl leading-relaxed text-sm whitespace-pre-line border ${l ? 'bg-gray-800/50 border-gray-700/60 text-gray-200' : 'bg-slate-50 border-gray-200 text-gray-700'}`}
                >
                  {_tLocal.theory}
                </div>
              </div>
              <div
                className={`p-6 rounded-2xl border ${l ? 'bg-black/30 border-gray-800' : 'bg-slate-100 border-gray-200'}`}
              >
                <div className="flex items-center gap-2 mb-3 text-amber-400">
                  <CircleHelp size={18} />
                  <span className="font-bold text-sm">{t('Bilimni tekshirish')}</span>
                </div>
                <p className="text-sm font-semibold mb-4">{_tLocal.quiz.question}</p>
                <div className="space-y-2">
                  {_tLocal.quiz.options.map((s, a) => {
                    let n = l ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200';
                    return (
                      L
                        ? a === _tLocal.quiz.correctIndex
                          ? (n = 'bg-emerald-600 text-white border-emerald-600 font-bold')
                          : a === x && (n = 'bg-rose-600 text-white border-rose-600')
                        : x === a && (n = 'bg-blue-600 text-white border-blue-600'),
                      (
                        <button
                          key={a}
                          onClick={() => !L && $(a)}
                          className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-all ${n}`}
                        >
                          {s}
                        </button>
                      )
                    );
                  })}
                </div>
                {L ? (
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      {x === _tLocal.quiz.correctIndex ? (
                        <span className="text-xs font-bold text-emerald-400">
                          {t("To'g'ri javob! Dars muvaffaqiyatli o'zlashtirildi.")}
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-rose-400">{t("Noto'g'ri javob.")}</span>
                      )}
                      <button
                        onClick={() => {
                          ($(null), M(false));
                        }}
                        className="text-xs text-gray-400 hover:underline flex items-center gap-1 shrink-0"
                      >
                        <RotateCcw size={12} />
                        {' ' + t('Qayta urinish')}
                      </button>
                    </div>
                    {x !== _tLocal.quiz.correctIndex && _tLocal.quiz.explanation && (
                      <p className="text-xs text-amber-300/90 bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-xl">
                        {''}
                        <strong>{t("Nima uchun noto'g'ri?")}</strong> {_tLocal.quiz.explanation}
                      </p>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={ye}
                    disabled={x === null}
                    className={`mt-4 px-5 py-2.5 rounded-xl font-semibold text-xs transition-all ${x === null ? 'opacity-40 cursor-not-allowed bg-gray-700 text-gray-400' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-md'}`}
                  >
                    {t('Javobni tekshirish')}
                  </button>
                )}
              </div>
              {_tLocal.challenge && (
                <div
                  className={`mt-6 p-6 rounded-2xl border ${l ? 'bg-indigo-950/20 border-indigo-500/30' : 'bg-indigo-50 border-indigo-200'}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2 text-indigo-400">
                      <Wrench size={18} />
                      <span className="font-bold text-sm">{t('Amaliy 3D Sinov')}</span>
                    </div>
                    <button
                      onClick={ue}
                      className="text-xs text-gray-400 hover:text-white flex items-center gap-1"
                    >
                      <RotateCcw size={12} />
                      {' ' + t('Qayta boshlash')}
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm font-medium mb-4">{_tLocal.challenge.instruction}</p>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-6 h-56 rounded-2xl bg-gradient-to-b from-gray-950 to-gray-900 border border-gray-800 overflow-hidden">
                      <CubeRenderer
                        cubeState={f}
                        onMove={V}
                        interactive={true}
                        enableLayerDrag={true}
                        swapWhiteYellow={_tLocal.id >= 8}
                      />
                    </div>
                    <div className="md:col-span-6 space-y-3">
                      <div className="grid grid-cols-4 gap-1.5">
                        {Ie.map((s) => (
                          <button
                            key={s}
                            onClick={() => V(s)}
                            className="py-2 rounded-lg font-mono font-bold text-xs bg-gray-800 hover:bg-indigo-600 text-white transition-colors"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                      <div className="text-xs text-gray-400 font-mono">
                        {t('Harakatlar:') + ' '}
                        {N.join(' ') || '—'}
                      </div>
                      <button
                        onClick={pe}
                        className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow transition-colors"
                      >
                        {t('Sinovni tekshirish (Xatoni aniqlash)')}
                      </button>
                      {O && (
                        <div
                          className={`p-3 rounded-xl text-xs font-semibold border ${O.ok ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300' : 'bg-rose-500/15 border-rose-500/40 text-rose-300'}`}
                        >
                          {O.msg}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between pt-6 border-t border-gray-800/40 mt-6">
                <button
                  onClick={je}
                  disabled={g === 1}
                  className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all ${g === 1 ? 'opacity-40 cursor-not-allowed' : l ? 'bg-gray-800 hover:bg-gray-700' : 'bg-gray-100 hover:bg-gray-200'}`}
                >
                  <ChevronLeft size={16} />
                  {' ' + t('Oldingi dars')}
                </button>
                <button
                  onClick={fe}
                  disabled={g === LESSONS.length}
                  className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-all shadow-md ${g === LESSONS.length ? 'opacity-40 cursor-not-allowed' : ''}`}
                >
                  {t('Keyingi dars') + ' '}
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export { AcademyPage as default };
