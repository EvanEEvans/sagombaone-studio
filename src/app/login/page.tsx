'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    setLoading(true); setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message); setLoading(false) }
    else router.push('/studio')
  }

  const handleGoogle = async () => {
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({ provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` } })
  }

  return (
    <div style={{ minHeight:'100vh', background:'#0A0A0F', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ width:'100%', maxWidth:400, padding:40 }}>
        <div style={{ textAlign:'center', marginBottom:40 }}>
          <div style={{ width:48, height:48, borderRadius:'50%', background:'linear-gradient(135deg,#D4AF37,#F4CF57)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, color:'#000', fontSize:18, margin:'0 auto 16px' }}>S1</div>
          <h1 style={{ fontSize:24, fontWeight:700, margin:'0 0 8px' }}>Welcome back</h1>
          <p style={{ color:'#888', margin:0 }}>Sign in to SagombaOne Studio</p>
        </div>
        <button onClick={handleGoogle} style={{ width:'100%', padding:'12px', background:'#13131A', border:'1px solid #2A2A3A', borderRadius:10, color:'#fff', cursor:'pointer', marginBottom:20, fontSize:15 }}>
          Continue with Google
        </button>
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
          <div style={{ flex:1, height:1, background:'#2A2A3A' }}/><span style={{ color:'#555', fontSize:13 }}>or</span><div style={{ flex:1, height:1, background:'#2A2A3A' }}/>
        </div>
        {error && <div style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:8, padding:'10px 14px', color:'#f87171', marginBottom:16, fontSize:14 }}>{error}</div>}
        <input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)}
          style={{ width:'100%', padding:'12px 16px', background:'#13131A', border:'1px solid #2A2A3A', borderRadius:10, color:'#fff', fontSize:15, marginBottom:12, boxSizing:'border-box' as const }} />
        <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)}
          onKeyDown={e=>e.key==='Enter'&&handleLogin()}
          style={{ width:'100%', padding:'12px 16px', background:'#13131A', border:'1px solid #2A2A3A', borderRadius:10, color:'#fff', fontSize:15, marginBottom:20, boxSizing:'border-box' as const }} />
        <button onClick={handleLogin} disabled={loading}
          style={{ width:'100%', padding:'13px', background:loading?'#555':'linear-gradient(135deg,#D4AF37,#F4CF57)', border:'none', borderRadius:10, color:'#000', fontWeight:700, fontSize:16, cursor:loading?'not-allowed':'pointer' }}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
        <p style={{ textAlign:'center', color:'#888', marginTop:24, fontSize:14 }}>
          No account? <Link href="/signup" style={{ color:'#D4AF37', textDecoration:'none' }}>Sign up free</Link>
        </p>
      </div>
    </div>
  )
}
