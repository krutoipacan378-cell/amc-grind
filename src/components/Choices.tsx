import { useEffect, useRef } from 'react';
import { LETTERS, type Letter, type Option } from '../content/types.ts';
import { scribble } from '../lib/scribble.ts';
import { Inline } from './Markdown.tsx';
import { PenMark } from './ui.tsx';

const FILL = LETTERS.map((_, i) => scribble(54, 36, i + 21, 13));

/** Число, дробь или корень помещаются в колонку, всё длиннее идёт строками. */
export function needRows(options: Option[]): boolean {
  return options.some((o) => {
    const bare = o.text
      .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a: string, b: string) => (a.length > b.length ? a : b))
      .replace(/\\sqrt/g, '√')
      .replace(/\\(text|left|right|,)|[${}\\ ]/g, '');
    return bare.length > 6;
  });
}

interface Props {
  options: Option[];
  /** null: верный вариант не показывать. */
  answer: Letter | null;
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
      {options.map((o, i) => {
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
            <span className="bubble">
              <svg className="bubble-form" viewBox="-6 -6 66 48" aria-hidden="true">
                <ellipse className="bubble-ring" cx="27" cy="18" rx="26" ry="17" />
                {(state === 'selected' || state === 'correct' || state === 'wrong') && (
                  <g className="bubble-lead"><ellipse cx="27" cy="18" rx="25" ry="16" /><path pathLength={1} d={FILL[i]} /></g>
                )}
              </svg>
              <span>{o.key}</span>
              {(state === 'correct' || state === 'missed') && <PenMark ok />}
              {state === 'wrong' && <PenMark ok={false} />}
            </span>
            <span className="choice-value"><Inline text={o.text} /></span>
            {status && <span className="sr-only">{status}</span>}
          </button>
        );
      })}
    </div>
  );
}

const letterOfCode = (code: string): Letter | undefined => LETTERS.find((l) => code === `Key${l}`);

/** A–E выбирает, Shift+A–E вычёркивает, Enter отвечает. По физической клавише: раскладка не важна. */
export function useAnswerKeys({ picked, pick, toggleOut, submit }: { picked: Letter | null; pick: (k: Letter) => void; toggleOut: (k: Letter) => void; submit: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return;
      if (e.repeat && e.key === 'Enter') return e.preventDefault();
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const k = letterOfCode(e.code);
      if (k) {
        // Иначе Enter нажмёт кнопку, на которой остался фокус, а не ответит
        const on = document.activeElement;
        if (on instanceof HTMLButtonElement && !on.classList.contains('choice')) on.blur();
        return e.shiftKey ? toggleOut(k) : pick(k);
      }
      if (e.key !== 'Enter' || !picked) return;
      const el = (e.target as HTMLElement).closest('a, button');
      // Enter на кнопке срабатывает как нажатие; исключение: уже выбранный вариант
      if (el && el.getAttribute('aria-pressed') !== 'true') return;
      if (el && !el.classList.contains('choice')) return;
      e.preventDefault();
      submit();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });
}
