import { showToast } from '../../components/UI';

function BarChart({ data, color = 'var(--primary)' }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div style={{ display:'flex', gap:10, alignItems:'flex-end', height:120 }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:5 }}>
          <div style={{ fontSize:10, color:'var(--text-muted)', fontWeight:600 }}>{d.value}</div>
          <div style={{
            flex:1, width:'100%', borderRadius:'6px 6px 0 0',
            background:`linear-gradient(180deg, ${color}aa, ${color})`,
            height:`${(d.value/max)*100}%`, minHeight:6,
          }} />
          <div style={{ fontSize:10, color:'var(--text-muted)' }}>{d.label}</div>
        </div>
      ))}
    </div>
  );
}

export default function AdminReports() {
  const enrollmentData = [
    { label:'Jan', value:1180 }, { label:'Feb', value:1200 }, { label:'Mar', value:1220 },
    { label:'Apr', value:1240 }, { label:'May', value:1280 }, { label:'Jun', value:1320 },
  ];

  const performanceData = [
    { label:'CS', value:92 }, { label:'Math', value:87 }, { label:'Phys', value:79 },
    { label:'Chem', value:85 }, { label:'Biz', value:82 }, { label:'Eng', value:91 },
  ];

  const reports = [
    { title:'Annual Attendance Report', desc:'Complete 2024-25 attendance summary', date:'Apr 1, 2025', icon:'📊', ready:true },
    { title:'Faculty Performance Q1', desc:'Teaching effectiveness metrics Q1 2025', date:'Mar 31, 2025', icon:'👨‍🏫', ready:true },
    { title:'Student Progress Report', desc:'Academic performance analysis', date:'Mar 28, 2025', icon:'🎓', ready:true },
    { title:'Department Analysis', desc:'Cross-department comparative study', date:'Processing...', icon:'🏛️', ready:false },
  ];

  return (
    <div className="screen">
      {/* Key metrics */}
      <div className="stats-row">
        {[
          { icon:'📈', label:'Total Assignments', value:'2,840', change:'New Leads', bg:'#EEF2FF', color:'#2D5BFF' },
          { icon:'🔄', label:'Retention Rate', value:'94.2%', change:'↑ +12% this month', bg:'#DCFCE7', color:'#22C55E' },
          { icon:'📉', label:'Dropout Risk', value:'31.4%', change:'↓ Target 95%', bg:'#FEE2E2', color:'#DC2626' },
          { icon:'🏆', label:'Weekly Avg Attendance', value:'88.4%', change:'↑ +12% this month', bg:'#FEF3C7', color:'#F59E0B' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ borderTop:`3px solid ${s.color}` }}>
            <div className="stat-card-icon" style={{ background:s.bg }}><span style={{ fontSize:20 }}>{s.icon}</span></div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
            <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:4 }}>{s.change}</div>
          </div>
        ))}
      </div>

      <div className="two-col-grid">
        {/* Enrollment chart */}
        <div className="card">
          <div className="card-title">Enrollment Growth (2025)</div>
          <BarChart data={enrollmentData} color="#2D5BFF" />
        </div>

        {/* Performance chart */}
        <div className="card">
          <div className="card-title">Dept Performance (%)</div>
          <BarChart data={performanceData} color="#22C55E" />
        </div>
      </div>

      {/* Recent assignments */}
      <div className="two-col-grid">
        <div className="card">
          <div className="card-title">Recent Assignment Activity</div>
          {[
            { student:'Alex Johnson', course:'Computer Science', pct:'62%', icon:'📊', color:'#2D5BFF' },
            { student:'Sarah Williams', course:'Mathematics', pct:'58%', icon:'📊', color:'#22C55E' },
            { student:'Michael Chen', course:'Physics', pct:'74%', icon:'📊', color:'#8B5CF6' },
          ].map((a,i) => (
            <div key={i} className="list-item">
              <div className="avatar avatar-md">{a.student[0]}</div>
              <div className="list-item-content">
                <div className="list-item-title">{a.student}</div>
                <div className="list-item-sub">{a.course}</div>
              </div>
              <div className="list-item-right">
                <span style={{ fontSize:20, fontWeight:900, color:a.color }}>{a.pct}</span>
                <div style={{ fontSize:11, color:'var(--text-muted)' }}>Attendance</div>
              </div>
            </div>
          ))}
        </div>

        {/* Downloadable reports */}
        <div className="card">
          <div className="card-title">Reports</div>
          {reports.map((r, i) => (
            <div key={i} className="list-item">
              <div style={{
                width:42, height:42, background:'var(--primary-light)',
                borderRadius:10, display:'flex', alignItems:'center',
                justifyContent:'center', fontSize:20, flexShrink:0,
              }}>
                {r.icon}
              </div>
              <div className="list-item-content">
                <div className="list-item-title">{r.title}</div>
                <div className="list-item-sub">{r.desc}</div>
              </div>
              <div>
                {r.ready ? (
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => showToast(`📥 Downloading "${r.title}"...`)}
                  >
                    Export PDF
                  </button>
                ) : (
                  <span className="badge badge-amber">Processing</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
