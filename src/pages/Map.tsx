import { useState, type CSSProperties, type MouseEvent } from 'react';
import { Icon, Link, Oval, Ovals, Shell, blockAttr } from '../components/ui.tsx';
import { BLOCKS, TOPICS } from '../content/syllabus.ts';
import { isReady, problemsOf } from '../lib/content.ts';
import { accuracy, forecast, mastery, statusOf } from '../lib/stats.ts';
import { useStore, type State } from '../lib/store.ts';
import { Streak } from './Today.tsx';

/** Кружки закрашиваются по очереди один раз за сеанс, дальше карта открывается сразу. */
let shown = false;

/** Название темы вырастает из строки карты в заголовок темы. */
const fly = (e: MouseEvent<HTMLElement>) => {
  document.querySelector('h1')!.style.viewTransitionName = 'none';
  e.currentTarget.querySelector<HTMLElement>('.topic-name')!.style.viewTransitionName = 'title';
};

/** Ожидаемый балл: ориентир, а не обещание, практика идёт без часов. */
function Forecast({ s }: { s: State }) {
  const f = forecast(s.attempts);
  if ('need' in f) {
    return <p>Прогноз балла появится, когда наберутся ответы: {f.need.map((x) => `#${x.key} ещё ${x.left}`).join(', ')}.</p>;
  }
  const { cutoff } = s.settings;
  return (
    <p>
      Прогноз балла на AMC 10: <b>около {f.score}</b> из 150, {f.score >= cutoff ? `порог ${cutoff} пройден` : `до порога ${cutoff} не хватает ${cutoff - f.score}`}. Считается по последним ответам, без поправки на время, поэтому на экзамене обычно меньше.
    </p>
  );
}

export function MapPage() {
  const s = useStore();
  const [first] = useState(() => !shown && (shown = true));
  const [wide] = useState(() => matchMedia('(min-width: 700px)').matches);
  const pct = Object.fromEntries(TOPICS.map((t) => [t.slug, mastery(s, t.slug, problemsOf(t.slug))]));
  const core = TOPICS.filter((t) => !t.optional);
  const avg = (ts: { slug: string }[]) => Math.round(ts.reduce((a, t) => a + pct[t.slug]!, 0) / ts.length);
  const all = TOPICS.flatMap((t) => problemsOf(t.slug).map((p) => statusOf(s, p.id)));
  const lastBlock = TOPICS.find((t) => t.slug === s.last)?.block ?? 'cp';
  let k = 0;
  return (
    <Shell
      title="Карта" flat
      head={
        <>
        <h1 className="h-xl">Карта</h1>
        <dl className="stats">
          <div><dd>{avg(core)}%</dd><dt>программы освоено</dt></div>
          <div><dd>{core.filter((t) => pct[t.slug]! >= 80).length}<small>/{core.length}</small></dd><dt>тем освоено</dt></div>
          <div><dd>{all.filter((x) => x === 'clean').length}<small>/{all.length}</small></dd><dt>задач решено чисто</dt></div>
        </dl>
        </>
      }
    >
      <ul className="legend">
        <li><Oval mark="clean" />чисто</li>
        <li><Oval mark="helped" />с ошибкой или подсказкой</li>
        <li><Oval mark="failed" />не решена</li>
        <li><Oval mark="open" />впереди</li>
      </ul>
      <div className="map" style={{ '--cols': BLOCKS.map((b) => (b.topics.some((t) => isReady(t.slug)) ? '2.3fr' : '1fr')).join(' ') } as CSSProperties} data-draw={first ? '' : undefined}>
        {BLOCKS.map((b) => {
          const soon = !b.topics.some((t) => isReady(t.slug));
          return (
          <details key={b.id} className="block" data-soon={soon ? '' : undefined} data-block={blockAttr[b.id]} open={wide || b.id === lastBlock}>
            <summary className="block-head">
              <h2><span lang="en">{b.en}</span><small>{b.ru}</small></h2>
              <span className="block-pct">{soon ? <small>готовится</small> : `${avg(b.topics.filter((t) => !t.optional))}%`}</span>
              <Icon name="chev" className="chev" />
            </summary>
            <ol>
              {b.topics.map((t, i) => {
                const name = <><b className="topic-n">{i + 1}</b><span className="topic-name">{t.ru}{t.optional && <small> для AMC 12</small>}</span></>;
                if (!isReady(t.slug)) return <li key={t.slug} className="topic topic--soon">{name}{!soon && <span>готовится</span>}</li>;
                const st = problemsOf(t.slug).map((p) => statusOf(s, p.id));
                const from = k;
                k += st.length;
                return (
                  <li key={t.slug}>
                    <Link className="topic" to={`/topic/${t.slug}`} title={`Освоено ${pct[t.slug]}%`} onClick={fly}>{name}<Ovals items={st} from={from} /></Link>
                  </li>
                );
              })}
            </ol>
          </details>
          );
        })}
      </div>
      <div className="map-foot">
        <section className="stack">
          <h2 className="h-md">Точность по номерам</h2>
          <div className="bars">
            {accuracy(s.attempts).map((r) => (
              <div key={r.key} className="bar">
                <span>#{r.key}</span>
                <span className="bar-track"><i style={{ width: `${r.pct ?? 0}%` }} /></span>
                <b>{r.pct === null ? 'нет' : `${r.pct}%`}</b>
                <small>{r.total ? `${r.ok} из ${r.total} чисто` : 'ещё не решал'}</small>
              </div>
            ))}
          </div>
          <Forecast s={s} />
          <p className="muted small">Чисто: с первой попытки и без подсказки. Тема освоена от 80%. Темы для AMC 12 в счёт не входят.</p>
        </section>
        <Streak s={s} />
      </div>
    </Shell>
  );
}
