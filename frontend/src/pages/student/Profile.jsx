import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { showToast } from '../../components/UI';
import api from '../../api/axios';

export default function StudentProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    api.get('/students/profile')
      .then(r => setProfileData(r.data))
      .catch(console.error);
  }, []);

  const info = [
    { label: 'Register Number', value: user?.rollNo || user?.registerNumber || '—', icon: '🎓' },
    { label: 'Email', value: user?.email || '—', icon: '📧' },
    { label: 'Department', value: user?.dept || user?.major || profileData?.student?.dept || 'Computer Science', icon: '🏛️' },
    { label: 'Year', value: user?.year || '—', icon: '📅' },
    { label: 'Semester', value: user?.semester ? `Semester ${user.semester}` : '—', icon: '📆' },
    { label: 'Campus', value: 'Main Campus', icon: '🏫' },
  ];

  const stats = [
    { label: 'Attendance', value: profileData?.overallAttendance != null ? `${profileData.overallAttendance}%` : '—', icon: '📊', bg: '#EEF2FF', color: '#2D5BFF' },
    { label: 'CGPA', value: user?.gpa ? Number(user.gpa).toFixed(1) : '—', icon: '🏆', bg: '#DCFCE7', color: '#16A34A' },
    { label: 'Assignments', value: profileData?.totalAssignments ?? '—', icon: '📝', bg: '#FEF3C7', color: '#F59E0B' },
    { label: 'Courses', value: profileData?.totalCourses ?? '—', icon: '📚', bg: '#EDE9FE', color: '#8B5CF6' },
  ];

  return (
    <div className="screen">
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20, alignItems: 'start' }}>
        {/* Profile card */}
        <div>
          <div className="card" style={{ textAlign: 'center', marginBottom: 16 }}>
            <div style={{
              width: 88, height: 88, borderRadius: '50%',
              background: 'linear-gradient(135deg, #2D5BFF, #4F75FF)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 32, fontWeight: 800, color: 'white',
              margin: '0 auto 16px',
              boxShadow: '0 8px 24px rgba(45,91,255,0.3)',
            }}>
              {user?.avatar || user?.name?.[0] || 'S'}
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 4 }}>{user?.name || '—'}</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>{user?.rollNo || user?.email || '—'}</div>
            <span className="badge badge-primary" style={{ padding: '5px 14px', fontSize: 12 }}>Student</span>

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

          <button
            className="btn btn-danger btn-full"
            onClick={() => { logout(); navigate('/'); }}
          >
            🚪 Logout
          </button>
        </div>

        {/* Info + navigation */}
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
                { icon: '📊', label: 'My Attendance', path: '/student/attendance', bg: '#EEF2FF' },
                { icon: '📝', label: 'Assignments', path: '/student/assignments', bg: '#FEF3C7' },
                { icon: '📢', label: 'Announcements', path: '/student/announcements', bg: '#EDE9FE' },
                { icon: '📚', label: 'Library', path: '/student/books', bg: '#DCFCE7' },
                { icon: '🏠', label: 'Dashboard', path: '/student', bg: '#FEE2E2' },
                { icon: '🔔', label: 'Notifications', path: '/student/announcements', bg: '#F3F4F6' },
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
