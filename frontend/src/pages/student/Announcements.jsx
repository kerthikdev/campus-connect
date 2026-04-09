import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function StudentAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get('/students/announcements')
      .then(r => setAnnouncements(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const getCategoryColor = cat => ({
    exam: { bg:'#FEE2E2', color:'#DC2626', icon:'📝' },
    event: { bg:'#EDE9FE', color:'#6D28D9', icon:'🎉' },
    academic: { bg:'#DBEAFE', color:'#1D4ED8', icon:'📚' },
    general: { bg:'#F3F4F6', color:'#374151', icon:'📢' },
  }[cat?.toLowerCase() || 'general'] || { bg:'#EEF2FF', color:'#2D5BFF', icon:'📢' });

  if (loading) return <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:400, color:'var(--text-muted)' }}>Loading...</div>;

  return (
    <div className="screen">
      <div style={{ display:'grid', gridTemplateColumns: selected ? '1fr 2fr' : '1fr', gap:20, alignItems:'start' }}>
        {/* List */}
        <div className="card">
          <div className="card-title">All Announcements <span className="badge badge-primary">{announcements.length}</span></div>
          {announcements.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📭</div>
              <div className="empty-state-text">No announcements</div>
            </div>
          ) : announcements.map((a, i) => {
            const cat = getCategoryColor(a.category);
            return (
              <div
                key={a._id || i}
                onClick={() => setSelected(selected?._id === a._id ? null : a)}
                style={{
                  padding:'14px 0', borderBottom:'1px solid var(--border-light)',
                  cursor:'pointer', transition:'all 0.15s',
                  background: selected?._id === a._id ? 'var(--primary-light)' : 'transparent',
                  padding:'14px 12px', borderRadius:10, marginBottom:4,
                }}
              >
                <div style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
                  <div style={{ width:42, height:42, borderRadius:10, background:cat.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>
                    {cat.icon}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontWeight:700, fontSize:14, color:'var(--text-primary)', marginBottom:3 }}>{a.title}</div>
                    <div style={{ fontSize:12, color:'var(--text-secondary)', lineHeight:1.4, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
                      {a.message}
                    </div>
                    <div style={{ display:'flex', gap:8, marginTop:8, alignItems:'center' }}>
                      <span style={{ fontSize:11, fontWeight:600, padding:'2px 8px', borderRadius:20, background:cat.bg, color:cat.color }}>
                        {a.category || 'General'}
                      </span>
                      <span style={{ fontSize:11, color:'var(--text-muted)' }}>
                        {a.createdAt ? new Date(a.createdAt).toLocaleDateString() : ''}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="card">
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:20, alignItems:'flex-start' }}>
              <div>
                <span style={{ fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:20, background:getCategoryColor(selected.category).bg, color:getCategoryColor(selected.category).color, marginBottom:10, display:'inline-block' }}>
                  {selected.category || 'General'}
                </span>
                <h2 style={{ fontSize:22, fontWeight:800, color:'var(--text-primary)', marginTop:10, letterSpacing:'-0.01em' }}>{selected.title}</h2>
              </div>
              <button
                onClick={() => setSelected(null)}
                style={{ background:'var(--bg)', border:'1px solid var(--border)', borderRadius:8, padding:'6px 10px', cursor:'pointer', fontSize:18 }}
              >✕</button>
            </div>
            <div className="divider" />
            <div style={{ display:'flex', gap:24, marginBottom:20 }}>
              {selected.postedBy && (
                <div>
                  <div style={{ fontSize:11, color:'var(--text-muted)', marginBottom:2 }}>POSTED BY</div>
                  <div style={{ fontSize:14, fontWeight:600 }}>{selected.postedBy.name || 'Admin'}</div>
                </div>
              )}
              {selected.createdAt && (
                <div>
                  <div style={{ fontSize:11, color:'var(--text-muted)', marginBottom:2 }}>DATE</div>
                  <div style={{ fontSize:14, fontWeight:600 }}>{new Date(selected.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</div>
                </div>
              )}
            </div>
            <p style={{ fontSize:15, color:'var(--text-primary)', lineHeight:1.7 }}>{selected.message}</p>
          </div>
        )}
      </div>
    </div>
  );
}
