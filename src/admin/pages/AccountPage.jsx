import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { useAuth } from '../auth';
import { useToast } from '../ui/Toast';
import { PageHeader } from '../ui/common';
import { NewPasswordForm } from './AuthPages';

export default function AccountPage() {
  const { session, signOut } = useAuth();
  const toast = useToast();
  useDocumentMeta({ title: 'Account · Admin' });
  return (
    <>
      <PageHeader title="Account" subtitle={session?.user?.email} />
      <section className="panel panel-narrow">
        <header className="panel-head">
          <h2>Change password</h2>
        </header>
        <NewPasswordForm onDone={() => toast.success('Password updated.')} />
      </section>
      <section className="panel panel-narrow">
        <div className="danger-row">
          <div>
            <h2>Sign out</h2>
            <p>End this session on this device.</p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={signOut}>
            Sign out
          </button>
        </div>
      </section>
    </>
  );
}
