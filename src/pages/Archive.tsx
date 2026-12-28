import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { clock, dateRu, num, useNow } from '../components/Exam.tsx';
import { Modes } from '../components/Modes.tsx';
import { Icon, Link, Shell, plural } from '../components/ui.tsx';
import { LETTERS, type Letter } from '../content/types.ts';
import { YEARS, grade, isPaperId, keyLetters, keyUrl, paperName, paperOver, parseKey, problemsUrl } from '../lib/archive.ts';
import { MOCK_MS, activeRun } from '../lib/mock.ts';
import { update, useStore, type Paper, type State } from '../lib/store.ts';

const Out = ({ href, children, className = 'link' }: { href: string; children: string; className?: string }) => (
  <a className={className} href={href} target="_blank" rel="noreferrer">{children}<span className="sr-only">, откроется в новой вкладке</span></a>
);

export function ArchiveTab() {
  const s = useStore();
  const now = useNow(s.papers.some((p) => !paperOver(p, Date.now())));
  const live = s.papers.find((p) => !paperOver(p, now));
  const lastOf = (id: string) => s.papers.findLast((p) => p.id === id);
  return (
    <Shell
      title="Архив"
      head={
        <>
          <div><h1 className="h-xl">Архив AMC 10</h1><p className="lead-line">54 настоящих варианта, с 2000 по 2026 год</p></div>
          {live && <Link className="btn" to={`/paper/${live.start}`}>Продолжить, осталось {clock(live.start + MOCK_MS - now)}</Link>}
        </>
      }
    >
      <Modes>
        <div className="sheet stack stack--lg">
          <section className="stack exam-text">
            <h2 className="h-lg">Задачи на AoPS, бланк здесь</h2>
            <p>Условия открываются на сайте <Out className="" href="https://artofproblemsolving.com/wiki/index.php/AMC_10_Problems_and_Solutions">AoPS Wiki</Out>. Здесь ты запускаешь часы на 75 минут, отмечаешь ответы и получаешь балл. Начинай со старых, свежие годы оставь на осень 2027: они ближе всего к твоему экзамену.</p>
          </section>
          <ul className="years">
            {YEARS.map((y) => (
              <li key={y.name}>
                <h3 className="h-md">{y.name}</h3>
                {y.papers.map((p) => {
                  const done = lastOf(p.id);
                  const g = done && grade(done);
                  return (
                    <Link key={p.id} className="year" to={`/paper/${p.id}`} data-done={done ? '' : undefined} aria-label={paperName(p.id)}>
                      <b>10{p.letter}</b>
                      <span>{g ? `${num(g.score)}` : done ? (paperOver(done, now) ? 'без балла' : 'идёт') : 'не решал'}</span>
                    </Link>
                  );
                })}
              </li>
            ))}
          </ul>
        </div>
      </Modes>
    </Shell>
  );
}

const edit = (start: number, fn: (p: Paper) => Paper) => update((s: State) => ({ ...s, papers: s.papers.map((p) => (p.start === start ? fn(p) : p)) }));

/** Адрес с названием варианта ведёт на его страницу, адрес с числом: на конкретную попытку. */
export function PaperPage() {
  const { id = '' } = useParams();
  const s = useStore();
  const [, ring] = useState(0);
  const p = s.papers.find((x) => String(x.start) === id);
  const over = !p || paperOver(p, Date.now());
  useEffect(() => {
    if (over || !p) return;
    const check = () => paperOver(p, Date.now()) && ring((x) => x + 1);
    const t = setTimeout(check, p.start + MOCK_MS - Date.now() + 20);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearTimeout(t);
      document.removeEventListener('visibilitychange', check);
    };
  }, [p, over]);
  if (isPaperId(id)) return <PaperStart id={id} />;
  if (!p || !isPaperId(p.id)) return <Navigate to="/train/archive" replace />;
  return over ? <PaperCheck p={p} /> : <PaperForm p={p} />;
}

