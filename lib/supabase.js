import * as SecureStore from 'expo-secure-store';
import { createClient } from '@supabase/supabase-js';

const ExpoSecureStoreAdapter = {
  getItem: (key) => {
    return SecureStore.getItemAsync(key);
  },
  setItem: (key, value) => {
    return SecureStore.setItemAsync(key, value);
  },
  removeItem: (key) => {
    return SecureStore.deleteItemAsync(key);
  },
};

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    '[supabase.js] FATAL: Missing env vars.\n' +
    `  EXPO_PUBLIC_SUPABASE_URL = ${supabaseUrl ? '✓ set' : '✗ MISSING'}\n` +
    `  EXPO_PUBLIC_SUPABASE_KEY = ${supabaseAnonKey ? '✓ set' : '✗ MISSING'}\n` +
    '  Make sure your .env file contains these variables and restart Metro with --clear.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
