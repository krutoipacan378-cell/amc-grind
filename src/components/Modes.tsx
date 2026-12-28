import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';

export const MODES = [
  ['/train', 'Экзамен'],
  ['/train/speed', 'Скорость'],
  ['/train/skip', 'Пропуски'],
  ['/train/mix', 'Вперемешку'],
  ['/train/archive', 'Архив'],
] as const;

/** Режимы тренировки вкладками на поле, как в теме. */
export function Modes({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <div className="folder">
      <nav className="tabs tabs--scroll" aria-label="Режимы">
        {MODES.map(([to, name]) => (
          <Link
            key={to} className="tab" to={to} replace viewTransition aria-current={pathname === to ? 'page' : undefined}
            ref={(e) => { if (e && pathname === to) e.parentElement!.scrollLeft = e.offsetLeft - 40; }}
          >{name}</Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