function PaperStart({ id }: { id: string }) {
  const s = useStore();
  const nav = useNavigate();
  const tries = s.papers.filter((p) => p.id === id).reverse();
  const live = s.papers.find((p) => !paperOver(p, Date.now()));
  const exam = activeRun(s, Date.now());
  const start = () => {
    const t = Date.now();
    update((x) => ({ ...x, papers: [...x.papers, { id, start: t, marks: {} }] }));
    nav(`/paper/${t}`, { viewTransition: true });
  };
  return (
    <Shell title={paperName(id)} head={<div><h1 className="h-xl">{paperName(id)}</h1><p className="lead-line">Настоящий вариант, 25 задач за 75 минут</p></div>}>
      <div className="sheet stack stack--lg">
        <section className="stack exam-text">
          <h2 className="h-lg">Как решать</h2>
          <ol className="steps">
            <li><Out href={problemsUrl(id)}>Открой задачи на AoPS</Out><span>Удобнее на втором экране или на бумаге. Решения там же по ссылкам, не заглядывай раньше времени.</span></li>
            <li><b>Запусти часы</b><span>Отмечай ответы на бланке здесь. Пустая строка это пропуск.</span></li>
            <li><b>Сдай и проверь</b><span>Скопируешь ответы со страницы AoPS, балл посчитается сам.</span></li>
          </ol>
          {live ? (
            <><p>Сейчас идёт {paperName(live.id)}. Сначала закончи его.</p><div className="row"><Link className="btn" to={`/paper/${live.start}`}>Продолжить</Link></div></>
          ) : exam ? (
            <><p>Сейчас идёт пробный экзамен. Сначала закончи его.</p><div className="row"><Link className="btn" to={`/mock/${exam.start}`}>Продолжить</Link></div></>
          ) : (
            <div className="row"><button type="button" className="btn" onClick={start}>Начать, 75 минут</button></div>
          )}
        </section>
        {tries.length > 0 && (
          <section className="stack">
            <h2 className="h-md">Твои попытки</h2>
            <ul className="runs">
              {tries.map((p) => {
                const g = grade(p);
                return <li key={p.start}><Link to={`/paper/${p.start}`}><b>{g ? num(g.score) : '…'}</b><span>{dateRu(p.start)}<small>{g ? `верно ${g.ok}, пропущено ${g.skip}, ошибок ${g.bad}` : 'ответы ещё не проверены'}</small></span></Link></li>;
              })}
            </ul>
          </section>
        )}
        <div className="row"><Link className="link" to="/train/archive">Весь архив</Link></div>
      </div>
    </Shell>
  );
}

function Rows({ p, onMark }: { p: Paper; onMark?: (n: number, k: Letter) => void }) {
  return (
    <ol className="answers">
      {Array.from({ length: 25 }, (_, i) => {
        const mine = p.marks[i + 1];
        const right = p.key?.[i];
        const state = !right ? '' : !mine ? 'skip' : mine === right ? 'ok' : 'bad';
        return (
          <li key={i} role="group" aria-label={`Задача ${i + 1}`}>
            <b>{i + 1}</b>
            {LETTERS.map((k) => (
              <button
                key={k} type="button" disabled={!onMark} aria-pressed={mine === k} data-right={right === k ? '' : undefined}
                aria-label={`${k}${right === k ? ', верный ответ' : ''}`} onClick={() => onMark?.(i + 1, k)}
              ><span>{k}</span></button>
            ))}
            {right && <em data-state={state}>{state === 'ok' ? '+6' : state === 'bad' ? '0' : '+1,5'}<span className="sr-only">{state === 'ok' ? ', верно' : state === 'bad' ? ', ошибка' : ', пропуск'}</span></em>}
          </li>
        );
      })}
    </ol>
  );
}

