import { useEffect, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import type { BlockId } from '../content/syllabus.ts';
import type { ProblemStatus } from '../lib/stats.ts';
import { dueReviews } from '../lib/stats.ts';
import { dayOf, isSaveFailed, useStore } from '../lib/store.ts';

const PATHS = {
  today: 'M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4',
  map: 'M3.5 6a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M3.5 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M5 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0M12 6h8M12 12h8M12 18h8',
  train: 'M4.5 13.5a7.5 7.5 0 1 0 15 0 7.5 7.5 0 1 0-15 0M12 13.5V9M9.5 2.5h5M18.5 6.5l1.5-1.5',
  errors: 'M20 12a8 8 0 1 1-2.6-5.9M20 3v4.5h-4.5M9.5 9.5l5 5m0-5-5 5',
  more: 'M4 7h16M4 12h16M4 17h10',
  back: 'M14.5 5.5 8 12l6.5 6.5',
  chev: 'M6 9.5l6 6 6-6',
  strike: 'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M3.5 20.5l17-17',
  figure: 'M4 19.5h16L4 5.5zM4 16h3.5v3.5',
  ok: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M7.5 12.5l3 3 6-6.5',
  bad: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8.5 8.5l7 7m0-7-7 7',
  hint: 'M9 18h6M10 21h4M12 3a6.5 6.5 0 0 0-3.8 11.8c.5.4.8 1 .8 1.7h6c0-.7.3-1.3.8-1.7A6.5 6.5 0 0 0 12 3z',
};

export function Icon({ name, className }: { name: keyof typeof PATHS; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

export const blockAttr: Record<BlockId, string> = { cp: 'cp', nt: 'nt', al: 'alg', ge: 'geo' };

export function BlockSign({ block, small }: { block: BlockId; small?: boolean }) {
  const inner = {
    cp: <><circle cx="18" cy="18" r="15.5" /><text x="18" y="23">n!</text></>,
    nt: <><rect x="3" y="3" width="30" height="30" rx="2" /><path d="M11 12.5h14M11 18h14M11 23.5h14" /></>,
    al: <><path d="M18 1.5 34.5 18 18 34.5 1.5 18z" /><text x="18" y="22.5">x</text></>,
    ge: <><path d="M4 31h28L4 5z" /><path d="M4 25h6v6" /></>,
  }[block];
  return (
    <svg className={`block-sign${small ? ' block-sign--sm' : ''}`} data-block={blockAttr[block]} viewBox="0 0 36 36" aria-hidden="true">
      {inner}
    </svg>
  );
}

const NAV = [
  ['/', 'today', 'Сегодня'],
  ['/map', 'map', 'Карта'],
  ['/train', 'train', 'Тренировка'],
  ['/mistakes', 'errors', 'Ошибки'],
  ['/more', 'more', 'Ещё'],
] as const;

export function Shell({ title, focus, read, children }: { title: string; focus?: boolean; read?: boolean; children: ReactNode }) {
  const s = useStore();
  const due = dueReviews(s, dayOf(Date.now())).length;
  useEffect(() => {
    document.title = `${title} | AMC Grind`;
  }, [title]);
  return (
    <div className={focus ? 'app app--focus' : 'app'}>
      <nav className="nav" aria-label="Разделы">
        <NavLink className="brand" to="/">AMC Grind</NavLink>
        <ul className="nav-list">
          {NAV.map(([to, icon, label]) => (
            <li key={to}>
              <NavLink className="nav-link" to={to} end={to === '/'}>
                <Icon name={icon} />
                <span>{label}</span>
                {icon === 'errors' && due > 0 && <span className="nav-count" aria-label={`${due} на сегодня`}>{due}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <main className={read ? 'main main--read' : 'main'}>
        {isSaveFailed() && (
          <div className="panel panel--bad" role="alert">
            <p>Браузер не даёт сохранить прогресс. Скачай его файлом в разделе «Ещё», чтобы не потерять.</p>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}

const DOT: Record<ProblemStatus, string | undefined> = { new: undefined, clean: 'clean', solved: 'helped', failed: 'failed' };

export function Dots({ items, block, current }: { items: ProblemStatus[]; block: BlockId; current?: number }) {
  const n = (k: ProblemStatus) => items.filter((x) => x === k).length;
  const label =
    (current === undefined ? '' : `Задача ${current + 1} из ${items.length}. `) +
    `Чисто: ${n('clean')}, с ошибкой или подсказкой: ${n('solved')}, не решено: ${n('failed')}, впереди: ${n('new')}`;
  return (
    <span className="dots" data-block={blockAttr[block]} role="img" aria-label={label}>
      {items.map((x, i) => <span key={i} className="dot" data-state={i === current ? 'current' : DOT[x]} />)}
    </span>
  );
}

/** 1 задача, 2 задачи, 5 задач */
export function plural(n: number, one: string, few: string, many: string): string {
  const a = n % 10;
  const b = n % 100;
  return `${n} ${a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many}`;
}
