import { useEffect, useRef, useState } from 'react';
import { num } from '../components/Exam.tsx';
import { Modes } from '../components/Modes.tsx';
import { Ovals, PenMark, Shell, plural } from '../components/ui.tsx';
import { mockValue } from '../lib/stats.ts';
import { best, series, values, type Choice, type Situation } from '../lib/skip.ts';
import { getState, update, useStore } from '../lib/store.ts';

const two = (x: number) => num(Math.round(x * 100) / 100);
const OF = ['', '', 'двух', 'трёх', 'четырёх', 'пяти'];
const times = (n: number) => plural(n, 'раз', 'раза', 'раз');
const tasks = (k: number) => (k === 1 ? 'одну другую задачу' : k === 2 ? 'две другие задачи' : 'три другие задачи');

/** Вычисление не рвётся между строками. */
const solid = (x: string) => x.replace(/ ([:·=]) /g, '\u00a0$1\u00a0');

/** Серия переживает уход на другую вкладку, но не закрытие сайта. */
let kept: { xs: Situation[]; got: Choice[]; i: number } | null = null;

/** Условие ситуации, подписи кнопок и объяснение с числами. */
function tell(x: Situation): { title: string; text: string; act: string; skip: string; why: string } {
  const v = values(x);
  if (x.kind === 'guess') {
    const out = 5 - x.n;
    return {
      title: `Задача #${x.no}, времени больше нет`,
      text: out ? `Ты вычеркнул ${plural(out, 'вариант', 'варианта', 'вариантов')}, осталось ${x.n}. Какой из них верный, не знаешь.` : 'Ни одного варианта вычеркнуть не вышло, остались все 5.',
      act: `Угадать из ${OF[x.n]}`,
      skip: 'Пропустить',
      why: `Угадывание из ${OF[x.n]} приносит в среднем 6 : ${x.n} = ${two(v.act)} балла, пропуск всегда 1,5. ${
        x.n === 4 ? 'Выходит поровну, засчитаны оба ответа. Без риска спокойнее пропустить.' : v.act > v.skip ? 'Угадывать выгоднее.' : 'Пропуск выгоднее.'}`,
    };
  }
  if (x.kind === 'time') {
    const others = x.q ? `Условия ещё не читал, такие обычно решаешь верно ${times(x.q)} из 10.` : x.k === 1 ? 'Условие прочитал, идей в нём нет.' : 'Условия прочитал, идей в них нет.';
    const each = x.q ? `${plural(x.k, 'другая задача', 'другие задачи', 'других задач')} по 6 · ${num(x.q / 10)} = ${two(0.6 * x.q)}` : `${x.k === 1 ? 'другая задача' : 'другие задачи'} без идей, это только пропуск`;
    return {
      title: `Осталось ${plural(x.min, 'минута', 'минуты', 'минут')}`,
      text: `Задача #${x.no} начата, путь виден, но съест всё время. Так ты доводишь до верного ответа ${times(x.p)} из 10. Вместо неё успеешь ${tasks(x.k)}. ${others}`,
      act: `Дорешать #${x.no}`,
      skip: `Пропустить #${x.no}`,
      why: `Дорешать: 6 · ${num(x.p / 10)} и ${plural(x.k, 'пропуск', 'пропуска', 'пропусков')}, в среднем ${two(v.act)} балла. Пропустить: 1,5 и ${each}, вместе ${two(v.skip)}. ${v.act > v.skip ? 'Дорешать выгоднее.' : 'Пропустить выгоднее: начатая задача не стоит дороже нетронутой.'}`,
    };
  }
  const base = 6 * x.ok + 1.5 * x.skip;
  return {
    title: 'Последняя задача, порог рядом',
    text: `Верно ${x.ok}, пропущено ${x.skip}, ошибок ${x.bad}. Это ${num(base)}, а для AIME нужно ${num(x.cutoff)}. Осталась одна задача и ${plural(x.n, 'вариант', 'варианта', 'вариантов')} в ней.`,
    act: `Угадать из ${OF[x.n]}`,
    skip: 'Пропустить',
    why: base + 1.5 >= x.cutoff
      ? `С пропуском выходит ${num(base + 1.5)}: порог уже пройден. Ошибка оставила бы ${num(base)}, и он был бы потерян.`
      : `С пропуском выходит ${num(base + 1.5)}, этого мало. Верный ответ даёт ${num(base + 6)}. Шанс 1 из ${x.n} лучше, чем никакого, поэтому у порога угадывают даже из пяти.`,
  };
}

