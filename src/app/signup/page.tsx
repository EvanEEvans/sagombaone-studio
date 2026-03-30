'use client'
import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const handleSignup = async () => {
    setLoading(true); setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({ email, password,
      options: { data: { display_name: name } } })
    if (error) { setError(error.message); setLoading(false) }
    else setDone(true)
  }

  const handleGoogle = async () => {
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({ provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` } })
  }

  if (done) return (
    <div style={{ minHeight:'100vh', background:'#0A0A0F', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ textAlign:'center', maxWidth:400, padding:40 }}>
        <div style={{ fontSize:48, marginBottom:20 }}>🎵</div>
        <h2 style={{ fontSize:24, fontWeight:700, marginBottom:12 }}>Check your email</h2>
        <p style={{ color:'#888', lineHeight:1.6 }}>Confirmation link sent to <strong style={{ color:'#fff' }}>{email}</strong></p>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight:'100vh', background:'#0A0A0F', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ width:'100%', maxWidth:400, padding:40 }}>
        <div style={{ textAlign:'center', marginBottom:40 }}>
          <div style={{ width:48, height:48, borderRadius:'50%', background:'linear-gradient(135deg,#D4AF37,#F4CF57)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, color:'#000', fontSize:18, margin:'0 auto 16px' }}>S1</div>
          <h1 style={{ fontSize:24, fontWeight:700, margin:'0 0 8px' }}>Create your account</h1>
          <p style={{ color:'#888', margin:0 }}>Start making music today — free</p>
        </div>
        <button onClick={handleGoogle} style={{ width:'100%', padding:'12px', background:'#13131A', border:'1px solid #2A2A3A', borderRadius:10, color:'#fff', cursor:'pointer', marginBottom:20, fontSize:15 }}>
          Continue with Google
        </button>
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
          <div style={{ flex:1, height:1, background:'#2A2A3A' }}/><span style={{ color:'#555', fontSize:13 }}>or</span><div style={{ flex:1, height:1, background:'#2A2A3A' }}/>
        </div>
        {error && <div style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:8, padding:'10px 14px', color:'#f87171', marginBottom:16, fontSize:14 }}>{error}</div>}
        <input placeholder="Display name" value={name} onChange={e=>setName(e.target.value)}
          style={{ width:'100%', padding:'12px 16px', background:'#13131A', border:'1px solid #2A2A3A', borderRadius:10, color:'#fff', fontSize:15, marginBottom:12, boxSizing:'border-box' as const }} />
        <input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)}
          style={{ width:'100%', padding:'12px 16px', background:'#13131A', border:'1px solid #2A2A3A', borderRadius:10, color:'#fff', fontSize:15, marginBottom:12, boxSizing:'border-box' as const }} />
        <input type="password" placeholder="Password (min 8 characters)" value={password} onChange={e=>setPassword(e.target.value)}
          onKeyDown={e=>e.key==='Enter'&&handleSignup()}
          style={{ width:'100%', padding:'12px 16px', background:'#13131A', border:'1px solid #2A2A3A', borderRadius:10, color:'#fff', fontSize:15, marginBottom:20, boxSizing:'border-box' as const }} />
        <button onClick={handleSignup} disabled={loading}
          style={{ width:'100%', padding:'13px', background:loading?'#555':'linear-gradient(135deg,#D4AF37,#F4CF57)', border:'none', borderRadius:10, color:'#000', fontWeight:700, fontSize:16, cursor:loading?'not-allowed':'pointer' }}>
          {loading ? 'Creating account...' : 'Create account'}
        </button>
        <p style={{ textAlign:'center', color:'#888', marginTop:24, fontSize:14 }}>
          Already have an account? <Link href="/login" style={{ color:'#D4AF37', textDecoration:'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
