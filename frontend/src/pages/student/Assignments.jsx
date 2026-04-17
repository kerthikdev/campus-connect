import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { showToast } from '../../components/UI';

export default function StudentAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('pending');
  const [submitting, setSubmitting] = useState(null);
  const [viewModal, setViewModal] = useState(null);

  const load = () => {
    api.get('/students/assignments')
      .then(r => setAssignments(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const pending = assignments.filter(a => a.status === 'pending' || a.status === 'overdue');
  const submitted = assignments.filter(a => a.status === 'submitted');

  const handleSubmit = async (a) => {
    setSubmitting(a._id);
    try {
      await api.post(`/students/assignments/${a._id}/submit`);
      showToast(`✅ "${a.title}" submitted successfully!`);
      load(); // refresh list
    } catch (err) {
      const msg = err.response?.data?.message || 'Submission failed';
      showToast(`❌ ${msg}`);
    } finally {
      setSubmitting(null);
    }
  };

  const getPriorityColor = p => ({ urgent: 'badge-warning', high: 'badge-warning', medium: 'badge-amber', low: 'badge-success' }[p] || 'badge-primary');

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400, color: 'var(--text-muted)' }}>Loading assignments...</div>;

  const displayed = tab === 'pending' ? pending : submitted;

  return (
    <div className="screen">
      {/* Summary stats */}
      <div className="stats-row">
        {[
          { icon: '📝', label: 'Total Assignments', value: assignments.length, bg: '#EEF2FF', color: '#2D5BFF' },
          { icon: '⏳', label: 'Pending', value: pending.length, bg: '#FEF3C7', color: '#F59E0B' },
          { icon: '✅', label: 'Submitted', value: submitted.length, bg: '#DCFCE7', color: '#22C55E' },
          { icon: '🏆', label: 'Completion Rate', value: `${assignments.length ? Math.round(submitted.length / assignments.length * 100) : 0}%`, bg: '#EDE9FE', color: '#8B5CF6' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ borderTop: `3px solid ${s.color}` }}>
            <div className="stat-card-icon" style={{ background: s.bg }}>
              <span style={{ fontSize: 20 }}>{s.icon}</span>
            </div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        {/* Tabs */}
        <div className="tab-bar" style={{ marginBottom: 20 }}>
          {[{ id: 'pending', label: `Pending (${pending.length})` }, { id: 'submitted', label: `Submitted (${submitted.length})` }].map(t => (
            <div key={t.id} className={`tab-item${tab === t.id ? ' active' : ''}`} onClick={() => setTab(t.id)}>{t.label}</div>
          ))}
        </div>

        {displayed.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">{tab === 'pending' ? '🎉' : '📭'}</div>
            <div className="empty-state-text">{tab === 'pending' ? 'All caught up!' : 'Nothing here'}</div>
            <div className="empty-state-sub">{tab === 'pending' ? 'No pending assignments' : 'No submissions yet'}</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Subject</th>
                <th>Due Date</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {displayed.map((a, i) => (
                <tr key={a._id || i}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{a.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{a.description?.slice(0, 50)}{a.description?.length > 50 ? '...' : ''}</div>
                  </td>
                  <td>{a.subject || a.subjectCode || 'General'}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{a.deadline || 'TBD'}</div>
                    {a.daysLeft != null && a.status !== 'submitted' && (
                      <div style={{ fontSize: 11, color: a.daysLeft <= 2 ? 'var(--warning)' : 'var(--text-muted)' }}>
                        {a.daysLeft === 0 ? 'Due today!' : `${a.daysLeft}d left`}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${getPriorityColor(a.priority)}`}>{a.priority || 'medium'}</span>
                  </td>
                  <td>
                    <span className={`badge ${a.status === 'submitted' ? 'badge-success' : a.status === 'overdue' ? 'badge-warning' : 'badge-amber'}`}>
                      {a.status === 'submitted' ? '✅ Submitted' : a.status === 'overdue' ? '🔴 Overdue' : '⏳ Pending'}
                    </span>
                  </td>
                  <td>
                    {a.status !== 'submitted' && (
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={submitting === a._id}
                        onClick={() => handleSubmit(a)}
                      >
                        {submitting === a._id ? '⏳...' : 'Submit'}
                      </button>
                    )}
                    {a.status === 'submitted' && (
                      <button className="btn btn-secondary btn-sm" onClick={() => setViewModal(a)}>
                        View
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* View Submission Modal */}
      {viewModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }} onClick={() => setViewModal(null)}>
          <div style={{ background: 'var(--card-bg)', borderRadius: 20, padding: 32, maxWidth: 480, width: '90%' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' }}>Submission Details</h2>
              <button onClick={() => setViewModal(null)}
                style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontSize: 16 }}>✕</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Assignment</div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{viewModal.title}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Subject</div>
                <div style={{ fontWeight: 600 }}>{viewModal.subject}</div>
              </div>
              {viewModal.description && (
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Description</div>
                  <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{viewModal.description}</div>
                </div>
              )}
              <div style={{ background: '#DCFCE7', borderRadius: 10, padding: '12px 16px', display: 'flex', gap: 10, alignItems: 'center' }}>
                <span style={{ fontSize: 24 }}>✅</span>
                <div>
                  <div style={{ fontWeight: 700, color: '#15803D' }}>Submitted Successfully</div>
                  <div style={{ fontSize: 12, color: '#166534' }}>Your submission has been recorded</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
