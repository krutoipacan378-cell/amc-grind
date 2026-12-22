import { useEffect, useState } from 'react';
import index from 'virtual:content-index';
import { parseProblems, parseTricks } from '../content/parse.ts';
import { topicBySlug } from '../content/syllabus.ts';
import type { TopicContent } from '../content/types.ts';

const files = import.meta.glob<string>('/content/*/*/*.md', { query: '?raw', import: 'default' });
const cache = new Map<string, Promise<TopicContent>>();
/** Уже загруженные темы: отдаются сразу, чтобы экран не мигал пустым при переходе. */
const ready = new Map<string, TopicContent>();

export const problemsOf = (slug: string) => index[slug] ?? [];
export const isReady = (slug: string) => slug in index;
export const slugOf = (problemId: string) => problemId.replace(/-\d+$/, '');
/** Есть ли задача в текущей версии приложения (в сохранении могут быть старые). */
export const exists = (id: string) => problemsOf(slugOf(id)).some((p) => p.id === id);

export function loadTopic(slug: string): Promise<TopicContent> {
  let p = cache.get(slug);
  if (!p) {
    const dir = `/content/${topicBySlug(slug)!.block}/${slug}`;
    p = Promise.all(['notes', 'tricks', 'problems'].map((f) => files[`${dir}/${f}.md`]!())).then(([notes, tricks, problems]) => ({
      notes: notes!,
      tricks: parseTricks(tricks!),
      problems: parseProblems(problems!),
    }));
    p.then((t) => ready.set(slug, t), () => cache.delete(slug));
    cache.set(slug, p);
  }
  return p;
}

export function useTopic(slug: string): { data?: TopicContent; error?: boolean } {
  const [state, set] = useState<{ slug: string; data?: TopicContent; error?: boolean }>({ slug, data: ready.get(slug) });
  useEffect(() => {
    let live = true;
    loadTopic(slug).then(
      (data) => live && set({ slug, data }),
      () => live && set({ slug, error: true }),
    );
    return () => {
      live = false;
    };
  }, [slug]);
  return state.slug === slug ? state : { data: ready.get(slug) };
}
