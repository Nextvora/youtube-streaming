import { Pool } from "pg";

let bootstrapPromise: Promise<void> | null = null;

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  bio TEXT,
  avatar_url TEXT,
  banner_url TEXT,
  subscriber_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  video_url TEXT NOT NULL,
  duration INTEGER,
  view_count INTEGER DEFAULT 0,
  like_count INTEGER DEFAULT 0,
  comment_count INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT false,
  visibility TEXT DEFAULT 'private',
  category TEXT DEFAULT 'general',
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  published_at TIMESTAMP
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Profiles are viewable by everyone"
  ON public.profiles FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Public videos are viewable by everyone" ON public.videos;
CREATE POLICY "Public videos are viewable by everyone"
  ON public.videos FOR SELECT
  USING (visibility = 'public' OR auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own videos" ON public.videos;
CREATE POLICY "Users can insert their own videos"
  ON public.videos FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own videos" ON public.videos;
CREATE POLICY "Users can update their own videos"
  ON public.videos FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
`;

const TRIGGER_SQL = `
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, username, display_name)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data ->> 'username', 'user_' || LEFT(new.id::TEXT, 8)),
    COALESCE(new.raw_user_meta_data ->> 'display_name', new.email)
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
`;

export function isMissingVideosTableError(message: string | undefined) {
  return isMissingTableError(message, "videos");
}

export function isMissingProfilesTableError(message: string | undefined) {
  return isMissingTableError(message, "profiles");
}

function isMissingTableError(
  message: string | undefined,
  table: "videos" | "profiles",
) {
  if (!message) return false;
  const publicName = `public.${table}`;
  return (
    message.includes(`Could not find the table '${publicName}' in the schema cache`) ||
    message.includes(`relation "${publicName}" does not exist`) ||
    message.includes(`relation "${table}" does not exist`)
  );
}

export async function ensureCoreSchema() {
  if (bootstrapPromise) {
    return bootstrapPromise;
  }

  bootstrapPromise = (async () => {
    const rawConnectionString =
      process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL;

    if (!rawConnectionString) {
      throw new Error(
        "Missing POSTGRES_URL_NON_POOLING or POSTGRES_URL for schema bootstrap.",
      );
    }

    const connectionString = normalizeConnectionString(rawConnectionString);
    const allowSelfSigned =
      process.env.PG_SSL_ALLOW_SELF_SIGNED !== "false";
    const useSsl =
      /sslmode=/i.test(connectionString) ||
      connectionString.includes("supabase.com");

    const pool = new Pool({
      connectionString,
      ssl: useSsl
        ? allowSelfSigned
          ? { rejectUnauthorized: false }
          : { rejectUnauthorized: true }
        : undefined,
    });
    const client = await pool.connect();

    try {
      await client.query("BEGIN");
      await client.query(SCHEMA_SQL);
      await client.query(TRIGGER_SQL);
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
      await pool.end();
    }
  })()
    .finally(() => {
      bootstrapPromise = null;
    });

  return bootstrapPromise;
}

function normalizeConnectionString(input: string) {
  try {
    const url = new URL(input);
    // Prevent pg-connection-string sslmode semantics from overriding explicit ssl config.
    url.searchParams.delete("sslmode");
    url.searchParams.delete("ssl");
    url.searchParams.delete("sslcert");
    url.searchParams.delete("sslkey");
    url.searchParams.delete("sslrootcert");
    url.searchParams.delete("sslcrl");
    return url.toString();
  } catch {
    return input;
  }
}
