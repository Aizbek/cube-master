// Interface language: Uzbek (the source text), Russian and English.
// Every visible string is written in Uzbek and passed through t(); the Russian and English
// dictionaries are keyed by that Uzbek text. A missing entry falls back to Uzbek.
// Switching language stores the choice and reloads, so data modules re-read their text too.

export const LANGS = [
  { code: 'uz', short: 'UZ', label: 'Oʻzbekcha' },
  { code: 'ru', short: 'RU', label: 'Русский' },
  { code: 'en', short: 'EN', label: 'English' },
];
const KEY = 'cube-master-lang';

function readLang() {
  try {
    const saved = localStorage.getItem(KEY);
    if (LANGS.some((l) => l.code === saved)) return saved;
  } catch {}
  return 'uz';
}

export const lang = readLang();
const dictionaries = { ru: () => import('./ru.json'), en: () => import('./en.json') };
const DICT = lang === 'uz' ? {} : (await dictionaries[lang]()).default;
if (typeof document !== 'undefined') document.documentElement.lang = lang;

// t('Salom {0}', name): translate, then fill {0}, {1}, ... with the arguments.
export function t(text, ...args) {
  if (text == null) return text;
  let out = DICT[text] ?? text;
  for (let i = 0; i < args.length; i++) out = out.split(`{${i}}`).join(String(args[i]));
  return out;
}

export function setLanguage(code) {
  try {
    localStorage.setItem(KEY, code);
  } catch {}
  window.location.reload();
}
