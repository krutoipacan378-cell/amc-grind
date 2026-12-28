import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { loadContent, loadFormulas, loadMocks } from '../../scripts/load-content.mjs';
import { parseFig, parseLine, type XY } from './fig.ts';
import { TOPICS } from './syllabus.ts';
import type { FormulaGroup, Problem, Trick } from './types.ts';

const content = loadContent() as Record<string, { notes: string; tricks: Trick[]; problems: Problem[] }>;

const mocks = loadMocks() as Record<string, { problems: Problem[] }>;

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
    t.problems.forEach((p) => checkProblem(slug, p));
  });
});

function checkProblem(slug: string, p: Problem) {
  expect(p.id.startsWith(`${slug}-`)).toBe(true);
  expect(p.statement, p.id).not.toMatch(/[а-яё]/i);
  if (p.figure) parseFig(p.figure);
  for (const s of [p.statement, p.hint, p.solution, ...p.options.flatMap((o) => [o.text, o.mistake ?? ''])]) checkMarkup(p.id, s);
  // подсказка не выдаёт ответ
  const ans = p.options.find((o) => o.key === p.answer)!.text;
  if (ans.length > 4) expect(p.hint, p.id).not.toContain(ans);
}

describe.each(Object.entries(mocks))('%s', (slug, t) => {
  it('25 задач от #1 до #25, у каждой обязательная тема программы, в блоках баланс', () => {
    expect(t.problems.map((p) => [p.id, p.level])).toEqual(Array.from({ length: 25 }, (_, i) => [`${slug}-${i + 1}`, i + 1]));
    const blocks = t.problems.map((p) => {
      checkProblem(slug, p);
      const topic = TOPICS.find((x) => x.slug === p.topic);
      expect(topic && !topic.optional, `${p.id}: тема ${p.topic}`).toBe(true);
      return topic!.block;
    });
    for (const b of ['al', 'ge', 'cp', 'nt']) expect(blocks.filter((x) => x === b).length, b).toBeGreaterThanOrEqual(5);
    for (const k of 'ABCDE') expect(t.problems.filter((p) => p.answer === k).length, `ответ ${k}`).toBeLessThanOrEqual(10);
  });
  it('чертежи в масштабе', () => t.problems.forEach((p) => p.figure && checkScale(p.id, p.figure)));
});

/** Числа на чертеже геометрии не врут: длины в одном масштабе, углы настоящие. Объёмный рисунок помечен «# 3d». */
function checkScale(where: string, src: string) {
  if (/^# 3d/m.test(src)) return;
  const val = (s: string): number | undefined => {
    const m = /^(\d+(?:\.\d+)?)?(?:√(\d+))?$/.exec(s);
    return m && s ? Number(m[1] ?? 1) * Math.sqrt(Number(m[2] ?? 1)) : undefined;
  };
  const len = (a: XY, b: XY) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const deg = (a: XY, b: XY, c: XY) => {
    const [u, v] = [[a[0] - b[0], a[1] - b[1]], [c[0] - b[0], c[1] - b[1]]] as [XY, XY];
    return (Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v))) * 180) / Math.PI;
  };
  let scale: number | undefined;
  for (const it of parseFig(src).items) {
    if (it.t === 'len') {
      const v = val(it.label);
      if (v === undefined) continue;
      const k = len(it.a, it.b) / v;
      scale ??= k;
      expect(Math.abs(k / scale - 1), `${where}: отрезок ${it.label} не в масштабе`).toBeLessThan(0.02);
    } else if (it.t === 'right') expect(Math.abs(deg(it.a, it.b, it.c) - 90), `${where}: угол не прямой`).toBeLessThan(1);
    else if (it.t === 'angle' && /^\d+°$/.test(it.label ?? '')) {
      expect(Math.abs(deg(it.a, it.b, it.c) - parseFloat(it.label!)), `${where}: угол ${it.label}`).toBeLessThan(1);
    }
  }
}

describe.each(Object.entries(content).filter(([s]) => s.startsWith('ge-')))('чертежи %s', (slug, t) => {
  it('в масштабе', () => {
    const texts: [string, string][] = [[slug, t.notes], ...t.problems.flatMap((p): [string, string][] => [[p.id, p.figure ? `\`\`\`fig\n${p.figure}\n\`\`\`` : ''], [`${p.id} решение`, p.solution]])];
    for (const [where, s] of texts) for (const m of s.matchAll(/```fig\n([\s\S]*?)```/g)) checkScale(where, m[1]!);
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
