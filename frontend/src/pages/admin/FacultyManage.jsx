import { useState, useEffect } from 'react';
import { showToast } from '../../components/UI';
import api from '../../api/axios';

const DEPARTMENTS = [
  'Computer Science', 'Electrical Engineering', 'Mathematics',
  'Physics', 'Chemistry', 'Mechanical Engineering',
  'Civil Engineering', 'Biotechnology', 'ECE', 'General',
];

const DESIGNATIONS = [
  'Professor', 'Associate Professor', 'Assistant Professor',
  'Lecturer', 'Visiting Faculty', 'Lab Instructor',
];

// ── All helpers defined OUTSIDE to prevent re-mount on keystroke ──

function Modal({ title, onClose, children, wide }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: 20,
    }} onClick={onClose}>
      <div style={{
        background: 'var(--white)', borderRadius: 20, padding: 32,
        maxWidth: wide ? 680 : 540, width: '100%', maxHeight: '90vh', overflowY: 'auto',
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

function FacultyFormFields({ data, onChange, isEdit }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
      <div className="form-group" style={{ gridColumn: '1 / -1' }}>
        <label className="form-label">Full Name *</label>
        <input className="form-input" value={data.name} onChange={e => onChange({ ...data, name: e.target.value })} required placeholder="e.g. Dr. Aris Thorne" />
      </div>
      <div className="form-group" style={{ gridColumn: '1 / -1' }}>
        <label className="form-label">Email Address *</label>
        <input className="form-input" type="email" value={data.email} onChange={e => onChange({ ...data, email: e.target.value })} required placeholder="faculty@campus.edu" />
      </div>
      {!isEdit && (
        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
          <label className="form-label">Password *</label>
          <input className="form-input" type="password" value={data.password || ''} onChange={e => onChange({ ...data, password: e.target.value })} required placeholder="Set initial password" />
        </div>
      )}
      <div className="form-group">
        <label className="form-label">Department *</label>
        <select className="form-input" value={data.dept || ''} onChange={e => onChange({ ...data, dept: e.target.value })}>
          {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">Designation</label>
        <select className="form-input" value={data.designation || ''} onChange={e => onChange({ ...data, designation: e.target.value })}>
          {DESIGNATIONS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
    </div>
  );
}

function NewCourseFields({ data, onChange }) {
  const DEPTS = ['Computer Science', 'Electrical Engineering', 'Mathematics', 'Physics', 'Chemistry', 'Mechanical Engineering', 'Civil Engineering', 'Biotechnology', 'ECE', 'General'];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
      <div className="form-group" style={{ marginBottom: 0 }}>
        <label className="form-label">Course Name *</label>
        <input className="form-input" placeholder="e.g. Data Structures" value={data.name} onChange={e => onChange({ ...data, name: e.target.value })} required />
      </div>
      <div className="form-group" style={{ marginBottom: 0 }}>
        <label className="form-label">Code *</label>
        <input className="form-input" placeholder="e.g. CS301" value={data.code} onChange={e => onChange({ ...data, code: e.target.value })} required />
      </div>
      <div className="form-group" style={{ marginBottom: 0 }}>
        <label className="form-label">Department</label>
        <select className="form-input" value={data.dept || ''} onChange={e => onChange({ ...data, dept: e.target.value })}>
          {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <div className="form-group" style={{ marginBottom: 0 }}>
        <label className="form-label">Semester</label>
        <select className="form-input" value={data.semester || 1} onChange={e => onChange({ ...data, semester: Number(e.target.value) })}>
          {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Sem {s}</option>)}
        </select>
      </div>
    </div>
  );
}

const EMPTY_FORM = { name: '', email: '', password: '', dept: 'Computer Science', designation: 'Assistant Professor' };
const EMPTY_COURSE = { name: '', code: '', dept: 'Computer Science', semester: 1 };

export default function AdminFacultyManage() {
  const [faculty, setFaculty] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(null);
  const [showCourses, setShowCourses] = useState(null); // faculty whose courses we're managing
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('all');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editForm, setEditForm] = useState({});
  // Course management modal state
  const [assignCourseId, setAssignCourseId] = useState('');
  const [newCourse, setNewCourse] = useState(EMPTY_COURSE);
  const [showNewCourseForm, setShowNewCourseForm] = useState(false);
  const [coursesSaving, setCoursesSaving] = useState(false);
  const [facultyCourses, setFacultyCourses] = useState([]); // courses for the selected faculty

  const load = async () => {
    try {
      const [fRes, cRes] = await Promise.all([
        api.get('/admin/faculty-list'),
        api.get('/admin/courses'),
      ]);
      setFaculty(fRes.data);
      setAllCourses(cRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // When a faculty is selected for course management, filter their courses
  const openCoursesModal = (f) => {
    const mine = allCourses.filter(c => c.faculty && c.faculty._id === f._id);
    setFacultyCourses(mine);
    setAssignCourseId('');
    setNewCourse({ ...EMPTY_COURSE, dept: f.dept || 'Computer Science', facultyId: f._id });
    setShowNewCourseForm(false);
    setShowCourses(f);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { showToast('❌ Name, email and password are required'); return; }
    setSaving(true);
    try {
      await api.post('/admin/faculty-list', form);
      showToast('✅ Faculty member created!');
      setShowAdd(false);
      setForm(EMPTY_FORM);
      load();
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Failed to create faculty'));
    } finally { setSaving(false); }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/admin/faculty-list/${showEdit._id}`, editForm);
      showToast('✅ Faculty updated!');
      setShowEdit(null);
      load();
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Update failed'));
    } finally { setSaving(false); }
  };

  const handleDelete = async (f) => {
    if (!window.confirm(`Remove faculty "${f.name}"? Their courses will be unassigned.`)) return;
    setDeleting(f._id);
    try {
      await api.delete(`/admin/faculty-list/${f._id}`);
      showToast(`🗑️ ${f.name} removed`);
      setFaculty(prev => prev.filter(x => x._id !== f._id));
    } catch { showToast('❌ Failed to delete'); }
    finally { setDeleting(null); }
  };

  // Assign an existing course to this faculty
  const handleAssignExistingCourse = async () => {
    if (!assignCourseId) { showToast('❌ Select a course first'); return; }
    setCoursesSaving(true);
    try {
      await api.post(`/admin/courses/${assignCourseId}/assign-faculty`, { facultyId: showCourses._id });
      showToast('✅ Course assigned!');
      await load();
      const updated = allCourses.filter(c => c.faculty && c.faculty._id === showCourses._id);
      setFacultyCourses(updated);
      setAssignCourseId('');
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Failed'));
    } finally { setCoursesSaving(false); }
  };

  // Create a brand-new course and assign it to this faculty
  const handleCreateAndAssign = async (e) => {
    e.preventDefault();
    if (!newCourse.name || !newCourse.code) { showToast('❌ Course name and code are required'); return; }
    setCoursesSaving(true);
    try {
      // Create course
      const res = await api.post('/admin/courses', {
        name: newCourse.name,
        code: newCourse.code,
        dept: newCourse.dept,
        semester: newCourse.semester,
        facultyId: showCourses._id,
      });
      showToast(`✅ "${newCourse.name}" created & assigned!`);
      setNewCourse({ ...EMPTY_COURSE, dept: showCourses.dept || 'Computer Science', facultyId: showCourses._id });
      setShowNewCourseForm(false);
      await load();
      // Refresh the faculty course list
      const updatedCourses = await api.get('/admin/courses');
      const mine = updatedCourses.data.filter(c => c.faculty && c.faculty._id === showCourses._id);
      setFacultyCourses(mine);
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Failed to create course'));
    } finally { setCoursesSaving(false); }
  };

  // Unassign course from faculty
  const handleUnassignCourse = async (courseId, courseName) => {
    if (!window.confirm(`Remove "${courseName}" from ${showCourses.name}?`)) return;
    setCoursesSaving(true);
    try {
      await api.post(`/admin/courses/${courseId}/assign-faculty`, { facultyId: null });
      showToast(`✅ Course unassigned`);
      await load();
      const updatedCourses = await api.get('/admin/courses');
      const mine = updatedCourses.data.filter(c => c.faculty && c.faculty._id === showCourses._id);
      setFacultyCourses(mine);
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Failed'));
    } finally { setCoursesSaving(false); }
  };

  const openEdit = (f) => {
    setEditForm({ name: f.name, email: f.email, dept: f.dept || '', designation: f.designation || '' });
    setShowEdit(f);
  };

  const depts = ['all', ...new Set(faculty.map(f => f.dept).filter(Boolean))];
  const filtered = faculty.filter(f => {
    const q = search.toLowerCase();
    return (f.name?.toLowerCase().includes(q) || f.email?.toLowerCase().includes(q) || f.dept?.toLowerCase().includes(q))
      && (filterDept === 'all' || f.dept === filterDept);
  });

  // Courses not already assigned to this faculty (for the "assign existing" dropdown)
  const unassignedCourses = allCourses.filter(c => !c.faculty || c.faculty._id !== showCourses?._id);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400, color: 'var(--text-muted)' }}>Loading faculty...</div>;

  return (
    <div className="screen">
      {/* Stats */}
      <div className="stats-row" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
        {[
          { icon: '👨‍🏫', label: 'Total Faculty', value: faculty.length, bg: '#DCFCE7', color: '#22C55E' },
          { icon: '🏛️', label: 'Departments', value: new Set(faculty.map(f => f.dept).filter(Boolean)).size, bg: '#EEF2FF', color: '#2D5BFF' },
          { icon: '📚', label: 'Total Courses', value: allCourses.length, bg: '#EDE9FE', color: '#8B5CF6' },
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
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, email, department..." />
        </div>
        <select className="form-input" value={filterDept} onChange={e => setFilterDept(e.target.value)} style={{ width: 200 }}>
          {depts.map(d => <option key={d} value={d}>{d === 'all' ? 'All Departments' : d}</option>)}
        </select>
        <button className="btn btn-primary" style={{ width: 'auto', padding: '10px 20px' }} onClick={() => { setForm(EMPTY_FORM); setShowAdd(true); }}>
          ➕ Add Faculty
        </button>
      </div>

      {/* Table */}
      <div className="card">
        <div className="card-title">
          Faculty Directory
          <span className="badge badge-success">{filtered.length} members</span>
        </div>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👨‍🏫</div>
            <div className="empty-state-text">No faculty found</div>
            <div className="empty-state-sub">{search ? 'Try a different search' : 'Click "Add Faculty" to register a teacher'}</div>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Faculty Member</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Email</th>
                <th>Courses</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((f, i) => (
                <tr key={f._id || i}>
                  <td>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <div className="avatar avatar-sm" style={{ background: 'var(--success-light)', color: '#16A34A', fontWeight: 700 }}>
                        {f.avatar || f.name?.[0] || '?'}
                      </div>
                      <div style={{ fontWeight: 600 }}>{f.name}</div>
                    </div>
                  </td>
                  <td><span className="badge badge-success" style={{ fontSize: 11 }}>{f.dept || '—'}</span></td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{f.designation || '—'}</td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{f.email}</td>
                  <td>
                    <button
                      className="btn btn-sm"
                      style={{
                        width: 'auto',
                        background: f.totalCourses > 0 ? 'var(--primary-light)' : 'var(--bg)',
                        color: f.totalCourses > 0 ? 'var(--primary)' : 'var(--text-muted)',
                        border: '1px solid var(--border)',
                        fontWeight: 700,
                      }}
                      onClick={() => openCoursesModal(f)}
                    >
                      📚 {f.totalCourses ?? 0} courses
                    </button>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-secondary btn-sm" style={{ width: 'auto' }} onClick={() => openEdit(f)}>✏️ Edit</button>
                      <button
                        className="btn btn-sm"
                        style={{ background: 'var(--warning-light)', color: 'var(--warning)', width: 'auto' }}
                        disabled={deleting === f._id}
                        onClick={() => handleDelete(f)}
                      >{deleting === f._id ? '...' : '🗑️'}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Faculty Modal */}
      {showAdd && (
        <Modal title="➕ Add Faculty Member" onClose={() => setShowAdd(false)}>
          <form onSubmit={handleAdd}>
            <FacultyFormFields data={form} onChange={setForm} isEdit={false} />
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
                {saving ? '⏳ Creating...' : '✅ Create Faculty'}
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
            <FacultyFormFields data={editForm} onChange={setEditForm} isEdit={true} />
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
                {saving ? '⏳ Saving...' : '✅ Save Changes'}
              </button>
              <button type="button" className="btn btn-secondary" style={{ width: 'auto', padding: '10px 18px' }} onClick={() => setShowEdit(null)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Manage Courses Modal */}
      {showCourses && (
        <Modal title={`📚 Courses — ${showCourses.name}`} onClose={() => setShowCourses(null)} wide>
          {/* Current courses */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>
              Currently Teaching
              <span className="badge badge-primary" style={{ marginLeft: 8 }}>{facultyCourses.length}</span>
            </div>
            {facultyCourses.length === 0 ? (
              <div style={{ padding: '20px', textAlign: 'center', background: 'var(--bg)', borderRadius: 12, color: 'var(--text-muted)', fontSize: 13 }}>
                No courses assigned yet. Add one below ↓
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {facultyCourses.map(c => (
                  <div key={c._id} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '10px 14px', background: 'var(--bg)', borderRadius: 10,
                    border: '1px solid var(--border)',
                  }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{c.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.code} · {c.dept} · Sem {c.semester} · {c.studentCount} students</div>
                    </div>
                    <button
                      className="btn btn-sm"
                      style={{ background: 'var(--warning-light)', color: 'var(--warning)', width: 'auto' }}
                      disabled={coursesSaving}
                      onClick={() => handleUnassignCourse(c._id, c.name)}
                    >✕ Remove</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Assign existing course */}
          <div style={{ marginBottom: 20, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>
              Assign Existing Course
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <select
                className="form-input"
                value={assignCourseId}
                onChange={e => setAssignCourseId(e.target.value)}
                style={{ flex: 1 }}
              >
                <option value="">— Pick a course —</option>
                {unassignedCourses.map(c => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.code}) {c.faculty ? `· currently: ${c.faculty.name}` : '· unassigned'}
                  </option>
                ))}
              </select>
              <button
                className="btn btn-primary"
                style={{ width: 'auto', padding: '10px 18px' }}
                disabled={coursesSaving || !assignCourseId}
                onClick={handleAssignExistingCourse}
              >
                {coursesSaving ? '⏳' : 'Assign'}
              </button>
            </div>
          </div>

          {/* Create new course */}
          <div style={{ paddingTop: 16, borderTop: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>Create New Course</div>
              <button
                className="btn btn-secondary btn-sm"
                style={{ width: 'auto' }}
                onClick={() => setShowNewCourseForm(v => !v)}
              >
                {showNewCourseForm ? '✕ Cancel' : '+ New Course'}
              </button>
            </div>
            {showNewCourseForm && (
              <form onSubmit={handleCreateAndAssign}>
                <NewCourseFields data={newCourse} onChange={setNewCourse} />
                <div style={{ marginTop: 14 }}>
                  <button
                    type="submit"
                    className="btn btn-success"
                    style={{ width: 'auto', padding: '10px 22px' }}
                    disabled={coursesSaving}
                  >
                    {coursesSaving ? '⏳ Creating...' : `✅ Create & Assign to ${showCourses.name}`}
                  </button>
                </div>
              </form>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
