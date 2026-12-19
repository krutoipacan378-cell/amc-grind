// Читает content/ с диска и разбирает тем же парсером, что и сайт.
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOPICS } from '../src/content/syllabus.ts';
import { parseProblems, parseTricks } from '../src/content/parse.ts';
import { parseFig } from '../src/content/fig.ts';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export function loadContent() {
  const out = {};
  for (const t of TOPICS) {
    const dir = join(ROOT, 'content', t.block, t.slug);
    if (!existsSync(join(dir, 'problems.md'))) continue;
    const read = (f) => readFileSync(join(dir, f), 'utf8');
    const problems = parseProblems(read('problems.md'));
    out[t.slug] = {
      block: t.block,
      notes: read('notes.md'),
      tricks: parseTricks(read('tricks.md')),
      problems: problems.map((p) => ({ ...p, figurePoints: p.figure ? parseFig(p.figure).points : null })),
    };
  }
  return out;
}
