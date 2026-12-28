import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Letter, Problem } from '../content/types.ts';
import { topicOf, useProblems } from '../lib/content.ts';
import type { ProblemStatus } from '../lib/stats.ts';
import type { Run } from '../lib/store.ts';
import { Choices, needRows, useAnswerKeys } from './Choices.tsx';
import { Figure } from './Figure.tsx';
import { Opening, Prose } from './Markdown.tsx';
import { DockKeys, Panel, ProblemRunner } from './ProblemRunner.tsx';
import { Scratch } from './Scratch.tsx';
import { FocusBand, Icon, Level, Link, MARK, Oval, PenMark, Shell } from './ui.tsx';

/* Общее для экзамена и Speed Drill: задача на время, список с разбором, часы */

export const num = (x: number) => String(x).replace('.', ',');
export const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
export const dateRu = (t: number) => new Date(t).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
export const marksOf = (r: Run): ProblemStatus[] => r.ids.map((id) => (r.answers[id] ? (r.answers[id].ok ? 'clean' : 'failed') : 'new'));

export const LoadError = () => <div className="stack"><h2 className="h-md">Задача не загрузилась</h2><p>Проверь интернет и обнови страницу.</p></div>;

/** Столбик на попытку, черта на цели. Последняя попытка справа. */
export function Trend({ items, goal, goalLabel, top, caption }: { items: { key: number; value: number; label: string }[]; goal: number; goalLabel: string; top: number; caption: string }) {
  const max = Math.max(top, ...items.map((x) => x.value));
  return (
    <figure className="trend">
      <p className="trend-key" aria-hidden="true">{goalLabel}</p>
      <div className="trend-plot" role="img" aria-label={`${caption} ${items.map((x) => x.label).join('; ')}. ${goalLabel}`}>
        {items.map((x) => <i key={x.key} className="trend-bar" style={{ height: `${(100 * x.value) / max}%` }}><span>{x.label}</span></i>)}
        <i className="trend-goal" style={{ bottom: `${(100 * goal) / max}%` }} />
      </div>
      <figcaption className="muted small">{caption}</figcaption>
    </figure>
  );
}

/** Перерисовывается каждую секунду, пока часы идут. */
export function useNow(live: boolean): number {
  const [now, set] = useState(Date.now);
  useEffect(() => {
    if (!live) return;
    set(Date.now());
    const id = setInterval(() => set(Date.now()), 1000);
    return () => clearInterval(id);
  }, [live]);
  return now;
}

/** Время на задачу копится при каждом заходе. Экран задачи ставит key, поэтому commit относится к одной задаче. */
export function useSpent(commit: (ms: number) => void, until = Infinity) {
  const from = useRef(Date.now());
  const save = () => {
    const now = Math.min(Date.now(), until);
    const ms = now - from.current;
    from.current = now;
    if (ms > 0) commit(ms);
  };
  useEffect(() => {
    from.current = Date.now();
    window.addEventListener('pagehide', save);
    return () => {
      window.removeEventListener('pagehide', save);
      save();
    };
  }, []);
  return { save, from };
}

/** Вычеркнутое переживает уход с задачи: к пропущенным возвращаются. */
const struck = new Map<string, ReadonlySet<Letter>>();
/** Столько мс после ответа «Дальше» не срабатывает: второе касание не проскочит итог. */
const SETTLE = 450;

interface QuestionProps {
  run: Run;
  i: number;
  problem: Problem;
  skipLabel: string;
  nextLabel: string;
  okText: string;
  badText: string;
  onSkip: () => void;
  onAnswer: (k: Letter) => void;
  onNext: () => void;
}

/** Задача на время: ответ окончательный, верный вариант и подсказка не показываются. */
export function Question({ run, i, problem, skipLabel, nextLabel, okText, badText, onSkip, onAnswer, onNext }: QuestionProps) {
  const [picked, setPicked] = useState<Letter | null>(null);
  const key = `${run.start}/${problem.id}`;
  const [out, setOut] = useState<ReadonlySet<Letter>>(() => struck.get(key) ?? new Set());
  const answeredAt = useRef(0);
  const [strike, setStrike] = useState(false);
  const nextBtn = useRef<HTMLButtonElement>(null);
  const given = run.answers[problem.id];
  const onward = () => {
    if (Date.now() - answeredAt.current >= SETTLE) onNext();
  };

  const toggleOut = (k: Letter) => {
    if (given) return;
    const x = new Set(out);
    if (!x.delete(k)) x.add(k);
    setOut(x);
    struck.set(key, x);
    if (picked === k) setPicked(null);
  };
  const pick = (k: Letter) => {
    if (given) return;
    if (out.has(k)) toggleOut(k);
    setPicked(k);
  };
  const submit = () => {
    if (!picked || given) return;
    answeredAt.current = Date.now();
    onAnswer(picked);
    setPicked(null);
  };
  useAnswerKeys({ picked, pick, toggleOut, submit });
  useEffect(() => document.querySelector('h1')?.focus({ preventScroll: true }), []);
  useEffect(() => {
    if (given) nextBtn.current?.focus({ preventScroll: true });
  }, [given]);

  return (
    <div className="work">
      <div className="booklet">
        <article className="problem">
          <p className="problem-num" aria-hidden="true">{i + 1}</p>
          <div className="problem-body problem-body--bare"><Prose src={problem.statement} lang="en" /></div>
        </article>
        <Scratch id={problem.id} reading={false} />
      </div>
      <div className={needRows(problem.options) ? 'dock dock--rows' : 'dock'}>
        {/* Верный вариант до конца набора не показывается, поэтому answer здесь это данный ответ */}
        <Choices
          options={problem.options} answer={(given?.k || null) as Letter | null} picked={picked} out={out} wrong={new Set(given && !given.ok && given.k ? [given.k as Letter] : [])}
          solved={!!given?.ok} locked={!!given} onTap={strike ? toggleOut : pick} onOut={toggleOut}
        />
        <div className="dock-actions">
          {given ? (
            <>
              <p className={given.ok ? 'verdict verdict--ok' : 'verdict verdict--bad'} role="status"><PenMark ok={given.ok} />{given.ok ? okText : badText}</p>
              <button type="button" ref={nextBtn} className="btn btn--grow" onClick={onward}>{nextLabel}</button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn--line btn--strike" aria-pressed={strike} onClick={() => setStrike(!strike)}><Icon name="strike" /><span>Вычеркнуть</span></button>
              <button type="button" className="btn btn--line" onClick={onSkip}>{skipLabel}</button>
              <button type="button" className="btn btn--grow" disabled={!picked} onClick={submit}>Ответить</button>
            </>
          )}
        </div>
        {!given && <DockKeys />}
      </div>
    </div>
  );
}

