const ELEVENLABS_BASE = 'https://api.elevenlabs.io/v1'

interface VoiceSettings {
  stability: number
  similarity_boost: number
  style?: number
  use_speaker_boost?: boolean
}

const DEFAULT_SETTINGS: VoiceSettings = {
  stability: 0.5,
  similarity_boost: 0.85,
  style: 0.3,
  use_speaker_boost: true,
}

export async function generateVocal(
  voiceId: string,
  text: string,
  settings: Partial<VoiceSettings> = {}
): Promise<Buffer> {
  const response = await fetch(
    `${ELEVENLABS_BASE}/text-to-speech/${voiceId}`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': process.env.ELEVENLABS_API_KEY!,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: { ...DEFAULT_SETTINGS, ...settings },
      }),
    }
  )

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`ElevenLabs error: ${err}`)
  }

  const arrayBuffer = await response.arrayBuffer()
  return Buffer.from(arrayBuffer)
}

export async function cloneVoice(
  name: string,
  audioFiles: Blob[]
): Promise<string> {
  const formData = new FormData()
  formData.append('name', name)
  formData.append('description', `SagombaOne voice profile: ${name}`)
  audioFiles.forEach((file, i) => formData.append('files', file, `sample_${i}.mp3`))

  const response = await fetch(`${ELEVENLABS_BASE}/voices/add`, {
    method: 'POST',
    headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY! },
    body: formData,
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Voice clone error: ${err}`)
  }

  const data = await response.json()
  return data.voice_id as string
}

export async function listVoices() {
  const response = await fetch(`${ELEVENLABS_BASE}/voices`, {
    headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY! },
  })
  const data = await response.json()
  return data.voices
}
