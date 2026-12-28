import katex from 'katex';
import { memo, type ReactNode } from 'react';
import { Figure } from './Figure.tsx';
import { NumberLine } from './NumberLine.tsx';

const tex = (src: string, displayMode: boolean) =>
  katex.renderToString(src, { displayMode, throwOnError: false, strict: 'ignore' });

/** Формула отдельной строкой. */
export const Math = ({ src, className }: { src: string; className: string }) => (
  <div className={className} dangerouslySetInnerHTML={{ __html: tex(src, true) }} />
);

/** Короткая формула не рвётся между строками: примерная видимая длина без команд TeX. */
const isShort = (t: string) => t.replace(/\\[a-zA-Z]+/g, '.').replace(/[\s{}\\$]/g, '').length <= 18;
/** Скобка с суммой не рвётся посередине: KaTeX не переносит внутри {}. */
const glue = (t: string) => t.replace(/(?<![a-zA-Z\\])\(([^()]{1,24})\)/g, (all, x: string) => {
  const flat = /[+\-]|\\cdot/.test(x) && !/\\(left|right)/.test(x) && x.split('{').length === x.split('}').length;
  return flat ? `{(${x})}` : all;
});
const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const PUNCT = /^[.,;:!?)»]+/;

/** Строка с $формулами$ и **жирным**. */
export function Inline({ text }: { text: string }) {
  // Пара координат не рвётся после запятой
  const parts = text.replace(/\((-?\d+), (-?\d+)\)/g, '($1,\u00a0$2)').split(/(\$[^$]+\$|\*\*.+?\*\*)/g);
  return (
    <>
      {parts.map((p, i): ReactNode => {
        if (p.startsWith('$') && p.length > 1) {
          // знак препинания сразу после формулы не отрывается на новую строку
          const tail = PUNCT.exec(parts[i + 1] ?? '')?.[0];
          const math = <span dangerouslySetInnerHTML={{ __html: tex(glue(p.slice(1, -1)), false) }} />;
          return <span key={i} className={isShort(p) ? 'nowrap' : undefined}>{math}{tail}</span>;
        }
        if (p.startsWith('**') && p.length > 4) return <strong key={i}>{p.slice(2, -2)}</strong>;
        return i > 0 && parts[i - 1]!.startsWith('$') ? p.replace(PUNCT, '') : p;
      })}
    </>
  );
}

type Block =
  | { t: 'fig' | 'line' | 'math' | 'h2' | 'p' | 'ex'; src: string }
  | { t: 'ul'; items: string[] };

function parse(src: string): Block[] {
  return src
    .replace(/\r\n/g, '\n')
    .split(/(```(?:fig|line)\n[\s\S]*?```|\$\$[\s\S]+?\$\$)|\n\s*\n/g)
    .filter((b): b is string => !!b && !!b.trim())
    .map((raw): Block => {
      const b = raw.trim();
      const flat = (s: string) => s.replace(/\n\s*/g, ' ');
      if (b.startsWith('```fig')) return { t: 'fig', src: b.slice(6, -3) };
      if (b.startsWith('```line')) return { t: 'line', src: b.slice(7, -3) };
      if (b.startsWith('$$')) return { t: 'math', src: b.slice(2, -2) };
      if (b.startsWith('## ')) return { t: 'h2', src: b.slice(3) };
      if (b.startsWith('- ')) return { t: 'ul', items: b.split(/\n(?=- )/).map((x) => flat(x.slice(2))) };
      if (b.startsWith('Пример:')) return { t: 'ex', src: upper(flat(b.slice(7).trim())) };
      return { t: 'p', src: flat(b) };
    });
}

const drawing = (b: Block | undefined) =>
  b?.t === 'fig' ? <Figure src={b.src} title="Схема" /> : b?.t === 'line' ? <NumberLine src={b.src} /> : null;

/** Текст задачи, решения, подсказки. */
export const Prose = memo(function Prose({ src, lang }: { src: string; lang?: string }) {
  return (
    <div className="text prose" lang={lang}>
      {parse(src).map((b, i) => {
        if (b.t === 'ul') return <ul key={i}>{b.items.map((x, j) => <li key={j}><Inline text={x} /></li>)}</ul>;
        if (b.t === 'math') return <div key={i} className="formula-plain" dangerouslySetInnerHTML={{ __html: tex(b.src, true) }} />;
        if (b.t === 'fig' || b.t === 'line') return <div key={i}>{drawing(b)}</div>;
        return <p key={i}><Inline text={b.src} /></p>;
      })}
    </div>
  );
});

/** Конспект: формула, её пример и схема к примеру стоят в одном блоке. */
export const Notes = memo(function Notes({ src }: { src: string }) {
  const blocks = parse(src);
  const out: ReactNode[] = [];
  let sec = 0;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]!;
    const key = i;
    if (b.t === 'h2') out.push(<h2 key={key} id={`sec-${++sec}`} tabIndex={-1}><Inline text={b.src} /></h2>);
    else if (b.t === 'ul') out.push(...b.items.map((x, j) => <p key={`${key}-${j}`} className="rule"><Inline text={x} /></p>));
    else if (b.t === 'p') out.push(<p key={key} className="rule"><Inline text={b.src} /></p>);
    else {
      const math = b.t === 'math' ? b : undefined;
      if (math) i++;
      const ex = blocks[i]?.t === 'ex' ? (blocks[i] as { src: string }) : undefined;
      const pic = drawing(ex ? blocks[i + 1] : blocks[i]);
      if (ex && pic) i++;
      if (!ex && !pic) i--;
      out.push(
        <div key={key} className="formula">
          {math && <div className="formula-main" dangerouslySetInnerHTML={{ __html: tex(math.src, true) }} />}
          {(ex || pic) && <div className="example">{ex && <p><b>Пример.</b> <Inline text={ex.src} /></p>}{pic}</div>}
        </div>,
      );
    }
  }
  return <>{out}</>;
});

/** Подразделы конспекта для оглавления. */
export const sections = (src: string): string[] => parse(src).flatMap((b) => (b.t === 'h2' ? [b.src] : []));

/** Начало условия одной строкой: по нему задача узнаётся в списке. */
export function Opening({ statement }: { statement: string }) {
  return <span className="opening" lang="en"><Inline text={statement.split('\n')[0]!} /></span>;
}
