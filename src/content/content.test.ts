import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { loadContent } from '../../scripts/load-content.mjs';
import { parseFig, parseLine } from './fig.ts';
import type { Problem, Trick } from './types.ts';

const content = loadContent() as Record<string, { notes: string; tricks: Trick[]; problems: Problem[] }>;

function checkMarkup(where: string, src: string) {
  const text = src.replace(/```(fig|line)\n([\s\S]*?)```/g, (_, kind: string, body: string) => {
    if (kind === 'fig') parseFig(body);
    else parseLine(body);
    return '';
  });
  expect(text, where).not.toMatch(/\\frac/); // только \dfrac
  expect(text, where).not.toMatch(/—/);
  const rest = text
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, t: string) => (katex.renderToString(t, { displayMode: true, throwOnError: true, strict: (c: string) => (c === 'unicodeTextInMathMode' ? 'ignore' : 'error') }), ''))
    .replace(/\$([^$\n]+)\$/g, (_, t: string) => (katex.renderToString(t, { throwOnError: true, strict: (c: string) => (c === 'unicodeTextInMathMode' ? 'ignore' : 'error') }), ''));
  expect(rest, `${where}: лишний $`).not.toContain('$');
}

describe.each(Object.entries(content))('%s', (slug, t) => {
  it('конспект: после каждой формулы есть пример', () => {
    checkMarkup(slug, t.notes);
    const blocks = t.notes.split(/\n\s*\n/).map((b) => b.trim());
    blocks.forEach((b, i) => {
      if (b.startsWith('$$')) expect(blocks[i + 1] ?? '', `после «${b}»`).toMatch(/^Пример:/);
    });
    expect(t.notes).not.toMatch(/типичн\S+ ошиб/i);
  });
  it('приёмы', () => {
    expect(t.tricks.length).toBeGreaterThanOrEqual(3);
    t.tricks.forEach((x) => [x.when, x.body, x.example].forEach((s) => checkMarkup(`${slug}: ${x.title}`, s)));
  });
  it('задачи: 5–8 штук, от простых к сложным, последняя #20+', () => {
    const lv = t.problems.map((p) => p.level);
    expect(lv.length).toBeGreaterThanOrEqual(5);
    expect(lv.length).toBeLessThanOrEqual(8);
    expect(lv).toEqual([...lv].sort((a, b) => a - b));
    expect(lv[0]).toBeLessThanOrEqual(10);
    expect(lv.at(-1)).toBeGreaterThanOrEqual(20);
    for (const p of t.problems) {
      expect(p.id.startsWith(`${slug}-`)).toBe(true);
      expect(p.statement, p.id).not.toMatch(/[а-яё]/i);
      if (p.figure) parseFig(p.figure);
      for (const s of [p.statement, p.hint, p.solution, ...p.options.flatMap((o) => [o.text, o.mistake ?? ''])]) checkMarkup(p.id, s);
      // подсказка не выдаёт ответ
      const ans = p.options.find((o) => o.key === p.answer)!.text;
      if (ans.length > 4) expect(p.hint, p.id).not.toContain(ans);
    }
  });
});
