import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import StudioApp from '@/components/studio/StudioApp'

export default async function StudioPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const { data: tracks } = await supabase.from('tracks').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(50)
  const { data: albums } = await supabase.from('albums').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
  const { data: voiceProfiles } = await supabase.from('voice_profiles').select('*').eq('user_id', user.id).order('created_at', { ascending: false })

  return (
    <StudioApp
      user={user}
      profile={profile}
      initialTracks={tracks || []}
      initialAlbums={albums || []}
      initialVoiceProfiles={voiceProfiles || []}
    />
  )
}
