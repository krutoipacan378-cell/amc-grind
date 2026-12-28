import type { BlockId } from '../content/syllabus.ts';
import type { Letter } from '../content/types.ts';
import { INTERVALS, addDays, applyAttempt, dayOf, type MockRun, type State } from './store.ts';

export const MOCK_MS = 75 * 60_000;
const FORTNIGHT = 14 * 864e5;

/** Часы идут по настоящему времени: закрытая вкладка их не останавливает. */
export const deadline = (r: MockRun) => r.start + MOCK_MS;
export const isOver = (r: MockRun, now: number) => r.end !== undefined || now >= deadline(r);
export const endOf = (r: MockRun) => r.end ?? deadline(r);
export const activeRun = (s: State, now: number) => s.mocks.find((r) => !isOver(r, now));
/** Законченные, новые сверху. Вариант без единого ответа попыткой не считается. */
export const finishedRuns = (s: State, now: number) =>
  s.mocks.filter((r) => isOver(r, now) && Object.keys(r.answers).length > 0).sort((a, b) => b.start - a.start);

export function tally(r: MockRun) {
  const xs = Object.values(r.answers);
  const ok = xs.filter((a) => a.ok).length;
  const bad = xs.length - ok;
  const skip = r.ids.length - xs.length;
  return { ok, bad, skip, score: 6 * ok + 1.5 * skip };
}

/** Сколько ещё верных ответов хватило бы до порога: сначала вместо ошибок (+6), потом вместо пропусков (+4,5). */
export function moreNeeded(r: MockRun, cutoff: number): number {
  const { bad, score } = tally(r);
  let gap = cutoff - score;
  let n = 0;
  while (gap > 0) gap -= n++ < bad ? 6 : 4.5;
  return n;
}

/** Следующая задача без ответа по кругу после i, иначе -1. */
export function nextOpen(r: MockRun, i: number): number {
  for (let k = 1; k <= r.ids.length; k++) {
    const j = (i + k) % r.ids.length;
    if (!r.answers[r.ids[j]!]) return j;
  }
  return -1;
}

const edit = (s: State, start: number, fn: (r: MockRun) => MockRun): State => ({ ...s, mocks: s.mocks.map((r) => (r.start === start ? fn(r) : r)) });

/** Ответ окончательный. После звонка и повторно не принимается. */
export function answerMock(s: State, start: number, p: { id: string; level: number; answer: Letter }, k: Letter, now: number): State {
  const run = s.mocks.find((r) => r.start === start);
  if (!run || isOver(run, now) || !run.ids.includes(p.id) || run.answers[p.id]) return s;
  const ok = k === p.answer;
  const next = edit(s, start, (r) => ({ ...r, answers: { ...r.answers, [p.id]: { k, ok } } }));
  const s2 = applyAttempt(next, { p: p.id, level: p.level, t: now, clean: ok, solved: ok, ms: run.spent[p.id] ?? 0, mode: 'mock', ...(ok ? {} : { wrong: k }) });
  // Ошибка на экзамене идёт в повторение, даже если эту задачу сегодня уже решали
  return ok ? s2 : { ...s2, reviews: { ...s2.reviews, [p.id]: { step: 0, due: addDays(dayOf(now), INTERVALS[0]!) } } };
}

export const spendMock = (s: State, start: number, id: string, ms: number): State =>
  edit(s, start, (r) => ({ ...r, spent: { ...r.spent, [id]: (r.spent[id] ?? 0) + Math.round(ms) } }));

/** Сдать бланк. Пустой бланк просто выбрасывается. */
export function endMock(s: State, start: number, now: number): State {
  const run = s.mocks.find((r) => r.start === start);
  if (!run || isOver(run, now)) return s;
  if (!Object.keys(run.answers).length) return { ...s, mocks: s.mocks.filter((r) => r !== run) };
  return edit(s, start, (r) => ({ ...r, end: now }));
}

export interface PoolItem {
  id: string;
  level: number;
  topic: string;
  block: BlockId;
}

/**
 * Сборный вариант из задач по темам. pattern задаёт, из какого блока задача на каждом месте.
 * Ближе по номеру лучше; недавно решённые и повтор темы отодвигаются.
 */
export function pickMix(pool: PoolItem[], pattern: BlockId[], seen: (id: string) => number | undefined, now: number, rnd: () => number): string[] {
  const chosen: PoolItem[] = [];
  pattern.forEach((block, i) => {
    let best: PoolItem | undefined;
    let low = Infinity;
    for (const p of pool) {
      if (p.block !== block || chosen.includes(p)) continue;
      const t = seen(p.id);
      const cost =
        Math.abs(p.level - i - 1) + 2 * rnd() + 4 * chosen.filter((c) => c.topic === p.topic).length + (t !== undefined && now - t < FORTNIGHT ? 8 : 0);
      if (cost < low) [best, low] = [p, cost];
    }
    if (!best) throw new Error(`Сборный вариант: не хватает задач блока ${block}`);
    chosen.push(best);
  });
  return chosen.sort((a, b) => a.level - b.level).map((p) => p.id);
}
