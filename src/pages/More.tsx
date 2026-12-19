import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { GLOSSARY, type Term } from '../../content/glossary.ts';
import { Icon, Shell, plural } from '../components/ui.tsx';
import { dayOf, getState, parseState, update, useStore, type Settings, type State } from '../lib/store.ts';

export function Train() {
  return (
    <Shell title="Тренировка">
      <h1 className="title">Тренировка</h1>
      <section className="empty">
        <h2 className="subtitle">Откроется, когда будут готовы все 4 блока</h2>
        <p><strong>Mock Test.</strong> 25 задач, 75 минут, баллы как на экзамене.</p>
        <p><strong>Speed Drill.</strong> Задачи #1–10 на время.</p>
        <p><strong>Решать или пропустить.</strong> Когда пропуск выгоднее угадывания.</p>
        <Link className="btn" to="/map">Пока решать по темам</Link>
      </section>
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
    setIncoming(parsed);
    dialog.current?.showModal();
  };

  return (
    <Shell title="Ещё" read>
      <h1 className="title">Ещё</h1>
      <Link className="sheet list-row" to="/glossary">
        <span className="list-main"><b>Глоссарий</b><br /><span className="muted small">{plural(GLOSSARY.length, 'термин', 'термина', 'терминов')} из условий AMC, EN → RU</span></span>
      </Link>

      <section className="sheet stack">
        <h2 className="subtitle">Прогресс</h2>
        <p className="muted">Хранится только в этом браузере. Чтобы перенести на другое устройство, скачай файл здесь и загрузи там.</p>
        <div className="row">
          <button type="button" className="btn" onClick={save}>Скачать файл</button>
          <button type="button" className="btn" onClick={() => file.current?.click()}>Загрузить из файла</button>
          <input
            ref={file} type="file" accept="application/json,.json" hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) void open(f);
            }}
          />
        </div>
        <div role="status">{msg && <div className={msg.ok ? 'panel panel--ok' : 'panel panel--bad'}><p>{msg.text}</p></div>}</div>
      </section>

      <section className="sheet">
        <h2 className="subtitle">Настройки</h2>
        <div className="field-row">
          <span id="set-theme">Тема</span>
          <div className="segmented" role="group" aria-labelledby="set-theme">
            {([['auto', 'Системная'], ['light', 'Светлая'], ['dark', 'Тёмная']] as const).map(([k, label]) => (
              <button key={k} type="button" className="btn" aria-pressed={s.settings.theme === k} onClick={() => set({ theme: k })}>{label}</button>
            ))}
          </div>
        </div>
        <div className="field-row">
          <span id="set-auto">После верного ответа сразу открывать следующую задачу</span>
          <button type="button" className="btn" aria-pressed={s.settings.autoNext} aria-labelledby="set-auto" onClick={() => set({ autoNext: !s.settings.autoNext })}>
            {s.settings.autoNext ? 'Включено' : 'Выключено'}
          </button>
        </div>
      </section>

      <dialog ref={dialog} className="dialog" aria-labelledby="imp-t" onClose={() => setIncoming(null)}>
        <div className="dialog-head"><h2 className="subtitle" id="imp-t">Заменить прогресс?</h2></div>
        {incoming && (
          <p>В файле {plural(incoming.attempts.length, 'ответ', 'ответа', 'ответов')}, сейчас в браузере {s.attempts.length}. Текущий прогресс будет заменён.</p>
        )}
        <div className="dialog-actions">
          <button type="button" className="btn" onClick={() => dialog.current?.close()}>Отмена</button>
          <button
            type="button" className="btn btn--primary"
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
    <Shell title="Глоссарий" read>
      <header className="topbar">
        <Link className="btn btn--quiet btn--icon" to="/more" aria-label="Назад"><Icon name="back" /></Link>
        <h1 className="title">Глоссарий</h1>
      </header>
      <label>
        <span className="sr-only">Поиск термина</span>
        <input className="field" type="search" placeholder="Найти: divisor или делитель" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      {found.length === 0 && <p className="muted" role="status">Такого термина нет. Попробуй начало слова.</p>}
      {GROUPS.map(([b, name]) => {
        const rows = found.filter((t) => t.block === b);
        return rows.length > 0 && (
          <section key={b} className="sheet">
            <h2 className="subtitle">{name}</h2>
            {rows.map((t) => (
              <dl key={t.en} className="gloss">
                <dt lang="en">{t.en}</dt>
                <dd>{t.ru}</dd>
                {t.note && <dd>{t.note}</dd>}
              </dl>
            ))}
          </section>
        );
      })}
    </Shell>
  );
}
