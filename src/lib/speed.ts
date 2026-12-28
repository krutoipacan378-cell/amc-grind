import type { Letter } from '../content/types.ts';
import { FORTNIGHT, type PoolItem } from './mock.ts';
import { statusOf } from './stats.ts';
import { applyTimed, type SpeedRun, type State } from './store.ts';

export const SPEED_N = 10;
export const MIX_N = 7;

export const goalMs = (r: SpeedRun) => r.goal * 60_000;
export const isComplete = (r: SpeedRun) => r.ids.every((id) => r.answers[id]);
export const openSpeed = (s: State) => s.speeds.find((r) => !isComplete(r));
export const doneSpeeds = (s: State) => s.speeds.filter(isComplete).sort((a, b) => b.start - a.start);

export function speedStats(r: SpeedRun) {
  const ms = r.ids.map((id) => r.spent[id] ?? 0);
  const ok = r.ids.filter((id) => r.answers[id]?.ok).length;
  /** Верно и в темпе: ради этого режим и нужен. */
  const fast = r.ids.filter((id) => r.answers[id]?.ok && (r.spent[id] ?? 0) <= goalMs(r)).length;
  return { ok, fast, mean: ms.reduce((a, b) => a + b, 0) / ms.length, slowest: ms.indexOf(Math.max(...ms)) };
}

const edit = (s: State, start: number, fn: (r: SpeedRun) => SpeedRun): State => ({ ...s, speeds: s.speeds.map((r) => (r.start === start ? fn(r) : r)) });

/** Новый набор. Брошенный на середине убирается. */
export const startSpeed = (s: State, start: number, ids: string[], goal: number): State => ({
  ...s, speeds: [...s.speeds.filter(isComplete), { start, ids, goal, answers: {}, spent: {} }],
});

/** Время останавливается на ответе. */
export const spendSpeed = (s: State, start: number, id: string, ms: number): State =>
  edit(s, start, (r) => (r.answers[id] ? r : { ...r, spent: { ...r.spent, [id]: (r.spent[id] ?? 0) + Math.round(ms) } }));

/** k = null: «не знаю». */
export function answerSpeed(s: State, start: number, p: { id: string; level: number; answer: Letter }, k: Letter | null, now: number): State {
  const run = s.speeds.find((r) => r.start === start);
  if (!run || !run.ids.includes(p.id) || run.answers[p.id]) return s;
  const ok = k === p.answer;
  const next = edit(s, start, (r) => ({ ...r, answers: { ...r.answers, [p.id]: { k: k ?? '', ok } } }));
  return applyTimed(next, 'speed', p, k ?? '', ok, run.spent[p.id] ?? 0, now);
}

/** Темы, за которые ученик сам взялся: читал конспект или решал в практике. Задача из экзамена или набора тему не начинает. */
export const startedTopics = (s: State, pool: PoolItem[]): Set<string> => {
  const tried = new Set(s.attempts.filter((a) => a.mode === 'practice').map((a) => a.p));
  return new Set(pool.filter((p) => tried.has(p.id) || s.read[p.topic]?.notes || s.read[p.topic]?.tricks).map((p) => p.topic));
};

/** Жадный выбор: на каждом шаге самая подходящая задача, повтор темы и блока отодвигает. */
function choose(pool: PoolItem[], n: number, base: (p: PoolItem) => number, rnd: () => number): PoolItem[] {
  const left = pool.map((p) => ({ p, cost: base(p) + 3 * rnd() }));
  const out: PoolItem[] = [];
  while (out.length < n && left.length) {
    const cost = left.map(({ p, cost }) => cost + 5 * out.filter((c) => c.topic === p.topic).length + out.filter((c) => c.block === p.block).length);
    out.push(left.splice(cost.indexOf(Math.min(...cost)), 1)[0]!.p);
  }
  return out;
}

const lastTry = (s: State) => new Map(s.attempts.map((a) => [a.p, a.t]));

/** Десять задач #1–10: сначала из начатых тем, недавние в конце очереди. Идут по возрастанию номера. */
export function pickSpeed(s: State, pool: PoolItem[], now: number, rnd: () => number): string[] {
  const known = startedTopics(s, pool);
  const seen = lastTry(s);
  const cost = (p: PoolItem) => (known.has(p.topic) ? 0 : 6) + (now - (seen.get(p.id) ?? 0) < FORTNIGHT ? 12 : 0);
  return choose(pool.filter((p) => p.level <= 10), SPEED_N, cost, rnd).sort((a, b) => a.level - b.level).map((p) => p.id);
}

/** Задачи вперемешку только из начатых тем: сначала нерешённые и с ошибкой, соседние из разных тем. */
export function pickWeak(s: State, pool: PoolItem[], now: number, rnd: () => number): string[] {
  const known = startedTopics(s, pool);
  const seen = lastTry(s);
  const weight = { failed: 0, solved: 1, new: 4, clean: 9 };
  const cost = (p: PoolItem) => weight[statusOf(s, p.id)] + (now - (seen.get(p.id) ?? 0) < 2 * 864e5 ? 12 : 0);
  const rest = choose(pool.filter((p) => known.has(p.topic)), MIX_N, cost, rnd);
  const out: PoolItem[] = [];
  while (rest.length) {
    const i = Math.max(0, rest.findIndex((p) => p.topic !== out.at(-1)?.topic));
    out.push(...rest.splice(i, 1));
  }
  return out.map((p) => p.id);
}
