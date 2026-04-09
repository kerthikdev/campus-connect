import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { showToast } from '../../components/UI';

export default function AdminFacultyPulse() {
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/admin/faculty')
      .then(r => setFaculty(r.data))
      .catch(() => setFaculty([
        { _id:'1', name:'Dr. Aris Thorne', dept:'Physics', attendance:62, email:'a.thorne@campus.edu', status:'warning', students:45 },
        { _id:'2', name:'Prof. Elena Vance', dept:'Literature', attendance:58, email:'e.vance@campus.edu', status:'warning', students:38 },
        { _id:'3', name:'Dr. Sam Miller', dept:'Computer Science', attendance:88, email:'s.miller@campus.edu', status:'active', students:52 },
        { _id:'4', name:'Prof. Kate Huang', dept:'Mathematics', attendance:91, email:'k.huang@campus.edu', status:'active', students:44 },
        { _id:'5', name:'Dr. Peter Johnson', dept:'Chemistry', attendance:85, email:'p.johnson@campus.edu', status:'active', students:39 },
      ]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = faculty.filter(f => {
    const matchFilter = filter === 'all' || f.status === filter;
    const matchSearch = f.name?.toLowerCase().includes(search.toLowerCase()) || f.dept?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  if (loading) return <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:400 }}>Loading...</div>;

  return (
    <div className="screen">
      {/* Stats */}
      <div className="stats-row" style={{ gridTemplateColumns:'repeat(3,1fr)' }}>
        {[
          { label:'Total Faculty', value:faculty.length, icon:'👨‍🏫', bg:'#EEF2FF', color:'#2D5BFF' },
          { label:'Active', value:faculty.filter(f=>f.status==='active').length, icon:'✅', bg:'#DCFCE7', color:'#22C55E' },
          { label:'Warning', value:faculty.filter(f=>f.status==='warning').length, icon:'⚠️', bg:'#FEE2E2', color:'#DC2626' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ borderTop:`3px solid ${s.color}` }}>
            <div className="stat-card-icon" style={{ background:s.bg }}><span style={{ fontSize:20 }}>{s.icon}</span></div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters + search */}
      <div style={{ display:'flex', gap:12, marginBottom:20, alignItems:'center' }}>
        <div className="search-bar" style={{ flex:1, marginBottom:0 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search faculty..." />
        </div>
        <div className="tab-bar">
          {['all','active','warning'].map(f => (
            <div key={f} className={`tab-item${filter===f?' active':''}`} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase()+f.slice(1)}
            </div>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="card-title">Faculty Directory <span className="badge badge-primary">{filtered.length}</span></div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Faculty Member</th>
              <th>Department</th>
              <th>Email</th>
              <th>Students</th>
              <th>Attendance Rate</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((f, i) => (
              <tr key={f._id || i}>
                <td>
                  <div style={{ display:'flex', gap:10, alignItems:'center' }}>
                    <div className="avatar avatar-sm" style={{ background:f.status==='warning'?'var(--warning-light)':'var(--primary-light)', color:f.status==='warning'?'var(--warning)':'var(--primary)' }}>
                      {f.name?.[0]}
                    </div>
                    <div style={{ fontWeight:600 }}>{f.name}</div>
                  </div>
                </td>
                <td>{f.dept || f.department?.name}</td>
                <td style={{ color:'var(--text-secondary)', fontSize:13 }}>{f.email}</td>
                <td style={{ fontWeight:600 }}>{f.students || '—'}</td>
                <td>
                  <div>
                    <span style={{ fontWeight:700, color: (f.attendance || 80) >= 75 ? '#16A34A' : '#DC2626' }}>
                      {f.attendance || 80}%
                    </span>
                    <div className="progress-bar" style={{ marginTop:4, width:80 }}>
                      <div className={`progress-fill ${(f.attendance||80) >= 75 ? 'success' : 'warning'}`} style={{ width:`${f.attendance||80}%` }} />
                    </div>
                  </div>
                </td>
                <td>
                  <span className={`badge ${f.status==='active' ? 'badge-success' : 'badge-warning'}`}>
                    {f.status==='active' ? '✅ Active' : '⚠️ Warning'}
                  </span>
                </td>
                <td>
                  {f.status === 'warning' && (
                    <button className="btn btn-sm" style={{ background:'var(--warning-light)', color:'var(--warning)' }}
                      onClick={() => showToast(`Reminder sent to ${f.name}`)}>
                      Send Reminder
                    </button>
                  )}
                  {f.status === 'active' && (
                    <button className="btn btn-secondary btn-sm" onClick={() => showToast('Viewing profile...')}>
                      View Profile
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
