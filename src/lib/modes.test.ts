import { describe, expect, it } from 'vitest';
import type { BlockId } from '../content/syllabus.ts';
import { YEARS, grade, isPaperId, keyLetters, keyUrl, parseKey, problemsUrl } from './archive.ts';
import type { PoolItem } from './mock.ts';
import { answerSpeed, isComplete, openSpeed, pickSpeed, pickWeak, speedStats, spendSpeed, startSpeed, startedTopics } from './speed.ts';
import { best, lasts, series, values, type Situation } from './skip.ts';
import { forecast, mockValue } from './stats.ts';
import { emptyState, parseState, type Attempt, type Paper, type State } from './store.ts';

const T = new Date('2027-06-01T10:00:00').getTime();
const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const blocks: BlockId[] = ['al', 'nt', 'cp', 'ge'];
const pool: PoolItem[] = blocks.flatMap((block) =>
  Array.from({ length: 70 }, (_, i) => ({ id: `${block}-t${i % 10}-${i}`, level: 1 + (i % 25), topic: `${block}-t${i % 10}`, block })));
const by = new Map(pool.map((p) => [p.id, p]));
const attempt = (p: string, t: number, clean: boolean, mode: Attempt['mode'] = 'practice'): Attempt => ({ p, level: by.get(p)!.level, t, clean, solved: clean, ms: 1, mode });

describe('Speed Drill', () => {
  it('10 разных задач #1–10 по возрастанию, из начатых тем, недавние не берутся', () => {
    const recent = pool.filter((p) => p.topic === 'al-t0').slice(0, 3);
    const s: State = { ...emptyState(), attempts: recent.map((p) => attempt(p.id, T - 1000, true)), read: Object.fromEntries(['al-t1', 'al-t2', 'nt-t3', 'cp-t4', 'ge-t5'].map((t) => [t, { notes: true }])) };
    for (let seed = 1; seed < 30; seed++) {
      const got = pickSpeed(s, pool, T, seeded(seed)).map((id) => by.get(id)!);
      expect(new Set(got).size).toBe(10);
      expect(got.every((p) => p.level <= 10 && !recent.includes(p))).toBe(true);
      expect(got.map((p) => p.level)).toEqual(got.map((p) => p.level).sort((a, b) => a - b));
    }
  });
  it('новый ученик тоже получает набор', () => expect(pickSpeed(emptyState(), pool, T, seeded(5))).toHaveLength(10));
  it('время, ответ, «не знаю», итог', () => {
    const ps = pool.slice(0, 3).map((p) => ({ ...p, answer: 'A' as const }));
    let s = startSpeed(emptyState(), T, ps.map((p) => p.id), 2);
    s = answerSpeed(spendSpeed(s, T, ps[0]!.id, 90_000), T, ps[0]!, 'A', T);
    s = spendSpeed(s, T, ps[0]!.id, 99_000); // после ответа не копится
    s = answerSpeed(spendSpeed(s, T, ps[1]!.id, 150_000), T, ps[1]!, 'A', T);
    expect(openSpeed(s)).toBeDefined();
    s = answerSpeed(spendSpeed(s, T, ps[2]!.id, 30_000), T, ps[2]!, null, T);
    const r = s.speeds[0]!;
    expect(isComplete(r)).toBe(true);
    expect(speedStats(r)).toEqual({ ok: 2, fast: 1, mean: 90_000, slowest: 1 });
    expect(s.attempts.map((a) => [a.mode, a.clean, a.wrong])).toEqual([['speed', true, undefined], ['speed', true, undefined], ['speed', false, undefined]]);
    expect(Object.keys(s.reviews)).toEqual([ps[2]!.id]);
    expect(answerSpeed(s, T, ps[0]!, 'B', T)).toBe(s);
    expect(parseState(JSON.parse(JSON.stringify(s)))).toEqual(s);
    // Брошенный набор заменяется новым
    const t = startSpeed(startSpeed(s, T + 1, [ps[0]!.id], 3), T + 2, [ps[1]!.id], 3);
    expect(t.speeds.map((x) => x.start)).toEqual([T, T + 2]);
  });
});

describe('вперемешку', () => {
  it('только начатые темы, ошибки первыми, соседние из разных тем', () => {
    expect(pickWeak(emptyState(), pool, T, seeded(1))).toEqual([]);
    // Набор на скорость и экзамен тему не начинают
    expect(startedTopics({ ...emptyState(), attempts: [attempt('al-t1-1', T, true, 'speed'), attempt('nt-t2-2', T, true, 'mock')] }, pool).size).toBe(0);
    const bad = ['al-t1-1', 'nt-t2-2', 'ge-t3-3'];
    const s: State = { ...emptyState(), attempts: bad.map((p) => attempt(p, T - 5 * 864e5, false)) };
    for (let seed = 1; seed < 30; seed++) {
      const got = pickWeak(s, pool, T, seeded(seed));
      expect(new Set(got).size).toBe(7);
      expect(bad.every((b) => got.includes(b))).toBe(true);
      const topics = got.map((id) => by.get(id)!.topic);
      expect(topics.every((t) => ['al-t1', 'nt-t2', 'ge-t3'].includes(t))).toBe(true);
      expect(topics.every((t, i) => t !== topics[i - 1])).toBe(true);
    }
  });
});

