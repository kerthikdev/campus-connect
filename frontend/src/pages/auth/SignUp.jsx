import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ROLE_INFO = {
  student: { label: 'Student', icon: '🎓', grad: 'linear-gradient(135deg,#2D5BFF,#4F75FF)', color: '#2D5BFF' },
  faculty: { label: 'Faculty', icon: '👨‍🏫', grad: 'linear-gradient(135deg,#16A34A,#22C55E)', color: '#16A34A' },
  admin:   { label: 'Admin',   icon: '🛡️', grad: 'linear-gradient(135deg,#6D28D9,#8B5CF6)', color: '#6D28D9' },
};

export default function SignUp() {
  const [params] = useSearchParams();
  const role = params.get('role') || 'student';
  const info = ROLE_INFO[role];
  const [form, setForm] = useState({ name:'', email:'', password:'', registerNumber:'', agreeTerms: false });
  const [error, setError] = useState('');
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.agreeTerms) { setError('Please agree to the Terms of Service'); return; }
    setError('');
    const res = await register({ ...form, role });
    if (res.success) navigate(`/login?role=${role}`);
    else setError(res.message);
  };

  return (
    <div style={{ minHeight:'100vh', display:'grid', gridTemplateColumns:'1fr 1fr' }}>
      {/* Left branding */}
      <div style={{
        background: info.grad,
        display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
        padding:48, position:'relative', overflow:'hidden',
      }}>
        <div style={{ position:'absolute', width:400, height:400, borderRadius:'50%', background:'rgba(255,255,255,0.06)', top:-100, right:-100 }} />
        <div style={{ textAlign:'center', position:'relative', zIndex:1 }}>
          <div style={{ fontSize:72, marginBottom:24, filter:'drop-shadow(0 8px 24px rgba(0,0,0,0.2))' }}>{info.icon}</div>
          <h1 style={{ fontSize:36, fontWeight:900, color:'white', letterSpacing:'-0.03em', marginBottom:12 }}>Create Account</h1>
          <p style={{ fontSize:16, color:'rgba(255,255,255,0.75)', lineHeight:1.6 }}>
            Sign up for a {info.label.toLowerCase()} account<br/>to get started with Campus Connect
          </p>
        </div>
      </div>

      {/* Right form */}
      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'48px 64px', background:'#F5F7FF', overflowY:'auto' }}>
        <button
          onClick={() => navigate('/roles')}
          style={{ position:'fixed', top:24, right:24, display:'flex', alignItems:'center', gap:6, background:'white', border:'1px solid #E8ECFD', borderRadius:28, padding:'8px 16px', font:'600 13px Inter,sans-serif', color:'var(--text-secondary)', cursor:'pointer', zIndex:10 }}
        >
          ← Back to roles
        </button>

        <div style={{ width:'100%', maxWidth:400 }}>
          <div style={{ marginBottom:36 }}>
            <h2 style={{ fontSize:28, fontWeight:800, color:'#1A1B2E', letterSpacing:'-0.02em' }}>Create Account</h2>
            <p style={{ fontSize:14, color:'#6B7280', marginTop:6 }}>Fill in the details to create your {info.label} account</p>
          </div>

          {error && (
            <div style={{ background:'#FEE2E2', color:'#DC2626', borderRadius:10, padding:'12px 16px', marginBottom:20, fontSize:13 }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {[
              { key:'name', label:'Full Name', type:'text', placeholder:'Enter your full name' },
              { key:'email', label:'Email Address', type:'email', placeholder:'your@campus.edu' },
              { key:'registerNumber', label:'Register Number', type:'text', placeholder:'CS2024001' },
              { key:'password', label:'Password', type:'password', placeholder:'Create a strong password' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom:16 }}>
                <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#374151', marginBottom:8 }}>{f.label}</label>
                <input
                  type={f.type} placeholder={f.placeholder}
                  value={form[f.key]}
                  onChange={e => setForm({...form, [f.key]:e.target.value})}
                  required
                  style={{
                    width:'100%', padding:'12px 16px',
                    border:'1.5px solid #E8ECFD', borderRadius:12,
                    fontSize:14, fontFamily:'Inter,sans-serif',
                    color:'#1A1B2E', background:'white', outline:'none',
                  }}
                  onFocus={e => e.target.style.borderColor = info.color}
                  onBlur={e => e.target.style.borderColor = '#E8ECFD'}
                />
              </div>
            ))}

            <div style={{ display:'flex', gap:10, alignItems:'center', marginBottom:24 }}>
              <input
                type="checkbox" id="agree"
                checked={form.agreeTerms}
                onChange={e => setForm({...form, agreeTerms:e.target.checked})}
                style={{ width:16, height:16, cursor:'pointer' }}
              />
              <label htmlFor="agree" style={{ fontSize:13, color:'#6B7280', cursor:'pointer' }}>
                I agree to the <span style={{ color:info.color, fontWeight:600 }}>Terms</span> and{' '}
                <span style={{ color:info.color, fontWeight:600 }}>Privacy Policy</span>
              </label>
            </div>

            <button
              type="submit" disabled={loading}
              style={{
                width:'100%', padding:'14px 0',
                background: loading ? '#9CA3AF' : info.grad,
                color:'white', border:'none', borderRadius:12,
                fontSize:15, fontWeight:700, fontFamily:'Inter,sans-serif',
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow:'0 4px 16px rgba(45,91,255,0.3)',
              }}
            >
              {loading ? '⏳ Creating account...' : 'Sign Up'}
            </button>
          </form>

          <p style={{ textAlign:'center', marginTop:20, fontSize:13, color:'#6B7280' }}>
            Already have an account?{' '}
            <Link to={`/login?role=${role}`} style={{ color:info.color, fontWeight:600, textDecoration:'none' }}>Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
