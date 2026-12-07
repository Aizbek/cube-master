import { BookOpen, FlaskConical, Grid3x3, Star, Trophy, User } from 'lucide-react';
import { useCubeStore } from '@/store/cubeStore';
import { LESSONS } from '@/data/lessons';
import { PATTERNS } from '@/data/patterns';
import { ALGORITHMS } from '@/data/algorithms';
import { t } from '@/i18n';
function ProfilePage() {
  var x, c, m, g;
  const { darkMode: _tLocal, profile: s, bestTime: n, timeHistory: $ } = useCubeStore(),
    d = ((x = s == null ? undefined : s.lessonsCompleted) == null ? undefined : x.length) || 0,
    b = ((c = s == null ? undefined : s.patternsLearned) == null ? undefined : c.length) || 0,
    o = ((m = s == null ? undefined : s.patternsCreated) == null ? undefined : m.length) || 0,
    p = ((g = s == null ? undefined : s.favoriteAlgorithms) == null ? undefined : g.length) || 0,
    l = Math.round((d / LESSONS.length) * 100),
    j = (a) => {
      if (!a && a !== 0) return '—';
      const r = Math.floor(a / 6e4),
        i = Math.floor((a % 6e4) / 1e3),
        y = Math.floor((a % 1e3) / 10);
      return `${String(r).padStart(2, '0')}:${String(i).padStart(2, '0')}.${String(y).padStart(2, '0')}`;
    };
  return (
    <div
      className={`min-h-[calc(100vh-4rem)] p-4 sm:p-6 transition-colors ${_tLocal ? 'bg-gray-950 text-white' : 'bg-slate-50 text-gray-900'}`}
    >
      <div className="max-w-6xl mx-auto space-y-6">
        <div
          className={`p-6 sm:p-8 rounded-3xl border shadow-xl flex flex-col sm:flex-row items-center sm:items-start gap-6 ${_tLocal ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
        >
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-emerald-500 p-1 flex items-center justify-center shadow-lg">
            <div className="w-full h-full bg-gray-950 rounded-[14px] flex items-center justify-center">
              <User size={36} className="text-blue-400" />
            </div>
          </div>
          <div className="text-center sm:text-left flex-1">
            <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent">
              {t('Rubik Kubigi Ustasi')}
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              {t("Shaxsiy o'rganish statistikasi, yechish ko'rsatkichlari va yaratilgan naqshlar portfeli")}
            </p>
            <div className="flex flex-wrap gap-2 mt-4 justify-center sm:justify-start">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                {t('Daraja:') + ' '}
                {l === 100 ? t('Buyuk usta') : l > 50 ? t('Tajribali') : t('Boshlovchi')}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {t('Akademiya:') + ' '}
                {l}%
              </span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div
            className={`p-5 rounded-2xl border ${_tLocal ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
          >
            <div className="flex items-center gap-2 mb-2 text-blue-400">
              <BookOpen size={18} />
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400">{t('Darslar')}</span>
            </div>
            <div className="text-2xl font-black font-mono">
              {d}
              {' / 12'}
            </div>
            <span className="text-xs text-gray-400 mt-1 block">{t("O'zlashtirilgan")}</span>
          </div>
          <div
            className={`p-5 rounded-2xl border ${_tLocal ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
          >
            <div className="flex items-center gap-2 mb-2 text-indigo-400">
              <Grid3x3 size={18} />
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                {t('Naqshlar')}
              </span>
            </div>
            <div className="text-2xl font-black font-mono">
              {b}
              {' / '}
              {PATTERNS.length}
            </div>
            <span className="text-xs text-gray-400 mt-1 block">{t("O'rganilgan")}</span>
          </div>
          <div
            className={`p-5 rounded-2xl border ${_tLocal ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
          >
            <div className="flex items-center gap-2 mb-2 text-amber-400">
              <Trophy size={18} />
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                {t('Eng yaxshi vaqt')}
              </span>
            </div>
            <div className="text-2xl font-black font-mono text-amber-400">{n ? j(n) : '—'}</div>
            <span className="text-xs text-gray-400 mt-1 block">{t('Shaxsiy rekord')}</span>
          </div>
          <div
            className={`p-5 rounded-2xl border ${_tLocal ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
          >
            <div className="flex items-center gap-2 mb-2 text-emerald-400">
              <FlaskConical size={18} />
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                {t('Mualliflik')}
              </span>
            </div>
            <div className="text-2xl font-black font-mono">{o}</div>
            <span className="text-xs text-gray-400 mt-1 block">{t('Yaratilgan naqshlar')}</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            className={`p-6 rounded-3xl border shadow-sm ${_tLocal ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
          >
            <div className="flex items-center gap-2 mb-4">
              <Star size={18} className="text-amber-400" />
              <h3 className="font-bold text-base">{t('Sevimli Algoritmlar')}</h3>
            </div>
            {p === 0 ? (
              <p className="text-xs text-gray-500 italic py-6 text-center">
                {t(
                  "Hozircha sevimli algoritm belgilanmagan. Algoritmlar bo'limida yulduzcha tugmasini bosing!",
                )}
              </p>
            ) : (
              <div className="space-y-2">
                {s.favoriteAlgorithms.map((a) => {
                  const r = ALGORITHMS.find((i) => i.id === a);
                  return r ? (
                    <div
                      key={a}
                      className="p-3 rounded-xl bg-black/20 border border-gray-800 flex items-center justify-between gap-2"
                    >
                      <div>
                        <span className="font-bold text-xs block">{r.nameUz}</span>
                        <span className="font-mono text-blue-400 text-xs">{r.algorithm}</span>
                      </div>
                    </div>
                  ) : null;
                })}
              </div>
            )}
          </div>
          <div
            className={`p-6 rounded-3xl border shadow-sm ${_tLocal ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
          >
            <div className="flex items-center gap-2 mb-4">
              <FlaskConical size={18} className="text-emerald-400" />
              <h3 className="font-bold text-base">{t('Shaxsiy Yaratilgan Naqshlar')}</h3>
            </div>
            {o === 0 ? (
              <p className="text-xs text-gray-500 italic py-6 text-center">
                {t(
                  "Hozircha shaxsiy naqshlar mavjud emas. Naqshlar Laboratoriyasi bo'limida yangi naqsh yarating!",
                )}
              </p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {s.patternsCreated.map((a) => (
                  <div key={a.id} className="p-3 rounded-xl bg-black/20 border border-gray-800">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs">{a.nameUz}</span>
                      <span className="text-[10px] text-gray-400">{a.createdAt}</span>
                    </div>
                    <span className="font-mono text-xs text-emerald-400 block truncate">{a.algorithm}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
export { ProfilePage as default };
