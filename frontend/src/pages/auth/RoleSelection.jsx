import { useNavigate } from 'react-router-dom';

const ROLES = [
  {
    role: 'student',
    icon: '🎓',
    title: 'Student',
    desc: 'View schedules, attendance and study materials.',
    gradient: 'linear-gradient(135deg, #2D5BFF, #4F75FF)',
    bg: '#EEF2FF',
    badge: 'View Access',
    badgeColor: '#2D5BFF',
  },
  {
    role: 'faculty',
    icon: '👨‍🏫',
    title: 'Faculty',
    desc: 'Manage assignments, attendance and content.',
    gradient: 'linear-gradient(135deg, #16A34A, #22C55E)',
    bg: '#DCFCE7',
    badge: 'Manage Access',
    badgeColor: '#16A34A',
  },
  {
    role: 'admin',
    icon: '🛡️',
    title: 'Admin',
    desc: 'Monitor departments, reports and settings.',
    gradient: 'linear-gradient(135deg, #6D28D9, #8B5CF6)',
    bg: '#EDE9FE',
    badge: 'Admin Access',
    badgeColor: '#6D28D9',
  },
];

export default function RoleSelection() {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0F0722 0%, #1A1B4B 40%, #0D1B6E 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    }}>
      <div style={{ maxWidth: 560, width: '100%' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 18,
            background: 'linear-gradient(135deg, #2D5BFF, #4F75FF)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px',
            boxShadow: '0 12px 32px rgba(45,91,255,0.4)',
          }}>
            <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
              <path d="M8 26L18 8L28 26H8Z" fill="white" opacity="0.9"/>
              <circle cx="18" cy="30" r="4" fill="white"/>
            </svg>
          </div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: 'white', letterSpacing: '-0.02em', marginBottom: 8 }}>
            Campus Connect
          </h1>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.6)' }}>Choose your role to continue</p>
        </div>

        {/* Role cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {ROLES.map((r) => (
            <div
              key={r.role}
              onClick={() => navigate(`/login?role=${r.role}`)}
              style={{
                background: 'rgba(255,255,255,0.06)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 18,
                padding: '20px 24px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div style={{
                width: 56, height: 56, borderRadius: 16,
                background: r.gradient,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 26, flexShrink: 0,
                boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
              }}>
                {r.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 18, fontWeight: 700, color: 'white', marginBottom: 4 }}>{r.title}</div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', lineHeight: 1.4 }}>{r.desc}</div>
              </div>
              <span style={{
                fontSize: 11, fontWeight: 700, padding: '5px 12px',
                borderRadius: 20, background: r.bg, color: r.badgeColor, flexShrink: 0,
              }}>
                {r.badge}
              </span>
            </div>
          ))}
        </div>

        <p style={{ textAlign: 'center', fontSize: 12, color: 'rgba(255,255,255,0.35)', marginTop: 32 }}>
          Powered by Campus Connect v2.0
        </p>
      </div>
    </div>
  );
}
