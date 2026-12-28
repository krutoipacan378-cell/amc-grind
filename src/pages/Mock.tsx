import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { LoadError, Question, RunReview, RunStrip, Trend, clock, dateRu, marksOf, num, useNow, useSpent } from '../components/Exam.tsx';
import { Icon, Link, MARK, Oval, Ovals, Shell, blockAttr, plural } from '../components/ui.tsx';
import { Modes } from '../components/Modes.tsx';
import { MOCKS, TOPICS } from '../content/syllabus.ts';
import { exists, poolOf, problemsOf, topicOf, useProblems } from '../lib/content.ts';
import { MOCK_MS, activeRun, answerMock, deadline, endMock, endOf, finishedRuns, isOver, moreNeeded, nextOpen, pickMix, spendMock, tally } from '../lib/mock.ts';
import { grade, paperName, paperOver } from '../lib/archive.ts';
import { RANGES } from '../lib/stats.ts';
import { getState, update, useStore, type MockRun } from '../lib/store.ts';

const MIX = 'mix';
const nameOf = (set: string) => (set === MIX ? 'Сборный вариант' : `Вариант ${set.slice(5)}`);
function idsFor(set: string): string[] {
  if (set !== MIX) return problemsOf(set).map((p) => p.id);
  const now = Date.now();
  const last = new Map(getState().attempts.map((a) => [a.p, a.t]));
  // Блоки чередуются так же, как в одном из готовых вариантов
  const like = MOCKS[Math.floor(Math.random() * MOCKS.length)]!;
  return pickMix(poolOf(), problemsOf(like).map((p) => topicOf(p.id).block), (id) => last.get(id), now, Math.random);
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
  const paper = s.papers.find((p) => !paperOver(p, now));
  const done = finishedRuns(s, now);
  const scores = [...done.map((r) => ({ t: r.start, score: tally(r).score })), ...s.papers.flatMap((p) => { const g = grade(p); return g ? [{ t: p.start, score: g.score }] : []; })].sort((a, b) => a.t - b.t);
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
      <Modes>
      <div className="sheet mock">
        <div className="stack stack--lg">
          <section className="stack">
            <h2 className="h-lg">{run ? `Идёт ${nameOf(run.set).toLowerCase()}` : paper ? 'Часы уже идут' : 'Выбери вариант'}</h2>
            {run ? (
              <p>Отвечено {Object.keys(run.answers).length} из 25. Часы идут, даже если закрыть сайт. Новый вариант можно начать, когда закончишь этот.</p>
            ) : paper ? (
              <><p>Сейчас идёт {paperName(paper.id)} из архива. Сначала закончи его.</p><div className="row"><Link className="btn" to={`/paper/${paper.start}`}>Продолжить</Link></div></>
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
          {scores.length > 0 && (
            <section className="stack">
              <h2 className="h-md">Твои попытки</h2>
              {scores.length > 1 && (
                <Trend
                  items={scores.slice(-12).map((x) => ({ key: x.t, value: x.score, label: num(x.score) }))}
                  goal={s.settings.cutoff} goalLabel={`порог ${num(s.settings.cutoff)}`} top={150} caption="Балл по попыткам вместе с вариантами из архива, последняя справа."
                />
              )}
              {done.length > 0 && <ul className="runs">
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
              </ul>}
              {scores.length > done.length && <p><Link className="link" to="/train/archive">Попытки из архива</Link></p>}
            </section>
          )}
        </div>
        <ol className="form" aria-hidden="true">
          {Array.from({ length: 25 }, (_, i) => (
            <li key={i}><b>{i + 1}</b>{[...'ABCDE'].map((k) => <span key={k}>{k}</span>)}</li>
          ))}
        </ol>
      </div>
      </Modes>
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
    return n ? <RunReview key={i} run={run} i={i} base={`/mock/${run.start}`} /> : <Result run={run} />;
  }
  if (!good) return <Navigate to={`/mock/${run.start}/${Math.max(0, nextOpen(run, -1)) + 1}`} replace />;
  return <Exam key={i} run={run} i={i} />;
}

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
  const next = nextOpen(run, i);
  const go = (j: number) => nav(`/mock/${run.start}/${j + 1}`, { replace: true });
  const open = () => {
    setAsk(false);
    sheet.current?.showModal();
  };
  const finish = () => {
    update((s) => endMock(s, run.start, Date.now()));
    nav(ok + bad ? `/mock/${run.start}` : '/train', { replace: true });
  };

  const { save } = useSpent(
    (ms) => update((s) => (s.mocks.find((r) => r.start === run.start)?.answers[id] ? s : spendMock(s, run.start, id, ms))),
    deadline(run),
  );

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
      {problem && (
        <Question
          run={run} i={i} problem={problem} skipLabel="Пропустить" nextLabel={next < 0 ? 'Узнать балл' : 'Дальше'} okText="Верно, +6" badText="Неверно, 0"
          onSkip={() => (next === i || next < 0 ? open() : go(next))}
          onAnswer={(k) => { save(); update((s) => answerMock(s, run.start, problem, k, Date.now())); }}
          onNext={() => (next < 0 ? finish() : go(next))}
        />
      )}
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
          <RunStrip run={run} base={`/mock/${run.start}`} data={data} later={later} />
        </section>
        <div className="row"><Link className="btn" to="/train">К вариантам</Link></div>
      </div>
    </Shell>
  );
}
