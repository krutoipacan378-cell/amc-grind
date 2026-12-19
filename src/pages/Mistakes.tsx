import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ProblemRunner } from '../components/ProblemRunner.tsx';
import { BlockSign, Icon, Shell, plural } from '../components/ui.tsx';
import { topicBySlug } from '../content/syllabus.ts';
import { exists, problemsOf, slugOf, useTopic } from '../lib/content.ts';
import { dueReviews } from '../lib/stats.ts';
import { INTERVALS, dayOf, useStore } from '../lib/store.ts';

const dateRu = (day: string) => {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
};

export function Mistakes() {
  const s = useStore();
  const today = dayOf(Date.now());
  const due = dueReviews(s, today).filter(exists);
  const rows = Object.entries(s.reviews)
    .filter(([id]) => exists(id))
    .sort((a, b) => Number(!!a[1].done) - Number(!!b[1].done) || a[1].due.localeCompare(b[1].due));
  return (
    <Shell title="Ошибки">
      <h1 className="title">Ошибки</h1>
      {rows.length === 0 ? (
        <section className="empty">
          <h2 className="subtitle">Ошибок пока нет</h2>
          <p>Сюда попадёт каждая задача, где первый ответ был неверным или понадобилась подсказка. Она вернётся через 1, 3, 7, 21 и 60 дней.</p>
          <Link className="btn" to="/map">Выбрать тему</Link>
        </section>
      ) : (
        <>
          <section className="sheet stack">
            <h2 className="subtitle">{due.length ? `Сегодня ${plural(due.length, 'задача', 'задачи', 'задач')}` : 'Сегодня повторять нечего'}</h2>
            <p className="muted">Решишь чисто: задача вернётся позже. Ошибёшься: вернётся завтра.</p>
            {due.length > 0 && <div className="row"><Link className="btn btn--primary" to="/mistakes/review">Начать повторение</Link></div>}
          </section>
          <section className="sheet">
            <h2 className="subtitle">Все задачи на повторении</h2>
            <ul className="list" style={{ padding: 0, listStyle: 'none' }}>
              {rows.map(([id, r]) => {
                const t = topicBySlug(slugOf(id))!;
                const i = problemsOf(t.slug).findIndex((p) => p.id === id);
                return (
                  <li key={id}><Link className="list-row" to={`/topic/${t.slug}/practice/${i + 1}`}>
                    <BlockSign block={t.block} small />
                    <span className="list-main">Задача {i + 1}, #{problemsOf(t.slug)[i]!.level}<br /><span className="muted small">{t.ru}</span></span>
                    <span className="muted small" style={{ textAlign: 'right' }}>
                      {r.done ? 'закреплена' : r.due <= today ? 'сегодня' : dateRu(r.due)}
                      {!r.done && <><br />шаг {r.step + 1} из {INTERVALS.length}</>}
                    </span>
                  </Link></li>
                );
              })}
            </ul>
          </section>
        </>
      )}
    </Shell>
  );
}

export function ReviewRun() {
  const s = useStore();
  // очередь фиксируется при входе: после ответа задача уходит из «на сегодня», но порядок не сбивается
  const [queue] = useState(() => dueReviews(s, dayOf(Date.now())).filter(exists));
  const [i, setI] = useState(0);
  const id = queue[i];
  if (!id) {
    const ok = queue.filter((q) => s.attempts.findLast((a) => a.p === q)?.clean).length;
    return (
      <Shell title="Повторение" read>
        <section className="empty">
          <h1 className="subtitle">{queue.length ? 'Повторение закончено' : 'Повторять сегодня нечего'}</h1>
          <p>{queue.length ? `Чисто решено ${ok} из ${queue.length}. ${ok < queue.length ? 'Остальные вернутся завтра.' : 'Следующая встреча с ними позже.'}` : 'Загляни завтра или реши новую тему.'}</p>
          <Link className="btn btn--primary" to="/">На главную</Link>
        </section>
      </Shell>
    );
  }
  return <ReviewOne key={id} id={id} i={i} total={queue.length} onNext={() => setI(i + 1)} />;
}

function ReviewOne({ id, i, total, onNext }: { id: string; i: number; total: number; onNext: () => void }) {
  const slug = slugOf(id);
  const { data, error } = useTopic(slug);
  const problem = data?.problems.find((p) => p.id === id);
  const last = i === total - 1;
  return (
    <Shell title="Повторение" focus read>
      <header className="topbar">
        <Link className="btn btn--quiet btn--icon" to="/mistakes" aria-label="Назад к ошибкам"><Icon name="back" /></Link>
        <h1 className="topbar-title" tabIndex={-1} style={{ fontSize: 'inherit' }}>Повторение, {i + 1} из {total}</h1>
      </header>
      {error && <div className="empty"><h2 className="subtitle">Задача не загрузилась</h2><p>Проверь интернет и обнови страницу.</p></div>}
      {problem && <ProblemRunner problem={problem} mode="review" last={last} nextLabel={last ? 'Закончить' : 'Следующая задача'} onNext={onNext} />}
    </Shell>
  );
}
