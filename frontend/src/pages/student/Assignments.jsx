import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { showToast } from '../../components/UI';

export default function StudentAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('pending');

  useEffect(() => {
    api.get('/students/assignments')
      .then(r => setAssignments(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const pending = assignments.filter(a => !a.submitted);
  const submitted = assignments.filter(a => a.submitted);

  const getPriorityColor = p => ({ high:'badge-warning', medium:'badge-amber', low:'badge-success' }[p] || 'badge-primary');

  if (loading) return <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:400, color:'var(--text-muted)' }}>Loading assignments...</div>;

  const displayed = tab === 'pending' ? pending : submitted;

  return (
    <div className="screen">
      {/* Summary stats */}
      <div className="stats-row">
        {[
          { icon:'📝', label:'Total Assignments', value:assignments.length, bg:'#EEF2FF', color:'#2D5BFF' },
          { icon:'⏳', label:'Pending', value:pending.length, bg:'#FEF3C7', color:'#F59E0B' },
          { icon:'✅', label:'Submitted', value:submitted.length, bg:'#DCFCE7', color:'#22C55E' },
          { icon:'🏆', label:'Completion Rate', value:`${assignments.length ? Math.round(submitted.length/assignments.length*100) : 0}%`, bg:'#EDE9FE', color:'#8B5CF6' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ borderTop:`3px solid ${s.color}` }}>
            <div className="stat-card-icon" style={{ background:s.bg }}>
              <span style={{ fontSize:20 }}>{s.icon}</span>
            </div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        {/* Tabs */}
        <div className="tab-bar" style={{ marginBottom:20 }}>
          {[{id:'pending',label:  `Pending (${pending.length})`},{id:'submitted',label:`Submitted (${submitted.length})`}].map(t => (
            <div key={t.id} className={`tab-item${tab===t.id?' active':''}`} onClick={() => setTab(t.id)}>{t.label}</div>
          ))}
        </div>

        {displayed.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">{tab==='pending' ? '🎉' : '📭'}</div>
            <div className="empty-state-text">{tab==='pending' ? 'All caught up!' : 'Nothing here'}</div>
            <div className="empty-state-sub">{tab==='pending' ? 'No pending assignments' : 'No submissions yet'}</div>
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
                    <div style={{ fontWeight:600 }}>{a.title}</div>
                    <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:2 }}>{a.description?.slice(0,50)}...</div>
                  </td>
                  <td>{a.course?.name || a.subject || 'General'}</td>
                  <td>
                    <div style={{ fontWeight:600 }}>
                      {a.dueDate ? new Date(a.dueDate).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }) : 'TBD'}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${getPriorityColor(a.priority)}`}>{a.priority || 'normal'}</span>
                  </td>
                  <td>
                    <span className={`badge ${a.submitted ? 'badge-success' : 'badge-amber'}`}>
                      {a.submitted ? '✅ Submitted' : '⏳ Pending'}
                    </span>
                  </td>
                  <td>
                    {!a.submitted && (
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => showToast(`Submission for "${a.title}" opened`)}
                      >
                        Submit
                      </button>
                    )}
                    {a.submitted && (
                      <button className="btn btn-secondary btn-sm" onClick={() => showToast('Viewing submission...')}>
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
    </div>
  );
}
