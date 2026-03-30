import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { action, voice_id, text, layer_type, track_id, name } = body

    if (action === 'generate') {
      const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice_id}`, {
        method: 'POST',
        headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY!, 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2',
          voice_settings: { stability: 0.5, similarity_boost: 0.85 } }),
      })
      if (!res.ok) throw new Error(await res.text())
      const buf = Buffer.from(await res.arrayBuffer())
      const filename = `${user.id}/${track_id}/${layer_type}_${Date.now()}.mp3`
      await supabase.storage.from('vocal-layers').upload(filename, buf, { contentType: 'audio/mpeg', upsert: true })
      const { data: { publicUrl } } = supabase.storage.from('vocal-layers').getPublicUrl(filename)
      const { data: layer } = await supabase.from('vocal_layers').insert({
        track_id, layer_type, audio_url: publicUrl,
        volume: 0.8, pan: 0, is_muted: false, is_solo: false, order_index: 0,
      }).select().single()
      return NextResponse.json({ layer })
    }

    if (action === 'clone') {
      const { data: profile } = await supabase.from('voice_profiles').insert({
        user_id: user.id, name, elevenlabs_voice_id: voice_id, is_primary: false,
      }).select().single()
      return NextResponse.json({ profile })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (err) {
    console.error('Voice error:', err)
    return NextResponse.json({ error: 'Voice operation failed' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { data: profiles } = await supabase.from('voice_profiles').select('*').eq('user_id', user.id)
  return NextResponse.json({ profiles: profiles || [] })
}
