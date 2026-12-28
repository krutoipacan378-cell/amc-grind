import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Opening } from '../components/Markdown.tsx';
import { ProblemRunner } from '../components/ProblemRunner.tsx';
import { Modes } from '../components/Modes.tsx';
import { FocusBand, Link, MARK, Oval, Ovals, Shell, blockAttr, plural } from '../components/ui.tsx';
import { TOPICS } from '../content/syllabus.ts';
import { exists, poolOf, problemsOf, slugOf, topicOf, useTopic } from '../lib/content.ts';
import { MIX_N, pickWeak, startedTopics } from '../lib/speed.ts';
import { dueReviews, statusOf } from '../lib/stats.ts';
import { INTERVALS, dayOf, useStore } from '../lib/store.ts';

const dateRu = (day: string) => {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
};

function Start({ slug, i }: { slug: string; i: number }) {
  const p = useTopic(slug).data?.problems[i];
  return p ? <Opening statement={p.statement} /> : <span className="opening">задача {i + 1}</span>;
}

export function Mistakes() {
  const s = useStore();
  const today = dayOf(Date.now());
  const due = dueReviews(s, today).filter(exists);
  const rows = Object.entries(s.reviews)
    .filter(([id]) => exists(id))
    .sort((a, b) => Number(!!a[1].done) - Number(!!b[1].done) || a[1].due.localeCompare(b[1].due));
  const groups = [
    ['Сегодня', rows.filter(([, r]) => !r.done && r.due <= today)],
    ['Позже', rows.filter(([, r]) => !r.done && r.due > today)],
    ['Закреплены', rows.filter(([, r]) => r.done)],
  ] as const;
  return (
    <Shell
      title="Ошибки"
      head={
        <>
          <h1 className="h-xl">Ошибки</h1>
          {due.length > 0 && <Link className="btn" to="/mistakes/review">Повторить {plural(due.length, 'задачу', 'задачи', 'задач')}</Link>}
        </>
      }
    >
      {rows.length === 0 ? (
        <section className="sheet stack">
          <h2 className="h-lg">Ошибок пока нет</h2>
          <p>Сюда попадёт каждая задача, где первый ответ был неверным или понадобилась подсказка. Она вернётся через 1, 3, 7, 21 и 60 дней.</p>
          <div className="row"><Link className="btn" to="/map">Выбрать тему</Link></div>
        </section>
      ) : (
        <section className="sheet">
          <p className="muted">Решишь чисто: закрасится ещё один кружок, задача вернётся позже. Ошибёшься: вернётся завтра и начнёт сначала.</p>
          {groups.map(([name, list]) => list.length > 0 && (
            <div key={name} className="review-group">
              <h2 className="h-md">{name}</h2>
              <ul>
                {list.map(([id, r], j) => {
                  const t = topicOf(id);
                  const slug = slugOf(id);
                  const i = problemsOf(slug).findIndex((p) => p.id === id);
                  const step = r.done ? INTERVALS.length : r.step;
                  return (
                    <li key={id} data-block={blockAttr[t.block]}>
                      <Link className="review" to={slug === t.slug ? `/topic/${slug}/practice/${i + 1}` : `/mistakes/review/${id}`}>
                        <b>{t.ru}</b>
                        <Start slug={slug} i={i} />
                        <span className="ovals" role="img" aria-label={`Пройдено повторений: ${step} из ${INTERVALS.length}`}>
                          {INTERVALS.map((d, q) => <Oval key={d} mark={q < step ? 'clean' : 'open'} seed={j * 3 + q} />)}
                        </span>
                        <span className="review-day">{r.done ? 'готово' : r.due <= today ? `уровень #${problemsOf(slug)[i]!.level}` : dateRu(r.due)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </section>
      )}
    </Shell>
  );
}

export function ReviewRun() {
  const s = useStore();
  // Задача экзамена открывается отсюда одна: своей темы с практикой у неё нет
  const { id: one } = useParams();
  // очередь фиксируется при входе: после ответа задача уходит из «на сегодня», но порядок не сбивается
  const [queue] = useState(() => (one ? [one] : dueReviews(s, dayOf(Date.now()))).filter(exists));
  const [i, setI] = useState(0);
  const id = queue[i];
  if (!id) {
    const ok = queue.filter((q) => s.attempts.findLast((a) => a.p === q)?.clean).length;
    return (
      <Shell
        title="Повторение"
        head={
          <div>
            <h1 className="h-xl">{queue.length ? 'Повторение закончено' : 'Повторять сегодня нечего'}</h1>
            {queue.length > 0 && <p className="lead-line"><Ovals items={queue.map((q) => statusOf(s, q))} /></p>}
          </div>
        }
      >
        <section className="sheet stack">
          <p>{queue.length ? `Чисто решено ${ok} из ${queue.length}. ${ok < queue.length ? 'Остальные вернутся завтра.' : 'Следующий возврат у всех позже.'}` : 'Загляни завтра или реши новую тему.'}</p>
          <div className="row"><Link className="btn" to="/">На главную</Link></div>
        </section>
      </Shell>
    );
  }
  return <ReviewOne key={id} id={id} i={i} queue={queue} mode="review" onNext={() => setI(i + 1)} />;
}

function ReviewOne({ id, i, queue, mode, onNext }: { id: string; i: number; queue: string[]; mode: 'review' | 'practice'; onNext: () => void }) {
  const mix = mode === 'practice';
  const s = useStore();
  const slug = slugOf(id);
  const meta = topicOf(id);
  const { data, error } = useTopic(slug);
  const problem = data?.problems.find((p) => p.id === id);
  const total = queue.length;
  const last = i === total - 1;
  return (
    <Shell
      title={mix ? 'Вперемешку' : 'Повторение'} block={mix ? undefined : meta.block}
      focus={<FocusBand back={mix ? '/train' : '/mistakes'} backLabel={mix ? 'Назад к режимам' : 'Назад к ошибкам'} title={`${mix ? 'Вперемешку' : 'Повторение'}, ${i + 1} из ${total}`} note={mix ? undefined : meta.ru} marks={queue.map((q, j) => (j < i ? statusOf(s, q) : 'new'))} at={i} />}
    >
      {error && <div className="stack"><h2 className="h-md">Задача не загрузилась</h2><p>Проверь интернет и обнови страницу.</p></div>}
      {problem && <ProblemRunner problem={problem} mode={mode} last={last} num={i + 1} nextLabel={last ? 'Закончить' : 'Следующая задача'} onNext={onNext} />}
    </Shell>
  );
}

/** Задачи из разных тем подряд: заодно тренируется выбор приёма, а не только сам приём. */
export function MixTab() {
  const s = useStore();
  const [queue, setQueue] = useState<string[] | null>(null);
  const [i, setI] = useState(0);
  const start = () => {
    setQueue(pickWeak(s, poolOf(), Date.now(), Math.random));
    setI(0);
  };
  const id = queue?.[i];
  if (queue && id) return <ReviewOne key={id} id={id} i={i} queue={queue} mode="practice" onNext={() => setI(i + 1)} />;
  const topics = startedTopics(s, poolOf());
  const begun = topics.size;
  const clean = queue?.filter((q) => statusOf(s, q) === 'clean').length;
  return (
    <Shell
      title="Вперемешку"
      head={
        <div>
          <h1 className="h-xl">{queue ? `Чисто ${clean} из ${queue.length}` : 'Вперемешку'}</h1>
          <p className="lead-line">{queue ? <Ovals items={queue.map((q) => statusOf(s, q))} /> : `${MIX_N} задач из разных тем, без часов`}</p>
        </div>
      }
    >
      <Modes>
        <div className={queue ? 'sheet stack stack--lg' : 'sheet duo'}>
          {queue && (
            <section className="stack">
              <h2 className="h-lg">Какие это были темы</h2>
              <ul className="review-group">
                {queue.map((q, j) => {
                  const t = topicOf(q);
                  return (
                    <li key={q} data-block={blockAttr[t.block]}>
                      <Link className="review" to={`/topic/${t.slug}/practice/${problemsOf(t.slug).findIndex((p) => p.id === q) + 1}`}>
                        <b>{t.ru}</b><Start slug={t.slug} i={problemsOf(t.slug).findIndex((p) => p.id === q)} /><Oval mark={MARK[statusOf(s, q)]} seed={j} /><span className="review-day">уровень #{problemsOf(t.slug).find((p) => p.id === q)!.level}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          <section className="stack exam-text">
            {!queue && <h2 className="h-lg">Тема заранее не известна</h2>}
            {!queue && <p>В теме ты знаешь, какой приём нужен. На экзамене нет: сначала надо узнать задачу. Здесь подряд идут задачи из тем, которые ты уже начал. Чаще всего попадаются те, где была ошибка.</p>}
            {begun > 1 ? (
              <div className="row"><button type="button" className="btn" onClick={start}>{queue ? 'Ещё набор' : `Начать, ${MIX_N} задач`}</button></div>
            ) : (
              <><p>{begun ? 'Начата только одна тема, мешать пока не с чем. Начни вторую.' : 'Нужны хотя бы две начатые темы. Открой любую на карте.'}</p><div className="row"><Link className="btn" to="/map">Выбрать тему</Link></div></>
            )}
          </section>
          {!queue && begun > 1 && (
            <section className="stack">
              <h2 className="h-md">Из каких тем</h2>
              <ul className="begun">
                {TOPICS.filter((t) => topics.has(t.slug)).map((t) => <li key={t.slug} data-block={blockAttr[t.block]}><Link className="link" to={`/topic/${t.slug}`}>{t.ru}</Link></li>)}
              </ul>
              <p className="muted small">Начни новую тему на карте, и её задачи добавятся сюда.</p>
            </section>
          )}
        </div>
      </Modes>
    </Shell>
  );
}
