import { parseLine } from '../content/fig.ts';

const W = 320;
const PAD = 20;
const Y = 30;

export function NumberLine({ src }: { src: string }) {
  const { range: [lo, hi], intervals, points, ticks } = parseLine(src);
  const X = (v: number) => PAD + ((Math.min(Math.max(v, lo), hi) - lo) / (hi - lo)) * (W - 2 * PAD);
  const ends = intervals.flatMap((i) => [{ x: i.a, open: i.openA }, { x: i.b, open: i.openB }]);
  const dots = [...ends.filter((e) => Number.isFinite(e.x)), ...points];
  const labels = [...new Set([...dots.map((d) => d.x), ...ticks])];
  const ints = hi - lo <= 16 ? Array.from({ length: Math.floor(hi) - Math.ceil(lo) + 1 }, (_, i) => Math.ceil(lo) + i) : [];
  const text = [
    ...intervals.map((i) => `промежуток от ${fmt(i.a)} ${i.openA ? 'не включая' : 'включая'} до ${fmt(i.b)} ${i.openB ? 'не включая' : 'включая'}`),
    ...points.map((p) => `точка ${fmt(p.x)} ${p.open ? 'выколота' : 'включена'}`),
  ].join('; ');
  return (
    <svg className="numline" viewBox={`0 0 ${W} 62`} role="img" aria-label={`Числовая прямая: ${text}`}>
      <path d={`M6 ${Y}H${W - 8}`} className="numline-axis" />
      <path d={`M${W - 14} ${Y - 5}L${W - 6} ${Y}L${W - 14} ${Y + 5}`} className="numline-axis" />
      {ints.map((v) => <path key={v} d={`M${X(v)} ${Y - 4}v8`} className="numline-tick" />)}
      {intervals.map((i, k) => (
        <path key={k} d={`M${i.a === -Infinity ? 8 : X(i.a)} ${Y}H${i.b === Infinity ? W - 12 : X(i.b)}`} className="numline-range" />
      ))}
      {dots.map((d, k) => <circle key={k} cx={X(d.x)} cy={Y} r={6} className={d.open ? 'numline-out' : 'numline-in'} />)}
      {labels.map((v) => <text key={v} x={X(v)} y={Y + 26}>{fmt(v)}</text>)}
    </svg>
  );
}

const fmt = (v: number) => (v === Infinity ? '+∞' : v === -Infinity ? '−∞' : String(v).replace('-', '−'));
