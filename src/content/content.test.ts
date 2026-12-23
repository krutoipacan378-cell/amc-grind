import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { loadContent, loadFormulas } from '../../scripts/load-content.mjs';
import { parseFig, parseLine } from './fig.ts';
import { TOPICS } from './syllabus.ts';
import type { FormulaGroup, Problem, Trick } from './types.ts';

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

/** Буквы и знаки, которые ученик видит в формуле. Слова внутри \\text и имена команд не считаются. */
function letters(tex: string): Set<string> {
  const bare = tex
    .replace(/\\begin\{(\w+)\}|\\end\{(\w+)\}/g, ' ')
    .replace(/\\text\{([^}]*)\}/g, (_, w: string) => (/^(НОД|НОК)$/.test(w) ? '' : ' '));
  const signs = ['alpha', 'beta', 'gamma', 'delta', 'varphi', 'Sigma', 'pi', 'dbinom', 'lfloor', 'cup', 'cap', 'equiv', 'iff', 'log', 'sin', 'cos', 'tan', 'pm', 'min', 'circ'];
  const out = new Set(signs.filter((x) => new RegExp(`\\\\${x}(?![a-zA-Z])`).test(bare)).map((x) => `\\${x}`));
  if (bare.includes('^\\circ')) out.delete('\\circ'); // градусы
  if (bare.includes('!')) out.add('!');
  for (const c of bare.replace(/\\[a-zA-Z]+/g, ' ').match(/[a-zA-Z]/g) ?? []) out.add(c);
  return out;
}

describe.each(Object.entries(loadFormulas() as Record<string, FormulaGroup[]>))('формулы: %s', (sec, groups) => {
  it.each(groups.flatMap((g) => g.items.map((x) => [x.id, x] as const)))('%s', (id, x) => {
    checkMarkup(id, [`$$${x.tex}$$`, x.title, x.example, ...x.legend.map((l) => `${l.sym}: ${l.text}`)].join('\n\n'));
    const known = letters(x.legend.map((l) => l.sym).join(' '));
    expect([...letters(x.tex)].filter((c) => !known.has(c)), `${id}: буквы без объяснения`).toEqual([]);
    if (x.figure) parseFig(x.figure);
  });
  it('подразделы ведут в темы программы, id не повторяются', () => {
    for (const g of groups) expect(TOPICS.map((t) => t.slug), g.title).toContain(g.topic);
    const ids = groups.flatMap((g) => g.items.map((x) => x.id));
    expect(new Set(ids).size, sec).toBe(ids.length);
  });
});
