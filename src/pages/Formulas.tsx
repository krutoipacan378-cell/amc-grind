import { memo, useDeferredValue, useMemo, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Contents } from '../components/Contents.tsx';
import { Figure } from '../components/Figure.tsx';
import { Inline, Math } from '../components/Markdown.tsx';
import { Link, Shell, plural } from '../components/ui.tsx';
import { FORMULA_SECTIONS, topicBySlug } from '../content/syllabus.ts';
import type { Formula, FormulaGroup } from '../content/types.ts';
import { isReady } from '../lib/content.ts';
import { useFormulas } from '../lib/formulas.ts';
import { useStore } from '../lib/store.ts';

const plain = (s: string) => s.toLowerCase().replaceAll('ё', 'е');

/** Формула на клетке, рядом каждая её буква словами, ниже пример. */
const Card = memo(function Card({ x }: { x: Formula }) {
  return (
    <article className="fx" id={x.id}>
      <h3><Inline text={x.title} /></h3>
      <div className="fx-body">
        <div className="fx-paper">
          <Math className="formula-main" src={x.tex} />
          {x.figure && <Figure src={x.figure} title={`Чертёж: ${x.title}`} />}
        </div>
        <div className="fx-side">
          <dl className="fx-legend">
            {x.legend.map((l) => (
              <div key={l.sym}><dt><Inline text={l.sym} /></dt><dd><Inline text={l.text} /></dd></div>
            ))}
          </dl>
          <p className="example"><b>Пример.</b> <Inline text={x.example.charAt(0).toUpperCase() + x.example.slice(1)} /></p>
        </div>
      </div>
    </article>
  );
});

function Groups({ groups }: { groups: FormulaGroup[] }) {
  return groups.map((g, i) => (
    <section key={g.title} className="fx-group">
      <header className="between">
        <h2 className="h-lg" id={`sec-${i + 1}`} tabIndex={-1}>{g.title}</h2>
        {isReady(g.topic) && <Link className="link" to={`/topic/${g.topic}/notes`} aria-label={`Конспект: ${topicBySlug(g.topic)!.ru}`}>Конспект темы</Link>}
      </header>
      {g.items.map((x) => <Card key={x.id} x={x} />)}
    </section>
  ));
}

export function Formulas() {
  const s = useStore();
  const { data, error } = useFormulas();
  const { sec } = useParams();
  const [text, setText] = useState('');
  const q = plain(useDeferredValue(text).trim());
  const open = FORMULA_SECTIONS.find((x) => x.id === sec) ?? FORMULA_SECTIONS.find((x) => x.block === topicBySlug(s.last ?? '')?.block) ?? FORMULA_SECTIONS[0]!;
  const found = useMemo(() => {
    if (!q || !data) return null;
    return FORMULA_SECTIONS.map((x) => ({
      ...x,
      items: data[x.id]!.flatMap((g) => g.items.filter((f) => plain([g.title, f.title, ...f.legend.map((l) => l.text)].join(' ')).includes(q))),
    })).filter((x) => x.items.length);
  }, [q, data]);
  const groups = data?.[open.id];
  const titles = useMemo(() => groups?.map((g) => g.title) ?? [], [groups]);
  if (sec && sec !== open.id) return <Navigate to="/formulas" replace />;
  const total = found?.reduce((n, x) => n + x.items.length, 0) ?? 0;
  return (
    <Shell
      title="Формулы" block={open.block}
      head={
        <>
          <h1 className="h-xl">Формулы</h1>
          <label className="search">
            <span className="sr-only">Поиск формулы</span>
            <input className="field" type="search" placeholder="Найти: хорда или chord" value={text} onChange={(e) => setText(e.target.value)} />
          </label>
        </>
      }
    >
      <div className="folder">
        <nav className="tabs tabs--scroll" aria-label="Разделы формул">
          {FORMULA_SECTIONS.map((x) => (
            <Link key={x.id} className="tab" aria-current={!found && x.id === open.id ? 'page' : undefined} to={`/formulas/${x.id}`} replace onClick={() => setText('')}>{x.ru}</Link>
          ))}
        </nav>
        <div className="sheet">
          {error && (
            <div className="stack">
              <h2 className="h-md">Формулы не загрузились</h2>
              <p>Проверь интернет и обнови страницу.</p>
              <div className="row"><button type="button" className="btn" onClick={() => location.reload()}>Обновить</button></div>
            </div>
          )}
          {found ? (
            <div className="fx-list">
              <p className="muted" role="status">{total ? `Нашлось: ${plural(total, 'формула', 'формулы', 'формул')}` : 'Такой формулы нет. Попробуй начало слова, например «площ».'}</p>
              {found.map((x) => (
                <section key={x.id} className="fx-group" data-block={x.block}>
                  <h2 className="h-lg">{x.ru}</h2>
                  {x.items.map((f) => <Card key={f.id} x={f} />)}
                </section>
              ))}
            </div>
          ) : groups && (
            <div className="lesson" key={open.id}>
              <Contents list={titles} label="Подразделы" select />
              <div className="fx-list"><Groups groups={groups} /></div>
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}
