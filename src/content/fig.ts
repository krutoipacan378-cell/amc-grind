/**
 * Мини-язык чертежей. Координаты математические (y вверх), по строке на элемент:
 *   pt A 0 0 sw            точка с подписью (n ne e se s sw w nw или - без подписи)
 *   dot A                  жирная точка
 *   seg A B [dashed] [accent] [arrow]
 *   bend A B 0.6           дуга-«дорога» с прогибом
 *   poly A B C [fill] [accent] [dashed]
 *   circle O 3 [fill] [accent] [dashed]
 *   ellipse O 3 1 [fill] [accent] [dashed]  круг в перспективе, полуоси по x и y
 *   arc O 3 0 90 [accent]  дуга окружности, углы в градусах
 *   right A B C            прямой угол при B
 *   angle A B C "30°"      дуга угла при B
 *   len A B "13" [n]       подпись отрезка (сторона по желанию)
 *   tick A B 2             штрихи равенства
 *   text 1 2 "ABC"
 *   grid 0 0 4 3           единичная сетка
 */
export type XY = [number, number];
export type Dir = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw';
export interface Style {
  fill?: boolean;
  accent?: boolean;
  dashed?: boolean;
  arrow?: boolean;
}
export type FigItem =
  | { t: 'dot'; p: XY }
  | { t: 'seg'; a: XY; b: XY; s: Style }
  | { t: 'bend'; a: XY; b: XY; h: number; s: Style }
  | { t: 'poly'; pts: XY[]; s: Style }
  | { t: 'circle'; o: XY; r: number; s: Style }
  | { t: 'ellipse'; o: XY; rx: number; ry: number; s: Style }
  | { t: 'arc'; o: XY; r: number; from: number; to: number; s: Style }
  | { t: 'right'; a: XY; b: XY; c: XY }
  | { t: 'angle'; a: XY; b: XY; c: XY; label?: string }
  | { t: 'len'; a: XY; b: XY; label: string; dir?: Dir }
  | { t: 'tick'; a: XY; b: XY; n: number }
  | { t: 'text'; p: XY; label: string; s: Style }
  | { t: 'name'; p: XY; label: string; dir: Dir }
  | { t: 'grid'; a: XY; b: XY };

export interface Fig {
  points: Record<string, XY>;
  items: FigItem[];
}

const DIRS = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];

export function parseFig(src: string): Fig {
  const points: Record<string, XY> = {};
  const items: FigItem[] = [];
  for (const raw of src.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const tok = (line.match(/"[^"]*"|\S+/g) ?? []).map((x) => x);
    const cmd = tok.shift()!;
    const fail = (): never => {
      throw new Error(`Чертёж: не разобрана строка «${line}»`);
    };
    const num = (): number => {
      const v = Number(tok.shift());
      return Number.isFinite(v) ? v : fail();
    };
    const pt = (): XY => points[tok.shift() ?? ''] ?? fail();
    const str = (): string | undefined => (tok[0]?.startsWith('"') ? tok.shift()!.slice(1, -1) : undefined);
    const style = (): Style => {
      const s: Style = {};
      for (const k of tok.splice(0)) {
        if (k === 'fill' || k === 'accent' || k === 'dashed' || k === 'arrow') s[k] = true;
        else fail();
      }
      return s;
    };
    switch (cmd) {
      case 'pt': {
        const name = tok.shift() ?? fail();
        const p: XY = [num(), num()];
        points[name] = p;
        const d = tok.shift() ?? '-';
        if (d !== '-') {
          if (!DIRS.includes(d)) fail();
          items.push({ t: 'name', p, label: name, dir: d as Dir });
        }
        break;
      }
      case 'dot': items.push({ t: 'dot', p: pt() }); break;
      case 'seg': items.push({ t: 'seg', a: pt(), b: pt(), s: style() }); break;
      case 'bend': items.push({ t: 'bend', a: pt(), b: pt(), h: num(), s: style() }); break;
      case 'poly': {
        const pts: XY[] = [];
        while (tok[0] && points[tok[0]]) pts.push(pt());
        if (pts.length < 3) fail();
        items.push({ t: 'poly', pts, s: style() });
        break;
      }
      case 'circle': items.push({ t: 'circle', o: pt(), r: num(), s: style() }); break;
      case 'ellipse': items.push({ t: 'ellipse', o: pt(), rx: num(), ry: num(), s: style() }); break;
      case 'arc': items.push({ t: 'arc', o: pt(), r: num(), from: num(), to: num(), s: style() }); break;
      case 'right': items.push({ t: 'right', a: pt(), b: pt(), c: pt() }); break;
      case 'angle': items.push({ t: 'angle', a: pt(), b: pt(), c: pt(), label: str() }); break;
      case 'len': {
        const a = pt();
        const b = pt();
        const label = str() ?? fail();
        const dir = tok.shift() as Dir | undefined;
        if (dir && !DIRS.includes(dir)) fail();
        items.push({ t: 'len', a, b, label, dir });
        break;
      }
      case 'tick': items.push({ t: 'tick', a: pt(), b: pt(), n: num() }); break;
      case 'text': items.push({ t: 'text', p: [num(), num()], label: str() ?? fail(), s: style() }); break;
      case 'grid': items.push({ t: 'grid', a: [num(), num()], b: [num(), num()] }); break;
      default: fail();
    }
  }
  return { points, items };
}

/**
 * Числовая прямая:
 *   range -4 6
 *   (-1, 4]        промежуток; inf и -inf для лучей
 *   x=2            отдельная точка (●), x!=2 выколотая (○)
 *   ticks 0 1      дополнительные подписи
 */
export interface NumLine {
  range: [number, number];
  intervals: { a: number; b: number; openA: boolean; openB: boolean }[];
  points: { x: number; open: boolean }[];
  ticks: number[];
}

export function parseLine(src: string): NumLine {
  const out: NumLine = { range: [-5, 5], intervals: [], points: [], ticks: [] };
  const val = (s: string) => (s === 'inf' ? Infinity : s === '-inf' ? -Infinity : Number(s));
  for (const raw of src.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const r = /^range\s+(\S+)\s+(\S+)$/.exec(line);
    const t = /^ticks\s+(.+)$/.exec(line);
    const i = /^([([])\s*(\S+)\s*,\s*(\S+?)\s*([)\]])$/.exec(line);
    const p = /^x(!?)=(\S+)$/.exec(line);
    if (r) out.range = [Number(r[1]), Number(r[2])];
    else if (t) out.ticks.push(...t[1]!.split(/\s+/).map(Number));
    else if (i) out.intervals.push({ a: val(i[2]!), b: val(i[3]!), openA: i[1] === '(', openB: i[4] === ')' });
    else if (p) out.points.push({ x: Number(p[2]), open: p[1] === '!' });
    else throw new Error(`Числовая прямая: не разобрана строка «${line}»`);
  }
  const nums = [...out.range, ...out.ticks, ...out.points.map((p) => p.x), ...out.intervals.flatMap((i) => [i.a, i.b])];
  if (nums.some(Number.isNaN)) throw new Error('Числовая прямая: не число');
  return out;
}
