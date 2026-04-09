import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Splash() {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      navigate(`/${user.role}`);
      return;
    }
    const t = setTimeout(() => navigate('/roles'), 2200);
    return () => clearTimeout(t);
  }, [user, navigate]);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0F0722 0%, #1A1B4B 40%, #0D1B6E 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Glow effects */}
      <div style={{
        position: 'absolute', width: 600, height: 600,
        background: 'radial-gradient(circle, rgba(45,91,255,0.25) 0%, transparent 70%)',
        top: -150, left: -150, pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', width: 400, height: 400,
        background: 'radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)',
        bottom: 0, right: 0, pointerEvents: 'none',
      }} />

      {/* Logo */}
      <div style={{
        textAlign: 'center',
        animation: 'fadeInUp 0.8s ease forwards',
      }}>
        <div style={{
          width: 88, height: 88, borderRadius: 24,
          background: 'linear-gradient(135deg, #2D5BFF, #4F75FF)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 24px',
          boxShadow: '0 16px 48px rgba(45,91,255,0.5)',
          animation: 'pulse 2s ease infinite',
        }}>
          <svg width="44" height="44" viewBox="0 0 36 36" fill="none">
            <path d="M8 26L18 8L28 26H8Z" fill="white" opacity="0.9"/>
            <circle cx="18" cy="30" r="5" fill="white"/>
          </svg>
        </div>
        <h1 style={{ fontSize: 42, fontWeight: 900, color: 'white', letterSpacing: '-0.03em', marginBottom: 10 }}>
          Campus Connect
        </h1>
        <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.6)' }}>
          All Your Academic Needs in One Place
        </p>

        {/* Loading dots */}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 48 }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              width: 8, height: 8, borderRadius: '50%',
              background: 'rgba(255,255,255,0.5)',
              animation: `bounce 1.2s ease ${i * 0.2}s infinite`,
            }} />
          ))}
        </div>
      </div>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { box-shadow: 0 16px 48px rgba(45,91,255,0.5); }
          50% { box-shadow: 0 16px 64px rgba(45,91,255,0.75); }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); opacity: 0.4; }
          50% { transform: translateY(-10px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
