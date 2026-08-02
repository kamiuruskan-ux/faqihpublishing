import { createClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://uzoafluofzhonajrdmjw.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV6b2FmbHVvZnpob25hanJkbWp3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ4MTczMDcsImV4cCI6MjEwMDM5MzMwN30.Lpe-Wazix4aD5O000N0aRnIEh5xJiR4DWveqjGNhfWY';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY;

// Create a client for Supabase database operations
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

/**
 * Gets the database preference chosen by the administrator/user.
 * Defaults strictly to 'supabase' to run completely on Supabase.
 */
export function getDatabasePreference(): 'supabase' | 'firestore' {
  const saved = localStorage.getItem('faqih_db_preference');
  if (saved === 'firestore' || saved === 'supabase') {
    return saved;
  }
  return 'supabase';
}

/**
 * Sets the active database preference.
 */
export function setDatabasePreference(pref: 'supabase' | 'firestore') {
  localStorage.setItem('faqih_db_preference', pref);
}

/**
 * Checks if Supabase should currently be used as the active storage backend.
 */
export function isSupabaseActive(): boolean {
  return isSupabaseConfigured && getDatabasePreference() === 'supabase';
}

if (!isSupabaseConfigured) {
  console.warn(
    'Supabase credentials are not configured. Please define VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your settings.'
  );
}

