import { useEffect, useLayoutEffect, type CSSProperties, type ReactNode } from 'react';
import { Link as RouterLink, NavLink, useLocation, type LinkProps } from 'react-router-dom';
import { topicBySlug, type BlockId } from '../content/syllabus.ts';
import { scribble } from '../lib/scribble.ts';
import { dueReviews, weeks, type ProblemStatus } from '../lib/stats.ts';
import { dayOf, isSaveFailed, useStore } from '../lib/store.ts';

/** Ссылка, при которой лист и заголовок переезжают на новый экран, а не мигают. */
export const Link = (p: LinkProps) => <RouterLink viewTransition {...p} />;

const PATHS = {
  today: 'M5 5.5h14v14H5zM5 10h14M9 3v4M15 3v4',
  map: 'M4 6.5h5M4 12h5M4 17.5h5M13 6.5h7M13 12h7M13 17.5h7',
  formulas: 'M18 7.5V5H6.5l6.5 7-6.5 7H18v-2.5',
  exam: 'M12 9v4.5l3 2M12 21a7.8 7.8 0 1 0 0-15.6A7.8 7.8 0 0 0 12 21zM9 2.5h6',
  errors: 'M20 12a8 8 0 1 1-2.6-5.9M20 3v4.5h-4.5',
  more: 'M4 7h16M4 12h16M4 17h10',
  back: 'M14.5 5 7.5 12l7 7',
  chev: 'M6 9.5l6 6 6-6',
  strike: 'M4 17 20 7M6 7.5c3-2 9-2 12 0 3 2.5 3 6.5 0 9-3 2-9 2-12 0-3-2.5-3-6.5 0-9z',
  figure: 'M4 19.5h16L4 5.5zM4 16h3.5v3.5',
  hint: 'M9 18h6M10 21h4M12 3a6.5 6.5 0 0 0-3.8 11.8c.5.4.8 1 .8 1.7h6c0-.7.3-1.3.8-1.7A6.5 6.5 0 0 0 12 3z',
};

