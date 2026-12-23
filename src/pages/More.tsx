import { useMemo, useRef, useState } from 'react';
import { GLOSSARY, type Term } from '../../content/glossary.ts';
import { Link, Shell, plural } from '../components/ui.tsx';
import { dayOf, getState, parseState, update, useStore, type Settings, type State } from '../lib/store.ts';

export function Train() {
  return (
    <Shell title="Тренировка" head={<div><h1 className="h-xl">Тренировка</h1><p className="lead-line">Откроется, когда будут готовы все 4 блока.</p></div>}>
      <div className="sheet mock">
        <div className="stack stack--lg">
          <section className="stack"><h2 className="h-lg" lang="en">Mock Test</h2><p>25 задач за 75 минут. Верный ответ 6 баллов, пропуск 1,5, ошибка 0. В конце балл и сравнение с порогом AIME.</p></section>
          <section className="stack"><h2 className="h-lg" lang="en">Speed Drill</h2><p>Задачи #1–10 подряд, на каждую не больше трёх минут.</p></section>
          <section className="stack"><h2 className="h-lg">Решать или пропустить</h2><p>Тренирует выбор: когда пропуск выгоднее угадывания.</p></section>
          <div className="row"><Link className="btn" to="/map">Пока решать по темам</Link></div>
        </div>
        <ol className="form" aria-hidden="true">
          {Array.from({ length: 25 }, (_, i) => (
            <li key={i}><b>{i + 1}</b>{[...'ABCDE'].map((k) => <span key={k}>{k}</span>)}</li>
          ))}
        </ol>
      </div>
    </Shell>
  );
}

export function More() {
  const s = useStore();
  const file = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [incoming, setIncoming] = useState<State | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (p: Partial<Settings>) => update((x) => ({ ...x, settings: { ...x.settings, ...p } }));

  const save = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(getState(), null, 1)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `amc-grind-${dayOf(Date.now())}.json` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setMsg({ ok: true, text: 'Файл с прогрессом сохранён в загрузки.' });
  };
  const open = async (f: File) => {
    let parsed: State | null = null;
    try {
      parsed = parseState(JSON.parse(await f.text()));
    } catch {
      /* не JSON */
    }
    if (!parsed) return setMsg({ ok: false, text: 'Это не файл прогресса AMC Grind. Текущий прогресс не изменён.' });
    setMsg(null);
    setIncoming(parsed);
    dialog.current?.showModal();
  };

  return (
    <Shell title="Ещё" head={<h1 className="h-xl">Ещё</h1>}>
      <div className="sheet more">
      <section className="stack">
        <h2 className="h-lg">Глоссарий</h2>
        <p>{plural(GLOSSARY.length, 'термин', 'термина', 'терминов')} из условий AMC с переводом на русский.</p>
        <div className="row"><Link className="btn" to="/glossary">Открыть глоссарий</Link></div>
      </section>

      <section className="stack">
        <h2 className="h-lg">Тренировка</h2>
        <p>Mock Test и задачи на скорость. Откроется, когда будут готовы все 4 блока.</p>
        <div className="row"><Link className="btn btn--line" to="/train">Что там будет</Link></div>
      </section>

      <section className="more-set stack">
        <h2 className="h-lg">Прогресс</h2>
        <p>Хранится только в этом браузере. Чтобы перенести на другое устройство, скачай файл здесь и загрузи там.</p>
        <div className="row">
          <button type="button" className="btn" onClick={save}>Скачать файл</button>
          <button type="button" className="btn btn--line" onClick={() => file.current?.click()}>Загрузить из файла</button>
          <input
            ref={file} type="file" accept="application/json,.json" hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) void open(f);
            }}
          />
        </div>
        <div role="status">{msg && <div className={msg.ok ? 'alert alert--ok' : 'alert'}><p>{msg.text}</p></div>}</div>
      </section>

      <section className="more-set">
        <h2 className="h-lg">Настройки</h2>
        <div className="field-row">
          <span id="set-theme">Тема</span>
          <div className="segmented" role="group" aria-labelledby="set-theme">
            {([['auto', 'Системная'], ['light', 'Светлая'], ['dark', 'Тёмная']] as const).map(([k, label]) => (
              <button key={k} type="button" className="btn btn--line" aria-pressed={s.settings.theme === k} onClick={() => set({ theme: k })}>{label}</button>
            ))}
          </div>
        </div>
        <div className="field-row">
          <span id="set-auto">После верного ответа сразу открывать следующую задачу</span>
          <button type="button" className="btn btn--line" aria-pressed={s.settings.autoNext} aria-labelledby="set-auto" onClick={() => set({ autoNext: !s.settings.autoNext })}>
            {s.settings.autoNext ? 'Включено' : 'Выключено'}
          </button>
        </div>
      </section>

      </div>

      <dialog ref={dialog} className="dialog" aria-labelledby="imp-t" onClose={() => setIncoming(null)}>
        <h2 className="h-lg" id="imp-t">Заменить прогресс?</h2>
        {incoming && (
          <p>В файле {plural(incoming.attempts.length, 'ответ', 'ответа', 'ответов')}, сейчас в браузере {s.attempts.length}. Текущий прогресс будет заменён.</p>
        )}
        <button type="button" className="link" onClick={save}>Сначала скачать текущий прогресс</button>
        <div className="dialog-actions">
          <button type="button" className="btn btn--line" onClick={() => dialog.current?.close()}>Отмена</button>
          <button
            type="button" className="btn"
            onClick={() => {
              if (incoming) update(() => incoming);
              setMsg({ ok: true, text: 'Прогресс загружен.' });
              dialog.current?.close();
            }}
          >
            Заменить
          </button>
        </div>
      </dialog>
    </Shell>
  );
}

const GROUPS: [Term['block'], string][] = [
  ['gen', 'Общие слова условий'],
  ['cp', 'Counting & Probability'],
  ['nt', 'Number Theory'],
  ['al', 'Algebra'],
  ['ge', 'Geometry'],
];

export function Glossary() {
  const [q, setQ] = useState('');
  const found = useMemo(() => {
    const k = q.trim().toLowerCase().replaceAll('ё', 'е');
    return GLOSSARY.filter((t) => `${t.en} ${t.ru}`.toLowerCase().replaceAll('ё', 'е').includes(k));
  }, [q]);
  return (
    <Shell
      title="Глоссарий"
      head={
        <>
          <h1 className="h-xl">Глоссарий</h1>
          <label className="search">
            <span className="sr-only">Поиск термина</span>
            <input className="field" type="search" placeholder="Найти: divisor или делитель" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
        </>
      }
    >
      <div className="sheet gloss-sheet">
      {found.length === 0 && <p className="muted" role="status">Такого термина нет. Попробуй начало слова.</p>}
      {GROUPS.map(([b, name]) => {
        const rows = found.filter((t) => t.block === b);
        return rows.length > 0 && (
          <section key={b} className="gloss-group" data-block={b === 'gen' ? undefined : b}>
            <h2 className="h-lg">{name}</h2>
            <div className="gloss-list">
            {rows.map((t) => (
              <dl key={t.en} className="gloss">
                <dt lang="en">{t.en}</dt>
                <dd>{t.ru}</dd>
                {t.note && <dd>{t.note}</dd>}
              </dl>
            ))}
            </div>
          </section>
        );
      })}
      </div>
    </Shell>
  );
}
