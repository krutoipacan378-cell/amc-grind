import { useEffect, useRef, useState, type PointerEvent } from 'react';

interface Stroke { d: string; bottom: number }
type Page = Stroke[];

const MAX_PAGES = 9;
/** После первого касания стилусом пишет только он, палец листает страницу. */
let pen = false;
/** Черновики живут, пока открыто приложение: вернулся к задаче, записи на месте. */
const drafts = new Map<string, { pages: Page[]; at: number }>();

/** Черновик на полях буклета: мышь, палец или стилус пишут карандашом на нескольких страницах. */
export function Scratch({ id, reading }: { id: string; reading: boolean }) {
  const [{ pages, at }, setDraft] = useState(() => drafts.get(id) ?? { pages: [[]], at: 0 });
  const live = useRef<SVGPathElement>(null);
  const pan = useRef<number | null>(null);
  const stroke = useRef<{ d: string; x: number; y: number; bottom: number } | null>(null);
  const page = pages[at]!;

  const save = (next: Page[], to = at) => {
    drafts.set(id, { pages: next, at: to });
    setDraft({ pages: next, at: to });
  };
  const write = (p: Page) => save(pages.map((x, i) => (i === at ? p : x)));

  // Ctrl+Z по физической клавише: на русской раскладке это «я»
  useEffect(() => {
    const undo = (e: KeyboardEvent) => {
      if (e.code !== 'KeyZ' || !(e.ctrlKey || e.metaKey) || e.shiftKey || !page.length) return;
      e.preventDefault();
      write(page.slice(0, -1));
    };
    window.addEventListener('keydown', undo);
    return () => window.removeEventListener('keydown', undo);
  });

  const point = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [Math.round((e.clientX - r.left) * 10) / 10, Math.round((e.clientY - r.top) * 10) / 10] as const;
  };
  const down = (e: PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 || stroke.current) return;
    if (e.pointerType === 'pen') pen = true;
    // Когда открыт разбор, палец листает: иначе вместо прокрутки остаётся случайный штрих
    if (e.pointerType === 'touch' && (reading || pen)) {
      if (!reading) pan.current = e.clientY;
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    const [x, y] = point(e);
    stroke.current = { d: `M${x} ${y}l.1 0`, x, y, bottom: y };
    live.current!.setAttribute('d', stroke.current.d);
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (pan.current !== null && e.pointerType === 'touch') {
      window.scrollBy(0, pan.current - e.clientY);
      pan.current = e.clientY;
      return;
    }
    const s = stroke.current;
    if (!s || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const [x, y] = point(e);
    if (Math.hypot(x - s.x, y - s.y) < 1.5) return;
    s.d += `Q${s.x} ${s.y} ${(s.x + x) / 2} ${(s.y + y) / 2}`;
    Object.assign(s, { x, y, bottom: Math.max(s.bottom, y) });
    live.current!.setAttribute('d', s.d);
  };
  const up = () => {
    pan.current = null;
    const s = stroke.current;
    if (!s) return;
    stroke.current = null;
    live.current!.setAttribute('d', '');
    write([...page, { d: s.d, bottom: s.bottom }]);
  };

  return (
    // Разбор ошибки сжимает поле, но написанное должно остаться видно целиком
    <section className="scratch" aria-label="Черновик" style={{ minHeight: Math.max(0, ...page.map((s) => s.bottom)) + 8 }}>
      <svg style={{ touchAction: reading ? 'pan-y' : 'none' }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-hidden="true">
        {page.map((s, i) => <path key={i} d={s.d} />)}
        <path ref={live} />
      </svg>
      <div className="scratch-bar">
        <span className="scratch-name">Черновик</span>
        {page.length > 0 && (
          <>
            <button type="button" className="link" onClick={() => write(page.slice(0, -1))}>Убрать штрих</button>
            <button type="button" className="link" onClick={() => write([])}>Стереть страницу</button>
          </>
        )}
        {page.length === 0 && pages.length > 1 && (
          <button type="button" className="link" onClick={() => save(pages.filter((_, i) => i !== at), Math.max(0, at - 1))}>Убрать страницу</button>
        )}
        <span className="scratch-pages" role="group" aria-label="Страницы черновика">
          {pages.length > 1 && pages.map((_, i) => (
            <button key={i} type="button" aria-label={`Страница ${i + 1}`} aria-current={i === at ? 'page' : undefined} onClick={() => save(pages, i)}>{i + 1}</button>
          ))}
          {pages.length < MAX_PAGES && (
            <button type="button" className="scratch-add" onClick={() => save([...pages, []], pages.length)}>Новая страница</button>
          )}
        </span>
      </div>
    </section>
  );
}
