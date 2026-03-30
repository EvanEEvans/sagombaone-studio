# SagombaOne Studio

Africa-first AI music production platform — part of SagombaOne Records / Ascendant Group Holdings.

## Stack
- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **Backend**: Supabase (Postgres, Auth, Storage, RLS)
- **AI Music**: Meta MusicGen via Replicate
- **AI Voice**: ElevenLabs (voice cloning + multilingual TTS)
- **Payments**: Stripe
- **Deployment**: Vercel

## Features
- 🎵 AI track generation (16 African genres)
- 🎤 Your voice as lead vocal + up to 6 AI backing layers
- 💿 Album/EP/Single/Mixtape management
- ✍️ AI lyrics in 11 languages (inc. Shona, Ndebele)
- 🔄 Remix & extend existing tracks
- 📦 Studio-master export (WAV 48kHz/32-bit, FLAC, stems)

## Setup

```bash
cp .env.example .env.local
# Fill in all keys, then:
npm install
npm run dev
```

## Deployment
1. Push to GitHub: `git push origin main`
2. Connect repo in Vercel dashboard
3. Add all `.env.local` variables in Vercel → Settings → Environment Variables
4. Deploy — live at `studio.sagombaone.com`

## Supabase Setup
Run migrations in order via Supabase SQL Editor:
1. `supabase/migrations/001_core_tables.sql`
2. `supabase/migrations/002_rls_triggers.sql`

Enable Google OAuth in Supabase → Authentication → Providers.
Set redirect URL to: `https://studio.sagombaone.com/auth/callback`

## Storage Buckets (already created)
- `tracks` — generated audio files
- `voice-samples` — ElevenLabs voice training samples
- `exports` — final export downloads
- `vocal-layers` — individual vocal layer audio
- `album-covers` — album artwork
- `avatars` — user profile images
- `remixes` — remixed track files

---
© SagombaOne Records · Ascendant Group Holdings
