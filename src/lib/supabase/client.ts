import { createBrowserClient } from "@supabase/ssr";

export const createClient = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Supabase URL or Anon Key is missing. Please ensure your .env.local file is configured and restart your Next.js dev server."
    );
  }

  return createBrowserClient(url, anonKey);
};
