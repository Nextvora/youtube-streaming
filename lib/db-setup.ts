import { createClient } from '@/lib/supabase/server'

export async function initializeDatabase() {
  try {
    const supabase = await createClient()

    // Create profiles table
    const { error: profilesCheckError } = await supabase
      .from('profiles')
      .select('id')
      .limit(1)

    if (profilesCheckError) {
      await supabase.rpc('exec', {
        sql: `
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
            
            ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
            
            CREATE POLICY "Profiles are viewable by everyone" 
              ON public.profiles FOR SELECT 
              USING (true);
            
            CREATE POLICY "Users can update their own profile" 
              ON public.profiles FOR UPDATE 
              USING (auth.uid() = id)
              WITH CHECK (auth.uid() = id);
          `
      })
    }

    // Create videos table
    const { error: videosCheckError } = await supabase
      .from('videos')
      .select('id')
      .limit(1)

    if (videosCheckError) {
      await supabase.rpc('exec', {
        sql: `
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
            
            ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
            
            CREATE POLICY "Public videos are viewable by everyone"
              ON public.videos FOR SELECT
              USING (visibility = 'public' OR auth.uid() = user_id);
            
            CREATE POLICY "Users can insert their own videos"
              ON public.videos FOR INSERT
              WITH CHECK (auth.uid() = user_id);
            
            CREATE POLICY "Users can update their own videos"
              ON public.videos FOR UPDATE
              USING (auth.uid() = user_id)
              WITH CHECK (auth.uid() = user_id);
          `
      })
    }

    console.log('[v0] Database initialized successfully')
    return true
  } catch (error) {
    console.error('[v0] Database initialization error:', error)
    return false
  }
}
