import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from './supabase';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

/**
 * Tracks the Supabase session and whether that account is in `admins`.
 * The UI check is for convenience only — the database enforces permissions.
 */
export function AuthProvider({ children }) {
  const [state, setState] = useState({ loading: true, session: null, isAdmin: false, recovery: false, error: null });

  const verify = useCallback(async (session) => {
    if (!session) {
      setState((s) => ({ ...s, loading: false, session: null, isAdmin: false, error: null }));
      return;
    }
    const { data, error } = await supabase.from('admins').select('user_id').eq('user_id', session.user.id).maybeSingle();
    setState((s) => ({
      ...s,
      loading: false,
      session,
      // A failed check (e.g. offline) mustn't lock out an already verified admin.
      isAdmin: error && s.session?.user.id === session.user.id ? s.isAdmin : Boolean(data),
      error: error?.message ?? null,
    }));
  }, []);

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    supabase.auth.getSession().then(({ data }) => active && verify(data.session));
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setState((s) => ({ ...s, recovery: true }));
      if (['SIGNED_IN', 'SIGNED_OUT', 'USER_UPDATED', 'PASSWORD_RECOVERY'].includes(event)) {
        // Avoid calling Supabase inside the auth callback (it can deadlock).
        setTimeout(() => active && verify(session), 0);
      }
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [verify]);

  const signIn = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    await verify(data.session);
  }, [verify]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setState((s) => ({ ...s, session: null, isAdmin: false, recovery: false }));
  }, []);

  const sendReset = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/admin/reset-password`,
    });
    if (error) throw error;
  }, []);

  const updatePassword = useCallback(async (password) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
    setState((s) => ({ ...s, recovery: false }));
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, signIn, signOut, sendReset, updatePassword }}>{children}</AuthContext.Provider>
  );
}
