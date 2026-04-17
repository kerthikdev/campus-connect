import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { showToast } from '../../components/UI';

export default function AdminFacultyPulse() {
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [reminding, setReminding] = useState(null);

  useEffect(() => {
    api.get('/admin/faculty')
      .then(r => setFaculty(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = faculty.filter(f => {
    const matchFilter = filter === 'all' || f.status === filter;
    const matchSearch = f.name?.toLowerCase().includes(search.toLowerCase()) || f.dept?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const handleRemind = async (f) => {
    setReminding(f._id);
    try {
      await api.post('/admin/send-reminder', {
        recipientId: f._id,
        recipientName: f.name,
        type: 'performance',
      });
      showToast(`📬 Reminder sent to ${f.name}`);
    } catch {
      showToast(`❌ Failed to send reminder`);
    } finally {
      setReminding(null);
    }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>Loading...</div>;

  return (
    <div className="screen">
      {/* Stats */}
      <div className="stats-row" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
        {[
          { label: 'Total Faculty', value: faculty.length, icon: '👨‍🏫', bg: '#EEF2FF', color: '#2D5BFF' },
          { label: 'Active', value: faculty.filter(f => f.status === 'active').length, icon: '✅', bg: '#DCFCE7', color: '#22C55E' },
          { label: 'Warning', value: faculty.filter(f => f.status === 'warning').length, icon: '⚠️', bg: '#FEE2E2', color: '#DC2626' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ borderTop: `3px solid ${s.color}` }}>
            <div className="stat-card-icon" style={{ background: s.bg }}><span style={{ fontSize: 20 }}>{s.icon}</span></div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters + search */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center' }}>
        <div className="search-bar" style={{ flex: 1, marginBottom: 0 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search faculty..." />
        </div>
        <div className="tab-bar">
          {['all', 'active', 'warning'].map(f => (
            <div key={f} className={`tab-item${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </div>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="card-title">
          Faculty Directory <span className="badge badge-primary">{filtered.length}</span>
        </div>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👨‍🏫</div>
            <div className="empty-state-text">No faculty found</div>
            <div className="empty-state-sub">No faculty members registered yet</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Faculty Member</th>
                <th>Department</th>
                <th>Email</th>
                <th>Students</th>
                <th>Pending Reviews</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((f, i) => (
                <tr key={f._id || i}>
                  <td>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <div className="avatar avatar-sm" style={{ background: f.status === 'warning' ? 'var(--warning-light)' : 'var(--primary-light)', color: f.status === 'warning' ? 'var(--warning)' : 'var(--primary)' }}>
                        {f.avatar || f.name?.[0] || '?'}
                      </div>
                      <div style={{ fontWeight: 600 }}>{f.name}</div>
                    </div>
                  </td>
                  <td>{f.dept || f.department?.name || '—'}</td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{f.email || '—'}</td>
                  <td style={{ fontWeight: 600 }}>{f.students ?? '—'}</td>
                  <td style={{ fontWeight: 600 }}>{f.pendingGrading ?? '—'}</td>
                  <td>
                    <span className={`badge ${f.status === 'active' ? 'badge-success' : 'badge-warning'}`}>
                      {f.status === 'active' ? '✅ Active' : '⚠️ Warning'}
                    </span>
                  </td>
                  <td>
                    {f.status === 'warning' && (
                      <button
                        className="btn btn-sm"
                        style={{ background: 'var(--warning-light)', color: 'var(--warning)' }}
                        disabled={reminding === f._id}
                        onClick={() => handleRemind(f)}
                      >
                        {reminding === f._id ? '⏳...' : 'Send Reminder'}
                      </button>
                    )}
                    {f.status === 'active' && (
                      <button className="btn btn-secondary btn-sm" onClick={() => showToast(`Viewing ${f.name}'s profile`)}>
                        View Profile
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