function PaperForm({ p }: { p: Paper }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const left = p.start + MOCK_MS - useNow(true);
  const n = Object.keys(p.marks).length;
  const mark = (i: number, k: Letter) =>
    edit(p.start, (x) => {
      if (paperOver(x, Date.now())) return x;
      const { [i]: old, ...rest } = x.marks;
      return { ...x, marks: old === k ? rest : { ...rest, [i]: k } };
    });
  return (
    <Shell
      title={paperName(p.id)}
      focus={
        <>
          <div className="track track--set track--exam" aria-hidden="true">{Array.from({ length: 25 }, (_, i) => <i key={i} data-mark={p.marks[i + 1] ? 'clean' : 'open'} />)}</div>
          <div className="band-row band-row--exam">
            <Link className="band-back" to="/train/archive" aria-label="Выйти, часы продолжат идти"><Icon name="back" /></Link>
            <h1 className="band-title" tabIndex={-1}>{paperName(p.id).replace('AMC ', '')}</h1>
            <p className="clock" role="timer" data-low={left < 10 * 60_000 ? '' : undefined}><span className="sr-only">Осталось </span>{clock(left)}</p>
            <button type="button" className="btn" onClick={() => dialog.current?.showModal()}>Сдать</button>
          </div>
        </>
      }
    >
      <div className="sheet stack">
        <div className="between between--mid">
          <p>Нажми ещё раз, чтобы стереть. Отмечено {n} из 25.</p>
          <Out className="btn btn--line" href={problemsUrl(p.id)}>Открыть задачи</Out>
        </div>
        <Rows p={p} onMark={mark} />
      </div>
      <dialog ref={dialog} className="dialog" aria-labelledby="hand-t">
        <h2 className="h-lg" id="hand-t">Сдать бланк?</h2>
        <p>{n ? `Отмечено ${n} из 25, остальное пропуски по 1,5 балла. Исправить ответы потом нельзя.` : 'Бланк пустой, он не сохранится.'}</p>
        <div className="dialog-actions">
          <button type="button" className="btn btn--line" onClick={() => dialog.current?.close()}>Решать дальше</button>
          <button
            type="button" className="btn"
            onClick={() => (n ? edit(p.start, (x) => ({ ...x, end: Date.now() })) : update((s) => ({ ...s, papers: s.papers.filter((x) => x.start !== p.start) })))}
          >Сдать бланк</button>
        </div>
      </dialog>
    </Shell>
  );
}

function PaperCheck({ p }: { p: Paper }) {
  const s = useStore();
  const [text, setText] = useState('');
  const [bad, setBad] = useState(false);
  const g = grade(p);
  const cutoff = s.settings.cutoff;
  const found = keyLetters(text).length;
  useEffect(() => document.querySelector('h1')?.focus({ preventScroll: true }), [!!g]);
  return (
    <Shell
      title={paperName(p.id)}
      head={
        <div>
          <h1 className="h-xl" tabIndex={-1}>{!g ? 'Бланк сдан' : g.score >= cutoff ? 'Порог пройден' : `Не хватило ${num(cutoff - g.score)}`}</h1>
          <p className="lead-line">{paperName(p.id)}, {dateRu(p.start)}. {p.end ? `Закончено за ${plural(Math.max(1, Math.round((p.end - p.start) / 60_000)), 'минуту', 'минуты', 'минут')}` : 'Время вышло'}.</p>
        </div>
      }
    >
      <div className="sheet stack stack--lg">
        {g ? (
          <div className="result">
            <p className="result-num">{num(g.score)}</p>
            <div className="stack">
              <h2 className="h-lg">из 150</h2>
              <p>Верно <b>{g.ok}</b>, пропущено <b>{g.skip}</b>, ошибок <b>{g.bad}</b>.</p>
              <p className="muted">Порог сравнивается с нынешним: {num(cutoff)}. В прошлые годы он был другим.</p>
              <p><Out href={problemsUrl(p.id)}>Разобрать ошибки на AoPS</Out></p>
            </div>
          </div>
        ) : (
          <form
            className="stack exam-text"
            onSubmit={(e) => {
              e.preventDefault();
              const key = parseKey(text);
              setBad(!key);
              if (key) edit(p.start, (x) => ({ ...x, key }));
            }}
          >
            <h2 className="h-lg">Проверка</h2>
            <p><Out href={keyUrl(p.id)}>Открой ответы на AoPS</Out>, скопируй список и вставь сюда. Подойдёт и строка из 25 букв.</p>
            <label className="stack">
              <span>Ответы от 1 до 25</span>
              <textarea className="field" rows={4} value={text} spellCheck={false} autoCapitalize="characters" onChange={(e) => { setText(e.target.value); setBad(false); }} />
            </label>
            {bad && <div className="alert" role="alert"><p>Нужно ровно 25 букв от A до E{found ? `, а нашлось ${found}` : ''}. Скопируй только сам список.</p></div>}
            <div className="row"><button type="submit" className="btn" disabled={!text.trim()}>Посчитать балл</button></div>
          </form>
        )}
        <section className="stack">
          <h2 className="h-md">Твой бланк</h2>
          <Rows p={p} />
        </section>
        <div className="row">
          {p.key && <button type="button" className="link" onClick={() => edit(p.start, ({ key: _, ...x }) => x)}>Вставить ответы заново</button>}
          <Link className="link" to="/train/archive">Весь архив</Link>
        </div>
      </div>
    </Shell>
  );
}
