'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Track, Album, VoiceProfile, VocalLayer, Genre, Language } from '@/types'

const GENRES: Genre[] = ['afrobeat','amapiano','chimurenga','sungura','afro-gospel','afro-pop','afro-soul','afro-jazz','bongo-flava','highlife','kwaito','makossa','ndombolo','soukous','fuji','juju']
const LANGUAGES: Language[] = ['english','shona','ndebele','zulu','xhosa','swahili','yoruba','igbo','hausa','french','portuguese']
const LAYER_TYPES = ['lead','harmony','backing','adlib','choir','call_response'] as const

const c = {
  app: { display:'flex', flexDirection:'column' as const, height:'100vh', background:'#0A0A0F', color:'#fff', fontFamily:'Inter,sans-serif', overflow:'hidden' },
  header: { display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 24px', borderBottom:'1px solid #2A2A3A', flexShrink:0 },
  tabs: { display:'flex', gap:4, padding:'0 24px', borderBottom:'1px solid #2A2A3A', flexShrink:0 },
  body: { flex:1, overflow:'auto', padding:28 },
  card: { background:'#13131A', border:'1px solid #2A2A3A', borderRadius:12, padding:24, marginBottom:20 },
  label: { fontSize:13, color:'#888', marginBottom:6, display:'block' as const },
  input: { width:'100%', padding:'10px 14px', background:'#0A0A0F', border:'1px solid #2A2A3A', borderRadius:8, color:'#fff', fontSize:14, boxSizing:'border-box' as const, outline:'none' },
  select: { width:'100%', padding:'10px 14px', background:'#0A0A0F', border:'1px solid #2A2A3A', borderRadius:8, color:'#fff', fontSize:14, boxSizing:'border-box' as const },
  btnGold: { padding:'10px 22px', borderRadius:8, border:'none', cursor:'pointer', fontWeight:600, fontSize:14, background:'linear-gradient(135deg,#D4AF37,#F4CF57)', color:'#000' },
  btnOutline: { padding:'10px 22px', borderRadius:8, cursor:'pointer', fontWeight:600, fontSize:14, background:'transparent', border:'1px solid #D4AF37', color:'#D4AF37' },
  btnGray: { padding:'10px 22px', borderRadius:8, border:'none', cursor:'pointer', fontWeight:600, fontSize:14, background:'#2A2A3A', color:'#fff' },
  grid2: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 },
  row: { display:'flex', alignItems:'center', gap:12 },
  sb: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 },
  h2: { fontSize:20, fontWeight:700, margin:'0 0 20px' },
  h3: { fontSize:16, fontWeight:600, margin:'0 0 16px' },
}

interface Props {
  user: { id: string; email?: string }
  profile: { display_name: string|null; credits_remaining: number; subscription_tier: string }|null
  initialTracks: Track[]
  initialAlbums: Album[]
  initialVoiceProfiles: VoiceProfile[]
}

