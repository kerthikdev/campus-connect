import { showToast } from '../../components/UI';

function BarChart({ data, color = 'var(--primary)' }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div style={{ display:'flex', gap:10, alignItems:'flex-end', height:140 }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:6 }}>
          <div style={{ fontSize:10, color:'var(--text-muted)', fontWeight:600 }}>{d.value}</div>
          <div style={{
            flex:1, width:'100%', borderRadius:'6px 6px 0 0',
            background:`linear-gradient(180deg, ${color}aa, ${color})`,
            height:`${(d.value/max)*100}%`, minHeight:8,
          }} />
          <div style={{ fontSize:10, color:'var(--text-muted)' }}>{d.label}</div>
        </div>
      ))}
    </div>
  );
}

export default function AdminAttendance() {
  const depts = [
    { name:'Computer Science', pct:94, total:450, icon:'💻', color:'#2D5BFF' },
    { name:'Mathematics', pct:88, total:300, icon:'🔢', color:'#22C55E' },
    { name:'Business', pct:82, total:800, icon:'💼', color:'#8B5CF6' },
    { name:'Physics', pct:79, total:200, icon:'⚛️', color:'#F59E0B' },
    { name:'Chemistry', pct:85, total:180, icon:'🧪', color:'#EF4444' },
    { name:'English', pct:91, total:220, icon:'📖', color:'#06B6D4' },
  ];

  const atRisk = [
    { name:'Alex Johnson', dept:'Computer Science', pct:62, year:'Year 2' },
    { name:'Sarah Williams', dept:'Mathematics', pct:58, year:'Year 1' },
    { name:'Michael Chen', dept:'Physics', pct:71, year:'Year 3' },
    { name:'Diana Patel', dept:'Chemistry', pct:64, year:'Year 2' },
    { name:'Rahul Sharma', dept:'Business', pct:68, year:'Year 1' },
  ];

  const weekTrend = [
    { label:'Week 1', value:88 }, { label:'Week 2', value:85 }, { label:'Week 3', value:90 },
    { label:'Week 4', value:87 }, { label:'Week 5', value:92 }, { label:'Week 6', value:89 },
    { label:'Week 7', value:94 }, { label:'Week 8', value:91 },
  ];

  return (
    <div className="screen">
      {/* Summary */}
      <div className="stats-row">
        {[
          { icon:'📊', label:'Overall Attendance', value:'88.4%', change:'+1.2% this month', bg:'#EEF2FF', color:'#2D5BFF' },
          { icon:'✅', label:'Present Today', value:'1,142', change:'+5.3% this week', bg:'#DCFCE7', color:'#22C55E' },
          { icon:'⚠️', label:'At-Risk Students', value:'127', change:'+10% this week', bg:'#FEE2E2', color:'#DC2626' },
          { icon:'❌', label:'Critical Pending', value:'05', change:'-6% this week', bg:'#FEF3C7', color:'#F59E0B' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ borderTop:`3px solid ${s.color}` }}>
            <div className="stat-card-icon" style={{ background:s.bg }}><span style={{ fontSize:20 }}>{s.icon}</span></div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
            <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:4 }}>{s.change}</div>
          </div>
        ))}
      </div>

      <div className="left-heavy-grid">
        {/* Trend chart */}
        <div className="card">
          <div className="card-title">Weekly Attendance Trend</div>
          <BarChart data={weekTrend} color="#2D5BFF" />
        </div>

        {/* At-risk summary */}
        <div className="card">
          <div className="card-title">
            Urgent Warnings
            <span className="badge badge-warning">Action Required</span>
          </div>
          {atRisk.slice(0,3).map((s,i) => (
            <div key={i} className="list-item">
              <div className="avatar avatar-sm" style={{ background:'var(--warning-light)', color:'var(--warning)' }}>{s.name[0]}</div>
              <div className="list-item-content">
                <div className="list-item-title">{s.name}</div>
                <div className="list-item-sub">{s.dept} · {s.year}</div>
              </div>
              <div className="list-item-right">
                <span style={{ fontWeight:700, color:'var(--warning)', fontSize:14 }}>{s.pct}%</span>
                <button className="btn btn-sm" style={{ background:'var(--warning)', color:'white' }}
                  onClick={() => showToast(`Reminder sent to ${s.name}`)}>
                  Remind
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Department table */}
      <div className="card">
        <div className="card-title">Department-wise Attendance</div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Department</th>
              <th>Total Students</th>
              <th>Present Today</th>
              <th>Absent</th>
              <th>Percentage</th>
              <th>Progress</th>
            </tr>
          </thead>
          <tbody>
            {depts.map((d,i) => {
              const present = Math.round(d.total * d.pct / 100);
              return (
                <tr key={i}>
                  <td>
                    <div style={{ display:'flex', gap:10, alignItems:'center' }}>
                      <span style={{ fontSize:18 }}>{d.icon}</span>
                      <div style={{ fontWeight:600 }}>{d.name}</div>
                    </div>
                  </td>
                  <td style={{ fontWeight:600 }}>{d.total.toLocaleString()}</td>
                  <td style={{ fontWeight:600, color:'#16A34A' }}>{present.toLocaleString()}</td>
                  <td style={{ color:'#DC2626' }}>{(d.total - present).toLocaleString()}</td>
                  <td>
                    <span style={{ fontWeight:700, color: d.pct >= 85 ? '#16A34A' : d.pct >= 75 ? '#D97706' : '#DC2626' }}>
                      {d.pct}%
                    </span>
                  </td>
                  <td style={{ width:160 }}>
                    <div className="progress-bar">
                      <div className={`progress-fill ${d.pct >= 85 ? 'success' : d.pct >= 75 ? 'amber' : 'warning'}`} style={{ width:`${d.pct}%` }} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
