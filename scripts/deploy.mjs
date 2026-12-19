// Публикует dist/ в ветку gh-pages (она целиком собирается заново, руками её не правят).
import { execFileSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './load-content.mjs';

const dist = join(ROOT, 'dist');
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();

const remote = git(ROOT, 'remote', 'get-url', 'origin');
const name = git(ROOT, 'config', 'user.name');
const email = git(ROOT, 'config', 'user.email');
writeFileSync(join(dist, '.nojekyll'), '');
rmSync(join(dist, '.git'), { recursive: true, force: true });
git(dist, 'init', '-q', '-b', 'gh-pages');
git(dist, 'config', 'user.name', name);
git(dist, 'config', 'user.email', email);
git(dist, 'add', '-A');
git(dist, 'commit', '-q', '-m', `Сборка ${git(ROOT, 'rev-parse', '--short', 'HEAD')}`);
git(dist, 'push', '-q', '-f', remote, 'gh-pages');
rmSync(join(dist, '.git'), { recursive: true, force: true });
console.log('Опубликовано в gh-pages');
