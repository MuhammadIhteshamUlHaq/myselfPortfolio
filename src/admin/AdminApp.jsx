import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { PageLoader, SetupNotice } from '../components/StateViews';
import { isBackendConfigured } from '../utils/config';
import { AuthProvider, useAuth } from './auth';
import AdminLayout from './AdminLayout';
import AccountPage from './pages/AccountPage';
import { LoginPage, NotAuthorized, ResetPasswordPage } from './pages/AuthPages';
import CollectionPage from './pages/CollectionPage';
import Dashboard from './pages/Dashboard';
import EditorPage from './pages/EditorPage';
import MessagesPage from './pages/MessagesPage';
import SkillsPage from './pages/SkillsPage';
import { COLLECTIONS, SINGLETONS } from './schema';
import { ConfirmProvider } from './ui/Confirm';
import { ToastProvider } from './ui/Toast';
import '../styles/admin.css';

function RequireAdmin({ children }) {
  const { loading, session, isAdmin, recovery } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader label="Checking access" />;
  if (!session) {
    return <Navigate to={`/admin/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }
  if (recovery) return <Navigate to="/admin/reset-password" replace />;
  if (!isAdmin) return <NotAuthorized />;
  return children;
}

function EditorRoute({ resourceKey }) {
  const { id } = useParams();
  return <EditorPage key={resourceKey} resource={COLLECTIONS[resourceKey]} resourceKey={resourceKey} id={id} />;
}

export default function AdminApp() {
  // Keep the dashboard out of search results.
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  if (!isBackendConfigured) return <SetupNotice />;

  return (
    <AuthProvider>
      <ToastProvider>
        <ConfirmProvider>
          <Routes>
            <Route path="login" element={<LoginPage />} />
            <Route path="reset-password" element={<ResetPasswordPage />} />
            <Route
              element={
                <RequireAdmin>
                  <AdminLayout />
                </RequireAdmin>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="messages" element={<MessagesPage />} />
              <Route path="account" element={<AccountPage />} />
              <Route path="skills" element={<SkillsPage />} />
              {Object.keys(COLLECTIONS)
                .filter((key) => key !== 'skills')
                .map((key) => (
                  <Route key={key} path={key} element={<CollectionPage key={key} resource={COLLECTIONS[key]} resourceKey={key} />} />
                ))}
              {Object.keys(COLLECTIONS).map((key) => (
                <Route key={`${key}-edit`} path={`${key}/:id`} element={<EditorRoute resourceKey={key} />} />
              ))}
              {Object.keys(SINGLETONS).map((key) => (
                <Route key={key} path={key} element={<EditorPage key={key} resource={SINGLETONS[key]} resourceKey={key} singleton />} />
              ))}
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Route>
          </Routes>
        </ConfirmProvider>
      </ToastProvider>
    </AuthProvider>
  );
}
