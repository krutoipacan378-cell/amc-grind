import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Choices, needRows, useAnswerKeys } from '../components/Choices.tsx';
import { Figure } from '../components/Figure.tsx';
import { Opening, Prose } from '../components/Markdown.tsx';
import { DockKeys, Panel, ProblemRunner } from '../components/ProblemRunner.tsx';
import { Scratch } from '../components/Scratch.tsx';
import { FocusBand, Icon, Level, Link, MARK, Oval, Ovals, PenMark, Shell, blockAttr, plural } from '../components/ui.tsx';
import { MOCKS, TOPICS } from '../content/syllabus.ts';
import type { Letter, Problem } from '../content/types.ts';
import { exists, problemsOf, topicOf, useProblems } from '../lib/content.ts';
import { MOCK_MS, activeRun, answerMock, deadline, endMock, endOf, finishedRuns, isOver, moreNeeded, nextOpen, pickMix, spendMock, tally } from '../lib/mock.ts';
import { RANGES, type ProblemStatus } from '../lib/stats.ts';
import { getState, update, useStore, type MockRun } from '../lib/store.ts';

const MIX = 'mix';
const nameOf = (set: string) => (set === MIX ? 'Сборный вариант' : `Вариант ${set.slice(5)}`);
const num = (x: number) => String(x).replace('.', ',');
const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const dateRu = (t: number) => new Date(t).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
const marksOf = (r: MockRun): ProblemStatus[] => r.ids.map((id) => (r.answers[id] ? (r.answers[id].ok ? 'clean' : 'failed') : 'new'));

function idsFor(set: string): string[] {
  if (set !== MIX) return problemsOf(set).map((p) => p.id);
  const now = Date.now();
  const last = new Map(getState().attempts.map((a) => [a.p, a.t]));
  const pool = TOPICS.filter((t) => !t.optional).flatMap((t) => problemsOf(t.slug).map((p) => ({ ...p, topic: t.slug, block: t.block })));
  // Блоки чередуются так же, как в одном из готовых вариантов
  const like = MOCKS[Math.floor(Math.random() * MOCKS.length)]!;
  return pickMix(pool, problemsOf(like).map((p) => topicOf(p.id).block), (id) => last.get(id), now, Math.random);
}

/** Перерисовывается каждую секунду, пока часы идут. */
function useNow(live: boolean): number {
  const [now, set] = useState(Date.now);
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => set(Date.now()), 1000);
    return () => clearInterval(id);
  }, [live]);
  return now;
}

/* ---- Начало ---- */

const SETS = [
  ...MOCKS.map((id) => ({ id, text: 'Новые задачи, в темах их нет.' })),
  { id: MIX, text: 'Каждый раз другой, из задач по темам. Недавно решённые попадаются реже.' },
];

