import { useMemo, type ReactNode } from 'react';
import { parseFig, type Dir, type Fig, type FigItem, type Style, type XY } from '../content/fig.ts';

const DIR: Record<Dir, XY> = {
  n: [0, -1], ne: [0.75, -0.75], e: [1, 0], se: [0.75, 0.75],
  s: [0, 1], sw: [-0.75, 0.75], w: [-1, 0], nw: [-0.75, -0.75],
};
const MAX_W = 270;
const MAX_H = 230;
const PAD = 32;

const bendCtrl = (a: XY, b: XY, h: number): XY => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(a[0] + b[0]) / 2 - ((b[1] - a[1]) / len) * 2 * h, (a[1] + b[1]) / 2 + ((b[0] - a[0]) / len) * 2 * h];
};

/** Точки, по которым считаются границы чертежа. */
function extent(it: FigItem): XY[] {
  switch (it.t) {
    case 'seg': case 'len': case 'tick': case 'grid': return [it.a, it.b];
    case 'bend': {
      const c = bendCtrl(it.a, it.b, it.h);
      return [it.a, it.b, [(it.a[0] + it.b[0]) / 4 + c[0] / 2, (it.a[1] + it.b[1]) / 4 + c[1] / 2]];
    }
    case 'poly': return it.pts;
    case 'circle': return [[it.o[0] - it.r, it.o[1] - it.r], [it.o[0] + it.r, it.o[1] + it.r]];
    case 'ellipse': return [[it.o[0] - it.rx, it.o[1] - it.ry], [it.o[0] + it.rx, it.o[1] + it.ry]];
    case 'arc': {
      const n = 24;
      return Array.from({ length: n + 1 }, (_, i): XY => {
        const t = ((it.from + ((it.to - it.from) * i) / n) * Math.PI) / 180;
        return [it.o[0] + it.r * Math.cos(t), it.o[1] + it.r * Math.sin(t)];
      });
    }
    case 'right': case 'angle': return [it.b];
    case 'dot': case 'text': case 'name': return [it.p];
  }
}

const cls = (s: Style) => (s.dashed ? 'fig-aux' : s.accent ? 'fig-accent' : 'fig-line');
/** Заливка рисуется отдельным контуром под линией. */
const shape = (key: number, s: Style, draw: (c: string) => ReactNode) => (
  <g key={key}>{s.fill && draw('fig-fill')}{draw(cls(s))}</g>
);

export function Figure({ src, title }: { src: string; title: string }) {
  const view = useMemo(() => layout(parseFig(src)), [src]);
  return (
    <svg className="fig" viewBox={`0 0 ${view.w} ${view.h}`} role="img" aria-label={title}>
      <defs>
        <marker id="fig-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
          <path d="M0 0 8 4 0 8z" className="fig-arrowhead" />
        </marker>
      </defs>
      {view.nodes}
    </svg>
  );
}

