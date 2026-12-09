import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CubeModel, generateScramble } from '@/lib/cube';
import { solveTime } from '@/lib/solveStats';
import { BOTTOM_COLORS, DEFAULT_BOTTOM, reorientState, reorientMove } from '@/lib/orientation';

const emptyProfile = () => ({
  lessonsCompleted: [],
  patternsLearned: [],
  patternsCreated: [],
  favoriteAlgorithms: [],
  totalMoves: 0,
  practiceCount: 0,
});

// The best effective time over the solves, or null.
const bestOf = (solves) => {
  const times = solves.map(solveTime).filter(Number.isFinite);
  return times.length ? Math.min(...times) : null;
};

export const useCubeStore = create(
  persist(
    (set, get) => ({
      cubeState: new CubeModel(),
      isAnimating: false,
      animationSpeed: 300,
      moveHistory: [],
      redoStack: [],
      timerRunning: false,
      timerStart: null,
      timerElapsed: 0,
      bestTime: null,
      timeHistory: [],
      solves: [],
      inspectionEnabled: true,
      // An unfinished 3D timer solve (scramble, cube, time so far), kept across reloads until it is solved.
      timerSession: null,
      setTimerSession: (session) => set({ timerSession: session }),
      profile: emptyProfile(),
      darkMode: true,
      soundEnabled: true,
      reduceMotion: false,
      // The AI helper window (not saved between visits).
      aiOpen: false,
      setAiOpen: (v) => set((s) => ({ aiOpen: typeof v === 'function' ? v(s.aiOpen) : v })),
      // The colour drawn at the bottom of the cube (white by default; see lib/orientation.js).
      bottomColor: DEFAULT_BOTTOM,
      // The practice cube is turned over with it, so a scramble in progress keeps its position and undo.
      setBottomColor: (c) => {
        const { bottomColor: from, cubeState, moveHistory, redoStack } = get();
        if (!BOTTOM_COLORS.includes(c) || c === from) return;
        const mv = (list) => list.map((m) => reorientMove(m, from, c));
        const next = cubeState.clone();
        next.state = reorientState(cubeState.state, from, c);
        next.history = mv(next.history);
        next.redoStack = mv(next.redoStack);
        set({ bottomColor: c, cubeState: next, moveHistory: mv(moveHistory), redoStack: mv(redoStack) });
      },
      toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
      toggleReduceMotion: () => set((s) => ({ reduceMotion: !s.reduceMotion })),
      skillLevel: 'beginner',
      setSkillLevel: (level) => set({ skillLevel: level }),

      applyMove: (move) => {
        const { cubeState, moveHistory, isAnimating } = get();
        if (isAnimating) return;
        const next = cubeState.clone();
        next.applyMove(move);
        set({ cubeState: next, moveHistory: [...moveHistory, move], redoStack: [], isAnimating: false });
      },
      applyMoves: (moves) => {
        const { cubeState, moveHistory } = get();
        const next = cubeState.clone();
        next.applyMoves(moves);
        set({ cubeState: next, moveHistory: [...moveHistory, ...moves], redoStack: [] });
      },
      undo: () => {
        const { cubeState, moveHistory, redoStack } = get();
        if (moveHistory.length === 0) return;
        const next = cubeState.clone();
        const undone = next.undo();
        const history = [...moveHistory];
        history.pop();
        set({
          cubeState: next,
          moveHistory: history,
          redoStack: undone ? [...redoStack, undone] : redoStack,
        });
      },
      redo: () => {
        const { cubeState, moveHistory, redoStack } = get();
        if (redoStack.length === 0) return;
        const next = cubeState.clone();
        const redone = next.redo();
        if (!redone) return;
        const stack = [...redoStack];
        stack.pop();
        set({ cubeState: next, moveHistory: [...moveHistory, redone], redoStack: stack });
      },
      resetCube: () => set({ cubeState: new CubeModel(), moveHistory: [], redoStack: [] }),
      setCustomCubeState: (cube) => set({ cubeState: cube.clone(), moveHistory: [], redoStack: [] }),
      scrambleCube: () => {
        const moves = generateScramble(20);
        const cube = new CubeModel();
        cube.applyMoves(moves);
        set({ cubeState: cube, moveHistory: moves, redoStack: [] });
        return moves;
      },
      setAnimating: (v) => set({ isAnimating: v }),
      setAnimationSpeed: (v) => set({ animationSpeed: v }),

      startTimer: () => set({ timerRunning: true, timerStart: Date.now(), timerElapsed: 0 }),
      // Stops the running timer and records the solve. `extra` may carry the scramble and a penalty.
      stopTimer: (extra = {}) => {
        const { timerStart, solves } = get();
        const ms = extra.ms ?? Date.now() - timerStart;
        const solve = {
          id: Date.now(),
          ms,
          penalty: extra.penalty ?? null,
          scramble: extra.scramble ?? [],
          date: Date.now(),
        };
        const nextSolves = [solve, ...solves].slice(0, 500);
        set({
          timerRunning: false,
          timerElapsed: ms,
          solves: nextSolves,
          timeHistory: nextSolves.slice(0, 20).map(solveTime).filter(Number.isFinite),
          bestTime: bestOf(nextSolves),
        });
        return ms;
      },
      setPenalty: (id, penalty) => {
        const solves = get().solves.map((s) => (s.id === id ? { ...s, penalty } : s));
        set({
          solves,
          timeHistory: solves.slice(0, 20).map(solveTime).filter(Number.isFinite),
          bestTime: bestOf(solves),
        });
      },
      deleteSolve: (id) => {
        const solves = get().solves.filter((s) => s.id !== id);
        set({
          solves,
          timeHistory: solves.slice(0, 20).map(solveTime).filter(Number.isFinite),
          bestTime: bestOf(solves),
        });
      },
      clearSolves: () => set({ solves: [], timeHistory: [], bestTime: null }),
      toggleInspection: () => set((s) => ({ inspectionEnabled: !s.inspectionEnabled })),
      resetTimer: () => set({ timerRunning: false, timerStart: null, timerElapsed: 0 }),

      completeLesson: (id) => {
        const { profile } = get();
        if (!profile.lessonsCompleted.includes(id))
          set({ profile: { ...profile, lessonsCompleted: [...profile.lessonsCompleted, id] } });
      },
      learnPattern: (id) => {
        const { profile } = get();
        if (!profile.patternsLearned.includes(id))
          set({ profile: { ...profile, patternsLearned: [...profile.patternsLearned, id] } });
      },
      saveCustomPattern: (pattern) => {
        const { profile } = get();
        set({ profile: { ...profile, patternsCreated: [...profile.patternsCreated, pattern] } });
      },
      toggleFavoriteAlgorithm: (id) => {
        const { profile } = get();
        const favs = profile.favoriteAlgorithms;
        set({
          profile: {
            ...profile,
            favoriteAlgorithms: favs.includes(id) ? favs.filter((f) => f !== id) : [...favs, id],
          },
        });
      },
      toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),
    }),
    {
      name: 'cube-master-storage',
      // Version 1 added the bottom colour. Saves from before showed the cube with yellow at the bottom;
      // the saved cube is turned over to the new default (white at the bottom) so it keeps its position.
      version: 1,
      migrate: (persisted, version) => {
        const s = persisted ?? {};
        if (version < 1 && !s.bottomColor) {
          try {
            const m = s.savedCubeMatrix;
            if (Array.isArray(m) && m.length === 6 && m.every((f) => Array.isArray(f) && f.length === 9))
              s.savedCubeMatrix = reorientState(m, 'Y', DEFAULT_BOTTOM);
            const mv = (list) => (Array.isArray(list) ? list.map((x) => reorientMove(x, 'Y', DEFAULT_BOTTOM)) : list);
            s.moveHistory = mv(s.moveHistory);
            s.redoStack = mv(s.redoStack);
          } catch {}
          s.bottomColor = DEFAULT_BOTTOM;
        }
        return s;
      },
      partialize: (s) => ({
        darkMode: s.darkMode,
        soundEnabled: s.soundEnabled,
        reduceMotion: s.reduceMotion,
        bottomColor: s.bottomColor,
        skillLevel: s.skillLevel,
        profile: s.profile,
        bestTime: s.bestTime,
        timeHistory: s.timeHistory,
        solves: s.solves,
        inspectionEnabled: s.inspectionEnabled,
        timerSession: s.timerSession,
        animationSpeed: s.animationSpeed,
        savedCubeMatrix: s.cubeState?.state,
        moveHistory: s.moveHistory,
        redoStack: s.redoStack,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        try {
          const cube = new CubeModel();
          if (
            Array.isArray(state.savedCubeMatrix) &&
            state.savedCubeMatrix.length === 6 &&
            state.savedCubeMatrix.every((f) => Array.isArray(f) && f.length === 9)
          )
            cube.state = state.savedCubeMatrix.map((f) => [...f]);
          cube.history = Array.isArray(state.moveHistory) ? [...state.moveHistory] : [];
          cube.redoStack = Array.isArray(state.redoStack) ? [...state.redoStack] : [];
          state.cubeState = cube;
          if (!Array.isArray(state.moveHistory)) state.moveHistory = [];
          if (!Array.isArray(state.redoStack)) state.redoStack = [];
          if (!Array.isArray(state.timeHistory)) state.timeHistory = [];
          // Older saves kept only bare times: turn them into solves once.
          if (!Array.isArray(state.solves) || (state.solves.length === 0 && state.timeHistory.length > 0)) {
            const now = Date.now();
            state.solves = state.timeHistory
              .filter((ms) => typeof ms === 'number')
              .map((ms, i) => ({ id: now - i, ms, penalty: null, scramble: [], date: now - i }));
          }
          const p = state.profile ?? {};
          state.profile = {
            lessonsCompleted: Array.isArray(p.lessonsCompleted) ? p.lessonsCompleted : [],
            patternsLearned: Array.isArray(p.patternsLearned) ? p.patternsLearned : [],
            patternsCreated: Array.isArray(p.patternsCreated) ? p.patternsCreated : [],
            favoriteAlgorithms: Array.isArray(p.favoriteAlgorithms) ? p.favoriteAlgorithms : [],
            totalMoves: Number(p.totalMoves) || 0,
            practiceCount: Number(p.practiceCount) || 0,
          };
        } catch {
          state.cubeState = new CubeModel();
          state.moveHistory = [];
          state.redoStack = [];
        }
      },
    },
  ),
);
