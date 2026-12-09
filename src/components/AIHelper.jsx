// The AI helper window (from the prototype's "AI Yordamchi"): quick questions and a text box; it answers
// about the practice cube on the 3D Kubik page and can make the suggested move there.
import React from 'react';
import { useLocation } from 'react-router-dom';
import { Bot, Send, X } from 'lucide-react';
import { useCubeStore } from '@/store/cubeStore';
import { reply } from '@/lib/aiCoach';
import { t } from '@/i18n';

const QUICK = [
  'Qaysi bosqichdaman?',
  'Keyingi harakat qaysi?',
  'Xatom nimada?',
  'Harakat belgilari nima?',
  'Qaysi algoritm kerak?',
];

export default function AIHelper() {
  const { aiOpen, setAiOpen, darkMode } = useCubeStore();
  const location = useLocation();
  const onCubePage = location.pathname === '/';
  const [messages, setMessages] = React.useState(() => [
    {
      role: 'ai',
      text: t(
        'Assalomu alaykum! Men CUBE MASTER yordamchisiman. 3D Kubik sahifasidagi kubik holati boʻyicha keyingi harakat, xatolar va belgilar haqida soʻrashingiz mumkin.',
      ),
    },
  ]);
  const [input, setInput] = React.useState('');
  const endRef = React.useRef(null);
  const inputRef = React.useRef(null);
  const cube = useCubeStore((s) => s.cubeState);
  const planRef = React.useRef(null);
  const answer = (q) => {
    const s = useCubeStore.getState();
    const a = reply(q, { cube: s.cubeState, bottom: s.bottomColor, history: s.moveHistory, plan: planRef.current });
    if (a.plan) planRef.current = a.plan;
    return a;
  };
  const history = useCubeStore((s) => s.moveHistory);

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages, aiOpen]);
  React.useEffect(() => {
    if (!aiOpen) return;
    inputRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && setAiOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [aiOpen]);

  if (!aiOpen) return null;

  const ask = (text) => {
    const q = text.trim();
    if (!q) return;
    const a = answer(q);
    setMessages((m) => [...m, { role: 'user', text: q }, { role: 'ai', ...a }]);
    setInput('');
  };

  // Make the suggested move on the practice cube, then say what comes next.
  const doMove = (move) => {
    const s = useCubeStore.getState();
    s.applyMove(move);
    const a = answer('keyingi');
    setMessages((m) => [...m, { role: 'ai', ...a, text: t('Bajarildi: {0}.', move) + '\n' + a.text }]);
  };

  const panel = darkMode ? 'bg-gray-900 border-gray-700 text-gray-100' : 'bg-white border-gray-300 text-gray-900';
  const bubbleAi = darkMode ? 'bg-gray-800 border-gray-700 text-gray-100' : 'bg-gray-100 border-gray-200 text-gray-800';

  return (
    <div
      role="dialog"
      aria-label={t('AI kubik murabbiyi')}
      className={`ai-helper fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[400px] max-h-[78vh] flex flex-col border shadow-2xl ${panel}`}
    >
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-gray-700/40">
        <div className="flex items-center gap-2">
          <Bot size={18} aria-hidden="true" />
          <div>
            <h2 className="text-sm font-bold">{t('AI kubik murabbiyi')}</h2>
            <p className="text-xs text-gray-400">
              {cube.isSolved() ? t('Kubik yigʻilgan') : t('{0} ta harakat qilingan', history.length)}
            </p>
          </div>
        </div>
        <button
          onClick={() => setAiOpen(false)}
          aria-label={t('Yopish')}
          title={t('Yopish')}
          className="p-1.5 rounded-lg text-gray-400 hover:text-current"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 min-h-[220px]" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[88%] px-3 py-2 border text-sm whitespace-pre-line leading-relaxed ${m.role === 'user' ? 'bg-blue-600 text-white border-blue-600' : bubbleAi}`}
            >
              {m.text}
              {m.role === 'ai' && m.move && i === messages.length - 1 && (
                <div className="mt-2">
                  {onCubePage ? (
                    <button
                      onClick={() => doMove(m.move)}
                      className="px-3 py-1 text-xs font-bold bg-blue-600 text-white hover:bg-blue-500"
                    >
                      {t('Shu harakatni bajarish ({0})', m.move)}
                    </button>
                  ) : (
                    <span className="text-xs text-gray-400">{t('Harakatni bajarish uchun 3D Kubik sahifasiga oʻting.')}</span>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <div className="p-2.5 border-t border-gray-700/40 space-y-2">
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {QUICK.map((q) => (
            <button
              key={q}
              onClick={() => ask(t(q))}
              className="shrink-0 px-2.5 py-1 text-xs font-semibold border border-gray-700/40 hover:border-current"
            >
              {t(q)}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="flex gap-2"
        >
          <label htmlFor="ai-input" className="sr-only">
            {t('Savolingiz')}
          </label>
          <input
            id="ai-input"
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('Savolingizni yozing...')}
            className={`flex-1 px-3 py-2 text-sm border ${darkMode ? 'bg-gray-950 border-gray-700' : 'bg-white border-gray-300'}`}
          />
          <button
            type="submit"
            aria-label={t('Yuborish')}
            title={t('Yuborish')}
            className="px-3 py-2 bg-blue-600 text-white hover:bg-blue-500"
          >
            <Send size={16} aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
