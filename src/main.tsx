import { StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { routes } from './app/routes';
import { loadLang } from './lib/i18n';
import { loadImageCredits } from './lib/image-credits-loader';
import { splitLangPath } from './lib/locale';
import { startServiceWorker } from './lib/pwa';
import './styles/index.css';

// The basename keeps its trailing slash, so the home page is /scrollosaurus/ (what GitHub Pages
// serves) rather than /scrollosaurus, which is outside the service worker's scope (ADR-0003).
const router = createBrowserRouter(routes, { basename: import.meta.env.BASE_URL });

const root = document.getElementById('root');
if (!root) throw new Error('#root element missing');

const app = (
  <StrictMode>
    {/* The first page's chunks are loaded below; this covers any a later page still waits for. */}
    <Suspense fallback={null}>
      <RouterProvider router={router} />
    </Suspense>
  </StrictMode>
);

/**
 * What the first page can't render without: its language's strings and, except on the about page,
 * the image credits. The HTML preloads both. Waiting here rather than in Suspense avoids React's
 * delay before it replaces a fallback. Neither wait can block the site: a failed language shows the
 * layout's error page, and the credits give up after a short timeout.
 */
const { lang, path } = splitLangPath(
  `/${location.pathname.slice(import.meta.env.BASE_URL.length)}`,
);
void Promise.allSettled([
  loadLang(lang),
  /^\/about\/?$/.test(path) ? undefined : loadImageCredits(),
]).then(() => {
  createRoot(root).render(app);
});

startServiceWorker();
