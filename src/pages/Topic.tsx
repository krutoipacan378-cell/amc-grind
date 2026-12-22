import { useEffect } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Inline, Notes, Prose } from '../components/Markdown.tsx';
import { ProblemRunner } from '../components/ProblemRunner.tsx';
import { BlockSign, Dots, Icon, Shell, blockAttr, plural } from '../components/ui.tsx';
import { BLOCKS, TOPICS, topicBySlug } from '../content/syllabus.ts';
import type { TopicContent } from '../content/types.ts';
import { isReady, problemsOf, useTopic } from '../lib/content.ts';
import { mastery, statusOf } from '../lib/stats.ts';
import { update, useStore } from '../lib/store.ts';

const TABS = [
  ['notes', 'Конспект'],
  ['tricks', 'Приёмы'],
  ['practice', 'Практика'],
  ['summary', 'Сводка'],
] as const;
type Tab = (typeof TABS)[number][0];

export function TopicPage() {
  const { slug = '', tab = 'notes', n } = useParams();
  const meta = topicBySlug(slug);
  if (!meta || !isReady(slug) || !TABS.some(([t]) => t === tab)) return <Navigate to="/map" replace />;
  return <Topic key={slug} slug={slug} tab={tab as Tab} n={n ? Number(n) : undefined} />;
}

function Topic({ slug, tab, n }: { slug: string; tab: Tab; n?: number }) {
  const meta = topicBySlug(slug)!;
  const block = BLOCKS.find((b) => b.id === meta.block)!;
  const { data, error } = useTopic(slug);

  // «Сегодня» ведёт в тему, где решают задачи, а не туда, куда просто заглянули
  const solving = tab === 'practice' && !!n;
  useEffect(() => { if (solving) update((s) => (s.last === slug ? s : { ...s, last: slug })); }, [slug, solving]);
  useEffect(() => {
    if (data && (tab === 'notes' || tab === 'tricks')) {
      update((s) => (s.read[slug]?.[tab] ? s : { ...s, read: { ...s.read, [slug]: { ...s.read[slug], [tab]: true } } }));
    }
  }, [slug, tab, data]);

  if (tab === 'practice' && n) return <Practice slug={slug} n={n} data={data} error={error} />;
  const num = block.topics.findIndex((t) => t.slug === slug) + 1;
  return (
    <Shell title={meta.ru} read>
      <header className="topbar">
        <Link className="btn btn--quiet btn--icon" to="/map" aria-label="Назад к карте"><Icon name="back" /></Link>
        <BlockSign block={meta.block} small />
        <span className="topbar-title">{block.en}, {`тема\u00a0${num}\u00a0из\u00a0${block.topics.length}`}</span>
      </header>
      <nav className="tabs" aria-label="Разделы темы">
        {TABS.map(([t, label]) => (
          <Link
            key={t} className="tab" aria-current={t === tab ? 'page' : undefined} to={`/topic/${slug}/${t}`} replace
          >
            {label}
          </Link>
        ))}
      </nav>
      {error && <LoadError />}
      {data && tab === 'notes' && <NotesTab slug={slug} data={data} />}
      {data && tab === 'tricks' && <TricksTab slug={slug} data={data} />}
      {data && tab === 'practice' && <PracticeTab slug={slug} />}
      {data && tab === 'summary' && <SummaryTab slug={slug} data={data} />}
    </Shell>
  );
}

const LoadError = () => (
  <div className="empty">
    <h2 className="subtitle">Тема не загрузилась</h2>
    <p>Проверь интернет и обнови страницу. Прогресс сохранён в браузере.</p>
    <button type="button" className="btn" onClick={() => location.reload()}>Обновить</button>
  </div>
);

function NotesTab({ slug, data }: { slug: string; data: TopicContent }) {
  const meta = topicBySlug(slug)!;
  const first = data.problems[0]!;
  return (
    <article className="sheet notes">
      <h1 className="notes-title">{meta.ru}</h1>
      <p className="notes-term" lang="en">{meta.en}</p>
      <Notes src={data.notes} />
      <footer className="notes-end">
        <h2>Как перепишешь, решай:</h2>
        <Prose src={first.statement} lang="en" />
        <Link className="btn btn--primary" to={`/topic/${slug}/practice/1`}>Ответить на задачу 1</Link>
        <Link className="btn" to={`/topic/${slug}/tricks`}>Сначала посмотреть приёмы</Link>
      </footer>
    </article>
  );
}

function TricksTab({ slug, data }: { slug: string; data: TopicContent }) {
  return (
    <>
      <h1 className="sr-only">Приёмы: {topicBySlug(slug)!.ru}</h1>
      <div className="tricks">
        {data.tricks.map((t) => (
          <article key={t.title} className="trick">
            <div className="trick-body">
              <h2 className="trick-name"><Inline text={t.title} /></h2>
              <p className="trick-when">Когда: <Inline text={t.when} /></p>
              <Prose src={t.body} />
            </div>
            <div className="trick-example"><Prose src={`**Пример.** ${t.example.charAt(0).toUpperCase()}${t.example.slice(1)}`} /></div>
          </article>
        ))}
      </div>
      <div className="row"><Link className="btn btn--primary" to={`/topic/${slug}/practice`}>К практике</Link></div>
    </>
  );
}

