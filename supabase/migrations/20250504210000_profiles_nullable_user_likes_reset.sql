-- Match legacy / backup schema: seed investor cards with no auth user, optional likes reset.

ALTER TABLE public.profiles ALTER COLUMN user_id DROP NOT NULL;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS likes_reset_at timestamptz NOT NULL DEFAULT now();
