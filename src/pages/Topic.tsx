import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Inline, Notes, Opening, Prose, sections } from '../components/Markdown.tsx';
import { ProblemRunner } from '../components/ProblemRunner.tsx';
import { FocusBand, Link, MARK, Oval, Ovals, Shell, plural } from '../components/ui.tsx';
import { BLOCKS, TOPICS, topicBySlug } from '../content/syllabus.ts';
import { LETTERS, type Letter, type TopicContent } from '../content/types.ts';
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
    <Shell
      title={meta.ru} block={meta.block}
      head={
        <div>
          <h1 className="h-xl">{meta.ru}</h1>
          <p className="lead-line"><i lang="en">{meta.en}</i><span>{`Тема ${num} из ${block.topics.length} в `}<span lang="en">{block.en}</span></span></p>
        </div>
      }
    >
      <div className="folder">
        <nav className="tabs" aria-label="Разделы темы">
          {TABS.map(([t, label]) => (
            <Link key={t} className="tab" aria-current={t === tab ? 'page' : undefined} to={`/topic/${slug}/${t}`} replace>{label}</Link>
          ))}
        </nav>
        <div className="sheet">
          {error && <LoadError />}
          {data && tab === 'notes' && <NotesTab slug={slug} data={data} />}
          {data && tab === 'tricks' && <TricksTab slug={slug} data={data} />}
          {data && tab === 'practice' && <PracticeTab slug={slug} data={data} />}
          {data && tab === 'summary' && <SummaryTab slug={slug} data={data} />}
        </div>
      </div>
    </Shell>
  );
}

const LoadError = () => (
  <div className="stack">
    <h2 className="h-md">Тема не загрузилась</h2>
    <p>Проверь интернет и обнови страницу. Прогресс сохранён в браузере.</p>
    <div className="row"><button type="button" className="btn" onClick={() => location.reload()}>Обновить</button></div>
  </div>
);

/** Оглавление конспекта: метка напротив подраздела, который сейчас на экране. */
function Contents({ src }: { src: string }) {
  const list = sections(src);
  const [at, setAt] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const tops = [...document.querySelectorAll('[id^="sec-"]')].map((h) => h.getBoundingClientRect().top);
      setAt(Math.max(0, tops.filter((t) => t < innerHeight * 0.35).length - 1));
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);
  const go = (i: number) => {
    const h = document.getElementById(`sec-${i + 1}`);
    h?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    h?.focus({ preventScroll: true });
  };
  return (
    <nav className="contents" aria-label="Подразделы конспекта">
      <ol>
        {list.map((x, i) => (
          <li key={x}><button type="button" aria-current={i === at ? 'true' : undefined} onClick={() => go(i)}><Inline text={x.replace(/\s*\([^)]*\)$/, '')} /></button></li>
        ))}
      </ol>
    </nav>
  );
}

function NotesTab({ slug, data }: { slug: string; data: TopicContent }) {
  const first = data.problems[0]!;
  return (
    <div className="lesson">
      <Contents src={data.notes} />
      <article className="notes">
        <Notes src={data.notes} />
        <footer className="notes-end">
          <h2>Как перепишешь, решай:</h2>
          <Prose src={first.statement} lang="en" />
          <div className="row">
            <Link className="btn" to={`/topic/${slug}/practice/1`}>Ответить на задачу 1</Link>
            <Link className="link" to={`/topic/${slug}/tricks`}>Сначала посмотреть приёмы</Link>
          </div>
        </footer>
      </article>
    </div>
  );
}

function TricksTab({ slug, data }: { slug: string; data: TopicContent }) {
  return (
    <div className="tricks">
      {data.tricks.map((t) => (
        <article key={t.title} className="trick">
          <header>
            <h2 className="h-md"><Inline text={t.title} /></h2>
            <p className="trick-when"><b>Когда</b> <Inline text={t.when} /></p>
          </header>
          <div className="trick-body">
            <Prose src={t.body} />
            <div className="example"><Prose src={`**Пример.** ${t.example.charAt(0).toUpperCase()}${t.example.slice(1)}`} /></div>
          </div>
        </article>
      ))}
      <div className="row"><Link className="btn" to={`/topic/${slug}/practice`}>К практике</Link></div>
    </div>
  );
}

const STATUS = { new: 'впереди', clean: 'чисто', solved: 'не с первого раза', failed: 'не решена' };

