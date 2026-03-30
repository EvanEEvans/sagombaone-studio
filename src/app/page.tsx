import Link from 'next/link'
const GENRES = ['Afrobeat','Amapiano','Chimurenga','Sungura','Afro-Gospel','Highlife','Kwaito','Soukous']
const PLANS = [
  { name:'Creator', price:19, credits:50, popular:false, features:['50 tracks/month','Your voice as lead','3 AI backing layers','MP3 & WAV export','5 albums'] },
  { name:'Producer', price:49, credits:200, popular:true, features:['200 tracks/month','Your voice as lead','6 AI backing layers','Studio-master export','Unlimited albums','Stem export'] },
  { name:'Label', price:149, credits:1000, popular:false, features:['1000 tracks/month','Multi-artist voices','6 AI backing layers','Studio-master export','Unlimited albums','Priority generation'] },
]
export default function LandingPage() {
  return (
    <div style={{ background:'#0A0A0F', minHeight:'100vh', color:'#fff', fontFamily:'Inter,sans-serif' }}>
      <nav style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'20px 40px', borderBottom:'1px solid #2A2A3A' }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ width:36, height:36, borderRadius:'50%', background:'linear-gradient(135deg,#D4AF37,#F4CF57)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, color:'#000', fontSize:14 }}>S1</div>
          <span style={{ fontWeight:700, fontSize:18 }}>SagombaOne Studio</span>
        </div>
        <div style={{ display:'flex', gap:16 }}>
          <Link href="/login" style={{ color:'#D4AF37', textDecoration:'none', padding:'8px 20px' }}>Log in</Link>
          <Link href="/signup" style={{ background:'#D4AF37', color:'#000', textDecoration:'none', padding:'8px 20px', borderRadius:8, fontWeight:600 }}>Start free</Link>
        </div>
      </nav>
      <section style={{ textAlign:'center', padding:'100px 40px 60px' }}>
        <h1 style={{ fontSize:'clamp(36px,6vw,72px)', fontWeight:800, lineHeight:1.1, margin:'0 0 24px' }}>
          Your voice.<br/><span style={{ background:'linear-gradient(135deg,#D4AF37,#F4CF57)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>African sound.</span>
        </h1>
        <p style={{ fontSize:20, color:'#888', maxWidth:560, margin:'0 auto 40px', lineHeight:1.6 }}>Create professional Afrobeat, Amapiano, Chimurenga and more with your own voice as lead vocals.</p>
        <Link href="/signup" style={{ display:'inline-block', background:'linear-gradient(135deg,#D4AF37,#F4CF57)', color:'#000', padding:'16px 40px', borderRadius:12, fontWeight:700, fontSize:18, textDecoration:'none' }}>Start creating free →</Link>
      </section>
      <section style={{ padding:'40px', textAlign:'center' }}>
        <div style={{ display:'flex', flexWrap:'wrap', gap:10, justifyContent:'center' }}>
          {GENRES.map(g=><span key={g} style={{ background:'#13131A', border:'1px solid #2A2A3A', borderRadius:20, padding:'8px 18px', fontSize:14, color:'#aaa' }}>{g}</span>)}
        </div>
      </section>
      <section style={{ padding:'60px 40px', maxWidth:1000, margin:'0 auto' }}>
        <h2 style={{ textAlign:'center', fontSize:36, fontWeight:700, marginBottom:60 }}>Simple pricing</h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))', gap:24 }}>
          {PLANS.map(plan=>(
            <div key={plan.name} style={{ background:plan.popular?'rgba(212,175,55,0.08)':'#13131A', border:`1px solid ${plan.popular?'#D4AF37':'#2A2A3A'}`, borderRadius:16, padding:32, position:'relative' }}>
              {plan.popular && <div style={{ position:'absolute', top:-12, left:'50%', transform:'translateX(-50%)', background:'#D4AF37', color:'#000', borderRadius:10, padding:'4px 14px', fontSize:12, fontWeight:700 }}>Most Popular</div>}
              <div style={{ fontSize:20, fontWeight:700, marginBottom:8 }}>{plan.name}</div>
              <div style={{ fontSize:42, fontWeight:800, marginBottom:16 }}>${plan.price}<span style={{ fontSize:16, fontWeight:400, color:'#888' }}>/mo</span></div>
              <ul style={{ listStyle:'none', padding:0, margin:'0 0 28px' }}>
                {plan.features.map(f=><li key={f} style={{ color:'#ccc', marginBottom:10, display:'flex', gap:8, fontSize:14 }}><span style={{ color:'#D4AF37' }}>✓</span>{f}</li>)}
              </ul>
              <Link href="/signup" style={{ display:'block', textAlign:'center', textDecoration:'none', background:plan.popular?'linear-gradient(135deg,#D4AF37,#F4CF57)':'transparent', border:plan.popular?'none':'1px solid #D4AF37', color:plan.popular?'#000':'#D4AF37', padding:'12px', borderRadius:10, fontWeight:600 }}>Get started</Link>
            </div>
          ))}
        </div>
      </section>
      <footer style={{ textAlign:'center', padding:'40px', borderTop:'1px solid #2A2A3A', color:'#555', fontSize:14 }}>
        <p>© 2025 SagombaOne Records · Ascendant Group Holdings</p>
      </footer>
    </div>
  )
}
