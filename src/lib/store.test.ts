import { describe, expect, it } from 'vitest';
import { accuracy, dueReviews, mastery, statusOf, streak } from './stats.ts';
import { addDays, applyAttempt, applySolved, emptyState, parseState, type Attempt } from './store.ts';

const at = (day: string) => new Date(`${day}T15:00:00`).getTime();
const att = (p: string, day: string, clean: boolean, extra: Partial<Attempt> = {}): Attempt => ({
  p, level: 5, t: at(day), clean, solved: clean, ms: 1000, mode: 'practice', ...extra,
});

describe('интервальное повторение', () => {
  it('ошибка приходит завтра, дальше 3, 7, 21, 60 дней и готово', () => {
    let s = applyAttempt(emptyState(), att('x', '2027-06-01', false));
    expect(s.reviews.x).toEqual({ step: 0, due: '2027-06-02' });
    expect(dueReviews(s, '2027-06-01')).toEqual([]);
    for (const gap of [3, 7, 21, 60]) {
      const day = s.reviews.x!.due;
      expect(dueReviews(s, day)).toEqual(['x']);
      s = applyAttempt(s, att('x', day, true, { mode: 'review' }));
      expect(s.reviews.x!.due).toBe(addDays(day, gap));
    }
    s = applyAttempt(s, att('x', s.reviews.x!.due, true));
    expect(s.reviews.x!.done).toBe(true);
  });
  it('новая ошибка возвращает к началу', () => {
    let s = applyAttempt(emptyState(), att('x', '2027-06-01', false));
    s = applyAttempt(s, att('x', '2027-06-02', true));
    s = applyAttempt(s, att('x', '2027-06-05', false));
    expect(s.reviews.x).toEqual({ step: 0, due: '2027-06-06' });
  });
  it('верное решение раньше срока не двигает повторение', () => {
    let s = applyAttempt(emptyState(), att('x', '2027-06-01', false));
    s = applyAttempt(s, att('x', '2027-06-02', true));
    s = applyAttempt(s, att('x', '2027-06-03', true));
    expect(s.reviews.x).toEqual({ step: 1, due: '2027-06-05' });
  });
  it('повтор в тот же день не закрашивает ошибку', () => {
    let s = applyAttempt(emptyState(), att('x', '2027-06-01', false));
    s = applyAttempt(s, att('x', '2027-06-01', true));
    expect(statusOf(s, 'x')).toBe('failed');
    expect(statusOf(applySolved(s, 'x'), 'x')).toBe('solved');
  });
  it('даты через месяц и переход на летнее время', () => {
    expect(addDays('2027-02-27', 3)).toBe('2027-03-02');
    expect(addDays('2027-03-27', 1)).toBe('2027-03-28');
    expect(addDays('2027-10-30', 2)).toBe('2027-11-01');
  });
});

describe('статистика', () => {
  it('серия дней не рвётся, пока сегодня ещё не закончилось', () => {
    const xs = [att('a', '2027-06-01', true), att('b', '2027-06-02', true)];
    expect(streak(xs, '2027-06-02')).toEqual({ days: 2, todayDone: true });
    expect(streak(xs, '2027-06-03')).toEqual({ days: 2, todayDone: false });
    expect(streak(xs, '2027-06-04')).toEqual({ days: 0, todayDone: false });
  });
  it('освоение: 100% только когда всё прочитано и решено чисто', () => {
    let s = emptyState();
    const ps = [{ id: 'a', level: 3 }, { id: 'b', level: 21 }];
    expect(mastery(s, 't', ps)).toBe(0);
    s.read.t = { notes: true, tricks: true };
    s = applyAttempt(s, att('a', '2027-06-01', true));
    expect(mastery(s, 't', ps)).toBe(55);
    s = applyAttempt(s, att('b', '2027-06-01', true, { level: 21 }));
    expect(mastery(s, 't', ps)).toBe(100);
    expect(accuracy(s.attempts).map((x) => x.pct)).toEqual([100, null, 100]);
  });
});

describe('импорт', () => {
  it('экспорт читается обратно без потерь', () => {
    let s = applyAttempt(emptyState(), att('x', '2027-06-01', false));
    s = { ...s, read: { t: { notes: true, tricks: false } }, last: 't' };
    expect(parseState(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it('чужой или испорченный файл не принимается', () => {
    for (const bad of [null, [], {}, { version: 2 }, { version: 1, attempts: [{}], reviews: {}, read: {} }]) {
      expect(parseState(bad)).toBeNull();
    }
    expect(parseState({ ...emptyState(), reviews: { x: { step: 99, due: '2027-01-01' } } })).toBeNull();
  });
});
