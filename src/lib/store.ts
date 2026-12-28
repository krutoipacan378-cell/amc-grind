import { useSyncExternalStore } from 'react';

/** Одна отвеченная задача. Пишется при первом ответе, за день не больше одной на задачу. */
export interface Attempt {
  p: string;
  level: number;
  t: number;
  /** Верно с первой попытки и без подсказки. */
  clean: boolean;
  /** Верный ответ в итоге найден самостоятельно (без открытого решения). */
  solved: boolean;
  ms: number;
  /** Первый выбранный вариант, если он неверный: по нему сводка показывает, в чём была ошибка. */
  wrong?: string;
  mode: 'practice' | 'review' | 'mock' | 'speed';
}

export interface Review {
  /** Номер интервала в INTERVALS. */
  step: number;
  due: string;
  done?: boolean;
}

/** Пробный экзамен. Верность хранится сразу: балл считается без загрузки задач. */
export interface MockRun {
  /** Время начала, оно же номер попытки. */
  start: number;
  /** mock-1, mock-2 или mix. */
  set: string;
  ids: string[];
  end?: number;
  answers: Record<string, { k: string; ok: boolean }>;
  /** Миллисекунды на каждую задачу. */
  spent: Record<string, number>;
}

/** Набор задач на время: общее у экзамена и Speed Drill. */
export type Run = Pick<MockRun, 'start' | 'ids' | 'answers' | 'spent'>;

/** Speed Drill. Закончен, когда у каждой задачи есть ответ; «не знаю» это k: ''. */
export interface SpeedRun extends Run {
  /** Цель, минут на задачу. */
  goal: number;
}

/** Серия ситуаций «решать или пропустить». */
export interface SkipRun {
  t: number;
  ok: number;
  n: number;
}

/** Настоящий вариант прошлых лет: сами задачи на AoPS, здесь только бланк. */
export interface Paper {
  /** 2019A, 2021FB, 2000. */
  id: string;
  start: number;
  end?: number;
  /** Номер задачи: буква. */
  marks: Record<string, string>;
  /** 25 букв официальных ответов, их вставляет сам ученик. */
  key?: string;
}

export interface Settings {
  theme: 'auto' | 'light' | 'dark';
  autoNext: boolean;
  cutoff: number;
  /** Speed Drill: минут на задачу. */
  speedGoal: number;
}

export interface State {
  version: 1;
  attempts: Attempt[];
  reviews: Record<string, Review>;
  read: Record<string, { notes?: boolean; tricks?: boolean }>;
  mocks: MockRun[];
  speeds: SpeedRun[];
  skips: SkipRun[];
  papers: Paper[];
  /** Когда прогресс последний раз скачан файлом. */
  saved?: number;
  /** Последняя открытая тема, для кнопки «Продолжить». */
  last?: string;
  settings: Settings;
}

export const INTERVALS = [1, 3, 7, 21, 60];
const KEY = 'amc-grind';

export const emptyState = (): State => ({
  version: 1,
  attempts: [],
  reviews: {},
  read: {},
  mocks: [],
  speeds: [],
  skips: [],
  papers: [],
  settings: { theme: 'auto', autoNext: true, cutoff: 100, speedGoal: 3 },
});

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const MODES = ['practice', 'review', 'mock', 'speed'];

const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const isEnd = (x: unknown) => x === undefined || isNum(x);

function isRun(r: unknown): r is Run & Record<string, unknown> {
  return (
    isObj(r) && isNum(r.start) &&
    Array.isArray(r.ids) && r.ids.length > 0 && r.ids.every((x) => typeof x === 'string') &&
    isObj(r.answers) && Object.entries(r.answers).every(([id, a]) => (r.ids as string[]).includes(id) && isObj(a) && typeof a.k === 'string' && typeof a.ok === 'boolean') &&
    isObj(r.spent) && Object.values(r.spent).every((x) => typeof x === 'number')
  );
}

const isMock = (r: unknown): r is MockRun => isRun(r) && typeof r.set === 'string' && isEnd(r.end);
const isSpeed = (r: unknown): r is SpeedRun => isRun(r) && isNum(r.goal);
const isSkip = (r: unknown): r is SkipRun => isObj(r) && isNum(r.t) && isNum(r.ok) && isNum(r.n);
const isPaper = (r: unknown): r is Paper =>
  isObj(r) && typeof r.id === 'string' && isNum(r.start) && isEnd(r.end) &&
  isObj(r.marks) && Object.values(r.marks).every((k) => typeof k === 'string' && /^[A-E]$/.test(k)) &&
  (r.key === undefined || (typeof r.key === 'string' && /^[A-E]{25}$/.test(r.key)));

