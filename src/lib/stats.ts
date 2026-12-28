import { dayOf, addDays, type Attempt, type State } from './store.ts';

export interface ProblemRef {
  id: string;
  level: number;
}
export type ProblemStatus = 'new' | 'clean' | 'solved' | 'failed';

/** Итог по задаче в практике: последний подход решает. */
export function statusOf(s: State, id: string): ProblemStatus {
  const last = s.attempts.findLast((a) => a.p === id);
  if (!last) return 'new';
  return last.clean ? 'clean' : last.solved ? 'solved' : 'failed';
}

const WEIGHT: Record<ProblemStatus, number> = { new: 0, failed: 0, solved: 0.5, clean: 1 };

/** Освоение темы в %: 10% за конспект и приёмы, 90% за задачи. Исправил ошибку на повторении: задача снова чистая. */
export function mastery(s: State, slug: string, problems: ProblemRef[]): number {
  if (!problems.length) return 0;
  const read = s.read[slug];
  const r = ((read?.notes ? 1 : 0) + (read?.tricks ? 1 : 0)) / 2;
  const p = problems.reduce((sum, x) => sum + WEIGHT[statusOf(s, x.id)], 0) / problems.length;
  return Math.round(10 * r + 90 * p);
}

export const RANGES = [
  { key: '1–10', from: 1, to: 10 },
  { key: '11–20', from: 11, to: 20 },
  { key: '21–25', from: 21, to: 25 },
] as const;

export function accuracy(attempts: Attempt[]) {
  return RANGES.map((r) => {
    const xs = attempts.filter((a) => a.level >= r.from && a.level <= r.to);
    const ok = xs.filter((a) => a.clean).length;
    return { key: r.key, total: xs.length, ok, pct: xs.length ? Math.round((100 * ok) / xs.length) : null };
  });
}

/** Для прогноза хватает стольких ответов в каждой группе номеров. */
export const ENOUGH = 8;

/**
 * Ожидаемый балл из 150 по последним ответам. Где верный ответ реже 1 из 4, выгоднее пропуск: 1,5 балла.
 * Повторения не считаются: эти задачи уже знакомы.
 */
export function forecast(attempts: Attempt[]): { score: number } | { need: { key: string; left: number }[] } {
  const parts = RANGES.map((r) => {
    const xs = attempts.filter((a) => a.mode !== 'review' && a.level >= r.from && a.level <= r.to).slice(-40);
    return { r, n: xs.length, p: xs.length ? xs.filter((a) => a.clean).length / xs.length : 0 };
  });
  const need = parts.filter((x) => x.n < ENOUGH).map((x) => ({ key: x.r.key, left: ENOUGH - x.n }));
  if (need.length) return { need };
  return { score: Math.round(parts.reduce((sum, { r, p }) => sum + (r.to - r.from + 1) * Math.max(6 * p, 1.5), 0)) };
}

/** Сколько баллов в среднем приносит ответ на экзамене: сравнивать с 1,5 за пропуск. */
export function mockValue(attempts: Attempt[]) {
  return accuracy(attempts.filter((a) => a.mode === 'mock')).map((x) => ({ ...x, value: x.total ? (6 * x.ok) / x.total : null }));
}

/** Дней подряд. Сегодня ещё не занимался: серия держится со вчера. */
export function streak(attempts: Attempt[], today: string): { days: number; todayDone: boolean } {
  const set = new Set(attempts.map((a) => dayOf(a.t)));
  const todayDone = set.has(today);
  let d = todayDone ? today : addDays(today, -1);
  let days = 0;
  while (set.has(d)) {
    days++;
    d = addDays(d, -1);
  }
  return { days, todayDone };
}

export const dueReviews = (s: State, today: string): string[] =>
  Object.entries(s.reviews)
    .filter(([, r]) => !r.done && r.due <= today)
    .sort((a, b) => a[1].due.localeCompare(b[1].due))
    .map(([id]) => id);

/** Первая попытка AMC 10: ноябрь 2027. Точный день объявят позже, считаем до первого числа. */
export const EXAM_DAY = '2027-11-01';
export type Week = 'done' | 'missed' | 'now' | 'ahead';

const monday = (day: string): string => {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  return addDays(day, -((new Date(y, m - 1, d).getDay() + 6) % 7));
};

/** Недели от начала занятий до экзамена. left считает и текущую неделю. */
export function weeks(attempts: Attempt[], today: string): { list: Week[]; left: number } {
  const active = new Set(attempts.map((a) => monday(dayOf(a.t))));
  const now = monday(today);
  let w = [...active, now].sort()[0]!;
  const list: Week[] = [];
  while (w < EXAM_DAY) {
    list.push(active.has(w) ? 'done' : w < now ? 'missed' : w === now ? 'now' : 'ahead');
    w = addDays(w, 7);
  }
  let left = 0;
  for (let x = now; x < EXAM_DAY; x = addDays(x, 7)) left++;
  return { list, left };
}
