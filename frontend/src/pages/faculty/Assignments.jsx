import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { showToast } from '../../components/UI';

export default function FacultyAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title:'', description:'', dueDate:'', priority:'medium' });
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/faculty/assignments').then(r => setAssignments(r.data)).catch(console.error).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/faculty/assignments', form);
      showToast('✅ Assignment created!');
      setShowForm(false);
      setForm({ title:'', description:'', dueDate:'', priority:'medium' });
      load();
    } catch { showToast('❌ Failed to create assignment'); }
    finally { setSaving(false); }
  };

  if (loading) return <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:400, color:'var(--text-muted)' }}>Loading...</div>;

  return (
    <div className="screen">
      {/* Header action */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <div>
          <div style={{ fontSize:13, color:'var(--text-muted)' }}>{assignments.length} total assignments</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ New Assignment'}
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <div className="card" style={{ marginBottom:20, border:'2px solid var(--primary)', borderRadius:16 }}>
          <div className="card-title">Create New Assignment</div>
          <form onSubmit={handleCreate}>
            <div className="two-col-grid" style={{ marginBottom:0 }}>
              <div className="form-group">
                <label className="form-label">Assignment Title *</label>
                <input className="form-input" placeholder="e.g. Binary Search Tree Implementation"
                  value={form.title} onChange={e => setForm({...form, title:e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Due Date *</label>
                <input className="form-input" type="date"
                  value={form.dueDate} onChange={e => setForm({...form, dueDate:e.target.value})} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-input" rows="3" placeholder="Assignment details..."
                value={form.description} onChange={e => setForm({...form, description:e.target.value})}
                style={{ resize:'vertical' }} />
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-input" value={form.priority} onChange={e => setForm({...form, priority:e.target.value})}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div style={{ display:'flex', gap:10 }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? '⏳ Saving...' : '✅ Create Assignment'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="card">
        <div className="card-title">All Assignments</div>
        {assignments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📝</div>
            <div className="empty-state-text">No assignments yet</div>
            <div className="empty-state-sub">Click "New Assignment" to create one</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Course</th>
                <th>Due Date</th>
                <th>Priority</th>
                <th>Submissions</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((a,i) => (
                <tr key={a._id || i}>
                  <td>
                    <div style={{ fontWeight:600 }}>{a.title}</div>
                    <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:2 }}>{a.description?.slice(0,50)}</div>
                  </td>
                  <td>{a.course?.name || a.courseName || '—'}</td>
                  <td>
                    <div style={{ fontWeight:600 }}>
                      {a.dueDate ? new Date(a.dueDate).toLocaleDateString('en-IN', {day:'numeric',month:'short'}) : 'TBD'}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${a.priority==='high'?'badge-warning':a.priority==='low'?'badge-success':'badge-amber'}`}>
                      {a.priority || 'medium'}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-primary">{a.submissionCount || 0} / {a.totalStudents || '?'}</span>
                  </td>
                  <td>
                    <span className={`badge ${a.published ? 'badge-success' : 'badge-amber'}`}>
                      {a.published ? 'Published' : 'Draft'}
                    </span>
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