export default function StudioApp({ user, profile, initialTracks, initialAlbums, initialVoiceProfiles }: Props) {
  const router = useRouter()
  const supabase = createClient()
  const [tab, setTab] = useState('create')
  const [tracks, setTracks] = useState<Track[]>(initialTracks)
  const [albums, setAlbums] = useState<Album[]>(initialAlbums)
  const [voiceProfiles] = useState<VoiceProfile[]>(initialVoiceProfiles)
  const [credits, setCredits] = useState(profile?.credits_remaining ?? 0)
  const [vocalLayers, setVocalLayers] = useState<VocalLayer[]>([])
  const [currentTrack, setCurrentTrack] = useState<Track|null>(null)

  const [prompt, setPrompt] = useState('')
  const [genre, setGenre] = useState<Genre>('afrobeat')
  const [bpm, setBpm] = useState('')
  const [duration, setDuration] = useState('30')
  const [selAlbum, setSelAlbum] = useState('')
  const [isGen, setIsGen] = useState(false)
  const [genErr, setGenErr] = useState('')

  const [albumTitle, setAlbumTitle] = useState('')
  const [albumType, setAlbumType] = useState('single')
  const [albumDesc, setAlbumDesc] = useState('')

  const [voiceId, setVoiceId] = useState('')
  const [vocalText, setVocalText] = useState('')
  const [layerType, setLayerType] = useState<typeof LAYER_TYPES[number]>('lead')
  const [isGenVocal, setIsGenVocal] = useState(false)

  const [lyricsPrompt, setLyricsPrompt] = useState('')
  const [lyricsLang, setLyricsLang] = useState<Language>('english')
  const [lyricsResult, setLyricsResult] = useState('')
  const [isGenLyrics, setIsGenLyrics] = useState(false)

  const [remixTrackId, setRemixTrackId] = useState('')
  const [remixPrompt, setRemixPrompt] = useState('')
  const [isRemixing, setIsRemixing] = useState(false)

  const [exportFormat, setExportFormat] = useState('wav')
  const [exportQuality, setExportQuality] = useState('studio-master')
  const [includeStems, setIncludeStems] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [exportMsg, setExportMsg] = useState('')

  const TABS = [
    {id:'create',label:'🎵 Create'},{id:'vocals',label:'🎤 Vocals'},
    {id:'albums',label:'💿 Albums'},{id:'remix',label:'🔄 Remix'},
    {id:'lyrics',label:'✍️ Lyrics'},{id:'library',label:'📚 Library'},
    {id:'export',label:'📦 Export'},
  ]

  useEffect(() => {
    if (currentTrack) {
      supabase.from('vocal_layers').select('*').eq('track_id', currentTrack.id).order('order_index')
        .then(({ data }) => { if (data) setVocalLayers(data as VocalLayer[]) })
    }
  }, [currentTrack?.id])

  async function generate() {
    if (!prompt.trim()) return
    setIsGen(true); setGenErr('')
    try {
      const res = await fetch('/api/generate', { method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ prompt, genre, bpm: bpm ? parseInt(bpm) : undefined, duration: parseInt(duration), album_id: selAlbum||undefined }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setTracks(p => [data.track, ...p])
      setCurrentTrack(data.track)
      setCredits(c => Math.max(0, c-1))
      setPrompt('')
      setTab('library')
    } catch(e: unknown) { setGenErr(e instanceof Error ? e.message : 'Generation failed') }
    finally { setIsGen(false) }
  }

  async function createAlbum() {
    if (!albumTitle.trim()) return
    const { data } = await supabase.from('albums').insert({ user_id: user.id, title: albumTitle, release_type: albumType, description: albumDesc }).select().single()
    if (data) { setAlbums(p => [data as Album, ...p]); setAlbumTitle(''); setAlbumDesc('') }
  }

  async function generateVocal() {
    if (!voiceId || !vocalText || !currentTrack) return
    setIsGenVocal(true)
    try {
      const res = await fetch('/api/voice', { method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ action:'generate', voice_id: voiceId, text: vocalText, layer_type: layerType, track_id: currentTrack.id }) })
      const data = await res.json()
      if (data.layer) setVocalLayers(p => [...p, data.layer])
    } finally { setIsGenVocal(false) }
  }

  async function generateLyrics() {
    if (!lyricsPrompt.trim()) return
    setIsGenLyrics(true); setLyricsResult('')
    try {
      const res = await fetch('/api/generate', { method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ action:'lyrics', prompt: lyricsPrompt, language: lyricsLang, genre }) })
      const data = await res.json()
      setLyricsResult(data.lyrics || 'Lyrics generated successfully.')
    } finally { setIsGenLyrics(false) }
  }

  async function doExport() {
    if (!currentTrack) return
    setIsExporting(true); setExportMsg('')
    try {
      const res = await fetch('/api/export', { method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ track_id: currentTrack.id, format: exportFormat, quality: exportQuality, include_stems: includeStems }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setExportMsg(`✅ ${data.message}`)
      if (data.job?.download_url) window.open(data.job.download_url, '_blank')
    } catch(e: unknown) { setExportMsg(`❌ ${e instanceof Error ? e.message : 'Export failed'}`) }
    finally { setIsExporting(false) }
  }

  function statusColor(s: string) {
    return s==='ready'?'#22c55e':s==='generating'?'#D4AF37':s==='failed'?'#ef4444':'#888'
  }

  function Create() {
    return (
      <div style={{ maxWidth:680 }}>
        <h2 style={c.h2}>Create a track</h2>
        <div style={c.card}>
          <label style={c.label}>Describe your track</label>
          <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} rows={4}
            placeholder="e.g. Uplifting Afrobeat about love and celebration, energetic drums, melodic guitar"
            style={{ ...c.input, resize:'vertical' as const }} />
        </div>
        <div style={{ ...c.card, ...c.grid2 }}>
          <div><label style={c.label}>Genre</label>
            <select value={genre} onChange={e=>setGenre(e.target.value as Genre)} style={c.select}>
              {GENRES.map(g=><option key={g} value={g}>{g.charAt(0).toUpperCase()+g.slice(1)}</option>)}
            </select></div>
          <div><label style={c.label}>BPM (optional)</label>
            <input type="number" value={bpm} onChange={e=>setBpm(e.target.value)} placeholder="e.g. 112" style={c.input} /></div>
          <div><label style={c.label}>Duration (seconds)</label>
            <select value={duration} onChange={e=>setDuration(e.target.value)} style={c.select}>
              {['15','30','45','60','90','120'].map(d=><option key={d} value={d}>{d}s</option>)}
            </select></div>
          <div><label style={c.label}>Add to Album</label>
            <select value={selAlbum} onChange={e=>setSelAlbum(e.target.value)} style={c.select}>
              <option value="">— None —</option>
              {albums.map(a=><option key={a.id} value={a.id}>{a.title}</option>)}
            </select></div>
        </div>
        {genErr && <div style={{ color:'#f87171', marginBottom:16, fontSize:14 }}>⚠️ {genErr}</div>}
        <div style={c.row}>
          <button onClick={generate} disabled={isGen||!prompt.trim()} style={{ ...c.btnGold, opacity:(isGen||!prompt.trim())?0.6:1 }}>
            {isGen?'⏳ Generating...':'🎵 Generate Track'}
          </button>
          <span style={{ color:'#555', fontSize:13 }}>{credits} credits remaining</span>
        </div>
        {isGen && <div style={{ marginTop:24, background:'#13131A', borderRadius:10, padding:20 }}>
          <div style={{ color:'#D4AF37', marginBottom:10 }}>Generating with MusicGen...</div>
          <div style={{ background:'#2A2A3A', borderRadius:4, height:6 }}>
            <div style={{ background:'linear-gradient(90deg,#D4AF37,#F4CF57)', height:6, borderRadius:4, width:'60%' }} />
          </div>
        </div>}
      </div>
    )
  }

  function Vocals() {
    return (
      <div style={{ maxWidth:720 }}>
        <h2 style={c.h2}>Vocal Layers</h2>
        {!currentTrack && <div style={{ ...c.card, color:'#888', textAlign:'center' }}>Select a track from Library first.</div>}
        {currentTrack && <>
          <div style={{ ...c.card, background:'rgba(212,175,55,0.08)', borderColor:'rgba(212,175,55,0.3)' }}>
            <div style={{ fontSize:13, color:'#D4AF37', marginBottom:4 }}>Active Track</div>
            <div style={{ fontWeight:600 }}>{currentTrack.title}</div>
          </div>
          <div style={c.card}>
            <h3 style={c.h3}>Add Vocal Layer</h3>
            <div style={{ ...c.grid2, marginBottom:16 }}>
              <div><label style={c.label}>Layer Type</label>
                <select value={layerType} onChange={e=>setLayerType(e.target.value as typeof LAYER_TYPES[number])} style={c.select}>
                  {LAYER_TYPES.map(t=><option key={t} value={t}>{t.replace('_',' ')}</option>)}
                </select></div>
              <div><label style={c.label}>Voice Profile</label>
                <select value={voiceId} onChange={e=>setVoiceId(e.target.value)} style={c.select}>
                  <option value="">— Select voice —</option>
                  {voiceProfiles.map(v=><option key={v.id} value={v.elevenlabs_voice_id}>{v.name}{v.is_primary?' (Primary)':''}</option>)}
                </select></div>
            </div>
            <label style={c.label}>Lyrics for this layer</label>
            <textarea value={vocalText} onChange={e=>setVocalText(e.target.value)} rows={3}
              style={{ ...c.input, resize:'vertical' as const, marginBottom:16 }} />
            <button onClick={generateVocal} disabled={isGenVocal||!voiceId||!vocalText}
              style={{ ...c.btnGold, opacity:(!voiceId||!vocalText)?0.5:1 }}>
              {isGenVocal?'⏳ Generating vocal...':'🎤 Generate Vocal Layer'}
            </button>
          </div>
          {vocalLayers.length > 0 && <div style={c.card}>
            <h3 style={c.h3}>Mixer ({vocalLayers.length} layers)</h3>
            {vocalLayers.map(layer => (
              <div key={layer.id} style={{ background:'#0A0A0F', borderRadius:8, padding:14, marginBottom:10 }}>
                <div style={{ ...c.sb, marginBottom:12 }}>
                  <span style={{ fontWeight:500, textTransform:'capitalize' as const }}>{layer.layer_type.replace('_',' ')}</span>
                  <div style={c.row}>
                    <button onClick={()=>setVocalLayers(p=>p.map(l=>l.id===layer.id?{...l,is_muted:!l.is_muted}:l))}
                      style={{ ...c.btnGray, padding:'4px 10px', fontSize:12, opacity:layer.is_muted?0.5:1 }}>M</button>
                    <button onClick={()=>setVocalLayers(p=>p.map(l=>l.id===layer.id?{...l,is_solo:!l.is_solo}:l))}
                      style={{ padding:'4px 10px', fontSize:12, background:layer.is_solo?'#D4AF37':'#2A2A3A', color:layer.is_solo?'#000':'#fff', border:'none', borderRadius:6, cursor:'pointer', fontWeight:600 }}>S</button>
                  </div>
                </div>
                <div style={{ ...c.row, marginBottom:8 }}>
                  <span style={{ fontSize:12, color:'#888', width:70 }}>Vol {Math.round(layer.volume*100)}%</span>
                  <input type="range" min="0" max="1" step="0.01" value={layer.volume}
                    onChange={e=>setVocalLayers(p=>p.map(l=>l.id===layer.id?{...l,volume:parseFloat(e.target.value)}:l))}
                    style={{ flex:1, accentColor:'#D4AF37' }} />
                </div>
                <div style={c.row}>
                  <span style={{ fontSize:12, color:'#888', width:70 }}>Pan</span>
                  <input type="range" min="-1" max="1" step="0.01" value={layer.pan}
                    onChange={e=>setVocalLayers(p=>p.map(l=>l.id===layer.id?{...l,pan:parseFloat(e.target.value)}:l))}
                    style={{ flex:1, accentColor:'#D4AF37' }} />
                </div>
                {layer.audio_url && <audio controls src={layer.audio_url} style={{ width:'100%', marginTop:10, height:32 }} />}
              </div>
            ))}
          </div>}
        </>}
      </div>
    )
  }

  function Albums() {
    return (
      <div style={{ maxWidth:800 }}>
        <h2 style={c.h2}>Albums & Releases</h2>
        <div style={c.card}>
          <h3 style={c.h3}>Create New Release</h3>
          <div style={{ ...c.grid2, marginBottom:16 }}>
            <div><label style={c.label}>Title</label>
              <input value={albumTitle} onChange={e=>setAlbumTitle(e.target.value)} placeholder="Album title" style={c.input} /></div>
            <div><label style={c.label}>Type</label>
              <select value={albumType} onChange={e=>setAlbumType(e.target.value)} style={c.select}>
                {['single','ep','album','mixtape'].map(t=><option key={t} value={t}>{t.toUpperCase()}</option>)}
              </select></div>
          </div>
          <label style={c.label}>Description</label>
          <textarea value={albumDesc} onChange={e=>setAlbumDesc(e.target.value)} rows={2} style={{ ...c.input, resize:'vertical' as const, marginBottom:16 }} />
          <button onClick={createAlbum} disabled={!albumTitle.trim()} style={{ ...c.btnGold, opacity:!albumTitle.trim()?0.5:1 }}>💿 Create Release</button>
        </div>
        <div style={c.grid2}>
          {albums.map(a=>(
            <div key={a.id} style={c.card}>
              <span style={{ fontSize:11, padding:'3px 8px', borderRadius:4, background:'rgba(212,175,55,0.15)', color:'#D4AF37', fontWeight:600 }}>{a.release_type.toUpperCase()}</span>
              <div style={{ fontWeight:600, fontSize:16, margin:'12px 0 6px' }}>{a.title}</div>
              {a.description && <div style={{ color:'#888', fontSize:13 }}>{a.description}</div>}
            </div>
          ))}
          {albums.length===0 && <div style={{ ...c.card, color:'#555', textAlign:'center', gridColumn:'1/-1' }}>No releases yet</div>}
        </div>
      </div>
    )
  }

  function Remix() {
    return (
      <div style={{ maxWidth:680 }}>
        <h2 style={c.h2}>Remix & Extend</h2>
        <div style={c.card}>
          <label style={c.label}>Select Track</label>
          <select value={remixTrackId} onChange={e=>setRemixTrackId(e.target.value)} style={{ ...c.select, marginBottom:16 }}>
            <option value="">— Select a track —</option>
            {tracks.filter(t=>t.status==='ready').map(t=><option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
          <label style={c.label}>Remix Prompt</label>
          <textarea value={remixPrompt} onChange={e=>setRemixPrompt(e.target.value)} rows={3}
            placeholder="e.g. Extend with a bridge section, add choir vocals, faster tempo..."
            style={{ ...c.input, resize:'vertical' as const, marginBottom:16 }} />
          <button onClick={async()=>{
            if (!remixTrackId||!remixPrompt) return
            setIsRemixing(true)
            const track = tracks.find(t=>t.id===remixTrackId)
            if (!track?.audio_url) { setIsRemixing(false); return }
            try {
              const res = await fetch('/api/generate', { method:'POST', headers:{'Content-Type':'application/json'},
                body: JSON.stringify({ prompt: remixPrompt, genre: track.genre, action:'remix', source_url: track.audio_url }) })
              const data = await res.json()
              if (data.track) setTracks(p=>[data.track,...p])
            } finally { setIsRemixing(false) }
          }} disabled={isRemixing||!remixTrackId||!remixPrompt}
            style={{ ...c.btnGold, opacity:(!remixTrackId||!remixPrompt)?0.5:1 }}>
            {isRemixing?'⏳ Remixing...':'🔄 Generate Remix'}
          </button>
        </div>
      </div>
    )
  }

  function Lyrics() {
    return (
      <div style={{ maxWidth:680 }}>
        <h2 style={c.h2}>AI Lyrics Generator</h2>
        <div style={c.card}>
          <div style={{ ...c.grid2, marginBottom:16 }}>
            <div><label style={c.label}>Language</label>
              <select value={lyricsLang} onChange={e=>setLyricsLang(e.target.value as Language)} style={c.select}>
                {LANGUAGES.map(l=><option key={l} value={l}>{l.charAt(0).toUpperCase()+l.slice(1)}</option>)}
              </select></div>
            <div><label style={c.label}>Genre</label>
              <select value={genre} onChange={e=>setGenre(e.target.value as Genre)} style={c.select}>
                {GENRES.map(g=><option key={g} value={g}>{g.charAt(0).toUpperCase()+g.slice(1)}</option>)}
              </select></div>
          </div>
          <label style={c.label}>Describe your song</label>
          <textarea value={lyricsPrompt} onChange={e=>setLyricsPrompt(e.target.value)} rows={3}
            placeholder="e.g. A love song about reunion after a long journey, hopeful and warm"
            style={{ ...c.input, resize:'vertical' as const, marginBottom:16 }} />
          <button onClick={generateLyrics} disabled={isGenLyrics||!lyricsPrompt.trim()}
            style={{ ...c.btnGold, opacity:!lyricsPrompt.trim()?0.5:1 }}>
            {isGenLyrics?'⏳ Writing lyrics...':'✍️ Generate Lyrics'}
          </button>
        </div>
        {lyricsResult && <div style={c.card}>
          <div style={c.sb}>
            <h3 style={{ ...c.h3, margin:0 }}>Generated Lyrics</h3>
            <button onClick={()=>navigator.clipboard.writeText(lyricsResult)} style={{ ...c.btnOutline, padding:'6px 14px', fontSize:12 }}>Copy</button>
          </div>
          <pre style={{ whiteSpace:'pre-wrap', lineHeight:1.8, color:'#ccc', fontFamily:'inherit', margin:'16px 0 0' }}>{lyricsResult}</pre>
        </div>}
      </div>
    )
  }

  function Library() {
    return (
      <div>
        <div style={c.sb}><h2 style={{ ...c.h2, margin:0 }}>Library ({tracks.length})</h2></div>
        {tracks.length===0 && <div style={{ ...c.card, textAlign:'center', color:'#555', padding:60 }}>No tracks yet — go to Create tab</div>}
        {tracks.map(track=>(
          <div key={track.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 16px', background: currentTrack?.id===track.id?'rgba(212,175,55,0.06)':'#13131A', border:`1px solid ${currentTrack?.id===track.id?'#D4AF37':'#2A2A3A'}`, borderRadius:10, marginBottom:10 }}>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:500, marginBottom:4 }}>{track.title}</div>
              <div style={{ display:'flex', gap:8 }}>
                <span style={{ fontSize:11, padding:'3px 8px', borderRadius:4, background:'#1a1a2e', color:'#D4AF37', border:'1px solid #2A2A3A' }}>{track.genre}</span>
                <span style={{ fontSize:11, padding:'3px 8px', borderRadius:4, background:`${statusColor(track.status)}20`, color:statusColor(track.status) }}>{track.status}</span>
              </div>
            </div>
            {track.audio_url && <audio controls src={track.audio_url} style={{ height:32 }} />}
            <button onClick={()=>{ setCurrentTrack(track); setTab('vocals') }} style={{ ...c.btnOutline, padding:'6px 12px', fontSize:12 }}>Vocals</button>
            <button onClick={()=>{ setCurrentTrack(track); setTab('export') }} style={{ ...c.btnGray, padding:'6px 12px', fontSize:12 }}>Export</button>
          </div>
        ))}
      </div>
    )
  }

  function Export() {
    return (
      <div style={{ maxWidth:600 }}>
        <h2 style={c.h2}>Export</h2>
        {!currentTrack && <div style={{ ...c.card, color:'#888', textAlign:'center' }}>Select a track from Library first</div>}
        {currentTrack && <>
          <div style={{ ...c.card, background:'rgba(212,175,55,0.08)', borderColor:'rgba(212,175,55,0.3)' }}>
            <div style={{ fontSize:13, color:'#D4AF37', marginBottom:4 }}>Exporting</div>
            <div style={{ fontWeight:600 }}>{currentTrack.title}</div>
          </div>
          <div style={c.card}>
            <div style={{ ...c.grid2, marginBottom:16 }}>
              <div><label style={c.label}>Format</label>
                <select value={exportFormat} onChange={e=>setExportFormat(e.target.value)} style={c.select}>
                  <option value="mp3">MP3</option><option value="wav">WAV</option>
                  <option value="flac">FLAC</option><option value="stems">Stems (ZIP)</option>
                </select></div>
              <div><label style={c.label}>Quality</label>
                <select value={exportQuality} onChange={e=>setExportQuality(e.target.value)} style={c.select}>
                  <option value="standard">Standard (MP3 320k)</option>
                  <option value="high">High (WAV 44.1kHz/24-bit)</option>
                  <option value="studio-master">Studio Master (WAV 48kHz/32-bit)</option>
                </select></div>
            </div>
            <label style={{ ...c.row, cursor:'pointer', marginBottom:20 }}>
              <input type="checkbox" checked={includeStems} onChange={e=>setIncludeStems(e.target.checked)} style={{ accentColor:'#D4AF37' }} />
              <span style={{ fontSize:14 }}>Include vocal stem files</span>
            </label>
            <button onClick={doExport} disabled={isExporting} style={{ ...c.btnGold, opacity:isExporting?0.6:1 }}>
              {isExporting?'⏳ Preparing...':'📦 Export Track'}
            </button>
            {exportMsg && <div style={{ marginTop:16, fontSize:14, color:exportMsg.startsWith('✅')?'#22c55e':'#f87171' }}>{exportMsg}</div>}
          </div>
        </>}
      </div>
    )
  }

  const views: Record<string,()=>React.ReactNode> = { create:Create, vocals:Vocals, albums:Albums, remix:Remix, lyrics:Lyrics, library:Library, export:Export }

  return (
    <div style={c.app}>
      <header style={c.header}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:32, height:32, borderRadius:'50%', background:'linear-gradient(135deg,#D4AF37,#F4CF57)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, color:'#000', fontSize:12 }}>S1</div>
          <span style={{ fontWeight:700, fontSize:15 }}>SagombaOne Studio</span>
        </div>
        <div style={c.row}>
          <span style={{ fontSize:13, color:'#D4AF37' }}>{credits} credits</span>
          {currentTrack && <span style={{ fontSize:13, color:'#888' }}>🎵 {currentTrack.title}</span>}
          <span style={{ fontSize:13, color:'#666', textTransform:'capitalize' as const }}>{profile?.subscription_tier??'free'}</span>
          <button onClick={async()=>{ await supabase.auth.signOut(); router.push('/login') }}
            style={{ ...c.btnGray, padding:'6px 14px', fontSize:13 }}>Sign out</button>
        </div>
      </header>
      <nav style={c.tabs}>
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{ padding:'12px 20px', cursor:'pointer', fontSize:14, fontWeight:500, color:tab===t.id?'#D4AF37':'#666', border:'none', background:'none', borderBottom:tab===t.id?'2px solid #D4AF37':'2px solid transparent' }}>
            {t.label}
          </button>
        ))}
      </nav>
      <main style={c.body}>{views[tab]?.()}</main>
    </div>
  )
}