describe('решать или пропустить', () => {
  const guess = (n: number): Situation => ({ kind: 'guess', no: 15, n });
  it('угадывать из 2–3, при 4 поровну, из 5 пропуск', () => {
    expect([2, 3, 4, 5].map((n) => best(guess(n)))).toEqual([['act'], ['act'], ['act', 'skip'], ['skip']]);
  });
  it('время: симуляция сходится с расчётом', () => {
    const x: Situation = { kind: 'time', no: 20, min: 6, p: 5, k: 2, q: 8 };
    expect(values(x)).toEqual({ act: 6, skip: 11.1 });
    const rnd = seeded(7);
    let act = 0;
    let skip = 0;
    const N = 200_000;
    for (let i = 0; i < N; i++) {
      act += (rnd() < 0.5 ? 6 : 0) + 3;
      skip += 1.5 + (rnd() < 0.8 ? 6 : 0) + (rnd() < 0.8 ? 6 : 0);
    }
    expect(act / N).toBeCloseTo(6, 1);
    expect(skip / N).toBeCloseTo(11.1, 1);
  });
  it('у порога: пропуск, если его хватает, иначе угадывать даже из пяти', () => {
    expect(best({ kind: 'last', ok: 14, skip: 10, bad: 0, n: 2, cutoff: 100 })).toEqual(['skip']); // 99 + 1,5
    expect(best({ kind: 'last', ok: 14, skip: 7, bad: 3, n: 5, cutoff: 100 })).toEqual(['act']); // 94,5 + 6
    for (const want of ['act', 'skip'] as const) expect(lasts(100, want).length).toBeGreaterThan(2);
  });
  it('серия: 10 разных ситуаций, оба ответа встречаются, на экзамене 25 задач', () => {
    for (let seed = 1; seed < 200; seed++) {
      const xs = series(100, seeded(seed));
      expect(xs).toHaveLength(10);
      const only = (c: string) => xs.filter((x) => best(x).join() === c).length;
      expect(only('act')).toBeGreaterThanOrEqual(3);
      expect(only('skip')).toBeGreaterThanOrEqual(3);
      for (const x of xs) {
        if (x.kind === 'last') expect(x.ok + x.skip + x.bad).toBe(24);
        if (x.kind === 'time') expect(Math.abs(values(x).act - values(x).skip)).toBeGreaterThanOrEqual(1);
      }
    }
    for (const c of [0, 85, 99.5, 150]) expect(series(c, seeded(3)).length).toBeGreaterThanOrEqual(7);
  });
});

describe('архив', () => {
  it('54 варианта, адреса AoPS', () => {
    const ids = YEARS.flatMap((y) => y.papers.map((p) => p.id));
    expect(new Set(ids).size).toBe(54);
    expect(YEARS[0]!.name).toBe('2026');
    expect(YEARS.at(-1)!.name).toBe('2000');
    expect(problemsUrl('2026A')).toBe('https://artofproblemsolving.com/wiki/index.php/2026_AMC_10A_Problems');
    expect(keyUrl('2021FB')).toBe('https://artofproblemsolving.com/wiki/index.php/2021_Fall_AMC_10B_Answer_Key');
    expect(problemsUrl('2000')).toBe('https://artofproblemsolving.com/wiki/index.php/2000_AMC_10_Problems');
    expect(isPaperId('1999A')).toBe(false);
  });
  it('ключ читается в любом виде', () => {
    const key = 'ABCDEABCDEABCDEABCDEABCDE';
    expect(parseKey(key.toLowerCase())).toBe(key);
    expect(parseKey([...key].join('\n'))).toBe(key);
    expect(parseKey(`Answer Key\n${[...key].map((k, i) => `${i + 1}. ${k}`).join('\n')}`)).toBe(key);
    expect(parseKey([...key].slice(1).join(' '))).toBeNull();
    expect(parseKey('ABCDE '.repeat(5))).toBe(key);
    expect(keyLetters(key.slice(1))).toHaveLength(24);
    expect(parseKey(key.slice(1))).toBeNull();
    expect(parseKey('')).toBeNull();
  });
  it('балл', () => {
    const p: Paper = { id: '2019A', start: T, end: T + 1, marks: { 1: 'A', 2: 'C', 25: 'E' }, key: 'ABCDEABCDEABCDEABCDEABCDE' };
    expect(grade(p)).toEqual({ ok: 2, bad: 1, skip: 22, score: 45 });
    const s = { ...emptyState(), papers: [p], skips: [{ t: T, ok: 8, n: 10 }] };
    expect(parseState(JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(parseState({ ...s, papers: [{ ...p, key: 'ABC' }] })).toBeNull();
  });
});

describe('прогноз балла', () => {
  const many = (level: number, n: number, ok: number, mode: Attempt['mode'] = 'practice') =>
    Array.from({ length: n }, (_, i): Attempt => ({ p: `x-${level}-${i}`, level, t: T, clean: i < ok, solved: true, ms: 1, mode }));
  it('ждёт достаточно ответов, слабые номера считает пропусками', () => {
    expect(forecast(many(5, 10, 9))).toEqual({ need: [{ key: '11–20', left: 8 }, { key: '21–25', left: 8 }] });
    expect(forecast([...many(5, 10, 9), ...many(15, 10, 5), ...many(23, 10, 1), ...many(5, 50, 0, 'review')])).toEqual({ score: 92 }); // 54 + 30 + 7,5
  });
  it('цена ответа на экзамене', () => {
    expect(mockValue([...many(23, 10, 2, 'mock'), ...many(23, 5, 5)])[2]).toMatchObject({ total: 10, ok: 2, value: 1.2 });
  });
});
