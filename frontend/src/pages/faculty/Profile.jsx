import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export default function FacultyProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    api.get('/faculty/profile')
      .then(r => setProfileData(r.data))
      .catch(console.error);
  }, []);

  const info = [
    { label: 'Faculty ID', value: user?.rollNo || user?.registerNumber || '—', icon: '🎓' },
    { label: 'Email', value: user?.email || '—', icon: '📧' },
    { label: 'Department', value: user?.dept || profileData?.faculty?.dept || 'Computer Science', icon: '🏛️' },
    { label: 'Designation', value: user?.designation || profileData?.faculty?.designation || 'Faculty', icon: '👨‍🏫' },
    { label: 'Courses', value: profileData?.totalCourses != null ? `${profileData.totalCourses} Courses` : '—', icon: '📚' },
    { label: 'Campus', value: 'Main Campus', icon: '🏫' },
  ];

  const stats = [
    { label: 'Total Students', value: profileData?.totalStudents ?? '—', icon: '👩‍🎓', bg: '#EEF2FF', color: '#2D5BFF' },
    { label: 'Assignments', value: profileData?.totalAssignments ?? '—', icon: '📝', bg: '#FEF3C7', color: '#F59E0B' },
    { label: 'Materials', value: profileData?.materials ?? '—', icon: '📁', bg: '#DCFCE7', color: '#22C55E' },
    { label: 'Pending Review', value: profileData?.pendingGrading ?? '—', icon: '⏳', bg: '#EDE9FE', color: '#8B5CF6' },
  ];

  return (
    <div className="screen">
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20, alignItems: 'start' }}>
        {/* Profile card */}
        <div>
          <div className="card" style={{ textAlign: 'center', marginBottom: 16 }}>
            <div style={{
              width: 88, height: 88, borderRadius: '50%',
              background: 'linear-gradient(135deg, #16A34A, #22C55E)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 32, fontWeight: 800, color: 'white',
              margin: '0 auto 16px',
              boxShadow: '0 8px 24px rgba(22,163,74,0.3)',
            }}>
              {user?.avatar || user?.name?.[0] || 'F'}
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 4 }}>{user?.name || '—'}</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>{user?.dept || profileData?.faculty?.dept || '—'}</div>
            <span className="badge badge-success" style={{ padding: '5px 14px', fontSize: 12 }}>{user?.designation || 'Faculty'}</span>

            <div className="divider" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {stats.map(s => (
                <div key={s.label} style={{ background: s.bg, borderRadius: 10, padding: '12px 8px', textAlign: 'center' }}>
                  <div style={{ fontSize: 18, marginBottom: 4 }}>{s.icon}</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          <button className="btn btn-danger btn-full" onClick={() => { logout(); navigate('/'); }}>
            🚪 Logout
          </button>
        </div>

        {/* Info */}
        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-title">Academic Information</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
              {info.map(item => (
                <div key={item.label} style={{ padding: '14px 0', borderBottom: '1px solid var(--border-light)', paddingRight: 20 }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <span style={{ fontSize: 20 }}>{item.icon}</span>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>{item.label}</div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{item.value}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-title">Quick Navigation</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
              {[
                { icon: '📋', label: 'Mark Attendance', path: '/faculty/attendance', bg: '#DCFCE7' },
                { icon: '📝', label: 'Assignments', path: '/faculty/assignments', bg: '#EEF2FF' },
                { icon: '📁', label: 'Materials', path: '/faculty/materials', bg: '#FEF3C7' },
                { icon: '🏠', label: 'Dashboard', path: '/faculty', bg: '#EDE9FE' },
                { icon: '📊', label: 'Reports', path: '/faculty', bg: '#FEE2E2' },
                { icon: '⚙️', label: 'Settings', path: '/faculty', bg: '#F3F4F6' },
              ].map(item => (
                <div
                  key={item.label}
                  onClick={() => navigate(item.path)}
                  style={{
                    background: item.bg, borderRadius: 12, padding: '14px 10px',
                    textAlign: 'center', cursor: 'pointer', transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  <div style={{ fontSize: 24, marginBottom: 6 }}>{item.icon}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
