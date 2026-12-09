import React from 'react';
import { BookmarkPlus, Check, Copy, RotateCcw, Save, Sparkles, Undo2 } from 'lucide-react';
import { useCubeStore } from '@/store/cubeStore';
import { CubeModel, invertSequence } from '@/lib/cube';
import { PATTERNS } from '@/data/patterns';
import BottomColorPicker, { reorientCube, useTurnOverOnBottomChange } from '@/components/BottomColorPicker';
import { reorientMove } from '@/lib/orientation';
import CubeRenderer from '@/components/CubeRenderer';
import { t } from '@/i18n';
const I = [
  'R',
  'L',
  'U',
  'D',
  'F',
  'B',
  "R'",
  "L'",
  "U'",
  "D'",
  "F'",
  "B'",
  'R2',
  'L2',
  'U2',
  'D2',
  'F2',
  'B2',
];
function PatternLabPage() {
  var f;
  const { darkMode: r, saveCustomPattern: w, profile: l } = useCubeStore(),
    [m, d] = React.useState(() => new CubeModel()),
    [_tLocal, c] = React.useState([]),
    [x, h] = React.useState(''),
    [b, p] = React.useState(''),
    [S, o] = React.useState(false),
    [u, y] = React.useState(false),
    v = (a) => {
      const s = m.clone();
      (s.applyMove(a), d(s), c((P) => [...P, a]), o(false));
    },
    q = () => {
      if (_tLocal.length === 0) return;
      const a = new CubeModel(),
        s = _tLocal.slice(0, -1);
      (a.applyMoves(s), d(a), c(s), o(false));
    },
    C = () => {
      (d(new CubeModel()), c([]), o(false));
    },
    z = m.getStateString(),
    g = PATTERNS.find((a) => {
      const s = new CubeModel();
      return (s.applyMoves(a.moves), s.getStateString() === z);
    }),
    M = (a) => {
      if ((a.preventDefault(), !x.trim() || _tLocal.length === 0)) return;
      const s = {
        id: `custom_${Date.now()}`,
        nameUz: x,
        nameEn: x,
        description: b || t('Foydalanuvchi tomonidan Naqshlar Laboratoriyasida yaratilgan shaxsiy naqsh.'),
        algorithm: _tLocal.join(' '),
        moves: [..._tLocal],
        moveCount: _tLocal.length,
        createdAt: new Date().toLocaleDateString(),
      };
      (w(s), o(true), h(''), p(''), setTimeout(() => o(false), 3e3));
    },
    D = () => {
      (navigator.clipboard.writeText(_tLocal.join(' ')), y(true), setTimeout(() => y(false), 2e3));
    },
    L = invertSequence(_tLocal).join(' ');
  // Changing the bottom colour turns this cube over, with the move list.
  useTurnOverOnBottomChange((from, to) => {
    d((cube) => reorientCube(cube, from, to));
    c((list) => list.map((mv) => reorientMove(mv, from, to)));
  });
  return (
    <div
      className={`min-h-[calc(100vh-4rem)] p-4 sm:p-6 transition-colors ${r ? 'bg-gray-950 text-white' : 'bg-slate-50 text-gray-900'}`}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent">
            {t('Naqshlar Laboratoriyasi')}
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            {t(
              "Kubikni erkin burang, o'z naqshlaringizni kashf qiling, algoritm tuzing va shaxsiy kolleksiyangizga saqlang",
            )}
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div
              className={`p-6 rounded-3xl border shadow-xl ${r ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
            >
              <div className="h-[380px] w-full rounded-2xl bg-gradient-to-b from-gray-950 to-gray-900 border border-gray-800 overflow-hidden relative mb-4">
                <CubeRenderer cubeState={m} onMove={v} interactive={true} enableLayerDrag={true} />
                {g && (
                  <div className="absolute top-3 left-3 right-3 p-3 rounded-xl bg-blue-600/90 backdrop-blur-md text-white flex items-center justify-between shadow-lg">
                    <div className="flex items-center gap-2">
                      <Sparkles size={18} className="text-yellow-300" />
                      <div>
                        <span className="text-xs font-bold block">{t('Tizim naqshni aniqladi!')}</span>
                        <span className="text-xs font-medium opacity-90">
                          {g.nameUz}
                          {' ('}
                          {g.nameEn})
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <BottomColorPicker className="mb-4 w-fit" />
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={q}
                    disabled={_tLocal.length === 0}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border ${_tLocal.length === 0 ? 'opacity-40 cursor-not-allowed' : r ? 'bg-gray-800 hover:bg-gray-700' : 'bg-gray-100 hover:bg-gray-200'}`}
                  >
                    <Undo2 size={14} />
                    {' ' + t('Bekor qilish')}
                  </button>
                  <button
                    onClick={C}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-red-500/30 text-red-400 hover:bg-red-500/10"
                  >
                    <RotateCcw size={14} />
                    {' ' + t('Tozalash')}
                  </button>
                </div>
                {_tLocal.length > 0 && (
                  <button
                    onClick={D}
                    className="flex items-center gap-1 text-xs text-blue-400 font-semibold hover:underline"
                  >
                    {u ? <Check size={14} /> : <Copy size={14} />}
                    <span>{u ? t('Nusxalandi!') : t('Algoritmni nusxalash')}</span>
                  </button>
                )}
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-gray-400 block mb-2">
                  {t('Harakatlar (bosing va naqsh yarating)')}
                </span>
                <div className="grid grid-cols-6 gap-2">
                  {I.map((a) => (
                    <button
                      key={a}
                      onClick={() => v(a)}
                      className="py-2.5 rounded-xl font-mono font-bold text-sm bg-gray-800 hover:bg-blue-600 text-white transition-all transform active:scale-95 shadow-sm"
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 space-y-4">
            <div
              className={`p-5 rounded-2xl border ${r ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
            >
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                {t('Harakatlar ketma-ketligi (')}
                {_tLocal.length}
                {t(' ta)')}
              </h3>
              <div className="p-3 rounded-xl bg-black/30 font-mono text-sm font-bold text-blue-400 min-h-[50px] break-words">
                {_tLocal.length === 0 ? (
                  <span className="text-xs text-gray-500 font-normal italic">
                    {t('Kubikni buring yoki tugmalarni bosing...')}
                  </span>
                ) : (
                  _tLocal.join(' ')
                )}
              </div>
              {_tLocal.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-800/40 text-xs">
                  <span className="text-gray-400 block mb-1">{t('Teskari algoritm (qaytarish uchun):')}</span>
                  <span className="font-mono text-emerald-400 font-semibold">{L}</span>
                </div>
              )}
            </div>
            <div
              className={`p-5 rounded-2xl border ${r ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
            >
              <h3 className="text-sm font-bold flex items-center gap-2 mb-3">
                <BookmarkPlus size={16} className="text-blue-400" />
                <span>{t('Shaxsiy Naqsh sifatida saqlash')}</span>
              </h3>
              <form onSubmit={M} className="space-y-3">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">{t('Naqsh nomi *')}</label>
                  <input
                    type="text"
                    required={true}
                    placeholder={t('Masalan: Mening Spiral Naqshim')}
                    value={x}
                    onChange={(a) => h(a.target.value)}
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${r ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">{t('Tavsif yoki eslatma')}</label>
                  <textarea
                    rows={2}
                    placeholder={t("Naqsh haqida qisqacha ma'lumot...")}
                    value={b}
                    onChange={(a) => p(a.target.value)}
                    className={`w-full px-3.5 py-2 rounded-xl text-sm border ${r ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={_tLocal.length === 0}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${_tLocal.length === 0 ? 'opacity-40 cursor-not-allowed bg-gray-700 text-gray-400' : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md'}`}
                >
                  <Save size={14} />
                  {' ' + t('Shaxsiy kolleksiyaga saqlash')}
                </button>
                {S && (
                  <p className="text-xs text-emerald-400 text-center font-semibold mt-2">
                    {t('✓ Naqsh muvaffaqiyatli saqlandi!')}
                  </p>
                )}
              </form>
            </div>
            {((f = l == null ? undefined : l.patternsCreated) == null ? undefined : f.length) > 0 && (
              <div
                className={`p-5 rounded-2xl border ${r ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
              >
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                  {t('Siz yaratgan naqshlar (')}
                  {l.patternsCreated.length}
                  {t(' ta)')}
                </h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {l.patternsCreated.map((a) => (
                    <div
                      key={a.id}
                      onClick={() => {
                        const s = new CubeModel();
                        (s.applyMoves(a.moves), d(s), c(a.moves));
                      }}
                      className="p-2.5 rounded-xl bg-black/20 hover:bg-blue-600/10 border border-gray-800 cursor-pointer transition-colors"
                    >
                      <span className="font-bold text-xs block">{a.nameUz}</span>
                      <span className="font-mono text-[11px] text-blue-400 truncate block">
                        {a.algorithm}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
export { PatternLabPage as default };
