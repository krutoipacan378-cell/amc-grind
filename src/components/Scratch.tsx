import { useRef, useState, type PointerEvent } from 'react';

/** Черновик на полях буклета: мышь, палец или стилус пишут карандашом. Живёт, пока открыта задача. */
export function Scratch() {
  const [lines, setLines] = useState<string[]>([]);
  const live = useRef<SVGPathElement>(null);
  const stroke = useRef<{ d: string; x: number; y: number } | null>(null);

  const at = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [Math.round((e.clientX - r.left) * 10) / 10, Math.round((e.clientY - r.top) * 10) / 10] as const;
  };
  const down = (e: PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const [x, y] = at(e);
    stroke.current = { d: `M${x} ${y}l.1 0`, x, y };
    live.current!.setAttribute('d', stroke.current.d);
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const s = stroke.current;
    if (!s) return;
    const [x, y] = at(e);
    if (Math.hypot(x - s.x, y - s.y) < 1.5) return;
    s.d += `Q${s.x} ${s.y} ${(s.x + x) / 2} ${(s.y + y) / 2}`;
    s.x = x;
    s.y = y;
    live.current!.setAttribute('d', s.d);
  };
  const up = () => {
    const s = stroke.current;
    if (!s) return;
    stroke.current = null;
    live.current!.setAttribute('d', '');
    setLines((l) => [...l, s.d]);
  };

  return (
    <div className="scratch">
      <svg onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-hidden="true">
        {lines.map((d, i) => <path key={i} d={d} />)}
        <path ref={live} />
      </svg>
      <div className="scratch-bar">
        <span>Черновик</span>
        {lines.length > 0 && (
          <>
            <button type="button" className="link" onClick={() => setLines(lines.slice(0, -1))}>Убрать штрих</button>
            <button type="button" className="link" onClick={() => setLines([])}>Стереть всё</button>
          </>
        )}
      </div>
    </div>
  );
}
