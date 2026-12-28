import { useEffect, useMemo, useState } from 'react';
import index from 'virtual:content-index';
import { parseProblems, parseTricks } from '../content/parse.ts';
import { TOPICS, topicBySlug } from '../content/syllabus.ts';
import type { Problem, TopicContent } from '../content/types.ts';

const files = import.meta.glob<string>('/content/*/*/*.md', { query: '?raw', import: 'default' });
const cache = new Map<string, Promise<TopicContent>>();
/** Уже загруженные темы: отдаются сразу, чтобы экран не мигал пустым при переходе. */
const ready = new Map<string, TopicContent>();

export const problemsOf = (slug: string) => index[slug] ?? [];
export const isReady = (slug: string) => slug in index;
export const slugOf = (problemId: string) => problemId.replace(/-\d+$/, '');
/** Тема программы. У задач пробного экзамена она записана отдельно. */
export const topicOf = (id: string): (typeof TOPICS)[number] => topicBySlug(problemsOf(slugOf(id)).find((p) => p.id === id)?.topic ?? slugOf(id))!;
/** Есть ли задача в текущей версии приложения (в сохранении могут быть старые). */
export const exists = (id: string) => problemsOf(slugOf(id)).some((p) => p.id === id);

/** Задачи всех тем программы, без вариантов экзамена. */
export const poolOf = () => TOPICS.filter((t) => !t.optional).flatMap((t) => problemsOf(t.slug).map((p) => ({ id: p.id, level: p.level, topic: t.slug, block: t.block })));

export function loadTopic(slug: string): Promise<TopicContent> {
  let p = cache.get(slug);
  if (!p) {
    // У готовых вариантов экзамена есть только задачи
    const dir = `/content/${topicBySlug(slug)?.block ?? 'mock'}/${slug}`;
    p = Promise.all(['notes', 'tricks', 'problems'].map((f) => files[`${dir}/${f}.md`]?.() ?? '')).then(([notes, tricks, problems]) => ({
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

/** Задачи из разных тем сразу, для варианта экзамена. */
export function useProblems(ids: string[]): { data?: Map<string, Problem>; error?: boolean } {
  const key = ids.join();
  const slugs = useMemo(() => [...new Set(key.split(',').map(slugOf))], [key]);
  const collect = () => {
    const all = slugs.map((s) => ready.get(s));
    return all.every((t) => t !== undefined) ? new Map(all.flatMap((t) => t.problems.map((p) => [p.id, p] as const))) : undefined;
  };
  const [state, set] = useState<{ key: string; data?: Map<string, Problem>; error?: boolean }>(() => ({ key, data: collect() }));
  useEffect(() => {
    let live = true;
    Promise.all(slugs.map(loadTopic)).then(
      () => live && set({ key, data: collect() }),
      () => live && set({ key, error: true }),
    );
    return () => {
      live = false;
    };
  }, [key]);
  return state.key === key ? state : { data: collect() };
}
