import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Bot,
  Box,
  ChevronDown,
  FlaskConical,
  Grid3x3,
  Moon,
  Pause,
  Play,
  Sparkles,
  Sun,
  Timer,
  User,
} from 'lucide-react';
import { useCubeStore } from '@/store/cubeStore';
import { LANGS, lang, setLanguage, t } from '@/i18n';

export default function Navbar() {
  const location = useLocation();
  const { darkMode, toggleDarkMode, profile, reduceMotion, toggleReduceMotion, aiOpen, setAiOpen } = useCubeStore();
  const [moreOpen, setMoreOpen] = React.useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = React.useState(false);

  const mainLinks = [
    { path: '/', label: t('3D Kubik'), icon: Box },
    { path: '/patterns', label: t('Naqshlar'), icon: Grid3x3 },
    { path: '/profile', label: t('Profil'), icon: User },
  ];
  // The Academy and the Timer sit in the "More" menu, with the algorithms and the lab.
  const moreLinks = [
    { path: '/academy', label: t('Akademiya'), icon: BookOpen },
    { path: '/timer', label: t('Taymer'), icon: Timer },
    { path: '/algorithms', label: t('Algoritmlar & Trenajyor'), icon: Sparkles },
    { path: '/pattern-lab', label: t('Laboratoriya'), icon: FlaskConical },
  ];
  const lessonsDone = profile?.lessonsCompleted?.length || 0;
  const moreActive = moreLinks.some((l) => l.path === location.pathname);

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors ${darkMode ? 'bg-gray-900/90 border-gray-800 text-white' : 'bg-white/90 border-gray-200 text-gray-900'}`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6">
        <div className="flex items-center justify-between h-16 gap-2">
          <Link
            to="/"
            className="flex items-center gap-2.5 group shrink-0"
            aria-label={t('CUBE MASTER bosh sahifa')}
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-emerald-500 p-0.5 shadow-md group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-gray-950 rounded-[10px] flex items-center justify-center">
                <Box
                  className="text-blue-400 group-hover:rotate-12 transition-transform"
                  size={20}
                  aria-hidden="true"
                />
              </div>
            </div>
            <div>
              <span className="text-lg sm:text-xl font-black tracking-wider bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent">
                CUBE MASTER
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1.5" aria-label={t('Asosiy menyu')}>
            {mainLinks.map((link) => {
              const Icon = link.icon;
              const active = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${active ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-semibold' : darkMode ? 'text-gray-300 hover:text-white hover:bg-gray-800' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}`}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{link.label}</span>
                  {link.path === '/academy' && lessonsDone > 0 && (
                    <span
                      className="text-[10px] bg-emerald-500 text-white px-1.5 py-0.2 rounded-full font-bold"
                      aria-label={t('{0} / 12 dars tugatilgan', lessonsDone)}
                    >
                      {lessonsDone}/12
                    </span>
                  )}
                </Link>
              );
            })}
            <div className="relative">
              <button
                onClick={() => setMoreOpen(!moreOpen)}
                onBlur={() => setTimeout(() => setMoreOpen(false), 180)}
                aria-expanded={moreOpen}
                aria-haspopup="true"
                className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${moreActive ? 'bg-indigo-600 text-white shadow-md font-semibold' : darkMode ? 'text-gray-300 hover:text-white hover:bg-gray-800' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}`}
              >
                <span>{t('Qo‘shimcha')}</span>
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  className={`transition-transform ${moreOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {moreOpen && (
                <div
                  className={`absolute right-0 mt-2 w-56 rounded-2xl border shadow-2xl p-1.5 z-50 ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'}`}
                >
                  {moreLinks.map((link) => {
                    const Icon = link.icon;
                    const active = location.pathname === link.path;
                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        onClick={() => setMoreOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${active ? 'bg-blue-600 text-white' : darkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-700 hover:bg-gray-100'}`}
                      >
                        <Icon size={15} aria-hidden="true" />
                        <span>{link.label}</span>
                        {link.path === '/academy' && lessonsDone > 0 && (
                          <span
                            className="ml-auto text-[10px] bg-emerald-500 text-white px-1.5 rounded-full font-bold"
                            aria-label={t('{0} / 12 dars tugatilgan', lessonsDone)}
                          >
                            {lessonsDone}/12
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setAiOpen((v) => !v)}
              aria-pressed={aiOpen}
              aria-label={t('AI Yordamchi')}
              title={t('AI Yordamchi')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-500 transition-colors"
            >
              <Bot size={16} aria-hidden="true" />
              <span className="hidden sm:inline">{t('AI Yordamchi')}</span>
            </button>
            <label className="sr-only" htmlFor="lang-select">
              {t('Til')}
            </label>
            <select
              id="lang-select"
              value={lang}
              onChange={(e) => setLanguage(e.target.value)}
              className={`p-2 rounded-xl text-xs font-semibold cursor-pointer ${darkMode ? 'bg-gray-800 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              {LANGS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.short}
                </option>
              ))}
            </select>
            <button
              onClick={toggleReduceMotion}
              aria-pressed={reduceMotion}
              aria-label={t('Animatsiyani kamaytirish')}
              title={t('Animatsiyani kamaytirish')}
              className={`p-2 rounded-xl transition-colors ${darkMode ? 'bg-gray-800 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              {reduceMotion ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
            </button>
            <button
              onClick={toggleDarkMode}
              aria-label={darkMode ? t("Yorug' rejim") : t("Qorong'i rejim")}
              title={darkMode ? t("Yorug' rejim") : t("Qorong'i rejim")}
              className={`p-2 rounded-xl transition-colors ${darkMode ? 'bg-gray-800 text-yellow-400 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              {darkMode ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      <nav
        className="lg:hidden border-t border-gray-800/40 overflow-x-auto py-2 px-3 flex gap-1.5 no-scrollbar"
        aria-label={t('Asosiy menyu')}
      >
        {[...mainLinks, ...(mobileMoreOpen || moreActive ? moreLinks : [])].map((link) => {
          const Icon = link.icon;
          const active = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-medium transition-colors ${active ? 'bg-blue-600 text-white font-semibold' : darkMode ? 'text-gray-300 bg-gray-800/80' : 'text-gray-600 bg-gray-100'}`}
            >
              <Icon size={14} aria-hidden="true" />
              <span>{link.label}</span>
            </Link>
          );
        })}
        {!moreActive && (
          <button
            onClick={() => setMobileMoreOpen((v) => !v)}
            aria-expanded={mobileMoreOpen}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-medium transition-colors ${darkMode ? 'text-gray-300 bg-gray-800/80' : 'text-gray-600 bg-gray-100'}`}
          >
            <span>{t('Qo‘shimcha')}</span>
            <ChevronDown
              size={13}
              aria-hidden="true"
              className={`transition-transform ${mobileMoreOpen ? 'rotate-180' : ''}`}
            />
          </button>
        )}
      </nav>
    </header>
  );
}
