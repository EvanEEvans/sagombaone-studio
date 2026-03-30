import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import Replicate from 'replicate'

const GENRE_PROMPTS: Record<string, string> = {
  'afrobeat': 'afrobeat, percussion-driven, talking drum, highlife guitar, energetic',
  'amapiano': 'amapiano, log drum bassline, piano riffs, jazzy, South African house',
  'chimurenga': 'chimurenga, mbira, Zimbabwean folk, revolutionary',
  'sungura': 'sungura, Zimbabwean guitar, fast-paced, danceable',
  'afro-gospel': 'African gospel, choir harmonies, uplifting, spiritual',
  'afro-pop': 'afropop, catchy, melodic, contemporary African pop',
  'afro-soul': 'afro soul, smooth, emotional, soulful',
  'afro-jazz': 'afro jazz, saxophone, complex harmonies',
  'bongo-flava': 'bongo flava, Tanzanian, East African, Swahili',
  'highlife': 'highlife, West African guitar, brass section, joyful',
  'kwaito': 'kwaito, South African house, slower tempo, township',
  'makossa': 'makossa, Cameroonian, bass-heavy, saxophone',
  'ndombolo': 'ndombolo, Congolese rumba, fast tempo',
  'soukous': 'soukous, Congolese rumba, guitar-driven',
  'fuji': 'fuji music, Yoruba, percussion, talking drum',
  'juju': 'juju music, Nigerian, pedal steel guitar, talking drum',
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await supabase
      .from('profiles').select('credits_remaining').eq('id', user.id).single()
    if (!profile || profile.credits_remaining < 1)
      return NextResponse.json({ error: 'No credits remaining' }, { status: 402 })

    const body = await req.json()
    const { prompt, genre, bpm, duration = 30, album_id } = body

    const { data: track } = await supabase.from('tracks').insert({
      user_id: user.id, album_id: album_id || null,
      title: prompt.slice(0, 60) || 'Untitled',
      genre, bpm: bpm || null, status: 'generating',
      prompt_used: prompt, generation_model: 'musicgen-stereo-large',
    }).select().single()

    const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN! })
    const genreCtx = GENRE_PROMPTS[genre] || genre
    const fullPrompt = `${genreCtx}, ${prompt}${bpm ? `, ${bpm} BPM` : ''}`

    const output = await replicate.run(
      'meta/musicgen:671ac645ce5e552cc63a54a2bbff63fcf798043055d2dac5fc9e36a837eedcfb',
      { input: { prompt: fullPrompt, duration, model_version: 'stereo-large', output_format: 'wav' } }
    )

    const audioUrl = typeof output === 'string' ? output : (output as string[])[0]

    await supabase.from('tracks').update({ audio_url: audioUrl, status: 'ready' }).eq('id', track!.id)
    await supabase.from('profiles').update({ credits_remaining: profile.credits_remaining - 1 }).eq('id', user.id)

    return NextResponse.json({ track: { ...track, audio_url: audioUrl, status: 'ready' } })
  } catch (err) {
    console.error('Generate error:', err)
    return NextResponse.json({ error: 'Generation failed' }, { status: 500 })
  }
}
