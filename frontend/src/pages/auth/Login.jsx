import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const DEFAULTS = {
  student: { email: 'student@campus.edu', password: 'student123' },
  faculty: { email: 'faculty@campus.edu', password: 'faculty123' },
  admin:   { email: 'admin@campus.edu',   password: 'admin123' },
};

const ROLE_INFO = {
  student: { label: 'Student',       icon: '🎓', grad: 'linear-gradient(135deg,#2D5BFF,#4F75FF)', color: '#2D5BFF' },
  faculty: { label: 'Faculty',       icon: '👨‍🏫', grad: 'linear-gradient(135deg,#16A34A,#22C55E)', color: '#16A34A' },
  admin:   { label: 'Administrator', icon: '🛡️', grad: 'linear-gradient(135deg,#6D28D9,#8B5CF6)', color: '#6D28D9' },
};

export default function Login() {
  const [params] = useSearchParams();
  const role = params.get('role') || 'student';
  const info = ROLE_INFO[role];
  const def = DEFAULTS[role];
  const [email, setEmail] = useState(def.email);
  const [password, setPassword] = useState(def.password);
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const res = await login(email, password);
    if (res.success) {
      const dest = { student: '/student', faculty: '/faculty', admin: '/admin' }[res.user.role] || '/';
      navigate(dest);
    } else {
      setError(res.message);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
    }}>
      {/* Left — branding panel */}
      <div style={{
        background: info.grad,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 48,
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative circles */}
        <div style={{ position:'absolute', width:400, height:400, borderRadius:'50%', background:'rgba(255,255,255,0.06)', top:-100, right:-100, pointerEvents:'none' }} />
        <div style={{ position:'absolute', width:200, height:200, borderRadius:'50%', background:'rgba(255,255,255,0.05)', bottom:-50, left:-50, pointerEvents:'none' }} />

        <div style={{ textAlign:'center', position:'relative', zIndex:1 }}>
          <div style={{
            fontSize: 72, marginBottom: 24,
            filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.2))',
          }}>
            {info.icon}
          </div>
          <h1 style={{ fontSize: 36, fontWeight: 900, color: 'white', letterSpacing: '-0.03em', marginBottom: 12 }}>
            Campus Connect
          </h1>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.75)', marginBottom: 40, lineHeight: 1.6 }}>
            All your academic needs<br/>in one powerful platform
          </p>

          {/* Feature pills */}
          {['Real-time attendance tracking', 'Assignment management', 'Digital library access'].map(f => (
            <div key={f} style={{
              background: 'rgba(255,255,255,0.15)',
              borderRadius: 28,
              padding: '8px 18px',
              fontSize: 13,
              color: 'rgba(255,255,255,0.9)',
              marginBottom: 10,
              backdropFilter: 'blur(10px)',
            }}>
              ✓ {f}
            </div>
          ))}
        </div>
      </div>

      {/* Right — form panel */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 64px',
        background: '#F5F7FF',
      }}>
        {/* Back button */}
        <div style={{ position:'absolute', top:24, right:24 }}>
          <button
            onClick={() => navigate('/roles')}
            style={{
              display:'flex', alignItems:'center', gap:6,
              background:'white', border:'1px solid #E8ECFD',
              borderRadius:28, padding:'8px 16px',
              font:'600 13px Inter,sans-serif',
              color:'var(--text-secondary)', cursor:'pointer',
            }}
          >
            ← Back to roles
          </button>
        </div>

        <div style={{ width: '100%', maxWidth: 400 }}>
          {/* Heading */}
          <div style={{ marginBottom: 36 }}>
            <div style={{
              width: 52, height: 52, borderRadius: 14,
              background: info.grad,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 24, marginBottom: 16,
              boxShadow: '0 8px 24px rgba(45,91,255,0.25)',
            }}>
              {info.icon}
            </div>
            <h2 style={{ fontSize: 28, fontWeight: 800, color: '#1A1B2E', letterSpacing:'-0.02em' }}>
              Welcome Back
            </h2>
            <p style={{ fontSize: 14, color: '#6B7280', marginTop: 6 }}>
              Log in to your {info.label.toLowerCase()} account to continue
            </p>
          </div>

          {error && (
            <div style={{
              background: '#FEE2E2', color: '#DC2626',
              borderRadius: 10, padding: '12px 16px',
              marginBottom: 20, fontSize: 13, fontWeight: 500,
            }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#374151', marginBottom:8 }}>
                Email Address
              </label>
              <input
                type="email" value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@campus.edu" required
                style={{
                  width:'100%', padding:'12px 16px',
                  border:'1.5px solid #E8ECFD', borderRadius:12,
                  fontSize:14, fontFamily:'Inter,sans-serif',
                  color:'#1A1B2E', background:'white', outline:'none',
                  transition:'border-color 0.15s',
                }}
                onFocus={e => e.target.style.borderColor = info.color}
                onBlur={e => e.target.style.borderColor = '#E8ECFD'}
              />
            </div>
            <div style={{ marginBottom: 24 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                <label style={{ fontSize:13, fontWeight:600, color:'#374151' }}>Password</label>
                <span style={{ fontSize:12, color:info.color, cursor:'pointer', fontWeight:600 }}>Forgot Password?</span>
              </div>
              <div style={{ position:'relative' }}>
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                  style={{
                    width:'100%', padding:'12px 44px 12px 16px',
                    border:'1.5px solid #E8ECFD', borderRadius:12,
                    fontSize:14, fontFamily:'Inter,sans-serif',
                    color:'#1A1B2E', background:'white', outline:'none',
                  }}
                  onFocus={e => e.target.style.borderColor = info.color}
                  onBlur={e => e.target.style.borderColor = '#E8ECFD'}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  style={{ position:'absolute', right:14, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', fontSize:16 }}
                >
                  {showPwd ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button
              id="login-btn"
              type="submit"
              disabled={loading}
              style={{
                width:'100%', padding:'14px 0',
                background: loading ? '#9CA3AF' : info.grad,
                color:'white', border:'none', borderRadius:12,
                fontSize:15, fontWeight:700, fontFamily:'Inter,sans-serif',
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 16px rgba(45,91,255,0.3)',
                transition:'all 0.2s',
              }}
            >
              {loading ? '⏳ Signing in...' : `Log In as ${info.label}`}
            </button>
          </form>

          <p style={{ textAlign:'center', marginTop:20, fontSize:13, color:'#6B7280' }}>
            Don't have an account?{' '}
            <Link to={`/signup?role=${role}`} style={{ color:info.color, fontWeight:600, textDecoration:'none' }}>
              Sign Up
            </Link>
          </p>

          {/* Demo credentials box */}
          <div style={{
            marginTop: 32, padding: '16px 20px',
            background: 'white', borderRadius: 12,
            border: '1px solid #E8ECFD', fontSize: 13,
          }}>
            <div style={{ fontWeight:700, color:'#6B7280', marginBottom:10, fontSize:11, textTransform:'uppercase', letterSpacing:'0.06em' }}>
              🔑 Demo Credentials
            </div>
            <div style={{ color:'#6B7280', marginBottom:4 }}>📧 {def.email}</div>
            <div style={{ color:'#6B7280' }}>🔒 {def.password}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