/** Разбирает сохранение или импортированный файл. null, если это не прогресс AMC Grind. */
export function parseState(raw: unknown): State | null {
  if (!isObj(raw) || raw.version !== 1 || !Array.isArray(raw.attempts) || !isObj(raw.reviews) || !isObj(raw.read)) return null;
  const base = emptyState();
  const s = isObj(raw.settings) ? raw.settings : {};
  const attempts = raw.attempts.filter(
    (a): a is Attempt =>
      isObj(a) && typeof a.p === 'string' && typeof a.level === 'number' && typeof a.t === 'number' &&
      typeof a.clean === 'boolean' && typeof a.solved === 'boolean' && typeof a.ms === 'number' &&
      (a.wrong === undefined || typeof a.wrong === 'string') && MODES.includes(a.mode as string),
  );
  if (attempts.length !== raw.attempts.length) return null;
  const reviews: State['reviews'] = {};
  for (const [id, r] of Object.entries(raw.reviews)) {
    if (!isObj(r) || typeof r.step !== 'number' || !(r.step in INTERVALS) || typeof r.due !== 'string' || !DAY.test(r.due)) return null;
    reviews[id] = { step: r.step, due: r.due, ...(r.done === true ? { done: true } : {}) };
  }
  // В старых сохранениях этих списков ещё нет
  const { mocks = [], speeds = [], skips = [], papers = [] } = raw;
  const all = <T,>(xs: unknown, is: (x: unknown) => x is T): xs is T[] => Array.isArray(xs) && xs.every(is);
  if (!all(mocks, isMock) || !all(speeds, isSpeed) || !all(skips, isSkip) || !all(papers, isPaper)) return null;
  const read: State['read'] = {};
  for (const [slug, r] of Object.entries(raw.read)) if (isObj(r)) read[slug] = { notes: r.notes === true, tricks: r.tricks === true };
  return {
    ...base,
    attempts,
    reviews,
    read,
    mocks,
    speeds,
    skips,
    papers,
    ...(isNum(raw.saved) ? { saved: raw.saved } : {}),
    ...(typeof raw.last === 'string' ? { last: raw.last } : {}),
    settings: {
      theme: s.theme === 'light' || s.theme === 'dark' ? s.theme : 'auto',
      autoNext: typeof s.autoNext === 'boolean' ? s.autoNext : base.settings.autoNext,
      cutoff: typeof s.cutoff === 'number' && s.cutoff >= 0 && s.cutoff <= 150 ? s.cutoff : base.settings.cutoff,
      speedGoal: s.speedGoal === 2 ? 2 : 3,
    },
  };
}

/** Дата по местному времени: день кончается в полночь у пользователя, а не по UTC. */
export function dayOf(t: number | Date): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  return dayOf(new Date(y, m - 1, d + n));
}

/**
 * Записывает первый ответ на задачу и двигает интервальное повторение.
 * Повтор той же задачи в тот же день не считается: иначе ошибку можно «закрасить» сразу после решения.
 */
export function applyAttempt(s: State, a: Attempt): State {
  const today = dayOf(a.t);
  if (s.attempts.some((x) => x.p === a.p && dayOf(x.t) === today)) return s;
  const prev = s.reviews[a.p];
  let reviews = s.reviews;
  if (!a.clean) {
    reviews = { ...reviews, [a.p]: { step: 0, due: addDays(today, INTERVALS[0]!) } };
  } else if (prev && !prev.done && prev.due <= today) {
    const step = prev.step + 1;
    reviews = {
      ...reviews,
      [a.p]: step < INTERVALS.length ? { step, due: addDays(today, INTERVALS[step]!) } : { ...prev, done: true },
    };
  }
  return { ...s, attempts: [...s.attempts, a], reviews };
}

/** Ответ в наборе на время. Ошибка идёт в повторение, даже если эту задачу сегодня уже решали. */
export function applyTimed(s: State, mode: 'mock' | 'speed', p: { id: string; level: number }, k: string, ok: boolean, ms: number, now: number): State {
  const next = applyAttempt(s, { p: p.id, level: p.level, t: now, clean: ok, solved: ok, ms, mode, ...(ok || !k ? {} : { wrong: k }) });
  return ok ? next : { ...next, reviews: { ...next.reviews, [p.id]: { step: 0, due: addDays(dayOf(now), INTERVALS[0]!) } } };
}

/** Верный ответ найден после ошибки, без открытого решения. */
export function applySolved(s: State, p: string): State {
  const i = s.attempts.findLastIndex((a) => a.p === p);
  if (i < 0 || s.attempts[i]!.solved) return s;
  return { ...s, attempts: s.attempts.with(i, { ...s.attempts[i]!, solved: true }) };
}

/* ---- хранилище ---- */

let saveFailed = false;
function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyState();
    const parsed = parseState(JSON.parse(raw));
    if (parsed) return parsed;
    localStorage.setItem(`${KEY}-backup`, raw);
  } catch {
    /* нет доступа к хранилищу или битый JSON: начинаем с пустого */
  }
  return emptyState();
}

let state = typeof localStorage === 'undefined' ? emptyState() : load();
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export function update(fn: (s: State) => State) {
  state = fn(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    saveFailed = false;
  } catch {
    saveFailed = true;
  }
  emit();
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      state = load();
      emit();
    }
  });
}

const subscribe = (f: () => void) => {
  subs.add(f);
  return () => void subs.delete(f);
};
export const getState = () => state;
export const useStore = () => useSyncExternalStore(subscribe, getState);
export const isSaveFailed = () => saveFailed;
