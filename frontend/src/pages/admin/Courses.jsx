import { useState, useEffect } from 'react';
import { showToast } from '../../components/UI';
import api from '../../api/axios';

// ── All helper components defined OUTSIDE to prevent re-mount on keystroke ──

function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: 20,
    }} onClick={onClose}>
      <div style={{
        background: 'var(--white)', borderRadius: 20, padding: 32,
        maxWidth: 580, width: '100%', maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' }}>{title}</h2>
          <button onClick={onClose} style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontSize: 18 }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function CourseFormFields({ data, onChange, faculty }) {
  const DEPTS = ['Computer Science', 'Mathematics', 'Physics', 'Chemistry', 'Electrical Engineering', 'ECE', 'Mechanical Engineering', 'Biotechnology', 'General'];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
      <div className="form-group">
        <label className="form-label">Course Name *</label>
        <input className="form-input" placeholder="e.g. Data Structures" value={data.name} onChange={e => onChange({ ...data, name: e.target.value })} required />
      </div>
      <div className="form-group">
        <label className="form-label">Course Code *</label>
        <input className="form-input" placeholder="e.g. CS301" value={data.code} onChange={e => onChange({ ...data, code: e.target.value })} required />
      </div>
      <div className="form-group">
        <label className="form-label">Department</label>
        <select className="form-input" value={data.dept || ''} onChange={e => onChange({ ...data, dept: e.target.value })}>
          {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">Semester</label>
        <select className="form-input" value={data.semester || 1} onChange={e => onChange({ ...data, semester: Number(e.target.value) })}>
          {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
        </select>
      </div>
      <div className="form-group" style={{ gridColumn: '1 / -1' }}>
        <label className="form-label">Assign Faculty (optional)</label>
        <select className="form-input" value={data.facultyId || ''} onChange={e => onChange({ ...data, facultyId: e.target.value })}>
          <option value="">— Unassigned —</option>
          {faculty.map(f => <option key={f._id} value={f._id}>{f.name} · {f.dept}</option>)}
        </select>
      </div>
    </div>
  );
}

const EMPTY_COURSE = { name: '', code: '', dept: 'Computer Science', semester: 1, facultyId: '' };

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [selected, setSelected] = useState(null); // course being managed
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_COURSE);
  const [enrollStudentId, setEnrollStudentId] = useState('');
  const [assignFacultyId, setAssignFacultyId] = useState('');
  const [search, setSearch] = useState('');

  const load = async () => {
    try {
      const [cRes, sRes, fRes] = await Promise.all([
        api.get('/admin/courses'),
        api.get('/admin/students'),
        api.get('/admin/faculty-list'),
      ]);
      setCourses(cRes.data);
      setStudents(sRes.data);
      setFaculty(fRes.data);
    } catch (e) {
      console.error(e);
      showToast('❌ Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/courses', form);
      showToast('✅ Course created!');
      setShowAdd(false);
      setForm(EMPTY_COURSE);
      load();
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Failed to create course'));
    } finally {
      setSaving(false);
    }
  };

  const handleEnrollStudent = async () => {
    if (!enrollStudentId) { showToast('❌ Select a student'); return; }
    try {
      await api.post(`/admin/courses/${selected._id}/enroll-student`, { studentId: enrollStudentId });
      showToast('✅ Student enrolled!');
      setEnrollStudentId('');
      load();
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Failed'));
    }
  };

  const handleAssignFaculty = async () => {
    if (!assignFacultyId) { showToast('❌ Select a faculty member'); return; }
    try {
      await api.post(`/admin/courses/${selected._id}/assign-faculty`, { facultyId: assignFacultyId });
      showToast('✅ Faculty assigned!');
      setAssignFacultyId('');
      load();
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Failed'));
    }
  };

  const filtered = courses.filter(c => {
    const q = search.toLowerCase();
    return c.name?.toLowerCase().includes(q) || c.code?.toLowerCase().includes(q) || c.dept?.toLowerCase().includes(q);
  });

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400, color: 'var(--text-muted)' }}>Loading courses...</div>;

  return (
    <div className="screen">
      {/* Stats */}
      <div className="stats-row" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        {[
          { icon: '📚', label: 'Total Courses', value: courses.length, bg: '#EEF2FF', color: '#2D5BFF' },
          { icon: '👨‍🏫', label: 'Faculty Assigned', value: courses.filter(c => c.faculty).length, bg: '#DCFCE7', color: '#22C55E' },
          { icon: '👩‍🎓', label: 'Total Enrollments', value: courses.reduce((a, c) => a + (c.studentCount || 0), 0), bg: '#EDE9FE', color: '#8B5CF6' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ borderTop: `3px solid ${s.color}` }}>
            <div className="stat-card-icon" style={{ background: s.bg }}><span style={{ fontSize: 20 }}>{s.icon}</span></div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center' }}>
        <div className="search-bar" style={{ flex: 1, marginBottom: 0 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search course name, code, dept..." />
        </div>
        <button className="btn btn-primary" style={{ width: 'auto', padding: '10px 20px' }} onClick={() => { setForm(EMPTY_COURSE); setShowAdd(true); }}>
          ➕ New Course
        </button>
      </div>

      {/* Course table */}
      <div className="card">
        <div className="card-title">
          All Courses
          <span className="badge badge-primary">{filtered.length}</span>
        </div>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📚</div>
            <div className="empty-state-text">No courses yet</div>
            <div className="empty-state-sub">Click "New Course" to create your first course</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Code</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Faculty</th>
                <th>Students</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => (
                <tr key={c._id || i}>
                  <td style={{ fontWeight: 600 }}>{c.name}</td>
                  <td><span style={{ fontFamily: 'monospace', fontSize: 13, background: 'var(--bg)', padding: '3px 8px', borderRadius: 6 }}>{c.code}</span></td>
                  <td><span className="badge badge-primary" style={{ fontSize: 11 }}>{c.dept || '—'}</span></td>
                  <td style={{ color: 'var(--text-secondary)' }}>Sem {c.semester}</td>
                  <td>
                    {c.faculty
                      ? <span className="badge badge-success">{c.faculty.name}</span>
                      : <span className="badge badge-warning">Unassigned</span>}
                  </td>
                  <td style={{ fontWeight: 600 }}>{c.studentCount || 0}</td>
                  <td>
                    <button
                      className="btn btn-secondary btn-sm"
                      style={{ width: 'auto' }}
                      onClick={() => {
                        setSelected(c);
                        setAssignFacultyId(c.faculty?._id || '');
                        setEnrollStudentId('');
                      }}
                    >
                      ⚙️ Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Course Modal */}
      {showAdd && (
        <Modal title="➕ New Course" onClose={() => setShowAdd(false)}>
          <form onSubmit={handleCreateCourse}>
            <CourseFormFields data={form} onChange={setForm} faculty={faculty} />
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
                {saving ? '⏳ Creating...' : '✅ Create Course'}
              </button>
              <button type="button" className="btn btn-secondary" style={{ width: 'auto', padding: '10px 18px' }} onClick={() => setShowAdd(false)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Manage Course Modal */}
      {selected && (
        <Modal title={`⚙️ Manage — ${selected.name}`} onClose={() => setSelected(null)}>
          {/* Assign Faculty */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              👨‍🏫 Assign Faculty
              {selected.faculty && <span className="badge badge-success">{selected.faculty.name}</span>}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <select
                className="form-input"
                value={assignFacultyId}
                onChange={e => setAssignFacultyId(e.target.value)}
                style={{ flex: 1 }}
              >
                <option value="">— Select faculty —</option>
                {faculty.map(f => <option key={f._id} value={f._id}>{f.name} · {f.dept || f.designation}</option>)}
              </select>
              <button className="btn btn-success" style={{ width: 'auto', padding: '10px 18px' }} onClick={handleAssignFaculty}>
                Assign
              </button>
            </div>
          </div>

          <div className="divider" />

          {/* Enroll Student */}
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>
              👩‍🎓 Enroll Student
              <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginLeft: 8 }}>
                ({selected.studentCount || 0} enrolled)
              </span>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <select
                className="form-input"
                value={enrollStudentId}
                onChange={e => setEnrollStudentId(e.target.value)}
                style={{ flex: 1 }}
              >
                <option value="">— Select student —</option>
                {students.map(s => (
                  <option key={s._id} value={s._id}>
                    {s.name} · {s.rollNo || s.email} · {s.dept}
                  </option>
                ))}
              </select>
              <button className="btn btn-primary" style={{ width: 'auto', padding: '10px 18px' }} onClick={handleEnrollStudent}>
                Enroll
              </button>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
              Once enrolled, the student will appear in attendance lists for this course.
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
