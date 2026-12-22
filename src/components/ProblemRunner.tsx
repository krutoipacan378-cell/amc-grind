import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Letter, Problem } from '../content/types.ts';
import { applyAttempt, applySolved, dayOf, getState, update } from '../lib/store.ts';
import { Choices, letterOfCode, needRows } from './Choices.tsx';
import { Figure } from './Figure.tsx';
import { Prose } from './Markdown.tsx';
import { Scratch } from './Scratch.tsx';
import { Icon, Level, PenMark } from './ui.tsx';

const AUTO_NEXT_MS = 2500;

interface Props {
  problem: Problem;
  mode: 'practice' | 'review';
  nextLabel: string;
  /** Последняя задача набора: сама не перелистывается. */
  last: boolean;
  /** Номер, крупно на полях. */
  num: number;
  /** Вариант, выбранный ещё на экране «Сегодня». */
  initial?: Letter;
  onNext: () => void;
}

/** Одна задача в практике. Родитель ставит key={problem.id}, чтобы состояние начиналось заново. */
export function ProblemRunner({ problem, mode, nextLabel, last, num, initial, onNext }: Props) {
  const [picked, setPicked] = useState<Letter | null>(initial ?? null);
  const [out, setOut] = useState<ReadonlySet<Letter>>(new Set());
  const [wrong, setWrong] = useState<Letter[]>([]);
  const [solved, setSolved] = useState(false);
  const [hint, setHint] = useState(false);
  const [solution, setSolution] = useState(false);
  const [strike, setStrike] = useState(false);
  const [started] = useState(() => Date.now());
  const [repeat] = useState(() => getState().attempts.some((a) => a.p === problem.id && dayOf(a.t) === dayOf(Date.now())));
  const [ask, setAsk] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const feedback = useRef<HTMLElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  const auto = useRef(0);
  const lastWrong = wrong.at(-1);
  const locked = solved || solution;

  const record = (clean: boolean, ok: boolean, choice?: Letter) =>
    update((s) =>
      applyAttempt(s, {
        p: problem.id, level: problem.level, t: Date.now(), clean, solved: ok, ms: Date.now() - started, mode,
        ...(choice ? { wrong: choice } : {}),
      }),
    );

  const toggleOut = (k: Letter) => {
    if (locked || wrong.includes(k)) return;
    const next = new Set(out);
    if (!next.delete(k)) next.add(k);
    setOut(next);
    if (picked === k) setPicked(null);
  };
  const pick = (k: Letter) => {
    if (locked || wrong.includes(k)) return;
    if (out.has(k)) toggleOut(k);
    setPicked(k);
  };
  const submit = () => {
    if (!picked || locked) return;
    const ok = picked === problem.answer;
    if (!wrong.length) record(ok && !hint, ok, ok ? undefined : picked);
    if (ok) {
      if (wrong.length && !repeat) update((s) => applySolved(s, problem.id));
      setSolved(true);
      if (!last && getState().settings.autoNext) {
        setWaiting(true);
        auto.current = window.setTimeout(onNext, AUTO_NEXT_MS);
      }
    } else {
      setWrong([...wrong, picked]);
    }
    setPicked(null);
    setAsk(false);
  };
  const stay = () => {
    clearTimeout(auto.current);
    setWaiting(false);
  };
  const showSolution = () => {
    stay();
    setSolution(true);
  };

  useEffect(() => {
    document.querySelector('h1')?.focus({ preventScroll: true });
    return () => clearTimeout(auto.current);
  }, []);
  // Любое действие отменяет автопереход: ученик хочет остаться на задаче
  useEffect(() => {
    if (!waiting) return;
    const events = ['pointerdown', 'wheel', 'keydown'] as const;
    events.forEach((e) => document.addEventListener(e, stay, { passive: true }));
    return () => events.forEach((e) => document.removeEventListener(e, stay));
  }, [waiting]);
  // Показать то, что появилось последним, если оно не помещается между верхом экрана и доком
  useEffect(() => {
    const box = feedback.current;
    const el = box?.querySelector<HTMLElement>(solution ? '.panel--solution' : '.panel');
    if (!box || !el) return;
    if (solved && !solution) nextBtn.current?.focus({ preventScroll: true });
    else el.querySelector<HTMLElement>('.panel-title')?.focus({ preventScroll: true });
    const d = dock.current!;
    const floor = Math.min(window.innerHeight, getComputedStyle(d).bottom !== 'auto' ? d.getBoundingClientRect().top : Infinity);
    if (el.getBoundingClientRect().top < 0 || box.getBoundingClientRect().bottom > floor) el.scrollIntoView({ block: 'start' });
  }, [wrong.length, solved, solution, hint]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat && e.key === 'Enter') return e.preventDefault();
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const k = letterOfCode(e.code);
      if (k) return e.shiftKey ? toggleOut(k) : pick(k);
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

  const hintOnly = !hint && !wrong.length && !locked;
  return (
    <div className="work">
      <div className="booklet">
        <article className="problem">
          <p className="problem-num" aria-hidden="true">{num}</p>
          <div className="problem-body">
            <Level n={problem.level} />
            <Prose src={problem.statement} lang="en" />
            {problem.figure && <FigureToggle src={problem.figure} />}
            {repeat && <p className="muted small">Уже решал сегодня, в статистику не пойдёт.</p>}
            {hintOnly && (
              <p className="hint-ask">
                <button type="button" className="link" onClick={() => setHint(true)}>Подсказка</button>
                {!repeat && <span className="muted small">с ней задача уйдёт на повторение</span>}
              </p>
            )}
          </div>
        </article>

        <section className="feedback" ref={feedback} aria-live="polite">
          {solved && (
            <Panel kind="ok" mark title="Верно">
              {waiting && <p>Следующая откроется сама. Нажми что угодно, чтобы остаться.</p>}
            </Panel>
          )}
          {lastWrong && !solved && (
            <Panel kind="bad" mark={false} title={`Неверно: ${lastWrong}`}>
              <Prose src={problem.options.find((o) => o.key === lastWrong)!.mistake!} />
            </Panel>
          )}
          {(hint || wrong.length > 0) && !solved && (
            <Panel kind="hint" title="Подсказка"><Prose src={problem.hint} /></Panel>
          )}
          {solution ? (
            <Panel kind="solution" title={`Решение. Ответ ${problem.answer}`}><Prose src={problem.solution} /></Panel>
          ) : (
            wrong.length > 0 && !solved && (
              <button type="button" className="btn btn--line" onClick={ask ? showSolution : () => setAsk(true)}>
                {ask ? 'Точно открыть? Ответить уже не получится' : 'Показать решение'}
              </button>
            )
          )}
        </section>
        <Scratch id={problem.id} reading={locked} />
      </div>

      <div ref={dock} className={needRows(problem.options) ? 'dock dock--rows' : 'dock'}>
        <Choices
          options={problem.options} answer={problem.answer} picked={picked} out={out} wrong={new Set(wrong)}
          solved={solved} locked={locked} onTap={strike ? toggleOut : pick} onOut={toggleOut}
        />
        <div className="dock-actions">
          {locked ? (
            <>
              {!solution && <button type="button" className="btn btn--line" onClick={showSolution}>Решение</button>}
              <button type="button" ref={nextBtn} className="btn btn--grow" data-waiting={waiting ? '' : undefined} onClick={onNext}>{nextLabel}</button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn--line" aria-pressed={strike} onClick={() => setStrike(!strike)}><Icon name="strike" />Вычеркнуть</button>
              <button type="button" className="btn btn--grow" disabled={!picked} onClick={submit}>Ответить</button>
            </>
          )}
        </div>
        {!locked && (
          <dl className="dock-keys">
            <div><dt>A–E</dt><dd>выбрать</dd></div>
            <div><dt>Enter</dt><dd>ответить</dd></div>
            <div><dt>Shift + A–E</dt><dd>вычеркнуть</dd></div>
          </dl>
        )}
      </div>
    </div>
  );
}

function Panel({ kind, mark, title, children }: { kind: string; mark?: boolean; title: string; children?: ReactNode }) {
  return (
    <div className={`panel panel--${kind}`}>
      <h2 className="panel-title" tabIndex={-1}>{mark !== undefined && <PenMark ok={mark} />}{title}</h2>
      {children && <div className="panel-body">{children}</div>}
    </div>
  );
}

function FigureToggle({ src }: { src: string }) {
  const [open, setOpen] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) body.current?.scrollIntoView({ block: 'nearest' });
  }, [open]);
  return (
    <div className="figure">
      <button type="button" className="figure-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="figure" />
        <span>{open ? 'Скрыть чертёж' : 'Открыть чертёж'}</span>
        {!open && <span className="muted">сначала нарисуй свой</span>}
      </button>
      {open && <div ref={body} className="figure-body"><Figure src={src} title="Чертёж к задаче" /></div>}
    </div>
  );
}
