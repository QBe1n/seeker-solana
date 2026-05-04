/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_ANON_KEY: string
  /** Set to "true" to show demo sign-in on production builds */
  readonly VITE_SHOW_DEMO_LOGIN?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}