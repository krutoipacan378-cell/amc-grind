import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BlockSign, Dots, Icon, Shell, blockAttr, plural } from '../components/ui.tsx';
import { BLOCKS, TOPICS } from '../content/syllabus.ts';
import { isReady, problemsOf } from '../lib/content.ts';
import { accuracy, mastery, statusOf } from '../lib/stats.ts';
import { useStore } from '../lib/store.ts';
import { Streak } from './Today.tsx';

export function MapPage() {
  const s = useStore();
  const [wide] = useState(() => matchMedia('(min-width: 760px)').matches);
  const pct = Object.fromEntries(TOPICS.map((t) => [t.slug, mastery(s, t.slug, problemsOf(t.slug))]));
  const core = TOPICS.filter((t) => !t.optional);
  const avg = (ts: { slug: string }[]) => Math.round(ts.reduce((a, t) => a + pct[t.slug]!, 0) / ts.length);
  const all = TOPICS.flatMap((t) => problemsOf(t.slug).map((p) => statusOf(s, p.id)));
  const lastBlock = TOPICS.find((t) => t.slug === s.last)?.block ?? 'cp';
  return (
    <Shell title="Карта">
      <h1 className="title">Карта программы</h1>
      <div className="map">
        {BLOCKS.map((b) => (
          <details key={b.id} className="block" data-block={blockAttr[b.id]} open={wide || b.id === lastBlock}>
            <summary className="block-head">
              <BlockSign block={b.id} />
              <h2 className="block-name"><span lang="en">{b.en}</span><small>{b.ru}, {plural(b.topics.length, 'тема', 'темы', 'тем')}</small></h2>
              <span className="block-pct">{avg(b.topics.filter((t) => !t.optional))}%</span>
              <Icon name="chev" className="chev" />
            </summary>
            {b.topics.map((t, i) => {
              const name = <><span className="topic-n">{i + 1}</span><span className="topic-name">{t.ru}{t.optional && <small className="muted"> (для AMC 12)</small>}</span></>;
              if (!isReady(t.slug)) {
                return <div key={t.slug} className="topic topic--soon">{name}<span className="topic-pct">готовится</span></div>;
              }
              const st = problemsOf(t.slug).map((p) => statusOf(s, p.id));
              return (
                <Link key={t.slug} className="topic" to={`/topic/${t.slug}`} data-new={pct[t.slug] === 0 ? '' : undefined}>
                  {name}
                  <Dots items={st} block={b.id} />
                  <span className="topic-pct">{pct[t.slug]}%</span>
                </Link>
              );
            })}
          </details>
        ))}
      </div>
      <section className="stack">
        <dl className="stats">
          <div className="stat"><dt>Программа освоена</dt><dd>{avg(core)}%</dd></div>
          <div className="stat"><dt>Освоено тем</dt><dd>{core.filter((t) => pct[t.slug]! >= 80).length} <small>из {core.length}</small></dd></div>
          <div className="stat"><dt>Решено чисто</dt><dd>{all.filter((x) => x === 'clean').length} <small>из {all.length}</small></dd></div>
        </dl>
        <p className="muted small">Освоенной считается тема от 80%. Чисто решённая задача идёт целиком, с ошибкой или подсказкой наполовину. Две темы для AMC 12 в счёт не входят.</p>
        <ul className="legend legend--wide" data-block="cp">
          <li><span className="dot" data-state="clean" />чисто</li>
          <li><span className="dot" data-state="helped" />с ошибкой или подсказкой</li>
          <li><span className="dot" data-state="failed" />не решена</li>
          <li><span className="dot" />впереди</li>
        </ul>
      </section>
      <div className="overview">
        <section className="sheet stack">
          <div>
            <h2 className="subtitle">Точность по номерам</h2>
            <p className="muted small">Доля задач, решённых с первой попытки и без подсказки</p>
          </div>
          <div className="bars">
            {accuracy(s.attempts).map((r) => (
              <div key={r.key} className="bar">
                <span>#{r.key}</span>
                <span className="bar-track"><span className="bar-fill" style={{ ['--v' as string]: r.pct ?? 0 }} /></span>
                <b>{r.pct === null ? '–' : `${r.pct}%`}</b>
                <small>{r.total ? `${r.ok} из ${r.total}` : 'ещё не решал'}</small>
              </div>
            ))}
          </div>
        </section>
        <Streak s={s} />
      </div>
    </Shell>
  );
}
