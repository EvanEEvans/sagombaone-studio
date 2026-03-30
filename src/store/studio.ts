import { create } from 'zustand'
import { Track, Album, VoiceProfile, VocalLayer } from '@/types'

interface StudioState {
  currentTrack: Track|null; setCurrentTrack: (t: Track|null) => void
  tracks: Track[]; setTracks: (t: Track[]) => void
  addTrack: (t: Track) => void; updateTrack: (id: string, u: Partial<Track>) => void
  albums: Album[]; setAlbums: (a: Album[]) => void; addAlbum: (a: Album) => void
  voiceProfiles: VoiceProfile[]; setVoiceProfiles: (p: VoiceProfile[]) => void
  primaryVoice: VoiceProfile|null; setPrimaryVoice: (p: VoiceProfile|null) => void
  vocalLayers: VocalLayer[]; setVocalLayers: (l: VocalLayer[]) => void
  updateVocalLayer: (id: string, u: Partial<VocalLayer>) => void
  isPlaying: boolean; setIsPlaying: (p: boolean) => void
  isGenerating: boolean; setIsGenerating: (g: boolean) => void
  activeTab: string; setActiveTab: (t: string) => void
}

export const useStudioStore = create<StudioState>((set) => ({
  currentTrack: null, setCurrentTrack: (currentTrack) => set({ currentTrack }),
  tracks: [], setTracks: (tracks) => set({ tracks }),
  addTrack: (track) => set((s) => ({ tracks: [track, ...s.tracks] })),
  updateTrack: (id, updates) => set((s) => ({
    tracks: s.tracks.map(t => t.id===id ? {...t,...updates} : t),
    currentTrack: s.currentTrack?.id===id ? {...s.currentTrack,...updates} : s.currentTrack,
  })),
  albums: [], setAlbums: (albums) => set({ albums }),
  addAlbum: (album) => set((s) => ({ albums: [album, ...s.albums] })),
  voiceProfiles: [], setVoiceProfiles: (voiceProfiles) => set({ voiceProfiles }),
  primaryVoice: null, setPrimaryVoice: (primaryVoice) => set({ primaryVoice }),
  vocalLayers: [], setVocalLayers: (vocalLayers) => set({ vocalLayers }),
  updateVocalLayer: (id, updates) => set((s) => ({
    vocalLayers: s.vocalLayers.map(l => l.id===id ? {...l,...updates} : l),
  })),
  isPlaying: false, setIsPlaying: (isPlaying) => set({ isPlaying }),
  isGenerating: false, setIsGenerating: (isGenerating) => set({ isGenerating }),
  activeTab: 'create', setActiveTab: (activeTab) => set({ activeTab }),
}))
