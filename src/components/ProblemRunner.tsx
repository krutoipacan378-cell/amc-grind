import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Letter, Problem } from '../content/types.ts';
import { applyAttempt, applySolved, dayOf, getState, update } from '../lib/store.ts';
import { Choices, letterOfCode, needRows } from './Choices.tsx';
import { Figure } from './Figure.tsx';
import { Prose } from './Markdown.tsx';
import { Icon } from './ui.tsx';

const AUTO_NEXT_MS = 2500;

interface Props {
  problem: Problem;
  mode: 'practice' | 'review';
  nextLabel: string;
  /** Последняя задача набора: сама не перелистывается. */
  last: boolean;
  onNext: () => void;
}

/** Одна задача в практике. Родитель ставит key={problem.id}, чтобы состояние начиналось заново. */
export function ProblemRunner({ problem, mode, nextLabel, last, onNext }: Props) {
  const [picked, setPicked] = useState<Letter | null>(null);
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
    const floor = Math.min(window.innerHeight, getComputedStyle(d).position === 'sticky' ? d.getBoundingClientRect().top : Infinity);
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

  const part = problem.level <= 10 ? 1 : problem.level <= 20 ? 2 : 3;
  return (
    <>
      <article className="sheet sheet--flat problem">
        <div className="problem-head">
          <span className="level" data-level={part}>Сложность: как #{problem.level} на AMC 10</span>
          {repeat && <span className="muted small">Уже решал сегодня, в статистику не пойдёт</span>}
        </div>
        <Prose src={problem.statement} lang="en" />
        {problem.figure && <FigureToggle src={problem.figure} />}
        {!hint && !wrong.length && !locked && (
          <button type="button" className="btn btn--quiet" onClick={() => setHint(true)}><Icon name="hint" />Подсказка{!repeat && <span className="small" style={{ textAlign: "left" }}>(задача уйдёт на повторение)</span>}</button>
        )}
      </article>

      <section className="feedback" ref={feedback} aria-live="polite">
        {solved && (
          <Panel kind="ok" icon="ok" title="Верно">
            {waiting && <p>Следующая откроется сама. Коснись экрана, чтобы остаться.</p>}
          </Panel>
        )}
        {lastWrong && !solved && (
          <Panel kind="bad" icon="bad" title={`Неверно: ${lastWrong}`}>
            <Prose src={problem.options.find((o) => o.key === lastWrong)!.mistake!} />
          </Panel>
        )}
        {(hint || wrong.length > 0) && !solved && (
          <Panel kind="hint" icon="hint" title="Подсказка"><Prose src={problem.hint} /></Panel>
        )}
        {solution ? (
          <Panel kind="solution" title={`Решение. Ответ ${problem.answer}`}><Prose src={problem.solution} /></Panel>
        ) : (
          wrong.length > 0 && !solved && (
            <button type="button" className="btn" onClick={ask ? showSolution : () => setAsk(true)}>
              {ask ? 'Точно открыть? Ответить уже не получится' : 'Показать решение'}
            </button>
          )
        )}
      </section>

      <div ref={dock} className={needRows(problem.options) ? 'dock dock--rows' : 'dock'}>
        <Choices
          options={problem.options} answer={problem.answer} picked={picked} out={out} wrong={new Set(wrong)}
          solved={solved} locked={locked} onTap={strike ? toggleOut : pick} onOut={toggleOut}
        />
        <div className="dock-actions">
          {locked ? (
            <>
              {!solution && <button type="button" className="btn" onClick={showSolution}>Решение</button>}
              <button type="button" ref={nextBtn} className="btn btn--primary btn--grow" onClick={onNext}>{nextLabel}</button>
            </>
          ) : (
            <>
              <button type="button" className="btn" aria-pressed={strike} onClick={() => setStrike(!strike)}><Icon name="strike" />Вычеркнуть</button>
              <span className="dock-keys">A–E выбрать, Enter ответить, Shift + буква вычеркнуть</span>
              <button type="button" className="btn btn--primary btn--grow" disabled={!picked} onClick={submit}>Ответить</button>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function Panel({ kind, icon, title, children }: { kind: string; icon?: 'ok' | 'bad' | 'hint'; title: string; children?: ReactNode }) {
  return (
    <div className={`panel panel--${kind}`}>
      <h2 className="panel-title" tabIndex={-1}>{icon && <Icon name={icon} />}{title}</h2>
      {children}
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
