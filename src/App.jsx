import { lazy, Suspense } from 'react';
import { createBrowserRouter, Outlet, RouterProvider, ScrollRestoration, useRouteError } from 'react-router-dom';
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import { PublicContentProvider } from './context/ContentContext';
import PublicLayout from './components/PublicLayout';
import Home from './pages/Home';
import ProjectDetail from './pages/ProjectDetail';
import NotFound from './pages/NotFound';
import { ErrorState, PageLoader } from './components/StateViews';

// The admin dashboard (and the Supabase SDK) only load when visited.
const AdminApp = lazy(() => import('./admin/AdminApp'));
const PreviewProvider = lazy(() => import('./admin/preview/PreviewProvider'));

function Root() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  );
}

function RouteError() {
  const error = useRouteError();
  console.error(error);
  return (
    <ErrorState message="Please reload the page. If it keeps happening, the site may have just been updated.">
      <button type="button" className="btn btn-primary btn-sm" onClick={() => window.location.reload()}>
        Reload
      </button>
    </ErrorState>
  );
}

const publicPages = [
  { index: true, element: <Home /> },
  { path: 'projects/:slug', element: <ProjectDetail /> },
  { path: '*', element: <NotFound /> },
];

const router = createBrowserRouter([
  {
    element: <Root />,
    errorElement: <RouteError />,
    children: [
      {
        path: '/',
        element: (
          <PublicContentProvider>
            <PublicLayout />
          </PublicContentProvider>
        ),
        children: publicPages,
      },
      {
        path: '/preview',
        element: (
          <Suspense fallback={<PageLoader label="Loading preview" />}>
            <PreviewProvider>
              <PublicLayout />
            </PreviewProvider>
          </Suspense>
        ),
        children: publicPages,
      },
      {
        path: '/admin/*',
        element: (
          <Suspense fallback={<PageLoader label="Loading dashboard" />}>
            <AdminApp />
          </Suspense>
        ),
      },
    ],
  },
]);

export default function App() {
  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <RouterProvider router={router} />
      </MotionConfig>
    </LazyMotion>
  );
}
