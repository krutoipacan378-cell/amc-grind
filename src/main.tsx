import '@fontsource-variable/stix-two-text/wght.css';
import '@fontsource-variable/stix-two-text/wght-italic.css';
import '@fontsource-variable/golos-text/index.css';
import 'katex/dist/katex.min.css';
import '../design/tokens.css';
import '../design/components.css';
import './app.css';
import { StrictMode, useEffect, useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useStore } from './lib/store.ts';
import { MapPage } from './pages/Map.tsx';
import { Mistakes, ReviewRun } from './pages/Mistakes.tsx';
import { Glossary, More, Train } from './pages/More.tsx';
import { Today } from './pages/Today.tsx';
import { TopicPage } from './pages/Topic.tsx';

function App() {
  const { theme } = useStore().settings;
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    if (theme === 'auto') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    // без скобок нельзя: в новых Chrome scrollTo возвращает Promise
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <Routes>
      <Route path="/" element={<Today />} />
      <Route path="/map" element={<MapPage />} />
      <Route path="/topic/:slug/:tab?/:n?" element={<TopicPage />} />
      <Route path="/train" element={<Train />} />
      <Route path="/mistakes" element={<Mistakes />} />
      <Route path="/mistakes/review" element={<ReviewRun />} />
      <Route path="/more" element={<More />} />
      <Route path="/glossary" element={<Glossary />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);
