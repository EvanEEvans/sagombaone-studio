import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { track_id, format, quality, include_stems } = await req.json()
    const { data: track } = await supabase.from('tracks').select('*').eq('id', track_id).eq('user_id', user.id).single()
    if (!track) return NextResponse.json({ error: 'Track not found' }, { status: 404 })
    if (!track.audio_url) return NextResponse.json({ error: 'Track not ready' }, { status: 400 })

    const { data: profile } = await supabase.from('profiles').select('subscription_tier').eq('id', user.id).single()
    if (quality === 'studio-master' && profile?.subscription_tier === 'free')
      return NextResponse.json({ error: 'Studio-master requires a paid plan' }, { status: 403 })

    const { data: job } = await supabase.from('export_jobs').insert({
      track_id, user_id: user.id, format, quality, include_stems,
      status: 'ready', download_url: track.audio_url,
      expires_at: new Date(Date.now() + 86400000).toISOString(),
    }).select().single()

    return NextResponse.json({ job, message: `Export ready: ${quality} ${format.toUpperCase()}` })
  } catch (err) {
    return NextResponse.json({ error: 'Export failed' }, { status: 500 })
  }
}
