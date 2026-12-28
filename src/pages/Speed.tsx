import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { LoadError, Question, RunReview, RunStrip, Trend, clock, dateRu, marksOf, useNow, useSpent } from '../components/Exam.tsx';
import { Modes } from '../components/Modes.tsx';
import { Icon, Link, MARK, Ovals, Shell, plural } from '../components/ui.tsx';
import { exists, poolOf, useProblems } from '../lib/content.ts';
import { SPEED_N, answerSpeed, doneSpeeds, goalMs, isComplete, openSpeed, pickSpeed, speedStats, spendSpeed, startSpeed } from '../lib/speed.ts';
import { update, useStore, type SpeedRun } from '../lib/store.ts';

const minutes = (n: number) => plural(n, 'минута', 'минуты', 'минут');

/** Новый набор сразу открывается. */
function useStart() {
  const nav = useNavigate();
  return () => {
    const t = Date.now();
    update((s) => startSpeed(s, t, pickSpeed(s, poolOf(), t, Math.random), s.settings.speedGoal));
    nav(`/speed/${t}`, { viewTransition: true });
  };
}

export function SpeedTab() {
  const s = useStore();
  const start = useStart();
  const goal = s.settings.speedGoal;
  const open = openSpeed(s);
  const live = open && open.ids.every(exists) ? open : undefined;
  const done = doneSpeeds(s);
  const steady = done.length >= 3 && done.slice(0, 3).every((r) => speedStats(r).fast >= 8);
  return (
    <Shell
      title="Скорость"
      head={
        <>
          <div><h1 className="h-xl">Скорость</h1><p className="lead-line"><span lang="en">Speed Drill</span> 10 задач уровня #1–10 на время</p></div>
          {live && <Link className="btn" to={`/speed/${live.start}`}>Продолжить с задачи {Object.keys(live.answers).length + 1}</Link>}
        </>
      }
    >
      <Modes>
        <div className="sheet duo">
          <section className="stack exam-text">
            <h2 className="h-lg">Первые десять берут темпом</h2>
            <p>На экзамене в среднем 3 минуты на задачу. Чем быстрее решены #1–10, тем больше времени останется на трудные. Часы здесь идут вперёд и ничего не обрывают: задача засчитана в темпе, если решена верно и не дольше цели.</p>
            <div className="field-row field-row--plain">
              <span id="goal">Цель на задачу</span>
              <div className="segmented" role="group" aria-labelledby="goal">
                {[2, 3].map((g) => (
                  <button key={g} type="button" className="btn btn--line" aria-pressed={goal === g} onClick={() => update((x) => ({ ...x, settings: { ...x.settings, speedGoal: g } }))}>{minutes(g)}</button>
                ))}
              </div>
            </div>
            <div className="row">
              <button type="button" className={live ? 'btn btn--line' : 'btn'} onClick={start}>{live ? 'Начать новый набор' : 'Начать, 10 задач'}</button>
              {live && <span className="muted">Незаконченный набор пропадёт, ответы из него останутся.</span>}
            </div>
          </section>
          {done.length > 0 && (
            <section className="stack">
              <h2 className="h-md">Твои наборы</h2>
              {steady && <p>Три набора подряд минимум 8 задач из 10 в темпе. {goal === 3 ? 'Попробуй цель 2 минуты.' : 'Это уже стабильно быстро.'}</p>}
              {done.length > 1 && (
                <Trend
                  items={done.slice(0, 12).reverse().map((r) => { const { mean } = speedStats(r); return { key: r.start, value: mean, label: clock(mean) }; })}
                  goal={goal * 60_000} goalLabel={`цель ${goal}:00`} top={goal * 90_000} caption="Среднее время на задачу, последний набор справа."
                />
              )}
            </section>
          )}
          {done.length > 0 && (
            <ul className="runs duo-wide">
              {done.slice(0, 20).map((r) => {
                const x = speedStats(r);
                return (
                  <li key={r.start}>
                    <Link to={`/speed/${r.start}`}>
                      <b>{x.fast}<small className="of">/{r.ids.length}</small></b>
                      <span>{dateRu(r.start)}<small>в темпе {x.fast}, верно {x.ok}, цель {minutes(r.goal)}</small></span>
                      <span>в среднем {clock(x.mean)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Modes>
    </Shell>
  );
}

export function SpeedPage() {
  const { start, n } = useParams();
  const s = useStore();
  const run = s.speeds.find((r) => String(r.start) === start);
  if (!run || !run.ids.every(exists)) return <Navigate to="/train/speed" replace />;
  return <Drill key={run.start} run={run} n={n} />;
}

function Drill({ run, n }: { run: SpeedRun; n?: string }) {
  const nav = useNavigate();
  const [playing, setPlaying] = useState(() => !isComplete(run));
  const [i, setI] = useState(() => Math.max(0, run.ids.findIndex((id) => !run.answers[id])));
  const k = Number(n) - 1;
  if (!playing) {
    if (n && !(Number.isInteger(k) && k >= 0 && k < run.ids.length)) return <Navigate to={`/speed/${run.start}`} replace />;
    return n ? <RunReview key={k} run={run} i={k} base={`/speed/${run.start}`} /> : <SpeedResult run={run} />;
  }
  const next = () => {
    if (i < run.ids.length - 1) return setI(i + 1);
    setPlaying(false);
    nav(`/speed/${run.start}`, { replace: true });
  };
  return <Solve key={i} run={run} i={i} onNext={next} />;
}

function Solve({ run, i, onNext }: { run: SpeedRun; i: number; onNext: () => void }) {
  const { data, error } = useProblems(run.ids);
  const id = run.ids[i]!;
  const problem = data?.get(id);
  const given = run.answers[id];
  const { save, from } = useSpent((ms) => update((s) => spendSpeed(s, run.start, id, ms)));
  const now = useNow(!given);
  const spent = (run.spent[id] ?? 0) + (given ? 0 : Math.max(0, now - from.current));
  const late = spent > goalMs(run);
  const last = i === run.ids.length - 1;
  return (
    <Shell
      title={`Скорость, задача ${i + 1}`}
      focus={
        <>
          <div className="track track--set" aria-hidden="true">
            {marksOf(run).map((m, j) => <i key={j} data-mark={MARK[m]} data-at={j === i ? '' : undefined} />)}
          </div>
          <div className="band-row band-row--exam">
            <Link className="band-back" to="/train/speed" aria-label="Выйти, набор сохранится"><Icon name="back" /></Link>
            <h1 className="band-title" tabIndex={-1}>{i + 1} из {run.ids.length}</h1>
            <p className="clock" role="timer" data-low={late ? '' : undefined}><span className="sr-only">Прошло </span>{clock(spent)}<small> / {run.goal}:00</small></p>
          </div>
        </>
      }
    >
      {error && <LoadError />}
      {problem && (
        <Question
          run={run} i={i} problem={problem} skipLabel="Не знаю" nextLabel={last ? 'Итог' : 'Дальше'}
          okText={late ? 'Верно, долго' : 'Верно'} badText={given?.k ? 'Неверно' : 'Не решена'}
          onSkip={() => { save(); update((s) => answerSpeed(s, run.start, problem, null, Date.now())); }}
          onAnswer={(k) => { save(); update((s) => answerSpeed(s, run.start, problem, k, Date.now())); }}
          onNext={onNext}
        />
      )}
    </Shell>
  );
}

function SpeedResult({ run }: { run: SpeedRun }) {
  const start = useStart();
  const { data } = useProblems(run.ids);
  const { ok, fast, mean, slowest } = speedStats(run);
  const n = run.ids.length;
  const bad = n - ok;
  useEffect(() => document.querySelector('h1')?.focus({ preventScroll: true }), []);
  return (
    <Shell
      title="Итог Speed Drill"
      head={
        <div>
          <h1 className="h-xl" tabIndex={-1}>{fast === n ? 'Все десять в темпе' : `В темпе ${fast} из ${n}`}</h1>
          <p className="lead-line">Speed Drill, {dateRu(run.start)}. Цель {minutes(run.goal)} на задачу.</p>
        </div>
      }
    >
      <div className="sheet stack stack--lg">
        <div className="result">
          <p className="result-num">{clock(mean)}</p>
          <div className="stack">
            <h2 className="h-lg">на задачу в среднем</h2>
            <div className="result-ovals"><Ovals items={marksOf(run)} /></div>
            <p>Верно <b>{ok}</b> из {n}. Дольше всего заняла задача {slowest + 1}: {clock(run.spent[run.ids[slowest]!] ?? 0)}.</p>
          </div>
        </div>
        <section className="stack exam-text">
          <h2 className="h-md">Что дальше</h2>
          <p>
            {bad > 2 ? 'Сначала точность, потом темп: ошибка в первых десяти стоит 6 баллов, а лишняя минута почти ничего.'
              : ok - fast > 2 ? 'Решаешь верно, но медленно. Посмотри в разборе решения долгих задач: часто есть путь короче.'
              : fast >= 8 ? 'Темп хороший. Закрепи его: нужно 8 из 10 три набора подряд.'
              : 'До уверенного темпа немного: цель 8 задач из 10.'}
          </p>
          {bad > 0 && <p className="muted">Нерешённые задачи добавлены в повторение, раздел «Ошибки».</p>}
        </section>
        <section className="stack">
          <h2 className="h-md">Разбор</h2>
          <RunStrip run={run} base={`/speed/${run.start}`} data={data} slow={goalMs(run)} />
        </section>
        <div className="row"><button type="button" className="btn" onClick={start}>Ещё {SPEED_N} задач</button><Link className="link" to="/train/speed">Все наборы</Link></div>
      </div>
    </Shell>
  );
}
