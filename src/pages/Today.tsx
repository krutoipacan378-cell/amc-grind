import { useNavigate } from 'react-router-dom';
import { Choices } from '../components/Choices.tsx';
import { Notes, Prose } from '../components/Markdown.tsx';
import { Level, Link, Oval, Ovals, Shell, blockAttr, plural } from '../components/ui.tsx';
import { BLOCKS, TOPICS, type TopicMeta } from '../content/syllabus.ts';
import { exists, isReady, poolOf, problemsOf, slugOf, topicOf, useTopic } from '../lib/content.ts';
import { paperOver } from '../lib/archive.ts';
import { doneSpeeds, startedTopics } from '../lib/speed.ts';
import { MOCK_MS, activeRun, deadline, finishedRuns } from '../lib/mock.ts';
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
    <section className="streak">
      <h2 className="h-md">{days ? `${plural(days, 'день', 'дня', 'дней')} подряд` : 'Серия дней'}</h2>
      <div className="days">
        {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((x) => <b key={x} aria-hidden="true">{x}</b>)}
        {cells.map((c, i) => (
          <span key={c} className="day" data-today={c === today ? '' : undefined} data-ahead={c > today ? '' : undefined}>
            <Oval mark={active.has(c) ? 'clean' : 'open'} seed={i} />
            <span>{Number(c.slice(8))}<span className="sr-only">{active.has(c) ? ', занимался' : c === today ? ', сегодня' : ''}</span></span>
          </span>
        ))}
      </div>
      <p className="muted small">
        {todayDone ? 'Сегодня засчитано.' : days ? 'Реши сегодня хотя бы одну задачу, чтобы не прервать.' : 'День засчитывается, если решена хотя бы одна задача.'}
      </p>
    </section>
  );
}

/** Задачи темы, решённые на экзамене или в наборе, не заменяют конспект. */
const begun = (s: State, slug: string) => s.attempts.some((a) => a.mode === 'practice' && slugOf(a.p) === slug);

function TodayHead({ s, topic }: { s: State; topic: TopicMeta }) {
  const list = problemsOf(topic.slug);
  const status = list.map((p) => statusOf(s, p.id));
  const started = begun(s, topic.slug);
  const i = status.indexOf('new');
  return (
    <div>
      <h1 className="h-xl">{topic.ru}</h1>
      <p className="lead-line">
        <Ovals items={status} current={started ? i : undefined} />
        <span>{started ? `Освоено ${mastery(s, topic.slug, list)}%, дальше задача ${i + 1} из ${list.length}` : 'Новая тема: сначала конспект в тетрадь, потом задачи'}</span>
      </p>
    </div>
  );
}

