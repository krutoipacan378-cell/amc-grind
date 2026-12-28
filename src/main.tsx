import '@fontsource-variable/stix-two-text/wght.css';
import '@fontsource-variable/stix-two-text/wght-italic.css';
import '@fontsource-variable/sofia-sans/wght.css';
import '@fontsource-variable/sofia-sans-extra-condensed/wght.css';
import 'katex/dist/katex.min.css';
import '../design/tokens.css';
import '../design/components.css';
import { StrictMode, useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Navigate, Outlet, Route, RouterProvider, createHashRouter, ScrollRestoration, createRoutesFromElements } from 'react-router-dom';
import { useStore } from './lib/store.ts';
import { Formulas } from './pages/Formulas.tsx';
import { MapPage } from './pages/Map.tsx';
import { ArchiveTab, PaperPage } from './pages/Archive.tsx';
import { Mistakes, MixTab, ReviewRun } from './pages/Mistakes.tsx';
import { MockPage, Train } from './pages/Mock.tsx';
import { Glossary, More } from './pages/More.tsx';
import { SkipTab } from './pages/Skip.tsx';
import { SpeedPage, SpeedTab } from './pages/Speed.tsx';
import { Today } from './pages/Today.tsx';
import { TopicPage } from './pages/Topic.tsx';

function App() {
  const { theme } = useStore().settings;
  useLayoutEffect(() => {
    if (theme === 'auto') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
  }, [theme]);
  // Новый экран открывается сверху, «назад» возвращает на прежнее место
  return <><Outlet /><ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname : l.key)} /></>;
}

// Маршруты лежат в самом роутере: во вложенных <Routes> он теряет viewTransition
const router = createHashRouter(
  createRoutesFromElements(
    <Route element={<App />}>
      <Route path="/" element={<Today />} />
      <Route path="/map" element={<MapPage />} />
      <Route path="/topic/:slug/:tab?/:n?" element={<TopicPage />} />
      <Route path="/formulas/:sec?" element={<Formulas />} />
      <Route path="/train" element={<Train />} />
      <Route path="/train/speed" element={<SpeedTab />} />
      <Route path="/train/skip" element={<SkipTab />} />
      <Route path="/train/mix" element={<MixTab />} />
      <Route path="/train/archive" element={<ArchiveTab />} />
      <Route path="/speed/:start/:n?" element={<SpeedPage />} />
      <Route path="/paper/:id" element={<PaperPage />} />
      <Route path="/mock/:start/:n?" element={<MockPage />} />
      <Route path="/mistakes" element={<Mistakes />} />
      <Route path="/mistakes/review/:id?" element={<ReviewRun />} />
      <Route path="/more" element={<More />} />
      <Route path="/glossary" element={<Glossary />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>,
  ),
);

if (import.meta.env.PROD) {
  // Без интернета: файлы сайта лежат в запасе браузера
  void navigator.serviceWorker?.register('./sw.js').catch(() => undefined);
  // Просьба не удалять прогресс, когда на устройстве мало места
  void navigator.storage?.persist?.().catch(() => undefined);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
