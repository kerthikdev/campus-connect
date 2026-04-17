import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { showToast } from '../../components/UI';

export default function FacultyAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', dueDate: '', priority: 'medium', courseId: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const [aRes, cRes] = await Promise.all([
        api.get('/faculty/assignments'),
        api.get('/faculty/courses'),
      ]);
      setAssignments(aRes.data);
      setCourses(cRes.data);
      // Pre-select first course
      if (cRes.data.length > 0) {
        setForm(f => ({ ...f, courseId: f.courseId || cRes.data[0]._id }));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title) { showToast('❌ Title is required'); return; }
    if (!form.dueDate) { showToast('❌ Due date is required'); return; }
    if (courses.length === 0) {
      showToast('❌ You have no courses assigned. Ask admin to assign you a course first.');
      return;
    }
    setSaving(true);
    try {
      await api.post('/faculty/assignments', form);
      showToast('✅ Assignment created!');
      setShowForm(false);
      setForm({ title: '', description: '', dueDate: '', priority: 'medium', courseId: courses[0]?._id || '' });
      load();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create assignment';
      showToast('❌ ' + msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400, color: 'var(--text-muted)' }}>
      Loading...
    </div>
  );

  // No courses assigned — show helpful guidance
  if (courses.length === 0) {
    return (
      <div className="screen">
        <div className="card" style={{ textAlign: 'center', padding: '60px 40px' }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>📋</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>
            No Courses Assigned Yet
          </div>
          <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 24, maxWidth: 400, margin: '0 auto 24px' }}>
            You need to be assigned to a course before you can create assignments.
            Please ask your administrator to assign you to a course via
            <strong> Admin → Manage Faculty → Assign Course</strong>.
          </div>
          <div className="alert-banner alert-primary" style={{ maxWidth: 440, margin: '0 auto', textAlign: 'left' }}>
            <span style={{ fontSize: 20 }}>💡</span>
            <div>
              <div className="alert-text">Ask your admin to:</div>
              <div className="alert-sub">Go to Admin Dashboard → Courses → Assign Faculty, and select your name for a course</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="screen">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          {assignments.length} total assignment{assignments.length !== 1 ? 's' : ''}
        </div>
        <button
          className="btn btn-primary"
          style={{ width: 'auto', padding: '10px 20px' }}
          onClick={() => setShowForm(v => !v)}
        >
          {showForm ? '✕ Cancel' : '+ New Assignment'}
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <div className="card" style={{ marginBottom: 20, border: '2px solid var(--primary)' }}>
          <div className="card-title">Create New Assignment</div>
          <form onSubmit={handleCreate}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Assignment Title *</label>
                <input
                  className="form-input"
                  placeholder="e.g. Binary Search Tree Implementation"
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Due Date *</label>
                <input
                  className="form-input"
                  type="date"
                  value={form.dueDate}
                  onChange={e => setForm({ ...form, dueDate: e.target.value })}
                  required
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Course *</label>
                <select
                  className="form-input"
                  value={form.courseId}
                  onChange={e => setForm({ ...form, courseId: e.target.value })}
                  required
                >
                  {courses.map(c => (
                    <option key={c._id} value={c._id}>{c.name} ({c.code})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="form-input" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-input"
                rows="3"
                placeholder="Assignment details..."
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                style={{ resize: 'vertical' }}
              />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" className="btn btn-primary" style={{ width: 'auto', padding: '10px 24px' }} disabled={saving}>
                {saving ? '⏳ Saving...' : '✅ Create Assignment'}
              </button>
              <button type="button" className="btn btn-secondary" style={{ width: 'auto', padding: '10px 18px' }} onClick={() => setShowForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="card">
        <div className="card-title">
          All Assignments
          <span className="badge badge-primary">{assignments.length}</span>
        </div>
        {assignments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📝</div>
            <div className="empty-state-text">No assignments yet</div>
            <div className="empty-state-sub">Click "+ New Assignment" to create one</div>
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
              {assignments.map((a, i) => (
                <tr key={a._id || i}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{a.title}</div>
                    {a.description && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{a.description.slice(0, 60)}</div>}
                  </td>
                  <td style={{ fontSize: 13 }}>{a.course?.name || '—'}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>
                      {a.dueDate ? new Date(a.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : a.deadline || 'TBD'}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${a.priority === 'high' ? 'badge-warning' : a.priority === 'low' ? 'badge-success' : 'badge-amber'}`}>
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
