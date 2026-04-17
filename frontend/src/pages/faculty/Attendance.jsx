import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { showToast } from '../../components/UI';

export default function FacultyAttendance() {
  const [courses, setCourses] = useState([]);
  const [selected, setSelected] = useState('');
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/faculty/courses')
      .then(r => {
        const c = r.data || [];
        setCourses(c);
        if (c.length > 0) setSelected(c[0]._id);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selected) return;
    api.get(`/faculty/courses/${selected}/students`)
      .then(r => {
        const list = r.data || [];
        setStudents(list);
        const init = {};
        list.forEach(s => { init[s._id] = true; });
        setAttendance(init);
      })
      .catch(() => {
        setStudents([
          { _id:'1', name:'Alex Johnson', registerNumber:'CS2021001' },
          { _id:'2', name:'Sarah Williams', registerNumber:'CS2021002' },
          { _id:'3', name:'Michael Chen', registerNumber:'CS2021003' },
          { _id:'4', name:'Diana Patel', registerNumber:'CS2021004' },
          { _id:'5', name:'Rahul Sharma', registerNumber:'CS2021005' },
        ]);
        setAttendance({ '1':true,'2':true,'3':true,'4':false,'5':true });
      });
  }, [selected]);

  const toggle = id => setAttendance(prev => ({ ...prev, [id]: !prev[id] }));
  const markAll = val => {
    const updated = {};
    students.forEach(s => { updated[s._id] = val; });
    setAttendance(updated);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const records = students.map(s => ({ studentId:s._id, status:attendance[s._id] ? 'present' : 'absent' }));
      await api.post('/faculty/attendance', { courseId:selected, records, date:new Date().toISOString() });
      showToast('✅ Attendance saved successfully');
    } catch {
      showToast('❌ Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const presentCount = Object.values(attendance).filter(Boolean).length;
  const total = students.length;

  if (loading) return <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:400, color:'var(--text-muted)' }}>Loading...</div>;

  if (courses.length === 0) {
    return (
      <div className="screen">
        <div className="card" style={{ textAlign: 'center', padding: '60px 40px' }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>📋</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>
            No Courses Assigned
          </div>
          <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 24, maxWidth: 400, margin: '0 auto 24px' }}>
            You can only mark attendance for courses you teach. Ask your administrator to assign you to a course.
          </div>
          <div className="alert-banner alert-primary" style={{ maxWidth: 440, margin: '0 auto', textAlign: 'left' }}>
            <span style={{ fontSize: 20 }}>💡</span>
            <div>
              <div className="alert-text">Ask your admin:</div>
              <div className="alert-sub">Admin → Departments / Courses → Assign Faculty → Select your name</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="screen">
      {/* Top controls */}
      <div className="card" style={{ marginBottom:20 }}>
        <div style={{ display:'flex', gap:16, alignItems:'center', flexWrap:'wrap' }}>
          <div style={{ flex:1, minWidth:200 }}>
            <label className="form-label">Select Course</label>
            <select
              className="form-input"
              value={selected}
              onChange={e => setSelected(e.target.value)}
            >
              {courses.map(c => <option key={c._id} value={c._id}>{c.name} ({c.code})</option>)}
              {courses.length === 0 && <option>Advanced Mathematics - Grade 12</option>}
            </select>
          </div>
          <div style={{ flex:1, minWidth:200 }}>
            <label className="form-label">Date</label>
            <input
              type="date"
              className="form-input"
              defaultValue={new Date().toISOString().split('T')[0]}
            />
          </div>
        </div>
      </div>

      <div className="two-col-grid">
        {/* Student list */}
        <div className="card" style={{ gridColumn:'1 / -1' }}>
          {/* Header */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
            <div>
              <div style={{ fontSize:16, fontWeight:700, color:'var(--text-primary)' }}>Today's Session</div>
              <div style={{ fontSize:13, color:'var(--text-secondary)' }}>
                {new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' })} · {total} Students
              </div>
            </div>
            <div style={{ display:'flex', gap:8, alignItems:'center' }}>
              <span className="badge badge-success">{presentCount} Present</span>
              <span className="badge badge-warning">{total - presentCount} Absent</span>
              <button className="btn btn-secondary btn-sm" onClick={() => markAll(true)}>All Present</button>
              <button className="btn btn-sm" style={{ background:'var(--warning-light)', color:'var(--warning)' }} onClick={() => markAll(false)}>All Absent</button>
            </div>
          </div>

          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Student Name</th>
                <th>Register Number</th>
                <th>Attendance</th>
                <th>Toggle</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s, i) => (
                <tr key={s._id}>
                  <td style={{ color:'var(--text-muted)', fontWeight:600 }}>{i+1}</td>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <div className="avatar avatar-sm">{s.name[0]}</div>
                      <div style={{ fontWeight:600 }}>{s.name}</div>
                    </div>
                  </td>
                  <td style={{ color:'var(--text-muted)' }}>{s.registerNumber}</td>
                  <td>
                    <span className={`badge ${attendance[s._id] ? 'badge-success' : 'badge-warning'}`}>
                      {attendance[s._id] ? '✅ Present' : '❌ Absent'}
                    </span>
                  </td>
                  <td>
                    <div
                      className={`toggle-switch ${attendance[s._id] ? 'on' : 'off'}`}
                      onClick={() => toggle(s._id)}
                    >
                      <div className="toggle-thumb" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Save */}
          <div style={{ display:'flex', justifyContent:'flex-end', marginTop:20, paddingTop:16, borderTop:'1px solid var(--border-light)' }}>
            <button
              className="btn btn-success"
              style={{ minWidth:180 }}
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? '⏳ Saving...' : '✅ Mark Attendance'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