/** Следующая задача целиком: её можно начать решать прямо отсюда. */
function NextProblem({ s, topic }: { s: State; topic: TopicMeta }) {
  const nav = useNavigate();
  const { data } = useTopic(topic.slug);
  const list = problemsOf(topic.slug);
  const status = list.map((p) => statusOf(s, p.id));
  const started = begun(s, topic.slug);
  const i = status.indexOf('new');
  const p = data?.problems[i];
  const to = `/topic/${topic.slug}/practice/${i + 1}`;
  return (
    <section className="next">
      {started ? (
        <div className="sheet next-sheet">
          <p className="problem-num" aria-hidden="true">{i + 1}</p>
          <div className="next-body problem-body">
            {p && <Level n={p.level} />}
            {p ? <Prose src={p.statement} lang="en" /> : <div className="next-wait" />}
            {p && (
              <Choices
                options={p.options} answer={p.answer} picked={null} out={new Set()} wrong={new Set()} solved={false} locked={false}
                onTap={(k) => nav(to, { state: { pick: k }, viewTransition: true })} onOut={() => undefined}
              />
            )}
            <div className="row">
              <Link className="btn" to={to}>{`Решать задачу ${i + 1}`}</Link>
              <Link className="link" to={`/topic/${topic.slug}`}>Конспект</Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="sheet next-sheet next-sheet--notes">
          <div className="next-body">
            {data ? <div className="notes notes--peek"><Notes src={data.notes.split(/\n(?=## )/)[0]!} /></div> : <div className="next-wait" />}
            <div className="row">
              <Link className="btn" to={`/topic/${topic.slug}`}>Открыть конспект</Link>
              <Link className="link" to={`/topic/${topic.slug}/practice/1`}>Сразу к задачам</Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/** Вся программа одним бланком: по кружку на задачу. */
function Program({ s }: { s: State }) {
  let k = 0;
  return (
    <section className="program">
      <header className="between">
        <h2 className="h-lg">Программа</h2>
        <Link className="link" to="/map">Открыть карту</Link>
      </header>
      {BLOCKS.map((b) => {
        const ts = b.topics.filter((t) => !t.optional);
        const pct = Math.round(ts.reduce((a, t) => a + mastery(s, t.slug, problemsOf(t.slug)), 0) / ts.length);
        const items = b.topics.flatMap((t) => problemsOf(t.slug).map((p) => statusOf(s, p.id)));
        const from = (k += 97);
        return (
          <div key={b.id} className="program-row" data-block={blockAttr[b.id]}>
            <h3 lang="en">{b.en}</h3>
            {items.length ? <Ovals items={items} from={from} /> : <p className="muted">{plural(b.topics.length, 'тема', 'темы', 'тем')}, готовятся</p>}
            <b>{pct}%</b>
          </div>
        );
      })}
    </section>
  );
}

const TWO_WEEKS = 14 * 864e5;

/** Чем заняться сегодня. Строка закрашивается сама, когда дело сделано. */
function Plan({ s, topic, due }: { s: State; topic?: TopicMeta; due: number }) {
  const now = Date.now();
  const today = dayOf(now);
  const mine = s.attempts.filter((a) => dayOf(a.t) === today);
  const isToday = (t: number) => dayOf(t) === today;
  const reviewed = mine.filter((a) => a.mode === 'review').length;
  const solved = mine.filter((a) => a.mode === 'practice').length;
  const drills = doneSpeeds(s);
  const exams = [...finishedRuns(s, now).map((r) => r.start), ...s.papers.map((p) => p.start)];
  const started = startedTopics(s, poolOf()).size;
  const rows: { name: string; note: string; to: string; done: boolean }[] = [];
  if (due || reviewed) rows.push({ name: 'Повторение', note: due ? `ждёт ${plural(due, 'задача', 'задачи', 'задач')}` : 'всё повторено', to: '/mistakes', done: !due });
  if (topic || solved) rows.push({ name: 'Новые задачи', note: `${solved} из 5`, to: topic ? `/topic/${topic.slug}` : '/map', done: solved >= 5 });
  if (started >= 2) {
    const last = drills[0]?.start;
    rows.push({ name: 'Speed Drill', note: last && isToday(last) ? 'набор решён' : '10 задач на время', to: '/train/speed', done: !!last && isToday(last) });
  }
  const lastExam = Math.max(0, ...exams);
  if (started >= 10 && (now - lastExam > TWO_WEEKS || isToday(lastExam))) rows.push({ name: 'Пробный экзамен', note: isToday(lastExam) ? 'решён' : lastExam ? 'прошлый был больше двух недель назад' : '75 минут', to: '/train', done: isToday(lastExam) });
  if (s.attempts.length >= 50 && now - (s.saved ?? 0) > 30 * 864e5) rows.push({ name: 'Копия прогресса', note: 'скачай файл, прогресс хранится только в браузере', to: '/more', done: false });
  if (rows.length < 2) return null;
  return (
    <section className="plan">
      <h2 className="h-lg">План на сегодня</h2>
      <ul>
        {rows.map((r, i) => (
          <li key={r.name}><Link to={r.to}><Oval mark={r.done ? 'clean' : 'open'} seed={i} /><b>{r.name}</b><span>{r.note}</span>{r.done && <span className="sr-only">, готово</span>}</Link></li>
        ))}
      </ul>
    </section>
  );
}

export function Today() {
  const s = useStore();
  const topic = nextTopic(s);
  const due = dueReviews(s, dayOf(Date.now())).filter(exists);
  const run = activeRun(s, Date.now());
  const paper = s.papers.find((p) => !paperOver(p, Date.now()));
  const until = run ? deadline(run) : paper ? paper.start + MOCK_MS : 0;
  const soon = Object.entries(s.reviews).filter(([id, r]) => !r.done && exists(id)).map(([, r]) => r.due).sort()[0];
  return (
    <Shell
      title="Сегодня" block={topic?.block}
      head={
        <>
          {topic ? <TodayHead s={s} topic={topic} /> : (
            <div>
              <h1 className="h-xl">Все готовые темы пройдены</h1>
              <p className="lead-line">Новые темы появятся на карте.{due.length > 0 && ' Пока можно повторить ошибки.'}</p>
            </div>
          )}
          <Streak s={s} />
          {until > 0 && <Link className="btn exam-on" to={run ? `/mock/${run.start}` : `/paper/${paper!.start}`}>Продолжить экзамен, {plural(Math.ceil((until - Date.now()) / 60_000), 'минута', 'минуты', 'минут')}</Link>}
        </>
      }
    >
      <div className={topic ? 'today' : 'today today--done'}>
        {topic && <NextProblem s={s} topic={topic} />}
        <Plan s={s} topic={topic} due={due.length} />
        <section className="sheet due">
          <h2 className="h-md">{due.length ? `Повторить ${plural(due.length, 'задачу', 'задачи', 'задач')}` : 'Повторять нечего'}</h2>
          {due.length ? (
            <ul>
              {due.slice(0, 4).map((id, i) => {
                const t = topicOf(id);
                const slug = slugOf(id);
                return (
                  <li key={id} data-block={blockAttr[t.block]}>
                    <Oval mark={statusOf(s, id) === 'failed' ? 'failed' : 'helped'} seed={i} />
                    <span>{t.ru}<small>{slug !== t.slug && `экзамен, вариант ${slug.slice(5)}, `}задача {problemsOf(slug).findIndex((p) => p.id === id) + 1}</small></span>
                  </li>
                );
              })}
            </ul>
          ) : <p>{soon ? `Ближайший возврат ${new Date(`${soon}T12:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}.` : 'Задачи с ошибкой возвращаются через 1, 3, 7, 21 и 60 дней.'}</p>}
          {due.length > 4 && <p className="muted">И ещё {due.length - 4}.</p>}
          {due.length ? <Link className="btn" to="/mistakes/review">Повторить</Link> : <Link className="link" to="/mistakes">Все ошибки</Link>}
        </section>
      </div>
      <Program s={s} />
    </Shell>
  );
}