function PracticeTab({ slug }: { slug: string }) {
  const s = useStore();
  const meta = topicBySlug(slug)!;
  const list = problemsOf(slug);
  const status = list.map((p) => statusOf(s, p.id));
  const done = status.filter((x) => x !== 'new').length;
  const next = status.indexOf('new');
  const label = { new: 'впереди', clean: 'чисто', solved: 'не с первого раза', failed: 'не решена' };
  return (
    <div className="sheet stack">
      <div>
        <h1 className="subtitle">{plural(list.length, 'задача', 'задачи', 'задач')}, от #{list[0]!.level} до #{list.at(-1)!.level}</h1>
        <p className="muted">Идут по одной, последняя с подвохом. Решай в тетради, без калькулятора.</p>
      </div>
      <Dots items={status} block={meta.block} />
      <div className="row">
        <Link className="btn btn--primary" to={`/topic/${slug}/practice/${next < 0 ? 1 : next + 1}`}>
          {done === 0 ? 'Начать практику' : next < 0 ? 'Пройти ещё раз' : `Продолжить с задачи ${next + 1}`}
        </Link>
        {done > 0 && <Link className="btn" to={`/topic/${slug}/summary`}>Открыть сводку</Link>}
      </div>
      <ol className="list" style={{ padding: 0, listStyle: 'none' }}>
        {list.map((p, i) => (
          <li key={p.id}>
            <Link className="list-row" to={`/topic/${slug}/practice/${i + 1}`}>
              <Dots items={[status[i]!]} block={meta.block} />
              <span className="list-main">Задача {i + 1} <span className="muted">уровень #{p.level}</span></span>
              <span className="muted small">{label[status[i]!]}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Practice({ slug, n, data, error }: { slug: string; n: number; data?: TopicContent; error?: boolean }) {
  const nav = useNavigate();
  const s = useStore();
  const meta = topicBySlug(slug)!;
  const total = problemsOf(slug).length;
  if (!Number.isInteger(n) || n < 1 || n > total) return <Navigate to={`/topic/${slug}/practice`} replace />;
  const problem = data?.problems[n - 1];
  const last = n === total;
  return (
    <Shell title={`Задача ${n}. ${meta.ru}`} focus read>
      <header className="topbar">
        <Link className="btn btn--quiet btn--icon" to={`/topic/${slug}/practice`} aria-label="Назад к теме"><Icon name="back" /></Link>
        <h1 className="topbar-title" tabIndex={-1} style={{ fontSize: 'inherit' }}>Задача {n} из {total}</h1>
        <Dots items={problemsOf(slug).map((p) => statusOf(s, p.id))} block={meta.block} current={n - 1} />
      </header>
      {error && <LoadError />}
      {problem && (
        <ProblemRunner
          key={problem.id} problem={problem} mode="practice" last={last} nextLabel={last ? 'Открыть сводку' : 'Следующая задача'}
          onNext={() => nav(last ? `/topic/${slug}/summary` : `/topic/${slug}/practice/${n + 1}`, { replace: true })}
        />
      )}
    </Shell>
  );
}

function SummaryTab({ slug, data }: { slug: string; data: TopicContent }) {
  const s = useStore();
  const meta = topicBySlug(slug)!;
  const list = data.problems;
  const status = list.map((p) => statusOf(s, p.id));
  const count = (k: string) => status.filter((x) => x === k).length;
  const left = count('new');
  const weak = list.map((p, i) => ({ p, i, st: status[i]! })).filter((x) => x.st === 'solved' || x.st === 'failed');
  const next = TOPICS.slice(TOPICS.findIndex((t) => t.slug === slug) + 1).find((t) => isReady(t.slug));
  if (left === list.length) {
    return (
      <div className="empty">
        <h1 className="subtitle">Сводка появится после практики</h1>
        <p>Здесь будет видно, что решено чисто, а что стоит повторить.</p>
        <Link className="btn btn--primary" to={`/topic/${slug}/practice/1`}>Начать практику</Link>
      </div>
    );
  }
  return (
    <div className="sheet stack stack--lg" data-block={blockAttr[meta.block]}>
      <div className="stack">
        <h1 className="subtitle">Освоено {mastery(s, slug, list)}%</h1>
        <Dots items={status} block={meta.block} />
        <dl className="stats">
          <div className="stat"><dt>Решено чисто</dt><dd>{count('clean')} <small>из {list.length}</small></dd></div>
          <div className="stat"><dt>С ошибкой или подсказкой</dt><dd>{count('solved')}</dd></div>
          <div className="stat"><dt>Не решено</dt><dd>{count('failed')}</dd></div>
        </dl>
      </div>
      <div className="stack">
        <h2 className="subtitle">Слабые места</h2>
        {weak.length === 0 && <p>{left ? 'Пока нет: всё решённое вышло с первой попытки.' : 'Нет: вся тема решена с первой попытки.'}</p>}
        {weak.length > 0 && (
          <>
            <ul className="list" style={{ padding: 0, listStyle: 'none' }}>
              {weak.map(({ p, i }) => {
                const a = s.attempts.findLast((x) => x.p === p.id);
                const why = p.options.find((o) => o.key === a?.wrong)?.mistake;
                return (
                  <li key={p.id} className="weak">
                    <Link to={`/topic/${slug}/practice/${i + 1}`}>Задача {i + 1}, уровень #{p.level}</Link>
                    {why ? <Prose src={why} /> : <p>Решена с подсказкой.</p>}
                  </li>
                );
              })}
            </ul>
            <p className="muted">Эти задачи придут на повторение в разделе «Ошибки».</p>
          </>
        )}
      </div>
      <div className="row">
        {left > 0 ? (
          <Link className="btn btn--primary" to={`/topic/${slug}/practice/${status.indexOf('new') + 1}`}>Решить оставшиеся: {left}</Link>
        ) : next ? (
          <Link className="btn btn--primary" to={`/topic/${next.slug}`}>Следующая тема: {next.ru}</Link>
        ) : (
          <Link className="btn btn--primary" to="/map">К карте</Link>
        )}
      </div>
    </div>
  );
}
