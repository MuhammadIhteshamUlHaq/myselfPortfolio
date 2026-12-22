import { createClient } from '@supabase/supabase-js';
import { isBackendConfigured, SUPABASE_KEY, SUPABASE_URL } from '../utils/config';

// Only the publishable/anon key is used; Row Level Security decides what it can do.
export const supabase = isBackendConfigured
  ? createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'portfolio-admin-auth',
      },
    })
  : null;
