import { useEffect, useState } from 'react';
import { parseFormulas } from '../content/parse.ts';
import { FORMULA_SECTIONS } from '../content/syllabus.ts';
import type { FormulaGroup } from '../content/types.ts';

const files = import.meta.glob<string>('/content/formulas/*.md', { query: '?raw', import: 'default' });
export type Formulas = Record<string, FormulaGroup[]>;
let ready: Formulas | undefined;
let loading: Promise<Formulas> | undefined;

/** Справочник грузится целиком при первом открытии: поиск идёт сразу по всем разделам. */
function load(): Promise<Formulas> {
  loading ??= Promise.all(FORMULA_SECTIONS.map(async ({ id }) => [id, parseFormulas(id, await files[`/content/formulas/${id}.md`]!())] as const)).then(
    (xs) => (ready = Object.fromEntries(xs)),
  );
  loading.catch(() => (loading = undefined));
  return loading;
}

export function useFormulas(): { data?: Formulas; error?: boolean } {
  const [state, set] = useState<{ data?: Formulas; error?: boolean }>({ data: ready });
  useEffect(() => {
    let live = true;
    load().then((data) => live && set({ data }), () => live && set({ error: true }));
    return () => {
      live = false;
    };
  }, []);
  return state;
}
