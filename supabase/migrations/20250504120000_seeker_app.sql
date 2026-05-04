-- Seeker app: profiles, bookmarks, swipes, matches

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('project', 'investor', 'Project', 'Investor', 'startup', 'Startup')),
  name text NOT NULL DEFAULT '',
  bio text,
  niches text[] NOT NULL DEFAULT '{}',
  stage text,
  seeking_min integer,
  seeking_max integer,
  likes_today integer NOT NULL DEFAULT 20,
  is_premium boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT profiles_user_id_key UNIQUE (user_id)
);

CREATE INDEX profiles_type_idx ON public.profiles (type);
CREATE INDEX profiles_user_id_idx ON public.profiles (user_id);

CREATE TABLE public.bookmarks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT bookmarks_user_profile_key UNIQUE (user_id, profile_id)
);

CREATE INDEX bookmarks_user_id_idx ON public.bookmarks (user_id);

CREATE TABLE public.swipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  swiper_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  swiped_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  action text NOT NULL CHECK (action IN ('like', 'pass')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX swipes_pair_idx ON public.swipes (swiper_id, swiped_id, action);

CREATE TABLE public.matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user1_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  user2_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT matches_order_check CHECK (user1_id < user2_id),
  CONSTRAINT matches_pair_key UNIQUE (user1_id, user2_id)
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.swipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;

-- Profiles: read for feed; insert/update own row
CREATE POLICY profiles_select_authenticated ON public.profiles
  FOR SELECT TO authenticated USING (true);

CREATE POLICY profiles_insert_own ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Bookmarks: scoped to caller's profile row
CREATE POLICY bookmarks_all_own_profile ON public.bookmarks
  FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = bookmarks.user_id AND p.user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = bookmarks.user_id AND p.user_id = auth.uid())
  );

-- Swipes
CREATE POLICY swipes_insert_as_swiper ON public.swipes
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = swiper_id AND p.user_id = auth.uid())
  );

CREATE POLICY swipes_select_involved ON public.swipes
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.user_id = auth.uid() AND (p.id = swiper_id OR p.id = swiped_id)
    )
  );

-- Matches
CREATE POLICY matches_select_involved ON public.matches
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.user_id = auth.uid() AND (p.id = user1_id OR p.id = user2_id)
    )
  );

CREATE POLICY matches_insert_if_party ON public.matches
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.user_id = auth.uid()
        AND (p.id = user1_id OR p.id = user2_id)
    )
  );