function PracticeTab({ slug, data }: { slug: string; data: TopicContent }) {
  const s = useStore();
  const list = problemsOf(slug);
  const status = list.map((p) => statusOf(s, p.id));
  const done = status.filter((x) => x !== 'new').length;
  const next = status.indexOf('new');
  return (
    <div className="stack stack--lg">
      <div className="between">
        <div>
          <h2 className="h-lg">{plural(list.length, 'задача', 'задачи', 'задач')}, от #{list[0]!.level} до #{list.at(-1)!.level}</h2>
          <p className="muted">Идут по одной, последняя с подвохом. Решай в тетради, без калькулятора.</p>
        </div>
        <Link className="btn" to={`/topic/${slug}/practice/${next < 0 ? 1 : next + 1}`}>
          {done === 0 ? 'Начать практику' : next < 0 ? 'Пройти ещё раз' : `Продолжить с задачи ${next + 1}`}
        </Link>
      </div>
      <ol className="strip">
        {data.problems.map((p, i) => (
          <li key={p.id}>
            <Link className="strip-row" to={`/topic/${slug}/practice/${i + 1}`} data-next={i === next ? '' : undefined}>
              <span className="strip-n"><span className="sr-only">Задача </span>{i + 1}</span>
              <Oval mark={i === next ? 'current' : MARK[status[i]!]} seed={i} />
              <Opening statement={p.statement} />
              <span className="strip-level">уровень #{p.level}</span>
              <span className="strip-status">{STATUS[status[i]!]}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Practice({ slug, n, data, error }: { slug: string; n: number; data?: TopicContent; error?: boolean }) {
  const nav = useNavigate();
  const { state } = useLocation();
  const s = useStore();
  const meta = topicBySlug(slug)!;
  const list = problemsOf(slug);
  const total = list.length;
  if (!Number.isInteger(n) || n < 1 || n > total) return <Navigate to={`/topic/${slug}/practice`} replace />;
  const problem = data?.problems[n - 1];
  const last = n === total;
  const pick = (state as { pick?: Letter } | null)?.pick;
  return (
    <Shell
      title={`Задача ${n}. ${meta.ru}`} block={meta.block}
      focus={<FocusBand back={`/topic/${slug}/practice`} backLabel="Назад к теме" title={`Задача ${n} из ${total}`} note={meta.ru} marks={list.map((p) => statusOf(s, p.id))} at={n - 1} />}
    >
      {error && <LoadError />}
      {problem && (
        <ProblemRunner
          key={problem.id} problem={problem} mode="practice" last={last} num={n} nextLabel={last ? 'Открыть сводку' : 'Следующая задача'}
          initial={pick && LETTERS.includes(pick) ? pick : undefined}
          onNext={() => nav(last ? `/topic/${slug}/summary` : `/topic/${slug}/practice/${n + 1}`, { replace: true, viewTransition: true })}
        />
      )}
    </Shell>
  );
}

/** Процент набегает, пока закрашиваются кружки рядом. */
function Count({ to }: { to: number }) {
  const [n, setN] = useState(() => (matchMedia('(prefers-reduced-motion: reduce)').matches ? to : 0));
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setN(to);
    const t0 = performance.now();
    let id = requestAnimationFrame(function step(t) {
      const k = Math.min(1, Math.max(0, t - t0) / 900);
      setN(Math.round(to * (1 - (1 - k) ** 3)));
      if (k < 1) id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, [to]);
  return <><span aria-hidden="true">{n}</span><span className="sr-only">{to}</span></>;
}

function SummaryTab({ slug, data }: { slug: string; data: TopicContent }) {
  const s = useStore();
  const list = data.problems;
  const status = list.map((p) => statusOf(s, p.id));
  const count = (k: string) => status.filter((x) => x === k).length;
  const left = count('new');
  const weak = list.map((p, i) => ({ p, i, st: status[i]! })).filter((x) => x.st === 'solved' || x.st === 'failed');
  const next = TOPICS.slice(TOPICS.findIndex((t) => t.slug === slug) + 1).find((t) => isReady(t.slug));
  const perfect = !left && !weak.length;
  if (left === list.length) {
    return (
      <div className="stack">
        <h2 className="h-lg">Сводка появится после практики</h2>
        <p>Здесь будет видно, что решено чисто, а что стоит повторить.</p>
        <div className="row"><Link className="btn" to={`/topic/${slug}/practice/1`}>Начать практику</Link></div>
      </div>
    );
  }
  return (
    <div className="stack stack--lg">
      <div className="result">
        <p className="result-num"><Count to={mastery(s, slug, list)} />%</p>
        <div className="stack">
          <h2 className="h-lg">{perfect ? 'Вся тема решена чисто' : 'Освоено'}</h2>
          <div className="result-ovals"><Ovals items={status} /></div>
          <p>Решено чисто <b>{count('clean')}</b> из {list.length}{count('solved') > 0 && <>, с ошибкой или подсказкой <b>{count('solved')}</b></>}{count('failed') > 0 && <>, не решено <b>{count('failed')}</b></>}.</p>
          {perfect && mastery(s, slug, list) < 100 && <p className="muted">До 100% осталось открыть конспект и приёмы.</p>}
        </div>
      </div>
      {!perfect && <section className="stack">
        <h2 className="h-md">Слабые места</h2>
        {weak.length === 0 && <p>Пока нет: всё решённое вышло с первой попытки.</p>}
        {weak.length > 0 && (
          <>
            <ul className="weak">
              {weak.map(({ p, i, st }) => {
                const a = s.attempts.findLast((x) => x.p === p.id);
                const why = p.options.find((o) => o.key === a?.wrong)?.mistake;
                return (
                  <li key={p.id}>
                    <Link to={`/topic/${slug}/practice/${i + 1}`}><Oval mark={st === 'solved' ? 'helped' : 'failed'} seed={i} />Задача {i + 1}, уровень #{p.level}</Link>
                    {why ? <Prose src={why} /> : <p>Решена с подсказкой.</p>}
                  </li>
                );
              })}
            </ul>
            <p className="muted">Эти задачи придут на повторение в разделе «Ошибки».</p>
          </>
        )}
      </section>}
      <div className="row">
        {left > 0 ? (
          <Link className="btn" to={`/topic/${slug}/practice/${status.indexOf('new') + 1}`}>Решить оставшиеся: {left}</Link>
        ) : next ? (
          <Link className="btn" to={`/topic/${next.slug}`}>Следующая тема: {next.ru}</Link>
        ) : (
          <Link className="btn" to="/map">К карте</Link>
        )}
      </div>
    </div>
  );
}