/** Все задачи набора строками: ответ, время, вход в разбор. */
export function RunStrip({ run, base, data, later, slow }: { run: Run; base: string; data?: Map<string, Problem>; later?: Set<string>; slow?: number }) {
  const marks = marksOf(run);
  return (
    <ol className="strip">
      {run.ids.map((id, i) => {
        const p = data?.get(id);
        const a = run.answers[id];
        const ms = run.spent[id];
        return (
          <li key={id}>
            <Link className="strip-row" to={`${base}/${i + 1}`}>
              <span className="strip-n">{i + 1}</span>
              <Oval mark={MARK[marks[i]!]} seed={i} />
              {p ? <Opening statement={p.statement} /> : <span className="opening" />}
              <span className="strip-level">{ms ? clock(ms) : ''}{slow && ms && ms > slow ? ', долго' : ''}</span>
              <span className="strip-status">{!a ? (later?.has(id) ? 'пропуск, решена потом' : 'пропуск') : a.ok ? 'верно' : !a.k ? 'не решена' : p ? `${a.k}, верно ${p.answer}` : 'ошибка'}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

export function RunReview({ run, i, base }: { run: Run; i: number; base: string }) {
  const nav = useNavigate();
  const { data, error } = useProblems(run.ids);
  const id = run.ids[i]!;
  const problem = data?.get(id);
  const given = run.answers[id];
  const last = i === run.ids.length - 1;
  const onNext = () => nav(last ? base : `${base}/${i + 2}`, { replace: true, viewTransition: true });
  const label = last ? 'К результату' : 'Следующая задача';
  useEffect(() => document.querySelector('h1')?.focus({ preventScroll: true }), []);
  return (
    <Shell
      title={`Разбор, задача ${i + 1}`} block={topicOf(id).block}
      focus={<FocusBand back={base} backLabel="Назад к результату" title={`Разбор, ${i + 1} из ${run.ids.length}`} note={topicOf(id).ru} marks={marksOf(run)} at={i} />}
    >
      {error && <LoadError />}
      {/* Пропущенную задачу можно спокойно решить сейчас, без часов */}
      {problem && !given && <ProblemRunner problem={problem} mode="practice" last num={i + 1} nextLabel={label} onNext={onNext} />}
      {problem && given && (
        <div className="work">
          <div className="booklet">
            <article className="problem">
              <p className="problem-num" aria-hidden="true">{i + 1}</p>
              <div className="problem-body">
                <Level n={problem.level} />
                <Prose src={problem.statement} lang="en" />
                {problem.figure && <div className="figure"><div className="figure-body"><Figure src={problem.figure} title="Чертёж к задаче" /></div></div>}
              </div>
            </article>
            <section className="feedback">
              {!given.ok && given.k && <Panel kind="bad" mark={false} title={`Неверно: ${given.k}`}><Prose src={problem.options.find((o) => o.key === given.k)?.mistake ?? ''} /></Panel>}
              {!given.k && <Panel kind="hint" title="Подсказка"><Prose src={problem.hint} /></Panel>}
              <Panel kind="solution" title={`Решение. Ответ ${problem.answer}`}><Prose src={problem.solution} /></Panel>
            </section>
            <Scratch id={problem.id} reading />
          </div>
          <div className={needRows(problem.options) ? 'dock dock--rows' : 'dock'}>
            <Choices
              options={problem.options} answer={problem.answer} picked={null} out={new Set()} wrong={new Set(given.ok || !given.k ? [] : [given.k as Letter])}
              solved={given.ok} locked onTap={() => undefined} onOut={() => undefined}
            />
            <div className="dock-actions"><button type="button" className="btn btn--grow" onClick={onNext}>{label}</button></div>
          </div>
        </div>
      )}
    </Shell>
  );
}
