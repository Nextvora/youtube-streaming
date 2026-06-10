import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('[v0] Missing Supabase environment variables')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function initializeDatabase() {
  try {
    console.log('[v0] Starting database initialization...')

    // Create profiles table
    console.log('[v0] Creating profiles table...')
    const { error: profilesError } = await supabase.rpc('exec_sql', {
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
        
        DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
        CREATE POLICY "Profiles are viewable by everyone" 
          ON public.profiles FOR SELECT 
          USING (true);
        
        DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
        CREATE POLICY "Users can update their own profile" 
          ON public.profiles FOR UPDATE 
          USING (auth.uid() = id)
          WITH CHECK (auth.uid() = id);
        
        DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
        CREATE POLICY "Users can insert their own profile" 
          ON public.profiles FOR INSERT 
          WITH CHECK (auth.uid() = id);
      `
    })

    if (profilesError) {
      console.error('[v0] Profiles table error:', profilesError)
    } else {
      console.log('[v0] Profiles table created successfully')
    }

    // Create videos table
    console.log('[v0] Creating videos table...')
    const { error: videosError } = await supabase.rpc('exec_sql', {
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
      `
    })

    if (videosError) {
      console.error('[v0] Videos table error:', videosError)
    } else {
      console.log('[v0] Videos table created successfully')
    }

    // Create comments table
    console.log('[v0] Creating comments table...')
    const { error: commentsError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS public.comments (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          video_id UUID NOT NULL REFERENCES public.videos(id) ON DELETE CASCADE,
          user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
          content TEXT NOT NULL,
          like_count INTEGER DEFAULT 0,
          created_at TIMESTAMP DEFAULT now(),
          updated_at TIMESTAMP DEFAULT now()
        );
        
        ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
        
        DROP POLICY IF EXISTS "Comments are viewable" ON public.comments;
        CREATE POLICY "Comments are viewable"
          ON public.comments FOR SELECT
          USING (true);
        
        DROP POLICY IF EXISTS "Users can insert comments" ON public.comments;
        CREATE POLICY "Users can insert comments"
          ON public.comments FOR INSERT
          WITH CHECK (auth.uid() = user_id);
        
        DROP POLICY IF EXISTS "Users can update their own comments" ON public.comments;
        CREATE POLICY "Users can update their own comments"
          ON public.comments FOR UPDATE
          USING (auth.uid() = user_id)
          WITH CHECK (auth.uid() = user_id);
      `
    })

    if (commentsError) {
      console.error('[v0] Comments table error:', commentsError)
    } else {
      console.log('[v0] Comments table created successfully')
    }

    // Create video_likes table
    console.log('[v0] Creating video_likes table...')
    const { error: likesError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS public.video_likes (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          video_id UUID NOT NULL REFERENCES public.videos(id) ON DELETE CASCADE,
          user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT now(),
          UNIQUE(video_id, user_id)
        );
        
        ALTER TABLE public.video_likes ENABLE ROW LEVEL SECURITY;
        
        DROP POLICY IF EXISTS "Likes are viewable" ON public.video_likes;
        CREATE POLICY "Likes are viewable"
          ON public.video_likes FOR SELECT
          USING (true);
        
        DROP POLICY IF EXISTS "Users can manage their own likes" ON public.video_likes;
        CREATE POLICY "Users can manage their own likes"
          ON public.video_likes FOR INSERT
          WITH CHECK (auth.uid() = user_id);
        
        DROP POLICY IF EXISTS "Users can delete their own likes" ON public.video_likes;
        CREATE POLICY "Users can delete their own likes"
          ON public.video_likes FOR DELETE
          USING (auth.uid() = user_id);
      `
    })

    if (likesError) {
      console.error('[v0] Video likes table error:', likesError)
    } else {
      console.log('[v0] Video likes table created successfully')
    }

    // Create subscriptions table
    console.log('[v0] Creating subscriptions table...')
    const { error: subsError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS public.subscriptions (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          subscriber_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
          creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT now(),
          UNIQUE(subscriber_id, creator_id)
        );
        
        ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
        
        DROP POLICY IF EXISTS "Subscriptions are viewable" ON public.subscriptions;
        CREATE POLICY "Subscriptions are viewable"
          ON public.subscriptions FOR SELECT
          USING (true);
        
        DROP POLICY IF EXISTS "Users can manage their own subscriptions" ON public.subscriptions;
        CREATE POLICY "Users can manage their own subscriptions"
          ON public.subscriptions FOR INSERT
          WITH CHECK (auth.uid() = subscriber_id);
        
        DROP POLICY IF EXISTS "Users can delete their own subscriptions" ON public.subscriptions;
        CREATE POLICY "Users can delete their own subscriptions"
          ON public.subscriptions FOR DELETE
          USING (auth.uid() = subscriber_id);
      `
    })

    if (subsError) {
      console.error('[v0] Subscriptions table error:', subsError)
    } else {
      console.log('[v0] Subscriptions table created successfully')
    }

    // Create watch_history table
    console.log('[v0] Creating watch_history table...')
    const { error: historyError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS public.watch_history (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
          video_id UUID NOT NULL REFERENCES public.videos(id) ON DELETE CASCADE,
          watched_at TIMESTAMP DEFAULT now(),
          UNIQUE(user_id, video_id)
        );
        
        ALTER TABLE public.watch_history ENABLE ROW LEVEL SECURITY;
        
        DROP POLICY IF EXISTS "Users can view their own watch history" ON public.watch_history;
        CREATE POLICY "Users can view their own watch history"
          ON public.watch_history FOR SELECT
          USING (auth.uid() = user_id);
        
        DROP POLICY IF EXISTS "Users can insert their own watch history" ON public.watch_history;
        CREATE POLICY "Users can insert their own watch history"
          ON public.watch_history FOR INSERT
          WITH CHECK (auth.uid() = user_id);
      `
    })

    if (historyError) {
      console.error('[v0] Watch history table error:', historyError)
    } else {
      console.log('[v0] Watch history table created successfully')
    }

    console.log('[v0] Database initialization completed!')
  } catch (error) {
    console.error('[v0] Database initialization error:', error)
    process.exit(1)
  }
}

initializeDatabase()
