// npm run verify [тема]: независимый пересчёт всех ответов скриптами из /verify.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadContent, loadFormulas, loadMocks } from './load-content.mjs';

mkdirSync(join(ROOT, 'verify/.out'), { recursive: true });
writeFileSync(join(ROOT, 'verify/.out/content.json'), JSON.stringify({ ...loadContent(), ...loadMocks() }));
writeFileSync(join(ROOT, 'verify/.out/formulas.json'), JSON.stringify(loadFormulas()));
const venv = join(ROOT, '.venv/Scripts/python.exe');
const r = spawnSync(existsSync(venv) ? venv : 'python', [join(ROOT, 'verify/run.py'), ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
});
process.exit(r.status ?? 1);
