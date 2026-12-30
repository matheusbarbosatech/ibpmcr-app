import { createClient } from '@supabase/supabase-js';

// Chaves públicas (publishable/anon) da IBPMCR — segurança controlada via RLS no PostgreSQL
const FALLBACK_SUPABASE_URL = 'https://vfqkvpylffeeeyvyceaj.supabase.co';
const FALLBACK_SUPABASE_ANON_KEY =
  'sb_publishable_R1Bq_IdPBqwMTLmN1Thoww_FYgi1s7f';

const supabaseUrl =
  (process.env.EXPO_PUBLIC_SUPABASE_URL || '').trim() || FALLBACK_SUPABASE_URL;
const supabaseAnonKey =
  (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '').trim() ||
  FALLBACK_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
