import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const { data: tracks } = await supabase.from('tracks').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5)
  const { data: albums } = await supabase.from('albums').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(4)

  return (
    <div style={{ minHeight:'100vh', background:'#0A0A0F', color:'#fff', fontFamily:'Inter, sans-serif' }}>
      <header style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'20px 40px', borderBottom:'1px solid #2A2A3A' }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ width:36, height:36, borderRadius:'50%', background:'linear-gradient(135deg,#D4AF37,#F4CF57)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, color:'#000', fontSize:14 }}>S1</div>
          <span style={{ fontWeight:700 }}>SagombaOne Studio</span>
        </div>
        <Link href="/studio" style={{ background:'linear-gradient(135deg,#D4AF37,#F4CF57)', color:'#000', textDecoration:'none', padding:'8px 20px', borderRadius:8, fontWeight:600, fontSize:14 }}>Open Studio</Link>
      </header>
      <main style={{ maxWidth:1100, margin:'0 auto', padding:'40px' }}>
        <h1 style={{ fontSize:28, fontWeight:700, marginBottom:8 }}>Welcome back{profile?.display_name ? `, ${profile.display_name}` : ''}</h1>
        <p style={{ color:'#888', marginBottom:40 }}>{profile?.subscription_tier?.toUpperCase() ?? 'FREE'} plan · {profile?.credits_remaining ?? 0} credits remaining</p>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:40 }}>
          {[{ label:'Tracks', value: tracks?.length ?? 0 },{ label:'Albums', value: albums?.length ?? 0 },{ label:'Credits', value: profile?.credits_remaining ?? 0 },{ label:'Plan', value: profile?.subscription_tier ?? 'free' }].map(s => (
            <div key={s.label} style={{ background:'#13131A', border:'1px solid #2A2A3A', borderRadius:12, padding:24 }}>
              <div style={{ color:'#888', fontSize:13, marginBottom:8 }}>{s.label}</div>
              <div style={{ fontSize:28, fontWeight:700, textTransform:'capitalize' }}>{s.value}</div>
            </div>
          ))}
        </div>
        <h2 style={{ fontSize:20, fontWeight:600, marginBottom:20 }}>Recent Tracks</h2>
        {tracks && tracks.length > 0 ? tracks.map(track => (
          <div key={track.id} style={{ background:'#13131A', border:'1px solid #2A2A3A', borderRadius:10, padding:'14px 20px', display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
            <div>
              <div style={{ fontWeight:500, marginBottom:4 }}>{track.title}</div>
              <div style={{ color:'#666', fontSize:13, textTransform:'capitalize' }}>{track.genre} · {track.status}</div>
            </div>
            {track.audio_url && <audio controls src={track.audio_url} style={{ height:32 }} />}
          </div>
        )) : (
          <div style={{ background:'#13131A', border:'1px solid #2A2A3A', borderRadius:10, padding:40, textAlign:'center', color:'#555' }}>
            No tracks yet · <Link href="/studio" style={{ color:'#D4AF37', textDecoration:'none' }}>Create your first track</Link>
          </div>
        )}
      </main>
    </div>
  )
}
