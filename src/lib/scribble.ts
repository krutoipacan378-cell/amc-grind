/** Детерминированный генератор: один и тот же кружок всегда закрашен одинаково. */
function random(seed: number) {
  let s = (seed * 7919 + 13) | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Карандашная штриховка внутри овала w×h: непрерывный зигзаг, как рука закрашивает кружок в бланке.
 * from..to: какая часть овала закрыта (-1..1 поперёк штриха).
 */
export function scribble(w: number, h: number, seed: number, lines: number, from = -0.9, to = 0.9): string {
  const r = random(seed);
  const a = -0.95 + (r() - 0.5) * 0.24;
  const [ca, sa] = [Math.cos(a), Math.sin(a)];
  const at = (x: number, y: number) =>
    `${(w / 2 + ((x * ca - y * sa) * w) / 2).toFixed(1)} ${(h / 2 + ((x * sa + y * ca) * h) / 2).toFixed(1)}`;
  let d = '';
  for (let i = 0; i <= lines; i++) {
    const t = from + ((to - from) * i) / lines + (r() - 0.5) * 0.06;
    const reach = Math.sqrt(Math.max(0, 1 - t * t)) * (0.86 + r() * 0.16) + 0.03;
    const x = i % 2 ? reach : -reach;
    d += i ? `Q${at(x * 0.1 + (r() - 0.5) * 0.2, t - 1 / lines)} ${at(x, t)}` : `M${at(x, t)}`;
  }
  return d;
}
