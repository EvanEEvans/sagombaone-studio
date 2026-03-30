export type Genre = 'afrobeat'|'amapiano'|'chimurenga'|'sungura'|'afro-gospel'|'afro-pop'|'afro-soul'|'afro-jazz'|'bongo-flava'|'highlife'|'kwaito'|'makossa'|'ndombolo'|'soukous'|'fuji'|'juju'
export type Language = 'english'|'shona'|'ndebele'|'zulu'|'xhosa'|'swahili'|'yoruba'|'igbo'|'hausa'|'french'|'portuguese'
export type ExportFormat = 'mp3'|'wav'|'flac'|'stems'
export type ExportQuality = 'standard'|'high'|'studio-master'
export type ReleaseType = 'single'|'ep'|'album'|'mixtape'
export type SubscriptionTier = 'free'|'creator'|'producer'|'label'

export interface Profile {
  id: string; email: string; display_name: string|null; avatar_url: string|null
  subscription_tier: SubscriptionTier; credits_remaining: number; created_at: string
}
export interface VoiceProfile {
  id: string; user_id: string; name: string; elevenlabs_voice_id: string
  is_primary: boolean; sample_url: string|null; created_at: string
}
export interface Track {
  id: string; user_id: string; album_id: string|null; title: string; genre: Genre
  bpm: number|null; key: string|null; duration_seconds: number|null
  audio_url: string|null; cover_url: string|null; lyrics: string|null
  prompt_used: string|null; generation_model: string|null
  status: 'pending'|'generating'|'ready'|'failed'; created_at: string
}
export interface VocalLayer {
  id: string; track_id: string; layer_type: 'lead'|'harmony'|'backing'|'adlib'|'choir'|'call_response'
  voice_profile_id: string|null; audio_url: string|null
  volume: number; pan: number; is_muted: boolean; is_solo: boolean; order_index: number
}
export interface Album {
  id: string; user_id: string; title: string; release_type: ReleaseType
  cover_url: string|null; description: string|null; release_date: string|null
  is_published: boolean; created_at: string; tracks?: Track[]
}
export interface ExportJob {
  id: string; track_id: string; user_id: string; format: ExportFormat
  quality: ExportQuality; include_stems: boolean
  status: 'queued'|'processing'|'ready'|'failed'
  download_url: string|null; expires_at: string|null; created_at: string
}
