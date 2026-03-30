import Replicate from 'replicate'
import { Genre } from '@/types'

const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN! })

const GENRE_PROMPTS: Record<Genre, string> = {
  'afrobeat': 'afrobeat, percussion-driven, talking drum, highlife guitar, energetic',
  'amapiano': 'amapiano, log drum bassline, piano riffs, jazzy, South African house',
  'chimurenga': 'chimurenga, mbira, Zimbabwean folk, revolutionary, Thomas Mapfumo style',
  'sungura': 'sungura, Zimbabwean guitar, fast-paced, danceable, accordion',
  'afro-gospel': 'African gospel, choir harmonies, uplifting, spiritual, African percussion',
  'afro-pop': 'afropop, catchy, melodic, contemporary African pop',
  'afro-soul': 'afro soul, smooth, emotional, African rhythm, soulful vocals',
  'afro-jazz': 'afro jazz, saxophone, complex harmonies, African rhythm section',
  'bongo-flava': 'bongo flava, Tanzanian hip hop, East African, Swahili rap',
  'highlife': 'highlife, West African guitar, brass section, joyful, Ghana Nigeria',
  'kwaito': 'kwaito, South African house, slower tempo, township, mbaqanga influence',
  'makossa': 'makossa, Cameroonian, bass-heavy, electronic, saxophone',
  'ndombolo': 'ndombolo, Congolese rumba, fast tempo, soukous guitar',
  'soukous': 'soukous, Congolese rumba, guitar-driven, danceable, Central African',
  'fuji': 'fuji music, Yoruba, percussion, talking drum, Islamic influence',
  'juju': 'juju music, Nigerian, pedal steel guitar, talking drum, King Sunny Ade style',
}

export interface MusicGenOptions {
  prompt: string
  genre: Genre
  bpm?: number
  duration?: number
  key?: string
}

export async function generateMusic(options: MusicGenOptions): Promise<string> {
  const { prompt, genre, bpm, duration = 30 } = options
  const genreContext = GENRE_PROMPTS[genre]
  const fullPrompt = `${genreContext}, ${prompt}${bpm ? `, ${bpm} BPM` : ''}`

  const output = await replicate.run(
    'meta/musicgen:671ac645ce5e552cc63a54a2bbff63fcf798043055d2dac5fc9e36a837eedcfb',
    {
      input: {
        prompt: fullPrompt,
        duration,
        model_version: 'stereo-large',
        output_format: 'wav',
        normalization_strategy: 'loudness',
      },
    }
  )

  if (typeof output === 'string') return output
  if (Array.isArray(output) && output.length > 0) return output[0] as string
  throw new Error('Music generation returned no output')
}

export async function extendMusic(audioUrl: string, prompt: string, genre: Genre): Promise<string> {
  const genreContext = GENRE_PROMPTS[genre]
  const output = await replicate.run(
    'meta/musicgen:671ac645ce5e552cc63a54a2bbff63fcf798043055d2dac5fc9e36a837eedcfb',
    {
      input: {
        prompt: `${genreContext}, ${prompt}`,
        input_audio: audioUrl,
        duration: 30,
        continuation: true,
        model_version: 'stereo-large',
        output_format: 'wav',
      },
    }
  )

  if (typeof output === 'string') return output
  if (Array.isArray(output) && output.length > 0) return output[0] as string
  throw new Error('Music extension returned no output')
}
