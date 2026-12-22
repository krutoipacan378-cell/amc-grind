import { Link } from 'react-router-dom';
import { BlockSign, Shell, plural } from '../components/ui.tsx';
import { BLOCKS, TOPICS } from '../content/syllabus.ts';
import { exists, isReady, problemsOf } from '../lib/content.ts';
import { dueReviews, mastery, statusOf, streak } from '../lib/stats.ts';
import { addDays, dayOf, useStore, type State } from '../lib/store.ts';

/** Куда вести: последняя незаконченная тема, иначе первая незаконченная по порядку. */
function nextTopic(s: State) {
  const open = (slug: string) => isReady(slug) && problemsOf(slug).some((p) => statusOf(s, p.id) === 'new');
  return TOPICS.find((t) => t.slug === s.last && open(t.slug)) ?? TOPICS.find((t) => open(t.slug));
}

export function Streak({ s }: { s: State }) {
  const today = dayOf(Date.now());
  const { days, todayDone } = streak(s.attempts, today);
  const active = new Set(s.attempts.map((a) => dayOf(a.t)));
  const [y, m, d] = today.split('-').map(Number) as [number, number, number];
  const monday = addDays(today, -((new Date(y, m - 1, d).getDay() + 6) % 7));
  const cells = Array.from({ length: 14 }, (_, i) => addDays(monday, i - 7));
  return (
    <section className="sheet stack">
      <div>
        <h2 className="subtitle">{days ? `${plural(days, 'день', 'дня', 'дней')} подряд` : 'Серия дней'}</h2>
        <p className="muted small">
          {todayDone ? 'Сегодня засчитано.' : days ? 'Реши сегодня хотя бы одну задачу, чтобы не прервать.' : 'День засчитывается, если решена хотя бы одна задача.'}
        </p>
      </div>
      <div className="streak">
        {cells.map((c, i) => (
          <span key={c} className="day" data-state={active.has(c) ? 'correct' : c === today ? 'today' : 'open'}>
            {i < 7 ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'][i] : ''}
            <span className="bubble">{Number(c.slice(8))}<span className="sr-only">{active.has(c) ? ', занимался' : c === today ? ', сегодня' : ''}</span></span>
          </span>
        ))}
      </div>
    </section>
  );
}

export function Today() {
  const s = useStore();
  const topic = nextTopic(s);
  const due = dueReviews(s, dayOf(Date.now())).filter(exists);
  const list = topic ? problemsOf(topic.slug) : [];
  const n = topic ? list.findIndex((p) => statusOf(s, p.id) === 'new') + 1 : 0;
  const started = list.some((p) => statusOf(s, p.id) !== 'new');
  return (
    <Shell title="Сегодня">
      <h1 className="title">Сегодня</h1>
      {topic ? (
        <section className="sheet stack">
          <div className="row" style={{ flexWrap: 'nowrap' }}>
            <BlockSign block={topic.block} />
            <div>
              <h2 className="subtitle">{topic.ru}</h2>
              <p className="muted">{BLOCKS.find((b) => b.id === topic.block)!.en}. {started ? `Освоено ${mastery(s, topic.slug, list)}%, впереди задача ${n} из ${list.length}.` : 'Сначала конспект в тетрадь, потом задачи.'}</p>
            </div>
          </div>
          <div className="row">
            {started
              ? <Link className="btn btn--primary" to={`/topic/${topic.slug}/practice/${n}`}>Продолжить с задачи {n}</Link>
              : <Link className="btn btn--primary" to={`/topic/${topic.slug}`}>Открыть конспект</Link>}
            {started && <Link className="btn" to={`/topic/${topic.slug}`}>Конспект</Link>}
          </div>
        </section>
      ) : (
        <section className="empty">
          <h2 className="subtitle">Все готовые темы пройдены</h2>
          <p>Новые темы появятся на карте. Пока можно повторить ошибки.</p>
          <Link className="btn" to="/map">Открыть карту</Link>
        </section>
      )}
      <div className="overview">
        <section className="sheet stack">
          <div>
            <h2 className="subtitle">{due.length ? `На повторении ${plural(due.length, 'задача', 'задачи', 'задач')}` : 'Повторять сегодня нечего'}</h2>
            <p className="muted small">Задачи с ошибкой возвращаются через 1, 3, 7, 21 и 60 дней.</p>
          </div>
          <div className="row">
            {due.length ? <Link className="btn btn--primary" to="/mistakes/review">Повторить</Link> : <Link className="btn" to="/mistakes">Все ошибки</Link>}
          </div>
        </section>
        <Streak s={s} />
      </div>
    </Shell>
  );
}
