import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import Logo from '../../components/Logo';
import { PageLoader } from '../../components/StateViews';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { useAuth } from '../auth';

/** Only allow redirects back into the admin or preview areas. */
export const safeNext = (value) => (/^\/(admin|preview)([/?#]|$)/.test(value || '') ? value : '/admin');

export function AuthShell({ title, subtitle, children }) {
  return (
    <main className="auth-page">
      <div className="auth-card">
        <Link to="/" className="auth-brand">
          <Logo />
          <span>Portfolio admin</span>
        </Link>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
        {children}
      </div>
    </main>
  );
}

export function PasswordInput({ id, value, onChange, autoComplete, ...rest }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="password-input">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        autoCapitalize="off"
        spellCheck={false}
        {...rest}
      />
      <button type="button" onClick={() => setVisible((v) => !v)} aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible}>
        {visible ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

const friendly = (error) => {
  const message = error?.message || '';
  if (/invalid login credentials/i.test(message)) return 'Wrong email or password.';
  if (/email not confirmed/i.test(message)) return 'This email address hasn’t been confirmed yet.';
  if (/rate limit|too many/i.test(message)) return 'Too many attempts. Wait a few minutes and try again.';
  if (/failed to fetch|network/i.test(message)) return 'Network error — check your connection and try again.';
  return message || 'Something went wrong.';
};

export function LoginPage() {
  const { loading, session, isAdmin, signIn, sendReset } = useAuth();
  const [params] = useSearchParams();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState({ busy: false, error: '', info: '' });
  useDocumentMeta({ title: 'Sign in · Admin' });

  if (loading) return <PageLoader />;
  if (session && isAdmin) return <Navigate to={safeNext(params.get('next'))} replace />;

  const submit = async (event) => {
    event.preventDefault();
    setStatus({ busy: true, error: '', info: '' });
    try {
      if (mode === 'login') {
        await signIn(email.trim(), password);
        setStatus({ busy: false, error: '', info: '' });
      } else {
        await sendReset(email.trim());
        setStatus({ busy: false, error: '', info: 'If that account exists, a reset link is on its way. Check your inbox and spam folder.' });
      }
    } catch (error) {
      setStatus({ busy: false, error: friendly(error), info: '' });
    }
  };

  if (session && !isAdmin) return <NotAuthorized />;

  return (
    <AuthShell title={mode === 'login' ? 'Sign in' : 'Reset your password'} subtitle={mode === 'login' ? 'For the site owner only.' : 'We’ll email you a secure link.'}>
      <form onSubmit={submit} className="auth-form">
        <div className="afield">
          <label className="afield-label" htmlFor="email">
            Email
          </label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required autoFocus />
        </div>
        {mode === 'login' && (
          <div className="afield">
            <label className="afield-label" htmlFor="password">
              Password
            </label>
            <PasswordInput id="password" value={password} onChange={setPassword} autoComplete="current-password" required />
          </div>
        )}
        {status.error && (
          <p className="notice notice-red" role="alert">
            {status.error}
          </p>
        )}
        {status.info && (
          <p className="notice notice-green" role="status">
            {status.info}
          </p>
        )}
        <button type="submit" className="btn btn-primary" disabled={status.busy}>
          {status.busy && <LoaderCircle size={16} className="spin" aria-hidden="true" />}
          {mode === 'login' ? 'Sign in' : 'Send reset link'}
        </button>
        <button
          type="button"
          className="link-button"
          onClick={() => {
            setMode(mode === 'login' ? 'reset' : 'login');
            setStatus({ busy: false, error: '', info: '' });
          }}
        >
          {mode === 'login' ? 'Forgot your password?' : 'Back to sign in'}
        </button>
      </form>
    </AuthShell>
  );
}

export function NotAuthorized() {
  const { session, signOut } = useAuth();
  return (
    <AuthShell title="Not authorised" subtitle={`${session?.user?.email} doesn’t have access to this dashboard.`}>
      <div className="auth-form">
        <button type="button" className="btn btn-primary" onClick={signOut}>
          Sign out
        </button>
        <Link to="/" className="link-button">
          Back to the site
        </Link>
      </div>
    </AuthShell>
  );
}

export function NewPasswordForm({ onDone, submitLabel = 'Update password' }) {
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [status, setStatus] = useState({ busy: false, error: '' });

  const submit = async (event) => {
    event.preventDefault();
    if (password.length < 8) return setStatus({ busy: false, error: 'Use at least 8 characters.' });
    if (password !== confirm) return setStatus({ busy: false, error: 'The passwords don’t match.' });
    setStatus({ busy: true, error: '' });
    try {
      await updatePassword(password);
      setPassword('');
      setConfirm('');
      setStatus({ busy: false, error: '' });
      onDone?.();
    } catch (error) {
      setStatus({ busy: false, error: friendly(error) });
    }
  };

  return (
    <form onSubmit={submit} className="auth-form">
      <div className="afield">
        <label className="afield-label" htmlFor="new-password">
          New password
        </label>
        <PasswordInput id="new-password" value={password} onChange={setPassword} autoComplete="new-password" required />
      </div>
      <div className="afield">
        <label className="afield-label" htmlFor="confirm-password">
          Repeat new password
        </label>
        <PasswordInput id="confirm-password" value={confirm} onChange={setConfirm} autoComplete="new-password" required />
      </div>
      {status.error && (
        <p className="notice notice-red" role="alert">
          {status.error}
        </p>
      )}
      <button type="submit" className="btn btn-primary" disabled={status.busy}>
        {status.busy && <LoaderCircle size={16} className="spin" aria-hidden="true" />}
        {submitLabel}
      </button>
    </form>
  );
}

export function ResetPasswordPage() {
  const { loading, session } = useAuth();
  const navigate = useNavigate();
  useDocumentMeta({ title: 'New password · Admin' });
  if (loading) return <PageLoader />;
  return (
    <AuthShell title="Choose a new password">
      {session ? (
        <NewPasswordForm onDone={() => navigate('/admin', { replace: true })} />
      ) : (
        <div className="auth-form">
          <p className="muted">Open this page from the reset link in your email. Links expire after a while.</p>
          <Link to="/admin/login" className="btn btn-outline">
            Go to sign in
          </Link>
        </div>
      )}
    </AuthShell>
  );
}
