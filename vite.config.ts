/// <reference types="vitest/config" />
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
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

/** sw.js со списком всех файлов сборки: приложение открывается без интернета. */
function offline(): Plugin {
  return {
    name: 'offline',
    apply: 'build',
    generateBundle(_, bundle) {
      // Старые форматы шрифтов нужны только браузерам, которые сайт и так не откроют
      const built = Object.keys(bundle).filter((f) => !/\.(ttf|woff|map|html)$/.test(f));
      const files = ['./', 'icon.svg', 'icon-192.png', 'manifest.webmanifest', ...built];
      const page = bundle['index.html'];
      const version = createHash('sha256').update(files.join() + (page?.type === 'asset' ? String(page.source) : '')).digest('hex').slice(0, 12);
      const source = readFileSync('src/sw.js', 'utf8').replace('__VERSION__', version).replace('__FILES__', JSON.stringify(files));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), contentIndex(), offline()],
  server: { port: 5180, strictPort: true },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
