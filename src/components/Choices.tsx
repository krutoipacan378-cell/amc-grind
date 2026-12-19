import { useRef } from 'react';
import { LETTERS, type Letter, type Option } from '../content/types.ts';
import { Inline } from './Markdown.tsx';

/** Число, дробь или корень помещаются в колонку, всё длиннее идёт строками. */
export function needRows(options: Option[]): boolean {
  return options.some((o) => {
    const bare = o.text
      .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a: string, b: string) => (a.length > b.length ? a : b))
      .replace(/\\(text|left|right|sqrt|,)|[${}\\ ]/g, '');
    return bare.length > 6;
  });
}

interface Props {
  options: Option[];
  answer: Letter;
  picked: Letter | null;
  out: ReadonlySet<Letter>;
  wrong: ReadonlySet<Letter>;
  solved: boolean;
  locked: boolean;
  onTap: (k: Letter) => void;
  onOut: (k: Letter) => void;
}

export function Choices({ options, answer, picked, out, wrong, solved, locked, onTap, onOut }: Props) {
  const timer = useRef(0);
  const held = useRef(false);
  const release = () => clearTimeout(timer.current);
  return (
    <div className={needRows(options) ? 'choices choices--rows' : 'choices'} role="group" aria-label="Варианты ответа">
      {options.map((o) => {
        const isWrong = wrong.has(o.key);
        const state = solved && o.key === answer ? 'correct' : isWrong ? 'wrong' : locked && o.key === answer ? 'missed' : picked === o.key ? 'selected' : 'idle';
        const status = state === 'correct' ? ', верно' : state === 'wrong' ? ', неверно' : state === 'missed' ? ', верный ответ' : out.has(o.key) ? ', вычеркнут' : '';
        return (
          <button
            key={o.key}
            type="button"
            className="choice"
            data-state={state}
            data-out={out.has(o.key) && !isWrong && !locked ? '' : undefined}
            aria-pressed={picked === o.key}
            disabled={locked || isWrong}
            onPointerDown={() => {
              held.current = false;
              timer.current = window.setTimeout(() => {
                held.current = true;
                onOut(o.key);
              }, 450);
            }}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
            onContextMenu={(e) => e.preventDefault()}
            onClick={() => {
              if (held.current) held.current = false;
              else onTap(o.key);
            }}
          >
            <span className="bubble">{o.key}</span>
            <span className="choice-value"><Inline text={o.text} /></span>
            {status && <span className="sr-only">{status}</span>}
          </button>
        );
      })}
    </div>
  );
}

export const letterOfCode = (code: string): Letter | undefined => LETTERS.find((l) => code === `Key${l}`);
