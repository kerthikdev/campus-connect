import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function AdminDepartments() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/admin/departments')
      .then(r => setDepartments(r.data))
      .catch(() => setDepartments([
        { _id:'1', name:'Computer Science', dean:'Dr. Alan Turing', faculty:45, students:450, attendance:94, icon:'💻', color:'#2D5BFF' },
        { _id:'2', name:'Mathematics', dean:'Dr. Katherine Johnson', faculty:30, students:300, attendance:88, icon:'🔢', color:'#22C55E' },
        { _id:'3', name:'Physics', dean:'Dr. Niels Bohr', faculty:22, students:200, attendance:79, icon:'⚛️', color:'#F59E0B' },
        { _id:'4', name:'Chemistry', dean:'Dr. Marie Curie', faculty:18, students:180, attendance:85, icon:'🧪', color:'#EF4444' },
        { _id:'5', name:'Business', dean:'Dr. Peter Drucker', faculty:49, students:800, attendance:82, icon:'💼', color:'#8B5CF6' },
        { _id:'6', name:'English', dean:'Dr. Jane Austen', faculty:15, students:220, attendance:91, icon:'📖', color:'#06B6D4' },
        { _id:'7', name:'History', dean:'Dr. Howard Zinn', faculty:12, students:150, attendance:87, icon:'🏺', color:'#D97706' },
        { _id:'8', name:'Psychology', dean:'Dr. Sigmund Freud', faculty:20, students:280, attendance:93, icon:'🧠', color:'#EC4899' },
      ]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = departments.filter(d =>
    d.name?.toLowerCase().includes(search.toLowerCase()) ||
    d.dean?.toLowerCase().includes(search.toLowerCase())
  );

  const getColor = pct => pct >= 85 ? '#16A34A' : pct >= 75 ? '#D97706' : '#DC2626';
  const getBadge = pct => pct >= 85 ? 'badge-success' : pct >= 75 ? 'badge-amber' : 'badge-warning';

  if (loading) return <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:400 }}>Loading...</div>;

  return (
    <div className="screen">
      {/* Summary stats */}
      <div className="stats-row" style={{ gridTemplateColumns:'repeat(3,1fr)' }}>
        {[
          { label:'Total Departments', value:departments.length, icon:'🏛️', bg:'#EDE9FE', color:'#8B5CF6' },
          { label:'Total Faculty', value:departments.reduce((s,d) => s+(d.faculty||0), 0), icon:'👨‍🏫', bg:'#DCFCE7', color:'#16A34A' },
          { label:'Total Students', value:departments.reduce((s,d) => s+(d.students||0), 0).toLocaleString(), icon:'👩‍🎓', bg:'#EEF2FF', color:'#2D5BFF' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ borderTop:`3px solid ${s.color}` }}>
            <div className="stat-card-icon" style={{ background:s.bg }}><span style={{ fontSize:20 }}>{s.icon}</span></div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="search-bar" style={{ marginBottom:20 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search departments or deans..." />
      </div>

      {/* Department grid */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(340px, 1fr))', gap:16 }}>
        {filtered.map((dept, i) => {
          const pct = dept.attendance ?? dept.attendanceRate ?? 80;
          const col = dept.color || ['#2D5BFF','#22C55E','#8B5CF6','#F59E0B','#EF4444','#06B6D4','#D97706','#EC4899'][i%8];
          return (
            <div key={dept._id || i} className="card" style={{ borderTop:`4px solid ${col}` }}>
              <div style={{ display:'flex', gap:14, alignItems:'flex-start', marginBottom:16 }}>
                <div style={{
                  width:50, height:50, borderRadius:14,
                  background:`${col}18`, display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:24, flexShrink:0,
                }}>
                  {dept.icon || '🏛️'}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:800, fontSize:16, color:'var(--text-primary)' }}>{dept.name}</div>
                  <div style={{ fontSize:12, color:'var(--text-secondary)', marginTop:2 }}>{dept.dean}</div>
                </div>
                <span className={`badge ${getBadge(pct)}`}>{pct}%</span>
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:14 }}>
                <div style={{ background:'var(--bg)', borderRadius:10, padding:'10px 12px', textAlign:'center' }}>
                  <div style={{ fontSize:20, fontWeight:800, color:'#2D5BFF' }}>{dept.faculty}</div>
                  <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:2 }}>Faculty</div>
                </div>
                <div style={{ background:'var(--bg)', borderRadius:10, padding:'10px 12px', textAlign:'center' }}>
                  <div style={{ fontSize:20, fontWeight:800, color:'#16A34A' }}>{dept.students?.toLocaleString()}</div>
                  <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:2 }}>Students</div>
                </div>
              </div>

              <div>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, marginBottom:6 }}>
                  <span style={{ color:'var(--text-muted)', fontWeight:600 }}>Attendance</span>
                  <span style={{ fontWeight:700, color:getColor(pct) }}>{pct}%</span>
                </div>
                <div className="progress-bar">
                  <div className={`progress-fill ${pct >= 85 ? 'success' : pct >= 75 ? 'amber' : 'warning'}`} style={{ width:`${pct}%` }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
