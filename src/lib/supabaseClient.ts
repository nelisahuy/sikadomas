import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  'https://jqshjctfdpgwffnudnya.supabase.co';

const supabaseKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'public-anon-key-placeholder';

export const isSupabaseConfigured = (): boolean => {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  return (
    !!url &&
    !!key &&
    key !== 'public-anon-key-placeholder' &&
    !url.includes('placeholder')
  );
};

// ===== TAMBAHKAN DI SINI =====
console.log('SUPABASE_URL:', import.meta.env.VITE_SUPABASE_URL);
console.log('SUPABASE_ANON_KEY:', import.meta.env.VITE_SUPABASE_ANON_KEY);
// =============================

export const supabase = createClient(supabaseUrl, supabaseKey);
