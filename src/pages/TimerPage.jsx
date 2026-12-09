import React from 'react';
import {
  Award,
  Box,
  CircleCheck,
  Download,
  Eye,
  Flame,
  RotateCcwClock,
  Shuffle,
  Timer,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useCubeStore } from '@/store/cubeStore';
import { CubeModel, generateScramble } from '@/lib/cube';
import BottomColorPicker, { reorientCube, useTurnOverOnBottomChange } from '@/components/BottomColorPicker';
import { reorientMove } from '@/lib/orientation';
import CubeRenderer from '@/components/CubeRenderer';
import {
  INSPECTION_MS,
  averageOf,
  bestSingle,
  formatSolve,
  formatTime,
  inspectionPenalty,
  meanOf,
  solveTime,
  solvesToCsv,
} from '@/lib/solveStats';
import { t } from '@/i18n';

const MOVE_BUTTONS = ['R', "R'", 'L', "L'", 'U', "U'", 'D', "D'", 'F', "F'", 'B', "B'"];

// Timer phases: idle -> (inspecting ->) running -> stopped. On the 3D cube a solve can also be paused
// (a tap, Space, leaving the tab or the page); it is kept in the store and resumes on the next move, even
// after a reload. A 3D solve is recorded only when the cube is solved.
export default function TimerPage() {
  const {
    darkMode,
    solves,
    inspectionEnabled,
    toggleInspection,
    startTimer,
    stopTimer,
    setPenalty,
    deleteSolve,
    clearSolves,
    setTimerSession,
  } = useCubeStore();
  const [mode, setMode] = React.useState('3d'); // '3d' | 'physical'
  const [scramble, setScramble] = React.useState(() => generateScramble(8));
  const [cube, setCube] = React.useState(() => new CubeModel());
  const [elapsed, setElapsed] = React.useState(0);
  const [phase, setPhase] = React.useState('idle');
  const [solvedOverlay, setSolvedOverlay] = React.useState(false);
  const [practice, setPractice] = React.useState('practice'); // 'practice' | 'competition'
  const [inspectionLeft, setInspectionLeft] = React.useState(INSPECTION_MS);
  const [lastPenalty, setLastPenalty] = React.useState(null);
  const tick = React.useRef(null);
  const startedAt = React.useRef(0);
  const inspectionStartedAt = React.useRef(0);
  const pendingPenalty = React.useRef(null);

  // Changing the bottom colour turns this cube over (and the scramble shown with it).
  useTurnOverOnBottomChange((from, to) => {
    setCube((c) => reorientCube(c, from, to));
    setScramble((s) => s.map((m) => reorientMove(m, from, to)));
  });

  // Restore an unfinished 3D solve, or set up the first scramble.
  const restoreSession = (session) => {
    clearInterval(tick.current);
    const c = new CubeModel();
    c.state = session.state.map((f) => [...f]);
    c.history = Array.isArray(session.history) ? [...session.history] : [];
    setScramble(session.scramble);
    setCube(c);
    setElapsed(session.elapsed || 0);
    pendingPenalty.current = session.penalty ?? null;
    setLastPenalty(null);
    setPhase(session.started ? 'paused' : 'idle');
    setSolvedOverlay(false);
    setInspectionLeft(INSPECTION_MS);
  };
  const validSession = (s) =>
    s && Array.isArray(s.scramble) && Array.isArray(s.state) && s.state.length === 6 && s.state.every((f) => Array.isArray(f) && f.length === 9);

  React.useEffect(() => {
    const saved = useCubeStore.getState().timerSession;
    if (validSession(saved)) {
      restoreSession(saved);
      return;
    }
    const c = new CubeModel();
    c.applyMoves(scramble);
    setCube(c);
    setSolvedOverlay(false);
  }, []);

  // The live state, for saving from event handlers and on leaving the page.
  const live = React.useRef({});
  live.current = { mode, phase, cube, scramble, elapsed };
  const liveElapsed = () =>
    live.current.phase === 'running' ? Date.now() - startedAt.current : live.current.elapsed;
  const saveSession = (phaseOverride) => {
    const { mode: m, cube: c, scramble: s } = live.current;
    const ph = phaseOverride ?? live.current.phase;
    if (m !== '3d' || !c) return;
    if (ph === 'stopped') return setTimerSession(null);
    setTimerSession({
      scramble: s,
      state: c.state,
      history: c.history,
      elapsed: ph === 'running' || ph === 'paused' ? liveElapsed() : 0,
      penalty: pendingPenalty.current,
      started: ph === 'running' || ph === 'paused',
    });
  };

  const pause = () => {
    clearInterval(tick.current);
    const ms = Date.now() - startedAt.current;
    setElapsed(ms);
    live.current.elapsed = ms;
    live.current.phase = 'paused';
    setPhase('paused');
    saveSession('paused');
  };
  const resume = () => {
    clearInterval(tick.current);
    startedAt.current = Date.now() - live.current.elapsed;
    setPhase('running');
    tick.current = setInterval(() => setElapsed(Date.now() - startedAt.current), 10);
  };

  // Save after every move and phase change; clear once solved.
  React.useEffect(() => {
    saveSession();
  }, [cube, phase, scramble, mode]);

  // Leaving the tab pauses a 3D solve; leaving the page (reload, close, another page here) saves it.
  React.useEffect(() => {
    const onHide = () => {
      if (live.current.mode === '3d' && live.current.phase === 'running') pause();
      else saveSession();
    };
    const onVisibility = () => document.visibilityState === 'hidden' && onHide();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onHide);
      if (live.current.mode === '3d' && live.current.phase === 'running') saveSession('paused');
      clearInterval(tick.current);
    };
  }, []);

  const newScramble = () => {
    clearInterval(tick.current);
    const s = generateScramble(mode === '3d' && practice === 'practice' ? 8 : 20);
    setScramble(s);
    const c = new CubeModel();
    c.applyMoves(s);
    setCube(c);
    setElapsed(0);
    setPhase('idle');
    setSolvedOverlay(false);
    setInspectionLeft(INSPECTION_MS);
    pendingPenalty.current = null;
  };

  const startInspection = () => {
    clearInterval(tick.current);
    inspectionStartedAt.current = Date.now();
    setInspectionLeft(INSPECTION_MS);
    setPhase('inspecting');
    tick.current = setInterval(
      () => setInspectionLeft(INSPECTION_MS - (Date.now() - inspectionStartedAt.current)),
      50,
    );
  };

  const startSolve = () => {
    clearInterval(tick.current);
    // Leaving inspection late costs +2 (over 15 s) or a DNF (over 17 s).
    pendingPenalty.current =
      phase === 'inspecting' ? inspectionPenalty(Date.now() - inspectionStartedAt.current) : null;
    startedAt.current = Date.now();
    setPhase('running');
    setSolvedOverlay(false);
    setLastPenalty(null);
    startTimer();
    tick.current = setInterval(() => setElapsed(Date.now() - startedAt.current), 10);
  };

  const stopSolve = () => {
    clearInterval(tick.current);
    const ms = Date.now() - startedAt.current;
    setElapsed(ms);
    setPhase('stopped');
    setLastPenalty(pendingPenalty.current);
    stopTimer({ ms, penalty: pendingPenalty.current, scramble });
  };

  // Space or a tap: idle/stopped -> inspection (if on) or solve; inspecting -> solve; running -> stop.
  // On the 3D cube only solving it stops the timer: a tap pauses and resumes.
  const press = () => {
    if (mode === '3d' && phase === 'running') pause();
    else if (phase === 'paused') resume();
    else if (phase === 'running') stopSolve();
    else if (phase === 'inspecting') startSolve();
    else if (inspectionEnabled) startInspection();
    else startSolve();
  };

  const turn = (move) => {
    if (solvedOverlay) return;
    if (phase === 'paused') resume();
    else if (phase === 'idle' || phase === 'stopped' || phase === 'inspecting') startSolve();
    const next = cube.clone();
    next.applyMove(move);
    setCube(next);
    if (next.isSolved()) {
      setSolvedOverlay(true);
      stopSolve();
    }
  };

  React.useEffect(() => {
    const onKey = (e) => {
      if (
        e.code === 'Space' &&
        e.target.tagName !== 'INPUT' &&
        e.target.tagName !== 'TEXTAREA' &&
        e.target.tagName !== 'BUTTON'
      ) {
        e.preventDefault();
        press();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, inspectionEnabled, mode]);

  const exportCsv = () => {
    const csv = solvesToCsv(solves, [
      '#',
      t('Vaqt (s)'),
      t('Jarima'),
      t('Natija (s)'),
      t('Aralashtirish'),
      t('Sana'),
    ]);
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `cube-master-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const best = bestSingle(solves);
  const ao5 = averageOf(solves, 5);
  const ao12 = averageOf(solves, 12);
  const mean = meanOf(solves);
  const card = darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200';
  const inspectingSecs = Math.ceil(inspectionLeft / 1000);
  const inspectionLabel = inspectionLeft > 0 ? String(inspectingSecs) : inspectionLeft > -2000 ? '+2' : 'DNF';

  const display =
    phase === 'inspecting'
      ? inspectionLabel
      : formatTime(elapsed) + (phase === 'stopped' && lastPenalty === '+2' ? '+' : '');
  const statusText =
    phase === 'paused'
      ? t('Pauza: davom etish uchun harakat qiling yoki bosing')
      : phase === 'running'
      ? mode === '3d'
        ? t('Yechish davom etmoqda… (pauza uchun bosing)')
        : t('Yechish davom etmoqda…')
      : phase === 'inspecting'
        ? t('Koʻzdan kechirish: tayyor boʻlganda bosing')
        : mode === '3d'
          ? t('Birinchi harakatda boshlanadi')
          : inspectionEnabled
            ? t('Bosing: 15 soniyalik koʻzdan kechirish boshlanadi')
            : t('Boshlash uchun bosing');

  const timerPanel = (big) => (
    <button
      type="button"
      onClick={press}
      aria-live="off"
      aria-label={t('Taymer: {0}. Boshlash yoki toʻxtatish uchun bosing (Probel).', display)}
      className={`w-full cursor-pointer rounded-3xl border text-center transition-all select-none flex flex-col items-center justify-center ${big ? 'p-10 sm:p-16 shadow-2xl duration-300' : 'p-8 shadow-xl flex-1'} ${phase === 'running' ? 'bg-emerald-950/20 border-emerald-500/50' : phase === 'inspecting' ? 'bg-amber-950/20 border-amber-500/50' : darkMode ? 'bg-gray-900 border-gray-800 hover:border-gray-700' : 'bg-white border-gray-200 hover:border-gray-300'}`}
    >
      <span className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">{statusText}</span>
      <span
        className={`font-mono font-black tracking-tight transition-colors ${big ? 'text-5xl sm:text-7xl lg:text-8xl' : 'text-4xl sm:text-5xl'} ${phase === 'running' ? 'text-emerald-400' : phase === 'inspecting' ? 'text-amber-400' : 'text-current'}`}
      >
        {display}
      </span>
      {phase === 'stopped' && lastPenalty && (
        <span className="mt-2 text-xs font-bold text-amber-400">
          {lastPenalty === 'DNF'
            ? t('Koʻzdan kechirish 17 soniyadan oshdi: DNF')
            : t('Koʻzdan kechirish 15 soniyadan oshdi: +2')}
        </span>
      )}
      <span className="text-xs sm:text-sm text-gray-400 mt-4">
        {mode === '3d'
          ? t(
              '3D kubikni qoʻl bilan burang yoki tugmalardan foydalaning. Kubik toʻliq yechilganda taymer avtomatik toʻxtaydi!',
            )
          : t('Ekranga bosing yoki Probel (Space) tugmasidan foydalaning')}
      </span>
    </button>
  );

  const stats = [
    {
      icon: Trophy,
      tint: 'bg-amber-500/10 text-amber-400',
      label: t('Eng yaxshi vaqt (PB)'),
      value: best != null ? formatTime(best) : '—',
    },
    {
      icon: Flame,
      tint: 'bg-blue-500/10 text-blue-400',
      label: t("O'rtacha 5 ta (Ao5)"),
      value: ao5 != null ? formatTime(ao5) : '—',
    },
    {
      icon: Flame,
      tint: 'bg-blue-500/10 text-blue-400',
      label: t("O'rtacha 12 ta (Ao12)"),
      value: ao12 != null ? formatTime(ao12) : '—',
    },
    {
      icon: Award,
      tint: 'bg-emerald-500/10 text-emerald-400',
      label: t('Yechishlar soni'),
      value: t('{0} marta', solves.length),
      sub: mean != null ? t('Oʻrtacha: {0}', formatTime(mean)) : null,
    },
  ];

  return (
    <div
      className={`min-h-[calc(100vh-4rem)] p-4 sm:p-6 transition-colors ${darkMode ? 'bg-gray-950 text-white' : 'bg-slate-50 text-gray-900'}`}
    >
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent">
              {t('Yechish Rejimi va Taymer')}
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              {t(
                '3D kubikni yechib avtomatik natija qayd eting yoki qoʻldagi kubik uchun sekundomerdan foydalaning',
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="flex items-center gap-1 p-1 rounded-xl bg-gray-900/60 border border-gray-800"
              role="group"
              aria-label={t('Rejim')}
            >
              <button
                onClick={() => {
                  if (mode === '3d') return;
                  setMode('3d');
                  const saved = useCubeStore.getState().timerSession;
                  validSession(saved) ? restoreSession(saved) : newScramble();
                }}
                aria-pressed={mode === '3d'}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${mode === '3d' ? 'bg-emerald-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
              >
                <Box size={14} aria-hidden="true" /> {t('3D Kubikni Yechish')}
              </button>
              <button
                onClick={() => {
                  if (mode === 'physical') return;
                  // A 3D solve in progress is kept, paused, for when you come back.
                  if (phase === 'running') pause();
                  else saveSession();
                  clearInterval(tick.current);
                  setMode('physical');
                  setPhase('idle');
                  setElapsed(0);
                  setLastPenalty(null);
                  setSolvedOverlay(false);
                  pendingPenalty.current = null;
                }}
                aria-pressed={mode === 'physical'}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${mode === 'physical' ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
              >
                <Timer size={14} aria-hidden="true" /> {t('Faqat Taymer')}
              </button>
            </div>
            <div
              className="flex items-center gap-1 p-1 rounded-xl bg-gray-900/60 border border-gray-800"
              role="group"
              aria-label={t('Aralashtirish uzunligi')}
            >
              <button
                onClick={() => setPractice('practice')}
                aria-pressed={practice === 'practice'}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${practice === 'practice' ? 'bg-blue-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
              >
                {t('Mashq')}
              </button>
              <button
                onClick={() => setPractice('competition')}
                aria-pressed={practice === 'competition'}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${practice === 'competition' ? 'bg-indigo-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
              >
                {t('Musobaqa')}
              </button>
            </div>
            <button
              onClick={toggleInspection}
              aria-pressed={inspectionEnabled}
              title={t('15 soniyalik koʻzdan kechirish (WCA)')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${inspectionEnabled ? 'bg-blue-600 text-white border-blue-600' : 'bg-gray-900/60 border-gray-800 text-gray-400 hover:text-white'}`}
            >
              <Eye size={14} aria-hidden="true" /> {t('Koʻzdan kechirish 15 s')}
            </button>
          </div>
        </div>

        <div className={`p-4 sm:p-5 rounded-3xl border shadow-sm ${card}`}>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
              {t('Aralashtirish formulasi ({0} harakat)', scramble.length)}
            </span>
            <button
              onClick={newScramble}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
            >
              <Shuffle size={14} aria-hidden="true" /> {t('Yangi aralashtirish')}
            </button>
          </div>
          <div className="font-mono font-bold text-sm sm:text-base text-center py-1 text-indigo-400 select-all tracking-wide">
            {scramble.join(' ')}
          </div>
        </div>

        {mode === '3d' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className={`lg:col-span-7 rounded-3xl p-5 border shadow-xl flex flex-col ${card}`}>
              <div className="h-[360px] w-full rounded-2xl bg-gradient-to-b from-gray-950 to-gray-900 border border-gray-800 overflow-hidden relative">
                <CubeRenderer cubeState={cube} onMove={turn} interactive={true} enableLayerDrag={true} />
                {solvedOverlay && (
                  <div
                    className="absolute inset-0 bg-emerald-950/75 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6"
                    role="status"
                  >
                    <CircleCheck size={48} className="text-emerald-400 mb-2" aria-hidden="true" />
                    <h3 className="text-xl font-black text-white">{t('Tabriklaymiz! Kubik yechildi!')}</h3>
                    <p className="text-sm text-emerald-300 font-mono font-bold mt-1">
                      {t('Natija: {0}', display)}
                    </p>
                    <button
                      onClick={newScramble}
                      className="mt-4 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                    >
                      {t('Yana aralashtirish')}
                    </button>
                  </div>
                )}
              </div>
              <div className="mt-4 grid grid-cols-6 gap-1.5" role="group" aria-label={t('Harakat tugmalari')}>
                {MOVE_BUTTONS.map((m) => (
                  <button
                    key={m}
                    onClick={() => turn(m)}
                    aria-label={t('{0} harakati', m)}
                    className="py-2 rounded-xl font-mono font-bold text-xs bg-gray-800 hover:bg-blue-600 text-white transition-colors"
                  >
                    {m}
                  </button>
                ))}
              </div>
              <BottomColorPicker className="mt-4 self-start" />
            </div>
            <div className="lg:col-span-5 flex flex-col justify-between gap-4">{timerPanel(false)}</div>
          </div>
        ) : (
          timerPanel(true)
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className={`p-5 rounded-2xl border ${card}`}>
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${s.tint}`}>
                    <Icon size={20} aria-hidden="true" />
                  </div>
                  <div>
                    <span className="text-xs text-gray-400 font-semibold block">{s.label}</span>
                    <span className="text-lg font-bold font-mono">{s.value}</span>
                    {s.sub && <span className="text-[11px] text-gray-400 block">{s.sub}</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className={`p-6 rounded-3xl border shadow-sm ${card}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <RotateCcwClock size={18} className="text-blue-400" aria-hidden="true" />
              <h2 className="font-bold text-base">{t('Oxirgi Yechishlar Tarixi')}</h2>
            </div>
            {solves.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={exportCsv}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
                >
                  <Download size={14} aria-hidden="true" /> {t('CSV yuklab olish')}
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(t('Barcha natijalar oʻchirilsinmi? Buni qaytarib boʻlmaydi.')))
                      clearSolves();
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${darkMode ? 'border-gray-700 text-gray-300 hover:bg-gray-800' : 'border-gray-200 text-gray-600 hover:bg-gray-100'}`}
                >
                  <Trash2 size={14} aria-hidden="true" /> {t('Hammasini oʻchirish')}
                </button>
              </div>
            )}
          </div>
          {solves.length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-6">
              {t('Hozircha natijalar mavjud emas. Kubikni yechishni boshlang!')}
            </p>
          ) : (
            <ol className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {solves.slice(0, 100).map((s, i) => {
                const isBest = Number.isFinite(solveTime(s)) && solveTime(s) === best;
                const penaltyBtn = (p, label) => (
                  <button
                    onClick={() => setPenalty(s.id, s.penalty === p ? null : p)}
                    aria-pressed={s.penalty === p}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition-colors ${s.penalty === p ? 'bg-amber-500 text-white border-amber-500' : darkMode ? 'border-gray-700 text-gray-400 hover:text-white' : 'border-gray-300 text-gray-500 hover:text-gray-900'}`}
                  >
                    {label}
                  </button>
                );
                return (
                  <li
                    key={s.id}
                    className={`p-3 rounded-xl border text-xs ${isBest ? 'bg-amber-500/10 border-amber-500/30' : darkMode ? 'bg-gray-800/60 border-gray-700' : 'bg-slate-100 border-gray-200'}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] text-gray-400">#{solves.length - i}</span>
                      <span className={`font-mono font-bold text-sm ${isBest ? 'text-amber-400' : ''}`}>
                        {formatSolve(s)}
                      </span>
                    </div>
                    {s.scramble?.length > 0 && (
                      <p
                        className="font-mono text-[10px] text-gray-400 mt-1 truncate"
                        title={s.scramble.join(' ')}
                      >
                        {s.scramble.join(' ')}
                      </p>
                    )}
                    <div
                      className="flex items-center gap-1 mt-2"
                      role="group"
                      aria-label={t('{0}-yechish jarimasi', solves.length - i)}
                    >
                      {penaltyBtn('+2', '+2')}
                      {penaltyBtn('DNF', 'DNF')}
                      <button
                        onClick={() => deleteSolve(s.id)}
                        aria-label={t('{0}-yechishni oʻchirish', solves.length - i)}
                        title={t('Oʻchirish')}
                        className={`ml-auto p-1 rounded transition-colors ${darkMode ? 'text-gray-500 hover:text-white' : 'text-gray-400 hover:text-gray-900'}`}
                      >
                        <Trash2 size={12} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
