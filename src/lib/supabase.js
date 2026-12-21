import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase settings. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.'
  );
}

// Shared Supabase client. It uses the public anon key, so Row Level Security
// rules in Supabase decide what each visitor may read or change.
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