export function Icon({ name, className }: { name: keyof typeof PATHS; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

/** Пометка ручкой: галочка или крест, рисуется штрихом. */
export function PenMark({ ok }: { ok: boolean }) {
  return (
    <svg className={ok ? 'pen pen--ok' : 'pen pen--bad'} viewBox="0 0 40 32" aria-hidden="true">
      {ok
        ? ['pen-halo', 'pen-ink'].map((c) => <path key={c} className={c} pathLength={1} d="M4 18.500c3.5 2 6 5.2 8 9.500C17 18 25 8.5 37 3" />)
        : <><path pathLength={1} d="M7 4.500c7 6 16 14.5 25 23.5" /><path pathLength={1} d="M32.5 3C25 9.5 15 18 6.5 28.5" /></>}
    </svg>
  );
}

/* ---- Кружки бланка ---- */

const FULL = Array.from({ length: 11 }, (_, i) => scribble(20, 14, i + 3, 7));
const HALF = Array.from({ length: 5 }, (_, i) => scribble(20, 14, i + 40, 3, -0.85, -0.12));

export type Mark = 'open' | 'clean' | 'helped' | 'failed' | 'current';

/** Маленький овал бланка. Печать цветом блока, закраска карандашом, крест ручкой. */
export function Oval({ mark, seed = 0 }: { mark: Mark; seed?: number }) {
  return (
    <svg className="oval" data-mark={mark} viewBox="-2 -2 24 18" style={{ '--i': seed } as CSSProperties} aria-hidden="true">
      <ellipse cx="10" cy="7" rx="9" ry="6" />
      {mark === 'clean' && <path pathLength={1} d={FULL[seed % FULL.length]} />}
      {mark === 'helped' && <path pathLength={1} d={HALF[seed % HALF.length]} />}
      {mark === 'failed' && <path pathLength={1} className="oval-x" d="M4 1.5 16 12.500M16 1.5 4 12.5" />}
    </svg>
  );
}

export const MARK: Record<ProblemStatus, Mark> = { new: 'open', clean: 'clean', solved: 'helped', failed: 'failed' };

export function Ovals({ items, current, from = 0 }: { items: ProblemStatus[]; current?: number; from?: number }) {
  const n = (k: ProblemStatus) => items.filter((x) => x === k).length;
  const label =
    (current === undefined ? '' : `Задача ${current + 1} из ${items.length}. `) +
    `Чисто: ${n('clean')}, с ошибкой или подсказкой: ${n('solved')}, не решено: ${n('failed')}, впереди: ${n('new')}`;
  return (
    <span className="ovals" role="img" aria-label={label}>
      {items.map((x, i) => <Oval key={i} mark={i === current && x === 'new' ? 'current' : MARK[x]} seed={from + i} />)}
    </span>
  );
}

/** Трудность в номерах настоящего AMC 10. */
export function Level({ n }: { n: number }) {
  return <p className="level" data-level={n <= 10 ? 1 : n <= 20 ? 2 : 3}><i /><i /><i />Сложность: как #{n}<span> на AMC 10</span></p>;
}

/* ---- Каркас ---- */

export const blockAttr: Record<BlockId, string> = { cp: 'cp', nt: 'nt', al: 'al', ge: 'ge' };

const NAV = [
  ['/', 'today', 'Сегодня'],
  ['/map', 'map', 'Карта'],
  ['/train', 'exam', 'Режимы'],
  ['/formulas', 'formulas', 'Формулы'],
  ['/mistakes', 'errors', 'Ошибки'],
  ['/more', 'more', 'Ещё'],
] as const;

/** Дорожка меток по краю бланка: одна метка на неделю до экзамена. */
function WeekTrack() {
  const s = useStore();
  const { list, left } = weeks(s.attempts, dayOf(Date.now()));
  if (left <= 0) return null;
  const busy = list.filter((w) => w === 'done').length;
  return (
    <div className="track" role="img" aria-label={`Недели до ноября 2027. Прошло с занятиями: ${busy}, осталось: ${left}`}>
      {list.map((w, i) => <i key={i} data-week={w} data-now={i === list.length - left ? '' : undefined} />)}
    </div>
  );
}

interface ShellProps {
  title: string;
  block?: BlockId;
  /** Шапка экрана задачи вместо навигации. */
  focus?: ReactNode;
  /** Заголовок на цветном поле. Лист под ним заходит на поле краем. */
  head?: ReactNode;
  /** Содержимое начинается под полем, а не поверх него. */
  flat?: boolean;
  children: ReactNode;
}

/** Самый первый экран фокус не трогает. */
let opened = false;

export function Shell({ title, block, focus, head, flat, children }: ShellProps) {
  const s = useStore();
  const { pathname } = useLocation();
  // Экраны без своего пункта меню подсвечивают тот, из которого открываются
  const here = pathname.startsWith('/topic/') ? '/map' : /^\/(mock|speed|paper)\//.test(pathname) ? '/train' : pathname === '/glossary' ? '/more' : '';
  const today = dayOf(Date.now());
  const due = dueReviews(s, today).length;
  const { left } = weeks(s.attempts, today);
  // Краска всего приложения: блок открытой темы, на общих экранах блок, где ты сейчас занимаешься
  const ink = blockAttr[block ?? topicBySlug(s.last ?? '')?.block ?? 'cp'];
  useEffect(() => {
    document.title = `${title} | AMC Grind`;
  }, [title]);
  useEffect(() => {
    // Кнопка, по которой пришли, исчезла вместе с экраном: чтение и Tab продолжаются с заголовка
    if (opened && (!document.activeElement || document.activeElement === document.body)) {
      const h1 = document.querySelector('h1');
      if (h1) h1.tabIndex = -1;
      h1?.focus({ preventScroll: true });
    }
    opened = true;
  }, [pathname]);
  useLayoutEffect(() => {
    document.documentElement.dataset.block = ink;
  }, [ink]);
  useEffect(() => {
    // Панель браузера на телефоне того же цвета, что шапка
    const paint = () => {
      const band = document.querySelector('.band');
      if (band) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(band).backgroundColor);
    };
    const dark = matchMedia('(prefers-color-scheme: dark)');
    paint();
    dark.addEventListener('change', paint);
    return () => dark.removeEventListener('change', paint);
  }, [ink, s.settings.theme]);
  return (
    <div className={focus ? 'app app--focus' : 'app'}>
      <svg className="defs" aria-hidden="true">
        {/* Зерно грифеля: бумага слегка просвечивает сквозь штрих */}
        <filter id="graphite" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency=".9 .6" numOctaves="2" seed="4" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.5 0 0 0 .2" />
          <feComposite in="SourceGraphic" operator="in" />
        </filter>
      </svg>
      <header className="band">
        {focus ?? (
          <>
            <WeekTrack />
            <div className="band-row">
              <NavLink className="brand" to="/" viewTransition>AMC Grind</NavLink>
              <nav className="nav" aria-label="Разделы">
                {NAV.map(([to, icon, label]) => (
                  <NavLink key={to} className="nav-link" to={to} end={to === '/'} viewTransition data-here={to === here ? '' : undefined}>
                    <Icon name={icon} />
                    <span>{label}</span>
                    {icon === 'errors' && due > 0 && <span className="nav-count" aria-label={`${due} на сегодня`}>{due}</span>}
                  </NavLink>
                ))}
              </nav>
              {left > 0 && <p className="band-left">{plural(left, 'неделя', 'недели', 'недель')}<span> до ноября 2027</span></p>}
            </div>
            {head && <div className="band-head">{head}</div>}
          </>
        )}
      </header>
      <main className={head ? (flat ? 'main main--flat' : 'main main--lap') : 'main'}>
        {isSaveFailed() && (
          <div className="alert" role="alert">
            <p>Браузер не даёт сохранить прогресс. Скачай его файлом в разделе «Ещё», чтобы не потерять.</p>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}

/** Шапка экрана задачи: дорожка меток показывает задачи набора. */
export function FocusBand({ back, backLabel, title, note, marks, at }: { back: string; backLabel: string; title: string; note?: string; marks: ProblemStatus[]; at: number }) {
  return (
    <>
      <div className="track track--set" aria-hidden="true">
        {marks.map((m, i) => <i key={i} data-mark={MARK[m]} data-at={i === at ? '' : undefined} />)}
      </div>
      <div className="band-row">
        <Link className="band-back" to={back} aria-label={backLabel}><Icon name="back" /></Link>
        <h1 className="band-title" tabIndex={-1}>{title}</h1>
        {note && <p className="band-left">{note}</p>}
      </div>
    </>
  );
}

/** 1 задача, 2 задачи, 5 задач */
export function plural(n: number, one: string, few: string, many: string): string {
  const a = n % 10;
  const b = n % 100;
  return `${n} ${a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many}`;
}
