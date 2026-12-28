import { describe, expect, it } from 'vitest';
import type { BlockId } from '../content/syllabus.ts';
import { MOCK_MS, activeRun, answerMock, endMock, finishedRuns, isOver, moreNeeded, nextOpen, pickMix, spendMock, tally, type PoolItem } from './mock.ts';
import { emptyState, parseState, type MockRun, type State } from './store.ts';

const T = new Date('2027-06-01T10:00:00').getTime();
const ids = Array.from({ length: 25 }, (_, i) => `q-${i + 1}`);
const run: MockRun = { start: T, set: 'mix', ids, answers: {}, spent: {} };
const fresh = (): State => ({ ...emptyState(), mocks: [run] });
const p = (i: number) => ({ id: ids[i]!, level: i + 1, answer: 'A' as const });
/** ok верных, потом bad ошибок, остальное пропуски. */
const played = (ok: number, bad: number) => {
  let s = fresh();
  for (let i = 0; i < ok + bad; i++) s = answerMock(s, T, p(i), i < ok ? 'A' : 'B', T + 1000);
  return s.mocks[0]!;
};

describe('пробный экзамен', () => {
  it('баллы: 6 за верный, 1,5 за пропуск, 0 за ошибку', () => {
    expect(tally(run).score).toBe(37.5);
    expect(tally(played(14, 0))).toEqual({ ok: 14, bad: 0, skip: 11, score: 100.5 });
    expect(tally(played(14, 11)).score).toBe(84);
    expect(tally(played(25, 0)).score).toBe(150);
  });
  it('сколько верных не хватило до порога', () => {
    expect(moreNeeded(played(14, 0), 100)).toBe(0);
    expect(moreNeeded(played(13, 0), 100)).toBe(1); // 96
    expect(moreNeeded(played(14, 11), 100)).toBe(3); // 84 + 18
    expect(moreNeeded(played(12, 1), 100)).toBe(2); // 90 + 6 + 4,5
  });
  it('ответ окончательный, ошибка идёт в повторение, верный нет', () => {
    let s = answerMock(spendMock(fresh(), T, 'q-1', 90_000), T, p(0), 'B', T + 90_000);
    expect(answerMock(s, T, p(0), 'A', T + 95_000)).toBe(s);
    expect(s.reviews['q-1']).toEqual({ step: 0, due: '2027-06-02' });
    expect(s.attempts[0]).toMatchObject({ mode: 'mock', clean: false, wrong: 'B', ms: 90_000 });
    s = answerMock(s, T, p(1), 'A', T + 99_000);
    expect(s.reviews['q-2']).toBeUndefined();
  });
  it('ошибка идёт в повторение, даже если задачу сегодня уже решали', () => {
    const before = answerMock(fresh(), T, p(0), 'A', T + 1);
    const again: State = { ...before, mocks: [run] };
    const s = answerMock(again, T, p(0), 'B', T + 2);
    expect(s.attempts).toHaveLength(1);
    expect(s.reviews['q-1']).toEqual({ step: 0, due: '2027-06-02' });
  });
  it('после 75 минут ответы не принимаются и экзамен закончен сам', () => {
    const s = answerMock(fresh(), T, p(0), 'A', T + 1);
    expect(activeRun(s, T + MOCK_MS - 1)).toBeDefined();
    expect(answerMock(s, T, p(1), 'A', T + MOCK_MS)).toBe(s);
    expect(isOver(s.mocks[0]!, T + MOCK_MS)).toBe(true);
    expect(finishedRuns(s, T + MOCK_MS)).toHaveLength(1);
    expect(endMock(s, T, T + MOCK_MS + 5)).toBe(s);
  });
  it('сдать бланк: пустой не сохраняется', () => {
    expect(endMock(fresh(), T, T + 5).mocks).toEqual([]);
    expect(endMock(answerMock(fresh(), T, p(0), 'A', T + 1), T, T + 5).mocks[0]!.end).toBe(T + 5);
  });
  it('следующая без ответа идёт по кругу', () => {
    const r = played(3, 0);
    expect(nextOpen(r, 0)).toBe(3);
    expect(nextOpen(r, 24)).toBe(3);
    expect(nextOpen(played(25, 0), 3)).toBe(-1);
    expect(nextOpen(played(24, 0), 24)).toBe(24);
  });
  it('сборный вариант: 25 разных, блоки по образцу, номера растут, недавние не берутся', () => {
    const blocks: BlockId[] = ['al', 'nt', 'cp', 'ge'];
    const pool: PoolItem[] = blocks.flatMap((block) =>
      Array.from({ length: 70 }, (_, i) => ({ id: `${block}-${i}`, level: 3 + (i % 21), topic: `${block}-${i % 10}`, block })));
    const pattern = Array.from({ length: 25 }, (_, i) => blocks[i % 4]!);
    const recent = new Set(pool.filter((_, i) => i % 3 === 0).map((x) => x.id));
    const got = pickMix(pool, pattern, (id) => (recent.has(id) ? T - 1000 : undefined), T, () => 0.5).map((id) => pool.find((x) => x.id === id)!);
    expect(new Set(got).size).toBe(25);
    expect(got.map((x) => x.block).sort()).toEqual([...pattern].sort());
    expect(got.map((x) => x.level)).toEqual(got.map((x) => x.level).sort((a, b) => a - b));
    expect(got.filter((x) => recent.has(x.id))).toHaveLength(0);
  });
  it('сохранение: старое без экзаменов читается, испорченное нет', () => {
    const s = { ...emptyState(), mocks: [played(3, 2)] };
    expect(parseState(JSON.parse(JSON.stringify(s)))).toEqual(s);
    const { mocks: _, ...old } = emptyState();
    expect(parseState(old)!.mocks).toEqual([]);
    expect(parseState({ ...s, mocks: [{ start: 1 }] })).toBeNull();
    expect(parseState({ ...s, mocks: [{ ...run, answers: { чужая: { k: 'A', ok: true } } }] })).toBeNull();
  });
});
