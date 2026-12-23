import { useEffect, useState } from 'react';
import { Inline } from './Markdown.tsx';

const jump = (i: number) => {
  const h = document.getElementById(`sec-${i + 1}`);
  h?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  h?.focus({ preventScroll: true });
};

/** Оглавление: метка напротив подраздела, который сейчас на экране. На узком экране при `select` это список выбора. */
export function Contents({ list, label, select }: { list: string[]; label: string; select?: boolean }) {
  const [at, setAt] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const tops = [...document.querySelectorAll('[id^="sec-"]')].map((h) => h.getBoundingClientRect().top);
      setAt(Math.max(0, tops.filter((t) => t < innerHeight * 0.35).length - 1));
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, [list]);
  return (
    <>
      <nav className="contents" aria-label={label}>
        <ol>
          {list.map((x, i) => (
            <li key={x}><button type="button" aria-current={i === at ? 'true' : undefined} onClick={() => jump(i)}><Inline text={x} /></button></li>
          ))}
        </ol>
      </nav>
      {select && (
        <label className="jump">
          <span className="sr-only">{label}</span>
          <select className="field" value={at} onChange={(e) => jump(Number(e.target.value))}>
            {list.map((x, i) => <option key={x} value={i}>{x}</option>)}
          </select>
        </label>
      )}
    </>
  );
}
