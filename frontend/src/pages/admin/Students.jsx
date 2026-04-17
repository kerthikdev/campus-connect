import { useState, useEffect } from 'react';
import { showToast } from '../../components/UI';
import api from '../../api/axios';

const DEPARTMENTS = [
  'Computer Science', 'Electrical Engineering', 'Mathematics',
  'Physics', 'Chemistry', 'Mechanical Engineering',
  'Civil Engineering', 'Biotechnology', 'ECE', 'General',
];

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year'];

// ── Defined OUTSIDE the parent so React doesn't remount on every keystroke ──
function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: 20,
    }} onClick={onClose}>
      <div style={{
        background: 'var(--white)', borderRadius: 20, padding: 32,
        maxWidth: 560, width: '100%', maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' }}>{title}</h2>
          <button onClick={onClose} style={{
            background: 'var(--bg)', border: '1px solid var(--border)',
            borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontSize: 18,
          }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function StudentFormFields({ data, onChange, isEdit, courses }) {
  // Map full dept names to short codes used in seed data
  const DEPT_MAP = {
    'Computer Science': ['CS', 'Computer Science', 'cs'],
    'Mathematics': ['Math', 'Mathematics', 'MATH'],
    'Physics': ['Physics', 'PHY'],
    'Chemistry': ['Chemistry', 'CHEM'],
    'Electrical Engineering': ['EE', 'Electrical Engineering'],
    'ECE': ['ECE'],
    'Mechanical Engineering': ['ME', 'Mechanical Engineering'],
    'Biotechnology': ['BT', 'Biotechnology'],
    'General': ['General', ''],
  };
  const aliases = DEPT_MAP[data.dept] || [data.dept];
  const deptCourses = courses.filter(c =>
    !c.dept || aliases.includes(c.dept) || c.dept === data.dept
  );

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
      <div className="form-group">
        <label className="form-label">Full Name *</label>
        <input
          className="form-input"
          value={data.name}
          onChange={e => onChange({ ...data, name: e.target.value })}
          required
          placeholder="e.g. Alex Johnson"
        />
      </div>
      <div className="form-group">
        <label className="form-label">Roll / Register No.</label>
        <input
          className="form-input"
          value={data.rollNo || ''}
          onChange={e => onChange({ ...data, rollNo: e.target.value })}
          placeholder="e.g. CS2024001"
        />
      </div>
      <div className="form-group" style={{ gridColumn: '1 / -1' }}>
        <label className="form-label">Email Address *</label>
        <input
          className="form-input"
          type="email"
          value={data.email}
          onChange={e => onChange({ ...data, email: e.target.value })}
          required
          placeholder="student@campus.edu"
        />
      </div>
      {!isEdit && (
        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
          <label className="form-label">Password *</label>
          <input
            className="form-input"
            type="password"
            value={data.password || ''}
            onChange={e => onChange({ ...data, password: e.target.value })}
            required
            placeholder="Set initial password"
          />
        </div>
      )}
      <div className="form-group">
        <label className="form-label">Department *</label>
        <select
          className="form-input"
          value={data.dept || ''}
          onChange={e => onChange({ ...data, dept: e.target.value, courseId: '' })}
        >
          {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">Year</label>
        <select
          className="form-input"
          value={data.year || '1st Year'}
          onChange={e => onChange({ ...data, year: e.target.value })}
        >
          {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">Semester</label>
        <select
          className="form-input"
          value={data.semester || 1}
          onChange={e => onChange({ ...data, semester: Number(e.target.value) })}
        >
          {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">GPA (optional)</label>
        <input
          className="form-input"
          type="number" min="0" max="4" step="0.1"
          value={data.gpa || ''}
          onChange={e => onChange({ ...data, gpa: e.target.value })}
          placeholder="e.g. 3.8"
        />
      </div>

      {/* Course enrollment — only on create */}
      {!isEdit && (
        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            Enroll in Course
            <span style={{ fontSize: 11, background: '#FEF3C7', color: '#D97706', padding: '2px 7px', borderRadius: 20, fontWeight: 600 }}>
              Required for attendance
            </span>
          </label>
          <select
            className="form-input"
            value={data.courseId || ''}
            onChange={e => onChange({ ...data, courseId: e.target.value })}
          >
            <option value="">— Select a course (student appears in attendance) —</option>
            {deptCourses.length === 0
              ? <option disabled>No courses found for {data.dept}</option>
              : deptCourses.map(c => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.code}) · {c.studentCount} enrolled
                    {c.faculty ? ` · ${c.faculty.name}` : ''}
                  </option>
                ))
            }
          </select>
          {data.courseId === '' && (
            <div style={{ fontSize: 12, color: '#D97706', marginTop: 6, display: 'flex', gap: 4 }}>
              ⚠️ Without a course, this student won't appear in faculty attendance lists.
              You can enroll later via Admin → Courses.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const EMPTY_FORM = { name: '', email: '', password: '', rollNo: '', dept: 'Computer Science', year: '1st Year', semester: 1, gpa: '', courseId: '' };

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('all');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editForm, setEditForm] = useState({});

  const load = async () => {
    try {
      const [sRes, cRes] = await Promise.all([
        api.get('/admin/students'),
        api.get('/admin/courses'),
      ]);
      setStudents(sRes.data);
      setCourses(cRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      showToast('❌ Name, email and password are required');
      return;
    }
    setSaving(true);
    try {
      await api.post('/admin/students', form);
      showToast('✅ Student created' + (form.courseId ? ' & enrolled in course!' : '!'));
      setShowAdd(false);
      setForm(EMPTY_FORM);
      load();
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Failed to create student'));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/admin/students/${showEdit._id}`, editForm);
      showToast('✅ Student updated!');
      setShowEdit(null);
      load();
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Update failed'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (s) => {
    if (!window.confirm(`Delete student "${s.name}"? This cannot be undone.`)) return;
    setDeleting(s._id);
    try {
      await api.delete(`/admin/students/${s._id}`);
      showToast(`🗑️ ${s.name} deleted`);
      setStudents(prev => prev.filter(x => x._id !== s._id));
    } catch {
      showToast('❌ Failed to delete');
    } finally {
      setDeleting(null);
    }
  };

  const openEdit = (s) => {
    setEditForm({ name: s.name, email: s.email, dept: s.dept || '', year: s.year || '', semester: s.semester || 1, gpa: s.gpa || '' });
    setShowEdit(s);
  };

  const depts = ['all', ...new Set(students.map(s => s.dept).filter(Boolean))];
  const filtered = students.filter(s => {
    const q = search.toLowerCase();
    const matchSearch = s.name?.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q) || s.rollNo?.toLowerCase().includes(q);
    return matchSearch && (filterDept === 'all' || s.dept === filterDept);
  });

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400, color: 'var(--text-muted)' }}>Loading students...</div>;

  return (
    <div className="screen">
      {/* Stats */}
      <div className="stats-row">
        {[
          { icon: '👩‍🎓', label: 'Total Students', value: students.length, bg: '#EEF2FF', color: '#2D5BFF' },
          { icon: '🏛️', label: 'Departments', value: new Set(students.map(s => s.dept).filter(Boolean)).size, bg: '#DCFCE7', color: '#22C55E' },
          { icon: '📅', label: 'Active Year', value: '2024–25', bg: '#FEF3C7', color: '#F59E0B' },
          {
            icon: '🎓', label: 'Avg GPA', bg: '#EDE9FE', color: '#8B5CF6',
            value: students.filter(s => s.gpa).length
              ? (students.reduce((a, s) => a + (Number(s.gpa) || 0), 0) / students.filter(s => s.gpa).length).toFixed(1)
              : '—',
          },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ borderTop: `3px solid ${s.color}` }}>
            <div className="stat-card-icon" style={{ background: s.bg }}><span style={{ fontSize: 20 }}>{s.icon}</span></div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 200, marginBottom: 0 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, email, roll no..." />
        </div>
        <select className="form-input" value={filterDept} onChange={e => setFilterDept(e.target.value)} style={{ width: 200 }}>
          {depts.map(d => <option key={d} value={d}>{d === 'all' ? 'All Departments' : d}</option>)}
        </select>
        <button className="btn btn-primary" style={{ width: 'auto', padding: '10px 20px' }} onClick={() => { setForm(EMPTY_FORM); setShowAdd(true); }}>
          ➕ Add Student
        </button>
      </div>

      {/* Table */}
      <div className="card">
        <div className="card-title">
          Student Directory
          <span className="badge badge-primary">{filtered.length} shown</span>
        </div>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👩‍🎓</div>
            <div className="empty-state-text">No students found</div>
            <div className="empty-state-sub">{search ? 'Try a different search' : 'Click "Add Student" to create your first student'}</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Roll No.</th>
                <th>Department</th>
                <th>Year / Semester</th>
                <th>GPA</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, i) => (
                <tr key={s._id || i}>
                  <td>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <div className="avatar avatar-sm" style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 700 }}>
                        {s.avatar || s.name?.[0] || '?'}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{s.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontSize: 13 }}>{s.rollNo || '—'}</td>
                  <td><span className="badge badge-primary" style={{ fontSize: 11 }}>{s.dept || '—'}</span></td>
                  <td>{s.year || '—'} · Sem {s.semester || '—'}</td>
                  <td style={{ fontWeight: 700, color: s.gpa >= 3.5 ? '#16A34A' : s.gpa >= 2.5 ? '#D97706' : s.gpa ? '#DC2626' : 'var(--text-muted)' }}>
                    {s.gpa ? Number(s.gpa).toFixed(1) : '—'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-secondary btn-sm" style={{ width: 'auto' }} onClick={() => openEdit(s)}>✏️ Edit</button>
                      <button
                        className="btn btn-sm"
                        style={{ background: 'var(--warning-light)', color: 'var(--warning)', width: 'auto' }}
                        disabled={deleting === s._id}
                        onClick={() => handleDelete(s)}
                      >{deleting === s._id ? '...' : '🗑️'}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Modal */}
      {showAdd && (
        <Modal title="➕ Add New Student" onClose={() => setShowAdd(false)}>
          <form onSubmit={handleAdd}>
            <StudentFormFields data={form} onChange={setForm} isEdit={false} courses={courses} />
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
                {saving ? '⏳ Creating...' : '✅ Create Student'}
              </button>
              <button type="button" className="btn btn-secondary" style={{ width: 'auto', padding: '10px 18px' }} onClick={() => setShowAdd(false)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Edit Modal */}
      {showEdit && (
        <Modal title={`✏️ Edit — ${showEdit.name}`} onClose={() => setShowEdit(null)}>
          <form onSubmit={handleEdit}>
            <StudentFormFields data={editForm} onChange={setEditForm} isEdit={true} courses={courses} />
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
                {saving ? '⏳ Saving...' : '✅ Save Changes'}
              </button>
              <button type="button" className="btn btn-secondary" style={{ width: 'auto', padding: '10px 18px' }} onClick={() => setShowEdit(null)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
