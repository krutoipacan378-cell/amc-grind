import { MOCK_MS } from './mock.ts';
import type { Paper } from './store.ts';

export interface PaperRef {
  id: string;
  /** A, B или пусто, если вариант в году один. */
  letter: string;
}

const WIKI = 'https://artofproblemsolving.com/wiki/index.php/';
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** По годам, новые сверху. В 2021 году экзамен прошёл дважды: весной и осенью. */
export const YEARS: { name: string; papers: PaperRef[] }[] = [
  ...range(2002, 2026).flatMap((y) =>
    y === 2021
      ? [{ name: '2021, весна', papers: ab('2021') }, { name: '2021, осень', papers: ab('2021F') }]
      : [{ name: String(y), papers: ab(String(y)) }],
  ),
].reverse().concat(['2001', '2000'].map((y) => ({ name: y, papers: [{ id: y, letter: '' }] })));

function ab(y: string): PaperRef[] {
  return ['A', 'B'].map((letter) => ({ id: y + letter, letter }));
}

const parts = (id: string) => /^(\d{4})(F?)([AB]?)$/.exec(id)!;
export const isPaperId = (id: string) => YEARS.some((y) => y.papers.some((p) => p.id === id));
export const paperName = (id: string) => {
  const [, y, f, l] = parts(id);
  return `AMC 10${l} ${y}${f ? ', осень' : ''}`;
};
const page = (id: string) => {
  const [, y, f, l] = parts(id);
  return `${WIKI}${y}_${f ? 'Fall_' : ''}AMC_10${l}`;
};
export const problemsUrl = (id: string) => `${page(id)}_Problems`;
export const keyUrl = (id: string) => `${page(id)}_Answer_Key`;

export const paperOver = (p: Paper, now: number) => p.end !== undefined || now >= p.start + MOCK_MS;

/** Ответы, скопированные со страницы: «1. A 2. C …», столбик букв или 25 букв подряд. null, если букв не 25. */
export function parseKey(text: string): string | null {
  const xs = keyLetters(text);
  return xs.length === 25 ? xs : null;
}

/** Все буквы ответов из вставленного текста. */
export function keyLetters(text: string): string {
  const solid = /(?<![A-Za-z])[A-Ea-e]{25}(?![A-Za-z])/.exec(text);
  if (solid) return solid[0].toUpperCase();
  // Только буквы ответов: слитно, пятёрками или по строкам
  if (/^[A-Ea-e\s,]+$/.test(text)) return text.replace(/[\s,]/g, '').toUpperCase();
  return (text.match(/(?<![A-Za-z])[A-E](?![A-Za-z])/g) ?? []).join('');
}

export function grade(p: Paper) {
  if (!p.key) return null;
  const ok = [...p.key].filter((k, i) => p.marks[i + 1] === k).length;
  const given = Object.keys(p.marks).length;
  const skip = 25 - given;
  return { ok, bad: given - ok, skip, score: 6 * ok + 1.5 * skip };
}
