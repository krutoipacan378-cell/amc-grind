/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { loadContent, loadMocks } from './scripts/load-content.mjs';

/** Список задач каждой темы для карты и статистики: сами тексты грузятся отдельно, по теме. */
function contentIndex(): Plugin {
  const id = '\0virtual:content-index';
  return {
    name: 'content-index',
    resolveId: (s) => (s === 'virtual:content-index' ? id : undefined),
    load(s) {
      if (s !== id) return;
      const all = { ...(loadContent() as object), ...(loadMocks() as object) } as Record<string, { problems: { id: string; level: number; topic?: string }[] }>;
      const index = Object.fromEntries(
        Object.entries(all).map(([slug, t]) => [slug, t.problems.map((p) => ({ id: p.id, level: p.level, topic: p.topic }))]),
      );
      return `export default ${JSON.stringify(index)}`;
    },
    handleHotUpdate({ file, server }) {
      if (!file.endsWith('problems.md')) return;
      const m = server.moduleGraph.getModuleById(id);
      if (m) server.moduleGraph.invalidateModule(m);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), contentIndex()],
  server: { port: 5180, strictPort: true },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
