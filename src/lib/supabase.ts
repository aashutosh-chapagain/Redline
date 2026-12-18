import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { redact } from '@/lib/redactLogBody';

const SecureStoreAdapter = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

const rawSupabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const rawSupabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!rawSupabaseUrl || !rawSupabaseKey) {
  throw new Error('Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
}

// Re-bound so closures below see a definite `string`, not the original
// `string | undefined` — TS doesn't carry the guard's narrowing into them.
const supabaseUrl: string = rawSupabaseUrl;
const supabaseKey: string = rawSupabaseKey;

// Dev-build-only request/response logging — gated by __DEV__, never runs in
// a production build. Still redacts tokens/PII rather than relying on that
// gate alone: a dev session can be screen-recorded or its logs shared.
function loggingFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const start = Date.now();
  const method = init?.method ?? 'GET';
  const url = typeof input === 'string' ? input : input.toString();
  const path = url.replace(supabaseUrl, '').split('?')[0];

  return fetch(input, init).then(
    async (response) => {
      const rawBody = await response.clone().text();
      let body: unknown = rawBody;
      try {
        body = JSON.parse(rawBody);
      } catch {
        // Not JSON (e.g. empty body) — log the raw text as-is.
      }
      console.log(
        `[supabase] ${method} ${path} -> ${response.status} (${Date.now() - start}ms)`,
        redact(body),
      );
      return response;
    },
    (error) => {
      console.log(`[supabase] ${method} ${path} -> request failed (${Date.now() - start}ms)`);
      throw error;
    },
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: SecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
  global: __DEV__ ? { fetch: loggingFetch } : undefined,
});
