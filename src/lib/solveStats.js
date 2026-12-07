// Timer statistics, following the WCA rules cubers expect.
// A solve: { id, ms, penalty: null | '+2' | 'DNF', scramble: string[], date: number }.
// Effective time: ms, ms + 2000 for +2, Infinity for DNF.
export const solveTime = (s) => (s.penalty === 'DNF' ? Infinity : s.ms + (s.penalty === '+2' ? 2000 : 0));

// Format milliseconds as mm:ss.cc; Infinity is a DNF.
export function formatTime(ms) {
  if (ms === Infinity) return 'DNF';
  if (ms == null || Number.isNaN(ms)) return '00:00.00';
  const min = Math.floor(ms / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  const cs = Math.floor((ms % 1000) / 10);
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

// How a single solve reads: "00:12.34", "00:14.34+" for +2, "DNF".
export function formatSolve(s) {
  if (s.penalty === 'DNF') return 'DNF';
  return formatTime(solveTime(s)) + (s.penalty === '+2' ? '+' : '');
}

// Average of n (Ao5, Ao12): the most recent n solves, best and worst dropped, mean of the rest.
// Two or more DNFs make the average a DNF. Returns null while there are fewer than n solves.
export function averageOf(solves, n) {
  if (solves.length < n) return null;
  const times = solves
    .slice(0, n)
    .map(solveTime)
    .sort((a, b) => a - b);
  const trimmed = times.slice(1, -1);
  if (trimmed.some((t) => t === Infinity)) return Infinity;
  return Math.round(trimmed.reduce((a, b) => a + b, 0) / trimmed.length);
}

// Mean of every finished (non-DNF) solve.
export function meanOf(solves) {
  const times = solves.map(solveTime).filter(Number.isFinite);
  if (!times.length) return null;
  return Math.round(times.reduce((a, b) => a + b, 0) / times.length);
}

export function bestSingle(solves) {
  const times = solves.map(solveTime).filter(Number.isFinite);
  return times.length ? Math.min(...times) : null;
}

// WCA inspection: 15 s to look; over 15 s is +2, over 17 s is DNF.
export const INSPECTION_MS = 15000;
export function inspectionPenalty(elapsedMs) {
  if (elapsedMs > INSPECTION_MS + 2000) return 'DNF';
  if (elapsedMs > INSPECTION_MS) return '+2';
  return null;
}

// CSV of all solves, oldest first.
export function solvesToCsv(solves, header) {
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = [...solves]
    .reverse()
    .map((s, i) => [
      i + 1,
      (s.ms / 1000).toFixed(2),
      s.penalty ?? '',
      s.penalty === 'DNF' ? 'DNF' : (solveTime(s) / 1000).toFixed(2),
      (s.scramble ?? []).join(' '),
      new Date(s.date).toISOString(),
    ]);
  return [header, ...rows].map((r) => r.map(esc).join(',')).join('\r\n');
}
