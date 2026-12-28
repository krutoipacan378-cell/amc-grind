/** Ситуации «решать или пропустить». Верный выбор считается, а не записан руками. */
export type Situation =
  /** Время вышло, осталось n вариантов. */
  | { kind: 'guess'; no: number; n: number }
  /** Начатая задача на min минут, верно p раз из 10. Вместо неё успеваешь k других, верно q раз из 10; q = 0: в них нет идей. */
  | { kind: 'time'; no: number; min: number; p: number; k: number; q: number }
  /** Последняя задача без ответа, важен только порог. */
  | { kind: 'last'; ok: number; skip: number; bad: number; n: number; cutoff: number };

export type Choice = 'act' | 'skip';

/** Средний балл за каждый выбор. */
export function values(x: Situation): { act: number; skip: number } {
  if (x.kind === 'guess') return { act: 6 / x.n, skip: 1.5 };
  if (x.kind === 'time') return { act: (6 * x.p) / 10 + 1.5 * x.k, skip: 1.5 + x.k * (x.q ? (6 * x.q) / 10 : 1.5) };
  const base = 6 * x.ok + 1.5 * x.skip;
  // Здесь считается не средний балл, а шанс пройти порог
  const pass = (score: number) => (score >= x.cutoff ? 1 : 0);
  return { act: pass(base + 6) / x.n + (pass(base) * (x.n - 1)) / x.n, skip: pass(base + 1.5) };
}

/** Верные выборы: при равенстве засчитываются оба. */
export function best(x: Situation): Choice[] {
  const { act, skip } = values(x);
  return Math.abs(act - skip) < 1e-9 ? ['act', 'skip'] : act > skip ? ['act'] : ['skip'];
}

const pickOf = <T,>(xs: T[], rnd: () => number): T => xs[Math.floor(rnd() * xs.length)]!;

function shuffle<T>(xs: T[], rnd: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

const TIMES: Situation[] = [6, 9].flatMap((min) =>
  [4, 5, 6, 8].flatMap((p) => [1, min / 3].flatMap((k) => [0, 7, 8].map((q): Situation => ({ kind: 'time', no: 20, min, p, k, q })))),
).filter((x) => Math.abs(values(x).act - values(x).skip) >= 1);

/** Все раскладки у самого порога: want 'skip', если пропуска уже хватает. */
export function lasts(cutoff: number, want: Choice): Situation[] {
  const out: Situation[] = [];
  for (let ok = 1; ok <= 24; ok++) {
    for (let skip = 0; ok + skip <= 24; skip++) {
      const x: Situation = { kind: 'last', ok, skip, bad: 24 - ok - skip, n: 3, cutoff };
      const base = 6 * ok + 1.5 * skip;
      if (base < cutoff && base + 6 >= cutoff && skip <= 14 && best(x)[0] === want) out.push(x);
    }
  }
  return out;
}

/** Серия из 10: четыре на угадывание, три на время, три у порога; оба ответа встречаются в каждом виде. */
export function series(cutoff: number, rnd: () => number): Situation[] {
  const no = (from: number, to: number) => from + Math.floor(rnd() * (to - from + 1));
  const guess = [2, 3, 4, 5].map((n): Situation => ({ kind: 'guess', no: no(12, 23), n }));
  const act = shuffle(TIMES.filter((x) => best(x)[0] === 'act'), rnd);
  const skip = shuffle(TIMES.filter((x) => best(x)[0] === 'skip'), rnd);
  const time = [act[0]!, skip[0]!, rnd() < 0.5 ? act[1]! : skip[1]!].map((x) => ({ ...x, no: no(17, 23) }));
  // При необычном пороге раскладок может не найтись, тогда серия короче
  const last = [lasts(cutoff, 'skip'), lasts(cutoff, 'act'), lasts(cutoff, 'act')].filter((xs) => xs.length).map((xs) => ({ ...pickOf(xs, rnd), n: no(2, 5) }));
  return shuffle([...guess, ...time, ...last], rnd);
}