export function SkipTab() {
  const s = useStore();
  const [xs, setXs] = useState<Situation[] | null>(() => kept?.xs ?? null);
  const begin = () => {
    kept = null;
    setXs(series(getState().settings.cutoff, Math.random));
  };
  const own = mockValue(s.attempts).filter((x) => x.total >= 5);
  const top = s.skips.reduce((a, r) => Math.max(a, r.ok / r.n), 0);
  return (
    <Shell title="Решать или пропустить" head={<div><h1 className="h-xl">Решать или пропустить</h1><p className="lead-line">Пропуск это 1,5 балла без риска. Иногда он дороже ответа</p></div>}>
      <Modes>
        <div className={xs ? 'sheet stack stack--lg' : 'sheet duo'}>
          {xs ? <Series key={xs.map((x) => JSON.stringify(x)).join()} xs={xs} onExit={() => { kept = null; setXs(null); }} onAgain={begin} /> : (
            <>
              <section className="stack exam-text">
                <h2 className="h-lg">10 ситуаций с экзамена</h2>
                <p>Решать ничего не нужно. Прочитай, что происходит, и выбери: отвечать или пропустить. После каждой сразу объяснение с числами.</p>
                {s.skips.length > 0 && <p>Лучшая серия: <b>{Math.round(top * 100)}%</b> верных решений.</p>}
                <div className="row"><button type="button" className="btn" onClick={begin}>Начать</button></div>
              </section>
              <section className="stack">
                <h2 className="h-md">Цена угадывания</h2>
                <div className="bars bars--ev">
                  {[2, 3, 4, 5].map((n) => (
                    <div key={n} className="bar">
                      <span>из {n}</span>
                      <span className="bar-track"><i style={{ width: `${100 / n * 2}%` }} /><em style={{ left: '50%' }} /></span>
                      <b>{two(6 / n)}</b>
                    </div>
                  ))}
                </div>
                <p className="muted small">Средний балл, если угадывать из стольких вариантов. Черта: 1,5 балла за пропуск.</p>
              </section>
              <section className="stack exam-text">
                <h2 className="h-md">Правила</h2>
                <ul className="rules">
                  <li>Осталось 2–3 варианта: отвечай. Осталось 5: пропускай. При 4 выходит поровну.</li>
                  <li>Время тоже стоит баллов. Застрял на задаче, а впереди непрочитанные: иди дальше.</li>
                  <li>У самого порога считай не средний балл, а шанс пройти. Хватает с пропуском: пропускай. Не хватает: угадывай.</li>
                </ul>
              </section>
              {own.length > 0 && (
                <section className="stack exam-text">
                  <h2 className="h-md">По твоим экзаменам</h2>
                  <ul className="rules">
                    {own.map((x) => (
                      <li key={x.key}>
                        #{x.key}: верно {x.ok} из {x.total}, ответ приносит в среднем {two(x.value!)}. {x.value! < 1.5 ? 'Меньше пропуска: отвечай, только когда уверен.' : x.value! < 3 ? 'Чуть больше пропуска, в сомнениях пропускай.' : 'Отвечать здесь выгодно.'}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
        </div>
      </Modes>
    </Shell>
  );
}

function Series({ xs, onExit, onAgain }: { xs: Situation[]; onExit: () => void; onAgain: () => void }) {
  const [got, setGot] = useState<Choice[]>(() => kept?.got ?? []);
  const [i, setI] = useState(() => kept?.i ?? 0);
  useEffect(() => {
    kept = i < xs.length ? { xs, got, i } : null;
  }, [xs, got, i]);
  const head = useRef<HTMLHeadingElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const hits = got.map((c, j) => best(xs[j]!).includes(c));
  const ok = hits.filter(Boolean).length;
  const given = got[i];
  useEffect(() => {
    head.current?.focus({ preventScroll: true });
    // Вся ситуация с кнопками видна сразу, без заголовка страницы
    head.current?.closest('.folder')?.scrollIntoView({ block: 'start' });
  }, [i]);
  useEffect(() => {
    if (!given) return;
    next.current?.focus({ preventScroll: true });
    next.current?.scrollIntoView({ block: 'nearest' });
  }, [given]);
  const choose = (c: Choice) => {
    if (given) return;
    const all = [...got, c];
    setGot(all);
    if (all.length === xs.length) update((s) => ({ ...s, skips: [...s.skips, { t: Date.now(), ok: all.filter((y, j) => best(xs[j]!).includes(y)).length, n: xs.length }] }));
  };
  if (i === xs.length) {
    const miss = xs.filter((_, j) => !hits[j]);
    return (
      <>
        <div className="result">
          <p className="result-num">{ok}</p>
          <div className="stack">
            <h2 className="h-lg" ref={head} tabIndex={-1}>из {xs.length} решений верны</h2>
            <div className="result-ovals"><Ovals items={hits.map((h) => (h ? 'clean' : 'failed'))} /></div>
          </div>
        </div>
        {miss.length > 0 && (
          <section className="stack">
            <h2 className="h-md">Где терялись баллы</h2>
            <ul className="weak weak--text">{miss.map((x, j) => { const t = tell(x); return <li key={j}><h3>{t.title}</h3><p>{t.text} {solid(t.why)}</p></li>; })}</ul>
          </section>
        )}
        <div className="row"><button type="button" className="btn" onClick={onAgain}>Ещё серия</button><button type="button" className="link" onClick={onExit}>К правилам</button></div>
      </>
    );
  }
  const x = xs[i]!;
  const t = tell(x);
  const right = given && best(x).includes(given);
  return (
    <section className="situation" key={i}>
      <p className="problem-num" aria-hidden="true">{i + 1}</p>
      <div className="stack">
        <Ovals items={xs.map((_, j) => (j in hits ? (hits[j] ? 'clean' : 'failed') : 'new'))} current={given ? undefined : i} />
        <h2 className="h-lg" ref={head} tabIndex={-1}>{t.title}</h2>
        <p className="situation-text">{t.text}</p>
        <div className="duel">
          {(['act', 'skip'] as const).map((c) => (
            <button key={c} type="button" className="btn btn--line" aria-pressed={given === c} disabled={!!given && given !== c} onClick={() => choose(c)}>{t[c]}</button>
          ))}
        </div>
        <div aria-live="polite">
          {given && (
            <div className={right ? 'panel panel--ok' : 'panel panel--bad'}>
              <h3 className="panel-title"><PenMark ok={!!right} />{right ? 'Верно' : 'Невыгодно'}</h3>
              <div className="panel-body"><p>{solid(t.why)}</p></div>
            </div>
          )}
        </div>
        {given && <div className="row"><button type="button" ref={next} className="btn" onClick={() => setI(i + 1)}>{i === xs.length - 1 ? 'Итог' : 'Следующая ситуация'}</button></div>}
      </div>
    </section>
  );
}