export function Train() {
  const s = useStore();
  const nav = useNavigate();
  const now = useNow(true);
  const [chosen, setChosen] = useState(MIX);
  const dialog = useRef<HTMLDialogElement>(null);
  const run = activeRun(s, now);
  const done = finishedRuns(s, now);
  const start = () => {
    const t = Date.now();
    update((x) => ({ ...x, mocks: [...x.mocks, { start: t, set: chosen, ids: idsFor(chosen), answers: {}, spent: {} }] }));
    nav(`/mock/${t}/1`, { viewTransition: true });
  };
  return (
    <Shell
      title="Экзамен"
      head={
        <>
          <div><h1 className="h-xl">Пробный экзамен</h1><p className="lead-line"><span lang="en">Mock Test</span> 25 задач за 75 минут, без калькулятора</p></div>
          {run && <Link className="btn" to={`/mock/${run.start}`}>Продолжить, осталось {clock(deadline(run) - now)}</Link>}
        </>
      }
    >
      <div className="sheet mock">
        <div className="stack stack--lg">
          <section className="stack">
            <h2 className="h-lg">{run ? `Идёт ${nameOf(run.set).toLowerCase()}` : 'Выбери вариант'}</h2>
            {run ? (
              <p>Отвечено {Object.keys(run.answers).length} из 25. Часы идут, даже если закрыть сайт. Новый вариант можно начать, когда закончишь этот.</p>
            ) : (
              <ul className="variants">
                {SETS.map((v) => {
                  const best = Math.max(-1, ...done.filter((r) => r.set === v.id).map((r) => tally(r).score));
                  return (
                    <li key={v.id}>
                      <h3 className="h-md">{nameOf(v.id)}</h3>
                      <p>{(v.id === MIX || best < 0) && `${v.text} `}{best >= 0 && <>Лучший результат <b>{num(best)}</b>. </>}{v.id !== MIX && best >= 0 && 'Задачи уже знакомы, балл может быть завышен.'}</p>
                      <button type="button" className="btn btn--line" aria-label={`Начать: ${nameOf(v.id)}`} onClick={() => { setChosen(v.id); dialog.current?.showModal(); }}>Начать</button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
          <section className="stack">
            <h2 className="h-md">Правила</h2>
            <dl className="points">
              <div><dt>6</dt><dd>верный ответ</dd></div>
              <div><dt>1,5</dt><dd>пропуск</dd></div>
              <div><dt>0</dt><dd>ошибка</dd></div>
            </dl>
            <p>После каждого ответа сразу видно, верно или нет, и изменить его нельзя. К пропущенным задачам можно возвращаться. Подсказок и чертежей нет, разбор откроется в конце.</p>
            <p className="rule-strike"><Icon name="strike" />Вычеркнуть неподходящий вариант. Можно просто подержать его пальцем.</p>
          </section>
          {done.length > 0 && (
            <section className="stack">
              <h2 className="h-md">Твои попытки</h2>
              <ul className="runs">
                {done.map((r) => {
                  const { score, ok, bad, skip } = tally(r);
                  return (
                    <li key={r.start}>
                      <Link to={`/mock/${r.start}`}>
                        <b>{num(score)}</b>
                        <span>{nameOf(r.set)}, {dateRu(r.start)}<small>верно {ok}, пропущено {skip}, ошибок {bad}</small></span>
                        <span>{score >= s.settings.cutoff ? 'порог пройден' : `не хватило ${num(s.settings.cutoff - score)}`}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
        <ol className="form" aria-hidden="true">
          {Array.from({ length: 25 }, (_, i) => (
            <li key={i}><b>{i + 1}</b>{[...'ABCDE'].map((k) => <span key={k}>{k}</span>)}</li>
          ))}
        </ol>
      </div>
      <dialog ref={dialog} className="dialog" aria-labelledby="start-t">
        <h2 className="h-lg" id="start-t">{nameOf(chosen)}</h2>
        <p>Приготовь бумагу и карандаш. Часы пойдут сразу, паузы нет, даже если закрыть сайт.</p>
        <div className="dialog-actions">
          <button type="button" className="btn btn--line" onClick={() => dialog.current?.close()}>Не сейчас</button>
          <button type="button" className="btn" onClick={start}>Начать, 75 минут</button>
        </div>
      </dialog>
    </Shell>
  );
}

/* ---- Экзамен и разбор по одному адресу: до звонка решаем, после смотрим ---- */

export function MockPage() {
  const { start, n } = useParams();
  const s = useStore();
  const run = s.mocks.find((r) => String(r.start) === start);
  const [, ring] = useState(0);
  const over = !run || isOver(run, Date.now());
  useEffect(() => {
    if (over || !run) return;
    const check = () => isOver(run, Date.now()) && ring((x) => x + 1);
    const id = setTimeout(check, deadline(run) - Date.now() + 20);
    // На телефоне со спящим экраном таймер опаздывает
    document.addEventListener('visibilitychange', check);
    return () => {
      clearTimeout(id);
      document.removeEventListener('visibilitychange', check);
    };
  }, [run, over]);
  // Задача открыта в момент звонка: дальше результат, а не разбор именно этой задачи
  const live = useRef(false);
  if (!over) live.current = true;
  else if (!n) live.current = false;
  if (!run || !run.ids.every(exists)) return <Navigate to="/train" replace />;
  if (over && !Object.keys(run.answers).length) return <Navigate to="/train" replace />;
  const i = Number(n) - 1;
  const good = Number.isInteger(i) && i >= 0 && i < run.ids.length;
  if (over) {
    if (n && (!good || live.current)) return <Navigate to={`/mock/${run.start}`} replace />;
    return n ? <Review key={i} run={run} i={i} /> : <Result run={run} />;
  }
  if (!good) return <Navigate to={`/mock/${run.start}/${Math.max(0, nextOpen(run, -1)) + 1}`} replace />;
  return <Exam key={i} run={run} i={i} />;
}

const LoadError = () => <div className="stack"><h2 className="h-md">Задача не загрузилась</h2><p>Проверь интернет и обнови страницу.</p></div>;

function Clock({ run }: { run: MockRun }) {
  const left = deadline(run) - useNow(true);
  return (
    <p className="clock" role="timer" data-low={left < 10 * 60_000 ? '' : undefined}>
      <span className="sr-only">Осталось </span>{clock(left)}
    </p>
  );
}

function Exam({ run, i }: { run: MockRun; i: number }) {
  const nav = useNavigate();
  const { data, error } = useProblems(run.ids);
  const id = run.ids[i]!;
  const problem = data?.get(id);
  const sheet = useRef<HTMLDialogElement>(null);
  const [ask, setAsk] = useState(false);
  const { ok, bad, skip } = tally(run);
  const go = (j: number) => nav(`/mock/${run.start}/${j + 1}`, { replace: true });
  const open = () => {
    setAsk(false);
    sheet.current?.showModal();
  };
  const finish = () => {
    update((s) => endMock(s, run.start, Date.now()));
    nav(ok + bad ? `/mock/${run.start}` : '/train', { replace: true });
  };

  // Время на задачу копится при каждом заходе и останавливается на ответе
  const from = useRef(Date.now());
  const save = () => {
    const now = Math.min(Date.now(), deadline(run));
    const ms = now - from.current;
    from.current = now;
    if (ms > 0) update((s) => (s.mocks.find((r) => r.start === run.start)?.answers[id] ? s : spendMock(s, run.start, id, ms)));
  };
  useEffect(() => {
    from.current = Date.now();
    window.addEventListener('pagehide', save);
    return () => {
      window.removeEventListener('pagehide', save);
      save();
    };
  }, [run.start, id]);

  return (
    <Shell
      title={`Задача ${i + 1}`}
      focus={
        <>
          <div className="track track--set track--exam" aria-hidden="true">
            {marksOf(run).map((m, j) => <i key={j} data-mark={MARK[m]} data-at={j === i ? '' : undefined} />)}
          </div>
          <div className="band-row band-row--exam">
            <Link className="band-back" to="/train" aria-label="Выйти, часы продолжат идти"><Icon name="back" /></Link>
            <h1 className="band-title" tabIndex={-1}>{i + 1} из {run.ids.length}</h1>
            <Clock run={run} />
            <button type="button" className="btn" onClick={open}>Бланк</button>
          </div>
        </>
      }
    >
      {error && <LoadError />}
      {problem && <Question run={run} i={i} problem={problem} go={go} onSheet={open} onFinish={finish} onSpend={save} />}
      <dialog ref={sheet} className="dialog" aria-labelledby="sheet-t" onClose={() => document.querySelector('h1')?.focus({ preventScroll: true })}>
        <div className="between">
          <h2 className="h-lg" id="sheet-t">Бланк</h2>
          <button type="button" className="link" onClick={() => sheet.current?.close()}>Вернуться к задаче</button>
        </div>
        <ol className="cells">
          {marksOf(run).map((m, j) => (
            <li key={j}>
              <button
                type="button" aria-current={j === i ? 'step' : undefined}
                aria-label={`Задача ${j + 1}, ${m === 'clean' ? 'верно' : m === 'failed' ? 'неверно' : 'без ответа'}`}
                onClick={() => { sheet.current?.close(); go(j); }}
              >
                <b>{j + 1}</b><Oval mark={MARK[m]} seed={j} />
              </button>
            </li>
          ))}
        </ol>
        <p role="status">
          {!ask ? `Верно ${ok}, ошибок ${bad}, без ответа ${skip}.`
            : ok + bad === 0 ? 'Сдать пустой бланк? Он не сохранится.'
            : `Сдать бланк?${skip ? ` Без ответа ${plural(skip, 'останется', 'останутся', 'останется').replace(/^(\d+) (\S+)$/, '$2 $1')}, это пропуски по 1,5 балла.` : ''} Вернуться к задачам будет нельзя.`}
        </p>
        <div className="dialog-actions">
          {/* На месте первой кнопки появляется отмена: двойное нажатие не сдаёт бланк */}
          {ask ? (
            <>
              <button key="no" type="button" className="btn btn--line" onClick={() => sheet.current?.close()}>Решать дальше</button>
              <button key="yes" type="button" className="btn" onClick={finish}>Сдать бланк</button>
            </>
          ) : (
            <button key="ask" type="button" className="btn btn--line" onClick={() => setAsk(true)}>Закончить экзамен</button>
          )}
        </div>
      </dialog>
    </Shell>
  );
}

/** Вычеркнутое переживает уход с задачи: к пропущенным возвращаются. */
const struck = new Map<string, ReadonlySet<Letter>>();
/** Столько мс после ответа «Дальше» не срабатывает: второе касание не проскочит итог. */
const SETTLE = 450;

function Question({ run, i, problem, go, onSheet, onFinish, onSpend }: { run: MockRun; i: number; problem: Problem; go: (j: number) => void; onSheet: () => void; onFinish: () => void; onSpend: () => void }) {
  const [picked, setPicked] = useState<Letter | null>(null);
  const key = `${run.start}/${problem.id}`;
  const [out, setOut] = useState<ReadonlySet<Letter>>(() => struck.get(key) ?? new Set());
  const answeredAt = useRef(0);
  const [strike, setStrike] = useState(false);
  const nextBtn = useRef<HTMLButtonElement>(null);
  const given = run.answers[problem.id];
  const next = nextOpen(run, i);
  const onward = () => {
    if (Date.now() - answeredAt.current < SETTLE) return;
    if (next < 0) onFinish();
    else go(next);
  };
  const forward = () => (next === i || next < 0 ? onSheet() : go(next));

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
    onSpend();
    update((s) => answerMock(s, run.start, problem, picked, Date.now()));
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
        {/* Верный вариант до конца экзамена не показывается, поэтому answer здесь это данный ответ */}
        <Choices
          options={problem.options} answer={(given?.k ?? 'A') as Letter} picked={picked} out={out} wrong={new Set(given && !given.ok ? [given.k as Letter] : [])}
          solved={!!given?.ok} locked={!!given} onTap={strike ? toggleOut : pick} onOut={toggleOut}
        />
        <div className="dock-actions">
          {given ? (
            <>
              <p className={given.ok ? 'verdict verdict--ok' : 'verdict verdict--bad'} role="status"><PenMark ok={given.ok} />{given.ok ? 'Верно, +6' : 'Неверно, 0'}</p>
              <button type="button" ref={nextBtn} className="btn btn--grow" onClick={onward}>{next < 0 ? 'Узнать балл' : 'Дальше'}</button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn--line btn--strike" aria-pressed={strike} onClick={() => setStrike(!strike)}><Icon name="strike" /><span>Вычеркнуть</span></button>
              <button type="button" className="btn btn--line" onClick={forward}>Пропустить</button>
              <button type="button" className="btn btn--grow" disabled={!picked} onClick={submit}>Ответить</button>
            </>
          )}
        </div>
        {!given && <DockKeys />}
      </div>
    </div>
  );
}

/* ---- Результат ---- */

function Result({ run }: { run: MockRun }) {
  const s = useStore();
  const { cutoff } = s.settings;
  const later = new Set(s.attempts.filter((a) => a.t > endOf(run) && a.solved).map((a) => a.p));
  const { data } = useProblems(run.ids);
  const { ok, bad, skip, score } = tally(run);
  const passed = score >= cutoff;
  const marks = marksOf(run);
  const careful = score + 1.5 * bad;
  const spent = endOf(run) - run.start;
  const weak = [...new Set(run.ids.filter((id) => run.answers[id] && !run.answers[id].ok).map((id) => topicOf(id).slug))];
  const more = moreNeeded(run, cutoff);
  useEffect(() => document.querySelector('h1')?.focus({ preventScroll: true }), []);
  return (
    <Shell
      title="Результат экзамена"
      head={
        <div>
          <h1 className="h-xl" tabIndex={-1}>{passed ? 'Порог пройден' : `Не хватило ${num(cutoff - score)}`}</h1>
          <p className="lead-line">{nameOf(run.set)}, {dateRu(run.start)}. {spent >= MOCK_MS ? 'Время вышло' : `Закончено за ${plural(Math.max(1, Math.round(spent / 60_000)), 'минуту', 'минуты', 'минут')}`}.</p>
        </div>
      }
    >
      <div className="sheet stack stack--lg">
        <div className="result">
          <p className="result-num">{num(score)}</p>
          <div className="stack">
            <h2 className="h-lg">из 150</h2>
            <div className="result-ovals result-ovals--exam"><Ovals items={marks} /></div>
            <p>Верно <b>{ok}</b>, пропущено <b>{skip}</b>, ошибок <b>{bad}</b>.</p>
          </div>
        </div>

        <section className="stack exam-text">
          <h2 className="h-md">Прогноз на AIME</h2>
          <p>
            {passed ? `С таким баллом ты проходишь: нужно не меньше ${cutoff}.` : `С таким баллом пока не проходишь: нужно не меньше ${cutoff}. Хватило бы ещё ${plural(more, 'верного ответа', 'верных ответов', 'верных ответов')}.`}
            {' '}Вариант свой, не официальный, поэтому прогноз примерный.
          </p>
          {bad > 0 && (
            <p>
              Если бы вместо ошибок были пропуски, вышло бы {num(careful)}{!passed && careful >= cutoff ? ', и порог был бы пройден' : ''}. Угадывать выгоднее пропуска, только если осталось не больше трёх вариантов: 6 : 3 = 2 балла в среднем против 1,5. При четырёх выходит поровну.
            </p>
          )}
        </section>

        <section className="stack">
          <h2 className="h-md">По номерам</h2>
          <div className="bars exam-text">
            {RANGES.map((r) => {
              const part = marks.slice(r.from - 1, r.to);
              const n = part.filter((m) => m === 'clean').length;
              return (
                <div key={r.key} className="bar">
                  <span>#{r.key}</span>
                  <span className="bar-track"><i style={{ width: `${(100 * n) / part.length}%` }} /></span>
                  <b>{n} из {part.length}</b>
                </div>
              );
            })}
          </div>
        </section>

        {weak.length > 0 && (
          <section className="stack">
            <h2 className="h-md">Темы с ошибками</h2>
            <ul className="chips">
              {weak.map((slug) => {
                const t = TOPICS.find((x) => x.slug === slug)!;
                return <li key={slug} data-block={blockAttr[t.block]}><Link className="link" to={`/topic/${slug}`}>{t.ru}</Link></li>;
              })}
            </ul>
            <p className="muted">Задачи с ошибкой добавлены в повторение, раздел «Ошибки».</p>
          </section>
        )}

        <section className="stack">
          <h2 className="h-md">Разбор</h2>
          {skip > 0 && <p>Пропущенные задачи можно решить здесь без часов. На балл это уже не влияет.</p>}
          <ol className="strip">
            {run.ids.map((id, i) => {
              const p = data?.get(id);
              const a = run.answers[id];
              return (
                <li key={id}>
                  <Link className="strip-row" to={`/mock/${run.start}/${i + 1}`}>
                    <span className="strip-n">{i + 1}</span>
                    <Oval mark={MARK[marks[i]!]} seed={i} />
                    {p ? <Opening statement={p.statement} /> : <span className="opening" />}
                    <span className="strip-level">{run.spent[id] ? clock(run.spent[id]) : ''}</span>
                    <span className="strip-status">{!a ? (later.has(id) ? 'пропуск, решена потом' : 'пропуск') : a.ok ? 'верно' : p ? `${a.k}, верно ${p.answer}` : 'ошибка'}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
        <div className="row"><Link className="btn" to="/train">К вариантам</Link></div>
      </div>
    </Shell>
  );
}

function Review({ run, i }: { run: MockRun; i: number }) {
  const nav = useNavigate();
  const { data, error } = useProblems(run.ids);
  const id = run.ids[i]!;
  const problem = data?.get(id);
  const given = run.answers[id];
  const last = i === run.ids.length - 1;
  const onNext = () => nav(last ? `/mock/${run.start}` : `/mock/${run.start}/${i + 2}`, { replace: true, viewTransition: true });
  const label = last ? 'К результату' : 'Следующая задача';
  useEffect(() => document.querySelector('h1')?.focus({ preventScroll: true }), []);
  return (
    <Shell
      title={`Разбор, задача ${i + 1}`} block={topicOf(id).block}
      focus={<FocusBand back={`/mock/${run.start}`} backLabel="Назад к результату" title={`Разбор, ${i + 1} из ${run.ids.length}`} note={topicOf(id).ru} marks={marksOf(run)} at={i} />}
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
              {!given.ok && <Panel kind="bad" mark={false} title={`Неверно: ${given.k}`}><Prose src={problem.options.find((o) => o.key === given.k)?.mistake ?? ''} /></Panel>}
              <Panel kind="solution" title={`Решение. Ответ ${problem.answer}`}><Prose src={problem.solution} /></Panel>
            </section>
            <Scratch id={problem.id} reading />
          </div>
          <div className={needRows(problem.options) ? 'dock dock--rows' : 'dock'}>
            <Choices
              options={problem.options} answer={problem.answer} picked={null} out={new Set()} wrong={new Set(given.ok ? [] : [given.k as Letter])}
              solved={given.ok} locked onTap={() => undefined} onOut={() => undefined}
            />
            <div className="dock-actions"><button type="button" className="btn btn--grow" onClick={onNext}>{label}</button></div>
          </div>
        </div>
      )}
    </Shell>
  );
}