function layout(fig: Fig) {
  const pts = fig.items.flatMap(extent);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min(MAX_W / (x1 - x0 || 1), MAX_H / (y1 - y0 || 1));
  const P = (p: XY): XY => [PAD + (p[0] - x0) * k, PAD + (y1 - p[1]) * k];
  const S = (p: XY) => P(p).map((v) => v.toFixed(1)).join(' ');
  const centre = P([(x0 + x1) / 2, (y0 + y1) / 2]);

  // подписи рисуются последними, поверх линий
  const order = (t: FigItem['t']) => (t === 'grid' ? 0 : t === 'dot' ? 2 : t === 'name' || t === 'len' || t === 'text' ? 3 : 1);
  const items = [...fig.items].sort((a, b) => order(a.t) - order(b.t));

  const label = (key: number, p: XY, text: string, accent = false, className = 'fig-num') => (
    <text key={key} x={p[0]} y={p[1]} className={accent ? `${className} is-accent` : className}>
      {text}
    </text>
  );

  const nodes = items.map((it, i) => {
    switch (it.t) {
      case 'grid': {
        const lines = [];
        for (let x = it.a[0]; x <= it.b[0]; x++) lines.push(`M${S([x, it.a[1]])}L${S([x, it.b[1]])}`);
        for (let y = it.a[1]; y <= it.b[1]; y++) lines.push(`M${S([it.a[0], y])}L${S([it.b[0], y])}`);
        return <path key={i} d={lines.join('')} className="fig-grid" />;
      }
      case 'seg': return <path key={i} d={`M${S(it.a)}L${S(it.b)}`} className={cls(it.s)} markerEnd={it.s.arrow ? 'url(#fig-arrow)' : undefined} />;
      case 'bend': return <path key={i} d={`M${S(it.a)}Q${S(bendCtrl(it.a, it.b, it.h))} ${S(it.b)}`} className={cls(it.s)} />;
      case 'poly': return shape(i, it.s, (c) => <path key={c} d={`M${it.pts.map(S).join('L')}Z`} className={c} />);
      case 'circle': {
        const c = P(it.o);
        return shape(i, it.s, (k2) => <circle key={k2} cx={c[0]} cy={c[1]} r={it.r * k} className={k2} />);
      }
      case 'ellipse': {
        const c = P(it.o);
        return shape(i, it.s, (k2) => <ellipse key={k2} cx={c[0]} cy={c[1]} rx={it.rx * k} ry={it.ry * k} className={k2} />);
      }
      case 'arc': {
        const e = extent(it);
        const big = Math.abs(it.to - it.from) > 180 ? 1 : 0;
        const r = (it.r * k).toFixed(1);
        return <path key={i} d={`M${S(e[0]!)}A${r} ${r} 0 ${big} ${it.to > it.from ? 0 : 1} ${S(e.at(-1)!)}`} className={cls(it.s)} />;
      }
      case 'right': {
        const b = P(it.b);
        const u = unit(b, P(it.a));
        const v = unit(b, P(it.c));
        const q = 11;
        return (
          <path key={i} className="fig-mark" d={`M${b[0] + u[0] * q} ${b[1] + u[1] * q}l${v[0] * q} ${v[1] * q}L${b[0] + v[0] * q} ${b[1] + v[1] * q}`} />
        );
      }
      case 'angle': {
        const b = P(it.b);
        const u = unit(b, P(it.a));
        const v = unit(b, P(it.c));
        const r = 22;
        const sweep = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0;
        const m = unit([0, 0], [u[0] + v[0], u[1] + v[1]]);
        return (
          <g key={i}>
            <path className="fig-mark" d={`M${b[0] + u[0] * r} ${b[1] + u[1] * r}A${r} ${r} 0 0 ${sweep} ${b[0] + v[0] * r} ${b[1] + v[1] * r}`} />
            {it.label && label(0, [b[0] + m[0] * (r + 17), b[1] + m[1] * (r + 17)], it.label)}
          </g>
        );
      }
      case 'tick': {
        const a = P(it.a);
        const b = P(it.b);
        const u = unit(a, b);
        const m: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const d = Array.from({ length: it.n }, (_, j) => {
          const o = (j - (it.n - 1) / 2) * 5;
          const c: XY = [m[0] + u[0] * o, m[1] + u[1] * o];
          return `M${c[0] - u[1] * 6} ${c[1] + u[0] * 6}L${c[0] + u[1] * 6} ${c[1] - u[0] * 6}`;
        });
        return <path key={i} d={d.join('')} className="fig-mark" />;
      }
      case 'dot': {
        const c = P(it.p);
        return <circle key={i} cx={c[0]} cy={c[1]} r={4} className="fig-dot" />;
      }
      case 'name': {
        const c = P(it.p);
        const d = DIR[it.dir];
        return label(i, [c[0] + d[0] * 18, c[1] + d[1] * 18], it.label, false, 'fig-label');
      }
      case 'len': {
        const a = P(it.a);
        const b = P(it.b);
        const m: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        let d: XY;
        if (it.dir) d = DIR[it.dir];
        else {
          const u = unit(a, b);
          d = [-u[1], u[0]];
          if ((m[0] + d[0] - centre[0]) ** 2 + (m[1] + d[1] - centre[1]) ** 2 < (m[0] - centre[0]) ** 2 + (m[1] - centre[1]) ** 2) d = [-d[0], -d[1]];
        }
        const off = 14 + it.label.length * 3 * Math.abs(d[0]);
        return label(i, [m[0] + d[0] * off, m[1] + d[1] * off], it.label);
      }
      case 'text': return label(i, P(it.p), it.label, it.s.accent);
    }
  });
  return { nodes, w: Math.round((x1 - x0) * k + 2 * PAD), h: Math.round((y1 - y0) * k + 2 * PAD) };
}

function unit(a: XY, b: XY): XY {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
}
